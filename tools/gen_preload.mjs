// Rewrites the modulepreload block in index.html with every file js/main.js imports statically, so the browser
// fetches the whole startup graph at once instead of discovering it one import level at a time.
// usage: node tools/gen_preload.mjs   (run after changing static imports of the startup modules)
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const im = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)[1]).imports;
const resolve = (spec, from) => {
  if (im[spec]) return path.normalize(im[spec]);
  for (const [k, v] of Object.entries(im)) if (k.endsWith('/') && spec.startsWith(k)) return path.normalize(v + spec.slice(k.length));
  return spec.startsWith('.') ? path.normalize(path.join(path.dirname(from), spec)) : null;
};
const seen = new Set(); const order = []; const q = ['js/main.js'];
while (q.length) {
  const f = q.shift(); if (seen.has(f)) continue; seen.add(f); if (f !== 'js/main.js') order.push(f);
  let src; try { src = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { continue; }
  src = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const re = /(?:^|[;\n}])\s*(?:import|export)\s+(?:[\w*{}\s,$]+?\s+from\s+)?['"]([^'"]+)['"]/g; let m;
  while ((m = re.exec(src))) { const r = resolve(m[1], f); if (r && !seen.has(r)) q.push(r); }
}
const block = '<!-- modulepreload: node tools/gen_preload.mjs -->\n' + order.map(f => `<link rel="modulepreload" href="${f}">`).join('\n') + '\n<!-- /modulepreload -->';
let out;
if (html.includes('<!-- modulepreload: node tools/gen_preload.mjs -->')) out = html.replace(/<!-- modulepreload: node tools\/gen_preload\.mjs -->[\s\S]*?<!-- \/modulepreload -->/, block);
else out = html.replace(/<link rel="modulepreload" href="assets\/vendor\/three-r160\/three\.module\.min\.js">/, block);
fs.writeFileSync(path.join(ROOT, 'index.html'), out);
console.log('modulepreload links:', order.length);
