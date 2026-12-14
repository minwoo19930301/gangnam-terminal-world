// City traffic and pedestrians reacting to the player's car, in the real page:
//  1) the player's car is put in the lane of a city car coming along 신반포로: it brakes and stops behind it
//     (screenshot, the camera looking back), honks, and later goes round
//  2) reversing into it: the hit is a 'car' hit, the driven car is pushed back off it, the city car stays put
//     for a few seconds and honks
//  3) pedestrians in the car's path step aside or stop (?peds=1, on a pavement)
// usage: node tests/traffic-browser.mjs [--out shots/traffic]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { serve } from './serve.mjs';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const out = arg('out', 'shots/traffic'); fs.mkdirSync(out, { recursive: true });
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const logs = [];
page.on('pageerror', e => logs.push('pageerror ' + e.message));
const shot = async name => { const f = path.join(out, name + '.png'); await page.screenshot({ path: f }); console.log('shot', f); };
await page.goto(`http://127.0.0.1:${port}/index.html?pos=29,0.15,-116.5&yaw=0&fixedres&peds=1`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 300000 });
await page.evaluate(() => window.__world.setTimeMode('day'));
assert.ok(await page.evaluate(() => !!window.__world.traffic), 'traffic is on');
await page.keyboard.press('BracketRight');   // a key press: the sound starts (horns are counted by the sound probe)

// 1) pick a city car on a major road east of the terminal, moving, and stand the player's car ahead in its lane
const pick = await page.evaluate(async () => {
  const { routeAt } = await import('/js/traffic-react.js');
  const w = window.__world, T = w.traffic, P = {};
  let best = null;
  for (const c of T.cars) {
    if (c.cruise < 5 || c.route.L < 150 || c.kind !== "car") continue;
    routeAt(c.route, c.t, 0, P);
    const d = Math.hypot(P.x - 40, P.z + 120);
    if (!best || d < best.d) best = { c, d };
  }
  if (!best) return null;
  const c = best.c; window.__npc = c;
  // Fit the player's car in the gap ahead of this NPC. With dense traffic the
  // next car can be only 28 m away. A fixed 30 m puts the player inside it.
  if (c.t > c.route.L - 100) c.t = 5;
  const Q = {};
  let at = c.t + 20;
  for (let s = c.t + 20; s < Math.min(c.t + 90, c.route.L - 5); s += 1) {
    if (T.cars.some(o => o.route === c.route && o !== c && o.t > c.t && o.t < s + 7)) break;
    routeAt(c.route, s, 0, P); routeAt(c.route, s - 20, 0, Q);
    if (Math.abs(Math.atan2(P.dx * Q.dz - P.dz * Q.dx, P.dx * Q.dx + P.dz * Q.dz)) < 0.02) { at = s; break; }
  }
  routeAt(c.route, at, 0, P);
  const v = w.drive.cars[0], h = Math.atan2(P.dx, P.dz);
  v.pos.x = P.x; v.pos.z = P.z; v.heading = h; v.render();
  // the walker beside the car (driver's side), then in
  w.player.teleport(P.x + Math.cos(h) * 1.8, 0, P.z - Math.sin(h) * 1.8, h + Math.PI);
  return { t: c.t, x: P.x, z: P.z, h };
});
assert.ok(pick, 'a city car to stop');
await page.waitForTimeout(200);
await page.keyboard.press('KeyF');
// Third person walks the last steps to the door before driving.
await page.waitForFunction(() => __world.drive.active);
const N = () => page.evaluate(async () => {
  const { routeAt } = await import('/js/traffic-react.js');
  const w = window.__world, c = window.__npc, v = w.drive.car || w.drive.cars[0], P = routeAt(c.route, c.t, c.lat, {});
  const along = (P.x - v.pos.x) * Math.sin(v.heading) + (P.z - v.pos.z) * Math.cos(v.heading);
  return { v: c.v, lat: c.lat, stun: c.stun, along, gap: -along - c.hl - v.spec.L / 2, horns: w.sound?.probe().horns ?? 0, car: { x: v.pos.x, z: v.pos.z, kmh: v.speed * 3.6 } };
});
let n, stopped = null; const t0 = Date.now();
while (Date.now() - t0 < 30000) { n = await N(); if (n.v === 0 && n.gap < 10) { stopped = n; break; } await page.waitForTimeout(100); }
assert.ok(stopped, 'the city car stopped behind the player car: ' + JSON.stringify(n));
assert.ok(stopped.gap > 0.5 && stopped.gap < 4, 'stopped a car-gap short: ' + stopped.gap);
console.log(`city car stopped ${stopped.gap.toFixed(1)} m behind the player's car`);
const lookBack = () => page.evaluate(() => { for (let i = 0; i < 30; i++) window.__world.drive.mouseMove(-35, 0); });
for (let i = 0; i < 6; i++) { await lookBack(); await page.waitForTimeout(100); }
await shot('1-stopped-behind');
await page.waitForTimeout(600);
n = await N(); assert.ok(n.horns >= 1, 'it honked: ' + n.horns);
assert.ok(Math.abs(n.lat) < 0.5, 'still waiting behind while the player sits in the car: ' + n.lat);
console.log(`horns so far ${n.horns}`);

// 2) reverse into it
const h0 = n.horns;
await page.keyboard.down('KeyS');
let hit = null; const t1 = Date.now();
while (Date.now() - t1 < 15000) { n = await N(); if (n.stun > 0) { hit = n; break; } await page.waitForTimeout(30); }
await page.keyboard.up('KeyS');
assert.ok(hit, 'the reversing car hit the city car: ' + JSON.stringify(n));
await page.waitForTimeout(150);
n = await N();
assert.ok(n.car.kmh > -0.5, 'pushed back off it (no longer reversing into it): ' + n.car.kmh);
assert.ok(n.gap > -0.3, 'not inside the city car: ' + n.gap);
const stunned = Date.now(); let lastStun = n;
while (Date.now() - stunned < 2500) { lastStun = await N(); await page.waitForTimeout(100); }
assert.ok(lastStun.stun > 0 && lastStun.v === 0, 'the city car stays put after the hit: ' + JSON.stringify(lastStun));
assert.ok(lastStun.horns > h0, 'and honks: ' + lastStun.horns);
console.log(`hit while reversing; the city car stays put and honked (${lastStun.horns} horns)`);
for (let i = 0; i < 4; i++) { await lookBack(); await page.waitForTimeout(80); }
await shot('2-after-hit');
// it goes round the standing car in the end
const t2 = Date.now(); let round = false;
while (Date.now() - t2 < 25000) { n = await N(); if (Math.abs(n.lat) > 2 || n.along > 3) { round = true; break; } await page.waitForTimeout(150); }
assert.ok(round, 'went round the standing car: ' + JSON.stringify(n));
console.log('it pulled out and went round');

// 3) pedestrians: a walker on a pavement 8 m ahead of the car, the car rolls at it slowly; the walker steps aside
await page.keyboard.press('KeyF'); await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 30000 });
const spot = await page.evaluate(async () => {
  const { carriageways } = await import('/js/drive/world.js');
  const osm = await fetch('/data/osm.json').then(r => r.json()), roadAt = carriageways(osm);
  const w = window.__world, phys = w.phys, sys = w.drive.sys, q = { x: 0, z: 0 };
  // a straight 16 m of pavement (no carriageway, a floor, nothing solid for the car), near the terminal
  for (let r = 10; r < 200; r += 6) for (let a = 0; a < 6.28; a += 0.4) for (let h = 0; h < 6.28; h += 0.785) {
    const x0 = 30 + Math.cos(a) * r, z0 = -115 + Math.sin(a) * r; let ok = true;
    for (let s = -3; s <= 13 && ok; s += 1) for (const l of [-1.6, 0, 1.6]) {
      const x = x0 + Math.sin(h) * s + Math.cos(h) * l, z = z0 + Math.cos(h) * s - Math.sin(h) * l, f = phys.support(x, z, 0.6);
      if (!Number.isFinite(f.y) || Math.abs(f.y - 0.15) > 0.2 || roadAt(x, z, -1) || phys.groundHole(x, z)) { ok = false; break; }
      q.x = x; q.z = z; if (sys.collision.resolveCircle(q, 1, f.y).hit) { ok = false; break; }
    }
    if (ok) return { x: x0, z: z0, h };
  }
  return null;
});
assert.ok(spot, 'a straight bit of pavement near the terminal');
const P0 = await page.evaluate(({ x, z, h }) => {
  const w = window.__world, v = w.drive.cars[0], peds = w.pedestrians;
  v.pos.x = x; v.pos.z = z; v.heading = h; v.pos.y = w.phys.support(x, z, 0.6).y; v.render();
  const p = peds.walkers.find(p => p.alive) || peds.walkers[0];
  Object.assign(p, { alive: true, x: x + Math.sin(h) * 8 + Math.cos(h) * 0.3, z: z + Math.cos(h) * 8 - Math.sin(h) * 0.3, y: v.pos.y, heading: h + Math.PI, wander: 99, dodged: 0, stopped: 0 });
  window.__ped = p;
  w.player.teleport(x + Math.cos(h) * 1.8, v.pos.y, z - Math.sin(h) * 1.8, h);
  return { x, z, h };
}, spot);
await page.waitForTimeout(200);
await page.keyboard.press('KeyF');
await page.waitForFunction(() => __world.drive.active);
const PED = () => page.evaluate(() => {
  const v = window.__world.drive.car, p = window.__ped, sh = Math.sin(v.heading), ch = Math.cos(v.heading), ex = p.x - v.pos.x, ez = p.z - v.pos.z;
  return { along: ex * sh + ez * ch, across: ex * ch - ez * sh, kmh: v.speed * 3.6, hl: v.spec.L / 2, hw: v.spec.W / 2, dodged: p.dodged, stopped: p.stopped };
});
let pd = await PED(), minAcross = Infinity, inside = false; const t3 = Date.now();
while (Date.now() - t3 < 12000) {
  pd = await PED();
  if (Math.abs(pd.along) < pd.hl + 0.2) { minAcross = Math.min(minAcross, Math.abs(pd.across)); if (Math.abs(pd.across) < pd.hw) inside = true; }
  if (pd.along < -pd.hl - 1) break;
  if (pd.kmh < 9) await page.keyboard.down('KeyW'); else await page.keyboard.up('KeyW');
  await page.waitForTimeout(40);
}
await page.keyboard.up('KeyW');
assert.ok(pd.dodged > 0, 'the walker stepped aside: ' + JSON.stringify(pd));
assert.ok(!inside, 'the car never went through the walker: ' + minAcross);
console.log(`walker 8 m ahead on the pavement stepped aside (${pd.dodged.toFixed(1)} s), ${minAcross.toFixed(2)} m from the car's centre line as it passed`);
await shot('3-walker-stepped-aside');
assert.deepEqual(logs, []);
await browser.close(); srv.close();
console.log('OK');
