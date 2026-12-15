"""Fit the two VALID head meshes to the terminal's skeleton in Blender.

VALID © 2022 Tiffany Do, MIT. See assets/models/people/valid/LICENSE.
Run after decode_valid.mjs. Preserve source vertex order, per-loop texture
coordinates and lid displacements while dropping the unrelated wardrobe.
"""

import sys
from pathlib import Path

import bpy
import numpy as np

out = Path(sys.argv[sys.argv.index("--") + 1])


def fit(sex):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(out / (sex + ".glb")), merge_vertices=True)
    deps = bpy.context.evaluated_depsgraph_get()
    source = bpy.data.objects["H_DDS_HighRes"]
    arm = source.find_armature()
    origin = (
        sum(
            (arm.matrix_world @ arm.pose.bones[side + "Eye"].head for side in ("Left", "Right")),
            start=arm.location * 0,
        )
        * 0.5
    )
    print("Eye midpoint", origin)

    def evaluated():
        deps.update()
        body = source.evaluated_get(deps)
        points = np.array([body.matrix_world @ v.co - origin for v in body.data.vertices])
        # Millimetres in the game's (left, anterior, above pupil) basis.
        return points * (1000, -1000, 1000) + [0, 65, 0]

    xyz = evaluated()
    mesh = source.data
    mesh.calc_loop_triangles()
    # Section under the chin, rising at the nape, clears both collars.
    keep = xyz[:, 2] > -114 - 0.39 * xyz[:, 1]
    tris = [tri for tri in mesh.loop_triangles if keep[list(tri.vertices)].all()]
    uv = np.array([layer.uv for layer in mesh.uv_layers.active.data])
    ids = np.array([tri.vertices[:] for tri in tris])
    coords = uv[np.array([tri.loops[:] for tri in tris])]
    index, reverse = np.unique(ids, return_inverse=True)
    eye = bpy.data.objects["h_L_eye"].evaluated_get(deps)
    globe = np.array([eye.matrix_world @ v.co - origin for v in eye.data.vertices])
    globe = globe * (1000, -1000, 1000) + [0, 65, 0]
    eye_faces = np.array([tri.vertices[:] for tri in eye.data.loop_triangles])
    lids = [k for k in mesh.shape_keys.key_blocks if k.name.endswith("eyeClose_h")]
    assert len(lids) == 2
    for k in lids:
        k.value = 1
    delta = evaluated() - xyz
    image = next(i for i in bpy.data.images if i.name.endswith("_color"))
    image.colorspace_settings.name = "Non-Color"
    pixels = np.empty((image.size[1], image.size[0], 4), np.float32)
    image.pixels.foreach_get(pixels.ravel())
    np.savez_compressed(
        out / (sex + ".npz"),
        xyz=xyz[index],
        globe=globe,
        eye_faces=eye_faces,
        delta=delta[index],
        tris=reverse.reshape(-1, 3),
        uv=coords,
        rgb=np.rint(pixels[:, :, :3] * 255).astype(np.uint8),
    )


for sex in ("M", "F"):
    fit(sex)
