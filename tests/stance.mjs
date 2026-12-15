// Exercise the production rig, locomotion and foot planting before the stance layer.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeRig } from '../js/character/rig.js';
import { leadPose, leadFeet, restPose, fk } from '../js/character/lead-pose.js';
import { createStance } from '../js/character/stance.js';

const rig=makeRig(), b=rig.bones, g=new THREE.Group(), dt=1/60, sc=.962;
const stance=createStance(b);
const ch={heading:0,faceYaw:0,spec:{build:{height:sc}}}, s={phase:0,seed:.37,tread:false};
const pos=name=>{ const v=new THREE.Vector3(); fk(b[name],v,new THREE.Quaternion()); return v; };
function frame(opts={}) {
  const {speed=0,dirA=0,airborne=false,active=false}=opts;
  g.position.x+=Math.sin(dirA)*dt*speed;
  g.position.z+=Math.cos(dirA)*dt*speed;
  ch.moveIntent=speed;
  ch.jump=airborne;
  restPose(rig.list);
  leadPose(ch,s,b,{dt,g,sc,spd:speed,dirA,intent:speed});
  leadFeet(ch,s,b,g,dt,airborne?0:1);
  const y=pos('head').y, left=pos('footL'), right=pos('footR');
  const arm=pos('handR').sub(pos('upperarmR'));
  stance(dt,{phase:s.phase,...opts});
  for(const bone of rig.list) assert.ok(Math.abs(bone.quaternion.length()-1)<.0001,bone.name);
  if(active) assert.ok(arm.distanceTo(pos('handR').sub(pos('upperarmR')))<.0001,'preserve upper-body pose');
  return {drop:(y-pos('head').y)*sc,left,right};
}
for(let i=0;i<90;i++) frame();
for(const active of [false,true]) for(let i=1;i<=15;i++) {
  const crouch=i/15;
  const {drop,left,right}=frame({crouch,active});
  assert.ok(left.distanceTo(pos('footL'))<.002 && right.distanceTo(pos('footR'))<.002,'both shoes planted during crouch');
  assert.ok(Math.abs(drop-.46*crouch)<.046,'camera and head track the same stance');
  if(i===15) {
    assert.ok(Math.abs(drop-.46)<.001);
    for(const side of ['L','R']){
      const knee=pos('shin'+side), hip=pos('thigh'+side), ankle=pos('foot'+side);
      assert.ok(knee.z>hip.z+.25 && knee.z>ankle.z+.1,'knee bends forwards');
      const flex=knee.clone().sub(hip).angleTo(ankle.sub(knee));
      assert.ok(flex>1.45 && flex<2.35,'natural crouch');
    }
  }
}
for(const dirA of [0,Math.PI,Math.PI/2]) {
  let last, steps=0;
  for(let i=0;i<180;i++){
    frame({speed:1.68,crouch:1,dirA,active:true});
    const ankle=pos('footL'), world=ankle.clone().multiplyScalar(sc).add(g.position);
    if(i>60 && Math.abs(ankle.y-.085)<.0001 && world.distanceTo(last)<.002) steps++;
    last=world;
  }
  assert.ok(steps>42,'short steps stay planted through forward, reverse and sideways travel');
}
stance.reset();
for(let i=0;i<80;i++) frame();
for(let i=0;i<34;i++) {
  frame({airborne:true,vy:5.2-(i+1)*18*dt});
  if(i===16) assert.ok(Math.max(pos('footL').y,pos('footR').y)>.33,'driving knee rises at apex');
}
assert.ok(Math.max(pos('footL').y,pos('footR').y)<.11,'extend for landing');
let deepest=0, drop=0;
for(let i=0;i<24;i++){
  drop=frame().drop;
  deepest=Math.max(drop,deepest);
}
assert.ok(deepest>.1 && deepest<.17 && Math.abs(drop)<.001,'compress then settle on landing');
stance.reset();
assert.equal(frame().drop,0);
console.log('OK: 46 cm crouch, both heels planted, three travel directions, preserved arms, jump and landing');
