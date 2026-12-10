// Adapted from GTA-Times-Square by Patrick Sun (MIT): the driven-car object of src/vehicles/vehicle.js
// (pose, controls, fixed-step clock, wheel spin and steer). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The body is this repo's Blender fleet mesh (js/fleet.js), the same one the city traffic draws, so the
// drivable car looks like every other car on the street. Ground contact uses js/vehicle_ground.js, so
// the body pitches and rolls on the surveyed terrain exactly like the traffic does.
// Heights: car.pos.y is the local storey height of js/physics.js; the mesh and the camera add relief(x, z).
import { fleetInstances } from '../fleet.js';
import { wheelContacts } from '../vehicle_ground.js';
import { initPhysics, H_STEP } from './physics.js';
import { driveSpec } from './specs.js';

export function createDriveCar({ THREE, scene, phys, relief, sys, kind = 'car', color = 0xb0202a, x, y = 0, z, heading = 0, name = '차' }) {
  const spec = driveSpec(kind);
  const meshes = fleetInstances(THREE, kind, 1, { separateWheels: true });
  const [paint, trim, wheels] = meshes;
  wheels.count = 4;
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
  scene.add(group);

  const v = {
    name, kind, color, spec, group, pos: { x, y, z }, heading, speed: 0, vel: { x: 0, y: 0, z: 0 },
    controls: { throttle: 0, brake: 1, steer: 0, handbrake: true, analog: true },
    dims: { length: spec.L, height: spec.H, width: spec.W }, acc: 0,
  };
  initPhysics(v);
  { const f = sys.floorAt(x, z, y + 0.5); if (f) v.pos.y = f.y; }
  v.worldY = () => v.pos.y + relief(v.pos.x, v.pos.z);

  // advance the fixed-step physics by a frame's dt (a parked, stopped car is not stepped)
  v.update = (dt, driven) => {
    const moving = Math.abs(v.ph.vx) > 1e-3 || Math.abs(v.ph.vy) > 1e-3 || Math.abs(v.ph.r) > 1e-4;
    if (!driven && !moving) { v.acc = 0; return; }
    v.acc += Math.min(dt, 0.1);
    let n = 0;
    while (v.acc >= H_STEP && n++ < 24) { sys.step(v); v.acc -= H_STEP; }
  };

  // ---- drawing: body on the four wheel contacts, wheels turned and spun ------------------------------
  const contacts = [], up = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion(), yaw = new THREE.Quaternion();
  const M = new THREE.Matrix4(), W = new THREE.Matrix4(), T = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Matrix4();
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
    // the driver's left is +x in the car's own frame (it faces +z)
    const steer = v.ph.steer, spin = v.ph.spin, wr = spec.wr;
    for (let i = 0; i < 4; i++) {
      const left = i % 2 === 0, front = i >= 2;
      W.makeTranslation(left ? halfTrack : -halfTrack, 0, front ? halfBase : -halfBase);
      if (front) W.multiply(R.makeRotationY(steer));
      // the Blender tyre is the +x one (hub face outward); a half turn about Y makes the -x one, and its spin reverses
      if (!left) W.multiply(flip);
      W.multiply(T.makeTranslation(0, wr, 0)).multiply(S.makeRotationX(!left ? -spin : spin)).multiply(T.makeTranslation(0, -wr, 0));
      wheels.setMatrixAt(i, W);
    }
    wheels.instanceMatrix.needsUpdate = true;
  };
  v.render();
  v.dispose = () => { scene.remove(group); };
  return v;
}
