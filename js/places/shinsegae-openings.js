// December guide revisions within the original grey cells. Only the 2F
// chrome, stone and botanical finishes are reconstructed from branch photos.
// The exact shop windows, casework, stock and doors are estimates.
import { drape, smallLeather } from './shinsegae-tailoring.js';
const lilac = 'ssg_shop_lilac',
  grille = 'ssg_shop_perforation',
  petals = 'ssg_shop_plants';
const marble = { tex: lilac, gloss: 0.52 },
  metal = { color: 0xa9a29a, gloss: 0.78 },
  leather = 0x282425,
  steel = 0x5e5d58;
const oak = { tex: 'wood', color: 0xdab58c },
  walnut = { tex: 'wood', color: 0x825c3b };
const lamp = { tex: 'emit', color: 0xfff3dd };

export function prepareOpenings(K) {
  K.texture(
    lilac,
    384,
    384,
    (g, w, h) => {
      const rng = K.rand(281919);
      g.fillStyle = '#f1eeec';
      g.fillRect(0, 0, w, h);
      for (let k = 0; k < 38; k++) {
        const x = rng() * w,
          y = rng() * h;
        const tint = g.createRadialGradient(x, y, 0, x, y, Math.max(3, rng() * 82));
        tint.addColorStop(0, '#aea4ae39');
        tint.addColorStop(1, '#a692a500');
        g.fillStyle = tint;
        g.fillRect(0, 0, w, h);
      }
      for (let t = 0; t < 8; t++) {
        const line = [],
          base = w * rng(),
          tilt = 0.36 + 0.37 * rng();
        let x = base;
        for (let y = 0; y <= h; y += 6) {
          if (y > 0) x += rng() * 9 - 4.55;
          line.push([base - y * tilt + (x - base) * Math.sin((Math.PI * y) / h), y]);
        }
        for (let j = 0; j < 6; j++) {
          g.strokeStyle = j === 5 ? (t % 4 === 0 ? '#58465186' : '#97859d43') : '#8d748d25';
          g.lineWidth = j === 5 ? (t % 4 === 0 ? 1.63 : 0.47) : rng() * 2.55;
          for (let shift = 0; shift < 2; shift++) {
            g.beginPath();
            for (const [u, v] of line) g.lineTo(u + w * shift + (rng() - 0.5) * j * 2.2, v);
            g.stroke();
          }
        }
      }
      g.fillStyle = '#7d717c41';
      g.fillRect(0, 0, 1, h);
      g.fillRect(0, 0, w, 1);
    },
    [2.35, 2.35],
    { lazy: true },
  );
  K.texture(
    grille,
    64,
    64,
    (g, w, h) => {
      g.fillStyle = '#b9ac9a';
      g.fillRect(0, 0, w, h);
      for (let a = 0; a < 64; a += 16)
        for (let b = 0; b < 64; b += 16) {
          g.fillStyle = '#f4ecdd';
          g.fillRect(a + 3, b + 3, 10, 10);
          g.fillStyle = '#59534b';
          g.fillRect(a + 3, b + 2, 9, 10);
        }
    },
    [0.17, 0.17],
    { lazy: true },
  );
  K.texture(
    petals,
    384,
    384,
    (g, w, h) => {
      const rng = K.rand(221366);
      g.fillStyle = '#213d2c';
      g.fillRect(0, 0, w, h);
      for (let k = 0; k < 2900; k++) {
        const x = rng() * w,
          y = rng() * h,
          rad = 3 + rng() * 11;
        g.fillStyle = ['#42552f', '#697744', '#4d7029', '#346244', '#173a25', '#60773e'][Math.floor(6 * rng())];
        g.beginPath();
        g.ellipse(x, y, rad, 0.4 * rad, rng() * 6.28, 0, 6.285);
        g.fill();
      }
      for (let k = 0; k < 11; k++) {
        const x = 22 + rng() * (w - 44),
          y = 22 + rng() * (h - 44);
        for (let j = 0; j < 6; j++) {
          const ox = x + (rng() - 0.5) * 34,
            oy = y + (rng() - 0.5) * 31;
          g.fillStyle = k % 3 === 0 ? '#e8a1c1' : '#f6f0de';
          for (let i = 0; i < 5; i++) {
            const a = i * 1.2566;
            g.beginPath();
            g.ellipse(ox + 3.7 * Math.cos(a), oy + 3.7 * Math.sin(a), 4, 2.6, a, 0, 6.29);
            g.fill();
          }
          g.fillStyle = '#ad8c54';
          g.fillRect(ox - 1, oy - 1, 3, 3);
        }
      }
    },
    [2.63, 2.8],
    { lazy: true },
  );
}

const retails = ['크롬하츠', '핸드백 전시', '마가렛호웰', '여성 의류 전시'];
export function newOpening(id, c) {
  return (
    (id === '2F' && retails.slice(0, 2).includes(c.name)) ||
    (id === '4F' && c.name === retails[2]) ||
    (id === '5F' && c.name === retails[3] && c.rect[1] === 1021)
  );
}

// Build the early physical shell and deferred display from the same anchors.
// Project plan orientation into a shop frame with local x along its fascia
// and local b into the shop. Depth of the L-shaped rear bay is independent.
function layout(c) {
  const parts = c.model.parts,
    chrome = c.name === retails[0],
    bags = c.name === retails[1],
    angle = c.name === retails[2];
  const [u, v, U, V] = parts[0];
  if (chrome) {
    const W = V - v,
      D = parts[1][2] - u;
    return {
      chrome,
      ST: (x, b) => [u + b, v + x],
      W,
      D,
      face: 'W',
      door: W * 0.726,
      close: U - u,
      step: parts[1][1] - v,
    };
  }
  if (bags) {
    return { bags, ST: (x, b) => [u + x, V - b], W: U - u, D: V - v, face: 'S', door: (U - u) / 2 };
  }
  if (angle) {
    // The retained escalator approach cuts across the guide cell. Keep
    // its full [19.6,50.3]–[24.55,54.1] reservation. The fitting is in
    // the supported north rectangle, entered from its open west aisle.
    const [x0, z0] = c.model.raw,
      x1 = 24.15,
      z1 = 50.217;
    const W = z1 - z0,
      D = x1 - x0;
    return {
      angle,
      ST: (x, b) => [x0 + b, z0 + x],
      W,
      D,
      face: 'W',
      door: W / 2,
      skew: 0,
      frame: [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
    };
  }
  // The four parts of 5F's stepped corner share a single public entry.
  const W = parts[1][1] - v,
    D = U - parts[2][0];
  return { ST: (a, b) => [U - b, v + W - a], W, D, face: 'E', door: W / 2 };
}

export function openingShell(K, { c, id, y, P, unionRects, yawTo, RA }) {
  const { W, D, face, ST, door, chrome, bags, angle, skew, frame } = layout(c);
  const loops = angle ? [frame] : unionRects(c.model.parts);
  const [u, v] = ST(door, angle ? -skew / 2 : 0),
    [x, z] = P(...ST(door, 0.85));
  const [nu, nv] = ST(door, 1.94),
    [uu, vv] = ST(door, 0.85);
  const width = chrome ? 2.37 : 2.08;
  const wall = chrome ? marble : { tex: 'ssg_gallery_panel', color: 0xeee8de };
  for (const loop of loops) {
    let enters = false;
    const target = P(u, v),
      poly = loop.map((q) => P(...q));
    for (let i = 0; i < poly.length; i++) {
      const [a, b] = poly[i],
        [A, B] = poly[(i + 1) % poly.length];
      const length = Math.hypot(A - a, B - b);
      const dist = Math.hypot(a - target[0], b - target[1]);
      const entry =
        Math.abs(dist + Math.hypot(A - target[0], B - target[1]) - length) < 0.001 &&
        dist > width / 2 &&
        length - dist > width / 2;
      if (entry) {
        enters = true;
        K.wall(a, b, A, B, y, y + 3.18, {
          mat: { tex: 'glass', color: 0xe4e8eb },
          thick: 0.038,
          openings: [{ at: dist, w: width, y0: y, y1: y + 2.96 }],
        });
        K.wall(a, b, A, B, y + 3.18, y + 4.12, { mat: chrome ? metal : 0xe2dccc, thick: 0.108 });
      } else {
        // Several guide rectangles can leave collinear spans on either side
        // of an entrance. They form a continuous glazed display to the aisle.
        const frontage =
          face === 'S'
            ? [loop[i][1], loop[(i + 1) % loop.length][1], v]
            : [loop[i][0], loop[(i + 1) % loop.length][0], u];
        if (frontage.slice(0, 2).every((x) => Math.abs(x - frontage[2]) < 0.004)) {
          K.wall(a, b, A, B, y, y + 3.18, { mat: { tex: 'glass', color: 0xe4e8eb }, thick: 0.038 });
          K.wall(a, b, A, B, y + 3.18, y + 4.12, { mat: chrome ? metal : 0xe2dccc, thick: 0.108 });
        } else K.wall(a, b, A, B, y, y + 4.12, { mat: wall, thick: 0.089 });
      }
    }
    if (!enters) throw new Error('신세계 입구 누락 ' + c.name);
    K.zone({
      name: c.name,
      floor: id,
      poly,
      sub: chrome
        ? 'CHROME HEARTS · 프라다 맞은편'
        : bags
          ? '모이나 · 펜디 사이'
          : angle
            ? 'MARGARET HOWELL · 준지 맞은편'
            : '던스트 · 쿠론 옆',
      y0: y,
      y1: y + 3.6,
      priority: 3,
      shop: chrome || angle ? undefined : false,
      mapArrival: { x, z, yaw: yawTo(nu - uu, nv - vv) },
    });
    K.hpoly(
      chrome ? marble : bags ? { tex: 'wood', color: 0xdec5a7 } : { tex: 'ssg_upper_tile', color: 0xe4e0d4 },
      poly,
      y + 0.023,
      true,
    );
  }
  // Register central display plinths before the high-detail wing streams.
  const footprint = (a, b, w, d, h) => {
    const [x, z] = P(...ST(a, b));
    const swapped = face === 'E' || face === 'W';
    K.box({
      x,
      z,
      w: swapped ? d : w,
      d: swapped ? w : d,
      y,
      h,
      rotY: RA,
      mat: 0xada99c,
      skip: ['top', 'bottom', 'n', 's', 'e', 'w'],
    });
  };
  if (chrome) {
    footprint(door, 6.2, 2.87, 0.95, 0.85);
    footprint(6.65, 3.85, 5.45, 0.91, 1.01);
  } else if (bags) footprint(W * 0.28, D * 0.45, 1.36, 0.75, 0.77);
  else if (!angle) footprint(W * 0.23, D * 0.33, 2.02, 0.9, 0.85);
}

export function fitOpening(K, { id, c, y, P, FACE, box, sign, downlight }) {
  const shape = layout(c),
    { ST, face, W, D, door, chrome, bags, angle } = shape;
  const xz = (a, b) => P(...ST(a, b));
  const swapped = face === 'E' || face === 'W';
  const B = (a, b, w, d, h, hh, m) => {
    if (w > 0 && d > 0 && hh > 0) box(...ST(a, b), swapped ? d : w, swapped ? w : d, y + h, hh, m, { solid: false });
  };
  const disc = (a, b, r, h, hh, m, seg = 14) => {
    const [x, z] = xz(a, b);
    K.cyl({ x, z, y: y + h, h: hh, r, seg, solid: false, mat: m });
  };
  const ball = (a, b, r, h, ry, m) => {
    const [x, z] = xz(a, b);
    K.dome({ x, z, y: y + h, rx: r, ry, rz: r, seg: 9, rings: 4, hemi: false, mat: m });
  };
  const segment = (x0, z0, x1, z1, depth, h, hh, mat) => {
    const [x, z] = xz(x0, z0),
      [X, Z] = xz(x1, z1);
    K.box({
      x: (x + X) / 2,
      z: (z + Z) / 2,
      w: Math.hypot(X - x, Z - z) + 0.005,
      h: hh,
      d: depth,
      y: y + h,
      mat,
      solid: false,
      rotY: Math.atan2(z - Z, X - x),
    });
  };
  const lampSpot = (a, b) => downlight(...ST(a, b), y + 3.76, 0.091);
  const label = (text, a, b, h, w, hh, o = {}) =>
    sign(text, ...ST(a, b), y + h, face, w, hh, { fg: '#3d3734', bg: null, pxPerM: 180, bold: false, ...o });
  const place = (a, b, rot, shirt) => {
    const [x, z] = xz(a, b);
    K.person(x, y, z, { rotY: FACE[face] + rot, shirt, pants: 0x383739 });
  };
  const clothing = (a, b, col, model, form = false) => {
    const point = (x, z) => ST(a + x - 1, b + z - 1);
    drape(
      K,
      P,
      { id, name: c.name, Wf: 2, Dp: 2, ST: point, kind: 'fashion', y },
      { a: 1, b: 1, col, model, form, h: form ? 0.81 : 1.035, coat: model % 3 === 0 },
    );
    if (form) B(a, b, 0.55, 0.54, 0.03, 0.06, 0xc4b9a9);
    else B(a, b, 0.022, 0.024, 1.625, 0.231, steel);
  };
  const bag = (a, b, h, col, s) => smallLeather(K, P, ST, y + h, a, b, col, s);
  const shop = { ...shape, B, xz, disc, ball, segment, lampSpot, label, place, clothing, bag };
  if (angle) {
    // A narrow fascia on the existing end wall is visible from the
    // escalator landing, wholly behind the retained clear apron.
    const [a, b] = ST(W, D * 0.5);
    box(a, b + 0.04, D - 0.25, 0.08, y + 1.693, 0.768, 0xb49b79, { solid: false });
    box(a, b + 0.096, D - 0.37, 0.052, y + 1.753, 0.65, 0xeee9df, { solid: false });
    sign('←  MARGARET HOWELL', a, b + 0.14, y + 2.082, 'S', 3.284, 0.241, {
      bg: null,
      fg: '#262c2a',
      pxPerM: 160,
      bold: false,
    });
  }
  if (chrome) chromeInterior(shop);
  else if (bags) leatherDisplay(shop);
  else clothingDisplay(shop);
}

function windowGrid({ B }, a0, a1, m, n, grilleBand) {
  const mid = (a0 + a1) / 2,
    w = a1 - a0;
  for (let i = 0; i <= n; i++) B(a0 + (w * i) / n, 0.05, 0.048, 0.149, 0.03, 3.124, m);
  for (const h of [0.07, 0.694, 1.54, 2.38, 3.095]) B(mid, 0.05, w, 0.125, h, 0.056, m);
  if (grilleBand) B(mid, 0.027, w - 0.04, 0.063, 0.126, 0.566, grille);
}

function loungeChair({ disc, segment, ball }, x, z, rot) {
  disc(x, z, 0.525, 0.047, 0.12, 0x191918);
  disc(x, z, 0.57, 0.168, 0.255, leather, 24);
  const point = (a, r) => [x + r * Math.cos(rot + a), z + r * Math.sin(rot + a)];
  for (let i = 0; i < 16; i++) {
    const a = -1.72 + i * 0.215,
      h = 0.318 + 0.11 * Math.cos(a);
    segment(...point(a, 0.531), ...point(a + 0.215, 0.531), 0.095, 0.316, h, leather);
    const [u, v] = point(a, 0.531);
    ball(u, v, 0.014, 0.326 + h, 0.014, metal);
  }
}

function chromeInterior(shop) {
  const { W, D, door, step, close, B, disc, ball, lampSpot, label, place, clothing } = shop;
  // Stainless entrance with a wide, step-free walk-in opening. The
  // conversion of the guide into world coordinates stretches the street edge.
  for (const [x0, x1, count] of [
    [0.13, step - 0.1, 12],
    [step + 0.16, door - 1.208, 5],
    [door + 1.208, W - 0.13, 6],
  ])
    windowGrid(shop, x0, x1, metal, count, true);
  for (const x of [door - 1.24, door + 1.24]) {
    B(x, 0.065, 0.132, 0.266, 0.035, 3.14, metal);
    B(x, -0.083, 0.051, 0.05, 0.093, 3.014, lamp);
  }
  for (const x of [0.123, step, W - 0.142]) B(x, 0.16, 0.24, 0.343, 0.027, 3.22, marble);
  B(W / 2, 0.011, W, 0.11, 3.168, 0.064, metal);
  label('CHROME HEARTS', door, -0.081, 3.414, 3.225, 0.287, { fg: '#242427' });
  // White relief ceiling with deep-set fields and narrow linear lights.
  for (const [a0, a1, d] of [
    [0, step, close],
    [step, W, D],
  ]) {
    const w = a1 - a0,
      n = Math.max(2, Math.round(w / 2.24)),
      m = Math.max(2, Math.round(d / 2.17));
    B(a0 + w / 2, d * 0.5, w, d, 3.82, 0.19, 0xf3efe9);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = a0 + ((i + 0.5) * w) / n,
          b = ((j + 0.5) * d) / m;
        B(a, b, w / n - 0.14, d / m - 0.14, 3.757, 0.064, 0xdbd6d0);
        B(a, b, w / n - 0.22, d / m - 0.22, 3.742, 0.025, 0xedeae5);
        if ((i + j) % 2 === 0) lampSpot(a, b);
        else {
          disc(a, b, 0.275, 3.71, 0.038, 0xe2dcd8);
          for (const t of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5])
            disc(a + 0.17 * Math.cos(t), b + 0.17 * Math.sin(t), 0.075, 3.693, 0.027, 0xf9f4f2, 9);
        }
      }
  }
  for (const x of [door - 1.481, door + 1.481]) B(x, D * 0.5, 0.076, D - 0.36, 3.647, 0.1, 0x514e4b);
  // The main window looks down a clear lane to the two curved chairs,
  // black rug and carved stone table. Display cases flank the central wall.
  B(door, 6.2, 4.37, 3.68, 0.028, 0.022, 0x332c32);
  for (const side of [-1, 1]) {
    loungeChair(shop, door + 1.24 * side, 6.2, side < 0 ? Math.PI - 0.24 : 0.24);
    B(door + side * 3.22, D - 0.19, 1.68, 0.215, 0.15, 2.89, 0xf7f5f0);
    B(door + side * 3.22, D - 0.642, 1.72, 0.034, 0.118, 2.984, { tex: 'glass', color: 0xe4edea });
    B(door + side * 3.22, D - 0.373, 1.69, 0.535, 0.069, 0.198, marble);
    B(door + side * 3.22, D - 0.405, 1.735, 0.504, 3.05, 0.04, lamp);
    for (const dx of [-0.843, 0.843]) B(door + side * 3.22 + dx, D - 0.616, 0.028, 0.04, 0.151, 2.922, metal);
    B(door + side * 3.22, D - 0.448, 1.496, 0.035, 1.847, 0.041, steel);
    clothing(door + side * 3.22, D - 0.448, side > 0 ? 0x2b252a : 0x775d54, 3);
  }
  for (const dx of [-0.24, 0.24])
    for (const db of [-0.24, 0.24]) {
      disc(door + dx, 6.2 + db, 0.104, 0.056, 0.292, marble);
      ball(door + dx, 6.2 + db, 0.135, 0.205, 0.1, marble);
    }
  disc(door, 6.2, 0.593, 0.346, 0.136, marble, 28);
  disc(door, 6.2, 0.508, 0.483, 0.016, leather, 28);
  const colors = [0x242326, 0xb1256a, 0x392622, 0xeadfcf, 0x9b1647];
  const rear = D - 0.54;
  B(door, rear + 0.31, 3.17, 0.32, 0.098, 3.08, 0xd2c9c9);
  for (const x of [door - 1.59, door + 1.59]) B(x, rear, 0.113, 0.81, 0.1, 3.12, marble);
  for (let i = 0; i < 5; i++) {
    const h = 0.233 + i * 0.706;
    B(door, rear, 3.2, 0.738, h, 0.074, marble);
    if (i === 4) continue;
    const split = door + (i % 2 ? 0.349 : -0.349);
    B(split, rear, 0.074, 0.726, h + 0.072, 0.634, marble);
    B(door, rear - 0.266, 3.064, 0.05, h + 0.654, 0.04, lamp);
    for (let j = 0; j < 3; j++)
      shop.bag(door + (j - 1) * 1.104, rear - 0.073, h + 0.081, colors[(i + j * 3) % 5], 1.21);
  }
  // Orchid wall and watch bar, with polished stools, glazed upper cases and
  // individual display cushions. The covered shape fits the retained notch.
  const a = 6.65;
  B(a, close - 0.202, 7.38, 0.141, 0.211, 3.453, petals);
  B(a, close - 0.381, 3.46, 0.282, 1.555, 1.425, marble);
  B(a, close - 0.551, 3.124, 0.11, 1.694, 1.109, 0xf6f3f1);
  B(a, close - 0.694, 2.982, 0.188, 1.713, 0.06, metal);
  B(a, close - 0.697, 2.988, 0.061, 2.792, 0.037, lamp);
  const rnd = [-0.88, -0.52, -0.27, 0, 0.51, 0.74];
  for (const [j, q] of rnd.entries()) {
    const x = a + q * 1.315;
    disc(x, close - 0.701, 0.076, 1.77, 0.212, j % 3 ? leather : 0x8a5b40);
    ball(x, close - 0.76, 0.052, 1.893, 0.051, metal);
  }
  B(a, 3.85, 5.45, 0.926, 0.035, 0.939, marble);
  B(a, 3.85, 5.59, 1.044, 0.97, 0.115, marble);
  B(a, 3.792, 3.912, 0.507, 1.092, 0.176, { tex: 'glass', color: 0xf1f2eb });
  for (let i = 0; i < 9; i++) {
    const x = a + (i - 4) * 0.427;
    B(x, 3.756, 0.198, 0.176, 1.092, 0.059, 0x403a3b);
    disc(x, 3.756, 0.045, 1.15, 0.024, metal);
  }
  for (const dx of [-1.67, -0.57, 0.57, 1.67]) {
    const x = a + dx;
    for (const da of [-0.143, 0.143])
      for (const db of [-0.136, 0.136]) B(x + da, 2.843 + db, 0.045, 0.05, 0.039, 0.694, 0x453329);
    disc(x, 2.843, 0.234, 0.69, 0.114, leather);
    B(x, 2.644, 0.294, 0.068, 0.795, 0.169, leather);
  }
  for (const x of [3.76, 9.6])
    for (let k = 0; k < 7; k++) {
      const dx = (k - 3) * 0.092;
      B(x + dx, close - 0.446, 0.019, 0.022, 1.43, 0.456 + 0.119 * (k % 3), 0x677b49);
      ball(x + dx, close - 0.446, 0.082, 1.886 + 0.119 * (k % 3), 0.069, k % 2 ? 0xf9e8dd : 0xd6739b);
    }
  // Vertical inlaid stone frames break up the large blind return.
  for (const [u, b] of [
    [step + 0.12, (close + D) * 0.5],
    [W - 0.12, D * 0.5],
  ]) {
    const depth = u < W - 1 ? D - close - 0.42 : D - 0.72;
    B(u, b, 0.122, depth, 0.104, 3.346, 0xece9e9);
    for (let i = 0; i < 4; i++) {
      const v = b + depth * (i / 3 - 0.5);
      B(u, b + depth * (i / 3 - 0.5), 0.152, 0.048, 0.088, 3.361, metal);
      if (i < 3) B(u, v + depth / 6, 0.163, depth / 3 - 0.11, 0.667, 2.421, marble);
    }
    B(u, b, 0.176, depth, 0.132, 0.074, metal);
    B(u, b, 0.179, depth, 3.19, 0.057, lamp);
  }
  place(11.36, 3.243, -0.541, 0x252321);
  place(door + 2.3, 8.07, 2.07, 0xb1a390);
}

function leatherDisplay(shop) {
  const { W, D, door, B, disc, lampSpot, label, place } = shop;
  const chalk = 0xe7e1d7;
  for (const [a, b] of [
    [0.11, door - 1.07],
    [door + 1.07, W - 0.11],
  ])
    windowGrid(shop, a, b, 0x453f35, 2, false);
  label('핸드백 전시', W / 2, -0.119, 3.433, 1.923, 0.24);
  const colors = [0x3c3737, 0x876142, 0x333025, 0xd6c6ad, 0x4c3a2c];
  B(W * 0.5, D * 0.5, W - 0.05, D - 0.05, 3.798, 0.179, 0xeeeae1);
  for (const dx of [-1, 1]) {
    const a = W * 0.5 + dx * W * 0.36;
    B(a, D * 0.5, 0.142, D - 0.14, 3.69, 0.148, 0x594f41);
    B(a, D * 0.5, 0.062, D - 0.36, 3.652, 0.059, lamp);
    for (let j = 0; j < 3; j++) {
      const b = 1.576 + j * 3.155;
      lampSpot(W / 2 + dx * W * 0.23, b);
      const x = dx < 0 ? 0.193 : W - 0.193;
      B(x, b, 0.269, 2.772, 0.098, 2.849, j % 2 ? oak : chalk);
      for (let k = 0; k < 3; k++) {
        const h = 0.518 + k * 0.714;
        B(x - dx * 0.257, b, 0.462, 2.655, h, 0.055, chalk);
        B(x - dx * 0.427, b, 0.063, 2.617, h - 0.034, 0.036, lamp);
        for (let t = 0; t < 3; t++) shop.bag(x - dx * 0.259, b + (t - 1) * 0.816, h + 0.056, colors[(j + k + t) % 5]);
      }
    }
  }
  B(W * 0.5, D - 0.253, W - 0.633, 0.269, 0.062, 3.281, 0xf4f1eb);
  for (const h of [0.644, 1.38, 2.115]) {
    B(W * 0.5, D - 0.49, 4.55, 0.52, h, 0.072, oak);
    for (let j = 0; j < 5; j++) shop.bag(W * 0.5 + (j - 2) * 0.941, D - 0.545, h + 0.072, colors[j], 1.167);
  }
  B(W * 0.28, D * 0.45, 1.36, 0.75, 0.034, 0.738, walnut);
  B(W * 0.28, D * 0.45, 1.44, 0.837, 0.774, 0.052, 0xf4f2ee);
  for (const x of [W * 0.28 - 0.292, W * 0.28 + 0.292]) shop.bag(x, D * 0.45, 0.825, colors[1], 1.273);
  place(W * 0.717, D * 0.76, -1.63, 0xe9ddcb);
}

function clothingDisplay({ W, D, angle, door, skew, B, segment, disc, clothing, place, lampSpot, label }) {
  const colors = angle
    ? [0xece8df, 0x6f7163, 0xb5bab5, 0x28333d, 0x888580, 0xcdaf8e]
    : [0xdab8ab, 0x674632, 0x303437, 0xe3dacb, 0x918d88, 0xb2bcba];
  const jamb = angle ? 1.009 : 1.077;
  label(angle ? 'MARGARET HOWELL' : '여성 의류 전시', door, -0.102, 3.388, angle ? 3.05 : 2.315, 0.253);
  for (const side of [-1, 1]) {
    const x = door + side * jamb;
    B(x, angle ? (-skew * x) / W : 0, 0.086, 0.17, 0.024, 3.15, steel);
    const edge = side < 0 ? 0.068 : W - 0.068;
    for (const h of [0.073, 3.11])
      segment(x, angle ? (-skew * x) / W : 0, edge, angle ? (-skew * edge) / W : 0, 0.122, h, 0.058, steel);
  }
  const rail = (x, b, len, n) => {
    B(x, b, len, 0.05, 1.826, 0.054, angle ? steel : 0x99816b);
    for (const dx of [-1, 1]) {
      const a = x + dx * (len / 2 - 0.029);
      B(a, b, 0.042, 0.053, 0.065, 1.768, steel);
      B(a, b, 0.14, 0.527, 0.043, 0.041, steel);
    }
    for (let i = 0; i < n; i++)
      clothing(x + len * ((i + 0.5) / n - 0.5), b, colors[(i + Math.round(b * 3)) % 6], i % 2 ? 7 : 1);
  };
  const millwork = (x, b, span) => {
    B(x, b, span, 0.172, 0.057, 2.996, { tex: 'ssg_gallery_panel', color: 0xf0efe8 });
    for (const h of [0.643, 1.242, 1.841, 2.44]) {
      B(x, b - 0.182, span - 0.167, 0.401, h, 0.051, oak);
      B(x, b - 0.292, span - 0.27, 0.051, h - 0.034, 0.045, lamp);
      if (h > 2.3) continue;
      const count = Math.floor((span - 0.19) / 0.589);
      for (let i = 0; i < count; i++) {
        const a = x + ((i + 0.5) / count - 0.5) * (span - 0.239);
        for (let j = 0; j < 3; j++)
          B(a, b - 0.211, 0.322, 0.259, h + 0.055 + j * 0.061, 0.054, colors[(i + j + Math.round(h * 7)) % 6]);
      }
    }
  };
  B(W * 0.5, D * 0.5, W - 0.11, D - 0.11, 3.81, 0.148, 0xf1ede3);
  for (const side of [-1, 1]) {
    const x = W * 0.5 + side * W * 0.319;
    B(x, D * 0.5, 0.104, D - 0.16, 3.711, 0.147, steel);
    B(x, D * 0.5, 0.053, D - 0.32, 3.686, 0.037, lamp);
    for (let b = 0.744; b < D - 0.3; b += 2.05) lampSpot(x - side * 0.43, b);
  }
  if (angle) {
    millwork(W / 2, D - 0.23, W - 0.23);
    label('MARGARET HOWELL', W / 2, D - 0.35, 2.796, 2.872, 0.182);
    clothing(0.637, 0.921, colors[1], 2, true);
    clothing(W - 0.664, 0.672, colors[3], 4, true);
    for (const b of [2.08, 3.775]) {
      rail(0.954, b, 1.433, 4);
      rail(W - 0.968, b + 0.36, 1.426, 4);
    }
    place(1.131, 4.637, -0.752, 0x919581);
    return;
  }
  // A single stepped outline is fitted in three directions. The far end
  // is contiguous with the main hall and remains reachable via a wide gap.
  for (let j = 0; j < 3; j++) millwork(((j + 0.5) * W) / 3, D - 0.194, W / 3 - 0.132);
  for (const x of [0.831, W - 0.767]) clothing(x, 1.082, colors[1], 2, true);
  const t = W * 0.23,
    b = D * 0.33;
  B(t, b, 2.02, 0.9, 0.033, 0.806, oak);
  B(t, b, 2.13, 0.945, 0.835, 0.058, 0xf2ede1);
  for (const side of [-1, 0, 1])
    for (let k = 0; k < 4; k++)
      B(t + side * 0.632, b, 0.38, 0.321, 0.901 + k * 0.058, 0.052, colors[(side + 1) * 2 + (k % 2)]);
  for (const z of [2.364, 4.457, 6.65]) rail(W * 0.775, z, 3.73, 9);
  for (const z of [4.457, 6.65]) rail(W * 0.236, z, 3.663, 9);
  for (const d of [-9.98, -7.62, -5.25, -2.89, 0.56, 3.07]) {
    const x = d < 0 ? -3.858 : -3.5;
    rail(x, d, 2.978, 7);
    B(-2.814, d, 5.432, 1.797, 3.728, 0.131, 0xf0eee8);
    B(-2.814, d, 4.384, 0.094, 3.603, 0.147, steel);
    B(-2.814, d, 4.117, 0.037, 3.585, 0.029, lamp);
  }
  for (const d of [6.022, 8.293]) rail(-1.746, d, 2.803, 6);
  for (let j = 0; j < 2; j++) {
    const x = 6.864 + 2.414 * j;
    millwork(x, 12.163, 2.38);
    rail(x, 10.319, 1.924, 5);
  }
  place(W * 0.682, D * 0.358, -1.473, 0xa28a76);
  place(W * 0.392, D * 0.632, 1.513, 0x938878);
  place(-1.423, -3.972, -0.776, 0x424241);
}
