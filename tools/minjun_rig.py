"""Bind pose in game space, shared by the playable and crowd builders."""

import math
import numpy as np
from mathutils import Vector


# Rest positions from js/character/rig.js, adapted from GTA-Times-Square by Patrick Sun.
# MIT license in LICENSES/GTA-Times-Square-MIT.txt.
def game_bones():
    side = lambda s, n: [
        ("clav" + n, "spine3", 0.03 * s, 1.455, -0.01),
        ("upperarm" + n, "clav" + n, 0.19 * s, 1.445, -0.02),
        ("forearm" + n, "upperarm" + n, 0.212 * s, 1.155, -0.025),
        ("hand" + n, "forearm" + n, 0.228 * s, 0.895, 0.0),
        ("thigh" + n, "hips", 0.092 * s, 0.93, 0),
        ("shin" + n, "thigh" + n, 0.098 * s, 0.5, 0.004),
        ("foot" + n, "shin" + n, 0.1 * s, 0.085, -0.012),
        ("toe" + n, "foot" + n, 0.104 * s, 0.03, 0.115),
    ]
    B = [
        ("hips", None, 0, 0.98, 0),
        ("spine1", "hips", 0, 1.07, -0.008),
        ("spine2", "spine1", 0, 1.2, -0.012),
        ("spine3", "spine2", 0, 1.34, -0.018),
        ("neck", "spine3", 0, 1.495, -0.018),
        ("head", "neck", 0, 1.585, -0.005),
    ]
    B += side(1, "L") + side(-1, "R")
    for s, n in ((1, "L"), (-1, "R")):
        org = (0.228 * s, 0.895, 0)
        for i, c in enumerate(finger_chains()):
            for k in range(3):
                p = c["j"][k]
                name = finger_name(n, i, k)
                parent = finger_name(n, i, k - 1) if k else "hand" + n
                B.append((name, parent, org[0] - p[0] * s, org[1] + p[1], org[2] + p[2]))
    return B


FBASE = [[0.001, -0.1, 0.031], [0, -0.104, 0.0105], [0, -0.1, -0.0095], [0.001, -0.092, -0.028]]
FLEN = [[0.042, 0.026, 0.022], [0.046, 0.029, 0.023], [0.042, 0.027, 0.022], [0.033, 0.02, 0.019]]
FSPREAD = [7, 1, -4, -10]
TBASE = [0.008, -0.03, 0.033]
TLEN = [0.04, 0.032, 0.027]
TDIR = [0.3, -0.5, 0.8]


def finger_dir(i):
    if i == 4:
        v = np.array(TDIR, float)
        return v / np.linalg.norm(v)
    a = math.radians(FSPREAD[i])
    return np.array([0, -math.cos(a), math.sin(a)])


def finger_chains():
    out = []
    for i in range(5):
        d = finger_dir(i)
        ln = TLEN if i == 4 else FLEN[i]
        p = np.array(TBASE if i == 4 else FBASE[i], float)
        j = [p.copy()]
        for k in range(3):
            p = p + d * ln[k]
            j.append(p.copy())
        out.append({"j": j, "d": d})
    return out


def finger_name(n, i, k):
    return ("t" + n + str(k)) if i == 4 else ("f" + n + str(i) + str(k))


G2B = lambda v: Vector((v[0], -v[2], v[1]))  # game (x left, y up, z forward) -> Blender (x, y back, z up)
B2G = lambda v: (v[0], v[2], -v[1])
