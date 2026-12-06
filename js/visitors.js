// People placed by the place modules (K.person / K.crowd): the CC0 Quaternius
// characters of js/crowd.js, one instanced draw per character model, standing in
// their idle loop or sitting, each with its own clothes, hair and skin.
import { crowdBatch, crowdModels, modelFor } from './crowd.js';

export { crowdClock as visitorClock } from './crowd.js';

// Build varies with the person: slimmer or broader shoulders and a little depth.
export function visitorScale(hash, height, out) {
  const s = height / 1.7;
  return out.set(s * (.94 + ((hash >>> 13) % 13) / 100), s, s * (.96 + ((hash >>> 17) % 9) / 100));
}

export function visitorInstances(THREE, people, indices) {
  const groups = new Map(), meshes = [];
  for (const i of indices) {
    const hash = i * 2654435761 >>> 0, model = modelFor(hash >>> 21);
    if (!groups.has(model)) groups.set(model, []);
    groups.get(model).push(i);
  }
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3(), scale = new THREE.Vector3();
  for (const [model, group] of groups) {
    const batch = crowdBatch(THREE, model, group.length), { mesh } = batch;
    mesh.name = 'Visitors ' + crowdModels[model].name;
    // Visitor batches keep the kit's two-level LOD interface; both levels share the mesh.
    mesh.userData.lod = [mesh.geometry, mesh.geometry];
    mesh.userData.lodDistance = 40;
    mesh.userData.split = true;
    group.forEach((i, j) => {
      const p = people[i], hash = i * 2654435761 >>> 0;
      matrix.compose(point.set(p.x, p.y, p.z), rotation.setFromAxisAngle(up, p.rotY || 0), visitorScale(hash, p.h, scale));
      mesh.setMatrixAt(j, matrix);
      batch.dress(j, hash, p);
      batch.play(j, p.sit ? 'sit' : 'idle', ((hash >>> 9) % 1000) / 1000, p.sit ? .25 : .8 + ((hash >>> 19) % 40) / 100);
      if (p.browse) batch.browse(j, .35 + ((hash >>> 23) % 30) / 100);
    });
    mesh.instanceMatrix.needsUpdate = true;
    meshes.push(mesh);
  }
  return meshes;
}
