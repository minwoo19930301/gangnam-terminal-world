// node tests/traffic-density.mjs
// Count moving body instances passing the camera tests on the actual road
// network, excluding parked cars, red-light queues, wheels and shadows.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { DISTRICTS } from '../js/areas.js';
import { buildCity, createTraffic } from '../js/city.js';
import { createKit } from '../js/kit.js';
import { createPhysics } from '../js/physics.js';
import { carMaterials, plateColor } from '../js/fleet.js';

const context = new Proxy({}, {get(target, name) {
  if (name === 'measureText') return text => ({width:String(text).length*10});
  if (['createLinearGradient','createRadialGradient','createPattern'].includes(name)) return () => ({addColorStop() {}});
  return target[name] ?? (() => {});
}});
globalThis.__makeCanvas = (width,height) => ({width,height,style:{},getContext:() => context});
const json = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const osm = json('data/osm.json'), metadata = json('js/places/_meta.json');
const K = createKit(THREE,new THREE.Scene(),{osm,phys:createPhysics(),keep:()=>false,mayKeep:()=>false});
K._.setCurrent('city');
const claimedRoads = new Set(Object.values(metadata).flatMap(a => a.claimRoads));
const roads = buildCity(K,osm,{claimedBuildings:new Set(),claimedRoads,claimedAreas:new Set()});
const camera = new THREE.PerspectiveCamera(72,16/9,.08,4000);
const eye = {core:[29,-116.5],jamwon:[302,-520],banpo:[-600,-640],banpo_west:[-628,-200]};
for (const district of DISTRICTS) {
  const [x,z] = eye[district.id];
  const start = K.scene.children.length;
  const traffic = createTraffic(K,roads,400,district.box);
  const meshes = K.scene.children.slice(start);
  const paints = meshes.filter(m => /[ -]paint$/.test(m.name));
  const positions = () => {
    const set = new Set();
    for (const mesh of paints) for (let i=0;i<mesh.count;i++) {
      const buf = mesh.instanceMatrix.array;
      set.add(buf[16*i+12]+','+buf[16*i+14]);
    }
    return set;
  };
  camera.position.set(x,260,z+570);
  camera.lookAt(x,0,z);
  traffic.update(0,camera);
  const before = positions();
  traffic.update(.25,camera);
  const changed = [...positions()].filter(key => !before.has(key)).length;
  assert.ok(changed>120 && traffic.counts.visibleMoving>120, district.id+' moving instances');
  assert.ok(traffic.counts.moving>=traffic.counts.visibleMoving);
  console.log(district.id,traffic.counts.moving,'moving,',changed,'changed positions in the view');
  camera.lookAt(x,1000,z+570);
  traffic.update(.2,camera);
  assert.equal(traffic.counts.visibleMoving,0);
  assert.ok(meshes.every(m => m.count===0));
  assert.ok(traffic.counts.moving>120);
}

const kit = createKit(THREE,new THREE.Scene(),{osm:{},phys:createPhysics()});
kit._.setCurrent('streets');
const stall = {kind:'car',body:'car',x:80,z:0,lamps:true,rotY:Math.PI/2};
const queue = kit.vehicle(stall), parked = kit.vehicle({...stall,x:100,lamps:false});
const offLane = kit.vehicle({...stall,z:6}), raised = kit.vehicle({...stall,y:6});
kit._.finalize();
const road = {hw:'primary',width:4,lanes:1,oneway:true,pts:[[0,0],[250,0]]};
createTraffic(kit,{roads:[],trafficRoads:[road]},10);
assert.ok(queue.promoted && !parked.promoted && !offLane.promoted && !raised.promoted);
const paints = kit.scene.children.filter(m => m.name==='car paint' && m.userData.parkedFleet);
assert.equal(paints.reduce((n,m)=>n+m.count,0),3);
const paint = paints[0];
assert.equal(paint.material,carMaterials(THREE).paint);
assert.ok(paint.geometry.attributes.uv.array.some(v => v!==0));
assert.ok(paint.material.roughnessMap.generateMipmaps);
assert.equal(paint.material.clearcoatNormalMap,paint.material.roughnessMap);
for (const [kind,n] of [['car',560],['taxi',120]]) {
  const numbers = new Set();
  for (let i=1;i<=n;i++) {
    const {r,g} = plateColor(kind,i);
    numbers.add(r+','+g);
  }
  assert.equal(numbers.size,n,kind+' registration combinations');
}
console.log('OK — motion, culling, lane queue replacement and shared paint texture');
