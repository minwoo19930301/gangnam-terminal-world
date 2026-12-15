"""Original side-part groom. Coordinates are millimetres about the crown axis.

The undercoat follows the actual scalp. Locks follow the same envelope, so
the silhouette stays continuous in profile and at reduced mesh densities.
"""

from math import cos, exp, pi, radians, sin

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from minjun_starter import FEMALE


def hair_map():
    """Four swatches, from the dense undercoat to isolated flyaways."""
    n = 256
    v, u = np.mgrid[0:2*n, 0:n] / n
    v *= 0.5
    rng = np.random.default_rng(4319)
    out = np.empty((2*n, 4*n, 4), np.float32)

    def soft(x):
        x = np.clip(x, 0, 1)
        return x * x * (3 - 2 * x)

    for tile in range(4):
        patch = out[:, n * tile:n * (tile + 1)]
        # A different whorl in each swatch. Fibres move together in
        # bundles at the root and split progressively toward the tips.
        s = (u + .019 * np.sin(v * 5.3 + u * 4 + tile)
             + .006 * np.cos(7.2 * v + u * 19 + tile))

        def noise(freq, offset=0.0, s=s):
            return np.interp(s + offset, np.linspace(-.1, 1.1, freq), rng.uniform(-1, 1, freq))

        cluster = noise(13)
        clump = noise(38, .002 * np.cos(5.8 * v + 53 * u))
        strand = noise(130, .004 * np.sin(4.2 * v + 46 * s) * (.35 + v))
        fine = noise(258, .001 * np.sin(6.1 * v + 112 * s))
        intensity = .80 + .20 * cluster + .18 * clump + .42 * strand + .23 * fine
        intensity *= .95 - .16 * np.cos(7.4 * v + 1.3 * cluster + .6 * strand)
        if tile == 0:
            intensity *= .8
            alpha = soft((1.009 - v + .029 * strand + .02 * fine + .023 * clump) / .087)
        else:
            edge = np.abs(2 * s - 1)
            breadth = (.87, .64, .51)[tile-1]
            thickness = breadth + .15 * strand + .16 * fine + .14 * clump
            alpha = soft((thickness - edge + .13) / .26)
            alpha *= soft((v + .03 * strand) / .14)
            alpha *= soft((.95 - v + .074 * strand + .033 * fine + .045 * clump) / .22)
            if tile == 3:
                alpha *= soft((.18 + 1.15 * strand + .77 * fine) / .62)
        patch[:, :, :3] = np.array([.138, .121, .113]) * np.maximum(.32, intensity[:, :, None])
        patch[:, :, 3] = alpha
    return out


def style_hair(hair, scalp_end):
    skin = bpy.data.objects[hair.name.rsplit("_", 1)[0] + "_body"].data
    scalp = BVHTree.FromPolygons(
        [v.co.copy() for v in skin.vertices],
        [tuple(p.vertices) for p in skin.polygons if max(p.vertices) < scalp_end],
    )
    rng = np.random.default_rng(461)
    bm = bmesh.new()
    bones = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()
    head = hair.vertex_groups["head"].index
    centre = Vector((0, 10, 1672))

    def vertex(point):
        v = bm.verts.new(point * .001)
        v[bones][head] = 1.0
        return v

    def strip(bottom, top, lo, hi, left, right):
        for i in range(len(top) - 1):
            face = bm.faces.new((bottom[i], bottom[i + 1], top[i + 1], top[i]))
            a, b = (left + (right - left) * j / (len(top) - 1) for j in (i, i + 1))
            for loop, coord in zip(face.loops, [(a, lo), (b, lo), (b, hi), (a, hi)]):
                loop[uv].uv = coord

    # Hairline depth, measured from the vertex of the head towards the
    # brow, ear and neck. The tall notch leaves the helix exposed.
    contour = [
        (0, 68), (6, 63), (11, 61), (15, 60), (19, 60.5), (24, 62),
        (30, 65), (37, 68), (44, 72), (50, 76), (55, 82), (59, 92),
        (63, 102), (67, 106), (70, 104), (74, 98), (79, 95), (86, 93),
        (94, 92), (101, 94), (107, 98), (112, 109), (117, 119), (124, 124),
        (132, 128), (142, 130), (154, 133), (166, 135), (180, 136),
    ]
    limits = tuple(zip(*contour))

    def bell(x):
        return exp(-x * x)

    def smooth(x):
        t = min(1, max(0, x))
        return t * t * (3 - 2 * t)

    def hairline(a):
        a = (a + 180) % 360 - 180
        h = np.interp(abs(a), *limits)
        if FEMALE:
            h -= 14*bell(a/29) + 4*bell((abs(a)-41)/14)
        elif a < 0:
            h += 7.8 * bell((a + 20) / 20) + 2 * bell((a + 34) / 14)
        return h + .56 * sin(.23 * a) * smooth((180 - abs(a)) / 16)

    def envelope(a, h, lift=0):
        a = (a + 180) % 360 - 180
        # Rays target the bare scalp, excluding ears, lashes and brows.
        az = radians(a)
        angle = radians(h)
        d = Vector((sin(az) * sin(angle), -cos(az) * sin(angle), cos(angle)))
        hit = scalp.ray_cast((centre + 165 * d) * .001, -d, .154)[0]
        p = hit * 1000 if hit is not None else centre + d * 82
        edge = hairline(a) - h
        front = smooth((64 - abs(a)) / 30)
        # Taper progressively below the parietal ridge, with more volume
        # across the longer bank. Keep the crown continuous over the pole.
        top = smooth((91 - h) / 61)
        thickness = 1.8 + 15.3 * top + 4.9 * bell((h - 56) / 25)
        thickness += 5.1 * bell((h - 77) / 29) * smooth((abs(a) - 110) / 48)
        thickness += (4.5 - 6 * d.x) * bell((d.y + .6) / .56) * top
        thickness += 2 * front * bell((h - 62) / 14) + 2.2 * bell(h / 21)
        thickness += 2.8 * bell((d.x + .29) / .35) * bell((d.y + .29) / .42)
        # The part gradually twists towards the crown.
        groove = bell((d.x + .34 * d.y - .047) / .087)
        thickness -= 7.2 * groove * smooth((.22 - d.y) / .52) * top
        close = smooth((edge + 3) / 37)
        fringe = smooth((edge + 4) / 25)
        thickness *= close + (fringe - close) * front
        if FEMALE:
            thickness *= .79
            thickness += 4*bell((abs(a)-126)/42)*bell((h-70)/35)
        return p + d * float(.58 + max(.01, thickness + lift))

    # Use a common flow across the entire undercoat. Individual strands
    # narrow at the temples; their roots sweep back from the part.
    sectors = [-a for a, _ in contour[-1:0:-1]] + [a for a, _ in contour]
    line = [0, .12, .23, .34, .44, .53, .61, .69, .76, .82, .87, .91, .95, .978, 1]
    pole = vertex(envelope(0, 0))
    prev = []
    for j, t in enumerate(line[1:], 1):
        row = []
        for a in sectors[:-1]:
            shift = (-7 if a > 0 else 7) * bell((abs(a) - 68) / 32)
            shift += (6 - .28 * a) * bell((a - 5) / 47) + 3 * bell((abs(a) - 180) / 19)
            az = a + shift * sin(pi * t)
            row.append(vertex(envelope(az, t * hairline(az))))
        row.append(row[0])
        if j == 1:
            for i in range(len(row)-1):
                face = bm.faces.new((pole, row[i], row[i+1]))
                for loop, coord in zip(face.loops, [(.125, .01), (.08, t), (.17, t)]):
                    loop[uv].uv = coord
        else:
            for i in range(0, len(row) - 1, 4):
                strip(prev[i:i+5], row[i:i+5], line[j-1], t, .008, .242)
        prev = row
    bmesh.ops.reverse_faces(bm, faces=[f for f in bm.faces if len(f.verts) == 4])

    def lock(points, width, tile, camber=0):
        # Cubic smoothing keeps a coherent strand direction even across
        # the coarser polygons on the back of the cranium.
        points = [points[0], *(.16 * a + .68 * b + .16 * c
                   for a, b, c in zip(points, points[1:], points[2:])), points[-1]]
        n = len(points) - 1
        last = []
        for i, p in enumerate(points):
            t = i / n
            axis = (points[min(i + 1, n)] - points[max(i - 1, 0)]).normalized()
            radial = (p - centre).normalized()
            side = axis.cross(radial).normalized()
            w = width * (.45 + .70 * sin(pi * t)**.6 - .36 * t**3)
            # Project broad edges back towards the curvature of the head.
            # Leaving them on the tangent plane creates loops in profile.
            foot = p - radial * (w * w / 160)
            row = [vertex(foot - side * w)]
            if camber:
                row.append(vertex(p + radial * w * camber))
            row.append(vertex(foot + side * w))
            if i:
                strip(last, row, (i - 1) / n, t, (tile + .025) / 4, (tile + .975) / 4)
            last = row

    # Face-framing curtains. Centrelines fan out from a compressed root
    # bank, lift from the hairline and roll back at the ends.
    if FEMALE:
        # Gather the back lengths into one tied tail. A curved core
        # keeps volume when card edges face the viewer. Only the first
        # rings follow the head fully; lower sections follow the neck.
        neck = hair.vertex_groups["neck"].index
        def pony(p, t):
            v=vertex(p)
            share=.69*smooth((t-.17)/.76)
            v[bones][head]=1-share
            v[bones][neck]=share
            return v

        def tail(t):
            return Vector((4*sin(6*t), 91+72*sin(2.34*t)+7*sin(7*t),1662-199*t+17*sin(5.5*t)))

        def radius(t):
            return float(np.interp(t,[0,.075,.146,.205,.315,.48,.7,.88,1.0],[24,17,14,20,24,27,22,15,2]))

        def lock_point(t,angle,offset=0):
            tangent=(tail(t+.001)-tail(t-.001)).normalized()
            r=radius(t)+offset
            across=Vector((1,0,0))
            return tail(t)+r*(cos(angle)*across+.85*sin(angle)*tangent.cross(across))

        times=[0,.07,.11,.135,.16,.19,.24,.31,.4,.5,.61,.72,.82,.9,.96,1]
        for i,t in enumerate(times):
            row=[pony(lock_point(t,k*pi/8),t) for k in range(16)]
            row.append(row[0])
            if i:
                for k in range(0,16,4):
                    strip(prev[k:k+5],row[k:k+5],times[i-1]*.88,t*.88,.008,.242)
            prev=row
        for i,t in enumerate([.096,.11,.15,.162]):
            row=[pony(lock_point(t,k*pi/8,2.7 if i in (1,2) else .8),t) for k in range(16)]
            row.append(row[0])
            if i:
                strip(prev,row,.021,.042,.019,.122)
            prev=row

        for j in range(32):
            phase=2*pi*j/32
            end=rng.uniform(.87,1.115)
            for k in range(13):
                v=k/12
                t=.145+(end-.145)*v
                a=phase+.42*v+.18*sin(phase+6*v)
                radius_offset=1.6+v*3+3*cos(phase*9+v*4)+8*v**4
                spread=.37 if j%2 else .20
                row=[pony(lock_point(t,a+s*spread,radius_offset),t) for s in [-1,1]]
                if k:
                    tile=1 if j%3 else 3
                    strip(prev,row,(k-1)/12,v,(tile+.025)/4,(tile+.975)/4)
                prev=row

        for sign in [-1,1]:
            # Elongate side bangs into loose C-shaped tendrils tucked
            # between cheekbone and ear. Keep the nose and eyes clear.
            for j in range(11):
                f=j/10
                start=19+sign*f*4
                points=[]
                for k in range(14):
                    t=k/13
                    a=start+(sign*(64+9*f)-start)*t+sign*9*sin(pi*t)
                    h=26+10*f+(86+6*f)*t**1.33
                    p=envelope(a,min(h,88),1+7*sin(pi*t))
                    if h>88:
                        p.z-=1.64*(h-88)
                        p.x+=sign*(.5+3*sin((h-88)*.162))
                        p.y-=.64*(h-88)
                    points.append(p)
                lock(points,4.9 if j%2 else 7.1,2 if j%3 else 3)
            for j in range(10):
                points=[]
                for t in np.linspace(0,1,13):
                    a=sign*(57+j*4+t*(117-j*3.9))
                    h=(20+j*7)*(1-t)+t*(94+j*1.3)-8*sin(t*pi)
                    points.append(envelope(a,min(h,hairline(a)-2),1+2*sin(pi*t)))
                lock(points,9.1+1.9*sin(j*7),2 if j%2 else 1)
    bangs=((-1,8),(1,6)) if FEMALE else ((-1,18),(1,12))
    for sign, count in bangs:
        for layer in range(2):
            for j in range(count):
                f = (j + rng.uniform(-.26, .26)) / count
                a0 = 16 - 6 * f + rng.uniform(-1.2, 1.2)
                a1 = (-.5 - 58 * f if sign < 0 else 27 + 33 * f) + rng.uniform(-2.2, 2.2)
                h0 = 55 - f * 36 + rng.uniform(-1.2, 1.2)
                h1 = hairline(a1) + rng.uniform(4, 10) + 1.6 * layer
                h1 += (5.5 if sign < 0 else .7) * bell(f / .35) - 1.6 * f
                if FEMALE:
                    a1=sign*(31+25*f)
                    h1=hairline(a1)+13+8*f
                volume = rng.uniform(2.1, 4.7) + 1.35 * layer
                turn = rng.uniform(.6, 2.5)
                points = []
                for t in np.linspace(0, 1, 14):
                    arch = sin(pi * t)
                    a = a0 + (a1 - a0) * t + sign * turn * arch
                    a += sign * 3.35 * sin(2 * pi * t) - 2.25 * sin(pi * t)**2
                    h = h0 + (h1 - h0) * t**1.4 - (10.5 - 7 * f) * arch
                    lift = -1 * (1 - t)**6 + volume * arch + .88 * t + 1.3 * t * arch
                    points.append(envelope(a, h, lift))
                width = rng.uniform(3, 5) if layer else rng.uniform(6, 9)
                lock(points, width, 3 if layer else 1 + j % 2, 0 if layer else .14)

    # Tapered lengths from the crown to the ears and nape. Use separate
    # growing and finishing passes so every end falls at a different height.
    for sign in (-1, 1):
        for j in range(16 if FEMALE else 38):
            f = j / (16 if FEMALE else 38)
            a1 = sign * (54 + 126 * f + rng.uniform(-1.4, 1.4))
            h1 = hairline(a1) + rng.uniform(-2.6, 3)
            h0 = h1 - rng.uniform(29, 47)
            sweep = sign * (6 + 7 * f) * sin(pi * (.12 + .88 * f))
            rise = rng.uniform(1.2, 2.1)
            points = []
            for t in np.linspace(0, 1, 7):
                a = a1 - sweep * (1 - t) - sign * 3.4 * sin(pi * t)
                lift = -2 * (1 - t)**4 + rise * sin(pi * t) + .4 * t
                points.append(envelope(a, h0 + t * (h1 - h0), lift))
            lock(points, rng.uniform(4, 8), 3 if j % 2 else 2)

        for j in range(11 if FEMALE else 24):
            f = j / (11 if FEMALE else 24)
            a1 = sign * (50 + 130 * f)
            a0 = a1 - sign * (34 * (1 - f) + 12 * sin(pi * f))
            h1 = hairline(a1) - rng.uniform(12, 25)
            h0 = rng.uniform(3, 13)
            sweep = rng.uniform(9, 14)
            volume = rng.uniform(1.0, 2.1)
            points = []
            for t in np.linspace(0, 1, 11):
                a = a0 + (a1 - a0) * t - sign * sweep * sin(pi * t) * smooth((1.05 - f) / .35)
                h = h0 + (h1 - h0) * t
                lift = -2 * (1 - t)**5 + volume * sin(pi * t) + .6 * t
                points.append(envelope(a, h, lift))
            lock(points, rng.uniform(7.3, 12.9), 1 + j % 2, .12 if j % 2 else 0)

    # Comma-shaped wisps turn outward from the part and then back
    # towards the temple, obscuring the ends of the broad curtain.
    for sign in (-1, 1):
        for j in range(3 if FEMALE else 8):
            a0 = 15 + rng.uniform(-2, 2)
            a1 = (1 - 4 * j if sign < 0 else 24 + 2 * j) + rng.uniform(-2, 2)
            h1 = hairline(a1) + rng.uniform(8.5, 13.0)
            h0 = 54 - j * 2.5
            turn = 4.4 + 2.1 * sin(j)
            points = []
            for t in np.linspace(0, 1, 11):
                a = a0 + (a1 - a0) * t + sign * turn * sin(2 * pi * t)
                h = h0 + (h1 - h0) * t**1.32 - 6.5 * sin(pi * t)
                lift = 1.6 + 5.3 * sin(pi * t) + 1.1 * sin(j) - 3 * (1 - t)**5
                points.append(envelope(a, h, lift))
            lock(points, rng.uniform(2.1, 3.6), 3)

    # Bridge the centre-back seam with a continuous, gently twisting
    # whorl so part lines do not meet in a straight part at the nape.
    for j in range(6):
        points = []
        for t in np.linspace(0, 1, 11):
            a = 163 + 6.4 * j + 4.3 * sin(pi * t) + 1.7 * sin(4.8 * t + j)
            h = 17 + t * (119 + 1.6 * sin(j))
            points.append(envelope(a, h, 2.6 * sin(pi * t)**.7 + .7))
        lock(points, 12, 1 + (j % 2))

    # Sparse baby hairs growing away from the exposed part.
    for j in range(12):
        sign = -1 if j < 6 else 1
        root = 15 + 1.65 * (j - 5.5) + rng.uniform(-.6, .6)
        direction = sign * rng.uniform(7.5, 10.5)
        points = []
        for t in np.linspace(0, 1, 7):
            a = root + direction * t
            h = hairline(root) + 3.2 - 17 * t + .8 * sin(j)
            points.append(envelope(a, h, .65 + 1.6 * sin(pi * t)))
        lock(points, 2.7, 3)

    bm.to_mesh(hair.data)
    bm.free()
    hair.data.update()
