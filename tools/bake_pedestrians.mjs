// Bake the CC0 Quaternius pedestrians (assets/models/pedestrians/source/*.glb) for instanced drawing.
// Each character becomes one merged mesh in metres (feet at y=0, facing +z) with its material colours as
// vertex colours, a clothing role per vertex, four bone influences, and its Walk, Idle and Sitting clips
// sampled into 3x4 bone matrices. The game skins every instance on the GPU from those matrices.
// usage: node tools/bake_pedestrians.mjs
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'assets/models/pedestrians');
// man_b (shorts) is left out: the scene is set in December.
const MODELS = ['man_a', 'man_longsleeve', 'man_suit', 'woman', 'woman_casual', 'woman_dress'];
const HEIGHT = 1.74, RIG_HEIGHT = 4.81; // the men's idle height in rig units
const FRAMES = { walk: 32, idle: 32, sit: 8 };
// Material names → role: 1 upper garment, 2 trousers or skirt, 3 hair, 4 skin. 0 keeps its colour.
const ROLES = [[1, /^(Shirt2?|Jacket|LightJacket|Dress)$/], [2, /^Pants$/], [3, /^(Hair2?|HairBase)$/], [4, /^Skin$/]];

const chunks = [], models = [];
let byteOffset = 0;
function push(typed) {
  const pad = (4 - byteOffset % 4) % 4;
  if (pad) { chunks.push(Buffer.alloc(pad)); byteOffset += pad; }
  const at = byteOffset;
  chunks.push(Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength));
  byteOffset += typed.byteLength;
  return at;
}

for (const name of MODELS) {
  const file = fs.readFileSync(path.join(DIR, 'source', name + '.glb'));
  const gltf = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);
  const skinned = [];
  scene.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); });
  const skeleton = skinned[0].skeleton;
  if (skinned.some(m => m.skeleton.bones.length !== skeleton.bones.length || m.skeleton.bones.some((b, i) => b !== skeleton.bones[i])))
    throw new Error(name + ': meshes do not share one skeleton');
  const clip = re => gltf.animations.find(a => re.test(a.name));
  const clips = { walk: clip(/_Walk$/), idle: clip(/_Idle$/), sit: clip(/_Sitting$/) };
  for (const [k, c] of Object.entries(clips)) if (!c) throw new Error(name + ': no ' + k + ' clip');

  // Merge every primitive in bind space (bindMatrix applied), so one set of bone matrices skins all of them.
  const pos = [], nor = [], col = [], role = [], si = [], sw = [], idx = [], detail = [];
  const p = new THREE.Vector3(), n = new THREE.Vector3(), normalBind = new THREE.Matrix3();
  for (const m of skinned) {
    const g = m.geometry, base = pos.length / 3;
    normalBind.getNormalMatrix(m.bindMatrix);
    const color = m.material.color, r = (ROLES.find(([, re]) => re.test(m.material.name)) || [0])[0];
    for (let i = 0; i < g.attributes.position.count; i++) {
      p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m.bindMatrix);
      n.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(normalBind).normalize();
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
      // Linear colour, as glTF COLOR_0: Three reads vertex colours without conversion.
      col.push(Math.round(color.r * 255), Math.round(color.g * 255), Math.round(color.b * 255));
      role.push(r); detail.push(m.material.name === 'Details');
      const w = [0, 1, 2, 3].map(k => g.attributes.skinWeight.getComponent(i, k)), sum = w.reduce((a, b) => a + b, 0) || 1;
      for (let k = 0; k < 4; k++) { si.push(g.attributes.skinIndex.getComponent(i, k)); sw.push(Math.round(w[k] / sum * 255)); }
    }
    const index = g.index ? g.index.array : Array.from({ length: g.attributes.position.count }, (_, i) => i);
    // The modelled eyes and brows read as dots at walking distance: leave them out.
    if (/^(Eyes?|Eyebrows)$/.test(m.material.name)) continue;
    for (const v of index) idx.push(base + v);
  }

  // Sample a clip: bone matrix = bone world * bone inverse, then scale to HEIGHT and stand on y=0.
  // Bone world matrices act on bind-space vertices and land in the glTF scene (Y up), not the Z-up armature.
  const mixer = new THREE.AnimationMixer(scene), rootInverse = new THREE.Matrix4();
  const bones = skeleton.bones.length, boneInverses = skeleton.boneInverses;
  function sample(c, frames, out, normalise) {
    mixer.stopAllAction();
    const action = mixer.clipAction(c); action.reset().play();
    const mats = [];
    for (let f = 0; f < frames; f++) {
      mixer.setTime(c.duration * f / frames);
      scene.updateMatrixWorld(true);
      for (let b = 0; b < bones; b++) mats.push(new THREE.Matrix4().multiplyMatrices(rootInverse, skeleton.bones[b].matrixWorld).multiply(boneInverses[b]));
    }
    return mats;
  }
  const walk = sample(clips.walk, FRAMES.walk), idle = sample(clips.idle, FRAMES.idle), sit = sample(clips.sit, FRAMES.sit);
  // Size and floor from the idle pose; facing from the eyes, which sit in front of the skull.
  const box = new THREE.Box3(), skinnedAt = (mats, frame, i, out) => {
    out.set(0, 0, 0);
    p.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    for (let k = 0; k < 4; k++) { const w = sw[i * 4 + k] / 255; if (w) out.addScaledVector(p.clone().applyMatrix4(mats[frame * bones + si[i * 4 + k]]), w); }
    return out;
  };
  const q = new THREE.Vector3();
  for (let i = 0; i < pos.length / 3; i++) box.expandByPoint(skinnedAt(idle, 0, i, q));
  const size = box.getSize(new THREE.Vector3());
  // The longer horizontal side of the idle pose is the shoulder line; it decides the facing axis.
  const eyes = skinned.find(m => /^Eyes?$/.test(m.material.name));
  let fx = 0, fz = 0, ne = 0;
  if (eyes) for (let i = 0; i < pos.length / 3; i++) if (col[i * 3] === Math.round(eyes.material.color.r * 255) && role[i] === 0) { skinnedAt(idle, 0, i, q); fx += q.x; fz += q.z; ne++; }
  const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
  // Characters are modelled square to an axis: snap the measured facing to it.
  const yaw = ne ? Math.round(Math.atan2(fx / ne - cx, fz / ne - cz) / (Math.PI / 2)) * Math.PI / 2 : 0;
  // One scale for the whole set (shared rig units), so women stay a little shorter than men.
  const s = HEIGHT / RIG_HEIGHT;
  const fix = new THREE.Matrix4().makeRotationY(-yaw).multiply(new THREE.Matrix4().makeScale(s, s, s))
    .multiply(new THREE.Matrix4().makeTranslation(-cx, -box.min.y, -cz));
  // Walking pace from how far a foot travels along the body axis in one cycle.
  const footBone = skeleton.bones.findIndex(b => /foot/i.test(b.name) && /(L|left)/i.test(b.name));
  let speed = 1.3;
  if (footBone >= 0) {
    const zs = []; const f = new THREE.Vector3(), fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    for (let k = 0; k < FRAMES.walk; k++) { f.setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(walk[k * bones + footBone], new THREE.Matrix4().copy(boneInverses[footBone]).invert())); zs.push(f.dot(fwd) * s); }
    speed = 2 * (Math.max(...zs) - Math.min(...zs)) / clips.walk.duration;
  }
  // 'Details' mixes buttons with the eyes: drop whatever of it sits on the head.
  const onHead = new Uint8Array(pos.length / 3);
  for (let i = 0; i < pos.length / 3; i++) onHead[i] = detail[i] && skinnedAt(idle, 0, i, q).applyMatrix4(fix).y > HEIGHT * .86 ? 1 : 0;
  for (let t = idx.length - 3; t >= 0; t -= 3) if (onHead[idx[t]] || onHead[idx[t + 1]] || onHead[idx[t + 2]]) idx.splice(t, 3);
  const anim = new Float32Array((FRAMES.walk + FRAMES.idle + FRAMES.sit) * bones * 12);
  [...walk, ...idle, ...sit].forEach((m, i) => {
    const e = new THREE.Matrix4().multiplyMatrices(fix, m).elements; // column-major
    // rows 0..2 of the 3x4 matrix
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) anim[i * 12 + r * 4 + c] = e[c * 4 + r];
  });
  const vertexCount = pos.length / 3;
  models.push({
    name, vertexCount, indexCount: idx.length, bones, speed: +speed.toFixed(3),
    clips: { walk: { start: 0, frames: FRAMES.walk, duration: +clips.walk.duration.toFixed(4) },
      idle: { start: FRAMES.walk, frames: FRAMES.idle, duration: +clips.idle.duration.toFixed(4) },
      sit: { start: FRAMES.walk + FRAMES.idle, frames: FRAMES.sit, duration: +clips.sit.duration.toFixed(4) } },
    position: push(new Float32Array(pos)), normal: push(new Int8Array(nor.map(v => Math.round(v * 127)))),
    color: push(new Uint8Array(col)), role: push(new Uint8Array(role)),
    skinIndex: push(new Uint8Array(si)), skinWeight: push(new Uint8Array(sw)),
    index: push(vertexCount > 65535 ? new Uint32Array(idx) : new Uint16Array(idx)), index32: vertexCount > 65535,
    anim: push(anim),
  });
  console.log(name.padEnd(16), 'verts', vertexCount, 'tris', idx.length / 3, 'bones', bones, 'height', size.y.toFixed(2), '→', HEIGHT, 'yaw', (yaw * 180 / Math.PI).toFixed(0), 'speed', speed.toFixed(2));
}
fs.writeFileSync(path.join(DIR, 'crowd.bin'), Buffer.concat(chunks));
fs.writeFileSync(path.join(DIR, 'crowd.json'), JSON.stringify({ license: 'CC0 1.0, Quaternius (via poly.pizza)', models }, null, 1));
console.log('crowd.bin', byteOffset, 'bytes');
