"""Bedding, garments, fine jewelry and cut flowers for terminal shopping."""
from math import sin, cos, pi, tau
from geometry import model, rod, block, oval, piece, front, badge, lathe, ring as torus, face_ring


@model
def pillow():
    # Two curved pillow panels taper into a stitched edge and four unfilled corners.
    nx,ny=25,17
    verts=[]
    for sign in (-1,1):
        for j in range(ny):
            v=2*j/(ny-1)-1
            for i in range(nx):
                u=2*i/(nx-1)-1
                fill=max(0,(1-v*v)*(1-u*u))**.56
                verts.append((.33*u*(.94+.06*abs(v)**3),.218*v*(.95+.05*abs(u)**3),.069+sign*(.003+.066*fill)))
    panel=nx*ny
    faces=[]
    for j in range(ny-1):
        for i in range(nx-1):
            k=j*nx+i
            faces.extend([(k+nx,k+nx+1,k+1,k),(panel+k,panel+k+1,panel+k+nx+1,panel+k+nx)])
    edge=list(range(nx))+[j*nx+nx-1 for j in range(1,ny)]+[(ny-1)*nx+i for i in range(nx-2,-1,-1)]+[j*nx for j in range(ny-2,0,-1)]
    faces.extend((a,b,b+panel,a+panel) for a,b in zip(edge,edge[1:]+edge[:1]))
    shell=piece('Softly stuffed percale pillow',verts,faces,'pearl')
    for face in shell.data.polygons:face.use_smooth=True
    rod('Stitched piping',[(verts[k][0],verts[k][1],.069) for k in edge+[edge[0]]],.0022,'stone')


@model
def mattress():
    block('Upholstered queen mattress',0,0,.022,1.5,2,.245,'stone',.044)
    for z in (.015,.242):
        block('Piped perimeter',0,0,z,1.501,2.001,.023,'navy',.012)
    block('Pillow-top panel',0,0,.259,1.493,1.994,.043,'pearl',.035)
    for row in range(11):
        d=-.83+row*.165
        rod('Quilted wave',[(-.66+i*.055,d+.025*sin(i*pi/4),.303+.001*cos(i*pi/4)) for i in range(25)],.0024,'stone')
    for x in [-.36,.36]:
        rod('Woven turning handle',[(x-.071,1.002,.172),(x-.071,1.013,.137),(x+.071,1.013,.137),(x+.071,1.002,.172)],.008,'navy')


@model
def socks():
    for s in [-1,1]:
        x=s*.053
        outline=[(x-.026,.181),(x+.021,.184),(x+.025,.079),(x+.064,.044),(x+.061,.026),
                 (x+.049,.018),(x+.028,.020),(x-.029,.060),(x-.034,.079)]
        front('Soft knit sock',outline,s*.006,.010,'denim',.004)
        for j in range(3):
            rod('Sport stripe',[(x-.024,s*.006+.006,.151+j*.008),(x+.022,s*.006+.006,.153+j*.008)],.0022,'pearl')
        for j in range(9):
            ox=x-.021+j*.005
            rod('Ribbed cuff',[(ox,s*.006+.006,.176),(ox,s*.006+.006,.183)],.0008,'aqua',5)


@model
def bra():
    for s in [-1,1]:
        oval('Moulded cup',s*.062,.002,.068,.068,.041,.052,'rose')
        rod('Underwire',[(s*.062+.066*cos(pi+pi*i/24),.019,.074+.048*sin(pi+pi*i/24)) for i in range(25)],.003,'wine')
        rod('Shoulder strap',[(s*.104,.005,.095),(s*.127,.001,.217),(s*.143,-.021,.222),(s*.154,-.027,.065)],.0038,'rose')
        front('Elastic side wing',[(s*.103,.090),(s*.166,.075),(s*.165,.052),(s*.111,.046)],-.004,.004,'rose',.001)
    rod('Center bridge',[(-.011,.018,.054),(0,.023,.052),(.011,.018,.054)],.0042,'rose')


@model
def curtain():
    # Two cropped, full-length hanging panels with grommets and fluted pleats.
    rod('Brushed curtain rod',[(-.92,0,1.79),(.92,0,1.79)],.013,'brass')
    for sign in [-1,1]:
        verts=[];faces=[];nx,ny=43,6
        for j in range(ny):
            v=j/(ny-1)
            for i in range(nx):
                u=i/(nx-1)
                verts.append((sign*(.066+.70*u+.04*v),.060*cos(6*tau*u)*(.67+.33*v),.042+1.718*v-.008*cos(6*tau*u)*(1-v)))
        for j in range(ny-1):
            for i in range(nx-1):
                k=j*nx+i
                face=(k,k+1,k+nx+1,k+nx)
                faces.append(face if sign>0 else tuple(reversed(face)))
        ob=piece('Pleated linen panel',verts,faces,'wheat')
        for face in ob.data.polygons:face.use_smooth=True
        mod=ob.modifiers.new('Linen edge','SOLIDIFY');mod.thickness=.003
        for i in range(6):
            x=sign*(.106+.70*(i+.5)/6)
            face_ring('Rod ring',x,0,1.78,.018,.025,.003,'brass',18)


def band(x,d,z,radius,width,color,angle=0):
    # Comfort-fit profile with a flat polished inside and a domed outside.
    profile=[(-width*.5,.0),(-width*.5,.0006),(-width*.40,.0012),(-width*.22,.0017),(0,.0018),
             (width*.22,.0017),(width*.40,.0012),(width*.5,.0006),(width*.5,.0),(width*.37,-.00025),(-width*.37,-.00025)]
    verts=[];faces=[];ns=48
    for i in range(ns):
        t=tau*i/ns
        for along,h in profile:
            yy=(radius+h)*sin(t)
            verts.append((x+(radius+h)*cos(t),d+yy*cos(angle)-along*sin(angle),z+yy*sin(angle)+along*cos(angle)))
    np=len(profile)
    for i in range(ns):
        for j in range(np):faces.append((i*np+j,((i+1)%ns)*np+j,((i+1)%ns)*np+(j+1)%np,i*np+(j+1)%np))
    obj=piece('Polished comfort-fit band',verts,faces,color)
    for face in obj.data.polygons:face.use_smooth=True


@model
def ring():
    band(-.008,-.002,.0042,.0096,.0048,'gold',.23)
    band(.008,.008,.0089,.0085,.0034,'silver',.94)


def diamond(x,d,z,r):
    tiers=[(.01,-.73,0),(1,0,0),(1,.11,0),(.64,.53,.5)]
    verts=[]
    for rad,h,offset in tiers:
        for i in range(8):
            a=tau*(i+offset)/8
            verts.append((x+rad*r*cos(a),d+rad*r*sin(a),z+h*r))
    faces=[]
    for k in range(len(tiers)-1):
        for i in range(8):
            a=k*8+i;b=k*8+(i+1)%8
            faces.extend([(a,b,b+8),(a,b+8,a+8)])
    faces.append(tuple(range(24,32)))
    piece('Brilliant-cut stone with stepped facets',verts,faces,'aqua')


@model
def gemring():
    band(0,0,.0105,.0096,.0025,'silver',pi/2)
    diamond(0,0,.024,.0049)
    for i in range(6):
        a=tau*i/6;c,s=cos(a),sin(a)
        rod('Claw setting',[(.002*c,.002*s,.0205),(.0045*c,.0045*s,.0240),(.0041*c,.0041*s,.0252)],.00050,'silver',7)


@model
def bracelet():
    pts=[(.028*cos(tau*i/72),.032*sin(tau*i/72),.003+.0014*cos(3*tau*i/72)) for i in range(73)]
    rod('Gold chain core',pts,.0008,'gold')
    for i in range(38):
        a=tau*i/38
        oval('Polished bead',.028*cos(a),.032*sin(a),.003+.0014*cos(3*a),.00235,.00235,.00235,'pearl' if i%4 else 'gold',12)
    torus('Lobster clasp',.028,-.003,.006,.0021,.00065,'gold',.65)


@model
def earrings():
    for s in [-1,1]:
        x=s*.011
        oval('Pearl stud',x,.001,.020,.003,.003,.003,'pearl')
        rod('Post',[(x,-.001,.020),(x,-.009,.020)],.0005,'gold')
        face_ring('Suspension link',x,.0015,.0159,.0017,.0024,.00055,'gold',16)
        face_ring('Pendant halo',x,.002,.0078,.0057,.0065,.00095,'gold',28)
        oval('Pearl drop',x,.002,.0079,.0036,.0032,.0045,'pearl',16)


def flower_stem(h,color='pesto'):
    rod('Cut green stem',[(0,0,0),(-.003,.003,h*.45),(0,.007,h)],.0024,color)
    for s,z in [(-1,.31),(1,.58)]:
        x=s*.018
        rod('Leaf branch',[(0,.003,h*z),(x,.003,h*z+.022)],.0013,'leaf')
        front('Pointed leaf',[(x,h*z+.018),(x+s*.012,h*z+.033),(x+s*.034,h*z+.048),(x+s*.018,h*z+.019)],.003,.0015,'leaf')


@model
def cutrose():
    flower_stem(.33)
    # Overlapping broad outer petals curl back; smaller inside petals spiral in.
    for layer,n in enumerate((7,6,5,3)):
        radius=.015-.0034*layer
        for j in range(n):
            a=tau*j/n+layer*.78
            verts=[]
            for v in (0,.4,.74,1):
                for u in (-1,-.5,0,.5,1):
                    b=a+u*(.52-.04*layer)
                    r=radius*(.58+.92*v)+.003*v*v
                    z=.323+.035*v+.002*layer-.005*abs(u)**2*v
                    verts.append((r*cos(b),.007+r*sin(b),z))
            faces=[(i,i+1,i+6,i+5) for i in range(15) if i%5!=4]
            ob=piece('Curled rose petal',verts,faces,('wine','tomato','coral','tomato')[layer])
            mod=ob.modifiers.new('Petal thickness','SOLIDIFY');mod.thickness=.00025


@model
def hydrangea(colors=('lavender','denim','aqua')):
    flower_stem(.31)
    # Massed overlapping sepals cover the round flower head, including its lower lip.
    oval('Floret underlayer',0,.007,.311,.040,.039,.029,colors[0])
    for i in range(108):
        a=i*2.4;v=-.34+1.34*(i+.5)/108
        r=.046*(1-v*v)**.5
        x=r*cos(a);d=.007+r*sin(a);z=.312+.040*v
        for j in range(4):
            b=tau*j/4+a
            petal=[(-.0005,0,.001),(.002,-.0024,0),(.0064,-.0032,.0011),(.0089,0,.0015),
                   (.0064,.0032,.0011),(.002,.0024,0),(.004,0,.0026)]
            mesh=[]
            for u,w,h in petal:
                radial=(u*cos(b)-w*sin(b))*v+h
                tangent=u*sin(b)+w*cos(b)
                mesh.append((x+radial*cos(a)-tangent*sin(a),d+radial*sin(a)+tangent*cos(a),
                             z-(u*cos(b)-w*sin(b))*(1-v*v)**.5+h*v))
            piece('Four-point hydrangea sepal',mesh,[(6,k,(k+1)%6) for k in range(6)],
                  colors[(i+j//3)%len(colors)])
        lathe('Tiny floret eye',x,d,z,[(.0017,0),(.0019,.0014),(.0009,.002)],'cream',sides=8)


@model
def peachhydrangea():
    from geometry import m
    petals={'peachPetal':'e5b59f','apricotPetal':'f1c9ad','blushPetal':'e9c3bd','ivoryPetal':'f2dacc'}
    for key,code in petals.items():
        if key not in m.palette:
            m.palette[key]=m.material(key,code)
    hydrangea(tuple(petals))


@model
def candle():
    lathe('Amber candle vessel',0,0,0,[(.038,0),(.041,.004),(.042,.083),(.039,.084),(.038,.074)],'amber',sides=40)
    lathe('Poured wax',0,0,.072,[(.038,0),(.038,.003),(.004,.002)],'cream',sides=40)
    rod('Cotton wick',[(0,0,.073),(.0008,.001,.079)],.0009,'espresso')
    # Conform the label and its printed rules to the jar; a flat panel clips through the glass.
    def label_strip(name,angle,bottom,top,radius,color):
        verts=[(radius*sin(angle*(i/5-1)),radius*cos(angle*(i/5-1)),z)
               for z in [bottom,top] for i in range(11)]
        piece(name,verts,[(i+11,i+12,i+1,i) for i in range(10)],color)
    label_strip('Printed paper label',.54,.026,.055,.0425,'chalk')
    for i in range(3):
        label_strip('Printed fragrance information',.28-i*.035,.033+i*.006,.034+i*.006,.0427,'ink')


@model
def basket():
    # The open rim and the visible spaces between the cane strips show the basket weave.
    torus('Rattan foot',0,0,.008,.087,.004,'toast',.76)
    for i in range(44):
        a=tau*i/44
        rod('Warp stake',[(.087*cos(a),.066*sin(a),.008),(.115*cos(a),.087*sin(a),.095)],.0025,'wheat')
    for j in range(12):
        t=j/11
        radius=.087+t*.028
        points=[]
        for k in range(89):
            a=tau*k/88
            weave=.0019*cos(22*a+pi*j)
            points.append(((radius+weave)*cos(a),(radius*.76+weave)*sin(a),.012+t*.080))
        rod('Alternating coil',points,.0028,'wheat' if j%3 else 'toast')
    lathe('Woven base',0,0,.006,[(.084,0),(.086,.003)],'wheat',.76)
    torus('Bound upper rim',0,0,.095,.115,.0045,'toast',.76)
    for s in [-1,1]:
        rod('Loop handle',[(s*.111*cos(.28*cos(pi*i/20)),.029*cos(pi*i/20),.091+.034*sin(pi*i/20)) for i in range(21)],.005,'wheat')


@model
def contacts():
    # Unopened foil-backed blister and a sample blister with the soft lens in saline.
    for j in [-1,1]:
        x=j*.014
        block('Single lens blister tray',x,0,0,.025,.047,.0025,'pearl',.002)
        if j>0:
            block('Metallic peelable foil',x,0,.0026,.024,.046,.0012,'silver',.001)
            block('Printed lens brand panel',x,.002,.0038,.020,.017,.0003,'lavender')
            for i in range(3):block('Prescription text',x,-.012+i*.002,.004,.015-i*.002,.00065,.0002,'ink')
        else:
            oval('Saline blister',x,-.003,.0024,.0088,.0097,.004,'aqua')
            torus('Tinted soft contact lens',x,-.003,.0069,.0047,.0014,'toast',.9)
            oval('Clear lens centre',x,-.003,.0073,.003,.003,.0004,'clearGlass')


@model
def storagebin():
    # Tapered shell with horizontal grip holes in each short end.
    block('Frosted base',0,0,0,.262,.178,.007,'aqua',.003)
    for s in [-1,1]:
        block('Translucent long side',0,s*.092,0,.267,.004,.119,'clearGlass',.002)
        block('Rounded upper lip',0,s*.095,.113,.278,.009,.009,'pearl',.003)
        block('Translucent end panel',s*.134,0,0,.004,.185,.077,'clearGlass',.002)
        for side in [-1,1]:
            block('Sides of handhold',s*.134,side*.059,.077,.004,.068,.037,'clearGlass',.002)
        block('Handhold top',s*.134,0,.107,.005,.185,.012,'clearGlass',.002)
        block('End rim',s*.136,0,.113,.008,.193,.009,'pearl',.003)


@model
def kettle():
    lathe('Cordless base',0,0,0,[(.074,0),(.078,.004),(.078,.011),(.072,.014)],'ink')
    lathe('Brushed stainless body',0,0,.012,[(.071,0),(.075,.013),(.071,.095),(.060,.148),(.058,.158)],'steel',sides=40)
    lathe('Dark recessed lid',0,0,.169,[(.059,0),(.057,.005),(.036,.012),(.018,.014)],'ink')
    front('Pouring spout',[(.048,.135),(.072,.139),(.092,.158),(.095,.170),(.061,.162)],0,.038,'silver',.003)
    rod('Insulated kettle handle',[(-.057,0,.151),(-.089,0,.143),(-.103,0,.124),(-.102,0,.072),(-.085,0,.039),(-.066,0,.037)],.0095,'ink')
    rod('Power lever',[(-.074,0,.025),(-.089,0,.026)],.0038,'ink')


@model
def catbowl():
    lathe('White ceramic sauce dish',0,0,0,[(.030,0),(.034,.003),(.047,.010),(.053,.019),
          (.050,.020),(.044,.014),(.032,.006),(.002,.005)],'pearl',.86)
    for s in [-1,1]:
        front('Rounded triangular ear',[(s*.022,.016),(s*.039,.039),(s*.046,.012)],-.029,.008,'pearl',.002)
        oval('Eye motif',s*.014,.002,.0065,.002,.003,.0004,'ink',10)
        for j in [-1,1]:
            rod('Whisker motif',[(s*.022,.009+j*.001,.008),(s*.034,.010+j*.003,.011)],.0006,'stone',5)
    oval('Printed nose',0,.011,.0062,.0022,.0016,.0003,'rose',10)


@model
def picnicrug():
    block('Bound water-resistant picnic rug',0,0,0,1.24,.93,.007,'cream',.004)
    for i in range(17):
        x=-.587+i*.073
        block('Woven vertical block stripe',x,0,.007,.027,.92,.0009,'olive')
    for j in range(13):
        d=-.438+j*.073
        block('Woven horizontal stripe',0,d,.008,1.23,.027,.0009,'aqua')
        for i in range(17):
            block('Crossing yarn color',-.587+i*.073,d,.009,.027,.027,.0005,'pesto')
    for side in [-1,1]:
        for i in range(55):
            d=-.45+i*.0167
            rod('Short knotted fringe',[(side*.616,d,.003),(side*.634,d+.002*cos(i),.002)],.0019,'cream',5)


@model
def ballpendant():
    # A display bust supports one smooth gold sphere on a fine necklace.
    outline=[(-.058,0),(.058,0),(.046,.056),(.066,.087),(.063,.096),(.029,.110),
             (.022,.128),(-.022,.128),(-.029,.110),(-.063,.096),(-.066,.087),(-.046,.056)]
    front('Dark velvet necklace display',outline,0,.029,'navy',.005)
    points=[(-.046*cos(pi*i/60),.017,.107-.065*sin(pi*i/60)) for i in range(61)]
    rod('Fine gold necklace chain',points,.00062,'gold')
    for i in range(1,60,2):
        x,d,z=points[i]
        oval('Gold chain link',x,d,z,.00066,.00057,.00078,'gold',8)
    face_ring('Pendant bail',0,.0178,.040,.0014,.0024,.00045,'gold',16)
    oval('Single polished gold ball',0,.018,.0324,.0068,.0068,.0068,'gold',28)


def clear_setting(x,d,z,r,tilt=0,angle=0,claws=3):
    """A faceted colourless round stone, held in a small open claw basket."""
    from geometry import m
    for key,code in [('clearStone','e3ecf0'),('stoneFire','b8ccd6'),('tableFlash','f6faf9')]:
        if key not in m.palette:
            material=m.material(key,code,.18)
            material.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.14
            m.palette[key]=material

    def point(a,b,h):
        radial=b*cos(tilt)+h*sin(tilt)
        return (x+a*cos(angle)-radial*sin(angle),d+a*sin(angle)+radial*cos(angle),
                z-b*sin(tilt)+h*cos(tilt))
    tiers=[(.04,-.7,0),(1,0,0),(1,.065,0),(.60,.43,.5)]
    vertices=[point(rad*r*cos(tau*(i+offset)/10),rad*r*sin(tau*(i+offset)/10),h*r)
              for rad,h,offset in tiers for i in range(10)]
    faces=[]
    for k in range(3):
        for i in range(10):
            a=k*10+i
            b=k*10+(i+1)%10
            faces.extend([(a,b,b+10),(a,b+10,a+10)])
    faces.append(tuple(range(30,40)))
    stone=piece('Brilliant-cut colourless stone',vertices,faces,'clearStone')
    stone.data.materials.append(m.palette['stoneFire'])
    stone.data.materials.append(m.palette['tableFlash'])
    for face in stone.data.polygons:
        face.material_index=(1 if face.index%7==2 else 2 if face.index%5==0 else 0)
    for i in range(claws):
        a=i*tau/claws
        rod('Polished prong',[
            point(r*f*cos(a),r*f*sin(a),r*h) for f,h in [(.48,-.67),(1.05,-.04),(.94,.20)]
        ],r*.12,'silver',6)


@model
def fivestonering():
    band(0,0,.0103,.0091,.0024,'silver',pi/2)
    for i in range(-2,3):
        x=i*.0038
        z=.0224-.00051*i*i
        clear_setting(x,0,z,.00205,claws=4)
        oval('Ring gallery support',x,0,z-.0018,.0018,.0015,.00066,'silver',12)


@model
def tennisbracelet():
    rx,rd=.0285,.0331
    for i in range(41):
        a=tau*i/41
        x,d=rx*cos(a),rd*sin(a)
        z=.0028+.0007*sin(2*a)
        clear_setting(x,d,z,.00208,.48,a-pi/2,claws=3)
        b=tau*(i+1)/41
        rod('Articulated basket hinge',[(x,d,z-.0008),(rx*cos(b),rd*sin(b),.002+.0007*sin(2*b))],
            .00078,'silver',6)
    block('Box clasp',-.001,-rd,.0009,.006,.0029,.0019,'silver',.00045)
