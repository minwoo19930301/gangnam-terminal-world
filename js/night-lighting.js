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

function roomLightVolume(THREE, zones, physics, maxSize, budget, groundHoles = [], fixtures = []) {
  // An exit stair climbs to the street through a narrow opening in the ground.
  // Its light follows it up, past the last step. A wide opening is a sunken
  // yard under the sky and keeps the rule for passages below.
  const stairHoles = groundHoles.map(hole => {
    const xs = hole.poly.map(p => p[0]), zs = hole.poly.map(p => p[1]);
    return {poly:hole.poly, bb:[Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]};
  }).filter(hole => Math.min(hole.bb[2]-hole.bb[0], hole.bb[3]-hole.bb[1]) < 12);
  const exitStair = (x, z) => stairHoles.some(hole => x >= hole.bb[0] && x <= hole.bb[2] && z >= hole.bb[1] && z <= hole.bb[3] && pointInPoly(x,z,hole.poly));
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
        const top = Number.isFinite(roof) ? roof : outdoorRoom ? -Infinity
          : floor < -.7 && exitStair(x,z) ? Math.max(zoneTop, 0)+1.6 : Math.min(zoneTop, -.7);
        if (top <= floor) continue;
        const ground = relief(x,z);
        const first = Math.max(0, Math.ceil((floor + ground - y0 - .45*dy)/dy));
        const last = Math.min(h-1, Math.floor((top + ground - y0 + .45*dy)/dy));
        for (let k=first;k<=last;k++) data[(k*d+j)*w+i]=255;
      }
    }
  }
  // Second channel: light arriving from the real luminaires, inverse square with a soft source, summed per cell.
  const lit = new Float32Array(w*d*h), REACH = 9;
  for (const [fx, fy, fz, power, size] of fixtures) {
    const i0 = Math.max(0, Math.ceil((fx-REACH-x0)/step)), i1 = Math.min(w-1, Math.floor((fx+REACH-x0)/step));
    const j0 = Math.max(0, Math.ceil((fz-REACH-z0)/step)), j1 = Math.min(d-1, Math.floor((fz+REACH-z0)/step));
    const k0 = Math.max(0, Math.ceil((fy-7-y0)/dy)), k1 = Math.min(h-1, Math.floor((fy+.5*dy-y0)/dy));
    for (let k=k0;k<=k1;k++) for (let j=j0;j<=j1;j++) for (let i=i0;i<=i1;i++) {
      const at = (k*d+j)*w+i; if (!data[at]) continue;
      const dx = x0+i*step-fx, dz = z0+j*step-fz, up = Math.max(.4, fy-(y0+k*dy)), d2 = dx*dx+dz*dz+up*up;
      lit[at] += Math.max(power, .12) * (up/Math.sqrt(d2)+.35) / (d2 + size*size + 1);
    }
  }
  // Exposure: the median lit cell of this page reads as 1, so a dim bar and a bright mall keep their ratio inside a page.
  const some = []; for (let i=0;i<lit.length;i+=7) if (data[i] && lit[i]>1e-3) some.push(lit[i]); some.sort((a,b)=>a-b);
  const middle = some.length ? some[some.length>>1] : 1, lampData = new Uint8Array(data.length);
  for (let i=0;i<data.length;i++) { const v = lit[i]/middle; lampData[i]=data[i] ? Math.round(255*Math.min(1, .5*Math.max(.28, v/(.35+.65*v)))) : 128; }
  const texture = new THREE.Data3DTexture(data,w,d,h);
  texture.format = THREE.RedFormat;
  const lamps = new THREE.Data3DTexture(lampData,w,d,h);
  lamps.format = THREE.RedFormat; lamps.minFilter = lamps.magFilter = THREE.LinearFilter; lamps.needsUpdate = true;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return {texture, lamps, origin:new THREE.Vector3(x0-step/2, z0-step/2, y0-dy/2),
    inverseSize:new THREE.Vector3(1/(w*step),1/(d*step),1/(h*dy))};
}

// Keep the four nearest overhead luminaires per small street tile. The shader
// can illuminate every visible lamp without adding hundreds of Three lights.
// Two kinds of tile need more. Where one level stands over another (a bridge
// over a road, a deck over a path), a lamp of the lower level hangs below the
// floor of the upper one and the two levels fight for the same places. And
// on a bridge deck lamps stand so close together that more than four reach
// one tile: the one left out lights its neighbour and not this tile, in a
// square with straight edges. Such a tile keeps up to eight lamps for each
// level in a second table, and a surface takes those of its own level.
const EXTRA_LAMPS = 8, EXTRA_ROW = 32;
function streetLightTiles(THREE, lamps, physics) {
  const cell=10, reach=23;
  let west=0,north=0,east=0,south=0;
  if(lamps.length) {
    west=Math.min(...lamps.map(p=>p[0]))-reach; east=Math.max(...lamps.map(p=>p[0]))+reach;
    north=Math.min(...lamps.map(p=>p[2]))-reach; south=Math.max(...lamps.map(p=>p[2]))+reach;
  }
  const w=Math.ceil((east-west)/cell)+1,h=Math.ceil((south-north)/cell)+1;
  const count=lamps.length;
  const X=new Float64Array(count), Y=new Float64Array(count), Z=new Float64Array(count), S=new Float64Array(count);
  lamps.forEach(([x,y,z,strength=1],n)=>{X[n]=x; Y[n]=y; Z[n]=z; S[n]=strength;});
  // The floor under each lamp, in the same frame as the lamp. A lamp on the
  // rail of a deck can stand just past its edge: the floor 1.2 m to each
  // side counts too, where a walkway could lie higher than under the lamp.
  const floors=new Float64Array(count);
  for(let n=0;n<count;n++) {
    const x=X[n], z=Z[n], ground=relief(x,z), top=Y[n]-ground-.3;
    let floor=physics.support(x,z,top).y;
    const higher=surface=>surface.heightOffset||(surface.kind==='poly'?surface.y>floor:Math.max(surface.ya,surface.yb)>floor);
    if((floor<0&&top>=0) || physics.surfaceNear(x-1.2,z-1.2,x+1.2,z+1.2,higher))
      for(const [dx,dz] of [[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]]) floor=Math.max(floor,physics.support(x+dx,z+dz,top).y);
    floors[n]=floor+ground;
  }
  // The lamps within three tiles of each tile, tile by tile.
  const tileOf=n=>[Math.floor((X[n]-west)/cell), Math.floor((Z[n]-north)/cell)];
  const starts=new Int32Array(w*h+1);
  const eachTile=(n,visit)=>{
    const [column,row]=tileOf(n);
    for(let j=Math.max(0,row-3);j<=Math.min(h-1,row+3);j++) for(let i=Math.max(0,column-3);i<=Math.min(w-1,column+3);i++) visit(j*w+i);
  };
  for(let n=0;n<count;n++) eachTile(n,at=>starts[at+1]++);
  for(let at=0;at<w*h;at++) starts[at+1]+=starts[at];
  const members=new Int32Array(starts[w*h]), filled=starts.slice(0,w*h);
  for(let n=0;n<count;n++) eachTile(n,at=>{members[filled[at]++]=n;});
  const values=new Float32Array(w*h*16);
  // Lamps of a list nearest to the tile centre, weighted by strength.
  const nearest=(list,i,j,most)=>{
    const cx=west+(i+.5)*cell, cz=north+(j+.5)*cell;
    return list.map(n=>[((X[n]-cx)**2+(Z[n]-cz)**2)/S[n],n])
      .sort((p,q)=>p[0]-q[0]||p[1]-q[1]).slice(0,most).map(p=>p[1]);
  };
  // Light of one lamp on its own floor at the point of the tile nearest to
  // it, as the shader adds it up.
  const reaches=(n,i,j)=>{
    const x=X[n], z=Z[n];
    const dx=Math.max(west+i*cell-x,0,x-west-(i+1)*cell), dz=Math.max(north+j*cell-z,0,z-north-(j+1)*cell);
    const up=Y[n]-floors[n], d2=Math.max(dx*dx+dz*dz+up*up,.8), d=Math.sqrt(d2);
    const t=Math.min(1,Math.max(0,(up/d-.12)/.46)), u=Math.min(1,Math.max(0,(d2-185)/344));
    return S[n]*50*t*t*(3-2*t)*(1-u*u*(3-2*u))*Math.max(up/d,0)/d2>.02;
  };
  const extra=[];
  let i0=Infinity,j0=Infinity,i1=-Infinity,j1=-Infinity;
  // The four nearest lamps of a tile go straight into the main table.
  const best=new Float64Array(4), chosen=new Int32Array(4);
  const firstFour=(list,from,to,i,j,at)=>{
    const cx=west+(i+.5)*cell, cz=north+(j+.5)*cell;
    let found=0;
    for(let q=from;q<to;q++) {
      const n=list[q], distance=((X[n]-cx)**2+(Z[n]-cz)**2)/S[n];
      let k=found<4?found++:4;
      while(k>0 && (best[k-1]>distance || best[k-1]===distance && chosen[k-1]>n)) { if(k<4){best[k]=best[k-1]; chosen[k]=chosen[k-1];} k--; }
      if(k<4){best[k]=distance; chosen[k]=n;}
    }
    for(let slot=0;slot<found;slot++){
      const n=chosen[slot], o=(at*4+slot)*4;
      values[o]=X[n]; values[o+1]=Y[n]; values[o+2]=Z[n]; values[o+3]=S[n];
    }
  };
  for(let at=0;at<w*h;at++) {
    const from=starts[at], to=starts[at+1];
    if(from===to) continue;
    const i=at%w, j=(at-i)/w;
    // split: the floor of the upper level, where a lamp hangs below it.
    let split=Infinity, lowest=Infinity;
    for(let q=from;q<to;q++) lowest=Math.min(lowest,Y[members[q]]);
    for(let q=from;q<to;q++) { const f=floors[members[q]]; if(f<split && lowest<f-.3) split=f; }
    if(split===Infinity) {
      let lit=0;
      if(to-from>4) for(let q=from;q<to&&lit<=4;q++) lit+=reaches(members[q],i,j);
      if(lit<=4) { firstFour(members,from,to,i,j,at); continue; }
    }
    // A lamp below the upper floor serves the level under it, a lamp
    // standing on that floor the level on top. A tall post beside the
    // upper level stands below it and reaches above it: it serves both.
    const list=Array.from(members.subarray(from,to));
    const lower=split===Infinity?list:list.filter(n=>Y[n]<split+.3);
    const upper=split===Infinity?[]:list.filter(n=>floors[n]>=split-.3||Y[n]>=split+.3);
    firstFour(lower,0,lower.length,i,j,at);
    extra.push([i,j,split,nearest(lower,i,j,EXTRA_LAMPS),nearest(upper,i,j,EXTRA_LAMPS)]);
    i0=Math.min(i0,i); i1=Math.max(i1,i); j0=Math.min(j0,j); j1=Math.max(j1,j);
  }
  const texture=new THREE.DataTexture(values,w*4,h,THREE.RGBAFormat,THREE.FloatType);
  texture.needsUpdate=true;
  // Index of each tile in the second table, over the box of those tiles.
  const iw=extra.length?i1-i0+1:1, ih=extra.length?j1-j0+1:1;
  const index=new Float32Array(iw*ih).fill(-1);
  // One entry: the upper floor and both counts, then the lamps of each level.
  const width=1+2*EXTRA_LAMPS, table=new Float32Array(Math.max(1,Math.ceil(extra.length/EXTRA_ROW))*EXTRA_ROW*width*4);
  extra.forEach(([i,j,split,lower,upper],e)=>{
    index[(j-j0)*iw+i-i0]=e;
    const base=e*width*4;
    table.set([split===Infinity?1e9:split-.3,lower.length,upper.length,0],base);
    [...lower.map((n,k)=>[n,1+k]),...upper.map((n,k)=>[n,1+EXTRA_LAMPS+k])].forEach(([n,slot])=>{
      table[base+slot*4]=X[n]; table[base+slot*4+1]=Y[n]; table[base+slot*4+2]=Z[n]; table[base+slot*4+3]=S[n];
    });
  });
  const indexTexture=new THREE.DataTexture(index,iw,ih,THREE.RedFormat,THREE.FloatType);
  indexTexture.needsUpdate=true;
  const extraTexture=new THREE.DataTexture(table,EXTRA_ROW*width,table.length/(EXTRA_ROW*width*4),THREE.RGBAFormat,THREE.FloatType);
  extraTexture.needsUpdate=true;
  return {texture,origin:new THREE.Vector2(west,north),indexTexture,extraTexture,
    extraBox:new THREE.Vector4(extra.length?i0:-1,extra.length?j0:-1,extra.length?iw:0,extra.length?ih:0)};
}

const declarations = `
#define ROOM_LIGHT
uniform highp sampler3D roomLightMap;
uniform lowp sampler3D roomLampMap;
uniform vec3 roomOrigin, roomInverseSize;
uniform highp sampler2D streetLightMap, streetIndexMap, streetExtraMap;
uniform vec2 streetOrigin;
uniform vec4 streetExtraBox;
float roomAt(vec3 worldPos) {
  vec3 uv=(worldPos.xzy-roomOrigin)*roomInverseSize;
  if(any(lessThan(uv,vec3(0.0)))||any(greaterThan(uv,vec3(1.0))))return 0.0;
  return texture(roomLightMap,uv).r;
}
// Room light, the same by day and by night: fixtures overhead (their share is shadowed), light thrown back by the room.
vec2 roomCell(vec3 worldPos) {
  vec3 uv=(worldPos.xzy-roomOrigin)*roomInverseSize;
  if(any(lessThan(uv,vec3(0.0)))||any(greaterThan(uv,vec3(1.0))))return vec2(0.0,1.0);
  float r=texture(roomLightMap,uv).r; return vec2(r, r>0.0 ? texture(roomLampMap,uv).r*2.0 : 1.0);
}
vec3 roomIrradiance(vec2 cell, vec3 n, float overhead) {
  float up=max(n.y,0.0), side=1.0-abs(n.y);
  return cell.r*vec3(1.0,.955,.885)*(.27+.13*cell.g+cell.g*(.62*up*overhead+.22*side)+.36*max(-n.y,0.0));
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
  // A tile of a bridge or of a deck over a way keeps more lamps elsewhere.
  ivec2 extraCell=cell-ivec2(streetExtraBox.xy), entry=ivec2(-1);
  int first=0, count=4;
  if(all(greaterThanEqual(extraCell,ivec2(0)))&&all(lessThan(extraCell,ivec2(streetExtraBox.zw)))) {
    int e=int(texelFetch(streetIndexMap,extraCell,0).r);
    if(e>=0) {
      entry=ivec2((e%${EXTRA_ROW})*${1+2*8},e/${EXTRA_ROW});
      vec4 info=texelFetch(streetExtraMap,entry,0);
      bool upper=worldPos.y>=info.x;
      first=upper?${1+8}:1; count=int(upper?info.z:info.y);
    }
  }
  for(int i=0;i<${8};i++){
    if(i>=count)break;
    vec4 lamp=entry.x>=0?texelFetch(streetExtraMap,entry+ivec2(first+i,0),0):texelFetch(streetLightMap,ivec2(cell.x*4+i,cell.y),0);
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
  const rooms=roomLightVolume(THREE,[...kit._.zonesList,...kit._.coveredWells],physics,maxSize,budget,kit._.groundHoles,kit._.fixtures);
  const streets=streetLightTiles(THREE,lamps,physics);
  // Three clones ShaderLib uniforms for each material. Texture.copy() marks the
  // shared source dirty, reuploading these same lookup tables on the next draw.
  // The tables belong to this scene and are read-only after construction.
  for (const texture of [rooms.texture, rooms.lamps, streets.texture, streets.indexTexture, streets.extraTexture]) texture.clone = () => texture;
  for(const name of ['lambert','phong','standard','physical','toon']) {
    const lib=THREE.ShaderLib[name];
    if(!lib)continue;
    Object.assign(lib.uniforms,{
      roomLightMap:{value:rooms.texture},roomLampMap:{value:rooms.lamps},roomOrigin:{value:rooms.origin},roomInverseSize:{value:rooms.inverseSize},
      streetLightMap:{value:streets.texture},streetOrigin:{value:streets.origin},
      streetIndexMap:{value:streets.indexTexture},streetExtraMap:{value:streets.extraTexture},streetExtraBox:{value:streets.extraBox},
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
        #ifdef ROOM_BY_LIGHTS
          interiorFill=mix(interiorFill,afterDark,roomMode.x);   // with the room light on, it already joined the irradiance
        #endif
        if(interiorFill>0.0) {
          vec3 worldPos=cameraPosition-(vViewPosition*mat3(viewMatrix));
          vec3 worldN=normal*mat3(viewMatrix);
          float room=roomAt(worldPos+.48*worldN);
          if(afterDark>0.0)
            {
              #ifdef ROOM_BY_LIGHTS
                outgoingLight+=diffuseColor.rgb*max(vec3(0.0),electricDiffuse(worldPos,worldN,room)-roomMode.x*room*vec3(.90,.81,.71)*(.74+.19*worldN.y))*afterDark;
              #else
                outgoingLight+=diffuseColor.rgb*electricDiffuse(worldPos,worldN,room)*afterDark;
              #endif
            }
          if(interiorFill>afterDark && room>0.0)
            outgoingLight+=diffuseColor.rgb*electricDiffuse(worldPos,worldN,1.0)*room*(interiorFill-afterDark);
          #ifdef HERO_FIGURE
          {
            // The player's own character (js/character/hero-mat.js) outdoors after dark: a low floor of the city's
            // glow and a cool rim where his outline turns from the camera, so a dark coat away from the lamps still
            // reads as a person in third person.
            // (the rim on dark surfaces only: on the light skin it drew a pale outline round the nose)
            float heroRim=pow(1.0-saturate(dot(normal,normalize(vViewPosition))),2.5)*(1.0-smoothstep(.06,.25,dot(diffuseColor.rgb,vec3(.3333))));
            outgoingLight+=diffuseColor.rgb*vec3(.55,.62,.80)*(.12+1.1*heroRim)*afterDark*(1.0-room);
          }
          #endif
        }
        #include <opaque_fragment>`);
  }
}
