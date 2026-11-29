// Compare two scene digests (tools/scene_digest.mjs --out). Prints what changed per entry; exit 1 when anything did.
// usage: node tools/scene_digest_diff.mjs before.json after.json [--tol 0.001]
import fs from 'node:fs';
const [a, b] = process.argv.slice(2, 4).map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const ti = process.argv.indexOf('--tol'); const tol = ti >= 0 ? +process.argv[ti + 1] : 1e-3;
let changed = 0;
for (const entry of new Set([...Object.keys(a), ...Object.keys(b)])) {
  const x = a[entry], y = b[entry]; if (!x || !y) { console.log(entry, 'only in', x ? 'before' : 'after'); changed++; continue; }
  const lines = [];
  for (const k of ['walls', 'surfaces', 'holes', 'zones']) if (x.phys[k] !== y.phys[k]) lines.push(`phys.${k} ${x.phys[k]} -> ${y.phys[k]}`);
  for (const k of ['spawns', 'interactables']) if (x[k] !== y[k]) lines.push(`${k} ${x[k]} -> ${y[k]}`);
  if (x.floors && y.floors) { const bad = Object.keys({ ...x.floors.cells, ...y.floors.cells }).filter(c => x.floors.cells[c] !== y.floors.cells[c]);
    if (bad.length) lines.push(`walkable floors differ in ${bad.length} of ${Object.keys(x.floors.cells).length} 40 m cells (cell = floor(x/40),floor(z/40)): ${bad.slice(0, 8).join(' ')}${bad.length > 8 ? ' …' : ''}`); }
  for (const m of new Set([...Object.keys(x.mats), ...Object.keys(y.mats)])) {
    const p = x.mats[m] || [0, 0, 0, 0, 0], q = y.mats[m] || [0, 0, 0, 0, 0];
    const rel = (u, v) => Math.abs(u - v) / Math.max(1, Math.abs(u), Math.abs(v));
    // centroid sums are area-weighted: compare the mean centroid and the total area, not raw sums
    const mean = (s, ar) => ar ? s / ar : 0;
    const dArea = rel(p[1], q[1]), dC = Math.max(...[2, 3, 4].map(i => Math.abs(mean(p[i], p[1]) - mean(q[i], q[1]))));
    if (p[0] !== q[0] || dArea > tol || dC > 0.05) lines.push(`${m}: tris ${p[0]} -> ${q[0]}, area ${p[1].toFixed(1)} -> ${q[1].toFixed(1)}, mean centroid moved ${dC.toFixed(3)} m`);
  }
  if (lines.length) { changed++; console.log(`${entry} (${x.area}): ${lines.length} differences`); for (const l of lines.slice(0, 25)) console.log('   ', l); if (lines.length > 25) console.log(`    … ${lines.length - 25} more`); }
  else console.log(`${entry} (${x.area}): identical`);
}
process.exit(changed ? 1 : 0);
