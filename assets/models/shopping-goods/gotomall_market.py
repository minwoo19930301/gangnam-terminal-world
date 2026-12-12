"""Blender product samples for the numbered stores in goto-visit.js."""
import sys
from math import cos, sin, tau
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build import build
from geometry import arch, badge, basin, block, disc, face_ring, front, lathe, oval, piece, rod


def barsoap():
    # One wrapped cake with a paper belly band and one unwrapped piece on its edge.
    block('Wrapped rectangular soap', -.039, 0, 0, .074, .049, .026, 'cream', .006)
    block('Printed paper band', -.039, 0, -.0005, .024, .050, .027, 'leaf', .0018)
    for x in (-.046, -.037, -.031):
        block('Fine rule on paper seal', x, 0, .0265, .001, .024, .0005, 'chalk')
    block('Rounded unwrapped face soap', .043, 0, 0, .066, .023, .047, 'pearl', .009)
    arch('Small impressed oval seal', .043, .012, .024, .014, .006, .00065, 'cream')


def brassscourer():
    # Interlocking coils build a porous pad with visible open space between the strands.
    oval('Dark brass beneath the weave',0,0,.012,.026,.022,.009,'copper',20)
    for row in range(4):
        rad=.009+.0072*row
        turns=12+row*2
        for layer in range(2):
            pts=[]
            for j in range(turns*7+1):
                a=tau*j/(turns*7)
                t=a*turns+row*.91+layer*1.6
                radius=rad+.0042*cos(t)
                pts.append((radius*cos(a),radius*sin(a)*.87,
                            .008+.009*layer+.0058*sin(t)+.003*sin(2*a+row)))
            rod('Knitted brass strand',pts,.00093,'brass' if (row+layer)%3 else 'copper',4)


def piercingstuds():
    front('Display card',[(-.021,0),(.021,0),(.021,.052),(-.021,.052)],0,.002,'navy',.0016)
    for x in [-.010,.010]:
        for z in [.014,.034]:
            rod('Stud post',[(x,-.003,z),(x,.005,z)],.0012,'steel')
            if z<.02:
                oval('Steel ball',x,.006,z,.0031,.0031,.0031,'silver',12)
            else:
                for i in range(5):
                    a=tau*i/5
                    oval('Petal',x+.0035*cos(a),.006,z+.0035*sin(a),.0019,.0014,.0019,'pearl',12)
                badge('Flower centre',x,.0071,z,.0018,.0018,'gold')


def petleash():
    # A folded length of woven webbing with a looped wrist strap and metal snap.
    for i in range(4):
        face_ring('Coiled tape',0,i*.0022,.081,.043+i*.002,.067,.0027,'turquoise',40)
    face_ring('Wrist loop',-.035,.003,.153,.020,.042,.003,'turquoise')
    block('Stitched reinforced tab',.028,.007,.014,.014,.006,.040,'pesto',.002)
    face_ring('Swivel eye',.028,.008,.012,.005,.006,.0014,'steel')
    face_ring('Spring snap',.028,.008,-.005,.005,.012,.0015,'steel')


def petpuzzleball():
    # A hollow toy with a dispensing opening visible at the top.
    lathe('Hollow rubber ball',0,0,0,[(.015,0),(.027,.007),(.038,.024),(.039,.044),
        (.032,.061),(.016,.072),(.012,.072),(.012,.063)],'turquoise')
    disc('Shadow in treat opening',0,0,.059,.012,.001,'ink')
    for i in range(8):
        a=tau*i/8
        rod('Grip rib',[(r*cos(a),r*sin(a),z) for r,z in [(.03,.01),(.039,.027),
            (.040,.042),(.034,.058)]],.0016,'celadon',6)


def pettreatpouch():
    front('Stand-up treat pouch',[(-.034,0),(.034,0),(.039,.092),(.036,.105),
          (-.036,.105),(-.039,.092)],0,.021,'wheat',.003)
    block('Heat-sealed top edge',0,0,.096,.074,.023,.009,'leaf',.001)
    block('Paper label',0,.011,.029,.057,.001,.05,'cream',.001)
    badge('Paw pad',0,.013,.05,.009,.007,'cocoa')
    for dx,z in [(-.012,.059),(-.005,.065),(.005,.065),(.012,.059)]:
        badge('Paw print',dx,.013,z,.0032,.004,'cocoa')


def silkcalla():
    rod('Bound artificial stem',[(0,0,0),(.007,0,.22),(.018,0,.37)],.0028,'pesto')
    # The spathe is a single overlapping trumpet with a raised pointed tip.
    rows,segments=7,32
    vertices=[]
    for j in range(rows):
        t=j/(rows-1)
        for i in range(segments+1):
            a=-.15+(tau+.32)*i/segments
            r=.004+.032*t*t
            tip=(max(0,cos(a-2.2))**6)*.050*t*t
            vertices.append((.018+r*cos(a),r*sin(a),.33+.069*t+tip))
    faces=[(j*(segments+1)+i,j*(segments+1)+i+1,(j+1)*(segments+1)+i+1,(j+1)*(segments+1)+i)
           for j in range(rows-1) for i in range(segments)]
    piece('Ivory fabric spathe',vertices,faces,'pearl')
    oval('Yellow spadix',.016,0,.374,.004,.004,.026,'saffron')
    piece('Folded foliage',[(.005,0,.14),(-.029,.007,.20),(-.040,0,.287),
          (-.013,-.005,.22),(-.018,.004,.215)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'leaf')


def birkinplant():
    lathe('Nursery pot',0,0,0,[(.039,0),(.055,.085),(.059,.086),(.059,.094)],'copper')
    disc('Potting soil',0,0,.091,.052,.004,'espresso')
    for i in range(7):
        a=i*2.40
        ux,uy=cos(a),sin(a)
        vx,vy=-uy,ux
        h=.14+(i%3)*.027
        base=(ux*.042,uy*.042,h)
        rod('Leaf petiole',[(0,0,.093),(ux*.015,uy*.015,.125),base],.0026,'leaf')
        def leafpoint(t,side):
            width=.024*sin(t*tau/2)
            return (base[0]+ux*t*.069+vx*width*side,base[1]+uy*t*.069+vy*width*side,
                    h+.048*sin(t*2.4)-.006*abs(side))
        verts=[leafpoint(j/8,side) for j in range(9) for side in [-1,0,1]]
        faces=[(j*3+k,j*3+k+1,j*3+k+4,j*3+k+3) for j in range(8) for k in (0,1)]
        piece('Glossy lance-shaped leaf',verts,faces,'pesto')
        for t in (.28,.46,.64):
            for side in (-1,1):
                rod('Cream pinstripe', [leafpoint(t,0),leafpoint(t+.16,side*.84)], .00055,'cream',4)


def bibimnoodles():
    basin(.104,.062,'steel')
    oval('Spicy sauce',0,0,.049,.086,.085,.012,'tomato')
    for j in range(14):
        r=.014+.0044*j
        pts=[(r*cos(i*.16),r*.78*sin(i*.16)+.002*sin(i*.6+j),
              .063+.003*sin(i*.48+j)-.00014*j) for i in range(46)]
        rod('Coiled seasoned noodles',pts,.0025,'tomato' if j%3 else 'copper',5)
    for i in range(5):
        rod('Shredded cucumber',[(-.039+i*.005,-.015,.068),(-.018+i*.004,.024,.074)],.0022,'leaf')
    oval('Sliced boiled egg',.029,.017,.069,.020,.027,.010,'pearl')
    oval('Egg yolk',.029,.017,.078,.011,.013,.004,'saffron')


if __name__=='__main__':
    products=[barsoap,brassscourer,piercingstuds,petleash,petpuzzleball,pettreatpouch,silkcalla,birkinplant,bibimnoodles]
    build({draw.__name__:draw for draw in products}, 'gotomall-market.blend')
