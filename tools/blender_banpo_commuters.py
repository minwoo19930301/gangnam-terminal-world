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

# Hand authored millimetres in the head's local bind space. Each eye is an
# opening cut in the skull, with an independent curved eye behind the lids.
# Cheek and jaw radii, forehead depth, tip prominence, eye-to-chin length,
# eye spacing, half opening, upper and lower lid, canthal tilt, mouth, smile.
HEADS = [
    (73,54,91,18,113,31,14.4,4.4,3.0,1.1,24,.9),
    (70,51,74,16,108,30,14.0,4.6,3.0,1.5,24,1.8),
    (76,58,94,16,114,32,13.8,4.1,3.0,.9,25,2.2),
    (72,53,68,17,110,31,14.3,4.5,3.0,1.2,24,2.0),
    (75,57,97,19,116,32,14.6,4.1,2.9,.8,25,1.4),
    (70,52,75,15,110,31,14.0,4.6,3.0,1.4,23,1.6),
]


def sculpt_head(slot,eye,far,verts,indices):
    """Build skull, orbital rims, lid creases, corneas and pinnae in Blender.
    On these vertices the two 16-bit UV words store RGB and a signed lid
    displacement. The eye surface uses its local millimetres instead."""
    cheek,jaw,front,nose,length,pupil,width,upper,lower,tilt,mouth,smile=HEADS[slot]
    male=slot in (0,2,4)
    age=[.15,.06,.65,.32,.96,.07][slot]
    skin=np.array([(215,167,146),(234,188,169),(215,162,142),
                   (229,177,160),(198,145,126),(230,178,161)][slot],float)
    lip=np.array([(179,101,93),(209,113,111),(163,88,75),
                  (180,79,80),(157,82,69),(205,92,101)][slot],float)
    hair=np.array([49,38,36],float)
    def bell(x):return math.exp(-x*x)
    def mix(a,b,t):return a+(b-a)*min(1,max(0,t))
    def rgba(color,travel=0):
        r,g,b=np.rint(np.clip(color,0,255)).astype(int)
        ticks=round(travel*16)
        assert -128<=ticks<=127
        return ((256*r+g)/65535,(256*b+128+ticks)/65535)
    # Width, midline anterior surface and occipital depth by cross-section.
    # The bottom loops turn under the jaw and disappear inside the neck.
    rows=[
        (-126,34,26,-41),(-120,39,front-29,-45),(-115,43,front-13,-52),
        (-110,47,front-6,-64),(-103,49,front-4,-67),(-96,jaw*.93,front-3,-69),
        (-89,jaw,front-3,-70),(-83,jaw+2,front-2,-73),
        (-80,jaw+4,front+1,-74),(-77,jaw+5,front+1,-76),
        (-73,jaw+6,front+1,-79),(-72,jaw+6,front+1,-80),
        (-71,jaw+6,front+1,-81),(-68,jaw+7,front+1,-82),
        (-64,jaw+8,front+1,-83),(-60,jaw+9,front,-85),
        (-54,cheek*.93,front,-88),(-50,cheek*.947,front,-90),
        (-47,cheek*.96,front,-92),(-44,cheek*.966,front,-94),
        (-40,cheek*.98,front,-98),(-36,cheek*.989,front,-99),
        (-30,cheek,front,-102),(-22,cheek,front,-105),
        (-14,cheek*.995,front-.5,-108),(0,cheek*.98,front-2,-111),
        (15,cheek*.979,front+2,-113),(19,cheek*.979,front+2,-114),
        (23,cheek*.979,front+2,-114),(27,cheek*.977,front+2,-114),
        (31,cheek*.977,front+1,-114),(48,cheek*.95,front-1,-109),
        (65,cheek*.9,front-7,-102),(82,cheek*.76,front-16,-88),
        (96,cheek*.54,front-31,-62),(105,cheek*.3,front-53,-42),
        (109,2,1,-4)]
    arc=[0,3,6,9,12,16,20,24,28,32,36,40,45,51,60,70,82,98,116,136,158,180]
    start,end=3,13
    if far:
        rows=[rows[j] for j in (0,3,5,9,11,13,17,20,23,24,25,26,28,31,33,35)]
        arc=[0,9,26,51,70,92,120,150,180]
        start,end=1,3
    arc=[math.radians(a) for a in [-a for a in arc[-2:0:-1]]+arc]
    center=arc.index(0.)
    ring=len(arc)
    points=[]; faces=[]; paint=[]
    def add(p,color,travel=0,uv=None):
        points.append(tuple(p))
        paint.append((0,rgba(color,travel)) if uv is None else (7,uv))
        return len(points)-1
    def join(a,b,sign=1):
        for k in range(len(a)):
            n=(k+1)%len(a)
            faces.extend([(a[k],a[n],b[n])[::sign],(b[n],b[k],a[k])[::sign]])
    sections={}
    for h,w,d,back in rows:
        if -128<h<-48:
            w=float(np.interp(h,[-127,-110,-98,-86,-72,-56,-48],
              [34,44,jaw-4,jaw+2,jaw+7,cheek*.915,cheek*.95]))
        w*=1-.076*ramp(24,92,h)
        row=[]
        for t in arc:
            c=math.cos(t)
            x=w*math.sin(t)
            a=abs(x)
            z=-10+(d+10)*max(c,0)**(.73+.22*ramp(-29,-95,h))+(back+10)*max(-c,0)
            # Compress the mandibular angles slightly on the lower jaw.
            x*=1.-(.014 if slot in (2,4) else .008)*bell((h+88)/15)*ramp(.6,.1,c)
            y=h*(length/120 if h<0 else (1 if male else .94))
            y+=ramp(-74,-126,h)*ramp(1.05,-.19,c)*13
            y+=ramp(-84,-117,h)*ramp(-.1,.89,c)*(2.+7.8*min(1.,(x/40.)**2))
            # Shorter midface, with a longer transition into the chin.
            y+=ramp(-14,-72,h)*ramp(-106,-77,h)*3.8*ramp(.2,.8,c)
            y+=ramp(-78,-115,h)*ramp(.86,-.2,c)*(1.8 if not male else .4)
            if slot in (2,4):
                x*=1.-.035*bell((h+88)/19.)*ramp(.7,.1,c)
            y-=ramp(45,109,h)*(6 if male else 9)
            z-=ramp(15,86,h)*7
            color=skin.copy()
            if c>0:
                # Nasal bone, lateral cartilage, alae, and the recess of each
                # nostril on the underside. Shape the philtrum below the septum.
                f=ramp(.04,.58,c)
                wing=bell((a-14.1)/5.7)*bell((h+43)/6.8)
                naris=bell((a-10)/4.75)*bell((h+47-.3*(a-10))/2.2)
                cheekbone=bell((a-44)/18)*bell((h+24)/19)
                hollow=bell((a-31)/18)*bell((h+1)/13)
                crease=bell((a-(19+.40*(-h-48)))/4.2)*bell((h+60)/16)
                bridge=bell(x/12.3)*bell((h+23)/19)
                tip=bell((h+40.5)/11.6)*bell(x/12.5)
                # Broad nasal sidewalls taper beneath the alae. Move the
                # columella forward and set the philtrum into the muzzle.
                z+=f*(nose*.86*tip+11.8*bridge+9.6*wing-4.9*naris
                      +2.3*bell(x/13)*bell((h-1)/17)
                      +4.5*bell(x/5.0)*bell((h+47)/6.2)
                      +3.8*bell(x/14)*bell((h+59)/11)
                      +.8*bell((a-4)/2.6)*bell((h+59)/6)
                      +3.3*bell((a-32)/19)*bell((h-14)/10)
                      -6*hollow+5.6*cheekbone-(1.1+age*1.9)*crease
                      -1.9*bell((a-53)/12)*bell((h+49)/16)
                      +2.0*bell((a-31)/11)*bell((h+56)/18)
                      +2.0*bell(x/18)*bell((h+73)/15)
                      -2.0*bell(x/16)*bell((h+86)/6)
                      +3.0*bell(x/27)*bell((h+100)/11))
                color+=f*(np.array([6,-4,-5])*(tip+cheekbone)
                          -11*hollow-(6+14*age)*crease-8*wing+3*bridge)
                color-=32*bell((a-18)/3.7)*bell((h+44)/6)+11*bell((a-12)/5.2)*bell((h+23)/17)
                color+=6*bell(x/7)*bell((h+35)/14)
                color=mix(color,np.array([40,18,17]),naris*1.28)
                # Mouth loops narrow toward the commissures. The upper lip
                # has two peaks, the lower lip a single, broader cushion.
                q=a/(mouth+1.4)
                closed=1-ramp(.63,1.06,q)
                bow=bell((a-6)/4)-.72*bell(a/3.5)
                y+=bell((h+72)/10)*(smile*bell((q-.99)/.45)+bow*.56)
                y+=bell((h+65)/4)*bow*.81+.51*bell((h+72)/6)*x/30
                seam=bell((h+72)/.94)
                up=bell((h+68)/3.4)
                down=bell((h+76)/4.4)
                z+=closed*(2.55*up+2.8*down-1.3*seam)
                z-=2.0*bell((a-mouth)/4.6)*bell((h+72)/4)
                tint=(.88 if not male else .74)*closed
                color=mix(color,lip*(1.+.08*down-.05*up),tint*(up+down+.51*seam))
                color=mix(color,np.array([71,41,39]),seam*(1-ramp(.82,1.06,q))*.89)
                color-=13*bell((h+84)/3)*bell(x/17)
                # An arched ridge with diffuse fine hairs and tapering tails.
                brow=bell((a-33)/20)**.6
                y+=bell((h-23)/8)*(2.8*bell((a-42)/14)-1.9*bell((a-14)/10)-4.3)
                z+=brow*bell((h-23)/5)*1.4
                density=bell((h-23)/(4.7 if male else 3.6))
                color=mix(color,hair,.27*(1-ramp(39,59,a))*ramp(9,21,a)*density*f)
            if h<-52:
                color=mix(color,skin,.95*ramp(.87,.46,c))
            color*=1-.23*ramp(-108,-132,h)
            color=mix(color,hair,ramp(65,82,h))
            row.append(add((x,y,z),color))
        if sections:
            prev=sections[last]
            for k in range(ring):
                # Rectangular socket boundary is shared by the first lid loop.
                if h in (0,15) and start<=abs(k+.5-center)<end:continue
                n=(k+1)%ring
                faces.extend([(prev[k],prev[n],row[n]),(row[n],row[k],prev[k])])
        sections[h]=row
        last=h

    # Shape the two lids independently. Inner rings slide vertically over the
    # cornea when closed. The brow and socket rim never move during a blink.
    for sign in (-1,1):
        def edge(y,k):return sections[y][center+sign*k]
        border=([edge(0,end)]+[edge(15,k) for k in range(end,start-1,-1)]
                +[edge(0,start)]+[edge(-14,k) for k in range(start,end+1)])
        orbit=[]
        for k,b in enumerate(border):
            t=k*math.tau/len(border)
            u=math.cos(t); v=math.sin(t)
            x=pupil+width*u
            y=tilt*u-.69+(upper if v>=0 else lower*1.09)*v*(1-.55*u*u)
            y+=.11*sign*v-.24*u*v
            y-=.43*bell((u+.97)/.16)
            z=front-7.6-5.6*u*u-3.6*u-.036*y*y
            orbit.append((np.array([x*sign,y,z]),np.array(points[b]),v,u))
        last=border
        folds=[(.61,.3,.91,0),(.36,.36,.85,.16),(.23,1.15,.91,.36),
               (.148,1.47,.91,.64),(.063,1.15,.52,.92),(0,.48,.46,1)]
        if far:folds=[(.19,1.3,.69,.48),(0,.5,.39,1)]
        for reach,rise,shade,motion in folds:
            row=[]
            for p,b,v,u in orbit:
                # Radial interpolation preserves a smooth canthus without
                # inheriting the shape of the surrounding rectangular grid.
                pt=mix(p,b,reach*reach)
                lift=reach*(1.-reach)
                pt[0]+=lift*10*u*sign
                pt[1]+=lift*12*v
                pt[2]+=rise*(.45+.55*abs(v))
                cast=shade if v>0 else mix(shade,1.,.54)
                color=skin*cast
                if v<0:color+=np.array([5,-6,-6])
                if u<-.85:color=mix(color,lip,.45)
                if v>0 and reach<.06:color*=.42 if male else .28
                if v<0 and reach<.07:color*=1.075
                if reach<.18:color*=1-.16*u*u
                travel=(tilt*u-1.47-.43*bell((u+.97)/.16)-p[1])*motion
                row.append(add(pt,color,travel))
            join(last,row,sign)
            last=row
        # Separate compound convex eye. Physical coordinates centre the iris
        # on the corneal apex even as the eyelids cover the sclera.
        skirt=[]
        for p,b,v,u in orbit:
            # Tuck the skin under the fixed rim so no background is visible
            # when looking across the bridge of the nose.
            skirt.append(add(p,skin*.54,(tilt*u-1.47-.43*bell((u+.97)/.16)-p[1])))
        join(last,skirt,sign)
        last=None
        for scale in ([1,.72,.40] if not far else [1]):
            row=[]
            for p,b,v,u in orbit:
                x=width*u*scale
                y=p[1]*scale
                z=front-7.6-5.6*(x/width)**2-3.6*x/width-.036*y*y
                row.append(add(((pupil+x)*sign,y,z),skin,uv=(.5+sign*x/40,.5+y/40)))
            if last:join(last,row,sign)
            last=row
        apex=add((sign*pupil,0,front-7.6),skin,uv=(.5,.5))
        for j,b in enumerate(last):faces.append((b,last[(j+1)%len(last)],apex)[::sign])
        n=12 if not far else 6
        last=None
        for rad,spread in ([(1.15,-6),(1,2),(.78,8),(.49,3),(.08,4)] if not far else [(1,-5),(.8,6),(.06,3)]):
            row=[]
            for k in range(n):
                a=2*math.pi*k/n
                t=math.cos(a); h=math.sin(a)
                y=-22+28*rad*h
                x=cheek-2+rad*t*10+.10*(y+20)+spread*.45
                z=-3-rad*t*9+spread
                color=skin*(.83+.015*spread)+np.array([8,-2,-4])
                row.append(add((x*sign,y,z),color))
            if last:join(last,row,sign)
            last=row
    # Fair the angles of the jaw and nape. Preserve the supporting loops
    # around mouth and nose and leave all eyelid topology untouched.
    if not far:
        base=np.array(points[:len(rows)*ring]).reshape(-1,ring,3)
        for _ in range(3):
            mean=sum(np.roll(base,t,axis=ax) for t in (-1,1) for ax in (0,1))*.25
            for j,(h,*_) in enumerate(rows[1:-1],1):
                angle=ramp(-45,-74,h)
                outer=np.clip((np.abs(base[j,:,0])-27.)/16.,0.,1.)
                base[j]+=((mean[j]-base[j])*(angle*.81)*outer[:,None])
        points[:len(rows)*ring]=base.reshape(-1,3).tolist()
    # Close the underside of the skull inside the neck. The upper cap sits
    # under the scalp. Skip vertices orphaned when cutting eye openings.
    for row,flip in ((sections[rows[0][0]],-1),(sections[rows[-1][0]],1)):
        for j in range(1,len(row)-1):faces.append((row[0],row[j],row[j+1])[::flip])
    kept=sorted({i for tri in faces for i in tri})
    remap={old:i for i,old in enumerate(kept)}
    points=[points[i] for i in kept]
    paint=[paint[i] for i in kept]
    faces=[tuple(remap[i] for i in tri) for tri in faces]
    surface=bpy.data.meshes.new('Sculpted head')
    surface.from_pydata([(x*.001,eye+y*.001,z*.001) for x,y,z in points],[],faces,shade_flat=False)
    surface.update()
    offset=len(verts)
    for p,(part,uv) in zip(surface.vertices,paint):
        verts.append((tuple(p.co),tuple(p.normal),uv,part,(5,0,0,0),(255,0,0,0)))
    indices.extend(offset+i for face in faces for i in face)
    bpy.data.meshes.remove(surface)


def side_part(eye,verts,indices):
    """Short temple locks under Jaemin's swept-up hair. Fill the space
    between the ear and the front parting with opaque hair at both LODs."""
    for sign in (-1,1):
        rings=[(18,74,30),(33,75,43),(46,76,54),(58,71,62),(64,58,73),(71,40,80),(76,12,86)]
        for j,(y,x,z) in enumerate(rings):
            for h,w,d in [(0,0,0),(8,4,-9),(20,5,-19),(29,-2,-24)]:
                p=((x+w)*sign*.001,eye+(y+h)*.001,(z+d)*.001)
                n=Vector((sign*x,y+h*.6,z+d)).normalized()
                verts.append((p,tuple(n),(.135,.79),2,(5,0,0,0),(255,0,0,0)))
                k=len(verts)-1
                if h and j:
                    indices.extend([k-5,k-4,k,k,k-1,k-5][::sign])


def bake(profile,objs,uv,far):
    slot,key=profile[:2]
    verts=[];idx=[]
    budget={'body':(1460,470),'cloth':(1850,700),'hair':(860,325),'shoes':(610,210)}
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
    sculpt_head(slot,objs['eyes']['eye_height'],far,verts,idx)
    if slot==2 and not far:side_part(objs['eyes']['eye_height'],verts,idx)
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
            rim.append([((.035+x*w)*sign,1.666+y*h,.102-.006*x)
                        for w,h in [(.026,.0175),(.028,.0195)]])
        for i,(a,b) in enumerate(rim):
            c,d=rim[i-1]
            quad(c,d,b,a)
        quad((.062*sign,1.669,.096),(.062*sign,1.673,.096),
             (.081*sign,1.672,-.01),(.081*sign,1.668,-.01))
    quad((-.009,1.67,.108),(-.009,1.674,.108),(.009,1.674,.108),(.009,1.67,.108))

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
        xx*=1-.31*collar
        zz-=(zz+.017)*.27*collar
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
    rig.delete_faces(body,lambda f,uv: f.calc_center_median().z > eye-.093)
    if custom:
        # Preserve the independently rigged hands all the way into the new
        # sleeves. Only the concealed hips, legs, torso and shoulders go.
        leg={v.index for v in body.vertices if any(g.group in (10,11,12,13,18,19,20,21) and g.weight>.02 for g in v.groups)}
        rig.delete_faces(body,lambda f,uv: any(v.index in leg for v in f.verts) or f.calc_center_median().z < 1.432 and
                         not (.6<f.calc_center_median().z<.953 and abs(f.calc_center_median().x)>.152))
    for v in body.vertices:
        x,y,z=v.co
        if custom and 1.4<z<1.56:
            u=ramp(1.564,1.499,z)
            v.co.x+=(max(-.047,min(.047,x))-x)*u
            v.co.y+= (.017-y)*u*.36
            v.co.z-=u*.025
        # Discard the old chin by bringing the junction inside the neck.
        if z>eye-.146:
            f=ramp(eye-.146,eye-.108,z)
            scale=min(1,.042/max(.001,math.hypot(x,y-.009)))
            v.co.x*=(1-f)+f*scale
            v.co.y=.009+(v.co.y-.009)*((1-f)+f*scale)
            v.co.z+=f*.013
    for v in objs['hair'].data.vertices:
        x,y,z=v.co
        front=ramp(.048,.091,-y)
        crown=ramp(1.69,1.79,z)
        side=math.sin(9*y+44*x)
        if slot==0:
            v.co.x+=crown*.011
            v.co.z+=.006*crown-.012*front*math.exp(-((x-.021)/.03)**2)
        elif slot==1:
            v.co.z-=.027*ramp(1.68,1.51,z)*(1+side*.36)
            v.co.y+=.015*ramp(1.64,1.53,z)
        elif slot==2:
            v.co.z+=.005*crown
        elif slot==3:
            v.co.x+=.022*ramp(1.64,1.34,z)
        elif slot==4:
            v.co.z+=front*.004-.003*crown
            v.co.y+=front*.018*ramp(eye+.11,eye+.03,z)
        else:
            v.co.x+=.051*ramp(.094,.172,y)*ramp(1.686,1.42,z)
        if slot in (1,3):
            fringe=(1-ramp(.042,.077,abs(x)))*ramp(.028,.074,-y)
            top=eye+.041-.013*abs(x)/.054+.006*math.cos(63*x)
            v.co.z+=max(0,top-v.co.z)*fringe
            v.co.x+=.014*fringe*(-1 if x<.02 else 1)*ramp(eye+.085,eye,z)
        v.co.y-=front*(.002+.0015*math.sin(126*x+57*z))
        if slot in (2,3,5):
            v.co.x*=1+(.035 if slot==5 else .085)*ramp(1.61,1.72,z)
            v.co.z+=(.004 if slot==5 else .009)*ramp(1.65,1.72,z)
            v.co.y-=front*.004
        if slot==0:
            v.co.z-=front*.019*ramp(.02,.055,abs(x))
            v.co.y+=front*.021*ramp(eye+.10,eye+.05,z)
        if slot in (2,3,5):
            # Fit the anterior hairline to the forehead at the temples,
            # tapering the offset toward the crown and back of the head.
            roots=ramp(.029,.077,-v.co.y)*ramp(eye+.102,eye+.055,v.co.z)
            v.co.y+=roots*(.012 if slot==2 else .036 if slot==5 else .015)
            v.co.z-=roots*(.010 if slot==2 else .014 if slot==5 else .005)
        if slot==2:
            v.co.x*=1-.048*ramp(eye+.1,eye+.04,z)
            v.co.y+=.008*ramp(.018,.065,-y)*ramp(eye+.08,eye+.05,z)
            v.co.x*=1-.056*ramp(eye+.091,eye+.038,z)*ramp(.011,.043,-y)
        if slot==3:
            v.co.x*=1-.065*ramp(eye+.1,eye-.02,z)*ramp(.006,.049,-y)
        if slot==1:
            v.co.x*=1-.11*ramp(1.725,1.53,z)
            v.co.y+=.021*front
            v.co.z+=.009*front*ramp(eye+.087,eye+.034,z)
            v.co.y+=.007*front*math.exp(-((z-eye-.045)/.012)**2)

    # Avoid clipping the sock tops above the trouser cuffs.
    if slot!=3:
        for v in objs['shoes'].data.vertices:
            x,y,z=v.co
            a=.46*ramp(.063,.126,z)
            v.co.x-=a*(x-np.sign(x)*.11)
            v.co.y-=a*(y-.01)
    for v in objs['cloth'].data.vertices:
        x,y,z=v.co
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
        sculpt(objs,i)
        for obj in objs.values(): anatomy(obj)
        m=dict(name='seoul-'+('m' if male else 'f')+f'0{i//2+1}',style=style,
               character=key,fem=not male,top=style,legs={3:'skirt',4:'slacks'}.get(i,'jeans'),
               hair='short' if male else 'long',skinMean=[.6,.38,.27] if male else [.64,.43,.33])
        for far in (False,True):
            verts,idx,eye=bake(profile,objs,uv,far)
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

run()
