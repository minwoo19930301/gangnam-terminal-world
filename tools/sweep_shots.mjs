// Contact sheets for a visual sweep: at every viewpoint from tools/audit_spaces.mjs the game is opened at eye
// height and photographed facing north, east, south and west; the four frames go on one labelled sheet.
// usage: node tools/sweep_shots.mjs [--in shots/_audit/spaces/viewpoints.json] [--out shots/_audit/sweep]
//        [--place gyeongbu] [--from 0 --to 200] [--night]
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
import { serve } from '../tests/serve.mjs';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const all = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('in', 'shots/_audit/spaces/viewpoints.json')), 'utf8'));
const out = path.resolve(ROOT, arg('out', 'shots/_audit/sweep')); fs.mkdirSync(out, { recursive: true });
const place = arg('place', null); let list = all.map((v, i) => ({ ...v, n: i })).filter(v => !place || v.place === place);
list = list.slice(+arg('from', 0), +arg('to', list.length));
const W = 640, H = 360;
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const sheet = await browser.newPage({ viewport: { width: W * 2, height: H * 2 + 28 } });
await sheet.setContent(`<body style="margin:0;background:#111"><canvas id=c width=${W * 2} height=${H * 2 + 28}></canvas></body>`);
const v0 = list[0]; if (!v0) { console.log('no viewpoints'); await browser.close(); srv.close(); process.exit(0); }
const q = new URLSearchParams({ shot: '1', pos: `${v0.x},${v0.y},${v0.z}`, yaw: 0, pitch: 0, traffic: '0' }); if (A.includes('--night')) q.set('night', '1');
await page.goto(`http://127.0.0.1:${port}/index.html?${q}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world && (window.__world.ready || window.__world.errors.some(e => e.startsWith('boot'))), null, { timeout: 300000 });
const index = []; const t0 = Date.now();
const DIRS = [[0, 'N 북'], [270, 'E 동'], [180, 'S 남'], [90, 'W 서']];
for (const v of list) {
  const shots = [];
  for (let k = 0; k < 4; k++) {
    await page.evaluate(([v, yaw]) => { const p = window.__world.player; p.x = v.x; p.y = v.y; p.z = v.z; p.vy = 0; p.yaw = yaw * Math.PI / 180; p.pitch = -4 * Math.PI / 180; p.fly = true; }, [v, DIRS[k][0]]);
    await page.waitForTimeout(k === 0 ? 650 : 260);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    shots.push((await page.screenshot({ type: 'jpeg', quality: 72 })).toString('base64'));
  }
  const id = `V${String(v.n).padStart(4, '0')}`; const label = `${id}  ${v.place}/${v.floor}  ${v.zone}  @ x ${v.x}, y ${v.y}, z ${v.z}   (top-left N, top-right E, bottom-left S, bottom-right W)`;
  await sheet.evaluate(async ([shots, label, W, H, dirs]) => {
    const c = document.getElementById('c'), g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height);
    await Promise.all(shots.map((b, k) => new Promise(r => { const im = new Image(); im.onload = () => { const x = (k % 2) * W, y = 28 + Math.floor(k / 2) * H; g.drawImage(im, x, y); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x + W - 66, y + 4, 62, 20); g.fillStyle = '#ffe27a'; g.font = '700 13px sans-serif'; g.fillText(dirs[k], x + W - 60, y + 19); r(); }; im.src = 'data:image/jpeg;base64,' + b; })));
    g.fillStyle = '#fff'; g.font = '600 14px sans-serif'; g.fillText(label, 8, 19);
  }, [shots, label, W, H, DIRS.map(d => d[1])]);
  const file = `${id}.jpg`; await sheet.screenshot({ path: path.join(out, file), type: 'jpeg', quality: 78 });
  index.push({ id, file, place: v.place, floor: v.floor, zone: v.zone, x: v.x, y: v.y, z: v.z, indoor: v.indoor });
}
fs.writeFileSync(path.join(out, `index-${place || 'all'}-${arg('from', 0)}.json`), JSON.stringify(index));
console.log(`sweep ${place || 'all'}: ${index.length} sheets in ${Math.round((Date.now() - t0) / 1000)} s -> ${path.relative(ROOT, out)}`);
await browser.close(); srv.close();
