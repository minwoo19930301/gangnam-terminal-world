"""Consumer electronics, ceramics, housewares and leisure merchandise."""
from math import sin, cos, tau, pi
from geometry import model, block, rod, ring, oval, badge, arch, face_ring, disc, lathe, piece, basin, dish, front


@model
def mug():
    lathe('Stoneware cup and rolled rim',0,0,0,[(.031,0),(.037,.004),(.041,.073),(.041,.081),
          (.037,.082),(.037,.076),(.032,.011)],'turquoise')
    rod('Loop handle',[(.037+.029*sin(pi*i/20),0,.041+.024*cos(pi*i/20)) for i in range(21)],.005,'turquoise')


@model
def plate():
    dish(.114,'chalk',.019)
    for r in [.102,.107]:ring('Cobalt border',0,0,.018,.001+r,.0008,'denim')


@model
def bowl():
    basin(.080,.060,'celadon')
    ring('Glazed lip',0,0,.060,.078,.0015,'pesto')


@model
def camera():
    block('Camera body',0,0,0,.127,.045,.069,'ink',.006)
    block('Rubber grip',.047,.020,.001,.033,.027,.063,'cocoa',.005)
    front('Viewfinder housing',[(-.043,.065),(-.034,.085),(-.009,.085),(.002,.065)],0,.039,'ink',.002)
    for d,r,col in [(.028,.032,'steel'),(.036,.030,'ink'),(.046,.030,'stone'),(.052,.027,'ink')]:
        badge('Concentric lens barrel',-.018,d,.036,r,r,col)
    badge('Coated front element',-.018,.056,.036,.020,.020,'screen')
    badge('Lens reflection',-.024,.058,.043,.005,.006,'turquoise')
    disc('Shutter dial',.042,0,.069,.010,.006,'silver')


@model
def laptop():
    block('Aluminium keyboard deck',0,0,.001,.318,.210,.010,'silver',.006)
    block('Trackpad',0,.062,.011,.106,.060,.0007,'stone',.003)
    for r in range(5):
        for k in range(13):
            block('Inset key',-.133+k*.022,-.065+r*.018,.011,.017,.013,.0017,'ink',.0014)
    front('Slim display lid',[(-.157,.012),(.157,.012),(.157,.205),(-.157,.205)],-.099,.007,'ink',.003)
    block('Display glass',0,-.095,.024,.300,.0015,.169,'screen',.001)
    for i,c in enumerate(['denim','turquoise','celadon']):
        front('Screen colour fields',[(-.144+i*.04,.026),(.028+i*.04,.026),(-.006+i*.04,.076+i*.019)],
              -.093+i*.0002,.0003,c)


@model
def headphones():
    arch('Padded headband',0,0,.091,.072,.093,.009,'ink',28)
    for s in [-1,1]:
        rod('Metal yoke',[(s*.071,0,.099),(s*.074,0,.072),(s*.069,0,.052)],.005,'silver')
        oval('Over-ear cup',s*.069,0,.042,.019,.033,.042,'navy')
        oval('Cushion',s*.053,0,.042,.011,.032,.039,'ink')


@model
def appliance():
    block('Espresso machine chassis',0,-.030,.005,.188,.135,.229,'wine',.012)
    block('Drip tray',0,.004,0,.193,.212,.022,'steel',.005)
    for i in range(11):block('Drain slot',-.076+i*.015,.066,.022,.005,.057,.001,'ink')
    block('Espresso group',0,.037,.156,.182,.066,.059,'steel',.007)
    lathe('Portafilter basket',-.025,.066,.140,[(.019,0),(.022,.006),(.022,.020)],'silver')
    rod('Portafilter handle',[(-.010,.067,.153),(.073,.092,.151)],.006,'ink')
    for x in [-.059,.025,.059]:badge('Control button',x,.073,.188,.007,.007,'ink')
    rod('Steam wand',[(.069,.043,.155),(.079,.059,.078),(.069,.073,.064)],.0035,'silver')


@model
def robotvac():
    lathe('Low round chassis',0,0,0,[(.155,0),(.168,.010),(.172,.048),(.168,.061),(.154,.064)],'pearl')
    ring('Bumper',0,0,.035,.171,.004,'ink')
    lathe('Lidar turret',0,-.062,.063,[(.041,0),(.041,.020),(.036,.023)],'pearl')
    disc('Turret lens',0,-.062,.085,.032,.003,'ink')
    badge('Front sensor',0,.170,.035,.041,.011,'screen')


@model
def chair():
    for x in [-.178,.178]:
        for d in [-.153,.153]:
            rod('Tapered oak leg',[(x*1.10,d*1.12,0),(x,d,.445)],.016,'toast',10)
    block('Upholstered seat',0,0,.408,.430,.399,.060,'celadon',.025)
    for x in [-.176,.176]:
        rod('Back uprights',[(x,-.161,.418),(x,-.206,.784)],.016,'toast',10)
    block('Curved timber back',0,-.201,.667,.416,.041,.115,'wheat',.016)


@model
def lamp():
    lathe('Weighted foot',0,0,0,[(.096,0),(.103,.008),(.101,.015),(.075,.019)],'brass')
    rod('Stem',[(0,0,.015),(0,0,.282)],.006,'brass')
    lathe('Fabric shade',0,0,.231,[(.146,0),(.145,.005),(.089,.142),(.085,.143),(.141,.005)],'chalk',1,36)


@model
def bicycle():
    r=.327;half=.510
    for x in [-half,half]:
        face_ring('Tread',x,0,r,r,r,.020,'ink',60)
        face_ring('Polished wheel rim',x,0,r,r-.023,r-.023,.008,'silver',52)
        for j in range(20):
            a=tau*j/20
            rod('Spoke',[(x,0,r),(x+(r-.025)*cos(a),0,r+(r-.025)*sin(a))],.0018,'steel',5)
    a=(-half,0,r);b=(-.125,0,.313);c=(-.190,0,.730);d=(.364,0,.715)
    for start,end in [(a,b),(a,c),(b,c),(c,d),(b,d),(d,(half,0,r))]:
        rod('Butted frame tube',[start,end],.015,'turquoise',10)
    rod('Seat post',[c,(-.217,0,.822)],.012,'silver')
    oval('Saddle',-.234,0,.828,.080,.057,.018,'ink')
    rod('Stem and bars',[d,(.340,0,.837),(.385,0,.853),(.385,.162,.853)],.010,'steel')
    rod('Opposite bar',[(.385,0,.853),(.385,-.162,.853)],.010,'steel')
    face_ring('Chainring',-.125,.026,.313,.077,.077,.008,'steel')
    rod('Crank arm',[(-.125,.034,.313),(-.051,.044,.222)],.008,'steel')
    block('Pedal',-.051,.064,.214,.062,.052,.016,'ink',.002)


@model
def bed():
    block('Upholstered bed base',0,0,.071,1.18,1.88,.231,'stone',.034)
    for x in [-.49,.49]:
        for d in [-.83,.83]:block('Bed foot',x,d,0,.075,.075,.083,'cocoa',.004)
    block('Deep headboard',0,-.955,.120,1.23,.095,.813,'celadon',.052)
    block('Mattress',0,0,.296,1.16,1.86,.180,'chalk',.045)
    block('Duvet',0,.181,.457,1.165,1.49,.066,'denim',.035)
    block('Turned-down edge',0,-.529,.506,1.153,.117,.035,'aqua',.014)
    for x in [-.279,.279]:oval('Pillow',x,-.700,.505,.251,.159,.061,'chalk')


@model
def vase():
    lathe('Glazed belly and narrow neck',0,0,0,[(.040,0),(.055,.008),(.075,.051),(.071,.091),(.055,.114),
          (.027,.141),(.024,.168),(.028,.171),(.028,.179),(.023,.181),(.020,.168)],'celadon')


@model
def pot():
    lathe('Enamelled casserole',0,0,0,[(.074,0),(.083,.008),(.087,.078),(.087,.093),(.081,.095)],'wine')
    lathe('Domed lid',0,0,.093,[(.090,0),(.089,.005),(.074,.013),(.034,.023),(.007,.025)],'wine')
    lathe('Lid knob',0,0,.114,[(.012,0),(.009,.006),(.017,.010),(.016,.017)],'brass')
    for s in [-1,1]:rod('Cast handle',[(s*.080,-.025,.077),(s*.106,-.024,.077),
                                      (s*.113,0,.077),(s*.106,.024,.077),(s*.080,.025,.077)],.005,'wine')


@model
def glass():
    lathe('Glass foot and stem',0,0,0,[(.033,0),(.035,.002),(.031,.004),(.005,.009),(.003,.065),(.007,.079)],'glass')
    lathe('Tulip-shaped bowl',0,0,.078,[(.006,0),(.026,.012),(.035,.037),(.036,.063),
          (.030,.093),(.028,.093),(.033,.062),(.032,.037),(.024,.015),(.006,.003)],'aqua')


@model
def umbrella():
    n=12;v=[(0,0,.70)]
    for i in range(n*2):
        a=tau*i/(n*2);r=.476 if i%2==0 else .453
        v.append((r*cos(a),r*sin(a),.513 if i%2==0 else .535))
    faces=[(0,i+1,(i+1)%(n*2)+1) for i in range(n*2)]
    canopy=piece('Scalloped fabric canopy',v,faces,'denim')
    mod=canopy.modifiers.new('Fabric thickness','SOLIDIFY');mod.thickness=.002
    for i in range(n):
        a=tau*i/n;rod('Rib',[(0,0,.698),(.476*cos(a),.476*sin(a),.512)],.002,'steel',5)
    rod('Shaft',[(0,0,.061),(0,0,.714)],.005,'steel')
    rod('Crook handle',[(.026-.026*cos(pi*i/20),0,.061-.049*sin(pi*i/20)) for i in range(21)],.010,'toast')


@model
def pen():
    lathe('Lacquered fountain pen',0,0,0,[(.004,0),(.006,.004),(.007,.067),(.006,.099),(.004,.107)],'navy')
    lathe('Gilt nib',0,0,.106,[(.004,0),(.004,.004),(.001,.014)],'gold',.5,8)
    ring('Cap band',0,0,.046,.0066,.0007,'gold')
    rod('Pocket clip',[(.006,0,.006),(.009,0,.009),(.008,0,.032),(.006,0,.035)],.001,'gold')


@model
def frame():
    for x in [-.073,.073]:block('Frame side',x,0,0,.011,.019,.199,'toast',.001)
    for z in [0,.187]:block('Frame rail',0,0,z,.154,.019,.012,'toast',.001)
    block('Mat board',0,0,.009,.142,.008,.180,'cream')
    block('Artwork',0,.005,.029,.105,.001,.138,'turquoise')
    front('Mountain silhouette',[(-.052,.029),(.052,.029),(.052,.064),(.020,.099),(0,.075),(-.025,.118),(-.052,.093)],
          .006,.001,'pesto')


@model
def golfclub():
    rod('Tapered steel shaft',[(.027,0,.026),(0,0,.956)],.005,'silver',10)
    rod('Rubber grip',[(.008,0,.784),(0,0,.957)],.012,'ink',12)
    front('Iron head',[(-.081,.003),(.031,0),(.043,.026),(.014,.035),(-.052,.059),(-.091,.047)],0,.025,'steel',.004)
    for i in range(4):rod('Scoring grooves',[(-.076,.014,.010+i*.006),(-.012,.014,.010+i*.006)],.00065,'ink',4)
