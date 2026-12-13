"""Gangnam Hall 1 entrance from September 2026 branch visitor photographs."""
from math import cos, pi, sin
from pathlib import Path
import bpy
from mathutils import Vector


def build():
    root=bpy.data.collections.new('NC_HallOneStreetEntrance')
    bpy.context.scene.collection.children.link(root)
    root['preview_origin']=[9.,0.,0.]
    root['evidence']='https://aria2890.tistory.com/entry/kimsclub-gangnam-express-bus-terminal'
    paints={}
    def paint(tone):
        if tone not in paints:
            m=bpy.data.materials.new('1관 · '+tone)
            rgb=[int(tone[k:k+2],16)/255 for k in (0,2,4)]
            m.diffuse_color=(*[v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in rgb],1)
            paints[tone]=m
        return paints[tone]
    def mesh(name,vertices,faces,tone):
        data=bpy.data.meshes.new(name);data.from_pydata(vertices,[],faces);data.update()
        obj=bpy.data.objects.new(name,data);root.objects.link(obj);data.materials.append(paint(tone))
        return obj
    def block(name,x,y,z,w,d,h,col):
        v=[(x+a*w/2,y+b*d/2,z+k*h) for k in (0,1) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
        return mesh(name,v,[(0,3,2,1),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],col)
    def text(label,font,w,h,center,d,scale_z,tone,extr=.009,terrain_slope=0):
        curve=bpy.data.curves.new(label,'FONT');curve.body=label;curve.font=font
        curve.align_x='CENTER';curve.align_y='CENTER';curve.resolution_u=4;curve.extrude=extr
        o=bpy.data.objects.new(label,curve);root.objects.link(o);curve.materials.append(paint(tone))
        bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
        bpy.ops.object.convert(target='MESH');o.select_set(False)
        xs=[v.co.x for v in o.data.vertices];ys=[v.co.y for v in o.data.vertices]
        for v in o.data.vertices:
            x=(v.co.x-(max(xs)+min(xs))/2)*w/(max(xs)-min(xs))
            z=(v.co.y-(max(ys)+min(ys))/2)*h/(max(ys)-min(ys))
            v.co=(x+center,d+z*terrain_slope-v.co.z,z+scale_z)
    fontdir=Path('/System/Library/Fonts/Supplemental')
    serif=bpy.data.fonts.load(str(fontdir/'Georgia.ttf'))
    hangul=bpy.data.fonts.load(str(fontdir/'Arial Unicode.ttf'))
    # The right bay in the photo carries a tapered layered keystone and three stone beads.
    radius=3.50;spring=6.14
    arc=[(3.30*cos(pi*i/48),-.362,spring+3.30*sin(pi*i/48)) for i in range(49)]
    mesh('무광 회색 아치 판 · 채양 위',[(0,-.362,spring)]+arc,
         [(0,i+1,i+2) for i in range(48)],'74797D')
    block('중앙 회색 패널의 차양 위쪽 턱',0,-.361,5.94,6.60,.005,.206,'74797D')
    for r,w,d,col in [(3.28,.055,-.369,'555C62'),(3.335,.061,-.378,'8D9295'),
                      (3.396,.024,-.39,'484C50'),(3.51,.046,-.455,'D0C7B5'),
                      (3.58,.037,-.532,'9C9383'),(3.8,.032,-.54,'CEC4B1')]:
        points=[(v*cos(pi*j/42),d,spring+v*sin(pi*j/42)) for j in range(43) for v in (r,r+w)]
        mesh('아치 안쪽 가는 돌림띠',points,[(j*2,j*2+1,j*2+3,j*2+2) for j in range(42)],col)
    for j in range(1,16):
        a=pi*j/16;da=.002
        mesh('아치 종석의 방사형 줄눈',
             [(r*cos(t),-.548,spring+r*sin(t)) for r,t in [(3.56,a-da),(3.94,a-da),(3.94,a+da),(3.56,a+da)]],
             [(0,1,2,3)],'928A7D')
    keystone=[(-.38,10.10),(.38,10.10),(.36,9.83),(.26,9.59),(.16,9.33),(-.18,9.33),(-.38,9.68)]
    v=[(x,y,z) for y in [-.58,-.92] for x,z in keystone];n=len(keystone)
    mesh('중앙 쐐기돌 · 돌출된 받침',v,[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],'CCBEA8')
    for z,w,d,h,col in [(9.96,.84,.47,.10,'B5AA96'),(10.06,.90,.54,.06,'E3D8C5'),(10.12,.96,.60,.05,'B8AC98')]:
        block('종석 머리의 층단',0,-.70,z,w,d,h,col)
    text('1',serif,.72,1.12,0,-.416,8.06,'746646',.065)
    text('1',serif,.72,1.12,0,-.488,8.07,'DDCFA8',.014)
    text('뉴코아1관',hangul,1.37,.30,0,-.456,7.0,'DECEA9',.025)
    block('관명판 위 금속 장식선',0,-.435,7.27,1.63,.13,.055,'9E8E72')
    block('장식선 앞 모서리',0,-.505,7.305,1.63,.024,.023,'E9DDC0')

    # Convex fabric, boxed folded side flaps, sewn panels and a narrow metal hem.
    w,low,high=6.72,2.947,5.99
    def canopy_y(z):return -2.04+(z-low)*1.67/(high-low)
    for i in range(8):
        x0=-w/2+i*w/8;x1=x0+w/8;xc=(x0+x1)/2
        col=['303239','34353A','303136','323338'][i%4]
        vs=[(x,canopy_y(z)-bulge,z) for z in (low,high) for x,bulge in ((x0,0),(xc,.018),(x1,0))]
        mesh('검은 차양의 재단 천',vs,[(0,1,4,3),(1,2,5,4)],col)
        if i:
            mesh('캔버스 박음선',[(x,canopy_y(z)-.012,z) for z,x in [(low,x0-.007),(low,x0+.007),(high,x0+.007),(high,x0-.007)]],[(0,1,2,3)],'424449')
    for side in [-1,1]:
        x=side*w/2
        mesh('접힌 차양 측면',[(x,-2.04,low),(x,-.37,low),(x,-.37,high)],[(0,1,2)],'25272C')
        mesh('경사 금속 모서리',[ (x+off,canopy_y(z)-.014,z) for z,off in [(low,-.024),(low,.024),(high,.024),(high,-.024)]],[(0,1,2,3)],'A8ABB0')
    block('차양 하단 각관',0,-2.043,2.72,w,.10,.235,'26272B')
    block('차양 은회색 밑단',0,-2.102,2.72,w+.05,.035,.045,'C5C5C3')
    incline=1.67/(high-low)
    for word,z,ww,hh in [('NEWCORE',4.78,1.90,.41),('OUTLET',4.36,1.31,.27)]:
        for off,shade in [(.037,'37373A'),(.070,'E1E0D9')]:
            text(word,serif,ww,hh,-.11,canopy_y(z)-off,z,shade,.009,incline)
    # Warm metallic stars visible even when approaching diagonally from Jamwon-ro.
    def star(x,z,r,hollow):
        outer=[(x+sin(i*pi/5)*r*(1 if i%2==0 else .42),z+cos(i*pi/5)*r*(1 if i%2==0 else .42)) for i in range(10)]
        rim=[(xx,canopy_y(zz)-.077,zz) for xx,zz in outer]
        back=[(xx,canopy_y(zz)-.030,zz) for xx,zz in outer]
        mesh('별 장식 옆면',rim+back,[(i,(i+1)%10,10+(i+1)%10,10+i) for i in range(10)],'877152')
        if hollow:
            inner=[(x+(xx-x)*.61,canopy_y(z+(zz-z)*.61)-.078,z+(zz-z)*.61) for xx,zz in outer]
            mesh('별 장식의 열린 테',rim+inner,[(i,(i+1)%10,10+(i+1)%10,10+i) for i in range(10)],'C8AE7F')
        else:
            for i in range(10):
                mesh('별의 접힌 황동 면',[rim[i],rim[(i+1)%10],(x,canopy_y(z)-.116,z)],[(0,1,2)],'CEB887' if i%2 else 'A8916E')
    for args in [(2.04,4.87,.60,True),(1.15,5.57,.19,False),(1.43,4.43,.22,False),(2.70,3.63,.31,False)]:
        star(*args)

    for sign in [-1,1]:
        x=sign*3.49
        for z,ww,depth,hh,col in [(0,1.16,.80,.18,'A59C8D'),(.18,1.12,.76,.46,'D2C6AF'),(.64,1.03,.71,.12,'B5A996'),
                                  (5.68,1.10,.83,.06,'938A78'),(5.74,1.20,.87,.115,'D6CAB5'),(5.855,1.29,.92,.06,'A19580'),(5.915,1.39,.98,.11,'DCD2C0')]:
            block('현관 기둥의 기단과 머리 돌림',x,-.22,z,ww,depth,hh,col)
        for j in range(4):
            z=1.14+j*1.13
            block('기둥 세로 홈과 석재 이음',x,-.653,z,.62,.018,.015,'A99C87')
        x=sign*2.69
        block('고정 측광창의 짙은 프레임',x,-.13,.11,1.17,.16,2.52,'393B3C')
        block('황회색 현관 안쪽 벽감',x,-.225,.22,1.07,.05,2.20,'A79578')
        for xx in [-.43,.43]:
            block('측벽 패널 세로틀',x+xx,-.26,.49,.058,.061,1.60,'C3B297')
        for z in [.49,2.02]:
            block('측벽 패널 가로틀',x,-.26,z,.91,.061,.065,'C3B297')
    block('어두운 현관 천장 마감',0,.13,2.69,4.25,.94,.063,'36383A')
    for sign in [-1,1]:
        block('문 양옆 세로 금속 멈춤턱',sign*1.88,-.132,.045,.064,.15,2.65,'37393B')
        block('알루미늄 모서리 반사면',sign*1.88-.018,-.213,.046,.012,.008,2.63,'979693')
    block('검은 화강석 문턱',0,-.125,.008,4.25,.78,.034,'5F605E')
    for x in [-1.70,-1.04,-.38,.28,.94,1.60]:
        block('문턱의 가는 석재 줄눈',x,-.134,.042,.008,.748,.002,'888983')
    for obj in root.objects:obj.location+=Vector(root['preview_origin'])
    return root

if __name__=='__main__':
    build()
