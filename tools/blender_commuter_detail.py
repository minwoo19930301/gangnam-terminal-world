"""Bake compact facial detail and local occlusion for the Banpo commuter meshes.

Run after blender_banpo_commuters.py with the same CC0 MPFB skins installed:
blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/blender_commuter_detail.py
No new joints, draw calls or changes to the legacy driver models.
"""
from pathlib import Path
import json
import math
import os

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np


ROOT = Path(__file__).resolve().parents[1] / "assets/models/people"
SOURCE = Path(os.getenv("MPFB_DATA", Path(bpy.utils.resource_path('USER')) /
                       "extensions/.user/user_default/mpfb/data"))
MODELS = json.loads((ROOT / 'street-people.json').read_text())['models']
DATA = (ROOT / 'street-people.bin').read_bytes()


def portrait_atlas():
    # Head UV island on the MakeHuman base mesh. Use a square with wide
    # margins for trilinear filtering. WebGL samples the tiles top to bottom.
    faces = []
    for name in ['young_asian_male', 'young_asian_female', 'middleage_asian_male']:
        path = next((SOURCE / 'skins' / name).glob('*diffuse*.png'))
        image = bpy.data.images.load(str(path))
        # Preserve sRGB code values through the bake. The original atlas has
        # no colour transform; Blender's display transform would lighten faces.
        image.colorspace_settings.name = 'Non-Color'
        image.scale(2048, 2048)
        pixels = np.empty((2048, 2048, 4), np.float32)
        image.pixels.foreach_get(pixels.ravel())
        faces.append(pixels[2048-1280:2048-768, 1536:2048].copy())
        bpy.data.images.remove(image)
    out = bpy.data.images.new('Portraits', width=512, height=1536, float_buffer=True)
    out.pixels.foreach_set(np.concatenate(faces[::-1]).ravel())
    scene = bpy.context.scene
    scene.view_settings.view_transform = 'Raw'
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 94
    out.save_render(str(ROOT / 'street-portraits.jpg'), scene=scene)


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
    # Eyeballs would darken the eyelids from inside. Exclude them as occluders.
    tree = BVHTree.FromPolygons(position.tolist(), index[roles[index[:, 0]] > 0].tolist(), all_triangles=True)
    result = bytearray()
    for p, n, role in zip(position.tolist(), normal.tolist(), roles.tolist()):
        if role == 0:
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


portrait_atlas()
with (ROOT / 'street-occlusion.bin').open('wb') as file:
    for model in MODELS:
        for mesh in (model, model['far']):
            file.write(ambient(mesh))
