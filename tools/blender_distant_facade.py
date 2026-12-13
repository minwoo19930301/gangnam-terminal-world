"""Bake the shared low-detail, eight-bay apartment frontage.

Blender --background --factory-startup --python tools/blender_distant_facade.py
The front elevation spans eight floors. All dimensions are in bay / storey units.
Keep the glazing aperture in sync with apartment-windows.js for evening lights.
"""
from pathlib import Path
from random import Random
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 16
scene.cycles.max_bounces = 2
scene.cycles.use_denoising = True
scene.render.resolution_x = scene.render.resolution_y = 1024
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 92
scene.render.filepath = str(Path(__file__).resolve().parents[1] / 'assets/re/distant-facade.jpg')
scene.world = bpy.data.worlds.new("Diffuse sky")
scene.world.color = (1.37, 1.45, 1.58)
bpy.ops.object.light_add(type='SUN')
light = bpy.context.object
light.data.energy = 3.6
light.data.angle = .32
light.rotation_euler = Vector((.42, -.8, -.74)).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.camera_add(location=(4, 4, 7))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 8

# One mesh to keep the offline bake quick. Positive Z faces the camera.
vertices, faces, indices, finishes = [], [], [], []


def finish(name, color, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    sockets = mat.node_tree.nodes['Principled BSDF'].inputs
    sockets['Base Color'].default_value = (*color, 1)
    sockets['Roughness'].default_value = roughness
    finishes.append(mat)
    return len(finishes) - 1


def slab(mat, x, y, w, h, back, front):
    start = len(vertices)
    for z in (back, front):
        vertices.extend(((x, y, z), (x+w, y, z), (x+w, y+h, z), (x, y+h, z)))
    for quad in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4),
                 (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        faces.append(tuple(start + i for i in quad))
        indices.append(mat)


# Korean enclosed balconies alternate with narrow utility bays. Cast the
# drip edge, the slab soffit and the guard shadow onto the recessed sash.
concrete = finish('Ivory render', (.70,.682,.636), .8)
stone = finish('Recessed limestone', (.42,.453,.457), .7)
trim = finish('Aluminium reveal', (.51,.544,.568), .38)
rail = finish('Anodised handrail', (.061,.077,.093), .47)
dark = finish('Seal and joints', (.032,.047,.052), .93)
steel = finish('Champagne stile', (.48,.399,.319), .38)
vent = finish('Extractor slots', (.086,.103,.105), .62)
blind = [finish('Linen', tint, .84) for tint in ((.41,.401,.347),(.23,.292,.33),(.33,.34,.33))]
glass = [finish('Low iron glass', tuple(v * t for v in (.063,.111,.161)), .34)
         for t in (.46,.76,.98,1.25,1.54,2.02)]
rng = Random(1729)
slab(dark, -.2, -.2, 8.4, 8.4, -.1, -.01)
for row in range(-1,9):
    y = row
    slab(stone,-.25,y-.095,8.5,.2,0,.095)
    slab(concrete,-.25,y+.008,8.5,.123,.095,.134)
    slab(rail,-.25,y+.127,8.5,.012,.126,.137)
    for col in range(-1,9):
        x = col
        main = col % 4
        slab(concrete,x+.004,y+.136,.992,.068,.01,.11)
        slab(concrete,x+.004,y+.777,.992,.217,0,.109)
        slab(stone,x+.004,y+.19,.053,.59,0,.093)
        slab(stone,x+.942,y+.19,.054,.59,0,.093)
        slab(trim,x+.048,y+.185,.904,.032,.11,.169)
        slab(rail,x+.048,y+.756,.904,.019,.016,.052)
        if main in (0,3):
            slab(steel if main==3 else stone,x-.054,y,.106,1,.14,.193)
            slab(concrete,x-.034,y,.068,1,.19,.202)
        tone = rng.randrange(1,5)
        for pane in range(4):
            edge=x+.06+.22*pane
            slab(glass[tone+rng.choice((-1,0,0,1))],edge,y+.204,.217,.55,0,.011)
            shade = rng.choice(blind)
            if rng.random()<.3:
                drop=rng.uniform(.115,.51)
                slab(shade,edge,y+.756-drop,.21,drop,.012,.016)
                slab(rail,edge,y+.756-drop,.21,.009,.016,.021)
            elif rng.random()<.35:
                for i in range(3):
                    slab(shade,edge+i*.015,y+.225,.011,.53,.012,.016)
            slab(rail,edge-.006,y+.21,.012,.55,.016,.041)
            slab(trim,edge-.004,y+.21,.007,.55,.04,.051)
        slab(trim,x+.056,y+.372,.886,.014,.014,.045)
        if main != 2:
            slab(rail,x+.052,y+.444,.896,.019,.14,.159)
            slab(trim,x+.052,y+.463,.896,.008,.14,.16)
            for i in range(12):
                slab(trim,x+.062+.078*i,y+.219,.007,.225,.139,.147)
        if main == 3:
            slab(trim,x+.072,y+.218,.205,.274,.06,.09)
            for i in range(8):
                slab(vent,x+.085,y+.239+i*.032,.181,.016,.09,.106)
        # A bounded set of casements left slightly open.
        if rng.random()<.36:
            u=x+.062+rng.randrange(4)*.22
            slab(dark,u+.004,y+.395,.064,.348,.029,.044)
            slab(trim,u+.068,y+.395,.014,.35,.023,.06)
        slab(concrete,x+.04,y+.789,.92,.063,.1,.16)
mesh = bpy.data.meshes.new("Balconies")
mesh.from_pydata(vertices, [], faces)
for item in finishes:
    mesh.materials.append(item)
mesh.polygons.foreach_set('material_index', indices)
scene.collection.objects.link(bpy.data.objects.new('Elevation', mesh))
bpy.ops.render.render(write_still=True)
