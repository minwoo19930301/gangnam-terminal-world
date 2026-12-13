// Adapted from GTA-Times-Square by Patrick Sun (MIT): the driven-car object of src/vehicles/vehicle.js
// (pose, controls, fixed-step clock, wheel spin and steer). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The body is the fleet's procedural car (js/fleet.js, js/cars/), the same design the city traffic draws, here at
// full detail: doors, cabin and seats behind see-through glass, the brake and reversing lamps follow the pedals,
// and after dusk the headlamps light a pool of road ahead (a glow on the ground, no scene light: adding a light
// would recompile every material). Ground contact uses js/vehicle_ground.js, so the body pitches and rolls on
// the surveyed terrain exactly like the traffic does.
// Heights: car.pos.y is the local storey height of js/physics.js; the mesh and the camera add relief(x, z).
import { fleetInstances, isCarBody, carMaterials, plateColor, vehicleShadows } from '../fleet.js';
import { carGeometries } from '../cars/bake.js';
import { wheelContacts } from '../vehicle_ground.js';
import { initPhysics, H_STEP } from './physics.js';
import { driveSpec } from './specs.js';

export function createDriveCar({ THREE, scene, phys, relief, sys, kind = 'car', color = 0xb0202a, x, y = 0, z, heading = 0, name = '차', plateSeed = x*7.31 + z*3.17 }) {
  const spec = driveSpec(kind);
  const meshes = fleetInstances(THREE, kind, 1, { separateWheels: true, level: 2 });
  const [paint, trim, wheels] = meshes;
  const body = isCarBody(kind) ? carGeometries(THREE, kind, 2) : null;
  const surfaces = carMaterials(THREE), lamps = surfaces.ownTrim();
  let glass;
  trim.setColorAt(0,plateColor(kind,plateSeed,new THREE.Color()));
  trim.material = lamps;
  if (body) {
    wheels.material = lamps;
    glass = new THREE.InstancedMesh(body.glass, surfaces.glass, 1);
    glass.name = kind + ' glass'; glass.renderOrder = 2; meshes.push(glass);
  }
  wheels.count = 4;
  meshes.push(vehicleShadows(THREE,1,kind));
  const wheelGeo = wheels.geometry; wheelGeo.computeBoundingBox();
  spec.wr = (wheelGeo.boundingBox.max.y - wheelGeo.boundingBox.min.y) / 2 || spec.wr;
  const group = new THREE.Group(); group.name = 'drivable ' + kind;
  const I = new THREE.Matrix4();
  paint.setMatrixAt(0, I); trim.setMatrixAt(0, I); paint.setColorAt(0, new THREE.Color(color));
  for (const m of meshes) {
    m.userData.dynamic = true;   // lazy detail loads must keep the live instance matrices
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.userData.lod = undefined;   // always the near wheels: the camera is a few metres away
    group.add(m);
  }
  const beam = body ? headlampGlow(THREE, body, surfaces) : null;
  if (beam) group.add(beam);
  scene.add(group);

  const v = {
    name, kind, color, plateSeed, spec, group, seat: body ? body.anchors.seat : null, pos: { x, y, z }, heading, speed: 0, vel: { x: 0, y: 0, z: 0 },
    controls: { throttle: 0, brake: 1, steer: 0, handbrake: true, analog: true },
    dims: { length: spec.L, height: spec.H, width: spec.W }, acc: 0,
  };
  initPhysics(v);
  { const f = sys.floorAt(x, z, y + 0.5); if (f) v.pos.y = f.y; }
  v.worldY = () => v.pos.y + relief(v.pos.x, v.pos.z);

  // advance the fixed-step physics by a frame's dt (a parked, stopped car is not stepped)
  v.update = (dt, driven) => {
    const moving = Math.abs(v.ph.vx) > 1e-3 || Math.abs(v.ph.vy) > 1e-3 || Math.abs(v.ph.r) > 1e-4;
    v.driven = driven;
    if (!driven && !moving) { v.acc = 0; return false; }
    v.acc += Math.min(dt, 0.1);
    let n = 0;
    while (v.acc >= H_STEP && n++ < 24) { sys.step(v); v.acc -= H_STEP; }
    return n > 0;
  };

  // ---- drawing: body on the four wheel contacts, wheels turned and spun ------------------------------
  const contacts = [], up = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion(), yaw = new THREE.Quaternion();
  const inverseTilt = new THREE.Quaternion(), contact = new THREE.Vector3();
  const W = new THREE.Matrix4(), T = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Matrix4();
  const flip = new THREE.Matrix4().makeRotationY(Math.PI);
  const halfTrack = spec.track / 2, halfBase = spec.wb / 2;
  v.render = () => {
    const sh = Math.sin(v.heading), ch = Math.cos(v.heading), ly = v.pos.y;
    wheelContacts(phys, v.pos.x, v.pos.z, sh, ch, halfTrack, halfBase, (px, pz) => relief(px, pz) + ly, contacts, sys.accept);
    const { forward, right, height } = contacts;
    Q.setFromUnitVectors(up, N.set(-forward * sh - right * ch, 1, -forward * ch + right * sh).normalize());
    Q.multiply(yaw.setFromAxisAngle(up, v.heading));
    group.position.set(v.pos.x, height, v.pos.z);
    group.quaternion.copy(Q);
    // Keep each tread on its own road sample, including the long wheelbase
    // of a coach crossing a ramp. The group's pitch and roll are already set.
    inverseTilt.copy(Q).invert();
    const steer = v.ph.steer, spin = v.ph.spin, wr = spec.wr;
    for (let i = 0; i < 4; i++) {
      const left = i % 2 === 1, front = i >= 2;
      const across = left ? halfTrack : -halfTrack, along = front ? halfBase : -halfBase;
      contact.set(across*ch+along*sh, contacts[i]-height, along*ch-across*sh).applyQuaternion(inverseTilt);
      W.makeTranslation(contact.x,contact.y,contact.z);
      if (front) W.multiply(R.makeRotationY(steer));
      // the Blender tyre is the +x one (hub face outward); a half turn about Y makes the -x one, and its spin reverses
      if (!left) W.multiply(flip);
      W.multiply(T.makeTranslation(0, wr, 0)).multiply(S.makeRotationX(!left ? -spin : spin)).multiply(T.makeTranslation(0, -wr, 0));
      wheels.setMatrixAt(i, W);
    }
    wheels.instanceMatrix.needsUpdate = true;
    if (glass) glass.material = v.driven ? surfaces.occupiedGlass : surfaces.glass;
    // A car nobody drives has its lamps off (the player's car parked at night).
    const L = lamps.userData.lamps, c = v.controls, vx = v.ph.vx;
    L.uLampsOn.value = v.driven ? 1 : 0;
    L.uBrake.value = v.driven && (c.brake > 0.05 || (c.throttle < 0 && vx > 0.6)) ? 1 : 0;
    L.uReverse.value = v.driven && vx < -0.2 ? 1 : 0;
    if (beam) { const n = v.driven ? surfaces.night.value : 0; beam.visible = n > 0.02; beam.material.opacity = 0.85 * n; beam.userData.glare.opacity = n; }
  };
  v.render();
  v.dispose = () => { scene.remove(group); };
  return v;
}

// The road lit by the headlamps: a soft fan of light on the ground ahead of the car, added on top of the road
// (additive, no depth write), plus a small glare disc on each lamp. Shown after dusk only (render()).
function headlampGlow(THREE, body, mats) {
  const doc = globalThis.document;
  if (!doc) return null;
  const c = doc.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d');
  // the fan: canvas row 0 lies at the nose (the texture is flipped onto the plane); it brightens just ahead of the
  // bumper, widens from the car's width to the plane's and fades toward the far end
  for (let y = 0; y < 256; y++) {
    const t = y / 255, w = 0.32 + 0.68 * Math.min(1, t * 1.5), r = Math.min(1, t / 0.1), a = r * r * (3 - 2 * r) * Math.pow(1 - t, 1.5);
    const grad = g.createLinearGradient(0, 0, 128, 0), m = 64 * w;
    grad.addColorStop(0, 'rgba(255,240,215,0)'); grad.addColorStop(Math.max(0, 0.5 - m / 128), 'rgba(255,240,215,0)');
    grad.addColorStop(0.5, `rgba(255,240,215,${a.toFixed(3)})`);
    grad.addColorStop(Math.min(1, 0.5 + m / 128), 'rgba(255,240,215,0)'); grad.addColorStop(1, 'rgba(255,240,215,0)');
    g.fillStyle = grad; g.fillRect(0, y, 128, 1);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff, fog: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  mat.defines = { BANPO_RIGID: 1 };   // the group already stands on the terrain
  const L = 13, W = 6.5, zF = body.anchors.zF;
  const geo = new THREE.PlaneGeometry(W, L).rotateX(-Math.PI / 2).translate(0, 0.14, zF + L / 2 - 0.3);
  const fan = new THREE.Mesh(geo, mat);
  fan.name = 'headlamp glow'; fan.renderOrder = 3; fan.frustumCulled = false;
  // the glare on each lamp: a disc facing ahead, just in front of the lens (a Sprite would take the terrain twice:
  // js/banpo_relief.js lifts every sprite by the relief, and this group already stands on it)
  const gc = doc.createElement('canvas'); gc.width = gc.height = 64;
  const gg = gc.getContext('2d'), rg = gg.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,250,240,1)'); rg.addColorStop(0.15, 'rgba(255,245,225,0.55)'); rg.addColorStop(0.5, 'rgba(255,235,210,0.08)'); rg.addColorStop(1, 'rgba(255,235,210,0)');
  gg.fillStyle = rg; gg.fillRect(0, 0, 64, 64);
  const gtex = new THREE.CanvasTexture(gc); gtex.colorSpace = THREE.SRGBColorSpace;
  const gm = new THREE.MeshBasicMaterial({ map: gtex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  gm.defines = { BANPO_RIGID: 1 };
  const disc = new THREE.PlaneGeometry(0.75, 0.75);
  for (const h of body.anchors.head) {
    const m = new THREE.Mesh(disc, gm); m.position.set(h[0], h[1], h[2] - 0.1); m.name = 'headlamp glare'; m.renderOrder = 3;
    fan.add(m);
  }
  fan.userData.glare = gm;
  return fan;
}
