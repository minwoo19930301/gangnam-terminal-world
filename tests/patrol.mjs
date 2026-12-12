// The scene and meshes run headlessly. tests/response-browser.mjs covers UI and audio.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPhysics } from '../js/physics.js';
import { relief } from '../js/banpo_relief.js';
import { createPatrol } from '../js/action/patrol.js';

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
const phys = createPhysics(), player = {x:0,y:.05,z:0,yaw:Math.PI/2};
const street = (a,b) => ({hw:'secondary',width:7,lanes:2,oneway:true,pts:[[a,-6],[b,-6]]});
const osm = {roads:[street(-80,-10),street(-10,80)]};
const traffic = {near:[]};
const patrol = createPatrol({scene,camera,phys,relief,player,osm,traffic,parked:()=>[patrol.car].filter(Boolean)});
function advance(seconds) {
  for (let i=0;i<seconds*60;i++) patrol.update(1/60);
}
function officer() { return scene.getObjectByName('현장 경찰관'); }

assert.equal(patrol.state,'idle');
patrol.notify();
const first = patrol.car;
assert.equal(patrol.state,'approaching');
assert.ok(first && first.x < -30,'the previous OSM segment is included');
advance(2);
assert.ok(first.x > -26 && first.x < -10 && first.speed>0);
const middle = first.x;
patrol.notify();
assert.equal(patrol.car,first);
assert.equal(first.x,middle,'a repeat does not restart the approach');
advance(4);
assert.equal(patrol.state,'arrived');
assert.ok(first.x > -10 && first.x < -4 && first.speed === 0);
assert.ok(officer()?.visible);
assert.equal(officer().material.defines.BANPO_RIGID,1,'apply terrain only once to officer');
assert.equal(first.ref.group.children[0].material.defines.BANPO_RIGID,1,'paint stays attached to vehicle');
advance(3);
const pose = new THREE.Matrix4();
officer().getMatrixAt(0,pose);
assert.ok(Math.hypot(pose.elements[12],pose.elements[14]) < 2.3);
advance(18);
assert.equal(patrol.state,'idle');
assert.equal(patrol.car,null);
assert.equal(patrol.position,null);
assert.equal(officer().visible,false);
assert.equal(first.ref.group.visible,false);

patrol.notify();
assert.equal(patrol.car.ref,first.ref,'the car is reused');
traffic.near.push({x:-24,z:-4.25,hw:1,hl:2.5,sh:1,ch:0});
advance(5);
assert.ok(patrol.car.x < -29,'a stopped car blocks the lane');
patrol.reset();
traffic.near.length = 0;

const floor = [[-25,-20],[-25,20],[25,20],[25,-20]];
phys.addCeiling(floor,3);
phys.addWall(-2,-20,-2,20,0,3);
patrol.notify();
assert.equal(patrol.state,'approaching');
assert.equal(patrol.car,null,'no vehicle inside');
assert.ok(patrol.position.x > -2 && patrol.position.length()>6,'a clear corridor on this side of the wall');
advance(5);
assert.equal(patrol.state,'arrived');
assert.ok(Math.hypot(patrol.position.x,patrol.position.z)<2.25);
patrol.reset();

phys.addSurface(floor,-5);
player.y = -5;
patrol.notify();
advance(2);
assert.ok(officer().visible);
assert.ok(Math.abs(patrol.position.y-relief(patrol.position.x,patrol.position.z)+5)<.01);
patrol.reset();
assert.equal(patrol.state,'idle');
console.log('OK: connected road, repeated response, nearby traffic, arrival, reuse, indoor walls and basement');
