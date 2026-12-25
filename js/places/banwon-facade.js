// 반원상가 elevations: shopfronts, upper windows, sign fascia, entrance tower, roof.
// Sign texts and their order along each wall come from the research file; bay
// widths, frame sizes and everything on the south (service) side are estimates.
import { W, D, G, F2, ROOF, PARAPET, steel, alu, darkFrame } from './banwon-frame.js';

const hex = c => parseInt(c.slice(1), 16);
const gu = [6.3, 12.6, 19, 23, 29.7, 36.4], gv = [6, 12, 18, 22, 28, 34];

export function facade(F) {
  const { K, B, Bs, wall, FB, fwall, fsign, fuv, sign, Q, rod, cyl, hp, P3, N3, dir } = F;
  const plaster = 0xe8e3d7, glassLeaf = { tex: 'glass', color: 0x86a9bd }, base = .32, head = 2.7, dh = 2.45;

  // ---- 1F: stone base, glazing, panel head; aluminium frames -------------
  function storefront(face, L, doors) {
    const op = (y0, y1) => doors.map(d => ({ at: d.at, w: d.w, y0, y1: Math.min(y1, G + (d.h || dh)) }));
    fwall(face, 0, L, 0, G, G + base, { mat: { tex: 'bw-granite', color: 0x8d8a84 }, thick: .2, openings: op(G, G + base) });
    fwall(face, 0, L, 0, G + base, G + head, { mat: 'glass', thick: .05, openings: op(G + base, G + head) });
    fwall(face, 0, L, 0, G + head, F2, { mat: 'bw-panel', mat2: plaster, thick: .2 });
    const cuts = [.3, ...doors.flatMap(d => [d.at - d.w / 2, d.at + d.w / 2]), L - .3];
    for (let i = 0; i < cuts.length; i += 2) {
      const a = cuts[i], b = cuts[i + 1]; if (b - a < .25) continue;
      FB(face, (a + b) / 2, 0, G + base, b - a, .05, .1, alu); FB(face, (a + b) / 2, 0, G + head - .06, b - a, .06, .1, alu);
      FB(face, (a + b) / 2, 0, G + 2.12, b - a, .04, .08, alu);
      const n = Math.max(1, Math.round((b - a) / 1.7));
      for (let k = 0; k <= n; k++) FB(face, a + (b - a) * k / n, 0, G + base, .06, head - base, .1, alu);
    }
    for (const d of doors) {
      if (d.kind === 'none') continue;
      const h = d.h || dh, col = d.frame || darkFrame;
      for (const s of [-1, 1]) FB(face, d.at + s * (d.w / 2 + .04), 0, G, .08, h + .08, .14, col);
      FB(face, d.at, 0, G + h, d.w + .16, .08, .14, col);
      FB(face, d.at, 0, G + .001, d.w, .02, .22, 0x8a8f90);                      // threshold plate
      if (d.kind === 'fold') {                                                  // folding leaves stacked at both jambs
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
          const at = d.at + s * (d.w / 2 - .1 - k * .09);
          FB(face, at, -.46, G + .04, .035, h - .1, .78, glassLeaf); FB(face, at, -.46, G + .04, .05, .1, .8, col); FB(face, at, -.46, G + h - .16, .05, .1, .8, col);
        }
        FB(face, d.at, -.02, G + h - .07, d.w, .07, .09, 0x4a4f51);              // head track
      } else if (d.kind === 'auto') {                                           // sliding leaves parked behind the side lights
        const lw = d.w / 2;
        for (const s of [-1, 1]) { FB(face, d.at + s * (d.w / 2 + lw / 2 - .1), -.09, G + .03, lw, h - .05, .035, glassLeaf); FB(face, d.at + s * (d.w / 2 - .12), -.09, G + .03, .05, h - .05, .05, steel); }
        FB(face, d.at, -.1, G + h, d.w * 2, .16, .16, 0xb4babb);
        fsign('자동문', face, d.at, .08, G + h + .16, .5, .11, '#1d5aa6', '#ffffff');
      } else {                                                                  // hinged leaves standing open into the shop
        const two = d.w > 1.5, lw = two ? d.w / 2 - .04 : d.w - .06;
        for (const s of two ? [-1, 1] : [-1]) {
          const at = d.at + s * (d.w / 2 - .03);
          FB(face, at, -(lw / 2 + .05), G + .03, .035, h - .06, lw, glassLeaf);
          for (const y of [G + .03, G + h - .13]) FB(face, at, -(lw / 2 + .05), y, .05, .1, lw, col);
          FB(face, at, -(lw + .03), G + .03, .05, h - .06, .05, col);
          FB(face, at - s * .05, -(lw * .78), G + .85, .03, .45, .03, steel);
        }
      }
    }
  }
  // ---- 2F: panel wall, ribbon windows with sills, parapet and coping -----
  function upper(face, L, wins) {
    const y0 = F2 + .9, y1 = F2 + 2.75;
    fwall(face, 0, L, 0, F2, ROOF, { mat: 'bw-panel', mat2: plaster, thick: .2, openings: wins.map(([at, w]) => ({ at, w, y0, y1 })) });
    for (const [at, w] of wins) {
      fwall(face, at - w / 2, at + w / 2, 0, y0, y1, { mat: 'glass', thick: .04 });
      FB(face, at, 0, y0, w, .06, .12, alu); FB(face, at, 0, y1 - .06, w, .06, .12, alu); FB(face, at, 0, y1 - .58, w, .04, .1, alu);
      const n = Math.max(2, Math.round(w / 1.45));
      for (let k = 0; k <= n; k++) FB(face, at - w / 2 + w * k / n, 0, y0, .06, y1 - y0, .12, alu);
      FB(face, at, .14, y0 - .07, w + .2, .07, .16, 0xaeb3b4);                    // drip sill
      FB(face, at, .11, y1, w + .1, .05, .06, 0x8d9396);                         // head flashing
      FB(face, at, -.16, y0 - .05, w, .05, .22, 0xd8d3c6);                       // inner sill board
    }
    fwall(face, 0, L, 0, ROOF, PARAPET, { mat: 'bw-panel', mat2: 0xb4b1a8, thick: .22 });
    FB(face, L / 2, .02, PARAPET, L + .5, .07, .42, 0x8e9497);
    FB(face, L / 2, .115, F2 - .32, L, .06, .04, 0x9aa0a2);                      // joint band at the 2F slab
  }
  // Pilaster strips at the column lines. At shop level a column stands only where no door needs the bay.
  function pilasters(face, grid, doors, skip = () => false) {
    for (const s of grid) {
      if (skip(s)) continue;
      FB(face, s, .15, G + head, .5, PARAPET - G - head, .1, 'bw-panel');
      if (!doors.some(d => Math.abs(s - d.at) < d.w / 2 + .45)) FB(face, s, -.06, G, .5, head, .52, { tex: 'bw-granite', color: 0xe9e6dd }, { solid: true });
    }
  }
  // Internally lit sign cabinet on the fascia between shop head and 2F sill.
  function cabinet(face, s, w, text, bg, fg, o = {}) {
    const y = o.y ?? 4.36, h = o.h ?? .9, out = o.out ?? .27;
    FB(face, s, out, y - h / 2, w, h, .3, hex(bg)); FB(face, s, out, y - h / 2 - .03, w + .04, .03, .34, 0x7f878a); FB(face, s, out, y + h / 2, w + .04, .03, .34, 0x7f878a);
    fsign(text, face, s, out + .152, y, w * (o.fill ?? .92), h * (o.th ?? .7), null, fg, { offset: .004, bold: true });
  }
  // Flat board (film or panel) fixed to glass or parapet.
  const board = (face, s, y, w, h, text, bg, fg, out = .13, o = {}) => { FB(face, s, out - .02, y - h / 2, w, h, .04, hex(bg)); fsign(text, face, s, out + .004, y, w * .9, h * .74, null, fg, { offset: .012, ...o }); };

  const doorsW = [{ at: 7, w: 2.4 }, { at: 20, w: 3.6, kind: 'none', h: 2.7 }, { at: 27.5, w: 2.2 }, { at: 33.5, w: 2.4, kind: 'auto' }];
  const doorsN = [{ at: 21, w: 2.8, frame: 0x8f9697 }, { at: 31, w: 2.8 }, { at: 39.2, w: 6.8, kind: 'fold', h: 2.6 }];
  const doorsE = [{ at: 5.2, w: 7.7, kind: 'fold', h: 2.6 }, { at: 13, w: 2.5 }, { at: 16.3, w: 1.4 }, { at: 20, w: 3.4, frame: 0x8f9697 }, { at: 29, w: 8.6, kind: 'fold', h: 2.6 }];
  storefront('W', D, doorsW); storefront('N', W, doorsN); storefront('E', D, doorsE);
  upper('W', D, [[3, 4.6], [9, 4.6], [14.3, 3.2], [25.5, 3.6], [31, 4.6], [36.7, 4]]);
  upper('E', D, [[3, 4.6], [9, 4.6], [15, 4.6], [20, 2.6], [25, 4.6], [31, 4.6], [36.7, 4]]);
  const nsWins = [[3.15, 4.9], [9.45, 4.9], [15.8, 5], [21, 2.6], [26.35, 5.3], [33.05, 5.3], [39.8, 5.3]];
  upper('N', W, nsWins); upper('S', W, nsWins);
  pilasters('W', gv, doorsW, s => s > 16 && s < 23.5); pilasters('E', gv, doorsE);
  pilasters('N', gu, doorsN); pilasters('S', gu, []);
  for (const [u, v] of [[0, 0], [W, 0], [W, D], [0, D]]) Bs(u, G - 1.2, v, .62, PARAPET - G + 1.22, .62, { tex: 'bw-granite', color: 0xe9e6dd });

  // ---- south wall: service side at yard level (all estimated) ------------
  fwall('S', 0, W, 0, G, F2, { mat: 'bw-panel', mat2: plaster, thick: .2, openings: [[4, 5], [13.5, 6], [38, 4]].map(([at, w]) => ({ at, w, y0: G + 1.75, y1: G + 2.45 })) });
  for (const [at, w] of [[4, 5], [13.5, 6], [38, 4]]) {
    fwall('S', at - w / 2, at + w / 2, 0, G + 1.75, G + 2.45, { mat: { tex: 'glass', color: 0x7f97a3 }, thick: .04 });
    for (let k = 0; k <= Math.round(w / 1.2); k++) FB('S', at - w / 2 + w * k / Math.round(w / 1.2), 0, G + 1.75, .05, .7, .1, alu);
    for (let k = 1; k < w / .16; k++) FB('S', at - w / 2 + k * .16, .09, G + 1.75, .014, .7, .014, 0x6b7275);   // security bars
    FB('S', at, .13, G + 1.69, w + .16, .06, .14, 0xaeb3b4);
  }
  for (const [u, label] of [[26.5, '더감사헤어'], [33, '감미옥 주방'], [16.5, null]]) {                           // steel service doors, shut
    FB('S', u, .11, G, 1.0, 2.1, .05, 0x7f8c8a); FB('S', u, .12, G + 2.1, 1.12, .06, .08, 0x5d6665);
    for (const s of [-1, 1]) FB('S', u + s * .53, .12, G, .06, 2.1, .08, 0x5d6665);
    FB('S', u + .36, .15, G + 1, .12, .03, .05, steel);
    if (label) fsign(label, 'S', u, .14, G + 1.62, .7, .14, '#e9e6dc', '#3c4543');
    // grating landing and steps down to the yard
    FB('S', u, .75, G - .06, 1.5, .06, 1.3, 0x777f81, { solid: true });
    for (const s of [-1, 1]) for (const o of [.2, 1.3]) cyl(u + s * .7, 0, D + o, .03, G - .06, 0x5d6567);
    K.ramp(...F.P(u, D + 1.4), ...F.P(u, D + 3.2), { ya: G, yb: .02, w: 1.3, steps: true, rails: false, mat: 0x777f81, sideMat: 0x5d6567 });
    for (const s of [-1, 1]) { F.rail(u + s * .72, D + .15, u + s * .72, D + 1.4, G, G, { h: .95, bars: [.45], solid: false }); rod([u + s * .72, G + .95, D + 1.4], [u + s * .72, .95, D + 3.2], .022, steel); rod([u + s * .72, .02, D + 3.2], [u + s * .72, .97, D + 3.2], .022, steel); }
  }
  // city gas main and meters, rain pipes, wall-hung condensers
  const gas = 0xd9b92e;
  rod([20, 3.3, D + .16], [W - .6, 3.3, D + .16], .03, gas); rod([W - .6, .1, D + .16], [W - .6, 3.3, D + .16], .03, gas);
  for (const u of [26.9, 33.6, 40.5]) rod([u, 3.3, D + .16], [u, 2.2, D + .16], .022, gas);
  for (let k = 0; k < 5; k++) { FB('S', 22.4 + k * .42, .2, 1.5, .3, .36, .2, 0xb9bdbb); FB('S', 22.4 + k * .42, .31, 1.66, .16, .1, .01, 0x2d3336); rod([22.4 + k * .42, 1.86, D + .2], [22.4 + k * .42, 3.3, D + .16], .014, gas, 5); }
  for (const [face, s] of [['S', 1], ['S', 21.2], ['S', W - 1.2], ['N', 1], ['N', 22.6], ['W', 1.1], ['E', D - 1.1], ['E', 22.5]]) {
    const [u, v] = fuv(face, s, .2); cyl(u, .05, v, .055, PARAPET - .3, 0xa9aeae, { seg: 8 });
    for (const y of [1.2, 4.6, 7.6]) FB(face, s, .2, y, .16, .04, .16, 0x7f8587);
  }
  const condenser = (face, s, y, out = .42) => {
    FB(face, s, out, y, .86, .62, .34, 0xdcdedb); FB(face, s, out + .175, y + .08, .5, .46, .012, 0x2f3538); FB(face, s + .32, out + .175, y + .1, .1, .4, .012, 0xb9bdbb);
    for (const d of [-.3, .3]) FB(face, s + d, out - .02, y - .05, .04, .05, .5, 0x555c5e);
  };
  for (const u of [8, 9.1, 15, 28, 29.1, 36, 37.1, 41]) condenser('S', u, u > 30 ? .12 : 4.95, u > 30 ? .5 : .42);

  // ---- sign fascia and upper signs --------------------------------------
  // West (road front), reading north to south.
  cabinet('W', 5.6, 8.4, '파파&맘마', '#efe6d2', '#7a4a2c', { fill: .6 });
  cabinet('W', 13.2, 6.2, '고수타코 GOSU TACOS', '#27342f', '#f1d27a', { fill: .88, th: .5 });
  cabinet('W', 26.75, 6.3, '서초21세기약국', '#225397', '#ffffff');
  cabinet('W', 34.85, 9.7, '우리은행  WOORI BANK', '#183e80', '#ffffff', { fill: .62, th: .62 });
  fsign('우리금융그룹', 'W', 30.95, .425, 4.36, 1.4, .26, null, '#e1eef7', { offset: .004 });
  // 우리은행 round mark: pale rim, blue field, light rising curve.
  const disc = (s, y, r, out, col, a0 = 0, a1 = 2 * Math.PI) => { for (let i = 0; i < 20; i++) { const a = a0 + (a1 - a0) * i / 20, b = a0 + (a1 - a0) * (i + 1) / 20; Q(col, [[-out, y, s], [-out, y + r * Math.sin(a), s + r * Math.cos(a)], [-out, y + r * Math.sin(b), s + r * Math.cos(b)], [-out, y, s]], [-1, 0, 0]); } };
  disc(32.25, 4.36, .38, .425, 0xdfe8ef); disc(32.25, 4.36, .32, .431, 0x1f5fae); disc(32.25, 4.29, .28, .437, 0x6fb1dc, Math.PI * .08, Math.PI * .92); disc(32.25, 4.23, .28, .443, 0x1f5fae, Math.PI * .1, Math.PI * .9);
  board('W', 3, 5.95, 2.6, .34, '진료 안내', '#eef0e9', '#235677'); board('W', 9, 5.95, 3.2, .34, '이비인후과', '#19598b', '#ffffff');
  board('W', 13.45, 6.55, 1.45, .95, '조현', '#f3f3ed', '#183b4a', .13, { bold: true }); board('W', 15.15, 6.55, 1.45, .95, '이비', '#f3f3ed', '#183b4a', .13, { bold: true });
  board('W', 6, 8.05, 9.6, .7, '제일의학과', '#477eac', '#edf1f2', .25); board('W', 24.7, 8.05, 1.9, .74, '더', '#f0f1e9', '#3866aa', .25, { bold: true });
  board('W', 30, 8.05, 5.2, .7, '탑스터디 학원', '#f1eee8', '#28292b', .25, { bold: true }); board('W', 36.5, 8.05, 5.4, .7, '반원 태권도 · 줄넘기', '#f1eee8', '#29292c', .25, { bold: true });
  for (const v of [25.5, 31, 36.7]) {                                             // dark window films; their small print is not legible in any source
    FB('W', v, .1, 6.0, 3.1, 1.15, .03, 0x131918);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) FB('W', v - 1.26 + c * .42, .12, 6.18 + r * .28, .3, .11, .012, 0xdedfd5);
  }
  for (const [v, t, bg, fg] of [[25, '약', '#f2eedb', '#be3e31'], [30, '약', '#f2eedb', '#be3e31']]) board('W', v, G + 1.5, .7, .7, t, bg, fg, .05, { bold: true });
  board('W', 31.3, G + 1.55, 1.5, .3, '우리은행', '#1758a1', '#ffffff', .05); board('W', 36.4, G + 1.55, 2.4, .3, '365 자동화코너', '#1758a1', '#ffffff', .05);
  for (const v of [30.6, 32, 35.3, 36.6, 37.9]) FB('W', v, .04, G + .32, 1.1, .75, .012, 0xdfe6ea);   // frosted privacy band on the bank glazing
  // North: 반원식당 and 한신 치킨호프 hang side by side over one hall.
  cabinet('N', 28.6, 9.6, '반원식당', '#eee8d9', '#303d38', { fill: .5 }); cabinet('N', 38.5, 8.6, '한신 치킨호프', '#a34030', '#e9d486', { fill: .72 });
  cabinet('N', 9.6, 7, '아빠의마음', '#f1e3c4', '#5b3a25', { fill: .6 });
  board('N', 32.5, 8.2, 15, 1.0, '비에이블 스터디카페', '#f1ece0', '#795238', .25, { bold: true });
  // East, reading south to north: 감미옥, stationery, picnic storage, noodles.
  cabinet('E', 4.6, 8.2, '반원 칼국수', '#e5dbbf', '#773630', { fill: .62 }); cabinet('E', 10.25, 2.9, '한신 치킨호프', '#9c4031', '#e7d17f', { th: .42 });
  cabinet('E', 16.3, 3.1, 'PICNIC STORAGE', '#3d4a45', '#e9e4d2', { th: .4, h: .66, y: 4.48 }); board('E', 16.3, 4.03, 2.7, .2, '피크닉 대여소', '#3d4a45', '#e9e4d2', .29);
  cabinet('E', 21.3, 5.2, '신반포 문구 · 도장 · 열쇠', '#e7e8e2', '#275e8c', { th: .5 }); cabinet('E', 28.9, 9, '감 미 옥', '#bd3935', '#fff0df', { fill: .5 });
  board('E', 8.6, 8.2, 15, 1.0, '비 에 이 블  스 터 디 카 페', '#f1ece0', '#845b42', .25, { bold: true });
  board('E', 28.4, 8.2, 10, 1.0, '반원 E&I 피아노', '#f1ece0', '#303d38', .25, { bold: true }); board('E', 20, 8.05, 2.5, .5, '카페 24시', '#3a4c49', '#ffffff', .14);

  // ---- entrance tower: black stone slab with three pale fins -------------
  const top = 11.2, t0 = 16.6, t1 = 23, dc = 19.8;
  wall(-.65, t0, -.65, t1, G, top, { mat: 'bw-charcoal', thick: .7, openings: [{ at: dc - t0, w: 3.2, y0: G, y1: G + 2.65 }] });
  for (const v of [t0 + .15, t1 - .15]) Bs(-.1, G, v, .42, ROOF - G + .02, .3, 'bw-charcoal');
  Bs(.45, ROOF + .01, dc, 1.5, top - ROOF - .01, t1 - t0, 'bw-charcoal', { skip: ['bottom'] });
  B(-.2, top, dc, 2.9, .06, t1 - t0 + .1, 0x0d0e10);
  for (const v of [18.25, 19.8, 21.35]) B(-1.05, 9.55, v, .16, 1.18, .35, 0xd9d8d1);
  sign('BAN WON', -1.0, 8.64, dc, 4.8, .59, 'W', null, '#f5f5f5', { bold: true, offset: .012 });
  const lit = (y, w, h, text, bg, fg) => { B(-1.06, y - h / 2, dc, .12, h, w, hex(bg)); sign(text, -1.12, y, dc, w * .9, h * .74, 'W', null, fg, { offset: .004, bold: true }); };
  lit(6.5, 5.9, .94, '인후과 +', '#f3f3ed', '#17464b'); lit(5.66, 4.6, .48, '진료 안내', '#376a8e', '#ffffff'); lit(5.13, 4.6, .34, '의원 · 약국', '#497c9b', '#ffffff'); lit(4.45, 4.3, .46, '반원상가', '#454b48', '#e6e0cf');
  // stainless portal frame, glass leaves held open, glass canopy on two arms (canopy estimated)
  for (const s of [-1, 1]) { B(-1.02, G, dc + s * 1.64, .1, 2.7, .08, steel); B(-.66, G, dc + s * 1.56, .66, 2.65, .04, 0x26292c); }
  B(-1.02, G + 2.65, dc, .1, .08, 3.36, steel); B(-.66, G + 2.61, dc, .66, .04, 3.16, 0x26292c);
  for (const s of [-1, 1]) { B(-1.5, G + .03, dc + s * 1.5, .9, 2.5, .035, glassLeaf); B(-1.5, G + .03, dc + s * 1.5, .92, .09, .05, darkFrame); B(-1.5, G + 2.45, dc + s * 1.5, .92, .09, .05, darkFrame); B(-1.95, G + .03, dc + s * 1.5, .05, 2.5, .05, darkFrame); B(-1.7, G + .9, dc + s * 1.46, .03, .5, .03, steel); }
  B(-1.75, G + 2.86, dc, 1.5, .025, 4.2, { tex: 'glass', color: 0x9db7c4 }); B(-1.75, G + 2.8, dc, 1.5, .05, .06, steel);
  for (const s of [-1, 1]) { B(-1.75, G + 2.8, dc + s * 1.9, 1.5, .06, .05, steel); rod([-1.0, G + 3.7, dc + s * 1.9], [-2.4, G + 2.86, dc + s * 1.9], .014, steel, 5); }
  B(-2.47, G + 2.8, dc, .05, .06, 4.2, steel);
  hp({ tex: 'bw-granite', color: 0x5d5f61 }, -1, t0 + .1, 0, t1 - .1, G + .008);
  // wind lobby: mat, glazed inner screen with its leaves open, directory board
  hp(0x3a3d40, .15, 18.2, 3.1, 21.8, G + .012);
  wall(3.2, 18.08, 3.2, 21.92, G, G + 2.75, { mat: 'glass', thick: .05, openings: [{ at: 1.92, w: 1.9, y0: G, y1: G + 2.35 }] });
  for (const v of [18.12, 19.02, 20.98, 21.88]) B(3.2, G, v, .07, 2.75, .07, alu); B(3.2, G + 2.35, 20, .07, .07, 3.8, alu); B(3.2, G, 18.55, .07, .06, .9, alu); B(3.2, G, 21.45, .07, .06, .9, alu);
  for (const s of [-1, 1]) { B(3.68, G + .03, 20 + s * .93, .9, 2.3, .035, glassLeaf); B(3.68, G + .9, 20 + s * .89, .4, .03, .03, steel); }
  B(1.6, G + 1.05, 18.13, 1.5, 1.25, .04, 0x2d3337); sign(['반원상가 층별 안내', '2F  스터디카페 · 의원 · 학원 · 태권도 · 피아노', '1F  은행 · 약국 · 음식점'], 1.6, G + 1.67, 18.16, 1.4, 1.1, 'S', '#f3f1e8', '#2b3337');
  B(1.6, G + 2.72, 20, 1.2, .03, .3, 'emit');

  // ---- roof: penthouse over the stair, lift overrun, plant (plant estimated)
  const y = ROOF + .01, pm = 'bw-panel';
  Bs(8.2, y, 13.3, 6.6, 2.4, 9.6, pm); B(8.2, y + 2.4, 13.3, 6.9, .08, 9.9, 0x8e9497);
  B(11.53, y, 16, .05, 2.0, .9, 0x6f7b7a); Bs(21, y, 31.4, 3.1, 1.7, 3.1, pm); B(21, y + 1.7, 31.4, 3.3, .07, 3.3, 0x8e9497);
  for (const u of [16.5, 19.5, 26.5, 29.5]) {
    Bs(u, y + .12, 25.6, 2.3, 1.05, 1.5, 0xc4c7c3); B(u, y, 25.6, 2.1, .12, .2, 0x666d6f); B(u, y + 1.17, 25.6, 2.1, .04, 1.3, 'bw-louver');
    cyl(u - .55, y + 1.17, 25.6, .42, .06, 0x3a4043, { seg: 14 }); cyl(u + .55, y + 1.17, 25.6, .42, .06, 0x3a4043, { seg: 14 });
  }
  // yellow sectional water tank on a steel stand
  for (const [du, dv] of [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9]]) B(36 + du, y, 7 + dv, .12, .7, .12, 0x596163);
  Bs(36, y + .7, 7, 3.2, 2, 2.2, 0xd8c27a); for (const k of [-1, 0, 1]) { B(36 + k * 1.06, y + .7, 7, .04, 2.02, 2.24, 0xb9a45f); } B(36, y + 1.7, 7, 3.24, .04, 2.24, 0xb9a45f); cyl(36.9, y + 2.7, 7.4, .3, .08, 0xb9a45f);
  // kitchen extract: ducts up the east wall to mushroom fans (감미옥 and 한신치킨 kitchens)
  for (const [v, s0] of [[36.2, 3.6], [15.6, 3.6]]) {
    FB('E', v, .32, s0, .4, PARAPET - s0 + .2, .4, 0xaeb4b5); for (let yy = s0 + .8; yy < PARAPET; yy += 1.2) FB('E', v, .32, yy, .44, .04, .44, 0x80888a);
    B(W - .35, PARAPET + .2, v, 1.1, .4, .4, 0xaeb4b5); cyl(W - 1.1, y, v, .3, 1.5, 0xaeb4b5, { seg: 12 }); cyl(W - 1.1, y + 1.5, v, .5, .22, 0x8d9395, { seg: 12 });
  }
  for (const [u, v] of [[3, 3], [3, 36], [40, 36], [24, 3]]) { cyl(u, y, v, .16, .05, 0x4d5557, { seg: 10 }); }
  cyl(.5, PARAPET, .5, .02, 2.2, steel, { seg: 5 });
  rod([30, y, 12], [30, y + 1.6, 12], .03, steel); for (const k of [0, 1, 2]) rod([30 - .5, y + 1.0 + k * .25, 12], [30 + .5, y + 1.0 + k * .25, 12], .012, steel, 4);
}
