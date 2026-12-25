"""Build all six street, station, shop and driver meshes in Blender.

The input holds the cast's rigged heads, hands and grooms before tailoring.
It is extracted from the original MPFB bake using --capture, never from the
finished figures. Source, fit and game export use metres, Y up, Z forward.

blender -b --factory-startup --python-exit-code 1 -P tools/blender_terminal_people.py
blender -b --factory-startup --python-exit-code 1 -P tools/blender_commuter_detail.py
"""

import argparse
import gzip
import json
import math
import os
import struct
import sys
from collections import defaultdict
from itertools import pairwise
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from blender_seoul_midseason import BONES, body_pack, save_blend, to_bl

PEOPLE = ROOT / "assets/models/people"
OUT = Path(os.getenv("COMMUTER_OUT", PEOPLE))
SOURCE = PEOPLE / "source" / "commuter-sculpts.bin.gz"
FORMATS = (
    ("position", "<f4", 3),
    ("normal", "i1", 3),
    ("uv", "<u2", 2),
    ("role", "u1", 1),
    ("skinIndex", "u1", 4),
    ("skinWeight", "u1", 4),
)
TAU = 2 * math.pi


def read_mesh(desc, data):
    n = desc["vertexCount"]
    pos, normal, uv, role, joints, weights = [
        np.frombuffer(data, dtype, n * width, desc[key]).reshape(n, width) for key, dtype, width in FORMATS
    ]
    vertices = list(
        zip(
            pos.tolist(),
            (normal / 127).tolist(),
            (uv / 65535).tolist(),
            role[:, 0].tolist(),
            joints.tolist(),
            weights.tolist(),
        )
    )
    indices = np.frombuffer(data, "<u2", desc["indexCount"], desc["index"])
    return vertices, indices.reshape(-1, 3).tolist()


def capture(path):
    """Extract only the parts originating in the six MPFB casts."""
    source = json.loads((path / "street-people.json").read_text())
    if "tailoring" in source:
        raise ValueError("Use the unmodified MPFB bake as --capture source")
    buf = (path / "street-people.bin").read_bytes()
    models, output = [], bytearray()
    for model in source["models"]:
        item = {
            k: model[k]
            for k in ("name", "style", "character", "fem", "top", "legs", "hair", "skinMean", "eyeY")
        }
        models.append(item)
        for lod, desc in enumerate((model, model["far"])):
            v, faces = read_mesh(desc, buf)
            used, indices = {}, []
            for face in faces:
                role = v[face[0]][3]
                if role == 1 and all(v[k][4][0] in (8, 9, 16, 17) for k in face):
                    pass  # hands and wrists only
                elif role not in (0, 2, 7):
                    continue
                indices.extend(used.setdefault(k, len(used)) for k in face)
            mesh = body_pack([v[k] for k in used], indices, output)
            if not lod:
                item.update(mesh)
            else:
                item["far"] = mesh
    header = json.dumps(models, separators=(",", ":")).encode()
    SOURCE.write_bytes(gzip.compress(struct.pack("<I", len(header)) + header + output, mtime=0))


def ramp(a, b, value):
    x = min(1.0, max(0.0, (value - a) / (b - a)))
    return x * x * (3 - 2 * x)


def bell(x):
    return math.exp(-x * x)


def blend(*pairs):
    # Banker's rounding on each component can leave one spare unit.
    # Give the remainder to the dominant bone.
    active = sorted(((j, w) for j, w in pairs if w > 1.0e-6), key=lambda p: -p[1])[:4]
    total = sum(w for j, w in active)
    ids = [j for j, w in active] + [0] * (4 - len(active))
    values = [round(255 * w / total) for j, w in active] + [0] * (4 - len(active))
    values[0] += 255 - sum(values)
    return (tuple(ids), tuple(values))


def backbone(y):
    a, b, c = ramp(0.973, 1.122, y), ramp(1.113, 1.254, y), ramp(1.239, 1.387, y)
    return blend((0, 1.0 - a), (1, a - b), (2, b - c), (3, c))


def fabric(u, v, tile=2):
    return ((tile + 0.011 + 0.978 * u) / 3.0, (2 + 0.011 + 0.978 * v) / 3.0)


def sculpt(vertices, faces, slot, eye_y):
    """Apply local bilateral sculpt fields, leaving the two lens centres
    and the encoded blink data in the original rig's head coordinates.
    """
    female = bool(slot % 2)
    widths = (0.045, -0.049, 0.075, -0.009, 0.024, -0.029)
    lifts = (2.7, 3.6, 0.7, 2.1, -0.6, 2.9)
    # Store the same motion on coincident vertices across UV seams.
    changes = []
    for i, (p, n, uv, role, joints, weights) in enumerate(vertices):
        x, y, z = p
        X, Y, Z = abs(x) * 1000, (y - eye_y) * 1000, z * 1000
        side = 1 if x >= 0 else -1
        if role == 0:
            front = ramp(0.013, 0.056, z)
            jaw = bell((Y + 78) / 47) * ramp(12, 52, X)
            temple = bell((Y - 8) / 38) * ramp(35, 68, X)
            neck = ramp(-88, -151, Y)
            # Soften the angle at the mandibular ramus. Different chin
            # projections and philtrum to vermilion distances per sculpt.
            x *= 1 + widths[slot] * jaw - 0.021 * temple + (0.010 if not female else -0.038) * neck
            # Continue the neck into the collar. The MPFB shirt masks
            # retain part of the clavicle, which would project above the
            # edge of the new outfit if left at its original width.
            if y < 1.548:
                height = ramp(1.544, 1.501, y)
                radial = math.hypot(
                    x / (0.045 if female else 0.052), (z + 0.014) / (0.047 if female else 0.052)
                )
                scale = 1.0 - height * (1.0 - 1.0 / max(1.0, radial))
                x *= scale
                z = (z + 0.014) * scale - 0.014
                y -= 0.026 * height * ramp(1.0, 2.48, radial)
            smile_y = (-71, -65, -72, -65, -73, -65)[slot]
            half = 21.8 if female else 24.2
            corner = bell((X - half) / 11.0) * bell((Y - smile_y) / 10.0)
            chin = bell((Y + 101) / 19.0) * bell(X / 33.0)
            cheek = bell((X - 40) / 21.0) * bell((Y + 30) / 20.0)
            bridge = bell(X / 10.0) * bell((Y + 30) / 18.0)
            lip = bell((Y - smile_y) / 9.0) * bell((X / half) ** 4.0)
            y += (
                0.001
                * front
                * (
                    lifts[slot] * corner
                    + (0.44 if female else -0.55) * lip
                    + (-3.0, 1.5, 2.0, -2.1, -4.0, 2.4)[slot] * chin
                )
            )
            z += (
                0.001
                * front
                * (
                    (1.8, 2.5, 0.8, -0.8, 1.7, 2.3)[slot] * cheek
                    + (2.1, -1.0, -0.8, 1.1, 3.0, -0.9)[slot] * bridge
                    + (2.7, 1.4, 2.0, 1.1, 1.9, 0.7)[slot] * chin
                    + 0.7 * lip
                )
            )
            # Darken nostril roots, mouth closure, the crease beneath the
            # lips and concha, all baked into the existing skin colours.
            rg, bt = (round(c * 65535) for c in uv)
            tone = np.array([rg // 256, rg % 256, bt // 256], float)
            seam = bell((Y - smile_y - 1.2 * (X / half) ** 2) / 1.8) * bell((X / half) ** 4)
            nose = bell((X - 8.6) / 4.2) * bell((Y + (46 if female else 48)) / 2.1)
            chin_shade = bell(X / 14.0) * bell((Y - smile_y + 12) / 3.0)
            concha = ramp(65.0, 78.0, X) * bell((Y + 14) / 12.0) * bell((Z + 9) / 13.0)
            tone += front * (
                lip * np.array([4.0, -5.0, 2.0])
                + cheek * np.array([4.0, -1.0, -0.8])
                - (seam * 17.0 + corner * 8.0 + nose * 39.0 + chin_shade * 8.0)
            )
            tone *= 1.0 - 0.18 * concha
            r, g, b = np.clip(np.rint(tone), 0, 255).astype(int)
            uv = ((256 * r + g) / 65535, (256 * b + bt % 256) / 65535)
        elif role == 2 and uv[1] < 0.666:
            # Contour the crown and temples in the same space as the skull.
            # Keep the spectacles, ponytail root and low braid pinned.
            top = ramp(14.0, 94.0, Y)
            weight = ramp(-110.0, -43.0, Y)
            cut = (1.0, 0.96, 0.96, 0.96, 0.97, 1.02)[slot]
            fringe = ramp(0.025, 0.07, z) * ramp(100.0, 42.0, Y) * weight
            x *= 1.0 + (cut - 1.0) * weight
            x += (0.006, -0.008, 0.004, -0.004, -0.004, 0.004)[slot] * top
            part = x - (0.023, -0.031, 0.019, -0.018, 0.022, -0.012)[slot]
            y += top * (0.002, 0.003, 0.006, 0.0, 0.005, 0.004)[slot]
            y += 0.006 * weight * bell((Y - 87) / 30.0) * ramp(0.026, 0.067, abs(x))
            y -= fringe * (0.004, 0.009, 0.005, 0.0, 0.002, 0.005)[slot] * bell(part / 0.027)
            y += 0.0025 * weight * math.sin(77 * x + 21 * z)
            z += (0.006, 0.002, 0.004, 0.005, 0.008, 0.007)[slot] * top
            if slot == 1:
                # Round the short bob under the ear instead of a blunt cut.
                # Sweep stray lower cards away from the left eyebrow.
                y += 0.028 * ramp(0.043, 0.062, z) * ramp(0.013, -0.027, x) * bell((Y - 20) / 20.0)
                y += 0.060 * ramp(-93.0, -153.0, Y) * ramp(-0.016, -0.061, z)
                z += 0.023 * ramp(-95.0, -145.0, Y)
                x *= 1.0 - 0.088 * ramp(-12.0, -112.0, Y)
                y += 0.009 * math.sin(28 * z) * ramp(-40.0, -117.0, Y)
            if slot in (0, 2):
                # Tuck loose cards against the temple.
                x *= 1.0 - 0.045 * bell((Y - 58) / 21.0) * ramp(0.039, 0.063, abs(x))
            if slot in (0, 3, 5):
                y -= (0.005 if slot == 0 else 0.003) * ramp(88.0, 124.0, Y)
            if slot == 3:
                # Long plait arcs back from the collar.
                z -= 0.034 * ramp(1.56, 1.42, y) + 0.056 * ramp(1.37, 1.146, y)
                x -= 0.015 * ramp(1.54, 1.21, y)
        elif role == 1:
            # Separate the palm from the hips, centre the wrist under the
            # fitted cuff and relax the last two phalanges toward the palm.
            off = (0.002, 0.021, 0.013, 0.024, 0.003, 0.024)[slot]
            bend = ramp(0.815, 0.735, y)
            finger = 1 - ramp(0.040, 0.061, z)
            x += side * (off - 0.022 * bend * finger)
            z = z * (0.94 - 0.12 * bend) - 0.015 * ramp(0.042, 0.088, z)
            # Wrists sit inside the cuffs. Keep room near the thumb base.
            z *= 1.0 - 0.115 * ramp(0.82, 0.881, y)
            y += 0.009 * bend * finger
            x += side * 0.002 * ramp(0.755, 0.830, y)
        vertices[i] = ((x, y, z), n, uv, role, joints, weights)
        changes.append(Vector((x - p[0], y - p[1], z - p[2])))
    # Correct the imported normals for the sculpt displacement without
    # destroying the smooth split normals at hair-card seams.
    old, new = defaultdict(lambda: Vector()), defaultdict(lambda: Vector())
    for a, b, c in faces:
        if vertices[a][3] == 7:
            continue
        p, q, r = (Vector(vertices[i][0]) for i in (a, b, c))
        updated = (q - p).cross(r - p)
        initial = (q - p + changes[a] - changes[b]).cross(r - p + changes[a] - changes[c])
        for i in (a, b, c):
            old[i] += initial
            new[i] += updated
    for i, normal in old.items():
        if normal.length > 1.0e-11 and new[i].length > 1.0e-11:
            p, n, *rest = vertices[i]
            n = normal.rotation_difference(new[i]) @ Vector(n)
            vertices[i] = (p, tuple(n.normalized()), *rest)


def round_crown(vertices, faces, slot, eye_y):
    """Subdivide only hair cards with a visible flat spot on the crown.
    Each shared card edge has one midpoint. Keep atlas seams separate.
    """
    centred = Vector((0.0, eye_y, -0.017))
    limit = (0.051, 0.045, 0.039, 0.027, 0.036, 0.039)[slot]
    cache = {}

    def edge(i, j):
        key = tuple(sorted((i, j)))
        if key in cache:
            return cache[key]
        (a, na, ta, _, ja, wa), (b, nb, tb, *_) = vertices[i], vertices[j]
        v, w = Vector(a) - centred, Vector(b) - centred
        mid = (v + w) * 0.5
        if mid.y <= 0.038 or (v - w).length < limit:
            return None
        # Project toward an arc spanning the two hair roots. Cap the
        # displacement for strands that already stick up from the crown.
        distance = min(0.009, ((v.length + w.length) * 0.5 - mid.length) * 0.86)
        mid += mid.normalized() * distance
        normal = (Vector(na) + Vector(nb)).normalized()
        uv = tuple((Vector(ta) + Vector(tb)) * 0.5)
        cache[key] = len(vertices)
        vertices.append((tuple(mid + centred), tuple(normal), uv, 2, ja, wa))
        return cache[key]

    split = []
    for a, b, c in faces:
        if vertices[a][3] != 2:
            split.append((a, b, c))
            continue
        # Split one existing edge at a time. The triangles meeting each
        # original edge always agree about its tessellation.
        patches = [(a, b, c)]
        for u, v in ((a, b), (b, c), (c, a)):
            mid = edge(u, v)
            if mid is None:
                continue
            for i, tri in enumerate(patches):
                if u in tri and v in tri:
                    other = tri[(tri.index(v) + 1) % 3]
                    patches[i] = (u, mid, other)
                    patches.append((mid, v, other))
                    break
        split.extend(patches)
    faces[:] = split


# Hand-combed strands. Millimetres relative to the eyes. Each row gives
# root, bend and tip (x,y), half-width and stand-off from the forehead.
FRINGES = (
    [
        (31, 96, 18, 63, 27, 43, 9, 6),
        (22, 104, 5, 66, 17, 36, 9, 6),
        (13, 105, -14, 70, 2, 44, 8, 6),
        (-2, 100, -34, 77, -23, 48, 10, 5),
        (41, 89, 54, 68, 49, 42, 7, 5),
        (-21, 91, -54, 68, -42, 39, 8, 5),
    ],
    [
        (19, 92, 12, 61, -49, 18, 10, 8),
        (31, 91, 14, 53, -35, 27, 9, 6),
        (23, 88, 8, 48, -11, 33, 9, 8),
        (27, 94, 19, 50, 17, 27, 8, 7),
        (33, 92, 30, 46, 33, 35, 10, 7),
        (34, 85, 55, 46, 55, 19, 9, 6),
        (41, 87, 65, 42, 66, 4, 6, 4),
        (-16, 83, -40, 58, -60, 1, 11, 8),
    ],
    [
        (-26, 89, -14, 60, -18, 42, 8, 5),
        (-22, 95, 11, 62, 5, 49, 9, 5),
        (-11, 93, 24, 69, 23, 41, 8, 4),
        (11, 94, 40, 68, 39, 48, 8, 5),
        (-41, 84, -37, 61, -40, 38, 9, 5),
        (25, 84, 57, 56, 55, 38, 8, 4),
    ],
    [
        (-24, 89, -37, 60, -33, 29, 10, 6),
        (-13, 96, -28, 55, -20, 31, 10, 7),
        (0, 96, -15, 55, -6, 26, 10, 6),
        (8, 102, -2, 56, 10, 24, 9, 6),
        (15, 97, 8, 49, 21, 34, 7, 4),
        (21, 98, 19, 50, 33, 25, 10, 6),
        (22, 93, 37, 48, 47, 24, 11, 6),
        (27, 87, 63, 44, 60, 0, 8, 5),
        (-18, 93, -49, 58, -53, 17, 10, 7),
        (-28, 84, -63, 44, -58, -5, 8, 6),
    ],
    [
        (-37, 89, -20, 40, -31, 23, 8, 5),
        (-24, 98, 0, 41, -14, 25, 10, 6),
        (-17, 98, 16, 50, 3, 31, 11, 7),
        (-3, 101, 31, 52, 23, 26, 10, 7),
        (19, 93, 50, 52, 38, 24, 11, 7),
        (34, 88, 61, 47, 54, 19, 9, 5),
    ],
    [
        (14, 95, 24, 48, 59, 23, 8, 3),
        (19, 91, 32, 62, 60, 35, 9, 5),
        (-9, 89, -36, 67, -58, 32, 8, 3),
        (-2, 92, -20, 59, -49, 45, 8, 4),
        (22, 83, 56, 62, 62, 4, 5, 6),
        (-31, 84, -60, 49, -65, -5, 5, 5),
    ],
)


# One independent fitting for the face, hair and body. The Blender file
# exposes three sliders. The game stores their disjoint deltas in the
# same signed bytes, in half millimetres, alongside the original geometry.
FORM_KEYS = ("Mature face", "Alternate haircut", "Relaxed fit")


def fit_group(role, y):
    if role == 0:
        return 0
    if role == 2 or (role == 3 and y > 1.59):
        return 1
    if role in (1, 3, 4, 5, 6):
        return 2
    return -1


def variations(vertices, slot, eye):
    delta = np.zeros((len(vertices), 3), np.int8)
    for i, (p, _, uv, role, joints, weights) in enumerate(vertices):
        x, y, z = p
        X = abs(x)
        sign = -1 if x < 0 else 1
        dy = dx = dz = 0.0
        h = y - eye
        if role == 0:
            # Reduce the malar fat pad, soften the jaw, lengthen the
            # columella and open the ear lobe. Leave both corneas and the
            # moving lid margins fitted to the original eye sockets.
            front = ramp(0.015, 0.065, z)
            side = ramp(0.008, 0.061, X)
            turn = bell((h + 0.064) / 0.031)
            temple = bell((h - 0.012) / 0.026) * ramp(0.048, 0.073, X)
            jaw = bell((h + 0.088) / 0.038) * side
            cheek = bell((X - 0.044) / 0.019) * bell((h + 0.033) / 0.021)
            bridge = bell(X / 0.013) * bell((h + 0.040) / 0.011)
            lip = bell(X / 0.023) * bell((h + 0.065) / 0.012)
            jowl = bell((X - 0.031) / 0.019) * bell((h + 0.078) / 0.019)
            ear = ramp(0.062, 0.077, X) * bell((h + 0.024) / 0.026)
            lid = ramp(0.010, 0.022, abs(h))
            plane = front * lid
            dx = sign * (-0.0043 * temple + 0.0054 * jaw - 0.0052 * cheek * plane + 0.0008 * ear)
            dy = -(0.0061 * turn + 0.0025 * bridge + 0.0030 * lip + 0.0049 * cheek) * plane - 0.0067 * ear
            dz = (-0.0094 * cheek - 0.0041 * lip + 0.0053 * bridge + 0.0062 * jowl) * plane
            dz += 0.0042 * bell((h + 0.051) / 0.034) * ramp(-0.094, -0.033, z) * side
            dz *= lid
            # The back of the neck rounds as the chin tips down.
            dz += 0.0046 * bell((h + 0.11) / 0.034) * ramp(0.02, -0.023, z)
        elif role == 2:
            # Keep Jaemin's built-in glasses level. The other grooms
            # sweep toward the opposite side and the nape changes length.
            top = ramp(0.013, 0.098, h)
            fringe = ramp(0.016, 0.068, z) * ramp(0.012, 0.035, h) * ramp(0.103, 0.049, h)
            back = ramp(0.004, -0.078, z)
            temple = ramp(0.050, 0.078, X) * bell((h - 0.036) / 0.052)
            if slot == 2 and h < 0.026 and z > -0.017:
                continue
            flow = math.sin(64 * x + 16 * z + 0.47 * slot)
            flip = -1.0 if slot in (0, 1, 3) else 1.0
            if slot in (0, 2, 4):
                # Different directions of the part, uneven fringe,
                # less weight at the temples with a little more crown.
                dx = flip * top * (0.010 + 0.002 * flow) + flip * 0.011 * fringe - sign * 0.002 * temple
                dy = (0.008, 0.0, 0.003, 0.0, 0.010, 0.0)[slot] * top + fringe * (0.015 + 0.006 * flow)
                dz = -0.003 * top - 0.016 * fringe - 0.004 * back
            elif slot == 1:
                bob = ramp(0.032, -0.080, h)
                dx = 0.010 * top + sign * bob * (0.009 + 0.003 * flow) + 0.013 * fringe
                dy = 0.009 * top - 0.053 * bob + 0.013 * fringe
                dz = 0.006 * top + back * bob * 0.008 + 0.005 * fringe
            elif slot == 3:
                braid = ramp(-0.037, -0.184, h) * back
                dx = -0.012 * top - 0.022 * fringe + (0.041 + 0.007 * flow) * braid
                dy = 0.016 * fringe + 0.012 * top + 0.046 * braid
                dz = 0.004 * top - 0.027 * braid
            else:
                tail = ramp(-0.084, -0.133, z) * ramp(0.073, 0.017, h)
                dx = -0.006 * top + 0.014 * fringe - 0.017 * tail
                dy = 0.009 * top - 0.004 * fringe + 0.031 * tail
                dz = 0.004 * top + 0.009 * tail
        elif role == 3 and y > 1.59:
            # Hair tie follows the ponytail. Studs and collar stay put.
            if slot == 5 and z < -0.088:
                tail = ramp(-0.084, -0.133, z) * ramp(0.073, 0.017, h)
                dx, dy, dz = -0.017 * tail, 0.031 * tail, 0.009 * tail
        elif role in (3, 6):
            # A dropped shoulder, room in the ribs and two different
            # lengths. Fade to zero at the wrists and the collar.
            arm = sum(w for j, w in zip(joints, weights) if j in (7, 8, 9, 15, 16, 17)) / 255.0
            w = ramp(0.88, 1.03, y) * ramp(1.536, 1.37, y)
            sleeve = w * arm
            chest = w * (1.0 - arm)
            drop = ramp(1.12, 0.92, y) * (1.0 - arm)
            ease = bell((y - 1.121) / 0.151)
            dx = x * (0.067 + 0.096 * ease) * chest + 0.011 * sign * sleeve
            dx += (x - sign * 0.216) * 0.19 * sleeve + sign * 0.008 * drop
            dy = -(0.041 if slot not in (3, 5) else 0.022) * drop - 0.011 * sleeve * bell((y - 1.38) / 0.083)
            dz = (z + 0.012) * ((0.093 + 0.123 * ease) * chest + 0.135 * sleeve + 0.092 * drop)
            dz += 0.006 * ease * ramp(0.024, 0.071, z) * chest
        elif role == 4:
            if slot == 3:
                k = ramp(0.941, 0.566, y)
                dx = x * (0.042 + 0.18 * k)
                dy = -0.053 * k
                dz = z * (0.045 + 0.13 * k)
            else:
                seam = ramp(0.09, 0.217, y) * ramp(0.98, 0.71, y)
                # Elbow room around both calves while retaining the
                # sewn ankle and the original toe contact.
                dx = 0.149 * seam * (x - 0.09 * sign) + 0.0031 * sign * seam
                dz = 0.158 * seam * (z + 0.008)
        elif role == 5:
            dx = 0.057 * (x - 0.105 * sign)
            dz = 0.043 * z
        delta[i] = np.rint(np.clip(np.array([dx, dy, dz]) * 2000.0, -127, 127))
    return delta


def editing_fits(obj, vertices, delta):
    obj.shape_key_add(name="Basis")
    for j, name in enumerate(FORM_KEYS):
        key = obj.shape_key_add(name=name)
        key.value = 0.0
        for i, (p, _, _, role, *_) in enumerate(vertices):
            if fit_group(role, p[1]) == j:
                key.data[i].co = to_bl(np.array(p) + delta[i].astype(float) * 0.0005)
    obj.active_shape_key_index = 0


class Garment:
    """A small indexed mesh builder. Rings share their edges with the
    neighbouring panel. Each material island retains its own normals.
    """

    def __init__(self, vertices, faces, slot, far):
        self.slot = slot
        self.far = far
        self.female = bool(slot % 2)
        self.vertices = vertices
        self.faces = faces
        self.start = len(vertices)
        self.first_face = len(faces)

    def vertex(self, xyz, role, joints, uv):
        self.vertices.append((xyz, (0, 0, 0), uv, role, *joints))
        return len(self.vertices) - 1

    # The outermost column of the opaque cloth tile is unused by the
    # unwrap. Encode a trim type there for the one-pass material in crowd.js.
    def trim(self, xyz, role, joints, kind):
        return self.vertex(xyz, role, joints, (0.999, 0.71 + 0.03 * kind))

    def quad(self, a, b, c, d):
        self.faces.extend(((a, b, c), (a, c, d)))

    def join(self, a, b, flip=False, skip=()):
        assert len(a) == len(b)
        if flip:
            a, b = b, a
        for i in range(len(a)):
            if i not in skip:
                j = (i + 1) % len(a)
                self.quad(a[i], a[j], b[j], b[i])

    def finish(self):
        normals = defaultdict(lambda: Vector())
        for a, b, c in self.faces[self.first_face :]:
            p, q, r = (Vector(self.vertices[i][0]) for i in (a, b, c))
            area = (q - p).cross(r - p)
            if area.length < 1.0e-11:
                raise ValueError("Collapsed triangle at " + str((a, b, c)))
            for i in (a, b, c):
                normals[i] += area
        for i in range(self.start, len(self.vertices)):
            p, _, *rest = self.vertices[i]
            self.vertices[i] = (p, tuple(normals[i].normalized()), *rest)

    def fringe(self, eye_y):
        # A cut lock has a curved section and a tapered tip. Intersect the
        # individual skull, so none of the six needs a billboard at the brow.
        points = [v[0] for v in self.vertices]
        skin = [f for f in self.faces if self.vertices[f[0]][3] == 0]
        skull = BVHTree.FromPolygons(points, skin, all_triangles=True)
        head = blend((5, 1.0))
        for rx, ry, bx, by, tx, ty, width, lift in FRINGES[self.slot]:
            last = None
            # Sweep the fringe toward the part, breaking up the hairline
            # while retaining a broad temple opening on the short cuts.
            slot = self.slot
            ty += (10.0, 3.0, 9.0, 3.0, 7.0, -1.0)[slot]
            if slot in (0, 2, 4):
                tx += (-16.0, 0.0, 13.0, 0.0, -10.0, 0.0)[slot]
                tx = min(64.0, max(-64.0, tx))
            for t in (0.0, 0.28, 0.56, 0.82, 1.0):
                x = (1.0 - t) ** 2 * rx + 2.0 * t * (1.0 - t) * bx + t * t * tx
                y = (1.0 - t) ** 2 * ry + 2.0 * t * (1.0 - t) * by + t * t * ty
                w = width * (0.23 + 0.77 * (1.0 - t**2))
                spread = (0.5 + 0.5 * math.sin(math.pi * t)) * lift
                row = []
                for col in (-1.0, 0.0, 1.0):
                    X = 0.001 * (x + col * w)
                    Y = eye_y + 0.001 * (y + col * w * 0.12)
                    hit, _, _, _ = skull.ray_cast((X, Y, 0.16), (0, 0, -1))
                    Z = (
                        hit.z
                        if hit is not None
                        else max(0.0, 0.086 - 0.001 * abs(x) * 0.41 - 0.001 * max(0.0, y - 55.0))
                    )
                    dz = 0.001 * (spread + (1.0 - abs(col)) * w * 0.39)
                    row.append(self.vertex((X, Y, Z + dz), 2, head, (0.82 + 0.10 * col, 0.71 + 0.23 * t)))
                if last:
                    for k in (0, 1):
                        self.quad(row[k], row[k + 1], last[k + 1], last[k])
                last = row

    def lining(self, eye):
        # The long styles need a curved inner layer behind the ears. Keep it
        # tucked under the cut cards from the temples down to the nape.
        rows = (
            (-0.104, 0.042, 0.034, -0.025),
            (-0.098, 0.053, 0.051, -0.027),
            (-0.084, 0.064, 0.067, -0.029),
            (-0.061, 0.070, 0.078, -0.032),
            (-0.032, 0.076, 0.087, -0.032),
            (0.012, 0.075, 0.089, -0.036),
        )
        head = blend((5, 1.0))
        n = 8 if self.far else 15
        prev = None
        for y, rx, rz, cz in rows:
            row = []
            for j in range(n + 1):
                a = math.pi * (0.36 + 1.28 * j / n)
                dx = rx * math.sin(a)
                dz = cz + rz * math.cos(a)
                dy = eye + y + 0.004 * math.sin(6.0 * a)
                row.append(self.vertex((dx, dy, dz), 2, head, (0.688, 0.803)))
            if prev:
                self.join(prev, row, skip=(n,))
            prev = row

    def jewel(self, centre, radii, role, joints, trim, n=8):
        # Octagonal bezel and polished face. Orient the local drawing
        # plane out toward the street, or along the side of a wrist.
        cx, cy, cz = centre
        rx, ry, rz = radii
        wrist = cx > 0.15

        def point(x, y, z):
            pos = (cx + z, cy + y, cz - x) if wrist else (cx + x, cy + y, cz + z)
            return self.trim(pos, role, joints, trim)

        back = point(0.0, 0.0, -rz)
        front = point(0.0, 0.0, rz)
        rim = [point(rx * math.cos(TAU * i / n), ry * math.sin(TAU * i / n), 0) for i in range(n)]
        for i in range(n):
            self.faces.extend(((back, rim[i], rim[i - 1]), (front, rim[i - 1], rim[i])))

    def accessories(self, eye):
        s = self.slot
        head = blend((5, 1.0))
        if s == 5:
            # Stud earrings and a gathered tie at the ponytail root.
            for side in (-1, 1):
                self.jewel((0.078 * side, eye - 0.033, -0.005), (0.006, 0.006, 0.005), 3, head, 4)
            last = None
            for dz, rx, ry in (
                (0.013, 0.020, 0.021),
                (0.009, 0.024, 0.025),
                (-0.004, 0.024, 0.025),
                (-0.007, 0.019, 0.021),
            ):
                row = []
                for j in range(10):
                    a = TAU * j / 10
                    p = (rx * math.sin(a), eye + 0.018 + ry * math.cos(a), -0.131 + dz)
                    row.append(self.trim(p, 3, head, 5))
                if last:
                    self.join(last, row)
                last = row
        # Fit a closed band to the actual wrist contour. A spoke cast at
        # each vertex lets the straight leather chords cut across the skin.
        # Instead, each straight segment rests on an outward tangent of
        # the cross-section, including the thumb root below the cuff.
        compact = s in (0, 1, 4)
        segments = 16
        wrist = blend((9, 1.0))
        cy = (0.873, 0.875, 0.884, 0.887, 0.876, 0.877)[s]
        width = 0.003 if s == 3 else 0.007 if compact else 0.008
        margin = 0.0022 if s == 3 else 0.0026
        edges = (cy - width, cy + width)
        contours = {y: [] for y in edges}
        for face in self.faces:
            if self.vertices[face[0]][3] != 1:
                continue
            triangle = [self.vertices[k][0] for k in face]
            for a, b in zip(triangle, triangle[1:] + triangle[:1]):
                if a[0] < 0.15 or a[1] >= b[1]:
                    continue
                for y in edges:
                    if a[1] <= y <= b[1]:
                        t = (y - a[1]) / (b[1] - a[1])
                        contours[y].append((a[0] + t * (b[0] - a[0]), a[2] + t * (b[2] - a[2])))
        last = None
        for y, contour in contours.items():
            assert len(contour) > 16
            tangents = []
            for j in range(segments):
                a = TAU * (j + 0.5) / segments
                u, v = math.sin(a), math.cos(a)
                d = max(u * x + v * z for x, z in contour) + margin
                tangents.append((u, v, d))
            ring = []
            for j, (u, v, d) in enumerate(tangents):
                a, b, c = tangents[j - 1]
                det = a * v - b * u
                ring.append(((c * v - b * d) / det, (a * d - c * u) / det))
            row = [self.trim((x, y, z), 3, wrist, 3 if s == 3 else 5) for x, z in ring]
            if last:
                self.join(last, row)
            last = row
        watch_x = max(x for x, z in ring)
        cz = 0.002
        if compact:
            self.jewel((watch_x, cy, cz), (0.016, 0.016, 0.006), 3, wrist, 4, 6)
            self.jewel((watch_x + 0.003, cy, cz), (0.013, 0.013, 0.005), 3, wrist, 7, 6)
        elif s != 3:
            self.jewel((watch_x, cy, cz), (0.018, 0.018, 0.008), 3, wrist, 3)
            self.jewel((watch_x + 0.004, cy, cz), (0.015, 0.015, 0.005), 3, wrist, 7)
        else:
            self.jewel((watch_x, cy, cz), (0.006, 0.006, 0.004), 3, wrist, 4)

    def jacket(self):
        slot = self.slot
        sides = 12 if self.far else 20
        tile = 1 if slot == 5 else 0 if slot in (1, 2) else 2
        hem = (0.924, 0.887, 0.937, 0.960, 0.865, 0.972)[slot]
        hip = (0.173, 0.165, 0.173, 0.170, 0.181, 0.161)[slot]
        waist = (0.156, 0.142, 0.162, 0.138, 0.164, 0.138)[slot]
        chest = (0.168, 0.148, 0.173, 0.145, 0.170, 0.146)[slot]
        shoulders = (0.191, 0.165, 0.189, 0.162, 0.194, 0.166)[slot]
        ease = (1.0, 0.94, 1.02, 0.943, 1.055, 0.923)[slot]
        # The wrist joins at y=.895 m. The natural waist is well above
        # the pelvis of the rig. Allow room for it even in the seated pose.
        section = [
            (hem, hip, 0.137, -0.009),
            (hem + 0.014, hip + 0.002, 0.139, -0.010),
            (hem + 0.058, hip - 0.001, 0.14, -0.009),
            (1.072, waist + 0.004, 0.126, -0.010),
            (1.138, waist, 0.117, -0.014),
            (1.222, chest - 0.011, 0.123, -0.017),
            (1.288, chest, 0.135, -0.016),
            (1.336, chest + 0.003, 0.135, -0.018),
            (1.382, chest + 0.005, 0.120, -0.019),
            (1.426, shoulders, 0.101, -0.021),
            (1.443, shoulders - 0.009, 0.090, -0.020),
            (1.470, 0.125, 0.081, -0.020),
            (1.488, 0.077, 0.069, -0.017),
            (1.504, 0.042 if self.female else 0.050, 0.048, -0.015),
        ]
        if slot == 2:
            section[-2:] = [
                (1.493, 0.076, 0.064, -0.019),
                (1.526, 0.072, 0.062, -0.017),
                (1.541, 0.068, 0.061, -0.017),
                (1.544, 0.055, 0.054, -0.017),
            ]
        if self.far:
            section = [
                row for k, row in enumerate(section) if k not in (1, 3, 7, 9, 12, 13) or k == len(section) - 1
            ]
        lower = next(i for i, row in enumerate(section) if row[0] == 1.288)
        upper = next(i for i, row in enumerate(section) if row[0] == 1.443)
        width = 1 if self.far else 2
        panels = []
        start = len(self.vertices)
        first = len(self.faces)
        for j, (y, rx, rz, zc) in enumerate(section):
            ring = []
            for k in range(sides):
                a = TAU * k / sides
                u, v = math.sin(a), math.cos(a)
                front = max(0.0, v)
                rib = ramp(1.43, 1.50, y)
                chest_fullness = bell((y - 1.308) / 0.069) * front
                dart = math.sin(a * 5.0 + 0.3 * slot + 6.0 * y)
                wave = 0.0035 * dart * bell((y - 1.138) / 0.122) + 0.002 * math.sin(9.0 * a + 12.0 * y) * (
                    1 - rib
                )
                # Small compression bands at the hem. The jacket and the
                # skirt have the least stretch; no sharp shrink at the hip.
                if slot in (1, 2, 5):
                    wave += 0.004 * math.sin(y * 64 + 3 * u) * bell((y - hem - 0.095) / 0.066)
                x = u * (rx + wave)
                z = zc + v * (rz * (1.0 + (ease - 1.0) * ramp(1.02, 1.23, y)) + wave)
                z += (0.026 if self.female else 0.011) * chest_fullness
                z += front * 0.0046 * math.cos(51.0 * x - 3.0) * bell((y - 1.180) / 0.21)
                drop = 0.009 * u * (1.0 - ramp(hem, hem + 0.14, y))
                drop += (0.022 if slot in (0, 1, 3) else 0.013) * rib * front
                drop += 0.006 * u * u * ramp(1.34, 1.445, y)
                yy = y - drop
                # Facings and a cut-away collar over the actual neck.
                low_neck = (0.048, 0.021, 0.0, 0.038, 0.015, 0.019)[slot]
                cut = rib * front**7 * low_neck
                yy -= cut
                z += cut * 0.41
                # Uneven break over the waistband and side seam.
                yy += (0.005 * math.sin(3 * a + 0.22 * slot) + 0.004 * math.cos(6 * a - 0.73 * slot)) * ramp(
                    1.13, hem, y
                )
                if slot == 4:
                    yy += 0.014 * ramp(0.055, 0.0, abs(x)) * ramp(0.95, 0.868, y)

                p = (x, yy, z)
                ring.append(
                    self.vertex(
                        p,
                        3,
                        backbone(y),
                        fabric(k / sides, min(1.0, max(0.0, (1.55 - yy) / (1.55 - hem))), tile),
                    )
                )
            panels.append(ring)
        for j, (a, b) in enumerate(pairwise(panels)):
            holes = set()
            if lower <= j < upper:
                for centre in (sides // 4, 3 * sides // 4):
                    holes.update(range(centre - width, centre + width))
            self.join(a, b, skip=holes)
        # Sleeve crowns and both cuffs are sewn into the armholes. Traverse
        # the boundary in the exact order of the faces it replaces.
        for side in (1, -1):
            centre = sides // 4 if side == 1 else 3 * sides // 4
            left, right = centre - width, centre + width
            edge = (
                panels[lower][left:right]
                + [panels[j][right] for j in range(lower, upper)]
                + panels[upper][right:left:-1]
                + [panels[j][left] for j in range(upper, lower, -1)]
            )
            self.sleeve(edge, side, shoulders, tile)
        # Relax the sleeve crown only. Preserve the rest of the cut
        # including the shaped shoulder width and the shoulder blades.
        adjacency = defaultdict(set)
        for a, b, c in self.faces[first:]:
            adjacency[a].update((b, c))
            adjacency[b].update((a, c))
            adjacency[c].update((a, b))
        for _ in range(2 if self.far else 4):
            points = [Vector(v[0]) for v in self.vertices[start:]]
            for i, neighbours in adjacency.items():
                x, y, z = pt = points[i - start]
                alpha = 0.51 * ramp(0.075, 0.152, abs(x)) * ramp(1.237, 1.358, y)
                if alpha > 0:
                    centre = sum((points[j - start] for j in neighbours), Vector()) / len(neighbours)
                    self.vertices[i] = (tuple(pt.lerp(centre, alpha)), *self.vertices[i][1:])
        if not self.far or slot in (1, 4):
            self.facings(panels)

    def sleeve(self, edge, side, shoulder, tile):
        s = self.slot
        arm = 7 if side == 1 else 15
        cuff = (0.889, 0.887, 0.899, 0.896, 0.889, 0.890)[s]
        shape = (0.99, 1.02, 1.05, 0.867, 1.01, 0.94)[s]
        centre = (0.226, 0.219, 0.226, 0.215, 0.228, 0.216)[s]
        # y, centre x, horizontal and sagittal radii, z, sleeve tilt
        rows = [
            (1.391, shoulder + 0.010, 0.062, 0.068, -0.023, 1.04),
            (1.352, shoulder + 0.020, 0.058, 0.071, -0.025, 0.59),
            (1.288, centre - 0.011, 0.053, 0.068, -0.027, 0.21),
            (1.204, centre - 0.007, 0.050, 0.062, -0.033, 0.12),
            (1.157, centre - 0.009, 0.049, 0.058, -0.037, 0.06),
            (1.130, centre - 0.007, 0.048, 0.056, -0.033, 0.05),
            (1.094, centre - 0.005, 0.051, 0.057, -0.024, 0.03),
            (1.028, centre - 0.003, 0.047, 0.054, -0.019, 0),
            (cuff + 0.050, centre, 0.045, 0.055, -0.006, 0),
            (cuff + 0.045, centre, 0.039, 0.048, -0.005, 0),
            (cuff, centre, 0.035, 0.045, -0.004, 0),
            # Inward fold facing the wrist. Keep the cuff open and
            # keep the inner shadow when an arm turns to inspect a watch.
            (cuff + 0.006, centre, 0.009, 0.011, -0.002, 0),
        ]
        if self.far:
            rows = [rows[k] for k in (0, 2, 4, 7, 9, 10, 11)]
        n = len(edge)

        def point(idx, row):
            y, cx, rx, rz, cz, tilt = row
            a = TAU * idx / n
            u, v = math.sin(a), math.cos(a)
            flex = bell((y - 1.129) / 0.078)
            wrist = bell((y - cuff - 0.08) / 0.051)
            fold = (0.0056 * flex + 0.0039 * wrist) * math.sin(104.0 * y + 2.0 * v + 1.1 * u * side)
            radial = (rx * shape + fold) * u
            return (
                side * (cx + radial * math.cos(tilt)),
                y
                + radial * math.sin(tilt)
                + 0.006 * flex * math.cos(a * 2.0 + side)
                + 0.004 * wrist * math.sin(a),
                cz + v * (rz * shape + fold),
            )

        def cost(order):
            return sum(math.dist(self.vertices[k][0], point(j, rows[0])) ** 2 for k, j in zip(edge, order))

        order = min(([(t + step * j) % n for j in range(n)] for step in (-1, 1) for t in range(n)), key=cost)
        for k in edge:
            p, normal, uv, role, *_ = self.vertices[k]
            clav = 0.37 * ramp(1.301, 1.453, p[1])
            self.vertices[k] = (p, normal, uv, role, *blend((3, 0.64 - clav), (arm - 1, clav), (arm, 0.36)))
        prev = edge
        # Keep all 16 shoulder loops where these sleeves join their shirt,
        # then wind 12 samples round the smaller elbow, wrist and open cuff.
        # Reducing angular resolution here avoids deleting the cloth folds.
        step = 1 if (order[1] - order[0]) % n == 1 else -1
        for r, row in enumerate(rows):
            ring = []
            count = 12 if r and not self.far and s in (0, 5) else n
            for k in range(count):
                index = (order[0] + step * k * n / count) % n
                p = point(index, row)
                elbow = ramp(1.215, 1.087, p[1])
                shoulder_mix = 0.24 * ramp(1.305, 1.445, p[1])
                skin = blend((arm - 1, shoulder_mix), (arm, 1 - elbow - shoulder_mix), (arm + 1, elbow))
                uv = fabric(index / n, min(1.0, max(0.0, (1.51 - p[1]) / (1.51 - cuff))), tile)
                ring.append(self.vertex(p, 3, skin, uv))
            if len(prev) == count:
                self.join(prev, ring)
            else:
                # Zipper the two section loops in angular order. Every
                # boundary edge belongs to one face on each side.
                i = j = 0
                while i < n or j < count:
                    a, b = prev[i % n], ring[j % count]
                    if (2 * i + 1) * count < (2 * j + 1) * n:
                        i += 1
                        self.faces.append((a, prev[i % n], b))
                    else:
                        j += 1
                        self.faces.append((a, ring[j % count], b))
            prev = ring

    def facings(self, panels):
        # Raised folded plackets and lapels lie on a second, fitted layer.
        # Interpolate along the front arc of the actual garment so they turn
        # with the chest instead of floating forward over a bent spine.
        s = self.slot

        def contact(row, x):
            side = 1 if x >= 0 else -1
            prev, *points = [self.vertices[row[j * side]] for j in range(len(row) // 4 + 1)]
            for cur in points:
                if abs(cur[0][0]) >= abs(x):
                    a, b = prev[0], cur[0]
                    t = (x - a[0]) / (b[0] - a[0])
                    return (x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
                prev = cur
            return prev[0]

        def panel(side, shape, role, style, height=0.0):
            last = None
            for j, inner, outer in shape:
                row = panels[j]
                facing = []
                w = min(0.004, (outer - inner) * 0.37)
                for u, h in ((inner, 0.003), (inner + w, 0.009), (outer, 0.005)):
                    p = contact(row, side * u)
                    xyz = (p[0], p[1], p[2] + h + height)
                    skin = self.vertices[row[0]][4:]
                    if style is None:
                        facing.append(self.vertex(xyz, role, skin, fabric(0.3, 0.5)))
                    else:
                        facing.append(self.trim(xyz, role, skin, style))
                if last:
                    for k in range(2):
                        a, b, c, d = last[k], last[k + 1], facing[k + 1], facing[k]
                        if side > 0:
                            self.quad(a, b, c, d)
                        else:
                            self.quad(d, c, b, a)
                last = facing

        def pocket(side, base, width, inner, rows):
            # Bottomed pocket with a welt along the top. Support the width
            # with a centre point so the fabric doesn't cut into the chest.
            for welt in (False, True):
                last = None
                for j, dy in [(rows[-1], -0.011), (rows[-1], 0.0)] if welt else [(j, 0.0) for j in rows]:
                    face = []
                    for k in range(3):
                        x = inner + width * k * 0.5
                        p = contact(panels[j], side * x)
                        y = p[1] + base + dy + 0.10 * (x - inner)
                        z = p[2] + (0.011 if welt else 0.006) + 0.001 * (k % 2)
                        face.append(self.trim((p[0], y, z), 3, backbone(y), 1 if welt else 2))
                    if last:
                        for k in (0, 1):
                            q = last[k], last[k + 1], face[k + 1], face[k]
                            self.quad(*(q if side > 0 else q[::-1]))
                    last = face

        if self.far:
            for side in (1, -1):
                panel(
                    side,
                    [(j, 0.0, w) for j, w in enumerate((0.004, 0.016, 0.030, 0.045, 0.054, 0.046), 3)],
                    6,
                    4 if s == 1 else None,
                )
            return
        if s in (0, 3):
            panel(1, [(j, -0.014, 0.014) for j in range(8)], 3, 2)
            for side in (1, -1):
                panel(
                    side,
                    [
                        (7, 0.009, 0.015),
                        (8, 0.019, 0.052),
                        (9, 0.033, 0.084),
                        (10, 0.038, 0.089),
                        (11, 0.043, 0.078),
                        (12, 0.047, 0.062),
                    ],
                    3,
                    0,
                )
                # Fall of the pointed collar and a turned back upper leaf.
                panel(
                    side,
                    [
                        (8, 0.054, 0.058),
                        (9, 0.024, 0.071),
                        (10, 0.014, 0.073),
                        (11, 0.017, 0.065),
                        (12, 0.024, 0.061),
                        (13, 0.025, 0.041),
                    ],
                    3,
                    0,
                    0.011,
                )
            if s == 0:
                pocket(1, 0.0, 0.085, 0.036, [6, 7, 8])
        elif s == 1:
            panel(1, [(j, -0.016, 0.016) for j in range(6)], 6, 2)
            for side in (1, -1):
                panel(
                    side,
                    [
                        (5, 0.0, 0.016),
                        (6, 0.011, 0.026),
                        (7, 0.022, 0.039),
                        (8, 0.034, 0.052),
                        (9, 0.042, 0.059),
                        (10, 0.051, 0.067),
                        (11, 0.059, 0.072),
                        (12, 0.059, 0.068),
                    ],
                    6,
                    0,
                    0.001,
                )
                pocket(side, 0.0, 0.085, 0.041, [2, 3, 4])
                inner = None
                for j, x in [
                    (7, 0.0),
                    (8, 0.021),
                    (9, 0.032),
                    (10, 0.035),
                    (11, 0.042),
                    (12, 0.046),
                    (13, 0.038),
                ]:
                    chain = []
                    for dx in (-0.0014, 0.0014):
                        px, py, pz = contact(panels[j], side * (x + dx))
                        chain.append(self.trim((px, py, pz + 0.008), 3, backbone(py), 3))
                    if inner:
                        q = inner[0], inner[1], chain[1], chain[0]
                        self.quad(*(q if side > 0 else q[::-1]))
                    inner = chain
            x, y, z = contact(panels[7], 0.0)
            self.jewel((x, y, z + 0.010), (0.009, 0.013, 0.006), 3, backbone(y), 3)
            self.jewel((x, y, z + 0.014), (0.0055, 0.009, 0.004), 3, backbone(y), 4)
        elif s == 4:
            for side in (1, -1):
                panel(
                    side,
                    [
                        (4, 0.0, 0.009),
                        (5, 0.006, 0.053),
                        (6, 0.016, 0.077),
                        (7, 0.026, 0.100),
                        (8, 0.035, 0.111),
                        (9, 0.051, 0.082),
                        (10, 0.049, 0.103),
                        (11, 0.051, 0.082),
                        (12, 0.049, 0.069),
                    ],
                    3,
                    0,
                )
                panel(
                    side,
                    [
                        (j, 0.0, w)
                        for j, w in enumerate(
                            (0.005, 0.012, 0.020, 0.031, 0.042, 0.051, 0.059, 0.054, 0.046, 0.044), 4
                        )
                    ],
                    6,
                    None,
                )
                panel(
                    side,
                    [
                        (8, 0.027, 0.029),
                        (9, 0.019, 0.041),
                        (10, 0.011, 0.049),
                        (11, 0.009, 0.056),
                        (12, 0.016, 0.055),
                        (13, 0.015, 0.039),
                    ],
                    6,
                    4,
                    0.011,
                )
                pocket(side, 0.0, 0.091, 0.043, [2, 3])
            # The tie knot sits forward of the shirt collar.
            panel(
                1,
                [
                    (9, -0.010, 0.010),
                    (10, -0.016, 0.016),
                    (11, -0.020, 0.020),
                    (12, -0.018, 0.018),
                    (13, -0.013, 0.013),
                ],
                6,
                6,
                0.016,
            )
            panel(1, [(7, 0.064, 0.126), (8, 0.071, 0.115)], 3, 4, 0.003)
            panel(1, [(7, 0.055, 0.131), (8, 0.060, 0.126)], 3, 1, 0.006)

    def lower(self):
        s = self.slot
        skirt = s == 3
        hem = (0.076, 0.093, 0.078, 0.0, 0.075, 0.088)[s]
        ankle = (0.060, 0.065, 0.065, 0.039, 0.066, 0.076)[s]
        calf = (0.064, 0.065, 0.068, 0.050, 0.069, 0.076)[s]
        knee = (0.066, 0.068, 0.071, 0.048, 0.070, 0.078)[s]
        thigh = (0.081, 0.081, 0.087, 0.072, 0.089, 0.086)[s]
        if skirt:
            self.skirt()
            rows = [
                (0.156, 0.026, 0.026, -0.008),
                (0.253, 0.033, 0.035, -0.008),
                (0.347, 0.05, 0.056, -0.017),
                (0.41, 0.053, 0.059, -0.011),
                (0.462, 0.047, 0.052, -0.001),
                (0.511, 0.048, 0.057, 0.011),
                # Taper the hidden extension above the knee. The skirt
                # follows both hips, while each calf follows only one.
                # Opposing strides must never drive it through a pleat.
                (0.58, 0.044, 0.059, 0.007),
                (0.65, 0.033, 0.048, 0.003),
                (0.72, 0.014, 0.025, -0.004),
            ]
            if self.far:
                rows = rows[::2]
        else:
            rows = [
                (hem, ankle, 0.064, -0.007),
                (hem + 0.016, ankle + 0.001, 0.064, -0.007),
                (hem + 0.039, ankle + 0.002, 0.069, -0.005),
                (0.165, ankle + 0.005, 0.067, -0.006),
                (0.208, ankle + 0.003, 0.063, -0.009),
                (0.336, calf, 0.077, -0.015),
                (0.454, knee - 0.002, 0.069, -0.002),
                (0.496, knee, 0.080, 0.012),
                (0.546, knee, 0.077, 0.008),
                (0.658, thigh - 0.006, 0.086, 0.005),
                (0.757, thigh, 0.098, 0.001),
                (0.816, 0.081, 0.112, -0.007),
                (0.887, 0.079, 0.119, -0.013),
                (0.957, 0.075, 0.125, -0.016),
                (1.038, 0.067, 0.116, -0.016),
            ]
            if self.far:
                rows = [rows[j] for j in (0, 3, 5, 7, 9, 11, 12, 14)]
            elif s in (0, 4):
                del rows[4]
                if s == 0:
                    # This intermediate belt loop lies entirely under
                    # Jiho's shirt tail, even when seated.
                    del rows[-2]
        sides = (7 if skirt else 8) if self.far else (10 if skirt else 12)
        for side in (-1, 1):
            leg = 10 if side > 0 else 18
            previous = None
            for j, (y, rx, rz, cz) in enumerate(rows):
                ring = []
                ankle_skin = 0.38 * ramp(0.149, 0.071, y)
                upper = ramp(0.431, 0.585, y)
                pelvis = ramp(0.803, 0.978, y)
                skin = blend(
                    (0, pelvis),
                    (leg, upper - pelvis),
                    (leg + 1, 1.0 - upper - ankle_skin),
                    (leg + 2, ankle_skin),
                )
                for k in range(sides):
                    a = TAU * k / sides
                    u, v = math.sin(a), math.cos(a)
                    cx = 0.107 - 0.016 * ramp(0.590, 0.802, y)
                    shape = bell((y - 0.477) / 0.077) + 0.85 * bell((y - 0.15) / 0.084)
                    bend = 0.0048 * shape * math.sin(98 * y + 3 * u * side + 0.7 * v)
                    if s == 4:
                        bend *= 0.52
                    if skirt:
                        bend = 0
                        cx -= 0.023 * ramp(0.52, 0.72, y)
                    dz = v * (rz + bend)
                    dx = u * (rx + bend)
                    # Set-in trouser legs meet along a smooth central seam.
                    # The seat fits wholly inside the top at the waist.
                    a_hip = ramp(0.75, 0.89, y)
                    seam = ramp(0.79, 0.89, y) * max(0.0, -side * u)
                    x = side * cx + dx
                    z = dz + cz + 0.0045 * shape * v
                    yy = y
                    if not skirt:
                        xhip = side * (0.081 - 0.015 * ramp(0.865, 1.015, y)) + u * rx
                        xhip *= 1.0 - 0.042 * seam
                        x += (xhip - x) * a_hip
                        z *= 1.0 - 0.23 * ramp(0.798, 1.01, y) - 0.15 * seam
                        x *= 1.0 - 0.088 * ramp(0.825, 1.016, y)
                        # An outer pressed crease and break over the instep.
                        if s == 4:
                            z += 0.0057 * bell(u / 0.23) * v * (1 - a_hip)
                        yy += 0.0045 * math.sin(a * 2 + side + 31 * y) * shape
                        yy += 0.012 * max(0.0, v) * ramp(0.164, 0.088, y)
                    role = 1 if skirt else 4
                    # Sujin's lower legs use her existing skin tile. Use
                    # the sampled ankle tint throughout the exposed calf.
                    uv = (
                        (0.5582 + 0.002 * u, 0.129 + 0.009 * v)
                        if skirt
                        else fabric(k / sides, 0.98 - y * 0.89)
                    )
                    ring.append(self.vertex((x, yy, z), role, skin, uv))
                if previous:
                    self.join(previous, ring)
                previous = ring

    def skirt(self):
        # The skirt follows both hips; the two front panels swing with the
        # corresponding thigh, the central pleat carries both influences.
        sides = 12 if self.far else 20
        rows = [
            (0.548, 0.212, 0.166),
            (0.562, 0.210, 0.164),
            (0.623, 0.202, 0.154),
            (0.715, 0.194, 0.145),
            (0.799, 0.180, 0.136),
            (0.872, 0.167, 0.131),
            (0.946, 0.156, 0.124),
            (1.022, 0.138, 0.109),
        ]
        if self.far:
            rows = [rows[k] for k in (0, 2, 4, 7)]
        last = None
        for y, rx, rz in rows:
            ring = []
            for k in range(sides):
                a = TAU * k / sides
                u, v = math.sin(a), math.cos(a)
                wave = 0.007 * math.sin(a * 7.0) * ramp(0.855, 0.556, y)
                x = (rx + wave) * u
                z = (rz + wave) * v - 0.002
                yy = y + 0.006 * math.cos(6.0 * a) * ramp(0.931, 0.544, y)
                left = ramp(-0.114, 0.114, x)
                hips = ramp(0.62, 0.96, y)
                weights = blend((0, hips), (10, (1.0 - hips) * left), (18, (1.0 - hips) * (1.0 - left)))
                ring.append(self.vertex((x, yy, z), 4, weights, fabric(k / sides, 1 - y)))
            if last:
                self.join(last, ring)
            last = ring

    def shoe(self, side):
        s = self.slot
        foot = 12 if side == 1 else 20
        sneaker = s in (0, 2, 5)
        boot = s == 3
        front = (0.189, 0.168, 0.197, 0.180, 0.196, 0.178)[s]
        scale = (1.0, 0.87, 1.015, 0.878, 0.98, 0.96)[s]
        # Successive rings form the outsole, welt, upper, instep and collar.
        # The last two rows fit inside the bottom of the trouser leg.
        rows = [
            (0.001, 0.001, 0.052, -0.091, front - 0.004),
            (0.006, 0.006, 0.055, -0.094, front),
            (0.024, 0.022, 0.056, -0.094, front),
            (0.027, 0.026, 0.053, -0.092, front - 0.002),
            (0.062, 0.048, 0.053, -0.088, front - 0.011),
            (0.089, 0.060, 0.048, -0.079, front - 0.042),
            (0.093, 0.085, 0.041, -0.068, 0.090),
            (0.112, 0.108, 0.037, -0.062, 0.060),
            (0.146, 0.145, 0.037, -0.055, 0.042),
        ]
        if boot:
            rows.extend([(0.206, 0.205, 0.044, -0.064, 0.050), (0.224, 0.224, 0.046, -0.065, 0.051)])
        if self.far:
            rows = [rows[j] for j in (0, 2, 4, 6, len(rows) - 1)]
        n = 8 if self.far else 11
        last = None
        rings = []
        for j, (heel, toe, rx, back, end) in enumerate(rows):
            ring = []
            for k in range(n):
                a = TAU * k / n
                u, v = math.sin(a), math.cos(a)
                # Broad forefoot, softly rounded toe box and narrower heel.
                X = math.copysign(abs(u) ** 0.78, u)
                Z = math.copysign(abs(v) ** 0.86, v)
                z = (end + back) * 0.5 + Z * (end - back) * 0.5
                x = 0.104 * side + X * rx * scale * (1 + 0.10 * Z) + side * 0.052 * z
                y = heel + (toe - heel) * ramp(0.03, front, z)
                y += 0.007 * ramp(front - 0.038, front, z)
                if not sneaker:
                    y -= 0.006 * ramp(0.032, 0.098, z) * ramp(0.0, 0.065, y)
                    if j == 0:
                        y += 0.009 * bell((z - 0.018) / 0.039)
                point = ramp(0.074, 0.149, z)
                ankle = ramp(0.078, 0.174, y)
                weights = blend((foot - 1, ankle), (foot, 1.0 - ankle - point), (foot + 1, point))
                ring.append(self.vertex((x, y, z), 5, weights, fabric(k / n, 0.4 + j * 0.025)))
            if last:
                self.join(last, ring)
            else:
                for i in range(1, n - 1):
                    self.faces.append((ring[0], ring[i + 1], ring[i]))
            last = ring
            rings.append(ring)
        if not self.far:
            # Lay the laces and penny straps over the real instep, sharing
            # the shoe's foot/toe weights as the sole flexes on push-off.
            spans = (
                [(0.08, 0.23), (0.53, 0.68), (1.0, 1.16), (1.45, 1.60)]
                if sneaker
                else [(0.37, 1.13)]
                if not boot
                else [(3.30, 3.54)]
            )
            for start, stop in spans:
                last = None
                for t in (start, stop):
                    j = 5 + int(t)
                    row = []
                    for k in range(-1, 2):
                        a = Vector(self.vertices[rings[j][k]][0])
                        b = Vector(self.vertices[rings[j + 1][k]][0])
                        x, y, z = a.lerp(b, t - int(t))
                        weights = self.vertices[rings[round(t) + 5][k]][4:]
                        point = (x, y + 0.002, z + 0.002)
                        row.append(self.trim(point, 5, weights, 4 if sneaker else 5))
                    if last:
                        for k in (0, 1):
                            self.quad(last[k], last[k + 1], row[k + 1], row[k])
                    last = row
        # Visible sock closes the gap between the ankle and the trouser
        # opening in the bent-knee and heel-up phases.
        cap = self.vertex((0.104 * side, rows[-1][0], -0.012), 5, blend((foot - 1, 1.0)), fabric(0.42, 0.25))
        for i in range(n):
            self.faces.append((cap, rings[-1][i - 1], rings[-1][i]))

    def belongings(self, eye):
        """Phone in the left hand. A cap, a knit hat or an extra pair
        of frames occupies its own UV tag for optional per-row use."""
        head = blend((5, 1.0))
        hand = blend((9, 1.0))
        # Keep the telephone rigid against the palm. UV.x distinguishes
        # the display, the aluminium rim and the rear camera.
        left = (0.224, 0.215, 0.223, 0.217, 0.222, 0.216)[self.slot]
        points = []
        for j, x in enumerate((left - 0.008, left)):
            row = []
            for k, (u, v) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
                row.append(
                    self.vertex(
                        (x, 0.783 - 0.070 * v, 0.012 + 0.034 * u),
                        10,
                        hand,
                        (0.25 + 0.19 * u + 0.50 * j, 0.50 + 0.43 * v),
                    )
                )
            points.append(row)
        self.join(*points)
        self.quad(*reversed(points[0]))
        self.quad(*points[1])
        if self.slot in (0, 2, 5):
            # Curved baseball cap and folded wool beanie. The sweatbands
            # follow the forehead at the front and settle just above the
            # ears at the sides. Jiho and Yuri have different skull depths.
            wool = self.slot == 2
            tied = self.slot == 5
            n = 12 if self.far else 14 if wool else 16
            if wool:
                # Rise, width, front and back support, seam coordinate.
                profile = [
                    (0.026, 0.084, 0.108, -0.121, 0.11),
                    (0.033, 0.088, 0.112, -0.125, 0.20),
                    (0.061, 0.088, 0.108, -0.125, 0.37),
                    (0.063, 0.083, 0.102, -0.119, 0.43),
                    (0.098, 0.069, 0.078, -0.101, 0.64),
                    (0.119, 0.042, 0.043, -0.073, 0.83),
                ]
                top = 0.131
            elif tied:
                profile = [
                    (0.038, 0.080, 0.079, -0.115, 0.20),
                    (0.050, 0.082, 0.081, -0.116, 0.29),
                    (0.081, 0.077, 0.077, -0.109, 0.52),
                    (0.103, 0.062, 0.059, -0.091, 0.70),
                    (0.116, 0.035, 0.026, -0.059, 0.82),
                ]
                top = 0.122
            else:
                profile = [
                    (0.040, 0.083, 0.101, -0.124, 0.20),
                    (0.053, 0.086, 0.103, -0.126, 0.29),
                    (0.088, 0.080, 0.094, -0.119, 0.52),
                    (0.111, 0.064, 0.071, -0.096, 0.70),
                    (0.125, 0.036, 0.037, -0.061, 0.82),
                ]
                top = 0.131
            if self.far:
                del profile[1]
            rows = []
            for rise, width, front, back, t in profile:
                # Keep the middle of the long angular chords clear of the
                # brow on both resolutions. Taper the allowance at the crown.
                ease = ramp(0.108, 0.047, rise)
                if self.far:
                    width += ease * 0.002
                    front += ease * (0.0030 if tied else 0.0045)
                    back -= ease * (0.0043 if self.slot == 0 else 0.0015)
                elif not wool:
                    width += ease * 0.0007
                    front += ease * (0.0006 if tied else 0.0021)
                row = []
                for i in range(n):
                    a = i * TAU / n
                    u, v = math.sin(a), math.cos(a)
                    # The ponytail lifts just the centre of the back band.
                    lift = 0.013 * max(0, -v) ** 5 if tied else 0
                    dip = (0.006 * u * u + 0.013 * max(0, -v) - lift) * ramp(0.118, 0.035, rise)
                    z = (front + back + (front - back) * v) * 0.5
                    p = (u * width, eye + rise - dip, z)
                    row.append(self.vertex(p, 12, head, (0.49 + 0.42 * u, t)))
                if rows:
                    self.join(rows[-1], row)
                rows.append(row)
            point = self.vertex((0.0, eye + top, -0.014), 12, head, (0.49, 0.90))
            for i in range(n):
                self.faces.append((point, rows[-1][i - 1], rows[-1][i]))
            if not wool:
                prev = None
                width = 2 if self.far else 3
                for k in range(-width, width + 1):
                    u = k / width
                    v = rows[0][k]
                    x, y, z = self.vertices[v][0]
                    far_z = profile[0][2] + 0.067 - 0.036 * u * u - 0.06 * u**4
                    edge = (x * 1.035, y - 0.006 - 0.011 * u * u, far_z)
                    lower = self.vertex((x, y - 0.003, z), 12, head, (0.49 + 0.43 * u, 0.194))
                    lip = self.vertex((edge[0], edge[1] - 0.003, edge[2]), 12, head, (0.49 + 0.43 * u, 0.024))
                    end = self.vertex(edge, 12, head, (0.49 + 0.43 * u, 0.032))
                    if prev:
                        self.quad(prev[0], prev[1], end, v)
                        self.quad(prev[2], lower, lip, prev[3])
                        self.quad(prev[1], prev[3], lip, end)
                    if k == -width:
                        self.quad(v, lower, lip, end)
                    if k == width:
                        self.quad(v, end, lip, lower)
                    prev = (v, end, lower, lip)
        else:
            # A wire frame with a short bridge and swept temples.
            count = 8 if self.far else 12
            z0 = max(v[0][2] for v in self.vertices if v[3] == 7) + 0.014
            half = 0.025 if self.slot == 3 else 0.027
            for sign in (-1.0, 1.0):
                loops = []
                for r in (1.0, 0.907):
                    row = []
                    for j in range(count):
                        a = j * TAU / count
                        dx = math.copysign(abs(math.cos(a)) ** 0.80, math.cos(a))
                        dy = math.copysign(abs(math.sin(a)) ** 0.80, math.sin(a))
                        x = sign * (0.032 + r * half * dx)
                        p = (x, eye + 0.018 * r * dy + 0.002 * dx, z0 - 0.011 * dx - 0.002 * dy)
                        row.append(self.vertex(p, 11, head, (0.32, 0.80)))
                    loops.append(row)
                self.join(*loops, flip=sign < 0)
                prev = None
                for x, y, z in (
                    (0.032 + half, 0.002, z0 - 0.011),
                    (0.069, 0.003, z0 - 0.031),
                    (0.078, 0.003, -0.011),
                ):
                    row = [
                        self.vertex((x * sign, eye + y + v, z), 11, head, (0.25, 0.80))
                        for v in (-0.0016, 0.0016)
                    ]
                    if prev:
                        self.quad(*prev, *reversed(row))
                    prev = row
            bridge = []
            for sign in (-1, 1):
                x = sign * (0.032 - half)
                bridge.append(
                    [self.vertex((x, eye + y, z0 + 0.011), 11, head, (0.50, 0.80)) for y in (-0.002, 0.0006)]
                )
            self.quad(*bridge[0], *reversed(bridge[1]))

    def make(self, eye_y):
        self.belongings(eye_y)
        if self.slot in (1, 3):
            self.lining(eye_y)
        if not self.far:
            self.fringe(eye_y)
            self.accessories(eye_y)
        self.jacket()
        self.lower()
        self.shoe(-1)
        self.shoe(1)
        self.finish()


# These are the 22 game-space joint pivots in js/character/rig.js. Rotations
# on the editing rig use Blender's local bone axes. The exported game mesh
# keeps the original identity rest rotations and original joint indices.
def editing_skeleton():
    points = [
        (0, 0.98, 0),
        (0, 1.07, -0.008),
        (0, 1.20, -0.012),
        (0, 1.34, -0.018),
        (0, 1.495, -0.018),
        (0, 1.585, -0.005),
    ]
    parents = [-1, 0, 1, 2, 3, 4]
    tails = [1, 2, 3, 4, 5, (0, 1.758, 0)]
    for sign in (1, -1):
        left = len(points)
        points.extend(
            [
                (sign * x, y, z)
                for x, y, z in (
                    (0.030, 1.455, -0.010),
                    (0.190, 1.445, -0.020),
                    (0.212, 1.155, -0.025),
                    (0.228, 0.895, 0),
                    (0.092, 0.930, 0),
                    (0.098, 0.500, 0.004),
                    (0.100, 0.085, -0.012),
                    (0.104, 0.030, 0.115),
                )
            ]
        )
        parents.extend([3, left, left + 1, left + 2, 0, left + 4, left + 5, left + 6])
        tails.extend(
            [
                left + 1,
                left + 2,
                left + 3,
                (sign * 0.216, 0.758, 0),
                left + 5,
                left + 6,
                left + 7,
                (sign * 0.108, 0.026, 0.182),
            ]
        )
    data = bpy.data.armatures.new("Passengers • 22 joints")
    rig = bpy.data.objects.new("Edit rig", data)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    joints = []
    for i, name in enumerate(BONES):
        bone = data.edit_bones.new(name)
        bone.head = to_bl(points[i])
        tail = tails[i]
        bone.tail = to_bl(points[tail] if isinstance(tail, int) else tail)
        if parents[i] != -1:
            bone.parent = joints[parents[i]]
        joints.append(bone)
    bpy.ops.object.mode_set(mode="OBJECT")
    data.display_type = "STICK"
    return rig


def editing_scene(models, image, fittings):
    """A poseable near and far model for each passenger. Keep all twelve
    independent, with common bind data. Colour the editing materials with a
    sample look. The game still chooses clothes by passenger and staff role.
    """
    base = editing_skeleton()
    # Sample looks from seoul-wardrobe.js, in sRGB.
    palette = [
        (0x8DABAE, 0x333C49, 0xEBE7D9),
        (0x908A95, 0x555451, 0xB0A8AF),
        (0xC2BCAD, 0x404754, 0xC2BCAD),
        (0xAB7871, 0x56454A, 0xF1E3D2),
        (0x303849, 0x303849, 0xF3F1EB),
        (0xC18D7F, 0x4C5766, 0xC18D7F),
    ]
    materials = {}

    def swatch(label, color, texture=True):
        key = (label, color)
        if key in materials:
            return materials[key]
        rgba = tuple((((color >> shift) & 255) / 255) ** 2.2 for shift in (16, 8, 0)) + (1.0,)
        mat = bpy.data.materials.new(label)
        mat.diffuse_color = rgba
        mat.use_nodes = True
        tree = mat.node_tree
        surface = tree.nodes.get("Principled BSDF")
        surface.inputs["Base Color"].default_value = rgba
        surface.inputs["Roughness"].default_value = 0.33 if label in ("Watch", "Brass", "Shoe") else 0.72
        if label == "Brass":
            surface.inputs["Metallic"].default_value = 0.86
        if texture:
            tex = tree.nodes.new("ShaderNodeTexImage")
            tex.image = image
            tex.location = (-720, 220)
            tone = tree.nodes.new("ShaderNodeMixRGB")
            tone.location = (-390, 130)
            tone.blend_type = "MULTIPLY"
            tone.inputs[0].default_value = 1.0
            tone.inputs[2].default_value = tuple(c * 3.2 for c in rgba[:3]) + (1.0,)
            tree.links.new(tex.outputs["Color"], tone.inputs[1])
            tree.links.new(tone.outputs[0], surface.inputs["Base Color"])
            if label == "Hair":
                tree.links.new(tex.outputs["Alpha"], surface.inputs["Alpha"])
        materials[key] = mat
        return mat

    def cloth(slot, vertex):
        _, _, (u, v), role, *_ = vertex
        top, bottom, accent = palette[slot]
        if role == 10:
            return swatch("Handset", 0x263741, texture=False)
        if role == 11:
            return swatch("Frames", 0x5A3B2A, texture=False)
        if role == 12:
            return swatch("Headwear", 0x455263, texture=False)
        if role == 2:
            return swatch("Hair", 0x292421)
        if u > 0.998:
            trim = round((v - 0.71) / 0.03)
            if trim >= 3:
                return swatch(
                    *{
                        3: ("Brass", 0xB28845),
                        4: ("Pearl", 0xE7E1D8),
                        5: ("Leather", 0x403334),
                        6: ("Tie", 0x602636),
                        7: ("Watch", 0x162E42),
                    }[trim],
                    texture=False,
                )
        if role == 3:
            return swatch("Outerwear", top)
        if role == 4:
            return swatch("Skirt" if slot == 3 else "Trousers", bottom)
        if role == 5:
            return swatch("Shoe", 0xE5DDD1 if slot == 0 else 0x2B2526)
        return swatch("Facing", accent)

    for slot, ((name, _), levels) in enumerate(models):
        for lod, (vertices, _) in enumerate(levels):
            obj = bpy.data.objects[name + (" • distance" if lod else " • close")]
            rig = base
            if slot or lod:
                rig = bpy.data.objects.new("Edit rig", base.data)
                bpy.context.scene.collection.objects.link(rig)
            rig.name = obj.name + " • pose"
            rig.location = obj.location.copy()
            obj.parent = rig
            obj.location = (0, 0, 0)
            obj.modifiers.new("Passenger rig", "ARMATURE").object = rig
            mesh = obj.data
            editing_fits(obj, vertices, fittings[slot, lod])
            indices = {}
            for poly in mesh.polygons:
                v = vertices[poly.vertices[0]]
                if v[3] in (0, 1, 7):
                    continue
                material = cloth(slot, v)
                if material not in indices:
                    indices[material] = len(mesh.materials)
                    mesh.materials.append(material)
                poly.material_index = indices[material]


def bake(preview=False):
    packed = gzip.decompress(SOURCE.read_bytes())
    length = struct.unpack_from("<I", packed)[0]
    models = json.loads(packed[4 : 4 + length])
    data = packed[4 + length :]
    meshes, bytecode = [], bytearray()
    fittings = {}
    for slot, model in enumerate(models):
        versions = []
        for lod, source in enumerate((model, model["far"])):
            vertices, faces = read_mesh(source, data)
            sculpt(vertices, faces, slot, model["eyeY"])
            if not lod:
                round_crown(vertices, faces, slot, model["eyeY"])
            Garment(vertices, faces, slot, bool(lod)).make(model["eyeY"])
            # Drop unused vertices inside the stitched armhole, preserving
            # separate indices where material or UVs differ.
            kept = {}
            ix = [kept.setdefault(k, len(kept)) for face in faces for k in face]
            vertices = [vertices[k] for k in kept]
            target = body_pack(vertices, ix, bytecode)
            fittings[slot, lod] = variations(vertices, slot, model["eyeY"])
            target["form"] = len(bytecode)
            bytecode.extend(fittings[slot, lod].tobytes())
            versions.append((vertices, ix))
            # Include the largest index range rendered by a whole batch,
            # even if an individual can only wear one of the accessories.
            reserve = (48 if lod else 212) if slot in (0, 2, 5) else (68 if lod else 164)
            if slot in (0, 5):
                reserve += 80 if lod else 148  # optional apron, people-carry.js
            body = reserve + sum(vertices[ix[k]][3] not in (0, 7) for k in range(0, len(ix), 3))
            print(
                f"{model['character']} lod {lod}: {len(vertices)} vertices, {len(faces) + reserve} tris, body {body}",
                flush=True,
            )
            if body >= (1900 if lod else 5050) or len(faces) + reserve >= (2500 if lod else 9200):
                raise ValueError("Triangle budget exceeded for " + model["character"])
            if lod:
                model["far"] = target
            else:
                model.update(target)
                model["height"] = round(max(v[0][1] for v in vertices), 5)
        meshes.append(((model["name"], model["style"]), versions))
    total = len(bytecode) + (PEOPLE / "street-people.png").stat().st_size
    print(f"Mesh including fitted forms and atlas: {total:,} bytes")
    if total >= 2.2 * 1024 * 1024:
        raise ValueError("Passenger payload budget exceeded")
    manifest = {
        "version": 2,
        "tailoring": "terminal-1",
        "forms": 1,
        "atlas": "street-people.png",
        "models": models,
    }
    OUT.mkdir(exist_ok=True, parents=True)
    (OUT / "street-people.bin").write_bytes(bytecode)
    (OUT / "street-people.json").write_text(json.dumps(manifest, separators=(",", ":")) + "\n")
    if not preview:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        image = bpy.data.images.load(str(PEOPLE / "street-people.png"), check_existing=False)
        bpy.context.preferences.filepaths.save_version = 0
        artwork = OUT / "seoul-midseason.blend"
        save_blend(meshes, image, artwork, sculpted=True)
        image.filepath_raw = "//street-people.png"
        editing_scene(meshes, image, fittings)
        bpy.ops.wm.save_as_mainfile(filepath=str(artwork.resolve()), compress=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--capture", type=Path, help="Directory containing the raw MPFB bake")
    parser.add_argument("--preview", action="store_true", help="Skip editable Blender export")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
    if args.capture:
        capture(args.capture)
    bake(args.preview)
