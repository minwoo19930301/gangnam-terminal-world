"""Beauty, accessories, fashion and gifts with their characteristic construction details."""
from math import sin, cos, pi, tau
from geometry import model, block, lathe, ring, rod, oval, badge, front, arch, face_ring, disc, piece


@model
def lipstick():
    block('Lacquer case',0,0,0,.021,.021,.043,'ink',.0025)
    lathe('Polished collar',0,0,.043,[(.010,0),(.010,.007),(.008,.008),(.008,.018)],'gold')
    n=32
    sections=[(.0078,.059),(.0078,.070),(.0071,.078),(.0047,.082)]
    verts=[(r*cos(tau*i/n),r*sin(tau*i/n),z+(.004*sin(tau*i/n) if j>1 else 0))
           for j,(r,z) in enumerate(sections) for i in range(n)]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(3) for i in range(n)]
    faces += [tuple(reversed(range(n))),tuple(range(3*n,4*n))]
    piece('Slanted lipstick bullet',verts,faces,'wine')


@model
def perfume():
    block('Faceted flacon',0,0,0,.055,.036,.063,'glass',.005)
    block('Perfume and gold label',0,.0181,.013,.040,.001,.038,'cream',.001)
    for z in [.022,.035,.040]:
        block('Label foil',0,.019,z,.018 if z<.04 else .010,.0005,.0012,'brass')
    lathe('Spray neck',0,0,.063,[(.010,0),(.011,.008),(.006,.010)],'gold')
    lathe('Faceted stopper',0,0,.072,[(.013,0),(.018,.007),(.016,.017),(.012,.020)],'aqua',.8,8)


@model
def skincare():
    lathe('Cosmetic jar',0,0,0,[(.026,0),(.032,.004),(.032,.032),(.029,.037)],'celadon')
    lathe('Polished screw cap',0,0,.035,[(.031,0),(.032,.002),(.032,.012),(.030,.014)],'gold')
    for z in [.012,.018,.024]:
        block('Embossed label lines',0,.0315,z,.017 if z!=.024 else .010,.001,.0011,'chalk')


@model
def compact():
    disc('Powder compact base',0,0,0,.034,.011,'ink')
    disc('Bronze pan rim',0,0,.011,.030,.002,'gold')
    disc('Pressed powder',0,0,.013,.028,.002,'skin')
    badge('Open round lid',0,-.030,.041,.033,.033,'ink')
    badge('Polished mirror',0,-.027,.041,.029,.029,'silver')
    block('Metal hinge',0,-.028,.010,.027,.006,.004,'gold',.001)


def tote(body='wine'):
    front('Leather gusset', [(-.120,.010),(-.137,.177),(-.119,.193),(.119,.193),(.137,.177),(.120,.010)],0,.081,body,.006)
    for d in [-.039,.040]:
        arch('Rolled handles',0,d,.174,.065,.098,.007,body)
        for x in [-.066,.066]:
            oval('Trapezoid handle mount',x,d*1.13,.171,.012,.004,.019,body)
            badge('Metal rivet',x,d*1.22,.168,.004,.004,'gold')
    block('Leather base',0,0,0,.231,.077,.013,body,.004)
    block('Gilt clasp',0,.043,.142,.032,.006,.015,'gold',.002)


@model
def handbag():
    tote()


@model
def wallet():
    block('Folded leather wallet',0,0,0,.108,.019,.076,'cocoa',.006)
    for side in [-1,1]:
        rod('Edge binding',[(side*.049,.010,.007),(side*.049,.010,.068)],.0011,'wheat')
    block('Tab closure',.040,.014,.029,.024,.006,.016,'cocoa',.003)
    badge('Snap fastener',.039,.017,.037,.003,.003,'brass')


@model
def shoe():
    outline=[(-.123,.010),(-.12,.061),(-.095,.078),(-.065,.065),(-.039,.094),
             (.004,.056),(.038,.039),(.094,.032),(.127,.022),(.128,.010)]
    front('Sneaker upper',outline,0,.090,'denim',.007)
    front('Rubber midsole',[(-.126,0),(.118,.001),(.132,.009),(.128,.019),(.090,.014),(-.124,.015)],0,.093,'chalk',.003)
    for j in range(4):
        x=-.039+j*.010;z=.083-j*.008
        rod('Cotton shoe lace',[(x-.005,-.035,z-.001),(x+.005,0,z+.006),(x+.003,.036,z-.002)],.0022,'chalk')
    front('Contrast side panel',[(-.102,.035),(-.054,.041),(.033,.024),(-.054,.030)],.046,.0015,'pearl')


def garment(color,long=False):
    # A hanging-shaped body with gentle front taper and visible cuffs and collar.
    bottom=.012
    sleeve=.043 if long else .158
    outline=[(-.163,sleeve),(-.204,sleeve+.019),(-.153,.247),(-.074,.285),(-.044,.296),
             (0,.275),(.044,.296),(.074,.285),(.153,.247),(.204,sleeve+.019),(.163,sleeve),
             (.108,.192),(.102,bottom),(-.102,bottom),(-.108,.192)]
    front('Garment body and sleeves',outline,0,.019,color,.003)
    rod('Neck binding',[(-.043,.012,.294),(-.026,.014,.276),(0,.015,.268),(.026,.014,.276),(.043,.012,.294)],.005,color)
    rod('Stitched bottom hem',[(-.099,.013,.016),(.099,.013,.016)],.0013,'stone')


@model
def shirt():
    garment('turquoise')
    front('Chest pocket',[(.037,.211),(.082,.211),(.082,.174),(.060,.166),(.037,.174)],.011,.003,'celadon',.001)


@model
def jacket():
    garment('navy',True)
    for s in [-1,1]:
        front('Notched lapel',[(s*.043,.293),(s*.083,.270),(s*.068,.250),(s*.087,.244),(0,.153)],
              .012,.006,'denim',.001)
        rod('Pocket piping',[(s*.041,.013,.084),(s*.085,.013,.090)],.002,'denim')
    for z in [.080,.108,.136]:badge('Buttons',.005,.015,z,.003,.003,'brass')


@model
def knitwear():
    garment('lavender',True)
    for x in range(-9,10):
        rod('Ribbed waist',[(x*.010,.012,.014),(x*.010,.012,.031)],.0012,'lavender')
    for x in [-.06,-.03,0,.03,.06]:
        rod('Cable-knit braid',[(x+.004*sin(i*.8),.015,.050+i*.006) for i in range(32)],.0025,'rose')


@model
def scarf():
    for i,(x,z) in enumerate([(-.029,.001),(.032,.014)]):
        block('Folded checked wool',x,0,z,.078,.180,.012,'wine',.005)
        for d in [-.067,-.025,.021,.063]:
            block('Woven check',x,d,z+.012,.076,.004,.0011,'wheat')
        for j in range(10):
            rod('Fringe',[(x-.034+j*.007,.086,z+.005),(x-.034+j*.007,.102,z+.001)],.00125,'cream')


@model
def jewelry():
    # Upright velvet stand keeps a small necklace legible in the product viewer.
    front('Velvet bust',[(-.053,0),(.053,0),(.046,.056),(.066,.088),(.043,.113),(-.043,.113),(-.066,.088),(-.046,.056)],0,.035,'navy',.006)
    rod('Gold chain',[(-.045*cos(pi*i/30),.020,.097-.060*sin(pi*i/30)) for i in range(31)],.0012,'gold')
    badge('Pendant bezel',0,.022,.034,.007,.009,'gold')
    badge('Polished gem',0,.024,.034,.005,.006,'turquoise')


@model
def watch():
    # Brushed bracelet closed around a standing oval watch cushion.
    oval('Bracelet support cushion',0,0,.037,.024,.034,.037,'stone')
    for i in range(28):
        a=tau*i/28
        block('Brushed bracelet link',0,.034*cos(a),.039+.037*sin(a),.019,.007,.007,'steel',.001)
    badge('Metal case',0,.039,.042,.023,.023,'silver')
    badge('Deep dial',0,.042,.042,.020,.020,'navy')
    for i in range(12):
        a=tau*i/12
        rod('Hour index',[(.017*sin(a),.044,.042+.017*cos(a)),(.014*sin(a),.044,.042+.014*cos(a))],.0007,'chalk',5)
    rod('Hands',[(-.009,.045,.048),(0,.045,.042),(.010,.045,.053)],.0011,'gold')


@model
def bouquet():
    front('Folded kraft paper',[(-.012,0),(.012,0),(.057,.120),(.037,.149),(-.046,.135),(-.058,.116)],0,.052,'wheat',.003)
    for k in range(9):
        a=k*2.4;r=.038*(k/9)**.5;x=r*cos(a);d=r*sin(a);z=.158+.015*cos(a*2)
        rod('Green stem',[(x*.25,d*.25,.052),(x,d,z)],.0016,'pesto')
        for j in range(7):
            b=tau*j/7
            oval('Layered rose petals',x+.009*cos(b),d+.009*sin(b),z+.002*sin(b),.010,.009,.008,['rose','coral','cream'][k%3],12)
        oval('Rolled flower centre',x,d,z+.005,.007,.007,.007,['rose','coral','cream'][k%3],12)
    block('Paper tie',0,.026,.053,.046,.004,.008,'pesto',.002)


@model
def book():
    block('Bound pages',0,0,.004,.143,.202,.025,'cream',.001)
    for z in [0,.028]:
        block('Cloth cover',0,0,z,.148,.207,.003,'navy',.001)
    block('Rounded spine',-.072,0,.002,.006,.206,.027,'navy',.002)
    for i in range(3):
        block('Foil cover lines',0,-.021+i*.016,.031,.081-i*.014,.002,.0006,'gold')


@model
def toy():
    oval('Plush bear body',0,0,.049,.035,.025,.041,'wheat')
    oval('Bear head',0,.001,.103,.038,.029,.034,'wheat')
    for s in [-1,1]:
        oval('Small ears',s*.029,0,.129,.014,.009,.014,'wheat')
        badge('Inner ear',s*.029,.009,.129,.009,.009,'rose')
        oval('Paw',s*.031,.012,.022,.018,.019,.019,'wheat')
        oval('Arms',s*.035,0,.063,.014,.015,.025,'wheat')
        badge('Embroidered eye',s*.012,.028,.110,.003,.004,'espresso')
    oval('Muzzle',0,.028,.095,.014,.008,.010,'cream')
    badge('Nose',0,.036,.098,.004,.003,'cocoa')


@model
def backpack():
    front('Rounded pack',[(-.119,.015),(-.134,.170),(-.121,.270),(-.070,.306),(.055,.310),(.118,.279),
                          (.135,.185),(.121,.015)],0,.104,'pesto',.017)
    front('Front pouch',[(-.104,.028),(-.103,.134),(-.077,.157),(.085,.157),(.106,.127),(.102,.028)],.059,.033,'leaf',.009)
    rod('Pouch zip',[(-.094,.080,.128),(-.060,.080,.143),(.075,.080,.143),(.096,.080,.125)],.0025,'ink')
    arch('Carry loop',0,0,.303,.033,.027,.005,'ink')
    for x in [-.073,.073]:arch('Shoulder strap',x,-.058,.028,.014,.250,.009,'ink')
    badge('Woven label',0,.079,.096,.021,.014,'wheat')


@model
def luggage():
    for x in [-.116,.116]:
        for d in [-.065,.065]:
            oval('Caster wheel',x,d,.025,.021,.012,.024,'ink')
    block('Ribbed suitcase shell',0,0,.045,.287,.152,.388,'denim',.026)
    for x in [-.093,-.046,0,.046,.093]:
        block('Hard-shell rib',x,.075,.080,.012,.012,.310,'denim',.005)
    for x in [-.046,.046]:rod('Telescopic rail',[(x,-.044,.418),(x,-.044,.532)],.005,'silver')
    block('Grip',0,-.044,.526,.109,.020,.017,'ink',.005)


@model
def hat():
    lathe('Six-panel cap crown',0,0,.006,[(.095,0),(.096,.025),(.087,.059),(.063,.081),(.019,.094),(.002,.096)],
          'navy',.91,30)
    oval('Curved visor',0,.084,.009,.079,.068,.008,'navy')
    for i in range(6):
        a=tau*i/6
        rod('Panel seam',[(.092*cos(a),.084*sin(a),.030),(.082*cos(a),.076*sin(a),.063),
                          (.052*cos(a),.047*sin(a),.090),(0,0,.103)],.0011,'denim')
    oval('Fabric-covered button',0,0,.104,.006,.006,.003,'navy')
