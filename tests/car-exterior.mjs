// The same neutral paint goes on every model in visual QA; this catches geometry
// silently falling back to one template regardless of any paint or plate palette.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { carBuilder } from '../js/cars/details.js';
import { CAR_SPECS, PASSENGER_BODIES } from '../js/cars/specs.js';
import { carGeometries } from '../js/cars/bake.js';
import { carExterior } from '../js/cars/production-details.js';

const {buildCar,buildWheel}=carBuilder(THREE);
// Compare baked shape with paint and uniform scale removed. A catalog of different
// style names alone would also pass if the exterior builder silently used one style.
function projectedSignature(g, a, b) {
  const lo=[Infinity,Infinity], hi=[-Infinity,-Infinity];
  const xy=[];
  for(let i=0;i<g.count;i++){
    const v=[g.p[i*3+a],g.p[i*3+b]];
    for(let j=0;j<2;j++){lo[j]=Math.min(lo[j],v[j]);hi[j]=Math.max(hi[j],v[j]);}
    xy.push(v);
  }
  return [...new Set(xy.map(v=>v.map((n,j)=>Math.round(1024*(n-lo[j])/(hi[j]-lo[j]||1))).join(',')))].sort().join(';');
}
for (const lvl of [0,1,2]){
  const front=new Set(),rear=new Set(), wheel=new Set();
  for(const type of PASSENGER_BODIES){
    const spec=CAR_SPECS[type], g=buildCar(spec,lvl);
    // All lens traces are visible from their respective travelling directions.
    const examine=(selected,end)=>{
      assert.ok(selected.idx.length>=24,type+' has a real light guide');
      const P=selected.p; let frontFacing=0, minZ=Infinity, maxZ=-Infinity;
      for(let i=0;i<selected.count;i++){
        assert.ok(P.slice(i*3,i*3+3).every(Number.isFinite));
        if(end*selected.n[i*3+2]>.2)frontFacing++;
        minZ=Math.min(minZ,P[3*i+2]); maxZ=Math.max(maxZ,P[3*i+2]);
      }
      assert.ok(frontFacing>selected.count*.43,type+' main optics face the correct end');
      assert.ok(maxZ-minZ>.17,type+' optics continue along the body side instead of sharing a flat plane');
      return projectedSignature(selected,0,1);
    };
    front.add(examine(g.parts.get('lamp_drl'),1));
    rear.add(examine(g.parts.get('lamp_tail'),-1));
    wheel.add(projectedSignature(buildWheel(spec,lvl).rim,1,2));
    const near=carGeometries(THREE,type,lvl), limit=[3400,8000,27500][lvl];
    assert.ok((near.paint.index.count+near.trim.index.count)/3<limit,type+' LOD '+lvl+' budget');
  }
  assert.equal(front.size,10,'ten distinct front light-guide geometries');
  assert.equal(rear.size,10,'ten distinct tail-light geometries');
  assert.equal(wheel.size,10,'ten wheel profiles (offset, taper, spoke sweep or face)');
}
// On the executive only, the two separate fender lenses face outwards
// behind the wheel on both sides; the far mesh doesn't spend triangles on them.
for(const lvl of [0,1,2]){
  const g=buildCar(CAR_SPECS.executive,lvl), lens=g.parts.get('lens');
  const sides=[[],[]];
  for(let i=0;i<lens.count;i++){
    const [x,y,z]=lens.p.slice(3*i,3*i+3);
    if(Math.abs(lens.n[3*i])>.8 && Math.abs(x)>.75 &&
        z>g.anchors.zF-1.42 && z<g.anchors.zF-1.20)
      sides[x>0?1:0].push(y);
  }
  assert.deepEqual(sides[0],sides[1],'mirrored repeater geometry');
  if(!lvl)assert.equal(sides[0].length,0,'repeater culled in far LOD');
  else {
    const y=sides[0].sort((a,b)=>a-b);
    assert.ok(y.length>=16 && y.some((v,i)=>i && v-y[i-1]>.015),'two separate fender lenses');
  }
}
// C-pillar trim separates the glass on both sides of the family MPV and
// is deliberately absent from the far shell.
for (const lvl of [0,1,2]) {
  const sides=[[],[]],m=buildCar(CAR_SPECS.familyMpv,lvl).parts.get('metal');
  for(let i=0;i<m.count;i++){
    const k=i*3,[x,y,z]=m.p.slice(k,k+3),[r,g,b]=m.c.slice(k,k+3);
    if(Math.abs(m.n[k])>.70 && y>1.10 && y<1.82 && z>-1.8 && z<-.65 &&
      Math.abs(r/g-.52/.56)<1e-5 && Math.abs(b/g-.59/.56)<1e-5)
      sides[x>0?1:0].push([Math.abs(x),y,z]);
  }
  assert.equal(sides[0].length,[0,30,63][lvl]);
  assert.deepEqual(sides[0],sides[1],'tapered MPV pillar mirrors precisely');
  if(lvl){
    const min=Math.min(...sides[0].map(v=>v[1])),max=Math.max(...sides[0].map(v=>v[1]));
    assert.ok(max-min>.48,'pillar spans the glass instead of becoming a flat belt stripe');
    const span=row=>Math.max(...row)-Math.min(...row);
    const bot=sides[0].filter(v=>v[1]<min+.09).map(v=>v[2]);
    const top=sides[0].filter(v=>v[1]>max-.09).map(v=>v[2]);
    assert.ok(span(bot)-span(top)>.065,'pillar visibly tapers toward the roof');
  }
}
const ev=carExterior(CAR_SPECS.cityEv);
assert.equal(ev.nose,'sealed'); assert.equal(ev.valance,'sealed');
assert.equal(carExterior(CAR_SPECS.familyMpv).flank,'slider');
assert.equal(carExterior(CAR_SPECS.taxi),carExterior(CAR_SPECS.car),'taxis remain a livery not an eleventh body');
console.log('OK: ten distinct front/rear lamp geometries and wheel profiles at all three near/medium mesh levels');
