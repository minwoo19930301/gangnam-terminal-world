// Exercise the recorded audio paths through the actual game page (not a separate demo).
// Optional: CHROME_PATH=/usr/bin/chromium node tests/vehicle-audio-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve();
let browser;
const reads = new Map();
const names = ['idle', 'rev', 'road', 'impact', 'skid', 'pass'];
try {
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
    : { channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
  page.on('request', req => {
    const asset = new URL(req.url()).pathname.match(/\/vehicles\/(\w+)\.wav$/);
    if (asset) reads.set(asset[1], (reads.get(asset[1]) ?? 0) + 1);
  });
  await page.addInitScript(() => {
    window.audioTest = { sources: [] };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const voice = { buffer: this.buffer, loop: this.loop, ended: false, source: this };
      audioTest.sources.push(voice);
      this.addEventListener('ended', () => { voice.ended = true; }, { once: true });
      return start.apply(this, args);
    };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?pos=29,0.15,-116.5&yaw=0&fixedres`);
  await page.waitForFunction(() => window.__world?.ready, null, { timeout: 180000 });
  assert.equal(reads.size, 0, 'do not download sound before a gesture');
  await page.evaluate(async () => {
    const w = window.__world, c = w.drive.cars[0], p = w.player;
    const { vehicleRecording } = await import('/js/sound/vehicle-recordings.js');
    audioTest.buffer = name => vehicleRecording(w.sound.ctx, name);
    audioTest.voices = name => audioTest.sources.filter(v => v.buffer === audioTest.buffer(name));
    p.teleport(c.pos.x - 2.6 * Math.cos(c.heading), c.pos.y, c.pos.z + 2.6 * Math.sin(c.heading), 0);
  });
  await page.waitForFunction(() => !!window.__world.drive.near);
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 20000 });
  await page.waitForFunction(keys => keys.every(key => audioTest.buffer(key)?.duration > 0), names, { timeout: 15000 });
  await page.waitForFunction(() => ['idle', 'rev', 'road'].every(key => audioTest.voices(key).some(v => v.loop && !v.ended)));
  assert.equal(await page.evaluate(() => window.__world.sound.probe().state), 'running');
  assert.deepEqual(Object.fromEntries(reads), Object.fromEntries(names.map(n => [n, 1])));
  const getRates = () => page.evaluate(() => ['idle', 'rev', 'road'].map(n => audioTest.voices(n).at(-1).source.playbackRate.value));
  const idleRates = await getRates();
  await page.keyboard.down('KeyW');
  await page.waitForFunction(() => Math.abs(window.__world.drive.car.speed) > 4, null, { timeout: 20000 });
  await page.waitForFunction(initial => audioTest.voices('idle').at(-1).source.playbackRate.value > initial + 0.1, idleRates[0]);
  await page.keyboard.up('KeyW');

  // Position the car toward a real street-level OSM building, then use the real
  // keyboard controls and wait for physics to invoke the mixer with a hit.
  await page.evaluate(async () => {
    const w = window.__world, c = w.drive.car;
    const { carBlockers } = await import('/js/drive/world.js');
    const osm = await fetch('/data/osm.json').then(r => r.json()), blockers = new Set(carBlockers(osm));
    let best = null;
    for (const b of osm.buildings) {
      if (!blockers.has(b.poly)) continue;
      for (const [x, z] of b.poly) {
        const dist = Math.hypot(x - c.pos.x, z - c.pos.z);
        if (dist > 12 && (!best || dist < best.dist)) best = { dist, x, z };
      }
    }
    c.heading = Math.atan2(best.x - c.pos.x, best.z - c.pos.z);
    c.ph.vx = c.ph.vy = c.ph.r = c.speed = 0;
  });
  await page.keyboard.down('KeyW');
  await page.waitForFunction(() => audioTest.voices('impact').some(v => !v.loop), null, { timeout: 35000 });
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyK');
  await page.waitForFunction(() => window.__world.sound.probe().rms < 0.001);
  await page.keyboard.press('KeyK');
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 25000 });
  await page.waitForFunction(() => ['idle', 'rev', 'road'].every(n => audioTest.voices(n).every(v => v.ended)));
  console.log('OK: actual F/drive/collision/mute/exit; six recordings decoded once, engine sample rates react to driving, impact uses the recorded take');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
