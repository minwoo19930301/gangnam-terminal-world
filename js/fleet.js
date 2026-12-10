// Both parked vehicles and moving traffic share the Blender library in metres.
import { emission, palette, vehicles } from '../assets/models/fleet/meshes.js';

export function vehicleSize(kind) {
  return (vehicles[kind] || vehicles.car).size;
}

export function vehicleContacts(kind) {
  return (vehicles[kind] || vehicles.car).contacts;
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
export function setFleetDaylight(THREE, altitude) {
  // At .1 an unlit parked car stood out twice as bright as the walls around it.
  daylight = Math.max(.02, Math.min(1, (altitude+6)/12));
  const library = caches.get(THREE);
  if (library) applySheen(library);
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

export function fleetInstances(THREE, kind, count, {separateWheels=false} = {}) {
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
