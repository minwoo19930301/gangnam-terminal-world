// The people in the real page (?peds=1): walkers on the terminal street by day and at night, close up, inside 파미에 1F,
// the player in third person; the walkers' switch to the simplified mesh beyond 25 m; no console errors.
// Screenshots in shots/people/.
// usage: node tests/people-browser.mjs [--out shots/people] [--channel chrome]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { serve } from './serve.mjs';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const out = arg('out', 'shots/people'); fs.mkdirSync(out, { recursive: true });
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const logs = [];
page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', e => logs.push('pageerror ' + e.message));
const open = async (q, mode = 'day') => {
  await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&peds=1&${q}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 240000 });
  await page.evaluate((mode) => { window.__world.setTimeMode(mode); document.getElementById('start')?.classList.add('hidden'); }, mode);
  await page.waitForTimeout(2500);
};
const shot = async (name) => { const f = path.join(out, name + '.png'); await page.screenshot({ path: f }); console.log('shot', path.resolve(f)); return f; };
// a picture from a camera of its own (the page's camera keeps following the player): rendered and read at once
const shotFrom = async (name, at) => {
  const data = await page.evaluate((at) => {
    const w = window.__world, cam = w.camera.clone();
    cam.position.set(...at.from); cam.lookAt(...at.to); cam.updateMatrixWorld();
    w.renderer.render(w.scene, cam); return w.renderer.domElement.toDataURL('image/png');
  }, at);
  const f = path.join(out, name + '.png'); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); console.log('shot', path.resolve(f)); return f;
};
const stats = () => page.evaluate(() => window.__world.pedestrians.stats());
// n walkers (one per person model) stood in a row `dist` m ahead of the player, facing the camera, still
const lineUp = (n, dist, spacing) => page.evaluate(([n, dist, spacing]) => {
  const w = window.__world, p = w.player, yaw = p.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const seen = new Set(), pick = w.pedestrians.walkers.filter(q => q.alive && !seen.has(q.mi) && seen.add(q.mi)).slice(0, n);
  pick.forEach((q, i) => { const off = (i - (pick.length - 1) / 2) * spacing, d = dist + (i % 2) * 0.7;
    q.x = p.x + fx * d + rx * off; q.z = p.z + fz * d + rz * off; q.y = p.y; q.heading = q.facing = Math.atan2(-fx, -fz) + (i % 3 - 1) * 0.3; q.waitCar = 1e9; });
  for (const q of w.pedestrians.walkers) if (q.alive && !pick.includes(q) && Math.hypot(q.x - p.x, q.z - p.z) < dist + 3) q.x += 40;
  return pick.map(q => `${q.model.name} ${q.lookInfo.topKind} / ${q.lookInfo.legsKind}, hair ${q.lookInfo.hairKind}, skin #${q.lookInfo.skin.toString(16)}`);
}, [n, dist, spacing]);

// 1) the terminal street by day: walkers along the pavement by the bus stop
await open('pos=29,0.15,-116.5&yaw=-60&pitch=-4');
await page.waitForTimeout(4000);
let s = await stats();
assert.ok(s.alive >= 100 && s.near >= 8, 'walkers about: ' + JSON.stringify(s));
await shot('1-terminal-street-day');
console.log('street by day', JSON.stringify(s));

// 2) the near/far switch: walkers set 60 m down the street go to the simplified mesh, and come back at 16 m
const lod = await page.evaluate(async () => {
  const w = window.__world, p = w.player, yaw = p.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), some = w.pedestrians.walkers.filter(q => q.alive).slice(0, 10);
  const put = (d) => some.forEach((q, i) => { q.x = p.x + fx * d + Math.cos(yaw) * (i - 5); q.z = p.z + fz * d - Math.sin(yaw) * (i - 5); q.waitCar = 1e9; });
  const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  put(56); await frames(); const far = some.filter(q => q.far).length, farDrawn = w.scene.children.filter(o => / far$/.test(o.name) && o.visible).reduce((n, o) => n + o.count, 0);
  put(16); await frames(); const near = some.filter(q => !q.far).length;
  return { far, farDrawn, near };
});
assert.equal(lod.far, 10, 'all ten far at 56 m: ' + JSON.stringify(lod)); assert.ok(lod.farDrawn >= 10, 'far meshes drawn');
assert.equal(lod.near, 10, 'all ten near again at 16 m');
console.log('near/far switch', JSON.stringify(lod));

// 3) close up: six people side by side, facing the camera
console.log((await lineUp(6, 3.0, 0.95)).join('\n'));
await page.waitForTimeout(400);
await shot('2-close-pedestrians');
// the faces at arm's length (the painted MakeHuman faces of the source)
const faces = await lineUp(3, 1.25, 0.62);
await page.evaluate(() => { const p = window.__world.player; p.pitch = 0.08; });
await page.waitForTimeout(300);
await shot('6-faces');
console.log(faces.join('\n'));
// the shader path from role to colour: the middle of each face, rendered and read back, is skin (warm: red over
// green over blue), not the grey shade or a clothes colour
const facePx = await page.evaluate(() => {
  const w = window.__world, gl = w.renderer.getContext(), cam = w.camera, p = w.player, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
  const near = w.pedestrians.walkers.filter(q => q.alive && q.waitCar > 1e8 && Math.hypot(q.x - p.x, q.z - p.z) < 2.2);
  w.renderer.render(w.scene, cam);
  const px = new Uint8Array(4 * 25), out = [];
  const skinny = c => c[0] > 90 && c[0] >= c[1] && c[1] > c[2] && c[0] - c[2] > 20;
  for (const q of near) {
    // down the middle of the face, from the brow to the chin (heights differ, and the walk bobs the head)
    const strip = [];
    for (let k = 0.95; k >= 0.82; k -= 0.01) {
      const v = cam.position.clone().set(q.x, q.y + w.relief(q.x, q.z) + q.height * k, q.z).project(cam);
      const x = Math.round((v.x + 1) / 2 * W), y = Math.round((v.y + 1) / 2 * H);
      if (x < 3 || y < 3 || x > W - 3 || y > H - 3) continue;
      gl.readPixels(x - 2, y - 2, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, px);
      strip.push([0, 1, 2].map(c => { let t = 0; for (let i = 0; i < 25; i++) t += px[i * 4 + c]; return Math.round(t / 25); }));
    }
    if (strip.length) out.push({ model: q.model.name, skin: strip.filter(skinny).length, of: strip.length, rgb: strip.find(skinny) || strip[0] });
  }
  return out;
});
assert.ok(facePx.length >= 2, 'faces sampled: ' + JSON.stringify(facePx));
// (a face turned from the camera, in shade or behind another walker shows little skin down the strip: two of the
// faces at least, ten skin samples in all; a broken role-to-colour path gives none)
assert.ok(facePx.filter(f => f.skin >= 2).length >= 2, 'skin-coloured faces: ' + JSON.stringify(facePx));
assert.ok(facePx.reduce((n, f) => n + f.skin, 0) >= 10, 'skin down the faces: ' + JSON.stringify(facePx));
console.log('faces (rendered rgb, skin samples)', facePx.map(f => `${f.model} ${f.rgb.join(',')} ${f.skin}/${f.of}`).join('; '));

// 4) night on the same street
await page.evaluate(() => window.__world.setTimeMode('night'));
await page.evaluate(() => { const p = window.__world.player; p.yaw = -60 * Math.PI / 180; p.pitch = -4 * Math.PI / 180; });
await page.waitForTimeout(3000);
await shot('5-night-street');

// 5) inside 파미에 1F, from the spawn view
await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&peds=1#/famille/1F`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world?.ready, null, { timeout: 240000 });
await page.evaluate(() => { window.__world.setTimeMode('day'); document.getElementById('start')?.classList.add('hidden'); });
await page.waitForTimeout(6000);
// (for the picture: walkers on this floor are moved onto free floor 5 to 22 m in front of the spawn view, then walk on)
const fam = await page.evaluate(() => {
  const w = window.__world, p = w.player, phys = w.phys, yaw = p.yaw, q = { x: 0, z: 0 };
  let moved = 0, k = 0;
  for (const wk of w.pedestrians.walkers) {
    if (!wk.alive || moved >= 16) continue;
    for (let t = 0; t < 30; t++) {
      const th = ((k * 0.618) % 1 - 0.5) * 1.3, r = 5 + ((k * 0.381) % 1) * 17; k++;
      const x = p.x - Math.sin(yaw + th) * r, z = p.z - Math.cos(yaw + th) * r;
      const f = phys.support(x, z, p.y + 0.45); if (!Number.isFinite(f.y) || Math.abs(f.y - p.y) > 0.3) continue;
      q.x = x; q.z = z; phys.resolve(q, 0.3, f.y + 0.3, f.y + 1.7, 0.3); if (Math.abs(q.x - x) + Math.abs(q.z - z) > 0.02) continue;
      Object.assign(wk, { x, z, y: f.y, heading: Math.random() * 6.28 }); moved++; break;
    }
  }
  return { area: w.area, moved };
});
await page.waitForTimeout(2500);
s = await stats();
assert.equal(fam.area, 'in:famille+centralcity'); assert.ok(s.near >= 5, 'walkers inside: ' + JSON.stringify(s));
await shot('4-famille-1F');
console.log('파미에 1F', JSON.stringify(fam), JSON.stringify(s));

// 6) the player in third person (from behind, as played, and from the front)
await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&peds=1&view=3&pos=29,0.15,-116.5&yaw=-60&pitch=-4`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world?.ready, null, { timeout: 240000 });
await page.evaluate(() => { window.__world.setTimeMode('day'); document.getElementById('start')?.classList.add('hidden'); });
await page.waitForFunction(() => window.__world.character.avatar?.loaded && window.__world.character.view === 3, null, { timeout: 120000 });
await page.waitForTimeout(2500);
const look = await page.evaluate(() => { const h = window.__world.character.avatar.hero; return { cloth: !!h.meshes.cloth?.visible }; });
assert.ok(look.cloth, 'the player wears his clothes (the jacket is part of them)');
await shot('3-player-third-person');
const g = await page.evaluate(() => { const a = window.__world.character.avatar.group; return [a.position.x, a.position.y, a.position.z, a.rotation.y]; });
await shotFrom('3b-player-front', { from: [g[0] + Math.sin(g[3]) * 1.5, g[1] + 1.6, g[2] + Math.cos(g[3]) * 1.5], to: [g[0], g[1] + 1.5, g[2]] });
await shotFrom('3c-player-full', { from: [g[0] + Math.sin(g[3] + 0.5) * 3.2, g[1] + 1.2, g[2] + Math.cos(g[3] + 0.5) * 3.2], to: [g[0], g[1] + 0.95, g[2]] });

assert.deepEqual(logs, []);
await browser.close(); srv.close();
console.log('OK');
