// Refit the stock and public aisles without moving the surveyed guide cells.
// All extra fixture faces are generated inside the existing floor/wing detail.
// The operator references show materials, not measured joinery dimensions.
const stone = 'ssg_gallery_panel',
  reed = 'ssg_gallery_reed',
  mesh = 'ssg_gallery_mesh';
const brass = 0x997645,
  dark = 0x282b2a,
  warm = { tex: 'emit', color: 0xffebc9 },
  soft = { tex: 'emit', color: 0xfff8e9 };
const oak = { tex: 'wood', color: 0xe2c699 },
  walnut = { tex: 'wood', color: 0x8a6045 };
const crossing = 'ssg_wing_passage';
export function prepareGalleries(K) {
  K.texture(crossing, 512, 88, (g, w, h) => {
    g.fillStyle = '#302d2b';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff5e3';
    g.font = '500 56px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('본관  ↔  신관', w / 2, h * 0.538, w * 0.88);
  }, [1, 1], { lazy: true });
  K.texture(
    stone,
    192,
    384,
    (g, w, h) => {
      const rng = K.rand(625135);
      const grad = g.createLinearGradient(0, 0, 0, h);
      for (const [at, c] of [
        [0, '#c4bdb4'],
        [0.09, '#fffdf8'],
        [0.3, '#fcfcfb'],
        [0.71, '#f6f6f6'],
        [0.97, '#e7e3e0'],
        [1, '#d7d2ce'],
      ])
        grad.addColorStop(at, c);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        g.fillStyle = i % 2 ? '#765d4516' : '#ffffff89';
        g.fillRect(w * rng(), h * rng(), 0.33 + rng() * 1.3, 0.4 + rng());
      }
      g.fillStyle = '#8e8779a8';
      g.fillRect(0, 0, 1.15, h);
      g.fillStyle = '#ffffffde';
      g.fillRect(1.15, 0, 1.2, h);
    },
    [1.38, 3.47],
    { lazy: true },
  );
  K.texture(
    reed,
    128,
    256,
    (g, w, h) => {
      const rng = K.rand(484444);
      for (let i = 0; i < 8; i++) {
        const a = i * 16,
          c = g.createLinearGradient(a, 0, a + 16, 0);
        c.addColorStop(0, '#756456');
        c.addColorStop(0.16, '#dcd4c9');
        c.addColorStop(0.65, '#fbf4ed');
        c.addColorStop(0.76, '#f7e8d1');
        c.addColorStop(1, '#685d51');
        g.fillStyle = c;
        g.fillRect(a, 0, 16, h);
      }
      for (let j = 0; j < 400; j++) {
        g.fillStyle = '#714b3210';
        g.fillRect(w * rng(), h * rng(), rng() * 2, rng() * 110);
      }
    },
    [0.62, 2.1],
    { lazy: true },
  );
  K.texture(
    mesh,
    96,
    96,
    (g, w, h) => {
      g.fillStyle = '#4f504f';
      g.fillRect(0, 0, w, h);
      for (let a = 0; a < 96; a += 12) {
        g.fillStyle = '#1f2224';
        g.fillRect(a, 0, 4, h);
        g.fillRect(0, a, w, 4);
        g.fillStyle = '#666767';
        g.fillRect(a + 4, 0, 1, h);
        g.fillRect(0, a + 4, w, 1);
      }
    },
    [0.56, 0.56],
    { lazy: true },
  );
}

// Modulate the plan finishes only where a wall still has a plain base tint.
// Keep every photographed custom material and each colour specification.
export function galleryPalette(id, cell, p) {
  if (id === '7F' && cell.kind === 'golf' && p.floor?.tex === 'carpet')
    p.floor = { tex: 'ssg_upper_tile', color: 0xdcd6c9, gloss: 0.22 };
  if (id === '10F' && cell.name.startsWith('리틀그라운드')) {
    p.floor = { tex: 'wood', color: 0xc3a57f, gloss: 0.24 };
    p.trim = 0x647771;
  }
  return p;
}
export function wallFinish(id, c, p, side = false) {
  if (typeof p.wall !== 'number' || id === '2F') return p.wall;
  if (id === '9F' && c.kind === 'elec' && /포칼|젠하이저|오디오/.test(c.name)) return { tex: reed, color: 0x74523a };
  if (id === '10F' && c.name.startsWith('리틀그라운드')) return { tex: stone, color: side ? 0x8fa098 : 0xe1d6bd };
  if (id === '6F' && side && c.name === '투미') return { tex: reed, color: 0x86624c };
  return { tex: stone, color: p.wall };
}

export function raisedHeader({ id, a, width, height, yy, y, fb, darkBand }) {
  const t = id === '8F' ? 3.16 : 3.89,
    h = height + 0.09;
  fb(a, 0.203, width + 0.08, 0.13, yy - h / 2, h, darkBand ? 0x272725 : 0xede9df);
  fb(a, 0.21, width + 0.08, 0.14, yy - h / 2 - 0.032, 0.032, darkBand ? 0x92724c : 0xc0a77e);
  for (const side of [-1, 1]) {
    const x = a + side * width * 0.36;
    fb(x, 0.203, 0.024, 0.03, yy + h / 2, t + y - yy - h / 2, 0x80705e);
  }
}

// Insert a display only against the shallow, already closed side returns.
// The nearest 1.2 m to the stock wall stays free for its cases and mirrors.
function litReturn({ W, D, y, B, seed, fdisk, kind, darkCabinet, drawer }) {
  const span = Math.min(2.1, Math.min(D * 0.42, 3.4) - 1.16);
  if (span < 0.95 || W < 3.78) return;
  const at = D - Math.min(D * 0.42, 3.4) - 0.11 + span * 0.5;
  const finish = darkCabinet ? walnut : oak,
    trim = darkCabinet ? brass : 0xbfa981;
  const side = seed % 2 === 0 ? 1 : -1,
    x = side === 1 ? 0.261 : W - 0.261;
  const X = (v) => x + v * side;
  B(X(0.036), at, 0.07, span, 0.095, 2.586, finish);
  B(X(0.082), at, 0.024, span - 0.124, 0.582, 1.933, { tex: stone, color: darkCabinet ? 0xe3d1bc : 0xf7f1e9 });
  B(X(0.187), at, 0.368, span, 0.106, 0.486, { tex: reed, color: drawer });
  for (const edge of [-1, 1]) B(X(0.18), at + (edge * (span - 0.051)) / 2, 0.34, 0.051, 0.09, 2.589, trim);
  for (let i = 0; i < 3; i++) {
    const h = 0.584 + i * 0.628;
    B(X(0.188), at, 0.376, span, h, 0.046, trim);
    B(X(0.27), at, 0.071, span - 0.12, h + 0.579, 0.026, warm);
    for (const side of span > 1.52 ? [-1, 1] : [0]) {
      const a = X(0.231),
        b = at + side * span * 0.235;
      const col = [0x4c544e, 0xb47649, 0x402c27, 0x393c40, 0x826853, 0x753d34][(seed + i + (side + 2) * 2) % 6];
      if (kind === 'watch') {
        B(a, b, 0.155, 0.231, h + 0.046, 0.065, 0x635840);
        B(a, b, 0.114, 0.119, h + 0.109, 0.169, 0xddd2c4);
        B(a, b, 0.123, 0.068, h + 0.109, 0.177, 0x6a5237);
        B(X(0.295), b, 0.029, 0.097, h + 0.153, 0.101, 0x1f2c33);
      } else if (kind === 'bag') {
        B(a, b, 0.19, 0.303, h + 0.046, 0.223, col);
        for (const t of [-0.072, 0.072]) B(a, b + t, 0.034, 0.026, h + 0.269, 0.127, col);
        B(a, b, 0.036, 0.174, h + 0.393, 0.022, col);
        B(X(0.339), b, 0.036, 0.046, h + 0.151, 0.036, brass);
      } else if (kind === 'shoe') {
        B(a, b, 0.143, 0.317, h + 0.046, 0.034, 0xf3ede4);
        B(a, b, 0.138, 0.291, h + 0.08, 0.067, col);
        B(a, b - 0.071, 0.15, 0.165, h + 0.14, 0.057, col);
        B(a, b - 0.098, 0.09, 0.077, h + 0.193, 0.022, 0x252827);
      } else {
        fdisk(a, b, 0.108, y + h + 0.046, 0.035, trim);
        fdisk(a, b, 0.076, y + h + 0.081, 0.177, col);
      }
    }
  }
  B(X(0.194), at, 0.355, span, 2.435, 0.18, finish);
}

const custom = [
  '까르띠에',
  '루이비통',
  '에르메스',
  '샤넬',
  '디올',
  '고야드',
  '미우미우',
  '세린느',
  '프리스비 (애플)',
  '렉토',
  '루이비통 슈',
  '보스골프',
  '프레이트',
  '아워셀브스',
  '바버',
  '러프사이드',
  'K2',
  '로우로우',
  '르꼬끄',
  '닥터마틴',
  '카테고릭 (카페)',
  '리모와',
  '페라가모',
  '브루넬로 쿠치넬리',
];
export function galleryCell({ id, c, W, D, y, fb, fdisk, palette, seed, sideWall, photoOpen }) {
  if (W < 2.15 || D < 2.16 || photoOpen || c.kind === 'closed' || custom.includes(c.name) || c.model.rearNotch) return;
  const n = parseInt(id),
    kid = id === '10F' && c.kind === 'kid',
    k = c.kind,
    mid = W / 2,
    deep = D / 2;
  const B = (a, b, w, d, h, hh, m) => fb(a, b, w, d, y + h, hh, m);
  const lamp = n === 8 || n === 7 ? soft : warm,
    cap = n === 8 ? 3.12 : 3.88,
    colour = n === 6 || n === 9 ? dark : brass;
  const sharedShoes = id === '4F' && /캐주얼 슈즈|컨템포러리 슈즈|국내 슈즈|컴포트 슈즈/.test(c.name);
  if (sharedShoes) {
    for (const side of [-1, 1]) {
      const a = mid + side * W * 0.31;
      B(a, deep, 0.14, D - 0.67, 3.097, 0.046, 0x424548);
      B(a, deep, 0.058, D - 0.81, 3.081, 0.022, warm);
    }
    return;
  }
  if (n === 2) {
    if (c.name === '불가리' || c.kind === 'jewel') {
      B(mid, 1.51, W - 0.6, 0.26, 3.748, 0.164, 0xd1b689);
      B(mid, 1.51, W - 0.75, 0.126, 3.724, 0.029, warm);
      B(mid, D - 0.92, W - 0.62, 0.103, 3.72, 0.166, brass);
    }
    return;
  }
  if (n === 11) {
    restaurantCanopy(c.name, W, D, B);
    diningEdges({ B, W, D, c });
    return;
  }
  if (sideWall) {
    const span = Math.min(D * 0.42, 3.4);
    for (const a of [0.272, W - 0.272]) {
      B(a, D - span * 0.5 - 0.16, 0.045, span, 0.093, 0.073, colour);
      B(a, D - span * 0.5 - 0.16, 0.093, span, 3.018, 0.081, colour);
      B(a, D - span * 0.5 - 0.16, 0.066, span, 2.993, 0.025, lamp);
    }
    if (/^(투미|닥스 핸드백|오메가|오니츠카 타이거|태그호이어|그랜드 세이코|닥스 구두)$/.test(c.name))
      litReturn({
        W,
        D,
        y,
        B,
        seed,
        fdisk,
        kind: c.name === '투미' ? 'bag' : k,
        darkCabinet: n === 3 || n === 6,
        drawer: n === 6 ? 0x88624b : 0xd5b997,
      });
  }
  if (n === 9) {
    // Dark structural deck with a luminous inset and track at each island.
    const width = Math.min(W - 0.77, 8.4),
      depth = Math.min(D - 1, 7.6),
      centre = Math.min(deep, depth * 0.5 + 0.86);
    B(mid, deep, W - 0.32, D - 0.32, 3.78, 0.12, { tex: mesh, color: 0xdbc0a8 });
    for (const a of [mid - width / 2, mid + width / 2]) B(a, deep, 0.12, D - 0.31, 3.593, 0.2, 0x2f2824);
    B(mid, centre, width, 0.88 * depth, 3.56, 0.186, 0x64503e);
    B(mid, centre, width - 0.21, 0.88 * depth - 0.21, 3.529, 0.033, { tex: 'emit', color: 0xfff2d7 });
    const runs = width > 3 ? [-0.28, 0.28] : [0];
    for (const x of runs) {
      B(mid + width * x, centre, 0.064, depth * 0.88, 3.47, 0.063, 0x211e1b);
      if (depth > 2.4)
        for (const d of [-0.33, 0.33]) {
          B(mid + width * x, centre + d * depth, 0.101, 0.125, 3.313, 0.18, 0x292726);
          B(mid + width * x, centre + d * depth, 0.076, 0.086, 3.298, 0.023, warm);
        }
    }
    return;
  }
  if (n === 8) {
    for (const a of [W * 0.22, W * 0.78]) {
      B(a, deep, 0.123, D - 0.45, cap - 0.074, 0.118, dark);
      B(a, deep, 0.073, D - 0.84, cap - 0.096, 0.029, lamp);
    }
    return;
  }
  if (n === 10 && kid) {
    const accent = [0xe1b372, 0xaec2b0, 0xd0abb6, 0x8ca1b7][seed % 4];
    const little = c.name.startsWith('리틀그라운드');
    for (const a of [mid - 0.31 * W, mid + 0.31 * W]) {
      const b = Math.min(deep, 0.48 + Math.min(D * 0.35, 2.3));
      fdisk(a, b, 0.36, y + 3.426, 0.086, little ? 0xe4b767 : accent);
      fdisk(a, b, 0.294, y + 3.413, 0.027, warm);
      fdisk(a, b, 0.028, y + 3.51, 0.43, 0x9a8369);
    }
    B(mid, deep, W - 0.58, D - 0.6, 3.85, 0.08, 0xeee7dd);
    if (little) {
      B(mid, 1.5, W - 0.53, 2.45, 0.027, 0.017, 0xf2efea);
      // The original 2022 shop photograph shows blue stepped plinths, a
      // low pink form base opposite, and blue-green fitted cabinetry.
      B(W * 0.23, 1.35, 1.75, 0.9, 0.05, 0.753, 0xa0aed1);
      B(W * 0.23 - 0.51, 1.35, 0.7, 0.85, 0.79, 0.12, 0xb0bdd8);
      B(W * 0.8, 1.05, 1.18, 0.82, 0.043, 0.058, 0xe9bfc7);
    }
    return;
  }
  const hi = n === 7,
    frames = n === 3 || n === 6;
  if (n === 3 && c.kind === 'watch' && c.name !== '오메가') return;
  if (frames && W > 3) {
    const inset = Math.min(W * 0.65, 4.5),
      length = Math.min(D * 0.56, 7),
      b = Math.min(D * 0.5, 1.07 + length * 0.5);
    B(mid, b, inset, length, 3.796, 0.136, n === 3 ? 0xc5ab87 : 0x654832);
    B(mid, b, inset - 0.171, length - 0.171, 3.772, 0.025, n === 3 ? 0xf5e9dc : { tex: 'emit', color: 0xffefcf });
    for (const db of [-0.236, 0.236])
      B(mid, b + db * length, inset - 0.169, 0.034, 3.749, 0.024, n === 6 ? 0x6d4d39 : brass);
    if (n === 6) {
      B(mid, deep, W - 0.326, D - 0.324, 3.903, 0.023, { tex: 'wood', color: 0xc69361 });
      for (const a of [mid - inset * 0.5, mid + inset * 0.5]) B(a, b, 0.08, length, 3.665, 0.123, 0x5d4638);
    }
  } else {
    const offset = Math.min(W * 0.324, 4.2);
    for (const a of [mid - offset, mid + offset]) {
      B(a, deep, 0.113, D - 0.64, cap - 0.026, 0.086, hi ? dark : 0xa08e79);
      B(a, deep, 0.045, D - 1.03, cap - 0.048, 0.028, lamp);
    }
    const sign = Math.min(D - 0.5, 1.23);
    B(mid, sign, W - 0.55, 0.25, 3.78, 0.13, hi ? 0xc4b9a5 : 0xd1bfa7);
    B(mid, sign, W - 0.75, 0.13, 3.762, 0.024, soft);
  }
}

function restaurantCanopy(name, W, D, B) {
  const tea = /호경전|살롱드호우섬/.test(name),
    light = /키사라|히바린/.test(name);
  const finish = tea ? 0x38423c : light ? oak : walnut;
  const n = Math.min(9, Math.max(3, Math.floor(D / 1.88)));
  for (let i = 0; i < n; i++) {
    const b = 0.41 + (i * (D - 0.82)) / (n - 1);
    B(W / 2, b, W - 0.39, 0.183, 3.51, 0.4, finish);
    if (i % 2 === 0) B(W / 2, b, W - 0.67, 0.055, 3.48, 0.039, warm);
  }
  // Table islands, counter and GLB kitchens retain their original footprints.
  for (const a of [W * 0.2, W * 0.8]) {
    B(a, D / 2, 0.26, D - 0.36, 3.365, 0.16, finish);
    B(a, D / 2, 0.06, D - 0.61, 3.344, 0.032, warm);
  }
}

// Fine profiles stay in the existing ceiling GLB batches on level stretches.
// The relief shader samples one height per rigid instance. A 140 m blade would
// rise by almost a storey as the floor slopes down into the annex. Split it
// at changes of grade and let the Kit tessellate just those short runs.
export function ceilingBlade(K, { P, relief, along, fixed, start, end, y, poses }) {
  const uv = (a) => (along ? [a, fixed] : [fixed, a]);
  const grade = (a) => relief(...P(...uv(a)));
  const points = [start, ...(along ? [28, 43, 55] : [67, 74, 97]).filter((q) => start < q && q < end), end];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      mid = (a + b) * 0.5;
    const [x, z] = P(...uv(a)),
      [x1, z1] = P(...uv(b));
    const length = Math.hypot(x1 - x, z1 - z),
      angle = Math.atan2(z - z1, x1 - x);
    const height = grade(mid);
    if ([a, (a + mid) / 2, (mid + b) / 2, b].every((q) => Math.abs(grade(q) - height) < 0.044))
      poses.push([(x + x1) * 0.5, y, (z + z1) * 0.5, angle, length]);
    else
      K.box({
        x: (x + x1) * 0.5,
        z: (z + z1) * 0.5,
        y,
        w: length,
        d: 0.052,
        h: 0.22,
        mat: 0x2b2c2d,
        rotY: angle,
        solid: false,
      });
  }
}

export function tableSetting({ B, fdisk, y, a, b, w, name, db, cafe, light, seed }) {
  const side = Math.sign(db),
    centre = b + db,
    reedWood = light ? 0xa7835a : 0x604635;
  const cloth = /호경전|살롱드호우섬/.test(name) ? 0x3b5a51 : /히바린|카테고릭/.test(name) ? 0xc9b297 : 0x954f39;
  for (const da of [-0.17, 0.17]) {
    for (const d of [-0.161, 0.161]) B(a + da, centre + d, 0.038, 0.043, 0.04, 0.349, reedWood);
    B(a + da, centre + side * 0.179, 0.04, 0.046, 0.356, 0.486, reedWood);
  }
  B(a, centre, 0.423, 0.417, 0.356, 0.055, reedWood);
  B(a, centre, 0.428, 0.412, 0.41, 0.042, cloth);
  B(a, centre + side * 0.204, 0.37, 0.056, 0.538, 0.253, cloth);
  B(a, centre + side * 0.206, 0.443, 0.072, 0.783, 0.056, reedWood);
  const edge = b + db * 0.377,
    room = Math.min(0.27, w * 0.22);
  B(a, edge, room * 2, 0.293, 0.798, 0.007, 0xb49c80);
  fdisk(a, edge, 0.131, y + 0.806, 0.015, 0xc9c0ab);
  fdisk(a, edge, 0.114, y + 0.821, 0.012, 0xe9e6db);
  if (cafe) {
    fdisk(a, edge, 0.063, y + 0.833, 0.087, 0xd0c1a9);
    fdisk(a, edge, 0.054, y + 0.92, 0.008, 0x523523);
    B(a - 0.067, edge, 0.036, 0.031, 0.853, 0.047, 0xede2cf);
  } else {
    const colour = [0x7c4935, 0x94724d, 0xb57242, 0x759044][seed % 4];
    fdisk(a, edge, 0.086, y + 0.836, 0.038, colour);
    B(a - 0.022, edge, 0.059, 0.02, 0.874, 0.008, 0x65834d);
    if (room > 0.19) {
      B(a - room * 0.72, edge, 0.022, 0.199, 0.808, 0.013, brass);
      B(a - room * 0.57, edge, 0.019, 0.194, 0.808, 0.011, 0xb99258);
      fdisk(a + room * 0.76, edge - 0.084 * side, 0.039, y + 0.805, 0.125, 0xd8ddd5);
    }
  }
}
export function diningIsland({ B, fdisk, a, b, w, y, cafe, name, row }) {
  const light = /히바린|키사라|밀화/.test(name);
  for (const db of [-0.65, 0.65])
    tableSetting({ B, fdisk, y, a, b, w, name, db, cafe, light, seed: row + (db > 0 ? 1 : 0) });
  fdisk(a, b, 0.047, y + 0.802, 0.107, light ? 0xd2b67f : 0x77523a);
  fdisk(a, b, 0.024, y + 0.907, 0.047, 0xa48a59);
  if (row % 2 === 0) {
    B(a, b, 0.022, 0.022, 2.438, 0.974, dark);
    fdisk(a, b, 0.138, y + 2.159, 0.286, light ? 0xe8d7bc : 0x875332);
    fdisk(a, b, 0.126, y + 2.149, 0.022, warm);
    for (const j of [-1, 1]) fdisk(a, b, 0.146, y + 2.285 + 0.118 * j, 0.019, 0x64503e);
  }
}

// Keep every side return on its own wall, behind the guide's open frontage.
// The finish on a glass face stays transparent at standing and seated heights.
export function diningEdges({ B, W, D, c }) {
  const face = c.model.face,
    sides = { E: ['S', 'N'], W: ['N', 'S'], S: ['W', 'E'], N: ['E', 'W'] }[face];
  const tea = /호경전|살롱드호우섬/.test(c.name),
    light = /키사라|히바린/.test(c.name);
  const frame = tea ? 0x344442 : light ? 0xad8456 : 0x734831,
    metal = tea ? 0xc7a269 : 0x9a7656;
  for (const [i, f] of sides.entries()) {
    const x = i ? W - 0.166 : 0.166,
      sign = i ? -1 : 1,
      glass = c.model.aisleEdges.includes(f);
    const count = Math.max(2, Math.ceil((D - 0.46) / 2.15)),
      panel = (D - 0.46) / count;
    for (const h of [0.11, 2.702, 3.333]) B(x, D / 2, 0.07, D - 0.33, h, 0.073, frame);
    for (let j = 0; j <= count; j++) B(x, 0.23 + j * panel, 0.053, 0.054, 0.068, 3.3, frame);
    if (glass) {
      for (const h of [0.86, 0.915]) B(x, D / 2, 0.045, D - 0.348, h, 0.024, metal);
    } else {
      B(x, D / 2, 0.067, D - 0.32, 0.12, 0.84, { tex: reed, color: frame });
      B(x, D / 2, 0.089, D - 0.331, 0.96, 0.067, metal);
      for (let j = 1; j < count; j += 2) {
        const z = 0.23 + j * panel;
        B(x + sign * 0.051, z, 0.089, 0.178, 1.612, 0.507, metal);
        B(x + sign * 0.093, z, 0.042, 0.135, 1.665, 0.384, warm);
      }
    }
    B(x + sign * 0.023, D / 2, 0.092, D - 0.363, 2.766, 0.494, { tex: reed, color: frame });
  }
  const w = Math.min(4.81, W * 0.52);
  B(W / 2, D - 0.32, w, 0.086, 1.1, 1.273, { tex: reed, color: frame });
  for (const h of [1.14, 1.765, 2.393]) {
    B(W / 2, D - 0.437, w, 0.348, h, 0.043, frame);
    B(W / 2, D - 0.5, w - 0.16, 0.047, h - 0.029, 0.036, warm);
    if (h > 1.2)
      for (let i = -3; i <= 3; i++) {
        const height = 0.221 + 0.05 * Math.cos(i * 3);
        B(W / 2 + (i * w) / 9, D - 0.506, 0.084, 0.068, h + 0.043, height, i % 3 === 0 ? 0x726546 : 0x35483f);
        B(W / 2 + (i * w) / 9, D - 0.506, 0.041, 0.04, h + 0.043 + height, 0.074, 0x92715b);
        B(W / 2 + (i * w) / 9, D - 0.541, 0.068, 0.022, h + 0.103, 0.056, 0xe8d8bc);
      }
  }
}

// Bridge signs share one high-resolution plate. Tie the panels back to
// the soffit. Holes in the lift returns and walking widths are unchanged.
export function wingPassage({ id, y, box, faceQuad, sourcePoint, bounds }) {
  const [left, north, right, south] = bounds;
  const a = (left + right) / 2, b = (north + south) / 2;
  const w = Math.min(2.22, Math.max(1.207, right - left - 0.085)), h = Math.max(0.231, w * 0.169);
  const B = (x, z, width, depth, bottom, rise, mat) => box(x, z, width, depth, bottom + y, rise, mat, { solid: false });
  B(a, b, w + 0.052, 0.113, 2.678 - h * 0.5, h + 0.042, dark);
  B(a, b, w + 0.063, 0.129, 2.658 - h * 0.5, 0.027, brass);
  for (const face of ['N', 'S']) faceQuad(crossing, face, a, y + 2.7 - h * 0.5, w, h, 0.061, b);
  const top = id === '8F' ? 3.093 : 3.823;
  for (const s of [-1, 1]) {
    B(a + s * w * 0.39, b, 0.021, 0.023, 2.7 + h * 0.5, top - (2.7 + h * 0.5), dark);
    B(a + s * w * 0.39, b, 0.122, 0.081, top - 0.043, 0.047, brass);
  }
  if (id !== '4F') return;
  const length = south - north;
  B(a, b, right - left - 0.114, length, 3.817, 0.088, {tex: stone, color: 0xf6ece0});
  for (const s of [-1, 1]) {
    const x = a + s * 1.285;
    B(x, b, 0.147, length - 0.065, 3.781, 0.051, 0x68584b);
    B(x, b, 0.102, length - 0.121, 3.769, 0.022, warm);
    for (let i = 0; i < 4; i++) {
      const v = b + (i - 1.5) * 1.557;
      B(x + s * 0.373, v, 0.184, 0.299, 3.706, 0.124, 0x807468);
      B(x + s * 0.373, v, 0.139, 0.247, 3.692, 0.021, soft);
    }
  }
  // Finish only the two verified plan returns flanking the lift lobby.
  for (const [x0, x1] of [[1060, 1091], [1133, 1164]]) {
    const [u, p] = sourcePoint(id, x0, 900), [, q] = sourcePoint(id, x1, 900);
    const span = q - p, v = (p + q) / 2;
    B(u + 0.095, v, 0.062, span - 0.024, 0.034, 2.796, {tex: reed, color: 0xdac1ab});
    B(u + 0.128, v, 0.074, span - 0.017, 0.028, 0.123, dark);
    for (const s of [-1, 1]) B(u + 0.135, v + s * (span - 0.102) / 2, 0.046, 0.067, 0.118, 2.697, brass);
    B(u + 0.149, v, 0.049, span - 0.279, 0.41, 2.004, 0xac8866);
    B(u + 0.183, v, 0.044, span - 0.314, 0.432, 1.958, {tex: stone, color: 0xf3ead8});
    B(u + 0.162, v, 0.152, span - 0.107, 2.52, 0.063, 0x73604d);
    B(u + 0.189, v, 0.057, span - 0.221, 2.509, 0.023, warm);
  }
}
