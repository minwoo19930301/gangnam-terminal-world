// Both parked vehicles and moving traffic share one library in metres. The everyday cars (saloon `car`,
// `suv`, `hatch` and the two Seoul taxis `taxi`, `taxiPrivate`) are the procedural lofted bodies of js/cars/
// (adapted from GTA-Times-Square, MIT); vans, trucks and buses stay the Blender meshes of assets/models/fleet.
// Every kind is drawn as the same three instanced meshes: [paint, trim, wheels].
// No three.js import here: THREE comes in as an argument (js/drive/specs.js reads the sizes headless).
import { emission, palette, vehicles } from '../assets/models/fleet/meshes.js';
import { CAR_SPECS, carSize, carContacts, seoulPaint, seoulBody } from './cars/specs.js';
import { carGeometries, concat } from './cars/bake.js';
import { makeCarMaterials, ATLAS, WHITE_UV, plateCell } from './cars/materials.js';
import { busDetails } from './cars/bus-details.js';

export { seoulPaint, seoulBody };
// kinds drawn with the procedural car bodies
export const isCarBody = kind => !!CAR_SPECS[kind];

export function vehicleSize(kind) {
  return CAR_SPECS[kind] ? carSize(kind) : (vehicles[kind] || vehicles.car).size;
}

export function vehicleContacts(kind) {
  return CAR_SPECS[kind] ? carContacts(kind) : (vehicles[kind] || vehicles.car).contacts;
}

const commercial = kind => CAR_SPECS[kind]?.taxiPlate || kind === 'bus' || kind === 'cityBus' || kind === 'minibus';

// Prefix and four-digit suffix in the trim instance's red and green channels.
// Moving traffic gets consecutive seeds. Permute them without replacement.
export function plateColor(kind, seed, color = {r:0, g:0, b:0}) {
  const n = commercial(kind) ? ATLAS.taxiPlates : ATLAS.privatePlates;
  const h = Number.isInteger(seed) ? Math.abs(1499*seed+353) : Math.abs(Math.floor(Math.sin(seed*12.9898+78.233)*43758.5453));
  color.r = (h%n)/255; color.g = (Math.floor(h/n)%n)/255; color.b = 0;
  return color;
}

const caches = new WeakMap();
const envCaches = new WeakMap();

// A shared reflection cube for the fleet. A band of buildings with window
// mullions below the bright sky gives the lacquer and glass a moving edge as
// the car turns. The faces are plain pixel data, made once without a canvas.
function vehicleEnv(THREE) {
  let env = envCaches.get(THREE);
  if (env) return env;
  const S = 128;
  // Project the same skyline and wispy cloud cover continuously across all
  // six faces. A steeply raked rear screen mostly reflects the zenith.
  const faces = [], vectors = [
    (u,v)=>[1,-v,-u], (u,v)=>[-1,-v,u], (u,v)=>[u,1,v],
    (u,v)=>[u,-1,-v], (u,v)=>[u,-v,1], (u,v)=>[-u,-v,-1],
  ];
  const sat = a => Math.min(1,Math.max(0,a));
  for (const dir of vectors) {
    const data = new Uint8Array(S*S*4);
    for (let row=0;row<S;row++) for (let col=0;col<S;col++) {
      const [x,y,z] = dir((col+.5)*2/S-1,(row+.5)*2/S-1);
      const len = Math.hypot(x,y,z), slope = y / Math.max(.01,Math.hypot(x,z));
      const u = (Math.atan2(x,z)/Math.PI+1)*16, block = Math.floor(u), side = u-block;
      const roof = .22+((block*17)%13)*.12;
      let r,g,b;
      if (slope < -.09) {
        const v = 44+20*sat(1+slope);
        r=v; g=v+3; b=v+6;
      } else if (slope < roof && side<.95 && block%5!==0) {
        const pane = (side*5)%1>.16 && ((roof-slope)*11)%1>.24 && slope>.025;
        const v = pane ? 23+(block*17)%50 : 87+(block*23)%75;
        r=v; g=v+(pane?16:5); b=v+(pane?27:8);
      } else {
        const a=x/len, h=y/len, t=z/len;
        const cloud = Math.sin(13*t+4*a+Math.sin(10*a))+.4*Math.sin(37*t+13*a)+.14*Math.sin(74*t-21*a);
        const sky = sat(h*1.7)*(1-.82*sat((cloud-.07)*1.5));
        r=239-158*sky; g=246-101*sky; b=252-42*sky;
      }
      data.set([r,g,b,255],(row*S+col)*4);
    }
    faces.push(new THREE.DataTexture(data,S,S));
  }
  env = new THREE.CubeTexture(faces);
  env.colorSpace = THREE.SRGBColorSpace;
  env.needsUpdate = true;
  envCaches.set(THREE, env);
  return env;
}

// Soft contact patch under the chassis. One draw for all nearby moving
// vehicles. Parked batches and the player's car can bake in their own size.
const shadows = new WeakMap();
export function vehicleShadows(THREE, count, kind) {
  let shared = shadows.get(THREE);
  if (!shared) {
    const N = 64, pixels = new Uint8Array(N*N*4);
    for (let i=0;i<N*N;i++) {
      const x = (i%N+.5)*2/N-1, z = (Math.floor(i/N)+.5)*2/N-1;
      const d = Math.hypot(Math.max(0,Math.abs(x)-.47)/.53, Math.max(0,Math.abs(z)-.62)/.38);
      pixels[4*i+3] = Math.round(142*Math.max(0,1-d*d)**2);
    }
    const map = new THREE.DataTexture(pixels,N,N);
    map.magFilter = map.minFilter = THREE.LinearFilter;
    map.needsUpdate = true;
    const material = new THREE.MeshBasicMaterial({map, transparent:true, depthWrite:false,
      polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1});
    material.defines = {BANPO_RIGID:1};
    shared = {material, shapes:new Map()};
    shadows.set(THREE,shared);
  }
  if (!shared.shapes.has(kind)) {
    const [width,,length] = kind ? vehicleSize(kind) : [1,1,1];
    const shape = new THREE.PlaneGeometry(width*1.45,length*1.18).rotateX(-Math.PI/2).translate(0,.018,0);
    shared.shapes.set(kind,shape);
  }
  const mesh = new THREE.InstancedMesh(shared.shapes.get(kind),shared.material,count);
  mesh.name = (kind || 'traffic') + ' contact shadows';
  mesh.renderOrder = -1;
  return hideWhenEmpty(mesh);
}

// The cube shows a daytime sky. After dark the same paint mirrors only a
// faint glow, so the share of reflection follows the sun.
let daylight = 1;
// altitude: solar elevation in degrees.
let solarAltitude = 30;
export function setFleetDaylight(THREE, altitude) {
  // At .1 an unlit parked car stood out twice as bright as the walls around it.
  daylight = Math.max(.02, Math.min(1, (altitude+6)/12));
  solarAltitude = altitude;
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

function buildGeometries(THREE, kind, vehicle, colors, separateWheels) {
  const { mm, faces, wheels } = vehicle;
  const yellow = commercial(kind);
  const parts = Array.from({length: separateWheels ? 3 : 2}, () => ({ positions:[], colors:[] }));
  const glow = [], mat = [], uv = [], bodyUv = [];
  // Material numbers follow the Blender PALETTE in build_fleet.py.
  const black = [0,0,0], head = [2.5,2.3,2], tail = [2.4,.04,.03];
  // The editable tyre has one outside hub face. Use the right rear wheel as
  // the prototype; a half turn about Y exposes the hub on a left-hand wheel.
  const prototype = separateWheels && wheels.find(([, , x, , z]) => x > 0 && z < 0);
  for (let i = 0; i < faces.length; i += 4) {
    const material = faces[i+3];
    // busDetails replaces the continuous waist moulding with a strip that
    // stops at each passenger door.
    if (yellow && material===7) continue;
    const wheel = separateWheels && wheels.find(([first, end]) => i >= 4*first && i < 4*end);
    if (wheel && wheel !== prototype) continue;
    const part = parts[wheel ? 2 : material === 0 ? 0 : 1];
    for (let k = i; k < i+3; k++) {
      const vertex = faces[k]*3;
      for (let axis = 0; axis < 3; axis++) {
        // Wheel origins are the actual tread contact extracted from Blender.
        part.positions.push((mm[vertex+axis] - (wheel ? wheel[2+axis] : 0)) / 1000);
      }
      if (wheel || material !== 0) {
        const color = colors[material];
        part.colors.push(color.r,color.g,color.b);
        if (!wheel) {
          const glass = material===3 || material===6;
          const lamp = material===5 ? 1 : material===8 ? 2 : emission[material] ? 4 : 0;
          mat.push(glass ? .055 : lamp ? .13 : material===2 ? .24 : .68, material===2 ? 1 : 0, lamp, glass ? -1 : 0);
          glow.push(...(lamp===1 ? head : lamp===2 ? tail : emission[material] || black));
          uv.push(...WHITE_UV);
        }
      } else {
        const x=mm[vertex], y=mm[vertex+1], z=mm[vertex+2];
        const tint = .72+.28*Math.min(1,y/850);
        part.colors.push(tint,tint,tint);
        bodyUv.push((z+.6*x)/500,(y-.8*x)/500);
      }
    }
  }
  // Both halves of each registration go into the existing trim batch. The
  // front grille and rear lights extend 30 mm past the authored body ends.
  const [u0,v0,u1,v1] = plateCell(0,yellow ? ATLAS.taxiRow : 0);
  const width = yellow ? .335 : .52, height = yellow ? .17 : .11;
  function quad(end,slot,l,b,r,t) {
    for (const [u,v] of [[l,b],[r,b],[r,t],[r,t],[l,t],[l,b]]) {
      parts[1].positions.push(end*width*(u-.5), .62+height*(v-.5), end*(vehicle.size[2]/2+.032));
      parts[1].colors.push(1,1,1);
      uv.push(u0+(u1-u0)*u,v0+(v1-v0)*v);
      mat.push(.42,.05,0,slot);
      glow.push(0,0,0);
    }
  }
  for (const end of [-1,1]) {
    if (yellow) {
      quad(end,1,0,.56,1,1); quad(end,3,0,0,1,.56);
    } else {
      quad(end,1,0,0,134/256,1); quad(end,3,134/256,0,1,1);
    }
  }
  if (yellow) busDetails(THREE,kind,vehicle,parts,mat,glow,uv);
  return parts.map(({positions,colors}, index) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
    if (colors.length) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
    if (index === 0) geometry.setAttribute('uv', new THREE.Float32BufferAttribute(bodyUv,2));
    if (index === 1) {
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
      geometry.setAttribute('aMat', new THREE.Float32BufferAttribute(mat,4));
      geometry.setAttribute('lampRadiance', new THREE.Float32BufferAttribute(glow,3));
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

// level: for the car bodies only, js/cars/ level of detail (CAR_NEAR_LEVEL by default)
export function fleetInstances(THREE, kind, count, {separateWheels=false, level=CAR_NEAR_LEVEL} = {}) {
  if (CAR_SPECS[kind]) return carInstances(THREE, kind, count, separateWheels, level);
  let library = caches.get(THREE);
  if (!library) {
    const {paint,trim} = carMaterials(THREE);
    const tires = new THREE.MeshPhongMaterial({vertexColors:true, specular:0x282828, shininess:28});
    tires.defines = {BANPO_RIGID:1};
    library = { materials:[paint,trim,tires], colors:palette.map(hex => new THREE.Color(hex)), geometries:new Map() };
    caches.set(THREE, library);
  }
  const key = kind + (separateWheels ? '/wheels' : '/complete');
  if (!library.geometries.has(key)) {
    library.geometries.set(key, buildGeometries(THREE, kind, vehicles[kind] || vehicles.car, library.colors, separateWheels));
  }
  return library.geometries.get(key).map((geometry,i) => {
    const mesh = new THREE.InstancedMesh(geometry,library.materials[i], i === 2 ? count*4 : count);
    if (i===1) {
      const plate = new THREE.Color();
      for (let j=0;j<count;j++) mesh.setColorAt(j,plateColor(kind,j+1,plate));
    }
    mesh.name = kind + [' paint',' trim',' wheels'][i];
    if (i === 2) {
      geometry.userData.distantWheel ??= distantWheel(THREE, geometry);
      mesh.userData.lod = [geometry, geometry.userData.distantWheel];
      mesh.userData.lodDistance = 65;
    }
    return mesh;
  });
}
