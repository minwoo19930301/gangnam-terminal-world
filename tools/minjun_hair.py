"""Straight side part and layered long hair. Coordinates are millimetres about the crown axis.

The undercoat follows the actual scalp. Locks follow the same envelope, so
the silhouette stays continuous in profile and at reduced mesh densities.
"""

from math import cos, exp, pi, radians, sin

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from minjun_starter import BASIC, FEMALE


def hair_map():
    """Four swatches, from the dense undercoat to isolated flyaways."""
    n = 256
    v, u = np.mgrid[0 : 2 * n, 0:n] / n
    v *= 0.5
    rng = np.random.default_rng(4319)
    out = np.empty((2 * n, 4 * n, 4), np.float32)

    def soft(x):
        x = np.clip(x, 0, 1)
        return x * x * (3 - 2 * x)

    for tile in range(4):
        patch = out[:, n * tile : n * (tile + 1)]
        # A different whorl in each swatch. Fibres move together in
        # bundles at the root and split progressively toward the tips.
        s = u + 0.019 * np.sin(v * 5.3 + u * 4 + tile) + 0.006 * np.cos(7.2 * v + u * 19 + tile)

        def noise(freq, offset=0.0, s=s):
            return np.interp(s + offset, np.linspace(-0.1, 1.1, freq), rng.uniform(-1, 1, freq))

        cluster = noise(13)
        clump = noise(38, 0.002 * np.cos(5.8 * v + 53 * u))
        strand = noise(130, 0.004 * np.sin(4.2 * v + 46 * s) * (0.35 + v))
        fine = noise(258, 0.001 * np.sin(6.1 * v + 112 * s))
        intensity = 0.80 + 0.20 * cluster + 0.18 * clump + 0.42 * strand + 0.23 * fine
        intensity *= 0.95 - 0.16 * np.cos(7.4 * v + 1.3 * cluster + 0.6 * strand)
        if tile == 0:
            intensity *= 0.8
            alpha = soft((1.009 - v + 0.029 * strand + 0.02 * fine + 0.023 * clump) / 0.087)
        else:
            edge = np.abs(2 * s - 1)
            breadth = (0.87, 0.64, 0.51)[tile - 1]
            thickness = breadth + 0.15 * strand + 0.16 * fine + 0.14 * clump
            alpha = soft((thickness - edge + 0.13) / 0.26)
            alpha *= soft((v + 0.03 * strand) / 0.14)
            alpha *= soft((0.95 - v + 0.074 * strand + 0.033 * fine + 0.045 * clump) / 0.22)
            if tile == 3:
                alpha *= soft((0.18 + 1.15 * strand + 0.77 * fine) / 0.62)
        patch[:, :, :3] = np.array([0.138, 0.121, 0.113]) * np.maximum(0.32, intensity[:, :, None])
        patch[:, :, 3] = alpha
    return out


def style_hair(hair, scalp_end, basic=BASIC):
    skin = bpy.data.objects[hair.name.rsplit("_", 1)[0] + "_body"].data
    # VALID includes the pinnae in the body mesh. Keep the short hair
    # tucked behind them even when a ray passes through the helix.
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

    def strip(bottom, top, lo, hi, left, right):
        for i in range(len(top) - 1):
            face = bm.faces.new((bottom[i], bottom[i + 1], top[i + 1], top[i]))
            a, b = (left + (right - left) * j / (len(top) - 1) for j in (i, i + 1))
            for loop, coord in zip(face.loops, [(a, lo), (b, lo), (b, hi), (a, hi)]):
                loop[uv].uv = coord

    # Hairline depth, measured from the vertex of the head towards the
    # brow, ear and neck. The tall notch leaves the helix exposed.
    contour = [
        (0, 68),
        (6, 63),
        (11, 61),
        (15, 60),
        (19, 60.5),
        (24, 62),
        (30, 65),
        (37, 68),
        (44, 72),
        (50, 76),
        (55, 82),
        (59, 92),
        (63, 102),
        (67, 106),
        (70, 104),
        (74, 98),
        (79, 95),
        (86, 93),
        (94, 92),
        (101, 94),
        (107, 98),
        (112, 109),
        (117, 119),
        (124, 124),
        (132, 128),
        (142, 130),
        (154, 133),
        (166, 135),
        (180, 136),
    ]
    limits = tuple(zip(*contour))

    def bell(x):
        return exp(-x * x)

    def smooth(x):
        t = min(1, max(0, x))
        return t * t * (3 - 2 * t)

    def hairline(a):
        a = (a + 180) % 360 - 180
        h = np.interp(abs(a), *limits)
        if FEMALE:
            h -= 10 * bell(a / 29) + 2 * bell((abs(a) - 41) / 14) + 7 * bell(a / 7)
        elif a < 0:
            h += 4.0 * bell((a + 21) / 20) - 3.6 * bell(a / 8)
        if not FEMALE:
            h -= 7.2 * bell((a - 16) / 13) + 3.4 * bell(a / 6)
            h -= 9.4 * bell((abs(a) - 94) / 22)
            h -= 6 * bell((abs(a) - 111) / 15)
            h += 2.3 * bell((abs(a) - 143) / 12)
        return h + 0.56 * sin(0.23 * a) * smooth((180 - abs(a)) / 16)

    def envelope(a, h, lift=0):
        a = (a + 180) % 360 - 180
        # Cap lateral hits at the temples so the groom clears the ears.
        az = radians(a)
        angle = radians(h)
        d = Vector((sin(az) * sin(angle), -cos(az) * sin(angle), cos(angle)))
        hit = scalp.ray_cast((centre + 165 * d) * 0.001, -d, 0.154)[0]
        p = hit * 1000 if hit is not None else centre + d * 82
        if not FEMALE and abs(p.x) > 70:
            p.x = np.sign(p.x) * (70 + min(4.0, 0.27 * (abs(p.x) - 70)))
        edge = hairline(a) - h
        front = smooth((64 - abs(a)) / 30)
        # Taper progressively below the parietal ridge, with more volume
        # across the longer bank. Keep the crown continuous over the pole.
        top = smooth((91 - h) / 61)
        thickness = 1.8 + 15.3 * top + 4.9 * bell((h - 56) / 25)
        thickness += 5.1 * bell((h - 77) / 29) * smooth((abs(a) - 110) / 48)
        thickness += (4.5 - 6 * d.x) * bell((d.y + 0.6) / 0.56) * top
        thickness += 2 * front * bell((h - 62) / 14) + 2.2 * bell(h / 21)
        thickness += 2.8 * bell((d.x + 0.29) / 0.35) * bell((d.y + 0.29) / 0.42)
        # The part gradually twists towards the crown.
        groove = bell((d.x + 0.34 * d.y - 0.047) / 0.087)
        thickness -= 7.2 * groove * smooth((0.22 - d.y) / 0.52) * top
        close = smooth((edge + 3) / 37)
        fringe = smooth((edge + 4) / 25)
        thickness *= close + (fringe - close) * front
        if FEMALE:
            thickness *= 0.96
            thickness += 6 * bell((abs(a) - 126) / 42) * bell((h - 70) / 35)
            thickness += 3 * bell(h / 40)
        else:
            # Roll the taper over the uneven contour behind the ears. Keep
            # the dense undercoat just outside the skin at grazing angles.
            taper = smooth((abs(a) - 54) / 25) * smooth((h - 40) / 42)
            thickness += taper * (1.85 + 1.25 * smooth((abs(a) - 115) / 24))
            thickness -= 2.3 * bell(h / 18)
        return p + d * float(0.58 + max(0.01, thickness + lift))

    # Use a common flow across the entire undercoat. Individual strands
    # narrow at the temples; their roots sweep back from the part.
    sectors = [-a for a, _ in contour[-1:0:-1]] + [a for a, _ in contour]
    line = [0, 0.12, 0.23, 0.34, 0.44, 0.53, 0.61, 0.69, 0.76, 0.82, 0.87, 0.91, 0.95, 0.978, 1]
    pole = vertex(envelope(0, 0))
    prev = []
    for j, t in enumerate(line[1:], 1):
        row = []
        for a in sectors[:-1]:
            shift = (-7 if a > 0 else 7) * bell((abs(a) - 68) / 32)
            shift += (6 - 0.28 * a) * bell((a - 5) / 47) + 3 * bell((abs(a) - 180) / 19)
            az = a + shift * sin(pi * t)
            row.append(vertex(envelope(az, t * hairline(az))))
        if not FEMALE:
            # Average the ridge between a pair of neighbouring ray hits.
            ring = [v.co.copy() for v in row]
            for i, v in enumerate(row):
                v.co = 0.24 * (ring[i - 1] + ring[(i + 1) % len(row)]) + 0.52 * ring[i]
        row.append(row[0])
        if j == 1:
            for i in range(len(row) - 1):
                face = bm.faces.new((pole, row[i], row[i + 1]))
                for loop, coord in zip(face.loops, [(0.125, 0.01), (0.08, t), (0.17, t)]):
                    loop[uv].uv = coord
        else:
            for i in range(0, len(row) - 1, 4):
                strip(prev[i : i + 5], row[i : i + 5], line[j - 1], t, 0.008, 0.242)
        prev = row
    bmesh.ops.reverse_faces(bm, faces=[f for f in bm.faces if len(f.verts) == 4])

    def lock(points, width, tile, camber=0):
        # Cubic smoothing keeps a coherent strand direction even across
        # the coarser polygons on the back of the cranium.
        points = [
            points[0],
            *(0.16 * a + 0.68 * b + 0.16 * c for a, b, c in zip(points, points[1:], points[2:])),
            points[-1],
        ]
        n = len(points) - 1
        last = []
        for i, p in enumerate(points):
            t = i / n
            axis = (points[min(i + 1, n)] - points[max(i - 1, 0)]).normalized()
            radial = (p - centre).normalized()
            side = axis.cross(radial).normalized()
            w = width * (0.45 + 0.70 * sin(pi * t) ** 0.6 - 0.36 * t**3)
            # Project broad edges back towards the curvature of the head.
            # Leaving them on the tangent plane creates loops in profile.
            foot = p - radial * (w * w / 160)
            row = [vertex(foot - side * w)]
            if camber:
                row.append(vertex(p + radial * w * camber))
            row.append(vertex(foot + side * w))
            if i:
                strip(last, row, (i - 1) / n, t, (tile + 0.025) / 4, (tile + 0.975) / 4)
            last = row

    # Face-framing curtains. Centrelines fan out from a compressed root
    # bank, lift from the hairline and roll back at the ends.
    if FEMALE:
        # Blend the flowing lengths from the skull into the shoulders. The
        # tips follow the upper back while the roots can turn with the head.
        neck = hair.vertex_groups["neck"].index
        chest = hair.vertex_groups["spine3"].index

        def length_vertex(p):
            v = vertex(p)
            head_weight = smooth((p.z - 1495) / 114)
            chest_weight = smooth((1592 - p.z) / 126)
            v[bones][head] = head_weight
            v[bones][neck] = (1 - head_weight) * (1 - chest_weight)
            v[bones][chest] = (1 - head_weight) * chest_weight
            return v

        def drape(path, across, along, swatch, lift, centre=0.0, spread=1.0):
            # Use the dense swatch for the core and broken fibres for wisps.
            prev = []
            for i in range(along + 1):
                t = i / along
                row = [
                    length_vertex(path(centre + spread * (2 * j / across - 1), t, lift))
                    for j in range(across + 1)
                ]
                if i:
                    repeats = 4 if across >= 12 else 1
                    n = across // repeats
                    for j in range(0, across, n):
                        strip(
                            prev[j : j + n + 1],
                            row[j : j + n + 1],
                            (i - 1) / along,
                            t,
                            (swatch + 0.035) / 4,
                            (swatch + 0.965) / 4,
                        )
                prev = row

        # A continuous rounded fan over the nape. Side sections curl
        # inward before reaching the shoulder and finish in staggered tips.
        def back(u, t, offset):
            a = 1.89 * u
            edge = abs(u)
            h = 1748 - t * (498 - 46 * edge**2 + 12 * sin(24 * u) + 7 * sin(41 * u + 1))
            across = sin(a) * (88 + 12 * t + 4 * sin(10 * t + u))
            depth = 20 + 106 * cos(a)
            shoulder = smooth((1645 - h) / 220)
            x = across + 6 * sin(11 * t + u * 2) * t + 3 * sin(7 * u + 12 * t)
            y = depth + shoulder * (26 + 99 * edge**2 + (11 if not basic else 0))
            y += 9 * sin(11 * t + 3 * u) * t
            y -= 10 * smooth((1350 - h) / 100)
            curls = 3 * sin(31 * u + 8 * t) + 1.8 * sin(14 * u + 10 * t)
            lift = offset + curls
            x += sin(a) * lift * (1 - 0.76 * shoulder)
            y += (cos(a) + shoulder * (1 - cos(a))) * lift
            # Tangent continuation from the crown rather than a hard edge.
            root = envelope(180 - 105 * u, 36 + 58 * smooth(t / 0.22), 0.4 + 4 * t + offset)
            return root.lerp(Vector((x, y, h)), smooth(t / 0.22))

        drape(back, 20, 15, 0, 0)
        drape(back, 12, 14, 0, -15, spread=0.97)
        for j in range(37):
            u = -1 + j / 18
            d = rng.uniform(-0.022, 0.022)
            stop = rng.uniform(0.88, 1.08)
            rise = rng.uniform(3, 9)

            def wave(q, t, lift, d=d, j=j, stop=stop):
                return back(
                    q + d * sin(8 * t) + 0.034 * t * sin(j * 0.9 + 9 * t),
                    t * stop,
                    lift * sin(2.4 * t) + 3 * t,
                )

            drape(wave, 1, 12, 3 if j % 3 == 0 else 1, rise, u, 0.074 if j % 2 else 0.052)

        # Two banks of layered locks follow the collarbones forward.
        # Their inner edges end at different heights to avoid a blunt cut.
        for sign in (-1, 1):
            # (x,y) of the centre, then (x,y) of the ribbon half-width,
            # from the temple to the tips. The arcs round the shoulders.
            sections = (
                (76, -22, 13, 34),
                (81, -21, 13, 41),
                (82, -15, 14, 43),
                (84, -13, 16, 41),
                (86, -22, 20, 33),
                (89, -44, 21, 25),
                (89, -73, 23, 18),
                (87, -91, 24, 14),
                (84, -103, 23, 12),
                (85, -110, 20, 14),
                (92, -109, 18, 17),
                (97, -105, 17, 18),
            )

            def front(u, t, lift, sign=sign):
                h = 1745 - t * (405 - 53 * u * u + 24 * sign + 13 * sin(8 * u + sign) + 5 * cos(18 * u))
                # Catmull-Rom interpolation avoids kinks at forehead and neck.
                s = max(0, min(len(sections) - 1.001, (1700 - h) / 38))
                i = int(s)
                a, b, c, d = [
                    Vector(sections[max(0, min(len(sections) - 1, j))]) for j in (i - 1, i, i + 1, i + 2)
                ]
                f = s - i
                x, y, wx, wy = b.lerp(c, smooth(f)) + 0.5 * f * (1 - f) * ((c - a) * (1 - f) - (d - b) * f)
                # Convex cross section with a slight wave along its length.
                volume = 12 * (1 - u * u) + lift + 1.4 * sin(14 * u - 8 * t)
                x += u * wx + 0.022 * wy * volume + 4 * sin(11 * t + sign)
                y += u * wy - 0.031 * wx * volume + 3 * sin(8 * t + sign)
                y += 5 * sign * smooth((1550 - h) / 110)
                if not basic:
                    # Clear the turned-down lapel before settling on the jacket.
                    y -= 14 * smooth((1580 - h) / 83) + 25 * bell((h - 1445) / 84)
                root = envelope(
                    15 + (sign * (69 + 22 * u) - 15) * smooth(t / 0.31), 28 + 58 * smooth(t / 0.31), 2 + lift
                )
                return root.lerp(Vector((sign * x, y, h)), smooth((t - 0.08) / 0.19))

            drape(front, 6, 18, 0, 0)
            drape(front, 4, 15, 0, -10, spread=0.92)
            for j in range(11):
                end = rng.uniform(0.89, 1.09)
                rise = rng.uniform(1.5, 7)

                def wisps(u, t, lift, j=j, end=end, front=front):
                    return front(u + 0.058 * sin(10 * t + j), t * end, lift)

                drape(wisps, 1, 14, 3 if j % 3 == 0 else 1, rise, (j - 5) * 0.20, 0.21)

            # Slightly shorter tendrils trace the cheek and jaw.
            for j in range(7):
                f = j / 6
                points = []
                for t in np.linspace(0, 1, 14):
                    a = 15 + (sign * (50 + 11 * f) - 15) * smooth(t / 0.68)
                    h = 31 + 58 * smooth(t / 0.68)
                    p = envelope(a, h, 1 + 6 * sin(pi * t))
                    p.z -= (75 + 32 * f) * smooth((t - 0.57) / 0.43)
                    p.x += sign * (8 + 5 * sin(11 * t)) * smooth((t - 0.55) / 0.45)
                    p.y -= 3 * smooth((t - 0.55) / 0.45)
                    points.append(p)
                lock(points, 5.6 if j % 2 else 7.5, 2 if j % 3 else 3)

    bangs = ((-1, 8), (1, 6)) if FEMALE else ((-1, 18), (1, 12))
    for sign, count in bangs:
        for layer in range(2):
            for j in range(count):
                f = (j + rng.uniform(-0.26, 0.26)) / count
                a0 = 16 - 6 * f + rng.uniform(-1.2, 1.2)
                a1 = (-1 - 59 * f if sign < 0 else 29 + 31 * f) + rng.uniform(-2.2, 2.2)
                h0 = 55 - f * 36 + rng.uniform(-1.2, 1.2)
                h1 = hairline(a1) + rng.uniform(2.4, 5.8) + 1.5 * layer
                h1 += (4.7 if sign < 0 else 2.4) * bell((f - 0.47) / 0.39) - 1.5 * f
                if FEMALE:
                    a1 = sign * (30 + 25 * f)
                    h1 = hairline(a1) + 13 + 8 * f
                volume = rng.uniform(2.1, 4.7) + 1.35 * layer
                turn = rng.uniform(0.6, 2.5)
                points = []
                for t in np.linspace(0, 1, 14):
                    arch = sin(pi * t)
                    a = a0 + (a1 - a0) * t + sign * turn * arch
                    a += sign * 1.1 * sin(2 * pi * t) - 1.65 * arch**2
                    h = h0 + (h1 - h0) * t**1.18 - (6.7 - 3 * f) * arch
                    lift = -1 * (1 - t) ** 6 + volume * arch + 0.88 * t + 1.3 * t * arch
                    points.append(envelope(a, h, lift))
                width = rng.uniform(3, 5) if layer else rng.uniform(6, 9)
                lock(points, width, 3 if layer else 1 + j % 2, 0 if layer else 0.14)

    # Tapered lengths from the crown to the ears and nape. Use separate
    # growing and finishing passes so every end falls at a different height.
    for sign in (-1, 1):
        for j in range(6 if FEMALE else 38):
            f = j / (6 if FEMALE else 38)
            a1 = sign * (54 + 126 * f + rng.uniform(-1.4, 1.4))
            h1 = hairline(a1) + rng.uniform(-2.6, 3)
            h0 = h1 - rng.uniform(29, 47)
            sweep = sign * (6 + 7 * f) * sin(pi * (0.12 + 0.88 * f))
            rise = rng.uniform(1.2, 2.1)
            points = []
            for t in np.linspace(0, 1, 7):
                a = a1 - sweep * (1 - t) - sign * 1.4 * sin(pi * t)
                lift = -2 * (1 - t) ** 4 + rise * sin(pi * t) + 0.4 * t
                points.append(envelope(a, h0 + t * (h1 - h0), lift))
            lock(points, rng.uniform(4, 8), 3 if j % 2 else 2)

        for j in range(9 if FEMALE else 24):
            f = j / (9 if FEMALE else 24)
            a1 = sign * (50 + 130 * f)
            a0 = a1 - sign * (30 * (1 - f) + 8 * sin(pi * f))
            h1 = hairline(a1) - rng.uniform(12, 25)
            h0 = rng.uniform(3, 13)
            sweep = rng.uniform(4, 7)
            volume = rng.uniform(1.0, 2.1)
            points = []
            for t in np.linspace(0, 1, 11):
                a = a0 + (a1 - a0) * t - sign * sweep * sin(pi * t) * smooth((1.05 - f) / 0.35)
                h = h0 + (h1 - h0) * t
                lift = -2 * (1 - t) ** 5 + volume * sin(pi * t) + 0.6 * t
                points.append(envelope(a, h, lift))
            lock(points, rng.uniform(7.3, 12.9), 1 + j % 2, 0.12 if j % 2 else 0)

    # Comma-shaped wisps turn outward from the part and then back
    # towards the temple, obscuring the ends of the broad curtain.
    for sign in (-1, 1):
        for j in range(3 if FEMALE else 8):
            a0 = 15 + rng.uniform(-2, 2)
            a1 = (-2 - 4 * j if sign < 0 else 24 + 2 * j) + rng.uniform(-2, 2)
            h1 = hairline(a1) + rng.uniform(5.0, 9.0)
            if FEMALE:
                a1 = sign * (27 + 4 * j)
                h1 = hairline(a1) + 12
            h0 = 54 - j * 2.5
            turn = 1.2 + 0.8 * sin(j)
            points = []
            for t in np.linspace(0, 1, 11):
                a = a0 + (a1 - a0) * t + sign * turn * sin(2 * pi * t)
                h = h0 + (h1 - h0) * t**1.32 - 6.5 * sin(pi * t)
                lift = 1.6 + 5.3 * sin(pi * t) + 1.1 * sin(j) - 3 * (1 - t) ** 5
                points.append(envelope(a, h, lift))
            lock(points, rng.uniform(2.1, 3.6), 3)

    if not FEMALE:
        # Feather the taper above the ears and comb it back into the nape.
        for side in (-1, 1):
            for j in range(14):
                f = j / 13
                points = []
                for t in np.linspace(0, 1, 12):
                    a = side * (51 + 38 * f + (23 + 9 * f) * t)
                    h = 54 + 7 * f + (39 - 9 * f) * t + 0.6 * sin(2 * pi * t + j)
                    points.append(envelope(a, h, 1.2 + sin(pi * t)))
                lock(points, 6.3, 1 if j % 3 else 2)

        # Lay short, tightly spaced strands over the undercut and the
        # transition into the longer crown locks on either side.
        for side in (-1, 1):
            for j in range(13):
                angle = 71 + j * 6
                points = []
                for t in np.linspace(0, 1, 10):
                    a = side * (angle - 13 * (1 - t))
                    h = hairline(a) - (36 + 6 * sin(j)) * (1 - t) + 1.4
                    points.append(envelope(a, h, 1.8 * sin(pi * t) + 0.3))
                lock(points, 8.7, 1 if j % 3 else 2)
    # Bridge the centre-back seam with a continuous, gently twisting
    # whorl so part lines do not meet in a straight part at the nape.
    for j in range(6):
        points = []
        for t in np.linspace(0, 1, 11):
            a = 163 + 6.4 * j + 4.3 * sin(pi * t) + 1.7 * sin(4.8 * t + j)
            h = 17 + t * (119 + 1.6 * sin(j))
            points.append(envelope(a, h, 2.6 * sin(pi * t) ** 0.7 + 0.7))
        lock(points, 12, 1 + (j % 2))

    # Sparse baby hairs growing away from the exposed part.
    for j in range(12):
        sign = -1 if j < 6 else 1
        root = 15 + 1.65 * (j - 5.5) + rng.uniform(-0.6, 0.6)
        direction = sign * rng.uniform(7.5, 10.5)
        points = []
        for t in np.linspace(0, 1, 7):
            a = root + direction * t
            h = hairline(root) + 3.2 - 17 * t + 0.8 * sin(j)
            points.append(envelope(a, h, 0.65 + 1.6 * sin(pi * t)))
        lock(points, 2.7, 3)

    # Layer a loose, parted fringe over the fitted crown. The lock paths
    # below use millimetres, with positive second coordinate toward the face.
    # Curved cards preserve the side silhouette even on a turned head.
    # Retain a named boundary so an earlier edited sculpt can still be used.
    hair.data["base_groom_vertices"] = len(bm.verts)
    style_rng = np.random.default_rng(352 if FEMALE else 414)

    def curl(path, width, index):
        a, b, c, d = [Vector((x, -z, h)) for x, z, h in path]
        sections = 13
        trail = []
        for t in np.linspace(0, 1, sections + 1):
            s = 1.0 - t
            point = a * s**3 + b * (3*t*s**2) + c * (3*s*t**2) + d * t**3
            point.x += 1.25 * sin(t*pi*2.0 + index) * sin(t*pi)
            point.y -= 1.4 * sin(t*pi*2.0 + index*.72) * sin(t*pi)
            trail.append(point)
        lock(trail, width, (1, 2, 1, 3)[index % 4], .21 if index % 2 == 0 else 0)

    for sign, count in ((-1, 15 if FEMALE else 18), (1, 15 if FEMALE else 10)):
        for i in range(count):
            f = (i + style_rng.uniform(.0, .9)) / count
            drift, lift, loose = style_rng.uniform(-1., 1., 3)
            if FEMALE:
                # Split at the brow and sweep into the longer panels at
                # the temples. Leave clearance in front of the cheekbones.
                end = sign * (42. + 41.*f)
                height = 1682. - 83.*f + 11.*drift
                path = [
                    (16 + sign*7*f, 64 + 3*lift, 1744 + 24*f),
                    (sign*(12 + 33*f), 111 + 6*loose, 1741 + 13*lift),
                    (sign*(31 + 49*f), 94 - 11*f + 6*lift, height + 37),
                    (end, 84 - 46*f + 3*loose, height),
                ]
                width = 7.8 + 1.5*drift
            else:
                # The longer bank is combed across the forehead. The short
                # bank comes forward from the opposite side of the part.
                left = sign < 0
                end = 17.-80.*f if left else 34.+31.*f
                height = 1677. + 12*f + 11*drift + (0 if left else 5)
                path = [
                    (18 + sign*12*f, 59 - 15*f, 1749 + 26*f),
                    (sign*(15 + 19*f), 117 + 6*lift, 1751 + 12*loose),
                    (end - 16 if left else end + 11, 106 - 7*f + 4*drift, height + 29.),
                    (end, 91 - 29*(abs(end)/65)**2 + 5*lift, height),
                ]
                width = 7.6 - 1.8*f + 1.4*loose
            curl(path, width, i)

    bm.to_mesh(hair.data)
    bm.free()
    hair.data.update()
