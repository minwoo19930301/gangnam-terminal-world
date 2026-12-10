// Frame time with the walking crowd on (?peds=1): median of 300 rAF frames (vsync off, 1280x720) and the median
// render+gl.finish() time, at the terminal street and on 파미에 1F. Compares page roots served elsewhere, alternating
// them round by round so drift of the machine falls on both.
// usage: node tools/people_perf.mjs --urls http://127.0.0.1:8801/,http://127.0.0.1:8802/ [--rounds 3] [--frames 300]
import { chromium } from 'playwright';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const URLS = arg('urls', 'http://127.0.0.1:8765/').split(','), ROUNDS = +arg('rounds', 3), FRAMES = +arg('frames', 300);
const VIEWS = {
  street: 'index.html?fixedres&peds=1&pos=29,0.15,-116.5&yaw=-60&pitch=-4',
  famille1F: 'index.html?fixedres&peds=1#/famille/1F',
};
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
const res = {};
for (let r = 0; r < ROUNDS; r++) for (const base of URLS) for (const [name, q] of Object.entries(VIEWS)) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(base + q, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world?.ready, null, { timeout: 240000 });
  await page.evaluate(() => { window.__world.setTimeMode('day'); document.getElementById('start')?.classList.add('hidden'); });
  await page.waitForTimeout(4000);   // the crowd fills in, shaders and uploads settle
  const p = await page.evaluate(async n => {
    const w = window.__world, gl = w.renderer.getContext(), d = [];
    let t = performance.now();
    await new Promise(r => { let k = 0; const f = () => { const now = performance.now(); d.push(now - t); t = now; if (++k >= n) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const rr = []; for (let i = 0; i < 40; i++) { const t0 = performance.now(); w.renderer.render(w.scene, w.camera); gl.finish(); rr.push(performance.now() - t0); }
    const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
    const ri = w.renderer.info.render, peds = w.pedestrians?.walkers?.filter(x => x.alive).length ?? 0;
    return { frame: med(d.slice(10)), render: med(rr), calls: ri.calls, ktris: Math.round(ri.triangles / 1000), peds, near: w.pedestrians?.stats?.().near, far: w.pedestrians?.stats?.().far };
  }, FRAMES);
  (res[base + ' ' + name] ??= []).push(p);
  console.log(r, base, name, JSON.stringify(p));
  await page.close();
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
for (const [k, v] of Object.entries(res)) console.log(k.padEnd(48), 'frame', med(v.map(p => p.frame)).toFixed(2), 'render', med(v.map(p => p.render)).toFixed(2), 'calls', med(v.map(p => p.calls)), 'ktris', med(v.map(p => p.ktris)));
await browser.close();
