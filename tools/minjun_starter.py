"""Sleeveless ribbed jersey and exposed anatomy in the player's rest pose.
The tank and skin use matching anatomical sections and the same shoulder weights.
"""

import os
from itertools import pairwise
from math import atan2, copysign, cos, exp, pi, sin

STYLE = os.environ.get("MINJUN_STYLE", "jacket")
BASIC = STYLE in ("basic", "basic-f")
FEMALE = STYLE.endswith("-f")


def bell(x):
    return exp(-x * x)


def power(x, k):
    return copysign(abs(x) ** k, x)


def sat(t):
    return min(1, max(0, t))


def section(z):
    # Height, transverse radius, depth, posterior offset, all millimetres.
    profile = [
        (935, 157, 118, 6),
        (986, 159, 117, 6),
        (1040, 146, 105, 6),
        (1125, 136, 96, 7),
        (1190, 139, 101, 7),
        (1250, 148, 104, 9),
        (1300, 158, 108, 11),
        (1350, 167, 115, 13),
        (1385, 177, 112, 14),
        (1420, 182, 101, 13),
        (1450, 181, 88, 12),
        (1466, 165, 80, 12),
        (1484, 134, 73, 11),
        (1501, 95, 66, 10),
        (1515, 55, 55, 12),
        (1524, 38, 44, 11),
    ]
    for a, b in pairwise(profile):
        if z <= b[0]:
            f = sat((z - a[0]) / (b[0] - a[0]))
            return tuple(a[i] + (b[i] - a[i]) * f for i in (1, 2, 3))
    return profile[-1][1:]


def chest(z, a):
    w, d, y = section(z)
    if FEMALE:
        w *= 1 - 0.091 * bell((z - 1380) / 143) - 0.117 * bell((z - 1149) / 134) + 0.04 * bell((z - 955) / 55)
        d *= 1 - 0.093 * bell((z - 1204) / 193)
    x = w * power(sin(a), 0.894)
    ax = abs(x)
    front = cos(a) > 0
    if front:
        d += (
            (26 if FEMALE else 10)
            * bell((z - (1316 if FEMALE else 1350)) / (66 if FEMALE else 78))
            * bell((ax - 68) / 65)
        )
        d -= (3 if FEMALE else 6) * bell(x / 18) * bell((z - 1366) / 63)
        d += 5 * bell((z - 1449 - 0.12 * ax) / 9) * bell((ax - 69) / 66)
        d -= 4 * bell((z - 1467 - 0.10 * ax) / 17) * bell((ax - 74) / 45)
    else:
        d += 5 * bell((ax - 90) / 55) * bell((z - 1362) / 79)
        d -= 4 * bell(x / 17) * bell((z - 1310) / 128)
    y -= d * power(cos(a), 0.913)
    return x, y, z


def upper_weights(x, z):
    # Follow the skin's transition onto the trapezius. Continuing to
    # pull the straps with the arm here exposes skin during a swing.
    if z >= 1485:
        t = 0.04 + 0.10 * sat((z - 1485) / 14)
        return {"neck": t, "spine3": 1 - t}
    s = "L" if x > 0 else "R"
    clav = sat((abs(x) - 75) / 112) * sat((z - 1290) / 112)
    t = sat((z - 1290) / 96)
    if z > 1470:
        f = (z - 1470) / 15
        clav *= 1 - f
        return {
            "neck": 0.04 * f,
            "spine3": 1 - clav - 0.04 * f,
            "clav" + s: 0.74 * clav,
            "upperarm" + s: 0.26 * clav,
        }
    return {
        "spine3": t * (1 - clav),
        "spine2": (1 - t) * (1 - clav),
        "clav" + s: 0.74 * clav,
        "upperarm" + s: 0.26 * clav,
    }


def join_neck(m, shoulders, neck):
    # The sculpt has tight loops along the throat and wide loops at the nape.
    # Stitch by azimuth. Splitting only the shorter arcs preserves the blink
    # shape keys and vertex order of the face through every outfit.
    def angle(v):
        return atan2(v.co.x / 0.047, (0.013 - v.co.y) / 0.054) % (2 * pi)

    neck.sort(key=angle)
    start = min(range(len(neck)), key=lambda i: abs(neck[i].co.x) if neck[i].co.y < 0 else 1)
    neck = neck[start:] + neck[:start]
    ring = shoulders
    for z, radius, depth, posterior, tilt, weight in (
        (1485, 134, 73, 12, 1, 0.04),
        (1499, 96, 66, 13, 3, 0.14),
        (1505, 69, 60, 14, 6, 0.42),
        (1511, 56, 56, 15, 8, 0.79),
    ):
        layer = []
        width = radius * (0.923 if FEMALE else 1)
        for i in range(32):
            a = i * pi / 16
            x = width * power(sin(a), 0.94)
            y = posterior - depth * power(cos(a), 0.97)
            h = z - tilt * cos(a)
            if cos(a) > 0:
                y -= 2.1 * bell((abs(x) - 27) / 9) - 1.8 * bell(x / 11)
                h -= 2.8 * bell(x / 17) * (1 - weight)
            layer.append(m.vertex((x, y, h), {"neck": weight, "spine3": 1 - weight}))
        m.loft([ring, layer])
        ring = layer

    azimuths = [0, *(angle(v) for v in neck[1:]), 2 * pi]
    i = j = 0
    while i < len(ring) or j < len(neck):
        p, q = ring[i % len(ring)], neck[j % len(neck)]
        a = (i + 0.5) * 2 * pi / len(ring)
        b = (azimuths[j] + azimuths[j + 1]) * 0.5 if j < len(neck) else float("inf")
        if i < len(ring) and a < b:
            i += 1
            face = (p, ring[i % len(ring)], q)
        else:
            j += 1
            face = (p, neck[j % len(neck)], q)
        m.face(face, (0.22, 0.22, 0.24, 0.24))


def torso_skin(m):
    m.side = 1
    # Leave an armhole in the thorax. The deltoid shares a single
    # closed contour with it so an arm swing cannot pull the skin apart.
    levels = (1258, 1290, 1323, 1350, 1377, 1403, 1430, 1454, 1470)
    neck = [v for v in m.bm.verts if v.is_boundary and v.co.z < 1.54 and m.indices["neck"] in v[m.deform]]
    rings = {}
    for j, z in enumerate(levels):
        for i in range(32):
            if 1 < j < 8 and 5 < i % 16 < 11:
                continue
            x, y, _ = chest(z, i * pi / 16)
            rings[j, i] = m.vertex((x, y, z), upper_weights(x, z))
        if j:
            for i in range(32):
                if 1 < j <= 8 and 5 <= i % 16 < 11:
                    continue
                k = (i + 1) % 32
                m.face((rings[j - 1, i], rings[j - 1, k], rings[j, k], rings[j, i]), (0.22, 0.22, 0.24, 0.24))
    join_neck(m, [rings[len(levels) - 1, i] for i in range(32)], neck)
    seam = (
        [(8, i) for i in range(8, 5, -1)]
        + [(j, 5) for j in range(8, 1, -1)]
        + [(1, i) for i in range(5, 11)]
        + [(j, 11) for j in range(1, 8)]
        + [(8, i) for i in range(11, 8, -1)]
    )
    return {sign: [rings[j, (sign * i) % 32] for j, i in seam] for sign in (-1, 1)}


def arm(m, n, wrist, seam):
    # Wrist to shoulder, including the styloid, extensor pad, olecranon,
    # the hollow in front of the elbow and a rounded deltoid over the cap.
    rows = [
        (942, 225, 5, 25, 29, 0),
        (988, 223, 11, 29, 34, 0),
        (1045, 220, 19, 38, 43, 0),
        (1087, 219, 22, 39, 44, 0),
        (1130, 215, 26, 33, 36, 0),
        (1154, 213, 25, 37, 37, 0),
        (1183, 213, 22, 35, 40, 0),
        (1242, 210, 20, 43, 52, 2),
        (1284, 208, 19, 45, 54, 14),
        (1321, 204, 19, 45, 56, 37),
        (1348, 198, 18, 48, 63, 62),
        (1367, 189, 17, 43, 68, 75),
        (1378, 178, 14, 29, 66, 85),
        (1380, 160, 14, 18, 65, 88),
    ]
    rings = []
    for z, c, y, w, d, tilt in reversed(rows):
        row = []
        for k in range(len(wrist)):
            a = pi * (k / 16 if k <= 8 else (k - 8) / 10 + 0.5 if k <= 18 else (k - 18) / 16 + 1.5)
            a += (k * pi / 13 - a) * sat((z - 1087) / 275)
            scale = 1 - (0.118 * sat((z - 934) / 92) if FEMALE else 0)
            x = c - (7 * sat((z - 1140) / 247) if FEMALE else 0)
            x += scale * (w * cos(a) - 2 * bell((z - 1329) / 18) * max(0, cos(a)))
            depth = (
                d + 4 * bell((z - 1250) / 44) * max(0, sin(a)) - 3 * bell((z - 1166) / 13) * max(0, sin(a))
            )
            depth += 5 * bell((z - 1154) / 13) * max(0, -sin(a))
            v = y - depth * scale * sin(a)
            h = z + tilt * cos(a)
            t = sat((z - 1103) / 103)
            clav = 0.72 * sat((z - 1325) / 70)
            row.append(
                m.vertex((x, v, h), {"forearm" + n: 1 - t, "upperarm" + n: t - clav, "clav" + n: clav})
            )
        rings.append(row)
    m.loft([seam, *rings, wrist])
    # Relax the outer edge of the axilla and smooth arm influence across
    # the junction. Keep the upper trapezius beneath the jersey binding.
    for _ in range(4):
        changes = {}
        for v in seam + rings[0] + rings[1] + rings[2] + rings[3]:
            neighbours = [e.other_vert(v) for e in v.link_edges]
            avg = sum((q.co for q in neighbours), v.co.copy()) / (len(neighbours) + 1)
            combined = {}
            for q in [v, *neighbours]:
                for b, value in q[m.deform].items():
                    combined[b] = combined.get(b, 0) + value / (len(neighbours) + 1)
            changes[v] = (v.co.lerp(avg, 0.59), combined)
        for v, (co, weights) in changes.items():
            v.co = co
            v[m.deform].clear()
            for bone, amount in weights.items():
                v[m.deform][bone] = amount


def tank(pt, quad, cord, coords, skin, torso, tile, rib):
    # Cut the edges from a continuous shell. Loft independent front/back
    # shoulder panels which converge into real straps over the trapezius.
    def vertex(z, a, offset=0):
        x, y, h = chest(z, a)
        fold = (
            5.3 * bell((z - 991 + 0.29 * x) / 17)
            - 4.6 * bell((z - 1009 + 0.29 * x) / 12)
            + 4.1 * bell((z - 1026 - 0.25 * x) / 15)
            + 3 * bell((z - 1126 + 0.53 * abs(x)) / 18)
            + 3.5 * bell((z - 1222 - 0.32 * abs(x)) / 21)
        )
        ease = 8 + fold + 1.4 * sin(a * 9 + z * 0.008) * bell((z - 1181) / 134)
        ease += 10 * bell((h - 1340) / 95) * abs(sin(a)) ** 4
        w = upper_weights(x, z) if z >= 1290 else torso(z * 0.001)
        return pt(
            ((x + (ease + offset) * sin(a)) * 0.001, (y - (ease + offset) * cos(a)) * 0.001, h * 0.001), w
        )

    rows = []
    for z in (
        939,
        944,
        953,
        967,
        980,
        994,
        1008,
        1019,
        1033,
        1051,
        1074,
        1104,
        1144,
        1183,
        1215,
        1245,
        1264,
        1284,
    ):
        ring = []
        for i in range(40):
            a = i * pi / 20
            h = (
                z
                + (6 * sin(2 * a) - 3 * sin(5 * a)) * bell((z - 950) / 47)
                - 8 * sin(a) ** 6 * bell((z - 1285) / 34)
            )
            ring.append(vertex(h, a, 1.8 if z == 944 else 0))
        rows.append(ring)
    for j, (lo, hi) in enumerate(pairwise(rows)):
        for i in range(40):
            k = (i + 1) % 40
            quad(
                (lo[i], lo[k], hi[k], hi[i]),
                rib if j == 0 else tile,
                i / 40,
                j / 26,
                (i + 1) / 40,
                (j + 1) / 26,
            )
    straps = {}
    for front in (True, False):
        panels = []
        for j in range(12):
            row = []
            for i in range(-10, 11):
                p = i / 10
                # U-shaped neck and rounded armhole. As the armhole
                # curves inward the knit follows the upper chest.
                if j == 0:
                    row.append(rows[-1][i % 40 if front else 20 - i])
                    continue
                t = j / 11
                h = 1284 + ((1380 if front else 1422) - 1284) * t
                h += (1468 - (1380 if front else 1422)) * t**1.6 * min(1, (abs(p) / 0.54) ** 2.3)
                a = p * (pi / 2 - 0.66 * (1 - (1 - t) ** 1.9) ** 0.6)
                row.append(vertex(h, a if front else pi - a))
            panels.append(row)
        for j, (lo, hi) in enumerate(pairwise(panels)):
            for i in range(20):
                tile_id = rib if i in (0, 19) or (j == 10 and 4 <= i < 16) else tile
                q = (lo[i], lo[i + 1], hi[i + 1], hi[i])
                quad(
                    q if front else q[::-1], tile_id, i / 40, 0.65 + j / 35, (i + 1) / 40, 0.65 + (j + 1) / 35
                )
        for side in (-1, 1):
            edge = 0 if side < 0 else 20
            path = [r[edge] for r in panels]
            cord([coords[i] for i in path], 0.003, rib, [skin[i] for i in path], 4)
        path = panels[-1][4:17]
        cord([coords[i] for i in path], 0.0026, rib, [skin[i] for i in path], 5)
        straps[front] = panels[-1]
    for side in (-1, 1):
        idx = [10 + side * i for i in range(6, 11)]
        bridge = [[straps[True][i] for i in idx]]
        for j in range(1, 10):
            t = j / 10
            row = []
            for k, i in enumerate(idx):
                a = coords[straps[True][i]]
                x = a[0]
                # Project every strap row onto the thorax, following its
                # changing pitch instead of bridging the shoulder in air.
                start = (0.6 + 0.1 * k) * (pi / 2 - 0.66)
                angle = start + (pi - 2 * start) * t
                lo, hi = 1468, 1518
                for _ in range(12):
                    h = 0.5 * (lo + hi)
                    if chest(h, angle)[0] + 7 * sin(angle) > abs(x) * 1000:
                        lo = h
                    else:
                        hi = h
                y = (chest(lo, angle)[1] - 7 * cos(angle)) * 0.001
                # Extra ease towards the outside edge follows the deltoid
                # cap. Bind to the shoulder underneath, before the offset.
                lift = (1.2 + 3.6 * (k / 4) ** 1.5) * sin(t * pi)
                z = (lo + lift) * 0.001
                row.append(pt((x, y, z), upper_weights(x * 1000, lo)))
            bridge.append(row)
        bridge.append([straps[False][i] for i in idx])
        for j, (lo, hi) in enumerate(pairwise(bridge)):
            for i in range(4):
                quad(
                    (lo[i], lo[i + 1], hi[i + 1], hi[i])[::side],
                    rib if i in (0, 3) else tile,
                    i / 13,
                    j / 10,
                    (i + 1) / 13,
                    (j + 1) / 10,
                )
        for edge in (0, -1):
            path = [r[edge] for r in bridge]
            cord([coords[i] for i in path], 0.003, rib, [skin[i] for i in path], 4)
