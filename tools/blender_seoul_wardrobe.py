"""Sculpt editable Banpo winter silhouettes on the checked-in, already skinned CC0 crowd.
Run: blender -b -t 2 --factory-startup --python tools/blender_seoul_wardrobe.py -- [--blend /tmp/seoul.blend]
The game bakes/animates these same topology and weights, so no new draw calls or character rig.
"""
import argparse
import collections
import json
import math
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
PEOPLE = ROOT / "assets" / "models" / "people"
# shape, leg ease (across/thickness), hem, shoulder ease
# 퀼팅 숏패딩 / 롱패딩 / 울코트 / 레이어드 캐주얼 / 출근복
FITS = {
    "p56": ("wool", .18, -.077, .12),
    "p58": ("wool", .24, -.059, .10),
    "p10": ("short", .31, .071, .15),
    "p11": ("casual", .22, .022, .12),
    "p14": ("quilt", .23, -.070, .07),
    "p16": ("wool", .16, -.045, .08),
    "p22": ("short", .25, .054, .12),
    "p38": ("short", .32, .070, .17),
    "p40": ("wool", .21, -.079, .13),
    "p41": ("wool", .15, -.052, .07),
    "p43": ("short", .28, .063, .14),
    "p62": ("office", .13, .005, .10),
    "p66": ("casual", .29, .025, .14),
    "p67": ("short", .33, .055, .13),
    "p68": ("quilt", .20, -.064, .05),
    "p69": ("wool", .24, -.085, .08),
    "p74": ("short", .30, .062, .14),
    "p6":  ("casual", .17, .022, .08),
}
STYLE_NAMES = {
    "wool": "Wool / tailored coat",
    "short": "Boxy short puffer",
    "quilt": "Long quilted down coat",
    "casual": "Roomy casual layers",
    "office": "Commuter",
}


def smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def read(data, fmt, n, offset):
    return struct.unpack_from(f"<{n}{fmt}", data, offset)


def tuples(data, fmt, size, n, offset):
    return list(zip(*([iter(read(data, fmt, n * size, offset))] * size)))


def pack_normal(v):
    return [round(min(1., max(-1., x)) * 127) for x in v]


def vertex_weights(row, weights, bs):
    return sum(w for k, w in zip(row, weights) if k in bs) / 255.


def sculpt(pos, roles, row, weights, fit, far):
    x, y, z = pos
    style, ease, hem, shoulders = fit
    ax = abs(x)
    s = 1 if x >= 0 else -1
    # Rig weights disambiguate arm, hip and garments drawn close together in the A pose.
    leg = vertex_weights(row, weights, (10, 11, 12, 13, 18, 19, 20, 21))
    arm = vertex_weights(row, weights, (7, 8, 9, 15, 16, 17))
    dx = dy = dz = 0.
    # A straighter line from knee to sneaker; ease the ankle back into the stock trainer.
    if 4 in roles and y < .98 and leg > .5 and 5 not in roles and 7 not in roles:
        centre = s * (.100 - .008 * smooth(.32, .93, y))
        knob = smooth(.072, .215, y) * (1. - smooth(.67, .985, y)) * leg
        # Move inner seams less, keeping a clear gap between trouser legs when they pass.
        dx += (x - centre) * ease * knob * (1 if ax >= abs(centre) else .40)
        dz += (z + .012) * ease * .76 * knob
    if 3 in roles and 1 not in roles and .44 < y < 1.49:
        armGate = 1. - smooth(.11, .60 if far else .76, arm)
        upper = smooth(.99, 1.34, y) * (1. - smooth(1.405, 1.49, y))
        dx += x * shoulders * upper * (.35 + .65 * armGate)
        if style == "short":
            # Raise rather than delete the lower hem. Shape the body as a box, not a rounded belly.
            waist = smooth(.69, .91, y) * (1. - smooth(.99, 1.245, y)) * armGate
            dy += hem * waist
            if z > .09:
                dz += (.125 - z) * waist * .76
            chest = smooth(1.025, 1.20, y) * (1. - smooth(1.32, 1.47, y)) * armGate
            dx += x * .07 * chest
            if z > .09:
                dz += .012 * chest
            elif z < -.045:
                dz -= .012 * chest
        elif style in ("wool", "quilt"):
            fall = smooth(.43, .56, y) * (1. - smooth(.56, 1.005, y)) * armGate
            # Give the long outer layer a weighted, straight fall and wider clearance over the knees.
            dy += hem * fall
            dx += x * (.095 if style == "wool" else .135) * fall
            dz += z * .10 * fall
        else:
            dy += hem * smooth(.74, .89, y) * (1. - smooth(.96, 1.13, y)) * armGate
    return x + dx, y + dy, z + dz


def to_blender(p):
    return (p[0], -p[2], p[1])


def to_three(p):
    return (p[0], p[2], -p[1])


def build(data, spec, name, far, keep_mesh=False):
    n, ni = spec["vertexCount"], spec["indexCount"]
    pos = tuples(data, "f", 3, n, spec["position"])
    ids = tuples(data, "B", 4, n, spec["skinIndex"])
    weights = tuples(data, "B", 4, n, spec["skinWeight"])
    olds = tuples(data, "b", 3, n, spec["normal"])
    indices = tuples(data, "I" if spec["index32"] else "H", 3, ni // 3, spec["index"])
    us = tuples(data, "H", 2, n, spec["uv"])
    roles = read(data, "B", n, spec["role"])

    # Blender sees one shared motion for position-split UV/role edges, so there are no unzip seams.
    buckets = collections.defaultdict(list)
    for i, p in enumerate(pos):
        buckets[tuple(round(c * 100000) for c in p)].append(i)
    edited = list(pos)
    fit = FITS[name]
    for bucket in buckets.values():
        i = bucket[0]
        p = sculpt(pos[i], {roles[j] for j in bucket}, ids[i], weights[i], fit, far)
        offset = tuple(round((target - old) * 1000) / 1000 for target, old in zip(p, pos[i]))
        for j in bucket:
            edited[j] = tuple(c + d for c, d in zip(pos[j], offset))

    mesh = bpy.data.meshes.new(f"{name} {'far' if far else 'near'}")
    mesh.from_pydata([to_blender(p) for p in pos], [], indices, shade_flat=False)
    mesh.update()
    before = [v.normal.copy() for v in mesh.vertices]
    obj = bpy.data.objects.new(mesh.name, mesh)
    if keep_mesh:
        bpy.context.scene.collection.objects.link(obj)
        obj.shape_key_add(name="Original rest geometry")
        obj["wardrobe"] = STYLE_NAMES[fit[0]]
        obj["source"] = "assets/models/people/people.bin, MakeHuman CC0"
        key = obj.shape_key_add(name="Banpo winter fit")
        key.value = 1
        for i, p in enumerate(edited):
            key.data[i].co = to_blender(p)
        uv = mesh.uv_layers.new(name="Painted source UV")
        for loop in mesh.loops:
            u, v = us[loop.vertex_index]
            uv.data[loop.index].uv = (u / 65535, 1. - v / 65535)
        for j in range(22):
            obj.vertex_groups.new(name=f"Body bone {j:02d}")
        for i in range(n):
            for bone, w in zip(ids[i], weights[i]):
                if w:
                    obj.vertex_groups[bone].add([i], w / 255., "ADD")
    # Calculate normals with the edited surface in Blender (separate from the editable basis mesh).
    sculpted = bpy.data.meshes.new(mesh.name + " sculpted")
    sculpted.from_pydata([to_blender(p) for p in edited], [], indices, shade_flat=False)
    sculpted.update()
    after = [v.normal.copy() for v in sculpted.vertices]
    packed = bytearray()
    changed = 0
    for i, (p, q) in enumerate(zip(pos, edited)):
        delta = tuple(round((b - a) * 1000) for a, b in zip(p, q))
        changed += any(delta)
        # Preserve the painted mesh's split normals; add Blender's change of geometric normal.
        dn = to_three(after[i] - before[i])
        v = Vector(a / 127 + b * .70 for a, b in zip(olds[i], dn))
        normalized = pack_normal(v.normalized()) if v.length > 1e-7 and any(dn) else olds[i]
        packed.extend(struct.pack("<6b", *delta, *normalized))
    bpy.data.meshes.remove(sculpted)
    if keep_mesh:
        return packed, changed, obj
    bpy.data.objects.remove(obj)
    bpy.data.meshes.remove(mesh)
    return packed, changed, None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--blend", type=Path)
    opt = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    man = json.loads((PEOPLE / "people.json").read_text())
    data = (PEOPLE / "people.bin").read_bytes()
    packet = bytearray(b"SWD1")
    packet.extend(struct.pack("<I", len(man["models"])))
    for i, m in enumerate(man["models"]):
        name = m["name"]
        for far in (False, True):
            spec = m["far"] if far else m
            part, changed, obj = build(data, spec, name, far, bool(opt.blend))
            packet.extend(struct.pack("<I", spec["vertexCount"]))
            packet.extend(part)
            print(name, "far" if far else "near", STYLE_NAMES[FITS[name][0]], changed, "/", spec["vertexCount"])
            if obj:
                obj.location = (i % 6 * .82, i // 6 * 1.10 + (3.8 if far else 0.), 0.)
    fname = PEOPLE / "seoul-wardrobe.bin"
    fname.write_bytes(packet)
    print(f"{fname.name}: {len(packet)} bytes")
    if opt.blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(opt.blend.resolve()), compress=True)


if __name__ == "__main__":
    main()
