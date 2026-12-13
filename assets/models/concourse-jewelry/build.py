"""Seed two editable furniture collections in metres. Blender uses Z up."""

import bpy
import math
from mathutils import Vector
from pathlib import Path

here = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"


def material(name, hex_color):
    rgb = tuple(int(hex_color[i : i + 2], 16) / 255 for i in (0, 2, 4))
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = tuple(
        v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in rgb
    ) + (1,)
    return mat


def collection(name, origin, bundle):
    group = bpy.data.collections.new(name)
    scene.collection.children.link(group)
    group["origin"] = origin
    group["bundle"] = bundle
    return group


def finish(obj, name, mat, bevel=0):
    obj.name = name
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    group.objects.link(obj)
    obj.location += Vector(group["origin"])
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Rolled edge", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    return obj


def box(name, pos, size, mat, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    for v in obj.data.vertices:
        for i in range(3):
            v.co[i] *= size[i]
    return finish(obj, name, mat, bevel)


def rod(name, start, end, radius, mat, sides=10):
    a, b = Vector(start), Vector(end)
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=sides, radius=radius, depth=(b - a).length, location=(a + b) / 2
    )
    obj = bpy.context.object
    obj.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    return finish(obj, name, mat)


def skin(name, rows, mat):
    w = len(rows[0])
    mesh = bpy.data.meshes.new(name)
    faces = [
        (i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j)
        for i in range(len(rows) - 1)
        for j in range(w - 1)
    ]
    mesh.from_pydata([p for row in rows for p in row], [], faces)
    obj = bpy.data.objects.new(name, mesh)
    finish(obj, name, mat)
    thickness = obj.modifiers.new("Pressed sheet", "SOLIDIFY")
    thickness.thickness = 0.012
    bevel = obj.modifiers.new("Hemmed rim", "BEVEL")
    bevel.width = 0.008
    bevel.segments = 2


steel = material("Brushed steel", "A6B3BA")
rim = material("Polished edge", "CCD8DA")
iron = material("Powder coated underframe", "414E56")
group = collection("StationSeat", [0, 0, 0], "station-seat")
# Individual pressed shells share the bearer. The back faces negative local Y.
for col in range(5):
    x = (col - 2) * 0.69
    profile = [
        (0.30, 0.44),
        (0.29, 0.48),
        (0.24, 0.505),
        (0.10, 0.49),
        (-0.05, 0.47),
        (-0.17, 0.49),
        (-0.23, 0.56),
        (-0.25, 0.68),
        (-0.29, 0.88),
        (-0.30, 1.01),
        (-0.27, 1.035),
    ]
    skin(
        "Pressed shell " + str(col + 1),
        [
            [(x + t * 0.322, y, z + 0.034 * t * t) for t in (-1, -0.60, 0, 0.60, 1)]
            for y, z in profile
        ],
        steel,
    )
    for detail in range(3):
        z = 0.69 + detail * 0.078
        rod(
            "Pressed back rib",
            (x - 0.235, -0.237 - detail * 0.018, z),
            (x + 0.235, -0.237 - detail * 0.018, z),
            0.0085,
            rim,
        )
for x in (-1.70, -0.69, 0.69, 1.70):
    path = [
        (x, 0.175, 0.46),
        (x, 0.165, 0.58),
        (x, 0.12, 0.65),
        (x, -0.12, 0.66),
        (x, -0.205, 0.565),
    ]
    for a, b in zip(path, path[1:]):
        rod("Bent arm tube", a, b, 0.020, rim)
box("Seat bearer", (0, -0.025, 0.365), (3.25, 0.11, 0.11), iron, 0.018)
for x in (-1.30, 1.30):
    rod("Cast pedestal", (x, 0, 0.06), (x, -0.035, 0.375), 0.064, iron)
    box("Pedestal spreader", (x, 0, 0.044), (0.16, 0.54, 0.065), steel, 0.025)
    for y in (-0.21, 0.21):
        box("Foot pad", (x, y, 0.015), (0.137, 0.095, 0.03), iron, 0.008)

# Right-handed shop coordinates. A customer stands at negative Y, glass starts at Z=0.
# A linked group has its own datum so the adjacent station benches never move.
group = collection("JewelryTray", [0, 3, 0], "jewelry-tray")
group["preview_origin"] = group["origin"]
velvet = material("Blue-black flock", "25242C")
walnut = material("Walnut", "77462F")
edge = material("Oiled hardwood", "B77D51")
cream = material("Chamois", "F8EBCF")
shadow = material("Suede seam", "B69D7B")
gold = material("Yellow gold", "E7AC4A")
flash = material("Polished bevel", "FFF0A8")
silver = material("Platinum", "BCC5CB")
lamp = material("Cabinet lighting", "FFFAE6")
diamond = material("Brilliant", "F5FEFF")
dark = material("Undercut", "342419")
stones = [diamond, material("Garnet", "AC2D47"), material("Sapphire", "356395"),
          material("Jade", "379E80")]


def panel(name, points, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], [tuple(range(len(points)))])
    finish(bpy.data.objects.new(name, mesh), name, mat)
    # Bake the falloff underneath the strip onto the two lower card corners.
    if name == "Silk necklace card":
        rgba = mesh.color_attributes.new(name="Cabinet", type="BYTE_COLOR", domain="POINT")
        for index, amount in enumerate([.45, .55, .96, 1]):
            rgba.data[index].color = tuple(v*amount for v in mat.diffuse_color[:3]) + (1,)


def jewel(name, p, radius, mat):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=radius, location=p)
    obj = finish(bpy.context.object, name, mat)
    obj.data.materials.append(diamond)
    obj.data.materials.append(silver)
    for i, face in enumerate(obj.data.polygons):
        face.material_index = 1 if i % 5 == 0 else 2 if i % 7 == 0 else 0


# Front display under the glass. Keep the two open strips free for the
# shop's own purchasable stock, which the game supplies at 55 mm.
box("Flocked liner", (0, 0, .016), (1.66, .73, .03), velvet)
for y in [-.355, .355]:
    box("Gilt edge", (0, y, .034), (1.66, .008, .008), gold)
for sign in [-1, 1]:
    x = sign * .674
    box("Presentation pad", (sign * .318, -.185, .041), (.57, .278, .021), shadow, .005)
    box("Velvet inset", (sign * .318, -.185, .053), (.556, .264, .004), velvet)
    # Loft a curved, sloped leatherette necklace form over a recessed foot.
    box("Recessed foot", (x, .003, .055), (.21, .185, .045), dark, .009)
    section = [(.065, .128, .095, -.012), (.104, .144, .107, -.013),
               (.176, .135, .10, .001), (.23, .094, .08, .02),
               (.26, .061, .06, .034), (.31, .062, .06, .047)]
    mesh = bpy.data.meshes.new("Draped display")
    pts = [(x + rx*math.cos(i*math.tau/16), cy + ry*math.sin(i*math.tau/16), z)
           for z, rx, ry, cy in section for i in range(16)]
    faces = [(j*16+i, j*16+(i+1)%16, j*16+(i+1)%16+16, j*16+i+16)
             for j in range(len(section)-1) for i in range(16)]
    mesh.from_pydata(pts, [], faces + [tuple(range(80,96))])
    bust = finish(bpy.data.objects.new("Form", mesh), "Necklace form", cream if sign > 0 else velvet)
    for face in bust.data.polygons:
        face.use_smooth = face.index < 80
    path = [(x+a, b, z) for a,b,z in [
        (-.067,.022,.26),(-.081,-.047,.225),(-.072,-.095,.18),
        (-.043,-.119,.148),(0,-.124,.126),(.043,-.119,.148),
        (.072,-.095,.18),(.081,-.047,.225),(.067,.022,.26)]]
    for j, (a,b) in enumerate(zip(path,path[1:])):
        rod("Chain", a, b, .0038, gold if j%3 else flash, 5)
    jewel("Pendant", path[4], .017, stones[1 if sign > 0 else 0])
    # A little pair of earrings presented at the foot of each bust.
    box("Ear stud card", (x, -.243, .073), (.15,.04,.088), cream, .006)
    for s in [-1,1]:
        jewel("Stud", (x+.037*s,-.267,.089), .012, stones[2 if sign > 0 else 3])

# A stepped ring board, modelled in relief, faces up and towards the aisle.
for row in range(3):
    y, z = .023+.102*row, .072+.066*row
    box("Stepped board", (0,y,z/2+.017), (1.045,.101,z-.027), dark)
    for i in range(9):
        x = (i-4)*.113
        cushion = box("Slotted suede", (x,y,z), (.108,.105,.029), cream, .004)
        cushion.rotation_euler.x = .49
        bpy.ops.mesh.primitive_torus_add(major_segments=12,minor_segments=4,
            major_radius=.025,minor_radius=.0048,rotation=(1.03,0,0),location=(x,y-.012,z+.032))
        metal = gold if (i+row)%3 else silver
        hoop = finish(bpy.context.object, "Claw ring", metal)
        hoop.data.materials.append(flash if metal == gold else diamond)
        for face in hoop.data.polygons:
            face.material_index = int(face.index%9 < 3)
        jewel("Stone", (x,y-.025,z+.054), .011, stones[(i+row)%4 if i%2 else 0])

# The visit photo shows closely spaced pairs of chains on narrow upright cards,
# warm timber dividers and a light under each ledge. Omit hidden card sides.
box("Display well", (0,1.91,.81), (1.62,.05,1.145), velvet)
for x in (-.814, 0, .814):
    box("Bookmatched divider", (x,1.825,.8), (.038,.219,1.22), walnut)
    box("Bullnose", (x,1.71,.8), (.023,.013,1.22), edge)
for j in range(4):
    z = .218+j*.385
    box("Glass shelf rail", (0,1.825,z), (1.65,.238,.027), dark)
    box("Under shelf light", (0,1.694,z-.012), (1.6,.016,.014), lamp)
    if j == 3:
        break
    for i in range(12):
        x = (i-5.5)*.131+(.012 if i>=6 else -.012)
        y, base = 1.743, z+.021
        panel("Silk necklace card", [(x-.06,y,base),(x+.06,y,base),
              (x+.06,y+.087,base+.328),(x-.06,y+.087,base+.328)], cream if (i+j)%5 else shadow)
        for side in [-1,1]:
            low,high = base+.079+(i%3)*.013,base+.313
            point = lambda a,b:(x+a,y-.006+.265*(b-base),b)
            panel("Necklace", [point(-.003,low),point(.003,low),
                  point(side*.041+.003,high),point(side*.041-.003,high)], gold if (j+i)%2 else silver)
        jewel("Drop", point(0,low), .014, stones[(i+j)%4])

bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(here / "display-and-seating.blend"), compress=True)
