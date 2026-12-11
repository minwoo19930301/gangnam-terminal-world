// The same neutral paint goes on every model in visual QA; this catches geometry
// silently falling back to one template regardless of any paint or plate palette.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { carBuilder } from '../js/cars/details.js';
import { CAR_SPECS, PASSENGER_BODIES } from '../js/cars/specs.js';
import { carGeometries } from '../js/cars/bake.js';
import { carExterior } from '../js/cars/production-details.js';

const {buildCar}=carBuilder(THREE);
for (const lvl of [0,1,2]){
  const front=new Set(),rear=new Set(), wheel=new Set();
  for(const type of PASSENGER_BODIES){
    const spec=CAR_SPECS[type], g=buildCar(spec,lvl), d=carExterior(spec);
    // All lens traces are visible from their respective travelling directions.
    const examine=(selected,end)=>{
      assert.ok(selected.idx.length>=24,type+' has a real light guide');
      const P=selected.p;
      for(let i=0;i<selected.count;i++){
        assert.ok(P.slice(i*3,i*3+3).every(Number.isFinite));
        assert.ok(end*selected.n[i*3+2]>.2,type+' light faces the correct end');
      }
      return JSON.stringify(d[end>0?'front':'rear']);
    };
    front.add(examine(g.parts.get('lamp_drl'),1));
    rear.add(examine(g.parts.get('lamp_tail'),-1));
    wheel.add(d.rim);
    const near=carGeometries(THREE,type,lvl), limit=[3400,8000,27500][lvl];
    assert.ok((near.paint.index.count+near.trim.index.count)/3<limit,type+' LOD '+lvl+' budget');
  }
  assert.equal(front.size,10,'ten distinct front light-guide geometries');
  assert.equal(rear.size,10,'ten distinct tail-light geometries');
  assert.equal(wheel.size,10,'ten wheel profiles (offset, taper, spoke sweep or face)');
}
const ev=carExterior(CAR_SPECS.cityEv);
assert.equal(ev.nose,'sealed'); assert.equal(ev.valance,'sealed');
assert.equal(carExterior(CAR_SPECS.familyMpv).flank,'slider');
assert.equal(carExterior(CAR_SPECS.taxi),carExterior(CAR_SPECS.car),'taxis remain a livery not an eleventh body');
console.log('OK: ten distinct front/rear lamp geometries and wheel profiles at all three near/medium mesh levels');
