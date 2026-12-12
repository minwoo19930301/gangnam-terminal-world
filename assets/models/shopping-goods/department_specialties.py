"""Full-size product silhouettes for Shinsegae specialty departments and House of Shinsegae."""
from math import cos, sin, pi, tau
from geometry import model, block, rod, ring, oval, badge, arch, face_ring, disc, lathe, piece, front


def barrel(name, x, d, z, profile, color):
    """Hollow annular shell around the front axis. The shop camera can see through it."""
    verts=[(x+r*cos(tau*i/40),d+depth,z+r*sin(tau*i/40)) for depth,r in profile for i in range(40)]
    faces=[(j*40+i,j*40+(i+1)%40,((j+1)%len(profile))*40+(i+1)%40,((j+1)%len(profile))*40+i)
           for j in range(len(profile)) for i in range(40)]
    o=piece(name,verts,faces,color)
    for f in o.data.polygons:f.use_smooth=True


@model
def hairdryer():
    # The Supersonic's defining silhouette is its annular jet, above a perpendicular handle.
    barrel('Open annular air multiplier',0,0,.206,[(-.035,.037),(-.031,.043),(.041,.044),(.047,.040),
           (.047,.017),(.040,.015),(-.029,.016),(-.035,.019)],'steel')
    barrel('Coloured outlet trim',0,0,.206,[(.046,.039),(.049,.037),(.049,.019),(.046,.018)],'copper')
    lathe('Brushless motor handle',0,-.006,.012,[(.014,0),(.017,.015),(.017,.153),(.014,.166)],'stone')
    for j in range(6):ring('Filter cage',0,-.006,.017+j*.004,.016,.0008,'ink')
    for z in (.125,.141):badge('Slide switch',0,.012,z,.003,.0045,'copper')
    rod('Power cord strain relief',[(0,-.006,.014),(0,-.006,0),(.014,-.005,-.012),(.045,-.002,-.013)],.003,'ink')


@model
def stroller():
    for s in (-1,1):
        for d,r in [(-.282,.135),(.275,.095)]:
            x=s*(.254 if d<0 else .219)
            discwheel=[(x,d+r*cos(tau*i/36),r+r*sin(tau*i/36)) for i in range(37)]
            rod('Rubber tyre',discwheel,.019,'ink')
            for j in range(6):
                a=tau*j/6
                rod('Wheel spoke',[(x,d,r),(x,d+(r-.012)*cos(a),r+(r-.012)*sin(a))],.009,'stone')
            oval('Axle cap',x,d,r,.021,.025,.025,'silver')
        rod('Rear strut and push handle',[(s*.25,-.28,.14),(s*.222,-.04,.62),(s*.209,-.32,.97)],.016,'ink')
        rod('Folding front frame',[(s*.22,.275,.10),(s*.221,.263,.28),(s*.213,-.018,.64)],.014,'steel')
    rod('Foam pushbar',[(-.213,-.32,.97),(-.17,-.345,1.00),(.17,-.345,1.00),(.213,-.32,.97)],.020,'cocoa')
    block('Underseat luggage sling',0,0,.252,.39,.39,.095,'ink',.042)
    block('Padded seat',0,.06,.478,.395,.3,.070,'stone',.028)
    for s in (-1,1):
        rod('Seat side bolster',[(s*.18,.18,.53),(s*.185,.02,.56),(s*.18,-.145,.75)],.029,'stone')
    piece('Reclined backrest',[(-.19,-.037,.50),(.19,-.037,.50),(.185,-.173,.763),(-.185,-.173,.763)],[(0,1,2,3)],'stone')
    pts=[]; faces=[]
    for j in range(10):
        a=pi*.03+j*pi*.84/9
        for i in range(13):
            b=pi*i/12
            pts.append((.22*cos(b),-.11+.212*cos(a)*sin(b),.723+.202*sin(a)*sin(b)))
    for j in range(9):
        for i in range(12):
            q=j*13+i;faces.append((q,q+1,q+14,q+13))
    piece('Extended sun canopy',pts,faces,'denim')
    for j in (0,4,9):rod('Canopy rib',pts[j*13:(j+1)*13],.004,'navy')
    rod('Padded safety bar',[(-.193,.115,.611),(-.146,.21,.63),(.146,.21,.63),(.193,.115,.611)],.012,'cocoa')


@model
def piano():
    # Stage piano on a folding X stand, with the 88 full-size keys in a 52/36 arrangement.
    for d in (-.10,.10):
        for s in (-1,1):
            rod('Crossed stand rail',[(s*.40,d,.042),(-s*.35,d,.70)],.016,'ink')
    for x in (-.405,.405):block('Rubber-capped stand foot',x,0,.008,.049,.41,.037,'ink',.006)
    block('Compact digital piano casing',0,0,.7,1.326,.277,.126,'ink',.015)
    for i in range(52):
        x=(i-25.5)*.0236
        block('Weighted white key',x,.061,.803,.0229,.148,.025,'chalk',.001)
        if i%7 in (0,2,3,5,6) and i<51:
            block('Raised black key',x+.0118,.028,.825,.0134,.085,.018,'ink',.001)
    for i in range(5):block('Function button',-.562+i*.029,-.080,.827,.017,.010,.002,'silver',.001)


@model
def speaker():
    block('Walnut speaker enclosure',0,0,0,.183,.152,.283,'toast',.009)
    block('Inset charcoal front baffle',0,.077,.011,.159,.006,.262,'ink',.006)
    for z,r in [(.097,.056),(.212,.028)]:
        badge('Recessed speaker cone',0,.081,z,r,r,'stone')
        face_ring('Rubber suspension',0,.084,z,r,r,.004,'navy')
        badge('Dust cap',0,.087,z,r*.43,r*.43,'ink')
    for x in [-.064,.064]:rod('Front grille pin',[(x,.08,.245),(x,.083,.245)],.002,'brass')


@model
def sideboard():
    # Tubular steel and corner balls surround each removable powder-coated module.
    for x in (-.74,0,.74):
        for d in (-.17,.17):
            rod('Chrome upright',[(x,d,.022),(x,d,.760)],.009,'silver')
            for z in (.075,.415,.755):oval('Connector ball',x,d,z,.014,.014,.014,'silver',12)
        for z in (.075,.415,.755):rod('Chrome depth rail',[(x,-.17,z),(x,.17,z)],.008,'silver')
    for z in (.075,.415,.755):
        for d in (-.17,.17):rod('Chrome horizontal rail',[(-.74,d,z),(.74,d,z)],.008,'silver')
        block('Lacquered steel shelf',0,0,z-.004,1.47,.336,.008,'pearl')
    for x in (-.37,.37):
        for z in (.085,.425):
            block('Drop-down panel',x,.16,z,.722,.012,.316,'pearl',.002)
            badge('Flush twist handle',x,.168,z+.257,.012,.012,'steel')
    for x in (-.735,.735):block('End panel',x,0,.079,.009,.329,.670,'pearl')


@model
def babycarrier():
    outline=[(-.12,.11),(-.18,.16),(-.16,.26),(-.095,.39),(-.116,.46),(-.08,.484),
             (.08,.484),(.116,.46),(.095,.39),(.16,.26),(.18,.16),(.12,.11)]
    front('Contoured denim support panel',outline,0,.031,'denim',.007)
    front('Quilted head support',[(-.105,.420),(-.09,.486),(.09,.486),(.105,.420),(.08,.393),(-.08,.393)],
          .022,.009,'denim',.004)
    for x in (-.082,.082):
        rod('Padded shoulder strap',[(x,.004,.45),(x*1.50,-.045,.562),(x*1.66,-.125,.517),(x*1.72,-.115,.274),(x*1.70,-.026,.183)],.022,'denim')
        rod('Webbing adjustment',[(x*1.76,.005,.274),(x*1.60,.025,.17)],.008,'navy')
    block('Quilted waistband',0,0,.060,.44,.045,.075,'denim',.018)
    for x in (-.159,.159):block('Waist adjuster',x,.027,.077,.031,.013,.034,'navy',.004)
    for j in range(4):
        side=.112-j*.012
        rod('Curved topstitch',[(-side,.019,.246+j*.019),(0,.020,.213+j*.019),(side,.019,.246+j*.019)],.0013,'chalk')


@model
def dress():
    # A hanging dress keeps the open arms and neck rather than using a solid mannequin body.
    silhouette=[(-.045,.94),(-.150,.906),(-.215,.739),(-.161,.711),(-.109,.783),
                (-.076,.593),(-.148,.348),(-.225,.043),(-.102,.023),(0,.040),(.128,.025),(.221,.055),
                (.148,.348),(.076,.593),(.109,.783),(.161,.711),(.215,.739),(.150,.906),(.045,.94),
                (.036,.905),(0,.889),(-.036,.905)]
    front('Short sleeve flared dress',silhouette,0,.035,'wine',.004)
    for i in (-2,-1,1,2):
        rod('Falling skirt pleat',[(i*.027,.021,.57),(i*.048,.020,.32),(i*.078,.020,.061)],.0022,'rose')
    rod('Waist seam',[(-.077,.020,.59),(0,.022,.581),(.077,.020,.59)],.003,'cocoa')
    rod('Shaped hanger',[(-.143,-.015,.899),(0,-.016,.944),(.143,-.015,.899)],.004,'toast')
    arch('Hanger hook',0,-.015,.966,.016,.019,.003,'steel')


@model
def hairclip():
    block('French barrette clasp',0,-.009,.013,.092,.012,.014,'brass',.003)
    for layer in range(3):
        w=.057-layer*.008
        for s in (-1,1):
            pts=[(0,.019+layer*.007),(s*w*.48,.011+layer*.009),(s*w,.012+layer*.008),
                 (s*w*1.02,.032+layer*.009),(s*w*.83,.039+layer*.008),(s*w*.4,.034+layer*.008),(0,.024+layer*.007)]
            front('Layered grosgrain bow loop',pts,.0005+layer*.005,.006,'ink',.001)
        rod('Ribbon edge',[(-w,.006+layer*.005,.029+layer*.009),(0,.006+layer*.005,.024+layer*.007),(w,.006+layer*.005,.029+layer*.009)],.0007,'navy')
    block('Wrapped centre knot',0,.012,.011,.017,.012,.032,'ink',.004)


@model
def wig():
    # A graduated bob on its display stand with a cut-out around the face.
    disc('Display stand foot',0,0,0,.081,.015,'stone',.83)
    lathe('Neck display',0,0,.014,[(.028,0),(.029,.064),(.039,.083),(.044,.118)],'stone')
    oval('Matte display head',0,0,.174,.069,.074,.092,'stone')
    vertices=[];faces=[];steps=40
    for j in range(11):
        v=j/10
        for i in range(steps):
            a=tau*i/steps;frontage=max(0,sin(a))**3
            angle=v*(2.08-frontage*.78)
            z=.179+.106*cos(angle)-.086*v**3*(1-frontage)
            vertices.append((.083*sin(angle)*cos(a),.082*sin(angle)*sin(a)-.006,z))
    for j in range(10):
        for i in range(steps):
            k=j*steps+i;n=j*steps+(i+1)%steps;faces.append((k,n,n+steps,k+steps))
    piece('Bob crown and tapered shoulder-length sides',vertices,faces,'espresso')
    for i in range(0,steps,2):
        rod('Curved strands',[vertices[j*steps+i] for j in range(2,11)],.0012,'cocoa')


@model
def wovenrug():
    block('Flat-woven madder ground',0,0,0,.91,1.34,.012,'wine',.004)
    def path(name,x,d,wx,wd,height,col):
        rod(name,[(x,d-wd,height),(x+wx,d,height),(x,d+wd,height),(x-wx,d,height),(x,d-wd,height)],.007,col)
    for delta,tone in [(.026,'cream'),(.053,'navy'),(.076,'cream')]:
        a,b=.455-delta,.67-delta
        rod('Woven border',[(-a,-b,.015),(a,-b,.015),(a,b,.015),(-a,b,.015),(-a,-b,.015)],.006,tone)
    for d in [-.34,0,.34]:
        path('Diamond medallion',0,d,.18,.154,.018,'cream')
        path('Inner lozenge',0,d,.128,.106,.019,'navy')
        path('Medallion centre',0,d,.063,.055,.020,'olive')
    for s in (-1,1):
        for j in range(7):path('Side rosette',s*.265,-.48+j*.16,.044,.058,.017,'wheat')
        for i in range(39):
            x=-.419+i*.022
            rod('Hand-knotted fringe',[(x,s*.661,.006),(x+.003*sin(i),s*.693,.006)],.0032,'chalk',5)


@model
def winebottle():
    lathe('Olive wine bottle',0,0,0,[(.032,0),(.037,.006),(.037,.174),(.036,.186),(.031,.197),
          (.020,.208),(.014,.222),(.012,.229),(.012,.28),(.014,.281),(.014,.291),(.012,.294)],'pesto')
    lathe('Cream paper label',0,0,.055,[(.0374,0),(.0374,.085)],'cream')
    lathe('Wine capsule foil',0,0,.254,[(.0124,0),(.0126,.025),(.0145,.027),(.0145,.037),(.0128,.041)],'wine')
    for z in [.064,.131]:ring('Printed label rule',0,0,z,.0376,.00065,'copper')
    front('Vineyard crest',[(-.007,.110),(0,.119),(.007,.110),(0,.097)],.0376,.0009,'wine')
    for j,w in enumerate([.035,.024,.017]):
        block('Letterpress label line',0,.0378,.085-j*.004,w,.0008,.0011,'cocoa')


@model
def smartphone():
    block('Cobalt violet aluminium phone',0,0,0,.074,.008,.149,'lavender',.006)
    block('Gloss display',0,-.0043,.002,.070,.0009,.145,'screen',.005)
    block('Rear camera housing',-.022,.0046,.081,.020,.004,.063,'lavender',.007)
    for z in [.096,.115,.135]:
        badge('Camera ring',-.022,.009,z,.0085,.0085,'steel')
        badge('Rear optical lens',-.022,.0097,z,.0069,.0069,'ink')
        badge('Lens reflection',-.024,.0102,z+.0014,.0021,.0021,'denim')
    badge('Flash',-.006,.0047,.132,.0026,.0026,'chalk')
    for z in [.075,.095]:block('Side control',.037,0,z,.0015,.003,.013,'silver',.0005)


@model
def foodcycler():
    block('Compact food recycler body',0,0,.012,.195,.405,.385,'pearl',.024)
    block('Top loading lid',0,0,.397,.192,.397,.023,'stone',.012)
    block('Lid inset',0,-.022,.418,.163,.294,.005,'pearl',.009)
    block('Slim control area',0,.156,.418,.153,.054,.004,'ink',.006)
    for x in [-.047,.049]:badge('Control indicator',x,.202,.350,.004,.004,'olive')
    block('Front access lip',0,.205,.353,.095,.008,.012,'stone',.004)
    for j in range(9):block('Side outlet grille',.097, -.126+j*.026,.085,.002,.009,.123,'stone',.002)
    for x in [-.069,.069]:
        for d in [-.156,.156]:disc('Nonslip foot',x,d,0,.012,.015,'ink')


@model
def blender():
    lathe('Ninja Blast rechargeable motor base',0,0,0,[(.038,0),(.044,.004),(.045,.070),(.042,.077)],'denim')
    badge('Start control',0,.044,.041,.009,.009,'navy')
    lathe('Clear ribbed blending jar',0,0,.076,[(.040,0),(.042,.007),(.043,.156),(.039,.164),
          (.037,.16),(.039,.011),(.034,.005)],'clearGlass')
    for i in range(8):
        a=i*tau/8
        rod('Moulded jar rib',[(.041*cos(a),.041*sin(a),.085),(.043*cos(a),.043*sin(a),.219)],.001,'glass')
    for s in [-1,1]:
        piece('Steel blending blade',[(0,0,.085),(s*.029,-.004,.084),(s*.029,.003,.099),(0,.002,.089)],[(0,1,2,3)],'steel')
    lathe('Sip lid',0,0,.237,[(.041,0),(.043,.005),(.041,.019),(.034,.022)],'denim')
    rod('Portable lid handle',[(-.026,0,.253),(-.021,-.012,.275),(.021,-.012,.275),(.026,0,.253)],.004,'navy')


@model
def cooktop():
    block('Flush induction cooktop',0,0,0,.570,.510,.031,'ink',.011)
    for x,d,r in [(-.139,-.134,.086),(-.133,.092,.105),(.139,-.022,.121)]:
        ring('Etched induction cooking zone',x,d,.031,r,.0017,'stone')
        ring('Inner cooking-zone guide',x,d,.031,r*.885,.0006,'stone')
        for side in [-1,1]:block('Zone registration mark',x+side*r,d,.031,.010,.0012,.0007,'stone')
    for i in range(9):block('Touch slider',-.002+i*.023,.201,.031,.012,.0025,.0007,'stone')
    for i in range(3):block('Live zone readout',-.225+i*.041,.195,.031,.011,.005,.0009,'tomato')


@model
def phonecase():
    # Mould the back sheet around the opening; the lens opening and phone cavity are empty.
    def rounded_rect(x0,z0,x1,z1,r):
        outline=[]
        for cx,cz,start in [(x1-r,z1-r,0),(x0+r,z1-r,pi/2),
                            (x0+r,z0+r,pi),(x1-r,z0+r,3*pi/2)]:
            for k in range(7):
                a=start+k*pi/12
                outline.append((cx+r*cos(a),cz+r*sin(a)))
        return outline

    def shell(name,rings,color):
        n=len(rings[0][0]);v=[(x,d,z) for ring,d in rings for x,z in ring]
        f=[(j*n+i,j*n+(i+1)%n,((j+1)%len(rings))*n+(i+1)%n,((j+1)%len(rings))*n+i)
           for j in range(len(rings)) for i in range(n)]
        piece(name,v,f,color)

    outer=rounded_rect(-.039,0,.039,.155,.009)
    inner=rounded_rect(-.0368,.0022,.0368,.1528,.007)
    aperture=rounded_rect(-.032,.113,-.002,.148,.0055)
    lip=rounded_rect(-.0335,.1115,-.0005,.1495,.007)
    shell('Back panel with open camera window',[(outer,-.005),(aperture,-.005),(aperture,-.0034),(outer,-.0034)],'celadon')
    shell('Raised soft perimeter bumper',[(outer,-.0034),(outer,.0068),(inner,.0068),(inner,-.0034)],'turquoise')
    shell('Reinforced camera cutout rim',[(lip,-.005),(lip,-.0065),(aperture,-.0065),(aperture,-.005)],'turquoise')
    for side,z,length in [(-1,.082,.013),(-1,.100,.012),(1,.092,.018)]:
        block('Moulded side button',side*.0393,.001,z,.0012,.003,length,'turquoise',.0006)


@model
def caddybag():
    # Closed exhibition hood as seen in the YORF Gangnam photo; the lower pockets and wheel chassis sit beneath.
    from geometry import m
    from random import Random
    rng=Random(666)
    for name,rgb in [('khakiCanvas','65604c'),('pineCanvas','385440'),('sandCanvas','b1ac8c'),
                     ('nightCanvas','222632'),('orangeTrim','ef6c2d'),('smileYellow','f2ce29')]:
        if name not in m.palette:
            m.palette[name]=m.material(name,rgb)

    def camouflage(name,x,d,z,profile,ratio,rows):
        """Sew irregular patches onto the same curved surface as the canvas panel."""
        lathe(name,x,d,z,profile,'khakiCanvas',ratio,48)

        def surface(angle,h,offset=0):
            for (r0,h0),(r1,h1) in zip(profile,profile[1:]):
                if h<=h1:
                    r=r0+(r1-r0)*(h-h0)/(h1-h0)+offset
                    return (x+r*cos(angle),d+r*sin(angle)*ratio,z+h)
            raise ValueError('Patch extends above the canvas')
        height=profile[-1][1]
        for row in range(rows):
            for col in range(8):
                angle=(col+.48*(row%2)+rng.uniform(-.17,.17))*tau/8
                center=(row+.5)*height/rows
                width=rng.uniform(.31,.54)
                length=height/rows*rng.uniform(.40,.68)
                phase=rng.uniform(0,tau)
                vertices=[surface(angle,center,.0009)]
                faces=[]
                for band in range(1,4):
                    for i in range(18):
                        a=tau*i/18
                        wave=1+.28*sin(3*a+phase)+.20*sin(5*a-phase)
                        u=cos(a)*width*wave*band/3
                        v=sin(a)*length*wave*band/3
                        h=max(.001,min(height-.001,center+v))
                        vertices.append(surface(angle+u+.23*v/length,h,.002+row%2*.0011))
                        b=1+18*(band-1)
                        prev=b+(i-1)%18
                        faces.append((0,prev,b+i) if band==1 else (prev-18,b+i-18,b+i,prev))
                color=['pineCanvas','sandCanvas','nightCanvas','pineCanvas'][(row*3+col)%4]
                patch=piece('Woodland-print panel',vertices,faces,color)
                for f in patch.data.polygons:f.use_smooth=True

    lathe('Moulded trolley base',0,0,.032,[(.105,0),(.124,.012),(.13,.070),(.125,.096)],'ink',.94)
    camouflage('Club shaft compartment',0,0,.12,
               [(.117,0),(.122,.07),(.118,.42),(.125,.62),(.132,.69)],.91,7)
    camouflage('Zipped rain hood',0,0,.815,
               [(.13,0),(.139,.031),(.149,.382),(.148,.47),(.132,.50),(.105,.508)],.94,5)
    for z,r in [(.811,.129),(.827,.137),(1.286,.147)]:
        ring('Zipper piping',0,0,z,r,.0042,'ink',.94,48)
    # The shop sample has three overlapping yellow smiles down the front of its hood.
    for i in range(3):
        z=1.065+.056*i
        badge('Stacked smile embroidery',0,.141,z,.034,.042,'smileYellow')
        rod('Embroidered smile',[(.023*cos(pi+j*pi/14),.1455,z-.025*sin(j*pi/14)) for j in range(15)],.0023,'nightCanvas')
    for x in (-.009,-.001,.007):
        badge('Smile eyes',x,.146,1.197,.0017,.0045,'nightCanvas')

    camouflage('Side clothing pocket',-.090,.008,.138,
               [(.026,0),(.058,.035),(.067,.305),(.055,.453),(.030,.504)],1.05,5)
    camouflage('Front accessory pocket',0,.076,.132,
               [(.043,0),(.089,.028),(.099,.28),(.091,.40),(.077,.45),(.044,.469)],.97,4)
    rod('Curved pocket zipper',[(-.075,.132,.16),(-.090,.139,.38),(-.076,.142,.532),
        (-.05,.143,.565),(.045,.145,.565),(.076,.14,.53),(.09,.138,.38),(.076,.132,.16)],.0043,'ink')
    rod('Orange pull cord',[(.07,.143,.540),(.083,.15,.532),(.084,.155,.500)],.0027,'orangeTrim')
    rod('Padded carry handle',[(-.045,.105,.68),(-.048,.158,.72),(.04,.16,.75),(.055,.115,.73)],.012,'ink')
    for x in (-.050,.050):
        rod('Retractable trolley rail',[(x,-.111,.611),(x,-.128,.906)],.006,'steel')
    rod('Trolley grip',[(-.052,-.128,.903),(-.045,-.133,.922),(.045,-.133,.922),(.052,-.128,.903)],.009,'ink')
    rod('Shoulder sling',[(.107,0,.79),(.164,-.032,.65),(.18,-.045,.32),(.113,-.02,.18)],.016,'orangeTrim')
    rod('Sling reinforcement',[(.12,-.01,.77),(.166,-.038,.64),(.183,-.05,.35)],.008,'ink')
    rod('Wheel axle',[(-.134,-.066,.034),(.134,-.066,.034)],.010,'ink')
    ring('Printed base piping',0,0,.106,.128,.003,'orangeTrim',.94,48)
    for side in (-1,1):
        x=side*.134
        path=[(x,-.066+.032*cos(i*tau/28),.034+.032*sin(i*tau/28)) for i in range(29)]
        rod('Orange trolley wheel',path,.008,'orangeTrim')
        oval('Orange wheel hub',x,-.066,.034,.012,.024,.024,'orangeTrim')
        oval('Axle rivet',side*.143,-.066,.034,.005,.009,.009,'steel')
    disc('Stabilizing toe',0,.080,.001,.047,.043,'ink',.67)


@model
def silverbar():
    # Plain cast bullion: no unconfirmed refiner, hallmarks, purity stamp or weight.
    rings=[]
    for width,depth,z,corner in [(.092,.043,0,.004),(.094,.045,.002,.005),
                                 (.084,.037,.016,.004),(.080,.034,.018,.004)]:
        w=width/2
        d=depth/2
        rings.extend([(x,y,z) for x,y in [
            (-w+corner,-d),(w-corner,-d),(w,-d+corner),(w,d-corner),
            (w-corner,d),(-w+corner,d),(-w,d-corner),(-w,-d+corner)]])
    faces=[(j*8+i,j*8+(i+1)%8,(j+1)*8+(i+1)%8,(j+1)*8+i) for i in range(8) for j in range(3)]
    faces.extend([tuple(reversed(range(8))),tuple(range(24,32))])
    piece('Cast silver with cropped corners',rings,faces,'silver',.0009)
