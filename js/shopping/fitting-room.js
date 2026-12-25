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
  // Keep the shop lighting, with softer fill on the eye sockets, soles
  // and the dark side of the face when rotating through the view.
  scene.add(fittingLights(),new THREE.HemisphereLight(0xf2f7ff,0xffe5d5,.67));

  const target = new THREE.Vector3();
  let height, angle, pitch, span;
  async function show(look, frame) {
    if (!await avatar.load(look)) throw new Error('캐릭터를 불러오지 못했어요.');
    focus(frame);
  }
  function focus(frame) {
    if (!avatar.loaded) return;
    // Repose from the capture for every selection. Camera buttons and
    // previews must not accumulate turns in the wrists, spine or head.
    avatar.still();
    avatar.update(0,{x:0,y:0,z:0,face:0,visible:true,camera});
    angle=0;
    pitch=.02;
    span=.35;
    const b=avatar.rig.bones, sign=avatar.state.look.female ? 1 : -1;
    const wrist=['bracelet','watch','ring'].includes(frame);
    if (wrist) {
      const side=frame==='bracelet'?'R':'L', arm=side==='L'?1:-1;
      b['upperarm'+side].rotateZ(.14*arm);
      b['forearm'+side].rotateX(-.24);
      b['hand'+side].rotateX(.105);
    } else if (frame==='full' || frame==='face') {
      // Relax the shoulders a little and meet the lens at a slight angle.
      b.spine2.rotateY(.069*sign);
      b.neck.rotateY(-.055*sign);
      b.head.rotateZ(.024*sign);
    }
    avatar.group.updateMatrixWorld(true);
    const bone = name => avatar.rig.bones[name].getWorldPosition(target);
    if (frame === 'jacket' && fullOutfit(avatar.state.look.jacketShape)) frame = 'full';
    switch (frame) {
      case 'face': case 'makeup': case 'complexion': case 'glasses': case 'earrings': case 'hairclip':
        bone('head').y += .029;
        if (frame==='face') angle=.055*sign;
        if (frame === 'earrings') angle = 1.01;
        if (frame === 'hairclip') angle = 1.45;
        height = avatar.state.look.hat ? .45 : frame==='makeup' || frame==='complexion' ? .324 : .388;
        span=.297;
        break;
      case 'hat':
        bone('head').y += .04;
        height = .48;
        span=.39;
        break;
      case 'necklace': case 'scarf':
        bone('spine3').y += .05;
        height = frame === 'scarf' ? .52 : .396;
        span=.29;
        break;
      case 'watch': case 'bracelet': case 'ring':
        bone(frame === 'ring' ? 'fL20' : frame === 'watch' ? 'handL' : 'handR');
        target.y += frame === 'ring' ? -.019 : .022;
        angle = frame === 'bracelet' ? -1.32 : frame==='ring' ? 1.38 : 1.61;
        height = frame === 'ring' ? .159 : .199;
        span=.15;
        break;
      case 'shoes':
        target.set(0, .13, .04);
        height = .493;
        span=.472;
        angle = .68;
        pitch = .32;
        break;
      case 'bottom':
        target.set(0, .55, 0);
        height = 1.17;
        span=.694;
        break;
      case 'jacket':
        target.set(0,1.195,0);
        height=1.165;
        span=.71;
        break;
      default:
        target.set(0,.865,0);
        height=1.89;
        span=.75;
        angle=.12*sign;
    }
  }
  function draw(renderer, width, h) {
    camera.aspect = width / h;
    camera.updateProjectionMatrix();
    const distance = Math.max(height,span/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360));
    camera.position.set(Math.sin(angle), pitch, Math.cos(angle)).normalize().multiplyScalar(distance).add(target);
    camera.lookAt(target);
    renderer.render(scene, camera);
  }
  return { show, draw, focus, rotate:delta => { angle -= delta; } };
}
