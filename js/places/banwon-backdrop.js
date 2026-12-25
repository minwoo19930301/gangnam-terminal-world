// Thin cladding on the apartment towers across 신반포로23길, kept from the earlier
// model: 107동 is the beige/blue tower, 201동 the blue glass one. The city keeps
// their mass and collision; nothing here is claimed.
export function backdrop(F) {
  const { K } = F;
  for (const [key, base, glass, frame] of [
    ['banwon-blue-glass', '#8fb1d2', '#7698ba', '#e1e5e6'], ['banwon-deep-glass', '#2d4c7c', '#233f65', '#6e889b'],
    ['banwon-beige-window', '#c9c2ad', '#6c7977', '#d7d5c8'], ['banwon-punched-window', '#cfd0cf', '#405362', '#d9dcda']]) K.texture(key, 256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const pad = key === 'banwon-punched-window' || key === 'banwon-beige-window' ? 28 : 5;
    g.fillStyle = glass; g.fillRect(pad, 14, w - pad * 2, h - 40);
    g.fillStyle = frame; g.fillRect(126, 14, 4, h - 40); g.fillRect(pad, 132, w - pad * 2, 4);
    g.fillStyle = 'rgba(209,225,232,.16)'; g.fillRect(pad + 4, 18, 35, h - 48);
  }, [3, 2.95]);
  for (const [id, style] of [[1137867805, 'piers'], [1137867808, 'balcony'], [1137867804, 'punched'], [1137867807, 'punched'], [413354821, 'beige']]) {
    for (const b of K.osmBuilding(id)) {
      const ns = K.orient(b.poly), height = b.height || 90, fh = height / (b.levels || 30);
      b.poly.forEach((a, i) => {
        const end = b.poly[(i + 1) % b.poly.length], [nx, nz] = ns[i], len = Math.hypot(end[0] - a[0], end[1] - a[1]);
        const point = (t, off = .16) => [a[0] + (end[0] - a[0]) * t + nx * off, a[1] + (end[1] - a[1]) * t + nz * off];
        const panel = (t0, t1, y0, y1, mat, off = .16, thick = .035) => K.wall(...point(t0, off), ...point(t1, off), y0, y1, { mat, thick, solid: false });
        if (style === 'piers') {
          panel(0, 1, 0, height, 0x9e8a78);
          if (len > 7) {
            panel(.09, .29, 1.1, height - .4, 'banwon-blue-glass', .19); panel(.36, .61, 1.1, height - .4, 'banwon-deep-glass', .19); panel(.69, .91, 1.1, height - .4, 'banwon-blue-glass', .19);
            for (const t of [.07, .31, .34, .63, .67, .93]) panel(t, t + .018, 0, height, 0xd0d3cc, .225);
          }
        } else if (style === 'balcony') {
          panel(0, 1, 0, height, 'banwon-blue-glass');
          for (let y = 2.9; y < height; y += fh) panel(0, 1, y, y + .22, 0xe1e5e4, .26 + (Math.round(y / fh) % 3 === 0 ? .22 : 0), .26);
          const n = Math.max(1, Math.round(len / 3));
          for (let k = 0; k <= n; k++) panel(Math.max(0, k / n - .004), Math.min(1, k / n + .004), 0, height, 0xe0e5e6, .205, .05);
        } else panel(0, 1, 0, height, style === 'beige' ? 'banwon-beige-window' : 'banwon-punched-window');
      });
    }
  }
}
