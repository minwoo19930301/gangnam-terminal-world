// 반원상가 ground works: road front, plinth terrace, steps and ramps, the raised
// walk round the tent terraces, the park-side path and the south service yard.
// Kept from the evidence rounds: kerb line, hedge break, stair and ramp places,
// deck levels, the red school-zone lane. The south yard, the basement portal
// and the park path are estimates (research notes say so).
import { W, D, G, steel } from './banwon-frame.js';

export function ground(F) {
  const { K, P, rect, poly, B, Bs, wall, slab, hp, Q, sign, cyl, rod, rail, dir } = F;
  const granite = { tex: 'bw-granite', color: 0xc9c6bd }, darkGranite = { tex: 'bw-granite', color: 0x8d8a84 }, retain = { tex: 'bw-granite', color: 0xd9d6cd };
  const stepOpt = { steps: true, rails: false, mat: granite, nosing: 0x55585a, sideMat: 0x9a978f };
  K.texture('bw-tactile', 64, 64, (g, w, h) => { g.fillStyle = '#d2ad35'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6c658'; for (let i = 0; i < 4; i++) g.fillRect(6 + i * 16, 3, 7, h - 6); g.fillStyle = 'rgba(90,70,10,.35)'; g.fillRect(0, 0, w, 1.5); }, [.3, .3]);
  K.texture('bw-dots', 64, 64, (g, w, h) => { g.fillStyle = '#d2ad35'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9cb62'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(8 + i * 16, 8 + j * 16, 4.5, 0, 7); g.fill(); } }, [.3, .3]);

  // ---- 신반포로23길: local repaint of the lane in front (city keeps the road) --
  const A = [-145.36, -365.39], Z = [-169.16, -427.87], L = Math.hypot(Z[0] - A[0], Z[1] - A[1]);
  const ux = (Z[0] - A[0]) / L, uz = (Z[1] - A[1]) / L, rp = (t, o) => [A[0] + ux * t - uz * o, A[1] + uz * t + ux * o];
  const centre = [[2, 0], [5, -2], [61, -2], [64, 0]];
  for (let i = 0; i < centre.length - 1; i++) {
    const [a, oa] = centre[i], [b, ob] = centre[i + 1];
    K.hpoly('bw-road', [rp(a, oa - .28), rp(b, ob - .28), rp(b, .28), rp(a, .28)], .046, true);
    for (const d of [-.15, .15]) K.hpoly(0xf2c329, [rp(a, oa + d - .075), rp(b, ob + d - .075), rp(b, ob + d + .075), rp(a, oa + d + .075)], .049, true);
  }
  K.hpoly('bw-red-road', [rp(8, -2.28), rp(60, -2.28), rp(60, -6.9), rp(8, -6.9)], .045, true);
  const roadT = p => (p[0] - A[0]) * ux + (p[1] - A[1]) * uz, k0 = P(-9.69, -2), k1 = P(-9.69, 45);
  K.hpoly('bw-road', [rp(roadT(k0), .28), rp(roadT(k1), .28), k1, k0], .036, true);
  hp(0xe1ba35, -10.08, -2, -9.96, 40, .048);
  // far kerb: paving, bollards, planting bed edge (plants in banwon-planting.js)
  K.hpoly('bw-slabs', [rp(5, -7.15), rp(61, -7.15), rp(61, -9.6), rp(5, -9.6)], .055, true);
  K.wall(...rp(5, -7.02), ...rp(61, -7.02), 0, .16, { mat: 'bw-kerb', thick: .2, solid: false });
  for (const [a, b] of [[5, 18], [20.5, 45], [48, 61]]) {
    K.hpoly('bw-soil', [rp(a, -9.6), rp(b, -9.6), rp(b, -15.4), rp(a, -15.4)], .06, true);
    for (const [p, q] of [[rp(a, -9.7), rp(b, -9.7)], [rp(a, -9.7), rp(a, -15.4)], [rp(b, -9.7), rp(b, -15.4)]]) K.wall(...p, ...q, .0, .26, { mat: 'bw-kerb', thick: .16, solid: false });
    for (let t = a; t < b; t += 3) { const [x, z] = rp(t, -7.45); K.cyl({ x, y: .055, z, r: .055, h: .85, seg: 8, mat: 0x1c2325, solid: false }); K.cyl({ x, y: .7, z, r: .058, h: .06, seg: 8, mat: 0xd8d8d0, solid: false }); }
  }
  const [lx, lz] = rp(32, -7.85), [hx, hz] = rp(32, -6.2);
  K.cyl({ x: lx, y: 0, z: lz, r: .085, h: 1.2, seg: 10, mat: 0x4a4d50, solid: false }); K.cyl({ x: lx, y: 1.2, z: lz, r: .06, h: 6.3, seg: 10, mat: 0x4a4d50, solid: false });
  K.wall(lx, lz, hx, hz, 7.36, 7.44, { mat: 0x4a4d50, thick: .07, solid: false });
  K.box({ x: hx, y: 7.26, z: hz, w: .3, h: .12, d: .75, rotY: F.R, mat: 0x343a3d, solid: false }); K.box({ x: hx, y: 7.24, z: hz, w: .2, h: .02, d: .55, rotY: F.R, mat: 'emit', solid: false });
  K.streetLight?.(hx, 7.2, hz, 1);

  // ---- road-side pavement ------------------------------------------------
  Bs(-9.56, 0, 19, .22, .17, 42.6, 'bw-kerb');                                   // granite kerb, lowered at the car park drive
  Bs(-9.56, 0, 42.4, .22, .05, 4.2, 'bw-kerb');
  slab(-9.45, -2, -3.1, 44.6, .1, { mat: 'bw-paving', thick: .1, under: false });
  hp('bw-tactile', -7.14, -2, -6.84, 40.2, .108);
  for (const [a, b] of [[-.8, 14.8], [21.7, 40]]) {                               // hedge bed behind the kerb, open in front of the steps
    hp('bw-soil', -9.4, a, -8.4, b, .112);
    for (const u of [-9.42, -8.38]) B(u, .1, (a + b) / 2, .07, .05, b - a, 0xb7b5ae);
    for (const v of [a, b]) B(-8.9, .1, v, 1.1, .05, .07, 0xb7b5ae);
  }
  hp({ tex: 'bw-concrete', color: 0xcfcdc6 }, -9.45, 40.3, -3.1, 44.5, .108);    // car park crossover
  // plinth wall with coping, long planter at its foot (planter estimated)
  for (const [a, b] of [[-3.5, 17.3], [22.3, D]]) { wall(-3.1, a, -3.1, b, 0, G, { mat: retain, thick: .3 }); B(-3.14, G - .06, (a + b) / 2, .42, .07, b - a, 0xc9c6bd); }
  slab(-3.1, -3.5, .0, D, G, { mat: 'bw-slabs', thick: .2, under: false });
  Bs(-4.25, .1, 8.6, 2.0, .42, 15.6, darkGranite, { top: 'bw-soil' });
  for (const u of [-5.2, -3.3]) B(u, .52, 8.6, .16, .06, 15.7, granite); for (const v of [.85, 16.35]) B(-4.25, .52, v, 2.06, .06, .16, granite);
  // main steps, 5 m wide on the tower axis, with warning blocks top and bottom
  K.ramp(...P(-6.7, 19.8), ...P(-3.1, 19.8), { ya: .1, yb: G, w: 5, ...stepOpt });
  hp('bw-dots', -7.1, 17.4, -6.8, 22.2, .109); hp('bw-dots', -2.9, 17.4, -2.6, 22.2, G + .008);
  for (const v of [17.28, 22.32]) { rail(-6.7, v, -3.1, v, .1, G, { h: .9, step: 1.2 }); rod([-6.7, 1, v], [-7.0, 1, v], .026, steel); rod([-7.0, 1, v], [-7.0, .1, v], .022, steel); }
  for (const v of [18.95, 20.65]) { rail(-6.7, v, -3.1, v, .1, G, { h: .9, step: 3.6, bars: [], solid: false }); }
  // wheelchair ramp from the south, 1:13, landing beside the steps
  const rampMat = { tex: 'bw-concrete', color: 0x9b9c9a };
  K.ramp(...P(-4.35, 38), ...P(-4.35, 24), { ya: .1, yb: G, w: 2, rails: false, mat: rampMat });
  slab(-5.35, 22.4, -3.1, 24, G, { mat: rampMat, thick: .2, under: false });
  Bs(-4.22, .1, 23.2, 2.26, G - .3, 1.6, retain);
  Q(retain, [[-5.36, .1, 38], [-5.36, .1, 24], [-5.36, G, 24], [-5.36, .1, 38]], [-1, 0, 0]);
  Q(0xd2ad35, [[-5.3, .105, 38], [-5.3, G + .005, 24], [-5.2, G + .005, 24], [-5.2, .105, 38]], [0, 1, 0]);
  Q(0xd2ad35, [[-3.5, .105, 38], [-3.5, G + .005, 24], [-3.4, G + .005, 24], [-3.4, .105, 38]], [0, 1, 0]);
  rail(-5.33, 38, -5.33, 24, .1, G, { h: .95, bars: [.25, .65] }); rail(-5.33, 24, -5.33, 22.42, G, G, { h: .95 }); rail(-5.33, 22.42, -3.2, 22.42, G, G, { h: .95 });
  rod([-3.42, 1.0, 38], [-3.42, G + .9, 24.3], .026, steel); for (const t of [0, .33, .66, 1]) rod([-3.42, .1 + (G - .1) * t, 38 - 13.7 * t], [-3.42, 1.0 + (G - .1) * t, 38 - 13.7 * t], .02, steel);
  sign('♿', -5.36, .75, 37.2, .34, .34, 'W', '#1f5fae', '#ffffff');
  // terrace guard rails
  rail(-3.0, -3.42, -3.0, 17.25, G, G); rail(-3.0, 24.05, -3.0, D - .05, G, G); rail(-3.0, D - .05, -.4, D - .05, G, G);

  // ---- north and east: raised walk at shop level round the tents ---------
  slab(0, -3.5, W + 5.2, 0, G, { mat: 'bw-paving', thick: .18, under: false });
  slab(W, 0, W + 5.2, 35, G, { mat: 'bw-paving', thick: .18, under: false });
  slab(19.7, -6.2, 24, -3.5, G, { mat: 'bw-paving', thick: .18, under: false });
  slab(24, -7.4, W + 5.2, -3.5, G, { mat: 'bw-paving', thick: .18, under: false });
  const edge = (a, b, c, d, railed = true) => { wall(a, b, c, d, 0, G, { mat: retain, thick: .24 }); if (railed) rail(a + Math.sign(c - a) * .0, b, c, d, G, G); };
  edge(-3.1, -3.5, 19.7, -3.5, false); rail(-3.0, -3.42, 19.7, -3.42, G, G);
  edge(19.7, -6.2, 24, -6.2); edge(24, -7.4, 24, -6.2); edge(24, -7.4, 28.8, -7.4); edge(31.2, -7.4, W + 5.2, -7.4);
  edge(W + 5.2, -7.4, W + 5.2, 18.8); edge(W + 5.2, 21.2, W + 5.2, 35); edge(W + 3.1, 35, W + 5.2, 35); edge(W, 35, W + .7, 35, false);
  wall(19.7, -4.05, 19.7, -3.5, 0, G, { mat: retain, thick: .24 });
  // north ramp from the park corner, steps to the park, steps and ramp on the east
  K.ramp(...P(5, -5.1), ...P(20.2, -5.1), { ya: 0, yb: G, w: 2.1, rails: false, mat: rampMat });
  Q(retain, [[5, 0, -6.16], [20.2, 0, -6.16], [20.2, G, -6.16], [5, 0, -6.16]], [0, 0, -1]);
  rail(5, -6.13, 19.7, -6.13, 0, G * 14.7 / 15.2, { h: .95, bars: [.25, .65] }); rail(5, -4.07, 19.7, -4.07, 0, G * 14.7 / 15.2, { h: .95, bars: [.25, .65] });
  K.ramp(...P(30, -7.4), ...P(30, -9.9), { ya: G, yb: 0, w: 2.4, ...stepOpt });
  for (const u of [28.78, 31.22]) rail(u, -7.4, u, -9.9, G, 0, { h: .9, step: 1.25 });
  K.ramp(...P(W + 5.2, 20), ...P(W + 8.0, 20), { ya: G, yb: 0, w: 2.4, ...stepOpt });
  for (const v of [18.78, 21.22]) rail(W + 5.2, v, W + 8.0, v, G, 0, { h: .9, step: 1.4 });
  K.ramp(...P(W + 1.9, 50), ...P(W + 1.9, 35), { ya: 0, yb: G, w: 2.4, rails: false, mat: rampMat });
  for (const u of [W + .68, W + 3.12]) { Q(retain, [[u, 0, 50], [u, 0, 35], [u, G, 35], [u, 0, 50]], [u < W + 1 ? -1 : 1, 0, 0]); rail(u, 50, u, 35, 0, G, { h: .95, bars: [.25, .65] }); }
  // park-side path at grade with benches, lamps and the park name post
  const path = poly([[-5, -6.3], [24.1, -6.3], [24.1, -7.55], [W + 5.35, -7.55], [W + 5.35, 37.5], [W + 10.5, 37.5], [W + 10.5, -12], [21, -12], [21, -8.9], [-5, -8.9]]);
  K.hpoly('bw-slabs', path, .03, true);
  const bench = (u, v, face) => {
    const t = face === 'N' || face === 'S' ? 0 : Math.PI / 2, o = { turn: t };
    for (let k = 0; k < 4; k++) Bs(u, .42, v, 1.8, .04, .42, { tex: 'bw-wood', color: 0xb98b5a }, { ...o, d: .095, ...shift(u, v, t, (k - 1.5) * .11) });
    for (let k = 0; k < 2; k++) B(u, .58 + k * .16, v, 1.8, .12, .03, { tex: 'bw-wood', color: 0xb98b5a }, { ...o, ...shift(u, v, t, (face === 'N' || face === 'W' ? 1 : -1) * .24) });
    for (const s of [-.75, .75]) B(u, .03, v, .06, .78, .5, 0x3c4245, { ...o, ...shiftU(u, v, t, s) });
  };
  // offsets expressed in the bench's own frame (across = depth, along = length)
  function shift(u, v, t, across) { const [x, z] = P(u + Math.sin(t) * across, v + Math.cos(t) * across); return { x, z }; }
  function shiftU(u, v, t, along) { const [x, z] = P(u + Math.cos(t) * along, v - Math.sin(t) * along); return { x, z }; }
  const lamp = (u, v) => { cyl(u, 0, v, .07, .9, 0x3d4447); cyl(u, .9, v, .05, 3, 0x3d4447); cyl(u, 3.9, v, .2, .06, 0x3d4447, { seg: 12 }); cyl(u, 3.72, v, .14, .18, 'emit', { seg: 12 }); const [x, z] = P(u, v); K.streetLight?.(x, 3.7, z, .5); };
  bench(9, -8.4, 'N'); bench(15, -8.4, 'N'); bench(36, -11.3, 'S'); bench(W + 9.8, 9, 'W'); bench(W + 9.8, 28, 'W');
  lamp(18, -8.6); lamp(W + 9.6, -9.8); lamp(W + 9.9, 18);
  for (const u of [3.6, 6.8]) cyl(u, 0, -9.5, .06, 1.45, 0x5a4634, { seg: 8 });
  B(5.2, .95, -9.5, 3.5, .7, .09, 0x466950); sign('반원어린이공원', 5.2, 1.3, -9.5, 3.3, .58, 'S', null, '#f6eee0', { twoSided: true, offset: .05, bold: true });

  // ---- south service yard (layout estimated) -----------------------------
  hp('bw-yard', 4.4, D + .05, W + .6, D + 8.2, .02);
  hp('bw-yard', -3.1, 44.6, 4.4, D + 8.2, .02);
  for (let k = 0; k <= 8; k++) hp(0xe9e9e4, 6 + k * 2.5 - .06, D + 3.6, 6 + k * 2.5 + .06, D + 8.1, .026);
  for (let k = 0; k < 8; k++) B(7.25 + k * 2.5, .02, D + 7.75, 1.7, .12, .16, 0xd8c24a);
  B(18.5, .02, D + 8.28, 30, .16, .16, 'bw-kerb');
  for (const [u, col] of [[9.75, 0xdadbd6], [22.25, 0x2b3038]]) { const [x, z] = P(u, D + 5.7); K.vehicle({ x, y: 0, z, rotY: F.R + Math.PI, kind: 'car', color: col }); }
  // basement car park portal with its shutter down: existence is "likely", this form is a guess
  const pc = { tex: 'bw-concrete', color: 0xc9c7c0 };
  wall(-3.0, 40.3, 4.3, 40.3, 0, 2.95, { mat: pc, thick: .26 }); wall(-3.0, 44.5, 4.3, 44.5, 0, 2.95, { mat: pc, thick: .26 }); wall(4.3, 40.3, 4.3, 44.5, 0, 2.95, { mat: pc, thick: .26 });
  slab(-3.25, 40.17, 4.43, 44.63, 2.95, { mat: pc, thick: .22, under: 0xb4b2ab, walk: false });
  wall(-2.9, 40.43, -2.9, 44.37, .1, 2.35, { mat: 'bw-shutter', thick: .08 }); wall(-3.0, 40.43, -3.0, 44.37, 2.35, 2.75, { mat: pc, thick: .26 });
  B(-3.16, 2.25, 42.4, .06, .12, 3.9, 0xd8b52c); for (let k = 0; k < 9; k++) B(-3.165, 2.25, 40.7 + k * .44, .062, .12, .2, 0x1c1e20);
  sign('지하주차장', -3.14, 2.55, 42.4, 2.6, .3, 'W', '#405452', '#eeeade'); sign('높이제한 2.1m', -3.2, 2.31, 42.4, .9, .1, 'W', null, '#16181a');
  for (const v of [40.3, 44.5]) for (let k = 0; k < 4; k++) B(-3.14, .1 + k * .3, v, .05, .15, .3, k % 2 ? 0x1c1e20 : 0xd8b52c);
  for (const v of [39.9, 44.95]) { cyl(-8.6, .1, v, .07, .85, 0xd8b52c, { solid: true }); cyl(-8.6, .6, v, .073, .12, 0x1c1e20); }
  cyl(-3.6, .1, 45.2, .035, 2.3, 0xd86a2c); cyl(-3.6, 2.2, 45.2, .28, .04, 0xd86a2c, { seg: 14 }); cyl(-3.6, 2.245, 45.2, .24, .01, 0xc9d3d8, { seg: 14 });
  // bins, kegs and crates by the kitchen doors
  for (const [u, col] of [[36.2, 0x2f6b4a], [37.1, 0x3f5f8f], [38, 0x7a7d7c]]) { Bs(u, .02, D + .75, .6, .95, .7, col); B(u, .97, D + .75, .64, .06, .74, col); }
  for (const [u, v] of [[30.4, D + .5], [30.95, D + .5], [30.65, D + 1.0]]) { cyl(u, .02, v, .2, .58, steel, { seg: 12, solid: true }); cyl(u, .6, v, .17, .03, 0x7f8587, { seg: 12 }); }
  for (let k = 0; k < 4; k++) B(31.9, .02 + k * .32, D + .55, .44, .3, .34, [0xc8a233, 0x2e5c9a][k % 2]);

  // speed-hump warning sign beside the steps, as in the street view
  cyl(-8.3, .1, 23.0, .035, 2.2, steel);
  const tri = (r, y, mat, off) => { const s = 23.0, u = -8.34 - off; Q(mat, [[u, y - r * .55, s - r], [u, y - r * .55, s + r], [u, y + r, s], [u, y - r * .55, s - r]], [-1, 0, 0]); };
  tri(.55, 2.1, 0xb83428, 0); tri(.42, 2.1, 0xf2ca48, .012); sign('과속방지턱', -8.37, 2.0, 23.0, .56, .14, 'W', null, '#222222');
  const [cx, cz] = rp(22, -5.5); K.vehicle({ x: cx, y: 0, z: cz, rotY: Math.atan2(-ux, -uz), kind: 'car', color: 0x111214 });
  return { rp };
}
