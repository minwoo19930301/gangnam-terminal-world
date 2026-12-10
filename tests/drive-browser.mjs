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
await page.goto(`http://127.0.0.1:${port}/index.html?pos=${start.join(',')}&yaw=0&fixedres`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 240000 });
await page.evaluate(night => window.__world.setTimeMode(night ? 'night' : 'day'), A.includes('--night'));
const W = () => page.evaluate(() => {
  const w = window.__world, d = w.drive, c = d.cars[0], p = w.player;
  return { area: w.area, errors: w.errors, active: d.active, near: !!d.near, prompt: document.getElementById('prompt').textContent,
    car: { x: c.pos.x, y: c.pos.y, z: c.pos.z, h: c.heading, kmh: Math.abs(c.speed) * 3.6 }, player: { x: p.x, y: p.y, z: p.z, fly: p.fly, yaw: p.yaw },
    cam: [w.camera.position.x, w.camera.position.y, w.camera.position.z], fov: w.camera.fov };
});
const shot = async (name) => { const f = path.join(out, name + '.png'); await page.screenshot({ path: f }); console.log('shot', f); };
const frames = (n = 2) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
let s = await W();
assert.equal(s.area, 'out:core'); assert.deepEqual(s.errors, []);
const car0 = s.car;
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
{ const sh = Math.sin(s.car.h), ch = Math.cos(s.car.h), dx = s.player.x - s.car.x, dz = s.player.z - s.car.z;
  const along = Math.abs(dx * sh + dz * ch), across = Math.abs(dx * ch - dz * sh);
  assert.ok(along > 2.35 + 0.3 || across > 0.925 + 0.3, `walked into the car body: along ${along} across ${across}`);
  assert.ok(s.near, 'still near the car'); }
assert.equal(s.prompt, 'F · 타기');
const walked = Math.hypot(s.player.x - start[0], s.player.z - start[2]);
console.log(`walked ${walked.toFixed(1)} m to the car, prompt "${s.prompt}"`);
await frames(3); await shot('1-walk-up');

// 2) F: in. Drive east along the kerb lane, a little steering, with the chase camera
await page.keyboard.press('KeyF'); await frames(3);
s = await W(); assert.ok(s.active, 'in the car after F');
assert.equal(s.prompt, 'F · 내리기');
// a parked car stands in the kerb lane further on: pull out one lane to the left first
await page.keyboard.down('KeyW');
await page.waitForTimeout(1000);
await page.keyboard.down('KeyA'); await page.waitForTimeout(350); await page.keyboard.up('KeyA');
await page.keyboard.down('KeyD'); await page.waitForTimeout(350); await page.keyboard.up('KeyD');
await page.waitForTimeout(800);
await shot('2-chase-accelerate');
await page.waitForTimeout(1500);
await page.keyboard.up('KeyW');
s = await W();
await shot('3-chase-driving');
const moved = Math.hypot(s.car.x - car0.x, s.car.z - car0.z);
assert.ok(moved > 15, 'the car moved: ' + moved);
assert.ok(s.car.kmh > 10, 'still driving: ' + s.car.kmh);
const camGap = Math.hypot(s.cam[0] - s.car.x, s.cam[2] - s.car.z);
assert.ok(camGap > 3 && camGap < 10, 'chase camera behind the car: ' + camGap);
console.log(`drove ${moved.toFixed(1)} m, ${s.car.kmh.toFixed(0)} km/h, camera ${camGap.toFixed(1)} m behind, fov ${s.fov.toFixed(1)}`);

// 3) brake to a stop, F: out
await page.keyboard.down('KeyS');
const t1 = Date.now();
while ((s = await W()).car.kmh > 0.5 && Date.now() - t1 < 15000) await page.waitForTimeout(100);
await page.keyboard.up('KeyS');
await page.keyboard.press('KeyF'); await frames(3);
s = await W();
assert.ok(!s.active, 'out of the car after F');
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
assert.deepEqual(s.errors, []);
if (logs.length) console.log('console errors:\n' + [...new Set(logs)].slice(0, 20).join('\n'));
await browser.close(); srv.close();
console.log('OK');
