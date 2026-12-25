"""Bespoke hands and lace-up trainers. Dimensions in mm, in the game rig's rest pose."""

import itertools
from math import cos, exp, pi, radians, sin

import bmesh
import numpy as np
from mathutils import Vector
from minjun_starter import BASIC, arm, torso_skin


def _between(a, b, t):
    t = max(0, min(t, 1))
    return {a: 1 - t, b: t}


class _Loft:
    """Append weighted cross sections, keeping all existing vertices in place."""

    def __init__(self, obj, replace=False):
        self.mesh = obj.data
        self.bm = bmesh.new()
        if not replace:
            self.bm.from_mesh(self.mesh)
        self.deform = self.bm.verts.layers.deform.verify()
        self.uv = self.bm.loops.layers.uv.verify()
        self.indices = {g.name: g.index for g in obj.vertex_groups}

    def vertex(self, point, weights):
        x, y, z = point
        v = self.bm.verts.new((self.side * x * 0.001, y * 0.001, z * 0.001))
        for name, w in weights.items():
            if w > 0:
                v[self.deform][self.indices[name]] = w
        return v

    def face(self, vs, rect):
        u, v, w, h = rect
        coords = [(u, v), (w, v), (w, h), (u, h)][: len(vs)]
        if self.side < 0:
            vs = vs[::-1]
            coords.reverse()
        f = self.bm.faces.new(vs)
        f.smooth = True
        for loop, coord in zip(f.loops, coords):
            loop[self.uv].uv = coord

    def loft(self, rings, rect=(0.20, 0.20, 0.40, 0.40), closed=True):
        m = len(rings[0])
        count = m if closed else m - 1
        n = len(rings) - 1
        for j, (a, b) in enumerate(itertools.pairwise(rings)):
            for i in range(count):
                u, v, w, h = rect(i, j) if callable(rect) else rect
                uv = (
                    u + (w - u) * i / count,
                    v + (h - v) * j / n,
                    u + (w - u) * (i + 1) / count,
                    v + (h - v) * (j + 1) / n,
                )
                k = (i + 1) % m
                self.face([a[i], a[k], b[k], b[i]], uv)

    def cap(self, ring):
        count = len(ring)
        for i in range(1, count - 1):
            self.face([ring[0], ring[i], ring[i + 1]], (0.24, 0.24, 0.32, 0.32))

    def finish(self):
        self.bm.normal_update()
        self.bm.to_mesh(self.mesh)
        self.bm.free()
        self.mesh.update()


# MCP offsets, spread, distances to next joint and pad radius. See js/character/fingers.js.
_DIGITS = [
    ((-1, -31, -100), 7, 42, 26, 22, 8.8),
    ((0, -10.5, -104), 1, 46, 29, 23, 9),
    ((0, 9.5, -100), -4, 42, 27, 22, 8.5),
    ((-1, 28, -92), -10, 33, 20, 19, 7.5),
    ((-8, -33, -30), 0, 40, 32, 27, 11.2),
]


def _digit(mesh, side, num):
    offset, spread, first, second, last, radius = _DIGITS[num]
    thumb = num == 4
    base = Vector((228, 0, 895)) + Vector(offset)
    angle = radians(spread)
    axis = Vector((-0.3, -0.8, -0.5)).normalized() if thumb else Vector((0, -sin(angle), -cos(angle)))
    across = axis.cross(Vector((0.58, -1, 0.1) if thumb else (1, 0, 0))).normalized()
    back = across.cross(axis)
    prefix = "t" + side if thumb else "f" + side + str(num)
    bones = ["hand" + side] + [prefix + str(k) for k in range(3)]
    dip = first + second
    tip = dip + 0.81 * last
    rows = [
        (-12, 1.05),
        (0, 1.16),
        (10, 1.08),
        (first - 9, 0.97),
        (first - 4, 1),
        (first, 1.03),
        (first + 5, 0.96),
        (dip - 6, 0.85),
        (dip, 0.875),
        (dip + 4, 0.83),
        (tip - 8, 0.80),
        (tip - 5, 0.76),
        (tip - 2.6, 0.63),
        (tip - 0.75, 0.40),
        (tip, 0.10),
    ]
    # The little finger has a shorter distal segment. Keep all rows in order.
    rows.sort()
    rings = []
    for t, r in rows:
        j = 0 if t < first * 0.5 else (1 if t < first + second * 0.5 else 2)
        weights = _between(bones[j], bones[j + 1], 0.5 + (t - (0, first, dip)[j]) / 17)
        ring = []
        if thumb and t < 32:
            r += 0.29 * (32 - t) / 44
        for k in range(10):
            a = k * pi / 5
            x = cos(a)
            if x < 0:
                x *= 1.06
            else:
                # Knuckles lie proud of the tendon below them.
                x *= 1 + 0.104 * exp(-(((t - first) / 5) ** 2)) + 0.08 * exp(-(((t - dip) / 4) ** 2))
            if t > dip + 1 and x > 0:
                x *= 0.86
            pos = base + t * axis + radius * r * (x * back + sin(a) * across)
            ring.append(mesh.vertex(pos, weights))
        rings.append(ring)
    mesh.loft(rings)
    mesh.cap(rings[-1])
    # Convex nail plate, narrow at the cuticle. It rides the final phalanx.
    nails = []
    for t, width, depth in [
        (0.21, 0.29, 0.745),
        (0.26, 0.46, 0.75),
        (0.49, 0.49, 0.72),
        (0.76, 0.48, 0.66),
        (0.90, 0.36, 0.49),
    ]:
        ring = []
        for k in range(-3, 4):
            u = k / 3
            pos = (
                base
                + (dip + t * (tip - dip)) * axis
                + radius * ((depth - 0.15 * u * u) * back + width * u * across)
            )
            ring.append(mesh.vertex(pos, {bones[-1]: 1}))
        nails.append(ring)
    mesh.loft(nails, (0.08, 0.08, 0.17, 0.17), False)


def hands(body):
    m = _Loft(body)
    if BASIC:
        seams = torso_skin(m)
    for s, n in [(1, "L"), (-1, "R")]:
        m.side = s
        rings = []
        # At the distal end, contour the web around the staggered knuckles.
        for t, x, y, rx, ry in [
            (-40, -3, 3, 23, 28),
            (-12, -1, 1, 20, 27),
            (-4, 0, 0, 19, 27),
            (4, 0, 0, 18, 28),
            (13, 0, -1, 18, 31),
            (25, -1, -3, 19, 35),
            (37, -2, -4, 19, 39),
            (53, -1, -3, 17, 42),
            (72, 0, -2, 15, 42),
            (86, 0, -2, 14, 42),
            (96, 0, -2, 13, 41),
            (103, 0, -2, 11, 40),
            (109, -1, -2, 7, 38),
            (111, -1, -2, 1, 37),
        ]:
            ring = []
            for k in range(26):
                # Concentrate four extra pairs of vertices along the
                # back of the hand to catch the metacarpal contours.
                a = pi * (k / 16 if k <= 8 else (k - 8) / 10 + 0.5 if k <= 18 else (k - 18) / 16 + 1.5)
                c = cos(a)
                d = -sin(a)
                v = y + ry * d
                length = t - max(0, (t - 65) / 46) * (max(0, d + 0.2) ** 2 * 8 + 3 * d * d)
                # A broad metacarpal plane, full thenar pad and leaner outer edge.
                u = (
                    x
                    + rx * c * (1 + 0.32 * d * d)
                    - 7 * max(0, -c) * exp(-(((v + 21) / 22) ** 2) - ((t - 43) / 25) ** 2)
                )
                # Place a tendon above each metacarpal, converging at
                # the carpus. Break the otherwise mitten-like distal edge.
                if c > 0:
                    for offset, *_ in _DIGITS[:4]:
                        pin = offset[1]
                        u += c * (
                            3.5 * exp(-(((t - 94) / 11) ** 2) - ((v - pin) / 7) ** 2)
                            + 2.25 * exp(-(((t - 57) / 34) ** 2) - ((v - pin * (0.50 + t * 0.004)) / 4) ** 2)
                        )
                u *= 0.94
                v *= 0.93
                weights = _between("forearm" + n, "hand" + n, 0.5 + t / 34)
                if t > 89:
                    i = min(range(4), key=lambda j: abs(v - _DIGITS[j][0][1]))
                    weights = _between("hand" + n, "f" + n + str(i) + "0", 0.47 * (t - 89) / 22)
                ring.append(m.vertex((228 + u, v, 895 - length), weights))
            rings.append(ring)
        if BASIC:
            arm(m, n, rings[0], seams[s])
        m.loft(rings)
        m.cap(rings[-1])
        # Broad eminence between wrist and thumb base. The thumb carries
        # more of the mound as it separates from the palm toward the tip.
        rows = []
        for t, rx, ry, cx, cy in [
            (12, 4, 6, -9, -15),
            (21, 9, 12, -11, -20),
            (34, 13, 18, -13, -25),
            (47, 13, 18, -14, -28),
            (58, 11, 17, -14, -27),
            (70, 7, 12, -11, -25),
            (76, 2, 7, -8, -22),
        ]:
            ring = []
            for k in range(12):
                a = k * pi / 6
                u = cx + rx * cos(a)
                v = cy - ry * sin(a)
                weights = _between("hand" + n, "t" + n + "0", (-v - 22) / 31)
                ring.append(m.vertex((228 + u, v, 895 - t), weights))
            rows.append(ring)
        m.loft(rows)
        m.cap(rows[-1])
        for i in range(5):
            _digit(m, n, i)
    m.finish()


# Heel to toe, width at welt, vamp height, toe spring, lateral offset.
_LAST = [
    (82, 4, 78, 9, 0),
    (79, 20, 91, 5, 0),
    (74, 30, 98, 2, 0),
    (61, 39, 101, 0, 0),
    (39, 43, 96, 0, 0),
    (15, 43, 96, 0, 1),
    (-10, 44, 107, 0, 1),
    (-28, 45, 111, 0, 2),
    (-47, 46, 99, 0, 3),
    (-67, 48, 85, 0, 4),
    (-86, 51, 73, 0, 5),
    (-105, 54, 62, 0, 6),
    (-118, 55, 57, 0, 6),
    (-133, 54, 54, 2, 5),
    (-150, 51, 52, 5, 3),
    (-165, 45, 51, 9, 0),
    (-178, 35, 49, 13, -4),
    (-187, 23, 47, 17, -7),
    (-191, 12, 45, 20, -9),
    (-193, 2, 45, 22, -10),
]


def _tile(index):
    u, v = (index % 4) * 0.25, (index // 4) * 0.50
    return (u + 0.015, v + 0.015, u + 0.235, v + 0.485)


def shoes(obj):
    m = _Loft(obj, True)
    for s, n in ((1, "L"), (-1, "R")):
        m.side = s

        def point(x, y, z, n=n):
            return m.vertex((100 + x, y, z), _between("foot" + n, "toe" + n, (-y - 91) / 48))

        def leather(i, j):
            e = min(i, 21 - i)
            if e <= 2:
                return _tile(0)
            if e <= 5:
                return _tile(1 if e != 4 else 2)
            if j <= 3:
                return _tile(4 if e < 8 else 3)
            if j >= 14:
                return _tile(4)
            if e == 6:
                return _tile(4)
            if e >= 9 and j >= 6:
                return _tile(6)
            return _tile(5)

        rows = []
        for y, w, h, z, dx in _LAST:
            # Outsole, foxing, stitched welt, heel counter and rounded upper.
            b = z + 20
            profile = [
                (0, z),
                (0.88, z),
                (0.97, z + 2),
                (1, z + 6),
                (1, z + 16),
                (0.98, z + 18),
                (0.94, b),
                (0.91, b + (h - b) * 0.24),
                (0.83, b + (h - b) * 0.62),
                (0.67, b + (h - b) * 0.84),
                (0.40, b + (h - b) * 0.97),
                (0, h),
            ]
            rows.append(
                [point(dx + x * w, y, height) for x, height in profile]
                + [point(dx - x * w, y, height) for x, height in profile[-2:0:-1]]
            )
        m.loft(rows, leather)
        # Close the heel and toe with cross strips, carrying the welt across each end.
        for j in [0, -1]:
            end = rows[j]
            for k in range(11):
                strip = [end[k], end[k + 1], end[-k - 1], end[-k]]
                strip = list(dict.fromkeys(strip))
                m.face(strip[::-1] if j == 0 else strip, leather(k, j % len(_LAST)))

        # Ribbed sock continues inside the cuff; the padded ankle rolls around it.
        for sections, slot in [
            ([(72, 27, 34), (106, 31, 36), (139, 31, 37), (157, 29, 34)], 7),
            ([(79, 36, 50), (95, 39, 53), (103, 37, 50), (105, 33, 46), (101, 30, 42), (90, 27, 38)], 3),
        ]:
            rows = []
            for height, wx, wy in sections:
                ring = []
                for k in range(16):
                    angle = k * pi / 8
                    z = height + (0 if slot == 7 else -sin(angle) * 4 - 6 * cos(angle) ** 2)
                    weights = (
                        _between("foot" + n, "shin" + n, (z - 84) / 39) if slot == 7 else {"foot" + n: 1}
                    )
                    ring.append(m.vertex((103 + cos(angle) * wx, 16 + sin(angle) * wy, z), weights))
                rows.append(ring)
            m.loft(rows, _tile(slot))

        # A continuous low suede overlay follows the quarter panel.
        for side in [-1, 1]:
            panels = []
            for i, fraction in [
                (5, 0.72),
                (6, 0.51),
                (7, 0.34),
                (8, 0.30),
                (9, 0.34),
                (10, 0.56),
                (11, 0.75),
                (12, 0.67),
                (13, 0.52),
                (14, 0.31),
            ]:
                y, w, h, z, dx = _LAST[i]
                panel = []
                for rise in (0.01, fraction - 0.043, fraction):
                    q = rise
                    rim = np.interp(q, [0, 0.24, 0.62, 0.84], [0.94, 0.91, 0.83, 0.67])
                    panel.append(point(dx + side * (w * rim + 1.2), y, z + 20 + (h - z - 20) * q))
                panels.append(panel[::side])
            m.loft(panels, lambda i, j, side=side: _tile(4 if i == (0 if side > 0 else 1) else 2), False)
        # The heel tab wraps around the counter; a thin strip of
        # veg-tanned leather separates the cream upper from the lining.
        tab = []
        for frac in (0.61, 0.67, 0.95):
            row = []
            for j in (4, 3, 2, 1, 0, -1, -2, -3, -4):
                y, w, h, z, dx = _LAST[abs(j)]
                outer = (0.83 - 0.22 * (frac - 0.61) / 0.34) * w
                x = (1 if j > 0 else -1) * outer if j else 0
                row.append(point(x, y + 2.5, z + 19 + (h - z - 19) * frac))
            tab.append(row)
        m.loft(tab, lambda i, j: _tile(3 if j else 2), False)

        def on_vamp(u, y, d):
            w, h, dx = (np.interp(-y, [-r[0] for r in _LAST], [r[k] for r in _LAST]) for k in [1, 2, 4])
            return point(dx + u * w, y, h - (h - 20) * 0.26 * u * u + d)

        # Raised tongue and paired strips along the eyelets.
        for c, r, d, slot in [(0, 0.48, 2, 4), (-0.54, 0.12, 3, 5), (0.54, 0.12, 3, 5)]:
            rows = []
            for i in range(9):
                y = -119 + (99 if c else 107) * i / 8
                rows.append(
                    [
                        on_vamp(
                            c + r * j / 2, y, d - (3 if abs(j) == 2 else 0) + (15 if not c and i == 8 else 0)
                        )
                        for j in range(-2, 3)
                    ]
                )
            m.loft(rows, _tile(slot), False)
        for i in range(6):
            rows = []
            for k in range(7):
                u = (k - 3) / 3
                y = -110 + 14 * i + 5 * u * (-1) ** i
                z = 7 - 5 * abs(u) ** 6
                rows.append(
                    [on_vamp(0.55 * u, y + dy, z + dz) for dy, dz in [(3, -1), (2, 1), (-2, 1), (-3, -1)]]
                )
            m.loft(rows, _tile(2), False)
    m.finish()
    obj.data["base_trainer_vertices"] = len(obj.data.vertices)
    _lace_returns(obj)


def _lace_returns(obj):
    """Cross the existing laces over the tongue and turn the eyelet rims."""
    m = _Loft(obj)
    for side, name in [(1, "L"), (-1, "R")]:
        m.side = side

        def vamp(u, y, dz, name=name):
            width, h, centre = (np.interp(-y, [-r[0] for r in _LAST], [r[k] for r in _LAST])
                                for k in [1, 2, 4])
            x = 100 + centre + width * u
            height = h - (h - 20) * 0.26 * u * u + dz
            return m.vertex((x, y, height), _between("foot" + name, "toe" + name, (-y - 91) / 48))

        for j in range(6):
            y = -110 + j * 14
            direction = (-1) ** j
            crossing = []
            for k in range(7):
                u = (k - 3) / 3
                lift = 10.0 - 5.0 * u**4
                crossing.append([
                    vamp(0.568 * u, y - 6 * direction * u + d, lift + z)
                    for d, z in [(2.7, -1.1), (1.9, 0.72), (-1.9, 0.72), (-2.7, -1.1)]
                ])
            m.loft(crossing, _tile(2), False)
            for edge in [-1, 1]:
                rings = []
                for scale, lift in [(1, 5.1), (0.55, 6.25)]:
                    ring = []
                    for k in range(8):
                        angle = k * pi / 4
                        u = 0.577 * edge + scale * 0.095 * cos(angle)
                        v = y - 5 * direction * edge + scale * 4.4 * sin(angle)
                        ring.append(vamp(u, v, lift))
                    rings.append(ring)
                m.loft(rings, _tile(3))
    m.finish()


def shoe_maps():
    """Repeatable grain, mesh and rib knit swatches. Texture rows start at bottom."""
    colors = [
        (75, 57, 47),
        (210, 204, 185),
        (245, 241, 232),
        (108, 65, 42),
        (187, 179, 165),
        (230, 226, 215),
        (205, 200, 187),
        (61, 62, 66),
    ]
    albedo = np.ones((512, 512, 4), np.float32)
    orm = np.ones_like(albedo)
    orm[:, :, 2] = 0
    y, x = np.mgrid[:256, :128]
    rng = np.random.default_rng(137)
    for i, color in enumerate(colors):
        ys = slice(i // 4 * 256, i // 4 * 256 + 256)
        xs = slice(i % 4 * 128, i % 4 * 128 + 128)
        grain = rng.normal(0, 0.024, (256, 128))
        if i == 6:
            grain -= 0.21 * (np.cos(y * 0.93) * np.cos(x * 2.13) > 0.56)
        elif i == 7:
            grain += 0.085 * np.cos(x * 1.36)
        elif i == 2:
            grain += 0.042 * np.cos(y * 2.1 + x * 1.8)
        albedo[ys, xs, :3] = (1 + grain[:, :, None]) * np.array(color) / 255
        orm[ys, xs, 1] = (0.81, 0.59, 0.74, 0.51, 0.66, 0.48, 0.82, 0.89)[i] - grain * 0.26
    return albedo.clip(0, 1), orm.clip(0, 1)
