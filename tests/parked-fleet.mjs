// Run with node tests/parked-fleet.mjs. Boarding removes just one static body,
// its wheels, signs and collision, even in batches shared by a whole garage.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit } from '../js/kit.js';
import { createPhysics } from '../js/physics.js';
import { vehicleSize, plateColor } from '../js/fleet.js';
import { createDriveCar } from '../js/drive/vehicle.js';
import { createDriveWorld } from '../js/drive/world.js';
import { relief } from '../js/banpo_relief.js';
import { gardenParkedCar } from '../js/places/_gardenArrival.js';
import { placeSeoulCityBus } from '../assets/models/seoul-city-bus/model.js';

const ctx = new Proxy({}, {get: (_, key) => key === 'measureText' ? text => ({width:String(text).length*10}) : () => {}});
globalThis.__makeCanvas = (width,height) => ({width,height,getContext:() => ctx});
function world(options = {}) {
  const kit = createKit(THREE, new THREE.Scene(), {osm:{}, phys:createPhysics(), ...options});
  kit._.setCurrent('streets');
  return kit;
}
const K = world({streetView:true}), {parked} = K._;
const stall = {x:80, y:5, z:80, rotY:Math.PI/2, kind:'car', body:'suv', color:0x164872};
const [a,b] = K.withTerrainSurface(20, () => [K.vehicle(stall), K.vehicle({...stall,z:86,color:0xf2dc40})]);
assert.deepEqual(parked, [a,b]);
assert.equal(a.kind, 'suv');
assert.equal(a.heading, stall.rotY);
assert.deepEqual([a.spec.W,a.spec.H,a.spec.L], vehicleSize(a.kind));
assert.equal(a.pos.y + relief(a.x,a.z), 25);
assert.equal(a.pos.x, stall.x);
assert.equal(a.pos.z, stall.z);
const filtered = world({keep:(_,x) => x > 60});
filtered.vehicle({...stall,x:20});
const upper = filtered.vehicle({...stall,y:10});
assert.equal(filtered.vehicle(stall).id, a.id);
assert.notEqual(upper.id, a.id);
assert.equal(filtered._.parked.length, 2);

K._.finalize();
const part = name => K.scene.children.find(m => m.userData.parkedFleet && m.name === name);
const plate = part('suv trim').instanceColor.array.slice(3);
function blocked(p) {
  const z = p.z + p.spec.W / 2 + .05;
  const probe = {x:p.x, z};
  K.phys.resolve(probe,.32,p.pos.y,p.pos.y+1.7,.5);
  return Math.abs(probe.z - z) > .1;
}
assert.ok(blocked(a));
const roof = K.phys.support(a.x,a.z,100);
assert.ok(Math.abs(roof.y - a.pos.y - a.spec.H) < 1e-6);
a.setPromoted(true);
a.setPromoted(true);
assert.equal(part('suv paint').count, 1);
assert.ok(!blocked(a) && blocked(b));
assert.equal(K.phys.support(a.x,a.z,100).y, 0);
assert.equal(K.phys.surfaceNear(79,79,81,81), false);
for (const [distance,level] of [[0,'close '],[15,''],[60,'distant '],[200,'far '],[0,'close ']]) {
  K._.cull(a.x+distance, a.pos.y, a.z, true);
  const paint = part('suv '+level+'paint'), trim = part('suv '+level+'trim');
  assert.equal(paint.count, 1);
  assert.equal(trim.count, 1);
  assert.equal(paint.instanceMatrix.array[14], b.z);
  assert.deepEqual(trim.instanceColor.array.slice(0,3), plate);
  assert.equal(new THREE.Color().fromArray(paint.instanceColor.array).getHex(), b.color);
  assert.equal(part('suv close wheels').count + part('suv wheels').count + part('suv distant wheels').count,
    distance > 110 ? 0 : 4);
  assert.equal(part('suv close glass').count, distance === 0 ? 1 : 0);
  assert.equal(part('suv contact shadows').count, distance <= 15 ? 1 : 0);
}
const camera = new THREE.PerspectiveCamera(55,1,.05,500);
camera.position.set(80,26,83);
for (const p of [a,b,a]) {
  camera.lookAt(p.x,26,p.z);
  K._.cull(80,a.pos.y+1,83,true,camera);
  for (const name of ['paint','trim','glass','wheels']) {
    assert.equal(part('suv close '+name).count, p === a ? 0 : name === 'wheels' ? 4 : 1);
  }
}
a.setPromoted(false);
assert.equal(part('suv close paint').instanceMatrix.array[14], a.z);
assert.ok(blocked(a));
assert.equal(K.phys.support(a.x,a.z,100).s, roof.s);

// A mixed batch keeps its colours, plates and independent contacts as
// the player walks between cars, boards one, or moves to the deck above.
K._.cull(a.x, a.pos.y+1.6, a.z-4, true);
assert.equal(part('suv close paint').count,1);
assert.equal(part('suv close glass').instanceMatrix.array[14],a.z);
assert.equal(part('suv paint').count,1);
assert.equal(part('suv paint').instanceMatrix.array[14],b.z);
assert.deepEqual(part('suv trim').instanceColor.array.slice(0,3),plate);
a.setPromoted(true);
assert.equal(part('suv close glass').visible,false);
assert.equal(part('suv close wheels').count,0);
assert.equal(part('suv paint').count,1);
a.setPromoted(false);
K._.cull(a.x, a.pos.y+5, a.z, true);
assert.equal(part('suv close paint').count,0);
assert.equal(part('suv paint').count,2);

// A loading district can already own a vehicle when its detail group appears.
let van;
K.detail({rect:[90,90,110,110]}, () => {
  van = K.vehicle({kind:'van',x:95,z:95,solid:false});
  van.setPromoted(true);
});
K._.buildAllDetail();
assert.equal(parked.at(-1), van);
assert.equal(part('van paint').count, 0);
K._.cull(215,2,95,true);
assert.equal(part('van distant wheels').count, 0);
van.setPromoted(false);
assert.equal(part('van distant wheels').count, 4);
assert.equal(K.phys.support(95,95,100).y, 0);
assert.equal(K.vehicle({kind:'taxi',x:110,z:110,color:0xeeeeee}).kind, 'taxiPrivate');

// Route lettering, stripes and hand-built bodies occupy different material
// tiles. Only their index spans may disappear, including across a tile seam.
const D = world();
const bus = D.vehicle({kind:'bus',x:312,z:10,label:'서울',decorate(){
  D.box({x:312,z:10,y:1,w:1,d:6,h:.2,solid:false});
}});
const sedan = D.parkedModel({x:320,y:0,z:10,rotY:.6,kind:'car',color:0x886644},() => {
  D.box({x:320,y:0,z:10,rotY:.6,w:1.88,h:1.48,d:4.65,mat:0x886644});
});
const root = placeSeoulCityBus(D,{x:330,z:10,rot:0},0,'142');
const cityBus = D._.parked.at(-1);
assert.equal(cityBus.color, 0x2167a8); // blue paint of the custom stop model
const tiles = D._.finalize().map(m => m.geometry.index);
const original = tiles.map(index => index.array.slice());
function triangles() {
  let count = 0;
  for (const {array} of tiles) for (let i=0;i<array.length;i+=3) if (array[i] !== array[i+1]) count++;
  return count;
}
const total = triangles();
bus.setPromoted(true);
assert.ok(triangles() > 0 && triangles() < total);
sedan.setPromoted(true);
assert.equal(triangles(), 0);
cityBus.setPromoted(true);
assert.equal(root.visible, false);
for (const p of [bus,sedan,cityBus]) {
  assert.equal(D.phys.support(p.x,p.z,100).y, 0);
  p.setPromoted(false);
  assert.ok(D.phys.support(p.x,p.z,100).y > .5);
}
assert.equal(root.visible, true);
assert.deepEqual(tiles.map(index => index.array), original);
// The garden approach used to draw a separate, faceted prop. Verify that
// its chassis, interior, windows and tyres match the car we actually enter.
const garden = world(), slope = .085;
const arriving = garden.withTerrainSurface(0, () => gardenParkedCar(garden,320,10,4,.6,0x886644,'streets',slope));
garden._.finalize();
garden._.cull(320,arriving.pos.y+1.6,10,true);
assert.ok(Math.abs(arriving.wheels.forward-slope)<1e-6);
const driven = createDriveCar({THREE,scene:new THREE.Scene(),phys:garden.phys,sys:createDriveWorld(garden.phys),
  relief,kind:arriving.kind,...arriving.pos,heading:arriving.heading,color:arriving.color});
for (const name of ['paint','trim','glass','wheels']) {
  const parkedPart = garden.scene.getObjectByName('car close '+name);
  const livePart = driven.group.getObjectByName('car '+name);
  assert.equal(parkedPart.geometry,livePart.geometry,name);
  assert.deepEqual(parkedPart.instanceColor?.array,livePart.instanceColor?.array);
  assert.equal(parkedPart.count,livePart.count);
}
arriving.setPromoted(true);
for (const m of garden.scene.children.filter(m=>m.userData.parkedFleet)) assert.equal(m.count,0);
driven.dispose();

// A driven vehicle on a twisted slope. The four contacts are deliberately
// non-coplanar, and each tyre must follow its own sample, even for a coach.
const phys = createPhysics(), sys = createDriveWorld(phys), scene = new THREE.Scene();
const x = b.x, z = b.z, heading = .725, sh = Math.sin(heading), ch = Math.cos(heading);
const grade = (px,pz) => .045*(px-x) + .06*(pz-z) + .01*(px-x)*(pz-z);
for (const kind of ['suv','van','truck','bus','cityBus','minibus']) {
  const v = createDriveCar({THREE,scene,phys,sys,relief:grade,kind,x,z,heading});
  v.group.updateMatrixWorld();
  const wheels = v.group.getObjectByName(kind+' wheels');
  assert.equal(wheels.count,4);
  assert.equal(v.group.getObjectByName(kind+' contact shadows').count,1);
  assert.ok(Math.abs(wheels.geometry.boundingBox.max.y-2*v.spec.wr)<1e-5);
  const trim = v.group.getObjectByName(kind+' trim');
  if (kind === 'suv') assert.deepEqual(trim.instanceColor.array,plate);
  const fields = trim.geometry.attributes.aMat;
  assert.ok(fields.array.some((value,i) => i%4===3 && value===3),kind+' registration digits');
  assert.ok(Math.abs(trim.instanceColor.array[1]-plateColor(kind,v.plateSeed).g)<1e-6);
  v.driven=true;
  v.render();
  assert.equal(trim.material.userData.lamps.uBrake.value,1);
  for (let i=0;i<4;i++) {
    const across = (i%2 ? .5 : -.5)*v.spec.track, along = (i>=2 ? .5 : -.5)*v.spec.wb;
    const px = x+across*ch+along*sh, pz = z+along*ch-across*sh;
    const W = new THREE.Matrix4();
    wheels.getMatrixAt(i,W);
    const tire = new THREE.Vector3().setFromMatrixPosition(W.premultiply(v.group.matrixWorld));
    assert.ok(tire.distanceTo(new THREE.Vector3(px,grade(px,pz),pz)) < 1e-5, kind+' wheel '+i);
  }
  v.dispose();
}
assert.equal(scene.children.length,0);
console.log('OK — parked identities, anchored decks, collision, camera and LOD changes, lazy vehicles, signs and custom models');
