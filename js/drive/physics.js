// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/vehicles/physics.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Arcade driving physics: a bicycle model with separate front and rear tyre grip, load transfer,
// speed-sensitive steering, a handbrake that breaks rear grip, and three circles along the car pushed
// out of the static world (plus eight small ones at the corners and sides, see sideCircles).
// Fixed sub-steps (H_STEP), no randomness: the same inputs give the same motion.
//
// Changes for this repo:
//   - no three.js import: the car's velocity is a plain {x, y, z} object, so Node tests can step it
//   - the world is reached through `sys` (see createDriveWorld in ./world.js) instead of the source's
//     game singleton: sys.collision.resolveCircle, sys.bounds, sys.grip, sys.onHit
//   - car against car (collidePair), parked-car shoves, damage, sparks and events are left out; the city cars
//     near the player are boxes in sys.collision instead (tag 'car', with the car as `ref`), met with more bounce
//
// Coordinates: x east, z south, y up (local storey height, js/physics.js). The car faces (sin h, cos h),
// the same yaw the city's traffic uses (atan2(dx, dz)).

export const H_STEP = 1 / 120;
const G_ACC = 9.81;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const tyre = (alpha, peak) => peak * Math.sin(1.4 * Math.atan(14 * alpha));
const _q = { x: 0, z: 0 };

export function initPhysics(v) {
  const s = v.spec, sc = s.style === 'supercar';
  v.vel ??= { x: 0, y: 0, z: 0 };
  v.controls ??= { throttle: 0, brake: 0, steer: 0, handbrake: false, analog: true };
  v.heading ??= 0; v.speed ??= 0;
  v.ph = {
    gripK: sc ? 1.5 : 1.12, brakeK: sc ? 1.2 : 1,
    m: s.mass, a: s.wb * (sc ? 0.53 : 0.47), b: s.wb * (sc ? 0.47 : 0.53), izz: s.izz ?? s.mass * (s.L * s.L + s.W * s.W) / 12 * 1.05, hcg: 0.52 + (s.H - 1.45) * 0.5,
    a0: sc ? 9.4 : s.style === 'suv' ? 4.3 : s.style === 'hatch' ? 4.5 : 4.6,
    pw: s.pw ?? (sc ? 330 : s.style === 'suv' ? 100 : s.style === 'hatch' ? 92 : 100),
    cdA: s.cdA ?? (sc ? 0.00045 : s.style === 'suv' ? 0.00068 : 0.0006),
    vtop: s.vtop ?? (sc ? 88 : s.style === 'suv' ? 45.5 : s.style === 'hatch' ? 47 : 49.5), vrev: 11,
    rad: s.W / 2 + 0.03, offs: [s.L / 2 - s.W / 2 - 0.03, 0, -(s.L / 2 - s.W / 2 - 0.03)], side: sideCircles(s),
    vx: 0, vy: 0, r: 0, steer: 0, ax: 0, ay: 0, spin: 0, slipR: 0, slipF: 0, hitCool: 0, lastImpact: 0, wheelspin: 0,
  };
}

// The three circles on the centre line leave the body's corners and the middle of its sides uncovered
// (a corner sticks out about 0.37 m, a building corner could poke 0.3 m into a door). Eight small circles
// fill them: [along, across, radius], each centre inside a big circle so it cannot step through a thin wall
// on its own. Not in the source (which collided the three circles with its boxes and kerbs).
function sideCircles(s) {
  const r = 0.35, hl = s.L / 2, hw = s.W / 2, out = [];
  for (const a of [hl - r, hl * 0.3, -hl * 0.3, -(hl - r)]) for (const c of [hw - r, -(hw - r)]) out.push([a, c, r]);
  return out;
}

// One fixed step of the driving model.
export function stepVehicle(v, h, sys) {
  const p = v.ph, c = v.controls;
  let thr = clamp(+c.throttle || 0, -1, 1), brk = clamp(+c.brake || 0, 0, 1);
  const steerIn = clamp(+c.steer || 0, -1, 1), hb = !!c.handbrake;
  const sp = Math.abs(p.vx);
  // throttle against the direction of travel is braking first
  if (thr * p.vx < 0 && sp > 0.6) { brk = Math.max(brk, Math.abs(thr)); thr = 0; }

  // speed-sensitive steering with a finite rack rate
  const dmax = hb ? 0.58 / (1 + (sp * sp) / 300) : 0.6 / (1 + (sp * sp) / 150) * (1 + 0.35 * Math.exp(-((sp / 24) ** 2)));
  const target = steerIn * dmax, rate = (Math.abs(target) < Math.abs(p.steer) ? 4.2 : 2.8) * (0.45 + 0.55 / (1 + sp / 25));
  p.steer += clamp(target - p.steer, -rate * h, rate * h);
  const cd = Math.cos(p.steer), sd = Math.sin(p.steer);

  // axle loads with longitudinal transfer
  const L = p.a + p.b, dF = clamp((p.m * p.ax * p.hcg) / L, -0.35 * p.m * G_ACC, 0.35 * p.m * G_ACC);
  const fzf = (p.m * G_ACC * p.b) / L - dF, fzr = (p.m * G_ACC * p.a) / L + dF;
  // road grip: 1 dry, lower on a wet or snowy road (js/weather/state.js gripAt, set through createDriving's setGrip)
  const wg = sys.grip ?? 1;
  const muF = 1.16 * p.gripK * wg, muR = hb ? 0.4 * p.gripK * wg : 1.24 * p.gripK * wg;

  // longitudinal forces: power limited, with a soft limiter over the last 8% below vtop
  let fDrive = 0;
  if (thr > 0 && p.vx < p.vtop) { const vf = Math.max(0, p.vx); fDrive = thr * p.m * Math.min(p.a0, p.pw / Math.max(1, vf)) * Math.min(1, (p.vtop - vf) / (0.08 * p.vtop)); }
  else if (thr < 0 && p.vx > -p.vrev) fDrive = thr * p.m * 3.6 * (1 - (Math.max(0, -p.vx) / p.vrev) ** 2);
  const grip = muR * fzr * 0.97;
  p.wheelspin = Math.max(0, Math.abs(fDrive) - grip) / (p.m * 4);
  const share = c.analog ? Math.abs(thr) : 1;
  fDrive = clamp(fDrive, -grip * share, grip * share);
  // traction control while sliding (no handbrake)
  if (!hb && sp > 2) { const b0 = Math.abs(Math.atan2(p.vy, Math.max(Math.abs(p.vx), 2))); fDrive *= 1 - 0.65 * clamp((b0 - 0.12) / 0.3, 0, 1); }
  const dirx = p.vx > 0.05 ? 1 : p.vx < -0.05 ? -1 : 0;
  let fBrakeF = Math.min(brk * p.m * 13.5 * p.brakeK * 0.64, muF * fzf * 1.22), fBrakeR = Math.min(brk * p.m * 13.5 * p.brakeK * 0.36, muR * fzr * 1.22);
  if (hb) { fBrakeR = Math.max(fBrakeR, 0.95 * p.gripK * wg * fzr); fBrakeF = Math.max(fBrakeF, 0.3 * muF * fzf); }
  const fRes = p.m * (0.22 + (thr === 0 ? 1.1 : 0) + p.cdA * p.vx * p.vx);   // rolling, engine braking off the throttle, aero
  let fx = fDrive - dirx * (fBrakeF + fBrakeR + fRes);

  // slip angles (valid forward and in reverse) and lateral tyre forces
  const vmin = 2.5;
  const vfl = p.vy + p.a * p.r, vlongF = p.vx * cd + vfl * sd, vlatF = -p.vx * sd + vfl * cd;
  const af = Math.atan2(vlatF, Math.max(Math.abs(vlongF), vmin));
  const ar = Math.atan2(p.vy - p.b * p.r, Math.max(sp, vmin));
  const assist = hb ? 0 : clamp((sp - 10) / 20, 0, 1);   // stability aid: 0 below 36 km/h, all of it from 108 km/h
  const usedR = hb ? 0.6 : clamp(Math.abs(fDrive - dirx * fBrakeR * 0.3) / Math.max(1, muR * fzr), 0, 0.92) * (1 - 0.55 * assist);
  const usedF = clamp(fBrakeF / Math.max(1, muF * fzf * 1.22), 0, 1);
  const fyf = -tyre(af, muF * fzf) * Math.sqrt(1 - 0.55 * usedF * usedF), fyr = -tyre(ar, muR * fzr) * Math.sqrt(1 - usedR * usedR * 0.8);
  const lowK = clamp(sp / 4, 0.25, 1);
  p.slipF = Math.abs(af) * lowK; p.slipR = Math.abs(ar) * lowK;

  const axB = (fx - fyf * sd) / p.m, ayB = (fyf * cd + fyr) / p.m;
  let rdot = (p.a * fyf * cd - p.b * fyr) / p.izz;
  // stability: yaw damping, stronger when the driver is not asking for a slide
  rdot -= p.r * (hb ? 0.3 : 1.2);
  // a slide nobody is asking for is eased back toward the way the car is going (body slip beyond 5 degrees)
  if (!hb && sp > 3) { const beta = Math.atan2(p.vy, Math.max(Math.abs(p.vx), 3)), ex = Math.sign(beta) * Math.max(0, Math.abs(beta) - 0.09); rdot += 5 * ex * clamp(sp / 10, 0, 1) * Math.sign(p.vx || 1); }
  p.vx += (axB + p.vy * p.r) * h;
  p.vy += (ayB - p.vx * p.r) * h;
  p.r += rdot * h;
  if (!hb) p.vy -= p.vy * Math.min(1, 0.9 * h);
  p.r = clamp(p.r, -2.6, 2.6);
  // braking must stop the car, never reverse it
  if (dirx !== 0 && fDrive === 0 && p.vx * dirx < 0) p.vx = 0;
  if (sp < 0.25 && thr === 0) { p.vx *= 1 - Math.min(1, 6 * h); p.vy *= 1 - Math.min(1, 10 * h); p.r *= 1 - Math.min(1, 10 * h); if (Math.abs(p.vx) < 0.03) p.vx = 0; }
  p.ax += (axB - p.ax) * Math.min(1, 12 * h); p.ay += (ayB - p.ay) * Math.min(1, 12 * h);

  // integrate pose
  v.heading += p.r * h;
  const sh = Math.sin(v.heading), ch = Math.cos(v.heading);
  let wx = sh * p.vx + ch * p.vy, wz = ch * p.vx - sh * p.vy;
  v.pos.x += wx * h; v.pos.z += wz * h;
  p.spin += (p.vx * h) / v.spec.wr;

  // ---- collisions with the static world ----------------------------------------------------------
  const col = sys.collision;
  let impact = 0, hnx = 0, hnz = 0, hx = 0, hz = 0, hitTag = null, hitRef = null;
  const nCirc = 3 + p.side.length;
  for (let pass = 0; pass < 2; pass++) for (let k = 0; k < nCirc; k++) {
    let off, lat, rad;
    if (k < 3) { off = p.offs[k]; lat = 0; rad = p.rad; } else { const c = p.side[k - 3]; off = c[0]; lat = c[1]; rad = c[2]; }
    // the circle's centre relative to the car (along the car, then across it)
    const rx = sh * off + ch * lat, rz = ch * off - sh * lat, cx = v.pos.x + rx, cz = v.pos.z + rz;
    _q.x = cx; _q.z = cz;
    const res = col.resolveCircle(_q, rad, v.pos.y);
    let nx = res.nx, nz = res.nz, hit = res.hit, tag = res.tag, ref = res.ref ?? null;
    const B = sys.bounds;
    if (B) { // the edge of the loaded district
      if (_q.x > B.maxX - rad) { _q.x = B.maxX - rad; nx = -1; nz = 0; hit = true; tag = 'barrier'; }
      if (_q.x < B.minX + rad) { _q.x = B.minX + rad; nx = 1; nz = 0; hit = true; tag = 'barrier'; }
      if (_q.z > B.maxZ - rad) { _q.z = B.maxZ - rad; nx = 0; nz = -1; hit = true; tag = 'barrier'; }
      if (_q.z < B.minZ + rad) { _q.z = B.minZ + rad; nx = 0; nz = 1; hit = true; tag = 'barrier'; }
    }
    if (!hit) continue;
    const dx = _q.x - cx, dz = _q.z - cz;
    v.pos.x += dx; v.pos.z += dz;
    // velocity of the contact point, and an impulse with the yaw lever arm
    const vcx = wx + p.r * rz, vcz = wz - p.r * rx;
    const vn = vcx * nx + vcz * nz;
    if (vn < 0) {
      // another car gives more than a wall: the driven car is pushed back off it (a thump, not a stop dead)
      const rn = rz * nx - rx * nz, e = tag === 'car' ? 0.25 : 0.12;
      const J = (-(1 + e) * vn) / (1 / p.m + (rn * rn) / p.izz);
      wx += (J / p.m) * nx; wz += (J / p.m) * nz; p.r += (J * rn) / p.izz;
      // scrape along the wall: lose a little speed along it, in proportion to how hard we hit
      const tx = -nz, tz = nx, vt = wx * tx + wz * tz, dv = Math.min(Math.abs(vt), (0.12 * J) / p.m) * Math.sign(vt);
      wx -= tx * dv; wz -= tz * dv;
      if (-vn > impact) { impact = -vn; hitTag = tag; hitRef = ref; hnx = nx; hnz = nz; hx = _q.x - nx * rad; hz = _q.z - nz * rad; }
    }
  }
  if (impact > 0) {
    p.vx = sh * wx + ch * wz; p.vy = ch * wx - sh * wz;
    reportHit(v, sys, impact, hnx, hnz, hx, hz, hitTag, hitRef);
  }
  p.hitCool -= h;
  v.speed = p.vx; v.vel.x = sh * p.vx + ch * p.vy; v.vel.y = 0; v.vel.z = ch * p.vx - sh * p.vy;
}

function reportHit(v, sys, impact, nx, nz, x, z, tag, ref) {
  const p = v.ph;
  if (impact < (tag === 'car' ? 0.5 : 1.2) || p.hitCool > 0) return;
  p.hitCool = 0.22; p.lastImpact = impact;
  if (sys.onHit) { try { sys.onHit({ vehicle: v, speed: impact, nx, nz, x, z, tag, ref }); } catch (e) { console.error('[drive] onHit threw', e); } }
}
