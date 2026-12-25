// 반포쇼핑타운: furniture and fittings. Every piece is drawn in a Tool frame
// (banpo_shoppingtown-tools.js) with its front toward local z-: pass
// T.sub(x, z, turn) to stand it anywhere in quarter turns. Sizes are ordinary
// Korean catalogue dimensions in metres; none is surveyed on site.
import { EMIT, STEEL, STEEL_DARK, ALU, ALU_DARK, noticeUV } from './banpo_shoppingtown-materials.js';

export const MIRROR = { tex: 'bst-mirror', color: 0xf4fbfb, gloss: 0.9 };
const LEG = 0x3d4245, WHITE = 0xf1f0ea, BLACK = 0x23272a;

// ---- seating ---------------------------------------------------------------
export function chair(T, o = {}) {
  const { color = 0x4e5a5a, kind = 'office', frame = LEG } = o;
  if (kind === 'stool') {
    T.cyl(0, 0.02, 0, 0.16, 0.03, frame, 10); T.cyl(0, 0.05, 0, 0.025, 0.40, frame, 6);
    T.cyl(0, 0.45, 0, 0.18, 0.06, color, 12); T.block(0, 0, 0, 0.34, 0.5, 0.34); return;
  }
  const sw = kind === 'waiting' ? 0.50 : 0.44, sd = 0.44;
  T.box(0, 0.42, 0, sw, 0.06, sd, color);
  if (kind === 'office') {
    T.cyl(0, 0.05, 0, 0.03, 0.37, STEEL_DARK, 6);
    for (const [dx, dz] of [[0.24, 0], [-0.24, 0], [0, 0.24], [0, -0.24]]) T.box(dx / 2, 0.03, dz / 2, Math.abs(dx) + 0.04, 0.03, Math.abs(dz) + 0.04, BLACK);
    T.box(0, 0.56, 0.21, sw - 0.04, 0.42, 0.05, color); T.box(0, 0.46, 0.21, 0.05, 0.12, 0.03, BLACK);
  } else {
    for (const dx of [-sw / 2 + 0.03, sw / 2 - 0.03]) for (const dz of [-sd / 2 + 0.03, sd / 2 - 0.03]) T.box(dx, 0, dz, 0.03, 0.42, 0.03, frame);
    T.box(0, 0.58, sd / 2 - 0.02, sw, 0.30, 0.035, color);
    for (const dx of [-sw / 2 + 0.03, sw / 2 - 0.03]) T.box(dx, 0.48, sd / 2 - 0.02, 0.03, 0.12, 0.03, frame);
  }
  T.block(0, 0, 0.02, sw, 0.5, sd);
}
// Linked waiting seats, n places, backs to z+.
export function seatRow(T, n = 3, color = 0x6f8f8a) {
  const w = n * 0.56;
  T.box(0, 0.36, 0.02, w, 0.05, 0.08, STEEL_DARK);
  for (const dx of [-w / 2 + 0.2, w / 2 - 0.2]) { T.box(dx, 0, 0.02, 0.05, 0.36, 0.05, STEEL_DARK); T.box(dx, 0, 0.02, 0.07, 0.03, 0.5, STEEL_DARK); }
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.28 + i * 0.56;
    T.box(x, 0.41, 0, 0.5, 0.05, 0.46, color); T.box(x, 0.50, 0.24, 0.5, 0.36, 0.045, color);
  }
  T.block(0, 0, 0.03, w, 0.5, 0.5);
}
export function sofa(T, w = 1.8, color = 0x5b5148, o = {}) {
  const d = o.d ?? 0.82;
  T.box(0, 0.05, 0, w, 0.17, d, o.base ?? 0x2e2b28); T.box(0, 0.22, -0.04, w - 0.3, 0.2, d - 0.14, color);
  T.box(0, 0.22, d / 2 - 0.1, w, 0.56, 0.2, color);
  for (const dx of [-w / 2 + 0.09, w / 2 - 0.09]) T.box(dx, 0.22, -0.02, 0.18, 0.36, d - 0.04, color);
  const n = Math.max(1, Math.round((w - 0.36) / 0.7));
  for (let i = 1; i < n; i++) T.box(-w / 2 + 0.18 + i * (w - 0.36) / n, 0.42, -0.05, 0.012, 0.005, d - 0.3, 0x2b2622);
  T.block(0, 0, 0, w, 0.6, d);
}
export function bench(T, w = 1.4, top = 'bst-oak') {
  T.box(0, 0.40, 0, w, 0.05, 0.38, top);
  for (const dx of [-w / 2 + 0.12, w / 2 - 0.12]) { T.box(dx, 0, 0, 0.04, 0.40, 0.32, LEG); T.box(dx, 0, 0, 0.06, 0.02, 0.36, LEG); }
  T.block(0, 0, 0, w, 0.45, 0.38);
}

// ---- tables and desks ------------------------------------------------------
export function table(T, w = 1.2, d = 0.75, o = {}) {
  const { h = 0.72, top = 'bst-oak', leg = LEG, thick = 0.04, pedestal = false } = o;
  T.box(0, h - thick, 0, w, thick, d, top);
  if (pedestal) { T.cyl(0, 0.03, 0, 0.05, h - thick - 0.03, leg, 8); T.box(0, 0, 0, Math.min(0.5, w * 0.6), 0.03, Math.min(0.5, d * 0.6), leg); }
  else for (const dx of [-w / 2 + 0.05, w / 2 - 0.05]) for (const dz of [-d / 2 + 0.05, d / 2 - 0.05]) T.box(dx, 0, dz, 0.04, h - thick, 0.04, leg);
  T.block(0, 0.3, 0, w, h - 0.3, d);
}
export function roundTable(T, r = 0.5, o = {}) {
  const { h = 0.72, top = 'bst-oak', leg = LEG } = o;
  T.cyl(0, h - 0.04, 0, r, 0.04, top, 18); T.cyl(0, 0.03, 0, 0.045, h - 0.07, leg, 8); T.cyl(0, 0, 0, r * 0.55, 0.03, leg, 12);
  T.block(0, 0.3, 0, r * 1.5, h - 0.3, r * 1.5);
}
export function monitor(T, x = 0, h = 0.72, z = 0, size = 0.52) {
  T.box(x, h, z + 0.02, 0.2, 0.012, 0.16, BLACK); T.box(x, h + 0.01, z + 0.04, 0.035, 0.11, 0.03, BLACK);
  T.box(x, h + 0.11, z + 0.03, size, size * 0.6, 0.025, BLACK);
  T.panel('bst-screen', x, h + 0.125, z + 0.016, size - 0.03, size * 0.6 - 0.03, 'z-');
}
// Office desk seen from the sitter's side (sitter at z-).
export function desk(T, w = 1.4, o = {}) {
  const { top = 0xd9d3c4, d = 0.7, screen = true, papers = true, drawer = true, modesty = 0x9da3a3 } = o;
  T.box(0, 0.70, 0, w, 0.03, d, top);
  for (const dx of [-w / 2 + 0.02, w / 2 - 0.02]) T.box(dx, 0, 0, 0.03, 0.70, d - 0.06, modesty);
  T.box(0, 0.32, d / 2 - 0.04, w - 0.06, 0.36, 0.02, modesty);
  if (drawer) { T.box(w / 2 - 0.25, 0.08, 0.02, 0.40, 0.56, d - 0.12, 0xb8bcbb); for (let k = 0; k < 3; k++) T.box(w / 2 - 0.25, 0.14 + k * 0.18, -d / 2 + 0.075, 0.14, 0.015, 0.012, STEEL_DARK); }
  if (screen) { monitor(T, -0.1, 0.73, 0.12); T.box(-0.1, 0.73, -0.14, 0.38, 0.015, 0.13, 0xd9d9d4); T.box(0.24, 0.73, -0.12, 0.06, 0.02, 0.10, BLACK); }
  if (papers) { T.box(-w / 2 + 0.22, 0.73, -0.05, 0.22, 0.03, 0.30, 0xf3f0e4); T.box(-w / 2 + 0.22, 0.76, -0.05, 0.21, 0.012, 0.29, 0xb9c9d6); }
  T.block(0, 0, 0, w, 0.75, d);
}
export function counter(T, w = 2.4, o = {}) {
  const { h = 1.05, d = 0.6, front = 'bst-oak', top = 0xe9e5da, kick = 0x3a3d3f, raised = true } = o;
  T.box(0, 0, 0, w, 0.08, d - 0.06, kick);
  T.box(0, 0.08, 0, w, (raised ? 0.72 : h) - 0.12, d, front, { skip: ['top', 'bottom'] });
  T.box(0, (raised ? 0.72 : h) - 0.04, 0, w + 0.04, 0.04, d + 0.04, top);
  if (raised) { T.box(0, 0.72, -d / 2 + 0.1, w, h - 0.72 - 0.03, 0.16, front, { skip: ['bottom'] }); T.box(0, h - 0.03, -d / 2 + 0.1, w + 0.04, 0.03, 0.24, top); }
  T.block(0, 0, 0, w, h, d);
}
export function pos(T, x = 0, h = 1.05, z = 0) {
  T.box(x, h, z, 0.34, 0.09, 0.36, 0x33383b); T.box(x, h + 0.09, z + 0.1, 0.30, 0.22, 0.03, BLACK);
  T.panel('bst-screen', x, h + 0.10, z + 0.083, 0.27, 0.19, 'z-'); T.box(x + 0.26, h, z - 0.02, 0.10, 0.14, 0.16, 0x4a5053);
}

// ---- storage and display ---------------------------------------------------
// Open shelving against a wall (back at z+). Each shelf row carries one printed
// strip of goods instead of dozens of loose boxes.
export function shelving(T, w = 1.8, o = {}) {
  const { h = 2.0, d = 0.38, rows = 5, body = 0xe6e2d6, goods = 'bst-goods', tint, back = true, base = 0.12 } = o;
  if (back) T.box(0, 0, d / 2 - 0.012, w, h, 0.024, body);
  for (const dx of [-w / 2 + 0.015, w / 2 - 0.015]) T.box(dx, 0, 0, 0.03, h, d, body);
  T.box(0, 0, 0, w, base, d - 0.02, body);
  const gap = (h - base - 0.03) / rows;
  for (let r = 0; r < rows; r++) {
    const y = base + r * gap;
    T.box(0, y, 0, w - 0.06, 0.025, d - 0.02, body, { skip: ['bottom'] });
    if (goods) {
      const gh = Math.min(gap - 0.07, 0.34), u0 = (r * 0.37) % 1, span = Math.min(1, w / 2.4);
      T.panel(tint ? { tex: goods, color: tint } : goods, 0, y + 0.027, -d / 2 + 0.07, w - 0.08, gh, 'z-', [[u0, 0], [u0 + span, 0], [u0 + span, 1], [u0, 1]]);
      T.box(0, y + 0.027, 0.03, w - 0.1, gh * 0.82, d - 0.22, tint ?? { tex: goods, color: 0xd9d6cc }, { skip: ['bottom'] });
    }
  }
  T.box(0, h - 0.03, 0, w, 0.03, d, body);
  T.block(0, 0, 0, w, h, d);
}
export function gondola(T, w = 2.4, o = {}) {
  // Free-standing double-sided supermarket shelf, long axis along x.
  const { h = 1.5, rows = 4, body = 0xeceae2 } = o;
  T.box(0, 0, 0, w, 0.14, 0.86, body); T.box(0, 0.14, 0, w, h - 0.14, 0.04, body);
  for (let r = 0; r < rows; r++) {
    const y = 0.14 + r * (h - 0.2) / rows, gh = Math.min(0.3, (h - 0.2) / rows - 0.06);
    for (const s of [-1, 1]) {
      T.box(0, y, s * 0.22, w, 0.022, 0.40, body);
      const u0 = (r * 0.29 + (s > 0 ? 0.5 : 0)) % 1;
      T.panel('bst-goods', 0, y + 0.024, s * 0.40, w - 0.04, gh, s < 0 ? 'z-' : 'z+', [[u0, 0], [u0 + 1, 0], [u0 + 1, 1], [u0, 1]]);
      T.box(0, y + 0.024, s * 0.22, w - 0.06, gh * 0.8, 0.30, { tex: 'bst-goods', color: 0xe2dfd6 }, { skip: ['bottom'] });
    }
  }
  T.block(0, 0, 0, w, h, 0.86);
}
export function fileCabinet(T, w = 0.9, h = 1.8, col = 0xb9bdb8) {
  T.box(0, 0, 0, w, h, 0.42, col);
  const n = Math.round(h / 0.45);
  for (let k = 0; k < n; k++) { T.box(0, 0.03 + k * h / n, -0.215, w - 0.04, h / n - 0.03, 0.01, 0xc9cdc8); T.box(0, 0.03 + (k + 0.62) * h / n, -0.225, 0.16, 0.02, 0.014, STEEL_DARK); }
  T.block(0, 0, 0, w, h, 0.42);
}
export function locker(T, cols = 4, h = 1.8, col = 0x9fb0b4) {
  const w = cols * 0.3;
  T.box(0, 0.06, 0, w, h - 0.06, 0.45, col); T.box(0, 0, 0, w - 0.04, 0.06, 0.4, 0x3d4244);
  for (let c = 0; c < cols; c++) for (let r = 0; r < 3; r++) {
    const x = -w / 2 + 0.15 + c * 0.3, y = 0.09 + r * (h - 0.1) / 3;
    T.box(x, y, -0.23, 0.27, (h - 0.1) / 3 - 0.03, 0.008, 0xb3c2c6); T.box(x + 0.09, y + 0.3, -0.238, 0.02, 0.05, 0.01, STEEL_DARK);
  }
  T.block(0, 0, 0, w, h, 0.45);
}
// Glass counter showcase (jewellery, eyewear, rice cakes): viewer at z-.
export function showcase(T, w = 1.5, o = {}) {
  const { h = 0.95, d = 0.6, base = 0xe7e2d4, frame = ALU, lit = true, trays = 0xf4f1e8, items } = o;
  T.box(0, 0, 0, w, 0.55, d, base); T.box(0, 0, 0, w + 0.01, 0.07, d + 0.01, 0x3b3f41);
  T.box(0, 0.55, 0, w - 0.04, 0.02, d - 0.04, trays);
  T.box(0, 0.57, 0, w, h - 0.57, d, { tex: 'glass', color: 0xdfeceb });
  for (const dx of [-w / 2, w / 2]) for (const dz of [-d / 2, d / 2]) T.box(dx, 0.55, dz, 0.022, h - 0.55, 0.022, frame);
  T.box(0, h - 0.012, 0, w + 0.02, 0.024, d + 0.02, frame, { skip: ['bottom'] });
  if (lit) T.box(0, h - 0.04, -d / 2 + 0.06, w - 0.1, 0.018, 0.03, EMIT.day);
  if (items) items(T, w, d);
  T.block(0, 0, 0, w, h, d);
}
// Upright glass-door cooler with drinks.
export function cooler(T, doors = 2, o = {}) {
  const w = doors * 0.62, h = o.h ?? 2.0, body = o.body ?? 0xe9ecec;
  T.box(0, 0, 0.02, w, h, 0.66, body); T.box(0, h - 0.24, -0.325, w, 0.22, 0.02, o.header ?? 0x2f6f9f);
  for (let i = 0; i < doors; i++) {
    const x = -w / 2 + 0.31 + i * 0.62;
    T.box(x, 0.16, -0.30, 0.56, h - 0.44, 0.02, 0x20282b);
    for (let r = 0; r < 5; r++) {
      const u0 = (i * 0.31 + r * 0.17) % 1;
      T.panel('bst-goods', x, 0.19 + r * (h - 0.5) / 5, -0.312, 0.52, (h - 0.5) / 5 - 0.07, 'z-', [[u0, 0], [u0 + .3, 0], [u0 + .3, 1], [u0, 1]]);
      T.box(x, 0.17 + r * (h - 0.5) / 5, -0.314, 0.54, 0.02, 0.01, 0xd7dcdb);
    }
    T.box(x, 0.16, -0.325, 0.56, h - 0.44, 0.012, { tex: 'glass', color: 0xcfe2e6 });
    T.box(x + 0.24, 0.8, -0.34, 0.02, 0.5, 0.025, STEEL);
  }
  T.box(0, h - 0.30, -0.31, w - 0.06, 0.02, 0.03, EMIT.cool);
  T.block(0, 0, 0.02, w, h, 0.66);
}
// Open refrigerated case (banchan, meat, fish): slanted look from stacked shelves.
export function deliCase(T, w = 1.8, o = {}) {
  const { body = 0xe9ebe8, trim = 0x8f2f2a, glow = EMIT.day, palette = [0xb9482f, 0x7c9a4a, 0xe2c27a, 0xd98a3a, 0xf0e6d0], h = 1.25 } = o;
  T.box(0, 0, 0, w, 0.62, 0.78, body); T.box(0, 0, -0.01, w + 0.01, 0.1, 0.78, 0x3a3e40); T.box(0, 0.56, -0.38, w, 0.07, 0.03, trim);
  T.box(0, 0.62, 0.05, w - 0.05, 0.02, 0.6, 0xdfe3e1);
  const n = Math.max(2, Math.round(w / 0.3));
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const x = -w / 2 + (i + 0.5) * w / n, col = palette[(i * 3 + j * 2) % palette.length];
    T.box(x, 0.64 + j * 0.05, -0.12 + j * 0.27, w / n - 0.03, 0.045, 0.24, WHITE); T.box(x, 0.685 + j * 0.05, -0.12 + j * 0.27, w / n - 0.07, 0.03, 0.2, col);
  }
  T.box(0, 0.64, -0.36, w, h - 0.66, 0.012, { tex: 'glass', color: 0xdcebea });
  T.box(0, h - 0.03, -0.1, w, 0.03, 0.56, body); T.box(0, h - 0.05, -0.2, w - 0.1, 0.02, 0.04, glow);
  for (const dx of [-w / 2 + 0.012, w / 2 - 0.012]) T.box(dx, 0.62, 0, 0.024, h - 0.62, 0.74, { tex: 'glass', color: 0xdcebea });
  T.block(0, 0, 0, w, h, 0.78);
}
// Garment rail with clothes, long axis along x.
export function garmentRail(T, w = 1.6, o = {}) {
  const { h = 1.55, palette = [0x2f3b52, 0xd8cfbd, 0x7d5a4a, 0x9aa7a1, 0x3d3f44, 0xb9c2cf, 0x8c3b35], long = 0.9, wall = false } = o;
  T.box(0, h, 0, w, 0.025, 0.025, STEEL);
  if (!wall) for (const dx of [-w / 2, w / 2]) { T.box(dx, 0.03, 0, 0.03, h, 0.03, STEEL); T.box(dx, 0, 0, 0.04, 0.03, 0.5, STEEL); }
  const n = Math.floor((w - 0.1) / 0.09);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.08 + i * (w - 0.16) / Math.max(1, n - 1), len = long * (0.72 + ((i * 7) % 5) * 0.07);
    T.box(x, h - 0.08 - len, 0, 0.055, len, 0.42, palette[(i * 5 + (i >> 2)) % palette.length], { skip: ['bottom'] });
    T.box(x, h - 0.08, 0, 0.012, 0.08, 0.3, 0x8a8d8a, { skip: ['top', 'bottom'] });
  }
  if (!wall) T.block(0, 0, 0, w, h, 0.45);
}

// ---- appliances and small fittings -----------------------------------------
export function plant(T, size = 1.2, pot = 0x4a4f4c) {
  T.cyl(0, 0, 0, 0.17, 0.30, pot, 10); T.cyl(0, 0.28, 0, 0.15, 0.025, 0x3b2b20, 10);
  T.box(0, 0.3, 0, 0.03, size * 0.45, 0.03, 0x5d5236);
  const greens = [0x2f5d3a, 0x44704a, 0x5c8253, 0x3a6844];
  const n = Math.round(6 + size * 4);
  for (let j = 0; j < n; j++) {
    const t = j * 2.4, r = 0.10 + (j % 3) * 0.07, y = 0.36 + j * (size - 0.45) / n;
    T.box(Math.sin(t) * r, y, Math.cos(t) * r, 0.26 - j * 0.008, 0.10, 0.16, greens[j % 4]);
    T.box(Math.cos(t) * r * 0.8, y + 0.05, Math.sin(t) * r * 0.8, 0.14, 0.09, 0.24 - j * 0.006, greens[(j + 2) % 4]);
  }
  T.block(0, 0, 0, 0.36, Math.min(size, 1.2), 0.36);
}
export function waterDispenser(T) {
  T.box(0, 0, 0, 0.32, 1.0, 0.34, WHITE); T.box(0, 0.62, -0.175, 0.26, 0.26, 0.012, 0x3c4347);
  for (const [dx, c] of [[-0.06, 0xc94a3f], [0.06, 0x3f78c9]]) T.box(dx, 0.76, -0.19, 0.035, 0.05, 0.03, c);
  T.box(0, 0.56, -0.2, 0.24, 0.015, 0.1, STEEL_DARK);
  T.cyl(0, 1.0, 0, 0.13, 0.34, { tex: 'glass', color: 0xbfe0ee }, 12); T.cyl(0, 1.34, 0, 0.05, 0.05, 0x6fa8cf, 8);
  T.block(0, 0, 0, 0.34, 1.3, 0.36);
}
export function vending(T, o = {}) {
  const { body = 0xc8362e, label = '음료', w = 1.0 } = o;
  T.box(0, 0, 0, w, 1.83, 0.72, body); T.box(-0.12, 0.62, -0.365, w - 0.34, 1.08, 0.012, 0x1e2326);
  for (let r = 0; r < 3; r++) {
    const u0 = r * 0.31;
    T.panel('bst-goods', -0.12, 0.70 + r * 0.33, -0.373, w - 0.4, 0.22, 'z-', [[u0, 0], [u0 + .4, 0], [u0 + .4, 1], [u0, 1]]);
    T.box(-0.12, 0.66 + r * 0.33, -0.374, w - 0.38, 0.03, 0.006, EMIT.day);
  }
  T.box(w / 2 - 0.13, 0.9, -0.365, 0.16, 0.5, 0.014, 0x2f3437); T.box(w / 2 - 0.13, 1.22, -0.376, 0.08, 0.05, 0.006, EMIT.amber);
  T.box(-0.1, 0.16, -0.365, w - 0.4, 0.2, 0.014, 0x23282b);
  T.sign(label, -0.12, 1.75, -0.36, w - 0.36, 0.11, 'z-', { bg: null, fg: '#ffffff' });
  T.block(0, 0, 0, w, 1.83, 0.72);
}
export function atm(T, label = 'ATM') {
  T.box(0, 0, 0.05, 0.62, 1.35, 0.7, 0xdfe2e2); T.box(0, 1.35, 0.1, 0.62, 0.42, 0.6, 0xdfe2e2);
  T.box(0, 0.86, -0.31, 0.5, 0.05, 0.14, 0x34393c); T.box(0, 1.02, -0.3, 0.40, 0.30, 0.02, BLACK); T.panel('bst-screen', 0, 1.035, -0.312, 0.37, 0.27, 'z-');
  T.box(0.18, 0.93, -0.32, 0.1, 0.03, 0.08, STEEL_DARK); T.box(-0.14, 0.72, -0.305, 0.22, 0.03, 0.01, BLACK);
  T.sign(label, 0, 1.63, -0.205, 0.5, 0.16, 'z-', { bg: '#185788', fg: '#ffffff' });
  T.block(0, 0, 0.05, 0.62, 1.77, 0.7);
}
export function bin(T, col = 0x6c7a80, h = 0.62) {
  T.box(0, 0, 0, 0.32, h, 0.32, col); T.box(0, h, 0, 0.34, 0.03, 0.34, 0x30363a); T.box(0, h - 0.14, -0.165, 0.2, 0.07, 0.006, BLACK);
}
export function umbrellaStand(T) {
  for (const dx of [-0.2, 0.2]) for (const dz of [-0.12, 0.12]) T.box(dx, 0, dz, 0.02, 0.55, 0.02, STEEL);
  T.box(0, 0.54, 0, 0.44, 0.02, 0.28, STEEL, { skip: ['bottom'] }); T.box(0, 0.02, 0, 0.44, 0.03, 0.28, 0x4b5154);
  for (const [dx, c] of [[-0.12, 0x2d3d6b], [0.02, 0x30332f], [0.13, 0x8f3b3b]]) T.box(dx, 0.05, 0, 0.035, 0.78, 0.035, c);
}
// Wall TV / menu screen: centre at the tool origin, mounted on the wall at z+.
export function wallScreen(T, w = 1.1, h = 1.5, tex = 'bst-screen') {
  T.box(0, h, 0, w, w * 0.58, 0.05, BLACK); T.panel(tex, 0, h + 0.02, -0.027, w - 0.04, w * 0.58 - 0.04, 'z-');
}
export function wallClock(T, h = 2.15) {
  T.box(0, h - 0.16, 0, 0.32, 0.32, 0.02, 0x2b2f31); T.box(0, h - 0.145, -0.012, 0.29, 0.29, 0.004, WHITE);
  T.box(0, h - 0.01, -0.016, 0.012, 0.11, 0.003, BLACK); T.box(0.04, h - 0.006, -0.016, 0.09, 0.012, 0.003, BLACK);
}
export function airCon(T, h = 2.3, w = 0.9) {
  T.box(0, h, 0, w, 0.29, 0.22, WHITE); T.box(0, h + 0.015, -0.112, w - 0.06, 0.05, 0.006, 0xc9cdca); T.box(w / 2 - 0.08, h + 0.2, -0.112, 0.04, 0.012, 0.006, 0x58c06a);
}
export function standAirCon(T) {
  T.box(0, 0, 0, 0.5, 1.85, 0.38, WHITE); T.box(0, 1.38, -0.192, 0.44, 0.34, 0.008, 0x5f666a);
  for (let k = 0; k < 6; k++) T.box(0, 1.41 + k * 0.05, -0.198, 0.4, 0.012, 0.006, 0xd6d9d6);
  T.box(0, 1.14, -0.192, 0.16, 0.08, 0.008, 0x2c3134); T.block(0, 0, 0, 0.5, 1.85, 0.38);
}
// Ceiling fixtures: the tool's h is measured from the floor, pass the ceiling height.
export function troffer(T, x, ch, z, w = 1.2, d = 0.6, tone = EMIT.day) {
  T.box(x, ch - 0.035, z, w, 0.035, d, 0xdfe0da, { skip: ['top'] });
  T.box(x, ch - 0.042, z, w - 0.08, 0.008, d - 0.08, tone, { skip: ['top'] });
  if (d > 0.4) T.box(x, ch - 0.05, z, w - 0.08, 0.012, 0.03, 0xdfe0da);
}
export function tubeLight(T, x, ch, z, len = 1.25, alongX = true, tone = EMIT.day) {
  const w = alongX ? len : 0.14, d = alongX ? 0.14 : len;
  T.box(x, ch - 0.06, z, w, 0.06, d, 0xd8dad5, { skip: ['top'] });
  for (const o of [-0.035, 0.035]) T.box(x + (alongX ? 0 : o), ch - 0.085, z + (alongX ? o : 0), alongX ? len - 0.08 : 0.028, 0.028, alongX ? 0.028 : len - 0.08, tone);
}
export function downlight(T, x, ch, z, tone = EMIT.warm, r = 0.075) {
  T.cyl(x, ch - 0.02, z, r + 0.02, 0.02, 0xd9dad5, 10); T.cyl(x, ch - 0.028, z, r, 0.01, tone, 10);
}
export function pendant(T, x, ch, z, drop = 0.6, shade = 0x2d3133, tone = EMIT.warm, r = 0.16) {
  T.box(x, ch - drop, z, 0.012, drop, 0.012, 0x2a2d2f); T.cyl(x, ch - drop - 0.16, z, r, 0.16, shade, 12, { caps: false });
  T.cyl(x, ch - drop - 0.01, z, r * 0.5, 0.012, shade, 10); T.cyl(x, ch - drop - 0.15, z, r * 0.55, 0.05, tone, 8);
}
// Fire services seen in every corridor.
export function extinguisher(T) {
  T.cyl(0, 0.04, 0, 0.075, 0.42, 0xc4302a, 10); T.cyl(0, 0.46, 0, 0.03, 0.07, 0x2d3133, 8); T.box(0.05, 0.5, 0, 0.12, 0.02, 0.03, 0x2d3133);
  T.box(0, 0, 0, 0.2, 0.04, 0.2, 0xb52a25); T.sign('소화기', 0, 1.25, 0.09, 0.26, 0.1, 'z-', { bg: '#c4302a', fg: '#ffffff' });
}
export function hydrant(T) {
  // Recessed indoor hydrant cabinet with lamp and alarm bell, flat on the wall at z+.
  T.box(0, 0.55, 0, 0.72, 1.25, 0.06, 0xb9302a); T.box(0, 0.6, -0.031, 0.62, 0.86, 0.004, 0xc9453d);
  T.sign('소화전', 0, 1.62, -0.03, 0.5, 0.13, 'z-', { bg: null, fg: '#ffffff' });
  T.cyl(0, 1.92, -0.02, 0.05, 0.05, 0xd8362f, 10); T.box(0.22, 1.0, -0.04, 0.03, 0.12, 0.02, STEEL);
  T.cyl(0, 2.1, -0.02, 0.075, 0.05, 0xb62f29, 12);
}
export function exitSign(T, x, h, z, dir = 'z-', text = '비상구') {
  // Hung from the ceiling on a short rod, lit box readable from both sides.
  const S = T.sub(x, z, dir);
  S.box(0, h - 0.11, 0, 0.42, 0.2, 0.05, 0xe9f3ec); S.box(0, h + 0.09, 0, 0.02, 0.16, 0.02, 0x8a8f90);
  S.sign(text, 0, h, 0, 0.38, 0.16, 'z-', { bg: '#1f8a5b', fg: '#ffffff', twoSided: true, offset: 0.027 });
}
// A framed pin board with printed notices from the atlas.
export function noticeBoard(T, w = 1.5, h = 0.95, y = 1.05, sheets = [0, 1, 3], frame = 'bst-oak') {
  T.box(0, y - 0.03, 0, w + 0.06, h + 0.06, 0.03, frame); T.box(0, y, -0.016, w, h, 0.004, 0x6d8a6a);
  const n = Math.min(sheets.length, Math.floor(w / 0.36));
  for (let i = 0; i < n; i++) {
    const sw = Math.min(0.32, h * 0.44), x = -w / 2 + (i + 0.5) * w / n;
    T.panel('bst-notices', x, y + h / 2 - sw * 0.62 + ((i * 7) % 3) * 0.02, -0.022, sw, sw * 1.24, 'z-', noticeUV(sheets[i]));
    T.cyl(x, y + h / 2 + sw * 0.56, -0.024, 0.012, 0.012, [0xc43b34, 0x2f6fb0, 0xe2b93b][i % 3], 6);
  }
}
export function poster(T, sheet, w = 0.42, y = 1.25) { T.panel('bst-notices', 0, y, -0.006, w, w * 1.24, 'z-', noticeUV(sheet)); }
export function mirror(T, w = 0.7, h = 1.3, y = 0.75, frame = 0x2b2f31) {
  T.box(0, y - 0.03, 0, w + 0.06, h + 0.06, 0.03, frame); T.panel(MIRROR, 0, y, -0.017, w, h, 'z-');
}
export function whiteboard(T, w = 2.4, y = 0.9, green = false) {
  T.box(0, y - 0.03, 0, w + 0.06, 1.26, 0.03, ALU);
  if (green) T.panel('bst-greenboard', 0, y, -0.017, w, 1.2, 'z-'); else T.box(0, y, -0.016, w, 1.2, 0.004, 0xf7f8f5);
  T.box(0, y - 0.05, -0.05, w, 0.02, 0.08, ALU);
  for (const [dx, c] of [[-0.3, 0x2b4fa0], [-0.2, 0xc0392b], [-0.1, 0x222222]]) T.box(dx, y - 0.03, -0.06, 0.07, 0.018, 0.018, c);
  T.box(0.25, y - 0.03, -0.06, 0.12, 0.03, 0.05, 0x5b6468);
}
// Roll-up or folding items kept short on purpose: door mat, floor sign.
export function doorMat(T, w = 1.4, d = 0.8, col = 0x5a4a3f) { T.box(0, 0.005, 0, w, 0.012, d, 'bst-rubber'); T.box(0, 0.018, 0, w - 0.12, 0.004, d - 0.12, col); }
export function aFrame(T, lines, o = {}) {
  const { bg = '#f3ecd6', fg = '#3a2c24', w = 0.5, h = 0.85 } = o;
  T.box(0, 0, 0, w, 0.03, 0.4, 0x2d3133); T.box(0, 0.03, 0, w, h, 0.03, 0x2d3133);
  T.sign(lines, 0, 0.05 + h / 2, -0.016, w - 0.06, h - 0.08, 'z-', { bg, fg }); T.sign(lines, 0, 0.05 + h / 2, 0.016, w - 0.06, h - 0.08, 'z+', { bg, fg });
}
export function stanchions(T, n = 3, gap = 1.2) {
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * gap; T.cyl(x, 0, 0, 0.16, 0.03, STEEL_DARK, 12); T.cyl(x, 0.03, 0, 0.025, 0.9, STEEL, 8); T.cyl(x, 0.93, 0, 0.04, 0.04, STEEL_DARK, 8); }
  T.box(0, 0.86, 0, (n - 1) * gap, 0.05, 0.012, 0x8f2f2f);
}
export function crate(T, rows = 3, cols = [0x205e9f, 0x236351, 0xc29a2f, 0xb1322b]) {
  for (let r = 0; r < rows; r++) {
    const y = r * 0.27, c = cols[r % cols.length];
    T.box(0, y, 0, 0.52, 0.03, 0.38, c);
    for (const dz of [-0.18, 0.18]) T.box(0, y + 0.03, dz, 0.52, 0.22, 0.022, c, { skip: ['bottom'] });
    for (const dx of [-0.25, 0.25]) T.box(dx, y + 0.03, 0, 0.022, 0.22, 0.34, c, { skip: ['bottom'] });
    if (r === rows - 1) for (const dx of [-0.14, 0, 0.14]) for (const dz of [-0.09, 0.09]) T.cyl(dx, y + 0.04, dz, 0.032, 0.26, 0x3c6a3d, 6);
  }
  T.block(0, 0, 0, 0.52, rows * 0.27, 0.38);
}
export const COLORS = { LEG, WHITE, BLACK, STEEL, STEEL_DARK, ALU, ALU_DARK };
