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


def make(name, family, level):
    backing, rim, inserts = [], [], []
    rows = WOVEN if family == 'woven' else BRIDGED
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
        else:
            # Distinct broad grille with dark floating bridges and exposed silver center fins.
            nbar = 7 if level == 2 else 4
            for i in range(nbar):
                y = .15 + (.71 * i / (nbar - 1))
                x = xx(rows, y) - .059
                inserts.extend(path((-x, y), (x, y), .027 if i % 2 == 0 else .019, .010))
    return [create(name + '_inlet', backing, 'matte'),
            create(name + '_rim', rim, 'metal')] + (
                [create(name + '_insert', inserts, 'metal' if family == 'woven' else 'lens')] if inserts else [])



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
}


data = {family: [make(f'{family}_lod{lod}', family, lod) for lod in range(3)]
        for family in ['woven', 'bridged']}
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
