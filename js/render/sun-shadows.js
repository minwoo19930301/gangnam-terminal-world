// Sun shadows for a mostly static city: one depth atlas, four square tiles.
//  tile 0, 1, 2  static world around the eye (26 m, 105 m, 430 m), redrawn only when the eye or the sun has moved
//  tile 3        people, cars and the player's character (45 m), redrawn every frame
// Receivers sample in world space rebuilt from vViewPosition, which already carries the terrain lift.
import { relief } from '../banpo_relief.js';
import { streetBatchView } from '../static-view.js';

const TILES = [{ r: 26, margin: 5 }, { r: 105, margin: 18 }, { r: 430, margin: 70 }, { r: 45, margin: 0 }];

export function installSunShadows(THREE, atlasSize, reversed) {
  const own = v => { v.clone = () => v; return v; };          // shared by every material: UniformsUtils.clone returns the same object
  const depth = own(new THREE.DepthTexture(atlasSize, atlasSize, THREE.UnsignedIntType));
  depth.compareFunction = reversed ? THREE.GreaterEqualCompare : THREE.LessEqualCompare;
  depth.minFilter = depth.magFilter = THREE.LinearFilter;
  const U = {
    sunMap: { value: depth },
    sunMatrix: { value: TILES.map(() => new THREE.Matrix4()) },
    // x on (0..1), y texel of the atlas, z indoor daylight share, w unused
    sunState: { value: own(new THREE.Vector4(0, 1 / atlasSize, 1, 0)) },
    roomMode: { value: own(new THREE.Vector2(0, 0)) },
    sunDirW: { value: own(new THREE.Vector3(0, 1, 0)) },
  };
  const pars = /* glsl */`
uniform highp sampler2DShadow sunMap;
uniform mat4 sunMatrix[4];
uniform vec4 sunState;
uniform vec3 sunDirW;
uniform vec2 roomMode;
// 9 fetches of a 5x5 tent, each a hardware 2x2 comparison
float sunSpread = 1.;
float sunTent(vec2 uv, float z, vec2 lo, vec2 hi) {
  float t = sunState.y * sunSpread; vec2 p = uv / t, base = floor(p + .5), s = p + .5 - base; base = (base - .5) * t;
  vec2 w0 = 4. - 3.*s, w1 = vec2(7.), w2 = 1. + 3.*s;
  vec2 u0 = (3. - 2.*s)/w0 - 2., u1 = (3. + s)/w1, u2 = s/w2 + 2.;
  #define SUN_TAP(a, b) texture(sunMap, vec3(clamp(base + vec2(a, b)*t, lo, hi), z))
  return (w0.x*(w0.y*SUN_TAP(u0.x,u0.y) + w1.y*SUN_TAP(u0.x,u1.y) + w2.y*SUN_TAP(u0.x,u2.y))
        + w1.x*(w0.y*SUN_TAP(u1.x,u0.y) + w1.y*SUN_TAP(u1.x,u1.y) + w2.y*SUN_TAP(u1.x,u2.y))
        + w2.x*(w0.y*SUN_TAP(u2.x,u0.y) + w1.y*SUN_TAP(u2.x,u1.y) + w2.y*SUN_TAP(u2.x,u2.y))) / 144.;
}
float sunTile(int k, vec3 p, out float edge) {
  vec3 c = (sunMatrix[k] * vec4(p, 1.)).xyz;                  // -1..1 inside the tile
  edge = max(abs(c.x), abs(c.y));
  if (edge > .985) return 1.;
  vec2 corner = vec2(k == 1 || k == 3 ? .5 : 0., k >= 2 ? .5 : 0.), uv = corner + (c.xy*.5 + .5)*.5;
  return sunTent(uv, ${reversed ? 'max(c.z, 0.)' : 'min(c.z*.5 + .5, 1.)'}, corner + 3.*sunState.y, corner + .5 - 3.*sunState.y);
}
// Indoors the near static tile and the moving tile look straight down from under the ceiling: soft shadows of the fixtures.
float overheadLight(vec3 world, vec3 n) {
  if (sunState.z < .5) return 1.;
  sunSpread = 2.2; float e, f; vec3 p = world + n*.05 + vec3(0., .03, 0.);
  float a = sunTile(0, p, e), b = sunTile(3, p, f);
  sunSpread = 1.; return mix(min(a, b), 1., smoothstep(.75, .96, e));
}
float sunlight(vec3 world, vec3 n) {
  if (sunState.x <= 0.) return 1.;
  float facing = dot(n, sunDirW), slope = sqrt(max(0., 1. - facing*facing)), e, f, lit = 1.;
  if (facing <= 0.) return 1.;                                 // N.L already removes it
  if (sunState.z > .5) {                                       // indoors: the sun lives in tiles 1 and 2
    lit = sunTile(1, world + n*(.04 + .30*slope) + sunDirW*.05, e);
    if (e > .985) { lit = sunTile(2, world + n*(.15 + 1.2*slope) + sunDirW*.2, f); lit = mix(lit, 1., smoothstep(.85, .97, f)); }
    return mix(1., lit, sunState.x);
  }
  float a = sunTile(0, world + n*(.010 + .075*slope) + sunDirW*.012, e);
  if (e < .985) {
    lit = a;
    if (e > .82) lit = mix(a, sunTile(1, world + n*(.04 + .30*slope) + sunDirW*.05, f), smoothstep(.82, .97, e));
  } else {
    lit = sunTile(1, world + n*(.04 + .30*slope) + sunDirW*.05, e);
    if (e > .82) { float b = sunTile(2, world + n*(.15 + 1.2*slope) + sunDirW*.2, f); lit = e < .985 ? mix(lit, b, smoothstep(.82, .97, e)) : mix(b, 1., smoothstep(.85, .97, f)); }
  }
  if (lit > 0.) lit = min(lit, sunTile(3, world + n*(.02 + .11*slope) + sunDirW*.02, f));
  return mix(1., lit, sunState.x);
}
`;
  const chunk = THREE.ShaderChunk;
  chunk.lights_pars_begin = pars + chunk.lights_pars_begin;
  chunk.lights_fragment_begin = chunk.lights_fragment_begin
    .replace('IncidentLight directLight;', `IncidentLight directLight;
  float sunVisible = 1.0;
  #if NUM_DIR_LIGHTS > 0
    vec3 sunWorldN = normalize(normal * mat3(viewMatrix));
    vec3 sunWorldP = cameraPosition - vViewPosition * mat3(viewMatrix);
    sunVisible = sunlight(sunWorldP, sunWorldN);
  #endif
  #ifdef ROOM_LIGHT
    #define ROOM_BY_LIGHTS
    vec3 roomN = normalize(normal * mat3(viewMatrix)), roomP = cameraPosition - vViewPosition * mat3(viewMatrix);
    vec2 roomNow = sunState.w > -.5 && roomMode.x > .5 ? roomCell(roomP + .48*roomN) : vec2(0.);
  #endif`)
    .replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= sunVisible;')
    .replace(/#endif\s*#if defined\( RE_IndirectSpecular \)/, `\t#ifdef ROOM_LIGHT\n\t\tirradiance = irradiance * (1. - .92*roomNow.r) + PI * (1. - .09*(1. - smoothstep(.012, .245, ambientLightColor.r))) * roomIrradiance(roomNow, roomN, roomNow.r > .02 && roomN.y > .2 ? mix(1., overheadLight(roomP, roomN), smoothstep(.2, .7, roomN.y)) : 1.);\n\t#endif\n#endif\n#if defined( RE_IndirectSpecular )`);
  for (const name of ['lambert', 'phong', 'standard', 'physical', 'toon']) Object.assign(THREE.ShaderLib[name].uniforms, U);
  return U;
}

export function createSunShadows(THREE, renderer, scene, kit, U, atlasSize, reversed) {
  const half = atlasSize / 2;
  const target = new THREE.WebGLRenderTarget(atlasSize, atlasSize, { depthTexture: U.sunMap.value, format: THREE.RedFormat, type: THREE.UnsignedByteType, generateMipmaps: false });
  renderer.setRenderTarget(target); renderer.clear(true, true, false); renderer.setRenderTarget(null);   // the comparison sampler needs a real depth texture from the first draw
  const world = new THREE.Scene(), moving = new THREE.Scene();
  world.matrixWorldAutoUpdate = moving.matrixWorldAutoUpdate = false;
  const batch = streetBatchView(THREE, world);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); cam.isSunCamera = true;
  // ---- caster materials: position only, no fragment output, no logarithmic depth (early z stays on)
  const strip = s => s.replace('#include <logdepthbuf_vertex>', '').replace('#include <logdepthbuf_pars_vertex>', '');
  const cache = new Map();
  function caster(material) {
    const rigid = !!material.defines?.BANPO_RIGID, cut = material.alphaTest > 0 && !!material.map && !/people/.test(material.name);
    const custom = /people/.test(material.name) ? material : null;
    const key = custom ? 'c' + material.uuid : cut ? 'a' + rigid + material.map.uuid : 'p' + rigid;
    if (cache.has(key)) return cache.get(key);
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...(cut || custom ? { map: material.map, alphaTest: material.alphaTest } : {}) });
    m.defines = { ...(material.defines || {}) }; m.colorWrite = false;
    m.onBeforeCompile = (sh, r) => {
      if (custom) custom.onBeforeCompile(sh, r);
      sh.vertexShader = strip(sh.vertexShader);
      sh.fragmentShader = cut ? 'uniform sampler2D map; varying vec2 vMapUv; void main() { if (texture2D(map, vMapUv).a < .35) discard; gl_FragColor = vec4(1.); }' : 'void main() { gl_FragColor = vec4(1.); }';
    };
    m.customProgramCacheKey = () => 'sun-caster' + (custom ? custom.customProgramCacheKey() : cut ? 'cut' : '') + rigid;
    cache.set(key, m); return m;
  }
  const casts = o => {
    const m = o.material;
    if (!m || Array.isArray(m) || m.transparent || !m.depthWrite || m.isMeshBasicMaterial || m.isShaderMaterial || !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return false;
    return !/shadow|그림자/.test(o.name);
  };
  // ---- proxies
  const proxies = new Map(); let seenChildren = -1, stale = true;
  function proxy(o, dynamic) {
    let p;
    if (o.isInstancedMesh) { p = new THREE.InstancedMesh(o.geometry, caster(o.material), 0); p.instanceMatrix = o.instanceMatrix; p.count = o.count; }
    else if (o.isSkinnedMesh) { p = new THREE.SkinnedMesh(o.geometry, caster(o.material)); p.bind(o.skeleton, o.bindMatrix); p.bindMode = o.bindMode; }
    else p = new THREE.Mesh(o.geometry, caster(o.material));
    p.matrixAutoUpdate = false; p.matrixWorld = o.matrixWorld; p.frustumCulled = false; p.userData.source = o;
    if (o.morphTargetInfluences) { p.morphTargetInfluences = o.morphTargetInfluences; p.morphTargetDictionary = o.morphTargetDictionary; }
    (dynamic ? moving : world).add(p);
    if (!dynamic && !o.isInstancedMesh && o.geometry.index && o.matrixWorld.equals(IDENT)) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); batch.attach(p); }
    return p;
  }
  const IDENT = new THREE.Matrix4(), sphere = new THREE.Sphere();
  function gather() {
    if (scene.children.length === seenChildren) return;
    seenChildren = scene.children.length; stale = true;
    scene.traverse(o => {
      if (!(o.isMesh) || proxies.has(o) || o.userData.noSun) return;
      if (!casts(o)) { proxies.set(o, null); return; }
      if (o.userData.sunStatic === false) { proxies.set(o, null); return; }
      const fleet = o.userData.parkedFleet, people = /people/.test(o.material.name);
      const isStatic = !fleet && !people && !o.userData.dynamic && !o.isSkinnedMesh && (o.isInstancedMesh ? o.instanceMatrix.usage !== THREE.DynamicDrawUsage && !o.userData.lod : o.matrixAutoUpdate === false || o.parent === scene);
      if (o.userData.lod && !people && !fleet) { proxies.set(o, null); return; }  // trees: kit.js records their full, uncompacted rows
      const p = proxy(o, !isStatic); p.userData.dynamic = !isStatic; proxies.set(o, p);
    });
    for (const c of kit.casters.splice(0)) {                     // trees, all instances, coarse level
      const p = new THREE.InstancedMesh(c.geometry, caster(c.material), c.count);
      p.instanceMatrix = new THREE.InstancedBufferAttribute(c.matrices, 16); p.frustumCulled = false; p.matrixAutoUpdate = false; world.add(p);
      p.userData.bounds = c.bounds;
    }
  }
  // ---- tiles
  const tiles = TILES.map((t, k) => ({ ...t, x: Infinity, y: 0, z: 0, dir: new THREE.Vector3(), matrix: U.sunMatrix.value[k] }));
  const up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), view = new THREE.Matrix4(), frustum = new THREE.Frustum(), pm = new THREE.Matrix4();
  const south = new THREE.Vector3(0, 0, 1);
  function draw(k, eye, dir, roof = 0) {
    const t = tiles[k], R = t.r + t.margin, texel = 2 * R / half;
    view.lookAt(dir, at.set(0, 0, 0), roof ? south : up); X.setFromMatrixColumn(view, 0); Y.setFromMatrixColumn(view, 1);
    // whole texels, so a still wall keeps a still edge
    const u = Math.round(eye.dot(X) / texel) * texel, v = Math.round(eye.dot(Y) / texel) * texel, d = eye.dot(dir);
    cam.left = cam.bottom = -R; cam.right = cam.top = R; cam.near = 0; cam.far = roof ? roof + 3.2 : k === 3 ? 160 : 1500;
    cam.updateProjectionMatrix(); reversed?.ortho(cam);
    cam.position.set(0, 0, 0).addScaledVector(X, u).addScaledVector(Y, v).addScaledVector(dir, d + (roof || (k === 3 ? 80 : 900)));
    cam.quaternion.setFromRotationMatrix(view); cam.updateMatrixWorld();
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
    t.matrix.copy(pm); t.x = eye.x; t.y = eye.y; t.z = eye.z; t.dir.copy(dir);
    const list = k === 3 ? moving : world, least = roof ? 0 : [0, .5, 3, 0][k];
    for (const p of list.children) {
      const o = p.userData.source; let show = true;
      if (o) {
        if (p.isInstancedMesh) p.count = o.count;
        if (p.geometry !== o.geometry) p.geometry = o.geometry;
        if (!o.parent) show = false;
        else if (k === 3) { for (let q = o; q && show; q = q.parent) show = q.visible; if (o.isInstancedMesh && !o.count) show = false;
          const s = show && (o.isInstancedMesh ? o.boundingSphere : o.isSkinnedMesh ? null : o.geometry.boundingSphere); if (s && s.radius < 400) { sphere.copy(s).applyMatrix4(o.matrixWorld); show = frustum.intersectsSphere(sphere); } }
        else {
          const s = o.isInstancedMesh ? (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)) : (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere));
          sphere.copy(s).applyMatrix4(o.matrixWorld);
          show = sphere.radius > least && frustum.intersectsSphere(sphere) && (roof || o.userData.cell !== 'U');
        }
      } else if (p.userData.bounds) show = frustum.intersectsSphere(p.userData.bounds);
      p.visible = show;
    }
    target.viewport.set((k & 1) * half, (k >> 1) * half, half, half); target.scissor.copy(target.viewport); target.scissorTest = true;
    renderer.setRenderTarget(target); renderer.clear(false, true, false); renderer.render(list, cam);
    api.calls += renderer.info.render.calls; api.tris += renderer.info.render.triangles;
  }
  let lastRoof = false; const lampDir = new THREE.Vector3(.10, 1, .06).normalize();
  const api = { calls: 0, tris: 0, drawn: '', invalidate() { stale = true; },
    update(eye, state, on, roof = 0) {
      api.calls = api.tris = 0; api.drawn = '';
      const alt = state.altitude, strength = on ? Math.min(1, Math.max(0, (alt - .5) / 2)) : 0;
      U.sunState.value.x = strength; U.sunState.value.z = on && roof ? 1 : 0; if (!strength && !(on && roof)) return false;
      const dir = at.clone().fromArray(state.direction); dir.y = Math.max(dir.y, .05); dir.normalize(); U.sunDirW.value.copy(dir);
      gather();
      const auto = renderer.autoClear, shown = renderer.getRenderTarget(), tone = renderer.toneMapping; renderer.autoClear = false;
      if (!!roof !== lastRoof) { lastRoof = !!roof; tiles[0].x = Infinity; }
      if (stale) { for (const t of tiles) t.x = Infinity; stale = false; }
      let budget = 1;                                          // at most one cached tile a frame once all are valid
      const down = lampDir;
      for (let k = 0; k < 3; k++) {
        if (k && !strength) continue;
        const t = tiles[k], over = roof && k === 0, dirK = over ? down : dir, far = t.x === Infinity || Math.hypot(eye.x - t.x, eye.y - t.y, eye.z - t.z) > t.margin * .9 || t.dir.dot(dirK) < .999995 || (over && Math.abs(eye.y - t.y) > .4);
        if (far && (t.x === Infinity || budget-- > 0)) { draw(k, eye, dirK, over ? roof : 0); api.drawn += k; }
      }
      draw(3, eye, roof ? down : dir, roof);
      renderer.setRenderTarget(shown); renderer.autoClear = auto; renderer.toneMapping = tone; return true;
    }, target, tiles };
  return api;
}
