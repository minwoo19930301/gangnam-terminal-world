"""Playable heads, eyes, brows and blink fitted to CC0 MakeHuman sections.

Dimensions in millimetres about the eye line. Each frontal strip runs from
the right temple to the left. At the eye line the strip splits at both
canthi, so upper and lower eyelids can move independently over the globe.
"""

from math import atan2, cos, exp, pi, sin, sqrt

import numpy as np
from os import getenv
from pathlib import Path

from minjun_starter import BASIC, FEMALE

# The eyelids, lash line and topology stay in the game's rig. Blend the
# anatomical surfaces sampled by fit_portrait.py in millimetres, never an
# image-space displacement: lids and lip contours have their own openings.
FIELD = None
if root := getenv("MINJUN_FIT"):
    FIELD = np.load(Path(root) / ("f.npz" if FEMALE else "m.npz"))["field"]


def reference(x, z, current, pigment):
    if FIELD is None or z < -115 or z > 38 or abs(x) > 66:
        return current, pigment
    a = abs(x)
    nose = bell((z+34)/15) * bell(a/19)
    mouth = bell((z+70)/15) * bell(a/22)
    # Match the nasal base and mouth across the two original facial lengths.
    scale = 0.926 if FEMALE else 1.02
    h = z * scale
    u = 160 + x * (1.86 if FEMALE else 1.94)
    v = 260 + h * 2
    i, j = int(u), int(v)
    px = mix(mix(FIELD[j,i], FIELD[j,i+1], u-i),
             mix(FIELD[j+1,i], FIELD[j+1,i+1], u-i), v-j)
    fitted = float(px[0]) + 3.5 + (1.4 if FEMALE else 1.9)*bell(z/16)
    blend = fade(-113,-90,z)*fade(37,21,z)*fade(66,47,a)
    # Keep the animated orbital rims, nostril tunnels and jaw silhouette.
    blend *= 1-fade(17,7,abs(z))*fade(24,14,abs(a-EYE))
    blend *= fade(18,7,abs(fitted-current))
    if blend <= 0: return current, pigment
    fitted -= 1.6*bell((a-42)/14)*bell((z+25)/19)
    fitted += 1.7*bell((z+31)/12)*bell(x/7)
    d = mix(current,fitted,blend*(.61+.16*nose-.25*mouth))
    base = np.array([.866,.695,.591])
    tone = np.clip((px[1:]/base)**2.18, .55, 1.18)
    c = np.asarray(pigment)*mix(1, tone, blend*(.58-.26*mouth))
    return d, c

EYE_LINE = 1662
EYE = 31.5
HALF = 14.8 if FEMALE else 14.35
FRONT = 80.9


def sat(t):
    return min(1.0, max(0.0, t))


def fade(a, b, x):
    t = sat((x - a) / (b - a))
    return t * t * (3 - 2 * t)


def bell(x):
    return exp(-x * x)


def mix(a, b, t):
    return a + (b - a) * t


# Height, horizontal radius, front plane and back of the skull.
# Roll back under the chin and rise into the nape along the mandible.
SECTION = [
    (-124, 42, 48, -66),
    (-119, 44, 68, -68),
    (-116, 46, 81, -69),
    (-113, 47.8, 88, -70),
    (-110, 49.6, 91.3, -71),
    (-106, 51.5, 92.8, -72),
    (-101, 54.1, 92.8, -72),
    (-95, 57.9, 92.1, -73),
    (-88, 61.1, 90.7, -74),
    (-84, 62.4, 89.7, -75),
    (-78, 64.45, 90.7, -77),
    (-70, 66.15, 91.2, -80),
    (-60, 67.65, 90.6, -84),
    (-50, 68.65, 89.4, -89),
    (-40, 69.98, 88.3, -95),
    (-27, 71.65, 87.7, -103),
    (-15, 71.85, 86.5, -107),
    (0, 72, 87, -109),
    (12, 72, 91.7, -112),
    (22, 72, 92.0, -113),
    (32, 72.5, 91.1, -114),
    (43, 72.5, 90.5, -113),
    (55, 71.3, 88.5, -110),
    (68, 69, 84, -104),
    (78, 66, 77, -99),
    (89, 60, 67, -89),
    (98, 51, 55, -77),
    (105, 39, 41, -62),
    (110, 24, 22, -43),
    (112, 10, 4, -24),
    (112.6, 0.1, -10, -10.2),
]


def section(h):
    # Cubic interpolation with centred tangents at irregularly spaced stations.
    i = next((i for i in range(len(SECTION) - 1) if h <= SECTION[i + 1][0]), len(SECTION) - 2)
    a, b, c, d = (SECTION[max(0, min(len(SECTION) - 1, j))] for j in (i - 1, i, i + 1, i + 2))
    s = c[0] - b[0]
    t = sat((h - b[0]) / s)
    return tuple(
        mix(b[k], c[k], t * t * (3 - 2 * t))
        + s * t * (1 - t) * ((1 - t) * (c[k] - a[k]) / (c[0] - a[0]) - t * (d[k] - b[k]) / (d[0] - b[0]))
        for k in (1, 2, 3)
    )


class Part:
    def __init__(self):
        self.p, self.closed, self.uv, self.polys, self.weights, self.tint = [], [], [], [], [], []

    def add(self, x, d, h, uv=None, closed=None, neck=0.0, color=(1, 1, 1)):
        # D is anterior distance. Blender faces -Y.
        def co(x, d, h):
            return (x * 0.001, -d * 0.001, (h + EYE_LINE) * 0.001)

        self.p.append(co(x, d, h))
        self.closed.append(co(*closed) if closed else self.p[-1])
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
        uv.data.foreach_set("uv", np.asarray([self.uv[l.vertex_index] for l in me.loops], np.float32).ravel())
        for i, n in enumerate(self.weights):
            if n < 1:
                obj.vertex_groups["head"].add([i], 1 - n, "REPLACE")
            if n > 0:
                obj.vertex_groups["neck"].add([i], n, "REPLACE")
        me.update()
        return np.asarray(self.closed, np.float32)


def ocular(x, h):
    # Curved cornea and flatter sclera. The sides recede under the lids.
    r = ((abs(x) - EYE) / 19.6) ** 2 + (h / 17.2) ** 2
    return (
        FRONT
        - 5.0 * ((abs(x) - EYE) / 19.6) ** 3
        + 16 * (sqrt(max(0.025, 1 - r)) - 1)
        + 0.33 * bell(r / 0.09)
    )


def eye_rim(t, upper, shut):
    k = max(0.0, 1 - t * t)
    seam = -.91 + (1.48 if FEMALE else 1.16) * t + .37 * k
    if shut:
        return seam - 1.63 * k + (-0.09 if upper else 0.09) * k
    return seam + ((5.56 if FEMALE else 4.30) * k**.92 * (1 - .19*t)
                   if upper else -(4.12 if FEMALE else 3.32) * k**.76 * (1 + .22*t))


def plane(r, h, f, back):
    # The front of the cheeks rounds towards the mouth, then turns
    # sooner under the chin. Keep the back arc continuous at the ears.
    power = 2.49 - 0.39 * fade(-16, -70, h) - 0.1 * fade(-65, -105, h)
    return mix((f + back) * 0.5, f, (1 - min(1, r) ** power) ** 0.48)


def surface(x, z):
    """Anterior section. The nose, lip rolls and eye sockets are continuous
    with the surrounding cheeks. The nostril and lip clefts also have depth."""
    a = abs(x)
    w, f, back = section(z)
    r = min(1.0, a / w)
    d = plane(r, z, f, back)
    # Place the brow shelf over recessed orbits. Flow around the lateral
    # canthus onto the zygoma, with no separate cut-out for each eyelid.
    # Based on sections across the eye line of Blender Studio's realistic
    # head. Carry the temple and malar mass forward into the outer cheek.
    d += 6.9 * bell((a - 56) / 15) * bell((z - 9) / 18)
    d += 3.20 * bell((a - 56) / 16) * bell((z + 28) / 25)
    d += 1.30 * bell((a - 44) / 19) * bell((z + 51) / 20)
    d += 3.54 * bell((a - 42) / 19.4) * bell((z + 24) / 19)
    d += 0.98 * bell((a - 32) / 16.4) * bell((z + 8.5 - 0.12 * (a - 31)) / 3.1)
    d -= 0.33 * bell((a - 28) / 11.6) * bell((z + 11.7 - 0.14 * (a - 31)) / 2.88)
    d -= 1.27 * bell((a - 49) / 11) * bell((z + 49) / 15)
    d += 2.14 * bell((a - 31) / 15) * bell((z + 41) / 22)
    d -= 5.76 * bell((a - 27) / 20) * bell((z - 2) / 9.6)
    d += 3.66 * bell((a - 29) / 21) * bell((z - 13 + 0.005 * (a - 33) ** 2) / 7.25)
    d -= 2.5 * bell((a - 61) / 10) * bell((z - 6) / 17)
    # Bridge, supratip and alar cartilages. The columella slopes
    # back towards the lips and wraps under the tip in profile.
    d += 5.6 * bell(z / 15) * bell(x / 10.8)
    d += 6.3 * bell((z + 18) / 16) * bell(x / 8.55)
    d += 16.45 * bell((z + 29) / 19.5) * bell(x / (10.46 + 2.6 * bell((z + 36) / 12))) * fade(-50.5, -42, z)
    d += 9.64 * bell((z + 37.2) / 8.5) * bell(x / 9.6)
    d += 6.20 * bell((z + 44.5) / 5.1) * bell(x / 4.3)
    d += 8.24 * bell((z + 40.1) / 6.4) * bell((a - 12.9) / 5.25)
    d -= 2.14 * bell((z + 41) / 6.3) * bell((a - 17.85) / 2.36)
    hole = bell((a - 9.6) / 3.1) * bell((z + 43.9 - 0.17 * (a - 9.45)) / 1.73)
    d -= 4.2 * hole
    # The corners of the mouth recede. Only the central strip under
    # the lower lip folds in, leaving the jaw planes unbroken.
    d += 5.45 * bell((z + 58) / 13.8) * bell(x / 15.8)
    d += 0.9 * bell((a - 3.3) / 2.85) * bell((z + 57) / 6.65)
    d -= 0.9 * bell((a - 24 + 0.46 * (z + 55)) / 4.9) * bell((z + 55) / 13)
    d += 1.71 * bell((a - 31) / 12) * bell((z + 65) / 10)
    # Relaxed commissures, paired peaks on the upper roll and a
    # broader lower lip. Keep the central cleft aligned with the skin shader.
    d -= 1.45 * bell((a - 25.9) / 3.3) * bell((z + 69.8) / 3.2)
    d -= 0.42 * bell((a - 22) / 4.3) * bell((z + 75) / 6.6)
    d += 0.75 * bell((a - 9) / 8.4) * bell((z + 72) / 7.7)
    d -= 1.11 * bell((z + 84) / 4.0) * bell(x / 15)
    d += 1.25 * bell((z + 72) / 14) * bell(x / 21)
    width = fade(27, 14, a)
    seam = -69.4 - 0.52 * (a / 26) ** 3 + 0.24 * x / 26 - 0.54 * bell(x / 5.0) + 0.55 * bell((a - 8) / 6)
    u = z - seam
    up = 6.85 + 2.6 * bell((a - 5) / 4)
    d += width * (4.3 * bell((u - up * 0.55) / 4.35) + 5.64 * bell((u + 5.5) / 5.6) - 1.54 * bell(u / 1.16))
    lip = (
        fade(27.8, 20, a)
        * fade(-12.8 + 9 * (a / 26) ** 2, -10.35 + 8.5 * (a / 26) ** 2, u)
        * fade(up + 1.1 - 5.2 * (a / 26) ** 2, up - 0.65 - 5.0 * (a / 26) ** 2, u)
    )
    crease = fade(27, 24, a) * bell(u / 0.82)
    # Fine, low-contrast vascular colour. The dark of the nostril and the
    # lip seam goes into vertex colour, in the same space as skin occlusion.
    cheek = bell((a - 39) / 19) * bell((z + 24) / 18)
    shadow = bell((a - 31) / 21) * bell((z - 2) / 11)
    tone = ((1 - 0.89 * hole) ** 2) * (1 - 0.67 * crease) * (1 - 0.135 * shadow)
    # Broader jaw angle, a more clearly defined chin and masseters.
    d += (.86 if FEMALE else 2.1) * bell((a-46)/13)*bell((z+74)/22)
    d += (1.0 if FEMALE else 2.2) * bell(a/17)*bell((z+102)/10)
    d -= 1.12 * bell((a-39)/16)*bell((z+20)/17)
    d += .54 * (x/40)*bell((a-28)/19)*bell((z+46)/25)
    return reference(x, z, d, (
        tone * (1 - 0.16 * lip + 0.028 * cheek),
        tone * (1 - 0.48 * lip - 0.061 * cheek),
        tone * (1 - 0.39 * lip - 0.057 * cheek),
    ))


def lid(shut, x, z, h, a, t, upper, orbit, row_section):
    w, front, back = row_section
    r = eye_rim(min(1, max(-1, t)), upper, shut)
    y = z + r * orbit * (1 - fade(0, 13, abs(h)))
    y += 0.12 * (x / EYE) * orbit * fade(13, 3, abs(h))
    d, c = surface(x, y)
    if h < -23:
        # Keep features on the bent jaw surface while moving
        # the angle under the ear, without smearing the lips.
        width, apex, rear = section(y)

        d += plane(abs(x) / w, h, front, back) - plane(abs(x) / width, y, apex, rear)
        # Blend the cheek mass into the ramus. Avoid dragging
        # the mental crease and lips up the rear mandible.
        d += 1.35 * bell((a - 52) / 16) * bell((h + 92) / 25)
        d += (front - apex) * (fade(0.72, 0.27, a / 73) - 1) * fade(0.94, 0.53, a / 73) * 0.55
    # Carry the socket all the way under the skin, then roll
    # the lid edge back over it. A small bevel catches skylight.
    if orbit > 0:
        seam = ocular(x, y)
        cuff = 1.1 + 0.21 * bell((abs(h) - 1.3) / 0.95) - 0.22 * bell((abs(h) - 2.73) / 1.17)
        # Seal the corners, blending into the temple.
        cuff += 2.1 * abs(t) ** 2 * fade(0.2, 3.9, abs(h))
        d = mix(
            d,
            seam + cuff,
            orbit * fade(8 if upper else 6.4, 0.5, abs(h)) * fade(1.26, 0.47, abs(t)),
        )
        # Ease the transition from the lid onto the cheek,
        # including the outer edge beyond the canthus.
        if abs(t) < 1.42:
            min_depth = seam + 0.86 + 0.7 * fade(1.0, 1.36, abs(t))
            d = 0.5 * (d + min_depth + sqrt((d - min_depth) ** 2 + 1.25))
        if upper:
            # Join the lash line to the brow with a continuous slope.
            # The starting point moves with the lash line in a blink.
            rim_y = r + 0.12 * x / EYE
            rim_depth = ocular(x, rim_y) + 1.11
            u = sat((y - rim_y) / (14 - rim_y))
            brow_depth = surface(x, 14)[0]
            lid_plane = mix(rim_depth, brow_depth, u * (1.5 - 0.5 * u))
            d = mix(d, lid_plane, fade(1.18, 0.62, abs(t)) * fade(14, 10, y))
        l = (
            1
            - (0.89 if upper else 0.30) * bell(h / 1.36) * orbit
            - (0.0 if upper else 0.062) * bell((abs(h) - 3.5) / 1.36) * orbit
        )
        c = (c[0] * l, c[1] * l * (1 - 0.12 * orbit), c[2] * l * (1 - 0.085 * orbit))
    # Keep the lid axes fixed while introducing a slight bilateral
    # difference in the cheek and relaxed corner of the mouth.
    y += .45 * x / 24 * bell((y + 69)/9) * bell((a-23)/9)
    return (x, d, y), c


def head(skin, lashes, brows, globes):
    # Closed sections from nape to crown. The eye strips include a second
    # row at h=0, joined at the canthi and separated elsewhere.
    cols = (
        [0, 2, 4, 6, 8, 9.5, 11, 12.65, 14.3, EYE - HALF]
        + [EYE - HALF + i * (2 * HALF) / 18 for i in range(1, 19)]
        + [50, 54, 58, 62, 66, 69, 71, 72.4, 73]
    )
    cols = [-x for x in cols[:0:-1]] + cols
    levels = [
        -124,
        -119,
        -116,
        -113,
        -110,
        -106,
        -102,
        -98,
        -93,
        -88,
        -84,
        -81,
        -79,
        -77,
        -75,
        -73,
        -71,
        -70,
        -69,
        -68,
        -67,
        -66,
        -65,
        -64,
        -62,
        -60,
        -58,
        -55,
        -52,
        -50,
        -48,
        -47,
        -46,
        -45,
        -44,
        -43,
        -42,
        -41,
        -40,
        -38,
        -36,
        -34,
        -31,
        -28,
        -25,
        -22,
        -19,
        -16,
        -14,
        -12,
        -10,
        -8,
        -6,
        -4,
        -3,
        -2,
        -1,
        0,
        0,
        1,
        2,
        3,
        4,
        6,
        8,
        10,
        12,
        14,
        17,
        21,
        27,
        35,
        42,
        50,
        58,
        68,
        78,
        86,
        94,
        100,
        105,
        109,
        112,
        112.6,
    ]
    prev = None
    rings = []
    for j, h in enumerate(levels):
        upper = h > 0 or (h == 0 and levels[j - 1] == 0)
        w, front, back = section(h)
        row = []
        for k, i in enumerate(cols):
            if h == 0 and upper and not EYE - HALF + 0.001 < abs(i) < EYE + HALF - 0.001:
                row.append(prev[k])
                continue
            # Keep dense midface loops on the nose, redistributing the outer
            # ring over the mandibular angle and the temples.
            a = abs(i)
            x = i * mix(w / 73, 1.0, fade(68, 26, a) * fade(43, 65, w))
            slope = fade(-23, -155, h)
            rise = slope * (5 + 19 * fade(0.21, 1, abs(i) / 73))
            z = h + rise
            # Both lid margins follow the spherical cap during closure.
            t = (a - EYE) / HALF
            orbit = fade(1.60, 1.0, abs(t)) * fade(16, 8, abs(h))

            point = (x, z, h, a, t, upper, orbit, (w, front, back))
            p, c = lid(False, *point)
            q = lid(True, *point)[0] if orbit else p
            row.append(skin.add(*p, closed=q, color=c, neck=0.28 * fade(-90, -124, h)))
        if h == 0:
            # A raised lid has thickness. Return the edge into the
            # socket, closing any lateral gap above the cornea.
            for side in (-1, 1):
                rim = [
                    row[m] for m, i in enumerate(cols) if EYE - HALF - 0.001 <= i * side <= EYE + HALF + 0.001
                ]
                inside = []
                for vi in rim:

                    def fold(point, upper=upper):
                        x, d, z = point
                        return (x * 1000, -d * 1000 - 3.6, z * 1000 - EYE_LINE + (-0.18 if upper else 0.18))

                    inside.append(
                        skin.add(*fold(skin.p[vi]), closed=fold(skin.closed[vi]), color=(0.55, 0.28, 0.23))
                    )
                skin.bridge(inside, rim, reverse=not upper)
        # The back half shares both side vertices with the front.
        for k in range(1, 11):
            if h == 0 and upper:
                row.append(prev[len(row)])
                continue
            theta = k * pi / 11
            row.append(
                skin.add(
                    w * cos(theta),
                    mix((front + back) * 0.5, back, sin(theta)),
                    h + (24 + 23 * sin(theta) ** 2) * slope,
                    neck=0.28 * fade(-90, -124, h),
                )
            )
        if h < -35:
            rings.append(row)
        if not prev:
            jaw = row
        # At h=0 there is an actual opening in the mesh between the lids.
        elif not (h == 0 and upper):
            skin.bridge(prev, row, wrap=True)
        prev = row
    skin.polys.append(tuple(row))
    skin.scalp_end = len(skin.p)
    for side in (-1, 1):
        eye_parts(side, globes, lashes, brows)
        auricle(skin, side)
    # Continue the mandibular ring down to the collar. Preserve the seam
    # topology while blending the weights over both head and neck joints.
    prev = jaw
    for t, w, d, b in [
        (0.09, 44, 44, -67),
        (0.24, 45, 42, -68),
        (0.41, 47, 41, -69),
        (0.72, 50, 39, -68),
        (1, 56, 39, -71),
    ]:
        # The exposed neck continues into a shared collarbone mesh.
        if BASIC and t >= 0.72:
            break
        row = []
        for idx in jaw:
            x, y, z = skin.p[idx]
            angle = atan2(x / 0.044, (-y + 0.009) / 0.057)
            h = mix(1000 * z - EYE_LINE, -193, t)
            lateral = w * sin(angle)
            tendon = 2.5 * bell((abs(lateral) - 31 - 0.23 * (h + 150)) / 6)
            y = mix(b, d, 0.5 + 0.5 * cos(angle)) + tendon * fade(-0.2, 0.3, cos(angle))
            row.append(skin.add(lateral, y, h, neck=fade(-100, -165, h)))
        skin.bridge(row, prev, wrap=True)
        rings.insert(0, row)
        prev = row

    # Smooth the angle of the jaw into the neck along and across the
    # section rings. Preserve the landmarks around the mouth and nose.
    indices = np.array(rings[1:-1])
    xyz = np.array(skin.p)[rings]
    radius = np.abs(xyz[1:-1, :, 0]) * 1000
    h = xyz[1:-1, :, 2] * 1000 - EYE_LINE
    keep = np.clip((radius - 23) / 23, 0, 1)
    weight = np.maximum(keep, np.clip((-h - 97) / 16, 0, 1)) * np.clip((-h - 42) / 26, 0, 1)
    for _ in range(6):
        mid = xyz[1:-1]
        neighbours = xyz[2:] + xyz[:-2] + np.roll(mid, 1, axis=1) + np.roll(mid, -1, axis=1)
        mid += 0.8 * weight[:, :, None] * (0.25 * neighbours - mid)
    # The profile rolls under the tip towards the throat but the angle
    # below each ear sits higher than the underside of the chin.
    front = -xyz[:, :, 1] * 1000
    height = xyz[:, :, 2] * 1000 - EYE_LINE
    lift = np.exp(-(((front - 47) / 31) ** 2) - ((height + 91) / 30) ** 2)
    xyz[:, :, 2] += 0.006 * lift
    # Separate the chin from the throat and run the jaw up toward the ear.
    chin = np.exp(-(((front - 83) / 27) ** 2) - ((height + 109) / 14) ** 2)
    xyz[:, :, 2] -= 0.0024 * chin
    xyz[:, :, 1] -= 0.0007 * chin
    # Let the neck flare just inside the high collar.
    xyz[:, :, 0] *= 1 + 0.07 * np.clip((-height - 89) / 44, 0, 1)
    # A submandibular plane instead of a round cone from chin to throat.
    xyz[:, :, 2] += .009 * np.exp(-((front-52)/34)**2-((height+112)/18)**2)
    xyz[:, :, 1] += .007 * np.exp(-((front-42)/24)**2-((height+120)/19)**2)
    jaw = np.exp(-((height+86)/26)**2)
    xyz[:, :, 0] *= 1 + (.057 if not FEMALE else -.049) * jaw * np.clip((np.abs(xyz[:,:,0])-.026)/.025,0,1)
    if FEMALE:
        xyz[:,:,0] *= 1-.12*np.clip((-height-90)/52,0,1)
        xyz[:,:,2] += .008*np.clip((-height-65)/45,0,1)*np.clip((178+height)/48,0,1)
        xyz[:,:,1] += .002*jaw
    for index, point in zip(indices.flat, xyz[1:-1].reshape(-1, 3)):
        skin.p[index] = skin.closed[index] = tuple(point)


def eye_parts(side, globes, lashes, brows):
    # Concentric meridians, dense at the visible cornea. The game moves
    # the iris under the lids without rotating the ellipsoidal surface.
    prev = None
    for deg in [0, 6, 12, 18, 24, 30, 38, 46, 55, 68, 92, 130, 180]:
        phi = deg * pi / 180
        row = []
        for i in range(20):
            if row and deg in (0, 180):
                row.append(row[0])
                continue
            t = i * pi / 10
            x = 19.6 * sin(phi) * cos(t)
            h = 17.2 * sin(phi) * sin(t)
            d = (
                FRONT
                - 5.0 * (side * x / 19.6) ** 3
                - 16
                + 16 * cos(phi)
                + (0.33 * bell(sin(phi) ** 2 / 0.09) if deg < 90 else 0)
            )
            row.append(globes.add(side * EYE + x, d, h, uv=(0.5 + x / 40, 0.5 + h / 40)))
        if prev:
            globes.bridge(prev, row, reverse=True, wrap=True)
        prev = row

    prev = None
    for v in [0, 0.38, 1]:
        row = []
        for i in range(19):
            t = i / 9 - 1
            x = side * (EYE + HALF * t)

            def root(shut, t=t, x=x, v=v):
                h = eye_rim(t, True, shut) + 0.12 * x / EYE
                k = (1 - t * t) ** 0.5
                d = mix(surface(x, h)[0], ocular(x, h) + 1.95, fade(1.26, 0.47, abs(t)))
                d = max(d, ocular(x, h) + 1.21)
                return (x, d + 0.75 + v * 2.42 * k, h + k * (-0.21 + v * (2.04 if not shut else -1.4)))

            row.append(lashes.add(*root(False), uv=(i / 18, v), closed=root(True)))
        if prev:
            lashes.bridge(prev, row, reverse=side < 0)
        prev = row

    prev = None
    for v in [0, 0.33, 0.66, 1]:
        row = []
        for i in range(16):
            t = i / 15
            x = side * (6.9 + 53.5 * t)
            h = (
                (13.7 if FEMALE else 11.9)
                + (5.6 if FEMALE else 3.7) * sin(t * 1.94)
                - 4.32 * t**5
                + 0.78 * side * t
                + 0.45 * side * bell((t - 0.27) / 0.31)
            )
            h += (v - 0.5) * ((9.8 if FEMALE else 11.9) - (7.6 if FEMALE else 9.5) * t**2.2)
            row.append(brows.add(x, surface(x, h)[0] + 0.94, h, uv=(t, v)))
        if prev:
            brows.bridge(prev, row, reverse=side < 0)
        prev = row


def auricle(skin, side):
    # Cup and antihelix, deep scapha and rolled helix rim. The back folds
    # inside the skull. Pull the lower portion in to form the lobe.
    prev = None
    for r, relief, shade in [
        (0, -4, 0.57),
        (0.30, -2, 0.55),
        (0.45, 2, 0.93),
        (0.60, 3.3, 1),
        (0.71, 0.1, 0.63),
        (0.80, 0.4, 0.73),
        (0.90, 3.1, 1),
        (0.98, 2.4, 0.98),
        (1, 0, 0.94),
        (0.88, -7.75, 0.9),
        (0.42, -18.5, 0.7),
    ]:
        row = []
        for i in range(22):
            if not r and row:
                row.append(row[0])
                continue
            a = 2 * pi * i / 22
            u, v = r * cos(a), r * sin(a)
            h = -17.5 + 30.7 * v + 2 * u
            t = u * (15.1 + 3.1 * v) + 4.1 * v
            fold = 4.1 * bell((u - 0.27 + 0.66 * v) / 0.235) * bell((v - 0.39) / 0.30)
            fold += 6.0 * bell((u + 0.42) / 0.159) * bell((v + 0.18) / 0.26)
            fold += 3.36 * bell((u - 0.37) / 0.22) * bell((v + 0.19) / 0.45)
            fold -= 1.39 * bell((u - 0.12) / 0.31) * bell((v + 0.11) / 0.33)
            # Tragus and antitragus flank the conchal bowl. Interrupt the
            # otherwise circular antihelix above the soft lower lobe.
            canal = bell((u + 0.12) / 0.19) * bell((v + 0.16) / 0.2)
            arch = bell((u - 0.17) / 0.48) * bell((v - 0.29 + 0.19 * u) / 0.134)
            notch = bell((v + 0.52) / 0.19) * bell((u + 0.29) / 0.21)
            fold += 2.86 * arch - 1.5 * canal - 3.45 * notch
            fold += 2.8 * bell((v + 0.41) / 0.13) * bell((u - 0.08) / 0.2)
            t += 2.55 * bell((v + 0.47) / 0.15) * fade(0.1, -0.63, u)
            x = side * (77.25 + 0.48 * t + 0.9 * v + relief + fold - 3.8 * fade(-0.3, -1.0, v))
            d = -1.3 - 0.96 * t + 0.52 * relief + 0.55 * fold
            tone = shade * (1 - 0.32 * bell((u + 0.05) / 0.28) * bell((v + 0.09) / 0.3))
            tone *= 1.0 - 0.52 * canal - 0.39 * notch + 0.18 * arch
            tone = mix(tone, 0.98, fade(-0.56, -0.84, v))
            row.append(skin.add(x, d, h, color=(tone, tone * 0.80, tone * 0.76)))
        if prev:
            skin.bridge(prev, row, reverse=side > 0, wrap=True)
        prev = row
    skin.polys.append(tuple(prev if side < 0 else prev[::-1]))
