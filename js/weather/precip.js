// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Sources: src/fx/rain.js (falling streaks in three depth layers around the camera, all one instanced draw
// whose motion is a closed-form function of time in the vertex shader) and the streak quad of
// src/fx/shared.js (fxQuad). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Changes for this repo: three r160 plain ShaderMaterial with the scene's linear fog, logarithmic depth (the
// page's renderer uses it: without it the drops lose the depth test against every surface), tone mapping and colour
// space (this repo renders straight to the canvas, no post pass); the drops are lit by the air (the fog colour),
// not by a lamp list; no splashes, mist, puddle rings or rainy-hour look (the sky stays js/daylight.js's).
// Snow is new: the same columns with slow, swaying, round flakes.
//
// Each layer is a column of drops that wraps round the camera (a square of half-size R), so the camera never
// leaves the rain and nothing is stepped on the CPU. `amount` (0..1) shows that share of the drops.

const LAYERS = { rain: [700, 6500, 5500], snow: [700, 5000, 4000] };

const VERT = /* glsl */`
  attribute vec4 aSeed; attribute float aKind;
  uniform float uTime, uAmount, uNear, uPixel; uniform vec3 uFall;
  uniform float uCover[8];   // under a cover: the roof's reach from the camera in eight directions (0 in the open)
  varying vec2 vQ; varying float vAlpha;
  #include <common>
  #include <fog_pars_vertex>
  #include <logdepthbuf_pars_vertex>
  vec2 wrapXZ(vec2 p, float R) { vec2 d = p - cameraPosition.xz; d -= 2.0 * R * floor(d / (2.0 * R) + 0.5); return cameraPosition.xz + d; }
  void main() {
    float kind = aKind;
    vQ = position.xy; vAlpha = 0.0;
    // the share of drops this amount shows, and the near layer only with open sky right overhead
    if (aSeed.w > uAmount || (kind < 0.5 && uNear < 0.5)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float R = kind < 0.5 ? 5.0 : kind < 1.5 ? 15.0 : 42.0;
    float Hh = kind < 0.5 ? 7.0 : kind < 1.5 ? 14.0 : 30.0;
    vec2 xz = wrapXZ(aSeed.xy * 2.0 * R + uFall.xz * uTime, R);
  #ifdef SNOW
    // flakes drift as they fall, each on its own slow clock
    xz += vec2(sin(uTime * 0.83 + aSeed.z * 41.0), cos(uTime * 0.61 + aSeed.x * 29.0)) * (0.25 + 0.3 * aSeed.y);
  #endif
    // under a deck or a canopy: nothing falls inside the roof's outline round the camera
    if (uNear < 0.5) {
      vec2 d = xz - cameraPosition.xz;
      float f = mod(atan(d.y, d.x), 6.2831853) / 0.78539816; int i = int(f) % 8;
      if (length(d) < mix(uCover[i], uCover[(i + 1) % 8], fract(f))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    }
    // falling: uFall.y is negative, so the phase decreases with time (drops fall, they do not rise)
    float y = cameraPosition.y - Hh * 0.3 + Hh * fract(aSeed.z + uTime * uFall.y / Hh);
    vec3 c = vec3(xz.x, y, xz.y);
    vec3 toCam = cameraPosition - c; float dist = length(toCam);
    float alpha = (kind < 1.5 ? 0.3 : 0.24) * (1.0 - smoothstep(0.75 * R, R, length(xz - cameraPosition.xz)));
    if (kind < 0.5) alpha *= smoothstep(2.0, 3.5, dist);   // nothing right in front of the lens
    if (alpha < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float minW = dist * uPixel * 0.75;                     // never thinner than about a pixel
    vec3 wp; vec2 q = position.xy;
  #ifdef SNOW
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    float s = kind < 0.5 ? 0.025 : kind < 1.5 ? 0.045 : 0.08;
    s = max(s * (0.7 + 0.6 * aSeed.y), minW * 1.6);
    wp = c + (right * q.x + up * q.y) * s;
    alpha *= 2.6;
  #else
    // a 1/60 s exposure of a drop falling at uFall: a short dash along the fall
    vec3 axis = uFall * (kind < 0.5 ? 0.009 : kind < 1.5 ? 0.016 : 0.024);
    float len = length(axis); vec3 a = axis / len;
    vec3 side = cross(a, toCam); float sl = length(side); side = sl > 1e-5 ? side / sl : vec3(1.0, 0.0, 0.0);
    float w = max(kind < 0.5 ? 0.0008 : kind < 1.5 ? 0.0012 : 0.002, minW);
    wp = c + a * (len * q.y) + side * (w * q.x);
  #endif
    vAlpha = alpha;
    vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <logdepthbuf_vertex>
    #include <fog_vertex>
  }
`;
const FRAG = /* glsl */`
  uniform vec3 uLit;
  varying vec2 vQ; varying float vAlpha;
  #include <common>
  #include <fog_pars_fragment>
  #include <logdepthbuf_pars_fragment>
  void main() {
    #include <logdepthbuf_fragment>
  #ifdef SNOW
    float a = vAlpha * (1.0 - smoothstep(0.3, 1.0, length(vQ)));
  #else
    float a = vAlpha * (1.0 - 0.5 * abs(vQ.x)) * (1.0 - smoothstep(0.5, 1.0, abs(vQ.y)));
  #endif
    if (a < 0.003) discard;
    gl_FragColor = vec4(uLit, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

// A seeded generator, so the drops are the same on every load.
function rand(seed) {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function makeLayer(THREE, kindName, seed) {
  const counts = LAYERS[kindName], total = counts.reduce((a, b) => a + b, 0), rng = rand(seed);
  const seeds = new Float32Array(total * 4), kinds = new Float32Array(total);
  let n = 0;
  counts.forEach((cnt, kd) => { for (let i = 0; i < cnt; i++, n++) { seeds.set([rng(), rng(), rng(), (i + rng()) / cnt], n * 4); kinds[n] = kd; } });
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(kinds, 1));
  geo.instanceCount = total;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 }, uAmount: { value: 0 }, uNear: { value: 1 }, uPixel: { value: 0.001 }, uCover: { value: new Array(8).fill(0) },
    uFall: { value: kindName === 'snow' ? new THREE.Vector3(0.25, -1.1, 0.12) : new THREE.Vector3(0.22, -8.5, 0.12) },
    uLit: { value: new THREE.Color(0.6, 0.62, 0.66) },
  }]);
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: FRAG, defines: kindName === 'snow' ? { SNOW: '' } : {},
    transparent: true, depthWrite: false, fog: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'weather_' + kindName; mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.visible = false;
  return { mesh, uniforms, instances: total };
}

// scene: where the meshes go. update(dt, {rain, snow, shelter, camera, height}) once a frame:
//   shelter: 'open' | 'cover' | 'indoor' | 'under' (js/weather/state.js shelterAt); nothing falls indoors or underground,
//   and under a canopy or a deck only the mid and far layers show, outside the roof's outline (reach).
export function createPrecipitation(THREE, scene) {
  const rain = makeLayer(THREE, 'rain', 0x5eed), snow = makeLayer(THREE, 'snow', 0x5e0f);
  scene.add(rain.mesh, snow.mesh);
  const lit = new THREE.Color(), fog = new THREE.Color(0xcfe0ee);
  let time = 0, outside = 1;
  // reach: under a cover, the roof's reach in eight directions (./state.js coverReach); none: the open sky
  function update(dt, { rain: r = 0, snow: s = 0, shelter = 'open', camera, height = 720, reach = null }) {
    time += dt;
    // through a door the drops thin out over a third of a second instead of vanishing at the threshold
    const inside = shelter === 'indoor' || shelter === 'under';
    outside = inside ? Math.max(0, outside - dt * 3) : Math.min(1, outside + dt * 3);
    const pixel = 2 * Math.tan(camera.fov * Math.PI / 360) / height;
    // the drops scatter the air's own light: the fog colour, a little lifted (dark at night, grey by day)
    if (scene.fog) fog.copy(scene.fog.color);
    for (const [L, fall, gain, floor] of [[rain, r, 1.25, 0.05], [snow, s, 1.7, 0.16]]) {
      const amt = fall * outside;
      L.mesh.visible = amt > 0.003;
      if (!L.mesh.visible) continue;
      const u = L.uniforms;
      u.uTime.value = time; u.uAmount.value = amt; u.uNear.value = shelter === 'open' ? 1 : 0; u.uPixel.value = pixel;
      for (let k = 0; k < 8; k++) u.uCover.value[k] = shelter === 'cover' && reach ? reach[k] : 0;
      lit.copy(fog).multiplyScalar(gain); u.uLit.value.setRGB(Math.max(floor, lit.r), Math.max(floor, lit.g), Math.max(floor * 1.05, lit.b));
    }
  }
  return { update, rain: rain.mesh, snow: snow.mesh, instances: rain.instances + snow.instances };
}
