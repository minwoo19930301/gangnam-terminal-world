// 반포쇼핑타운: upper-floor rooms. Hair and skin on 2F, clinics on 3F, 교습소
// and 독서실 on 4F, offices on 5F is the pattern the research records (salon
// POIs, 3F clinics in 3동/5동/6동, academies in 4동/7동/8동). Named tenants are
// sourced; partitions, furniture and every unnamed room are estimates.
import { EMIT, STEEL, STEEL_DARK, ALU } from './banpo_shoppingtown-materials.js';
import * as Fx from './banpo_shoppingtown-furniture.js';
import { finishFloor, lightGrid, wallBand, wallFace, blinds } from './banpo_shoppingtown-fitouts.js';

const WHITE = 0xf1f0ea, BLACK = 0x23272a;
const pick = (R, list) => list[R.seed % list.length];

// Reception counter on the right-hand wall just past the door zone, with its sign.
function reception(R, o = {}) {
  const len = Math.min(o.len ?? 2.0, R.depth - 4), z = (o.z0 ?? 1.8) + len / 2, x = R.w - 1.0;
  Fx.counter(R.sub(x, z, 'x-'), len, { front: o.front ?? 'bst-birch', top: o.top ?? 0xf1efe6, h: 1.08 });
  Fx.monitor(R.sub(x + 0.12, z + 0.25, 'x+'), 0, 0.72, 0, 0.44); Fx.chair(R.sub(R.w - 0.38, z, 'x-'), { color: o.chair ?? 0x3d4a55 });
  R.person(R.w - 0.38, z, 'x-', { sit: true, ...(o.staff || {}) });
  if (o.sign) { R.box(R.w - 0.075, 1.85, z, 0.02, 0.6, Math.min(len, 1.8) + 0.1, o.signBack ?? 0xf4f2ea); R.sign(o.sign, R.w - 0.09, 2.15, z, Math.min(len, 1.8), 0.5, 'x-', { bg: null, fg: o.signFg ?? '#3d4a55' }); }
  R.box(x - 0.05, 1.08, z - len / 2 + 0.3, 0.22, 0.2, 0.16, 0xf1efe6); R.box(x - 0.2, 1.08, z + 0.5, 0.16, 0.01, 0.24, 0xd9e2e9);
  return { x, z, z1: z + len / 2 };
}
// Cross wall with a middle opening; returns nothing. glazed: borrowed light above 1.1 m.
function crossWall(R, z, o = {}) {
  const gap = o.gap ?? 1.2, gaps = o.gaps ?? [o.at ?? R.w / 2], mat = o.mat ?? 0xf4f2ea;
  const cuts = [0.06, ...gaps.flatMap(x => [x - gap / 2, x + gap / 2]), R.w - 0.06], solids = [];
  for (let i = 0; i < cuts.length; i += 2) solids.push([cuts[i], cuts[i + 1]]);
  for (const [x0, x1] of solids) {
    if (x1 - x0 < 0.2) continue;
    if (o.glazed) {
      R.wall(x0, z, x1, z, 0, 1.1, { mat, thick: 0.1 }); R.wall(x0, z, x1, z, 2.2, R.ch, { mat, thick: 0.1 });
      R.box((x0 + x1) / 2, 1.1, z, x1 - x0, 1.1, 0.02, { tex: 'glass', color: 0xd4e4e2 }); R.panel({ tex: 'bst-fabric', color: 0xf2f5f3 }, (x0 + x1) / 2, 1.2, z - 0.014, x1 - x0, 0.5, 'z-');
      for (let k = 0; k <= Math.round((x1 - x0) / 1.2); k++) R.box(x0 + k * (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 1.2)), 1.1, z, 0.05, 1.1, 0.11, ALU);
      R.block((x0 + x1) / 2, 1.1, z, x1 - x0, 1.1, 0.06);
    } else R.wall(x0, z, x1, z, 0, R.ch, { mat, thick: 0.1 });
  }
  gaps.forEach((cx, i) => {
    R.wall(cx - gap / 2, z, cx + gap / 2, z, 2.1, R.ch, { mat, thick: 0.1 });
    for (const sg of [-1, 1]) R.box(cx + sg * gap / 2, 0, z, 0.05, 2.1, 0.13, o.frame ?? ALU);
    const label = o.labels ? o.labels[i] : o.label;
    if (label) R.sign(label, cx, 2.3, z - 0.056, Math.min(gap + 0.6, 1.5), 0.2, 'z-', { bg: o.labelBg ?? '#5b7b76', fg: '#ffffff' });
  });
}
function bed(T, col = 0xd9e6e2, o = {}) {
  // Treatment couch, head at z+.
  T.box(0, 0.5, 0, 0.68, 0.1, 1.85, col); T.box(0, 0.6, 0.72, 0.5, 0.06, 0.3, WHITE);
  for (const dx of [-0.28, 0.28]) for (const dz of [-0.8, 0.8]) T.box(dx, 0, dz, 0.04, 0.5, 0.04, STEEL);
  if (o.towel) T.box(0, 0.6, -0.3, 0.6, 0.03, 0.8, o.towel);
  T.block(0, 0, 0, 0.68, 0.6, 1.85);
}
function curtain(T, len, col = 0xcfe0dc, h = 2.0) {
  T.box(0, h, 0, len, 0.03, 0.03, STEEL);
  for (let i = 0; i < Math.floor(len / 0.16); i++) T.box(-len / 2 + 0.08 + i * 0.16, 0.35, (i % 2 ? 0.02 : -0.02), 0.15, h - 0.35, 0.012, col);
}
function salonStation(T, o = {}) {
  // Mirror and ledge on the wall at z+, cutting chair in front of it.
  Fx.mirror(T.sub(0, 0.52), 0.75, 1.45, 0.55, o.frame ?? 0x2b2f31);
  T.box(0, 0.78, 0.4, 0.9, 0.04, 0.24, o.ledge ?? 'bst-walnut'); T.box(-0.25, 0.82, 0.42, 0.07, 0.18, 0.07, 0xe9d7dc); T.box(0.2, 0.82, 0.42, 0.06, 0.14, 0.06, 0x3d4a55); T.box(0.05, 0.82, 0.4, 0.2, 0.05, 0.08, BLACK);
  T.cyl(0, 0, -0.5, 0.24, 0.04, STEEL, 12); T.cyl(0, 0.04, -0.5, 0.04, 0.36, STEEL, 8);
  T.box(0, 0.4, -0.5, 0.52, 0.12, 0.5, o.seat ?? 0x2d2f33); T.box(0, 0.52, -0.73, 0.5, 0.5, 0.08, o.seat ?? 0x2d2f33);
  for (const dx of [-0.28, 0.28]) T.box(dx, 0.52, -0.5, 0.05, 0.16, 0.4, o.seat ?? 0x2d2f33);
  T.box(0, 0.12, -0.24, 0.3, 0.03, 0.14, STEEL); T.block(0, 0, -0.5, 0.56, 0.9, 0.56);
}
function shampooUnit(T, seat = 0x2d2f33) {
  T.solid(0, 0, 0.42, 0.6, 0.78, 0.5, 0x30353a); T.box(0, 0.78, 0.42, 0.52, 0.16, 0.42, WHITE); T.box(0, 0.86, 0.42, 0.4, 0.09, 0.3, 0x3a3f42);
  T.box(0, 0.36, -0.35, 0.56, 0.12, 0.9, seat); T.box(0, 0.48, 0.02, 0.52, 0.34, 0.1, seat); T.box(0, 0.1, -0.35, 0.4, 0.26, 0.6, 0x30353a); T.block(0, 0, -0.3, 0.6, 0.6, 1.0);
}
function studentDesk(T, top = 0xd9ad6b, col = 0xdc9a43, seated = false) {
  // Single school desk and chair, pupil facing z+ (toward the board).
  T.box(0, 0.7, 0.1, 0.6, 0.03, 0.42, top); T.box(0, 0.56, 0.12, 0.52, 0.1, 0.34, 0x8a8f8c);
  for (const dx of [-0.26, 0.26]) { T.box(dx, 0, 0.1, 0.03, 0.7, 0.03, 0xafb5b2); T.box(dx, 0, 0.1, 0.035, 0.03, 0.4, 0xafb5b2); }
  T.box(0, 0.43, -0.42, 0.4, 0.04, 0.38, 0x353b3f); T.box(0, 0.55, -0.6, 0.4, 0.3, 0.03, col);
  for (const dx of [-0.17, 0.17]) for (const dz of [-0.57, -0.27]) T.box(dx, 0, dz, 0.025, 0.43, 0.025, 0xa6a8a5);
  T.box(-0.08, 0.73, 0.1, 0.2, 0.012, 0.28, 0xf2f0e4); T.block(0, 0, -0.1, 0.6, 0.75, 0.9);
  if (seated) T.person(0, -0.42, 'z+', { sit: true });
}
function carrel(T, seated = false) {
  // Reading-room carrel: desk boxed in on three sides with a shelf lamp; reader faces z+.
  T.box(0, 0.72, 0.1, 0.9, 0.03, 0.6, 'bst-birch'); T.box(0, 0, 0.41, 0.94, 1.35, 0.03, 0x8a6a45);
  for (const dx of [-0.46, 0.46]) T.box(dx, 0, 0.1, 0.03, 1.35, 0.66, 0x8a6a45);
  T.box(0, 1.1, 0.28, 0.88, 0.02, 0.24, 0x8a6a45); T.box(0, 1.07, 0.26, 0.6, 0.02, 0.05, EMIT.warm);
  T.box(-0.2, 0.75, 0.12, 0.22, 0.03, 0.3, 0xf2f0e4); T.box(0.22, 0.75, 0.2, 0.16, 0.12, 0.2, [0x2f5d7c, 0x8b3a32, 0x3f6b4c][Math.abs(Math.round(T.uv(0, 0)[0] * 3)) % 3]);
  Fx.chair(T.sub(0, -0.5, 'z+'), { kind: 'dining', color: 0x3d4a55 }); T.block(0, 0, 0.15, 0.94, 1.35, 0.6);
  if (seated) T.person(0, -0.5, 'z+', { sit: true });
}

const SERVICES = {
  salon(R) {
    const dark = R.barber || R.seed % 3 === 0, tone = dark ? { seat: 0x1f2124, ledge: 'bst-walnut', frame: 0x1f2124 } : pick(R, [{ seat: 0x6a4a44, ledge: 'bst-birch', frame: 0xb39a5c }, { seat: 0x3d4a55, ledge: 'bst-oak', frame: 0xd9d9d4 }, { seat: 0x7a5a6a, ledge: 'bst-birch', frame: 0xf1e9e2 }]);
    finishFloor(R, dark ? { tex: 'concrete', color: 0xb9b6ae } : pick(R, ['bst-plank', { tex: 'bst-upper-tile', color: 0xf1ede6 }, 'bst-vinyl-cream']));
    lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 1.5 });
    if (dark) wallFace(R, 'L', 0x2b2d30); else wallBand(R, pick(R, [0xe9d7dc, 0xdfe6e0, 0xe9e2d0]), 2.4, 0.1);
    const end = R.depth - 0.5;
    // Cutting stations along the left wall, reception and waiting on the right, basins at the back.
    const wide = R.w > 5.5, c = reception(R, { front: dark ? 0x1f2124 : 'bst-birch', len: 1.3, z0: 1.7, sign: R.name, signFg: dark ? '#f2d6c9' : '#5a4a44', signBack: dark ? 0x1f2124 : 0xf4f2ea });
    let k = 0;
    for (let z = wide ? 1.3 : c.z1 + 0.75; z + 0.6 < end; z += 1.35, k++) {
      salonStation(R.sub(0.62, z, 'x+'), tone);
      if (k === 1) { R.person(1.12, z, 'x-', { sit: true }); R.person(1.75, z + 0.45, 'x-', { shirt: BLACK }); }
      if (k % 2 === 0) { const t = R.sub(1.0, z + 0.68); t.box(0, 0, 0, 0.36, 0.03, 0.3, BLACK); t.box(0, 0.03, 0, 0.3, 0.75, 0.26, 0xdfe1e0); t.box(0, 0.78, 0, 0.34, 0.02, 0.3, BLACK); t.cyl(0.08, 0.8, 0, 0.03, 0.14, 0xe9d7dc, 6); }
    }
    R.sign(R.barber ? ['커트  15,000', '염색  30,000', '면도  10,000'] : ['커트  20,000', '펌  70,000 ~', '염색  60,000 ~'], R.w - 0.08, 1.45, c.z1 + 0.5, 0.6, 0.5, 'x-', { bg: dark ? '#2b2d30' : '#f6f1e9', fg: dark ? '#f2d6c9' : '#5a4a44' });
    if (wide) {
      for (let z = c.z1 + 1.5; z + 0.6 < end - 1.4; z += 1.35) salonStation(R.sub(R.w - 0.62, z, 'x-'), tone);
      Fx.sofa(R.sub(R.w / 2 + 0.2, end - 0.25, 'z-'), 1.7, tone.seat); Fx.table(R.sub(R.w / 2 + 0.2, end - 1.2), 0.9, 0.45, { h: 0.4, top: tone.ledge });
      for (let i = 0; i < 2; i++) shampooUnit(R.sub(R.w - 0.45 - i * 0.85, end - 0.55, 'z-'), tone.seat);
      Fx.plant(R.sub(R.w / 2 - 1.2, end - 0.2), 1.5, 0x3d4245);
    } else {
      shampooUnit(R.sub(R.w - 0.42, end - 0.6, 'z-'), tone.seat);
      if (end - c.z1 > 3.6) { Fx.chair(R.sub(R.w - 0.36, c.z1 + 1.3, 'x-'), { kind: 'waiting', color: tone.seat }); Fx.chair(R.sub(R.w - 0.36, c.z1 + 1.9, 'x-'), { kind: 'waiting', color: tone.seat }); }
    }
    Fx.shelving(R.sub(R.w - 0.2, 0.75, 'x-'), 0.9, { h: 1.7, d: 0.26, rows: 5, body: dark ? 0x2b2d30 : 0xf1efe6 });
    if (R.barber) { R.cyl(0.25, 1.2, -0.2, 0.06, 0.6, 0xf2f2ee, 10); for (let i = 0; i < 4; i++) R.cyl(0.25, 1.24 + i * 0.14, -0.2, 0.063, 0.06, i % 2 ? 0xc4302a : 0x2f5f9f, 10); }
    blinds(R, dark ? 0x3a3d40 : 0xf1ede6);
  },
  nail(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf6efe9 }); lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 1.4 }); wallBand(R, 0xf1d9dd, 2.4, 0.1);
    const end = R.depth - 0.4, polish = [0xd9486a, 0xe9a9b4, 0xb23a52, 0xf2c9b9, 0x7a2f4a, 0xf4f1e8, 0x9a6ac9, 0x2d3133, 0xe98a5a, 0xc9d6e6];
    const c = reception(R, { front: 0xf1d9dd, len: 1.2, sign: R.named ? R.name : '네일', signFg: '#7a2f4a' }), t0 = R.w < 4.6 ? c.z1 + 0.9 : 1.9;
    for (let z = t0; z + 0.8 < end - 1.2; z += 1.5) {
      const T = R.sub(0.75, z, 'x+'); Fx.table(T, 0.5, 1.0, { top: WHITE, h: 0.74 }); T.box(0, 0.74, 0.3, 0.1, 0.3, 0.1, 0xd9d9d4); T.box(-0.05, 1.02, 0.18, 0.2, 0.03, 0.3, 0xd9d9d4); T.box(0, 0.74, -0.1, 0.24, 0.05, 0.2, 0xe9d7dc);
      Fx.chair(R.sub(0.3, z, 'x+'), { kind: 'dining', color: 0xb98a94 }); Fx.chair(R.sub(1.3, z, 'x-'), { kind: 'dining', color: 0xe9d7dc });
    }
    if (t0 + 0.8 < end - 1.2) { R.person(0.3, t0, 'x+', { sit: true }); R.person(1.3, t0, 'x-', { sit: true }); }
    // Polish wall and a pedicure bench under the window.
    const pz = Math.min(end - 1.4, c.z1 + 1.3);
    R.box(R.w - 0.085, 1.0, pz, 0.03, 1.2, 1.6, WHITE);
    for (let r = 0; r < 6; r++) { R.box(R.w - 0.12, 1.05 + r * 0.19, pz, 0.06, 0.015, 1.5, 0xd9d9d4); for (let i = 0; i < 16; i++) R.cyl(R.w - 0.13, 1.065 + r * 0.19, pz - 0.7 + i * 0.09, 0.022, 0.08, polish[(i + r * 3) % polish.length], 6); }
    Fx.sofa(R.sub(R.w / 2 + (R.w > 5 ? 1.2 : 0.5), end - 0.25, 'z-'), Math.min(1.8, R.w - 1.6), 0xe9d7dc, { base: 0xb98a94 });
    blinds(R, 0xf6efe9);
  },
  skin(R) {
    finishFloor(R, 'bst-plank'); lightGrid(R, { tone: EMIT.amber, kind: 'down', step: 1.6 }); wallBand(R, pick(R, [0xe9e2d0, 0xdfe6e0, 0xefe6e2]), 2.4, 0.1);
    const end = R.depth - 0.3, c = reception(R, { front: 'bst-oak', len: 1.6, sign: R.named ? R.name : '피부관리', signFg: '#6a5a3a' });
    // Curtained treatment bays along the left wall, steamer trolleys, a product wall.
    let k = 0;
    for (let z = 1.9; z + 2.0 < end; z += 2.25, k++) {
      bed(R.sub(0.55, z + 1.0), 0xf1ede2, { towel: pick(R, [0xd9c9b0, 0xcfe0dc, 0xe9d7dc]) }); curtain(R.sub(1.15, z + 1.0, 'x+'), 2.0, 0xe9e2d0);
      R.wall(0.07, z + 2.12, 1.15, z + 2.12, 0, 2.0, { mat: 0xefebe2, thick: 0.05, solid: false });
      const t = R.sub(0.95, z + 0.2); t.box(0, 0, 0, 0.4, 0.75, 0.3, WHITE); t.box(0, 0.75, 0, 0.12, 0.3, 0.12, 0xd9d9d4); t.box(0.06, 1.05, 0, 0.2, 0.05, 0.08, 0xd9d9d4);
      if (k === 0) R.person(0.55, z + 0.95, 'z-', { sit: true, shirt: 0xf1ede2 });
    }
    Fx.shelving(R.sub(R.w - 0.2, c.z1 + 0.9, 'x-'), 1.3, { h: 1.9, d: 0.26, rows: 6, body: 'bst-oak', tint: 0xf1ede2 });
    if (R.w > 5) { Fx.sofa(R.sub(R.w - 0.5, Math.min(end - 1.2, c.z1 + 2.9), 'x-'), 1.6, 0xc9b9a4); Fx.table(R.sub(R.w - 1.35, Math.min(end - 1.2, c.z1 + 2.9)), 0.45, 0.8, { h: 0.42, top: 'bst-oak' }); Fx.plant(R.sub(R.w - 0.4, end - 0.3), 1.4, 0xd9d4c4); }
    blinds(R, 0xe9e2d0);
  },
  brow(R) {
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf4efea }); lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 1.4 }); wallFace(R, 'L', 0xf3ecea);
    const end = R.depth - 0.4;
    for (let z = 2.0; z + 2.0 < end; z += 2.4) { bed(R.sub(0.6, z + 1.0), 0x2d2f33, { towel: 0xf4f1e8 }); Fx.chair(R.sub(0.6, z + 2.15, 'z+'), { kind: 'stool', color: 0x2d2f33 }); const l = R.sub(1.15, z + 1.7); l.cyl(0, 0, 0, 0.14, 0.03, BLACK, 10); l.cyl(0, 0.03, 0, 0.015, 1.3, STEEL, 6); l.cyl(0, 1.3, 0, 0.16, 0.03, EMIT.day, 12); }
    reception(R, { front: 0x2d2f33, len: 1.2, sign: R.named ? R.name : ['속눈썹', '왁싱'], signFg: '#3a2f33' });
    Fx.mirror(R.sub(R.w - 0.08, Math.min(end - 0.8, 4.3), 'x-'), 0.9, 1.7, 0.25, 0xb39a5c); Fx.chair(R.sub(R.w - 0.6, Math.min(end - 0.8, 4.3), 'x+'), { kind: 'dining', color: 0xe9d7dc });
    blinds(R, 0xf4efea);
  },
  dental(R) { clinic(R, 'dental'); }, medical(R) { clinic(R, 'medical'); }, oriental(R) { clinic(R, 'oriental'); },
  psych(R) { clinic(R, 'psych'); }, eye(R) { clinic(R, 'eye'); }, aesthetic(R) { clinic(R, 'aesthetic'); },
  academy(R) {
    // Front office by the door, one or two classrooms beyond a glazed cross wall.
    finishFloor(R, pick(R, ['bst-vinyl-green', 'bst-vinyl-cream', 'bst-plank'])); lightGrid(R, { tone: EMIT.cool, step: 2.2 }); wallBand(R, pick(R, [0xdfe6ee, 0xe6ead9, 0xf1e6c9]), 0.95);
    const end = R.depth - 0.25, zc = 2.9, col = pick(R, [0xdc9a43, 0x4a7fa8, 0x5a9a6a, 0xc9584a]);
    reception(R, { front: pick(R, [0x263d8c, 'bst-birch', 0x2f6b4f]), len: 1.0, z0: 1.75, sign: R.named ? R.name : R.name.replace(' 교습소', ''), signFg: '#263d8c' });
    Fx.locker(R.sub(0.3, 2.2, 'x+'), 3, 1.6, 0xb9c6d6); Fx.waterDispenser(R.sub(0.3, 1.15, 'x+'));
    const two = R.w > 8, rooms = two ? [[0.1, R.w / 2 - 0.05, 'L'], [R.w / 2 + 0.05, R.w - 0.1, 'R']] : [[0.1, R.w - 0.1, 'L']];
    if (two) { crossWall(R, zc, { glazed: true, gaps: [R.w / 2 - 1.5, R.w / 2 + 1.5], gap: 1.0, labels: ['강의실 1', '강의실 2'] }); R.wall(R.w / 2, zc, R.w / 2, end + 0.2, 0, R.ch, { mat: 0xf4f2ea, thick: 0.1 }); }
    else crossWall(R, zc, { glazed: true, label: '강의실' });
    rooms.forEach(([x0, x1, side], ri) => {
      // Board on the party wall, desks in rows facing it.
      const bx = side === 'L' ? x0 + 0.02 : x1 - 0.02, bdir = side === 'L' ? 'x+' : 'x-', face = bdir, len = end - zc - 0.5;
      Fx.whiteboard(R.sub(bx, zc + 0.3 + len / 2, bdir), Math.min(3.0, len - 0.4), 0.9, (R.seed + ri) % 2 === 0);
      const cols = Math.max(1, Math.min(4, Math.floor((x1 - x0 - 2.0) / 0.95))), rows = Math.max(1, Math.floor(len / 0.8));
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const x = side === 'L' ? x0 + 1.9 + c * 0.95 : x1 - 1.9 - c * 0.95, z = zc + 0.75 + r * (len - 0.5) / Math.max(1, rows - 0.4);
        if (two ? Math.abs(x - (R.w / 2 + (side === 'L' ? -1.5 : 1.5))) < 0.7 && z < zc + 1.3 : Math.abs(x - R.w / 2) < 0.75 && z < zc + 1.4) continue;
        studentDesk(R.sub(x, z, face), 0xd9ad6b, col, (c * 3 + r * 5 + R.seed) % 4 === 0);
      }
      R.person(side === 'L' ? x0 + 0.8 : x1 - 0.8, zc + 0.6 + len * 0.35, bdir, { outfit: 'shirt' });
    });
    Fx.wallClock(R.sub(0.075, 1.6, 'x+'), 2.2);
    blinds(R, 0xe6e2d6, true);
  },
  study(R) {
    // 독서실: lockers and a water point by the door, carrels in rows under their own lamps.
    finishFloor(R, 'bst-carpet'); lightGrid(R, { tone: EMIT.warm, kind: 'down', step: 2.6 }); wallBand(R, 0x8a6a45, 1.0);
    const end = R.depth - 0.4;
    Fx.locker(R.sub(R.w - 0.3, 1.2, 'x-'), 4, 1.8, 0x8fa59a); Fx.waterDispenser(R.sub(0.3, 0.9, 'x+')); Fx.table(R.sub(0.6, 2.0, 'x+'), 0.5, 0.9, { h: 0.74, top: 'bst-birch' });
    R.sign(['정숙', '휴대전화는 진동으로'], R.w / 2 + 1.3, 1.7, 0.066, 0.9, 0.36, 'z+', { bg: '#2f3a45', fg: '#f2d68a' });
    let k = 0;
    for (let x = 0.62; x < R.w - 0.5; x += 1.02) {
      if (Math.abs(x - R.w / 2) < 0.95) continue;
      for (let z = 3.0; z + 0.9 < end; z += 1.55, k++) carrel(R.sub(x, z + 0.4, 'z-'), k % 5 === 1);
    }
    R.sign(R.name, R.w - 0.08, 2.3, 2.6, 1.4, 0.3, 'x-', { bg: '#2f3a45', fg: '#f2d68a' }); blinds(R, 0x4a4f55);
  },
  piano(R) {
    finishFloor(R, 'bst-plank'); lightGrid(R, { tone: EMIT.day }); wallBand(R, 0xf1e9d6, 0.95);
    const end = R.depth - 0.3, upright = (T, seated) => { T.solid(0, 0, 0.12, 1.5, 1.25, 0.6, 0x1c1c1e); T.box(0, 0.68, -0.26, 1.42, 0.06, 0.24, 0x1c1c1e); T.box(0, 0.74, -0.26, 1.3, 0.012, 0.16, 0xf4f4ee); T.box(0, 0.95, -0.2, 0.6, 0.3, 0.02, 0xf2efe2);
      Fx.bench(T.sub(0, -0.75), 0.9, 0x1c1c1e); if (seated) T.person(0, -0.75, 'z+', { sit: true }); };
    // Practice booths along the left wall, each with an upright; theory table by the window.
    let k = 0;
    for (let z = 1.8; z + 1.9 < end; z += 2.0, k++) {
      upright(R.sub(0.45, z + 0.95, 'x+'), k === 0);
      R.wall(0.07, z + 1.95, 2.2, z + 1.95, 0, 2.1, { mat: 0xe9e2d0, thick: 0.08 }); R.sign(`연습실 ${k + 1}`, 2.2, 2.0, z + 0.95, 0.5, 0.14, 'x+', { bg: '#f2f2ee', fg: '#22262a', twoSided: true });
    }
    reception(R, { front: 'bst-cherry', len: 1.2, sign: R.name.replace(' 교습소', ''), signFg: '#22262a' });
    Fx.table(R.sub(R.w - 1.2, end - 1.2), 1.4, 0.8, { top: 'bst-birch' }); for (const dz of [-0.65, 0.65]) Fx.chair(R.sub(R.w - 1.2, end - 1.2 + dz, dz < 0 ? 'z+' : 'z-'), { kind: 'dining', color: 0xc9584a });
    for (let i = 0; i < 3; i++) Fx.poster(R.sub(R.w - 0.07, 3.6 + i * 0.6, 'x-'), (R.seed + i) % 6, 0.36, 1.35);
    blinds(R, 0xf1e9d6);
  },
  art(R) {
    finishFloor(R, { tex: 'concrete', color: 0xd4d1c6 }); lightGrid(R, { tone: EMIT.day, kind: 'tube' });
    const end = R.depth - 0.4, hues = [0xd9482f, 0x2f78b7, 0xf0c33c, 0x3f8f5a, 0x7b4fa3, 0xe98a2b];
    // Easels around a still-life table, pupils' work pinned in a grid, a sink.
    const tz = Math.min(end - 2.0, 4.2); Fx.table(R.sub(R.w / 2 > 2.6 ? 1.9 : 1.2, tz), 0.8, 0.8, { top: 0xf2efe2, h: 0.8 });
    R.cyl(R.w / 2 > 2.6 ? 1.9 : 1.2, 0.8, tz, 0.12, 0.3, 0xb98a5a, 10); R.box((R.w / 2 > 2.6 ? 1.9 : 1.2) + 0.2, 0.8, tz + 0.1, 0.14, 0.12, 0.14, 0xd9482f);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6, ex = (R.w / 2 > 2.6 ? 1.9 : 1.2) + Math.cos(a) * 1.25, ez = tz + Math.sin(a) * 1.25; if (ex < 0.5 || ez > end - 0.2 || Math.abs(ex - R.w / 2) < 0.6 && ez < 1.7) continue;
      const T = R.sub(ex, ez); for (const dx of [-0.22, 0.22]) T.box(dx, 0, 0, 0.03, 1.6, 0.03, 0xb98a5a); T.box(0, 0.75, 0, 0.5, 0.03, 0.08, 0xb98a5a); T.box(0, 0.8, -0.02, 0.5, 0.62, 0.02, 0xf4f1e8); T.box(0, 0.95, -0.032, 0.3, 0.3, 0.004, hues[i]); Fx.chair(T.sub(0, -0.6, 'z+'), { kind: 'stool', color: 0x8a6a45 }); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < Math.floor((end - 2.2) / 0.5); i++) R.box(0.08, 1.0 + r * 0.45, 2.0 + i * 0.5, 0.008, 0.36, 0.42, hues[(i + r * 2) % hues.length]);
    reception(R, { front: 0xe2662c, len: 1.2, sign: R.name.replace(' 교습소', ''), signFg: '#e2662c' });
    R.solid(R.w - 0.4, 0, end - 0.5, 0.6, 0.85, 0.9, STEEL); R.box(R.w - 0.4, 0.85, end - 0.5, 0.5, 0.02, 0.7, 0x8a8f90);
    Fx.shelving(R.sub(R.w - 0.25, Math.min(end - 1.8, 4.4), 'x-'), 1.2, { h: 1.8, d: 0.34, rows: 5 }); blinds(R);
  },
  office(R) {
    // Paired desks, a filing wall, a meeting table by the window; the trade is on the door.
    const v = R.seed % 3;
    finishFloor(R, v === 0 ? 'bst-carpet' : v === 1 ? 'bst-vinyl-grey' : 'bst-vinyl-buff'); lightGrid(R, { tone: EMIT.cool, step: 2.2 });
    if (v === 2) wallBand(R, 'bst-oak', 0.9);
    const end = R.depth - 0.3, top = [0xd9d3c4, 'bst-birch', 0xe9e7e0][v];
    let k = 0;
    for (let z = 2.2; z + 1.5 < end - (R.w > 5 ? 0 : 1.8); z += 1.7, k++) {
      Fx.desk(R.sub(0.45, z + 0.7, 'x+'), 1.4, { top }); Fx.chair(R.sub(1.15, z + 0.7, 'x-'), { color: [0x3d4a55, 0x4e5a5a, 0x2f3437][v] });
      if (k % 2 === 0) R.person(1.15, z + 0.7, 'x-', { sit: true, outfit: k ? 'shirt' : 'cardigan' });
    }
    Fx.fileCabinet(R.sub(R.w - 0.28, 2.3, 'x-'), 0.9, 1.8); Fx.fileCabinet(R.sub(R.w - 0.28, 3.25, 'x-'), 0.9, 1.1, 0xa9b0af);
    R.box(R.w - 0.3, 1.1, 3.25, 0.34, 0.26, 0.4, 0xe2e2dc);
    if (R.w > 5) {
      Fx.table(R.sub(R.w - 1.7, Math.min(end - 1.4, 5.4)), 1.0, 1.8, { top: 'bst-walnut' });
      for (const dz of [-0.5, 0.5]) for (const dx of [-0.8, 0.8]) Fx.chair(R.sub(R.w - 1.7 + dx, Math.min(end - 1.4, 5.4) + dz, dx < 0 ? 'x+' : 'x-'), { color: 0x4e5a5a });
      Fx.whiteboard(R.sub(R.w - 0.07, Math.min(end - 1.4, 5.4), 'x-'), 1.8, 0.95);
    } else { Fx.desk(R.sub(R.w / 2 + 0.1, end - 0.5, 'z-'), 1.5, { top: 'bst-walnut' }); Fx.chair(R.sub(R.w / 2 + 0.1, end - 1.15, 'z+'), { color: 0x2f3437 }); }
    const c = R.sub(R.w - 0.4, 1.35, 'x-'); c.solid(0, 0, 0, 0.6, 1.0, 0.6, 0xe2e2dc); c.box(0, 1.0, 0, 0.62, 0.1, 0.56, 0xc9c9c4);
    Fx.plant(R.sub(0.35, 1.0), 1.3, 0x4a4f4c); Fx.wallClock(R.sub(0.075, 1.6, 'x+'), 2.1);
    R.sign(R.name, 0.08, 2.35, 3.0, Math.min(2.0, 0.6 + R.name.length * 0.26), 0.28, 'x+', { bg: '#e5e3d8', fg: '#323e50' });
    blinds(R, 0xd9d6cc, true);
  },
  service(R) {
    // LG전자 서비스센터: number ticket, rows of seats, engineers' desks along the windows.
    finishFloor(R, { tex: 'bst-upper-tile', color: 0xf2f1ec }); lightGrid(R, { tone: EMIT.cool, step: 2.3 });
    const end = R.depth - 0.3, n = Math.max(3, Math.floor((R.w - 1.2) / 2.1));
    for (let i = 0; i < n; i++) {
      const x = 0.6 + (i + 0.5) * (R.w - 1.2) / n;
      Fx.counter(R.sub(x, end - 1.45, 'z-'), (R.w - 1.2) / n - 0.12, { front: 0xf4f1ea, top: 0xe2ddd2, raised: false, h: 0.76, d: 0.7 });
      Fx.monitor(R.sub(x + 0.35, end - 1.4, 'z+'), 0, 0.76, 0, 0.46); R.box(x - 0.3, 0.76, end - 1.5, 0.3, 0.02, 0.2, 0x2d3133);
      Fx.chair(R.sub(x, end - 0.7, 'z-'), { color: 0x691937 }); Fx.chair(R.sub(x, end - 2.25, 'z+'), { kind: 'dining', color: 0x8a8f90 });
      if (i % 2 === 0) R.person(x, end - 0.7, 'z-', { sit: true, shirt: 0xf2f2ee });
      R.box(x, 2.05, end - 1.45, 0.5, 0.3, 0.04, 0x691937); R.sign(String(i + 1), x, 2.2, end - 1.475, 0.4, 0.24, 'z-', { bg: null, fg: '#ffffff' });
      if (i) R.box(x - (R.w - 1.2) / n / 2, 0.76, end - 1.45, 0.03, 0.5, 0.7, { tex: 'glass', color: 0xdfe9ea });
    }
    R.person(0.6 + 0.5 * (R.w - 1.2) / n, end - 2.25, 'z+', { sit: true });
    for (let x = 1.0; x + 1.7 < R.w - 0.6; x += 2.3) { if (Math.abs(x + 0.85 - R.w / 2) < 1.7) continue; for (const z of [2.3, 3.4]) if (z < end - 3.2) Fx.seatRow(R.sub(x + 0.85, z, 'z-'), 3, 0x8a3a52); }
    R.person(1.85, 2.28, 'z+', { sit: true });
    const tk = R.sub(R.w / 2 + 1.2, 1.2, 'z-'); tk.solid(0, 0, 0, 0.45, 1.25, 0.4, 0xe2e4e3); tk.panel('bst-screen', 0, 0.85, -0.205, 0.34, 0.26, 'z-'); tk.sign('접수 번호표', 0, 1.34, -0.2, 0.42, 0.12, 'z-', { bg: '#691937', fg: '#ffffff' });
    Fx.wallScreen(R.sub(0.08, 2.9, 'x+'), 1.3, 1.5); Fx.waterDispenser(R.sub(R.w - 0.3, 1.2, 'x-')); wallShelvesLite(R);
    R.sign('LG전자 서비스센터', R.w - 0.08, 2.35, 3.2, 2.6, 0.38, 'x-', { bg: '#691937', fg: '#fff5ed' }); R.sign(['휴대폰 · 노트북 · 소형가전', '방문 수리 접수'], R.w - 0.08, 1.75, 3.2, 1.9, 0.4, 'x-', { bg: '#f4f1ea', fg: '#691937' });
    blinds(R, 0xe6e2d6, true);
  },
  billiards(R) {
    finishFloor(R, 'bst-carpet'); wallBand(R, 'bst-walnut', 1.0);
    const end = R.depth - 0.5, tableAt = (x, z) => { const T = R.sub(x, z); T.solid(0, 0.1, 0, 1.56, 0.7, 2.84, 'bst-walnut'); T.box(0, 0.8, 0, 1.6, 0.06, 2.88, 0x5a3a26); T.box(0, 0.845, 0, 1.36, 0.02, 2.64, 0x2f7a52);
      for (const [dx, dz, col] of [[0.2, 0.5, 0xf4f1e8], [-0.3, -0.4, 0xc4302a], [0.1, -0.9, 0xf2c94c], [-0.2, 0.9, 0xc4302a]]) T.cyl(dx, 0.865, dz, 0.031, 0.06, col, 8);
      for (const dz of [-0.7, 0.7]) Fx.pendant(T, 0, R.ch, dz, 0.75, 0x1f5a3f, EMIT.warm, 0.3); };
    for (const x of [R.w / 4 - 0.1, R.w * 3 / 4 + 0.1]) tableAt(x, Math.min(end - 1.9, 4.6));
    // Cue rack, scoreboards, bench and the counter with drinks.
    R.box(0.09, 1.0, 1.4, 0.04, 1.2, 1.0, 'bst-walnut'); for (let i = 0; i < 7; i++) R.box(0.13, 0.5, 1.0 + i * 0.13, 0.025, 1.45, 0.025, 0xc9a56a);
    Fx.counter(R.sub(R.w - 0.9, 1.5, 'x-'), 1.6, { front: 'bst-walnut', top: 0x2d3133 }); Fx.cooler(R.sub(R.w - 0.42, 2.9, 'x-'), 1, { header: 0x1f5a3f }); R.person(R.w - 0.36, 1.5, 'x-');
    R.person(R.w / 4 + 0.95, Math.min(end - 1.9, 4.6) + 0.4, 'x-');
    R.sign(['당구장', '4구 · 3구 · 포켓볼'], R.w - 0.08, 2.3, 1.5, 1.4, 0.4, 'x-', { bg: '#1f5a3f', fg: '#ffe9a8' }); blinds(R, 0x3a3f42);
  },
  baduk(R) {
    finishFloor(R, 'bst-vinyl-buff'); lightGrid(R, { tone: EMIT.day, kind: 'tube' }); wallBand(R, 'bst-oak', 0.95);
    const end = R.depth - 0.4;
    let k = 0;
    for (let x = 0.9; x < R.w - 0.7; x += 1.7) {
      if (Math.abs(x - R.w / 2) < 1.0) continue;
      for (let z = 2.2; z + 1.0 < end; z += 1.75, k++) {
        const T = R.sub(x, z + 0.5); Fx.table(T, 0.8, 0.7, { top: 'bst-oak', h: 0.7 }); T.box(0, 0.7, 0, 0.46, 0.04, 0.46, 0xd9b36a);
        for (let i = 0; i < 9; i++) T.cyl(-0.18 + (i * 7 % 9) * 0.045, 0.74, -0.18 + (i * 4 % 9) * 0.045, 0.011, 0.006, i % 2 ? 0x1c1c1e : 0xf4f1e8, 6);
        for (const dx of [-0.32, 0.32]) T.cyl(dx, 0.7, 0.26, 0.06, 0.05, 0x5a3a26, 8);
        Fx.chair(T.sub(0, -0.62, 'z+'), { kind: 'dining', color: 0x6a4a3a }); Fx.chair(T.sub(0, 0.62, 'z-'), { kind: 'dining', color: 0x6a4a3a });
        if (k % 3 === 0) { T.person(0, -0.62, 'z+', { sit: true }); T.person(0, 0.62, 'z-', { sit: true }); }
      }
    }
    const t = R.sub(R.w - 0.35, 1.2, 'x-'); t.solid(0, 0, 0, 0.9, 0.85, 0.5, 'bst-oak'); t.cyl(-0.2, 0.85, 0, 0.1, 0.24, STEEL, 10); for (let i = 0; i < 4; i++) t.cyl(0.1 + (i % 2) * 0.14, 0.85, -0.1 + Math.floor(i / 2) * 0.16, 0.04, 0.07, WHITE, 8);
    R.sign(['기원', '바둑 · 장기 · 급수 지도'], 0.08, 2.3, 1.5, 1.3, 0.4, 'x+', { bg: '#3a2f25', fg: '#f3e7c9' }); Fx.wallClock(R.sub(R.w - 0.075, 2.6, 'x-'), 2.1); blinds(R, 0xe9e2d0);
  },
};
// A short accessory wall for the service centre.
function wallShelvesLite(R) { Fx.shelving(R.sub(0.24, Math.min(R.depth - 2.6, 5.0), 'x+'), 1.6, { h: 1.8, d: 0.3, rows: 5, body: 0xf4f1ea }); }

// One clinic plan, six specialities: reception and waiting in front, treatment behind a cross wall.
function clinic(R, type) {
  const S = {
    dental: { floor: { tex: 'bst-upper-tile', color: 0xf2f4f3 }, band: 0xd9e6ee, front: 0x2f6f9f, fg: '#1f6fa8', seat: 0x6f9fc0, rooms: '진료실' },
    medical: { floor: 'bst-vinyl-green', band: 0xdde9df, front: 0x3f7c5a, fg: '#1f7a4a', seat: 0x7fa894, rooms: '진료실' },
    oriental: { floor: 'bst-plank', band: 'bst-oak', front: 'bst-walnut', fg: '#5a3a26', seat: 0x8a6a45, rooms: '침구실 · 추나실' },
    psych: { floor: 'bst-carpet', band: 0xe2e9e2, front: 'bst-birch', fg: '#3f6a5a', seat: 0x9ab0a4, rooms: '상담실' },
    eye: { floor: { tex: 'bst-upper-tile', color: 0xf1f1ee }, band: 0xe6e4da, front: 0x3e474b, fg: '#3e474b', seat: 0x6c7a80, rooms: '검사실 · 진료실' },
    aesthetic: { floor: { tex: 'bst-terrazzo', color: 0xf6f5f0 }, band: 0xf2f0ea, front: 0xf2f2ee, fg: '#333937', seat: 0xd9d4c8, rooms: '시술실' },
  }[type];
  finishFloor(R, S.floor); lightGrid(R, { tone: type === 'psych' || type === 'oriental' ? EMIT.warm : EMIT.day, kind: type === 'psych' || type === 'aesthetic' ? 'down' : 'troffer', step: type === 'psych' ? 1.7 : 2.3 });
  wallBand(R, S.band, type === 'oriental' ? 0.95 : 2.4, 0.1);
  const far = R.street ? R.depth - 1.5 : R.depth - 0.25, zc = Math.min(4.1, far - 2.6);
  const c = reception(R, { front: S.front, len: Math.min(2.2, zc - 1.9), sign: R.name, signFg: S.fg, staff: { shirt: type === 'oriental' ? 0xe9e2d0 : 0xf2f4f3 } });
  R.sign(['접수 · 수납', type === 'psych' ? '예약제 진료' : '진료 09:30 ~ 18:30'], R.w - 1.0 - 0.32, 0.6, c.z, 0.9, 0.3, 'x-', { bg: '#f1efe6', fg: S.fg });
  // Waiting side: seats along the left wall, magazines, a screen or a plant.
  if (type === 'psych' || type === 'aesthetic') { Fx.sofa(R.sub(0.5, 2.6, 'x+'), Math.min(1.9, zc - 1.6), S.seat); Fx.table(R.sub(1.3, 2.6), 0.5, 0.9, { h: 0.42, top: 'bst-birch' }); Fx.plant(R.sub(0.4, 1.15), 1.6, 0xd9d4c4); }
  else { for (let z = 1.2; z + 1.7 <= zc - 0.1; z += 1.75) Fx.seatRow(R.sub(0.36, z + 0.85, 'x+'), 3, S.seat); R.person(0.36, 1.2 + 0.85, 'x+', { sit: true }); Fx.wallScreen(R.sub(R.w - 0.08, Math.min(zc - 0.5, c.z1 + 0.7), 'x-'), 0.9, 1.6); }
  if (R.w > 6.5) { Fx.seatRow(R.sub(R.w / 2 - 1.9, zc - 0.4, 'z-'), 3, S.seat); Fx.waterDispenser(R.sub(R.w - 0.3, 1.05, 'x-')); Fx.poster(R.sub(0.07, zc - 0.7, 'x+'), 4, 0.4, 1.3); }
  crossWall(R, zc, { glazed: type !== 'psych', label: S.rooms, labelBg: S.fg });
  const z0 = zc + 0.4, len = far - z0, lx = R.w / 2 - 0.8;      // left treatment zone is x 0.1..lx
  if (type === 'dental') {
    // Units in a row, each with lamp arm, bracket tray and spittoon.
    for (let x = 0.9; x + 0.5 < R.w - 0.3; x += 2.0) {
      if (Math.abs(x - R.w / 2) < 1.1) continue;
      const T = R.sub(x, z0 + Math.min(1.6, len / 2), 'z-');
      T.solid(0, 0, 0.1, 0.5, 0.42, 0.9, 0xdfe6ea); T.box(0, 0.42, -0.25, 0.56, 0.1, 1.0, S.seat); T.box(0, 0.5, 0.62, 0.5, 0.1, 0.9, S.seat); T.box(0, 0.62, 1.1, 0.26, 0.08, 0.22, S.seat);
      T.box(0.42, 0, 0.3, 0.08, 1.75, 0.08, 0xdfe6ea); T.box(0.2, 1.72, 0.3, 0.5, 0.05, 0.06, 0xdfe6ea); T.cyl(0, 1.6, 0.3, 0.13, 0.06, EMIT.day, 10);
      T.box(-0.45, 0.85, 0.1, 0.36, 0.03, 0.26, 0xe9eef0); T.box(-0.45, 0.4, 0.4, 0.3, 0.45, 0.3, 0xdfe6ea); T.cyl(-0.45, 0.85, 0.4, 0.1, 0.05, WHITE, 10);
      Fx.chair(T.sub(0.75, 0.9, 'x-'), { kind: 'stool', color: 0x3d4a55 }); T.block(0, 0, 0.5, 0.6, 0.7, 1.9);
    }
    R.person(0.9 + 0.75, z0 + Math.min(1.6, len / 2) - 0.9, 'x-', { sit: true, shirt: 0xd9e6ee });
    const xr = R.sub(R.w - 0.07, z0 + 0.6, 'x-'); xr.panel(R.scheme.door, 0, 0, -0.008, 0.85, 2.0, 'z-'); xr.sign('X-RAY', 0, 2.15, -0.008, 0.5, 0.12, 'z-', { bg: '#f2c94c', fg: '#22262a' });
  } else if (type === 'oriental') {
    // Curtained couches with heat lamps, the herb drawer wall behind reception.
    for (let x = 0.5; x + 0.4 < R.w - 0.3; x += 1.15) {
      if (Math.abs(x - R.w / 2) < 0.95) continue;
      bed(R.sub(x, z0 + 1.2), 0xe9e2d0, { towel: 0xd9c9b0 }); curtain(R.sub(x, z0 + 0.12), 0.9, 0xd9d4c4);
      const l = R.sub(x + 0.42, z0 + 1.8); l.cyl(0, 0, 0, 0.12, 0.03, STEEL_DARK, 8); l.cyl(0, 0.03, 0, 0.015, 1.2, STEEL, 6); l.cyl(-0.12, 1.2, 0, 0.09, 0.07, 0xc4502a, 8);
    }
    const h = R.sub(R.w - 0.2, c.z1 + 0.9 < zc - 0.6 ? c.z1 + 0.75 : 1.2, 'x-'); h.solid(0, 0, 0, 1.1, 1.9, 0.3, 'bst-walnut');
    for (let r = 0; r < 9; r++) for (let i = 0; i < 6; i++) { h.box(-0.45 + i * 0.18, 0.12 + r * 0.19, -0.155, 0.16, 0.17, 0.01, 0x8a5a3a); h.cyl(-0.45 + i * 0.18, 0.2 + r * 0.19, -0.165, 0.012, 0.012, 0xc9a52a, 5); }
  } else if (type === 'psych') {
    // Two armchairs, a low table and books: the consulting room is a quiet sitting room.
    for (const [x, turn] of [[Math.max(1.0, lx - 1.4), 'x+'], [Math.max(1.0, lx - 1.4) + 1.9, 'x-']]) if (x < R.w - 0.6) Fx.sofa(R.sub(x, z0 + 1.3, turn), 0.9, 0x7f9488);
    Fx.roundTable(R.sub(Math.max(1.0, lx - 1.4) + 0.95, z0 + 1.3), 0.3, { h: 0.5, top: 'bst-birch' }); R.box(Math.max(1.0, lx - 1.4) + 0.95, 0.5, z0 + 1.3, 0.2, 0.1, 0.12, WHITE);
    Fx.desk(R.sub(R.w - 0.5, z0 + 1.3, 'x-'), 1.4, { top: 'bst-birch' }); Fx.chair(R.sub(R.w - 1.15, z0 + 1.3, 'x+'), { color: 0x4b5a55 });
    Fx.shelving(R.sub(0.22, z0 + 1.3, 'x+'), Math.min(2.0, len - 0.4), { goods: 'bst-books', body: 'bst-birch', d: 0.3, h: 1.9 }); Fx.plant(R.sub(R.w - 0.4, far - 0.35), 1.5, 0xd9d4c4);
  } else {
    // Consulting desk, examination couch behind a curtain, and the speciality's instruments.
    Fx.desk(R.sub(0.5, z0 + 0.9, 'x+'), 1.5, { top: 0xe9e7e0 }); Fx.chair(R.sub(1.2, z0 + 0.9, 'x-'), { color: 0x3d4a55 }); Fx.chair(R.sub(1.25, z0 + 1.9, 'z+'), { kind: 'stool', color: 0x3d4a55 });
    R.person(1.2, z0 + 0.9, 'x-', { sit: true, shirt: 0xf2f4f3 });
    if (len > 3.2) { bed(R.sub(0.5, far - 1.1), type === 'aesthetic' ? 0xf1ede2 : 0xcfe0dc, type === 'aesthetic' ? { towel: 0xe9d7dc } : {}); curtain(R.sub(0.5, far - 2.15), 0.9, 0xcfe0dc); }
    if (type === 'eye') for (let i = 0; i < Math.min(3, Math.floor((R.w / 2 - 1.2) / 1.1)); i++) { const T = R.sub(R.w - 0.75 - i * 1.15, z0 + 1.3, 'z-'); Fx.table(T, 0.7, 0.5, { top: WHITE, h: 0.76, pedestal: true }); T.box(0, 0.76, 0, 0.3, 0.34, 0.3, 0xe2e4e3); T.box(0, 1.0, -0.16, 0.16, 0.1, 0.04, BLACK); Fx.chair(T.sub(0, -0.55, 'z+'), { kind: 'stool', color: 0x3d4a55 }); Fx.chair(T.sub(0, 0.55, 'z-'), { kind: 'stool', color: 0x6c7a80 }); }
    else if (type === 'aesthetic') { for (let i = 0; i < 2; i++) { const x = R.w - 0.6 - i * 2.1; if (x < R.w / 2 + 1.2) break; bed(R.sub(x, z0 + 1.2), 0xf1ede2, { towel: 0xe9d7dc }); const m = R.sub(x - 0.75, z0 + 1.6); m.solid(0, 0, 0, 0.45, 1.0, 0.45, 0xf2f2ee); m.box(0, 1.0, 0, 0.3, 0.3, 0.06, 0x30353a); m.box(0.1, 1.0, -0.1, 0.03, 0.5, 0.03, STEEL); } Fx.shelving(R.sub(R.w - 0.2, Math.min(far - 0.9, z0 + 3.2), 'x-'), 1.2, { h: 1.9, d: 0.26, rows: 6, body: 0xf2f2ee, tint: 0xf1ede2 }); }
    else { const s = R.sub(R.w - 0.45, z0 + 0.5, 'x-'); s.solid(0, 0, 0, 0.5, 0.08, 0.4, 0x8a8f90); s.box(0, 0.08, 0.16, 0.05, 1.3, 0.05, STEEL); s.box(0, 1.3, 0.1, 0.3, 0.2, 0.08, WHITE); Fx.fileCabinet(R.sub(R.w - 0.28, z0 + 1.6, 'x-'), 0.9, 1.6, 0xdfe6e4); if (R.w > 6.5) { bed(R.sub(R.w - 0.6, far - 1.1), 0xcfe0dc); curtain(R.sub(R.w - 1.1, far - 1.1, 'x+'), 2.0, 0xcfe0dc); R.sign('주사실', R.w - 0.08, 2.2, far - 1.1, 0.5, 0.14, 'x-', { bg: '#5b7b76', fg: '#ffffff' }); } }
  }
  if (!R.street) blinds(R, type === 'psych' ? 0xd9d4c4 : 0xe9eeec, type !== 'oriental');
}
export { SERVICES };
