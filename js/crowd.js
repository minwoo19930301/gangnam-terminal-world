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
import { decodeStreetMeshes, streetMesh, streetSewing, streetStyle } from './seoul-wardrobe.js';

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
const [manifest, bin, streetBytes] = await Promise.all([read('people.json'), read('people.bin'), read('seoul-wardrobe.bin').catch(() => null)]);
const MAN = JSON.parse(new TextDecoder().decode(manifest));
const streetMeshes = decodeStreetMeshes(MAN.models, streetBytes);
// every model shares the rig and the clips: give each the fields the walkers and visitors read
export const crowdModels = MAN.models.map((m) => ({ ...m, clips: MAN.clips, bones: MAN.bones, speed: MAN.speed }));
// the painted atlases, decoded before the first frame (in a page only)
const atlases = isFile ? [] : await Promise.all(crowdModels.map(async (m) => {
  const blob = await (await fetch(new URL(m.atlas, base))).blob();
  return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}));

// Seconds since load, shared by every crowd material.
export const crowdClock = { value: 0 };
export const tintNames = ['top', 'bottom'];
export const LOOKS = 256;                       // palette rows per model
export const FAR_LOD = 45;                      // metres: the simplified mesh beyond this (the source's FAR_IN 46)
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
function geometryOf(THREE, g, top, street) {
  const n = g.vertexCount, view = (T, at, len) => new T(bin, at, len), geo = new THREE.BufferGeometry();
  const pos = view(Float32Array, g.position, n * 3);
  const fit = street ? streetMesh(pos, street) : null;
  geo.setAttribute('position', new THREE.BufferAttribute(fit?.pos ?? (top === 'parka' ? flattenBelly(pos, view(Uint8Array, g.role, n), n) : pos), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(fit?.normal ?? view(Int8Array, g.normal, n * 3), 3, true));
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
const lin = (THREE, c, hex) => c.setHex(hex);   // (THREE.Color.setHex converts sRGB to the working linear space)
function library(THREE) {
  if (libraries.has(THREE)) return libraries.get(THREE);
  const bones = new THREE.DataTexture(new Float32Array(bin, MAN.anim, MAN.frames * MAN.bones * 12), MAN.bones * 3, MAN.frames, THREE.RGBAFormat, THREE.FloatType);
  bones.needsUpdate = true;
  const c = new THREE.Color(), s = new THREE.Color();
  const lib = crowdModels.map((m, mi) => {
    // the palette: per look, the skin as a multiplier of the painted one, then hair, shoes, accent and bag colours
    const pal = new Float32Array(PAL.length * LOOKS * 4);
    for (let r = 0; r < LOOKS; r++) {
      const L = lookFor(m, mi * 7919 + r * 104729 + 1);   // (lookOf's seed for row r)
      PAL.forEach((k, j) => {
        lin(THREE, c, L[k]);
        if (k === 'skin') { s.setRGB(...m.skinMean); c.r /= s.r; c.g /= s.g; c.b /= s.b; }
        pal.set([c.r, c.g, c.b, 1], (r * PAL.length + j) * 4);
      });
    }
    const palette = new THREE.DataTexture(pal, PAL.length, LOOKS, THREE.RGBAFormat, THREE.FloatType);
    palette.needsUpdate = true;
    let map = null;
    if (atlases[mi]) {
      map = new THREE.Texture(atlases[mi]); map.colorSpace = THREE.SRGBColorSpace; map.flipY = false;
      map.anisotropy = 4; map.needsUpdate = true;
    }
    // (rigid: the same material for a person carried by something that already stands on the terrain, made on demand)
    const entry = { model: m, geometry: geometryOf(THREE, m, m.top), far: geometryOf(THREE, m.far, m.top), material: material(THREE, bones, palette, map) };
    Object.defineProperty(entry, 'rigid', { get() { return this._rigid ??= material(THREE, bones, palette, map, true); } });
    Object.defineProperty(entry, 'street', { get() {
      if (!streetMeshes) return null;
      return this._street ??= {
        near: geometryOf(THREE, m, m.top, streetMeshes[mi][0]),
        far: geometryOf(THREE, m.far, m.top, streetMeshes[mi][1]),
        material: material(THREE, bones, palette, map, false, streetSewing(streetStyle(m.name))),
      };
    } });
    return entry;
  });
  libraries.set(THREE, lib);
  return lib;
}

// rigid: no terrain lift per vertex (js/banpo_relief.js), for a person whose parent already stands on the relief
function material(THREE, bones, palette, map, rigid = false, sewing = 0) {
  const m = new THREE.MeshLambertMaterial({ map });
  m.name = rigid ? 'people (rigid)' : 'people';
  m.defines = { STREET_FIGURE: '', ...(rigid ? { BANPO_RIGID: 1 } : {}) };   // lit round its sides by the street lamps at night (js/night-lighting.js)
  m.customProgramCacheKey = () => 'people' + (map ? 'm' : '') + (rigid ? 'r' : '') + (sewing ? 's' : '');
  const clothVarying = sewing ? 'varying vec4 vStreetCloth;\nvarying vec4 vStreetHemTint;\n' : '';
  const clothVS = sewing ? `uniform float streetSewing;
float streetSleeveBone(float i) {
  return step(6.5, i) * (1.0 - step(9.5, i)) + step(14.5, i) * (1.0 - step(17.5, i));
}
` : '';
  const clothFR = sewing ? `uniform float streetSewing;
float clothLine(float d, float width) {
  float aa = clamp(fwidth(d), .001, .020);
  return (1.0 - smoothstep(width, width + aa, abs(d))) * (1.0 - smoothstep(.010, .040, aa));
}
float clothShade(vec4 p) {
  float x = abs(p.x), y = p.y, z = p.z;
  float front = smoothstep(.050, .13, z), torso = 1.0 - smoothstep(.155, .235, x);
  float mid = smoothstep(.80, .99, y) * (1.0 - smoothstep(1.36, 1.47, y));
  float zip = clothLine(x, .0035) * mid * front;
  if (p.w > 2.5 && p.w < 3.5) {
    if (streetSewing < 2.5) {
      // Quilted channels, still visible under a street lamp but softly filtered past a few metres.
      float pitch = streetSewing < 1.5 ? .083 : .105;
      float channel = abs(fract((y + .015 * x) / pitch) - .5) * pitch;
      float top = (1.0 - smoothstep(1.34, 1.47, y)) * smoothstep(streetSewing < 1.5 ? .88 : .47, streetSewing < 1.5 ? 1.02 : .58, y);
      return 1.0 - (.17 * clothLine(channel, .003) * top * torso + .20 * zip);
    }
    if (streetSewing < 3.5) {
      float lapel = clothLine(x - (.042 + (y - 1.13) * .34), .007) * smoothstep(1.13, 1.20, y) * (1.0 - smoothstep(1.40, 1.48, y)) * front;
      return 1.0 - .16 * lapel - .095 * zip;
    }
    return 1.0 - .11 * zip;
  }
  if (p.w > 3.5 && p.w < 4.5) {
    float crease = clothLine(x - .096, .0035) * smoothstep(.16, .31, y) * (1.0 - smoothstep(.68, .87, y));
    return 1.0 - .11 * crease * smoothstep(.024, .090, z);
  }
  return 1.0;
}
` : '';
  m.onBeforeCompile = shader => {
    shader.uniforms.crowdBones = { value: bones };
    shader.uniforms.crowdTime = crowdClock;
    shader.uniforms.peoplePalette = { value: palette };
    if (sewing) shader.uniforms.streetSewing = { value: sewing };
    shader.vertexShader = `attribute vec4 skinIndex;
attribute vec4 skinWeight;
attribute float role;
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
${clothVarying}${clothVS}mat4 crowdBone(float bone, float frame) {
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
        objectNormal = normalize(mat3(crowdA) * objectNormal * (1.0 - crowdBlend) + mat3(crowdB) * objectNormal * crowdBlend);
        // Browsing: a slow look along the display, a few seconds each way.
        float crowdYaw = crowdAnim.y * sin(crowdTime * .33 + crowdAnim.z * 6.2832);
        mat3 crowdTurn = mat3(cos(crowdYaw), 0.0, -sin(crowdYaw), 0.0, 1.0, 0.0, sin(crowdYaw), 0.0, cos(crowdYaw));
        objectNormal = crowdTurn * objectNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = crowdTurn * mix((crowdA * vec4(position, 1.0)).xyz, (crowdB * vec4(position, 1.0)).xyz, crowdBlend);
        // the colour of this vertex's role: skin multiplies the painted skin, the others multiply a grey shade
        int peopleRole = int(role + 0.5), peopleRow = int(look + 0.5);
        vPeopleGrey = peopleRole >= 2 ? 1.0 : 0.0;
        ${sewing ? 'vStreetCloth = vec4(position, role); vStreetHemTint = vec4(bottomColor, 0.0);' : ''}
        if (peopleRole == 3) vPeopleTint = topColor;
        else if (peopleRole == 4) vPeopleTint = bottomColor;
        else if (peopleRole == 0) vPeopleTint = vec3(1.0);
        else {
          int col = peopleRole == 1 ? 0 : peopleRole == 2 ? 1 : peopleRole == 5 ? 2 : peopleRole == 6 ? 3 : 4;
          vPeopleTint = texelFetch(peoplePalette, ivec2(col, peopleRow), 0).rgb;
        }
        ${sewing ? `if (streetSewing < 1.5 && (peopleRole == 3 || peopleRole == 4)) {
          // The stock painted mesh splits a few trouser triangles into its shirt role.
          // On cropped jackets define a level waistband, except along elbows/wrists.
          float sleeve = dot(skinWeight, vec4(streetSleeveBone(skinIndex.x), streetSleeveBone(skinIndex.y),
            streetSleeveBone(skinIndex.z), streetSleeveBone(skinIndex.w)));
          vStreetHemTint.a = smoothstep(.10, .55, sleeve) * (peopleRole == 3 ? 1.0 : -1.0);
          vPeopleTint = topColor;
        }` : ''}`);
    shader.fragmentShader = `varying vec3 vPeopleTint;
varying float vPeopleGrey;
${clothVarying}${clothFR}` + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec3 streetTint = vPeopleTint;
        ${sewing ? `if (streetSewing < 1.5 && vStreetCloth.w > 2.5 && vStreetCloth.w < 4.5) {
          float hem = smoothstep(.895, .925, vStreetCloth.y);
          float topPct = mix(hem, step(0.0, vStreetHemTint.a), abs(vStreetHemTint.a));
          streetTint = mix(vStreetHemTint.rgb, vPeopleTint, topPct);
        }` : ''}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(diffuseColor.r * 2.0), vPeopleGrey) * streetTint;
        ${sewing ? 'diffuseColor.rgb *= clothShade(vStreetCloth);' : ''}`);
  };
  return m;
}

export const modelFor = hash => hash % crowdModels.length;
// the palette row and the look (js/people-look.js) a hash gives a person of model modelIndex
export function lookOf(modelIndex, hash) {
  const row = hash % LOOKS;
  return { row, look: lookFor(crowdModels[modelIndex], modelIndex * 7919 + row * 104729 + 1) };
}

// count instances of one person model. far: draw the simplified mesh (the walkers keep a near and a far batch apart;
// the visitors' batches carry both meshes in userData.lod and js/kit.js swaps them by distance).
// rigid: the material without the per-vertex terrain lift (a person in a car: js/drive/driver.js).
export function crowdBatch(THREE, modelIndex, count, { far = false, rigid = false, street = false } = {}) {
  const entry = library(THREE)[modelIndex], { model } = entry;
  const fit = street && !rigid ? entry.street : null;
  const near = fit?.near ?? entry.geometry, farGeo = fit?.far ?? entry.far;
  const material = rigid ? entry.rigid : (!far && fit?.material) || entry.material;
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
    const { row, look: L } = lookOf(modelIndex, hash);
    look.setX(j, row);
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
