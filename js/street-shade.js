// Ground-only solar occlusion. Rasterise nearby OSM silhouettes and tree crowns into
// one shared field, without rendering the whole city through a second camera.
import { polyBBox } from './physics.js';
import { makeCanvas } from './textures.js';

export function createStreetShade(THREE, { ground, trees }, buildings, low) {
  const size = low ? 1024 : 2048, span = 512, pixels = size / span;
  const canvas = makeCanvas(size, size), g = canvas.getContext('2d', { alpha: false });
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.anisotropy = 2;
  const area = new THREE.Vector4(0, 0, 1 / span, 0);
  ground.shade = { uStreetShade: { value: texture }, uShadeArea: { value: area } };
  const blocks = buildings.filter(b => b.height > 2 && !(b.minHeight > 1) && b.type !== 'roof')
    .map(b => ({ poly: b.poly, h: b.height, bounds: b._bb || polyBBox(b.poly) }));
  let lastX = Infinity, lastZ = Infinity, lastCount = -1;

  function update(eye, { direction, altitude }, cloud = 0) {
    area.w = Math.max(0, Math.min(1, (altitude - 1) / 12)) * (1 - .82 * cloud);
    if (area.w <= 0) return;
    const x = Math.round(eye.x / 128) * 128, z = Math.round(eye.z / 128) * 128;
    const sy = Math.max(.32, direction[1]), dx = -direction[0] / sy, dz = -direction[2] / sy;
    if (x === area.x && z === area.y && Math.abs(dx - lastX) < .008 && Math.abs(dz - lastZ) < .008 && lastCount === trees.length) return;
    area.x = x; area.y = z;
    lastX = dx; lastZ = dz; lastCount = trees.length;
    g.setTransform(pixels, 0, 0, pixels, size / 2 - x * pixels, size / 2 - z * pixels);
    g.fillStyle = '#000';
    g.fillRect(x - span / 2, z - span / 2, span, span);
    g.lineWidth = .29;
    g.strokeStyle = '#999';
    for (const t of trees) {
      if (Math.abs(t.x - x) > span / 2 + 45 || Math.abs(t.z - z) > span / 2 + 45 || t.y < -2) continue;
      const cx = t.x + dx * t.h * .72, cz = t.z + dz * t.h * .72;
      g.beginPath(); g.moveTo(t.x, t.z); g.lineTo(cx, cz); g.stroke();
      const r = t.h * (t.kind === 'poplar' ? .15 : .24);
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4 + t.x, u = Math.sqrt(i / 13) * r;
        g.fillStyle = ['#aaa','#888','#bbb'][i % 3];
        g.beginPath();
        g.ellipse(cx + u * Math.cos(a), cz + u * Math.sin(a), .44 * r / sy, .39 * r, Math.atan2(dz, dx), 0, 2 * Math.PI);
        g.fill();
      }
    }
    g.fillStyle = '#fff';
    for (const { poly, h, bounds: [x0,z0,x1,z1] } of blocks) {
      const u = h * dx, v = h * dz;
      if (x0 + Math.min(0,u) > x + span / 2 || x1 + Math.max(0,u) < x - span / 2 ||
          z0 + Math.min(0,v) > z + span / 2 || z1 + Math.max(0,v) < z - span / 2) continue;
      // Fill each edge separately, so opposite winding cannot erase overlapping shadows.
      let prev = poly[poly.length - 1];
      for (const p of poly) {
        g.beginPath();
        g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]);
        g.lineTo(p[0] + u, p[1] + v); g.lineTo(prev[0] + u, prev[1] + v);
        g.fill(); prev = p;
      }
    }
    texture.needsUpdate = true;
  }
  return { update };
}
