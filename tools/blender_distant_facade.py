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
scene.cycles.samples = 12
scene.cycles.max_bounces = 2
scene.cycles.use_denoising = True
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 92
scene.render.filepath = str(Path(__file__).resolve().parents[1] / 'assets/re/distant-facade.jpg')
scene.world = bpy.data.worlds.new("Diffuse sky")
scene.world.color = (1.72, 1.8, 1.96)
bpy.ops.object.light_add(type='SUN')
light = bpy.context.object
light.data.energy = 3.15
light.data.angle = .32
light.rotation_euler = Vector((.42, -.8, -.63)).to_track_quat('-Z', 'Y').to_euler()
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


render = finish('Painted concrete', (.79, .77, .72), .91)
band = finish('Pale stone', (.55, .54, .52), .78)
trim = finish('Satin aluminium', (.62, .67, .68), .37)
dark = finish('Shadow joint', (.067, .079, .089), .71)
blind = finish('Drawn shade', (.40, .40, .37), .88)
glass = [finish('Glazing', tuple(v * t for v in (.081, .137, .19)), .25)
         for t in (.44, .66, .88, 1.1, 1.3, 1.65)]
rng = Random(72)
slab(dark, -.2, -.2, 8.4, 8.4, -.1, -.01)
for row in range(8):
    slab(band, -.1, row+.04, 8.2, .048, .035, .108)
    for col in range(8):
        x, y = col, row
        # Slab edges, deep concrete reveals, slender sill and vertical joints.
        slab(render, x+.004, y, .992, .205, 0, .092)
        slab(render, x+.004, y+.775, .992, .225, 0, .092)
        slab(render, x+.004, y+.205, .066, .57, 0, .092)
        slab(render, x+.93, y+.205, .066, .57, 0, .092)
        slab(trim, x+.053, y+.182, .894, .026, .012, .124)
        slab(trim, x+.07, y+.758, .86, .017, .014, .045)
        if col in (2, 6):
            slab(band, x-.048, y, .096, 1, .091, .147)
        tone = rng.randrange(len(glass))
        for pane in range(4):
            edge = x+.06+.22*pane
            sheet = glass[min(len(glass)-1, max(0, tone + rng.choice((-1, 0, 0, 1))))]
            slab(sheet, edge+.008, y+.202, .205, .56, 0, .012)
            if rng.random() < .24:
                drop = rng.uniform(.1, .51)
                slab(blind, edge+.008, y+.76-drop, .205, drop, .013, .014)
            if pane:
                slab(trim, edge-.008, y+.204, .016, .56, 0, .041)
        slab(trim, x+.064, y+.37, .87, .018, .015, .045)
        if col % 3:
            # A fine guard runs in front of alternating enclosed balconies.
            slab(dark, x+.07, y+.431, .86, .012, .091, .103)
            for post in range(8):
                slab(trim, x+.106+.11*post, y+.2, .007, .23, .093, .101)
mesh = bpy.data.meshes.new("Balconies")
mesh.from_pydata(vertices, [], faces)
for item in finishes:
    mesh.materials.append(item)
mesh.polygons.foreach_set('material_index', indices)
scene.collection.objects.link(bpy.data.objects.new('Elevation', mesh))
bpy.ops.render.render(write_still=True)
