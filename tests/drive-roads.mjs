// How much of the main roads round 고속터미널 a car can really drive: an autopilot drives every lane of
// 신반포로, 사평대로, 반포대로 and the other named main roads (street level only: the 사평지하도로 tunnel and
// the 반포대교 / 고가도로 bridge decks are left out) in the real page, against the same walls, floors and
// building outlines as the game, and counts the metres it gets along each lane. Where it gets stuck it
// records the point and what stopped it (wall, outline, floor edge, district bounds), then starts again a
// little further on.
//   node tests/drive-roads.mjs              each outdoor district in its own page, as the game streams them
//   node tests/drive-roads.mjs --legacy     the phase 1 rule: the core district only, bounds 150 m past it
// options: --areas core,banpo,jamwon  --min <metres>  --json <file>
import { chromium } from 'playwright';
import fs from 'node:fs';
import { serve } from './serve.mjs';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const LEGACY = A.includes('--legacy');
const areas = (arg('areas', LEGACY ? 'core' : 'core,banpo,jamwon')).split(',');
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const ROADS = ['신반포로', '사평대로', '반포대로', '사평지하도로', '고무래로', '서초중앙로', '잠원로', '강남터미널고가도로'];
const result = { legacy: LEGACY, areas: {}, roads: {}, stuck: [] };
for (const area of areas) {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?area=out:${area}&traffic=0&peds=0&fixedres`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 300000 });
  const r = await page.evaluate(async ({ ROADS, LEGACY, area }) => {
    const W = await import('/js/drive/world.js'), P = await import('/js/drive/physics.js'), S = await import('/js/drive/specs.js'), AR = await import('/js/areas.js');
    const osm = await fetch('/data/osm.json').then(r => r.json());
    const w = window.__world, phys = w.phys, D = AR.DISTRICTS.find(d => d.id === area), B = D.box;
    // the world the game gives the car in this page (phase 1: the district + 150 m; now js/drive/world.js decides)
    const opts = LEGACY ? { bounds: { minX: B[0] - 150, minZ: B[1] - 150, maxX: B[2] + 150, maxZ: B[3] + 150 }, blockers: W.carBlockers(osm) }
      : (W.driveWorldOptions ? W.driveWorldOptions(osm, B) : { bounds: { minX: B[0] - 150, minZ: B[1] - 150, maxX: B[2] + 150, maxZ: B[3] + 150 }, blockers: W.carBlockers(osm) });
    const sys = W.createDriveWorld(phys, opts);
    // metres count while the car's centre is in this page's own district (each district counts its own part once);
    // in legacy mode everything the page lets the car reach counts
    const counts = (x, z) => LEGACY ? true : AR.districtAt(x, z).id === area;
    const spec = S.driveSpec('car');
    const lanes = [];
    for (const rd of osm.roads) {
      if (!ROADS.includes(rd.name) || rd.tunnel || rd.bridge || (rd.layer ?? 0) !== 0) continue;
      if (!['primary', 'secondary', 'tertiary', 'trunk', 'primary_link', 'secondary_link', 'residential'].includes(rd.hw)) continue;
      const offs = rd.oneway ? [0] : [rd.width / 4, -rd.width / 4];
      for (const off of offs) {
        let pts = rd.pts.map((p, i) => {
          const a = rd.pts[Math.max(0, i - 1)], b = rd.pts[Math.min(rd.pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          // right of travel along the way: (-dz, dx)
          return [p[0] - (b[1] - a[1]) / L * off, p[1] + (b[0] - a[0]) / L * off];
        });
        if (off < 0) pts = pts.reverse();
        const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        lanes.push({ name: rd.name, id: rd.id, half: rd.width / 2, pts, cum, L: cum[cum.length - 1] });
      }
    }
    const at = (ln, s) => {
      s = Math.max(0, Math.min(ln.L, s)); let k = 1; while (k < ln.cum.length - 1 && ln.cum[k] < s) k++;
      const a = ln.pts[k - 1], b = ln.pts[k], l = ln.cum[k] - ln.cum[k - 1] || 1, t = (s - ln.cum[k - 1]) / l;
      return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
    };
    const project = (ln, x, z, s0) => {   // arc length of the closest point, searched near s0
      let best = s0, bd = Infinity;
      for (let s = Math.max(0, s0 - 6); s <= Math.min(ln.L, s0 + 12); s += 0.25) { const p = at(ln, s), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = s; } }
      return { s: best, d: Math.sqrt(bd) };
    };
    const inB = (x, z) => { const b = sys.bounds; return !b || (x > b.minX + 1.2 && x < b.maxX - 1.2 && z > b.minZ + 1.2 && z < b.maxZ - 1.2); };
    // can a car stand here, facing h? (floor under both bumpers and the middle, no circle pushed)
    const q = { x: 0, z: 0 };
    function stand(x, z, h) {
      const f = phys.support(x, z, 1.2, sys.accept); if (!Number.isFinite(f.y) || f.y < -1) return null;
      const y = f.y, sh = Math.sin(h), ch = Math.cos(h);
      for (const o of [spec.L / 2 - 0.1, 0, -(spec.L / 2 - 0.1)]) if (!sys.floorAt(x + sh * o, z + ch * o, y)) return null;
      for (const o of [spec.L / 2 - spec.W / 2, 0, -(spec.L / 2 - spec.W / 2)]) { q.x = x + sh * o; q.z = z + ch * o; if (sys.collision.resolveCircle(q, spec.W / 2 + 0.03, y).hit) return null; }
      return inB(x, z) ? y : null;
    }
    function cause(v) {
      const sh = Math.sin(v.heading), ch = Math.cos(v.heading), fx = v.pos.x + sh * (spec.L / 2), fz = v.pos.z + ch * (spec.L / 2);
      if (!inB(fx, fz)) return 'bounds';
      if (v.edge || !sys.floorAt(fx + sh * 0.6, fz + ch * 0.6, v.pos.y)) return 'floor';
      const p = { x: fx, z: fz }; phys.resolve(p, 1, v.pos.y, v.pos.y + 1.4, 0.3);
      if (Math.hypot(p.x - fx, p.z - fz) > 1e-4) return 'wall';
      const o = { x: fx, z: fz }; if (sys.collision.resolveCircle(o, 1, v.pos.y).hit) return 'outline';
      return 'other';   // a corner or side circle, or a slide the autopilot could not steer out of
    }
    const roads = {}, stuck = [];
    const H = P.H_STEP;
    for (const ln of lanes) {
      const R = roads[ln.name] ??= { lanes: 0, total: 0, drivable: 0 };
      R.lanes++;
      for (let s = 0; s < ln.L; s += 2) { const p = at(ln, s); if (counts(p.x, p.z)) R.total += Math.min(2, ln.L - s); }
      let s = 0;
      while (s < ln.L - 3) {
        // find a place to start
        let p = at(ln, s), y = null;
        while (s < ln.L - 3 && ((y = stand(p.x, p.z, p.h)) === null)) { s += 2; p = at(ln, s); }
        if (y === null) break;
        const v = { spec, pos: { x: p.x, y, z: p.z }, heading: p.h }; P.initPhysics(v);
        let cur = s, best = s, idle = 0, why = null;
        for (let n = 0; n < 120 * 600; n++) {
          const pr = project(ln, v.pos.x, v.pos.z, cur); cur = pr.s;
          if (cur > best + 0.05) { for (let k = best; k < cur; k += 0.5) { const m = at(ln, k); if (counts(m.x, m.z)) R.drivable += Math.min(0.5, cur - k); } best = cur; idle = 0; }
          else idle += H;
          if (cur >= ln.L - 1.5) break;
          if (pr.d > ln.half + 3) { why = 'off the road'; break; }
          if (idle > 3) { why = cause(v); break; }
          const t = at(ln, cur + 7), want = Math.atan2(t.x - v.pos.x, t.z - v.pos.z);
          let d = want - v.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
          const sp = v.speed, c = v.controls;
          c.steer = Math.max(-1, Math.min(1, d * 2.5)); c.throttle = sp < 9 ? 0.7 : 0; c.brake = sp > 11 ? 0.5 : 0; c.handbrake = false; c.analog = true;
          sys.step(v, H);
        }
        if (why) { const m = at(ln, best); if (counts(m.x, m.z)) stuck.push({ road: ln.name, id: ln.id, x: +v.pos.x.toFixed(1), z: +v.pos.z.toFixed(1), why }); }
        s = Math.max(best + 3, s + 2);
      }
    }
    return { roads, stuck };
  }, { ROADS, LEGACY, area });
  result.areas[area] = { errors: errs };
  for (const [k, v] of Object.entries(r.roads)) { const R = result.roads[k] ??= { lanes: 0, total: 0, drivable: 0 }; R.lanes += v.lanes; R.total += v.total; R.drivable += v.drivable; }
  result.stuck.push(...r.stuck.map(s => ({ ...s, area })));
  await page.close();
}
let tot = 0, drv = 0;
for (const [k, v] of Object.entries(result.roads).sort((a, b) => b[1].total - a[1].total)) {
  tot += v.total; drv += v.drivable;
  const n = result.stuck.filter(s => s.road === k).length;
  console.log(`${k.padEnd(10)} ${String(Math.round(v.drivable)).padStart(6)} / ${String(Math.round(v.total)).padStart(6)} m of lane (${(100 * v.drivable / Math.max(1, v.total)).toFixed(0)}%), stopped ${n}×`);
}
console.log(`all        ${String(Math.round(drv)).padStart(6)} / ${String(Math.round(tot)).padStart(6)} m of lane (${(100 * drv / Math.max(1, tot)).toFixed(0)}%)`);
const why = {}; for (const s of result.stuck) why[s.why] = (why[s.why] || 0) + 1;
console.log('stuck points by cause', JSON.stringify(why));
if (A.includes('--list')) for (const s of result.stuck) console.log(' ', s.area, s.road, s.id, s.x, s.z, s.why);
result.total = tot; result.drivable = drv;
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(result, null, 1));
const min = +arg('min', 0);
await browser.close(); srv.close();
if (drv < min) { console.log(`FAIL: ${Math.round(drv)} m drivable, expected at least ${min}`); process.exit(1); }
console.log('OK');
