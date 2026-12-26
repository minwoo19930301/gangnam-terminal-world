import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DISTRICTS, districtAt, areaIdForKey, areaIdAt, planArea } from '../js/areas.js';

const osm=JSON.parse(fs.readFileSync(new URL('../data/osm.json',import.meta.url)));
const plans=new Map();
function check(x,z) {
  const id=areaIdForKey('street',[x,0,z],{});
  assert.equal(id,areaIdAt(null,x,0,z));
  if(!plans.has(id)) plans.set(id,planArea(id,{}));
  const plan=plans.get(id);
  for(const owner of ['city','streets']) assert.ok(plan.keep(owner,x,.04,z,1),'missing '+owner+' at '+[x,z]);
}
const [west,north,east,south]=osm.bbox;
for(let x=west+5;x<east;x+=10) for(let z=north+5;z<south;z+=10) check(x,z);
for(const road of osm.roads) for(const [x,z] of road.pts) check(x,z);
for(const [x,z] of [[-70,-2670],[300,-2800],[1450,-2750]]) check(x,z);
assert.equal(districtAt(794,280).id,'core');
assert.equal(districtAt(925,448).id,'core');
// No district's box reaches over another's: a street page builds every building within 60 m of its box.
for (const a of DISTRICTS) for (const b of DISTRICTS) {
  if (a === b) continue;
  const w = Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]), d = Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]);
  assert.ok(w <= 0 || d <= 0, `${a.id} and ${b.id} overlap by ${w} x ${d} m`);
}
const META = JSON.parse(fs.readFileSync(new URL('../js/places/_meta.json', import.meta.url)));
const river = planArea('out:banpo', META).modules;
for (const far of ['gyeongbu', 'centralcity', 'shinsegae', 'jwmarriott', 'famille']) assert.ok(!river.includes(far), 'the river park page builds ' + far);
for (const near of ['hangang', 'streets', 'onebailey', 'banwon']) assert.ok(river.includes(near), 'the river park page misses ' + near);
assert.equal(districtAt(-800, -690).id, 'banpo');
assert.equal(districtAt(-700, 100).id, 'banpo_west');
console.log('Outdoor district geometry retained at every 10 m cell, road vertex and upper river approach.');
