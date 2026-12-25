// Compact stationary transforms, per-tree tint and visitor pose colours together for the current camera.
import { groundShadows } from './ground-shadows.js';
import { createWall } from './wall-visibility.js';

// The renderer compacts instances when the camera turns. A visitor who
// starts moving must be removed by their original slot, not a draw index.
const byScene = new WeakMap();
export const placedVisitors = scene => byScene.get(scene) ?? [];

// The mall has long parallel aisles and full-height opaque shop backs.
// Recover only uninterrupted, vertical kit quads from the built scene.
// Openings, glass, signs, small props and later detail are never assumed
// solid. The camera and all visitors must be on opposite sides of one
// actual face for its shadow to hide an instance.
function mallPartitions(T,scene){
  const cells=new Map(),active=[],sources=new Set();
  const key=(x,z)=>x*100003+z;
  const step=8,reach=11;
  function add(mesh,a,b,y0,y1,forward){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<1.22||y1-y0<2.12)return;
    // Winding, not authored shading normals, determines the visible side.
    const nx=forward*dz/length,nz=-forward*dx/length;
    const face={mesh,a,nx,nz,wall:createWall({a,b,y0,y1})};
    const loX=Math.floor((Math.min(a[0],b[0])-reach)/step);
    const hiX=Math.floor((Math.max(a[0],b[0])+reach)/step);
    const loZ=Math.floor((Math.min(a[1],b[1])-reach)/step);
    const hiZ=Math.floor((Math.max(a[1],b[1])+reach)/step);
    for(let i=loX;i<=hiX;i++)for(let j=loZ;j<=hiZ;j++){
      const k=key(i,j);
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(face);
    }
  }
  const identity=new T.Matrix4();
  for(const mesh of scene.children){
    const g=mesh.geometry,m=mesh.material;
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.matrixAutoUpdate||mesh.userData.cell!=='U'||
      !mesh.matrixWorld.equals(identity)||!g?.index||!g.boundingBox||!m?.defines?.BANPO_RIGID||
      (!m.isMeshBasicMaterial&&!m.isMeshLambertMaterial)||m.transparent||m.alphaTest||!m.depthWrite||
      m.side!==T.FrontSide||m.wireframe||m.clipIntersection||m.clippingPlanes?.length||
      g.boundingBox.max.y-g.boundingBox.min.y<2.12)continue;
    // The kit gives each emitted quad four new vertices followed by
    // 012 023 or 021 032. Two unrelated triangles cannot form a wall.
    const p=g.attributes.position.array,indices=g.index.array;
    for(let i=0;i+5<indices.length;i+=3){
      const n=indices[i];
      if(n!==indices[i+3])continue;
      const flip=indices[i+1]===n+2;
      if(indices[i+1]!==n+(flip?2:1)||indices[i+2]!==n+(flip?1:2)||
        indices[i+4]!==n+(flip?3:2)||indices[i+5]!==n+(flip?2:3))continue;
      i+=3;
      const a=n*3,c=a+6;
      if(Math.abs(p[a+1]-p[c+1])<2.12)continue;
      const vertical=p[a]===p[a+3]&&p[a+2]===p[a+5],h=vertical?a+3:a+9,b=vertical?a+9:a+3;
      if(p[a]!==p[h]||p[a+2]!==p[h+2]||p[b]!==p[c]||p[b+2]!==p[c+2])continue;
      const dy=p[h+1]-p[a+1];
      if(Math.abs(dy)<2.12||(p[c+1]-p[b+1])*dy<=0)continue;
      const y0=Math.max(Math.min(p[a+1],p[h+1]),Math.min(p[b+1],p[c+1]));
      const y1=Math.min(Math.max(p[a+1],p[h+1]),Math.max(p[b+1],p[c+1]));
      add(mesh,[p[a],p[a+2]],[p[b],p[b+2]],y0,y1,((vertical!==flip)?1:-1)*Math.sign(dy));
    }
  }
  let oldX,oldY,oldZ,oldLayers;
  function visible(mesh,camera){
    return mesh.parent===scene&&mesh.visible&&mesh.material.visible&&mesh.layers.test(camera.layers)&&
      mesh.matrixWorld.equals(identity);
  }
  // A streamed layer may disappear without moving the eye. Invalidate
  // any cached shadows of walls that were on that layer.
  function stale(camera){
    for(const mesh of sources)if(!visible(mesh,camera))return true;
    return false;
  }
  function gather(camera,eye){
    const x=eye[12],y=eye[13],z=eye[14];
    if(x===oldX&&y===oldY&&z===oldZ&&camera.layers.mask===oldLayers&&!stale(camera))return active;
    oldX=x;oldY=y;oldZ=z;oldLayers=camera.layers.mask;
    active.length=0;sources.clear();
    const bin=cells.get(key(Math.floor(x/step),Math.floor(z/step)));
    if(!bin)return active;
    for(const {mesh,a,nx,nz,wall}of bin){
      const along=nx*(x-a[0])+nz*(z-a[1]);
      if(along<Math.max(.34,camera.near*5)||along>reach||!visible(mesh,camera))continue;
      if(wall.project(x,y,z)){active.push(wall);sources.add(mesh);}
    }
    return active;
  }
  return {gather,stale};
}

// Keep one logical visitor batch and its authoritative slots for animation.
// Distant instances use a separate draw while the tile is in its near
// state. Its reduced vertices and pose atlas are shared with the parent.
function distantRows(T,b){
  const part=b.mesh.userData.lod[1],g=new T.BufferGeometry();
  const source=new Map(b.inputs),inputs=[];
  g.setIndex(part.index);
  g.setDrawRange(part.drawRange.start,part.drawRange.count);
  for(const [key,attr]of Object.entries(part.attributes)){
    if(!attr.isInstancedBufferAttribute){g.setAttribute(key,attr);continue;}
    const copy=new T.InstancedBufferAttribute(new attr.array.constructor(attr.array.length),attr.itemSize,attr.normalized);
    g.setAttribute(key,copy);inputs.push([copy,source.get(attr)]);
  }
  g.boundingBox=part.boundingBox;g.boundingSphere=part.boundingSphere;
  const mesh=new T.InstancedMesh(g,b.mesh.material,b.capacity);
  mesh.name=b.mesh.name+' distant';
  mesh.userData.seatedClip=b.mesh.userData.seatedClip;
  mesh.userData.cell=b.mesh.userData.cell;
  mesh.matrixAutoUpdate=false;
  mesh.boundingSphere=b.bounds.clone();
  mesh.layers.mask=b.mesh.layers.mask;
  inputs.push([mesh.instanceMatrix,source.get(b.mesh.instanceMatrix)]);
  b.mesh.add(mesh);
  return {mesh,inputs,drawn:new Uint32Array(b.capacity).fill(0xffffffff),now:b.remote};
}

export function visitorView(T,scene,relief){
  // Draw contacts in one batch, reading exactly the visible instance rows after compaction.
  const visitors=[], limit=512;
  const placed = [];
  byScene.set(scene, placed);
  let shadows,mallWalls;
  function footShadows(camera){
    const eye=camera.matrixWorld.elements;
    let used=0;
    for(const mesh of visitors){
      if(!mesh.parent?.visible||!mesh.visible||!mesh.count||!mesh.layers.test(camera.layers)||!mesh.matrixWorld.equals(identity))continue;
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
    const eye=camera.matrixWorld.elements;
    let partitions;
    if(mallWalls&&camera.isPerspectiveCamera&&mallWalls.stale(camera)){
      generation++;
      partitions=mallWalls.gather(camera,eye);
    }
    for(const b of batches){
      if(!b.mesh.visible||!b.mesh.layers.test(camera.layers))continue;
      if(!b.mall&&b.capacity<6&&b.seen!==-1)continue;
      const moved=!b.mesh.matrixWorld.equals(identity);
      if(b.seen===generation&&b.moved===moved&&b.geometry===b.mesh.geometry)continue;
      b.seen=generation;b.moved=moved;b.geometry=b.mesh.geometry;
      if(b.distant)b.distant.mesh.count=0;
      if(camera.isArrayCamera||moved||(b.capacity<6&&!b.mall)){
        let n=0;
        for(let i=0;i<b.capacity;i++)if(!b.away?.has(i))b.now[n++]=i;
        apply(b,n);continue;
      }
      if(!frustum.intersectsSphere(b.bounds)){apply(b,0);continue;}
      const perPerson=b.mall&&b.geometry===b.mesh.userData.lod[0];
      if(b.mall&&!partitions&&camera.isPerspectiveCamera){
        mallWalls??=mallPartitions(T,scene);
        partitions=mallWalls.gather(camera,eye);
      }
      let n=0,far=0;
      for(let i=0;i<b.capacity;i++){
        if(b.away?.has(i))continue;
        const offset=i*4;sphere.center.fromArray(b.spheres,offset);sphere.radius=b.spheres[offset+3];
        if(!frustum.intersectsSphere(sphere))continue;
        if(b.mall){
          if(partitions?.length&&!b.tilted[i]){
            // Entire animated bounds, including reach, heels and carried
            // objects, must fit behind one uninterrupted opaque face.
            sphere.getBoundingBox(box).expandByScalar(.142);
            let hidden=false;
            for(let k=0;k<partitions.length;k++)if(partitions[k].hides(box)){hidden=true;break;}
            if(hidden)continue;
          }
          if(perPerson){
            const dx=sphere.center.x-eye[12],dz=sphere.center.z-eye[14];
            const at=b.mesh.userData.lodDistance+(b.far[i]?-.817:.415);
            if(dx*dx+dz*dz>at*at){b.far[i]=1;b.remote[far++]=i;continue;}
            b.far[i]=0;
          }
        }
        b.now[n++]=i;
      }
      apply(b,n);
      if(far>0){
        if(!b.distant){b.distant=distantRows(T,b);visitors.push(b.distant.mesh);}
        b.distant.mesh.layers.mask=b.mesh.layers.mask;
        apply(b.distant,far);
      }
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
    if(mesh.userData.mallVisitors){
      batch.mall=true;
      batch.far=new Uint8Array(capacity);
      batch.remote=new Uint32Array(capacity);
      batch.tilted=new Uint8Array(capacity);
    }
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
          if(batch.mall)batch.tilted[i]=Number(Math.abs(values[1])+Math.abs(values[9])>.001);
          // Slots past mesh.count can still cache this visitor from an older view.
          for (let slot=0; slot<capacity; slot++) {
            if (batch.drawn[slot] === i) batch.drawn[slot] = 0xffffffff;
            if (batch.distant?.drawn[slot] === i) batch.distant.drawn[slot] = 0xffffffff;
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
