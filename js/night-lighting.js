// Electric illumination is fixed to the scene. A view through a doorway can
// contain a lit shop and a dark street at the same time.
import { OUTDOOR } from './areas.js';
import { pointInPoly } from './physics.js';
import { relief } from './banpo_relief.js';

// An atrium, a stairwell or an escalator well rises through many storeys
// before it meets a roof. The tallest tower here stands about 130 m.
const VOID_REACH = 150;

// Share of a zone that lies under a roof of its own storey.
function coveredShare(zone, physics) {
  const [west, north, east, south] = zone.bb;
  let inside = 0, covered = 0;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
    const x = west + (i+.5)*(east-west)/6, z = north + (j+.5)*(south-north)/6;
    if (!pointInPoly(x,z,zone.poly)) continue;
    inside++;
    const offset = zone.heightOffset?.(x,z) ?? 0;
    if (Number.isFinite(physics.ceilingAbove(x,z,zone.y0+offset+.65,zone.y1+offset+8))) covered++;
  }
  return inside ? covered/inside : 0;
}

function roomLightVolume(THREE, zones, physics, maxSize, budget) {
  // Cafés, convenience stores, police boxes and underpasses stand inside the
  // river parks and along the streets. Those modules are outdoor as a whole,
  // so one of their zones is a room only where a roof covers most of it;
  // lawns, decks and the space under a bridge stay outside.
  const sheltered = new Set();
  const rooms = zones.filter(z => {
    if (!z.place || !Number.isFinite(z.y0) || !Number.isFinite(z.y1) || z.y1 <= z.y0) return false;
    if (!OUTDOOR.has(z.place)) return true;
    if (coveredShare(z,physics) < .5) return false;
    sheltered.add(z);
    return true;
  });
  const shares = new Map();
  function mostlyCovered(zone) {
    if (!shares.has(zone)) shares.set(zone, coveredShare(zone,physics));
    return shares.get(zone) >= .8;
  }
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  let low = Infinity, high = -Infinity;
  for (const z of rooms) {
    bounds[0] = Math.min(bounds[0], z.bb[0]); bounds[1] = Math.min(bounds[1], z.bb[1]);
    bounds[2] = Math.max(bounds[2], z.bb[2]); bounds[3] = Math.max(bounds[3], z.bb[3]);
    for (const [x, south] of z.poly) {
      const ground = relief(x, south) + (z.heightOffset?.(x, south) ?? 0);
      low = Math.min(low, ground + z.y0); high = Math.max(high, ground + z.y1);
    }
  }
  if (!rooms.length) { bounds.fill(0); low = high = 0; }
  // Layers stay 1.2 m apart. In plan the grid is as fine as the memory budget
  // allows: 2 m inside one building, a few metres across a whole district.
  const dy = Math.max(1.2, (high - low + 16) / (Math.min(maxSize, 320) - 4));
  const y0 = low - 8;
  const h = Math.ceil((high + 8 - y0) / dy) + 1;
  const spanX = bounds[2] - bounds[0], spanZ = bounds[3] - bounds[1];
  const step = Math.max(2, Math.sqrt((spanX + 8) * (spanZ + 8) * h / budget),
    spanX / (maxSize - 4), spanZ / (maxSize - 4));
  const x0 = bounds[0] - step, z0 = bounds[1] - step;
  const w = Math.ceil((bounds[2] - x0) / step) + 2;
  const d = Math.ceil((bounds[3] - z0) / step) + 2;
  // Texture axes are east, south and elevation. A roof test excludes terraces,
  // parks and exposed platforms even on a page that also contains indoor shops.
  const data = new Uint8Array(w * d * h);
  for (const zone of rooms) {
    const [west, north, east, south] = zone.bb;
    for (let j = Math.ceil((north-z0)/step); j <= Math.floor((south-z0)/step); j++) {
      for (let i = Math.ceil((west-x0)/step); i <= Math.floor((east-x0)/step); i++) {
        const x = x0 + i*step, z = z0 + j*step;
        if (!pointInPoly(x,z,zone.poly)) continue;
        const offset = zone.heightOffset?.(x,z) ?? 0, floor = zone.y0 + offset;
        // Zone tops follow navigation floors. A double-height hall can have its
        // first solid ceiling well above that boundary. Basement passages can
        // instead sit under terrain with no collision ceiling of their own.
        const zoneTop = zone.y1 + offset;
        const outdoorRoom = sheltered.has(zone);
        let roof = physics.ceilingAbove(x,z,floor+.65,zone.roofLimit ?? zoneTop+8);
        if (!Number.isFinite(roof) && !outdoorRoom) {
          // A module declares a covered well up to its glazed roof, which has
          // no collision ceiling of its own.
          if (zone.roofLimit !== undefined) roof = zone.roofLimit + offset;
          // A void inside a building has no ceiling at its own storey. Any roof
          // further up still closes it; open sky leaves a terrace or a yard dark.
          else roof = physics.ceilingAbove(x,z,floor+.65,zoneTop+VOID_REACH);
          // An upper sales floor reaches a raked facade or a rooflight beyond
          // the slab above it. Where the storey is roofed nearly everywhere,
          // the rest of its own floor is still inside. Street level is left
          // alone: a ground-floor zone often runs out onto the pavement.
          if (!Number.isFinite(roof) && floor >= 2.5 && mostlyCovered(zone) &&
              physics.support(x,z,floor+1.2).y > floor-.6) roof = zoneTop;
        }
        const top = Number.isFinite(roof) ? roof : outdoorRoom ? -Infinity : Math.min(zoneTop, -.7);
        if (top <= floor) continue;
        const ground = relief(x,z);
        const first = Math.max(0, Math.ceil((floor + ground - y0 - .45*dy)/dy));
        const last = Math.min(h-1, Math.floor((top + ground - y0 + .45*dy)/dy));
        for (let k=first;k<=last;k++) data[(k*d+j)*w+i]=255;
      }
    }
  }
  const texture = new THREE.Data3DTexture(data,w,d,h);
  texture.format = THREE.RedFormat;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return {texture, origin:new THREE.Vector3(x0-step/2, z0-step/2, y0-dy/2),
    inverseSize:new THREE.Vector3(1/(w*step),1/(d*step),1/(h*dy))};
}

// Keep the four nearest overhead luminaires per small street tile. The shader
// can illuminate every visible lamp without adding hundreds of Three lights.
function streetLightTiles(THREE, lamps) {
  const cell=10, reach=23;
  let west=0,north=0,east=0,south=0;
  if(lamps.length) {
    west=Math.min(...lamps.map(p=>p[0]))-reach; east=Math.max(...lamps.map(p=>p[0]))+reach;
    north=Math.min(...lamps.map(p=>p[2]))-reach; south=Math.max(...lamps.map(p=>p[2]))+reach;
  }
  const w=Math.ceil((east-west)/cell)+1,h=Math.ceil((south-north)/cell)+1;
  const values=new Float32Array(w*h*16), distances=new Float32Array(w*h*4).fill(Infinity);
  for (const [x,y,z,strength=1] of lamps) {
    const column=Math.floor((x-west)/cell), row=Math.floor((z-north)/cell);
    for(let j=Math.max(0,row-3);j<=Math.min(h-1,row+3);j++) for(let i=Math.max(0,column-3);i<=Math.min(w-1,column+3);i++) {
      const dx=west+(i+.5)*cell-x, dz=north+(j+.5)*cell-z, distance=(dx*dx+dz*dz)/strength;
      const first=(j*w+i)*4;
      let slot=first;
      for(let k=1;k<4;k++) if(distances[first+k]>distances[slot])slot=first+k;
      if(distance>=distances[slot])continue;
      distances[slot]=distance; values.set([x,y,z,strength],slot*4);
    }
  }
  const texture=new THREE.DataTexture(values,w*4,h,THREE.RGBAFormat,THREE.FloatType);
  texture.needsUpdate=true;
  return {texture,origin:new THREE.Vector2(west,north)};
}

const declarations = `
uniform highp sampler3D roomLightMap;
uniform vec3 roomOrigin, roomInverseSize;
uniform highp sampler2D streetLightMap;
uniform vec2 streetOrigin;
float roomAt(vec3 worldPos) {
  vec3 uv=(worldPos.xzy-roomOrigin)*roomInverseSize;
  if(any(lessThan(uv,vec3(0.0)))||any(greaterThan(uv,vec3(1.0))))return 0.0;
  return texture(roomLightMap,uv).r;
}
vec3 electricDiffuse(vec3 worldPos, vec3 surfaceNormal, float room) {
  vec3 light=room*vec3(.90,.81,.71)*(.74+.19*surfaceNormal.y);
  #ifdef STREET_FIGURE
    // A figure on the street (the walkers, the player): the lit shop fronts, the headlights and the city sky reach
    // every side a little, so a coat is never pure black between two lamps.
    light+=vec3(.55,.58,.70)*.035*(1.0-room);
  #endif
  ivec2 cell=ivec2(floor((worldPos.xz-streetOrigin)/10.0));
  ivec2 dims=textureSize(streetLightMap,0);
  if(cell.x<0||cell.y<0||cell.x*4>=dims.x||cell.y>=dims.y||room>.98)return light;
  for(int i=0;i<4;i++){
    vec4 lamp=texelFetch(streetLightMap,ivec2(cell.x*4+i,cell.y),0);
    vec3 toLight=lamp.xyz-worldPos;
    float dist2=max(dot(toLight,toLight),.8);
    float incidence=max(dot(surfaceNormal,toLight*inversesqrt(dist2)),0.0);
    float beam=smoothstep(.12,.58,toLight.y*inversesqrt(dist2));
    float fade=1.0-smoothstep(185.0,529.0,dist2);
    light+=vec3(1.0,.81,.60)*(lamp.w*50.0*beam*fade*incidence/dist2)*(1.0-room);
    #ifdef STREET_FIGURE
    {
      // A standing figure is round and stands on lit paving: the lamp reaches round to its flanks and far side,
      // which the incidence above leaves black, and the pavement throws some of it back onto the front, the back
      // and the underside of the arms. (Without this a walker seen with a lamp behind it is a black cut-out.)
      float facing=dot(surfaceNormal,toLight*inversesqrt(dist2));
      float around=.16*(1.0-smoothstep(-.2,.9,facing))+.10*(1.0-surfaceNormal.y);
      light+=vec3(1.0,.81,.60)*(lamp.w*50.0*beam*fade*around/dist2)*(1.0-room);
    }
    #endif
    #ifdef STREET_TREE
      // The coarse canopy represents many leaves facing different directions.
      // Spread the lamp across its near side and let a little reach the bark.
      vec3 direction=toLight*inversesqrt(dist2);
      float wrap=.26+.74*smoothstep(-.72,.85,dot(surfaceNormal,direction));
      float spill=smoothstep(-.32,.30,direction.y)*(1.0-smoothstep(100.0,256.0,dist2));
      light+=vec3(1.0,.69,.38)*(lamp.w*36.0*spill*wrap/(dist2+9.0))*(1.0-room);
    #endif
  }
  return light;
}`;

// The relief shader has already put the fragment in the same elevation frame
// as the camera. This also works for moving vehicles and Blender instances.
// budget: bytes for the room volume (one byte per cell).
export function installElectricLighting(THREE, kit, physics, lamps, maxSize, budget = 24e6) {
  const rooms=roomLightVolume(THREE,[...kit._.zonesList,...kit._.coveredWells],physics,maxSize,budget);
  const streets=streetLightTiles(THREE,lamps);
  // Three clones ShaderLib uniforms for each material. Texture.copy() marks the
  // shared source dirty, reuploading these same lookup tables on the next draw.
  // The tables belong to this scene and are read-only after construction.
  for (const texture of [rooms.texture, streets.texture]) texture.clone = () => texture;
  for(const name of ['lambert','phong','standard','physical','toon']) {
    const lib=THREE.ShaderLib[name];
    if(!lib)continue;
    Object.assign(lib.uniforms,{
      roomLightMap:{value:rooms.texture},roomOrigin:{value:rooms.origin},roomInverseSize:{value:rooms.inverseSize},
      streetLightMap:{value:streets.texture},streetOrigin:{value:streets.origin},
    });
    lib.fragmentShader=lib.fragmentShader.replace('#include <common>', '#include <common>\n'+declarations)
      .replace('#include <opaque_fragment>', `
        float afterDark=1.0-smoothstep(.012,.245,ambientLightColor.r);
        // Street lamps keep their dark-sky threshold. Indoor fixtures cover
        // the earlier loss of direct daylight at dawn and dusk.
        float interiorFill=afterDark;
        #if NUM_DIR_LIGHTS > 0
          float sunHeight=dot(directionalLights[0].direction,mat3(viewMatrix)[1]);
          interiorFill=max(afterDark,.5*(1.0-smoothstep(-.10,.32,sunHeight)));
        #endif
        if(interiorFill>0.0) {
          vec3 worldPos=cameraPosition-(vViewPosition*mat3(viewMatrix));
          vec3 worldN=normal*mat3(viewMatrix);
          float room=roomAt(worldPos+.48*worldN);
          if(afterDark>0.0)
            outgoingLight+=diffuseColor.rgb*electricDiffuse(worldPos,worldN,room)*afterDark;
          if(interiorFill>afterDark && room>0.0)
            outgoingLight+=diffuseColor.rgb*electricDiffuse(worldPos,worldN,1.0)*room*(interiorFill-afterDark);
        }
        #include <opaque_fragment>`);
  }
}
