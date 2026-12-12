"""The Epicurean Master Chef board, TeaNote tea carton and a boxed kitchen knife."""
from math import pi, cos, sin
from random import Random

import bpy
from mathutils import Matrix
from geometry import model, m, piece, block, front, rod


def print_face(name,text,x,depth,z,size,color):
    """Small ink markings, resolved to mesh for the browser product library."""
    curve=bpy.data.curves.new(name,'FONT')
    curve.body=text
    curve.size=size
    curve.align_x='CENTER'
    curve.align_y='CENTER'
    curve.resolution_u=3
    template=bpy.data.objects.new(name,curve)
    m.group.objects.link(template)
    graph=bpy.context.evaluated_depsgraph_get()
    mesh=bpy.data.meshes.new_from_object(template.evaluated_get(graph))
    bpy.data.objects.remove(template,do_unlink=True)
    bpy.data.curves.remove(curve)
    mesh.materials.append(m.palette[color])
    obj=bpy.data.objects.new(name,mesh)
    m.group.objects.link(obj)
    obj.location=(x,-depth,z)
    obj.rotation_euler[0]=pi/2
    return obj


@model
def cuttingboard():
    # Large natural Master Chef board sold by Epicurean's Gangnam counter, 445 × 330 mm.
    # This model has gently rounded corners and a plain face with no hanging hole.
    for key,rgb in [('fibreNatural','CDAA83'),('fibreDark','C49E76'),('fibreLight','D4B490')]:
        if key not in m.palette:m.palette[key]=m.material(key,rgb)
    width,height,r=.445,.330,.012
    perimeter=[]
    for corner,(x,z) in enumerate([(width/2-r,height-r),(-width/2+r,height-r),
                                     (-width/2+r,r),(width/2-r,r)]):
        perimeter.extend((x+r*cos(pi*(corner/2+j/16)),z+r*sin(pi*(corner/2+j/16))) for j in range(9))
    front('Rounded paper-composite cutting board',perimeter,0,.014,'fibreNatural',.0009)
    rand=Random(33)
    for ink in ['fibreDark','fibreLight']:
        points,faces=[],[]
        for i in range(420):
            x=rand.uniform(-width/2+.012,width/2-.012)
            z=rand.uniform(.008,height-.008)
            s=rand.uniform(.00035,.00125)
            j=len(points)
            points.extend([(x-s,.00704,z),(x,.00704,z+s*.85),(x+s*.57,.00704,z+s*.20),(x+s*.27,.00704,z-s*.68)])
            faces.append((j,j+1,j+2,j+3))
        piece('Short fibres in the pressed face',points,faces,ink)
    print_face('Dark brand stamp','epicurean',0,.00716,height-.010,.0072,'espresso')


@model
def oolongbox():
    if 'teaBoard' not in m.palette:m.palette['teaBoard']=m.material('teaBoard','C9C2AF')
    if 'teaPacket' not in m.palette:m.palette['teaPacket']=m.material('teaPacket','182333')
    # The closed outer box measures 60 × 180 × 60 mm. Display its lid beside the insert.
    block('Pale grey-green paper cover',-.033,0,0,.060,.060,.180,'teaBoard',.0008)
    block('Dark paper insert',.033,0,0,.058,.055,.179,'ink',.0012)
    block('Wrapped oolong sachets',.033,.026,.006,.050,.006,.155,'teaPacket',.0008)
    for sign in [-1,1]:
        block('Folded narrow wall of the insert',.033+sign*.027,.028,0,.003,.005,.179,'ink',.0003)
    block('Folded lower carton lip',.033,.0285,0,.056,.005,.004,'ink',.0003)
    for x,d,z,ink in [(-.033,.03014,.134,'stone'),(.033,.0293,.113,'pearl')]:
        print_face('Tea on the letterpress mark','Tea',x-.003,d,z,.010,ink)
        print_face('Note on the letterpress mark','Note',x+.001,d,z-.009,.0095,ink)
        for dx,h in [(-.003,.005),(.001,.001),(.002,-.007)]:
            rod('Fine rules of the tea mark',[(x+dx-.012,d,z+h),(x+dx+.012,d,z+h+.002)],.00022,ink,5)
    block('Pastel blue oolong label',.033,.0294,.020,.044,.00025,.048,'aqua')
    for i in range(3):
        print_face('Tea label small type',['OOLONG','Tea Collection','TeaNote'][i],.033,.02966,.053-i*.008,.0042 if i==0 else .0033,'navy')


@model
def boxedchefknife():
    # A representative retail pack for MYDO's factory kitchen-knife line, without a maker's mark.
    block('Paperboard package back',0,0,0,.355,.080,.009,'espresso',.003)
    block('Moulded fitted liner',0,0,.009,.348,.074,.005,'stone',.002)
    for d in [-.038,.038]:
        block('Long side of the carton',0,d,.008,.355,.004,.020,'ink',.0006)
    for x in [-.1755,.1755]:
        block('Carton end wall',x,0,.008,.004,.080,.020,'ink',.0006)
    handle=[(-.146,-.008),(-.143,-.012),(-.063,-.011),(-.056,-.008),(-.056,.008),
            (-.064,.011),(-.141,.012),(-.146,.008)]
    blade=[(-.056,-.009),(-.043,-.009),(-.041,-.018),(.030,-.017),(.084,-.013),
           (.122,-.005),(.148,.012),(.135,.016),(-.040,.017),(-.043,.008),(-.056,.008)]
    def in_tray(name,outline,z,thickness,color):
        n=len(outline)
        verts=[(x,d,z+h) for h in (0,thickness) for x,d in outline]
        faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
        faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
        return piece(name,verts,faces,color,.0007)
    in_tray('Wood-toned kitchen handle',handle,.014,.008,'toast')
    in_tray('Stainless cooking blade in the fitted liner',blade,.017,.002,'silver')
    block('Ferrule',-.057,0,.014,.014,.019,.008,'ink',.0015)
    # Window is a single sheet, sealed under the carton lips and printed belly band.
    block('Sealed transparent display window',0,0,.0268,.350,.074,.0004,'clearGlass')
    block('Ivory retail sleeve',-.115,0,.0273,.048,.080,.001,'cream')
    for d in [-.026,-.023,.023,.026]:
        block('Narrow sleeve rules',-.115,d,.0284,.030,.00045,.00018,'brass')
    # The sleeve lies flat, so rotate its plain category marking up toward the window.
    lettering=print_face('Retail sleeve lettering','KITCHEN',0,0,0,.0062,'espresso')
    lettering.rotation_euler[0]=0
    lettering.location=(-.115,.003,.02848)
    # Rest the sealed box at a display angle so the window is visible from the aisle.
    bpy.context.view_layer.update()
    tilt=Matrix.Rotation(.78,4,'X')
    for obj in m.group.objects:
        obj.matrix_world=tilt @ obj.matrix_world
