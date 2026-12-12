"""Independent Blender source for the terminal's packaged groceries and doughnuts.

Run blender -b -P assets/models/shopping-goods/terminal_groceries.py. Packaging
is illustrative; assortment, consumer units and sources live in terminal-stock.js.
"""
from pathlib import Path
import sys
from math import pi, sin, cos, tau
from mathutils import Vector

here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(here))
from geometry import m, block, disc, oval, ring, lathe
from kitchen_shop import print_face
from build import build

def can(label, grams, color):
    radius, height = .038, .207
    disc('Rolled bottom rim', 0,0,0,radius,.004,'steel')
    disc('Printed paper canister', 0,0,.003,radius-.0005,height-.009,color)
    disc('Resealable moulded lid', 0,0,height-.007,radius+.001,.008,'chalk')
    print_face('Label', 'No Brand',0,radius,.164,.009,'ink')
    print_face('Flavour',label,0,radius+.0002,.108,.008,'ink')
    print_face('Net weight',grams,0,radius,.039,.007,'ink')
    for x,z in [(-.009,.071),(.009,.077)]:
        oval('Chip illustration',x,radius,z,.011,.0015,.014,'wheat',12)

def cookie_tub():
    lathe('Round cookie tub',0,0,0,[(.057,0),(.064,.012),(.072,.135)],'wheat',sides=28)
    disc('Resealable top',0,0,.135,.074,.008,'cocoa')
    print_face('Cookie weight','400 g',0,.068,.090,.012,'espresso')
    for x,z in [(-.021,.051),(.019,.06)]:
        oval('Cookie illustration',x,.068,z,.019,.003,.017,'toast')
        for dx,dz in [(-.006,-.005),(.005,.005),(.009,-.006)]:
            oval('Chocolate chip print',x+dx,.071,z+dz,.002,.001,.002,'espresso',8)

def milk_chocolate():
    block('Folded bar wrapper',0,0,0,.085,.014,.167,'wheat',.003)
    for z in [.0,.161]:
        block('Crimped wrapper edge',0,0,z,.089,.008,.006,'cream')
    block('Brown printed panel',0,.0074,.009,.080,.0008,.074,'cocoa')
    print_face('Brand','No Brand',0,.008,.142,.012,'ink')
    print_face('Product','MILK',0,.0085,.115,.012,'espresso')
    print_face('Net weight','90 g',0,.0086,.036,.009,'chalk')

def rice_tray():
    lathe('Microwave rice tray',0,0,0,[(.043,0),(.054,.004),(.065,.034),(.070,.035),(.070,.038)],'chalk',.87)
    disc('Sealed film lid',0,0,.038,.069,.001,'wine',.87)
    block('Peel tab',.052,.041,.037,.028,.017,.002,'wine',.002)
    ink=print_face('Rice lid','RICE  210 g',0,0,0,.015,'chalk')
    ink.rotation_euler[0]=0
    ink.location=(0,0,.0392)

def tomato_jar():
    lathe('Sauce jar with filled body',0,0,0,[(.04,0),(.046,.006),(.046,.093),(.039,.103),(.033,.107),(.033,.115)],'tomato')
    disc('Twist lid',0,0,.113,.036,.008,'ink')
    disc('Paper label',0,0,.022,.0465,.056,'cream')
    print_face('Label','TOMATO',0,.047,.052,.012,'tomato')
    print_face('Weight','400 g',0,.047,.033,.007,'ink')

def water_case():
    for i in range(5):
        for j in range(4):
            x,d=(i-2)*.062,(j-1.5)*.062
            lathe('Unlabelled 500 ml bottle',x,d,.002,[(.024,0),(.030,.008),(.030,.034),(.027,.039),(.030,.044),(.029,.125),(.030,.145),(.014,.165),(.011,.17)],'aqua',sides=12)
            disc('Tamper cap',x,d,.171,.012,.011,'chalk')
    block('Shrink pack base',0,0,0,.310,.246,.009,'celadon',.002)
    for x in [-.10,.10]:
        block('Wrap seam on carton face',x,.123,.009,.009,.001,.11,'clearGlass')

def tissues():
    for j in range(2):
        for i in range(3):
            x,d=(i-1)*.122,(j-.5)*.111
            block('Individual tissue carton',x,d,0,.121,.109,.105,'lavender',.005)
            block('Lid tear panel',x,d,.105,.068,.036,.0008,'chalk',.003)
    block('Multipack label',0,.110,.027,.19,.002,.056,'chalk',.004)
    print_face('Pack marking','TISSUES   230 x 6',0,.112,.054,.014,'navy')

def wipes():
    block('Pillow shaped refill',0,0,0,.208,.111,.061,'aqua',.012)
    for x in [-.107,.107]:
        block('Heat sealed edge',x,0,.012,.011,.104,.018,'celadon',.002)
    block('Hinged closure',0,0,.060,.097,.058,.006,'chalk',.003)
    block('Lid thumb catch',0,.029,.063,.018,.005,.004,'pearl',.001)
    label=print_face('Pack marking','100',0,0,0,.021,'pesto')
    label.rotation_euler[0]=0
    label.location=(0,0,.0662)

def soap():
    lathe('Detergent bottle',0,0,0,[(.043,0),(.052,.006),(.056,.13),(.052,.16),(.023,.187),(.015,.193)],'olive',.68)
    disc('Threaded pump collar',0,0,.192,.019,.012,'ink')
    disc('Pump stem',0,0,.204,.007,.015,'stone')
    block('Dispenser pump',.013,0,.219,.054,.025,.011,'ink',.004)
    block('Bottle label',0,.038,.047,.073,.001,.074,'chalk',.002)
    print_face('Printed label','DISH SOAP',0,.039,.092,.010,'pesto')
    print_face('Net contents','1 L',0,.039,.065,.012,'ink')

def filled_donut(jam):
    oval('Filled yeast dough',0,0,.026,.051,.048,.024,'wheat')
    # Thin belt of pale proofed dough and a small coloured filling at the injection point.
    ring('Fried dough belt',0,0,.027,.049,.0014,'cream',.94,sides=32)
    oval('Fruit or custard filling',.041,.021,.028,.007,.005,.004,'wine' if jam else 'saffron',12)
    for i in range(19):
        angle=i*2.4
        radius=.038*(i/19)**.5
        x,d=radius*cos(angle), radius*sin(angle)
        oval('Sugar dusting',x,d,.026+.024*(1-(radius/.051)**2)**.5,.0018,.0014,.0008,'chalk',8)

def burger_meal():
    from food import burger
    burger()
    for obj in m.group.objects:
        obj.location+=Vector((-.080,-.012,.006))
    block('Serving tray',0,0,0,.315,.220,.006,'ink',.004)
    block('Paper liner',0,0,.006,.30,.205,.001,'chalk',.002)
    block('Chips paper carton',.030,.044,.007,.073,.034,.052,'saffron',.004)
    for i in range(8):
        x=.0006+i*.008
        block('Fried potato',x,.039+.006*(i%2),.052,.006,.006,.027+.008*(i%3),'wheat',.0009)
    lathe('355 ml cola can',.107,-.054,.007,[(.028,0),(.033,.006),(.033,.112),(.029,.120)],'wine',sides=24)
    disc('Can top',.107,-.054,.127,.029,.002,'steel')
    print_face('Can ink','N COLA',.107,-.021,.080,.010,'chalk')

products={
    'nbchipcan':lambda:can('SOUR CREAM','160 g','olive'),
    'nbyamcan':lambda:can('SWEET POTATO','160 g','lavender'),
    'nbcookies':cookie_tub, 'nbmilkwrap':milk_chocolate,
    'nbricetray':rice_tray, 'nbtomato':tomato_jar, 'nbwatercase':water_case,
    'nbtissues':tissues, 'nbwipes':wipes, 'nbdishsoap':soap,
    'nbburgermeal':burger_meal, 'strawberrydonut':lambda:filled_donut(True), 'custarddonut':lambda:filled_donut(False),
}

if __name__=='__main__':
    build(products, 'terminal-groceries.blend')
