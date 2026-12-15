// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/characters/hero.js (loadHeroes, makeHero). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The player character is built directly against this skeleton in Blender by tools/build_minjun.py
// (assets/characters/minjun/). Several skinned meshes bound to the skeleton of ./rig.js: the skin (a blink morph), the
// clothes, the shoes, hair cards, brows, lashes (a blink morph), the eyes; at three levels of detail (about 40k, 8k and
// 3k triangles). Parts without a material (hero-mat.js) are not built.
// Life: blinks at irregular intervals, eyes that look at the camera when it is near and in front (with small saccades)
// or straight ahead, and breathing that quickens after a run.
// Changes for this repo: loaded from assets/characters/minjun/ with the r160 GLTFLoader of the importmap; the source's
// own heroes, its other leads (the scanned lead3 surface, its fitted finger joints, the expression morph) are left out.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { BONE_INDEX, REST } from './rig.js';
import { groundShadows, figureCapacity, silhouetteBones } from '../ground-shadows.js';
import { heroMaterials, eyeMaterial, hook } from './hero-mat.js';

export const HERO_URL = 'assets/characters/minjun/';
const LOD_IN = [9, 24], LOD_HYST = 1.5;     // metres: full detail within 9 m, the middle model to 24 m, then the far one

// The viewer and the game must use the same GLB and skin UV layout, even
// across a deployment while the previous face is still cached by the browser.
export async function loadHeroFiles(url, key, textures) {
  const asset = file => {
    const revision = file.endsWith('.glb') || file === 'hero.json' ? 'valid17' : 'valid16';
    return new URL(url + file + '?v=' + revision, document.baseURI).href;
  };
  const man = await fetch(asset('hero.json')).then(r => r.ok ? r.json() : null).catch(() => null);
  const info = man?.[key]; if (!info) return null;
  // The four styles reuse shoes, hair and some skin maps. Resolve the
  // relative paths from the manifest before looking in this avatar's cache.
  const loader = new GLTFLoader(), tl = new THREE.TextureLoader(), T = {};
  const [g] = await Promise.all([loader.loadAsync(asset(key + '.glb')), ...Object.entries(info.tex).map(async ([n, f]) => {
    const path = asset(f);
    if (!textures.has(path)) textures.set(path, tl.loadAsync(path).catch(e => { textures.delete(path); return Promise.reject(e); }));
    T[n] = await textures.get(path);
  })]);
  return { glb: g, textures: T, info };
}

// -> { key, lods: [{ part: geometry }], tex, mats, info } or null
export async function loadHero(key = 'minjun', { url = HERO_URL, fade = { value: 1 }, textures = new Map() } = {}) {
  const files = await loadHeroFiles(url, key, textures);
  if (!files) return null;
  const { glb: g, textures: T, info } = files;
  const lods = [{}, {}, {}];
  g.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const m = /^([a-z0-9]+)_([a-z]+)(?:_(\d))?/.exec(o.name.replace(/\.\d+$/, '')); if (!m) return;
    const geo = o.geometry, bones = o.skeleton.bones, map = bones.map((b) => BONE_INDEX[b.name] ?? 0);
    const si = geo.attributes.skinIndex, n = si.count, arr = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) arr[i * 4 + j] = map[si.getComponent(i, j)];
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(arr, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.2);
    geo.boundingBox = new THREE.Box3(new THREE.Vector3(-2, -0.2, -2), new THREE.Vector3(2, 2.4, 2));
    geo.userData.morphs = o.morphTargetDictionary ? { ...o.morphTargetDictionary } : null;
    if (!geo.attributes.normal) geo.computeVertexNormals();
    // (the skin, cloth and strand materials multiply a vertex colour: white where a model has none)
    if (!geo.attributes.color) geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
    lods[m[3] ? +m[3] : 0][m[2]] = geo;
  });
  return { key, lods, tex: T, mats: heroMaterials(T, key, fade), info, fade };
}

// One chain per avatar, in the local coordinates of the upper chest bone.
// It follows the torso through seated, airborne and bent poses.
export function necklace(bone, fade) {
  const gold = hook(new THREE.MeshStandardMaterial({
    color: 0xffd590, roughness: .24, metalness: .48, emissive: 0x54370b,
  }), 'pendant', { fade });
  const jewel = new THREE.Group();
  jewel.name = 'pendant';
  // Clear the ribbed neckline and the clavicle, then turn down behind
  // the neck. Heights follow the cross-sections of minjun_starter.py.
  const half = [[0,1.355,.114],[.031,1.38,.116],[.044,1.397,.11],
                [.058,1.445,.09],[.060,1.475,.072],[.058,1.493,.055],
                [.056,1.504,.031],[.055,1.509,-.003],[.053,1.507,-.055]];
  const points = [...half, [0,1.51,-.082], ...half.slice(1).reverse().map(([x,y,z])=>[-x,y,z])];
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p).sub(REST.spine3)), true);
  const chain = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, .0018, 6, true), gold);
  const charm = new THREE.Mesh(new THREE.IcosahedronGeometry(.012, 1), gold);
  charm.position.copy(curve.points[0]);
  charm.position.y -= .009;
  charm.scale.set(.88, 1.18, .6);
  jewel.add(chain, charm);
  bone.add(jewel);
  return look => {
    jewel.visible = !!look.necklace;
    jewel.scale.set(look.jacket ? 1.22 : 1, look.jacket ? .86 : 1, look.jacket ? 1.26 : 1);
    jewel.position.z = look.female && !look.jacket ? .002 : 0;
  };
}

const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
export function heroTris(H, lod = 0) {
  let s = 0; for (const g of Object.values(H.lods[lod])) s += tri(g); return s;
}

const NO_SHADOW = ['eyes', 'lashes', 'brows'];

// Broad shade under the body and a smaller, denser shadow under each shoe.
// One draw, using the same per-vertex terrain displacement as the pavement.
function shoeShadows(model, bones, fade, soleRise, sun) {
  const joints = silhouetteBones.map(() => new THREE.Vector3());
  const shadows = groundShadows(THREE, figureCapacity, 'hero ground shadows');
  const { mesh } = shadows;
  mesh.matrixAutoUpdate = false;
  model.add(mesh);
  const feet = [[bones.footL, bones.toeL], [bones.footR, bones.toeR]];
  return (surface, floorY) => {
    mesh.visible = !!surface;
    if (!surface) return;
    // Inherit the model's visibility, but the vertices are already in world
    // space. Cancel the parent transform, including its centre terrain lift.
    mesh.matrix.copy(model.matrixWorld).invert();
    mesh.matrixWorldNeedsUpdate = true;
    const m = model.matrixWorld.elements, x = m[12], z = m[14];
    shadows.add(x, floorY, z, surface, Math.atan2(m[8], m[10]), .26, .46, .55);
    for (let i = 0; i < feet.length; i++) {
      const [foot, toe] = feet[i], rise = soleRise[i];
      const a = foot.matrixWorld.elements, b = toe.matrixWorld.elements;
      const yaw = Math.atan2(b[12] - a[12], b[14] - a[14]);
      const lift = Math.max(0, (a[13] + b[13] - (REST.footL.y + REST.toeL.y) * m[5]) * .5 - m[13] - rise);
      shadows.add(x, floorY + rise, z, surface, yaw, .52 * Math.exp(-lift * 19), .15, .245,
        (a[12] + b[12]) * .5 - x, (a[14] + b[14]) * .5 - z);
    }
    if (sun?.strength && floorY >= -2) {
      for (let i = 0; i < joints.length; i++) {
        const name = silhouetteBones[i], bone = bones[name].matrixWorld;
        const p = joints[i].set(0, name === 'head' ? .105 : 0, 0).applyMatrix4(bone);
        p.x -= x; p.y -= m[13]; p.z -= z;
      }
      shadows.silhouette(x, floorY, z, surface, sun, joints);
    }
    mesh.material.opacity = fade.value;
    shadows.draw();
  };
}

// Builds the meshes of the hero on a skeleton (inside mdlG) and returns its controller. c: { bones, speed } (speed: m/s
// over the ground, for the breathing)
export function makeHero(H, c, mdlG, skeleton, IDENT) {
  const shadows = shoeShadows(mdlG, c.bones, H.fade, c.soleRise, c.sun);
  const eyeMat = eyeMaterial(H.tex, H.key, Object.assign(H.info.eyes.map((e) => e.slice()), { r: H.info.eye_r }), H.fade);
  const levels = H.lods.map((parts, li) => {
    const g = new THREE.Group(); g.name = 'hero_lod' + li; const meshes = {};
    for (const [part, geo] of Object.entries(parts)) {
      const mat = part === 'eyes' ? eyeMat : H.mats[part]; if (!mat) continue;
      const m = new THREE.SkinnedMesh(geo, mat); m.name = 'hero_' + part; m.bind(skeleton, IDENT);
      m.castShadow = !NO_SHADOW.includes(part) && part !== 'hair';
      m.receiveShadow = part !== 'eyes';   // (the brow's shadow from a low sun put the eyes in black by day; the lids' shade is in the eye's shader)
      m.frustumCulled = false;   // (the bounds are of the rest pose; the group is small and always near the camera)
      meshes[part] = m; g.add(m);
    }
    g.visible = li === 0; mdlG.add(g);
    return { g, meshes };
  });
  const morphMeshes = Object.values(levels[0].meshes).filter((m) => m.geometry.userData.morphs);
  const head = c.bones.head, eyeC = H.info.eyes.map((e) => new THREE.Vector3(...e));
  const st = { lod: 0, blinkT: 2 + Math.random() * 2, blink: 0, sacT: 0.6, sac: new THREE.Vector2(), gz: [new THREE.Vector2(), new THREE.Vector2()], breathP: Math.random() * 6, breathRate: 0.24, t: 0 };
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _e = new THREE.Euler(), _cam = new THREE.Vector3(), _hp = new THREE.Vector3();
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  return {
    levels, meshes: levels[0].meshes, eyeMat, wear: H.mats.wear,
    tris: () => heroTris(H, st.lod),
    get lod() { return st.lod; },
    // cam: the camera position in the world; dist: metres from it
    update(dt, cam, dist, surface, floorY) {
      st.t += dt;
      shadows(surface, floorY);
      // level of detail
      let li = st.lod; const want = dist < LOD_IN[0] ? 0 : dist < LOD_IN[1] ? 1 : 2;
      if (want < li && dist < LOD_IN[want] - LOD_HYST) li = want; else if (want > li) li = want;
      if (li !== st.lod) { levels[st.lod].g.visible = false; levels[li].g.visible = true; st.lod = li; }
      if (li > 0) return;
      // blink: every 2 to 6 s, now and then a double blink
      st.blinkT -= dt;
      if (st.blinkT <= 0 && st.blink <= 0) { st.blink = 0.0001; st.blinkT = 1.8 + rnd() * 4.2; if (rnd() < 0.12) st.blinkT = 0.32; }
      let bw = 0;
      if (st.blink > 0) { st.blink += dt; const b = st.blink; bw = b < 0.06 ? b / 0.06 : b < 0.1 ? 1 : b < 0.22 ? 1 - (b - 0.1) / 0.12 : 0; if (b >= 0.22) st.blink = 0; }
      // breathing: slower at rest, quicker and deeper after running
      const spd = Math.abs(c.speed || 0); st.breathRate += ((spd > 3 ? 0.55 : spd > 1 ? 0.33 : 0.24) - st.breathRate) * (1 - Math.exp(-dt * 0.4));
      st.breathP += dt * st.breathRate * Math.PI * 2;
      const br = (0.5 + 0.5 * Math.sin(st.breathP)) * (0.75 + 1.1 * (st.breathRate - 0.24));
      for (const m of morphMeshes) { const d = m.geometry.userData.morphs; if (d.blink !== undefined) m.morphTargetInfluences[d.blink] = bw; }
      H.mats.breath.value = br;
      // gaze: at the camera when it is near and in front of the face, otherwise ahead; small saccades
      st.sacT -= dt; if (st.sacT <= 0) { st.sacT = 0.35 + rnd() * 1.9; st.sac.set((rnd() - 0.5) * 0.09, (rnd() - 0.5) * 0.05); }
      head.updateWorldMatrix(true, false); _m4.copy(head.matrixWorld).invert();
      _cam.copy(cam).applyMatrix4(_m4);                        // the camera in the head's frame (rest: +Z forward)
      _hp.set(0, 0.04, 0.08);
      const toCam = _v.copy(_cam).sub(_hp), dcam = toCam.length(); toCam.normalize();
      // Release the gaze gradually as the camera circles past the
      // cheeks. At speed the walker keeps looking down the street.
      const look = THREE.MathUtils.smoothstep(toCam.z, 0.58, 0.952)
        * (1 - THREE.MathUtils.smoothstep(dcam, 2.6, 4.5))
        * (1 - THREE.MathUtils.smoothstep(spd, 0.25, 2.3));
      for (let i = 0; i < 2; i++) {
        let yaw = st.sac.x, pitch = st.sac.y;
        if (look) { _v.copy(_cam).sub(_hp.set(eyeC[i].x - REST.head.x, eyeC[i].y - REST.head.y, eyeC[i].z - REST.head.z)).normalize(); yaw += look * Math.atan2(_v.x, _v.z); pitch += look * Math.asin(THREE.MathUtils.clamp(_v.y, -1, 1)); }
        yaw = THREE.MathUtils.clamp(yaw, -0.255, 0.255); pitch = THREE.MathUtils.clamp(pitch, -0.2, 0.17);
        const k = 1 - Math.exp(-dt * 17); st.gz[i].x += (yaw - st.gz[i].x) * k; st.gz[i].y += (pitch - st.gz[i].y) * k;
        _q.setFromEuler(_e.set(-st.gz[i].y, st.gz[i].x, 0, 'YXZ')); _m4.makeRotationFromQuaternion(_q);
        (i === 0 ? eyeMat.userData.eye.uGazeL : eyeMat.userData.eye.uGazeR).value.setFromMatrix4(_m4);
      }
    },
  };
}
