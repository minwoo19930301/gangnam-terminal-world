"""Run Blender in background with -P build.py to rebuild the native product studio and GLBs."""
from pathlib import Path
import sys
import subprocess
import bpy
from mathutils import Vector

here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(here))
import geometry
import food, retail, home, menu_specialties, shop_specialties, textiles_jewelry, department_specialties, florists, newcore_specialties, arcade_apparel, arcade_fashion, rice_swim, kitchen_shop


def export_collection(collection, key):
    # The source keeps its individual editable pieces. Consolidate into one runtime mesh,
    # sharing PBR materials between pieces and preserving the smoothed surface normals.
    graph=bpy.context.evaluated_depsgraph_get()
    points,faces,indices,smooth=[],[],[],[]
    materials=[]
    for ob in sorted(collection.objects,key=lambda o:o.name):
        evaluated=ob.evaluated_get(graph)
        mesh=evaluated.to_mesh()
        first=len(points)
        points.extend(evaluated.matrix_world @ v.co for v in mesh.vertices)
        for p in mesh.polygons:
            mat=mesh.materials[p.material_index]
            if mat not in materials: materials.append(mat)
            faces.append(tuple(first+i for i in p.vertices))
            indices.append(materials.index(mat))
            smooth.append(p.use_smooth)
        evaluated.to_mesh_clear()
    low=Vector(tuple(min(v[i] for v in points) for i in range(3)))
    high=Vector(tuple(max(v[i] for v in points) for i in range(3)))
    origin=Vector(((low.x+high.x)/2,(low.y+high.y)/2,low.z))
    mesh=bpy.data.meshes.new(key)
    mesh.from_pydata([tuple(v-origin) for v in points],[],faces)
    for mat in materials:mesh.materials.append(mat)
    mesh.polygons.foreach_set('material_index',indices)
    mesh.polygons.foreach_set('use_smooth',smooth)
    mesh.update()
    item=bpy.data.objects.new(key,mesh)
    bpy.context.scene.collection.objects.link(item)
    bpy.ops.object.select_all(action='DESELECT')
    item.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(here/(key+'.glb')),use_selection=True,export_format='GLB',
                              export_materials='EXPORT',export_yup=True,export_texcoords=False,export_animations=False)
    bpy.data.objects.remove(item,do_unlink=True)
    bpy.data.meshes.remove(mesh)
    return origin,high-low


def build(products=None, filename='products.blend'):
    products = geometry.models if products is None else products
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.name='터미널 쇼핑 · 상품 견본'
    scene.unit_settings.system='METRIC'
    geometry.initialize()
    for i,(key,draw) in enumerate(products.items()):
        collection=bpy.data.collections.new(key)
        scene.collection.children.link(collection)
        geometry.group(collection)
        draw()
        bpy.context.view_layer.update()
        origin,extents=export_collection(collection,key)
        target=Vector((i%8*2.15,i//8*1.8,0))
        for ob in collection.objects:
            ob.location+=target-origin
        collection['preview_origin']=list(target)
        collection['size_m']=list(extents)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.shading.color_type='MATERIAL'
                space.region_3d.view_distance=15
                space.region_3d.view_location=(6.9,5.8,.15)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(here/filename),compress=True)
    optimizer=here.parents[2] / 'tools' / 'optimize_model.mjs'
    for key in products:
        glb=here/(key+'.glb')
        subprocess.run(['node', str(optimizer), str(glb), str(glb)], check=True)


if __name__=='__main__':
    build()
