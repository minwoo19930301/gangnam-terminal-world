// City traffic reacting to the player (js/traffic-react.js), stepped headless on a straight test road:
//  1) a car meets the player's car standing in its lane: brakes, stops short, honks once, goes round on the
//     left and back into its lane
//  2) it follows a slower car ahead without touching it and without overtaking
//  3) a queue: the second car stops behind the first
//  4) a hit: the car stays put for a few seconds, honks, then pulls away
//  5) the driven car (js/drive/) into a city car box: the hit is reported as 'car' with the car, and the
//     driven car is pushed back off it
// usage: node tests/traffic-react.mjs
import assert from 'node:assert/strict';
const { reactCar, relaxCar, routeAt, boxDist, STUN, DECEL } = await import('../js/traffic-react.js');
const { createPhysics } = await import('../js/physics.js');
const { createDriveWorld } = await import('../js/drive/world.js');
const { initPhysics, H_STEP } = await import('../js/drive/physics.js');
const { driveSpec } = await import('../js/drive/specs.js');

const route = (() => { const pts = [[0, 0], [400, 0]], cum = [0, 400]; return { pts, cum, L: 400 }; })();   // east along z = 0
const npc = (t, v) => ({ route, t, v, cruise: v, hl: 2.25, hw: 0.95, lat: 0, latT: 0, stun: 0, wait: 0 });
const P = { x: 0, z: 0 };
const boxOf = c => { routeAt(c.route, c.t, c.lat, P); return Object.assign(c.box ??= { ref: c }, { x: P.x, z: P.z, sh: P.dx, ch: P.dz, hl: c.hl, hw: c.hw, speed: c.v }); };
const dt = 1 / 60, lines = [];
// the player's car across... no, along the lane, facing east, standing still at x = 120
const player = { x: 120, z: 0, sh: 1, ch: 0, hl: 2.4, hw: 0.95, speed: 0, ref: 'player' };
function run(cars, boxes, seconds, each) {
  const ev = [];
  for (let i = 0, n = Math.round(seconds / dt); i < n; i++) {
    const all = boxes.concat(cars.map(boxOf));
    for (const c of cars) { if (reactCar(c, all, dt) === 'honk') ev.push({ c, t: i * dt }); c.t += c.v * dt; }
    each?.(i * dt);
  }
  return ev;
}
// overlap of a car's body with a box (negative: the gap)
const gap = (c, o) => { routeAt(c.route, c.t, c.lat, P); return boxDist(P.x + P.dx * c.hl, P.z + P.dz * c.hl, o) - 0; };

// ---- 1) standing car in the lane ------------------------------------------------------------------
{
  const c = npc(20, 12);   // 43 km/h
  let minGap = Infinity, stopAt = null, maxLat = 0, overlap = 0;
  const ev = run([c], [player], 40, t => {
    routeAt(route, c.t, c.lat, P);
    const nose = P.x + c.hl, d = player.x - player.hl - nose;
    if (Math.abs(c.lat) < 0.5) minGap = Math.min(minGap, d);
    if (c.v === 0 && stopAt === null) stopAt = { t, d };
    maxLat = Math.max(maxLat, c.lat);
    // the body never overlaps the player's car (both rectangles)
    const ax = Math.abs(P.x - player.x) - (c.hl + player.hl), az = Math.abs(P.z - player.z) - (c.hw + player.hw);
    if (ax < 0 && az < 0) overlap = Math.max(overlap, Math.min(-ax, -az));
  });
  assert.ok(stopAt, 'stopped behind the standing car');
  assert.ok(stopAt.d > 0.8 && stopAt.d < 3.5, 'stopped about 2 m short: ' + stopAt.d);
  assert.equal(overlap, 0, 'never drove into the standing car');
  assert.equal(ev.length, 1, 'one honk while waiting: ' + ev.length);
  assert.ok(ev[0].t > stopAt.t + 1, 'honked after waiting a moment');
  assert.ok(maxLat > 3, 'moved a lane over to pass: ' + maxLat);
  routeAt(route, c.t, c.lat, P);
  assert.ok(P.x > player.x + 20, 'passed the standing car: ' + P.x);
  assert.ok(Math.abs(c.lat) < 0.05, 'back in its own lane: ' + c.lat);
  assert.ok(c.v > 10, 'back up to its own pace: ' + c.v);
  lines.push(`standing car in the lane: stopped ${stopAt.d.toFixed(1)} m short from 43 km/h, one honk ${(ev[0].t - stopAt.t).toFixed(1)} s later, went round ${maxLat.toFixed(1)} m to the left and back into its lane`);
}
// ---- 2) a slower car ahead ----------------------------------------------------------------------------
{
  const c = npc(0, 14), slow = { x: 60, z: 0, sh: 1, ch: 0, hl: 2.4, hw: 0.95, speed: 6, ref: 'slow' };
  let min = Infinity;
  run([c], [slow], 30, () => { slow.x += slow.speed * dt; routeAt(route, c.t, c.lat, P); min = Math.min(min, slow.x - slow.hl - (P.x + c.hl)); });
  assert.ok(min > 0.5, 'kept off the slower car: ' + min);
  assert.ok(Math.abs(c.v - 6) < 0.6, 'follows at its speed: ' + c.v);
  assert.ok(Math.abs(c.lat) < 0.01, 'did not overtake a moving car');
  lines.push(`slower car ahead (22 km/h): followed at ${(c.v * 3.6).toFixed(0)} km/h, closest ${min.toFixed(1)} m`);
}
// ---- 3) a queue -------------------------------------------------------------------------------------
{
  const a = npc(60, 10), b = npc(30, 10);
  let min = Infinity, both = false;
  run([a, b], [player], 9, () => { min = Math.min(min, (a.t - a.hl) - (b.t + b.hl)); both ||= a.v === 0 && b.v === 0; });
  assert.ok(both, 'both stood in the queue');
  assert.ok(min > 0.5, 'the second stopped behind the first: ' + min);
  lines.push(`queue of two behind the standing car: ${min.toFixed(1)} m between them`);
}
// ---- 3b) held at a red light (cruise 0): a queue that neither honks nor pulls out --------------------------------
{
  const a = npc(60, 0), b = npc(51, 0);
  const ev = run([a, b], [], 10);
  assert.equal(ev.length, 0, 'no honk in a red-light queue');
  assert.ok(a.lat === 0 && b.lat === 0 && a.v === 0 && b.v === 0, 'they stay in their lane, standing');
  lines.push('red-light queue (cruise 0): stays put, no honk, no lane change');
}
// Actual dimensions of both Banpo models behind a stopped bus. Do not mask bumper
// intrusion by using boxDist, which clamps interior distance to zero.
{
  const { vehicleSize } = await import('../js/fleet.js');
  const [busW,,busL] = vehicleSize('cityBus');
  const bus = { x: 120, z: 0, sh: 1, ch: 0, hl: busL / 2, hw: busW / 2, speed: 0, ref: 'bus', patience: Infinity };
  for (const body of ['executive', 'grandSuv']) {
    const [W,,L] = vehicleSize(body), c = {...npc(20, 14), hl:L/2, hw:W/2};
    let separation = Infinity;
    run([c],[bus],12,()=>{ separation = Math.min(separation, bus.x - bus.hl - (c.t+c.hl)); });
    assert.equal(c.v,0,body+': stopped behind bus');
    assert.equal(c.lat,0,body+': stayed in the same lane');
    assert.ok(separation > .5,body+': minimum bumper gap '+separation);
    lines.push(`${body}: stopped behind bus at ${separation.toFixed(2)} m minimum bumper gap`);
  }
}
// ---- 4) hit -------------------------------------------------------------------------------------------
{
  const c = npc(0, 10);
  run([c], [], 1);
  c.stun = STUN; c.honked = false; c.v = Math.min(c.v, 0.5);
  const t0 = c.t; let still = 0, moved = null;
  const ev = run([c], [], 8, t => { if (c.t - t0 < 0.6) still = t; else if (moved === null) moved = t; });
  assert.equal(ev.length, 1, 'honked once after the hit');
  assert.ok(still > STUN - 0.3, 'stayed put for a few seconds: ' + still);
  assert.ok(c.v > 8, 'pulled away again: ' + c.v);
  lines.push(`hit: stood ${still.toFixed(1)} s, honked once, then pulled away`);
  relaxCar(c, dt);
}
// ---- 5) the driven car into a city car box --------------------------------------------------------------
{
  const sys = createDriveWorld(createPhysics()), spec = driveSpec('car');
  const v = { spec, pos: { x: 0, y: 0, z: 0 }, heading: Math.PI / 2 }; initPhysics(v);
  const target = { tag: 'city car' }, box = { x: 30, z: 0, sh: 1, ch: 0, hl: 2.25, hw: 0.95, ref: target };
  sys.setDynamic([box]);
  const hits = []; sys.onHit = e => hits.push(e);
  Object.assign(v.controls, { throttle: 1, brake: 0, steer: 0, handbrake: false });
  let after = null, front = -Infinity;
  for (let i = 0; i < 4 / H_STEP; i++) {
    sys.step(v);
    front = Math.max(front, v.pos.x + spec.L / 2);
    if (hits.length && after === null) { after = v.ph.vx; Object.assign(v.controls, { throttle: 0, brake: 0 }); }
  }
  assert.ok(hits.length >= 1, 'the hit was reported');
  assert.equal(hits[0].tag, 'car'); assert.equal(hits[0].ref, target);
  assert.ok(after < 0, 'pushed back off the car: ' + after);
  assert.ok(front < box.x - box.hl + 0.25, 'did not go into the car: ' + (front - (box.x - box.hl)));
  lines.push(`driven car into a city car at ${(hits[0].speed * 3.6).toFixed(0)} km/h: reported as 'car', bounced back at ${(-after * 3.6).toFixed(1)} km/h`);
}
// ---- the horn: a synthesised buffer, finite, the same every time, two variants ------------------------
{
  const { horn } = await import('../js/sound/sounds.js');
  for (const v of [0, 1]) {
    const a = horn(44100, v), b = horn(44100, v);
    assert.ok(a.length > 44100 * 0.4 && a.every(Number.isFinite), 'horn buffer ' + v);
    assert.ok(a.every((x, i) => x === b[i]), 'horn is deterministic');
    let peak = 0; for (const x of a) peak = Math.max(peak, Math.abs(x));
    assert.ok(peak > 0.3 && peak <= 0.61, 'horn level ' + peak);
  }
  lines.push('horn: two synthesised variants, finite and deterministic');
}
console.log(lines.join('\n'));
console.log('OK');
