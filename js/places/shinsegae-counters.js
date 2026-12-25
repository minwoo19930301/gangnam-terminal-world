// Physical fixtures inside the original low-floor sales counters.
// No navigation or exterior wall changes. See the operator's photographed
// 1F beauty hall, B1 produce entrance and 1M accessory aisle.
import { displayFrame } from './shinsegae-tailoring.js';

const circle = (n) =>
  Array.from({ length: n }, (_, k) => [Math.cos((k * 2 * Math.PI) / n), Math.sin((k * 2 * Math.PI) / n)]);
const ring = circle(8),
  lip = circle(10),
  shell = circle(12);
const neutral = { solid: false };
const brass = { tex: 'metal', color: 0xc2a372 },
  silver = { tex: 'metal', color: 0xd4d3cd };
const white = 0xf1efe9,
  black = 0x151616;
const cream = { tex: 'emit', color: 0xfff4d8 };
const setup = (K, P, u, v, y) => displayFrame(K, P, (a, b) => [a, b], y, u, v, 1, 0);

export function flowerShop(K, P, { y, box, sign }) {
  const random = K.rand(814176);
  const B = (u, v, w, d, h, t, m) => box(u, v, w, d, y + h, t, m, neutral);
  const wood = { tex: 'wood', color: 0x855538 },
    walnut = { tex: 'wood', color: 0x65452d };
  // The sales-floor side of the original footprint ends at the
  // wall at v = 67. Keep its concealed collision and use just the
  // exposed 0.80 m depth for the actual front, flowers and hangers.
  box(24.1, 67, 1, 1.8, y, 0.72, wood, { skip: ['n', 's', 'e', 'w', 'top', 'bottom'] });
  const mid = 66.5;
  B(24.1, mid, 1, 0.797, 0.017, 0.701, wood);
  B(24.1, mid, 1.049, 0.835, 0.713, 0.045, 0xe8dfc9);
  B(24.1, mid, 1.039, 0.823, 0.696, 0.018, brass);
  for (const s of [-1, 1]) {
    const x = 24.1 + s * 0.494;
    B(x, mid, 0.026, 0.803, 0.06, 0.086, walnut);
    B(x + s * 0.011, mid, 0.025, 0.722, 0.198, 0.381, walnut);
    B(x + s * 0.027, mid, 0.014, 0.694, 0.234, 0.305, brass);
    B(x + s * 0.034, mid, 0.012, 0.681, 0.243, 0.287, wood);
    for (const e of [-1, 1]) {
      const v = mid + 0.357 * e,
        u = 24.1 + s * 0.45;
      B(u, v, 0.045, 0.045, 0.733, 1.482, brass);
      B(u, v, 0.066, 0.064, 0.733, 0.166, black);
      B(u, v, 0.068, 0.068, 2.041, 0.129, black);
    }
  }
  B(24.1, mid - 0.41, 0.933, 0.022, 0.118, 0.51, walnut);
  B(24.1, mid - 0.427, 0.914, 0.018, 0.15, 0.458, wood);
  B(24.1, mid, 1.196, 0.875, 2.045, 0.22, black);
  B(24.1, mid, 1.207, 0.887, 2.065, 0.016, brass);
  B(24.1, mid, 1.146, 0.852, 2.011, 0.043, walnut);
  for (const s of [-1, 1]) {
    B(24.1 + s * 0.45, mid, 0.059, 0.78, 1.991, 0.021, cream);
    sign('꽃', 24.1 + s * 0.608, mid, y + 2.158, s > 0 ? 'E' : 'W', 0.33, 0.159, {
      bg: null,
      fg: '#ffecd9',
      pxPerM: 195,
    });
  }
  sign('꽃다발', 24.1, mid - 0.447, y + 2.158, 'N', 0.824, 0.146, {
    bg: null,
    fg: '#fff0cb',
    pxPerM: 218,
    bold: false,
  });
  const families = [
    [0xc95755, 0xec8575, 0xa13b3a],
    [0xeecc80, 0xf2de8c, 0xc48946],
    [0xf0e6d3, 0xfaf0de, 0xe4c8b6],
    [0xf8afa4, 0xf3c7b9, 0xc77f83],
    [0xac4152, 0xc5616a, 0x8c364b],
  ];
  const foliage = [0x496143, 0x567049, 0x83935a, 0x425a3f];
  for (let i = 0; i < 6; i++) {
    const u = 23.797 + (i % 3) * 0.3,
      v = 66.333 + Math.floor(i / 3) * 0.333;
    const { loft, panel, point: p } = setup(K, P, u, v, y + 0.758);
    const edge = i % 3,
      basket = edge === 1 ? 0.35 : 0.278;
    loft(
      shell,
      [
        [0, 0.101, 0.101],
        [0.03, 0.104, 0.104],
        [basket - 0.02, 0.137, 0.137],
        [basket, 0.141, 0.141, 0, 0, brass],
        [basket, 0.128, 0.128],
        [basket - 0.041, 0.122, 0.122, 0, 0, 0x374533],
      ],
      edge === 1 ? 0x785844 : 0xbda57e,
    );
    const colours = families[(i * 7 + 3) % families.length];
    // Stand the stems on an offset spiral, giving each head an independent
    // bend and height. Folded leaf faces and recurved pairs form the flowers.
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4 + i * 0.7,
        dx = Math.cos(a),
        dz = Math.sin(a);
      const h = basket + 0.244 + random() * 0.123 + (j === 0 ? 0.147 : 0) + (edge === 1 ? 0.121 : 0);
      const r = j === 0 ? 0.02 : 0.088 + random() * 0.066,
        x = dx * r,
        z = dz * r;
      const start = p(dx * 0.037, basket - 0.041, dz * 0.037),
        top = p(x, h, z);
      const slim = (q, c) => [q[0] + dz * c, q[1], q[2] + dx * c];
      panel(foliage[j % 4], slim(start, -0.006), slim(start, 0.006), slim(top, 0.004), slim(top, -0.004));
      for (const e of [-1, 1]) {
        const px = x * 0.73 + e * dz * 0.026,
          pz = z * 0.73 - e * dx * 0.026,
          ht = h - 0.095 - 0.052 * random();
        const base = p(px * 0.64, ht - 0.097, pz * 0.64),
          L = p(px + e * dz * 0.061, ht, pz - e * dx * 0.061),
          mid = p(px + dx * 0.025, ht + 0.02, pz + dz * 0.025),
          end = p(px + e * dz * 0.093, ht + 0.109, pz - e * dx * 0.093);
        panel(foliage[(j + 1) % 4], base, mid, end, L);
        panel(foliage[j % 4], L, end, mid, base);
      }
      const rr = 0.049 + random() * 0.022;
      for (let k = 0; k < 6; k++) {
        const t = (k * Math.PI) / 3 + a;
        const point = (th, d, ht) => p(x + rr * d * Math.cos(th), h + rr * ht, z + rr * d * Math.sin(th));
        const L = point(t - 0.55, 0.858, 0.522),
          R = point(t + 0.55, 0.858, 0.525),
          tip = point(t, 1, 0.413),
          inner = point(t, 0.345, 0.435),
          rim = point(t, 0.485, 0.741);
        panel(colours[k % 2], top, L, tip, R);
        panel(colours[(k + 1) % 2], L, inner, R, tip);
        panel(colours[2], top, R, rim, L);
      }
      loft(
        ring,
        [
          [h + 0.011, 0.024, 0.024, x, z],
          [h + 0.061, 0.016, 0.016, x, z],
          [h + 0.069, 0.008, 0.008, x, z],
        ],
        j % 3 ? 0xd69748 : 0xe6c177,
      );
    }
  }
}

// Original generated insert. The real reflected shoppers and brand
// campaign panels are deliberately omitted from the tester mirrors.
export function makeupPanel(K) {
  K.texture(
    'ssg_chanel_tester_panel',
    1024,
    384,
    (g, w, h) => {
      const rect = (c, x, y, w, h) => {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
      };
      const gradient = (x, y, u, v, cs) => {
        const q = g.createLinearGradient(x, y, u, v);
        cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c));
        return q;
      };
      const shades = [
        '#f2dccb',
        '#c09877',
        '#9c5244',
        '#8d3737',
        '#5a292c',
        '#f29b93',
        '#991b35',
        '#ca5859',
        '#d4988e',
        '#9c625a',
        '#a4353d',
        '#763741',
      ];
      rect('#151515', 0, 0, w, h);
      for (let j = 0; j < 4; j++) {
        const x = j * 256;
        rect('#050706', x + 9, 13, 238, 350);
        rect('#3c3b39', x + 13, 18, 230, 339);
        rect('#1b1c1b', x + 17, 22, 222, 331);
        if (j % 2 === 0) {
          for (let r = 0; r < 5; r++)
            for (let i = 0; i < 6; i++) {
              const a = x + 28 + i * 34,
                b = 43 + r * 46;
              rect('#070809', a, b, 30, 38);
              rect(shades[(j + r * 2 + i) % shades.length], a + 3, b + 3, 24, 30);
              rect('#ffffff55', a + 4, b + 4, 22, 4);
              rect('#ecdfdd', a + 10, b + 39, 10, 2);
            }
        } else {
          rect('#c4bcb1', x + 24, 34, 208, 226);
          rect(
            gradient(x + 24, 41, x + 219, 190, ['#808d94', '#c7d6dc', '#aec6cd', '#f2eeec', '#8caaaf']),
            x + 30,
            40,
            196,
            214,
          );
          for (let k = 0; k < 3; k++) rect('#fefaf4a0', x + 53, 67 + k * 11, 136, 5);
          rect('#f0f4efaa', x + 153, 161, 13, 73);
        }
        for (let i = 0; i < 9; i++) {
          const a = x + 28 + i * 23;
          rect('#050606', a, 290, 20, 47);
          rect(shades[(j * 3 + i) % shades.length], a + 3, 294, 14, 32);
          rect('#f0e6d8', a + 4, 328, 12, 2);
        }
      }
      rect('#ead7be', 29, 374, w - 58, 3);
    },
    [1, 1],
    { lazy: true },
  );
}

export function makeupCabinet(K, P, { x, v, y, w, d, box, T }) {
  const B = (u, v, w, d, h, t, m) => box(u, v, w, d, y + h, t, m, neutral);
  for (const f of [-1, 1]) {
    B(x, v + f * (d * 0.5 + 0.006), w * 0.981, 0.027, 0.028, 0.086, black);
    B(x, v + f * (d * 0.5 + 0.009), w * 0.953, 0.022, 0.18, 0.472, 0xc2b5a3);
    B(x, v + f * (d * 0.5 + 0.022), w * 0.933, 0.022, 0.193, 0.446, white);
    B(x, v + f * (d * 0.5 + 0.012), w * 0.981, 0.018, 0.698, 0.021, cream);
    const u = x + f * (w * 0.5 + 0.008);
    B(u, v, 0.022, d - 0.023, 0.026, 0.087, black);
    B(u, v, 0.029, d - 0.042, 0.71, 0.024, cream);
    const n = Math.max(2, Math.round(d / 0.665));
    for (let k = 0; k < n; k++) {
      const a = v + ((k + 0.5 - n * 0.5) * (d - 0.069)) / n;
      B(u, a, 0.021, (d - 0.078) / n - 0.019, 0.177, 0.484, 0xcec6b9);
      B(u + f * 0.014, a, 0.017, (d - 0.078) / n - 0.038, 0.189, 0.457, white);
      B(u + f * 0.025, a, 0.016, 0.14, 0.562, 0.023, 0x353333);
    }
    // Close the two end triangles. A former hollow ridge let the
    // customer see through one of the inclined tester surfaces.
    const { panel } = setup(K, P, ...T(x, v), y);
    const point = (a, b, h) => {
      const [X, Z] = P(...T(a, b));
      return [X, y + h, Z];
    };
    const z = v + f * (d - 0.18) * 0.5;
    const left = point(x - w * 0.39, z, 0.92),
      right = point(x + w * 0.39, z, 0.92),
      top = point(x, z, 1.485);
    if (f < 0) panel(black, left, right, top, top);
    else panel(black, right, left, top, top);
    for (let k = -2; k <= 2; k++) {
      const a = v + ((d - 0.18) * k) / 4;
      const L = point(x + f * w * 0.39, a - 0.011, 0.929),
        R = point(x + f * w * 0.39, a + 0.011, 0.929);
      const U = point(x, a + 0.011, 1.492),
        V = point(x, a - 0.011, 1.492);
      if (f > 0) panel(silver, L, R, U, V);
      else panel(silver, R, L, V, U);
    }
  }
  const colors = [0x8e3041, 0xb74948, 0xc17972, 0xe1b7a8, 0xbe4d4d];
  for (const f of [-1, 1]) {
    const z = v + f * (d / 2 - 0.083);
    B(x, z, w * 0.789, 0.101, 0.936, 0.036, 0x3a3b39);
    for (let k = 0; k < 7; k++) {
      const u = x + (k - 3) * w * 0.107;
      const { loft } = setup(K, P, ...T(u, z), y + 0.973);
      loft(
        ring,
        [
          [0, 0.024, 0.024],
          [0.078, 0.024, 0.024],
          [0.085, 0.025, 0.025, 0, 0, brass],
          [0.103, 0.018, 0.018, 0, 0, black],
          [0.158, 0.015, 0.015, 0, 0, colors[k % 5]],
        ],
        black,
      );
    }
  }
}

export function fragranceCabinet(K, P, { x, v, d, w, y, box, T }) {
  const B = (u, v, w, d, h, t, m) => box(u, v, w, d, y + h, t, m, neutral);
  for (const f of [-1, 1]) {
    const u = x + f * (w * 0.5 + 0.002);
    B(u, v, 0.023, d - 0.018, 0.032, 0.065, 0x171e29);
    B(u, v, 0.021, d - 0.022, 0.838, 0.053, silver);
    B(u + f * 0.017, v, 0.011, d - 0.054, 0.815, 0.018, cream);
    B(u + f * 0.008, v, 0.014, d - 0.078, 0.163, 0.551, 0x212e39);
    B(u + f * 0.018, v, 0.018, d - 0.111, 0.208, 0.472, 0xc5cccd);
    for (let k = -1; k <= 1; k++) {
      const z = v + k * d * 0.301;
      B(u + f * 0.027, z, 0.012, d * 0.296, 0.223, 0.433, k === 0 ? 0x505957 : 0x909b9a);
      B(u + f * 0.039, z, 0.018, 0.363, 0.433, 0.019, cream);
      for (let j = -1; j <= 1; j++) {
        const b = z + j * 0.191;
        B(u + f * 0.046, b, 0.033, 0.113, 0.239, 0.144, 0xe7e2da);
        B(u + f * 0.047, b, 0.034, 0.078, 0.383, 0.037, 0x191d1f);
        B(u + f * 0.069, b, 0.017, 0.067, 0.31, 0.042, 0x747874);
      }
    }
    const z = v + f * d * 0.5;
    B(x, z, w - 0.061, 0.033, 0.052, 0.084, 0x293844);
    B(x, z, w - 0.052, 0.028, 0.159, 0.51, 0x414b4d);
    B(x, z + f * 0.018, w - 0.105, 0.019, 0.197, 0.442, 0xacaba6);
  }
  for (let row = 0; row < 5; row++) {
    const z = v - d * 0.376 + row * d * 0.188;
    B(x, z, w - 0.075, 0.334, 0.963, 0.022, row % 2 === 1 ? 0x132433 : white);
    for (let i = 0; i < 3; i++) {
      const u = x + (i - 1) * w * 0.26;
      const { loft } = setup(K, P, ...T(u, z), y + 0.986);
      const h = 0.111 + (i === 1 ? 0.043 : 0);
      loft(
        lip,
        [
          [0, 0.044, 0.044],
          [0.012, 0.05, 0.05],
          [h - 0.036, 0.05, 0.05],
          [h - 0.015, 0.034, 0.034],
          [h, 0.027, 0.027, 0, 0, brass],
          [h + 0.011, 0.032, 0.032, 0, 0, black],
          [h + 0.045, 0.036, 0.036, 0, 0, 0x242623],
          [h + 0.064, 0.029, 0.029, 0, 0, black],
          [h + 0.071, 0.014, 0.014, 0, 0, black],
        ],
        (i + row) % 2 === 0 ? 0xebdfbf : 0xaaa183,
      );
      for (const f of [-1, 1]) {
        B(u + f * 0.039, z, 0.011, 0.073, 0.996, 0.058, white);
        B(u + f * 0.046, z, 0.005, 0.045, 1.031, 0.008, black);
      }
    }
  }
}

export function arrivalMarker({ box, y }) {
  const B = (u, v, w, d, h, t, m) => box(u, v, w, d, y + h, t, m, neutral);
  for (const e of [-1, 1]) {
    for (const s of [-1, 1]) B(42.1 + e * 0.296, 72.6 + s * 0.294, 0.027, 0.027, 0.026, 2.774, brass);
    B(42.1 + e * 0.304, 72.6, 0.022, 0.581, 0.056, 0.071, 0x776957);
    B(42.1 + e * 0.305, 72.6, 0.021, 0.579, 2.708, 0.024, brass);
    B(42.1, 72.6 + e * 0.304, 0.591, 0.022, 0.056, 0.071, 0x776957);
    B(42.1, 72.6 + e * 0.305, 0.574, 0.021, 2.708, 0.024, brass);
  }
  B(42.405, 72.6, 0.018, 0.545, 1.213, 0.811, 0x927a5e);
}

// 1M. The low cases share a cool rim along the entire island. Place the
// backlit name behind the glass, leaving the pieces visible from the aisle.
function pendant(K, P, u, v, y, scale, front, velvet, precious, jewel, turn = front > 0 ? 0 : Math.PI) {
  const { loft, panel, point } = displayFrame(K, P, (a, b) => [a, b], y, u, v, scale, turn);
  loft(shell, [
    [0, 0.109, 0.068],
    [0.015, 0.117, 0.073],
    [0.076, 0.126, 0.081, 0, 0.002],
    [0.144, 0.149, 0.064, 0, -0.007],
    [0.167, 0.129, 0.058, 0, -0.014],
    [0.194, 0.064, 0.052, 0, -0.018],
    [0.237, 0.062, 0.05, 0, -0.017],
    [0.243, 0.062, 0.05, 0, -0.017, precious],
  ], velvet);
  // The chain follows the rounded surface instead of floating above the shoulders.
  const path = [[0, 0.069, 0.091], [0.041, 0.108, 0.078], [0.068, 0.153, 0.05], [0.079, 0.186, 0.002]];
  for (const s of [-1, 1]) {
    for (let j = 1; j < path.length; j++) {
      const [x, h, d] = path[j - 1], [a, b, c] = path[j];
      const L = point(s * x - 0.003, h, -d), R = point(s * x + 0.003, h, -d);
      const A = point(s * a - 0.003, b, -c), C = point(s * a + 0.003, b, -c);
      panel(precious, L, R, C, A);
    }
  }
  loft(ring, [
    [0.034, 0.006, 0.006, 0, -0.091],
    [0.05, 0.019, 0.014, 0, -0.093, jewel],
    [0.059, 0.015, 0.012, 0, -0.093, jewel],
    [0.071, 0.004, 0.006, 0, -0.092],
  ], precious);
}

function hoops(K, P, u, v, y, metal, gem, upright = false) {
  const { point, panel } = setup(K, P, u, v, y);
  const path = (k, r, a) => {
    const t = (k * Math.PI) / 7, x = r * Math.cos(t), z = r * Math.sin(t);
    return upright ? point(x, z, a) : point(x, a, z);
  };
  const size = upright ? 0.022 : 0.051, w = upright ? 0.004 : 0.006;
  for (let k = 0; k < 14; k++) {
    const inset = (a, b) => path(k + a, size - w, b);
    const rim = (a, b) => path(k + a, size + w, b);
    const m = k % 3 ? metal : gem;
    if (upright) {
      panel(m, inset(0, w), inset(1, w), rim(1, w), rim(0, w));
      panel(m, rim(0, -w), rim(1, -w), inset(1, -w), inset(0, -w));
      panel(metal, rim(0, w), rim(1, w), rim(1, -w), rim(0, -w));
    } else {
      panel(m, rim(0, w), rim(1, w), inset(1, w), inset(0, w));
      panel(metal, rim(0, -w), rim(1, -w), rim(1, w), rim(0, w));
      panel(metal, inset(1, -w), inset(0, -w), inset(0, w), inset(1, w));
    }
  }
}

const hidden = { skip: ['top', 'bottom', 'n', 's', 'e', 'w'] };
export function mezzanineCase(K, P, { box, faceQuad, y, u, v, cv, cw, dd, name, side }) {
  const apm = name === 'APM모나코', jewel = name === '제이에스티나';
  const brand = apm ? 'APM MONACO' : name === '알로드' ? 'ALOD' : name;
  const theme = apm ? 0x446e78 : jewel ? 0xb97591 : side > 0 ? 0x736658 : 0x3a535b;
  const warm = name === '판도라' || name === '디디에두보' || jewel;
  const metal = warm ? brass : silver;
  const fabric = jewel ? 0xb99c97 : name === '장폴클라리쎄' ? 0x76586e : apm ? 0x2e4d54 : 0x3c3c3c;
  const jewelTone = jewel ? 0xe9bfca : apm ? 0x87d3dc : 0xe0d7ba;
  const cool = { tex: 'emit', color: jewel ? 0xffdee7 : 0xd3ecf1 };
  const span = apm ? 1.187 : 1.461;
  // Preserve the stock case's exact original collision, including its low front return.
  box(u, cv, cw, dd, y, 0.94, white, hidden);
  const B = (a, b, w, d, h, rise, mat) => box(u + a, v + b * side, w, d, y + h, rise, mat, neutral);
  B(0, 0, span - 0.13, 0.615, 0.028, 0.116, 0x5a5650);
  B(0, 0, span - 0.028, 0.716, 0.137, 0.733, { tex: 'ssg_gallery_reed', color: 0xe4e4dc });
  B(0, 0, span, 0.723, 0.862, 0.043, metal);
  B(0, 0, span, 0.732, 0.902, 0.024, cool);
  B(0, 0, span + 0.035, 0.748, 0.92, 0.055, white);
  B(0, 0, span - 0.06, 0.66, 0.972, 0.027, 0xd6cfbf);
  B(0, -side * 0.406, cw, 0.212, 0.13, 0.775, 0xe0dfd8);
  for (const s of [-1, 1]) {
    const back = (s < 0 ? -0.518 : 0.365) * side;
    B(0, back, cw + 0.034, 0.02, 0.231, 0.524, theme);
    B(0, back + (back < 0 ? -0.013 : 0.013), cw, 0.018, 0.253, 0.48, cool);
    for (const end of [-1, 1])
      B(s * (span / 2 - 0.051), end * 0.326, 0.022, 0.022, 0.976, 0.355, metal);
    B(s * (span / 2 - 0.053), 0, 0.041, 0.679, 1.309, 0.029, metal);
    B(0, s * 0.328, span - 0.073, 0.02, 1.309, 0.019, cool);
    B(s * (span / 2 - 0.051), 0, 0.012, 0.643, 0.998, 0.314, 'glass');
  }
  B(0, 0, span - 0.11, 0.644, 1.327, 0.009, 'glass');
  B(0, 0.326, span - 0.122, 0.012, 0.998, 0.311, 'glass');
  B(0, -0.158, span - 0.225, 0.226, 1, 0.041, white);
  for (const i of [-1, 0, 1]) {
    const a = i * span * 0.264;
    pendant(K, P, u + a, v - side * 0.151, y + 1.041, i ? 0.777 : 1, side, i ? 0xefe8d9 : fabric, metal, jewelTone);
    B(a, 0.119, 0.24, 0.197, 1, 0.021, fabric);
    if (i === 0) {
      B(0, 0.107, 0.165, 0.041, 1.021, 0.121, white);
      for (const s of [-1, 1]) hoops(K, P, u + s * 0.041, v + side * 0.137, y + 1.097, brass, jewelTone, true);
    } else hoops(K, P, u + a, v + side * 0.124, y + 1.03, metal, jewelTone);
  }
  const label = K.texture('ssg_1m_jewel_' + name, 512, 128, (g, W, H) => {
    g.fillStyle = apm ? '#37575e' : jewel ? '#855563' : side > 0 ? '#786959' : '#39484c';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff9f1';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '500 71px sans-serif';
    g.fillText(brand, W / 2, H * 0.52, W - 49);
  }, [1, 1]);
  const plane = v - side * 0.283;
  const labelWidth = Math.min(span - 0.17, apm ? 0.961 : 1.034);
  for (const s of [-1, 1]) B(s * 0.323, -0.283, 0.023, 0.025, 1.302, 0.198, metal);
  B(0, -0.283, labelWidth + 0.027, 0.036, 1.437, 0.264, metal);
  for (const face of ['N', 'S']) faceQuad(label, face, u, y + 1.452, labelWidth, 0.234, 0.022, plane);
}

export function jewelleryHall(K, P, { box, y, rot, columns, MPLAN, u, width }) {
  // The original row footings share one continuous collision.
  for (const px of columns) {
    const [, v] = MPLAN(px, 0);
    box(u, v, width, 0.73, y, 0.93, white, hidden);
  }
  const B = (x, z, w, d, h, rise, mat) => box(x, z, w, d, y + h, rise, mat, neutral);
  const pale = { tex: 'ssg_gallery_panel', color: 0xf2ece0 };
  // The old plaque was floating 32 cm off the opaque end wall. Keep every
  // reveal within the wall piers and out of both rows of customer approaches.
  const [back, centre] = MPLAN(965, 754);
  const ledge = (x, z, w, d, h, rise, mat) => B(back + x, centre + z, w, d, h, rise, mat);
  const bronze = { tex: 'metal', color: 0x7e6651 };
  ledge(0.077, -0.391, 0.048, 6.579, 0.03, 2.783, pale);
  ledge(0.11, -0.391, 0.033, 6.579, 0.035, 0.091, bronze);
  ledge(0.136, 0, 0.119, 1.927, 0.119, 2.674, { tex: 'ssg_gallery_reed', color: 0x725648 });
  ledge(0.213, 0, 0.052, 1.628, 1.329, 0.582, brass);
  ledge(0.246, 0, 0.033, 1.597, 1.347, 0.546, 0x51434b);
  for (const side of [-1, 1]) {
    ledge(0.195, side * 0.971, 0.042, 0.032, 0.124, 2.63, brass);
    ledge(0.163, side * 1.045, 0.027, 0.039, 0.191, 2.556, cream);
    const v = side * 1.94;
    ledge(0.129, v, 0.054, 1.493, 0.597, 1.781, bronze);
    ledge(0.165, v, 0.038, 1.452, 0.619, 1.736, { tex: 'ssg_gallery_panel', color: 0xa1b4b4 });
    for (let row = 0; row < 2; row++) {
      const level = 0.813 + row * 0.691;
      ledge(0.297, v, 0.271, 1.432, level, 0.039, white);
      ledge(0.427, v, 0.014, 1.434, level, 0.014, brass);
      for (let j = -1; j <= 1; j++)
        pendant(K, P, back + 0.309, centre + v + j * 0.425, y + level + 0.039,
          j ? 0.939 : 1.287, 1, j ? white : 0x4a3935, row ? silver : brass, row ? 0x45beb5 : 0xb24151, -Math.PI / 2);
    }
    ledge(0.289, v, 0.282, 1.452, 2.311, 0.052, brass);
    ledge(0.35, v, 0.131, 1.349, 2.289, 0.027, cream);
  }
  B(30.135, 84.288, 6.354, 0.141, 0.037, 2.777, pale);
  B(30.135, 84.153, 6.335, 0.439, 0.108, 0.604, { tex: 'ssg_gallery_reed', color: 0xd4bba6 });
  B(30.135, 84.129, 6.381, 0.48, 0.709, 0.048, white);
  B(30.135, 83.895, 6.315, 0.043, 0.689, 0.023, cream);
  for (let i = 0; i < 5; i++) {
    const x = 30.135 + (i - 2) * 1.234;
    B(x, 84.168, 1.193, 0.08, 0.781, 1.742, brass);
    B(x, 84.121, 1.152, 0.062, 0.806, 1.698, { tex: 'ssg_gallery_panel', color: i % 2 ? 0xa9c1c1 : 0x8c7770 });
    B(x, 83.966, 1.171, 0.286, 1.52, 0.047, white);
    for (let k = 0; k < 2; k++) {
      B(x, 83.875, 1.041, 0.091, 1.495 + 0.846 * k, 0.025, cream);
      for (const s of [-1, 1])
        pendant(K, P, x + s * 0.24, 83.984, y + 0.758 + k * 0.807, 1.251, -1, i % 2 ? 0x444c4c : white, brass, 0x83c6c9);
    }
  }
  B(30.135, 83.977, 6.359, 0.552, 2.485, 0.17, pale);
  B(30.135, 83.728, 6.213, 0.072, 2.472, 0.021, cream);
  for (const [x, z, shirt, yaw] of [[28.525, 80.359, 0x353137, rot + 0.187], [25.897, 74.365, 0x5f5046, rot - 2.92]]) {
    const [px, pz] = P(x, z);
    K.person(px, y, pz, { shirt, pants: 0x353439, rotY: yaw });
  }
}
