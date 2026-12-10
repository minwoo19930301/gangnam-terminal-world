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
import { CAR_SPECS, axleShift } from './specs.js';
import { WHITE_UV, ATLAS, plateCell } from './materials.js';

// slot -> [colour (sRGB hex of the source material, times the vertex colour), roughness, metalness]
const SLOT = {
  trim: [0x0b0b0c, 0.32, 0], matte: [0xffffff, 0.82, 0], metal: [0xffffff, 0.28, 1], glass: [0x0b1115, 0.05, 0],
  lens: [0xffffff, 0.12, 0], plate: [0xffffff, 0.42, 0.05], plate_r: [0xffffff, 0.42, 0.05], decal: [0xffffff, 0.4, 0],
};
// lamps: [unlit colour (linear), lamp kind, light when on (linear, can exceed 1)]
const LAMP = {
  lamp_head: [[0.62, 0.64, 0.67], 1, [2.6, 2.45, 2.15]], lamp_drl: [[0.7, 0.71, 0.74], 4, [1.5, 1.6, 1.75]],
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
    const [hex, rough, metal] = SLOT[name] || SLOT.matte;
    const plate = name === 'plate' || name === 'plate_r', decal = name === 'decal';
    const opts = { tint: lin(hex), mat: [rough, metal, decal ? 1 : 0, plate ? 1 : decal ? 2 : 0], lamp: decal ? [0.9, 0.85, 0.7] : null };
    // plates: their 0..1 uv goes to the first plate cell of their kind; the shader moves it to the instance's own cell
    if (plate) { opts.uv = plateCell(0, spec.taxiPlate ? ATLAS.taxiRow : 0); counts.plate += geo.count; }
    else if (!decal) opts.uv = WHITE_UV;
    trim.add(geo, shift, opts);
  }
  // the wheel: tyre (matte) and rim (metal), raised by its radius so the origin is the tread contact
  const wheelOf = (l) => {
    const w = buildWheel(spec, l), acc = new Acc(), up = new THREE.Matrix4().makeTranslation(0, spec.wr, 0);
    acc.add(w.tyre, up, { tint: [1, 1, 1], mat: [0.88, 0, 0, 0], uv: WHITE_UV });
    acc.add(w.rim, up, { tint: [1, 1, 1], mat: [0.3, 1, 0, 0], uv: WHITE_UV });
    return acc.build(THREE);
  };
  const wheel = wheelOf(Math.min(lvl, 1) || 1), far = wheelOf(0);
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
