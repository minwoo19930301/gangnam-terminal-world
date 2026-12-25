// 반원상가 1F fit-out, one lazy group per shop. Tenant names are real (street
// views, blog photographs, OSM POIs). Which bay each one occupies is known for
// the bank, the pharmacy, 한신치킨호프/반원칼국수, 감미옥, the stationery kiosk and
// PICNIC STORAGE (their signs face that side); the others are placed by guess.
// Documented inside: 한신 (wood tables, black chairs, low cream ceiling with
// strip lights, counter, menu, drinks fridge, kegs, TVs, tablets, self bar) and
// 감미옥 (six round charcoal tables, red chairs, extract pipes).
import { placeArchitecture } from '../../assets/models/interior-architecture/model.js';
import { W, D, G, steel } from './banwon-frame.js';
import { fittings, washrooms } from './banwon-fitting.js';

export function groundFloor(F, { chickenService, selfBar }) {
  const { K, P, B, Bs, wall, hp, sign, cyl, rod, person, detail, Q } = F;
  const y = G, wood = { tex: 'bw-wood', color: 0xb58955 }, inox = { color: 0xb9bdbb, gloss: .5 };
  const head = (text, u, v, face, w, bg = '#e8e0ca', fg = '#49372c', yy = y + 2.52) => sign(text, u, yy, v, w, .32, face, bg, fg, { bold: true });
  const kitchenLine = (f, u, v, len, face) => {                                  // stainless range with hood, as seen through a pass window
    f.counter(u, y, v, len, .7, face, inox, 0xcfd3d2, .88);
    const p = f.ang(face); f.part(false, u, y + 1.9, v, p, 0, 0, len, .45, .8, 0xaeb4b5); f.part(false, u, y + 1.86, v, p, 0, .1, len - .1, .04, .6, 0x4d5557);
    for (let k = 0; k < len / .9 - .5; k++) { const [a, b] = f.at(u, v, p, -len / 2 + .5 + k * .9, 0); cyl(a, y + .88, b, .17, .16, k % 2 ? 0x2a2c2d : 0x9aa0a2, { seg: 12 }); }
  };

  // ---- public passages ----------------------------------------------------
  detail('반원상가 1층 통로', '1F', 0, 0, W, D, y, y + 3.4, () => {
    const f = fittings(F);
    for (let u = 5.5; u < W - 1; u += 3.2) if (Math.abs(u - 21) > 2.2) f.panel(u, y + 2.75, 20, 1.2, .3);
    for (let v = 2; v < 30; v += 3.2) f.panel(21, y + 2.75, v, .3, 1.2);
    // door linings and shop names over each passage door
    for (const [u, w, name, bg, fg] of [[4, 1.3, '고수타코', '#27342f', '#f1d27a'], [13.3, .95, null], [17.1, .95, null], [31.4, 2.4, '파더스 김밥', '#f4efe0', '#2f6b3f']]) { f.lining(u, y, 18, 'u', w, w < 1 ? 2.1 : 2.35); if (name) head(name, u, 18.1, 'S', Math.max(1.6, w + .6), bg, fg); }
    for (const [u, w, name, bg, fg] of [[5.3, 1.7, '서초21세기약국', '#e8e8db', '#34766c'], [14.7, 2.2, '우리은행', '#15538b', '#ffffff'], [32.5, 2.2, '감미옥', '#bd3935', '#fff0df'], [37.35, .9, null]]) { f.lining(u, y, 22, 'u', w, w < 1 ? 2.1 : 2.4); if (name) head(name, u, 21.9, 'N', w + 1.2, bg, fg); }
    for (const [v, w, name, bg, fg] of [[4.2, 1.8, '아빠의마음', '#f1e3c4', '#5b3a25'], [10.6, 1, '관리사무소', '#dcd8cd', '#3c4543']]) { f.lining(19, y, v, 'v', w, w > 1 ? 2.4 : 2.1); head(name, 19.1, v, 'E', w + .8, bg, fg); }
    for (const [v, w, name, bg, fg] of [[4.2, 1.8, '반원식당 · 한신치킨호프', '#a34030', '#e9d486'], [13.6, 1.8, '동대문엽기떡볶이', '#c33332', '#ffffff'], [26.5, 1.6, '더감사헤어', '#2d2f31', '#e9dcc0']]) { f.lining(23, y, v, 'v', w, 2.4); head(name, 22.9, v, 'W', w + 1.4, bg, fg); }
    sign(['신반포', '문구 · 도장 · 열쇠'], 40.6, y + 2.62, 21.9, 3, .5, 'N', '#e7e8e2', '#275e8c', { bold: true });
    sign('화장실', 15.2, y + 2.5, 18.1, 1.3, .3, 'S', '#ecebe0', '#3d514b'); sign('남', 13.3, y + 2.25, 18.1, .3, .3, 'S', '#2f5f9a', '#fff'); sign('여', 17.1, y + 2.25, 18.1, .3, .3, 'S', '#b24a5c', '#fff');
    sign('1F', 21, y + 2.2, 29.9, .5, .3, 'N', '#2b3337', '#f3f1e8');
    for (const [a, b, c, d] of [[.3, 18.09, 3.3, 18.09], [4.7, 18.09, 5.2, 18.09], [8.3, 18.09, 12.75, 18.09], [13.85, 18.09, 16.55, 18.09], [17.65, 18.09, 18.9, 18.09], [3.3, 21.91, 4.4, 21.91], [6.2, 21.91, 13.5, 21.91], [15.9, 21.91, 18.9, 21.91], [23.2, 18.09, 30.1, 18.09], [32.7, 18.09, W - .2, 18.09], [23.2, 21.91, 31.3, 21.91], [33.7, 21.91, 36.8, 21.91], [22.91, .3, 22.91, 3.2], [22.91, 5.2, 22.91, 12.6], [22.91, 14.6, 22.91, 17.9], [19.09, .3, 19.09, 3.2], [19.09, 5.2, 19.09, 10], [19.09, 11.2, 19.09, 17.9], [19.09, 22.2, 19.09, 30], [22.91, 22.2, 22.91, 25.6], [22.91, 27.5, 22.91, 30]]) f.skirting(a, b, c, d, y);
    // lift lobby: call plate, notice board, drinks machine (generic)
    B(22.5, y + 1.0, 30.06, .12, .22, .02, steel); B(21, y + 2.25, 30.06, .5, .16, .02, 0x15191c);
    B(19.14, y + 1.0, 25, .04, 1.0, 1.6, 0x7a5a3c); sign(['상가 안내', '주차는 지하주차장 이용', '금연 건물'], 19.17, y + 1.5, 25, 1.4, .8, 'E', '#f3f1e8', '#2b3337');
    Bs(22.55, y, 28.2, .7, 1.85, .8, 0xb93a32); B(22.19, y + .95, 28.2, .02, .8, .66, { tex: 'emit', color: 0xdfeef2 }); sign('음료', 22.18, y + 1.68, 28.2, .5, .14, 'W', null, '#ffffff');
    for (let k = 0; k < 8; k++) cyl(22.17, y + .7 + (k % 2) * .28, 27.95 + Math.floor(k / 2) * .17, .03, .1, [0xc93a34, 0x2f6fb5, 0xe2b23a, 0x3f8f52][k % 4], { seg: 6 });
    // letter boxes and extinguisher by the stair, bench by the east door
    B(11.9, y + .9, 18.12, .9, .9, .08, 0xa9aeae); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B(11.6 + i * .21, y + .96 + j * .28, 18.17, .18, .24, .01, 0x8d9395);
    Bs(9.2, y, 18.25, .22, .5, .22, 0xc0302b); cyl(9.2, y + .5, 18.25, .04, .1, 0x1c1e1f); sign('소화기', 9.2, y + 1.3, 18.1, .3, .12, 'S', '#c0302b', '#fff');
    for (const s of [-1, 1]) Bs(41.3, y + .4, 20 + s * 1.55, 1.5, .05, .36, wood); for (const s of [-1, 1]) for (const d of [-.6, .6]) B(41.3 + d, y, 20 + s * 1.55, .05, .4, .3, 0x3c4245);
    f.plant(18.3, y, 21.4, 1.2); f.plant(23.7, y, 18.6, 1.1); f.plant(42.5, y, 18.5, 1.0);
    person(12, y, 20.4, 'E'); person(27, y, 19.4, 'W'); person(21.4, y, 9, 'S'); person(35.5, y, 20.6, 'E');
    washrooms(F, f, y);
  });

  // ---- 파파&맘마: home-style diner on the road front (bay estimated) -----
  detail('파파&맘마', '1F', 0, 0, 9.4, 8.7, y, y + 3.4, () => {
    const f = fittings(F);
    for (const [u, v] of [[1.9, 1.5], [1.9, 3.9], [4.4, 7.2], [7.3, 7.2]]) { f.table(u, y, v, 1.2, .75, 'S'); for (const du of [-.3, .3]) { f.chair(u + du, y, v - .62, 'S', 0x6b4a33); f.chair(u + du, y, v + .62, 'N', 0x6b4a33); } f.setting(u, y, v, 2); }
    f.counter(6.7, y, 3.5, 4.6, .6, 'S', wood, 0xe6dfd0); kitchenLine(f, 7, .7, 4.2, 'S'); f.fridge(4.9, y, .6, 'S', '반찬 · 음료');
    B(4.35, y, 1.9, .08, 2.75, 3.2, 0xe2d8c4); B(6.7, y + 2.2, 3.5, 4.6, .55, .06, 0xe2d8c4);
    sign(['오늘의 백반', '된장찌개 · 김치찌개 · 제육볶음', '계란말이 · 생선구이'], 6.7, y + 2.47, 3.54, 4.2, .46, 'S', '#f4eeda', '#5b3a25');
    B(8.4, y + .95, 3.5, .34, .26, .3, 0x2b2e2f); for (const u of [2, 5, 8]) f.pendant(u, y + 2.75, 5.6, .55, 0xd9c9a6, .2); for (const u of [2, 7]) f.panel(u, y + 2.75, 2, .6, .6);
    f.plant(.6, y, 8.2, 1.2); person(1.9 + .3, y, 1.5 + .62, 'N', { sit: true }); person(1.9 + .3, y, 1.5 - .62, 'S', { sit: true }); person(7.3 - .3, y, 7.2 - .62, 'S', { sit: true }); person(7.9, y, 2.9, 'S', { outfit: 'shirt' });
  });

  // ---- 아빠의마음: snack bar with a window counter ------------------------
  detail('아빠의마음', '1F', 9.4, 0, 19, 8.7, y, y + 3.4, () => {
    const f = fittings(F);
    f.counter(12.6, y, 4.6, 5.6, .6, 'E', { tex: 'tile', color: 0xf0e6cf, scale: [.3, .3] }, 0x6b4a33); kitchenLine(f, 10, 4.4, 6.4, 'E');
    B(12.6, y + .95, 2.5, .5, .5, 1.1, { tex: 'glass', color: 0xdfe9ec }); for (let k = 0; k < 6; k++) B(12.6, y + 1.0 + (k % 2) * .2, 2.1 + Math.floor(k / 2) * .36, .3, .08, .26, [0xd9a35c, 0xe6c68a, 0xb9743c][k % 3]);
    B(12.6, y + .95, 6.6, .3, .32, .28, 0x2b2e2f); sign(['아빠의마음', '토스트 · 컵밥 · 김밥', '포장 됩니다'], 9.5, y + 2.25, 4.4, 4.4, .7, 'E', '#f1e3c4', '#5b3a25');
    Bs(16, y + 1.0, .55, 5.4, .05, .4, wood); for (const u of [13.6, 18.4]) B(u, y, .55, .05, 1.0, .3, 0x3c4245); for (const u of [14, 15.3, 16.6, 17.9]) f.stool(u, y, 1.05, 0x6b4a33, .72);
    for (const v of [3.6, 7.6]) { f.table(15, y, v, .7, .7, 'S', 0xe9e4d8); f.chair(15, y, v - .6, 'S', 0xd9a35c); f.chair(15, y, v + .6, 'N', 0xd9a35c); }
    f.fridge(18.5, y, 8.2, 'N'); for (const u of [14.5, 17.5]) for (const v of [2.5, 6.2]) f.panel(u, y + 2.7, v, .6, .6);
    person(11.6, y, 5.2, 'E', { outfit: 'shirt' }); person(14, y, 1.05, 'N', { sit: true }); person(13.5, y, 5.2, 'W');
  });

  // ---- 고수타코: narrow taqueria, dark ceiling, window bar -----------------
  detail('고수타코 반포본점', '1F', 0, 8.7, 5, 18, y, y + 3.4, () => {
    const f = fittings(F);
    f.counter(2.5, y, 11.6, 4.2, .55, 'S', { tex: 'tile', color: 0x2f6b5c, scale: [.2, .2] }, 0x2b2c2d, 1.05); kitchenLine(f, 2.6, 9.25, 4.2, 'S');
    for (const u of [1.2, 2.5, 3.8]) f.stool(u, y, 12.3, 0x2b2c2d, .74);
    Bs(.6, y + 1.02, 14.9, .42, .05, 4.6, wood); for (const v of [12.8, 17]) B(.6, y, v, .3, 1.02, .05, 0x2b2c2d); for (const v of [13.4, 14.4, 15.4, 16.4]) f.stool(1.15, y, v, 0xc9562c, .74);
    for (const v of [13.2, 15.1]) { f.table(4.25, y, v, .6, .6, 'S', 0x3a3c3d); f.stool(3.6, y, v, 0xc9562c); }
    sign('GOSU TACOS', 4.9, y + 2.1, 14.2, 2.6, .42, 'W', null, '#f1d27a', { bold: true }); B(4.885, y + 1.75, 14.2, .02, .72, 3, 0x1f2a26);
    sign(['타코 · 부리또 · 퀘사디아', '나초 · 맥주'], 2.5, y + 2.45, 11.3, 3.6, .4, 'S', '#27342f', '#f1d27a');
    for (const v of [12.4, 14.2, 16]) f.pendant(2.4, y + 2.9, v, .7, 0xc9562c, .15); f.track(.6, 12.8, .6, 17, y + 2.9, 4);
    for (let k = 0; k < 5; k++) cyl(.4 + k * .16, y + 1.07, 17.3, .03, .2, [0x3b7759, 0x8a4b2b][k % 2], { seg: 6 });
    person(2.5, y, 10.7, 'S', { outfit: 'shirt' }); person(1.15, y, 14.4, 'W', { sit: true }); person(3.6, y, 13.2, 'E', { sit: true });
  });

  // ---- 관리사무소 ----------------------------------------------------------
  detail('반원상가 관리사무소', '1F', 11.4, 8.7, 19, 14.5, y, y + 3.4, () => {
    const f = fittings(F);
    for (const [u, v] of [[13.4, 10], [16.2, 10]]) { f.desk(u, y, v, 1.5, .7, 'N'); f.monitor(u, y + .735, v + .12, 'N'); f.chair(u, y, v - .65, 'S', 0x33495e); }
    Bs(18.6, y, 13.2, .5, 1.9, 1.4, 0xa9aeae); Bs(12, y, 13.9, .9, 1.9, .45, 0xa9aeae); f.sofa(15.6, y, 13.8, 1.8, 'N', 0x5b5f58);
    B(15, y + 1.3, 8.83, 2.4, .8, .04, 0x15191c); for (let k = 0; k < 6; k++) B(14.2 + (k % 3) * .8, y + 1.35 + Math.floor(k / 3) * .38, 8.86, .72, .32, .01, { tex: 'emit', color: [0x7f97a3, 0x93a79c, 0x8f9aa8][k % 3] });
    sign(['반원상가 관리사무소', '방재 · 시설 · 주차'], 17.2, y + 1.9, 8.82, 1.6, .5, 'S', '#f3f1e8', '#2b3337'); f.panel(14, y + 2.6, 11.5, 1.2, .3); f.panel(17, y + 2.6, 11.5, 1.2, .3);
    person(13.4, y, 10 - .65, 'S', { sit: true });
  });

  // ---- 서초21세기약국 ------------------------------------------------------
  detail('서초21세기약국', '1F', 0, 22, 7.5, 31, y, y + 3.4, () => {
    const f = fittings(F), meds = [0xf2f2ee, 0xd9e6f2, 0xf2d9d9, 0xdff0df, 0xf2ead0, 0xc9daf0];
    f.counter(3.9, y, 29.5, 6.2, .6, 'N', 0xf2f2ee, 0x7fb3a6, 1.0); for (const u of [1.6, 3.9, 6.2]) f.shelf(u, y, 30.72, 2.2, 2.3, .34, 'N', { rows: 6, pal: meds });
    f.shelf(2.3, y, 22.3, 3.8, 2.1, .34, 'S', { rows: 5, pal: meds }); f.shelf(3.6, y, 25.6, 2.4, 1.3, .5, 'N', { rows: 3, pal: meds, body: 0xf2f2ee }); f.shelf(3.6, y, 25.1, 2.4, 1.3, .5, 'S', { rows: 3, pal: meds, body: 0xf2f2ee });
    f.shelf(7.25, y, 25.5, 3.4, 2.1, .34, 'W', { rows: 5, pal: meds });
    f.monitor(2.2, y + 1.0, 29.6, 'S'); B(5.2, y + 1.0, 29.5, .5, .04, .34, 0x7fb3a6); sign('처방전 접수', 5.2, y + 1.25, 29.28, .7, .16, 'N', '#34766c', '#ffffff');
    sign(['약', '조제실'], 3.9, y + 2.5, 30.5, 1.6, .34, 'N', '#34766c', '#ffffff', { bold: true });
    for (const v of [23.4, 24.1, 24.8]) f.chair(.6, y, v, 'E', 0x7fb3a6);
    for (const u of [2, 5.5]) for (const v of [24, 27.6]) f.panel(u, y + 2.7, v, .6, .6);
    person(3.6, y, 30.1, 'N', { shirt: 0xf2f2ee }); person(4.4, y, 28.6, 'S'); person(.6, y, 24.1, 'E', { sit: true });
  });

  // ---- 우리은행: ATM corner by the road door, counters along the back -----
  detail('우리은행', '1F', 0, 22, 19, D, y, y + 3.4, () => {
    const f = fittings(F), blue = 0x1f5fae;
    for (const u of [1.6, 2.9, 4.2, 5.5]) { Bs(u, y, D - .65, 1.05, 1.75, .7, 0xe6e9eb); B(u, y + .95, D - 1.01, .7, .5, .02, { tex: 'emit', color: 0x9fc7de }); B(u, y + .72, D - 1.05, .8, .05, .2, 0x2d3337); B(u, y + 1.55, D - 1.01, 1.05, .2, .02, blue); }
    sign('365 자동화코너', 3.55, y + 2.15, D - .32, 4.2, .34, 'N', '#1f5fae', '#ffffff', { bold: true });
    wall(7.5, 34.6, 7.5, D - .2, y, y + 2.3, { mat: 'glass', thick: .04 }); B(7.5, y + 2.3, 37, .06, .06, 4.8, 0xb9bfc1); B(7.5, y, 34.6, .06, 2.3, .06, 0xb9bfc1);
    // teller line with screens, staff desks behind
    f.counter(16.3, y, 31.2, 13.6, .7, 'W', { tex: 'bw-wood', color: 0xcbb48d }, 0xe9e6dc, 1.05);
    for (const [k, v] of [26, 29.4, 32.8, 36.2].entries()) {
      B(16.05, y + 1.05, v, .02, .6, 2.6, { tex: 'glass', color: 0xcfe0e6 }); f.monitor(16.75, y + .78, v, 'E'); f.chair(17.5, y, v, 'W', 0x2b3d55);
      B(16.2, y + 2.25, v, .06, .26, .7, 0x15191c); sign(`${k + 1}`, 16.16, y + 2.38, v, .3, .2, 'W', null, '#ff5a3c', { bold: true }); f.chair(15.2, y, v, 'E', 0x4f6f96);
      if (k % 2 === 0) person(17.5, y, v, 'W', { sit: true, outfit: 'suit' });
    }
    B(18.88, y + 1.3, 31, .04, 1.5, 9, 0xf2f1ec); sign('우리은행', 18.85, y + 2.1, 31, 3.6, .55, 'W', null, '#1f5fae', { bold: true });
    for (const v of [27.5, 30.2]) { f.sofa(10.8, y, v, 2.2, 'E', 0x4f6f96); } f.sofa(10.8, y, 33.4, 2.2, 'E', 0x4f6f96);
    Bs(11.2, y, 23.3, .45, 1.25, .4, 0xe6e9eb); B(11.2, y + .95, 23.52, .3, .22, .02, { tex: 'emit', color: 0x9fc7de }); sign('번호표', 11.2, y + 1.36, 23.3, .4, .14, 'S', '#1f5fae', '#fff', { twoSided: true });
    for (const u of [9.6, 13]) { f.desk(u, y, 38.3, 1.7, .8, 'S', { tex: 'bw-wood', color: 0xcbb48d }, 0xd8d4c8); f.monitor(u + .4, y + .735, 38.4, 'S'); f.chair(u, y, 39.0, 'N', 0x2b3d55); f.chair(u, y, 37.5, 'S', 0x4f6f96); Bs(u + 1.1, y, 38.3, .04, 1.5, 1.3, 0xd8d4c8); }
    sign(['대출 · 외환 상담'], 11.3, y + 2.3, D - .22, 3, .3, 'N', '#f2f1ec', '#1f5fae');
    Bs(8.6, y, 26, .5, 1.4, 1.1, 0xf2f1ec); for (let k = 0; k < 9; k++) B(8.87, y + .5 + Math.floor(k / 3) * .32, 25.66 + (k % 3) * .34, .02, .26, .2, [0x1f5fae, 0xe9e6dc, 0x6fb1dc][k % 3]);
    f.plant(8.2, y, 22.6, 1.3); f.plant(18.3, y, 39, 1.2); f.plant(.6, y, 31.6, 1.2);
    for (const u of [9.5, 13.5]) for (const v of [24.5, 28, 31.5, 35]) f.panel(u, y + 2.8, v, .6, .6); for (const v of [26, 31, 36]) f.panel(17.4, y + 2.8, v, .3, 1.2); f.panel(3.5, y + 2.8, 34.5, 1.2, .3);
    person(15.2, y, 26, 'E', { sit: true }); person(10.8, y, 30.2, 'E', { sit: true }); person(3, y, D - 1.6, 'S'); person(12.3, y, 24.4, 'S');
  });

  // ---- 한신치킨호프 · 반원칼국수 · 한식당: one joined hall ---------------------
  detail('한신치킨호프 서측 홀 (반원식당)', '1F', 23, 0, 34.2, 9.4, y, y + 3.4, () => {
    const f = fittings(F), orders = [];
    for (const [u, v] of [[25.3, 2.1], [28, 2.1], [25.6, 7.6], [28.3, 7.6], [31.6, 7.6]]) {
      f.table(u, y, v, 1.2, .75, 'S', wood); for (const du of [-.3, .3]) { f.chair(u + du, y, v - .62, 'S'); f.chair(u + du, y, v + .62, 'N'); }
      B(u + .42, y + .74, v - .2, .16, .012, .12, 0x252b2b); B(u + .42, y + .752, v - .22, .2, .15, .012, 0x151b21, { turn: 0 }); B(u + .42, y + .76, v - .212, .17, .12, .004, { tex: 'emit', color: 0x73b8ee });
      if (orders.length < 3 && v > 5) { const [x, z] = P(u - .12, v); orders.push([x, y + .745, z, F.R]); } else f.setting(u - .1, y, v, 2);
    }
    placeArchitecture(K, chickenService, '반원식당 후라이드 상차림', orders);
    // self bar inside the north door: popcorn, salad, pickled radish, kimchi, water
    f.counter(33.25, y, .8, 1.6, .7, 'S', { tex: 'bw-wood', color: 0x9d8564 }, inox, .93);
    const [bx, bz] = P(33.2, .8); placeArchitecture(K, selfBar, '한신치킨 셀프바 반찬통', [[bx, y + .935, bz, F.R]]);
    cyl(33.9, y + .93, .7, .11, .3, inox); sign(['셀프바', '팝콘 · 샐러드 · 치킨무 · 김치 · 물'], 33.25, y + 1.75, .2, 1.7, .34, 'S', '#eee5ce', '#4e463a');
    f.tv(27.6, y + 1.25, 9.28, 'N', 2.6, '야구 중계', '#2f6b4a');
    for (const u of [25.5, 28.5, 31.5]) for (const v of [2.6, 6.8]) f.batten(u, y + 2.73, v, 1.25, true);
    sign(['반원식당', '칼국수 · 수제비 · 보쌈'], 23.12, y + 1.9, 7.4, 2.4, .6, 'E', '#eee8d9', '#303d38');
    for (const [u, v, face] of [[25.3 - .3, 2.1 + .62, 'N'], [25.3 + .3, 2.1 - .62, 'S'], [28.3 - .3, 7.6 - .62, 'S'], [31.6 + .3, 7.6 + .62, 'N'], [31.6 - .3, 7.6 - .62, 'S']]) person(u, y, v, face, { sit: true });
  });
  detail('한신치킨호프 111호', '1F', 34.2, 0, W, 14.4, y, y + 3.4, () => {
    const f = fittings(F), orders = [];
    for (const [u, v] of [[36.3, 2], [36.3, 8.3], [36.3, 10.4], [41.2, 2], [41.2, 4.6], [41.2, 7.2], [41.2, 10]]) {
      f.table(u, y, v, 1.2, .75, 'S', wood); for (const du of [-.3, .3]) { f.chair(u + du, y, v - .62, 'S'); f.chair(u + du, y, v + .62, 'N'); }
      if (u > 40 || v < 3) { const [x, z] = P(u, v); orders.push([x, y + .745, z, F.R]); } else f.setting(u, y, v, 2);
    }
    placeArchitecture(K, chickenService, '한신치킨 후라이드 상차림', orders);
    f.counter(37.5, y, 13.1, 3.4, .7, 'N', { tex: 'bw-wood', color: 0x997955 }, 0xd8d8cc); B(36.4, y + .95, 13.05, .34, .28, .3, 0x1f292d); B(38.6, y + .95, 13.1, .5, .32, .3, inox);
    sign(['메뉴', '후라이드치킨   양념치킨', '칼국수   골뱅이   생맥주'], 37.5, y + 2.36, 14.3, 3.4, .66, 'N', '#e7e0c6', '#543a2d');
    f.fridge(40.4, y, 13.95, 'N'); for (const u of [41.25, 41.75]) cyl(u, y, 13.9, .2, .56, inox, { seg: 12, solid: true });
    f.tv(34.33, y + 1.45, 11.6, 'E', 1.5, '야구 중계', '#387685');
    for (const u of [36.3, 41.2]) for (const v of [2.5, 6.2, 9.9]) f.batten(u, y + 2.73, v, 1.25, true); for (const v of [3.5, 8.5]) f.batten(38.7, y + 2.73, v, 1.25, false);
    for (const [u, v, face] of [[36.3 - .3, 2 + .62, 'N'], [36.3 + .3, 2 - .62, 'S'], [41.2 - .3, 4.6 - .62, 'S'], [41.2 + .3, 7.2 + .62, 'N'], [36.3 + .3, 10.4 + .62, 'N']]) person(u, y, v, face, { sit: true });
    person(37.5, y, 13.75, 'N', { shirt: 0x373633 });
  });
  detail('한신치킨호프 주방', '1F', 34.2, 14.4, 39.7, 18, y, y + 3.4, () => {
    const f = fittings(F); kitchenLine(f, 37, 17.5, 4.6, 'N'); f.counter(37.5, y, 14.85, 2.4, .6, 'S', inox, 0xcfd3d2, .98);
    for (const u of [36.3, 37.1]) { Bs(u, y, 16.2, .5, .9, .6, inox); B(u, y + .9, 16.2, .4, .06, .5, 0xc9a23a); } f.shelf(39.45, y, 16.3, 2.4, 1.9, .4, 'W', { rows: 4, body: 0xb9bdbb, pal: [0xdedfd5, 0xc9a23a, 0xb94c25] });
    f.batten(37, y + 2.6, 16.2, 1.2, true); person(38.2, y, 16.6, 'N', { shirt: 0xf2f2ee });
  });

  // ---- 동대문엽기떡볶이 and 파더스 김밥 --------------------------------------
  detail('동대문엽기떡볶이', '1F', 23, 9.4, 28.7, 18, y, y + 3.4, () => {
    const f = fittings(F), red = 0xc33332;
    f.counter(26.6, y, 11.9, 3.8, .6, 'S', red, 0x2b2c2d, 1.0); kitchenLine(f, 26, 9.95, 5, 'S');
    sign(['엽기떡볶이 · 엽기오뎅 · 엽기닭볶음탕', '주먹김밥 · 계란찜 · 포장'], 26, y + 2.35, 9.52, 4.8, .5, 'S', '#c33332', '#ffffff');
    Bs(28.3, y, 15.6, .5, .45, 4.2, 0x2b2c2d); B(28.5, y + .45, 15.6, .12, .6, 4.2, red);
    for (const v of [14, 15.6, 17.2]) { f.table(27.5, y, v, .7, .7, 'S', 0xf2f2ee, { leg: 0x2b2c2d }); f.chair(26.85, y, v, 'E', red, { leg: 0x2b2c2d }); f.setting(27.5, y, v, 1); }
    f.table(24.3, y, 16.6, 1.2, .75, 'S', 0xf2f2ee, { leg: 0x2b2c2d }); for (const du of [-.3, .3]) { f.chair(24.3 + du, y, 16.6 - .62, 'S', red); f.chair(24.3 + du, y, 16.6 + .62, 'N', red); }
    f.fridge(23.5, y, 10.6, 'E'); B(25.1, y + 1.0, 11.9, .3, .3, .28, 0x2b2e2f);
    for (const v of [13.2, 16]) for (const u of [24.5, 27]) f.panel(u, y + 2.7, v, .6, .6);
    person(26.6, y, 11.1, 'S', { shirt: red }); person(26.85, y, 15.6, 'E', { sit: true }); person(28.02, y, 15.6, 'W', { sit: true });
  });
  detail('파더스 김밥', '1F', 28.7, 9.4, 34.2, 18, y, y + 3.4, () => {
    const f = fittings(F), green = 0x2f6b3f;
    f.counter(31.5, y, 12, 4.6, .6, 'S', { tex: 'tile', color: 0xf4efe0, scale: [.3, .3] }, green); kitchenLine(f, 31.5, 9.95, 4.8, 'S');
    B(32.6, y + .95, 12, 1.4, .34, .5, { tex: 'glass', color: 0xdfe9ec }); for (let k = 0; k < 5; k++) cyl(32.1 + k * .25, y + .97, 12, .045, .22, 0x1e2a22, { seg: 8 });
    sign(['파더스 김밥', '원조김밥 · 참치김밥 · 라볶이 · 우동'], 31.5, y + 2.35, 9.52, 4.8, .5, 'S', '#f4efe0', '#2f6b3f');
    for (const [u, v] of [[29.6, 14.3], [29.6, 16.4], [33.4, 14.3]]) { f.table(u, y, v, .7, 1.1, 'S', { tex: 'bw-wood', color: 0xd9c3a0 }); f.chair(u, y, v - .78, 'S', green); f.chair(u, y, v + .78, 'N', green); }
    for (const u of [30, 33]) for (const v of [13.4, 16.4]) f.panel(u, y + 2.7, v, .6, .6);
    person(30.6, y, 11.2, 'S', { shirt: 0xf2f2ee }); person(29.6, y, 14.3 + .78, 'N', { sit: true }); person(31.6, y, 13, 'N');
  });

  // ---- PICNIC STORAGE and the stationery kiosk ------------------------------
  detail('PICNIC STORAGE · 문구', '1F', 36.4, 14.4, W, 24.5, y, y + 3.4, () => {
    const f = fittings(F);
    // rolled mats, baskets and folding tables for the riverside park
    Bs(39.9, y, 16.2, .1, 2, 3.2, 0x3d4a45); for (let r = 0; r < 5; r++) B(40.15, y + .02 + r * .48, 16.2, .5, .03, 3.2, 0x55625c);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const v = 14.9 + k * .5, yy = y + .17 + r * .48, c = [0xc9562c, 0xe2b23a, 0x3f8f52, 0x2f6fb5, 0xd98aa0][(r + k) % 5]; rod([39.96, yy, v], [40.42, yy, v], .11, c, 8); B(40.42, yy - .08, v, .012, .16, .16, c); B(40.2, yy - .115, v, .05, .23, .235, 0xf2efe6); }
    f.counter(42.2, y, 15, 1.5, .5, 'S', { tex: 'bw-wood', color: 0xcbb48d }, 0x3d4a45); for (let k = 0; k < 3; k++) { B(41.4 + k * .55, y, 17.6, .46, .34, .4, 0xb58955); rod([41.2 + k * .55, y + .34, 17.6], [41.4 + k * .55, y + .6, 17.6], .012, 0x8a6a3c, 4); rod([41.6 + k * .55, y + .34, 17.6], [41.4 + k * .55, y + .6, 17.6], .012, 0x8a6a3c, 4); }
    sign(['피크닉 대여소', '돗자리 · 테이블 · 바구니'], 42.2, y + 2.2, 14.52, 1.6, .5, 'S', '#3d4a45', '#e9e4d2'); f.track(41, 15, 41, 17.6, y + 2.7, 3);
    // stationery, stamps and keys
    for (const u of [38, 39.9, 41.8]) f.shelf(u, y, 24.28, 1.8, 2.2, .32, 'N', { rows: 6, pal: [0xd94f4a, 0x3f7fd0, 0xe9c33a, 0x5aa85a, 0xf2f2ee, 0x8a5ac0, 0xf08a3c] });
    Bs(40.6, y + .93, 22.05, 3, .05, .5, 0xd8d4c8); B(41.6, y + .98, 22.2, .5, .3, .3, 0x4a4f51); for (let k = 0; k < 8; k++) cyl(39.4 + k * .12, y + .98, 22.2, .025, .07, 0x5a3a2a, { seg: 6 });
    B(36.55, y + 1.5, 23.3, .03, .9, 1.4, 0x8a6a3c); for (let k = 0; k < 24; k++) B(36.58, y + 1.15 + Math.floor(k / 6) * .2, 22.75 + (k % 6) * .2, .01, .12, .05, k % 3 ? 0xc9a23a : 0xb9bdbb);
    f.batten(40, y + 2.6, 23.2, 1.2, true); person(40.4, y, 23, 'N', { shirt: 0x6a7a8a }); person(42.3, y, 15.6, 'S');
  });

  // ---- 더감사헤어 -------------------------------------------------------------
  detail('더감사헤어', '1F', 23, 22, 30, D, y, y + 3.4, () => {
    const f = fittings(F);
    for (const v of [24.6, 27.2, 31.2, 33.8]) {
      B(29.86, y + .75, v, .03, 1.5, 1.0, { color: 0xbcd0d6, gloss: .7 }); B(29.88, y + .7, v, .02, 1.6, 1.1, 0x2d2f31); Bs(29.7, y + .72, v, .3, .04, 1.1, 0xe9dcc0);
      cyl(28.6, y, v, .26, .04, steel, { seg: 12 }); cyl(28.6, y + .04, v, .04, .38, steel, { seg: 6 }); f.part(true, 28.6, y + .42, v, f.ang('E'), 0, 0, .52, .1, .5, 0x2d2f31); f.part(false, 28.6, y + .52, v, f.ang('E'), 0, -.24, .5, .5, .08, 0x2d2f31);
      f.pendant(29.2, y + 2.8, v, .6, 0xe9dcc0, .13);
    }
    f.counter(24.6, y, 24, 1.8, .6, 'S', 0xf0ede6, 0xc9a66b, 1.05); f.monitor(24.9, y + 1.05, 24, 'N', .44); sign('더감사헤어', 24.6, y + 2.1, 22.12, 2.4, .4, 'S', null, '#2d2f31', { bold: true });
    f.sofa(23.6, y, 31.5, 2.4, 'E', 0xb9a58a); f.table(24.6, y, 31.5, .5, .9, 'S', 0xf0ede6, { h: .42 }); f.shelf(23.3, y, 35.3, 2, 1.9, .3, 'E', { rows: 5, pal: [0xf0ede6, 0xc9a66b, 0x2d2f31, 0xd9a0a0] });
    for (const u of [25, 27.4]) { Bs(u, y, 38.7, .65, .85, 1.1, 0xf2f2ee); B(u, y + .85, 38.95, .5, .12, .45, 0x2d2f31); f.part(true, u, y + .3, 37.7, 0, 0, 0, .55, .12, .7, 0x2d2f31); }
    f.plant(29.4, y, 22.6, 1.4); f.plant(23.5, y, 28.6, 1.1); for (const v of [25, 30, 35.5]) f.panel(25.5, y + 2.8, v, .6, .6);
    person(28.6, y, 27.2, 'E', { sit: true }); person(27.9, y, 27.5, 'E', { outfit: 'shirt' }); person(23.6, y, 31.2, 'E', { sit: true });
  });

  // ---- 감미옥: charcoal pork ribs -----------------------------------------
  detail('감미옥', '1F', 30, 22, W, 34.3, y, y + 3.4, () => {
    const f = fittings(F), red = 0xbf3430;
    for (const u of [33.3, 39.2]) for (const v of [26.6, 29.4, 32.2]) {
      f.grillTable(u, y, v, y + 3.05); f.setting(u, y, v, 3);
      f.chair(u - .82, y, v, 'E', red, { leg: 0x7d2320 }); f.chair(u + .82, y, v, 'W', red, { leg: 0x7d2320 }); f.chair(u, y, v + .82, 'N', red, { leg: 0x7d2320 });
    }
    // galvanised extract trunk under the dark ceiling
    for (const u of [33.3, 39.2]) { B(u, y + 2.78, 29.4, .3, .22, 7.4, 0xa8adad); } B(36.2, y + 2.78, 33.6, 6.4, .22, .3, 0xa8adad);
    f.counter(31, y, 23.2, 1.6, .6, 'E', { tex: 'bw-wood', color: 0x6b4a33 }, 0x2b2c2d, 1.05); f.monitor(31, y + 1.05, 23.2, 'W', .4);
    sign(['감미옥 · 참숯돼지갈비', '항정살 · 삼겹살 · 돼지목살'], 36.5, y + 2.25, 34.2, 5.4, .8, 'N', '#f1df9e', '#7e2521', { bold: true });
    sign(['순대국 · 육칼국수 · 만두찜'], 30.12, y + 2.1, 29, 4, .36, 'E', '#2e2f30', '#f1df9e');
    f.fridge(30.5, y, 26, 'E', '음료 · 소주'); f.fridge(30.5, y, 26.8, 'E', '반찬'); Bs(30.45, y, 32.6, .5, .9, 1.4, inox); for (let k = 0; k < 4; k++) cyl(30.45, y + .9, 32.1 + k * .32, .12, .14, inox, { seg: 10 });
    for (const [u, v] of [[33.3, 26.6], [39.2, 29.4], [39.2, 32.2], [33.3, 32.2]]) f.pendant(u + 1.3, y + 3.05, v, .75, 0x2c2f31, .18);
    f.track(31, 25, 42, 25, y + 3.05, 6); f.track(31, 33.8, 42, 33.8, y + 3.05, 6);
    for (const [u, v, s] of [[33.3, 26.6, -1], [33.3, 26.6, 1], [39.2, 29.4, 1], [39.2, 32.2, -1], [33.3, 32.2, 1]]) person(u + s * .82, y, v, s < 0 ? 'E' : 'W', { sit: true });
    person(36.3, y, 30.8, 'W', { shirt: 0x2b2c2d });
  });
  detail('감미옥 주방', '1F', 30, 34.3, W, D, y, y + 3.4, () => {
    const f = fittings(F); kitchenLine(f, 37, D - .65, 9, 'N'); f.counter(36.5, y, 34.8, 2.6, .55, 'S', inox, 0xcfd3d2, .98);
    Bs(42.5, y, 36.8, .8, 1.9, 1.4, inox); Bs(31, y, 38.6, 1.2, .85, .7, inox); f.shelf(33.5, y, 34.6, 2.2, 1.9, .4, 'S', { rows: 4, body: 0xb9bdbb, pal: [0xdedfd5, 0xc9a23a, 0x7a8a5a] });
    for (const u of [33, 39]) f.batten(u, y + 2.6, 36.8, 1.2, true); person(37.4, y, 38.2, 'S', { shirt: 0xf2f2ee });
  });
}
