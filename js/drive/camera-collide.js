// Adapted from GTA-Times-Square by Patrick Sun (MIT): the idea and the pull-in/ease-out rule of
// src/game/camcol.js and placeOutside() in src/game/player.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The source sweeps a sphere against axis-aligned boxes and cylinders. This repo has wall segments with a
// height range instead (js/physics.js), so this is a new, simpler test: walk along the boom in short steps
// and stop before the first point where a small circle at the lens height would be pushed out of a wall.
// The lens is pulled in at once when something comes between, and eased back out (2.4 per second).
export const CAM_R = 0.3;
const STEP = 0.25;

export function makeCamCollide(phys, relief) {
  const q = { x: 0, z: 0 };
  // free length along dir (unit, world frame) from `from` (world), up to len
  function sweep(from, dir, len) {
    for (let t = STEP; t <= len + 1e-6; t += STEP) {
      const x = from.x + dir.x * t, z = from.z + dir.z * t, y = from.y + dir.y * t - relief(x, z);
      q.x = x; q.z = z;
      phys.resolve(q, CAM_R, y - CAM_R, y + CAM_R, 0);
      if (Math.abs(q.x - x) + Math.abs(q.z - z) > 1e-4) return Math.max(0, t - STEP);
      const s = phys.support(x, z, y);
      if (!Number.isFinite(s.y) || y - s.y < CAM_R) return Math.max(0, t - STEP);   // below a floor
      const c = phys.ceilingAbove(x, z, y - 3, y + CAM_R);
      if (c < Infinity && c > y - CAM_R) return Math.max(0, t - STEP);              // into a ceiling
    }
    return len;
  }
  let held;
  function placeOutside(from, dir, len, minD, dt) {
    const t = sweep(from, dir, len), free = t < len ? Math.max(minD, t - 0.03) : len;
    const prev = held ?? free;
    held = free < prev ? free : Math.min(free, free + (prev - free) * Math.exp(-2.4 * dt));
    return held;
  }
  return { sweep, placeOutside, reset() { held = undefined; } };
}
