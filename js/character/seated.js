// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// A second pose of the fitted walking figure on the car's local axes.
// The seat, cushion and steering wheel follow js/cars/details.js.
import * as THREE from 'three';
import { CAR_SPECS, axleShift } from '../cars/specs.js';
import { COACHWORK_SECTIONS } from '../cars/coachwork-meshes.js';
import { makeRig } from './rig.js';
import { fingerBoneName, fingerQuats } from './fingers.js';
import { seatedMaterial } from './hero-mat.js';
export { fittedActors } from './hero.js';

const {Vector3,Quaternion,Matrix4}=THREE;
// Cabin details place the rim 40 mm below the belt at the cowl. New
// body styles carry the local belt correction in the third column of
// the existing Blender sections. Interpolate it once per seat change.
function rimHeight(spec) {
  const rows=COACHWORK_SECTIONS[spec.grille], x=2*spec.cowlZ/spec.L;
  const y=spec.cowlH-.04;
  if (!rows) return y;
  const k=rows.findIndex(row=>row[0]>=x);
  if (k<=0) return y;
  const a=rows[k-1], b=rows[k];
  return y+a[2]+(b[2]-a[2])*(x-a[0])/(b[0]-a[0]);
}

function driverArm(bones,side) {
  const sign=side==='L'?1:-1;
  const upper=bones['upperarm'+side], lower=bones['forearm'+side], hand=bones['hand'+side];
  const a=lower.position.length(), b=hand.position.length();
  const upperRest=lower.position.clone().normalize(), lowerRest=hand.position.clone().normalize();
  const parent=upper.parent.matrixWorld.clone().invert();
  const local=upper.parent.getWorldQuaternion(new Quaternion()).invert();
  const axis=new Vector3(), elbow=new Vector3(), back=new Quaternion(), inverse=new Quaternion(), palm=new THREE.Euler();
  // The elbow stays outboard of the ribs as each wrist follows the rim.
  return (target,angle)=>{
    axis.copy(target).applyMatrix4(parent).sub(upper.position);
    const d=THREE.MathUtils.clamp(axis.length(),.06,a+b-.001);
    axis.normalize();
    const along=(a*a-b*b+d*d)/(2*d);
    elbow.set(.69*sign,-1,-.12);
    elbow.addScaledVector(axis,-axis.dot(elbow)).setLength(Math.sqrt(Math.max(0,a*a-along*along)));
    elbow.addScaledVector(axis,along);
    axis.multiplyScalar(d).sub(elbow).normalize();
    upper.quaternion.setFromUnitVectors(upperRest,elbow.normalize());
    back.copy(upper.quaternion).invert();
    lower.quaternion.setFromUnitVectors(lowerRest,axis.applyQuaternion(back));
    back.premultiply(inverse.copy(lower.quaternion).invert());
    hand.quaternion.setFromEuler(palm.set(-1.582,-.17*sign,angle,'ZXY')).premultiply(local).premultiply(back);
  };
}

export function seatActor(actor,car) {
  const seat=car.seat, spec=CAR_SPECS[car.kind] ?? CAR_SPECS.car;
  const rig=makeRig(), b=rig.bones;
  const root=new THREE.Group(), id=new Matrix4(), materials=new Map();
  root.name='seated character';
  root.userData.dynamic=true;
  function material(m) {
    if(!materials.has(m)) materials.set(m,seatedMaterial(m));
    return materials.get(m);
  }
  // At chase-camera distance the middle mesh is sufficient. The fitted
  // skirt, sleeves and accessories belong to the same selected actor.
  for(const src of actor.hero.levels[1].g.children) {
    const mesh=new THREE.SkinnedMesh(src.geometry,material(src.material));
    mesh.name='seated '+src.name;
    mesh.frustumCulled=false;
    mesh.bind(rig.skeleton,id);
    root.add(mesh);
  }
  for(const bone of actor.rig.list) for(const src of bone.children) {
    if (!src.isMesh || !src.visible || !src.material.userData.hero) continue;
    const accessory=new THREE.Mesh(src.geometry,material(src.material));
    accessory.name='seated '+src.name;
    b[bone.name].add(accessory);
  }
  // Sit just above the cushion. The hip stays behind the knees and the
  // back follows the seat tilt. Leave room under the roof for headwear.
  const y=seat[1]-.435;
  const crown=actor.look.hat ? .865 : .812;
  const scale=THREE.MathUtils.clamp((spec.H-.058-y)/crown,.752,.895);
  root.scale.setScalar(scale);
  root.position.set(seat[0],y-.98*scale,seat[2]+.045);
  b.spine1.rotation.x=-.087;
  b.spine2.rotation.x=-.034;
  b.neck.rotation.x=.071;
  // A short footwell brings the feet under the knees. Raise the knees
  // proportionally so the heels stay just above the cabin floor.
  const space=spec.cowlZ+axleShift(spec)-seat[2];
  const tuck=.245*(1-THREE.MathUtils.smoothstep(space,.748,.866));
  const lift=(.48-.392/scale)/.43+.43*tuck;
  const sides=['L','R'];
  sides.forEach((side,i)=>{
    const sign=i?-1:1;
    b['thigh'+side].rotation.set(-1.611-.044*i-lift,.064*sign,.065*sign);
    b['shin'+side].rotation.x=1.085+.026*i+lift+tuck;
    b['foot'+side].rotation.x=.422-tuck;
    const pose=fingerQuats('wheel',sign);
    for(let k=0;k<15;k++) b[fingerBoneName(side,Math.floor(k/3),k%3)].quaternion.copy(pose[k]);
  });
  // Compute joint targets once in model coordinates before the vehicle
  // attaches to the pose. No world-space inversion is needed per frame.
  rig.root.updateMatrixWorld(true);
  const arms=sides.map(side=>driverArm(b,side)), target=new Vector3();
  root.add(rig.root);
  // The vehicle bake shifts its interior to the axle midpoint. Subtract
  // the palm length in model scale to solve for the wrist, not fingertips.
  const rimZ=spec.cowlZ+axleShift(spec)-.60, rimY=rimHeight(spec);
  let last;
  function steer(value=0) {
    if (last===value) return;
    last=value;
    const turn=.49*THREE.MathUtils.clamp(value,-1,1);
    b.head.rotation.set(.071,-turn*.30,-turn*.055);
    for (let i=0;i<2;i++) {
      const sign=i?-1:1, angle=turn+.53*sign, rise=.18*sign*Math.sin(angle);
      target.set(seat[0]+sign*(.18*Math.cos(angle)+.019),rimY+rise*.913,
        rimZ-.096*scale-rise*.408);
      arms[i](target.sub(root.position).divideScalar(scale),angle);
    }
  }
  steer();
  return {
    actor,root,steer,
    dispose() {
      root.removeFromParent();
      rig.skeleton.dispose();
      for (const m of materials.values()) m.dispose();
    },
  };
}
