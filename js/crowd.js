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
    if (data.version === 1 && data.models?.length && data.models.every(m => carryType(m) && fits(m) && fits(m.far))) STREET = data;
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
// The stock driver uses slot 0. Load the remaining stock textures only for a failed street bundle.
const [streetImage, driverImage, portraits, occlusion] = await Promise.all([
  streetAtlas(), isFile ? null : paintedAtlas(crowdModels[0]), streetAtlas('street-portraits.jpg'),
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
// x,y,width on the existing 1344px atlas; last component is the portrait index.
const faceTiles = {
  shirt: [1122,450,220,0], cardigan: [899,899,442,1], knit: [3,3,442,0],
  blouse: [899,899,442,1], suit: [450,674,220,2], stripe: [899,899,442,1],
};
const hasStreet = !!STREET && (isFile || !!streetImage);
export const streetModels = hasStreet ? STREET.models.map(withClips) : fallback.map(i => crowdModels[i]);
const atlases = isFile ? [] : hasStreet ? [driverImage] :
  await Promise.all(crowdModels.map((m, i) => i ? paintedAtlas(m) : driverImage));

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
// The driver's baked arms reach forward. For seated visitors start at the baked
// clavicle and chain joint-local turns, keeping every other part of the clip intact.
function restingArms(THREE, frames) {
  const { start, frames: count } = MAN.clips.sit;
  for (let f = start; f < start + count; f++) {
    const offset = name => (f * MAN.bones + BONE_INDEX[name]) * 12;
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
      turn('upperarm', -.09, 0, -.025 * sign);
      turn('forearm', -1.08, 0, -.315 * sign);
      turn('hand', -.30, -1.00 * sign, .02 * sign);
    }
  }
}
function bonesOf(THREE, street) {
  let frames = new Float32Array(bin, MAN.anim, MAN.frames * MAN.bones * 12);
  if (street) {
    frames = frames.slice();
    standingPose(THREE, frames);
    restingArms(THREE, frames);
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
  const faces = street ? atlasOf(THREE, portraits) : null;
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
      material: material(THREE, bones, palette, map, false, carry, m.style, faces),
    };
    Object.defineProperty(entry, 'rigid', { get() { return this._rigid ??= material(THREE, bones, palette, map, true, carry, m.style, faces); } });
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
function material(THREE, bones, palette, map, rigid, carry, style, faces) {
  const street = !!carry;
  // A cutout only for eyebrows/hair tiles. The body and clothing are opaque in the same instanced draw.
  const m = new THREE.MeshLambertMaterial({ map, ...(street ? { alphaTest: .43 } : {}) });
  m.name = rigid ? 'people (rigid)' : street ? 'street people (midseason)' : 'people';
  m.defines = { STREET_FIGURE: '', ...(rigid ? { BANPO_RIGID: 1 } : {}) };   // lit by the street lamps at night
  m.customProgramCacheKey = () => 'people' + (map ? 'm' : '') + (rigid ? 'r' : '') + (street ? carry + 's' : '');
  m.onBeforeCompile = shader => {
    shader.uniforms.crowdBones = { value: bones };
    shader.uniforms.crowdTime = crowdClock;
    shader.uniforms.peoplePalette = { value: palette };
    if (street) {
      shader.uniforms.eyeHeight = { value: {shirt:1.662,cardigan:1.674,knit:1.668,blouse:1.668,suit:1.645,stripe:1.672}[style] };
      shader.uniforms.buttonFront = { value: style === 'shirt' || style === 'blouse' };
      shader.uniforms.garment = { value: ['shirt','cardigan','knit','blouse','suit','stripe'].indexOf(style) };
      shader.uniforms.faceTile = { value: new THREE.Vector4(...faceTiles[style]) };
      if (faces) shader.uniforms.portraits = { value: faces };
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
        // Keep eye sockets, brows, hair and face together through skinning.
        // Seeded jaw width, cheekbones and chin length vary within each mesh.
        vLook = look;
        vec3 proportions = fract((look + 1.) * vec3(.7548777,.5698403,.438581)) - .5;
        float head = smoothstep(1.49,1.575,position.y);
        float jaw = 1. - smoothstep(1.57,1.657,position.y);
        vec3 offsetFace = vec3(position.x*(.125*proportions.x+.17*jaw*proportions.y),
          (position.y-1.66)*.088*proportions.z, .007*jaw*proportions.z);
        // Close only the lid rim and iris together. Leave brows and glasses fixed.
        float lid = position.y - eyeHeight;
        float blinkTime = fract(crowdTime * (.22 + .06*proportions.x) + look*.482);
        float blink = 1. - smoothstep(.002,.023,abs(blinkTime-.5));
        if (peopleRole < 2) {
          float eye = smoothstep(.040,.062,position.z) * (1.-smoothstep(.013,.023,abs(abs(position.x)-.031)));
          offsetFace.y -= blink * eye * (1.-smoothstep(.008,.023,abs(lid))) * (lid+.001);
        }
        transformed += limbRotation * (head * offsetFace);
        // Reserved rows dress staff without luggage. Seated poses always have empty hands.
        bool hasCarry = peopleRow < ${LOOKS} && peopleRow % 7 >= 5 && crowdStart != ${MAN.clips.sit.start}.0;
        peopleRow %= ${LOOKS};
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
        else if (peopleRole == 0) vPeopleTint = vec3(1.0);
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
        uniform vec4 faceTile;
        ${faces ? 'uniform sampler2D portraits;' : ''}
        void main() {`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vViewPosition.z < 15.) {
          int part = int(vPeopleRole + .5);
          vec3 p = vFigureRest;
          float closeup = 1. - smoothstep(5.,13.,vViewPosition.z);
          float variety = fract(vLook * .61803);
          if (part == 0) {
            // Corneal reflection only where the dark iris is exposed.
            vec2 light = (vec2(abs(p.x+.0018)-.031,p.y-eyeHeight-.002) * vec2(740.,810.));
            float glint = exp(-dot(light,light)) * smoothstep(.03,.32,ambientLightColor.r);
            diffuseColor.rgb = diffuseColor.rgb * vec3(.58,.92,1.05) + vec3(.012,.012,.013);
            totalEmissiveRadiance += vec3(.65,.71,.78) * (glint * closeup);
          }
          if (part == 1) {
            ${faces ? `
            // A skin UV square is rotated clockwise on MPFB's base mesh.
            vec2 uv = ((vMapUv*1344.-faceTile.xy)/faceTile.z-vec2(.75,.375))*4.;
            vec2 bounds = min(uv,1.-uv);
            float blend = smoothstep(.005,.065,min(bounds.x,bounds.y)) * smoothstep(1.50,1.55,p.y);
            vec2 sampleAt = vec2(uv.x,(uv.y+faceTile.w)/3.);
            vec3 detail = texture2D(portraits,sampleAt).rgb;
            diffuseColor.rgb = mix(diffuseColor.rgb, detail*vPeopleTint, blend*closeup);
            float lipstick = bell((uv.x-.635)/.045)*bell((uv.y-.566)/.075)*closeup;
            diffuseColor.rgb *= 1. - vec3(.08,.39,.30) * lipstick * (.46+.53*variety);
            ` : ''}
            complexion(diffuseColor.rgb);
          }
          if (part == 2) {
            vec2 root = vec2(p.x + p.z*.61 + .014*sin(34.*p.y+18.*p.x),p.y);
            float lock = grain(root*vec2(218.,40.));
            float fibre = grain(root*vec2(975.,60.))*(1.-smoothstep(.001,.004,length(fwidth(p))));
            diffuseColor.rgb *= 1. + (.83*lock + .75*fibre)*closeup;
            totalEmissiveRadiance += strandSheen(normal, normalize(vViewPosition)) * (.85 + lock);
          }
          if (part == 3 || part == 4 || (part == 6 && garment == 1)) {
            fabricDetail(diffuseColor.rgb,normal);
            float filterWidth = length(fwidth(p));
            float textile = (1.-smoothstep(.004,.015,filterWidth))*closeup;
            // Woven shirting follows the rest pose. Staff retain their assigned uniform colours.
            if (part == 3 && vLook < ${LOOKS}. && garment < 3 && variety > .57) {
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
export function footContacts(THREE, anim, left, right) {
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
}

export const modelFor = hash => hash % crowdModels.length;
// the palette row and the look (js/people-look.js) a hash gives a person of model modelIndex
export function lookOf(modelIndex, hash, { street = false } = {}) {
  const row = hash % LOOKS, idx = street && !hasStreet ? fallback[modelIndex] : modelIndex;
  const m = (street ? streetModels : crowdModels)[modelIndex];
  const L = lookFor(m, idx * 7919 + row * 104729 + 1);
  return { row, look: street && hasStreet ? streetLook(m, row, L) : L };
}

// A shared material and batched near/far meshes. Street indices address only streetModels;
// the seated driver keeps the stock rig and hand placement.
export function crowdBatch(THREE, modelIndex, count, { far = false, rigid = false, street = false } = {}) {
  const entry = library(THREE, street)[modelIndex], { model, geometry: near, far: farGeo } = entry;
  const material = rigid ? entry.rigid : entry.material;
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
