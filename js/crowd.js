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
import { addCarry, carryType, gripAdjustment } from './people-carry.js';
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
const [manifest, bin, streetFiles] = await Promise.all([
  read('people.json'), read('people.bin'),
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
    if (data.version === 2 && data.models?.length && data.models.every(m => carryType(m) && fits(m) && fits(m.far))) STREET = data;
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
export const streetModels = hasStreet ? STREET.models.map(withClips) : fallback.map(i => crowdModels[i]);
const atlases = isFile || hasStreet ? [] : await Promise.all(crowdModels.map(paintedAtlas));

// Seconds since load, shared by every crowd material.
export const crowdClock = { value: 0 };
export const tintNames = ['top', 'bottom'];
export const LOOKS = 256;                       // palette rows per model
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
        turn('forearm', -1.08, 0, -.315 * sign);
        turn('hand', -.30, -1.00 * sign, .02 * sign);
      }
    }
  }
}
function bonesOf(THREE, street, driver = false) {
  let frames = new Float32Array(bin, MAN.anim, MAN.frames * MAN.bones * 12);
  if (street) {
    frames = frames.slice();
    if (!driver) standingPose(THREE, frames);
    seatedPose(THREE, frames, driver);
  }
  const bones = new THREE.DataTexture(frames, MAN.bones * 3, MAN.frames, THREE.RGBAFormat, THREE.FloatType);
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
      const shade = new Uint8Array(dressed.attributes.position.count).fill(255);
      if (bakedShade) shade.set(new Uint8Array(occlusion, shadeOffsets.get(part.position), part.vertexCount));
      dressed.setAttribute('localShade', new THREE.BufferAttribute(shade, 1, true));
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
    const data = new Float32Array((MAN.frames + run.n) * stride);
    data.set(old.data);
    for (let f = 0; f < run.n; f++) {
      rig.root.position.fromArray(run.p, f * 3);
      for (let j = 0; j < names.length; j++) {
        rig.bones[names[j]].quaternion.fromArray(run.q, (f * names.length + j) * 4).normalize();
      }
      rig.root.updateMatrixWorld(true);
      for (let j = 0; j < MAN.bones; j++) {
        m.multiplyMatrices(rig.list[j].matrixWorld, rig.skeleton.boneInverses[j]).transpose();
        data.set(m.elements.slice(0, 12), (MAN.frames + f) * stride + j * 12);
      }
    }
    // All crowd materials keep the same texture reference. Reallocate GPU
    // storage for the extra rows before making the new clip selectable.
    entry.bones.dispose();
    entry.bones.image = { data, width: old.width, height: MAN.frames + run.n };
    entry.bones.needsUpdate = true;
    return { start: MAN.frames, frames: run.n, stride: run.stride };
  }).catch(error => { console.warn('달리기 동작을 불러오지 못했습니다.', error); });
}

// rigid: no terrain lift per vertex (js/banpo_relief.js), for a person whose parent already stands on the relief
function material(THREE, bones, palette, map, rigid, carry, style, driver = false) {
  const street = !!carry;
  // A cutout only for hair tiles. The body and clothing are opaque in the same instanced draw.
  const m = new THREE.MeshLambertMaterial({ map, ...(street ? { alphaTest: .43 } : {}) });
  m.name = rigid ? 'people (rigid)' : street ? 'street people (midseason)' : 'people';
  m.defines = { STREET_FIGURE: '', ...(rigid ? { BANPO_RIGID: 1 } : {}) };   // lit by the street lamps at night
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
        float crowdCycle = fract(crowdAnim.z + crowdTime * crowdAnim.w) * crowdFrames;
        float crowdBlend = fract(crowdCycle);
        mat4 crowdA = crowdSkin(crowdStart + floor(crowdCycle));
        mat4 crowdB = crowdSkin(crowdStart + mod(floor(crowdCycle) + 1.0, crowdFrames));
        mat3 limbRotation = mat3(crowdA) * (1.0 - crowdBlend) + mat3(crowdB) * crowdBlend;
        objectNormal = normalize(limbRotation * objectNormal);
        int peopleRole = int(role + 0.5);
        vFigureRest = position;
        vPeopleRole = role;
        ${carry === 9 ? 'if (peopleRole == 9) objectNormal = normalize(mix(normal, objectNormal, .2));' : ''}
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
        vec3 offsetFace = vec3(position.x*(.081*proportions.x+.102*jaw*proportions.y),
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
        // Reserved rows dress staff without luggage. Seated poses always have empty hands.
        bool hasCarry = peopleRow < ${LOOKS} && peopleRow % 7 >= 5 && crowdStart != ${MAN.clips.sit.start}.0;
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
        if (peopleRole == 9) {
          vec3 offset = position - vec3(-.202, .785, .012);
          transformed += .8 * (offset - limbRotation * offset);
        }` : ''}
        if (peopleRole >= 8 && !hasCarry) transformed = vec3(0.);
        ` : ''}
        transformed = crowdTurn * transformed;
        vPeopleGrey = peopleRole >= 2 ? 1.0 : 0.0;
        ${street ? `if (peopleRole >= 8) {
          vPeopleGrey = -1.0;
          vPeopleTint = texelFetch(peoplePalette, ivec2(4, peopleRow), 0).rgb * (2.0 * uv.x);
        } else` : ''}
        if (peopleRole == 3) vPeopleTint = topColor;
        else if (peopleRole == 4) vPeopleTint = bottomColor;
        else if (peopleRole == 0) vPeopleTint = ${street ? 'pigment * mix(vec3(1.), texelFetch(peoplePalette, ivec2(0, peopleRow), 0).rgb, .52)' : 'vec3(1.0)'};
        else {
          int col = peopleRole == 1 ? 0 : peopleRole == 2 ? 1 : peopleRole == 5 ? 2 : peopleRole == 6 ? 3 : 4;
          vPeopleTint = texelFetch(peoplePalette, ivec2(col, peopleRow), 0).rgb;
        }
        ${street ? 'vPeopleTint *= localShade;' : ''}
        `);
    shader.fragmentShader = `varying float vPeopleRole;
varying vec3 vPeopleTint;
varying float vPeopleGrey;
` + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if (vPeopleGrey < 0.) diffuseColor = vec4(vPeopleTint, 1.);
        else diffuseColor.rgb = mix(diffuseColor.rgb, vec3(diffuseColor.r * 2.0), vPeopleGrey) * vPeopleTint;`);
    if (street) shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', surfacePars + `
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
          float roots = mix(-.080,height,frontal) - .033*frontal*side + .002*sin(88.*head.x);
          float lock = grain(head.xy*vec2(232.,53.));
          if (garment == 1) roots -= .006*smoothstep(.018,.052,abs(head.x-.012));
          float wisps = grain(vec2(head.x*874.-head.y*334., head.y*94.));
          float cover = smoothstep(roots-.006,roots+.003,h+.003*lock+.0027*wisps);
          float ears = smoothstep(.064,.076,abs(head.x))*(1.-smoothstep(.005,.020,h))*smoothstep(-.026,-.005,head.z);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.026,.019,.017)*(1.+lock+.53*wisps), cover*(1.-ears));
        }
        if (abs(vPeopleRole-7.) < .5) {
          vec2 mm = (vMapUv-.5)*40. - vec2(0.,-.51);
          float r = length(mm);
          float aa = clamp(fwidth(r)*.52,.23,2.8);
          float iris = 1.-smoothstep(6.28-aa,6.28+aa,r);
          float pupil = 1.-smoothstep(2.8-aa,2.8+aa,r);
          float radial = grain(normalize(mm+.0001)*28.);
          vec3 amber = mix(vec3(.014,.008,.007),vec3(.088,.048,.022),
            (.75+.35*radial)*bell((r-4.1)/1.3));
          amber *= 1.-.36*smoothstep(-1.,4.,mm.y);
          vec3 sclera = vec3(.55,.49,.46)*(1.-.73*smoothstep(4.,14.,r));
          sclera *= 1.-.53*smoothstep(-1.,3.6,mm.y);
          vec3 eye = mix(sclera,mix(amber,vec3(.004,.003,.004),pupil),iris);
          float glint = bell(length(mm-vec2(-1.9,1.8))/.74)
                       + .33*bell(length(mm-vec2(1.4,1.6))/.64);
          diffuseColor = vec4(eye+vec3(.89,.92,1.)*glint,1.);
        }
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
            base*=1. - .09*temple-.22*nape-.24*socket*front;
            base*=vec3(1.)+front*(cheek*vec3(.064,-.03,-.04)
              + orbital*vec3(.01,-.15,-.16));
            if (front>0. && x>8. && x<62. && y>8. && y<36.) {
              float arch = 18.6 + 2.9*bell((x-40.)/13.) - 4.*bell((x-59.)/6.)
                + 1.8*sin(float(garment)*1.68+p.x*19.);
              float thickness = (man ? 3.76 : 3.32)*(1.-.75*smoothstep(37.,59.,x));
              float u = y-arch;
              float rake = mix(.17,1.44,smoothstep(12.,46.,x));
              float strands = grain(vec2(x*1.45-u*rake-.05*u*u,u*.18));
              strands+=.43*grain(vec2(x*.94-u*rake*.46,.22*u));
              float roots = bell((u+.74*strands)/thickness) * smoothstep(8.5,20.,x+.98*strands)
                *(1.-smoothstep(42.,59.,x));
              base=mix(base,vec3(.033,.027,.023),min(.97,roots*((man?1.02:.90)+.31*strands)));
            }
            float mandible = smoothstep(65.,110.,-y) * smoothstep(5.,52.,x);
            float cheekLight = bell((x-36.)/17.)*bell((y+19.)/11.);
            float softFold = bell((y-6.8+.021*(x-32.)*(x-32.))/1.24)*bell((x-32.)/12.);
            base *= 1. + front*(.064*cheekLight-.11*mandible-.17*softFold);
            float crease = y + 8.1 - .013*(x-34.)*(x-34.);
            float smile = x-18.+.49*(y+45.);
            float under = bell((crease+.34*rough)*.87)*bell((x-33.)/14.);
            float foldLine = bell(smile*.72)*bell((y+61.)/17.);
            base*=1.-front*skinDetail*((.13+.37*age)*under+.31*age*foldLine);
            if (age>.3 && front>0.) {
              float bend=y+.65*rough-1.34*sin(x*.124);
              float wrinkle=bell((bend-35.)/.74)+bell((bend-43.)/.84);
              base*=1.-.20*wrinkle*age*skinDetail*bell(x/39.);
            }
            // Highlights and soft shadow on the nasal wings, orbital fold,
            // philtrum and lip. Pigment is attached to the head vertices.
            float scale = 120./(garment==0 ? 113. : garment==2 ? 114. : garment==4 ? 116. : garment==1 ? 108. : 110.);
            float dy = y*scale - 4.15*smoothstep(14.,66.,-y);
            float sideNose = bell((x-18.2)/3.6) * bell((dy+42.)/6.);
            float ridge = bell((x-10.6)/5.) * bell((dy+23.)/15.);
            float tip = bell(x/6.)*bell((dy+39.)/5.6);
            float ala = bell((x-14.2)/3.9) * bell((dy+42.)/3.4);
            float bridge = bell(x/4.6)*bell((dy+25.)/13.);
            float pit = bell((x-10.)/4.3)*bell((dy+47.-.28*(x-10.))/2.1);
            float brow = bell((x-29.)/17.)*bell((dy-11.)/6.);
            float alarFold = bell((x-20.5+.14*(dy+43.))*.76) * bell((dy+42.)/5.);
            float bevel = bell((x-32.)/12.)*bell((y+7.)/2.3);
            base*=1.+front*(.06*bridge+.10*brow+.13*bevel-.17*alarFold-.15*sideNose-.11*ridge-.62*pit);
            base+=front*vec3(.056,.050,.049)*(tip+.83*ala);
            float lip = bell((dy+75.)/1.5)*bell((x-7.)/8.);
            float shine = .82+grain(p.xy*vec2(800.,280.));
            base+=front*vec3(.043,.034,.033)*shine*lip;
            diffuseColor.rgb = base;
            vec2 skin = p.xy + p.z * vec2(.41,.22);
            float pores = grain(skin*1040.) * (1.-smoothstep(.0004,.002,length(fwidth(p))));
            diffuseColor.rgb *= 1. + .21*pores + .12*grain(skin*145.)+.044*grain(skin*57.);
            vec3 viewDir = normalize(vViewPosition);
            vec3 h = normalize(viewDir+vec3(-.34,.66,.76));
            totalEmissiveRadiance += vec3(.071,.063,.059)*pow(max(0.,dot(normal,h)),27.)
              *smoothstep(.0,.35,ambientLightColor.r)*closeup;
          }
          if (part == 1) {
            complexion(diffuseColor.rgb);
            // The upper neck joins the newly sculpted jaw. Compensate
            // for the older skin atlas's baked-in neck shadow.
            float neck = smoothstep(1.385,1.525,p.y);
            bool tailored = garment==1 || garment==2 || garment==5;
            vec3 neckLight = tailored ? vec3(1.33,1.31,1.49) : vec3(1.12,1.08,1.16);
            diffuseColor.rgb *= mix(vec3(1.),neckLight,neck);
          }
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
          if (part == 6 && garment == 4 && p.z > .056) {
            float width = min(.029,.014+.085*(1.44-p.y));
            float edge = abs(p.x) - min(width, p.y-1.144);
            vec3 silk = vec3(.073,.021,.032) * (1.+.19*sin(291.*(p.y-.52*p.x)));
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
            if (part == 3 && vLook < ${LOOKS}. && garment == 2 && variety > .57) {
              vec2 weave = vec2(p.x+.7*p.z,p.y+.08*p.z) + .003*sin(32.*p.xy);
              vec2 repeatUV = fract(weave/.052)-.5;
              float stripe = bell(repeatUV.x*7.) + .77*bell(repeatUV.y*7.);
              float trim = bell((abs(repeatUV.x)-.22)*28.) + bell((abs(repeatUV.y)-.22)*28.);
              diffuseColor.rgb *= 1. + textile*(.16 - .39*stripe + .29*trim);
            }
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
  const entry = library(THREE, street)[modelIndex], { model, geometry: near, far: farGeo } = entry;
  const material = driver ? entry.driver ?? entry.rigid : rigid ? entry.rigid : entry.material;
  const tints = tintNames.map(() => new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3));
  const look = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  const anim = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  const levels = [near, farGeo].map(src => {
    const g = new THREE.BufferGeometry();
    g.setIndex(src.index);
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
  function dress(j, hash, o = {}) {
    const { row, look: L } = lookOf(modelIndex, hash, { street });
    look.setX(j, row + (street && hasStreet && (o.shirt != null || o.pants != null) ? LOOKS : 0));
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
  return { mesh, model, tints, look, anim, levels, dress, play, browse };
}
