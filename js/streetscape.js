// Shared Blender geometry. Materials follow the scene's terrain and daylight shaders.
import { foliageTile, palette, shapes } from '../assets/models/streetscape/meshes.js';

const library = new WeakMap();
function geometry(THREE, name) {
  let cache = library.get(THREE);
  if (!cache) { cache = new Map(); library.set(THREE, cache); }
  if (cache.has(name)) return cache.get(name);
  const { mm, faces, uv256 } = shapes[name];
  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute('position', new THREE.Float32BufferAttribute(mm.map(v => v / 1000), 3));
  const indices = [], colors = [], materials = palette.map(hex => new THREE.Color(hex));
  for (let i = 0; i < faces.length; i += 4) {
    indices.push(faces[i], faces[i + 1], faces[i + 2]);
    const color = materials[Math.abs(faces[i + 3]) - 1];
    for (let j = 0; j < 3; j++) colors.push(color.r, color.g, color.b);
  }
  indexed.setIndex(indices);
  indexed.computeVertexNormals();
  const result = indexed.toNonIndexed();
  result.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  if (uv256) {
    const encoded = Uint8Array.from(atob(uv256), ch => ch.charCodeAt(0));
    const view = new DataView(encoded.buffer);
    const uv = Float32Array.from({ length: encoded.length / 2 }, (_, i) => view.getInt16(i * 2, true) / 256);
    // Bark samples the opaque half of the foliage atlas.
    for (let i=0;i<uv.length;i+=2) { uv[i]=(uv[i]+4)/16; uv[i+1]/=4; }
    result.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
  // Canopies and tapered tubes share vertex normals; cast lamp housing facets stay flat.
  const pos = result.attributes.position, normals = result.attributes.normal;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < faces.length; i += 4) {
    if (faces[i + 3] > 0) continue;
    const j = i / 4 * 3;
    a.fromBufferAttribute(pos, j); b.fromBufferAttribute(pos, j + 1); c.fromBufferAttribute(pos, j + 2);
    b.sub(a).cross(c.sub(a)).normalize();
    for (let k = j; k < j + 3; k++) normals.setXYZ(k, b.x, b.y, b.z);
  }
  if (species.has(name.replace(/Far$/, ''))) sprout(THREE,result,indices,name.endsWith('Far'));
  result.name = name;
  result.computeBoundingSphere();
  cache.set(name, result);
  return result;
}

// The Blender branch tips carry five crown volumes near, one far. Reuse their
// vertices for overlapping sprays at different angles, preserving trunk, fork,
// species-specific bounds and the original triangle budget.
function sprout(T,geometry,indices,far) {
  const {position,normal,color,uv}=geometry.attributes;
  const parent=Array.from({length:indices.length},(_,i)=>i);
  const root=i=>parent[i]===i?i:(parent[i]=root(parent[i]));
  for(let i=0;i<indices.length;i+=3) {
    const p=root(indices[i]);
    parent[root(indices[i+1])]=p;
    parent[root(indices[i+2])]=p;
  }
  const parts=new Map();
  indices.forEach((id,i)=>{
    const part=root(id);
    if(!parts.has(part))parts.set(part,[]);
    parts.get(part).push(i);
  });
  let phase=0;
  for(const vertices of parts.values()) {
    // Each woody tube uses one paint. The leafy parts have several shades.
    if(vertices.length%6 || vertices.every(i=>color.getY(i)===color.getY(vertices[0])))continue;
    const box=new T.Box3(), point=new T.Vector3(), tint=new T.Vector3();
    for(const i of vertices) {
      box.expandByPoint(point.fromBufferAttribute(position,i));
      tint.add(point.fromBufferAttribute(color,i));
    }
    tint.divideScalar(vertices.length);
    const centre=box.getCenter(new T.Vector3()), extent=box.getSize(new T.Vector3()).multiplyScalar(.5);
    if(far) {
      centre.y+=.2;
      extent.y*=.88;
    }
    const count=vertices.length/6, n=new T.Vector3(), side=new T.Vector3(), up=new T.Vector3();
    phase+=1.315;
    for(let j=0;j<count;j++){
      const a=phase+j*2.39996, v=(j+.5)*2/count-1, r=Math.sqrt(1-v*v);
      n.set(r*Math.cos(a),v,r*Math.sin(a));
      side.set(-Math.sin(a),0,Math.cos(a));
      up.crossVectors(side,n);
      // Offset individual bunches, leaving small windows onto the woody forks.
      // The far crown spans a single volume so its cards meet closer to the axis.
      const scale=(far ? 1.08 : .91)+.11*Math.sin(a*4);
      const reach=(far ? .42 : .60)+.09*Math.cos(a*3);
      for(let k=0;k<6;k++){
        const x=k===1||k===2||k===4?1:-1, y=k===2||k===4||k===5?1:-1;
        const index=vertices[j*6+k];
        point.copy(n).multiplyScalar(reach).addScaledVector(side,-x*scale).addScaledVector(up,y*scale);
        // A curved normal field blends neighbouring sprays into one crown.
        const radius=point.length();
        normal.setXYZ(index,point.x/radius,point.y/radius,point.z/radius);
        const light=(far ? 1.25 : 1.42)+.74*point.y/radius+.24*Math.cos(a*5);
        const warmth=.88+.1*point.y/radius;
        point.multiply(extent).add(centre);
        position.setXYZ(index,point.x,point.y,point.z);
        color.setXYZ(index,tint.x*light*warmth,tint.y*light,tint.z*light);
        uv.setXY(index,.75+x*.247,.5+y*.494);
      }
    }
  }
}

const species = new Set(['zelkova', 'ginkgo', 'pine', 'cherry', 'maple', 'plane']);
// The street and forecourt originally used solid cylinders for these trees.
// Preserve each trunk's original collision ring while instancing the visible tree.
export function plantStreetTree(K, owner, x, z, y, kind, height, radius, trunkHeight, segments) {
  if (!K.areaMayKeep(x-radius,z-radius,x+radius,z+radius,y,y+trunkHeight)) return;
  K.tree(x,z,{y,h:height,kind});
  const ring=Array.from({length:segments},(_,i)=>{
    const a=i/segments*Math.PI*2;
    return [x+radius*Math.cos(a),z+radius*Math.sin(a)];
  });
  K.phys.addPolyWalls(ring,y,y+trunkHeight,.02,owner);
}

export function treeInstances(THREE, trees) {
  const grouped = new Map();
  for (const tree of trees) {
    const kind = species.has(tree.kind) ? tree.kind : 'zelkova';
    if (!grouped.has(kind)) grouped.set(kind, []);
    grouped.get(kind).push(tree);
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const axis = new THREE.Vector3(0, 1, 0), tint = new THREE.Color(), meshes = [];
  const material = canopyMaterial(THREE);
  for (const [kind, group] of grouped) {
    const near = geometry(THREE, kind), far = geometry(THREE, kind + 'Far');
    const mesh = new THREE.InstancedMesh(near, material, group.length);
    mesh.name = 'street tree ' + kind;
    mesh.userData.lod = [near, far];
    mesh.userData.split = true;
    group.forEach(({ x, y, z, h, sourceXZ }, i) => {
      const [sourceX, sourceZ] = sourceXZ ?? [x, z];
      const seed = Math.sin(12.9898*sourceX + 78.233*sourceZ)*43758.5453;
      const rotation = (seed-Math.floor(seed))*Math.PI*2;
      const spread = kind === 'ginkgo' || kind === 'pine' ? 1 : h / 8;
      M.compose(V.set(x, y, z), Q.setFromAxisAngle(axis,rotation),
        S.set(spread*(1+.10*Math.sin(rotation)), h / 8, spread*(1+.12*Math.cos(rotation))));
      mesh.setMatrixAt(i, M);
      const light=.98+.13*Math.sin(3*rotation), warm=.11*Math.cos(2*rotation);
      mesh.setColorAt(i, tint.setRGB(light+warm,light,light-warm));
    });
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    meshes.push(mesh);
  }
  return meshes;
}

const canopyMaterials = new WeakMap();
// Bake once per renderer. A fan of twigs with individually oriented paired
// leaflets breaks up both the crown edge and the light passing through it.
function foliageAtlas() {
  const gray=atob(foliageTile), rgba=new Uint8Array(512*256*4);
  let seed=736;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let y=0;y<256;y++)for(let x=0;x<512;x++){
    const i=(y*512+x)*4;
    // Narrow irregular furrows follow the trunk instead of a repeated grid.
    let tone=153;
    if(x<256) {
      const grain=(x+3*Math.sin(.05*y+.1*x)+2*Math.cos(.074*y))|0;
      tone=gray.charCodeAt((y%64)*64+x%64)*(.73+.27*Math.sin(grain*7)**2);
    }
    rgba[i]=rgba[i+1]=rgba[i+2]=tone;
    rgba[i+3]=x>=40&&x<216?255:0;
  }
  function mark(cx,cy,angle,length,width,tone) {
    const s=Math.sin(angle), c=Math.cos(angle);
    for(let y=Math.max(7,Math.floor(cy-length));y<=Math.min(248,cy+length);y++)
      for(let x=Math.max(7,Math.floor(cx-length));x<=Math.min(248,cx+length);x++) {
        const u=((x-cx)*c+(y-cy)*s)/length, v=((y-cy)*c-(x-cx)*s)/width;
        if(u*u+v*v>1)continue;
        const i=(y*512+x+256)*4, light=tone*(v>0?.81:1);
        rgba[i]=rgba[i+1]=rgba[i+2]=light;
        rgba[i+3]=255;
      }
  }
  // A branch, lateral shoots, pairs of leaves and a terminal leaflet. Unequal
  // lengths break the outline while keeping the centre dense at coarse mip levels.
  for(let i=0;i<10;i++) {
    const a=2.39996*i, radius=72+random()*33, dx=Math.cos(a), dy=Math.sin(a);
    mark(128+dx*radius/2,128+dy*radius/2,a,radius/2,1.45,77);
    const shade=105+random()*55;
    for(let j=0;j<7;j++) {
      const t=.18+.115*j, x=128+dx*t*radius, y=128+dy*t*radius;
      const b=a+(j%2?1:-1)*(.48+.82*random()), length=14+random()*15;
      const tx=Math.cos(b)*length, ty=Math.sin(b)*length;
      mark(x+tx/2,y+ty/2,b,length/2+.5,.84,99);
      for(let k=0;k<9;k++) {
        const angle=b+(k===8?0:(k%2?1:-1)*(.60+random()*.9)), d=(k+1)/9;
        const size=4.5+3*random();
        mark(x+d*tx+size*.76*Math.cos(angle),y+d*ty+size*.76*Math.sin(angle),angle,
          size,2.1+1.6*random(),Math.min(255,shade+t*46+random()*59));
      }
    }
  }
  return rgba;
}

function canopyMaterial(THREE) {
  if (!canopyMaterials.has(THREE)) {
    const map = new THREE.DataTexture(foliageAtlas(), 512, 256);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter;
    map.anisotropy = 2; map.generateMipmaps = true; map.needsUpdate = true;
    const material=new THREE.MeshLambertMaterial({map,vertexColors:true,alphaTest:.27});
    material.defines={STREET_TREE:1};
    canopyMaterials.set(THREE,material);
  }
  return canopyMaterials.get(THREE);
}

const streetMaterials = new WeakMap();
function streetMaterial(THREE) {
  if (!streetMaterials.has(THREE))
    streetMaterials.set(THREE, new THREE.MeshLambertMaterial({ vertexColors: true }));
  return streetMaterials.get(THREE);
}

export function addStreetLamps(K, sites, lensMaterial) {
  if (!sites.length) return;
  const { THREE } = K;
  const body = new THREE.InstancedMesh(geometry(THREE, 'roadLamp'), streetMaterial(THREE), sites.length);
  const lens = new THREE.InstancedMesh(geometry(THREE, 'roadLampLens'), lensMaterial, sites.length);
  body.name = '가로등'; lens.name = '가로등 발광렌즈';
  const M = new THREE.Matrix4();
  sites.forEach(([x, z, yaw, y = 0], i) => {
    K.streetLight?.(x+1.97*Math.sin(yaw),y+8.827,z+1.97*Math.cos(yaw));
    M.makeRotationY(yaw).setPosition(x, y, z);
    body.setMatrixAt(i, M); lens.setMatrixAt(i, M);
  });
  for (const mesh of [body, lens]) {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    K.addMesh(mesh);
  }
}
