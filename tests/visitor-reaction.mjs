// Run: node tests/visitor-reaction.mjs
// Test authored instances before any crowd disturbance, after compaction,
// during transfer to a walking batch and with no moving slots left.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPedestrians } from '../js/pedestrians.js';
import { visitorInstances } from '../js/visitors.js';
import { visitorView } from '../js/visitor-view.js';

const scene = new THREE.Scene(), relief = () => 1, attach = visitorView(THREE,scene,relief);
const camera = new THREE.PerspectiveCamera(90,2,.1,100);
camera.position.set(0,2,0);
const player = { x:0,y:0,z:0 }, down = [];
const pedestrians = createPedestrians({ THREE,scene,relief,count:0,
  onDown:w=>down.push(w),
  phys:{ support:()=>({ y:0 }), resolve(q) { if (q.x===0) q.x=1; } },
});
function add(people) {
  const [mesh] = visitorInstances(THREE, people, people.map((_,i)=>i));
  scene.add(mesh); attach(mesh);
  return mesh;
}
function step(n=1) {
  for (let i=0; i<n; i++) {
    pedestrians.update(.05, player, camera);
    scene.updateMatrixWorld();
    scene.onBeforeRender(null, scene, camera, null);
  }
}
function stationary(x,z=-6) {
  const results=[];
  pedestrians.visitStationary(w=>results.push(w), {x,y:2,z:0}, {x:0,y:0,z:Math.sign(z)}, Math.abs(z)+.5);
  assert.ok(results.every(w=>w.x===x && w.z===z), 'local query excludes adjacent slots');
  assert.ok(results.length<=1);
  return results[0];
}
// A visitor behind the camera is removed first. The seated visitor moves to
// draw index 0, while its original slot remains 1.
const standing = { x:0, y:0, z:-6, h:1.8, outfit:'shirt' };
const mesh = add([{...standing,z:6},{...standing,sit:true},
  ...Array.from({length:14},(_,i)=>({...standing,x:i+1}))]);
const original = mesh.instanceMatrix.array.slice();
step();
assert.equal(mesh.count,15);
const guest=stationary(1), seat=stationary(0);
assert.ok(guest.height>1.79 && seat.height>1.3 && seat.height<1.45);
pedestrians.react(seat,35); step();
assert.ok(mesh.instanceMatrix.array[5]<original[21], 'react in the original batch without moving the camera');
assert.equal(stationary(0).hp,65);
pedestrians.react(guest,40);
pedestrians.scatter(player);
assert.equal(pedestrians.walkers.length,12);
assert.equal(stationary(1),undefined,'one instance when transferred to walking');
const moving = pedestrians.walkers.find(w=>w.home===guest);
assert.equal(moving.hp,60,'first contact carried over to walking');
pedestrians.react(moving,60);
assert.ok(moving.down>0);
const overflow=stationary(14);
pedestrians.react(overflow,100);
pedestrians.react(seat,65);
pedestrians.react(seat,65);
assert.deepEqual(down,[moving,overflow,seat], 'once per visitor including a seated visitor and full moving batch');
assert.equal(stationary(0),undefined);
pedestrians.scatter(player);
step(9);
assert.ok(Math.abs(mesh.instanceMatrix.array[5])<.01, 'down pose remains visible during animation');
step(60);
assert.equal(mesh.count,1,'no duplicate or immediately respawned visitors');
assert.equal(stationary(14),undefined);
mesh.visible=false;
assert.equal(stationary(13),undefined);
mesh.visible=true;
// A streamed-in stand-alone instance is eligible without rebuilding old rows.
const late=add([{...standing,x:-3}]);
pedestrians.react(stationary(-3),100);
step(65);
assert.equal(late.count,0);
player.z=120;
camera.position.z=120;
step();
player.z=0;
camera.position.z=0;
step();
assert.equal(stationary(0).hp,100);
assert.equal(stationary(-3).hp,100);
assert.equal(mesh.count,15);
assert.deepEqual(mesh.instanceMatrix.array.slice(0,15*16),original.slice(16));
console.log('OK: stationary visitors, seating, crowd transfer, full capacity, pose, recovery and streamed instances');
