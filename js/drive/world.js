// Adapted from GTA-Times-Square by Patrick Sun (MIT): the `sys` object that src/vehicles/physics.js
// steps against. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The source collides three circles with its own box/cylinder world. This repo already has one collision
// world for walking (js/physics.js: wall segments with a height range, walkable surfaces, ground holes),
// so the car uses the same walls through phys.resolve. A circle that phys.resolve moves has hit a wall;
// the push gives the normal. Walls lower than CLIMB above the car's floor (kerbs, low edges) are driven over.
import { stepVehicle, H_STEP } from './physics.js';
import { pointInPoly } from '../physics.js';

export const CLIMB = 0.3;      // a wall lower than this above the car's floor does not stop it
export const BODY_H = 1.4;     // the part of the car that can touch a wall, above its floor
const DROP = 0.5;              // a floor this much lower than the car is an edge, not a road

// OSM footprints the car may not enter. The modelled buildings keep doors and arcades open for walking,
// and some outlines (far massing, apartments drawn from another library) have no walls in js/physics.js
// at all; so for the car every street-level building outline is solid. Left out: underground outlines,
// raised ones (minHeight), roofs and canopies, parking structures (drivable), and any outline that a
// street-level car road runs through.
const CAR_ROADS = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'service',
  'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link', 'living_street']);
export function carBlockers(osm) {
  const roads = new Map(), cell = 32, rk = (i, j) => i * 100003 + j;   // street-level car roads, a point every 4 m, in 32 m cells
  for (const r of osm.roads || []) {
    if (!CAR_ROADS.has(r.hw) || r.tunnel || r.bridge || r.layer > 0 || r.layer < 0) continue;
    for (let i = 1; i < r.pts.length; i++) {
      const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
      for (let k = 0; k <= n; k++) {
        const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, key = rk(Math.floor(x / cell), Math.floor(z / cell));
        let a = roads.get(key); if (!a) roads.set(key, a = []); a.push(x, z);
      }
    }
  }
  const out = [], roadAt = carriageways(osm);
  for (const b of osm.buildings || []) {
    if (!b.poly || b.poly.length < 3 || b.type === 'no' || b.type === 'roof' || (b.layer ?? 0) < 0 || (b.minHeight || 0) > 0.5) continue;
    if (b.tags?.amenity === 'parking' || b.tags?.parking) continue;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of b.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    let crossed = false;
    for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell) && !crossed; i++) for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell) && !crossed; j++) {
      const a = roads.get(rk(i, j)); if (!a) continue;
      for (let k = 0; k < a.length; k += 2) if (a[k] > x0 && a[k] < x1 && a[k + 1] > z0 && a[k + 1] < z1 && pointInPoly(a[k], a[k + 1], b.poly)) { crossed = true; break; }
    }
    if (crossed) continue;
    out.push(clipToKerb(b.poly, roadAt));
  }
  return out;
}

// Street-level carriageways (centre line and half width) in 20 m cells. roadAt(x, z, margin) returns the
// segment whose carriageway contains (x, z) at least `margin` in from its kerb, or null.
export function carriageways(osm) {
  const CELL = 20, cells = new Map(), ck = (i, j) => i * 100003 + j;
  for (const r of osm.roads || []) {
    if (!CAR_ROADS.has(r.hw) || r.tunnel || r.bridge || (r.layer ?? 0) !== 0) continue;
    const half = (r.width || 7) / 2;
    for (let i = 1; i < r.pts.length; i++) {
      const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], seg = { ax, az, bx, bz, half };
      for (let ci = Math.floor((Math.min(ax, bx) - half) / CELL); ci <= Math.floor((Math.max(ax, bx) + half) / CELL); ci++)
        for (let cj = Math.floor((Math.min(az, bz) - half) / CELL); cj <= Math.floor((Math.max(az, bz) + half) / CELL); cj++) {
          const k = ck(ci, cj); let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(seg);
        }
    }
  }
  return (x, z, margin = 0) => {
    let best = null, bd = Infinity;
    for (const s of cells.get(ck(Math.floor(x / CELL), Math.floor(z / CELL))) || []) {
      const dx = s.bx - s.ax, dz = s.bz - s.az, l = dx * dx + dz * dz;
      const t = l ? Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / l)) : 0;
      const d = Math.hypot(x - s.ax - t * dx, z - s.az - t * dz);
      if (d < s.half - margin && s.half - d < bd) { bd = s.half - d; best = { s, cx: s.ax + t * dx, cz: s.az + t * dz, d }; }
    }
    return best;
  };
}
// OSM outlines often reach a metre or two into the carriageway (the road widths are estimates): every corner
// of the outline that lies on the road is moved out to the kerb, so the outline still stops a car that
// leaves the road but no longer blocks the lane beside it.
function clipToKerb(poly, roadAt) {
  let out = null;
  for (let i = 0; i < poly.length; i++) {
    let [x, z] = poly[i];
    for (let it = 0; it < 3; it++) {
      const h = roadAt(x, z, 0.05); if (!h) break;
      let nx = x - h.cx, nz = z - h.cz, d = Math.hypot(nx, nz);
      if (d < 1e-6) { const dx = h.s.bx - h.s.ax, dz = h.s.bz - h.s.az, l = Math.hypot(dx, dz) || 1; nx = -dz / l; nz = dx / l; d = 1; } else { nx /= d; nz /= d; }
      x = h.cx + nx * (h.s.half + 0.1); z = h.cz + nz * (h.s.half + 0.1);
    }
    if (x !== poly[i][0] || z !== poly[i][1]) { out ??= poly.map(p => p.slice()); out[i] = [x, z]; }
  }
  return out || poly;
}

// The car's world for an outdoor page: the building outlines, and a bound a little inside the street kept
// round the district (js/areas.js CITY_MARGIN 220 m). Driving 25 m past the district edge reloads the page
// at the next district with the car carried over (js/main.js), so the bound is only met when that reload
// is refused; the OSM extent is the end of the map.
export const BOUND_MARGIN = 200;
export function driveWorldOptions(osm, box) {
  const bb = osm.bbox || [-Infinity, -Infinity, Infinity, Infinity];
  const bounds = box ? { minX: Math.max(bb[0], box[0] - BOUND_MARGIN), minZ: Math.max(bb[1], box[1] - BOUND_MARGIN), maxX: Math.min(bb[2], box[2] + BOUND_MARGIN), maxZ: Math.min(bb[3], box[3] + BOUND_MARGIN) } : null;
  return { bounds, blockers: carBlockers(osm) };
}

export function createDriveWorld(phys, { bounds = null, grip = 1, onHit = null, blockers = [] } = {}) {
  const pos = { x: 0, z: 0 }, out = { hit: false, nx: 0, nz: 0, tag: null };
  // the blocker outlines as edges in a 16 m grid
  const CELL = 16, grid = new Map(), key = (i, j) => i * 100003 + j;
  for (const poly of blockers) for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[j], [bx, bz] = poly[i], e = { ax, az, bx, bz };
    for (let gi = Math.floor((Math.min(ax, bx) - 2) / CELL); gi <= Math.floor((Math.max(ax, bx) + 2) / CELL); gi++)
      for (let gj = Math.floor((Math.min(az, bz) - 2) / CELL); gj <= Math.floor((Math.max(az, bz) + 2) / CELL); gj++) {
        const k = key(gi, gj); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(e);
      }
  }
  // push a circle off the outline edges near it (the car never starts inside one, and moves less than r a step)
  function pushOffOutlines(p, r) {
    const a = grid.get(key(Math.floor(p.x / CELL), Math.floor(p.z / CELL)));
    if (!a) return;
    for (let it = 0; it < 2; it++) for (const w of a) {
      const dx = w.bx - w.ax, dz = w.bz - w.az, L2 = dx * dx + dz * dz || 1e-9;
      let t = ((p.x - w.ax) * dx + (p.z - w.az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const cx = w.ax + dx * t, cz = w.az + dz * t, ex = p.x - cx, ez = p.z - cz, d = Math.hypot(ex, ez);
      if (d < r && d > 1e-6) { p.x = cx + ex / d * r; p.z = cz + ez / d * r; }
    }
  }
  // moving boxes on the street (the city cars near the player, js/traffic-react.js): { x, z, sh, ch, hl, hw, ref }
  let dynamic = [];
  function pushOffBoxes(p, r) {
    let ref = null;
    for (const o of dynamic) {
      const ex = p.x - o.x, ez = p.z - o.z, reach = o.hl + o.hw + r;
      if (ex > reach || ex < -reach || ez > reach || ez < -reach) continue;
      const along = ex * o.sh + ez * o.ch, across = ex * o.ch - ez * o.sh;
      if (Math.abs(along) > o.hl + r || Math.abs(across) > o.hw + r) continue;
      const qa = Math.max(-o.hl, Math.min(o.hl, along)), qc = Math.max(-o.hw, Math.min(o.hw, across)), ea = along - qa, ec = across - qc, e = Math.hypot(ea, ec);
      let a = along, c = across;
      if (e > 1e-6) { if (e >= r) continue; a = qa + ea / e * r; c = qc + ec / e * r; }
      else if (o.hl - Math.abs(along) < o.hw - Math.abs(across)) a = Math.sign(along || 1) * (o.hl + r);
      else c = Math.sign(across || 1) * (o.hw + r);
      p.x = o.x + a * o.sh + c * o.ch; p.z = o.z + a * o.ch - c * o.sh; ref = o.ref ?? o;
    }
    return ref;
  }
  const collision = {
    resolveCircle(q, r, y) {
      pos.x = q.x; pos.z = q.z;
      phys.resolve(pos, r, y, y + BODY_H, CLIMB);
      if (Math.abs(y) < 3) pushOffOutlines(pos, r);
      const wx = pos.x, wz = pos.z, ref = dynamic.length ? pushOffBoxes(pos, r) : null;
      const dx = pos.x - q.x, dz = pos.z - q.z, d = Math.hypot(dx, dz);
      out.hit = d > 1e-6; out.tag = !out.hit ? null : ref && Math.hypot(pos.x - wx, pos.z - wz) > 1e-6 ? 'car' : 'wall';
      out.ref = out.tag === 'car' ? ref : null;
      out.nx = out.hit ? dx / d : 0; out.nz = out.hit ? dz / d : 0;
      q.x = pos.x; q.z = pos.z;
      return out;
    },
  };
  const accept = s => !s.move; // never stand a car on an escalator
  // The floor under (x, z) that a car at height y can roll onto, or null.
  function floorAt(x, z, y) {
    const s = phys.support(x, z, y + CLIMB + 0.1, accept);
    return Number.isFinite(s.y) && s.y > y - DROP ? s : null;
  }
  const sys = { collision, bounds, grip, onHit, floorAt, accept, setDynamic(list) { dynamic = list || []; } };

  // One fixed step plus the ground: if a bumper or one of the three circles would leave the drivable floor (a ground
  // hole, a stair well, a deck edge), the step is undone and the car stops there as if at a wall.
  sys.step = (v, h = H_STEP) => {
    const p = v.ph, x0 = v.pos.x, z0 = v.pos.z, h0 = v.heading;
    stepVehicle(v, h, sys);
    const sh = Math.sin(v.heading), ch = Math.cos(v.heading);
    // the bumpers, not only the circle centres, must stay over the floor
    const floorOffs = p.floorOffs ??= [v.spec.L / 2 - 0.1, p.offs[0], 0, p.offs[2], -(v.spec.L / 2 - 0.1)];
    let ok = true;
    for (const off of floorOffs) if (!floorAt(v.pos.x + sh * off, v.pos.z + ch * off, v.pos.y)) { ok = false; break; }
    if (!ok) {
      v.pos.x = x0; v.pos.z = z0; v.heading = h0;
      p.vx *= -0.1; p.vy = 0; p.r = 0; v.speed = p.vx; v.vel.x = v.vel.z = 0;
      v.edge = true;
      return;
    }
    v.edge = false;
    const f = floorAt(v.pos.x, v.pos.z, v.pos.y);
    if (f) v.pos.y = f.y;
  };
  return sys;
}
