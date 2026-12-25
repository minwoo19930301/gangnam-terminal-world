// Modelled interior furniture of 세빛섬 and the park pavilions (2026-12-26, second round).
// Every repeated piece (sofa, chair, table, place setting, bottle, theatre seat ...) is one instanced
// shape; counters, back bars, partitions and host stands are merged kit geometry.
// Sizes follow ordinary contract furniture; the layouts they are used in are estimates
// (data/research/hangang.json: remodel_20261226).
import { C } from './hangang-kit.js';

export function createFurniture(K, F) {
  const { THREE } = K;
  const { box, rod, frame } = F;
  const DARK = [.13, .13, .14], STEEL = [.62, .64, .66], T = [1, 1, 1];
  // ---------- shape builder ----------
  function maker() {
    const parts = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3();
    const add = (g, x, y, z, c, rx = 0, ry = 0, rz = 0, s) => {
      const q = g.index ? g.toNonIndexed() : g; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), s ? new THREE.Vector3(...s) : one); q.applyMatrix4(M); q.computeVertexNormals();
      parts.push({ p: Array.from(q.attributes.position.array), n: Array.from(q.attributes.normal.array), c: Array(q.attributes.position.count).fill(c).flat() });
    };
    return {
      box: (w, h, d, x, y, z, c, ry = 0, rx = 0) => add(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, c, rx, ry),
      cyl: (r, h, x, y, z, c, seg = 10, r2 = r) => add(new THREE.CylinderGeometry(r2, r, h, seg), x, y + h / 2, z, c),
      ball: (r, x, y, z, c, s = [1, 1, 1], ry = 0) => add(new THREE.SphereGeometry(r, 8, 6), x, y, z, c, 0, ry, 0, s),
      ring: (r, t, x, y, z, c) => add(new THREE.TorusGeometry(r, t, 4, 12), x, y, z, c, Math.PI / 2),
      cone: (r, h, x, y, z, c, seg = 8) => add(new THREE.ConeGeometry(r, h, seg, 1, true), x, y + h / 2, z, c),
      done: () => F.merge(parts),
    };
  }
  const shapes = {
    // 2 m sofa: plinth on turned legs, two seat and two back cushions, arms, scatter pillows. Faces +z.
    sofa() { const m = maker();
      for (const x of [-.88, .88]) for (const z of [-.36, .36]) m.cyl(.03, .14, x, 0, z, DARK, 6, .022);
      m.box(2, .2, .9, 0, .14, 0, [.8, .8, .8]);
      for (const x of [-.44, .44]) { m.box(.84, .15, .66, x, .34, .09, T); m.box(.84, .4, .2, x, .42, -.32, [.92, .92, .92], 0, -.14); m.ball(.2, x * 1.5, .6, -.12, [1.22, 1.2, 1.12], [1, .9, .45], x * .5); }
      for (const x of [-.92, .92]) m.box(.16, .44, .9, x, .14, 0, [.86, .86, .86]);
      return m.done(); },
    // tub armchair
    armchair() { const m = maker();
      for (const x of [-.3, .3]) for (const z of [-.28, .28]) m.cyl(.025, .16, x, 0, z, DARK, 6, .018);
      m.box(.72, .16, .7, 0, .16, 0, [.8, .8, .8]); m.box(.56, .13, .54, 0, .32, .06, T);
      m.box(.72, .44, .15, 0, .3, -.28, [.92, .92, .92], 0, -.12); for (const x of [-.31, .31]) m.box(.12, .3, .62, x, .3, .03, [.86, .86, .86]);
      return m.done(); },
    // upholstered dining chair on a slim dark frame
    chair() { const m = maker();
      for (const x of [-.19, .19]) { m.box(.032, .45, .032, x, 0, .18, DARK); m.box(.032, .88, .032, x, 0, -.2, DARK, 0, -.07); }
      m.box(.44, .07, .44, 0, .44, 0, T); m.box(.42, .3, .045, 0, .58, -.235, [.93, .93, .93], 0, -.1);
      for (const z of [-.19, .18]) m.box(.38, .025, .025, 0, .3, z, DARK);
      return m.done(); },
    // bar stool with a foot ring and a low back
    stool() { const m = maker();
      m.cyl(.21, .025, 0, 0, 0, DARK, 12); m.cyl(.026, .7, 0, .025, 0, STEEL, 8); m.ring(.16, .012, 0, .3, 0, STEEL);
      m.cyl(.19, .07, 0, .72, 0, T, 12); m.box(.3, .16, .03, 0, .82, -.17, [.9, .9, .9]);
      return m.done(); },
    // round pedestal table, 1 m across (scale x/z for other sizes, y 1.45 for a high table)
    tableRound() { const m = maker();
      m.cyl(.3, .025, 0, 0, 0, DARK, 14); m.cyl(.045, .69, 0, .025, 0, DARK, 8); m.cyl(.44, .03, 0, .7, 0, [.78, .78, .78], 16); m.cyl(.5, .035, 0, .72, 0, T, 20);
      return m.done(); },
    // 0.8 m square table on four legs
    tableSquare() { const m = maker();
      for (const x of [-.34, .34]) for (const z of [-.34, .34]) m.box(.045, .71, .045, x, 0, z, [.7, .7, .7]);
      m.box(.72, .06, .72, 0, .65, 0, [.8, .8, .8]); m.box(.8, .035, .8, 0, .72, 0, T);
      return m.done(); },
    // 2.2 m refectory table on trestles, and its bench
    tableLong() { const m = maker();
      for (const x of [-.85, .85]) { m.box(.07, .7, .6, x, 0, 0, [.72, .72, .72]); m.box(.1, .05, .74, x, 0, 0, [.6, .6, .6]); }
      m.box(1.7, .06, .06, 0, .3, 0, [.7, .7, .7]); m.box(2.2, .045, .82, 0, .715, 0, T);
      return m.done(); },
    benchLong() { const m = maker();
      for (const x of [-.85, .85]) m.box(.06, .42, .3, x, 0, 0, [.72, .72, .72]);
      m.box(1.7, .05, .05, 0, .18, 0, [.7, .7, .7]); m.box(2.2, .045, .34, 0, .42, 0, T);
      return m.done(); },
    coffeeTable() { const m = maker();
      for (const x of [-.52, .52]) for (const z of [-.24, .24]) m.box(.035, .36, .035, x, 0, z, DARK);
      m.box(1.1, .02, .5, 0, .14, 0, [.75, .75, .75]); m.box(1.2, .035, .6, 0, .36, 0, T);
      m.box(.26, .025, .19, .3, .395, .05, [1.3, 1.25, 1.1], .3); m.cyl(.045, .07, -.3, .395, -.08, [1.2, 1.2, 1.15], 8);
      return m.done(); },
    // place setting: dinner plate, side plate, glass, napkin and cutlery. The diner sits on the +z side.
    setting() { const m = maker(), w = [1, 1, .98];
      m.cyl(.135, .012, 0, 0, 0, w, 14); m.cyl(.09, .006, 0, .012, 0, [.93, .93, .9], 12); m.cyl(.07, .01, -.2, 0, -.1, w, 10);
      m.cyl(.03, .1, .17, 0, -.15, [.78, .88, .9], 8, .036); m.box(.09, .012, .17, -.2, 0, .08, [.92, .88, .78]);
      m.box(.014, .006, .19, .17, 0, .04, STEEL); m.box(.014, .006, .17, .2, 0, .04, STEEL);
      return m.done(); },
    // coffee cup on a saucer with a small cake plate
    cup() { const m = maker();
      m.cyl(.07, .008, 0, 0, 0, T, 10); m.cyl(.034, .055, 0, .008, 0, T, 8, .042); m.cyl(.036, .004, 0, .058, 0, [.35, .22, .14], 8);
      m.cyl(.08, .008, .2, 0, .05, T, 10); m.box(.07, .04, .05, .2, .008, .05, [.8, .6, .4]);
      return m.done(); },
    // half-litre beer mug
    mug() { const m = maker();
      m.cyl(.04, .12, 0, 0, 0, [.95, .7, .22], 8); m.cyl(.042, .025, 0, .12, 0, [1.1, 1.08, 1], 8); m.ring(.03, .008, .05, .07, 0, [.8, .85, .85]);
      return m.done(); },
    // wine bottle with a label
    bottle() { const m = maker();
      m.cyl(.038, .2, 0, 0, 0, T, 8); m.cyl(.038, .05, 0, .2, 0, T, 8, .014); m.cyl(.014, .07, 0, .25, 0, T, 6); m.cyl(.016, .02, 0, .3, 0, [.5, .2, .15], 6);
      m.box(.05, .08, .004, 0, .06, .037, [2.2, 2.1, 1.8]);
      return m.done(); },
    // table vase with a few stems
    vase() { const m = maker();
      m.cyl(.035, .13, 0, 0, 0, [.8, .85, .85], 8, .025);
      for (let k = 0; k < 5; k++) { const a = k * 1.26; m.box(.006, .16, .006, Math.cos(a) * .02, .12, Math.sin(a) * .02, [.3, .45, .25]); m.ball(.022, Math.cos(a) * .035, .29 + (k % 2) * .03, Math.sin(a) * .035, T); }
      return m.done(); },
    // fixed auditorium seat with arms; faces +z
    seat() { const m = maker();
      m.box(.08, .4, .3, 0, 0, 0, DARK); m.box(.47, .1, .46, 0, .4, .02, T); m.box(.47, .52, .08, 0, .5, -.2, [.92, .92, .92], 0, -.1);
      for (const x of [-.255, .255]) m.box(.04, .22, .4, x, .44, 0, DARK);
      return m.done(); },
    // market parasol, 3 m across
    parasol() { const m = maker();
      m.cyl(.3, .05, 0, 0, 0, DARK, 10); m.cyl(.025, 2.5, 0, .05, 0, STEEL, 6); m.cone(1.5, .55, 0, 2.2, 0, T, 8);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; m.box(.012, .012, 1.45, Math.sin(a) * .72, 2.42, Math.cos(a) * .72, DARK, a, .36); }
      return m.done(); },
    // boxed goods on a shop shelf (a row of six)
    goods() { const m = maker();
      for (let i = 0; i < 6; i++) m.box(.13, .2 + (i % 3) * .04, .16, -.4 + i * .16, 0, 0, [[.9, .6, .3], [.7, .8, .75], [.75, .3, .28], [.3, .42, .62], [.95, .82, .4], [.9, .9, .88]][i]);
      return m.done(); },
  };
  const fabric = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // Furniture is batched per building and hidden while the visitor is far from it, so the halls cost
  // nothing from the plaza or the bridge. (The glass shows them again well before the gangways.)
  const HALLS = [{ c: [-880, -736], far: 165, meshes: [] }, { c: [-790, -820], far: 130, meshes: [] }, { c: [-890, -828], far: 120, meshes: [] }, { c: [-232, -862], far: 90, meshes: [] }];
  const hallOf = (x, z) => { let best = 0, d = Infinity; HALLS.forEach((h, i) => { const q = Math.hypot(x - h.c[0], z - h.c[1]); if (q < d) { d = q; best = i; } }); return best; };
  const geometries = {}, rows = {};
  K.onFrame((dt, t, player) => { for (const h of HALLS) { const show = Math.hypot(player.x - h.c[0], player.z - h.c[1]) < h.far; if (h.shown !== show) { h.shown = show; for (const m of h.meshes) m.visible = show; } } });
  // Put one piece. s: uniform scale or [sx, sy, sz].
  function put(kind, x, y, z, rot = 0, tint = 0xffffff, s = 1) {
    const hall = hallOf(x, z), key = kind + hall;
    rows[key] ??= F.batch('세빛섬 가구 ' + kind, geometries[kind] ??= shapes[kind](), fabric, { whole: true, onMesh: m => { HALLS[hall].meshes.push(m); HALLS[hall].shown = undefined; } });
    const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
    rows[key].push([x, y, z, sx, sy, sz, rot, tint]);
  }
  // ---------- occupancy, so generated layouts never overlap hand-placed pieces ----------
  const taken = [];
  const claim = (x, z, r, y) => taken.push([x, z, r, y]);
  const free = (x, z, r, y) => !taken.some(t => Math.abs(t[3] - y) < 2 && Math.hypot(t[0] - x, t[1] - z) < t[2] + r);
  const block = (x, z, w, d, rot, y, h = .7) => { const P = frame(x, z, rot); K.phys.addPolyWalls([P(-w / 2, -d / 2), P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2)], y + .02, y + h, .03, 'hangang'); };
  const hash = (x, z, k = 0) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  const sitter = (x, y, z, rot, k) => K.person(x, y, z, { sit: true, rotY: rot, outfit: ['knit', 'shirt', 'cardigan', 'blouse', 'suit', 'stripe'][k % 6] });

  // ---------- composed sets ----------
  // A table with chairs, settings and a centrepiece. o: seats, round, top (tint), chairs (tint), cloth, r (size), kind ('dining'|'cafe'|'beer'), people (0..1)
  function diningSet(x, y, z, o = {}) {
    const seats = o.seats ?? 4, round = o.round ?? seats !== 4, size = o.r ?? (seats > 6 ? 1.75 : seats > 4 ? 1.35 : seats > 2 ? .9 : .7), rot = o.rot ?? hash(x, z) * 1.5;
    const top = o.cloth ? 0xf1eee6 : o.top ?? 0xa9825a, P = frame(x, z, rot), reach = size / 2;
    put(round ? 'tableRound' : 'tableSquare', x, y, z, rot, top, round ? [size, 1, size] : [size / .8, 1, size / .8]);
    if (o.cloth) K.cyl({ x, y: y + .42, z, r: reach * .97, h: .3, mat: 0xe9e5db, seg: 16, solid: false });
    for (let k = 0; k < seats; k++) {
      const a = rot + k / seats * Math.PI * 2 + (round ? 0 : 0), cx = x + Math.sin(a) * (reach + .3), cz = z + Math.cos(a) * (reach + .3);
      put('chair', cx, y, cz, a + Math.PI, o.chairs ?? 0x6f7f78);
      const sx = x + Math.sin(a) * (reach - .24), sz = z + Math.cos(a) * (reach - .24);
      if (o.kind === 'cafe') put('cup', sx, y + .755, sz, a, 0xf4f2ec); else if (o.kind === 'beer') put('mug', sx, y + .755, sz, a); else put('setting', sx, y + .756, sz, a, 0xffffff, Math.min(1, reach / .5));
      if (hash(cx, cz, 3) < (o.people ?? .22) * .2) sitter(cx, y, cz, a + Math.PI, k + Math.round(x));
    }
    if (o.kind !== 'cafe' && o.kind !== 'beer') put('vase', x, y + .756, z, rot, [0xd9a2b0, 0xe8d27a, 0xf2efe6, 0xc98a6a][Math.floor(hash(x, z, 5) * 4)]);
    else if (o.kind === 'beer') put('bottle', x, y + .756, z, 0, 0x6a4a2a, .8);
    claim(x, z, reach + .75, y); block(x, z, size * .7, size * .7, rot, y, .74);
  }
  // A long beer-hall table with two benches.
  function beerSet(x, y, z, rot = 0, o = {}) {
    const P = frame(x, z, rot);
    put('tableLong', x, y, z, rot, o.top ?? 0xb08d63);
    for (const s of [-1, 1]) { const b = P(0, s * .62); put('benchLong', b[0], y, b[1], rot, o.top ?? 0xa5835c);
      for (const u of [-.7, 0, .7]) { const q = P(u, s * .22); put('mug', q[0], y + .762, q[1], rot + u); if (hash(q[0], q[1]) < (o.people ?? .3) * .2) { const c = P(u, s * .62); sitter(c[0], y, c[1], rot + (s > 0 ? Math.PI : 0), Math.round(u * 3 + x)); } } }
    claim(x, z, 1.5, y); block(x, z, 2.1, .8, rot, y, .74);
  }
  // Sofa, two armchairs, a coffee table and a rug. Faces `rot`.
  function loungeSet(x, y, z, rot = 0, o = {}) {
    const P = frame(x, z, rot), tint = o.tint ?? 0x51696b, w = o.w ?? 2;
    const s = P(0, -1.15), t = P(0, .1), a1 = P(-1.35, .35), a2 = P(1.35, .35);
    box(x, y + .004, z, w + 2.2, .012, 3, { tex: 'hg_carpet', color: o.rug ?? 0xd9d2c4 }, rot);
    put('sofa', s[0], y, s[1], rot, tint, [w / 2, 1, 1]); put('coffeeTable', t[0], y, t[1], rot, o.wood ?? 0xa9825a);
    if (o.chairs !== false) { put('armchair', a1[0], y, a1[1], rot + Math.PI / 2 + .25, o.accent ?? 0xb9a58a); put('armchair', a2[0], y, a2[1], rot - Math.PI / 2 - .25, o.accent ?? 0xb9a58a); }
    if (hash(x, z, 7) < (o.people ?? .5)) { const q = P(-.45, -1.05); sitter(q[0], y, q[1], rot, Math.round(x + z)); }
    claim(x, z, 2.3, y); block(s[0], s[1], w, .8, rot, y, .6); block(t[0], t[1], 1.1, .5, rot, y, .36);
  }
  // A single sofa with a coffee table in front (the call shape of the first model).
  function sofaAt(x, y, z, w = 3, rot = 0, tint = 0x51696b) { put('sofa', x, y, z, rot, tint, [w / 2, 1, 1]); claim(x, z, w / 2 + .4, y); block(x, z, w, .8, rot, y, .6); }
  function coffeeAt(x, y, z, w = 1.4, rot = 0) { put('coffeeTable', x, y, z, rot, 0xa9825a, [w / 1.2, 1, 1]); claim(x, z, .8, y); }
  // A high table with stools.
  function highTable(x, y, z, o = {}) {
    put('tableRound', x, y, z, 0, o.top ?? 0x8c6a48, [.7, 1.45, .7]);
    const n = o.stools ?? 3; for (let k = 0; k < n; k++) { const a = hash(x, z) * 6 + k / n * Math.PI * 2; put('stool', x + Math.sin(a) * .62, y, z + Math.cos(a) * .62, a + Math.PI, o.seat ?? 0x3f4a4c); }
    put(o.kind === 'beer' ? 'mug' : 'bottle', x + .1, y + 1.09, z, 0, 0x3d5a40, .8); claim(x, z, 1.05, y); block(x, z, .4, .4, 0, y, 1.05);
  }
  // Stools along the customer side of a counter.
  function stoolRow(ax, az, bx, bz, y, n, tint = 0x3f4a4c) {
    const rot = Math.atan2(-(bz - az), bx - ax); // counter runs along local x
    for (let k = 0; k < n; k++) { const t = (k + .5) / n; put('stool', ax + (bx - ax) * t, y, az + (bz - az) * t, rot + Math.PI, tint); }
  }
  // Fill a floor area with one kind of set on a staggered grid. make(x, z, index) places the set.
  function fill(poly, y, spacing, radius, ok, make) {
    const b = K.polyBBox(poly); let n = 0, row = 0;
    for (let z = b[1] + radius; z < b[3] - radius; z += spacing * .9, row++) for (let x = b[0] + radius + (row % 2) * spacing / 2; x < b[2] - radius; x += spacing) {
      const px = x + (hash(x, z, 1) - .5) * .5, pz = z + (hash(x, z, 2) - .5) * .5;
      if (![[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]].every(([dx, dz]) => K.pointInPoly(px + dx, pz + dz, poly)) || !ok(px, pz) || !free(px, pz, radius, y)) continue;
      make(px, pz, n++);
    }
    return n;
  }

  // ---------- joinery ----------
  // Service counter: recessed plinth, panelled front, stone top with an overhang. Local +z is the customer side.
  function counter(x, y, z, w, rot = 0, o = {}) {
    const P = frame(x, z, rot), d = o.d ?? .8, h = o.h ?? .95, front = o.front ?? { tex: 'hg_soffit_wood', color: 0xd9c4a6 };
    const at = (lx, lz) => P(lx, lz), b = (lx, ly, lz, bw, bh, bd, mat, solid) => { const p = at(lx, lz); box(p[0], y + ly, p[1], bw, bh, bd, mat, rot, solid); };
    b(0, 0, -.03, w - .08, .1, d - .12, 0x26292b); b(0, .1, 0, w, h - .14, d, 0x5a5048, true); b(0, .1, d / 2 + .012, w - .02, h - .16, .025, front);
    b(0, h - .04, .03, w + .06, .04, d + .1, o.top ?? { tex: 'hg_terrazzo', color: 0xf2efe8, gloss: .5 });
    for (let k = 1; k < Math.round(w / 1.2); k++) b(-w / 2 + k * w / Math.round(w / 1.2), .12, d / 2 + .026, .012, h - .2, .006, 0x3a3028);
    let slot = -w / 2 + .5;
    for (const e of o.equipment ?? []) {
      const lx = slot; slot += e === 'case' ? 1.9 : 1.1;
      if (lx > w / 2 - .3) break;
      if (e === 'espresso') { b(lx, h, -.1, .72, .12, .5, 0xb9bdc0); b(lx, h + .12, -.16, .72, .3, .36, 0xd8dadb); b(lx, h + .42, -.1, .76, .05, .52, 0xb9bdc0);
        for (const u of [-.2, .2]) { const q = at(lx + u, .14); K.cyl({ x: q[0], y: y + h + .22, z: q[1], r: .03, h: .08, mat: 0x2a2c2e, seg: 8, solid: false }); const c2 = at(lx + u, -.1); put('cup', c2[0], y + h + .47, c2[1], rot, 0xf4f2ec); } }
      else if (e === 'pos') { b(lx, h, 0, .22, .02, .22, 0x26292b); b(lx, h + .02, 0, .04, .22, .04, 0x26292b); b(lx, h + .2, .03, .34, .24, .025, 0x17191b); b(lx, h + .215, .045, .3, .2, .004, { tex: 'emit', color: 0x9fd2e6 }); b(lx + .32, h, .1, .09, .05, .16, 0x2f3336); }
      else if (e === 'taps') { b(lx, h, 0, .5, .03, .22, 0xb9bdc0); const q = at(lx, 0); K.cyl({ x: q[0], y: y + h + .03, z: q[1], r: .05, h: .42, mat: 0xc9ccce, seg: 10, solid: false }); b(lx, h + .42, 0, .56, .09, .11, 0xc9ccce);
        for (const u of [-.2, -.07, .07, .2]) { b(lx + u, h + .28, .09, .03, .15, .03, 0x2a2c2e); b(lx + u, h + .43, .09, .035, .13, .02, [0xc9a44a, 0x2f5d3a, 0x8a2f2a, 0xe8e2d2][Math.round((u + .2) * 7.5) % 4]); put('mug', at(lx + u, .3)[0], y + h, at(lx + u, .3)[1], rot); } }
      else if (e === 'case') { b(lx + .4, h, .05, 1.5, .04, .55, 0x2f3336); b(lx + .4, h + .04, .05, 1.5, .5, .55, { tex: 'glass', color: 0xcfe2e4 });
        for (let j = 0; j < 2; j++) { b(lx + .4, h + .08 + j * .22, .05, 1.4, .012, .45, 0xd9d9d4); for (let i = 0; i < 7; i++) b(lx - .2 + i * .2, h + .095 + j * .22, .05 + (i % 2) * .08, .11, .06 + (i % 3) * .015, .11, [0xc99a5a, 0xe6cf9a, 0x8a5a3a, 0xd98a8a, 0xf0e6d0][(i + j * 2) % 5]); } }
      else if (e === 'sink') { b(lx, h - .005, -.1, .5, .012, .4, 0x9aa3a6); rod([at(lx, -.3)[0], y + h, at(lx, -.3)[1]], [at(lx, -.3)[0], y + h + .26, at(lx, -.3)[1]], .014, 0xc9ccce, 6); rod([at(lx, -.3)[0], y + h + .26, at(lx, -.3)[1]], [at(lx, -.16)[0], y + h + .22, at(lx, -.16)[1]], .012, 0xc9ccce, 6); }
      else if (e === 'bottles') for (let i = 0; i < 5; i++) put('bottle', at(lx - .3 + i * .15, -.1)[0], y + h, at(lx - .3 + i * .15, -.1)[1], i, [0x2f4a35, 0x5a2f2a, 0x6a5a2a][i % 3]);
      else if (e === 'menu') { b(lx, h, .1, .24, .32, .02, 0x26292b); const q = at(lx, .112); K.sign(['MENU', '메뉴'], { x: q[0], y: y + h + .17, z: q[1], w: .2, h: .26, rotY: rot, bg: '#f3efe4', fg: '#2b2f31' }); }
    }
    claim(x, z, Math.max(w, d) / 2 + .9, y);
  }
  // Back bar: carcass with lit shelves of bottles over a base cabinet. Local +z faces the room.
  function backBar(x, y, z, w, rot = 0, o = {}) {
    const P = frame(x, z, rot), h = o.h ?? 2.6, b = (lx, ly, lz, bw, bh, bd, mat, solid) => { const p = P(lx, lz); box(p[0], y + ly, p[1], bw, bh, bd, mat, rot, solid); };
    b(0, 0, 0, w, .9, .5, o.wood ?? 0x4a3a2e, true); b(0, .9, .02, w + .04, .035, .56, o.top ?? 0x2b2d2f);
    b(0, .93, -.2, w, h - .93, .08, o.back ?? 0x2f2824); for (const s of [-1, 1]) b(s * (w / 2 - .03), .93, 0, .06, h - .93, .42, o.wood ?? 0x4a3a2e); b(0, h, 0, w, .08, .46, o.wood ?? 0x4a3a2e);
    const levels = Math.max(2, Math.floor((h - 1.2) / .42));
    for (let j = 0; j < levels; j++) {
      const sy = 1.28 + j * .42; b(0, sy, 0, w - .12, .03, .3, 0x6b5440); b(0, sy - .012, .12, w - .14, .012, .02, { tex: 'emit', color: 0xffd9a0 });
      for (let lx = -w / 2 + .22; lx < w / 2 - .15; lx += o.goods ? .98 : .14) {
        const p = P(lx, .02 + (o.goods ? 0 : hash(lx, j) * .08));
        if (o.goods) put('goods', P(lx + .4, 0)[0], y + sy + .03, P(lx + .4, 0)[1], rot);
        else if (hash(lx * 3.1, j, 2) < .86) put('bottle', p[0], y + sy + .03, p[1], hash(lx, j, 4) * 6, [0x2f4a35, 0x5a2f2a, 0x6a5a2a, 0x8a8f7a, 0x283a4a, 0xb9b39a][Math.floor(hash(lx, j, 6) * 6)], .9 + hash(lx, j, 8) * .25);
      }
    }
    if (o.sign) { const q = P(0, .06); K.sign(o.sign, { x: q[0], y: y + h + .45, z: q[1], w: Math.min(w - .4, 4.6), h: .5, rotY: rot, bg: o.signBg ?? '#2b2422', fg: o.signFg ?? '#e9d3a6' }); b(0, h + .16, 0, Math.min(w - .2, 4.8), .58, .06, 0x2b2422); }
    claim(x, z, w / 2 + .6, y);
  }
  // Host stand: a slim lectern with a lamp and the venue name on its front.
  function hostStand(x, y, z, rot, name, o = {}) {
    const P = frame(x, z, rot);
    box(x, y, z, .62, 1.05, .46, o.wood ?? 0x4a3a2e, rot, true); box(x, y + 1.05, z, .7, .035, .54, 0x2b2d2f, rot);
    const q = P(0, .235), m = P(.14, -.05), l = P(-.22, -.1);
    K.sign(name, { x: q[0], y: y + .7, z: q[1], w: .54, h: .2, rotY: rot, bg: o.bg ?? '#2b2422', fg: o.fg ?? '#e9d3a6' });
    box(m[0], y + 1.09, m[1], .24, .02, .32, 0xf1ede2, rot + .2); K.cyl({ x: l[0], y: y + 1.085, z: l[1], r: .012, h: .3, mat: 0xb39865, seg: 6, solid: false }); K.dome({ x: l[0], y: y + 1.36, z: l[1], rx: .08, ry: .07, rz: .08, mat: { tex: 'emit', color: 0xffe2a8 }, seg: 10, rings: 3 });
    claim(x, z, 1.3, y);
  }
  // Pendant lamp: cord, shade and a glowing disc.
  function pendant(x, ceilY, z, drop = 1.4, col = 0x2b2d2f, r = .22) {
    rod([x, ceilY, z], [x, ceilY - drop, z], .006, 0x1c1d1e, 3);
    K.dome({ x, y: ceilY - drop - r * .75, z, rx: r, ry: r * .8, rz: r, mat: col, seg: 12, rings: 4 });
    K.cyl({ x, y: ceilY - drop - r * .75, z, r: r * .8, h: .012, mat: { tex: 'emit', color: 0xffe2a8 }, seg: 12, solid: false });
  }
  // Door frame in a wall running along (ux, uz), with its leaves standing open at a right angle.
  function doorway(cx, cz, ux, uz, y, w, dh, o = {}) {
    const nx = -uz, nz = ux, rot = Math.atan2(-uz, ux), thick = o.thick ?? .16, fr = o.frame ?? 0x2f3133;
    for (const s of [-1, 1]) box(cx + ux * s * (w / 2 + .03), y, cz + uz * s * (w / 2 + .03), .07, dh + .06, thick + .06, fr, rot);
    box(cx, y + dh, cz, w + .13, .07, thick + .06, fr, rot);
    if (o.leaf === false) return;
    for (const s of w > 1.5 ? [-1, 1] : [-1]) {
      const hx = cx + ux * s * (w / 2 - .02), hz = cz + uz * s * (w / 2 - .02), lw = w > 1.5 ? w / 2 - .04 : w - .06, side = o.swing ?? 1;
      const mx = hx + nx * side * lw / 2, mz = hz + nz * side * lw / 2;
      box(mx, y + .02, mz, lw, dh - .04, .04, o.leaf === 'wood' ? 0x6b5440 : { tex: 'glass', color: 0xbfd6d8 }, rot + Math.PI / 2);
      box(mx - ux * s * .035, y + .95, mz - uz * s * .035, .3, .03, .02, 0xc9ccce, rot + Math.PI / 2);
    }
  }
  // Glass balustrade with a steel handrail along a stair flight or landing edge (drawn only).
  function balustrade(a, b, ya, yb, h = 1) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    for (const s of [1, -1]) K.quad({ tex: 'glass', color: 0xcfe2e4 }, [[a[0], ya + .08, a[1]], [b[0], yb + .08, b[1]], [b[0], yb + h - .06, b[1]], [a[0], ya + h - .06, a[1]]], [n[0] * s, 0, n[1] * s]);
    rod([a[0], ya + h, a[1]], [b[0], yb + h, b[1]], .025, 0xc9ccce, 6);
    const k = Math.max(1, Math.round(L / 1.6)); for (let i = 0; i <= k; i++) { const t = i / k; box(a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t, a[1] + (b[1] - a[1]) * t, .04, h, .04, 0xc9ccce); }
  }
  // Partition wall with a finish, dark skirting, a cap and optional doors and lettering.
  // o: mat, thick, doors: [{at, w, leaf:'glass'|'wood'|false}], sign: [{text, at, y, w, h, side, bg, fg}], solid
  function partition(ax, az, bx, bz, y, h, o = {}) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, thick = o.thick ?? .16, rot = Math.atan2(-uz, ux);
    const doors = o.doors ?? [], dh = o.doorH ?? 2.35;
    K.wall(ax, az, bx, bz, y, y + h, { mat: o.mat ?? { tex: 'hg_soffit', color: 0xe9e2d4 }, thick, solid: o.solid ?? true, openings: doors.map(d => ({ at: d.at, w: d.w, y0: y, y1: y + dh })) });
    const cuts = [0, ...doors.flatMap(d => [d.at - d.w / 2, d.at + d.w / 2]), L];
    for (let k = 0; k < cuts.length; k += 2) { const s = cuts[k], e = cuts[k + 1]; if (e - s < .05) continue; const m = (s + e) / 2;
      box(ax + ux * m, y, az + uz * m, e - s, .11, thick + .03, 0x2f3133, rot); box(ax + ux * m, y + h, az + uz * m, e - s, .04, thick + .04, o.cap ?? 0x8f9aa0, rot); }
    for (const d of doors) doorway(ax + ux * d.at, az + uz * d.at, ux, uz, y, d.w, dh, { leaf: d.leaf, swing: d.swing, thick, frame: o.frame });
    for (const s of o.sign ?? []) { const side = s.side ?? 1, px = ax + ux * s.at + nx * side * (thick / 2 + .012), pz = az + uz * s.at + nz * side * (thick / 2 + .012);
      K.sign(s.text, { x: px, y: y + (s.y ?? 2.7), z: pz, w: s.w ?? 3, h: s.h ?? .5, rotY: Math.atan2(nx * side, nz * side), bg: s.bg ?? null, fg: s.fg ?? '#2c3438', bold: true, offset: .005 }); }
  }
  // Glazed entrance: portal frame, open door leaves, threshold, mat, canopy on tie rods and the name over the door.
  // (x, z) is the middle of the opening, rot faces outward.
  function entrance(x, z, rot, o = {}) {
    const w = o.w ?? 5.4, h = o.h ?? 3.2, y = o.y ?? 0, P = frame(x, z, rot), col = o.col ?? 0x2f3437, b = (lx, ly, lz, bw, bh, bd, mat, r = rot) => { const p = P(lx, lz); box(p[0], y + ly, p[1], bw, bh, bd, mat, r); };
    const c = (o.clear ?? 3.2) / 2, lw = c - .04;
    for (const s of [-1, 1]) { b(s * (w / 2 + .08), 0, 0, .16, h + .12, .2, col); b(s * (c + .035), 0, 0, .07, 2.4, .12, col); }
    b(0, h, 0, w + .32, .14, .2, col); b(0, 2.4, 0, w, .07, .12, col); b(0, 2.47, 0, w - .1, h - 2.47, .03, { tex: 'glass', color: 0xbfd6d8 });
    for (const s of [-1, 1]) {
      if (w / 2 - c > .3) { b(s * ((w / 2 + c + .07) / 2), .02, 0, w / 2 - c - .07, 2.38, .03, { tex: 'glass', color: 0xbfd6d8 }); // fixed sidelight, with collision
        const p0 = P(s * (c + .07), 0), p1 = P(s * w / 2, 0); K.phys.addWall(p0[0], p0[1], p1[0], p1[1], y, y + 2.4, .04, 'hangang'); }
      // door leaves stand open, outward
      b(s * c, .02, lw / 2 + .02, lw, 2.36, .04, { tex: 'glass', color: 0xbfd6d8 }, rot + Math.PI / 2); b(s * c, 0, lw / 2 + .02, lw, .07, .06, col, rot + Math.PI / 2); b(s * c, 2.33, lw / 2 + .02, lw, .07, .06, col, rot + Math.PI / 2);
      b(s * (c - .045), .95, lw - .25, .3, .03, .03, 0xc9ccce, rot + Math.PI / 2); }
    b(0, .002, 0, c * 2, .012, .24, 0xb9bdc0); b(0, .004, -1.3, c * 2 + .2, .014, 1.9, 0x3a3d3f);
    b(0, h + .14, 1.15, w + 1.6, .12, 2.5, o.canopy ?? 0xe9ebe7); b(0, h + .1, 2.38, w + 1.6, .2, .05, col);
    for (const s of [-1, 1]) { const a = P(s * (w / 2 + .4), 2.2), c = P(s * (w / 2 + .4), .05); rod([a[0], y + h + .26, a[1]], [c[0], y + h + 1.5, c[1]], .018, 0xc9ccce, 4);
      for (const lz of [.6, 1.7]) b(s * w / 4, h + .125, lz, .2, .016, .2, { tex: 'emit', color: 0xffe9c2 }); }
    if (o.name) { const q = P(0, 2.41); K.sign(o.name, { x: q[0], y: y + h + .62, z: q[1], w: o.signW ?? 4.2, h: .7, rotY: rot, bg: o.bg ?? '#23323a', fg: '#ffffff', bold: true, twoSided: true }); b(0, h + .24, 2.4, (o.signW ?? 4.2) + .12, .76, .05, col); }
  }
  return { put, claim, free, block, hash, diningSet, beerSet, loungeSet, sofaAt, coffeeAt, highTable, stoolRow, fill, counter, backBar, hostStand, pendant, partition, doorway, balustrade, entrance, sitter };
}
