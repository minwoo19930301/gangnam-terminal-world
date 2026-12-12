"""Specific retail forms for the named products carried in the store catalog."""
from math import sin, cos, tau, pi
from geometry import model, block, rod, ring, oval, arch, face_ring, disc, badge, lathe, front, piece
from retail import garment


@model
def eyeglasses():
    for s in [-1,1]:
        face_ring('Wire rim',s*.034,0,.023,.028,.020,.00165,'brass')
        rod('Folding temple',[(s*.062,0,.028),(s*.066,-.086,.031),(s*.061,-.116,.012)],.0016,'cocoa')
    rod('Bridge',[(-.007,0,.028),(0,.002,.033),(.007,0,.028)],.0014,'brass')


@model
def snorkel():
    oval('Face seal',0,0,.106,.082,.047,.105,'ink')
    badge('Mask frame',0,.043,.120,.077,.089,'stone')
    badge('Panoramic lens',0,.050,.127,.069,.072,'screen')
    rod('Purge valve seat',[(-.040,.057,.085),(0,.067,.057),(.040,.057,.085)],.007,'ink')
    badge('Purge valve',0,.061,.053,.018,.017,'stone')
    rod('Breathing tube',[(.041,-.006,.180),(.068,-.013,.257),(.090,-.017,.324)],.012,'ink')
    oval('Dry-top float',.090,-.017,.326,.015,.014,.022,'coral')


@model
def cutlery():
    for x in [-.033,0,.034]:
        rod('Polished handle',[(x,.081,.005),(x,.043,.006),(x,-.046,.009)],.0035,'silver')
    oval('Oval spoon bowl',-.033,-.067,.013,.015,.023,.004,'silver')
    block('Fork base',0,-.051,.008,.019,.012,.003,'silver',.001)
    for i in range(4):
        rod('Rounded fork tine',[((i-1.5)*.005,-.051,.010),((i-1.5)*.005,-.077,.012)],.0012,'silver',5)
    block('Table knife blade',.037,-.064,.008,.012,.052,.003,'steel',.0015)


@model
def scooter():
    for x in [-.30,.31]:
        face_ring('Polyurethane wheel',x,0,.070,.055,.055,.013,'ink')
        face_ring('Wheel hub',x,0,.070,.031,.031,.009,'turquoise')
    block('Low deck',-.015,0,.064,.533,.092,.021,'turquoise',.009)
    rod('Head tube',[(.31,0,.071),(.28,0,.196),(.211,0,.716)],.014,'silver')
    rod('Handlebar',[(.211,-.144,.718),(.211,.144,.718)],.011,'steel')
    for s in [-1,1]:rod('Grips',[(.211,s*.073,.718),(.211,s*.149,.718)],.016,'ink')


@model
def textile():
    for i,col in enumerate(['denim','aqua','pearl']):
        block('Folded cotton gift square',0,0,.012*i,.132,.142,.012,col,.004)
    for x in [-.044,.044]:
        block('Printed border',x,0,.036,.003,.135,.0007,'denim')
    for i in range(12):
        x=(i%4-1.5)*.020;d=(i//4-1)*.031
        oval('Printed motif',x,d,.037,.004,.006,.0005,'turquoise',9)


@model
def loafer():
    outline=[(-.124,.011),(-.125,.061),(-.103,.067),(-.074,.053),(-.048,.049),(-.023,.073),
             (.013,.068),(.065,.042),(.114,.032),(.127,.018),(.122,.011)]
    front('Calf leather upper',outline,0,.090,'cocoa',.007)
    front('Leather outsole',[(-.127,0),(-.072,0),(-.060,.006),(.108,.002),(.129,.008),(.126,.016),(-.126,.015)],0,.092,'espresso',.002)
    rod('Saddle',[(.013,-.041,.048),(.008,0,.068),(.013,.041,.048)],.007,'toast')
    for s in [-1,1]:rod('Moccasin seam',[(.029,s*.034,.048),(.076,s*.031,.037),(.103,s*.010,.033)],.0012,'wheat')


@model
def clog():
    oval('Moulded clog outsole',0,0,.011,.123,.050,.011,'ink')
    oval('Ventilated toe box',.034,0,.030,.093,.048,.026,'turquoise')
    for i in range(14):
        x=.008+(i%5)*.018;d=((i//5)-1)*.018
        oval('Vent perforation',x,d,.056-.018*((x-.035)/.092)**2-.008*(d/.038)**2,.0035,.003,.0005,'ink',10)
    rod('Pivoting heel strap',[(-.013+.099*cos(pi+pi*i/24),.041*sin(pi+pi*i/24),.031+.004*sin(pi*i/24)) for i in range(25)],.006,'turquoise')
    for s in [-1,1]:oval('Strap pivot',-.025,.046*s,.034,.004,.002,.004,'silver',10)


@model
def sofa():
    for x in [-.75,.75]:
        for d in [-.29,.29]:block('Leg',x,d,0,.063,.068,.078,'toast',.006)
    block('Upholstered seat base',0,0,.065,1.73,.73,.204,'celadon',.052)
    for x in [-.38,.38]:
        block('Seat cushion',x,.025,.263,.738,.605,.119,'celadon',.047)
        block('Back cushion',x,-.281,.343,.747,.174,.337,'celadon',.060)
    for s in [-1,1]:block('Rounded upholstered arm',s*.789,.007,.217,.158,.690,.244,'celadon',.058)


@model
def armchair():
    block('Ergonomic seat',0,0,.418,.482,.421,.072,'ink',.030)
    block('Mesh back',0,-.201,.472,.457,.041,.395,'stone',.040)
    for j in range(10):rod('Tension mesh weave',[(-.190,-.177,.500+j*.036),(.190,-.177,.500+j*.036)],.004,'ink')
    rod('Height cylinder',[(0,0,.090),(0,0,.421)],.027,'steel')
    for i in range(5):
        a=tau*i/5;x=.257*cos(a);d=.257*sin(a)
        rod('Five star base',[(0,0,.103),(x,d,.051)],.016,'ink')
        oval('Caster',x,d,.027,.030,.020,.027,'ink')
    for s in [-1,1]:
        rod('Arm post',[(s*.224,.026,.434),(s*.245,.012,.612)],.014,'ink')
        block('Arm rest',s*.238,0,.605,.055,.201,.030,'ink',.012)


@model
def fridge():
    block('Tall refrigerator cabinet',0,0,.034,.65,.57,1.69,'steel',.019)
    block('Recessed plinth',0,0,0,.605,.54,.043,'ink',.006)
    for bottom,height in [(.041,.513),(.561,1.155)]:
        block('Stainless door',0,.294,bottom,.639,.043,height,'silver',.011)
        block('Door handle',-.255,.327,bottom+height*.25,.015,.030,height*.51,'steel',.004)


@model
def litterbox():
    block('Self-cleaning base',0,0,0,.466,.497,.177,'pearl',.037)
    oval('Rotating drum',0,0,.344,.245,.234,.271,'chalk')
    badge('Large access opening',0,.212,.348,.179,.190,'ink')
    face_ring('Porthole seal',0,.214,.348,.181,.192,.010,'stone')
    block('Entry step',0,.205,.045,.326,.145,.070,'stone',.013)
    for i in range(7):block('Step grille',0,.166+i*.013,.114,.274,.005,.001,'ink')


@model
def toycar():
    block('Brick-built sports car body',0,0,.025,.212,.084,.032,'tomato',.004)
    front('Windscreen and cabin',[(-.045,.055),(-.024,.090),(.038,.090),(.059,.055)],0,.073,'screen',.003)
    block('Roof',.005,0,.089,.071,.074,.005,'tomato',.002)
    for x in [-.063,.063]:
        for s in [-1,1]:
            badge('Tyre',x,s*.044,.024,.023,.023,'ink')
            badge('Wheel hub',x,s*.047,.024,.013,.013,'silver')
    for s in [-1,1]:
        block('Headlamp',.105,s*.029,.046,.002,.016,.008,'pearl')
        block('Tail lamp',-.105,s*.032,.041,.002,.014,.006,'wine')
    for x in [-.081,-.068,.076,.089]:
        for d in [-.022,.022]:disc('Stud',x,d,.056,.005,.002,'tomato')


@model
def trainset():
    for x in [-.060,.048]:
        block('Wooden carriage',x,0,.022,.096,.045,.033,'coral' if x<0 else 'wheat',.005)
        for offset in [-.029,.029]:
            for s in [-1,1]:badge('Train wheel',x+offset,s*.025,.014,.014,.014,'ink')
        block('Carriage roof',x,0,.064,.091,.050,.008,'navy',.003)
        for offset in [-.027,0,.027]:
            block('Carriage window',x+offset,.022,.044,.019,.002,.016,'screen',.002)
    rod('Coupling',[(-.015,0,.033),(.008,0,.033)],.004,'ink')


@model
def pretzel():
    # Follow the baker's dough twist with a single round-edged strand.
    from mathutils import Vector
    points=[(-.030,.036,.009),(-.044,.007,.009),(-.051,-.022,.009),(-.027,-.042,.009),
            (0,-.030,.009),(.028,-.042,.009),(.051,-.024,.009),(.045,.008,.009),(.025,.035,.009),
            (0,.041,.009),(-.027,.031,.009),(-.016,.009,.018),(.020,-.021,.018)]
    rod('Baked twisted dough',points,.009,'wheat',12)
    rod('Opposite crossing',[(.029,.031,.009),(.017,.011,.009),(-.020,-.021,.012)],.009,'wheat',12)
    for i in range(1,len(points)-1):
        x,d,z=points[i];oval('Coarse salt',x,d,z+.008,.0017,.0016,.0008,'chalk',8)


@model
def pendantlamp():
    lathe('Opaline hanging diffuser',0,0,0,[(.021,0),(.123,.013),(.192,.047),(.210,.073),(.203,.106),
          (.153,.151),(.091,.175),(.027,.182)],'pearl',1,40)
    rod('Pendant cable',[(0,0,.182),(0,0,.532)],.0026,'ink')
    disc('Ceiling rose',0,0,.523,.038,.016,'pearl')


@model
def hanbok():
    front('Full gathered chima',[(-.262,0),(.262,0),(.182,.336),(.116,.518),(.084,.573),(-.084,.573),(-.116,.518),(-.182,.336)],0,.055,'rose',.009)
    for i in range(-4,5):
        rod('Skirt gather',[(i*.023,.030,.510),(i*.048,.030,.035)],.0025,'coral')
    front('Short jeogori and sleeves',[(-.296,.466),(-.242,.434),(-.116,.526),(-.109,.479),(.106,.479),
          (.117,.526),(.242,.434),(.297,.466),(.130,.616),(.060,.656),(-.060,.656),(-.130,.616)],0,.063,'chalk',.007)
    rod('Contrast collar',[(-.061,.035,.646),(-.010,.038,.600),(.050,.038,.554),(.076,.038,.548)],.007,'celadon')
    for s in [-1,1]:rod('Goreum ribbons',[(.068,.039,.548),(.080+s*.023,.040,.522),(.067+s*.027,.042,.453)],.006,'wine')


@model
def puffer():
    garment('navy',True)
    for j in range(6):
        block('Quilted baffle',0,.012,.025+j*.034,.194,.020,.029,'navy',.010)
    rod('Centre zip',[(0,.026,.017),(0,.026,.279)],.0016,'steel')
    for s in [-1,1]:
        rod('Slant hand pocket',[(s*.054,.027,.047),(s*.083,.027,.085)],.0015,'ink')


@model
def runningwatch():
    oval('Silicone sport band on stand',0,0,.040,.019,.030,.040,'saffron')
    badge('Round running watch case',0,.031,.040,.024,.024,'ink')
    badge('AMOLED display',0,.034,.040,.020,.020,'screen')
    for i in range(3):block('Activity metrics',-.002,.035,.032+i*.007,.019-i*.003,.0009,.0014,['chalk','saffron','turquoise'][i])
    for k in range(5):badge('Strap holes',0,.021,.005+k*.003,.002,.0009,'ink')


@model
def cupandsaucer():
    lathe('Porcelain saucer',0,0,0,[(.036,0),(.043,.003),(.068,.007),(.070,.010),(.064,.010),(.040,.005)],'chalk')
    lathe('Teacup',0,0,.006,[(.022,0),(.025,.003),(.035,.022),(.040,.052),(.037,.053),(.033,.043)],'chalk')
    rod('High handle',[(.034+.023*sin(pi*i/20),0,.032+.024*cos(pi*i/20)) for i in range(21)],.003,'denim')
    for i in range(16):
        a=tau*i/16;rod('Blue fluted ornament',[(.031*cos(a),.031*sin(a),.020),(.036*cos(a+.045),.036*sin(a+.045),.040)],.0008,'denim')
    ring('Painted saucer edge',0,0,.011,.065,.0008,'denim')


@model
def tempura():
    from geometry import dish
    dish(.115)
    for x in [-.040,0,.041]:
        oval('Battered prawn',x,0,.024,.017,.053,.015,'wheat')
        for j in range(13):
            a=j*2.4
            oval('Panko flakes',x+.009*cos(a),-.041+j*.006,.032+.004*sin(a),.005,.005,.004,'cream',9)
        for s in [-1,1]:
            oval('Shrimp tail fan',x+s*.006,.053,.021,.006,.014,.004,'coral',10)


@model
def jeans():
    for side in [-1,1]:
        s=side
        front('Denim trouser leg',[(s*.006,.192),(s*.083,.194),(s*.086,.105),(s*.077,0),(s*.022,0)],
              0,.020,'denim',.002)
        rod('Inseam',[(s*.022,.011,.005),(s*.019,.011,.115),(s*.008,.011,.146)],.001,'wheat')
    block('Waistband',0,0,.187,.172,.026,.013,'denim',.002)
    badge('Jean button',.006,.014,.194,.003,.003,'brass')
    for s in [-1,1]:
        rod('Front pocket stitching',[(s*.020,.013,.184),(s*.043,.013,.166),(s*.081,.013,.162)],.0011,'wheat')


@model
def rawmeat():
    block('Butcher tray',0,0,0,.170,.121,.010,'ink',.006)
    for i in range(4):
        x=(i-1.5)*.037
        oval('Fresh beef slice',x,0,.015,.024,.049,.008,'wine')
        for j in range(4):
            d=(j-1.5)*.016
            rod('Fat marbling',[(x-.015,d-.007,.020),(x-.004,d,.023),(x+.014,d-.003,.020)],.0012,'cream')


@model
def seafood():
    block('Fish tray',0,0,0,.215,.115,.009,'ink',.006)
    oval('Whole fish',.012,0,.024,.072,.028,.018,'steel')
    front('Tail fin',[(-.056,.017),(-.099,.052),(-.092,.025),(-.097,.008)],0,.009,'denim')
    badge('Fish eye',.062,.021,.034,.004,.004,'ink')
    for i in range(6):rod('Fish scales',[(i*.013-.045,.020,.031),(i*.013-.049,.014,.039)],.0011,'stone')


@model
def fruit():
    for i,(x,d,z) in enumerate([(-.033,0,.032),(.028,.017,.031),(.005,-.023,.052)]):
        oval('Fresh orchard fruit',x,d,z,.032,.031,.032,'coral' if i!=1 else 'saffron')
        rod('Short woody stem',[(x,d,z+.028),(x+.002,d+.001,z+.038)],.0014,'toast')
        oval('Attached leaf',x+.008,d,z+.035,.009,.004,.001,'pesto',10)


@model
def tin():
    lathe('Tinned groceries',0,0,0,[(.031,0),(.034,.002),(.034,.087),(.031,.091)],'steel')
    lathe('Paper label',0,0,.009,[(.0343,0),(.0343,.070)],'wine')
    for z in [.015,.071]:ring('Label border',0,0,z,.0345,.0008,'cream')
    ring('Ring pull',0,0,.092,.010,.0017,'silver',.60)
    badge('Printed medallion',0,.035,.044,.017,.017,'cream')


@model
def packets():
    front('Heat sealed food pouch',[(-.045,0),(.045,0),(.051,.016),(.047,.115),(.047,.134),(-.047,.134),(-.047,.115),(-.051,.016)],0,.019,'cream',.002)
    for z in [.004,.124]:block('Heat seal',0,.010,z,.094,.002,.009,'pesto')
    block('Printed label',0,.011,.042,.073,.0007,.058,'wheat')
    for i in range(3):block('Product description',0,.012,.050+i*.013,.049-i*.010,.0006,.002,'cocoa')


@model
def golfball():
    oval('Golf ball',0,0,.0214,.0214,.0214,.0214,'chalk',32)
    for j in range(8):
        b=pi*(j+1)/10
        for i in range(14):
            a=tau*(i+j*.5)/14;r=.0212
            x=r*sin(b)*cos(a);d=r*sin(b)*sin(a);z=.0214+r*cos(b)
            oval('Shallow dimple',x,d,z,.0016,.0016,.0016,'pearl',7)


@model
def namestamp():
    # A pocket-sized cylindrical Korean name seal. The cuts on the face are decorative.
    parts = []
    shape = [(.0077,0),(.0080,.001),(.0080,.005),(.0077,.008),(.0075,.041),
             (.0078,.049),(.0078,.053),(.0074,.056),(.0060,.058),(.0031,.059)]
    parts.append(lathe('Polished wood seal handle',0,0,0,shape,'cocoa',sides=32))
    for z in [.004,.049,.051]:
        parts.append(ring('Turned handle trim',0,0,z,.00782,.00023,'brass'))
    for i in range(7):
        theta = i*tau/7
        points = []
        for j in range(12):
            h = .009 + .034*j/11
            a = theta + .026*sin(j*.65+i*.8)
            radius = .00773 - .00022*sin(pi*j/11)
            points.append((radius*cos(a),radius*sin(a),h))
        parts.append(rod('Fine grain in the barrel',points,.00009,'toast',5))
    parts.append(lathe('Vermilion stained seal face',0,0,-.0005,[(.00745,0),(.00765,.00045)],'wine'))
    parts.append(ring('Circular printing rim',0,0,-.00052,.00685,.00021,'coral'))
    for line in [[(-.004,-.003),(-.002,-.003),(-.002,.002),(-.004,.002)],
                 [(-.003,.004),(.004,.004),(.004,.002)],
                 [(.0003,-.004),(.0003,.0017),(.0025,.0017)],
                 [(.0025,-.0034),(.0042,-.0034),(.0042,.0002)]]:
        parts.append(rod('Carved geometric marks',[(x,d,-.00057) for x,d in line],.00029,'coral',6))
    for part in parts:
        # Lay the handle on the display with the printing surface turned toward the shopper.
        part.rotation_euler=(-pi/2,0,-.35)
        part.location.z=.0081
