// The same Blender visitor can be drawn in a single instanced call with a
// different shirt, trousers, hair and bag for every person.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { visitors } from '../assets/models/visitors/geometry.js';

// December in Seoul: long padded coats in black, navy, camel and grey dominate,
// with a few brighter jackets and knitwear.
const shirts = [0x2b3a55,0xf2f2f2,0x9b2c2c,0x1d1d1d,0xc9b28a,0x4a6b3a,0x7a5aa0,0xe8a0a0,0x3b6ea8,0x6a6a6a,0xd9cbb3,0x8a3b4f,0xf0e3c8,0x2f5e5a,
  0x161616,0x1b1f2a,0x262626,0xb08a5a,0x8c6a45,0x55575c,0x3d4048,0x6b2230,0x2e3b2a,0xe9e4da,0x9aa3ad,0x4b3a33];
const pants = [0x1e2430,0x2b2b2b,0x4a4a55,0x22314f,0x7a6a55,0xc8bba4,0x3a3a3a,0x5d6b7a];
const skins = [0xe0b896,0xd8ab84,0xecc8a6,0xe6bf9b,0xd2a17c,0xf0d0b4];
const hairs = [0x15110e,0x231a14,0x3a2a1e,0x1c1c1c,0x5a4636,0x8a8a86,0x2a2420];
const bags = [0xf4efe6,0xc8a15a,0x1b1b1b,0xd94c3d,0x9fb7c9,0xffffff];
const colorNames = ['trousers','shirt','skin','hair','bag'];
const templates = new Map();
let material;

function template(THREE, pose, far) {
  const key = pose + (far ? 'Far' : '');
  if (templates.has(key)) return templates.get(key);
  const names = pose === 'seated' ? ['sitLegs','sitShoes','sitTop','sitSkin','sitHair'] : ['legs','shoes','top','skin','hair'];
  if (pose === 'carrying') names.push('bag');
  const parts = names.map(name => visitors[name + (far ? 'Far' : '')]);
  const g = mergeGeometries(parts);
  const roles = new Uint8Array(g.attributes.position.count);
  let offset = 0;
  parts.forEach((p,i) => {
    roles.fill(i,offset,offset+p.attributes.position.count);
    offset += p.attributes.position.count;
  });
  g.setAttribute('clothingPart',new THREE.BufferAttribute(roles,1));
  g.setAttribute('limb',new THREE.BufferAttribute(limbs(g,roles,pose),1));
  g.name = key;
  templates.set(key,g);
  return g;
}

// Every loft of the Blender figure is its own connected piece. Sort the pieces
// into body (0), left/right leg (1/2) and left/right arm (3/4) by where they sit,
// so the vertex shader can swing them about the hip and the shoulder.
const HIP = .84, SHOULDER = 1.36;
function limbs(g, roles, pose) {
  const n = g.attributes.position.count, out = new Uint8Array(n);
  if (pose === 'seated' || !g.index) return out;
  const parent = Int32Array.from({length:n}, (_,i) => i);
  const find = i => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
  const idx = g.index.array;
  for (let t = 0; t < idx.length; t += 3) {
    const a = find(idx[t]), b = find(idx[t+1]), c = find(idx[t+2]);
    parent[b] = a; parent[find(c)] = a;
  }
  const pos = g.attributes.position, sum = new Map();
  for (let i = 0; i < n; i++) {
    const r = find(i), e = sum.get(r) || [0,0,0,0];
    e[0] += pos.getX(i); e[1] += pos.getY(i); e[2]++; e[3] = Math.max(e[3], roles[i]);
    sum.set(r,e);
  }
  for (let i = 0; i < n; i++) {
    const [sx,sy,k,role] = sum.get(find(i)), x = sx/k, y = sy/k;
    if (role === 5) out[i] = 4; // the bag hangs from the right hand
    else if (y < HIP - .02 && Math.abs(x) > .03) out[i] = x < 0 ? 1 : 2;
    else if (y < SHOULDER + .09 && Math.abs(x) > .15) out[i] = x < 0 ? 3 : 4;
  }
  return out;
}

// Seconds since load, shared by every visitor batch. Gait per instance:
// x phase, y cycle rate (radians/s), z mode (0 still, 1 idle, 2 walking).
export const visitorClock = { value: 0 };

function visitorMaterial(THREE) {
  if (material) return material;
  material = new THREE.MeshLambertMaterial({vertexColors:true});
  const shoe = new THREE.Color(0x232323).r;
  material.onBeforeCompile = shader => {
    shader.uniforms.visitorTime = visitorClock;
    shader.vertexShader = 'attribute float clothingPart;\nattribute float limb;\nattribute vec3 gait;\nuniform float visitorTime;\n' +
      colorNames.map(n => 'attribute vec3 '+n+'Color;').join('\n') + '\n' +
      'vec3 swingVisitor(vec3 p,float pivot,float a){float c=cos(a),s=sin(a),y=p.y-pivot;return vec3(p.x,pivot+y*c-p.z*s,y*s+p.z*c);}\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float phase = gait.x + visitorTime*gait.y;
        float walking = step(1.5,gait.z), idle = step(.5,gait.z)*(1.0-walking);
        float stride = walking*.42*sin(phase);
        float arm = walking*.32*sin(phase) + idle*.05*sin(phase*.5);
        if (limb == 1.0) transformed = swingVisitor(transformed,${HIP},-stride);
        else if (limb == 2.0) transformed = swingVisitor(transformed,${HIP},stride);
        else if (limb == 3.0) transformed = swingVisitor(transformed,${SHOULDER},arm);
        else if (limb == 4.0) transformed = swingVisitor(transformed,${SHOULDER},-arm);
        transformed.y += walking*.022*abs(cos(phase));
        transformed.z += idle*.012*sin(phase*.7)*transformed.y;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vec3 tint = trousersColor;
        if (clothingPart == 1.0) tint = vec3(${shoe});
        else if (clothingPart == 2.0) tint = shirtColor;
        else if (clothingPart == 3.0) tint = skinColor;
        else if (clothingPart == 4.0) tint = hairColor;
        else if (clothingPart == 5.0) tint = bagColor;
        vColor.rgb *= tint;`);
  };
  return material;
}

// One instanced batch of a pose with per-person colours and gait.
export function visitorBatch(THREE, pose, count) {
  const tints = colorNames.map(() => new THREE.InstancedBufferAttribute(new Float32Array(count*3),3));
  const gait = new THREE.InstancedBufferAttribute(new Float32Array(count*3),3);
  const lod = [false,true].map(far => {
    const src = template(THREE,pose,far);
    const g = new THREE.BufferGeometry();
    g.name = src.name;
    g.setIndex(src.index);
    for (const [name,attr] of Object.entries(src.attributes)) g.setAttribute(name,attr);
    colorNames.forEach((name,i) => g.setAttribute(name+'Color',tints[i]));
    g.setAttribute('gait',gait);
    return g;
  });
  const mesh = new THREE.InstancedMesh(lod[0],visitorMaterial(THREE),count);
  mesh.name = 'Visitors '+pose;
  const color = new THREE.Color();
  // Pick clothes, skin, hair and bag from a 32-bit hash.
  function dress(j, hash, p = {}) {
    const palette = [p.pants ?? pants[hash%pants.length],p.shirt ?? shirts[(hash>>>3)%shirts.length],
      skins[(hash>>>7)%skins.length],hairs[(hash>>>11)%hairs.length],bags[(hash>>>5)%bags.length]];
    palette.forEach((hex,k) => { color.setHex(hex); tints[k].setXYZ(j,color.r,color.g,color.b); });
    for (const t of tints) t.needsUpdate = true;
  }
  return { mesh, lod, tints, gait, dress };
}

// Build varies with the person: slimmer or broader shoulders and a little depth.
export function visitorScale(hash, height, out) {
  const s = height/1.7;
  return out.set(s*(.9 + ((hash>>>13)%21)/100), s, s*(.95 + ((hash>>>17)%11)/100));
}

export function visitorInstances(THREE, people, indices) {
  const poses = new Map(), meshes = [];
  for (const i of indices) {
    const pose = people[i].sit ? 'seated' : ((i*2654435761 >>> 0)%5 < 2 ? 'carrying' : 'standing');
    if (!poses.has(pose)) poses.set(pose,[]);
    poses.get(pose).push(i);
  }
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0);
  const point = new THREE.Vector3(), scale = new THREE.Vector3();
  for (const [pose, group] of poses) {
    const { mesh, lod, gait, dress } = visitorBatch(THREE,pose,group.length);
    mesh.userData.lod = lod;
    mesh.userData.lodDistance = 40;
    mesh.userData.split = true;
    group.forEach((i,j) => {
      const p = people[i], hash = i*2654435761 >>> 0;
      matrix.compose(point.set(p.x,p.y,p.z),rotation.setFromAxisAngle(up,p.rotY || 0),visitorScale(hash,p.h,scale));
      mesh.setMatrixAt(j,matrix);
      dress(j,hash,p);
      // Standing and seated people shift their weight now and then.
      gait.setXYZ(j,(hash>>>9)%628/100,.9 + (hash>>>19)%60/100,1);
    });
    mesh.instanceMatrix.needsUpdate = true;
    meshes.push(mesh);
  }
  return meshes;
}
