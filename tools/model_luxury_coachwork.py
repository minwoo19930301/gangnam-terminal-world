"""Blender authoring source for the original executive and grand SUV front grilles.

  blender -b --python tools/model_luxury_coachwork.py

Regenerates js/cars/coachwork-meshes.js. A finished workshop scene is built using
tools/build_luxury_workshop.mjs afterwards. X/height are normalized to the front
fascia, and Z is standoff in metres. Runtime projects onto the car curvature.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils.geometry import interpolate_bezier

ROOT = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)


def create(name, faces, role):
    verts, polygons = [], []
    for face in faces:
        base = len(verts)
        verts.extend(face)
        polygons.append(tuple(range(base, len(verts))))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], polygons)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj['runtime_slot'] = role
    mesh.calc_loop_triangles()
    return [
        role,
        [[round(v.co.x, 5), round(v.co.y, 5), round(v.co.z, 5)] for v in mesh.vertices],
        [list(tri.vertices) for tri in mesh.loop_triangles],
    ]


def p(x, y, z):
    return x, y, z


def path(a, b, half_thickness, z):
    """A tessellated strip with an XY centerline; tessellation follows curvature."""
    ax, ay = a
    bx, by = b
    length = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / length, (by - ay) / length
    rx, ry = -uy * half_thickness, ux * half_thickness
    n = max(1, math.ceil(length / 0.16))
    for i in range(n):
        q, t = i / n, (i + 1) / n
        x, y = ax + (bx - ax) * q, ay + (by - ay) * q
        X, Y = ax + (bx - ax) * t, ay + (by - ay) * t
        yield [p(x + rx, y + ry, z), p(x - rx, y - ry, z),
               p(X - rx, Y - ry, z), p(X + rx, Y + ry, z)]


def xx(profile, y):
    for (y0, x0), (y1, x1) in zip(profile, profile[1:]):
        if y0 - 1e-12 <= y <= y1 + 1e-12:
            return x0 + (x1 - x0) * (y - y0) / (y1 - y0)
    raise ValueError(y)


WOVEN = [(0.06, 0.43), (0.21, 0.65), (0.78, 0.95), (0.90, 0.99), (0.95, 0.86)]
BRIDGED = [(0.08, 0.69), (0.22, 0.91), (0.70, 0.99), (0.88, 0.98), (0.93, 0.89)]
PROFILES = {
    'woven': WOVEN, 'bridged': BRIDGED,
    'splitIntake': [(0.12,.96),(.27,.92),(.55,.74),(.71,.61)],
    'evPanel': [(.50,.95),(.63,.99),(.78,.97),(.85,.91)],
    'uprightSlots': [(.08,.87),(.19,.96),(.80,.96),(.93,.86)],
    'mpvLattice': [(.09,.72),(.27,.91),(.73,.96),(.90,.91)],
    'touringTwin': [(.25,.50),(.39,.88),(.69,.97),(.85,.93)],
}


def make(name, family, level):
    backing, rim, inserts = [], [], []
    rows = PROFILES[family]
    n = 6 if level == 0 else 14
    for (y0, w0), (y1, w1) in zip(rows, rows[1:]):
        for i in range(n):
            a, b = -1 + i * 2 / n, -1 + (i + 1) * 2 / n
            backing.append([p(a*w0,y0,.006), p(b*w0,y0,.006),
                            p(b*w1,y1,.006), p(a*w1,y1,.006)])
    outline = [(w, y) for y, w in rows] + [(-w, y) for y, w in reversed(rows)]
    for a, b in zip(outline, outline[1:] + outline[:1]):
        rim.extend(path(a, b, .026 if level == 0 else .020, .009))
    if level:
        if family == 'woven':
            # Crossed rhombus lattice. Segments stop inside the rim rather than bleeding across paint.
            gap = .145 if level == 2 else .25
            for sign in [-1, 1]:
                offset = -1.9
                while offset < 1.9:
                    start = last = None
                    for i in range(81):
                        y = .088 + .835 * i / 80
                        x = offset + sign * 1.05 * y
                        if abs(x) < xx(rows, y) - .047:
                            if start is None:
                                start = (x, y)
                            last = (x, y)
                    if start and math.hypot(last[0] - start[0], last[1] - start[1]) > .04:
                        inserts.extend(path(start, last, .013 if level == 1 else .008, .010 + (sign + 1) * .00035))
                    offset += gap
        elif family == 'bridged':
            # Broad grille with dark floating bridges and exposed silver centre fins.
            nbar = 7 if level == 2 else 4
            for i in range(nbar):
                y = .15 + (.71 * i / (nbar - 1))
                x = xx(rows, y) - .059
                inserts.extend(path((-x, y), (x, y), .027 if i % 2 == 0 else .019, .010))
        elif family == 'splitIntake':
            for sign in [-1,1]:
                inserts.extend(path((sign*.13,.54),(sign*.57,.54),.026,.010))
                inserts.extend(path((sign*.57,.54),(sign*.84,.26),.027,.010))
            rim.extend(path((-.88,.19),(.88,.19),.024,.010))
        elif family == 'evPanel':
            for x in [-.78,-.63,-.48,-.33,.33,.48,.63,.78]:
                inserts.extend(path((x-.040,.65),(x+.040,.65),.058,.011))
        elif family == 'uprightSlots':
            for x in [-.67,-.45,-.225,0,.225,.45,.67]:
                inserts.extend(path((x,.18),(x,.80),.029,.010))
        elif family == 'mpvLattice':
            for y in [.31,.47,.63,.79]:
                w=xx(rows,y)-.045
                inserts.extend(path((-w,y),(w,y),.029,.010))
                if level == 2:
                    for c in range(9):
                        x=w*(c/4-1)
                        inserts.extend(path((x,y-.06),(x,y+.06),.019,.011))
        elif family == 'touringTwin':
            inserts.extend(path((0,.33),(0,.80),.048,.011))
            for sign in [-1,1]:
                for x in [.17,.34,.51,.68]:
                    inserts.extend(path((sign*x,.43),(sign*x,.75),.017,.010))
    family_slot = ('lamp_drl' if family == 'evPanel' else
                   'metal' if family in ['woven','uprightSlots','touringTwin'] else 'lens')
    return [create(name + '_inlet', backing, 'trim' if family == 'evPanel' else 'matte'),
            create(name + '_rim', rim, 'trim' if family in ['evPanel','splitIntake'] else 'metal')] + (
                [create(name + '_insert', inserts, family_slot)] if inserts else [])



def section_curve(name, control):
    """Editable Blender Bezier curve, sampled into the actual shape of the body shell.

    X = longitudinal fraction, Y = horizontal displacement in metres (per side),
    Z = belt height displacement in metres. Shared by all runtime body LODs.
    """
    authored = bpy.data.curves.new(name, 'CURVE')
    authored.dimensions = '3D'
    spline = authored.splines.new('BEZIER')
    spline.bezier_points.add(len(control) - 1)
    for point, co in zip(spline.bezier_points, control):
        point.co = co
        point.handle_left_type = point.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new(name, authored)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.update()
    samples = []
    points = spline.bezier_points
    for i in range(len(points) - 1):
        l, r = points[i], points[i+1]
        res = interpolate_bezier(l.co, l.handle_right, r.handle_left, r.co, 12)
        samples.extend(res if i == len(points) - 2 else res[:-1])
    return [[round(v,6) for v in sample] for sample in samples]


SECTIONS = {
    # Rear fender to long bonnet: narrow waist, forward shoulder and gently depressed hood.
    'woven': section_curve('Executive · shoulder stitch and long hood', [
        (-1.0,0,0), (-.76,.010,.015), (-.56,.002,.023), (-.32,-.018,.010),
        (.11,-.026,-.003), (.37,-.009,-.006), (.64,.006,-.028), (.83,-.019,-.016), (1.0,0,0),
    ]),
    # Broader haunches, near-horizontal shoulder, then a deliberate front-end tuck.
    'bridged': section_curve('Grand SUV · square shoulders and front tuck', [
        (-1.0,0,0), (-.82,.005,.025), (-.62,.01,.031), (-.36,-.008,.011),
        (.05,-.014,.004), (.38,-.006,.006), (.67,.005,.017), (.86,-.022,.016), (1.0,0,0),
    ]),
    'splitIntake': section_curve('Sportback · dropped bonnet and broad rear haunches', [
        (-1,0,0),(-.79,.008,.008),(-.60,.02,.022),(-.34,-.011,.010),
        (.14,-.031,-.009),(.42,-.005,-.012),(.69,.016,-.043),(.86,-.02,-.022),(1,0,0),
    ]),
    'evPanel': section_curve('City EV · pod cabin and blunt bumper', [
        (-1,0,0),(-.87,.006,.012),(-.58,-.006,-.02),(-.26,-.003,-.010),
        (.19,.006,.025),(.50,.025,.035),(.74,.016,.032),(.87,.009,.018),(1,0,0),
    ]),
    'uprightSlots': section_curve('Square SUV · broad high straight bonnet shoulder', [
        (-1,0,0),(-.84,.008,.006),(-.53,.014,.014),(-.24,.012,.008),
        (.15,.01,.013),(.46,.009,.027),(.69,.005,.032),(.87,-.004,.012),(1,0,0),
    ]),
    'mpvLattice': section_curve('Family MPV · tall doors and tapered short bonnet', [
        (-1,0,0),(-.85,.01,.021),(-.52,.017,.029),(-.18,.009,.021),
        (.17,.001,.008),(.41,-.006,-.005),(.65,-.012,-.027),(.86,-.025,-.018),(1,0,0),
    ]),
    'touringTwin': section_curve('Touring wagon · long straight shoulder and full tail', [
        (-1,0,0),(-.88,.011,.025),(-.62,.016,.021),(-.33,.004,.016),
        (.13,-.012,.008),(.39,-.015,-.009),(.66,.011,-.012),(.84,-.01,-.023),(1,0,0),
    ]),
}


data = {family: [make(f'{family}_lod{lod}', family, lod) for lod in range(3)]
        for family in PROFILES}
target = ROOT / 'js/cars/coachwork-meshes.js'
target.write_text('// Blender mesh data (normalized X, height, depth in metres). Generated by\n'
                  '// tools/model_luxury_coachwork.py; original, no badges or textures.\n'
                  'export const COACHWORK = {\n'
                  + ''.join(f'  {k}: [\n' + ''.join('    ' + json.dumps(level, separators=(',', ':'))
                            + ',\n' for level in levels) + '  ],\n' for k, levels in data.items())
                  + '};\nexport const COACHWORK_SECTIONS = '+ json.dumps(SECTIONS,separators=(',',':'))+';\n', encoding='utf-8')
print(target.name, target.stat().st_size, 'bytes')

if '--' in sys.argv:
    authored_path, = sys.argv[sys.argv.index('--') + 1:]
    bpy.ops.wm.save_as_mainfile(filepath=authored_path, compress=True)
