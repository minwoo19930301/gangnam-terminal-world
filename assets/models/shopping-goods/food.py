"""Small food models with separate editable crusts, fillings, toppings and crockery."""
from math import cos, sin, pi, tau
from random import Random
from geometry import model, lathe, ring, block, rod, piece, oval, disc, dish, basin


@model
def coffee():
    lathe('Glazed demitasse cup',0,0,0,[(.026,0),(.031,.004),(.040,.042),(.044,.063),(.041,.065),(.037,.057)],'chalk')
    rod('Porcelain handle',[(.038+ .023*sin(pi*i/16),0,.035+.021*cos(pi*i/16)) for i in range(17)],.005,'chalk')
    disc('Crema',0,0,.057,.039,.002,'toast')
    for i in range(5):
        r=.008+i*.0027
        rod('Foamed milk rosetta',[(r*sin(tau*j/24),r*.54*cos(tau*j/24)+.012-i*.005,.0595) for j in range(25)],.00135,'cream')
    rod('Rosetta stem',[(0,-.020,.060),(.002,.018,.060)],.0015,'cream')


@model
def tea():
    lathe('Stoneware tea bowl',0,0,0,[(.022,0),(.026,.004),(.032,.008),(.039,.043),(.038,.051),(.036,.052),(.033,.045)],'celadon')
    disc('Brewed tea',0,0,.043,.034,.002,'amber')
    rod('Tea bag string',[(0,.017,.045),(.013,.036,.052),(.019,.039,.026)],.00065,'cream')
    block('Folded paper tea tag',.019,.039,.014,.014,.001,.014,'pesto',.001)


@model
def bottle():
    lathe('Tapered drink bottle',0,0,0,[(.025,0),(.03,.005),(.03,.105),(.027,.122),(.014,.135),(.012,.151)],'amber')
    lathe('Printed paper wrap',0,0,.034,[(.0303,0),(.0303,.056)],'chalk')
    lathe('Bottle cap',0,0,.148,[(.014,0),(.014,.010),(.012,.012)],'pesto')
    for h in [.036,.083]:
        ring('Label rule',0,0,h,.0304,.0007,'gold')
    oval('Leaf on the label',0,.0307,.064,.008,.001,.011,'pesto')


@model
def bagel():
    crust=ring('Golden plain bagel crust',0,0,.018,.040,.018,'wheat',.97,56)
    for vertex in crust.data.vertices:
        vertex.co.z *= .84
    rand=Random(44)
    for i in range(16):
        a=rand.uniform(0,tau);b=rand.uniform(.70,2.1);r=.040+.018*cos(b)
        oval('Small baked blister',r*cos(a),r*sin(a)*.97,(.018+.018*sin(b))*.84,
             .0015,.0011,.0006,'wheat',8)


@model
def pastry():
    # A tapered and laminated crescent; transverse ridges follow the roll rather than the counter.
    v=[];faces=[];rows=62;cols=16
    for i in range(rows):
        t=i/(rows-1);angle=-1.1+2.2*t
        center=(.063*sin(angle),.052*(1-cos(angle)))
        radius=.004+.021*(sin(pi*t)**.63)*(.86+.14*cos(tau*t*7))
        for j in range(cols):
            q=tau*j/cols
            v.append((center[0]-sin(angle)*radius*cos(q),center[1]+cos(angle)*radius*cos(q),radius*(.86+.86*sin(q))))
    for i in range(rows-1):
        for j in range(cols): faces.append((i*cols+j,(i+1)*cols+j,(i+1)*cols+(j+1)%cols,i*cols+(j+1)%cols))
    faces += [tuple(reversed(range(cols))),tuple(range((rows-1)*cols,rows*cols))]
    obj=piece('Laminated crescent',v,[tuple(reversed(face)) for face in faces],'wheat')
    from geometry import m
    obj.data.materials.append(m.palette['toast'])
    for poly in obj.data.polygons[:-2]:
        poly.use_smooth=True
        if (poly.index//cols)%9==4 and sin(tau*(poly.index%cols)/cols)>.27: poly.material_index=1


@model
def cake(fruit='berry'):
    dish(.070)
    for z,h,c in [(.005,.014,'wheat'),(.019,.008,'cream'),(.027,.013,'wheat'),(.040,.009,'chalk')]:
        a=[(-.043,-.03),(.043,-.03),(0,.061)]
        piece('Sponge and whipped cream layer',[(x,y,z+k*h) for k in range(2) for x,y in a],
              [(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],c)
    for x,d in [(-.021,-.013),(.018,-.013),(0,.016)]:
        if fruit=='fig':
            oval('Fig skin',x,d,.056,.013,.008,.012,'wine')
            oval('Fig flesh',x,d+.006,.057,.010,.003,.009,'coral')
            for i in range(7):
                a=i*2.4
                oval('Fig seed',x+.006*cos(a),d+.009,.057+.005*sin(a),.0007,.0004,.0008,'cream',8)
        else:
            oval('Berry',x,d,.056,.010,.009,.012,'tomato')
            oval('Calyx',x,d,.067,.007,.006,.002,'pesto')


@model
def icecream():
    lathe('Rolled wafer cone',0,0,0,[(.002,0),(.026,.085),(.028,.093),(.027,.095)],'wheat')
    for sign in (-1,1):
        for k in range(9):
            pts=[]
            for i in range(16):
                t=i/15; r=.003+.024*t
                a=t*2.7*sign+tau*k/9;pts.append((r*cos(a),r*sin(a),.004+.087*t))
            rod('Waffle lattice',pts,.0007,'toast',4)
    oval('Milk gelato',0,0,.109,.033,.032,.029,'cream')
    for i in range(9):
        a=tau*i/9;oval('Folded scoop edge',.026*cos(a),.026*sin(a),.093,.008,.008,.006,'cream',12)
    oval('Pistachio gelato',-.003,.002,.144,.028,.026,.025,'olive')


@model
def candy():
    rod('Paper stick',[(0,.001,0),(0,.001,.084)],.0022,'chalk')
    oval('Round sugar lollipop',0,0,.093,.026,.008,.026,'coral')
    rod('Spiral sugar stripe',[(.0015*i/8*cos(i*.12),.0081,.093+.0015*i/8*sin(i*.12)) for i in range(118)],.0017,'cream')


@model
def chocolate():
    block('Open presentation box',0,0,0,.118,.080,.015,'cocoa',.002)
    block('Lined insert',0,0,.014,.112,.074,.002,'gold',.001)
    for i in range(3):
        for j in range(2):
            x=(i-1)*.035;d=(j-.5)*.033
            lathe('Fluted bonbon paper',x,d,.016,[(.010,0),(.016,.011)],'espresso',1,14)
            oval('Praline',x,d,.028,.013,.012,.010,['cocoa','toast','cream'][(i+j)%3])
            for n in (-1,0,1):
                rod('Piped ganache',[(x-.007,d+n*.003,.035),(x,d+n*.003+.001,.038),(x+.007,d+n*.003,.035)],.0008,'cream' if j else 'copper')


@model
def burger():
    lathe('Toasted heel',0,0,0,[(.042,0),(.054,.005),(.055,.018)],'wheat')
    lathe('Grilled patty',0,0,.018,[(.052,0),(.056,.004),(.056,.016),(.051,.02)],'cocoa',1,23)
    block('Melted cheddar',0,0,.037,.082,.083,.003,'saffron',.004)
    for i in range(10):
        a=tau*i/10;oval('Lettuce frill',.040*cos(a),.039*sin(a),.045,.019,.018,.006,'leaf',14)
    disc('Tomato slice',0,0,.046,.051,.006,'tomato')
    lathe('Seeded crown',0,0,.052,[(.051,0),(.056,.006),(.053,.015),(.041,.027),(.023,.034),(.002,.038)],'wheat')
    for i in range(24):
        a=i*2.4;r=.046*(i/24)**.5
        oval('Sesame',r*cos(a),r*sin(a),.089-.021*(r/.049)**2,.0026,.0012,.0008,'cream',8)


@model
def sandwich():
    dish(.11)
    for z,h,col in [(.005,.011,'wheat'),(.016,.006,'pesto'),(.022,.008,'tomato'),(.030,.009,'coral'),(.039,.013,'wheat')]:
        tri=[(-.066,-.044),(.065,-.044),(.065,.059)]
        piece('Cut sandwich layers',[(x,d,z+k*h) for k in range(2) for x,d in tri],
              [(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],col)
    for k in range(3):
        rod('Toast grill lines',[(.006+k*.018,-.034,.0525),(.055,-.004+k*.016,.0525)],.0014,'toast')


@model
def dumplings():
    lathe('Steamer basket',0,0,0,[(.079,0),(.084,.006),(.084,.040),(.077,.042),(.076,.015)],'wheat')
    for z in (.009,.032): ring('Bound bamboo hoop',0,0,z,.082,.0025,'toast')
    for k in range(5):
        a=tau*k/5;x=.043*cos(a);d=.043*sin(a)
        oval('Steamed dumpling',x,d,.039,.025,.023,.019,'cream')
        for i in range(9):
            b=tau*i/9
            rod('Pleated dough',[(x+.021*cos(b),d+.020*sin(b),.042),(x+.015*cos(b+.18),d+.014*sin(b+.18),.052),
                                 (x+.004*cos(b+.42),d+.004*sin(b+.42),.061)],.002,'chalk',5)


def garnish(x,d,z):
    for i in range(5):
        a=i*2.4
        ring('Sliced scallion',x+.006*cos(a),d+.007*sin(a),z+.0003*i,.003,.0007,'leaf',.76,12)


@model
def noodles():
    basin();disc('Broth',0,0,.053,.081,.002,'toast')
    for i in range(10):
        a=i*.28
        rod('Tangled noodle',[(.052*cos(a+j*.18)+.008*cos(j*.76+i),.038*sin(a+j*.18)+.010*sin(j*.41+i),
                                .056+.002*sin(j*.73+i)) for j in range(28)],.0017,'cream',5)
    oval('Halved egg',.039,.026,.059,.022,.017,.008,'chalk')
    oval('Egg yolk',.039,.026,.066,.011,.009,.003,'saffron')
    garnish(-.022,-.026,.060)


@model
def rice():
    basin(.084,.062,'ink')
    oval('Rice bed',0,0,.055,.076,.076,.018,'chalk')
    for i in range(5):
        a=tau*i/5
        oval('Arranged vegetable and meat toppings',.043*cos(a),.043*sin(a),.067,.023,.018,.008,
             ['leaf','copper','cocoa','olive','cream'][i])
    oval('Fried egg white',0,0,.073,.030,.025,.004,'chalk')
    oval('Soft yolk',0,0,.079,.012,.012,.008,'saffron')


@model
def cutlet():
    dish(.128)
    rand=Random(20)
    for i in range(6):
        x=(i-2.5)*.018;depth=.052*(1-abs(i-2.5)/7)
        oval('Sliced pork cutlet',x,.009,.016,.009,depth,.011,'wheat')
        for j in range(15):
            d=rand.uniform(-.8,.8)*depth
            oval('Crisped panko',x+rand.uniform(-.005,.005),d+.009,.024-.006*(d/depth)**2,.002,.003,.002,'toast',8)
    for i in range(18):
        d=.038*sin(i*2.4)
        rod('Shredded cabbage',[(.062,d,.014),(.067+.005*cos(i),d+.013,.029),(.075,d+.019,.017)],.0017,'olive',5)


@model
def steak():
    dish(.14,'stone')
    oval('Seared steak',-.014,.009,.024,.074,.040,.018,'copper',28)
    for k in range(-2,3):
        x=k*.018-.014;rod('Char marks',[(x-.010,-.014,.037),(x,.008,.041),(x+.010,.033,.036)],.002,'cocoa')
    for i in range(3):
        x=.054+i*.013;rod('Grilled asparagus',[(x,-.045,.008),(x-.008,.026,.012)],.0034,'leaf')
        oval('Asparagus head',x-.009,.034,.013,.0045,.010,.005,'pesto',12)


@model
def sushi():
    block('Lacquered serving board',0,0,0,.155,.092,.008,'ink',.005)
    for x in (-.044,0,.044):
        oval('Seasoned rice',x,0,.024,.020,.032,.015,'chalk')
        oval('Cut fish',x,0,.035,.022,.038,.007,'coral')
        for i in (-1,0,1):
            rod('Salmon marbling',[(x-.012,i*.013-.006,.039),(x,i*.013,.042),(x+.013,i*.013+.005,.039)],.0012,'cream')


@model
def pizza():
    disc('Baked pizza crust',0,0,0,.133,.008,'wheat')
    disc('Tomato and mozzarella',0,0,.008,.121,.004,'tomato')
    ring('Raised crust',0,0,.012,.124,.009,'wheat')
    for i in range(9):
        a=i*2.4;r=.096*((i+.3)/9)**.5
        oval('Melting mozzarella',r*cos(a),r*sin(a),.014,.019,.016,.003,'cream')
        oval('Basil leaf',r*cos(a)+.012,r*sin(a)+.010,.018,.006,.013,.002,'pesto')


@model
def salad():
    basin(.108,.052,'chalk')
    rand=Random(82)
    for i in range(34):
        a=rand.uniform(0,tau);r=.079*(i/34)**.5
        oval('Garden leaves',r*cos(a),r*sin(a),.054+.011*(1-r/.08),.018,.023,.008,['leaf','pesto','olive'][i%3],12)
    for i in range(5):
        a=i*2.4;oval('Cherry tomato',.061*cos(a),.061*sin(a),.068,.011,.010,.011,'tomato',14)


@model
def soup():
    basin(.094,.065,'chalk')
    disc('Simmered soup',0,0,.054,.083,.003,'copper')
    for i in range(12):
        a=i*2.4;r=.06*(i/12)**.5
        oval('Vegetable and meat garnish',r*cos(a),r*sin(a),.058,.009,.007,.004,['cream','pesto','toast'][i%3],12)
    garnish(0,0,.062)
