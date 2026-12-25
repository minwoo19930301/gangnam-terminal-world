import { loadArchitecture } from '../../assets/models/interior-architecture/model.js';
import { frame, finishes, W, D, G, FH, F2, ROOF, CEIL } from './banwon-frame.js';
import { facade } from './banwon-facade.js';
import { ground } from './banwon-ground.js';
import { planting } from './banwon-planting.js';
import { groundFloor } from './banwon-shops.js';
import { terraces } from './banwon-terrace.js';
import { upperFloor } from './banwon-upper.js';
import { backdrop } from './banwon-backdrop.js';

const [chickenService, selfBar] = await Promise.all([
  loadArchitecture('../neighborhood-shops/hanshin-table.glb'),
  loadArchitecture('../neighborhood-shops/hanshin-selfbar.glb'),
]);

// 반원상가, 서초구 신반포로23길 30. Rebuilt from an empty file on 2026-12-26.
// Fixed by evidence (data/research/banwon.json): the OSM outline, two storeys on
// a 1.2 m plinth (floors at 1.2 and 4.8 m, roof 8.4 m), the black stone entrance
// tower on the road side, the sign order on each elevation, the tent terraces of
// 한신치킨호프 and 감미옥 round the north-east corner and the green roof coat.
// Estimated: the column grid, every room boundary, the stair and lift positions
// and all fit-out. No JUNCTIONS or WELLS entry names this module; the park and
// both roads stay with the city.
export const meta = {
  id: 'banwon', name: '반원상가 · 한신치킨호프', claims: [413354848], claimRoads: [], claimAreas: [],
  sources: ['data/osm.json', 'refs/aerial/newcore_banwon.jpg',
    'refs/roadview/banwon_01_front.jpg', 'refs/roadview/banwon_02_across_towers.jpg',
    'refs/interior/banwon/notes.json', 'refs/interior/streets_islands/notes.json',
    'https://m.blog.naver.com/dockdm12/224444904805', 'https://m.blog.naver.com/fewlove11/224458808662',
    'https://m.blog.naver.com/qkrthwjd655/224448552779', 'https://m.blog.naver.com/chloe_ponggee/224455066913',
    'https://m.blog.naver.com/dktjtidnj/224459455661', 'https://m.blog.naver.com/h99578/224460314042',
    'https://www.youtube.com/watch?v=KFygWqMvrY8'],
};

// Room plan, local metres. [name, u0, v0, u1, v1, floor finish, ceiling height, ceiling finish, zone sub]
const terrazzo = { tex: 'bw-terrazzo', gloss: .3 };
const ROOMS1 = [
  ['파파&맘마', 0, 0, 9.4, 8.7, { tex: 'bw-wood', color: 0xd9c3a0 }, 2.75, 0xece7da, '가정식 식당'],
  ['아빠의마음', 9.4, 0, 19, 8.7, { tex: 'tile', color: 0xe2d6bf, scale: [1.2, 1.2] }, 2.7, 'bw-ceiling', '분식 · 포장'],
  ['고수타코 반포본점', 0, 8.7, 5, 18, { tex: 'tile', color: 0x6c6258, scale: [.8, .8] }, 2.9, 0x2b2c2d, '타코'],
  ['반원상가 관리실', 11.4, 8.7, 19, 14.5, 0x8f9692, 2.6, 'bw-ceiling', '관리사무소'],
  ['반원상가 공용 화장실', 11.4, 14.5, 19, 18, { tex: 'tile', color: 0xaebcc0, scale: [.6, .6], gloss: .3 }, 2.5, 0xe9e9e4, '공용 화장실'],
  ['서초21세기약국', 0, 22, 7.5, 31, { tex: 'tile', color: 0xf0efe8, scale: [1.2, 1.2], gloss: .5 }, 2.7, 'bw-ceiling', '약국'],
  ['우리은행', 7.5, 22, 19, D, { tex: 'carpet', color: 0x8c96a3 }, 2.8, 'bw-ceiling', '영업점'],
  ['우리은행', 0, 31, 7.5, D, { tex: 'carpet', color: 0x8c96a3 }, 2.8, 'bw-ceiling', '영업점'],
  ['불닭발땡초 동대문엽기떡볶이 신반포점', 23, 9.4, 28.7, 18, { tex: 'tile', color: 0x8b5f52, scale: [.9, .9] }, 2.7, 0xe8e3d7, '떡볶이'],
  ['파더스 김밥', 28.7, 9.4, 34.2, 18, { tex: 'tile', color: 0xdfd9c8, scale: [.9, .9], gloss: .3 }, 2.7, 'bw-ceiling', '김밥'],
  ['한신치킨호프 주방', 34.2, 14.4, 39.7, 18, { tex: 'tile', color: 0xb9433a, scale: [.6, .6] }, 2.6, 0xe4e1d8, '주방'],
  ['PICNIC STORAGE', 39.7, 14.4, W, 18, { tex: 'bw-wood', color: 0xcbb48d }, 2.7, 0x3d4a45, '피크닉 대여소'],
  ['더감사헤어', 23, 22, 30, D, { tex: 'bw-wood', color: 0xe6d8c2 }, 2.8, 0xf0ede6, '미용실'],
  ['신반포 문구 · 도장 · 열쇠', 36.4, 22, W, 24.5, 0xb9b7a8, 2.6, 'bw-ceiling', '문구 · 도장 · 열쇠'],
  ['감미옥 주방', 30, 34.3, W, D, { tex: 'tile', color: 0xb9433a, scale: [.6, .6] }, 2.6, 0xe4e1d8, '주방'],
];
const ROOMS2 = [
  ['비에이블 스터디카페', 23, 0, W, 18, { tex: 'bw-wood', color: 0xb99b74 }, 3.0, 0x33373a, '열람석 · 라운지'],
  ['이비인후과', 0, 0, 19, 8.7, { color: 0xddd9cd, gloss: .3 }, 2.7, 'bw-ceiling', '접수 · 대기실'],
  ['이비인후과', 0, 8.7, 5, 18, { color: 0xddd9cd, gloss: .3 }, 2.7, 'bw-ceiling', '진료 복도'],
  ['이비인후과', 11.4, 8.7, 19, 14.5, { color: 0xd4dbd6, gloss: .3 }, 2.7, 'bw-ceiling', '진료실'],
  ['반원상가 2층 화장실', 11.4, 14.5, 19, 18, { tex: 'tile', color: 0xaebcc0, scale: [.6, .6], gloss: .3 }, 2.5, 0xe9e9e4, '공용 화장실'],
  ['탑스터디 학원', 0, 22, 9.1, D, { tex: 'carpet', color: 0x76849a }, 2.7, 'bw-ceiling', '강의실 · 자습실'],
  ['반원 태권도 · 줄넘기', 9.1, 22, 19, D, { tex: 'bw-mat' }, 3.1, 0xe6e4dc, '수련장'],
  ['고운결에스테틱', 23, 22, 30, D, { tex: 'bw-wood', color: 0xe3d3bb }, 2.7, 0xf1ece2, '피부관리'],
  ['반원 E&I 피아노', 30, 22, W, D, { tex: 'bw-wood', color: 0xc39a68 }, 2.8, 0xefe9dc, '레슨실'],
];

export function build(K) {
  finishes(K);
  const F = frame(K), { P, rect, poly, B, Bs, wall, slab, hp, sign, zone, spawn, rod, rail } = F;
  const fp = rect(0, 0, W, D), stairHole = rect(5.15, 8.85, 11.25, 17.8);
  const plaster = 0xe8e3d7, core = 0xdcd8cd;
  const uses = ['은행 · 약국 · 음식점', '스터디카페 · 의원 · 학원 · 태권도 · 피아노'];

  // ---- structure: plinth, two floor plates, roof -------------------------
  K.prism(fp, -.12, G - .02, { mat: 'bw-concrete' });
  K.slab(fp, G, { mat: terrazzo, thick: .1, under: false, edge: false });
  K.slab(fp, F2, { mat: terrazzo, holes: [stairHole], thick: .24, under: 0xd9d6cc, edgeMat: 0xb9b6ad });
  K.slab(fp, ROOF, { mat: { tex: 'bw-roof', color: 0xc4cec6 }, thick: .24, under: 0xd9d6cc });
  K.zone({ name: '반원상가', floor: '1F', sub: uses[0], poly: fp, y0: G, y1: G + FH, priority: 8 });
  K.zone({ name: '반원상가', floor: '2F', sub: uses[1], poly: fp, y0: F2, y1: F2 + FH, priority: 8 });

  // Room floors and suspended ceilings lie just clear of the structural slab.
  const finish = (rooms, y, floor) => rooms.forEach(([name, a, b, c, d, mat, ch, ceil, sub]) => {
    hp(mat, a, b, c, d, y + .008);
    hp(ceil, a + .08, b + .08, c - .08, d - .08, y + ch, false);
    if (name !== '반원상가 관리실') zone(name, floor, a + .1, b + .1, c - .1, d - .1, y, y + FH, sub, name.includes('화장실') ? 25 : 20);
  });
  finish(ROOMS1, G, '1F'); finish(ROOMS2, F2, '2F');
  // 한신치킨호프 and 감미옥 are not rectangles; their names are used by the shop counters (js/shopping/outdoor.js).
  const hanshin = poly([[23, 0], [W, 0], [W, 14.4], [34.2, 14.4], [34.2, 9.4], [23, 9.4]]);
  const gammiok = poly([[30, 22], [36.4, 22], [36.4, 24.5], [W, 24.5], [W, 34.3], [30, 34.3]]);
  K.hpoly({ tex: 'concrete', color: 0x8a857b }, hanshin, G + .008, true);
  K.hpoly(0xe8e3d7, hanshin, G + 2.73, false);
  K.zone({ name: '한신치킨호프 · 반원칼국수 (한 가게)', floor: '1F', poly: hanshin, y0: G, y1: G + FH, sub: '111호 · 반원식당 · 한식당', priority: 24 });
  K.hpoly({ tex: 'concrete', color: 0x5f5d59 }, gammiok, G + .008, true);
  K.hpoly(0x2e2f30, gammiok, G + 3.05, false);
  K.zone({ name: '감미옥', floor: '1F', poly: gammiok, y0: G, y1: G + FH, sub: '참숯돼지갈비', priority: 24 });
  zone('감미옥 야장', '1F', W, 24, W + 3.5, 35, G, G + 3.1, '참숯돼지갈비 · 야외 좌석', 26);
  zone('한신치킨 야장', '1F', 24, -3.5, W + 3.5, 0, G, G + 3.1, '북측 천막 · 공원 가장자리', 26);
  zone('한신치킨 야장', '1F', W, 0, W + 3.5, 16, G, G + 3.1, '동측 천막', 26);
  // corridor ceilings: the 4 m cross passage, the north-south passage and the lift lobby
  for (const [y, c] of [[G, 2.75], [F2, 2.75]]) {
    hp('bw-ceiling', .1, 18.08, W - .1, 21.92, y + c, false);
    hp('bw-ceiling', 19.08, .1, 22.92, 18.08, y + c, false);
    hp('bw-ceiling', 19.08, 21.92, 22.92, D - .1, y + c, false);
  }

  // ---- columns on a 6 to 7 m grid (estimated) ----------------------------
  const gu = [0, 6.3, 12.6, 19, 23, 29.7, 36.4, W], gv = [0, 6, 12, 18, 22, 28, 34, D];
  for (const u of gu.slice(1, -1)) for (const v of gv.slice(1, -1)) {
    const inStair = u > 5 && u < 11.5 && v > 8.7 && v <= 18, inLift = u > 19 && u < 23 && v > 28 && v < 34;
    const hall = (u > 23 && v < 9.4) || (u > 34.2 && v < 14.4) || (u >= 30 && v > 24.5 && v < 34.3);
    if (inStair || inLift) continue;
    for (const y of [G, F2]) Bs(u, y, v, hall && y === G ? .5 : .46, CEIL, hall && y === G ? .5 : .46, y === G && hall ? 0xd8d2c4 : core);
  }

  // ---- partitions (always built: they carry collision) -------------------
  const part = (y, a, b, c, d, ops = [], mat = plaster) => wall(a, b, c, d, y, y + CEIL, { mat, thick: .16, openings: ops.map(([at, w, h = 2.3, sill = 0]) => ({ at, w, y0: y + sill, y1: y + h })) });
  // 1F
  part(G, .1, 18, 19, 18, [[3.9, 1.3, 2.3], [6.6, 2.9, 2.7], [13.2, .95, 2.1], [17, .95, 2.1]]);
  part(G, .1, 22, 19, 22, [[5.2, 1.7, 2.4], [14.6, 2.2, 2.4]]);
  part(G, 23, 18, W - .1, 18, [[8.4, 2.4, 2.4]]);
  part(G, 23, 22, W - .1, 22, [[9.5, 2.2, 2.4], [14.35, .9, 2.1], [17.6, 3, 2.3, .95]]);
  part(G, 19, .1, 19, 18, [[4.1, 1.8, 2.4], [10.5, 1.0, 2.1]]);
  part(G, 23, .1, 23, 18, [[4.1, 1.8, 2.4], [13.5, 1.8, 2.4]]);
  part(G, 19, 22, 19, D - .1);
  part(G, 23, 22, 23, D - .1, [[4.5, 1.6, 2.4]]);
  part(G, .1, 8.7, 19, 8.7); part(G, 9.4, .1, 9.4, 8.7);
  part(G, 11.4, 14.5, 19, 14.5); part(G, 15.2, 14.5, 15.2, 18);
  part(G, 34.2, .1, 34.2, 18, [[4.45, 7.2, 2.6]]);
  part(G, 23, 9.4, 34.2, 9.4); part(G, 28.7, 9.4, 28.7, 18);
  part(G, 34.2, 14.4, W - .1, 14.4, [[1.0, .9, 2.1], [3.3, 2.2, 2.0, 1.0]]); part(G, 39.7, 14.4, 39.7, 18);
  part(G, 30, 22, 30, D - .1); part(G, 36.4, 22, 36.4, 24.5); part(G, 36.4, 24.5, W - .1, 24.5);
  part(G, 30, 34.3, W - .1, 34.3, [[1.2, .9, 2.1], [6.5, 2.6, 2.0, 1.0]]);
  part(G, 7.5, 22, 7.5, 31); part(G, .1, 31, 7.5, 31);
  wall(8.3, 17.9, 11.4, 17.9, G, G + CEIL, { mat: core, thick: .16 });           // store under the upper flight
  // 2F
  part(F2, .1, 18, 19, 18, [[2.5, 1.4, 2.3], [8.25, 6.1, 2.9], [13.2, .95, 2.1], [17, .95, 2.1]]);
  part(F2, .1, 22, 19, 22, [[5, 1.8, 2.3], [14, 1.8, 2.3]]);
  part(F2, 23, 18, W - .1, 18, [[8.4, 2.2, 2.4]]);
  part(F2, 23, 22, W - .1, 22, [[10, 1.8, 2.3]]);
  part(F2, 19, .1, 19, 18, [[4.1, 1.6, 2.3]]);
  part(F2, 23, .1, 23, 18);
  part(F2, 19, 22, 19, D - .1);
  part(F2, 23, 22, 23, D - .1, [[4.5, 1.6, 2.3]]);
  part(F2, .1, 8.7, 19, 8.7, [[2.5, 1.4, 2.3], [15.2, 1.2, 2.2]]);
  part(F2, 11.4, 14.5, 19, 14.5); part(F2, 15.2, 14.5, 15.2, 18);
  part(F2, 9.1, 22, 9.1, D - .1); part(F2, 30, 22, 30, D - .1);

  // ---- stair core: two 2.6 m flights round a spine wall ------------------
  for (const y of [G, F2]) {
    wall(5, 8.7, 5, 18, y, y + CEIL, { mat: core, thick: .2 });
    wall(11.4, 8.7, 11.4, 18, y, y + CEIL, { mat: core, thick: .2 });
  }
  wall(8.3, 10.45, 8.3, 17.8, G, F2 + 1.05, { mat: core, thick: .22 });
  const tread = { tex: 'bw-granite', color: 0xcfcbc0 };
  K.ramp(...P(6.7, 17.8), ...P(6.7, 10.45), { ya: G, yb: G + FH / 2, w: 2.6, steps: true, rails: false, mat: tread, nosing: 0x3a3d3f, sideMat: core });
  slab(5.12, 8.82, 11.28, 10.45, G + FH / 2, { mat: tread, thick: .18, under: core });
  K.ramp(...P(9.75, 10.45), ...P(9.75, 17.8), { ya: G + FH / 2, yb: F2, w: 2.6, steps: true, rails: false, mat: tread, nosing: 0x3a3d3f, sideMat: core });
  // sloping soffit of the upper flight, seen from the hall below
  F.Q(core, [[8.42, G + FH / 2 - .2, 10.45], [11.3, G + FH / 2 - .2, 10.45], [11.3, F2 - .2, 17.8], [8.42, F2 - .2, 17.8]], [0, -1, 0]);
  const hand = { color: 0x7b5a3c, gloss: .3 };
  for (const [u, a, b] of [[5.16, G, G + FH / 2], [8.14, G, G + FH / 2]]) rod([u, a + .92, 17.7], [u, b + .92, 10.5], .03, hand);
  for (const [u, a, b] of [[8.46, G + FH / 2, F2], [11.26, G + FH / 2, F2]]) rod([u, a + .92, 10.5], [u, b + .92, 17.7], .03, hand);
  rod([5.2, G + FH / 2 + .92, 8.92], [11.2, G + FH / 2 + .92, 8.92], .03, hand);
  rail(5.2, 17.78, 8.2, 17.78, F2, F2, { h: 1.1, step: 1 });
  for (const y of [G, F2]) {
    sign('계단', 6.7, y + 2.9, 18.1, 1.4, .36, 'S', '#306655', '#fff');
    sign(['승강기', '▼'], 21, y + 2.45, 22.3, 1.3, .5, 'N', '#33475a', '#fff');
  }
  for (const [u, v] of [[6.7, 14], [9.75, 14], [8.2, 9.6]]) { B(u, F2 + 3.29, v, 1.2, .06, .3, 'emit'); B(u, F2 + 3.33, v, 1.3, .03, .4, 0xb9bcb8); }
  B(5.14, G + 2.5, 14, .06, .14, .9, 'emit'); B(11.26, G + FH / 2 + 2.4, 14, .06, .14, .9, 'emit');
  sign('창고', 9.85, G + 1.9, 17.99, .6, .2, 'S', '#d9d5c9', '#4b4f4c');
  B(9.85, G, 17.985, .95, 2.05, .04, 0x9da39f); B(9.5, G + 1, 18.01, .04, .14, .03, 0x55595a);

  // ---- lift --------------------------------------------------------------
  const [ex, ez] = P(21, 31.4);
  K.elevator({ name: '반원상가 승강기', x: ex, z: ez, rotY: F.dir.N, w: 2.5, d: 2.5, floors: [{ label: '1F', y: G, name: uses[0] }, { label: '2F', y: F2, name: uses[1] }], mat: 0xc8c7bd });
  for (const y of [G, F2]) for (const u of [19.4, 22.6]) wall(u < 21 ? 19.08 : 22.25, 30.15, u < 21 ? 19.75 : 22.92, 30.15, y, y + CEIL, { mat: core, thick: .16 });

  facade(F);
  const road = ground(F);
  planting(F, road);
  terraces(F, chickenService);
  groundFloor(F, { chickenService, selfBar });
  upperFloor(F);
  backdrop(F);

  K.spawn({ name: '반원상가 정면 · 로드뷰', x: -156.3, y: 0, z: -390.6, yaw: 289.5 * Math.PI / 180 });
  K.spawn({ name: '신반포로23길 · 어린이 보호구역', x: -156.3, y: 0, z: -390.6, yaw: 80 * Math.PI / 180 });
  spawn('반원상가 1층 통로', 16.8, G, 20, 'E'); spawn('한신치킨호프 111호', 38.5, G, 7, 'S');
  spawn('한신치킨 야장 · 공원 쪽', 37.8, G, -5.3, 'S'); spawn('반원어린이공원 접면', 21, 0, -9.4, 'S');
  spawn('비에이블 스터디카페', 31.4, F2, 15.6, 'N'); spawn('탑스터디 학원', 5, F2, 24.5, 'S'); spawn('반원 태권도 · 줄넘기', 14, F2, 24.5, 'S');
}
