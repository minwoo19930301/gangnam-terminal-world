// 10F baby aisle, at the sales floors marked in the branch plan. The
// rounded storefront and warm fluting follow the public 2022 aisle footage.
// Fixture dimensions, fabric colours and inventory are illustrative.
import { displayFrame } from './shinsegae-tailoring.js';

const white = 0xf6f0e5,
  bronze = { tex: 'metal', color: 0xb99970 },
  light = { tex: 'emit', color: 0xfff3da },
  pale = { tex: 'ssg_gallery_panel', color: 0xfff3df },
  fluted = { tex: 'ssg_gallery_reed', color: 0xf9ede1 };
const black = 0x3a3a36;
const round = Array.from({ length: 10 }, (_, i) => [Math.cos(i * Math.PI / 5), Math.sin(i * Math.PI / 5)]);
const stitch = [
  [-0.76, -1], [0.76, -1], [1, -0.64], [1, 0.64],
  [0.76, 1], [-0.76, 1], [-1, 0.64], [-1, -0.64],
];

// Tangent arcs with solid returns so the lightwell reads at a grazing angle.
function portal(K, P, ctx, B, trim, high) {
  const { ST, y, Wf: W } = ctx;
  const h = high ? 3.035 : 2.964;
  const R = 0.384, width = 0.122, contact = h - R;
  for (const side of [-1, 1]) {
    const x = side < 0 ? 0.548 : W - 0.548;
    B(x - side * 0.132, 0.453, 0.28, 0.486, 0.026, 3.671, fluted);
    B(x - side * 0.132, 0.457, 0.306, 0.507, 0.024, 0.118, bronze);
    B(x + side * width / 2, 0.47, width, 0.406, 0.028, contact - 0.028, trim);
    B(x - side * 0.018, 0.518, 0.056, 0.287, 0.029, contact - 0.029, white);
    const { panel, point } = displayFrame(K, P, ST, y, x - side * R, 0.267, 1, 0);
    const p = (index, radius, d) => {
      const angle = Math.PI * index / 18;
      return point(side * radius * Math.cos(angle), contact + radius * Math.sin(angle), d);
    };
    for (let i = 0; i < 9; i++) {
      const L = i + (side < 0 ? 1 : 0), U = i + 1 - (side < 0 ? 1 : 0);
      const a = (r, d) => p(L, r, d), b = (r, d) => p(U, r, d);
      const outer = R + width;
      panel(trim, a(R, 0), a(outer, 0), b(outer, 0), b(R, 0));
      panel(trim, a(R, 0.406), b(R, 0.406), b(outer, 0.406), a(outer, 0.406));
      panel(trim, a(R, 0), b(R, 0), b(R, 0.406), a(R, 0.406));
      panel(pale, a(outer, 0), a(outer, 0.406), b(outer, 0.406), b(outer, 0));
    }
  }
  B(W / 2, 0.47, W - 1.096 - 2 * R, 0.406, h, width, trim);
  B(W / 2, 0.577, W - 1.152 - 2 * R, 0.125, h - 0.012, 0.028, light);
  B(W / 2, 0.495, W - 0.774, 0.441, h + width, 3.697 - h - width, pale);
  B(W / 2, 0.431, W - 0.432, 0.414, 3.697, 0.211, fluted);
}

// A four-panel sun hood and edge binding sit on top of the retained local
// stroller model. Match the asset's axle line before angling the platform.
function buggy(K, P, ctx, shopDisplay, a, b, base, turn, colour, scale) {
  const { y, ST } = ctx;
  const c = Math.cos(turn), s = Math.sin(turn);
  const turnAt = (u, v) => ST(a + c * (u - a) - s * (v - b), b + s * (u - a) + c * (v - b));
  shopDisplay('stroller', a, b, y + base, turnAt, scale);
  const { panel, point, loft } = displayFrame(K, P, ST, y + base, a, b, scale, turn);
  const p = (k, j, extra = 0) => {
    const t = k * Math.PI / 10,
      angle = -0.39 + 0.366 * j,
      stretch = Math.sin(t);
    return point(
      (0.248 + extra) * Math.cos(t),
      0.754 + (0.309 + extra) * stretch * Math.cos(angle) + 0.065 * Math.cos(angle),
      0.14 - (0.261 + 0.061 * stretch + extra) * Math.sin(angle),
    );
  };
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 5; j++) {
      panel(colour, p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
      for (const k of j === 4 ? [4, 5] : [j])
        panel(k === 5 ? black : 0xc8bbaa, p(i, k, 0.006), p(i + 1, k, 0.006), p(i + 1, k + 0.046, 0.006), p(i, k + 0.046, 0.006));
    }
    panel(black, p(i, 5), p(i + 1, 5), p(i + 1, 5, -0.018), p(i, 5, -0.018));
  }
  loft(stitch, [
    [0.255, 0.169, 0.174, 0, -0.024],
    [0.303, 0.207, 0.239, 0, -0.017],
    [0.39, 0.207, 0.241, 0, -0.017],
    [0.399, 0.211, 0.245, 0, -0.017, 0x554e45],
  ], black);
  loft(stitch, [
    [0.518, 0.179, 0.111, 0, -0.129],
    [0.574, 0.193, 0.15, 0, -0.135],
    [0.627, 0.167, 0.117, 0, -0.12],
  ], colour, 6);
}

function cushion(K, P, ctx, a, b, h, col, index) {
  const { loft } = displayFrame(K, P, ctx.ST, ctx.y + h, a, b, 1, 0);
  loft(stitch, [
    [0, 0.146, 0.087],
    [0.034, 0.209, 0.119],
    [0.063, 0.231, 0.13],
    [0.071, 0.232, 0.13, 0, 0, white],
    [0.104, 0.171, 0.102],
    [0.112, 0.119, 0.064],
  ], col, [2, 6, 0, 7][index % 4]);
}

function carrier(K, P, ctx, a, b, h, colour, index) {
  const { loft } = displayFrame(K, P, ctx.ST, ctx.y + h, a, b, 1, 0);
  loft(round, [
    [0.003, 0.157, 0.068],
    [0.061, 0.153, 0.085],
    [0.154, 0.118, 0.103],
    [0.287, 0.17, 0.098, 0, 0.014],
    [0.394, 0.196, 0.082, 0, 0.02],
    [0.433, 0.184, 0.079, 0, 0.02],
    [0.439, 0.183, 0.078, 0, 0.02, bronze],
    [0.498, 0.037, 0.044, 0, 0.035],
  ], 0xe3d6c7);
  loft(stitch, [
    [0.023, 0.18, 0.076, 0, -0.052],
    [0.079, 0.182, 0.082, 0, -0.052],
    [0.13, 0.101, 0.071, 0, -0.089],
    [0.241, 0.144, 0.078, 0, -0.101],
    [0.323, 0.139, 0.055, 0, -0.097],
    [0.338, 0.137, 0.056, 0, -0.097, black],
  ], colour, index % 2 ? 3 : 0);
  for (const side of [-1, 1])
    loft(stitch, [
      [0.197, 0.027, 0.021, side * 0.109, -0.113],
      [0.283, 0.032, 0.015, side * 0.15, -0.099],
      [0.333, 0.034, 0.015, side * 0.135, -0.075, bronze],
      [0.343, 0.034, 0.015, side * 0.133, -0.075],
      [0.449, 0.03, 0.051, side * 0.105, 0.011],
    ], colour);
}

export function nursery(K, P, ctx, { B, shopDisplay, eachStock, folded, yaw }) {
  const { Wf: W, Dp: D, name, y, fsign, person } = ctx;
  const prams = name === '부가부' || name === '에그',
    pillows = name === '바베파파',
    classic = name === '에그',
    trim = classic ? 0x60574a : pillows ? 0xcaa178 : prams ? 0xc49355 : 0x978679;
  const fabrics = classic
    ? [0x5d6264, 0x394444, 0xc0a588, 0x6e5740]
    : [0xb4957e, 0x718783, 0xb8ab92, 0xb7684b];
  if (W < 3 || D < 2.95) return;
  portal(K, P, ctx, B, trim, classic);
  const deep = D - 0.73;
  B(W / 2, deep + 0.019, W - 0.516, 0.232, 2.083, 0.524, trim);
  B(W / 2, deep - 0.134, W - 0.494, 0.453, 2.595, 0.078, white);
  B(W / 2, deep - 0.251, W - 0.614, 0.092, 2.576, 0.021, light);
  B(W / 2, deep + 0.018, W - 0.448, 0.153, 2.673, 1.007, fluted);
  B(W / 2, deep - 0.747, W - 0.44, 1.68, 3.632, 0.071, pale);
  B(W / 2, deep - 1.443, W - 0.702, 0.069, 3.613, 0.022, light);
  const mark = prams ? (classic ? 'egg' : 'bugaboo') : pillows ? '바베파파' : 'ARTIPOPPE';
  fsign(mark, W / 2, deep - 0.111, y + 2.361, classic ? 0.525 : 1.558, 0.301, { bg: null, fg: '#fff6df', bold: !classic, pxPerM: 226 });
  const bays = Math.max(1, Math.min(4, Math.floor((W - 0.4) / 4.7)));
  for (let j = 0; j < bays; j++) {
    const width = (W - 0.8) / bays, u = 0.4 + width * (j + 0.5);
    for (const side of [-1, 1]) B(u + side * (width * 0.5 - 0.047), D - 0.731, 0.046, 0.481, 0.054, 2.019, pale);
    for (const h of [0.48, 1.09, 1.766]) {
      B(u, D - 0.744, width - 0.087, 0.491, h, 0.046, white);
      B(u, D - 0.927, width - 0.165, 0.053, h - 0.016, 0.022, light);
    }
  }
  eachStock((a, b, h, i, row) => {
    if (prams) {
      folded(a, b, h, fabrics[(i + row) % 4]);
      if (row === 1 && i % 2) cushion(K, P, ctx, a, b, h + 0.165, 0xeee5d2, i);
    } else if (pillows) {
      for (let t = 0; t < 3; t++) cushion(K, P, ctx, a, b, h + 0.109 * t, fabrics[(i + t) % 4], i + t);
    } else carrier(K, P, ctx, a, b, h, fabrics[(i + row) % 4], i + row);
  }, 2);
  if (prams) {
    for (const [side, a] of [[-1, W * 0.234], [1, W * 0.766]]) {
      B(a - side * 0.641, 2.52, 0.022, 4.184, 0.022, 0.017, bronze);
      for (let j = 0; j < 2; j++) {
        const b = 1.557 + j * 2.328;
        const base = 0.087 + j * 0.084;
        B(a, b, 1.048, 1.266, 0.025, base - 0.035, trim);
        B(a, b, 1.076, 1.295, base - 0.025, 0.025, pale);
        buggy(K, P, ctx, shopDisplay, a, b, base, (j ? 0.48 : 0.245) * side, fabrics[(side < 0 ? 0 : 2) + j], j === 0 ? 0.99 : 0.9);
        const t = a - side * 0.394;
        B(t, b - 0.424, 0.028, 0.028, base, 0.375, bronze);
        B(t, b - 0.424, 0.186, 0.039, base + 0.361, 0.125, white);
        for (let k = 0; k < 3; k++)
          B(t, b - 0.445, 0.134 - k * 0.024, 0.011, base + 0.403 + k * 0.02, 0.006, black);
      }
    }
  } else if (pillows) {
    for (const a of [W * 0.251, W * 0.749]) {
      B(a, 2.382, 1.371, 1.241, 0.066, 0.428, fluted);
      B(a, 2.382, 1.427, 1.288, 0.492, 0.062, white);
      for (let t = 0; t < 6; t++) {
        const u = a + (t % 2 ? 0.315 : -0.315), v = 2.381 + (Math.floor(t / 2) - 1) * 0.374;
        for (let j = 0; j <= t % 3; j++) cushion(K, P, ctx, u, v, 0.554 + 0.111 * j, fabrics[(t + j) % 4], j);
      }
    }
  }
  if (!prams && !pillows) {
    const a = W * 0.224;
    B(a, 1.163, 1.884, 0.596, 0.04, 0.621, fluted);
    B(a, 1.163, 1.918, 0.661, 0.652, 0.046, pale);
    for (let j = -1; j <= 1; j++) carrier(K, P, ctx, a + j * 0.631, 1.176, 0.698, fabrics[j + 1], j + 1);
    person(W * 0.658, 1.525, { shirt: 0xe4cfaa, pants: 0x363736, rotY: yaw + 0.387 });
  }
  // Preserve the aisle facing the sales desk. Avoid both rows of buggies.
  if (D > 6) {
    if (!classic)
      person(W * 0.742, D - 1.547, { shirt: pillows ? 0x444746 : 0xb79f85, pants: 0x393530, rotY: yaw + 0.32 });
    if (pillows) person(W * 0.631, 3.81, { shirt: 0x823e31, pants: 0x3e4651, rotY: yaw + 0.376 });
    else if (classic) person(W * 0.706, 5.312, { shirt: 0x4b565a, pants: 0xbca78a, rotY: yaw - 0.217 });
    else person(W * 0.329, D * 0.579, { shirt: 0xc1b5a8, pants: 0x373435, rotY: yaw - 0.699 });
  }
}
