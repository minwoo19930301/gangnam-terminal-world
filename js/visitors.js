// People placed by the place modules (K.person / K.crowd): the people of js/crowd.js, one instanced draw per person
// model, standing in their idle loop or sitting, each with its own look (js/seoul-wardrobe.js; a module's shirt and
// pants colours dress staff and uniforms). Beyond FAR_LOD metres a batch draws the simplified mesh (js/kit.js
// swaps userData.lod by distance).
import { crowdBatch, streetModels, FAR_LOD } from './crowd.js';
import { heightFor } from './people-look.js';

export { crowdClock as visitorClock } from './crowd.js';

// Build varies with the person: slimmer or broader shoulders and a little depth. modelHeight: the mesh's own height.
export function visitorScale(hash, height, out, modelHeight = 1.745) {
  const s = height / modelHeight;
  return out.set(s * (.95 + ((hash >>> 13) % 11) / 100), s, s * (.96 + ((hash >>> 17) % 9) / 100));
}

// A skirt needs a separate seated drape. Use trouser outfits on benches.
const seated = streetModels.flatMap((m, i) => m.legs === 'skirt' ? [] : [i]);
export function visitorModel(hash, sit = false, outfit) {
  if (outfit) {
    // Place modules can request {style, bag:true} for a customer with
    // purchases or {style, apron:true} for service staff in shirt or
    // stripe. Plain garment strings still select the same mesh.
    const style = outfit.style ?? outfit;
    const index = streetModels.findIndex(m => m.style === style && (!sit || m.legs !== 'skirt'));
    if (index >= 0) return index;
  }
  return sit && seated.length ? seated[hash % seated.length] : hash % streetModels.length;
}

export function visitorInstances(THREE, people, indices) {
  const groups = new Map(), meshes = [];
  for (const i of indices) {
    const hash = i * 2654435761 >>> 0, model = visitorModel(hash >>> 21, people[i].sit, people[i].outfit);
    if (!groups.has(model)) groups.set(model, []);
    groups.get(model).push(i);
  }
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3(), scale = new THREE.Vector3();
  for (const [model, group] of groups) {
    const batch = crowdBatch(THREE, model, group.length, { street: true }), { mesh, model: m } = batch;
    mesh.name = 'Visitors ' + m.name;
    // the kit's two-level LOD interface: the full mesh near, the clustered one beyond FAR_LOD
    mesh.userData.lod = batch.levels;
    mesh.userData.lodDistance = FAR_LOD;
    mesh.userData.split = true;
    mesh.userData.visitorModel = model;
    mesh.userData.visitorIds = group;
    // A dense 96 m tile can span both enclosed shopping aisles. Keep the
    // ordinary two-tier policy for single guests and other locations.
    if(group.every(i=>people[i].place==='gotomall'))mesh.userData.mallVisitors=true;
    mesh.userData.seatedClip = m.clips.sit.start * 100 + m.clips.sit.frames;
    group.forEach((i, j) => {
      const p = people[i], hash = i * 2654435761 >>> 0;
      // A standing person without a height of the module's gets one for the model, as the walkers do
      // (js/people-look.js heightFor). The kit's old default made a fifth of them 1.35 to 1.5 m tall.
      // A seated person's hips sit at the model's origin (the seated pose of tools/bake_people.mjs puts them 2 cm
      // behind it), so the seat centre a place gives is used as it is. (The old models had their hips 0.3 m behind.)
      visitorScale(hash, p.h ?? heightFor(m, hash), scale, m.height);
      const sole = p.sit || !m.style ? 0 : .007 * scale.y;
      matrix.compose(point.set(p.x, p.y + sole, p.z), rotation.setFromAxisAngle(up, p.rotY || 0), scale);
      mesh.setMatrixAt(j, matrix);
      batch.dress(j, hash, p);
      batch.play(j, p.sit ? 'sit' : 'idle', ((hash >>> 9) % 1000) / 1000, p.sit ? .25 : .8 + ((hash >>> 19) % 40) / 100);
      // (Every frame of the people's sit clip is seated: no standing first frame to skip, unlike the old models.)
      if (p.browse && !p.sit) batch.browse(j, .35 + ((hash >>> 23) % 30) / 100);
    });
    mesh.instanceMatrix.needsUpdate = true;
    meshes.push(mesh);
  }
  return meshes;
}
