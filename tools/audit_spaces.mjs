// Spatial audit of walkable space. Builds every place and the city with the real kit and physics (no WebGL),
// floods everything a visitor can reach on foot (0.25 m grid, from every spawn, lift stop and junction) and lists
//   pocket   walkable floor inside a place zone that cannot be reached (sealed room, blocked shop),
//   pinch    two sizeable areas joined only through a gap narrower than about 0.9 m,
//   fall     an edge with no guard where walking on drops the visitor (lower floor, sealed pit, or the void),
//   ramp     stairs / escalators / ramps nobody can get onto, or that end against nothing walkable,
//   deadzone a named zone with no reachable floor at all,
//   lost     floor that a baseline run could reach and this run cannot (only with --baseline).
// usage:
//   node --max-old-space-size=12000 tools/audit_spaces.mjs [--out shots/_audit/spaces] [--maps 60]
//       whole world, about three minutes. Writes findings.json / findings.txt, review.json (repeats folded,
//       closed-by-design rooms dropped), viewpoints.json (for tools/sweep_shots.mjs) and map crops.
//   node tools/audit_spaces.mjs --only gyeongbu,gotomall --no-city --box 235,-185,255,-160 --out shots/_audit/local
//       a local re-check in seconds. Only the box is flooded and its rim counts as reachable, so judge findings
//       well inside the box. Module ids are always built in the game's own order.
//   node --max-old-space-size=12000 tools/audit_spaces.mjs --dump before.bin      remember every reachable cell
//   node --max-old-space-size=12000 tools/audit_spaces.mjs --baseline before.bin  after a change: what was lost
// Coordinates are world metres (x east, z south, y up). Every finding names the place code lines that built the
// walls around it. Maps: green reachable, yellow reachable but narrower than ~0.9 m, orange sealed, pink inside
// walls, grey no floor at that level, black base walls, blue furniture walls, red cross the finding.
// The audit builds every module together, as tests/walk.mjs does. The game builds one area at a time
// (js/areas.js): a finding that needs two modules the game never builds together is not something a visitor meets.
import * as THREE from 'three';
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 10 })) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? (() => ({ addColorStop() { } })) : k === 'getImageData' ? (() => ({ data: new Uint8ClampedArray(4) })) : (typeof k === 'string' && /^[a-z]/.test(k) && !['canvas', 'font', 'fillStyle', 'strokeStyle', 'lineWidth', 'textAlign', 'textBaseline', 'globalAlpha', 'globalCompositeOperation', 'shadowColor', 'shadowBlur', 'lineCap', 'lineJoin', 'filter', 'imageSmoothingEnabled'].includes(k) ? () => { } : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
globalThis.__makeCanvas = (w, h) => ({ width: w, height: h, getContext: () => ctx, style: {} });
const { createPhysics, pointInPoly, polyBBox, polyArea } = await import('../js/physics.js');
const { createKit } = await import('../js/kit.js');
const { buildCity } = await import('../js/city.js');
const { PLACES } = await import('../js/places/index.js');
const { JUNCTIONS } = await import('../js/places/_junctions.js');
const osm = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/osm.json'), 'utf8'));
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const OUT = path.resolve(ROOT, arg('out', 'shots/_audit/spaces')); fs.mkdirSync(path.join(OUT, 'maps'), { recursive: true });
const MAPS = +arg('maps', 40);
const ONLY = arg('only') ? PLACES.filter(id => arg('only').split(',').includes(id)) : null, // always in the game's build order
   BOX = arg('box') ? arg('box').split(',').map(Number) : null, NOCITY = A.includes('--no-city');
const T0 = performance.now(); const lap = s => console.log(`[${((performance.now() - T0) / 1000).toFixed(1)}s] ${s}`);

// ---------------------------------------------------------------- build, recording who made each wall / floor
Error.stackTraceLimit = 18;
const origins = ['?'], originIndex = new Map([['?', 0]]);
function origin() {
  const st = new Error().stack; const out = []; const re = /\/js\/(?:places\/)?([\w.\-]+\.js):(\d+):\d+/g; let m;
  while ((m = re.exec(st)) && out.length < 3) { if (m[1] === 'kit.js' || m[1] === 'physics.js') continue; const s = m[1] + ':' + m[2]; if (out[out.length - 1] !== s) out.push(s); }
  const key = out.join(' < ') || '?'; let id = originIndex.get(key);
  if (id === undefined) { id = origins.length; origins.push(key); originIndex.set(key, id); } return id;
}
const phys = createPhysics(); let phase = 0; // 0 base build, 1 lazy detail (furniture, stock)
const walls = [], surfs = [];
{ const f = phys.addWall.bind(phys); phys.addWall = (...a) => { const w = f(...a); w._o = origin(); w._d = phase; walls.push(w); return w; }; }
{ const f = phys.addSurface.bind(phys); phys.addSurface = (...a) => { const s = f(...a); s._o = origin(); s._d = phase; surfs.push(s); return s; }; }
{ const f = phys.addRamp.bind(phys); phys.addRamp = (...a) => { const s = f(...a); s._o = origin(); s._d = phase; surfs.push(s); return s; }; }
const K = createKit(THREE, new THREE.Scene(), { osm, phys }); K.onNight = () => { };
const claimed = { b: new Set(), r: new Set(), a: new Set() }; const mods = [];
for (const id of ONLY || PLACES) { const m = await import(url.pathToFileURL(path.join(ROOT, 'js/places', id + '.js')).href); mods.push([id, m]); for (const c of m.meta?.claims || []) claimed.b.add(c); for (const c of m.meta?.claimRoads || []) claimed.r.add(c); for (const c of m.meta?.claimAreas || []) claimed.a.add(c); }
for (const [id, m] of mods) { K._.setCurrent(id, m.meta); m.build(K); }
if (!NOCITY) { K._.setCurrent('city'); buildCity(K, osm, { claimedBuildings: claimed.b, claimedRoads: claimed.r, claimedAreas: claimed.a }); }
phase = 1; await K._.buildAllDetail(); phase = 0;
if (K._.detailErrors.length) console.log('detail errors:', K._.detailErrors.slice(0, 5));
lap(`built: walls ${walls.length}, surfaces ${surfs.length}, zones ${K._.zonesList.length}, code origins ${origins.length}`);

// ---------------------------------------------------------------- constants
const G = 0.25, RAD = 0.32, HEIGHT = 1.75, STEP = 0.5, DROP = 0.6;
const T1 = RAD - 0.03;   // the player fits (same tolerance as tests/walk.mjs)
const T2 = 0.42;         // a 0.45 m wide body fits: clear width of roughly 0.9 m
const OUTDOOR = new Set(['streets', 'hangang', 'jamwon_hangang', 'city']);
const isBuildingFloor = f => /^(B?\d+F|\d+M|L|R|옥상|.*\d층)$/.test(f || '');
const indoorZone = z => !OUTDOOR.has(z.place) || isBuildingFloor(z.floor);

// ---------------------------------------------------------------- 1 m bins over the world
let X0 = Infinity, Z0 = Infinity, X1 = -Infinity, Z1 = -Infinity;
const grow = (x, z) => { if (x < X0) X0 = x; if (x > X1) X1 = x; if (z < Z0) Z0 = z; if (z > Z1) Z1 = z; };
for (const w of walls) { grow(w.ax, w.az); grow(w.bx, w.bz); }
for (const z of K._.zonesList) { grow(z.bb[0], z.bb[1]); grow(z.bb[2], z.bb[3]); }
if (BOX) { grow(BOX[0], BOX[1]); grow(BOX[2], BOX[3]); }
X0 = Math.floor(Math.max(X0, osm.bbox[0] - 1500)) - 30; Z0 = Math.floor(Math.max(Z0, osm.bbox[1] - 1500)) - 30; X1 = Math.ceil(Math.min(X1, osm.bbox[2] + 1500)) + 30; Z1 = Math.ceil(Math.min(Z1, osm.bbox[3] + 1500)) + 30;
const BW = X1 - X0, BH = Z1 - Z0, NB = BW * BH;
const binOf = (x, z) => { const i = Math.floor(x) - X0, j = Math.floor(z) - Z0; return i < 0 || j < 0 || i >= BW || j >= BH ? -1 : j * BW + i; };
const stamp = new Int32Array(NB); let stampSeq = 0;
function segBins(ax, az, bx, bz, pad, cb) { // bins whose centre lies within pad + half a diagonal of the segment
  const lim = pad + 0.7072, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-12; const sv = ++stampSeq;
  const test = (i, j) => { if (i < 0 || j < 0 || i >= BW || j >= BH) return; const b = j * BW + i; if (stamp[b] === sv) return; const cx = X0 + i + 0.5, cz = Z0 + j + 0.5; let t = ((cx - ax) * dx + (cz - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; if (Math.hypot(cx - ax - dx * t, cz - az - dz * t) <= lim) { stamp[b] = sv; cb(b); } };
  const i0 = Math.floor(Math.min(ax, bx) - lim) - X0, i1 = Math.floor(Math.max(ax, bx) + lim) - X0, j0 = Math.floor(Math.min(az, bz) - lim) - Z0, j1 = Math.floor(Math.max(az, bz) + lim) - Z0;
  if ((i1 - i0 + 1) * (j1 - j0 + 1) <= 2048) { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) test(i, j); return; }
  const L = Math.sqrt(L2), n = Math.ceil(L / 0.5), rr = Math.ceil(lim);
  for (let k = 0; k <= n; k++) { const px = ax + dx * k / n, pz = az + dz * k / n, ci = Math.floor(px) - X0, cj = Math.floor(pz) - Z0; for (let j = cj - rr; j <= cj + rr; j++) for (let i = ci - rr; i <= ci + rr; i++) test(i, j); }
}
function polyBins(poly, cb) { // bins touched by the polygon (centre inside, or an edge passing through)
  const sv = ++stampSeq; const [, bz0, , bz1] = polyBBox(poly); const n = poly.length; const xs = [];
  const mark = (i, j) => { if (i < 0 || j < 0 || i >= BW || j >= BH) return; const b = j * BW + i; if (stamp[b] !== sv) { stamp[b] = sv; cb(b); } };
  for (let r = Math.floor(bz0 - 1e-6); r <= Math.floor(bz1 + 1e-6); r++) {
    const j = r - Z0, zc = r + 0.5, za = r - 1e-6, zb = r + 1 + 1e-6; xs.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      const xi = poly[a][0], zi = poly[a][1], xj = poly[b][0], zj = poly[b][1];
      if ((zi > zc) !== (zj > zc)) xs.push(xi + (zc - zi) * (xj - xi) / (zj - zi));
      if (Math.max(zi, zj) < za || Math.min(zi, zj) > zb) continue;
      // the part of this edge inside the row strip [za, zb]
      let t0 = 0, t1 = 1; if (Math.abs(zj - zi) > 1e-9) { const ta = (za - zi) / (zj - zi), tb = (zb - zi) / (zj - zi); t0 = Math.max(0, Math.min(ta, tb)); t1 = Math.min(1, Math.max(ta, tb)); }
      const xa = xi + (xj - xi) * t0, xb = xi + (xj - xi) * t1;
      for (let i = Math.floor(Math.min(xa, xb)) - 1 - X0; i <= Math.floor(Math.max(xa, xb)) + 1 - X0; i++) mark(i, j);
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.ceil(xs[k] - 0.5) - X0; i <= Math.floor(xs[k + 1] - 0.5) - X0; i++) mark(i, j);
  }
}
function csr(items, visit) { // items[k] -> bins; returns {off, idx}
  const cnt = new Int32Array(NB + 1);
  for (let k = 0; k < items.length; k++) visit(items[k], b => { cnt[b + 1]++; });
  for (let b = 0; b < NB; b++) cnt[b + 1] += cnt[b];
  const idx = new Int32Array(cnt[NB]); const fill = cnt.slice(0, NB);
  for (let k = 0; k < items.length; k++) visit(items[k], b => { idx[fill[b]++] = k; });
  return { off: cnt, idx };
}
const wallBins = csr(walls, (w, cb) => segBins(w.ax, w.az, w.bx, w.bz, 0.62 + w.r, cb));
const surfBins = csr(surfs, (s, cb) => s.kind === 'poly' ? polyBins(s.poly, cb) : segBins(s.ax, s.az, s.ax + s.ux * s.L, s.az + s.uz * s.L, s.hw + 0.08, cb));
lap(`bins ${BW}x${BH}: wall refs ${wallBins.idx.length}, surface refs ${surfBins.idx.length}`);

// ---------------------------------------------------------------- queries
// distance from the capsule axis to the nearest wall face that blocks a body standing at feet height
function clearance(x, z, feet) {
  const b = binOf(x, z); if (b < 0) return 9; let c = 9; const low = feet + STEP, head = feet + HEIGHT;
  for (let k = wallBins.off[b], e = wallBins.off[b + 1]; k < e; k++) {
    const w = walls[wallBins.idx[k]]; const o = w.heightOffset ? w.heightOffset(x, z) : 0;
    if (low >= w.y1 + o || head <= w.y0 + o) continue;
    const dx = w.bx - w.ax, dz = w.bz - w.az, L2 = dx * dx + dz * dz || 1e-9; let t = ((x - w.ax) * dx + (z - w.az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(x - w.ax - dx * t, z - w.az - dz * t) - w.r; if (d < c) c = d;
  }
  return c;
}
function wallsNear(x, z, feet, reach) { // [{d, o, detail, w}] sorted by distance
  const b = binOf(x, z); const out = []; if (b < 0) return out; const low = feet + STEP, head = feet + HEIGHT;
  for (let k = wallBins.off[b], e = wallBins.off[b + 1]; k < e; k++) {
    const w = walls[wallBins.idx[k]]; const o = w.heightOffset ? w.heightOffset(x, z) : 0;
    if (low >= w.y1 + o || head <= w.y0 + o) continue;
    const dx = w.bx - w.ax, dz = w.bz - w.az, L2 = dx * dx + dz * dz || 1e-9; let t = ((x - w.ax) * dx + (z - w.az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(x - w.ax - dx * t, z - w.az - dz * t) - w.r; if (d <= reach) out.push({ d, w });
  }
  return out.sort((p, q) => p.d - q.d);
}
const hTmp = [];
function heightsAtPoint(x, z) {
  if (!phys.groundHole(x, z)) hTmp.push(0);
  const b = binOf(x, z); if (b < 0) return;
  for (let k = surfBins.off[b], e = surfBins.off[b + 1]; k < e; k++) {
    const s = surfs[surfBins.idx[k]]; let y;
    if (s.kind === 'poly') {
      if (x < s.bb[0] || x > s.bb[2] || z < s.bb[1] || z > s.bb[3]) continue;
      if (!pointInPoly(x, z, s.poly)) continue;
      if (s.holes && s.holes.some(h => pointInPoly(x, z, h))) continue;
      y = s.y + (s.heightOffset ? s.heightOffset(x, z) : 0);
    } else {
      const px = x - s.ax, pz = z - s.az, t = px * s.ux + pz * s.uz; if (t < -0.05 || t > s.L + 0.05) continue;
      if (Math.abs(-px * s.uz + pz * s.ux) > s.hw) continue;
      y = s.ya + (s.yb - s.ya) * Math.min(1, Math.max(0, t / s.L)) + (s.heightOffset ? s.heightOffset(x, z) : 0);
    }
    hTmp.push(y);
  }
}
class NumMap { // open addressing, non-negative integer keys below 2^53 -> int32
  constructor(pow = 22) { this.cap = 1 << pow; this.mask = this.cap - 1; this.keys = new Float64Array(this.cap).fill(-1); this.vals = new Int32Array(this.cap); this.n = 0; }
  slot(k) { let h = Math.imul((k % 4294967296) >>> 0, 0x9e3779b1) ^ Math.imul((k / 4294967296) >>> 0, 0x85ebca6b); h ^= h >>> 15; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 13; return h & this.mask; }
  get(k) { let s = this.slot(k); const Ks = this.keys; for (; ;) { const q = Ks[s]; if (q === k) return this.vals[s]; if (q === -1) return -1; s = (s + 1) & this.mask; } }
  set(k, v) { if (this.n * 10 > this.cap * 6) this.growTable(); let s = this.slot(k); const Ks = this.keys; for (; ;) { const q = Ks[s]; if (q === k) { this.vals[s] = v; return; } if (q === -1) { Ks[s] = k; this.vals[s] = v; this.n++; return; } s = (s + 1) & this.mask; } }
  growTable() { const ok = this.keys, ov = this.vals; this.cap *= 2; this.mask = this.cap - 1; this.keys = new Float64Array(this.cap).fill(-1); this.vals = new Int32Array(this.cap); this.n = 0; for (let i = 0; i < ok.length; i++) if (ok[i] !== -1) this.set(ok[i], ov[i]); }
}
const cellKey = (i, j) => (i + 16384) * 32768 + (j + 16384);
const cellMap = new NumMap(23); let hpool = new Float32Array(1 << 24), hlen = 1;
const OFFS = [[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]];
// all standing heights of a cell (highest first); like tests/walk.mjs the best of five sample points counts,
// which bridges hairline seams between slabs
function cellHeights(i, j) {
  const k = cellKey(i, j); let o = cellMap.get(k); if (o >= 0) return o;
  hTmp.length = 0; const x = i * G, z = j * G; for (const [ox, oz] of OFFS) heightsAtPoint(x + ox, z + oz);
  hTmp.sort((a, b) => b - a); let n = 0; for (let q = 0; q < hTmp.length; q++) if (n === 0 || hTmp[n - 1] - hTmp[q] > 0.01) hTmp[n++] = hTmp[q];
  if (hlen + n + 1 > hpool.length) { const p = new Float32Array(hpool.length * 2); p.set(hpool); hpool = p; }
  o = hlen; hpool[o] = n; for (let q = 0; q < n; q++) hpool[o + 1 + q] = hTmp[q]; hlen += n + 1; cellMap.set(k, o); return o;
}
function floorAt(o, y) { const n = hpool[o], lim = y + STEP + 1e-4; for (let q = 1; q <= n; q++) if (hpool[o + q] <= lim) return hpool[o + q]; return -Infinity; }

// ---------------------------------------------------------------- region of interest (1 m bitmap)
const roi = new Uint8Array(NB);
if (BOX) { for (let bj = 0; bj < BH; bj++) for (let bi = 0; bi < BW; bi++) { const x = X0 + bi + 0.5, z = Z0 + bj + 0.5; if (x >= BOX[0] && x <= BOX[2] && z >= BOX[1] && z <= BOX[3]) roi[bj * BW + bi] = 1; } } else {
  const raw = new Uint8Array(NB);
  for (const z of K._.zonesList) { if (z.area > 25000 && OUTDOOR.has(z.place)) continue; polyBins(z.poly, b => { raw[b] = 1; }); }
  for (const s of surfs) if (s.kind === 'ramp') segBins(s.ax, s.az, s.ax + s.ux * s.L, s.az + s.uz * s.L, s.hw + 2, b => { raw[b] = 1; });
  const D = 10, tmp = new Uint8Array(NB);
  for (let j = 0; j < BH; j++) { let run = 0; const row = j * BW; for (let i = 0; i < BW + D; i++) { if (i < BW && raw[row + i]) run = 2 * D + 1; if (run > 0) { const c = i - D; if (c >= 0 && c < BW) tmp[row + c] = 1; run--; } } }
  // (the pass above marks c in [i-D, i+D] for every raw i: a run of 2D+1 starting at i-D)
  for (let i = 0; i < BW; i++) { let run = 0; for (let j = 0; j < BH + D; j++) { if (j < BH && tmp[j * BW + i]) run = 2 * D + 1; if (run > 0) { const c = j - D; if (c >= 0 && c < BH) roi[c * BW + i] = 1; run--; } } }
}
let roiCount = 0; for (let b = 0; b < NB; b++) roiCount += roi[b];
lap(`region of interest ${(roiCount / 1e6).toFixed(2)} km2`);
const inRoi = (x, z) => { const b = binOf(x, z); return b >= 0 && roi[b] === 1; };

// ---------------------------------------------------------------- states
let cap = 1 << 22, nS = 0;
let sI = new Int32Array(cap), sJ = new Int32Array(cap), sY = new Float32Array(cap), sC = new Float32Array(cap), sComp = new Int32Array(cap);
const stateMap = new NumMap(23);
const stateKey = (i, j, y) => cellKey(i, j) * 2048 + (Math.round(y * 2) + 512);
function addState(i, j, y, c, comp) {
  if (nS === cap) { cap *= 2; const g = (a, T) => { const b = new T(cap); b.set(a); return b; }; sI = g(sI, Int32Array); sJ = g(sJ, Int32Array); sY = g(sY, Float32Array); sC = g(sC, Float32Array); sComp = g(sComp, Int32Array); }
  sI[nS] = i; sJ[nS] = j; sY[nS] = y; sC[nS] = c; sComp[nS] = comp; stateMap.set(stateKey(i, j, y), nS); return nS++;
}
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const hazards = []; // [state, ni, nj, landingY]
function seed(x, z, y, comp, tol = 0.7) {
  const i = Math.round(x / G), j = Math.round(z / G); const o = cellHeights(i, j); const fy = floorAt(o, y + 0.5);
  if (!isFinite(fy) || Math.abs(fy - y) > tol) return -2;
  const k = stateKey(i, j, fy); const have = stateMap.get(k); if (have >= 0) return have;
  let c = clearance(i * G, j * G, fy), bi = i, bj = j;
  if (c < T1) { // like the walk test: nudge the start out of a wall
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const o2 = cellHeights(i + di, j + dj), f2 = floorAt(o2, fy); if (Math.abs(f2 - fy) > 0.3) continue; const c2 = clearance((i + di) * G, (j + dj) * G, f2); if (c2 >= T1) { bi = i + di; bj = j + dj; c = c2; break; } }
    if (c < T1) return -3;
    const have2 = stateMap.get(stateKey(bi, bj, fy)); if (have2 >= 0) return have2;
  }
  return addState(bi, bj, fy, c, comp);
}
// breadth-first flood from state index `from` to the end of the state list; new states get `comp`.
// returns true when the flood touched a state of another component (only possible for pockets: exit-only ledges)
function flood(from, comp, recordHazards) {
  let touched = 0;
  for (let s = from; s < nS; s++) {
    const i = sI[s], j = sJ[s], y = sY[s];
    for (let d = 0; d < 4; d++) {
      const ni = i + DIRS[d][0], nj = j + DIRS[d][1], nx = ni * G, nz = nj * G;
      if (!inRoi(nx, nz)) continue;
      const o = cellHeights(ni, nj), ny = floorAt(o, y);
      if (!(ny >= y - DROP)) { // no floor within a step down: would the body walk off here?
        if (recordHazards && clearance(nx, nz, y) >= T1) hazards.push(s, ni, nj, ny);
        continue;
      }
      const k = stateKey(ni, nj, ny); const have = stateMap.get(k);
      if (have >= 0) { if (sComp[have] !== comp) touched = sComp[have]; continue; }
      const c = clearance(nx, nz, ny); if (c < T1) { stateMap.set(k, -5); continue; }
      addState(ni, nj, ny, c, comp);
    }
  }
  return touched;
}
// blocked cells are remembered in stateMap as -5 so they are not re-tested; treat any negative as absent
const stateAt = (i, j, y) => { const v = stateMap.get(stateKey(i, j, y)); return v >= 0 ? v : -1; };

// ---------------------------------------------------------------- seeds: where play starts
const seedLog = { ok: 0, noFloor: [], inWall: [] };
function seedNamed(x, z, y, what) { const r = seed(x, z, y, 1); if (r === -2) seedLog.noFloor.push(what); else if (r === -3) seedLog.inWall.push(what); else seedLog.ok++; }
for (const s of K._.spawns) seedNamed(s.x, s.z, s.y ?? 0, `spawn ${s.place} "${s.name}"`);
const physicalCars = new Set(K._.elevators);
for (const el of new Set([...physicalCars, ...K._.interactables.map(p => p.elevator).filter(Boolean)])) for (const f of el.floors) seedNamed(el.x + (f.dx || 0), el.z + (f.dz || 0), f.y, `lift ${el.place} "${el.name}" ${f.label}`);
for (const p of K._.interactables) if (p.to) seedNamed(p.to.x, p.to.z, p.to.y, `portal ${p.place} "${p.label}"`);
const loadedIds = new Set(mods.map(m => m[0]));
for (const jn of JUNCTIONS) if (loadedIds.has(jn.a) && loadedIds.has(jn.b)) for (const y of [jn.y, ...(jn.alsoY || [])]) { seedNamed(jn.pa[0], jn.pa[1], y, `junction ${jn.id} a`); seedNamed(jn.pb[0], jn.pb[1], y, `junction ${jn.id} b`); }
// the open street outside the region of interest counts as reachable
let edgeSeeds = 0;
for (let bj = 0; bj < BH; bj++) for (let bi = 0; bi < BW; bi++) {
  const b = bj * BW + bi; if (!roi[b]) continue;
  if (bi > 0 && bj > 0 && bi < BW - 1 && bj < BH - 1 && roi[b - 1] && roi[b + 1] && roi[b - BW] && roi[b + BW]) continue;
  const x = X0 + bi + 0.5, z = Z0 + bj + 0.5, i = Math.round(x / G), j = Math.round(z / G), o = cellHeights(i, j);
  for (let q = 1; q <= hpool[o]; q++) { const y = hpool[o + q]; if (stateMap.get(stateKey(i, j, y)) !== -1) continue; const c = clearance(i * G, j * G, y); if (c >= T1) { addState(i, j, y, c, 1); edgeSeeds++; } }
}
lap(`seeds: ${seedLog.ok} named (+${edgeSeeds} street edge), no floor ${seedLog.noFloor.length}, in wall ${seedLog.inWall.length}`);
flood(0, 1, true);
const nReach = nS;
if (arg('dump')) { const keys = new Float64Array(nReach); for (let s = 0; s < nReach; s++) keys[s] = stateKey(sI[s], sJ[s], sY[s]); fs.writeFileSync(path.resolve(ROOT, arg('dump')), Buffer.from(keys.buffer)); }
lap(`reachable states ${nReach} (${(nReach * G * G / 1e6).toFixed(3)} km2 of floor), hazard edges ${hazards.length / 4}, cells cached ${cellMap.n}`);

// ---------------------------------------------------------------- pockets: floor in a zone that the flood never reached
const zoneOf = (x, y, z) => phys.zoneAt(x, y + 0.1, z);
const pockets = []; const zoneStats = new Map();
for (const zn of K._.zonesList) {
  if (!indoorZone(zn)) continue;
  const st = { zone: zn, cand: 0, reach: 0, pocket: 0, nofloor: 0, blocked: 0 }; zoneStats.set(zn, st);
  const [bx0, bz0, bx1, bz1] = zn.bb;
  for (let j = Math.ceil(bz0 / 0.5); j * 0.5 <= bz1; j++) for (let i = Math.ceil(bx0 / 0.5); i * 0.5 <= bx1; i++) {
    const x = i * 0.5, z = j * 0.5; if (!pointInPoly(x, z, zn.poly)) continue;
    const y0 = zn.y0 + (zn.heightOffset ? zn.heightOffset(x, z) : 0);
    const best = phys.zoneAt(x, y0 + 0.1, z); if (best !== zn) continue; // a smaller zone owns this spot
    st.cand++;
    const ci = i * 2, cj = j * 2, o = cellHeights(ci, cj); let fy = -Infinity;
    for (let q = 1; q <= hpool[o]; q++) { const h = hpool[o + q]; if (h <= y0 + 0.55 && h >= y0 - 0.35) { fy = h; break; } }
    if (!isFinite(fy)) { st.nofloor++; continue; }
    const have = stateMap.get(stateKey(ci, cj, fy));
    if (have >= 0) { if (sComp[have] === 1) st.reach++; else st.pocket++; continue; }
    if (have !== -1) { st.blocked++; continue; }
    if (!inRoi(x, z)) continue;
    const c = clearance(x, z, fy); if (c < T1) { stateMap.set(stateKey(ci, cj, fy), -5); st.blocked++; continue; }
    const id = pockets.length + 2, from = nS; addState(ci, cj, fy, c, id);
    const touched = flood(from, id, false);
    pockets.push({ id, from, to: nS, exitTo: touched }); st.pocket++;
  }
}
lap(`pockets ${pockets.length}, pocket states ${nS - nReach}`);

// ---------------------------------------------------------------- helpers for reports
const round = (v, p = 2) => Math.round(v * 10 ** p) / 10 ** p;
function describeZone(x, y, z) { const zn = zoneOf(x, y, z); return zn ? { place: zn.place, floor: zn.floor || '', zone: zn.name + (zn.sub ? ' · ' + zn.sub : '') } : { place: '', floor: '', zone: '' }; }
function originsNear(x, z, y, reach = 0.9, max = 6) {
  const seen = new Map();
  for (const { d, w } of wallsNear(x, z, y, reach)) { const key = origins[w._o] + (w._d ? ' [detail]' : ''); if (!seen.has(key)) seen.set(key, { code: key, dist: round(d), wallY: [round(w.y0), round(w.y1)], seg: [round(w.ax), round(w.az), round(w.bx), round(w.bz)] }); }
  return [...seen.values()].slice(0, max);
}
const namedPoints = [];
for (const s of K._.spawns) namedPoints.push({ x: s.x, y: s.y ?? 0, z: s.z, what: `spawn "${s.name}"` });
for (const zn of K._.zonesList) if (zn.mapArrival && Number.isFinite(zn.mapArrival.x)) namedPoints.push({ x: zn.mapArrival.x, y: zn.mapArrival.y ?? zn.y0, z: zn.mapArrival.z, what: `map arrival "${zn.name}"` });

// ---------------------------------------------------------------- pocket findings
const findings = [];
for (const p of pockets) {
  const n = p.to - p.from; const area = n * G * G; if (area < 1.5) continue;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, ymin = Infinity, ymax = -Infinity, best = p.from;
  const zc = new Map();
  for (let s = p.from; s < p.to; s++) {
    const x = sI[s] * G, z = sJ[s] * G; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (sY[s] < ymin) ymin = sY[s]; if (sY[s] > ymax) ymax = sY[s];
    if (sC[s] > sC[best]) best = s;
    if ((s - p.from) % 7 === 0) { const zn = zoneOf(x, sY[s], z); const key = zn ? zn.place + '|' + (zn.floor || '') + '|' + zn.name : '||'; zc.set(key, (zc.get(key) || 0) + 1); }
  }
  // what separates the pocket from reachable floor: walk outwards (up to 1 m) from every rim cell and classify
  // the wall in between: tall base wall (a room without a door), low base wall (counter, railing, planter),
  // furniture from a lazy detail group, or no wall at all (a ledge higher than one step)
  let sep = null; const rim = { tallWall: 0, lowWall: 0, furniture: 0, ledge: 0 }; const rimCode = new Map();
  const stride = Math.max(1, Math.floor(n / 6000));
  for (let s = p.from; s < p.to; s += stride) {
    for (const [di, dj] of DIRS) {
      if (stateAt(sI[s] + di, sJ[s] + dj, floorAt(cellHeights(sI[s] + di, sJ[s] + dj), sY[s])) >= 0) continue;
      for (let k = 1; k <= 4; k++) {
        const ni = sI[s] + di * k, nj = sJ[s] + dj * k, o = cellHeights(ni, nj); let t = -1;
        for (let q = 1; q <= hpool[o]; q++) { const h = hpool[o + q]; if (Math.abs(h - sY[s]) > 1.6) continue; const u = stateAt(ni, nj, h); if (u >= 0 && sComp[u] === 1) { t = u; break; } }
        if (t < 0) continue;
        const d = k * G, mx = (sI[s] + di * k / 2) * G, mz = (sJ[s] + dj * k / 2) * G; const near = wallsNear(mx, mz, Math.min(sY[s], sY[t]), d / 2 + 0.2)[0];
        let cls; if (!near) cls = 'ledge'; else if (near.w._d) cls = 'furniture'; else cls = near.w.y1 - Math.max(sY[s], sY[t]) >= 1.7 ? 'tallWall' : 'lowWall';
        rim[cls]++; if (near) { const key = origins[near.w._o] + (near.w._d ? ' [detail]' : ''); rimCode.set(key, (rimCode.get(key) || 0) + 1); }
        if (!sep || d < sep.d || (d === sep.d && cls === 'furniture' && sep.cls !== 'furniture')) sep = { d, cls, from: s, to: t, mx, mz };
        break;
      }
    }
  }
  const rimTotal = rim.tallWall + rim.lowWall + rim.furniture + rim.ledge;
  const top = [...zc].sort((a, b) => b[1] - a[1])[0]?.[0].split('|') || ['', '', ''];
  const inside = namedPoints.filter(q => q.x >= x0 - 0.2 && q.x <= x1 + 0.2 && q.z >= z0 - 0.2 && q.z <= z1 + 0.2 && Math.abs(q.y - ymin) < 1.2 && (() => { const t = stateAt(Math.round(q.x / G), Math.round(q.z / G), floorAt(cellHeights(Math.round(q.x / G), Math.round(q.z / G)), q.y + 0.5)); return t >= p.from && t < p.to; })()).map(q => q.what);
  findings.push({
    kind: 'pocket', place: top[0], floor: top[1], zone: top[2], x: round(sI[best] * G), y: round(sY[best]), z: round(sJ[best] * G),
    area: round(area, 1), bbox: [round(x0), round(z0), round(x1), round(z1)], yRange: [round(ymin), round(ymax)],
    exitOnly: p.exitTo === 1, arrivals: inside,
    barrier: sep ? { thickness: sep.d, kind: sep.cls, at: [round(sep.mx), round(sep.mz)], reachableSide: [round(sI[sep.to] * G), round(sY[sep.to]), round(sJ[sep.to] * G)], code: originsNear(sep.mx, sep.mz, Math.min(sY[sep.from], sY[sep.to]), 0.75) } : null,
    rim: rimTotal ? { ...rim, share: Object.fromEntries(Object.entries(rim).map(([k, v]) => [k, round(v / rimTotal)])), code: [...rimCode].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([code, cells]) => ({ code, cells })) } : null,
    severity: (inside.length ? 1000 : 0) + (rimTotal ? 150 + 250 * (rim.furniture + rim.ledge) / rimTotal : 0) + Math.min(area, 400),
  });
}
lap(`pocket findings ${findings.length}`);

// ---------------------------------------------------------------- pinch: wide areas joined only by a narrow gap
const parent = new Int32Array(nReach); for (let s = 0; s < nReach; s++) parent[s] = s;
const find = a => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
const fat = s => sC[s] >= T2;
const cross = []; // pairs (thin state, fat state) across the two classes
for (let s = 0; s < nReach; s++) {
  const i = sI[s], j = sJ[s], y = sY[s];
  for (let d = 0; d < 4; d++) {
    const ni = i + DIRS[d][0], nj = j + DIRS[d][1]; const ny = floorAt(cellHeights(ni, nj), y); if (!(ny >= y - DROP)) continue;
    const t = stateAt(ni, nj, ny); if (t < 0 || t >= nReach) continue;
    if (fat(s) === fat(t)) { const a = find(s), b = find(t); if (a !== b) parent[a] = b; } else if (!fat(s)) cross.push(s, t); else cross.push(t, s);
  }
}
const compSize = new Map(); for (let s = 0; s < nReach; s++) { const r = find(s); compSize.set(r, (compSize.get(r) || 0) + 1); }
const thinAdj = new Map(); // thin root -> Map(fat root -> a thin state touching it)
for (let k = 0; k < cross.length; k += 2) { const tr = find(cross[k]), fr = find(cross[k + 1]); let m = thinAdj.get(tr); if (!m) thinAdj.set(tr, m = new Map()); if (!m.has(fr)) m.set(fr, cross[k]); }
const A_MIN = 8 / (G * G);
const thinMembers = new Map();
for (const [tr, m] of thinAdj) { const big = [...m].filter(([fr]) => compSize.get(fr) >= A_MIN); if (big.length >= 2) thinMembers.set(tr, { big, cells: [] }); }
for (let s = 0; s < nReach; s++) if (!fat(s)) { const e = thinMembers.get(find(s)); if (e) e.cells.push(s); }
let mainFat = -1, mainSize = 0; for (const [r, n] of compSize) if (n > mainSize && fat(r)) { mainSize = n; mainFat = r; }
for (const [tr, e] of thinMembers) {
  let best = e.cells[0], cx = 0, cz = 0; for (const s of e.cells) { if (sC[s] > sC[best]) best = s; cx += sI[s]; cz += sJ[s]; }
  // the gap itself is where the connector is tightest between the two sides: use the widest cell on the shortest
  // line between the two touching states
  const a = e.big[0][1], b = e.big[1][1]; let mid = best, md = Infinity; const mx = (sI[a] + sI[b]) / 2, mz = (sJ[a] + sJ[b]) / 2;
  for (const s of e.cells) { const d = Math.hypot(sI[s] - mx, sJ[s] - mz); if (d < md) { md = d; mid = s; } }
  const sides = e.big.map(([fr]) => round(compSize.get(fr) * G * G, 1)).sort((p, q) => q - p);
  const x = sI[mid] * G, z = sJ[mid] * G, y = sY[mid]; const dz = describeZone(x, y, z);
  let wmax = 0; for (const s of e.cells) if (sC[s] > wmax) wmax = sC[s];
  findings.push({
    kind: 'pinch', ...dz, x: round(x), y: round(y), z: round(z), gapWidth: [round(2 * wmax), round(2 * wmax + 0.25)], connectorArea: round(e.cells.length * G * G, 1),
    sides, smallerSide: sides[1], isolatesFromMain: !e.big.some(([fr]) => fr === mainFat) ? null : sides.length === 2,
    code: originsNear(x, z, y, wmax + 0.45), severity: Math.min(sides[1], 500) + (OUTDOOR.has(dz.place) ? 0 : 50),
  });
}
lap(`pinch findings ${findings.filter(f => f.kind === 'pinch').length}`);

// ---------------------------------------------------------------- falls: clusters of unguarded edges
{
  const nH = hazards.length / 4; const hp = new Int32Array(nH); for (let k = 0; k < nH; k++) hp[k] = k;
  const hf = a => { while (hp[a] !== a) { hp[a] = hp[hp[a]]; a = hp[a]; } return a; };
  const cls = k => { const land = hazards[k * 4 + 3]; return !isFinite(land) || land < -100 ? 0 : 1; };
  const byCell = new NumMap(16);
  for (let k = 0; k < nH; k++) { const key = cellKey(hazards[k * 4 + 1], hazards[k * 4 + 2]); const prev = byCell.get(key); if (prev >= 0 && cls(prev) === cls(k) && Math.abs(sY[hazards[prev * 4]] - sY[hazards[k * 4]]) < 1) hp[hf(k)] = hf(prev); else byCell.set(key, k); }
  for (let k = 0; k < nH; k++) { const i = hazards[k * 4 + 1], j = hazards[k * 4 + 2]; for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const o = byCell.get(cellKey(i + di, j + dj)); if (o >= 0 && cls(o) === cls(k) && Math.abs(sY[hazards[o * 4]] - sY[hazards[k * 4]]) < 1) { const a = hf(k), b = hf(o); if (a !== b) hp[a] = b; } } }
  const groups = new Map(); for (let k = 0; k < nH; k++) { const r = hf(k); let g = groups.get(r); if (!g) groups.set(r, g = []); g.push(k); }
  for (const g of groups.values()) {
    const cells = new Set(); let dmin = Infinity, dmax = 0, x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, voidN = 0, trapN = 0, reachN = 0, sx = 0, sz = 0, sy = 0;
    for (const k of g) {
      const s = hazards[k * 4], ni = hazards[k * 4 + 1], nj = hazards[k * 4 + 2], land = hazards[k * 4 + 3]; cells.add(cellKey(ni, nj));
      const x = ni * G, z = nj * G; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; sx += sI[s] * G; sz += sJ[s] * G; sy += sY[s];
      if (!isFinite(land) || land < -100) { voidN++; continue; }
      const drop = sY[s] - land; if (drop < dmin) dmin = drop; if (drop > dmax) dmax = drop;
      const t = stateAt(ni, nj, land); if (t >= 0 && sComp[t] === 1) reachN++; else if (t >= 0) trapN++; else if (clearance(x, z, land) >= T1) trapN++; else reachN++;
    }
    const len = cells.size * G; const x = sx / g.length, z = sz / g.length, y = sy / g.length; const dz = describeZone(x, y, z);
    const nearest = g.map(k => hazards[k * 4]).sort((p, q) => Math.hypot(sI[p] * G - x, sJ[p] * G - z) - Math.hypot(sI[q] * G - x, sJ[q] * G - z))[0];
    const indoor = dz.place && (!OUTDOOR.has(dz.place) || isBuildingFloor(dz.floor));
    if (len < 0.5 || !indoor) continue; // river banks and open terrain are outside this audit
    if (!voidN && trapN <= reachN && dmax < 2.5) continue;
    findings.push({
      kind: 'fall', ...dz, x: round(sI[nearest] * G), y: round(sY[nearest]), z: round(sJ[nearest] * G), edgeLength: round(len, 1), bbox: [round(x0), round(z0), round(x1), round(z1)],
      drop: voidN ? 'void' : [round(dmin), round(dmax)], landing: voidN ? 'void (player falls out of the world and respawns)' : trapN > reachN ? 'sealed floor (no walking exit)' : 'lower walkable floor',
      type: voidN ? 'void' : trapN > reachN ? 'trap' : 'drop', code: originsNear(sI[nearest] * G, sJ[nearest] * G, sY[nearest], 1.2, 4),
      severity: (voidN ? 600 : trapN > reachN ? 400 : 0) + (indoor ? 150 : 0) + Math.min(len * 4, 200) + (voidN ? 0 : Math.min(dmax * 10, 100)),
    });
  }
}
lap(`fall findings ${findings.filter(f => f.kind === 'fall').length}`);

// ---------------------------------------------------------------- stairs, escalators and ramps
for (const s of surfs) {
  if (s.kind !== 'ramp' || s.L < 0.6) continue;
  const bx = s.ax + s.ux * s.L, bz = s.az + s.uz * s.L; if (!inRoi(s.ax, s.az) || !inRoi(bx, bz)) continue;
  const off = (x, z) => s.heightOffset ? s.heightOffset(x, z) : 0;
  const on = (t, lat) => { const x = s.ax + s.ux * t - s.uz * lat, z = s.az + s.uz * t + s.ux * lat; return [x, z, s.ya + (s.yb - s.ya) * Math.min(1, Math.max(0, t / s.L)) + off(x, z)]; };
  const reached = (x, z, y, tol) => { const i = Math.round(x / G), j = Math.round(z / G); for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = cellHeights(i + di, j + dj); for (let q = 1; q <= hpool[o]; q++) { const h = hpool[o + q]; if (Math.abs(h - y) > tol) continue; const t = stateAt(i + di, j + dj, h); if (t >= 0 && sComp[t] === 1) return true; } } return false; };
  const rise = Math.abs(s.yb - s.ya), slope = rise / s.L; const mid = on(s.L / 2, 0); const dz = describeZone(mid[0], mid[2], mid[1]);
  const base = { ...dz, x: round(mid[0]), y: round(mid[2]), z: round(mid[1]), from: [round(s.ax), round(s.ya + off(s.ax, s.az)), round(s.az)], to: [round(bx), round(s.yb + off(bx, bz)), round(bz)], width: round(s.hw * 2), rise: round(rise), run: round(s.L), moving: !!s.move, code: origins[s._o] + (s._d ? ' [detail]' : '') };
  // a centre handrail can occupy the axis of a wide stair: look across the width as well
  let onIt = false; for (const f of [0.5, 0.3, 0.7, 0.15, 0.85]) { for (const lat of [0, s.hw * 0.5, -s.hw * 0.5]) { const p = on(s.L * f, lat); if (reached(p[0], p[1], p[2], 0.3)) { onIt = true; break; } } if (onIt) break; }
  // a second run of steps drawn a little above this one carries the player instead: not a broken stair
  if (!onIt) { let covered = 0; for (const f of [0.5, 0.25, 0.75]) { const p = on(s.L * f, 0); if (reached(p[0], p[1], p[2] + 0.45, 0.45)) covered++; } if (covered >= 2) continue; }
  if (!onIt) { if (rise >= 0.5) findings.push({ kind: 'ramp', type: 'unreachable', ...base, severity: 120 + Math.min(rise * 10, 100) + (OUTDOOR.has(dz.place) ? 0 : 60) }); continue; }
  if (rise < 0.5) continue;
  for (const [t, dir, y, name] of [[0, -1, s.ya, 'from'], [s.L, 1, s.yb, 'to']]) {
    let ok = false;
    for (const d of [0.35, 0.6, 0.9, 1.3]) { for (const lat of [0, s.hw * 0.6, -s.hw * 0.6]) { const x = s.ax + s.ux * (t + dir * d) - s.uz * lat, z = s.az + s.uz * (t + dir * d) + s.ux * lat; if (reached(x, z, y + off(x, z), 0.55)) { ok = true; break; } } if (ok) break; }
    if (!ok) findings.push({ kind: 'ramp', type: 'dead-end', end: name, endAt: name === 'from' ? base.from : base.to, ...base, severity: 300 + Math.min(rise * 10, 100) + (OUTDOOR.has(dz.place) ? 0 : 60) });
  }
  if (slope > 1.05 && rise > 1) findings.push({ kind: 'ramp', type: 'steep', slopeDeg: round(Math.atan(slope) * 180 / Math.PI, 0), ...base, severity: 80 + Math.min(slope * 20, 80) });
  if (s.hw * 2 < 0.7 && rise > 1) findings.push({ kind: 'ramp', type: 'narrow', ...base, severity: 60 });
}
lap(`ramp findings ${findings.filter(f => f.kind === 'ramp').length}`);

// ---------------------------------------------------------------- zones nobody can stand in
for (const st of zoneStats.values()) {
  const zn = st.zone; if (zn.area < 12 || st.cand < 20) continue;
  if (st.reach > 0) continue;
  if (BOX && !(zn.bb[0] >= BOX[0] && zn.bb[1] >= BOX[1] && zn.bb[2] <= BOX[2] && zn.bb[3] <= BOX[3])) continue;
  const [bx0, bz0, bx1, bz1] = zn.bb;
  findings.push({ kind: 'deadzone', place: zn.place, floor: zn.floor || '', zone: zn.name + (zn.sub ? ' · ' + zn.sub : ''), x: round((bx0 + bx1) / 2), y: round(zn.y0), z: round((bz0 + bz1) / 2), area: round(zn.area, 1), bbox: zn.bb.map(v => round(v)),
    floorCells: { sealed: st.pocket, noFloor: st.nofloor, insideWalls: st.blocked, sampled: st.cand }, type: st.pocket > st.cand * 0.2 ? 'sealed' : st.nofloor > st.cand * 0.6 ? 'no floor' : 'filled with walls', severity: 100 + Math.min(zn.area, 300) });
}
lap(`deadzone findings ${findings.filter(f => f.kind === 'deadzone').length}`);

// ---------------------------------------------------------------- floor that was reachable in a baseline run and no longer is
if (arg('baseline')) {
  const buf = fs.readFileSync(path.resolve(ROOT, arg('baseline'))); const keys = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
  const lostCells = new Map(); let lost = 0; // coarse 1 m cells -> fine cell count
  for (let q = 0; q < keys.length; q++) {
    const k = keys[q]; const v = stateMap.get(k); if (v >= 0 && v < nReach) continue;
    const yb = (k % 2048) - 512, c = Math.floor(k / 2048), j = (c % 32768) - 16384, i = Math.floor(c / 32768) - 16384;
    // a floor that moved a little (a new slab 0.3 m higher or lower) is not lost
    let moved = false; for (const d of [-2, -1, 1, 2]) { const u = stateMap.get(cellKey(i, j) * 2048 + (yb + d + 512)); if (u >= 0 && u < nReach) { moved = true; break; } }
    if (moved) continue; lost++;
    const ck = `${Math.floor(i * G)},${Math.floor(j * G)},${Math.round(yb / 4)}`; lostCells.set(ck, (lostCells.get(ck) || 0) + 1);
  }
  const seen = new Set(); const clusters = [];
  for (const start of lostCells.keys()) {
    if (seen.has(start)) continue; seen.add(start); const stack = [start]; const cl = { n: 0, x0: 1e9, z0: 1e9, x1: -1e9, z1: -1e9, y: 0, cells: 0 };
    while (stack.length) { const ck = stack.pop(); const [x, z, y] = ck.split(',').map(Number); const n = lostCells.get(ck); cl.n += n; cl.cells++; cl.y += y * 2 * n; cl.x0 = Math.min(cl.x0, x); cl.z0 = Math.min(cl.z0, z); cl.x1 = Math.max(cl.x1, x + 1); cl.z1 = Math.max(cl.z1, z + 1);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const dy of [0, 1, -1]) { const nk = `${x + dx},${z + dz},${y + dy}`; if (lostCells.has(nk) && !seen.has(nk)) { seen.add(nk); stack.push(nk); } } }
    clusters.push(cl);
  }
  for (const cl of clusters) {
    const area = cl.n * G * G; if (area < 3) continue; const y = cl.y / cl.n, x = (cl.x0 + cl.x1) / 2, z = (cl.z0 + cl.z1) / 2; const dz = describeZone(x, y, z);
    findings.push({ kind: 'lost', ...dz, x: round(x), y: round(y), z: round(z), area: round(area, 1), bbox: [cl.x0, cl.z0, cl.x1, cl.z1], severity: 500 + Math.min(area, 400) });
  }
  lap(`baseline ${keys.length} reachable cells: ${lost} no longer reachable, ${findings.filter(f => f.kind === 'lost').length} regions of 3 m2 or more`);
}

// ---------------------------------------------------------------- viewpoints for a visual sweep
// one standing point per tile and level, at the most open spot of the tile (corridor middles, hall centres)
const viewpoints = [];
{
  const best = new Map();
  for (let s = 0; s < nReach; s++) {
    if (sC[s] < 0.7) continue; const x = sI[s] * G, z = sJ[s] * G, y = sY[s];
    if ((sI[s] & 3) || (sJ[s] & 3)) continue; // 1 m lattice is plenty
    const zn = zoneOf(x, y, z); if (!zn) continue; const indoor = indoorZone(zn); const T = indoor ? 30 : 70;
    if (zn.place === 'jwmarriott' && y > 57 && !(Math.abs(y - 81.8) < 1 || y > 128)) continue; // guest floors repeat 12F
    const key = zn.place + '|' + (zn.floor || '') + '|' + Math.round(y / 2.4) + '|' + Math.floor(x / T) + '|' + Math.floor(z / T);
    const cxT = (Math.floor(x / T) + 0.5) * T, czT = (Math.floor(z / T) + 0.5) * T; const score = Math.min(sC[s], 3) * 4 - Math.hypot(x - cxT, z - czT) * 0.25;
    const b = best.get(key); if (!b || score > b.score) best.set(key, { score, s, zn, indoor });
  }
  for (const { s, zn, indoor } of best.values()) viewpoints.push({ place: zn.place, floor: zn.floor || '', zone: zn.name, x: round(sI[s] * G), y: round(sY[s]), z: round(sJ[s] * G), indoor, clear: round(sC[s]) });
  viewpoints.sort((a, b) => a.place.localeCompare(b.place) || a.y - b.y || a.x - b.x || a.z - b.z);
}
if (BOX) viewpoints.length = 0;
lap(`viewpoints ${viewpoints.length} (indoor ${viewpoints.filter(v => v.indoor).length})`);

// ---------------------------------------------------------------- ids, maps, output
findings.sort((a, b) => b.severity - a.severity);
const counters = {}; for (const f of findings) { counters[f.kind] = (counters[f.kind] || 0) + 1; f.id = `${f.kind}-${String(counters[f.kind]).padStart(3, '0')}`; }
function png(W, Hh, img, file) {
  const raw = Buffer.alloc((W * 3 + 1) * Hh); for (let j = 0; j < Hh; j++) { raw[j * (W * 3 + 1)] = 0; img.copy(raw, j * (W * 3 + 1) + 1, j * W * 3, (j + 1) * W * 3); }
  const crc = b => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let r = 0xffffffff; for (const x of b) r = t[(r ^ x) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
  const chunk = (ty, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(ty), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(Hh, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
// top-down crop at the finding's level. green reachable, orange sealed, yellow reachable but narrower than 0.9 m,
// pink blocked by walls, grey no floor at this level; black lines = base walls, blue = furniture, red cross = finding.
function drawMap(f, file) {
  let cx = f.x, cz = f.z, half = 16; const y = f.y;
  if (f.bbox) { const ext = Math.max(f.bbox[2] - f.bbox[0], f.bbox[3] - f.bbox[1]) / 2 + 7; if (ext > half) { half = Math.min(Math.ceil(ext), 110); cx = (f.bbox[0] + f.bbox[2]) / 2; cz = (f.bbox[1] + f.bbox[3]) / 2; } }
  const S = half <= 16 ? 16 : half <= 32 ? 12 : half <= 64 ? 8 : 4; f.mapSpan = half * 2; f.mapCentre = [cx, cz];
  const W = half * 2 * S, Hh = W, img = Buffer.alloc(W * Hh * 3, 255);
  const set = (px, py, c) => { if (px < 0 || py < 0 || px >= W || py >= Hh) return; const o = (py * W + px) * 3; img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; };
  const cpx = Math.max(1, Math.round(G * S));
  for (let j = Math.floor((cz - half) / G); j <= Math.ceil((cz + half) / G); j++) for (let i = Math.floor((cx - half) / G); i <= Math.ceil((cx + half) / G); i++) {
    const o = cellHeights(i, j); let fy = -Infinity; for (let q = 1; q <= hpool[o]; q++) { const h = hpool[o + q]; if (h <= y + 0.75 && h >= y - 0.75) { fy = h; break; } }
    let c; if (!isFinite(fy)) c = [150, 150, 150]; else { const t = stateAt(i, j, fy); c = t < 0 ? [255, 200, 200] : sComp[t] !== 1 ? [255, 170, 60] : sC[t] < T2 ? [250, 240, 120] : [175, 235, 175]; }
    const px = Math.round((i * G - G / 2 - (cx - half)) * S), py = Math.round((j * G - G / 2 - (cz - half)) * S); for (let a = 0; a < cpx; a++) for (let b = 0; b < cpx; b++) set(px + a, py + b, c);
  }
  for (let gx = Math.ceil((cx - half) / 5) * 5; gx < cx + half; gx += 5) for (let p = 0; p < Hh; p += 3) set(Math.round((gx - (cx - half)) * S), p, [190, 190, 255]);
  for (let gz = Math.ceil((cz - half) / 5) * 5; gz < cz + half; gz += 5) for (let p = 0; p < W; p += 3) set(p, Math.round((gz - (cz - half)) * S), [190, 190, 255]);
  const seen = new Set();
  for (let bj = Math.floor(cz - half); bj <= Math.floor(cz + half); bj++) for (let bi = Math.floor(cx - half); bi <= Math.floor(cx + half); bi++) { const b = binOf(bi + 0.5, bj + 0.5); if (b < 0) continue; for (let k = wallBins.off[b]; k < wallBins.off[b + 1]; k++) seen.add(wallBins.idx[k]); }
  for (const wi of seen) { const w = walls[wi]; if (y + STEP >= w.y1 || y + HEIGHT <= w.y0) continue; const L = Math.hypot(w.bx - w.ax, w.bz - w.az) * S * 2 + 1; for (let t = 0; t <= L; t++) set(Math.round((w.ax + (w.bx - w.ax) * t / L - (cx - half)) * S), Math.round((w.az + (w.bz - w.az) * t / L - (cz - half)) * S), w._d ? [40, 90, 230] : [0, 0, 0]); }
  { const mx = Math.round((f.x - (cx - half)) * S), mz = Math.round((f.z - (cz - half)) * S); for (let t = -7; t <= 7; t++) for (const [a, b] of [[t, t], [t, -t], [t + 1, t], [t + 1, -t]]) set(mx + a, mz + b, [230, 0, 0]); }
  png(W, Hh, img, file);
}
// --mapat "name:x,y,z,half;..." draws extra crops (debugging aid)
for (const spec of (arg('mapat', '') || '').split(';').filter(Boolean)) { const [name, rest] = spec.split(':'); const [x, y, z, half = 16] = rest.split(',').map(Number); drawMap({ x, y, z, bbox: [x - half + 7, z - half + 7, x + half - 7, z + half - 7] }, path.join(OUT, 'maps', `at-${name}.png`)); }
let mapped = 0; const perKind = {};
for (const f of findings) { perKind[f.kind] = (perKind[f.kind] || 0) + 1; if (perKind[f.kind] > MAPS) continue; f.map = `maps/${f.id}.png`; drawMap(f, path.join(OUT, f.map)); mapped++; }
// ---------------------------------------------------------------- review list: drop what is by design, fold repeats
// A finding is kept for review when a visitor would notice it. Everything dropped is counted in `dismissed`.
const dismissed = {}; const drop = (f, why) => { dismissed[why] = (dismissed[why] || 0) + 1; f.dismissed = why; };
for (const f of findings) {
  if (f.kind === 'pocket') {
    if (f.arrivals.length) continue;
    const blocked = f.rim ? f.rim.share.furniture + f.rim.share.ledge : 0;
    if (f.area < 6) drop(f, 'pocket under 6 m2 (behind a counter, inside a kiosk)');
    else if (f.exitOnly && f.area < 30) drop(f, 'small ledge that can only be stepped off');
    else if (!f.rim) drop(f, 'pocket with no reachable floor within 1 m (inside solid structure)');
    else if (f.area < 50 && !(blocked >= 0.25 && f.area >= 12)) drop(f, 'room or stall under 50 m2 closed by its own walls or counters');
  } else if (f.kind === 'deadzone') { if (f.type === 'sealed' && /^\d{3,4}호$/.test(f.zone)) drop(f, 'hotel guest room (closed by design)'); }
  else if (f.kind === 'pinch') { if (f.smallerSide < 12) drop(f, 'narrow gap into an area under 12 m2'); }
  else if (f.kind === 'ramp') { if ((f.type === 'narrow' || f.type === 'steep') && !f.place) drop(f, 'outdoor OSM steps drawn narrow or steep'); }
}
const groups = []; const gIndex = new Map();
for (const f of findings) {
  if (f.dismissed) continue;
  const size = f.area ?? f.edgeLength ?? f.smallerSide ?? f.rise ?? 0;
  // the same footprint on several floors is one thing to look at
  const vKey = [f.kind, f.type || '', f.place, Math.round(f.x / 1.5), Math.round(f.z / 1.5), Math.round(Math.log2(size + 1) * 2)].join('|');
  let g = gIndex.get(vKey);
  if (!g) { g = { key: vKey, kind: f.kind, type: f.type || '', place: f.place, lead: f, members: [] }; gIndex.set(vKey, g); groups.push(g); }
  g.members.push(f); if (Math.abs(f.y) < Math.abs(g.lead.y)) g.lead = f;
}
// fold neighbours of the same kind on the same floor (several gaps around one shop, several edges of one deck)
const clusters = [];
for (const g of groups.sort((a, b) => b.lead.severity - a.lead.severity)) {
  const R = g.kind === 'pocket' ? 0 : g.kind === 'fall' ? 14 : 9;
  const c = R ? clusters.find(c => c.kind === g.kind && c.place === g.place && c.type === g.type && Math.abs(c.lead.y - g.lead.y) < 1.5 && c.parts.some(p => Math.hypot(p.lead.x - g.lead.x, p.lead.z - g.lead.z) < R)) : null;
  if (c) c.parts.push(g); else clusters.push({ kind: g.kind, type: g.type, place: g.place, lead: g.lead, parts: [g] });
}
const review = clusters.map((c, n) => ({
  rid: `R${String(n + 1).padStart(3, '0')}`, kind: c.kind, type: c.type, place: c.place, floor: c.lead.floor, zone: c.lead.zone, at: [c.lead.x, c.lead.y, c.lead.z], lead: c.lead.id,
  floors: [...new Set(c.parts.flatMap(p => p.members.map(m => m.floor)))], count: c.parts.reduce((a, p) => a + p.members.length, 0),
  members: c.parts.flatMap(p => p.members.map(m => m.id)).slice(0, 40), severity: c.lead.severity,
}));
lap(`review list ${review.length} (from ${findings.length} findings; dismissed ${JSON.stringify(dismissed)})`);
for (const r of review) { const f = findings.find(f => f.id === r.lead); if (!f.map) { f.map = `maps/${f.id}.png`; drawMap(f, path.join(OUT, f.map)); } r.map = f.map; r.mapSpan = f.mapSpan; r.mapCentre = f.mapCentre; }
fs.writeFileSync(path.join(OUT, 'review.json'), JSON.stringify({ review, dismissed }, null, 1));
fs.writeFileSync(path.join(OUT, 'viewpoints.json'), JSON.stringify(viewpoints));
const summary = { generated: new Date().toISOString(), grid: G, counts: counters, reachableFloorM2: Math.round(nReach * G * G), seedsWithoutFloor: seedLog.noFloor, seedsInsideWalls: seedLog.inWall,
  legend: 'maps: green reachable, yellow reachable but narrower than ~0.9 m, orange sealed, pink blocked by walls, grey no floor at this level, black base walls, blue furniture walls, red cross = finding; mapSpan metres across (32 unless the finding is larger), 5 m grid, north up, east right' };
fs.writeFileSync(path.join(OUT, 'findings.json'), JSON.stringify({ summary, findings }, null, 1));
const line = f => `${f.id} [${f.place}/${f.floor}] ${f.zone} @(${f.x},${f.y},${f.z}) ` + (f.kind === 'pocket' ? `${f.area} m2${f.arrivals.length ? ' CONTAINS ' + f.arrivals.join(', ') : ''}${f.exitOnly ? ' exit-only' : ''}${f.barrier ? ` barrier ${f.barrier.thickness} m: ${f.barrier.code.map(c => c.code).slice(0, 2).join(' | ')}` : ' (no reachable floor beside it)'}` : f.kind === 'pinch' ? `gap ${f.gapWidth[0]}-${f.gapWidth[1]} m between ${f.sides.join(' / ')} m2: ${f.code.map(c => c.code).slice(0, 2).join(' | ')}` : f.kind === 'fall' ? `${f.type} ${f.edgeLength} m edge, drop ${JSON.stringify(f.drop)} -> ${f.landing}` : f.kind === 'lost' ? `${f.area} m2 was reachable in the baseline run and is not now, bbox ${JSON.stringify(f.bbox)}` : f.kind === 'ramp' ? `${f.type}${f.end ? ' at ' + f.end + ' end ' + JSON.stringify(f.endAt) : ''} rise ${f.rise} run ${f.run} w ${f.width}${f.moving ? ' moving' : ''}: ${f.code}` : `${f.type} ${f.area} m2 ${JSON.stringify(f.floorCells)}`);
fs.writeFileSync(path.join(OUT, 'findings.txt'), findings.map(line).join('\n') + '\n');
lap(`wrote ${findings.length} findings (${JSON.stringify(counters)}), ${mapped} maps -> ${path.relative(ROOT, OUT)}`);
