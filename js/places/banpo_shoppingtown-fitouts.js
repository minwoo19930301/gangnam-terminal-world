// 반포쇼핑타운: one room at a time. `frontSpec` decides the wall a room shows
// the corridor (needed at once, for the door opening); `fitRoom` builds the
// joinery, signs and furniture later, when the room comes into view.
//
// Room coordinates: x from the left jamb as seen from the corridor, z into the
// room from the corridor wall, h above the floor. The door is always at the
// middle of the corridor wall, and every fit-out keeps the strip behind it
// clear (x within 0.8 m of the middle for the first 1.6 m). Street shops also
// keep 1.4 m clear along their shop window, where the street door is.
import { EMIT, STEEL, STEEL_DARK, ALU, ALU_DARK } from './banpo_shoppingtown-materials.js';
import { signColours } from './banpo_shoppingtown-facade.js';
import * as Fx from './banpo_shoppingtown-furniture.js';
import { SHOPS } from './banpo_shoppingtown-shops.js';
import { SERVICES } from './banpo_shoppingtown-services.js';
import { tracedRestaurant, tracedAcademy, tracedContext } from './banpo_shoppingtown-traced.js';

const GLASS_FRONT = new Set(['convenience', 'salon', 'nail', 'skin', 'brow', 'pharmacy', 'bank', 'appliance', 'telecom', 'fastfood', 'aesthetic', 'optical', 'jewelry', 'flower',
  'stationery', 'bookshop', 'service', 'dental', 'medical', 'oriental', 'psych', 'eye', 'tailor', 'print', 'laundry', 'banchan', 'ricecake', 'butcher', 'fruit', 'bedding', 'estate', 'snack']);
const HALF_FRONT = new Set(['academy', 'piano', 'art']);
const OPEN_FRONT = new Set(['key', 'hardware']);

export function frontSpec(room) {
  const { w, kind, name, f } = room, dx = w / 2;
  if (f === 0 && (kind === 'dining' || kind === 'karaoke')) {
    // Photo fronts: brick at 하트타임, white brick at 담은, dark boards at 우고집 and the 노래연습장, glass elsewhere.
    const mat = name === '담은' ? 'bst-white-brick' : name === '하트타임' ? 'bst-brick' : name === '우고집' ? 0x25282a : kind === 'karaoke' ? 0x403d3b : null;
    if (mat) return { style: 'custom', dx, dw: 1.5, dh: 2.15, inner: mat, outer: mat };
    return { style: 'glass', dx, dw: 1.5, dh: 2.15, tint: 0xb4c9c4, traced: true };
  }
  if (name === '짱솔학원' || name === '표준수학') return { style: 'custom', dx, dw: 1.8, dh: 2.15, inner: 0xeeeae3, outer: 0xeeeae3, traced: true };
  if (OPEN_FRONT.has(kind) && !room.street) return { style: 'open', dx, dw: w - 0.5, dh: 2.25 };
  if (GLASS_FRONT.has(kind) && !(room.street && ['banchan', 'ricecake', 'butcher', 'fruit', 'bedding', 'laundry', 'tailor', 'snack', 'estate'].includes(kind)))
    return { style: 'glass', dx, dw: w < 3.6 ? 1.1 : 1.5, dh: 2.15, tint: ['dental', 'medical', 'oriental', 'psych', 'eye', 'aesthetic', 'skin', 'brow'].includes(kind) ? 0xd4e0de : 0xb9d2d2 };
  if (HALF_FRONT.has(kind)) return { style: 'half', dx, dw: 1.0, dh: 2.1, lights: w => [[0.45, w / 2 - 0.85], [w / 2 + 0.85, w - 0.45]].filter(([a, b]) => b - a > 0.6) };
  return { style: 'solid', dx, dw: 1.0, dh: 2.1 };
}

// ---- helpers shared by the fit-outs -------------------------------------------
export function finishFloor(R, mat) { R.floor(mat, 0.065, 0.065, R.w - 0.065, R.depth - 0.005, 0.008); }
export function lightGrid(R, o = {}) {
  const { tone = EMIT.day, kind = 'troffer', step = 2.6, h = R.ch, z0 = 1.2 } = o;
  const nx = Math.max(1, Math.round(R.w / step)), nz = Math.max(1, Math.round((R.depth - 1.2) / step));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = (i + 0.5) * R.w / nx, z = z0 + (j + 0.5) * (R.depth - z0 - 0.5) / nz;
    if (kind === 'troffer') Fx.troffer(R, x, h, z, 0.6, 1.2, tone); else if (kind === 'tube') Fx.tubeLight(R, x, h, z, 1.25, false, tone); else Fx.downlight(R, x, h, z, tone);
  }
}
// Wainscot or paint on the two party walls and the far wall, below `top`.
export function wallBand(R, mat, top = 0.95, bottom = 0.1) {
  const low = Math.min(top, 0.94);
  R.panel(mat, 0.066, bottom, R.depth / 2, R.depth - 0.14, (R.endSide === 'L' ? low : top) - bottom, 'x+');
  R.panel(mat, R.w - 0.066, bottom, R.depth / 2, R.depth - 0.14, (R.endSide === 'R' ? low : top) - bottom, 'x-');
  if (R.street) return;
  // Far wall: below the sills, then the piers between the windows and the strip over their heads.
  const z = R.depth - 0.006, wins = [...R.windows].sort((p, q) => p.x - q.x);
  R.panel(mat, R.w / 2, bottom, z, R.w - 0.14, low - bottom, 'z-');
  if (top <= 1) return;
  let x0 = 0.07;
  for (const win of [...wins, null]) {
    const x1 = win ? win.x - win.w / 2 - 0.03 : R.w - 0.07;
    if (x1 - x0 > 0.05) R.panel(mat, (x0 + x1) / 2, low, z, x1 - x0, top - low, 'z-');
    if (win) { x0 = win.x + win.w / 2 + 0.03; if (top > win.high + 0.06) R.panel(mat, win.x, win.high + 0.02, z, win.w + 0.06, top - win.high - 0.02, 'z-'); }
  }
}
// Full-height finish on one party wall: side 'L' or 'R'.
export function wallFace(R, side, mat, z0 = 0.07, z1 = R.depth - 0.07, top = R.ch) {
  R.panel(mat, side === 'L' ? 0.068 : R.w - 0.068, 0, (z0 + z1) / 2, z1 - z0, R.endSide === side ? Math.min(top, 0.94) : top, side === 'L' ? 'x+' : 'x-');
}
// Roller blinds or vertical louvres at the room's exterior windows.
export function blinds(R, colour = 0xe6e2d6, vertical = false) {
  R.windows.forEach((win, i) => {
    const drop = (win.high - win.low) * [0.35, 0.6, 0.2, 0.8, 0.5][(R.seed + i) % 5];
    R.box(win.x, win.high + 0.02, R.depth - 0.04, win.w + 0.14, 0.07, 0.07, 0xd9d9d2);
    if (vertical) for (let k = 0; k < Math.floor(win.w / 0.11); k += 1 + ((k + R.seed) % 7 === 0)) R.box(win.x - win.w / 2 + 0.06 + k * 0.11, win.low, R.depth - 0.04, 0.09, win.high - win.low, 0.008, colour);
    else R.box(win.x, win.high - drop, R.depth - 0.04, win.w + 0.06, drop, 0.008, colour);
  });
}
// Clear strip behind the corridor door.
export const doorClear = (R, x, z, pad = 0) => !(Math.abs(x - R.w / 2) < 0.8 + pad && z < 1.6);

// ---- the corridor face of a room ----------------------------------------------
function frontage(R) {
  const { front, w, f, scheme, name, no, named } = R, { style, dx, dw } = front;
  const [bg, fg] = signColours(R.kind), label = named ? name : [no, name];
  const plate = () => { R.box(dx + dw / 2 + 0.32, 1.42, -0.07, 0.3, 0.14, 0.012, 0xd9d9d2); R.sign(no, dx + dw / 2 + 0.32, 1.49, -0.078, 0.27, 0.11, 'z-', { bg: '#f3f2ea', fg: '#3d4245' }); };
  if (style === 'solid' || style === 'half') {
    // Steel frame, flush leaf held open inside the room, name board over the door.
    const frame = scheme.trim;
    for (const sg of [-1, 1]) R.box(dx + sg * (dw / 2 + 0.02), 0, 0, 0.05, 2.1, 0.16, frame);
    R.box(dx, 2.1, 0, dw + 0.09, 0.05, 0.16, frame);
    R.box(dx - dw / 2 + 0.03, 0.01, 0.07 + dw / 2, 0.04, 2.06, dw - 0.03, 0x8f9492);
    R.panel(scheme.door, dx - dw / 2 + 0.052, 0.01, 0.07 + dw / 2, dw - 0.04, 2.06, 'x+'); R.panel(scheme.door, dx - dw / 2 + 0.008, 0.01, 0.07 + dw / 2, dw - 0.04, 2.06, 'x-');
    R.box(dx, 2.2, -0.075, Math.min(w - 0.5, 1.9), 0.34, 0.03, hexOf(bg)); R.sign(label, dx, 2.37, -0.092, Math.min(w - 0.6, 1.8), 0.3, 'z-', { bg: null, fg });
    plate();
    // Offices pin one framed notice beside the door; each is its own sheet, never overlapping.
    if (style === 'solid' && R.seed % 3 !== 0 && dx - dw / 2 - 0.75 > 0.5) {
      const P = R.sub(dx - dw / 2 - 0.75, -0.062); P.box(0, 1.17, -0.001, 0.4, 0.5, 0.004, 0x8a8f90); Fx.poster(P, (R.seed + 1) % 6, 0.34, 1.21);
    }
    if (style === 'half') for (const [x0, x1] of front.lights(w)) {
      const mid = (x0 + x1) / 2, lw = x1 - x0;
      R.box(mid, 1.05, 0, lw, 1.05, 0.02, { tex: 'glass', color: 0xc3dedb });
      R.box(mid, 1.0, 0, lw + 0.08, 0.05, 0.16, 'bst-oak'); R.box(mid, 2.1, 0, lw + 0.08, 0.05, 0.16, 'bst-oak');
      for (let k = 0; k <= Math.round(lw / 1.0); k++) R.box(x0 + k * lw / Math.round(lw / 1.0), 1.05, 0, 0.05, 1.05, 0.14, 'bst-oak');
      // Timetable and notices taped inside the glass, facing the corridor.
      if (lw > 1.2) Fx.poster(R.sub(mid - lw / 4, -0.012), (R.seed + 2) % 6, 0.36, 1.2);
    }
    return;
  }
  if (style === 'open') {
    R.box(w / 2, 2.25, -0.02, w - 0.4, 0.3, 0.2, 'bst-shutter'); R.box(w / 2, 2.56, -0.075, w - 0.5, 0.3, 0.03, hexOf(bg));
    R.sign(label, w / 2, 2.71 - (R.ch < 2.9 ? 0.2 : 0), -0.092, Math.min(w - 0.7, 2.4), 0.26, 'z-', { bg: null, fg });
    return;
  }
  if (style === 'glass') {
    // Aluminium shopfront: mullions at about 1.2 m, a frosted band, two glass leaves standing open.
    const dark = ['salon', 'jewelry', 'telecom', 'optical', 'brow'].includes(R.kind), frame = dark ? 0x34393c : ALU;
    for (const [x0, x1] of [[0.06, dx - dw / 2], [dx + dw / 2, w - 0.06]]) {
      const lw = x1 - x0; if (lw < 0.1) continue;
      const count = Math.max(1, Math.round(lw / 1.2));
      for (let k = 0; k <= count; k++) R.box(x0 + k * lw / count, 0, 0, 0.045, 2.25, 0.09, frame, { skip: ['top', 'bottom'] });
      R.box((x0 + x1) / 2, 0, 0, lw, 0.1, 0.09, frame); R.box((x0 + x1) / 2, 2.2, 0, lw, 0.05, 0.09, frame);
      for (const face of ['z-', 'z+']) R.panel({ tex: 'bst-fabric', color: 0xeef2f0 }, (x0 + x1) / 2, 0.85, face === 'z-' ? -0.034 : 0.034, lw - 0.06, 0.4, face);
    }
    R.box(dx, 2.15, 0, dw, 0.1, 0.09, frame);
    for (const sg of [-1, 1]) {
      R.box(dx + sg * (dw / 2 - 0.02), 0.02, 0.05 + dw / 4, 0.03, 2.1, dw / 2 - 0.03, { tex: 'glass', color: 0xc6dcdb });
      for (const hh of [0.02, 2.05]) R.box(dx + sg * (dw / 2 - 0.02), hh, 0.05 + dw / 4, 0.04, 0.07, dw / 2 - 0.03, frame);
      R.box(dx + sg * (dw / 2 - 0.06), 0.85, 0.05 + dw / 2 - 0.12, 0.025, 0.45, 0.025, STEEL);
    }
    // Sign band above the glass.
    const top = R.ch - 2.3;
    R.box(w / 2, 2.3, -0.062, w - 0.2, Math.min(0.5, top - 0.04), 0.03, hexOf(bg));
    R.sign(label, w / 2, 2.3 + Math.min(0.5, top - 0.04) / 2, -0.079, Math.min(w - 0.5, 0.8 + String(name).length * 0.3), Math.min(0.4, top - 0.1), 'z-', { bg: null, fg });
    if (named || f > 0) { R.box(0.4, 1.45, -0.036, 0.3, 0.13, 0.008, 0xf3f2ea); R.sign(no, 0.4, 1.515, -0.042, 0.27, 0.1, 'z-', { bg: null, fg: '#3d4245' }); }
    return;
  }
  // 'custom': the traced rooms draw their own front; only the room number is common.
  R.sign(no, w - 0.42, 1.4, -0.07, 0.6, 0.2, 'z-', { bg: '#e5e1d7', fg: '#494b48' });
}
const hexOf = c => Number(c.replace('#', '0x'));

function basementUnit(R) {
  // Local pier and dropped beam frame each unit of the alley; timber floors in three of the photographed bars.
  const C = tracedContext(R), { K } = R.B, y = R.FL.y, ceiling = R.FL.ceiling, timber = /아리수|담은|숙이네/.test(R.name);
  const pierMat = R.name === '담은' ? 'bst-white-brick' : R.name === '하트타임' ? 'bst-brick' : 0xbdb9aa;
  R.solid(0.11, 0, 0.06, 0.22, R.ch, 0.24, pierMat); R.box(R.w / 2, R.ch - 0.13, 0.11, R.w, 0.13, 0.24, 0xc5c2b4);
  R.sign(R.no, R.w - 0.42, 1.4, -0.05, 0.6, 0.2, 'z-', { bg: '#e5e1d7', fg: '#494b48' });
  finishFloor(R, timber ? { tex: 'wood', color: 0xb79363 } : 'bst-b1-tile');
  for (const sg of [-1, 1]) R.box(R.w / 2 + sg * 0.78, 0, 0, 0.05, 2.15, 0.1, 0x504638);
  R.box(R.w / 2, 2.12, 0, 1.6, 0.045, 0.1, 0xb6b7af);
  tracedRestaurant(K, C);
}

export function fitRoom(R) {
  const traced = R.f === 0 && (R.kind === 'dining' || R.kind === 'karaoke');
  if (!traced) frontage(R);
  if (traced) return basementUnit(R);
  if (R.name === '짱솔학원' || R.name === '표준수학') {
    tracedAcademy(R.B.K, { ...tracedContext(R), kind: 'classroom' });
    return;
  }
  const fit = SHOPS[R.kind] || SERVICES[R.kind] || SERVICES.office;
  fit(R);
}
