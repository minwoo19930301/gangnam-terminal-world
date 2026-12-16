// Walk the real connected place modules in the indoor and exterior elevation frames.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { createKit } from '../js/kit.js';
import { vehicleSize } from '../js/fleet.js';
import { PASSENGER_BODIES } from '../js/cars/specs.js';
import { createPhysics, createPlayer } from '../js/physics.js';
import { installRelief, relief, surveyElevation } from '../js/banpo_relief.js';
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
const angle = Math.atan2(.3639,.9315), ax = Math.sin(angle), az = Math.cos(angle);
const point = (s,t) => [-135.7+ax*s+az*t,9.9+az*s-ax*t];
const near = (a,b,eps,msg) => assert.ok(Math.abs(a-b)<=eps,msg+' ('+a+' vs '+b+')');
assert.equal(familleY, -8*.17, 'eight risers down from the Honam concourse');

function checkWalk(phys,start,end,expected,label) {
  const [x,z]=point(...start), [bx,bz]=point(...end);
  const player=createPlayer(phys);
  player.teleport(x,expected(0),z,Math.atan2(x-bx,z-bz));
  const length=Math.hypot(bx-x,bz-z);
  const direction=Math.sign(expected(1)-expected(0));
  let distance=0, lastY=player.y;
  for(let i=0;i<Math.ceil((length+1)/player.speed*60);i++) {
    distance=Math.hypot(player.x-x,player.z-z);
    const y=expected(Math.min(1,distance/length)), at=label+' at '+distance.toFixed(2)+' m';
    near(player.y,y,.025,at+' floor');
    // Check the support chosen by an old y=0 link too. A remnant of the street
    // floor could cover the recess without affecting a player already inside.
    near(phys.support(player.x,player.z,.25).y,y,.025,at+' upper surface');
    if(i)assert.ok(player.grounded,at+' left the floor');
    if(direction){
      assert.ok(player.y<=.001 && player.y>=familleY-.001,at+' outside the landing levels');
      assert.ok((player.y-lastY)*direction>=-.001,at+' reversed grade');
    }
    lastY=player.y;
    assert.ok(Number.isFinite(player.y) && !Number.isFinite(phys.ceilingAbove(player.x,player.z,player.y+.1,player.y+1.75)),label+' headroom');
    if(distance>=length-.07 && Math.hypot(player.x-bx,player.z-bz)<.6) return;
    player.update(1/60,{f:1,s:0});
  }
  assert.fail(label+' stopped after '+distance.toFixed(1)+' of '+length.toFixed(1)+' metres at offset '+Math.hypot(player.x-bx,player.z-bz).toFixed(2));
}

for(const exterior of [true,false]) {
  installRelief(THREE,exterior);
  const phys=createPhysics(), kit=createKit(THREE,new THREE.Scene(),{osm,phys});
  kit.onNight=()=>{};
  for(const place of [east,central]) {
    kit._.setCurrent(place.meta.id,place.meta);
    place.build(kit);
  }
  const datum=relief(...point(190,68));
  for(let t=-93;t<=68;t+=.5) {
    const [x,z]=point(190,t), surface=phys.support(x,z,.25).y+relief(x,z);
    near(surface,datum+familleY,.09,'finished gallery floor at t='+t);
  }
  // Representative shop fronts and seating areas on both sides of the arcade.
  for(const s of [169,173,184,195,198,201]) for(const t of [-81,-69,-48,-20,-5,10,22]) {
    near(relief(...point(s,t)),datum,.06,'shop finish shares the gallery level');
  }
  const pavilion=osm.buildings.find(b=>b.id===593858530);
  for(const [x,z] of pavilion.poly) near(relief(x,z),datum,.06,'level floor at circular pavilion rim');
  // Include the entire old lead-in: it must never lift the player above 0.
  const profile=(s,top)=>familleY*Math.max(0,Math.min(1,(s-top)/(172.28-top)));
  const [gateX,gateZ]=point(169.88,21.025);
  kit._.ensureDetail(gateX,1.62,gateZ,12);
  for(const [start,end] of [[148.5,175.5],[175.5,148.5]]) {
    for(const [t,top,label] of [[19.25,169.88,'Honam pier'],[21.025,169.88,'Honam stairs'],[24.65,167.28,'Honam bypass']]){
      checkWalk(phys,[start,t],[end,t],f=>profile(start+(end-start)*f,top),label);
    }
  }
  for(const [a,b] of [[37,-82],[-82,37]])
    checkWalk(phys,[189.5,a],[189.5,b],()=>familleY,'continuous Famille walk');
  for(const [a,b] of [[188,204],[204,188]])
    checkWalk(phys,[a,10],[b,10],()=>familleY,'FOURB atrium approach');
  assert.equal(kit._.detailErrors.length,0);
  if(exterior) {
    // Load the ordinary 2F garage detail through the kit and record the two
    // existing bays replaced by the new original models.
    const staged = PASSENGER_BODIES.slice(3), parked = [], placeVehicle = kit.vehicle;
    kit.vehicle = o => { if (staged.includes(o.body)) parked.push(o); return placeVehicle(o); };
    const garage = kit._.details.find(d=>d.owner==='famille' && d.name==='파미에 주차장 설비와 주차칸');
    assert.ok(garage, 'Famille garage detail registered');
    const [x0,z0,x1,z1] = garage.bb;
    kit._.ensureDetail((x0+x1)/2,6.6,(z0+z1)/2,18);
    assert.ok(garage.built, 'Famille garage detail loaded');
    assert.deepEqual(parked.map(o=>o.body).sort(), [...staged].sort());
    for (const a of parked) for (const b of parked) if (a!==b)
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>2.79,'independent perpendicular bays');
    for (const car of parked) {
      const [width,,length] = vehicleSize(car.body);
      assert.equal(car.y,5);
      assert.ok(width<2.8 && length<6.8);
    }
    console.log('Famille 2F loads seven new body forms in measured bays.');
    // Pre-existing grades at the closest edges of adjacent service lanes.
    for(const [s,t,level] of [[157.14,-28.61,3.321],[164.73,-101.98,3.310],
      [206.65,-100.70,6.301],[213.78,34.78,-1.064],[228.53,34.77,-.523]]) {
      near(relief(...point(s,t)),level,.025,'outside service lane edge');
    }
    const road=osm.roads.find(r=>r.id===1232132183);
    for(let i=1;i<road.pts.length;i++) {
      const [x,z]=road.pts[i-1], [bx,bz]=road.pts[i], length=Math.hypot(bx-x,bz-z);
      for(let d=0;d<length;d++) {
        const px=x+(bx-x)*d/length,pz=z+(bz-z)*d/length;
        if(px >= -170 && px <= -100 && pz >= 190 && pz <= 260)
          near(relief(px,pz),surveyElevation(px,pz),.025,'outside cycleway grade');
      }
    }
  }
}
console.log('Famille level floor, public gallery walk, short Honam stairs and bypass passed in both elevation frames.');
