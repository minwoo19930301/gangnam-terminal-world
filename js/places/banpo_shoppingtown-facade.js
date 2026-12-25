// 반포쇼핑타운: what is seen from the street. Windows, aluminium shopfronts,
// stacked signboards, the common entrances, forecourts and roofs.
//
// Sourced (data/research/banpo_shoppingtown.json): cladding per block, the
// dense horizontal signboards on floors 1~3 with fewer on 4, the LG plum fascia
// and the bare upper wall of 2동, the 4동 metal canopy with gold lettering,
// vertical fins and eye-clinic lettering, the 5동 red spandrel with condensers
// and the estate-agent directory, 생명의말씀사 2층 at the east end of 3동,
// 경희나은한의원 3층 on 5동, 리스본 안경원 at 8동 1층, the green and grey roof
// paint, the car park between 6동 and 7동. Sign sizes, shopfront joinery,
// awnings, the rear elevation and every unnamed trade sign are estimates.
import { EMIT, STEEL, ALU, ALU_DARK } from './banpo_shoppingtown-materials.js';
import { bench, plant, aFrame } from './banpo_shoppingtown-furniture.js';
import { seeded } from './banpo_shoppingtown-tools.js';

const PI = Math.PI;
const hex = c => Number(c.replace('#', '0x'));
// Signboard colours by trade: [background, lettering].
const SIGN = {
  dining: ['#eee6ce', '#8f2a22'], karaoke: ['#efcf36', '#252625'],
  banchan: ['#2f6b46', '#fff7e0'], ricecake: ['#8a2f2a', '#ffe9b8'], butcher: ['#b3261e', '#ffffff'], laundry: ['#2a6fb0', '#ffffff'],
  tailor: ['#e9e2d0', '#2e3a55'], bedding: ['#6b4a7a', '#ffffff'], pharmacy: ['#f4f4ee', '#1f7a4a'], flower: ['#e9d7dc', '#4a2a35'],
  stationery: ['#f0c93a', '#2a2f55'], fruit: ['#e07a2a', '#ffffff'], key: ['#2e3338', '#f2c94c'], snack: ['#d9482f', '#fff3d6'],
  estate: ['#1f4f8a', '#ffffff'], print: ['#3d4a55', '#ffffff'], hardware: ['#d9a52a', '#22262a'],
  salon: ['#2b2b2f', '#f2d6c9'], nail: ['#f1d9dd', '#7a2f4a'], skin: ['#efe8dc', '#6a5a3a'], brow: ['#f3ecea', '#3a2f33'],
  bank: ['#185788', '#ffffff'], appliance: ['#691937', '#fff5ed'], service: ['#691937', '#fff5ed'], telecom: ['#174a4b', '#fff7e9'],
  fastfood: ['#b92228', '#fff7e9'], convenience: ['#f6f6ed', '#187caa'], optical: ['#eeeae0', '#a02035'], jewelry: ['#2e6b46', '#fff7e9'],
  aesthetic: ['#f2f2ee', '#333937'], dental: ['#f2f2ee', '#1f6fa8'], medical: ['#f2f2ee', '#1f7a4a'], oriental: ['#263640', '#f3e7c9'],
  psych: ['#e9efe9', '#3f6a5a'], eye: ['#edeae0', '#3e474b'], academy: ['#263d8c', '#ffffff'], study: ['#2f3a45', '#f2d68a'],
  piano: ['#f2f2ee', '#22262a'], art: ['#e2662c', '#ffffff'], office: ['#e5e3d8', '#323e50'], bookshop: ['#263d8c', '#ffffff'],
  billiards: ['#1f5a3f', '#ffe9a8'], baduk: ['#3a2f25', '#f3e7c9'], mgmt: ['#e5e3d8', '#323e50'],
};
export const signColours = kind => SIGN[kind] || ['#e5e3d8', '#323e50'];

// A film over the glass: twelve blind positions for upper windows, four clear
// shop panes. All blocks share the one material.
function reflection(B, u, v, y, sg, w, h, store = false) {
  const [x, z] = B.P(u, v), nx = sg * B.s, nz = sg * B.c;
  const seed = Math.floor(x * 19 + z * 7 + y * 31);
  const i = Math.abs(seed * seed % 997) % (store ? 4 : 12) + (store ? 12 : 0);
  const tu = (i % 4 * 192 + 3) / 768, tv = 1 - (Math.floor(i / 4) * 192 + 3) / 768, d = 186 / 768;
  const dx = nz * w / 2, dz = -nx * w / 2;
  B.K.quad('bst-glazing', [[x - dx, y, z - dz], [x + dx, y, z + dz], [x + dx, y + h, z + dz], [x - dx, y + h, z - dz]], [nx, 0, nz], [[tu, tv - d], [tu + d, tv - d], [tu + d, tv], [tu, tv]]);
}

export function windowUnit(B, FL, win) {
  const { T0, isBrick, n } = B, { y } = FL, { u, v, w, low, high, sg } = win;
  const out = sg > 0 ? 'z+' : 'z-', inn = sg > 0 ? 'z-' : 'z+', h = high - low, gv = v - sg * 0.10;
  const frame = isBrick ? 0xe8e8e2 : n === 5 ? 0xd8d8c8 : ALU_DARK;
  if (win.louvre) {
    T0.panel('bst-louvre', u, y + low, v - sg * 0.06, w, h, out); T0.panel(0xdfe6e4, u, y + low, v - sg * 0.20, w, h, inn);
    T0.box(u, y + low - 0.04, v + sg * 0.015, w + 0.1, 0.04, 0.08, 0xa4a9a8);
    return;
  }
  T0.box(u, y + low, gv, w, h, 0.03, { tex: 'glass', color: 0x88a8a5 }, { solid: true, skip: ['e', 'w', 'top', 'bottom'] });
  reflection(B, u, gv + sg * 0.02, y + low, sg, w, h, !!win.shop);
  const bars = w > 1.5 && !isBrick ? [-w / 2 + 0.03, 0, w / 2 - 0.03] : [-w / 2 + 0.03, w / 2 - 0.03];
  for (const face of [out, inn]) {
    const fv = gv + (face === out ? sg : -sg) * 0.024;
    for (const du of bars) T0.panel(frame, u + du, y + low, fv, 0.06, h, face);
    T0.panel(frame, u, y + low, fv, w, 0.06, face); T0.panel(frame, u, y + high - 0.06, fv, w, 0.06, face);
    if (isBrick) T0.panel(frame, u, y + low + h * 0.55, fv, w, 0.04, face);
  }
  T0.box(u, y + low - 0.05, v + sg * 0.02, w + 0.12, 0.05, 0.10, isBrick ? 0xd9d6cc : 0xa4a9a8, { skip: ['bottom'] });
  T0.box(u, y + low - 0.03, v - sg * 0.28, w + 0.1, 0.03, 0.10, 0xe4e0d4, { skip: ['bottom'] });
  if (win.shop) for (let k = 0; k < 6; k++) T0.box(u - w / 2 + (k + 0.5) * w / 6, y + low, v + sg * 0.03, 0.016, h, 0.016, 0x5a5f61, { skip: ['top', 'bottom'] });
}

// Where the street door of a shop goes: the widest stretch of its frontage
// that no structural pier stands in.
function streetDoor(B, room) {
  const piers = B.lines.filter((u, k) => k % 2 === 0 && k <= B.pierCount * 2 && u > room.a + 0.5 && u < room.q - 0.5);
  const cuts = [room.a + 0.3, ...piers.flatMap(u => [u - 0.34, u + 0.34]), room.q - 0.3];
  let best = null;
  for (let i = 0; i < cuts.length; i += 2) {
    const seg = [cuts[i], cuts[i + 1]], len = seg[1] - seg[0], mid = (seg[0] + seg[1]) / 2;
    const score = len - Math.abs(mid - room.mid) * 0.2;
    if (!best || score > best.score) best = { seg, score };
  }
  return { segs: cuts.reduce((list, u, i) => (i % 2 ? list[list.length - 1].push(u) : list.push([u]), list), []), door: (best.seg[0] + best.seg[1]) / 2 };
}

function floorOpenings(B, FL, openings) {
  if (FL.f !== 1) return;
  const { P, front, back, gL, gLf, gR, entryU, frontAt } = B;
  const open = (u, v, w, y0, y1) => { const p = P(u, v); openings.push({ x: p[0], z: p[1], w, y0, y1 }); };
  open(entryU, front, 2.6, 0, 2.9);
  // Fixed lights either side of the common door, inside the lobby's own width.
  B.sidelights = [[gLf + 0.5, entryU - 1.55], [entryU + 1.55, gR - 0.5]].filter(([a, b]) => b - a > 0.9);
  B.sideSill = B.isBrick ? 0.9 : 0.1;
  for (const [a, b] of B.sidelights) open((a + b) / 2, front, b - a, B.sideSill, 2.6);
  B.rearU = (gL - 3.71) / 2; B.rearW = Math.min(1.5, -3.71 - gL - 0.5);
  open(B.rearU, back, B.rearW, 0, 2.3);
  for (const room of FL.rooms) if (room.street) {
    const sd = streetDoor(B, room); room.sdoor = sd.door; room.ssegs = sd.segs;
    for (const [a, b] of sd.segs) open((a + b) / 2, frontAt(room.mid), b - a, 0, 2.7);
  }
}

function endWindow(B, FL, o) {
  const { K, isBrick } = B, { e, at, w } = o, y = FL.y + 1.0, h = 1.4;
  const pt = (along, out) => [e.a[0] + e.tx * along + e.nx * out, e.a[1] + e.tz * along + e.nz * out];
  const [x, z] = pt(at, -0.1), frame = isBrick ? 0xe8e8e2 : ALU_DARK;
  K.box({ x, y, z, w, h, d: 0.03, rotY: e.rotY, mat: { tex: 'glass', color: 0x91aaa7 }, solid: true });
  const [rx, rz] = pt(at, -0.08), dx = e.nz * w / 2, dz = -e.nx * w / 2;
  const i = Math.abs(Math.floor(rx * 19 + rz * 7 + y * 31) ** 2 % 997) % 12, tu = (i % 4 * 192 + 3) / 768, tv = 1 - (Math.floor(i / 4) * 192 + 3) / 768, d = 186 / 768;
  K.quad('bst-glazing', [[rx - dx, y, rz - dz], [rx + dx, y, rz + dz], [rx + dx, y + h, rz + dz], [rx - dx, y + h, rz - dz]], [e.nx, 0, e.nz], [[tu, tv - d], [tu + d, tv - d], [tu + d, tv], [tu, tv]]);
  for (const du of [-w / 2, w / 2]) { const [fx, fz] = pt(at + du, -0.1); K.box({ x: fx, y, z: fz, w: 0.06, h, d: 0.07, rotY: e.rotY, mat: frame, solid: false }); }
  for (const yy of [y, y + h - 0.06]) K.box({ x, y: yy, z, w, h: 0.06, d: 0.07, rotY: e.rotY, mat: frame, solid: false });
  const [sx, sz] = pt(at, 0.02); K.box({ x: sx, y: y - 0.05, z: sz, w: w + 0.12, h: 0.05, d: 0.1, rotY: e.rotY, mat: 0xa4a9a8, solid: false });
}

// ---- 1F shopfront -----------------------------------------------------------
function shopfront(B, room) {
  const { T0, n, frontAt } = B, fv = frontAt(room.mid), gv = fv - 0.1;
  const [bg, fg] = signColours(room.kind), rnd = seeded(room.seed * 3 + 1);
  const dark = ['salon', 'jewelry', 'telecom', 'key', 'optical'].includes(room.kind) || rnd.chance(0.25);
  const frame = n === 2 ? STEEL : dark ? 0x3a3f42 : ALU;
  const glassTint = { tex: 'glass', color: 0xa9c4c6 };
  for (const [a, b] of room.ssegs) {
    const hasDoor = room.sdoor > a && room.sdoor < b, dw = Math.min(1.5, b - a - 0.5);
    const panes = hasDoor ? [[a, room.sdoor - dw / 2], [room.sdoor + dw / 2, b]] : [[a, b]];
    for (const [p0, p1] of panes) {
      if (p1 - p0 < 0.12) continue;
      const mid = (p0 + p1) / 2, w = p1 - p0, count = Math.max(1, Math.round(w / 1.3));
      T0.box(mid, 0.14, gv, w, 2.11, 0.03, glassTint, { solid: true, skip: ['e', 'w', 'top', 'bottom'] });
      reflection(B, mid, gv + 0.02, 0.14, 1, w, 2.11, true);
      T0.box(mid, 0, gv, w, 0.14, 0.09, dark ? 0x2c3033 : 0x8f9492, { solid: true });
      for (let j = 0; j <= count; j++) T0.box(p0 + j * w / count, 0.14, gv, 0.05, 2.11, 0.08, frame, { skip: ['top', 'bottom'] });
    }
    // Transom over the whole stretch, head rail at 2.25 m.
    T0.box((a + b) / 2, 2.25, gv, b - a, 0.06, 0.09, frame);
    T0.box((a + b) / 2, 2.31, gv, b - a, 0.39, 0.03, glassTint, { skip: ['e', 'w', 'top', 'bottom'] });
    T0.box((a + b) / 2, 2.66, gv, b - a, 0.04, 0.09, frame);
    for (const u of [a, b]) T0.box(u, 0, gv, 0.06, 2.7, 0.1, frame, { skip: ['top', 'bottom'] });
    if (hasDoor) {
      // Two glass leaves held open inward, pull bars on both.
      for (const sg of [-1, 1]) {
        const hu = room.sdoor + sg * dw / 2;
        T0.box(hu, 0, gv, 0.06, 2.25, 0.1, frame, { skip: ['top', 'bottom'] });
        T0.box(hu - sg * 0.03, 0.03, gv - 0.02 - dw / 4, 0.035, 2.18, dw / 2 - 0.04, glassTint);
        for (const hh of [0.03, 2.16]) T0.box(hu - sg * 0.03, hh, gv - 0.02 - dw / 4, 0.045, 0.06, dw / 2 - 0.04, frame);
        T0.box(hu - sg * 0.075, 0.85, gv - dw / 2 + 0.14, 0.025, 0.5, 0.025, STEEL);
      }
      T0.box(room.sdoor, 0.012, fv + 0.1, dw, 0.012, 0.42, 0x8f9492);
    }
  }
  // Signboard over the shop: a lit box on brackets, name once.
  const L = room.q - room.a - 0.36, sv = fv + 0.3;
  if (n === 2) return;                         // 2동 carries the two long LG bands instead
  const white = room.kind === 'aesthetic';
  T0.box(room.mid, 2.82, sv - 0.09, L, 0.78, 0.2, hex(bg));
  T0.box(room.mid, 2.80, sv - 0.09, L + 0.04, 0.025, 0.22, 0x2f3437); T0.box(room.mid, 3.60, sv - 0.09, L + 0.04, 0.025, 0.22, 0xc6c7be);
  const label = room.branch ? `${room.name} ${room.branch}` : room.name;
  T0.sign(label, room.mid, 3.21, sv + 0.012, Math.min(L - 0.3, 1.1 + label.length * 0.42), 0.56, 'z+', { bg: null, fg, offset: 0.004 });
  if (!room.named && L > 3) T0.sign(room.no, room.a + 0.55, 2.94, sv + 0.012, 0.5, 0.16, 'z+', { bg: null, fg, offset: 0.004 });
  if (white) T0.box(room.mid, 2.86, sv + 0.015, L - 0.3, 0.02, 0.01, 0x9a8a5a);
  // Awning or flat canopy by trade.
  const canvas = { banchan: 0x2f6b46, fruit: 0xd96f24, flower: 0xb9647a, butcher: 0xa9231c, snack: 0xc9412b, ricecake: 0x7c2a26, laundry: 0x2a62a0 }[room.kind];
  if (canvas !== undefined) {
    const a = room.a + 0.2, b = room.q - 0.2, p = (u, v) => B.P(u, v);
    const q0 = p(a, fv + 0.12), q1 = p(b, fv + 0.12), q2 = p(b, fv + 1.15), q3 = p(a, fv + 1.15);
    const pts = [[q3[0], 2.42, q3[1]], [q2[0], 2.42, q2[1]], [q1[0], 2.76, q1[1]], [q0[0], 2.76, q0[1]]];
    B.K.quad(canvas, pts, [0, 1, 0]); B.K.quad(canvas, [...pts].reverse(), [0, -1, 0]);
    T0.box(room.mid, 2.24, fv + 1.15, b - a, 0.18, 0.012, canvas);
    T0.sign(room.name, room.mid, 2.33, fv + 1.16, Math.min(b - a - 0.4, 2.2), 0.13, 'z+', { bg: null, fg: '#ffffff', offset: 0.004 });
    for (const u of [a + 0.02, b - 0.02]) T0.box(u, 2.4, fv + 0.63, 0.025, 0.025, 1.04, 0x6d7374);
  } else {
    T0.box(room.mid, 2.72, fv + 0.42, L, 0.07, 0.72, n === 5 ? 0x595c55 : dark ? 0x3e4945 : 0x6b7773);
    T0.box(room.mid, 2.705, fv + 0.42, Math.min(1.2, L - 0.6), 0.016, 0.1, EMIT.warm);
  }
}

// ---- upper signboards -------------------------------------------------------
function upperSigns(B) {
  const { T0, n, front, frontAt, isBrick } = B;
  if (n === 2) return;                         // official photo: bare tiled wall above the LG fascia
  const standOff = isBrick ? 0.17 : 0.27;
  for (const FL of B.floors) {
    if (FL.f < 2) continue;
    for (const room of FL.rooms) {
      if (room.side < 0) continue;
      const rnd = seeded(room.seed * 7 + 3);
      const show = room.named || rnd.chance(FL.f === 2 ? 0.8 : FL.f === 3 ? 0.7 : FL.f === 4 ? 0.4 : 0.2);
      if (!show) continue;
      const [bg, fg] = signColours(room.kind), fv = frontAt(room.mid), sv = fv + standOff + 0.075;
      const width = Math.min(room.w - 0.35, room.named ? 6.6 : 4.6), sh = FL.f >= 4 ? 0.62 : 0.74, sy = FL.y + 3.1;
      if (![room.mid - width / 2, room.mid + width / 2].every(u => B.inside(u, fv - 0.15))) continue;
      for (const du of [-1, 1]) T0.box(room.mid + du * (width / 2 - 0.3), sy - 0.04, fv + standOff / 2, 0.05, 0.08, standOff, 0x666867);
      T0.box(room.mid, sy - sh / 2, sv, width, sh, 0.15, hex(bg));
      T0.box(room.mid, sy - sh / 2 - 0.03, sv, width + 0.03, 0.03, 0.17, 0x424342); T0.box(room.mid, sy + sh / 2, sv, width + 0.03, 0.025, 0.17, 0xc6c7be);
      const tagW = 0.5, hasTag = width > 3.2;
      if (hasTag) { T0.box(room.mid - width / 2 + 0.36, sy - sh * 0.36, sv + 0.078, tagW, sh * 0.72, 0.01, hex(fg)); T0.sign(`${FL.f}층`, room.mid - width / 2 + 0.36, sy, sv + 0.084, tagW - 0.06, sh * 0.56, 'z+', { bg: null, fg: bg, offset: 0.002 }); }
      const label = room.branch && width > 5 ? `${room.name} ${room.branch}` : room.name;
      T0.sign(label, room.mid + (hasTag ? 0.3 : 0), sy + 0.01, sv + 0.078, width - (hasTag ? 1.1 : 0.4), sh * 0.8, 'z+', { bg: null, fg, offset: 0.004 });
      // Window lettering on the storeys' own glass for clinics (5동 photo: 통증 · 추나 …).
      if (['oriental', 'dental', 'medical', 'eye', 'psych'].includes(room.kind) && !isBrick) {
        const words = { oriental: ['통증', '추나', '체형', '교정'], dental: ['임플란트', '교정', '미백', '충치'], medical: ['진료', '검진', '예방접종', '수액'], eye: ['노안', '백내장', '녹내장', '망막'], psych: ['상담', '수면', '불안', '집중력'] }[room.kind];
        FL.windows.filter(w => w.sg > 0 && w.u > room.a && w.u < room.q).slice(0, 4).forEach((w, i) =>
          T0.sign(words[i % 4], w.u, FL.y + (w.low + w.high) / 2, w.v - 0.07, w.w * 0.42, 0.5, 'z+', { bg: '#33384b', fg: '#e1e2d6', offset: 0.004 }));
      }
    }
  }
  // Projecting blade signs: one stack beside the common entrance, by storey.
  const stackU = B.entryU + 2.9, bv = front + 0.62;
  let k = 0;
  for (const FL of B.floors) {
    if (FL.f < 2) continue;
    const named = FL.rooms.filter(r => r.named && r.f >= 2)[0] || FL.rooms.find(r => r.side > 0);
    if (!named) continue;
    const [bg, fg] = signColours(named.kind), yy = FL.y + 1.2;
    T0.box(stackU, yy + 0.9, front + 0.3, 0.05, 0.05, 0.6, 0x666867); T0.box(stackU, yy + 0.1, front + 0.3, 0.05, 0.05, 0.6, 0x666867);
    T0.box(stackU, yy, bv, 0.16, 1.05, 0.62, hex(bg));
    const text = Array.from(named.name.replace(/\s/g, '').slice(0, 5));
    for (const dir of ['x+', 'x-']) T0.sign(text, stackU + (dir === 'x+' ? 0.085 : -0.085), yy + 0.52, bv, 0.5, 0.95, dir, { bg: null, fg, offset: 0.002 });
    k++;
  }
}

// ---- common entrance --------------------------------------------------------
function entrance(B) {
  const { T0, n, front, entryU, W, isBrick, pierMat } = B, gv = front - 0.1;
  const steel = 0x9da5a6, lip = 0xd9dedb, charcoal = 0x424950, frame = n <= 2 || n === 4 ? STEEL : isBrick ? 0x3a3f42 : ALU;
  // Door set: fixed frame, transom, two leaves standing open into the lobby.
  for (const du of [-1.3, 1.3]) T0.box(entryU + du, 0, gv, 0.07, 2.9, 0.12, frame);
  T0.box(entryU, 2.3, gv, 2.6, 0.07, 0.12, frame); T0.box(entryU, 2.37, gv, 2.5, 0.5, 0.03, { tex: 'glass', color: 0xa9c4c6 }); T0.box(entryU, 2.86, gv, 2.6, 0.05, 0.12, frame);
  for (const sg of [-1, 1]) {
    T0.box(entryU + sg * 1.24, 0.03, gv - 0.62, 0.04, 2.24, 1.18, { tex: 'glass', color: 0xa9c4c6 });
    for (const hh of [0.03, 2.2]) T0.box(entryU + sg * 1.24, hh, gv - 0.62, 0.05, 0.08, 1.18, frame);
    T0.box(entryU + sg * 1.19, 0.8, gv - 1.1, 0.03, 0.6, 0.03, STEEL);
  }
  T0.box(entryU, 0.012, front + 0.12, 2.6, 0.014, 0.5, 0x8f9492);
  // Sidelights with their own frames.
  for (const [a, b] of B.sidelights) {
    const mid = (a + b) / 2, w = b - a, y0 = B.sideSill, count = Math.max(1, Math.round(w / 1.3));
    T0.box(mid, y0, gv, w, 2.6 - y0, 0.03, { tex: 'glass', color: 0xa9c4c6 }, { solid: true, skip: ['e', 'w', 'top', 'bottom'] });
    reflection(B, mid, gv + 0.02, y0, 1, w, 2.6 - y0, true);
    for (let j = 0; j <= count; j++) T0.box(a + j * w / count, y0, gv, 0.05, 2.6 - y0, 0.09, frame, { skip: ['top', 'bottom'] });
    for (const hh of [y0, 2.55]) T0.box(mid, hh, gv, w, 0.05, 0.09, frame);
  }
  // Tactile paving to the door.
  for (let u = entryU - 0.9; u < entryU + 1; u += 0.3) T0.box(u, 0.027, front + 1.1, 0.28, 0.012, 0.6, 0xd2ad54);
  const name = `반포쇼핑타운 ${n}동`;
  if (n === 4) {
    // Metal canopy, gold building name, dark vertical fins, eye-clinic lettering above.
    T0.box(entryU, 2.92, front + 0.48, 4.35, 0.5, 0.96, steel); T0.box(entryU, 3.42, front + 0.5, 4.43, 0.06, 1.03, lip); T0.box(entryU, 2.89, front + 0.5, 4.4, 0.04, 1.0, charcoal);
    T0.sign(name, entryU, 3.17, front + 0.965, 3.6, 0.36, 'z+', { bg: null, fg: '#cba965' });
    T0.box((B.gLf + B.gR) / 2, 3.5, front + 0.09, B.gR - B.gLf + 1.2, 1.1, 0.18, charcoal);
    for (let u = B.gLf - 0.5; u < B.gR + 0.5; u += 0.23) T0.box(u, 3.5, front + 0.2, 0.05, 1.1, 0.1, 0x92938a, { skip: ['top', 'bottom'] });
    T0.box(entryU, 4.68, front + 0.14, 8.3, 0.66, 0.06, 0x2a2d2f);
    T0.sign('노안·백내장  |  망막수술  |  녹내장 검진  |  황반변성', entryU, 5.01, front + 0.175, 8.2, 0.58, 'z+', { bg: '#edeae0', fg: '#3e474b' });
    T0.cyl(entryU, 2.78, front + 0.45, 0.14, 0.1, EMIT.warm, 12);
    // The real door has three steps and a handrail; this model keeps every 1F at y = 0, so only the rail is kept.
    for (const v of [0.35, 1.3]) T0.box(entryU + 1.62, 0.03, front + v, 0.04, 0.82, 0.04, lip);
    T0.box(entryU + 1.62, 0.84, front + 0.82, 0.05, 0.05, 1.0, steel);
  } else if (n === 5) {
    // Red spandrel with three condensers and a double cabinet, exposed drains, agents' directory.
    T0.box(entryU, 2.92, front + 0.32, 3.3, 0.48, 0.5, 0xbdbcb3); T0.sign(name, entryU, 3.16, front + 0.575, 2.9, 0.32, 'z+', { bg: '#d1cec1', fg: '#575349' });
    T0.box(entryU, 3.43, front + 0.105, 7.1, 1.04, 0.19, 0x9d5140);
    for (const [u, h, rows] of [[-1.88, .58, 1], [-.87, .55, 1], [.26, .58, 1], [1.65, 1.06, 2]]) {
      const w = rows === 2 ? .64 : .87; T0.box(entryU + u, 3.44, front + 0.44, w, h, 0.47, 0xd9d8cc);
      for (let j = 0; j < rows; j++) { const size = rows === 2 ? .44 : .48; T0.panel('bst-fan', entryU + u - .055, 3.47 + j * .5, front + 0.678, size, size, 'z+'); }
    }
    for (const u of [B.gLf + 0.1, B.gR - 0.1]) { T0.box(u, 0.1, front + 0.3, 0.085, 11.6, 0.105, lip); T0.box(u + 0.18, 4.38, front + 0.3, 0.44, 0.077, 0.11, lip); }
    const du = entryU + 3.92;
    T0.box(du, 2.68, front + 0.15, 3.04, 1.24, 0.2, charcoal);
    [['한신', '플러스'], ['', '한울'], ['영광', '뉴스타'], ['금성', '충남']].forEach((row, j) => row.forEach((text, i) => {
      const u = du + (i - .5) * 1.44, yy = 3.71 - j * .28;
      T0.box(u, yy - .105, front + 0.29, 1.38, .22, .1, 0x283c40);
      if (text) T0.sign(text, u, yy, front + 0.345, 1.3, .19, 'z+', { bg: '#315256', fg: '#ffdf82', offset: .003 });
    }));
  } else if (n === 2) {
    // LG plum fascia in two runs with the stainless shared portal between them.
    const L = -W / 2 + 0.6, R = W / 2 - 0.5;
    for (const [a, b, title, sub] of [[L, entryU - 2.9, 'BEST 서비스센터', 'LG전자  ·  2층'], [entryU + 2.9, R, 'BEST SHOP 베스트샵', 'LG전자  ·  반포점']]) {
      const u = (a + b) / 2, w = b - a;
      T0.box(u, 2.82, front + 0.315, w, 0.86, 0.3, 0x691937);
      for (const dy of [0, 0.84]) T0.box(u, 2.82 + dy, front + 0.47, w, 0.022, 0.02, 0x9b5669);
      const tw = Math.min(w - .24, 10.7);
      T0.sign(title, u + tw * .085, 3.26, front + 0.47, tw * .74, .54, 'z+', { bg: null, fg: '#fff5ed' });
      T0.sign(sub, u - tw * .43, 3.26, front + 0.47, tw * .23, .29, 'z+', { bg: null, fg: '#f4ddd9' });
      T0.box(u, 2.74, front + 0.42, w, 0.07, 0.75, 0x6d6563); T0.box(u, 2.725, front + 0.42, w - 1, 0.016, 0.08, EMIT.warm);
    }
    T0.box(entryU, 2.92, front + 0.28, 4.9, 0.8, 0.4, 0x9f9e95);
    T0.box(entryU, 3.16, front + 0.485, 4.38, 0.5, 0.012, 0x691937);
    T0.sign('반포쇼핑타운 2동 입구', entryU, 3.41, front + 0.495, 4.18, 0.36, 'z+', { bg: null, fg: '#f6f0e5' });
    T0.box(entryU, 2.97, front + 0.485, 4.38, 0.17, 0.012, 0xc4c3b9);
    T0.sign('LG전자  BEST SHOP & 서비스센터', entryU, 3.055, front + 0.495, 4.08, 0.14, 'z+', { bg: null, fg: '#594046' });
    T0.box(entryU + 1.1, 17.10, front + 0.34, 5.6, 0.54, 0.135, 0xd6d2c8);
    T0.sign('반포쇼핑타운2동', entryU + 1.1, 17.36, front + 0.414, 5.25, 0.43, 'z+', { bg: null, fg: '#292925' });
  } else {
    // Cast canopy slab on two brackets with a metal name plate, differing a little by block.
    const cw = 3.4 + (n % 3) * 0.3, tone = isBrick ? 0xd9d4c8 : 0xbdbcb3;
    T0.box(entryU, 2.95, front + 0.42, cw, 0.16, 0.84, tone); T0.box(entryU, 3.11, front + 0.42, cw + 0.06, 0.04, 0.9, 0x8d8a83);
    for (const du of [-cw / 2 + 0.2, cw / 2 - 0.2]) T0.box(entryU + du, 2.6, front + 0.22, 0.1, 0.35, 0.4, tone);
    T0.box(entryU, 3.2, front + 0.13, 3.1, 0.5, 0.06, isBrick ? 0x2f3437 : 0x6f6a5f);
    T0.sign(name, entryU, 3.45, front + 0.165, 2.9, 0.36, 'z+', { bg: null, fg: isBrick ? '#e9d9a8' : '#f2efe4' });
    T0.box(entryU, 2.93, front + 0.5, 1.2, 0.02, 0.12, EMIT.warm);
    if (n === 8) {
      // 리스본 안경원 is confirmed at 8동 1F: a wayfinding blade at the common door as well as its shop sign.
      T0.box(entryU + 1.6, 2.02, front + 0.35, .055, .36, .5, 0x828787);
      for (const dir of ['x+', 'x-']) T0.sign('리스본 안경원  1층', entryU + 1.6 + (dir === 'x+' ? .03 : -.03), 2.21, front + 0.43, .8, .29, dir, { bg: '#f1ede3', fg: '#a02035', offset: .004 });
    }
  }
  T0.sign(['지하상가', '식당가 ↓'], B.sidelights[0] ? B.sidelights[0][0] - 0.02 : entryU - 2.05, 1.72, front + 0.02, 0.84, 0.74, 'z+', { bg: '#efe8ce', fg: '#7a3b30' });
  { const [lx, lz] = B.P(entryU, front + 2.0); B.K.streetLight?.(lx, 3.2, lz, 0.45); }
  // Rear door: steel frame, wired-glass leaf held open, a small lamp and canopy.
  const { back, rearU, rearW } = B;
  for (const du of [-rearW / 2, rearW / 2]) T0.box(rearU + du, 0, back + 0.1, 0.06, 2.3, 0.14, 0x5f666a);
  T0.box(rearU, 2.26, back + 0.1, rearW, 0.06, 0.14, 0x5f666a);
  T0.box(rearU - rearW / 2 + 0.04, 0.03, back + 0.14 + rearW / 2, 0.04, 2.2, rearW - 0.06, 0x6f7a80);
  T0.box(rearU, 2.5, back - 0.4, rearW + 0.8, 0.08, 0.8, 0x9a9c96); T0.box(rearU, 2.42, back - 0.3, 0.3, 0.06, 0.12, EMIT.day);
  T0.sign(`${n}동 후문`, rearU, 2.75, back - 0.012, 1.0, 0.24, 'z-', { bg: '#e9e7de', fg: '#3d4245' });
}

// ---- piers, pipes, condensers ------------------------------------------------
function vertical(B) {
  const { T0, n, W, front, back, roof, isBrick, pierMat, pierCount, pierStep, inside, lines, frontAt } = B;
  const width = isBrick ? 0.5 : 0.6, depth = isBrick ? 0.15 : 0.25;
  for (let k = 0; k <= pierCount; k++) {
    const u = -W / 2 + k * pierStep;
    if (!inside(u + (k === 0 ? 0.35 : -0.35), front - 0.4)) continue;
    // A pier never stands in the common door: it is carried on the door head there.
    const bottom = Math.abs(u - B.entryU) < 1.65 ? 2.95 : 0;
    T0.box(u, bottom, front + depth / 2, width, roof + 0.65 - bottom, depth, pierMat, { skip: ['bottom'] });
    if (!bottom) T0.box(u, 0, front + depth / 2 + 0.01, width + 0.04, 0.3, depth, 0x757972);
  }
  // Slender 1F piers where two shops meet between structural piers.
  for (const room of B.floors[1].rooms) if (room.street) for (const u of [room.a, room.q]) {
    const k = lines.findIndex(x => Math.abs(x - u) < 0.01);
    if (k < 0 || k % 2 === 0 || Math.abs(u) > W / 2 - 0.5) continue;
    T0.box(u, 0, frontAt(u) + 0.06, 0.3, 2.74, 0.24, pierMat, { skip: ['bottom'] }); T0.box(u, 0, frontAt(u) + 0.07, 0.34, 0.3, 0.24, 0x757972);
  }
  // Rainwater pipes at both ends of the street face, gas risers and drains at the rear.
  for (const u of [-W / 2 + (n === 1 ? 9.4 : 0.9), B.mainRight - (n === 8 ? 6.4 : 0.9)]) if (inside(u, front - 0.3)) T0.box(u, 0.1, frontAt(u) + 0.3, 0.09, roof - 0.3, 0.1, 0x777c72);
  for (let k = 1; k < pierCount; k += 2) {
    const u = -W / 2 + k * pierStep;
    if (!inside(u, back + 0.4)) continue;
    T0.box(u, 0.1, back - 0.07, 0.1, roof - 0.2, 0.1, 0x8a8f88);
    T0.box(u + 0.35, 0.3, back - 0.05, 0.05, roof - 2.5, 0.05, 0xd9b32e);           // yellow gas riser
    for (const FL of B.floors.slice(2)) T0.box(u + 0.35, FL.y + 0.5, back - 0.07, 0.12, 0.09, 0.09, 0xc9a52a);
  }
  // Condensers under about every third upper window on both faces.
  for (const FL of B.floors) {
    if (FL.f < 2) continue;
    FL.windows.forEach((w, i) => {
      if (w.louvre || (i * 7 + FL.f * 3 + n) % (w.sg > 0 ? 6 : 3) !== 0) return;
      const u = w.u + w.w / 2 + 0.45, y = FL.y + 1.0;
      if (!inside(u + 0.4, w.v - w.sg * 0.3)) return;
      T0.box(u, y, w.v + w.sg * 0.24, 0.66, 0.5, 0.4, 0xd4d3cc);
      T0.panel('bst-fan', u - 0.08, y + 0.02, w.v + w.sg * 0.445, 0.46, 0.46, w.sg > 0 ? 'z+' : 'z-');
      for (const du of [-0.24, 0.24]) T0.box(u + du, y - 0.06, w.v + w.sg * 0.24, 0.045, 0.055, 0.46, 0x575f61);
      T0.box(u + 0.36, y + 0.2, w.v + w.sg * 0.06, 0.03, 0.03, 0.14, 0xe9e9e4);
    });
  }
}

function roofs(B) {
  const { K, T0, n, W, roof, poly, upperDeck, edges, facadeMat, reveal, angle, rectInside, frontAt } = B;
  // Roof paint read from the aerials: green on 3·4·6·8동, pale grey on 5·7동.
  const roofMat = [3, 4, 6, 8].includes(n) ? 0x5f9a6e : [5, 7].includes(n) ? 0xc9c9c3 : 'roofgravel';
  K.slab(upperDeck, roof, { mat: roofMat, under: 'bst-plaster', thick: 0.25, edge: false });
  K.polyWalls(poly, roof, roof + 0.65, { mat: facadeMat, thick: 0.2, capMat: reveal, vBase: 0 });
  for (const e of edges) {
    const x = e.a[0] + e.tx * e.L / 2 - e.nx * .074, z = e.a[1] + e.tz * e.L / 2 - e.nz * .074;
    K.box({ x, y: roof + .624, z, w: e.L + .08, h: .066, d: .31, rotY: e.rotY, mat: 0x8d8a83, solid: false });
    K.box({ x, y: roof + .562, z, w: e.L + .03, h: .062, d: .235, rotY: e.rotY, mat: 0x514742, solid: false });
  }
  // Stair penthouse over the core with a steel door and a tank beside it.
  T0.solid(0.5, roof, -4.2, 8.6, 2.7, 4.9, 0xd0ceca); T0.box(0.5, roof + 2.7, -4.2, 8.8, 0.12, 5.1, roofMat === 'roofgravel' ? 0xa9a79f : roofMat);
  T0.panel('bst-door-grey', -2.2, roof + 0.02, -1.74, 0.9, 2.0, 'z+'); T0.panel('bst-louvre', 2.6, roof + 1.5, -1.74, 1.2, 0.6, 'z+');
  T0.cyl(6.9, roof + 0.3, -4.2, 0.95, 1.5, 0xe0d9b8, 14); T0.cyl(6.9, roof + 1.8, -4.2, 0.98, 0.08, 0xc9c2a0, 14);
  for (const [du, dv] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) T0.box(6.9 + du, roof, -4.2 + dv, 0.1, 0.3, 0.1, 0x6d7374);
  for (const [u, v] of [[-W / 2 + 5, -1.8], [W / 2 - 6, -2.7], [W / 2 - 8, -2.7], [-W / 2 + 9, 2.2], [W / 2 - 11, 2.4]]) {
    if (!rectInside(u - 0.7, v - 0.5, u + 0.7, v + 0.5)) continue;
    T0.box(u, roof, v, 1.1, 0.1, 0.7, 0xa8aaa5); T0.box(u, roof + 0.1, v, 1.25, 0.7, 0.85, 0xd8d8d1); T0.panel('bst-shutter', u, roof + 0.21, v + 0.43, 1.05, 0.42, 'z+');
  }
  for (const end of [-1, 1]) {
    const count = n === 3 && end > 0 ? 6 : 3, endU = end * (W / 2 - (n === 1 && end < 0 ? 8 : n === 8 && end > 0 ? 7 : 3));
    for (let j = 0; j < count; j++) {
      const u = endU - end * (j % 3) * 1.1, v = frontAt(u) - 1.2 - Math.floor(j / 3) * 1.1;
      if (!B.inside(u, v)) continue;
      T0.cyl(u, roof, v, 0.05, 3, 0xeeeeea, 6);
      const [px, pz] = B.P(u, v);
      for (let k = 0; k < 1 + j % 3; k++) { const a = angle + k * 2 * PI / 3; K.box({ x: px + Math.sin(a) * .18, y: roof + 1.55, z: pz + Math.cos(a) * .18, w: .3, h: 1.3, d: .1, rotY: a, mat: 0xeeeeea, solid: false }); }
    }
  }
}

function forecourt(B) {
  const { K, T0, n, W, front, angle, rect, entryU, local, P } = B;
  const west = -W / 2 + (n === 1 ? 8 : 0.4), fore = rect(west, front + 0.15, W / 2 - 1, front + 3.8);
  // 1동's forecourt reaches over gotomall's G4 street stair: leave that well open when the mall is built.
  const g4 = [[-312.92, -34.9], [-304.4, -38.09], [-303.1, -34.63], [-311.62, -31.43]];
  const wells = n === 1 && K.phys.support(-308, -34.8, 0.5).y < -0.5 ? [g4] : undefined;
  K.slab(fore, 0.025, { mat: 'bst-pavers', uvRot: angle, thick: 0.06, ceil: false, holes: wells });
  K.hpoly(0x8f8e89, rect(west, front + 2.4, W / 2 - 1, front + 3.0), 0.028, true, wells);
  // Street furniture hugs the building line; the outer 2 m stays a clear walk.
  const benchU = Math.max(-W / 2 + (n === 1 ? 9 : 2.4), -13);
  bench(T0.sub(benchU, front + 0.75, 'z+', 0.025), 1.4);
  for (const u of [entryU - 3.4, entryU + 3.6]) if (u > west + 0.5) {
    const p = T0.sub(u, front + 0.55, 'z+', 0.025);
    p.solid(0, 0, 0, 0.5, 0.45, 0.5, 0x646b5e); plant(p.lift(0.2), 0.9, 0x646b5e);
  }
  // Trade boards put out by the ground-floor shops.
  for (const room of B.floors[1].rooms) if (room.street && (room.seed % 3 === 0 || room.named) && room.kind !== 'bank' && Math.abs(room.sdoor - entryU) > 3) {
    const board = { fastfood: ['KFC', '치킨 · 버거'], convenience: ['GS25', '택배 · ATM'], telecom: ['KT', '휴대폰 상담'], optical: ['리스본 안경', '시력검사'], estate: ['매매 · 전세', '월세 상담'] }[room.kind] || [room.name, '어서 오세요'];
    aFrame(T0.sub(room.sdoor + 1.35, front + 0.55, 'z+', 0.025), board, { bg: '#f3ecd6', fg: '#3a2c24' });
  }
  if (n === 7) {
    // Surface car park between 6동 and 7동 (bp_67). gotomall owns the G12 canopy beside it.
    const [lu, lv] = local([171.5, -233.5]);
    K.slab(rect(lu - 9.5, lv - 9, lu + 9.5, lv + 9), 0.02, { mat: 'asphalt', thick: 0.05, ceil: false });
    for (const side of [-1, 1]) {
      for (let j = 0; j <= 5; j++) T0.box(lu + side * 6.5, 0.024, lv - 6.75 + j * 2.7, 5, 0.008, 0.07, 0xe1dfd4);
      for (let j = 0; j < 5; j++) {
        T0.box(lu + side * 8.6, 0.024, lv - 5.4 + j * 2.7, 0.14, 0.1, 1.7, 0xc9c5b6);
        if ((j + (side > 0 ? 1 : 0)) % 4 === 3) continue;
        const p = P(lu + side * 6.5, lv - 5.4 + j * 2.7);
        K.vehicle({ x: p[0], y: 0.02, z: p[1], kind: 'car', rotY: angle + side * PI / 2, color: [0xe4e4e1, 0x303438, 0xb1b3b3, 0xeeeeea, 0x6c7478][(j + (side > 0 ? 1 : 0)) % 5] });
      }
    }
    T0.sign(['반포쇼핑타운 주차장', '입주 상가 방문 차량'], lu, 2.3, lv - 9.1, 3.2, 0.7, 'z+', { bg: '#1f4f8a', fg: '#ffffff', box: 0.06 });
    for (const du of [-1.5, 1.5]) T0.box(lu + du, 0, lv - 9.1, 0.07, 1.95, 0.07, 0x6d7374);
  }
  { const [x, z] = P(-2.6, front + 2.7); K.person(x, 0.025, z); }
  { const [x, z] = P(9.8, front + 1.7); K.person(x, 0.025, z, { shirt: 0x9e7055 }); }
}

function exterior(B) {
  for (const room of B.floors[1].rooms) if (room.street) shopfront(B, room);
  entrance(B); vertical(B); upperSigns(B); roofs(B); forecourt(B);
}

export const buildFacade = { floorOpenings, endWindow, exterior };
