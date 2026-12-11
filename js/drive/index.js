// Adapted from GTA-Times-Square by Patrick Sun (MIT): getting in and out of a car, the keyboard
// driving controls and the chase-camera placement of src/game/player.js (updateCar, updateCamera) and
// the vehicle list of src/vehicles/index.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Walking stays with this repo's first-person controller (js/physics.js createPlayer). Only while the
// player sits in a car does this module take over: it steps the car, pins the walker to it (so streaming,
// culling and the address bar follow the car) and places the camera behind it. F gets in near a car and
// gets out again (F is only the car; flying is G: js/keys.js has every key).
import { createDriveWorld, carBlockers } from './world.js';
import { keyLabel } from '../keys.js';
import { createDriveCar } from './vehicle.js';
import { makeChaseCam } from './chasecam.js';
import { makeCamCollide } from './camera-collide.js';

// Parked cars that can be driven, on 신반포로 by the 고속터미널 bus stops (x east, z south, heading: the car
// faces (sin h, cos h)). The kerb lane of the eastbound carriageway, pointing along the traffic.
export const DRIVE_SPOTS = [
  { x: 37.5, z: -125.3, heading: Math.atan2(0.944, -0.329), kind: 'car', color: 0xb0202a },
];

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ENTER_R = 3.4;           // from the car's centre, metres
const EXIT_KMH = 15;           // getting out above this asks to slow down first

// onHit({vehicle, speed, nx, nz, x, z, tag}): the driven or a parked car hit a wall (speed: m/s into it).
// carry: the player's car as js/main.js saved it ({x, y, z, heading, kind, color, speed, driving}). It stands in
// for the parked car of DRIVE_SPOTS when it is in this district; with driving set the player is put straight
// back in it at that speed (the page was reloaded at a district edge while driving).
export function createDriving({ THREE, scene, camera, phys, relief, player, osm = null, bounds = null, areaBox = null, spots = DRIVE_SPOTS, carry = null, notice = () => { }, audio = null, walkFov = camera.fov, onHit = null }) {
  const sys = createDriveWorld(phys, { bounds, blockers: osm ? carBlockers(osm) : [], onHit });
  // only the cars whose spot lies inside the loaded district ([west, north, east, south])
  const here = s => !areaBox || (s.x > areaBox[0] && s.x < areaBox[2] && s.z > areaBox[1] && s.z < areaBox[3]);
  const carried = carry && Number.isFinite(carry.x) && Number.isFinite(carry.z) && here(carry) ? carry : null;
  // (kind and colour only as the spots have them: the saved values come from the tab's storage)
  const kinds = new Set(spots.map(s => s.kind)), okColor = c => Number.isFinite(c) || (typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c));
  const list = carried ? [{ x: carried.x, y: +carried.y || 0, z: carried.z, heading: +carried.heading || 0, kind: kinds.has(carried.kind) ? carried.kind : spots[0].kind, color: okColor(carried.color) ? carried.color : spots[0].color }, ...spots.slice(1)] : spots;
  const cars = list.filter(here).map((s, i) => createDriveCar({ THREE, scene, phys, relief, sys, ...s, name: '차 ' + (i + 1) }));
  const chase = makeChaseCam(), CC = makeCamCollide(phys, relief);
  const mouse = { orbit: 0, pitch: 0, orbitIdle: 9 };
  const st = { car: null, near: null, steer: 0, autoStop: false, carOff: null };
  const view = { pos: { x: 0, y: 0, z: 0 }, heading: 0, speed: 0, vel: null, dims: null };
  const f = new THREE.Vector3(), pivot = new THREE.Vector3(), want = new THREE.Vector3(), dir = new THREE.Vector3(), look = new THREE.Vector3();

  function syncView(v) {
    view.pos.x = v.pos.x; view.pos.y = v.worldY(); view.pos.z = v.pos.z;
    view.heading = v.heading; view.speed = v.speed; view.vel = v.vel; view.dims = v.dims;
    return view;
  }
  function nearest() {
    if (player.fly) return null;
    let best = null, bd = ENTER_R;
    for (const v of cars) {
      const d = Math.hypot(v.pos.x - player.x, v.pos.z - player.z);
      if (d < bd && Math.abs(v.pos.y - player.y) < 1.2) { bd = d; best = v; }
    }
    return best;
  }
  let touched = false;   // driven in this page (see snapshot)
  function enter(v, quiet = false) {
    st.car = v; touched = true; st.steer = 0; st.autoStop = false; st.carOff = null;
    Object.assign(v.controls, { throttle: 0, brake: 0, steer: 0, handbrake: false });
    mouse.orbit = 0; mouse.pitch = 0; mouse.orbitIdle = 9;
    // the boom starts where the walker's eye was, and swings round behind the car
    const camYaw = quiet ? v.heading : Math.atan2(v.pos.x - player.x, v.pos.z - player.z);
    chase.reset(syncView(v), camYaw); CC.reset();
    audio?.start();
    if (!quiet) notice(`운전 · ${keyLabel('forward')} 가속 · ${keyLabel('back')} 브레이크/후진 · ${keyLabel('left')}/${keyLabel('right')} 핸들 · ${keyLabel('handbrake')} 핸드브레이크 · ${keyLabel('car')} 내리기`);
  }
  // the walker's spot beside the car: the driver's door (left, +x in the car), else the other side, behind, ahead
  function exitSpot(v) {
    const sh = Math.sin(v.heading), ch = Math.cos(v.heading), side = v.spec.W / 2 + 0.55, end = v.spec.L / 2 + 0.6;
    const tries = [[side, 0.3], [-side, 0.3], [0, -end], [0, end], [side, -1.2], [-side, -1.2]];
    const pos = { x: 0, z: 0 };
    for (const [a, b] of tries) {
      const x = v.pos.x + a * ch + b * sh, z = v.pos.z - a * sh + b * ch;
      const s = phys.support(x, z, v.pos.y + player.step);
      if (!Number.isFinite(s.y) || Math.abs(s.y - v.pos.y) > 0.6) continue;
      pos.x = x; pos.z = z;
      phys.resolve(pos, player.r, s.y, s.y + player.height, player.step);
      if (Math.hypot(pos.x - x, pos.z - z) > 0.05) continue;
      return { x, y: s.y, z };
    }
    return { x: v.pos.x, y: v.pos.y + 1.5, z: v.pos.z };   // nowhere to stand: on the roof, then it falls off
  }
  function leave() {
    const v = st.car; if (!v) return;
    Object.assign(v.controls, { throttle: 0, brake: 1, steer: 0, handbrake: true });
    st.car = null; st.autoStop = false;
    const p = exitSpot(v);
    origTeleport(p.x, p.y, p.z, v.heading + Math.PI);   // the walker looks the way the car faces
    player.pitch = 0; player.vy = 0; player.fly = false;
    camera.fov = walkFov; camera.updateProjectionMatrix();
    audio?.stop();
  }
  // a map jump or a respawn while driving leaves the car parked where it is
  const origTeleport = player.teleport;
  player.teleport = (...a) => {
    if (st.car) { const v = st.car; v.ph.vx = v.ph.vy = v.ph.r = 0; v.speed = 0; leave(); }
    return origTeleport(...a);
  };

  // F: returns true when it was used for a car (got in, got out, or the car is stopping to let the player out)
  function pressF() {
    if (st.car) {
      if (Math.abs(st.car.speed) * 3.6 > EXIT_KMH && !st.autoStop) { st.autoStop = true; notice('멈춘 뒤에 내려요 (W/S 누르면 취소)'); return true; }
      if (Math.abs(st.car.speed) < 0.35) leave(); else st.autoStop = true;
      return true;
    }
    const v = nearest();
    if (v) { enter(v); return true; }
    return false;
  }
  function mouseMove(dx, dy) {
    if (Math.abs(dx) > 0.5) { mouse.orbit = clamp(mouse.orbit - dx * 0.003, -2.8, 2.8); mouse.orbitIdle = 0; }
    mouse.pitch = clamp(mouse.pitch - dy * 0.002, -0.5, 0.6);
  }

  // input: {f: forward -1..1, s: right -1..1, hb: handbrake}
  function controls(v, dt, input) {
    const c = v.controls; c.throttle = 0; c.brake = 0; c.analog = true;
    const w = Math.max(0, input.f), s = Math.max(0, -input.f);
    if (st.autoStop && (w || s)) st.autoStop = false;
    if (st.autoStop) {
      c.brake = 1; c.steer = st.steer = 0; c.handbrake = false;
      if (Math.abs(v.speed) < 0.35) { leave(); return false; }
      return true;
    }
    if (w) { if (v.speed < -1.5) c.brake = w; else c.throttle = w; }
    if (s) { if (v.speed > 1.5) c.brake = s; else c.throttle = -s; }
    // keys steer through a rate limit that slows with speed: full lock in about 0.17 s at walking pace,
    // 0.28 s at 65 km/h, 0.75 s at 150 km/h; letting go (or reversing) recentres faster
    const want = clamp(-input.s, -1, 1), sp = Math.abs(v.speed), cur = st.steer;
    const back = want * cur < 0 || Math.abs(want) < Math.abs(cur), kTown = 1 + 0.4 * Math.exp(-((sp / 20) ** 2));
    const rate = (back ? 8 / (1 + (sp / 30) ** 2) : 6 / (1 + (sp / 22) ** 2)) * kTown * (input.hb ? 1.35 : 1);
    st.steer = cur + clamp(want - cur, -rate * dt, rate * dt); c.steer = st.steer;
    c.handbrake = !!input.hb;
    return true;
  }

  function placeCamera(v, dt) {
    const V = syncView(v), C = chase.update(V, dt, mouse, false);
    f.set(Math.sin(C.yaw), 0, Math.cos(C.yaw));
    pivot.set(V.pos.x, V.pos.y + C.pivotY, V.pos.z);
    want.copy(pivot).addScaledVector(f, -C.dist); want.y = C.camY;
    dir.subVectors(want, pivot); const len = dir.length(); dir.multiplyScalar(1 / len);
    const d = CC.placeOutside(pivot, dir, len, 1.6, dt);
    want.copy(pivot).addScaledVector(dir, d); want.y = Math.max(want.y, V.pos.y + 0.5);
    // a light smoothing in the car's own frame (a pole flicking past the boom), never a lag behind the car
    want.x -= V.pos.x; want.y -= V.pos.y; want.z -= V.pos.z;
    if (!st.carOff) st.carOff = want.clone(); else st.carOff.lerp(want, Math.min(1, dt * 14));
    camera.position.set(V.pos.x + st.carOff.x + C.sx, V.pos.y + st.carOff.y + C.sy, V.pos.z + st.carOff.z + C.sz);
    look.set(C.lx, C.ly, C.lz);
    camera.lookAt(look);
    if (Math.abs(camera.fov - C.fov) > 0.01) { camera.fov = C.fov; camera.updateProjectionMatrix(); }
  }

  // every frame. Returns true while driving (the caller then skips the walking step and its camera).
  function update(dt, input) {
    const v = st.car;
    if (v) {
      mouse.orbitIdle += dt;
      const still = controls(v, dt, input);
      if (still) {
        v.update(dt, true);
        // the walker rides along: streaming, culling, zones and the address bar follow the car
        player.x = v.pos.x; player.z = v.pos.z; player.y = v.pos.y; player.vy = 0;
        player.yaw = v.heading + Math.PI; player.pitch = 0;
        audio?.update(v);
      }
    }
    for (const c of cars) { if (c !== st.car) c.update(dt, false); c.render(); }
    if (st.car) { placeCamera(st.car, dt); st.near = null; return true; }
    st.near = nearest();
    return false;
  }
  // the parked cars are solid for the walker: push the walker's circle out of each car's footprint
  // (the city's own parked cars are walls in js/physics.js; these move, so they are tested here instead)
  function keepOut() {
    if (st.car || player.fly) return;
    for (const v of cars) {
      if (Math.abs(player.y - v.pos.y) > 1.5) continue;
      const sh = Math.sin(v.heading), ch = Math.cos(v.heading), dx = player.x - v.pos.x, dz = player.z - v.pos.z;
      const along = dx * sh + dz * ch, across = dx * ch - dz * sh, hl = v.spec.L / 2, hw = v.spec.W / 2, r = player.r;
      if (Math.abs(along) > hl + r || Math.abs(across) > hw + r) continue;
      let a = along, c = across;
      const qa = clamp(along, -hl, hl), qc = clamp(across, -hw, hw), ea = along - qa, ec = across - qc, e = Math.hypot(ea, ec);
      if (e > 1e-6) { if (e >= r) continue; a = qa + ea / e * r; c = qc + ec / e * r; }
      else if (hl - Math.abs(along) < hw - Math.abs(across)) a = Math.sign(along || 1) * (hl + r);
      else c = Math.sign(across || 1) * (hw + r);
      player.x = v.pos.x + a * sh + c * ch; player.z = v.pos.z + a * ch - c * sh;
    }
  }
  function prompt() {
    const F = keyLabel('car');
    if (st.car) return st.autoStop ? `${F} · 멈추는 중…` : Math.abs(st.car.speed) * 3.6 > EXIT_KMH ? '' : `${F} · 내리기`;
    return st.near ? `${F} · 타기` : '';
  }
  // back in the carried car, rolling at the speed it had when the page reloaded (js/main.js calls this once the
  // address has placed the walker, which would otherwise get the player out again)
  function resume() {
    if (!carried?.driving || !cars[0] || st.car) return false;
    const v = cars[0];
    player.x = v.pos.x; player.z = v.pos.z; player.y = v.pos.y;
    enter(v, true);
    const sp = Math.max(-11, Math.min(60, +carried.speed || 0));
    v.ph.vx = sp; v.speed = sp; st.resumed = { speed: sp, x: v.pos.x, z: v.pos.z };
    if (Math.abs(sp) > 0.3) v.controls.brake = 0, v.controls.handbrake = false;
    return true;
  }
  // the player's car (the one of DRIVE_SPOTS[0], wherever it was driven) for js/main.js to keep across reloads
  function snapshot() {
    const v = st.car || cars[0]; if (!v) return null;
    // the player's car was left in another district and this page shows the parked one by the terminal: keep the
    // other one's pose until this one is driven
    if (carry && !carried && !touched) return null;
    return { x: +v.pos.x.toFixed(2), y: +v.pos.y.toFixed(2), z: +v.pos.z.toFixed(2), heading: +v.heading.toFixed(4), kind: v.kind, color: v.color,
      speed: st.car ? +v.speed.toFixed(2) : 0, driving: !!st.car };
  }
  return {
    cars, update, keepOut, prompt, pressF, mouseMove, leave, snapshot, resume, sys,
    doorSpot: exitSpot,   // where the walker stands beside a car's driver's door (js/main.js walks the character there)
    get active() { return !!st.car; },
    get car() { return st.car; },
    get near() { return st.near; },
    get resumed() { return st.resumed || null; },   // the pose and speed the car was carried in with (tests)
    kmh: () => (st.car ? Math.abs(st.car.speed) * 3.6 : 0),
    // road grip for every car (1 dry; js/weather/state.js gripAt lowers it on a wet or snowy road)
    get grip() { return sys.grip; },
    setGrip(g) { sys.grip = Math.min(1, Math.max(0.2, +g || 1)); },
  };
}
