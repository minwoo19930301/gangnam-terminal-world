// The presentation clock follows Patrick Sun's src/game/downed.js (MIT,
// LICENSES/GTA-Times-Square-MIT.txt). This pose and camera use the local rig
// and the walker's collision sweep. Neither moves the actual player.
import { Vector3, MathUtils } from 'three';
const { smoothstep } = MathUtils;

export function collapseShot({ avatar, camera, player, relief, phys, boom }) {
  const { group, rig, hero } = avatar;
  const start = camera.position.clone(), startRotation = camera.quaternion.clone();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const face = group.rotation.y;
  const origin = group.position.clone(), pivot = new Vector3(), arm = new Vector3();
  const floor = phys.support(player.x, player.z, player.y + .1);
  if (floor.s) origin.y = floor.y + relief(player.x,player.z);
  // Keep the exact running, aiming or kneeling pose for the start of the blend.
  const pose = rig.list.filter(b => !/^[ft][LR]\d/.test(b.name)).map(b =>
    [b, b.position.clone(), b.quaternion.clone()]);
  const b = rig.bones;
  const support = [[b.toeL,.03],[b.toeR,.03],[b.footL,.065],[b.footR,.065],
    [b.shinL,.068],[b.shinR,.068],[b.thighL,.092],[b.thighR,.092],
    [b.upperarmL,.062],[b.upperarmR,.062],[b.forearmL,.054],[b.forearmR,.054],
    [b.handL,.038],[b.handR,.038],[b.head,.108]];
  // The body can fold either way at a wall. Use the side with room for the shoulder.
  pivot.set(player.x,origin.y+.65,player.z);
  arm.set(Math.cos(face),0,-Math.sin(face));
  const left = boom.sweep(pivot,arm,1.5), right = boom.sweep(pivot,arm.negate(),1.5);
  const side = left >= right ? 1 : -1;
  const lower = side === 1 ? 'L' : 'R';
  return (time, dt) => {
    const tuck = smoothstep(time,.04,.62), tip = smoothstep(time,.32,1.56);
    const brace = smoothstep(time,.18,1.03), settle = smoothstep(time,1.28,1.9);
    const bend = tuck-.54*settle;
    // Evaluate from the frozen pose each frame, not the preceding frame's rotations.
    for (const [bone, offset, rotation] of pose) {
      bone.position.copy(offset).lerp(bone.userData.rest,tuck);
      bone.quaternion.identity().slerp(rotation,1-tuck);
    }
    b.spine1.rotateX(.38*bend);
    b.spine2.rotateZ(side*(-.25*tuck + .39*settle));
    b.spine3.rotateY(.22*side*brace);
    b.neck.rotateX(.28*bend);
    b.neck.rotateZ(-side*.64*settle);
    b.head.rotateZ(-side*.29*settle);
    for (const name of ['L','R']) {
      const under = name === lower;
      const knee = (under ? 1.58 : 1.18)*tuck - (under ? .99 : .05)*settle;
      b['thigh'+name].rotateX(-knee*.6);
      b['thigh'+name].rotateZ(side*(under ? 0 : .18)*settle);
      b['shin'+name].rotateX(knee);
      b['foot'+name].rotateX(-knee*.4);
      b['upperarm'+name].rotateX(under ? -1.62*brace : -.34*tuck-.55*settle);
      b['upperarm'+name].rotateZ(side*(under ? -.38*brace+.13*settle : -.59*brace+1.29*settle));
      b['forearm'+name].rotateX(under ? -.36*brace : -1.02*tuck);
      if (!under) b['forearm'+name].rotateZ(side*.36*settle);
    }
    group.position.copy(origin);
    group.rotation.set(0, face, -side*tip*Math.PI*.5, 'YXZ');
    group.visible = true;
    group.updateMatrixWorld(true);
    // Plant the lowest shoe, knee or shoulder on the supporting surface, even on a slope.
    let lift = -Infinity;
    for (const [bone,radius] of support) {
      const m = bone.matrixWorld.elements;
      const ground = phys.support(m[12],m[14],floor.y+.28);
      if (ground.s) lift = Math.max(lift,ground.y+relief(m[12],m[14])+radius-m[13]);
    }
    if (Number.isFinite(lift)) group.position.y += lift*tuck;
    group.updateMatrixWorld(true);

    // Drift over the hips while leaving space above the body for the title.
    const follow = reduced ? 1 : smoothstep(time,0,1.95);
    const rise = reduced ? 0 : smoothstep(time,1.15,7);
    pivot.setFromMatrixPosition(b.hips.matrixWorld);
    pivot.y = Math.max(pivot.y,origin.y+.56);
    const yaw = player.yaw + .25 - rise*.65;
    const distance = 2.25 - rise*.95;
    arm.set(Math.sin(yaw)*distance,1.77+1.18*rise,Math.cos(yaw)*distance);
    if (camera.aspect<1) arm.multiplyScalar(Math.min(1.62,1/camera.aspect));
    arm.add(pivot).lerp(start,1-follow).sub(pivot);
    const len = arm.length();
    arm.normalize();
    camera.position.copy(pivot).addScaledVector(arm,boom.placeOutside(pivot,arm,len,.2,dt));
    camera.lookAt(pivot);
    camera.quaternion.slerp(startRotation,1-follow);
    hero.update(dt,camera.position,camera.position.distanceTo(group.position),floor.s,floor.y);
  };
}
