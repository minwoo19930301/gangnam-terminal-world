// 반포쇼핑타운: the common parts of each block. Switchback stair in a tiled
// hall, passenger lift, toilets, the entrance hall and a lift lobby per storey,
// corridor ceilings and services.
//
// Only 4동's lift is confirmed (마루정신건강의학과's directions); the other
// lifts, every stair and toilet position, and all lobby furniture are
// estimates kept from the earlier model's walking routes.
import { EMIT, STEEL, STEEL_DARK, ALU, BRASS, noticeUV } from './banpo_shoppingtown-materials.js';
import * as Fx from './banpo_shoppingtown-furniture.js';
import { seeded } from './banpo_shoppingtown-tools.js';
import { USES } from './banpo_shoppingtown-tenants.js';

const PI = Math.PI;
const LIFT = { u0: 1.275, u1: 3.525, v0: 1.9, v1: 4.3 };

export function coreStructure(B) {
  const { K, T0, n, P, rect, angle, back, gL, gRb, floorYs, roof, labels } = B;
  for (const FL of B.floors) {
    const { f, y, next, ceiling, scheme, tv } = FL;
    const tile = scheme.tile, top = f === floorYs.length - 1;
    // Stair hall: tiled back and east walls, a terrazzo upstand toward the lobby.
    T0.wall(-3.71, -6.55, 4.72, -6.55, y, next, { mat: tile, mat2: 0xdedbd0, thick: 0.12 });
    T0.wall(4.72, -6.55, 4.72, -1.8, y, next, { mat: 0xdedbd0, mat2: tile, thick: 0.12 });
    if (f > 0) {
      // The well is shorter than the hall: the storey's own landing fills its west end.
      const arrive = uStart(f - 1), leave = top ? arrive : uStart(f), uLo = Math.min(arrive, leave), uHi = Math.max(arrive, leave);
      FL.voidFrom = leave;
      K.slab(rect(-3.65, -6.49, arrive, -4.075), y, { mat: 'bst-stair', under: 'bst-plaster', thick: 0.24, edgeMat: 0x9c978a });
      K.slab(rect(-3.65, -4.075, leave, -1.85), y, { mat: 'bst-stair', under: 'bst-plaster', thick: 0.24, edgeMat: 0x9c978a });
      const guard = { thick: 0.12, mat: 'bst-stair', capMat: 0x9c8f7d };
      T0.wall(leave - (top ? 0 : 0.02), -1.82, 4.66, -1.82, y, y + 0.95, guard);
      if (uHi - uLo > 0.1) T0.wall(uLo, -4.075, uHi, -4.075, y, y + 0.95, guard);
      T0.wall(uHi, -4.35, uHi, top ? -1.82 : -3.8, y, y + 0.95, guard);
    }
    // Bulkhead from the suspended ceiling up to the slab along the open sides of the well.
    T0.wall(-3.65, -1.85, 4.66, -1.85, ceiling, next - 0.24, { mat: 0xe8e6df, thick: 0.06, solid: false });
    T0.wall(-3.65, -6.49, -3.65, -1.85, ceiling, next - 0.24, { mat: 0xe8e6df, thick: 0.06, solid: false });
    // Plant room behind the stair, pipe space, toilets.
    T0.wall(-3.71, back + 0.24, -3.71, -6.55, y, next, { mat: scheme.wall, thick: 0.12 });
    T0.wall(4.72, tv, 5.1, tv, y, ceiling + 0.02, { mat: scheme.wall, thick: 0.12 });
    T0.wall(5.1, back + 0.24, 5.1, tv, y, ceiling + 0.02, { mat: 0xdedbd0, mat2: 'bst-wall-tile', thick: 0.12 });
    const tm = (5.1 + gRb) / 2;
    T0.wall(5.1, tv, gRb, tv, y, ceiling + 0.02, { mat: 'bst-wall-tile', mat2: scheme.wall, thick: 0.12,
      openings: [{ at: 0.75, w: 0.85, y0: y, y1: y + 2.05 }, { at: gRb - 5.1 - 0.75, w: 0.85, y0: y, y1: y + 2.05 }] });
    T0.wall(tm, back + 0.24, tm, tv, y, ceiling + 0.02, { mat: 'bst-wall-tile', thick: 0.1 });
    if (!FL.spans.BE.length) T0.wall(gRb, back + 0.24, gRb, tv, y, ceiling + 0.02, { mat: 'bst-wall-tile', thick: 0.12 });
    // Lift shaft walls with a doorway toward the corridor.
    const top2 = f === 5 ? roof : next, { u0, u1, v0, v1 } = LIFT;
    T0.wall(u0, v1, u1, v1, y, top2, { mat: scheme.wall, mat2: 0xc4c8c4, thick: 0.15 });
    T0.wall(u0, v0, u0, v1, y, top2, { mat: scheme.wall, mat2: 0xc4c8c4, thick: 0.15 });
    T0.wall(u1, v0, u1, v1, y, top2, { mat: 0xc4c8c4, mat2: scheme.wall, thick: 0.15 });
    T0.wall(u0, v0, u1, v0, y, top2, { mat: 0xc4c8c4, mat2: scheme.tile, thick: 0.15, openings: [{ at: 1.125, w: 1.1, y0: y, y1: y + 2.15 }] });
    K.slab(rect(u0, v0, u1, v1), y + 0.005, { mat: 'bst-rubber', thick: 0.02, ceil: false, edge: false });
  }
  // One switchback stair links every level; its half landing is inside the well.
  for (let f = 0; f < floorYs.length - 1; f++) {
    const y = floorYs[f], next = floorYs[f + 1], half = (y + next) / 2, u0 = uStart(f);
    flight(B, u0, 2.55, -2.9, y, half, f === 0); flight(B, 2.55, u0, -5.25, half, next, false);
    K.slab(rect(2.5, -6.2, 4.48, -1.95), half, { mat: 'bst-stair', under: 'bst-plaster', thick: 0.15, edgeMat: 0x9c978a });
    for (let yy = y; yy < next - 0.6; yy += 1.2) K.coveredLightWell(rect(-5.3, -7.9, 6.1, -0.5), yy, next);
    T0.wall(2.5, -4.35, 2.5, -3.8, half, half + 0.95, { mat: 'bst-stair', thick: 0.1, capMat: 0x9c8f7d });
    T0.wall(2.5, -1.95, 4.5, -1.95, half, half + 0.95, { mat: 'bst-stair', thick: 0.1, capMat: 0x9c8f7d });
  }
  const lift = P(2.4, 3.1);
  K.elevator({ name: `${n}동 승강기`, x: lift[0], z: lift[1], rotY: angle + PI, w: 2.25, d: 2.4, shaft: false,
    floors: floorYs.map((y, f) => ({ label: labels[f], y, name: USES[f] })) });
}

// Flights are 30 cm treads on 17 cm risers, so the lower storeys' flights run longer.
const RUNS = [5.4, 3.6, 3.0, 3.0, 3.0];
export const uStart = f => 2.55 - RUNS[Math.min(f, RUNS.length - 1)];

// One flight along u at lane centre v: terrazzo treads with brass nosings between
// closed strings, a plastered waist, a steel balustrade on the well side and a
// wall rail on the other. Walking uses a physics ramp with sloped side walls.
function flight(B, ua, ub, v, ya, yb, enclosed) {
  const { K, P, T0 } = B, dir = Math.sign(ub - ua), n = Math.round((yb - ya) / 0.17), run = Math.abs(ub - ua) / n, rise = (yb - ya) / n;
  const well = v > -4 ? -3.8 : -4.35, wallSide = v > -4 ? -2.0 : -6.15;      // inner (well) and outer string lines
  const q = (mat, pts, nrm) => K.quad(mat, pts.map(([u, yy, vv]) => { const [x, z] = P(u, vv); return [x, yy, z]; }), nrm);
  const nu = [B.c * dir, 0, -B.s * dir], nv = sg => [B.s * sg, 0, B.c * sg];
  for (let i = 0; i < n; i++) {
    const u0 = ua + dir * i * run, u1 = u0 + dir * run, yt = ya + (i + 1) * rise, v0 = v - 0.85, v1 = v + 0.85;
    q('bst-stair', dir > 0 ? [[u0, yt, v1], [u1, yt, v1], [u1, yt, v0], [u0, yt, v0]] : [[u0, yt, v0], [u1, yt, v0], [u1, yt, v1], [u0, yt, v1]], [0, 1, 0]);
    q(0xa39e90, dir > 0 ? [[u0, yt - rise, v1], [u0, yt - rise, v0], [u0, yt, v0], [u0, yt, v1]] : [[u0, yt - rise, v0], [u0, yt - rise, v1], [u0, yt, v1], [u0, yt, v0]], [-nu[0], 0, -nu[2]]);
    const ue = u0 + dir * 0.035;
    q(BRASS, dir > 0 ? [[u0, yt + 0.003, v1], [ue, yt + 0.003, v1], [ue, yt + 0.003, v0], [u0, yt + 0.003, v0]] : [[u0, yt + 0.003, v0], [ue, yt + 0.003, v0], [ue, yt + 0.003, v1], [u0, yt + 0.003, v1]], [0, 1, 0]);
  }
  // Waist line and string geometry.
  const low = u => ya + (u - ua) / (ub - ua) * (yb - ya) - 0.2, topOf = u => low(u) + 0.2 + rise + 0.07;
  q('bst-plaster', dir > 0 ? [[ua, low(ua), v - 0.9], [ub, low(ub), v - 0.9], [ub, low(ub), v + 0.9], [ua, low(ua), v + 0.9]] : [[ua, low(ua), v + 0.9], [ub, low(ub), v + 0.9], [ub, low(ub), v - 0.9], [ua, low(ua), v - 0.9]], [0, -1, 0]);
  for (const sv of [v - 0.9, v + 0.9]) for (const face of [-1, 1]) {
    const vv = sv + face * 0.03, sg = face;
    const pts = [[ua, low(ua), vv], [ub, low(ub), vv], [ub, topOf(ub) - rise, vv], [ua, topOf(ua) - rise, vv]];
    q(0x9c978a, (sg > 0) === (dir > 0) ? [pts[1], pts[0], pts[3], pts[2]] : pts, nv(sg));
    if (face > 0) q(0x8a8578, dir > 0 ? [[ua, topOf(ua) - rise, sv + 0.03], [ub, topOf(ub) - rise, sv + 0.03], [ub, topOf(ub) - rise, sv - 0.03], [ua, topOf(ua) - rise, sv - 0.03]] : [[ua, topOf(ua) - rise, sv - 0.03], [ub, topOf(ub) - rise, sv - 0.03], [ub, topOf(ub) - rise, sv + 0.03], [ua, topOf(ua) - rise, sv + 0.03]], [0, 1, 0]);
  }
  // Handrails 0.9 m over the nosing line: balusters on the well side, brackets on the wall side.
  const rail = u => ya + (u - ua) / (ub - ua) * (yb - ya) + rise * 0.5 + 0.9, steel = 0x4f5a55;
  for (const [rv, posts] of [[well + (v > -4 ? 0.05 : -0.05), true], [wallSide + (v > -4 ? -0.07 : 0.07), false]]) {
    for (const [dy, dv] of [[0, 0.025], [0, -0.025]]) q(steel, [[ua, rail(ua) - 0.025, rv + dv], [ub, rail(ub) - 0.025, rv + dv], [ub, rail(ub) + 0.025, rv + dv], [ua, rail(ua) + 0.025, rv + dv]].slice(), nv(Math.sign(dv)));
    q(steel, (dir > 0) ? [[ua, rail(ua) + 0.025, rv + 0.025], [ub, rail(ub) + 0.025, rv + 0.025], [ub, rail(ub) + 0.025, rv - 0.025], [ua, rail(ua) + 0.025, rv - 0.025]] : [[ua, rail(ua) + 0.025, rv - 0.025], [ub, rail(ub) + 0.025, rv - 0.025], [ub, rail(ub) + 0.025, rv + 0.025], [ua, rail(ua) + 0.025, rv + 0.025]], [0, 1, 0]);
    const step = posts ? 2 : 5;
    for (let i = 0; i <= n; i += step) {
      const u = ua + dir * (Math.min(i, n) - (i >= n ? 0.15 : -0.15)) * run, h0 = posts ? topOf(u) - rise : rail(u) - 0.12;
      T0.box(u, h0, rv, 0.022, rail(u) - h0, 0.022, steel, { skip: ['top', 'bottom'] });
      if (!posts) T0.box(u, rail(u) - 0.14, rv + (v > -4 ? 0.035 : -0.035) * -1, 0.03, 0.03, 0.09, steel);
    }
  }
  // Under the lowest flight: a store cupboard closes the space where there is no headroom.
  if (enclosed) for (const sv of [v - 0.9, v + 0.9]) {
    const sg = sv > v ? 1 : -1;
    q(0xd9d3c2, sg > 0 ? [[ub, ya, sv], [ua, ya, sv], [ua, low(ua), sv], [ub, low(ub), sv]] : [[ua, ya, sv], [ub, ya, sv], [ub, low(ub), sv], [ua, low(ua), sv]], nv(sg));
  }
  if (enclosed) { T0.panel('bst-door-grey', ub - dir * 1.0, ya, v + 0.905, 0.8, 1.9, 'z+'); T0.sign('창고', ub - dir * 1.0, ya + 2.05, v + 0.91, 0.4, 0.12, 'z+', { bg: '#d9d9d2', fg: '#33383b' }); }
  // Physics: ramp plus sloped side walls (and the cupboard's walls down to the floor).
  const a = P(ua, v), b = P(ub, v), steps = Math.max(1, Math.ceil(Math.abs(ub - ua)));
  K.phys.addRamp(a[0], a[1], b[0], b[1], 0.9, ya, yb, { tag: 'banpo_shoppingtown' });
  for (const sv of [v - 0.9, v + 0.9]) for (let i = 0; i < steps; i++) {
    const t0 = i / steps, t1 = (i + 1) / steps, p0 = P(ua + (ub - ua) * t0, sv), p1 = P(ua + (ub - ua) * t1, sv), y0 = ya + (yb - ya) * t0, y1 = ya + (yb - ya) * t1;
    K.phys.addWall(p0[0], p0[1], p1[0], p1[1], enclosed ? ya : Math.min(y0, y1) - 1.3, Math.max(y0, y1) + 1.0, 0.05, 'banpo_shoppingtown');
  }
  if (enclosed) { const p0 = P(ub, v - 0.9), p1 = P(ub, v + 0.9); K.phys.addWall(p0[0], p0[1], p1[0], p1[1], ya, yb - 0.3, 0.05, 'banpo_shoppingtown'); T0.panel(0xd9d3c2, ub, ya, v, 1.8, yb - ya - 0.2, 'x+'); }
}

// ---- lazy dressing ------------------------------------------------------------
export function dressCommon(B, FL) {
  const { K, n, W, back, front, gL, gR, gRb, rect } = B, { f, y, next, label, ch } = FL;
  K.detail({ floor: label, y0: y, y1: next, poly: rect(gL - 0.3, back, Math.max(gR, gRb) + 0.3, front), name: `${n}동 ${label} 계단 · 승강기 홀` }, () => {
    stairHall(B, FL); liftFront(B, FL); toilets(B, FL);
    if (f === 0) basementHall(B, FL); else if (f === 1) entranceHall(B, FL); else upperLobby(B, FL);
  });
  for (const [a, q, wing] of [[-W / 2 + 0.24, gL, 'W'], [gR, W / 2 - 0.24, 'E']]) {
    if (q - a < 1.5) continue;
    K.detail({ floor: label, y0: y, y1: next, poly: rect(a, -ch - 0.4, q, ch + 0.4), name: `${n}동 ${label} ${wing === 'W' ? '서쪽' : '동쪽'} 복도` }, () => corridor(B, FL, a, q, wing));
  }
}

function stairHall(B, FL) {
  const { n, floorYs, labels } = B, { f, y, next, ceilingH, scheme, T } = FL;
  // Timber cap rail on the terrazzo upstand, and the storey painted large on the hall wall.
  if (f > 0) { const from = FL.voidFrom; T.box((from + 4.66) / 2, 0.95, -1.82, 4.72 - from, 0.05, 0.16, 'bst-cherry'); }
  const high = next - y;
  T.sign(labels[f], 4.65, 1.75, -4.2, 1.5, 0.95, 'x-', { bg: null, fg: scheme.accent });
  T.sign(f === 0 ? '지하 1층' : `${f}층`, 4.65, 1.12, -4.2, 1.0, 0.24, 'x-', { bg: null, fg: '#6a6f72' });
  // Dado band in the block's colour along the hall walls up to the first landing.
  T.panel(scheme.dado, 0.5, 0, -6.485, 8.3, 0.12, 'z+');
  if (f < floorYs.length - 1) {
    // Half landing: wall lamp, storey arrows, a wired-glass borrowed light to the plant room side.
    const hy = high / 2;
    T.box(4.64, hy + 2.0, -4.1, 0.08, 0.14, 0.34, 0xe9e9e2); T.box(4.59, hy + 2.02, -4.1, 0.02, 0.1, 0.28, EMIT.day);
    T.sign([`↑ ${labels[f + 1]}`, `↓ ${labels[f]}`], 3.5, hy + 1.55, -6.48, 0.7, 0.5, 'z+', { bg: '#f1efe6', fg: scheme.accent });
    T.box(3.5, hy + 0.02, -6.44, 1.9, 0.1, 0.03, 0x8d8a80);
    Fx.poster(T.sub(4.655, -5.3, 'x-', hy), (n + f) % 6, 0.4, 1.2);
  } else {
    // Top storey: steel ladder and hatch to the roof on the hall's east wall.
    for (const dv of [-0.22, 0.22]) T.box(4.6, 0.4, -5.6 + dv, 0.04, ceilingH + 0.3, 0.04, STEEL_DARK);
    for (let k = 0; k < 9; k++) T.box(4.6, 0.6 + k * 0.3, -5.6, 0.03, 0.03, 0.44, STEEL_DARK);
    T.sign('옥상 출입금지', 4.65, 1.6, -4.6, 0.8, 0.2, 'x-', { bg: '#c4302a', fg: '#ffffff' });
  }
  // Stair hall lighting hangs from the slab above the well.
  Fx.tubeLight(T, 0.2, high - 0.3, -4.1, 1.25, true);
  // Plant room door (kept shut) behind the stair.
  T.panel('bst-door-grey', -3.775, 0, (B.back + 0.24 - 6.55) / 2, Math.min(0.9, -6.55 - B.back - 0.5), 2.05, 'x-');
  T.sign(f === 0 ? '기계실' : f === 1 ? '전기실' : 'EPS · TPS', -3.78, 1.6, (B.back + 0.24 - 6.55) / 2, 0.42, 0.11, 'x-', { bg: '#d9d9d2', fg: '#33383b' });
}

function liftFront(B, FL) {
  const { n, labels } = B, { f, T, scheme } = FL, { u0, u1, v0 } = LIFT, mid = (u0 + u1) / 2, fv = v0 - 0.08;
  // Stainless architrave, half-open leaves, indicator and call plate.
  for (const du of [-0.59, 0.59]) T.box(mid + du, 0, fv, 0.1, 2.2, 0.14, STEEL);
  T.box(mid, 2.15, fv, 1.28, 0.2, 0.14, STEEL);
  for (const sg of [-1, 1]) T.box(mid + sg * 0.46, 0.02, v0 + 0.03, 0.2, 2.13, 0.03, 0xaeb4b3);
  T.box(mid, 2.4, fv, 0.5, 0.2, 0.05, 0x20262a); T.sign(labels[f], mid, 2.5, fv - 0.028, 0.42, 0.15, 'z-', { bg: null, fg: '#ff7a3a' });
  T.box(mid - 0.86, 1.02, fv, 0.12, 0.26, 0.03, STEEL); T.sign(f === 0 ? ['▲'] : f === 5 ? ['▼'] : ['▲', '▼'], mid - 0.86, 1.15, fv - 0.017, 0.07, 0.2, 'z-', { bg: '#474f55', fg: '#f1d797' });
  // Tiled dado round the shaft, and a blade sign that reads along the corridor.
  T.panel(scheme.tile, u0 - 0.077, 0, (v0 + LIFT.v1) / 2, LIFT.v1 - v0 + 0.15, 1.05, 'x-'); T.panel(scheme.tile, u1 + 0.077, 0, (v0 + LIFT.v1) / 2, LIFT.v1 - v0 + 0.15, 1.05, 'x+');
  T.panel(scheme.tile, mid, 0, LIFT.v1 + 0.077, u1 - u0 + 0.15, 1.05, 'z+');
  T.box(u1 + 0.02, 2.2, v0 - 0.3, 0.03, 0.26, 0.5, hexOf(scheme.accent));
  for (const dir of ['x+', 'x-']) T.sign('승강기', u1 + 0.02 + (dir === 'x+' ? 0.017 : -0.017), 2.33, v0 - 0.3, 0.46, 0.2, dir, { bg: null, fg: '#ffffff' });
  T.sign(['정원 11명 · 750kg', '화재 시 사용 금지'], mid + 0.95, 1.5, v0 - 0.08, 0.42, 0.2, 'z-', { bg: '#f1efe6', fg: '#8f2f2a' });
  // Car lining: mirror, handrail, lamp and a notice.
  const cv = LIFT.v1 - 0.09;
  T.panel(Fx.MIRROR, mid, 1.0, cv, 1.5, 1.05, 'z-'); T.box(mid, 0.9, cv - 0.04, 1.8, 0.04, 0.04, STEEL);
  T.box(mid, 2.28, 3.1, 1.2, 0.02, 1.2, EMIT.day); T.box(mid, 2.3, 3.1, 2.05, 0.02, 2.2, 0xe4e4de);
  Fx.poster(T.sub(u0 + 0.09, 3.1, 'x+'), (n + f + 3) % 6, 0.34, 1.15);
  T.box(u1 - 0.09, 0.95, 2.45, 0.02, 0.5, 0.22, STEEL); T.box(u1 - 0.105, 1.36, 2.45, 0.006, 0.07, 0.16, 0x1e2427);
}

function toilets(B, FL) {
  const { n, back, gRb } = B, { f, T, tv, ceilingH, scheme } = FL, tm = (5.1 + gRb) / 2, v0 = back + 0.3;
  T.floor('bst-toilet-floor', 5.16, v0, gRb - 0.06, tv - 0.06, 0.006);
  T.floor(0xe9e9e3, 5.16, v0, gRb - 0.06, tv - 0.06, ceilingH - 0.25, true);
  [[5.85, '남자 화장실', '#2f5f8f', 5.16, tm - 0.05], [gRb - 0.75, '여자 화장실', '#a8456a', tm + 0.05, gRb - 0.06]].forEach(([du, text, colour, a, q], k) => {
    // Door frame, leaf held open inward, pictogram plate.
    for (const sg of [-1, 1]) T.box(du + sg * 0.45, 0, tv, 0.05, 2.05, 0.14, 0x8f9492);
    T.box(du, 2.05, tv, 0.95, 0.05, 0.14, 0x8f9492);
    T.box(du - 0.42, 0.02, tv - 0.44, 0.035, 2.0, 0.8, scheme.trim);
    T.sign(text, du, 2.3, tv + 0.065, 0.8, 0.18, 'z+', { bg: colour, fg: '#ffffff' });
    T.box(du + 0.62, 1.45, tv + 0.065, 0.22, 0.22, 0.01, hexOf(colour));
    T.sign(k ? '여' : '남', du + 0.62, 1.56, tv + 0.072, 0.18, 0.18, 'z+', { bg: null, fg: '#ffffff' });
    const w = q - a, mid = (a + q) / 2, depth = tv - v0;
    // Basin with mirror on the party wall side, then cubicles along the back.
    const bu = k ? tm + 0.27 : tm - 0.27, bdir = k ? 'x+' : 'x-';
    T.box(bu, 0.78, tv - 1.0, 0.4, 0.14, 0.56, 0xf4f4ef); T.box(bu, 0.3, tv - 1.0, 0.1, 0.5, 0.1, 0xf4f4ef);
    T.box(bu + (k ? -0.12 : 0.12), 0.92, tv - 1.0, 0.04, 0.12, 0.04, STEEL);
    T.panel(Fx.MIRROR, k ? tm + 0.056 : tm - 0.056, 1.15, tv - 1.0, 0.5, 0.7, bdir);
    T.block(bu, 0, tv - 1.0, 0.4, 0.9, 0.56);
    const stalls = Math.max(1, Math.min(3, Math.floor((w - 0.1) / 0.9))), sw = (w - 0.1) / stalls, sd = Math.min(1.35, depth - 1.9);
    for (let i = 0; i < stalls; i++) {
      const su = a + 0.05 + (i + 0.5) * sw;
      T.box(su - sw / 2, 0.15, v0 + sd / 2, 0.03, 1.85, sd, 0xd6d9d6);
      T.box(su, 0.15, v0 + sd, sw - 0.62, 1.85, 0.03, 0xd6d9d6);                       // fixed panel beside the door
      T.box(su + sw / 2 - 0.32, 0.15, v0 + sd + 0.26, 0.03, 1.8, 0.55, scheme.dado);   // door standing ajar
      if (!k && i === 0 && stalls > 1) {
        // Urinal in the first bay of the men's room instead of a pan.
        T.box(su, 0.5, v0 + 0.16, 0.36, 0.7, 0.3, 0xf4f4ef); T.box(su, 1.25, v0 + 0.08, 0.08, 0.14, 0.08, STEEL);
      } else {
        T.box(su, 0, v0 + 0.42, 0.38, 0.4, 0.55, 0xf4f4ef); T.box(su, 0.4, v0 + 0.14, 0.42, 0.36, 0.18, 0xf4f4ef); T.box(su, 0.4, v0 + 0.44, 0.4, 0.03, 0.46, 0xe6e6e0);
      }
    }
    T.block(mid, 0, v0 + sd, w, 2.0, 0.05);
    Fx.tubeLight(T, mid, ceilingH - 0.25, (v0 + tv) / 2, 0.9, false);
    Fx.bin(T.sub(k ? a + 0.3 : q - 0.3, tv - 0.35), 0x8a9497, 0.5);
  });
  T.sign(['화장실', '↑'], (5.1 + gRb) / 2, 2.2, FL.tv + 0.3, 0.6, 0.3, 'x-', { bg: '#394d51', fg: '#ffffff', twoSided: true });
}
const hexOf = c => Number(c.replace('#', '0x'));

// Tenants named on this storey, grouped as the directory boards print them.
function floorNames(B, FL) { return FL.rooms.map(r => [r.no, r.name]); }
function directory(T, B, title, rows, w = 2.1, o = {}) {
  // Aluminium-framed directory with one ruled strip per entry.
  const rh = o.rh ?? 0.2, h = 0.34 + rows.length * rh, y0 = o.y ?? Math.max(0.7, 1.95 - h / 2);
  T.box(0, y0 - 0.05, 0, w + 0.1, h + 0.1, 0.05, ALU); T.box(0, y0, -0.027, w, h, 0.004, 0xf3f2ea);
  T.sign(title, 0, y0 + h - 0.15, -0.031, w - 0.1, 0.24, 'z-', { bg: o.head ?? '#243971', fg: '#ffffff' });
  rows.forEach(([key, text], i) => {
    const yy = y0 + h - 0.34 - (i + 0.5) * rh;
    T.sign(key, -w / 2 + 0.3, yy, -0.031, 0.5, rh - 0.03, 'z-', { bg: i % 2 ? '#dfe5e8' : '#eef1f0', fg: '#233b72' });
    T.sign(text, 0.28, yy, -0.031, w - 0.66, rh - 0.03, 'z-', { bg: i % 2 ? '#e9ecea' : '#f7f7f1', fg: '#293a50', align: 'left' });
  });
  if (o.lamp !== false) { T.box(0, y0 + h + 0.12, -0.14, w * 0.6, 0.04, 0.1, 0xd9dad5); T.box(0, y0 + h + 0.1, -0.14, w * 0.56, 0.02, 0.07, EMIT.day); }
}

function lobbyLights(B, FL, warm = false) {
  const { gL, gLf, gR, front } = B, { T, ceilingH, ch } = FL;
  for (let u = gL + 1.4; u < gR - 0.8; u += 2.4) {
    Fx.troffer(T, u, ceilingH, 0, 1.2, 0.6, warm ? EMIT.warm : EMIT.day);
    if (u > gLf + 0.8 && u < LIFT.u0 - 0.9) Fx.troffer(T, u, ceilingH, (ch + front) / 2 + 0.4, 1.2, 0.6, warm ? EMIT.warm : EMIT.day);
  }
  Fx.troffer(T, (gL - 3.7) / 2, ceilingH, -4.2, 0.6, 1.2);
}

function entranceHall(B, FL) {
  const { n, gL, gLf, gR, front, back, entryU, W } = B, { T, scheme, ch, ceilingH, f } = FL, rnd = seeded(n * 31 + 1);
  lobbyLights(B, FL, n % 2 === 0);
  // Brass-inlaid border in the terrazzo, coir mat inside the door, mat well frame.
  Fx.doorMat(T.sub(entryU, front - 1.0), 2.4, 1.1, [0x5a4a3f, 0x4a5247, 0x3f454f][n % 3]);
  for (const v of [ch + 0.1, front - 0.34]) T.box((gLf + LIFT.u0) / 2, 0.004, v, LIFT.u0 - gLf - 0.3, 0.004, 0.05, BRASS);
  // Storey directory beside the door, on the west wall of the hall.
  const rows = [];
  for (const g of [...B.floors].reverse()) {
    const names = [...new Set(g.rooms.filter(r => r.named).map(r => r.name))];
    rows.push([g.label, names.length ? names.slice(0, 2).join(' · ') : USES[g.f]]);
    for (let i = 2; i < Math.min(names.length, 8); i += 2) rows.push(['', names.slice(i, i + 2).join(' · ')]);
  }
  const wallU = FL.spans.FW.length ? gLf + 0.07 : null;
  if (wallU !== null) directory(T.sub(wallU, (ch + front) / 2 + 0.2, 'x+'), B, `반포쇼핑타운 ${n}동 층별 안내`, rows, 2.6, { rh: 0.17 });
  else directory(T.sub(entryU - 3.4, front - 0.3, 'z-'), B, `반포쇼핑타운 ${n}동 층별 안내`, rows, 2.4, { rh: 0.17 });
  // East nook between the lift and the hall wall: caretaker's hatch and letter boxes.
  const nookA = LIFT.u1 + 0.1, nookQ = gR - 0.07, nw = nookQ - nookA, nm = (nookA + nookQ) / 2;
  if (FL.spans.FE.length && nw > 1.2) {
    const boxes = T.sub(nookQ, (LIFT.v0 + front) / 2 + 0.2, 'x-'), cols = Math.max(3, Math.min(8, Math.floor((front - LIFT.v0 - 1.2) / 0.3))), bw = cols * 0.3;
    boxes.box(0, 0.75, -0.08, bw + 0.06, 1.0, 0.16, 0x8f9695);
    for (let c = 0; c < cols; c++) for (let r = 0; r < 5; r++) {
      const x = -bw / 2 + 0.15 + c * 0.3, yy = 0.79 + r * 0.19;
      boxes.box(x, yy, -0.165, 0.27, 0.16, 0.01, (c + r) % 7 === 0 ? 0xb9bfbe : 0xa9b0af); boxes.box(x, yy + 0.11, -0.172, 0.14, 0.012, 0.006, 0x2f3437);
    }
    boxes.sign('우편함', 0, 1.86, -0.165, 0.6, 0.14, 'z-', { bg: null, fg: '#3d4245' });
    // Hatch counter of the caretaker's room against the front wall.
    const k = T.sub(nm, front - 0.3, 'z-');
    k.solid(0, 0, 0.42, Math.min(nw - 0.2, 1.6), 1.0, 0.5, scheme.dado); k.box(0, 1.0, 0.36, Math.min(nw - 0.1, 1.7), 0.04, 0.62, 'bst-oak');
    k.sign('관리실', 0, 1.9, 0.14, 0.8, 0.2, 'z-', { bg: scheme.accent, fg: '#ffffff' });
    k.box(-0.3, 1.04, 0.4, 0.22, 0.03, 0.3, 0xf3f0e4); k.box(0.3, 1.04, 0.42, 0.16, 0.14, 0.12, 0x2d3133);
    k.sign(['택배 보관', '09:00 ~ 18:00'], 0, 0.62, 0.165, 0.7, 0.3, 'z-', { bg: '#f1efe6', fg: '#3d4245' });
  }
  Fx.umbrellaStand(T.sub(entryU + 1.75, front - 0.55));
  // Sign over the stair down to the food alley, one strip per basement shop.
  const down = B.floors[0].rooms.filter(r => r.named).map(r => r.name.replace(' 원조골뱅이', '').replace(' 반포점', ''));
  if (down.length) {
    const sw = 4.4, names = down.slice(0, 9);
    T.box(1.3, 2.05, -1.78, sw + 0.12, 0.9, 0.08, 0x7e8177);
    for (const du of [-sw / 2 + 0.3, sw / 2 - 0.3]) T.box(1.3 + du, 2.95, -1.78, 0.03, ceilingH - 2.95, 0.03, 0x5f666a);
    T.sign('지하상가 안내  ↓', 1.3, 2.8, -1.735, sw, 0.22, 'z+', { bg: '#af6044', fg: '#ffffff' });
    names.forEach((text, i) => T.sign(Array.from(text.replace(/\s/g, '')).slice(0, 6), 1.3 - sw / 2 + (i + 0.5) * sw / names.length, 2.38, -1.735, sw / names.length - 0.03, 0.58, 'z+',
      { bg: '#eee8d8', fg: ['#333e40', '#294c57', '#9d3936'][i % 3] }));
  }
  // Rear lobby: notice board, bins for sorted waste, a parked hand truck.
  const rv = T.sub(gL + 0.07, -4.3, 'x+');
  Fx.noticeBoard(rv, Math.min(1.6, -4 - back), 0.9, 1.05, [0, 1, 2].map(i => (i + n) % 6));
  for (let i = 0; i < 2; i++) Fx.bin(T.sub(gL + 0.3 + i * 0.4, back + 0.55), [0x4f7a5a, 0x4a6a8a][i]);
  Fx.hydrant(T.sub(LIFT.u0 - 0.085, 3.45, 'x-'));
  Fx.exitSign(T, entryU, ceilingH - 0.2, front - 0.7, 'z-', '출구');
  Fx.exitSign(T, B.rearU, 2.5, back + 0.6, 'z+', '출구');
  if (n % 2 && entryU - 1.8 > gLf + 0.5) Fx.plant(T.sub(entryU - 1.8, front - 0.5), 1.4, 0x8a6f52); else Fx.bench(T.sub(gL + 0.4, -2.6, 'x+'), 1.3);
  if (rnd.chance(0.6)) Fx.atm(T.sub(LIFT.u0 - 0.6, front - 0.5, 'z-'), 'ATM');
  T.person(entryU + 0.3, front - 2.6, 'z-'); if (n % 3 === 0) T.person(-4.6, 0.6, 'x+');
}

function upperLobby(B, FL) {
  const { n, gL, gLf, gR, front, back, W } = B, { T, f, scheme, ch, ceilingH } = FL, kind = (n * 3 + f) % 5;
  lobbyLights(B, FL, false);
  const hasW = FL.spans.FW.length > 0, wallU = gLf + 0.07, mv = (ch + front) / 2;
  // Storey directory on the hall's west wall (or the lift flank where the hall is open).
  const rows = floorNames(B, FL).slice(0, 14);
  if (hasW) directory(T.sub(wallU, mv, 'x+'), B, `${f}층 안내`, rows, 2.0, { head: scheme.accent, rh: 0.15 });
  else directory(T.sub(gLf + 1.4, front - 0.3, 'z-'), B, `${f}층 안내`, rows, 1.9, { head: scheme.accent });
  // Window side of the hall: what stands there differs by block and storey.
  const wu = (gLf + LIFT.u0) / 2 + 0.2, wv = front - 0.75, room = LIFT.u0 - gLf;
  if (kind === 0) {
    Fx.seatRow(T.sub(wu - 0.9, wv, 'z-'), 3, 0x6f8f8a); Fx.table(T.sub(wu + 0.95, wv + 0.1), 0.6, 0.6, { h: 0.5, top: 'bst-birch' });
    T.box(wu + 0.95, 0.5, wv + 0.1, 0.3, 0.02, 0.22, 0xc9d6e2); Fx.plant(T.sub(wu + 1.9, wv + 0.2), 1.5, 0x5a5550);
    T.person(wu - 0.9, wv - 0.02, 'z-', { sit: true });
  } else if (kind === 1) {
    Fx.vending(T.sub(wu - 0.6, front - 0.62, 'z-'), { body: 0xc8362e, label: '음료' }); Fx.vending(T.sub(wu + 0.55, front - 0.62, 'z-'), { body: 0x2f5f8f, label: '커피', w: 0.9 });
    Fx.bin(T.sub(wu + 1.4, front - 0.45), 0x6c7a80); Fx.roundTable(T.sub(wu - 0.1, wv - 1.5), 0.32, { h: 1.05, top: 0xe9e5da });
    T.person(wu - 0.75, wv - 1.5, 'x+');
  } else if (kind === 2) {
    Fx.waterDispenser(T.sub(wu - 1.5, front - 0.48, 'z-')); Fx.plant(T.sub(wu - 0.5, front - 0.5), 1.3); Fx.plant(T.sub(wu + 0.4, front - 0.5), 0.9, 0x8a6f52);
    Fx.bench(T.sub(wu + 1.7, wv + 0.2, 'z-'), 1.5); T.person(wu + 1.7, wv + 0.2, 'z-', { sit: true });
  } else if (kind === 3) {
    Fx.locker(T.sub(wu - 0.8, front - 0.5, 'z-'), 5, 1.8, [0x9fb0b4, 0xb9b3a2, 0x8fa59a][n % 3]); T.sign('택배 · 물품 보관함', wu - 0.8, 2.0, front - 0.3, 1.3, 0.16, 'z-', { bg: null, fg: scheme.accent });
    Fx.bench(T.sub(wu + 1.3, wv + 0.2, 'z-'), 1.3);
  } else {
    Fx.sofa(T.sub(wu - 0.4, wv + 0.1, 'z-'), 1.8, [0x5b5148, 0x4b5a55, 0x6a4a44][n % 3]); Fx.table(T.sub(wu - 0.4, wv - 0.95), 0.9, 0.5, { h: 0.42, top: 'bst-walnut' });
    Fx.plant(T.sub(wu + 1.2, wv + 0.2), 1.6, 0x3d4245); T.person(wu - 0.8, wv + 0.05, 'z-', { sit: true });
  }
  // Notices and fire services on the rear lobby wall.
  Fx.noticeBoard(T.sub(gL + 0.07, -4.2, 'x+'), Math.min(1.7, -3.9 - back), 0.9, 1.05, [0, 3, 4].map(i => (i + n + f) % 6), f % 2 ? 'bst-oak' : 'bst-walnut');
  Fx.hydrant(T.sub(LIFT.u0 - 0.085, 3.45, 'x-'));
  Fx.extinguisher(T.sub(LIFT.u1 + 0.3, LIFT.v0 - 0.2));
  Fx.exitSign(T, -3.4, ceilingH - 0.18, -1.3, 'x+', '비상구');
  const east = gR - LIFT.u1;
  if (east > 1.6 && FL.spans.FE.length) {
    // East flank of the lift: a cleaner's sink cupboard door and a stack of chairs or a plant.
    T.panel(scheme.door, gR - 0.065, 0, (LIFT.v0 + LIFT.v1) / 2 + 2.2, 0.8, 2.0, 'x-'); T.sign('청소 도구실', gR - 0.07, 2.12, (LIFT.v0 + LIFT.v1) / 2 + 2.2, 0.6, 0.12, 'x-', { bg: '#e2e2da', fg: '#3d4245' });
    if (f % 2) Fx.plant(T.sub(LIFT.u1 + 0.6, front - 0.6), 1.1, 0x6d5a48); else Fx.bin(T.sub(LIFT.u1 + 0.5, front - 0.5), 0x4f7a5a);
  }
}

function basementHall(B, FL) {
  const { n, gL, gLf, gR, front, back, W } = B, { T, ch, ceilingH, scheme } = FL;
  lobbyLights(B, FL, true);
  const names = FL.rooms.map(r => r.name.replace(' 원조골뱅이', '').replace(' 반포점', ''));
  // Facing the stair foot: the alley's directory, one vertical strip per shop.
  const strips = [...new Set(names)].slice(0, 12), sw = Math.min(4.2, strips.length * 0.36 + 0.2);
  const d = T.sub(4.655, -4.15, 'x-');
  d.box(0, 0.75, -0.02, sw + 0.16, 1.62, 0.05, 0x7e8177);
  d.sign(`${n}동 지하상가 안내`, 0, 2.2, -0.05, sw, 0.26, 'z-', { bg: '#b65340', fg: '#ffffff' });
  strips.forEach((text, j) => d.sign(Array.from(text.replace(/\s/g, '')).slice(0, 6), -sw / 2 + (j + 0.5) * sw / strips.length, 1.42, -0.05, sw / strips.length - 0.02, 1.2, 'z-',
    { bg: '#f6f3e9', fg: ['#a9332e', '#233d71', '#285a42'][j % 3] }));
  d.sign('↑ 나가는 곳 · 1층', 0, 0.62, -0.05, 1.5, 0.18, 'z-', { bg: '#28795d', fg: '#ffffff' });
  // Plan of the alley on the front wall, lit from above.
  const pu = (gLf + LIFT.u0) / 2;
  T.box(pu, 0.72, front - 0.29, 2.7, 1.3, 0.06, 0x30363a); T.panel('bst-plan', pu, 0.8, front - 0.325, 2.5, 1.1, 'z-');
  T.box(pu, 2.1, front - 0.42, 1.6, 0.04, 0.1, 0xd9dad5); T.box(pu, 2.08, front - 0.42, 1.5, 0.02, 0.07, EMIT.day);
  T.sign(`반포쇼핑타운 ${n}동 지하 1층`, pu, 2.2, front - 0.3, 2.4, 0.2, 'z-', { bg: null, fg: '#f3efe2' });
  Fx.bench(T.sub(pu + 2.0 < LIFT.u0 - 0.6 ? pu + 2.1 : pu - 2.1, front - 0.6, 'z-'), 1.2);
  // Deliveries waiting by the lift, mop sink corner, fire services.
  Fx.crate(T.sub(LIFT.u1 + 0.5, front - 0.5), 3); if (gR - LIFT.u1 > 1.5) Fx.crate(T.sub(LIFT.u1 + 1.1, front - 0.5), 2, [0xc29a2f, 0x205e9f]);
  Fx.hydrant(T.sub(LIFT.u0 - 0.085, 3.45, 'x-'));
  Fx.extinguisher(T.sub(gL + 0.35, -2.2)); Fx.exitSign(T, -4.6, ceilingH - 0.17, -2.4, 'z+', '비상구');
  T.box(-1.0, 1.9, 0, 3.1, 0.44, 0.05, 0x30363a); for (const du of [-1.3, 1.3]) T.box(-1.0 + du, 2.34, 0, 0.03, ceilingH - 2.34, 0.03, 0x5f666a);
  for (const dir of ['z+', 'z-']) T.sign([`${n}동 식당가`, '← 서쪽 점포    승강기 · 화장실 · 동쪽 점포 →'], -1.0, 2.12, dir === 'z+' ? 0.027 : -0.027, 3.0, 0.4, dir, { bg: '#f2f0e8', fg: '#344e46' });
  T.person(-4.8, -0.5, 'x+');
}

// ---- corridors ------------------------------------------------------------------
function corridor(B, FL, a, q, wing) {
  const { n, W, lines, pierCount } = B, { T, f, ch, ceilingH, scheme, label } = FL, rnd = seeded(n * 100 + f * 10 + (wing === 'W' ? 1 : 2));
  const doors = FL.rooms.map(r => ({ u: r.side > 0 ? r.q - r.front.dx : r.a + r.front.dx, half: r.front.dw / 2 + 0.25, side: r.side, style: r.front.style }));
  const clearOf = (u, side, pad = 0.3) => doors.every(d => d.side !== side || Math.abs(d.u - u) > d.half + pad);
  const roomAt = (u, side) => FL.rooms.find(r => r.side === side && u > r.a && u < r.q);
  // Ceiling: troffers on the module centres; B1 adds its sprinkler main and cable tray.
  for (const mod of B.modules) {
    const u = (mod.a + mod.q) / 2; if (u < a || u > q) continue;
    if (f === 0) Fx.tubeLight(T, u, ceilingH, 0, 1.25, false, EMIT.day); else Fx.troffer(T, u, ceilingH, 0, f === 1 ? 1.2 : 0.6, f === 1 ? 0.6 : 1.2, f === 1 ? EMIT.day : EMIT.cool);
  }
  if (f === 0) {
    T.box((a + q) / 2, ceilingH - 0.14, 0.9, q - a, 0.06, 0.06, 0xb6362d);
    for (let u = a + 1.5; u < q; u += 3) { T.box(u, ceilingH - 0.2, 0.9, 0.05, 0.06, 0.05, 0xc9c9c4); T.box(u, ceilingH - 0.08, 0.9, 0.02, 0.08, 0.02, 0x777c7e); }
    T.box((a + q) / 2, ceilingH - 0.1, -1.0, q - a, 0.04, 0.3, 0x8e9596); T.box((a + q) / 2, ceilingH - 0.075, -1.0, q - a, 0.03, 0.2, 0x2f3437);
  }
  // Pilasters of the frame on both walls, skipped at doors and glazed fronts.
  if (f >= 1) for (let k = 0; k <= pierCount; k++) {
    const u = lines[k * 2]; if (u < a + 0.4 || u > q - 0.4) continue;
    for (const side of [1, -1]) {
      const room = roomAt(u + 0.05, side) || roomAt(u - 0.05, side);
      if (!room || !clearOf(u, side) || room.front.style === 'glass' || room.front.style === 'open' || (room.front.style === 'half' && Math.abs(u - room.a) > 0.2 && Math.abs(u - room.q) > 0.2)) continue;
      T.box(u, 0, side * (ch - 0.06), 0.5, ceilingH, 0.12, scheme.wall, { skip: ['top', 'bottom'] }); T.box(u, 0, side * (ch - 0.065), 0.52, 1.05, 0.13, scheme.dado, { skip: ['bottom'] });
    }
  }
  // Fire services and way out.
  const mid = (a + q) / 2, endU = wing === 'W' ? a + 0.02 : q - 0.02, inward = wing === 'W' ? 'x+' : 'x-';
  for (const [u, side] of [[mid - 1.2, 1], [mid + 1.4, -1]]) {
    const room = roomAt(u, side);
    if (room && clearOf(u, side, 0.6) && room.front.style === 'solid') { Fx.hydrant(T.sub(u, side * (ch - 0.065), side > 0 ? 'z-' : 'z+')); break; }
  }
  Fx.exitSign(T, mid, ceilingH - 0.16, 0, wing === 'W' ? 'x-' : 'x+', wing === 'W' ? '비상구 →' : '← 비상구');
  if (f >= 1) {
    // Corridor end under the window: a radiator shelf with plants, or stacked chairs, or a bench.
    const pick = (n + f + (wing === 'W' ? 0 : 2)) % 3, e = T.sub(endU, 0, wing === 'W' ? 'x+' : 'x-');
    if (B.inside(wing === 'W' ? a + 0.4 : q - 0.4, 0)) {
      if (pick === 0) { e.box(0, 0.62, -0.2, Math.min(1.6, ch * 2 - 0.5), 0.04, 0.3, 'bst-oak'); e.box(0, 0.1, -0.12, Math.min(1.4, ch * 2 - 0.7), 0.5, 0.12, 0xe2e2dc); Fx.plant(e.sub(-0.35, -0.2, 0, 0.5), 0.7, 0x9a6b4a); Fx.plant(e.sub(0.35, -0.2, 0, 0.5), 0.55, 0xd9d4c4); }
      else if (pick === 1) Fx.bench(e.sub(0, -0.3), Math.min(1.5, ch * 2 - 0.6), 'bst-birch');
      else { Fx.plant(e.sub(-0.45, -0.3), 1.5, 0x4a4f4c); Fx.bin(e.sub(0.4, -0.3), 0x6c7a80); }
    }
  }
  // Someone walking each wing; shoulder to the wall so the middle stays open.
  const pu = a + (q - a) * rnd.range(0.3, 0.7);
  if (clearOf(pu, 1, 0.5)) T.person(pu, ch - 0.55, wing === 'W' ? 'x-' : 'x+');
  if (f <= 1 && q - a > 14) T.person(a + (q - a) * rnd.range(0.15, 0.3), -ch + 0.6, wing === 'W' ? 'x+' : 'x-', { shirt: [0xe5e0d7, 0x445a6b, 0x313438][(f + n) % 3] });
}
