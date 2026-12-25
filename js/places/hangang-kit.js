// Shared finishes, furniture and planting of the 반포한강공원 remodel (2026-12-26).
// Everything here is drawn through the kit (merged per material) or as a few
// instanced meshes; nothing registers a mesh per object.
export const PATHS = [305677069,305677070,305677072,305677073,305677074,305692222,305692223,359930728,359930764,532858557,547990902,585895794,697678235,697678236,697678237,697678238,697678239,697678240,697678241,697678250,697678251,697678480,697678481,697678482,697678484,697678486,697678487,697678488,802402467,815547952,815547953,815547954,831122214,838078383,892361591,892361592,892361593,892361594,892361595,892361596,892361597,892361598,892361599,892361600,895877915,895878160,919400909,919400910,919400911,1354859719,1494834732,1494834733,1494834734,1497710480,1497710481,1563032426,1563032427,1563032432,1563032433,1563032434,1563032435,1563032439,1563032440,1563032441,1568503150,1568503151,1568503152,1568503153,1568503154,414267188,697678249,697678489,697678491];
export const ISLETS = [305677067,270550732,305677071,305692221];
export const PIERS = [848771871,850389024,850389025,850389026,850389027,850389028,851471280];
export const LAWNS = [769712603,769712604,769712605,769712606,769712607,919393791];
export const SEORAE_PATHS = [320797964,414267185,414267186,414267187,617417296,617417297,617417300,617417302,617417307,617417308,617417309,617417310,617417311,617417312,320797973,414267183,617417299];
export const C = {
  steel: 0x8f9aa0, steelDark: 0x3b4449, graphite: 0x2c3236, white: 0xe9ebe7, galv: 0xb4bcbc,
  concrete: 0xbdb8ac, concreteDark: 0x8d8a80, pier: 0xb1ada2, timber: 0x9a7a55, timberDark: 0x6f5640,
  granite: 0xc6c0b3, basalt: 0x6a6862, warmLight: 0xffe2a8, coolLight: 0xeaf2ff,
};

export function createFinish(K) {
  const { THREE } = K;
  const lcg = seed => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const shade = (n, f) => { const r = Math.min(255, (n >> 16 & 255) * f), g = Math.min(255, (n >> 8 & 255) * f), b = Math.min(255, (n & 255) * f); return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; };
  const grit = (g, r, x, y, w, h, n, tones, size = 1.6) => { for (let i = 0; i < n; i++) { g.fillStyle = tones[(r() * tones.length) | 0]; g.fillRect(x + r() * w, y + r() * h, .7 + r() * size, .7 + r() * size); } };

  // ---------- paving and structure textures (scale = metres covered by one tile) ----------
  // Sawn granite slabs in running bond. `cols` x `rows` slabs per tile, tile edges wrap.
  function slabTexture(key, tones, joint, metres, cols, rows, seed, stain = .18) {
    K.texture(key, 512, 512, (g, w, h) => {
      const r = lcg(seed), cw = w / cols, rh = h / rows;
      g.fillStyle = joint; g.fillRect(0, 0, w, h);
      for (let j = 0; j < rows; j++) {
        const row = Array.from({ length: cols }, () => (r() * tones.length) | 0), off = j % 2 ? cw / 2 : 0;
        for (let i = -1; i < cols; i++) {
          const tone = tones[row[(i + cols) % cols]], x = i * cw + off, y = j * rh;
          g.fillStyle = hex(tone); g.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
          grit(g, r, x + 2, y + 2, cw - 5, rh - 5, 26, [shade(tone, .88), shade(tone, 1.08), shade(tone, .8)]);
          if (r() < stain) { g.fillStyle = 'rgba(70,64,52,.13)'; g.fillRect(x + 2 + r() * cw * .4, y + 2, cw * (.2 + r() * .35), rh - 4); }
          g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 1.5, y + 1.5, cw - 3, 1.5);
        }
      }
    }, metres);
  }
  slabTexture('hg_granite', [0xcbc5b8, 0xc3bcae, 0xd2ccc0, 0xbeb7a8, 0xc8c0b0], '#8b857a', [2.4, 2.4], 4, 8, 11);
  slabTexture('hg_granite_dark', [0x86837c, 0x7c7a74, 0x8e8b83, 0x77746d], '#55524c', [2.4, 2.4], 4, 8, 23, .1);
  slabTexture('hg_granite_warm', [0xc9b79b, 0xc0ad90, 0xd1c0a5, 0xb9a688], '#8a7c68', [2.4, 2.4], 4, 8, 37);
  slabTexture('hg_granite_large', [0xb9b6ad, 0xb1aea5, 0xc1beb5, 0xaba89f], '#77746c', [2.4, 2.4], 2, 4, 29, .3);
  slabTexture('hg_wall_tile', [0xece9e0, 0xe6e2d6, 0xf0ede5, 0xe9e5da], '#b3afa3', [1.2, 1.2], 6, 12, 59, .04);
  slabTexture('hg_setts', [0x8f8c85, 0x9a978f, 0x84817a, 0xa19e96, 0x7c7972], '#56544f', [1.2, 1.2], 10, 10, 41, 0);
  slabTexture('hg_block', [0x9d9a93, 0xa6a39c, 0x94918a, 0xaeaba3], '#6c6a64', [1.6, 1.6], 8, 16, 53, .05);
  // Cast concrete: day joints, a brushed finish and run-off stains.
  function concreteTexture(key, base, metres, seed, o = {}) {
    K.texture(key, 512, 512, (g, w, h) => {
      const r = lcg(seed);
      g.fillStyle = hex(base); g.fillRect(0, 0, w, h);
      grit(g, r, 0, 0, w, h, 2600, [shade(base, .9), shade(base, 1.07), shade(base, .82), shade(base, 1.12)], 2.2);
      for (let i = 0; i < (o.streaks ?? 16); i++) { const x = r() * w, y = r() * h * .5, L = 60 + r() * 260; const gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, 'rgba(58,54,46,.20)'); gr.addColorStop(1, 'rgba(58,54,46,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 10, L); }
      g.fillStyle = shade(base, .62);
      for (let k = 1; k <= (o.joints ?? 2); k++) g.fillRect(k * w / (o.joints ?? 2) - 2, 0, 2.5, h);
      if (o.boards) for (let y = 0; y < h; y += h / o.boards) { g.fillStyle = 'rgba(40,38,32,.16)'; g.fillRect(0, y, w, 1.5); }
      if (o.algae) { const gr = g.createLinearGradient(0, h * (1 - o.algae), 0, h); gr.addColorStop(0, 'rgba(54,66,44,0)'); gr.addColorStop(.5, 'rgba(54,66,44,.55)'); gr.addColorStop(1, 'rgba(30,38,30,.85)'); g.fillStyle = gr; g.fillRect(0, h * (1 - o.algae), w, h * o.algae); }
    }, metres);
  }
  concreteTexture('hg_course', 0xc4bfb3, [4, 4], 61, { joints: 2, streaks: 10 });
  concreteTexture('hg_riser', 0xb3aea2, [4, 1.4], 67, { joints: 2, streaks: 22, boards: 4 });
  concreteTexture('hg_wet', 0x7e7b6f, [4, 1.6], 71, { joints: 2, streaks: 26, algae: .7 });
  concreteTexture('hg_pier', 0xb9b5aa, [3, 6], 73, { joints: 1, streaks: 20, boards: 10 });
  concreteTexture('hg_soffit_conc', 0xa9a59b, [6, 6], 79, { joints: 3, streaks: 6 });
  concreteTexture('hg_promenade', 0xbfb9ab, [3, 3], 83, { joints: 2, streaks: 4, boards: 2 });
  // Dense asphalt with aggregate, wheel-path wear and a sealed crack.
  function asphaltTexture(key, base, metres, seed) {
    K.texture(key, 512, 512, (g, w, h) => {
      const r = lcg(seed);
      g.fillStyle = hex(base); g.fillRect(0, 0, w, h);
      grit(g, r, 0, 0, w, h, 5200, [shade(base, .8), shade(base, 1.16), shade(base, .9), shade(base, 1.3)], 1.4);
      for (const x of [w * .28, w * .72]) { const gr = g.createLinearGradient(x - 46, 0, x + 46, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 46, 0, 92, h); }
      g.strokeStyle = shade(base, .55); g.lineWidth = 1.6; g.beginPath(); let y = h * .2; g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) { y += (r() - .5) * 26; g.lineTo(x, y); } g.stroke();
    }, metres);
  }
  asphaltTexture('hg_asphalt', 0x5f6163, [7, 7], 89);
  asphaltTexture('hg_asphalt_old', 0x77787a, [7, 7], 97);
  asphaltTexture('hg_cycle', 0x9c4f46, [5, 5], 101);
  asphaltTexture('hg_cycle_green', 0x4f8468, [5, 5], 103);
  // Weathered composite deck boards, 140 mm, with butt joints and screw lines.
  K.texture('hg_boards', 512, 512, (g, w, h) => {
    const r = lcg(107), n = 16, bw = w / n;
    g.fillStyle = '#5f574c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const tone = [0x9a8f7f, 0x90867a, 0xa39887, 0x8a8074, 0x978b7a][(r() * 5) | 0];
      g.fillStyle = hex(tone); g.fillRect(i * bw + 1, 0, bw - 2.2, h);
      for (let k = 0; k < 9; k++) { g.fillStyle = shade(tone, k % 2 ? .93 : 1.05); g.fillRect(i * bw + 2 + r() * (bw - 5), 0, 1, h); }
      const cut = r() * h; g.fillStyle = '#4f483f'; g.fillRect(i * bw + 1, cut, bw - 2.2, 2);
      g.fillStyle = 'rgba(45,40,34,.6)'; for (const y of [cut + 9, cut - 9, (cut + h / 2) % h]) { g.fillRect(i * bw + bw * .25, y, 2, 2); g.fillRect(i * bw + bw * .7, y, 2, 2); }
    }
  }, [2.24, 2.4]);
  // Painted steel soffit panels of the glass halls: wide trays with shadow gaps, no office grid.
  K.texture('hg_soffit', 512, 512, (g, w, h) => {
    g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, h);
    const r = lcg(113); grit(g, r, 0, 0, w, h, 900, ['#e6e4dd', '#f1efea'], 2.5);
    g.fillStyle = '#a9a8a2'; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, 3, h);
    g.fillStyle = '#c3c2bc'; g.fillRect(0, 0, w, 2);
  }, [4.8, 4.8]);
  K.texture('hg_soffit_wood', 512, 512, (g, w, h) => {
    const r = lcg(127); g.fillStyle = '#8a6c4b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) { const tone = [0xb08a5c, 0xa67f52, 0xba9567, 0x9d784d][(r() * 4) | 0]; g.fillStyle = hex(tone); g.fillRect(i * 32 + 4, 0, 23, h); g.fillStyle = shade(tone, .88); for (let k = 0; k < 4; k++) g.fillRect(i * 32 + 5 + r() * 20, 0, 1, h); }
  }, [2.4, 2.4]);
  K.texture('hg_terrazzo', 512, 512, (g, w, h) => {
    const r = lcg(131); g.fillStyle = '#d9d5cb'; g.fillRect(0, 0, w, h);
    grit(g, r, 0, 0, w, h, 2400, ['#b9b3a6', '#efece5', '#9b958b', '#c9b9a2', '#7d7a75'], 3.2);
    g.fillStyle = '#b3a37f'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
  }, [2.4, 2.4]);
  K.texture('hg_oak', 512, 512, (g, w, h) => {
    const r = lcg(137); g.fillStyle = '#6b5136'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { let y = (i % 2) * 120 - 140; while (y < h) { const L = 200 + r() * 160, tone = [0xb18a5d, 0xa98155, 0xbb9568, 0xa27a4f, 0xb48f62][(r() * 5) | 0]; g.fillStyle = hex(tone); g.fillRect(i * 64 + 1, y + 1, 62, L - 2); g.fillStyle = shade(tone, .9); for (let k = 0; k < 5; k++) g.fillRect(i * 64 + 4 + r() * 56, y + 2, 1, L - 4); y += L; } }
  }, [1.2, 3.6]);
  K.texture('hg_carpet', 256, 256, (g, w, h) => {
    const r = lcg(139); g.fillStyle = '#4d5a66'; g.fillRect(0, 0, w, h);
    grit(g, r, 0, 0, w, h, 2600, ['#45525e', '#566571', '#4a5663', '#5d6b76'], 2);
    g.strokeStyle = 'rgba(214,190,140,.25)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(64 + (i % 2) * 128, 64 + ((i / 2) | 0) * 128, 44, 0, 6.3); g.stroke(); }
  }, [2, 2]);
  K.texture('hg_rubber', 256, 256, (g, w, h) => {
    const r = lcg(149); g.fillStyle = '#4f8f86'; g.fillRect(0, 0, w, h); grit(g, r, 0, 0, w, h, 2400, ['#478178', '#5a9c93', '#3f7770', '#e0d7b0'], 2);
  }, [2, 2]);
  K.texture('hg_bark', 128, 128, (g, w, h) => {
    const r = lcg(151); g.fillStyle = '#5d4a38'; g.fillRect(0, 0, w, h); grit(g, r, 0, 0, w, h, 900, ['#4c3b2c', '#6d5843', '#7b6650', '#42332a'], 4);
  }, [1.2, 1.2]);

  // Soft run-off stain (alpha) for decks and fascias, and the white bicycle mark of the cycle lanes.
  K.texture('hg_stain', 64, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(46,44,38,.34)'); gr.addColorStop(1, 'rgba(46,44,38,0)'); g.fillStyle = gr; g.fillRect(8 + i * 5.5, 0, 3 + (i % 3) * 3, h * (.45 + ((i * 37) % 50) / 100)); }
  }, [1, 1], { transparent: true });
  K.texture('hg_bike_mark', 256, 384, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#f2f2ed'; g.lineWidth = 10;
    for (const y of [94, 278]) { g.beginPath(); g.ellipse(128, y, 48, 50, 0, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(128, 94); g.lineTo(103, 186); g.lineTo(153, 225); g.lineTo(128, 278); g.moveTo(103, 186); g.lineTo(153, 161); g.lineTo(153, 225); g.moveTo(153, 161); g.lineTo(169, 147); g.moveTo(82, 185); g.lineTo(123, 185); g.stroke();
  }, [1.3, 2.2], { transparent: true });

  // ---------- small geometry helpers ----------
  const frame = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; };
  const box = (x, y, z, w, h, d, mat, rotY = 0, solid = false) => K.box({ x, y, z, w, h, d, mat, rotY, solid });
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  // A straight bar between two 3-D points: `seg` merged faces, no mesh of its own.
  function rod(a, b, r, mat, seg = 4, r1 = r) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); if (L < 1e-4) return;
    const u = d.map(v => v / L), n = Math.abs(u[1]) < .9 ? [-u[2], 0, u[0]] : [1, 0, 0], nl = Math.hypot(...n), p = n.map(v => v / nl);
    const q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]];
    const dir = i => { const t = (i + .5) / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return p.map((v, k) => v * c + q[k] * s); };
    for (let i = 0; i < seg; i++) {
      const e = dir(i - .5), f = dir(i + .5), m = dir(i);
      K.quad(mat, [a.map((v, k) => v + e[k] * r), a.map((v, k) => v + f[k] * r), b.map((v, k) => v + f[k] * r1), b.map((v, k) => v + e[k] * r1)], m);
    }
  }
  // A flat ribbon of the given width on the ground between two plan points.
  function ribbon(mat, a, b, w, y, yb = y) {
    const L = dist(a, b); if (L < .01) return;
    const nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2;
    K.quad(mat, [[a[0] + nx, y, a[1] + nz], [a[0] - nx, y, a[1] - nz], [b[0] - nx, yb, b[1] - nz], [b[0] + nx, yb, b[1] + nz]], [0, 1, 0]);
  }
  // Every segment of a polyline, cut where `keep(x,z)` is false (sampled every `step`).
  function clippedRuns(line, keep, step = 2) {
    const runs = []; let run = null;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], n = Math.max(1, Math.ceil(dist(a, b) / step));
      for (let k = 0; k < n; k++) {
        const p = along(a, b, k / n), q = along(a, b, (k + 1) / n), m = along(p, q, .5);
        if (keep(m[0], m[1])) { if (!run) runs.push(run = [p]); run.push(q); } else run = null;
      }
    }
    return runs;
  }

  // ---------- furniture ----------
  // Post-top park lamp: plinth, tapered post, short arm and a flat LED head.
  function lamp(x, z, o = {}) {
    const y = o.y ?? 0, h = o.h ?? 4.8, rot = o.rot ?? ((x * 3.7 + z * 1.3) % 6.28), P = frame(x, z, rot), col = o.col ?? C.graphite;
    K.cyl({ x, y, z, r: .13, h: .45, mat: col, seg: 8, solid: false });
    K.cyl({ x, y: y + .45, z, r: .075, h: h - .45, mat: col, seg: 8, solid: false });
    const tip = P(0, .55);
    rod([x, y + h - .12, z], [tip[0], y + h + .04, tip[1]], .035, col);
    box(tip[0], y + h, tip[1], .26, .07, .62, col, rot);
    box(tip[0], y + h - .025, tip[1], .2, .03, .5, { tex: 'emit', color: C.warmLight }, rot);
    if (o.lit !== false) K.streetLight?.(tip[0], y + h - .08, tip[1], o.strength ?? .23);
  }
  // Low bollard light with a louvred head; drawn only (no registered luminaire).
  function bollardLight(x, z, y = 0) {
    K.cyl({ x, y, z, r: .075, h: .72, mat: C.graphite, seg: 8, solid: false });
    K.cyl({ x, y: y + .72, z, r: .07, h: .16, mat: { tex: 'emit', color: C.warmLight }, seg: 8, solid: false });
    K.cyl({ x, y: y + .88, z, r: .095, h: .04, mat: C.graphite, seg: 8, solid: false });
  }
  // Hardwood slat bench on cast frames. back:false gives the backless plaza bench.
  function bench(x, z, rot = 0, o = {}) {
    const y = o.y ?? 0, L = o.len ?? 1.8, P = frame(x, z, rot), wood = o.wood ?? 0xa07f5a, iron = C.graphite;
    const put = (lx, ly, lz, w, h, d, mat, solid) => { const p = P(lx, lz); box(p[0], y + ly, p[1], w, h, d, mat, rot, solid); };
    for (const s of [-1, 1]) { put(s * (L / 2 - .2), 0, 0, .06, .4, .46, iron); put(s * (L / 2 - .2), 0, 0, .14, .03, .52, iron); }
    put(0, .385, 0, L - .3, .03, .4, iron, true);
    for (let i = 0; i < 4; i++) put(0, .415, -.165 + i * .112, L, .034, .095, wood);
    if (o.back !== false) {
      for (const s of [-1, 1]) { put(s * (L / 2 - .2), .4, -.26, .05, .46, .05, iron); put(s * (L / 2 - .03), .6, -.02, .045, .035, .46, iron); put(s * (L / 2 - .03), .415, .18, .04, .2, .04, iron); }
      for (let i = 0; i < 3; i++) put(0, .54 + i * .115, -.275 - i * .012, L, .09, .03, wood);
    }
  }
  // Paired litter and recycling bins as used in the Han river parks.
  function bins(x, z, rot = 0, y = 0) {
    const P = frame(x, z, rot);
    [[-.34, 0x5b6c78, '일반쓰레기'], [.34, 0x4f7a58, '재활용']].forEach(([lx, col, label]) => {
      const p = P(lx, 0);
      box(p[0], y + .06, p[1], .56, .84, .46, col, rot); box(p[0], y + .9, p[1], .6, .05, .5, C.graphite, rot);
      box(p[0], y, p[1], .5, .06, .4, C.graphite, rot);
      const q = P(lx, .235); K.sign(label, { x: q[0], y: y + .52, z: q[1], w: .5, h: .14, rotY: rot, bg: '#f1efe6', fg: '#2f3a3f', box: false });
    });
  }
  // Finger post: a steel post with blade signs.
  function fingerpost(x, z, rot, blades, y = 0) {
    K.cyl({ x, y, z, r: .055, h: 3.1, mat: C.graphite, seg: 8, solid: false });
    K.cyl({ x, y, z, r: .11, h: .12, mat: C.graphite, seg: 8, solid: false });
    blades.forEach(([text, turn = 0, bg = '#1f4a5a'], i) => {
      const P = frame(x, z, rot + turn), p = P(.72, 0);
      K.sign(text, { x: p[0], y: y + 2.86 - i * .3, z: p[1], w: 1.36, h: .24, rotY: rot + turn, bg, fg: '#ffffff', twoSided: true });
    });
  }
  // Standing notice board on two legs.
  function board(x, z, rot, lines, o = {}) {
    const y = o.y ?? 0, w = o.w ?? 1.7, h = o.h ?? 1.1, P = frame(x, z, rot);
    for (const s of [-1, 1]) { const p = P(s * (w / 2 - .06), 0); box(p[0], y, p[1], .07, .75 + h, .07, C.graphite, rot); }
    box(x, y + .7, z, w, h + .1, .05, C.graphite, rot);
    K.sign(lines, { x, y: y + .75 + h / 2, z, w: w - .12, h: h - .04, rotY: rot, bg: o.bg ?? '#f3f1e8', fg: o.fg ?? '#23323a', twoSided: true, offset: .035 });
  }
  // Stainless post-and-rail guard: collision wall plus top rail, mid rails and posts.
  function guard(a, b, y = 0, o = {}) {
    const L = dist(a, b); if (L < .2) return;
    const col = o.col ?? C.galv, h = o.h ?? 1.1, yb = o.yb ?? y;
    if (o.solid !== false) K.phys.addWall(a[0], a[1], b[0], b[1], Math.min(y, yb), Math.max(y, yb) + h + .05, .05, 'hangang');
    const at = t => { const p = along(a, b, t); return [p[0], y + (yb - y) * t, p[1]]; }, lift = (p, d) => [p[0], p[1] + d, p[2]];
    rod(lift(at(0), h), lift(at(1), h), .028, col, 6);
    for (const r of o.rails ?? [.2, .56]) rod(lift(at(0), r), lift(at(1), r), .014, col, 4);
    const n = Math.max(1, Math.round(L / (o.bay ?? 1.6)));
    for (let i = 0; i <= n; i++) { const p = at(i / n); box(p[0], p[1], p[2], .05, h, .05, col, Math.atan2(b[0] - a[0], b[1] - a[1])); }
    if (o.pickets) for (let s = .12; s < L; s += .12) { const p = at(s / L); box(p[0], p[1] + .2, p[2], .014, h - .22, .014, col); }
  }
  // Bollards with a sagging chain between them: a visible reason for the bank's edge.
  function chainLine(line, y = 0, o = {}) {
    const col = o.col ?? C.graphite;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], n = Math.max(1, Math.round(dist(a, b) / 2.4));
      for (let k = 0; k < n; k++) {
        const p = along(a, b, k / n), q = along(a, b, (k + 1) / n);
        K.cyl({ x: p[0], y, z: p[1], r: .06, h: .82, mat: col, seg: 8, solid: false });
        K.cyl({ x: p[0], y: y + .82, z: p[1], r: .08, h: .05, mat: C.galv, seg: 8, solid: false });
        for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, s = t => .74 - .2 * Math.sin(t * Math.PI), u = along(p, q, t0), v = along(p, q, t1); rod([u[0], y + s(t0), u[1]], [v[0], y + s(t1), v[1]], .016, C.galv, 3); }
        if (k === n - 1 && i === line.length - 1) K.cyl({ x: q[0], y, z: q[1], r: .06, h: .87, mat: col, seg: 8, solid: false });
      }
    }
  }

  // ---------- instanced scatter ----------
  // One InstancedMesh per kind. The terrain shader places every instance at the
  // ground height of its own origin, so rows only give the local height.
  const batches = [];
  // o.whole: keep the batch as one mesh (the kit does not re-tile it); o.onMesh(mesh) hands the mesh back.
  function batch(name, geometry, material, o = {}) {
    const rows = []; let done = 0;
    batches.push(() => {
      if (rows.length === done) return;
      const part = rows.slice(done); done = rows.length;
      const mesh = new THREE.InstancedMesh(geometry, material, part.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color();
      part.forEach(([x, y, z, sx, sy, sz, ry, hexColor, tilt = 0], i) => {
        M.compose(V.set(x, y, z), Q.setFromEuler(E.set(tilt, ry, tilt * .6)), S.set(sx, sy, sz)); mesh.setMatrixAt(i, M); mesh.setColorAt(i, Array.isArray(hexColor) ? col.setRGB(hexColor[0], hexColor[1], hexColor[2]) : col.setHex(hexColor));
      });
      mesh.name = name; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      if (o.whole) { mesh.userData.split = true; mesh.computeBoundingSphere(); }
      K.addMesh(mesh); o.onMesh?.(mesh);
    });
    return rows;
  }
  const merge = parts => {
    const pos = [], nor = [], col = [];
    // c is one colour for the part, or one colour per vertex
    for (const { p, n, c } of parts) for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); if (c.length === p.length) col.push(c[i], c[i + 1], c[i + 2]); else col.push(c[0], c[1], c[2]); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  };
  // Riprap: an irregular low-poly boulder.
  const rockGeometry = (() => {
    const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, r = lcg(211), seen = new Map();
    for (let i = 0; i < p.count; i++) {
      const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join();
      if (!seen.has(k)) seen.set(k, .72 + r() * .5);
      const f = seen.get(k); p.setXYZ(i, p.getX(i) * f, Math.max(-.35, p.getY(i) * f * .62), p.getZ(i) * f);
    }
    g.computeVertexNormals();
    const tint = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const l = .78 + .22 * Math.max(0, g.attributes.normal.getY(i)); tint.set([l, l, l], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(tint, 3)); g.deleteAttribute('uv');
    return g;
  })();
  // A clump of blades (reeds, silver grass): crossed tapering leaves, lighter at the tip, with seed heads.
  function bladeGeometry(n, seed, plume) {
    const r = lcg(seed), parts = [];
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, lean = .12 + r() * .42, h = .7 + r() * .45, w = .028 + r() * .02, bx = Math.cos(a) * r() * .2, bz = Math.sin(a) * r() * .2;
      const tx = bx + Math.cos(a) * lean, tz = bz + Math.sin(a) * lean, mx = bx + Math.cos(a) * lean * .35, mz = bz + Math.sin(a) * lean * .35, px = -Math.sin(a) * w, pz = Math.cos(a) * w;
      const p = [bx - px, 0, bz - pz, bx + px, 0, bz + pz, mx + px, h * .55, mz + pz, bx - px, 0, bz - pz, mx + px, h * .55, mz + pz, mx - px, h * .55, mz - pz, mx - px, h * .55, mz - pz, mx + px, h * .55, mz + pz, tx, h, tz];
      const nn = []; for (let k = 0; k < 9; k++) nn.push(Math.cos(a) * .3, .9, Math.sin(a) * .3);
      const c = [.55, .55, .55, .55, .55, .55, .85, .85, .85, .55, .55, .55, .85, .85, .85, .85, .85, .85, .85, .85, .85, .85, .85, .85, 1.1, 1.1, 1.1];
      parts.push({ p, n: nn, c });
      if (plume && i % 3 === 0) {
        const q = [tx - px * 2.4, h * .92, tz - pz * 2.4, tx + px * 2.4, h * .92, tz + pz * 2.4, tx + Math.cos(a) * .05, h * 1.24, tz + Math.sin(a) * .05];
        parts.push({ p: q, n: [0, 1, 0, 0, 1, 0, 0, 1, 0], c: [1.5, 1.42, 1.25, 1.5, 1.42, 1.25, 1.7, 1.6, 1.4] });
      }
    }
    return merge(parts);
  }
  // A shrub: leaf cards on a flattened sphere over a dark core, so the outline is broken and never faceted.
  function shrubGeometry(seed, cards = 38) {
    const r = lcg(seed), parts = [];
    const core = new THREE.IcosahedronGeometry(.78, 0), cp = core.attributes.position, cn = core.attributes.normal, p0 = [], n0 = [], c0 = [];
    for (let i = 0; i < cp.count; i++) { p0.push(cp.getX(i), Math.max(0, cp.getY(i) * .72 + .5), cp.getZ(i)); n0.push(cn.getX(i), cn.getY(i), cn.getZ(i)); c0.push(.42, .42, .42); }
    parts.push({ p: p0, n: n0, c: c0 });
    for (let i = 0; i < cards; i++) {
      const u = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), n = [s * Math.cos(t), Math.abs(u) * .9 + .1, s * Math.sin(t)], rad = .8 + r() * .22;
      const c = [n[0] * rad, n[1] * rad * .74 + .5, n[2] * rad], a = r() * Math.PI, sz = .17 + r() * .13;
      const e1 = [-Math.sin(t) * Math.cos(a), Math.sin(a) * .8, Math.cos(t) * Math.cos(a)], e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
      const v = (i1, i2) => c.map((q, k) => q + e1[k] * sz * i1 + e2[k] * sz * i2 * .55 + n[k] * (i1 === 0 ? .05 : 0)), l = .8 + r() * .5;
      const A = v(-1, 0), B = v(0, -1), D = v(1, 0), Eo = v(0, 1);
      parts.push({ p: [...A, ...B, ...D, ...A, ...D, ...Eo], n: [...n, ...n, ...n, ...n, ...n, ...n], c: [l, l, l] });
    }
    return merge(parts);
  }
  const leafy = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const stony = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const rocks = batch('한강 호안 사석', rockGeometry, stony);
  const reedRows = batch('한강 갈대', bladeGeometry(13, 311, true), leafy);
  const grassRows = batch('한강 억새', bladeGeometry(17, 317, true), leafy);
  const sedgeRows = batch('한강 수크령', bladeGeometry(15, 331, false), leafy);
  const shrubRows = [batch('한강 관목 1', shrubGeometry(401), leafy), batch('한강 관목 2', shrubGeometry(409, 32), leafy)];
  const rock = (x, y, z, s, seed) => { const r = lcg(seed * 7919 + 13); rocks.push([x, y, z, s * (.8 + r() * .5), s * (.55 + r() * .4), s * (.8 + r() * .5), r() * 6.28, [0x8f8d86, 0x9c9a92, 0x7f7d77, 0xa6a39a, 0x86857c][(r() * 5) | 0], (r() - .5) * .5]); };
  const reed = (x, y, z, h = 1.9, seed = 1) => { const r = lcg(seed * 104729 + 7); reedRows.push([x, y, z, .9 + r() * .5, h * (.8 + r() * .4), .9 + r() * .5, r() * 6.28, [0xb5a26a, 0xa9a05f, 0xc2ad78, 0x8f9a58][(r() * 4) | 0]]); };
  const silverGrass = (x, y, z, h = 1.5, seed = 1) => { const r = lcg(seed * 15485863 + 3); grassRows.push([x, y, z, 1 + r() * .5, h * (.8 + r() * .4), 1 + r() * .5, r() * 6.28, [0xc4b88c, 0xb9b07d, 0xd0c49b][(r() * 3) | 0]]); };
  const sedge = (x, y, z, h = .7, seed = 1) => { const r = lcg(seed * 32452843 + 5); sedgeRows.push([x, y, z, .9 + r() * .4, h * (.8 + r() * .4), .9 + r() * .4, r() * 6.28, [0x7d9455, 0x6d8a4c, 0x8ca05e, 0x9a9a62][(r() * 4) | 0]]); };
  // kind: 'box' (dense evergreen, clipped), 'azalea', 'spirea', 'forsythia'
  const SHRUB = { box: [0x4f6e3e, 0x587a45, 0x466538], azalea: [0x5d7f47, 0x6a8a4c, 0x8a5a6e], spirea: [0x7d9a58, 0x8aa663, 0x6f8f52], forsythia: [0x8f9b4d, 0x9aa556, 0x7c8c45] };
  function shrub(x, y, z, s = 1, kind = 'box', seed = 1) {
    const r = lcg(seed * 49979687 + 11), tones = SHRUB[kind] ?? SHRUB.box;
    shrubRows[(r() * 2) | 0].push([x, y, z, s * (.85 + r() * .35), s * (.8 + r() * .35), s * (.85 + r() * .35), r() * 6.28, tones[(r() * tones.length) | 0]]);
  }
  // A clipped hedge line as overlapping shrubs, with one low collision wall.
  function hedge(a, b, o = {}) {
    const L = dist(a, b), w = o.w ?? .9, h = o.h ?? .9, n = Math.max(2, Math.round(L / (w * .62)));
    for (let i = 0; i <= n; i++) { const p = along(a, b, i / n); shrub(p[0], o.y ?? 0, p[1], Math.max(w, h) * .62, o.kind ?? 'box', i + Math.round(a[0] * 7 + a[1] * 3)); }
    if (o.solid) K.phys.addWall(a[0], a[1], b[0], b[1], o.y ?? 0, (o.y ?? 0) + h, w * .5, 'hangang');
  }

  // A city bicycle as one instanced shape: two wheels, a step-through frame, saddle, bars and a front basket.
  const bikeGeometry = (() => {
    const parts = [], M = new THREE.Matrix4(), grab = (g, m, c) => { const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(m); parts.push({ p: Array.from(q.attributes.position.array), n: Array.from(q.attributes.normal.array), c: Array(q.attributes.position.count).fill(c).flat() }); };
    const tube = (a, b, r, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 5, 1, true); M.compose(A.clone().add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(1, 1, 1)); grab(g, M, c); };
    const dark = [.16, .17, .18], paint = [1, 1, 1], grey = [.6, .62, .62];
    for (const x of [-.53, .53]) { grab(new THREE.TorusGeometry(.33, .022, 4, 16), M.makeTranslation(x, .355, 0), dark); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 6; tube([x - Math.cos(a) * .32, .355 - Math.sin(a) * .32, 0], [x + Math.cos(a) * .32, .355 + Math.sin(a) * .32, 0], .004, grey); } }
    tube([-.53, .355, 0], [-.18, .34, 0], .018, paint); tube([-.18, .34, 0], [-.3, .9, 0], .02, paint); tube([-.18, .34, 0], [.36, .78, 0], .026, paint);
    tube([-.53, .355, 0], [-.27, .78, 0], .014, paint); tube([.36, .78, 0], [.53, .355, 0], .018, paint); tube([.36, .78, 0], [.32, 1.02, 0], .016, grey);
    tube([.32, 1.02, -.26], [.32, 1.02, .26], .014, dark); tube([-.36, .92, 0], [-.2, .93, 0], .04, dark);
    grab(new THREE.BoxGeometry(.26, .2, .3), M.makeTranslation(.56, .86, 0), grey); grab(new THREE.BoxGeometry(.5, .02, .12), M.makeTranslation(-.53, .71, 0), paint);
    tube([-.2, .34, .1], [-.34, .03, .16], .01, dark);
    return merge(parts);
  })();
  const bikeRows = batch('한강 자전거', bikeGeometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const bike = (x, y, z, rot = 0, color = 0x5fae62, lean = 0) => bikeRows.push([x, y, z, 1, 1, 1, rot, color, lean]);
  // Points inside a polygon on a jittered grid (deterministic).
  function scatter(poly, spacing, seed, keep = () => true) {
    const r = lcg(seed), bb = K.polyBBox(poly), out = [];
    for (let x = bb[0]; x < bb[2]; x += spacing) for (let z = bb[1]; z < bb[3]; z += spacing) {
      const px = x + r() * spacing, pz = z + r() * spacing, u = r();
      if (K.pointInPoly(px, pz, poly) && keep(px, pz)) out.push([px, pz, u]);
    }
    return out;
  }
  // Builds a mesh for the rows added since the last call (safe to call again after late additions).
  const flush = () => { for (const f of batches) f(); };

  return { lcg, hex, frame, box, along, dist, rod, ribbon, clippedRuns, lamp, bollardLight, bench, bins, fingerpost, board, guard, chainLine, rock, reed, silverGrass, sedge, shrub, hedge, scatter, flush, batch, merge, bike };
}
