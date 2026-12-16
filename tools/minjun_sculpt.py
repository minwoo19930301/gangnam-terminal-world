"""Retarget Tiffany Do's VALID faces (MIT) to the terminal rig.
The original vertices, UV seams, gaze centres and lid shapes come from
fit_portrait.py. Coordinates here are in mm relative to the eye midpoint.
"""

from math import pi, cos, sin
from os import getenv
from pathlib import Path

import numpy as np
from mathutils.bvhtree import BVHTree

from minjun_starter import BASIC, FEMALE

EYE_LINE = 1662
root = Path(getenv("MINJUN_FIT", "shots/cast16/atlas"))
FIELD = np.load(root / ("F.npz" if FEMALE else "M.npz"))


def fade(start, end, x):
    u = np.clip((x - start) / (end - start), 0, 1)
    return u * u * (3 - 2 * u)


def bell(x):
    return np.exp(-x * x)


class Part:
    def __init__(self):
        self.p, self.closed, self.uv, self.polys, self.weights, self.tint = [], [], [], [], [], []

    def add(self, x, d, h, uv=None, closed=None, neck=0.0, color=(1, 1, 1)):
        # D is anterior distance. Blender faces -Y.
        def co(x, d, h):
            return (x * 0.001, -d * 0.001, (h + EYE_LINE) * 0.001)

        self.p.append(co(x, d, h))
        self.closed.append(co(*closed) if closed is not None else self.p[-1])
        self.uv.append(uv if uv is not None else (0.734 + x * 0.0024, 0.52 + h * 0.0032))
        self.weights.append(neck)
        self.tint.append(color)
        return len(self.p) - 1

    def bridge(self, bottom, top, reverse=False, wrap=False):
        for i in range(0 if wrap else 1, len(bottom)):
            p = tuple(dict.fromkeys((bottom[i - 1], bottom[i], top[i], top[i - 1])))
            if len(p) > 2:
                self.polys.append(p[::-1] if reverse else p)

    def write(self, obj):
        me = obj.data
        me.from_pydata(self.p, [], self.polys)
        uv = me.uv_layers.new(name="UVMap")
        coords = np.asarray([self.uv[l.vertex_index] for l in me.loops], np.float32)
        if hasattr(self, "corner_uv"):
            # Keep the separate ear and mouth UV islands without splitting normals.
            coords[: len(self.corner_uv)] = self.corner_uv
        uv.data.foreach_set("uv", coords.ravel())
        for i, n in enumerate(self.weights):
            if n < 1:
                obj.vertex_groups["head"].add([i], 1 - n, "REPLACE")
            if n > 0:
                obj.vertex_groups["neck"].add([i], n, "REPLACE")
        me.update()
        return np.asarray(self.closed, np.float32)


def skin_map(color):
    """Pack the original face texels across the upper half of the skin map.
    The old crop and shirt colours in the VALID atlas shouldn't reappear
    under the new hair cards or where the neck meets the new shirt.
    """
    source = FIELD["rgb"].astype(np.float32) / 255
    # Only the face, neck and ear islands occupy this UV region. Rebalance
    # the warm source light and fade it into the colour of the new body.
    surface = source[768:1792].reshape(512, 2, 1024, 2, 3).mean((1, 3))
    base = np.array([0.866, 0.695, 0.591])
    rgb = surface * [0.94, 1.01, 1.07]
    v, u = np.mgrid[768:1792:2, :2048:2] / 2048
    fade_hair = fade(0.854, 0.825, v) * fade(0.162, 0.21, u) * fade(0.486, 0.44, u)
    face = fade(0.54, 0.62, v) * fade_hair
    # Fade the baked eyebrows into the strand roots. Their outer edge
    # should not survive as a second brow when changing the arch.
    brow = bell((v - (0.822 if FEMALE else 0.824)) / 0.013) * fade(0.016, 0.035, abs(u - 0.326))
    face *= 1 - 0.8 * brow
    face *= 1 - fade(0.33, 0.165, rgb[..., 0]) * fade(0.107, 0.15, abs(u - 0.326))
    ear = fade(0.37, 0.416, v) * fade(0.6, 0.54, v) * fade(0.109, 0.078, u)
    pigment = rgb - base
    if FEMALE:
        pigment *= [0.8, 0.76, 0.77]
        pigment *= 1 - 0.61 * (bell((v - 0.768) / 0.042) * bell((abs(u - 0.326) - 0.064) / 0.041))[..., None]
        pigment += [0.013, 0.016, 0.022]
        blush = bell((v - 0.713) / 0.036) * bell((abs(u - 0.326) - 0.073) / 0.032)
        pigment += blush[..., None] * [0.026, -0.009, -0.005]
    color[512:, :, :3] += pigment * np.maximum(face, ear)[..., None]


def shape(xyz):
    x, d, h = xyz.T
    a = abs(x)
    # Fit the cranium inside a new parted groom. Remove the updo's bulge
    # behind the head while preserving the jaw, lips, nose and brow planes.
    nape = fade(0, -78, d)
    top = fade(15, 100, h)
    lateral = fade(39, 80, a)
    width = x * (1 - lateral * (0.085 if FEMALE else 0.102))
    height = h * (1 - (0.087 if FEMALE else 0.13) * top)
    depth = d + nape * (d + 102) * (-0.52) * fade(-87, -42, h)
    # Round out the tied-up back of the source and roll the fringe
    # naturally onto the forehead at the upper temples.
    crown = fade(52, 103, h)
    depth += crown * fade(-22, -90, d) * (0.44 * (d + 80) + 12)
    width *= 1 - 0.05 * top
    height += 6.5 * top * bell(x / 56) * bell((d + 10) / 71)
    depth -= 3 * bell((h - 83) / 22) * fade(28, 58, d)
    # Ease the pinnae inward without flattening the inner cartilage.
    ear = fade(74, 96, a) * fade(25, 0, d)
    width -= np.sign(x) * ear * (2.6 if FEMALE else 3.8)
    depth += (6 if not FEMALE else 2) * top * fade(0, 56, d)
    # Ease irregularities at the crown into an ellipsoid so the hair
    # flows over the scalp even along the original tied hair.
    y = depth + 12
    radius = np.sqrt((width / 73) ** 2 + (y / 101) ** 2 + ((height - 9) / 110) ** 2)
    blend = fade(43, 91, h) * 0.92 + fade(-100, -129, d) * fade(0, 38, h) * fade(84, 47, h) * 0.56
    scale = 1 + blend * (1 / np.maximum(radius, 0.8) - 1)
    width *= scale
    depth = y * scale - 12
    height = (height - 9) * scale + 9
    # Blend both sockets and globes with the same deformation to keep the
    # wet lid edge in contact. The original male eye aperture is retained.
    if FEMALE:
        orbit = fade(45, 65, d) * fade(25, 13, abs(a - 30)) * fade(22, 7, abs(h))
        width += orbit * 0.114 * (x - 30 * np.sign(x))
        height += orbit * (0.415 * h + 1.48 - 0.185 * (a - 30))
        width *= 1 - 0.077 * bell((h + 62) / 29) * fade(20, 48, a)
        width *= 1 - 0.056 * bell((h + 37) / 13) * fade(22, 15, a)
        # Slightly shorter midface and chin. The mouth projects less
        # in profile and meets the chin without pulling its corners.
        height += 5.8 * bell((h + 107) / 34) * fade(4, 53, d) + 1.4 * bell((h + 40) / 19) * fade(69, 89, d)
        depth -= 3.6 * bell((h + 66) / 15) * bell(x / 23) * fade(60, 83, d)
        depth -= 0.64 * bell((h + 8.7) / 4.6) * bell((a - 32) / 15) * fade(55, 75, d)
        depth += 0.92 * bell((h + 17) / 9) * bell((a - 32) / 14) * fade(55, 75, d)
        depth += 1.7 * bell(x / 8) * bell((h + 34) / 12)
        height += 1.9 * bell((h + 68) / 8) * bell((a - 21) / 7) * fade(50, 85, d)
    else:
        # Taper below the cheekbone into the jaw angle. Keep the ear rim
        # and centre of the face fixed, including the lids at full blink.
        side = fade(19, 51, a) * fade(-16, -36, h)
        cheek = bell((h + 54) / 28)
        jaw = bell((h + 82) / 30)
        width *= 1 - side * (0.048 * cheek + 0.096 * jaw) * fade(-38, 1, d)
        depth -= 2.8 * cheek * bell((a - 42) / 19) * fade(13, 53, d) * fade(-16, -36, h)
        # Give the chin a clear underside, easing back into the throat.
        depth += 1.5 * bell((h + 98) / 12) * bell(x / 23) * fade(51, 74, d)
        height += 4.1 * bell((h + 107) / 18) * fade(73, 45, d) * fade(-8, 19, d)
        width *= 1 - 0.073 * fade(-71, -113, h) * fade(56, 19, d)
        depth -= 3.4 * fade(-82, -113, h) * fade(65, 41, d) * fade(-5, 24, d)
        depth += 1.25 * bell((h + 14) / 6) * bell((a - 32) / 14) * fade(55, 75, d)
    return np.stack((width, depth, height), axis=1)


def boundary(tris):
    edges = set()
    for a, b, c in tris:
        for i, j in ((a, b), (b, c), (c, a)):
            if (j, i) in edges:
                edges.remove((j, i))
            else:
                edges.add((i, j))
    next_vert = dict(edges)
    while next_vert:
        i = next(iter(next_vert))
        ring = []
        while i in next_vert:
            ring.append(i)
            i = next_vert.pop(i)
        assert ring[0] == i
        yield ring


def blend_neck(skin, rim, xyz):
    # Start from the open boundary and slide each loop down to the shared
    # neckline. Keep the angle order even at the two irregular nape loops.
    angle = np.unwrap(np.arctan2(xyz[rim, 0], xyz[rim, 1] + 14))
    if angle[-1] < angle[0]:
        rim = rim[::-1]
        angle = angle[::-1]
    # Even out the multi-row cut while retaining its local vertex density.
    angle = (
        0.6 * angle + 0.2 * np.r_[angle[-1] - 2 * pi, angle[:-1]] + 0.2 * np.r_[angle[1:], angle[0] + 2 * pi]
    )
    prev = rim
    for t in [0.25, 0.57, 1.0] if BASIC else [0.25, 0.57, 1.0, 1.47]:
        row = []
        for i, theta in zip(rim, angle):
            x, d, h = xyz[i]
            u = min(1, t)
            r = (43 if FEMALE else 45) - 2 * sin(u * pi)
            height = -140 - 6 * cos(theta) - 69 * max(0, t - 1)
            # Match the shoulder ring at the nape and ease into the skull.
            depth = (1 - u) * d + u * (-14 + 52 * cos(theta))
            if not FEMALE:
                depth += max(0, -cos(theta)) ** 2 * (14 * u * (1 - u) - 2.1 * u)
            row.append(
                skin.add(
                    (1 - u) * x + u * r * sin(theta),
                    depth,
                    h + u * (height - h),
                    uv=(0.231, 0.24),
                    neck=0.35 + 0.65 * u,
                )
            )
        skin.bridge(row, prev, wrap=True)
        if t == 1:
            # The portrait ends here. Only the jacket continues below its collar.
            skin.portrait_end = len(skin.p)
        prev = row


def head(skin, lashes, brows, globes):
    src = FIELD["xyz"]
    tris = FIELD["tris"]
    xyz = shape(src)
    delta = FIELD["delta"]
    shut = shape(src + delta)
    shut[:, 0] = xyz[:, 0]
    rims = list(boundary(tris))
    neckline = max(rims, key=len)
    for _ in range(3):
        band = xyz[neckline]
        xyz[neckline] = 0.5 * band + 0.25 * (np.roll(band, 1, axis=0) + np.roll(band, -1, axis=0))
    shut[neckline] = xyz[neckline]
    for i, (x, d, h) in enumerate(xyz):
        weight = fade(-69, -119, h) * fade(67, 27, d) * 0.35
        # Lift the upper lid and sculpt a second fold. The crease relaxes
        # during the blink rather than remaining stamped on the eyeball.
        tint = np.ones(3)
        if FEMALE and 10 < abs(x) < 54 and d > 56:
            t = (abs(x) - 31) / 16.5
            ridge = 10.2 + 0.82 * t - 6.85 * t * t
            crease = fade(1.10, 0.63, abs(t)) * bell((h - ridge) / 1.07)
            d -= 1.12 * crease
            tint -= crease * np.array([0.54, 0.70, 0.66])
            rim = fade(1.1, 0.76, abs(t)) * bell((h - 6.14 - 1.58 * t + 6.7 * t * t) / 0.93)
            tint -= rim * np.array([0.53, 0.62, 0.59])
        skin.add(x, d, h, uv=(0.23, 0.23), closed=shut[i], neck=weight, color=tint)
    skin.polys.extend(map(tuple, tris))
    skin.scalp_end = len(skin.p)
    skin.corner_uv = FIELD["uv"].reshape(-1, 2).copy()
    skin.corner_uv[:, 1] = np.clip(skin.corner_uv[:, 1] + 0.125, 0.504, 0.995)
    blend_neck(skin, neckline, xyz)

    # Keep the original eye mesh under the existing gaze shader.
    globe = shape(FIELD["globe"])
    for sign in (1, -1):
        start = len(globes.p)
        for x, d, h in globe:
            globes.add(sign * x, d, h, uv=(0.5 + (x - 30) / 40, 0.5 + h / 40))
        for f in FIELD["eye_faces"]:
            globes.polys.append(tuple(start + f[::sign]))

    # The two free margins in the scan are the lash roots. Select the
    # upper arc by how far the source blink brings it down.
    for ring in rims:
        if len(ring) != 30:
            continue
        upper = sorted((i for i in ring if delta[i, 2] < -1.2), key=lambda i: xyz[i, 0])
        prev = []
        for v in (0, 0.32, 1):
            row = []
            for j, i in enumerate(upper):
                u = j / (len(upper) - 1)
                length = (2.95 if FEMALE else 1.65) * (0.42 + sin(u * pi) ** 0.6)
                p = xyz[i] + [0, 4.45 + length * v, -0.12 + v * length * 0.72]
                q = shut[i] + [0, 4.05 + length * v, 0.24 - v * length * 0.72]
                row.append(lashes.add(*p, uv=(u, v), closed=q))
            if prev:
                lashes.bridge(prev, row)
            prev = row
    # Short brow fibres rest on the actual frontal bone.
    skull = BVHTree.FromPolygons(xyz.tolist(), tris.tolist(), all_triangles=True)
    for side in (-1, 1):
        prev = []
        for v in (0, 0.33, 0.66, 1):
            row = []
            for u in np.linspace(0, 1, 20):
                x = side * (11.8 + 43 * u)
                h = 17.3 + 3.45 * sin(u * 2.39) - 3.1 * u**5 + (1.45 if FEMALE else 0)
                h += (v - 0.5) * (8.15 if FEMALE else 9.6) * (1 - 0.64 * u * u)
                hit = skull.ray_cast((x, 135, h), (0, -1, 0))[0]
                row.append(brows.add(x, hit.y + 0.58, h, uv=(u, v)))
            if prev:
                brows.bridge(prev, row, reverse=side < 0)
            prev = row
