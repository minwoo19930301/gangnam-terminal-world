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
//   - the paint mirrors js/fleet.js's street and sky cube, scaled by the daylight,
//     and the lamps come on after dusk
//   - the plate atlas draws Seoul plates ("12가 3456", taxi "서울 32바 1234"); the source's invented state plates and
//     its cab and patrol lettering are not carried over
// Every material defines BANPO_RIGID: the car's height already includes the terrain (js/banpo_relief.js).

// ---- the car atlas: 2048 x 1024 ---------------------------------------------------------------------------------
// Keep the same texture budget. Each number is assembled from a prefix and
// a four-digit suffix, giving 4096 private and 256 commercial combinations.
// 256x64 cells, rows 0–7 private, 8–9 roof signs and bus displays, 10–13 commercial
// (double height), 14–15 white for the trim's untextured vertices.
export const ATLAS = { cols: 8, rows: 16, privatePlates: 64, taxiPlates: 16, taxiRow: 10 };
export const WHITE_UV = [0.5, 0.0625];
// uv rectangle of plate cell (col, row), rows counted from the top
export const plateCell = (col, row) => [col / 8, 1 - (row + (row>=ATLAS.taxiRow ? 2 : 1)) / 16, (col + 1) / 8, 1 - row / 16];

const PRIVATE_HANGUL = '가나다라마거너더러머버서어저고노도로모보소오조구누두루무부수우주';
const TAXI_HANGUL = '아바사자';
function lcg(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const FONT = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function drawAtlas(g) {
  const r = lcg(20261211), d = (n) => String(Math.floor(r() * n));
  g.fillStyle = '#fff'; g.fillRect(0, 0, 2048, 1024);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const digits = i => String(1000 + (i*593+4837)%9000);
  // Private plates: 520 x 110 mm, split between letters and digits at x=134.
  for (let i = 0; i < ATLAS.privatePlates; i++) {
    const x = (i % 8) * 256, y = Math.floor(i / 8) * 64;
    g.save(); g.translate(x, y); g.scale(1, 64 / 54);
    g.fillStyle = '#f4f4f1'; g.fillRect(0, 0, 256, 54);
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 2.2; g.strokeRect(3, 3, 250, 48);
    const modern = r() < .45, first = 1 + Math.floor(r() * 9);
    if (modern) {
      g.fillStyle = '#194787'; g.fillRect(0,0,22,54);
      g.fillStyle = '#c4d5ef'; g.fillRect(7,9,8,8);
      g.fillStyle = '#eef5fd'; g.font = '700 8px sans-serif'; g.fillText('KOR',11,43);
    }
    const num = first + d(10) + (modern ? d(10) : '') + PRIVATE_HANGUL[i%PRIVATE_HANGUL.length];
    g.fillStyle = '#121212'; g.font = '700 40px ' + FONT;
    g.fillText(num, modern ? 78 : 70, 29, modern ? 103 : 118);
    g.font = '700 44px ' + FONT;
    g.fillText(digits(i), 192, 29, 107);
    g.restore();
  }
  // taxi plates: 335 x 170 mm, two lines on yellow
  for (let i = 0; i < ATLAS.taxiPlates; i++) {
    const x = i % 8 * 256, y = ATLAS.taxiRow * 64 + Math.floor(i/8)*128;
    g.save(); g.translate(x, y);
    g.fillStyle = '#f2c21b'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#1d2a3a'; g.lineWidth = 4; g.strokeRect(5, 5, 246, 118);
    g.fillStyle = '#16233a';
    g.font = '700 34px ' + FONT; g.fillText('서울 ' + (31+i) + TAXI_HANGUL[i%4], 128, 30);
    g.font = '800 62px ' + FONT; g.save(); g.translate(128, 88); g.scale(1.15, 1); g.fillText(digits(i+64), 0, 0); g.restore();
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
  // Three service displays and the matching printed side panels fit in the
  // free half of the taxi sign row. The bus geometry samples inside the edges.
  for (const [i,[route,stop,colour]] of [
    ['142','고속터미널','#1956ab'],['서초14','고속터미널','#287b39'],['서울','고속버스','#812d37'],
  ].entries()) {
    const x = 1024+i*340;
    g.fillStyle='#070b0c'; g.fillRect(x,512,340,64);
    g.font='900 55px '+FONT;
    g.fillStyle='#ffac25'; g.fillText(route,x+63,547,110);
    g.fillStyle='#c0ff85'; g.font='800 41px '+FONT; g.fillText(stop,x+227,547,199);
    g.fillStyle='#f4f5ec'; g.fillRect(x,576,340,64);
    g.fillStyle=colour; g.font='900 56px '+FONT; g.fillText(route,x+65,611,111);
    g.fillRect(x+127,587,3,42);
    g.font='800 34px '+FONT; g.fillText(i===2?'고속버스':'서울버스',x+232,611,189);
  }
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
// aMat.w selects a plate prefix (1), roof lettering (2), plate suffix (3),
// tinted glass (-1), lamp housing (-2) or ordinary trim (0).
const lampGLSL = /* glsl */`
  float lampK = uLampsOn * (vMat.z < 0.5 ? 0.0 : vMat.z < 1.5 ? uNight : vMat.z < 2.5 ? max(uBrake, uNight * 0.3) : vMat.z < 3.5 ? uReverse : 1.0);
  vec3 lampC = vLamp * lampK;
  #ifdef USE_MAP
  if (vMat.w > 1.5 && vMat.w < 2.5) lampC *= texture2D(map, vMapUv).rgb;
  #endif
  totalEmissiveRadiance += lampC;`;

// Standard physical shading uses a prefiltered environment. Add the sharp
// reflection in the clear outer layer before tone mapping, with the same
// world-space sky for the windscreen, chrome, lamp lenses and paint.
const reflection = /* glsl */`
  vec3 eyeDir = normalize(vViewPosition);
  vec3 streetDir = inverseTransformDirection(reflect(-eyeDir, normal), viewMatrix);
  vec3 mirror = textureCube(uCarSky, streetDir).rgb * uReflection;
  float grazing = pow(1.0 - saturate(dot(normal,eyeDir)), 3.0);
`;
const tint = /* glsl */`
  outgoingLight = outgoingLight * 0.24 + mirror * vec3(0.84,0.95,1.0) * (0.16 + 0.46*grazing);
`;
const finish = {
  paint: `outgoingLight = mix(outgoingLight, mirror, 0.095 + 0.35*grazing);`,
  glass: tint + `
    if (vBody.z < -0.5 && abs(vBody.x)<0.65) {
      // Fine heating wires, fading to the tinted screen beyond a few metres.
      float y = vBody.y*27.0, pitch = fwidth(y);
      float wire = 1.0 - smoothstep(0.0, max(0.045,pitch), abs(fract(y)-0.5));
      outgoingLight *= 1.0 - 0.22*wire*(1.0-smoothstep(0.2,0.65,pitch));
    }
  `,
  trim: `
    if (vMat.w < -0.5 && vMat.w > -1.5) {
      ${tint}
    } else if (vMat.w < -1.5 || (vMat.z > 0.0 && vMat.w < 0.5)) {
      // Prismatic texture of a lamp reflector. Suppress detail below a pixel.
      vec2 ribs = vec2(vBody.x+vBody.z, vBody.y)*vec2(85.0,115.0);
      float textureK = 1.0 - smoothstep(0.45,1.0,length(fwidth(ribs)));
      outgoingLight *= 1.0 + 0.24*textureK*sin(6.283*ribs.x)*cos(6.283*ribs.y);
      outgoingLight += mirror*(0.058+0.25*grazing);
    } else if (vMat.y > 0.95) {
      outgoingLight = mix(outgoingLight, mirror, 0.28);
    }
  `,
};

function polish(shader, part, sky, intensity) {
  shader.uniforms.uCarSky = sky;
  shader.uniforms.uReflection = intensity;
  shader.vertexShader = 'varying vec3 vBody;\n' + shader.vertexShader
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBody = position;');
  shader.fragmentShader = 'varying vec3 vBody; uniform samplerCube uCarSky; uniform float uReflection;\n' +
    shader.fragmentShader.replace('#include <opaque_fragment>', reflection+finish[part]+'\n#include <opaque_fragment>');
}

// The metallic base has a fine, irregular grain under a smooth clear layer.
// Pack its roughness (green) and the very small clearcoat normal perturbation
// into one mipmapped tile. At road distance the grain averages to a uniform
// finish, without shimmering from frame to frame.
function lacquerTexture(THREE) {
  const N = 128, data = new Uint8Array(N*N*4), random = lcg(302);
  for (let i=0;i<data.length;i+=4) {
    data[i] = 85+86*random();
    data[i+1] = 85+86*random();
    data[i+2] = data[i+3] = 255;
  }
  const map = new THREE.DataTexture(data,N,N);
  map.name = 'automotive lacquer';
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export function makeCarMaterials(THREE, env) {
  const night = { value: 0 };
  const sky = {value:env}, intensity = {value:1};
  const rigid = (m) => { m.defines = { ...(m.defines || {}), BANPO_RIGID: 1 }; return m; };
  // body paint: a lacquer over a lightly metallic base; the colour is the instance colour (times the vertex colour,
  // which darkens the panel gaps)
  const grain = lacquerTexture(THREE);
  const paint = rigid(new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, metalness: .46,
    roughness: .56, roughnessMap: grain, clearcoat: 1, clearcoatRoughness: .07,
    clearcoatNormalMap: grain, clearcoatNormalScale: new THREE.Vector2(.055,.055), envMap: env }));
  paint.name = 'car paint';
  paint.onBeforeCompile = sh => polish(sh,'paint',sky,intensity);
  // everything else, per vertex (see the header)
  const trimFor = (uniforms) => {
    const m = rigid(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, map: carAtlas(THREE), roughness: 1, metalness: 1, envMap: env }));
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 aMat; attribute vec3 lampRadiance; varying vec4 vMat; varying vec3 vLamp;')
        // The trim's instance colour stores the two plate cells and brake.
        .replace('#include <color_vertex>', `vColor = vec3(1.0);
#ifdef USE_COLOR
  vColor *= color;
#endif
vMat = aMat; vLamp = lampRadiance;
#if defined( USE_MAP ) && defined( USE_INSTANCING_COLOR )
  if (aMat.w == 1.0 || aMat.w == 3.0) {
    float pid = floor((aMat.w == 1.0 ? instanceColor.r : instanceColor.g) * 255.0 + 0.5);
    vMapUv += vec2(mod(pid, 8.0)/8.0, -floor(pid/8.0)/(vMapUv.y<0.4 ? 8.0 : 16.0));
  }
  if (aMat.z == 2.0 && instanceColor.b > 0.5) vMat.z = 4.0;
#endif`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight; uniform float uBrake; uniform float uReverse; uniform float uLampsOn; varying vec4 vMat; varying vec3 vLamp;')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vMat.x;')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vMat.y;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + lampGLSL);
      polish(sh,'trim',sky,intensity);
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
  const glass = rigid(new THREE.MeshPhysicalMaterial({ color: 0x0d2129, metalness: 0, roughness: 0.045, transparent: true, opacity: 0.79, depthWrite: false, envMap: env, specularIntensity: 1, ior: 1.55 }));
  glass.name = 'car glass';
  glass.onBeforeCompile = sh => polish(sh,'glass',sky,intensity);
  // Keep the usual tint on parked cars, with a clearer view of the
  // driver through the windshield when the player takes the wheel.
  const occupiedGlass = glass.clone();
  occupiedGlass.defines = { ...glass.defines };
  occupiedGlass.onBeforeCompile = glass.onBeforeCompile;
  occupiedGlass.name = 'car glass (occupied)';
  occupiedGlass.opacity = .28;
  const all = [paint, trim, parked, glass, occupiedGlass];
  const M = {
    paint, trim, parked, glass, occupiedGlass, night,
    // a trim of its own for one car (the player's): its brake and reversing lamps follow its pedals
    ownTrim() { const u = { uNight: night, uBrake: { value: 0 }, uReverse: { value: 0 }, uLampsOn: { value: 1 } }, m = trimFor(u); m.userData.lamps = u; all.push(m); M.setDaylight(M.daylight, M.altitude); return m; },
    daylight: 1, altitude: 30,
    // altitude: solar elevation in degrees. Reflections follow the sky; lamps come on from about sunset.
    setDaylight(day, altitude = 30) {
      M.daylight = day; M.altitude = altitude;
      intensity.value = day;
      night.value = Math.min(1, Math.max(0, (6 - altitude) / 10));
      // (the cube is a daytime sky: after dark a white car must not mirror it; day runs .02 at night .. 1, and
      // everything at or below .1 keeps the 0.04 floor)
      for (const m of all) m.envMapIntensity = 0.04 + 0.96 * Math.max(0, (day - 0.1) / 0.9);
    },
  };
  M.setDaylight(1);
  return M;
}
