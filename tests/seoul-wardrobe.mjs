// The replacement street roster stays distinct from the stock visitor and driver assets.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as THREE from 'three';
import { crowdModels, streetModels, crowdBatch, lookOf } from '../js/crowd.js';
import { createPedestrians, WALKER_FAR_LOD } from '../js/pedestrians.js';

const payload = await fs.readFile(new URL('../assets/models/people/street-people.bin', import.meta.url));
const texture = await fs.readFile(new URL('../assets/models/people/street-people.png', import.meta.url));
assert.ok(payload.byteLength + texture.byteLength < 2.2 * 1024 * 1024);
assert.equal(crowdModels.length,18);
assert.equal(crowdModels[0].name,'p56','the seated driver keeps its existing ID');
assert.equal(streetModels.length,6);
assert.equal(streetModels.filter(m=>m.fem).length,3);
assert.deepEqual(streetModels.map(m=>m.style), ['denim','cardigan','knit','overshirt','bomber','stripe']);

const signatures=[];
for (const [mi,m] of streetModels.entries()) {
  const b=crowdBatch(THREE,mi,5,{street:true}), far=crowdBatch(THREE,mi,5,{street:true,far:true});
  assert.equal(b.model.name,m.name);
  assert.ok(b.mesh.isInstancedMesh && b.mesh.count===5);
  assert.equal(b.mesh.material,far.mesh.material,'the same texture and palette survive the LOD switch');
  assert.equal(b.mesh.material.alphaTest,.43,'only transparent hair/brow texture tiles are clipped');
  const looks=Array.from({length:9},(_,i)=>lookOf(mi,i,{street:true}).look);
  assert.equal(new Set(looks.map(x=>x.topKind)).size,3);
  assert.ok(looks.every(x=>x.style===m.style&&!/패딩|롱코트/.test(x.topKind)));
  const {clips}=m; assert.ok(clips.walk.frames>20 && clips.idle.frames>20);
  for (const [lod,g] of b.levels.entries()) {
    const P=g.attributes.position,N=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,R=g.attributes.role;
    assert.ok(g.index.count/3 < (lod ? 2500 : 7100), 'near and far budget');
    const positions=new Set(),roles=new Set(), bones=new Set();
    for(let i=0;i<P.count;i++) {
      const vals=[P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i)];
      assert.ok(vals.every(Number.isFinite),'geometry is finite');
      assert.ok(W.array[4*i]+W.array[4*i+1]+W.array[4*i+2]+W.array[4*i+3]===255, 'normalised weights');
      for(let j=0;j<4;j++) if(W.array[4*i+j]) bones.add(J.array[4*i+j]);
      positions.add(vals.slice(0,3).map(v=>Math.round(v*1e4)).join(','));
      roles.add(R.array[i]);
    }
    assert.ok([0,1,2,3,4,5].every(r=>roles.has(r)), 'anatomy and costume regions');
    assert.ok(bones.size >= 19 && Math.max(...bones) < 22);
    assert.ok(g.boundingBox.min.y > -.0041 && g.boundingBox.min.y < .005,'feet sit level with other models');
    if (!lod) signatures.push([...positions].filter(p=>Number(p.split(',')[1])>15100).join(':'));
  }
}
assert.equal(new Set(signatures).size,6,'six distinct face/hair meshes, not a palette clone');
const sc=new THREE.Scene();
const peds=createPedestrians({THREE,scene:sc,count:120,phys:{resolve(){},support(){return {y:0};}},osm:{roads:[]}});
assert.equal(peds.walkers.length,120);
assert.equal(sc.children.length,12,'6 styles, two batches each (not per-person draw calls)');
assert.equal(WALKER_FAR_LOD,24);
console.log('OK: six midseason silhouettes with new mesh roles, 120 agents / 12 near-far draws');
