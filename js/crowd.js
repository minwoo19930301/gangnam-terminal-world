// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: the pedestrians of src/characters (index.js: two levels of detail, the far one simplified by crowd.js;
// specs.js: who they are). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Instanced, GPU-skinned people: the source's pedestrians (MakeHuman CC0 meshes painted in Blender, baked by
// tools/bake_people.mjs into assets/models/people), moving with the CMU motion capture of js/character (walk, idle)
// and a seated pose, sampled into bone matrices. One draw per person model and level of detail; every instance picks
// its clip, phase, pace and look.
// Looks: each vertex has a role (skin, hair, top, legs, shoes, accent, bag, or kept as painted). The atlas keeps the
// painted skin (multiplied toward the person's skin tone) and holds a grey shade for every other role (multiplied by
// the person's colour). Top and legs come per instance (topColor, bottomColor: the place modules dress staff in them);
// skin, hair, shoes, accent and bag from a palette row per model (look), filled from js/people-look.js.
// Changes for the source: the source poses each pedestrian on the CPU and draws the far ones as baked poses in one
// batched mesh; here every pose is baked once, the GPU skins every instance, and the far level is the same skinned
// draw on the simplified mesh.
import { silhouetteBones } from './ground-shadows.js';
import { lookFor } from './people-look.js';
import { addCarry, carryType, gripAdjustment, gripNormal, apronStyle } from './people-carry.js';
import { BONES, BONE_INDEX, REST, makeRig } from './character/rig.js';
import { streetLook } from './seoul-wardrobe.js';
import { surfacePars } from './character/surface.js';

const base = new URL('../assets/models/people/', import.meta.url);
const isFile = base.protocol === 'file:';
async function read(name) {
  const at = new URL(name, base);
  if (isFile) {
    const b = await (await import('node:fs/promises')).readFile(at);
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  }
  const response = await fetch(at);
  if (!response.ok) throw new Error(name + ': HTTP ' + response.status);
  return response.arrayBuffer();
}
const decode = new TextDecoder();
// Placed visitors share the walkers' assets, even on photo routes with walking disabled.
const [manifest, motion, streetFiles] = await Promise.all([
  read('people.json'), isFile ? null : read('people-motion.bin').catch(() => null),
  Promise.all([read('street-people.json'), read('street-people.bin')]).catch(() => null),
]);
const MAN = JSON.parse(decode.decode(manifest));
let STREET = null;
if (streetFiles) {
  try {
    const data = JSON.parse(decode.decode(streetFiles[0])), byteLength = streetFiles[1].byteLength;
    const fits = g => g && g.vertexCount > 0 && g.indexCount > 0
      && ['position', 'normal','uv','role','skinIndex','skinWeight','index'].every(k => Number.isInteger(g[k]) && g[k] >= 0)
      && g.position + g.vertexCount*12 <= byteLength && g.normal + g.vertexCount*3 <= byteLength
      && g.uv + g.vertexCount*4 <= byteLength && g.role + g.vertexCount <= byteLength
      && g.skinIndex + g.vertexCount*4 <= byteLength && g.skinWeight + g.vertexCount*4 <= byteLength
      && g.index + g.indexCount*(g.index32 ? 4 : 2) <= byteLength;
    // A stale manifest can fit inside a newer, larger binary by accident.
    // Check the final byte of the last LOD as well as each shape key.
    const end = g => g.index + g.indexCount * (g.index32 ? 4 : 2);
    const complete = g => fits(g) && (data.forms == null || (data.forms === 1
      && g.form === end(g) && g.form + g.vertexCount * 3 <= byteLength));
    const last = data.models?.at(-1)?.far;
    if (data.version === 2 && last && data.models.every(m => carryType(m) && complete(m) && complete(m.far))
      && end(last) + (data.forms ? last.vertexCount * 3 : 0) === byteLength) STREET = data;
  } catch {}  // A CDN may briefly leave a mismatched asset during an update.
}
// every model shares the rig and the clips: give each the fields the walkers and visitors read
const withClips = m => ({ ...m, clips: MAN.clips, bones: MAN.bones, speed: MAN.speed });
export const crowdModels = MAN.models.map(withClips);
const fallback = ['p67', 'p6', 'p62', 'p66', 'p11'].map(n => crowdModels.findIndex(m => m.name === n));
async function streetAtlas(name = STREET?.atlas) {
  if (isFile || !STREET) return null;
  try {
    const response = await fetch(new URL(name, base));
    if (response.ok) return await createImageBitmap(await response.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  } catch {}
  return null;
}
async function paintedAtlas(m) {
  const blob = await (await fetch(new URL(m.atlas, base))).blob();
  return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}
// The driver, walkers and visitors all use the same clothing atlas and sculpted heads.
const [streetImage, occlusion] = await Promise.all([
  streetAtlas(),
  STREET ? read('street-occlusion.bin').catch(() => null) : null,
]);
// Packed in model order, near then far. A missing or stale bake leaves the old atlas usable.
const shadeOffsets = new Map();
let shadeBytes = 0;
for (const m of STREET?.models || []) for (const part of [m, m.far]) {
  shadeOffsets.set(part.position, shadeBytes);
  shadeBytes += part.vertexCount;
}
const bakedShade = occlusion?.byteLength === shadeBytes;
const hasStreet = !!STREET && (isFile || !!streetImage);
const hasForms = hasStreet && STREET.forms === 1;
export const streetModels = hasStreet ? STREET.models.map(withClips) : fallback.map(i => crowdModels[i]);
// Current visitors, drivers and walkers all use street-people.bin. The old
// meshes are only used by file-based tools and the missing-street fallback.
// Recover from a stale or missing motion extract with the original archive.
const useMotion = hasStreet && MAN.anim === 0 && motion?.byteLength === MAN.frames * MAN.bones * 12 * 4;
const [bin, atlases] = await Promise.all([
  useMotion ? motion : read('people.bin'),
  isFile || hasStreet ? [] : Promise.all(crowdModels.map(paintedAtlas)),
]);

// Seconds since load, shared by every crowd material.
export const crowdClock = { value: 0 };
export const tintNames = ['top', 'bottom'];
export const LOOKS = 256;                       // palette rows per model
// The carry and grip shader checks row % 7 >= 5. Select from those rows
// when a place explicitly requests a paper bag. This needs no additional
// vertex attributes or shader variants and preserves assigned colours.
const bagRows = Array.from({length: LOOKS}, (_, i) => i).filter(row => row % 7 >= 5);
export const FAR_LOD = 24;                      // metres to the simplified visitor mesh
const PAL = ['skin', 'hair', 'shoes', 'accent', 'bag'];

const libraries = new WeakMap();
// The source's padded jackets (top 'parka') hang forward at the waist: their front stands 2 to 4 cm further out at the
// belly (y 1.0 to 1.15 m) than at the chest, and walking past they read as a round belly. Pull that band of the
// jacket (role 3) in toward the chest line. Done on a copy at load, so the baked assets stay as tools/bake_people.mjs
// writes them.
function flattenBelly(pos, role, n) {
  const out = new Float32Array(pos);
  for (let i = 0; i < n; i++) {
    const y = out[i * 3 + 1], z = out[i * 3 + 2];
    if (role[i] !== 3 || z <= 0.12 || y < 0.9 || y > 1.26) continue;
    const t = (y - 1.06) / 0.15, k = 0.65 * Math.exp(-t * t * 2);
    out[i * 3 + 2] = 0.12 + (z - 0.12) * (1 - k);
  }
  return out;
}
function geometryOf(THREE, g, top, bytes = bin) {
  const n = g.vertexCount, view = (T, at, len) => new T(bytes, at, len), geo = new THREE.BufferGeometry();
  const pos = view(Float32Array, g.position, n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(top === 'parka' ? flattenBelly(pos, view(Uint8Array, g.role, n), n) : pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(view(Int8Array, g.normal, n * 3), 3, true));
  geo.setAttribute('uv', new THREE.BufferAttribute(view(Uint16Array, g.uv, n * 2), 2, true));
  geo.setAttribute('role', new THREE.BufferAttribute(view(Uint8Array, g.role, n), 1));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(view(Uint8Array, g.skinIndex, n * 4), 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(view(Uint8Array, g.skinWeight, n * 4), 4, true));
  geo.setIndex(new THREE.BufferAttribute(view(g.index32 ? Uint32Array : Uint16Array, g.index, g.indexCount), 1));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  // Grow the bounds to cover any pose, so culling never clips a swinging arm.
  geo.boundingSphere.radius = Math.max(geo.boundingSphere.radius, 1.1);
  return geo;
}
// The capture shifts the head about 30 cm from side to side. Soften the
// weight transfer for customers standing in queue. Interpolate around each
// joint's pivot so a shoulder turn doesn't pull the whole arm off the body.
function standingPose(THREE, frames) {
  const { start, frames: count } = MAN.clips.idle;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), identity = new THREE.Quaternion();
  const pivot = new THREE.Vector3(), rotated = new THREE.Vector3();
  for (let f = start; f < start + count; f++) {
    for (let j = 0; j < MAN.bones; j++) {
      const name = BONES[j][0], rest = REST[name], at = (f * MAN.bones + j) * 12;
      m.set(...frames.subarray(at, at + 12), 0, 0, 0, 1);
      pivot.copy(rest).applyMatrix4(m).lerp(rest, .54);
      // Leave room at the hips for the skirt and the handle in the right hand.
      if (name.startsWith('hand')) pivot.x += Math.sign(rest.x) * .024;
      if (name.startsWith('forearm')) pivot.x += Math.sign(rest.x) * .012;
      q.setFromRotationMatrix(m).slerp(identity, name === 'head' ? .34 : .58);
      m.makeRotationFromQuaternion(q).setPosition(pivot.sub(rotated.copy(rest).applyQuaternion(q)));
      frames.set(m.transpose().elements.slice(0, 12), at);
    }
  }
}
// Chain joint-local turns from the baked clavicle. Drivers reach for the
// steering wheel while seated visitors rest their hands in their lap.
function seatedPose(THREE, frames, driver) {
  const { start, frames: count } = MAN.clips.sit;
  for (let f = start; f < start + count; f++) {
    const offset = name => (f * MAN.bones + BONE_INDEX[name]) * 12;
    if (driver) {
      // The recorded seat clip looks around freely. Keep the driver's
      // gaze close to level with small turns, pivoting around the chin.
      const at = offset('head'), p = REST.head;
      const m = new THREE.Matrix4().set(...frames.subarray(at, at + 12), 0, 0, 0, 1);
      const pivot = p.clone().applyMatrix4(m);
      const q = new THREE.Quaternion().setFromRotationMatrix(m).slerp(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), .06), .82);
      m.makeRotationFromQuaternion(q).setPosition(pivot.sub(p.clone().applyQuaternion(q)));
      frames.set(m.transpose().elements.slice(0, 12), at);
    }
    for (const side of ['L', 'R']) {
      const sign = side === 'L' ? 1 : -1;
      const at = offset('clav' + side);
      const m = new THREE.Matrix4().set(...frames.subarray(at, at + 12), 0, 0, 0, 1);
      function turn(joint, x, y, z) {
        const name = joint + side, p = REST[name];
        m.multiply(new THREE.Matrix4().makeTranslation(p.x, p.y, p.z))
          .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z)))
          .multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
        frames.set(m.clone().transpose().elements.slice(0, 12), offset(name));
      }
      if (driver) {
        turn('upperarm', -.031, 0, -.04 * sign);
        turn('forearm', -1.94, .02 * sign, -.025 * sign);
        turn('hand', 0, -.1 * sign, .02 * sign);
      } else {
        turn('upperarm', -.09, 0, -.025 * sign);
        turn('forearm', STREET?.tailoring === 'terminal-1' ? -1.02 : -1.08, 0, -.315 * sign);
        turn('hand', -.30, -1.00 * sign, .02 * sign);
      }
    }
  }
}
// Six alternatives in the existing pose texture. Build once for the cast,
// not per passenger or per frame. Keep feet on their recorded walk cycle,
// so CPU floor contacts and the original shadow fit stay in phase.
const STANCES = 6;
function passengerPoses(THREE, source) {
  const { Matrix4, Quaternion, Vector3, Euler } = THREE;
  const data = new Float32Array(source.length * STANCES);
  data.set(source);
  const pose = Array.from({ length: MAN.bones }, () => new Matrix4());
  const v = new Vector3(),
    pivot = new Vector3(),
    rot = new Matrix4(),
    euler = new Euler();
  const matrix = (name) => pose[BONE_INDEX[name]];
  const upperBody = ['spine2', 'spine3', 'neck', 'head'];
  const neck = ['neck', 'head'],
    hands = {},
    legs = {};
  for (const s of ['L', 'R']) {
    hands[s] = ['upperarm' + s, 'forearm' + s, 'hand' + s];
    legs[s] = ['thigh' + s, 'shin' + s, 'foot' + s, 'toe' + s];
    upperBody.push('clav' + s, ...hands[s]);
  }
  // Compose world-space turns around the joint as it appears in this
  // particular frame, then move the rest of the chain about that pivot.
  function turn(chain, x, y, z) {
    const first = chain[0];
    pivot.copy(REST[first]).applyMatrix4(matrix(first));
    rot.makeRotationFromEuler(euler.set(x, y, z, 'YXZ'));
    v.copy(pivot).applyMatrix4(rot);
    rot.setPosition(v.subVectors(pivot, v));
    for (const name of chain) matrix(name).premultiply(rot);
  }
  function poseAt(name, start, q) {
    v.copy(REST[name]).applyQuaternion(q);
    matrix(name).makeRotationFromQuaternion(q).setPosition(v.subVectors(start, v));
  }

  // Two-bone fit to a point relative to the passenger's upper torso.
  // Elbows stay outside the ribs. The wrist can turn independently of
  // the forearm to rest on a knee, check a screen or clasp a hand.
  const shoulder = new Vector3(),
    elbow = new Vector3(),
    wrist = new Vector3();
  const axis = new Vector3(),
    initial = new Vector3(),
    to = new Vector3(),
    q = new Quaternion();
  const down = new Vector3(0, -1, 0);
  const display = new Quaternion()
    .setFromRotationMatrix(
      new Matrix4().makeBasis(new Vector3(0, 0.673, -0.74), new Vector3(0, -0.74, -0.673), new Vector3(-1, 0, 0)),
    )
    .normalize();
  const watch = new Quaternion()
    .setFromRotationMatrix(
      new Matrix4().makeBasis(new Vector3(0, 0.843, -0.538), new Vector3(1, 0, 0), new Vector3(0, -0.538, -0.843)),
    )
    .normalize();
  function reach(s, x, y, z, mode, lift = 1) {
    const side = s === 'L' ? 1 : -1;
    const [arm, lower, hand] = hands[s];
    shoulder.copy(REST[arm]).applyMatrix4(matrix(arm));
    wrist.set(x * side, y, z).applyMatrix4(matrix('spine3'));
    const a = REST[arm].distanceTo(REST[lower]),
      b = REST[lower].distanceTo(REST[hand]);
    axis.subVectors(wrist, shoulder);
    const d = THREE.MathUtils.clamp(axis.length(), 0.071, a + b - 0.001);
    axis.normalize();
    const along = (a * a - b * b + d * d) / (2 * d);
    elbow.set(0.73 * side, -1, -0.57);
    elbow.addScaledVector(axis, -axis.dot(elbow)).setLength(Math.sqrt(Math.max(0, a * a - along * along)));
    elbow.addScaledVector(axis, along).add(shoulder);
    wrist.copy(shoulder).addScaledVector(axis, d);
    initial.subVectors(REST[lower], REST[arm]).normalize();
    to.subVectors(elbow, shoulder).normalize();
    poseAt(arm, shoulder, q.setFromUnitVectors(initial, to));
    initial.subVectors(REST[hand], REST[lower]).normalize();
    to.subVectors(wrist, elbow).normalize();
    poseAt(lower, elbow, q.setFromUnitVectors(initial, to));
    if (mode === 1) q.copy(display);
    else if (mode === 4) q.identity().slerp(watch, 0.37 + 0.63 * lift);
    else {
      if (mode === 2) to.set(-side * 0.18, -0.28, 0.91);
      else if (mode === 3) to.set(-side * 0.83, -0.37, 0.13);
      else to.set(-side * 0.77, 0.18, 0.54);
      q.setFromUnitVectors(down, to.normalize());
      q.multiply(rotQuaternion.setFromAxisAngle(down, side * (mode === 2 ? 0.96 : 0.64)));
    }
    poseAt(hand, wrist, q);
  }
  const rotQuaternion = new Quaternion();
  const stride = MAN.bones * 12;
  for (let style = 1; style < STANCES; style++)
    for (let f = 0; f < MAN.frames; f++) {
      const at = f * stride;
      for (let j = 0; j < MAN.bones; j++) {
        const i = at + j * 12;
        pose[j].set(
          source[i],
          source[i + 1],
          source[i + 2],
          source[i + 3],
          source[i + 4],
          source[i + 5],
          source[i + 6],
          source[i + 7],
          source[i + 8],
          source[i + 9],
          source[i + 10],
          source[i + 11],
          0,
          0,
          0,
          1,
        );
      }
      const seated = f >= MAN.clips.sit.start,
        walking = f < MAN.clips.idle.start;
      const clip = seated ? MAN.clips.sit : walking ? MAN.clips.walk : MAN.clips.idle;
      const phase = (2 * Math.PI * (f - clip.start)) / clip.frames;
      const sway = Math.sin(phase + 0.73 * style),
        breathe = Math.cos(phase * 2 - 0.23 * style);
      const phone = style === 1,
        glance = style === 4;
      const lift = seated || walking ? 1 : THREE.MathUtils.smoothstep(Math.cos(phase + 0.23), -0.82, 0.43);
      const lookUp = phone && !walking && !seated ? THREE.MathUtils.smoothstep(sway, 0.42, 0.92) : 0;
      // Quiet sideways shifts, a lowered chin over the phone, or a raised
      // gaze towards the departure board. The recorded head turn remains.
      const lean = phone ? 0.117 : style === 5 ? 0.081 : style === 2 ? -0.045 : 0.028;
      turn(
        upperBody,
        lean + (walking ? 0.005 : 0.018) * breathe,
        (walking ? 0.018 : 0.068) * sway,
        (walking ? 0.009 : 0.034) * sway,
      );
      const pitch = phone
        ? 0.528 - 0.45 * lookUp
        : style === 2
          ? -0.129
          : glance
            ? 0.103 + 0.398 * lift
            : style === 5
              ? 0.092
              : -0.036;
      const yaw = phone ? 0.209 - 0.34 * lookUp : style === 2 ? 0.36 : style === 3 ? -0.24 : glance ? 0.147 : -0.15;
      turn(
        neck,
        pitch + (walking ? 0.024 : 0.061) * breathe,
        (walking && !phone ? 0.28 : 1) * yaw + (phone ? 0.01 : 0.13) * sway,
        0.048 * sway,
      );
      if (seated) {
        // Keep the thigh at cushion height. Yaw one knee and one lower
        // leg to vary the stance without floating the shoe over the floor.
        for (const s of ['L', 'R']) {
          const sign = s === 'L' ? 1 : -1;
          const open = style === 2 ? 0.096 : style === 3 ? -0.119 : style === 5 ? 0.039 : -0.063;
          turn(legs[s], 0, sign * open + 0.047 * sway, 0);
          const advance = (style === 5 || style === 2 ? 0.084 : 0.052) * sign;
          turn(legs[s].slice(1), advance, 0, 0);
          turn(legs[s].slice(2), -advance, 0, 0);
        }
      } else if (walking) {
        const swing = style === 2 ? 0.135 : style === 3 ? -0.075 : style === 5 ? -0.045 : 0.052;
        for (const s of ['L', 'R']) {
          const sign = s === 'L' ? 1 : -1;
          turn(hands[s], sign * swing * Math.cos(phase), 0, sign * 0.031);
        }
      } else {
        turn(hands.R, -0.125 + 0.055 * breathe, 0.035, -0.023);
        turn(hands.L, 0.056 + 0.036 * breathe, -0.04, 0.021);
      }
      if (phone) {
        reach('L', 0.106, 1.19 + 0.011 * breathe - 0.047 * lookUp, 0.303 + 0.009 * sway, 1);
        if (seated) reach('R', 0.159, 1.08, 0.302, 2);
      } else if (!walking && style === 3) {
        reach('L', 0.07, 1.054 + 0.008 * sway, 0.228, 3);
        reach('R', 0.083, 1.032 + 0.008 * sway, 0.201, 3);
      } else if (glance) {
        reach('L', 0.166 - 0.069 * lift, 0.962 + 0.262 * lift + 0.025 * sway, 0.186 + 0.067 * lift, 4, lift);
        if (seated) reach('R', 0.117, 1.079, 0.289, 2);
      } else if (seated) {
        reach('L', style === 2 ? 0.143 : 0.159, 1.086, 0.327, 2);
        reach('R', style === 2 ? 0.171 : 0.106, 1.078, 0.299, 2);
      }
      const dst = style * source.length + at;
      for (let j = 0; j < MAN.bones; j++) {
        const e = pose[j].elements;
        for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) data[dst + j * 12 + 4 * a + b] = e[b * 4 + a];
      }
    }
  return data;
}
function bonesOf(THREE, street, driver = false) {
  let frames = new Float32Array(bin, MAN.anim, MAN.frames * MAN.bones * 12);
  if (street) {
    frames = frames.slice();
    if (!driver) standingPose(THREE, frames);
    seatedPose(THREE, frames, driver);
    if (hasForms && !driver) frames=passengerPoses(THREE,frames);
  }
  const bones = new THREE.DataTexture(frames, MAN.bones * 3, frames.length / (MAN.bones * 12), THREE.RGBAFormat, THREE.FloatType);
  bones.needsUpdate = true;
  return bones;
}
const streetLibraries = new WeakMap();
function atlasOf(THREE, image) {
  if (!image) return null;
  const texture = new THREE.Texture(image);
  texture.colorSpace = THREE.SRGBColorSpace; texture.flipY = false;
  texture.anisotropy = 4; texture.needsUpdate = true;
  return texture;
}
function paletteOf(THREE, model, mi, street) {
  const pal = new Float32Array(PAL.length * LOOKS * 4);
  const c = new THREE.Color(), ref = new THREE.Color().setRGB(...model.skinMean);
  for (let r = 0; r < LOOKS; r++) {
    const base = lookFor(model, mi * 7919 + r * 104729 + 1);
    const L = street ? streetLook(model, r, base) : base;
    PAL.forEach((k, j) => {
      c.setHex(L[k]);
      if (k === 'skin') { c.r /= ref.r; c.g /= ref.g; c.b /= ref.b; }
      pal.set([c.r, c.g, c.b, 1], (r * PAL.length + j) * 4);
    });
  }
  const palette = new THREE.DataTexture(pal, PAL.length, LOOKS, THREE.RGBAFormat, THREE.FloatType);
  palette.needsUpdate = true;
  return palette;
}
// The earlier backpack straddled a higher shoulder. Seat the strap
// on the new shoulder and ease it over the chest, once per shared mesh.
function fitShoulders(THREE, geometry, first, style) {
  const position = geometry.getAttribute('position');
  const { smoothstep } = THREE.MathUtils;
  const shirt = style === 'shirt', stripe = style === 'stripe';
  const drop = shirt ? .051 : stripe ? .022 : .025;
  const depth = shirt ? .021 : stripe ? .004 : .003;
  for (let i = first; i < position.count; i++) {
    if (geometry.attributes.role.getX(i)!==8)continue;
    const y = position.getY(i), z = position.getZ(i);
    if (hasForms) {
      // Mark the adjustable webbing separately from the bag shell.
      // Its .54 underside shares a dye with the two flat bases.
      const uv=geometry.getAttribute('uv'), tag=2*uv.getX(i);
      const base=Math.abs(y-1.01)<.001 || Math.abs(y-1.052)<.001;
      if (Math.abs(tag-.77)<.001 || Math.abs(tag-.28)<.001 || (!base && Math.abs(tag-.54)<.001))
        uv.setY(i,1);
    }
    const crest = smoothstep(y, 1.39, 1.50) * smoothstep(z, -.17, -.072);
    const front = smoothstep(z, .016, .071) * smoothstep(y, 1.23, 1.305);
    position.setY(i, y - drop * crest + .14 * (.113 - Math.abs(position.getX(i))) * crest);
    position.setZ(i, z - depth * front);
  }
}

function library(THREE, street = false) {
  if (street && !hasStreet) return fallback.map(i => library(THREE)[i]);
  const cache = street ? streetLibraries : libraries;
  if (cache.has(THREE)) return cache.get(THREE);
  const bones = bonesOf(THREE, street), sharedMap = street ? atlasOf(THREE, streetImage) : null;
  const lib = (street ? streetModels : crowdModels).map((m, mi) => {
    const palette = paletteOf(THREE, m, mi, street);
    const map = street ? sharedMap : atlasOf(THREE, atlases[mi]);
    const bytes = street ? streetFiles[1] : bin;
    const build = far => {
      const geometry = geometryOf(THREE, far ? m.far : m, m.top, bytes);
      if (!street) return geometry;
      const dressed = addCarry(THREE, geometry, m, far);
      const part = far ? m.far : m;
      if (STREET?.tailoring === 'terminal-1' && carry === 8) fitShoulders(THREE, dressed, part.vertexCount, m.style);
      const shade = new Uint8Array(dressed.attributes.position.count).fill(255);
      if (bakedShade) shade.set(new Uint8Array(occlusion, shadeOffsets.get(part.position), part.vertexCount));
      dressed.setAttribute('localShade', new THREE.BufferAttribute(shade, 1, true));
      if (hasForms) {
        // Keep a spare vertex slot on 16-attribute WebGL2 devices. The
        // last signed byte represents the entire 0…255 shade range.
        const delta = new Int8Array(bytes, part.form, part.vertexCount * 3);
        const form = new Int8Array(shade.length * 4);
        for (let i = 0; i < shade.length; i++) {
          form[i*4] = delta[i*3] ?? 0;
          form[i*4+1] = delta[i*3+1] ?? 0;
          form[i*4+2] = delta[i*3+2] ?? 0;
          form[i*4+3] = shade[i] - 128;
        }
        dressed.setAttribute('formShift', new THREE.BufferAttribute(form, 4));
      }
      return dressed;
    };
    const carry = street && carryType(m);
    const entry = {
      model: m, bones, geometry: build(false), far: build(true),
      material: material(THREE, bones, palette, map, false, carry, m.style),
    };
    Object.defineProperty(entry, 'rigid', { get() { return this._rigid ??= material(THREE, bones, palette, map, true, carry, m.style); } });
    // Share geometry, maps and palette with visitors, but keep a separate
    // seated pose so a driver reaching forward doesn't move anyone on a bench.
    if (street) Object.defineProperty(entry, 'driver', { get() {
      return this._driver ??= material(THREE, bonesOf(THREE, true, true), palette, map, true, carry, m.style, true);
    } });
    return entry;
  });
  cache.set(THREE, lib);
  return lib;
}

// The avatar's CMU run uses this same skeleton. Add its cycle to the shared
// skin texture once, on the first disturbance, without loading mocap at boot.
// The existing walk remains usable while the optional clip is loading.
export function prepareCrowdRun(THREE) {
  const entry = library(THREE, true)[0];
  return entry.running ??= import('./character/mocap.js').then(({ CLIPS, BONES: names }) => {
    const run = CLIPS.run, rig = makeRig(), m = new THREE.Matrix4();
    const old = entry.bones.image, stride = MAN.bones * 12;
    const data = new Float32Array((old.height + run.n) * stride);
    data.set(old.data);
    for (let f = 0; f < run.n; f++) {
      rig.root.position.fromArray(run.p, f * 3);
      for (let j = 0; j < names.length; j++) {
        rig.bones[names[j]].quaternion.fromArray(run.q, (f * names.length + j) * 4).normalize();
      }
      rig.root.updateMatrixWorld(true);
      for (let j = 0; j < MAN.bones; j++) {
        m.multiplyMatrices(rig.list[j].matrixWorld, rig.skeleton.boneInverses[j]).transpose();
        data.set(m.elements.slice(0, 12), (old.height + f) * stride + j * 12);
      }
    }
    // All crowd materials keep the same texture reference. Reallocate GPU
    // storage for the extra rows before making the new clip selectable.
    entry.bones.dispose();
    entry.bones.image = { data, width: old.width, height: old.height + run.n };
    entry.bones.needsUpdate = true;
    return { start: old.height, frames: run.n, stride: run.stride };
  }).catch(error => { console.warn('달리기 동작을 불러오지 못했습니다.', error); });
}

// rigid: no terrain lift per vertex (js/banpo_relief.js), for a person whose parent already stands on the relief
function material(THREE, bones, palette, map, rigid, carry, style, driver = false) {
  const street = !!carry, varied=street && hasForms;
  // A cutout only for hair tiles. The body and clothing are opaque in the same instanced draw.
  const m = new THREE.MeshLambertMaterial({ map, ...(street ? { alphaTest: .43 } : {}) });
  m.name = rigid ? 'people (rigid)' : street ? 'street people (midseason)' : 'people';
  m.defines = { STREET_FIGURE: '', ...(rigid ? { BANPO_RIGID: 1 } : {}) };   // lit by the street lamps at night
  if (street && STREET?.tailoring === 'terminal-1') m.defines.TERMINAL_CUT = 1;
  if (varied) m.defines.TERMINAL_FORMS=1;
  if (driver) m.defines.CABIN_DRIVER=1;
  m.customProgramCacheKey = () => 'people' + (map ? 'm' : '') + (rigid ? 'r' : '') + (street ? carry + 's' : '') + (driver ? 'd' : '');
  m.onBeforeCompile = shader => {
    shader.uniforms.crowdBones = { value: bones };
    shader.uniforms.crowdTime = crowdClock;
    shader.uniforms.peoplePalette = { value: palette };
    if (street) {
      shader.uniforms.eyeHeight = { value: streetModels.find(m=>m.style===style)?.eyeY ?? 1.66 };
      shader.uniforms.buttonFront = { value: style === 'shirt' || style === 'blouse' };
      shader.uniforms.garment = { value: ['shirt','cardigan','knit','blouse','suit','stripe'].indexOf(style) };
    }
    shader.vertexShader = `attribute vec4 skinIndex;
attribute vec4 skinWeight;
attribute float role;
${street ? 'attribute float localShade; varying float vLook; uniform float eyeHeight;': ''}
#ifdef TERMINAL_FORMS
attribute vec4 formShift;
uniform int garment;
varying vec4 vCast;
#endif
varying float vPeopleRole;
varying vec3 vFigureRest;
attribute float look;
// x first frame * 100 + frames, y browsing sway (radians), z phase (cycles), w cycles per second.
// Packed: a vertex shader has 16 attribute slots and the instance matrix takes four.
attribute vec4 crowdAnim;
${tintNames.map(n => `attribute vec3 ${n}Color;`).join('\n')}
uniform highp sampler2D crowdBones;
uniform highp sampler2D peoplePalette;
uniform float crowdTime;
varying vec3 vPeopleTint;
varying float vPeopleGrey;
mat4 crowdBone(float bone, float frame) {
  int x = int(bone) * 3, y = int(frame);
  vec4 a = texelFetch(crowdBones, ivec2(x, y), 0), b = texelFetch(crowdBones, ivec2(x + 1, y), 0), c = texelFetch(crowdBones, ivec2(x + 2, y), 0);
  return mat4(a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0);
}
mat4 crowdSkin(float frame) {
  return skinWeight.x * crowdBone(skinIndex.x, frame) + skinWeight.y * crowdBone(skinIndex.y, frame)
    + skinWeight.z * crowdBone(skinIndex.z, frame) + skinWeight.w * crowdBone(skinIndex.w, frame);
}
` + shader.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float crowdFrames = mod(crowdAnim.x, 100.0), crowdStart = floor(crowdAnim.x / 100.0);
        #ifdef TERMINAL_FORMS
        // One stable profile per palette row. Clothing, age and posture
        // are separate so the same suit need not imply the same wearer.
        float rowKey=mod(look,${LOOKS}.)+.5;
        vec4 profile=fract(rowKey*vec4(.73205081,.41421356,.23606798,.60555128));
        float years=profile.x*profile.x;
        float haircut=smoothstep(.14,.74,profile.z);
        float ease=profile.w*1.22-.21;
        int stance=int(floor(profile.y*${STANCES}.));
        bool seated=crowdStart==${MAN.clips.sit.start}.;
        bool duty=look>=${LOOKS}.;
        bool headwear=garment==0 || garment==2 || garment==5;
        // Adjacent visitors advance by 177 palette rows modulo ${LOOKS}.
        // Two odd multipliers yield strides of 97 and 71. The 256 rows
        // stay distinct and bench neighbours do not all wear the same hat.
        float gear=fract(rowKey*(177./${LOOKS}.));
        float textile=fract(rowKey*(119./${LOOKS}.));
        bool accessory=(!duty || seated) && gear<(headwear ? .20 : .31);
        if (duty && !seated && stance==1) stance=2;
        // The paper bag occupies the right hand, so its wearer never
        // clasps both hands together or loses the bag while stopping.
        if (!headwear && !duty && !seated && int(look)%7>=5 && stance==3) stance=0;
        bool screen=stance==1;
        if (crowdStart>=${MAN.frames}.) stance=0;
        #ifdef CABIN_DRIVER
          stance=0;
          years=.14;
          ease=.1;
          haircut=.3;
          accessory=false;
          screen=false;
        #endif
        float frameOffset=float(stance)*${MAN.frames}.;
        float lowered=stance==1 ? 1.27 : stance==4 ? 1.31 : stance==2 ? -.74 : 0.;
        // Preserve the seating threshold; fractional part marks the brim
        // that shades the face, without adding a varying to the shader.
        vCast=vec4(years,float(seated)+.25*float(accessory && headwear),lowered,textile);
        #else
        float frameOffset=0.;
        #endif
        float crowdCycle = fract(crowdAnim.z + crowdTime * crowdAnim.w) * crowdFrames;
        float crowdBlend = fract(crowdCycle);
        mat4 crowdA = crowdSkin(frameOffset + crowdStart + floor(crowdCycle));
        mat4 crowdB = crowdSkin(frameOffset + crowdStart + mod(floor(crowdCycle) + 1.0, crowdFrames));
        mat3 limbRotation = mat3(crowdA) * (1.0 - crowdBlend) + mat3(crowdB) * crowdBlend;
        objectNormal = normalize(limbRotation * objectNormal);
        int peopleRole = int(role + 0.5);
        vFigureRest = position;
        vPeopleRole = role;
        ${carry === 9 ? `
        if(peopleRole==9)objectNormal=normalize(mix(objectNormal,normal,.84*smoothstep(.0,.137,.788-position.y)));
        if(look<${LOOKS}. && int(look)%7>=5 && crowdStart!=${MAN.clips.sit.start}.){
          ${gripNormal}
        }` : ''}
        // Browsing: a slow look along the display, a few seconds each way.
        float crowdYaw = crowdAnim.y * sin(crowdTime * .33 + crowdAnim.z * 6.2832);
        crowdYaw *= smoothstep(.90, 1.57, position.y);
        mat3 crowdTurn = mat3(cos(crowdYaw), 0.0, -sin(crowdYaw), 0.0, 1.0, 0.0, sin(crowdYaw), 0.0, cos(crowdYaw));
        objectNormal = crowdTurn * objectNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = mix((crowdA * vec4(position, 1.0)).xyz, (crowdB * vec4(position, 1.0)).xyz, crowdBlend);
        int peopleRow = int(look + 0.5);
        ${street ? `
        // Keep the sculpt and hair together through skinning.
        // Seeded jaw width, cheekbones and chin length vary within each mesh.
        vLook = look;
        vec3 proportions = fract((look + 1.) * vec3(.7548777,.5698403,.438581)) - .5;
        float head = smoothstep(1.49,1.575,position.y);
        float jaw = 1. - smoothstep(1.57,1.657,position.y);
        vec3 offsetFace = vec3(position.x*(.049*proportions.x+.062*jaw*proportions.y),
          (position.y-1.66)*.064*proportions.z, .007*jaw*proportions.z);
        // Role 0 uses the spare UV words for sRGB and signed eyelid travel.
        // The orbital skin wraps over the eye. The cornea stays fixed.
        vec3 pigment = vec3(1.);
        if (peopleRole == 0) {
          vec2 words = floor(uv * 65535. + .5);
          vec2 hi = floor(words / 256.);
          vec2 lo = words - hi * 256.;
          pigment = pow(vec3(hi.x, lo.x, hi.y) / 255., vec3(2.2));
          float travel = (lo.y - 128.) / 16000.;
          float phase = fract(crowdTime * (.22 + .06*proportions.x) + look*.482);
          float blink = 1. - smoothstep(.002,.022,abs(phase-.5));
          offsetFace.y += blink * travel;
          offsetFace.z += .0012 * blink * smoothstep(.0001,.002,abs(travel));
        }
        transformed += limbRotation * (head * offsetFace);
        // Keep luggage clear of staff, train seats and benches.
        bool apronOn = peopleRow >= ${2*LOOKS};
        bool hasCarry = peopleRow < ${LOOKS} && peopleRow % 7 >= 5 && crowdStart != ${MAN.clips.sit.start}.0;
        #ifdef TERMINAL_FORMS
        bool glasses=accessory && !headwear;
        bool cap=accessory && headwear;
        // The three Blender shape keys affect disjoint regions. Preserve
        // the UVs, eye and blink shading in their authored coordinates.
        bool groom=peopleRole==2 || (peopleRole==3 && position.y>1.59);
        float mixAmount=peopleRole==0 ? years : groom ? haircut : ease;
        vec3 fit=.0005*formShift.xyz*mixAmount;
        if ((garment==0 || garment==2 || garment==4) && peopleRole==2) {
          float front=smoothstep(.016,.069,position.z);
          float crown=smoothstep(.025,.083,position.y-eyeHeight);
          float thin=smoothstep(.41,.99,years);
          float fringe=smoothstep(.015,.042,position.y-eyeHeight)*(1.-crown);
          fit.y+=thin*front*.015*fringe;
          fit.z-=thin*front*.012*crown;
          fit.x-=thin*position.x*.063*crown;
          fit.y-=thin*.012*crown;
        }
        if (cap && peopleRole==2) {
          vec3 hat=position+fit;
          float high=smoothstep(.007,.090,hat.y-eyeHeight);
          float low=smoothstep(.003,.027,hat.y-eyeHeight)*smoothstep(-.099,-.024,hat.z);
          fit.y-=.038*high;
          fit.x-=hat.x*.165*high;
          fit.z-=(hat.z+.012)*.18*high;
          if (garment==5 && hat.z<-.070) fit.z+=.027*high;
          if (garment==2 && hat.z>.025 && hat.y>eyeHeight+.023) fit.z-=.008*low;
        }
        if(peopleRole==13){
          float waist=1.-smoothstep(1.01,1.39,position.y);
          float follow=.22+.78*smoothstep(.827,.998,position.y);
          fit.x+=position.x*ease*mix(.03,.123,waist)*follow;
          float depth=position.z>=0.?.018+.019*waist:.013+.009*waist;
          fit.z+=(2.*smoothstep(-.024,.024,position.z)-1.)*depth*ease*follow*(1.-smoothstep(1.36,1.46,position.y));
        }
        if (peopleRole==8) {
          float y=position.y, z=position.z;
          float loop=smoothstep(.032,.136,-z)*(1.-smoothstep(1.075,1.174,y));
          float pack=1.-uv.y*(1.-loop);
          float front=smoothstep(-.011,.073,z);
          float height=smoothstep(.89,.987,y)*(1.-smoothstep(1.37,1.515,y));
          float bottom=1.-smoothstep(1.01,1.348,y);
          float shortPack=1.-smoothstep(.13,.79,profile.z);
          float top=smoothstep(1.305,1.459,y);
          float narrow=.264*shortPack+.127*top*profile.x;
          fit.x+=position.x*(ease*.103*height-narrow*pack);
          fit.y+=pack*(.021*top*(profile.x-.5)+.094*shortPack*bottom);
          fit.z+=ease*height*(.001+z)*.151;
          fit.z+=pack*(.052*shortPack+.016*(profile.y-.5))*smoothstep(.11,.225,-z);
          // Over the chest, slide with the shirt and continue all the
          // way down to the side seam even on a thick ribbed sweater.
          fit.x+=sign(position.x)*(.004*front+.009*height)*(1.-pack);
          fit.z+=front*(.001+.002*ease);
          fit.y-=(garment==0?.009:.018)*smoothstep(1.427,1.472,y);
        }
        if (peopleRole==9) {
          // Taper the sides and fold each gusset without moving the
          // grip or the cord's attachment points on the upper lip.
          float body=smoothstep(.0,.134,.785-position.y);
          float base=smoothstep(.0,.273,.644-position.y);
          float slim=smoothstep(.079,.892,profile.z);
          fit.y+=.13*(profile.z-.51)*base;
          fit.z+=(position.z-.012)*(.40*(profile.x-.52)+.285*(profile.z-.32))*body;
          fit.x+=(position.x+.252)*(.133-.284*slim+.22*base)*body;
        }
        if (screen && (peopleRole==10 || peopleRole==1 && skinIndex.x==9. && position.y<.890)) {
          // Back plate, palm crease and thumb root of each sculpt in metres.
          // Keep the phone out of the cuff as the wrist rolls toward the eyes.
          vec3 rest = garment==0 ? vec3(.216,.825,.805) :
                      garment==1 ? vec3(.207,.839,.834) :
                      garment==2 ? vec3(.215,.831,.817) :
                      garment==3 ? vec3(.209,.848,.851) :
                      garment==4 ? vec3(.214,.831,.822) : vec3(.208,.838,.831);
          if (peopleRole==10) {
            fit.y+=rest.y-.868; // rest edge .853 plus 15 mm clear of the crease
          } else {
            float flex=1.-smoothstep(rest.z-.060,rest.z-.005,position.y);
            float pad=smoothstep(.027,.044,position.z)*smoothstep(rest.z-.007,rest.z,position.y);
            float bend=1.-smoothstep(rest.z+.006,rest.z+.047,position.y);
            float contact=1.-smoothstep(rest.y,rest.y+.019,position.y);
            float x=position.x+(garment==0 ? .059 : .045)*flex;
            float gap=max(0.,rest.x+.014-x);
            vec3 fingers=vec3(rest.x-.0007-.706*gap, position.y+.003*flex, .008+.873*position.z-.003*flex);
            vec3 thumb=vec3(rest.x+.014+.382*(rest.x-.009-position.x),
              position.y-.011-.020*bend,.070-.038*bend-.722*(position.z-.055));
            fingers=mix(fingers,thumb,pad);
            float turn=smoothstep(rest.x-.003,rest.x+.002,fingers.x)*(1.-smoothstep(rest.x+.004,rest.x+.009,fingers.x));
            fingers.z=mix(fingers.z,max(fingers.z,.051),turn*smoothstep(.012,.35,pad));
            fit+=(fingers-position)*max(contact,pad*bend);
          }
        }
        transformed+=limbRotation*fit;
        #ifndef CABIN_DRIVER
        if (seated) {
          // Retain the foot placement on short and tall bodies. The
          // floor-to-seat distance is shared by people on the same bench.
          float height=clamp(instanceMatrix[1].y,.84,1.11);
          float lift=.441/height-.421;
          transformed.y+=lift*smoothstep(.122,.433,transformed.y);
          if (peopleRole==4 || peopleRole==3) {
            float hip=(1.-smoothstep(.175,.325,transformed.z))*smoothstep(.246,.348,transformed.y);
            float contact=max(0.,.447/height-transformed.y);
            transformed.y+=hip*.89*contact;
          }
        }
        #endif
        if ((peopleRole==10 && !screen) || (peopleRole==11 && !glasses) || (peopleRole==12 && !cap)) transformed=vec3(0.);
        #endif
        peopleRow %= ${LOOKS};
        ${driver ? `
        // The crowd rig has rigid fingers. Curl both hands around the
        // 32 mm wheel rim in bind space, with the thumbs tucked inside.
        if ((skinIndex.x == ${BONE_INDEX.handL}.0 || skinIndex.x == ${BONE_INDEX.handR}.0) && position.y < .87) {
          float angle = clamp((.81 - position.y)*46., -.72, 3.8);
          float radius = .024 + clamp((abs(position.x)-.218)*.38, -.008, .008);
          float side = sign(position.x);
          vec3 curled = vec3(side*(.201+radius*cos(angle)), .811-radius*sin(angle), position.z*.88);
          vec3 fingers = mix(position, curled, smoothstep(.0,.043,.856-position.y));
          vec3 thumb = vec3(side*.181, .82, .036);
          fingers = mix(fingers, thumb, .86*smoothstep(.041,.071,position.z)*smoothstep(.0,.027,.87-position.y));
          transformed += limbRotation * (fingers-position);
        }` : ''}
        ${carry === 9 ? `
        if (hasCarry && peopleRole == 1) { ${gripAdjustment} }
        #ifdef TERMINAL_FORMS
          if(hasCarry){
            // A flared skirt needs about 7 cm of extra swing clearance.
            // Ease the short sleeve, elbow and wrist together. The paper
            // and the fingers keep exactly the same offset under load.
            vec4 arm=step(vec4(14.5),skinIndex)-step(vec4(17.5),skinIndex);
            float lever=1.-smoothstep(.88,1.434,position.y);
            float support=peopleRole==9?1.:dot(arm,skinWeight)*lever;
            transformed.x-=support*(garment==3?.079:.013);
          }
        #endif
        if (peopleRole == 9) {
          // The upper cord rotates exactly with the palm. Below it
          // gravity damps wrist tilt, with a little swing in the paper.
          vec3 offset=position-vec3(-.203,.788,.002);
          #ifdef TERMINAL_FORMS
            offset+=fit;
          #endif
          float hang=.84*smoothstep(.0,.137,.788-position.y);
          transformed+=hang*(offset-limbRotation*offset);
        }` : ''}
        if (peopleRole >= 8 && peopleRole <= 9 && !hasCarry) transformed = vec3(0.);
        if (peopleRole==13 && !apronOn)transformed=vec3(0.);
        ` : ''}
        transformed = crowdTurn * transformed;
        vPeopleGrey = peopleRole >= 2 ? 1.0 : 0.0;
        ${street ? `if(peopleRole==13){
          vPeopleGrey=-1.;
          vec3 cotton=mix(vec3(.048,.051,.052),bottomColor,.65);
          vec3 tape=mix(vec3(.123,.066,.035),bottomColor,.31);
          vec3 tint=uv.y>.30?vec3(.55,.33,.14):uv.y>.20?cotton*1.16:uv.y>.064?tape:cotton;
          vPeopleTint=tint*(2.*uv.x);
        } else if (peopleRole == 8 || peopleRole == 9) {
          vPeopleGrey = -1.0;
          vPeopleTint = texelFetch(peoplePalette, ivec2(4, peopleRow), 0).rgb * (2.0 * uv.x);
        } else` : ''}
        if (peopleRole == 3 || peopleRole >= 10) vPeopleTint = topColor;
        else if (peopleRole == 4) vPeopleTint = bottomColor;
        else if (peopleRole == 0) vPeopleTint = ${street ? 'pigment * mix(vec3(1.), texelFetch(peoplePalette, ivec2(0, peopleRow), 0).rgb, .52)' : 'vec3(1.0)'};
        else {
          int col = peopleRole == 1 ? 0 : peopleRole == 2 ? 1 : peopleRole == 5 ? 2 : peopleRole == 6 ? 3 : 4;
          vPeopleTint = texelFetch(peoplePalette, ivec2(col, peopleRow), 0).rgb;
        }
        #ifdef TERMINAL_FORMS
        if (peopleRole==3 && garment==5 && look>=${2*LOOKS}. && uv.x<.997) {
          // Service staff use a plain top in the assigned colour.
          vPeopleGrey=-1.;
        }
        if (peopleRole==2) {
          float grey=smoothstep(.42,.96,years);
          vPeopleTint=mix(vPeopleTint,vec3(.276,.267,.248),grey);
        }
        vPeopleTint *= (formShift.w + 128.) / 255.;
        #else
        ${street ? 'vPeopleTint *= localShade;' : ''}
        #endif
        `);
    shader.fragmentShader = `varying float vPeopleRole;
varying vec3 vPeopleTint;
varying float vPeopleGrey;
` + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if (vPeopleGrey < 0.) diffuseColor = vec4(vPeopleTint, 1.);
        else diffuseColor.rgb = mix(diffuseColor.rgb, vec3(diffuseColor.r * 2.0), vPeopleGrey) * vPeopleTint;`);
    if (street) shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', surfacePars + `
        #ifdef TERMINAL_FORMS
        varying vec4 vCast;
        #endif
        varying float vLook;
        uniform bool buttonFront;
        uniform int garment;
        uniform float eyeHeight;
        void main() {`)
      .replace('#include <alphatest_fragment>', `
        if (vPeopleRole < .5) {
          diffuseColor = vec4(vPeopleTint, 1.);
          // Match the scalp under alpha-cut hair strands, including the fine
          // gaps along the part and behind the ears when the head turns.
          vec3 head = vFigureRest;
          float h = head.y - eyeHeight;
          float frontal = smoothstep(-.024,.052,head.z);
          float side = smoothstep(.042,.079,abs(head.x));
          float height = garment==1 ? .045 : garment==3 ? .047 : garment==4 ? .051 : garment==2 ? .068 : .066;
          #ifdef TERMINAL_FORMS
          if (garment==0 || garment==2 || garment==4) height+=.012*smoothstep(.46,.93,vCast.x);
          #endif
          float roots = mix(-.080,height,frontal) - .033*frontal*side + .002*sin(88.*head.x);
          float lock = grain(head.xy*vec2(232.,53.));
          if (garment == 1) roots -= .006*smoothstep(.018,.052,abs(head.x-.012));
          float wisps = grain(vec2(head.x*874.-head.y*334., head.y*94.));
          float cover = smoothstep(roots-.006,roots+.003,h+.003*lock+.0027*wisps);
          float ears = smoothstep(.064,.076,abs(head.x))*(1.-smoothstep(.005,.020,h))*smoothstep(-.026,-.005,head.z);
          vec3 hairBase=vec3(.026,.019,.017);
          #ifdef TERMINAL_FORMS
          hairBase=mix(hairBase,vec3(.210,.189,.171),smoothstep(.42,.96,vCast.x));
          #endif
          diffuseColor.rgb = mix(diffuseColor.rgb, hairBase*(1.+lock+.53*wisps), cover*(1.-ears)*smoothstep(-.091,-.071,h));
        }
        if (abs(vPeopleRole-7.) < .5) {
          vec2 mm = (vMapUv-.5)*40. - vec2(0.,.31);
          #ifdef TERMINAL_FORMS
          mm.y+=vCast.z;
          #endif
          float r = length(mm);
          float aa = clamp(fwidth(r)*.50,.23,2.8);
          float iris = 1.-smoothstep(5.76-aa,5.76+aa,r);
          float pupil = 1.-smoothstep(2.44-aa,2.44+aa,r);
          float radial = grain(normalize(mm+.0001)*28.);
          vec3 amber = mix(vec3(.014,.008,.007),vec3(.088,.048,.022),
            (.75+.35*radial)*bell((r-4.1)/1.3));
          amber *= 1.-.36*smoothstep(-1.,4.,mm.y);
          vec3 sclera = vec3(.60,.54,.50)*(1.-.73*smoothstep(4.,14.,r));
          sclera *= 1.-.53*smoothstep(-1.,3.6,mm.y);
          vec3 eye = mix(sclera,mix(amber,vec3(.004,.003,.004),pupil),iris);
          float glint = bell(length(mm-vec2(-1.9,1.8))/.74)
                       + .33*bell(length(mm-vec2(1.4,1.6))/.64);
          diffuseColor = vec4(eye+vec3(.89,.92,1.)*glint,1.);
        }
        #ifdef TERMINAL_CUT
        // The hand-combed bangs follow the scalp. Fray the tips in their
        // own coordinates so the cutout travels with each bent lock.
        if (abs(vPeopleRole-2.)<.5 && vMapUv.x>.7) {
          vec2 t = (vMapUv - vec2(.82,.71))/vec2(.10,.23);
          float wisp = grain(vec2(t.x*7.1+t.y*.23,t.y*.54));
          float comb = grain(vec2(t.x*3.7+t.y*.21,t.y*.61));
          float tip = 1.19-.29*abs(t.x)-.29*t.y+.35*wisp+.35*comb;
          diffuseColor.a = step(t.y,tip);
          diffuseColor.rgb *= .98+.25*wisp+.18*comb;
          diffuseColor.rgb += vec3(.049,.029,.018)*smoothstep(.70,1.,t.y);
        }
        #endif
        #ifdef TERMINAL_FORMS

        if (fract(vCast.y+.25)>.375 && (vPeopleRole<.5 || abs(vPeopleRole-2.)<.5 || abs(vPeopleRole-7.)<.5)) {
          vec3 p=vFigureRest;
          float front=smoothstep(-.052,.064,p.z);
          float side=smoothstep(.051,.09,abs(p.x));
          float wool=float(garment==2);
          float rise=p.y-eyeHeight;
          float band=.039-.013*wool-.006*side-.009*(1.-front);
          float rim=smoothstep(band-.021,band+.006,rise);
          float shade=smoothstep(-.04,.042,rise)*front*(1.-wool);
          diffuseColor.rgb*=1.-.236*rim-.212*shade;
        }
        if (abs(vPeopleRole-10.)<.5) {
          // A covered display, aluminium rim and a two-lens rear camera.
          // Fade the tiny conversation shapes before individual pixels shimmer.
          vec2 uv=(vMapUv-vec2(.75,.50))/vec2(.19,.43);
          vec2 q=abs(uv)-vec2(.77,.868);
          float d=length(max(q,vec2(0.)))+min(0.,max(q.x,q.y))-.066;
          float aa=clamp(.62*fwidth(d),.012,.29);
          float displayTint=1.-smoothstep(-aa,aa,d);
          vec2 lens=(vMapUv-vec2(.131,.814))*vec2(1.68,1.);
          float camera=bell(length(lens)/.035)+bell(length(lens+vec2(.087,0.))/.035);
          vec3 shell=mix(vec3(.016,.023,.032),vec3(.058,.113,.126),vCast.w);
          shell=shell*(1.-.91*camera)+vec3(.046,.057,.065)*bell((d-.059)/.029);
          float stripe=step(-.10,uv.x)*bell((uv.y-.76)/.024);
          float note=smoothstep(-.73,-.63,uv.x)*(1.-smoothstep(.13,.26,uv.x))*bell((uv.y-.31)/.104);
          float reply=smoothstep(-.29,-.22,uv.x)*(1.-smoothstep(.65,.71,uv.x))*bell((uv.y-.004)/.138);
          vec3 glass=vec3(.022,.056,.086)+vec3(.084,.235,.151)*note+
            vec3(.092,.16,.237)*reply+vec3(.247,.244,.216)*stripe;
          glass+=.082*max(0.,uv.y-.37*uv.x);
          glass=mix(glass,vec3(.058,.119,.167),smoothstep(.064,.164,aa));
          diffuseColor=vec4(mix(shell,glass,displayTint),1.);
          totalEmissiveRadiance+=.61*glass*displayTint;
        }
        if (abs(vPeopleRole-11.)<.5) {
          vec3 metal=mix(vec3(.018,.012,.011),vec3(.176,.092,.024),vCast.w);
          diffuseColor=vec4(metal,1.);
        }
        if (abs(vPeopleRole-12.)<.5) {
          vec3 p=vFigureRest;
          float rise=p.y-eyeHeight;
          float t=vMapUv.y;
          float footprint=length(fwidth(p));
          float detail=1.-smoothstep(.001,.004,footprint);
          vec3 dye=mix(vec3(.025,.035,.049),.49*vPeopleTint,.53);
          if (garment==2) {
            // Rounded turn-back with separate knit directions above it.
            float theta=atan(p.x,p.z+.014);
            float cuff=1.-smoothstep(.36,.42,t);
            float rib=cos(theta*112.+1.7*sin(t*112.));
            float crease=bell((t-.42)/.032);
            float yarn=grain(vec2(theta*271.,rise*196.));
            dye*=1.-.163*cuff-.36*crease+detail*(.12*rib+.39*yarn);
          } else {
            // Six converging panels and a separate row of visor stitches.
            vec2 off=p.xz+vec2(0.,.014);
            off.y*=garment==5 ? .85 : .76;
            float seam=min(abs(off.y),abs(.866*abs(off.x)-.5*abs(off.y)));
            float panel=smoothstep(.19,.22,t);
            float edge=1.-smoothstep(.024,.038,t);
            float hem=bell((t-.059)/.009)+.51*bell((t-.085)/.007);
            float needle=.52+.46*sin(994.*p.x+417.*p.z);
            float sew=panel*bell(seam/.0017)+.79*bell((t-.202)/.023);
            float weave=grain(vec2(p.x*503.+p.z*351.,rise*317.-p.z*161.));
            dye*=.861+.139*panel-.20*sew-.29*edge+detail*(.29*weave+.435*needle*hem);
          }
          diffuseColor=vec4(dye,1.);
        }
        #endif
        #include <alphatest_fragment>`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vViewPosition.z < 15.) {
          int part = int(vPeopleRole + .5);
          vec3 p = vFigureRest;
          float closeup = 1. - smoothstep(5.,13.,vViewPosition.z);
          float variety = fract(vLook * .61803);
          if (part == 0) {
            // Rest-space millimetres. Vary the brows, skin and creases
            // across the six sculpts without a camera-facing projection.
            float x = abs(p.x)*1000.;
            float y = (p.y-eyeHeight)*1000.;
            float front = smoothstep(.018,.050,p.z);
            float age = garment==4 ? .96 : (garment==2 ? .59 : .11);
            #ifdef TERMINAL_FORMS
            age=vCast.x;
            #endif
            bool man = garment==0 || garment==2 || garment==4;

            float rough = grain(p.xy*153. + p.z*68.);
            float footprint = length(fwidth(p))*1000.;
            float skinDetail = 1.-smoothstep(.6,2.8,footprint);
            float temple = bell((x-54.)/19.) * bell((y+26.)/22.);
            float cheek = bell((x-43.)/12.) * bell((y+31.)/16.);
            float socket = bell((x-31.)/17.) * bell((y-1.)/14.);
            float orbital = bell((x-32.)/16.) * bell((y+9.)/3.);
            float nape = (1.-smoothstep(-126.,-90.,y))*(1.-smoothstep(.03,.076,p.z));
            vec3 base = diffuseColor.rgb;
            base*=1. - .09*temple-.12*nape-.11*socket*front;
            base*=vec3(1.)+front*(cheek*vec3(.064,-.03,-.04)
              + orbital*vec3(.01,-.15,-.16));
            #ifdef TERMINAL_FORMS
            // Delicate eyelid bag and cheek folds on the mature key.
            float aged=smoothstep(.28,.94,age);
            float foldX=x-13.7+.45*(y+43.)-.005*(y+47.)*(y+47.);
            float creaseMouth=bell((foldX+.65*rough)/1.96)*bell((y+56.)/16.8);
            float bagLine=y+12.-.016*(x-32.)*(x-32.);
            float puff=bell((bagLine-2.)/3.4)*bell((x-32.)/14.);
            float creaseEye=bell(bagLine/1.62)*bell((x-32.)/13.);
            float corner=bell((x-50.)/9.2)*bell((y+4.)/6.7);
            float fan=.5+.5*cos(1.37*y+.42*x+.037*(x-48.)*(y+4.));
            float ageCut=.38*creaseMouth+.31*creaseEye-.102*puff+.24*corner*fan;
            float hollow=bell((x-47.)/14.)*bell((y+44.)/16.);
            float rim=bell((x-31.)/17.)*bell((y+12.)/7.);
            float agedTone=.14*hollow+.15*rim+.049*cheek;
            base*=1.-front*aged*(closeup*ageCut+agedTone);
            base*=vec3(1.)-aged*vec3(.071,.026,.013);
            float groove=bell((foldX-1.8)/4.)*bell((y+57.)/20.);
            normal=fabricNormal(normal,front*aged*closeup*(-.0011*groove+.0012*puff));

            if (man) {
              float beard=bell((y+82.)/25.)*smoothstep(13.,47.,x)
                + bell((y+87.)/14.)*bell(x/26.)+.69*bell((y+57.)/6.)*bell(x/21.);
              float stubble=.72+.38*rough+.54*skinDetail*grain(p.xy*762.);
              base*=vec3(1.)-vec3(.18,.13,.087)*stubble*beard*front*smoothstep(.27,.65,vCast.w);
            }
            #endif
            if (front>0. && x>8. && x<62. && y>8. && y<36.) {
              float arch = 16.3 + 2.9*bell((x-40.)/13.) - 4.*bell((x-59.)/6.)
                + 1.8*sin(float(garment)*1.68+p.x*19.);
              float thickness = (man ? 4.15 : 3.38)*(1.-.75*smoothstep(37.,59.,x));
              float u = y-arch;
              float rake = mix(.17,1.44,smoothstep(12.,46.,x));
              float strands = grain(vec2(x*1.45-u*rake-.05*u*u,u*.18));
              strands+=.43*grain(vec2(x*.94-u*rake*.46,.22*u));
              float roots = bell((u+.74*strands)/thickness) * smoothstep(8.5,20.,x+.98*strands)
                *(1.-smoothstep(42.,59.,x));
              base=mix(base,mix(vec3(.033,.027,.023),vec3(.102,.094,.078),smoothstep(.47,.95,age)),min(.97,roots*((man?1.09:.94)+.24*strands)));
            }
            float mandible = smoothstep(65.,110.,-y) * smoothstep(5.,52.,x);
            float cheekLight = bell((x-36.)/17.)*bell((y+19.)/11.);
            base *= 1. + front*(.074*cheekLight-.085*mandible);
            float crease = y + 8.1 - .013*(x-34.)*(x-34.);
            float under = bell((crease+.34*rough)*.87)*bell((x-33.)/14.);
            base*=1.-front*skinDetail*(.045+.26*age)*under;
            if (age>.3 && front>0.) {
              float bend=y+.65*rough-1.34*sin(x*.124);
              float wrinkle=bell((bend-35.)/.74)+bell((bend-43.)/.84);
              base*=1.-.12*wrinkle*age*skinDetail*bell(x/39.);
            }
            // The fitted mesh carries the nasal and lip planes. Reserve
            // specular response for the bridge and lower lip in daylight.
            float bridge = bell(x/5.5)*bell((y+23.)/16.);
            float tip = bell(x/6.)*bell((y+(man?39.:35.))/5.6);
            float lip = bell((y+(man?78.:72.))/2.6)*bell((x-6.)/8.);
            float shine = .78+grain(p.xy*vec2(800.,280.));
            base+=front*vec3(.038,.034,.032)*(tip+.60*bridge+shine*lip);
            #ifdef TERMINAL_CUT
            // Soft contact shadows under the fringe, chin and lower eyelid.
            // Keep these in head space to follow the motion capture.
            float lid = bell((y+4.2-.008*(x-30.)*(x-30.))/1.6)*bell((x-30.)/12.);
            float throat = bell((y+116.)/19.) * (1.-smoothstep(39.,65.,x));
            float chinOcclusion = 1.-smoothstep(.043,.078,p.z);
            float bangs = smoothstep(20.,54.,y)*smoothstep(0.,.052,p.z);
            base *= 1.-(.11*lid*front*skinDetail+.23*throat*chinOcclusion+.094*bangs)*closeup;
            #endif
            diffuseColor.rgb = base;
            vec2 skin = p.xy + p.z * vec2(.41,.22);
            float pores = grain(skin*1040.) * (1.-smoothstep(.0004,.002,length(fwidth(p))));
            diffuseColor.rgb *= 1. + .21*pores + .12*grain(skin*145.)+.044*grain(skin*57.);
            vec3 viewDir = normalize(vViewPosition);
            vec3 h = normalize(viewDir+vec3(-.34,.66,.76));
            totalEmissiveRadiance += vec3(.071,.063,.059)*pow(max(0.,dot(normal,h)),27.)
              *smoothstep(.0,.35,ambientLightColor.r)*closeup;
          }
          // The continuous neck is part of the vertex-coloured head.
          if (part == 1) complexion(diffuseColor.rgb);
          if (part == 2) {
            vec2 root = vec2(p.x + p.z*.61 + .014*sin(34.*p.y+18.*p.x),p.y);
            float lock = grain(root*vec2(218.,40.));
            float fibre = grain(root*vec2(975.,60.))*(1.-smoothstep(.001,.004,length(fwidth(p))));
            float comb = p.x+.49*p.z+.036*sin(23.*p.y+13.*p.x);
            float parting = grain(vec2(490.*comb,38.*p.y));
            float glint = smoothstep(.028,.092,p.y-eyeHeight)*bell((p.z-.048)/.06);
            diffuseColor.rgb *= 1. + (.78*lock + .69*fibre+.32*parting)*closeup;
            diffuseColor.rgb += vec3(.017,.013,.011)*glint*(1.+lock+.48*parting);
            if (garment == 4) {
              float temple = smoothstep(.037,.079,abs(p.x)) * smoothstep(.006,.042,eyeHeight+.047-p.y);
              diffuseColor.rgb += vec3(.048,.046,.041)*temple*(1.+lock);
            }
            totalEmissiveRadiance += strandSheen(normal, normalize(vViewPosition)) * (1.12 + lock + .26*parting);
          }
          #ifdef TERMINAL_FORMS
          // Relief in bind space keeps the pattern continuous at the
          // stitched armholes. Reserved uniform colours stay unchanged.
          if (part==3 && (vLook<${LOOKS}. || vCast.y>.5) && vMapUv.x<.997) {
            float detail=1.-smoothstep(.003,.011,length(fwidth(p)));
            float section=abs(p.x);
            float arm=smoothstep(.155,.208,section);
            float front=smoothstep(.039,.080,p.z)*(1.-arm);
            float centre=(1.-smoothstep(.127,.163,section))*front;
            vec2 twill=vec2(p.x+.50*p.z,p.y+.33*p.z);
            float repeat=grain(twill*264.)*detail;
            float pattern=floor(vCast.w*7.);
            if (garment==5 && pattern!=3. && pattern!=5.) {
              // Broader weave alternatives replace most of the baked
              // Breton stripes. Keep the self-shadow and shoulder fold.
              diffuseColor.rgb=mix(diffuseColor.rgb,.934*vPeopleTint,.84);
            }
            if (garment==4) {
              // A fine chalk line, a windowpane or unpatterned worsted.
              // Keep the bold sweater patterns away from formal suits.
              vec2 repeats=vec2(p.x+.3*p.z,p.y+.039*p.x);
              float chalk=bell((fract(repeats.x*(pattern==2.?58.:42.))-.5)*8.);
              vec2 check=fract(17.*repeats)-.5;
              float windowpane=bell(check.x*13.)+bell(check.y*12.);
              if (pattern==2. || pattern==3.)
                diffuseColor.rgb+=vec3(.047,.044,.041)*chalk*detail;
              else if (pattern==0. || pattern==4.)
                diffuseColor.rgb*=1.+(.09-.31*windowpane)*detail;
              else diffuseColor.rgb*=.94+.14*repeat;
            } else if (pattern==0. || pattern==4.) {
              vec2 coord=vec2(p.x+.16*p.z,p.y)+.004*sin(34.*p.yx);
              vec2 grid=fract(coord*(pattern==0.?15.:21.))-.5;
              float wide=bell(grid.x*7.)+.9*bell(grid.y*7.);
              float thin=bell((abs(grid.x)-.21)*38.)+bell((abs(grid.y)-.21)*38.);
              diffuseColor.rgb*=1.+closeup*(.069-.33*wide+.23*thin*detail);
              diffuseColor.rgb+=vec3(.025,.013,.008)*wide*thin*detail;
            } else if (pattern==1.) {
              float seam=bell((section-.054-.71*(1.487-p.y))/.0028);
              float saddle=smoothstep(1.324,1.331,p.y-.23*section);
              diffuseColor.rgb*=1.-.22*seam-.31*arm-.23*saddle;
              diffuseColor.rgb+=vec3(.019,.017,.011)*bell((p.y-1.325-.23*section)/.004);
            } else if (pattern==2.) {
              float argyle=cos(62.*(p.x-.77*p.y))*cos(62.*(p.x+.77*p.y));
              vec2 check=cos(62.*vec2(p.x-.77*p.y,p.x+.77*p.y));
              float thread=bell((max(check.x,check.y)-1.)/.063);
              float frontPanel=centre*smoothstep(1.018,1.055,p.y)*(1.-smoothstep(1.364,1.392,p.y));
              diffuseColor.rgb*=1.+frontPanel*.28*argyle;
              diffuseColor.rgb+=vec3(.061,.045,.031)*thread*frontPanel*detail;
            } else if (pattern==3.) {
              float pitch=p.y+.004*sin(26.*p.x)+.033*p.z;
              float stripe=smoothstep(.52,.69,cos(103.*pitch));
              diffuseColor.rgb*=1.-.38*stripe;
              diffuseColor.rgb+=vec3(.046,.041,.032)*bell((cos(103.*pitch)-.54)/.17)*detail;
            } else if (pattern==5.) {
              float yoke=1.-smoothstep(1.305,1.312,p.y);
              float piping=bell((p.y-1.306)/.003);
              diffuseColor.rgb*=.71+.29*yoke;
              diffuseColor.rgb+=vec3(.041,.035,.025)*piping*detail;
            } else {
              diffuseColor.rgb=mix(diffuseColor.rgb,.81*vPeopleTint, .46);
            }
            diffuseColor.rgb*=1.+.13*repeat;
          }
          if(part==3 && garment==5 && vLook>=${2*LOOKS}. && vMapUv.x<.997){
            float hem=1.-smoothstep(.005,.019,abs(p.y-.964));
            float cuff=1.-smoothstep(.014,.049,abs(p.y-.902));
            float weave=grain((p.xy+.26*p.z)*262.)*(1.-smoothstep(.0012,.006,length(fwidth(p))));
            diffuseColor.rgb*=.93+.14*weave-.217*cuff-.092*hem;
          }
          if(part==13){
            float stitch=bell((p.y-1.027)/.0017)+bell((p.y-1.069)/.0016);
            float grainScale=1.-smoothstep(.7,2.8,length(fwidth(p))*1000.);
            float fold=cos(57.*p.x+2.*sin(11.*p.y))+.67*sin(103.*p.x-3.*p.y);
            float stitchU=bell((abs(p.x)-.092)/.0012)*smoothstep(1.262,1.338,p.y)*(1.-smoothstep(1.353,1.381,p.y));
            float stitchV=bell((p.y-.976)/.0012)*smoothstep(.05,.075,p.z);
            float seam=(stitchU+stitchV)*(.6+.4*sin(992.*(p.x+p.y)));
            diffuseColor.rgb*=1.+.092*fold+.36*stitch+.34*seam+.15*grainScale*grain(p.xy*247.);
          }
          if (part==9) {
            vec3 q=p-vec3(-.252,.502,.012);
            float wrapping=sin(137.*(q.z+.55*q.y));
            float crease=bell(q.x/.005)*smoothstep(.082,.102,abs(q.z));
            float gusset=smoothstep(.067,.084,abs(q.z));
            float rim=smoothstep(.113,.116,q.y);
            float bar=bell((q.y-.026)/.017)+.79*bell((q.y+.002)/.003);
            float base=smoothstep(.087,.09,-q.y);
            float texture=grain(q.yz*264.);
            diffuseColor.rgb*=1.-.35*crease-.28*base-.35*rim+.16*texture;
            if(vCast.w<.34) diffuseColor.rgb*=1.-.41*bar;
            else if(vCast.w<.73) diffuseColor.rgb*=.914-.068*wrapping;
            else diffuseColor.rgb+=vec3(.024,.023,.017)*gusset;
            float seam=bell((q.y-.121)/.0013);
            float pleat=bell((q.y+.083-.91*abs(q.x))/.004)*smoothstep(.087,.102,abs(q.z));
            diffuseColor.rgb*=1.-.192*pleat;
            diffuseColor.rgb+=vec3(.051,.045,.037)*seam;
            int trim=int(vMapUv.y*8.+.5);
            if(trim==1) diffuseColor.rgb=vec3(.22,.131,.063);
            if(trim==2) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.037,.024,.014),.67);
            if(trim==3) diffuseColor.rgb*=.76;
            if(trim==4) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.655,.54),.71);
          }
          if (part==8) {
            float strap=vMapUv.y;
            float buckle=bell((p.y-1.281)/.012)*smoothstep(.035,.073,p.z);
            float rib=sin(p.y*371.)*sin((p.x+.41*p.z)*357.);
            float detail=1.-smoothstep(.001,.008,length(fwidth(p)));
            float outside=1.-smoothstep(-.261,-.197,p.z);
            float zipped=bell((p.y-1.32-.37*abs(p.x))/.004);
            float amp=1.-.61*buckle;
            float edge=smoothstep(.084,.098,abs(p.x));
            float pocket=1.-smoothstep(-.307,-.285,p.z);
            float tag=bell((p.x+.046)/.024)*bell((p.y-1.256)/.01);
            float base=1.-smoothstep(1.069,1.075,p.y);
            float piping=bell((p.y-1.08)/.002);
            vec3 accent=vCast.w<.43 ? vec3(.118,.072,.033) : vec3(.066,.076,.087);
            if(vCast.w<.68)diffuseColor.rgb=mix(diffuseColor.rgb,accent,.47*(1.-strap)*(base+.63*pocket));
            diffuseColor.rgb*=amp*(1.+detail*.165*rib-.26*strap-.23*edge*(1.-strap)-.36*zipped);
            diffuseColor.rgb+=vec3(.101,.094,.079)*(tag*outside+detail*(.27*piping+.71*buckle));
          }
          #endif
          if (part == 6 && garment == 4 && p.z > .056) {
            float width = min(.029,.014+.085*(1.44-p.y));
            float edge = abs(p.x) - min(width, p.y-1.144);
            vec3 silk = vec3(.073,.021,.032) * (1.+.19*sin(291.*(p.y-.52*p.x)));
            #ifdef TERMINAL_FORMS
            if (vLook<${LOOKS}. || vCast.y>.5) {
              vec3 dye=vCast.w<.33 ? vec3(.015,.036,.068) : vCast.w<.61 ?
                vec3(.053,.064,.042) : vec3(.101,.024,.036);
              float twill=.18*sin(281.*(p.y-.51*p.x));
              float stripe=bell((fract((p.y+.42*p.x)*24.)-.47)*15.);
              silk=dye*(1.+twill)+vec3(.086,.078,.056)*stripe*step(.47,vCast.w);
            }
            #endif
            silk += vec3(.37,.31,.24) * bell((p.y-1.216)/.002);
            diffuseColor.rgb = mix(diffuseColor.rgb, silk, 1.-smoothstep(-.002,.002,edge));
          }
          if (part == 5 && (garment == 0 || garment == 5)) {
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.54,.52,.47), 1.-smoothstep(.017,.022,p.y));
          }
          if (part == 3 || part == 4 || (part == 6 && garment == 1)) {
            fabricDetail(diffuseColor.rgb,normal);
            float filterWidth = length(fwidth(p));
            float textile = (1.-smoothstep(.004,.015,filterWidth))*closeup;
            // Woven shirting follows the rest pose. Staff retain their assigned uniform colours.
            #ifndef TERMINAL_FORMS
            if (part == 3 && vLook < ${LOOKS}. && garment == 2 && variety > .57) {
              vec2 weave = vec2(p.x+.7*p.z,p.y+.08*p.z) + .003*sin(32.*p.xy);
              vec2 repeatUV = fract(weave/.052)-.5;
              float stripe = bell(repeatUV.x*7.) + .77*bell(repeatUV.y*7.);
              float trim = bell((abs(repeatUV.x)-.22)*28.) + bell((abs(repeatUV.y)-.22)*28.);
              diffuseColor.rgb *= 1. + textile*(.16 - .39*stripe + .29*trim);
            }
            #endif
            if ((part == 3 || part == 6) && garment == 1 && p.z > .04) {
              float d = length(vec2(p.x, mod(p.y-.934,.086)-.043));
              float button = 1.-smoothstep(.005,.008,d);
              diffuseColor.rgb *= 1. + textile*(.25*fold((abs(p.x)-.017)/.003)-.42*bell((d-.008)/.003));
              diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.17,.116,.08),textile*button);
            }
            if (part == 3 && garment == 1 && p.z > .012) {
              float v = abs(p.x) - .252*(p.y - 1.246);
              diffuseColor.rgb *= 1.-textile*.28*bell((v-.003)/.003);
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.75,.707,.634), 1.-smoothstep(-.003,.001,v));
            }
            if (part == 3 && garment == 2) {
              float rib = smoothstep(1.45,1.46,p.y);
              diffuseColor.rgb *= 1.+rib*(.13*cos(870.*p.x)*textile-.24);
            }
            if (part == 4 && garment != 3) {
              float seam = abs(p.z+.011)/.0045;
              diffuseColor.rgb *= 1. + .34*textile*fold(seam);
            }
          }
          // Stitching and buttons on the front of the shirt. Fade to the atlas
          // as the diameter of a button drops below a pixel.
          if (buttonFront && part == 3) {
            vec3 p = vFigureRest;
            float front = smoothstep(.052,.097,p.z) * smoothstep(.94,.98,p.y) * (1. - smoothstep(1.316,1.329,p.y));
            float fade = 1. - smoothstep(.005,.012,fwidth(p.x));
            float d = length(vec2(p.x, mod(p.y-.947,.08)-.04));
            float button = 1. - smoothstep(.003,.006,d);
            diffuseColor.rgb *= 1. + front*fade*(.33*fold((p.x+.013)/.0035) - .38*bell((d-.006)/.002));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.38,.35,.29), front*fade*button);
          }
          #ifdef TERMINAL_CUT
          // Fitted pieces come from the commuter mesh. Rest-space seams stay
          // attached as elbows and knees bend. Filter out sub-pixel stitching.
          if (part == 1 && p.y < .925 && abs(p.x) > .13) {
            float tips = 1. - smoothstep(.742,.817,p.y);
            float finger = bell((p.y-.775)/.0037) + bell((p.y-.806)/.004);
            diffuseColor.rgb *= vec3(1.) + closeup*tips*vec3(.052,-.085,-.058);
            diffuseColor.rgb *= 1. - .12*closeup*finger;
          }
          if (part >= 3 && part <= 6) {
            float visible = closeup * (1.-smoothstep(.004,.016,length(fwidth(p))));
            float x = abs(p.x);
            if (part == 3) {
              if (buttonFront) {
                float weave = sin((p.x + p.z*.61 + .002*sin(46.*p.y)) * 509.);
                diffuseColor.rgb *= 1. + .076*visible*weave;
              }
              if (garment == 4) {
                float dist = length(vec2(p.x+.019, mod(p.y-1.061,.099)-.0495));
                float button = smoothstep(.008,.011, dist);
                float weight = step(.070,p.z)*step(.969,p.y)*step(p.y,1.145);
                diffuseColor.rgb *= 1. - .71 * weight * visible * (1.-button);
              }
              // Cuff facing and its twin-needle seam.
              float cuff = garment==0 ? .889 : garment==1 ? .874 : garment==2 ? .899 : garment==3 ? .896 : .885;
              float edge = p.y-cuff-.045;
              float sleeve = smoothstep(.171,.206,x);
              diffuseColor.rgb *= 1. + visible*sleeve*(.48*fold(edge/.004) - .14*step(edge,.0));
              if (garment==2 || garment==5) {
                float band = sleeve*(1.-smoothstep(.0,.004,edge));
                band += (1.-sleeve)*(1.-smoothstep(.0,.005,p.y-(garment==2 ? .998 : 1.033)));
                diffuseColor.rgb *= 1.+band*visible*(.18*cos(771.*(p.x+.69*p.z))-.12);
              }
            }
            if (part==4 && garment==3) {
              float pleat = p.x+.51*p.z;
              float fall = 1.-smoothstep(.54,.97,p.y);
              diffuseColor.rgb *= 1.+fall*(.17*cos(186.*pleat)-.12*cos(363.*pleat))*visible;
              diffuseColor.rgb *= 1.-.37*visible*bell((p.y-.57)/.004);
            }
            if (part==5) {
              bool runner = garment==0 || garment==2 || garment==5;
              float welt = p.y-.025+.003*smoothstep(.03,.10,p.z);
              vec3 leather = diffuseColor.rgb*.84 + vec3(.012,.009,.007);
              vec3 sole = runner ? vec3(.46,.445,.41) : vec3(.021,.016,.014);
              if (runner) {
                float counter = 1.-smoothstep(-.056,-.034,p.z);
                float panel = smoothstep(.13,.16,p.z)+counter;
                leather = mix(leather,leather*.79+.034,panel);
              }
              float seam = -.35*bell(welt/.003)+.32*bell((welt-.004)/.002);
              float stitch = bell((p.z+.55*p.y-.160)/.0028);
              diffuseColor.rgb = mix(sole,leather,smoothstep(-.001,.002,welt));
              diffuseColor.rgb *= 1.+visible*(seam-.44*stitch);
            }
            // These UVs mark the raised facing, pocket, braid, button, linen,
            // leather or silk trim. They still receive the bake's self-shadow.
            if (vMapUv.x > .998) {
              int trim = int((vMapUv.y-.71)/.03+.5);
              if (trim==0) diffuseColor.rgb = 1.19*diffuseColor.rgb+vec3(.009,.007,.006);
              if (trim==1) diffuseColor.rgb *= .58;
              if (trim==2) diffuseColor.rgb *= .92;
              if (trim==3) diffuseColor.rgb = vec3(.59,.39,.16);
              if (trim==4) diffuseColor.rgb = part==5 ? vec3(.47,.44,.395) : vec3(.74,.703,.628);
              if (trim==5) diffuseColor.rgb = part==5 ? diffuseColor.rgb*1.55+vec3(.012,.008,.005) : vec3(.030,.023,.022);
              if (trim==7) {
                // Dial lies on the outside of the wearer's left hand.
                vec2 dial = vec2(p.z-.005,p.y-(garment==2 ? .873 : .861));
                float minute = bell((dial.x+.50*dial.y)/.0008)*step(.0,dial.y)*step(dial.y,.011);
                float hour = bell((dial.y-.56*dial.x)/.0011)*step(.0,dial.x)*step(dial.x,.007);
                diffuseColor.rgb = vec3(.014,.023,.032) + vec3(.53,.42,.24)*visible*(minute+hour);
              }
              if (trim==6) diffuseColor.rgb = vec3(.099,.029,.041)*(1.+.21*sin(292.*(p.y+.52*p.x)));
            }
          }
          #endif
        }`);
  };
  return m;
}

// The same 3x4 skin matrices animate both the skinned foot and its contact on
// the pavement. Project the centre of the sole, not the ankle joint itself.
function soleComponent(data, i, x) {
  return data[i]*x + data[i+2]*.046 + data[i+3];
}
export function footContacts(THREE, anim, left, right, joints) {
  const { data, width } = library(THREE, true)[0].bones.image;
  const stride = width * 4, n = anim[0] % 100, start = Math.floor(anim[0] / 100);
  const t = anim[2] + crowdClock.value * anim[3], f = (t - Math.floor(t)) * n;
  const a = Math.floor(f), b = (a+1) % n, u = f-a;
  for (let s = 0; s < 2; s++) {
    const bone = s ? BONE_INDEX.footR : BONE_INDEX.footL;
    const point = s ? right : left, x = s ? -.102 : .102;
    for (let k = 0; k < 3; k++) {
      const i = start*stride + bone*12 + k*4;
      const lo = soleComponent(data, i + a*stride, x);
      point.setComponent(k, lo + u*(soleComponent(data, i+b*stride, x) - lo));
    }
  }
  if (!joints) return;
  for (let j = 0; j < joints.length; j++) {
    const name = silhouetteBones[j], rest = REST[name];
    const x = rest.x, y = rest.y + (name === 'head' ? .105 : 0), z = rest.z;
    for (let k = 0; k < 3; k++) {
      const i = start*stride + BONE_INDEX[name]*12 + k*4;
      const lo = i+a*stride, hi = i+b*stride;
      const l = data[lo]*x + data[lo+1]*y + data[lo+2]*z + data[lo+3];
      const h = data[hi]*x + data[hi+1]*y + data[hi+2]*z + data[hi+3];
      joints[j].setComponent(k, l + u*(h-l));
    }
  }
}

export const modelFor = hash => hash % crowdModels.length;
// the palette row and the look (js/people-look.js) a hash gives a person of model modelIndex
export function lookOf(modelIndex, hash, { street = false } = {}) {
  const row = hash % LOOKS, idx = street && !hasStreet ? fallback[modelIndex] : modelIndex;
  const m = (street ? streetModels : crowdModels)[modelIndex];
  const L = lookFor(m, idx * 7919 + row * 104729 + 1);
  return { row, look: street && hasStreet ? streetLook(m, row, L) : L };
}

// Street indices address streetModels. In the absence of the street bundle
// use the original driver slot, rather than the first visitor fallback.
export function crowdBatch(THREE, modelIndex, count, { far = false, rigid = false, street = false, driver = false } = {}) {
  if (driver) street = hasStreet;
  // A generic batch on the compact browser path has only the street meshes.
  // Keep legacy model indices usable without reading beyond the pose buffer.
  if (useMotion && !street) { street = true; modelIndex %= streetModels.length; }
  const entry = library(THREE, street)[modelIndex], { model, geometry: near, far: farGeo } = entry;
  const material = driver ? entry.driver ?? entry.rigid : rigid ? entry.rigid : entry.material;
  const tints = tintNames.map(() => new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3));
  const look = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  const anim = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  const levels = [near, farGeo].map(src => {
    const g = new THREE.BufferGeometry();
    g.setIndex(src.index);
    // Only submit extra fabric when someone in this draw actually wears it.
    if(src.userData.apronStart!=null)g.setDrawRange(0,src.userData.apronStart);
    for (const [k, a] of Object.entries(src.attributes)) g.setAttribute(k, a);
    tintNames.forEach((n, k) => g.setAttribute(n + 'Color', tints[k]));
    g.setAttribute('look', look); g.setAttribute('crowdAnim', anim);
    g.boundingBox = src.boundingBox; g.boundingSphere = src.boundingSphere;
    return g;
  });
  const mesh = new THREE.InstancedMesh(levels[far ? 1 : 0], material, count);
  mesh.name = 'People ' + model.name;
  mesh.userData.levels = levels;
  const color = new THREE.Color();
  // dress(j, hash, { shirt, pants }): the look of row hash % LOOKS; shirt and pants (hex) override top and legs
  function showAprons() {
    if(levels[0].drawRange.count!==Infinity) for(const g of levels)g.setDrawRange(0,Infinity);
  }
  function dress(j, hash, o = {}) {
    const apron = street && hasStreet && !o.sit && o.outfit?.apron===true && apronStyle(model.style);
    if(apron)showAprons();
    const bag = street && hasStreet && !o.sit && o.outfit?.bag === true && carryType(model) === 9;
    const { row, look: L } = lookOf(modelIndex, bag ? bagRows[hash % bagRows.length] : hash, { street });
    const uniform = street && hasStreet && !bag && (o.shirt != null || o.pants != null);
    look.setX(j, row + (apron ? 2*LOOKS : uniform ? LOOKS : 0));
    color.setHex(o.shirt ?? L.top); tints[0].setXYZ(j, color.r, color.g, color.b);
    color.setHex(o.pants ?? L.legs); tints[1].setXYZ(j, color.r, color.g, color.b);
    look.needsUpdate = true; for (const t of tints) t.needsUpdate = true;
    return L;
  }
  // clip: 'walk' | 'idle' | 'sit'; pace scales the clip's own speed.
  function play(j, clip, phase, pace = 1) {
    const c = model.clips[clip];
    anim.setXYZW(j, c.start * 100 + c.frames, anim.getY(j), phase, pace / c.duration);
    anim.needsUpdate = true;
  }
  // A browsing shopper turns slowly left and right by up to `radians`.
  function browse(j, radians) { anim.setY(j, radians); anim.needsUpdate = true; }
  return { mesh, model, tints, look, anim, levels, dress, play, browse, showAprons };
}
