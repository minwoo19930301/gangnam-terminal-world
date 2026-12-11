// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/vehicles/materials.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Car materials and the car atlas (Korean number plates, taxi roof-sign lettering).
//
// Changes for this repo:
//   - THREE comes in as an argument (no three.js import, see body.js)
//   - two materials instead of the source's twenty, so a batch of instanced cars costs one draw for the paint and
//     one for everything else: every non-paint slot (trim, matte, chrome, glass, lamps, plates, lettering) is baked
//     into one geometry whose `aMat` attribute carries the slot's roughness, metalness, lamp kind and texture flag
//     (bake.js), and whose `lampRadiance` attribute is the light the lamp gives when it is on
//   - no street reflection probe and no rain beads: the paint mirrors js/fleet.js's small sky cube, scaled by the
//     daylight (setCarDaylight), and the lamps come on after dusk
//   - the plate atlas draws Seoul plates ("12가 3456", taxi "서울 32바 1234"); the source's invented state plates and
//     its cab and patrol lettering are not carried over
// Every material defines BANPO_RIGID: the car's height already includes the terrain (js/banpo_relief.js).

// ---- the car atlas: 2048 x 1024 ---------------------------------------------------------------------------------
// v 0.5..1   plates, 8 columns x 4 rows of 256 x 128 px: rows 0-2 white private plates (24), row 3 yellow taxi plates (8)
// v .375..0.5 roof-sign lettering, 512 x 128 px each (specs.js SIGN_UV)
// v 0..0.375  plain white: every untextured vertex samples it (WHITE_UV)
export const ATLAS = { cols: 8, rows: 8, privatePlates: 24, taxiPlates: 8, taxiRow: 3 };
export const WHITE_UV = [0.5, 0.18];
// uv rectangle of plate cell (col, row), rows counted from the top
export const plateCell = (col, row) => [col / 8, 1 - (row + 1) / 8, (col + 1) / 8, 1 - row / 8];

const PRIVATE_HANGUL = '가나다라마거너더러머버서어저고노도로모보소오조구누두루무부수우주';
const TAXI_HANGUL = '아바사자';
function lcg(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const FONT = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function drawAtlas(g) {
  const r = lcg(20261211), d = (n) => String(Math.floor(r() * n));
  g.fillStyle = '#fff'; g.fillRect(0, 0, 2048, 1024);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  // private plates: 520 x 110 mm drawn in a 256 x 54 frame, stretched to the 256 x 128 cell (the geometry undoes it)
  for (let i = 0; i < ATLAS.privatePlates; i++) {
    const x = (i % 8) * 256, y = Math.floor(i / 8) * 128;
    g.save(); g.translate(x, y); g.scale(1, 128 / 54);
    g.fillStyle = '#f4f4f1'; g.fillRect(0, 0, 256, 54);
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 2.2; g.strokeRect(3, 3, 250, 48);
    // the small hologram square of the current plates, at the left
    g.fillStyle = '#c9ccd3'; g.fillRect(9, 9, 11, 14);
    const num = (r() < 0.45 ? d(9) + d(10) + d(10) : (1 + Math.floor(r() * 9)) + d(10)) + PRIVATE_HANGUL[Math.floor(r() * PRIVATE_HANGUL.length)] + ' ' + d(10) + d(10) + d(10) + d(10);
    g.fillStyle = '#121212'; g.font = '700 38px ' + FONT;
    g.save(); g.translate(134, 29); g.scale(0.92, 1); g.fillText(num, 0, 0); g.restore();
    g.restore();
  }
  // taxi plates: 335 x 170 mm, two lines on yellow
  for (let i = 0; i < ATLAS.taxiPlates; i++) {
    const x = i * 256, y = ATLAS.taxiRow * 128;
    g.save(); g.translate(x, y);
    g.fillStyle = '#f2c21b'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#1d2a3a'; g.lineWidth = 4; g.strokeRect(5, 5, 246, 118);
    g.fillStyle = '#16233a';
    g.font = '700 34px ' + FONT; g.fillText('서울 ' + (3 + Math.floor(r() * 2)) + d(10) + TAXI_HANGUL[Math.floor(r() * 4)], 128, 36);
    g.font = '800 62px ' + FONT; g.save(); g.translate(128, 88); g.scale(1.15, 1); g.fillText(d(10) + d(10) + d(10) + d(10), 0, 0); g.restore();
    g.restore();
  }
  // roof-sign lettering: the company cab's 'TAXI' over 서울, the private cab's '개인'
  const sign = (x, bg, fg, big, small) => {
    g.save(); g.translate(x, 512);
    g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
    g.fillStyle = fg; g.font = '800 92px ' + FONT; g.fillText(big, small ? 300 : 256, 68);
    if (small) { g.font = '700 40px ' + FONT; g.fillText(small, 92, 66); }
    g.restore();
  };
  sign(0, '#f7f1e2', '#1c3f8f', 'TAXI', '서울');
  sign(512, '#f7f3e8', '#183a7a', '개인', '서울');
}

const atlases = new WeakMap();
export function carAtlas(THREE) {
  let t = atlases.get(THREE);
  if (t) return t;
  const doc = globalThis.document;
  const c = doc ? doc.createElement('canvas') : globalThis.__makeCanvas?.(2048, 1024);
  if (c) { c.width = 2048; c.height = 1024; }
  const g = c?.getContext('2d');
  if (g && doc) {
    drawAtlas(g);
    t = new THREE.CanvasTexture(c);
    // the Korean web font arrives after the first frame: draw the plates again with it
    doc.fonts?.ready?.then(() => { drawAtlas(g); t.needsUpdate = true; });
  } else {
    // Node tests: a white texture of the same layout (nothing is drawn without a canvas)
    t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    t.needsUpdate = true;
  }
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  atlases.set(THREE, t);
  return t;
}

// ---- materials ----------------------------------------------------------------------------------------------------
// Lamp kinds (aMat.z): 0 off, 1 on after dusk (head, tail, plate lamp, roof sign), 2 brake, 3 reversing, 4 always (DRL)
// Texture flag (aMat.w): 0 none, 1 plate (shifted to the instance's plate cell), 2 lit lettering (glows with its texture)
const lampGLSL = /* glsl */`
  float lampK = uLampsOn * (vMat.z < 0.5 ? 0.0 : vMat.z < 1.5 ? uNight : vMat.z < 2.5 ? max(uBrake, uNight * 0.3) : vMat.z < 3.5 ? uReverse : 1.0);
  vec3 lampC = vLamp * lampK;
  #ifdef USE_MAP
  if (vMat.w > 1.5) lampC *= texture2D(map, vMapUv).rgb;
  #endif
  totalEmissiveRadiance += lampC;`;

export function makeCarMaterials(THREE, env) {
  const night = { value: 0 }, envK = { value: 1 };
  const rigid = (m) => { m.defines = { ...(m.defines || {}), BANPO_RIGID: 1 }; return m; };
  // body paint: a lacquer over a lightly metallic base; the colour is the instance colour (times the vertex colour,
  // which darkens the panel gaps)
  const paint = rigid(new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.28, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.09, envMap: env }));
  paint.name = 'car paint';
  // everything else, per vertex (see the header)
  const trimFor = (uniforms) => {
    const m = rigid(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, map: carAtlas(THREE), roughness: 1, metalness: 1, envMap: env }));
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 aMat; attribute vec3 lampRadiance; varying vec4 vMat; varying vec3 vLamp;')
        // the trim's instance colour is not a colour: its red channel is the plate number (0..255)
        .replace('#include <color_vertex>', `vColor = vec3(1.0);
#ifdef USE_COLOR
  vColor *= color;
#endif
vMat = aMat; vLamp = lampRadiance;
#if defined( USE_MAP ) && defined( USE_INSTANCING_COLOR )
  if (aMat.w > 0.5 && aMat.w < 1.5) { float pid = floor(instanceColor.r * 255.0 + 0.5); vMapUv += vec2(mod(pid, 8.0) / 8.0, -floor(pid / 8.0) / 8.0); }
#endif`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight; uniform float uBrake; uniform float uReverse; uniform float uLampsOn; varying vec4 vMat; varying vec3 vLamp;')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vMat.x;')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vMat.y;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + lampGLSL);
    };
    m.customProgramCacheKey = () => 'car-trim';
    m.name = 'car trim';
    return m;
  };
  const shared = { uNight: night, uBrake: { value: 0 }, uReverse: { value: 0 }, uLampsOn: { value: 1 } };
  const trim = trimFor(shared);
  // parked cars: the same trim with every lamp off (the roof sign of a parked taxi too)
  const parked = trimFor({ ...shared, uLampsOn: { value: 0 } });
  parked.name = 'car trim (parked)';
  // the driven car's glass: tinted and see-through, so its cabin shows
  const glass = rigid(new THREE.MeshPhysicalMaterial({ color: 0x0a1012, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.5, depthWrite: false, envMap: env, specularIntensity: 1, ior: 1.6 }));
  glass.name = 'car glass';
  const all = [paint, trim, parked, glass];
  const M = {
    paint, trim, parked, glass, night,
    // a trim of its own for one car (the player's): its brake and reversing lamps follow its pedals
    ownTrim() { const u = { uNight: night, uBrake: { value: 0 }, uReverse: { value: 0 }, uLampsOn: { value: 1 } }, m = trimFor(u); m.userData.lamps = u; all.push(m); M.setDaylight(M.daylight, M.altitude); return m; },
    daylight: 1, altitude: 30,
    // altitude: solar elevation in degrees. Reflections follow the sky; lamps come on from about sunset.
    setDaylight(day, altitude = 30) {
      M.daylight = day; M.altitude = altitude;
      night.value = Math.min(1, Math.max(0, (6 - altitude) / 10));
      // (the cube is a daytime sky: after dark a white car must not mirror it; day runs .02 at night .. 1, and
      // everything at or below .1 keeps the 0.04 floor)
      for (const m of all) m.envMapIntensity = 0.04 + 0.96 * Math.max(0, (day - 0.1) / 0.9);
    },
  };
  M.setDaylight(1);
  return M;
}
