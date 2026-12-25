"""Build one player style in Blender. Run python3 tools/build_cast.py to fit
the VALID heads first and publish all playable styles together."""

import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def arg(k, d=None):
    return ARGS[ARGS.index("--" + k) + 1] if "--" + k in ARGS else d


STAGE = arg("stage", "build")
if STAGE not in ("face", "build", "mesh", "tex"):
    raise ValueError("Unknown stage " + STAGE)
OUT = os.path.abspath(arg("out", "."))
KEY = arg("key", "minjun")
os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hero_tailoring import material_maps, outfit
from minjun_hair import style_hair
from minjun_limbs import hands, shoes
from minjun_rig import B2G, G2B, game_bones
from minjun_sculpt import Part, head, skin_map
from minjun_starter import BASIC, FEMALE


def save_px(a, path, fmt="JPEG", quality=88):
    h, w = a.shape[:2]
    im = bpy.data.images.new(os.path.basename(path), w, h, alpha=fmt == "PNG")
    im.pixels = np.clip(a, 0, 1).ravel()
    im.filepath_raw = path
    im.file_format = fmt
    im.save(filepath=path, quality=quality)  # (no view transform: the pixels are written as they are)
    bpy.data.images.remove(im)
    return path


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def make_textures(d):
    from minjun_hair import hair_map
    from minjun_limbs import shoe_maps

    rng = np.random.default_rng(525)
    tex = {}

    def save(key, name, a, alpha=False):
        path = os.path.join(d, KEY + "_" + name + (".png" if alpha else ".jpg"))
        tex[key] = save_px(a, path, "PNG" if alpha else "JPEG", quality=94)

    def rgba(value):
        pixels = np.ones((*value.shape[:2], 4), np.float32)
        pixels[..., :3] = value
        return pixels

    # Reserve the lower strip for the arms, chest, hands and nails.
    v, u = np.mgrid[:1024, :1024] / 1024
    pore = rng.normal(0, 1, u.shape).astype("f")
    noise = pore * 0.008
    for n in [8, 32, 128]:
        # Smooth, non-directional colour variation at three frequencies.
        b = rng.normal(0, 1, (n, n))
        x, y = u * n, v * n
        i, j = x.astype(int), y.astype(int)
        a, bx = smooth(0, 1, x - i), smooth(0, 1, y - j)
        noise += 0.004 * (
            (1 - a) * ((1 - bx) * b[j, i] + bx * b[(j + 1) % n, i])
            + a * ((1 - bx) * b[j, (i + 1) % n] + bx * b[(j + 1) % n, (i + 1) % n])
        )
    color = rgba(np.array([0.866, 0.695, 0.591]) + noise[..., None])
    color[(u < 0.18) & (v < 0.18), :3] = (0.88, 0.687, 0.628)
    skin_map(color)
    save("body_albedo", "skin", color)
    dy, dx = np.gradient(pore)
    save(
        "body_normal",
        "skin_normal",
        rgba(np.stack([0.5 + 0.045 * dx, 0.5 + 0.045 * dy, np.full_like(dx, 0.995)], axis=2)),
    )
    save(
        "body_rough",
        "skin_orm",
        rgba(np.stack([0.99 - 0.03 * np.abs(noise), 0.585 + noise * 2, 0.06 + 0.04 * noise], axis=2))[
            ::2, ::2
        ],
    )
    save("hair", "hair", hair_map(), True)
    for role in ["brows", "lashes"]:
        y, x = np.mgrid[:96, :384]
        x, y = x / 384.0, y / 96.0
        a = np.zeros_like(x)
        brow = role == "brows"
        for i in range(790 if brow else 98):
            start = rng.uniform(-0.08, 1)
            span = rng.uniform(0.043, 0.121) if brow else rng.uniform(0.005, 0.02)
            low = rng.uniform(0.08, 0.65) if brow else 0.0
            high = min(0.995, low + rng.uniform(0.11, 0.42)) if brow else rng.uniform(0.42, 1)
            t = (y - low) / (high - low)
            strand = start + span * (t * (0.27 + 2.8 * max(start, 0.02)) + 0.26 * t * t)
            a = np.maximum(
                a,
                smooth(0, 0.22, t)
                * smooth(1, 0.45, t)
                * np.exp(-(((x - strand) / (0.0023 if brow else 0.003)) ** 2)),
            )
        fibers = rgba((0.85 + 0.15 * a[..., None]) * np.array([0.117, 0.095, 0.087]))
        fibers[..., 3] = np.maximum(
            a, (0.94 if brow else 0.78) * np.exp(-(((y - (0.47 if brow else 0.20)) / 0.259) ** 2))
        )
        if brow:
            fibers[..., 3] *= (
                smooth(0.0, 0.133, x) * smooth(1, 0.86, x) * smooth(0.02, 0.19, y) * smooth(0.98, 0.82, y)
            )
        save(role, role, fibers, True)

    y, x = (np.mgrid[:256, :256] + 0.5) / 256 - 0.5
    angle = np.arctan2(y, x)
    r = np.hypot(x, y) * 40
    rays = (
        0.095 * np.sin(39 * angle + r)
        + 0.087 * np.sin(68 * angle - 0.6 * r)
        + 0.165 * np.cos(113 * angle + r * 0.52)
    )
    pigment = (1 + rays) * smooth(2.1, 2.55, r) * (0.19 + 0.81 * smooth(5.74, 4.55, r))
    iris = np.array([0.042, 0.034, 0.032]) + pigment[..., None] * [0.243, 0.135, 0.070]
    save("eye", "eye", rgba(iris + smooth(5.57, 5.92, r)[..., None] * (np.array([0.80, 0.751, 0.69]) - iris)))
    for prefix, roles, maps in [
        ("cloth", ["albedo", "normal", "orm"], material_maps()),
        ("shoes", ["albedo", "orm"], shoe_maps()),
    ]:
        for role, pixels in zip(roles, maps):
            key = prefix + "_" + role
            save(key, key, pixels)
    return tex


def preview_material(obj, T, img_key, alpha=False, rough=0.6):
    mat = bpy.data.materials.new(obj.name + "_pv")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = bpy.data.images.load(T[img_key], check_existing=True)
    nt.links.new(tx.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = rough
    if img_key in ("body_albedo", "cloth_albedo"):
        vc = nt.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Col"
        mix = nt.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs[0].default_value = 1
        nt.links.new(tx.outputs["Color"], mix.inputs[1])
        nt.links.new(vc.outputs["Color"], mix.inputs[2])
        nt.links.new(mix.outputs[0], bsdf.inputs["Base Color"])
    if alpha:
        nt.links.new(tx.outputs["Alpha"], bsdf.inputs["Alpha"])
        try:
            mat.surface_render_method = "DITHERED"
        except (AttributeError, TypeError):
            mat.blend_method = "HASHED"
    if img_key.endswith("_albedo"):
        prefix = img_key.split("_")[0]

        def data_map(name):
            node = nt.nodes.new("ShaderNodeTexImage")
            node.image = bpy.data.images.load(T[name], check_existing=True)
            node.image.colorspace_settings.name = "Non-Color"
            return node.outputs["Color"]

        if prefix + "_normal" in T:
            normal = nt.nodes.new("ShaderNodeNormalMap")
            nt.links.new(data_map(prefix + "_normal"), normal.inputs["Color"])
            normal.inputs["Strength"].default_value = 0.54 if prefix == "cloth" else 0.52
            nt.links.new(normal.outputs[0], bsdf.inputs["Normal"])
        orm = prefix + ("_rough" if prefix == "body" else "_orm")
        if orm in T:
            split = nt.nodes.new("ShaderNodeSeparateColor")
            nt.links.new(data_map(orm), split.inputs[0])
            nt.links.new(split.outputs[1], bsdf.inputs["Roughness"])
            if prefix != "body":
                nt.links.new(split.outputs[2], bsdf.inputs["Metallic"])
    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---- preview renders --------------------------------------------------------------------------------------------------
def look_at(cam, target):
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def render_previews(bm, parts, prefix):
    sc = bpy.context.scene
    try:
        sc.render.engine = "BLENDER_EEVEE"
    except (AttributeError, TypeError):
        sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.render.resolution_x, sc.render.resolution_y = 640, 800
    sc.view_settings.view_transform = (
        "AgX"
        if "AgX" in [i.identifier for i in sc.view_settings.bl_rna.properties["view_transform"].enum_items]
        else "Filmic"
    )
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.6, 0.68, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
    for name, rot, e in (
        ("key", (math.radians(55), 0, math.radians(-35)), 3.2),
        ("fill", (math.radians(70), 0, math.radians(140)), 1.0),
    ):
        L = bpy.data.lights.new(name, "SUN")
        L.energy = e
        o = bpy.data.objects.new(name, L)
        sc.collection.objects.link(o)
        o.rotation_euler = rot
    # the eyes' centre height from the eye mesh
    dg = bpy.context.evaluated_depsgraph_get()
    me = parts["eyes"].evaluated_get(dg).to_mesh()
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3) @ np.array(parts["eyes"].matrix_world)[:3, :3].T + np.array(
        parts["eyes"].matrix_world.translation
    )
    eye = co.mean(0)
    parts["eyes"].evaluated_get(dg).to_mesh_clear()
    camd = bpy.data.cameras.new("c")
    cam = bpy.data.objects.new("c", camd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    camd.lens = 85
    views = {
        "front": (0, -0.75, 0.0),
        "three_quarter": (0.5, -0.58, 0.0),
        "profile": (0.75, 0.0, 0.0),
        "body": None,
    }
    out = []
    for name, off in views.items():
        if off is None:
            cam.location = (0.6, -4.2, 1.0)
            camd.lens = 50
            look_at(cam, (0, 0, 0.9))
        else:
            camd.lens = 85
            cam.location = (eye[0] + off[0], eye[1] + off[1], eye[2] + 0.02)
            look_at(cam, (eye[0], eye[1], eye[2] - 0.03))
        sc.render.filepath = os.path.join(OUT, f"{prefix}_{name}.png")
        bpy.ops.render.render(write_still=True)
        out.append(sc.render.filepath)
    print("RENDERED", out)


# ---- the game's skeleton (js/character/rig.js and fingers.js, the same numbers) ----------------------------------------
def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def decimate(ob, ratio):
    bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new("dec", "DECIMATE")
    m.ratio = ratio
    m.use_collapse_triangulate = True
    with bpy.context.temp_override(object=ob, active_object=ob):
        bpy.ops.object.modifier_apply(modifier=m.name)


LOD_RATIO = {  # part: (level 1, level 2) of the full mesh's triangles; None leaves the part out of that level
    "body": (0.155, 0.065),
    "cloth": (0.28, 0.13),
    "shoes": (0.20, 0.065),
    "hair": (0.295, 0.108),
    "eyes": (0.24, 0.10),
    "brows": (1.0, None),
    "lashes": (None, None),
}


def visibility(me, radius, min_height=0.0):
    # Cosine-weighted visibility at the fitted surface, in the rest pose.
    from mathutils.bvhtree import BVHTree

    surface = BVHTree.FromPolygons(
        [v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons]
    )
    samples = []
    for i in range(48):
        radial = (i + 0.5) / 48
        angle = math.pi * (3 - math.sqrt(5)) * i
        samples.append(
            Vector(
                (
                    math.sqrt(radial) * math.cos(angle),
                    math.sqrt(radial) * math.sin(angle),
                    math.sqrt(1 - radial),
                )
            )
        )
    light = np.ones(len(me.vertices), np.float32)
    for v in me.vertices:
        if v.co.z < min_height:
            continue
        direction = v.normal.to_track_quat("Z", "Y")
        start = v.co + 0.001 * v.normal
        shade = 0
        for ray in samples:
            distance = surface.ray_cast(start, direction @ ray, radius)[3]
            if distance is not None:
                shade += 1 - distance / radius
        light[v.index] -= 0.76 * shade / len(samples)
    return light


def fabric_light(me):
    ao = visibility(me, 0.085)
    colors = me.color_attributes.new("Col", "BYTE_COLOR", "POINT")
    for v in me.vertices:
        value = 0.12 + 0.88 * ao[v.index]
        colors.data[v.index].color = (value, value, value, 1.0)


def apply_sculpt(path, objs, closed, head_count, scalp_end, denim_count):
    """Transfer edits before calculating visibility and simplifying the mesh.

    The editable Blender models are the sleeveless variants. A jacket has a
    separate collar, covered arms, and the same head, hands and trousers.
    """
    with bpy.data.libraries.load(path) as (_, data):
        data.meshes = [obj.data.name for obj in objs.values()]
    meshes = dict(zip(objs, data.meshes, strict=True))
    for name, mesh in meshes.items():
        if mesh is None:
            raise ValueError(f"{path}: missing {KEY}_{name}")

    def vertices(mesh):
        return np.array([v.co for v in mesh.vertices], np.float32)

    # The common hand topology ends at the wrist. Use the unedited
    # weights to match that boundary even after sculpting the wrist higher.
    def hand_mask(mesh):
        weighted = np.array([any(g.group in hand_groups for g in v.groups) for v in mesh.vertices])
        # Include the adjacent wrist ring weighted entirely to the forearm.
        mask = weighted.copy()
        for edge in mesh.edges:
            i, j = edge.vertices
            if weighted[i] or weighted[j]:
                mask[i] = mask[j] = True
        return mask

    if not BASIC:
        hand_groups = {
            g.index for g in objs["body"].vertex_groups
            if g.name.startswith(("hand", "fL", "fR", "tL", "tR"))
        }
        sleeve = hand_mask(objs["body"].data)
        bare = hand_mask(meshes["body"])

    def transfer(part, target, source):
        extra = {"hair": "base_groom_vertices", "shoes": "base_trainer_vertices"}
        if part in extra and len(source) == objs[part].data.get(extra[part]):
            # Earlier editing files predate the extra strands and lace ends.
            # Keep their sculpted base and append the new details only once.
            target[:len(source)] = source
        elif BASIC or part not in ("body", "cloth"):
            if source.shape != target.shape:
                raise ValueError(f"{path}: incompatible {part} topology")
            target[:] = source
        elif part == "body":
            target[:head_count] = source[:head_count]
            target[sleeve] = source[bare]
        else:
            target[-denim_count:] = source[-denim_count:]

    # The jacket hair pattern has extra clearance over its lapels. Keep the
    # edited strands and add only the displacement introduced by the coat.
    if not BASIC and FEMALE:
        hair = objs["hair"]
        base = hair.copy()
        base.data = hair.data.copy()
        style_hair(base, scalp_end, basic=True)
        drape = vertices(hair.data) - vertices(base.data)
        bpy.data.objects.remove(base, do_unlink=True)

    for part, obj in objs.items():
        source = meshes[part]
        target = vertices(obj.data)
        edited = vertices(source)
        if part == "eyes":
            iris_scale = np.ptp(edited[:, 2]) / np.ptp(target[:, 2])
        if part == "hair" and not BASIC and FEMALE:
            edited += drape[:len(edited)]
        if part in closed:
            key = source.shape_keys.key_blocks["blink"]
            shut = np.array([v.co for v in key.data], np.float32)
            transfer(part, closed[part], shut)
        transfer(part, target, edited)
        obj.data.vertices.foreach_set("co", target.ravel())
        obj.data.update()
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    return float(iris_scale)


def build():
    # a clean scene with the game's skeleton
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    arm = bpy.data.armatures.new("rig")
    ro = bpy.data.objects.new("rig", arm)
    bpy.context.scene.collection.objects.link(ro)
    bpy.context.view_layer.objects.active = ro
    bpy.ops.object.mode_set(mode="EDIT")
    eb = {}
    for name, parent, x, y, z in game_bones():
        b = arm.edit_bones.new(name)
        b.head = G2B((x, y, z))
        b.tail = b.head + Vector((0, 0, 0.03))
        eb[name] = b
        if parent:
            b.parent = eb[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    objs = {}
    names = [b[0] for b in game_bones()]
    for name in ("body", "eyes", "brows", "lashes", "hair", "shoes"):
        key = KEY + "_" + name
        obj = bpy.data.objects.new(key, bpy.data.meshes.new(key))
        bpy.context.scene.collection.objects.link(obj)
        for bone in names:
            obj.vertex_groups.new(name=bone)
        objs[name] = obj
    objs["cloth"], denim_count = outfit(KEY, names)
    skin, lashes, brows, globes = Part(), Part(), Part(), Part()
    head(skin, lashes, brows, globes)
    closed = {"body": skin.write(objs["body"]), "lashes": lashes.write(objs["lashes"])}
    brows.write(objs["brows"])
    globes.write(objs["eyes"])
    hands(objs["body"])
    shoes(objs["shoes"])
    style_hair(objs["hair"], skin.scalp_end)
    me = objs["body"].data
    xyz = np.array([v.co for v in me.vertices], np.float32)
    assert np.allclose(xyz[: len(skin.p)], skin.p)
    xyz[: len(skin.p)] = closed["body"]
    closed["body"] = xyz
    iris_scale = 1.0
    if arg("sculpt"):
        iris_scale = apply_sculpt(arg("sculpt"), objs, closed, skin.portrait_end, skin.scalp_end, denim_count)
    for ob in objs.values():
        for f in ob.data.polygons:
            f.use_smooth = True
    for key in ("body", "lashes", "brows", "hair"):
        mesh = objs[key].data
        col = mesh.color_attributes.new("Col", "BYTE_COLOR", "POINT")
        colors = np.ones((len(mesh.vertices), 4), np.float32)
        if key == "body":
            colors[: len(skin.tint), :3] = skin.tint
            from minjun_starter import skin_tones

            skin_tones(me, colors)
            # Ray-cast to the undercoat and strands. Smooth the occlusion
            # over adjacent loops to avoid a hard edge at the hairline.
            from mathutils.bvhtree import BVHTree

            hair = objs["hair"].data
            canopy = BVHTree.FromPolygons(
                [v.co for v in hair.vertices], [tuple(p.vertices) for p in hair.polygons]
            )
            shadow = np.zeros(len(colors), np.float32)
            for i in range(skin.scalp_end):
                v = me.vertices[i]
                if v.co.z < 1.594:
                    continue
                hit = canopy.ray_cast(v.co - 0.001 * v.normal, v.normal, 0.036)[3]
                if hit is not None:
                    shadow[i] = 1 - hit / 0.046
            edges = np.array([e.vertices for e in me.edges])
            a, b = np.concatenate((edges, edges[:, ::-1])).T
            for _ in range(2):
                shadow = (np.bincount(a, shadow[b], minlength=len(colors)) + shadow * 2) / (
                    np.bincount(a, minlength=len(colors)) + 2
                )
            colors[:, :3] *= 1 - 0.89 * shadow[:, None]
            colors[:, :3] *= (0.18 + 0.82 * visibility(me, 0.038))[:, None]
        col.data.foreach_set("color", colors.ravel())
    fabric_light(objs["cloth"].data)
    report = {
        "source": "minjun_sculpt, minjun_hair, minjun_limbs, hero_tailoring",
        "head_vertices": len(skin.p),
    }
    report["anatomy"] = "VALID Asian_" + ("F" if FEMALE else "M") + "_1_Casual · Tiffany Do · MIT"
    if arg("sculpt"):
        report["source"] = os.path.basename(arg("sculpt"))
    return ro, objs, closed, report, iris_scale


def export(ro, objs, closed, report, tex, iris_scale):
    sc = bpy.context.scene
    # levels of detail
    lods = {0: dict(objs)}
    for li in (1, 2):
        lods[li] = {}
        for part, ob in objs.items():
            r = LOD_RATIO[part][li - 1]
            if r is None:
                continue
            c = ob.copy()
            c.data = ob.data.copy()
            c.name = f"{KEY}_{part}_{li}"
            c.data.name = c.name
            sc.collection.objects.link(c)
            if r < 1:
                decimate(c, r)
                if part == "hair":
                    # Decimation can take a long strand just past its
                    # silhouette. Preserve the groom's width at each cut.
                    xs = [v.co.x for v in ob.data.vertices]
                    reduced = [v.co.x for v in c.data.vertices]
                    width = max(xs) - min(xs)
                    span = max(reduced) - min(reduced)
                    if span > width and width > 0:
                        for vertex in c.data.vertices:
                            vertex.co.x *= width / span
            lods[li][part] = c

    # the blink on the full skin and lashes
    for part in ("body", "lashes"):
        ob = objs[part]
        ob.shape_key_add(name="Basis")
        k = ob.shape_key_add(name="blink")
        k.data.foreach_set("co", closed[part].ravel())
        # Blender can activate the newly created key. Leave both the saved
        # scene and standalone GLB viewers at the open-eyed bind pose.
        k.value = 0.0
        ob.active_shape_key_index = 0
        d = np.abs(closed[part] - np.array([v.co for v in ob.data.vertices])).max(1)
        report[f"blink_{part}_verts"] = int((d > 1e-4).sum())
    # on the skeleton
    for li, parts in lods.items():
        for ob in parts.values():
            ob.parent = ro
            m = ob.modifiers.new("rig", "ARMATURE")
            m.object = ro
    # Eye centres and effective radius for the iris in the material (+X first).
    co = np.array([v.co for v in objs["eyes"].data.vertices])
    eyes = []
    for sgn in (1, -1):
        e = co[co[:, 0] * sgn > 0]
        c = (e.min(0) + e.max(0)) / 2
        eyes.append((c, iris_scale * (0.01478 if FEMALE else 0.0132)))
    glb = os.path.join(OUT, KEY + ".glb")
    bpy.ops.object.select_all(action="DESELECT")
    ro.select_set(True)
    for parts in lods.values():
        for ob in parts.values():
            ob.select_set(True)
    bpy.context.view_layer.objects.active = ro
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(
        filepath=glb,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_materials="NONE",
        export_texcoords=True,
        export_normals=True,
        export_vertex_color="NAME",
        export_vertex_color_name="Col",
        export_all_vertex_colors=False,
        export_skins=True,
        export_influence_nb=4,
        export_morph=True,
        export_morph_normal=False,
        export_animations=False,
        export_def_bones=False,
    )
    info = {
        "lod": [
            dict({p: tris(o) for p, o in parts.items()}, total=sum(tris(o) for o in parts.values()))
            for li, parts in sorted(lods.items())
        ],
        "bytes": os.path.getsize(glb),
        "tex": {k: os.path.basename(v) for k, v in tex.items()},
        "eye_r": round((eyes[0][1] + eyes[1][1]) / 2, 5),
        "eyes": [[round(x, 5) for x in B2G(Vector(c))] for c, _ in eyes],
        "built": report,
    }
    with open(os.path.join(OUT, "hero.json"), "w") as f:
        json.dump({KEY: info}, f, indent=1)
    return info


if STAGE == "tex":
    print("TEX", make_textures(OUT))

if STAGE in ("build", "mesh", "face"):
    ro, objs, closed, report, iris_scale = build()
    if STAGE == "mesh":
        with open(os.path.join(OUT, "hero.json")) as manifest:
            tex = {k: os.path.join(OUT, v) for k, v in json.load(manifest)[KEY]["tex"].items()}
    else:
        tex = make_textures(OUT)
    info = export(ro, objs, closed, report, tex, iris_scale)
    print("INFO", json.dumps(info))
    if STAGE == "face" or arg("blend"):
        for ob in bpy.context.scene.objects:
            if ob.type == "MESH" and ob not in objs.values():
                ob.hide_render = ob.hide_viewport = True
        for part, image, rough in [
            ("body", "body_albedo", 0.55),
            ("cloth", "cloth_albedo", 0.72),
            ("eyes", "eye", 0.3),
            ("shoes", "shoes_albedo", 0.6),
            ("hair", "hair", 0.55),
            ("brows", "brows", 0.65),
            ("lashes", "lashes", 0.6),
        ]:
            preview_material(objs[part], tex, image, part in ("hair", "brows", "lashes"), rough)
        if arg("blend"):
            bpy.ops.object.select_all(action="DESELECT")
            for level in bpy.context.scene.objects:
                if level.type == "MESH" and level.hide_render:
                    source = objs[level.name.rsplit("_", 2)[-2]]
                    level.data.materials.clear()
                    level.data.materials.append(source.data.materials[0])
            for img in list(bpy.data.images):
                if img.source == "FILE" and not img.name.startswith(KEY + "_"):
                    bpy.data.images.remove(img)
            bpy.ops.outliner.orphans_purge(do_recursive=True)
            bpy.ops.file.pack_all()
            for img in bpy.data.images:
                if img.packed_file:
                    img.filepath = "//" + os.path.basename(img.filepath)
            for area in bpy.context.screen.areas:
                if area.type == "VIEW_3D":
                    space = area.spaces.active
                    space.region_3d.view_distance = 3.15
                    space.region_3d.view_location = (0, 0, 0.935)
                    space.overlay.show_overlays = False
                    # Open on the clothed, rigged character facing -Y.
                    space.region_3d.view_rotation = (0.70710678, 0.70710678, 0.0, 0.0)
                    space.region_3d.view_perspective = "ORTHO"
                    space.shading.type = "MATERIAL"
                    space.shading.use_scene_world = False
            blend = os.path.abspath(arg("blend"))
            os.makedirs(os.path.dirname(blend), exist_ok=True)
            bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
        if STAGE == "face":
            render_previews(objs["body"], objs, arg("prefix", "face"))
