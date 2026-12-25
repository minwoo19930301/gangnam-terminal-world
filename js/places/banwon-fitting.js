// Furniture and fittings shared by the 반원상가 rooms. Everything takes local
// u, floor y, v and a facing ('N','E','S','W' or an angle): the side a seated
// person or a customer in front of it looks toward / stands on.
import { steel } from './banwon-frame.js';

export function fittings(F) {
  const { K, B, Bs, Q2, cyl, sign, rod, dir, R } = F;
  const rnd = K.rand(9105);
  const ang = f => (typeof f === 'number' ? f : dir[f]) - R;        // 0 = facing +v
  // point right/forward of (u,v) for something facing phi
  const at = (u, v, phi, right, fwd) => [u + right * Math.cos(phi) + fwd * Math.sin(phi), v - right * Math.sin(phi) + fwd * Math.cos(phi)];
  // box in the furniture's own frame: r = to its right, f = toward its front
  const part = (solid, u, y, v, phi, r, f, w, h, d, mat, o = {}) => { const [a, b] = at(u, v, phi, r, f); (solid ? Bs : B)(a, y, b, w, h, d, mat, { turn: phi, ...o }); };
  const pc = (u, y, v, phi, r, f, rad, h, mat, o = {}) => { const [a, b] = at(u, v, phi, r, f); cyl(a, y, b, rad, h, mat, o); };

  function chair(u, y, v, face, col = 0x383a34, o = {}) {
    const p = ang(face), leg = o.leg ?? 0x2b2e2f;
    part(false, u, y + .43, v, p, 0, 0, .42, .045, .42, col);
    for (const r of [-.18, .18]) for (const f of [-.18, .18]) part(false, u, y, v, p, r, f, .03, .43, .03, leg);
    part(false, u, y + .62, v, p, 0, -.2, .42, .3, .035, col);
    for (const r of [-.19, .19]) part(false, u, y + .43, v, p, r, -.2, .03, .2, .03, leg);
  }
  // moulded plastic terrace chair: splayed legs, slotted back, arms
  function plastic(u, y, v, face, col = 0x255db4) {
    const p = ang(face);
    part(false, u, y + .41, v, p, 0, .01, .46, .04, .44, col);
    for (const r of [-.21, .21]) for (const f of [-.2, .2]) { const [a, b] = at(u, v, p, r, f), [c, d] = at(u, v, p, r * 1.18, f * 1.2); rod([c, y, d], [a, y + .42, b], .02, col, 4); }
    for (const yy of [.5, .64, .76]) part(false, u, y + yy, v, p, 0, -.22, .44, .08, .03, col);
    for (const r of [-.22, .22]) { part(false, u, y + .45, v, p, r, -.22, .035, .39, .035, col); part(false, u, y + .62, v, p, r * 1.05, -.02, .035, .03, .42, col); part(false, u, y + .43, v, p, r * 1.05, .17, .035, .2, .035, col); }
  }
  function stool(u, y, v, col = 0x2f3336, h = .46) { cyl(u, y + h - .04, v, .17, .04, col, { seg: 12 }); cyl(u, y, v, .022, h - .04, 0x8d9395, { seg: 6 }); cyl(u, y, v, .15, .015, 0x8d9395, { seg: 12 }); }
  function roundTable(u, y, v, r = .5, top = 0x595b57, h = .74) {
    cyl(u, y + h - .035, v, r, .035, top, { seg: 20, solid: true }); cyl(u, y + h - .05, v, r - .03, .015, 0x3d4042, { seg: 20 });
    cyl(u, y + .02, v, .04, h - .06, 0x4a514e, { seg: 8 }); B(u, y, v, r * 1.3, .03, .07, 0x4a514e); B(u, y, v, .07, .03, r * 1.3, 0x4a514e);
  }
  function table(u, y, v, w, d, face = 'S', top = { tex: 'bw-wood', color: 0xb58955 }, o = {}) {
    const p = ang(face), h = o.h ?? .74, leg = o.leg ?? 0x343c3a;
    part(true, u, y + h - .04, v, p, 0, 0, w, .04, d, top);
    for (const r of [-w / 2 + .06, w / 2 - .06]) for (const f of [-d / 2 + .06, d / 2 - .06]) part(false, u, y, v, p, r, f, .04, h - .04, .04, leg);
    part(false, u, y + h - .1, v, p, 0, 0, w - .14, .06, d - .14, leg);
  }
  // 감미옥 charcoal table: steel top, sunken fire pot with a mesh, telescopic extract pipe
  function grillTable(u, y, v, hoodTop) {
    roundTable(u, y, v, .52, { color: 0xb9bdbb, gloss: .5 });
    cyl(u, y + .742, v, .17, .012, 0x1f2122, { seg: 16 }); cyl(u, y + .745, v, .145, .012, 0x9a3f25, { seg: 12 }); cyl(u, y + .742, v, .2, .008, 0x6d7375, { seg: 16 });
    for (let i = -3; i <= 3; i++) { const t = i * .042, l = 2 * Math.sqrt(.155 * .155 - t * t); B(u + t, y + .758, v, .006, .005, l, 0x2a2c2d); B(u, y + .76, v + t, l, .005, .006, 0x2a2c2d); }
    if (hoodTop) { cyl(u, y + 1.5, v, .19, .1, { color: 0xb9bdbb, gloss: .5 }, { seg: 12 }); cyl(u, y + 1.6, v, .12, .12, { color: 0xb9bdbb, gloss: .5 }); cyl(u, y + 1.72, v, .065, hoodTop - y - 1.72, 0xa8adad); for (let yy = y + 1.9; yy < hoodTop; yy += .22) cyl(u, yy, v, .072, .025, 0x80878a); }
  }
  // table setting without the baked chicken set: plates, glasses, a green bottle
  function setting(u, y, v, n = 2, h = .74) {
    for (let k = 0; k < n; k++) { const a = k * 6.283 / n + .6, c = Math.cos(a) * .24, s = Math.sin(a) * .24; cyl(u + c, y + h, v + s, .085, .012, 0xf2efe6, { seg: 10 }); cyl(u + c * 1.5, y + h, v + s * .5, .03, .1, { tex: 'glass', color: 0xdda64c }, { seg: 8 }); }
    cyl(u + .05, y + h, v - .02, .032, .2, 0x3b7759, { seg: 8 }); cyl(u + .05, y + h + .2, v - .02, .013, .07, 0x3b7759, { seg: 6 });
  }
  function counter(u, y, v, w, d, face = 'S', body = { tex: 'bw-wood', color: 0x997955 }, top = 0xd8d8cc, h = .95) {
    const p = ang(face); part(true, u, y, v, p, 0, 0, w, h - .04, d, body); part(false, u, y + h - .04, v, p, 0, .02, w + .06, .04, d + .08, top); part(false, u, y, v, p, 0, d / 2 + .005, w, .1, .012, 0x2d3032);
  }
  function fridge(u, y, v, face = 'S', label = '음료 · 맥주') {
    const p = ang(face);
    part(true, u, y, v, p, 0, 0, .7, 1.95, .62, 0xcbd3d0); part(false, u, y + .22, v, p, 0, .312, .6, 1.45, .012, 0x1e2a31); part(false, u, y + .22, v, p, 0, .322, .58, 1.45, .012, { tex: 'glass', color: 0x77bad8 });
    for (let r = 0; r < 4; r++) { part(false, u, y + .3 + r * .35, v, p, 0, .1, .58, .015, .4, 0xc7cdcd); for (let n = 0; n < 6; n++) { const [a, b] = at(u, v, p, -.24 + n * .096, .2); cyl(a, y + .315 + r * .35, b, .034, .2, [0x447956, 0xd6bd5b, 0x9cc7d0, 0x8a4b2b][(n + r) % 4], { seg: 6 }); } }
    part(false, u, y + 1.72, v, p, 0, .322, .64, .2, .014, { tex: 'emit', color: 0x9ad4ff }); const [a, b] = at(u, v, p, 0, .335); sign(label, a, y + 1.82, b, .56, .12, R + p, null, '#134065');
    part(false, u, y + .9, v, p, .27, .34, .025, .5, .03, steel);
  }
  // gondola or wall shelving with rows of packaged goods
  function shelf(u, y, v, w, h, d, face = 'S', o = {}) {
    const p = ang(face), rows = o.rows ?? 4, pal = o.pal ?? [0xe4d8ba, 0x9fc4ba, 0xd7afa5, 0xadc5dc, 0xe7c96b, 0xb9d49b], body = o.body ?? 0xd9d6cb;
    part(true, u, y, v, p, 0, -d / 2 + .02, w, h, .04, body); part(false, u, y, v, p, 0, 0, w, .1, d, body);
    for (const s of [-1, 1]) part(false, u, y, v, p, s * (w / 2 - .015), 0, .03, h, d, body);
    for (let r = 0; r < rows; r++) {
      const yy = y + .1 + (h - .2) * r / rows, gap = (h - .2) / rows; part(false, u, yy + gap - .03, v, p, 0, 0, w - .04, .025, d, body);
      const n = Math.max(2, Math.round(w / .34));
      for (let k = 0; k < n; k++) { const ww = (w - .1) / n; part(false, u, yy, v, p, -w / 2 + .05 + ww * (k + .5), .02, ww * (.72 + rnd() * .2), gap * (.45 + rnd() * .35), d * .7, pal[Math.floor(rnd() * pal.length)]); }
    }
  }
  function desk(u, y, v, w, d, face = 'S', top = { tex: 'bw-wood', color: 0xc5ab7a }, panel = 0xa5aca3) {
    const p = ang(face); part(true, u, y + .7, v, p, 0, 0, w, .035, d, top); for (const s of [-1, 1]) part(false, u, y, v, p, s * (w / 2 - .02), 0, .03, .7, d - .06, panel); part(false, u, y + .3, v, p, 0, -d / 2 + .04, w - .06, .38, .02, panel);
  }
  function monitor(u, y, v, face = 'S', w = .52) { const p = ang(face); part(false, u, y, v, p, 0, 0, .2, .012, .14, 0x25292b); part(false, u, y, v, p, 0, -.02, .03, .12, .03, 0x25292b); part(false, u, y + .1, v, p, 0, 0, w, .31, .025, 0x16191c); part(false, u, y + .115, v, p, 0, .014, w - .03, .28, .004, { tex: 'emit', color: 0x9fc7de }); }
  function sofa(u, y, v, w, face = 'S', col = 0x6f7f86) {
    const p = ang(face); part(true, u, y + .1, v, p, 0, 0, w, .32, .62, col); part(false, u, y + .42, v, p, 0, -.24, w, .38, .16, col);
    for (const s of [-1, 1]) part(false, u, y + .1, v, p, s * (w / 2 - .06), 0, .12, .46, .64, col); for (const s of [-1, 1]) for (const f of [-.25, .25]) part(false, u, y, v, p, s * (w / 2 - .08), f, .05, .1, .05, 0x2b2e2f);
  }
  function tv(u, y, v, face, w = 1.2, text = '방송 중', bg = '#315c75') { const p = ang(face), h = w * .57; part(false, u, y, v, p, 0, 0, w + .06, h + .06, .05, 0x15191c); const [a, b] = at(u, v, p, 0, .03); sign(text, a, y + h / 2 + .03, b, w, h, R + p, bg, '#e5eaf0', { offset: .004 }); }
  function pendant(u, top, v, drop, col = 0x2c2f31, r = .17, lamp = 0xffe2b0) { cyl(u, top - drop, v, .006, drop, 0x1c1e1f, { seg: 4 }); cyl(u, top - drop - .16, v, r, .16, col, { seg: 12 }); cyl(u, top - drop - .17, v, r * .7, .02, { tex: 'emit', color: lamp }, { seg: 10 }); }
  // recessed panel, surface batten, track with spots
  const panel = (u, y, v, w = .6, d = .6) => { B(u, y - .022, v, w, .02, d, 'emit'); B(u, y - .014, v, w + .06, .014, d + .06, 0xb9bcb8); };
  const batten = (u, y, v, len, alongU = true) => { alongU ? B(u, y - .07, v, len, .05, .09, 0xe9e9e4) : B(u, y - .07, v, .09, .05, len, 0xe9e9e4); alongU ? B(u, y - .1, v, len - .06, .03, .035, 'emit') : B(u, y - .1, v, .035, .03, len - .06, 'emit'); };
  function track(u0, v0, u1, v1, y, n = 4, lamp = 0xfff0cf) { rod([u0, y - .03, v0], [u1, y - .03, v1], .018, 0x1b1d1e, 4); for (let k = 0; k < n; k++) { const t = (k + .5) / n, u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * t; cyl(u, y - .2, v, .045, .15, 0x1b1d1e, { seg: 8 }); cyl(u, y - .21, v, .036, .012, { tex: 'emit', color: lamp }, { seg: 8 }); } }
  // door lining for an opening in a partition running along u ('u') or v ('v')
  function lining(u, y, v, axis, w, h = 2.3, col = 0x8f8778) {
    for (const s of [-1, 1]) axis === 'u' ? B(u + s * (w / 2 + .03), y, v, .06, h + .06, .2, col) : B(u, y, v + s * (w / 2 + .03), .2, h + .06, .06, col);
    axis === 'u' ? B(u, y + h, v, w + .12, .06, .2, col) : B(u, y + h, v, .2, .06, w + .12, col);
  }
  // door leaf standing open at 90 degrees from the hinge side of an opening
  function leaf(u, y, v, axis, w, swing, col = 0xb9a078, h = 2.25) {
    const s = Math.sign(swing);
    if (axis === 'u') { B(u - w / 2 + .02, y + .02, v + s * w / 2, .04, h, w, col); B(u - w / 2 + .05, y + 1, v + s * (w - .12), .04, .03, .12, steel); }
    else { B(u + s * w / 2, y + .02, v - w / 2 + .02, w, h, .04, col); B(u + s * (w - .12), y + 1, v - w / 2 + .05, .12, .03, .04, steel); }
  }
  // foliage plant in a pot: stems with paired blades
  function plant(u, y, v, h = 1.1, col = 0x3f6a3a) {
    cyl(u, y, v, .17, .32, 0xd9d4c8, { seg: 10, solid: true });
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4, l = h * (.3 + rnd() * .3), top = [u + Math.cos(a) * l * .5, y + .32 + h * (.35 + rnd() * .65), v + Math.sin(a) * l * .5];
      rod([u, y + .3, v], top, .007, 0x4c6a3a, 4);
      const co = Math.cos(a), si = Math.sin(a), wd = .07;
      Q2([col, 0x4f7c40, 0x356238][k % 3], [top, [top[0] + co * .1 - si * wd, top[1] + .02, top[2] + si * .1 + co * wd], [top[0] + co * .26, top[1] - .07, top[2] + si * .26], [top[0] + co * .1 + si * wd, top[1] + .02, top[2] + si * .1 - co * wd]], [0, 1, 0]);
    }
  }
  // corridor wall dressing between doors: dark skirting, tiled dado, cap rail
  const skirting = (a, b, c, d, y, col = 0x6d6a62) => {
    const alongU = Math.abs(c - a) > Math.abs(d - b), len = alongU ? Math.abs(c - a) : Math.abs(d - b), mu = (a + c) / 2, mv = (b + d) / 2;
    const strip = (yy, h, t, mat) => B(mu, yy, mv, alongU ? len : t, h, alongU ? t : len, mat);
    strip(y, .1, .024, col); strip(y + .1, .95, .012, { tex: 'tile', color: 0xc9d0c8, scale: [.3, .3] }); strip(y + 1.05, .05, .03, 0x8f8778);
  };
  return { at, ang, part, pc, chair, plastic, stool, roundTable, table, grillTable, setting, counter, fridge, shelf, desk, monitor, sofa, tv, pendant, panel, batten, track, lining, leaf, plant, skirting, rnd };
}

// Shared toilets beside the stair on each floor: 남 on the west, 여 on the east.
// Their existence near the middle of the building is hearsay; the layout is a guess.
export function washrooms(F, f, y) {
  const { B, Bs, cyl } = F;
  for (const [u0, male] of [[11.5, true], [15.3, false]]) {
    B(u0 + 1.8, y, 14.6, 3.6, 1.5, .02, 0xd9e2e2);
    Bs(u0 + 2.7, y, 16.2, .04, 1.95, 1.9, 0xb9c4c4); Bs(u0 + 3.1, y, 15.15, .9, 1.95, .04, 0xa9b5b5); cyl(u0 + 3.15, y, 14.95, .19, .4, 0xf2f2ee, { seg: 10 }); B(u0 + 3.15, y + .4, 14.72, .4, .38, .16, 0xf2f2ee);
    if (male) for (const u of [u0 + .7, u0 + 1.5]) { B(u, y + .5, 14.72, .36, .62, .26, 0xf2f2ee); B(u, y + 1.2, 14.66, .06, .12, .06, steel); }
    else { Bs(u0 + 1.75, y, 15.15, .04, 1.95, 1.05, 0xb9c4c4); Bs(u0 + .9, y, 15.7, 1.7, 1.95, .04, 0xa9b5b5); cyl(u0 + .9, y, 14.95, .19, .4, 0xf2f2ee, { seg: 10 }); }
    Bs(u0 + .75, y + .72, 17.72, 1.1, .12, .44, 0xf2f2ee); cyl(u0 + .75, y + .84, 17.82, .012, .16, steel, { seg: 5 }); B(u0 + .75, y + 1.15, 17.9, 1.0, .8, .015, { color: 0xbcd0d6, gloss: .7 }); f.panel(u0 + 1.8, y + 2.5, 16.3, .3, 1.2);
  }
}
