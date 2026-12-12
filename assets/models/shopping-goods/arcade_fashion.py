"""Full-size, face-out garments from the Gotomall directory photographs, in metres."""
from math import cos, sin, pi, tau
from geometry import model, piece, front, rod, badge, oval


def fabric_shell(name, rings, color, pleats=0, stripes=False):
    # Each horizontal ring is (height, centre x, half width, half depth).
    # Sleeve paths can drift sideways while the cloth narrows into a cuff.
    sides=48
    levels=sorted(rings)
    if stripes:
        for i in range(1,25):
            z=i*.026
            for low,high in zip(rings,rings[1:]):
                if low[0]<z<high[0]:
                    t=(z-low[0])/(high[0]-low[0])
                    levels.append(tuple(a+(b-a)*t for a,b in zip(low,high)))
        levels.sort()
    vertices=[]
    for z,x,w,d in levels:
        for i in range(sides):
            a=tau*i/sides
            fold=1+.075*cos(pleats*a) if pleats else 1
            vertices.append((x+w*cos(a)*fold,d*sin(a)*fold,z))
    faces=[(j*sides+i,j*sides+(i+1)%sides,(j+1)*sides+(i+1)%sides,(j+1)*sides+i)
           for j in range(len(levels)-1) for i in range(sides)]
    faces.extend([tuple(reversed(range(sides))),tuple(range(len(vertices)-sides,len(vertices)))])
    ob=piece(name,vertices,faces,color)
    for face in ob.data.polygons[:-2]:
        face.use_smooth=not pleats
    if stripes:
        from geometry import m
        ob.data.materials.append(m.palette['navy'])
        for j,(lower,upper) in enumerate(zip(levels,levels[1:])):
            band=int((lower[0]+upper[0])/.052)%2
            for i in range(sides):ob.data.polygons[j*sides+i].material_index=band
    return ob


def front_seam(name, points, color, width=.002):
    return rod(name,points,width,color)


def neckline(z,w,d,color):
    rod('Ribbed neck opening',[(w*cos(tau*i/40),d*sin(tau*i/40),z-.016*max(0,sin(tau*i/40))) for i in range(41)],.007,color)


def pullover(color, striped=False):
    fabric_shell('Draped jersey body',[(.014,0,.218,.032),(.065,0,.224,.039),
        (.125,0,.244,.046),(.41,0,.246,.054),(.531,0,.245,.054),
        (.594,0,.204,.048),(.64,0,.087,.032)],color,stripes=striped)
    for sign in (-1,1):
        fabric_shell('Long tapered sleeve',[(.046,sign*.327,.052,.025),(.103,sign*.327,.053,.026),
            (.248,sign*.304,.071,.036),(.44,sign*.273,.074,.043),
            (.526,sign*.238,.065,.041),(.586,sign*.199,.059,.036)],color,stripes=striped)
    neckline(.64,.083,.030,color)


@model
def trousers():
    for s in (-1,1):
        fabric_shell('Wide pressed trouser leg',[(0,s*.125,.122,.036),(.027,s*.126,.123,.036),
            (.42,s*.11,.105,.047),(.72,s*.092,.111,.053),(.87,s*.084,.102,.055),
            (.985,s*.084,.09,.043)],'stone')
        rod('Pressed front crease',[(s*.123,.036,.017),(s*.11,.048,.42),(s*.09,.057,.70),(s*.096,.052,.87)],.0019,'pearl')
        rod('Slant pocket opening',[(s*.16,.036,.945),(s*.184,.026,.858)],.0034,'espresso')
    fabric_shell('Tailored waistband',[(.967,0,.173,.049),(1.003,0,.17,.047)],'stone')
    for x in [-.117,.118]:
        front('Belt keeper',[(x-.007,.965),(x+.007,.965),(x+.007,1.005),(x-.007,1.005)],.038,.009,'stone')
    rod('Fly seam',[(.006,.050,.968),(.006,.055,.869),(-.01,.056,.846)],.0018,'espresso')
    badge('Horn waist button',0,.05,.986,.006,.006,'espresso')


@model
def skirt():
    fabric_shell('Long sunray-pleated skirt',[(0,0,.335,.082),(.05,0,.335,.082),
        (.30,0,.285,.073),(.62,0,.221,.060),(.826,0,.177,.050)],'olive',pleats=16)
    fabric_shell('Firm waist yoke',[(.806,0,.178,.052),(.849,0,.171,.050)],'pesto')


@model
def coat():
    fabric_shell('Wool overcoat panels',[(0,0,.285,.065),(.62,0,.242,.062),
        (.86,0,.253,.072),(1.022,0,.237,.068),(1.094,0,.089,.039)],'toast')
    for s in (-1,1):
        fabric_shell('Coat sleeve',[(.323,s*.279,.061,.032),(.37,s*.279,.061,.033),
            (.71,s*.251,.079,.048),(.91,s*.218,.070,.051),(1.015,s*.197,.063,.050)],'toast')
        front('Notched wool lapel',[(s*.062,1.078),(s*.143,1.036),(s*.102,.995),
            (s*.137,.975),(s*.016,.773)],.068,.014,'wheat',.004)
        front_seam('Welt pocket',[(s*.128,.046,.476),(s*.205,.037,.511)],'wheat',.006)
    front_seam('Overlapping front edge',[(.016,.063,.012),(.021,.070,.725),(.016,.075,.77)],'wheat')
    for z in (.40,.55,.70):badge('Tortoiseshell button',.042,.073,z,.008,.008,'espresso')


@model
def hoodie():
    pullover('denim')
    oval('Soft gathered hood',0,-.021,.662,.129,.065,.120,'denim',32)
    oval('Inside hood',0,.036,.666,.094,.014,.075,'navy',32)
    for s in (-1,1):
        front_seam('Cotton drawcord',[(s*.065,.044,.617),(s*.055,.056,.560),(s*.062,.057,.463)],'cream',.0028)
    front('Kangaroo pouch',[(-.159,.11),(-.16,.178),(-.105,.241),(.105,.241),(.16,.178),(.159,.11)],
          .05,.010,'denim',.004)
    for s in (-1,1):
        front_seam('Pouch entry binding',[(s*.153,.060,.174),(s*.105,.060,.230)],'navy',.003)


@model
def sweatshirt():
    pullover('celadon')
    for i in range(29):
        x=(i-14)*.013
        d=.036*max(0,1-(x/.223)**2)**.5
        front_seam('Rib-knit hem',[(x,d,.015),(x,d+.003,.059)],'celadon',.0014)
    for s in (-1,1):
        front_seam('Raglan shoulder seam',[(s*.075,.035,.62),(s*.16,.046,.536),(s*.216,.03,.434)],'pesto',.002)
    front('Crew-neck V stitch',[(-.026,.614),(0,.577),(.026,.614)],.046,.002,'celadon')


@model
def vest():
    panel=[(-.23,0),(.23,0),(.215,.305),(.171,.366),(.153,.446),(.156,.53),
           (.097,.568),(.058,.554),(0,.438),(-.058,.554),(-.097,.568),
           (-.156,.53),(-.153,.446),(-.171,.366),(-.215,.305)]
    front('Sleeveless knit vest',panel,0,.040,'cocoa',.007)
    for s in (-1,1):
        front_seam('Bound V neck',[(s*.061,.023,.555),(0,.026,.436)],'wheat',.006)
        front_seam('Rib-knit armscye',[(s*.155,.021,.53),(s*.152,.024,.449),(s*.173,.022,.363),(s*.212,.021,.307)],'wheat',.005)
    for x in range(-13,14):
        front_seam('Hem rib',[(x*.016,.022,.003),(x*.016,.022,.039)],'cocoa',.0022)


@model
def stripedshirt():
    pullover('pearl',striped=True)


@model
def blouse():
    fabric_shell('Lightly gathered blouse',[(0,0,.226,.044),(.025,0,.233,.045),
        (.222,0,.224,.043),(.415,0,.237,.056),(.523,0,.222,.056),(.594,0,.157,.038),(.63,0,.068,.027)],'pearl')
    for s in (-1,1):
        fabric_shell('Gathered bishop sleeve',[(.111,s*.323,.04,.022),(.16,s*.323,.046,.026),
            (.191,s*.317,.071,.035),(.32,s*.293,.089,.045),(.438,s*.253,.088,.048),
            (.55,s*.207,.072,.050),(.592,s*.177,.048,.042)],'pearl')
        front('Two-piece pointed collar',[(s*.061,.625),(s*.118,.586),(s*.076,.533),(0,.582)],.041,.008,'chalk')
    front_seam('Silk button placket',[(0,.046,.018),(0,.044,.22),(0,.058,.41),(0,.052,.577)],'stone',.0019)
    for i in range(6):
        z=.103+i*.081;d=.048 if z<.33 else .057
        badge('Small shell button',0,d,z,.004,.004,'chalk')
