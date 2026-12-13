// Ground-only solar occlusion. Rasterise nearby OSM silhouettes and tree crowns into
// one shared field, without rendering the whole city through a second camera.
import { polyBBox } from './physics.js';
import { makeCanvas } from './textures.js';

export function createStreetShade(THREE, { ground, trees }, buildings, low, roads = []) {
  const size = low ? 1024 : 2048, span = 512, pixels = size / span;
  const canvas = makeCanvas(size, size), g = canvas.getContext('2d', { alpha: false });
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.anisotropy = 2;
  const area = new THREE.Vector4(0, 0, 1 / span, 0);
  ground.shade = { uStreetShade: { value: texture }, uShadeArea: { value: area } };
  const blocks = buildings.filter(b => b.height > 2 && !(b.minHeight > 1) && b.type !== 'roof')
    .map(b => ({ poly: b.poly, h: b.height, bounds: b._bb || polyBBox(b.poly) }));
  // R = sunlight blocked by trees/buildings, G = tyre wear, B = edge grime.
  // Draw into the same linear texture and use one texture lookup on the GPU.
  const routes = roads.filter(r => !r.bridge && !r.tunnel && r.width >= 4.8 &&
      ['primary','secondary','tertiary','trunk','residential','unclassified','busway'].includes(r.hw))
    .map(r => ({ r, box: polyBBox(r.pts) }));

  function roadWear(x,z) {
    const reach = span/2 + 24;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (const {r,box:[x0,z0,x1,z1]} of routes) {
      if (x0>x+reach || x1<x-reach || z0>z+reach || z1<z-reach) continue;
      const directions = r.oneway ? 1 : 2;
      const lanes = Math.min(10, +r.lanes || Math.max(directions, Math.min(r.oneway ? 4 : 6,
        Math.round(r.width/3.4/directions)*directions)));
      const width = r.width/lanes;
      if (width < 2.25) continue;
      function track(a,b,nx,nz,offset) {
        g.moveTo(a[0]+nx*offset,a[1]+nz*offset);
        g.lineTo(b[0]+nx*offset,b[1]+nz*offset);
      }
      // Keep the two contact strips the same distance apart on wide bus lanes.
      for (const edges of [false,true]) {
        g.beginPath();
        for(let i=1;i<r.pts.length;i++){
          const a=r.pts[i-1], b=r.pts[i], u=b[0]-a[0], v=b[1]-a[1], len=Math.hypot(u,v);
          if (len<.02) continue;
          if (edges) {
            for (const sign of [-1,1]) track(a,b,-v/len,u/len,sign*r.width*.5);
          } else {
            for(let k=0;k<lanes;k++){
              const centre=(k+.5)*width-r.width*.5;
              const gap=Math.min(r.hw==='busway' ? .98 : .78,width*.31);
              track(a,b,-v/len,u/len,centre-gap);
              track(a,b,-v/len,u/len,centre+gap);
            }
          }
        }
        g.lineWidth = edges ? 1.24 : .84;
        g.strokeStyle = edges ? '#00004f' : '#004600';
        g.stroke();
        g.lineWidth = edges ? .5 : .39;
        g.strokeStyle = edges ? '#000096' : '#007600';
        g.stroke();
      }
    }
    g.restore();
  }

  let lastX = Infinity, lastZ = Infinity, lastCount = -1;

  // Share the displacement per metre of height with animated ground shadows.
  const sun = { dx: 0, dz: 0, strength: 0 };
  function update(eye, { direction, altitude }, cloud = 0) {
    area.w = Math.max(0, Math.min(1, (altitude - 1) / 12)) * (1 - .82 * cloud);

    const x = Math.round(eye.x / 128) * 128, z = Math.round(eye.z / 128) * 128;
    const sy = Math.max(.32, direction[1]);
    const dx = area.w ? -direction[0]/sy : 0, dz = area.w ? -direction[2]/sy : 0;
    sun.dx = dx; sun.dz = dz; sun.strength = area.w;
    if (x === area.x && z === area.y && Math.abs(dx - lastX) < .008 && Math.abs(dz - lastZ) < .008 && lastCount === trees.length) return;
    area.x = x; area.y = z;
    lastX = dx; lastZ = dz; lastCount = trees.length;
    g.setTransform(pixels, 0, 0, pixels, size / 2 - x * pixels, size / 2 - z * pixels);
    g.fillStyle = '#000';
    g.fillRect(x - span / 2, z - span / 2, span, span);
    g.lineWidth = .29;
    g.strokeStyle = '#990000';
    for (const t of trees) {
      if (Math.abs(t.x - x) > span / 2 + 45 || Math.abs(t.z - z) > span / 2 + 45 || t.y < -2) continue;
      const cx = t.x + dx * t.h * .72, cz = t.z + dz * t.h * .72;
      g.beginPath(); g.moveTo(t.x, t.z); g.lineTo(cx, cz); g.stroke();
      const r = t.kind === 'ginkgo' || t.kind === 'pine' ? 1.15 : t.h * (t.kind === 'poplar' ? .15 : .24);
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4 + t.x, u = Math.sqrt(i / 13) * r;
        g.fillStyle = ['#aa0000','#800000','#bb0000'][i % 3];
        g.beginPath();
        g.ellipse(cx + u * Math.cos(a), cz + u * Math.sin(a), .44 * r / sy, .39 * r, Math.atan2(dz, dx), 0, 2 * Math.PI);
        g.fill();
      }
    }
    g.fillStyle = '#ff0000';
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
    roadWear(x,z);
    texture.needsUpdate = true;
  }
  return { update, sun };
}
