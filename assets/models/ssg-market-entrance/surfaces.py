"""Bake one finish atlas for the east portal, including its fixed reflected shop view."""
from pathlib import Path
from tempfile import TemporaryDirectory
import math

import bpy
import numpy as np


def bake(objects, material, directory):
    size=512
    yy,xx=np.mgrid[0:size,0:size]/size
    rng=np.random.default_rng(136)
    noise=rng.normal(0,1,(size,size))
    pixels=np.ones((size,size,4),np.float32)
    def fill(region,channels):
        for c,val in enumerate(channels):
            pixels[:,:,c][region]=np.broadcast_to(np.clip(val,0,1),xx.shape)[region]
    # Warm white calcite bands branch through cool black stone; narrow, soft
    # upright highlights represent the light boxes visible on the polished shafts.
    u=xx*2;v=yy
    fault=u*2.55-v*1.6+.105*np.sin(13*v+7*u)+.030*np.sin(35*u+53*v)+.011*np.sin(161*v)
    dist=np.abs(np.sin(np.pi*fault))
    light=np.exp(-dist*52)+.40*np.exp(-dist*12)
    split=np.exp(-30*np.abs(np.sin(np.pi*(fault+.095*np.sin(21*v)+.05*v))))
    stone=.067+.018*np.sin(23*u+10*v)+.008*noise
    reflection=.095*np.maximum(0,np.cos(2*np.pi*(u-.24)))**25
    fill(xx<.5,[stone+reflection+light*c+split*.16 for c in [.62,.59,.56]])
    # Horizontal brush marks and a small pool of downlight behind each gilt glyph.
    u=(xx-.51)/.48; v=yy/.24
    lamps=np.zeros_like(u)
    for cx in [.375,.43,.49,.55,.61,.90]:
        lamps+=np.exp(-((u-cx)/.033)**2-((v-.83)/.55)**2)*.23
    bronze=.41+.026*np.sin(800*yy)+.014*noise+.09*np.sin(np.pi*v)+lamps
    fill((xx>.505)&(yy<.247),[bronze,bronze*.85,bronze*.69])
    # Reuse an image of the project's own produce floor rendered from the soffit.
    image=bpy.data.images.load(str(directory/'soffit-reflection.jpg'))
    image.scale(243,88)
    rgb=np.array(image.pixels[:],dtype=np.float32).reshape(88,243,4)[:,:,:3]
    bpy.data.images.remove(image)
    pixels[141:229,262:505,:3]=.10+.86*rgb
    # Bookmatched black threshold. This region spans the entire opening once.
    u=(xx-.51)*2;v=(yy-.48)/.39
    field=np.abs(np.sin(np.pi*(u*3.3+.34*v+.082*np.sin(u*18+v*10)+.016*np.sin(70*u+v*19))))
    veins=np.exp(-field*48)+.28*np.exp(-field*12)
    base=.07+.034*np.sin(9*u+2*v)+.015*noise+.10*np.maximum(np.cos(18*u)-.7,0)
    fill((xx>.505)&(yy>.475)&(yy<.88),[base+c*veins for c in [.66,.61,.55]])
    atlas=bpy.data.images.new('동측 입구 · 석재·청동·천장 반사',width=size,height=size,alpha=False)
    atlas.pixels.foreach_set(pixels.ravel())
    with TemporaryDirectory() as tmp:
        atlas.filepath_raw=str(Path(tmp)/'portal-finish.jpg')
        atlas.file_format='JPEG';atlas.save();atlas.pack()
    nodes=material.node_tree.nodes;links=material.node_tree.links
    image_node=nodes.new('ShaderNodeTexImage');image_node.image=atlas
    multiply=nodes.new('ShaderNodeMixRGB');multiply.blend_type='MULTIPLY';multiply.inputs[0].default_value=1
    links.new(nodes.get('Color Attribute').outputs[0],multiply.inputs[1])
    links.new(image_node.outputs['Color'],multiply.inputs[2])
    links.new(multiply.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
    for obj in objects:
        mesh=obj.data
        uv=mesh.uv_layers.new(name='Market Finish')
        colors=mesh.color_attributes['COLOR_0']
        shaft='방해석' in obj.name
        if shaft:
            cy=sum(v.co.y for v in mesh.vertices)/len(mesh.vertices)
            cy=2.90 if cy>0 else -2.90
            cx=.227 if sum(v.co.x for v in mesh.vertices)>0 else -.227
        for poly in mesh.polygons:
            mapped=None
            if shaft and max(colors.data[poly.loop_start].color_srgb[:3])<.30:
                def mapped(x,y,z):return (.005+.486*((math.atan2(y-cy,x-cx)/math.tau+.5)%1),.008+.98*(z-.32)/2.73)
            elif '암석 인방' in obj.name and poly.normal.x>.99:
                def mapped(x,y,z):return (.515+.468*(y+3.31)/6.62,.007+.23*(z-3.43)/.42)
            elif '소핏' in obj.name and poly.normal.z<-.9:
                def mapped(x,y,z):return ((263+239*(y+3.15)/6.3)/size,(142+85*(x+.44)/.88)/size)
            elif '검은 대리석 문턱' in obj.name and poly.normal.z>.9:
                def mapped(x,y,z):return (.515+.469*(y+3.25)/6.5,.49+.369*(x+.49)/1.90)
            for idx in poly.loop_indices:
                uv.data[idx].uv=mapped(*mesh.vertices[mesh.loops[idx].vertex_index].co) if mapped else (.99,.98)
                if mapped:colors.data[idx].color_srgb=(.99,.99,.99,1)
            if shaft and mapped:
                us=[uv.data[idx].uv.x for idx in poly.loop_indices]
                if max(us)-min(us)>.35:
                    for idx in poly.loop_indices:
                        if uv.data[idx].uv.x<.10:uv.data[idx].uv.x=.491
