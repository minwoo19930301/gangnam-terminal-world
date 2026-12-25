import { installSunShadows, createSunShadows } from './sun-shadows.js';
import { installSurfaces } from './surfaces.js';
import { createPost } from './post.js';
const NEUTRAL = /* glsl */`vec3 CustomToneMapping( vec3 color ) {   // Khronos PBR Neutral without its toe: that toe removes a 4 % specular base these materials do not have
  color *= toneMappingExposure; const float start = .76, desat = .12;
  float peak = max(color.r, max(color.g, color.b)); if (peak < start) return color;
  float d = 1. - start, top = 1. - d*d/(peak + d - start); color *= top/peak;
  return mix(color, vec3(top), 1. - 1./(desat*(peak - top) + 1.)); }`;
export function installRender(THREE, sky, reversed) {                       // before any material is compiled
  const c = THREE.ShaderChunk;
  c.tonemapping_pars_fragment = c.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', NEUTRAL);
  const U = installSunShadows(THREE, 4096, reversed);
  const own = v => { v.clone = () => v; return v; };
  Object.assign(U, { surfMode: { value: own(new THREE.Vector4(0, 1, 0, 0)) }, skyZenithC: { value: own(sky.zenith.value) }, skyHorizonC: { value: own(sky.horizon.value) }, skyGroundC: { value: own(sky.ground.value) } });
  for (const n of ['lambert', 'phong', 'standard', 'physical', 'toon']) Object.assign(THREE.ShaderLib[n].uniforms, U);
  // opaque alpha = 1 - ambient share, read by the ambient-occlusion composite
  c.opaque_fragment = c.opaque_fragment.replace('diffuseColor.a = 1.0;', `diffuseColor.a = 1.0;
  #ifdef RE_IndirectDiffuse
    { float all = dot(outgoingLight, vec3(.3333)), amb = dot(reflectedLight.indirectDiffuse, vec3(.3333)); diffuseColor.a = 1. - sunState.w * clamp((amb + max(0., all - amb - dot(reflectedLight.directDiffuse, vec3(.3333))))/max(all, 1e-4), 0., 1.); }
  #endif`);
  installSurfaces(THREE, U);
  return U;
}
export function createRender({ THREE, renderer, scene, camera, kit, daylight, U, shade, roof, reversed }) {
  const sun = createSunShadows(THREE, renderer, scene, kit, U, 4096, reversed), post = createPost(THREE, renderer, camera, reversed);
  const tones = { none: THREE.NoToneMapping, neutral: THREE.CustomToneMapping, agx: THREE.AgXToneMapping, aces: THREE.ACESFilmicToneMapping };
  const s = { shadow: 0, ao: 0, radius: .9, power: 1.35, tone: 'none', exposure: 1, sun: 1, sky: 1, post: 0, samples: 0, show: 0, bounce: 1, room: 0, surf: 0, inval: 0 };
  const lab = window.__lab = { state: s, sunShadows: sun, calls: 0, tris: 0, set(o) {
    Object.assign(s, { shadow: 0, ao: 0, radius: .9, power: 1.35, tone: 'none', exposure: 1, sun: 1, sky: 1, post: 0, samples: 0, show: 0, bounce: 1, room: 0, surf: 0, inval: 0 }, o);
    scene.userData.rig = { sun: s.sun, sky: s.sky, bounce: s.bounce }; daylight.sync(Date.now(), true); sun.invalidate();
  } };
  // GPU time of whole frames and CPU time of the draw call, for the lab's perf mode
  const gl = renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), pend = []; lab.gpu = []; lab.cpu = []; lab.timer = !!ext;
  const plain = renderer.render.bind(renderer), main = camera;
  const frame = (camera = main) => {
    renderer.toneMapping = tones[s.tone]; renderer.toneMappingExposure = s.exposure; renderer.info.autoReset = true;
    const rf = s.room ? roof() : 0; lab.roof = rf;
    const on = sun.update(camera.position, daylight.state, !!s.shadow, rf); U.roomMode.value.x = s.room ? 1 : 0; U.surfMode.value.x = s.surf ? 1 : 0;
    if (shade) shade.real = on;                              // the painted ground field and the capsule silhouettes stand down
    const through = s.post || s.ao;
    U.sunState.value.w = through ? 1 : 0;                    // the canvas has an alpha channel: it must stay 1 there
    if (through) post.begin(s.samples); else renderer.setRenderTarget(null);
    plain(scene, camera);
    lab.calls = renderer.info.render.calls + sun.calls; lab.tris = renderer.info.render.triangles + sun.tris;
    if (through) post.finish(s, camera);
  };
  // The main scene drawn to the canvas goes through the pipeline, whoever asks: the frame loop, the arrival frame, the tests.
  renderer.render = (what, eye) => {
    if (what !== scene || renderer.getRenderTarget()) return plain(what, eye);
    if (reversed && eye.isPerspectiveCamera && eye.projectionMatrix.elements[10] !== 0) reversed.adopt(eye);
    if (eye.parent === null) eye.updateMatrixWorld();
    if (!lab.measure) return frame(eye);
    measured(eye);
  };
  function measured(eye) {
    if (s.inval) sun.invalidate();
    let q = null; if (ext && pend.length < 8) { q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); }
    const t = performance.now(); frame(eye); lab.cpu.push(performance.now() - t);
    if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push(q); }
    while (pend.length && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) { const p = pend.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) lab.gpu.push(gl.getQueryParameter(p, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(p); }
  };
}
