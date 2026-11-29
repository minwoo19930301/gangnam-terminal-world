// Scene digest: what an entry URL actually builds, summarised so two versions of the engine can be compared.
// usage: node tools/scene_digest.mjs [--out file.json] ["#/place/floor" ...]   (default: the street entry)
// Per material (colour + texture + kind) it sums triangle counts, areas and centroids of every mesh, shown or hidden
// (instances included); it counts collision walls, surfaces, zones, spawns and interactables; and it hashes the
// walkable floor under a grid of points over the part of the area the visitor can reach. Batching and build order do
// not change the digest; moving, adding or dropping geometry does. Compare two runs with tools/scene_digest_diff.mjs.
// The clock is fixed, frames stop after the first one the game draws, and the apartment models that stream in later
// are left out (?re=0), so the digest does not depend on timing.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { serve } from '../tests/serve.mjs';
const A = process.argv.slice(2); const oi = A.indexOf('--out'); const out = oi >= 0 ? A[oi + 1] : null;
const hashes = A.filter((a, i) => !a.startsWith('--') && A[i - 1] !== '--out');
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const result = {};
for (const hash of hashes.length ? hashes : ['']) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  // Freeze what moves: a fixed clock (buses and lights follow the time of day) and no animation frames after the first
  // one the game draws when it is ready, so the digest does not depend on timing.
  await page.addInitScript(() => {
    sessionStorage.setItem('sky-mode', 'day');
    const RealDate = Date, FIXED = new RealDate('2026-11-29T12:00:00+09:00').getTime();
    window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(FIXED); } static now() { return FIXED; } };
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = cb => raf(t => { if (!window.__world?.ready) cb(t); });
  });
  await page.goto(`http://127.0.0.1:${port}/index.html?traffic=0&re=0${hash}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__world?.ready || window.__world?.errors?.length, null, { timeout: 600000, polling: 250 });
  // build every lazy detail group the area allows, so the digest does not depend on where the camera stood
  const d = await page.evaluate(async () => {
    const w = window.__world, THREE = w.scene.constructor; // not used; keeps the closure small
    try { await w.K._.buildAllDetail?.(); } catch (e) { }
    w.scene.updateMatrixWorld(true);
    const mats = {}; const v = [0, 0, 0].map(() => ({ x: 0, y: 0, z: 0 }));
    const key = m => m ? [m.type, m.color ? m.color.getHexString() : '', m.map?.name || m.map?.image?.src?.split('/').pop() || (m.map ? 'tex' : ''), m.transparent ? 't' : '', m.visible === false ? 'hidden' : ''].join('|') : 'none';
    const acc = (k, n, area, cx, cy, cz) => { const a = mats[k] ||= [0, 0, 0, 0, 0]; a[0] += n; a[1] += area; a[2] += cx; a[3] += cy; a[4] += cz; };
    const P = [0, 0, 0].map(() => [0, 0, 0]);
    const Mi = new w.camera.matrixWorld.constructor(), Mw = new w.camera.matrixWorld.constructor();
    let meshes = 0;
    w.scene.traverse(o => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      const g = o.geometry, pos = g.attributes.position, idx = g.index; const groups = g.groups?.length ? g.groups : [{ start: 0, count: idx ? idx.count : pos.count, materialIndex: 0 }];
      const n = o.isInstancedMesh ? o.count : 1; meshes++;
      for (let inst = 0; inst < n; inst++) {
        Mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(inst, Mi); Mw.multiply(Mi); }
        const e = Mw.elements;
        for (const gr of groups) {
          const mat = Array.isArray(o.material) ? o.material[gr.materialIndex] : o.material; const k = key(mat); // visible or not: what is built, not what this frame shows
          const end = Math.min(gr.start + gr.count, idx ? idx.count : pos.count);
          let cnt = 0, area = 0, sx = 0, sy = 0, sz = 0;
          for (let t = gr.start; t + 2 < end + 0; t += 3) {
            for (let c = 0; c < 3; c++) { const vi = idx ? idx.getX(t + c) : t + c; const x = pos.getX(vi), y = pos.getY(vi), z = pos.getZ(vi);
              P[c][0] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[c][1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[c][2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
            const ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1], uz = P[1][2] - P[0][2], vx = P[2][0] - P[0][0], vy = P[2][1] - P[0][1], vz = P[2][2] - P[0][2];
            const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; const ar = Math.sqrt(cx * cx + cy * cy + cz * cz) / 2;
            cnt++; area += ar; sx += (P[0][0] + P[1][0] + P[2][0]) / 3 * ar; sy += (P[0][1] + P[1][1] + P[2][1]) / 3 * ar; sz += (P[0][2] + P[1][2] + P[2][2]) / 3 * ar;
          }
          acc(k, cnt, area, sx, sy, sz);
        }
      }
    });
    const ph = w.phys.stats;
    // Walkable floors where the visitor can get to on this page (the area box plus the distance walked before the
    // page reloads): the floor under every grid point at several heights, hashed per 40 m cell. Skipping parts of a
    // module that the visitor cannot reach leaves this unchanged; losing a floor they can reach changes it.
    const A = await import(new URL('js/areas.js', location.href).href), { JUNCTIONS } = await import(new URL('js/places/_junctions.js', location.href).href);
    const META = await (await fetch('js/places/_meta.json')).json(); const plan = A.planArea(w.area, META, JUNCTIONS);
    const out = w.area.startsWith('out:'), m = out ? 40 : 20, g = out ? 6 : 2, b = plan.box;
    const cells = {}; let probes = 0;
    for (let x = b[0] - m; x <= b[2] + m; x += g) for (let z = b[1] - m; z <= b[3] + m; z += g) {
      const key = Math.floor(x / 40) + ',' + Math.floor(z / 40); let hsh = cells[key] || 0;
      for (let top = -24; top <= 48; top += 4) { const s = w.phys.support(x, z, top); const v = Number.isFinite(s.y) ? Math.round(s.y * 100) : -99999; hsh = (Math.imul(hsh ^ (v + top * 7919), 2654435761) >>> 0); probes++; }
      cells[key] = hsh;
    }
    return { area: w.area, errors: w.errors, meshes, phys: { walls: ph.walls, surfaces: ph.surfaces, holes: ph.holes, zones: ph.zones }, spawns: w.K._.spawns.length, interactables: w.K._.interactables.length, mats, floors: { probes, cells } };
  });
  d.pageErrors = errs; result[hash || 'street'] = d;
  const tris = Object.values(d.mats).reduce((s, a) => s + a[0], 0);
  console.log(JSON.stringify({ hash: hash || 'street', area: d.area, meshes: d.meshes, tris, floorProbes: d.floors.probes, materials: Object.keys(d.mats).length, phys: d.phys, spawns: d.spawns, interactables: d.interactables, errors: [...d.errors, ...errs].slice(0, 3) }));
  await page.close();
}
if (out) fs.writeFileSync(out, JSON.stringify(result));
await browser.close(); srv.close();
