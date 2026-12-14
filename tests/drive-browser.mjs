// Drive in the real page with real key presses: walk up to the parked car, F to get in, drive on
// 신반포로 with the chase camera, stop, F to get out, walk on. Screenshots go to shots/drive/.
// usage: node tests/drive-browser.mjs [--out shots/drive] [--night]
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
page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', e => logs.push('pageerror ' + e.message));
const start = [29, 0.15, -116.5];
await page.goto(`http://127.0.0.1:${port}/index.html?view=1&pos=${start.join(',')}&yaw=0&fixedres`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 240000 });
await page.evaluate(night => window.__world.setTimeMode(night ? 'night' : 'day'), A.includes('--night'));
const W = () => page.evaluate(() => {
  const w = window.__world, d = w.drive, c = d.cars[0], p = w.player;
  return { area: w.area, errors: w.errors, active: d.active, near: !!d.near, prompt: document.getElementById('prompt').textContent,
    driver: !!c.group.getObjectByName('driver')?.visible, tint: c.group.getObjectByName(c.kind + ' glass')?.material.opacity,
    car: { x: c.pos.x, y: c.pos.y, z: c.pos.z, h: c.heading, kmh: Math.abs(c.speed) * 3.6 }, player: { x: p.x, y: p.y, z: p.z, fly: p.fly, yaw: p.yaw },
    cam: [w.camera.position.x, w.camera.position.y, w.camera.position.z], fov: w.camera.fov };
});
const shot = async (name) => { const f = path.join(out, name + '.png'); await page.screenshot({ path: f }); console.log('shot', f); };
const frames = (n = 2) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
let s = await W();
assert.equal(s.area, 'out:core'); assert.deepEqual(s.errors, []);
const car0 = s.car;
const parkedTint = s.tint;
assert.ok(parkedTint > 0 && !s.driver, 'the parked car has tinted windows and an empty driver seat');
// every street-level OSM building within 500 m stops the car: march a car-sized circle into each side
{
  const r = await page.evaluate(async () => {
    const { createDriveWorld, carBlockers } = await import('/js/drive/world.js');
    const { pointInPoly, distanceToPolygonSq } = await import('/js/physics.js');
    const osm = await fetch('/data/osm.json').then(r => r.json());
    const phys = window.__world.phys, blockers = new Set(carBlockers(osm)), sys = createDriveWorld(phys, { blockers: [...blockers] });
    const leaks = []; let sides = 0, buildings = 0;
    for (const b of osm.buildings) {
      if (!blockers.has(b.poly)) continue;
      const c = b.poly.reduce((a, p) => [a[0] + p[0] / b.poly.length, a[1] + p[1] / b.poly.length], [0, 0]);
      if (Math.hypot(c[0] - 30, c[1] + 120) > 500) continue;
      buildings++;
      for (let i = 0; i < b.poly.length; i++) {
        const a = b.poly[i], e = b.poly[(i + 1) % b.poly.length], len = Math.hypot(e[0] - a[0], e[1] - a[1]);
        if (len < 3) continue;
        let nx = (e[1] - a[1]) / len, nz = -(e[0] - a[0]) / len; const m = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2];
        if (pointInPoly(m[0] + nx * 0.5, m[1] + nz * 0.5, b.poly)) { nx = -nx; nz = -nz; }
        const q = { x: m[0] + nx * 3, z: m[1] + nz * 3 }, s = phys.support(q.x, q.z, 1), y = Number.isFinite(s.y) ? s.y : 0;
        if (distanceToPolygonSq(q.x, q.z, b.poly) < 1) continue;   // a notch too shallow for a car to stand in front of
        for (let k = 0; k < 30; k++) { q.x -= nx * 0.3; q.z -= nz * 0.3; sys.collision.resolveCircle(q, 0.955, y); }
        sides++; if (pointInPoly(q.x, q.z, b.poly)) leaks.push(b.id + ' ' + (b.name || ''));
      }
    }
    return { buildings, sides, leaks };
  });
  assert.deepEqual(r.leaks, [], 'the car got into a building');
  console.log(`building audit: ${r.buildings} OSM buildings within 500 m, ${r.sides} sides, none let the car in`);
}
console.log('car parked at', car0);

// 1) walk up to the car: face it and hold W until the "F · 타기" prompt shows
await page.evaluate(([x, z]) => { const p = window.__world.player; p.yaw = Math.atan2(-(x - p.x), -(z - p.z)); p.pitch = -0.12; }, [car0.x, car0.z]);
await page.keyboard.down('KeyW');
const t0 = Date.now();
while (!(s = await W()).near && Date.now() - t0 < 20000) await page.waitForTimeout(100);
await page.keyboard.up('KeyW');
assert.ok(s.near, 'the walker reached the car: ' + JSON.stringify(s.player));
// the walker is kept out of the car's body: keep walking into it for a second
await page.keyboard.down('KeyW'); await page.waitForTimeout(1000); await page.keyboard.up('KeyW');
s = await W();
{ // the walker's circle stays outside the car's rectangle (keepOut rounds the corners by the walker's radius)
  const { L, W, r } = await page.evaluate(() => { const w = window.__world; return { L: w.drive.cars[0].spec.L, W: w.drive.cars[0].spec.W, r: w.player.r }; });
  const sh = Math.sin(s.car.h), ch = Math.cos(s.car.h), dx = s.player.x - s.car.x, dz = s.player.z - s.car.z;
  const along = Math.abs(dx * sh + dz * ch), across = Math.abs(dx * ch - dz * sh);
  const gap = Math.hypot(Math.max(0, along - L / 2), Math.max(0, across - W / 2));
  assert.ok(gap > r - 0.02, `walked into the car body: ${gap.toFixed(3)} m from it, walker radius ${r}`);
  assert.ok(s.near, 'still near the car'); }
assert.equal(s.prompt, 'F · 타기');
const walked = Math.hypot(s.player.x - start[0], s.player.z - start[2]);
console.log(`walked ${walked.toFixed(1)} m to the car, prompt "${s.prompt}"`);
await frames(3); await shot('1-walk-up');

// 2) F: in. Drive east along the kerb lane, a little steering, with the chase camera
await page.keyboard.press('KeyF'); await frames(3);
s = await W(); assert.ok(s.active, 'in the car after F');
assert.ok(s.driver && s.tint < parkedTint, 'the seated driver is visible through the glass');
assert.equal(s.prompt, 'F · 내리기');
// a parked car stands in the kerb lane further on: pull out one lane to the left first
// waits on the car's state, not the clock: a loaded machine runs the physics in slow motion
const until = async (test, ms = 60000) => { const t = Date.now(); while (!test(s = await W()) && Date.now() - t < ms) await page.waitForTimeout(50); if (process.env.DEBUG) console.log('until', test.toString(), JSON.stringify({ car: s.car, gone: gone(s.car) })); return s; };
const LANE = 2.8;   // metres left of the kerb lane: a parked car stands in it further on
const gone = c => Math.hypot(c.x - car0.x, c.z - car0.z);
await page.keyboard.down('KeyW');
await until(s => gone(s.car) > 3);
// a lane to the left, steered with A/D against the lateral offset from the kerb lane
{
  const lat = c => (c.x - car0.x) * Math.cos(car0.h) - (c.z - car0.z) * Math.sin(car0.h);
  let held = null, shotTaken = false; const t = Date.now();
  const hold = async k => { if (held === k) return; if (held) await page.keyboard.up(held); held = k; if (k) await page.keyboard.down(k); };
  while (!(gone(s.car) > 45 && s.car.kmh > 40) && Date.now() - t < 90000) {
    s = await W();
    const want = car0.h + Math.max(-0.12, Math.min(0.12, 0.06 * (LANE - lat(s.car))));
    await hold(s.car.h < want - 0.015 ? 'KeyA' : s.car.h > want + 0.015 ? 'KeyD' : null);
    if (!shotTaken && gone(s.car) > 20) { shotTaken = true; await shot('2-chase-accelerate'); }
    await page.waitForTimeout(30);
  }
  await hold(null);
  if (process.env.DEBUG) console.log('lane', lat(s.car).toFixed(2), JSON.stringify(s.car));
}
await page.keyboard.up('KeyW');
s = await W();
await shot('3-chase-driving');
const moved = Math.hypot(s.car.x - car0.x, s.car.z - car0.z);
assert.ok(moved > 15, 'the car moved: ' + moved);
assert.ok(s.car.kmh > 10, 'still driving: ' + s.car.kmh);
const camGap = Math.hypot(s.cam[0] - s.car.x, s.cam[2] - s.car.z);
assert.ok(camGap > 3 && camGap < 10, 'chase camera behind the car: ' + camGap);
console.log(`drove ${moved.toFixed(1)} m, ${s.car.kmh.toFixed(0)} km/h, camera ${camGap.toFixed(1)} m behind, fov ${s.fov.toFixed(1)}`);

// 3) F while moving: the car brakes itself to a stop and the driver gets out (S held past the stop would reverse)
await page.keyboard.press('KeyF');
await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 60000 }).catch(() => { });
await frames(3);
s = await W();
assert.ok(!s.active, 'out of the car after F');
assert.ok(!s.driver && s.tint === parkedTint, 'leaving the car hides the driver and restores its parked tint');
assert.ok(!s.player.fly, 'F got out of the car, it did not switch flying on');
const byCar = Math.hypot(s.player.x - s.car.x, s.player.z - s.car.z);
assert.ok(byCar > 1 && byCar < 4, 'standing by the car: ' + byCar);
assert.ok(Math.abs(s.fov - 72) < 0.01, 'walking field of view restored: ' + s.fov);
console.log(`got out ${byCar.toFixed(1)} m from the car, prompt "${s.prompt}"`);
// look back at the car and walk a few steps away from it
await page.evaluate(() => { const w = window.__world, p = w.player, c = w.drive.cars[0]; p.yaw = Math.atan2(-(c.pos.x - p.x), -(c.pos.z - p.z)) + Math.PI; });
const before = await W();
await page.keyboard.down('KeyW'); await page.waitForTimeout(1200); await page.keyboard.up('KeyW');
await page.evaluate(() => { const w = window.__world, p = w.player, c = w.drive.cars[0]; p.yaw = Math.atan2(-(c.pos.x - p.x), -(c.pos.z - p.z)); p.pitch = -0.1; });
await frames(3);
s = await W();
const stepped = Math.hypot(s.player.x - before.player.x, s.player.z - before.player.z);
assert.ok(stepped > 2, 'walking again after getting out: ' + stepped);
console.log(`walked ${stepped.toFixed(1)} m on after getting out`);
await shot('4-got-out');
// 4) keys (js/keys.js): F away from any car does not fly (it says G flies), G flies and G again walks, the help is the
// table's; F beside the car still gets in
await page.evaluate(() => { const w = window.__world, c = w.drive.cars[0], p = w.player; p.teleport(c.pos.x + 30, p.y, c.pos.z, p.yaw); });
await frames(3);
await page.keyboard.press('KeyF'); await frames(2);
let k = await page.evaluate(() => ({ fly: window.__world.player.fly, active: window.__world.drive.active, toast: document.getElementById('toast').textContent }));
assert.ok(!k.fly && !k.active && /G/.test(k.toast), 'F away from a car: no flying, a hint: ' + JSON.stringify(k));
await page.keyboard.press('KeyG'); await frames(2);
k = await page.evaluate(() => ({ fly: window.__world.player.fly, toast: document.getElementById('toast').textContent }));
assert.ok(k.fly && /비행 모드/.test(k.toast), 'G flies: ' + JSON.stringify(k));
await page.keyboard.press('KeyG'); await frames(2);
k = await page.evaluate(() => ({ fly: window.__world.player.fly, help: document.getElementById('help-keys').textContent, start: document.getElementById('start-keys').textContent }));
assert.ok(!k.fly, 'G again: walking');
assert.ok(/F 차 옆에서 타기/.test(k.help) && /G 비행 모드/.test(k.help) && /G 비행/.test(k.start), 'help and start card from the key table: ' + k.help.slice(0, 120));
await page.evaluate(() => { const w = window.__world, c = w.drive.cars[0], p = w.player; p.teleport(c.pos.x - 2.6 * Math.cos(c.heading), c.pos.y, c.pos.z + 2.6 * Math.sin(c.heading), 0); });
await frames(5);
await page.keyboard.press('KeyF');
await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 20000 });
k = await page.evaluate(() => ({ fly: window.__world.player.fly, prompt: document.getElementById('prompt').textContent }));
assert.ok(!k.fly, 'F beside the car gets in, no flying');
await page.keyboard.press('KeyG'); await frames(2);
assert.ok(!(await page.evaluate(() => window.__world.player.fly)), 'G does nothing while driving');
console.log(`keys: F away from a car hints G, G flies and lands, F gets in, G ignored in the car`);
// the touch 차 button (the phone's only way in and out now that 비행 flies only): shown by the car and while driving
await page.keyboard.press('KeyF');
await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 30000 });
await frames(3);
k = await page.evaluate(() => ({ show: document.getElementById('btn-car').classList.contains('show') }));
assert.ok(k.show, 'the 차 button shows beside the car');
await page.evaluate(() => document.getElementById('btn-car').click());
await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 20000 });
await frames(3);
assert.ok(await page.evaluate(() => document.getElementById('btn-car').classList.contains('show')), 'the 차 button stays while driving');
await page.evaluate(() => document.getElementById('btn-car').click());
await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 30000 });
await page.evaluate(() => { const w = window.__world, c = w.drive.cars[0], p = w.player; p.teleport(c.pos.x + 30, p.y, c.pos.z, p.yaw); });
await frames(4);
assert.ok(!(await page.evaluate(() => document.getElementById('btn-car').classList.contains('show'))), 'the 차 button hides away from cars');
console.log('touch: 차 button shown by the car and in it, gets in and out, hidden away from cars');
assert.deepEqual(s.errors, []);
if (logs.length) console.log('console errors:\n' + [...new Set(logs)].slice(0, 20).join('\n'));
await browser.close(); srv.close();
console.log('OK');
