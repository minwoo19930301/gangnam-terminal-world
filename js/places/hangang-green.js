// Lawns of 반포한강공원: tree groves, the road-side screen, path lamps and benches, and the small
// facilities on the grass (물방울놀이터, 그늘막 쉼터, 따릉이, 음수대, picnic mats).
// Tree species and positions are a planting scheme, not a survey; the facility positions are the
// earlier estimates (data/research/hangang.json: remodel_20261226).
import { C, PATHS, ISLETS } from './hangang-kit.js';

export function buildGreen(K, H) {
  const { F, area, building, sign, inside, distSeg, visitor, strip } = H;
  const { park, plaza, stoneBank, parkPaths, facilityPolys, accessA, accessPoint, onPublicPaving } = H;
  const { along, dist, rod, box } = F;
  const roads = id => K.osm.roads.find(r => r.id === id);
  const twins = [919393789, 919393790].map(roads).filter(Boolean);
  const carParks = [320797972, 320797230].map(id => area(id).poly);
  const nearPoly = (x, z, p, pad) => K.pointInPoly(x, z, p) || p.some((a, i) => distSeg(x, z, a, p[(i + 1) % p.length]) < pad);
  const pathGap = (x, z) => Math.min(...parkPaths.map(([a, b, w]) => distSeg(x, z, a, b) - w / 2), ...twins.flatMap(r => r.pts.slice(1).map((p, i) => distSeg(x, z, r.pts[i], p) - 1.2)));
  const play = [-468, -832], shade = [[-778, -640], [-768, -632], [-757, -642], [-766, -651]];
  // Ground a tree, a lamp or a bench may stand on: lawn, clear of paths, buildings, car parks, the bridge and the tunnel cut.
  const clear = (x, z, pad = 3) => inside([x, z], park, Math.max(3, pad)) && !onPublicPaving(x, z) && pathGap(x, z) > pad
    && !facilityPolys.some(p => nearPoly(x, z, p, 5)) && !carParks.some(p => nearPoly(x, z, p, 4))
    && distSeg(x, z, accessA, accessPoint(90)) > 25 && Math.hypot(x + 628, z + 707) > 65 && distSeg(x, z, [-213.15, -657.14], [-297.93, -791.1]) > 7
    && !ISLETS.some(id => K.pointInPoly(x, z, area(id).poly)) && Math.hypot(x - play[0], (z - play[1]) * 1.3) > 21 && !shade.some(p => Math.hypot(x - p[0], z - p[1]) < 5.5);

  // ---------- trees ----------
  // Groves of one species with open lawn between them; a `meadow` field keeps whole stretches free.
  const SPECIES = ['zelkova', 'zelkova', 'plane', 'ginkgo', 'cherry', 'maple', 'pine', 'zelkova'];
  const meadow = (x, z) => Math.sin(x * .021 + 1.7) * Math.cos(z * .027 - .4) + .35 * Math.sin((x + z) * .05);
  let planted = 0;
  F.scatter(park, 44, 20261226, (x, z) => meadow(x, z) < .28).forEach(([cx, cz, u], gi) => {
    const r = F.lcg(gi * 613 + 29), kind = SPECIES[(u * SPECIES.length) | 0], n = 2 + ((r() * 5) | 0);
    for (let k = 0; k < n; k++) {
      const a = r() * 6.283, d = k ? 4 + r() * 9 : 0, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (!clear(x, z, 3.5)) continue;
      K.tree(x, z, { h: (kind === 'cherry' || kind === 'maple' ? 4.2 : 5.6) + r() * 3.4, kind }); planted++;
      if (kind !== 'pine' && r() < .25) for (let j = 0; j < 3; j++) F.sedge(x + (r() - .5) * 2.4, .03, z + (r() - .5) * 2.4, .6, gi * 40 + k * 4 + j);
    }
  });
  // Cherry rows beside the longer footpaths.
  for (const id of PATHS) {
    const r = roads(id); if (!r || r.hw === 'cycleway') continue;
    let run = 5, side = id % 2 ? 1 : -1;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i], L = dist(a, b); if (L < .1) continue;
      const w = Math.max(3.2, r.width || 3.2), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
      for (; run < L; run += 11) {
        const p = along(a, b, run / L), x = p[0] + n[0] * side * (w / 2 + 2.6), z = p[1] + n[1] * side * (w / 2 + 2.6);
        if (meadow(x, z) > -.1 && clear(x, z, 2)) { K.tree(x, z, { h: 4.6 + ((x * 7 + z * 3) % 2 + 2) % 2, kind: 'cherry' }); planted++; }
      }
      run -= L;
    }
  }
  // Screen planting along the road side of the park: pines and zelkovas over a forsythia hedge.
  const south = H.adminPark ? park.slice(9, 28) : [];
  let hedgeSeed = 0;
  for (let i = 1; i < south.length; i++) {
    const a = south[i - 1], b = south[i], L = dist(a, b), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    const inward = K.pointInPoly((a[0] + b[0]) / 2 + n[0] * 6, (a[1] + b[1]) / 2 + n[1] * 6, park) ? 1 : -1;
    for (let s = 3; s < L; s += 7.5) {
      const p = along(a, b, s / L), x = p[0] + n[0] * inward * (5 + (s % 3)), z = p[1] + n[1] * inward * (5 + (s % 3));
      if (clear(x, z, 2.5)) { K.tree(x, z, { h: 6 + (s * 1.7) % 3, kind: (Math.floor(s / 7.5) + i) % 3 ? 'pine' : 'zelkova' }); planted++; }
    }
    for (let s = 0; s < L; s += 2.1) {
      const p = along(a, b, s / L), x = p[0] + n[0] * inward * 2.4, z = p[1] + n[1] * inward * 2.4;
      if (clear(x, z, 1.2)) F.shrub(x, .01, z, 1.05, 'forsythia', ++hedgeSeed);
    }
  }
  // Shrub beds at lawn corners near path junctions, and silver grass on the open meadow edges.
  F.scatter(park, 26, 77, (x, z) => clear(x, z, 1.4) && pathGap(x, z) < 4).forEach(([x, z, u], k) => {
    const r = F.lcg(k * 97 + 5), kind = ['azalea', 'spirea', 'box'][k % 3];
    for (let j = 0; j < 7; j++) { const px = x + (r() - .5) * 5, pz = z + (r() - .5) * 5; if (clear(px, pz, .9)) F.shrub(px, .01, pz, .55 + r() * .3, kind, k * 10 + j); }
  });
  F.scatter(park, 13, 99, (x, z) => meadow(x, z) > .55 && clear(x, z, 3)).forEach(([x, z, u], k) => {
    const r = F.lcg(k * 131 + 9); for (let j = 0; j < 6; j++) F.silverGrass(x + (r() - .5) * 4, .01, z + (r() - .5) * 4, 1.3, k * 8 + j);
  });

  // ---------- lamps, benches and bins along the footpaths ----------
  let furniture = 0;
  for (const id of PATHS) {
    const r = roads(id); if (!r || r.hw === 'cycleway') continue;
    let run = 14;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i], L = dist(a, b); if (L < .1) continue;
      const w = Math.max(3.2, r.width || 3.2), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], rot = Math.atan2(n[0], n[1]);
      for (; run < L; run += 40) {
        const p = along(a, b, run / L), side = furniture % 2 ? 1 : -1, at = d => [p[0] + n[0] * side * d, p[1] + n[1] * side * d];
        const lp = at(w / 2 + .7), bp = at(w / 2 + 1.1), bq = [bp[0] + (b[0] - a[0]) / L * 4, bp[1] + (b[1] - a[1]) / L * 4];
        if (!clear(lp[0], lp[1], .5) && !(K.pointInPoly(lp[0], lp[1], park) && !onPublicPaving(lp[0], lp[1]) && pathGap(lp[0], lp[1]) > .5)) continue;
        F.lamp(lp[0], lp[1], { rot: side > 0 ? rot + Math.PI : rot, strength: .18 });
        if (furniture % 2 === 0 && clear(bq[0], bq[1], .8)) { F.bench(bq[0], bq[1], side > 0 ? rot + Math.PI : rot); if (furniture % 6 === 0) F.bins(bq[0] + (b[0] - a[0]) / L * 2, bq[1] + (b[1] - a[1]) / L * 2, side > 0 ? rot + Math.PI : rot); }
        furniture++;
      }
      run -= L;
    }
  }

  // ---------- the paved walk and seat blocks west of the bridge (video frame hTk_1900) ----------
  strip([-735, -741], [-677, -774], 7, .065, 'hg_block');
  for (const [x, z] of [[-716, -743], [-687, -763]]) F.lamp(x, z);
  for (const [x, z, k] of [[-709, -733, 'maple'], [-703, -719, 'zelkova'], [-671, -738, 'maple'], [-685, -748, 'cherry'], [-732, -750, 'zelkova'], [-725, -756, 'maple'], [-718, -762, 'zelkova'], [-711, -768, 'cherry']]) K.tree(x, z, { h: 5.4 + (x * 3 % 2 + 2) % 2, kind: k });
  K.detail({ name: '달빛광장 서측 · 강변 산책길', floor: '수변', y0: 0, y1: 5, rect: [-742, -790, -670, -730] }, () => {
    for (let j = 0; j < 4; j++) for (let a = 0; a < 3; a++) {
      const x = -731 + j * 12.5 + a * 2.5, z = -748.5 - j * 7.1 - a * 1.42;
      box(x, .065, z, 2.2, .42, .62, { tex: 'hg_riser', color: 0xe2ddd0 }, .52, true);
      if (a === 1) box(x, .485, z, 2, .04, .5, 0xa07f5a, .52);
    }
    visitor(-699, .065, -750, 0, 2.9); visitor(-700, .065, -749.5, 1, 2.6); visitor(-720, .065, -744, 2, .5);
  });

  // ---------- 물방울놀이터 (position estimated) ----------
  const ring = (cx, cz, rx, rz, n = 40) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 6.2832) * rx, cz + Math.sin(i / n * 6.2832) * rz]);
  K.hpoly('hg_rubber', ring(play[0], play[1], 17, 13), .075);
  K.hpoly({ tex: 'hg_rubber', color: 0xf0c890 }, ring(play[0] - 7, play[1] + 2, 5, 4), .08);
  K.hpoly({ tex: 'hg_rubber', color: 0xa8c8f0 }, ring(play[0] + 8, play[1] - 3, 4.5, 3.6), .08);
  ring(play[0], play[1], 17.2, 13.2, 56).forEach((p, i, a) => { const q = a[(i + 1) % a.length]; K.wall(p[0], p[1], q[0], q[1], 0, .16, { thick: .22, mat: 'hg_granite_dark', solid: false }); });
  for (let i = 0; i < 7; i++) K.dome({ x: -480 + i * 4, y: .075, z: -836 + Math.sin(i) * 4, rx: 1.1 + (i % 3) * .25, ry: .42 + (i % 2) * .18, rz: 1.1 + (i % 3) * .25, mat: { tex: 'hg_rubber', color: [0xf2c46c, 0x9cc6ea, 0xf0a48c][i % 3] }, seg: 20, rings: 7 });
  // play tower: deck on four posts, roof, stair, slide with side walls
  box(-468, 1.2, -831, 3, .1, 3, 0xb39a74, 0, false);
  K.phys.addSurface([[-469.5, -832.5], [-466.5, -832.5], [-466.5, -829.5], [-469.5, -829.5]], 1.3, { tag: 'hangang' });
  for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]]) { K.cyl({ x: -468 + dx, y: .075, z: -831 + dz, r: .07, h: 3.5, mat: 0xe0a23c, seg: 8, solid: false }); }
  for (const s of [-1, 1]) K.quad(0x3f8f8a, [[-469.7, 3.5, -831 + s * 1.7], [-466.3, 3.5, -831 + s * 1.7], [-466.3, 4.3, -831], [-469.7, 4.3, -831]], [0, .9, s * .4]);
  for (const [a, b] of [[[-469.5, -832.5], [-466.5, -832.5]], [[-466.5, -832.5], [-466.5, -829.5]], [[-469.5, -829.5], [-469.5, -830.4]]]) F.guard(a, b, 1.3, { h: .95, col: 0xe0a23c, bay: 1.5, rails: [.3, .62] });
  K.stairs(-468, -825.4, -468, -829.5, { w: 1.6, ya: .075, yb: 1.3, mat: 0xb39a74 });
  K.ramp(-469.5, -831.4, -475.4, -831.4, { w: 1.1, ya: 1.3, yb: .12, mat: 0x8fd0d8, rails: false });
  for (const s of [-1, 1]) K.wall(-469.5, -831.4 + s * .58, -475.4, -831.4 + s * .58, .12, .5, { thick: .06, mat: 0x5fb6c2, solid: false });
  // swing frame
  for (const s of [-1, 1]) { rod([-458 + s * 2.2, .075, -826.2], [-458 + s * 2, 2.5, -827], .05, 0xd8583c, 6); rod([-458 + s * 2.2, .075, -827.8], [-458 + s * 2, 2.5, -827], .05, 0xd8583c, 6); }
  rod([-460, 2.5, -827], [-456, 2.5, -827], .05, 0xd8583c, 6);
  for (const x of [-458.9, -457.1]) { for (const d of [-.22, .22]) rod([x + d, 2.5, -827], [x + d, .62, -827], .008, C.galv, 3); box(x, .58, -827, .5, .04, .2, C.graphite); }
  F.board(-468, -816.6, 0, ['물방울놀이터', '보호자와 함께 이용해 주세요'], { w: 2.4, h: .9, bg: '#2d7f86', fg: '#ffffff' });
  F.bench(-452, -838, -1.2); F.bench(-484, -826, 1.1); F.lamp(-449, -832); F.lamp(-487, -834);

  // ---------- 그늘막 쉼터: membrane canopies over timber platforms (position estimated) ----------
  shade.forEach(([x, z], i) => {
    const rot = .5 + i * .2, P = F.frame(x, z, rot), top = 3.3, eave = 2.5;
    box(x, .06, z, 3.6, .34, 3.6, { tex: 'hg_boards', color: 0xe8d8bc }, rot, true);
    const posts = [[-2.3, -2.3], [2.3, -2.3], [2.3, 2.3], [-2.3, 2.3]].map(([a, b]) => P(a, b));
    posts.forEach((p, k) => { K.cyl({ x: p[0], y: 0, z: p[1], r: .055, h: k % 2 ? eave + .5 : eave, mat: C.white, seg: 8, solid: false }); });
    const h = k => (k % 2 ? eave + .5 : eave), tone = [0xf1ecdf, 0xe9e2d0, 0xeef0e6, 0xf1e6d2][i];
    for (let k = 0; k < 4; k++) { const a = posts[k], b = posts[(k + 1) % 4]; for (const s of [1, -1]) K.quad(tone, [[a[0], h(k), a[1]], [b[0], h(k + 1), b[1]], [x, top - .5, z], [x, top - .5, z]], [0, s, 0]); rod([a[0], h(k), a[1]], [b[0], h(k + 1), b[1]], .02, C.galv, 3); }
    K.person(x + .5, .42, z - .3, { sit: true, rotY: rot }); if (i % 2) K.person(x - .7, .42, z + .5, { sit: true, rotY: rot + 2 });
  });
  F.board(-764, -624.5, .3, ['그늘막 쉼터', '텐트 설치는 지정 구역에서만'], { w: 2.2, h: .8, bg: '#3d6a48', fg: '#ffffff' });

  // ---------- picnic mats on the open lawns ----------
  const lawns = [769712603, 769712604, 769712606].map(id => area(id).poly);
  let mats = 0;
  lawns.forEach((lawn, li) => F.scatter(lawn, 15, 300 + li, (x, z) => clear(x, z, 4) && meadow(x, z) > .1).forEach(([x, z, u]) => {
    if (mats++ > 22) return;
    const rot = u * 3;
    box(x, .04, z, 2.4, .018, 1.8, [0xc76f5a, 0x6f9fb8, 0xd8bd6a, 0x7fae8a][mats % 4], rot);
    box(x, .058, z, 2.4, .004, .5, 0xf3efe2, rot);
    const P = F.frame(x, z, rot), a = P(.6, .1), b = P(-.6, -.2), c = P(.1, .65);
    K.person(a[0], .06, a[1], { sit: true, rotY: rot + 2.6 }); if (mats % 3) K.person(b[0], .06, b[1], { sit: true, rotY: rot - .8 });
    box(c[0], .06, c[1], .42, .3, .3, [0x3d6f8f, 0xe8e2d2, 0xc24f3f][mats % 3], rot); box(c[0], .36, c[1], .44, .03, .32, 0xf0eee8, rot);
  }));

  // ---------- 따릉이 대여소 beside the tunnel exit ----------
  box(-279, 0, -800.2, 15.4, .05, 2.6, 'hg_block');
  for (let i = 0; i < 13; i++) {
    const x = -286 + i * 1.15;
    K.cyl({ x, y: .05, z: -801, r: .05, h: .78, mat: C.galv, seg: 8, solid: false }); box(x, .83, -801, .16, .1, .2, 0x2f8f5c);
    if (i % 4 !== 3) F.bike(x + .12, .05, -800.1, Math.PI / 2 + .04, 0x58b368, .02);
  }
  box(-270.6, 0, -800.6, .5, 1.75, .28, 0x2f8f5c); K.sign(['따릉이', '서울자전거 대여소'], { x: -270.6, y: 1.1, z: -800.45, w: .44, h: .5, rotY: 0, bg: '#ffffff', fg: '#1f7a4a' });
  F.board(-278, -797.6, 0, ['따릉이 · 자전거 대여', '반포한강공원 자전거 대여소'], { w: 3.2, h: .8, bg: '#2f8f5c', fg: '#ffffff' });
  K.floorText('자전거  천천히', { x: -504, y: .08, z: -688, w: 4, h: 2, rotY: -.9, fg: '#f8f5e8' });

  // ---------- 음수대 ----------
  for (const [x, z] of [[-681, -692], [-806, -661], [-304, -814]]) {
    K.cyl({ x, y: 0, z, r: .34, h: .06, mat: 'hg_granite_dark', seg: 14, solid: false });
    K.cyl({ x, y: .06, z, r: .13, h: .8, mat: C.galv, seg: 12 });
    K.cyl({ x, y: .86, z, r: .24, h: .07, mat: C.galv, seg: 14, solid: false }); K.cyl({ x, y: .93, z, r: .2, h: .012, mat: C.steelDark, seg: 14, solid: false });
    rod([x + .12, .93, z], [x + .05, 1.04, z], .012, C.galv, 4);
    K.cyl({ x: x + .5, y: 0, z, r: .03, h: 1.5, mat: C.graphite, seg: 6, solid: false });
    K.sign('음수대', { x: x + .5, y: 1.5, z, w: .56, h: .22, rotY: 0, bg: '#1f6f9a', fg: '#ffffff', twoSided: true });
  }
  Object.assign(H, { clearLawn: clear });
}
