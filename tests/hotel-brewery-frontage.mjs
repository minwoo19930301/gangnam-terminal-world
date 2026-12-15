// Surface/controller regression for the public upper-deck route and recessed portal.
// Run: node tests/hotel-brewery-frontage.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { createKit } from '../js/kit.js';
import { createPhysics, createPlayer } from '../js/physics.js';
import { installRelief, relief } from '../js/banpo_relief.js';
import { gardenPoint as P, gardenSurface as H } from '../js/places/_gardenGrade.js';

const ctx=new Proxy({}, {get(target,name){
  if(name==='measureText')return t=>({width:String(t).length*10});
  if(['createLinearGradient','createRadialGradient','createPattern'].includes(name))
    return ()=>({addColorStop(){}});
  if(name==='getImageData')return ()=>({data:new Uint8ClampedArray(4)});
  return target[name] ?? (()=>{});
}});
globalThis.__makeCanvas=(width,height)=>({width,height,style:{},getContext:()=>ctx});
installRelief(THREE,true);
const phys=createPhysics(), kit=createKit(THREE,new THREE.Scene(),{
  osm:JSON.parse(fs.readFileSync(new URL('../data/osm.json',import.meta.url))),phys});
kit.onNight=()=>{};
for(const id of ['streets','gyeongbu_east','famille','centralcity','jwmarriott']){
  const place=await import('../js/places/'+id+'.js');
  kit._.setCurrent(id,place.meta);
  place.build(kit);
}
const L=Math.hypot(93.92,46.63);
const W=(u,v)=>[333.85+(93.92*u+46.63*v)/L,16.3+(-46.63*u+93.92*v)/L];
const waypoints=[
  [8.56,168.75,11.5],[30,157,11.5],[37,156,11.5],[50,162,11.5],
  ...[[4,19],[50,19],[110,19],[130,18.7],[175,19.35],[186,20.65],
    [196,20.65],[208,19.55],[248,19.65],[289.54,19.93]].map(([s,v])=>[...P(s,v),H(s,v)]),
  ...[[3,18.2],[18,18.4],[31.8,18.25],[36,17.8],[36,14.4]].map(([u,v])=>[...W(u,v),9.3])
];
const {r,height,step}=createPlayer(phys);
const support=(x,z,y)=>phys.support(x,z,y).y;
function free(x,z,y){
  const p={x,z};
  phys.resolve(p,r,y,y+height,step);
  return Math.hypot(p.x-x,p.z-z)<.025;
}
// Search locally round real walls and then replay every grid point using the
// controller. Physical height continuity is in world space over the relief.
function find(from,to){
  const [sx,sz,sy]=from;
  const cell=.45;
  const q=[[0,0,sy,null]], visited=new Set(['0,0']);
  const [tx,tz,ty]=to, vx=tx-sx, vz=tz-sz, len=Math.hypot(vx,vz);
  for(let n=0;n<q.length;n++){
    const here=q[n], [i,j,y]=here, x=sx+i*cell,z=sz+j*cell;
    if(Math.hypot(x-tx,z-tz)<.45 && Math.abs(y-ty)<.38){
      const route=[];
      for(let p=here;p[3];p=p[3])route.push([sx+p[0]*cell,sz+p[1]*cell,p[2]]);
      return route.reverse();
    }
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const a=i+di,b=j+dj,k=a+','+b;
      if(visited.has(k))continue;
      const px=sx+a*cell,pz=sz+b*cell,along=((px-sx)*vx+(pz-sz)*vz)/len;
      if(along< -5||along>len+5||Math.abs((px-sx)*vz-(pz-sz)*vx)/len>7)continue;
      const f=support(px,pz,y+step);
      const rise=f+relief(px,pz)-y-relief(x,z);
      if(!Number.isFinite(f)||rise>step||rise<-.43||!free(px,pz,f))continue;
      visited.add(k);q.push([a,b,f,here]);
    }
  }
  assert.fail('No upper-level route from '+from+' to '+to+' ('+q.length+' cells)');
}
const points=waypoints.map(([x,z,y])=>[x,z,support(x,z,y+.47)]);
let route=[points[0]];
for(const point of points.slice(1))route.push(...find(route.at(-1),point));
function replay(list){
  const [x,z,y]=list[0], player=createPlayer(phys);
  player.teleport(x,y,z);
  let distance=0, fall=0, previous=y+relief(x,z);
  for(const [tx,tz] of list.slice(1)){
    for(let i=0;i<40;i++){
      const d=Math.hypot(tx-player.x,tz-player.z);
      if(d<.045)break;
      const oldX=player.x,oldZ=player.z;
      player.yaw=Math.atan2(oldX-tx,oldZ-tz);
      player.update(Math.min(1/60,d/player.speed),{f:1,s:0});
      const newHeight=player.y+relief(player.x,player.z);
      fall=Math.max(fall,previous-newHeight);previous=newHeight;
      distance+=Math.hypot(player.x-oldX,player.z-oldZ);
    }
    assert.ok(Math.hypot(player.x-tx,player.z-tz)<.22,'controller blocked at '+[player.x,player.y,player.z]+' heading to '+[tx,tz]);
    assert.ok(fall<.55,'fell off the upper route');
  }
  return {distance:Math.round(distance),maxStepDown:+fall.toFixed(3)};
}
console.log('Hotel → brewery and return',replay(route),replay([...route].reverse()));

// Follow the rising road past the east garage and the footway on the
// inside of its bend. A folded lawn used to cover the lane, and the
// tapering ramp strips left a drop to the lower yard below the footway.
const turn = kit.osm.roads.find(road=>road.id===907930149).pts.slice(0,12);
for(const offset of [0,2,4.2,4.4,4.6]) {
  let previous;
  for(let i=1;i<turn.length;i++) {
    const [x,z]=turn[i-1], [xx,zz]=turn[i];
    const length=Math.hypot(xx-x,zz-z), dx=(xx-x)/length, dz=(zz-z)/length;
    for(let d=0; d<length; d+=.15) {
      const px=x+dx*d-dz*offset, pz=z+dz*d+dx*offset;
      const y=support(px,pz,14), world=y+relief(px,pz);
      assert.ok(Number.isFinite(world) && free(px,pz,y),'blocked near garage at '+[px,pz]);
      if(previous!==undefined) assert.ok(Math.abs(world-previous)<.15,'abrupt change in grade at '+[px,pz]);
      previous=world;
    }
  }
}
console.log('East garage road and inner footway stay clear through the turn.');

// The valet door looks towards decreasing hotel v. Both sides of the
// sculpture lead to the same open doorway into the House shopping passage.
const hotel=(u,v)=>[-23.6925+.933337*u+.359001*v,99.5825-.359001*u+.933337*v];
const guest=createPlayer(phys);
function enter(u,v,y=11.525){
  const [x,z]=hotel(u,v);
  guest.teleport(x,y,z);
}
function walkTo(u,v,y=11.525){
  const [x,z]=hotel(u,v);
  for(let n=0;n<800;n++){
    const distance=Math.hypot(x-guest.x,z-guest.z);
    if(distance<.08)break;
    guest.yaw=Math.atan2(guest.x-x,guest.z-z);
    guest.update(Math.min(1/60,distance/guest.speed),{f:1,s:0});
  }
  assert.ok(Math.hypot(x-guest.x,z-guest.z)<.12 && Math.abs(y-guest.y)<.12,
    'JW guest blocked heading to '+[u,v,y]+' at '+[guest.x,guest.z,guest.y]);
}
for(const side of [-1,1]){
  enter(1.4,74.5);
  walkTo(1.4,70.8);
  walkTo(1.4+side*2.1,68.8);
  walkTo(1.4+side*2.1,64.1);
  walkTo(1.4,62.7);
  walkTo(1.4,58.5);
  walkTo(20.5,58.5); // below the two ballroom belts
  walkTo(1.4,58.5);
}
// Continue from the House lift's hotel boutiques (L) via the existing
// lower escalator and the arcade into the same raised arrival hall.
enter(19,5.55,7);
walkTo(19,1.7,7);
walkTo(30.55,1.7,7);
walkTo(30.55,21.7);
walkTo(26.08,21.7);
walkTo(26.08,58.5);
walkTo(1.4,58.5);
walkTo(1.4,62.7);
walkTo(3.5,64.1);
walkTo(3.5,68.8);
walkTo(3.5,70.8);
walkTo(7.05,70.8);
walkTo(7.05,52,21);
walkTo(8.7,52,21);
walkTo(8.7,70.8);
walkTo(1.4,70.8);
walkTo(1.4,74.5);
console.log('JW driveway to House on both sides of the sculpture, up the forward escalator, back down and out.');
