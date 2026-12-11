"""Build the street-only Seoul spring/autumn pedestrians with Blender 4.3+.
Run from the repository: blender -b -t 2 --factory-startup --python-exit-code 1 \
  --python tools/blender_seoul_midseason.py -- [--blend /tmp/seoul-midseason.blend]

The repo's Minjun CC0 MakeHuman anatomy, jeans, shoes and light jacket are the base.
Unlike the old painted winter people, parts/UV islands assign material roles explicitly,
and no existing winter polygons are edited into a close-fitting garment.
"""
import argparse
import collections
import json
import math
import struct
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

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
        "fabric": (0, 2), "striped": (1, 2), "deep": (2, 2)}
TS = 448
AT = TS * 3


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


G, SOURCE = read_glb(HERO / "minjun.glb")
NODES = {x["name"]: x for x in G["nodes"] if "mesh" in x}
BY_NAME = {q["name"]: q for q in G["nodes"]}
PARENT = {G["nodes"][child]["name"]: q["name"] for q in G["nodes"] for child in q.get("children", [])}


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
    x, y = TILE[tile]
    u, v = uv
    # Two filled border pixels protect the neighbouring tile and the existing gutter from filtered seams.
    return ((x * TS + 3. + (TS - 6.) * u) / AT,
            (y * TS + 3. + (TS - 6.) * v) / AT)


def load_px(name):
    img = bpy.data.images.load(str(HERO / name), check_existing=False)
    img.scale(TS - 6, TS - 6)
    raw = np.empty((TS - 6) * (TS - 6) * 4, dtype=np.float32)
    img.pixels.foreach_get(raw)
    bpy.data.images.remove(img)
    return raw.reshape(TS - 6, TS - 6, 4)[::-1].copy()


def srgb_to_lin(a):
    return np.where(a < .04045, a / 12.92, np.power((a + .055) / 1.055, 2.4))


def linear_to_srgb(a):
    return np.where(a < .0031308, a * 12.92, 1.055 * np.power(a, 1 / 2.4) - .055)


def build_atlas(path):
    img = np.ones((AT, AT, 4), dtype=np.float32)
    inputs = {"skin": "skin.jpg", "cloth": "cloth_albedo.jpg", "shoe": "shoes_albedo.jpg",
              "hair": "hair.png", "eye": "eye.jpg", "brows": "brows.png"}
    for name, x in TILE.items():
        if name in inputs:
            t = load_px("minjun_" + inputs[name])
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
            if name == "striped":
                band = np.cos(v * math.tau * 10)
                f = np.where(band > .48, .27, .51) + .007 * np.cos(u * 180)
            if name == "deep":
                f = .42 + 0 * u
            t[..., :3] = linear_to_srgb(f)[..., None]
        x0, y0 = x[0] * TS, x[1] * TS
        img[y0:y0+TS, x0:x0+TS] = np.pad(t, ((3,3),(3,3),(0,0)), mode="edge")
    png = bpy.data.images.new("Seoul Midseason – skin, neutral fabric and eyes", AT, AT, alpha=True)
    png.pixels.foreach_set(img[::-1].astype(np.float32).ravel())
    png.file_format = "PNG"
    png.filepath_raw = str(path)
    png.save()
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
    if h > 0 and y < 1.79:
        cheek = (1. - ramp(1.65, 1.71, y)) * h
        x *= 1. + (jaw - 1.) * cheek
        if fem:
            cheek_in = ramp(.059, .101, z) * cheek
            z -= .006 * cheek_in
        if cut == "part":
            z += .004 * cheek * ramp(.073, .108, z)
    # None of these crosses a shoe or ankle seam.
    if part == "body" and style in ("knit","cardigan","stripe") and y > 1.40:
        # Source neck has a hidden shoulder bib, cut to sit under its original jacket.
        # Tuck that bib below the newly tailored crew neckline; do not touch the jaw.
        gate = 1.-ramp(1.467,1.545,y)
        x *= 1.-.70*gate
        z *= 1.-.36*gate
        y -= .035*gate
    y -= .0036
    if style == "bomber" and part == "outer":
        torso = 1. - ramp(.186, .232, abs(x))
        gate = ramp(.88, .945, y) * (1. - ramp(.98, 1.18, y)) * torso
        y += .044 * gate
    if style == "overshirt" and part in ("outer","shirt"):
        z *= 1. - .095 * below * ramp(.94, 1.22, y)
    if part == "pants":
        leg = ramp(.16, .27, y) * (1. - ramp(.68, .99, y))
        ease = .11 if fem or style == "denim" else .08
        x += (x - (.098 if x >= 0 else -.098)) * ease * leg
        z += (z + .012) * ease * leg
    if part == "hair":
        if cut == "part":
            y += .010 * ramp(1.68, 1.79, y); x += .007 * ramp(1.64, 1.77, y)
        if cut == "neat":
            y -= .007 * ramp(1.71, 1.79, y)
    return x, y, z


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
    # An extra source face tier is useful in street closeups while gloves/shoes remain mid-level.
    whiteatri = []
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
            if not keep_outer and r != 4:
                continue
        else:
            r, panel = role, part
        fs = []
        for k in f:
            names = [joints[j] for j in bones[k]]
            si, sw = packed_weights(names, wt[k])
            po, no = curl_fingers(pos[k], norm[k], names, wt[k])
            fs.append((morph(po, panel, fit), no, atlas_uv(tile, uv[k]), r, si, sw))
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
    _, style, _, _, shoulder, hip, _ = fit
    sides = 22 if not far else 14
    tile = "striped" if style == "stripe" else "fabric"
    iscard = style == "cardigan"
    profile = [
        (.936 if not iscard else .91, .152,.127,-.012),
        (.945 if not iscard else .923,.158,.131,-.012),
        (1.024,.151,.132,-.010),(1.142,.154,.143,-.010),
        (1.264,.176,.147,-.018),(1.344,.191,.139,-.024),
        (1.392,.186,.128,-.025),(1.429,.179,.114,-.026),
        (1.452,.160,.097,-.025),(1.470,.127,.080,-.024),
        (1.479,.078,.069,-.022),(1.486,.069,.063,-.021),
    ]
    rings = []
    for y,w,d,z in profile:
        ring = []
        for i in range(sides):
            t = i * math.tau / sides
            hx, hz = math.sin(t), math.cos(t)
            chest = ramp(1.13,1.27,y) * (1.-ramp(1.32,1.42,y))
            yy = y + (.027 * (1. - hz) * .5 if y > 1.452 else 0.)
            xx = hx*w*(shoulder if y > 1.21 else hip)
            zz = z + hz*d + (.012 if fit[2] else 0.) * chest * max(0.,hz)
            ring.append((xx, yy-.0036, zz))
        rings.append(ring)
    out = strip(rings, sides, tile, 3, lambda p,j:torso_weights(p), True, False)
    arm_sides = 18 if not far else 12
    # The sleeves end just past the source's wrist cuff. The packed hand skin weights are
    # blended continuously from shoulder to wrist and the loops meet the existing hand mesh.
    for side in (-1,1):
        arms=[]
        for cx,y,rz,rx,cz in [
            (.216,.891,.044,.036,-.019),(.216,.910,.044,.038,-.019),
            (.218,.95,.052,.045,-.022),(.217,1.05,.060,.050,-.028),
            (.212,1.155,.066,.056,-.031),(.206,1.245,.076,.061,-.029),
            (.191,1.345,.077,.067,-.021),(.174,1.398,.071,.068,-.020),
            (.155,1.434,.060,.065,-.020),(.142,1.450,.048,.045,-.020)]:
            ring=[]
            for i in range(arm_sides):
                t=i*math.tau/arm_sides
                ring.append((side*cx*(1.+.45*(shoulder-1.)) + math.sin(t)*rx*shoulder,y-.0036,cz+math.cos(t)*rz))
            arms.append(ring)
        out += strip(arms, arm_sides, tile, 3, lambda p,j,s=side:sleeve_weights(p,s), True, False)
    if iscard:
        # Actual shallow front placket and buttons, not an image or winter coat.
        rings=[]
        for k in range(12):
            y=.985+k*.044
            z=.120 + .014*ramp(.970,1.22,y) - .065*ramp(1.31,1.472,y) + .015
            rings.append([(-.010,y,z-.002),(-.007,y,z),(.007,y,z),(.010,y,z-.002)])
        out += strip(rings, 4, "deep", 3, lambda p,j:torso_weights(p), False)
        if not far:
            for k in range(6):
                y=.999+k*.050
                z=.138 + .014 * ramp(.970,1.22,y) - .065*ramp(1.31,1.472,y)
                rings=[[(.006+math.cos(t*math.tau/8)*rad,y+math.sin(t*math.tau/8)*rad,z+off) for t in range(8)]
                   for rad,off in [(.005,0.),(.004,.004),(.0001,.005)]]
                out += strip(rings,8,"deep",6,lambda p,j:torso_weights(p),True,False)
    return out


def bob(fit, far):
    cut=fit[3]
    if cut not in ("bob","shortbob","layered"):
        return []
    sides = 23 if not far else 13
    rings=[]
    end = {"bob":1.539,"shortbob":1.576,"layered":1.484}[cut]
    for j in range(7):
        k=j/6
        ring=[]
        for i in range(sides):
            frac=i/(sides-1)
            # Open from temple to temple; dark back/sides taper toward the jaw/shoulder.
            t=(.96+frac*4.36)
            x,z=math.sin(t),math.cos(t)
            yy=1.689*(1-k) + (end + .046*max(0.,z) + .008*math.cos(t*2))*k
            rr=.88 + .20*math.sin(k*math.pi*.87)
            px=.099*rr*x
            pz=-.009 + (.107+.012*(cut=="layered"))*rr*z
            ring.append((px, yy-.0036, pz))
        rings.append(ring)
    def hair_weight(p,j):
        head=1.-.27*ramp(1.57,1.48,p[1]) if p[1] < 1.57 else 1.
        a=round(255*head)
        return (5,4,0,0),(a,255-a,0,0)
    return strip(rings,sides,"deep",2,hair_weight,False,True)


def geometry(fit, far):
    # Near uses the matching face/eyes and 615-triangle shoes, not an inexpensive billboard.
    # Far starts from the same source parts lowered independently, avoiding UV-collapsed openings.
    L="_2" if far else "_1"
    keep = fit[1] in ("denim", "overshirt", "bomber")
    tri = []
    for part in ("body","cloth","shoes","hair","eyes","brows"):
        # Existing source's lower LOD eyes/skin are safe only at long distance.
        if part == "body":
            tri.extend(gltf_part("minjun_body"+L,part,fit,keep,False))
            tri.extend(gltf_part("minjun_body"+L,part,fit,keep,True))
        else:
            key = "minjun_"+part+("_1" if part=="brows" else L)
            if part=="brows" and far: continue
            tri.extend(gltf_part(key,part,fit,keep))
    if not keep: tri.extend(new_knit(fit,far))
    tri.extend(bob(fit,far))
    cache, items, indices = {}, [], []
    for f in tri:
        for v in f:
            k = v
            if k not in cache:
                cache[k] = len(items)
                items.append(v)
            indices.append(cache[k])
    return items,indices


def save_blend(models, image, dest):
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
    for i,(fit, levels) in enumerate(models):
        for lod,(v,ix) in enumerate(levels):
            name=fit[0]+(" • close" if not lod else " • distance")
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata([to_bl(q[0]) for q in v],[],[ix[k:k+3] for k in range(0,len(ix),3)],shade_flat=False)
            mesh.update()
            mesh.materials.append(material)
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
    ap=argparse.ArgumentParser()
    ap.add_argument("--blend",type=Path)
    opt=ap.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    data=bytearray();models=[];sources=[]
    for fit in FITS:
        near,far=geometry(fit,False),geometry(fit,True)
        a=body_pack(*near,data); b=body_pack(*far,data)
        m={**a, "far":b,"name":fit[0],"style":fit[1],"fem":fit[2],"height":1.784,
           "top":"bomber","legs":"jeans","hair":"long" if fit[2] else "short",
           "skinMean":[.60,.38,.27]}
        models.append(m);sources.append((fit,(near,far)))
        print(f"{fit[0]} {fit[1]}: {a['indexCount']//3:,} / {b['indexCount']//3:,} tris")
    (OUT/"street-people.bin").write_bytes(data)
    (OUT/"street-people.json").write_text(json.dumps({"version":1,"atlas":"street-people.png","models":models},separators=(",",":"))+"\n")
    img=build_atlas(OUT/"street-people.png")
    if opt.blend: save_blend(sources,img,opt.blend)
    print(f"Street mesh bytes: {len(data):,}")


if __name__=="__main__":
    main()
