// The six-model cast is shared by walkers, visitors and drivers.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as THREE from 'three';
import { crowdModels, streetModels, crowdBatch, lookOf } from '../js/crowd.js';
import { createPedestrians, WALKER_FAR_LOD } from '../js/pedestrians.js';

const payload = await fs.readFile(new URL('../assets/models/people/street-people.bin', import.meta.url));
const texture = await fs.readFile(new URL('../assets/models/people/street-people.png', import.meta.url));
assert.ok(payload.byteLength + texture.byteLength < 2.2 * 1024 * 1024);
assert.equal(crowdModels.length,18);
assert.equal(crowdModels[0].name,'p56','the original driver remains available as fallback');
assert.equal(streetModels[0].name,'seoul-m01','the seated driver uses the Seoul cast');
assert.equal(streetModels.length,6);
assert.equal(streetModels.filter(m=>m.fem).length,3);
assert.deepEqual(streetModels.map(m=>m.style), ['shirt','cardigan','knit','blouse','suit','stripe']);

assert.deepEqual(streetModels.filter(m=>m.character).map(m=>m.character), ['jiho','eunseo','jaemin','sujin','dongho','yuri']);
const signatures=[];
for (const [mi,m] of streetModels.entries()) {
  const b=crowdBatch(THREE,mi,5,{street:true}), far=crowdBatch(THREE,mi,5,{street:true,far:true});
  assert.equal(b.model.name,m.name);
  assert.ok(b.mesh.isInstancedMesh && b.mesh.count===5);
  assert.equal(b.mesh.material,far.mesh.material,'the same texture and palette survive the LOD switch');
  assert.equal(b.mesh.material.alphaTest,.43,'only transparent hair texture tiles are clipped');
  const looks=Array.from({length:9},(_,i)=>lookOf(mi,i,{street:true}).look);
  assert.equal(new Set(looks.map(x=>x.topKind)).size,5);
  assert.ok(new Set(looks.map(x=>x.bag)).size>=3, 'luggage varies independently of the outfit');
  assert.ok(looks.every(x=>x.style===m.style&&!/패딩|롱코트/.test(x.topKind)));
  const {clips}=m; assert.ok(clips.walk.frames>20 && clips.idle.frames>20);
  for (const [lod,g] of b.levels.entries()) {
    const P=g.attributes.position,N=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,R=g.attributes.role;
    assert.ok(g.index.count/3 < (lod ? 2500 : 9200), 'near and far budget');
    let body = 0;
    for (let j=0; j<g.index.count; j+=3) {
      const region = R.getX(g.index.getX(j));
      if (region !== 0 && region !== 7) body++;
    }
    assert.ok(body < (lod ? 1900 : 5050), 'higher resolution is reserved for the face');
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
    const carry = ['shirt','knit','stripe'].includes(m.style) ? 8 : 9;
    assert.ok(roles.has(carry) && !roles.has(17-carry), 'one accessory type in both LODs');
    for (let i=0; i<P.count; i++) if (R.getX(i)===carry) {
      if (carry===9) assert.equal(J.getX(i),17, 'shopping bag follows the right hand');
      else assert.ok([2,3].includes(J.getX(i)), 'pack follows the spine');
    }
    assert.ok(bones.size >= 19 && Math.max(...bones) < 22);
    assert.ok(g.boundingBox.min.y > -.0041 && g.boundingBox.min.y < .005,'feet sit level with other models');
    if (m.character) {
      // Guard against the trousers bleeding onto a sleeve and a white suit shoulder.
      const bottoms=[], insert=[];
      for (let i=0;i<P.count;i++) {
        if (R.getX(i)===4) bottoms.push(P.getY(i));
        if (R.getX(i)===6) insert.push(Math.abs(P.getX(i)));
      }
      assert.ok(Math.max(...bottoms)<1.11, 'no leg palette on the sleeves');
      assert.ok(m.style==='blouse' ? Math.min(...bottoms)>.5 : Math.min(...bottoms)<.13,
        'skirt hem distinct from full-length trousers at both LODs');
      if (m.style==='suit') assert.ok(insert.length>20 && Math.max(...insert)<.10,
        'the white shirt stays within the lapels');
      assert.ok(Math.abs(g.boundingBox.max.y-m.height)<.01,'both LODs match the character height');
    }
    const groomQuadrant = { 'seoul-f01':[1,0], 'seoul-f03':[0,1] }[m.name];
    if (groomQuadrant) {
      const uv=g.attributes.uv, importedHair=[];
      for (let i=0;i<P.count;i++) if(R.array[i]===2 && uv.getX(i)<1/3 && uv.getY(i)>1/3 && uv.getY(i)<2/3) {
        importedHair.push([Math.floor(uv.getX(i)*6),Math.floor((uv.getY(i)-1/3)*6)]);
      }
      assert.ok(importedHair.length>100 && importedHair.every(([u,v])=>u===groomQuadrant[0] && v===groomQuadrant[1]),
        'distinct licensed strand meshes at both LODs, not the old shared silhouette');
    }
    if (['cardigan','knit','stripe'].includes(m.style)) {
      // The newly tailored top is one continuous topological surface, not three
      // overlapping sleeves/torso shells disguised by shading. Its four boundary
      // loops are the two cuffs, the collar and the hem.
      const uv = g.attributes.uv;
      const tile = m.style === 'stripe' ? 1 : 0;
      const verts = new Map(), edges = new Map(), graph = new Map();
      const join = (adj,a,b) => {
        if (!adj.has(a)) adj.set(a,new Set());
        adj.get(a).add(b);
      };
      const vi = k => {
        const p = [P.getX(k),P.getY(k),P.getZ(k)].map(v=>Math.round(v*1e6)).join(',');
        if (!verts.has(p)) verts.set(p,verts.size);
        return verts.get(p);
      };
      for(let k=0;k<g.index.count;k+=3) {
        const f = [g.index.getX(k),g.index.getX(k+1),g.index.getX(k+2)];
        if (!f.every(j=>R.array[j]===3 && Math.floor(uv.getX(j)*3)===tile && uv.getY(j)>2/3)) continue;
        const v = f.map(vi);
        assert.equal(new Set(v).size,3,'no collapsed sleeve triangles');
        for(let j=0;j<3;j++) {
          const a=v[j],b=v[(j+1)%3],x=Math.min(a,b),y=Math.max(a,b);
          join(graph,a,b);join(graph,b,a);
          const id=x*100000+y;
          edges.set(id,(edges.get(id)??0)+1);
        }
      }
      function components(adj) {
        const seen = new Set();
        let count = 0;
        for (const v of adj.keys()) {
          if (seen.has(v)) continue;
          count++;
          const todo=[v]; seen.add(v);
          while(todo.length) for(const n of adj.get(todo.pop())) if(!seen.has(n)) {
            seen.add(n);todo.push(n);
          }
        }
        return count;
      }
      assert.ok(verts.size>100,'actual stitched geometry is present');
      assert.equal(components(graph),1,'sleeves join the torso across both shoulders');
      assert.ok([...edges.values()].every(n=>n<=2),'no non-manifold sleeve folds at a seam');
      const boundary=new Map();
      for(const [edge,n] of edges) if(n===1) {
        const a=Math.floor(edge/100000),b=edge%100000;
        join(boundary,a,b);join(boundary,b,a);
      }
      assert.ok([...boundary.values()].every(ns=>ns.size===2),'every garment edge closes into a loop');
      assert.equal(components(boundary),4,'two cuffs, neck and hem only');
    }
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
