"""Build a labeled Blender workshop from the assembled browser meshes; called by build_luxury_workshop.mjs."""
import json
import sys
from pathlib import Path

import bpy
from mathutils import Vector

infile, master, output, *render = sys.argv[sys.argv.index('--') + 1:]
data = json.loads(Path(infile).read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0


def mat(name, rgb, metal=0.0, rough=0.5):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Roughness'].default_value = rough
    return m


STYLES = [
    ('car', '기본 세단', 'Sedan', (.22,.24,.28)),
    ('suv', '기본 SUV', 'SUV', (.15,.18,.23)),
    ('hatch', '5도어 해치백', 'Hatchback', (.47,.36,.20)),
    ('executive', '플래그십 세단', 'Executive', (.037,.072,.115)),
    ('grandSuv', '그랜드 SUV', 'Grand SUV', (.39,.44,.49)),
    ('sportback', '스포츠 패스트백', 'Sportback', (.46,.035,.031)),
    ('cityEv', '도심형 전기차', 'City EV', (.22,.32,.26)),
    ('squareSuv', '박스형 SUV', 'Square SUV', (.14,.16,.115)),
    ('familyMpv', '패밀리 MPV', 'Family MPV', (.57,.55,.50)),
    ('touring', '투어링 왜건', 'Touring wagon', (.06,.13,.21)),
]
COLORS = {
    **{'paint-'+key:mat(name+' · lacquer',rgb,.60,.28) for key, _, name, rgb in STYLES},
    'glass': mat('Smoked neutral safety glass', (.023, .044, .065), .32, .21),
    'trim': mat('Gloss graphite trim', (.019, .022, .024), .3, .28),
    'matte': mat('Satin graphite', (.032, .034, .036), .18, .52),
    'tyre': mat('Tyre tread', (.014, .015, .016), .04, .72),
    'metal': mat('Brushed alloy', (.44, .47, .48), .83, .24),
    'lens': mat('Lamp housing', (.24, .28, .32), .63, .25),
    'plate': mat('Plate blanks · numbers assigned in game', (.68, .68, .63), .24, .3),
    'lamps': mat('LED silver', (.58, .64, .72), .35, .21),
    'rear': mat('Ruby rear optics', (.34, .012, .018), .24, .2),
    'cabin': mat('Cabin warm charcoal', (.12, .082, .052), .02, .6),
}


def object_mesh(name, part, col, material, loc, flip=False):
    raw = part['v']
    vs = [(-raw[i] if flip else raw[i], raw[i+2] if flip else -raw[i+2], raw[i+1])
          for i in range(0, len(raw), 3)]
    triangles = part['t']
    fs = [triangles[i:i+3] for i in range(0, len(triangles), 3)
          if len(set(triangles[i:i+3])) == 3]
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    me.validate()
    me.update()
    o = bpy.data.objects.new(name, me)
    col.objects.link(o)
    o.location = loc
    me.materials.append(material)
    # Keep shade smooth for silhouette, but do not merge the independent material parts.
    for poly in me.polygons:
        poly.use_smooth = True
    return o


def slot(n, key):
    n = n.split(':')[-1]
    if n == 'paint':
        return 'paint-' + key
    if n in ['lamp_tail', 'lamp_brake']:
        return 'rear'
    if n.startswith('lamp'):
        return 'lamps'
    if n.startswith('plate'):
        return 'plate'
    if n in ['interior', 'seat']:
        return 'cabin'
    return n if n in COLORS else 'matte'


scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
design = bpy.data.collections.new('Authoring masters · normalized fascia and section curves (hidden)')
scene.collection.children.link(design)
with bpy.data.libraries.load(master, link=False) as (source, editable):
    editable.objects = source.objects
for obj in editable.objects:
    if obj is not None:
        design.objects.link(obj)
design.hide_render = True
design.hide_viewport = True
workshop = {}
for n,(key, car_name, eng, _) in enumerate(STYLES):
    X,Y = (n % 5 - 2) * 3.40, (n // 5 - .5) * 6.1
    c = bpy.data.collections.new(f'{n+1:02} • {car_name}')
    workshop[key] = (c,Vector((X,Y,0)))
    scene.collection.children.link(c)
    entry = data[key]
    for name, part in entry['parts']:
        object_mesh(key + ' · ' + name, part, c, COLORS[slot(name, key)], (X,Y,0))
    for x, y, z in entry['wheels']:
        for name, part in entry['wheelGeo']:
            object_mesh(key+' · Wheel '+('front ' if z > 0 else 'rear ')+('left' if x > 0 else 'right')+' · '+name,
                        part, c, COLORS['tyre' if name == 'tyre' else 'metal'], (X+x,Y-z,y), x<0)

text = bpy.data.texts.new('ABOUT • 실차 참고 및 내보내기')
text.write('Ten unbranded passenger silhouettes for Gangnam Terminal World (no taxi duplicates).\n'
           'Units metres; +Z up, -Y forward. The ten numbered collections are complete editable assembled vehicles.\n'
           'Artwork: original wheelbase, body proportion and Blender-authored grille inserts;\n'
           'the game loft, assembly and materials adapt GTA-Times-Square (MIT).\n'
           'In browser: tools/model_luxury_coachwork.py regenerates the projected grille meshes and two profile curves.\n'
           'Body dimensions and profiles live in js/cars/specs.js; browser thumbnails are not textures.\n'
           'No manufacturer logos, OEM art, textures, or real registration numbers are included.\n')

show = bpy.data.collections.new('Studio · preview only')
scene.collection.children.link(show)
floor = object_mesh('Photo sweep', {'v':[-200,0,-200,-200,0,200,200,0,200,200,0,-200],'t':[0,1,2,0,2,3]},
                    show, mat('Neutral floor',(.12,.14,.17),.25,.48), (0,0,-.012))


def camera_object(name, arg, ty):
    obj = bpy.data.objects.new(name, arg)
    show.objects.link(obj)
    obj.location = ty
    return obj


camera = camera_object('Studio camera',bpy.data.cameras.new('Studio camera'),(6.2,-19.0,13.7))
camera.rotation_euler = (Vector((0, .1, .65))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type = "ORTHO"
camera.data.ortho_scale = 20.5
scene.camera = camera
for name, loc, focus, watts, size in [
    ('Key softbox', (-4,-5,7), (0,0,0), 1800, 7),
    ('Rim softbox', (3,6,6), (0,0,1), 2100, 6),
    ('Bounce panel', (2,-6,4), (0,0,1), 850, 7),
]:
    light_data = bpy.data.lights.new(name,type='AREA')
    light_data.energy = watts
    light_data.shape = 'DISK'
    light_data.size = size
    light = camera_object(name,light_data,loc)
    light.rotation_euler=(Vector(focus)-light.location).to_track_quat('-Z','Y').to_euler()

scene.world = bpy.data.worlds.new('Studio sky')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.24,.28,.34,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.4
scene.render.engine = 'CYCLES'
scene.cycles.samples = 36
scene.cycles.use_denoising = False
scene.render.resolution_x = 1200
scene.render.resolution_y = 740
scene.render.resolution_percentage = 100
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=output,compress=True)
if render and render[0] == '--contacts':
    folder = Path(render[1])
    folder.mkdir(parents=True,exist_ok=True)
    light_locations = [(o,o.location.copy(),o.rotation_euler.copy()) for o in show.objects if o.type=='LIGHT']
    scene.cycles.samples = 14
    scene.render.resolution_x = 500
    scene.render.resolution_y = 258
    camera.data.ortho_scale = 6.6
    for key, _, _, _ in STYLES:
        c,origin = workshop[key]
        for other, _ in workshop.values():
            other.hide_render = other!=c
        camera.location = origin + Vector((6.3,-5.3,3.35))
        target = origin + Vector((0,0,.81))
        camera.rotation_euler = (target-camera.location).to_track_quat('-Z','Y').to_euler()
        for obj, loc, rot in light_locations:
            obj.location = loc+origin
            obj.rotation_euler = rot
        scene.render.filepath=str(folder/(key+'.png'))
        bpy.ops.render.render(write_still=True)
elif render:
    scene.render.filepath=render[0]
    bpy.ops.render.render(write_still=True)
