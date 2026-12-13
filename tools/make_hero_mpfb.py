# The player character, built with MPFB 2.0.18 (MakeHuman for Blender) from the MakeHuman CC0 system assets.
#
# Licence note: this script imports MPFB's modules (GPL-3.0-or-later) inside Blender; MPFB itself is not in this
# repository. What it writes (assets/characters/minjun/) is made only from MakeHuman's CC0 data (base mesh, targets,
# rig weights, system assets): see assets/characters/minjun/CREDITS.md.
#
#   blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage face  --out <dir>   (preview renders)
#   blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage build --out assets/characters/minjun
#
# Needs MPFB installed as a Blender extension in the user repository (bl_ext.user_default.mpfb) and the CC0 asset pack
# (makehuman_system_assets_cc0.zip) loaded into MPFB's user data folder. See tools/HERO.md for the steps.
#
# What it does (stage build):
#  1. a man of 175 cm: MPFB macros (male, 29 years, average build, Asian 100 %) and small face targets (FACE)
#  2. the CC0 assets: skin young_asian_male, eyes high-poly (brown), eyebrows eyebrow010, eyelashes, hair short02,
#     clothes male_casualsuit05 and shoes05; the body under the clothes is deleted by the clothes' delete groups
#  3. MPFB's game_engine rig, posed into the rest pose of js/character/rig.js (arms hanging, palms to the thighs, thumbs
#     forward, legs straight), and every mesh frozen in that pose
#  4. the weights of the game_engine bones renamed to the bones of js/character/rig.js; the torso's weight shared out
#     again over hips/spine1-3 by height round the rig's own joints
#  5. a blink morph from MPFB's asian eye-closure expression units (the lashes refitted with the lids closed)
#  6. a vertex colour on the skin (the scalp under the hair and the line where the lips meet darkened), three levels of
#     detail (Decimate), the textures recoloured and packed small, one .glb and hero.json
import bpy, bmesh, sys, os, json, math, subprocess
import numpy as np
from mathutils import Vector, Matrix, Quaternion

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d=None):
    return ARGS[ARGS.index('--' + k) + 1] if '--' + k in ARGS else d
STAGE = arg('stage', 'face')
OUT = os.path.abspath(arg('out', '.'))
KEY = arg('key', 'minjun')
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
os.makedirs(OUT, exist_ok=True)

bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.assetservice import AssetService
from bl_ext.user_default.mpfb.services.clothesservice import ClothesService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.entities.objectproperties import HumanObjectProperties

# ---- the man ----------------------------------------------------------------------------------------------------------
HEIGHT_M = 1.75
MACRO = {"gender": 1.0, "age": 0.5 + (29 - 25) / (90 - 25) * 0.5, "muscle": 0.6, "weight": 0.42, "proportions": 0.6,
         "height": 0.5, "cupsize": 0.5, "firmness": 0.5, "race": {"asian": 1.0, "caucasian": 0.0, "african": 0.0}}
# face targets (MakeHuman modifier targets, symmetric pairs as l-/r-): small values on top of the Asian macro
FACE = json.loads(arg('face')) if arg('face') else {   # (--face '{}' renders the macros alone)
    # a broad, soft-jawed face: the cheekbones out, the cheeks a little lean, a short chin that is not pointed
    'head-fat-decr': 0.36, 'head-round': 0.16,
    'l-cheek-bones-incr': 0.20, 'r-cheek-bones-incr': 0.20, 'l-cheek-volume-decr': 0.24, 'r-cheek-volume-decr': 0.24,
    'chin-width-incr': 0.44, 'chin-height-decr': 0.18, 'chin-prominent-incr': 0.1,
    'chin-jaw-drop-incr': 0.12,
    # a low, soft bridge and a rounder tip that does not turn up
    'nose-scale-depth-decr': 0.12, 'nose-hump-decr': 0.15, 'nose-point-width-incr': 0.08, 'nose-point-down': 0.11,
    # the Asian macro's full lips thinned and set back, the corners a touch up; thinned lips part, so their middles are
    # brought together again (a closed, neutral mouth)
    'mouth-upperlip-volume-decr': 0.7, 'mouth-lowerlip-volume-decr': 0.8, 'mouth-scale-horiz-incr': 0.34, 'mouth-lowerlip-height-decr': 0.3, 'mouth-upperlip-height-decr': 0.2, 'mouth-scale-vert-decr': 0.29,
    'mouth-scale-depth-decr': 0.5, 'mouth-trans-backward': 0.25, 'mouth-upperlip-middle-down': 0.35, 'mouth-lowerlip-middle-up': 0.35, 'mouth-cupidsbow-incr': 0.3, 'mouth-angles-up': 0.2,
    # Relaxed lids with a small difference in height between the two sides.
    'l-eye-eyefold-down': 0.14, 'r-eye-eyefold-down': 0.14, 'l-eye-height2-incr': 0.10, 'r-eye-height2-incr': 0.05,
    'l-eye-bag-incr': 0.12, 'r-eye-bag-incr': 0.12,
    'neck-double-decr': 0.4, 'measure-neck-circ-decr': 0.45,
}
ASSETS = {
    'skin': ('skins', 'young_asian_male/young_asian_male.mhmat'),
    'eyes': ('eyes', 'high-poly/high-poly.mhclo'),
    'eyebrows': ('eyebrows', 'eyebrow010/eyebrow010.mhclo'),
    'eyelashes': ('eyelashes', 'eyelashes01/eyelashes01.mhclo'),
    'hair': ('hair', 'short02/short02.mhclo'),
    'suit': ('clothes', 'male_casualsuit05/male_casualsuit05.mhclo'),
    'shoes': ('clothes', 'shoes05/shoes05.mhclo'),
}
if arg('eyebrows'): ASSETS['eyebrows'] = ('eyebrows', arg('eyebrows'))
if arg('hair'): ASSETS['hair'] = ('hair', arg('hair'))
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

def drop_to_ground(objs, bm):
    dg = bpy.context.evaluated_depsgraph_get(); me = bm.evaluated_get(dg).to_mesh()
    co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); zmin = co.reshape(-1, 3)[:, 2].min()
    bm.evaluated_get(dg).to_mesh_clear()
    return zmin

def dress(bm, rig=None):
    HumanService.set_character_skin(asset('skin'), bm, skin_type='MAKESKIN')
    parts = {}
    for kind, atype in (('eyes', 'Eyes'), ('eyebrows', 'Eyebrows'), ('eyelashes', 'Eyelashes'), ('hair', 'Hair'), ('suit', 'Clothes'), ('shoes', 'Clothes')):
        parts[kind] = HumanService.add_mhclo_asset(asset(kind), bm, asset_type=atype, subdiv_levels=0, material_type='MAKESKIN')
    return parts

# ---- textures ---------------------------------------------------------------------------------------------------------
# Every texture is read from the CC0 asset, recoloured with numpy and written small. Images keep the asset's own
# orientation (the glTF exporter flips the UVs, three.js reads them with flipY off).
def tex_path(kind, name):
    return os.path.join(os.path.dirname(asset(kind)), name)

def load_px(path, size=None):
    im = bpy.data.images.load(path, check_existing=False)
    if size and tuple(im.size) != (size, size): im.scale(size, size)
    w, h = im.size; a = np.array(im.pixels[:], np.float32).reshape(h, w, 4)
    bpy.data.images.remove(im)
    return a

def save_px(a, path, fmt='JPEG', quality=88):
    h, w = a.shape[:2]
    im = bpy.data.images.new(os.path.basename(path), w, h, alpha=fmt == 'PNG')
    im.pixels = np.clip(a, 0, 1).ravel(); im.filepath_raw = path
    im.file_format = fmt
    im.save(filepath=path, quality=quality)   # (no view transform: the pixels are written as they are)
    bpy.data.images.remove(im)
    return path

LUM = np.array([0.2126, 0.7152, 0.0722], np.float32)
def lum(a): return a[..., :3] @ LUM
def smooth(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def make_textures(d):
    os.makedirs(d, exist_ok=True); T = {}
    # skin: the CC0 young asian male skin, kept as it is (light, warm); 2048 for the face
    a = load_px(tex_path('skin', 'young_lightskinned_male_diffuse3.png'))
    # the painted lips are a strong pink that reads as swollen lips in the game's light: they are turned to a muted
    # rose brown a little darker than the skin (not to the skin's own colour: the mouth then has no edge)
    c = a[..., :3]; red = c[..., 0] - c[..., 1]; base = np.median(red[lum(a) > 0.3])
    # (only round the mouth: the texture's lips sit at row 990, column 1852 of the 2048 image, rows counted from the
    # bottom; the same redness elsewhere is the skin's own blotches, which this would darken into freckles)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]] * (2048 / a.shape[0])
    near = 1 - smooth(0.8, 1.15, np.hypot((yy - 990) / 62, (xx - 1852) / 58))
    k = (smooth(base + 0.04, base + 0.14, red) * near)[..., None] * 0.6
    skin = np.median(c[(lum(a) > 0.3) & (near > 0.5) & (red < base + 0.02)], 0)   # (the skin round the mouth)
    mix = c * (1 - k) + (skin * np.array([0.9, 0.7, 0.64]) * np.clip(lum(a) / max(lum(skin[None])[0], 1e-3), 0.7, 1.2)[..., None]) * k
    a[..., :3] = mix
    # the mouth's inside (gums, tongue and cheeks inside: the strong red islands of the texture away from the lips) a dark
    # red brown, so the line where the lips part reads as shade, not as a pink strip
    # (not on the head's own island, right of column 1300 and above row 330: the ears' bowls are as red there)
    inside = (smooth(base + 0.1, base + 0.16, red) * (1 - near) * ~((xx > 1300) & (yy > 330)))[..., None]
    a[..., :3] = a[..., :3] * (1 - inside) + np.array([0.11, 0.05, 0.045]) * inside
    T['body_albedo'] = save_px(a, os.path.join(d, f'{KEY}_skin.jpg'), quality=86)
    # a fine normal map from the albedo's own small detail (pores, creases): the high-pass of its luminance as a height
    # (the CC0 skin has no normal map; without one the skin reads as plastic)
    L = lum(a); blur = L.copy()
    for _ in range(4): blur = (blur + np.roll(blur, 2, 0) + np.roll(blur, -2, 0) + np.roll(blur, 2, 1) + np.roll(blur, -2, 1)) / 5
    hgt = np.clip(L - blur, -0.08, 0.08) * 6.0
    gx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)) / 2; gy = (np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0)) / 2
    nz = np.ones_like(gx); nn = np.sqrt(gx * gx + gy * gy + nz * nz)
    nm = np.stack([0.5 - 0.5 * gx / nn, 0.5 - 0.5 * gy / nn, 0.5 + 0.5 * nz / nn, np.ones_like(gx)], -1)
    T['body_normal'] = save_px(nm[::2, ::2].copy(), os.path.join(d, f'{KEY}_skin_normal.jpg'), quality=88)
    # hair cards: black, the strands' light and dark kept (relative to the mean), alpha kept
    a = load_px(tex_path('hair', 'short02_diffuse.png'), 1024)
    m = a[..., 3] > 0.5; L = lum(a); mean = L[m].mean() if m.any() else 0.3
    rel = np.clip(L / mean, 0, 3)[..., None]
    a[..., :3] = np.array([0.072, 0.060, 0.053]) * (0.45 + 0.75 * rel)   # (near the crowd's darkest black, #1b1613, with the strands' light kept)
    a[..., 3] = smooth(0.2, 0.62, a[..., 3])   # (a narrower soft edge: less of the hashed stipple at the hairline)
    T['hair'] = save_px(a, os.path.join(d, f'{KEY}_hair.png'), 'PNG')
    for kind, fn, name, base in (('eyebrows', None, 'brows', (0.11, 0.09, 0.075)), ('eyelashes', None, 'lashes', (0.03, 0.025, 0.022))):
        src = [f for f in os.listdir(os.path.dirname(asset(kind))) if f.endswith('.png')][0]
        a = load_px(tex_path(kind, src), 256 if kind == 'eyelashes' else 512)
        m = a[..., 3] > 0.3; L = lum(a); mean = L[m].mean() if m.any() else 0.2
        a[..., :3] = np.array(base) * (0.6 + 0.6 * np.clip(L / mean, 0, 2.5))[..., None]
        # (the game draws them with a plain alpha test: the strokes' soft alpha made solid, the gaps kept)
        al = a[..., 3]
        if kind == 'eyebrows':   # thin strokes: spread a texel so the brow reads as hair, not a pencil line
            for _ in range(1):
                al = np.maximum.reduce([al, np.roll(al, 1, 0), np.roll(al, -1, 0), np.roll(al, 1, 1), np.roll(al, -1, 1)]) * 0.97
            al = smooth(0.02, 0.5, al)   # (soft: drawn with alpha to coverage, the strokes' edges stay feathered)
        else:
            al = smooth(0.15, 0.6, al)
        a[..., 3] = al
        T[name] = save_px(a, os.path.join(d, f'{KEY}_{name}.png'), 'PNG')
    # eyes: the brown eye with its iris made a neutral dark brown (the asset's is a red brown that read as red-black
    # beads); its light and dark kept, so the pupil and the iris's rays stay; the cornea patch (bottom right) is not used
    a = load_px(os.path.join(os.path.dirname(asset('eyes')), '..', 'materials', 'brown_eye.png'), 512)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sat = a[..., :3].max(-1) - a[..., :3].min(-1)
    iris = smooth(0.12, 0.25, sat) * smooth(0.0, 0.05, r - b)
    dark = lum(a)[..., None] * np.array([0.62, 0.47, 0.34])
    a[..., :3] = a[..., :3] * (1 - iris[..., None]) + dark * iris[..., None]
    # the white of the eye lifted (the asset's is a mid grey): the eyeball sits deep behind the lids and reads as a dark
    # slit under the street lamps otherwise
    Lw = lum(a); white = (1 - smooth(0.05, 0.12, sat)) * smooth(0.3, 0.5, Lw)
    a[..., :3] = a[..., :3] * (1 - white[..., None]) + (np.clip(a[..., :3] / np.maximum(Lw, 1e-3)[..., None], 0, 2) * 0.86 * np.array([1.0, 0.98, 0.95])) * white[..., None]
    T['eye'] = save_px(a, os.path.join(d, f'{KEY}_eye.jpg'), quality=90)
    # clothes (male_casualsuit05): the jacket from grey-green to a dark navy charcoal, the jeans to a dark indigo, the
    # shirt's red stripes to grey; an ORM from the asset's AO (R), roughness (G) and no metal (B)
    a = load_px(tex_path('suit', 'male_casualsuit05_diffuse.png'))
    ao = load_px(tex_path('suit', 'male_casualsuit05_ao.png'))[..., 0]
    c = a[..., :3]; L = lum(a); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    jeans = smooth(0.03, 0.09, b - r)
    red = smooth(0.08, 0.18, r - g) * (1 - jeans)
    rest = 1 - np.maximum(jeans, red)
    out = c.copy()
    out = out * (1 - jeans[..., None]) + (np.array([0.20, 0.25, 0.42]) * (L / 0.42)[..., None] * 0.68) * jeans[..., None]
    grey = (L * 0.55)[..., None] * np.array([1.0, 1.0, 1.02])
    out = out * (1 - red[..., None]) + grey * red[..., None]
    jacket = np.array([0.30, 0.33, 0.42]) * np.clip(L / 0.36, 0.5, 1.15)[..., None] * 0.8   # (seams and stitches kept; a mid navy, not near black: it read as nothing on a dark street)
    out = out * (1 - rest[..., None]) + jacket * rest[..., None]
    a[..., :3] = out
    T['cloth_albedo'] = save_px(a, os.path.join(d, f'{KEY}_cloth_albedo.jpg'), quality=86)
    orm = np.ones_like(a); orm[..., 0] = 0.35 + 0.65 * ao; orm[..., 1] = 0.82 + 0.08 * jeans; orm[..., 2] = 0
    T['cloth_orm'] = save_px(orm[::2, ::2].copy(), os.path.join(d, f'{KEY}_cloth_orm.jpg'), quality=85)
    n = load_px(tex_path('suit', 'male_casualsuit05_normal.png'), 1024)
    T['cloth_normal'] = save_px(n, os.path.join(d, f'{KEY}_cloth_normal.jpg'), quality=88)
    # shoes05: white leather trainers (the green accents to light grey)
    a = load_px(tex_path('shoes', 'shoes05_diffuse.png'))
    c = a[..., :3]; L = lum(a); s = c.max(-1) - c.min(-1)
    a[..., :3] = c * (1 - smooth(0.06, 0.2, s)[..., None]) + (L * 1.05)[..., None] * smooth(0.06, 0.2, s)[..., None]
    a[..., :3] = np.clip(a[..., :3] * 1.08, 0, 1)
    T['shoes_albedo'] = save_px(a, os.path.join(d, f'{KEY}_shoes_albedo.jpg'), quality=85)
    orm = np.ones_like(a); orm[..., 1] = 0.6; orm[..., 2] = 0
    T['shoes_orm'] = save_px(orm[::4, ::4].copy(), os.path.join(d, f'{KEY}_shoes_orm.jpg'), quality=85)
    return T

def preview_material(obj, T, img_key, alpha=False, rough=0.6):
    mat = bpy.data.materials.new(obj.name + '_pv'); mat.use_nodes = True
    nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(T[img_key], check_existing=True)
    nt.links.new(tx.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = rough
    if alpha:
        nt.links.new(tx.outputs['Alpha'], bsdf.inputs['Alpha'])
        try: mat.surface_render_method = 'DITHERED'
        except Exception: mat.blend_method = 'HASHED'
    obj.data.materials.clear(); obj.data.materials.append(mat)

# ---- preview renders --------------------------------------------------------------------------------------------------
def look_at(cam, target):
    d = (Vector(target) - cam.location); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def render_previews(bm, parts, prefix):
    sc = bpy.context.scene
    try: sc.render.engine = 'BLENDER_EEVEE'
    except Exception: sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.render.resolution_x, sc.render.resolution_y = 640, 800
    sc.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.6, 0.68, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
    for name, rot, e in (('key', (math.radians(55), 0, math.radians(-35)), 3.2), ('fill', (math.radians(70), 0, math.radians(140)), 1.0)):
        L = bpy.data.lights.new(name, 'SUN'); L.energy = e; o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.rotation_euler = rot
    # the eyes' centre height from the eye mesh
    dg = bpy.context.evaluated_depsgraph_get(); me = parts['eyes'].evaluated_get(dg).to_mesh()
    co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3) @ np.array(parts['eyes'].matrix_world)[:3, :3].T + np.array(parts['eyes'].matrix_world.translation)
    eye = co.mean(0); parts['eyes'].evaluated_get(dg).to_mesh_clear()
    camd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', camd); sc.collection.objects.link(cam); sc.camera = cam
    camd.lens = 85
    views = {'front': (0, -0.75, 0.0), 'three_quarter': (0.5, -0.58, 0.0), 'profile': (0.75, 0.0, 0.0), 'body': None}
    out = []
    for name, off in views.items():
        if off is None:
            cam.location = (0.6, -4.2, 1.0); camd.lens = 50; look_at(cam, (0, 0, 0.9))
        else:
            camd.lens = 85; cam.location = (eye[0] + off[0], eye[1] + off[1], eye[2] + 0.02); look_at(cam, (eye[0], eye[1], eye[2] - 0.03))
        sc.render.filepath = os.path.join(OUT, f'{prefix}_{name}.png'); bpy.ops.render.render(write_still=True); out.append(sc.render.filepath)
    print('RENDERED', out)

if STAGE == 'face':
    bm = make_human()
    print('HEIGHT', height_of(bm), 'height slider', HumanObjectProperties.get_value('height', entity_reference=bm))
    parts = dress(bm)
    T = make_textures(os.path.join(OUT, 'tex'))
    preview_material(bm, T, 'body_albedo', rough=0.55)
    for k, t, al in (('eyes', 'eye', False), ('eyebrows', 'brows', True), ('eyelashes', 'lashes', True), ('hair', 'hair', True), ('suit', 'cloth_albedo', False), ('shoes', 'shoes_albedo', False)):
        preview_material(parts[k], T, t, al, 0.85 if k in ('suit', 'shoes') else 0.45)
    render_previews(bm, parts, arg('prefix', 'face'))

# ---- the game's skeleton (js/character/rig.js and fingers.js, the same numbers) ----------------------------------------
def game_bones():
    side = lambda s, n: [
        ('clav' + n, 'spine3', 0.03 * s, 1.455, -0.01), ('upperarm' + n, 'clav' + n, 0.19 * s, 1.445, -0.02),
        ('forearm' + n, 'upperarm' + n, 0.212 * s, 1.155, -0.025), ('hand' + n, 'forearm' + n, 0.228 * s, 0.895, 0.0),
        ('thigh' + n, 'hips', 0.092 * s, 0.93, 0), ('shin' + n, 'thigh' + n, 0.098 * s, 0.5, 0.004),
        ('foot' + n, 'shin' + n, 0.1 * s, 0.085, -0.012), ('toe' + n, 'foot' + n, 0.104 * s, 0.03, 0.115)]
    B = [('hips', None, 0, 0.98, 0), ('spine1', 'hips', 0, 1.07, -0.008), ('spine2', 'spine1', 0, 1.2, -0.012),
         ('spine3', 'spine2', 0, 1.34, -0.018), ('neck', 'spine3', 0, 1.495, -0.018), ('head', 'neck', 0, 1.585, -0.005)]
    B += side(1, 'L') + side(-1, 'R')
    for s, n in ((1, 'L'), (-1, 'R')):
        org = (0.228 * s, 0.895, 0)
        for i, c in enumerate(finger_chains()):
            for k in range(3):
                p = c['j'][k]; name = finger_name(n, i, k); parent = finger_name(n, i, k - 1) if k else 'hand' + n
                B.append((name, parent, org[0] - p[0] * s, org[1] + p[1], org[2] + p[2]))
    return B

FBASE = [[0.001, -0.1, 0.031], [0, -0.104, 0.0105], [0, -0.1, -0.0095], [0.001, -0.092, -0.028]]
FLEN = [[0.042, 0.026, 0.022], [0.046, 0.029, 0.023], [0.042, 0.027, 0.022], [0.033, 0.02, 0.019]]
FSPREAD = [7, 1, -4, -10]; TBASE = [0.008, -0.03, 0.033]; TLEN = [0.04, 0.032, 0.027]; TDIR = [0.3, -0.5, 0.8]
def finger_dir(i):
    if i == 4: v = np.array(TDIR, float); return v / np.linalg.norm(v)
    a = math.radians(FSPREAD[i]); return np.array([0, -math.cos(a), math.sin(a)])
def finger_chains():
    out = []
    for i in range(5):
        d = finger_dir(i); ln = TLEN if i == 4 else FLEN[i]; p = np.array(TBASE if i == 4 else FBASE[i], float); j = [p.copy()]
        for k in range(3): p = p + d * ln[k]; j.append(p.copy())
        out.append({'j': j, 'd': d})
    return out
def finger_name(n, i, k): return ('t' + n + str(k)) if i == 4 else ('f' + n + str(i) + str(k))

G2B = lambda v: Vector((v[0], -v[2], v[1]))          # game (x left, y up, z forward) -> Blender (x, y back, z up)
B2G = lambda v: (v[0], v[2], -v[1])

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

def decimate(ob, ratio):
    bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('dec', 'DECIMATE'); m.ratio = ratio; m.use_collapse_triangulate = True
    with bpy.context.temp_override(object=ob, active_object=ob):
        bpy.ops.object.modifier_apply(modifier=m.name)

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
    src = {'body': bm, 'eyes': parts['eyes'], 'brows': parts['eyebrows'], 'lashes': parts['eyelashes'], 'hair': parts['hair'], 'cloth': parts['suit'], 'shoes': parts['shoes']}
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

LOD_RATIO = {   # part: (level 1, level 2) of the full mesh's triangles; None leaves the part out of that level
    'body': (0.13, 0.04), 'cloth': (0.40, 0.15), 'shoes': (0.20, 0.065), 'hair': (0.22, 0.08), 'eyes': (0.24, 0.10),
    'brows': (1.0, None), 'lashes': (None, None)}

def tailor_jacket(me):
    # Lowering both arms from MPFB's rest pose folds the back of each sleeve
    # through the yoke. Relax just those folds, keeping the chest pockets,
    # collar, waist and front of the armhole in their fitted positions.
    bm = bmesh.new()
    bm.from_mesh(me)
    seam = [v for v in bm.verts if .138 < abs(v.co.x) < .21
            and v.co.y > .07 and 1.30 < v.co.z < 1.41]
    for _ in range(4):
        bmesh.ops.smooth_vert(bm, verts=seam, factor=.55,
                              use_axis_x=True, use_axis_y=True, use_axis_z=True)
    # Compress the cloth on the inside of the elbow. Displace in the fitted
    # normal direction so the folds turn around the sleeve as the arm swings.
    bm.normal_update()
    for v in bm.verts:
        x,y,z = v.co
        if not .89 < z < 1.48: continue
        arm = min(1., max(0., (abs(x)-.168)/.038))
        t = z + .22*y + .15*abs(x) + .004*math.sin(36*y)
        elbow = math.exp(-((z-1.156)/.086)**2)
        wrist = math.exp(-((z-.992)/.039)**2)
        hem = math.exp(-((z-1.04)/.057)**2)
        fold = arm * (.0042*elbow + .0028*wrist)*math.sin(143*t + 9*x)
        fold += (1.-arm)*.0028*hem*math.sin(116*z + 2*math.sin(x*21)+y*18)
        v.co += v.normal*fold
    bm.to_mesh(me)
    bm.free()
    me.update()

def visibility(me, radius, min_height=0.):
    # Cosine-weighted visibility at the fitted surface, in the rest pose.
    from mathutils.bvhtree import BVHTree
    surface = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    samples = []
    for i in range(48):
        radial = (i + .5) / 48
        angle = math.pi * (3 - math.sqrt(5)) * i
        samples.append(Vector((math.sqrt(radial) * math.cos(angle), math.sqrt(radial) * math.sin(angle), math.sqrt(1 - radial))))
    light = np.ones(len(me.vertices), np.float32)
    for v in me.vertices:
        if v.co.z < min_height: continue
        direction = v.normal.to_track_quat('Z', 'Y')
        start = v.co + .001 * v.normal
        shade = 0
        for ray in samples:
            distance = surface.ray_cast(start, direction @ ray, radius)[3]
            if distance is not None:
                shade += 1 - distance / radius
        light[v.index] -= .76 * shade / len(samples)
    return light

def fabric_light(me):
    # The asset's flat AO texture misses the shadow where the sleeves meet the back.
    light = visibility(me, .07)
    # The two denim islands are on the bottom left of the source atlas.
    # Keep denim indigo while giving the jacket a lighter blue-grey weave.
    uv = me.uv_layers.active.data
    denim = {loop.vertex_index for loop in me.loops
             if uv[loop.index].uv.x < .599 and uv[loop.index].uv.y < .444}
    colors = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for v in me.vertices:
        dye = (.67, .59, .62) if v.index in denim else (.89, 1, .9)
        colors.data[v.index].color = (*[light[v.index] * channel for channel in dye], 1)

def refine_face(objs, closed):
    # Round the silhouette selectively so the new loops cost nothing on the hands,
    # lips and eyelids. Store the blink as a delta when interpolating the skin.
    me = objs['body'].data
    bm = bmesh.new()
    bm.from_mesh(me)
    delta = bm.verts.layers.float_vector.new('lid_delta')
    for v in bm.verts:
        v[delta] = Vector(closed['body'][v.index]) - v.co
    def contour(p):
        return (1.452 < p.z < 1.645 and p.y < .046 and
                (abs(p.x) > .035 or p.z < 1.573 or p.y > -.068))
    edges = [e for e in bm.edges if all(contour(v.co) for v in e.verts)]
    bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, smooth=.76, use_grid_fill=True)
    bm.verts.index_update()
    # Rest expression in metres. Move both poses together so the blink
    # interpolates only the eyelids. Keep the lips ordered at their seam.
    for v in bm.verts:
        x,y,z = v.co
        if y > -.028 or not 1.53 < z < 1.65: continue
        jaw = math.exp(-((z-1.574)/.036)**2 - ((y+.061)/.045)**2)
        v.co.x *= 1. - .043*jaw*min(1.,(-y-.028)/.02)
        if y > -.083 or abs(x) > .038: continue
        front = min(1.,(-y-.083)/.01)
        dz = z - 1.58855 - .00145*(1.-math.exp(-(x/.007)**2))
        seam = math.exp(-(dz/.006)**2 - (x/.017)**4)
        corner = math.exp(-((abs(x)-.019)/.008)**2 - (dz/.009)**2)
        v.co.z += front*(.00175*corner - .00115*math.tanh(dz/.0014)*seam)
        v.co.y -= front*.0007*math.exp(-((dz+.003)/.004)**2 - (x/.014)**2)
    closed['body'] = np.array([v.co + v[delta] for v in bm.verts], np.float32)
    # Curve the straight lower rim in the open pose only. The closed lids meet
    # at the original MPFB target, so no gaps appear during the blink.
    for v in bm.verts:
        x, depth, z = v.co
        if depth > -.08 or abs(z-1.661) > .011: continue
        t = (abs(x)-.0308) / .0105
        rim = math.exp(-((z-1.661)/.0032)**2)
        v.co.z += rim * (.00124 * math.exp(-((abs(t)-.93)/.47)**2) - .00042*math.exp(-t*t))
    bm.verts.layers.float_vector.remove(delta)
    bm.to_mesh(me)
    bm.free()
    me.update()

    # Relax the brow arches and follow the ridges of the forehead. Project
    # each card onto the actual fitted face, with a little space for the hairs.
    from mathutils.bvhtree import BVHTree
    skin = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    for v in objs['brows'].data.vertices:
        p = v.co
        arch = math.exp(-((abs(p.x) - .036) / .016)**2)
        p.z += .0011 - .0038 * arch + .0004 * (1 if p.x > 0 else -1)
        hit = skin.ray_cast(Vector((p.x, -.13, p.z)), Vector((0, 1, 0)))[0]
        if hit is not None: p.y = hit.y - .00115
    objs['brows'].data.update()

def sweep_fringe(x):
    # Off-centre part, with a shorter lock at the right temple.
    return (.003*math.exp(-((x+.020)/.009)**2)
            - .012*math.exp(-((x-.012)/.03)**2)
            - .006*math.exp(-((x+.041)/.014)**2))

def style_hair(me):
    for v in me.vertices:
        x,y,z = v.co
        front = min(1., max(0.,(-y-.03)/.046))
        edge = front*math.exp(-((z-1.716)/.029)**2)
        crown = math.exp(-((z-1.78)/.034)**2 - ((x-.018)/.052)**2)
        wave = math.sin(x*220 + z*98 + y*25)
        v.co.z += edge*sweep_fringe(x) + crown*(.0055+.0014*wave)
        v.co.y -= edge*(.004+.0015*wave)
        v.co.x += .006*crown + .003*edge*math.tanh((x+.019)*150)
    me.update()

def fringe(hair):
    # A few tapered groups of loose hair break up the low edge of the cap.
    # Trace the fitted fringe so every group begins inside a hair card.
    from mathutils.bvhtree import BVHTree
    me = hair.data
    surface = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    bm = bmesh.new()
    bm.from_mesh(me)
    skin = bm.verts.layers.deform.active
    colors = bm.verts.layers.color['Col']
    uv = bm.loops.layers.uv.active
    head = hair.vertex_groups['head'].index
    rng = np.random.default_rng(47)
    # The alpha map leaves a transparent margin at the bottom of each card.
    # Follow its visible edge in the short02 hairstyle (millimetres).
    fringe_x = [-58,-50,-41,-35,-29,-22,-15,-7,2,11,24,33,45,51,58]
    fringe_z = [1702,1706,1710,1719,1717,1720,1722,1722,1718,1714,1711,1707,1710,1703,1701]
    for x in np.linspace(-.058, .058, 63):
        z = np.interp(1000*x, fringe_x, fringe_z) / 1000 + sweep_fringe(x)
        root = surface.ray_cast(Vector((x, -.14, z)), Vector((0, 1, 0)), .08)[0]
        if root is None: continue
        sweep = rng.uniform(.003,.01) * (1 if x > -.019 else -1)
        length = rng.uniform(.004, .011) + .004 * math.exp(-((x+.009)/.007)**2)
        for _ in range(7):
            base = root + Vector((rng.uniform(-.0016,.0016), .003, .010))
            tip = root + Vector((sweep + rng.uniform(-.002,.002), .0002, -length*rng.uniform(.72,1.38)))
            radius = rng.uniform(.00068,.00125)
            value = rng.uniform(.56,1.)
            def point(p):
                v = bm.verts.new(p)
                v[skin][head] = 1.
                v[colors] = (value,value,value,1.)
                return v
            def face(vertices, bottom, top):
                f = bm.faces.new(vertices)
                f.smooth = True
                # The second UV tile encodes width and length for the soft,
                # tapered ends in the hero's material (hero-mat.js).
                coords = [(2., bottom), (1., bottom), (1., top), (2., top)]
                if len(vertices) == 3: coords[2] = (1.5,top)
                for l, t in zip(f.loops, coords): l[uv].uv = t
            prev = None
            for t in (0., .32, .69):
                bend = math.sin(math.pi*t)
                p = base.lerp(tip, t) + Vector((-.43*sweep*bend,-.003*bend,0))
                w = Vector((radius*(1.-.46*t),0.,0.))
                row = (point(p-w), point(p+w))
                if prev: face((prev[1],prev[0],*row), prev_t,t)
                prev = row
                prev_t = t
            face((prev[1],prev[0],point(tip)),prev_t,1.)
    bm.to_mesh(me)
    bm.free()
    me.update()

def export(ro, objs, closed, report, tex):
    sc = bpy.context.scene
    refine_face(objs, closed)
    # A relaxed upper lid follows the same trajectory as the blink, including
    # the lash strip. Apply it before the LODs are made so the gaze stays put.
    for part in ('body','lashes'):
        for v in objs[part].data.vertices:
            v.co = v.co.lerp(Vector(closed[part][v.index]), .135)
    style_hair(objs['hair'].data)
    tailor_jacket(objs['cloth'].data)
    fabric_light(objs['cloth'].data)
    # vertex colours for the hair cards (the hair material multiplies them)
    for part in ('hair', 'brows', 'lashes'):
        me = objs[part].data; ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
        ca.data.foreach_set('color', np.ones(len(me.vertices) * 4, np.float32))
    # the scalp under the hair darkened (a vertex colour the skin material multiplies): the hair cards' alpha-tested
    # strands then lie over dark, not over bare skin, and the hairline reads soft instead of cut out. A skin vertex is
    # scalp when a ray out along its normal meets the hair within 3 cm; the weight is smoothed once over the mesh.
    from mathutils.bvhtree import BVHTree
    hm = objs['hair'].data; bvh = BVHTree.FromPolygons([v.co.copy() for v in hm.vertices], [tuple(p.vertices) for p in hm.polygons])
    me = objs['body'].data; n = len(me.vertices); wgt = np.zeros(n, np.float32)
    top = float(np.array([v.co for v in objs['eyes'].data.vertices])[:, 2].mean())
    for v in me.vertices:
        if v.co.z < top - 0.06: continue
        hit = bvh.ray_cast(v.co + v.normal * 0.0005, v.normal, 0.03)
        if hit[0] is not None:
            # At the swept fringe, let the skin show through the tips.
            fringe_base = 1.718 + sweep_fringe(v.co.x)
            wgt[v.index] = (min(1.,max(.06,(v.co.z-fringe_base+.003)/.012))
                            if v.co.y < -.061 and abs(v.co.x) < .06 else 1.)
    # the mouth's inside (skin faces turned backwards round the lips) dark too: once smoothed, the line where the lips
    # meet is drawn, so the closed mouth does not read as one swollen pad
    # (in the mouth's box near the lips' front, Blender's -y forward: the faces where the closed lips meet, turned up or
    # down, and the mouth behind them, turned back; the lower lip's top caught the light from above as a pale line)
    box = [v for v in me.vertices if abs(v.co.x) < 0.024 and top - 0.095 < v.co.z < top - 0.05]
    yf = min(v.co.y for v in box); box = [v for v in box if v.co.y < yf + 0.015]
    for v in box:
        if (abs(v.normal.z) > 0.7 and v.normal.y > -0.75 and top - 0.085 < v.co.z < top - 0.065) or v.normal.y > 0.3: wgt[v.index] = 1.0
    nb = [[] for _ in range(n)]
    for e in me.edges: a_, b_ = e.vertices; nb[a_].append(b_); nb[b_].append(a_)
    wgt = np.array([(wgt[i] + sum(wgt[j] for j in nb[i])) / (1 + len(nb[i])) for i in range(n)], np.float32)
    scalp = np.array([0.16, 0.15, 0.15], np.float32)
    col = np.ones((n, 4), np.float32); col[:, :3] = 1 - wgt[:, None] * (1 - scalp)
    # The part on the crown opens slightly as the head turns. Darken the
    # underlying roots on the back, fading out before the hairline and ears.
    coords = np.array([v.co for v in me.vertices])
    roots = smooth(.025, .075, coords[:, 1]) * smooth(top - .025, top + .012, coords[:, 2])
    col[:, :3] *= 1 - .93 * roots[:, None]
    # Contact shadows under the jaw, between the lips and around the ears.
    col[:, :3] *= visibility(me, .046, 1.45)[:, None]
    me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT').data.foreach_set('color', col.ravel())
    report['scalp_verts'] = int((wgt > 0.5).sum())
    for ob in objs.values():
        for p in ob.data.polygons: p.use_smooth = True
    # levels of detail
    lods = {0: dict(objs)}
    for li in (1, 2):
        lods[li] = {}
        for part, ob in objs.items():
            r = LOD_RATIO[part][li - 1]
            if r is None: continue
            c = ob.copy(); c.data = ob.data.copy(); c.name = f'{KEY}_{part}_{li}'; c.data.name = c.name; sc.collection.objects.link(c)
            if r < 1: decimate(c, r)
            lods[li][part] = c
    fringe(objs['hair'])  # sub-millimetre tips on the nearest level only
    # the blink on the full skin and lashes
    for part in ('body', 'lashes'):
        ob = objs[part]; ob.shape_key_add(name='Basis'); k = ob.shape_key_add(name='blink')
        k.data.foreach_set('co', closed[part].ravel())
        d = np.abs(closed[part] - np.array([v.co for v in ob.data.vertices])).max(1); report[f'blink_{part}_verts'] = int((d > 1e-4).sum())
    # on the skeleton
    for li, parts in lods.items():
        for ob in parts.values():
            ob.parent = ro; m = ob.modifiers.new('rig', 'ARMATURE'); m.object = ro
    # the eyes: centre and radius of each eyeball (the +x eye first)
    co = np.array([v.co for v in objs['eyes'].data.vertices]); eyes = []
    for sgn in (1, -1):
        e = co[co[:, 0] * sgn > 0]; c = (e.min(0) + e.max(0)) / 2; eyes.append((c, float(np.linalg.norm(e - c, axis=1).mean())))
    glb = os.path.join(OUT, KEY + '.glb')
    bpy.ops.object.select_all(action='DESELECT'); ro.select_set(True)
    for parts in lods.values():
        for ob in parts.values(): ob.select_set(True)
    bpy.context.view_layer.objects.active = ro
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', use_selection=True, export_yup=True, export_apply=False,
        export_materials='NONE', export_texcoords=True, export_normals=True, export_vertex_color='NAME', export_vertex_color_name='Col',
        export_all_vertex_colors=False, export_skins=True, export_influence_nb=4, export_morph=True, export_morph_normal=False,
        export_animations=False, export_def_bones=False)
    info = {
        'lod': [dict({p: tris(o) for p, o in parts.items()}, total=sum(tris(o) for o in parts.values())) for li, parts in sorted(lods.items())],
        'bytes': os.path.getsize(glb),
        'tex': {k: os.path.basename(v) for k, v in tex.items()},
        'eye_r': round((eyes[0][1] + eyes[1][1]) / 2, 5),
        'eyes': [[round(x, 5) for x in B2G(Vector(c))] for c, _ in eyes],
        'built': report,
    }
    with open(os.path.join(OUT, 'hero.json'), 'w') as f: json.dump({KEY: info}, f, indent=1)
    return info

if STAGE == 'tex':
    print('TEX', make_textures(OUT))

if STAGE in ('build', 'mesh'):
    _, ro, objs, closed, report = build()
    if STAGE == 'mesh':
        with open(os.path.join(OUT, 'hero.json')) as manifest:
            tex = json.load(manifest)[KEY]['tex']
    else:
        tex = make_textures(OUT)
    info = export(ro, objs, closed, report, tex)
    print('INFO', json.dumps(info))
