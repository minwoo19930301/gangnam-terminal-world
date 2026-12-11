// The driver of the player's car, seen through the glass from the chase camera. The player's own character dissolves
// at the door (js/main.js) and has no seated pose here; this is one of the crowd's people (js/crowd.js) in its seated
// pose, dressed like the player (assets/characters/minjun: black hair, light warm skin, a dark navy jacket, dark indigo
// jeans, white trainers), sat in the driver's seat (left, +x in the car's frame).
// It is a child of the car's group, so it pitches and rolls with the body; its material is rigid on the terrain like
// the car's. Hidden when the camera comes within a metre of the head (a chase camera pressed against a wall).
import { crowdBatch } from '../crowd.js';

const MODEL = 0;            // a man with short hair and a coat (assets/models/people: p56)
// the seated pose's origin below the seat anchor (js/cars/details.js: 0.84 m over the floor): its head top (1.33 m over
// the origin) clears the head restraint by a few centimetres, so the chase camera sees a head, and the hips (0.56 m)
// sit on the cushion
const DROP = 1.09;
const LEAN = -0.14;         // reclined with the seat back (radians about the car's x axis)
// the player's clothes: the mean of the jacket and jeans in assets/characters/minjun/minjun_cloth_albedo.jpg
// (tests/people-look.mjs checks the row's hair, skin and shoes)
export const DRESS_ROW = 17, JACKET = 0x232630, JEANS = 0x1e2540;

export function createDriverFigure(THREE) {
  const b = crowdBatch(THREE, MODEL, 1, { rigid: true });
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
        M.makeTranslation(seat[0], seat[1] - DROP, seat[2] + 0.02).multiply(R.makeRotationX(LEAN));
        mesh.setMatrixAt(0, M); mesh.instanceMatrix.needsUpdate = true;
      }
      head.set(seat[0], seat[1], seat[2]).applyMatrix4(v.group.matrixWorld);
      mesh.visible = camera.position.distanceTo(head) > 1;
    },
  };
}
