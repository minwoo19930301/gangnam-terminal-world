"""The paired oak-shell seats in Shinsegae's B1 atrium photograph."""
from math import cos, pi, sin
from pathlib import Path
import sys
import bpy

here=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(here.parents[2]/'tools'))
import blender_shop_mesh as m
from blender_display_export import bake_collection

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
for name,hexcolor,metal in [('walnut','805135',0),('veneer','986240',0),('veneer light','9e6b47',0),
    ('end grain','6b442e',0),('metal','ad926e',.44),('plinth','514239',.18),
    ('olive','a7a244',0),('olive piping','b5ac51',0),('rust','9a513d',0),
    ('rust light','a85f49',0),('leather seam','703d31',0)]:
    m.palette[name]=m.material(name,hexcolor,metal)

def collection(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    m.group=c
    return c

def smooth(obj):
    for poly in obj.data.polygons:
        if len(poly.vertices)<=4:poly.use_smooth=True
    return obj

def shell(name, start, end, n, profile, finish):
    pts=[];faces=[]
    for i in range(n+1):
        theta=start+(end-start)*i/n
        pts.extend([(radius*sin(theta),-radius*cos(theta),z) for radius,z in profile])
    steps=len(profile)
    for i in range(n):
        for k in range(steps-1):
            j=i*steps+k
            faces.append((j,j+1,j+1+steps,j+steps))
    faces.extend([tuple(range(steps))[::-1],tuple(n*steps+k for k in range(steps))])
    return smooth(m.piece(name,pts,faces,finish))

def cushion(name,x,d,z,w,depth,h,material):
    # Rounded, slightly crowned upholstered pad without a bevel on a square cube.
    pts=[];faces=[];n=32
    for span,height in [(.81,0),(.95,.09),(1,.35),(.99,.73),(.942,.935),(.78,1)]:
        for k in range(n):
            a=2*pi*k/n;cx,cy=cos(a),sin(a)
            pts.append((x+span*w*.5*(1 if cx>=0 else -1)*abs(cx)**.38,
                        d+span*depth*.5*(1 if cy>=0 else -1)*abs(cy)**.38,z+h*height))
    for k in range(5):
        for i in range(n):
            j=k*n+i;l=k*n+(i+1)%n
            faces.append((j,l,l+n,j+n))
    faces.append(tuple(range(5*n,6*n)))
    return smooth(m.piece(name,pts,faces,material))

chair=collection('HouseFoodHallTubChair')
smooth(m.profile('브러시드 금속 원형 받침',0,0,.03,[(.297,0),(.321,.016),(.321,.175),(.309,.189)],'metal',36))
a,b=-1.93,1.93
for i in range(12):
    lo=a+(b-a)*i/12;hi=a+(b-a)*(i+1)/12
    shell('세로결 무늬목 곡면',lo+.002,hi-.002,4,[(.297,.19),(.345,.20),(.361,.645),(.352,.674),(.329,.667),(.297,.19)],
          'veneer light' if i%5==1 else 'veneer')
shell('등과 팔걸이를 두른 올리브색 천',a,b,44,[(.320,.29),(.293,.35),(.288,.585),(.299,.664),(.321,.684),(.343,.680),(.352,.656),(.338,.585)],'olive')
shell('팔걸이 위 파이핑',a,b,45,[(.317,.682),(.322,.688),(.329,.686),(.330,.681)],'olive piping')
smooth(m.profile('올리브색 좌방석',0,.012,.242,[(.279,0),(.306,.018),(.315,.065),(.307,.107),(.275,.121)],'olive',40))

sofa=collection('HouseFoodHallSofa')
m.block('안으로 들인 받침',0,.008,.035,2.04,.52,.079,'plinth',.025)
m.block('황동 걸레받이',0,.0,.101,2.175,.573,.041,'metal',.018)
m.block('목재 소파 기단',0,.001,.137,2.22,.595,.224,'walnut',.024)
m.block('뒤판의 무늬목',0,.253,.319,2.215,.086,.460,'veneer',.020)
for side in [-1,1]:
    m.block('소파 끝판',side*1.064,.006,.316,.100,.584,.399,'veneer',.018)
    m.block('끝판의 얇은 마감선',side*1.106,.009,.315,.008,.558,.022,'end grain',.004)
    cushion('가죽 팔받침',side*1.042,-.012,.682,.120,.565,.083,'rust')
for i in range(3):
    x=(i-1)*.662
    cushion('밤색 가죽 좌방석',x,-.073,.337,.665,.432,.119,'rust light' if i==1 else 'rust')
for i in range(12):
    x=(i-5.5)*.164
    cushion('세로로 누빈 가죽 등쿠션',x,.165,.403,.180,.166,.382,'rust' if i%4!=1 else 'rust light')
m.rod('좌방석 앞의 박음선',[(-1.0,-.284,.373),(0,-.287,.373),(1,-.284,.373)],.004,'leather seam',6)
sofa['preview_origin']=(2.3,0,0)
for obj in sofa.objects:obj.location.x+=2.3

scene['사진']='신세계그룹 뉴스룸 하우스 오브 신세계 B1 아트리움 사진. 목재 외피와 색은 관찰, 가구 치수는 기존 게임 배치에 맞춘 추정.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'lounge.blend'),compress=True)
for c,file in [(chair,'tub-chair.glb'),(sofa,'sofa.glb')]:
    bake_collection(c,c.name,here/file,simplification=(.72,.0007),preserve_smoothing=True)
