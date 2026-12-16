// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/characters/ps2.js (meshesOf: the skin renumbered onto the game's skeleton; bakeFingers: the hands posed
// once and made rigid), src/characters/crowd.js (bake: the distant mesh simplified by vertex clustering) and
// src/characters/specs.js (who each pedestrian is). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Bakes the source's pedestrians (MakeHuman base meshes fitted, dressed and painted in Blender; CC0, see
// assets/models/people/CREDITS.md) for the instanced, GPU-skinned crowd of js/crowd.js:
//  - the mesh on the 22 body bones of js/character/rig.js (the fingers posed relaxed and made rigid with the hand)
//  - a role per vertex (skin, hair, top, legs, shoes, accent, bag, or 0: keeps its painted colour), found per triangle
//    from the body part it is skinned to and the colours of the source's spec for that person
//  - the atlas re-painted for recolouring: skin keeps its colour (the game multiplies it toward another skin tone),
//    every other role becomes a grey shade (its light and folds) the game multiplies by the person's colour; blue and
//    green irises are painted dark brown
//  - a far mesh (vertex clustering, a few hundred triangles) with the same attributes
//  - the CMU motion capture of js/character (walk, idle) and a seated pose, sampled into 3x4 bone matrices
// Changes for the source: the source poses its people on the CPU every frame; here every pose is baked once and the
// GPU skins every instance. Only 18 of the source's 76 people are used: dry weather, no hard hats or hi-vis.
// usage: node tools/bake_people.mjs [--src ../GTA-Times-Square] [--debug <dir>]
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url'; import zlib from 'node:zlib';
import * as THREE from 'three';
import { makeRig, BONES as RIG_BONES, BONE_INDEX } from '../js/character/rig.js';
import { fingerQuats, fingerBoneName } from '../js/character/fingers.js';
import { leadPose, restPose } from '../js/character/lead-pose.js';
import { CLIPS } from '../js/character/mocap.js';

const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const SRC = path.resolve(ROOT, arg('src', '../GTA-Times-Square'));
const DEBUG = arg('debug', null);
const OUT = path.join(ROOT, 'assets/models/people');
const { PEDS } = await import(url.pathToFileURL(path.join(SRC, 'src/characters/specs.js')).href);

// Who is brought over (source variant numbers; 56.. are the dry twins of people under an umbrella)
export const PICK = [56, 58, 10, 11, 14, 16, 22, 38, 40, 41, 43, 62, 66, 67, 68, 69, 74, 6];
const NB = 22;                                  // body bones: hips .. toeR (rig.js order)
const ROLE = { fixed: 0, skin: 1, hair: 2, top: 3, legs: 4, shoes: 5, accent: 6, bag: 7 };
const FRAMES = { walk: 24, idle: 64, sit: 4 };   // (each under 100: js/crowd.js packs start * 100 + frames)
const WALK_V = 1.3;                              // m/s the walk is baked at (between the slow and the normal walk clip)
const CELL_XZ = 0.075, CELL_Y = 0.165;           // far mesh clustering (src/characters/crowd.js)

// ---------------- PNG (8-bit RGB / RGBA, not interlaced) ----------------
function pngDecode(buf) {
  let p = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; if (data[8] !== 8 || data[12]) throw new Error('png: 8-bit, not interlaced only'); }
    else if (type === 'IDAT') idat.push(data); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : ct === 0 ? 1 : 0; if (!bpp) throw new Error('png colour type ' + ct);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = new Uint8Array(w * h * 4), prev = new Uint8Array(stride), cur = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0, x = row[i];
      let v;
      if (f === 0) v = x; else if (f === 1) v = x + a; else if (f === 2) v = x + b; else if (f === 3) v = x + ((a + b) >> 1);
      else { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      cur[i] = v & 255;
    }
    for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) out[(y * w + x) * 4 + k] = k < 3 ? cur[x * bpp + (bpp === 1 ? 0 : k)] : bpp === 4 ? cur[x * 4 + 3] : 255;
    prev.set(cur);
  }
  return { w, h, data: out };
}
function crc32(b) { let c = ~0; for (let i = 0; i < b.length; i++) { c ^= b[i]; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }
function pngEncodeRGB(w, h, rgba) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {   // filter 1 (sub) on every row
    raw[y * (w * 3 + 1)] = 1;
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
      const v = rgba[(y * w + x) * 4 + k], left = x ? rgba[(y * w + x - 1) * 4 + k] : 0;
      raw[y * (w * 3 + 1) + 1 + x * 3 + k] = (v - left) & 255;
    }
  }
  const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, 'ascii'); data.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------- glb ----------------
function readGlb(file) {
  const b = fs.readFileSync(file), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl).toString()), bin = b.subarray(20 + jl + 8);
  const acc = (i) => {
    const a = j.accessors[i], bv = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], off = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const T = { 5126: Float32Array, 5123: Uint16Array, 5121: Uint8Array, 5125: Uint32Array }[a.componentType];
    const src = new T(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + a.count * n * T.BYTES_PER_ELEMENT));
    if (!a.normalized || T === Float32Array) return { a: src, n };
    const s = T === Uint16Array ? 65535 : 255, f = new Float32Array(src.length); for (let k = 0; k < src.length; k++) f[k] = src[k] / s; return { a: f, n };
  };
  const prim = j.meshes[0].primitives[0], at = prim.attributes, skin = j.skins[0];
  const joints = skin.joints.map((ni) => j.nodes[ni].name);
  const img = j.images[0], ibv = j.bufferViews[img.bufferView];
  return {
    pos: acc(at.POSITION).a, nrm: acc(at.NORMAL).a, uv: acc(at.TEXCOORD_0).a, ji: acc(at.JOINTS_0).a, jw: acc(at.WEIGHTS_0).a, index: acc(prim.indices).a,
    joints, png: Buffer.from(bin.subarray(ibv.byteOffset || 0, (ibv.byteOffset || 0) + ibv.byteLength)),
  };
}

// ---------------- colour helpers ----------------
const s2l = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const l2s = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const hexLin = (h) => [s2l(((h >> 16) & 255) / 255), s2l(((h >> 8) & 255) / 255), s2l((h & 255) / 255)];
const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
// how far a painted colour is from a spec colour, allowing for the occlusion and folds painted over it
function colourDist(p, c) {
  const lp = lum(p) + 1e-4, lc = lum(c) + 1e-4, k = Math.log(lp / lc);
  const sp = p[0] + p[1] + p[2] + 1e-4, sc = c[0] + c[1] + c[2] + 1e-4;
  const ch = Math.hypot(p[0] / sp - c[0] / sc, p[1] / sp - c[1] / sc, p[2] / sp - c[2] / sc);
  // chroma counts for less in very dark colours (it is noise there)
  const dark = Math.min(1, Math.max(lp, lc) / 0.02);
  return ch * 3 * dark + Math.max(0, Math.abs(k) - 0.45) * 0.5 + Math.abs(k) * 0.22;
}

// ---------------- parts ----------------
const PART_OF = (name) => {
  if (name === 'head') return 'head';
  if (name === 'neck') return 'neck';
  if (/^hand|^[ft][LR]/.test(name)) return 'hand';
  if (/^(thigh|shin)/.test(name)) return 'leg';
  if (/^(foot|toe)/.test(name)) return 'foot';
  return 'torso';
};
// what each body part may wear, with a cost against the less likely ones (a camel coat and a shadowed skin are
// close in colour: the part decides)
const PART_ROLES = {
  head: { skin: 0, hair: 0, accent: 0.1 },
  hood: { skin: 0, hair: 0, accent: 0.1, top: 0.15 },
  neck: { skin: 0, top: 0, hair: 0.3, accent: 0.1 },
  torso: { top: 0, accent: 0.15, bag: 0.15, legs: 0.3 },
  torsoLong: { top: 0, accent: 0.15, bag: 0.15, hair: 0.3, legs: 0.3 },
  hand: { skin: 0, top: 0.3, bag: 0.2, accent: 0.3 },
  leg: { legs: 0, top: 0.05, bag: 0.3, skin: 0.6 },
  foot: { shoes: 0, sole: 0, legs: 0.2 },
};
function candidates(spec) {
  const c = [];
  const add = (role, hex) => { if (hex != null) c.push({ role, col: hexLin(hex), hex }); };
  add('skin', spec.skin); add('hair', spec.hair?.color); add('top', spec.top.color); add('top', spec.top.trim);
  add('legs', spec.legs.color); add('shoes', spec.shoes.color); add('sole', spec.shoes.sole); add('accent', spec.hatColor);
  add('accent', spec.scarf); add('accent', spec.gloves); add('bag', spec.pack?.color); add('bag', spec.carry?.color); add('fixed', spec.top.tie);
  add('lips', 0xb4605a); add('lips', 0x96463f);   // painted lips keep their colour
  return c;
}

// ---------------- the fingers posed relaxed and made rigid with the hand (src/characters/ps2.js bakeFingers) ----------------
function rigidFingers(pos, nrm, ji, jw) {
  const rig = makeRig(), inv = rig.skeleton.boneInverses;
  for (const [n, s] of [['L', 1], ['R', -1]]) { const q = fingerQuats('relaxed', s); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) rig.bones[fingerBoneName(n, i, k)].quaternion.copy(q[i * 3 + k]); }
  rig.root.updateMatrixWorld(true);
  const M = rig.list.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, inv[i]));
  const finger = rig.list.map((b) => /^[ft][LR]/.test(b.name)), handOf = rig.list.map((b) => (/^[ft]L/.test(b.name) ? BONE_INDEX.handL : /^[ft]R/.test(b.name) ? BONE_INDEX.handR : -1));
  const p = new THREE.Vector3(), q = new THREE.Vector3(), acc = new THREE.Vector3(), accN = new THREE.Vector3(), t = new THREE.Vector3(), m3 = new THREE.Matrix3();
  for (let i = 0; i < pos.length / 3; i++) {
    let any = false; for (let k = 0; k < 4; k++) if (jw[i * 4 + k] > 0 && finger[ji[i * 4 + k]]) any = true;
    if (!any) continue;
    p.fromArray(pos, i * 3); q.fromArray(nrm, i * 3); acc.set(0, 0, 0); accN.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w = jw[i * 4 + k]; if (!w) continue; const b = ji[i * 4 + k];
      acc.addScaledVector(t.copy(p).applyMatrix4(M[b]), w); accN.addScaledVector(t.copy(q).applyMatrix3(m3.setFromMatrix4(M[b])), w);
      if (finger[b]) ji[i * 4 + k] = handOf[b];
    }
    acc.toArray(pos, i * 3); accN.normalize().toArray(nrm, i * 3);
  }
  // merge slots that now name the same bone
  for (let i = 0; i < ji.length / 4; i++) for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (jw[i * 4 + b] > 0 && ji[i * 4 + a] === ji[i * 4 + b]) { jw[i * 4 + a] += jw[i * 4 + b]; jw[i * 4 + b] = 0; ji[i * 4 + b] = 0; }
}

// ---------------- one person ----------------
function bakePerson(v) {
  const spec = PEDS[v], g = readGlb(path.join(SRC, 'public/assets/characters', 'ped' + v + '.glb'));
  const nv = g.pos.length / 3, map = g.joints.map((n) => BONE_INDEX[n] ?? 0);
  const ji = new Uint8Array(nv * 4), jw = new Float32Array(nv * 4);
  for (let i = 0; i < nv * 4; i++) { ji[i] = map[g.ji[i]]; jw[i] = g.jw[i]; }
  const pos = Float32Array.from(g.pos), nrm = Float32Array.from(g.nrm);
  rigidFingers(pos, nrm, ji, jw);
  for (let i = 0; i < nv * 4; i++) if (ji[i] >= NB) throw new Error('ped' + v + ': a bone past the body');
  const tex = pngDecode(g.png), W = tex.w, H = tex.h, T = tex.data;
  const texel = (u, vv) => { const x = Math.min(W - 1, Math.max(0, Math.floor(u * W))), y = Math.min(H - 1, Math.max(0, Math.floor(vv * H))), o = (y * W + x) * 4; return [s2l(T[o] / 255), s2l(T[o + 1] / 255), s2l(T[o + 2] / 255)]; };
  const dom = (i) => { let b = 0, bw = -1; for (let k = 0; k < 4; k++) if (jw[i * 4 + k] > bw) { bw = jw[i * 4 + k]; b = ji[i * 4 + k]; } return b; };
  const cand = candidates(spec), idx = g.index, nt = idx.length / 3;
  // a role for every triangle: the painted colour inside it against the spec colours its body part may wear
  const triRole = new Uint8Array(nt), triPart = [];
  const BARY = [[1 / 3, 1 / 3], [0.6, 0.2], [0.2, 0.6], [0.2, 0.2], [0.45, 0.45], [0.1, 0.45], [0.45, 0.1]];
  for (let t = 0; t < nt; t++) {
    const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2];
    const votes = {}; for (const i of [a, b, c]) { const p = PART_OF(RIG_BONES[dom(i)][0]); votes[p] = (votes[p] || 0) + 1; }
    const part = Object.entries(votes).sort((x, y) => y[1] - x[1])[0][0]; triPart.push(part);
    const allowed = PART_ROLES[part === 'head' && spec.top.hoodUp ? 'hood' : part === 'torso' && spec.hair?.style === 'long' && [a, b, c].some((i) => /^(spine3|clav)/.test(RIG_BONES[dom(i)][0])) ? 'torsoLong' : part], col = [0, 0, 0];
    for (const [s, r] of BARY) { const q = 1 - s - r, p = texel(g.uv[a * 2] * s + g.uv[b * 2] * r + g.uv[c * 2] * q, g.uv[a * 2 + 1] * s + g.uv[b * 2 + 1] * r + g.uv[c * 2 + 1] * q); for (let k = 0; k < 3; k++) col[k] += p[k] / BARY.length; }
    let best = 'fixed', bd = 1.3;
    for (const cd of cand) { if (!(cd.role in allowed) && cd.role !== 'fixed' && !(cd.role === 'lips' && part === 'head' && col[0] > 2.4 * col[1] && lum(col) > 0.05)) continue; const d = colourDist(col, cd.col) + (allowed[cd.role] || 0); if (d < bd) { bd = d; best = cd.role; } }
    triRole[t] = best === 'sole' || best === 'lips' ? ROLE.fixed : ROLE[best];
  }
  // vertices split where triangles of different roles meet
  const key = new Map(), P = [], N = [], UV = [], R = [], SI = [], SW = [], I = [];
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
    const i = idx[t * 3 + k], r = triRole[t], kk = i * 8 + r;
    let o = key.get(kk);
    if (o === undefined) {
      o = P.length / 3; key.set(kk, o);
      P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); N.push(nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2]); UV.push(g.uv[i * 2], g.uv[i * 2 + 1]); R.push(r);
      const w = [0, 1, 2, 3].map((q) => jw[i * 4 + q]), sum = w.reduce((x, y) => x + y, 0) || 1, wi = w.map((x) => Math.round(x / sum * 255));
      wi[wi.indexOf(Math.max(...wi))] += 255 - wi.reduce((x, y) => x + y, 0);
      for (let q = 0; q < 4; q++) { SI.push(ji[i * 4 + q]); SW.push(wi[q]); }
    }
    I.push(o);
  }
  // the atlas: every texel takes the role of the triangle it lies in
  const texRole = new Int16Array(W * H).fill(-1);
  for (let t = 0; t < nt; t++) {
    const pts = [0, 1, 2].map((k) => [g.uv[idx[t * 3 + k] * 2] * W - 0.5, g.uv[idx[t * 3 + k] * 2 + 1] * H - 0.5]);
    const [[x0, y0], [x1, y1], [x2, y2]] = pts, den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(den) < 1e-9) continue;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1, y2))); y <= Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2))); y++)
      for (let x = Math.max(0, Math.floor(Math.min(x0, x1, x2))); x <= Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2))); x++) {
        const l0 = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / den, l1 = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / den, l2 = 1 - l0 - l1;
        if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
        if (texRole[y * W + x] < 0 || triRole[t] === ROLE.skin) texRole[y * W + x] = triRole[t] + (triPart[t] === 'head' ? 16 : 0);
      }
  }
  const src = {}; for (const cd of cand) if (!(cd.role in src) && cd.role !== 'fixed' && cd.role !== 'sole' && cd.role !== 'lips') src[cd.role] = cd.col;
  // what each role is actually painted at: the median light of its texels (the spec's colour is only where the painter
  // started; hair and coats came out lighter), and the mean colour of the face's skin (the game multiplies it)
  const NAMES = Object.keys(ROLE), byRole = {}, skinSum = [0, 0, 0]; let skinN = 0;
  for (let i = 0; i < W * H; i++) {
    const tr = texRole[i]; if (tr < 0) continue; const r = tr & 15, p = [s2l(T[i * 4] / 255), s2l(T[i * 4 + 1] / 255), s2l(T[i * 4 + 2] / 255)];
    (byRole[r] ||= []).push(lum(p));
    if (r === ROLE.skin && tr >= 16 && colourDist(p, src.skin) < 0.6) { for (let k = 0; k < 3; k++) skinSum[k] += p[k]; skinN++; }
  }
  const median = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const roleLum = Object.fromEntries(Object.entries(byRole).map(([r, a]) => [r, Math.max(1e-4, median(a))]));
  const skinMean = skinN ? skinSum.map((x) => x / skinN) : src.skin;
  const out = new Uint8Array(W * H * 4), have = new Uint8Array(W * H), eyeLin = hexLin(0x2a1a10);
  let irises = 0;
  // blue, green and grey eyes are painted brown (brown ones are left as they are)
  const blueEyes = spec.eyes != null && (((spec.eyes >> 8) & 255) >= ((spec.eyes >> 16) & 255) || (spec.eyes & 255) >= ((spec.eyes >> 16) & 255));
  for (let i = 0; i < W * H; i++) {
    const tr = texRole[i]; if (tr < 0) continue;
    const r = tr & 15, head = tr >= 16, p = [s2l(T[i * 4] / 255), s2l(T[i * 4 + 1] / 255), s2l(T[i * 4 + 2] / 255)];
    let o = p;
    if ((r === ROLE.skin || r === ROLE.fixed) && head && blueEyes) {
      // an iris: near the spec's eye colour and clearly not skin; painted dark brown at its own lightness
      const e = hexLin(spec.eyes);
      if (colourDist(p, e) < 0.35 && colourDist(p, src.skin) > 0.5 && lum(p) < 0.5 * lum(src.skin)) { const k = Math.min(2.5, lum(p) / lum(eyeLin)); o = eyeLin.map((x) => Math.min(1, x * k * 0.8)); irises++; }
    } else if (r !== ROLE.skin && r !== ROLE.fixed) {
      const f = Math.min(1, 0.5 * lum(p) / roleLum[r]); o = [f, f, f];
    }
    for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.round(l2s(o[k]) * 255);
    have[i] = 1;
  }
  // grow the painted islands outward so filtering and mipmaps never pull in the colours of the original
  for (let pass = 0; pass < 12; pass++) {
    const add = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (have[i]) continue; let n = 0; const s = [0, 0, 0];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (have[j] === 1) { n++; for (let k = 0; k < 3; k++) s[k] += out[j * 4 + k]; } }
      if (n) add.push([i, s.map((q) => Math.round(q / n))]);
    }
    for (const [i, s] of add) { for (let k = 0; k < 3; k++) out[i * 4 + k] = s[k]; have[i] = 2; }
    for (const [i] of add) have[i] = 1;
  }
  for (let i = 0; i < W * H; i++) if (!have[i]) { out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = 128; }
  // the far mesh: vertex clustering per bone and role (so nothing stretches between limbs or changes colour)
  const nn = P.length / 3, cl = new Int32Array(nn), cells = new Map(), cent = [];
  for (let i = 0; i < nn; i++) {
    let b = 0, bw = -1; for (let k = 0; k < 4; k++) if (SW[i * 4 + k] > bw) { bw = SW[i * 4 + k]; b = SI[i * 4 + k]; }
    const kk = [Math.floor(P[i * 3] / CELL_XZ), Math.floor(P[i * 3 + 1] / CELL_Y), Math.floor(P[i * 3 + 2] / CELL_XZ), b, R[i]].join(',');
    let c = cells.get(kk); if (c === undefined) { c = cent.length; cells.set(kk, c); cent.push([0, 0, 0, 0, -1, 1e9]); }
    const q = cent[c]; q[0] += P[i * 3]; q[1] += P[i * 3 + 1]; q[2] += P[i * 3 + 2]; q[3]++; cl[i] = c;
  }
  for (const q of cent) { q[0] /= q[3]; q[1] /= q[3]; q[2] /= q[3]; }
  for (let i = 0; i < nn; i++) { const q = cent[cl[i]], d = (P[i * 3] - q[0]) ** 2 + (P[i * 3 + 1] - q[1]) ** 2 + (P[i * 3 + 2] - q[2]) ** 2; if (d < q[5]) { q[5] = d; q[4] = i; } }
  const far = { P: [], N: [], UV: [], R: [], SI: [], SW: [], I: [] };
  for (const q of cent) { const i = q[4]; far.P.push(q[0], q[1], q[2]); far.N.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); far.UV.push(UV[i * 2], UV[i * 2 + 1]); far.R.push(R[i]); for (let k = 0; k < 4; k++) { far.SI.push(SI[i * 4 + k]); far.SW.push(SW[i * 4 + k]); } }
  const seen = new Set();
  for (let t = 0; t < I.length; t += 3) {
    const a = cl[I[t]], b = cl[I[t + 1]], c = cl[I[t + 2]]; if (a === b || b === c || a === c) continue;
    const k = [a, b, c].sort((x, y) => x - y).join(','); if (seen.has(k)) continue; seen.add(k); far.I.push(a, b, c);
  }
  let top = 0; for (let i = 0; i < nn; i++) { let b = 0, bw = -1; for (let k = 0; k < 4; k++) if (SW[i * 4 + k] > bw) { bw = SW[i * 4 + k]; b = SI[i * 4 + k]; } if (b === BONE_INDEX.head) top = Math.max(top, P[i * 3 + 1]); }
  const counts = {}; for (const r of R) counts[r] = (counts[r] || 0) + 1;
  if (DEBUG) {
    fs.mkdirSync(DEBUG, { recursive: true });
    const COL = [[255, 0, 255], [240, 190, 150], [60, 30, 10], [40, 90, 220], [30, 160, 60], [230, 220, 40], [230, 60, 40], [40, 220, 220]];
    const dbg = new Uint8Array(W * 2 * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, a = (y * W * 2 + x) * 4, b = (y * W * 2 + W + x) * 4, tr = texRole[i];
      for (let k = 0; k < 3; k++) { dbg[a + k] = T[i * 4 + k]; dbg[b + k] = tr < 0 ? 0 : COL[tr & 15][k]; }
    }
    fs.writeFileSync(path.join(DEBUG, 'p' + v + '-roles.png'), pngEncodeRGB(W * 2, H, dbg));
  }
  const fem = !!(spec.face && spec.face.jaw < 0.8);
  // a coat painted the colour of the trousers under it cannot be told from them: such a person keeps one colour for both
  const sameTopLegs = colourDist(hexLin(spec.top.color), hexLin(spec.legs.color)) < 0.45;
  return {
    info: {
      name: 'p' + v, source: 'ped' + v, fem, hair: spec.hair?.style || 'none', top: spec.top.type, legs: spec.legs.type, hood: !!spec.top.hoodUp, headwear: spec.headwear || null,
      pack: !!spec.pack, carry: spec.carry?.type || null, sameTopLegs, scarf: !!spec.scarf, height: +top.toFixed(3), build: spec.build,
      // the source's colours of each role (sRGB hex): the game shifts skin from this tone, the others are greys over it
      from: Object.fromEntries(Object.entries({ skin: spec.skin, hair: spec.hair?.color, top: spec.top.color, legs: spec.legs.color, shoes: spec.shoes.color, accent: spec.scarf ?? spec.hatColor ?? spec.gloves, bag: spec.pack?.color ?? spec.carry?.color }).filter(([, x]) => x != null)),
      vertices: { role: counts }, irises,
      // the painted face's mean skin (linear RGB): the game multiplies skin by (new tone / this)
      skinMean: skinMean.map((x) => +x.toFixed(4)),
    },
    near: { P, N, UV, R, SI, SW, I }, far, atlas: pngEncodeRGB(W, H, out),
  };
}

// ---------------- the motion: CMU walk and idle through js/character/lead-pose.js, and a seated pose ----------------
function bakeMotion() {
  const rig = makeRig(), b = rig.bones, inv = rig.skeleton.boneInverses, body = rig.list.slice(0, NB);
  const relaxed = { L: fingerQuats('relaxed', 1), R: fingerQuats('relaxed', -1) };
  const poses = { walk: [], idle: [], sit: [] };
  const grab = () => body.map((x) => [x.quaternion.clone(), x.position.clone()]);
  const run = (v, dt, ch, s) => { restPose(rig.list); leadPose(ch, s, b, { dt, g: null, sc: 1, spd: v, dirA: 0, intent: v }); };
  // walk: settle the gaze, then one stride cycle in FRAMES.walk steps
  { const ch = { heading: 0, faceYaw: 0, spec: { build: { height: 1 } }, speed: WALK_V, bones: b }, s = { phase: 0, seed: 0.37 };
    for (let i = 0; i < 240; i++) run(WALK_V, 1 / 60, ch, s);
    // the phase advances by dt * v / stride: find the cycle time from one step
    const p0 = s.phase; run(WALK_V, 0.01, ch, s); const rate = (s.phase - p0) / 0.01; s.phase = Math.ceil(s.phase);
    const dur = 1 / rate; poses.walkDur = dur;
    for (let f = 0; f < FRAMES.walk; f++) { run(WALK_V, f ? dur / FRAMES.walk : 0, ch, s); poses.walk.push(grab()); } }
  // idle: the clip's own length; the last eighth eased back into the first frames so the loop does not jump
  { const ch = { heading: 0, faceYaw: 0, spec: { build: { height: 1 } }, speed: 0, bones: b }, s = { phase: 0, seed: 0.37 };
    for (let i = 0; i < 60; i++) run(0, 1 / 60, ch, s);
    const dur = CLIPS.idle.dur; poses.idleDur = dur;
    for (let f = 0; f < FRAMES.idle; f++) { run(0, dur / FRAMES.idle, ch, s); poses.idle.push(grab()); }
    const n = FRAMES.idle, m = 10;
    const first = poses.idle.slice(0, m).map((fr) => fr.map(([q, p]) => [q.clone(), p.clone()]));
    for (let j = 0; j < m; j++) { const f = n - m + j, w = (j + 1) / (m + 1), e = w * w * (3 - 2 * w); for (let k = 0; k < NB; k++) { poses.idle[f][k][0].slerp(first[0][k][0], e); poses.idle[f][k][1].lerp(first[0][k][1], e); } } }
  // seated: the idle's upper body on a seat 0.45 m high, thighs forward, shins down, hands on the thighs
  for (let f = 0; f < FRAMES.sit; f++) {
    const src = poses.idle[Math.floor(f * FRAMES.idle / FRAMES.sit)], fr = src.map(([q, p]) => [q.clone(), p.clone()]);
    const set = (name, x, y = 0, z = 0) => fr[BONE_INDEX[name]][0].setFromEuler(new THREE.Euler(x, y, z, 'XYZ'));
    set('hips', 0, 0, 0); fr[0][1].set(0, 0.56, -0.02);
    set('spine1', 0.02); set('spine2', 0.02); set('spine3', 0.0);
    for (const [n, s] of [['L', 1], ['R', -1]]) {
      set('thigh' + n, -1.5, 0, 0.06 * s); set('shin' + n, 1.48, 0, 0); set('foot' + n, 0.02, 0, 0); set('toe' + n, 0);
      set('clav' + n, 0); set('upperarm' + n, -0.32, 0, -0.1 * s); set('forearm' + n, -0.95, 0, 0.05 * s); set('hand' + n, 0.1, 0, 0);
    }
    poses.sit.push(fr);
  }
  // to matrices (rows of 3x4: bone world matrix times its inverse bind)
  const order = ['walk', 'idle', 'sit'], clips = {}, rows = [];
  for (const k of order) { clips[k] = { start: rows.length, frames: poses[k].length, duration: k === 'walk' ? poses.walkDur : k === 'idle' ? poses.idleDur : 6 }; for (const fr of poses[k]) rows.push(fr); }
  const data = new Float32Array(rows.length * NB * 12), m = new THREE.Matrix4();
  rows.forEach((fr, f) => {
    restPose(rig.list); fr.forEach(([q, p], k) => { body[k].quaternion.copy(q); body[k].position.copy(p); });
    for (const n of ['L', 'R']) for (let i = 0; i < 15; i++) rig.list[NB + (n === 'L' ? 0 : 15) + i].quaternion.copy(relaxed[n][i]);
    rig.root.updateMatrixWorld(true);
    for (let k = 0; k < NB; k++) { m.multiplyMatrices(body[k].matrixWorld, inv[k]); const e = m.elements, o = (f * NB + k) * 12; data.set([e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14]], o); }
  });
  return { clips, data, frames: rows.length };
}

// ---------------- write ----------------
const chunks = []; let byteOffset = 0;
function push(typed) { const pad = (4 - byteOffset % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); byteOffset += pad; } const at = byteOffset; chunks.push(Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength)); byteOffset += typed.byteLength; return at; }
function geometry(g) {
  const n = g.P.length / 3, big = n > 65535;
  return {
    vertexCount: n, indexCount: g.I.length, index32: big,
    position: push(Float32Array.from(g.P)), normal: push(Int8Array.from(g.N, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 127))),
    uv: push(Uint16Array.from(g.UV, (x) => Math.round(Math.max(0, Math.min(1, x)) * 65535))), role: push(Uint8Array.from(g.R)),
    skinIndex: push(Uint8Array.from(g.SI)), skinWeight: push(Uint8Array.from(g.SW)), index: push(big ? Uint32Array.from(g.I) : Uint16Array.from(g.I)),
  };
}
fs.mkdirSync(OUT, { recursive: true });
const motion = bakeMotion(), animAt = push(motion.data);
// Street meshes have their own geometry. Ship just the shared pose matrices
// to those clients, while retaining the complete fallback and tool archive.
fs.writeFileSync(path.join(OUT, 'people-motion.bin'), motion.data);
const models = [];
for (const v of PICK) {
  const p = bakePerson(v);
  fs.writeFileSync(path.join(OUT, p.info.name + '.png'), p.atlas);
  models.push({ ...p.info, atlas: p.info.name + '.png', ...geometry(p.near), far: geometry(p.far) });
  console.log(p.info.name, p.info.fem ? 'F' : 'M', p.info.top, 'tris', p.near.I.length / 3, 'far', p.far.I.length / 3, 'verts', p.near.P.length / 3, 'roles', JSON.stringify(p.info.vertices.role), 'irises', p.info.irises, 'h', p.info.height);
}
const manifest = { source: 'GTA-Times-Square public/assets/characters/ped*.glb (MakeHuman CC0), motion CMU mocap through js/character', bones: NB, speed: WALK_V, clips: motion.clips, anim: animAt, frames: motion.frames, roles: Object.keys(ROLE), models };
fs.writeFileSync(path.join(OUT, 'people.bin'), Buffer.concat(chunks));
fs.writeFileSync(path.join(OUT, 'people.json'), JSON.stringify(manifest));
console.log('people.bin', byteOffset, 'bytes;', models.length, 'people;', motion.frames, 'pose frames');
