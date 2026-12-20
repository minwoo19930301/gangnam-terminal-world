"""Rebuild the unbranded travel snacks with blender -b -P convenience.py."""
from pathlib import Path
from math import sin, cos, tau
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from geometry import block, oval, lathe, disc, ring, m
from kitchen_shop import print_face
from build import build


def water():
    lathe('Water',0,0,0,[(.025,0),(.031,.006),(.031,.151),(.027,.157),(.013,.173),(.012,.18)],'aqua')
    for z in (.013,.022,.031,.04,.127,.136,.145):
        ring('Moulded rib',0,0,z,.031,.00145,'glass')
    disc('Paper sleeve',0,0,.054,.032,.06,'navy')
    ring('Trim',0,0,.059,.032,.001,'aqua')
    print_face('Source','SPRING',0,.0322,.092,.010,'pearl')
    print_face('Volume','500 ml',0,.0322,.073,.006,'aqua')
    disc('Seal',0,0,.176,.014,.004,'navy')
    disc('Cap',0,0,.181,.014,.013,'chalk')
    for i in range(24):
        a=tau*i/24
        disc('Grip',.014*cos(a),.014*sin(a),.182,.00055,.011,'pearl')


def pouch(label, flavor, color, ink):
    # Gusseted foil bag with pressed seams and crimp marks.
    profiles=[(0,.046,.002),(.015,.05,.016),(.045,.047,.022),
              (.105,.046,.022),(.139,.049,.013),(.155,.05,.002)]
    verts=[]
    for z,w,d in profiles:
        verts.extend([(x*w,y*d,z) for x,y in [
            (-1,0),(-.84,-.7),(-.65,-1),(.65,-1),(.84,-.7),
            (1,0),(.84,.7),(.65,1),(-.65,1),(-.84,.7)]])
    faces=[]
    for i in range(len(profiles)-1):
        for j in range(10):
            a,b=i*10+j,i*10+(j+1)%10
            faces.append((a,b,b+10,a+10))
    m.piece('Foil pouch',verts,faces,color)
    for z in (0,.151):
        block('Pressed seam',0,0,z,.101,.005,.01,color)
        for i in range(-14,15):
            block('Crimp',i*.0034,.0025,z+.001,.001,.0007,.008,color)
    block('Printed panel',0,.022,.077,.060,.001,.026,ink,.00045)
    print_face('Product',label,0,.0228,.09,.011,color)
    print_face('Flavour',flavor,0,.0224,.067,.0066,ink)


def chips():
    pouch('CHIPS','Sea salt','saffron','navy')
    for x,z in ((-.013,.047),(.014,.051),(.001,.041)):
        oval('Crisp',x,.022,z,.015,.002,.009,'cream',14)


def gummies():
    pouch('JELLY','Fruit mix','wine','chalk')
    for i,color in enumerate(('saffron','leaf','coral','rose','olive')):
        oval('Gummy',.011*(i-2),.022,.048+.004*(i%2),.006,.002,.008,color,12)


def cookies():
    block('Bakery carton',0,0,0,.116,.046,.082,'wheat',.0015)
    block('Lid',0,0,.077,.118,.048,.006,'cocoa',.001)
    block('Ribbon',0,0,.043,.117,.047,.029,'cocoa')
    print_face('Label','Choc chip',0,.0239,.058,.017,'chalk')
    print_face('Subheading','C O O K I E S',0,.0239,.048,.006,'cream')
    for x in (-.026,.002,.03):
        oval('Cookie',x,.023,.023,.015,.002,.015,'toast',16)
        for i in range(6):
            a=tau*i/6+x*40
            oval('Chocolate chip',x+.009*cos(a),.025,.023+.009*sin(a),.002,.0006,.002,'espresso',8)


def eelrice():
    # A lacquered rice box with alternating browned ridges and sauce highlights.
    block('Lacquered base',0,0,0,.205,.146,.045,'espresso',.007)
    block('Vermilion rim',0,0,.043,.208,.149,.006,'tomato',.002)
    block('Inner lip',0,0,.049,.203,.144,.003,'ink',.001)
    block('Rice bed',0,0,.051,.19,.132,.005,'chalk',.002)
    for i in range(44):
        x=(i%11-5)*.017
        d=(i//11-1.5)*.036
        oval('Rice',x,d,.055,.0105,.012,.004,'chalk',8)
    for j in range(3):
        center=(j-1)*.061
        for k in range(13):
            d=(k-6)*.009
            w=.025+.002*sin(j+k*.62)
            oval('Glazed eel',center,d,.064,w,.0065,.009,'toast' if k%4 else 'cocoa',14)
            if k%3:
                oval('Caramelised edge',center+.004,d+.002,.072,.013,.0015,.0012,'amber',10)
    for i in range(8):
        a=tau*i/8
        oval('Scallion',.011*cos(a),.011*sin(a),.075,.003,.007,.002,'leaf',8)
    for d in (-.010,-.003,.004):
        oval('Pickles',-.087,d,.072,.008,.005,.007,'saffron',10)


if __name__ == '__main__':
    build(dict(springwater=water, potatochips=chips, gummybag=gummies, chipcookies=cookies, eelrice=eelrice),
          'convenience.blend')
