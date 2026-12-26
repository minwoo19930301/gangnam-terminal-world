import { apartmentNight, lightApartmentWindows } from './apartment-windows.js';
import { streetBatchView } from './static-view.js';
import { createDeckVisibility } from './deck-visibility.js';
import { visitorInstances } from './visitors.js';
import {visitorView} from './visitor-view.js';
import { drawHardware } from '../assets/models/street-and-lift/draw.js';
import { makeStep, drawStepRails } from '../assets/models/staircase/render.js';
import { createEscalatorRenderer } from '../assets/models/escalator/render.js';
import { surfaceGLSL } from './render/surfaces.js';
import { treeInstances } from './streetscape.js';
import { createRiverWater } from './river-water.js';
import { fleetInstances, vehicleContacts, vehicleSize, vehicleShadows, isCarBody, plateColor, seoulPaint, seoulBody, CAR_FAR_LEVEL, CAR_FAR2_LEVEL, CAR_BODY_LOD, CAR_FAR2_LOD, hideWhenEmpty, carMaterials } from './fleet.js';
import { CAR_SPECS } from './cars/specs.js';
import { carGeometries } from './cars/bake.js';
import { relief, terrainPieces } from './banpo_relief.js';
import { wheelContacts } from './vehicle_ground.js';
// K = construction kit handed to every place module.  See docs/PLACE_API.md for the contract.
// Coordinates: x=east, z=south, y=up, meters. Origin = 고속터미널역. Street level y=0.
import { createTextures, createSignAtlas, makeCanvas } from './textures.js';
import { pointInPoly, polyBBox, polyArea, distanceToPolygonSq } from './physics.js';

export const LEVELS = { B1: -6, B2: -11, B3: -16, B4: -21, B5: -26, B6: -31 };
const TILE = 320;

export function createKit(THREE, scene, { osm, phys, asphalt = null, repairs = null, maxAniso = 8, maxTex = 4096, low = false, keep = null, keepDetail = null, mayKeep = null, canSkip = null, streetView = false, interiorView = false, interiorOwners = null } = {}) {
  // Area loading (js/areas.js): keep(owner, x, y, z, ny) drops primitives/meshes/trees/people outside the loaded area,
  // keepDetail(group) skips lazy detail groups the area does not show. Both null = build everything.
  // mayKeep(owner, x0, z0, x1, z1, y0, y1, sharedShell) is false only when keep() would drop every face in that box.
  const deckVisibility = interiorView ? createDeckVisibility() : null;
  const staticVisibility = streetBatchView(THREE,scene,deckVisibility);
  const streetVisibility = streetView ? staticVisibility : null;
  const clipStaticInstances=visitorView(THREE,scene,relief);
  const T = createTextures(THREE, { maxAniso, asphalt, low });
  // big atlas pages mean fewer materials → fewer draw calls (the bottleneck on slow CPUs); low tier draws signs
  // at a lower pixel density (resolution only — every sign is still there)
  const PAGE = Math.min(4096, maxTex);
  const atlas = createSignAtlas(THREE, { size: PAGE, quality: low ? 0.55 : 0.72 });
  const buckets = new Map();
  const materials = new Map();
  const tmpC = new THREE.Color();
  const frameFns = [], interactables = [], spawns = [], zonesList = [], elevators = [], claims = new Set(), mapMarks = [];
  const trees = [], people = [], parked = [], parkedInstances = [];
  const parkedParts = new WeakMap();
  let buildingVehicle = null;
  const groundHoles = [];
  const stats = { boxes: 0, quads: 0, signs: 0 };
  let current = null; // current place id (for attribution in stats/errors)
  const perPlace = {};

  // ---------- materials ----------
  function matFor(key) {
    if (materials.has(key)) return materials.get(key);
    let m;
    if (key === 'vc') m = new THREE.MeshLambertMaterial({ vertexColors: true });
    else if (key === 'glass') m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
    else if (key === 'emit') m = new THREE.MeshBasicMaterial({ vertexColors: true });
    else if (key === 'hanRiver') m = createRiverWater(THREE,scene,onFrame);
    else if (key === 'water') { const s = T.surface('water'); m = new THREE.MeshLambertMaterial({ map: s.tex, vertexColors: true, transparent: true, opacity: 0.92 }); }
    else if (key.startsWith('sign:')) { const p = atlas.pages[+key.slice(5)]; m = new THREE.MeshBasicMaterial({ map: p.t, side: THREE.FrontSide, alphaTest: 0.35 }); }
    else if (key.startsWith('floortext:')) { // paint on a floor: unlit by day exactly like a sign, but it goes dark with its floor at night
      m = new THREE.MeshLambertMaterial({ map: atlas.pages[+key.slice(10)].t, side: THREE.FrontSide, alphaTest: 0.35 });
      addBounce(m, '', false, 'outgoingLight = mix(diffuseColor.rgb, outgoingLight, 1.0 - smoothstep(.012, .245, ambientLightColor.r));\n#include <envmap_fragment>');
      materials.set(key, m); return m;
    }
    else if (key.startsWith('arr:')) {
      m = new THREE.MeshLambertMaterial({ map: dummyMap, vertexColors: true });
      m.userData.arr = texArrays[+key.slice(4)];
      groundMask(m, null, m.userData.arr.userData.groundLayers);
      addBounce(m, '', true);
      const layer=m.userData.arr.userData.apartmentLayer;
      if(layer!==undefined) lightApartmentWindows(m,apartmentNight(K),'paint',layer);
      materials.set(key, m); return m;
    }
    else if (key.startsWith('tex:')) { const s = T.surface(key.slice(4)); m = new THREE.MeshLambertMaterial({ map: s.tex, vertexColors: true }); groundMask(m, key); }
    else if (key.startsWith('ctex:')) { const s = customTex.get(key.slice(5)); m = new THREE.MeshLambertMaterial({ map: s.tex, vertexColors: true, transparent: !!s.transparent, alphaTest: s.transparent ? 0.3 : 0, side: s.doubleSide ? THREE.DoubleSide : THREE.FrontSide }); if (!s.transparent) groundMask(m, key); }
    else if (/^gl\d+:/.test(key)) { // polished surface: the base material plus a blurred warm-interior reflection
      const i = key.indexOf(':'), g = +key.slice(2, i) / 10, base = key.slice(i + 1);
      if (base === 'vc') m = new THREE.MeshLambertMaterial({ vertexColors: true });
      else if (base.startsWith('tex:')) m = new THREE.MeshLambertMaterial({ map: T.surface(base.slice(4)).tex, vertexColors: true });
      else if (base.startsWith('ctex:')) m = new THREE.MeshLambertMaterial({ map: customTex.get(base.slice(5)).tex, vertexColors: true });
      else throw new Error('gloss needs a colour or texture material, got ' + base);
      m.envMap = glossEnv(); m.combine = THREE.MixOperation; m.reflectivity = 0.5 * g;
    }
    else throw new Error('unknown material key ' + key);
    // GLOSS_NIGHT is not applied: exit stairs and halls outside any lit zone lost the shine that keeps them readable at night.
    if (m.isMeshLambertMaterial) addBounce(m, '', false, '', key);
    if (key==='tex:apt') lightApartmentWindows(m,apartmentNight(K),'paint');
    materials.set(key, m); return m;
  }
  // Shared reflection map for polished floors/stone ({ gloss }): a soft interior — bright ceiling with downlight pools,
  // warm walls fading to a darker floor. Not a mirror of the actual room, but it gives marble/terrazzo/lacquer their sheen.
  let glossCube = null;
  function glossEnv() {
    if (glossCube) return glossCube;
    const S = 128, faces = [];
    for (let f = 0; f < 6; f++) {
      const cv = makeCanvas(S, S), g = cv.getContext('2d');
      if (f === 2) { // +y ceiling
        g.fillStyle = '#e9e1d4'; g.fillRect(0, 0, S, S);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + 0.5) * S / 4, y = (j + 0.5) * S / 4, r = g.createRadialGradient ? g.createRadialGradient(x, y, 0, x, y, S / 7) : null; if (r && r.addColorStop) { r.addColorStop(0, '#fffaf0'); r.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = r; } else g.fillStyle = '#fffaf0'; g.fillRect(x - S / 7, y - S / 7, S / 3.5, S / 3.5); }
      } else if (f === 3) { g.fillStyle = '#5a5248'; g.fillRect(0, 0, S, S); } // -y floor
      else { // sides: light top band (ceiling edge), warm walls, darker bottom
        const lg = g.createLinearGradient ? g.createLinearGradient(0, 0, 0, S) : null;
        if (lg && lg.addColorStop) { lg.addColorStop(0, '#f4eee4'); lg.addColorStop(0.35, '#c9b9a2'); lg.addColorStop(0.6, '#8d7d6a'); lg.addColorStop(1, '#4e463d'); g.fillStyle = lg; } else g.fillStyle = '#a89886';
        g.fillRect(0, 0, S, S);
        g.fillStyle = 'rgba(255,248,235,0.4)'; for (let i = 0; i < 3; i++) g.fillRect((i + 0.3) * S / 3, S * 0.38, S / 9, S * 0.16); // shop windows
      }
      faces.push(cv);
    }
    glossCube = new THREE.CubeTexture(faces); glossCube.colorSpace = THREE.SRGBColorSpace; glossCube.needsUpdate = true;
    return glossCube;
  }
  // Bounce light for downward faces. Lambert ceilings only see the hemisphere's ground colour (divided by pi),
  // so lit interiors read grey; real ceilings get light reflected from floors and fixtures. This adds a
  // diffuse term scaled by how much the surface faces down (world space). bounce.value is set by main.js
  // (lower at night).
  const bounce = { value: 0.55 };
  // Texture arrays: textures of the same size share one sampler2DArray (one material, one draw call per tile);
  // each vertex carries its layer. Repeat wrapping and mipmaps work per layer exactly as with separate textures.
  const ARRAY_MAP = `#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture(uTexArr, vec3(vMapUv, vLayer));
  diffuseColor *= sampledDiffuseColor;
#endif`;
  // Weather on the outdoor ground (js/weather/): wet asphalt and paving go darker with a sky sheen at grazing
  // angles, snow lies on up-facing outdoor surfaces. Only the materials (or texture-array layers) named in
  // WET_TEX / COVER_TEX, and only faces that look up; at wet 0 and cover 0 the output is unchanged.
  const ground = { wet: { value: 0 }, cover: { value: 0 }, sky: { value: new THREE.Color() } };
  const WET_TEX = {
    asphalt: 1, sidewalk: .85, concrete: .7, 'streets-pavers': .85, 'streets-arch-pavers': .85,
    'streets-granite': .8, 'streets-tactile': .75, 'streets-grate': .78, 'streets-paint': .87, 'streets-iron': .9
  };
  const COVER_TEX = {
    asphalt: .55, sidewalk: .9, concrete: .85, grass: .95, roofgravel: 1,
    'streets-pavers': .9, 'streets-arch-pavers': .9, 'streets-granite': .88, 'streets-tactile': .85,
    'streets-grate': .82, 'streets-paint': .55, 'streets-iron': .55
  };
  const groundName = key => key.replace(/^c?tex:/, '');
  function groundMask(m, key, layers) {
    const name = key ? groundName(key) : null;
    const expr = (table) => {
      if (name) return table[name] ? table[name].toFixed(2) : '';
      const terms = Object.entries(table).filter(([n]) => layers?.[n] !== undefined).map(([n, w]) => `(abs(vLayer - ${layers[n].toFixed(1)}) < 0.5 ? ${w.toFixed(2)} : 0.0)`);
      return terms.join(' + ');
    };
    const wet = expr(WET_TEX), cover = expr(COVER_TEX);
    if (wet || cover) m.userData.groundWeather = { wet: wet || '0.0', cover: cover || '0.0',
      paveMask: expr({sidewalk:1, 'streets-pavers':1, 'streets-arch-pavers':1}) || '0.0',
      roadMask: expr({asphalt: 1}) || '0.0', paintMask: expr({'streets-paint': 1}) || '0.0',
      road: !!asphalt && (name === 'asphalt' || layers?.asphalt !== undefined) };
  }
  // One greyscale linear texture for broad-scale wear and sealed cuts.
  // Downscale for phones; all districts and ground layers share the sampler.
  let repairMap = null;
  if (asphalt && repairs) {
    const size = low ? 512 : 1024;
    const tile = makeCanvas(size,size);
    tile.getContext('2d').drawImage(repairs,0,0,size,size);
    repairMap = new THREE.CanvasTexture(tile);
    repairMap.wrapS = repairMap.wrapT = THREE.RepeatWrapping;
    repairMap.anisotropy = Math.min(maxAniso,4);
  }
  // Both the particle and the resurfacing scales are in world metres. This
  // also works on roads whose UVs restart at every ramp, bend or junction.
  function roadMap(g, atlas) {
    const sample = uv => atlas ? `texture(uTexArr, vec3(${uv}, vLayer))` : `texture2D(map, ${uv})`;
    return `
    vec4 roadTexel;
    float roadGrain = .0, roadSeal = .0, roadPolish = .0, roadAge = .5;
    if ((${g.roadMask}) > .5) {
      vec2 road = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
      roadTexel = ${sample('road / 2.56')};
      roadGrain = clamp(roadTexel.g * 12. - .53,-.5,1.);
      // Align milling seams with Sinbanpo-ro, varying the contribution of
      // each pass over tens of metres so sets of cracks do not repeat.
      vec2 mill = mat2(.933,.36,-.36,.933)*road;
      float tide = gNoise(road*.063);
      #ifdef ROAD_REPAIRS
        float trench = texture2D(uRoadRepairs,mill / 18.).r;
        float cut = texture2D(uRoadRepairs,vec2(-mill.y,mill.x) / 27.3 + .247).r;
        roadAge = mix(trench,cut,smoothstep(.2,.8,tide));
        roadSeal = 1.-smoothstep(.16,.40,roadAge);
        roadTexel.rgb *= max(.24, 1. + (roadAge-.5)*2.20);
      #endif
      roadTexel.rgb *= vec3(1.40,1.39,1.36) * (.86+.53*tide);
    } else roadTexel = ${sample('vMapUv')};
    diffuseColor *= roadTexel;`;
  }
  // gN: a world-space value noise (from the view position, no extra varying) for puddles and patchy snow
  const GROUND_PARS = `
uniform float uGroundWet, uGroundCover;
uniform vec3 uGroundSky;
float gHash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float gNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i + vec2(1, 0)), f.x), mix(gHash(i + vec2(0, 1)), gHash(i + vec2(1, 1)), f.x), f.y); }`;
  const GROUND_COLOR = (g) => `
  float gUp = smoothstep(0.75, 0.95, -vDown);
  float gWet = uGroundWet * (${g.wet}) * gUp, gCover = uGroundCover * (${g.cover}) * gUp, gPud = 0.0;
  vec3 gW = cameraPosition - vViewPosition * mat3(viewMatrix);
  // Mineral tone changes gradually across the slabs and carries across
  // adjacent strips of pavement independently of the small tile repeat.
  if (gUp > .5 && (${g.paveMask}) > .5)
    diffuseColor.rgb *= .82 + .23*gNoise(gW.xz*.22) + .13*gNoise(gW.xz*1.21);
  float roadMask = gUp * (${g.roadMask});
  float gShadow = .0;
  float gPaint = gUp * (${g.paintMask});
  if (gWet + gCover > 0.0) {
    float gN = gNoise(gW.xz * 0.31) * 0.65 + gNoise(gW.xz * 1.9) * 0.35;
    #ifdef ROAD_SURFACE
      // Fissures and low repair joints collect more water.
      gN += roadMask * (.62*(.5-roadAge)+.069*roadSeal-.05*roadGrain+.07*(gNoise(gW.xz*6.4)-.5));
    #endif
    gPud = smoothstep(.51+.02*roadMask, .73-.06*roadMask, gN) * uGroundWet;
    gCover *= smoothstep(0.15, 0.55, gN + uGroundCover * 0.45 - 0.2);
    diffuseColor.rgb *= 1.0 - (0.38 + 0.22 * gPud) * gWet;
    vec3 gSnow = vec3(0.86, 0.88, 0.93) * (0.82 + 0.5 * dot(diffuseColor.rgb, vec3(0.333)));
    diffuseColor.rgb = mix(diffuseColor.rgb, gSnow, gCover * (1.0 - 0.5 * gWet));
  }
#ifdef STREET_SHADE
  if (gUp > .5 && (${g.cover}) > .0 && gW.y > -2.) {
    vec2 st = (gW.xz - uShadeArea.xy) * uShadeArea.z;
    float fade = 1. - smoothstep(.40, .49, max(abs(st.x), abs(st.y)));
    vec3 field = texture2D(uStreetShade, st + .5).rgb * fade;
    gShadow = field.r * uShadeArea.w;
    if (gPaint > .5) {
      float scuffed = .03 + .16*gNoise(gW.xz*.73) + .39*field.g + .11*field.b;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06,.058,.055), scuffed*(1.-gCover));
    }
    #ifdef ROAD_SURFACE
      if (roadMask > .5) {
        roadPolish = field.g;
        float rubber = field.g * (.27 + .32*gNoise(gW.xz * .54));
        diffuseColor.rgb *= 1. - min(.75,rubber + .40*field.b)*(1.-gCover);
        diffuseColor.rgb += vec3(.012,.008,.004)*field.b*(1.-gWet);
      }
    #endif
    diffuseColor.rgb *= mix(vec3(1.), vec3(.53,.60,.71), gShadow);
  }
#endif
  `;
  // Screen derivatives of the mineral field provide the shallow surface
  // slope without a resident normal map. Water smooths the exposed grains.
  const ROAD_NORMAL = `
    vec2 slope = vec2(dFdx(roadGrain),dFdy(roadGrain));
    float roughnessRoad = roadMask * (1.-.82*gPud) * (1.-.6*roadSeal);
    normal = normalize(normal - .22*roughnessRoad*vec3(slope,.0));`;
  const GROUND_SHEEN = `
  if (gWet > 0.0 || roadMask > .0) {
    vec3 gV = normalize(vViewPosition);
    float gF = 0.03 + 0.97 * pow(1.0 - clamp(dot(normal, gV), 0.0, 1.0), 5.0);
    float sheen = gWet * (.45 + .6*gPud);
    #ifdef ROAD_SURFACE
      if (roadMask > .5) {
        float shine = .029 + .019*roadPolish + .04*roadSeal;
        // Grazing sky reflections strengthen over oil-polished tracks and water.
        sheen = mix(shine, .180+.68*gPud+.065*roadPolish, gWet);
        #if NUM_DIR_LIGHTS > 0
          // Broad rough reflection in direct sun, tighter on pooled water.
          vec3 L = directionalLights[0].direction;
          float lobe = pow(max(dot(reflect(-gV,normal),L),.0),mix(9.,48.,gPud));
          outgoingLight += lobe * directionalLights[0].color * max(dot(L,normal),0.) *
              (.007+.025*gPud) * (1.-gShadow) * (1.-gCover);
        #endif
        sheen *= (1.-gCover) * (1.-.45*gShadow);
      }
    #endif
    outgoingLight += uGroundSky * gF * sheen;
  }`;
  // The gloss reflection is a picture of a lit interior. After dark it stays only where the room light is on:
  // a glass front or wet paving under the night sky must not shine like a mall floor. By day nothing changes.
  // The room light fades over a cell of its grid at the edge of a room: the reflection stays full well into that fade.
  // (roomAt comes from night-lighting.js; without it the reflection is left alone.)
  const GLOSS_NIGHT = `vec3 glossBase = outgoingLight;
#include <envmap_fragment>
#ifdef USE_ENVMAP
  float glossDark = 1.0 - smoothstep(.012, .245, ambientLightColor.r);
  if (glossDark > 0.0) outgoingLight = mix(outgoingLight, glossBase, glossDark * (1.0 - smoothstep(.04, .3, roomAt(cameraPosition - (vViewPosition * mat3(viewMatrix)) + .48 * (normal * mat3(viewMatrix))))));
#endif`;
  const NORMAL_MAPS = () => THREE.ShaderChunk.normal_fragment_maps + '\n/*road*/';
  function addBounce(m, extra = '', isAtlas = false, envmap = '', key = null) {
    const surf = key === 'glass' ? 'glass' : isAtlas ? surfaceGLSL(null, m.userData.arr.userData.layerKeys) : key && !/^floortext|^water/.test(key) ? surfaceGLSL(key.replace(/^gl\d+:/, '')) : '';
    const gw = m.userData.groundWeather;
    const withEnvmap = () => envmap && (envmap !== GLOSS_NIGHT || THREE.ShaderLib.lambert.fragmentShader.includes('float roomAt('));
    m.onBeforeCompile = (sh) => {
      if (surf === 'glass') sh.fragmentShader = '#define KIT_GLASS\n' + sh.fragmentShader;
      else if (surf) sh.fragmentShader = '#define KIT_SURFACE\n#define SURF_TEXEL ' + (gw?.road ? 'roadTexel' : 'sampledDiffuseColor') + '\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', NORMAL_MAPS().replace('KIT_SURFACE_VALUES', surf));
      if (withEnvmap()) sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', envmap);
      sh.uniforms.uBounce = bounce;
      if (gw) {
        if (gw.road) {
          sh.fragmentShader = '#define ROAD_SURFACE\n' + sh.fragmentShader
            .replace('#include <map_fragment>', roadMap(gw, isAtlas))
            .replace(/\/\*road\*\/|#include <normal_fragment_maps>/, m0 => m0 + ROAD_NORMAL);
          if (repairMap) {
            sh.uniforms.uRoadRepairs = {value:repairMap};
            sh.fragmentShader = '#define ROAD_REPAIRS\nuniform sampler2D uRoadRepairs;\n'+sh.fragmentShader;
          }
        }
        if (ground.shade) {
          Object.assign(sh.uniforms, ground.shade);
          sh.fragmentShader = '#define STREET_SHADE\nuniform sampler2D uStreetShade;\nuniform vec4 uShadeArea;\n' + sh.fragmentShader;
        }
        Object.assign(sh.uniforms, { uGroundWet: ground.wet, uGroundCover: ground.cover, uGroundSky: ground.sky });
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + GROUND_PARS)
          .replace('#include <color_fragment>', '#include <color_fragment>' + GROUND_COLOR(gw))
          .replace('#include <opaque_fragment>', GROUND_SHEEN + '#include <opaque_fragment>');
      }
      if (isAtlas) {
        sh.uniforms.uTexArr = { value: m.userData.arr };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float layer;\nvarying float vLayer;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvLayer = layer;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray;\nuniform sampler2DArray uTexArr;\nvarying float vLayer;').replace('#include <map_fragment>', ARRAY_MAP);
      }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDown;')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvDown = -normalize(mat3(modelMatrix) * objectNormal).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDown;\nuniform float uBounce;')
        .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * uBounce * smoothstep(0.35, 0.95, vDown)\n#ifdef ROOM_BY_LIGHTS\n * (1.0 - roomNow.r)\n#endif\n;\n' + extra + '#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'bounce1' + surf + (extra ? 'g' : '') + (isAtlas ? 'arr' : '') + (gw ? (ground.shade ? 'shade' : 'w') + (gw.road ? (repairMap ? 'surfaced' : 'aggregate') : '') + gw.wet + '|' + gw.cover + '|' + gw.roadMask + '|' + gw.paintMask + '|' + gw.paveMask : '') + (withEnvmap() ? (envmap === GLOSS_NIGHT ? 'n' : 'f') : '');
  }
  const customTex = new Map();
  const customMats = new Map();
  // mat spec -> {key, color:[r,g,b], scale:[su,sv], facade}
  function spec(mat, color) {
    if (mat === undefined || mat === null) mat = 0xcccccc;
    if (typeof mat === 'number') { tmpC.setHex(mat); return { key: 'vc', c: [tmpC.r, tmpC.g, tmpC.b], scale: [1, 1] }; }
    if (typeof mat === 'string') mat = { tex: mat };
    let c = [1, 1, 1];
    const col = mat.color ?? color;
    if (col !== undefined) { tmpC.setHex(col); c = [tmpC.r, tmpC.g, tmpC.b]; }
    const name = mat.tex;
    if (name === 'glass') { if (col === undefined) { tmpC.setHex(0x9fc4dc); c = [tmpC.r, tmpC.g, tmpC.b]; } return { key: 'glass', c, scale: [1, 1] }; }
    if (name === 'emit' || name === 'light') { if (col === undefined) c = [1, 1, 0.97]; return { key: 'emit', c, scale: [1, 1] }; }
    if (name === 'hanRiver') return { key: 'hanRiver', c, scale:[1,1] };
    if (name === 'water') return { key: 'water', c, scale: T.surface('water').scale };
    if (customMats.has(name)) return { key: 'cm:' + name, c, scale: mat.scale || [1, 1] };
    const gl = mat.gloss ? 'gl' + Math.max(1, Math.min(10, Math.round((mat.gloss === true ? 0.45 : +mat.gloss) * 10))) + ':' : '';
    if (gl && name === undefined) return { key: gl + 'vc', c, scale: [1, 1] };
    if (customTex.has(name)) { const s = customTex.get(name); if (gl && (s.transparent || s.doubleSide)) throw new Error('gloss on a transparent texture'); return { key: gl + 'ctex:' + name, c, scale: mat.scale || s.scale, facade: s.facade }; }
    const s = T.surface(name);
    return { key: gl + 'tex:' + name, c, scale: mat.scale || s.scale, facade: s.facade };
  }

  // A road deck or building can share a surveyed anchor across its entire
  // footprint. Physics stores the same offset in terrain-relative coordinates.
  let anchorHeight = null;
  let parkedPose = null;
  function terrainAt(surface, x, z) {
    if (typeof surface === 'number') return surface;
    return (surface ?? relief)(x,z);
  }
  function withTerrainSurface(surface, build) {
    const previous = anchorHeight;
    anchorHeight = surface;
    try { return phys.withHeightOffset((x,z) => terrainAt(surface,x,z) - relief(x,z), build); }
    finally { anchorHeight = previous; }
  }
  function withTerrainAnchor(x, z, build) {
    return withTerrainSurface(relief(x,z),build);
  }
  function withParkedVehicle(x, y, z, yaw, halfTrack, halfAxle, grade, build) {
    const prior = anchorHeight, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const expected = (px, pz) => terrainAt(prior, px, pz) + y + grade * ((px-x)*sin + (pz-z)*cos);
    const wheels = wheelContacts(phys, x, z, sin, cos, halfTrack, halfAxle, expected, []);
    const gx = wheels.right*cos + wheels.forward*sin, gz = wheels.forward*cos - wheels.right*sin;
    const plane = (px, pz) => wheels.height - y + gx*(px-x) + gz*(pz-z);
    // Rotate the whole chassis onto the supporting plane. Wheels can travel
    // independently when the pavement changes slope between the two axles.
    const normal = new THREE.Vector3(-gx, 1, -gz).normalize();
    const tilt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), normal);
    const v = new THREE.Vector3();
    let travel = 0;
    const previous = parkedPose;
    parkedPose = (points, n) => {
      const corners = points.map(([px, py, pz]) => {
        v.set(px-x, py-y, pz-z).applyQuaternion(tilt);
        const tx = x+v.x, tz = z+v.z;
        return [tx, wheels.height + v.y + travel - plane(tx,tz), tz];
      });
      return [corners, v.fromArray(n).applyQuaternion(tilt).toArray()];
    };
    const atWheel = (i, draw) => {
      const across = (i%2 ? 1 : -1)*halfTrack, along = (i<2 ? -1 : 1)*halfAxle;
      v.set(across*cos + along*sin, 0, along*cos - across*sin).applyQuaternion(tilt);
      travel = wheels[i] - wheels.height - v.y;
      try { draw(); } finally { travel = 0; }
    };
    try { return withTerrainSurface(plane, () => build(atWheel, wheels, tilt)); }
    finally { parkedPose = previous; }
  }
  // Input faces have one normal, one colour and one winding. Expand those
  // directly into the final GPU buffers after their output tiles are known.
  function recordFace(bucket, surface, normal, signedCount) {
    const f = bucket.prim.length;
    // Dense list (undefined = no anchor) so it never falls into slow dictionary mode.
    if (anchorHeight !== null && !bucket.anchors) { const A = bucket.anchors = []; for (let i = 0; i < f; i++) A.push(undefined); }
    if (bucket.anchors) bucket.anchors.push(anchorHeight === null ? undefined : anchorHeight);
    if (3*f + 3 > bucket.nor.length) { bucket.nor = growArray(bucket.nor, 3*f + 3); bucket.col = growArray(bucket.col, 3*f + 3); }
    const N = bucket.nor, C = bucket.col, c = surface.c;
    N[3*f] = normal[0]; N[3*f+1] = normal[1]; N[3*f+2] = normal[2];
    C[3*f] = c[0]; C[3*f+1] = c[1]; C[3*f+2] = c[2];
    bucket.prim.push(signedCount);
    bucket.own.push(buildingVehicle ?? current);
  }

  // Bucket vertex data lives in growing Float64 arrays (exactly what plain number arrays held) so the per-face
  // writes and the flush reads stay on flat memory.
  function growArray(a, need) {
    const g = new Float64Array(Math.max(need, a.length * 8));
    g.set(a); return g;
  }
  function pushVerts(b, p, uvs, count) {
    const v = b.vn;
    if (3*(v + count) > b.pos.length) b.pos = growArray(b.pos, 3*(v + count));
    if (2*(v + count) > b.uv.length) b.uv = growArray(b.uv, 2*(v + count));
    const P = b.pos, U = b.uv;
    for (let i = 0; i < count; i++) {
      const q = p[i], t = uvs[i], k = v + i;
      P[3*k] = q[0]; P[3*k+1] = q[1]; P[3*k+2] = q[2];
      U[2*k] = t[0]; U[2*k+1] = t[1];
    }
    b.vn = v + count;
  }
  // ---------- buckets ----------
  // Successive faces mostly share a material and tile; reuse the last bucket instead of building its string key.
  let lastBucket = null, lastBucketKey = null, lastTileX = 0, lastTileZ = 0;
  function bucket(key, x, z) {
    const tx = Math.floor(x / TILE), tz = Math.floor(z / TILE);
    if (lastBucket && key === lastBucketKey && tx === lastTileX && tz === lastTileZ) return lastBucket;
    const tk = key + '|' + tx + ',' + tz;
    let b = buckets.get(tk);
    if (!b) { b = { key, pos: new Float64Array(192), uv: new Float64Array(128), vn: 0, nor: new Float64Array(96), col: new Float64Array(96), prim: [], own: [] }; buckets.set(tk, b); }
    lastBucket = b; lastBucketKey = key; lastTileX = tx; lastTileZ = tz;
    return b;
  }
  function splitTerrainFace(sp, p, n, uvs) {
    if (typeof anchorHeight === 'number') return false;
    const pieces = terrainPieces(p, uvs);
    if (!pieces) return false;
    for (const poly of pieces) {
      const a = poly[0], pa = [a[0], a[1], a[2]], ua = [a[3], a[4]];
      for (let i = 1; i + 1 < poly.length; i++) {
        const b = poly[i], c = poly[i+1];
        tri(sp, [pa, [b[0], b[1], b[2]], [c[0], c[1], c[2]]], n, [ua, [b[3], b[4]], [c[3], c[4]]], false);
      }
    }
    return true;
  }
  // The area predicate is immutable for this page. Drop hidden faces before
  // allocating positions, colours and UVs, using the same post-split centroid
  // as the tile builder. Collision and zone registration are independent.
  let sharedShell = null;
  function withSharedShell(place, build) {
    const previous = sharedShell;
    sharedShell = place;
    try { return build(); }
    finally { sharedShell = previous; }
  }
  // Every terrain piece of a face lies inside the face's bounding box, so a box the area surely drops needs no cut.
  // The drop counter counts such a face once instead of once per piece.
  function surelyDropped(p) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < p.length; i++) {
      const v = p[i], x = v[0], y = v[1], z = v[2];
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    if (mayKeep(current, x0, z0, x1, z1, y0, y1, sharedShell)) return false;
    stats.areaDropped = (stats.areaDropped || 0) + 1;
    return true;
  }
  function outsideArea(p, ny) {
    let x = 0, y = 0, z = 0;
    for (const v of p) { x += v[0]; y += v[1]; z += v[2]; }
    if (keep(current, x/p.length, y/p.length, z/p.length, ny, sharedShell)) return false;
    stats.areaDropped = (stats.areaDropped || 0) + 1;
    return true;
  }
  // emit a quad. p: 4 points [x,y,z], n: intended normal, uvs: 4 [u,v]
  const fixtures = [];                                          // ceiling luminaires: every glowing face that looks down
  function noteFixture(sp, p, n) {
    if (sp.key !== 'emit' || n[1] > -.5) return;
    let x = 0, y = 0, z = 0; for (const v of p) { x += v[0]; y += v[1]; z += v[2]; } x /= p.length; y /= p.length; z /= p.length;
    let area = 0; for (let i = 1; i + 1 < p.length; i++) area += Math.abs((p[i][0]-p[0][0])*(p[i+1][2]-p[0][2]) - (p[i][2]-p[0][2])*(p[i+1][0]-p[0][0]))/2;
    const bright = Math.max(...sp.c);
    // a long strip or a glowing ceiling is a row of 2.4 m patches, not one very bright point
    const xs = p.map(v => v[0]), zs = p.map(v => v[2]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const nx = Math.min(60, Math.max(1, Math.round((x1-x0)/2.4))), nz = Math.min(60, Math.max(1, Math.round((z1-z0)/2.4))), poly = p.map(v => [v[0], v[2]]);
    if (nx*nz === 1) { fixtures.push([x, y + relief(x, z), z, area*bright, Math.min(3, Math.sqrt(area))]); return; }
    const spots = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const px = x0+(i+.5)*(x1-x0)/nx, pz = z0+(j+.5)*(z1-z0)/nz; if (pointInPoly(px, pz, poly)) spots.push([px, pz]); }
    if (!spots.length) spots.push([x, z]);
    for (const [px, pz] of spots) fixtures.push([px, y + relief(px, pz), pz, area*bright/spots.length, 1.6]);
  }
  function quad(sp, p, n, uvs, split = true) {
    if (parkedPose) [p,n] = parkedPose(p,n);
    else if (split && keep && mayKeep && surelyDropped(p)) return;
    else if (split && splitTerrainFace(sp, p, n, uvs)) return;
    if (keep && outsideArea(p, n[1])) return;
    const b = bucket(sp.key, p[0][0], p[0][2]);
    // winding check
    const ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], az = p[1][2] - p[0][2];
    const bx = p[2][0] - p[0][0], by = p[2][1] - p[0][1], bz = p[2][2] - p[0][2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const flip = cx * n[0] + cy * n[1] + cz * n[2] < 0;
    noteFixture(sp, p, n);
    pushVerts(b, p, uvs, 4);
    recordFace(b, sp, n, flip ? -4 : 4);
    stats.quads++;
  }
  function tri(sp, p, n, uvs, split = true) {
    if (parkedPose) [p,n] = parkedPose(p,n);
    else if (split && keep && mayKeep && surelyDropped(p)) return;
    else if (split && splitTerrainFace(sp, p, n, uvs)) return;
    if (keep && outsideArea(p, n[1])) return;
    const b = bucket(sp.key, p[0][0], p[0][2]);
    const ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], az = p[1][2] - p[0][2];
    const bx = p[2][0] - p[0][0], by = p[2][1] - p[0][1], bz = p[2][2] - p[0][2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const flip = cx * n[0] + cy * n[1] + cz * n[2] < 0;
    noteFixture(sp, p, n);
    pushVerts(b, p, uvs, 3);
    recordFace(b, sp, n, flip ? -3 : 3);
  }
  // vertical face from (ax,az)->(bx,bz), y0..y1, normal given. u along length from uOff.
  function vface(sp, ax, az, bx, bz, y0, y1, nx, nz, uOff = 0, floorH = 0, vBase = 0) {
    const L = Math.hypot(bx - ax, bz - az);
    const su = sp.scale[0], sv = sp.facade ? (floorH || 3.5) : sp.scale[1];
    const u0 = uOff / su, u1 = (uOff + L) / su, v0 = (y0 - vBase) / sv, v1 = (y1 - vBase) / sv;
    quad(sp, [[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], [nx, 0, nz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  }
  // horizontal polygon (with holes) at y. up=true -> normal +y
  function hpoly(sp, poly, y, up = true, holes = null, rotUV = 0) {
    const V = THREE.Vector2;
    const contour = poly.map(p => new V(p[0], p[1]));
    const hs = (holes || []).map(h => h.map(p => new V(p[0], p[1])));
    let faces;
    try { faces = THREE.ShapeUtils.triangulateShape(contour, hs); } catch (e) { return; }
    const all = contour.concat(...hs);
    const su = sp.scale[0], sv = sp.scale[1], cr = Math.cos(rotUV), sr = Math.sin(rotUV);
    const n = up ? [0, 1, 0] : [0, -1, 0];
    for (const f of faces) {
      const p = f.map(i => [all[i].x, y, all[i].y]);
      const uv = f.map(i => { const x = all[i].x, z = all[i].y; return [(x * cr - z * sr) / su, -(x * sr + z * cr) / sv]; });
      tri(sp, p, n, uv);
    }
  }

  // ---------- primitives ----------
  // box: y = bottom. rotY rotates around (x,z). faces can be skipped via skip:['top','bottom','n','s','e','w'] (local)
  function box(o) {
    const { x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rotY = 0 } = o;
    const sp = spec(o.mat, o.color);
    const spTop = o.top !== undefined ? spec(o.top) : sp, spSide = o.side !== undefined ? spec(o.side) : sp;
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    const hw = w / 2, hd = d / 2;
    const corners = [P(-hw, -hd), P(hw, -hd), P(hw, hd), P(-hw, hd)]; // NW, NE, SE, SW (local)
    const skip = new Set(o.skip || []);
    const y1 = y + h;
    // side normals (local): n:-z, e:+x, s:+z, w:-x
    const nrm = { n: [-s, -c], e: [c, -s], s: [s, c], w: [-c, s] };
    const edges = { n: [corners[0], corners[1]], e: [corners[1], corners[2]], s: [corners[2], corners[3]], w: [corners[3], corners[0]] };
    for (const k of ['n', 'e', 's', 'w']) {
      if (skip.has(k)) continue;
      const [a, b] = edges[k];
      vface(spSide, a[0], a[1], b[0], b[1], y, y1, nrm[k][0], nrm[k][1], 0, o.floorH, o.vBase ?? y);
    }
    if (!skip.has('top')) hpoly(spTop, corners, y1, true, null, rotY);
    if (!skip.has('bottom')) hpoly(o.bottom !== undefined ? spec(o.bottom) : sp, corners, y, false, null, rotY);
    stats.boxes++;
    if (o.solid !== false && h > 0.05) {
      if (h > 0.45 || o.solid === true) phys.addPolyWalls(corners, y, y1, 0.02, current);
      phys.addSurface(corners, y1, { tag: current });
      if (o.ceil !== false && h > 1.8) phys.addCeiling(corners, y, {});
    } else if (o.walk) phys.addSurface(corners, y1, { tag: current });
    return corners;
  }
  function orient(poly) { // returns per-edge outward normal
    return poly.map((a, i) => {
      const b = poly[(i + 1) % poly.length]; let nx = b[1] - a[1], nz = -(b[0] - a[0]); const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
      const mx = (a[0] + b[0]) / 2 + nx * 0.05, mz = (a[1] + b[1]) / 2 + nz * 0.05;
      return pointInPoly(mx, mz, poly) ? [-nx, -nz] : [nx, nz];
    });
  }
  // extruded polygon. opts: mat, top, bottom (false to skip), side, holes, solid(default true), walkTop(default=solid), floorH
  function prism(poly, y0, y1, o = {}) {
    const sp = spec(o.mat, o.color);
    const spSide = o.side === undefined || o.side === false ? sp : spec(o.side);
    const ns = orient(poly);
    let u = 0;
    if (o.side !== false) for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      vface(spSide, a[0], a[1], b[0], b[1], y0, y1, ns[i][0], ns[i][1], u, o.floorH, o.vBase ?? y0);
      u += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    if (o.holes && o.side !== false) for (const hl of o.holes) {
      const hn = orient(hl);
      for (let i = 0; i < hl.length; i++) { const a = hl[i], b = hl[(i + 1) % hl.length]; vface(spSide, a[0], a[1], b[0], b[1], y0, y1, -hn[i][0], -hn[i][1], 0, o.floorH, o.vBase ?? y0); }
    }
    if (o.top !== false) hpoly(o.top !== undefined ? spec(o.top) : sp, poly, y1, true, o.holes);
    if (o.bottom !== false) hpoly(o.bottom !== undefined ? spec(o.bottom) : sp, poly, y0, false, o.holes);
    if (o.solid !== false) {
      phys.addPolyWalls(poly, y0, y1, 0.02, current);
      if (o.holes) for (const hl of o.holes) phys.addPolyWalls(hl, y0, y1, 0.02, current);
      if (o.walkTop !== false) phys.addSurface(poly, y1, { holes: o.holes, tag: current });
      if (y1 - y0 > 1.8) phys.addCeiling(poly, y0, { holes: o.holes });
    }
  }
  // floor slab: walkable top at y, thickness down. under: material for ceiling side seen from below.
  function slab(poly, y, o = {}) {
    const th = o.thick ?? 0.3;
    const sp = spec(o.mat ?? 'tile');
    hpoly(sp, poly, y, true, o.holes, o.uvRot || 0);
    if (o.under !== false) hpoly(spec(o.under ?? 'ceiling'), poly, y - th, false, o.holes);
    if (o.edge !== false) {
      const se = spec(o.edgeMat ?? 0xb8b4ac); const ns = orient(poly);
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; vface(se, a[0], a[1], b[0], b[1], y - th, y, ns[i][0], ns[i][1]); }
      if (o.holes) for (const hl of o.holes) { const hn = orient(hl); for (let i = 0; i < hl.length; i++) { const a = hl[i], b = hl[(i + 1) % hl.length]; vface(se, a[0], a[1], b[0], b[1], y - th, y, -hn[i][0], -hn[i][1]); } }
    }
    if (o.walk !== false) phys.addSurface(poly, y, { holes: o.holes, tag: current, slow: o.slow });
    if (o.ceil !== false) phys.addCeiling(poly, y - th, { holes: o.holes });
  }
  // straight wall from A to B with openings [{at, w, y0?, y1?}] (at = distance from A to opening center)
  function wall(ax, az, bx, bz, y0, y1, o = {}) {
    const th = o.thick ?? 0.2, L = Math.hypot(bx - ax, bz - az);
    if (L < 0.01) return;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux;
    const sp = spec(o.mat ?? 0xe6e2da), sp2 = o.mat2 !== undefined ? spec(o.mat2) : sp;
    const ops = (o.openings || []).map(p => ({ a: Math.max(0, p.at - p.w / 2), b: Math.min(L, p.at + p.w / 2), y0: Math.max(y0, p.y0 ?? y0), y1: Math.min(y1, p.y1 ?? Math.min(y1, y0 + 2.4)) })).filter(p => p.b > p.a && p.y1 > p.y0);
    // build list of pieces [s,e,ya,yb]: cut the wall at every opening edge, then per interval
    // subtract the union of all openings covering it (so stacked openings at the same `at` all stay open)
    const xs = [...new Set([0, L, ...ops.flatMap(p => [p.a, p.b])])].sort((p, q) => p - q);
    const pieces = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const s0 = xs[i], s1 = xs[i + 1]; if (s1 - s0 < 1e-4) continue;
      const mid = (s0 + s1) / 2;
      const gaps = ops.filter(p => p.a <= mid && p.b >= mid).map(p => [p.y0, p.y1]).sort((p, q) => p[0] - q[0]);
      let cy = y0; const solids = [];
      for (const [g0, g1] of gaps) { if (g0 > cy) solids.push([cy, g0]); cy = Math.max(cy, g1); }
      if (cy < y1) solids.push([cy, y1]);
      for (const [ya, yb] of solids) {
        if (yb - ya < 1e-3) continue;
        let last = null; for (let k = pieces.length - 1; k >= 0; k--) { const q = pieces[k]; if (Math.abs(q[1] - s0) < 1e-6 && Math.abs(q[2] - ya) < 1e-6 && Math.abs(q[3] - yb) < 1e-6) { last = q; break; } }
        if (last) last[1] = s1; else pieces.push([s0, s1, ya, yb]);
      }
    }
    const glass = o.mat === 'glass' || (o.mat && o.mat.tex === 'glass');
    for (const [s0, s1, ya, yb] of pieces) {
      const x0 = ax + ux * s0, z0 = az + uz * s0, x1 = ax + ux * s1, z1 = az + uz * s1;
      const ox = nx * th / 2, oz = nz * th / 2;
      vface(sp, x0 + ox, z0 + oz, x1 + ox, z1 + oz, ya, yb, nx, nz, s0, o.floorH, o.vBase ?? y0);
      if (!glass || th > 0.05) vface(sp2, x1 - ox, z1 - oz, x0 - ox, z0 - oz, ya, yb, -nx, -nz, L - s1, o.floorH, o.vBase ?? y0);
      if (th > 0.05) {
        const se = spec(o.capMat ?? (typeof o.mat === 'number' ? o.mat : 0xd8d4cc));
        quad(se, [[x0 + ox, yb, z0 + oz], [x1 + ox, yb, z1 + oz], [x1 - ox, yb, z1 - oz], [x0 - ox, yb, z0 - oz]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        quad(se, [[x0 - ox, ya, z0 - oz], [x1 - ox, ya, z1 - oz], [x1 + ox, ya, z1 + oz], [x0 + ox, ya, z0 + oz]], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        quad(se, [[x0 - ox, ya, z0 - oz], [x0 + ox, ya, z0 + oz], [x0 + ox, yb, z0 + oz], [x0 - ox, yb, z0 - oz]], [-ux, 0, -uz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        quad(se, [[x1 + ox, ya, z1 + oz], [x1 - ox, ya, z1 - oz], [x1 - ox, yb, z1 - oz], [x1 + ox, yb, z1 + oz]], [ux, 0, uz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
      if (o.solid !== false) phys.addWall(x0, z0, x1, z1, ya, yb, Math.max(0.06, th / 2), current);
    }
  }
  // walls along a polygon outline. openings: [{x,z,w,y0,y1}] snapped to nearest edge, or {edge,at,w}
  function polyWalls(poly, y0, y1, o = {}) {
    const ns = orient(poly);
    const per = poly.map(() => []);
    for (const op of (o.openings || [])) {
      if (op.edge !== undefined) { per[op.edge].push(op); continue; }
      let best = -1, bd = Infinity, bat = 0;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
        let t = ((op.x - a[0]) * dx + (op.z - a[1]) * dz) / L2; t = Math.max(0, Math.min(1, t));
        const d = Math.hypot(a[0] + dx * t - op.x, a[1] + dz * t - op.z);
        if (d < bd) { bd = d; best = i; bat = t * Math.sqrt(L2); }
      }
      if (best >= 0) per[best].push({ ...op, at: bat });
    }
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      // inset wall by thick/2 so outer face lies on the footprint line
      const th = o.thick ?? 0.25, ix = -ns[i][0] * th / 2, iz = -ns[i][1] * th / 2;
      // wall() puts mat on the +n side where n = (-uz, ux). Choose so that 'mat' faces outward.
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
      const outwardIsPlus = (-uz * ns[i][0] + ux * ns[i][1]) > 0;
      const oo = { ...o, openings: per[i] };
      if (!outwardIsPlus) { oo.mat = o.inner ?? o.mat; oo.mat2 = o.mat; } else { oo.mat = o.mat; oo.mat2 = o.inner ?? o.mat; }
      wall(a[0] + ix, a[1] + iz, b[0] + ix, b[1] + iz, y0, y1, oo);
    }
  }
  // side collision for sloped runs (escalators, stair rails): short vertical pieces that follow the slope,
  // so the floor below the run stays walkable wherever there is head room.
  function slopedWall(ax, az, bx, bz, ya, yb, top) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 1.0));
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, y0 = ya + (yb - ya) * t0, y1 = ya + (yb - ya) * t1;
      phys.addWall(ax + (bx - ax) * t0, az + (bz - az) * t0, ax + (bx - ax) * t1, az + (bz - az) * t1, Math.min(y0, y1) - 1.3, Math.max(y0, y1) + top, 0.05, current);
    }
  }
  // ramp / stairs. A at height ya to B at height yb, width w.
  function ramp(ax, az, bx, bz, o = {}) {
    const w = o.w ?? 2, ya = o.ya ?? 0, yb = o.yb ?? 1, L = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz * w / 2, nz = ux * w / 2;
    const sp = spec(o.mat ?? (o.steps ? 'darkstone' : 'concrete'));
    if (o.steps) {
      const rise = Math.abs(yb - ya), n = Math.max(1, Math.round(rise / 0.17)), run = L / n, dir = Math.sign(yb - ya) || 1;
      const nosing = o.nosing === undefined ? null : spec(o.nosing);
      const drawStep = o.blenderTreads || o.move ? null : makeStep(quad,tri,w,run,rise/n,dir,ux,uz,sp,nosing);
      for (let i = 0; i < n; i++) {
        const t0 = i * run, t1 = (i + 1) * run; const yTop = ya + dir * (i + 1) * rise / n; const yLow = Math.min(ya, yb) - 0.2;
        const cx0 = ax + ux * t0, cz0 = az + uz * t0, cx1 = ax + ux * t1, cz1 = az + uz * t1;
        const stepY = dir > 0 ? yTop : ya + dir * i * rise / n;
        if (drawStep) drawStep(dir>0 ? cx0 : cx1,stepY,dir>0 ? cz0 : cz1);
        else if (!o.blenderTreads) {
          // Legacy place-authored moving steps keep their independent treads and motion.
          quad(sp, [[cx0 + nx, stepY, cz0 + nz], [cx1 + nx, stepY, cz1 + nz], [cx1 - nx, stepY, cz1 - nz], [cx0 - nx, stepY, cz0 - nz]], [0, 1, 0], [[0, 0], [w, 0], [w, run], [0, run]]);
          if (nosing) {
            const edge = dir > 0 ? t0 : t1, inset = Math.min(.029, run * .13) * dir;
            const P = (along, side) => [ax + ux * along + nx * side, stepY + .003, az + uz * along + nz * side];
            quad(nosing, [P(edge,-1), P(edge,1), P(edge+inset,1), P(edge+inset,-1)], [0,1,0], [[0,0],[1,0],[1,1],[0,1]]);
          }
          // riser (front)
          const rx = dir > 0 ? cx0 : cx1, rz = dir > 0 ? cz0 : cz1, rLow = stepY - rise / n;
          quad(sp, [[rx - nx, rLow, rz - nz], [rx + nx, rLow, rz + nz], [rx + nx, stepY, rz + nz], [rx - nx, stepY, rz - nz]], [-ux * dir, 0, -uz * dir], [[0, 0], [1, 0], [1, 0.2], [0, 0.2]]);
        }
        // side skirts
        const ss = spec(o.sideMat ?? 0x8c8882);
        quad(ss, [[cx0 + nx, yLow, cz0 + nz], [cx1 + nx, yLow, cz1 + nz], [cx1 + nx, stepY, cz1 + nz], [cx0 + nx, stepY, cz0 + nz]], [nx, 0, nz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        quad(ss, [[cx1 - nx, yLow, cz1 - nz], [cx0 - nx, yLow, cz0 - nz], [cx0 - nx, stepY, cz0 - nz], [cx1 - nx, stepY, cz1 - nz]], [-nx, 0, -nz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
      // close the block: bottom face and the back face at the high end
      const ss = spec(o.sideMat ?? 0x8c8882), yLow = Math.min(ya, yb) - 0.2, yHigh = Math.max(ya, yb);
      quad(ss, [[ax - nx, yLow, az - nz], [bx - nx, yLow, bz - nz], [bx + nx, yLow, bz + nz], [ax + nx, yLow, az + nz]], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      const ex = yb >= ya ? bx : ax, ez = yb >= ya ? bz : az, es = yb >= ya ? 1 : -1;
      quad(ss, [[ex - nx, yLow, ez - nz], [ex + nx, yLow, ez + nz], [ex + nx, yHigh, ez + nz], [ex - nx, yHigh, ez - nz]], [ux * es, 0, uz * es], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    } else {
      quad(sp, [[ax + nx, ya, az + nz], [bx + nx, yb, bz + nz], [bx - nx, yb, bz - nz], [ax - nx, ya, az - nz]], [0, 1, 0], [[0, 0], [L / sp.scale[0], 0], [L / sp.scale[0], w / sp.scale[1]], [0, w / sp.scale[1]]]);
      quad(spec(o.under ?? 0x9a968f), [[ax - nx, ya - 0.25, az - nz], [bx - nx, yb - 0.25, bz - nz], [bx + nx, yb - 0.25, bz + nz], [ax + nx, ya - 0.25, az + nz]], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      // edge faces between deck and soffit, so a ramp seen from the side is a slab and not two loose sheets
      const um = spec(o.under ?? 0x9a968f);
      for (const sgn of [1, -1]) {
        const ox = nx * sgn, oz = nz * sgn;
        quad(um, [[ax + ox, ya - 0.25, az + oz], [bx + ox, yb - 0.25, bz + oz], [bx + ox, yb, bz + oz], [ax + ox, ya, az + oz]], [ox, 0, oz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
    }
    if (o.rails !== false) {
      const rm = spec(o.railMat ?? 0x8a9096);
      const profiled = o.steps && !o.blenderTreads && !o.move;
      if (profiled) drawStepRails(quad,tri,ax,az,bx,bz,ya,yb,w,ux,uz,rm);
      // railInset: [[A on the +n side, A on the -n side], [B +n, B -n]] in metres along the ramp. Pieces of a
      // curve that overlap at a bend hold their inner rail back to where it meets the neighbour's.
      const ri = !profiled && o.railInset, slope = (yb - ya) / L;
      [1, -1].forEach((sgn, s) => {
        const ox = nx * sgn, oz = nz * sgn;
        let rax = ax, raz = az, rya = ya, rbx = bx, rbz = bz, ryb = yb;
        if (ri) {
          const ta = Math.max(0, ri[0]?.[s] || 0), tb = Math.max(0, ri[1]?.[s] || 0);
          if (ta + tb >= L) return;
          rax += ux * ta; raz += uz * ta; rya += slope * ta; rbx -= ux * tb; rbz -= uz * tb; ryb -= slope * tb;
        }
        if (!profiled) quad(rm, [[rax + ox, rya + 0.9, raz + oz], [rbx + ox, ryb + 0.9, rbz + oz], [rbx + ox, ryb + 1.0, rbz + oz], [rax + ox, rya + 1.0, raz + oz]], [ox, 0, oz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        // the same band seen from the walking side
        if (!profiled) quad(rm, [[rbx + ox, ryb + 0.9, rbz + oz], [rax + ox, rya + 0.9, raz + oz], [rax + ox, rya + 1.0, raz + oz], [rbx + ox, ryb + 1.0, rbz + oz]], [-ox, 0, -oz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        if (o.railWalls !== false) slopedWall(rax + ox, raz + oz, rbx + ox, rbz + oz, rya, ryb, 1.0);
      });
    }
    const mv = o.move ? [ux * o.move, uz * o.move] : null;
    phys.addRamp(ax, az, bx, bz, w / 2, ya, yb, { move: mv, tag: current });
    if (o.steps && o.blenderTreads && o.move) {
      // Bespoke balustrades already include their own handrails and truss.
      const speed = o.move * (Math.sign(yb-ya) || 1);
      escalatorTreads(ax, az, bx, bz, {w, ya, yb, speed, mat:o.mat});
    }
  }
  const fixedEscalators = [], indoorEscalators = [], indoorStock = [];
  // Escalator instances carry their surveyed height in the matrix (see
  // renderEscalatorParts), so the terrain shader must not lift them again.
  const noGrade = () => 0;
  const drawEscalator = createEscalatorRenderer(THREE, (mesh,moving) => {
    (mesh.material.defines ||= {}).BANPO_RIGID = 1;
    // A landing plate is 0.9 m of flat sheet 2 cm above its flight end, so sloping pavement buried one side of
    // it. Lean each plate with the ground it lies on. Level ground (every interior) leaves the matrix alone.
    if (typeof anchorHeight !== 'number' && mesh.name.endsWith('Comb')) {
      const m = new THREE.Matrix4(), e = m.elements, h = (x,z) => terrainAt(anchorHeight,x,z);
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i,m);
        const x = e[12], z = e[14];
        if (Math.abs(e[13] - h(x,z)) > .5) continue; // a plate on a floor below or above the street keeps level
        const across = h(x+e[0]*.5,z+e[2]*.5) - h(x-e[0]*.5,z-e[2]*.5), along = (h(x,z) - h(x-e[8]*.9,z-e[10]*.9)) / .9;
        if (Math.abs(across) < .002 && Math.abs(along) < .002) continue;
        e[1] = across; e[9] = along; mesh.setMatrixAt(i,m);
      }
    }
    addMesh(mesh);
    if (streetVisibility) {
      if (moving) streetVisibility.flight(mesh,true,noGrade);
      else fixedEscalators.push(mesh);
    } else if (deckVisibility) {
      indoorEscalators.push({mesh,moving,bounds:null});
    }
  }, onFrame);
  function renderEscalatorParts(ax, az, bx, bz, w, ya, yb, speed, mat, withBalustrade) {
    const a = [ax, ya + terrainAt(anchorHeight,ax,az), az], b = [bx, yb + terrainAt(anchorHeight,bx,bz), bz];
    const tread = mat != null ? spec(mat) : null;
    const map = tread && tread.key !== 'vc' ? matFor(tread.key).map : null;
    const tint = typeof mat === 'number' || mat?.color != null ? tread.c : null;
    const steps = Math.max(2, Math.round(Math.abs(yb-ya)/.17));
    drawEscalator(ya <= yb ? a : b, ya <= yb ? b : a, w, steps, speed, tint, map, withBalustrade);
  }
  // For place-authored flights that already own their supports and rails.
  function escalatorTreads(ax, az, bx, bz, {w=1.1, ya=0, yb=5, speed=.6, mat} = {}) {
    renderEscalatorParts(ax, az, bx, bz, w, ya, yb, speed, mat, false);
  }
  function escalator(ax, az, bx, bz, o = {}) {
    const w = o.w ?? 1.1, ya = o.ya ?? 0, yb = o.yb ?? 5;
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    const sideMat = o.sideMat ?? 0xc7ccd1;
    if (o.openTruss) {
      // A stacked flight has open space below its inclined casing. Preserve
      // the same support as the solid stair block while rendering the casing.
      phys.addRamp(ax, az, bx, bz, w / 2, ya, yb, {move:null,tag:current});
    } else {
      ramp(ax, az, bx, bz, {w, ya, yb, steps:true, blenderTreads:true, sideMat, rails:false});
    }
    const speed = (o.dir === 'down' ? -1 : 1) * (o.speed ?? .6);
    renderEscalatorParts(ax, az, bx, bz, w, ya, yb, speed, o.mat, true);
    const nx = -uz * (w / 2 + 0.08), nz = ux * (w / 2 + 0.08);
    const gl = spec('glass');
    for (const s of [1, -1]) {
      const ox = nx * s, oz = nz * s;
      quad(gl, [[ax + ox, ya, az + oz], [bx + ox, yb, bz + oz], [bx + ox, yb + 0.95, bz + oz], [ax + ox, ya + 0.95, az + oz]], [ox, 0, oz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      // Continue the glass into the stainless guide in the Blender Return part.
      // The radial fan covers the half ellipse without overlapping the straight pane.
      for (const [x,y,z,outward] of [[ax,ya,az,-1],[bx,yb,bz,1]]) {
        const point = (reach, height) => [x+ox+ux*outward*reach, y+height, z+oz+uz*outward*reach];
        const center = point(0, .683);
        let previous = point(0, .935);
        for (let i=1; i<=10; i++) {
          const angle = i*Math.PI/10;
          const next = point(.193*Math.sin(angle), .683+.252*Math.cos(angle));
          tri(gl, [center,previous,next], [ox,0,oz], [[0,0],[1,0],[0,1]]);
          previous = next;
        }
      }
      slopedWall(ax + ox, az + oz, bx + ox, bz + oz, ya, yb, 1.05);
    }
    // underside truss
    const tb = spec(o.truss ?? 0xb9bec4); const dx = -uz * w / 2, dz = ux * w / 2;
    if (o.openTruss) {
      const caseMat=spec(sideMat);
      for(const side of [-1,1]){
        const ax0=ax+side*dx, az0=az+side*dz, bx0=bx+side*dx, bz0=bz+side*dz;
        quad(caseMat,[[ax0,ya-.9,az0],[bx0,yb-.9,bz0],[bx0,yb,bz0],[ax0,ya,az0]],
          [side*-uz,0,side*ux],[[0,0],[L,0],[L,1],[0,1]]);
      }
      for(const [x,z,y,sign] of [[ax,az,ya,-1],[bx,bz,yb,1]]){
        quad(caseMat,[[x-dx,y-.9,z-dz],[x+dx,y-.9,z+dz],[x+dx,y,z+dz],[x-dx,y,z-dz]],
          [sign*ux,0,sign*uz],[[0,0],[1,0],[1,1],[0,1]]);
      }
    }
    quad(tb, [[ax - dx, ya - 0.9, az - dz], [bx - dx, yb - 0.9, bz - dz], [bx + dx, yb - 0.9, bz + dz], [ax + dx, ya - 0.9, az + dz]], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    // A caller may give the higher endpoint first. Up always increases elevation.
    const dir = (o.dir === 'down' ? -1 : 1) * (Math.sign(yb-ya) || 1);
    phys.addRamp(ax, az, bx, bz, w / 2, ya + 0.001, yb + 0.001, { move: [ux * dir * (o.speed ?? 0.6), uz * dir * (o.speed ?? 0.6)], tag: current });
  }
  function cyl(o) {
    const { x = 0, y = 0, z = 0, r = 0.4, h = 3, seg = 12 } = o; const sp = spec(o.mat ?? 0xdedad2);
    const pts = []; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); }
    for (let i = 0; i < seg; i++) {
      const a = pts[i], b = pts[(i + 1) % seg], am = (i + 0.5) / seg * Math.PI * 2;
      vface(sp, a[0], a[1], b[0], b[1], y, y + h, Math.cos(am), Math.sin(am), i * 2 * Math.PI * r / seg);
    }
    if (o.caps !== false) { hpoly(sp, pts, y + h, true); hpoly(sp, pts, y, false); }
    if (o.solid !== false) { phys.addPolyWalls(pts, y, y + h, 0.02, current); if (o.walkTop) phys.addSurface(pts, y + h, {}); }
    return pts;
  }
  // Opaque eight-sided stock cylinders repeat thousands of times on grocery shelves.
  // Build their flat facets once; support and collision still belong to the shelf.
  let stockCylinder;
  // Each part carries [x, baseY, z, radius, height, hexColor].
  function stockCylinders(name,parts) {
    if (!parts.length) return;
    if (!stockCylinder) {
      stockCylinder = new THREE.CylinderGeometry(1,1,1,8).toNonIndexed();
      stockCylinder.computeVertexNormals();
      const white = new Float32Array(stockCylinder.attributes.position.count*3).fill(1);
      stockCylinder.setAttribute('color',new THREE.BufferAttribute(white,3));
      stockCylinder.clearGroups();
    }
    const material = matFor('vc');
    material.defines ||= {};
    material.defines.BANPO_RIGID = 1;
    const mesh = new THREE.InstancedMesh(stockCylinder,material,parts.length);
    const matrix = new THREE.Matrix4(), color = new THREE.Color();
    parts.forEach(([x,y,z,r,h,paint],i)=>{
      matrix.makeScale(r,h,r).setPosition(x,y+h/2+terrainAt(anchorHeight,x,z),z);
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,color.setHex(paint));
    });
    mesh.name = name;
    mesh.userData.split = true;
    mesh.computeBoundingSphere();
    addMesh(mesh);
  }
  // dome / ellipsoid cap. o: x,y,z, rx, ry, rz, seg, rings, hemi(default true)
  function domeFaces(o, emit) {
    const { x = 0, y = 0, z = 0, rx = 5, ry = 5, rz = rx, seg = 24, rings = 10 } = o;
    const hemi = o.hemi !== false; const t0 = hemi ? 0 : -Math.PI / 2;
    for (let j = 0; j < rings; j++) {
      const a0 = t0 + (Math.PI / 2 - t0) * j / rings, a1 = t0 + (Math.PI / 2 - t0) * (j + 1) / rings;
      for (let i = 0; i < seg; i++) {
        const b0 = i / seg * Math.PI * 2, b1 = (i + 1) / seg * Math.PI * 2;
        const P = (a, b) => [x + Math.cos(a) * Math.cos(b) * rx, y + Math.sin(a) * ry, z + Math.cos(a) * Math.sin(b) * rz];
        const p = [P(a0, b0), P(a0, b1), P(a1, b1), P(a1, b0)];
        const am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
        emit(p, [Math.cos(am) * Math.cos(bm), Math.sin(am), Math.cos(am) * Math.sin(bm)], [[i / seg, j / rings], [(i + 1) / seg, j / rings], [(i + 1) / seg, (j + 1) / rings], [i / seg, (j + 1) / rings]]);
      }
    }
  }
  function dome(o) {
    const {x=0,y=0,z=0,rx=5,ry=5,rz=rx} = o;
    const sp = spec(o.mat ?? 0xffffff);
    domeFaces(o,(points,normal,uv)=>quad(sp,points,normal,uv));
    if (o.solid) { const pts = []; for (let i = 0; i < 16; i++) { const b = i / 16 * Math.PI * 2; pts.push([x + Math.cos(b) * rx, z + Math.sin(b) * rz]); } phys.addPolyWalls(pts, y, y + ry * 0.8, 0.05, current); }
  }
  // Each rack shares one faceted fruit shape. Bake its aspect ratio into the
  // vertices so translation-only instances retain the original dome normals.
  const stockShapes = new Map();
  function stockEllipsoids(name, shape, parts) {
    if (keep) parts = parts.filter(([x,y,z])=>keep(current,x,y,z,1,sharedShell));
    if (!parts.length) return;
    const key = [shape.rx,shape.ry,shape.rz,shape.seg,shape.rings].join('/');
    let geometry = stockShapes.get(key);
    if (!geometry) {
      const positions=[], normals=[], indices=[];
      domeFaces({...shape,hemi:false},(points,normal)=>{
        const base=positions.length/3;
        for(const point of points){ positions.push(...point); normals.push(...normal); }
        // One triangle collapses to the pole on the first and last latitude bands.
        const band = Math.floor(base / (4 * shape.seg));
        if (band > 0) indices.push(base,base+2,base+1);
        if (band < shape.rings-1) indices.push(base,base+3,base+2);
      });
      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
      geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(positions.length).fill(1),3));
      geometry.setIndex(indices);
      stockShapes.set(key,geometry);
    }
    const material=matFor('vc');
    material.defines ||= {};
    material.defines.BANPO_RIGID=1;
    const mesh=new THREE.InstancedMesh(geometry,material,parts.length);
    const matrix=new THREE.Matrix4(), color=new THREE.Color();
    parts.forEach(([x,y,z,paint],i)=>{
      mesh.setMatrixAt(i,matrix.makeTranslation(x,y+terrainAt(anchorHeight,x,z),z));
      mesh.setColorAt(i,color.setHex(paint));
    });
    mesh.name=name;
    mesh.userData.split=true;
    mesh.computeBoundingSphere();
    addMesh(mesh);
  }
  // text sign: vertical plane. rotY=0 faces +z (south). twoSided draws mirrored-correct back.
  function sign(text, o = {}) {
    const { x = 0, y = 2, z = 0, w = 2, h = 0.5, rotY = 0 } = o;
    const r = atlas.draw(text, { ...o, w, h });
    const sp = { key: 'sign:' + r.page.index, c: [1, 1, 1], scale: [1, 1] };
    const nx = Math.sin(rotY), nz = Math.cos(rotY), ux = Math.cos(rotY), uz = -Math.sin(rotY);
    const off = o.offset ?? 0.02;
    const cx = x + nx * off, cz = z + nz * off;
    const [u0, v0, u1, v1] = r.uv;
    const p = [[cx - ux * w / 2, y - h / 2, cz - uz * w / 2], [cx + ux * w / 2, y - h / 2, cz + uz * w / 2], [cx + ux * w / 2, y + h / 2, cz + uz * w / 2], [cx - ux * w / 2, y + h / 2, cz - uz * w / 2]];
    quad(sp, p, [nx, 0, nz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    if (o.twoSided) {
      const bx = x - nx * off, bz = z - nz * off;
      const q = [[bx + ux * w / 2, y - h / 2, bz + uz * w / 2], [bx - ux * w / 2, y - h / 2, bz - uz * w / 2], [bx - ux * w / 2, y + h / 2, bz - uz * w / 2], [bx + ux * w / 2, y + h / 2, bz + uz * w / 2]];
      quad(sp, q, [-nx, 0, -nz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    }
    if (o.box) box({ x: x - nx * (o.box / 2), y: y - h / 2 - 0.02, z: z - nz * (o.box / 2), w: w + 0.06, h: h + 0.04, d: o.box, rotY, mat: o.boxMat ?? 0x2a2a2a, solid: false });
    stats.signs++;
  }
  // horizontal text on a floor / road (reads when looking down, top of text toward -z rotated by rotY)
  function floorText(text, o = {}) {
    const { x = 0, y = 0.02, z = 0, w = 2, h = 1, rotY = 0 } = o;
    const r = atlas.draw(text, { bg: null, ...o, w, h });
    const sp = { key: 'floortext:' + r.page.index, c: [1, 1, 1], scale: [1, 1] };
    const c = Math.cos(rotY), s = Math.sin(rotY); const P = (lx, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c];
    const [u0, v0, u1, v1] = r.uv;
    quad(sp, [P(-w / 2, h / 2), P(w / 2, h / 2), P(w / 2, -h / 2), P(-w / 2, -h / 2)], [0, 1, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  }
  // instanced things
  // trees count as ground clutter (ny 1) for area filtering
  function tree(x, z, o = {}) {
    if (keep && !keep(current, x, o.y ?? 0, z, 1)) return;
    const [sourceX, sourceZ] = o.sourceXZ ?? [x, z];
    const y = (o.y ?? 0) + (anchorHeight === null ? 0 : terrainAt(anchorHeight,x,z) - relief(x,z));
    const t = { place: current, x, z, y, h: o.h ?? (6 + ((sourceX * 13.7 + sourceZ * 7.3) % 3)), kind: o.kind ?? 'zelkova' };
    if (o.sourceXZ) t.sourceXZ = o.sourceXZ;
    trees.push(t);
  }
  // A shopper with no set heading turns to the nearest shelf, counter or shop
  // front, instead of staring at the aisle.
  const probe = { x: 0, z: 0 };
  function blocked(p, a, d) {
    probe.x = p.x + Math.sin(a) * d; probe.z = p.z + Math.cos(a) * d;
    phys.resolve(probe, .15, p.y + .25, p.y + 1.6, 0);
    return Math.abs(probe.x - p.x - Math.sin(a) * d) + Math.abs(probe.z - p.z - Math.cos(a) * d) > .01;
  }
  // Something within reach ahead: a heading set by the module is kept.
  function facesSomething(p) {
    for (const da of [-.35, 0, .35]) for (let d = .6; d < 3; d += .3) if (blocked(p, p.rotY + da, d)) return true;
    return false;
  }
  function faceDisplay(p) {
    let best = Infinity, heading = p.rotY;
    for (let k = 0; k < 24; k++) {
      const a = k * Math.PI / 12;
      // Close displays first; across an atrium, the nearest shop front up to 8 m away.
      for (let d = .6; d < Math.min(best, 8); d += d < 4 ? .3 : .5) if (blocked(p, a, d)) { best = d; heading = a; break; }
    }
    // A little off square, as people look along a display rather than straight into it.
    if (best < Infinity) p.rotY = heading + (((p.x * 13 + p.z * 7) % 1) - .5) * .5;
  }
  // h: the person's height in metres. Left out, a standing person takes a height for the model (js/visitors.js:
  // men 1.68 to 1.82, women 1.58 to 1.68, as the walkers). A seated one keeps the old formula, which the seats were
  // fitted to (JS % keeps the sign, so it spans 1.35 to 1.85 m).
  function person(x, y, z, o = {}) { if (keep && !keep(current, x, y, z, 1)) return; people.push({ place: current, x, y:y + (anchorHeight===null ? 0 : terrainAt(anchorHeight,x,z)-relief(x,z)), z, rotY: o.rotY ?? ((x * 7 + z * 3) % 6.28), shirt: o.shirt, pants: o.pants, outfit: o.outfit, h: o.h ?? (o.sit ? 1.6 + ((x * 31 + z * 17) % 0.25) : null), sit: !!o.sit, browse: !o.sit && (o.browse ?? o.rotY === undefined) }); }
  function crowd(poly, y, n, o = {}) { const rnd = rand(o.seed ?? (poly[0][0] * 1000 + poly[0][1])); const bb = polyBBox(poly); let k = 0, guard = 0; while (k < n && guard++ < n * 30) { const x = bb[0] + rnd() * (bb[2] - bb[0]), z = bb[1] + rnd() * (bb[3] - bb[1]); if (pointInPoly(x, z, poly)) { person(x, y, z, { rotY: rnd() * 6.28, browse: true }); k++; } } }
  // Keep the physics, authored geometry and fleet instances together. Only the
  // vehicle the player takes needs to be promoted to a separate driving model.
  function parkedModel(o, build) {
    const { x, y = 0, z, rotY = 0, kind, color } = o;
    const [W, H, L] = o.size ?? vehicleSize(kind);
    if (keep && !keep(current, x, y + H / 2, z, 0)) { build(); return; }
    // An authored stall is stable across district filters and lazy build order.
    // Use the actual supporting plane for driving, including anchored decks.
    const id = [current, x.toFixed(3), y.toFixed(3), z.toFixed(3)].join(':');
    const pos = { x, y: y + terrainAt(anchorHeight,x,z) - relief(x,z), z };
    const pose = { id, x, y, z, pos, rotY, heading: rotY, kind, color, spec: { W, H, L },
      place: current, lamps: !!o.lamps, promoted: false, setPromoted };
    const parts = {}, previous = buildingVehicle;
    parkedParts.set(pose, parts);
    buildingVehicle = pose;
    try {
      parts.collision = phys.collisionGroup(() => {
        const object = build(pose);
        if (object?.isObject3D) parts.object = object;
      });
    } finally { buildingVehicle = previous; }
    parked.push(pose);
    return pose;
  }
  function setPromoted(active) {
    if (this.promoted === active) return;
    this.promoted = active;
    const parts = parkedParts.get(this);
    parts.collision(!active);
    if (parts.batch) packParked(parts.batch, true);
    if (parts.object) parts.object.visible = !active;
    if (parts.faces) for (const span of parts.faces) hideParkedFaces(span, active);
  }
  // Hand-built vehicles and route signs share the ordinary static material
  // tiles. Collapse only their triangles and retain their indices for reuse.
  function hideParkedFaces(span, hidden) {
    const { index, start, end } = span;
    if (hidden) {
      span.saved = index.array.slice(start, end);
      index.array.fill(index.array[start], start, end);
    } else {
      index.array.set(span.saved, start);
      span.saved = null;
    }
    index.addUpdateRange(start, end - start);
    index.needsUpdate = true;
  }

  // Parked vehicles share the traffic meshes. kind: car|suv|hatch|taxi|taxiPrivate|bus|cityBus|truck|van
  // A plain 'car' is a saloon, an SUV or a hatchback as on a Seoul street (o.body picks one); a 'taxi' given a
  // light colour is a private cab (white with the 개인 roof sign), otherwise the orange company cab.
  function vehicle(o) {
    const { x = 0, y = 0, z = 0, rotY = 0 } = o;
    const u = (k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
    let kind = o.kind ?? 'car';
    if (kind === 'car') kind = o.body ?? seoulBody(u(1));
    if (kind === 'taxi' && o.color !== undefined) { const r = (o.color >> 16) & 255, g = (o.color >> 8) & 255, b = o.color & 255; if (Math.min(r, g, b) > 150) kind = 'taxiPrivate'; }
    const size = vehicleSize(kind), [w, h, d] = size, [halfTrack, halfAxle] = vehicleContacts(kind);
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const color = o.color ?? ({ taxi: CAR_SPECS.taxi.fixedColor, taxiPrivate: CAR_SPECS.taxiPrivate.fixedColor, bus: 0x2a5aa8, cityBus: 0x3a9d4a, truck: 0xe8e8e8 }[kind] ?? seoulPaint(u(2)));
    return withParkedVehicle(x, y, z, rotY, halfTrack, halfAxle, o.grade ?? 0, (_atWheel, wheels, tilt) => {
      const pose = parkedModel({ x, y, z, rotY, kind, color, size, lamps: o.lamps }, kept => {
        if (kept && o.label && (kind === 'bus' || kind === 'cityBus')) {
          sign(o.label, { x: x + (d / 2 + .09) * s, y: y + h - .30, z: z + (d / 2 + .09) * c, w: 1.9, h: .27, rotY, bg: '#111', fg: '#ffb000' });
        }
        if (kept) o.decorate?.();
        if (o.solid !== false) {
          const P = (lx,lz) => [x + lx*c + lz*s, z - lx*s + lz*c];
          const poly = [P(-w/2,-d/2), P(w/2,-d/2), P(w/2,d/2), P(-w/2,d/2)];
          phys.addPolyWalls(poly, y, y+h, .02, current);
          phys.addSurface(poly, y+h, {});
        }
      });
      if (pose) {
        pose.wheels = wheels;
        pose.tilt = tilt;
        parkedInstances.push(pose);
      }
      return pose;
    });
  }
  // ---------- gameplay registrations ----------
  const coveredWells = [];
  function coveredLightWell(poly, floor, roof) {
    coveredWells.push({place:current, poly, bb:polyBBox(poly), y0:floor, y1:roof, roofLimit:roof});
  }
  function zone(o) {
    let poly = o.poly; if (!poly && o.rect) { const [x0, z0, x1, z1] = o.rect; poly = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
    const z = { name: o.name, sub: o.sub || '', floor: o.floor || '', poly, y0: o.y0 ?? -1, y1: o.y1 ?? 4, priority: o.priority || 0, place: o.place || current, color: o.color };
    if (o.shop === false) z.shop = false;
    if (o.mapArrival) z.mapArrival = o.mapArrival;
    if (o.streetAccess === false) z.streetAccess = false;
    phys.addZone(z); zonesList.push(z); return z;
  }
  function spawn(o) { spawns.push({ group: o.group || perPlace[current]?.name || current, place: current, ...o }); }
  function interact(o) { interactables.push({ r: 1.8, place: current, ...o }); }
  function portal(o) { interact({ ...o, label: o.label || '이동', onUse: (pl) => pl.teleport(o.to.x, o.to.y, o.to.z, o.to.yaw) }); }
  function elevator(o) {
    const { x, z, rotY = 0, w = 2.0, d = 2.0, floors } = o;
    const name = o.name || '엘리베이터';
    const el = { name, x, z, floors, place: current };
    elevators.push(el);
    const nx = Math.sin(rotY), nz = Math.cos(rotY);
    if (o.shaft !== false) {
      const c = Math.cos(rotY), s = Math.sin(rotY); const P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
      const poly = [P(-w / 2, -d / 2), P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2)];
      const ys = floors.map(f => f.y).sort((a, b) => a - b); const top = ys[ys.length - 1] + (o.topH ?? 3.2), bot = ys[0];
      // three walls (back/sides) solid, front has a door opening per floor
      wall(poly[0][0], poly[0][1], poly[1][0], poly[1][1], bot, top, { mat: o.mat ?? 0xb9bcc0, thick: 0.15, solid: true });
      wall(poly[1][0], poly[1][1], poly[2][0], poly[2][1], bot, top, { mat: o.mat ?? 0xb9bcc0, thick: 0.15 });
      wall(poly[3][0], poly[3][1], poly[0][0], poly[0][1], bot, top, { mat: o.mat ?? 0xb9bcc0, thick: 0.15 });
      for (const f of floors) {
        const fx = (poly[2][0] + poly[3][0]) / 2 + nx * 0.09, fz = (poly[2][1] + poly[3][1]) / 2 + nz * 0.09;
        sign([f.label], { x: fx + nx * 0.02, y: f.y + 2.45, z: fz + nz * 0.02, w: 0.5, h: 0.25, rotY, bg: '#111', fg: '#ff5a2a' });
        const doorWidth = Math.min(1.2, w-.3), tx = Math.cos(rotY), tz = -Math.sin(rotY);
        for (const sign of [-1,1]) {
          const offset=sign*(doorWidth/2+.045);
          drawHardware(K,'LiftJamb',fx+tx*offset,f.y,fz+tz*offset,rotY,sign);
        }
        drawHardware(K,'LiftHead',fx,f.y,fz,rotY,doorWidth+.15);
        const side = doorWidth/2 + .195;
        drawHardware(K,'LiftCallPlate',fx+tx*side,f.y,fz+tz*side,rotY);
        const buttons = [];
        if (f.y < ys.at(-1)) buttons.push('▲');
        if (f.y > ys[0]) buttons.push('▼');
        if (buttons.length) sign(buttons, { x:fx+tx*side+nx*.066, z:fz+tz*side+nz*.066,
          y:f.y+1.12,w:.135,h:.225,rotY,bg:'#474f55',fg:'#f1d797',padding:.01,pxPerM:160 });
        slab(poly, f.y, { mat: 'metal', thick: 0.05, edge: false, ceil: false });
      }
      // front wall (door side) with openings at each floor
      wall(poly[2][0], poly[2][1], poly[3][0], poly[3][1], bot, top, { mat: o.doorMat ?? 0x9aa3ab, thick: 0.15, openings: floors.map(f => ({ at: w / 2, w: Math.min(1.2, w - 0.3), y0: f.y, y1: f.y + 2.4 })) });
    }
    interact({ x, z, y: null, r: Math.max(w, d) * 0.8 + 0.6, label: name, elevator: el, place: current });
    return el;
  }
  function groundHole(poly, inner) { phys.addGroundHole(poly, inner); groundHoles.push({ poly, inner }); }
  function onFrame(fn) { frameFns.push(fn); }
  // Detail batches keep their normal scene parents so place animations retain control of visibility.
  let detailObjects = null;
  function addMesh(mesh, {stationaryInstances = false} = {}) {
    detailObjects?.add(mesh);
    if (deckVisibility && stationaryInstances) mesh.userData.stationaryInstances = true;
    mesh.userData.owner ??= current;
    if (mesh.isPointLight) mesh.position.y += terrainAt(anchorHeight,mesh.position.x,mesh.position.z);
    scene.add(mesh);
    return mesh;
  }
  function texture(key, w, h, draw, scale = [1, 1], opts = {}) {
    if (!customTex.has(key)) {
      const record = T.custom(key, w, h, draw, scale, opts);
      record.transparent = !!opts.transparent;
      record.doubleSide = !!opts.doubleSide;
      customTex.set(key, record);
    }
    return key;
  }
  function material(key, m) { customMats.set(key, m); materials.set('cm:' + key, m); return key; }
  function mapMark(o) { mapMarks.push({ place: current, ...o }); }
  function osmBuilding(id) { return osm.buildings.filter(b => b.id === id); }
  function osmFind(pred) { return osm.buildings.filter(pred); }
  function claim(ids) { for (const id of [].concat(ids)) claims.add(id); }
  function rand(seed = 1) { let s = Math.abs(Math.floor(seed * 9301 + 49297)) % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  // ---------- finalize ----------
  // ---------- render cells ----------
  // Every face is sorted into a cell so the renderer can skip what the camera cannot see, without removing any
  // geometry: 'U' = enclosed underground space of an indoor place (face centre below -1.5 m, a ceiling above it,
  // built by one of the INDOOR modules — open road underpasses, river passages and open ramps stay outside),
  // 'o' = everything else. cull() hides 'U' from far above ground and far outdoor tiles while you are deep inside
  // an enclosed underground space. (An upper-floor interior class was tried and dropped: from the street it
  // hid facade glass, terraces and interiors seen through glass.)
  const INDOOR = new Set(['gotomall', 'station', 'shinsegae', 'centralcity', 'gyeongbu', 'jwmarriott', 'banpo_shoppingtown', 'newcore', 'banwon', 'gyeongbu_east']);
  const CELL_TILE = 128;
  function classify(cx, cy, cz, owner) {
    if (cy >= -1.5 || !INDOOR.has(owner)) return 'o';
    return phys.ceilingAbove(cx, cz, cy + 0.05, cy + 9) < Infinity ? 'U' : 'o';
  }
  const cullList = [];
  function track(m, cell) {
    detailObjects?.add(m);
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    let bb = m.geometry.boundingBox;
    if (m.isInstancedMesh) {
      m.computeBoundingBox(); m.computeBoundingSphere(); bb = m.boundingBox;
      // Kit batches store world-space instance origins under an identity root.
      // The shader moves each rigid tree/person by the grade at that origin.
      const matrices = m.instanceMatrix.array;
      let low = Infinity, high = -Infinity;
      for (let i = 0; i < m.count; i++) {
        const h = relief(matrices[16*i+12], matrices[16*i+14]);
        low = Math.min(low,h); high = Math.max(high,h);
      }
      // Parked cars already carry their world height in each instance matrix (wheels are levelled one by one),
      // so their bounds must not be raised by the grade again: on a raised deck that lifted the bounds off the
      // car and it was culled from close up.
      if (m.count && !m.userData.parkedFleet) {
        m.boundingSphere.center.y += (low+high)/2;
        m.boundingSphere.radius += (high-low)/2;
        bb.min.y += low; bb.max.y += high;
      }
    }
    m.userData.cell = cell; m.userData.bb = [bb.min.x, bb.min.z, bb.max.x, bb.max.z];
    cullList.push(m);
  }
  let last = { x: 1e9, y: 1e9, z: 1e9, n: 0 }, under = false;
  // x, y, z = camera (eye) position. "Underground" means: eye below -1 m, a ceiling over the head and standing in a
  // zone of an indoor place — so stairs, open ramps and road underpasses never count.
  const lodList = [], wheelBatches = [];
  // Keep the original garage batch intact until a covered interior first needs
  // per-car visibility. Include all four separately levelled wheel transforms.
  function prepareParkedBounds(group) {
    const {paint, trim, near, far, source, vehicles} = group;
    group.bodyMatrices ??= paint.instanceMatrix.array.slice();
    group.bodyColors ??= paint.instanceColor.array.slice();
    group.shown = new Uint8Array(vehicles.length).fill(1);
    const body = new THREE.Box3(), wheel = new THREE.Box3();
    for (const [mesh, shape] of [[paint,body], [trim,body], [near,wheel], [far,wheel]]) {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      shape.union(mesh.geometry.boundingBox);
    }
    const matrix = new THREE.Matrix4(), transformed = new THREE.Box3();
    group.bounds = vehicles.map((_, index) => {
      const box = body.clone().applyMatrix4(matrix.fromArray(group.bodyMatrices, 16*index));
      for (let j = 0; j < 4; j++) {
        matrix.fromArray(source, 16*(4*index+j));
        box.union(transformed.copy(wheel).applyMatrix4(matrix));
      }
      return box.expandByScalar(.015);
    });
  }

  // Match createDriveCar at the door. Most garage tiles never come this close,
  // so only allocate their detailed paint, interior, glazing and rims on demand.
  function prepareCloseCars(group) {
    const {kind, lamps} = group.vehicles[0], n = group.vehicles.length;
    const [paint, trim, wheels] = fleetInstances(THREE, kind, n, {separateWheels:true, level:2});
    const surfaces = carMaterials(THREE);
    if (!lamps) wheels.material = trim.material = surfaces.parked;
    const glass = hideWhenEmpty(new THREE.InstancedMesh(carGeometries(THREE,kind,2).glass, surfaces.glass, n));
    glass.renderOrder = 2;
    const parts = [paint,trim,wheels,glass];
    for (const [i,part] of parts.entries()) {
      part.name = kind + ' close ' + ['paint','trim','wheels','glass'][i];
      part.userData.parkedFleet = part.userData.split = true;
      // The source is already clipped per car. Share its layer mask so a
      // streamed garage hidden by an intervening floor hides these parts too.
      part.layers = group.paint.layers;
      part.frustumCulled = false;
      part.count = 0;
      scene.add(part);
    }
    group.cabin = parts;
  }

  function updateParkedFleet(x, y, z, frustum) {
    const feet = y + relief(x,z) - 1.6;
    // Share visibility across each car's parts. Track its tire LOD even while
    // hidden so a camera turn preserves the original distance hysteresis.
    for (const group of wheelBatches) {
      const {near,vehicles,close,bodyLevel} = group;
      if (frustum && !group.bounds) prepareParkedBounds(group);
      let changed = false, bodyChanged = false;
      for (let i=0;i<vehicles.length;i++) {
        const car = vehicles[i], dx = car.x-x, dz = car.z-z;
        const nearWheel = Number(dx*dx+dz*dz < (near.userData.lodDistance ?? 65)**2*(close[i] === 1 ? 1.094 : .91));
        if (close[i] !== nearWheel) { close[i] = nearWheel; changed = true; }
        if (bodyLevel) {
          // 0 near, 1 distant, 2 welded, 3 full driving geometry. Allow for
          // the bumper, boarding range and cull interval before the F prompt.
          const d = Math.sqrt(dx*dx+dz*dz), was = bodyLevel[i];
          const close = d < (was === 3 ? 9 : 7.5) && Math.abs(feet-car.wheels.height) < 2.4;
          const lvl = close ? 3 : d < CAR_BODY_LOD*(was === 0 || was === 3 ? 1.08 : .92) ? 0 :
            d < CAR_FAR2_LOD*(was <= 1 ? 1.05 : .95) ? 1 : 2;
          if (was !== lvl) { bodyLevel[i] = lvl; bodyChanged = changed = true; }
        }
        if (group.shown) {
          const bounds = group.bounds[i];
          const shown = Number(!frustum || (frustum.intersectsBox(bounds) && !(deckVisibility?.active && deckVisibility.hides(bounds))));
          if (group.shown[i] !== shown) { group.shown[i] = shown; bodyChanged = changed = true; }
        }
      }
      if (changed) packParked(group, bodyChanged);
    }
  }

  function packParked(group, bodyChanged) {
    const {paint,trim,near,far,source,vehicles,close,bodies,bodyLevel,plates,shadows} = group;
    near.count = far.count = shadows.count = 0;
    if (group.cabin) for (const part of group.cabin) part.count = 0;
    if (bodyChanged) { paint.count = trim.count = 0; if (bodies) for (const [p, t] of bodies) p.count = t.count = 0; }
    for (let i=0;i<vehicles.length;i++) {
      if (vehicles[i].promoted || (group.shown && !group.shown[i])) continue;
      const full = bodyLevel?.[i] === 3;
      if (full && !group.cabin) prepareCloseCars(group);
      if (bodyChanged || full) {
        const matrix = group.bodyMatrices.subarray(16*i, 16*(i+1));
        const [bp, bt] = full ? group.cabin : bodies ? bodies[bodyLevel[i]] : [paint, trim];
        if (full) {
          const glass = group.cabin[3];
          glass.instanceMatrix.array.set(matrix, 16*glass.count++);
        }
        bp.instanceMatrix.array.set(matrix, 16*bp.count);
        bt.instanceMatrix.array.set(matrix, 16*bt.count);
        bp.instanceColor.array.set(group.bodyColors.subarray(3*i, 3*(i+1)), 3*bp.count);
        if (plates) bt.instanceColor.array.set(plates.subarray(3*i, 3*(i+1)), 3*bt.count);
        bp.count++;
        bt.count++;
      }
      if (bodyLevel && bodyLevel[i] === 2) continue;   // (the far body carries its own wheels)
      if (close[i]) shadows.instanceMatrix.array.set(group.bodyMatrices.subarray(16*i,16*(i+1)),16*shadows.count++);
      const batch = full ? group.cabin[2] : close[i] ? near : far;
      batch.instanceMatrix.array.set(source.subarray(64*i,64*(i+1)),16*batch.count);
      batch.count += 4;
    }
    near.instanceMatrix.needsUpdate = far.instanceMatrix.needsUpdate = true;
    if (shadows.count) shadows.instanceMatrix.needsUpdate = true;
    if (group.cabin) for (const part of group.cabin) if (part.count) {
      part.instanceMatrix.needsUpdate = true;
      if (part.instanceColor) part.instanceColor.needsUpdate = true;
    }
    if (bodyChanged) {
      for (const m of bodies ? bodies.flat() : [paint, trim]) {
        if (!m) continue;
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
  }

  const parkedFrustum = new THREE.Frustum(), projection = new THREE.Matrix4(), lastProjection = new THREE.Matrix4();
  let clippedParkedFleet = false;
  let roofX, roofY, roofZ;
  function updateParkedView(x, y, z, camera, refresh) {
    if (camera && (under || streetView || deckVisibility?.active)) {
      camera.updateWorldMatrix(true, false);
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      if (!refresh && clippedParkedFleet && projection.equals(lastProjection)) return;
      lastProjection.copy(projection);
      parkedFrustum.setFromProjectionMatrix(projection);
      updateParkedFleet(x, y, z, parkedFrustum);
      clippedParkedFleet = true;
    } else if (refresh || clippedParkedFleet) {
      updateParkedFleet(x, y, z, null);
      clippedParkedFleet = false;
    }
  }

  function lodUpdate(x, z) {
    for (const m of lodList) {
      const bb = m.userData.bb || m.userData.lodBB || (m.userData.lodBB = (() => { const b = new THREE.Box3(), M = new THREE.Matrix4(), V = new THREE.Vector3(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); b.expandByPoint(V.setFromMatrixPosition(M)); } return [b.min.x, b.min.z, b.max.x, b.max.z]; })());
      const dx = x < bb[0] ? bb[0] - x : x > bb[2] ? x - bb[2] : 0, dz = z < bb[1] ? bb[1] - z : z > bb[3] ? z - bb[3] : 0;
      const g = Math.hypot(dx, dz) > (m.userData.lodDistance ?? 150) ? m.userData.lod[1] : m.userData.lod[0];
      if (m.geometry !== g) m.geometry = g;
    }
  }
  let lastDeckRevision = -1;
  function cull(x, y, z, force = false, camera = null) {
    deckVisibility?.update(camera);
    const deckChanged = !!deckVisibility && lastDeckRevision !== deckVisibility.revision;
    lastDeckRevision = deckVisibility?.revision ?? 0;
    const refresh = force || Math.abs(x-last.x) + Math.abs(y-last.y) + Math.abs(z-last.z) >= 1.5 || ++last.n >= 30;
    // A step that leaves a narrow stair opening can be smaller than the tile
    // update interval. Check the actual eye position as it crosses that edge.
    if (refresh || ((under || (camera && y < -1)) && (x !== roofX || y !== roofY || z !== roofZ))) {
      const zone = y < -1 && phys.zoneAt(x, y-1.5, z);
      under = !!zone && INDOOR.has(zone.place) && phys.ceilingAbove(x, z, y, y+8) < Infinity;
      roofX = x; roofY = y; roofZ = z;
    }
    updateParkedView(x, y, z, camera, refresh || deckChanged);
    if (!refresh && !deckChanged) return;
    if (refresh) {
      last = { x, y, z, n: 0 };
      lodUpdate(x, z);
      updateDetailLayers(x, y, z);
    }
    const deck = deckVisibility?.active ? deckVisibility : null;
    if (deck || deckChanged) {
      for (const mesh of indoorStock) mesh.visible = !deck || !deck.hides(mesh.userData.deckBounds);
      for (const flight of indoorEscalators) {
        if (deck) flight.bounds ??= staticVisibility.flightBounds(flight.mesh,flight.moving,noGrade);
        flight.mesh.visible = !deck || !deck.hides(flight.bounds);
      }
    }
    for (const m of cullList) {
      const d = m.userData, bb = d.bb;
      if (deck && d.deckBounds && deck.hides(d.deckBounds)) { m.visible = false; continue; }
      if (d.cell === 'o' && !under) { m.visible = true; continue; }
      const dx = x < bb[0] ? bb[0] - x : x > bb[2] ? x - bb[2] : 0, dz = z < bb[1] ? bb[1] - z : z > bb[3] ? z - bb[3] : 0, dist = Math.hypot(dx, dz);
      m.visible = d.cell === 'o' ? dist < 120 : (under ? dist < 320 : dist < 100);
    }
  }
  // ---------- texture arrays for opaque textures ----------
  const texArrays = [];
  const dummyMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); dummyMap.needsUpdate = true;
  function buildTexArrays(keys) {
    const groups = new Map(), layers = new Map();
    for (const k of keys) {
      let src;
      if (k.startsWith('tex:')) src = T.surface(k.slice(4)).tex;
      else if (k.startsWith('ctex:')) { const c = customTex.get(k.slice(5)); if (!c || c.transparent || c.doubleSide) continue; src = c.tex; }
      else continue;
      const img = src.image; if (!img || !img.width || src.wrapS !== THREE.RepeatWrapping) continue;
      const gk = img.width + 'x' + img.height; if (!groups.has(gk)) groups.set(gk, []); groups.get(gk).push({ k, img });
    }
    for (const [, list] of groups) {
      if (list.length < 3) continue; // tiny groups gain nothing; they keep their own texture
      const w = list[0].img.width, h = list[0].img.height, data = new Uint8Array(w * h * 4 * list.length);
      const d32 = new Uint32Array(data.buffer);
      for (let li = 0; li < list.length; li++) {
        const { k, img } = list[li];
        const px = img.getContext('2d').getImageData(0, 0, w, h).data;
        if (px.length === w * h * 4) { // flip: canvas top = v 1
          const s32 = new Uint32Array(px.buffer, px.byteOffset, w * h), base = li * h;
          for (let r = 0, o = (base + h - 1) * w; r < h; r++, o -= w) { const so = r * w; for (let i = 0; i < w; i++) d32[o + i] = s32[so + i]; }
        }
        layers.set(k, { arr: texArrays.length, layer: li });
      }
      const t = new THREE.DataArrayTexture(data, w, h, list.length);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
      t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
      t.userData.layerKeys=list.map(entry=>entry.k);
      t.userData.groundLayers=Object.fromEntries(list.map((entry,i)=>[groundName(entry.k),i]).filter(([n])=>n in COVER_TEX));
      const apartmentLayer=list.findIndex(entry=>entry.k==='tex:apt');
      if(apartmentLayer>=0)t.userData.apartmentLayer=apartmentLayer;
      texArrays.push(t);
    }
    return layers;
  }
  // These batches have plain, world-space Float32 positions and no morph targets.
  // Use the same box centre and furthest vertex as Three, sharing the box pass.
  // fillBucket already gathered the box (s.b) from the stored Float32 values.
  function setStaticBounds(geometry, positions, b) {
    const minX = b[0], minY = b[1], minZ = b[2];
    const maxX = b[3], maxY = b[4], maxZ = b[5];
    const box = new THREE.Box3(new THREE.Vector3(minX, minY, minZ), new THREE.Vector3(maxX, maxY, maxZ));
    const center = box.getCenter(new THREE.Vector3());
    let maxRadiusSq = 0;
    for (let i = 0; i < positions.length; i += 3) {
      const dx = positions[i]-center.x, dy = positions[i+1]-center.y, dz = positions[i+2]-center.z;
      const r2 = dx*dx + dy*dy + dz*dz; if (r2 > maxRadiusSq) maxRadiusSq = r2;
    }
    geometry.boundingBox = box;
    geometry.boundingSphere = new THREE.Sphere(center, Math.sqrt(maxRadiusSq));
  }
  const aLayers = new Map();
  function finalize() { for (const p of atlas.pages) p.t.needsUpdate = true; return flush(); }
  async function finalizeStreet() {
    for (const p of atlas.pages) p.t.needsUpdate = true;
    const batches=flushSteps(true);
    let deadline=performance.now()+24;
    let step;
    while (!(step=batches.next()).done) {
      if (performance.now()<deadline) continue;
      // The same counts, buffers and draw order are retained across turns.
      if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
      else await new Promise(resolve=>setTimeout(resolve,0));
      deadline=performance.now()+24;
    }
    return step.value;
  }
  // merge everything emitted since the last flush into meshes (the initial build, then each lazy detail group)
  function flush() {
    return flushSteps(false).next().value;
  }
  // The per-face loops live outside the generator so V8 can optimise them while they run.
  function planBucket(b, ar, subs) {
    const P = b.pos, byOwner = stats.byOwner, which = new Array(b.prim.length);
    const materialKey = ar ? 'arr:' + ar.arr : b.key;
    let previousCell, previousX, previousZ, sub;
    let vo = 0, pi = 0;
    for (const signedCount of b.prim) {
      const nv = Math.abs(signedCount);
      let cx = 0, cy = 0, cz = 0; for (let k = 0; k < nv; k++) { cx += P[(vo + k) * 3]; cy += P[(vo + k) * 3 + 1]; cz += P[(vo + k) * 3 + 2]; }
      cx /= nv; cy /= nv; cz /= nv;
      const source = b.own[pi], car = typeof source === 'object' && source;
      const owner = car ? car.place : source;
      const cell = cy >= -1.5 ? 'o' : classify(cx, cy, cz, owner);
      if (byOwner) byOwner[owner] = (byOwner[owner] || 0) + (nv === 4 ? 2 : 1);
      // Buckets already group by the first vertex's tile. Most successive
      // face centres land in the same output cell, including faces on a wall.
      const tileSize = cell === 'o' ? TILE : CELL_TILE;
      const tileX = Math.floor(cx/tileSize), tileZ = Math.floor(cz/tileSize);
      if (cell !== previousCell || tileX !== previousX || tileZ !== previousZ) {
        const key = materialKey + '|' + cell + '|' + tileX + ',' + tileZ;
        sub = subs.get(key);
        if (!sub) {
          sub = { key: materialKey, cell, nv: 0, ni: 0, rect: !!ar, pos: null, nor: null, uv: null, col: null, idx: null, v: 0, i: 0, b: [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity] }; // one shape for the fill pass
          subs.set(key, sub);
        }
        previousCell = cell; previousX = tileX; previousZ = tileZ;
      }
      // fillBucket writes indices in this same order, including across tiles.
      if (car) {
        const spans = sub.parked ??= [], previous = spans.at(-1);
        const end = sub.ni + (nv === 4 ? 6 : 3);
        if (previous?.car === car && previous.end === sub.ni) previous.end = end;
        else spans.push({ car, start: sub.ni, end });
      }
      sub.nv += nv; sub.ni += nv === 4 ? 6 : 3; which[pi++] = sub; vo += nv;
    }
    return which;
  }
  function fillBucket(b, ar, which) {
    const P = b.pos, N = b.nor, U = b.uv, C = b.col, anchors = b.anchors, layer = ar ? ar.layer : 0;
    let vo = 0, pi = 0;
    for (const signedCount of b.prim) {
      const nv = Math.abs(signedCount);
      const faceOffset = pi*3, s = which[pi++];
      const base = s.v, datum = anchors?.[pi-1];
      const sb = s.b;
      let minX = sb[0], minY = sb[1], minZ = sb[2], maxX = sb[3], maxY = sb[4], maxZ = sb[5];
      const rect = s.rect, sPos = s.pos, sNor = s.nor, sUv = s.uv, sCol = s.col, nx0 = N[faceOffset], ny0 = N[faceOffset+1], nz0 = N[faceOffset+2], r = C[faceOffset], g = C[faceOffset+1], bl = C[faceOffset+2];
      const fixedDatum = typeof datum === 'number';
      for (let k = 0, v3 = vo * 3, v2 = vo * 2, d3 = base * 3, d2 = base * 2; k < nv; k++, v3 += 3, v2 += 2, d3 += 3, d2 += 2) {
        const x = P[v3], z = P[v3 + 2];
        sPos[d3] = x; sPos[d3 + 1] = P[v3 + 1] + (datum === undefined ? relief(x,z) : fixedDatum ? datum : terrainAt(datum,x,z)); sPos[d3 + 2] = z;
        const fx = sPos[d3], fy = sPos[d3 + 1], fz = sPos[d3 + 2];
        if (fx < minX) minX = fx; if (fx > maxX) maxX = fx;
        if (fy < minY) minY = fy; if (fy > maxY) maxY = fy;
        if (fz < minZ) minZ = fz; if (fz > maxZ) maxZ = fz;
        sNor[d3] = nx0; sNor[d3 + 1] = ny0; sNor[d3 + 2] = nz0;
        sUv[d2] = U[v2]; sUv[d2 + 1] = U[v2 + 1];
        sCol[d3] = r; sCol[d3 + 1] = g; sCol[d3 + 2] = bl;
      }
      if (rect) rect.fill(layer, base, base + nv);
      s.v = base + nv;
      sb[0] = minX; sb[1] = minY; sb[2] = minZ; sb[3] = maxX; sb[4] = maxY; sb[5] = maxZ;
      // Grade the lighting of level road, paving, roofs and park faces as
      // well as their silhouette. Survey clipping made each such face planar.
      if (datum === undefined && Math.abs(N[faceOffset+1]) > .999 && P[vo*3+1] === P[vo*3+4] && P[vo*3+1] === P[vo*3+7]) {
        const v = 3*base, p = s.pos;
        const ax = p[v+3]-p[v], ay = p[v+4]-p[v+1], az = p[v+5]-p[v+2];
        const bx = p[v+6]-p[v], by = p[v+7]-p[v+1], bz = p[v+8]-p[v+2];
        if (ay || by) {
          const nx = ay*bz-az*by, ny = az*bx-ax*bz, nz = ax*by-ay*bx;
          const length = Math.hypot(nx,ny,nz);
          if (Math.abs(ny) > 1e-8 && length) {
            const scale = Math.sign(ny * N[faceOffset+1]) / length;
            for (let d=v; d<v+3*nv; d+=3) {
              s.nor[d] = nx*scale; s.nor[d+1] = ny*scale; s.nor[d+2] = nz*scale;
            }
          }
        }
      }
      const flip = signedCount < 0, idx = s.idx;
      let i = s.i;
      idx[i++] = base;
      idx[i++] = base + (flip ? 2 : 1);
      idx[i++] = base + (flip ? 1 : 2);
      if (nv === 4) {
        idx[i++] = base;
        idx[i++] = base + (flip ? 3 : 2);
        idx[i++] = base + (flip ? 2 : 3);
      }
      s.i = i;
      vo += nv;
    }
  }
  function* flushSteps(cooperative) {
    const usedKeys = new Set(); for (const [, b] of buckets) if (!aLayers.has(b.key)) usedKeys.add(b.key);
    for (const [k, v] of buildTexArrays(usedKeys)) aLayers.set(k, v);
    // two passes: classify every primitive and count, then fill typed arrays directly (no big JS arrays)
    const subs = new Map(), plan = [];
    for (const [, b] of buckets) {
      if (cooperative) yield;
      if (!b.prim.length) continue;
      const ar = aLayers.get(b.key) || null;
      plan.push({ b, ar, which: planBucket(b, ar, subs) });
    }
    for (const [, s] of subs) {
      if (cooperative) yield;
      s.pos = new Float32Array(s.nv * 3); s.nor = new Float32Array(s.nv * 3); s.uv = new Float32Array(s.nv * 2); s.col = new Float32Array(s.nv * 3);
      s.idx = s.nv > 65535 ? new Uint32Array(s.ni) : new Uint16Array(s.ni); if (s.rect) s.rect = new Float32Array(s.nv);
      s.v = 0; s.i = 0;
    }
    for (const { b, ar, which } of plan) {
      if (cooperative) yield;
      fillBucket(b, ar, which);
    }
    buckets.clear(); lastBucket = null;
    const out = [];
    for (const [, s] of subs) {
      if (cooperative) yield;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(s.nor, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(s.uv, 2));
      g.setAttribute('color', new THREE.BufferAttribute(s.col, 3));
      if (s.rect) g.setAttribute('layer', new THREE.BufferAttribute(s.rect, 1));
      g.setIndex(new THREE.BufferAttribute(s.idx, 1));
      setStaticBounds(g, s.pos, s.b);
      // Static coordinates now include their surveyed elevation. Culling,
      // bounding volumes and rendering all use the same world-space mesh.
      const material = matFor(s.key);
      material.defines ||= {};
      material.defines.BANPO_RIGID = 1;
      const m = new THREE.Mesh(g, material);
      if (s.key === 'glass' || s.key === 'water') m.renderOrder = 2;
      m.matrixAutoUpdate = false; m.updateMatrix();
      // Custom shader materials may move their vertices beyond the kit bounds.
      if (!s.key.startsWith('cm:') && s.key !== 'hanRiver') {
        // A whole sales floor can share one material batch. Keep Three's ordinary
        // culling for small interior meshes, then clip long runs in the large ones.
        staticVisibility.attach(m,!streetView || s.cell !== 'o');
        if (deckVisibility) m.userData.deckBounds = g.boundingBox;
      }
      if (s.parked) for (const span of s.parked) {
        span.index = g.index;
        (parkedParts.get(span.car).faces ??= []).push(span);
        if (span.car.promoted) hideParkedFaces(span, true);
      }
      scene.add(m); out.push(m); track(m, s.cell);
    }
    pruneMeshes();
    streetVisibility?.batchLandings(fixedEscalators,detailObjects,noGrade);
    splitModuleInstances();
    buildInstanced();
    return out;
  }
  const casters = [];
  let treesDone = 0, peopleDone = 0, parkedDone = 0;
  // group instances by cell + tile so each group can be frustum-culled and cell-culled on its own
  function groupBy(n, at, tile = TILE) {
    const groups = new Map();
    for (let i = 0; i < n; i++) {
      const [x, y, z, owner] = at(i); const cell = classify(x, y + 0.9, z, owner), T2 = cell === 'o' ? tile : Math.min(CELL_TILE, tile);
      const k = cell + '|' + Math.floor(x / T2) + ',' + Math.floor(z / T2); if (!groups.has(k)) groups.set(k, { cell, idx: [] }); groups.get(k).idx.push(i);
    }
    return [...groups.values()];
  }
  // meshes a module added itself (K.addMesh / instanced props): drop those outside the area, compact instanced ones
  function pruneMeshes() {
    if (!keep) return;
    const M = new THREE.Matrix4(), V = new THREE.Vector3(), C = new THREE.Color();
    for (const o of detailObjects || scene.children.slice()) {
      if (!o.userData.owner || o.userData.areaChecked || !(o.isMesh || o.isInstancedMesh || o.isGroup || o.isObject3D) || o.isLight || o.isCamera) continue;
      o.userData.areaChecked = true; o.updateMatrixWorld(true);
      const own = o.userData.owner;
      if (o.isInstancedMesh && !o.userData.dynamic) {
        const kept = [];
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); V.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld); if (keep(own, V.x, V.y, V.z, 0)) kept.push(i); }
        if (!kept.length) { scene.remove(o); continue; }
        if (kept.length < o.count) { kept.forEach((src, j) => { o.getMatrixAt(src, M); o.setMatrixAt(j, M); if (o.instanceColor) { o.getColorAt(src, C); o.setColorAt(j, C); } }); o.count = kept.length; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
        continue;
      }
      const box = new THREE.Box3().setFromObject(o); if (box.isEmpty()) continue;
      box.getCenter(V);
      if (!keep(own, V.x, V.y, V.z, 0) && !keep(own, V.x, box.max.y, V.z, 0)) scene.remove(o);
    }
  }
  function splitModuleInstances() {
    const M = new THREE.Matrix4(), C = new THREE.Color();
    for (const im of detailObjects || scene.children.slice()) {
      if (im.parent !== scene || !im.isInstancedMesh || im.userData.dynamic || im.userData.split) continue;
      if (im.count < 64) {
        if (im.userData.stationaryInstances && !im.userData.deckBounds) {
          // Area pruning has compacted the final instance set. Small displays
          // keep their original parent and distance behaviour.
          im.computeBoundingBox();
          im.updateWorldMatrix(true,false);
          im.userData.deckBounds = im.boundingBox.clone().applyMatrix4(im.matrixWorld);
          indoorStock.push(im);
        }
        continue;
      }
      const e = im.instanceMatrix.array;
      for (const g of groupBy(im.count, i => [e[i * 16 + 12], e[i * 16 + 13], e[i * 16 + 14], im.userData.owner])) {
        const nm = new THREE.InstancedMesh(im.geometry, im.material, g.idx.length);
        g.idx.forEach((src, j) => { im.getMatrixAt(src, M); nm.setMatrixAt(j, M); if (im.instanceColor) { im.getColorAt(src, C); nm.setColorAt(j, C); } });
        nm.instanceMatrix.needsUpdate = true; if (nm.instanceColor) nm.instanceColor.needsUpdate = true;
        nm.frustumCulled = im.frustumCulled; nm.renderOrder = im.renderOrder; nm.userData.split = true; scene.add(nm); track(nm, g.cell);
        if (im.userData.stationaryInstances) {
          // Each spatial cell already has an exact bound including all its instances.
          nm.name = im.name;
          nm.userData.deckBounds = nm.boundingBox;
        }
      }
      scene.remove(im);
    }
  }
  function buildInstanced() {
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), C = new THREE.Color();
    if (parkedInstances.length > parkedDone) {
      const start = parkedDone;
      parkedDone = parkedInstances.length;
      const axis = new THREE.Vector3(0, 1, 0);
      const groups = groupBy(parkedInstances.length - start, i => {
        const v = parkedInstances[start + i]; return [v.x, v.y, v.z, v.place];
      });
      for (const group of groups) {
        const kinds = new Map();
        for (const i of group.idx) {
          const v = parkedInstances[start + i];
          // (cars standing in a traffic lane, o.lamps, keep their lamps on after dusk: a batch of their own)
          const key = v.kind + (v.lamps ? '/lit' : '');
          if (!kinds.has(key)) kinds.set(key, []);
          kinds.get(key).push(v);
        }
        for (const [key, list] of kinds) {
          const kind = list[0].kind;
          const meshes = fleetInstances(THREE, kind, list.length, {separateWheels:true});
          const [paint,trim,tires] = meshes;
          tires.name = kind + ' wheels';
          // car bodies: a coarser body beyond CAR_BODY_LOD (updateParkedFleet swaps them per car)
          // and beyond CAR_FAR2_LOD a welded one with its wheels in it
          const farBody = isCarBody(kind) ? [...fleetInstances(THREE, kind, list.length, {separateWheels:true, level:CAR_FAR_LEVEL}).slice(0,2), ...fleetInstances(THREE, kind, list.length, {level:CAR_FAR2_LEVEL})] : null;
          if (farBody) for (const [k, n] of ['distant paint','distant trim','far paint','far trim'].entries()) farBody[k].name = kind + ' ' + n;
          // a parked car's lamps are off, day and night (not those standing in a lane, o.lamps)
          if (!list[0].lamps) for (const m of farBody ? [trim,farBody[1],farBody[3]] : [trim]) m.material = carMaterials(THREE).parked;
          const plate = new THREE.Color();
          const [halfTrack,halfAxle] = vehicleContacts(kind);
          const hubTurn = new THREE.Quaternion().setFromAxisAngle(axis, Math.PI);
          const leftFacing = new THREE.Quaternion();
          S.set(1,1,1);
          list.forEach((v, i) => {
            Q.setFromAxisAngle(axis,v.rotY).premultiply(v.tilt);
            M.compose(V.set(v.x,v.wheels.height,v.z),Q,S);
            paint.setMatrixAt(i,M); trim.setMatrixAt(i,M);
            paint.setColorAt(i,C.setHex(v.color));
            trim.setColorAt(i,plateColor(kind,v.x*7.31+v.z*3.17,plate));
            leftFacing.copy(Q).multiply(hubTurn);
            const sin=Math.sin(v.rotY), cos=Math.cos(v.rotY);
            for (let j=0; j<4; j++) {
              const across=(j%2 ? 1 : -1)*halfTrack, along=(j<2 ? -1 : 1)*halfAxle;
              V.set(v.x+across*cos+along*sin,v.wheels[j],v.z-across*sin+along*cos);
              tires.setMatrixAt(i*4+j,M.compose(V,j%2 ? Q : leftFacing,S));
            }
          });
          for (const mesh of meshes) {
            mesh.userData.parkedFleet = true;
            mesh.userData.split = true;
            mesh.computeBoundingSphere();
            scene.add(mesh);
            track(mesh, group.cell);
            if (mesh === tires) {
              const far = new THREE.InstancedMesh(mesh.userData.lod[1],mesh.material,mesh.count);
              if (farBody) hideWhenEmpty(far);
              far.name = kind + ' distant wheels';
              far.userData.parkedFleet = far.userData.split = true;
              far.instanceMatrix.array.set(mesh.instanceMatrix.array);
              scene.add(far);
              track(far,group.cell);
              far.count = 0;
              const shadows = vehicleShadows(THREE,list.length,kind);
              shadows.instanceMatrix.array.set(paint.instanceMatrix.array);
              shadows.userData.parkedFleet = shadows.userData.split = true;
              scene.add(shadows);
              track(shadows,group.cell);
              const batch = {paint,trim,near:mesh,far,shadows,source:mesh.instanceMatrix.array.slice(),vehicles:list,close:new Uint8Array(list.length).fill(255),
                bodyMatrices:paint.instanceMatrix.array.slice(),bodyColors:paint.instanceColor.array.slice(),plates:trim.instanceColor?.array.slice()};
              if (farBody) {
                for (const m of farBody) {
                  m.instanceMatrix.array.set(paint.instanceMatrix.array);
                  m.userData.parkedFleet = m.userData.split = true;
                  // bounds (track) over every car of the batch before it starts empty: bounds taken at count 0
                  // would cull the mesh for good
                  scene.add(m);
                  track(m, group.cell);
                  m.count = 0;
                }
                for (const k of [0, 2]) farBody[k].instanceColor.array.set(paint.instanceColor.array);
                for (const k of [1, 3]) farBody[k].instanceColor.array.set(trim.instanceColor.array);
                batch.bodies = [[paint, trim], [farBody[0], farBody[1]], [farBody[2], farBody[3]]];
                batch.bodyLevel = new Uint8Array(list.length).fill(0);
              }
              wheelBatches.push(batch);
              for (const v of list) parkedParts.get(v).batch = batch;
              if (list.some(v => v.promoted)) packParked(batch, true);
            }
          }
        }
      }
    }
    if (trees.length > treesDone) {
      const first = treesDone;
      treesDone = trees.length;
      for (const group of groupBy(treesDone - first, i => {
        const t = trees[first + i]; return [t.x, t.y, t.z, t.place];
      })) {
        for (const mesh of treeInstances(THREE, group.idx.map(i => trees[first + i]))) {
          scene.add(mesh);
          track(mesh, group.cell);
          casters.push({ geometry: mesh.userData.lod?.[1] ?? mesh.geometry, material: mesh.material, count: mesh.count, matrices: mesh.instanceMatrix.array.slice(0, mesh.count*16), bounds: mesh.boundingSphere.clone() });
          clipStaticInstances(mesh);
          lodList.push(mesh);
        }
      }
    }
    if (people.length > peopleDone) {
      const start = peopleDone;
      peopleDone = people.length;
      for (let i = start; i < peopleDone; i++) {
        const p = people[i];
        if (p.sit || (!p.browse && facesSomething(p))) continue;
        p.browse = true;
        faceDisplay(p);
      }
      for (const group of groupBy(peopleDone-start, i => {
        const p = people[start+i]; return [p.x,p.y,p.z,p.place];
      }, 96)) {
        for (const mesh of visitorInstances(THREE,people,group.idx.map(i => start+i))) {
          scene.add(mesh);
          track(mesh,group.cell);
          clipStaticInstances(mesh);
          lodList.push(mesh);
        }
      }
    }
  }

  // ---------- lazy detail groups ----------
  // K.detail({floor, y0, y1, poly|rect}, fn): fn builds furnishing detail (stock, furniture, fixtures, signage,
  // people) for one floor area and runs only when the camera comes near — floors stay light until visited.
  // Structure that must exist before you arrive (slabs, walls, stairs, escalators, elevators, zones, spawns,
  // junctions) belongs in the normal build, not in a detail group. An optional
  // sharedWith opts a boundary fixture into the adjoining interior page as well.
  // visibleFrom(x,y,z) tests a solid room partition in the same terrain-relative frame as y0/y1.
  const details = []; const detailErrors = [];
  function detail(o, fn) {
    let poly = o.poly; if (!poly && o.rect) { const [x0, z0, x1, z1] = o.rect; poly = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
    const bb = poly ? polyBBox(poly) : [-1e9, -1e9, 1e9, 1e9];
    const datum = anchorHeight;
    if (datum !== null) {
      const draw = fn;
      fn = kit => withTerrainSurface(datum,() => draw(kit));
    }
    const rectangular=poly?.length===4 && poly.every(([x,z])=>(x===bb[0]||x===bb[2]) && (z===bb[1]||z===bb[3]));
    details.push({ poly, exactDistance:!!poly&&!rectangular, owner: current, meta: perPlace[current], floor: o.floor || '', y0: o.y0 ?? -1e9, y1: o.y1 ?? 1e9, bb, fn, resource:o.resource, sharedWith:o.sharedWith, visualOnly:o.visualOnly, silhouetteDistance:o.silhouetteDistance, built: false, name: o.name || '', visibleFrom: o.visibleFrom });
  }
  // Pure visual batches can share a download. Complete it before entering the
  // synchronous kit build so the original place, terrain and material batches apply.
  const loadingResources = new WeakSet();
  function prepareDetail(resource) {
    if (loadingResources.has(resource)) return;
    loadingResources.add(resource);
    const wake = () => { loadingResources.delete(resource); lastView = null; };
    resource.load().then(wake, () => setTimeout(wake, 5000));
  }
  function buildDetail(d) {
    if (d.built) return []; d.built = true;
    const prev = current; current = d.owner;
    detailObjects = new Set();
    try { d.fn(K); } catch (e) { detailErrors.push(`${d.owner} ${d.floor}: ${e.message}`); console.error('detail', d.owner, d.floor, e); }
    d.fn = null;
    current = prev;
    try {
      const meshes = flush();
      d.renderables = [];
      for (const root of detailObjects) {
        if (!root.parent) continue; // discarded by area pruning or replaced by a tiled instance batch
        root.traverse(o => {
          if ((o.isMesh || o.isSprite || o.isLine || o.isLight || o.isPoints) && o.layers.isEnabled(0)) d.renderables.push(o);
        });
      }
      return meshes;
    } finally {
      detailObjects = null;
    }
  }
  // Built detail is hidden DETAIL_AWAY metres beyond the build range and shown again DETAIL_BACK metres beyond it.
  const DETAIL_AWAY = 30, DETAIL_BACK = 14;
  let detailReach = 45;
  function updateDetailLayers(x, y, z) {
    for (const d of details) {
      if (!d.renderables?.length) continue;
      // Floors on either side of a hotel atrium remain visible through its void. A solid
      // intervening slab can occlude furniture several storeys below or above the eye.
      const dx = Math.max(0, d.bb[0] - x, x - d.bb[2]), dz = Math.max(0, d.bb[1] - z, z - d.bb[3]);
      let hidden = !!d.visibleFrom && !d.visibleFrom(x,y,z);
      if (!hidden && dx === 0 && dz === 0) {
        if (y > d.y1 + 10) hidden = phys.ceilingAbove(x, z, d.y1 + .1, y) < Infinity;
        else if (y < d.y0 - 10) hidden = phys.ceilingAbove(x, z, y, d.y0 - .1) < Infinity;
      }
      // Detail the walk has left behind stays built, so a return shows it at once, but it is not drawn: beyond the
      // range it is built at (with a margin, so a step back and forth does not flicker), or on another storey with
      // one slab across every sightline to it (phys.slabHidesBox, which errs toward "seen"). Without this every
      // room of a visited floor kept its draw calls for the rest of the visit.
      if (!hidden) {
        const range = Math.max(detailReach, d.silhouetteDistance || 0) + (d.away ? DETAIL_BACK : DETAIL_AWAY);
        d.away = dx*dx + dz*dz > range*range;
        hidden = d.away || (!!d.poly && (y < d.y0 - .25 || y > d.y1 + .25) && !!phys.slabHidesBox?.(x, y, z, d.bb[0], d.bb[1], d.bb[2], d.bb[3], d.y0, d.y1));
        d.left = hidden;
      } else d.left = false;
      if (!!d.hidden === hidden) continue;
      d.hidden = hidden;
      for (const o of d.renderables) {
        if (hidden) o.layers.disable(0);
        else o.layers.enable(0);
      }
    }
  }
  const viewFrustum = new THREE.Frustum(), viewMatrix = new THREE.Matrix4(), viewBox = new THREE.Box3();
  let waiting = [], lastView = null;
  function visibleDetail(d, x, y, z, camera, distance, vertical) {
    const [x0,z0,x1,z1] = d.bb;
    const shift = camera.position.y - y;
    // A little space around the view preloads a storefront as it turns into
    // frame. Always prepare furniture directly beside the player for collision.
    if (d.visualOnly) {
      // Purely decorative meshes can wait for their exact native bounds to enter view.
      viewBox.min.set(x0,d.y0+shift,z0);viewBox.max.set(x1,d.y1+shift,z1);
      if (!viewFrustum.intersectsBox(viewBox)) return false;
    } else if (distance > 8*8 || vertical > 0) {
      viewBox.min.set(x0-3, d.y0+shift-2, z0-3);
      viewBox.max.set(x1+3, d.y1+shift+2, z1+3);
      if (!viewFrustum.intersectsBox(viewBox)) return false;
    }
    if (vertical <= .25 || !d.poly) return true;
    const targetY = y < d.y0 ? d.y0+.3 : Math.max(d.y0+.2,d.y1-1);
    const cx = (x0+x1)/2, cz = (z0+z1)/2;
    if (!phys.ceilingBlocksView(x,y,z,cx,targetY,cz)) return true;
    for (const [px,pz] of d.poly) {
      if (!phys.ceilingBlocksView(x,y,z,px*.92+cx*.08,targetY,pz*.92+cz*.08)) return true;
    }
    return false;
  }
  // Unrestricted callers (fixtures, stills and all-detail checks) use the
  // geometry range alone. Interactive callers also supply their actual camera.
  function ensureDetail(x, y, z, reach = 45, budgetMs = Infinity, camera = null) {
    const t0 = performance.now();
    detailReach = reach;
    const viewChanged = !camera || !lastView || lastView.count !== details.length ||
      lastView.reach !== reach || Math.hypot(x-lastView.x,z-lastView.z) > 1.25 ||
      Math.abs(y-lastView.y) > .35 || camera.quaternion.angleTo(lastView.direction) > .065 ||
      camera.aspect !== lastView.aspect || camera.fov !== lastView.fov;
    if (viewChanged) {
      if (camera) {
        camera.updateWorldMatrix(true,false);
        viewFrustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        lastView = {x,y,z,reach,count:details.length,direction:camera.quaternion.clone(),aspect:camera.aspect,fov:camera.fov};
      } else lastView = null;
      waiting = [];
      for (const d of details) {
        if (d.built || (keepDetail && !keepDetail(d))) continue;
        const dx = Math.max(0, d.bb[0]-x, x-d.bb[2]), dz = Math.max(0, d.bb[1]-z, z-d.bb[3]);
        const vertical = Math.max(0, d.y0-y, y-d.y1);
        let distance = dx*dx+dz*dz;
        // A street silhouette can remain recognizable beyond the ordinary furnishing range.
        const radius=camera && d.visualOnly && d.silhouetteDistance ? Math.max(reach,d.silhouetteDistance) : reach;
        if (distance > radius*radius || vertical > 8) continue;
        if (camera && d.exactDistance) {
          distance=distanceToPolygonSq(x,z,d.poly);
          if(distance>radius*radius)continue;
        }
        if (camera && ((d.visibleFrom && !d.visibleFrom(x,y,z)) || !visibleDetail(d,x,y,z,camera,distance,vertical))) continue;
        waiting.push({d,vertical,distance});
      }
      // Pop from the end while preserving registration order for equal priorities.
      waiting.reverse().sort((a,b) => b.vertical-a.vertical || b.distance-a.distance);
    }
    let n = 0;
    while (waiting.length) {
      const {d} = waiting.pop();
      if (d.built) continue;
      if (d.resource && !d.resource.ready) { prepareDetail(d.resource); continue; }
      buildDetail(d); n++;
      if (performance.now() - t0 >= budgetMs) break;
    }
    if (n) cull(x,y,z,true);
    return n;
  }
  function buildAllDetail() {
    const pending = new Set();
    for (const d of details) {
      if (d.built || (keepDetail && !keepDetail(d))) continue;
      if (d.resource && !d.resource.ready) pending.add(d.resource);
      else buildDetail(d);
    }
    if (pending.size) return Promise.all([...pending].map(resource => resource.load())).then(buildAllDetail);
  }

  const K = {
    THREE, scene, phys, osm, LEVELS, T, withTerrainAnchor, withTerrainSurface, withParkedVehicle, withSharedShell,
    box, prism, slab, wall, polyWalls, ramp, stairs: (ax, az, bx, bz, o = {}) => ramp(ax, az, bx, bz, { ...o, steps: true }), escalator, escalatorTreads, cyl, stockCylinders, stockEllipsoids, dome, sign, floorText,
    tree, person, crowd, vehicle, parkedModel, zone, spawn, interact, portal, elevator, groundHole, onFrame, addMesh, texture, material, mapMark, detail,
    osmBuilding, osmFind, claim, rand, quad: (mat, p, n, uvs) => quad(spec(mat), p, n, uvs || [[0, 0], [1, 0], [1, 1], [0, 1]]), hpoly: (mat, poly, y, up = true, holes, rotUV = 0) => hpoly(spec(mat), poly, y, up, holes, rotUV),
    triangle: (mat, points, normal, uv) => tri(spec(mat), points, normal, uv),
    pointInPoly, polyBBox, polyArea, orient,
    occludingSlab(options) {
      // A neighbouring building can keep only a few triangles near a doorway.
      // Its complete floor outline would mask geometry outside that preview.
      if (options.wholePlaceOnly && keep && !interiorOwners?.has(current)) return;
      deckVisibility?.register(options);
    },
    occludingWall(options) {
      if (options.wholePlaceOnly && keep && !interiorOwners?.has(current)) return;
      deckVisibility?.registerWall(options);
    },
    coveredLightWell,
    // Area loading: false only when this page draws nothing of the current module in the box x0..x1, z0..z1 between
    // heights y0 and y1 (js/areas.js mayKeep) AND the visitor cannot walk there on this page (canSkip). A module may
    // then skip building that part, collision, zones and spawns included. It is true for every part of the page's
    // own buildings and of the buildings drawn on a street page.
    areaMayKeep: (x0, z0, x1, z1, y0 = -Infinity, y1 = Infinity) => !keep || !mayKeep || !canSkip?.(current) || mayKeep(current, x0, z0, x1, z1, y0, y1, sharedShell),
    // internals for engine
    _: { fixtures, casters, bounce, ground, coveredWells, cull, cullList, deckVisibility, finalize, finalizeStreet, details, detailErrors, ensureDetail, buildAllDetail, frameFns, interactables, spawns, zonesList, elevators, claims, mapMarks, groundHoles, stats, atlas, trees, people, parked, setCurrent: (id, meta) => { current = id; if (meta) perPlace[id] = meta; } },
  };
  return K;
}
