// Weather and sound in the real page: Y cycles 맑음/비/눈 with a HUD label, rain and snow fall outdoors and
// not indoors or underground nor under a deck, the rain bed stops after the rain, the road goes wet, a car in the rain, a wall hit sounds, the audio starts only
// after a key, V mutes. Frame time with clear, rain and snow (vsync off). Screenshots in shots/weather/.
// usage: node tests/weather-browser.mjs [--out shots/weather] [--channel chrome] [--frames 300]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { serve } from './serve.mjs';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const out = arg('out', 'shots/weather'); fs.mkdirSync(out, { recursive: true });
const FRAMES = +arg('frames', 300);
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--autoplay-policy=user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const logs = [];
page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', e => logs.push('pageerror ' + e.message));
const open = async (q) => {
  await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&${q}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 240000 });
  await page.evaluate(() => window.__world.setTimeMode('day'));
};
const frames = (n = 2) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const shot = async (name) => { const f = path.join(out, name + '.png'); await page.screenshot({ path: f }); console.log('shot', f); return f; };
const S = () => page.evaluate(() => {
  const w = window.__world, W = w.weather.state, g = w.K._.ground;
  return { area: w.area, errors: w.errors, name: W.name, rain: W.rain, snow: W.snow, wet: W.wet, cover: W.cover,
    hud: document.getElementById('weather').textContent, rainOn: w.weather.precip.rain.visible, snowOn: w.weather.precip.snow.visible,
    gWet: g.wet.value, gCover: g.cover.value, grip: w.drive?.grip, y: w.player.y, sound: w.sound ? w.sound.probe() : null, ctx: !!w.sound?.ctx };
});
// median frame time over n frames (rAF deltas, vsync off) and the render-only time with gl.finish()
const perf = (n) => page.evaluate(async n => {
  const w = window.__world, gl = w.renderer.getContext(), d = [];
  let t = performance.now();
  await new Promise(r => { let k = 0; const f = () => { const now = performance.now(); d.push(now - t); t = now; if (++k >= n) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const r = []; for (let i = 0; i < 40; i++) { const t0 = performance.now(); w.renderer.render(w.scene, w.camera); gl.finish(); r.push(performance.now() - t0); }
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  return { frame: med(d.slice(10)), render: med(r) };
}, n);
const lines = [];
// pixels the drops change in the lower half of the frame (in front of the street and the buildings, not only the
// sky): one render with the mesh shown and one hidden, read back at once. roofless: as if no roof hid any drop
const dropPixels = (n, roofless = false) => page.evaluate(([n, roofless]) => {
  const w = window.__world, gl = w.renderer.getContext(), m = w.weather.precip[n], W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
  if (roofless) m.material.uniforms.uCover.value.fill(0);   // the next frame's update puts the roof back
  const grab = vis => { m.visible = vis; w.renderer.render(w.scene, w.camera); const px = new Uint8Array(W * (H >> 1) * 4); gl.readPixels(0, 0, W, H >> 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  const a = grab(true), c = grab(false); m.visible = true; let k = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > 24) k++;
  return k;
}, [n, roofless]);
// a user gesture: the start button when it shows, a harmless key otherwise
const gesture = async () => { const b = page.getByRole('button', { name: '들어가기' }); if (await b.isVisible().catch(() => false)) await b.click(); else { await page.keyboard.press('KeyH'); await page.keyboard.press('KeyH'); } };

// 1) outdoors on 신반포로, before any input: no audio context
await open('pos=29,0.15,-116.5&yaw=-60&pitch=-4');
let s = await S();
assert.equal(s.area, 'out:core'); assert.deepEqual(s.errors, []);
assert.equal(s.ctx, false, 'no AudioContext before a gesture');
assert.equal(s.name, 'clear'); assert.match(s.hud, /날씨 맑음 · Y/);
assert.ok(!s.rainOn && !s.snowOn);
await shot('1-clear');

// Y: rain. The key is also the first gesture: the audio context starts
await page.keyboard.press('KeyY'); await frames(3);
s = await S();
assert.equal(s.name, 'rain'); assert.match(s.hud, /날씨 비 · Y/);
assert.ok(s.ctx && s.sound.state === 'running', 'audio runs after the first key: ' + JSON.stringify(s.sound));
// the sky reads the weather's cloud of the frame it draws (js/main.js syncs js/daylight.js after the weather update):
// while the rain's cloud builds, at every render of the scene the sky's cloud uniform is the one this frame's
// weatherCloudiness gives, never the frame before's
const skySync = await page.evaluate(() => new Promise((done) => {
  const w = window.__world, r = w.renderer, render = r.render, u = w.daylight.sky.material.uniforms, ud = w.scene.userData, got = [];
  r.render = function (sc, cam) {
    if (sc === w.scene) { const c = Math.min(1, Math.max(ud.riverCloudiness || 0, ud.weatherCloudiness || 0)); got.push([c, u.cloud.value, Math.min(0.92, Math.max(0, 0.48 + c * 0.45))]); }
    return render.call(this, sc, cam);
  };
  let k = 0; const f = () => { if (++k >= 40) { r.render = render; done(got); } else requestAnimationFrame(f); }; requestAnimationFrame(f);
}));
const skyOff = skySync.filter(([, have, want]) => Math.abs(have - want) > 1e-6);
assert.ok(new Set(skySync.map(g => g[0])).size > 3, 'the cloud builds over these frames: ' + JSON.stringify(skySync.slice(0, 5)));
assert.deepEqual(skyOff, [], 'the sky has this frame\'s cloud');
lines.push(`sky in step with the weather: ${skySync.length} frames, cloud ${skySync[0][0].toFixed(3)} to ${skySync[skySync.length - 1][0].toFixed(3)}`);
// soak it at once for the look, the grip and the timing (the easing itself is tests/weather.mjs)
await page.evaluate(() => window.__world.weather.state.set('rain', { instant: true }));
await page.waitForTimeout(1500); await frames(5);
s = await S();
assert.ok(s.rainOn && s.gWet > 0.99, 'rain falls and the road is wet outdoors: ' + JSON.stringify(s));
assert.ok(s.grip < 0.7, 'wet grip on the car: ' + s.grip);
const rainOpen = s.sound.rms;
const rainLow = await dropPixels('rain');
assert.ok(rainLow > 1000, 'rain shows in front of the street, not only against the sky: ' + rainLow);
assert.ok(rainOpen > 0.005, 'the rain bed is heard: ' + rainOpen);
await shot('2-rain');
// K mutes everything, K again brings it back (V is the camera view since the third-person character)
await page.keyboard.press('KeyK'); await page.waitForTimeout(600);
s = await S(); assert.ok(s.sound.rms < 0.001, 'muted: ' + s.sound.rms); assert.match(s.hud, /소리 꺼짐 · K/);
await page.keyboard.press('KeyK'); await page.waitForTimeout(600);
s = await S(); assert.ok(s.sound.rms > 0.005, 'unmuted: ' + s.sound.rms);
lines.push(`outdoors: rain on, road wet ${s.gWet.toFixed(2)}, grip ${s.grip.toFixed(2)}, sound rms ${rainOpen.toFixed(4)} (muted < 0.001)`);
// the rain stops: the rain bed is let go a few seconds later, and built again when it rains again
await page.evaluate(() => window.__world.weather.state.set('clear', { instant: true }));
await page.waitForTimeout(4000);
s = await S(); assert.equal(s.sound.rain, false, 'the rain bed stopped after the rain: ' + JSON.stringify(s.sound));
await page.evaluate(() => window.__world.weather.state.set('rain', { instant: true }));
await page.waitForTimeout(1200);
s = await S(); assert.ok(s.sound.rain && s.sound.rms > 0.005, 'the rain bed again with the next rain: ' + JSON.stringify(s.sound));
lines.push(`rain bed: stopped 4 s after the rain, built again with the next (rms ${s.sound.rms.toFixed(4)})`);

// under a deck (the parking deck east of the terminal at x 268, z 54, 4.7 m roof, looking out over the car park): the drops stay outside the roof's outline
await page.evaluate(() => { const w = window.__world; w.player.teleport(268, 0.15, 54, Math.PI / 8); w.player.pitch = -0.35; });   // the lower half sees only the floor within the roof's 8 m
await page.waitForTimeout(1200); await frames(5);
const cov = await page.evaluate(() => { const u = window.__world.weather.precip.rain.material.uniforms; return { near: u.uNear.value, reach: [...u.uCover.value] }; });
s = await S();
assert.ok(s.rainOn && cov.near === 0, 'under the deck: the near layer off, the others drawn outside the cover: ' + JSON.stringify(cov));
assert.ok(Math.min(...cov.reach) >= 3, 'the roof outline round the viewer: ' + cov.reach.join(' '));
const coverLow = await dropPixels('rain'), bareLow = await dropPixels('rain', true);
assert.ok(bareLow > 300, 'the view is open: without the roof the rain would show in it: ' + bareLow + ' px');
assert.ok(coverLow < 150, 'no rain falling under the deck in front of the viewer: ' + coverLow + ' px');
await shot('2b-rain-under-deck');
lines.push(`under the deck: roof reach ${cov.reach.map(r => r.toFixed(0)).join('/')} m, drops in the lower half ${coverLow} px (${bareLow} px without the roof, open street ${rainLow} px)`);
await page.evaluate(() => { const w = window.__world; w.player.teleport(29, 0.15, -116.5, -60 * Math.PI / 180); w.player.pitch = -0.07; });
await page.waitForTimeout(800);

// 2) get in the parked car in the rain: the rain bed is muffled, a wall hit sounds
await page.evaluate(() => { const w = window.__world, c = w.drive.cars[0], p = w.player; p.teleport(c.pos.x - 2.6 * Math.cos(c.heading), c.pos.y, c.pos.z + 2.6 * Math.sin(c.heading), 0); });
await frames(5);
await page.keyboard.press('KeyF');
await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 20000 });
await page.waitForTimeout(1500);
s = await S();
assert.ok(s.sound.state === 'running');
const inCar = await page.evaluate(() => new Promise(r => setTimeout(() => {
  const w = window.__world; let n = 0, sum = 0; const t0 = performance.now();
  const f = () => { sum += w.sound.probe().rms; n++; if (performance.now() - t0 < 800) requestAnimationFrame(f); else r(sum / n); }; f();
}, 100)));
await page.keyboard.down('KeyW'); await page.waitForTimeout(1200); await page.keyboard.up('KeyW');
await frames(3); await shot('3-rain-car');
// a wall hit by the driven car reaches the sound (the onHit hook, not a direct call)
// handbrake at speed: the tyres squeal while the car slides, and stop when it straightens out
await page.evaluate(() => { const c = window.__world.drive.car; c.ph.vx = 12; c.speed = 12; });
await page.keyboard.down('KeyW'); await page.keyboard.down('Space'); await page.keyboard.down('KeyA');
let skid = 0;
{ const t = Date.now(); while (Date.now() - t < 3000 && !(skid = (await S()).sound.skids)) await page.waitForTimeout(30); }
await page.keyboard.up('Space'); await page.keyboard.up('KeyA'); await page.keyboard.up('KeyW');
assert.ok(skid > 0, 'the handbrake slide squeals');
await page.keyboard.down('KeyS');
let skidEnd = -1;
{ const t = Date.now(); while (Date.now() - t < 6000) { if (!(await S()).sound.skids) { skidEnd = Date.now() - t; break; } await page.waitForTimeout(30); } }
await page.keyboard.up('KeyS');
assert.ok(skidEnd >= 0, 'the squeal stops once the car stops sliding');
lines.push(`handbrake at 43 km/h: tyre squeal on (${skid} playing), off ${skidEnd} ms after letting go`);
await page.evaluate(async () => {
  const w = window.__world, c = w.drive.car, snd = w.sound;
  window.__hit = null; const orig = snd.hit;
  // the level just before the first hit and its peak over the next 0.4 s (the crash is heard, not only called)
  snd.hit = sp => {
    if (window.__hit === null) {
      window.__hit = sp; window.__hitRms = { before: snd.probe().rms, peak: 0 };
      const t0 = performance.now(), f = () => { window.__hitRms.peak = Math.max(window.__hitRms.peak, snd.probe().rms); if (performance.now() - t0 < 400) requestAnimationFrame(f); }; requestAnimationFrame(f);
    }
    return orig(sp);
  };
  // turn the car to face the nearest street-level building
  const { carBlockers } = await import('/js/drive/world.js');
  const osm = await fetch('/data/osm.json').then(r => r.json()), bl = new Set(carBlockers(osm));
  let best = null;
  for (const b of osm.buildings) { if (!bl.has(b.poly)) continue; for (const [x, z] of b.poly) { const dd = Math.hypot(x - c.pos.x, z - c.pos.z); if (dd > 12 && (!best || dd < best.d)) best = { d: dd, x, z }; } }
  c.heading = Math.atan2(best.x - c.pos.x, best.z - c.pos.z); c.ph.vx = c.ph.vy = c.ph.r = 0; c.speed = 0;
});
await page.keyboard.down('KeyW');
{ const t = Date.now(); while (Date.now() - t < 15000 && await page.evaluate(() => window.__hit === null)) await page.waitForTimeout(50); }
await page.keyboard.up('KeyW');
const hit = await page.evaluate(() => window.__hit);
await page.waitForTimeout(500);
const hitRms = await page.evaluate(() => window.__hitRms);
await page.keyboard.press('KeyF');
await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 30000 }).catch(() => { });
await page.waitForTimeout(800);
s = await S();
assert.ok(s.sound.state === 'running' && s.sound.rms > 0.003, 'the city and the rain still sound after getting out: ' + JSON.stringify(s.sound));
assert.ok(hit !== null && hit > 1.2, 'a wall hit by the driven car reached the sound: ' + hit);
assert.ok(hitRms.peak > hitRms.before * 1.5 && hitRms.peak > 0.02, 'the crash is heard: ' + JSON.stringify(hitRms));
assert.ok(inCar < rainOpen, `the rain is quieter in the car: ${inCar} vs ${rainOpen}`);
lines.push(`in the car: rain bed muffled (filter + roof drum), rms ${inCar.toFixed(4)} vs ${rainOpen.toFixed(4)} outside; wall hit ${hit === null ? 'not reached in 6 s' : (hit * 3.6).toFixed(0) + ' km/h into the wall, crash played'}`);

// 3) snow
await page.evaluate(() => { const w = window.__world; w.drive.active || w.player.teleport(29, 0.15, -116.5, -60 * Math.PI / 180); w.player.pitch = -0.07; w.weather.state.set('snow', { instant: true }); });
await page.waitForTimeout(1500); await frames(5);
s = await S();
assert.ok(s.snowOn && !s.rainOn && s.gCover > 0.99, 'snow falls and lies: ' + JSON.stringify(s));
assert.match(s.hud, /날씨 눈/);
const snowLow = await dropPixels('snow');
assert.ok(snowLow > 2000, 'snow shows in front of the street: ' + snowLow);
lines.push(`drops in the lower half of the frame: rain ${rainLow} px, snow ${snowLow} px changed`);
await shot('4-snow');
// frame time: the same view, each weather at full strength, two rounds, the better median of each
const P = { clear: [], rain: [], snow: [] };
for (let round = 0; round < 2; round++) for (const n of ['clear', 'rain', 'snow']) {
  await page.evaluate(n => window.__world.weather.state.set(n, { instant: true }), n);
  await page.waitForTimeout(700); P[n].push(await perf(FRAMES));
}
const best = n => ({ frame: Math.min(...P[n].map(p => p.frame)), render: Math.min(...P[n].map(p => p.render)) });
const pClear = best('clear'), pRain = best('rain'), pSnow = best('snow');
// the drops' own draw cost: render+finish with the rain (then the snow) mesh shown and hidden, alternated
const drops = {};
for (const n of ['rain', 'snow']) {
  await page.evaluate(n => window.__world.weather.state.set(n, { instant: true }), n); await page.waitForTimeout(500);
  drops[n] = await page.evaluate(n => {
    const w = window.__world, gl = w.renderer.getContext(), m = w.weather.precip[n], on = [], off = [];
    for (let i = 0; i < 120; i++) { const vis = i % 2 === 0; m.visible = vis; const t0 = performance.now(); w.renderer.render(w.scene, w.camera); gl.finish(); (vis ? on : off).push(performance.now() - t0); }
    m.visible = true; const med = a => a.sort((x, y) => x - y)[a.length >> 1];
    return { on: med(on), off: med(off) };
  }, n);
}

// 4) underground (신세계 B1) and indoors: nothing falls, the floor is dry
await open('weather=rain&pos=-56.48075,-6,-9.74031&yaw=290.78&pitch=0#/shinsegae/B1');
await gesture();   // a gesture: the audio starts
await page.waitForTimeout(2000); await frames(5);
s = await S();
assert.equal(s.name, 'rain');
assert.ok(!s.rainOn && s.gWet < 0.01, 'no rain and a dry floor underground: ' + JSON.stringify(s));
const under = s.sound?.rms ?? 0;
await shot('5-rain-b1');
lines.push(`B1 (신세계): rain hidden, floor dry, sound rms ${under.toFixed(4)} (muffled) vs ${rainOpen.toFixed(4)} outdoors`);
assert.ok(under < rainOpen * 0.6, 'underground is quieter than the open street');

// a ground-floor interior (파미에스테이션 1층): no rain, dry floor, the beds muffled
await open('weather=rain#/famille/1F');
await gesture();
await page.waitForTimeout(2000); await frames(5);
s = await S();
assert.ok(s.y > -2 && s.y < 3, 'on the ground floor: ' + s.y);
assert.ok(!s.rainOn && s.gWet < 0.01, 'no rain and a dry floor indoors: ' + JSON.stringify(s));
assert.ok((s.sound?.rms ?? 0) < rainOpen * 0.6, 'indoors is quieter than the open street: ' + s.sound?.rms);
await shot('6-rain-indoor');
lines.push(`1F indoors (파미에): rain hidden, floor dry, sound rms ${(s.sound?.rms ?? 0).toFixed(4)}`);

// loose bounds: the drops are one instanced draw; more than this would be a real regression, not noise
assert.ok(pRain.frame < pClear.frame + 5 && pSnow.frame < pClear.frame + 5, `frame time with rain or snow within 5 ms of clear: ${JSON.stringify({ pClear, pRain, pSnow })}`);
lines.push(`crash: rms ${hitRms.before.toFixed(4)} before, peak ${hitRms.peak.toFixed(4)} after`);
lines.push(`frame time median (vsync off, ${FRAMES} frames, 1280x720): clear ${pClear.frame.toFixed(2)} ms, rain ${pRain.frame.toFixed(2)} ms, snow ${pSnow.frame.toFixed(2)} ms; render+finish clear ${pClear.render.toFixed(2)} ms, rain ${pRain.render.toFixed(2)} ms, snow ${pSnow.render.toFixed(2)} ms`);
lines.push(`drops alone (render+finish, shown vs hidden): rain ${drops.rain.on.toFixed(2)} vs ${drops.rain.off.toFixed(2)} ms, snow ${drops.snow.on.toFixed(2)} vs ${drops.snow.off.toFixed(2)} ms`);
const errs = [...new Set(logs)].filter(t => !/favicon/.test(t));
assert.deepEqual(errs.filter(t => /shader|program|WebGL|GL_/i.test(t)), [], 'shader errors');
if (errs.length) console.log('console errors:\n' + errs.slice(0, 20).join('\n'));
console.log(lines.join('\n'));
await browser.close(); srv.close();
console.log('OK');
