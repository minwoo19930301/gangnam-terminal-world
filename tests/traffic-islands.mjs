// node tests/traffic-islands.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { DISTRICTS } from '../js/areas.js';
import { buildCity, createTraffic } from '../js/city.js';
import { createKit } from '../js/kit.js';
import { createPhysics } from '../js/physics.js';
import { routeAt } from '../js/traffic-react.js';
import * as streets from '../js/places/streets.js';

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
// Sweep an entire car through the real stop geometry, not just along the
// lane axis. Include both the approach and the merge back beyond the kerb.
const streetKit = createKit(THREE,new THREE.Scene(),{osm,phys:createPhysics(),keep:()=>true,mayKeep:()=>true});
streetKit._.setCurrent('streets',streets.meta);
streets.build(streetKit);
streetKit._.setCurrent('city');
const traffic = createTraffic(streetKit,roads,560,DISTRICTS[0].box);
const routes = new Set(traffic.cars.map(c=>c.route));
const stops = [[6.55,-132.2],[-70.27,-95.53],[559.18,-333.88]]; // 22019, 22020, 22018
const visits = stops.map(()=>new Set());
let checked=0;
for (const route of routes) {
  const cars = traffic.cars.filter(c=>c.route===route);
  const hl = Math.max(...cars.map(c=>c.hl)), hw = Math.max(...cars.map(c=>c.hw));
  for (const lat of [0,route.passOffset ?? 3.2]) for (let t=0;t<route.L;t+=.3) {
    const p = routeAt(route,t,lat,{});
    if (Math.hypot(p.x,p.z+120)>167 && Math.hypot(p.x-559,p.z+334)>42) continue;
    stops.forEach(([x,z],i)=>{ if (Math.hypot(x-p.x,z-p.z)<25) visits[i].add(route); });
    for (const along of [-hl,-hl/2,0,hl/2,hl]) for (const side of [-hw,0,hw]) {
      const x = p.x+p.dx*along+p.dz*side, z = p.z+p.dz*along-p.dx*side;
      const q = {x,z};
      streetKit.phys.resolve(q,.15,.03,1.4,.3);
      const h = streetKit.phys.support(x,z,.36).y;
      assert.ok(Math.hypot(x-q.x,z-q.z)<.002 && !(h>.11 && h<.36),
        `traffic clips a platform or obstacle at ${x},${z}, lane change ${lat} m`);
    }
    checked++;
  }
}
for (const v of visits) assert.ok(v.size>=4,'two through lanes each way beside each island');
console.log(checked,'vehicle poses on through and passing lanes clear all three bus islands');
