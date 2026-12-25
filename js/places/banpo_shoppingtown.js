// 반포쇼핑타운 1~8동: eight 1981 근린상가 bars on real OSM footprints along the
// north side of 신반포로. Rebuilt 2026-12-26 as a set of modules:
//
//   banpo_shoppingtown.js            block frame, structural grid, slabs, envelope, rooms
//   banpo_shoppingtown-tools.js      block / room / furniture drawing frames
//   banpo_shoppingtown-materials.js  claddings and interior finishes
//   banpo_shoppingtown-tenants.js    sourced tenants and the trades of the other rooms
//   banpo_shoppingtown-core.js       stair hall, lift, toilets, lobbies, corridors
//   banpo_shoppingtown-facade.js     street fronts, signboards, entrances, roofs
//   banpo_shoppingtown-furniture.js  furniture and fittings
//   banpo_shoppingtown-fitouts.js    room fronts toward the corridor, and which fit-out a room gets
//   banpo_shoppingtown-shops.js      1F trades and the few upper shops
//   banpo_shoppingtown-services.js   salons, clinics, academies, offices (2F~5F)
//   banpo_shoppingtown-traced.js     B1 restaurants and 짱솔학원, traced from the 2025–26 visitor photos
//
// What is sourced and what is estimated is recorded in
// data/research/banpo_shoppingtown.json. In short: B1 + 5 storeys
// (https://www.mk.co.kr/news/economy/501214, https://v.daum.net/v/20110829170931770),
// the claddings, the named tenants' block and floor, the 4동 lift and the 4동/5동
// door fronts are sourced. Storey heights (6 / 4 / 3.5 m, roof at 18 m), the
// 7 m structural bay, the central corridor, the stair and lift position, room
// boundaries and all furniture are reconstructions. No JUNCTIONS or WELLS name
// this module: every basement is entered from its own block.
import { blockFrame, makeTool, roomTool, seeded } from './banpo_shoppingtown-tools.js';
import { registerMaterials } from './banpo_shoppingtown-materials.js';
import { programme, USES } from './banpo_shoppingtown-tenants.js';
import { coreStructure, dressCommon } from './banpo_shoppingtown-core.js';
import { buildFacade, windowUnit } from './banpo_shoppingtown-facade.js';
import { frontSpec, fitRoom } from './banpo_shoppingtown-fitouts.js';

export const meta = {
  id: 'banpo_shoppingtown',
  name: '반포쇼핑타운 1~8동',
  claims: [413280003, 131327730, 131327731, 413372923, 413372924, 413372925, 413372927, 413372928],
  sources: [
    'https://www.localnaeil.com/News/View/640227',
    'https://www.localnaeil.com/News/View/650226',
    'https://www.goodoc.co.kr/hospitals/22651',
    'https://www.goodoc.co.kr/hospitals/13473',
    'https://realty.daangn.com/biz-profiles/4109041',
    'https://polle.com/place/10gAJu/%ED%95%98%EC%96%80%EC%A7%91',
    'https://v.daum.net/v/20110829170931770',
    'https://www.mk.co.kr/news/economy/501214',
    'https://www.lge.co.kr/support/find-service-center-136',
    'https://bestshop.lge.co.kr/shop/detail-ST00003065',
    'https://www.lifebook.co.kr/goods/brand_kn.asp',
    'https://yeyak.seoul.go.kr/web/reservation/selectReservView.do?rsv_svc_id=S251117092208707190',
    'https://lewellclinic.com/',
    'https://marupsy.imweb.me/index',
    'https://www.gangmom.kr/institute/65b7afadb836838137326fa4',
    'https://www.gangmom.kr/institute/65b7af58b8368381372f0c24',
    'https://allhakwon.com/academy/15345',
    'https://www.openstreetmap.org/',
    'refs/roadview/manifest.json',
    'refs/roadview/bp_01_banpo_shoppingtown_exit82_north.jpg',
    'refs/roadview/bp_02_banpo_shoppingtown_gotomall_canopy_west.jpg',
    'refs/roadview/bp_03_sinbanporo_east_banpo_6_8dong_red_brick.jpg',
    'refs/roadview/street_01_sinbanpo_median_busstop_E.jpg',
    'refs/roadview/police_02_box_and_exit3_W.jpg',
    'refs/roadview/gb_05_sinbanporo_east_bus_shelters_terminal_side.jpg',
    'refs/roadview/cc_02_sinbanporo_west_from_main_gate_tan_block_led.jpg',
    'refs/aerial/bp_34.jpg', 'refs/aerial/bp_67.jpg',
    'refs/aerial/bp_east.jpg', 'refs/aerial/bp_far.jpg', 'refs/aerial/bp_west.jpg',
    'refs/interior/bp_inside/notes.json',
  ],
};

const LABELS = ['B1', '1F', '2F', '3F', '4F', '5F'];
// Painted corridor schemes of an old shopping block: wall, dado, door leaf, trim.
const SCHEMES = [
  { wall: 0xece8dc, dado: 0xb7c6b5, door: 'bst-door-green', trim: 0x6f8a7c, accent: '#2f6b4f', tile: 'bst-jade-tile' },
  { wall: 0xeeeae2, dado: 0xd9c9a8, door: 'bst-door-wood', trim: 0x8a6a45, accent: '#7a4a25', tile: 'bst-wall-tile' },
  { wall: 0xe9ebea, dado: 0xafc0ce, door: 'bst-door-blue', trim: 0x5f7f9c, accent: '#2f5f8f', tile: 'bst-blue-tile' },
  { wall: 0xf0ece6, dado: 0xcfc9c0, door: 'bst-door-grey', trim: 0x7d8587, accent: '#3d4a55', tile: 'bst-wall-tile' },
  { wall: 0xf1ebdf, dado: 0xd9bdb3, door: 'bst-door-cream', trim: 0xa27468, accent: '#8f3f3a', tile: 'bst-jade-tile' },
];
const CORRIDOR_FLOOR = ['bst-vinyl-cream', 'bst-vinyl-green', 'bst-vinyl-grey', 'bst-vinyl-buff', 'bst-upper-tile'];
const LOBBY_FLOOR = ['bst-terrazzo', 'bst-terrazzo-green', 'bst-terrazzo-rose'];

// Every room as built, for tools and tests: block, storey, extents along the block, tenant and trade.
export const ROOMS = [];

export function build(K) {
  ROOMS.length = 0;
  registerMaterials(K);
  meta.claims.forEach((id, i) => {
    const b = K.osmBuilding(id)[0];
    if (!b) throw new Error(`반포쇼핑타운 ${i + 1}동 OSM footprint missing`);
    buildBlock(K, i + 1, b.poly);
  });
}

function buildBlock(K, n, osmPoly) {
  const F = blockFrame(K, osmPoly);
  const { W, D, front, back, angle, P, rect, local, c, s } = F;
  let poly = osmPoly;
  // bp01: 3·4동 step back 1 m over their last 4.5 m at the east end.
  const recessedEnd = n === 3 || n === 4, recessU = W / 2 - 4.5;
  if (recessedEnd) {
    const [a, b] = poly.slice(0, 2).map(local);
    const v = a[1] + (b[1] - a[1]) * (recessU - a[0]) / (b[0] - a[0]);
    poly = [poly[0], P(recessU, v), P(recessU, v - 1), P(b[0], b[1] - 1), ...poly.slice(2)];
  }
  const frontAt = u => front - (recessedEnd && u > recessU ? 1 : 0);
  const inside = (u, v) => K.pointInPoly(...P(u, v), poly);
  const rectInside = (a, v, q, t) => rect(a, v, q, t).every(p => K.pointInPoly(...p, poly));
  const isBrick = n >= 6;
  const facadeMat = isBrick ? 'bst-brick' : n === 5 ? 'bst-ochre-tile' : n <= 2 ? 'bst-light-tile' : 'bst-tile';
  const pierMat = isBrick ? 'bst-brick-pier' : n === 5 ? 'bst-ochre-tile' : n <= 2 ? 'bst-light-tile' : 'bst-tile-pier';
  const reveal = isBrick ? 0x8b4934 : n === 5 ? 0x875c39 : 0xae9e97;
  const floorYs = [K.LEVELS.B1, 0, 4, 7.5, 11, 14.5], roof = 18;
  const T0 = makeTool(K, F);

  // Structural grid: about 7 m bays between the facade piers, two window
  // modules a bay. Room partitions sit on module lines, so no wall meets glass.
  const mainRight = recessedEnd ? recessU : W / 2;
  const pierCount = Math.max(3, Math.round((mainRight + W / 2) / 7)), pierStep = (mainRight + W / 2) / pierCount, m = pierStep / 2;
  const lines = Array.from({ length: pierCount * 2 + 1 }, (_, k) => -W / 2 + k * m);
  if (recessedEnd) lines.push(W / 2);
  const modules = lines.slice(0, -1).map((a, i) => ({ a, q: lines[i + 1], i, recess: recessedEnd && i === lines.length - 2 }));
  // Core: stair hall and toilets at the back, lift and lobby at the front.
  // The rear lobby reaches further west than the front one, so the stair landing has room.
  const gLf = Math.max(...lines.filter(u => u <= -3.2));
  const gL = Math.max(...lines.filter(u => u <= -5.4)), gR = Math.min(...lines.filter(u => u >= 4.6)), gRb = Math.min(...lines.filter(u => u >= 8.3));
  const entryU = n === 4 ? -0.5 : -1.5;

  const edges = poly.map((a, i) => {
    const b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, nz] = K.orient(poly)[i];
    return { a, b, L, nx, nz, rotY: Math.atan2(nx, nz), tx: (b[0] - a[0]) / L, tz: (b[1] - a[1]) / L, edge: i, la: local(a), lb: local(b) };
  });
  const endEdges = edges.filter(e => Math.abs(e.nx * c - e.nz * s) > 0.65 && e.L > 2);
  const upperDeck = poly.map(([x, z], i) => {
    const a = edges[(i + edges.length - 1) % edges.length], b = edges[i];
    const inset = .09 / Math.max(.6, 1 + a.nx * b.nx + a.nz * b.nz);
    return [x - (a.nx + b.nx) * inset, z - (a.nz + b.nz) * inset];
  });
  const stairHole = rect(-3.65, -6.49, 4.66, -1.85);
  K.groundHole(stairHole);

  const B = {
    K, n, F, T0, poly, upperDeck, W, D, front, back, angle, P, rect, local, c, s, inside, rectInside, frontAt,
    isBrick, facadeMat, pierMat, reveal, floorYs, roof, labels: LABELS, recessedEnd, recessU, mainRight,
    pierCount, pierStep, m, lines, modules, gL, gLf, gR, gRb, entryU, edges, endEdges, stairHole, floors: [],
  };

  floorYs.forEach((y, f) => {
    const label = LABELS[f], next = f === 5 ? roof : floorYs[f + 1];
    const ceilingH = f === 0 ? 2.4 : f === 1 ? 3.0 : 2.7, ceiling = y + ceilingH;
    const ch = f === 0 ? 1.6 : f === 1 ? 1.75 : 1.15;        // corridor half width
    const scheme = SCHEMES[(n * 2 + f * 3) % SCHEMES.length];
    const floorMat = f === 0 ? { tex: 'bst-polished-tile', scale: [0.6, 0.6] } : f === 1 ? LOBBY_FLOOR[n % 3] : CORRIDOR_FLOOR[(n + f * 2) % CORRIDOR_FLOOR.length];
    const FL = { f, label, y, next, ceiling, ceilingH, ch, scheme, floorMat, rooms: [], tv: -Math.max(ch + 0.1, 1.65), T: makeTool(K, F, 0, 0, y) };
    B.floors.push(FL);

    K.slab(f >= 2 ? upperDeck : poly, y, { mat: floorMat, uvRot: angle, under: 'bst-plaster', thick: 0.24, edge: false, holes: f === 0 ? [] : [stairHole] });
    K.hpoly('bst-acoustic', f >= 2 ? upperDeck : poly, ceiling, false, [stairHole], angle);
    if (f >= 2) K.coveredLightWell(rect(-W / 2 - 1.5, back - 1.5, W / 2 + 1.5, front + 1.5), y, ceiling);

    // ---- rooms on the grid -------------------------------------------------
    const usable = (mod, side) => {
      const v0 = side > 0 ? ch + 0.1 : back + 0.34, v1 = side > 0 ? frontAt((mod.a + mod.q) / 2) - 0.34 : -ch - 0.1;
      return rectInside(Math.max(mod.a, -W / 2 + 0.3) + 0.05, v0, Math.min(mod.q, W / 2 - 0.3) - 0.05, v1);
    };
    const run = (list, side) => { const out = []; for (const mod of list) { if (!usable(mod, side)) break; out.push(mod); } return out; };
    const west = modules.filter(mod => mod.q <= gL + 1e-6).reverse(), westF = modules.filter(mod => mod.q <= gLf + 1e-6).reverse(), eastF = modules.filter(mod => mod.a >= gR - 1e-6), eastB = modules.filter(mod => mod.a >= gRb - 1e-6);
    let spans = { FW: run(westF, 1), FE: run(eastF, 1), BW: run(west, -1), BE: run(eastB, -1) };
    if (f === 0) {
      // No windows below ground: units are an even split of each wing, about 5.6 m wide.
      for (const key of Object.keys(spans)) {
        const list = spans[key]; if (!list.length) continue;
        const a = Math.min(...list.map(x => x.a)), q = Math.max(...list.map(x => x.q)), count = Math.max(1, Math.round((q - a) / 5.6));
        const cuts = Array.from({ length: count }, (_, i) => ({ a: a + (q - a) * i / count, q: a + (q - a) * (i + 1) / count }));
        spans[key] = key[1] === 'W' ? cuts.reverse() : cuts;
      }
    }
    FL.spans = spans;
    const plan = programme(n, label, Object.fromEntries(Object.entries(spans).map(([k, list]) => [k, list.length])));
    let serial = 0;
    for (const key of ['FW', 'FE', 'BW', 'BE']) {
      const side = key[0] === 'F' ? 1 : -1, list = spans[key];
      for (const tenant of plan[key]) {
        const mods = list.slice(tenant.i0, tenant.i0 + tenant.mods);
        let a = Math.min(...mods.map(x => x.a)), q = Math.max(...mods.map(x => x.q));
        a = Math.max(a, -W / 2 + 0.24); q = Math.min(q, W / 2 - 0.24);
        const mid = (a + q) / 2, vc = side > 0 ? ch : -ch;
        const vEnd = side > 0 ? Math.min(...mods.map(x => frontAt((x.a + x.q) / 2))) - 0.24 : back + 0.24;
        serial++;
        const no = tenant.no || (f === 0 ? `지하 ${serial}호` : `${f * 100 + serial}호`);
        const room = {
          ...tenant, key, side, a, q, mid, vc, vEnd, w: q - a, depth: Math.abs(vEnd - vc), mods, serial, no, n, f, label,
          street: f === 1 && side > 0, outerEnd: key[1] === 'W' ? a : q, coreEnd: key[1] === 'W' ? q : a,
          seed: n * 1000 + f * 100 + serial,
          // Which party wall is really the block's end wall (it has a window): 'L', 'R' or null, in room terms.
          endSide: a <= -W / 2 + 0.25 ? (side > 0 ? 'R' : 'L') : q >= W / 2 - 0.25 ? (side > 0 ? 'L' : 'R') : null,
        };
        room.front = frontSpec(room);
        FL.rooms.push(room);
      }
    }
    const names = FL.rooms.filter(r => r.named).map(r => r.name);
    K.zone({ name: `반포쇼핑타운 ${n}동`, floor: label, sub: [...new Set(names), USES[f]].join(' · '), poly, y0: y, y1: next - 0.03, priority: 2 });

    // ---- envelope with real apertures ---------------------------------------
    const openings = [], windows = [];
    const addWindow = (u, v, w, low, high, extra = {}) => {
      const p = P(u, v);
      openings.push({ x: p[0], z: p[1], w, y0: y + low, y1: y + high });
      windows.push({ u, v, w, low, high, sg: Math.sign(v), ...extra });
    };
    if (f >= 1) {
      const winW = isBrick ? 1.3 : 2.2, head = isBrick ? 2.3 : 2.5;
      for (const mod of modules) {
        const u = (mod.a + mod.q) / 2;
        for (const side of [1, -1]) {
          const v = side > 0 ? frontAt(u) : back;
          const core = side > 0 ? (u > gLf && u < gR) : (u > gL && u < gRb);
          if (f === 1 && (side > 0 || core)) continue;         // shopfronts and doors are built by the facade
          if (side < 0 && core) continue;                       // stair hall and toilets get their own windows
          const w = mod.recess && side > 0 ? 0.9 : f === 1 ? 2.4 : winW;
          if (![u - w / 2 - 0.25, u + w / 2 + 0.25].every(t => inside(t, v - side * 0.12))) continue;
          if (f === 1) addWindow(u, v, w, 0.9, 2.5, { shop: true });
          else addWindow(u, v, w, mod.recess && side > 0 ? 1.0 : 1.0, mod.recess && side > 0 ? 2.2 : head, { mod: mod.i });
        }
      }
      // Rear core: toilet louvre windows, and a window over the rear lobby.
      for (const u of [5.1 + (gRb - 5.1) * 0.25, 5.1 + (gRb - 5.1) * 0.75]) addWindow(u, back, 0.7, 1.75, 2.3, { louvre: true });
      if (f >= 2) addWindow((gL - 3.71) / 2, back, Math.min(1.3, -3.71 - gL - 0.7), 1.0, 2.3, {});
    }
    const endOpenings = [];
    if (f >= 1) for (const e of endEdges) {
      const [ua, va] = e.la, [ub, vb] = e.lb;
      for (const [v, w] of [[0, 1.2], [(ch + front) / 2, 1.5], [-(ch - back) / 2 - ch / 2, 1.5]]) {
        if (Math.abs(vb - va) < 0.5) continue;
        const t = (v - va) / (vb - va), at = t * e.L;
        if (!(at > w / 2 + 0.7 && at < e.L - w / 2 - 0.7)) continue;
        openings.push({ edge: e.edge, at, w, y0: y + 1.0, y1: y + 2.4 });
        endOpenings.push({ e, at, w, u: ua + (ub - ua) * t, v });
      }
    }
    FL.windows = windows; FL.endOpenings = endOpenings; FL.openings = openings;
    buildFacade.floorOpenings(B, FL, openings);    // 1F shopfronts, entrance, rear door
    K.polyWalls(poly, y, next, { mat: f === 0 ? 0xa29c8b : facadeMat, inner: f === 0 ? 0xd9d3c2 : scheme.wall, thick: 0.24, vBase: 0, capMat: f > 0 ? reveal : undefined, openings });
    // Lobby columns of the frame on the corridor line (clear of the door and the lift).
    for (let k = 1; k < pierCount; k++) {
      const u = lines[k * 2];
      if (u < gLf + 0.6 || u > gR - 0.6 || (u > 0.6 && u < 4.2) || (f === 1 && Math.abs(u - entryU) < 1.75)) continue;
      T0.solid(u, y, ch + 0.32, 0.5, ceilingH, 0.5, scheme.wall, { skip: ['top', 'bottom'] }); T0.box(u, y, ch + 0.32, 0.53, 1.05, 0.53, scheme.tile, { skip: ['bottom'] });
    }
    for (const win of windows) windowUnit(B, FL, win);
    for (const o of endOpenings) buildFacade.endWindow(B, FL, o);

    // ---- partitions and corridor fronts (structure; furniture is lazy) -------
    const drawn = new Set(), wings = {};
    for (const room of FL.rooms) {
      const { a, q, side, vc, vEnd } = room, v0 = Math.min(vc, vEnd), v1 = Math.max(vc, vEnd);
      for (const u of [a, q]) {
        const id = `${side}:${u.toFixed(2)}`;
        if (drawn.has(id) || Math.abs(u) > W / 2 - 0.3) continue;
        drawn.add(id);
        T0.wall(u, v0, u, v1, y, ceiling + 0.02, { mat: 0xeceae4, thick: 0.12 });
      }
      roomFrontWall(B, FL, room);
      ROOMS.push({ n, f, no: room.no, name: room.name, kind: room.kind, named: !!room.named, side, a, q, vc, vEnd, w: room.w, style: room.front.style });
      // Every other room is laid out mirrored, so neighbours of one trade do not repeat each other.
      const mirror = room.seed % 2 === 1 && !room.front.traced && room.front.style !== 'custom';
      const tool = mirror ? makeTool(K, F, side > 0 ? a : q, vc, y, [side > 0 ? 1 : -1, 0], [0, side]) : roomTool(K, F, a, q, vc, side, y);
      const toX = u => { const x = side > 0 ? q - u : u - a; return mirror ? room.w - x : x; };
      const R = Object.assign(tool, room, {
        B, FL, ch: ceilingH, scheme, rnd: seeded(room.seed), mirror,
        endSide: mirror && room.endSide ? (room.endSide === 'L' ? 'R' : 'L') : room.endSide,
        sx: room.street ? toX(room.sdoor) : room.w / 2,           // street door in room coordinates
        // Exterior windows of the far wall in room coordinates.
        windows: windows.filter(win => win.sg === side && win.u > a && win.u < q).map(win => ({ x: toX(win.u), w: win.w, low: win.low, high: win.high })),
      });
      (wings[room.key] ||= []).push(R);
      if (room.named && ['dining', 'convenience', 'appliance', 'optical', 'bookshop', 'fastfood', 'karaoke'].includes(room.kind)) {
        const [x, z] = P(room.mid, vc + side * 0.9);
        K.interact({ shop: room.name, x, y, z, r: 1.4, label: room.name + ' · 상품 문의' });
      }
    }
    // One lazy group per wing and side: a handful of neighbouring rooms share their draw calls.
    for (const [key, list] of Object.entries(wings)) {
      const a = Math.min(...list.map(r => r.a)), q = Math.max(...list.map(r => r.q)), side = list[0].side, vEnd = side > 0 ? Math.max(...list.map(r => r.vEnd)) : back + 0.24;
      K.detail({ floor: label, y0: y, y1: next, poly: rect(a - 0.15, side > 0 ? ch - 0.75 : vEnd - 0.1, q + 0.15, side > 0 ? vEnd + 0.1 : -ch + 0.75),
        name: `${n}동 ${label} ${key[1] === 'W' ? '서쪽' : '동쪽'} ${side > 0 ? '가로변' : '뒤편'} 점포 ${list.length}곳` }, () => list.forEach(fitRoom));
    }
  });

  coreStructure(B);
  for (const FL of B.floors) dressCommon(B, FL);
  buildFacade.exterior(B);

  // Arrival points. 1동's forecourt carries gotomall's G4 stair canopy, so arrive beside it.
  const spawn = (name, u, y, v, yaw = angle) => { const p = P(u, v); K.spawn({ name, x: p[0], y, z: p[1], yaw }); };
  if ([1, 4, 8].includes(n)) spawn(`${n}동 앞 · 신반포로`, -1.5, 0.025, front + (n === 1 ? 0.8 : 3.0));
  if (n === 2) spawn('2동 · LG전자 서비스센터', -8.5, 4, 0, angle + Math.PI / 2);
  if (n === 3) spawn('3동 · 지하 식당가', -6.8, -6, 0, angle + Math.PI / 2);
  if (n === 5) spawn('5동 · 일번지육개장', -18.5, -6, 0, angle + Math.PI / 2);
  if (n === 6) spawn('6동 · 반포좋은치과의원', -8.5, 7.5, 0, angle + Math.PI / 2);
  if (n === 8) spawn('8동 · 5층 학원가', -8.5, 14.5, 0, angle + Math.PI / 2);
  if (n === 4) { spawn('4동 · 담은 앞 지하통로', -7.4, -6, 0, angle + Math.PI / 2); spawn('4동 · 짱솔학원 복도', -W / 2 + 4, 4, 0, angle + Math.PI); }
  if (n === 6) spawn('6동 · 아리수포차 지하통로', -W / 2 + 4, -6, 0, angle + Math.PI);
  if (n === 7) spawn('7동 · 지하 안내판', -4.7, -6, front - 3, angle + Math.PI);
}

// The wall between a room and the corridor: door opening now, joinery later.
function roomFrontWall(B, FL, room) {
  const { T0 } = B, { y, ceiling, scheme, f } = FL, { a, q, vc, side, front, w } = room;
  const at = side > 0 ? w - front.dx : front.dx;            // distance from a along +u
  const inner = 0xeceae4, outer = scheme.wall;
  const mats = side > 0 ? { mat: inner, mat2: outer } : { mat: outer, mat2: inner };
  const door = { at, w: front.dw, y0: y, y1: y + front.dh };
  if (front.style === 'open') {
    // Open-fronted unit: a bulkhead over a wide opening, piers at both ends.
    T0.wall(a, vc, q, vc, y, ceiling + 0.02, { ...mats, thick: 0.12, openings: [{ at: w / 2, w: w - 0.5, y0: y, y1: y + 2.25 }] });
    return;
  }
  if (front.style === 'glass') {
    // Aluminium shopfront: glazing to 2.25 m, solid sign band above.
    T0.wall(a, vc, q, vc, y, y + 2.25, { mat: { tex: 'glass', color: front.tint ?? 0xb9d2d2 }, thick: 0.06, openings: [door] });
    T0.wall(a, vc, q, vc, y + 2.25, ceiling + 0.02, { ...mats, thick: 0.1 });
    return;
  }
  const openings = [door];
  if (front.style === 'half') {
    // Dado wall with borrowed-light glazing either side of the door.
    for (const [x0, x1] of front.lights(w)) openings.push({ at: side > 0 ? w - (x0 + x1) / 2 : (x0 + x1) / 2, w: x1 - x0, y0: y + 1.05, y1: y + 2.1 });
  }
  T0.wall(a, vc, q, vc, y, ceiling + 0.02, { mat: side > 0 ? (front.inner ?? inner) : (front.outer ?? outer), mat2: side > 0 ? (front.outer ?? outer) : (front.inner ?? inner), thick: 0.12, openings });
  if (f >= 1 && front.style !== 'custom') {
    // Painted dado on the corridor face.
    const dv = vc - side * 0.062, pieces = [[0, at - front.dw / 2], [at + front.dw / 2, w]];
    for (const [p0, p1] of pieces) if (p1 - p0 > 0.05) T0.panel(scheme.dado, a + (p0 + p1) / 2, y + 0.1, dv, p1 - p0, 0.95, side > 0 ? 'z-' : 'z+');
  }
}
