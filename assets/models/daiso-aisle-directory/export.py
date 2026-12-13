"""Export each gate's edited collection as one textured mesh without modifying the source."""
from pathlib import Path
import bpy
from mathutils import Vector

here = Path(bpy.data.filepath).resolve().parent
for gate in (1, 2, 3):
    source = bpy.data.collections[f'DaisoGate{gate}Directory']
    origin = Vector(source['preview_origin'])
    bpy.ops.object.select_all(action='DESELECT')
    copies = []
    for obj in source.all_objects:
        if obj.type != 'MESH':
            continue
        copy = obj.copy()
        copy.data = obj.data.copy()
        bpy.context.scene.collection.objects.link(copy)
        copy.parent = None
        copy.matrix_world = obj.matrix_world.copy()
        copy.location -= origin
        copy.select_set(True)
        copies.append(copy)
    bpy.context.view_layer.objects.active = copies[0]
    bpy.ops.object.join()
    merged = bpy.context.object
    merged.name = f'Gate{gate}Directory'
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(filepath=str(here/f'gate-{gate}.glb'),export_format='GLB',
                              use_selection=True,export_yup=True,
                              export_image_format='AUTO')
    bpy.data.objects.remove(merged,do_unlink=True)
