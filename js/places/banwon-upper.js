// 반원상가 2F fit-out. The trades are the ones on the outside signs (비에이블
// 스터디카페, 이비인후과, 탑스터디 학원, 반원 태권도 · 줄넘기, 반원 E&I 피아노) plus
// 고운결에스테틱 from the OSM points. Each is placed behind its own sign where the
// sign side is known; room sizes and all furniture are estimates.
import { W, D, F2, steel } from './banwon-frame.js';
import { fittings, washrooms } from './banwon-fitting.js';

export function upperFloor(F) {
  const { K, P, B, Bs, wall, hp, sign, cyl, rod, person, detail, poly } = F;
  const y = F2, oak = { tex: 'bw-wood', color: 0xc5ab7a }, white = 0xf2f1ec;
  const head = (text, u, v, face, w, bg = '#e8e0ca', fg = '#49372c') => sign(text, u, y + 2.5, v, w, .32, face, bg, fg, { bold: true });

  detail('반원상가 2층 통로', '2F', 0, 0, W, D, y, y + 3.4, () => {
    const f = fittings(F);
    for (let u = 2.5; u < W - 1; u += 3.2) if (Math.abs(u - 21) > 2.2) f.panel(u, y + 2.75, 20, 1.2, .3);
    for (let v = 2; v < 30; v += 3.2) f.panel(21, y + 2.75, v, .3, 1.2);
    for (const [u, w, name, bg, fg] of [[2.6, 1.4, '이비인후과', '#e8eee7', '#33645d'], [13.3, .95, null], [17.1, .95, null], [31.4, 2.2, '비에이블 스터디카페', '#3a2f28', '#f1e2c4']]) { f.lining(u, y, 18, 'u', w, w < 1 ? 2.1 : 2.3); if (name) head(name, u, 18.1, 'S', w + 1.4, bg, fg); }
    for (const [u, w, name, bg, fg] of [[5.1, 1.8, '탑스터디 학원', '#24406e', '#ffffff'], [14.1, 1.8, '반원 태권도 · 줄넘기', '#b9302b', '#ffffff'], [33, 1.8, '반원 E&I 피아노', '#eee8d9', '#303d38']]) { f.lining(u, y, 22, 'u', w, 2.3); head(name, u, 21.9, 'N', w + 1.6, bg, fg); }
    f.lining(19, y, 4.2, 'v', 1.6, 2.3); head('이비인후과 접수', 19.1, 4.2, 'E', 2.4, '#e8eee7', '#33645d');
    f.lining(23, y, 26.5, 'v', 1.6, 2.3); head('고운결에스테틱', 22.9, 26.5, 'W', 2.6, '#f1e6e0', '#8a5a5a');
    sign('화장실', 15.2, y + 2.5, 18.1, 1.3, .3, 'S', '#ecebe0', '#3d514b'); sign('남', 13.3, y + 2.25, 18.1, .3, .3, 'S', '#2f5f9a', '#fff'); sign('여', 17.1, y + 2.25, 18.1, .3, .3, 'S', '#b24a5c', '#fff');
    sign('2F', 21, y + 2.2, 29.9, .5, .3, 'N', '#2b3337', '#f3f1e8'); B(22.5, y + 1.0, 30.06, .12, .22, .02, steel);
    for (const [a, b, c, d] of [[.3, 18.09, 1.8, 18.09], [3.4, 18.09, 5, 18.09], [11.4, 18.09, 12.75, 18.09], [13.85, 18.09, 16.55, 18.09], [17.65, 18.09, 18.9, 18.09], [22.91, 22.2, 22.91, 25.6], [.3, 21.91, 4, 21.91], [6.2, 21.91, 13, 21.91], [15.2, 21.91, 18.9, 21.91], [23.2, 18.09, 30.1, 18.09], [32.7, 18.09, W - .2, 18.09], [23.2, 21.91, 31.9, 21.91], [34.1, 21.91, W - .2, 21.91], [22.91, .3, 22.91, 17.9], [19.09, .3, 19.09, 3.3], [19.09, 5.1, 19.09, 17.9], [19.09, 22.2, 19.09, 30], [22.91, 27.5, 22.91, 30]]) f.skirting(a, b, c, d, y);
    // bench, water dispenser, notice board, window seat at the north end
    Bs(27.5, y + .42, 18.4, 2.2, .05, .4, oak); for (const d of [-.9, .9]) B(27.5 + d, y, 18.4, .05, .42, .34, 0x3c4245);
    Bs(22.62, y, 16.6, .34, 1.15, .36, 0xe6e9eb); B(22.44, y + .8, 16.6, .02, .16, .2, 0x2d3337); cyl(22.62, y + 1.15, 16.6, .13, .32, { tex: 'glass', color: 0x9fd0ea }, { seg: 10 });
    B(19.12, y + 1.0, 12, .04, 1.0, 2.4, 0x7a5a3c); sign(['2층 안내', '스터디카페 24시 · 이비인후과 평일 야간진료', '학원 · 태권도 · 피아노 수강생 모집'], 19.15, y + 1.5, 12, 2.2, .8, 'E', '#f3f1e8', '#2b3337');
    Bs(21, y + .45, .5, 2.6, .06, .5, oak); f.plant(19.5, y, .6, 1.2); f.plant(40.6, y, 21.5, 1.1); f.plant(.6, y, 21.5, 1.0);
    person(8, y, 20.3, 'E'); person(26.4, y, 19.6, 'W'); person(21.2, y, 12.5, 'N'); person(27.3, y, 18.4, 'S', { sit: true });
    washrooms(F, f, y);
  });

  // ---- 비에이블 스터디카페: lounge by the door, carrels beyond --------------
  detail('비에이블 스터디카페 라운지', '2F', 23, 13, W, 18, y, y + 3.4, () => {
    const f = fittings(F);
    Bs(28.5, y, 17.5, .5, 1.5, .4, 0x2f3336); B(28.5, y + .95, 17.28, .34, .46, .02, { tex: 'emit', color: 0xa9d3e6 }); sign('무인 키오스크', 28.5, y + 1.62, 17.28, .46, .12, 'N', null, '#f1e2c4');
    f.counter(25.6, y, 17.3, 4.2, .6, 'N', { tex: 'bw-wood', color: 0x7a5a3c }, 0x2f3336, .95); B(24.3, y + .95, 17.3, .4, .5, .4, 0x2b2e2f); B(25.2, y + .95, 17.3, .3, .4, .3, inoxish); for (let k = 0; k < 6; k++) cyl(26 + k * .16, y + .95, 17.35, .04, .1, 0xf2f1ec, { seg: 8 });
    sign(['셀프 카페', '커피 · 차 · 간식'], 25.6, y + 2.2, 17.88, 2.6, .44, 'N', '#3a2f28', '#f1e2c4');
    for (const [u, v] of [[35, 16], [38, 16], [41, 16]]) { f.roundTable(u, y, v, .42, oak, .72); f.chair(u - .7, y, v, 'E', 0x4f5a55); f.chair(u + .7, y, v, 'W', 0x4f5a55); f.pendant(u, y + 3, v, .8, 0x3a2f28, .2); }
    // book and locker wall dividing the lounge from the quiet room, with a gap on the door axis
    for (const [a, b] of [[23.4, 29.2], [33.6, 42.6]]) { for (let u = a + .6; u < b; u += 1.2) { f.shelf(u, y, 13.67, 1.2, 1.9, .34, 'S', { rows: 5, body: 0x5b4636, pal: [0x9f6d52, 0x718c85, 0xc1ae72, 0x4f6f96, 0xd9d4c8] }); f.shelf(u, y, 13.33, 1.2, 1.9, .34, 'N', { rows: 4, body: 0x5b4636, pal: [0x6b5a4a, 0x8a7a66, 0x4f5a55] }); } }
    sign(['열람실', '정숙'], 31.4, y + 2.45, 13.5, 1.6, .4, 'S', '#3a2f28', '#f1e2c4', { twoSided: true });
    f.sofa(32.9, y, 15.1, 2, 'W', 0x6b5a4a); f.plant(33.3, y, 17.4, 1.3);
    f.track(24, 15.6, 42.5, 15.6, y + 3, 9);
    person(35 - .7, y, 16, 'E', { sit: true }); person(41 + .7, y, 16, 'W', { sit: true }); person(27, y, 16.4, 'S');
  });
  detail('비에이블 스터디카페 열람실', '2F', 23, 0, W, 13.3, y, y + 3.4, () => {
    const f = fittings(F), seats = [];
    const carrel = (u, v, face) => {                                             // desk with side screens, shelf light, chair
      const p = f.ang(face);
      f.part(true, u, y + .72, v, p, 0, 0, 1.1, .035, .58, oak); f.part(false, u, y, v, p, 0, .27, 1.1, 1.25, .03, 0xd7d1bb);
      for (const r of [-.55, .55]) f.part(false, u, y, v, p, r, 0, .03, 1.25, .58, 0xd7d1bb);
      f.part(false, u, y + 1.1, v, p, 0, .18, 1.04, .03, .2, 0xd7d1bb); f.part(false, u, y + 1.08, v, p, 0, .16, .7, .015, .05, { tex: 'emit', color: 0xfff0cf });
      const [cu, cv] = f.at(u, v, p, 0, -.62); f.chair(cu, y, cv, face, 0x4f5a55); seats.push([cu, cv, face]);
    };
    // window rows facing north and east, two back-to-back rows in the room
    for (let u = 24.2; u < 42.3; u += 1.22) carrel(u, .75, 'N');
    for (const row of [4.6, 9.6]) for (let u = 24.2; u < 42.3; u += 1.22) { if (Math.abs(u - 29.7) < .95 || Math.abs(u - 36.4) < .95 || Math.abs(u - 33) < .75) continue; carrel(u, row - .3, 'S'); carrel(u, row + .3, 'N'); }
    for (const v of [3, 12]) f.track(24, v, 42.5, v, y + 3, 10); f.track(24, 7.1, 42.5, 7.1, y + 3, 10);
    for (const k of [1, 4, 9, 12, 17, 22, 26, 31, 35, 38]) { const s = seats[k]; if (s) person(s[0], y, s[1], s[2], { sit: true }); }
    sign(['이용 안내', '통화는 라운지에서', '자리 비울 때 소지품 주의'], 23.12, y + 1.6, 11.6, 1.6, .7, 'E', '#3a2f28', '#f1e2c4');
  });

  // ---- 이비인후과 ---------------------------------------------------------
  detail('이비인후과', '2F', 0, 0, 19, 18, y, y + 3.4, () => {
    const f = fittings(F), mint = 0x8fb8ae;
    f.counter(16.3, y, 2.2, 3.6, .65, 'S', white, mint, 1.05); f.monitor(15.6, y + .78, 2.0, 'N'); f.monitor(17.2, y + .78, 2.0, 'N'); f.chair(15.6, y, 1.4, 'S', 0x33495e); f.chair(17.2, y, 1.4, 'S', 0x33495e);
    sign(['접수 · 수납'], 16.3, y + 2.3, .16, 2.4, .34, 'S', '#33645d', '#ffffff', { bold: true }); f.shelf(16.3, y, .35, 3.6, 2, .32, 'S', { rows: 5, body: white, pal: [0xd9e6f2, 0xe9e4d8, 0xbcd0d6, 0xf2d9d9] });
    for (const v of [4.4, 6.6]) { f.sofa(10.6, y, v, 2.4, 'N', mint); f.sofa(13.6, y, v, 2.4, 'N', mint); }
    f.tv(12.1, y + 1.45, .15, 'S', 1.4, '진료 순서 안내', '#33645d'); f.table(8.2, y, 7.6, .5, .9, 'S', white, { h: .45 }); f.plant(18.4, y, 8.1, 1.3); f.plant(7.4, y, .6, 1.1);
    // treatment bay with nebuliser stations along the road windows
    Bs(6.9, y, 4.3, .06, 2.0, 8.3, 0xe3e8e4); sign('호흡기 치료실', 6.94, y + 1.9, 2.4, 2.2, .3, 'E', '#e8eee7', '#33645d');
    Bs(.55, y + .74, 4.2, .5, .04, 7.4, white); for (const v of [1.2, 2.9, 4.6, 6.3]) { B(.5, y + .78, v, .3, .22, .3, 0xd9e6f2); rod([.6, y + 1.0, v], [1.0, y + 1.15, v + .2], .012, 0x9fb7c0, 4); f.chair(1.35, y, v, 'W', mint); Bs(.9, y, v + .85, 1.2, 1.5, .03, 0xe3e8e4); }
    f.chair(5.9, y, 2, 'W', mint); f.chair(5.9, y, 2.8, 'W', mint);
    // audiometry booth and injection room on the west passage
    Bs(1.25, y, 12, 2.1, 2.2, .06, 0xe3e8e4); Bs(1.2, y, 10.4, 1.9, 2.1, 2.6, 0xcfd6d2, { skip: [] }); B(2.16, y + 1.1, 10.4, .02, .7, .9, { tex: 'glass', color: 0x9fb7c0 }); sign('청력검사실', 2.18, y + 1.95, 10.4, 1.3, .2, 'E', '#33645d', '#ffffff');
    Bs(1.0, y, 15.2, 1.9, .55, .75, mint); B(1.0, y + .55, 15.2, 1.9, .06, .78, white); sign('주사실', .12, y + 1.9, 15.2, 1, .24, 'E', '#33645d', '#ffffff'); f.shelf(.35, y, 13.4, 1.6, 1.8, .34, 'E', { rows: 5, body: white, pal: [0xd9e6f2, 0xf2f2ee, 0xbcd0d6] });
    // consulting room: desk, ENT unit with its lamp arm and endoscope screen
    f.desk(16.6, y, 10.4, 1.8, .8, 'N', oak, white); f.monitor(16.9, y + .735, 10.5, 'N'); f.chair(16.6, y, 9.7, 'S', 0x33495e);
    Bs(13.4, y, 12.9, .9, 1.3, .6, 0xdfe6e4); B(13.4, y + 1.3, 12.9, .5, .4, .06, 0x15191c); B(13.4, y + 1.33, 12.86, .44, .34, .01, { tex: 'emit', color: 0xd9a0a0 }); rod([13.8, y + 1.3, 12.9], [14.3, y + 1.75, 12.4], .016, steel, 5); cyl(14.3, y + 1.68, 12.4, .07, .08, steel, { seg: 8 });
    cyl(14.6, y, 11.7, .28, .05, steel, { seg: 12 }); cyl(14.6, y + .05, 11.7, .05, .4, steel, { seg: 6 }); f.part(true, 14.6, y + .45, 11.7, f.ang('N'), 0, 0, .55, .1, .55, 0x4a7c74); f.part(false, 14.6, y + .55, 11.7, f.ang('N'), 0, -.26, .5, .65, .08, 0x4a7c74);
    sign('진료실', 15.3, y + 2.45, 8.82, 1, .26, 'N', '#33645d', '#ffffff'); f.lining(15.3, y, 8.7, 'u', 1.2, 2.2); f.lining(2.6, y, 8.7, 'u', 1.4, 2.3);
    for (const [u, v] of [[3.5, 2.5], [3.5, 6.2], [10, 2], [10, 6], [14.5, 4.5], [2.5, 13], [2.5, 16.3], [15, 11.5]]) f.panel(u, y + 2.7, v, .6, .6);
    person(15.6, y, 1.4, 'S', { sit: true, shirt: 0xe9d9e0 }); person(10.2, y, 4.4, 'N', { sit: true }); person(13.9, y, 6.6, 'N', { sit: true }); person(1.35, y, 2.9, 'W', { sit: true }); person(16.6, y, 9.7, 'S', { sit: true, shirt: 0xf2f2ee }); person(14.6, y, 11.7, 'N', { sit: true });
  });

  // ---- 탑스터디 학원 ---------------------------------------------------------
  detail('탑스터디 학원', '2F', 0, 22, 9.1, D, y, y + 3.4, () => {
    const f = fittings(F), navy = 0x24406e;
    f.counter(2.1, y, 23.6, 2.6, .6, 'E', white, navy, 1.05); f.monitor(2.1, y + 1.05, 23.3, 'W', .44); f.chair(1.2, y, 23.6, 'E', 0x33495e);
    sign(['탑스터디 학원', '초 · 중 · 고 수학 · 영어'], .14, y + 1.9, 23.8, 2.6, .6, 'E', '#24406e', '#ffffff', { bold: true });
    for (const [a, b] of [[.2, 6.5], [8.1, 8.95]]) wall(a, 25.7, b, 25.7, y, y + 2.7, { mat: 'glass', thick: .05 }); for (const u of [.2, 2.3, 4.4, 6.5, 8.1]) B(u, y, 25.7, .05, 2.7, .07, 0x8d9395); B(4.6, y + 2.7, 25.7, 8.8, .06, .07, 0x8d9395);
    for (const [a, b] of [[.2, 3.2], [4.6, 8.95]]) wall(a, 33.7, b, 33.7, y, y + 2.7, { mat: white, thick: .1 });
    B(6.6, y + .95, 33.62, 3.4, 1.2, .03, 0xf7f7f3); B(6.6, y + .9, 33.6, 3.5, .04, .08, 0x8d9395); sign(['오늘의 진도', '이차함수 그래프 · 꼭짓점'], 6.3, y + 1.75, 33.6, 2.4, .5, 'N', null, '#24406e');
    for (const v of [27.3, 29.1, 30.9]) for (const u of [1.5, 3.8, 7.7]) { f.table(u, y, v, 1.3, .5, 'S', white, { leg: 0x8d9395 }); for (const du of [-.32, .32]) f.chair(u + du, y, v - .5, 'S', navy); }
    for (let u = 1; u < 8.7; u += 1.25) { f.desk(u, y, 38.85, 1.15, .55, 'N', oak, 0xd7d1bb); Bs(u + .6, y, 38.85, .03, 1.2, .6, 0xd7d1bb); if (Math.abs(u - 6.3) > .6) f.chair(u, y, 38.2, 'S', 0x4f5a55); }
    sign('자습실', 3.9, y + 2.2, 33.76, 1, .26, 'S', '#24406e', '#ffffff'); f.shelf(.35, y, 35.6, 2.4, 1.9, .32, 'E', { rows: 5, body: white, pal: [0x24406e, 0xd94f4a, 0xe9c33a, 0xf2f2ee, 0x5aa85a] });
    for (const u of [2.5, 6.8]) for (const v of [24, 27.5, 30.5, 36.5]) f.panel(u, y + 2.7, v, 1.2, .3);
    person(1.2, y, 23.6, 'E', { sit: true }); person(5.6, y, 32.6, 'N', { outfit: 'shirt' });
    for (const [u, v] of [[1.5 - .32, 27.3], [3.8 + .32, 27.3], [7.7 - .32, 29.1], [1.5 + .32, 30.9], [3.8 - .32, 29.1]]) person(u, y, v - .5, 'S', { sit: true }); person(2.25, y, 38.2, 'S', { sit: true });
  });

  // ---- 반원 태권도 · 줄넘기 --------------------------------------------------
  detail('반원 태권도 · 줄넘기', '2F', 9.1, 22, 19, D, y, y + 3.4, () => {
    const f = fittings(F), red = 0xb9302b, blue = 0x2f5f9a;
    hp({ tex: 'bw-wood', color: 0xd9c3a0 }, 9.2, 22.1, 18.95, 24.6, y + .012);                                // shoes-off strip inside the door
    Bs(17.2, y, 22.35, 3.2, 1.3, .36, oak); for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) B(15.8 + k * .4, y + .08 + r * .42, 22.42, .3, .12, .26, [0x2b2e2f, 0xf2f2ee, red, blue, 0x8a8f90][(r * 3 + k) % 5]);
    f.desk(10.6, y, 23.2, 1.5, .7, 'W', oak, white); f.chair(9.9, y, 23.2, 'E', 0x2b2e2f); f.monitor(10.6, y + .735, 23.4, 'W', .44);
    B(18.86, y + .15, 31.5, .02, 2.1, 12.5, { color: 0xbcd0d6, gloss: .7 }); for (let v = 25.3; v < 38; v += 2.08) B(18.84, y + .15, v, .03, 2.1, .04, 0x8d9395); rod([18.7, y + .95, 25.4], [18.7, y + .95, 37.6], .022, oak, 6);
    for (const [u, v] of [[12.6, 28], [12.6, 34]]) Bs(u, y, v, .62, 1.6, .62, blue);                           // padded columns
    for (const u of [10.2, 11.5, 14, 15.3, 16.6]) { cyl(u, y, 38.4, .3, .22, 0x2b2e2f, { seg: 12, solid: true }); cyl(u, y + .22, 38.4, .18, 1.35, u > 13 ? red : blue, { seg: 12 }); cyl(u, y + 1.57, 38.4, .12, .12, 0x2b2e2f, { seg: 10 }); }
    sign(['반원 태권도 · 줄넘기', '예의 · 인내 · 극기'], 14, y + 2.55, D - .14, 6, .6, 'N', '#f2f1ec', '#b9302b', { bold: true });
    B(9.25, y + 1.4, 30, .03, 1.1, 3.6, 0x3a2f28); for (let k = 0; k < 9; k++) B(9.28, y + 1.5, 28.4 + k * .4, .02, .8, .1, [0xf2f2ee, 0xe9c33a, 0x3f8f52, blue, red, 0x8a5a3c, 0x2b2e2f, 0x2b2e2f, 0x2b2e2f][k]);
    B(9.25, y + 1.5, 35.5, .03, .9, 2.2, oak); for (let k = 0; k < 10; k++) { rod([9.3, y + 2.3, 34.6 + k * .2], [9.3, y + 1.45, 34.6 + k * .2], .008, [red, blue, 0xe9c33a, 0x3f8f52][k % 4], 4); }
    for (const [u, v] of [[11, 26], [15.5, 26], [11, 31], [15.5, 31], [11, 36], [15.5, 36]]) f.batten(u, y + 3.1, v, 1.25, true);
    for (const [u, v, face] of [[11.5, 27.5, 'S'], [13.8, 27.6, 'S'], [16, 27.5, 'S'], [11.6, 30.2, 'S'], [14.2, 30.4, 'S'], [16.4, 30.1, 'S']]) person(u, y, v, face, { shirt: 0xf5f5f2, pants: 0xf5f5f2, h: 1.32 + (u * 7 % 3) * .06 });
    person(14, y, 33.4, 'N', { shirt: 0xf5f5f2, pants: 0xf5f5f2 }); person(9.9, y, 23.2, 'E', { sit: true });
  });

  // ---- 고운결에스테틱 ---------------------------------------------------------
  detail('고운결에스테틱', '2F', 23, 22, 30, D, y, y + 3.4, () => {
    const f = fittings(F), rose = 0xd9b3a8, linen = 0xf1e6e0;
    f.counter(24.7, y, 24, 1.9, .6, 'S', linen, 0xb98a7a, 1.05); f.monitor(24.9, y + 1.05, 24, 'N', .44); sign('고운결에스테틱', 26.4, y + 2.1, 22.12, 2.6, .36, 'S', null, '#8a5a5a', { bold: true });
    f.sofa(27.8, y, 23.2, 2, 'S', rose); f.table(27.8, y, 24.5, .9, .5, 'S', white, { h: .42 }); f.shelf(29.7, y, 25.4, 2, 1.9, .3, 'W', { rows: 5, body: linen, pal: [0xf2f2ee, rose, 0xc9a66b, 0xb9d0c0] });
    for (const v of [28.4, 31.9, 35.4]) {                                         // treatment cubicles behind curtains
      wall(25.6, v - 1.65, 29.85, v - 1.65, y, y + 2.3, { mat: linen, thick: .08 });
      Bs(27.9, y, v, 1.9, .62, .72, white); B(27.9, y + .62, v, 1.92, .08, .74, rose); B(28.7, y + .7, v, .3, .08, .4, white);
      f.stool(27.6, y, v - .75, 0x8a5a5a); Bs(29.5, y, v - 1.1, .45, .85, .45, white); cyl(29.5, y + .85, v - 1.1, .12, .3, steel, { seg: 8 });
      for (let k = 0; k < 9; k++) B(25.62, y + .2, v - 1.5 + k * .2, .03, 2.05, .16, k % 2 ? 0xe6d3ca : 0xf1e6e0); rod([25.62, y + 2.27, v - 1.6], [25.62, y + 2.27, v + .3], .012, steel, 4);
      f.pendant(27.9, y + 2.7, v, .5, linen, .16, 0xffd9b0);
    }
    wall(25.6, 37.05, 29.85, 37.05, y, y + 2.3, { mat: linen, thick: .08 }); f.shelf(27.7, y, 38.9, 3.4, 1.9, .34, 'N', { rows: 4, body: linen, pal: [0xf2f2ee, 0xe6d3ca, 0xd9d4c8] });
    f.plant(23.5, y, 22.6, 1.3); f.plant(23.6, y, 38.6, 1.1); for (const v of [24, 29, 34]) f.panel(24.4, y + 2.7, v, .6, .6);
    person(24.7, y, 23.4, 'S', { shirt: 0xf1e6e0 }); person(27.3, y, 23.2, 'S', { sit: true });
  });

  // ---- 반원 E&I 피아노 --------------------------------------------------------
  detail('반원 E&I 피아노', '2F', 30, 22, W, D, y, y + 3.4, () => {
    const f = fittings(F), black = { color: 0x111214, gloss: .7 };
    const upright = (u, v, face) => { const p = f.ang(face); f.part(true, u, y, v, p, 0, -.18, 1.45, 1.22, .34, black); f.part(false, u, y + .62, v, p, 0, .1, 1.45, .12, .3, black); f.part(false, u, y + .745, v, p, 0, .12, 1.25, .012, .16, 0xf5f5f0); f.part(false, u, y + .757, v, p, 0, .08, 1.25, .012, .08, 0x18191b);
      f.part(false, u, y + 1.0, v, p, 0, 0, .5, .3, .02, 0xf2efe6); for (const r of [-.66, .66]) f.part(false, u, y, v, p, r, .14, .1, .62, .22, black); f.part(true, u, y + .44, v, p, 0, .62, .7, .08, .34, 0x2b2c2d); for (const r of [-.28, .28]) f.part(false, u, y, v, p, r, .62, .05, .44, .26, 0x18191b); };
    // five practice booths along the park windows, glazed fronts
    for (let k = 0; k <= 5; k++) wall(40.3, 25.3 + k * 2.4, W - .15, 25.3 + k * 2.4, y, y + 2.6, { mat: 0xefe9dc, thick: .1 });
    wall(40.3, 25.3, 40.3, 37.3, y, y + 2.6, { mat: 'glass', thick: .05, openings: [0, 1, 2, 3, 4].map(k => ({ at: 1.2 + k * 2.4, w: .95, y0: y, y1: y + 2.15 })) });
    for (let k = 0; k < 5; k++) { const v = 26.5 + k * 2.4; upright(42.1, v - .55, 'S'); sign(`${k + 1}번 연습실`, 40.26, y + 2.35, v, .9, .16, 'W', '#eee8d9', '#303d38'); B(40.3, y + 2.15, v, .07, .06, 1.0, 0x8a6a3c); f.panel(41.7, y + 2.6, v, .6, .6); }
    B(40.3, y + 2.6, 31.3, .07, .06, 12, 0x8a6a3c);
    // grand piano in the hall: curved case on three legs, lid propped
    const gp = [[33.2, 29.2], [34.75, 29.2], [34.75, 30.5], [34.5, 31.3], [33.9, 31.75], [33.45, 31.6], [33.2, 31]];
    K.prism(poly(gp), y + .62, y + .96, { mat: black }); for (const [u, v] of [[33.4, 29.4], [34.55, 29.4], [33.8, 31.4]]) cyl(u, y, v, .05, .62, 0x111214, { seg: 8 });
    B(33.97, y + .7, 29.08, 1.5, .03, .22, 0xf5f5f0); B(33.97, y + .715, 29.03, 1.5, .03, .1, 0x18191b); F.Q2(black, [[33.2, y + .97, 29.5], [33.2, y + .97, 31], [34.75, y + 1.75, 31], [34.75, y + 1.75, 29.5]], [-.4, .9, 0]); rod([34.3, y + .96, 30.2], [34.6, y + 1.66, 30.2], .012, 0xc9a23a, 4);
    Bs(33.97, y + .44, 28.55, .8, .08, .36, 0x2b2c2d); for (const d of [-.3, .3]) B(33.97 + d, y, 28.55, .05, .44, .28, 0x18191b);
    f.counter(31.6, y, 23.8, 2.2, .6, 'E', { tex: 'bw-wood', color: 0x8a6a3c }, 0xefe9dc, 1.05); f.chair(30.8, y, 23.8, 'E', 0x33495e); sign(['반원 E&I 피아노', '피아노 · 바이올린 · 이론'], 30.14, y + 1.95, 24.6, 3, .6, 'E', '#eee8d9', '#303d38', { bold: true });
    Bs(37, y + .42, 22.5, 3, .05, .4, oak); for (const d of [-1.3, 1.3]) B(37 + d, y, 22.5, .05, .42, .34, 0x3c4245);
    // theory corner: low tables, music stands, wall of trophies and a staff chart
    for (const u of [31.8, 34]) { f.table(u, y, 36.4, 1.4, .7, 'S', oak, { h: .62 }); for (const du of [-.35, .35]) { f.stool(u + du, y, 35.8, 0xd9a35c, .38); f.stool(u + du, y, 37, 0xd9a35c, .38); } }
    for (const u of [36.8, 38]) { rod([u, y, 33.8], [u, y + 1.1, 33.8], .012, 0x2b2c2d, 4); B(u, y + 1.05, 33.82, .45, .32, .02, 0x2b2c2d, { turn: 0 }); for (let k = 0; k < 3; k++) rod([u, y + .25, 33.8], [u + Math.cos(k * 2.1) * .25, y, 33.8 + Math.sin(k * 2.1) * .25], .008, 0x2b2c2d, 4); }
    B(35, y + 1.2, D - .14, 4, 1.1, .03, 0xf7f7f3); for (let k = 0; k < 5; k++) B(35, y + 1.45 + k * .1, D - .16, 3.6, .008, .01, 0x2b2c2d); sign('음악 이론', 35, y + 2.0, D - .17, 1.2, .2, 'N', null, '#303d38');
    f.shelf(30.3, y, 31.5, 2.4, 1.8, .32, 'E', { rows: 4, body: 0x8a6a3c, pal: [0xc9a23a, 0xd8d4c8, 0xb9bdbb, 0xe9c33a] });
    for (const [u, v] of [[32, 24], [36, 24], [33.5, 28.5], [36.5, 31.5], [32, 34.5], [36.5, 37]]) f.pendant(u, y + 2.8, v, .5, 0xefe9dc, .18);
    person(30.8, y, 23.8, 'E', { sit: true }); person(42.1, y, 26.5 + .07, 'N', { sit: true, h: 1.35 }); person(42.1, y, 31.3 + .07, 'N', { sit: true, h: 1.4 }); person(35.2, y, 28.5, 'W', { outfit: 'cardigan' }); person(37.2, y, 22.5, 'S', { sit: true });
  });
}
const inoxish = { color: 0xb9bdbb, gloss: .5 };
