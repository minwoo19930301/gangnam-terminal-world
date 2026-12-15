"""Generate a new six-person street cast, its atlas and Blender source.

Run in Blender 5.2 with MPFB 2.0.18 and MakeHuman's CC0 system pack.
Only the MPFB fitting and game skeleton functions and the raglan stitch
helpers are shared. No previously exported character mesh is read.
"""
import sys
import os
import math
from pathlib import Path
from collections import Counter
import json
import bpy
import bmesh
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.getenv('COMMUTER_OUT',ROOT/'assets/models/people'))
OUT.mkdir(exist_ok=True, parents=True)
sys.path.insert(0,str(ROOT/'tools'))
import make_hero_mpfb as rig
from blender_seoul_midseason import (new_knit, ramp, save_blend,
                                     strip, optimize_atlas)

def both(key, value):
    return {f"{s}-{key}": value for s in "lr"}

# Shirts and suits are cut to each MPFB body; the other three use the
# same armature but custom outerwear, cuffs, trousers and shoes.
CAST = [
    (0,"jiho","shirt",1,31,.62,.42,.57,"young_asian_male",
     "male_casualsuit03","shoes02","short01","eyebrow010",
     {"head-oval":.28,"chin-width-incr":.17,"nose-hump-incr":.11,
      "mouth-angles-up":.19, **both("cheek-volume-decr",.25),**both("eye-eyefold-down",.23)}),
    (1,"eunseo","cardigan",0,27,.39,.4,.68,"young_asian_female",
     "female_elegantsuit01","shoes05","bob01","eyebrow002",
     {"head-oval":.18,"chin-width-decr":.33,"mouth-angles-up":.25,
      "mouth-scale-horiz-decr":.12,**both("eye-height2-incr",.28),**both("cheek-bones-incr",.19)}),
    (2,"jaemin","knit",1,43,.43,.66,.44,"middleage_asian_male",
     "male_casualsuit01","shoes06","short04","eyebrow008",
     {"head-round":.35,"chin-height-decr":.28,"chin-width-incr":.13,
      "nose-point-width-incr":.26,**both("eye-bag-incr",.2),"mouth-angles-up":.26}),
    (3,"sujin","blouse",0,41,.39,.54,.52,"middleage_asian_female",
     "female_elegantsuit01","shoes03","braid01","eyebrow005",
     {"head-round":.2,"nose-scale-depth-decr":.23,"mouth-angles-up":.15,
      "mouth-scale-horiz-incr":.13,**both("eye-height2-incr",.19),**both("eye-corner2-up",.11)}),
    (4,"dongho","suit",1,60,.51,.58,.6,"middleage_asian_male",
     "male_elegantsuit01","shoes01","short02","eyebrow008",
     {"chin-height-incr":.26,"nose-hump-incr":.32,"chin-width-incr":.31,
      "mouth-upperlip-volume-decr":.32,**both("eye-bag-incr",.29),**both("cheek-volume-decr",.17)}),
    (5,"yuri","stripe",0,22,.48,.34,.6,"young_asian_female",
     "female_elegantsuit01","shoes06","ponytail01","eyebrow008",
     {"head-round":.22,"chin-width-decr":.25,"nose-point-width-decr":.2,
      "mouth-angles-up":.32,**both("eye-height2-incr",.16),**both("eye-eyefold-down",.16)}),
]

SIZE=1344
def atlas(folder):
    # Draw directly in Blender's packed RGBA canvas. No previous atlas, player
    # diffuse or external Python image libraries are needed for this bake.
    canvas=np.ones((SIZE,SIZE,4),np.float32)
    uv={}
    def put(key,path,x,y,side,kind):
        pad=3
        im=bpy.data.images.load(str(path),check_existing=False)
        im.colorspace_settings.name='Non-Color'
        im.scale(side-2*pad,side-2*pad)
        raw=np.empty((side-2*pad,side-2*pad,4),np.float32)
        im.pixels.foreach_get(raw.ravel())
        bpy.data.images.remove(im)
        a=raw[::-1]
        if kind in ('hair','cloth','shoes'):
            lum=a[:,:,:3] @ [.213,.715,.072]
            valid=lum[a[:,:,3]>.36]
            ref=max(.005,np.median(valid))
            grey=172+63*np.log(np.maximum(.005,lum)/ref)
            if kind=='cloth' and key!='donghocloth': grey=173+.44*(grey-172)
            if kind=='hair': a[:,:,3]=np.minimum(1,a[:,:,3]*1.8)
            if kind=='shoes':
                grey=154+60*np.log(np.maximum(.005,lum)/ref)
            a[:,:,:3]=np.clip(np.rint(grey/4)*4,50,244)[:,:,None]/255.
        if kind != 'hair':a[:,:,3]=1.
        canvas[y:y+side,x:x+side]=np.pad(a,((pad,pad),(pad,pad),(0,0)),mode='edge')
        uv[key]=(x+pad,y+pad,side-2*pad)

    # The four skin tiles are for hands, necks and exposed clothing edges.
    for j,name in enumerate(['young_asian_male','young_asian_female','middleage_asian_male','middleage_asian_female']):
        put(name,next((folder/'skins'/name).glob('*diffuse*.png')),j*224,0,224,'skin')
    for i,k,_,_,_,_,_,_,skin,suit,shoes,hair,brows,_ in CAST:
        uv[k+'body']=uv[skin]
        x,y=[(448,448),(224,448),(0,448),(672,448),(448,672),(0,672)][i]
        put(k+'hair',folder/'hair'/hair/(hair+'_diffuse.png'),x,y,224,'hair')
        put(k+'shoes',folder/'clothes'/shoes/(shoes+'_diffuse.png'),i*112,224,112,'shoes')
        if i in (0,3,4):
            put(k+'cloth',folder/'clothes'/suit/(suit+'_diffuse.png'),672+[0,3,4].index(i)*224,224,224,'cloth')

    # Heather yarn with raised cuffs, two-scale sailor knit, cotton twill.
    v,u=np.mgrid[0:448,0:448]/448
    for tile in range(3):
        grey=174+3*np.cos(u*280)*np.sin(v*220)
        if tile==0:
            rib=(v<.113)|((v>.826)&(v<.931))|(v>.955)
            grey+=rib*(11*np.cos(u*math.tau*50)-14)
        elif tile==1:
            grey+=np.where(np.cos(v*math.tau*14)>.55,-56,9)
            grey+=np.where(np.cos(v*math.tau*28+.9)>.965,-18,0)
        else:
            grey+=2.2*np.cos((u+v)*97)+3.7*np.sin(u*910)+5*np.cos(u*math.pi*4)
        canvas[896:,tile*448:(tile+1)*448,:3]=np.rint(grey/4)[:,:,None]*4/255.
    img=bpy.data.images.new('Commuter cloth and grooms',SIZE,SIZE,alpha=True)
    img.colorspace_settings.name='Non-Color'
    img.pixels.foreach_set(canvas[::-1].ravel())
    img.filepath_raw=str(OUT/'street-people.png')
    img.file_format='PNG'
    img.save()
    optimize_atlas(OUT/'street-people.png')
    return uv

def character(profile):
    slot, key, style, gender, age, muscle, weight, proportions, skin, suit, shoes, hair, brows, face = profile
    rig.KEY=key
    rig.MACRO = dict(gender=float(gender), age=.5+(age-25)/130, muscle=muscle,
                     weight=weight, proportions=proportions, height=.5, cupsize=.44, firmness=.45,
                     race=dict(asian=1.,caucasian=0.,african=0.))
    rig.FACE=face
    for name, folder, asset in [('skin','skins',skin),('suit','clothes',suit),('shoes','clothes',shoes),
                                ('hair','hair',hair),('eyebrows','eyebrows',brows)]:
        rig.ASSETS[name]=(folder,f"{asset}/{asset}." + ("mhmat" if name=='skin' else "mhclo"))
    _,_,objs,_,_=rig.build()
    return objs

def coord(t,u,v):
    x,y,width=t
    return ((x+width*u)/SIZE,(y+width*v)/SIZE)

def anatomy(obj):
    # Remove hidden loose vertices and wires left by MakeHuman's wardrobe masks.
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()

def simplify(obj,n):
    ob=obj.copy()
    ob.data=obj.data.copy()
    bpy.context.scene.collection.objects.link(ob)
    if rig.tris(ob)>n:
        mod=ob.modifiers.new('street','DECIMATE')
        mod.use_collapse_triangulate=True
        mod.ratio=n/rig.tris(ob)
        with bpy.context.temp_override(object=ob,active_object=ob):
            bpy.ops.object.modifier_apply(modifier=mod.name)
    return ob

def labels(ob):
    # Follow the entire connected skirt or trousers from hem to waist.
    graph=[[] for _ in ob.data.vertices]
    for e in ob.data.edges:
        a,b=e.vertices
        graph[a].append(b)
        graph[b].append(a)
    bottom=set()
    q=[v.index for v in ob.data.vertices if v.co.z<.70]
    while q:
        i=q.pop()
        if i in bottom: continue
        bottom.add(i)
        q.extend(graph[i])
    return bottom

def weights(ob,v):
    d=Counter()
    for g in v.groups:
        name=ob.vertex_groups[g.group].name
        if name=='detail':continue
        if g.group>=22: d[9 if name[1]=='L' else 17]+=g.weight
        else: d[g.group]+=g.weight
    pairs=d.most_common(4) or [(0,1)]
    s=sum(w for j,w in pairs)
    a=[round(w/s*255) for j,w in pairs]
    a[0]+=255-sum(a)
    return tuple(j for j,w in pairs)+(0,)*(4-len(a)),tuple(a)+(0,)*(4-len(a))

def shirt_front(me):
    # The suit lapel and shirt share UV bounds, but not a connected UV island.
    graph={}
    for f in me.polygons:
        patch=[tuple(round(a,5) for a in me.uv_layers.active.data[l].uv) for l in f.loop_indices]
        for p in patch:graph.setdefault(p,set()).update(patch)
    q=[p for p in graph if .35<p[0]<.49 and p[1]>.93]
    keep=set()
    while q:
        p=q.pop()
        if p not in keep:
            keep.add(p)
            q.extend(graph[p])
    return keep

# Keep the fitted facial topology, including the actual chin, alar folds and
# pinnae. Shape controls below are in mm relative to the fitted orbital plane.
# jaw width factor, malar width factor, nasal bridge, tip, lip setback, tilt
PROFILES = [
    (.929,.959,5.1,4.6,6.5,.15), (.931,.961,2.7,1.3,5.8,.52),
    (1.0,.996,3.1,3.3,5.3,.06), (.982,.973,3.7,3.1,4.7,.43),
    (1.006,.979,4.,2.6,4.8,.05), (.981,.994,2.3,1.6,5.8,.30),
]


def fit_head(objs,slot):
    eyes = np.array([v.co for v in objs['eyes'].data.vertices])
    right = eyes[eyes[:,0]>0].mean(axis=0)
    pupil,depth,eyeline = right * [1000,-1000,1000]
    obj = objs['body']
    head = obj.copy()
    head.data = obj.data.copy()
    bpy.context.scene.collection.objects.link(head)
    # Interior islands on the CC0 base mesh are the back of the mouth
    # and sockets. Retain the lid margins and lip roll, not internal walls.
    custom=slot in (1,2,5)
    # Carry the original continuous skin from the ears down below the
    # collar. The new cut is under the garment, not across a visible neck.
    def inside(f,uv):
        x,z,h=f.calc_center_median()
        return h<(1.424 if custom else 1.352) or (z<-.032 and h>eyeline*.001-.105 and
              all(l[uv].uv.x<.50 or l[uv].uv.y<.12 for l in f.loops))
    rig.delete_faces(head.data,inside)
    anatomy(head)
    jaw,malar,bridge,tip,setback,tilt=PROFILES[slot]
    lower=-75 if slot%2==0 else -67
    bell=lambda x: math.exp(-x*x)
    for v in head.data.vertices:
        x,z,h=v.co
        x*=1000; z*=-1000; h=h*1000-eyeline
        a=abs(x)
        front=ramp(8,47,z)
        # Ease the upper orbital contour into an almond aperture.
        squint=[.081,.157,.059,.119,.121,.151][slot]
        if front:
            h-=h*squint*bell((a-pupil)/15)*bell(h/10)*front
        mouth=bell((h-lower)/21)*bell((a/33)**2)
        # Straighten the profile from the lip roll to the chin. The bow is
        # preserved by translating the whole oral loop, including its lining.
        h+=front*(mouth*(3.4 if slot%2==0 else 2.3)+tilt*(a-pupil)/14*bell((a-pupil)/22)*bell(h/14))
        z+=front*(bridge*bell(x/11)*bell((h+14)/24)
                  +tip*bell(x/10)*bell((h+38)/12)
                  -setback*mouth
                  -2.6*bell((h+50)/11)*bell(x/20)
                  +2.0*bell((h-lower+30)/12)*bell(x/22)
                  -1.7*bell((a-48)/17)*bell((h+27)/22))
        x*=1+(jaw-1)*ramp(20,51,a)*bell((h+86)/28)+(malar-1)*ramp(31,59,a)*bell((h+28)/23)
        # Tuck the ear tips inward. Keep the neck rings shared with the body.
        x-=math.copysign(6.2*ramp(71,91,a)*ramp(43,15,z),x)
        if custom and h < -103:
            # Interpolate around the throat axis only, preserving the
            # original jaw angle, and tuck the collar ends inside the knit.
            chest=eyeline+h
            t=ramp(-105,-146,h)
            spine=-14 if slot==2 else -21
            radius=(50 if slot==2 else 43)+8*ramp(1500,1458,chest)
            size=min(1,radius/max(.1,math.hypot(x,z-spine)))
            x*=1-(1-size)*t
            z-=(z-spine)*(1-size)*t
            h-=ramp(1490,1430,chest)*12
        v.co=(x*.001,-z*.001,(eyeline+h)*.001)
    head.data.update()
    # One full-resolution sample per vertex, retained in both native .blend
    # and packed skin colours. No face image is loaded by the web renderer.
    source=Path(rig.USER_DATA)/'skins'/CAST[slot][8]
    im=bpy.data.images.load(str(next(source.glob('*diffuse*.png'))),check_existing=False)
    im.colorspace_settings.name='Non-Color'
    im.scale(1536,1536)
    raw=np.empty((1536,1536,4),np.float32)
    im.pixels.foreach_get(raw.ravel())
    bpy.data.images.remove(im)
    return head,raw, (float(pupil),float(depth),float(eyeline))


def sculpt_head(slot,source,far,verts,indices):
    head,tex,(pupil,depth,eyeline)=source
    ob=simplify(head,564 if far else 3880)
    me=ob.data
    me.calc_loop_triangles()
    uv=me.uv_layers.active.data
    color=np.zeros((len(me.vertices),3))
    n=np.zeros(len(me.vertices))
    for l in me.loops:
        u,v=uv[l.index].uv
        i=l.vertex_index
        color[i]+=tex[round(v*1535),round(u*1535),:3]*255.
        n[i]+=1
    color/=np.maximum(n,1)[:,None]
    bell=lambda x: math.exp(-x*x)
    offset=len(verts)
    male=slot%2==0
    lipY=[-71,-65,-72,-65,-73,-65][slot]
    for v,tone in zip(me.vertices,color):
        x,z,y=v.co
        a,b,c=v.normal
        X,Z,H=abs(x)*1000,-z*1000,y*1000-eyeline
        front=ramp(14,47,Z)
        # Restore chroma around the cupid's bow, central contact and cheeks.
        lift=np.array([6,7,13]) if male else np.array([-1,2,8])
        pigment=tone+lift
        pigment*=1.-.091*ramp(-102,-147,H)*ramp(-217,-175,H)
        if front:
            half=24.5 if male else 22.7
            roll=bell((H-lipY)/8.0)*(1-ramp(half-6,half+2,X))
            seam=bell((H-lipY-1.3*(X/half)**2)/1.55)*bell((X/half)**4)
            malar=bell((X-42)/18)*bell((H+26)/16)
            pigment+=front*(roll*np.array([4,-8,-1])+malar*np.array([7,-3,0])-seam*36)
        # Both lids slide onto a common curved seam. Keep the socket still,
        # and a little more travel in the upper than the lower edge.
        u=(X-pupil)/14.
        delta=0
        if abs(u)<1.08 and abs(H)<13.8 and Z>max(38,depth-7):
            center=-1.23+u*(1.22+PROFILES[slot][5])
            weight=(1-ramp(.62,1.08,abs(u)))*(1-ramp(5.7,11.,abs(H)))
            delta=(center-H)*weight
            if H>0:
                lid=bell((H-(4.7 if male else 5.8)*(1-u*u)-u*.9)/1.72)
                pigment*=1.-.42*lid*(1-ramp(.71,1.06,abs(u)))
        ticks=max(-127,min(127,round(delta*16)))
        r,g,b1=np.rint(np.clip(pigment,0,255)).astype(int)
        packed=((256*r+g)/65535,(256*b1+128+ticks)/65535)
        verts.append(((x,y,-z),(a,c,-b),packed,0,*weights(ob,v)))
    indices.extend(offset+i for f in me.loop_triangles for i in f.vertices)
    bpy.data.objects.remove(ob,do_unlink=True)
    # The curve falls behind the outer canthus while the central iris sits
    # just behind the eyelid. Keep the same iris scale on the distance LOD.
    for sign in (-1,1):
        def cornea(x,h):
            d=depth+7.10-.030*x*x-.31*x-.036*h*h
            normal=Vector(((.06*x+.31)*sign,.072*h,1)).normalized()
            p=((pupil+x)*sign*.001,(eyeline+h)*.001,d*.001)
            verts.append((p,tuple(normal),(.5+x*sign/40,.5+h/40),7,(5,0,0,0),(255,0,0,0)))
            return len(verts)-1
        apex=cornea(0,0)
        last=None
        count=12 if far else 20
        for r in ([1.] if far else [.42,.78,1.]):
            row=[cornea(r*16*math.cos(math.tau*k/count),r*9*math.sin(math.tau*k/count)) for k in range(count)]
            for j,v in enumerate(row):
                prev=last[j] if last else apex
                indices.extend([prev,v,row[j-1]][::-sign])
                if last:indices.extend([prev,row[j-1],last[j-1]][::-sign])
            last=row


def bake(profile,objs,uv,far,head):
    slot,key=profile[:2]
    verts=[];idx=[]
    budget={'body':(1350,470),'cloth':(1960,700),'hair':(860,325),'shoes':(610,210)}
    custom_cut = slot in (1,2,5)
    if custom_cut:
        budget={'body':(1010,245),'hair':(875,245),'shoes':(600,190)}
    for part,limits in budget.items():
        ob=simplify(objs[part],limits[far])
        me=ob.data
        me.calc_loop_triangles()
        bottoms=labels(ob) if part=='cloth' else set()
        tile=uv[key+part]
        shirt=shirt_front(me) if slot==4 and part=='cloth' else set()
        lookup={}
        for f in me.loop_triangles:
            tex=[me.uv_layers.active.data[l].uv for l in f.loops]
            role={'body':1,'cloth':3,'hair':2,'shoes':5}[part]
            if part=='cloth':
                if f.vertices[0] in bottoms:role=4
                if slot==4 and tuple(round(a,5) for a in tex[0]) in shirt:role=6
            for i,t in zip(f.vertices,tex):
                item=(i,round(t.x,6),round(t.y,6),role)
                if item not in lookup:
                    lookup[item]=len(verts)
                    vertex=me.vertices[i]
                    x,y,z=vertex.co
                    a,b,c=vertex.normal
                    verts.append(((x,z,-y),(a,c,-b),coord(tile,t.x,1-t.y),role,*weights(ob,vertex)))
                idx.append(lookup[item])
        bpy.data.objects.remove(ob,do_unlink=True)
    if custom_cut:
        tailored = tailor(slot,far)
        cache={}
        for face in tailored:
            for v in face:
                if v not in cache:
                    cache[v]=len(verts)
                    verts.append(v)
                idx.append(cache[v])
    sculpt_head(slot,head,far,verts,idx)
    zero=min(p[0][1] for p in verts)
    verts=[((x,y-zero,z),*rest) for (x,y,z),*rest in verts]
    return verts,idx,objs['eyes']['eye_height']-zero

def pack(verts,indices,data):
    block=dict(vertexCount=len(verts),indexCount=len(indices),index32=False)
    for j,(name,dtype) in enumerate(zip(['position','normal','uv','role','skinIndex','skinWeight','index'],
                                        ['<f4','i1','<u2','u1','u1','u1','<u2'])):
        arr=np.asarray(indices if name=='index' else [v[j] for v in verts])
        if name=='normal':arr=np.rint(np.clip(arr,-1,1)*127)
        if name=='uv':arr=np.rint(np.clip(arr,0,1)*65535)
        data.extend(bytes(-len(data)%4));block[name]=len(data)
        data.extend(arr.astype(dtype).tobytes())
    return block

def glasses(verts, indices):
    """Slim acetate frames. Attach to the head bone and reuse a dark, opaque swatch."""
    def quad(a,b,c,d):
        base=len(verts)
        n=np.cross(np.subtract(b,a),np.subtract(c,a))
        normal=n/np.linalg.norm(n)
        for p in [a,b,c,d]:
            verts.append((p,normal,(.13,.84),2,(5,0,0,0),(255,0,0,0)))
        indices.extend(base+i for i in [0,1,2,0,2,3,2,1,0,3,2,0])

    for sign in [-1,1]:
        rim=[]
        for i in range(16):
            t=math.tau*i/16
            x,y=math.cos(t),math.sin(t)
            rim.append([((.035+x*w)*sign,1.666+y*h,.106-.009*x)
                        for w,h in [(.026,.0175),(.028,.0195)]])
        for i,(a,b) in enumerate(rim):
            c,d=rim[i-1]
            quad(c,d,b,a)
        quad((.062*sign,1.669,.097),(.062*sign,1.673,.097),
             (.081*sign,1.672,-.01),(.081*sign,1.668,-.01))
    quad((-.009,1.67,.115),(-.009,1.674,.115),(.009,1.674,.115),(.009,1.67,.115))

def ease_fingers(verts):
    # Curl relaxed fingertips and bring the thumbs closer to the palms.
    for i,((x,y,z),n,uv,role,bones,weights) in enumerate(verts):
        if role!=1 or bones[0] not in (9,17) or y>.86: continue
        bend=rig.smooth(.816,.715,y)
        thumb=rig.smooth(.043,.091,z)*rig.smooth(.869,.805,y)
        p=(x-np.sign(x)*(.026*bend-.012*thumb), y+.023*bend-.012*thumb, z*.91-.016*thumb)
        verts[i]=(p,n,uv,role,bones,weights)

def edit_source(manifest, data):
    # Rebuild the six-model editable project from the exact buffers in the game,
    # not a higher-poly preview. No fitting operations run in this export step.
    sources=[]
    for model in manifest['models']:
        levels=[]
        for block in (model,model['far']):
            count=block['vertexCount']
            def read(name,dtype,n):
                return np.frombuffer(data,dtype=dtype,count=count*n,offset=block[name]).reshape(count,n)
            vertices=list(zip(read('position','<f4',3), read('normal','i1',3)/127.,
                              read('uv','<u2',2)/65535., read('role','u1',1).ravel().tolist(),
                              read('skinIndex','u1',4).tolist(),read('skinWeight','u1',4).tolist()))
            indices=np.frombuffer(data,dtype='<u2',count=block['indexCount'],offset=block['index']).tolist()
            levels.append((vertices,indices))
        sources.append(((model['name'],model['style']),levels))
    # Strip unused MPFB working materials and their source paths. The editable
    # file has embedded cloth, hair and skin textures and no local dependencies.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    image=bpy.data.images.load(str(OUT/'street-people.png'),check_existing=False)
    bpy.context.preferences.filepaths.save_version=0
    image.pack()
    image.filepath_raw='//street-people.png'
    save_blend(sources,image,OUT/'seoul-midseason.blend',sculpted=True)


def tailor(slot,far):
    """Cut a draped raglan, pleated jeans and structured cuffs for a new body."""
    card,crew = slot==1,slot==2
    style = CAST[slot][2]
    shoulder,hip,taper=(.88,1.01,.067) if card else (1.085,1.04,.061) if crew else (.95,1.045,.081)
    base = new_knit((None,style,not crew,None,shoulder,hip,1.),far)
    def fit(v):
        (x,y,z),n,t,role,j,w=v
        arm=ramp(.167,.194,abs(x))
        scale=ramp(.98,1.04,y)*(1.-ramp(1.23,1.34,y))
        drape=math.sin(y*79+14*x+9*z)*.004*scale
        # Torso tailoring. Stand collar and roomy sleeves for the sweater;
        # cropped sailor knit, narrower cardigan with relaxed shoulders.
        ease=.056 if crew else -.034 if card else .006
        front=max(0,z/.115)
        yy=y+(.027 if crew else -.008)*ramp(1.466,1.50,y)
        yy+= (.043 if not card and not crew else -.018 if card else .016)*(1-ramp(.93,1.16,y))*(1-arm)
        zz=z*(1+ease*scale)+drape+front*.005*math.sin(61*x)*scale
        xx=x*(1+ease*scale*(1-arm))
        # Pull the inside of the neck ribbing towards the fitted neck.
        collar=ramp(1.452,1.494,y)
        xx*=1-(.175 if crew else .25)*collar
        zz-=(zz+.017)*(.13 if crew else .22)*collar
        yy+=.006*collar if crew else 0
        # Drop the sleeve crown and draw the upper sleeve in to separate
        # the hanging arm from the chest. Keep the wrist and cuff anchored.
        waist=ramp(.90,1.095,y)*(1-ramp(1.15,1.36,y))
        xx*=1-(.042 if crew else .029)*waist*(1-arm)
        crown=ramp(1.24,1.43,y)*ramp(.075,.235,abs(x))
        yy-=.014*crown
        xx-=.012*math.copysign(1.,x)*crown
        zz+=.0032*math.cos(91*y+48*x)*waist
        # A smooth taper into a cuff and diagonal folds at the elbow.
        bunch=math.exp(-((y-1.124)/.072)**2)+.64*math.exp(-((y-.967)/.04)**2)
        bulge=arm*(.012*bunch*math.sin(82*y+22*z+11*x)+.003)
        return ((xx+n[0]*bulge,yy,zz+n[2]*bulge),n,t,role,j,w)
    result=[tuple(fit(v) for v in face) for face in base
            if not (card and face[0][3]==6 and max(v[0][1] for v in face)>1.25)]

    profile=[(.100,taper,.064,-.009),(.119,taper+.001,.066,-.008),
             (.152,taper+.006,.069,-.005),(.202,taper+.003,.066,-.009),
             (.334,taper+.006,.074,-.018),(.455,.071,.068,.002),
             (.503,.073,.082,.015),(.541,.072,.08,.009),
             (.67,.082,.088,.011),(.79,.092,.103,.009),
             (.874,.098,.114,-.006),(.949,.092,.119,-.012),
             (1.026,.082,.116,-.011)]
    if far: profile=[profile[j] for j in [0,3,5,6,8,10,12]]
    for sign in (-1,1):
        def leg_weight(p,row):
            y=p[1]
            thigh=10 if sign==1 else 18
            ankle=round(255*(1-ramp(.072,.17,y)))
            knee=round(255*ramp(.42,.59,y))
            hip=round(255*ramp(.814,.98,y))
            return (thigh+2,thigh+1,thigh,0),(ankle,255-ankle-knee,knee-hip,hip)
        sides=8 if far else 14
        rings=[]
        for y,w,d,z in profile:
            ring=[]
            for j in range(sides):
                t=j*math.tau/sides
                wave=.0027*math.sin(4*t+.5*sign)+.0016*math.cos(8*t+y*18)
                x=sign*(.108-.038*ramp(.635,.969,y))+(w+wave)*math.sin(t)
                ring.append((x,y+.009*math.sin(2*t+sign+y*52),z+(d+wave)*math.cos(t)))
            rings.append(ring)
        # Legs are built in the same bind space as the original mocap.
        # Use the twill tile dedicated to this cast.
        leg=strip(rings,sides,'fabric',4,leg_weight,True,False)
        for face in leg:
            result.append(tuple((v[0],v[1],(v[2][0]+2/3,v[2][1]),*v[3:]) for v in face))
    return result


def sculpt(objs,slot):
    custom=slot in (1,2,5)
    body=objs['body'].data
    eye=np.mean([v.co.z for v in objs['eyes'].data.vertices])
    objs['eyes']['eye_height']=float(eye)
    rig.delete_faces(body,lambda f,uv: f.calc_center_median().z > (1.38 if custom else 1.352))
    if custom:
        # Preserve the independently rigged hands all the way into the new
        # sleeves. Only the concealed hips, legs, torso and shoulders go.
        leg={v.index for v in body.vertices if any(g.group in (10,11,12,13,18,19,20,21) and g.weight>.02 for g in v.groups)}
        rig.delete_faces(body,lambda f,uv: any(v.index in leg for v in f.verts) or f.calc_center_median().z < 1.432 and
                         not (.6<f.calc_center_median().z<.953 and abs(f.calc_center_median().x)>.152))
    # The hair is fitted to the same MPFB skull before decimation. Drape
    # longer cuts away from the shoulder seam and soften the temples.
    for v in objs['hair'].data.vertices:
        x,y,z=v.co
        crown=ramp(eye+.027,eye+.112,z)
        fringe=ramp(.03,.080,-y)
        # Part the fringe above the brows. Keep the outer locks long enough
        # to frame the ear without a hard horizontal cut across the forehead.
        if slot in (1,3):
            strength=ramp(.014,.052,-y)*(1-ramp(.031,.072,abs(x)))
            part=x-(.011 if slot==1 else -.022)
            high=eye+.046-.016*abs(part)/.052
            v.co.z+=max(0,high-z)*strength
            v.co.x+=math.tanh(part*95)*.020*strength*ramp(eye+.079,eye-.008,z)
            v.co.y+=.017*strength
            # Point the fringe back at the hairline, away from the eye.
            v.co.y+=.013*strength*ramp(eye+.086,eye+.034,v.co.z)
        if slot==0:
            v.co.x+=crown*.009
            v.co.z+=.004*crown-.011*fringe*math.exp(-((x-.021)/.03)**2)
        elif slot==1:
            v.co.z-=.026*ramp(1.68,1.51,z)*(1+.20*math.sin(9*y+44*x))
        elif slot==2:
            v.co.y+=fringe*.006
            v.co.x*=1-.036*ramp(eye+.08,eye+.01,z)
        elif slot==3:
            v.co.x+=.022*ramp(1.64,1.34,z)
        elif slot==4:
            v.co.y+=.020*fringe*ramp(eye+.114,eye+.039,z)
            v.co.x*=1-.063*ramp(eye+.110,eye+.029,z)
        elif slot==5:
            v.co.x+=.051*ramp(.094,.172,y)*ramp(1.686,1.42,z)
        v.co.y-=fringe*(.0015+.0012*math.sin(126*x+57*z))

    # Avoid clipping the sock tops above the trouser cuffs.
    if slot!=3:
        for v in objs['shoes'].data.vertices:
            x,y,z=v.co
            a=.46*ramp(.063,.126,z)
            v.co.x-=a*(x-np.sign(x)*.11)
            v.co.y-=a*(y-.01)
    for v in objs['cloth'].data.vertices:
        x,y,z=v.co
        # Break the ruler-straight silhouette at the elbow, natural waist
        # and cuff. The hidden skin keeps its independent joint weights.
        if slot in (0,3,4):
            arm=ramp(.164,.194,abs(x))
            side=math.copysign(1.,x)
            crease=ramp(.89,1.01,z)*ramp(1.26,1.09,z)
            tuck=crease*(1-arm)
            v.co.x*=1-(.014 if slot==4 else .044)*tuck
            v.co.y+=tuck*(.0032*math.sin(82*z+36*x)+.002*math.cos(110*z-15*x))
            v.co.x+=side*arm*crease*.0037*math.sin(112*z+19*y)
            v.co.z-=ramp(1.27,1.46,z)*ramp(.105,.21,abs(x))*.009
        if slot==3:
            # A longer A-line skirt swings clear of the thighs.
            flare=ramp(.91,.61,z)
            v.co.z-=.038*flare
            v.co.x*=1+.13*flare
            v.co.y+=(y+.01)*.24*flare
        if slot==4 and z>.8:
            # Pull in the jacket at the waist and flare around the vents.
            v.co.x*=1-.048*math.exp(-((z-1.143)/.105)**2)*ramp(.202,.17,abs(x))
    for o in objs.values():o.data.update()


def run():
    uv=atlas(Path(rig.USER_DATA))
    manifest={'version':2,'atlas':'street-people.png','models':[]}
    data=bytearray()
    for profile in CAST:
        i,key,style,male=profile[:4]
        objs=character(profile)
        head=fit_head(objs,i)
        sculpt(objs,i)
        for obj in objs.values(): anatomy(obj)
        m=dict(name='seoul-'+('m' if male else 'f')+f'0{i//2+1}',style=style,
               character=key,fem=not male,top=style,legs={3:'skirt',4:'slacks'}.get(i,'jeans'),
               hair='short' if male else 'long',skinMean=[.6,.38,.27] if male else [.64,.43,.33])
        for far in (False,True):
            verts,idx,eye=bake(profile,objs,uv,far,head)
            if i==2 and not far:
                old=len(verts)
                glasses(verts,idx)
                for k in range(old,len(verts)):
                    (x,y,z),n,_,r,b,w=verts[k]
                    verts[k]=((x,y+eye-1.666,z),n,(.135,.79),r,b,w)
            ease_fingers(verts)
            print('BAKE',key,far,len(verts),len(idx)//3,round(eye,4),flush=True)
            if far:
                m['far']=pack(verts,idx,data)
            else:
                m.update(pack(verts,idx,data))
                m['height']=round(max(v[0][1] for v in verts),5)
                m['eyeY']=round(eye,5)
        manifest['models'].append(m)
    (OUT/'street-people.bin').write_bytes(data)
    (OUT/'street-people.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
    edit_source(manifest,data)

if __name__ == "__main__":
    run()
