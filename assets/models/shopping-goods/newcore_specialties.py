"""Round Lab's Korean 50 mL tube and Frangerie's two breads sold at NewCore Gangnam."""
from math import cos, sin, pi, tau, sqrt
from random import Random

from geometry import model, m, block, rod, lathe, oval, piece


@model
def birchsunscreen():
    colors={'labelBlue':'226ba3','tubeWhite':'e7e8e8','birchWhite':'fcfbfa'}
    for key,color in colors.items():
        if key not in m.palette:
            m.palette[key]=m.material(key,color)
    # Radius in the depth direction falls to the heat-crimped end, while the width increases.
    sections=[(.019,.012,.010),(.025,.014,.0125),(.064,.017,.012),
              (.101,.019,.009),(.122,.021,.005),(.135,.022,.0015)]
    count=48
    verts=[(w*cos(i*tau/count),d*sin(i*tau/count),z) for z,w,d in sections for i in range(count)]
    faces=[(j*count+i,j*count+(i+1)%count,(j+1)*count+(i+1)%count,(j+1)*count+i)
           for j in range(len(sections)-1) for i in range(count)]
    faces.extend([tuple(reversed(range(count))),tuple(range(len(verts)-count,len(verts)))])
    tube=piece('Flexible tapered white tube',verts,faces,'tubeWhite')
    for polygon in tube.data.polygons[:-2]:polygon.use_smooth=True

    def depth(x,z):
        for (z0,w0,d0),(z1,w1,d1) in zip(sections,sections[1:]):
            if z<=z1:
                t=max(0,(z-z0)/(z1-z0))
                w=w0+t*(w1-w0)
                return (d0+t*(d1-d0))*sqrt(max(0,1-(x/w)**2))
        return 0

    def ink(name,outline,color,lift=.00012):
        # A fan follows the curved packaging instead of letting the thin art float in front.
        cx=sum(x for x,z in outline)/len(outline)
        cz=sum(z for x,z in outline)/len(outline)
        points=[(cx,depth(cx,cz)+lift,cz)]
        faces=[]
        n=len(outline)
        for k in range(1,7):
            t=k/6
            for i,(x,z) in enumerate(outline):
                x,z=cx+(x-cx)*t,cz+(z-cz)*t
                points.append((x,depth(x,z)+lift,z))
                j=1+(k-1)*n
                ni=(i+1)%n
                faces.append((0,j+ni,j+i) if k==1 else (j+i-n,j+ni-n,j+ni,j+i))
        me=piece(name,points,faces,color)
        for polygon in me.data.polygons:polygon.use_smooth=True

    def ellipse(name,x,z,rx,rz,color):
        ink(name,[(x+rx*cos(tau*i/32),z+rz*sin(tau*i/32)) for i in range(32)],color)

    lathe('Ribbed white cap',0,0,0,[(.011,0),(.0117,.001),(.012,.019),(.0115,.021)],'birchWhite',.90,40)
    for k in range(32):
        a=tau*k/32
        rod('Cap knurl',[(.0117*cos(a),.0105*sin(a),.002),(.012*cos(a),.0108*sin(a),.018)],.00025,'tubeWhite',5)
    lathe('Blue collar above cap',0,0,.020,[(.012,0),(.0136,.001),(.014,.0045)],'labelBlue',.90)
    block('Sealed seam',0,0,.134,.044,.0035,.004,'tubeWhite',.0006)
    for i in range(-18,19):
        block('Heat-crimp line',i*.00112,.00175,.1345,.00020,.00015,.0033,'stone')
    ellipse('Blue water near the birches',-.0003,.080,.016,.004,'labelBlue')
    ellipse('Smaller water motif',-.011,.096,.0055,.0016,'labelBlue')
    for k,(x,z) in enumerate([(.006,.081),(.009,.080),(.014,.096)]):
        top=.133
        rod('White birch tree',[(x,depth(x,z)+.0004,z),(x-.001,depth(x-.001,.108)+.0005,.108),
            (x+.0015*k,depth(x+.0015*k,top)+.0003,top)],.00095,'birchWhite')
        for j in range(5):
            h=z+(top-z)*(j+.6)/5
            xx=x+.0002*cos(2*j)
            rod('Birch bark markings',[(xx-.00045,depth(xx,h)+.0012,h),(xx+.0003,depth(xx,h)+.0012,h+.00015)],.00018,'ink',5)
    ellipse('Hair of seated figure',-.001,.095,.0018,.0031,'ink')
    ink('Seated figure',[(0,.094),(.002,.091),(.0025,.085),(-.0035,.083),(-.002,.086)],'chalk',.0007)
    for i,(z,w,color) in enumerate([(.061,.010,'ink'),(.058,.014,'ink'),(.053,.020,'labelBlue'),(.041,.011,'ink'),(.037,.005,'ink')]):
        h=.00062 if i<2 else .00035
        for j in range(4):
            x=(j-1.5)*w/4
            ink('Short printed label strokes',[(x-w*.1,z),(x+w*.1,z),(x+w*.1,z+h),(x-w*.1,z+h)],color)


@model
def applebun():
    profile=[(.009,.002),(.026,.003),(.038,.013),(.045,.031),
             (.044,.047),(.037,.059),(.024,.065),(.010,.062),(.002,.055)]
    bun=lathe('Round red yeast rice dough with a sunken crown',0,0,0,profile,'tomato',.96,44)
    for j,(_r,h) in enumerate(profile):
        for i in range(44):
            a=tau*i/44
            v=bun.data.vertices[j*44+i]
            swell=1+.030*cos(5*a+.24)+.016*sin(3*a)
            v.co.x*=swell
            v.co.y*=swell
            if .05<h<.065:v.co.z+=.0014*cos(5*a)
    rod('Chocolate apple stem',[(0,0,.054),(.001,.0003,.064),(.004,0,.075)],.0022,'cocoa')
    leaf=[(.001,0,.064),(-.007,.0004,.068),(-.016,-.003,.068),(-.024,-.001,.071),
          (-.016,.001,.071),(-.009,.003,.070)]
    piece('Edible green leaf',leaf,[(0,1,2),(0,2,3),(0,3,4),(0,4,5)],'pesto')
    rod('Leaf vein',[(.001,0,.064),(-.012,.001,.069),(-.024,-.001,.071)],.0004,'leaf',5)
    # The branch sells this individually dressed in a white fruit net.
    for k in range(12):
        for side in (-1,1):
            points=[]
            for j in range(19):
                z=.0005+.022*j/18
                r=.022+.024*sin(.18+j*pi/51)
                a=tau*k/12+side*.073*j
                points.append((r*cos(a),.96*r*sin(a),z))
            rod('Foam fruit-net strand',points,.0009,'pearl',5)


@model
def soborobun():
    rng=Random(32)
    lathe('Golden Korean streusel bun',0,0,0,[(.030,0),(.048,.007),(.050,.017),
          (.046,.026),(.035,.036),(.019,.042),(.003,.044)],'wheat',.89,40)
    for i in range(90):
        a=i*2.39996
        r=sqrt((i+.5)/90)*.046
        x,d=r*cos(a),r*.89*sin(a)
        z=.009+.036*sqrt(max(0,1-(r/.049)**2))
        size=rng.uniform(.0020,.0043)
        oval('Peanut streusel crumble',x,d,z,size*1.3,size,size*.75,
             ['wheat','toast','cream'][rng.choices(range(3),weights=(6,2,1))[0]],8)
