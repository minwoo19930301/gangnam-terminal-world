// Driving physics (js/drive/), stepped headless at the fixed 1/120 s step.
//  1) on a flat test floor: accelerate, brake, steer left/right, handbrake
//  2) into a box building, straight and at an angle, with the throttle held long after contact
//  3) into a real OSM building of the built city (same collision world as the game)
// usage: node tests/drive.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 10 })) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? (() => ({ addColorStop() { } })) : k === 'getImageData' ? (() => ({ data: new Uint8ClampedArray(4) })) : (typeof k === 'string' && /^[a-z]/.test(k) && !['canvas', 'font', 'fillStyle', 'strokeStyle', 'lineWidth', 'textAlign', 'textBaseline', 'globalAlpha', 'globalCompositeOperation', 'shadowColor', 'shadowBlur', 'lineCap', 'lineJoin', 'filter', 'imageSmoothingEnabled'].includes(k) ? () => { } : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
globalThis.__makeCanvas = (w, h) => ({ width: w, height: h, getContext: () => ctx, style: {} });
const { createPhysics, pointInPoly, distanceToPolygonSq } = await import('../js/physics.js');
const { initPhysics, H_STEP } = await import('../js/drive/physics.js');
const { createDriveWorld, carBlockers } = await import('../js/drive/world.js');
const { driveSpec } = await import('../js/drive/specs.js');

const kmh = v => Math.abs(v.speed) * 3.6;
function car(x, z, heading, y = 0) {
  const v = { spec: driveSpec('car'), pos: { x, y, z }, heading };
  initPhysics(v); return v;
}
function run(sys, v, seconds, controls) {
  Object.assign(v.controls, { throttle: 0, brake: 0, steer: 0, handbrake: false }, controls);
  let maxKmh = 0;
  for (let i = 0, n = Math.round(seconds / H_STEP); i < n; i++) { sys.step(v); maxKmh = Math.max(maxKmh, kmh(v)); }
  return maxKmh;
}
const lines = [];
const CORNER_MAX = +(process.env.CORNER_MAX || 0.16);   // the corners are rounded by small circles: at most this far into a footprint

// ---- 1) flat floor -----------------------------------------------------------------------------
{
  const sys = createDriveWorld(createPhysics());
  const v = car(0, 0, Math.PI / 2);   // facing east (+x)
  run(sys, v, 4, { throttle: 1 });
  assert.ok(kmh(v) > 50 && kmh(v) < 120, 'accelerate 4 s: ' + kmh(v));
  assert.ok(v.pos.x > 30 && Math.abs(v.pos.z) < 0.5, 'drives straight ahead along (sin h, cos h): ' + JSON.stringify(v.pos));
  lines.push(`accelerate 4 s: ${kmh(v).toFixed(1)} km/h, ${v.pos.x.toFixed(1)} m`);
  const x0 = v.pos.x, from = kmh(v);
  let t = 0; Object.assign(v.controls, { throttle: 0, brake: 1 });
  while (kmh(v) > 0.1 && t < 10) { sys.step(v); t += H_STEP; }
  const stop = v.pos.x - x0;
  assert.ok(kmh(v) <= 0.1 && stop > 5 && stop < 40, `brake from ${from} km/h: ${stop} m`);
  lines.push(`brake from ${from.toFixed(1)} km/h: stopped in ${stop.toFixed(1)} m, ${t.toFixed(2)} s`);
  run(sys, v, 1, { brake: 1 });
  assert.ok(Math.abs(v.speed) < 0.05, 'braking never reverses');
  run(sys, v, 2, { throttle: -1 });
  assert.ok(v.speed < -2, 'reverse after the stop: ' + v.speed);
  lines.push(`reverse 2 s: ${v.speed.toFixed(2)} m/s`);
}
for (const [steer, side] of [[1, 'left'], [-1, 'right']]) {
  const sys = createDriveWorld(createPhysics());
  const h = 0.4, v = car(0, 0, h);
  run(sys, v, 1.5, { throttle: 1 });
  const p0 = { ...v.pos };
  run(sys, v, 1.5, { throttle: 0.5, steer });
  // left of a car facing (sin h, cos h) is (cos h, -sin h)
  const lateral = (v.pos.x - p0.x) * Math.cos(h) - (v.pos.z - p0.z) * Math.sin(h);
  assert.ok(steer > 0 ? lateral > 3 : lateral < -3, `steer ${side}: lateral ${lateral}`);
  assert.ok(steer > 0 ? v.heading > h + 0.5 : v.heading < h - 0.5, `steer ${side}: heading ${v.heading}`);
  lines.push(`steer ${side} (${steer > 0 ? 'A' : 'D'}): ${lateral.toFixed(1)} m to the ${side}, heading ${((v.heading - h) * 180 / Math.PI).toFixed(0)}°`);
}
{
  // the same flick into a corner with and without the handbrake: the handbrake turns the car further and slows it
  const results = [];
  for (const hb of [false, true]) {
    const sys = createDriveWorld(createPhysics());
    const v = car(0, 0, 0);
    run(sys, v, 3, { throttle: 1 });
    const v0 = kmh(v);
    let slip = 0;
    Object.assign(v.controls, { throttle: 0, steer: 1, handbrake: hb });
    for (let i = 0; i < 90; i++) { sys.step(v); slip = Math.max(slip, Math.abs(Math.atan2(v.ph.vy, Math.abs(v.ph.vx)))); }
    results.push({ hb, v0, v1: kmh(v), turn: v.heading, slip, rear: v.ph.slipR });
  }
  const [plain, hand] = results;
  assert.ok(hand.turn > plain.turn * 1.15, `handbrake turns further: ${hand.turn} vs ${plain.turn}`);
  assert.ok(hand.slip > plain.slip + 0.05, `handbrake slides the rear: ${hand.slip} vs ${plain.slip}`);
  assert.ok(hand.v1 < plain.v1 - 3, `handbrake slows the car: ${hand.v1} vs ${plain.v1}`);
  lines.push(`handbrake flick from ${plain.v0.toFixed(0)} km/h: turn ${(hand.turn * 57.3).toFixed(0)}° vs ${(plain.turn * 57.3).toFixed(0)}°, body slip ${(hand.slip * 57.3).toFixed(0)}° vs ${(plain.slip * 57.3).toFixed(0)}°, ${hand.v1.toFixed(0)} vs ${plain.v1.toFixed(0)} km/h`);
}
{
  // a 0.15 m kerb is driven over, a ground hole is not driven into
  const phys = createPhysics();
  phys.addSurface([[10, -20], [30, -20], [30, 20], [10, 20]], 0.15);
  phys.addGroundHole([[50, -20], [70, -20], [70, 20], [50, 20]]);
  const sys = createDriveWorld(phys), v = car(0, 0, Math.PI / 2);
  run(sys, v, 2.2, { throttle: 0.6 });
  run(sys, v, 6, { throttle: 0.6 });
  assert.ok(v.pos.x > 30, 'over the kerb: ' + v.pos.x);
  const nose = v.pos.x + v.spec.L / 2;
  assert.ok(nose < 50.15 && nose > 49, 'stops with the bumper at the hole edge: ' + nose);
  assert.ok(Math.abs(v.pos.y) < 1e-9, 'back on the street level after the kerb: ' + v.pos.y);
  lines.push(`kerb 0.15 m driven over, bumper stopped at a ground hole edge (${(nose - 50).toFixed(2)} m over)`);
}

// ---- 2) a box building ----------------------------------------------------------------------------
function intoBuilding(phys, poly, start, heading, runUp, label, { glance = false, throttle = 1, hit = 5, blockers = [] } = {}) {
  const sys = createDriveWorld(phys, { blockers }), v = car(start[0], start[2], heading, start[1]);
  const hits = []; sys.onHit = e => hits.push(e.speed);
  // every step: no circle centre inside the footprint, and the deepest overlap of the body with the wall
  let inside = false, overlap = 0, gap = Infinity, top = 0, corner = 0;
  const check = () => {
    const sh = Math.sin(v.heading), ch = Math.cos(v.heading), hl = v.spec.L / 2, hw = v.spec.W / 2;
    // the body is a rectangle: its four corners, not only the circles, must stay out of the footprint
    for (const [a, c] of [[hl, hw], [hl, -hw], [-hl, hw], [-hl, -hw]]) {
      const x = v.pos.x + a * sh + c * ch, z = v.pos.z + a * ch - c * sh;
      if (pointInPoly(x, z, poly)) corner = Math.max(corner, Math.sqrt(distanceToPolygonSq(x, z, poly)));
    }
    // and no corner of the building inside the body (a pillar edge poking into a door)
    for (const [px, pz] of poly) {
      const dx = px - v.pos.x, dz = pz - v.pos.z, a = Math.abs(dx * sh + dz * ch), c = Math.abs(dx * ch - dz * sh);
      if (a < hl && c < hw) corner = Math.max(corner, Math.min(hl - a, hw - c));
    }
    gap = Infinity;
    for (const off of v.ph.offs) {
      const x = v.pos.x + sh * off, z = v.pos.z + ch * off;
      if (pointInPoly(x, z, poly)) inside = true;
      gap = Math.min(gap, Math.sqrt(distanceToPolygonSq(x, z, poly)) - v.ph.rad);
    }
    overlap = Math.max(overlap, -gap);
  };
  Object.assign(v.controls, { throttle, brake: 0, steer: 0, handbrake: false });
  for (let i = 0, n = Math.round((runUp + 4) / H_STEP); i < n; i++) { sys.step(v); top = Math.max(top, kmh(v)); check(); }
  assert.ok(!inside, label + ': a circle went inside the footprint');
  assert.ok(overlap < 0.2, label + ': the body overlapped the wall by ' + overlap);
  assert.ok(corner < CORNER_MAX, label + ': a body corner went into the footprint by ' + corner);
  assert.ok(hits.length > 0 && Math.max(...hits) > hit, label + ': no hit reported');
  if (!glance) {
    assert.ok(gap < 1.5, label + ': stopped short of the building, gap ' + gap);
    assert.ok(kmh(v) < 6, label + ': still moving ' + kmh(v));
  }
  lines.push(`${label}: up to ${top.toFixed(0)} km/h, hit at ${(Math.max(...hits) * 3.6).toFixed(0)} km/h, deepest overlap ${(overlap * 100).toFixed(1)} cm, corner ${(corner * 100).toFixed(1)} cm, ` +
    (glance ? `slid off along the wall at ${kmh(v).toFixed(0)} km/h` : `after 4 s of throttle against it ${kmh(v).toFixed(1)} km/h, ${gap.toFixed(2)} m from the wall`));
}
{
  const box = [[-10, -10], [10, -10], [10, 10], [-10, 10]];
  const phys = createPhysics(); phys.addPolyWalls(box, 0, 20);
  intoBuilding(phys, box, [0, 0, 160], Math.PI, 7, 'box, head-on from 150 m');
  intoBuilding(phys, box, [-70, 0, 120], Math.PI * 0.82, 6, 'box, at 32°', { glance: true });
  // a slow nudge with the nose at 45° to the wall: the front corner is the first thing to touch it
  intoBuilding(phys, box, [-20, 0, 30], Math.atan2(20, -20), 4, 'box, nose corner at 45°', { glance: true, throttle: 0.35, hit: 1.2 });
  // a pillar 0.3 m into the car's path: the front corner meets it, and it must not poke into the body
  const pillar = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const p3 = createPhysics(); p3.addPolyWalls(pillar, 0, 5);
  intoBuilding(p3, pillar, [-1 - 0.6, 0, 30], Math.PI, 2, 'pillar 0.3 m into the path, met by a front corner', { glance: true, throttle: 0.4, hit: 0 });
  // the same two against an OSM outline with no walls (the car-only blockers)
  intoBuilding(createPhysics(), box, [-20, 0, 30], Math.atan2(20, -20), 4, 'outline only, nose corner at 45°', { glance: true, throttle: 0.35, hit: 1.2, blockers: [box] });
  intoBuilding(createPhysics(), pillar, [-1 - 0.6, 0, 30], Math.PI, 2, 'outline only, pillar met by a front corner', { glance: true, throttle: 0.4, hit: 0, blockers: [pillar] });
  // thin wall, very fast: the circles must not tunnel
  const thin = [[-30, -0.05], [30, -0.05], [30, 0.05], [-30, 0.05]];
  const p2 = createPhysics(); p2.addPolyWalls(thin, 0, 3);
  intoBuilding(p2, thin, [0, 0, 400], Math.PI, 16, 'thin wall from 400 m');
}

// ---- an OSM outline with no walls at all (far massing): the outline itself stops the car ----------------
{
  const poly = [[-10, -10], [10, -10], [10, 10], [-10, 10]];
  const osm = { roads: [{ hw: 'secondary', pts: [[200, -50], [200, 50]] }], buildings: [
    { id: 1, type: 'yes', layer: 0, poly },
    { id: 2, type: 'no', layer: -1, poly: [[100, -10], [120, -10], [120, 10], [100, 10]] },          // underground mall outline
    { id: 3, type: 'yes', layer: 0, poly: [[190, -10], [210, -10], [210, 10], [190, 10]] },          // a road runs through it
  ] };
  const blockers = carBlockers(osm);
  assert.deepEqual(blockers, [poly], 'only the street-level building outline blocks');
  const phys = createPhysics(), sys = createDriveWorld(phys, { blockers }), v = car(0, 0, Math.PI);
  v.pos.z = 120; run(sys, v, 9, { throttle: 1 });
  const front = v.pos.z - v.ph.offs[0];
  assert.ok(front > 10 && front < 10 + v.ph.rad + 0.2 && kmh(v) < 6, 'stopped at the outline: ' + front);
  lines.push(`OSM outline without walls: stopped ${(front - 10 - v.ph.rad).toFixed(2)} m from it; underground and road-spanning outlines stay open`);
}

// ---- camera boom against a wall: the lens stops in front of it and eases back out --------------------------
{
  const { makeCamCollide, CAM_R } = await import('../js/drive/camera-collide.js');
  const phys = createPhysics(); phys.addPolyWalls([[-10, -10], [10, -10], [10, 10], [-10, 10]], 0, 20);
  const CC = makeCamCollide(phys, () => 0);
  const from = { x: 0, y: 1.2, z: 14 }, dir = { x: 0, y: 0.1, z: -1 };
  const n = Math.hypot(dir.y, dir.z); dir.y /= n; dir.z /= n;
  const free = CC.sweep(from, dir, 7);
  assert.ok(free < 4 - CAM_R && free > 2.5, 'boom stops before the wall 4 m away: ' + free);
  assert.equal(CC.sweep(from, { x: 0, y: 0, z: 1 }, 7), 7, 'open boom keeps its length');
  CC.placeOutside(from, dir, 7, 1.6, 1 / 60);
  const out1 = CC.placeOutside(from, { x: 0, y: 0, z: 1 }, 7, 1.6, 1 / 60);
  assert.ok(out1 < 4, 'eases back out, not a jump: ' + out1);
  lines.push(`camera boom: stops ${free.toFixed(2)} m along a 4 m gap to a wall, eases back out (${out1.toFixed(2)} m after one frame)`);
}

// ---- 3) a real OSM building of the built city -------------------------------------------------------
{
  const { createKit } = await import('../js/kit.js');
  const { buildCity } = await import('../js/city.js');
  const osm = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/osm.json'), 'utf8'));
  const META = JSON.parse(fs.readFileSync(path.join(ROOT, 'js/places/_meta.json'), 'utf8'));
  const phys = createPhysics(), K = createKit(THREE, new THREE.Scene(), { osm, phys }); K.onNight = () => { };
  const claimed = { b: new Set(), r: new Set(), a: new Set() };
  for (const v of Object.values(META)) { for (const id of v.claims) claimed.b.add(id); for (const id of v.claimRoads) claimed.r.add(id); for (const id of v.claimAreas) claimed.a.add(id); }
  K._.setCurrent('city');
  const t0 = Date.now();
  buildCity(K, osm, { claimedBuildings: claimed.b, claimedRoads: claimed.r, claimedAreas: claimed.a });
  // 신반포4차 apartment block north of 신반포로 (OSM 413367408), approached from the road to the south
  const b = osm.buildings.find(b => b.id === 413367408);
  assert.ok(b, 'OSM building 413367408 is in data/osm.json');
  // head-on at the middle of its south-facing long side: the outward normal of the edge decides start and heading
  let best = null;
  for (let i = 0; i < b.poly.length; i++) {
    const a = b.poly[i], e = b.poly[(i + 1) % b.poly.length], len = Math.hypot(e[0] - a[0], e[1] - a[1]);
    let nx = (e[1] - a[1]) / len, nz = -(e[0] - a[0]) / len;
    const m = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2];
    if (pointInPoly(m[0] + nx, m[1] + nz, b.poly)) { nx = -nx; nz = -nz; }
    if (nz > 0.5 && (!best || len > best.len)) best = { m, nx, nz, len };
  }
  assert.ok(best, 'south-facing side found');
  lines.push(`city built in ${Date.now() - t0} ms (${phys.stats.walls} walls)`);
  const start = [best.m[0] + best.nx * 45, 0, best.m[1] + best.nz * 45];
  intoBuilding(phys, b.poly, start, Math.atan2(-best.nx, -best.nz), 5, 'OSM 413367408 (신반포4차) head-on from the south');
  const skew = Math.atan2(-best.nx, -best.nz) + 0.35, back = [best.m[0] - Math.sin(skew) * 45, 0, best.m[1] - Math.cos(skew) * 45];
  intoBuilding(phys, b.poly, back, skew, 5, 'OSM 413367408 at 20°', { glance: true });
}
console.log(lines.join('\n'));
console.log('OK');
