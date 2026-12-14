// City traffic that reacts to the player (js/city-scene.js createTraffic). Only the cars within REACT_R of the
// player look ahead; everyone else keeps to its route at its own pace as before. No three.js import, so
// `node tests/traffic-react.mjs` steps it headless.
//
// A reacting car samples its own route ahead (junction routes are curves, so not along its heading) against
// boxes: the player's cars, the walker on the carriageway and the other reacting cars. It brakes to stop about
// two metres short of the first box in its way and pulls away again when the way is clear. Stopped behind a
// box that stands still (a parked car, the player's car left in a lane), it honks once and after a few
// seconds moves over a lane to pass it, then back. Hit by the player's car, it stops for a few seconds and
// honks (js/drive/world.js reports the hit with the car as `ref`).
//
// Coordinates: x east, z south. A box: { x, z, sh, ch (the sin and cos of its heading: it faces (sh, ch)),
// hl, hw (half length and width), speed, ref, patience (optional: seconds to wait before going round) }. A route: { pts: [[x, z]...], cum: arc lengths, L }.

export const REACT_R = 70;            // metres from the player within which cars react
export const DECEL = 5;               // m/s² a reacting car brakes at (a firm stop)
export const ACCEL = 2.2;             // m/s² pulling away
const GAP = 2;                        // metres left between the nose and the box in front
const LANE = 3.2;                     // default lane change in metres, positive to the left
const PASS_WAIT = 3;                  // seconds behind a standing box before going round it
export const STUN = 3.5;              // seconds a car that was hit stays put

// the point at arc length t of a route, `lat` metres to the left of it; out gets { x, z, dx, dz }
export function routeAt(r, t, lat, out) {
  const L = r.L; t = ((t % L) + L) % L;
  let lo = 1, hi = r.cum.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (r.cum[m] < t) lo = m + 1; else hi = m; }
  const a = r.pts[lo - 1], b = r.pts[lo], l = r.cum[lo] - r.cum[lo - 1] || 1, f = (t - r.cum[lo - 1]) / l;
  const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
  out.x = a[0] + (b[0] - a[0]) * f + dz * lat; out.z = a[1] + (b[1] - a[1]) * f - dx * lat; out.dx = dx; out.dz = dz;
  return out;
}
// distance from a point to a box (0 inside)
export function boxDist(x, z, o) {
  const ex = x - o.x, ez = z - o.z, a = Math.abs(ex * o.sh + ez * o.ch) - o.hl, c = Math.abs(ex * o.ch - ez * o.sh) - o.hw;
  return Math.hypot(Math.max(0, a), Math.max(0, c));
}

const P = { x: 0, z: 0, dx: 0, dz: 0 };
// metres along the route (from the car's centre) to the first box its body would touch, at lateral offset lat
function gapAhead(c, boxes, lat, look) {
  const clear = c.hw + 0.45;
  for (let s = 1; s <= look; s += 1) {
    routeAt(c.route, c.t + s, lat, P);
    for (const o of boxes) {
      if (o === c.box || o.ref === c) continue;
      if (Math.abs(P.x - o.x) > o.hl + o.hw + clear || Math.abs(P.z - o.z) > o.hl + o.hw + clear) continue;
      if (boxDist(P.x, P.z, o) < clear) return { s, o };
    }
  }
  return null;
}

// One car, one frame. c: { route, t, v (current speed), cruise, hl, hw, lat, latT, stun, wait, honked, box }.
// Sets c.v (the speed to travel this frame) and c.lat; returns 'honk' when it sounds the horn.
export function reactCar(c, boxes, dt) {
  let want = c.cruise, event = null;
  c.wait ??= 0; c.lat ??= 0; c.latT ??= 0; c.stun ??= 0;
  if (c.stun > 0) {
    c.stun -= dt; want = 0;
    if (!c.honked) { c.honked = true; event = 'honk'; }
  } else {
    const look = c.hl + GAP + 6 + c.v * c.v / (2 * DECEL), moving = c.latT !== c.lat;
    // changing lanes, it looks along the lane it is moving into and keeps to a crawl
    const hit = gapAhead(c, boxes, moving ? c.latT : c.lat, look);
    if (moving) {
      want = Math.min(want, 4);
      // and does not nose forward into what it is pulling out from until it is clear of it
      const cur = gapAhead(c, boxes, c.lat, look), room = cur ? cur.s - c.hl - GAP * 0.5 : Infinity;
      if (cur) want = Math.min(want, room <= 0 ? 0 : Math.sqrt(2 * DECEL * room));
    }
    if (hit) {
      const room = hit.s - c.hl - GAP;
      want = Math.min(want, room <= 0 ? 0 : Math.sqrt(2 * DECEL * room));
      // waiting behind something that does not move: honk, then use the next open lane
      // (a car held at a red light, cruise 0, just waits: it neither honks nor pulls out)
      if (c.cruise > 0 && c.v < 0.4 && (hit.o.speed ?? 0) < 0.5) {
        c.wait += dt;
        if (c.wait > 1.2 && !c.honked) { c.honked = true; event = 'honk'; }
        const pass = c.route.passOffset ?? LANE;
        if (c.wait > (hit.o.patience ?? PASS_WAIT) && c.latT === 0 && c.lat === 0 && !gapAhead(c, boxes, pass, c.hl + 12)) c.latT = pass;
      } else c.wait = 0;
    } else {
      c.wait = 0; c.honked = false;
      // back into the lane once it is clear again for a car length or two ahead
      if (c.latT !== 0 && Math.abs(c.lat - c.latT) < 0.1 && !gapAhead(c, boxes, 0, c.hl + 10)) c.latT = 0;
    }
  }
  const dv = want - c.v;
  c.v += dv > 0 ? Math.min(dv, ACCEL * dt) : Math.max(dv, -DECEL * 1.6 * dt);
  if (c.v < 0.01 && want === 0) c.v = 0;
  // sideways as a car steers into the next lane: about a lane in 10 m, and at a walking pace when it pulls
  // out from behind something at a standstill
  const dl = c.latT - c.lat, step = Math.max(0.9, c.v * 0.32) * dt;
  c.lat = Math.abs(dl) <= step ? c.latT : c.lat + Math.sign(dl) * step;
  if (c.stun < 0) c.stun = 0;
  return event;
}
// a car that is no longer near the player goes back to its own pace and lane
export function relaxCar(c, dt) {
  c.stun = 0; c.wait = 0; c.honked = false;
  const dv = c.cruise - c.v;
  c.v += dv > 0 ? Math.min(dv, ACCEL * dt) : Math.max(dv, -DECEL * dt);
  if (c.lat) { c.latT = 0; c.lat -= Math.sign(c.lat) * Math.min(Math.abs(c.lat), Math.max(0.5, c.v) * 0.32 * dt); }
}
