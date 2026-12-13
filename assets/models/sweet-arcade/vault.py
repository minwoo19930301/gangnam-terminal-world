"""Sweet Park. One bay between four piers, modelled as two intersecting vaults."""
import bpy
from pathlib import Path
from math import cos, sin, pi, sqrt
from mathutils import Vector

here = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = "METRIC"
group = bpy.data.collections.new("SweetParkCeramicVault")
bpy.context.scene.collection.children.link(group)
# The game's B1 plan has a 7 by 7 subdivision, X along local t, Y along -s.
half = (407*.13/14, 368*.13/14)
crown = 4.85
spring = 3.47


def rgb(hexcode):
    return tuple(((int(hexcode[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)) + (1,)


def piece(name, surfaces):
    """One editable object per architectural profile. Archive the cove falloff per corner."""
    mesh = bpy.data.meshes.new(name)
    points, faces, colors = [], [], []
    for vertices, paint in surfaces:
        faces.append(tuple(range(len(points), len(points)+len(vertices))))
        points.extend(vertices)
        colors.extend([rgb(paint)]*len(vertices) if isinstance(paint,str) else paint)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = colors[0]
    mesh.materials.append(mat)
    attr = mesh.color_attributes.new(name="Cove", type="BYTE_COLOR", domain="POINT")
    for value, rgba in zip(attr.data, colors):
        value.color = rgba
    obj = bpy.data.objects.new(name,mesh)
    group.objects.link(obj)


def height(x,y):
    ratio = min(max(0,(abs(v)-.25)/(h-.25)) for v,h in zip((x,y),half))
    return spring + (crown-spring)*sqrt(max(0,1-ratio*ratio))


# Closely spaced vertices at the spring and either side of the warm light pocket.
def coords(radius):
    a = [0, .54, 1.26, 1.91, 2.42, radius-.64, radius-.46, radius-.35,
         radius-.29, radius-.22, radius-.10, radius]
    return [-x for x in reversed(a[1:])] + a


def soffit(x,y):
    d = min(half[0]-abs(x),half[1]-abs(y))
    fade = max(0,min(1,(d-.29)/.60))
    base = rgb("EDD9BF")
    glow = rgb("FFFAE2")
    bounce = (.989-.056*(abs(x)/half[0])**2-.034*(abs(y)/half[1])**2)
    return tuple(bounce*(a*fade+b*(1-fade)) for a,b in zip(base[:3],glow[:3]))+(1,)


xs,ys=map(coords,half)
plaster=[]
for x,u in zip(xs,xs[1:]):
    for y,v in zip(ys,ys[1:]):
        quad = [(x,y),(x,v),(u,v),(u,y)]
        plaster.append(([(a,b,height(a,b)) for a,b in quad],[soffit(a,b) for a,b in quad]))
piece("Warm lime plaster and reflected light", plaster)

# In section, the reveal is fronted by two stepped ceramic bands. The dark inner
# slot and a second constant-width white lip follow the ellipse even at the turn.
profile = [(.001, .00),(.001,.23),(.066,.23),(.073,.217),(.092,.217),
           (.099,.23),(.19,.23),(.21,.21),(.21,.142),(.267,.142),
           (.279,.19),(.331,.19),(.331,.027),(.358,.003)]
palette = ["AE9273","DFC3A1","95795B","634A32","DDB991","F4D9B3","FFF0D0",
           "AB8964","6F5439","BE956C","FFF1CD","BC9369","FFFFF7"]
for axis in (0,1):
    for side in (-1,1):
        span,across=half[axis],half[1-axis]
        rise=crown-spring
        def point(t,section):
            inset,drop = section
            # Ellipse normal in section keeps the two tile bands parallel.
            # Mitre each profile into its perpendicular partner at the spring.
            run=span-inset
            n=Vector((sin(t)/run,cos(t)/rise)).normalized()
            pos=(run*sin(t)-n.x*drop*cos(t)**2,side*(across-inset),spring+rise*cos(t)-n.y*drop)
            return pos if axis == 0 else (pos[1],pos[0],pos[2])
        trim=[]
        tiles=[]
        # Each bay provides half of the rib on its boundary. No doubled faces.
        for i in range(32):
            a=pi*(i/32-.5)
            b=pi*((i+1)/32-.5)
            for j,(low,high) in enumerate(zip(profile,profile[1:])):
                trim.append(([point(a,low),point(b,low),point(b,high),point(a,high)],palette[j]))
            # Fine ceramic joints cross the aisle-facing fascia.
            for k in range(2):
                lo=a+(b-a)*(.5*k+.019)
                hi=a+(b-a)*(.5*k+.481)
                r,s=(.334,.037),(.334,.18)
                color=["FBE5C8","FFE8CA","F3DABC","FFEBD2"][(i*5+k)%4]
                tiles.append(([point(lo,r),point(hi,r),point(hi,s),point(lo,s)],color))
        piece("Stepped bronze reveal and cove", trim)
        piece("Glazed voussoirs", tiles)

# Recessed pin lights and a flush annular trim follow the slope of the plaster.
lights=[]
for x,y in [(.68,1.86),(1.25,1.86),(2.1,.67),(2.1,1.21),(.79,.62)]:
    for sx in [-1,1]:
        for sy in [-1,1]:
            def ring(radius,drop):
                out=[]
                for i in range(8):
                    a=sx*x+radius*cos(i*pi/4)
                    b=sy*y+radius*sin(i*pi/4)
                    out.append((a,b,height(a,b)-drop))
                return out
            lights.append((ring(.053,.031),"A28A70"))
            lights.append((ring(.037,.036),"FFFFFF"))
piece("Recessed pin lights",lights)
# Quarter-capitals finish the shared junctions above clear pedestrian aisles.
# On the three full-height piers these land inside the existing crown.
for sx in [-1,1]:
    for sy in [-1,1]:
        cap=[]
        levels=[(.275,3.416,"FFEFCE"),(.335,3.425,"845E38"),(.361,3.447,"D4AE73"),
                (.363,3.468,"7F562E"),(.385,3.50,"F5D7A0"),(.398,3.527,"B48659")]
        def corner(w,h):
            return [(sx*(half[0]-u*w),sy*(half[1]-v*w),h) for u,v in [(0,0),(1,0),(1,1),(0,1)]]
        cap.append((corner(*levels[0][:2]),levels[0][2]))
        for (w,z,col),(u,h,tone) in zip(levels,levels[1:]):
            a=corner(w,z)
            b=corner(u,h)
            for j in [1,2]:
                cap.append(([a[j],a[j+1],b[j+1],b[j]],tone))
        piece("Bronze springing and opal recess",cap)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/"ceramic-vault.blend"), compress=True)
