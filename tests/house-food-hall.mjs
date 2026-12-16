// Walk from Sweet Park through the lounge and both sets of escalators to the Famille shopfront.
import * as THREE from 'three';
import fs from 'node:fs';
import { createPhysics, createPlayer } from '../js/physics.js';
import { makeCamCollide } from '../js/drive/camera-collide.js';
import { createKit } from '../js/kit.js';
import * as centralcity from '../js/places/centralcity.js';
import * as famille from '../js/places/famille.js';
import { familleY } from '../js/places/famille_grade.js';
import * as hotel from '../js/places/jwmarriott.js';
import { sweetParkPoint } from '../js/places/sweet-park-plan.js';
import assert from 'node:assert/strict';
const context = new Proxy({}, {
  get: (target, key) => key === 'measureText' ? text => ({width: String(text).length * 10}) :
    key === 'createLinearGradient' || key === 'createRadialGradient' || key === 'createPattern' ? () => ({addColorStop() {}}) :
    key === 'getImageData' ? () => ({data: new Uint8ClampedArray(4)}) :
    typeof key === 'string' && /^[a-z]/.test(key) && !(key in target) ? () => {} : target[key],
  set: (target, key, value) => { target[key] = value; return true; },
});
globalThis.__makeCanvas = () => ({getContext: () => context, style: {}});

const osm = JSON.parse(fs.readFileSync(new URL('../data/osm.json', import.meta.url), 'utf8'));
const phys = createPhysics();
const kit = createKit(THREE, new THREE.Scene(), {osm, phys});

for(const place of [centralcity,famille,hotel]) {
  kit._.setCurrent(place.meta.id,place.meta);
  place.build(kit);
}
kit._.buildAllDetail();
const player = createPlayer(phys);
const r = Math.atan2(.358,.934), sn = Math.sin(r), cs = Math.cos(r);
const court = (s,t) => [4+sn*s+cs*t,137+cs*s-sn*t];
const hall = (u,v) => [29+(-62*u+24*v)/Math.hypot(62,24),144+(24*u+62*v)/Math.hypot(62,24)];
const food = -5.52;
const beltMidpoint = (food+familleY)/2;

// Looking up from the aisle used to put the third-person lens inside a tub chair.
const yaw = 30.97*Math.PI/180, pitch = 37*Math.PI/180;
const boom = new THREE.Vector3(.45,-3.2*Math.sin(pitch),3.2*Math.cos(pitch)).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
const camera = makeCamCollide(phys,()=>0);
const clearLength = camera.sweep(new THREE.Vector3(3.38,food+1.55,138.74),boom.normalize(),2);
assert.ok(clearLength<2 && clearLength>0,'camera pulls in before entering lounge chair');

function walk([x,z],expected) {
  const start = player.y, direction = Math.sign(expected-start);
  for(let i=0; i<750 && Math.hypot(player.x-x,player.z-z)>.05; i++) {
    player.yaw = Math.atan2(player.x-x,player.z-z);
    const previous = player.y;
    player.update(1/60,{f:1,s:0});
    assert.ok(player.grounded,'left the floor approaching '+[x,z]);
    assert.ok(player.y>=Math.min(start,expected)-.05 && player.y<=Math.max(start,expected)+.05,
      'stray floor at '+[player.x,player.y,player.z]);
    if(Math.abs(expected-start)>.05) assert.ok((player.y-previous)*direction>=-.002,
      'reversed grade at '+[player.x,player.y,player.z]);
    assert.ok(phys.zoneAt(player.x,player.y+.1,player.z), 'lost indoor zone on the way to '+[x,z]);
    assert.equal(phys.ceilingAbove(player.x,player.z,player.y+.12,player.y+player.height),Infinity,
      'blocked headroom at '+[player.x,player.y,player.z]);
  }
  assert.ok(Math.hypot(player.x-x,player.z-z)<.06,'blocked at '+[player.x,player.z]+' approaching '+[x,z]);
  assert.ok(Math.abs(player.y-expected)<.05,'height '+player.y+' at '+[x,z]);
}
for(const [u,v,top,bottom] of [[1276,573,550,605],[1344,580,545,624]]) {
  const headroom=phys.ceilingAbove(...sweetParkPoint(u+23,v),-5.4,0)+5.55;
  assert.ok(Math.abs(headroom-4.2*1.2)<.01,'Five Guys ceiling measured from raised floor');
  const approach=[[u-10,top],[u+1,top],[u+1,bottom],[u-10,bottom]].map(p=>sweetParkPoint(...p));
  assert.ok(!kit._.people.some(({x,y,z})=>y>=-6&&y<-5&&kit.pointInPoly(x,z,approach)), 'blocked Five Guys stairs');
  const [x,z] = sweetParkPoint(u-8,v);
  player.teleport(x,-6,z);
  walk(sweetParkPoint(u-4,v),-5.79);
  walk(sweetParkPoint(u+3,v),-5.55);
}
const lift = kit._.interactables.find(it=>it.elevator?.name==='하우스 오브 신세계 엘리베이터' && it.y<0);
const stop = lift.elevator.floors.find(f=>f.label==='B1');
assert.equal(stop.y, food);
player.teleport(lift.elevator.x+stop.dx,stop.y+.05,lift.elevator.z+stop.dz);
assert.ok(Math.abs(player.y-food)<.01,'lift stops at the raised food hall');
assert.ok(phys.ceilingAbove(player.x,player.z,food+.1,0)-food>2.4,'lift has full headroom');
const entry = kit._.spawns.find(s=>s.destinationId==='house-of-shinsegae');
player.teleport(entry.x,entry.y,entry.z,entry.yaw);
walk(sweetParkPoint(1395.5,331.5),-5.76);
walk(sweetParkPoint(1400,331.5),food);
walk([5.15,118.57],food);
walk([2.10,123],food);
walk([-1.2,127.9],food);
walk(court(-3,0),food);
assert.ok(phys.ceilingAbove(...court(-3,0),food+.1,20)>7.8,'three-storey lounge');
walk(court(-3,13.7),food);
walk(court(1.3,14.01),food);
walk(court(8.02,14.01),beltMidpoint);
walk(court(14.16,14.01),familleY);
walk(court(14.16,10),familleY);
walk(hall(10,2),familleY);
walk(hall(6,7.2),familleY);
walk(hall(3,7.2),familleY);
assert.match(phys.zoneAt(player.x,player.y+.1,player.z).sub,/JAJU/);
walk(hall(6,7.2),familleY);
walk(hall(10,2),familleY);
walk(court(14.16,10),familleY);
walk(court(14.16,15.69),familleY);
walk(court(8.02,15.69),beltMidpoint);
walk(court(.2,15.69),food);
console.log('Five Guys, Food Hall, three-level lounge and both directions to JAJU OK');
