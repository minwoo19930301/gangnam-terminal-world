// 달빛광장 paving, the stepped seating, the bank between the plaza and the water, and the plaza furniture.
// The outlines (plaza, gardens, river stage, bank strip) are the ones traced from the aerial in hangang-park.js.
// Slab sizes, band spacing, course heights and furniture positions are modelling choices
// (data/research/hangang.json: remodel_20261226).
import { C, PIERS, ISLETS } from './hangang-kit.js';

export function buildPlaza(K, H) {
  const { F, area, sign, inside, distSeg, festival, visitor, rect } = H;
  const { park, plaza, gardens, riverStage, stoneBank, bankSection, wetMargin, parkPaths, drapedFinish, grassAroundTunnel } = H;
  const { along, dist, ribbon, rod } = F;
  const LAWNS = [769712603, 769712604, 769712605, 769712606, 769712607, 919393791];
  const inGarden = (x, z) => gardens.some(g => K.pointInPoly(x, z, g));
  const onPath = (x, z, pad = .8) => parkPaths.some(([a, b, w]) => distSeg(x, z, a, b) < w / 2 + pad);

  // ---------- ground finishes ----------
  grassAroundTunnel({ tex: 'grass', color: 0xafc493 }, park, .012, [plaza]);
  grassAroundTunnel({ tex: 'grass', color: 0xbccb9f }, area(769712608).poly, .025);
  LAWNS.forEach((id, i) => grassAroundTunnel({ tex: 'grass', color: [0xb2c98c, 0xbdcd9c, 0xa9c285][i % 3] }, area(id).poly, .036));
  drapedFinish('hg_promenade', stoneBank, .045);
  drapedFinish('hg_granite', plaza, .043, gardens);
  drapedFinish('hg_granite_large', riverStage, .058);

  // Concentric charcoal bands and radial joints focus the paving on the fountain side of the bridge.
  const focus = [-665, -850], bandY = .0615;
  const paved = (x, z) => K.pointInPoly(x, z, plaza) && !inGarden(x, z);
  for (let r = 34; r < 270; r += 9) {
    const n = Math.ceil(2 * Math.PI * r / 4), wide = (r - 34) % 27 === 0;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
      if (!paved(focus[0] + Math.cos(am) * r, focus[1] + Math.sin(am) * r)) continue;
      const p = (a, rr) => [focus[0] + Math.cos(a) * rr, bandY, focus[1] + Math.sin(a) * rr], w = wide ? .6 : .3;
      K.quad(wide ? 'hg_granite_dark' : 'hg_setts', [p(a0, r - w), p(a1, r - w), p(a1, r + w), p(a0, r + w)], [0, 1, 0]);
    }
  }
  for (let k = 0; k < 48; k++) {
    const a = k / 48 * Math.PI * 2, at = r => [focus[0] + Math.cos(a) * r, focus[1] + Math.sin(a) * r];
    for (let r = 34; r < 270; r += 4.5) { const m = at(r + 2.25); if (paved(m[0], m[1])) ribbon('hg_setts', at(r), at(r + 4.5), .2, bandY - .001); }
  }
  // Planted islands: a granite kerb, lawn on a low mound, shrub masses along the edge and grasses inside.
  gardens.forEach((garden, gi) => {
    drapedFinish({ tex: 'grass', color: [0xa3bb86, 0x9db681, 0xaac08c][gi % 3] }, garden, .24);
    K.phys.addSurface(garden, .24, { tag: 'hangang' });
    for (let i = 0; i < garden.length; i++) {
      const a = garden[i], b = garden[(i + 1) % garden.length];
      K.wall(a[0], a[1], b[0], b[1], 0, .3, { thick: .3, mat: { tex: 'hg_granite_dark', color: 0xd8d4cc }, solid: false });
      const n = Math.max(1, Math.round(dist(a, b) / 1.9));
      for (let k = 0; k < n; k++) {
        const p = along(a, b, (k + .5) / n), c = garden.reduce((m, q) => [m[0] + q[0] / garden.length, m[1] + q[1] / garden.length], [0, 0]), d = dist(p, c) || 1;
        const q = [p[0] + (c[0] - p[0]) / d * 1.1, p[1] + (c[1] - p[1]) / d * 1.1];
        if (K.pointInPoly(q[0], q[1], garden)) F.shrub(q[0], .24, q[1], .74 + ((k * 7 + i) % 5) * .06, ['box', 'azalea', 'spirea'][(gi + (k >> 3)) % 3], gi * 1000 + i * 50 + k);
      }
    }
    F.scatter(garden, 2.6, 500 + gi, (x, z) => inside([x, z], garden, 2.4)).forEach(([x, z, u], k) => {
      if (u < .5) F.silverGrass(x, .24, z, 1.3 + u, gi * 300 + k); else if (u < .8) F.sedge(x, .24, z, .7, gi * 300 + k);
    });
    F.scatter(garden, 9, 700 + gi, (x, z) => inside([x, z], garden, 3.5)).forEach(([x, z, u], k) => K.tree(x, z, { y: .24, h: 4.2 + u * 2.4, kind: ['cherry', 'maple', 'zelkova'][(gi + k) % 3] }));
  });
  // A flush kerb where the lawn and paving meet the bank promenade.
  for (let i = 1; i < wetMargin.length; i++) ribbon('hg_granite_dark', wetMargin[i - 1], wetMargin[i], .3, .052);

  // ---------- folded stone seating along the landward lip of the stage ----------
  // Three seat courses rise from the stage side and two short steps come down at the back, so the
  // block is walkable from both sides and nothing overhangs. Section lines as traced before.
  const sections = [[[-821.01, -659.69], [-815.32, -639.93]], [[-811.53, -672.86], [-798.27, -643.7]], [[-803.01, -687.91], [-784.06, -649.34]], [[-789.74, -702.96], [-769.85, -664.39]], [[-779.32, -713.31], [-763.21, -681.33]], [[-764.16, -731.18], [-756.58, -700.14]], [[-749.0, -748.12], [-741.42, -714.25]], [[-733.84, -764.11], [-718.68, -722.72]], [[-716.79, -781.98], [-705.42, -735.89]], [[-701.63, -792.33], [-699.73, -756.58]], [[-694.05, -796.1], [-693.1, -772.58]]];
  const RISE = .38, steps = [[5.6, 4.3, 1], [4.3, 3.0, 2], [3.0, .8, 3], [.8, .4, 2], [.4, 0, 1]]; // [from, to] metres short of the landward end, courses high
  const back = ([a, A], d) => { const L = dist(a, A); return along(A, a, d / L); };
  for (let i = 1; i < sections.length; i++) {
    const s0 = sections[i - 1], s1 = sections[i];
    for (const [d0, d1, k] of steps) {
      const poly = [back(s0, d0), back(s1, d0), back(s1, d1), back(s0, d1)];
      K.prism(poly, 0, k * RISE, { mat: { tex: 'hg_riser', color: 0xe6e0d2 }, top: { tex: 'hg_course', color: k === 3 ? 0xf4f3ee : 0xe6e5df }, side: { tex: 'hg_riser', color: 0xd6d0c2 }, solid: true });
    }
    // drain slot at the foot of the seating and a timber seat pad on alternate bays
    ribbon(C.graphite, back(s0, 5.78), back(s1, 5.78), .14, .062);
    if (i % 2) for (const [d, k] of [[4.95, 1], [3.65, 2]]) {
      const p = along(back(s0, d), back(s1, d), .5), rot = Math.atan2(-(s1[1][1] - s0[1][1]), s1[1][0] - s0[1][0]);
      K.box({ x: p[0], y: k * RISE, z: p[1], w: Math.min(4.2, dist(back(s0, d), back(s1, d)) * .5), h: .05, d: .5, mat: 0xa07f5a, rotY: rot, solid: false });
    }
  }
  K.detail({ name: '달빛광장 스탠드 관람객', floor: '수변', y0: 0, y1: 4, rect: [-825, -800, -690, -636] }, () => {
    for (let i = 1; i < sections.length; i += 1) for (const [d, k, t] of [[4.95, 1, .3], [3.65, 2, .62], [2, 3, .45]]) {
      if ((i * 3 + k) % 4 === 0) continue;
      const p = along(back(sections[i - 1], d), back(sections[i], d), t), face = Math.atan2(sections[i][0][0] - sections[i][1][0], sections[i][0][1] - sections[i][1][1]);
      visitor(p[0], k * RISE + .05, p[1], i + k, face, true);
    }
  });
  Object.assign(H, { seatingSections: sections });

  // ---------- the bank: coping, stepped courses or riprap down to the water, reeds ----------
  // bankSection is the river outline (the city's water starts there, 1.4 m below the bank).
  // Nothing here is walkable: the city's bank guard stays where it was, and the chain or rail shows it.
  const shore = bankSection, water = -1.4;
  const out = (a, b) => { const L = dist(a, b), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; return n[0] + n[1] < 0 ? n : [-n[0], -n[1]]; }; // toward the river (north-west)
  const normals = shore.map((p, i) => {
    const n0 = i ? out(shore[i - 1], p) : out(p, shore[i + 1]), n1 = i < shore.length - 1 ? out(p, shore[i + 1]) : n0, m = [n0[0] + n1[0], n0[1] + n1[1]], l = Math.hypot(...m);
    return [m[0] / l / Math.max(.5, (m[0] * n0[0] + m[1] * n0[1]) / l), m[1] / l / Math.max(.5, (m[0] * n0[0] + m[1] * n0[1]) / l)];
  });
  const offset = (i, d) => [shore[i][0] + normals[i][0] * d, shore[i][1] + normals[i][1] * d];
  const stepped = i => i >= 1 && i <= 6; // the stretch in front of the stage and the bridge end
  const piers = PIERS.map(id => area(id).poly);
  const underDeck = (x, z) => piers.some(p => K.pointInPoly(x, z, p)) || ISLETS.some(id => K.pointInPoly(x, z, area(id).poly));
  let seed = 0;
  for (let i = 0; i < shore.length - 1; i++) {
    const L = dist(shore[i], shore[i + 1]), n = Math.ceil(L / 4), line = d => t => along(offset(i, d), offset(i + 1, d), t);
    const P = (d, t, y) => { const p = line(d)(t); return [p[0], y, p[1]]; }, nrm = out(shore[i], shore[i + 1]);
    // granite coping on the bank edge
    K.hpoly({ tex: 'hg_granite_dark', color: 0xe2ded6 }, [offset(i, -.55), offset(i + 1, -.55), offset(i + 1, .05), offset(i, .05)], .075);
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, len = L / n, u = len / 4;
      K.quad({ tex: 'hg_riser', color: 0xd9d4c8 }, [P(.05, t0, -.36), P(.05, t1, -.36), P(.05, t1, .075), P(.05, t0, .075)], [nrm[0], 0, nrm[1]], [[0, 0], [u, 0], [u, .3], [0, .3]]);
      if (stepped(i)) {
        // four courses, .35 m high and 1.1 m deep; the lowest lies at the water and is stained
        for (let c = 1; c <= 4; c++) {
          const y = -.35 * c, d0 = .05 + (c - 1) * 1.1, d1 = d0 + 1.1, wet = c >= 3, drop = c === 4 ? .9 : .35;
          K.quad({ tex: wet ? 'hg_wet' : 'hg_course', color: c === 4 ? 0xb9c0ac : c === 3 ? 0xe8e8dc : c === 2 ? 0xe9e9e4 : 0xf6f5f0 }, [P(d0, t0, y), P(d0, t1, y), P(d1, t1, y), P(d1, t0, y)], [0, 1, 0], wet ? [[0, 0], [u, 0], [u, .7], [0, .7]] : [[0, 0], [u, 0], [u, .28], [0, .28]]);
          K.quad(c >= 3 ? 0x5d6253 : 0x8d8b82, [P(d1 - .07, t0, y + .002), P(d1 - .07, t1, y + .002), P(d1, t1, y + .002), P(d1, t0, y + .002)], [0, 1, 0]);
          K.quad({ tex: c >= 2 ? 'hg_wet' : 'hg_riser', color: c >= 3 ? 0xc5c8b6 : 0xdad5c9 }, [P(d1, t0, y - drop), P(d1, t1, y - drop), P(d1, t1, y), P(d1, t0, y)], [nrm[0], 0, nrm[1]], [[0, c >= 3 ? .55 : 0], [u, c >= 3 ? .55 : 0], [u, c >= 3 ? .95 : .25], [0, c >= 3 ? .95 : .25]]);
        }
      } else {
        // pitched stone revetment with loose riprap and reeds at its toe
        K.quad({ tex: 'hg_setts', color: 0xb8b6aa }, [P(.05, t0, -.3), P(.05, t1, -.3), P(3.4, t1, -1.75), P(3.4, t0, -1.75)], [nrm[0] * .4, .9, nrm[1] * .4], [[0, 0], [u * 3.3, 0], [u * 3.3, 3], [0, 3]]);
        for (let j = 0; j < Math.round(len * 1.5); j++) {
          const r = F.lcg(++seed * 31 + 5), t = t0 + (t1 - t0) * r(), d = .4 + r() * 3.6, p = line(d)(t);
          if (!underDeck(p[0], p[1])) F.rock(p[0], -.28 - d * .42 + r() * .12, p[1], .28 + r() * .34, seed);
        }
        const mid = line(3.2)((t0 + t1) / 2), patch = Math.sin(mid[0] * .045) + Math.sin(mid[1] * .07 + 1.3);
        if (patch > .25 && !(mid[0] > -668 && mid[0] < -596)) for (let j = 0; j < 7; j++) {
          const r = F.lcg(++seed * 17 + 3), p = line(2.2 + r() * 2.6)(t0 + (t1 - t0) * r());
          if (!underDeck(p[0], p[1])) F.reed(p[0], -1.5, p[1], 1.9 + r() * .7, seed);
        }
      }
    }
    // the visible edge guard: chain between bollards along the stage, a stainless rail elsewhere
    const inset = d => [[shore[i][0] - nrm[0] * d, shore[i][1] - nrm[1] * d], [shore[i + 1][0] - nrm[0] * d, shore[i + 1][1] - nrm[1] * d]];
    const runs = F.clippedRuns(inset(.75), (x, z) => !underDeck(x + nrm[0] * 1.6, z + nrm[1] * 1.6) && !(x > -706 && x < -601 && z < -788), 1.2);
    for (const run of runs) {
      if (dist(run[0], run.at(-1)) < 2) continue;
      if (stepped(i)) F.chainLine([run[0], run.at(-1)], .05);
      else F.guard(run[0], run.at(-1), .05, { solid: false, bay: 2, rails: [.25, .62] });
    }
  }
  // Silver grass and sedge along the lawn edge behind the bank promenade (east of the bridge and by 예빛섬).
  for (let i = 1; i < wetMargin.length; i++) {
    const a = wetMargin[i - 1], b = wetMargin[i], L = dist(a, b);
    for (let s = 0; s < L; s += 1.3) {
      const r = F.lcg(i * 977 + Math.round(s * 10)), p = along(a, b, s / L), x = p[0] + .8 + r() * 3.2, z = p[1] + .8 + r() * 3.2;
      if (Math.sin(x * .07) + Math.sin(z * .09) < -.1 || (x > -716 && x < -592) || !inside([x, z], park, 1) || H.onPublicPaving(x, z) || onPath(x, z, 1)) continue; // nothing on the paved aprons at the bridge end
      (r() < .65 ? F.silverGrass : F.sedge)(x, .02, z, r() < .65 ? 1.4 : .7, i * 500 + Math.round(s * 10));
    }
  }

  // ---------- plaza furniture and signs ----------
  K.zone({ name: '달빛광장', floor: '수변', sub: '달빛무지개분수 관람 · 잔디마당', poly: plaza, y0: -1, y1: 6, priority: 3 });
  // name monument: a board-marked concrete wall with steel letters
  K.box({ x: -627, y: 0, z: -690, w: 8.6, h: 1.5, d: .45, mat: { tex: 'hg_riser', color: 0xe4dfd2 }, solid: true });
  K.box({ x: -627, y: 1.5, z: -690, w: 8.7, h: .06, d: .5, mat: 'hg_granite_dark' });
  for (const s of [1, -1]) K.sign('달빛광장', { x: -627, y: .86, z: -690 + s * .235, w: 6.2, h: .82, rotY: s > 0 ? 0 : Math.PI, bg: null, fg: '#2c3438', bold: true });
  for (const s of [1, -1]) K.sign('반포한강공원', { x: -624.4, y: .28, z: -690 + s * .235, w: 2.3, h: .26, rotY: s > 0 ? 0 : Math.PI, bg: null, fg: '#59636a' });
  F.board(-649, -739, .35, ['달빛무지개분수', '반포대교 양측 1,140m · 노즐 380개', '4~10월 하루 3~7회 · 회당 20분'], { w: 3.2, h: 1.3, bg: '#17384a', fg: '#ffffff' });
  F.board(-609, -697, -.5, ['반포한강공원 종합안내', '달빛광장 · 세빛섬 · 서래섬', '잠수교 보행로 · 한강남자전거길'], { w: 2.6, h: 1.5 });
  F.fingerpost(-640, -702, 0, [['세빛섬 250m', Math.PI * .75], ['잠수교 보행로', Math.PI * 1.9], ['서래섬 700m', Math.PI * .5, '#3d6a48'], ['반포나들목 350m', Math.PI * 1.5, '#3d6a48']]);
  F.fingerpost(-805, -652, 0, [['세빛섬 가빛섬', Math.PI * .8], ['예빛섬 수상무대', Math.PI * .35], ['달빛광장', Math.PI * 1.6, '#3d6a48']]);
  K.crowd(rect(-646, -744, -616, -715), .09, 28, { seed: 15 });
  K.crowd([[-790, -690], [-770, -705], [-757, -692], [-776, -676]], .07, 10, { seed: 23 });
  K.crowd(rect(-590, -760, -540, -725), .06, 10, { seed: 31 });
  K.crowd(rect(-720, -770, -690, -745), .07, 8, { seed: 37 });
  for (let x = -656; x < -604; x += 8) { F.bench(x, -687.2, 0, { len: 2.1 }); F.lamp(x, -684, { rot: 0 }); }
  for (const [x, z] of [[-660, -687], [-603, -687], [-700, -752], [-742, -706], [-787, -658]]) F.bins(x, z, .4);
  // lamps on a 30 m grid over the promenade behind the seating, kept off the paths
  {
    const prom = [...plaza.slice(18), plaza[0], ...sections.map(([, A]) => A)];
    for (let gx = -815; gx < -695; gx += 30) for (let gz = -760; gz < -610; gz += 30) for (const [dx, dz] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) {
      const x = gx + dx, z = gz + dz;
      if (K.pointInPoly(x, z, prom) && !prom.some((a, i) => distSeg(x, z, a, prom[(i + 1) % prom.length]) < 4) && !onPath(x, z) && !inGarden(x, z)) { F.lamp(x, z); F.bench(x + 1.6, z + .4, (gx + gz) % 3, { back: false, len: 2.4 }); break; }
    }
  }
  // backless granite-and-timber benches facing the river along the top of the seating
  for (let i = 1; i < sections.length; i += 2) {
    const A = sections[i][1], B = sections[i - 1][1], m = along(A, B, .5), face = Math.atan2(sections[i][0][0] - A[0], sections[i][0][1] - A[1]);
    const p = [m[0] - Math.sin(face) * 2.4, m[1] - Math.cos(face) * 2.4];
    if (paved(p[0], p[1]) && !onPath(p[0], p[1], 1.2)) { F.bench(p[0], p[1], face, { back: false, len: 2.4 }); F.bollardLight(p[0] + Math.cos(face) * 2, p[1] - Math.sin(face) * 2); }
  }
  if (festival) sign(['한강달빛야시장', '행사 운영 시 개방'], -663, 2.4, -692, 5.2, 1.1);
  if (festival) for (let i = 0; i < 3; i++) K.vehicle({ x: -667 - i * 7, z: -679, kind: 'truck', rotY: Math.PI / 2, color: [0xd9d2be, 0x89aaa0, 0xbdb3a5][i] });
}
