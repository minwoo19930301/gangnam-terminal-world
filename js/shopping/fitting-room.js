import { fittingLights } from './product-view.js';
import * as THREE from 'three';
import { fullOutfit } from './wardrobe.js';
import { createAvatar } from '../character/index.js';

// Same skeleton, outfit materials and jewellery as the player, with an
// independent camera and a fixed idle pose. Render only on interaction.
let sharedRoom;
export function getFittingRoom() { return sharedRoom ??= createFittingRoom(); }

function createFittingRoom() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(23, 1, .01, 20);
  const avatar = createAvatar({ THREE, scene });
  avatar.fadeTo(1, 0);
  scene.add(fittingLights());

  const target = new THREE.Vector3();
  let height, angle, pitch;
  async function show(look, frame) {
    if (!await avatar.load(look)) throw new Error('캐릭터를 불러오지 못했어요.');
    avatar.update(0, { x:0, y:0, z:0, face:0, visible:true, camera });
    focus(frame);
  }
  function focus(frame) {
    angle = 0;
    pitch = .03;
    const bone = name => avatar.rig.bones[name].getWorldPosition(target);
    if (frame === 'jacket' && fullOutfit(avatar.state.look.jacketShape)) frame = 'full';
    switch (frame) {
      case 'face': case 'makeup': case 'complexion': case 'glasses': case 'earrings': case 'hairclip':
        bone('head').y += .03;
        if (frame === 'earrings') angle = 1.01;
        if (frame === 'hairclip') angle = 1.45;
        height = avatar.state.look.hat ? .455 : .405;
        break;
      case 'hat':
        bone('head').y += .04;
        height = .51;
        break;
      case 'necklace': case 'scarf':
        bone('spine3').y += .05;
        height = frame === 'scarf' ? .56 : .425;
        break;
      case 'watch': case 'bracelet': case 'ring':
        bone(frame === 'ring' ? 'fL20' : frame === 'watch' ? 'handL' : 'handR');
        target.y += frame === 'ring' ? -.02 : .035;
        angle = frame === 'bracelet' ? -1.25 : 1.6;
        height = frame === 'ring' ? .18 : .24;
        break;
      case 'shoes':
        target.set(0, .13, .04);
        height = .57;
        angle = .68;
        pitch = .32;
        break;
      case 'bottom':
        target.set(0, .55, 0);
        height = 1.23;
        break;
      case 'jacket':
        target.set(0, 1.2, 0);
        height = 1.06;
        break;
      default:
        target.set(0, .86, 0);
        height = 1.91;
    }
  }
  function draw(renderer, width, h) {
    camera.aspect = width / h;
    camera.updateProjectionMatrix();
    const distance = height / (2 * Math.tan(camera.fov * Math.PI / 360)) / Math.min(1, camera.aspect / .8);
    camera.position.set(Math.sin(angle), pitch, Math.cos(angle)).normalize().multiplyScalar(distance).add(target);
    camera.lookAt(target);
    renderer.render(scene, camera);
  }
  return { show, draw, focus, rotate:delta => { angle -= delta; } };
}
