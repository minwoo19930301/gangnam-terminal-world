"""A second fitting on the existing editable Minjun and Jiwon game cast.

Load just the source meshes, preserving artist topology and all shape keys.
Coordinates inside each brush are millimetres in the game's Y-up system.
Use the regular build_cast.py pipeline to fit the jacket and derive LODs
from the edited output. No input file is overwritten by this operation.
"""

import argparse
from pathlib import Path
import sys

import bpy
import numpy as np

PARTS = ("body", "eyes", "brows", "lashes", "hair", "shoes", "cloth")


def S(a, b, x):
    w = np.clip((x - a) / (b - a), 0.0, 1.0)
    return w * w * (3.0 - 2.0 * w)


def B(x):
    return np.exp(-x * x)


def coords(data):
    p = np.empty(len(data) * 3, np.float32)
    data.foreach_get("co", p)
    return p.reshape(-1, 3)[:, [0, 2, 1]].astype(float) * [1000.0, 1000.0, -1000.0]


def write(data, p):
    co = p[:, [0, 2, 1]] * [0.001, -0.001, 0.001]
    if not np.isfinite(co).all():
        raise ValueError("Non-finite sculpt")
    data.foreach_set("co", co.astype(np.float32).ravel())


def portrait(p, female, part):
    x, y, z = p.T
    X = np.abs(x)
    side = np.sign(x)
    h = y - 1662.8
    dx, dy, dz = np.zeros_like(p).T
    # Slightly wider-set eyes. Translate the lids, roots of lashes and
    # brows with the actual globes, keeping the moving lid margin intact.
    shift = 1.04 if female else 1.35
    if part == "eyes":
        dx += side * shift
        # Retain the original cornea radius. Adjust only the surrounding lids.
        return p + np.stack((dx, dy, dz), axis=-1)
    front = S(20.0, 66.0, z)
    orbit = S(5.0, 15.0, X) * S(62.0, 48.0, X) * S(44.0, 19.0, abs(h)) * front
    eye = orbit * B((X - 30.0) / 19.0)
    dx += shift * side * orbit
    dy += orbit * (0.021 if female else 0.038) * (X - 29.0)
    dy += eye * (h - 0.38) * (-0.058 if female else 0.064) * B(h / 14.0)
    if part == "brows":
        dy += (0.14 if female else 0.23) + 0.61 * B((X - 40.0) / 11.0)
        dy += 0.18 * (h - (19.0 if female else 17.0))
        dz += 0.44
    if part == "body":
        # Sculpt the cheekbone, jaw and mental plane independently.
        jaw = B((h + 70.0) / 38.0) * S(12.0, 52.0, X) * S(-91.0, -42.0, z)
        cheek = B((h + 33.0) / 23.0) * B((X - 39.0) / 21.0) * front
        chin = B((h + 101.0) / 23.0) * B(X / 34.0) * front
        sidewall = B((h + 58.0) / 39.0) * S(31.0, 67.0, X)
        temple = B((h - 6.0) / 29.0) * S(43.0, 71.0, X)
        dx += side * (
            (2.3 if female else 4.25) * jaw
            + (0.93 if female else 1.55) * sidewall
            + 0.26 * cheek
            + (0.05 if female else 1.1) * temple
        )
        dy += chin * (1.6 if female else -0.52) + 0.76 * cheek
        dz += chin * (1.02 if female else 1.93) + cheek * (1.0 if female else 1.37)
        dz += front * (1.05 if female else 1.91) * B((X - 42.0) / 16.0) * B((h + 72.0) / 23.0)
        # Nose wings, alar crease and columella. Leave the inner eye
        # margins in contact with the globes on both blink frames.
        alar = B((X - 12.6) / 7.6) * B((h + 42.0) / 7.7) * front
        bridge = B(X / 8.8) * B((h + 30.0) / 19.0) * front
        tip = B(X / 9.0) * B((h + 37.0) / 7.4) * front
        dx -= side * alar * (0.65 if female else 1.42)
        dz += bridge * (-0.6 if female else 1.8) + tip * (-1.2 if female else 1.4)
        dy += tip * (1.4 if female else -0.5) + 0.8 * alar
        # Preserve the philtrum and form a natural upturn at the oral
        # commissure. Subtle asymmetry avoids a mechanically mirrored smile.
        radius = 24.0 if female else 23.0
        mouth = y - (1596.7 if female else 1595.5)
        lip = front * B(mouth / 8.7) * B((X / radius) ** 4)
        corner = front * B((X - radius) / 8.7) * B(mouth / 9.6)
        dx += side * (0.94 if female else 1.1) * corner
        dy += corner * ((1.09 if female else 1.08) + 0.23 * side) + (0.22 if female else -0.30) * lip
        dz += lip * (0.62 if female else 1.02) - 0.61 * corner
        dz += 0.52 * B(mouth / 5.0) * B((X - 7.2) / 4.2) * front
        # Neck musculature and transition to the clavicles.
        throat = S(-84.0, -126.0, h) * S(-186.0, -146.0, h) * S(80.0, 59.0, X)
        dx += x * throat * (0.026 if female else 0.048)
        # A smooth flare under the sternocleidomastoid muscle where it
        # meets the manubrium. Clavicular ridges recede towards the back.
        flare = B((y - 1505.0) / 26.0) * S(11.0, 56.0, X) * S(101.0, 67.0, X)
        dx += side * flare * (3.75 if female else 5.6)
        dy += flare * (3.13 if female else 4.52)
        notch = B((y - 1471.0 - 0.13 * X) / 10.0) * S(15.0, 50.0, z)
        dz += notch * (2.72 * B((X - 64.0) / 44.0) - 1.6 * B(X / 15.0))
        dz += throat * (1.3 if female else 2.9) * B(X / 19.0) * S(-10.0, 35.0, z)
        # Ear rims rest a little closer to the head.
        ear = S(66.0, 79.0, X) * B((h + 17.0) / 35.0) * B((z + 14.0) / 26.0)
        dz -= ear * 2.8
    return p + np.stack((dx, dy, dz), axis=-1)


def groom(p, female):
    x, y, z = p.T
    X = np.abs(x)
    h = y - 1663.0
    side = np.sign(x)
    dx, dy, dz = np.zeros_like(p).T
    crown = S(-8.0, 111.0, h)
    front = S(34.0, 78.0, z) * S(-18.0, 21.0, h) * S(110.0, 54.0, h)
    dx += crown * (-5.6 if female else 6.3)
    dy += crown * (2.5 if female else 6.4)
    dy += 3.4 * crown * np.sin(0.078 * x + 0.037 * z)
    dz += 2.7 * crown * np.cos(0.052 * x - 0.026 * z)
    if female:
        # Open the side part, sweep the two front locks in opposite arcs
        # and taper the longer curtain behind the collar.
        shoulder = S(1688.0, 1494.0, y)
        fall = S(1595.0, 1260.0, y)
        face = S(-27.0, 41.0, z)
        wave = np.sin((y - 1439.0) * 0.039 + side * 0.86 + 0.022 * x + 0.014 * z)
        dx += side * shoulder * (8.6 * wave + 4.3 * face - 7.5 * fall)
        dy += shoulder * face * (13.0 * side + 10.2 * np.sin(0.054 * x) + 3.5 * wave) * fall
        dz += shoulder * (5.8 * np.cos(0.032 * y + 0.019 * x) + face * (6.4 + 2.8 * wave) - 1.5)
        dx += front * (5.3 * np.sin(0.06 * x) - 6.3)
        dy -= front * (16.2 * B((x + 41.0) / 27.0) + 6.2 * B((x - 42.0) / 18.0))
        dz += front * 7.2
    else:
        # Voluminous two-block cut, temple taper, exposed part and a
        # textured sweep. The low edge curls away from the forehead.
        edge = S(80.0, 22.0, h)
        lock = B((x + 14.0) / 33.0) + 0.66 * B((x - 48.0) / 14.0)
        temple = S(36.0, 69.0, X) * S(-30.0, 10.0, h) * S(90.0, 52.0, h)
        side_wave = 2.65 * np.sin(0.141 * x + 0.032 * y + 0.011 * z)
        dx += side * temple * 1.1 + front * (0.6 + 8.0 * edge + 3.9 * np.sin(0.075 * x + 0.051 * y))
        dy += front * (8.6 * B((x - 24.0) / 13.0) - (9.5 + 9.4 * edge) * lock + side_wave * 1.68)
        dy -= temple * 3.0
        dz += front * (11.4 + 3.6 * np.cos(0.092 * x) + edge * 4.0)
        dz -= crown * 3.7
    return p + np.stack((dx, dy, dz), axis=-1)


def body(p, female, part):
    x, y, z = p.T
    X = np.abs(x)
    side = np.sign(x)
    dx, dy, dz = np.zeros_like(p).T
    # One common displacement field over skin and cloth keeps the
    # shoulder seam welded while shifting the underlying deltoid.
    broad = B((y - 1404.0) / 91.0) * S(86.0, 204.0, X)
    arm = S(155.0, 196.0, X) * S(1460.0, 1371.0, y)
    dx += side * broad * (2.2 if female else 7.4)
    dy += broad * (5.8 if female else 6.3)
    bicep = arm * B((y - 1294.0) / 73.0)
    elbow = arm * B((y - 1154.0) / 56.0)
    fore = arm * B((y - 1096.0) / 59.0)
    centre = 213.0 + (1154.0 - y) * 0.057
    dx += side * (X - centre) * (0.086 * bicep - 0.058 * elbow + 0.056 * fore)
    dz += bicep * (2.2 if female else 5.95) * S(-40.0, 17.0, z)
    dz += fore * 3.4 * S(-47.0, 17.0, z) - 2.2 * elbow
    torso = S(203.0, 131.0, X) * S(1480.0, 1422.0, y) * S(945.0, 1097.0, y)
    waist = B((y - 1115.0) / 106.0) * torso
    chest = B((y - 1338.0) / 88.0) * torso
    dx += side * (chest * 2.2 - waist * (1.4 if female else 3.6)) * S(0.0, 88.0, X)
    dz += S(0.0, 74.0, z) * chest * (1.3 if female else 3.55)
    dy += 2.5 * B((X - 62.0) / 37.0) * B((y - 1458.0) / 18.0) * S(5.0, 40.0, z)
    if part == "body":
        # Relax the pull of the thumb, narrow the wrist and softly cup
        # the palm. Preserve the joint pivots and finger weighting.
        grip = S(164.0, 200.0, X) * S(943.0, 839.0, y)
        wrist = B((y - 909.0) / 44.0) * S(167.0, 197.0, X)
        dx -= 0.064 * side * (X - 227.0) * wrist
        dz -= 0.038 * wrist * (z + 3.0)
        tip = grip * S(807.0, 699.0, y)
        thumb = grip * S(39.0, 80.0, z)
        dx -= side * (6.4 * tip + 3.1 * thumb)
        dy += 5.8 * tip - 1.5 * thumb
        dz -= thumb * 9.5 + 2.5 * tip
        dz += grip * 2.35 * B((y - 840.0) / 31.0) * B((X - 220.0) / 21.0)
        wrist_to_knuckle = S(877.0, 818.0, y) * S(771.0, 809.0, y)
        dorsal = S(226.0, 239.0, X) * grip
        # Follow the four metacarpals instead of ending the entire palm
        # on a straight line. Sit the roots of the fingers in the web.
        dx -= side * dorsal * B((y - 793.0) / 14.0) * 2.4
        for i, (base, spread, length) in enumerate(
            ((31.0, 0.122, 85.0), (10.5, 0.017, 93.0), (-9.5, -0.07, 87.0), (-28.0, -0.174, 68.0))
        ):
            offset = z - (base + spread * (790.0 - y))
            line = B(offset / 6.3)
            joint = B((y - 803.0 - i) / 9.0)
            tendon = B((z - base * 0.80) / 4.2)
            dx += side * dorsal * (2.2 * line * joint + 1.18 * tendon * wrist_to_knuckle)
            dy += grip * B((y - 788.0) / 12.0) * (1.4 - 2.3 * line)
            # The pads broaden near the first knuckle and taper toward
            # each fingernail. Keep the ring seated on the third finger.
            phalanx = S(804.0, 788.0, y) * S(793.0 - length, 819.0 - length, y)
            trunk = B((offset / 11.3) ** 4) * phalanx * grip
            dz += trunk * offset * (0.123 if i != 2 else 0.081)
            dx += side * trunk * (X - 228.0) * 0.082
        dz -= grip * 0.065 * z * S(806.0, 744.0, y) * S(43.0, 34.0, z)
    else:
        # Darts and slight compression where the cotton meets the denim.
        hem = B((y - 988.0) / 61.0) * S(185.0, 146.0, X)
        ripple = 2.7 * np.sin(0.112 * y + 0.037 * x) * hem
        dz += ripple * np.sign(z)
        dx += 0.75 * side * ripple
        seam = S(1250.0, 1370.0, y) * S(1492.0, 1438.0, y) * S(72.0, 109.0, z)
        dy += seam * B((X / 95.0) ** 2) * (16.0 if female else 22.0)
        # Ease at the knee and a deliberate break over the shoe.
        leg = S(907.0, 740.0, y)
        centre = 100.0 - 14.0 * S(250.0, 800.0, y)
        fold = B((y - 157.0) / 60.0) * (1.2 + 2.8 * np.sin(0.074 * y + 0.038 * z + 0.03 * x))
        dx += side * leg * (X - centre) * (0.049 + 0.06 * B((y - 279.0) / 155.0))
        dx += leg * side * fold * (X - centre) / 46.0
        dz += leg * (z + 0.009) * (0.038 + 0.045 * B((y - 224.0) / 113.0))
        dy += leg * fold + 0.005 * (x - 105.0 * side) * S(245.0, 140.0, y)
        # Smooth the thigh break and round out the rear yoke between
        # the seat pocket welt and the lower thigh.
        dz -= 6.2 * B((y - 762.0) / 23.0) * S(65.0, 109.0, z)
        dz -= 5.7 * B((y - 833.0) / 26.0) * S(-64.0, -117.0, z)
        dz += 3.2 * B((y - 873.0) / 10.0) * S(-67.0, -124.0, z)
    return p + np.stack((dx, dy, dz), axis=-1)


def footwear(p, female):
    x, y, z = p.T
    side = np.sign(x)
    X = np.abs(x)
    centre = 102.0 + 0.042 * z
    toe = S(34.0, 183.0, z)
    heel = S(-15.0, -77.0, z)
    # A rounder toe box and a rolled outsole. Keep the tread under the
    # heel and ball flat at the game foot contact plane.
    x = x + side * (X - centre) * (0.074 * toe - 0.026 * heel)
    y = y + 6.4 * S(143.0, 186.0, z) + 2.1 * heel * S(8.0, 42.0, y)
    z = z + toe * (3.8 if female else 6.4) - 2.4 * heel
    return np.stack((x, y, z), axis=-1)


def sculpt(source, dest, female):
    meshes = []
    with bpy.data.libraries.load(str(source)) as (_, data):
        data.meshes = ["minjun_" + name for name in PARTS]
    for part, mesh in zip(PARTS, data.meshes, strict=True):
        if mesh is None or mesh.get("terminal_edition") or mesh.get("base_groom_vertices"):
            raise ValueError("Select an unmodified cast sculpt for " + part)
        src = coords(mesh.vertices)
        if part in ("body", "eyes", "brows", "lashes"):
            out = portrait(src, female, part)
            if part == "body":
                out = body(out, female, part)
        elif part == "hair":
            out = groom(src, female)
        elif part == "cloth":
            out = body(src, female, part)
        else:
            out = footwear(src, female)
        if mesh.shape_keys:
            basis = mesh.shape_keys.key_blocks["Basis"].data
            blink = mesh.shape_keys.key_blocks["blink"].data
            posed = coords(blink)
            # Reapply vertical lid curvature on the closed pose. The
            # lateral motion is unchanged by a blink.
            folded = out + posed - src
            delta = portrait(posed, female, part) - portrait(src, female, part)
            folded[:, 1] = out[:, 1] + delta[:, 1]
            write(basis, out)
            write(blink, folded)
        write(mesh.vertices, out)
        mesh.update()
        mesh["terminal_edition"] = 1
        meshes.append(mesh)
    dest.parent.mkdir(exist_ok=True, parents=True)
    bpy.data.libraries.write(str(dest), set(meshes), fake_user=True, compress=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("out", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    if args.source.resolve() == args.out.resolve():
        raise ValueError("Use a distinct directory for the output sculpts.")
    for name in ("minjun", "jiwon"):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sculpt(args.source / (name + ".blend"), args.out / (name + ".blend"), name == "jiwon")
