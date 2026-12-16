// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Rig coordinates and fk(): ./rig.js and ./lead-pose.js, LICENSES/GTA-Times-Square-MIT.txt.
// This layer solves the legs again after the captured stride and foot planting.
// Positions are in model metres (+Z forward), before placement on the terrain.
import { Vector3, Quaternion, Euler, MathUtils } from 'three';
import { fk } from './lead-pose.js';

const { smoothstep, clamp } = MathUtils;
const TAU = Math.PI*2, SCALE = .962;

export function createStance(b) {
  const legs = ['L','R'].map((side,i)=>({
    sign:i ? -1 : 1, thigh:b['thigh'+side], shin:b['shin'+side], foot:b['foot'+side],
    toe:b['toe'+side], upper:b['upperarm'+side], lower:b['forearm'+side],
    ankle:new Vector3(), shoe:new Quaternion(),
  }));
  const v = new Vector3(), t = new Vector3(), axis = new Vector3(), pole = new Vector3();
  const hip = new Vector3(), knee = new Vector3(), next = new Vector3();
  const q = new Quaternion(), inverse = new Quaternion(), chest = new Quaternion();
  const e = new Euler(0,0,0,'YXZ');

  // Solve the two rigid segments by intersecting their reach spheres. Use
  // the shoe heading as the bend plane so a sidestep turns both knees too.
  function placeLeg({thigh,shin,foot,ankle,shoe,sign}, weight, kneel) {
    fk(thigh,hip,q);
    const a = shin.position.length(), c = foot.position.length();
    axis.subVectors(ankle,hip);
    const len = axis.length();
    if (len<1e-6) return;
    axis.multiplyScalar(1/len);
    const d = clamp(len,.28,a+c-.0001);
    const along = (a*a-c*c+d*d)/(2*d);
    const out = Math.sqrt(Math.max(0,a*a-along*along));
    pole.set(sign*.17*(1-kneel),0,1).applyQuaternion(shoe);
    pole.y = 0;
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    // Keep the original knee direction as the correction eases in.
    v.copy(shin.position).applyQuaternion(q);
    t.copy(v).addScaledVector(axis,-axis.dot(v));
    if (t.lengthSq()>.0001 && t.dot(pole)>0) pole.lerp(t.normalize(),1-weight).normalize();
    knee.copy(hip).addScaledVector(axis,along).addScaledVector(pole,out);
    t.subVectors(knee,hip).normalize();
    q.premultiply(inverse.setFromUnitVectors(v.normalize(),t));
    thigh.quaternion.copy(inverse.copy(b.hips.quaternion).invert()).multiply(q);
    inverse.copy(q).invert();
    q.multiply(shin.quaternion);
    v.copy(foot.position).applyQuaternion(q).normalize();
    next.copy(hip).addScaledVector(axis,d).sub(knee).normalize();
    q.premultiply(chest.setFromUnitVectors(v,next));
    shin.quaternion.copy(inverse).multiply(q);
    foot.quaternion.copy(q.invert()).multiply(shoe);
  }

  let flight, landing, lastVy, impact, front, stride, footYaw, air;
  function reset() {
    flight = lastVy = impact = stride = footYaw = air = 0;
    landing = Infinity;
    front = 1;
  }
  reset();

  function apply(dt,{crouch=0,airborne=false,vy=0,speed=0,active=false,phase=0,dirA=0,soleRise}) {
    if (!airborne && flight) {
      impact = smoothstep(-lastVy,1.1,5.2);
      landing = 0;
    }
    if (airborne) {
      if (!flight) front = Math.cos(phase*TAU)>=0 ? 1 : -1;
      flight += dt;
      landing = Infinity;
    } else {
      flight = 0;
      landing += dt;
    }
    if (!airborne) vy = lastVy;
    else lastVy = vy;
    const low = smoothstep(crouch,0,1);
    const dip = impact * smoothstep(landing,0,.085)*(1-smoothstep(landing,.085,.31));
    // A long fall keeps the arms out even after the legs have extended.
    air = airborne ? smoothstep(flight,.01,.15) : air*Math.exp(-dt*24);
    if (air<.002) air=0;
    if (!(low || air || dip)) return;
    const bend = low + .33*dip*(1-low);
    const moving = smoothstep(speed,.1,1.8);
    // A standing walk's stride would bring the trailing knee down to the
    // pavement. Use shorter steps for the lowered pelvis. In the planted
    // half cycle each ankle travels exactly opposite the root motion.
    const travel = smoothstep(speed,.12,1.35);
    const walk = travel*low;
    const side = dirA>Math.PI/2 ? dirA-Math.PI : dirA< -Math.PI/2 ? dirA+Math.PI : dirA;
    footYaw += (side-footYaw)*(1-Math.exp(-dt*13));
    const lateral = Math.sin(footYaw), forward = Math.cos(footYaw);
    const length = 1.16;
    stride += dt*speed/(SCALE*length)*(Math.cos(dirA)<0 ? -1 : 1);
    stride -= Math.floor(stride);
    const tuck = 1-smoothstep(Math.abs(vy),.4,4.8);
    const still = (1-travel)*(1-air);
    const kneel = still*low;
    const lean = bend*(.65-.05*moving) - .34*kneel + .16*air;
    const weight = Math.min(1,3*(bend+air));
    for (const leg of legs) fk(leg.foot,leg.ankle,leg.shoe);

    // Sit back over the heels. The spine counterbalances this translation.
    // Keep the chest orientation of an active upper-body pose intact.
    fk(b.head,v,q);
    const headY = v.y;
    fk(b.spine3,v,chest);
    b.hips.rotateX(.29*lean);
    b.spine1.rotateX(.5*lean);
    b.spine2.rotateX(.21*lean);
    if (active) {
      fk(b.spine2,v,q);
      b.spine3.quaternion.copy(q.invert()).multiply(chest);
    } else {
      b.neck.rotateX(-.48*lean);
      b.head.rotateX(-.38*lean);
    }
    fk(b.head,v,q);
    b.hips.position.z -= (.165-.055*moving)*bend - .025*kneel;
    b.hips.position.y += headY-v.y - .46/SCALE*low - .14*dip*(1-low) - .04*air*tuck;
    b.hips.position.y += walk*(.017+.012*Math.cos((stride-.25)*2*TAU));
    if (kneel) {
      // The right knee centre sits 4 cm above the floor when the denim
      // touches it. Settle the hip there regardless of chest lean or idle sway.
      fk(b.thighR,hip,q);
      b.hips.position.y += still*smoothstep(crouch,.8,1)*(.454-hip.y);
    }
    for (let i=0; i<2; i++) {
      const leg = legs[i], {sign,ankle,shoe,upper,lower} = leg;
      if (walk) {
        const step = (stride+.5*i)%1, swing = Math.max(0,2*step-1);
        const lift = Math.sin(Math.PI*swing)**2;
        const z = length*(.25-step+smoothstep(swing,0,1)), x = .14*sign;
        const height = .085 + .10*lift + (soleRise?.[i]||0)/SCALE;
        ankle.lerp(t.set(x*forward+z*lateral,height,z*forward-x*lateral),walk);
        shoe.slerp(q.setFromEuler(e.set(.23*lift,footYaw+.1*sign,0)),walk);
      }
      if (kneel) {
        const rise = (soleRise?.[i]||0)/SCALE;
        if (i===0) {
          // Step forward first, placing the heel before the rear knee lands.
          const step = still*smoothstep(crouch,0,.45);
          ankle.lerp(t.set(.177,.085+rise,.235),step);
          ankle.y += .048*Math.sin(Math.PI*step);
          shoe.slerp(q.setFromEuler(e.set(0,.18,0)),step);
        } else {
          // Fold the trailing foot onto its toe box and keep the toe flat.
          const step = still*smoothstep(crouch,.45,1);
          const pitch = 1.26*step;
          ankle.lerp(t.set(-.148,.085+rise,-.448),step);
          const toe = leg.toe.position;
          ankle.y += toe.y*(1-Math.cos(pitch))+toe.z*Math.sin(pitch)+.046*Math.sin(Math.PI*step);
          shoe.slerp(q.setFromEuler(e.set(1.26,0,0)),step);
          leg.toe.quaternion.slerp(q.setFromEuler(e.set(-1.26,0,0)),step);
        }
      }
      const ahead = sign===front;
      if (air) {
        // The driving knee rises while the other leg finishes pushing off.
        // Extend both legs before the first descending foot contact.
        const push = 1-smoothstep(-vy,1,4.7);
        const lift = ahead ? .09*push+.235*tuck : .065*push+.115*tuck;
        const reach = ahead ? .055+.055*push+.14*tuck : -.07-.15*push-.14*tuck;
        ankle.lerp(t.set(.135*sign,.085+lift,reach),air);
        shoe.slerp(q.setFromEuler(e.set((ahead ? .14 : .48)*push,.08*sign,0)),air);
      }
      placeLeg(leg,weight,kneel);
      if (!active) {
        const sway = .18*moving*Math.cos(TAU*stride)*sign;
        upper.quaternion.slerp(q.setFromEuler(e.set(-.51+sway,-sign*.08,sign*.39)),bend);
        lower.quaternion.slerp(q.setFromEuler(e.set(-1.19-sway,0,-sign*.12)),bend);
        if (kneel) {
          upper.quaternion.slerp(q.setFromEuler(e.set(i ? -.1 : -.22,0,sign*(i ? .20 : .23))),kneel);
          lower.quaternion.slerp(q.setFromEuler(e.set(i ? -.46 : -1.31,0,-sign*.14)),kneel);
        }
        if (air) {
          upper.quaternion.slerp(q.setFromEuler(e.set(ahead ? .48 : -.83,0,sign*.39)),air);
          lower.quaternion.slerp(q.setFromEuler(e.set(ahead ? -.76 : -1.36,0,0)),air);
        }
      }
    }
  }
  apply.reset = reset;
  return apply;
}
