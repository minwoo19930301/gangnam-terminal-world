"""Build the three editable hanging directories, with their two printed faces packed."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import sys

import bpy

here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(here.parents[2] / 'tools'))
import blender_shop_mesh as m

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = 'METRIC'
width, height = 2.26, .665
bottom = 2.07
atlas_height = 868


def set_swatch(obj, swatch):
    uv = obj.data.uv_layers.new(name='안내판 인쇄')
    for loop in uv.data:
        loop.uv = ((swatch + .5) / 4, 24 / atlas_height)
    return obj


def printed_face(front):
    # Looking at the reverse face reverses the physical X axis.
    d = .022 if front else -.022
    sign = 1 if front else -1
    top = bottom + height
    verts = [(sign*x, -d, z) for x, z in [
        (-width/2,bottom), (width/2,bottom), (width/2,top), (-width/2,top)]]
    mesh = bpy.data.meshes.new('인쇄면')
    mesh.from_pydata(verts, [], [(0,1,2,3)])
    mesh.update()
    obj = bpy.data.objects.new('고투몰을 보는 면' if front else '경부선을 보는 면', mesh)
    m.group.objects.link(obj)
    mesh.materials.append(m.palette['print'])
    uv = mesh.uv_layers.new(name='안내판 인쇄')
    start = 0 if front else 410
    lo, hi = 1-(start+409.5)/atlas_height, 1-(start+.5)/atlas_height
    for loop, point in zip(uv.data, [(0,lo),(1,lo),(1,hi),(0,hi)]):
        loop.uv = point


with TemporaryDirectory() as temp:
    subprocess.run(['node', str(here/'print.mjs'), temp], check=True)
    for gate in (1, 2, 3):
        group = bpy.data.collections.new(f'DaisoGate{gate}Directory')
        bpy.context.scene.collection.children.link(group)
        offset = (gate-2)*2.7
        group['preview_origin'] = (offset, 0, 0)
        m.group = group
        atlas_path = Path(temp) / f'gate-{gate}.webp'
        subprocess.run(['cwebp','-quiet','-lossless','-m','6',str(atlas_path.with_suffix('.png')),
                        '-o',str(atlas_path)], check=True)
        atlas = bpy.data.images.load(str(atlas_path))
        atlas.name = f'GATE {gate} · 매장 안내 양면'
        atlas.pack()
        atlas.filepath = f'//gate-{gate}.webp'
        mat = bpy.data.materials.new(f'GATE {gate} · 인쇄와 틀')
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value = .78
        tex = mat.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image = atlas
        tex.extension = 'EXTEND'
        mat.node_tree.links.new(tex.outputs['Color'], shader.inputs['Base Color'])
        m.palette['print'] = mat

        def block(name,x,d,z,w,depth,h,swatch):
            return set_swatch(m.block(name,x,d,z,w,depth,h,'print'),swatch)

        block('알루미늄 심재',0,0,bottom,width,.042,height,3)
        printed_face(True)
        printed_face(False)
        for z in (bottom-.027, bottom+height):
            block('적색 압출 테',0,0,z,width+.007,.055,.027,0)
        for x in (-.89,.89):
            block('천장 고정판',x,0,2.981,.103,.08,.015,1)
            set_swatch(m.rod('금속 매달림 봉',[(x,0,2.787),(x,0,2.984)],.009,'print',8),1)
            block('상부 물림쇠',x,0,bottom+height+.026,.052,.047,.031,2)
        for obj in group.objects:
            obj.location.x += offset

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.type = 'SOLID'
            space.shading.color_type = 'TEXTURE'
            space.region_3d.view_location = (0,0,2.48)
            space.region_3d.view_distance = 7.8
            from mathutils import Euler
            from math import radians
            space.region_3d.view_rotation = Euler((radians(87),0,0)).to_quaternion()
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'directory.blend'), compress=True)
