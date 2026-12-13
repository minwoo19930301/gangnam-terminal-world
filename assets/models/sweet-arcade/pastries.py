"""Individual dessert displays in metres. Z=0 on top of the cold shelf."""
from math import sin, cos, tau
from pathlib import Path
import bpy

here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system="METRIC"


def collection(name, offset):
    c=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    c['preview_origin']=(offset,0,0)
    return c


def mesh(name, verts, faces, shades):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,data)
    group.objects.link(obj)
    obj.location=group['preview_origin']
    colors=list(dict.fromkeys(shades))
    for color in colors:
        mat=bpy.data.materials.get(color)
        if not mat:
            mat=bpy.data.materials.new(color)
            mat.diffuse_color=tuple(((int(color[k:k+2],16)/255+.055)/1.055)**2.4 for k in [0,2,4])+(1,)
        data.materials.append(mat)
    for i,p in enumerate(data.polygons):
        p.material_index=colors.index(shades[i])
    return obj


def turned(name,x,y,profile,segments=16,flute=0):
    v=[];f=[];c=[]
    for j,(r,h,col) in enumerate(profile):
        for i in range(segments):
            a=tau*i/segments
            d=r*(1-flute*(i%2))
            v.append((x+d*cos(a),y+d*sin(a),h))
            if j:
                a=(j-1)*segments+i
                b=(j-1)*segments+(i+1)%segments
                f.append((a,b,b+segments,a+segments))
                c.append(col[i%len(col)] if isinstance(col,tuple) else col)
    f.append(tuple(range(len(v)-segments,len(v))))
    c.append(profile[-1][-1])
    mesh(name,v,f,c)


def paper():
    turned("Fluted white patisserie board",0,0,
           [(.103,0,"805431"),(.114,.004,"C0975B"),(.112,.009,"FFF2D7"),
            (.097,.009,"F8E9CF"),(.082,.0095,"C2A67D")],24)


group=collection("SweetCanele",0)
paper()
for x,y in [(-.044,.018),(.044,.018),(0,-.048)]:
    turned("Caramel crust",x,y,[(.04,.01,"6B3317"),(.043,.02,"733016"),
           (.038,.079,("A3511E","733218")),(.033,.087,"C67435"),(.020,.087,"9A421C"),
           (.014,.079,"5A2816")],20,.16)
    if x:
        turned("Chocolate dip",x,y,[(.023,.085,"512817"),(.018,.094,"63381E" if x<0 else "F4DCB4"),
               (.006,.099,"C99653")],10)

group=collection("SweetMangoTart",.38)
paper()
turned("Sable Breton",0,0,[(.084,.01,"9A5721"),(.094,.04,("BD7529","CB8737")),
       (.089,.044,"E8AC5F"),(.083,.045,"B9742D"),(.08,.056,"FFF0C8")],28,.045)
for i in range(9):
    a=tau*i/9
    x,y=.058*cos(a),.058*sin(a)
    turned("Ripe mango",x,y,[(.019,.052,"C77316"),(.023,.066,"EE9512"),
           (.018,.082,"FFBC17"),(.01,.086,"FFD952")],7)
for i in range(4):
    a=tau*i/4+.3
    turned("Custard cream",.022*cos(a),.022*sin(a),[(.019,.056,"F8EACA"),
           (.016,.083,"FFF8E8"),(.009,.095,"FFFDEC")],8,.18)
turned("Blueberry",0,0,[(.01,.084,"342E46"),(.015,.096,"423B51"),(.01,.106,"655B75")],9)

group=collection("SweetBonbons",.76)
paper()
for i in range(3):
    for j in range(3):
        x=(i-1)*.052
        y=(j-1)*.052
        top=["A45631","562F26","EFCA97","99343C"][(i+2*j)%4]
        turned("Pleated cocoa cup",x,y,[(.021,.01,"3B221F"),(.026,.031,("513025","392120")),
               (.021,.032,"8D614C")],12,.09)
        turned("Coated ganache",x,y,[(.021,.031,"491E12"),(.021,.044,top),
               (.017,.053,top),(.006,.057,"D8A654")],8)

group=collection("SweetCroissant",1.14)
paper()
# Folded layers across a bent, tapered roll. Darker seams between the folds.
for side in [-1,1]:
    verts=[];faces=[];materials=[]
    n=10
    path=[(-1,.004),(-.91,.015),(-.78,.018),(-.76,.012),(-.73,.022),
          (-.49,.028),(-.47,.021),(-.44,.031),(-.18,.035),(-.16,.027),
          (-.13,.037),(.13,.037),(.16,.027),(.18,.035),(.44,.031),
          (.47,.021),(.49,.028),(.73,.022),(.76,.012),(.78,.018),(.91,.015),(1,.004)]
    for j,(u,r) in enumerate(path):
        for i in range(n):
            a=tau*i/n
            verts.append((.089*u, side*.041+.046*(.45-u*u)+cos(a)*r*.93,.011+r*(1+sin(a))))
            if j:
                m=(j-1)*n+i;k=(j-1)*n+(i+1)%n
                faces.append((m,k,k+n,m+n))
                materials.append("98431A" if j in (3,6,9,12,15,18) else
                    ["D57A29","E8983C","F2B455","DC8B31","BE6221","AE571B","8C4317","9F5123","A85024","B96725"][i])
    mesh("Laminated butter croissant",verts,faces,materials)

bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'dessert-plates.blend'),compress=True)
