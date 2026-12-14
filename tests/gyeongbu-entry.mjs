// Check the default arrival and the signed street-to-concourse routes with furniture loaded.
import * as THREE from 'three';
import fs from 'node:fs';
import { createPhysics } from '../js/physics.js';
import { createKit } from '../js/kit.js';
import * as gyeongbu from '../js/places/gyeongbu.js';
import { floorArrival } from '../js/floor-arrival.js';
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

kit._.setCurrent('gyeongbu',gyeongbu.meta);
gyeongbu.build(kit);
kit._.buildAllDetail();
const body = { r:.32, height:1.75, step:.5 };
const start = floorArrival(phys, kit._, body, 'gyeongbu', '1F');
const first = kit._.spawns.find(s=>s.place==='gyeongbu');
assert.equal(first.name, '1층 대합실');
assert.deepEqual(start, {x:first.x, y:first.y, z:first.z, yaw:first.yaw});

function clear(x,z,label) {
  const foot = { x,z };
  const y = phys.support(x,z,body.step).y;
  assert.ok(Math.abs(y)<.15,label+' floor');
  assert.equal(phys.ceilingAbove(x,z,y+.1,y+body.height),Infinity,label+' ceiling');
  phys.resolve(foot,body.r,y,y+body.height,body.step);
  assert.ok(Math.hypot(x-foot.x,z-foot.z)<.02,label+' blocked');
}
for(let d=0; d<=12; d+=.1)
  clear(start.x-Math.sin(start.yaw)*d,start.z-Math.cos(start.yaw)*d,'arrival +'+d);
function walk(u1,v1,u2,v2) {
  const count = Math.ceil(Math.hypot(u2-u1,v2-v1)*10);
  for(let i=0;i<=count;i++)for(const offset of [-.25,0,.25]){
    const u = u1+(u2-u1)*i/count+(u1===u2?offset:0);
    const v = v1+(v2-v1)*i/count+(v1===v2?offset:0);
    clear(2.3+.9348*u+.3552*v,-59.24-.3552*u+.9348*v,'u'+u+' v'+v);
  }
}
walk(70,.1,70,36);       // UNIQLO, glazed atrium and information counter
walk(163,.1,163,26);     // Daiso stair and ticket bank
walk(218,.1,218,9);      // around Dunkin
walk(218,9,221,9);
walk(221,9,221,26);
walk(230.5,.1,230.5,26); // beside unit 52
walk(30,6,30,17);
console.log('Gyeongbu 1F arrival and public entrances OK');
