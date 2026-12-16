// The scene and meshes run headlessly. tests/response-browser.mjs covers UI and audio.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPhysics } from '../js/physics.js';
import { relief } from '../js/banpo_relief.js';
import { createActionWorld } from '../js/action/world.js';
import { createPatrol } from '../js/action/patrol.js';
import { createDriveWorld } from '../js/drive/world.js';
import { prepareCrowdRun } from '../js/crowd.js';
import { boxDist } from '../js/traffic-react.js';

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
const phys = createPhysics(), player = {x:0,y:.05,z:0,yaw:Math.PI/2};
const street = (a,b) => ({hw:'secondary',width:7,lanes:2,oneway:true,pts:[[a,-6],[b,-6]]});
const osm = {roads:[street(-80,-10),street(-10,80)]};
const traffic = {near:[]};
const driveSys = createDriveWorld(phys);
let steps = 0;
const originalStep = driveSys.step;
driveSys.step = v => { steps++; originalStep(v); };
let contacts = 0, enabled = false;
const patrol = createPatrol({onContact:()=>contacts++, canStrike:()=>enabled, scene,camera,phys,relief,player,osm,traffic,driveSys,parked:()=>patrol.cars});
function advance(seconds) {
  for (let i=0;i<seconds*60;i++) patrol.update(1/60);
}
function officer() { return scene.getObjectByName('현장 경찰관'); }
const gap = () => Math.hypot(player.x-patrol.officer.x,player.z-patrol.officer.z);

assert.equal(patrol.state,'idle');
patrol.notify();
const first = patrol.car;
assert.equal(patrol.state,'approaching');
assert.equal(patrol.availableCar,first.ref,'the moving vehicle is available');
assert.ok(first && first.x < -30,'the previous OSM segment is included');
advance(2);
assert.ok(first.x > -26 && first.x < -10 && first.speed>0);
const middle = first.x;
patrol.notify();
assert.equal(patrol.car,first);
assert.equal(first.x,middle,'a repeat does not restart the approach');
advance(4);
assert.equal(patrol.state,'pursuing');
assert.equal(patrol.availableCar,first.ref);
assert.ok(first.x > -10 && first.x < -4 && first.speed === 0);
assert.ok(officer()?.visible);
for (const attr of Object.values(officer().geometry.attributes)) {
  if (!attr.isInstancedBufferAttribute) assert.equal(attr.count,officer().geometry.attributes.position.count);
}
assert.equal(officer().material.defines.BANPO_RIGID,1,'apply terrain only once to officer');
assert.equal(first.ref.group.children[0].material.defines.BANPO_RIGID,1,'paint stays attached to vehicle');
advance(3);
const pose = new THREE.Matrix4();
officer().getMatrixAt(0,pose);
assert.ok(Math.hypot(pose.elements[12],pose.elements[14]) < 2.3);
const clip = await prepareCrowdRun(THREE);
player.x += 12;
advance(.9);
assert.equal(patrol.officer.clip,'run');
assert.equal(officer().geometry.attributes.crowdAnim.getX(0),clip.start*100+clip.frames);
const phase = patrol.officer.phase;
advance(.1);
assert.notEqual(patrol.officer.phase,phase);
advance(3);
assert.ok(gap()<1.5,'pursues the new position after arrival');
assert.equal(patrol.officer.clip,'idle');
for (let i=0;i<15*60;i++) {
  player.z += 4/60;
  patrol.update(1/60);
}
assert.ok(gap()<3,'ongoing pursuit outlives the old incident timeout');
player.z += 120;
advance(6);
assert.equal(patrol.state,'idle');
assert.equal(patrol.car,null);
assert.equal(patrol.position,null);
assert.equal(officer().visible,false);
assert.equal(first.ref.group.visible,false);

Object.assign(player,{x:0,z:0});
patrol.notify();
assert.equal(patrol.car.ref,first.ref,'the car is reused');
traffic.near.push({x:-24,z:-4.25,hw:1,hl:2.5,sh:1,ch:0});
for (let i=0;i<5*60 && !patrol.officer;i++) patrol.update(1/60);
assert.ok(patrol.car.x < -29,'a stopped car blocks the lane');
const stopped = patrol.availableCar;
assert.equal(stopped,first.ref);
assert.equal(stopped.group.getObjectByName('driver'),undefined,'driver has exited');
const paint = stopped.group.children[0].material;
const position = {...stopped.pos};
assert.equal(patrol.takeCar(stopped),true);
assert.equal(patrol.takeCar(stopped),false,'only one handoff');
assert.equal(patrol.car,null);
assert.equal(patrol.availableCar,null);
assert.equal(stopped.group.parent,scene);
assert.equal(stopped.patrol,true);
assert.equal(stopped.group.children[0].material,paint);
assert.deepEqual(stopped.pos,position);
assert.equal(steps,0);
Object.assign(stopped.controls,{throttle:1,brake:0,handbrake:false});
stopped.update(.1,true);
stopped.render();
stopped.patrolLights(1,camera);
assert.ok(steps>0 && stopped.speed>0,'vehicle uses the live driving physics after handoff');
const before = gap();
for (let i=0;i<7*60;i++) {
  patrol.update(1/60);
  assert.ok(boxDist(patrol.officer.x,patrol.officer.z,traffic.near[0])>.4,'path respects other cars');
}
assert.ok(gap()<before-18,'officer continues pursuit after takeover');
patrol.reset();
assert.ok(stopped.group.visible && stopped.group.parent===scene,'reset leaves the claimed car alone');
traffic.near.length = 0;
patrol.notify();
assert.notEqual(patrol.car.ref,stopped,'next incident has a separate vehicle');
const moving=patrol.availableCar, speed=patrol.car.speed;
assert.ok(speed>0 && patrol.takeCar(moving));
assert.equal(moving.speed,speed);
assert.equal(moving.ph.vx,speed);
assert.equal(patrol.car,null);
assert.ok(patrol.officer && patrol.state==='pursuing');
patrol.reset();

// Sustained pressure grows the group, running away gradually disperses it.
patrol.notify();
const unit = patrol.car;
assert.ok(unit.ref.group.getObjectByName('driver'));
assert.ok(unit.ref.group.getObjectByName('passenger'));
const exits = [];
for (let i=0;i<23*60;i++) {
  patrol.update(1/60);
  if (i===6*60) {
    assert.equal(patrol.count,1);
    assert.equal(unit.ref.group.getObjectByName('driver'),undefined);
    assert.ok(unit.ref.group.getObjectByName('passenger'));
  }
  if (i===9*60) {
    assert.equal(patrol.count,2);
    assert.equal(unit.ref.group.getObjectByName('passenger'),undefined);
  }
  if (i===16*60) {
    assert.equal(patrol.count,2,'wait for the next patrol car');
    assert.ok(patrol.incoming.speed>0);
    assert.notEqual(patrol.incoming.ref,unit.ref);
  }
  if (patrol.count>exits.length) {
    const p = patrol.officers.at(-1);
    const car = patrol.cars.find(b=>boxDist(p.x,p.z,b)<.8);
    assert.ok(car && !car.speed,'occupants only step out beside a stopped car');
    exits.push([patrol.cars.indexOf(car), Math.sign((p.x-car.x)*car.ch-(p.z-car.z)*car.sh)]);
  }
}
assert.deepEqual(exits,[[0,1],[0,-1],[1,1],[1,-1]],'one officer per front door, two per car');
assert.equal(patrol.count,4);
assert.equal(patrol.cars.length,2);
const backup = patrol.cars[1];
assert.ok(backup.x < unit.x-6,'on a single lane the next car queues behind the first');
const crowd = patrol.officers;
for (const a of crowd) for (const b of crowd) if (a!==b) {
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.65,'the squad is not stacked in the same place');
}
const sizes = [patrol.count];
let fastest = 0, tired = false;
for (let i=0;i<20*60;i++) {
  player.z+=7/60;
  patrol.update(1/60);
  for (const p of patrol.officers) fastest = Math.max(fastest,p.speed);
  if (patrol.tired) tired=true;
  if (patrol.count!==sizes.at(-1)) sizes.push(patrol.count);
}
assert.ok(tired && fastest<=5.21 && fastest>4.5);
assert.deepEqual(sizes,[4,3,2,1,0]);
assert.equal(patrol.state,'idle');
assert.equal(patrol.cars.length,0);
assert.ok(!unit.ref.group.visible && !backup.ref.group.visible);

// Repeat notifications and losses cannot refill an empty vehicle.
Object.assign(player,{x:0,z:0});
patrol.notify();
advance(9);
const empty = patrol.car;
patrol.react(100);
for (let i=0;i<3*60;i++) { patrol.notify(); patrol.update(1/60); }
assert.equal(patrol.count,1);
assert.equal(patrol.cars.length,2);
assert.notEqual(patrol.incoming.ref,empty.ref);
advance(5);
assert.equal(patrol.count,3);
const replacement = patrol.cars[1];
Object.assign(player,{x:replacement.x,z:replacement.z+1.55});
assert.equal(patrol.availableCar,replacement.ref,'the second vehicle can also be claimed');
assert.ok(patrol.takeCar(replacement.ref));
assert.equal(patrol.count,3,'no extra crew from a claimed empty car');
assert.equal(patrol.car,empty);
patrol.reset();
assert.ok(replacement.ref.group.visible && !empty.ref.group.visible);

Object.assign(player,{x:0,z:0});
traffic.near.push({x:-22,z:-4.25,hw:1.5,hl:40,sh:1,ch:0});
patrol.notify();
advance(1);
assert.equal(patrol.count,0,'never materialize an officer outdoors while traffic blocks the car');
traffic.near.length=0;
advance(1);
assert.ok(patrol.car && patrol.state==='approaching','a cleared lane now permits a visible car');
patrol.reset();

// A closed lane immediately after dispatch cannot unload a crew at the spawn.
patrol.notify();
const queued = patrol.car;
traffic.near.push({x:queued.x+3,z:queued.z,hw:1,hl:2.5,sh:1,ch:0});
advance(1);
assert.equal(patrol.count,0);
assert.equal(queued.seats.length,2);
traffic.near.length=0;
advance(6);
assert.ok(patrol.officer && queued.x > -10);
patrol.reset();

// Interior-only scenes render fragments of the surrounding street. They
// cannot use those lanes to dispatch a car onto a shop floor or basement.
const floor = [[-80,-20],[-80,20],[80,20],[80,-20]];
const indoor = createPhysics();
indoor.addCeiling(floor,3);
indoor.addSurface(floor,-5);
const building = createPatrol({scene:new THREE.Scene(),camera,phys:indoor,relief,player,osm,isInterior:true});
for (const y of [0,-5]) {
  player.y = y;
  building.notify();
  building.update(1);
  assert.equal(building.count,0);
  assert.equal(building.cars.length,0);
  assert.equal(building.state,'idle');
  assert.equal(building.position,null);
}
patrol.notify();
assert.equal(patrol.state,'idle','underground floor in the combined map');
// Even when the driving system isn't installed, a raised street with an
// overhead canopy must dispatch real cars, never a foot-only reinforcement.
const raised = createPhysics();
raised.addSurface(floor,3);
raised.addCeiling(floor,7);
const elevated = createPatrol({scene:new THREE.Scene(),camera,phys:raised,relief,player,osm});
Object.assign(player,{x:0,y:3,z:0});
elevated.notify();
assert.equal(elevated.state,'approaching');
assert.equal(elevated.count,0);
assert.ok(elevated.incoming.ref.group.visible);
assert.ok(Math.abs(elevated.incoming.ref.pos.y-3)<.05);
const arrived = new Set(), stoppedAt = new Map();
for (let i=0;i<23*60;i++) {
  elevated.update(1/60);
  for (const unit of elevated.cars) if (!unit.speed && !stoppedAt.has(unit)) stoppedAt.set(unit,i);
  for (const p of elevated.officers) if (!arrived.has(p)) {
    const unit = elevated.cars.find(u=>boxDist(p.x,p.z,u)<.8);
    assert.ok(unit && !unit.speed && unit.ref.group.visible && unit.ref.group.parent.visible);
    assert.ok(unit.lane.t-unit.lane.start>=5 && Math.abs(p.y-3)<.01);
    assert.ok(i-stoppedAt.get(unit)>=24,'wait at the door before exiting');
    arrived.add(p);
  }
}
assert.equal(arrived.size,4);
assert.equal(elevated.cars.length,2);
elevated.reset();

// A jump should not dispatch a car in midair, and open ground without a road
// should stay idle even if the player is under cover.
Object.assign(player,{x:0,y:1.35,z:0});
phys.addCeiling(floor,4);
patrol.notify();
assert.ok(patrol.car && patrol.car.ref.pos.y<.05);
assert.equal(patrol.count,0);
patrol.reset();
Object.assign(player,{x:0,y:0,z:100});
patrol.notify();
advance(10);
assert.equal(patrol.state,'idle');
assert.equal(patrol.officer,null);
assert.equal(patrol.position,null);

// Detours and close interactions still work after leaving a car.
Object.assign(player,{x:0,y:0,z:0});
patrol.notify();
advance(8);
assert.equal(patrol.state,'pursuing');
assert.ok(Math.hypot(patrol.position.x,patrol.position.z)<2.25);
phys.addWall(3,-4,3,4,0,3);
player.x = 11;
let detoured = false;
for (let i=0;i<6*60;i++) {
  const previous = patrol.position.clone();
  patrol.update(1/60);
  const {x,z} = patrol.officer;
  assert.ok(Math.hypot(previous.x-x,previous.z-z)<=5.61/60,'no teleporting around a wall');
  if (Math.abs(x-3)<.35) {
    assert.ok(Math.abs(z)>4,'walked around the wall end');
    detoured = true;
  }
}
assert.ok(detoured && gap()<1.5,'finds a route even when the first steps lead away from the target');
assert.equal(contacts,0);
enabled = true;
advance(2);
assert.ok(contacts > 0, 'contact on the same floor');
patrol.reset();
Object.assign(player,{x:0,y:0,z:0});
patrol.notify();
advance(7);
assert.equal(patrol.count,1);
const {cast} = createActionWorld({sweep:(_from,_dir,d)=>d,relief,parked:()=>[],response:patrol});
const person = patrol.officer;
const origin = patrol.position.clone().add(new THREE.Vector3(0,1.15,-1));
const forward = new THREE.Vector3(0,0,1);
assert.equal(cast(origin,forward,2).walker,person);
patrol.react(60);
assert.equal(person.hp,40);
patrol.react(50);
assert.equal(patrol.state,'down');
assert.equal(cast(origin,forward,2).walker,null);
const atFall = contacts;
advance(.6);
assert.equal(person.fall,1);
assert.equal(contacts,atFall);
advance(8);
assert.equal(patrol.state,'pursuing');
assert.ok(patrol.count>=2,'backup after a fallen officer');
assert.ok(!patrol.officers.includes(person));
const second = patrol.officers[1];
patrol.react(100,second);
assert.equal(second.alive,false);
assert.ok(patrol.officer.alive);
assert.equal(patrol.state,'pursuing');
patrol.reset();
assert.equal(patrol.count,0);
console.log('OK: approach, finite crews, reinforcements, detours, transfer, escalation, fatigue, lane retries, reset, raised streets, canopy, no carless indoor dispatch');
