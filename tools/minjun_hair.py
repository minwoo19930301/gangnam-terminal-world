"""Asymmetrically parted haircut. All construction dimensions are in millimetres.

A fitted opaque underlayer, two banks of swept locks and a finer tapered
hairline share a strand atlas. The mesh is generated from the bare scalp,
with all vertices weighted to the head joint.
"""

from math import cos, exp, pi, radians, sin

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def hair_map():
    """Four groom swatches, bottom to top in UV space is root to tip.

    First quarter is opaque, then two different bundles and a loose wisp.
    Use the same swatches for the editor and all three in-game LODs.
    """
    n = 256
    rng = np.random.default_rng(8941)
    v, u = np.mgrid[0 : 2 * n, 0:n] / n
    v *= 0.5
    out = np.ones((n * 2, n * 4, 4), np.float32)
    for tile in range(4):
        patch = out[:, n * tile : n * (tile + 1)]
        s = u + 0.032 * np.sin(5 * v + 3 * u) + 0.007 * np.cos(6 * v + 21 * u)

        # Narrow dark channels between clusters of finer, variegated hairs.
        def noise(freq, shift, s=s):
            return np.interp(
                s + 0.002 * np.cos(shift + 3 * v + 74 * s),
                np.linspace(-0.1, 1.1, freq),
                rng.uniform(-1, 1, freq),
            )

        clump = noise(15, 4)
        strand = noise(109, 6)
        fine = noise(204, 0)
        intensity = 0.75 + 0.35 * clump + 0.51 * strand + 0.24 * fine
        intensity *= 0.95 - 0.20 * np.cos(7.4 * v + 2 * clump)
        alpha = np.ones_like(v)
        if tile:
            distance = np.abs(2.0 * s - 1.0)
            density = (
                (0.82 if tile == 1 else (0.61 if tile == 2 else 0.42))
                + 0.32 * strand
                + 0.195 * fine
                + 0.115 * clump
            )
            alpha = np.clip(1.05 + 4.0 * (density - distance), 0.0, 1.0)
            alpha *= np.clip((1.0 - v - 0.065 + 0.052 * strand + 0.06 * fine) * 9.0, 0.0, 1.0)
            if tile == 3:
                alpha *= np.clip(0.28 + strand * 1.7 + fine, 0.0, 1.0)
                alpha *= np.minimum(1.0, v * 8.0)
            alpha *= (
                np.clip(6.1 * (v - 0.06 + 0.066 * strand + 0.055 * fine + 0.023 * clump), 0.0, 1.0) ** 1.6
            )
        else:
            intensity *= 0.73
            alpha *= np.clip((1.020 - v + 0.025 * strand + 0.034 * fine + 0.008 * clump) * 18.0, 0.0, 1.0)
        patch[:, :, :3] = np.array([0.117, 0.109, 0.103]) * np.maximum(0.29, intensity[:, :, None])
        patch[:, :, 3] = alpha
    return out


def style_hair(hair, scalp_end):
    skin = bpy.data.objects[hair.name.rsplit("_", 1)[0] + "_body"].data
    scalp = BVHTree.FromPolygons(
        [v.co.copy() for v in skin.vertices],
        [tuple(p.vertices) for p in skin.polygons if max(p.vertices) < scalp_end],
    )
    rng = np.random.default_rng(461)
    bm = bmesh.new()
    bones = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()
    head = hair.vertex_groups["head"].index
    centre = Vector((0, 10, 1672))

    def vertex(point):
        v = bm.verts.new(point * 0.001)
        v[bones][head] = 1.0
        return v

    def strip(previous, row, lo, hi, u0, u1, fan=0):
        count = len(row) - 1
        for i in range(count):
            face = bm.faces.new((previous[i], previous[i + 1], row[i + 1], row[i]))
            face.smooth = True
            a, b = (u0 + (u1 - u0) * j / count for j in (i, i + 1))
            for loop, xy in zip(face.loops, [(a, lo), (b, lo), (b, hi), (a, hi)]):
                u, v = xy
                loop[uv].uv = (u if not fan else 0.125 + 0.59 * (u - 0.125) + fan * (v - 0.5) * 1.7, v)

    # The lower contour, starting at the middle of the forehead. Small
    # sideburns at 68 degrees, a notch above the ear, then down to the nape.
    contour = [
        (0, 63),
        (7, 61),
        (17, 60.6),
        (27, 61),
        (35, 65),
        (41, 67),
        (46, 70),
        (51, 76),
        (56, 81),
        (59, 91),
        (64, 104),
        (69, 106),
        (73, 99),
        (78, 94),
        (85, 92),
        (94, 92),
        (100, 94),
        (106, 97),
        (112, 112),
        (118, 121),
        (129, 124),
        (139, 131),
        (151, 133),
        (166, 135),
        (180, 137),
    ]

    def polar(a, h):
        return Vector((sin(a) * sin(h), -cos(a) * sin(h), cos(h)))

    def fitted(d, lift=0):
        point = scalp.ray_cast((centre + 165 * d) * 0.001, -d, 0.154)[0]
        if point is None:
            # At the ear opening or the underside of the hairline.
            point = (centre + d * 82) * 0.001
        return point * 1000 + d * float(lift)

    # Keep an opaque layer just under the longer strands to frame the
    # temples, even in the far model with most of the fine wisps gone.
    sectors = [(-a, h) for a, h in contour[-1:0:-1]] + contour
    prev, lo = None, 0.0
    for j, t in enumerate([0, 0.135, 0.27, 0.405, 0.54, 0.68, 0.795, 0.89, 0.955, 1]):
        row = []
        for angle, limit in sectors[:-1]:
            a = radians(angle)
            bow = sin(radians(7 * angle)) * exp(-((angle / 50) ** 2))
            h = radians((limit + 0.93 * bow + 0.4 + 5.0 * exp(-(((angle + 24) / 24) ** 2))) * t)
            d = polar(a, h)
            loft = 4.7 + 5.7 * max(0.0, cos(h)) ** 2 + 1.5 * max(0.0, -cos(a)) * sin(h)
            # Raise the locks on either side of the part,
            # letting them run down to the occiput without a gap.
            side = exp(-(((abs(d.x - 0.26) - 0.43) / 0.36) ** 2))
            loft += (
                (1.0 + 4.0 * side + 4.0 * max(0.0, -d.y))
                * min(1.0, max(0.0, d.z * 1.9))
                * min(1.0, max(0.0, 1.35 - d.y * 2.0))
            )
            loft += 5.2 * exp(-(((abs(d.x) - 0.72) / 0.21) ** 2)) * max(0.0, d.z)
            loft += 4.0 * exp(-(((d.y + 0.55) / 0.48) ** 2)) * max(0.0, d.z)
            loft += 0.6 * exp(-(((d.y + 0.77) / 0.22) ** 2) - ((d.x + 0.52) / 0.3) ** 2)
            loft += 2.7 * exp(-((d.y / 0.28) ** 2)) * max(0.0, d.z)
            # The occipital tuft sits on top of a fuller cushion at the back of the head.
            loft += 10.4 * exp(-(((d.y - 0.52) / 0.42) ** 2)) * max(0, d.z) * (1 - abs(d.x) * 0.52)
            # A little asymmetric volume and separation where the roots part.
            loft += exp(-(((d.y + 0.64) / 0.27) ** 2)) * max(0.0, d.z) * (2 + 2.4 * sin(13 * d.x - 5 * d.y))
            # The part travels from the brow towards the centre of the crown.
            blend = max(0.0, min(1.0, -d.y * 2 + 0.8)) * max(0.0, d.z)
            loft += (2.9 - 4.1 * d.x - 9.0 * exp(-(((d.x + 0.35 * d.y - 0.04) / 0.082) ** 2))) * blend
            loft *= 1.0 - min(1.0, max(0.0, (t - 0.78) / 0.22)) ** 1.5
            if j in (7, 8):
                loft += (4.3 if j == 7 else 2.1) * exp(-((angle / 61) ** 2))
            p = fitted(d, 0.66 + 1.8 * exp(-(((angle + 21) / 24) ** 2)) if j == 9 else loft)
            row.append(row[0] if j == 0 and row else vertex(p))
        row.append(row[0])
        if j == 1:
            for i in range(len(row) - 1):
                f = bm.faces.new((prev[0], row[i + 1], row[i]))
                for l, p in zip(f.loops, [(0.125, 0.01), (0.17, 0.23), (0.08, 0.23)]):
                    l[uv].uv = p
        elif j:
            for i in range(0, len(row) - 1, 4):
                # Comb the silky base sideways beneath the lifted roots.
                fan = 0.058 if i == 20 else -0.055 if i == 24 else 0.0
                strip(prev[i : i + 5], row[i : i + 5], lo, t, 0.008, 0.242, fan)
        prev, lo = row, t

    # Ring indices run from the nape towards the right ear. Reverse this
    # patch only. The ribbon basis below gives outward normals directly.
    bmesh.ops.reverse_faces(bm, faces=list(bm.faces))

    bm.normal_update()
    shell = BVHTree.FromBMesh(bm)

    def drape(p):
        # Keep back locks close to the undercoat instead of letting the
        # tips project away from the skull in profile.
        d = (p - centre).normalized()
        hit = shell.ray_cast((centre + 165 * d) * 0.001, -d, 0.15)[0]
        if d.y < -0.63 and d.z > 0.11:
            root = fitted(d)
            rise = (p - root).dot(d)
            cap = 6.2 + 24 * min(1, max(0, (d.z - 0.212) / 0.475))
            # A soft transition from the forehead to the upper sweep.
            cap -= 2.5 * max(0, (d.z - 0.52) / 0.38)
            p -= d * max(0, rise - cap)
            return p
        if hit is None:
            return p
        q = 1000 * hit
        gap = (p - q).dot(d)
        room = 2.2 + 11.5 * max(0.0, -d.y - 0.2)
        return p - d * max(0, gap - room)

    def ribbon(points, widths, tile, bulge=0, fit=True):
        n = len(points)
        last = None
        for i, p in enumerate(points):
            v = i / (n - 1)
            axis = (points[min(i + 1, n - 1)] - points[max(i - 1, 0)]).normalized()
            outward = (p - centre).normalized()
            side = axis.cross(outward).normalized()
            w = float(widths[i])

            def emit(co):
                return vertex(drape(co) if fit else co)

            row = [emit(p - side * w)]
            if bulge:
                row.append(emit(p + outward * w * bulge))
            row.append(emit(p + side * w))
            if last:
                strip(last, row, (i - 1) / (n - 1), v, (tile + 0.02) * 0.25, (tile + 0.98) * 0.25)
            last = row

    # A comb path starts at the part, travels over the parietal ridge
    # and curls backward at the temple. Stagger the arches across the top.
    def wave(sign, f, thin):
        pts = []
        widths = []
        phi = 47.4 - f * 97.4 + 1.5 * sin(29 * f)
        sweep = 76.0 - f * 14.0 + rng.uniform(-2, 2)
        split = 18 - f * 21 + 2.4 * sin(11 * f)
        offset = rng.uniform(-1.0, 1.0) + (-0.5 if sign == 1 else 0.87)
        w = rng.uniform(3.0, 8.0) if thin else rng.uniform(12.0, 16.0)
        for t in (0.0, 0.07, 0.145, 0.23, 0.327, 0.431, 0.54, 0.67, 0.82, 1.0):
            bend = sin(pi * t)
            a = radians(split + sign * (sweep - sign * split) * t**1.06)
            b = radians(
                phi
                - (0.25 * phi + 19.0) * t
                - 5.0 * sin(2.0 * pi * t) * (1.0 - f)
                + offset * 2.65 * bend
                + 2.5 * sin(15 * f) * bend
            )
            d = Vector((sin(a), -cos(a) * sin(b), cos(a) * cos(b)))
            ease = (1.0 - exp(-t * 13)) * (1.0 - t**4)
            lift = (
                2.0
                + ease * (14.0 + offset + 7.0 * (1.0 - f) ** 2 + 5.0 * sin(1.6 * pi * t) + thin * 2.7)
                + (2.0 + 10.0 * f) * (1.0 - t) ** 4
            )
            lift -= min(1.0, t * 8.0) * 3.7 * (1.0 - f) ** 2
            lift += 2.0 * max(0.0, 0.27 - t) * 3.6 + 1.9 * sin(15 * f) * bend - 2.2 * max(0.0, t - 0.55)
            lift -= 6.6 * min(1, max(0, (f - 0.58) / 0.42)) * bend**0.65
            pts.append(fitted(d, lift))
            widths.append(w * (0.34 + 0.9 * bend**0.55 - 0.21 * t**4))
        ribbon(pts, widths, 3 if thin else 1 + int(f * 13) % 2, 0 if thin else 0.25)

    for sign in (-1, 1):
        for f in np.linspace(0, 1, 10):
            wave(sign, f, False)
        for f in np.linspace(0, 0.9, 8):
            wave(sign, f + rng.uniform(-0.025, 0.025), True)

    # The back flows out and down from the whorl, falling close to the
    # neck. Shorter locks above and in front of the ears.
    for sign in (-1, 1):
        for i in range(36):
            a = 60.0 + i * 3.38 + rng.uniform(-1.0, 1.0)
            h = np.interp(a, *zip(*contour))
            root = h - rng.uniform(27, 51) if a < 110 else rng.uniform(16, 44)
            length = h - root + rng.uniform(-2, 1) if a < 110 else h - root + rng.uniform(1, 6)
            w = rng.uniform(5.0, 9.0) if a < 110 else rng.uniform(9.0, 15.0)
            pts = []
            widths = []
            for t in (0.0, 0.22, 0.43, 0.64, 0.84, 1.0):
                d = polar(
                    radians(
                        sign
                        * (
                            a
                            - (6.0 + 12.0 * (a > 110))
                            * sin(pi * (1.0 - t) * 0.84)
                            * min(1.0, (180.0 - a) / 38.0)
                        )
                    ),
                    radians(root + length * t),
                )
                lift = (
                    (3.3 + 9.5 * (a > 110)) * (1.0 - t) ** 1.45
                    + (4.0 + 2.0 * (a > 110)) * sin(t * pi) ** 0.72
                    + rng.uniform(-0.9, 0.95)
                )
                pts.append(fitted(d, lift))
                widths.append(w * (1.0 - 0.92 * t**2))
            ribbon(pts, widths, 1 + i % 2)

    def relaxed(points):
        # Soften the bends after tracing the scalp. Root and tip stay fixed.
        for _ in range(2):
            row = [0.2 * a + 0.6 * b + 0.2 * c for a, b, c in zip(points, points[1:], points[2:])]
            points = [points[0], *row, points[-1]]
        return points

    # Tousled side part. Each lock starts at a separate follicle along
    # the hairline, lifts away from the forehead, then curves backwards
    # over the temple. Broad locks support the finer broken highlights.
    def brush_back(sign, fraction, layer):
        root = 9.0 + (sign * 52.0 - 9.0) * fraction + rng.uniform(-1.3, 1.3)
        h0 = np.interp(abs(root), *zip(*contour)) + rng.uniform(-1.6, 1.4)
        h0 += -0.6 + 1.05 * sin(radians(7 * root)) * exp(-((root / 50) ** 2))
        arc = 1.0 - fraction**1.45
        lean = 1.0 if sign < 0 else 0.86
        w = rng.uniform(5.3, 8.9) if layer == 0 else rng.uniform(2.5, 5.3)
        variation = 1.7 * sin(16 * fraction + sign) + rng.uniform(-1.7, 1.7)
        length = 95 - 29 * arc + rng.uniform(-4, 4)
        points, widths = [], []
        for t in (0, 0.06, 0.13, 0.205, 0.29, 0.39, 0.50, 0.625, 0.76, 0.89, 1.0):
            curve = sin(pi * t)
            a = root + (sign * length - root) * (t - 0.023 * sin(2 * pi * t))
            a += sign * (0.5 * variation * curve + 0.85 * sin(2 * pi * t) * arc)
            h = h0 + (72 - h0 - 15 * arc) * t**1.4
            h -= (8.2 + 14 * arc) * lean * sin(pi * t**0.85)
            h += variation * curve + 1.05 * sin(3 * pi * t + variation * 0.32) * curve
            lift = (13 + 15 * arc) * lean + variation + layer * 2.2
            loft = 0.8 + lift * (1.0 - exp(-4 * t)) * (1 - t**3.0)
            loft += 1.05 * sin(3 * pi * t + 0.5 * variation) * curve + 4.4 * t**2
            points.append(fitted(polar(radians(a), radians(h)), loft))
            widths.append(w * (0.11 + 1.16 * curve**0.62 - 0.075 * t))
        ribbon(
            relaxed(points),
            widths,
            3 if layer else 1 + int(fraction * 16) % 2,
            0 if layer else 0.22,
            fit=True,
        )

    for sign, n in ((-1, 18), (1, 12)):
        for layer in (0, 1):
            for fraction in np.linspace(0.0, 1.0, n):
                brush_back(sign, fraction, layer)

    # Fine growth softens the edge where the longer locks lift off the brow.
    for sign in (-1, 1):
        for j in range(32):
            a = 9 + (sign * 56 - 9) * j / 32 + rng.uniform(-1.1, 1.1)
            h = np.interp(abs(a), *zip(*contour)) + rng.uniform(1.6, 4.7)
            lean = rng.uniform(8, 13) * sign
            pts = []
            w = rng.uniform(2.2, 5.8)
            for t in (0, 0.19, 0.44, 0.73, 1.0):
                d = polar(radians(a + t * lean), radians(h - t * 14.0))
                pts.append(fitted(d, 0.65 + 7.3 * sin(t * pi * 0.58) ** 1.4))
            ribbon(pts, [w * 0.21, w * 0.7, w, w * 0.78, w * 0.24], 3 if j % 3 else 2)

    # A broad, overlapping curtain, longer on the side away from the part.
    # The emerging tuft first lifts above the hairline and rolls forward
    # before its layered ends turn in towards the temple.
    for sign, count in ((-1, 19), (1, 8)):
        long_side = sign < 0
        for layer in range(2):
            for j in range(count):
                f = j / count
                start = 17 + rng.uniform(-1.4, 1.4) - 8 * f
                stop = (-4 - 50 * f if long_side else 31 + 24 * f) + rng.uniform(-2, 2)
                height = 62 - 38 * f + rng.uniform(-1.5, 1.5)
                base = (78.8 + 6.5 * f if long_side else 74.0 + 6 * f) + rng.uniform(-4.2, 3.7)
                lift = rng.uniform(-1.5, 1.5) + 2.0 * layer
                looseness = rng.uniform(-2.1, 1.8)
                points, widths = [], []
                width = rng.uniform(7.7, 10.5) if not layer else rng.uniform(2.2, 4.9)
                for t in (0, 0.07, 0.148, 0.231, 0.314, 0.399, 0.487, 0.58, 0.675, 0.77, 0.86, 0.94, 1.0):
                    arch = sin(pi * t)
                    a = start + (stop - start) * (t + 0.054 * sin(2 * pi * t)) + looseness * arch
                    h = (
                        height
                        + (base - height) * t**1.55
                        - (5.9 + looseness) * arch
                        + 1.2 * sin(pi * t * 2) * arch
                    )
                    d = polar(radians(a), radians(h))
                    loft = 1.4 + (7.2 + 16 * f + lift) * arch**0.81 + (4.9 + 16 * f) * (1 - t) ** 2
                    p = fitted(d, loft)
                    points.append(p)
                    widths.append(width * (0.23 + arch**0.55 - 0.19 * t))
                ribbon(
                    relaxed(points),
                    widths,
                    3 if layer else 1 + j % 2,
                    0 if layer or j % 2 else 0.19,
                    fit=True,
                )

    # Short single wisps break up the sharp edge of the part.
    for j in range(8):
        pts = []
        for t in (0, 0.16, 0.31, 0.5, 0.72, 0.87, 1):
            a = 16 - (18 + 3.2 * j) * t - 2 * sin(pi * t)
            h = 61 - j * 1.8 + (17 + 2 * j) * t**1.4 + 2 * sin(j)
            pts.append(fitted(polar(radians(a), radians(h)), 3 + (7 + 0.7 * j) * sin(pi * t) ** 0.67))
        ribbon(pts, [0.6, 2.5, 3, 3.2, 2.1, 1.3, 0.25], 3)

    # Press the crown down slightly without flattening the ends of the
    # locks or moving the hairline. Keep the same stature as the street cast.
    for v in bm.verts:
        t = min(1.0, max(0.0, (v.co.z - 1.728) / 0.07))
        v.co.z -= 0.0028 * t * t * (3.0 - 2.0 * t)

    bm.to_mesh(hair.data)
    bm.free()
    hair.data.update()
