"""Garment, atlas packing and .blend helpers for blender_banpo_commuters.

The legacy v1 exporter at the end requires the older MPFB-based Minjun
bundle. The current player has a different topology and texture layout.
Use blender_banpo_commuters.py to rebuild the current street characters.
"""
import argparse
import collections
import gzip
import json
import math
import struct
import sys
import zlib
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[1]
HERO = ROOT / "assets/characters/minjun"
OUT = ROOT / "assets/models/people"
# id, outfit, ancestry-independent face/build variation, haircut; two light seasons, six true geometry variants.
FITS = [
    ("seoul-m01", "denim", False, "short", .98, 1.01, .96),
    ("seoul-f01", "cardigan", True, "bob", .88, 1.06, .95),
    ("seoul-m02", "knit", False, "part", 1.07, .99, 1.02),
    ("seoul-f02", "overshirt", True, "layered", .92, 1.04, .90),
    ("seoul-m03", "bomber", False, "neat", 1.02, 1.04, .97),
    ("seoul-f03", "stripe", True, "shortbob", .90, 1.01, .93),
]
BONES = ["hips", "spine1", "spine2", "spine3", "neck", "head"] + [
    b + s for s in "LR" for b in ("clav", "upperarm", "forearm", "hand", "thigh", "shin", "foot", "toe")
]
BONE = {n: i for i, n in enumerate(BONES)}
# Atlas tiles, named by authored garment surface rather than color.
TILE = {"skin": (0, 0), "cloth": (1, 0), "shoe": (2, 0),
        "hair": (0, 1), "eye": (1, 1), "brows": (2, 1),
        "fabric": (0, 2), "striped": (1, 2), "skin_f": (2, 2)}
TS = 448
AT = TS * 3
GROOMS = {"bob": "bob", "shortbob": "crop", "layered": "pony"}
HAIR_QUADRANTS = {"hair": (0, 0), "bob": (1, 0), "crop": (0, 1), "pony": (1, 1)}


def ramp(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3. - 2. * t)


def normalized(light):
    return min(.90, max(.38, light))


def to_bl(p):
    return (p[0], -p[2], p[1])


def from_bl(p):
    return (p[0], p[2], -p[1])


def read_glb(path):
    b = path.read_bytes()
    n = struct.unpack_from("<I", b, 12)[0]
    return json.loads(b[20:20+n]), b[28+n:]


def hand_matrices():
    # Same relaxed pose as js/character/fingers.js; bake before collapsing to the 22 crowd bones.
    direction, relaxed = Vector((.3,-.5,.8)).normalized(), Vector((.42,-.66,.62)).normalized()
    x, z = Vector((1,0,0)), Vector((0,0,1))
    def basis(d):
        a = d.cross(x).normalized()
        return Matrix((a,d,a.cross(d))).transposed()
    thumb = (basis(relaxed) @ basis(direction).inverted()).to_quaternion()
    c = [[14,24,12],[20,30,15],[26,34,17],[32,38,19]]
    spread = [7.,1.,-4.,-10.]
    pose = {}
    for side in "LR":
        for i in range(5):
            for k in range(3):
                n = (f"f{side}{i}{k}" if i<4 else f"t{side}{k}")
                if i < 4:
                    q = Quaternion(z,math.radians(c[i][k]))
                    if k == 0: q = q @ Quaternion(x,math.radians(spread[i]*.20))
                else:
                    q = Quaternion((relaxed if k == 0 else direction).cross(x).normalized(),math.radians([8,14,14][k]))
                    if k == 0: q = q @ thumb
                if side == "L": q.y=-q.y; q.z=-q.z
                pose[n]=q
    unposed,posed={},{}
    def world(n, active):
        cache = posed if active else unposed
        if n in cache: return cache[n]
        q = BY_NAME[n]
        p = Vector(q.get("translation", [0,0,0]))
        l = Matrix.Translation(p)
        if active and n in pose: l = l @ pose[n].to_matrix().to_4x4()
        cache[n] = world(PARENT[n],active) @ l if n in PARENT else l
        return cache[n]
    return {n:world(n,True) @ world(n,False).inverted() for n in pose}


def load_base():
    # The independent commuter exporter only needs save_blend(), not a player mesh.
    global G, SOURCE, NODES, BY_NAME, PARENT, FINGERS
    G, SOURCE = read_glb(HERO / "minjun.glb")
    NODES = {x["name"]: x for x in G["nodes"] if "mesh" in x}
    BY_NAME = {q["name"]: q for q in G["nodes"]}
    PARENT = {G["nodes"][child]["name"]: q["name"] for q in G["nodes"] for child in q.get("children", [])}
    FINGERS = hand_matrices()


def curl_fingers(pos, norm, names, weights):
    if not any(n in FINGERS and w > 0 for n,w in zip(names,weights)):
        return pos,norm
    p,no=Vector(pos),Vector(norm)
    result, nn=Vector((0.,0.,0.)),Vector((0.,0.,0.))
    for n,w in zip(names,weights):
        if not w: continue
        m = FINGERS.get(n)
        result += ((m @ p) if m else p) * w
        nn += ((m.to_3x3() @ no) if m else no) * w
    return tuple(result),tuple(nn.normalized())



def read_acc(i):
    a = G["accessors"][i]
    v = G["bufferViews"][a["bufferView"]]
    size = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    base = a.get("byteOffset", 0) + v.get("byteOffset", 0)
    c = {5121: "B", 5123: "H", 5125: "I", 5126: "f"}[a["componentType"]]
    stride = v.get("byteStride", struct.calcsize(c) * size)
    out = [struct.unpack_from("<" + size * c, SOURCE, base + i * stride) for i in range(a["count"])]
    if a.get("normalized"):
        scale = {5121: 255., 5123: 65535.}[a["componentType"]]
        return [tuple(x / scale for x in q) for q in out]
    return out


def atlas_uv(tile, uv):
    u,v=uv
    if tile in HAIR_QUADRANTS:
        x,y=TILE["hair"]
        cx,cy=HAIR_QUADRANTS[tile]
        sub=TS//2
        return ((x*TS+cx*sub+3.+(sub-6.)*u)/AT,
                (y*TS+cy*sub+3.+(sub-6.)*v)/AT)
    x, y = TILE[tile]
    # Two filled border pixels protect the neighbouring tile and the existing gutter from filtered seams.
    return ((x * TS + 3. + (TS - 6.) * u) / AT,
            (y * TS + 3. + (TS - 6.) * v) / AT)


def load_px(path, size=TS-6):
    img = bpy.data.images.load(str(path), check_existing=False)
    img.scale(size, size)
    raw = np.empty(size * size * 4, dtype=np.float32)
    img.pixels.foreach_get(raw)
    bpy.data.images.remove(img)
    return raw.reshape(size, size, 4)[::-1].copy()


def srgb_to_lin(a):
    return np.where(a < .04045, a / 12.92, np.power((a + .055) / 1.055, 2.4))


def linear_to_srgb(a):
    return np.where(a < .0031308, a * 12.92, 1.055 * np.power(a, 1 / 2.4) - .055)



def optimize_atlas(path):
    """Recompress Blender's existing PNG scanlines without changing any image data."""
    data = path.read_bytes()
    signature = data[:8]
    saved, blocks = [], []
    cursor = 8
    first = None
    while cursor < len(data):
        size, kind = struct.unpack_from(">I4s", data, cursor)
        end = cursor+12+size
        if kind == b"IDAT":
            if first is None: first = len(saved)
            blocks.append(data[cursor+8:end-4])
        else:
            saved.append(data[cursor:end])
        cursor=end
    assert first is not None
    payload=zlib.compress(zlib.decompress(b"".join(blocks)),9)
    saved[first:first]=[struct.pack(">I",len(payload))+b"IDAT"+payload
                       +struct.pack(">I",zlib.crc32(b"IDAT"+payload))]
    path.write_bytes(signature+b"".join(saved))

def build_atlas(path):
    img = np.ones((AT, AT, 4), dtype=np.float32)
    inputs = {"skin": "skin.jpg", "cloth": "cloth_albedo.jpg", "shoe": "shoes_albedo.jpg",
              "hair": "hair.png", "eye": "eye.jpg", "brows": "brows.png"}
    for name, x in TILE.items():
        if name == "hair":
            sub=TS//2
            x0,y0=x[0]*TS,x[1]*TS
            for cut,(cx,cy) in HAIR_QUADRANTS.items():
                source=HERO/"minjun_hair.png" if cut=="hair" else OUT/"source"/(cut+".png")
                t=load_px(source,sub-6)
                lum = srgb_to_lin(t[..., :3]) @ np.asarray([.2126, .7152, .0722], dtype=np.float32)
                valid = t[..., 3] > .60
                mean = max(1.e-4,float(np.median(lum[valid]))) if np.any(valid) else .02
                gray = np.clip(.43 + .105*np.log(np.maximum(1.e-4,lum)/mean),.23,.66)
                t[..., :3] = linear_to_srgb(gray)[...,None]
                xx,yy=x0+cx*sub,y0+cy*sub
                img[yy:yy+sub,xx:xx+sub]=np.pad(t,((3,3),(3,3),(0,0)),mode="edge")
            continue
        if name == "skin_f":
            t = load_px(OUT / "source/young-asian-female.jpg")
        elif name in inputs:
            t = load_px(HERO / ("minjun_" + inputs[name]))
            if name in ("cloth", "shoe", "hair", "brows"):
                # Explicit independent neutral cloth / hair / shoe shading; final color comes from the palette.
                lum = srgb_to_lin(t[..., :3]) @ np.asarray([.2126, .7152, .0722], dtype=np.float32)
                if name == "cloth":
                    hip = np.arange(TS - 6)[:, None] > (TS - 6) * .55
                    pant = hip & (np.arange(TS - 6)[None, :] < (TS - 6) * .60)
                    divider = np.where(pant, .052, .042)
                    gray = np.clip(.45 + .12 * np.log(np.maximum(1.e-4, lum) / divider), .23, .70)
                    # Preserve the shirt's woven vertical stripe as a light pattern.
                    shirt = np.zeros_like(pant)
                    s = TS - 6
                    for u0, v0, u1, v1 in ((.58, .01, .685, .295), (.845, .25, .954, .54), (0., .115, .21, .215), (.61, .565, .795, .625)):
                        shirt[int(s*v0):int(s*v1), int(s*u0):int(s*u1)] = True
                    # Roles will sample this neutral range without changing alpha; preserve broad fold values.
                    gray = np.where(shirt, np.maximum(.34, gray), gray)
                elif name == "shoe":
                    gray = np.clip(.31 + lum * .26, .29, .59)
                else:
                    valid = t[..., 3] > .60
                    mean = max(1.e-4, float(np.median(lum[valid]))) if np.any(valid) else .02
                    gray = np.clip(.43 + .09 * np.log(np.maximum(1.e-4, lum) / mean), .29, .62)
                t[..., :3] = linear_to_srgb(gray)[..., None]
        else:
            t = np.ones((TS - 6, TS - 6, 4), dtype=np.float32)
            v, u = np.mgrid[0:TS - 6, 0:TS - 6] / (TS - 6)
            f = .47 + .012 * np.cos(u * 270) * np.cos(v * 210)
            # Knit ribbing catches light around the cuffs, collar and hem.
            if name == "fabric":
                rib = np.where((v<.105) | ((v>.83)&(v<.919)) | (v>.94),1.,0.)
                f += rib * (.033*np.cos(u * math.tau * 54) - .07)
            if name == "striped":
                band = np.cos(v * math.tau * 10)
                f = np.where(band > .48, .27, .51) + .007 * np.cos(u * 180)
            t[..., :3] = linear_to_srgb(f)[..., None]
        x0, y0 = x[0] * TS, x[1] * TS
        img[y0:y0+TS, x0:x0+TS] = np.pad(t, ((3,3),(3,3),(0,0)), mode="edge")
    png = bpy.data.images.new("Seoul Midseason – skin, neutral fabric and eyes", AT, AT, alpha=True)
    png.pixels.foreach_set(img[::-1].astype(np.float32).ravel())
    png.file_format = "PNG"
    png.filepath_raw = str(path)
    png.save()
    optimize_atlas(path)
    return png


def packed_weights(names, weights):
    d = collections.Counter()
    for n, w in zip(names, weights):
        if n.startswith(("fL", "tL")): n = "handL"
        if n.startswith(("fR", "tR")): n = "handR"
        if w > 0: d[BONE[n]] += w
    if not d:
        return (0, 0, 0, 0), (255, 0, 0, 0)
    pairs = d.most_common(4)
    s = sum(w for i, w in pairs)
    weights = [round(255 * w / s) for i, w in pairs]
    weights[0] += 255 - sum(weights)
    return (tuple(i for i, w in pairs) + (0,) * (4 - len(pairs)),
            tuple(weights) + (0,) * (4 - len(pairs)))


def morph(p, part, fit):
    # Smooth transformations are identical across UV seams and every garment piece of the same body.
    x, y, z = p
    _, style, fem, cut, shoulder, hip, jaw = fit
    h = ramp(1.51, 1.58, y)
    below = 1. - h
    shoulders = ramp(.85, 1.27, y) * (1. - ramp(1.46, 1.55, y))
    waist = ramp(.32, .82, y) * (1.-ramp(1.04, 1.26, y))
    # Sleeve and wrist positions should stay aligned with the actual rig joints.
    arm = ramp(.16, .22, abs(x)) * (1. - ramp(1.13, 1.36, y))
    x *= 1. + (shoulder - 1.) * shoulders * (1. - .63 * arm) + (hip - 1.) * waist * (1. - arm)
    if h > 0 and y < 1.80:
        # Localized chin, cheek and cranial changes share the deformation with the
        # seated eyes and brows; unlike scaling the complete head, the eye sockets stay put.
        cheek = ramp(1.551, 1.591, y) * (1. - ramp(1.637, 1.656, y))
        chin = ramp(1.519, 1.55, y) * (1. - ramp(1.567, 1.613, y))
        brow = ramp(1.659, 1.676, y) * (1. - ramp(1.690, 1.714, y))
        face = ramp(.023, .069, z)
        x *= 1. + (jaw - 1.) * (.95 * cheek + .55 * chin)
        z += face * (chin * {"bob": -.005, "shortbob": -.008, "layered": .002, "part": .006}.get(cut, 0.)
                     + cheek * {"bob": -.003, "shortbob": .002, "layered": -.003, "short": .002}.get(cut, 0.)
                     + brow * {"neat": .002, "short": -.002}.get(cut, 0.))
        if part == "body":
            # Redistribute, rather than lift away, the existing mouth vertices: narrower
            # weighted closure keeps the real lip surface and texture in registration.
            mouth = (1. - ramp(.019, .040, abs(x))) * ramp(.074, .102, z)
            line = 1.591 + {"bob": .001, "shortbob": -.002, "neat": .001}.get(cut, 0.)
            y -= (y - line) * mouth * (1. - ramp(.008, .020, abs(y - line))) * .28
    if style in ("knit","cardigan","stripe"):
        if part == "body" and y > 1.40:
            # Fit the hidden shoulder bib inside the new collar once.
            gate = 1. - ramp(1.455, 1.535, y)
            x *= 1. - .68*gate
            z *= 1. - .35*gate
            y -= .038*gate
        elif part == "pants":
            # Taper the waistband under the ribbed hem.
            waist = ramp(.84, .963, y)
            x *= 1. - .123*waist
            z *= 1. - .16*waist
        elif part == "body" and abs(x) > .14 and .80 < y < 1.15:
            # Keep forearm skin inside the sleeve during wrist flexion.
            wrist = ramp(.84, .90, y)
            x += (.224*math.copysign(1.,x) - x)*.26*wrist
            z += (-.009 - z)*.28*wrist
    y -= .0036
    if style == "bomber" and part in ("outer","under"):
        torso = 1. - ramp(.186, .232, abs(x))
        gate = ramp(.88, .945, y) * (1. - ramp(.98, 1.18, y)) * torso
        y += .068 * gate
        body_width = (1. - ramp(.151,.210,abs(x))) * ramp(.935,1.035,y) * (1.-ramp(1.28,1.41,y))
        x *= 1.+.048*body_width
        # Reduce the deep cargo pockets toward a flatter nylon silhouette.
        pane = ramp(.025,.056,abs(x)) * (1.-ramp(.145,.205,abs(x))) * ramp(.966,1.024,y)*(1.-ramp(1.304,1.372,y))
        z -= max(0.,z-(.120-.20*x*x)) * .64*pane
    if style == "overshirt" and part in ("outer","under"):
        z *= 1. - .095 * below * ramp(.94, 1.22, y)
        pane = ramp(.028,.060,abs(x)) * (1.-ramp(.145,.198,abs(x))) * ramp(.974,1.03,y)*(1.-ramp(1.33,1.397,y))
        z -= max(0.,z-(.118-.25*x*x)) * .84*pane
        hem = 1.-ramp(.952,1.028,y)
        y -= .025 * hem * (1.-ramp(.151,.211,abs(x)))
    if part == "under" and style in ("overshirt","bomber"):
        # The hidden shirt is its own connected component. Tuck only its outer
        # portions so they cannot poke through across the flattened jacket panels.
        hidden = ramp(.023,.056,abs(x)) * ramp(.048,.095,z)
        z -= .031 * hidden
    if part == "pants":
        leg = ramp(.16, .27, y) * (1. - ramp(.68, .99, y))
        ease = .11 if fem or style == "denim" else .08
        x += (x - (.098 if x >= 0 else -.098)) * ease * leg
        z += (z + .012) * ease * leg
    if part == "hair":
        # Shape the *existing textured hair* from root to tips. It remains one
        # silhouette, with the original UVs and wispy alpha, instead of adding a bob shell.
        tip = 1. - ramp(1.575, 1.704, y)
        outer = max(1.-ramp(-.058,.048,z), ramp(.043,.079,abs(x)))
        if cut in ("bob", "shortbob", "layered"):
            taper = {"bob": .084, "shortbob": .050, "layered": .124}[cut]
            y -= tip * outer * taper * (.90 + .10 * math.cos(x * 74.))
            z -= .009 * outer * tip * (1. - ramp(-.09,-.025,z))
            x *= 1. - .06 * tip
            if cut == "layered":
                x += .014 * tip * outer
            elif cut == "shortbob":
                y += .009 * tip * ramp(-.066,.066,x)
        else:
            crown = ramp(1.670,1.789,y)
            if cut == "part":
                y += .014 * crown * ramp(-.064,.050,x); x += .010 * crown
            elif cut == "neat":
                y += .002 * crown; x *= 1.0 + .018 * crown
            else:
                y -= .018 * tip * outer
    return x, y, z



def shape_normal(p, no, part, fit):
    # Inverse transpose via the cofactor of the local deformation Jacobian:
    # fixes old sculpt surfaces catching light at the pre-sculpt angles.
    d = .00045
    axes = []
    for k in range(3):
        lo, hi = list(p), list(p)
        lo[k] -= d
        hi[k] += d
        a, b = morph(lo, part, fit), morph(hi, part, fit)
        axes.append(Vector(tuple((v-u)/(2.*d) for u,v in zip(a,b))))
    a,b,c = axes
    n = b.cross(c)*no[0] + c.cross(a)*no[1] + a.cross(b)*no[2]
    return tuple(n.normalized()) if n.length > 1e-6 else no

def role_of(uv, p):
    u, v = uv
    x, y, z = p
    # Exact, separate islands of the checked-in cloth texture. Color is not a classifier:
    # the leg islands are the lower left two, shirt inlays and collars are separate.
    if v > .556 and u < .599: return 4, "pants"
    if abs(x) < (.100 if y > 1.43 else .087) and z > .014 and (
        (.585 < u < .688 and v < .293) or (.847 < u < .954 and .256 < v < .539)
        or (.617 < u < .795 and .564 < v < .624) or (u < .20 and .188 < v < .213)):
        return 6, "shirt"
    return 3, "outer"



def shirt_triangles(pos, idx):
    """Find the genuine underlayer by its connected, welded cloth mesh component."""
    coord = [tuple(round(x,4) for x in p) for p in pos]
    adj = collections.defaultdict(set)
    for i in range(0,len(idx),3):
        a,b,c=(coord[j] for j in idx[i:i+3])
        adj[a].update((b,c)); adj[b].update((a,c)); adj[c].update((a,b))
    left=set(adj)
    under=set()
    while left:
        start=left.pop()
        group={start}
        stack=[start]
        while stack:
            pop=stack.pop()
            for n in adj[pop] & left:
                left.remove(n); group.add(n); stack.append(n)
        low=min(p[1] for p in group)
        wide=max(abs(p[0]) for p in group)
        if .90<low<1.00 and wide<.177:
            under.update(group)
    assert under, "undershirt mesh component not found"
    return {i for i in range(0,len(idx),3) if coord[idx[i]] in under}

def gltf_part(node_name, part, fit, keep_outer=True, max_detail=False):
    node = NODES[node_name]
    primitive = G["meshes"][node["mesh"]]["primitives"][0]
    at = primitive["attributes"]
    idx = [i[0] for i in read_acc(primitive["indices"])]
    pos, norm, uv, bones, wt = [read_acc(at[k]) for k in
        ("POSITION", "NORMAL", "TEXCOORD_0", "JOINTS_0", "WEIGHTS_0")]
    joints = [G["nodes"][i]["name"] for i in G["skins"][node["skin"]]["joints"]]
    role, tile = {"body": (1, "skin"), "cloth": (3, "cloth"), "shoes": (5, "shoe"),
        "hair": (2, "hair"), "eyes": (0, "eye"), "brows": (2, "brows")}[part]
    if tile == "skin" and fit[2]:
        tile = "skin_f"
    whiteatri = []
    vertices = {}
    under = shirt_triangles(pos,idx) if part=="cloth" else set()
    for i in range(0, len(idx), 3):
        f = idx[i:i+3]
        is_head = min(pos[k][1] for k in f) > 1.520
        if part == "body" and max_detail != is_head:
            continue
        elif max_detail and part != "body":
            continue
        if part == "cloth":
            mean = tuple(sum(uv[k][j] for k in f) / 3. for j in range(2))
            center = tuple(sum(pos[k][j] for k in f) / 3. for j in range(3))
            r, panel = role_of(mean, center)
            if i in under: panel="under"
            if not keep_outer and r != 4:
                continue
        else:
            r, panel = role, part
        fs = []
        for k in f:
            cache_key = (k, panel)
            if cache_key not in vertices:
                names = [joints[j] for j in bones[k]]
                si, sw = packed_weights(names, wt[k])
                po, no = curl_fingers(pos[k], norm[k], names, wt[k])
                if part == "hair" and fit[3] in ("bob","shortbob","layered"):
                    groom_y = morph(po, panel, fit)[1]
                    neck = .24 * (1. - ramp(1.46,1.57,groom_y))
                    si, sw = (5,4,0,0), (255-round(255*neck),round(255*neck),0,0)
                no = shape_normal(po, no, panel, fit)
                vertices[cache_key] = (morph(po, panel, fit), no, atlas_uv(tile, uv[k]), r, si, sw)
            fs.append(vertices[cache_key])
        whiteatri.append(tuple(fs))
    return whiteatri


def strip(rings, sides, tile, role, weight_at, points, flip=False):
    """Create and smooth real garment topology in Blender, returned in the same skin packing."""
    vv = [p for row in rings for p in row]
    faces = []
    for j in range(len(rings)-1):
        for i in range(sides):
            ii = (i + 1) % sides if points else i + 1
            if ii == sides: continue
            a,b,c,d = j*sides+i,j*sides+ii,(j+1)*sides+ii,(j+1)*sides+i
            f1, f2 = (a,b,c), (a,c,d)
            faces.extend((f1[::-1], f2[::-1]) if flip else (f1,f2))
    mesh = bpy.data.meshes.new("New tailored mesh")
    mesh.from_pydata([to_bl(p) for p in vv], [], faces, shade_flat=False)
    mesh.update()
    out = []
    for f in faces:
        data = []
        for i in f:
            sl, j = i % sides, i // sides
            u = sl / (sides - 1.)
            v = 1. - (vv[i][1] - .90) / .64 if tile == "striped" else 1. - j / max(1, len(rings) - 1)
            si, sw = weight_at(vv[i], j)
            data.append((vv[i], from_bl(mesh.vertices[i].normal), atlas_uv(tile, (u, min(1.,max(0.,v)))), role, si, sw))
        out.append(tuple(data))
    bpy.data.meshes.remove(mesh)
    return out


def torso_weights(p):
    y = p[1] + .0036
    segments = [(0, .97), (1, 1.08), (2, 1.205), (3, 1.36), (4, 1.535)]
    for (i, a), (j, b) in zip(segments, segments[1:]):
        if y < b:
            u = ramp(a, b, y)
            return (i, j, 0, 0), (round(255*(1-u)), round(255*u), 0, 0)
    return (4, 0, 0, 0), (255, 0, 0, 0)


def sleeve_weights(p, side):
    _,y,_ = p
    b = 7 if side == 1 else 15
    a = ramp(1.070, 1.248, y)
    clav = ramp(1.37, 1.51, y) * .60
    hand = (1. - ramp(.874,.958,y)) * .70
    top = round(a*(1.-clav)*255)
    lower = round((1.-a)*(1.-hand)*255)
    hl = round((1.-a)*hand*255)
    return (b,b+1,b+2,b-1), (top,lower,hl,255-top-lower-hl)


def new_knit(fit, far):
    """Blender top with stitched armhole loops (no shoulder sphere inside a separate torso)."""
    _, style, fem, _, shoulder, hip, _ = fit
    sides = 16 if far else 24
    cloth = "striped" if style == "stripe" else "fabric"
    card = style == "cardigan"
    hem = .912 if card else .946
    ease = 1.037 if card else .985 if style == "stripe" else 1.
    profile = [
        (hem, .158,.132,-.005),(hem+.028,.159,.133,-.005),
        (1.024,.163,.136,-.010),(1.133,.154,.127,-.016),
        (1.220,.168,.129,-.020),(1.286,.184,.128,-.023),
        (1.333,.184,.125,-.025),(1.376,.178,.115,-.024),
        (1.422,.174,.103,-.023),(1.462,.151,.090,-.022),
        (1.477,.112,.080,-.021),(1.486,.079,.065,-.020),
        (1.504 if style=="knit" else 1.496,.067,.059,-.018),
    ]
    vs, weights, faces, tex = [], [], [], []
    def vertex(p, w, uv):
        k=len(vs); vs.append(p); weights.append(w); tex.append(uv); return k
    def quad(a,b,c,d):
        faces.extend(((a,b,c),(a,c,d)))
    def uv(p,u):
        return (u, min(1.,max(0.,1. - (p[1] - .86) / .70)))
    for j,(y,w,d,z) in enumerate(profile):
        for i in range(sides):
            t = i * math.tau / sides
            hx,hz = math.sin(t),math.cos(t)
            chest = ramp(1.10,1.24,y) * (1.-ramp(1.31,1.41,y))
            yy = y - .0036 + (.023 * (1. - hz) * .5 if j >= 9 else 0.)
            xx = hx*w*(shoulder if j>=4 else hip)*ease
            zz = z + hz*d*ease + (.014 if fem else 0.) * chest * max(0.,hz)
            a=(xx, yy, zz)
            vertex(a,torso_weights(a),uv(a,i/sides))
    hole0,hole1 = 5,9
    half = 2 if far else 3
    lo_cols = (sides//4-half, sides*3//4-half)
    ix=lambda j,i:j*sides+(i%sides)
    for j in range(len(profile)-1):
        for i in range(sides):
            if hole0<=j<hole1 and any(a<=i<a+2*half for a in lo_cols): continue
            quad(ix(j,i),ix(j,i+1),ix(j+1,i+1),ix(j+1,i))
    smooth_join=set()
    for side,lo in zip((1,-1),lo_cols):
        hi=lo+2*half
        opening=[ix(hole0,i) for i in range(lo,hi)] + [ix(j,hi) for j in range(hole0,hole1)] + \
                [ix(hole1,i) for i in range(hi,lo,-1)] + [ix(j,lo) for j in range(hole1,hole0,-1)]
        count=len(opening)
        # Map the loops by shortest possible stitch: shoulder-opening outline is
        # approximately vertical, then turns toward the elbow and wrist.
        rows=[
            (.196,1.383,.066,.068,-.022,1.10),(.209,1.314,.064,.058,-.024,.64),
            (.218,1.255,.061,.053,-.026,.27),(.219,1.180,.059,.050,-.029,.09),
            (.222,1.094,.054,.046,-.027,0.),(.221,1.026,.048,.041,-.024,0.),
            (.223,.957,.046,.041,-.012,0.),(.224,.921,.045,.040,-.010,0.),
            (.224,.883,.043,.038,-.008,0.),
        ]
        def point(row,i):
            x,y,rz,rx,z,tilt=row
            t=i*math.tau/count
            radial=math.sin(t)*rx*ease
            return (side*(x*(1.+.38*(shoulder-1.)) + radial*math.cos(tilt)),
                    y-.0036+radial*math.sin(tilt), z+math.cos(t)*rz*ease)
        def cost(candidate):
            return sum(math.dist(vs[a], point(rows[0],i))**2 for a,i in zip(opening,candidate))
        rotation=min(([((k+d*j)%count) for j in range(count)] for k in range(count) for d in (-1,1)),key=cost)
        prev=opening
        smooth_join.update(opening)
        # Blend the torso's tiny clavicle rim toward the upper-arm weight at the join.
        for v in opening:
            t=ramp(1.295,1.417,vs[v][1])
            indices, influences=weights[v]
            arm, clav=(7,6) if side==1 else (15,14)
            armAmount=.31+.20*t
            clavAmount=.18*t
            shared=[round(w*(1.-armAmount-clavAmount)) for w in influences[:2]]
            ac=round(255*armAmount)
            weights[v]=((indices[0],indices[1],arm,clav),(*shared,ac,255-ac-sum(shared)))
        for j,row in enumerate(rows):
            ring=[]
            for k in rotation:
                a=point(row,k)
                ring.append(vertex(a,sleeve_weights(a,side),uv(a,k/count)))
            for k in range(count):
                kk=(k+1)%count
                quad(prev[k],prev[kk],ring[kk],ring[k])
            if j<2: smooth_join.update(ring)
            prev=ring
    mesh=bpy.data.meshes.new("Continuous raglan shoulder and sleeve")
    mesh.from_pydata([to_bl(p) for p in vs],[],faces,shade_flat=False)
    bm=bmesh.new(); bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    for _ in range(3):
        bmesh.ops.smooth_vert(bm,verts=[bm.verts[i] for i in smooth_join],
                              factor=.34,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh); bm.free(); mesh.update()
    # Winding has to face outward on an open surface regardless of bmesh's seed face.
    check=max(mesh.polygons,key=lambda q:q.center.y * -1. + (0. if q.center.z<1.25 else -5.))
    if check.normal.y>0:
        for q in mesh.polygons: q.flip()
        mesh.update()
    result=[]
    for face in mesh.polygons:
        result.append(tuple((from_bl(mesh.vertices[i].co),from_bl(mesh.vertices[i].normal),
                             atlas_uv(cloth,tex[i]),3,*weights[i]) for i in face.vertices))
    bpy.data.meshes.remove(mesh)
    if card and not far:
        # A folded placket follows the same skinned front seam as the buttons.
        seam = []
        for j,row in enumerate(profile):
            x,y,z = vs[ix(j,0)]
            seam.append([(dx,y,z+dy) for dx,dy in
                         [(-.016,-.002),(-.014,.002),(.014,.002),(.016,-.002)]])
        for a,b in zip(seam,seam[1:]):
            for i in range(3):
                corners = [(p,(0.,0.,1.),atlas_uv("fabric",(.3,.35)),6,*torso_weights(p))
                           for p in (a[i],a[i+1],b[i+1],b[i])]
                result += [tuple(corners[:3]), (corners[0],corners[2],corners[3])]
        # Discrete small buttons follow the garment surface, not a floating vertical strip.
        for k in range(6):
            y=.970+k*.053
            row0,row1=next((a,b) for a,b in zip(profile,profile[1:]) if a[0]<=y<=b[0])
            t=(y-row0[0])/(row1[0]-row0[0])
            front=(1.-t)*(row0[2]*ease+row0[3])+t*(row1[2]*ease+row1[3])
            front+=.003+.014*ramp(1.10,1.24,y)*(1.-ramp(1.31,1.41,y))
            rings=[[(.004+math.cos(i*math.tau/8)*rad,y+math.sin(i*math.tau/8)*rad,front+off) for i in range(8)]
                   for rad,off in [(.006,-.001),(.0055,.002),(.0001,.003)]]
            result += strip(rings,8,"fabric",6,lambda p,j:torso_weights(p),True,False)
    return result


def imported_groom(fit, far):
    """Fit and simplify an actual CC0 MakeHuman groom, rather than sculpting a second shell."""
    source = GROOMS[fit[3]]
    p_, uv_, faces, fuv = [], [], [], []
    with gzip.open(OUT/"source"/(source+".obj.gz"),"rt") as f:
        for line in f:
            a=line.split()
            if not a: continue
            if a[0]=="v": p_.append(tuple(map(float,a[1:4])))
            elif a[0]=="vt": uv_.append(tuple(map(float,a[1:3])))
            elif a[0]=="f":
                pairs=[x.split("/") for x in a[1:]]
                faces.append(tuple(int(a[0])-1 for a in pairs))
                fuv.append(tuple(int(a[1])-1 for a in pairs))
    h=max(p[1] for p in p_)
    # Fit to the same deformed/decimated scalp used by each gameplay LOD.
    # Pull inward strand cards back outside the skin, including in-between
    # triangles of the concave hair patches; nothing is duplicated with a shell.
    lod="_2" if far else "_1"
    body=gltf_part("minjun_body"+lod,"body",fit,True,True)
    scalp=[v[0] for t in body for v in t]
    surface=BVHTree.FromPolygons(scalp,[(i,i+1,i+2) for i in range(0,len(scalp),3)],all_triangles=True)
    center=Vector((0.,1.660,-.012))
    def avoid_skin(p):
        v=Vector(p);ray=v-center
        if p[1] < 1.555 or ray.length<1e-5: return p
        r=ray.normalized()
        hit,_,_,distance=surface.ray_cast(center,r,.25)
        if hit is None: return p
        safe=distance+(.0086 if far else .0067)
        return tuple(center+r*safe) if ray.length<safe else p
    groom=[]
    for x,y,z in p_:
        # The female rest hair asset is shorter at origin; register the crown to Minjun's
        # same normalized walking head. Source-to-game axes were fit using matching short02
        # UV landmarks (with neck translated and head tilted in the existing baked source).
        y=y+9.4537-h
        gx=x*.106-.0011
        gy=y*.1039+z*.00924+.801
        gz=z*.1048-y*.01489+.061
        if source=="pony":
            tail=1.-ramp(1.49,1.63,gy)
            gy+=tail*.066       # keep the moving tail above the shoulder blades
            gz-=tail*.015
        # Slightly more room on the side/back than at the forehead.
        sweep = ramp(1.56,1.71,gy) * (1.-ramp(.020,.084,gz))
        gx *= 1.+.052*sweep
        gz -= .004*sweep
        groom.append(avoid_skin((gx,gy-.0036,gz)))
    mesh=bpy.data.meshes.new("Fitted CC0 "+source)
    mesh.from_pydata([to_bl(v) for v in groom],[],faces,shade_flat=False)
    uvs=mesh.uv_layers.new(name="Source strand UV")
    for face,ids in zip(mesh.polygons,fuv):
        for li,ui in zip(face.loop_indices,ids):
            uvs.data[li].uv=uv_[ui]
    ob=bpy.data.objects.new("Fitted "+source,mesh)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob
    budget=340 if far else (990 if source=="pony" else 905)
    faces3=sum(len(f)-2 for f in faces)
    dec=ob.modifiers.new("Preserve strand silhouette LOD","DECIMATE")
    dec.ratio=min(1.,budget/faces3)
    dec.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=dec.name)
    mesh=ob.data
    mesh.calc_loop_triangles()
    result=[]
    for f in mesh.loop_triangles:
        row=[]
        for i,l in zip(f.vertices,f.loops):
            v=mesh.vertices[i]
            p=avoid_skin(from_bl(v.co))
            uv=mesh.uv_layers.active.data[l].uv
            neck=(.5 if source=="pony" else .14)*(1.-ramp(1.45,1.565,p[1]))
            n=round(neck*255)
            row.append((p,from_bl(v.normal),atlas_uv(source,(uv.x,1.-uv.y)),2,(5,4,0,0),(255-n,n,0,0)))
        result.append(tuple(row))
    bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.meshes.remove(mesh)
    return result

def geometry(fit, far):
    # Near uses the matching face/eyes and 615-triangle shoes, not an inexpensive billboard.
    # Far starts from the same source parts lowered independently, avoiding UV-collapsed openings.
    L="_2" if far else "_1"
    keep = fit[1] in ("denim", "overshirt", "bomber")
    tri = []
    for part in ("body","cloth","shoes","hair","eyes","brows"):
        # The whole body, including its face and neck, comes from the same mesh tier.
        if part == "body":
            tri.extend(gltf_part("minjun_body"+L,part,fit,keep,False))
            tri.extend(gltf_part("minjun_body"+L,part,fit,keep,True))
        elif part=="hair" and fit[3] in GROOMS:
            tri.extend(imported_groom(fit,far))
        else:
            key = "minjun_"+part+("_1" if part=="brows" else L)
            if part=="brows" and far: continue
            tri.extend(gltf_part(key,part,fit,keep))
    if not keep: tri.extend(new_knit(fit,far))
    cache, items, indices = {}, [], []
    for f in tri:
        for v in f:
            k = v
            if k not in cache:
                cache[k] = len(items)
                items.append(v)
            indices.append(cache[k])
    return items,indices


def save_blend(models, image, dest, sculpted=False):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    material=bpy.data.materials.new("Shared CC0 source atlas (game adds wardrobe tints)"); material.use_nodes=True
    nt=material.node_tree
    node=nt.nodes.new("ShaderNodeTexImage");node.image=image
    bsdf=nt.nodes.get("Principled BSDF")
    nt.links.new(node.outputs["Color"],bsdf.inputs["Base Color"])
    nt.links.new(node.outputs["Alpha"],bsdf.inputs["Alpha"])
    bsdf.inputs["Roughness"].default_value=.8
    image.pack()
    if sculpted:
        head=bpy.data.materials.new("Seoul • sculpted skin")
        head.use_nodes=True
        nodes=head.node_tree
        paint=nodes.nodes.new("ShaderNodeVertexColor")
        paint.layer_name='Face color'
        skin=nodes.nodes.get("Principled BSDF")
        nodes.links.new(paint.outputs["Color"],skin.inputs["Base Color"])
        skin.inputs["Roughness"].default_value=.64
    for i,(fit, levels) in enumerate(models):
        for lod,(v,ix) in enumerate(levels):
            name=fit[0]+(" • close" if not lod else " • distance")
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata([to_bl(q[0]) for q in v],[],[ix[k:k+3] for k in range(0,len(ix),3)],shade_flat=False)
            mesh.update()
            mesh.materials.append(material)
            if sculpted:
                mesh.materials.append(head)
                color=mesh.color_attributes.new(name='Face color',type='BYTE_COLOR',domain='POINT')
                blink=mesh.attributes.new("Blink mm","FLOAT","POINT")
                color=mesh.color_attributes['Face color']
                for j,item in enumerate(v):
                    if item[3]==0:
                        rg,bt=(round(c*65535) for c in item[2])
                        color.data[j].color_srgb=(rg//256/255,rg%256/255,bt//256/255,1)
                        blink.data[j].value=(bt%256-128)/16
                    elif item[3]==7:
                        d=40*math.hypot(item[2][0]-.5,item[2][1]-.5)
                        color.data[j].color_srgb=(.19,.12,.09,1) if d<6.4 else (.86,.82,.77,1)
                for poly in mesh.polygons:
                    if v[poly.vertices[0]][3] in (0,7):poly.material_index=1
            mesh.normals_split_custom_set_from_vertices([to_bl(q[1]) for q in v])
            uv=mesh.uv_layers.new(name="Street Atlas")
            roles=mesh.attributes.new("Fabric role","INT","POINT")
            for j,item in enumerate(v): roles.data[j].value=item[3]
            for j,l in enumerate(mesh.loops):
                u,y=v[l.vertex_index][2]
                uv.data[j].uv=(u,1.-y)
            obj=bpy.data.objects.new(name,mesh)
            bpy.context.scene.collection.objects.link(obj)
            obj["wardrobe"]=fit[1]
            obj.location=(i*.9, 1.60*lod, 0.)
            for n in BONES: obj.vertex_groups.new(name=n)
            for j,item in enumerate(v):
                for bone,w in zip(item[4],item[5]):
                    if w: obj.vertex_groups[bone].add([j],w/255.,"ADD")
    bpy.ops.wm.save_as_mainfile(filepath=str(dest.resolve()),compress=True)


def body_pack(items, indices, stream):
    out={"vertexCount":len(items),"indexCount":len(indices),"index32":False}
    def save(name,fmt, raw):
        stream.extend(b"\0"*((-len(stream))%4)); out[name]=len(stream)
        stream.extend(struct.pack("<"+len(raw)*fmt,*raw))
    flat=lambda jj:[a for v in items for a in v[jj]]
    save("position","f",flat(0))
    save("normal","b",[round(max(-1.,min(1.,n))*127) for n in flat(1)])
    save("uv","H",[round(max(0.,min(1.,n))*65535) for n in flat(2)])
    save("role","B",[v[3] for v in items])
    save("skinIndex","B",flat(4));save("skinWeight","B",flat(5));save("index","H",indices)
    return out


def main():
    with (HERO / 'hero.json').open() as f:
        if 'head_vertices' in json.load(f)['minjun']['built']:
            raise SystemExit('Use blender_banpo_commuters.py for the current street cast.')
    load_base()
    ap=argparse.ArgumentParser()
    ap.add_argument("--blend",type=Path)
    opt=ap.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    data=bytearray();models=[];sources=[]
    for fit in FITS:
        near,far=geometry(fit,False),geometry(fit,True)
        a=body_pack(*near,data); b=body_pack(*far,data)
        m={**a, "far":b,"name":fit[0],"style":fit[1],"fem":fit[2],"height":1.784,
           "top":"bomber","legs":"jeans","hair":"long" if fit[2] else "short",
           "skinMean":[.64,.43,.33] if fit[2] else [.60,.38,.27]}
        models.append(m);sources.append((fit,(near,far)))
        print(f"{fit[0]} {fit[1]}: {a['indexCount']//3:,} / {b['indexCount']//3:,} tris")
    (OUT/"street-people.bin").write_bytes(data)
    (OUT/"street-people.json").write_text(json.dumps({"version":1,"atlas":"street-people.png","models":models},separators=(",",":"))+"\n")
    img=build_atlas(OUT/"street-people.png")
    if opt.blend: save_blend(sources,img,opt.blend)
    print(f"Street mesh bytes: {len(data):,}")


if __name__=="__main__":
    main()
