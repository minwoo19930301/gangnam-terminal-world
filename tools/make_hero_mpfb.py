"""MPFB fitting shared by the pedestrian cast and the playable portrait sampler.

Requires MPFB 2.0.18 and its CC0 system pack. The extension is loaded in
Blender and is not part of the repository. See assets/models/people/CREDITS.md.
fit_portrait.py samples the fitted heads for the playable rig. See tools/HERO.md.
"""
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector, Matrix, Quaternion

sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
if __name__ == '__main__':
    # Legacy single-model build. Use build_cast.py to regenerate the fitted heads.
    import runpy
    runpy.run_module('build_minjun',run_name='__main__')
    sys.exit(0)

from minjun_rig import game_bones, finger_dir, finger_name, G2B, B2G

bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.clothesservice import ClothesService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.entities.objectproperties import HumanObjectProperties

# The crowd builder configures these for each character.
HEIGHT_M = 1.75
KEY = ''
MACRO = {}
FACE = {}
ASSETS = {
    'eyes': ('eyes', 'high-poly/high-poly.mhclo'),
    'eyelashes': ('eyelashes', 'eyelashes01/eyelashes01.mhclo'),
}
USER_DATA = LocationService.get_user_data()
def asset(kind):
    sub, rel = ASSETS[kind]
    p = os.path.join(USER_DATA, sub, rel)
    assert os.path.exists(p), p
    return p

def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)

def height_of(bm):
    dg = bpy.context.evaluated_depsgraph_get(); me = bm.evaluated_get(dg).to_mesh()
    zs = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', zs); zs = zs.reshape(-1, 3)[:, 2]
    bm.evaluated_get(dg).to_mesh_clear()
    return float(zs.max() - zs.min())

def set_macro(bm, name, v):
    HumanObjectProperties.set_value(name, v, entity_reference=bm); TargetService.reapply_macro_details(bm)

def make_human():
    clear()
    bm = HumanService.create_human(macro_detail_dict=MACRO, feet_on_ground=False)
    # the height slider for 175 cm (the soles at z = 0 afterwards)
    lo, hi = 0.3, 1.0
    for _ in range(14):
        mid = (lo + hi) / 2; set_macro(bm, 'height', mid)
        if height_of(bm) < HEIGHT_M: lo = mid
        else: hi = mid
    set_macro(bm, 'height', (lo + hi) / 2)
    for name, v in FACE.items():
        path = TargetService.target_full_path(name); assert path, name
        TargetService.load_target(bm, path, weight=v)
    return bm

def dress(bm, rig=None):
    HumanService.set_character_skin(asset('skin'), bm, skin_type='MAKESKIN')
    parts = {}
    for kind, atype in (('eyes', 'Eyes'), ('eyebrows', 'Eyebrows'), ('eyelashes', 'Eyelashes'), ('hair', 'Hair'), ('suit', 'Clothes'), ('shoes', 'Clothes')):
        if kind not in ASSETS: continue
        parts[kind] = HumanService.add_mhclo_asset(asset(kind), bm, asset_type=atype, subdiv_levels=0, material_type='MAKESKIN')
    return parts

def smooth(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

MAP = {'Root': 'hips', 'pelvis': 'hips', 'spine_01': 'spine1', 'spine_02': 'spine2', 'spine_03': 'spine3', 'neck_01': 'neck', 'head': 'head'}
for s, n in (('l', 'L'), ('r', 'R')):
    MAP.update({f'clavicle_{s}': 'clav' + n, f'upperarm_{s}': 'upperarm' + n, f'lowerarm_{s}': 'forearm' + n, f'hand_{s}': 'hand' + n,
                f'thigh_{s}': 'thigh' + n, f'calf_{s}': 'shin' + n, f'foot_{s}': 'foot' + n, f'ball_{s}': 'toe' + n})
    for i, f in enumerate(('index', 'middle', 'ring', 'pinky', 'thumb')):
        for k in range(3): MAP[f'{f}_0{k + 1}_{s}'] = finger_name(n, i, k)
TORSO = ('hips', 'spine1', 'spine2', 'spine3')

# ---- posing the MPFB rig into the game's rest pose --------------------------------------------------------------------
def pose_to_game(rig, J):
    """Rotates the game_engine bones (aim and roll only, no stretch) so the limbs lie along the game skeleton's rest
    segments: arms hanging, palms to the thighs, thumbs forward, fingers straight, legs straight. J: game joint -> Vector
    (Blender space)."""
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='POSE')
    P = rig.pose.bones
    def head(b): return rig.matrix_world @ P[b].head
    def tail(b): return rig.matrix_world @ P[b].tail
    def rotate(b, q):   # rotate pose bone b (and its children) about its head by world quaternion q
        pb = P[b]; M = pb.matrix.copy(); h = M.translation.copy()
        R = q.to_matrix().to_4x4()
        pb.matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ M
        bpy.context.view_layer.update()
    def aim(b, want, frm=None):
        frm = frm or (lambda: tail(b) - head(b))
        rotate(b, frm().normalized().rotation_difference(want.normalized()))
    def roll(b, axis, have, want):   # twist b about axis so the projection of have() turns to want
        ax = axis.normalized(); h = have(); h = (h - ax * h.dot(ax)).normalized(); w = (want - ax * want.dot(ax)).normalized()
        ang = math.atan2(ax.dot(h.cross(w)), h.dot(w)); rotate(b, Quaternion(ax, ang)); return ang
    for s, n in (('l', 'L'), ('r', 'R')):
        aim(f'thigh_{s}', J['shin' + n] - J['thigh' + n]); aim(f'calf_{s}', J['foot' + n] - J['shin' + n])
        aim(f'foot_{s}', J['toe' + n] - J['foot' + n])
    # MPFB stands with the shoulders and head a little forward of the game skeleton's: the upper body is leaned back
    # from spine_01 until the shoulder joints are over the game's (else the hands are 2.5 cm in front of their bones)
    for _ in range(3):
        dz = B2G(head('upperarm_l') - J['upperarmL'])[2]; h = (head('upperarm_l') - head('spine_01')).z
        rotate('spine_01', Quaternion((1, 0, 0), -dz / h))
    for s, n in (('l', 'L'), ('r', 'R')):
        aim(f'clavicle_{s}', J['upperarm' + n] - J['clav' + n]); aim(f'upperarm_{s}', J['forearm' + n] - J['upperarm' + n])
        aim(f'lowerarm_{s}', J['hand' + n] - J['forearm' + n])
        # palm to the thigh, thumb forward: index knuckle minus little-finger knuckle points forward (game +z); half of
        # the twist in the upper arm (the shoulder turns in), half in the forearm
        sgn = 1 if n == 'L' else -1
        want_k = G2B((0, -0.008, 0.059))
        knuckles = lambda: head(f'index_01_{s}') - head(f'pinky_01_{s}')
        ax = J['hand' + n] - J['upperarm' + n]
        h = knuckles(); a = ax.normalized(); hh = (h - a * h.dot(a)).normalized(); ww = (want_k - a * want_k.dot(a)).normalized()
        ang = math.atan2(a.dot(hh.cross(ww)), hh.dot(ww))
        rotate(f'upperarm_{s}', Quaternion(a, ang * 0.5)); rotate(f'lowerarm_{s}', Quaternion((J['hand' + n] - J['forearm' + n]).normalized(), ang * 0.5))
        # the hand: wrist to the middle knuckle along the game's, then the knuckle line forward
        mid = G2B((0, -0.104, 0.0105))
        aim(f'hand_{s}', mid, lambda: head(f'middle_01_{s}') - head(f'hand_{s}'))
        roll(f'hand_{s}', mid, knuckles, want_k)
        for i, f in enumerate(('index', 'middle', 'ring', 'pinky', 'thumb')):
            d = finger_dir(i); dg = G2B((-d[0] * sgn, d[1], d[2]))
            for k in range(3): aim(f'{f}_0{k + 1}_{s}', dg)
        aim(f'ball_{s}', G2B((0, -0.02, 1)))
    bpy.ops.object.mode_set(mode='OBJECT')
    # how far each joint of the posed rig is from the game's
    rep = {}
    for mb, gb in MAP.items():
        if mb == 'Root' or gb not in J: continue
        d = head(mb) - J[gb]; rep[gb] = [round(x, 3) for x in B2G(d)]
    return rep

# ---- freezing a posed mesh with its weights on the game bones ---------------------------------------------------------
def bake_mesh(obj, name):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(obj.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    me.transform(obj.matrix_world); me.name = name
    names = [g.name for g in obj.vertex_groups]
    n = len(me.vertices); W = np.zeros((n, len(names)), np.float32)
    for v in me.vertices:
        for g in v.groups:
            if g.group < len(names): W[v.index, g.group] = g.weight
    return me, names, W

def positions(obj):
    dg = bpy.context.evaluated_depsgraph_get(); ev = obj.evaluated_get(dg); me = ev.to_mesh()
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); ev.to_mesh_clear()
    M = np.array(obj.matrix_world, np.float32); co = co.reshape(-1, 3)
    return co @ M[:3, :3].T + M[:3, 3]

def game_weights(names, W, co_b, J):
    """W over the game_engine groups -> (n, 4) indices into GAME and weights. co_b: positions (Blender space)."""
    GAME = [b[0] for b in game_bones()]; gi = {b: i for i, b in enumerate(GAME)}
    n = W.shape[0]; G = np.zeros((n, len(GAME)), np.float32)
    for j, nm in enumerate(names):
        if nm in MAP: G[:, gi[MAP[nm]]] += W[:, j]
    # the torso: its summed weight shared out again by height between the game's own spine joints
    t = sum(G[:, gi[b]] for b in TORSO); y = co_b[:, 2]
    hj = [J[b].z for b in TORSO] + [J['neck'].z]
    share = np.zeros((n, 4), np.float32)
    # blend zones round each joint above the hips (6 cm wide)
    edges = [hj[1], hj[2], hj[3]]
    up = [smooth(e - 0.04, e + 0.04, y) for e in edges]
    share[:, 0] = 1 - up[0]; share[:, 1] = up[0] - up[1]; share[:, 2] = up[1] - up[2]; share[:, 3] = up[2]
    share = np.clip(share, 0, 1)
    for k, b in enumerate(TORSO): G[:, gi[b]] = t * share[:, k]
    idx = np.argsort(-G, axis=1)[:, :4]; w = np.take_along_axis(G, idx, 1)
    s = w.sum(1, keepdims=True); w = np.where(s > 0, w / np.maximum(s, 1e-9), 0); w[s[:, 0] <= 0, 0] = 1; idx[s[:, 0] <= 0, 0] = gi['hips']
    return GAME, idx, w

def make_object(me, nm, GAME, idx, w):
    ob = bpy.data.objects.new(nm, me); bpy.context.scene.collection.objects.link(ob)
    ob.vertex_groups.clear()
    vgs = [ob.vertex_groups.new(name=b) for b in GAME]
    for v in range(len(me.vertices)):
        for k in range(4):
            if w[v, k] > 1e-4: vgs[idx[v, k]].add([v], float(w[v, k]), 'REPLACE')
    return ob

def delete_faces(me, pred):
    bm_ = bmesh.new(); bm_.from_mesh(me); uv = bm_.loops.layers.uv.active
    kill = [f for f in bm_.faces if pred(f, uv)]
    bmesh.ops.delete(bm_, geom=kill, context='FACES'); bm_.to_mesh(me); bm_.free(); return len(kill)

def tris(ob): return sum(len(p.vertices) - 2 for p in ob.data.polygons)

def build():
    bm = make_human()
    blink = [TargetService.load_target(bm, os.path.join(LocationService.get_mpfb_data('targets'), 'expression', 'units', 'asian', f'eye-{s}-closure.target.gz'), weight=0.0, name='blink_' + s) for s in ('left', 'right')]
    rig = HumanService.add_builtin_rig(bm, 'game_engine')
    parts = dress(bm)
    # the soles of the shoes on the ground
    zmin = positions(parts['shoes'])[:, 2].min(); rig.location.z -= zmin; bpy.context.view_layer.update()
    J = {b[0]: G2B(b[2:]) for b in game_bones()}
    report = {'mpfb_origin_above_soles_m': round(float(-zmin), 4)}
    report['joint_gap_m'] = pose_to_game(rig, J)
    # frozen meshes: the blink once with the lids open, once closed (the lashes refitted to the closed lids)
    def lids(v):
        for k in blink: k.value = v
        ClothesService.fit_clothes_to_human(parts['eyelashes'], bm, set_parent=False); bpy.context.view_layer.update()
    lids(1.0); closed = {'body': positions(bm), 'lashes': positions(parts['eyelashes'])}
    lids(0.0)
    src = {'body': bm, 'eyes': parts['eyes'], 'brows': parts['eyebrows'], 'lashes': parts['eyelashes'], 'hair': parts['hair'], 'shoes': parts['shoes']}
    if 'suit' in parts:
        src['cloth'] = parts['suit']
    baked = {}
    for part, ob in src.items():
        me, names, W = bake_mesh(ob, f'{KEY}_{part}')
        co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        baked[part] = (me, names, W, co)
    # a clean scene with the game's skeleton
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    arm = bpy.data.armatures.new('rig'); ro = bpy.data.objects.new('rig', arm); bpy.context.scene.collection.objects.link(ro)
    bpy.context.view_layer.objects.active = ro; bpy.ops.object.mode_set(mode='EDIT')
    eb = {}
    for name, parent, x, y, z in game_bones():
        b = arm.edit_bones.new(name); b.head = G2B((x, y, z)); b.tail = b.head + Vector((0, 0, 0.03)); eb[name] = b
        if parent: b.parent = eb[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    objs = {}
    for part, (me, names, W, co) in baked.items():
        GAME, idx, w = game_weights(names, W, co, J)
        objs[part] = make_object(me, f'{KEY}_{part}', GAME, idx, w)
    # only the upper lashes: the lower ones read as spikes under the eyes at this size
    ec = np.array([v.co for v in objs['eyes'].data.vertices])[:, 2].mean()
    lm = objs['lashes'].data; at = lm.attributes.new('orig', 'INT', 'POINT'); at.data.foreach_set('value', np.arange(len(lm.vertices), dtype=np.int32))
    report['lower_lash_faces_removed'] = delete_faces(objs['lashes'].data, lambda f, uv: f.calc_center_median().z < ec - 0.002)
    bm_ = bmesh.new(); bm_.from_mesh(objs['lashes'].data); bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context='VERTS'); bm_.to_mesh(objs['lashes'].data); bm_.free()
    orig = np.empty(len(lm.vertices), np.int32); lm.attributes['orig'].data.foreach_get('value', orig); lm.attributes.remove(lm.attributes['orig'])
    closed['lashes'] = closed['lashes'][orig]
    # the eyes' cornea shell (its UVs on the blue patch of the eye texture) would hide the iris under the opaque eye
    report['eye_cornea_faces_removed'] = delete_faces(objs['eyes'].data, lambda f, uv: all(l[uv].uv.x > 0.8 and l[uv].uv.y < 0.2 for l in f.loops))
    bm_ = bmesh.new(); bm_.from_mesh(objs['eyes'].data); bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context='VERTS'); bm_.to_mesh(objs['eyes'].data); bm_.free()
    return bm, ro, objs, closed, report
