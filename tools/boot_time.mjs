// Load time of entry URLs on the local server: median of several cold page loads (Metal Chromium).
// usage: node tools/boot_time.mjs [--runs 3] [--cpu 4] ["#/place/floor" ...]   (default: the street entry)
// Prints, per entry, the median time to each build mark (osm, places, city, finalize, ready) and per place module.
import { chromium } from 'playwright';
import { serve } from '../tests/serve.mjs';
const A = process.argv.slice(2); const opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? +A[i + 1] : d; };
const runs = opt('runs', 3), cpu = opt('cpu', 0);
const hashes = A.filter((a, i) => !a.startsWith('--') && !['--runs', '--cpu'].includes(A[i - 1]));
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
for (const hash of hashes.length ? hashes : ['']) {
  const all = [];
  for (let r = 0; r < runs; r++) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); const page = await ctx.newPage();
    if (cpu) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu }); }
    await page.addInitScript(() => sessionStorage.setItem('sky-mode', 'day'));
    await page.goto(`http://127.0.0.1:${port}/index.html${hash}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__world?.ready || window.__world?.errors?.length, null, { timeout: 600000 });
    all.push(await page.evaluate(() => ({ area: window.__world.area, t: window.__world.timing, places: Object.fromEntries((window.__world.places || []).map(p => [p.id, p.ms])), errors: window.__world.errors })));
    await ctx.close();
  }
  const marks = {}; for (const k of ['osm', 'places', 'city', 'finalize', 'ready']) marks[k] = med(all.map(x => x.t[k] ?? NaN));
  const places = {}; for (const id of Object.keys(all[0].places)) places[id] = med(all.map(x => x.places[id] ?? 0));
  const sum = Object.values(places).reduce((a, b) => a + b, 0);
  console.log(JSON.stringify({ hash: hash || 'street', area: all[0].area, runs, cpu, ...marks, placesSum: sum, errors: all[0].errors.slice(0, 2) }));
  console.log('  ', Object.entries(places).map(([k, v]) => `${k} ${v}`).join(', '));
}
await browser.close(); srv.close();
