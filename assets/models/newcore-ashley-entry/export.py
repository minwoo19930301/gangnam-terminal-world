"""Join the native entrance and its packed finish plate into one textured draw."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import bpy

here=Path(__file__).resolve().parent
src=bpy.data.collections['NC_AshleyQueensEntrance']
graph=bpy.context.evaluated_depsgraph_get()
vertices=[];faces=[];colors=[];uvs=[]
for obj in sorted(src.all_objects,key=lambda item:item.name):
    if obj.type!='MESH':
        continue
    evaluated=obj.evaluated_get(graph)
    data=evaluated.to_mesh()
    try:
        offset=len(vertices)
        vertices.extend(tuple(evaluated.matrix_world@v.co) for v in data.vertices)
        uv=data.uv_layers.active
        for face in data.polygons:
            faces.append(tuple(offset+k for k in face.vertices))
            colors.append(tuple(data.materials[face.material_index].diffuse_color))
            if uv:
                uvs.extend(tuple(uv.data[k].uv) for k in face.loop_indices)
            else:
                uvs.extend([(.982,.50)]*len(face.vertices))
    finally:
        evaluated.to_mesh_clear()
joined=bpy.data.meshes.new('Surface')
joined.from_pydata(vertices,[],faces)
joined.update()
tint=joined.color_attributes.new(name='COLOR_0',type='BYTE_COLOR',domain='CORNER')
uv=joined.uv_layers.new(name='Finish')
for face,tone in zip(joined.polygons,colors):
    for k in face.loop_indices:
        tint.data[k].color=tone
        uv.data[k].uv=uvs[k]
joined.materials.append(bpy.data.materials['강남점 현관 · 패턴 타일과 접수 안내'])
obj=bpy.data.objects.new('Surface',joined)
bpy.context.scene.collection.objects.link(obj)
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
with TemporaryDirectory() as folder:
    raw=Path(folder)/'entrance.glb'
    bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',use_selection=True,
        export_normals=True,export_texcoords=True,export_materials='EXPORT',
        export_vertex_color='ACTIVE',export_all_vertex_colors=True,
        export_image_format='AUTO',export_yup=True)
    subprocess.run(['node',str(here.parents[2]/'tools'/'optimize_model.mjs'),str(raw),str(here/'entrance.glb')],check=True)
