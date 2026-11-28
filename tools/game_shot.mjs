// Screenshots through the NORMAL game entry (not the ?shot=1 test mode): the page loads only the area the
// address belongs to, exactly as a visitor gets it. Indoors that means level floors with no outdoor terrain
// relief; outdoors it means the district with relief. Use this to see what a visitor really sees.
// usage: node tools/game_shot.mjs --at <place>/<floor> --out shots/x --views "name:x,y,z,yawDeg,pitchDeg;..." [--night] [--w 1280 --h 720] [--root other/checkout]
//   <place>/<floor> as in the address bar, e.g. centralcity/B1, shinsegae/3F, streets/지상. y = floor height;
//   yaw 0 north (-z), 90 west, 180 south, 270 east; pitch negative looks down.
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const out = arg('out', 'shots/tmp'); fs.mkdirSync(out, { recursive: true });
const at = arg('at'); if (!at) { console.log('--at <place>/<floor> is required'); process.exit(2); }
const views = arg('views', '').split(';').filter(Boolean).map(v => { const [n, rest] = v.split(':'); const [x, y, z, yaw = 0, pitch = 0] = rest.split(',').map(Number); return { n, x, y, z, yaw, pitch }; });
if (!views.length) { console.log('--views is required'); process.exit(2); }
const W = +arg('w', 1280), H = +arg('h', 720); const mode = A.includes('--night') ? 'night' : 'day';
// --root <checkout> serves another working copy of the game (for before/after pictures)
const root = arg('root', null);
const { serve } = await import(root ? pathToFileURL(path.resolve(root, 'tests/serve.mjs')).href : '../tests/serve.mjs');
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(m => { try { sessionStorage.setItem('sky-mode', m); } catch { } }, mode);
const page = await ctx.newPage(); const logs = [];
page.on('pageerror', e => logs.push('[pageerror] ' + e.message));
const [place, floor] = at.split('/');
// A page holds one area. A view far from where the page was opened gets a fresh load at its own position,
// the same way the game reloads when a visitor walks into another district.
let anchor = null;
async function open(v) {
  const url = `http://127.0.0.1:${port}/index.html?pos=${v.x},${v.y},${v.z}&yaw=${v.yaw}&pitch=${v.pitch}&fixedres=1#/${encodeURIComponent(place)}/${encodeURIComponent(floor || '')}?p=${v.x},${v.y},${v.z},${v.yaw}`;
  await page.goto('about:blank'); await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world && (window.__world.ready || window.__world.errors.some(e => e.startsWith('boot'))), null, { timeout: 240000 });
  const errors = await page.evaluate(() => window.__world.errors); anchor = v;
  console.log('loaded', at, 'at', `${v.x},${v.y},${v.z}`, errors.length ? JSON.stringify(errors) : '');
}
for (const v of views) {
  if (!anchor || Math.hypot(v.x - anchor.x, v.z - anchor.z) > 120 || Math.abs(v.y - anchor.y) > 40) await open(v);
  await page.evaluate(v => { const p = window.__world.player; p.x = v.x; p.y = v.y; p.z = v.z; p.vy = 0; p.yaw = v.yaw * Math.PI / 180; p.pitch = v.pitch * Math.PI / 180; p.fly = true; }, v);
  await page.waitForTimeout(1600); // lazy detail streams in over a few frames in the normal game
  const ready = await page.evaluate(() => !!window.__world?.ready).catch(() => false);
  if (!ready) { await open(v); await page.evaluate(v => { const p = window.__world.player; p.x = v.x; p.y = v.y; p.z = v.z; p.vy = 0; p.yaw = v.yaw * Math.PI / 180; p.pitch = v.pitch * Math.PI / 180; p.fly = true; }, v); await page.waitForTimeout(1600); }
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const zone = await page.evaluate(() => document.getElementById('zone').textContent);
  const f = path.join(out, `${v.n}.png`); await page.screenshot({ path: f });
  console.log('shot', f, '| zone:', zone);
}
if (logs.length) console.log([...new Set(logs)].slice(0, 10).join('\n'));
await browser.close(); srv.close();
