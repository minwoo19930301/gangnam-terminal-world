"""Cut flowers and the arranged stock from the Reborn and Gotomall flower counters."""
from math import cos, sin, tau, pi
from geometry import model, front, piece, rod, oval, block, disc, ring, lathe
from textiles_jewelry import basket


def leaf(x,d,z,dx,dd,dz,width,color):
    length=max((dx*dx+dd*dd)**.5,.0001)
    nx,nd=-dd/length*width,dx/length*width
    v=[(x,d,z),(x+.5*dx+nx,d+.5*dd+nd,z+.58*dz),(x+dx,d+dd,z+dz),
       (x+.5*dx-nx,d+.5*dd-nd,z+.58*dz),(x+.47*dx,d+.47*dd,z+.51*dz+.002)]
    piece('Folded leaf blade',v,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],color)


def petals(x,d,z,n,size,wide,tone,rotation=0,curve=.004):
    # The display heads tilt toward the shopper, exposing corollas even at walking eye height.
    for i in range(n):
        a=tau*i/n+rotation
        def at(radius,side,bend):
            u=radius*cos(a)-side*sin(a);v=radius*sin(a)+side*cos(a)
            return (x+u,d+.6*v+bend,z+.8*v-.7*bend)
        v=[at(0,0,0),at(size*.48,wide,curve*.55),at(size*.81,wide*.72,curve*.45),
           at(size,0,curve),at(size*.81,-wide*.72,curve*.45),at(size*.48,-wide,curve*.55),at(size*.57,0,0)]
        piece('Radial petal',v,[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)],tone)


@model
def gerbera():
    rod('Long bare scape',[(0,0,0),(.003,-.003,.22),(0,-.004,.41)],.0031,'leaf')
    oval('Green involucre',0,-.004,.41,.014,.009,.012,'pesto')
    petals(0,.003,.418,32,.047,.0039,'coral')
    petals(0,.005,.42,25,.032,.0032,'rose',.12)
    oval('Daisy disc',0,.010,.422,.014,.005,.010,'cocoa')
    for i in range(35):
        a=i*2.4;r=.012*((i+.3)/35)**.5
        oval('Tiny disk floret',r*cos(a),.014+.3*r*sin(a),.422+.66*r*sin(a),.001,.0007,.001,'saffron',8)


@model
def gomphrena():
    for i,(x,d,z,tone) in enumerate([(-.033,.005,.235,'wine'),(.014,-.009,.274,'lavender'),(.040,.008,.209,'rose')]):
        rod('Spray stem',[(i*.002,0,0),(x*.42,d*.45,z*.58),(x,d,z)],.0018,'pesto')
        for j,s in enumerate((-1,1)):
            leaf(x*.48,d*.4,z*(.56+j*.09),s*.024,.009,.024,.007,'leaf')
        oval('Oval globe amaranth head',x,d,z,.012,.011,.015,tone,16)
        for j in range(53):
            a=j*2.4;v=2*(j+.5)/53-1;r=.011*max(0,1-v*v)**.5
            xx=x+r*cos(a);dd=d+r*sin(a);zz=z+.014*v
            leaf(xx,dd,zz,.003*cos(a),.003*sin(a),.004,.0018,tone if j%6 else 'rose')


@model
def oxypetalum():
    for i,(x,d,z) in enumerate([(-.039,.006,.279),(-.009,-.005,.345),(.027,.010,.307),(.046,-.003,.329)]):
        rod('Branching blue star stem',[(0,0,0),(.009,0,.18),(x*.52,d*.54,.24),(x,d,z)],.0015,'leaf')
        leaf(x*.56,d*.4,.226+(i%2)*.023,(-1)**i*.023,.011,.026,.008,'olive')
        petals(x,d,z,5,.015,.0043,'denim',i*.62,.0013)
        oval('White star eye',x,d+.003,z,.003,.002,.0025,'chalk',12)
    for s in (-1,1):
        rod('Bud stalk',[(0,0,.24),(.012*s,-.012,.277)],.001,'leaf')
        oval('Unopened bud',.012*s,-.012,.28,.003,.003,.007,'celadon',12)


@model
def eucalyptus():
    for i,(x,d,h) in enumerate([(-.035,.009,.33),(.018,-.019,.39),(.051,.016,.315)]):
        rod('Cut eucalyptus spray',[(0,0,0),(x*.46,d*.5,h*.51),(x,d,h)],.0017,'toast')
        for j in range(8):
            frac=.2+.1*j
            for s in (-1,1):
                a=i+.60*j+(0 if s==1 else pi);radius=.023-.0017*j
                xx=x*frac;dd=d*frac;zz=h*frac
                cx=xx+radius*.75*cos(a);cd=dd+radius*.75*sin(a)
                rod('Short petiole',[(xx,dd,zz),(cx,cd,zz+.002)],.0008,'olive',5)
                v=[(cx+radius*cos(tau*k/14)*1.12,cd+radius*.75*sin(tau*k/14),
                    zz+.007+.009*sin(tau*k/14)+.38*radius*cos(tau*k/14+i)) for k in range(14)]
                v.append((cx,cd,zz+.010));piece('Silver dollar leaf',v,[(k,(k+1)%14,14) for k in range(14)],'celadon' if j%3 else 'pesto')


@model
def flowerbasket():
    basket()
    for i in range(21):
        a=i*2.4;r=.090*((i+.4)/21)**.5
        x=r*cos(a);d=r*.77*sin(a);z=.174-.045*r/.09+.015*(i%3)/2
        rod('Flower stem',[(x*.44,d*.44,.074),(x,d,z)],.0018,'pesto',6)
        for side in (-1,1):
            la=a+side*.76
            leaf(x*.56,d*.54,.098,.065*cos(la),.065*sin(la),.039+.014*(i%3),.016,
                 'pesto' if i%3 else 'olive')
        tone=('rose','pearl','lavender','cream','coral')[i%5]
        petals(x,d,z,10,.027,.009,tone,a,.006)
        petals(x,d+.002,z+.002,7,.017,.0055,tone,a+.28,.005)
        oval('Flower eye',x,d+.004,z+.002,.004,.003,.003,'wheat',10)
    rod('Overhead woven handle',[(-.113*cos(pi*i/30),-.012,.091+.132*sin(pi*i/30)) for i in range(31)],.004,'toast')


@model
def pottedorchid():
    lathe('Tapered ceramic cachepot',0,0,0,[(.051,0),(.054,.004),(.066,.10),(.067,.112),(.060,.115),(.058,.103)],'pearl')
    disc('Bark growing medium',0,0,.104,.059,.004,'espresso')
    for i in range(7):
        a=i*tau/7
        leaf(0,0,.11,.106*cos(a),.09*sin(a),.029+.012*(i%2),.025,'pesto')
    for i in range(2):
        s=1 if i else -1
        points=[(s*.016,0,.11),(s*.018,0,.239),(0,-.008,.375),(s*.064,-.002,.448),(s*.119,.009,.412)]
        rod('Arching moth orchid spike',points,.0025,'pesto')
        for j in range(4):
            t=j/3;xx=s*(.036+.081*t);zz=.433+.018*sin(pi*t)-.026*t
            petals(xx,.004,zz,5,.032,.013,'pearl',.3,.003)
            oval('Magenta lip',xx,.016,zz-.002,.006,.003,.005,'wine',12)


@model
def ankleboot():
    outline=[(-.115,.026),(-.117,.153),(-.112,.182),(-.049,.179),(-.043,.102),(-.015,.065),
             (.025,.050),(.094,.047),(.125,.036),(.126,.021),(.100,.014),(-.015,.014),(-.047,.026)]
    front('Leather ankle boot upper',outline,0,.090,'cocoa',.007)
    front('Stacked block heel',[(-.113,0),(-.062,0),(-.046,.026),(-.113,.036)],0,.078,'espresso',.002)
    front('Stitched leather outsole',[(-.114,.028),(-.052,.029),(.005,.012),(.118,.014),(.13,.020),
          (.126,.013),(.115,.006),(-.006,.004),(-.05,.019),(-.115,.02)],0,.094,'espresso',.001)
    panel=[(-.109,.154),(-.091,.158),(-.059,.157),(-.063,.099),(-.081,.088),(-.099,.098)]
    for s in [-1,1]:front('Elastic Chelsea gusset',panel,s*.045,.002,'espresso',.0015)
    rod('Heel pull loop',[(-.107,0,.178),(-.114,0,.201),(-.102,0,.208),(-.100,0,.178)],.0035,'cocoa')


@model
def ornamentset():
    block('Divided carton',0,0,0,.223,.153,.014,'wheat',.002)
    for s in (-1,1):
        block('Carton side',s*.110,0,.01,.004,.155,.039,'cream')
        block('Carton end',0,s*.076,.01,.219,.004,.039,'cream')
    for i in range(6):
        x=(i%3-1)*.071;d=(i//3-.5)*.071;z=.05
        oval('Glass bauble',x,d,z,.032,.032,.032,['wine','gold','navy','copper','pesto','rose'][i])
        lathe('Pressed metal cap',x,d,z+.030,[(.007,0),(.007,.006),(.005,.007)],'gold')
        rod('Hanging loop',[(x+.006*cos(j*tau/14),d,z+.042+.005*sin(j*tau/14)) for j in range(15)],.001,'gold',6)


@model
def massagesofa():
    # Rounded salon-style chair with thick foot cradle, open arms and upholstered head cushion.
    lathe('Swivel plinth',0,0,0,[(.26,0),(.28,.026),(.26,.052),(.17,.071)],'espresso',1.1)
    block('Upholstered seat base',0,0,.065,.66,.63,.22,'stone',.075)
    block('Seat pad',0,.015,.282,.48,.45,.103,'cream',.046)
    for s in [-1,1]:
        front('Curved side shell',[(s*.21,.175),(s*.34,.195),(s*.368,.34),(s*.357,.658),(s*.300,.731),
              (s*.235,.618)],-.021,.53,'stone',.027)
        oval('Foam arm rest',s*.30,.018,.566,.071,.191,.078,'cream')
    back=[(-.278,.326),(-.285,.74),(-.22,.91),(-.15,.963),(.15,.963),(.22,.91),(.285,.74),(.278,.326)]
    front('High massage backrest',back,-.213,.18,'stone',.025)
    oval('Quilted head cushion',0,-.095,.794,.177,.059,.104,'cream')
    oval('Lumbar back cushion',0,-.077,.557,.186,.066,.136,'cream')
    block('Foldable calf support',0,.283,.075,.424,.14,.196,'stone',.040)
    for x in [-.10,.10]:oval('Padded leg recess',x,.350,.188,.079,.019,.064,'cream')


@model
def wreath():
    # A hanging ring of overlapping evergreen sprigs, finished with red berries and a ribbon.
    for k,tone in enumerate(('cocoa','toast')):
        rod('Twisted willow frame',[(.14*cos(i*tau/60),.005*sin(i*tau/60*5+k),.170+.14*sin(i*tau/60)) for i in range(61)],.005,tone)
    for i in range(47):
        a=i*tau/47
        x=.139*cos(a);z=.170+.139*sin(a);tx=-sin(a);tz=cos(a)
        for s in (-1,1):
            dx=.035*tx+s*.021*cos(a);dz=.035*tz+s*.021*sin(a)
            norm=(dx*dx+dz*dz)**.5
            nx=-dz/norm*.009;nz=dx/norm*.009
            v=[(x,.012,z),(x+.5*dx+nx,.014,z+.5*dz+nz),(x+dx,.018,z+dz),
               (x+.5*dx-nx,.014,z+.5*dz-nz),(x+.42*dx,.021,z+.42*dz)]
            piece('Fan of glossy evergreen leaves',v,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'leaf' if i%3==0 else 'pesto')
        if i%5==0:
            for j in range(3):oval('Berry cluster',x+.008*cos(j*tau/3),.024,z+.007*sin(j*tau/3),.005,.004,.005,'tomato',10)
    for s in (-1,1):
        front('Ribbon bow',[(0,.05),(s*.035,.072),(s*.05,.07),(s*.054,.051),(s*.026,.046),(0,.05)],.025,.004,'wine')
        front('Dovetail ribbon',[(0,.052),(s*.014,.052),(s*.030,.013),(s*.02,.022),(s*.015,.013)],.025,.003,'wine')
    rod('Hanging loop',[(-.008,0,.309),(0,0,.341),(.008,0,.309)],.002,'gold')
