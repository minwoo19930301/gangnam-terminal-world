// Compact stationary transforms, per-tree tint and visitor pose colours together for the current camera.
import { groundShadows } from './ground-shadows.js';

// The renderer compacts instances when the camera turns. A visitor who
// starts moving must be removed by their original slot, not a draw index.
const byScene = new WeakMap();
export const placedVisitors = scene => byScene.get(scene) ?? [];

export function visitorView(T,scene,relief){
  // Draw contacts in one batch, reading exactly the visible instance rows after compaction.
  const visitors=[], limit=512;
  const placed = [];
  byScene.set(scene, placed);
  let shadows;
  function footShadows(camera){
    const eye=camera.matrixWorld.elements;
    let used=0;
    for(const mesh of visitors){
      if(!mesh.parent||!mesh.visible||!mesh.count||!mesh.layers.test(camera.layers)||!mesh.matrixWorld.equals(identity))continue;
      if(mesh.boundingSphere&&!camera.isArrayCamera&&!frustum.intersectsSphere(mesh.boundingSphere))continue;
      const rows=mesh.instanceMatrix.array,anim=mesh.geometry.attributes.crowdAnim;
      for(let i=0;i<mesh.count&&used<limit;i++){
        if(anim.getX(i)===mesh.userData.seatedClip)continue;
        const j=i*16,x=rows[j+12],y=rows[j+13],z=rows[j+14];
        const d2=(eye[12]-x)**2+(eye[14]-z)**2;
        if(d2>=24*24||Math.abs(eye[13]-y-relief(x,z))>10)continue;
        const opacity=.32*Math.min(1,(24-Math.sqrt(d2))/8);
        shadows.add(x,y-.007*rows[j+5],z,null,Math.atan2(rows[j+8],rows[j+10]),opacity);
        used++;
      }
    }
    shadows.draw();
  }
  const batches=[],projection=new T.Matrix4(),previous=new T.Matrix4(),frustum=new T.Frustum();
  const identity=new T.Matrix4(),sphere=new T.Sphere(),box=new T.Box3(),instance=new T.Matrix4();
  let generation=0,lastArray=false;
  const before=scene.onBeforeRender;
  scene.onBeforeRender=function(renderer,world,camera,target){
    before?.call(this,renderer,world,camera,target);
    if(!batches.length&&!shadows)return;
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(!projection.equals(previous)||lastArray!==!!camera.isArrayCamera){
      previous.copy(projection);frustum.setFromProjectionMatrix(projection);lastArray=!!camera.isArrayCamera;generation++;
    }
    for(const b of batches){
      if(!b.mesh.visible||!b.mesh.layers.test(camera.layers))continue;
      if(b.capacity<6&&b.seen!==-1)continue; // tiny batches only need repacking when a guest leaves/returns
      const moved=!b.mesh.matrixWorld.equals(identity);
      if(b.seen===generation&&b.moved===moved)continue;
      b.seen=generation;b.moved=moved;
      if(camera.isArrayCamera||moved||b.capacity<6){
        let n=0;
        for(let i=0;i<b.capacity;i++)if(!b.away?.has(i))b.now[n++]=i;
        apply(b,n);continue;
      }
      if(!frustum.intersectsSphere(b.bounds)){apply(b,0);continue;}
      let n=0;
      for(let i=0;i<b.capacity;i++){
        if(b.away?.has(i))continue;
        const offset=i*4;sphere.center.fromArray(b.spheres,offset);sphere.radius=b.spheres[offset+3];
        if(frustum.intersectsSphere(sphere))b.now[n++]=i;
      }
      apply(b,n);
    }
    if(shadows)footShadows(camera);
  };
  function apply(b,count){
    let low=count,high=-1;
    for(let dest=0;dest<count;dest++){
      const src=b.now[dest];
      if(b.drawn[dest]===src)continue;
      b.drawn[dest]=src;low=Math.min(low,dest);high=dest;
      for(const [attribute,source] of b.inputs){
        const size=attribute.itemSize,srcAt=src*size,destAt=dest*size;
        for(let k=0;k<size;k++)attribute.array[destAt+k]=source[srcAt+k];
      }
    }
    if(high>=0)for(const [attribute] of b.inputs){
      attribute.addUpdateRange(low*attribute.itemSize,(high-low+1)*attribute.itemSize);
      attribute.needsUpdate=true;
    }
    b.mesh.count=count;
  }
  return mesh=>{
    if(mesh.userData.seatedClip!=null){
      visitors.push(mesh);
      if(!shadows){
        shadows=groundShadows(T,limit,'Visitor ground shadows');
        scene.add(shadows.mesh);
      }
    }
    if(mesh.count<6 && !mesh.userData.visitorIds)return;
    const capacity=mesh.count,parts=mesh.userData.lod;
    box.makeEmpty();
    for(const g of parts){if(!g.boundingBox)g.computeBoundingBox();box.union(g.boundingBox);}
    const local=box.getBoundingSphere(new T.Sphere()),spheres=new Float32Array(capacity*4);
    const hull=new T.Box3(),drawn=new Uint32Array(capacity);
    for(let i=0;i<capacity;i++){
      mesh.getMatrixAt(i,instance);sphere.copy(local).applyMatrix4(instance);
      sphere.center.y+=relief(instance.elements[12],instance.elements[14]);
      sphere.radius+=.025;sphere.center.toArray(spheres,i*4);spheres[i*4+3]=sphere.radius;
      sphere.getBoundingBox(box);hull.union(box);drawn[i]=i;
    }
    const attrs=[mesh.instanceMatrix,...(mesh.instanceColor?[mesh.instanceColor]:[]),...Object.values(parts[0].attributes).filter(a=>a.isInstancedBufferAttribute)];
    const inputs=attrs.map(a=>[a,a.array.slice()]);
    const batch={mesh,capacity,spheres,drawn,now:new Uint32Array(capacity),bounds:hull.getBoundingSphere(new T.Sphere()),inputs,seen:-1};
    batches.push(batch);
    if(mesh.userData.visitorIds){
      const sources = new Map(inputs);
      const data = name => sources.get(mesh.geometry.attributes[name]);
      batch.away = new Set();
      const matrices = sources.get(mesh.instanceMatrix);
      placed.push({ mesh, matrices, anim: data('crowdAnim'),
        top: data('topColor'), bottom: data('bottomColor'), look: data('look'), away: batch.away,
        // Instance order changes with the camera. Invalidate the old draw slot
        // so even a stationary camera copies this pose on its next render.
        pose(i, values) {
          matrices.set(values, i*16);
          // Slots past mesh.count can still cache this visitor from an older view.
          for (let slot=0; slot<capacity; slot++) {
            if (batch.drawn[slot] === i) batch.drawn[slot] = 0xffffffff;
          }
          batch.seen = -1;
        },
        setAway(i, moving) {
          moving ? batch.away.add(i) : batch.away.delete(i);
          batch.seen = -1;
        },
      });
    }
  };
}
