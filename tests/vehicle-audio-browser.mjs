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
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?pos=29,0.15,-116.5&yaw=0&fixedres&q=low&places=lebon&city=0&re=0&peds=0`);
  await page.waitForFunction(() => window.__world?.ready, null, { timeout: 180000 });
  assert.equal(reads.size, 0, 'do not download sound before a gesture');
  await page.evaluate(async () => {
    const w = window.__world, c = w.drive.cars[0], p = w.player;
    const { vehicleRecording } = await import('/js/sound/vehicle-recordings.js');
    audioTest.buffer = name => vehicleRecording(w.sound.ctx, name);
    audioTest.voices = name => audioTest.sources.filter(v => v.buffer === audioTest.buffer(name));
    const { x, y, z } = c.pos;
    // Small test road while optional city meshes are off; the whole game entry point still boots.
    w.phys.addSurface([[x-24,z-24],[x+24,z-24],[x+24,z+24],[x-24,z+24]], y);
    p.teleport(c.pos.x - 2.6 * Math.cos(c.heading), c.pos.y, c.pos.z + 2.6 * Math.sin(c.heading), 0);
  });
  await page.waitForFunction(() => !!window.__world.drive.near);
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 20000 });
  await page.waitForFunction(keys => keys.every(key => audioTest.buffer(key)?.duration > 0), names, { timeout: 15000 });
  await page.waitForFunction(() => ['idle', 'rev', 'road'].every(key => audioTest.voices(key).some(v => v.loop && !v.ended)));
  assert.equal(await page.evaluate(() => window.__world.sound.probe().state), 'running');
  assert.deepEqual(Object.fromEntries(reads), Object.fromEntries(names.map(n => [n, 1])));
  // Step the live car controller with a fixed dt, not GPU frame times: heavily
  // loaded CI workers can render the world slower than real time. No sound method
  // is invoked directly: the car's controller and collision dispatch both run.
  const speed = await page.evaluate(() => {
    const w = window.__world, c = w.drive.car, { x, y, z } = c.pos, h = c.heading;
    const sh = Math.sin(h), ch = Math.cos(h);
    const wx = x + 5.7 * sh, wz = z + 5.7 * ch;
    w.phys.addWall(wx - 4 * ch, wz + 4 * sh, wx + 4 * ch, wz - 4 * sh, y - 0.5, y + 2, 0.08, 'vehicle-audio-test');
    c.ph.vx = c.speed = 9;
    for (let i = 0; i < 50 && !audioTest.voices('impact').length; i++) w.drive.update(1 / 120, { f: 1, s: 0, hb: false });
    return c.ph.lastImpact;
  });
  assert.ok(speed > 1.2, 'the live physics reported a wall impact, in m/s: ' + speed);
  assert.ok(await page.evaluate(() => audioTest.voices('impact').some(v => !v.loop)), 'the physics hook played the recorded waveform');
  await page.keyboard.press('KeyK');
  await page.waitForFunction(() => window.__world.sound.probe().rms < 0.001);
  await page.keyboard.press('KeyK');
  await page.evaluate(() => { const c = window.__world.drive.car; c.ph.vx = c.ph.vy = c.ph.r = c.speed = 0; });
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 25000 });
  await page.waitForFunction(() => ['idle', 'rev', 'road'].every(n => audioTest.voices(n).every(v => v.ended)));
  console.log('OK: actual F/drive/collision/mute/exit; six recordings decoded once, actual engine loops and real impact recording played');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
