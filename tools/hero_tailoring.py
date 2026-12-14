"""Blender construction of the protagonist's wardrobe. Units in metres.
The same pattern and UV scale are used for the normal, dye and ORM bake.
"""

from itertools import pairwise
from math import copysign, cos, exp, pi, sin

import bpy
import numpy as np
from mathutils import Vector

# dye (sRGB), roughness, metallic. Row-major, bottom left in Blender UV.
SHELL, DENIM, RIB, TEE, STRAP, LEATHER, PIPING, BRASS, STEEL, ZIP, THREAD, FELT = range(12)
SWATCH = [
    (62, 87, 100, 0.67, 0),
    (51, 54, 62, 0.83, 0),
    (36, 51, 62, 0.82, 0),
    (235, 231, 219, 0.86, 0),
    (54, 39, 31, 0.73, 0),
    (112, 65, 41, 0.47, 0),
    (64, 37, 26, 0.56, 0),
    (202, 159, 88, 0.39, 0.69),
    (167, 166, 162, 0.32, 0.67),
    (39, 39, 36, 0.71, 0),
    (185, 145, 96, 0.74, 0),
    (32, 39, 44, 0.92, 0),
]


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
        noise = 0.26 * nap + 0.13 * fibre + 0.046 * broad
        if i == RIB:
            noise += 0.31 * np.sin(1.12 * x)
        if i == STRAP:
            noise += 0.25 * np.sin(2.1 * y)
        if i in [LEATHER, PIPING]:
            noise = 0.24 * nap + 0.1 * broad + 0.12 * np.sin(x * 0.51 + np.sin(y * 0.3)) * np.sin(y * 0.5)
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

    # One continuous shell. Omit a rectangular patch at each shoulder
    # and sew the set-in sleeve onto the same weighted edge. The collar
    # rolls back inside the neck, with no separate shirt to poke through.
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
        (1.207, 0.160, 0.114, 0),
        (1.257, 0.159, 0.119, 0),
        (1.309, 0.156, 0.124, 0),  # underarm
        (1.351, 0.174, 0.129, 0),
        (1.396, 0.185, 0.123, 0),
        (1.438, 0.192, 0.109, 0.003),
        (1.476, 0.187, 0.093, 0.012),  # shoulder seam
        (1.489, 0.157, 0.084, 0.015),
        (1.504, 0.113, 0.077, 0.024),
        (1.515, 0.083, 0.073, 0.030),
        (1.517, 0.077, 0.072, 0.030),
        (1.535, 0.073, 0.071, 0.031),
        (1.539, 0.071, 0.069, 0.031),
        (1.540, 0.066, 0.065, 0.031),
        (1.536, 0.061, 0.060, 0.031),
        (1.520, 0.046, 0.047, 0.031),
        (1.510, 0.032, 0.036, 0.031),
    ]

    def shell(row, a):
        z, w, d, drop = row
        x = w * power(sin(a), 0.88 if z < 1.50 else 1.0)
        h = z - drop * max(0.0, cos(a)) ** 2
        v = z - 0.32 * abs(x) + 0.008 * sin(3 * a)
        folds = 0.004 * sin(112 * v) * bell((z - 1.027) / 0.049)
        folds += 0.003 * cos(83 * (z + 0.34 * abs(x))) * bell((z - 1.157) / 0.098)
        folds += 0.002 * sin(11 * a + 4 * z) * bell((z - 1.25) / 0.17)
        back = 0.011 + 0.008 * bell((z - 1.373) / 0.089)
        y = back - (d + folds) * power(cos(a), 0.93)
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
                tile = RIB if j < 5 or j > 22 else SHELL
                quad(
                    (yoke[j - 1, i], yoke[j - 1, k], yoke[j, k], yoke[j, i]),
                    tile,
                    i / 32,
                    (j - 1) / len(chest),
                    (i + 1) / 32,
                    j / len(chest),
                )

    def cord(centers, radius, tile, skin, n=6):
        prev = None
        for j, p in enumerate(centers):
            t = (
                Vector(centers[min(j + 1, len(centers) - 1)]) - Vector(centers[max(j - 1, 0)])
            ).normalized()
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

    # The centre zip and its two tapes follow the front edge exactly.
    front = [shell(row, 0)[0] for row in chest[1:26]]
    zip_skin = [weights[yoke[j, 0]] for j in range(1, 26)]
    for dx in [-0.007, 0.007]:
        cord([(dx, y + 0.0004, z) for x, y, z in front], 0.004, RIB, zip_skin, 4)
    cord([(0, y - 0.001, z) for x, y, z in front], 0.004, ZIP, zip_skin)
    cord([(0, y - 0.0045, z) for x, y, z in front], 0.0012, STEEL, zip_skin, 4)
    _, y, z = front[-2]
    cord(
        [
            (0, y - 0.004, z),
            (0, y - 0.010, z - 0.008),
            (0.002, y - 0.014, z - 0.028),
            (0.002, y - 0.013, z - 0.030),
        ],
        0.004,
        STEEL,
        lambda _: zip_skin[-2],
    )

    def side_panels(sign, name):
        welt = [shell(row, sign * (0.64 + (row[0] - 1.0) * 1.7))[0] for row in chest[7:14]]
        cord(welt, 0.006, RIB, torso)
        cord([(x - 0.003 * sign, y - 0.002, h) for x, y, h in welt], 0.0045, SHELL, torso)

        def sleeve(row, a):
            z, r, d, rise = row
            t = (z - 0.895) / 0.55
            x = 0.228 - 0.026 * t + 0.004 * sin(t * pi)
            y = 0.024 * sin(t * 2.16)
            k = z + 0.020 * cos(a) + 0.008 * sin(2 * a) + 0.005 * sign
            fold = 0.004 * sin(k * 128) * bell((z - 1.149) / 0.068)
            fold += 0.003 * sin(k * 159) * bell((z - 0.983) / 0.034)
            h = z + rise * sin(a)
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
            (1.133, 0.053, 0.062, 0),
            (1.152, 0.052, 0.061, 0),
            (1.176, 0.052, 0.062, 0),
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

        # Two fine seams follow the yoke into the collar. They share
        # weights with the panel so the trim stays put when arms lift.
        for seam, side in [(5, -1), (11, 1)]:
            path = [yoke[j, (sign * seam) % 32] for j in range(16, 23)]
            seam_skin = [weights[i] for i in path]
            cord(
                [(x, y + side * 0.001, h + 0.0007) for x, y, h in (coords[i] for i in path)],
                0.0016,
                RIB,
                seam_skin,
                4,
            )

        def knee(row, a):
            z, r, d = row
            # Tuck both legs beneath the ribbed hem and keep a rounded seat.
            tuck = min(1, max(0, (z - 0.867) / 0.077))
            r *= 0.90 - 0.14 * tuck
            d *= 0.89 - 0.18 * tuck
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
        loft(legs, 18, knee, lambda j: FELT if j < 2 else DENIM)
        cord(
            [knee(row, sign * pi / 2)[0] for row in legs[1:-1]],
            0.0019,
            FELT,
            lambda z: knee((z, 0, 0), 0)[1],
            4,
        )

        # Rear welts follow the seat, with dipped corners.
        welt = [knee(legs[25], pi + sign * a)[0] for a in np.linspace(-0.63, 0.63, 8)]
        cord(
            [(x, y + 0.002, h - 0.008 * sign * x) for x, y, h in welt],
            0.003,
            FELT,
            lambda _: knee(legs[25], 0)[1],
        )

    side_panels(-1, "R")
    side_panels(1, "L")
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
    return obj
