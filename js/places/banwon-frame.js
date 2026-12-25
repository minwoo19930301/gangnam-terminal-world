// 반원상가 local frame and drawing helpers shared by every banwon-*.js file.
// Origin = north-west corner of OSM 413354848. u runs east-north-east along the
// north wall, v runs south-south-east along the road front. Road on the west
// (u < 0), 반원어린이공원 on the north (v < 0) and east (u > W).
export const W = 43.15, D = 39.45, G = 1.2, FH = 3.6, F2 = 4.8, ROOF = 8.4, PARAPET = 9.05;
export const CEIL = 3.36;            // clear height under the next slab
const R = Math.atan2(14.39, 40.68), C = Math.cos(R), S = Math.sin(R), O = [-152.28, -419.62];

export function frame(K) {
  const P = (u, v) => [O[0] + u * C + v * S, O[1] - u * S + v * C];
  const P3 = (u, y, v) => [O[0] + u * C + v * S, y, O[1] - u * S + v * C];
  const N3 = (nu, ny, nv) => [nu * C + nv * S, ny, -nu * S + nv * C];
  // Facing angles: a sign with this rotY looks toward that side.
  const dir = { S: R, W: R - Math.PI / 2, N: R + Math.PI, E: R + Math.PI / 2 };
  const rect = (a, b, c, d) => [P(a, b), P(c, b), P(c, d), P(a, d)];
  const poly = pts => pts.map(([u, v]) => P(u, v));
  // B = decoration (no collision), Bs = something to walk into or stand on.
  const B = (u, y, v, w, h, d, mat, o = {}) => { const [x, z] = P(u, v); K.box({ x, y, z, w, h, d, rotY: R + (o.turn || 0), mat, solid: false, ...o }); };
  const Bs = (u, y, v, w, h, d, mat, o = {}) => B(u, y, v, w, h, d, mat, { solid: true, ...o });
  const wall = (a, b, c, d, y0, y1, o = {}) => K.wall(...P(a, b), ...P(c, d), y0, y1, o);
  const slab = (a, b, c, d, y, o = {}) => K.slab(rect(a, b, c, d), y, o);
  const hp = (mat, a, b, c, d, y, up = true) => K.hpoly(mat, rect(a, b, c, d), y, up);
  const Q = (mat, pts, n) => K.quad(mat, pts.map(p => P3(...p)), N3(...n));
  const Q2 = (mat, pts, n) => { Q(mat, pts, n); Q(mat, pts, n.map(c => -c)); };
  const sign = (t, u, y, v, w, h, face = 'S', bg = '#eee8d9', fg = '#303d38', o = {}) => {
    const [x, z] = P(u, v); K.sign(t, { x, y, z, w, h, rotY: typeof face === 'number' ? face : dir[face], bg, fg, ...o });
  };
  const cyl = (u, y, v, r, h, mat, o = {}) => { const [x, z] = P(u, v); K.cyl({ x, y, z, r, h, mat, seg: 10, solid: false, ...o }); };
  const dome = (u, y, v, rx, ry, rz, mat, o = {}) => { const [x, z] = P(u, v); K.dome({ x, y, z, rx, ry, rz, mat, seg: 10, rings: 4, ...o }); };
  const person = (u, y, v, face, o = {}) => { const [x, z] = P(u, v); K.person(x, y, z, { rotY: typeof face === 'number' ? face : dir[face], ...o }); };
  const zone = (name, floor, a, b, c, d, y0, y1, sub, priority = 18) => K.zone({ name, floor, poly: rect(a, b, c, d), y0, y1, sub, priority });
  const spawn = (name, u, y, v, face) => { const [x, z] = P(u, v); K.spawn({ name, x, y, z, yaw: Math.PI + (typeof face === 'number' ? face : dir[face]) }); };
  const detail = (name, floor, a, b, c, d, y0, y1, fn) => K.detail({ name, floor, y0, y1, poly: rect(a, b, c, d) }, fn);

  // Round tube between two local points [u,y,v]; r1 lets a branch or leg taper.
  const norm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  function rod(a, b, r, mat, seg = 6, r1 = r) {
    const d = norm(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.abs(d[1]) < .9 ? norm(-d[2], 0, d[0]) : norm(0, -d[2], d[1]);
    const m = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]];
    const axis = i => { const t = i * 2 * Math.PI / seg, c = Math.cos(t), s = Math.sin(t); return [n[0] * c + m[0] * s, n[1] * c + m[1] * s, n[2] * c + m[2] * s]; };
    const at = (p, q, rr) => [p[0] + q[0] * rr, p[1] + q[1] * rr, p[2] + q[2] * rr];
    let c0 = axis(0);
    for (let i = 0; i < seg; i++) { const c1 = axis(i + 1); Q(mat, [at(a, c0, r), at(a, c1, r), at(b, c1, r1), at(b, c0, r1)], axis(i + .5)); c0 = c1; }
  }
  // Tubular steel handrail: posts, top tube, lower tubes. One thin flat bar at
  // 0.7 m carries the collision so nobody walks off a deck edge.
  function rail(a, b, c, d, ya, yb, o = {}) {
    const h = o.h ?? 1.05, mat = o.mat ?? { color: 0xc9cdd0, gloss: .5 }, bars = o.bars ?? [.2, .62], L = Math.hypot(c - a, d - b);
    if (L < .05) return;
    const n = Math.max(1, Math.round(L / (o.step ?? 1.4)));
    for (let i = 0; i <= n; i++) { const t = i / n, y = ya + (yb - ya) * t; rod([a + (c - a) * t, y, b + (d - b) * t], [a + (c - a) * t, y + h, b + (d - b) * t], .022, mat, 6); }
    rod([a, ya + h, b], [c, yb + h, d], .026, mat, 6);
    for (const k of bars) rod([a, ya + k, b], [c, yb + k, d], .014, mat, 5);
    if (o.solid === false) return;
    const m = Math.max(1, Math.ceil(Math.abs(yb - ya) / .12));
    for (let i = 0; i < m; i++) {
      const t = i / m, q = (i + 1) / m, y = ya + (yb - ya) * t, yy = ya + (yb - ya) * q;
      wall(a + (c - a) * t, b + (d - b) * t, a + (c - a) * q, b + (d - b) * q, Math.min(y, yy) + .72, Math.max(y, yy) + .75, { mat, thick: .02 });
    }
  }
  // Facade addressing: s runs along the wall, out is the distance in front of it.
  const fuv = (face, s, out = 0) => face === 'W' ? [-out, s] : face === 'E' ? [W + out, s] : face === 'N' ? [s, -out] : [s, D + out];
  const alongV = face => face === 'W' || face === 'E';
  // A member lying on a facade: len along the wall, t thick (out of the wall).
  const FB = (face, s, out, y, len, h, t, mat, o = {}) => { const [u, v] = fuv(face, s, out); alongV(face) ? B(u, y, v, t, h, len, mat, o) : B(u, y, v, len, h, t, mat, o); };
  const fwall = (face, s0, s1, out, y0, y1, o = {}) => wall(...fuv(face, s0, out), ...fuv(face, s1, out), y0, y1, o);
  const fsign = (t, face, s, out, y, w, h, bg, fg, o = {}) => { const [u, v] = fuv(face, s, out); sign(t, u, y, v, w, h, face, bg, fg, o); };
  return { K, R, P, P3, N3, dir, rect, poly, B, Bs, wall, slab, hp, Q, Q2, sign, cyl, dome, person, zone, spawn, detail, rod, rail, fuv, FB, fwall, fsign, rand: K.rand };
}

// Finishes. Everything is drawn once; colours follow the 2025 street views
// (grey panel recladding, black stone tower, block paving, green roof coat).
export function finishes(K) {
  const speck = (g, w, h, seed, n, cols, s = 1.4) => { const r = K.rand(seed); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(r() * w, r() * h, .6 + r() * s, .6 + r() * s); } };
  K.texture('bw-panel', 256, 256, (g, w, h) => {
    g.fillStyle = '#d5d6d6'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(60,66,70,.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    speck(g, w, h, 11, 500, ['rgba(255,255,255,.07)', 'rgba(90,96,100,.06)'], 3);
    g.fillStyle = '#8f9598'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(3, 3, w - 3, 1.5); g.fillRect(3, 3, 1.5, h - 3);
  }, [2.4, 1.2]);
  K.texture('bw-charcoal', 256, 256, (g, w, h) => {
    g.fillStyle = '#17191c'; g.fillRect(0, 0, w, h);
    const r = K.rand(31);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const t = 20 + Math.floor(r() * 9); g.fillStyle = `rgb(${t},${t + 1},${t + 4})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
    speck(g, w, h, 32, 1400, ['rgba(120,126,134,.10)', 'rgba(0,0,0,.25)'], 1.6);
    g.fillStyle = '#07080a'; for (const k of [0, 128]) { g.fillRect(k, 0, 2, h); g.fillRect(0, k, w, 2); }
    g.fillStyle = 'rgba(160,170,180,.16)'; for (const k of [0, 128]) { g.fillRect(k + 2, 0, 1, h); g.fillRect(0, k + 2, w, 1); }
  }, [2.4, 2.4]);
  K.texture('bw-paving', 512, 512, (g, w, h) => {
    g.fillStyle = '#6f6c66'; g.fillRect(0, 0, w, h); const r = K.rand(5);
    for (let row = 0; row < 16; row++) for (let col = -1; col < 9; col++) {
      const t = r(); g.fillStyle = t < .3 ? '#a6a299' : t < .6 ? '#99968e' : t < .85 ? '#aeaaa0' : '#8f8d88';
      g.fillRect(col * 64 + (row % 2) * 32 + 1.5, row * 32 + 1.5, 61, 29);
    }
    speck(g, w, h, 6, 5000, ['rgba(255,255,255,.06)', 'rgba(40,40,40,.08)']);
  }, [3.2, 3.2]);
  K.texture('bw-granite', 512, 512, (g, w, h) => {
    g.fillStyle = '#b3b1ab'; g.fillRect(0, 0, w, h); const r = K.rand(8);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const t = 170 + Math.floor(r() * 16); g.fillStyle = `rgb(${t},${t - 1},${t - 5})`; g.fillRect(i * 256 + 2, j * 128 + 2, 252, 124); }
    speck(g, w, h, 9, 9000, ['rgba(60,60,62,.22)', 'rgba(255,255,255,.2)', 'rgba(120,112,104,.18)'], 1.2);
    g.fillStyle = '#7d7b76'; for (let j = 0; j < 4; j++) g.fillRect(0, j * 128, w, 2); for (let i = 0; i < 2; i++) g.fillRect(i * 256, 0, 2, h);
  }, [2.4, 2.4]);
  K.texture('bw-kerb', 256, 64, (g, w, h) => {
    g.fillStyle = '#c3c2bd'; g.fillRect(0, 0, w, h); speck(g, w, h, 12, 1500, ['rgba(70,70,72,.22)', 'rgba(255,255,255,.22)'], 1.2);
    g.fillStyle = '#84827d'; g.fillRect(0, 0, 2, h);
  }, [1, .3]);
  K.texture('bw-concrete', 256, 256, (g, w, h) => {
    g.fillStyle = '#b9b8b2'; g.fillRect(0, 0, w, h); speck(g, w, h, 14, 2600, ['rgba(80,80,78,.10)', 'rgba(255,255,255,.09)'], 3);
    const r = K.rand(15); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(70,68,62,.07)'; const x = r() * w; g.fillRect(x, 0, 2 + r() * 6, h * (.3 + r() * .7)); }
    g.fillStyle = 'rgba(70,70,70,.35)'; g.fillRect(0, 0, w, 1.5);
  }, [2.4, 1.2]);
  K.texture('bw-roof', 512, 512, (g, w, h) => {
    g.fillStyle = '#467a60'; g.fillRect(0, 0, w, h); const r = K.rand(21);
    for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? 'rgba(96,150,118,.16)' : 'rgba(34,82,60,.16)'; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 70, 10 + r() * 40, r() * 3, 0, 7); g.fill(); }
    speck(g, w, h, 22, 3000, ['rgba(20,50,38,.12)', 'rgba(170,200,180,.10)'], 2);
    g.strokeStyle = 'rgba(30,70,52,.35)'; g.lineWidth = 1.5; for (const k of [0, 256]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
  }, [8, 8]);
  K.texture('bw-road', 256, 256, (g, w, h) => { g.fillStyle = '#55575b'; g.fillRect(0, 0, w, h); speck(g, w, h, 417, 2600, ['#626467', '#484b4e', '#5c5e60']); }, [3, 3]);
  K.texture('bw-red-road', 256, 256, (g, w, h) => { g.fillStyle = '#b9574b'; g.fillRect(0, 0, w, h); speck(g, w, h, 415, 2600, ['#c96a5b', '#a44e47', '#b35a4e']); }, [3, 3]);
  K.texture('bw-yard', 256, 256, (g, w, h) => {
    g.fillStyle = '#77787a'; g.fillRect(0, 0, w, h); speck(g, w, h, 418, 2600, ['#838486', '#6a6b6d', '#7d7e80']);
    const r = K.rand(419); g.strokeStyle = 'rgba(40,40,42,.5)'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 50; y += (r() - .5) * 50; g.lineTo(x, y); } g.stroke(); }
  }, [5, 5]);
  K.texture('bw-slabs', 256, 256, (g, w, h) => {
    g.fillStyle = '#9b9a95'; g.fillRect(0, 0, w, h); const r = K.rand(77);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 2; i++) { const t = 166 + Math.floor(r() * 7); g.fillStyle = `rgb(${t},${t},${t - 4})`; g.fillRect(i * 128 + (j % 2) * 64 + 1, j * 64 + 1, 126, 62); }
    speck(g, w, h, 78, 1800, ['rgba(60,60,60,.08)', 'rgba(255,255,255,.08)']);
  }, [1.6, 1.6]);
  K.texture('bw-hedge', 256, 256, (g, w, h) => {
    g.fillStyle = '#2f4429'; g.fillRect(0, 0, w, h); const r = K.rand(51), cols = ['#3d5a33', '#4a6a3a', '#35502e', '#58783f', '#263a22', '#476636'];
    for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = 3 + r() * 4; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(x, y, l, l * .45, a, 0, 7); g.fill(); }
  }, [1.1, 1.1]);
  K.texture('bw-soil', 128, 128, (g, w, h) => { g.fillStyle = '#4b4133'; g.fillRect(0, 0, w, h); speck(g, w, h, 61, 1500, ['#5c5140', '#3b3328', '#6a5c47', '#40382c'], 3); }, [1.2, 1.2]);
  K.texture('bw-lawn', 256, 256, (g, w, h) => {
    g.fillStyle = '#5d7242'; g.fillRect(0, 0, w, h); const r = K.rand(62), cols = ['#6a8049', '#52663a', '#77894f', '#8a8f58', '#4c6037'];
    for (let i = 0; i < 4200; i++) { g.strokeStyle = cols[i % cols.length]; g.lineWidth = 1; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 3, y - 2 - r() * 4); g.stroke(); }
  }, [2.2, 2.2]);
  K.texture('bw-terrazzo', 256, 256, (g, w, h) => {
    g.fillStyle = '#c9c5b8'; g.fillRect(0, 0, w, h);
    speck(g, w, h, 71, 2600, ['#a9a79c', '#e0ddd0', '#8d8a80', '#b8a98f', '#d7d3c6'], 2.6);
    g.fillStyle = '#a38a4c'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
  }, [1.2, 1.2]);
  K.texture('bw-wood', 256, 256, (g, w, h) => {
    const r = K.rand(81);
    for (let j = 0; j < 8; j++) { const off = (j % 2) * 64; for (let i = -1; i < 2; i++) { const t = 168 + Math.floor(r() * 26); g.fillStyle = `rgb(${t},${t - 34},${t - 76})`; g.fillRect(i * 128 + off, j * 32, 127, 31); } }
    g.fillStyle = 'rgba(70,45,20,.35)'; for (let j = 0; j < 8; j++) g.fillRect(0, j * 32, w, 1);
    for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(80,50,20,.07)'; g.fillRect(r() * w, r() * h, 20 + r() * 40, 1); }
  }, [1.8, 1.8]);
  K.texture('bw-mat', 256, 256, (g, w, h) => {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#3b6ea5' : '#c2483f'; g.fillRect(i * 128, j * 128, 128, 128); }
    speck(g, w, h, 91, 1800, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.07)'], 2);
    g.fillStyle = 'rgba(20,20,30,.4)'; for (const k of [0, 128]) { g.fillRect(k, 0, 1.5, h); g.fillRect(0, k, w, 1.5); }
  }, [2, 2]);
  K.texture('bw-ceiling', 256, 256, (g, w, h) => {
    g.fillStyle = '#e9e7df'; g.fillRect(0, 0, w, h); speck(g, w, h, 95, 900, ['rgba(120,120,112,.16)'], 1.2);
    g.fillStyle = '#c5c3ba'; for (const k of [0, 128]) { g.fillRect(k, 0, 2, h); g.fillRect(0, k, w, 2); }
  }, [1.2, 1.2]);
  K.texture('bw-shutter', 64, 128, (g, w, h) => {
    for (let j = 0; j < 8; j++) { const gr = g.createLinearGradient(0, j * 16, 0, j * 16 + 16); gr.addColorStop(0, '#aab0b1'); gr.addColorStop(.6, '#8d9395'); gr.addColorStop(1, '#5d6466'); g.fillStyle = gr; g.fillRect(0, j * 16, w, 16); }
  }, [.6, .8]);
  K.texture('bw-louver', 64, 64, (g, w, h) => {
    for (let j = 0; j < 8; j++) { const gr = g.createLinearGradient(0, j * 8, 0, j * 8 + 8); gr.addColorStop(0, '#c6c9c8'); gr.addColorStop(1, '#4c5356'); g.fillStyle = gr; g.fillRect(0, j * 8, w, 8); }
  }, [.5, .5]);
  K.texture('bw-tarp', 256, 128, (g, w, h) => {
    g.fillStyle = '#c9561f'; g.fillRect(0, 0, w, h); const r = K.rand(101);
    for (let i = 0; i < 46; i++) { g.fillStyle = i % 2 ? 'rgba(240,150,80,.16)' : 'rgba(90,40,16,.14)'; g.fillRect(r() * w, 0, 2 + r() * 8, h); }
    g.fillStyle = 'rgba(70,30,12,.5)'; g.fillRect(0, 0, 2, h);
  }, [2.4, 1.2]);
  K.texture('bw-vinyl', 512, 256, (g, w, h) => {
    g.fillStyle = 'rgba(226,228,222,.42)'; g.fillRect(0, 0, w, h); const r = K.rand(103);
    for (let i = 0; i < 60; i++) { const x = r() * w; g.strokeStyle = i % 2 ? 'rgba(255,255,250,.5)' : 'rgba(120,124,120,.22)'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, h * .3, x - 12, h * .6, x + 6, h); g.stroke(); }
    g.fillStyle = 'rgba(190,84,36,.85)'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5); g.fillRect(0, 0, 4, h);
  }, [2.4, 1.9], { transparent: true });
  K.texture('bw-awning', 256, 128, (g, w, h) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e9dcc0' : '#c9622c'; g.fillRect(i * 32, 0, 32, h); }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(255,255,255,.06)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, [1.6, 1.2]);
  K.texture('bw-bark', 64, 128, (g, w, h) => {
    g.fillStyle = '#6d6254'; g.fillRect(0, 0, w, h); const r = K.rand(111);
    for (let i = 0; i < 120; i++) { g.fillStyle = i % 2 ? 'rgba(40,34,26,.35)' : 'rgba(150,138,118,.25)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 6 + r() * 22); }
  }, [.5, 1]);
}

export const steel = { color: 0xc9cdd0, gloss: .5 }, darkFrame = 0x2b3134, alu = 0xb9bfc1, stone = 'bw-concrete';
