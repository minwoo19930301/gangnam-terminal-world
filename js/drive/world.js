// Adapted from GTA-Times-Square by Patrick Sun (MIT): the `sys` object that src/vehicles/physics.js
// steps against. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The source collides three circles with its own box/cylinder world. This repo already has one collision
// world for walking (js/physics.js: wall segments with a height range, walkable surfaces, ground holes),
// so the car uses the same walls through phys.resolve. A circle that phys.resolve moves has hit a wall;
// the push gives the normal. Walls lower than CLIMB above the car's floor (kerbs, low edges) are driven over.
import { stepVehicle, H_STEP } from './physics.js';

export const CLIMB = 0.3;      // a wall lower than this above the car's floor does not stop it
export const BODY_H = 1.4;     // the part of the car that can touch a wall, above its floor
const DROP = 0.5;              // a floor this much lower than the car is an edge, not a road

export function createDriveWorld(phys, { bounds = null, grip = 1, onHit = null } = {}) {
  const pos = { x: 0, z: 0 }, out = { hit: false, nx: 0, nz: 0, tag: null };
  const collision = {
    resolveCircle(q, r, y) {
      pos.x = q.x; pos.z = q.z;
      phys.resolve(pos, r, y, y + BODY_H, CLIMB);
      const dx = pos.x - q.x, dz = pos.z - q.z, d = Math.hypot(dx, dz);
      out.hit = d > 1e-6; out.tag = out.hit ? 'wall' : null;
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
  const sys = { collision, bounds, grip, onHit, floorAt, accept };

  // One fixed step plus the ground: if a bumper or one of the three circles would leave the drivable floor (a ground
  // hole, a stair well, a deck edge), the step is undone and the car stops there as if at a wall.
  sys.step = (v, h = H_STEP) => {
    const p = v.ph, x0 = v.pos.x, z0 = v.pos.z, h0 = v.heading;
    stepVehicle(v, h, sys);
    const sh = Math.sin(v.heading), ch = Math.cos(v.heading);
    // the bumpers, not only the circle centres, must stay over the floor
    const nose = v.spec.L / 2 - 0.1;
    let ok = true;
    for (const off of [nose, p.offs[0], 0, p.offs[2], -nose]) if (!floorAt(v.pos.x + sh * off, v.pos.z + ch * off, v.pos.y)) { ok = false; break; }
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
