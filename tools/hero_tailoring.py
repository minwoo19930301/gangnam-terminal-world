"""Blender construction of the protagonist's wardrobe. Units in metres.
The same pattern and UV scale are used for the normal, dye and ORM bake.
"""

from itertools import pairwise
from math import copysign, cos, exp, pi, sin

import bpy
import numpy as np
from mathutils import Vector
from minjun_starter import BASIC, FEMALE, tank

# dye (sRGB), roughness, metallic. Row-major, bottom left in Blender UV.
SHELL, DENIM, RIB, TEE, STRAP, LEATHER, PIPING, BRASS, STEEL, ZIP, THREAD, FELT = range(12)
SWATCH = [
    (91, 63, 48, 0.59, 0),
    (46, 51, 61, 0.76, 0),
    (55, 37, 30, 0.74, 0),
    (235, 231, 219, 0.86, 0),
    (54, 39, 31, 0.73, 0),
    (78, 51, 40, 0.58, 0),
    (63, 40, 27, 0.48, 0),
    (202, 159, 88, 0.39, 0.69),
    (167, 166, 162, 0.32, 0.67),
    (39, 39, 36, 0.71, 0),
    (185, 145, 96, 0.74, 0),
    (32, 39, 44, 0.92, 0),
]


if BASIC:
    SWATCH[SHELL] = (224, 220, 206, 0.91, 0)
    SWATCH[RIB] = (201, 198, 187, 0.85, 0)
    SWATCH[DENIM] = (77, 108, 143, 0.79, 0)
    SWATCH[FELT] = (47, 69, 92, 0.84, 0)


def material_maps():
    # 384 texels per swatch, gutter for distant mip levels. Angle of
    # twill changes with the warp direction on shell and denim.
    d = 384
    maps = [np.ones((3 * d, 4 * d, 4), np.float32) for _ in range(3)]
    rng = np.random.default_rng(452)
    y, x = np.mgrid[0:d, 0:d]
    for i, (r, g, b, rough, metal) in enumerate(SWATCH):
        row, col = divmod(i, 4)
        a, n, orm = [m[row * d : (row + 1) * d, col * d : (col + 1) * d] for m in maps]
        nap = rng.normal(0, 0.49, (d, d))
        fibre = np.sin(x * 1.6 + y * (0.83 if i == DENIM else -0.56))
        broad = np.sin(0.073 * x + np.sin(y * 0.036)) * np.sin(0.093 * y + 0.89 * np.sin(x * 0.056))
        noise = 0.17 * nap + 0.10 * fibre + 0.033 * broad
        if i == TEE:
            noise *= 0.33
        if i == RIB:
            noise += 0.27 * np.sin(1.78 * x)
        if i == STRAP:
            noise += 0.25 * np.sin(2.1 * y)
        if i in [SHELL, LEATHER, PIPING]:
            # Fine pebbled leather. Keep directional creasing on the
            # model and use subdued undyed variation at the grain scale.
            oil = np.sin(0.084 * x + 1.9 * np.cos(y * 0.034)) * np.sin(y * 0.046 + 0.62 * np.sin(x * 0.052))
            noise = (
                0.14 * nap
                + 0.047 * broad
                + 0.051 * oil
                + 0.06 * np.cos(x * 1.96 + np.sin(y * 0.74)) * np.sin(y * 1.42)
            )
        if BASIC and i in (SHELL, RIB):
            # Overwashed rib knit, discoloured near the hem.
            noise = 0.17 * nap + 0.06 * fibre + 0.035 * broad + 0.06 * np.sin(x * 1.56)
            if i == SHELL:
                noise -= (
                    0.145
                    * np.exp(-(((y - 33) / 37) ** 2))
                    * (0.5 + 0.5 * np.cos(0.079 * x + 0.4 * np.sin(y * 0.11)))
                )
        if BASIC and i == DENIM:
            # Twill wears through its indigo at knees and front thighs.
            area = np.exp(-(((y - 198) / 54) ** 2)) + 0.75 * np.exp(-(((y - 280) / 44) ** 2))
            fade = (0.5 + 0.5 * np.cos(2 * np.pi * (x - 12) / 357)) ** 6
            noise += area * fade * (0.51 + 0.085 * np.sin(x * 0.56 + y * 0.016)) + 0.023 * np.sin(0.22 * x)
        if i == ZIP:
            noise = 0.4 * np.cos(y * 0.47) + 0.12 * nap
        if metal:
            noise *= 0.12
        # Save linear NORMAL and ORM values with Blender's non-color transfer.
        a[:, :, :3] = np.array([r, g, b]) / 255 * (1 + 0.42 * noise[:, :, None])
        nx, ny = [np.roll(noise, 1, k) - np.roll(noise, -1, k) for k in (1, 0)]
        norm = np.stack([nx, ny, np.full_like(nx, 1.45)], 2)
        n[:, :, :3] = 0.5 + 0.5 * norm / np.linalg.norm(norm, axis=2, keepdims=True)
        orm[:, :, 0] = 0.98
        orm[:, :, 1] = rough + 0.09 * noise
        orm[:, :, 2] = metal
    return maps


def blend(a, b, t):
    t = max(0, min(1, t))
    if a == b:
        return {a: 1.0}
    return {a: 1 - t, b: t}


def torso(z):
    if z < 1.11:
        return blend("hips", "spine1", (z - 1.025) / 0.085)
    if z < 1.25:
        return blend("spine1", "spine2", (z - 1.155) / 0.095)
    return blend("spine2", "spine3", (z - 1.29) / 0.096)


def power(value, k):
    return copysign(abs(value) ** k, value)


def bell(x):
    return exp(-x * x)


def outfit(key, bones):
    coords, weights, faces, uvs = [], [], [], []

    def pt(p, w):
        coords.append(p)
        weights.append(w)
        return len(coords) - 1

    def quad(verts, tile, u, v, r, s):
        row, col = divmod(tile, 4)
        faces.append(verts)
        uvs.extend(
            [
                ((col + 0.035 + x * 0.93) / 4, (row + 0.035 + y * 0.93) / 3)
                for x, y in [(u, v), (r, v), (r, s), (u, s)]
            ]
        )

    def loft(rows, n, vertex, tile):
        # Subdivision rings share vertices across UV seams, even at a
        # fabric change. First point is centred on the zipper, facing -Y.
        prev = None
        for j, row in enumerate(rows):
            ring = [pt(*vertex(row, 2 * pi * i / n)) for i in range(n)]
            if j:
                t = tile(j) if callable(tile) else tile
                for i in range(n):
                    k = (i + 1) % len(ring)
                    quad(
                        (prev[i], prev[k], ring[k], ring[i]),
                        t,
                        i / n,
                        (j - 1) / (len(rows) - 1),
                        (i + 1) / n,
                        j / (len(rows) - 1),
                    )
            prev = ring

    def cord(centers, radius, tile, skin, n=6):
        prev = None
        for j, p in enumerate(centers):
            t = (Vector(centers[min(j + 1, len(centers) - 1)]) - Vector(centers[max(j - 1, 0)])).normalized()
            a = t.cross(Vector((0, 1, 0))).normalized()
            if a.length < 0.2:
                a = t.cross(Vector((1, 0, 0))).normalized()
            b = t.cross(a)
            w = skin(p[2]) if callable(skin) else skin[j]
            ring = [
                pt(tuple(Vector(p) + radius * (a * cos(2 * pi * i / n) + b * sin(2 * pi * i / n))), w)
                for i in range(n)
            ]
            if j:
                for i in range(n):
                    k = (i + 1) % n
                    quad((prev[i], prev[k], ring[k], ring[i]), tile, i / n, 0, (i + 1) / n, 1)
            prev = ring

    if BASIC:
        tank(pt, quad, cord, coords, weights, torso, SHELL, RIB)
    else:
        # One continuous shell. Omit a rectangular patch at each shoulder
        # and sew the set-in sleeve onto the same weighted edge. The unzipped
        # panels share their inner edges with an inset jersey and collar.
        chest = [
            # height, half-width, half-depth, drop at centre front
            (0.940, 0.142, 0.101, 0),
            (0.939, 0.162, 0.123, 0),
            (0.944, 0.166, 0.126, 0),
            (0.971, 0.168, 0.126, 0),
            (0.977, 0.168, 0.126, 0),
            (0.981, 0.171, 0.128, 0),
            (0.993, 0.176, 0.131, 0),
            (1.011, 0.173, 0.127, 0),
            (1.029, 0.174, 0.127, 0),
            (1.054, 0.166, 0.120, 0),
            (1.079, 0.162, 0.117, 0),
            (1.114, 0.157, 0.114, 0),
            (1.159, 0.156, 0.112, 0),
            (1.207, 0.163, 0.111, 0),
            (1.257, 0.167, 0.116, 0),
            (1.309, 0.167, 0.121, 0),  # underarm
            (1.351, 0.184, 0.126, 0),
            (1.396, 0.194, 0.119, 0),
            (1.438, 0.192, 0.109, 0.003),
            (1.476, 0.187, 0.093, 0.012),  # shoulder seam
            (1.489, 0.157, 0.084, 0.015),
            (1.504, 0.113, 0.077, 0.024),
            (1.515, 0.083, 0.073, 0.030),
            (1.518, 0.074, 0.071, 0.030),
            (1.519, 0.065, 0.066, 0.031),
            (1.515, 0.060, 0.059, 0.031),
            (1.510, 0.040, 0.037, 0.031),
        ]

        def shell(row, a):
            z, w, d, drop = row
            x = w * power(sin(a), 0.88 if z < 1.50 else 1.0)
            h = z - drop * max(0.0, cos(a)) ** 2
            # The two front panels fall away from the zip and bend over
            # a crew-neck insert. All distances are from the pattern centre.
            opened = max(0, min(1, (z - 1.159) / 0.33))
            if cos(a) > 0.92:
                if abs(x) < 0.0001:
                    d -= 0.013 * opened**0.42
                else:
                    step = round(abs(a if a <= pi else a - 2 * pi) * 16 / pi)
                    if step == 1:
                        if z >= 1.159:
                            x = copysign(0.003 + 0.060 * opened**1.3, x)
                        elif z > 1.05:
                            x *= (1.159 - z) / 0.109
                        if z > 1.476:
                            x *= 1 - 0.32 * min(1, (z - 1.476) / 0.04)
                    elif step == 2:
                        x = copysign(max(abs(x), 0.078 * opened), x)
                d += 0.007 * opened
            v = z - 0.32 * abs(x) + 0.008 * sin(3 * a)
            folds = 0.004 * sin(112 * v) * bell((z - 1.027) / 0.049)
            folds += 0.003 * cos(83 * (z + 0.34 * abs(x))) * bell((z - 1.157) / 0.098)
            folds += 0.002 * sin(11 * a + 4 * z) * bell((z - 1.25) / 0.17)
            # Sweeping folds converge at the two pocket edges. The shoulder
            # blades sit above a softer, recessed lumbar panel.
            px = abs(x)
            gather = z - 0.31 * px - 0.012 * sin(2 * a)
            folds += 0.008 * bell((gather - 1.001) / 0.019) - 0.006 * bell((gather - 1.028) / 0.018)
            folds += 0.006 * bell((z - 1.256 - 0.39 * px) / 0.023) * bell((px - 0.113) / 0.055)
            folds += 0.009 * bell((px - 0.093) / 0.061) * bell((z - 1.377) / 0.081)
            if cos(a) < 0:
                folds -= 0.005 * bell(x / 0.030) * bell((z - 1.345) / 0.140)
                folds += 0.005 * bell((z - 1.159 + 0.25 * x) / 0.031) * bell(x / 0.145)
                h += 0.012 * bell(x / 0.083) * bell((z - 1.396) / 0.037)
            back = 0.008 + 0.006 * bell((z - 1.373) / 0.089)
            if FEMALE:
                x *= (
                    1
                    - 0.09 * bell((z - 1.15) / 0.119)
                    - 0.086 * bell((z - 1.39) / 0.11)
                    + 0.124 * bell((z - 0.965) / 0.078)
                )
                d -= 0.008 * bell((z - 1.166) / 0.104)
                if cos(a) > 0:
                    d += 0.015 * bell((z - 1.323) / 0.072) * bell((px - 0.06) / 0.078)
            y = back - (d + folds) * power(cos(a), 0.93)
            # Unfold the inner neck rings into the true jersey neckline.
            if z > 1.489 and cos(a) > 0.7:
                t = min(1, (z - 1.489) / 0.026)
                x = (1 - t) * x + t * w * sin(a)
                y = (1 - t) * y + t * (0.009 - d * cos(a))
            links = torso(h)
            if z >= 1.515:
                links = blend("spine3", "neck", min(0.60, (z - 1.509) * 20))
            elif z >= 1.309 and abs(x) > 0.085:
                side = "L" if x > 0 else "R"
                share = min(0.85, (abs(x) - 0.085) / 0.115) * min(1, (z - 1.309) / 0.093)
                links = {b: v * (1 - share) for b, v in links.items()}
                links["clav" + side] = share * 0.65
                links["upperarm" + side] = share * 0.35
            return (x, y, h), links

        yoke = {}
        for j, row in enumerate(chest):
            for i in range(32):
                if not (15 < j < 19 and 5 < i % 16 < 11):
                    yoke[j, i] = pt(*shell(row, i * pi / 16))
            if j:
                for i in range(32):
                    if 15 < j <= 19 and 5 <= i % 16 < 11:
                        continue
                    k = (i + 1) % 32
                    tile = RIB if j < 5 else SHELL
                    if j >= 23 or (j >= 13 and i in (0, 31)):
                        tile = TEE
                    elif j >= 18:
                        tile = LEATHER
                    quad(
                        (yoke[j - 1, i], yoke[j - 1, k], yoke[j, k], yoke[j, i]),
                        tile,
                        i / 32,
                        (j - 1) / len(chest),
                        (i + 1) / 32,
                        j / len(chest),
                    )

        # Roll the collar up off the back of the neck, then turn it down
        # into two pointed leaves. The edge and underside use darker hide.
        collar = []
        for i in range(1, 32):
            a = i * pi / 16
            t = max(0, cos(a))
            fx, fy, fz = coords[yoke[22, i]]
            u, v = sin(a), -cos(a)
            spread = copysign(1, u) if abs(u) > 0.001 else 0.0
            tab = t**4
            notch = 0.036 * tab if i in (1, 31) else 0
            rim = (
                0.073 * u + spread * (0.043 * tab - notch * 0.31),
                0.011 + 0.074 * v - 0.024 * tab,
                1.537 - 0.038 * tab,
            )
            # A hand-cut corner has an open neck and a point directly
            # over the outer chest. The yoke anchors the back of the roll.
            if i in (1, 31):
                fx, fy, fz = coords[yoke[21, i]]
            panel = [
                (fx, fy, fz - 0.004),
                (0.073 * u + spread * 0.040 * tab, 0.011 + 0.072 * v - 0.020 * tab, 1.530 - 0.034 * tab),
                rim,
                (rim[0] + 0.006 * u, rim[1] + 0.006 * v, rim[2] + 0.002),
                (
                    0.121 * u + spread * (0.070 * tab - notch),
                    0.016 + 0.099 * v - 0.049 * tab,
                    1.484 - 0.065 * tab + notch,
                ),
                (
                    0.120 * u + spread * (0.070 * tab - notch),
                    0.016 + 0.096 * v - 0.049 * tab,
                    1.482 - 0.065 * tab + notch,
                ),
            ]
            # Close the leaf underneath, without extending through the shirt.
            ring = [pt(p, weights[yoke[22, i]]) for p in panel]
            if collar:
                last = collar[-1]
                for j, tile in enumerate([PIPING, SHELL, SHELL, SHELL, PIPING, LEATHER]):
                    k = (j + 1) % len(ring)
                    quad(
                        (last[j], ring[j], ring[k], last[k]),
                        tile,
                        (i - 2) / 30,
                        j / 6,
                        (i - 1) / 30,
                        (j + 1) / 6,
                    )
            if i in (1, 31):
                for ids in [(0, 1, 2, 3), (0, 3, 4, 5)]:
                    quad(tuple(ring[k] for k in ids[:: 1 if i == 1 else -1]), PIPING, 0, 0, 1, 1)
            collar.append(ring)

        # Gently raised welt strips are sewn to the shell's weighted vertices.
        # The upper edge catches the light, the lower edge turns under.
        def welt_strip(path):
            rows = []
            for vertex in path:
                x, y, z = coords[vertex]
                rows.append(
                    [
                        pt((x, y + lift, z + offset), weights[vertex])
                        for lift, offset in ((0.001, 0.006), (0.004, 0.003), (0.004, -0.001), (0.001, -0.003))
                    ]
                )
            for left, right in pairwise(rows):
                for j, tile in enumerate([LEATHER, PIPING, RIB]):
                    quad((left[j], left[j + 1], right[j + 1], right[j]), tile, 0, 0, 1, 1)

        welt_strip([yoke[17, i] for i in range(11, 22)])
        front = [coords[yoke[j, 0]] for j in range(1, 13)]
        skins = [weights[yoke[j, 0]] for j in range(1, 13)]
        for dx in (-0.005, 0.005):
            cord([(dx, y - 0.001, z) for x, y, z in front], 0.004, RIB, skins, 4)
        cord([(0, y - 0.004, z) for x, y, z in front], 0.0026, BRASS, skins, 4)
        _, y, z = front[-1]
        cord(
            [
                (0, y - 0.004, z + 0.001),
                (0, y - 0.010, z - 0.007),
                (0.002, y - 0.012, z - 0.032),
                (0.002, y - 0.011, z - 0.034),
            ],
            0.0042,
            BRASS,
            lambda _: skins[-1],
            5,
        )

        def side_panels(sign, name):
            ids = [yoke[j, sign % 32] for j in range(12, 22)]
            for delta, radius, tile in [(0.004, 0.005, PIPING), (0, 0.00165, BRASS)]:
                cord(
                    [(x + sign * delta, y - 0.003, h) for x, y, h in (coords[v] for v in ids)],
                    radius,
                    tile,
                    [weights[v] for v in ids],
                    4,
                )
            # Slash pockets wrap around the waist. Turn the fold toward
            # the side seam and sink the cut edges into the leather.
            panels = []
            for row in chest[7:14]:
                a = 0.595 + (row[0] - 1.0) * 1.95
                panel = []
                for delta, height in [
                    (-0.082, -0.002),
                    (-0.066, 0.005),
                    (0.014, 0.005),
                    (0.033, 0.0005),
                    (0.064, -0.002),
                ]:
                    (x, y, z), w = shell(row, sign * (a + delta))
                    panel.append(pt((x + sign * height * sin(a), y - height * cos(a), z), w))
                panels.append(panel)
            for lower, upper in pairwise(panels):
                for i, tile in enumerate((PIPING, LEATHER, RIB, STRAP)):
                    quad((lower[i], lower[i + 1], upper[i + 1], upper[i])[::sign], tile, 0, 0, 1, 1)
            for tip in (panels[0], panels[-1]):
                quad(tuple(tip[:4]), PIPING, 0, 0, 1, 1)

            def sleeve(row, a):
                z, r, d, rise = row
                t = (z - 0.895) / 0.55
                if FEMALE:
                    r *= 0.92 - 0.052 * bell((z - 1.344) / 0.14)
                    d *= 0.92
                x = 0.228 - 0.027 * t + 0.005 * sin(t * pi)
                if FEMALE:
                    # Keep the cuff clear of the fuller high hip and follow
                    # the narrower deltoid towards the armhole.
                    x += 0.008 * bell((z - 0.97) / 0.058) - 0.019 * bell((z - 1.36) / 0.138)
                y = 0.026 * sin(t * 2.16) + 0.005 * bell((z - 1.152) / 0.048)
                # Taper the arm at the wrist. The elbow bulges outwards
                # where the cloth bunches on the opposite side.
                r += (
                    0.001 * bell((z - 1.298) / 0.065)
                    - 0.005 * bell((z - 1.128) / 0.048)
                    - 0.004 * bell((z - 0.994) / 0.080)
                )
                d += 0.002 * bell((z - 1.250) / 0.078) + 0.003 * bell((z - 1.099) / 0.042)
                k = z + 0.020 * cos(a) + 0.008 * sin(2 * a) + 0.005 * sign
                fold = 0.003 * sin(k * 128) * bell((z - 1.149) / 0.068)
                fold += 0.003 * sin(k * 159) * bell((z - 0.983) / 0.034)
                fold += 0.003 * bell((k - 1.141) / 0.016) - 0.003 * bell((k - 1.168) / 0.020)
                fold += 0.004 * bell((z - 0.979 - 0.02 * sin(a)) / 0.014)
                h = z + rise * sin(a)
                if z > 1.294:
                    h += 0.013 * bell((z - 1.364) / 0.041) * max(0, sin(a))
                w = blend("forearm" + name, "upperarm" + name, (z - 1.105) / 0.105)
                if h > 1.367:
                    w = blend("upperarm" + name, "clav" + name, 0.36 * (h - 1.367) / 0.1)
                return (sign * (x + (r + fold) * sin(a)), y - (d + fold) * cos(a), h), w

            # As the sleeve approaches the armhole its ring plane turns
            # outward, rounding the deltoid while shortening the inside seam.
            rows = [
                (0.896, 0.014, 0.021, 0),
                (0.893, 0.029, 0.035, 0),
                (0.897, 0.033, 0.039, 0),
                (0.931, 0.035, 0.041, 0),
                (0.935, 0.036, 0.042, 0),
                (0.939, 0.044, 0.049, 0),
                (0.949, 0.048, 0.052, 0),
                (0.964, 0.046, 0.051, 0),
                (0.984, 0.048, 0.053, 0),
                (1.010, 0.047, 0.052, 0),
                (1.055, 0.049, 0.057, 0),
                (1.093, 0.052, 0.061, 0),
                (1.113, 0.051, 0.060, 0),
                (1.133, 0.051, 0.061, 0),
                (1.152, 0.052, 0.061, 0),
                (1.176, 0.051, 0.061, 0),
                (1.205, 0.053, 0.063, 0),
                (1.250, 0.056, 0.067, 0.007),
                (1.294, 0.057, 0.069, 0.024),
                (1.326, 0.058, 0.071, 0.044),
                (1.352, 0.055, 0.073, 0.061),
                (1.372, 0.044, 0.073, 0.074),
                (1.385, 0.023, 0.070, 0.078),
            ]
            perimeter = (
                [(j, 5) for j in range(17, 19)]
                + [(19, i) for i in range(5, 11)]
                + [(j, 11) for j in range(19, 15, -1)]
                + [(15, i) for i in range(11, 5, -1)]
                + [(j, 5) for j in range(15, 17)]
            )
            rings = [[pt(*sleeve(row, i * pi / 10)) for i in range(20)] for row in rows]
            rings.append([yoke[j, (sign * i) % 32] for j, i in perimeter])
            for j, (lower, upper) in enumerate(pairwise(rings)):
                for i in range(20):
                    k = (i + 1) % 20
                    verts = (lower[i], lower[k], upper[k], upper[i])
                    quad(
                        verts[::sign],
                        RIB if j < 4 else SHELL,
                        i / 20,
                        j / len(rows),
                        (i + 1) / 20,
                        (j + 1) / len(rows),
                    )

            # Ease the sleeve cap into the square armhole. A few local
            # relaxation passes soften corners without rounding the cuffs.
            cap = {v for ring in rings[-5:] for v in ring}
            links = {v: set() for v in cap}
            for face in faces:
                for i, v in enumerate(face):
                    if v in cap:
                        links[v].update((face[i - 1], face[(i + 1) % 4]))
            for _ in range(5):
                averaged = {
                    v: sum((Vector(coords[k]) for k in adj), Vector()) / len(adj) for v, adj in links.items()
                }
                for v, center in averaged.items():
                    coords[v] = tuple(Vector(coords[v]).lerp(center, 0.6))

            # Smooth the rig weights through the armhole along with the
            # cloth. Otherwise arm swings pinch the sleeve into the torso.
            for _ in range(2):
                eased = {}
                for v, neighbours in links.items():
                    influence = {b: 0.54 * t for b, t in weights[v].items()}
                    for neighbour in neighbours:
                        for b, t in weights[neighbour].items():
                            influence[b] = influence.get(b, 0) + 0.46 * t / len(neighbours)
                    eased[v] = influence
                for v, blend_weights in eased.items():
                    weights[v] = blend_weights

            # Two fine seams follow the yoke into the collar. They share
            # weights with the panel so the trim stays put when arms lift.
            for seam, side in [(5, -1), (11, 1)]:
                path = [yoke[j, (sign * seam) % 32] for j in range(15, 22)]
                seam_skin = [weights[i] for i in path]
                cord(
                    [(x, y + side * 0.001, h + 0.0007) for x, y, h in (coords[i] for i in path)],
                    0.0014,
                    PIPING,
                    seam_skin,
                    4,
                )

        side_panels(-1, "R")
        side_panels(1, "L")

    def trousers(sign, name):
        def knee(row, a):
            z, r, d = row
            # Tuck both legs beneath the ribbed hem and keep a rounded seat.
            tuck = min(1, max(0, (z - 0.867) / 0.077))
            r *= 0.89 - 0.12 * tuck + 0.040 * bell((z - 0.77) / 0.112) - 0.032 * bell((z - 0.49) / 0.061)
            d *= 0.89 - 0.18 * tuck + 0.057 * bell((z - 0.68) / 0.091) - 0.053 * bell((z - 0.477) / 0.050)
            center = 0.102 - 0.015 * min(1, z / 0.845) - 0.020 * bell((z - 0.945) / 0.097)
            yy = (
                0.005
                + 0.013 * bell((z - 0.875) / 0.072)
                + 0.018 * bell((z - 0.32) / 0.18)
                - 0.010 * bell((z - 0.755) / 0.08)
            )
            k = z + 0.028 * sin(a) + sign * 0.006 + 0.011 * cos(2 * a)
            fold = 0.004 * sin(113 * k) * bell((z - 0.487) / 0.076) + 0.005 * sin(168 * k) * bell(
                (z - 0.172) / 0.051
            )
            fold += 0.004 * cos(133 * (z - 0.019 * sin(2 * a))) * bell((z - 0.756) / 0.069)
            # Pressed front creases soften over the knee and ankle break.
            fold += 0.005 * bell((z - 0.445 + 0.026 * sin(a)) / 0.019) - 0.004 * bell(
                (z - 0.494 - 0.011 * sin(a)) / 0.015
            )
            d += 0.004 * abs(cos(a)) ** 27 * bell((z - 0.44) / 0.33)
            if FEMALE:
                r *= 0.94 + 0.12 * bell((z - 0.87) / 0.10)
                d *= 0.94 + 0.12 * bell((z - 0.87) / 0.10)
            x = sign * center + (r + fold) * power(sin(a), 0.91)
            y = yy - (d + fold) * power(cos(a), 0.89)
            w = blend("shin" + name, "thigh" + name, (z - 0.434) / 0.136)
            if z > 0.808:
                w = blend("thigh" + name, "hips", (z - 0.808) / 0.141)
            return (x, y, z), w

        legs = [
            (0.096, 0.050, 0.058),
            (0.098, 0.055, 0.069),
            (0.114, 0.056, 0.070),
            (0.132, 0.059, 0.072),
            (0.16, 0.063, 0.076),
            (0.175, 0.065, 0.079),
            (0.192, 0.069, 0.084),
            (0.216, 0.064, 0.079),
            (0.249, 0.063, 0.079),
            (0.31, 0.066, 0.084),
            (0.364, 0.066, 0.079),
            (0.405, 0.066, 0.076),
            (0.443, 0.067, 0.079),
            (0.47, 0.069, 0.083),
            (0.494, 0.068, 0.077),
            (0.511, 0.072, 0.084),
            (0.538, 0.069, 0.085),
            (0.578, 0.072, 0.086),
            (0.631, 0.077, 0.097),
            (0.689, 0.08, 0.099),
            (0.731, 0.086, 0.103),
            (0.753, 0.086, 0.108),
            (0.781, 0.086, 0.11),
            (0.813, 0.087, 0.112),
            (0.838, 0.089, 0.117),
            (0.873, 0.101, 0.126),
            (0.918, 0.106, 0.124),
            (0.966, 0.107, 0.12),
            (0.991, 0.098, 0.109),
        ]
        loft(legs, 16, knee, lambda j: FELT if j < 2 else DENIM)
        cord(
            [knee(row, sign * pi / 2)[0] for row in legs[1:-1:2]],
            0.0019,
            FELT,
            lambda z: knee((z, 0, 0), 0)[1],
            4,
        )

        # Rear welts follow the seat, with dipped corners.
        welt = [knee(legs[25], pi + sign * a)[0] for a in np.linspace(-0.63, 0.63, 8)]
        cord(
            [(x, y + 0.002, h - 0.008 * sign * x) for x, y, h in welt],
            0.0024,
            FELT,
            lambda _: knee(legs[25], 0)[1],
            4,
        )

    denim_start = len(coords)
    trousers(-1, "R")
    trousers(1, "L")
    me = bpy.data.meshes.new(key + "_cloth")
    me.from_pydata(coords, [], faces)
    me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.asarray(uvs, np.float32).ravel())
    me.update()
    obj = bpy.data.objects.new(me.name, me)
    bpy.context.scene.collection.objects.link(obj)
    groups = {b: obj.vertex_groups.new(name=b) for b in bones}
    for i, links in enumerate(weights):
        for bone, value in links.items():
            if value > 0:
                groups[bone].add([i], value, "REPLACE")
    return obj, len(coords) - denim_start
