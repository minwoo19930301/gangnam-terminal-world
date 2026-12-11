// Exercise the new crowd shader and Blender silhouettes through the actual terminal street.
// Optional: GANGNAM_BROWSER=/path/to/chromium node tests/seoul-wardrobe-browser.mjs /tmp/wardrobe-shots
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const out = process.argv[2] || 'shots/seoul-wardrobe';
await fs.mkdir(out, { recursive: true });
const srv = await serve(0);
const port = srv.address().port;
let browser;
try {
  browser = await chromium.launch(process.env.GANGNAM_BROWSER ? {
    executablePath: process.env.GANGNAM_BROWSER,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'],
  } : { channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 950, height: 550 } });
  // Fonts are not under test. A blank optional Google CSS response uses the normal local font fallback,
  // preventing the remote provider from making the headless crowd test flaky.
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !/favicon/i.test(m.location().url)) errors.push(m.text() + (m.location().url ? ' (' + m.location().url + ')' : '')); });
  page.on('pageerror', e => errors.push(e.message));
  const asset = page.waitForResponse(r => r.url().endsWith('/seoul-wardrobe.bin'));
  await page.goto(`http://127.0.0.1:${port}/index.html?q=low&fixedres&peds=1&traffic=0&pos=29,0.15,-116.5&yaw=-60&pitch=-4`, { waitUntil: 'domcontentloaded' });
  assert.equal((await asset).status(), 200, 'the Blender mesh file loads');
  await page.waitForFunction(() => window.__world?.ready, null, { timeout: 180000 });
  const world = await page.evaluate(() => {
    const w = window.__world, p = w.player, c = w.pedestrians;
    w.setTimeMode('day');
    document.getElementById('start')?.classList.add('hidden');
    for (let i = 0; i < 120; i++) c.update(.06, p, w.camera);
    return {
      area: w.area, errors: w.errors,
      stats: c.stats(),
      styles: [...new Set(c.walkers.filter(q => q.alive).map(q => q.lookInfo?.style))],
      unique: c.batches.filter(pair => pair[0].mesh.material.customProgramCacheKey().endsWith('s')).length,
    };
  });
  assert.equal(world.area, 'out:core');
  assert.deepEqual(world.errors, []);
  assert.ok(world.stats.alive > 25, 'walkers spawn: ' + JSON.stringify(world.stats));
  assert.equal(world.unique, 18, 'all near batches use the street-specific rendered geometry/material');
  assert.ok(world.styles.includes('short') && world.styles.includes('wool') && world.styles.includes('quilt'));
  const fits = await page.evaluate(() => {
    const w = window.__world, p = w.player, c = w.pedestrians;
    const names = ['p10', 'p14', 'p40', 'p66', 'p62'];
    const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
    const picks = names.map(name => c.walkers.find(q => q.alive && q.model.name === name));
    if (picks.some(q => !q)) throw new Error('Missing active outfits');
    picks.forEach((q, i) => {
      const off = (i - 2) * .78, d = 3.2 + (i % 2) * .15;
      q.x = p.x + fx * d + rx * off;
      q.z = p.z + fz * d + rz * off;
      q.y = p.y; q.heading = q.facing = Math.atan2(-fx, -fz) + (i % 3 - 1) * .17; q.waitCar = 1e9;
    });
    for (const q of c.walkers) if (q.alive && !picks.includes(q) && Math.hypot(q.x - p.x, q.z - p.z) < 8) q.x += 22;
    c.update(.016, p, w.camera);
    return picks.map(q => q.lookInfo.topKind + ' / ' + q.lookInfo.legsKind);
  });
  await page.screenshot({ path: path.join(out, 'seoul-winter-lineup.png') });
  const switched = await page.evaluate(() => {
    const w = window.__world, p = w.player, c = w.pedestrians;
    const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
    const q = c.walkers.find(q => q.waitCar > 1e8 && q.model.name === 'p10');
    const put = d => { q.x = p.x + fx*d; q.z = p.z + fz*d; c.update(.016, p, w.camera); return q.far; };
    const a = put(56), b = put(30);
    w.setTimeMode('night');
    return [a, b];
  });
  assert.deepEqual(switched, [true, false], 'real page keeps LOD hysteresis');
  await page.screenshot({ path: path.join(out, 'seoul-winter-night.png') });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ ...world, fits, switched }, null, 2));
  console.log('OK: real terminal street, crowd rendering and LOD switch');
} finally {
  await browser?.close();
  await new Promise(resolve => srv.close(resolve));
}
