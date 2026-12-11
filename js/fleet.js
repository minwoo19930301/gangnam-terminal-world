// Both parked vehicles and moving traffic share one library in metres. The everyday cars (saloon `car`,
// `suv`, `hatch` and the two Seoul taxis `taxi`, `taxiPrivate`) are the procedural lofted bodies of js/cars/
// (adapted from GTA-Times-Square, MIT); vans, trucks and buses stay the Blender meshes of assets/models/fleet.
// Every kind is drawn as the same three instanced meshes: [paint, trim, wheels].
// No three.js import here: THREE comes in as an argument (js/drive/specs.js reads the sizes headless).
import { emission, palette, vehicles } from '../assets/models/fleet/meshes.js';
import { CAR_SPECS, carSize, carContacts, seoulPaint, seoulBody } from './cars/specs.js';
import { carGeometries, concat } from './cars/bake.js';
import { makeCarMaterials, ATLAS } from './cars/materials.js';

export { seoulPaint, seoulBody };
// kinds drawn with the procedural car bodies
export const isCarBody = kind => !!CAR_SPECS[kind];

export function vehicleSize(kind) {
  return CAR_SPECS[kind] ? carSize(kind) : (vehicles[kind] || vehicles.car).size;
}

export function vehicleContacts(kind) {
  return CAR_SPECS[kind] ? carContacts(kind) : (vehicles[kind] || vehicles.car).contacts;
}

// The plate a car carries: an index into the car atlas (js/cars/materials.js), passed to the trim mesh as the red
// channel of its instance colour (the trim shader moves the plate's uv to that cell). seed: any number for the car.
export function plateColor(kind, seed, color = {r:0, g:0, b:0}) {
  const n = CAR_SPECS[kind]?.taxiPlate ? ATLAS.taxiPlates : ATLAS.privatePlates;
  const h = Math.abs(Math.floor(Math.sin(seed * 12.9898 + 78.233) * 43758.5453)) % n;
  color.r = h / 255; color.g = 0; color.b = 0;
  return color;
}

const caches = new WeakMap();
const envCaches = new WeakMap();

// A small sky and ground cube gives car paint and glass an outdoor reflection:
// bright sky overhead, a light horizon band, darker asphalt below. The faces
// are plain pixel data, so the Node tests build it without a canvas.
function vehicleEnv(THREE) {
  let env = envCaches.get(THREE);
  if (env) return env;
  const S = 32;
  const side = [[0,[156,198,239]],[.44,[220,233,243]],[.5,[238,243,246]],[.56,[143,148,152]],[1,[83,87,91]]];
  const overhead = [[0,[255,255,255]],[.45,[207,230,251]],[1,[166,203,239]]];
  function ramp(stops, t) {
    for (let i = 1; i < stops.length; i++) {
      const [t0,c0] = stops[i-1], [t1,c1] = stops[i];
      if (t <= t1) return c0.map((v,k) => v + (c1[k]-v) * Math.max(0,(t-t0)/(t1-t0)));
    }
    return stops[stops.length-1][1];
  }
  const faces = [];
  for (let f = 0; f < 6; f++) {
    const data = new Uint8Array(S*S*4);
    // Row 0 is the top of a side face. Face 2 looks straight up, face 3 down.
    for (let row = 0; row < S; row++) for (let col = 0; col < S; col++) {
      const c = f === 3 ? [68,72,76]
        : f === 2 ? ramp(overhead, Math.min(1, Math.hypot((col+.5)/S-.5,(row+.5)/S-.4)/.78))
        : ramp(side,(row+.5)/S);
      data.set([c[0],c[1],c[2],255],(row*S+col)*4);
    }
    faces.push(new THREE.DataTexture(data,S,S));
  }
  env = new THREE.CubeTexture(faces);
  env.colorSpace = THREE.SRGBColorSpace;
  env.needsUpdate = true;
  envCaches.set(THREE, env);
  return env;
}

// The cube shows a daytime sky. After dark the same paint mirrors only a
// faint glow, so the share of reflection follows the sun.
const SHEEN = {paint:.3, trim:.38};
let daylight = 1;
function applySheen(library) {
  const [paint,trim] = library.materials;
  paint.reflectivity = SHEEN.paint*daylight;
  trim.reflectivity = SHEEN.trim*daylight;
  if (library.backlitTrim) library.backlitTrim.reflectivity = trim.reflectivity;
}
// altitude: solar elevation in degrees.
let solarAltitude = 30;
export function setFleetDaylight(THREE, altitude) {
  // At .1 an unlit parked car stood out twice as bright as the walls around it.
  daylight = Math.max(.02, Math.min(1, (altitude+6)/12));
  solarAltitude = altitude;
  const library = caches.get(THREE);
  if (library) applySheen(library);
  carMaterialCache.get(THREE)?.setDaylight(daylight, altitude);
}

// The car bodies' two materials (js/cars/materials.js), one set per THREE.
const carMaterialCache = new WeakMap();
export function carMaterials(THREE) {
  let m = carMaterialCache.get(THREE);
  if (!m) {
    m = makeCarMaterials(THREE, vehicleEnv(THREE));
    m.setDaylight(daylight, solarAltitude);
    carMaterialCache.set(THREE, m);
  }
  return m;
}

// Bodies: level 1 near, level 0 far (the body's own level of detail, js/cars/body.js), level -1 farther still
// (welded, wheels inside, js/cars/bake.js bakeDistant); 2 is the player's car.
export const CAR_NEAR_LEVEL = 1, CAR_FAR_LEVEL = 0, CAR_FAR2_LEVEL = -1;
// metres beyond which a car body is drawn at CAR_FAR_LEVEL, and at CAR_FAR2_LEVEL (no wheel instances then)
export const CAR_BODY_LOD = 30, CAR_FAR2_LOD = 110;

// An instanced mesh with no instances is still set up for drawing by three.js (program, uniforms) before the
// draw is skipped; with a batch per cell, kind and level of detail most car meshes are empty at any moment, and
// that set-up alone cost about 1.5 ms a frame. Such a mesh reads as hidden while its count is 0; whatever sets
// `visible` (the cell culling of js/kit.js) keeps its own say through the setter.
export function hideWhenEmpty(mesh) {
  let shown = mesh.visible;
  Object.defineProperty(mesh, 'visible', { get() { return shown && this.count > 0; }, set(v) { shown = v; }, configurable: true });
  return mesh;
}

function carInstances(THREE, kind, count, separateWheels, level) {
  const g = carGeometries(THREE, kind, level), M = carMaterials(THREE);
  const out = [];
  const paint = new THREE.InstancedMesh(g.paint, M.paint, count);
  paint.name = kind + ' paint'; out.push(paint);
  if (level === CAR_FAR2_LEVEL) {
    // (its wheels are in its trim)
    const trim = new THREE.InstancedMesh(g.trim, M.trim, count);
    trim.name = kind + ' trim'; out.push(trim);
  } else if (separateWheels) {
    const trim = new THREE.InstancedMesh(g.trim, M.trim, count);
    trim.name = kind + ' trim';
    const wheels = new THREE.InstancedMesh(g.wheel, M.trim, count*4);
    wheels.name = kind + ' wheels';
    wheels.userData.lod = [g.wheel, g.farWheel];
    wheels.userData.lodDistance = CAR_BODY_LOD;   // (the distant wheel goes with the distant body)
    out.push(trim, wheels);
  } else {
    // one mesh with the four wheels in it (the wheel origin is its tread contact)
    const key = 'complete/' + level;
    g[key] ??= mergeWheels(THREE, g, carContacts(kind));
    const trim = new THREE.InstancedMesh(g[key], M.trim, count);
    trim.name = kind + ' trim'; out.push(trim);
  }
  // the trim's instance colour is the plate number; start every car on its own plate
  const C = new THREE.Color(), white = new THREE.Color(1, 1, 1);
  for (let i = 0; i < count; i++) { paint.setColorAt(i, white); out[1].setColorAt(i, plateColor(kind, i + 1, C)); }
  for (const mesh of out) { mesh.userData.carBody = kind; hideWhenEmpty(mesh); }
  return out;
}
function mergeWheels(THREE, g, [halfTrack, halfBase]) {
  const parts = [g.trim];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const w = g.wheel.clone();
    if (x < 0) w.rotateY(Math.PI);
    parts.push(w.translate(x * halfTrack, 0, z * halfBase));
  }
  return concat(THREE, parts);
}

function buildGeometries(THREE, vehicle, colors, separateWheels) {
  const { mm, faces, wheels } = vehicle;
  const parts = Array.from({length: separateWheels ? 3 : 2}, () => ({ positions:[], colors:[] }));
  const glow = [];
  // The editable tyre has one outside hub face. Use the right rear wheel as
  // the prototype; a half turn about Y exposes the hub on a left-hand wheel.
  const prototype = separateWheels && wheels.find(([, , x, , z]) => x > 0 && z < 0);
  for (let i = 0; i < faces.length; i += 4) {
    const material = faces[i+3];
    const wheel = separateWheels && wheels.find(([first, end]) => i >= 4*first && i < 4*end);
    if (wheel && wheel !== prototype) continue;
    const part = parts[wheel ? 2 : material === 0 ? 0 : 1];
    const radiance = emission[material];
    if (radiance && part === parts[1]) {
      glow.push([part.positions.length, radiance]);
    }
    for (let k = i; k < i+3; k++) {
      const vertex = faces[k]*3;
      for (let axis = 0; axis < 3; axis++) {
        // Wheel origins are the actual tread contact extracted from Blender.
        part.positions.push((mm[vertex+axis] - (wheel ? wheel[2+axis] : 0)) / 1000);
      }
      if (wheel || material !== 0) {
        const color = colors[material];
        part.colors.push(color.r,color.g,color.b);
      }
    }
  }
  return parts.map(({positions,colors}, index) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
    if (colors.length) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
    if (index === 1 && glow.length) {
      const values = new Float32Array(positions.length);
      for (const [offset, rgb] of glow) {
        for (let vertex=0; vertex<3; vertex++) values.set(rgb, offset+3*vertex);
      }
      geometry.setAttribute('lampRadiance', new THREE.BufferAttribute(values,3));
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  });
}

// Beyond walking distance the tyre sidewall bevels are smaller than a pixel.
// Keep the Blender tread/contact bounds and hub colour in a single octagonal wheel.
function distantWheel(THREE, wheel) {
  wheel.computeBoundingBox();
  const {min, max} = wheel.boundingBox, radius = (max.y-min.y)/2;
  const original = wheel.attributes.color;
  const rubber = new THREE.Color().fromBufferAttribute(original,0);
  const silver = new THREE.Color().fromBufferAttribute(original,original.count-1);
  const positions = [], colors = [];
  function ring(x, r, step) {
    const angle = step*Math.PI/4;
    return [x, min.y+radius+r*Math.sin(angle), r*Math.cos(angle)];
  }
  function triangle(a,b,c,color) {
    positions.push(...a,...b,...c);
    for (let i=0;i<3;i++) colors.push(color.r,color.g,color.b);
  }
  for (let i=0;i<8;i++) {
    const a=ring(min.x,radius,i), b=ring(min.x,radius,i+1);
    const c=ring(max.x,radius,i), d=ring(max.x,radius,i+1);
    const e=ring(max.x,radius*.57,i), f=ring(max.x,radius*.57,i+1);
    triangle(a,c,b,rubber); triangle(c,d,b,rubber);
    triangle(c,e,d,rubber); triangle(e,f,d,rubber);
    triangle(e,ring(max.x,0,0),f,silver);
    triangle(a,b,ring(min.x,0,0),rubber);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

function backlitTrim(trim) {
  const material = trim.clone();
  material.defines = { ...trim.defines }; // clone() drops defines: without BANPO_RIGID the lit trim is lifted by the terrain twice
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute vec3 lampRadiance; varying vec3 vFleetLamp;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFleetLamp=lampRadiance;');
    shader.fragmentShader = 'varying vec3 vFleetLamp;\n' +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vFleetLamp;');
  };
  return material;
}

// level: for the car bodies only, js/cars/ level of detail (CAR_NEAR_LEVEL by default)
export function fleetInstances(THREE, kind, count, {separateWheels=false, level=CAR_NEAR_LEVEL} = {}) {
  if (CAR_SPECS[kind]) return carInstances(THREE, kind, count, separateWheels, level);
  let library = caches.get(THREE);
  if (!library) {
    const env = vehicleEnv(THREE);
    // Glossy automotive paint: a tight specular highlight from the sun plus a
    // faint sky reflection, so bodies read as lacquer instead of flat card.
    const paint = new THREE.MeshPhongMaterial({specular:0x4d4d4d, shininess:64, reflectivity:0.3, combine:THREE.MixOperation});
    // The trim carries glass, chrome and bumpers by vertex colour; the same sheen
    // turns the dark windows into glass and catches the chrome.
    const trim = new THREE.MeshPhongMaterial({vertexColors:true, specular:0x3c3c3c, shininess:50, reflectivity:0.38, combine:THREE.MixOperation});
    for (const m of [paint,trim]) { m.defines = {BANPO_RIGID:1}; m.envMap = env; }
    library = { materials:[paint,trim,trim], colors:palette.map(hex => new THREE.Color(hex)), geometries:new Map() };
    applySheen(library);
    caches.set(THREE, library);
  }
  const key = kind + (separateWheels ? '/wheels' : '/complete');
  if (!library.geometries.has(key)) {
    library.geometries.set(key, buildGeometries(THREE, vehicles[kind] || vehicles.car, library.colors, separateWheels));
  }
  return library.geometries.get(key).map((geometry,i) => {
    let material = library.materials[i];
    if (geometry.hasAttribute('lampRadiance')) {
      library.backlitTrim ??= backlitTrim(material);
      material = library.backlitTrim;
    }
    const mesh = new THREE.InstancedMesh(geometry, material, i === 2 ? count*4 : count);
    mesh.name = kind + [' paint',' trim',' wheels'][i];
    if (i === 2) {
      geometry.userData.distantWheel ??= distantWheel(THREE, geometry);
      mesh.userData.lod = [geometry, geometry.userData.distantWheel];
      mesh.userData.lodDistance = 65;
    }
    return mesh;
  });
}
