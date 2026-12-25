// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// The chase camera can reuse the selected walking figure in a seated
// pose. Until a player model is available the same crowd driver also
// covers first-person sessions and non-player vehicles.
import { crowdBatch } from '../crowd.js';

let seating;
const MODEL = 0;            // seoul-m01, or p56 with the fallback bundle
// Fallback cabin outfit for first-person arrivals and traffic.
// (tests/people-look.mjs checks the row's hair, skin and shoes)
export const DRESS_ROW = 17, JACKET = 0x22323d, JEANS = 0x31363e;

export function createDriverFigure(THREE) {
  const b = crowdBatch(THREE, MODEL, 1, { driver: true });
  // Seat anchor 84 cm above the floor, cushion at 26 cm. Leave the
  // head behind the wheel but clear of the headrest and roof.
  const modern = b.model.name === 'seoul-m01';
  const drop = modern ? 1.05 : 1.09, lean = modern ? -.06 : -.14, forward = modern ? .13 : .02;
  b.dress(0, DRESS_ROW, { shirt: JACKET, pants: JEANS });   // (look row 17 of this model: black hair, skin #e6c0a2, white shoes)
  b.play(0, 'sit', 0.3, 0.25);
  const mesh = b.mesh;
  mesh.name = 'driver'; mesh.frustumCulled = false; mesh.visible = false;
  mesh.userData.dynamic = true;
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), head = new THREE.Vector3();
  let car = null, driver, module;
  function release() {
    driver?.dispose();
    driver=null;
    mesh.count=1;
  }
  return {
    mesh,
    // car: the driven car (js/drive/vehicle.js) or null; show: the player's character is not standing in for him
    update(v, show, camera) {
      const seat = v?.seat;
      if (!seat || !show) { if (driver) release(); mesh.visible=false; return; }
      if (car !== v) {
        if (driver) release();
        car = v; v.group.add(mesh);
        M.makeTranslation(seat[0], seat[1] - drop, seat[2] + forward).multiply(R.makeRotationX(lean));
        if (modern) M.scale(new THREE.Vector3(.92, .92, .92));
        mesh.setMatrixAt(0, M); mesh.instanceMatrix.needsUpdate = true;
      }
      head.set(seat[0], seat[1], seat[2]).applyMatrix4(v.group.matrixWorld);
      mesh.visible = camera.position.distanceTo(head) > 1;
      // Do not load avatar code when merely passing a parked vehicle.
      if (!v.driven || v.patrol || !mesh.visible) return;
      if (module===undefined) {
        module=null;
        seating ??= import('../character/seated.js');
        seating.then(api=>{ module=api; }).catch(e=>console.warn('[driver] keeping seated fallback',e));
      }
      const actor=module?.fittedActors.get(v.group.parent);
      if (!actor) return;
      if (driver?.actor!==actor) {
        release();
        driver=module.seatActor(actor,v);
        mesh.add(driver.root);
        mesh.count=0;
      }
      driver.steer(v.controls?.steer);
    },
  };
}
