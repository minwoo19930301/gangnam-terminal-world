// Fixtures in the guide cells. The hem, underarm, dropped shoulder, neck
// and articulated forms are built as sections in shop space so the same
// garment can hang from a rail or sit on a plinth. All faces join Kit's
// existing static batches. No new per-article model loads or frame callbacks.
const cloth = 'ssg_tailor';
export function prepareCloth(K) {
  K.texture(
    cloth,
    768,
    512,
    (g) => {
      // 4 x 2 original woven swatches. Luminance modulates each shop's palette.
      // The panels run up to the shoulder seam, below a separate turned collar.
      const w = 192,
        h = 256;
      for (let type = 0; type < 8; type++) {
        g.save();
        g.translate((type % 4) * w, Math.floor(type / 4) * h);
        g.beginPath();
        g.rect(0, 0, w, h);
        g.clip();
        const c = g.createLinearGradient(0, 0, w, 0);
        ['#868687', '#dcdcdc', '#fafafa', '#ededed', '#fdfdfd', '#cecece', '#a6a6a7'].forEach((color, i) =>
          c.addColorStop([0, 0.09, 0.21, 0.45, 0.71, 0.93, 1][i], color),
        );
        g.fillStyle = c;
        g.fillRect(0, 0, w, h);
        if (type === 5 || type === 3) {
          g.fillStyle = type === 5 ? '#343a48a6' : '#63544096';
          for (let i = 3; i < 257; i += type === 5 ? 23 : 38) g.fillRect(0, i, w, type === 5 ? 5 : 8);
          if (type === 3)
            for (let i = 1; i < 194; i += 31) {
              g.fillRect(i, 0, 7, h);
              g.fillRect(i + 12, 0, 2, h);
            }
        }
        if (type === 6) {
          for (let i = 0; i < 24; i++) {
            g.fillStyle = ['#ff7f66', '#e8b454', '#54847e', '#6c8eba'][i % 4];
            g.beginPath();
            g.arc((i % 4) * 46 + 12 + 14 * (i % 3), Math.floor(i / 4) * 45 + 9 + (i % 2) * 12, 13, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#fff3d7';
            g.fillRect((i % 4) * 46 + 10 + 14 * (i % 3), Math.floor(i / 4) * 45 + 6 + (i % 2) * 12, 5, 5);
          }
        }
        for (let j = 0; j < 6; j++) {
          const x = 16 + j * 32 + Math.cos(type + j) * 8;
          g.fillStyle = '#302b3320';
          g.beginPath();
          g.moveTo(x, h);
          g.quadraticCurveTo(x + Math.sin(type + j) * 15, 205, x + 5, (j % 3) * 33 + 93);
          g.lineTo(x + 8, h);
          g.fill();
        }
        for (let i = 0; i < w; i += 3) {
          g.fillStyle = '#322d2a0c';
          g.fillRect(i, 0, 1, h);
        }
        for (const i of [7, h - 12, h - 8]) {
          g.fillStyle = '#4d454840';
          g.fillRect(0, i, w, 1);
        }
        if (type === 7)
          for (let i = 22; i < h - 6; i += 38) {
            g.fillStyle = '#423e3d56';
            g.fillRect(0, i, w, 4);
            g.fillStyle = '#ffffffa1';
            g.fillRect(0, i + 4, w, 3);
          }
        if (type === 0 || type === 1 || type === 3 || type === 4 || type === 7) {
          g.fillStyle = '#30282880';
          g.fillRect(92, 0, 4, h);
          g.fillStyle = '#ffffff76';
          g.fillRect(96, 0, 2, h);
          if (type === 4 || type === 7) {
            g.fillStyle = '#504a4454';
            g.fillRect(19, h * 0.58, 44, 3);
            g.fillRect(129, h * 0.58, 44, 3);
          }
          if (type !== 7)
            for (let i = 24; i < h - 12; i += 37) {
              g.fillStyle = '#312923';
              g.beginPath();
              g.arc(98, i, 4.1, 0, Math.PI * 2);
              g.fill();
              g.fillStyle = '#f0e6d2';
              g.beginPath();
              g.arc(98, i - 1, 2.45, 0, Math.PI * 2);
              g.fill();
            }
        }
        g.restore();
      }
    },
    [1, 1],
    { lazy: true },
  );
}

// Right, up, and toward the back wall. All shop rotations share this
// orientation. Use a six-sided dropped shoulder, eight on the display form.
const hex = [
  [-0.78, -1],
  [0.78, -1],
  [1, 0],
  [0.78, 1],
  [-0.78, 1],
  [-1, 0],
];
const round = Array.from({ length: 8 }, (_, i) => [
  Math.cos(((i - 2.5) * Math.PI) / 4),
  Math.sin(((i - 2.5) * Math.PI) / 4),
]);
const four = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
export function displayFrame(K, P, ST, y, a, b, s, r) {
  const [x, z] = P(...ST(a, b)),
    [x1, z1] = P(...ST(a + Math.cos(r), b + Math.sin(r)));
  const ax = (x1 - x) * s,
    az = (z1 - z) * s;
  const point = (u, v, d) => [x + ax * u + az * d, y + v * s, z + az * u - ax * d];
  const panel = (m, A, B, C, D, uv) => {
    const u = B[0] - A[0],
      v = B[1] - A[1],
      w = B[2] - A[2],
      h = D[0] - A[0],
      i = D[1] - A[1],
      j = D[2] - A[2];
    const nx = v * j - w * i,
      ny = w * h - u * j,
      nz = u * i - v * h,
      f = 1 / Math.max(0.0000001, Math.hypot(nx, ny, nz));
    K.quad(m, [A, B, C, D], [nx * f, ny * f, nz * f], uv);
  };
  // Each row holds elevation, lateral and sagittal radii, lean and offset.
  const loft = (outline, rows, mat, pattern = -1, cap = true) => {
    let base, prev;
    for (let k = 0; k < rows.length; k++) {
      const [h, w, d, u = 0, j = 0, m = mat] = rows[k];
      const row = outline.map(([x, z]) => point(u + x * w, h, j + z * d));
      if (k === 0) {
        prev = base = row;
        continue;
      }
      for (let t = 0; t < row.length; t++) {
        const n = (t + 1) % row.length;
        if (pattern >= 0 && t === 0 && k < rows.length - 1) {
          const L = (pattern % 4) / 4 + 0.003,
            R = L + 0.244;
          const uv = (v) =>
            1 -
            Math.floor(pattern / 4) / 2 -
            0.005 -
            0.49 * (1 - (v - rows[0][0]) / (rows[rows.length - 2][0] - rows[0][0]));
          const bottom = uv(rows[k - 1][0]),
            top = uv(h);
          panel({ tex: cloth, color: mat }, prev[t], prev[n], row[n], row[t], [
            [L, bottom],
            [R, bottom],
            [R, top],
            [L, top],
          ]);
        } else panel(m, prev[t], prev[n], row[n], row[t]);
      }
      prev = row;
    }
    if (cap)
      for (let t = 1; t < base.length - 1; t += 2) {
        panel(mat, base[0], base[t + 2], base[t + 1], base[t]);
        panel(mat, prev[0], prev[t], prev[t + 1], prev[t + 2]);
      }
  };
  return { point, panel, loft };
}

export function drape(K, P, ctx, { a, b, h, col, small = false, coat = false, down = false, form = false, model = 0 }) {
  const { ST, Wf, Dp, id, name, kind, y, rearNotch } = ctx;
  const s = small ? 0.67 : 1,
    golf = kind === 'golf',
    graphic = small && /리틀그라운드|봉통/.test(name) && model % 4 === 0;
  const turn = form
    ? -0.14
    : Math.min(0.75, Math.max(0, Math.min(b, Dp - b) - 0.31) * 2.5) * (model % 5 === 3 ? 0.55 : 1);
  const radius = (form ? 0.295 : 0.258) * s;
  if (a - radius < 0.13 || a + radius > Wf - 0.13 || b - radius < 0.05 || b + radius > Dp - 0.05) return;
  const [u, v] = ST(a, b);
  if (id === '2F' && name === '에르메스' && u > 25.7 && u < 43.7 && v > 122 && v < 125.6) return;
  if (
    rearNotch &&
    u > rearNotch[0] - radius &&
    u < rearNotch[2] + radius &&
    v > rearNotch[1] - radius &&
    v < rearNotch[3] + radius
  )
    return;
  const { loft, point, panel } = displayFrame(K, P, ST, y + h, a, b, s, turn);
  const blouse = graphic || (small && model % 7 === 1),
    fur = kind === 'fur';
  const type = down ? 7 : coat ? 4 : blouse ? 6 : golf ? (model % 3 === 0 ? 5 : 1) : model % 6;
  const hem = coat ? -0.31 : form ? -0.03 : -(model % 4) * 0.019,
    V = form ? 0.095 : down ? 0.091 : 0.057,
    x = form ? 0.183 : 0.157;
  const C = type === 6 ? 0xf2e6ce : col,
    edge = type === 1 && golf ? 0xf1eede : col;
  const H = form ? 0.648 : 0.588;
  loft(
    hex,
    [
      [hem, blouse ? 0.205 : 0.165, V * 1.06],
      [0.22, 0.143, V * 0.91],
      [H - 0.09, x, V],
      [H, 0.078, 0.055],
    ],
    C,
    type,
  );
  for (const side of [-1, 1]) {
    const short = golf || blouse || (small && model % 3 === 0) || (kind === 'sport' && !down && model % 3 === 0);
    const bottom = short ? 0.284 : form ? 0.083 : 0.041;
    loft(
      four,
      [
        [bottom, 0.032, 0.038, 0.217 * side, -0.017],
        [H - 0.129, 0.052, V * 0.79, (x + 0.023) * side],
        [H - 0.065, 0.031, V * 0.65, (x - 0.02) * side],
      ],
      C,
    );
    if (form) {
      const stone = 0xe5dbce;
      const t = bottom + 0.005;
      loft(
        hex,
        [
          [0.058, 0.034, 0.031, side * 0.247, -0.018],
          [t, 0.042, 0.035, side * 0.217, -0.017],
        ],
        stone,
      );
      loft(
        hex,
        [
          [-0.107, 0.02, 0.03, side * 0.238, -0.04],
          [0.03, 0.042, 0.045, side * 0.246, -0.031],
          [0.062, 0.031, 0.032, side * 0.247, -0.017],
        ],
        stone,
      );
    }
    if (type === 0 || type === 1 || type === 3 || type === 4 || golf) {
      const tip = point(side * 0.042, H - 0.114, -V - 0.012),
        n = point(side * 0.006, H - 0.06, -V - 0.012);
      const A = point(side * 0.022, H + 0.034, -0.05),
        B = point(side * 0.079, H + 0.014, -0.057);
      if (side > 0) panel(edge, n, tip, B, A);
      else panel(edge, tip, n, A, B);
    }
  }
  loft(
    hex,
    [
      [H - 0.018, 0.085, 0.063],
      [H + (fur ? 0.087 : 0.035), fur ? 0.131 : 0.078, fur ? 0.104 : 0.055],
    ],
    edge,
  );
  if (!form) return;
  // The plinth surface is at .09 m; this is relative to the jacket hem.
  const base = 0.09 / s - h / s,
    stone = 0xe3d9c8;
  for (const side of [-1, 1]) {
    const front = side > 0 ? -0.048 : 0.05;
    const ink = model % 2 === 1 ? 0x363937 : 0xe6e3d7;
    loft(
      hex,
      [
        [base + 0.063, 0.059, 0.059, side * 0.108, front],
        [base + 0.38, 0.068, 0.076, side * 0.099, -0.014],
        [0.078, 0.084, 0.095, side * 0.077],
      ],
      ink,
    );
    loft(
      round,
      [
        [base, 0.079, 0.142, side * 0.108, front - 0.049],
        [base + 0.039, 0.077, 0.14, side * 0.108, front - 0.049],
        [base + 0.081, 0.069, 0.113, side * 0.108, front - 0.032],
        [base + 0.124, 0.064, 0.067, side * 0.108, front],
      ],
      0x343537,
    );
  }
  loft(
    round,
    [
      [H - 0.05, 0.059, 0.06],
      [H + 0.097, 0.061, 0.062],
    ],
    stone,
  );
  loft(
    round,
    [
      [H + 0.07, 0.049, 0.062, -0.01, -0.02],
      [H + 0.15, 0.09, 0.098, -0.01, -0.015],
      [H + 0.257, 0.086, 0.101, -0.007, 0],
      [H + 0.306, 0.06, 0.071, -0.007, 0.005],
      [H + 0.325, 0.022, 0.024],
    ],
    stone,
  );
  if (golf) {
    loft(
      round,
      [
        [H + 0.23, 0.098, 0.113, -0.007],
        [H + 0.31, 0.082, 0.091, -0.007],
        [H + 0.338, 0.04, 0.038, -0.007],
      ],
      col,
    );
    loft(
      round,
      [
        [H + 0.219, 0.091, 0.078, -0.007, -0.093],
        [H + 0.232, 0.092, 0.077, -0.007, -0.092],
      ],
      col,
    );
  }
}

const corners = [
  [-0.81, -1],
  [0.81, -1],
  [1, -0.69],
  [1, 0.69],
  [0.81, 1],
  [-0.81, 1],
  [-1, 0.69],
  [-1, -0.69],
];

// A rolled handle follows an arch, with a separate rim, magnetic flap and
// brass clasp. The shelf is the local datum, including in the island cases.
export function smallLeather(K, P, ST, y, a, b, col, s = 1) {
  const variant = Math.abs(Math.round(a * 37 + b * 97 + y * 11)) % 4;
  const { loft, panel, point } = displayFrame(K, P, ST, y, a, b, s, (variant - 1.5) * 0.17);
  const w = [0.173, 0.157, 0.145, 0.172][variant],
    top = [0.192, 0.202, 0.218, 0.232][variant];
  const shoulder = variant === 2 ? w * 1.08 : w * 0.85,
    base = variant === 2 ? w * 0.83 : w;
  loft(
    corners,
    [
      [0, base * 0.91, 0.078],
      [0.019, base, 0.088],
      [top - 0.046, w, 0.077],
      [top, shoulder, 0.059],
    ],
    col,
  );
  const metal = variant % 2 === 0 ? 0xc9a767 : 0xb8b7ad;
  const trim = variant === 1 ? 0x543822 : col;
  const face = (m, w1, w2, z0, z1, d0, d1) =>
    panel(m, point(-w1, z0, d0), point(w1, z0, d0), point(w2, z1, d1), point(-w2, z1, d1));
  face(trim, shoulder * 0.81, shoulder * 0.86, top - 0.083, top, -0.089, -0.063);
  face(metal, shoulder * 0.81, shoulder * 0.81, top - 0.087, top - 0.082, -0.09, -0.09);
  face(metal, 0.018, 0.018, top - 0.096, top - 0.065, -0.093, -0.093);
  const handle = (n, r) =>
    point(Math.cos((n * Math.PI) / 8) * r, top - 0.012 + Math.sin((n * Math.PI) / 8) * (r + 0.042), -0.054);
  for (let i = 0; i < 8; i++) {
    const a = handle(i, 0.078),
      b = handle(i + 1, 0.078),
      c = handle(i + 1, 0.061),
      d = handle(i, 0.061);
    panel(trim, a, b, c, d);
    panel(trim, b, a, d, c);
  }
}

export function displayShoe(K, P, ctx, a, b, h, col, s = 1) {
  if (a - 0.14 * s < 0.15 || a + 0.14 * s > ctx.Wf - 0.15 || b - 0.2 * s < 0.12 || b + 0.2 * s > ctx.Dp - 0.12) return;
  const direction = Math.round(a * 8) % 3 === 1 ? -0.78 : 0.72;
  const { loft, panel, point } = displayFrame(K, P, ctx.ST, ctx.y + h, a, b, s, direction);
  const ivory = 0xf0eee8,
    dark = 0x26282a;
  loft(
    corners,
    [
      [0, 0.07, 0.157],
      [0.032, 0.076, 0.166],
      [0.072, 0.072, 0.152, 0, 0.005, col],
      [0.141, 0.067, 0.077, 0, 0.074, col],
    ],
    ivory,
    -1,
    false,
  );
  const rim = (i, q, h) =>
    point(q * 0.067 * Math.cos((i * Math.PI) / 4), h, 0.074 + q * 0.077 * Math.sin((i * Math.PI) / 4));
  for (let i = 0; i < 8; i++) {
    panel(col, rim(i, 1, 0.142), rim(i + 1, 1, 0.142), rim(i + 1, 0.69, 0.136), rim(i, 0.69, 0.136));
  }
  loft(
    round,
    [
      [0.111, 0.047, 0.055, 0, 0.074],
      [0.135, 0.047, 0.055, 0, 0.074],
    ],
    dark,
  );
  for (let i = 0; i < 3; i++) {
    const z = 0.092 + i * 0.012,
      d = -0.116 + i * 0.027;
    panel(
      ivory,
      point(-0.035, z, d),
      point(0.035, z, d),
      point(0.035, z + 0.006, d + 0.012),
      point(-0.035, z + 0.006, d + 0.012),
    );
  }
}
