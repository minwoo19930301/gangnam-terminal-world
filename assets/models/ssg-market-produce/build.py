"""Gangnam fresh-food island. Dimensions are fitted to the existing game counter."""
from pathlib import Path
from math import pi, cos, sin, hypot
import random
import runpy
import bpy
import bmesh

OUT = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
coll=bpy.data.collections.new('MarketProduceIsland')
bpy.context.scene.collection.children.link(coll)
finish_material=bpy.data.materials.new('과일 진열대 · 정점색')
finish_material.use_nodes=True
paint=finish_material.node_tree.nodes.new('ShaderNodeVertexColor')
paint.layer_name='COLOR_0'
shader=finish_material.node_tree.nodes.get('Principled BSDF')
finish_material.node_tree.links.new(paint.outputs['Color'],shader.inputs['Base Color'])
shader.inputs['Roughness'].default_value=.62
skin_atlas=runpy.run_path(str(OUT/'surface.py'))['skin_atlas']
image_node=finish_material.node_tree.nodes.new('ShaderNodeTexImage')
image_node.image=skin_atlas()
multiply=finish_material.node_tree.nodes.new('ShaderNodeMixRGB')
multiply.blend_type='MULTIPLY'
multiply.inputs[0].default_value=1
links=finish_material.node_tree.links
links.new(paint.outputs['Color'],multiply.inputs[1])
links.new(image_node.outputs['Color'],multiply.inputs[2])
links.new(multiply.outputs[0],shader.inputs['Base Color'])
rng=random.Random(228)
verts=[]; faces=[]; colors=[]; coordinates=[]

def face(points,colour,uv=None):
    start=len(verts)
    verts.extend(points)
    faces.append(tuple(range(start,start+len(points))))
    colors.append(colour)
    coordinates.extend(uv if uv is not None else [(.99,.99)]*len(points))

def finish(name,smooth=False):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces); mesh.update()
    uv=mesh.uv_layers.new(name='Finish')
    uv.data.foreach_set('uv',[a for point in coordinates for a in point])
    attr=mesh.color_attributes.new(name='COLOR_0',type='BYTE_COLOR',domain='CORNER')
    for p,c in zip(mesh.polygons,colors):
        rgb=tuple(int(c[i:i+2],16)/255 for i in (0,2,4))
        for i in p.loop_indices:attr.data[i].color_srgb=(*rgb,1)
    if smooth:
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
        for polygon in bm.faces:polygon.smooth=True
        bm.to_mesh(mesh);bm.free()
    mesh.materials.append(finish_material)
    obj=bpy.data.objects.new(name,mesh);coll.objects.link(obj)
    faces.clear();verts.clear();colors.clear();coordinates.clear()

def perimeter(scale=1):
    return [(x*scale,y*scale) for x,y in [(-.76,-.675),(.76,-.675),(1,-.44),(1,.44),(.76,.675),(-.76,.675),(-1,.44),(-1,-.44)]]

def band(profile):
    for (s,z,col),(s2,z2,_) in zip(profile,profile[1:]):
        a,b=perimeter(s),perimeter(s2)
        for i in range(8):
            j=(i+1)%8
            face([(*a[i],z),(*a[j],z),(*b[j],z2),(*b[i],z2)],col)
    s,z,_=profile[-1]
    face([(*p,z) for p in perimeter(s)],'382719')

band([(.87,.018,'35271f'),(.87,.11,'5f4331'),(.96,.138,'956941'),(.98,.164,'684a34'),
      (.955,.19,'70503a'),(.955,.643,'523627'),(.995,.665,'966f46'),(1,.683,'63442d'),
      (1,.701,'b79057'),(.977,.711,'422f24')])
finish('팔각 월넛 진열대와 층진 몰딩')
# Raised brass rail and its floor shoes follow the clipped corners.
def rod(a,b,r,col,n=8):
    from mathutils import Vector
    a,b=Vector(a),Vector(b); axis=(b-a).normalized()
    u=axis.cross(Vector((0,0,1)) if abs(axis.z)<.9 else Vector((0,1,0))).normalized()
    v=axis.cross(u)
    ring=[r*(u*cos(2*pi*i/n)+v*sin(2*pi*i/n)) for i in range(n)]
    for i,p in enumerate(ring):
        q=ring[(i+1)%n];face([a+p,a+q,b+q,b+p],col)
    face([b+p for p in ring],col)
a=perimeter(1)
for i,(x,y) in enumerate(a):
    x2,y2=a[(i+1)%8]
    rod((x,y,.093),(x2,y2,.093),.014,'b09359')
    rod((x,y,.02),(x,y,.142),.019,'b29358')
    rod((x,y,.012),(x,y,.036),.031,'8d703d')
finish('모서리를 감싸는 황동 발받침')
# Square framed, marquetry-like botanical panels repeat on every face.
a=perimeter(.955)
for i,(x,y) in enumerate(a):
    x2,y2=a[(i+1)%8]; dx,dy=x2-x,y2-y; length=hypot(dx,dy)
    ax,ay=dx/length,dy/length
    def panel(t,h,depth):
        return (x+ax*t+ay*depth,y+ay*t-ax*depth,h)
    count=max(1,round(length/.45))
    for j in range(count):
        mid=length*(j+.5)/count; half=length/count*.465
        def frame(width,h,d):return [panel(mid+t,.416+v,d) for t,v in [(-width,-h),(width,-h),(width,h),(-width,h)]]
        last=frame(half,.207,.002)
        for w,h,d,c in [(half-.012,.195,.012,'ad7d4a'),(half-.024,.183,.014,'61432a'),(half-.031,.175,.007,'8e6746')]:
            ring=frame(w,h,d)
            for k in range(4):face([last[k],last[(k+1)%4],ring[(k+1)%4],ring[k]],c)
            last=ring
        veneer=[(.52,.03),(.985,.03),(.985,.65),(.52,.65)]
        face(last,'967154',veneer)
        # A recessed bead and four leaf fans surround the flower on each octagonal face.
        for corner in [-1,1]:
            for top in [-1,1]:
                for leaf in range(3):
                    reach=(half-.046)*(.25+.13*leaf)
                    u=mid+corner*(half-.041)
                    v=.416+top*.164
                    shape=[panel(u,v,.0085),panel(u-corner*reach,v-top*.020,.0085),
                           panel(u-corner*(reach+.010),v-top*(.041+.019*leaf),.0085),
                           panel(u-corner*.012,v-top*.040,.0085)]
                    face(shape,'89683e' if leaf%2 else '5f402e')
        for angle in range(8):
            theta=angle*pi/4
            shape=[]
            for rad,tan in [(0,0),(.52,.19),(.94,0),(.52,-.19)]:
                st=rad*cos(theta)-tan*sin(theta);sz=rad*sin(theta)+tan*cos(theta)
                shape.append(panel(mid+st*(half-.042),.416+sz*.15,.008))
            face(shape,'886849' if angle%2 else '584331')
finish('패널 액자와 목재 꽃잎 상감')
# Low stepped produce banks: apples have a cupped crown, pears taper, citrus is round.
palettes=[('apple',['ab2835','be3440','9c2130','c4433e']),('pear',['c0aa47','c6ae53','b1ad4d']),
          ('citrus',['e59c31','dd8028','ebad3c']),('plum',['694460','794d6d','513853'])]
for bank,(kind,palette) in enumerate(palettes):
    for layer in range(4):
        for row in range(18-layer):
            for col in range(4-layer):
                if layer<3 and 0<row<17-layer and 0<col<3-layer:continue
                x=-.84+row*.097+layer*.0485+rng.uniform(-.007,.007)
                yy=-.57+bank*.31+col*.082+layer*.041+rng.uniform(-.009,.009)
                if abs(x)>.81 and abs(yy)>.38:continue
                z=.747+layer*.069
                radius=rng.uniform(.043,.052)
                if kind=='pear':profile=[(.26,-.85),(.90,-.55),(1.04,-.05),(.75,.63),(.38,1.03),(.16,1.32)]
                elif kind=='apple':profile=[(.24,-.73),(.79,-.60),(1.03,-.06),(.95,.48),(.66,.78),(.20,.60)]
                else:profile=[(.22,-.88),(.84,-.56),(1,.03),(.81,.62),(.22,.91)]
                color=rng.choice(palette);twist=rng.random()*2*pi;n=9 if kind=='apple' else 8
                rings=[]
                for r,h in profile:
                    ring=[]
                    for k in range(n):
                        angle=twist+2*pi*k/n
                        lobe=.045*cos(5*angle) if kind=='apple' else .018*cos(3*angle)
                        seam=.075*max(0,cos(angle-twist))**16 if kind=='plum' else 0
                        ring.append((x+radius*r*(1+lobe-seam)*cos(angle),
                                     yy+radius*r*(1+lobe-seam)*sin(angle),
                                     z+radius*(h+lobe*abs(h))))
                    rings.append(ring)
                for j,(low,high) in enumerate(zip(rings,rings[1:])):
                    for k in range(n):
                        a=.004+.491*k/n;b=.004+.491*(k+1)/n
                        y0=(bank+.022+.956*j/(len(rings)-1))/4
                        y1=(bank+.022+.956*(j+1)/(len(rings)-1))/4
                        face([low[k],low[(k+1)%n],high[(k+1)%n],high[k]],color,
                             [(a,y0),(b,y0),(b,y1),(a,y1)])
                face(rings[-1],color,[(.25,(bank+.97)/4)]*n)
                if kind in ('apple','pear') and layer==3:
                    zz=rings[-1][0][2];rod((x,yy,zz),(x+.006,yy+.001,zz+.016),.0021,'564331',4)
    finish(['붉은 사과','연둣빛 배','황금빛 감귤','자두'][bank],smooth=True)
# On both sides of the press photograph a black pitched upper tray lifts a second
# row above the fruit. Mount its posts within the existing island footprint.
for x in [-.60,.60]:
    for yy in [.19,.53]:
        rod((x,yy,.705),(x,yy,1.091),.013,'453426',8)
for slope in [-1,1]:
    y0=.36; y1=y0+slope*.23
    upper=[(-.69,y0,1.215),(.69,y0,1.215),(.69,y1,1.103),(-.69,y1,1.103)]
    lower=[(x,y,z-.021) for x,y,z in upper]
    face(upper,'3c3125');face(lower[::-1],'291e18')
    for i in range(4):
        j=(i+1)%4
        face([upper[i],upper[j],lower[j],lower[i]],'705336')
    rod((-.69,y1,1.123),(.69,y1,1.123),.009,'a28552',8)
finish('상단 과일 경사 선반과 황동 난간')

# Small yellow bunches occupy the raised dark shelf. The necks meet at a
# common stalk, while the ridges of the individual fingers turn outwards.
for bunch in range(5):
    bx=-.53+bunch*.26
    for centre,n_fingers in [(.267,5),(.444,4)]:
        for finger in range(n_fingers):
            spread=finger-(n_fingers-1)/2
            by=centre+spread*.019
            rings=[]
            for t,r in [(0,.006),(.12,.014),(.35,.018),(.60,.018),(.83,.014),(1,.004)]:
                cx=bx+(t-.45)*.187
                cy=by+spread*.018*sin(pi*t)
                cz=1.184+.049*(2*t-1)**2+.011*cos(finger)
                rings.append([(cx,cy+r*cos(2*pi*k/6),cz+r*sin(2*pi*k/6)) for k in range(6)])
            for segment,(low,high) in enumerate(zip(rings,rings[1:])):
                for k in range(6):
                    face([low[k],high[k],high[(k+1)%6],low[(k+1)%6]],
                         '86723b' if segment==0 else ['e2bc4d','f0cd5b','ead060','d8af44','b38a36','cc9f40'][k])
            face(rings[-1],'645234')
        rod((bx-.077,centre,1.225),(bx-.089,centre,1.239),.009,'7a7344',7)
finish('상단 진열 바나나 송이')
# Woven bins sit at the positions of the former uncollidable cylinders.
for basket,cx in enumerate([-.45,.45]):
    cy=-.90; h=[.48,.60][basket]; count=24
    profile=[(.014,.208),(.043,.222),(h*.44,.239),(h-.025,.260),(h,.267),
             (h+.014,.257),(h-.008,.243),(h-.09,.233)]
    rings=[[(cx+r*cos(2*pi*k/count),cy+r*sin(2*pi*k/count),z) for k in range(count)]
           for z,r in profile]
    for row,(low,high) in enumerate(zip(rings,rings[1:])):
        for k in range(count):
            a=.515+.465*k/count; b=.515+.465*(k+1)/count
            y0=.705+.238*profile[row][0]/(h+.014)
            y1=.705+.238*profile[row+1][0]/(h+.014)
            face([low[k],low[(k+1)%count],high[(k+1)%count],high[k]],
                 'c49b64' if row<4 else 'a98456',[(a,y0),(b,y0),(b,y1),(a,y1)])
    face(rings[-1],'6d5036')
    for z,r in [(h*.17,.225),(h*.69,.251),(h,.265)]:
        for k in range(count):
            a=2*pi*k/count;b=2*pi*(k+1)/count
            rod((cx+r*cos(a),cy+r*sin(a),z),(cx+r*cos(b),cy+r*sin(b),z),.006,'a67c4e',4)
    for j in range(14):
        angle=2*pi*j/11; radius=.178 if j<11 else .068
        x=cx+radius*cos(angle);yy=cy+radius*sin(angle);z=h-.035+(j>=11)*.060
        r=.046+rng.uniform(0,.009);layers=[]
        for f,zz in [(.52,-.68),(.95,-.36),(1,.28),(.66,.76),(.18,.80)]:
            layers.append([(x+r*f*cos(2*pi*k/8),yy+r*f*sin(2*pi*k/8),z+r*zz) for k in range(8)])
        color=rng.choice(palettes[0 if basket==0 else 2][1])
        for low,high in zip(layers,layers[1:]):
            for k in range(8):face([low[k],low[(k+1)%8],high[(k+1)%8],high[k]],color)
        face(layers[-1],color)
finish('왕골 바구니와 낱개 과일')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.color_type='VERTEX'
        area.spaces.active.region_3d.view_location=(0,0,.48)
        area.spaces.active.region_3d.view_distance=3.8
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'fruit-island.blend'),compress=True)
