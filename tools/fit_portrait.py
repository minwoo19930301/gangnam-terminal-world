"""Sample the fitted CC0 MakeHuman head in metric sections using Blender.
An atlas of depths and diffuse pigments for the original game topology.
Run separately so MPFB never clears the output character's armature.
"""
from pathlib import Path
import sys

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform
from mathutils import Vector
sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_banpo_commuters import CAST, character, fit_head, both

out = Path(sys.argv[sys.argv.index('--')+1])
out.mkdir(parents=True, exist_ok=True)

for sex in (0, 1):
    profile = list(CAST[sex])
    profile[4:8] = (26, .42, .37, .63) if sex else (28, .58, .403, .58)
    profile[13] = dict(profile[13], **{'mouth-angles-up':.06, 'chin-width-decr' if sex else 'chin-width-incr':.19 if sex else .08,
        'nose-hump-incr':.05, **both('eye-eyefold-down',.32), **both('cheek-volume-decr',.22)})
    ob, tex, (pupil, depth, eye) = fit_head(character(profile), sex)
    me = ob.data
    me.calc_loop_triangles()
    coords = [Vector((v.co.x*1000, v.co.z*1000-eye, -v.co.y*1000-depth+72)) for v in me.vertices]
    triangles = me.loop_triangles
    tree = BVHTree.FromPolygons(coords, [t.vertices[:] for t in triangles], all_triangles=True)
    uv = [Vector((*l.uv,0)) for l in me.uv_layers.active.data]
    field = np.zeros((401,321,4),np.float32)
    ray = Vector((0,0,-1))
    for i in range(len(field)):
        for j in range(field.shape[1]):
            hit,n,ti,d = tree.ray_cast(((j-160)/2,(i-260)/2,154),ray,140)
            if ti is None: continue
            t = triangles[ti]
            u,v,_ = barycentric_transform(hit, *(coords[k] for k in t.vertices), *(uv[k] for k in t.loops))
            row = round(min(max(v, 0), 1) * (tex.shape[0] - 1))
            col = round(min(max(u, 0), 1) * (tex.shape[1] - 1))
            field[i,j] = (hit.z,*tex[row,col,:3])
    # Align the soft tissue by its actual landmarks. Units are millimetres.
    np.savez_compressed(out/('f.npz' if sex else 'm.npz'),field=field,eye=pupil)
    print('FITTED',sex,pupil,depth,eye,field[260-50,214],field[260-125,170])
