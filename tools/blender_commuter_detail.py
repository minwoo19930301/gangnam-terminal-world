"""Bake local occlusion for the Banpo commuter meshes.

Run after blender_terminal_people.py:
blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/blender_commuter_detail.py
No new joints or draw calls.
"""
from pathlib import Path
import json
import math
import os

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np


ROOT = Path(os.getenv("COMMUTER_OUT", Path(__file__).resolve().parents[1] / "assets/models/people"))
MODELS = json.loads((ROOT / 'street-people.json').read_text())['models']
DATA = (ROOT / 'street-people.bin').read_bytes()


# Deterministic cosine-weighted samples. Limit reach to the folds under
# collars, hair, cuffs and shoe uppers, not long shadows between moving limbs.
def samples(n=48):
    for i in range(n):
        a = i * 2.39996323
        r = math.sqrt((i + .5) / n)
        yield Vector((r * math.cos(a), r * math.sin(a), math.sqrt(1-r*r)))


RAYS = tuple(samples())


def ambient(m):
    count = m['vertexCount']
    def attr(name, dtype, width):
        return np.frombuffer(DATA, dtype, width * count, m[name]).reshape(count, width)
    position = attr('position', '<f4', 3)
    normal = attr('normal', 'i1', 3) / 127.
    roles = attr('role', 'u1', 1).ravel()
    index = np.frombuffer(DATA, '<u4' if m['index32'] else '<u2',
                          m['indexCount'], m['index']).reshape(-1, 3)
    # The sculpt carries the orbital, lip and nostril pigment on the mesh.
    # Keep skin and corneas free of duplicate shadows from the hair cards.
    # Phones, glasses and headwear are optional per passenger. Their
    # shadows would remain on the head or hands when the items are away.
    excluded = (0, 7, 10, 11, 12)
    opaque = index[~np.isin(roles[index[:, 0]], excluded)]
    tree = BVHTree.FromPolygons(position.tolist(), opaque.tolist(), all_triangles=True)
    result = bytearray()
    for p, n, role in zip(position.tolist(), normal.tolist(), roles.tolist()):
        if role in excluded:
            result.append(255)
            continue
        direction = Vector(n).normalized()
        rotation = direction.to_track_quat('Z', 'Y')
        length = .042 if p[1] > 1.53 else .089
        origin = Vector(p) + direction * .0016
        total = 0.
        for sample in RAYS:
            distance = tree.ray_cast(origin, rotation @ sample, length)[3]
            if distance is not None:
                total += 1. - distance / length
        # Hair cards are cutouts. Their shadow should stay softer than cloth.
        strength = .46 if role == 2 else .72 if role == 1 else .88
        result.append(round(255 * (1 - strength * total / len(RAYS))))
    return result


with (ROOT / 'street-occlusion.bin').open('wb') as file:
    for model in MODELS:
        for mesh in (model, model['far']):
            file.write(ambient(mesh))
