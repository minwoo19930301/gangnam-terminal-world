// 한신치킨호프 and 감미옥 tent terraces (야장) on the raised walk at the north-east
// corner. From the photographs: orange tarpaulin, clear vinyl walls on a steel
// tube frame, blue plastic chairs at round tables for 한신, red chairs and five
// charcoal tables for 감미옥, the round projecting sign on the north alley.
// Frame spacing, table count on the 한신 side and the heaters are estimates.
import { placeArchitecture } from '../../assets/models/interior-architecture/model.js';
import { W, G } from './banwon-frame.js';
import { fittings } from './banwon-fitting.js';

export function terraces(F, chickenService) {
  const { K, P, B, wall, Q, Q2, cyl, rod, sign, person, detail, dir } = F;
  const tube = 0x454a43, hi = G + 2.66, lo = G + 2.28;
  // One lean-to tent. side: which way the low, closed side looks ('N' or 'E').
  function tent(a, b, c, d, side) {
    const north = side === 'N';
    const eave = north ? [[a, lo, b], [c, lo, b]] : [[c, lo, b], [c, lo, d]], ridge = north ? [[a, hi, d], [c, hi, d]] : [[a, hi, b], [a, hi, d]];
    Q2('bw-tarp', [eave[0], eave[1], ridge[1], ridge[0]], [0, 1, 0]);
    const len = north ? c - a : d - b, n = Math.max(1, Math.round(len / 2.6));
    for (let k = 0; k <= n; k++) {
      const t = k / n, e = eave[0].map((q, i) => q + (eave[1][i] - q) * t), r = ridge[0].map((q, i) => q + (ridge[1][i] - q) * t);
      rod([e[0], G, e[2]], [e[0], lo, e[2]], .022, tube, 6); rod(e, r, .02, tube, 5);
      cyl(e[0], G, e[2], .07, .03, 0x30332f, { seg: 8 });
    }
    rod(eave[0], eave[1], .02, tube, 5); rod(ridge[0], ridge[1], .02, tube, 5);
    const mid = eave.map((q, i) => q.map((x, j) => (x + ridge[i][j]) / 2)); rod(mid[0], mid[1], .016, tube, 5);
    // closed low side: tarpaulin skirt, clear vinyl above, scalloped valance
    const [p0, p1] = eave, nrm = north ? [0, 0, -1] : [1, 0, 0];
    wall(p0[0], p0[2], p1[0], p1[2], G + .04, lo, { mat: 'glass', thick: .02 });
    Q2('bw-tarp', [[p0[0], G + .04, p0[2]], [p1[0], G + .04, p1[2]], [p1[0], G + .74, p1[2]], [p0[0], G + .74, p0[2]]], nrm);
    Q2('bw-vinyl', [[p0[0], G + .74, p0[2]], [p1[0], G + .74, p1[2]], [p1[0], lo - .2, p1[2]], [p0[0], lo - .2, p0[2]]], nrm);
    Q2(0xd46830, [[p0[0], lo - .22, p0[2]], [p1[0], lo - .22, p1[2]], [p1[0], lo + .02, p1[2]], [p0[0], lo + .02, p0[2]]], nrm);
    // open ends: vinyl flap rolled up under the end rafter, with two straps
    for (const k of [0, 1]) {
      const e = eave[k], r = ridge[k], drop = .16;
      rod([e[0], e[1] - drop, e[2]], [r[0], r[1] - drop, r[2]], .075, 0xd9d6cc, 7);
      for (const t of [.25, .75]) { const x = e[0] + (r[0] - e[0]) * t, y = e[1] + (r[1] - e[1]) * t, z = e[2] + (r[2] - e[2]) * t; B(x, y - drop - .09, z, north ? .2 : .04, .2, north ? .04 : .2, 0xb94c25); }
    }
    // festoon of bulbs under the mid purlin
    for (let k = 0; k < len / .9; k++) { const t = (k + .5) / Math.ceil(len / .9), x = mid[0][0] + (mid[1][0] - mid[0][0]) * t, z = mid[0][2] + (mid[1][2] - mid[0][2]) * t; cyl(x, mid[0][1] - .13, z, .035, .07, { tex: 'emit', color: 0xffdfa6 }, { seg: 6 }); }
    const [lx, lz] = P((a + c) / 2, (b + d) / 2); K.streetLight?.(lx, G + 2.2, lz, .25);
  }
  tent(24, -3.3, 34.15, -.12, 'N'); tent(34.25, -3.3, W + 3.3, -.12, 'N');
  tent(W + .12, 0, W + 3.3, 9.3, 'E'); tent(W + .12, 10.3, W + 3.3, 15.5, 'E'); tent(W + .12, 24, W + 3.3, 33.6, 'E');
  for (const v of [26.4, 31.2]) sign('참숯 돼지갈비', W + 3.32, lo - .1, v, 2.6, .2, 'E', null, '#fff0df', { bold: true, offset: .012 });
  // striped shop awning over the noodle front (east) above the tent ridge line is hidden by the cabinet; none added.

  // round projecting lightbox on the north alley, readable from both ends
  const [dx, dz] = [36, -.75], yy = G + 3.95, r = .62;
  for (const s of [1, -1]) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, b = (i + 1) * Math.PI / 12; Q({ tex: 'emit', color: 0xfff6e8 }, [[dx + s * .05, yy, dz], [dx + s * .05, yy + r * Math.sin(a), dz + r * Math.cos(a)], [dx + s * .05, yy + r * Math.sin(b), dz + r * Math.cos(b)], [dx + s * .05, yy, dz]], [s, 0, 0]); }
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, b = (i + 1) * Math.PI / 12, q = t => [dz + r * Math.cos(t), yy + r * Math.sin(t)]; Q(0xa3352b, [[dx - .05, q(a)[1], q(a)[0]], [dx - .05, q(b)[1], q(b)[0]], [dx + .05, q(b)[1], q(b)[0]], [dx + .05, q(a)[1], q(a)[0]]], [0, Math.sin((a + b) / 2), Math.cos((a + b) / 2)]); }
  sign(['한신치킨', '반원칼국수'], dx, yy, dz, .95, .7, 'E', null, '#b3342b', { twoSided: true, offset: .056, bold: true });
  B(dx, yy - .03, -.25, .05, .05, .5, 0x454b48);

  detail('한신치킨 야장 북측 천막', '1F', 23.5, -4, W + 4, 0, G, G + 3.2, () => {
    const f = fittings(F), orders = [];
    for (const u of [25.6, 28.2, 33.6, 36.2, 38.8, 41.4, 44.0]) {
      f.roundTable(u, G, -2.05, .46, 0x5d605c, .76); f.plastic(u - .78, G, -2.05, 'E'); f.plastic(u + .78, G, -2.05, 'W');
      if (orders.length < 4 && Math.round(u * 10) % 4 !== 0) { const [x, z] = P(u, -2.05); orders.push([x, G + .765, z, F.R]); } else f.setting(u, G, -2.05, 2, .76);
    }
    placeArchitecture(K, chickenService, '한신치킨 야장 후라이드 상차림', orders);
    for (const [u, face] of [[25.6 - .78, 'E'], [28.2 + .78, 'W'], [36.2 - .78, 'E'], [38.8 + .78, 'W'], [41.4 - .78, 'E'], [44 - .78, 'E']]) person(u, G, -2.05, face, { sit: true });
    // gas patio heater and a stack of spare chairs by the door
    cyl(31, G, -2.6, .22, .08, 0x55595a, { seg: 12, solid: true }); cyl(31, G + .08, -2.6, .1, .7, 0xb9bdbb); cyl(31, G + .78, -2.6, .03, 1.1, 0xb9bdbb, { seg: 6 }); cyl(31, G + 1.88, -2.6, .12, .22, 0x2e3133); cyl(31, G + 2.1, -2.6, .38, .04, 0xc9cdd0, { seg: 14 });
    for (let k = 0; k < 4; k++) f.plastic(24.5, G + k * .12, -.75, 'N');
    for (let k = 0; k < 3; k++) B(43.6, G + k * .3, -.6, .44, .28, .34, [0xc8a233, 0x244c41][k % 2]);
    f.fridge(34.7, G, -.5, 'N');
  });
  detail('한신치킨 야장 동측 천막', '1F', W, -1, W + 4, 16, G, G + 3.2, () => {
    const f = fittings(F), orders = [];
    for (const v of [1.7, 4.4, 7.1, 11.2, 14.4]) {
      f.roundTable(W + 2.15, G, v, .46, 0x5d605c, .76); f.plastic(W + 2.15, G, v - .78, 'S'); f.plastic(W + 2.15, G, v + .78, 'N');
      if (v < 8 && v !== 4.4) { const [x, z] = P(W + 2.15, v); orders.push([x, G + .765, z, F.R]); } else f.setting(W + 2.15, G, v, 2, .76);
    }
    placeArchitecture(K, chickenService, '한신치킨 동측 야장 상차림', orders);
    for (const [v, face] of [[1.7 - .78, 'S'], [4.4 + .78, 'N'], [7.1 - .78, 'S'], [11.2 + .78, 'N']]) person(W + 2.15, G, v, face, { sit: true });
    cyl(W + .7, G, 9.8, .22, .08, 0x55595a, { seg: 12, solid: true }); cyl(W + .7, G + .08, 9.8, .1, .7, 0xb9bdbb); cyl(W + .7, G + .78, 9.8, .03, 1.1, 0xb9bdbb, { seg: 6 }); cyl(W + .7, G + 1.88, 9.8, .12, .22, 0x2e3133); cyl(W + .7, G + 2.1, 9.8, .38, .04, 0xc9cdd0, { seg: 14 });
    // waiting line on the outer walk, as in the queue photograph
    for (const [u, v] of [[W + 4.3, 16.9], [W + 4.2, 17.9], [W + 4.4, 18.7]]) person(u, G, v, 'N', { shirt: 0xbcb9aa });
  });
  detail('감미옥 야장', '1F', W, 23.5, W + 4, 35, G, G + 3.2, () => {
    const f = fittings(F);
    for (const v of [25.0, 26.95, 28.9, 30.85, 32.8]) { f.grillTable(W + 2.1, G, v); f.chair(W + 2.1 - .8, G, v, 'E', 0xbf3531, { leg: 0x7d2320 }); f.chair(W + 2.1 + .8, G, v, 'W', 0xbf3531, { leg: 0x7d2320 }); f.setting(W + 2.1, G, v, 2); }
    for (const [v, s] of [[25, -1], [28.9, 1], [30.85, -1]]) person(W + 2.1 + s * .8, G, v, s < 0 ? 'E' : 'W', { sit: true });
    // tall menu board at the frame, documented in two photographs
    B(W + 3.05, G, 24.15, .5, 1.75, .05, 0xefe8bf); sign(['순대국', '육칼국수', '만두찜'], W + 3.05, G + .95, 24.12, .46, 1.5, 'N', null, '#303d2b', { offset: .004, bold: true });
    for (let k = 0; k < 3; k++) cyl(W + .6 + (k % 2) * .5, G, 33.9 + Math.floor(k / 2) * .5, .2, .56, 0xb9bdbb, { seg: 12, solid: true });
  });
}
