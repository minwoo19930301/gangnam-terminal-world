// 반원상가 planting. Street and park trees are the kit's instanced trees
// (K.tree, the same meshes as the city's). Hedges, shrubs, grasses and pot
// plants are a textured core with loose leaf blades on it, the approach of
// onebailey-planting.js, so nothing here is a smooth ball. Positions of the
// kerb hedge, its break at the steps, the two pavement ginkgos and the eight
// young trees across the road follow the earlier evidence rounds; the planter
// at the plinth, the pots and the park-side beds are estimates.
import { W, D, G } from './banwon-frame.js';

const TAU = Math.PI * 2;
const box = [0x3a5632, 0x45643a, 0x52733f, 0x35502e, 0x5d7d47];           // 회양목, clipped
const euonymus = [0x3f6a3a, 0x4f7c40, 0x66904a, 0x2f5631, 0x7da455];      // 사철나무
const azalea = [0x4b5f3a, 0x5c6c40, 0x6b6a45, 0x7a5a48, 0x56683c];        // 철쭉 in December: bronzed leaves
const dry = [0xb9a56c, 0xc9b67c, 0xa8935a, 0xd6c892, 0x8f8050];           // dried grass plumes

export function planting(F, road) {
  const { K, P, B, Bs, Q2, cyl, dome, rod, hp } = F;
  const rnd = K.rand(7226), pick = a => a[Math.floor(rnd() * a.length)];
  // One leaf blade: a kite rising from p toward theta, drawn both ways.
  function leaf(p, theta, len, rise, width, color) {
    const co = Math.cos(theta), si = Math.sin(theta);
    const at = (a, h, w) => [p[0] + co * len * a - si * width * w, p[1] + h, p[2] + si * len * a + co * width * w];
    Q2(color, [p, at(.45, rise * .6, 1), at(1, rise, 0), at(.45, rise * .6, -1)], [-co * rise, len, -si * rise].map(c => c / Math.hypot(rise, len)));
  }
  function shrub(u, y, v, r, h, pal = box, n = 34) {
    dome(u, y, v, r * .84, h * .88, r * .84, { tex: 'bw-hedge', color: pal === azalea ? 0xe6ccb4 : pal === euonymus ? 0xd2f0c2 : 0xd0e0bc }, { seg: 8, rings: 3 });
    for (let j = 0; j < n; j++) {
      const a = j * 2.399 + rnd(), e = Math.asin(.12 + rnd() * .88), c = Math.cos(e), l = r * (.2 + rnd() * .16);
      leaf([u + Math.cos(a) * c * r * .86, y + Math.sin(e) * h * .9, v + Math.sin(a) * c * r * .86], a + rnd() - .5, l, l * (Math.sin(e) * .9 + .1), l * .34, pick(pal));
    }
  }
  // Clipped hedge along u or v: square core, slightly domed top, blades breaking every edge.
  function hedge(a, b, c, d, y, h, pal = box) {
    const alongU = Math.abs(c - a) > Math.abs(d - b), len = alongU ? c - a : d - b, w = alongU ? d - b : c - a, mu = (a + c) / 2, mv = (b + d) / 2;
    B(mu, y, mv, alongU ? len : w, h - .05, alongU ? w : len, { tex: 'bw-hedge', color: 0xc9d8b4 });
    B(mu, y + h - .05, mv, alongU ? len - .1 : w * .7, .05, alongU ? w * .7 : len - .1, { tex: 'bw-hedge', color: 0xd8e6c0 });
    const pt = (s, t) => alongU ? [a + s, 0, b + t] : [a + t, 0, b + s], out = side => alongU ? side * Math.PI / 2 : (side > 0 ? 0 : Math.PI);
    for (let s = .04; s < len; s += .085) {
      const p = pt(s, rnd() * w); leaf([p[0], y + h - .02, p[2]], rnd() * TAU, .1 + rnd() * .08, .05 + rnd() * .07, .04, pick(pal));
      for (const side of [-1, 1]) {
        const q = pt(s + rnd() * .06, side > 0 ? w + .005 : -.005), yy = y + .1 + rnd() * (h - .12);
        leaf([q[0], yy, q[2]], out(side) + rnd() * 1.2 - .6, .09 + rnd() * .07, rnd() * .08 - .01, .04, pick(pal));
      }
    }
    for (const end of [0, len]) for (let k = 0; k < w * 9; k++) { const q = pt(end, rnd() * w); leaf([q[0], y + .1 + rnd() * (h - .12), q[2]], (alongU ? (end ? 0 : Math.PI) : (end ? Math.PI / 2 : -Math.PI / 2)) + rnd() - .5, .1, .03, .04, pick(pal)); }
  }
  function grass(u, y, v, r, pal = dry, n = 16) { for (let j = 0; j < n; j++) { const a = rnd() * TAU, l = r * (.35 + rnd() * .5); leaf([u + Math.cos(a) * r * .15, y, v + Math.sin(a) * r * .15], a, l, r * (.9 + rnd() * .9), .02 + rnd() * .015, pick(pal)); } }
  function rock(u, y, v, r) { dome(u, y - r * .12, v, r, r * (.45 + rnd() * .25), r * (.7 + rnd() * .3), pick([0x9d9b93, 0xa9a69c, 0x8b8a84]), { seg: 6, rings: 2 }); }
  const tree = (u, v, o) => { const [x, z] = P(u, v); K.tree(x, z, o); };
  // Tripod of pale stakes with a hessian tie, for recently planted trees.
  function stakes(u, v, y = .06) { for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + .4; rod([u + Math.cos(a) * .7, y, v + Math.sin(a) * .7], [u - Math.cos(a) * .06, y + 1.9, v - Math.sin(a) * .06], .035, 0xa89878, 5); } cyl(u, y + 1.62, v, .13, .14, 0x8a7a5c, { seg: 8 }); }
  function pot(u, y, v, r, h, col, kind) {
    cyl(u, y, v, r, h, col, { seg: 12, solid: true }); cyl(u, y + h, v, r + .03, .04, col, { seg: 12 }); cyl(u, y + h - .02, v, r - .03, .03, 'bw-soil', { seg: 12 });
    if (kind === 'grass') grass(u, y + h, v, .55, euonymus, 22); else shrub(u, y + h - .05, v, r * 1.25, r * 1.5, kind || euonymus, 30);
  }

  // ---- road front --------------------------------------------------------
  for (const [a, b] of [[-.6, 14.6], [21.9, 39.8]]) hedge(-9.28, a, -8.52, b, .11, .78);
  tree(-8.9, 27.7, { h: 11.5, kind: 'ginkgo' }); tree(-8.9, 2.5, { h: 9.5, kind: 'ginkgo' });
  for (const [v] of [[27.7], [2.5]]) { B(-8.9, .11, v, 1.2, .03, 1.2, 0x3a3d3f); for (let k = -2; k <= 2; k++) B(-8.9 + k * .22, .142, v, .05, .004, 1.1, 0x26292b); }
  // planter at the plinth foot: evergreen row behind, azalea mounds in front, three dwarf pines
  for (let v = 1.4; v < 16.2; v += 1.15) shrub(-3.85, .52, v + rnd() * .2, .52, .62 + rnd() * .12, euonymus, 38);
  for (let v = 1.3; v < 16.2; v += .92) shrub(-4.72, .52, v + rnd() * .2, .4, .36 + rnd() * .1, azalea, 26);
  for (const v of [4.2, 8.6, 13]) tree(-4.2, v, { y: .52, h: 3.1, kind: 'pine' });
  for (const v of [2.6, 6.4, 10.8, 15]) grass(-4.9, .52, v, .5);
  // pots on the terrace at the tower and beside shop doors
  for (const v of [16.1, 23.5]) pot(-1.9, G, v, .34, .62, 0x4a4d4f);
  pot(-.75, G, 5.3, .26, .5, 0xb9b3a4, 'grass'); pot(-.75, G, 8.7, .26, .5, 0xb9b3a4, 'grass'); pot(-.7, G, 29.4, .28, .5, 0xe2e0d8); pot(-.7, G, 25.8, .28, .5, 0xe2e0d8);
  // far kerb beds: staked young zelkovas over mixed low planting and boulders
  const rp = road.rp;
  const R = (t, o) => { const [x, z] = rp(t, o); const dx = x + 152.28, dz = z + 419.62, c = Math.cos(F.R), s = Math.sin(F.R); return [dx * c - dz * s, dx * s + dz * c]; };
  for (const [t, o, h] of [[7, -11.2, 6.5], [13.2, -10.8, 7.4], [22, -11.4, 5.7], [28.4, -11, 6.9], [36.1, -11.5, 7.7], [42.3, -10.9, 6.2], [50.5, -11.2, 7.1], [58, -11.5, 5.9]]) {
    const [u, v] = R(t, o); tree(u, v, { h, kind: 'zelkova' }); stakes(u, v);
  }
  for (const [a, b] of [[5, 18], [20.5, 45], [48, 61]]) {
    for (let t = a + .7; t < b - .5; t += 1.05) { const [u, v] = R(t, -10.3 - rnd() * .15); shrub(u, .06, v, .5, .42 + rnd() * .1, azalea, 26); }
    for (let t = a + 1; t < b - .6; t += 1.5) { const [u, v] = R(t + rnd() * .3, -12.6 - rnd() * .5); shrub(u, .06, v, .68, .7 + rnd() * .25, euonymus, 40); }
    for (let t = a + .9; t < b - .6; t += 1.25) { const [u, v] = R(t, -14.6 - rnd() * .3); shrub(u, .06, v, .7, 1.0 + rnd() * .3, box, 40); }
    for (let t = a + 1.6; t < b - 1; t += 3.4) { const [u, v] = R(t, -11.3 - rnd() * .4); rnd() < .45 ? rock(u, .06, v, .38 + rnd() * .2) : grass(u, .06, v, .6, dry, 20); }
  }

  // ---- park side ---------------------------------------------------------
  for (const [u, v, h, kind] of [[2, -11, 7.6, 'zelkova'], [12, -10.8, 8.2, 'zelkova'], [25.5, -13.8, 6.4, 'cherry'], [33.5, -14, 7.1, 'cherry'], [41, -13.6, 6.6, 'cherry'],
    [W + 12.2, 2, 8, 'zelkova'], [W + 12.5, 13, 7.4, 'zelkova'], [W + 12.2, 24, 8.3, 'zelkova'], [W + 12.4, 34, 7, 'pine'], [W + 8, -10.8, 6.2, 'pine']]) tree(u, v, { h, kind });
  // lawn verge with shrub groups between the path and the park trees
  hp('bw-lawn', -5, -13.5, 21, -8.9, .028); hp('bw-lawn', 21, -15.5, W + 10.5, -12, .028); hp('bw-lawn', W + 10.5, -15.5, W + 14, 37.5, .028);
  for (let u = -3.5; u < 20; u += 1.5) if (Math.abs(u - 5.2) > 2.2) shrub(u + rnd() * .3, .03, -9.7 - rnd() * .2, .55, .5 + rnd() * .15, pick([azalea, euonymus]), 30);
  for (let u = 22.5; u < W + 9; u += 1.6) shrub(u + rnd() * .4, .03, -12.7 - rnd() * .3, .6, .55 + rnd() * .2, pick([azalea, box]), 32);
  for (let v = -10; v < 36; v += 1.7) if (Math.abs(v - 9) > 1.6 && Math.abs(v - 28) > 1.6 && Math.abs(v - 18) > 1) shrub(W + 11.1 + rnd() * .3, .03, v + rnd() * .4, .58, .5 + rnd() * .2, pick([azalea, euonymus]), 30);
  for (const [u, v] of [[5, -11.6], [16, -12], [29, -14.4], [W + 12.6, 7.5], [W + 12.4, 29.5]]) { rock(u, .03, v, .5); grass(u + .7, .03, v + .3, .7, dry, 22); grass(u - .6, .03, v - .2, .55, dry, 18); }
  // narrow bed between the north ramp and the deck wall
  hp('bw-soil', 5, -4.02, 19.6, -3.64, .02); for (let u = 5.6; u < 19.4; u += .7) shrub(u, .02, -3.83, .3, .34 + rnd() * .22, box, 16);

  // ---- south yard edge ---------------------------------------------------
  hedge(4.6, D + 8.4, 33, D + 9.1, .02, .95, euonymus);
  for (const u of [8, 16.5, 25]) tree(u, D + 8.75, { h: 5.6, kind: 'cherry' });
}
