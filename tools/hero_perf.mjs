// Frame time in third person on the street (?view=3, the character loaded, standing in view): median of 300 rAF frames
// (vsync off, 1280x720) and the median render+gl.finish() time. Compares page roots served elsewhere, alternating them
// round by round so drift of the machine falls on both (as tools/people_perf.mjs).
// usage: node tools/hero_perf.mjs --urls http://127.0.0.1:8801/,http://127.0.0.1:8802/ [--rounds 4] [--frames 300]
import { chromium } from 'playwright';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const URLS = arg('urls', 'http://127.0.0.1:8765/').split(','), ROUNDS = +arg('rounds', 4), FRAMES = +arg('frames', 300);
const Q = 'index.html?fixedres&view=3&pos=30,0.15,-119.5&yaw=289&pitch=-8';
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
const res = {};
for (let r = 0; r < ROUNDS; r++) for (const base of URLS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(base + Q, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world?.ready, null, { timeout: 240000 });
  await page.waitForFunction(() => window.__world.character.avatar?.loaded && window.__world.character.view === 3, null, { timeout: 120000 });
  await page.evaluate(() => { window.__world.setTimeMode('day'); document.getElementById('start')?.classList.add('hidden'); });
  await page.waitForTimeout(4000);
  const p = await page.evaluate(async n => {
    const w = window.__world, gl = w.renderer.getContext(), d = [];
    let t = performance.now();
    await new Promise(r => { let k = 0; const f = () => { const now = performance.now(); d.push(now - t); t = now; if (++k >= n) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const rr = []; for (let i = 0; i < 40; i++) { const t0 = performance.now(); w.renderer.render(w.scene, w.camera); gl.finish(); rr.push(performance.now() - t0); }
    const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
    const ri = w.renderer.info.render, a = w.character.avatar;
    return { frame: med(d.slice(10)), render: med(rr), calls: ri.calls, ktris: Math.round(ri.triangles / 1000), heroTris: a.hero.tris(), lod: a.state.lod, shown: a.group.visible };
  }, FRAMES);
  (res[base] ??= []).push(p);
  console.log(r, base, JSON.stringify(p));
  await page.close();
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
for (const [k, v] of Object.entries(res)) console.log(k.padEnd(28), 'frame', med(v.map(p => p.frame)).toFixed(2), 'render', med(v.map(p => p.render)).toFixed(2), 'calls', med(v.map(p => p.calls)), 'ktris', med(v.map(p => p.ktris)), 'hero tris', med(v.map(p => p.heroTris)));
await browser.close();
