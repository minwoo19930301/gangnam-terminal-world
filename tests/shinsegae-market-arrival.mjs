// Follow both 1F down escalators into the B1 lobby and through the produce doors.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {installRelief} from '../js/banpo_relief.js';
import {createKit} from '../js/kit.js';
import {createPhysics,createPlayer} from '../js/physics.js';
import * as shinsegae from '../js/places/shinsegae.js';

const context = new Proxy({}, {
  get(target,key) {
    if (key==='measureText') return text=>({width:String(text).length*10});
    if (['createLinearGradient','createRadialGradient','createPattern'].includes(key)) return ()=>({addColorStop() {}});
    if (key==='getImageData') return ()=>({data:new Uint8ClampedArray(4)});
    return target[key]??(()=>{});
  },
});
globalThis.__makeCanvas = (width,height)=>({width,height,style:{},getContext:()=>context});
const osm=JSON.parse(fs.readFileSync(new URL('../data/osm.json',import.meta.url)));
installRelief(THREE,false); // Use the interior page's world heights for sightlines.
const scene=new THREE.Scene(),phys=createPhysics();
const kit=createKit(THREE,scene,{osm,phys,keepDetail:d=>d.y0<=0 && d.y1>=-6 && !d.resource});
const flights=[],doors=[];
const addRamp=phys.addRamp,sign=kit.sign;
phys.addRamp=(...args)=>{
  const ramp=addRamp(...args);
  if (ramp.ya===-6 && ramp.yb===0 && ramp.move && ramp.move[0]*ramp.ux+ramp.move[1]*ramp.uz<0)
    flights.push(ramp);
  return ramp;
};
kit.sign=(text,options)=>{
  const {x,y,z,rotY}=options;
  if (text==='신세계 마켓' && y<0) doors.push({
    at:new THREE.Vector2(x,z),height:y,into:new THREE.Vector2(-Math.sin(rotY),-Math.cos(rotY)),
  });
  return sign(text,options);
};
kit._.setCurrent(shinsegae.meta.id,shinsegae.meta);
shinsegae.build(kit);
kit._.finalize();
kit._.buildAllDetail();
scene.updateMatrixWorld(true);
assert.deepEqual(kit._.detailErrors,[]);
assert.equal(flights.length,2);

// Check the physical displays on either side of the aisle, even while the
// detailed fruit model is still loading. A label alone would miss an empty bay.
function displays(name) {
  const positions=[],matrix=new THREE.Matrix4();
  for(const mesh of scene.children.filter(o=>o.name===name)){
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      positions.push(new THREE.Vector2(matrix.elements[12],matrix.elements[14]));
    }
  }
  return positions;
}
const fruit=displays('신세계 마켓 · 팔각 제철 과일 진열대');
const greens=displays('신세계 마켓 · 양배추');
const visited=new Set();
for(const {ax,az,ux,uz,L} of flights){
  const foot=new THREE.Vector2(ax,az),forward=new THREE.Vector2(-ux,-uz);
  const start=foot.clone().addScaledVector(forward,-L-1);
  const player=createPlayer(phys);
  player.teleport(start.x,0,start.y);
  assert.ok(Math.abs(player.y)<.05,'boarding on 1F');
  function walk(to,expectedZone){
    const remaining=()=>Math.hypot(player.x-to.x,player.z-to.y);
    for(let i=0;i<400 && remaining()>.06;i++){
      player.yaw=Math.atan2(player.x-to.x,player.z-to.y);
      player.update(1/60,{f:1,s:0});
      assert.ok(player.grounded,'continuous walkable floor');
    }
    assert.ok(remaining()<.07,'blocked on approach to '+to.toArray());
    assert.ok(Math.abs(player.y+6)<.05,'arrived on B1');
    assert.equal(phys.zoneAt(player.x,player.y+.1,player.z)?.name,expectedZone);
  }
  walk(foot.clone().addScaledVector(forward,.4),'식품관 로비');
  const door=doors.find(d=>d.at.distanceTo(foot)<12);
  assert.ok(door,'market sign near the landing');
  visited.add(door);
  const direction=door.at.clone().sub(foot).normalize();
  const left=Math.atan2(direction.cross(forward),direction.dot(forward))*180/Math.PI;
  assert.ok(Math.abs(left-30)<6,'market should be at eleven o’clock, saw '+left+'°');
  assert.ok(door.into.dot(direction)>0,'sign faces arriving shoppers');
  const eye=new THREE.Vector3(player.x,player.y+player.eye,player.z);
  const target=new THREE.Vector3(door.at.x,door.height,door.at.y).sub(eye);
  const ray=new THREE.Raycaster(eye,target.clone().normalize(),0,target.length()-.1);
  const scenery=scene.children.filter(o=>o.isMesh && !o.isInstancedMesh);
  assert.equal(ray.intersectObjects(scenery,false).length,0,'clear sightline to the centre of the market sign');
  walk(door.at,'식품관 로비');
  const aisle=door.at.clone().addScaledVector(door.into,2.25);
  walk(aisle,'신세계 마켓');
  assert.ok(fruit.some(p=>p.distanceTo(aisle)<2 && p.clone().sub(aisle).cross(door.into)>1),'fruit on the left');
  assert.ok(greens.some(p=>p.distanceTo(aisle)<2 && p.clone().sub(aisle).cross(door.into)<-1),'vegetables on the right');
  walk(door.at.clone().addScaledVector(door.into,4.6),'신세계 마켓');
  console.log('1F → B1 lobby → produce',left.toFixed(1)+'° left');
}
assert.equal(visited.size,2,'each arrival has its own market approach');
