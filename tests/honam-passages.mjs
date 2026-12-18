// Check Honam arrivals, the wine gallery, and the crosswalk to the Outback reception.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { createKit } from '../js/kit.js';
import {terminalPoint as point} from '../js/places/sweet-park-plan.js';
import { createPhysics, createPlayer } from '../js/physics.js';
import { installRelief } from '../js/banpo_relief.js';
import * as central from '../js/places/centralcity.js';
import * as east from '../js/places/famille.js';
import { familleY } from '../js/places/famille_grade.js';

const context = new Proxy({}, {get(target, name) {
  if (name === 'measureText') return text => ({width:String(text).length*10});
  if (['createLinearGradient','createRadialGradient','createPattern'].includes(name)) return () => ({addColorStop() {}});
  if (name === 'getImageData') return () => ({data:new Uint8ClampedArray(4)});
  return target[name] ?? (() => {});
}});
globalThis.__makeCanvas = (width,height) => ({width,height,style:{},getContext:() => context});
const osm = JSON.parse(fs.readFileSync(new URL('../data/osm.json',import.meta.url)));
installRelief(THREE,false);
const phys=createPhysics(), kit=createKit(THREE,new THREE.Scene(),{osm,phys});
kit.onNight=()=>{};
for(const place of [east,central]) {
  kit._.setCurrent(place.meta.id,place.meta);
  place.build(kit);
}
for (const [s,t,y] of [[150,21,0],[165,10,0],[165,32,0],[172,-12,5],[190,-24,5]]) {
  const [x,z]=point(s,t);
  kit._.ensureDetail(x,y+1.62,z,19);
}
assert.deepEqual(kit._.detailErrors,[]);
const p=createPlayer(phys);
function walk(label,points,initial,final){
  const [a,b]=point(...points[0]);
  p.teleport(a,initial,b,0);
  for(const q of points.slice(1)){
    const [x,z]=point(...q), range=()=>Math.hypot(x-p.x,z-p.z);
    const frames=Math.ceil((range()+2)*60/p.speed);
    for(let i=0; i<frames && range()>.07; i++){
      const y=p.y;
      p.yaw=Math.atan2(p.x-x,p.z-z);
      p.update(1/60,{f:1,s:0});
      assert.ok(Math.abs(p.y-y)<(label.startsWith('coffee') ? .18 : .1),label+' sudden step at '+[p.x,p.y,p.z]+' from '+y);
      assert.ok(!Number.isFinite(phys.ceilingAbove(p.x,p.z,p.y+.01,p.y+1.74)),label+' ceiling');
    }
    assert.ok(range()<.1,label+' blocked on way to '+q+' at '+[p.x,p.y,p.z]);
  }
  assert.ok(Math.abs(p.y-final)<.06,label+' height '+p.y);
  console.log(label,'OK');
}
const trips=[
  ['arcade',[[151,6.67],[167.5,6.67],[169,6.67],[169,14]],0,0],
  ['Outback',[[151,6.67],[161.9,6.67],[161.9,0],[165.5,0],[165.5,-14.49],[192.03,-14.49],[192.03,-26.5],[195,-26.5]],0,5],
  ['lift',[[162,6],[162,-6]],0,0],
  ['Gate 2',[[162,6],[162,0],[169.46,0],[169.46,-28.7],[175,-28.7]],0,familleY],
  ['coffee',[[139.95,13.5],[159.08,15.24]],0,.96],
  ['Gate 1',[[151,15.46],[151,21.1],[175,21.1]],0,familleY],
  ['cellar',[[146,21],[146,32.1],[170.9,32.1]],0,1.05],
];
for (const [name,route,lo,hi] of trips){
  walk(name,route,lo,hi);
  walk(name+' return',[...route].reverse(),hi,lo);
}
const doors=kit._.interactables.filter(o=>/와인셀라로 이동|스타벅스 쪽으로 이동/.test(o.label));
assert.equal(doors.length,2);
p.teleport(doors[0].x,1.05,doors[0].z,0);
for(const [i,door] of doors.entries()){
  assert.ok(Math.hypot(p.x-door.x,p.z-door.z)<.1);
  const x=p.x,z=p.z;
  assert.equal(door.crossed(x,z,p),false);
  p.yaw=i ? .366 : .372;
  for(let j=0;j<20;j++) p.update(1/60,{f:-1,s:0});
  assert.ok(door.crossed(x,z,p));
  assert.equal(door.crossed(p.x,p.z,door),false);
  door.onUse(p);
  assert.ok(Math.abs(p.y-1.05)<.01);
  assert.equal(phys.zoneAt(p.x,p.y+.1,p.z).name,i===0?'와인셀라':'하우스 오브 신세계 · 와인셀라 연결통로');
  assert.ok(Math.hypot(p.x-doors[1-i].x,p.z-doors[1-i].z)<.1);
}
console.log('wine doors in both directions OK');
