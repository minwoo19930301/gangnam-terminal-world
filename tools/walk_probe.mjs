// Walk with the real player controller (same physics as the game, no WebGL).
// usage: node tools/walk_probe.mjs [--places a,b] [--city] [--find] "x,y,z" "x,z[,y]" ["x,z[,y]" ...]
//   The first point is where the player is placed (y = floor height). Without --find the player holds
//   "forward" straight at each next point in turn and then stands still until it has landed (`FELL x m` marks a
//   free fall deeper than a step; walking down stairs does not count). With --find a
//   route to the LAST point is searched on a 0.25 m grid (as tests/walk.mjs does) and then replayed with the
//   controller; give that last point as "x,z,y" to name the floor you mean (otherwise any level counts).
// Prints where each leg ended, so a blocked doorway, a fall or a too-narrow gap shows up as numbers.
import * as THREE from 'three';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 10 })) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? (() => ({ addColorStop() { } })) : k === 'getImageData' ? (() => ({ data: new Uint8ClampedArray(4) })) : (typeof k === 'string' && /^[a-z]/.test(k) && !['canvas', 'font', 'fillStyle', 'strokeStyle', 'lineWidth', 'textAlign', 'textBaseline', 'globalAlpha', 'globalCompositeOperation', 'shadowColor', 'shadowBlur', 'lineCap', 'lineJoin', 'filter', 'imageSmoothingEnabled'].includes(k) ? () => { } : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
globalThis.__makeCanvas = (w, h) => ({ width: w, height: h, getContext: () => ctx, style: {} });
const { createPhysics, createPlayer } = await import('../js/physics.js');
const { createKit } = await import('../js/kit.js');
const { buildCity } = await import('../js/city.js');
const { PLACES } = await import('../js/places/index.js');
const osm = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/osm.json'), 'utf8'));
const A = process.argv.slice(2); const flag = k => A.includes('--' + k); const opt = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
// modules are always built in the game's own order (js/places/index.js): some probe their neighbours while building
const ids = opt('places') ? PLACES.filter(id => opt('places').split(',').includes(id)) : PLACES;
const pts = A.filter((a, i) => /^-?\d/.test(a) && A[i - 1] !== '--places').map(a => a.split(',').map(Number));
if (pts.length < 2) { console.log('need a start "x,y,z" and at least one target "x,z"'); process.exit(2); }
const phys = createPhysics(); const K = createKit(THREE, new THREE.Scene(), { osm, phys }); K.onNight = () => { };
const claimed = { b: new Set(), r: new Set(), a: new Set() }; const mods = [];
for (const id of ids) { const m = await import(url.pathToFileURL(path.join(ROOT, 'js/places', id + '.js')).href); mods.push([id, m]); for (const c of m.meta?.claims || []) claimed.b.add(c); for (const c of m.meta?.claimRoads || []) claimed.r.add(c); for (const c of m.meta?.claimAreas || []) claimed.a.add(c); }
for (const [id, m] of mods) { K._.setCurrent(id, m.meta); m.build(K); }
if (flag('city') || !opt('places')) { K._.setCurrent('city'); buildCity(K, osm, { claimedBuildings: claimed.b, claimedRoads: claimed.r, claimedAreas: claimed.a }); }
await K._.buildAllDetail();
const zoneName = p => { const z = phys.zoneAt(p.x, p.y + 0.1, p.z); return z ? `${z.place}/${z.floor || ''} ${z.name}` : '(no zone)'; };
const fmt = p => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`;
const player = createPlayer(phys); const [sx, sy, sz] = pts[0]; player.teleport(sx, sy + 0.05, sz);
for (let i = 0; i < 30; i++) player.update(1 / 60, { f: 0, s: 0 });
console.log(`start ${fmt(player)} ${zoneName(player)}${Math.abs(player.y - sy) > 0.6 ? `  !! no floor near y=${sy} here (settled at ${player.y.toFixed(2)})` : ''}`);
let fallen = 0, airStart = null; // deepest single free fall since the last leg report
const trackFall = () => { if (!player.grounded) { if (airStart === null) airStart = player.y; } else if (airStart !== null) { fallen = Math.max(fallen, airStart - player.y); airStart = null; } };
function walkTo(x, z, label) {
  const d0 = Math.hypot(x - player.x, z - player.z); let best = d0, idle = 0, minY = player.y, maxDrop = 0, lastY = player.y;
  for (let f = 0; f < Math.max(240, d0 / player.speed * 60 * 4); f++) {
    const d = Math.hypot(x - player.x, z - player.z); if (d < 0.2) return { ok: true, minY };
    player.yaw = Math.atan2(player.x - x, player.z - z); player.update(Math.min(1 / 60, d / player.speed), { f: 1, s: 0 }); trackFall();
    if (lastY - player.y > maxDrop) maxDrop = lastY - player.y; lastY = player.y; if (player.y < minY) minY = player.y;
    if (player.y < -140) return { ok: false, why: 'fell out of the world (void)', minY };
    const nd = Math.hypot(x - player.x, z - player.z); if (nd < best - 0.004) { best = nd; idle = 0; } else if (++idle > 45) return { ok: false, why: `stopped ${nd.toFixed(2)} m short (blocked)`, minY };
  }
  return { ok: false, why: 'timed out', minY };
}
if (flag('find')) {
  const R = 0.32, H = 1.75, STEP = 0.5, G = 0.25; const [gx, gz, gyRaw] = pts[pts.length - 1].length === 3 && pts.length === 2 ? [pts[1][0], pts[1][1], pts[1][2]] : pts[pts.length - 1];
  const free = (x, z, y) => { const p = { x, z }; phys.resolve(p, R, y, y + H, STEP); return Math.hypot(p.x - x, p.z - z) < 0.03; };
  const floorAt = (x, z, y) => { let b = -Infinity; for (const [ox, oz] of [[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]]) { const s = phys.support(x + ox, z + oz, y + STEP); if (s.y > b) b = s.y; } return b; };
  const x0 = player.x, z0 = player.z, pad = 45, bb = [Math.min(x0, gx) - pad, Math.min(z0, gz) - pad, Math.max(x0, gx) + pad, Math.max(z0, gz) + pad];
  const seen = new Map(); const q = [[0, 0, player.y, null]]; seen.set('0,0,' + Math.round(player.y * 2), 1); let hit = null, n = 0;
  while (q.length && n++ < 3000000) { const cur = q.shift(); const [i, j, y] = cur; const x = x0 + i * G, z = z0 + j * G;
    if (Math.hypot(x - gx, z - gz) < 0.6 && (gyRaw === undefined || Math.abs(y - gyRaw) < 0.8)) { hit = cur; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj, nx = x0 + ni * G, nz = z0 + nj * G; if (nx < bb[0] || nx > bb[2] || nz < bb[1] || nz > bb[3]) continue; const ny = floorAt(nx, nz, y); if (!isFinite(ny) || ny < y - 0.6 || ny > y + STEP) continue; const k = ni + ',' + nj + ',' + Math.round(ny * 2); if (seen.has(k)) continue; seen.set(k, 1); if (!free(nx, nz, ny)) continue; q.push([ni, nj, ny, cur]); } }
  if (!hit) { console.log(`NO ROUTE on the 0.25 m grid from start to (${gx}, ${gz}) within ${pad} m (${n} cells searched). Either it is sealed or the only way is narrower than about 0.85 m.`); process.exit(1); }
  const steps = []; for (let c = hit; c[3]; c = c[3]) steps.push(c); steps.reverse(); let len = 0, ok = true;
  for (const [i, j] of steps) { const r = walkTo(x0 + i * G, z0 + j * G); len += G; if (!r.ok) { console.log(`route found on the grid (${(steps.length * G).toFixed(1)} m) but the controller ${r.why} at ${fmt(player)} after ${len.toFixed(1)} m`); ok = false; break; } }
  let settle = 0; while (ok && !player.grounded && settle++ < 600 && player.y > -140) player.update(1 / 60, { f: 0, s: 0 });
  if (ok && gyRaw !== undefined && Math.abs(player.y - gyRaw) > 0.8) { console.log(`route found on the grid (${(steps.length * G).toFixed(1)} m) but the controller ended at ${fmt(player)}, not on the floor at y ${gyRaw}`); ok = false; }
  if (ok) console.log(`ROUTE OK: ${(steps.length * G).toFixed(1)} m on foot, arrived ${fmt(player)} ${zoneName(player)}`);
  process.exit(ok ? 0 : 1);
}
let allOk = true;
for (let i = 1; i < pts.length; i++) {
  const [x, z] = pts[i]; const from = { x: player.x, y: player.y, z: player.z }; const r = walkTo(x, z);
  let settle = 0; while (!player.grounded && settle++ < 600 && player.y > -140) { player.update(1 / 60, { f: 0, s: 0 }); trackFall(); }
  if (airStart !== null) { fallen = Math.max(fallen, airStart - player.y); airStart = null; }
  // a free fall of more than a step-down; walking down stairs or a ramp does not count
  const dy = player.y - from.y; const fell = fallen > 0.75 ? `  FELL ${fallen.toFixed(2)} m` : ''; fallen = 0;
  console.log(`leg ${i} -> (${x}, ${z}): ${r.ok ? 'reached' : 'FAILED: ' + r.why}; standing at ${fmt(player)} ${zoneName(player)}; height change ${dy.toFixed(2)} m${fell}`);
  if (!r.ok) { allOk = false; break; }
}
process.exit(allOk ? 0 : 1);
