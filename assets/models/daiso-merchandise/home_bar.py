"""Short-stemmed coloured goblets and wire shelf guard from the branch Home Bar photo."""
from math import cos, sin, tau
from pathlib import Path
import sys

import bpy
from mathutils import Vector

here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(here.parents[2] / 'tools'))
import blender_shop_mesh as mesh


def goblet(name, x, d, base, scale, shades):
    # Sweep one continuous wall around the foot, neck, open rim and inner heel.
    # At the belly, alternating shallow grooves catch the store's strip lights.
    profile = [(0,0),(.043,.001),(.045,.003),(.043,.006),(.026,.009),
               (.011,.016),(.006,.025),(.005,.041),(.009,.047),(.028,.051),
               (.040,.057),(.044,.067),(.045,.132),(.047,.146),(.047,.148),
               (.043,.148),(.042,.144),(.041,.072),(.038,.064),(.028,.059),(0,.057)]
    n = 16
    vertices,faces,indices = [],[],[]
    for j,(radius,height) in enumerate(profile):
        for k in range(n):
            a = tau*k/n
            rib = .0015*(k%2) if j in (10,11,12,17,18) else 0
            r = (radius-rib)*scale
            vertices.append((x+r*cos(a),d+r*sin(a),base+height*scale))
    for j in range(len(profile)-1):
        for k in range(n):
            u=(k+1)%n
            faces.append((j*n+k,j*n+u,(j+1)*n+u,(j+1)*n+k))
            if j in (1,13,14):
                tone=2
            elif j >= 16:
                tone=3
            elif j in (2,9,10,11,12) and k in (3,7,12):
                tone=1
            else:
                tone=0
            indices.append(tone)
    obj=mesh.piece(name,vertices,faces,shades[0])
    for color in shades[1:]:
        obj.data.materials.append(mesh.palette[color])
    for f,i in zip(obj.data.polygons,indices):
        f.material_index=i
    # White shop sticker on the curved outer wall; no invented price or SKU.
    mesh.block('잔 앞면의 종이 라벨',x,d+.046*scale,base+.091*scale,.013,.0017,.026,'paper')
    mesh.block('상품 라벨의 작은 인쇄',x,d+.047*scale,base+.099*scale,.006,.0017,.008,'ink')


def add_goblets():
    root=bpy.data.collections['DaisoKitchenEndcap']
    section=bpy.data.collections.new('홈바 · 색유리 굽잔과 진열 받침')
    root.children.link(section)
    mesh.group=section
    for name in ('steel','paper','ink','wire'):
        mesh.palette[name]=bpy.data.materials[name]
    for code,hexes in [('jade',('226458','4C8D79','8FB5A0','194A46')),
                       ('olive',('88A64F','ADC172','BFCC99','566F39')),
                       ('amber',('A96929','CB944D','E2B977','785022'))]:
        for i,h in enumerate(hexes):
            key=code+str(i)
            mesh.palette[key]=mesh.material(key,h)
    base=1.296
    mesh.block('곡선 홈바 선반의 얇은 앞단',-.17,.202,base-.018,.700,.326,.018,'steel')
    for x in (-.43,.09):
        mesh.rod('등판에 매단 선반 받침',[(x,.039,base-.16),(x,.039,base-.026),
                 (x,.35,base-.026),(x,.039,base-.16)],.0048,'wire',6)
    mesh.rod('굽잔 앞 가느다란 철사 가드',[(-.51,.36,base),(-.51,.36,base+.05),
             (-.505,.36,base+.056),(.166,.36,base+.056),(.172,.36,base+.05),
             (.172,.36,base)],.0028,'wire',8)
    for row,d in enumerate((.207,.313)):
        for i,code in enumerate(('jade','jade','olive','amber','jade')):
            x=-.433+i*.126+(row-1)*.018
            scale=(1.03 if i in (0,1,4) else .92) + .05*(1-row)
            shades=[code+str(j) for j in range(4)]
            goblet('낮은 굽과 열린 입구의 색유리 잔',x,d,base,scale,shades)
    for obj in section.objects:
        obj.location += Vector(root['origin'])
    section['evidence']='https://noopy0402.tistory.com/464 · 홈바용품 사진. 유리잔 색과 굽·라벨 형상 참고. 배치와 수량은 추정.'
