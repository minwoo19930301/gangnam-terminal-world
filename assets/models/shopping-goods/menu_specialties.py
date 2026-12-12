"""Common menu items whose silhouettes differ from a generic plate, coffee or cone."""
from math import cos, sin, tau, pi
from random import Random
from geometry import model, block, lathe, disc, ring, rod, oval, dish, basin, front, piece, badge
from food import bagel, garnish


@model
def beans():
    front('Gusseted roasted coffee pouch',[(-.046,0),(.047,0),(.045,.131),(.040,.164),(-.041,.164),(-.044,.128)],0,.052,'ink',.002)
    block('Heat-sealed cuff',0,0,.161,.088,.026,.012,'espresso',.002)
    block('Roast label',0,.027,.056,.067,.002,.058,'chalk',.002)
    for i in range(3):block('Printed roast details',0,.029,.069+i*.009,.044-i*.009,.001,.0016,'ink')
    for x,d in [(-.017,.045),(.001,.057),(.017,.044)]:
        oval('Roasted bean',x,d,.003,.0038,.006,.003,'cocoa')
        rod('Bean crease',[(x-.001,d-.004,.005),(x+.001,d,.006),(x,d+.004,.005)],.0005,'espresso',5)


@model
def ticket():
    # A folded buffet voucher, seen in its acrylic holder on the restaurant counter.
    block('Acrylic base',0,0,0,.165,.051,.009,'glass',.003)
    block('Landscape voucher',0,0,.009,.155,.002,.075,'cream',.001)
    block('Dessert-coloured end strip',.052,.0015,.010,.023,.0007,.073,'coral')
    for i in range(4):
        block('Ticket typography rules',-.028,.0018,.032+i*.009,.057-i*.005,.0006,.0015,'brass')
    for i in range(13):
        block('Perforation',.034,.0019,.013+i*.005,.0008,.0007,.002,'toast')
    for j in range(3):
        rod('Service cloche', [(-.058+.010*cos(pi*i/12),.0021,.068+.006*sin(pi*i/12)) for i in range(13)],.0007,'brass')


def chicken_pieces(sauced):
    dish(.12,'chalk')
    rand=Random(61)
    for i in range(8):
        a=i*2.4;r=.070*(i/8)**.5;x=r*cos(a);d=r*sin(a);z=.033 if i<3 else .025
        oval('Chicken in craggy batter',x,d,z,.030,.024,.020,'copper' if sauced else 'wheat',16)
        for _ in range(16):
            h=rand.uniform(.20,.96);b=rand.uniform(0,tau);l=(1-h*h)**.5
            oval('Crisp batter',x+.025*l*cos(b),d+.020*l*sin(b),z+.016*h,.005,.005,.004,
                 'tomato' if sauced else 'toast',9)
    if sauced:garnish(0,.012,.060)


@model
def friedchicken():chicken_pieces(False)


@model
def glazedchicken():chicken_pieces(True)


@model
def taco():
    dish(.144)
    for x in [-.060,0,.060]:
        for s in [-1,1]:
            outline=[(x-.025,.018),(x+.025,.018),(x+.026,.049),(x+.020,.064),(x+.008,.071),
                     (x-.010,.071),(x-.022,.062),(x-.027,.047)]
            front('Folded tortilla',outline,s*.014,.004,'wheat',.002)
        for j in range(10):
            oval('Filled taco',x+.017*cos(j*2.4),.007*sin(j*2.4),.047+.020*(1-abs(cos(j*2.4))),
                 .008,.008,.006,['pesto','tomato','cocoa','chalk'][j%4],10)
    oval('Lime wedge',.018,.073,.021,.021,.014,.013,'olive',12)


def shaved_ice(green):
    basin(.093,.051,'celadon' if green else 'chalk')
    oval('Finely shaved ice',0,0,.054,.084,.079,.071,'olive' if green else 'chalk')
    rand=Random(9)
    for i in range(50):
        a=i*2.4;r=.073*(i/50)**.5;z=.054+.069*(1-(r/.083)**2)**.5
        oval('Granular ice',r*cos(a),r*sin(a),z,.007,.008,.002,'leaf' if green and i%3==0 else 'cream',9)
    for i in range(28):
        a=i*2.40;r=.027*(i/28)**.5
        oval('Red beans',r*cos(a),r*sin(a),.122+.009*(1-r/.028),.005,.004,.003,'wine',10)


@model
def bingsu():shaved_ice(False)


@model
def matchabingsu():shaved_ice(True)


@model
def waffle():
    dish(.093)
    block('Baked waffle base',0,0,.008,.113,.110,.013,'toast',.005)
    for i in range(8):
        v=-.052+i*.015
        block('Raised waffle grid',v,0,.020,.0038,.109,.004,'wheat',.001)
        block('Raised waffle grid',0,v,.020,.111,.0038,.004,'wheat',.001)
    oval('Vanilla scoop',.012,.005,.041,.032,.031,.030,'cream')
    for i in range(5):
        a=tau*i/5;oval('Scoop folds',.012+.022*cos(a),.005+.021*sin(a),.028,.012,.012,.007,'cream',12)


@model
def naan():
    dish(.134)
    oval('Flatbread',0,0,.013,.109,.082,.009,'cream',32)
    rand=Random(29)
    for i in range(27):
        a=rand.uniform(0,tau);r=rand.uniform(.1,.88)
        x=.104*r*cos(a);d=.079*r*sin(a)
        oval('Blistered dough',x,d,.019-.006*r,.013,.010,.005,'wheat' if i%3 else 'toast',12)
        if i%3==0:oval('Garlic and herbs',x,d,.023-.006*r,.004,.003,.001,'leaf',8)


@model
def americano():
    lathe('Takeaway paper cup',0,0,0,[(.028,0),(.031,.003),(.044,.109),(.045,.114),(.042,.115)],'chalk')
    lathe('Hot drink sleeve',0,0,.027,[(.034,0),(.040,.048)],'wheat')
    lathe('Sip-through lid',0,0,.113,[(.043,0),(.046,.001),(.046,.005),(.041,.008),(.039,.014),(.031,.016)],'ink')
    oval('Drinking slot',0,.032,.128,.009,.003,.001,'espresso')


@model
def icedcoffee():
    lathe('Cold brew in clear tumbler',0,0,0,[(.028,0),(.031,.004),(.043,.117),(.042,.119)],'cocoa')
    for i in range(6):
        a=i*2.4;r=.022*(i/6)**.5
        block('Floating ice',r*cos(a),r*sin(a),.116,.014,.013,.009,'aqua',.003)
    for z,r in [(.006,.031),(.124,.044)]:
        ring('Transparent cup lip',0,0,z,r,.0018,'glass')
    rod('Paper straw',[(.010,-.007,.104),(.022,-.013,.166)],.0026,'chalk')


@model
def bagelsandwich():
    for z in [.014,.036]:
        ring('Freshly sliced bagel',0,0,z,.039,.015,'wheat',.98,44)
    for i in range(9):
        a=i*2.4;r=.035
        oval('Folded jambon',r*cos(a),r*sin(a),.024,.019,.021,.004,'coral',14)
    block('Salted butter',0,.006,.027,.069,.065,.004,'cream',.002)


@model
def gelatocup():
    lathe('Gelateria paper cup',0,0,0,[(.024,0),(.028,.002),(.037,.044),(.039,.046)],'turquoise')
    ring('Rolled rim',0,0,.046,.037,.0014,'chalk')
    for x,col in [(-.014,'cream'),(.014,'olive')]:
        oval('Scooped gelato',x,0,.055,.024,.027,.021,col)
    rod('Tasting spoon',[(-.021,-.012,.057),(-.028,-.020,.094)],.0025,'coral')
    oval('Spoon tip',-.028,-.020,.098,.005,.002,.008,'coral')


@model
def lollipop():
    rod('Paper stick',[(0,0,0),(0,0,.079)],.0023,'chalk')
    block('Rectangular butterscotch pop',0,0,.076,.029,.017,.036,'amber',.005)


@model
def hotpot():
    lathe('Metal hot pot',0,0,0,[(.068,0),(.092,.011),(.115,.069),(.118,.077),(.110,.077),(.102,.063)],'steel')
    disc('Clear stock',0,0,.061,.105,.003,'toast')
    for i in range(6):
        a=i*2.4
        oval('Thin beef ribbons',.059*cos(a),.058*sin(a),.068,.025,.017,.004,'coral')
    for i in range(6):
        a=i*2.4
        oval('Napa cabbage and leaves',.035+.025*cos(a),-.024+.023*sin(a),.072,.015,.021,.006,['olive','leaf','chalk'][i%3])
    for x in [-.112,.112]:block('Pot handle',x,0,.058,.032,.044,.006,'steel',.002)


@model
def beefroll():
    dish(.114)
    for i in range(6):
        x=(i%3-1)*.042;d=(i//3-.5)*.060
        oval('Rolled sliced beef',x,d,.022,.017,.029,.014,'copper')
        for s in [-1,1]:
            for j in range(3):
                rod('Julienned vegetables',[(x+(j-1)*.006,d+s*.015,.021),(x+(j-1)*.006,d+s*.036,.022)],
                    .0024,['olive','coral','cream'][j])


@model
def pasta():
    dish(.126)
    for i in range(14):
        a=i*.25;r=.037+.013*sin(i*2.4)
        rod('Twisted pasta',[(r*cos(a+j*.23)+.016*cos(j*.41+i),r*sin(a+j*.23)+.014*sin(j*.56+i),.011+i*.002+.002*cos(j*.66))
                           for j in range(28)],.0026,'wheat',5)
    for i in range(15):
        a=i*2.40;r=.035*(i/15)**.5
        oval('Bolognese and tomato',r*cos(a),r*sin(a),.043-.009*(r/.035),.008,.008,.005,['tomato','copper'][i%2],10)


@model
def salmonrice():
    basin(.088,.057,'ink')
    oval('Steamed rice',0,0,.051,.080,.079,.016,'chalk')
    for k in range(7):
        a=tau*k/7;x=.042*cos(a);d=.042*sin(a)
        oval('Salmon sashimi',x,d,.067,.019,.028,.006,'coral')
        for j in [-1,0,1]:rod('Fish marbling',[(x-.009,d+j*.010,.071),(x+.004,d+.005+j*.010,.073)],.0012,'cream')
    garnish(0,0,.072)


@model
def figcake():
    from food import cake
    cake('fig')


@model
def chocolollipop():
    rod('Paper stick',[(0,0,0),(0,0,.079)],.0023,'chalk')
    block('Rectangular chocolate pop',0,0,.076,.029,.017,.036,'cocoa',.005)


@model
def milksoftserve():
    lathe('Wafer cone',0,0,0,[(.003,0),(.021,.072),(.026,.081),(.026,.088)],'wheat')
    for i in range(7):ring('Wafer embossing',0,0,.029+i*.008,.010+i*.0025,.0008,'toast')
    points=[]
    for i in range(145):
        t=i/144;r=.022*(1-t)**.72;a=t*tau*3.65
        points.append((r*cos(a),r*sin(a),.088+.063*t))
    rod('Soft serve spiral',points,.009,'chalk',10)
    oval('Cream tip',.001,0,.151,.006,.006,.009,'chalk',14)


@model
def piggybun():
    lathe('Bamboo steamer',0,0,0,[(.082,0),(.087,.004),(.087,.034),(.083,.035),(.081,.014)],'wheat')
    ring('Woven basket hoop',0,0,.026,.086,.0017,'toast')
    for x,d in [(-.036,.012),(.035,.015),(0,-.037)]:
        oval('Round custard bun',x,d,.037,.029,.028,.027,'cream')
        oval('Pink snout',x,d+.023,.042,.011,.005,.006,'rose')
        for sign in [-1,1]:
            oval('Little pig ear',x+sign*.017,d+.006,.060,.008,.006,.004,'rose')
            oval('Chocolate eye',x+sign*.009,d+.021,.050,.0018,.0011,.0019,'espresso',8)
            oval('Nostril',x+sign*.004,d+.027,.043,.0012,.0006,.0012,'coral',8)


def nigiri(kind):
    block('Black lacquer sushi plate',0,0,0,.132,.083,.006,'ink',.005)
    for x in [-.029,.029]:
        oval('Sushi rice',x,0,.019,.024,.030,.014,'chalk')
        if kind=='tuna':
            oval('Tuna belly',x,0,.033,.027,.036,.007,'coral')
            for j in range(4):
                d=(j-1.5)*.013
                rod('Toro marbling',[(x-.018,d-.006,.036),(x,d,.040),(x+.013,d+.005,.036)],.0014,'cream')
        else:
            oval('Scallop flesh',x,0,.033,.024,.028,.009,'cream')
            for j in range(6):
                d=(j-2.5)*.006
                rod('Fine scallop grain',[(x-.015,d-.001,.037),(x,d,.041),(x+.015,d+.001,.037)],.0008,'chalk')


@model
def tunanigiri():nigiri('tuna')


@model
def scallopnigiri():nigiri('scallop')


@model
def shrimprice():
    basin(.087,.060,'ink')
    oval('Rice',0,0,.053,.075,.073,.017,'chalk')
    for i in range(6):
        a=tau*i/6
        points=[(.045*cos(a)+.023*cos(a+j*.22),.045*sin(a)+.023*sin(a+j*.22),.067+.003*sin(j*.27)) for j in range(15)]
        rod('Soy marinated prawn',points,.0065,'amber',8)
        x,d,z=points[-1];oval('Fan tail',x,d,z,.010,.005,.002,'coral')
    garnish(0,0,.066)


def poke(fish):
    basin(.093,.056,'celadon')
    oval('Rice base',0,0,.048,.083,.082,.017,'chalk')
    for i in range(14):
        a=i*2.4;x=.030+.029*cos(a);d=.002+.042*sin(a)
        block('Diced marinated fish',x,d,.061,.015,.012,.010,'wine' if fish=='tuna' else 'coral',.002)
    for i in range(11):
        a=i*2.4;x=-.036+.025*cos(a);d=.026+.027*sin(a)
        oval('Edamame',x,d,.065,.007,.005,.003,'leaf',10)
    for i in range(5):
        oval('Avocado slices',-.047+i*.008,-.031,.064,.006,.021,.004,'olive',12)


@model
def tunapoke():poke('tuna')


@model
def salmonpoke():poke('salmon')


@model
def milkglass():
    lathe('Clear heatproof tumbler',0,0,0,[(.029,0),(.033,.003),(.035,.077),(.034,.079),
          (.032,.078),(.031,.009),(.026,.006)],'clearGlass')
    rod('Clear handle',[(.032+.022*sin(pi*i/18),0,.039+.023*cos(pi*i/18)) for i in range(19)],.004,'clearGlass')
    ring('Glass rim',0,0,.078,.0337,.0012,'glass')


@model
def seaweedsoup():
    basin(.087,.061,'ink')
    disc('Broth',0,0,.050,.078,.002,'amber')
    for i in range(23):
        a=i*2.4;r=.066*(i/23)**.5
        x=r*cos(a);d=r*sin(a)
        rod('Miyeok strips',[(x-.007,d-.007,.054),(x-.004,d+.001,.056),(x+.002,d-.002,.056),(x+.007,d+.007,.053)],
            .0022,'pesto',5)


@model
def icedlatte():
    lathe('Cold milk coffee',0,0,0,[(.027,0),(.031,.004),(.041,.078),(.042,.100)],'cream')
    lathe('Espresso over milk',0,0,.083,[(.040,0),(.043,.031)],'toast')
    for i in range(6):
        a=i*2.4;block('Floating ice',.018*cos(a),.018*sin(a),.111,.013,.014,.009,'aqua',.003)
    ring('Tumbler rim',0,0,.121,.044,.0018,'glass')
    rod('Paper straw',[(.010,0,.096),(.019,-.006,.166)],.0026,'chalk')


@model
def risotto():
    dish(.116)
    oval('Creamy rice',0,0,.017,.079,.068,.016,'cream')
    for i in range(14):
        a=i*2.4;r=.059*(i/14)**.5;x=r*cos(a);d=r*sin(a)
        oval('Sliced mushroom',x,d,.031,.011,.007,.004,'toast',12)
        oval('Mushroom pale centre',x,d+.002,.034,.007,.003,.001,'cream',9)
    garnish(-.008,0,.036)


@model
def curry():
    basin(.090,.056,'copper')
    disc('Butter chicken gravy',0,0,.047,.083,.003,'copper')
    for i in range(6):
        a=i*2.4;oval('Chicken pieces',.044*cos(a),.044*sin(a),.050,.015,.012,.008,'toast',14)
    rod('Cream swirl',[(.004*i/12*cos(i*.13),.004*i/12*sin(i*.13),.054) for i in range(80)],.0012,'cream')
    garnish(0,0,.056)


@model
def soba():
    block('Dark zaru tray',-.020,0,0,.142,.122,.012,'cocoa',.005)
    for i in range(19):block('Bamboo draining mat',-.084+i*.007,0,.012,.004,.110,.003,'wheat')
    for i in range(16):
        r=.024+i*.0014;a=i*.37
        rod('Chilled buckwheat noodles',[(r*cos(a+j*.25)-.020+.005*sin(i+j*.40),r*.68*sin(a+j*.25)+.007*cos(j*.58),
                                          .018+i*.0014+.002*sin(j*.40)) for j in range(28)],.0014,'toast',5)
    lathe('Dipping cup',.081,.019,0,[(.022,0),(.029,.038),(.028,.040),(.025,.034)],'denim')
    disc('Dipping sauce',.081,.019,.030,.025,.002,'espresso')
    for i in range(6):block('Sliced nori',-.025+i*.003,.001,.042,.001,.021,.0006,'pesto')


@model
def friedrice():
    dish(.107)
    oval('Wok-fried rice',0,0,.022,.070,.064,.030,'wheat')
    for i in range(44):
        a=i*2.4;r=.061*(i/44)**.5;z=.021+.030*(1-(r/.070)**2)**.5
        oval('Vegetables and scrambled egg',r*cos(a),r*sin(a)*.91,z,.004,.003,.002,['leaf','coral','saffron','chalk'][i%4],9)


@model
def ribs():
    dish(.132,'stone')
    for i in range(5):
        x=(i-2)*.032
        oval('Charred marinated meat',x,.004,.023,.019,.042,.015,'copper')
        rod('Rib bone',[(x,-.056,.019),(x,-.017,.024),(x+.004,.032,.022)],.0045,'cream',7)
        for j in range(3):rod('Grill mark',[(x-.009,j*.012-.013,.033),(x+.009,j*.012-.005,.035)],.0017,'cocoa',5)


@model
def tteokbokki():
    basin(.091,.045,'chalk')
    disc('Gochujang sauce',0,0,.037,.081,.006,'tomato')
    for i in range(15):
        a=i*2.4;r=.059*(i/15)**.5;x=r*cos(a);d=r*sin(a)
        rod('Cylindrical rice cake',[(x-.015*cos(a),d-.015*sin(a),.047),(x+.015*cos(a),d+.015*sin(a),.047)],
            .0065,'copper' if i%3 else 'coral')
    for i in range(3):
        front('Folded fish cake',[(i*.016-.035,.045),(i*.016-.018,.073),(i*.016-.008,.046)],-.027+i*.016,.003,'wheat')
    garnish(.013,.010,.055)


@model
def gimbap():
    block('Sliced-roll serving board',0,0,0,.176,.113,.009,'wheat',.005)
    for i in range(6):
        x=(i%3-1)*.052;d=(i//3-.5)*.051
        disc('Seaweed wrap',x,d,.009,.024,.022,'pesto')
        disc('Short grain rice',x,d,.031,.022,.002,'chalk')
        for dx,dy,col in [(-.008,-.004,'saffron'),(.006,-.008,'leaf'),(.010,.003,'coral'),(-.003,.009,'cocoa')]:
            oval('Fillings in cross section',x+dx,d+dy,.033,.006,.004,.0017,col,10)


@model
def breadloaf():
    block('Baked pullman loaf',0,0,.002,.130,.085,.066,'wheat',.008)
    for i in range(3):
        oval('Domed split crown',(i-1)*.041,0,.066,.028,.044,.026,'toast')
    for i in range(2):
        rod('Loaf split',[(i*.045-.023,d*.011,.078+.008*cos(d*.41)) for d in range(-3,4)],.002,'cream')


@model
def donut():
    ring('Raised dough ring',0,0,.016,.034,.016,'wheat',1,44)
    v=[];faces=[];rows=42;cols=9
    for i in range(rows):
        a=tau*i/rows
        for j in range(cols):
            b=(pi+.12)*(j/(cols-1))-.06
            r=.034+.0165*cos(b)
            v.append((r*cos(a),r*sin(a),.0162+.0165*sin(b)))
    for i in range(rows):
        for j in range(cols-1):faces.append((i*cols+j,((i+1)%rows)*cols+j,((i+1)%rows)*cols+j+1,i*cols+j+1))
    obj=piece('Sugar glaze',v,faces,'cream')
    for poly in obj.data.polygons:poly.use_smooth=True


@model
def juice():
    lathe('Fresh orange juice',0,0,0,[(.027,0),(.032,.004),(.044,.109),(.044,.116)],'saffron')
    ring('Cup lip',0,0,.120,.045,.0017,'glass')
    rod('Straw',[(.003,-.005,.083),(.018,-.010,.159)],.0028,'chalk')
    badge('Orange on the cup',.003,.041,.080,.009,.008,'coral')


@model
def bubbletea():
    lathe('Milk tea',0,0,0,[(.029,0),(.033,.004),(.045,.136)],'wheat')
    for i in range(65):
        a=i*2.4;z=.006+.029*(i/65)
        oval('Tapioca pearl',.032*cos(a),.032*sin(a),z,.003,.003,.003,'espresso',10)
    disc('Sealed film lid',0,0,.136,.046,.002,'cream')
    rod('Wide boba straw',[(.008,-.009,.136),(.016,-.010,.193)],.0045,'coral')


@model
def bibimbap():
    from food import rice
    rice()


@model
def corndog():
    rod('Wood skewer',[(0,-.121,.017),(0,.035,.018)],.0026,'wheat')
    oval('Chewy battered hotdog',0,.012,.023,.026,.075,.022,'wheat',24)
    rand=Random(75)
    for j in range(65):
        v=rand.uniform(-.88,.88);a=rand.uniform(0,pi);s=(1-v*v)**.5
        oval('Bread crumbs',.026*s*cos(a),.012+.075*v,.023+.021*s*sin(a),.0027,.0025,.0016,'toast',8)
    rod('Ketchup ribbon',[(.011*sin(i*tau/9),-.044+i*.0027,.044-.005*abs((i-20)/20)) for i in range(41)],.0017,'tomato')


@model
def churro():
    # A ridged looped churro, fluted all along its curved baked dough.
    curve=[]
    for i in range(41):
        a=tau*.81*i/40+.20*pi
        curve.append((.044*cos(a),.074*sin(a),.010+.0015*cos(2*a)))
    verts=[];faces=[];sides=20
    for i,(x,d,z) in enumerate(curve):
        dx=curve[min(i+1,40)][0]-curve[max(0,i-1)][0]
        dd=curve[min(i+1,40)][1]-curve[max(0,i-1)][1]
        mag=(dx*dx+dd*dd)**.5
        for j in range(sides):
            a=tau*j/sides;r=.0092+.0015*cos(10*a)
            verts.append((x-dd/mag*r*cos(a),d+dx/mag*r*cos(a),z+r*sin(a)))
    for i in range(len(curve)-1):
        for j in range(sides):
            one=i*sides+j;two=i*sides+(j+1)%sides
            faces.append((one,two,two+sides,one+sides))
    faces += [tuple(reversed(range(sides))),tuple(range(40*sides,41*sides))]
    piece('Fluted fried churro',verts,faces,'wheat')
    for i in range(0,40,2):
        x,d,z=curve[i]
        for j in range(3):
            oval('Cinnamon sugar crystals',x+.004*cos(i*7+j),d+.003*sin(i+j*4),z+.009,.00065,.0007,.00065,'cream',7)


@model
def onigiri():
    # A pressed rice triangle with rounded corners and the nori strip folded under its base.
    rice_outline=[(-.047,.005),(-.050,.010),(-.047,.023),(-.011,.077),(-.004,.084),
                  (.005,.084),(.012,.077),(.047,.023),(.050,.012),(.047,.005)]
    front('Hand-pressed triangle of rice',rice_outline,0,.039,'chalk',.004)
    rand=Random(21)
    for side in [-1,1]:
        for i in range(58):
            z=rand.uniform(.011,.076)
            x=rand.uniform(-1,1)*(.042-.58*(z-.011))
            if abs(x)<.019 and z<.041:continue
            oval('Short-grain rice',x,side*.0196,z,.0026,.00095,.0013,
                 'cream' if i%9==0 else 'pearl',9)
    for side in [-1,1]:
        outline=[(-.017,.003),(.017,.003),(.017,.037),(.010,.038),(.003,.037),
                 (-.003,.038),(-.012,.0365),(-.017,.037)]
        front('Roasted nori band',outline,side*.0203,.0016,'ink',.0003)
        for j in range(8):
            x=-.014+j*.004
            rod('Seaweed grain',[(x,side*.0213,.007),(x+.0014,side*.0213,.018),
                                 (x-.0008,side*.0213,.033)],.00045,'pesto',5)
    block('Nori underfold',0,0,.0025,.034,.042,.0015,'ink')


@model
def yakitori():
    # The plate holds two glazed chicken skewers, their char marks alternating along the grain.
    block('Glazed rectangular yakitori plate',0,0,.002,.126,.212,.007,'stone',.004)
    for s in [-1,1]:
        block('Raised long rim',s*.062,0,.008,.0025,.209,.004,'navy',.001)
        block('Raised short rim',0,s*.105,.008,.124,.0025,.004,'navy',.001)
    rand=Random(48)
    for side in [-1,1]:
        def skewer_x(d):
            return side*.024+.052*d
        rod('Bamboo skewer',[(skewer_x(-.099),-.099,.022),(skewer_x(.091),.091,.026)],.0017,'wheat')
        for j in range(5):
            d=-.037+j*.028
            x=skewer_x(d)+rand.uniform(-.0018,.0018)
            z=.022+rand.uniform(0,.002)
            oval('Tare-glazed thigh meat',x,d,z,.013+.002*rand.random(),.017,.0105,
                 'copper' if j%2==0 else 'toast',16)
            for k in range(2):
                t=d-.006+k*.008
                rod('Dark grill sear',[(x-.008,t-.002,z+.007),(x-.003,t+.001,z+.0106),
                                      (x+.008,t+.004,z+.008)],.0012,'cocoa',5)
            for k in range(4):
                oval('Glazed caramelised edge',x+rand.uniform(-.009,.009),d+rand.uniform(-.006,.006),
                     z+.0103,.002,.0025,.0008,'amber',8)


@model
def crepe():
    # Chocolate butter crepes are folded into a fan, with melted chocolate between the folds.
    # The narrow paper sleeve supports the folded tip. Its open end exposes the layered arc.
    radius=.146
    def fold(name,origin_d,start,end,z,thickness,color):
        fan=[(0,origin_d,z)]
        for i in range(33):
            t=i/32;a=start+(end-start)*t
            r=radius*(.988+.009*cos(7*pi*t)+.004*sin(22*pi*t))
            fan.append((r*sin(a),origin_d+r*cos(a),z+.002*cos(2*pi*t)+.0014*cos(9*pi*t)))
        n=len(fan)
        verts=fan+[(x,d,h+thickness) for x,d,h in fan]
        faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]
        faces += [(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
        return piece(name,verts,faces,color)
    for j,(shift,c) in enumerate([(-.06,'wheat'),(-.04,'cocoa'),(-.025,'cream'),(.015,'toast'),
                                  (.028,'cocoa'),(.05,'wheat')]):
        fold('Folded butter crepe' if c!='cocoa' else 'Melted chocolate layer',-.069+j*.0004,
             -.66+shift,.66+shift,.004+j*.0021,.0018,c)
    # Gentle serpentine ribbons across the exposed golden half of the fan.
    for j in range(4):
        d=.012+j*.012
        extent=(d+.066)*.66
        rod('Dark chocolate drizzle', [(-extent+2*extent*i/22,d+.0027*sin(pi*i/6+.7*j),
                                       .0196+.00045*cos(pi*i/11)) for i in range(23)],.00135,'cocoa',7)
    front_d=-.076
    sleeve=[(-.006,front_d,.001),(.006,front_d,.001),(.040,-.012,.001),(-.040,-.012,.001)]
    sleeve += [(x,d,z+.017) for x,d,z in sleeve]
    piece('Dark takeaway paper sleeve',sleeve,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(3,7,4,0)],'espresso')
    for i in range(2):
        d=-.026-i*.006
        rod('Fine gold lines on sleeve',[(-.024,d,.0187),(.024,d,.0187)],.00065,'gold',5)


@model
def saltbread():
    # The ends of BETON's roll meet. Its narrow, crisp front frames an off-centre hole.
    from geometry import m
    colors = {
        'saltbreadCrust': 'BD722E', 'saltbreadRidge': 'DE9B4B',
        'saltbreadSeam': 'EDC486', 'saltbreadBase': '8E4B23',
    }
    for key, color in colors.items():
        if key not in m.palette:
            m.palette[key] = m.material(key, color)
            m.palette[key].node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value = .49

    def surface(angle, section, crease=0):
        # Morph between the round perimeter and the smaller, squarer inside of the curl.
        x, d = cos(angle), sin(angle)
        inside_x = .020 * (1 if x >= 0 else -1) * abs(x)**.76
        inside_d = .016 + .019 * (1 if d >= 0 else -1) * abs(d)**.76
        radius = (1 + cos(section)) * .5
        px = inside_x + radius * (.062 * x - inside_x)
        pd = inside_d + radius * (.056 * d - inside_d)
        top = max(0, sin(section))
        tube_height = .009 + .035 * (1 - max(0, d)**2.8)
        if sin(section) >= 0:
            z = .005 + tube_height * top**.78 * (1 - .085 * crease)
        else:
            z = .005 * (1 + max(-1, 1.30 * sin(section)))
        return px, pd, z

    segments = [1.50, 2.65, 3.45, 4.10, 4.87, 5.46, 6.23, 1.50 + tau]
    around, cross = 20, 28
    for index, (start, end) in enumerate(zip(segments, segments[1:])):
        vertices, faces, swatches = [], [], []
        for i in range(around+1):
            t = i/around
            proximity = min(t,1-t)
            crease = max(0,1-proximity/.10)
            for j in range(cross):
                section = tau*j/cross
                theta = start+(end-start)*t + .12*cos(section) + .035*sin(section)
                vertices.append(surface(theta, section, crease))
        for i in range(around):
            for j in range(cross):
                p = i*cross+j
                q = i*cross+(j+1)%cross
                faces.append((p,p+cross,q+cross,q))
                crown = sin(tau*(j+.5)/cross)
                edge = min(i,around-1-i)
                if crown < -.32:
                    swatch = 'saltbreadBase'
                elif crown > .32 and edge == 0 and index not in (0,6):
                    swatch = 'saltbreadSeam'
                elif crown > .25 and edge <= 1 and index not in (0,6):
                    swatch = 'saltbreadRidge'
                else:
                    swatch = 'saltbreadCrust'
                swatches.append(swatch)
        crust = piece('Joined roll · baked fold',vertices,faces,'saltbreadCrust')
        for key in list(colors)[1:]:
            crust.data.materials.append(m.palette[key])
        for polygon, key in zip(crust.data.polygons,swatches):
            polygon.material_index = list(colors).index(key)
            polygon.use_smooth = True

    grains = Random(612)
    for _ in range(34):
        angle = grains.uniform(2.75,6.44)
        x,d,z = surface(angle,grains.uniform(.90,1.86))
        radius=grains.uniform(.00048,.00097)
        grain=block('Coarse sea salt crystal',0,0,0,radius*2,radius*1.65,
                    radius*1.30,'chalk',.00012)
        grain.location=(x,-d,z-.00025)
        grain.rotation_euler[2]=grains.uniform(0,pi)
