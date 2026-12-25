// The operator's 9F release documents the two built-in kitchen ranges,
// open dark ceiling and pale timber islands. Fixtures in each retained
// guide cell are illustrative. Dedicated brand displays are built elsewhere.
import { displayFrame } from './shinsegae-tailoring.js';

const atlas = 'ssg_appliance_faces';
const steel = { tex: 'metal', color: 0xb2b1ac },
  silver = { tex: 'metal', color: 0xd7d3c9 };
const white = 0xeeeae1,
  ivory = 0xe4dccd,
  graphite = 0x292a29,
  black = 0x151817;
const walnut = { tex: 'wood', color: 0x845742 },
  oak = { tex: 'wood', color: 0xd8b886 };
const brushed = { tex: 'ssg_gallery_reed', color: 0xbdbab1 },
  brass = 0xba9157;
const warm = { tex: 'emit', color: 0xffedca };
const turn = 2 * Math.PI;
const circle = (n) => Array.from({ length: n }, (_, i) => [Math.cos((i * turn) / n), Math.sin((i * turn) / n)]);
const ring = circle(10);
const rim = circle(12);

// Two generated landscapes share the atlas with the reflective doors,
// grille, glasswork, hob and appliance controls. No external media.
export function prepareAppliances(K) {
  K.texture(
    atlas,
    1024,
    512,
    (g, w, h) => {
      const rand = K.rand(122511);
      const fill = (color, x, y, w, h) => {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
      };
      const linear = (colors, x, y, u, v) => {
        const grad = g.createLinearGradient(x, y, u, v);
        colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
        return grad;
      };
      const disc = (x, y, r, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, r, 0, turn);
        g.fill();
      };
      for (let j = 0; j < 2; j++) {
        g.save();
        g.translate(j * 512, 0);
        g.beginPath();
        g.rect(0, 0, 512, 256);
        g.clip();
        fill(
          linear(
            j ? ['#081f42', '#015a79', '#6cc8c7', '#d9ecd9'] : ['#1e284a', '#705875', '#ed995a', '#f7c573'],
            0,
            0,
            0,
            213,
          ),
          0,
          0,
          512,
          256,
        );
        disc(j ? 114 : 352, 108, 43, j ? '#ecf8de' : '#fff6c9');
        const colours = j
          ? ['#5a909a', '#417683', '#215570', '#193e5c', '#102e46']
          : ['#c37764', '#91525f', '#573c5d', '#32284d', '#20223e'];
        for (let k = 0; k < 5; k++) {
          let slope = 0;
          g.fillStyle = colours[k];
          g.beginPath();
          g.moveTo(-2, 260);
          for (let x = 0; x < 516; x += 2) {
            slope = slope * 0.84 + rand() * 4 - 2;
            const height =
              113 + k * 27 + 22 * Math.sin(x * 0.015 + k * 5) + 12 * Math.cos(x * 0.038 + k * 0.8) + slope * 1.6;
            g.lineTo(x, height);
          }
          g.lineTo(516, 260);
          g.fill();
        }
        for (let k = 0; k < 150; k++) fill('#fff9da94', rand() * 512, rand() * 78, 1.1, 1.1);
        g.restore();
      }
      g.save();
      g.translate(0, 256);
      fill(linear(['#181c1f', '#464b4d', '#212529', '#1c2226', '#363535'], 0, 0, 225, 150), 0, 0, 256, 256);
      for (let j = 0; j < 6; j++) fill(j % 2 ? '#bab5a25c' : '#00000088', 19, 40 + j * 32, 217, 3);
      for (let j = 0; j < 240; j += 6) fill('#3d373057', j, 0, 2, 256);
      fill('#101213', 256, 0, 256, 256);
      for (let k = 0; k < 2; k++) {
        const x = 322 + k * 124;
        for (const [r, c] of [
          [53, '#4b4948'],
          [51, '#151719'],
          [28, '#3a3937'],
          [26, '#131618'],
        ]) {
          disc(x, 120, r, c);
        }
        for (const [a, b] of [
          [-5, 0],
          [0, -5],
        ])
          fill('#a1a1a3', x + a, 120 + b, 1 - 2 * a, 1 - 2 * b);
      }
      for (let i = 0; i < 13; i++) fill(i === 2 ? '#f4492d' : '#7f8988', 289 + i * 15, 223, 8, 2);
      fill(linear(['#0b0e0e', '#343739', '#0f1111', '#0c0c0c'], 512, 0, 768, 96), 512, 0, 256, 256);
      for (let y = 5; y <= 255; y += 8)
        for (let x = 518; x < 764; x += 8) disc(x + (y % 16 === 5 ? 0 : 4), y, 2, '#000000bd');
      fill(linear(['#171b1b', '#313634', '#11181e'], 768, 0, 1024, 256), 768, 0, 256, 256);
      for (let i = 0; i < 3; i++) {
        const y = 45 + i * 85;
        for (let k = 0; k < 4; k++) disc(795 + 16 * k, y + 11, 3, k === i ? '#ff633f' : '#a9b2b2');
        for (const [k, c] of [
          [17, '#646965'],
          [15, '#171c1e'],
          [10, '#333939'],
        ])
          disc(976, y, k, c);
        g.fillStyle = '#e4f6ff';
        g.font = 'bold 27px monospace';
        g.textAlign = 'center';
        g.fillText(['12:40', '180°', '09:00'][i], 896, y + 11);
        fill('#acb8ba', 789, y - 8, 58, 2);
      }
      g.restore();
    },
    [1, 1],
    { lazy: true },
  );
}

const tiles = [
  [0, 0, 512, 256],
  [512, 0, 512, 256],
  [0, 256, 256, 256],
  [256, 256, 256, 256],
  [512, 256, 256, 256],
  [768, 256, 256, 85],
  [768, 341, 256, 85],
  [768, 426, 256, 86],
].map(([x, y, w, h]) => {
  const u = (x + 2) / 1024,
    v = 1 - (y + h - 2) / 512,
    r = (x + w - 2) / 1024,
    t = 1 - (y + 2) / 512;
  return [
    [u, v],
    [r, v],
    [r, t],
    [u, t],
  ];
});
const face = { tex: atlas };
const fit = (K, P, { ST, y }, a, b, h) => displayFrame(K, P, ST, y + h, a, b, 1, 0);

function picture({ panel, point: t }, tile, w, h, flat = false) {
  const p = flat ? (x, y) => t(x, 0, y) : (x, y) => t(x, y, 0);
  panel(face, p(-w / 2, 0), p(w / 2, 0), p(w / 2, h), p(-w / 2, h), tiles[tile]);
}

// Front-facing turned profiles for glass lenses, speaker cones, burners
// and dials. The inner end of a cone may be set behind its outer ring.
function driver({ panel, point }, r, sections, n = rim) {
  let prior;
  for (const [radius, z, m] of sections) {
    const row = n.map(([x, y]) => point(x * r * radius, y * r * radius, -z * r));
    if (prior)
      for (let i = 0; i < n.length; i++) {
        const j = (i + 1) % n.length;
        panel(m, prior[i], prior[j], row[j], row[i]);
      }
    prior = row;
  }
}
const knob = [
  [1, 0],
  [0.93, 0.39, steel],
  [0.77, 0.49, silver],
  [0, 0.48, graphite],
];
const woofer = [
  [1, 0],
  [0.94, 0.075, steel],
  [0.8, 0.1, graphite],
  [0.73, 0.086, black],
  [0.38, 0.016, 0x3d4244],
  [0.29, 0.08, 0x111414],
  [0, 0.13, graphite],
];
const lens = [
  [1, 0],
  [1, 0.34, graphite],
  [1.03, 0.45, steel],
  [1.02, 0.5, black],
  [0.92, 0.57, 0x515857],
  [0.78, 0.57, black],
  [0.65, 0.44, graphite],
  [0.42, 0.48, 0x254047],
  [0.27, 0.53, 0x263941],
  [0, 0.58, 0x102121],
];

export function tableService(K, P, ctx, B) {
  const { name, Wf: W, Dp: D } = ctx;
  const pans = /휘슬러|WMF|즈윌링|모비엘|키친툴|쿠킹/.test(name);
  const glass = /리델|바카라|크리스토플|라리끄|생루이/.test(name);
  const bronze = name === '놋담',
    tea = name === 'Tea Note';
  const colours = bronze
    ? [0xe2c38b, 0xbf9a5c]
    : tea
      ? [0x4c5c51, 0xcfccb2, 0x7b543c]
      : [0xddd6c5, 0xf0eee8, 0xc2cbc1, 0xece6d8];
  return (a, b, h, i) => {
    if (a < 0.36 || a > W - 0.36 || b < 0.36 || b > D - 0.36) return;
    const { loft } = fit(K, P, ctx, a, b, h);
    if (pans) {
      const finish = i % 2 ? steel : 0xb27a53;
      loft(
        ring,
        [
          [0, 0.102, 0.102],
          [0.012, 0.127, 0.127],
          [0.147, 0.139, 0.139],
          [0.154, 0.145, 0.145, 0, 0, silver],
          [0.173, 0.071, 0.071, 0, 0, finish],
          [0.177, 0.014, 0.014, 0, 0, steel],
          [0.201, 0.022, 0.022, 0, 0, graphite],
        ],
        finish,
      );
      for (const d of [-1, 1]) B(a + d * 0.151, b, 0.063, 0.036, h + 0.122, 0.02, graphite);
    } else if (/마이도/.test(name)) {
      B(a, b, 0.27, 0.17, h, 0.032, oak);
      for (const [j, c] of [
        [-1, steel],
        [0, silver],
        [1, steel],
      ]) {
        B(a + 0.039, b + j * 0.049, 0.14, 0.033, h + 0.032, 0.008, c);
        B(a - 0.075, b + j * 0.049, 0.093, 0.023, h + 0.033, 0.022, j === 0 ? walnut : graphite);
      }
    } else if (glass) {
      loft(
        ring,
        [
          [0, 0.039, 0.039],
          [0.006, 0.039, 0.039],
          [0.012, 0.005, 0.005],
          [0.116, 0.005, 0.005],
          [0.138, 0.044, 0.044],
          [0.166, 0.053, 0.053],
          [0.235, 0.042, 0.042],
        ],
        'glass',
        -1,
        false,
      );
    } else {
      const accent = colours[i % colours.length],
        border = bronze ? 0x825938 : i % 2 ? 0x40617b : 0x997655;
      const l = i % 3;
      if (l !== 2) {
        loft(
          ring,
          [
            [0, 0.075, 0.075],
            [0.012, 0.083, 0.083],
            [0.036, 0.132, 0.132],
            [0.042, 0.132, 0.132, 0, 0, border],
            [0.052, 0.126, 0.126, 0, 0, accent],
            [0.069, 0.142, 0.142],
            [0.075, 0.142, 0.142, 0, 0, border],
            [0.078, 0.135, 0.135],
            [0.066, 0.087, 0.087],
          ],
          accent,
        );
        if (l === 1) return;
      }
      const base = l === 2 ? 0 : 0.066;
      loft(
        ring,
        [
          [base, 0.04, 0.04],
          [base + 0.008, 0.042, 0.042],
          [base + 0.025, 0.062, 0.062],
          [base + 0.087, 0.069, 0.069],
          [base + 0.094, 0.07, 0.07, 0, 0, border],
          [base + 0.094, 0.064, 0.064],
          [base + 0.035, 0.053, 0.053, 0, 0, bronze ? 0xc69956 : 0xc1b8a1],
        ],
        l === 2 ? accent : white,
      );
      if (!bronze) {
        B(a + 0.092, b, 0.022, 0.022, h + base + 0.036, 0.043, accent);
        for (const dh of [0.03, 0.077]) B(a + 0.083, b, 0.04, 0.022, h + base + dh, 0.011, accent);
      }
    }
  };
}

// End stanchions, inset lighting and drawer fronts sit behind the same
// clear apron as the original shelves. The small envelope preserves
// the short end bays beside the escalators.
export function lightShelf(B, a, b, w, rows) {
  if (w < 0.98) return;
  const d = 0.428,
    width = w - 0.033;
  B(a, b - 0.057, width - 0.082, d, 0.074, 0.42, walnut);
  B(a, b - 0.057, width - 0.151, d - 0.055, 0.046, 0.04, graphite);
  const n = Math.max(1, Math.floor(width / 0.635));
  for (let i = 0; i < n; i++) {
    const x = a + ((i + 0.5 - n * 0.5) * (width - 0.133)) / n;
    B(x, b - 0.274, (width - 0.133) / n - 0.011, 0.028, 0.11, 0.349, walnut);
    B(x, b - 0.294, 0.157, 0.021, 0.387, 0.011, brass);
  }
  for (const u of [a - width / 2, a + width / 2]) {
    B(u, b - 0.083, 0.048, 0.441, 0.083, 2.379, walnut);
    B(u, b - 0.314, 0.023, 0.023, 0.121, 2.279, brass);
  }
  B(a, b - 0.085, width, 0.458, 2.404, 0.061, walnut);
  const h = rows === 3 ? 2.377 : 1.818;
  if (rows === 2) B(a, b - 0.071, width, 0.441, h, 0.03, walnut);
  B(a, b - 0.218, width - 0.077, 0.083, h - 0.018, 0.017, warm);
  for (let i = 0; i < rows; i++) B(a, b - 0.318, width - 0.024, 0.021, 0.516 + i * 0.61, 0.053, 0xb88a5d);
}

export function applianceRoom(K, P, ctx, { B, table, islands, sideWidth, eachStock }) {
  const { name, Wf: W, Dp: D, fsign, y } = ctx;
  const at = (a, b, h) => fit(K, P, ctx, a, b, h);
  const valid = (a, b, rx, rz) => a - rx > 0.199 && b - rz > 0.199 && a + rx < W - 0.199 && b + rz < D - 0.199;
  const price = (a, b, h) => {
    B(a, b, 0.12, 0.057, h, 0.014, steel);
    B(a, b, 0.115, 0.022, h + 0.014, 0.088, white);
    for (let i = 0; i < 3; i++) B(a, b - 0.012, 0.076 - i * 0.017, 0.02, h + 0.045 + i * 0.013, 0.004, 0x434946);
  };
  const coffee = /유라|라마르조코|드롱기|브레빌/.test(name);
  const coffeeMachine = (a, b, h, i) => {
    const body = i % 4 === 0 ? 0x843831 : i % 3 === 1 ? graphite : i % 3 === 2 ? ivory : steel;
    B(a, b + 0.01, 0.286, 0.251, h, 0.038, graphite);
    B(a, b + 0.04, 0.297, 0.172, h + 0.037, 0.237, body);
    B(a, b - 0.025, 0.294, 0.278, h + 0.244, 0.117, body);
    B(a, b - 0.069, 0.29, 0.21, h + 0.013, 0.028, steel);
    B(a, b - 0.167, 0.254, 0.026, h + 0.261, 0.084, graphite);
    B(a, b - 0.131, 0.053, 0.056, h + 0.195, 0.05, silver);
    B(a, b - 0.105, 0.171, 0.13, h + 0.04, 0.011, black);
    for (const s of [-1, 1]) {
      driver(at(a + s * 0.086, b - 0.182, h + 0.305), 0.024, knob, ring);
      B(a + s * 0.021, b - 0.129, 0.017, 0.03, h + 0.162, 0.042, steel);
    }
    picture(at(a, b - 0.182, h + 0.284), 5, 0.095, 0.043);
    const cup = at(a, b - 0.106, h + 0.052);
    cup.loft(
      ring,
      [
        [0, 0.026, 0.026],
        [0.007, 0.03, 0.03],
        [0.063, 0.047, 0.047],
        [0.066, 0.044, 0.044],
        [0.053, 0.039, 0.039, 0, 0, 0x6d4125],
      ],
      white,
    );
    B(a + 0.049, b - 0.105, 0.024, 0.022, h + 0.09, 0.018, white);
    B(a, b, 0.276, 0.212, h + 0.364, 0.019, steel);
    if (i % 2)
      at(a, b, h + 0.382).loft(
        ring,
        [
          [0, 0.072, 0.072],
          [0.066, 0.091, 0.091],
          [0.072, 0.09, 0.09, 0, 0, graphite],
        ],
        0x463833,
      );
  };
  const hiFi = (a, b, h, i) => {
    const body = i % 4 === 0 ? walnut : i % 3 ? black : white;
    B(a, b, 0.223, 0.209, h, 0.354, body);
    if (i % 3 === 1) picture(at(a, b - 0.106, h + 0.009), 4, 0.204, 0.336);
    else {
      driver(at(a, b - 0.107, h + 0.267), 0.035, knob, ring);
      driver(at(a, b - 0.108, h + 0.114), 0.086, woofer);
    }
  };
  const camera = (a, b, h, i) => {
    B(a, b, 0.217, 0.11, h, 0.151, i % 5 === 2 ? white : graphite);
    B(a, b, 0.21, 0.114, h + 0.138, 0.03, i % 2 === 0 ? steel : graphite);
    B(a - 0.075, b - 0.065, 0.068, 0.077, h + 0.006, 0.134, black);
    B(a + 0.019, b + 0.005, 0.067, 0.076, h + 0.163, 0.022, graphite);
    B(a - 0.067, b - 0.012, 0.04, 0.042, h + 0.168, 0.016, silver);
    driver(at(a + 0.024, b - 0.049, h + 0.076), 0.057, lens);
    driver(at(a + 0.024, b - 0.084, h + 0.076), 0.048, lens);
  };
  const filter = (a, b, h, i, dyson = false) => {
    const col = i % 3 === 0 ? 0x52575a : white;
    const body = at(a, b, h);
    body.loft(
      rim,
      [
        [0, 0.092, 0.092],
        [0.018, 0.105, 0.105],
        [0.184, 0.101, 0.101],
        [0.203, 0.084, 0.084, 0, 0, silver],
      ],
      col,
    );
    if (dyson) {
      const shell = at(a, b - 0.033, h + 0.318);
      driver(shell, 0.121, [
        [1, -0.53],
        [1, 0.03, silver],
        [0.83, 0.07, col],
        [0.8, -0.4, 0x485d69],
      ]);
      driver(at(a, b - 0.1, h + 0.1), 0.025, knob, ring);
    } else {
      B(a, b - 0.094, 0.108, 0.024, h + 0.056, 0.052, graphite);
      picture(at(a, b - 0.109, h + 0.062), 5, 0.095, 0.039);
      body.loft(
        ring,
        [
          [0.198, 0.078, 0.078],
          [0.211, 0.096, 0.096],
          [0.225, 0.09, 0.09, 0, 0, graphite],
        ],
        col,
      );
    }
  };
  const toaster = (a, b, h, i) => {
    B(a, b, 0.34, 0.235, h, 0.252, i % 2 === 0 ? white : graphite);
    B(a, b - 0.121, 0.306, 0.033, h + 0.064, 0.151, black);
    picture(at(a, b - 0.14, h + 0.073), 2, 0.28, 0.104);
    B(a, b - 0.157, 0.275, 0.029, h + 0.189, 0.019, silver);
    for (const da of [-0.119, 0.119]) driver(at(a + da, b - 0.119, h + 0.035), 0.025, knob, ring);
    picture(at(a, b - 0.12, h + 0.023), 6, 0.102, 0.027);
  };
  const curtain = (a, b, h, i) => {
    const col = i % 3 === 2 ? 0x69736f : i % 3 === 1 ? 0xe4dbcd : white;
    B(a, b, 0.27, 0.236, h, 0.334, col);
    B(a, b, 0.282, 0.247, h + 0.335, 0.024, graphite);
    B(a, b, 0.28, 0.24, h + 0.359, 0.026, col);
    driver(at(a, b - 0.119, h + 0.271), 0.032, knob);
    B(a, b - 0.124, 0.15, 0.024, h + 0.064, 0.021, 0xb9b9ac);
  };
  const display = (a, b, h, i, row = 0) => {
    if (!valid(a, b, 0.192, 0.195)) return;
    i += row;
    if (/캐논|소니|라이카|핫셀블라드/.test(name)) camera(a, b, h, i);
    else if (coffee) coffeeMachine(a, b, h, i);
    else if (/포칼|B&O|게이즈/.test(name)) hiFi(a, b, h, i);
    else if (/다이슨|루메나|샤크/.test(name)) filter(a, b, h, i, /다이슨/.test(name) || i % 2 === 0);
    else if (/발뮤다|린나이/.test(name)) toaster(a, b, h, i);
    else curtain(a, b, h, i);
  };
  const tower = (a, b, h, i) => {
    const finish = i % 4 === 0 ? steel : i % 4 === 1 ? 0xa8afa7 : i % 4 === 2 ? ivory : 0x6b6c6a;
    B(a, b, 0.83, 0.685, h, 0.112, black);
    B(a, b, 0.872, 0.64, h + 0.084, 1.868, graphite);
    for (const da of [-1, 1]) {
      B(a + da * 0.218, b - 0.348, 0.427, 0.065, h + 0.09, 0.677, finish);
      B(a + da * 0.218, b - 0.348, 0.427, 0.065, h + 0.786, 1.16, finish);
      if (i % 2 === 0) B(a + da * 0.04, b - 0.407, 0.031, 0.052, h + 0.906, 0.525, silver);
    }
    if (i % 2 === 1) {
      B(a + 0.211, b - 0.387, 0.283, 0.024, h + 1.29, 0.286, black);
      picture(at(a + 0.211, b - 0.401, h + 1.31), i % 2, 0.251, 0.194);
      picture(at(a + 0.211, b - 0.401, h + 1.512), 5, 0.251, 0.039);
    }
    B(a - 0.32, b - 0.388, 0.119, 0.022, h + 1.809, 0.025, steel);
  };
  const oven = (a, b, h, upper) => {
    B(a, b, 0.627, 0.568, h, 0.67, steel);
    B(a, b - 0.287, 0.612, 0.053, h + 0.023, 0.62, graphite);
    picture(at(a, b - 0.315, h + 0.096), 2, 0.516, 0.312);
    for (const s of [-1, 1]) {
      B(a + s * 0.226, b - 0.335, 0.042, 0.06, h + 0.444, 0.022, silver);
      driver(at(a + 0.217 * s, b - 0.316, h + 0.553), 0.039, knob);
    }
    B(a, b - 0.365, 0.533, 0.027, h + 0.44, 0.035, silver);
    picture(at(a, b - 0.316, h + 0.517), upper ? 6 : 5, 0.222, 0.079);
    for (let i = 0; i < 3; i++) B(a, b - 0.316, 0.5, 0.021, h + 0.028 + i * 0.019, 0.009, black);
  };
  const hob = (a, b, h) => {
    B(a, b, 0.716, 0.426, h, 0.035, graphite);
    picture(at(a, b - 0.203, h + 0.036), 3, 0.684, 0.393, true);
  };
  const island = (a, b, w = 2.8) => {
    const finish = name === 'LG' ? oak : walnut;
    B(a, b, w - 0.2, 0.866, 0.027, 0.087, graphite);
    B(a, b, w - 0.09, 0.91, 0.111, 0.797, finish, { solid: true });
    const n = Math.round((w - 0.1) / 0.56);
    for (let i = 0; i < n; i++) {
      const x = a + ((i + 0.5 - n * 0.5) * (w - 0.14)) / n,
        width = (w - 0.14) / n - 0.016;
      B(x, b - 0.455, width, 0.034, 0.123, 0.761, i % 5 !== 3 ? finish : steel);
      B(x, b - 0.479, width - 0.036, 0.022, 0.787, 0.019, graphite);
    }
    B(a, b, w, 0.998, 0.908, 0.072, { tex: 'ssg_gallery_panel', color: 0xe1ded6 });
    for (const d of [-1, 1]) B(a + (d * (w - 0.075)) / 2, b, 0.074, 0.998, 0.033, 0.879, ivory);
    hob(a - w * 0.19, b, 0.98);
    if (w > 2.1) coffeeMachine(a + w * 0.295, b + 0.064, 0.98, 2);
    if (w > 2.8) {
      B(a + 0.295, b, 0.48, 0.32, 0.976, 0.018, steel);
      B(a + 0.295, b, 0.431, 0.277, 0.994, 0.009, 0x7e7e76);
      B(a + 0.295, b + 0.182, 0.034, 0.038, 0.98, 0.334, steel);
      B(a + 0.295, b + 0.087, 0.034, 0.202, 1.28, 0.034, steel);
      B(a + 0.295, b - 0.003, 0.034, 0.034, 1.215, 0.071, steel);
    }
    price(a - w * 0.414, b - 0.338, 0.98);
    for (const da of [-0.26, 0.26]) B(a + w * da, b, 0.025, 0.025, 2.304, 1.447, graphite);
    B(a, b, w * 0.688, 0.11, 2.25, 0.086, black);
    B(a, b, w * 0.658, 0.084, 2.238, 0.017, warm);
  };
  const tv = (a, b, width, index, h) => {
    const height = width * 0.562;
    B(a, b, width + 0.045, 0.065, h, height + 0.04, black);
    picture(at(a, b - 0.034, h + 0.02), index, width, height);
    B(a, b + 0.024, width * 0.88, 0.052, h + 0.03, height - 0.05, graphite);
    B(a, b, width * 0.084, 0.055, h - 0.131, 0.13, graphite);
    B(a, b, width * 0.26, 0.303, h - 0.157, 0.028, graphite);
  };
  const media = (a, b, w, i) => {
    B(a, b, w - 0.12, 0.609, 0.03, 0.095, graphite);
    B(a, b, w, 0.65, 0.124, 0.527, i ? walnut : oak, { solid: true });
    B(a, b, w + 0.069, 0.716, 0.65, 0.051, white);
    tv(a, b, w * 0.727, i, 0.857);
    for (const s of [-1, 1]) hiFi(a + s * (w * 0.5 - 0.19), b, 0.701, i + 1);
    const n = Math.round(w / 0.68);
    for (let j = 1; j < n; j++) B(a + (j / n - 0.5) * w, b - 0.327, 0.021, 0.023, 0.129, 0.517, graphite);
    price(a + w * 0.29, b - 0.25, 0.702);
  };

  if ((name === 'LG' || name === '삼성') && W > 10 && D > 10) {
    const lg = name === 'LG',
      finish = lg ? oak : walnut,
      rear = D - 0.727;
    const bank = Math.min(W - 1, lg ? 9.44 : 19.86);
    const height = 2.72;
    B(W / 2, rear, bank, 0.7, 0.024, height - 0.024, finish, { solid: true });
    B(W / 2, rear - 0.4, bank + 0.12, 0.853, height, 0.109, finish);
    B(W / 2, rear - 0.78, bank, 0.059, height - 0.031, 0.034, warm);
    const n = Math.round(bank / 0.985),
      bay = bank / n;
    for (let j = 0; j < n; j++) {
      const a = W / 2 + (j + 0.5 - n * 0.5) * bay;
      B(a, rear - 0.354, bay - 0.024, 0.032, 2, 0.654, finish);
      B(a, rear - 0.371, bay * 0.37, 0.024, 2.044, 0.018, steel);
      if (j % 5 === 1 || j % 5 === 2) {
        B(a, rear - 0.374, 0.85, 0.292, 0.054, 1.937, graphite);
        oven(a, rear - 0.37, 0.547, false);
        oven(a, rear - 0.37, 1.227, true);
        B(a, rear - 0.61, 0.719, 0.039, 0.123, 0.382, finish);
      } else tower(a, rear - 0.346, 0.037, j + (lg ? 0 : 2));
    }
    fsign(lg ? 'SIGNATURE KITCHEN SUITE' : 'D A C O R', W / 2, rear - 0.858, y + 2.473, lg ? 3.12 : 2.16, 0.194, {
      bg: null,
      fg: '#f6f1e8',
      pxPerM: 150,
    });
    // On the perimeter wall only. Face the inset panels into the shop
    // so that the opposite open edge remains accessible from the aisle.
    const panels = lg ? 5 : 2,
      span = (D - 3.42) / panels;
    for (let i = 0; i < panels; i++) {
      const a = W - 0.295,
        b = 1.17 + span * (i + 0.5),
        width = span - 0.067;
      B(a, b, 0.096, width, 0.126, 3.076, finish);
      B(a - 0.049, b, 0.039, width - 0.126, 0.184, 2.932, i % 2 === 0 ? 0xbdb3a5 : brushed);
      B(a - 0.102, b, 0.13, width - 0.156, 2.951, 0.141, finish);
      B(a - 0.152, b, 0.049, width - 0.231, 2.939, 0.013, warm);
      B(a - 0.048, b, 0.153, width - 0.137, 0.067, 0.103, graphite);
      if (i % 2 === 1) continue;
      B(a - 0.102, b, 0.16, width - 0.41, 0.852, 1.908, finish);
      B(a - 0.187, b, 0.029, width - 0.495, 0.902, 1.805, 0xd8d0c6);
      const plane = at(a - 0.211, b, 1.041);
      const F = (t, h) => plane.point(0, h, -t);
      const side = width * 0.5 - 0.343;
      plane.panel(face, F(-side, 0), F(side, 0), F(side, 1.524), F(-side, 1.524), tiles[i % 4 === 0 ? 0 : 1]);
      B(a - 0.164, b, 0.25, width - 0.394, 0.647, 0.212, finish);
    }
    if (lg) {
      media(W * 0.263, 4.63, 3.784, 1);
      media(W * 0.737, 4.63, 3.784, 0);
      for (const side of [-1, 1]) {
        const a = W / 2 + side * W * 0.235;
        island(a, 11.5, 3.477);
        island(a, 16.11, 3.224);
        const b = 7.09;
        B(a, b, 3.36, 0.78, 0.033, 0.159, oak, { solid: true });
        for (let j = -1; j <= 1; j++) tower(a + 1.043 * j, b, 0.197, j + 1);
      }
    } else {
      for (const side of [-1, 1]) {
        media(W / 2 + side * W * 0.32, 3.24, 4.2, side > 0 ? 1 : 0);
        island(W / 2 + side * W * 0.139, 5.527, 4.011);
        island(W / 2 + side * W * 0.391, 6.244, 2.593);
      }
    }
    return;
  }
  const builtIn = /밀레|리페르|가게나우/.test(name);
  if (builtIn) {
    const n = Math.max(1, Math.min(6, Math.floor((W - 0.55) / 1.01)));
    for (let i = 0; i < n; i++) {
      const a = W / 2 + i - (n - 1) / 2,
        b = D - 0.676;
      if (!valid(a, b, 0.449, 0.43)) continue;
      if (i % 2 === 1) tower(a, b, 0.034, i);
      else {
        B(a, b, 0.722, 0.637, 0.032, 0.937, steel);
        oven(a, b - 0.102, 0.186, false);
        hob(a, b, 0.971);
      }
    }
  } else eachStock(display, 2);
  for (const [j, a] of islands.entries()) {
    const w = Math.min(1.6, sideWidth - 0.2),
      b = D * 0.4;
    if (!valid(a, b, w * 0.5, 0.416)) continue;
    if (builtIn && w > 1.34 && D > 4) {
      island(a, b, w);
      continue;
    }
    if (D < 2.34 || w < 0.89) continue;
    table(a, b, w, 0.819, 0.827, oak);
    B(a, b, w - 0.07, 0.769, 0.07, 0.757, brushed);
    B(a, b, w - 0.062, 0.752, 0.045, 0.073, graphite);
    if (builtIn) hob(a, b, 0.904);
    else {
      if (w > 1.18) {
        display(a - 0.293, b, 0.903, j + 1);
        display(a + 0.293, b, 0.903, j + 2);
      } else display(a, b, 0.903, j + 1);
      price(a - w * 0.342, b - 0.291, 0.904);
    }
  }
}

// The remaining Alessi footprint between the two aisles is just under
// two metres deep. All stock sits below eye height on this open plinth.
export function openCounter(K, P, ctx) {
  const { Wf: w, Dp: d, fb, y, fsign } = ctx;
  const a = w / 2,
    b = d * 0.59;
  const B = (u, v, du, dv, h, rise, mat) => fb(u, v, du, dv, y + h, rise, mat);
  const dish = tableService(K, P, ctx, B);
  B(a, b, 1.235, 0.588, 0.02, 0.115, graphite);
  B(a, b, 1.327, 0.659, 0.132, 0.558, brushed);
  B(a, b, 1.355, 0.693, 0.68, 0.015, warm);
  B(a, b, 1.401, 0.72, 0.695, 0.06, white);
  B(a, b - 0.34, 1.03, 0.033, 0.319, 0.218, 0x812b24);
  fsign('ALESSI', a, b - 0.363, y + 0.43, 0.69, 0.137, { bg: null, fg: '#fff8eb', pxPerM: 298 });
  for (const side of [-1, 1]) {
    dish(a + side * 0.433, b - 0.153, 0.755, 0);
    dish(a + side * 0.438, b + 0.153, 0.755, 1);
  }
  // Turned stainless carafe with a narrow collar and a raised bail.
  const { loft } = fit(K, P, ctx, a, b, 0.755);
  loft(
    rim,
    [
      [0, 0.097, 0.097],
      [0.013, 0.127, 0.127],
      [0.035, 0.129, 0.129, 0, 0, graphite],
      [0.164, 0.115, 0.115, 0, 0, silver],
      [0.218, 0.071, 0.071],
      [0.288, 0.061, 0.061, 0, 0, silver],
      [0.294, 0.073, 0.073, 0, 0, black],
      [0.313, 0.073, 0.073],
      [0.326, 0.017, 0.017],
      [0.347, 0.02, 0.02, 0, 0, black],
    ],
    steel,
  );
  B(a - 0.116, b, 0.102, 0.023, 1.013, 0.021, steel);
  B(a - 0.157, b, 0.024, 0.032, 0.864, 0.161, graphite);
  B(a - 0.123, b, 0.071, 0.023, 0.858, 0.015, steel);
}
