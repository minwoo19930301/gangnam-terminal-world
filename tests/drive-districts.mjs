// Driving across a district edge: west on 신반포로 from the 고속터미널 district into 반포, the page reloads
// at the next district and the player is still in the same car, at the same place, still rolling.
// The weather picked with Y and the third-person view go along. Then a long drive on: the autopilot keeps to the
// westbound carriageway for a few hundred metres. Then the east end: 신반포로 eastbound from 고속터미널 into 잠원,
// and back west on the other carriageway into 고속터미널 again.
// usage: node tests/drive-districts.mjs [--out shots/drive]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { serve } from './serve.mjs';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const out = arg('out', 'shots/drive'); fs.mkdirSync(out, { recursive: true });
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const logs = [];
page.on('pageerror', e => logs.push('pageerror ' + e.message));
const ready = () => page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 300000 });
// westbound 신반포로 (OSM 828782197 then 1532298610), from inside the core district to well into 반포
const ROUTE = [[-168, -67], [-276, -24], [-282, -22], [-321, -9], [-331, -5], [-341, -2], [-353, 3], [-361, 6], [-379, 12], [-608, 101], [-622, 107], [-685, 130], [-841, 186]];
await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&traffic=0#/street?p=-200,0.2,-40,90`, { waitUntil: 'load' });
await ready();
const S = () => page.evaluate(() => {
  const w = window.__world || {}, d = w.drive, c = d?.car || d?.cars[0], l = document.getElementById('loading');
  return { area: w.area, errors: w.errors, active: !!d?.active, car: c && { x: c.pos.x, z: c.pos.z, h: c.heading, kmh: c.speed * 3.6 }, player: w.player && { x: w.player.x, z: w.player.z },
    loading: !!l && !l.classList.contains('hidden') };
});
let s = await S();
assert.equal(s.area, 'out:core');
// bring the player's car to the start of the route and get in (a map jump to the car, then F)
await page.evaluate(([[x0, z0], [x1, z1]]) => {
  const w = window.__world, c = w.drive.cars[0], h = Math.atan2(x1 - x0, z1 - z0);
  c.pos.x = x0; c.pos.z = z0; c.heading = h; c.render();
  const l = 3.2; w.player.teleport(x0 + Math.cos(h) * l, 0, z0 - Math.sin(h) * l, h);
}, ROUTE);
await page.waitForTimeout(300);
// rain and the third-person view: both go along with the car to the next district
await page.keyboard.press('KeyY');
await page.keyboard.press('KeyV');
await page.waitForFunction(() => window.__world.character.view === 3, null, { timeout: 120000 });
await page.keyboard.press('KeyF');
await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 10000 });
s = await S(); assert.ok(s.active, 'in the car');
// autopilot, in the page: follows the westbound axis one lane in from the kerb, and moves a lane over when a
// stopped car or a bus stop stands in its lane within 30 m (probed against the same walls the car hits)
const AUTOPILOT = `window.__ap = (AXIS, kmhWant) => {
  const w = window.__world, c = w.drive.car, phys = w.phys, sys = w.drive.sys; if (!c) return null;
  const ap = window.__apState ??= { lane: 3 };
  const seg = []; for (let i = 1; i < AXIS.length; i++) { const [ax, az] = AXIS[i - 1], [bx, bz] = AXIS[i], l = Math.hypot(bx - ax, bz - az); seg.push({ ax, az, dx: (bx - ax) / l, dz: (bz - az) / l, l }); }
  let bi = 0, bd = Infinity, bt = 0;
  seg.forEach((g, i) => { const t = Math.max(0, Math.min(g.l, (c.pos.x - g.ax) * g.dx + (c.pos.z - g.az) * g.dz)), d = Math.hypot(c.pos.x - g.ax - g.dx * t, c.pos.z - g.az - g.dz * t); if (d < bd) { bd = d; bi = i; bt = t; } });
  const at = (s, lat) => { let i = bi; s += bt; while (i < seg.length - 1 && s > seg[i].l) { s -= seg[i].l; i++; } const g = seg[i]; return { x: g.ax + g.dx * s + g.dz * lat, z: g.az + g.dz * s - g.dx * lat }; };
  const q = { x: 0, z: 0 };
  const free = lat => { for (let s = 3; s <= 30; s += 1.5) { const p = at(s, lat); q.x = p.x; q.z = p.z; if (sys.collision.resolveCircle(q, 1.3, c.pos.y).hit) return false; } return true; };
  if (!free(ap.lane)) for (const l of [3, 0.5, 5.5, -1.5]) if (l !== ap.lane && free(l)) { ap.lane = l; break; }
  const t = at(9, ap.lane); let d = Math.atan2(t.x - c.pos.x, t.z - c.pos.z) - c.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
  const kmh = c.speed * 3.6, keys = [];
  if (kmh < kmhWant - 2) keys.push('KeyW'); if (kmh > kmhWant + 8) keys.push('KeyS');
  if (d > 0.04) keys.push('KeyA'); else if (d < -0.04) keys.push('KeyD');
  return keys;
};`;
async function drive(until, route = ROUTE, ms = 120000) {
  const t0 = Date.now(); let held = new Set();
  const want = async keys => { for (const k of held) if (!keys.has(k)) await page.keyboard.up(k); for (const k of keys) if (!held.has(k)) await page.keyboard.down(k); held = keys; };
  while (Date.now() - t0 < ms) {
    s = await S();
    if (!s.car || until(s)) break;
    const keys = await page.evaluate(([src, axis]) => { if (!window.__ap) (0, eval)(src); if (window.__apRoute !== JSON.stringify(axis[0])) { window.__apRoute = JSON.stringify(axis[0]); window.__apState = null; } return window.__ap(axis, 50); }, [AUTOPILOT, route]);
    if (!keys) break;
    await want(new Set(keys)); await page.waitForTimeout(40);
  }
  await want(new Set());
  return s;
}
// on to the district edge with the autopilot steering until the loading screen shows (the throttle alone, nobody
// steering, could leave the car against a kerb on a bend and carry it in at walking pace). Returns the last state
// read before the reload took the page.
async function driveIntoReload(route) {
  let last = s;
  try {
    await drive(st => { if (st.car) last = st; return st.loading; }, route, 60000);
  } catch (e) {
    if (!/context|navigat|Target closed|destroyed/i.test(e.message)) throw e;   // the reload took the page mid-call
  }
  for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) await page.keyboard.up(k).catch(() => { });
  return last;
}
const before = await drive(s => s.car.x < -420);
console.log('approaching the edge', JSON.stringify(before.car));
// on through the reload, still steered
await driveIntoReload(ROUTE);
const reloadAt = Date.now();
await page.waitForFunction(() => window.__world?.area === 'out:banpo' && window.__world?.ready, null, { timeout: 300000 });
console.log(`reloaded into 반포 in ${((Date.now() - reloadAt) / 1000).toFixed(1)} s`);
s = await S();
assert.equal(s.area, 'out:banpo');
await page.waitForFunction(() => window.__world.character.view === 3, null, { timeout: 120000 }).catch(() => { });
const kept = await page.evaluate(() => ({ weather: window.__world.weather.state.name, view: window.__world.character.view }));
assert.deepEqual(kept, { weather: 'rain', view: 3 }, 'weather and view kept through the reload');
assert.ok(s.active, 'still in the car after the district reload');
assert.ok(s.car.x < -440 && s.car.x > -560, 'the car is where it left the core district: ' + JSON.stringify(s.car));
assert.ok(s.car.kmh > 10, 'still rolling after the reload: ' + s.car.kmh);
console.log('after the reload', JSON.stringify(s.car));
await page.evaluate(() => window.__world.setTimeMode('day'));
// on west along 신반포로
const startX = s.car.x;
s = await drive(s => s.car.x < -800);
const far = startX - s.car.x; console.log('end of drive', JSON.stringify(s.car));
assert.ok(far > 250, 'drove on along 신반포로 in 반포: ' + far);
console.log(`drove ${far.toFixed(0)} m on in 반포, ${s.car.kmh.toFixed(0)} km/h at x ${s.car.x.toFixed(0)}`);
await page.screenshot({ path: path.join(out, '5-long-road.png') }); console.log('shot', path.join(out, '5-long-road.png'));
assert.deepEqual(s.errors, []);

// ---- the east end: 신반포로 eastbound (OSM 828782198, 218722042, 562661077) from 고속터미널 into 잠원 ----
const EAST = [[207, -196], [309, -235], [351, -251], [361, -255], [403, -270], [413, -274], [464, -293], [569, -331], [598, -342], [610, -346], [718, -386], [897, -452]];
const WEST = [[912, -474], [870, -458], [713, -398], [661, -377], [594, -353], [410, -286], [375, -274], [355, -267], [310, -250], [258, -230], [184, -201]];
async function cross(route, x0, z0, test, area, name) {
  // put the car (the player sits in it) on the route at (x0, z0), facing along it
  await page.evaluate(([route, x0, z0]) => {
    const c = window.__world.drive.car; let best = 1, bd = Infinity;
    for (let i = 1; i < route.length; i++) { const d = Math.hypot(route[i][0] - x0, route[i][1] - z0); if (d < bd) { bd = d; best = i; } }
    const [ax, az] = route[best - 1], [bx, bz] = route[best];
    c.pos.x = x0; c.pos.z = z0; c.heading = Math.atan2(bx - ax, bz - az); c.ph.vx = c.ph.vy = c.ph.r = 0; c.speed = 0; c.render();
  }, [route, x0, z0]);
  s = await drive(test, route);
  s = await driveIntoReload(route);
  const t = Date.now();
  await page.waitForFunction(a => window.__world?.area === a && window.__world?.ready, area, { timeout: 300000 });
  const r = await S();
  assert.ok(r.active, `still in the car after the reload into ${name}`);
  // (the autopilot drives on until the loading screen shows: the car goes on 30 to 60 m before the page reloads)
  assert.ok(Math.hypot(r.car.x - s.car.x, r.car.z - s.car.z) < 90, `the car is where it left (${name}): ` + JSON.stringify([s.car, r.car]));
  // (the speed it was carried in with)
  const res = await page.evaluate(() => window.__world.drive.resumed);
  assert.ok(res && res.speed * 3.6 > 30, `rolling on in ${name} at the speed it left with: ` + JSON.stringify(res));
  console.log(`${name}: reloaded in ${((Date.now() - t) / 1000).toFixed(1)} s, still in the car, carried in at ${(res.speed * 3.6).toFixed(0)} km/h, ${Math.hypot(r.car.x - s.car.x, r.car.z - s.car.z).toFixed(1)} m on`);
  s = r;
}
// the car carried into 반포 stays there: start the east end from the parked car by the terminal
await page.evaluate(() => sessionStorage.removeItem('gtw.car'));
await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&traffic=0&leg=east#/street?p=300,0.2,-225,90`, { waitUntil: 'load' });
await ready();
await page.waitForFunction(() => !window.__world.character || window.__world.character.view !== 3 || window.__world.character.avatar?.loaded, null, { timeout: 120000 });
s = await S(); assert.equal(s.area, 'out:core');
// the parked car by the terminal (the one driven west stays in 반포), driven up 신반포로
await page.evaluate(() => { const w = window.__world, c = w.drive.cars[0], h = c.heading; w.player.teleport(c.pos.x + Math.cos(h) * 2.2, c.pos.y, c.pos.z - Math.sin(h) * 2.2, h); });
await page.waitForTimeout(300);
await page.keyboard.press('KeyF');
await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 10000 });
await cross(EAST, 300, -234, s => s.car.z < -340, 'out:jamwon', '잠원');
await cross(WEST, 760, -415, s => s.car.z > -318, 'out:core', '고속터미널');
assert.deepEqual(s.errors, []);
assert.deepEqual(logs, []);
await browser.close(); srv.close();
console.log('OK');
