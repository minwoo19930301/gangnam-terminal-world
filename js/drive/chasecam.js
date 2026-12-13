// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/game/chasecam.js (and angleDelta from src/core/util.js). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The chase camera: where the lens wants to be behind a driven car, and how fast it may get there.
// The boom is fixed to the car and every change runs through a critically damped spring, so nothing can
// move faster than its spring allows, whatever the car does:
//   - distance and FOV follow an eased, capped curve of a smoothed speed
//   - acceleration lets the car pull away a little, braking lets the lens close in and dip
//   - the boom swings after the car's heading on a spring, leans toward the way the car is really going
//     in a slide, and the look point leads into the corner
//   - the lens follows the car's height on a slightly under-damped spring (a kerb gives a small settle)
//   - a faint shake only near top speed
//   - the mouse swings the boom round; once it is let go for a second (and the car is moving) it eases back
// Changes for this repo: the car is passed as a plain view {pos (world y), heading, speed, vel, dims}.

export function angleDelta(a, b) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// the eased, capped share of the speed effect: 0 at rest, 0.12 at 60 km/h, 0.5 at 115 km/h, 0.84 at 200
export const speedEase = (s) => { const x = Math.max(0, s) / 32, x3 = x * x * x; return x3 / (1 + x3); };

export const CHASE = {
  fov: 57, fovGain: 7,
  distGain: 1.1, hGain: -0.1,
  accelLag: 0.045, lagMax: 0.3, brakeIn: 0.5, brakeDip: 0.1,
  wDist: 2.0, wFov: 1.6, wYaw: 4.6, wYawXfer: 2.4, wH: 7.5, zH: 0.6,
  recentreHold: 1.0, wRecentre: 2.2,
};

export function makeChaseCam() {
  const st = { on: false };
  function spring(k, target, w, z, dt) {
    const n = Math.max(1, Math.ceil(dt * w / 0.25)), h = dt / n;
    for (let i = 0; i < n; i++) { st[k + 'V'] += (-w * w * (st[k] - target) - 2 * z * w * st[k + 'V']) * h; st[k] += st[k + 'V'] * h; }
    return st[k];
  }
  const geo = (v) => {
    const L = v.dims?.length ?? 4.6, H = v.dims?.height ?? 1.45;
    // Keep the near bumper and the road in view over a coach roof.
    const tall = sstep(1.95, 3.05, H);
    return { dist: 1.95 + 0.9 * L + 2.9 * tall, h: H + 0.92 + 1.7 * tall,
      look: 0.35 + 0.62 * H - .6 * tall, pivot: 0.8 * H + .32 * tall, ahead: (0.55 - .36 * tall) * L };
  };
  function targets(v, g, sS, aS) {
    const k = speedEase(sS), lag = clamp(aS * CHASE.accelLag, -CHASE.brakeIn, CHASE.lagMax), brk = clamp(-aS / 9, 0, 1);
    return { dist: g.dist + CHASE.distGain * k + lag, fov: CHASE.fov + CHASE.fovGain * k, h: CHASE.hGain * k - CHASE.brakeDip * brk, brk };
  }
  const out = { yaw: 0, dist: 0, camY: 0, fov: 57, pivotY: 1, lx: 0, ly: 0, lz: 0, sx: 0, sy: 0, sz: 0 };

  // put every spring at rest on its target (getting in, a restart)
  function reset(v, camYaw) {
    const g = geo(v), s = Math.abs(v.speed || 0), t = targets(v, g, s, 0);
    Object.assign(st, { on: true, v, sS: s, aS: 0, lastSp: v.speed || 0, lastHead: v.heading, rS: 0,
      yaw: camYaw ?? v.heading, yawV: 0, dist: t.dist, distV: 0, fov: t.fov, fovV: 0, hOff: t.h, hOffV: 0, brk: 0, brkV: 0,
      camY: v.pos.y, camYV: 0, lead: 0, leadV: 0, orbitV: 0, idle: 9, t: 0 });
  }

  // p: the mouse state {orbit, pitch, orbitIdle}; xfer: getting in or out
  function update(v, dt, p, xfer) {
    if (!st.on || st.v !== v) reset(v, v.heading);
    const g = geo(v); st.t += dt;
    const spd = v.speed || 0, s = Math.abs(spd);
    if (dt > 0) {
      st.sS += (s - st.sS) * (1 - Math.exp(-dt / 0.6));
      const a = (spd - st.lastSp) / dt * Math.sign(spd || 1); st.lastSp = spd;
      st.aS += (clamp(a, -25, 25) - st.aS) * (1 - Math.exp(-dt / 0.25));
      const r = angleDelta(st.lastHead, v.heading) / dt; st.lastHead = v.heading;
      st.rS += (clamp(r, -3, 3) - st.rS) * (1 - Math.exp(-dt / 0.15));
    }
    const t = targets(v, g, st.sS, xfer ? 0 : st.aS);

    // the boom's heading: behind the car, leaning toward the way it is really going in a slide (forward only)
    let want = v.heading;
    if (spd > 4 && v.vel) { const vy = Math.atan2(v.vel.x, v.vel.z), slip = angleDelta(v.heading, vy); if (Math.abs(slip) < 1.4) want += clamp(slip, -0.6, 0.6) * 0.55; }
    spring('yaw', st.yaw + angleDelta(st.yaw, want), xfer ? CHASE.wYawXfer : CHASE.wYaw + 3 * (1 - sstep(5, 20, s)), 1, dt);

    // the mouse: p.orbit swings the boom; let go for a second while moving, it eases back (and the pitch with it)
    if (p && !xfer) {
      if (p.orbitIdle < 0.05) st.orbitV = 0;
      const ready = p.orbitIdle > CHASE.recentreHold && (s > 2 || p.orbitIdle > 4);
      if (ready) {
        const w = CHASE.wRecentre * sstep(CHASE.recentreHold, CHASE.recentreHold + 0.6, p.orbitIdle);
        st.orbitV += (-w * w * p.orbit - 2 * w * st.orbitV) * dt; p.orbit += st.orbitV * dt;
        p.pitch += (0 - p.pitch) * (1 - Math.exp(-dt * w * 0.8));
        if (Math.abs(p.orbit) < 1e-4 && Math.abs(st.orbitV) < 1e-4) p.orbit = st.orbitV = 0;
      }
    }

    spring('dist', t.dist, CHASE.wDist, 1, dt);
    spring('fov', t.fov, CHASE.wFov, 1, dt);
    spring('hOff', t.h, 3.2, 1, dt);
    spring('brk', t.brk, 3.2, 1, dt);
    spring('camY', v.pos.y, CHASE.wH, CHASE.zH, dt);
    spring('lead', clamp(st.rS * 0.2, -0.13, 0.13) * sstep(1, 6, s), 4, 1, dt);

    const pitch = xfer || !p ? 0 : p.pitch;
    out.yaw = st.yaw + (xfer || !p ? 0 : p.orbit); out.dist = st.dist; out.fov = st.fov; out.pivotY = g.pivot;
    out.camY = st.camY + g.h + st.hOff - pitch * 2;
    const la = v.heading + st.lead;
    out.lx = v.pos.x + Math.sin(la) * g.ahead; out.lz = v.pos.z + Math.cos(la) * g.ahead;
    out.ly = st.camY + g.look - 0.12 * st.brk;
    const sh = sstep(52, 84, st.sS), tt = st.t;
    out.sx = sh * 0.006 * (Math.sin(tt * 31.7) + 0.6 * Math.sin(tt * 47.3 + 1.1));
    out.sy = sh * 0.009 * (Math.sin(tt * 37.9 + 0.4) + 0.5 * Math.sin(tt * 59.1 + 2.3));
    out.sz = sh * 0.004 * Math.sin(tt * 27.3 + 0.9);
    return out;
  }
  return { update, reset, state: st, out };
}
