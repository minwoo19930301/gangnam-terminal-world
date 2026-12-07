// Instanced, GPU-skinned people from the baked CC0 Quaternius characters
// (assets/models/pedestrians, tools/bake_pedestrians.mjs). One draw per character
// model; every instance picks its clip (walk, idle, sit), phase, pace and colours.
const base = new URL('../assets/models/pedestrians/', import.meta.url);
async function read(name) {
  const at = new URL(name, base);
  if (at.protocol === 'file:') {
    const b = await (await import('node:fs/promises')).readFile(at);
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  }
  return (await fetch(at)).arrayBuffer();
}
const [manifest, bin] = await Promise.all([read('crowd.json'), read('crowd.bin')]);
export const crowdModels = JSON.parse(new TextDecoder().decode(manifest)).models;

// Seconds since load, shared by every crowd material.
export const crowdClock = { value: 0 };
export const tintNames = ['top', 'bottom', 'hair', 'skin'];

const libraries = new WeakMap();
function library(THREE) {
  if (libraries.has(THREE)) return libraries.get(THREE);
  const lib = crowdModels.map(m => {
    const n = m.vertexCount, view = (T, at, len) => new T(bin, at, len);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(view(Float32Array, m.position, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(view(Int8Array, m.normal, n * 3), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(view(Uint8Array, m.color, n * 3), 3, true));
    g.setAttribute('role', new THREE.BufferAttribute(view(Uint8Array, m.role, n), 1));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(view(Uint8Array, m.skinIndex, n * 4), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(view(Uint8Array, m.skinWeight, n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(view(m.index32 ? Uint32Array : Uint16Array, m.index, m.indexCount), 1));
    g.computeBoundingBox(); g.computeBoundingSphere();
    // Grow the bounds to cover any pose, so culling never clips a swinging arm.
    g.boundingSphere.radius = Math.max(g.boundingSphere.radius, 1.1);
    const frames = m.clips.walk.frames + m.clips.idle.frames + m.clips.sit.frames;
    const bones = new THREE.DataTexture(view(Float32Array, m.anim, frames * m.bones * 12), m.bones * 3, frames, THREE.RGBAFormat, THREE.FloatType);
    bones.needsUpdate = true;
    return { model: m, geometry: g, material: material(THREE, bones) };
  });
  libraries.set(THREE, lib);
  return lib;
}

function material(THREE, bones) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = shader => {
    shader.uniforms.crowdBones = { value: bones };
    shader.uniforms.crowdTime = crowdClock;
    shader.vertexShader = `attribute vec4 skinIndex;
attribute vec4 skinWeight;
attribute float role;
// x first frame * 100 + frames, y browsing sway (radians), z phase (cycles), w cycles per second.
// Packed: a vertex shader has 16 attribute slots and the instance matrix takes four.
attribute vec4 crowdAnim;
${tintNames.map(n => `attribute vec3 ${n}Color;`).join('\n')}
uniform highp sampler2D crowdBones;
uniform float crowdTime;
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
        objectNormal = normalize(mat3(crowdA) * objectNormal * (1.0 - crowdBlend) + mat3(crowdB) * objectNormal * crowdBlend);
        // Browsing: a slow look along the display, a few seconds each way.
        float crowdYaw = crowdAnim.y * sin(crowdTime * .33 + crowdAnim.z * 6.2832);
        mat3 crowdTurn = mat3(cos(crowdYaw), 0.0, -sin(crowdYaw), 0.0, 1.0, 0.0, sin(crowdYaw), 0.0, cos(crowdYaw));
        objectNormal = crowdTurn * objectNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = crowdTurn * mix((crowdA * vec4(position, 1.0)).xyz, (crowdB * vec4(position, 1.0)).xyz, crowdBlend);`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        if (role == 1.0) vColor.rgb = topColor;
        else if (role == 2.0) vColor.rgb = bottomColor;
        else if (role == 3.0) vColor.rgb = hairColor;
        else if (role == 4.0) vColor.rgb = skinColor;`);
  };
  return m;
}

// Seoul in December: dark padded coats and wool, some camel, beige and a few colours.
const tops = [0x161616,0x1b1f2a,0x262626,0x2b3a55,0xb08a5a,0x8c6a45,0x55575c,0x3d4048,0x6b2230,0x2e3b2a,0xe9e4da,0x9aa3ad,
  0x4b3a33,0xf2f2f2,0x9b2c2c,0xc9b28a,0x3b6ea8,0x7a5aa0,0x2f5e5a,0xd9cbb3];
const bottoms = [0x1e2430,0x2b2b2b,0x4a4a55,0x22314f,0x7a6a55,0xc8bba4,0x3a3a3a,0x5d6b7a,0x111111,0x6b5a4a];
const hairs = [0x15110e,0x231a14,0x3a2a1e,0x1c1c1c,0x5a4636,0x8a8a86,0x2a2420,0x0d0b0a];
const skins = [0xe0b896,0xd8ab84,0xecc8a6,0xe6bf9b,0xd2a17c,0xf0d0b4];

export const modelFor = hash => hash % crowdModels.length;

// count instances of one character model.
export function crowdBatch(THREE, modelIndex, count) {
  const { model, geometry: src, material } = library(THREE)[modelIndex];
  const g = new THREE.BufferGeometry();
  g.setIndex(src.index);
  for (const [k, a] of Object.entries(src.attributes)) g.setAttribute(k, a);
  g.boundingBox = src.boundingBox; g.boundingSphere = src.boundingSphere;
  const tints = tintNames.map(n => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    g.setAttribute(n + 'Color', a);
    return a;
  });
  const anim = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  g.setAttribute('crowdAnim', anim);
  const mesh = new THREE.InstancedMesh(g, material, count);
  mesh.name = 'People ' + model.name;
  const color = new THREE.Color();
  function dress(j, hash, o = {}) {
    [o.shirt ?? tops[(hash >>> 3) % tops.length], o.pants ?? bottoms[hash % bottoms.length],
      hairs[(hash >>> 11) % hairs.length], skins[(hash >>> 7) % skins.length]]
      .forEach((hex, k) => { color.setHex(hex); tints[k].setXYZ(j, color.r, color.g, color.b); });
    for (const t of tints) t.needsUpdate = true;
  }
  // clip: 'walk' | 'idle' | 'sit'; pace scales the clip's own speed.
  function play(j, clip, phase, pace = 1) {
    const c = model.clips[clip];
    anim.setXYZW(j, c.start * 100 + c.frames, anim.getY(j), phase, pace / c.duration);
    anim.needsUpdate = true;
  }
  // A browsing shopper turns slowly left and right by up to `radians`.
  function browse(j, radians) { anim.setY(j, radians); anim.needsUpdate = true; }
  return { mesh, model, tints, anim, dress, play, browse };
}
