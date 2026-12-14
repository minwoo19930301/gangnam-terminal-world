// The driver of the player's car, seen through the glass from the chase camera. The player's own character dissolves
// at the door (js/main.js) and has no seated pose here; this is one of the crowd's people (js/crowd.js) in its seated
// pose, dressed like the player (assets/characters/minjun: black hair, light warm skin, a dark teal jacket, charcoal
// jeans, grey trainers), sat in the driver's seat (left, +x in the car's frame).
// It is a child of the car's group, so it pitches and rolls with the body; its material is rigid on the terrain like
// the car's. Hidden when the camera comes within a metre of the head (a chase camera pressed against a wall).
import { crowdBatch } from '../crowd.js';

const MODEL = 0;            // seoul-m01, or p56 with the fallback bundle
// the player's clothes: matching the jacket and denim swatches in assets/characters/minjun/minjun_cloth_albedo.jpg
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
  let car = null;
  return {
    mesh,
    // car: the driven car (js/drive/vehicle.js) or null; show: the player's character is not standing in for him
    update(v, show, camera) {
      const seat = v?.seat;
      if (!seat || !show) { mesh.visible = false; return; }
      if (car !== v) {
        car = v; v.group.add(mesh);
        M.makeTranslation(seat[0], seat[1] - drop, seat[2] + forward).multiply(R.makeRotationX(lean));
        if (modern) M.scale(new THREE.Vector3(.92, .92, .92));
        mesh.setMatrixAt(0, M); mesh.instanceMatrix.needsUpdate = true;
      }
      head.set(seat[0], seat[1], seat[2]).applyMatrix4(v.group.matrixWorld);
      mesh.visible = camera.position.distanceTo(head) > 1;
    },
  };
}
