"""Independent MakeHuman cast. Blender 4.3 + MPFB 2.0.18 with system CC0 pack.
Run after blender_seoul_midseason.py (which supplies the knitwear, jeans and trainers).
"""
import sys
import math
from pathlib import Path
import bpy
import numpy as np
import json
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/models/people"
sys.path.insert(0,str(ROOT/"tools"))
sys.argv = [sys.argv[0],"--","--stage","rig"]
# Only the MPFB fitting, retargeting and body-mask helpers; no GLBs or hero textures.
import make_hero_mpfb as rig

def both(key, value):
    return {f"{s}-{key}": value for s in "lr"}

CAST = [
    (0, "jiho", "shirt", 1, 24, .45, .36, .69, "young_asian_male",
     "male_casualsuit01", "shoes06", "short03", "eyebrow008",
     {"head-oval":.31, "chin-width-decr":.2, "chin-prominent-incr":.15,
      "nose-point-width-decr":.37, **both("eye-height2-incr",.26),
      "mouth-scale-horiz-decr":.17,"mouth-angles-up":.12}),
    (3, "sujin", "blouse", 0, 33, .39, .43, .59, "young_asian_female",
     "female_elegantsuit01", "shoes03", "long01", "eyebrow005",
     {"head-round":.21, "chin-height-decr":.2, "chin-width-decr":.32,
      "nose-scale-depth-decr":.31, "mouth-angles-up":.29, **both("cheek-bones-incr",.18),
      **both("eye-height2-incr",.27), **both("eye-bag-decr",.34)}),
    (4, "dongho", "suit", 1, 51, .56, .62, .43, "middleage_asian_male",
     "male_elegantsuit01", "shoes04", "short04", "eyebrow009",
     {"head-fat-incr":.18, "chin-width-incr":.4, "chin-height-incr":.23,
      "nose-point-width-incr":.3, "nose-hump-incr":.19, **both("eye-bag-incr",.16),
      "mouth-scale-horiz-incr":.29, "mouth-upperlip-volume-decr":.32})
]

# The three knitwear looks keep their sewn garments, hands and footwear from
# the first pass. Fit a different MPFB head, eyes, brows and hair to each.
KNITS = [
    (1, "eunseo", "cardigan", 0, 28, .35, .48, .5, "young_asian_female",
     "female_elegantsuit01", "shoes03", "bob02", "eyebrow005",
     {"head-round": .28, "chin-width-decr": .29, "chin-height-decr": .2,
      "mouth-angles-up": .38, **both("eye-height2-incr", .30)}),
    (2, "jaemin", "knit", 1, 39, .54, .59, .48, "young_asian_male",
     "male_casualsuit01", "shoes06", "short02", "eyebrow009",
     {"chin-width-incr": .26, "head-fat-incr": .16, "chin-height-incr": .22,
      "mouth-scale-horiz-incr": .22, "mouth-angles-up": .21, **both("eye-bag-incr", .1)}),
    (5, "yuri", "stripe", 0, 23, .47, .34, .61, "young_asian_female",
     "female_elegantsuit01", "shoes03", "short03", "eyebrow008",
     {"head-oval": .35, "chin-height-incr": .12, "chin-width-decr": .33,
      "nose-point-width-decr": .2, "mouth-angles-up": .28, **both("eye-height2-incr", .18)}),
]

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

from PIL import Image
import bmesh

SIZE=1344
# Reclaim excess resolution from two eye/brow swatches in the middle row.
def atlas(img, folder):
    out=img.copy()
    uv={}
    def put(name, image, x, y, side, kind=''):
        pad=2
        a=np.array(image.convert('RGBA').resize((side-2*pad,)*2,Image.Resampling.LANCZOS))
        if kind:
            lum=a[:,:,:3] @ [.213,.715,.072]
            if kind in ('hair','brows','cloth','shoes'):
                valid=lum[a[:,:,3]>90]
                ref=max(1,np.median(valid)) if len(valid) else 100
                grey=175+59*np.log(np.maximum(1,lum)/ref)
                if name=='donghocloth':
                    # Pinstriped tie, dress shirt and collar occupy the same UV island.
                    y0,x0=np.indices(lum.shape)/lum.shape[0]
                    tie=(x0>.345)&(x0<.495)&(y0<.19)&(lum>52)
                    grey[tie]=np.clip(lum[tie]*.96,50,211)
                if kind=='brows':
                    grey[:]=150
                    a[:,:,3]=np.clip(a[:,:,3].astype(float)*2.5,0,255)
                if kind=='hair':
                    a[:,:,3]=np.clip(a[:,:,3].astype(float)*1.75,0,255)
                a[:,:,:3]=np.clip(grey[:,:,None],84,244)
            if kind not in ('hair','brows'): a[:,:,3]=255
        out.paste(Image.fromarray(np.pad(a,((pad,pad),(pad,pad),(0,0)),mode='edge')),(x,y))
        uv[name]=(x+pad,y+pad,side-2*pad)
    for i,(_,k,_,_,_,_,_,_,skin,suit,shoes,hair,brows,_) in enumerate(CAST):
        if i==1: uv[k+'body']=(899,899,442)
        else:
            p=next((folder/'skins'/skin).glob('*diffuse*.png'))
            put(k+'body',Image.open(p),1120 if i==0 else 448,448 if i==0 else 672,224,'skin')
        put(k+'cloth',Image.open(folder/'clothes'/suit/(suit+'_diffuse.png')),448+224*i,448,224,'cloth')
        for row,(kind,src) in enumerate([('hair',folder/'hair'/hair/(hair+'_diffuse.png')),
                ('shoes',folder/'clothes'/shoes/(shoes+'_diffuse.png')),('brows',folder/'eyebrows'/brows/(brows+'.png'))]):
            pos=3*row+i
            put(k+kind,Image.open(src),672+112*(pos%6),672+112*(pos//6),112,kind)
    put('eyes',Image.open(folder/'eyes/materials/brown_eye.png'),1008,784,112)
    for c in [1,2]:
        put(c,img.crop((448*c,448,448*(c+1),896)),1008+c*112,784,112)
    # Reuse the full-resolution skin and hair tiles from the knitwear atlas.
    for profile,(x,y),brow in zip(KNITS,[(1,0),(0,0),(0,1)],['sujin','dongho','jiho']):
        key=profile[1]
        uv[key+'body']=(3,3,442) if profile[3] else (899,899,442)
        uv[key+'hair']=(224*x+3,448+224*y+3,218)
        uv[key+'brows']=uv[brow+'brows']
    return out,uv

def coord(t,u,v):
    x,y,width=t
    return ((x+width*u)/SIZE,(y+width*v)/SIZE)

def anatomy(obj, part):
    # Remove hidden loose vertices and wires left by MakeHuman's wardrobe masks.
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
def simplify(obj,part,n):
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

def labels(ob,slot):
    # Follow the entire connected skirt or trousers from hem to waist.
    graph=[[] for _ in ob.data.vertices]
    for e in ob.data.edges:
        a,b=e.vertices
        graph[a].append(b)
        graph[b].append(a)
    bottom=set()
    if slot!=0:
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

def sculpt(objs,slot):
    # Sweep asymmetrical fringes up from the eyes; a longer line at the temples.
    for v in objs['hair'].data.vertices:
        x,y,z=v.co
        if slot not in (0,1,5):continue
        t=rig.smooth(.03,.094,-y)*rig.smooth(.09,.045,abs(x))
        v.co.z+=max(0,(1.691 if slot==1 else 1.706)-z)*t*.92
        v.co.y-=.006*t
    if slot in (1,2,5):
        # Keep the complete neck. Narrow its hidden base below the collar line.
        body=objs['body'].data
        rig.delete_faces(body,lambda f,uv:f.calc_center_median().z < 1.431)
        for v in body.vertices:
            x,y,z=v.co
            t=rig.smooth(1.553,1.501,z)
            v.co.x += (np.clip(x,-.048,.048) - x)*t
            v.co.y += (.018-y)*.37*t
            v.co.z -= .032*t
        body.update()
        objs['hair'].data.update()
        return
    for v in objs['body'].data.vertices:
        x,y,z=v.co
        if abs(x)>.145 and .66<z<.865:
            curl=max(0,.801-z)
            v.co.x-=np.sign(x)*curl*curl*3
            v.co.z+=curl*curl*1.2
    # Upper edge of classic leather boots must stay inside the trouser leg.
    if slot!=3:
        for v in objs['shoes'].data.vertices:
            x,y,z=v.co
            a=.44*rig.smooth(.06,.113,z)
            v.co.x-=a*(x-np.sign(x)*.117)
            v.co.y-=a*(y-.01)
    if slot==3:
        # Ease the blouse over the skirt along the waist.
        for v in objs['cloth'].data.vertices:
            x,y,z=v.co
            if .915<z<1.135 and abs(x)<.179:
                w=rig.smooth(1.135,1.02,z)
                if y<-.098: v.co.y-=.006*w
        for v in objs['cloth'].data.vertices:
            x,y,z=v.co
            if z<.85: v.co.y+=.22*(y+.01)*rig.smooth(.85,.62,z)
    for o in objs.values():o.data.update()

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

def bake(profile,objs,uv,far):
    slot,key=profile[:2]
    verts=[];idx=[]
    budget={'body':(2850,940),'cloth':(1900,730),'hair':(880,290),'shoes':(680,240),'eyes':(380,110),'brows':(178,72)}
    head_only = slot in (1,2,5)
    if head_only:
        budget={'body':(1540,371),'hair':(790,234),'eyes':(244,82),'brows':(132,36)}
    for part,limits in budget.items():
        ob=simplify(objs[part],part,limits[far])
        me=ob.data
        me.calc_loop_triangles()
        bottoms=labels(ob,slot) if part=='cloth' else set()
        tile=uv['eyes' if part=='eyes' else key+part]
        shirt=shirt_front(me) if slot==4 and part=='cloth' else set()
        lookup={}
        for f in me.loop_triangles:
            tex=[me.uv_layers.active.data[l].uv for l in f.loops]
            u,v=(tex[0]+tex[1]+tex[2])/3
            role={'body':1,'cloth':3,'hair':2,'brows':2,'shoes':5,'eyes':0}[part]
            if part=='cloth':
                if f.vertices[0] in bottoms:role=4
                if slot==0 and .35<u<.715: role=4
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
    if head_only:
        return verts,idx
    zero=min(p[0][1] for p in verts)
    verts=[((x,y-zero,z),*rest) for (x,y,z),*rest in verts]
    return verts,idx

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

def append_outfit(g, raw, verts, indices):
    """Retain the topology, UVs and skinning of the first pass below the neck."""
    def attribute(name,dtype,k):
        return np.frombuffer(raw,dtype,count=g['vertexCount']*k,offset=g[name]).reshape(-1,k)
    pos = attribute('position','<f4',3)
    normals = attribute('normal','i1',3)/127.
    uvs = attribute('uv','<u2',2)/65535.
    roles = attribute('role','u1',1)[:,0]
    bones = attribute('skinIndex','u1',4)
    weights = attribute('skinWeight','u1',4)
    remap={}
    for face in np.frombuffer(raw,'<u2',g['indexCount'],g['index']).reshape(-1,3):
        i=face[0]
        if roles[i] in (0,2) or (roles[i]==1 and pos[i,1]>1.3):
            continue
        for j in face:
            if j not in remap:
                remap[j]=len(verts)
                verts.append((pos[j],normals[j],uvs[j],roles[j],bones[j],weights[j]))
            indices.append(remap[j])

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
            rim.append([((.037+x*w)*sign,1.666+y*h,.107-.007*x)
                        for w,h in [(.028,.020),(.031,.023)]])
        for i,(a,b) in enumerate(rim):
            c,d=rim[i-1]
            quad(c,d,b,a)
        quad((.067*sign,1.669,.101),(.067*sign,1.673,.101),
             (.081*sign,1.672,-.01),(.081*sign,1.668,-.01))
    quad((-.009,1.67,.114),(-.009,1.674,.114),(.009,1.674,.114),(.009,1.67,.114))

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
    from blender_seoul_midseason import save_blend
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
    image=bpy.data.images.load(str(OUT/'street-people.png'),check_existing=False)
    bpy.context.preferences.filepaths.save_version=0
    save_blend(sources,image,OUT/'seoul-midseason.blend')

def run():
    base=OUT
    manifest=json.loads((base/'street-people.json').read_text())
    assert manifest['models'][0]['style']=='denim','run blender_seoul_midseason.py first'
    raw=(base/'street-people.bin').read_bytes()
    img,uv=atlas(Image.open(base/'street-people.png'),Path(rig.USER_DATA))
    data=bytearray()
    for i,m in enumerate(manifest['models']):
        profile=next(p for p in CAST+KNITS if p[0]==i)
        key,style=profile[1:3]
        objs=character(profile)
        sculpt(objs,i)
        for part,obj in objs.items(): anatomy(obj,part)
        for far in (False,True):
            verts,idx=bake(profile,objs,uv,far)
            if profile in KNITS:
                append_outfit(m['far'] if far else m,raw,verts,idx)
            if i==2 and not far:
                glasses(verts,idx)
            ease_fingers(verts)
            print(key,far,len(verts),len(idx)//3,flush=True)
            if not far:
                m['height']=round(max(v[0][1] for v in verts),5)
            (m['far'] if far else m).update(pack(verts,idx,data))
        m.update(style=style,character=key,top=style,legs={3:'skirt',4:'slacks'}.get(i,'jeans'))
    a=np.asarray(img).copy()
    # Two least significant bits of grey are below the shader's fabric contrast.
    grey=(a[:,:,0]==a[:,:,1]) & (a[:,:,1]==a[:,:,2])
    a[grey,:3]&=252
    img=Image.fromarray(a)
    img.save(OUT/'street-people.png',optimize=True)
    (OUT/'street-people.bin').write_bytes(data)
    (OUT/'street-people.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')

    edit_source(manifest,data)

run()
