// Floor-height audit (Node, no WebGL). Builds every place module with the real kit and lists where walkable
// heights do not line up:
//   floor table        the heights people actually stand on, per module and floor label (one label, one height?)
//   floor-lip          two flat floors meet with a 3-50 cm step (a seam between slabs, or a real kerb / stage)
//   ramp-end-lip/drop  a stair, escalator or ramp whose end does not meet the floor beyond it
//   ramp-end-no-floor  nothing walkable beyond the end at all
//   junction-height / junction-step, elevator-landing, spawn-height   declared height differs from the floor
// usage: node tools/audit_levels.mjs [--only id,id] [--outdoor] [--out findings.json]
//   --only prints every finding of those modules as text; --outdoor also audits streets / river parks
//   (their surfaces follow the terrain, so most small lips there are grade, not mistakes).
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
import * as THREE from 'three';
const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const imp = p => import(url.pathToFileURL(path.join(REPO, p)).href);
const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 10 })) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? (() => ({ addColorStop() { } })) : k === 'getImageData' ? (() => ({ data: new Uint8ClampedArray(4) })) : (typeof k === 'string' && /^[a-z]/.test(k) && !['canvas', 'font', 'fillStyle', 'strokeStyle', 'lineWidth', 'textAlign', 'textBaseline', 'globalAlpha', 'globalCompositeOperation', 'shadowColor', 'shadowBlur', 'lineCap', 'lineJoin', 'filter', 'imageSmoothingEnabled'].includes(k) ? () => { } : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
globalThis.__makeCanvas = (w, h) => ({ width: w, height: h, getContext: () => ctx, style: {} });
const { createPhysics, pointInPoly, polyArea } = await imp('js/physics.js');
const { createKit } = await imp('js/kit.js');
const { PLACES } = await imp('js/places/index.js');
const { OUTDOOR } = await imp('js/areas.js');
const { JUNCTIONS } = await imp('js/places/_junctions.js');
const { vehicles } = await imp('assets/models/fleet/meshes.js');
// A parked vehicle registers its roof as a walkable box top: not a floor.
const footprints = Object.values(vehicles).map(v => [v.size[0], v.size[2]]);
function vehicleRoof(poly) {
  if (poly.length !== 4) return false;
  const a = Math.hypot(poly[1][0] - poly[0][0], poly[1][1] - poly[0][1]), b = Math.hypot(poly[2][0] - poly[1][0], poly[2][1] - poly[1][1]);
  const w = Math.min(a, b), l = Math.max(a, b);
  return footprints.some(([fw, fl]) => Math.abs(w - fw) < .02 && Math.abs(l - fl) < .02);
}
const osm = JSON.parse(fs.readFileSync(path.join(REPO, 'data/osm.json'), 'utf8'));
const args = process.argv.slice(2);
const outFile = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
const only = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1].split(',')) : null;
const outdoor = args.includes('--outdoor');

const phys = createPhysics(), scene = new THREE.Scene();
// Record every walkable surface with the module that was building when it was registered.
let building = '?';
const ramps = [], polys = [];
const addRamp = phys.addRamp, addSurface = phys.addSurface;
phys.addRamp = (...a) => { const s = addRamp(...a); ramps.push({ s, place: building }); return s; };
phys.addSurface = (...a) => { const s = addSurface(...a); if (s) { s.area = polyArea(s.poly); s.owner = building; s.vehicle = vehicleRoof(s.poly); polys.push({ s, place: building }); } return s; };
// Walls, indexed in 4 m cells: two floors on either side of a wall do not meet.
const wallCells = new Map(), WALL_CELL = 4;
const addWall = phys.addWall;
phys.addWall = (...a) => {
  const w = addWall(...a);
  if (w) for (let i = Math.floor(Math.min(w.ax, w.bx) / WALL_CELL); i <= Math.floor(Math.max(w.ax, w.bx) / WALL_CELL); i++) for (let j = Math.floor(Math.min(w.az, w.bz) / WALL_CELL); j <= Math.floor(Math.max(w.az, w.bz) / WALL_CELL); j++) { const k = i + ',' + j; (wallCells.get(k) || wallCells.set(k, []).get(k)).push(w); }
  return w;
};
const side = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px);
function wallBetween(ax, az, bx, bz, y) {
  for (const w of wallCells.get(Math.floor((ax + bx) / 2 / WALL_CELL) + ',' + Math.floor((az + bz) / 2 / WALL_CELL)) || []) {
    const o = w.heightOffset ? w.heightOffset((ax + bx) / 2, (az + bz) / 2) : 0;
    if (w.y0 + o > y + .9 || w.y1 + o < y + .55) continue; // must stand between knee and chest
    if (side(ax, az, bx, bz, w.ax, w.az) * side(ax, az, bx, bz, w.bx, w.bz) <= 0 && side(w.ax, w.az, w.bx, w.bz, ax, az) * side(w.ax, w.az, w.bx, w.bz, bx, bz) <= 0) return true;
  }
  return false;
}
const K = createKit(THREE, scene, { osm, phys });
K.onNight = () => { }; K.onSolarAltitude = () => { };
const errors = [];
for (const id of PLACES) {
  const f = path.join(REPO, 'js/places', id + '.js'); if (!fs.existsSync(f)) continue;
  try { const m = await import(url.pathToFileURL(f).href); building = id; K._.setCurrent(id, m.meta); await m.prepareFullDetail?.(); m.build(K); } catch (e) { errors.push(`${id}: ${e.message}`); }
}
building = 'detail';
try { K._.finalize(); } catch (e) { errors.push('finalize: ' + e.message); }
const r2 = v => Math.round(v * 100) / 100;
const zoneAt = (x, y, z) => phys.zoneAt(x, y + .1, z);
const label = zn => zn ? `${zn.name}${zn.floor ? ' ' + zn.floor : ''}` : '-';
const placeAt = (x, y, z, fallback) => { const zn = zoneAt(x, y, z); return zn && zn.place && zn.place !== 'city' ? zn.place : fallback; };
const off = (s, x, z) => s.heightOffset ? s.heightOffset(x, z) : 0;
const findings = [];
const add = f => { if ((!only || only.has(f.place)) && (outdoor || !OUTDOOR.has(f.place))) findings.push(f); };

// ---- C. ends of stairs / escalators / ramps must meet a floor at the same height ----
for (const { s, place } of ramps) {
  if (!outdoor && OUTDOOR.has(place)) continue; // a street ramp follows the terrain
  const ends = [[s.ax, s.az, s.ya, -1], [s.ax + s.ux * s.L, s.az + s.uz * s.L, s.yb, 1]];
  for (const [ex, ez, ey0, dir] of ends) {
    const ey = ey0 + off(s, ex, ez);
    let best = null;
    // straight ahead, then to either side: an L-shaped landing begins beside the last tread
    for (const [along, across] of [[.25, 0], [.6, 0], [.25, s.hw * .7], [.25, -s.hw * .7], [-.15, s.hw + .3], [-.15, -s.hw - .3], [1.2, 0]]) {
      const px = ex + dir * s.ux * along - s.uz * across, pz = ez + dir * s.uz * along + s.ux * across;
      const sup = phys.support(px, pz, ey + .5, o => o !== s);
      if (sup.y === -Infinity) continue;
      const d = sup.y - ey;
      if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, px, pz, kind: sup.s?.kind };
    }
    const owner = placeAt(ex, ey, ez, place);
    if (!best) { add({ type: 'ramp-end-no-floor', place: owner, x: r2(ex), y: r2(ey), z: r2(ez), zone: label(zoneAt(ex, ey, ez)), note: `${s.move ? 'escalator' : 'stair/ramp'} ${r2(s.ya)}→${r2(s.yb)} (len ${r2(s.L)}) has no floor beyond this end` }); continue; }
    if (Math.abs(best.d) > .035) add({ type: best.d < -.5 ? 'ramp-end-drop' : 'ramp-end-lip', place: owner, x: r2(ex), y: r2(ey), z: r2(ez), d: r2(best.d), zone: label(zoneAt(ex, ey, ez)), note: `${s.move ? 'escalator' : 'stair/ramp'} ${r2(s.ya)}→${r2(s.yb)} ends at y=${r2(ey)} but the floor beyond is at y=${r2(ey + best.d)} (${best.kind})` });
  }
}

// ---- D. lips: neighbouring flat floors whose heights differ by 3 cm .. 50 cm ----
// ---- H. floor table: the height people actually stand on, per module and floor label ----
const floorTable = {};
const lipCells = new Map();
const STEP = .5;
for (const zn of K._.zonesList) {
  if (!zn.poly || OUTDOOR.has(zn.place) || zn.place === 'city' || !Number.isFinite(zn.y0) || !Number.isFinite(zn.y1)) continue;
  if (only && !only.has(zn.place)) continue;
  const [x0, z0, x1, z1] = zn.bb; if ((x1 - x0) * (z1 - z0) > 60000) continue;
  const hist = new Map(); const grid = new Map();
  const maxY = Math.min(zn.y1 - 1.2, zn.y0 + 1.6) ;
  for (let i = 0, x = x0 + STEP / 2; x < x1; x += STEP, i++) for (let j = 0, z = z0 + STEP / 2; z < z1; z += STEP, j++) {
    if (!pointInPoly(x, z, zn.poly)) continue;
    const o = zn.heightOffset?.(x, z) ?? 0;
    const sup = phys.support(x, z, Math.max(maxY, zn.y0 + .6) + o);
    if (sup.y === -Infinity || sup.y < zn.y0 + o - 1.6) continue;
    const flat = !sup.s || sup.s.kind !== 'ramp';
    const big = !sup.s || sup.s.kind !== 'poly' || ((sup.s.area ?? 99) >= 6 && !sup.s.vehicle);
    // The pavement and carriageway of the street modules run through many forecourt zones:
    // the step between them and a building floor is a kerb, reported only with --outdoor.
    const street = !sup.s || !sup.s.owner || OUTDOOR.has(sup.s.owner);
    grid.set(i * 100000 + j, { y: sup.y - o, flat, big, street, x, z });
    if (flat && big && (outdoor || !street || sup.y - o === 0)) { const k = Math.round((sup.y - o) * 20) / 20; hist.set(k, (hist.get(k) || 0) + 1); }
  }
  if (!grid.size) continue;
  const ranked = [...hist].sort((a, b) => b[1] - a[1]);
  if (ranked.length) {
    const t = (floorTable[zn.place] ||= {}); const key = zn.floor || '(no floor label)';
    const e = (t[key] ||= new Map());
    for (const [y, n] of ranked.slice(0, 4)) e.set(y, (e.get(y) || 0) + n * STEP * STEP);
  }
  for (const [k, a] of grid) {
    if (!a.flat || !a.big) continue;
    for (const dk of [100000, 1]) {
      const b = grid.get(k + dk); if (!b || !b.flat || !b.big) continue;
      if (!outdoor && (a.street || b.street)) continue;
      if (wallBetween(a.x, a.z, b.x, b.z, Math.max(a.y, b.y))) continue;
      const d = Math.abs(a.y - b.y);
      if (d > .03 && d <= .5) {
        const cell = `${zn.place}|${Math.round(a.x / 4)}|${Math.round(a.z / 4)}|${Math.round(Math.min(a.y, b.y) * 10)}`;
        const c = lipCells.get(cell) || { place: zn.place, n: 0, x: a.x, z: a.z, lo: Math.min(a.y, b.y), hi: Math.max(a.y, b.y), zone: label(zn) };
        c.n++; lipCells.set(cell, c);
      }
    }
  }
}
// merge 4 m cells that touch into one finding
const cells = [...lipCells.values()].sort((a, b) => b.n - a.n);
const used = new Set();
for (let i = 0; i < cells.length; i++) {
  if (used.has(i)) continue; const c = cells[i]; let n = c.n, xs = [c.x], zs = [c.z];
  for (let j = i + 1; j < cells.length; j++) { const o = cells[j]; if (used.has(j) || o.place !== c.place || Math.abs(o.lo - c.lo) > .06 || Math.abs(o.hi - c.hi) > .06) continue; if (xs.some((x, k) => Math.hypot(x - o.x, zs[k] - o.z) < 9)) { used.add(j); n += o.n; xs.push(o.x); zs.push(o.z); } }
  if (n < 3) continue; // a couple of samples: furniture feet, kerb corners
  add({ type: 'floor-lip', place: c.place, x: r2(c.x), y: r2(c.lo), z: r2(c.z), d: r2(c.hi - c.lo), len: r2(n * STEP), zone: c.zone, bbox: [r2(Math.min(...xs)), r2(Math.min(...zs)), r2(Math.max(...xs)), r2(Math.max(...zs))], note: `two flat floors meet with a ${Math.round((c.hi - c.lo) * 100)} cm step (y=${r2(c.lo)} and y=${r2(c.hi)}) along ~${r2(n * STEP)} m` });
}

// ---- E. junctions between modules ----
for (const j of JUNCTIONS) {
  for (const [side, p] of [['a', j.pa || [j.x, j.z]], ['b', j.pb || [j.x, j.z]]]) {
    const sup = phys.support(p[0], p[1], j.y + .5); const d = sup.y - j.y;
    if (Math.abs(d) > .03) add({ type: 'junction-height', place: j[side], x: r2(p[0]), y: j.y, z: r2(p[1]), d: r2(d), zone: label(zoneAt(p[0], j.y, p[1])), note: `junction ${j.id} (${j.a}↔${j.b}) declares y=${j.y} but the floor on the ${j[side]} side is at y=${r2(sup.y)}` });
  }
  if (j.pa && j.pb) { const a = phys.support(j.pa[0], j.pa[1], j.y + .5).y, b = phys.support(j.pb[0], j.pb[1], j.y + .5).y; if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) > .03) add({ type: 'junction-step', place: j.owner && j.owner !== 'none' ? j.owner : j.a, x: r2((j.pa[0] + j.pb[0]) / 2), y: j.y, z: r2((j.pa[1] + j.pb[1]) / 2), d: r2(b - a), note: `junction ${j.id}: ${j.a} side y=${r2(a)} vs ${j.b} side y=${r2(b)}` }); }
}
// ---- F. elevator landings ----
for (const el of K._.elevators) for (const f of el.floors) {
  const sup = phys.support(el.x + (f.dx || 0), el.z + (f.dz || 0), f.y + .5); const d = sup.y - f.y;
  if (Math.abs(d) > .03) add({ type: 'elevator-landing', place: el.place, x: r2(el.x), y: f.y, z: r2(el.z), d: r2(d), note: `elevator "${el.name}" stop ${f.label} declares y=${f.y}, car floor found at y=${r2(sup.y)}` });
}
// ---- G. spawns ----
for (const s of K._.spawns) {
  const sup = phys.support(s.x, s.z, (s.y ?? 0) + .6); const d = sup.y - (s.y ?? 0);
  if (Math.abs(d) > .05) add({ type: 'spawn-height', place: s.place, x: r2(s.x), y: s.y ?? 0, z: r2(s.z), d: r2(d), note: `spawn "${s.name}" at y=${s.y ?? 0} stands on a floor at y=${r2(sup.y)}` });
}
// ---- A. one floor label, several heights inside the same module ----
const table = {};
for (const [place, floors] of Object.entries(floorTable)) {
  table[place] = {};
  for (const [fl, m] of Object.entries(floors)) {
    const rows = [...m].sort((a, b) => b[1] - a[1]); const total = rows.reduce((n, r) => n + r[1], 0);
    const main = rows.filter(r => r[1] / total > .04).map(([y, a]) => ({ y, share: Math.round(a / total * 100) }));
    table[place][fl] = main;
  }
}
const byPlace = {};
for (const f of findings) (byPlace[f.place] ||= []).push(f);
const summary = Object.fromEntries(Object.entries(byPlace).map(([p, l]) => [p, l.reduce((o, f) => (o[f.type] = (o[f.type] || 0) + 1, o), {})]));
console.log('build errors:', errors.length ? errors : 'none');
console.log('surfaces:', polys.length, 'ramps:', ramps.length, 'zones:', K._.zonesList.length, 'findings:', findings.length);
console.table(summary);
if (outFile) fs.writeFileSync(outFile, JSON.stringify({ generated: new Date().toISOString(), summary, floorTable: table, findings: byPlace }, null, 1));
if (only) {
  for (const p of only) {
    console.log(`\n## ${p}: floor table (height the floor is at, share of that floor's area)`);
    for (const [fl, rows] of Object.entries(table[p] || {})) console.log('  ', fl.padEnd(8), rows.map(r => `y${r.y} (${r.share}%)`).join('  '));
    console.log(`## ${p}: findings`);
    for (const f of (byPlace[p] || []).sort((a, b) => a.type.localeCompare(b.type) || (b.len || 0) - (a.len || 0))) console.log('  ', f.type.padEnd(18), `@${f.x},${f.y},${f.z}`, f.d !== undefined ? `d=${f.d}` : '', '|', f.zone || '', '|', f.note);
  }
}
