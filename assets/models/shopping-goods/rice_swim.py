"""Three sourced product displays from the Gangnam bakery and swim counters."""
from math import cos, sin, pi, tau
from random import Random

from geometry import model, m, block, oval, rod, piece


@model
def ricecakebox():
    # The maker specifies the dimensions of the three-well box in millimetres.
    width, depth, height = .217, .077, .035
    block('Teal gift lid behind the open tray', .008, -.060, 0, width, depth, .007, 'turquoise', .002)
    for x in [-.073,-.064]:
        block('Fine rules on the lid', x,-.082,.0071,.0006,.014,.00025,'cream')
    for d in [-.089,-.075]:
        block('Fine rules on the lid',-.0685,d,.0071,.0096,.0006,.00025,'cream')
    block('Black gift tray bottom', 0,0,.005,width,depth,.004,'ink',.0016)
    for x in [-width/2+.002, -.0353, .0353, width/2-.002]:
        block('Rounded well divider', x,0,.006,.004,depth,height-.006,'ink',.0015)
    for sign in [-1,1]:
        block('Lacquer tray rim',0,sign*(depth/2-.0017),.007,width,.0034,height-.007,'ink',.0014)
    # Four small honey rice cakes fill the first well, two to each row.
    for i,(dx,d) in enumerate([(-.014,-.013),(.014,-.013),(-.014,.013),(.014,.013)]):
        oval('Hand-formed honey rice cake',-.071+dx,d,.023,.0148,.0152,.013,['rose','chalk','olive','chalk'][i],16)
    rand=Random(104)
    for d in [-.015,.015]:
        block('Golden steamed pumpkin cake',0,d,.009,.058,.027,.025,'saffron',.003)
        for i in range(17):
            x=rand.uniform(-.026,.026); dd=rand.uniform(-.010,.010)
            oval('Crumb on the cut pumpkin cake',x,d+dd,.034,.0013,.0012,.0006,'cream' if i%3 else 'wheat',7)
        block('White glutinous rice cake with beans',.071,d,.009,.057,.026,.025,'chalk',.0023)
        for i in range(6):
            x=.071-.024+i*.0095
            oval('Dark soybean in the sliced rice cake',x,d+rand.uniform(-.003,.003),
                 .0334,.0037,.0031,.0023,'espresso',9)


@model
def swimgoggles():
    if 'goggleBlue' not in m.palette:
        m.palette['goggleBlue']=m.material('goggleBlue','2A498B')
    if 'swimLens' not in m.palette:
        lens=m.material('swimLens','B3D9EA')
        surface=lens.node_tree.nodes.get('Principled BSDF')
        surface.inputs['Alpha'].default_value=.41
        surface.inputs['Roughness'].default_value=.14
        lens.diffuse_color=(*lens.diffuse_color[:3],.41)
        m.palette['swimLens']=lens

    def outline(sign,a,scale,forward):
        # The clear lens tapers out toward the strap and wraps back around the temple.
        u=cos(a)
        x=sign*(.030+.025*u*scale)
        d=.012-.010*u+forward
        z=.021+.0156*sin(a)*scale*(1-.21*u)
        return x,d,z

    def eye_ring(sign,name,slices,color,cap=False):
        sides=32
        vertices=[outline(sign,tau*i/sides,scale,forward) for scale,forward in slices for i in range(sides)]
        faces=[(j*sides+i,j*sides+(i+1)%sides,(j+1)*sides+(i+1)%sides,(j+1)*sides+i)
               for j in range(len(slices)-1) for i in range(sides)]
        if cap:faces.append(tuple(range(len(vertices)-sides,len(vertices))))
        if sign>0:faces=[f[::-1] for f in faces]
        ob=piece(name,vertices,faces,color)
        for f in ob.data.polygons:f.use_smooth=True

    for s in [-1,1]:
        eye_ring(s,'Soft silicone gasket',[(.82,-.007),(1.03,-.011),(1.13,-.009),(1.15,-.006),
                                          (1.02,-.001),(.84,-.003),(.82,-.007)],'ink')
        eye_ring(s,'Blue polycarbonate frame',[(.88,0),(1.04,-.002),(1.07,.001),
                                               (.98,.005),(.83,.003),(.88,0)],'goggleBlue')
        eye_ring(s,'Clear blue optical lens',[(.86,.003),(.67,.0053),(.39,.0063),(.07,.0067)],'swimLens',True)
        block('Strap adjuster',s*.056,-.002,.017,.015,.010,.008,'goggleBlue',.002)
        block('Adjustment slider',s*.060,-.002,.019,.006,.012,.005,'ink',.001)
    rod('Adjustable nose bridge',[(-.012,.020,.021),(-.004,.022,.022),
                                   (.004,.022,.022),(.012,.020,.021)],.0024,'ink',8)
    # Both split silicone bands share their side anchors and separate behind the head.
    for offset in [-1,1]:
        vertices=[]
        for i in range(53):
            a=pi*i/52
            x=.063*cos(a); d=-.005-.125*sin(a); z=.020 + (.0005+.0058*max(0,sin(a))**1.5)*offset
            for r,h in [(0,-.0026),(.0013,-.0026),(.0013,.0026),(0,.0026)]:
                vertices.append((x+r*cos(a),d-r*sin(a),z+h))
        faces=[(i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4) for i in range(52) for j in range(4)]
        band=piece('Flat split silicone head strap',vertices,faces,'ink')
        for f in band.data.polygons:f.use_smooth=True


@model
def swimjammer():
    if 'swimBlack' not in m.palette:
        fabric=m.material('swimBlack','202027')
        fabric.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.61
        m.palette['swimBlack']=fabric
    # Each thigh closes around a leg, then the two rings join at the crotch and
    # continue into a single elliptical hip. This keeps the front panel continuous.
    sides=32
    vertices,faces,materials=[],[],[]
    def row(points):
        start=len(vertices)
        vertices.extend(points)
        return list(range(start,len(vertices)))
    def bridge(low,high,trim=False):
        for i in range(len(low)):
            n=(i+1)%len(low)
            faces.append((low[i],low[n],high[n],high[i]))
            materials.append(int(trim))
    thigh_tops=[]
    for sign in [1,-1]:
        previous=None
        levels=[(.0005,.094,.070,.032),(.012,.094,.072,.034),(.130,.097,.082,.044),
                (.212,.095,.091,.056),(.274,.093,.093,.061)]
        for j,(z,cx,rx,rd) in enumerate(levels):
            points=[]
            for i in range(sides):
                a=tau*i/sides+(pi if sign>0 else 0)
                inner=(1-sign*cos(a))*.5
                points.append((sign*cx+rx*cos(a),rd*sin(a),z-(.036*inner**4 if j==4 else 0)))
            current=row(points)
            if previous is not None:bridge(previous,current,trim=j==1)
            previous=current
        thigh_tops.extend(previous)
    half=2*sides
    previous=thigh_tops
    for z,rx,rd,blend in [(.292,.190,.078,.42),(.327,.184,.078,.88),(.367,.179,.075,1),
                           (.426,.163,.063,1),(.452,.160,.057,1),(.451,.157,.054,1),
                           (.444,.157,.055,1)]:
        points=[]
        for i in range(half):
            a=tau*i/half-pi/2
            x,d,_=vertices[thigh_tops[i]]
            points.append((x*(1-blend)+rx*cos(a)*blend,d*(1-blend)+rd*sin(a)*blend,
                           z-.006*max(0,sin(a))**2))
        current=row(points)
        bridge(previous,current,trim=z>=.444)
        previous=current
    cloth=piece('Continuous compression knit with flat waist and cuffs',vertices,faces,'swimBlack')
    cloth.data.materials.append(m.palette['ink'])
    for face,trim in zip(cloth.data.polygons,materials):
        face.material_index=trim
        face.use_smooth=True
    # The black variant has a subtle tone-on-tone patch on the outer left leg.
    for line in [[(.131,.029,.038),(.146,.026,.044),(.152,.023,.056),(.147,.035,.108)],
                 [(.139,.027,.041),(.155,.021,.049),(.160,.023,.081)]]:
        rod('Tonal lower thigh motif',line,.0016,'ink',6)
