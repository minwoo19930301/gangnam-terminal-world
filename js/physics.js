// Spatial-hash collision world: vertical walls (2D segments w/ y-range) + walkable surfaces (polys, ramps).
// Ground at y=0 everywhere except inside groundHoles. Pure JS, no THREE dependency (unit-testable).

export function pointInPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
export function polyBBox(poly) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return [x0, z0, x1, z1];
}
// A rotated shop can be well outside the viewing radius while one corner
// of its axis-aligned bounding box lies under the pedestrian.
export function distanceToPolygonSq(x, z, polygon) {
  if (pointInPoly(x,z,polygon)) return 0;
  let closest=Infinity;
  for (let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const [ax,az]=polygon[j], [bx,bz]=polygon[i], dx=bx-ax, dz=bz-az;
    const lengthSq=dx*dx+dz*dz;
    const t=lengthSq===0?0:Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/lengthSq));
    const ex=x-ax-t*dx, ez=z-az-t*dz;
    closest=Math.min(closest,ex*ex+ez*ez);
  }
  return closest;
}
export function polyArea(poly) {
  let a = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += (poly[j][0] + poly[i][0]) * (poly[j][1] - poly[i][1]);
  return Math.abs(a / 2);
}

class Grid {
  constructor(cell) { this.cell = cell; this.m = new Map(); }
  key(i, j) { return i * 100003 + j; }
  insert(item, x0, z0, x1, z1) {
    const c = this.cell;
    const i0 = Math.floor(x0 / c), i1 = Math.floor(x1 / c), j0 = Math.floor(z0 / c), j1 = Math.floor(z1 / c);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > 40000) {
      (this.big ||= []).push(item);
      this.record?.push(this.big, item);
      return;
    }
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = this.key(i, j); let a = this.m.get(k); if (!a) this.m.set(k, a = []); a.push(item);
      this.record?.push(a, item);
    }
  }
  at(x, z) { const a = this.m.get(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell))); return this.big ? (a ? a.concat(this.big) : this.big) : (a || EMPTY); }
  near(x, z, r, out) {
    const c = this.cell; out.clear();
    for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++) for (let j = Math.floor((z - r) / c); j <= Math.floor((z + r) / c); j++) {
      const a = this.m.get(this.key(i, j)); if (a) for (const it of a) out.add(it);
    }
    if (this.big) for (const it of this.big) out.add(it);
    return out;
  }
}
const EMPTY = [];

export function createPhysics() {
  const walls = new Grid(8), surfs = new Grid(8), holes = new Grid(16), zones = new Grid(16), ceilings = new Grid(8);
  const slabsSeen = new Set();
  // does any edge of the outline pass through the inside of the rectangle? (Liang-Barsky, touching the border is not through)
  function outlineCrossesRect(poly, x0, z0, x1, z1) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const ax = poly[j][0], az = poly[j][1], dx = poly[i][0] - ax, dz = poly[i][1] - az;
      let t0 = 0, t1 = 1, out = false;
      for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) {
        if (Math.abs(p) < 1e-12) { if (q <= 1e-9) { out = true; break; } continue; }
        const r = q / p;
        if (p < 0) { if (r > t0) t0 = r; } else if (r < t1) t1 = r;
        if (t0 >= t1 - 1e-9) { out = true; break; }
      }
      if (!out) return true;
    }
    return false;
  }
  const stats = { walls: 0, surfaces: 0, holes: 0, zones: 0 };
  let hasPitchedCeilings = false;
  let heightOffset = null;
  const P = {
    stats,
    // Record just the affected cells during construction. A parked vehicle
    // leaves and rejoins the grids without adding work to collision queries.
    collisionGroup(build) {
      const cells = [], previous = walls.record;
      walls.record = surfs.record = ceilings.record = cells;
      try { build(); }
      finally { walls.record = surfs.record = ceilings.record = previous; }
      let enabled = true;
      return active => {
        if (enabled === active) return;
        enabled = active;
        for (let i = 0; i < cells.length; i += 2) {
          const cell = cells[i], item = cells[i + 1];
          if (active) cell.push(item);
          else cell.splice(cell.indexOf(item), 1);
        }
      };
    },
    withHeightOffset(offset, build) {
      const previous = heightOffset;
      heightOffset = offset;
      try { return build(); } finally { heightOffset = previous; }
    },
    addWall(ax, az, bx, bz, y0, y1, r = 0.12, tag, rise = 0) {
      const w = { ax, az, bx, bz, y0, y1, r, tag, heightOffset };
      if (rise !== 0) {
        const dx = bx - ax, dz = bz - az, lengthSq = dx * dx + dz * dz;
        const terrain = heightOffset;
        if (lengthSq > 0) w.heightOffset = (x, z) => {
          const along = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / lengthSq));
          return (terrain?.(x, z) ?? 0) + along * rise;
        };
      }
      walls.insert(w, Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r); stats.walls++;
      return w;
    },
    addPolyWalls(poly, y0, y1, r = 0.12, tag) { for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; P.addWall(a[0], a[1], b[0], b[1], y0, y1, r, tag); } },
    // walkable horizontal polygon at height y (top surface). holes: array of polys.
    addSurface(poly, y, opts = {}) {
      const bb = polyBBox(poly);
      const s = { kind: 'poly', heightOffset, poly, holes: opts.holes || null, y, bb, slow: opts.slow || 0, tag: opts.tag, move: opts.move || null };
      surfs.insert(s, bb[0], bb[1], bb[2], bb[3]); stats.surfaces++; return s;
    },
    // inclined strip from A(ya) to B(yb), half-width hw. move: [vx,vz] conveyor (escalator)
    addRamp(ax, az, bx, bz, hw, ya, yb, opts = {}) {
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1;
      const s = { kind: 'ramp', heightOffset, ax, az, ux: dx / L, uz: dz / L, L, hw, ya, yb, move: opts.move || null, tag: opts.tag };
      surfs.insert(s, Math.min(ax, bx) - hw, Math.min(az, bz) - hw, Math.max(ax, bx) + hw, Math.max(az, bz) + hw); stats.surfaces++; return s;
    },
    addCeiling(poly, y, opts = {}) {
      const bb = polyBBox(poly);
      const c = {poly, holes:opts.holes || null, y, bb, heightOffset};
      if (opts.heights) {
        // Three local elevations define a plane relative to the first plan vertex.
        const [a,b,d]=poly, [start,middle,end]=opts.heights;
        const dx=b[0]-a[0], dz=b[1]-a[1], ex=d[0]-a[0], ez=d[1]-a[1];
        const area=dx*ez-dz*ex;
        if (Math.abs(area)<1e-8) return;
        c.y=start;
        c.slope=[((middle-start)*ez-dz*(end-start))/area,(dx*(end-start)-(middle-start)*ex)/area];
        hasPitchedCeilings = true;
      }
      ceilings.insert(c, ...bb);
      return c;
    },
    addGroundHole(poly, inner) { const bb = polyBBox(poly); const h = { poly, bb, inner: inner && inner.length ? inner : null }; holes.insert(h, ...bb); stats.holes++; return h; },
    addZone(z) { const bb = z.bb || polyBBox(z.poly); z.bb = bb; z.heightOffset = heightOffset; z.area ??= polyArea(z.poly); zones.insert(z, ...bb); stats.zones++; return z; },
    groundHole(x, z) {
      for (const h of holes.at(x, z)) if (x >= h.bb[0] && x <= h.bb[2] && z >= h.bb[1] && z <= h.bb[3] && pointInPoly(x, z, h.poly)) {
        if (h.inner && h.inner.some(q => pointInPoly(x, z, q))) continue;
        return true;
      }
      return false;
    },
    // Is any registered surface's bounding box inside or touching this box? A cheap "nothing stands here" test
    // for builders that would otherwise probe the same stretch many times with support().
    surfaceNear(x0, z0, x1, z1, accept) {
      const c = surfs.cell;
      const touches = s => {
        if (accept && !accept(s)) return false;
        if (s.kind === 'poly') return !(s.bb[2] < x0 || s.bb[0] > x1 || s.bb[3] < z0 || s.bb[1] > z1);
        const bx = s.ax + s.ux * s.L, bz = s.az + s.uz * s.L;
        return !(Math.max(s.ax, bx) + s.hw < x0 || Math.min(s.ax, bx) - s.hw > x1 || Math.max(s.az, bz) + s.hw < z0 || Math.min(s.az, bz) - s.hw > z1);
      };
      if (surfs.big && surfs.big.some(touches)) return true;
      for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let j = Math.floor(z0 / c); j <= Math.floor(z1 / c); j++) {
        const a = surfs.m.get(surfs.key(i, j)); if (a && a.some(touches)) return true;
      }
      return false;
    },
    // returns {y, s} : highest walkable surface at (x,z) with y <= maxY
    support(x, z, maxY, accept) {
      let best = -Infinity, bs = null;
      if (0 <= maxY && !P.groundHole(x, z)) { best = 0; bs = GROUND; }
      for (const s of surfs.at(x, z)) {
        if (accept && !accept(s)) continue;
        let y;
        if (s.kind === 'poly') {
          y = s.y + (s.heightOffset ? s.heightOffset(x,z) : 0);
          if (y > maxY || y <= best) continue;
          if (x < s.bb[0] || x > s.bb[2] || z < s.bb[1] || z > s.bb[3]) continue;
          if (!pointInPoly(x, z, s.poly)) continue;
          if (s.holes && s.holes.some(h => pointInPoly(x, z, h))) continue;
        } else {
          const px = x - s.ax, pz = z - s.az, t = px * s.ux + pz * s.uz;
          if (t < -0.05 || t > s.L + 0.05) continue;
          if (Math.abs(-px * s.uz + pz * s.ux) > s.hw) continue;
          y = s.ya + (s.yb - s.ya) * Math.min(1, Math.max(0, t / s.L)) + (s.heightOffset ? s.heightOffset(x,z) : 0);
          if (y > maxY || y <= best) continue;
        }
        best = y; bs = s;
      }
      return { y: best, s: bs };
    },
    ceilingAbove(x, z, fromY, toY) {
      let lo = Infinity;
      for (const c of ceilings.at(x, z)) {
        const rise = c.slope ? (x-c.poly[0][0])*c.slope[0] + (z-c.poly[0][1])*c.slope[1] : 0;
        const y = c.y + rise + (c.heightOffset ? c.heightOffset(x,z) : 0);
        if (y <= fromY || y >= toY || y >= lo) continue;
        if (x < c.bb[0] || x > c.bb[2] || z < c.bb[1] || z > c.bb[3] || !pointInPoly(x, z, c.poly)) continue;
        if (c.holes && c.holes.some(h => pointInPoly(x, z, h))) continue;
        lo = y;
      }
      return lo;
    },
    // True only when one flat slab lies between the eye and the box x0..x1, z0..z1, y0..y1 and crosses every sightline
    // to it: the box's shadow on the slab's plane, taken as a rectangle, is inside the slab's outline and clear of its
    // openings. A slab cut into several pieces, a sloped one or one that follows the terrain never hides anything
    // here, and neither does a floor with a void anywhere in the shadow: the answer errs toward "seen".
    // A box seen from above ends at a slab in its top metre: nothing of a room shows above its own ceiling. The slab
    // has to be in the box's upper half too, or the floor under a plate on a table would count as the plate's ceiling.
    slabHidesBox(ex, ey, ez, x0, z0, x1, z1, y0, y1) {
      const below = ey < y0;
      if (!below && ey <= y1) return false;
      const cx = (x0+x1)/2, cz = (z0+z1)/2;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(cx-ex), Math.abs(cz-ez)) / ceilings.cell));
      slabsSeen.clear();
      for (let i = 0; i <= steps; i++) {
        for (const c of ceilings.at(ex + (cx-ex)*i/steps, ez + (cz-ez)*i/steps)) {
          if (slabsSeen.has(c)) continue;
          slabsSeen.add(c);
          if (c.slope || c.heightOffset) continue;
          const p = c.y;
          if (below ? (p <= ey + .1 || p > y0 + .05) : (p >= ey - .1 || p < y1 - Math.min(1, (y1-y0)/2))) continue;
          const near = below ? Math.max(y0, p) : Math.min(y1, p), far = below ? Math.max(y1, near) : Math.min(y0, near);
          let rx0 = Infinity, rz0 = Infinity, rx1 = -Infinity, rz1 = -Infinity;
          for (const edge of [near, far]) {
            const t = (p-ey)/(edge-ey);
            const ax = ex + (x0-ex)*t, bx = ex + (x1-ex)*t, az = ez + (z0-ez)*t, bz = ez + (z1-ez)*t;
            rx0 = Math.min(rx0, ax, bx); rx1 = Math.max(rx1, ax, bx); rz0 = Math.min(rz0, az, bz); rz1 = Math.max(rz1, az, bz);
          }
          if (rx0 < c.bb[0] || rx1 > c.bb[2] || rz0 < c.bb[1] || rz1 > c.bb[3]) continue;
          if (!pointInPoly(rx0, rz0, c.poly) || !pointInPoly(rx1, rz0, c.poly) || !pointInPoly(rx1, rz1, c.poly) || !pointInPoly(rx0, rz1, c.poly)) continue;
          if (outlineCrossesRect(c.poly, rx0, rz0, rx1, rz1)) continue;
          if (c.holes?.some(h => { const b = polyBBox(h); return b[0] < rx1 && b[2] > rx0 && b[1] < rz1 && b[3] > rz0; })) continue;
          return true;
        }
      }
      return false;
    },
    // Intersect the sightline with the ceiling plane, including its atrium
    // openings. Skipping a boundary cell only makes the visibility test conservative.
    ceilingBlocksView(x, y, z, bx, by, bz) {
      const dx = bx - x, dy = by - y, dz = bz - z;
      if (Math.abs(dy) < .1 && !hasPitchedCeilings) return false;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / ceilings.cell));
      for (let i = 0; i <= steps; i++) {
        for (const c of ceilings.at(x + dx*i/steps, z + dz*i/steps)) {
          if (c.heightOffset) continue;
          let plane = c.y, change = dy;
          if (c.slope) {
            plane += (x-c.poly[0][0])*c.slope[0] + (z-c.poly[0][1])*c.slope[1];
            change -= dx*c.slope[0] + dz*c.slope[1];
          }
          if (Math.abs(change) < (c.slope ? .001 : .1)) continue;
          const t = (plane - y) / change;
          if (t <= .001 || t >= .999) continue;
          const px = x + t*dx, pz = z + t*dz;
          if (px >= c.bb[0] && px <= c.bb[2] && pz >= c.bb[1] && pz <= c.bb[3] &&
              pointInPoly(px, pz, c.poly) && !c.holes?.some(h => pointInPoly(px, pz, h))) return true;
        }
      }
      return false;
    },
    zoneAt(x, y, z) {
      let best = null;
      for (const zn of zones.at(x, z)) {
        const level = y - (zn.heightOffset ? zn.heightOffset(x,z) : 0);
        if (level < zn.y0 - 0.3 || level > zn.y1) continue;
        if (x < zn.bb[0] || x > zn.bb[2] || z < zn.bb[1] || z > zn.bb[3] || !pointInPoly(x, z, zn.poly)) continue;
        if (!best || (zn.priority || 0) > (best.priority || 0) || ((zn.priority || 0) === (best.priority || 0) && zn.area < best.area)) best = zn;
      }
      return best;
    },
    // push circle (x,z,r) out of walls overlapping the vertical span [feet+step, head]
    resolve(pos, r, feet, head, step) {
      const near = P._near || (P._near = new Set());
      walls.near(pos.x, pos.z, r + 1, near);
      for (let it = 0; it < 3; it++) {
        let moved = false;
        for (const w of near) {
          const offset = w.heightOffset ? w.heightOffset(pos.x,pos.z) : 0;
          if (feet + step >= w.y1+offset || head <= w.y0+offset) continue;
          const dx = w.bx - w.ax, dz = w.bz - w.az, L2 = dx * dx + dz * dz || 1e-9;
          let t = ((pos.x - w.ax) * dx + (pos.z - w.az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const cx = w.ax + dx * t, cz = w.az + dz * t;
          let ex = pos.x - cx, ez = pos.z - cz; const d = Math.hypot(ex, ez), min = r + w.r;
          if (d < min) {
            if (d < 1e-6) { ex = -dz; ez = dx; const l = Math.hypot(ex, ez) || 1; ex /= l; ez /= l; } else { ex /= d; ez /= d; }
            pos.x = cx + ex * min; pos.z = cz + ez * min; moved = true;
          }
        }
        if (!moved) break;
      }
    },
  };
  return P;
}
const GROUND = { kind: 'ground', y: 0 };

// ---------------- player controller ----------------
export function createPlayer(phys, opts = {}) {
  const pl = {
    x: 0, y: 0, z: 0, // y = feet
    vy: 0, yaw: 0, pitch: 0, eye: 1.62, crouch: 0, r: 0.32, height: 1.75, step: 0.5,
    fly: false, grounded: false, speed: 4.2, run: 11, surface: null,
    respawn: opts.respawn || { x: 0, y: 0, z: 0, yaw: 0 },
  };
  pl.teleport = (x, y, z, yaw) => { pl.crouch = 0; pl.eye = 1.62; pl.height = 1.75; pl.x = x; pl.z = z; pl.y = y; pl.vy = 0; if (yaw !== undefined) pl.yaw = yaw; const s = phys.support(x, z, y + 1.0); if (s.s) pl.y = s.y; };
  pl.update = (dt, input) => {
    const low = !pl.fly && pl.grounded && !!input.crouch && !input.jump;
    const next = low ? Math.min(1, pl.crouch + dt * 3.2) : Math.max(0, pl.crouch - dt * 3.7);
    if (pl.fly || next >= pl.crouch || phys.ceilingAbove(pl.x,pl.z,pl.y+pl.height-.01,pl.y+1.75-.46*next) === Infinity)
      pl.crouch = pl.fly ? 0 : next;
    pl.eye = 1.62 - pl.crouch * .46;
    pl.height = 1.75 - pl.crouch * .46;
    const sp = (input.run ? pl.run : pl.speed) * (1 - pl.crouch * .60) * (pl.surface && pl.surface.slow ? (1 - pl.surface.slow) : 1);
    const fx = -Math.sin(pl.yaw), fz = -Math.cos(pl.yaw), rx = Math.cos(pl.yaw), rz = -Math.sin(pl.yaw);
    let mx = (fx * input.f + rx * input.s), mz = (fz * input.f + rz * input.s);
    const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
    if (pl.fly) {
      const fs = (input.run ? 60 : 18);
      pl.x += mx * fs * dt; pl.z += mz * fs * dt; pl.y += ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * fs * dt;
      return;
    }
    let dx = mx * sp * dt, dz = mz * sp * dt;
    if (pl.grounded && pl.surface && pl.surface.move) { dx += pl.surface.move[0] * dt; dz += pl.surface.move[1] * dt; }
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
    const pos = { x: pl.x, z: pl.z };
    for (let i = 0; i < n; i++) {
      const ox = pos.x, oz = pos.z;
      pos.x += dx / n; pos.z += dz / n;
      phys.resolve(pos, pl.r, pl.y, pl.y + pl.height, pl.step);
      // don't walk off into a step taller than step-up (handled by walls) — but block walking into a much higher floor without wall
      const sup = phys.support(pos.x, pos.z, pl.y + pl.step);
      if (sup.y === -Infinity && pl.grounded && pl.y > -200) { /* void: allow falling */ }
      if (!isFinite(pos.x)) { pos.x = ox; pos.z = oz; }
    }
    pl.x = pos.x; pl.z = pos.z;
    // vertical
    const sup = phys.support(pl.x, pl.z, pl.y + pl.step);
    if (input.jump && pl.grounded) { pl.vy = 5.2; pl.grounded = false; }
    pl.vy -= 18 * dt; if (pl.vy < -40) pl.vy = -40;
    let ny = pl.y + pl.vy * dt;
    if (pl.vy > 0) { const c = phys.ceilingAbove(pl.x, pl.z, pl.y + pl.height - 0.05, ny + pl.height + 0.01); if (c < Infinity) { ny = c - pl.height - 0.01; pl.vy = 0; } }
    if (ny <= sup.y) { ny = sup.y; pl.vy = 0; pl.grounded = true; pl.surface = sup.s; }
    else if (pl.grounded && sup.y > -Infinity && pl.y - sup.y < 0.6 && pl.vy <= 0) { ny = sup.y; pl.vy = 0; pl.surface = sup.s; } // stick to ramps/stairs going down
    else { pl.grounded = false; }
    pl.y = ny;
    if (pl.y < -150) { const r = pl.respawn; pl.teleport(r.x, r.y, r.z, r.yaw); }
  };
  return pl;
}
