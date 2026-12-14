// Adapted from GTA-Times-Square by Patrick Sun (MIT): getting in and out of a car, the keyboard
// driving controls and the chase-camera placement of src/game/player.js (updateCar, updateCamera) and
// the vehicle list of src/vehicles/index.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Walking stays with this repo's first-person controller (js/physics.js createPlayer). Only while the
// player sits in a car does this module take over: it steps the car, pins the walker to it (so streaming,
// culling and the address bar follow the car) and places the camera behind it. F gets in near a car and
// gets out again (F is only the car; flying is G: js/keys.js has every key).
import { parkingIndex, gap } from './parking.js';
import { markCar } from '../action/patrol-models.js';
import { CAR_SPECS } from '../cars/specs.js';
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
const ENTER_R = 2.4;           // from the side or bumper, metres
const EXIT_KMH = 15;           // getting out above this asks to slow down first

// onHit({vehicle, speed, nx, nz, x, z, tag}): the driven or a parked car hit a wall (speed: m/s into it).
// carry: the player's car as js/main.js saved it ({x, y, z, heading, kind, color, speed, driving}). It stands in
// for the parked car of DRIVE_SPOTS when it is in this district; with driving set the player is put straight
// back in it at that speed (the page was reloaded at a district edge while driving).
export function createDriving({ THREE, scene, camera, phys, relief, player, osm = null, bounds = null, areaBox = null, spots = DRIVE_SPOTS, parked = [], traffic = null, getResponse = () => null, areaId = 'all', carry = null, notice = () => { }, audio = null, walkFov = camera.fov, onHit = null }) {
  const sys = createDriveWorld(phys, { bounds, blockers: osm ? carBlockers(osm) : [], onHit });
  // only the cars whose spot lies inside the loaded district ([west, north, east, south])
  const here = s => !areaBox || (s.x > areaBox[0] && s.x < areaBox[2] && s.z > areaBox[1] && s.z < areaBox[3]);
  const indoor = areaId.startsWith('in:') ? areaId : null;
  const saved = [carry, ...(Array.isArray(carry?.others) ? carry.others : [])]
    .filter(s => s && Number.isFinite(s.x) && Number.isFinite(s.z));
  const local = saved.filter(s => (s.indoor ?? null) === indoor && here(s));
  const carried = local[0] === carry ? carry : null;
  const away = saved.filter(s => !local.includes(s)).map(({others, t, ...s}) => ({...s, driving:false, speed:0}));
  const taken = new Set(saved.map(s => s.sourceId).filter(Boolean));
  const index = parkingIndex(parked, taken);
  // Traffic is seeded per area. Do not respawn a car beside its saved copy
  // when the player returns to the area where they took it.
  const trafficId = c => 'traffic:' + areaId + ':' + c.body + ':' + c.plateSeed;
  if (traffic && taken.size) for (const c of [...traffic.cars]) {
    if (taken.has(trafficId(c))) traffic.takeCar(c);
  }
  const cars = [];
  function addCar(s) {
    const kind = Object.hasOwn(CAR_SPECS,s.kind) || ['van','truck','bus','cityBus','minibus'].includes(s.kind) ? s.kind : 'car';
    const color = Number.isFinite(s.color) || /^#[0-9a-f]{3,8}$/i.test(s.color) ? s.color : 0xb0202a;
    const v = createDriveCar({ THREE, scene, phys, relief, sys, kind, color, plateSeed:Number.isFinite(s.plateSeed) ? s.plateSeed : undefined,
      x:s.x, y:+s.y || 0, z:s.z, heading:+s.heading || 0, name:'차 ' + (cars.length+1) });
    v.sourceId = s.sourceId;
    if (s.patrol) markCar(v);
    cars.push(v);
    return v;
  }
  for (const s of local) addCar(s);
  spots.forEach((s,i) => {
    const sourceId = 'street:' + i;
    if (!indoor && here(s) && !saved.some(c => (c.sourceId ?? 'street:0') === sourceId)) addCar({...s, sourceId});
  });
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
    let best = null, score = Infinity;
    function consider(v) {
      if (Math.abs(v.pos.y - player.y) >= 1.2) return;
      const d = gap(v, player);
      if (d > ENTER_R) return;
      const dx = player.x-v.pos.x, dz = player.z-v.pos.z;
      const facing = (dx*Math.sin(player.yaw) + dz*Math.cos(player.yaw)) / (Math.hypot(dx,dz) || 1);
      const rank = d - .45*(facing || 0);
      if (rank < score) { score = rank; best = v; }
    }
    for (const v of cars) consider(v);
    const patrol = getResponse()?.availableCar;
    if (patrol) consider(patrol);
    index.nearby(player, consider);
    traffic?.nearby(player, consider);
    return best;
  }
  function setSpeed(v, speed) {
    v.ph.vx = v.speed = speed;
    v.vel.x = Math.sin(v.heading)*speed;
    v.vel.z = Math.cos(v.heading)*speed;
  }
  function promote(v) {
    if (cars.includes(v)) return v;
    if (v.trafficCar) {
      const c = v.trafficCar;
      if (!traffic?.near.includes(c.box)) return null;
      const car = addCar({...v.pos, kind:c.body, color:c.color, heading:v.heading,
        plateSeed:c.plateSeed, sourceId:trafficId(c)});
      traffic.takeCar(c);
      setSpeed(car,c.v);
      return car;
    }
    if (v.setPromoted) {
      if (v.promoted) return null;
      v.setPromoted(true);
      try {
        return addCar({ ...v.pos, heading:v.heading, kind:v.kind, color:v.color, sourceId:v.id });
      } catch (e) { v.setPromoted(false); throw e; }
    }
    if (!getResponse()?.takeCar(v)) return null;
    v.sourceId = 'patrol:' + v.group.uuid;
    cars.push(v);
    return v;
  }
  let lastCar = null, time = 0;
  function enter(v, quiet = false) {
    st.car = lastCar = v; st.steer = 0; st.autoStop = false; st.carOff = null;
    st.blend = quiet ? null : { from:camera.position.clone(), rot:camera.quaternion.clone(), t:0 };
    Object.assign(v.controls, { throttle: 0, brake: 0, steer: 0, handbrake: false });
    mouse.orbit = 0; mouse.pitch = 0; mouse.orbitIdle = 9;
    // the boom starts where the walker's eye was, and swings round behind the car
    // The front door of a bus is almost a full vehicle length from the
    // chase view. Start the boom at the rear and blend the walker's view once.
    const camYaw = quiet || v.spec.L > 6 || Math.abs(v.speed) > .35 ? v.heading : Math.atan2(v.pos.x - player.x, v.pos.z - player.z);
    chase.reset(syncView(v), camYaw); CC.reset();
    audio?.start();
    if (!quiet) notice(`운전 · ${keyLabel('forward')} 가속 · ${keyLabel('back')} 브레이크/후진 · ${keyLabel('left')}/${keyLabel('right')} 핸들 · ${keyLabel('handbrake')} 핸드브레이크 · ${keyLabel('car')} 내리기`);
  }
  // the walker's spot beside the car: the driver's door (left, +x in the car), else the other side, behind, ahead
  function exitSpot(v) {
    const sh = Math.sin(v.heading), ch = Math.cos(v.heading), side = v.spec.W / 2 + 0.55, end = v.spec.L / 2 + 0.6;
    const bus = v.kind === 'bus' || v.kind === 'cityBus' || v.kind === 'minibus';
    const door = bus ? -side : side, front = bus ? end - 2 : .3;
    const tries = [[door,front],[-door,front],[door,.3],[-door,.3],[0,-end],[0,end]];
    for (let offset = .9; offset < end; offset += .85) {
      for (const a of [side,-side]) tries.push([a,-offset],[a,offset]);
    }
    const pos = { x: 0, z: 0 };
    for (const [a, b] of tries) {
      const x = v.pos.x + a * ch + b * sh, z = v.pos.z - a * sh + b * ch;
      const s = phys.support(x, z, v.pos.y + player.step);
      if (!Number.isFinite(s.y) || Math.abs(s.y - v.pos.y) > 0.6) continue;
      pos.x = x; pos.z = z;
      phys.resolve(pos, player.r, s.y, s.y + player.height, player.step);
      if (Math.hypot(pos.x - x, pos.z - z) > 0.05) continue;
      if (cars.some(c => c !== v && Math.abs(c.pos.y-s.y)<1.5 && gap(c,pos)<player.r)) continue;
      return { x, y: s.y, z };
    }
    return null;
  }
  function leave(force = true) {
    const v = st.car; if (!v) return;
    const p = exitSpot(v);
    if (!p && !force) {
      st.autoStop = false;
      notice('내릴 공간이 없어요. 차를 조금 옮겨 주세요.');
      return;
    }
    Object.assign(v.controls, { throttle: 0, brake: 1, steer: 0, handbrake: true });
    st.car = null; st.autoStop = false;
    if (p) origTeleport(p.x, p.y, p.z, v.heading + Math.PI);   // the walker looks the way the car faces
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
  function pressF(target) {
    if (st.car) {
      if (Math.abs(st.car.speed) * 3.6 > EXIT_KMH && !st.autoStop) { st.autoStop = true; notice('멈춘 뒤에 내려요 (W/S 누르면 취소)'); return true; }
      if (Math.abs(st.car.speed) < 0.35) leave(false); else st.autoStop = true;
      return true;
    }
    const candidate = target || nearest();
    if (!candidate || player.fly || Math.abs(candidate.pos.y-player.y) > 1.2 || gap(candidate,player) > ENTER_R + .3) return false;
    const v = promote(candidate);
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
      if (Math.abs(v.speed) < 0.35) { leave(false); return false; }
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
    if (st.blend) {
      const b = st.blend;
      b.t = Math.min(1, b.t + dt / .44);
      const alpha = 1 - b.t*b.t*(3-2*b.t);
      camera.position.lerp(b.from,alpha);
      camera.quaternion.slerp(b.rot,alpha);
      if (b.t === 1) st.blend = null;
    }
    if (Math.abs(camera.fov - C.fov) > 0.01) { camera.fov = C.fov; camera.updateProjectionMatrix(); }
  }

  // every frame. Returns true while driving (the caller then skips the walking step and its camera).
  function update(dt, input) {
    time += dt;
    index.sync();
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
    for (const c of cars) {
      if (c !== st.car) {
        const wasDriven = c.driven;
        // No wheel resampling on vehicles already parked at rest. Draw
        // their last step even if braking brought the velocity to zero.
        if (c.update(dt, false) || wasDriven) c.render();
      } else c.render();
      c.patrolLights?.(time,camera);
    }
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
    if (st.near?.trafficCar || st.near?.patrol && getResponse()?.car?.ref === st.near && getResponse().car.speed > 0) return `${F} · 차량 빼앗기`;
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
    setSpeed(v, sp); st.resumed = { speed: sp, x: v.pos.x, z: v.pos.z };
    if (Math.abs(sp) > 0.3) v.controls.brake = 0, v.controls.handbrake = false;
    return true;
  }
  function snapshot() {
    const current = st.car || lastCar || (carried && cars[0]);
    if (!current) return null;
    const save = v => ({
      x:+v.pos.x.toFixed(2), y:+v.pos.y.toFixed(2), z:+v.pos.z.toFixed(2), heading:+v.heading.toFixed(4),
      kind:v.kind, color:v.color, plateSeed:v.plateSeed, sourceId:v.sourceId, patrol:!!v.patrol, indoor,
      speed:v === st.car ? +v.speed.toFixed(2) : 0, driving:v === st.car,
    });
    return { ...save(current), others:[...away, ...cars.filter(v => v !== current).map(save)] };
  }
  return {
    cars, closest:nearest, update, keepOut, prompt, pressF, mouseMove, leave, snapshot, resume, sys,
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
