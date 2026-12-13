// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/vehicles/index.js (mergeCar) and src/vehicles/materials.js (LAMP_OFF). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// One car type at one level of detail, baked into the three geometries js/fleet.js draws for every car:
//   paint  the body colour (the instance colour times the vertex colour)
//   trim   every other slot in one geometry: colour = slot colour x vertex colour, `aMat` = (roughness,
//          metalness, lamp kind, texture flag), `lampRadiance` = the lamp's light, uv into the car atlas
//   wheel  one wheel, hub face toward +x, origin at the tread contact (the map's wheel convention)
// and, at full detail (the player's car), `glass` on its own for the see-through material.
// The body is moved so the midpoint of the axles is the origin (the map puts wheels at +- half the wheelbase).
import { carBuilder } from './details.js';
import { CAR_SPECS, axleShift, carContacts } from './specs.js';
import { WHITE_UV, ATLAS, plateCell } from './materials.js';

// slot -> [colour (sRGB hex of the source material, times the vertex colour), roughness, metalness]
const SLOT = {
  trim: [0x0b0b0c, 0.32, 0], matte: [0xffffff, 0.82, 0], metal: [0xffffff, 0.24, 1], glass: [0x12252c, 0.055, 0],
  lens: [0xffffff, 0.12, 0], plate: [0xffffff, 0.42, 0.05], plate_r: [0xffffff, 0.42, 0.05], decal: [0xffffff, 0.4, 0],
};
// lamps: [unlit colour (linear), lamp kind, light when on (linear, can exceed 1)]
const LAMP = {
  lamp_head: [[0.62, 0.64, 0.67], 1, [2.6, 2.45, 2.15]], lamp_drl: [[0.46, 0.48, 0.51], 4, [1.5, 1.6, 1.75]],
  lamp_tail: [[0.2, 0.008, 0.012], 1, [1.6, 0.03, 0.02]], lamp_brake: [[0.24, 0.01, 0.014], 2, [3.2, 0.06, 0.03]],
  lamp_rev: [[0.6, 0.6, 0.6], 3, [1.6, 1.6, 1.6]], lamp_ind: [[0.5, 0.24, 0.03], 0, [0, 0, 0]],
  lamp_plate: [[0.6, 0.6, 0.6], 1, [0.6, 0.57, 0.5]], glow: [[0.01, 0.012, 0.016], 4, [0.05, 0.08, 0.12]],
};

const cache = new WeakMap();
export function carGeometries(THREE, type, lvl) {
  let byKey = cache.get(THREE);
  if (!byKey) cache.set(THREE, byKey = new Map());
  const key = type + '/' + lvl;
  if (!byKey.has(key)) byKey.set(key, bake(THREE, type, lvl));
  return byKey.get(key);
}

function bake(THREE, type, lvl) {
  if (lvl < 0) return bakeDistant(THREE, type);
  const { buildCar, buildWheel } = carBuilder(THREE);
  const spec = CAR_SPECS[type] || CAR_SPECS.car;
  const car = buildCar(spec, lvl);
  const dz = axleShift(spec), shift = new THREE.Matrix4().makeTranslation(0, 0, dz);
  const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
  const paint = new Acc(), trim = new Acc(), glass = lvl === 2 ? new Acc() : null;
  const counts = { plate: 0, sign: 0 };
  for (const [full, geo] of car.parts.map) {
    if (!geo.idx.length) continue;
    const name = full.replace(/^d[LR]:/, '');   // (a door's parts are part of the car here)
    if (name === 'paint') { paint.add(geo, shift); continue; }
    if (name === 'glass' && glass) { glass.add(geo, shift); continue; }
    if (LAMP[name]) { const [col, kind, rad] = LAMP[name]; trim.add(geo, shift, { tint: col, replace: true, mat: [0.14, 0, kind, 0], lamp: rad }); continue; }
    if (name === 'taxi_sign') { trim.add(geo, shift, { tint: [0.92, 0.86, 0.68], replace: true, mat: [0.3, 0, 1, 0], lamp: spec.sign?.glow || [1, 0.8, 0.5] }); counts.sign += geo.count; continue; }
    const digits = name === 'plate_digits';
    const [hex, rough, metal] = SLOT[digits ? 'plate' : name] || SLOT.matte;
    const plate = digits || name === 'plate' || name === 'plate_r', decal = name === 'decal';
    const slot = digits ? 3 : plate ? 1 : decal ? 2 : name === 'glass' ? -1 : name === 'lens' ? -2 : 0;
    const opts = { tint: lin(hex), mat: [rough, metal, decal ? 1 : 0, slot], lamp: decal ? [0.9, 0.85, 0.7] : null };
    // plates: their 0..1 uv goes to the first plate cell of their kind; the shader moves it to the instance's own cell
    if (plate) { opts.uv = plateCell(0, spec.taxiPlate ? ATLAS.taxiRow : 0); counts.plate += geo.count; }
    else if (!decal) opts.uv = WHITE_UV;
    trim.add(geo, shift, opts);
  }
  // The loft's body panels have no image UVs. Project the lacquer in the
  // car's local frame so its grain follows every panel as the car moves.
  for (let i=0; i<paint.count; i++) {
    const x=paint.p[3*i], y=paint.p[3*i+1], z=paint.p[3*i+2];
    paint.uv[2*i] = (z+.6*x)*2;
    paint.uv[2*i+1] = (y-.8*x)*2;
    // Less sky reaches the rocker panels and lower bumper returns.
    const occlusion = .72+.28*Math.min(1,Math.max(0,(y-.12)/.6));
    for (let j=0;j<3;j++) paint.c[3*i+j] *= occlusion;
  }
  // the wheel: tyre (matte) and rim (metal), raised by its radius so the origin is the tread contact
  const up = new THREE.Matrix4().makeTranslation(0, spec.wr, 0);
  const wheelOf = (l, seg) => {
    const w = buildWheel(spec, l, seg), acc = new Acc();
    acc.add(w.tyre, up, { tint: [1, 1, 1], mat: [0.88, 0, 0, 0], uv: WHITE_UV });
    acc.add(w.rim, up, { tint: [1, 1, 1], mat: [0.3, 1, 0, 0], uv: WHITE_UV });
    return acc.build(THREE);
  };
  // near: the player's car its full wheel; a city car the level-1 wheel with 14 segments round
  const wheel = lvl === 2 ? wheelOf(2) : wheelOf(1, spec.wr > .40 ? 16 : 14), far = farWheel(THREE, spec, up);
  // the distant wheel takes exactly the near wheel's bounds (tread contact and silhouette do not jump)
  fitBox(THREE, far, wheel);
  const a = car.anchors, at = (p) => [p[0], p[1], p[2] + dz];
  return {
    type, spec, lvl,
    paint: paint.build(THREE), trim: trim.build(THREE), glass: glass ? glass.build(THREE) : null, wheel, farWheel: far,
    anchors: { head: a.head.map(at), tail: a.tail.map(at), seat: at(a.seat), sign: a.sign ? at(a.sign) : null, zF: a.zF + dz, zR: a.zR + dz },
    counts,
  };
}

// A distant wheel (beyond fleet.js CAR_BODY_LOD): a ten-sided tyre with a flat silver hub, about 70 triangles.
function farWheel(THREE, s, up) {
  const R = s.wr, h = s.tw / 2, Rr = R * 0.64;
  const geo = () => ({ p: [], n: [], c: [], uv: [], idx: [], count: 0 });
  const put = (g, src, M, col) => {
    const pos = src.attributes.position, nor = src.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(), n = new THREE.Vector3(), base = g.count;
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(M); n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); g.p.push(v.x, v.y, v.z); g.n.push(n.x, n.y, n.z); g.c.push(...col); g.uv.push(0, 0); }
    const ix = src.index; for (let i = 0; i < ix.count; i++) g.idx.push(base + ix.getX(i));
    g.count += pos.count;
    return g;
  };
  const lathe = new THREE.LatheGeometry([[Rr, -h], [R - 0.02, -h], [R, -h + 0.03], [R, h - 0.03], [R - 0.02, h], [Rr, h]].map(([r, x]) => new THREE.Vector2(r, x)), 10);
  const tyre = put(geo(), lathe, new THREE.Matrix4().makeRotationZ(-Math.PI / 2), [0.028, 0.028, 0.03]);
  const hub = put(geo(), new THREE.CircleGeometry(Rr, 10), new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(h - 0.02, 0, 0), [0.6, 0.61, 0.63]);
  const acc = new Acc();
  acc.add(tyre, up, { tint: [1, 1, 1], mat: [0.88, 0, 0, 0], uv: WHITE_UV });
  acc.add(hub, up, { tint: [1, 1, 1], mat: [0.35, 1, 0, 0], uv: WHITE_UV });
  return acc.build(THREE);
}

// Level -1, for cars far away (fleet.js CAR_FAR2_LOD): the level-0 car with its vertices welded on a 24 cm grid
// (vertex clustering: every vertex in a cell moves to the cell's mean; triangles that collapse are dropped), each
// material class welded on its own so glass stays glass. The four distant wheels are welded into the trim, so a
// far car is two instances and about a tenth of the level-0 triangles. The lamps, too small to survive the grid,
// come back as one lit patch each at the head and tail lamps (they are what shows of a far car at night).
function bakeDistant(THREE, type) {
  const g = carGeometries(THREE, type, 0), spec = g.spec, CELL = 0.24;
  const trim = withWheels(THREE, g.trim, g.farWheel, type);
  const out = { type, spec, lvl: -1, paint: weld(THREE, g.paint, CELL), trim: weld(THREE, trim, CELL), glass: null, wheel: null, farWheel: null, anchors: g.anchors, counts: g.counts };
  // lamp patches: [x, y, z] of each lamp, a quad facing out of the car
  const lamps = new Acc(), quad = (x, y, z, w, h, dir, col, rad) => {
    const q = { p: [], n: [], c: [], uv: [], idx: [0, 1, 2, 0, 2, 3], count: 4 };
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { q.p.push(x + u * w / 2 * dir, y + v * h / 2, z); q.n.push(0, 0, dir); q.c.push(...col); q.uv.push(0, 0); }
    lamps.add(q, new THREE.Matrix4(), { tint: col, replace: true, mat: [0.14, 0, 1, 0], lamp: rad, uv: WHITE_UV });
  };
  g.paint.computeBoundingBox();
  const zF = g.paint.boundingBox.max.z - 0.07, zR = g.paint.boundingBox.min.z + 0.05;
  for (const h of g.anchors.head) quad(h[0], h[1], zF, 0.32, 0.1, 1, [0.62, 0.64, 0.67], [2.6, 2.45, 2.15]);
  for (const t of g.anchors.tail) quad(t[0], t[1], zR, 0.3, 0.1, -1, [0.2, 0.008, 0.012], [1.6, 0.03, 0.02]);
  out.trim = concat(THREE, [out.trim, lamps.build(THREE)]);
  return out;
}
// the four wheels of a car (wheel origin at its tread contact, +x hub face) put into one geometry with the trim
function withWheels(THREE, trim, wheel, type) {
  const [halfTrack, halfBase] = carContacts(type), parts = [trim];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const w = wheel.clone();
    if (x < 0) w.rotateY(Math.PI);
    parts.push(w.translate(x * halfTrack, 0, z * halfBase));
  }
  return concat(THREE, parts);
}
export function concat(THREE, parts) {
  const names = ['position', 'normal', 'color', 'uv', 'aMat', 'lampRadiance'], out = new THREE.BufferGeometry();
  for (const n of names) {
    const size = parts[0].getAttribute(n).itemSize, arr = [];
    for (const p of parts) arr.push(...p.getAttribute(n).array);
    out.setAttribute(n, new THREE.Float32BufferAttribute(arr, size));
  }
  const idx = []; let base = 0;
  for (const p of parts) { for (const i of p.index.array) idx.push(base + i); base += p.getAttribute('position').count; }
  out.setIndex(idx); out.computeBoundingBox(); out.computeBoundingSphere();
  return out;
}
// vertex clustering (see bakeDistant); the class of a vertex is its roughness, metalness and lamp kind
function weld(THREE, geo, cell) {
  const P = geo.getAttribute('position'), C = geo.getAttribute('color'), U = geo.getAttribute('uv'), A = geo.getAttribute('aMat'), L = geo.getAttribute('lampRadiance');
  const id = new Int32Array(P.count), keys = new Map(), acc = [];
  for (let i = 0; i < P.count; i++) {
    const k = Math.floor(P.getX(i) / cell) + ',' + Math.floor(P.getY(i) / cell) + ',' + Math.floor(P.getZ(i) / cell) + '|' + A.getX(i).toFixed(2) + A.getY(i) + A.getZ(i);
    let c = keys.get(k);
    if (c === undefined) { keys.set(k, c = acc.length); acc.push({ n: 0, p: [0, 0, 0], c: [0, 0, 0], l: [0, 0, 0], nr: [0, 0, 0], uv: [U.getX(i), U.getY(i)], a: [A.getX(i), A.getY(i), A.getZ(i), 0] }); }
    const o = acc[c]; o.n++;
    o.p[0] += P.getX(i); o.p[1] += P.getY(i); o.p[2] += P.getZ(i);
    o.c[0] += C.getX(i); o.c[1] += C.getY(i); o.c[2] += C.getZ(i);
    o.l[0] += L.getX(i); o.l[1] += L.getY(i); o.l[2] += L.getZ(i);
    id[i] = c;
  }
  for (const o of acc) for (const v of [o.p, o.c, o.l]) for (let k = 0; k < 3; k++) v[k] /= o.n;
  const ix = geo.index.array, tri = [], seen = new Set();
  for (let t = 0; t < ix.length; t += 3) {
    const a = id[ix[t]], b = id[ix[t + 1]], c = id[ix[t + 2]];
    if (a === b || b === c || a === c) continue;
    const key = [a, b, c].sort((x, y) => x - y).join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    const pa = acc[a].p, pb = acc[b].p, pc = acc[c].p;
    const ux = pb[0] - pa[0], uy = pb[1] - pa[1], uz = pb[2] - pa[2], vx = pc[0] - pa[0], vy = pc[1] - pa[1], vz = pc[2] - pa[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (Math.hypot(nx, ny, nz) < 1e-7) continue;
    for (const v of [a, b, c]) { acc[v].nr[0] += nx; acc[v].nr[1] += ny; acc[v].nr[2] += nz; }
    tri.push(a, b, c);
  }
  const out = new Acc();
  out.add({ p: acc.flatMap(o => o.p), n: acc.flatMap(o => { const l = Math.hypot(...o.nr) || 1; return o.nr.map(v => v / l); }), c: acc.flatMap(o => o.c), uv: acc.flatMap(o => o.uv), idx: tri, count: acc.length },
    new THREE.Matrix4(), null);
  const g = out.build(THREE);
  g.setAttribute('aMat', new THREE.Float32BufferAttribute(acc.flatMap(o => o.a), 4));
  g.setAttribute('lampRadiance', new THREE.Float32BufferAttribute(acc.flatMap(o => o.l), 3));
  return g;
}

// scale and move geometry g so its bounding box equals that of ref
function fitBox(THREE, g, ref) {
  g.computeBoundingBox(); ref.computeBoundingBox();
  const a = g.boundingBox, b = ref.boundingBox, s = new THREE.Vector3(), sa = a.getSize(new THREE.Vector3()), sb = b.getSize(new THREE.Vector3());
  s.set(sb.x / (sa.x || 1), sb.y / (sa.y || 1), sb.z / (sa.z || 1));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, b.min.x + (p.getX(i) - a.min.x) * s.x, b.min.y + (p.getY(i) - a.min.y) * s.y, b.min.z + (p.getZ(i) - a.min.z) * s.z);
  p.needsUpdate = true; g.computeBoundingBox(); g.boundingBox.copy(b); g.computeBoundingSphere();
}

// Accumulates source Geos (body.js) with per-vertex material data.
class Acc {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.m = []; this.l = []; this.idx = []; this.count = 0; }
  // o: { tint: linear rgb (multiplies, or replaces with replace), mat: aMat, lamp: radiance, uv: fixed uv for every vertex }
  add(geo, M, o = null) {
    const base = this.count, e = M.elements, flip = M.determinant() < 0;
    for (let i = 0; i < geo.count; i++) {
      const x = geo.p[i * 3], y = geo.p[i * 3 + 1], z = geo.p[i * 3 + 2];
      this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      this.n.push(geo.n[i * 3], geo.n[i * 3 + 1], geo.n[i * 3 + 2]);   // (translations only: normals unchanged)
      const t = o?.tint, r = o?.replace;
      // (a lamp's vertex colour shapes its light: a hot core, a dimmer reflector; unlit it takes the lamp's own colour)
      for (let k = 0; k < 3; k++) this.c.push(t ? (r ? t[k] : t[k] * geo.c[i * 3 + k]) : geo.c[i * 3 + k]);
      // (a plate's 0..1 uv is mapped into its atlas cell, o.uv = [u0, v0, u1, v1]; any other o.uv is one point)
      if (o?.uv?.length === 4) this.uv.push(o.uv[0] + (o.uv[2] - o.uv[0]) * geo.uv[i * 2], o.uv[1] + (o.uv[3] - o.uv[1]) * geo.uv[i * 2 + 1]);
      else if (o?.uv) this.uv.push(o.uv[0], o.uv[1]);
      else this.uv.push(geo.uv[i * 2], geo.uv[i * 2 + 1]);
      const m = o?.mat || [0.5, 0, 0, 0]; this.m.push(m[0], m[1], m[2], m[3]);
      const l = o?.lamp || [0, 0, 0], sh = r ? geo.c : null;
      for (let k = 0; k < 3; k++) this.l.push(l[k] * (sh ? sh[i * 3 + k] : 1));
    }
    this.count += geo.count;
    for (let i = 0; i < geo.idx.length; i += 3) {
      const a = base + geo.idx[i], b = base + geo.idx[i + 1], c = base + geo.idx[i + 2];
      if (flip) this.idx.push(a, c, b); else this.idx.push(a, b, c);
    }
  }
  get tris() { return this.idx.length / 3; }
  build(THREE) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.m, 4));
    g.setAttribute('lampRadiance', new THREE.Float32BufferAttribute(this.l, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}
