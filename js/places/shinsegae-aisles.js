// Long views down the aisles expose the returns of open shop counters.
// These show the same merchandise on the aisle and sales-floor sides.
// All fixture coordinates are local to the original upper guide cells.
import { displayFrame, smallLeather } from './shinsegae-tailoring.js';

const warm = { tex: 'emit', color: 0xfff0d9 },
  oak = { tex: 'wood', color: 0xdbb694 };
const brass = { tex: 'metal', color: 0xc3a674 },
  steel = { tex: 'metal', color: 0xdad6d0 };
const white = 0xf2eee8,
  ivory = 0xe7ded1,
  black = 0x242323;
const circle = (n) =>
  Array.from({ length: n }, (_, i) => [Math.cos((i * Math.PI * 2) / n), Math.sin((i * Math.PI * 2) / n)]);
const ring = circle(8),
  round = circle(10);
const here = (K, P, ctx, a, b, h, s = 1, angle = 0) => displayFrame(K, P, ctx.ST, ctx.y + h, a, b, s, angle);

// Turn an inset dial and conical bezel toward the front of the case.
function dial(frame, minute, face, gold, small) {
  const { panel, point: p } = frame,
    count = small ? 12 : 28;
  const ring = (t, d, z) => p(Math.cos(t) * d, Math.sin(t) * d, z);
  const finish = gold ? brass : steel;
  for (let k = 0; k < count; k++) {
    const a = (k * Math.PI * 2) / count,
      b = ((k + 1) * Math.PI * 2) / count;
    const A = ring(a, 1.04, 0),
      B = ring(b, 1.04, 0),
      C = ring(b, 1, -0.244),
      D = ring(a, 1, -0.244);
    panel(finish, A, B, C, D);
    const E = ring(a, 0.923, -0.261),
      F = ring(b, 0.923, -0.261);
    panel(gold ? 0xd5b67f : 0xa8a6a0, D, C, F, E);
    panel(face, E, F, p(0, 0, -0.261), p(0, 0, -0.261));
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6,
      q = j % 3 ? 0.025 : 0.047;
    panel(
      finish,
      ring(a - q, 0.868, -0.273),
      ring(a + q, 0.868, -0.273),
      ring(a + q, 0.68, -0.273),
      ring(a - q, 0.68, -0.273),
    );
  }
  for (const [i, r] of [
    [minute, 0.77],
    [50 + minute / 12, 0.556],
  ]) {
    const a = Math.PI / 2 - (i * Math.PI) / 30;
    panel(
      finish,
      ring(a, 0.04, -0.304),
      ring(a + Math.PI / 2, 0.048, -0.302),
      ring(a + Math.PI, 0.111, -0.302),
      ring(a - Math.PI / 2, 0.046, -0.302),
    );
    panel(
      finish,
      ring(a, 0.793 * r, -0.314),
      ring(a + 0.08, r, -0.314),
      ring(a + Math.PI / 2, 0.04, -0.314),
      ring(a - Math.PI / 2, 0.04, -0.314),
    );
  }
}
export function watchCase(K, P, ctx, { B, a, b, w, i, back }) {
  const stone = { tex: 'ssg_gallery_panel', color: 0xdcc79c };
  B(a, b, w, 0.462, 0.041, 0.739, oak);
  B(a, b, w + 0.02, 0.473, 0.764, 0.032, brass);
  B(a, b, w - 0.06, 0.422, 0.796, 0.353, 'glass');
  B(a, b, w - 0.1, 0.384, 0.8, 0.04, white);
  for (const e of [-1, 1]) {
    B(a, b + 0.231 * e, w - 0.037, 0.022, 1.131, 0.022, brass);
    B(a, b + 0.236 * e, w - 0.021, 0.027, 0.065, 0.102, 0x7d5335);
    B(a, b + 0.231 * e, w - 0.074, 0.023, 0.679, 0.016, warm);
    for (const k of [-1, 1]) B(a + k * (w * 0.5 - 0.026), b + e * 0.214, 0.022, 0.022, 0.797, 0.349, brass);
  }
  const shades = [0x4e332a, 0x303234, 0x182b44];
  for (let j = -1; j <= 1; j++) {
    const x = a + j * w * 0.287,
      dark = shades[(i + j + 1) % 3];
    B(x, b, 0.179, 0.185, 0.844, 0.032, ivory);
    B(x, b + 0.012, 0.112, 0.091, 0.876, 0.139, stone);
    B(x, b - 0.04, 0.041, 0.047, 0.879, 0.154, dark);
    dial(here(K, P, ctx, x, b - 0.064, 0.963, 0.046), 9 + 3 * (i + j), dark, (i + j) % 2 === 0, true);
    B(x - 0.095, b - 0.126, 0.075, 0.043, 0.845, 0.032, ivory);
  }
  if (i === 1) dial(here(K, P, ctx, a, back - 0.127, 1.198, 0.315), 9, 0x182a42, true, false);
}
export function salon(K, P, ctx, B) {
  const { Wf: W, Dp: D } = ctx;
  if (W < 7 || D < 4) return;
  const s = W / 2;
  B(s, D * 0.5, 2.174, 1.077, 3.11, 0.099, 0xb79a73);
  for (const x of [s - 0.975, s + 0.975])
    for (const d of [-0.45, 0.45]) B(x, D * 0.5 + d, 0.031, 0.031, 3.183, 0.722, brass);
  for (const side of [-1, 1]) {
    const a = s + side * (W * 0.5 - 1.342);
    B(a, 1.398, 1.501, 0.378, 0.091, 0.379, oak);
    B(a, 1.447, 1.493, 0.078, 0.47, 1.996, 0xe3d9cb);
    B(a, 1.407, 1.277, 0.032, 0.65, 1.737, warm);
    B(a, 1.363, 0.987, 0.047, 0.779, 1.451, 0x243746);
    dial(here(K, P, ctx, a, 1.323, 1.548, 0.423), side === 1 ? 9 : 12, 0x1d2a35, side === 1, false);
    for (const e of [-1, 1]) B(a + e * 0.737, 1.328, 0.053, 0.394, 0.079, 2.474, brass);
    B(a, 1.312, 1.52, 0.408, 2.546, 0.085, brass);
    B(a, 1.325, 1.43, 0.351, 2.451, 0.081, warm);
    B(a, 1.120, 1.45, 0.026, 0.474, 1.98, 'glass');
  }
}

// A rising last keeps the shank clear of the shelf, with heel tip and
// forefoot supporting it. A lower and a tall boot share the sole profile.
export function pump(K, P, ctx, a, b, h, col, reverse = false, boot = 0, scale = 1) {
  const {
    loft,
    panel,
    point: p,
  } = here(K, P, ctx, a, b, h, scale, (reverse ? Math.PI : 0) + 0.07 * (1 + (Math.round(a * 2) % 3)));
  const last = [
    [-0.153, 0.007, 0.016, 0.009],
    [-0.129, 0.032, 0.006, 0.032],
    [-0.093, 0.051, 0.001, 0.047],
    [-0.061, 0.051, 0.001, 0.042],
    [-0.038, 0.043, 0.011, 0.021],
    [0.004, 0.031, 0.049, 0.013],
    [0.056, 0.033, 0.086, 0.018],
    [0.105, 0.039, 0.094, 0.073],
    [0.129, 0.025, 0.101, 0.057],
  ];
  let prior;
  for (const [x, w, y, t] of last) {
    const sole = y + 0.009;
    const row = [
      p(x, y, -w * 0.795),
      p(x, y, w * 0.795),
      p(x, sole, w),
      p(x, sole + t, w * 0.91),
      p(x, sole + t, w * 0.722),
      p(x, sole + 0.005, w * 0.762),
      p(x, sole + 0.005, -w * 0.762),
      p(x, sole + t, -w * 0.722),
      p(x, sole + t, -w * 0.91),
      p(x, sole, -w),
    ];
    if (prior) {
      for (let k = 0; k < row.length; k++) {
        const j = (k + 1) % row.length;
        panel(k === 0 ? 0x674434 : k === 5 ? 0xcf9e83 : col, prior[k], prior[j], row[j], row[k]);
      }
      if (x < -0.048) panel(col, prior[8], prior[3], row[3], row[8]);
    }
    prior = row;
  }
  loft(
    ring,
    [
      [0.002, 0.008, 0.008, 0.108],
      [0.019, 0.007, 0.007, 0.108],
      [0.076, 0.009, 0.01, 0.103],
      [0.102, 0.022, 0.022, 0.101],
    ],
    col,
  );
  if (boot) {
    loft(
      round,
      [
        [0.105, 0.052, 0.029, 0.078],
        [0.204, 0.055, 0.044, 0.084],
        [boot === 1 ? 0.25 : 0.412, 0.061, 0.054, 0.087],
        [boot === 1 ? 0.266 : 0.43, 0.059, 0.053, 0.087],
        [boot === 1 ? 0.266 : 0.43, 0.052, 0.049, 0.087, 0, black],
        [boot === 1 ? 0.24 : 0.385, 0.053, 0.046, 0.087, 0, black],
      ],
      col,
    );
  } else panel(col, p(0.128, 0.113, -0.029), p(0.128, 0.113, 0.029), p(0.125, 0.172, 0.023), p(0.125, 0.172, -0.023));
}
export function reverseShoes(K, P, ctx, { B, a, b, w }) {
  const { y } = ctx;
  const pink = 0xd6b9ab,
    edge = 0xb29568;
  const colours = [0x202222, 0xf1dbb6, 0xac3935, 0x3d3129];
  B(a, b + 0.115, w, 0.131, 0.096, 0.303, edge);
  B(a, b + 0.178, w - 0.05, 0.114, 0.152, 0.196, pink);
  B(a, b + 0.071, w - 0.12, 0.041, 0.407, 1.467, { tex: 'ssg_gallery_panel', color: 0xdcc3b2 });
  B(a, b + 0.081, w, 0.128, 1.871, 0.26, 0xd6bbae);
  B(a, b + 0.196, w - 0.046, 0.173, 1.846, 0.043, brass);
  B(a, b + 0.183, w - 0.092, 0.148, 1.824, 0.028, warm);
  ctx.fsign('Gianvito Rossi', a, b + 0.167, y + 2.01, 2.179, 0.191, {
    bg: null,
    fg: '#5f4537',
    font: 'Georgia, serif',
    twoSided: true,
  });
  for (let j = -2; j <= 2; j++) B(a + j * (w - 0.069) * 0.25, b + 0.197, 0.034, 0.263, 0.105, 1.77, brass);
  for (let j = 0; j < 4; j++) {
    const x = a + (j - 1.5) * w * 0.25,
      single = j === 0;
    const levels = single ? [0.382, 1.15] : [0.39, 0.868, 1.346];
    for (const [k, h] of levels.entries()) {
      B(x, b + 0.204, w * 0.25 - 0.041, 0.25, h, 0.037, pink);
      B(x, b + 0.339, w * 0.25 - 0.048, 0.024, h, 0.034, brass);
      B(x, b + 0.298, w * 0.25 - 0.061, 0.064, h - 0.013, 0.014, warm);
      for (const d of [-1, 1])
        pump(
          K,
          P,
          ctx,
          x + d * w * 0.051,
          b + 0.211,
          h + 0.043,
          colours[(j + k + (d === 1 ? 1 : 0)) % 4],
          true,
          single ? 2 : (k + j) % 4 === 1 ? 1 : 0,
          1.1,
        );
    }
  }
}

// Pale scalloped wall and timber room divider from the 2022 Gangnam
// accessory project. Each bay returns to the same base as its neighbour.
export function handbagGallery(K, P, ctx, { B, bag, fdisk }) {
  const { Wf: W, Dp: D, y } = ctx;
  const nude = 0xddcabb,
    pale = 0xeee5da;
  const span = Math.min(W - 0.62, 5.9),
    count = 4,
    cell = span / count;
  const colors = [0x282928, 0x6b5644, 0xeae0d5, 0x29835e];
  const back = D - 0.421;
  const { panel, point: p } = here(K, P, ctx, W / 2, back, 0);
  B(W / 2, back + 0.088, span, 0.139, 0.054, 2.776, pale);
  for (let i = 0; i < count; i++) {
    const width = cell - 0.029,
      a = (i + 0.5) * cell - span / 2;
    const pos = (t, h, k = 0) => p(a + (t - 0.5) * width, h, -0.216 * Math.pow((t - 0.5) * 2, 2) - k);
    B(W / 2 + a - cell / 2, back - 0.133, 0.035, 0.233, 0.068, 2.81, 0x96765f);
    for (let j = 0; j < 8; j++) {
      const s = j / 8,
        t = (j + 1) / 8;
      panel(pale, pos(s, 0.121), pos(t, 0.121), pos(t, 2.883), pos(s, 2.883));
      panel(nude, pos(s, 0.038), pos(t, 0.038), pos(t, 0.121), pos(s, 0.121));
      panel(warm, pos(s, 2.776, 0.009), pos(t, 2.776, 0.009), pos(t, 2.833, 0.009), pos(s, 2.833, 0.009));
    }
    for (let j = 0; j < 4; j++) {
      const h = 0.277 + j * 0.599,
        x = W / 2 + a;
      B(x, back - 0.187, 0.624, 0.379, h, 0.042, white);
      fdisk(x, back - 0.286, 0.309, y + h, 0.044, white);
      B(x, back - 0.242, 0.542, 0.266, h - 0.025, 0.036, warm);
      B(x, back - 0.021, 0.589, 0.027, h + 0.053, 0.021, warm);
      const col = colors[[0, 1, 2, 3, 2, 0, 3, 1, 1, 2, 0, 3, 3, 2, 1, 0][j * 4 + i]];
      bag(x, back - 0.293, h + 0.05, col, j === 0 ? 1.04 : 0.92);
    }
  }
  const first = W / 2 - span / 2;
  B(first + span, back - 0.15, 0.035, 0.261, 0.064, 2.809, 0x92745c);
  B(W / 2, back - 0.364, span + 0.145, 0.938, 2.883, 0.089, pale);
  B(W / 2, back - 0.795, span - 0.128, 0.076, 2.873, 0.029, warm);
  if (W < 5 || D < 4) return;
  // A second wall of bags fits beside the glass-topped island.
  const run = D - 1.696;
  B(0.3, D / 2, 0.102, run, 0.078, 2.654, nude);
  for (const h of [0.311, 0.996, 1.675]) {
    B(0.502, D / 2, 0.56, run - 0.064, h, 0.068, pale);
    B(0.747, D / 2, 0.034, run - 0.085, h - 0.022, 0.024, warm);
    for (let q = 0; q < 5; q++) {
      const z = D / 2 + (q - 2) * run * 0.181;
      smallLeather(K, P, (u, v) => ctx.ST(v, u), y + h + 0.078, z, 0.517, q % 2 === 0 ? 0x34302b : 0x96785b, 0.92);
    }
  }
  B(0.559, D / 2, 0.65, run - 0.04, 2.678, 0.07, pale);
  B(0.793, D / 2, 0.056, run - 0.109, 2.668, 0.022, warm);
  const a = W * 0.289,
    b = Math.min(D * 0.399, 1.96),
    cw = Math.min(1.681, W * 0.267);
  B(a, b, cw, 0.773, 0.611, 0.26, white);
  B(a, b, cw - 0.05, 0.749, 0.868, 0.172, 'glass');
  B(a, b, cw - 0.051, 0.737, 0.863, 0.031, 0xc6b296);
  for (const s of [-1, 1]) {
    fdisk(a + s * cw * 0.266, b, 0.219, y + 0.028, 0.585, pale);
    B(a, b + s * 0.364, cw - 0.034, 0.028, 1.045, 0.021, steel);
    B(a + s * cw * 0.5, b, 0.036, 0.749, 0.871, 0.187, white);
  }
  for (let i = 0; i < 5; i++) {
    const x = a + (i - 2) * cw * 0.17;
    B(x, b - 0.112, 0.168, 0.129, 0.898, 0.051, colors[i % 4]);
    B(x, b - 0.142, 0.14, 0.062, 0.942, 0.028, ivory);
    B(x, b + 0.134, 0.18, 0.129, 0.904, 0.061, pale);
    B(x, b + 0.134, 0.132, 0.088, 0.967, 0.02, colors[(i + 1) % 4]);
  }
  for (let j = 0; j < 12; j++) {
    const angle = j * 0.127,
      v = 2.24 + 0.747 * Math.sin(angle),
      x = W - 0.348 - 0.75 * (1 - Math.cos(angle));
    B(x, v, 0.039, 0.042, 0.046, 2.834, 0xac8f77);
  }
  for (const [x, z] of [
    [W * 0.294, 1.95],
    [W * 0.607, D * 0.635],
  ]) {
    fdisk(x, z, 0.73, y + 3.307, 0.173, pale);
    fdisk(x, z, 0.62, y + 3.296, 0.045, warm);
  }
}

function roller(K, P, ctx, a, b, h, i, B, side) {
  const col = [0x24292c, 0x74695b, 0xb2b9b4, 0x3d4d57, 0x4e4145, 0x284345][i % 6];
  const s = 0.83 + 0.07 * (i % 4),
    width = 0.193 * s,
    depth = 0.129 * s,
    height = 0.626 * s;
  const r = here(K, P, ctx, a, b, h, s, (side * Math.PI) / 2);
  r.loft(
    round,
    [
      [0.059, 0.165, 0.114],
      [0.084, 0.197, 0.148],
      [0.568, 0.197, 0.148],
      [0.599, 0.181, 0.127],
      [0.611, 0.148, 0.11],
    ],
    col,
  );
  B(a, b, 0.256 * s, 0.369 * s, h + 0.291 * s, 0.029, 0x595955);
  for (const e of [-1, 1]) {
    B(a, b + e * 0.082 * s, 0.021, 0.027, h + height - 0.047, 0.251, steel);
    for (const k of [-1, 1]) {
      B(a + e * 0.083 * s, b + k * 0.126 * s, 0.052, 0.048, h, 0.078, black);
    }
  }
  B(a, b, 0.039, 0.193 * s, h + height + 0.192, 0.034, black);
  for (let i = -2; i <= 2; i++) B(a + side * depth, b + i * width * 0.277, 0.023, 0.032, h + 0.093 * s, 0.438 * s, col);
  B(a + side * depth, b, 0.029, 0.103, h + 0.474 * s, 0.029, steel);
}
export function travelWall(K, P, ctx, fb) {
  const { Wf: W, Dp: D, y } = ctx;
  if (W < 4.8 || D < 9) return;
  const B = (a, b, w, d, h, t, material) => fb(a, b, w, d, y + h, t, material, { solid: false });
  const finish = { tex: 'wood', color: 0x956f58 },
    metal = 0x363635;
  for (const s of [-1, 1]) {
    const a = s > 0 ? 0.342 : W - 0.342;
    const groups =
      s > 0
        ? [
            [0.856, D * 0.33],
            [D * 0.72, D - 0.696],
          ]
        : [[0.886, D - 0.65]];
    for (const [front, back] of groups) {
      const n = Math.max(1, Math.floor((back - front) / 1.746));
      const width = (back - front) / n;
      for (let i = 0; i < n; i++) {
        const z = front + (i + 0.5) * width;
        B(a, z, 0.103, width - 0.02, 0.117, 2.544, i % 2 === 0 ? finish : metal);
        for (const d of [-0.49, 0.49]) B(a + s * 0.219, z + width * d, 0.461, 0.031, 0.079, 2.609, metal);
        for (const h of [0.135, 1.205, 2.318]) {
          B(a + s * 0.188, z, 0.511, width - 0.06, h, 0.045, metal);
          B(a + s * 0.401, z, 0.048, width - 0.083, h - 0.02, 0.021, warm);
        }
        for (let j = -1; j <= 1; j++) {
          const b = z + j * width * 0.292;
          roller(K, P, ctx, a + s * 0.209, b, 0.185, i * 2 + j + 1, B, s);
          if ((i + j) % 2 === 0) roller(K, P, ctx, a + s * 0.209, b, 1.257, 5 + i + j, B, s);
          else smallLeather(K, P, (u, v) => ctx.ST(v, u), y + 1.256, b, a + s * 0.192, 0x3f4745, 1.12);
        }
      }
    }
  }
  B(W / 2, D - 0.296, W - 0.831, 0.069, 0.227, 2.69, finish);
  B(W / 2, D - 0.335, W - 0.943, 0.029, 0.366, 2.339, black);
  ctx.fsign('T U M I', W / 2, D - 0.381, y + 1.527, 1.122, 0.273, {
    bg: null,
    fg: '#fff8e7',
    bold: false,
    pxPerM: 200,
  });
  for (const e of [-1, 1]) B(W / 2 + e * 1.466, D - 0.367, 0.044, 0.042, 0.417, 2.204, warm);
}

export function golfTracks({ Wf: W, Dp: D, y, fsign }, B) {
  if (W < 5 || D < 6) return;
  for (const e of [-1, 1]) {
    const a = W / 2 + e * W * 0.328;
    B(a, D * 0.5, 0.106, D - 1.235, 3.155, 0.146, black);
    for (const t of [0.149, 0.337, 0.515, 0.727, 0.843]) {
      B(a, D * t, 0.158, 0.147, 2.993, 0.179, black);
      B(a, D * t, 0.125, 0.126, 2.987, 0.019, white);
    }
    const z = 1.096;
    for (const u of [a - 0.593, a + 0.593]) B(u, z, 0.025, 0.027, 2.791, 0.594, black);
    B(a, z, 1.419, 0.108, 2.418, 0.429, 0x212222);
    fsign('P X G', a, z - 0.067, y + 2.638, 0.891, 0.227, { bg: null, fg: '#fffaf2', pxPerM: 185 });
  }
  const w = Math.min(W - 1.12, 6.442);
  B(W / 2, D - 0.308, w, 0.147, 0.159, 2.833, black);
  for (let i = 0; i < 20; i++)
    B(W / 2 + ((i - 9.5) * (w - 0.15)) / 20, D - 0.392, 0.067, 0.037, 0.171, 2.769, 0x3c403e);
  B(W / 2, D - 0.41, w - 0.081, 0.039, 2.821, 0.037, warm);
  fsign('P X G', W / 2, D - 0.457, y + 2.377, 1.551, 0.302, { bg: null, fg: '#fffcf4', pxPerM: 158 });
}
