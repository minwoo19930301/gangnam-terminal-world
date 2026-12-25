// 반포쇼핑타운: ground-floor trades and the few upper shops. A neighbourhood
// arcade's mix (반찬, 떡, 정육, 세탁, 수선, 이불, 부동산 …) from the brief; only
// the named tenants are sourced, and every layout is an estimate.
//
// Layout rule: goods along the two party walls, counter along one of them,
// the middle of the room open from the corridor door to the street door.
import { EMIT, STEEL, STEEL_DARK, ALU } from './banpo_shoppingtown-materials.js';
import * as Fx from './banpo_shoppingtown-furniture.js';
import { finishFloor, lightGrid, wallBand, wallFace, blinds } from './banpo_shoppingtown-fitouts.js';

const WHITE = 0xf1f0ea, BLACK = 0x23272a;
const farZ = R => R.street ? R.depth - 1.5 : R.depth - 0.12;           // goods stop short of the shop window
const streetX = R => R.sx;                                               // street door in room coordinates

// Shelving along a party wall between z0 and z1, in units of at most 2 m.
function wallShelves(R, side, z0, z1, o = {}) {
  const d = o.d ?? 0.38, x = side === 'L' ? 0.07 + d / 2 : R.w - 0.07 - d / 2, len = z1 - z0;
  if (len < 0.7) return;
  const n = Math.max(1, Math.round(len / 1.9)), unit = len / n;
  for (let i = 0; i < n; i++) Fx.shelving(R.sub(x, z0 + (i + 0.5) * unit, side === 'L' ? 'x+' : 'x-'), unit - 0.03, { d, ...o });
}
// Counter along the right party wall with its till; returns where staff stand.
function sideCounter(R, o = {}) {
  const len = Math.min(o.len ?? 1.9, R.depth - 3.6), z = (o.z0 ?? (R.street ? 1.9 : 0.5)) + len / 2, x = R.w - 0.98;
  Fx.counter(R.sub(x, z, 'x-'), len, { front: o.front ?? 'bst-oak', top: o.top ?? 0xe9e5da, h: o.h ?? 1.0, raised: o.raised ?? true });
  Fx.pos(R.sub(x + 0.05, z - len / 2 + 0.4, 'x+'), 0, o.raised === false ? (o.h ?? 1.0) : 0.72);
  if (o.staff !== false) R.person(R.w - 0.36, z + 0.1, 'x-', o.staffLook || {});
  return { x, z, len, z1: z + len / 2 };
}
// Low displays right behind the shop window, either side of the street door.
function windowDisplay(R, draw) {
  if (!R.street) return;
  const sx = streetX(R);
  for (const [x0, x1] of [[0.25, sx - 1.15], [sx + 1.15, R.w - 0.25]]) if (x1 - x0 > 0.8) draw(R.sub((x0 + x1) / 2, R.depth - 0.42, 'z+'), x1 - x0);
}
// Gondolas down the two halves of a wide shop.
function islands(R, z0, z1, o = {}) {
  if (R.w < 6.6 || z1 - z0 < 2) return;
  const len = Math.min(2.6, z1 - z0);
  for (const x of [R.w / 4 + 0.15, R.w * 3 / 4 - 0.15]) for (let z = z0 + len / 2; z + len / 2 <= z1 + 0.01; z += len + 1.0) Fx.gondola(R.sub(x, z, 'x+'), len, o);
}
const stackBoxes = (T, w, palette, rows = 2) => { for (let r = 0; r < rows; r++) for (let i = 0; i < Math.floor(w / 0.34); i++) T.box(-w / 2 + 0.17 + i * 0.34, 0.42 + r * 0.2, 0, 0.3, 0.18, 0.3, palette[(i + r * 2) % palette.length]); };

function retail(R, o = {}) {
  finishFloor(R, o.floor ?? 'bst-vinyl-cream'); lightGrid(R, { tone: o.tone ?? EMIT.day, kind: o.light ?? 'troffer' });
  const end = farZ(R), c = o.counter === false ? null : sideCounter(R, o.counterStyle);
  wallShelves(R, 'L', 0.3, end, o.shelf); wallShelves(R, 'R', c ? c.z1 + 0.15 : 0.3, end, o.shelf);
  if (!R.street && R.front.style === 'solid') wallShelves(R, 'R', 0.3, c ? Math.max(0.3, c.z - c.len / 2 - 0.1) : 0.3, o.shelf);
  if (o.islands !== false) islands(R, 2.0, end - 0.3, o.gondola);
  blinds(R);
  return c;
}

const SHOPS = {
  convenience(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf4f4f0 }); lightGrid(R, { tone: EMIT.cool, step: 2.2 });
    const end = farZ(R), c = sideCounter(R, { front: 0x2a7bb0, top: 0xf2f2ee, len: 2.4 });
    // Drinks wall, snack gondolas, ramen and instant food by the till.
    for (let z = 0.75; z + 0.7 < end; z += 1.3) Fx.cooler(R.sub(0.42, z + 0.3, 'x+'), 2, { header: 0x2a7bb0 });
    wallShelves(R, 'R', c.z1 + 0.15, end, { rows: 6 }); islands(R, 2.1, end - 0.2);
    R.box(c.x - 0.1, 1.0, c.z + 0.5, 0.4, 0.42, 0.5, 0xd9d9d4); R.box(c.x - 0.32, 1.02, c.z + 0.5, 0.01, 0.36, 0.44, { tex: 'glass', color: 0xf0d9a8 });
    R.box(R.w - 0.3, 1.05, c.z - 0.2, 0.4, 0.3, 0.5, 0x2d3133); R.sign('GS25', R.w - 0.075, 2.3, c.z, 1.6, 0.4, 'x-', { bg: '#187caa', fg: '#ffffff' });
    R.sign(['택배 · 공과금', '교통카드 충전'], R.w - 0.075, 1.75, c.z + 0.6, 0.8, 0.34, 'x-', { bg: '#f6f6ed', fg: '#187caa' });
    windowDisplay(R, (T, w) => { T.solid(0, 0, 0, Math.min(w, 1.6), 0.4, 0.4, 0xe9e9e4); stackBoxes(T, Math.min(w, 1.6), [0xd9483b, 0xf0c33c, 0x2f78b7]); });
    Fx.atm(R.sub(0.45, 0.42, 'z+'), 'ATM');
    R.person(R.w * 0.36, end - 0.9, 'x-');
  },
  pharmacy(R) {
    const c = retail(R, { floor: { tex: 'bst-upper-tile', color: 0xf6f6f2 }, shelf: { body: 0xf4f4ef, rows: 6 }, counterStyle: { front: 0xf4f4ef, top: 0xdfe9e4, staffLook: { shirt: 0xf4f4f0 } }, islands: false });
    R.box(R.w - 0.075, 1.95, c.z, 0.02, 0.5, 0.5, 0x1f7a4a); R.box(R.w - 0.09, 2.14, c.z, 0.012, 0.12, 0.4, EMIT.day); R.box(R.w - 0.09, 2.0, c.z, 0.012, 0.4, 0.12, EMIT.day);
    R.sign(['처방전 접수', '조제 · 복약 상담'], R.w - 0.08, 1.55, c.z + 0.75, 0.9, 0.3, 'x-', { bg: '#eef5ef', fg: '#1f7a4a' });
    windowDisplay(R, (T, w) => { T.solid(0, 0, 0, Math.min(w, 1.4), 0.75, 0.36, 0xf4f4ef); stackBoxes(T.lift(0.33), Math.min(w, 1.4), [0xf4f4ef, 0x8fc3a0, 0xe9b44c, 0x6fa8cf], 1); });
    Fx.seatRow(R.sub(R.w / 2 - 1.3 > 0.9 ? 1.2 : 0.9, Math.min(R.depth - 2.2, 4.2), 'x+'), 2, 0x7fa894);
  },
  stationery(R) {
    retail(R, { floor: 'bst-vinyl-buff', shelf: { rows: 7, body: 0xf1e9d2 }, counterStyle: { front: 0xf0c93a } });
    windowDisplay(R, (T, w) => { T.solid(0, 0, 0, Math.min(w, 1.5), 0.6, 0.38, 0xf1e9d2); for (let i = 0; i < 5; i++) T.cyl(-0.5 + i * 0.25, 0.6, 0, 0.07, 0.16 + (i % 3) * 0.05, [0xd9483b, 0x2f78b7, 0x3f8f5a, 0xf0c33c, 0x7b4fa3][i], 8); });
  },
  hardware(R) {
    retail(R, { floor: { tex: 'concrete', color: 0xc9c7bf }, shelf: { rows: 6, body: 0x8a8f8c, tint: 0xb9b6ac }, counterStyle: { front: 0x8a8f8c, top: 0xd9a52a }, light: 'tube', islands: false });
    for (let i = 0; i < 4; i++) R.cyl(R.w / 2 - 0.9 + i * 0.2, 0, R.depth - 0.5 - (i % 2) * 0.25, 0.05, 1.5 + i * 0.1, [0xc9c5b6, 0x2f6fb0, 0xc9c5b6, 0x7a5a3a][i], 6);
    for (let i = 0; i < 3; i++) R.cyl(0.9 + i * 0.5, 0, R.depth - 0.7, 0.2, 0.36, [0xd9d9d4, 0x3f6fa8, 0xd9d9d4][i], 10);
  },
  bedding(R) {
    // Folded quilts to the ceiling, bolts of curtain fabric, a low cutting table.
    finishFloor(R, 'bst-plank'); lightGrid(R, { tone: EMIT.warm });
    const end = farZ(R), pal = [0xe9d7dc, 0xc9d6e6, 0xf1e6c9, 0xd9c9e2, 0xcfe0d2, 0xf2f2ee, 0xb9485a, 0x3f5f8a];
    for (const side of ['L', 'R']) {
      const x = side === 'L' ? 0.07 + 0.3 : R.w - 0.07 - 0.3, z0 = side === 'R' ? 3.9 : 0.4;
      for (let z = z0; z + 0.9 < end; z += 0.95) for (let r = 0; r < 9; r++) R.box(x, 0.12 + r * 0.23, z + 0.45, 0.56, 0.2, 0.86, { tex: 'bst-fabric', color: pal[(r * 3 + Math.round(z * 2) + (side === 'L' ? 0 : 4)) % pal.length] }, { skip: ['bottom'] });
      if (z0 < end - 1) R.block(x, 0, (z0 + end) / 2, 0.6, 2.2, end - z0);
    }
    sideCounter(R, { front: 'bst-cherry', top: 'bst-birch', raised: false, h: 0.85, len: 1.8 });
    for (let i = 0; i < 6; i++) R.cyl(R.w - 0.3, 0.05, 0.4 + i * 0.2, 0.08, 1.5, pal[(i * 3) % pal.length], 8);
    windowDisplay(R, (T, w) => { T.solid(0, 0, 0, Math.min(w, 1.6), 0.45, 0.6, 'bst-birch'); for (let r = 0; r < 4; r++) T.box(0, 0.45 + r * 0.16, 0, Math.min(w, 1.6) - 0.2 - r * 0.1, 0.15, 0.5, { tex: 'bst-fabric', color: pal[r * 2 % pal.length] }); });
    R.sign(['맞춤 커튼 · 블라인드', '예단 이불 · 차렵 이불'], 0.08, 2.35, 1.2, 1.5, 0.36, 'x+', { bg: '#6b4a7a', fg: '#ffffff' });
  },
  fruit(R) {
    finishFloor(R, { tex: 'concrete', color: 0xcfcdc4 }); lightGrid(R, { tone: EMIT.warm, kind: 'tube' });
    const end = farZ(R), fruits = [0xd9482f, 0xf0b62c, 0x8fbf4a, 0xe98a2b, 0xb23a52, 0xf2d75a, 0x6f9a3a];
    // Stepped stands along both walls with boxed fruit, the best boxes out by the window.
    const stand = (T, len) => { for (let s = 0; s < 3; s++) { T.box(0, 0, 0.3 - s * 0.26, len, 0.3 + s * 0.28, 0.28, 0x9a7a52); for (let i = 0; i < Math.floor(len / 0.42); i++) { const x = -len / 2 + 0.21 + i * 0.42; T.box(x, 0.3 + s * 0.28, 0.3 - s * 0.26, 0.38, 0.1, 0.26, 0xc9a56a); T.box(x, 0.38 + s * 0.28, 0.3 - s * 0.26, 0.33, 0.06, 0.21, fruits[(i + s * 3) % fruits.length]); } } T.block(0, 0, 0.05, len, 0.9, 0.8); };
    stand(R.sub(0.5, (0.4 + end) / 2, 'x+'), end - 0.5); stand(R.sub(R.w - 0.5, (4.0 + end) / 2, 'x-'), Math.max(0.9, end - 4.1));
    sideCounter(R, { front: 0x9a7a52, top: 0xd9c9a8, raised: false, h: 0.85, len: 1.6 });
    R.box(R.w - 0.6, 0.85, 2.2, 0.34, 0.1, 0.3, 0x2d3133); R.box(R.w - 0.6, 0.95, 2.2, 0.3, 0.02, 0.26, STEEL);
    windowDisplay(R, (T, w) => { for (let i = 0; i < Math.floor(Math.min(w, 2) / 0.5); i++) { T.box(-Math.min(w, 2) / 2 + 0.25 + i * 0.5, 0, 0, 0.46, 0.3, 0.36, 0xc9a56a); T.box(-Math.min(w, 2) / 2 + 0.25 + i * 0.5, 0.3, 0, 0.4, 0.07, 0.3, fruits[i % fruits.length]); } });
    R.sign(['제철 과일 · 선물 세트', '배달 가능'], 0.08, 2.3, 1.4, 1.6, 0.34, 'x+', { bg: '#e07a2a', fg: '#ffffff' });
  },
  flower(R) {
    finishFloor(R, { tex: 'concrete', color: 0xd4d2c8 }); lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 1.6 });
    const end = farZ(R), blooms = [0xd9486a, 0xf2c94c, 0xf4f1e8, 0xe98a5a, 0x9a6ac9, 0xe9a9b4];
    const buckets = (T, len) => { for (let i = 0; i < Math.floor(len / 0.36); i++) for (let r = 0; r < 2; r++) { const x = -len / 2 + 0.18 + i * 0.36, z = r * 0.3; T.cyl(x, r * 0.25, z, 0.13, 0.32, 0x3d4a4a, 8); T.cyl(x, 0.32 + r * 0.25, z, 0.11, 0.26, 0x3f7a4a, 7); T.cyl(x, 0.56 + r * 0.25, z, 0.15, 0.12, blooms[(i * 2 + r) % blooms.length], 7); } T.block(0, 0, 0.15, len, 0.9, 0.6); };
    buckets(R.sub(0.3, (0.5 + end) / 2, 'x+'), end - 0.7);
    Fx.cooler(R.sub(R.w - 0.42, Math.min(end - 0.8, 4.6), 'x-'), 2, { header: 0x4a6a55 });
    const c = sideCounter(R, { front: 'bst-birch', top: 'bst-oak', raised: false, h: 0.9, len: 1.7 });
    for (let i = 0; i < 3; i++) R.cyl(c.x, 0.9, c.z - 0.5 + i * 0.3, 0.05, 0.3 + i * 0.05, [0xb98a5a, 0xd9c9a8, 0xe9d7dc][i], 6);
    windowDisplay(R, (T, w) => buckets(T, Math.min(w, 1.8)));
    R.sign(['꽃다발 · 화분', '개업 · 승진 화환'], R.w - 0.08, 2.3, 1.3, 1.4, 0.34, 'x-', { bg: '#e9d7dc', fg: '#4a2a35' });
  },
  key(R) {
    finishFloor(R, { tex: 'concrete', color: 0xc4c2ba }); lightGrid(R, { kind: 'tube' });
    // Board of key blanks, cutting machine on the bench, engraved name stamps in a case.
    Fx.counter(R.sub(R.w / 2, R.depth - 1.0, 'z-'), Math.min(R.w - 1.2, 2.2), { front: 0x2e3338, top: 0xd9d6cc, raised: false, h: 0.9 });
    R.box(R.w / 2 + 0.4, 0.9, R.depth - 1.0, 0.36, 0.26, 0.3, 0x3f6a8a); R.cyl(R.w / 2 + 0.4, 1.16, R.depth - 1.0, 0.07, 0.06, STEEL, 10);
    R.box(0.08, 1.0, R.depth / 2, 0.02, 1.2, Math.min(2.4, R.depth - 1.5), 0x7a5a3a);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 12; i++) R.box(0.1, 1.08 + r * 0.16, R.depth / 2 - 1.0 + i * 0.17, 0.012, 0.1, 0.04, [0xc9a52a, STEEL, 0xb9844a][(i + r) % 3]);
    Fx.showcase(R.sub(R.w - 0.45, R.depth / 2, 'x-'), Math.min(1.5, R.depth - 2.5), { d: 0.5 });
    R.sign(['열쇠 복사 · 도장', '번호키 설치 · 출장'], R.w / 2, 2.2, R.depth - 0.02, Math.min(R.w - 0.6, 2.2), 0.4, 'z-', { bg: '#2e3338', fg: '#f2c94c' });
    R.person(R.w / 2 - 0.3, R.depth - 0.45, 'z-');
  },
  print(R) {
    finishFloor(R, 'bst-vinyl-grey'); lightGrid(R, { tone: EMIT.cool });
    // Two floor copiers, a plotter, paper stock, a cutting counter.
    for (const [x, z] of [[0.5, 1.2], [0.5, 2.4]]) if (z < R.depth - 1.2) { const T = R.sub(x, z, 'x+'); T.solid(0, 0, 0, 0.62, 0.95, 0.66, 0xe2e2dc); T.box(0, 0.95, 0, 0.66, 0.12, 0.6, 0xc9c9c4); T.box(0, 0.6, -0.34, 0.5, 0.06, 0.2, 0xd4d4ce); T.box(0.2, 1.07, -0.2, 0.2, 0.02, 0.14, BLACK); }
    wallShelves(R, 'R', 0.4, Math.min(2.4, R.depth - 2.4), { rows: 6, tint: 0xf1efe6 });
    Fx.counter(R.sub(R.w / 2, R.depth - 1.05, 'z-'), Math.min(R.w - 1.0, 2.4), { front: 0x3d4a55, raised: false, h: 0.9 });
    Fx.monitor(R.sub(R.w / 2 - 0.4, R.depth - 1.05, 'z+'), 0, 0.9, 0);
    R.sign(['복사 · 출력 · 제본', '명함 · 현수막 · 스캔'], R.w / 2, 2.2, R.depth - 0.02, Math.min(R.w - 0.6, 2.4), 0.4, 'z-', { bg: '#3d4a55', fg: '#ffffff' });
    R.person(R.w / 2 + 0.4, R.depth - 0.5, 'z-'); blinds(R);
  },
  tailor(R) {
    finishFloor(R, 'bst-plank'); lightGrid(R, { tone: EMIT.day, kind: 'tube' });
    const end = farZ(R);
    // Sewing machines on old iron tables, a rail of finished work, thread wall, a fitting curtain.
    for (let z = 0.9; z < Math.min(end - 0.8, 3.4); z += 1.25) {
      const T = R.sub(0.48, z, 'x+');
      Fx.table(T, 1.0, 0.5, { h: 0.74, top: 'bst-walnut' }); T.box(0.1, 0.74, 0, 0.42, 0.1, 0.18, 0xe9e7df); T.box(0.24, 0.84, 0, 0.14, 0.2, 0.16, 0xe9e7df); T.box(0.02, 1.0, 0, 0.42, 0.08, 0.14, 0xe9e7df); T.box(-0.16, 0.86, 0, 0.03, 0.14, 0.03, STEEL);
      Fx.chair(R.sub(1.05, z, 'x-'), { kind: 'stool', color: 0x7a3f35 });
    }
    R.person(1.05, 0.9, 'x-', { sit: true });
    Fx.garmentRail(R.sub(R.w - 0.32, (2.2 + end) / 2, 'x-'), Math.max(1.0, end - 2.4), { wall: true, h: 1.75 });
    R.box(R.w - 0.09, 1.0, 1.2, 0.03, 1.0, 1.2, 0x7a5a3a);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) R.cyl(R.w - 0.13, 1.05 + r * 0.19, 0.7 + i * 0.14, 0.035, 0.1, [0xd9482f, 0x2f78b7, 0xf2f2ee, 0x23272a, 0xf0c33c, 0x3f8f5a, 0x9a6ac9, 0xb98a5a][(i + r * 3) % 8], 6);
    Fx.mirror(R.sub(R.w - 0.09, Math.min(end - 0.5, 4.4), 'x-'), 0.6, 1.6, 0.25);
    windowDisplay(R, (T, w) => { T.cyl(0, 0, 0, 0.16, 0.03, BLACK, 10); T.cyl(0, 0.03, 0, 0.02, 1.0, STEEL, 6); T.box(0, 0.95, 0, 0.36, 0.55, 0.2, 0x3a4a6a); T.cyl(0, 1.5, 0, 0.06, 0.08, 0xd9c9b0, 8); });
    R.sign(['기장 · 품 수선', '지퍼 · 가죽 · 리폼'], 0.08, 2.25, Math.min(2.0, R.depth / 2), 1.4, 0.34, 'x+', { bg: '#e9e2d0', fg: '#2e3a55' }); blinds(R);
  },
  laundry(R) {
    finishFloor(R, 'bst-vinyl-grey'); lightGrid(R, { kind: 'tube' });
    const end = farZ(R);
    // Counter, finished work in polythene on a double rail, press and drum behind.
    const c = sideCounter(R, { front: 0x2a6fb0, top: 0xf2f2ee, raised: false, h: 0.95, len: 2.0 });
    for (const h of [1.95, 1.2]) Fx.garmentRail(R.sub(0.32, (0.4 + end) / 2, 'x+'), end - 0.6, { wall: true, h, long: 0.62, palette: [0xf2f2ee, 0xc9d6e6, 0x2f3b52, 0xe9e2d0, 0x9aa7a1, 0xf2f2ee] });
    R.block(0.3, 0, (0.4 + end) / 2, 0.5, 2.0, end - 0.6);
    const press = R.sub(R.w - 0.6, Math.min(end - 0.7, c.z1 + 1.2), 'x-');
    press.solid(0, 0, 0, 1.2, 0.85, 0.5, 0xb9bdb8); press.box(0, 0.85, 0, 1.3, 0.06, 0.4, 0xe9e7df); press.box(0.3, 0.95, 0, 0.26, 0.12, 0.14, STEEL_DARK);
    if (end - c.z1 > 2.6) { const d = R.sub(R.w - 0.5, end - 0.5, 'x-'); d.solid(0, 0, 0, 0.8, 1.5, 0.8, 0xd9dcda); d.cyl(0, 0.55, -0.41, 0.26, 0.02, { tex: 'glass', color: 0x8fb0c0 }, 14); d.box(0.2, 1.25, -0.405, 0.3, 0.12, 0.01, BLACK); }
    R.sign(['드라이클리닝 · 물세탁', '운동화 · 이불 · 수선'], R.w - 0.08, 2.3, c.z, 1.6, 0.36, 'x-', { bg: '#2a6fb0', fg: '#ffffff' }); blinds(R);
  },
  banchan(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xeeeeea }); lightGrid(R, { tone: EMIT.day, kind: 'tube' });
    const end = farZ(R), w2 = Math.max(1.0, Math.min(2.2, end - 0.9));
    // Open chilled cases of side dishes down one wall, kimchi tubs, a packing counter.
    for (let z = 0.5; z + w2 <= end + 0.01; z += w2 + 0.1) Fx.deliCase(R.sub(0.48, z + w2 / 2, 'x+'), w2, { trim: 0x2f6b46 });
    const c = sideCounter(R, { front: 0x2f6b46, top: 0xe9e7df, raised: false, h: 0.9, len: 1.8, staffLook: { shirt: 0xf1efe6 } });
    for (let i = 0; i < 4; i++) { R.cyl(R.w - 0.4, 0, c.z1 + 0.5 + i * 0.46, 0.2, 0.4, [0xb9302a, 0xd9d6cc, 0xb9302a, 0x7a8a4a][i], 10); R.cyl(R.w - 0.4, 0.4, c.z1 + 0.5 + i * 0.46, 0.21, 0.03, 0xd9d9d4, 10); }
    windowDisplay(R, (T, w) => Fx.deliCase(T, Math.min(w, 1.7), { trim: 0x2f6b46, h: 1.05 }));
    R.sign(['오늘의 반찬', '김치 · 나물 · 조림 · 전'], R.w - 0.08, 2.3, c.z, 1.6, 0.36, 'x-', { bg: '#2f6b46', fg: '#fff7e0' });
    R.person(R.w / 2 - 0.2, Math.min(end - 0.4, 3.4), 'x-');
  },
  ricecake(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf1ede2 }); lightGrid(R, { tone: EMIT.warm });
    const end = farZ(R), cakes = [0xf4f1e8, 0xe9a9b4, 0x8fbf6a, 0xd9b36a, 0x6a4a3a, 0xf2d75a];
    const trays = (T, w, d) => { for (let i = 0; i < Math.floor(w / 0.3); i++) { T.box(-w / 2 + 0.15 + i * 0.3, 0.6, 0, 0.26, 0.03, d - 0.14, 0x2d3133); T.box(-w / 2 + 0.15 + i * 0.3, 0.63, 0, 0.22, 0.05, d - 0.2, cakes[i % cakes.length]); } };
    for (let z = 0.6; z + 1.5 <= end + 0.01; z += 1.6) Fx.showcase(R.sub(0.45, z + 0.75, 'x+'), 1.5, { d: 0.6, base: 0x7c2a26, items: trays });
    const c = sideCounter(R, { front: 0x7c2a26, top: 'bst-oak', raised: false, h: 0.9, len: 1.7 });
    // Steamer stack and rice mill at the back.
    const st = R.sub(R.w - 0.5, Math.min(end - 0.6, c.z1 + 1.0), 'x-'); st.solid(0, 0, 0, 0.7, 0.7, 0.7, STEEL); for (let k = 0; k < 4; k++) st.box(0, 0.7 + k * 0.17, 0, 0.6, 0.15, 0.6, 0xd9d9d4);
    windowDisplay(R, (T, w) => Fx.showcase(T, Math.min(w, 1.5), { d: 0.55, base: 0x7c2a26, items: trays }));
    R.sign(['떡 · 한과 · 폐백 · 이바지', '당일 제조'], R.w - 0.08, 2.3, c.z, 1.7, 0.36, 'x-', { bg: '#8a2f2a', fg: '#ffe9b8' });
  },
  butcher(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf0f0ec }); lightGrid(R, { tone: { tex: 'emit', color: 0xffd9d2 }, kind: 'tube' });
    const end = farZ(R), w2 = Math.max(1.0, Math.min(2.0, end - 2.6));
    // Meat counters under pink tubes, a band saw, the scale, cuts price board.
    for (let z = 0.5; z + w2 <= end + 0.01; z += w2 + 0.1) Fx.deliCase(R.sub(0.48, z + w2 / 2, 'x+'), w2, { trim: 0xa9231c, palette: [0xb3302c, 0xc9463f, 0xe9b9b0, 0x9a2a26, 0xd9706a], glow: { tex: 'emit', color: 0xffc9c2 } });
    R.person(0.3, 1.4, 'x+', { shirt: 0xf4f4f0 });
    const saw = R.sub(R.w - 0.5, 1.0, 'x-'); saw.solid(0, 0, 0, 0.7, 0.9, 0.6, STEEL); saw.box(0, 0.9, 0.15, 0.2, 0.75, 0.2, 0xd9dcda); saw.box(0, 1.6, 0, 0.24, 0.1, 0.5, 0xd9dcda);
    Fx.cooler(R.sub(R.w - 0.42, Math.min(end - 0.7, 3.2), 'x-'), 2, { header: 0xa9231c, body: 0xd9dcda });
    R.sign(['한우 · 한돈', '등심 · 갈비 · 국거리 · 삼겹'], R.w - 0.08, 2.35, 1.6, 1.8, 0.36, 'x-', { bg: '#b3261e', fg: '#ffffff' });
    windowDisplay(R, (T, w) => Fx.deliCase(T, Math.min(w, 1.7), { trim: 0xa9231c, h: 1.05, palette: [0xb3302c, 0xc9463f, 0xe9b9b0] }));
  },
  snack(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xe9e4d6 }); lightGrid(R, { tone: EMIT.warm, kind: 'tube' });
    const end = farZ(R);
    // Cooking counter with 떡볶이 pan, fish-cake pot and fryer; three small tables.
    const c = sideCounter(R, { front: 0xd9482f, top: STEEL, raised: false, h: 0.88, len: Math.min(2.6, end - 2.2), staffLook: { shirt: 0xf1efe6 } });
    R.box(c.x, 0.88, c.z - 0.5, 0.46, 0.07, 0.6, 0x2d3133); R.box(c.x, 0.94, c.z - 0.5, 0.4, 0.02, 0.54, 0xc9412b);
    R.cyl(c.x, 0.88, c.z + 0.35, 0.2, 0.2, STEEL, 12); R.cyl(c.x, 1.07, c.z + 0.35, 0.18, 0.02, 0xc9a56a, 12);
    R.sign(['떡볶이  순대  튀김', '김밥  라면  어묵'], R.w - 0.08, 2.2, c.z, Math.min(2.2, c.len), 0.5, 'x-', { bg: '#fff3d6', fg: '#b3261e' });
    for (let z = 0.9; z + 0.6 < end; z += 1.5) { Fx.table(R.sub(0.55, z, 'x+'), 0.7, 0.6, { top: 0xe9e2d0 }); Fx.chair(R.sub(0.55, z - 0.55, 'z+'), { kind: 'stool', color: 0xc9412b }); Fx.chair(R.sub(0.55, z + 0.55, 'z-'), { kind: 'stool', color: 0xc9412b }); }
    R.person(0.55, 0.9 + 0.55, 'z-', { sit: true });
  },
  estate(R) {
    // Two desks, a sofa set for clients, the district map and listings in the window.
    finishFloor(R, 'bst-vinyl-buff'); lightGrid(R, { tone: EMIT.day }); wallBand(R, 'bst-oak', 0.9);
    const end = farZ(R), right = R.w - 0.75;
    Fx.desk(R.sub(right, Math.min(2.4, R.depth - 2.2), 'x+'), 1.4, { top: 'bst-walnut' }); Fx.chair(R.sub(R.w - 0.28, Math.min(2.4, R.depth - 2.2), 'x-'), { color: 0x2f3437 });
    R.person(R.w - 0.28, Math.min(2.4, R.depth - 2.2), 'x-', { sit: true, outfit: 'suit' });
    if (end > 5) { Fx.desk(R.sub(right, 4.4, 'x+'), 1.4, { top: 'bst-walnut' }); Fx.chair(R.sub(R.w - 0.28, 4.4, 'x-'), { color: 0x2f3437 }); }
    Fx.sofa(R.sub(0.5, Math.min(2.2, R.depth - 2.4), 'x+'), Math.min(1.8, R.depth - 3.4), 0x5b4a3a); Fx.table(R.sub(1.2, Math.min(2.2, R.depth - 2.4)), 0.5, 0.9, { h: 0.42, top: 'bst-walnut' });
    R.box(0.085, 1.25, Math.min(2.2, R.depth - 2.4), 0.03, 1.0, 1.4, 'bst-walnut'); R.panel('bst-map', 0.104, 1.3, Math.min(2.2, R.depth - 2.4), 1.3, 0.9, 'x+');
    Fx.fileCabinet(R.sub(R.w - 0.3, 0.75, 'x-'), 0.8, 1.3);
    Fx.wallClock(R.sub(R.w - 0.075, 3.4, 'x-'), 2.1);
    R.sign(name2(R.name), R.w - 0.08, 2.35, Math.min(2.4, R.depth - 2.2), 1.5, 0.3, 'x-', { bg: '#1f4f8a', fg: '#ffffff' });
    if (R.street) { const sx = streetX(R); [-1, 1].forEach(sg => { for (let i = 0; i < 3; i++) { const x = sx + sg * (1.25 + i * 0.5); if (x > 0.4 && x < R.w - 0.4) R.sign([['매매', '전세', '월세'][i], '아파트 · 상가'], x, 1.45, R.depth - 0.16, 0.42, 0.55, 'z+', { bg: '#f3ecd6', fg: ['#b3261e', '#1f4f8a', '#2f6b46'][i], twoSided: true }); } }); }
    else blinds(R, 0xd9d4c4, true);
  },
  bank(R) {
    // Teller line along one side, waiting seats, ticket machine, cash machines by the street door.
    finishFloor(R, { tex: 'bst-terrazzo', color: 0xf0efe8 }); lightGrid(R, { tone: EMIT.cool, step: 2.4 }); wallFace(R, 'L', 0x185788, 0.07, R.depth - 0.07, 0.9);
    const end = R.depth - 1.6, len = Math.min(8.5, end - 2.0), cz = 2.0 + len / 2, cx = 2.3;
    Fx.counter(R.sub(cx, cz, 'x+'), len, { front: 0x1e4f7a, top: 0xeceae2, h: 1.1 });
    const tellers = Math.max(2, Math.floor(len / 1.9));
    for (let i = 0; i < tellers; i++) {
      const z = 2.0 + (i + 0.5) * len / tellers;
      R.box(cx + 0.2, 1.1, z, 0.012, 0.6, len / tellers - 0.2, { tex: 'glass', color: 0xd9e9ee }); Fx.monitor(R.sub(cx - 0.12, z, 'x-'), 0, 0.72, 0, 0.44);
      Fx.chair(R.sub(cx - 0.75, z, 'x+'), { color: 0x2f3b52 }); R.sign(String(i + 1), cx + 0.25, 2.25, z, 0.3, 0.3, 'x+', { bg: '#185788', fg: '#ffffff', twoSided: true });
      if (i % 2 === 0) R.person(cx - 0.75, z, 'x+', { sit: true, outfit: 'suit' });
      Fx.chair(R.sub(cx + 0.95, z, 'x-'), { kind: 'dining', color: 0x4a6a8a });
    }
    for (let i = 0; i < 2; i++) Fx.desk(R.sub(0.8, 2.6 + i * 2.6, 'x+'), 1.3, { top: 0xdcd8cc });
    for (let z = 2.4; z + 1.7 < R.depth - 4.8; z += 2.2) for (const x of [R.w - 0.5, R.w - 1.9]) if (x > R.w / 2 + 1.0) Fx.seatRow(R.sub(x, z + 0.85, 'x-'), 3, 0x3f6f9a);
    R.person(R.w - 0.5, 2.4 + 0.85, 'x-', { sit: true }); R.person(cx + 0.95, 2.0 + 0.5 * len / tellers, 'x-', { sit: true });
    const tk = R.sub(R.w / 2 + 1.3, end - 0.2, 'z+'); tk.solid(0, 0, 0, 0.4, 1.15, 0.35, 0xe2e4e3); tk.panel('bst-screen', 0, 0.8, -0.18, 0.3, 0.22, 'z-'); tk.sign('번호표', 0, 1.25, -0.18, 0.36, 0.12, 'z-', { bg: '#185788', fg: '#ffffff' });
    for (let i = 0; i < 3; i++) Fx.atm(R.sub(R.w - 0.45, R.depth - 2.2 - i * 0.8, 'x-'), 'IBK');
    R.sign('365 자동화 코너', R.w - 0.08, 2.2, R.depth - 3.0, 2.0, 0.26, 'x-', { bg: '#185788', fg: '#ffffff' });
    Fx.stanchions(R.sub(cx + 1.9, cz, 'x+'), Math.max(2, Math.floor(len / 2.4)), 1.6);
    R.sign('IBK기업은행', 0.08, 2.4, cz, Math.min(4.2, len), 0.5, 'x+', { bg: '#185788', fg: '#ffffff' });
    R.sign(['예금 · 대출 · 외환', '기업 금융 상담'], 0.08, 1.75, cz, 2.2, 0.4, 'x+', { bg: '#eef2f6', fg: '#185788' });
    Fx.plant(R.sub(R.w - 0.5, 0.6), 1.5, 0x3d4245);
  },
  telecom(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf2f2ee }); lightGrid(R, { tone: EMIT.cool, kind: 'down', step: 1.5 });
    const end = farZ(R);
    // Handset tables along both walls, plan boards above, a consulting desk at the back.
    const bar = (T, len) => { T.solid(0, 0, 0, len, 0.9, 0.5, 0xf4f4f0); T.box(0, 0.9, 0, len + 0.04, 0.04, 0.54, 'bst-birch'); for (let i = 0; i < Math.floor(len / 0.4); i++) { const x = -len / 2 + 0.2 + i * 0.4; T.box(x, 0.94, 0, 0.1, 0.03, 0.18, [0x2d3133, 0xd9c9e2, 0xc9d6e6, 0xf1e6c9][i % 4]); T.box(x, 0.94, 0.14, 0.14, 0.16, 0.02, 0xf2f2ee); } };
    bar(R.sub(0.36, (0.5 + end) / 2, 'x+'), end - 0.8); bar(R.sub(R.w - 0.36, (2.9 + end) / 2, 'x-'), Math.max(0.8, end - 3.2));
    Fx.desk(R.sub(R.w - 0.78, 1.7, 'x+'), 1.3, { top: 0xf4f4f0 }); Fx.chair(R.sub(R.w - 0.3, 1.7, 'x-'), { color: 0x174a4b }); R.person(R.w - 0.3, 1.7, 'x-', { sit: true });
    R.sign(['KT', '5G · 인터넷 · TV 결합'], 0.08, 2.1, (0.5 + end) / 2, 1.8, 0.5, 'x+', { bg: '#174a4b', fg: '#fff7e9' });
    Fx.wallScreen(R.sub(R.w - 0.08, Math.min(end - 0.6, 4.0), 'x-'), 1.0, 1.5);
    windowDisplay(R, (T, w) => { T.solid(0, 0, 0, Math.min(w, 1.4), 0.4, 0.4, 0xa29e96); for (const [dx, col] of [[-.4, 0x9291ad], [0, 0x515e69], [.4, 0xc9b7a0]]) T.box(dx, 0.4, 0, 0.16, 0.3, 0.06, col); T.sign(['KT에서 만나는 AI', '휴대폰 상담'], 0, 1.75, 0.2, Math.min(w, 1.5), 0.4, 'z-', { bg: '#e3ded1', fg: '#454753', twoSided: true }); });
  },
  appliance(R) {
    // 베스트샵: televisions on one wall, white goods in rows, air conditioners, consulting desks.
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf4f3ee }); lightGrid(R, { tone: EMIT.day, step: 2.3 });
    const end = farZ(R), W = R.w;
    for (let z = 0.9; z + 1.5 < end; z += 1.8) { Fx.wallScreen(R.sub(0.08, z + 0.7, 'x+'), 1.45, 1.05); const T = R.sub(0.38, z + 0.7, 'x+'); T.solid(0, 0, 0, 1.5, 0.5, 0.45, 0x30353a); T.box(0, 0.5, 0, 0.5, 0.05, 0.2, BLACK); }
    const fridge = (T, col) => { T.solid(0, 0, 0, 0.9, 1.82, 0.72, col); T.box(0, 0.02, -0.365, 0.012, 1.78, 0.006, 0x8a8f90); T.box(-0.06, 0.9, -0.37, 0.02, 0.5, 0.02, STEEL); T.box(0.06, 0.9, -0.37, 0.02, 0.5, 0.02, STEEL); T.sign('1등급', 0.28, 1.6, -0.365, 0.2, 0.12, 'z-', { bg: '#f2c94c', fg: '#22262a' }); };
    const washer = (T, col) => { T.solid(0, 0, 0, 0.68, 0.95, 0.66, col); T.cyl(0, 0.3, -0.34, 0.22, 0.02, { tex: 'glass', color: 0x6f8a9a }, 14); T.box(0, 0.8, -0.335, 0.6, 0.1, 0.008, BLACK); T.solid(0, 0.95, 0, 0.68, 0.95, 0.66, col); T.cyl(0, 1.25, -0.34, 0.22, 0.02, { tex: 'glass', color: 0x6f8a9a }, 14); };
    const cols = Math.max(2, Math.floor((W - 3.2) / 2.2));
    for (let i = 0; i < cols; i++) {
      const x = 2.4 + (i + 0.5) * (W - 3.4) / cols;
      if (Math.abs(x - W / 2) < 1.0) continue;
      for (let z = 2.9; z + 0.8 < end; z += 1.9) (i % 2 ? washer : fridge)(R.sub(x, z + 0.4, 'z+'), [0xdfe1e0, 0x3a3f45, 0xc9b9a4, 0xe9e7e2][(i + Math.round(z)) % 4]);
    }
    for (let z = 1.0; z + 0.6 < end; z += 1.5) Fx.standAirCon(R.sub(W - 0.3, z + 0.3, 'x-'));
    for (const x of [W / 2 - 2.6, W / 2 + 2.6]) { Fx.desk(R.sub(x, 1.2, 'z-'), 1.4, { top: 0xf4f4f0 }); Fx.chair(R.sub(x, 0.6, 'z+'), { color: 0x691937 }); Fx.chair(R.sub(x, 1.95, 'z-'), { kind: 'dining', color: 0x8a8f90 }); }
    R.person(W / 2 - 2.6, 0.6, 'z+', { sit: true, outfit: 'suit' }); R.person(W / 2 + 1.3, Math.min(end - 0.6, 4.4), 'x+'); R.person(W / 2 - 1.2, Math.min(end - 1.2, 3.6), 'x-');
    R.sign('LG전자 BEST SHOP', W / 2 + 3.2, 2.5, 0.07, 3.2, 0.42, 'z+', { bg: '#691937', fg: '#fff5ed' }); R.sign(['가전 상담 · 설치 예약', '구독 · 케어 서비스'], W / 2 - 3.2, 2.4, 0.07, 2.4, 0.5, 'z+', { bg: '#f4f1ea', fg: '#691937' });
  },
  fastfood(R) {
    // Order counter and kitchen pass along one wall under menu screens; booths and a kiosk opposite.
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xe9e2d6 }); lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 1.7 });
    const end = farZ(R), len = Math.min(4.2, end - 2.2), cz = 1.9 + len / 2, cx = R.w - 1.6;
    Fx.counter(R.sub(cx, cz, 'x-'), len, { front: 0xb92228, top: 0xf2f2ee, raised: false, h: 1.0 });
    for (let i = 0; i < Math.floor(len / 1.3); i++) { const z = 1.9 + (i + 0.5) * len / Math.floor(len / 1.3); Fx.pos(R.sub(cx, z, 'x+'), 0, 1.0); Fx.wallScreen(R.sub(R.w - 0.3, z, 'x-'), 1.1, 2.05); }
    R.solid(R.w - 0.4, 0, cz, 0.6, 0.9, len, STEEL); R.box(R.w - 0.4, 0.9, cz - len / 4, 0.5, 0.3, 0.6, 0xc9ccc8); R.box(R.w - 0.4, 0.9, cz + len / 4, 0.5, 0.45, 0.5, 0x8a8f90);
    R.box(R.w - 0.38, 2.0, cz, 0.16, 0.05, len, 0x2d3133);
    R.person(R.w - 0.95, cz - 0.6, 'x-', { shirt: 0xb92228 }); R.person(cx - 0.9, cz + 0.4, 'x+');
    R.sign('KFC', R.w - 0.08, 2.75, cz, 1.6, 0.36, 'x-', { bg: '#b92228', fg: '#ffffff' });
    for (let z = 1.9; z + 1.5 < end; z += 1.75) { const T = R.sub(0.75, z + 0.75, 'x+'); Fx.table(T, 0.7, 1.1, { top: 0xe9dcc6, pedestal: true }); Fx.sofa(R.sub(0.75, z + 0.08, 'z+'), 1.2, 0xb92228, { d: 0.5 }); Fx.sofa(R.sub(0.75, z + 1.42, 'z-'), 1.2, 0xb92228, { d: 0.5 }); T.box(0, 0.72, 0.2, 0.3, 0.02, 0.22, 0x8a5a3a); T.cyl(0.1, 0.74, 0.2, 0.04, 0.12, 0xf2f2ee, 8); }
    R.person(0.75, 1.9 + 0.1, 'z+', { sit: true });
    const kiosk = R.sub(Math.max(1.9, R.w / 2 - 1.3), Math.min(end - 0.3, R.depth - 1.9), 'z+'); kiosk.solid(0, 0, 0, 0.5, 1.6, 0.3, 0x2d3133); kiosk.panel('bst-screen', 0, 0.85, -0.155, 0.4, 0.6, 'z-'); kiosk.sign('주문', 0, 1.52, -0.155, 0.3, 0.1, 'z-', { bg: null, fg: '#ffffff' });
    windowDisplay(R, (T, w) => { T.box(0, 0.64, 0.1, 0.88, 1.47, 0.08, 0x424950); T.sign(['KFC', '치킨 · 버거'], 0, 1.63, 0.15, 0.79, 0.73, 'z+', { bg: '#ac332c', fg: '#fff2d8' }); T.sign('버거 메뉴', 0, 0.99, 0.15, 0.79, 0.43, 'z+', { bg: '#c47e36', fg: '#fff5db' }); });
  },
  optical(R) {
    // Lit wall panels of frames, glass counters, the refraction corner at the back.
    finishFloor(R, 'bst-plank'); lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 1.5 });
    const end = farZ(R), frames = (T, w, d) => { for (let i = 0; i < Math.floor(w / 0.2); i++) for (const dz of [-0.13, 0.1]) { const x = -w / 2 + 0.1 + i * 0.2; T.box(x - 0.035, 0.6, dz, 0.055, 0.008, 0.045, BLACK); T.box(x + 0.035, 0.6, dz, 0.055, 0.008, 0.045, [BLACK, 0x7a5a3a, 0x8a8f90][i % 3]); } };
    for (const side of ['L', 'R']) {
      const x = side === 'L' ? 0.09 : R.w - 0.09, dir = side === 'L' ? 'x+' : 'x-', z0 = side === 'R' ? 3.4 : 0.5, len = end - z0 - 0.2;
      if (len < 1) continue;
      R.box(x, 0.2, z0 + len / 2, 0.05, 2.25, len, 0x1c2022);
      for (let r = 0; r < 5; r++) { R.box(x + (side === 'L' ? 0.1 : -0.1), 1.0 + r * 0.28, z0 + len / 2, 0.2, 0.02, len - 0.1, 0xcfd6d2); R.box(x + (side === 'L' ? 0.03 : -0.03), 1.22 + r * 0.28, z0 + len / 2, 0.012, 0.012, len - 0.14, EMIT.warm);
        for (let i = 0; i < Math.floor(len / 0.2); i++) R.box(x + (side === 'L' ? 0.12 : -0.12), 1.03 + r * 0.28, z0 + 0.12 + i * 0.2, 0.04, 0.045, 0.13, [BLACK, 0x7a5a3a, 0x9a8a5a, 0x3a4a6a][(i + r) % 4]); }
    }
    Fx.showcase(R.sub(0.75, Math.min(end - 1.2, 3.0), 'x+'), Math.min(2.2, end - 2.2), { d: 0.55, base: 0x1c2022, items: frames });
    const c = sideCounter(R, { front: 0x1c2022, top: 'bst-oak', len: 1.6 });
    // Refractor head and chart: seat, arm, screen.
    const ex = R.sub(R.w - 0.75, Math.min(end - 0.7, c.z1 + 1.3), 'x-'); Fx.chair(ex.sub(0, 0.2, 'z-'), { color: 0x2d3133 }); ex.box(0.4, 0, 0.5, 0.08, 1.35, 0.08, 0xd9dcda); ex.box(0.15, 1.3, 0.3, 0.5, 0.06, 0.08, 0xd9dcda); ex.box(0, 1.1, 0.02, 0.3, 0.2, 0.12, 0x30353a);
    R.sign(['정밀 시력검사', '안경 · 콘택트렌즈'], R.w - 0.08, 2.3, c.z, 1.5, 0.36, 'x-', { bg: '#f0eee4', fg: '#a02035' });
    for (let i = 0; i < 2; i++) Fx.mirror(R.sub(0.76, Math.min(end - 1.2, 3.0) - 0.5 + i, 'x+').lift(0.95), 0.2, 0.26, 0.02);
    windowDisplay(R, (T, w) => { T.solid(0, 0, 0, Math.min(w, 1.5), 0.8, 0.4, 0x1c2022); T.box(0, 0.8, 0, Math.min(w, 1.5) - 0.06, 0.02, 0.36, 0xf1ede2); frames(T.lift(0.22), Math.min(w, 1.5) - 0.1, 0.4); });
  },
  jewelry(R) {
    finishFloor(R, 'bst-carpet'); lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 1.3 }); wallFace(R, 'L', 0x24302a); wallFace(R, 'R', 0x24302a);
    const end = farZ(R), pieces = (T, w, d) => { T.box(0, 0.57, 0, w - 0.08, 0.012, d - 0.08, 0x1c2a44); for (let i = 0; i < Math.floor(w / 0.16); i++) T.cyl(-w / 2 + 0.1 + i * 0.16, 0.585, (i % 3 - 1) * 0.12, 0.03, 0.012, [0xd9b64a, 0xe9e9e9, 0xd9b64a, 0xf2d6c9][i % 4], 8); };
    for (let z = 0.6; z + 1.4 <= end + 0.01; z += 1.5) Fx.showcase(R.sub(0.5, z + 0.7, 'x+'), 1.4, { d: 0.55, base: 0x24302a, items: pieces });
    for (let z = 2.2; z + 1.4 <= end + 0.01; z += 1.5) Fx.showcase(R.sub(R.w - 0.5, z + 0.7, 'x-'), 1.4, { d: 0.55, base: 0x24302a, items: pieces });
    R.person(R.w - 0.3, 1.2, 'x-', { outfit: 'suit' }); R.solid(R.w - 0.4, 0, 0.6, 0.6, 0.9, 0.6, 0x3a3f42); R.box(R.w - 0.71, 0.3, 0.6, 0.01, 0.3, 0.3, STEEL);
    R.sign(['JEWELRY', '금 · 은 · 예물 · 수리'], 0.08, 2.3, Math.min(2.4, R.depth / 2), 1.6, 0.4, 'x+', { bg: '#2e6b46', fg: '#fff7e9' });
    windowDisplay(R, (T, w) => Fx.showcase(T, Math.min(w, 1.3), { d: 0.5, base: 0x24302a, items: pieces }));
  },
  bookshop(R) {
    // 생명의말씀사: wall cases, low tables of new titles, a gift corner and the counter.
    finishFloor(R, 'bst-plank'); lightGrid(R, { tone: EMIT.warm, step: 2.3 });
    const end = R.depth - 0.12, c = sideCounter(R, { front: 'bst-walnut', top: 'bst-oak', len: 2.2, z0: 0.6 });
    wallShelves(R, 'L', 0.3, end, { goods: 'bst-books', body: 'bst-oak', rows: 6, h: 2.2 }); wallShelves(R, 'R', c.z1 + 0.2, end, { goods: 'bst-books', body: 'bst-oak', rows: 6, h: 2.2 });
    for (let x = 1.6; x < R.w - 1.4; x += 2.4) {
      if (Math.abs(x - R.w / 2) < 1.3) continue;
      for (let z = 2.2; z + 1.6 < end - 1.4; z += 2.6) { const T = R.sub(x, z + 0.8); Fx.table(T, 1.4, 0.9, { h: 0.78, top: 'bst-oak' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) T.box(-0.5 + i * 0.33, 0.78, -0.2 + j * 0.4, 0.26, 0.04 + ((i + j) % 3) * 0.035, 0.34, [0x2f5d7c, 0x8b3a32, 0xe3d9bd, 0x3f6b4c, 0x5b4a7a][(i + j * 2) % 5]); }
      Fx.shelving(R.sub(x, end - 0.3, 'z-'), 1.9, { goods: 'bst-books', body: 'bst-oak', rows: 6, h: 2.2 });
    }
    R.sign(['생명의말씀사', '성경 · 신앙 서적 · 음반 · 선물'], R.w - 0.08, 2.3, c.z, 2.0, 0.44, 'x-', { bg: '#263d8c', fg: '#ffffff' });
    for (const [x, t] of [[2.0, '신간'], [R.w - 2.4, '성경 · 찬송']]) R.sign(t, x, 2.45, end - 0.5, 1.0, 0.18, 'z-', { bg: '#f1ead6', fg: '#263d8c' });
    R.person(R.w * 0.3, Math.min(end - 1.0, 4.6), 'x-'); R.person(R.w * 0.72, 3.0, 'z+'); blinds(R, 0xe9e2d0);
  },
};
const name2 = s => s.replace('사무소', '');
export { SHOPS };
