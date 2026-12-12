// Run: node tests/crowd-reaction.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { prepareCrowdRun } from '../js/crowd.js';
import { createPedestrians } from '../js/pedestrians.js';
import { visitorInstances } from '../js/visitors.js';
import { visitorView } from '../js/visitor-view.js';

const scene = new THREE.Scene(), attach = visitorView(THREE, scene, () => 0);
const camera = new THREE.PerspectiveCamera(85, 2, .1, 200);
camera.position.set(0, 1.65, 0);
function draw(direction = -1) {
  camera.lookAt(0, 1.65, direction);
  camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  scene.onBeforeRender(null, scene, camera, null);
}
// Seven visitors in one compacted batch, one in a small batch. A distant
// visitor, a visitor on another floor and one inside a booth stay in place.
const people = [-5, -2.5, 0, 2.5, 5, 7.5, 10].map(x => ({ x, y: 0, z: -5, outfit: 'shirt', rotY: 0 }));
people[4].y = 5;
people[5].z = -38;
people.push({ x: 0, y: 0, z: 5, sit: true, outfit: 'knit', shirt: 0x91adaf });
const batches = visitorInstances(THREE, people, people.map((_, i) => i));
for (const b of batches) { scene.add(b); attach(b); }
const original = batches.map(b => b.instanceMatrix.array.slice());
const phys = {
  support: () => ({ y: 0 }),
  resolve(p) {
    if (p.z < -10) p.z = -10;   // back wall, the escape must turn
    if (p.x > 9 && p.x < 11 && Math.abs(p.z + 5) < 1) p.x = 9;
  },
};
const peds = createPedestrians({ THREE, scene, phys, count: 6 });
const player = { x: 0, y: 0, z: 0 };
const step = n => { for (let i = 0; i < n; i++) peds.update(.05, player, camera); };
draw();
step(1);
const pool = peds.walkers.length;
const walker = peds.walkers.find(w => w.alive);
for (const w of peds.walkers) { w.alive = w === walker; w.wait = 100; }
Object.assign(walker, { x: 4, y: 0, z: 0, facing: -Math.PI/2, heading: -Math.PI/2, waitCar: 1 });
assert.deepEqual(peds.scatter(player), { count: 6, nearest: 4 });
const run = await prepareCrowdRun(THREE);
assert.ok(run.frames > 20 && run.frames < 100 && run.stride > 2);
draw();
assert.deepEqual(batches.map(b => b.count), [3, 0], 'no duplicate visitors at their original positions');
draw(1); draw();
assert.deepEqual(batches.map(b => b.count), [3, 0], 'turning around keeps the same visitors hidden');
step(20);
assert.ok(walker.x > 6 && walker.clip === 'run', 'turn and take off');
assert.equal(walker.anim[0], run.start * 100 + run.frames, 'the instanced rig is playing the run');
const guest = peds.walkers.find(w => w.home && w.home.x === 0 && w.home.z < 0);
assert.ok(guest.z < -7);
const t = walker.flee;
peds.scatter(player);
assert.equal(peds.walkers.length, pool + 5, 'repeated alarm does not duplicate guests');
assert.ok(walker.flee >= t && peds.stats().fleeing === 6);
step(65);
assert.ok(guest.z >= -10.02 && Math.abs(guest.x) > 2, 'turn along the wall');
assert.ok(walker.x > 15, 'sustain the escape');
step(130);
assert.equal(peds.stats().fleeing, 0, 'resume ordinary walking');
player.z = 120; step(1); draw();
assert.equal(peds.walkers.length, pool);
for (const [i, b] of batches.entries()) {
  assert.deepEqual(b.instanceMatrix.array, original[i], 'return to the original seats and shop positions after leaving');
}
assert.deepEqual(peds.scatter(player), { count: 0, nearest: Infinity });
console.log('OK: crowd turns, run clip, obstacles, seated and standing visitors, compaction and recovery');
