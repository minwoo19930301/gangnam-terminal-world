import { Q, SHOT, startView, entry } from './entry.js';
import { getLook, readBag } from './shopping/wallet.js';
import { createPlacements } from './shopping/placement.js';
import { createPickups } from './shopping/pickups.js';
import { createHealth } from './health.js';
import { createResponse } from './action/response.js';
import { collapseShot } from './action/collapse.js';
import { createSettings } from './settings.js';
import { gamePointer } from './game-pointer.js';
import { createArcade } from './arcade.js';
import { createShopCounter } from './shopping/counter.js';
import { createShopGuide } from './shopping/directory.js';
import * as THREE from 'three';
import { createStreetShade } from './street-shade.js';
import { installElectricLighting } from './night-lighting.js';
import { createDaylight, timeModes } from './daylight.js';
import { createPhysics, createPlayer } from './physics.js';
import { floorArrival } from './floor-arrival.js';
import { createKit } from './kit.js';
import { applyRoadEdits } from './blender-roads.js';
import { drawBlenderBuilding, loadBuildingArea } from './blender-buildings.js';
import { buildCityWithCover, createTraffic } from './city-scene.js';
import { setFleetDaylight } from './fleet.js';
import { createDriverFigure } from './drive/driver.js';
import { loadParcelCover } from './parcel-cover-area.js';
import { createMap } from './map.js';
import { FONT } from './textures.js';
import { areaIdAt, areaIdForKey, areaName, districtAt, OUTDOOR } from './areas.js';
import { JUNCTIONS, OPEN_STAGE_FRONT } from './places/_junctions.js';
import { LANDMARKS } from './landmarks.js';
import { pickReModels, reModelStandIns, loadReModels } from './remodels.js';
import { createPedestrians } from './pedestrians.js';
import { visitorClock } from './visitors.js';
import { createDriving } from './drive/index.js';
import { makeCamCollide } from './drive/camera-collide.js';
import { driveWorldOptions } from './drive/world.js';
import { createEngineSound } from './drive/engine-sound.js';
import { createWeatherSystem, shelterAt, coverReach, WEATHERS } from './weather/index.js';
import { createCitySound } from './sound/city-sound.js';
import { MOVE_CODES, releaseKey, keyIs, keyHeld, keyLabel, movementLabel, helpHTML, startKeysText } from './keys.js';

import { installRelief, relief } from './banpo_relief.js';
import { reverseDepth } from './render/reverse-depth.js';
import { installRender, createRender } from './render/index.js';
import { jamwonRiverExtension } from './banpo_dem.js';
import { cutSurface } from './ground.js';
// ?debug prints build statistics and checks every shader program (a synchronous GPU round trip per program)
const DEBUG = Q.has('debug');
const $ = id => document.getElementById(id);
// the help panel (H) and the quick controls come from the one key table (js/keys.js)
function refreshKeys() {
  $('help-keys').innerHTML = helpHTML();
  $('start-keys').textContent = startKeysText();
  $('move-key').textContent = movementLabel();
  $('start-explore').querySelector('kbd').textContent = keyLabel('fly');
  $('btn-use').textContent = keyLabel('interact');
}
refreshKeys();
const status = t => { const el = $('loading-text'); if (el) el.textContent = t; };
// The loading screen names the area once and fills a bar, instead of listing every building it builds.
const progress = f => { const el = $('loading-bar')?.firstElementChild; if (el) el.style.width = Math.round(Math.min(1, Math.max(0, f)) * 100) + '%'; };
const errors = [];
window.__world = { ready: false, errors, timing: {} };
const mark = (k) => { window.__world.timing[k] = Math.round(performance.now()); };
const fail = (where, e) => { console.error(where, e); errors.push(`${where}: ${e && e.message || e}`); };

async function prepareArrivalView(THREE,renderer,scene,camera) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return;
  scene.updateMatrixWorld();
  camera.updateWorldMatrix(true,false);
  const frustum=new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const visible=new THREE.Group(),box=new THREE.Box3();
  // Ask Three for the same programs as the first view, with the real lights,
  // fog, geometry and instancing flags. Keep the objects in their scene parents.
  scene.traverseVisible(object=>{
    const material=object.material;
    if (!material || object.children.length || !object.layers.test(camera.layers)) return;
    if (Array.isArray(material) ? !material.every(m=>m?.visible) : !material.visible) return;
    if (material.defines?.BANPO_RIGID && !object.isInstancedMesh && object.geometry.boundingBox &&
        !frustum.intersectsBox(box.copy(object.geometry.boundingBox).applyMatrix4(object.matrixWorld))) return;
    if (!object.frustumCulled || (object.isSprite ? frustum.intersectsSprite(object) : frustum.intersectsObject(object))) {
      visible.children.push(object);
    }
  });
  await renderer.compileAsync(visible,camera,scene);
}

async function boot() {
  // Fonts are only needed when sign text is painted (after the world is up), so they load in parallel with the
  // map data and the place modules instead of blocking them.
  status('지도 데이터 불러오는 중…');
  const fontSheet = $('sign-fonts');
  const sheetReady = fontSheet.media === 'all' ? Promise.resolve() : new Promise(resolve => {
    fontSheet.addEventListener('load', resolve, {once:true});
    fontSheet.addEventListener('error', resolve, {once:true});
  });
  const fontsReady = Promise.race([
    sheetReady.then(() => Promise.all(['400', '700'].map(w => document.fonts.load(`${w} 32px "Noto Sans KR"`, '가나다')))),
    new Promise(resolve => setTimeout(resolve, 4000)),
  ]).catch(() => {}).then(() => mark('fonts'));
  const osmP = fetch('data/osm.json').then(r => r.json());
  const reP = fetch('js/places/_re_models.json').then(r => r.ok ? r.json() : null).catch(() => null);
  const { META, AREA, start, modP } = await entry;
  const exteriorTerrain = !AREA.id.startsWith('in:');
  // Fetch with the district. Offline and texture-less previews keep the procedural surface.
  function roadImage(file) {
    if (!exteriorTerrain) return null;
    const img = new Image();
    img.src = new URL('../assets/textures/roads/'+file, import.meta.url).href;
    return img.decode().then(() => img, () => null);
  }
  const asphaltReady = roadImage('aggregate.jpg'), repairsReady = roadImage('repairs.jpg');
  const shellMargin = exteriorTerrain ? 180 : 110;
  const shellBounds = AREA.box?.map((v,i) => v + (i < 2 ? -shellMargin : shellMargin));
  const streetBounds = exteriorTerrain ? null : shellBounds;
  const coverReady = Q.get('city') === '0' ? null : loadParcelCover(streetBounds)
    .then(cover => ({cover}), error => ({error}));
  const shellsReady = loadBuildingArea(shellBounds).then(() => null, error => error);
  installRelief(THREE, exteriorTerrain);
  const AREA_NAME = AREA.id === 'all' ? '전체 지도' : areaName(AREA.id, META);
  status(`${AREA_NAME} 불러오는 중…`); progress(.05);
  const osm = applyRoadEdits(await osmP); mark('osm');

  // Quality: ?q=low forces the light path (no MSAA, lower pixel-ratio ceiling); phones and small-memory devices
  // pick it automatically. The render resolution adapts further to the measured frame rate (see adaptResolution).
  const LOW = Q.get('q') === 'low' || (!Q.get('q') && ((navigator.deviceMemory && navigator.deviceMemory <= 4) || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)));
  // ?render=opus: sun shadows, ambient occlusion, tone curve and room light (js/render/). Off, the page draws as before.
  const OPUS = Q.get('render') === 'opus', RZ = (OPUS || Q.has('rz')) && !!document.createElement('canvas').getContext('webgl2')?.getExtension('EXT_clip_control');
  const renderer = new THREE.WebGLRenderer({ antialias: !SHOT && !LOW && !Q.has('noaa'), logarithmicDepthBuffer: !RZ, preserveDrawingBuffer: SHOT, powerPreference: 'high-performance' });
  const MAX_PR = SHOT ? 1 : Math.min(devicePixelRatio, LOW ? 1.25 : 2);
  let pixelRatio = MAX_PR;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.debug.checkShaderErrors = SHOT || DEBUG;
  $('app').prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.08, 4000);
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

  const reversed = RZ ? reverseDepth(THREE, renderer, camera) : null;
  const phys = createPhysics();
  // The third-person model used to start downloading only after the entire
  // city had been built. Resolve the saved outfit before starting that same
  // request, and share its promise with setView. First-person stays lazy.
  let avatar = null, avatarP = null;
  const sun = exteriorTerrain ? { dx: 0, dz: 0, strength: 0 } : undefined;
  if (startView === '3' || startView === 'gta') readBag().catch(() => {}).then(ensureAvatar);

  const K = createKit(THREE, scene, { osm, phys, asphalt: await asphaltReady, repairs: await repairsReady, maxAniso: renderer.capabilities.getMaxAnisotropy(), maxTex: renderer.capabilities.maxTextureSize, low: LOW, keep: AREA.keep, keepDetail: AREA.keepDetail, mayKeep: AREA.mayKeep, canSkip: AREA.canSkip, streetView: AREA.id.startsWith('out:'), interiorView: Boolean(AREA.interiorOwners), interiorOwners: AREA.interiorOwners });
  K._.atlas.start(); // sign rects are reserved during the build; text is painted once the fonts are in
  const timeControl = $('sky-mode'), timeLabel = $('sky-clock');
  let storedMode;
  try { storedMode = sessionStorage.getItem('sky-mode'); } catch {}
  const initialMode = Q.has('night') ? 'night' : SHOT ? 'day' : storedMode || 'live';
  const daylight = createDaylight(THREE, scene, osm.origin, K._.bounce, initialMode, state => {
    timeControl.value = state.mode;
    timeLabel.textContent = state.clock + ' · ' + state.phase;
    document.body.classList.toggle('night', state.night);
  });
  K.onNight = daylight.onNight;
  K.onSolarAltitude = daylight.onSolarAltitude;
  daylight.onSolarAltitude(altitude => setFleetDaylight(THREE,altitude));
  K.displayClock = () => daylight.state.clock;
  const streetLuminaires = [];
  K.streetLight = (x,y,z,strength=1) => streetLuminaires.push([x,y+relief(x,z),z,strength]);
  function setTimeMode(mode) {
    if (!timeModes.includes(mode)) return;
    if (!SHOT) {
      try { sessionStorage.setItem('sky-mode', mode); } catch {}
      if (Q.has('night')) {
        Q.delete('night');
        const url = new URL(location.href); url.searchParams.delete('night');
        history.replaceState(history.state, '', url);
      }
    }
    daylight.setMode(mode);
  }
  const setNight = on => setTimeMode(on ? 'night' : 'day');
  timeControl.addEventListener('change', () => { setTimeMode(timeControl.value); timeControl.blur(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) daylight.sync(Date.now(), true); });

  // ---- places ----
  const mods = [];
  for (const r of await Promise.all(modP)) { if (r.e) fail(`load ${r.id}`, r.e); else mods.push(r); }
  const claimedBuildings = new Set(), claimedRoads = new Set(), claimedAreas = new Set();
  for (const { m } of mods) { for (const id of m.meta?.claims || []) claimedBuildings.add(id); for (const id of m.meta?.claimRoads || []) claimedRoads.add(id); for (const id of m.meta?.claimAreas || []) claimedAreas.add(id); }
  // apartments reused from the user's real-estate map (js/remodels.js): their OSM outlines are not built as generic boxes
  const RE = await reP;
  const reModels = (SHOT && !Q.has('re')) || Q.get('re') === '0' ? [] : pickReModels(RE, AREA.id === 'all' ? null : AREA.box, AREA.id.startsWith('in:') ? 200 : 350);
  for (const m of reModels) for (const id of m.claims) claimedBuildings.add(id);
  // modules of other areas are not loaded, but what they claim is still theirs (the city must not put generic boxes there)
  if (META && AREA.id !== 'all') for (const v of Object.values(META)) { for (const id of v.claims) claimedBuildings.add(id); for (const id of v.claimRoads) claimedRoads.add(id); for (const id of v.claimAreas) claimedAreas.add(id); }
  const shellError = await shellsReady;
  if (shellError) {
    // Static hosts can briefly serve an older tile index during a release.
    try { await loadBuildingArea(); }
    catch (fallbackError) { console.warn('Using footprint exteriors', shellError, fallbackError); }
  }
  const placeInfo = [];
  status(`${AREA_NAME} 짓는 중…`);
  for (const [i, { id, m }] of mods.entries()) {
    progress(.1 + .6 * i / mods.length);
    await new Promise(r => setTimeout(r, 0));
    K._.setCurrent(id, m.meta);
    const t0 = performance.now();
    try { m.build(K); placeInfo.push({ id, name: m.meta?.name || id, ms: Math.round(performance.now() - t0) }); }
    catch (e) { fail(`build ${id}`, e); }
  }
  K._.setCurrent('city');
  let roadsInfo = null;
  if (Q.get('city') !== '0') {
    mark('places'); progress(.7); await new Promise(r => setTimeout(r, 0));
    try {
      const result = await coverReady;
      if (result.error) throw result.error;
      roadsInfo = buildCityWithCover(K, osm, result.cover, { claimedBuildings, claimedRoads, claimedAreas, shellBounds, streetBounds, log: DEBUG ? s => console.log(s) : () => {} });
    } catch (e) { fail('city', e); }
  }
  // far massing: buildings of place modules this area does not load stand as plain OSM blocks (skyline, walls)
  if (META && AREA.id !== 'all') {
    K._.setCurrent('lod');
    const buildingsById = new Map();
    for (const b of osm.buildings) { const list = buildingsById.get(b.id); if (list) list.push(b); else buildingsById.set(b.id, [b]); }
    for (const [mid, v] of Object.entries(META)) {
      if ((AREA.modules.includes(mid) && !(AREA.id.startsWith('in:') && !AREA.id.slice(3).split('+').includes(mid))) || mid === 'streets' || mid === 'hangang' || mid === 'jamwon_hangang') continue;
      for (const bid of v.claims) for (const b of buildingsById.get(bid) || []) {
        const h = b.height || (b.levels ? b.levels * 3.6 : 12);
        // The hotel mass shares a wall with the Famille dining gallery.
        // The gallery supplies the visible interior faces at these openings.
        if (AREA.id === 'in:famille+centralcity' && mid === 'jwmarriott' && bid === 136986976) {
          const openings = [
            OPEN_STAGE_FRONT,
            { x: 16.88, z: 148.69, w: 18.1, y1: 9.8 }, // east hall, local u=4..22
            { x: -12.27, z: 159.97, w: 44.6, y1: 8 }, // vaulted gallery, u=22..66.5
          ];
          const mat = { tex: 'concrete', color: 0xd3cbbf };
          const bottom = b.minHeight || 0;
          K.polyWalls(b.poly, bottom, h, { mat, openings, thick: .02, solid: false });
          K.hpoly(mat, b.poly, h, true, b.holes);
          // The underside of the distant hotel shell doubles as a ceiling in
          // this district. Leave the lounge and the Famille escalator shaft open.
          const cuts = [...K._.groundHoles, ...(b.holes ?? []).map(poly => ({poly}))];
          cutSurface(b.poly, cuts, piece => K.hpoly(mat, piece, bottom, false));
          continue;
        }
        // The registered 2F–11F Shinsegae retail apron covers the
        // northern part of the JW OSM footprint (local v=84.7..145.3).
        // Preserve the hotel beyond the apron, on the ground floor, and above
        // the department store roof at 55m. These are model coordinates, not a survey.
        // The long-edge interpolation below depends on this exact OSM corner
        // order. If the footprint or heights change, use the original LOD.
        const expected=[[29.26,144.45],[-14.35,31.08],[-76.64,54.72],[-33.04,168.08]];
        const knownFootprint=Array.isArray(b.poly)&&b.poly.length===4&&
          expected.every((p,i)=>Array.isArray(b.poly[i])&&Math.hypot(b.poly[i][0]-p[0],b.poly[i][1]-p[1])<.25)&&
          (!b.holes||b.holes.length===0)&&Number.isFinite(h)&&h>7&&(b.minHeight||0)<=0;
        if (AREA.id==='in:shinsegae' && mid==='jwmarriott' && bid===136986976 && knownFootprint) {
          const [se,ne,nw,sw] = b.poly;
          const length=Math.hypot(sw[0]-nw[0],sw[1]-nw[1]);
          const t=(145.3-84.7+2)/length; // 2m outside the retail apron
          const lerp=(a,c,t)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];
          const south=[se,lerp(ne,se,t),lerp(nw,sw,t),sw];
          // Below the hotel's 4F the east tenth of the cut steps 19 m further south: the JW store-link
          // hall, its flights and lift (hotel local u>26.6, v<21) stand there and are seen from the store door.
          // West of that, to local u 22.4, it steps 1.5 m back, behind the gallery's timber at v 3.
          const cutE=lerp(ne,se,t), cutW=lerp(nw,sw,t), deepE=lerp(ne,se,t+19/length), deepW=lerp(nw,sw,t+19/length);
          const stepE=lerp(ne,se,t+1.5/length), stepW=lerp(nw,sw,t+1.5/length);
          const notched=[se,deepE,lerp(deepE,deepW,.1),lerp(stepE,stepW,.1),lerp(stepE,stepW,.164),lerp(cutE,cutW,.164),cutW,sw];
          const opts={mat:{tex:'concrete',color:0xd3cbbf},solid:false};
          if(t>0&&t<1) {
            try {
              K.prism(b.poly,b.minHeight||0,7,{...opts,top:false});
              K.prism(notched,7,16.5,{...opts,top:false,bottom:false});
              K.wall(cutE[0],cutE[1],deepE[0],deepE[1],7,16.5,{mat:opts.mat,thick:.02,solid:false}); // the notch's east side
              K.prism(south,16.5,Math.min(55,h),{...opts,top:h<=55?opts.mat:false});
              if(h>55)K.prism(b.poly,55,h,{...opts,bottom:false});
              continue;
            } catch(e) { console.warn('Shinsegae/JW LOD cut failed; keeping full mass',e); }
          }
        }
        try {
          const x = b.poly.reduce((sum,v) => sum + v[0], 0) / b.poly.length;
          const z = b.poly.reduce((sum,v) => sum + v[1], 0) / b.poly.length;
          const ground = relief(x,z);
          const base = b.minHeight || Math.min(0,...b.poly.map(v => relief(...v)-ground));
          K.withTerrainAnchor(x,z,() => {
            const authored=drawBlenderBuilding(K,b,0xffffff,'landmark');
            K.prism(b.poly,base,h,{mat:{tex:'concrete',color:0xd3cbbf},holes:b.holes,
              side:authored ? false : undefined,top:authored ? false : undefined,
              bottom:authored ? false : undefined,solid:AREA.lodSolid!==false});
          });
        } catch (e) { }
      }
    }
    // The hotel view does not draw the Shinsegae module, whose 2F–11F retail
    // apron stands on the northern part of the JW footprint (see the cut above).
    // Stand it as a plain block beside the 7F garden (floor 30.5m, store roof 55m);
    // the hotel's own 3F–6F rooms lie below the garden level.
    if (AREA.id === 'in:jwmarriott') {
      const b = (buildingsById.get(136986976) || [])[0];
      const expected=[[29.26,144.45],[-14.35,31.08],[-76.64,54.72],[-33.04,168.08]];
      if (b && Array.isArray(b.poly) && b.poly.length===4 && expected.every((p,i)=>Math.hypot(b.poly[i][0]-p[0],b.poly[i][1]-p[1])<.25)) {
        const [se,ne,nw,sw] = b.poly;
        const t=(145.3-84.7)/Math.hypot(sw[0]-nw[0],sw[1]-nw[1]);
        const lerp=(a,c)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];
        try { K.prism([ne,lerp(ne,se),lerp(nw,sw),nw],30.5,55,{mat:{tex:'concrete',color:0xd3cbbf},solid:false,bottom:false}); } catch (e) { console.warn('Shinsegae apron LOD failed',e); }
      }
    }
  }
  K._.setCurrent('ground');
  const drawGround = ([x0,z0,x1,z1]) => cutSurface(
    [[x0,z0],[x1,z0],[x1,z1],[x0,z1]], K._.groundHoles,
    piece => K.hpoly({tex:'concrete',color:0xc9c6bf},piece,-.04)
  );
  drawGround(osm.bbox);
  // The authored upstream shore continues past the north edge of the OSM
  // export. Water and the inlet use the same ground openings as physics.
  if (mods.some(({id}) => id === 'jamwon_hangang')) {
    const riverX=jamwonRiverExtension.map(p=>p[0]), riverZ=jamwonRiverExtension.map(p=>p[1]);
    drawGround([Math.min(...riverX),Math.min(...riverZ),
      Math.max(...riverX,META?.jamwon_hangang?.box?.[2] ?? 1500),osm.bbox[1]]);
  }
  mark('city'); progress(.8); await new Promise(r => setTimeout(r, 0));
  const streetArrival=AREA.id.startsWith('out:') && !SHOT;
  if (streetArrival) await K._.finalizeStreet();
  else K._.finalize();
  mark('finalize');
  const gl = renderer.getContext();
  // Phones and small-memory devices keep the room light volume at its former size.
  installElectricLighting(THREE,K,phys,streetLuminaires,gl.getParameter(gl.MAX_3D_TEXTURE_SIZE),LOW ? 10e6 : 24e6);
  const sunU = installRender(THREE, daylight.uniforms, reversed);
  K._.cull(6, 1.6, -125, true);
  const streetShade = exteriorTerrain && roadsInfo ? createStreetShade(THREE, K._, osm.buildings, LOW, osm.roads, sun) : null;
  const reStand = reModels.length ? reModelStandIns({ THREE, K, osm, scene, models: reModels, terrain: exteriorTerrain }) : new Map();
  const traffic = roadsInfo && Q.get('traffic') !== '0' ? createTraffic(K, roadsInfo, exteriorTerrain ? (LOW ? 400 : 560) : 180, AREA.box) : null;
  // People walk and shift their weight. Screenshots and automated test pages keep a
  // still crowd so pixel probes repeat; ?peds=1 forces it on, ?peds=0 off.
  const crowdMotion = Q.has('peds') ? Q.get('peds') !== '0' : !SHOT && !navigator.webdriver;
  const pickups = createPickups({ THREE, scene, notice: text => toast(text) });
  const pedestrians = crowdMotion ? createPedestrians({ THREE, scene, phys, osm, sun: !LOW && streetShade?.sun, onDown: pickups.drop, count: LOW ? 50 : 120, relief }) : null;

  // ---- virtual doors: every way into another page is a visible door with a sign (js/places/_meta.json entrances/junctions) ----
  // Walking through one reloads straight into the page behind it (no waiting). Outdoors: a door at every building entrance
  // ("<building> 들어가기"); inside a building: doors out ("밖으로 · <district>") and into the buildings its corridors lead to.
  const portals = [];
  const walkDoors=K._.interactables.filter(it=>it.crossed && it.to);
  if (META && AREA.id !== 'all') {
    const OWNP = AREA.id.startsWith('in:') ? new Set(AREA.id.slice(3).split('+')) : null;
    const add = (x, z, y, w, nx, nz, target, label, key, authoredDoor=false) => portals.push({ x, z, y, w, nx, nz, tx: -nz, tz: nx, target, label, key, authoredDoor });
    for (const [mid, v] of Object.entries(META)) {
      if (OUTDOOR.has(mid)) continue;
      const inArea = !OWNP && AREA.box && v.box && !(v.box[2] < AREA.box[0] - 150 || v.box[0] > AREA.box[2] + 150 || v.box[3] < AREA.box[1] - 150 || v.box[1] > AREA.box[3] + 150);
      // Junctions first: where a link is also recorded as an entrance, the sign goes on the junction's door at the mouth.
      if (OWNP && OWNP.has(mid)) for (const j of v.junctions || []) { // corridors to the next building
        if (OWNP.has(j.other) || j.nx == null) continue;
        const link = JUNCTIONS.find(link => link.id === j.id);
        const width = link?.width || 7;
        add(j.x, j.z, j.y, width, j.nx, j.nz, areaIdAt({ place: j.other }, j.x, j.y, j.z), `${META[j.other]?.name || j.other} 가기`, `${j.other}/${j.y < -2 ? 'B1' : '1F'}`,link?.authoredDoor);
      }
      for (const e of v.entrances || []) {
        // Some same-floor connections are also recorded as street-level entrances.
        // Both sides already exist in the same scene, including when viewed outdoors.
        if (e.other && areaIdAt({ place: e.other }, e.x, e.y, e.z) === areaIdAt({ place: mid }, 0, 0, 0)) continue;
        if (OWNP && OWNP.has(mid)) { // a door out of this building: walking along +n leaves
          const tgt = e.other ? areaIdAt({ place: e.other }, e.x, e.y, e.z) : 'out:' + districtAt(e.x + e.nx * 3, e.z + e.nz * 3).id;
          if (tgt === AREA.id) continue;
          add(e.x, e.z, e.y, e.w, e.nx, e.nz, tgt, e.other ? `${META[e.other]?.name || e.other} 가기` : `밖으로 · ${areaName(tgt, META)}`, `${e.other || 'street'}/1F`, e.authoredDoor);
        } else if (!OWNP && inArea) { // outdoors: a door into this building (walking against n enters)
          add(e.x, e.z, e.y, e.w, -e.nx, -e.nz, areaIdAt({ place: mid }, 0, 0, 0), `${v.name} 들어가기`, `${mid}/1F`, e.authoredDoor);
        }
      }
    }
    // the visible door: thin glowing frame, a light curtain and a sign above (one sign per 18 m cluster of doors to the same place)
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.85, fog: false });
    // Thin portal planes have one visible face at each pixel.
    const curtainMat = new THREE.MeshBasicMaterial({ color: 0x6fc3ff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
    const signed = [];
    for (const p of portals) {
      if(p.authoredDoor)continue;
      const g = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = Math.atan2(p.tx, p.tz) - Math.PI / 2;
      const h = 2.7, w = Math.min(p.w, 12);
      const bar = (bw, bh, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.06), frameMat); m.position.set(x, y, 0); g.add(m); };
      bar(0.07, h, -w / 2, h / 2); bar(0.07, h, w / 2, h / 2); bar(w, 0.07, 0, h);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(w, h), curtainMat); c.position.y = h / 2; g.add(c);
      if (!signed.some(s => s.label === p.label && Math.abs(s.y - p.y) < 2.5 && Math.hypot(s.x - p.x, s.z - p.z) < 18)) {
        signed.push(p);
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 112; const cx = cv.getContext('2d');
        cx.fillStyle = 'rgba(16,40,70,0.88)'; cx.beginPath(); cx.roundRect ? cx.roundRect(4, 4, 504, 104, 22) : cx.rect(4, 4, 504, 104); cx.fill();
        cx.fillStyle = '#fff'; cx.font = `700 44px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(p.label + ' ▸', 256, 58, 480);
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, forceSinglePass: true }));
        sm.position.set(0, h - 0.5, 0.45); g.add(sm); // inside the top of the frame, a little toward the side you approach from
      }
      g.renderOrder = 3; scene.add(g); p.mesh = g;
    }
  }
  // walked through a door this frame? (segment from the last position crosses the door line, inside its width/height)
  function portalCheck(startX, startZ) {
    if (performance.now() - bootT <= 2500) return;
    const P = { x: player.x, y: player.y, z: player.z };
    for (const p of portals) {
      if (Math.abs(P.y - p.y) > 3.5) continue;
      const a = (startX - p.x) * p.nx + (startZ - p.z) * p.nz, b = (P.x - p.x) * p.nx + (P.z - p.z) * p.nz;
      if (!(a < 0 && b >= 0)) continue; // must cross along the door's direction (into the next page)
      const t = a / (a - b), cx = startX + (P.x - startX) * t, cz = startZ + (P.z - startZ) * t;
      if (Math.abs((cx - p.x) * p.tx + (cz - p.z) * p.tz) > p.w / 2 + 0.4) continue;
      reloadAt(p.key, P.x + p.nx * 1.5, P.y, P.z + p.nz * 1.5, player.yaw * 180 / Math.PI, areaName(p.target, META));
      return;
    }
  }
  // ---- 3D pins over the key places (outdoors only) ----
  const pins = [];
  if (!SHOT && (AREA.id === 'all' || AREA.id.startsWith('out:'))) {
    for (const L of LANDMARKS) {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const cx = cv.getContext('2d');
      cx.font = `700 46px ${FONT}`; const tw = Math.min(470, cx.measureText(L.name).width + 60);
      cx.fillStyle = L.color || '#2a5d9f'; cx.beginPath(); cx.roundRect ? cx.roundRect(256 - tw / 2, 6, tw, 84, 20) : cx.rect(256 - tw / 2, 6, tw, 84); cx.fill();
      cx.beginPath(); cx.moveTo(240, 88); cx.lineTo(272, 88); cx.lineTo(256, 118); cx.closePath(); cx.fill();
      cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(L.name, 256, 50, 450);
      if (L.sub) { cx.font = `500 30px ${FONT}`; cx.fillStyle = '#20303a'; cx.fillText(L.sub, 256, 140, 470); }
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, fog: false, transparent: true }));
      const [x, y, z] = L.roofPin ?? [L.x, L.y ?? 10, L.z];
      sp.position.set(x, y + 6, z); sp.renderOrder = 10; scene.add(sp); pins.push({ L, sp });
    }
  }
  function pinUpdate() {
    if (!pins.length) return;
    const indoor = player.y < -2 || (currentZone && currentZone.place && !OUTDOOR.has(currentZone.place) && phys.ceilingAbove(player.x, player.z, player.y + 0.5, player.y + 12) < Infinity);
    for (const { L, sp } of pins) {
      const d = Math.hypot(L.x - player.x, L.z - player.z);
      sp.visible = !response.down && !indoor && d > 30 && d < 1600;
      const s = Math.max(10, Math.min(170, d * 0.11)); sp.scale.set(s, s * 160 / 512, 1); // ~6° wide: readable at any distance
    }
  }

  // ---- player ----
  const player = createPlayer(phys, { respawn: { x: 6, y: 0, z: -125, yaw: 0 } });
  const spawns = K._.spawns;
  if (start) { player.x = start[0]; player.y = start[1]; player.z = start[2]; }
  else { const s0 = spawns.find(s => s.default) || { x: 6, y: 0, z: -125, yaw: Math.PI * 0.6 }; player.teleport(s0.x, s0.y, s0.z, s0.yaw); }
  if (Q.get('yaw')) player.yaw = +Q.get('yaw') * Math.PI / 180;
  if (Q.get('pitch')) player.pitch = +Q.get('pitch') * Math.PI / 180;

  // ---- driving (js/drive/): the parked cars by the terminal can be driven in the street districts ----
  // Driving 25 m past a district edge reloads the page at the next district with the car carried over
  // (sessionStorage gtw.car: its pose, speed and whether the player sits in it); buildings are not entered
  // by car. The bound (js/drive/world.js driveWorldOptions) only stops a car whose reload was refused.
  const driveBounds = AREA.box ? driveWorldOptions(osm, AREA.box).bounds : null;
  let carCarry = null;
  try { carCarry = JSON.parse(sessionStorage.getItem('gtw.car') || 'null'); } catch (e) { }
  // a car left with the player in it is only taken up again right after the reload that carried it
  if (carCarry?.driving && !(Date.now() - (carCarry.t || 0) < 120000)) carCarry.driving = false;
  const saveCar = () => { const c = drive?.snapshot(); if (c) try { sessionStorage.setItem('gtw.car', JSON.stringify({ ...c, t: Date.now() })); } catch (e) { } };
  // ---- weather (js/weather/) and sound (js/sound/): Y cycles 맑음/비/눈, K mutes, [ ] sets the volume.
  // The sound starts only inside the first key or pointer press (browsers allow audio after a gesture).
  // the weather picked with Y stays through area reloads in this tab (sessionStorage gtw.weather); ?weather= wins
  let keptWeather = null; try { keptWeather = sessionStorage.getItem('gtw.weather'); } catch (e) { }
  const weather = createWeatherSystem({ THREE, scene, ground: K._.ground, start: WEATHERS.includes(Q.get('weather')) ? Q.get('weather') : WEATHERS.includes(keptWeather) ? keptWeather : 'clear' });
  const sound = SHOT ? null : createCitySound();
  let shelter = 'open', coverAt = null;
  const coverRing = new Float32Array(8);
  const drive = (!SHOT || Q.has('drive')) && Q.get('drive') !== '0'
    ? createDriving({ THREE, scene, camera, phys, relief, player, osm, bounds: driveBounds, areaBox: AREA.box, areaId: AREA.id, parked: K._.parked, traffic, getResponse: () => response, carry: carCarry, notice: t => toast(t), audio: createEngineSound({ mixer: sound }), walkFov: camera.fov,
      onHit: e => { if (e.vehicle === drive?.car) sound?.hit(e.speed); if (e.tag === 'car' && !e.ref?.patrol && !drive.cars.includes(e.ref)) traffic?.hit(e.ref); } })
    : null;
  // (a touch's pointerdown is not a user activation in every browser: pointerup and touchend are, so a first tap starts it)
  if (sound) for (const type of ['keydown', 'pointerdown', 'pointerup', 'touchend']) addEventListener(type, () => sound.unlock(), true);
  if (drive) addEventListener('pagehide', () => {
    // Boarding and leaving save immediately. Respect an explicit session reset
    // between that save and navigation instead of resurrecting a cleared car.
    try { if (sessionStorage.getItem('gtw.car') !== null) saveCar(); } catch {}
  });

  // ---- HUD / input ----
  const keys = {};
  // A brief press can begin and end between render frames.
  let jumpPressed = false;
  const hud = $('hud'), hudZone = $('zone'), hudSub = $('zone-sub'), hudPrompt = $('prompt'), hudCoord = $('coord'), hudWeather = $('weather');
  function setWeather(name) {
    if (!weather.state.set(name)) return;
    try { sessionStorage.setItem('gtw.weather', name); } catch {}
    if (Q.has('weather')) {
      Q.delete('weather');
      const url = new URL(location.href); url.searchParams.delete('weather');
      history.replaceState(history.state, '', url);
    }
  }
  function updateText(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }
  // Keep the current name available to Settings even after it fades. A short
  // dwell on subsequent entries skips slivers of adjacent zones at doorways.
  let titleAnimation;
  function showPlace(name, sub) {
    if (hudZone.textContent === name && hudSub.textContent === sub) return;
    const first = !hudZone.textContent;
    updateText(hudZone, name);
    updateText(hudSub, sub);
    if (SHOT) return;
    titleAnimation?.cancel();
    const fade = matchMedia('(prefers-reduced-motion: reduce)').matches ? .01 : .18;
    titleAnimation = hud.animate([
      {opacity:0}, {opacity:1,offset:fade}, {opacity:1,offset:1-fade}, {opacity:0}
    ], {duration:3500,delay:first ? 0 : 350,easing:'ease-in-out'});
  }
  let liftMenuOpen = false, nearIt = null;
  // Walking and driving outside a retail area do not need the indoor merchandise lists.
  // Explicit sales desks and map product searches can request the same catalog in any area.
  const shoppingPlaces = new Set(['gotomall','shinsegae','jwmarriott','famille','centralcity','gyeongbu',
    'banpo_shoppingtown','hangang','gyeongbu_east','newcore','banwon','jamwon_hangang','lebon','onebailey']);
  let catalog, lookupShop, shoppingRequest, shoppingRetry = 0;
  function shoppingReady() {
    if (catalog) return true;
    if (!shoppingRequest && performance.now() >= shoppingRetry) {
      shoppingRequest = import('./shopping/catalog.js').then(module => {
        lookupShop = module.createShopLookup();
        catalog = module;
        map.refreshShopSearch();
      }).catch(error => {
        shoppingRetry = performance.now() + 15000;
        console.warn('상품 목록을 불러오지 못했습니다.', error);
      }).finally(() => { shoppingRequest = null; });
    }
    return false;
  }
  function shopAt(zone) {
    if (!zone || zone.shop === false) return null;
    if (!catalog && (zone.shop === true || shoppingPlaces.has(zone.place))) shoppingReady();
    return lookupShop?.(zone) ?? null;
  }
  const health = createHealth($('health'), $('stamina'), $('health-value'));
  const counter = createShopCounter(health);
  const guide = createShopGuide(counter);
  const menuIsOpen = () => liftMenuOpen || counter.active || guide.active || settings.active;
  // ---- leaving the area: reload at the new address with a loading screen ----
  let leaving = false, reloadTimer;
  function reloadAt(key, x, y, z, yawDeg, why, pitchDeg, basementPin) {
    if (leaving || SHOT || AREA.id === 'all') return false;
    // loop guard: never bounce between areas more than 4 times in 20 s
    let hist = []; try { hist = JSON.parse(sessionStorage.getItem('areaHops') || '[]').filter(t => Date.now() - t < 20000); } catch (e) { }
    if (hist.length >= 4) { toast('구역 이동을 잠시 멈췄어요 (반복 이동 감지)'); return false; }
    hist.push(Date.now()); try { sessionStorage.setItem('areaHops', JSON.stringify(hist)); } catch (e) { }
    leaving = true;
    saveCar();   // the car (and the player in it) goes along to the next page
    const enc = '#/' + key.split('/').map(encodeURIComponent).join('/');
    const href = `${enc}?p=${x.toFixed(1)},${y.toFixed(1)},${z.toFixed(1)},${Math.round(((yawDeg % 360) + 360) % 360)}${Number.isFinite(pitchDeg) ? ',' + pitchDeg : ''}${basementPin ? '&basementPin=1' : ''}`;
    const lt = $('loading-text'); if (lt) lt.textContent = `${why} 불러오는 중…`; progress(0);
    $('loading').classList.remove('hidden'); document.exitPointerLock?.();
    history.pushState(null, '', location.pathname + location.search + href);
    reloadTimer = setTimeout(() => location.reload(), 60);
    return true;
  }
  function leaveArea(x, y, z, yaw, destination, pitchDeg, basementPin) {
    if (leaving) return true;
    if (AREA.id === 'all') return false;
    // A directory result can name a shop in a district whose floors are unloaded.
    const zn = destination ?? phys.zoneAt(x, (y ?? 0) + 0.1, z);
    const id = areaIdAt(zn, x, y ?? 0, z);
    if (id === AREA.id) return false;
    if (drive?.active) drive.leave();
    const key = zn && zn.place ? `${zn.place}/${zn.floor || '1F'}` : 'street';
    reloadAt(key, x, y ?? 0, z, yaw != null ? yaw * 180 / Math.PI : player.yaw * 180 / Math.PI, areaName(id, META), pitchDeg, basementPin);
    return true; // A remote destination cannot be placed on this scene's local floor.
  }
  let currentZone = null;
  if (SHOT) document.body.classList.add('shot');
  const canvas = renderer.domElement;
  const playable = () => !SHOT && !leaving && !menuIsOpen() && !map.isOpen() &&
    $('loading').classList.contains('hidden');
  const pointer = gamePointer(canvas, {
    playable,
    release: () => arcade.release(),
    onEscape: () => settings.open(),
    hint: () => toast('마우스 잠금이 제한돼요 · 화면을 클릭해 다시 시도 · Alt로 커서 이동', true),
    move(dx, dy) {
      if (response.down) return;
      if (drive?.active) return drive.mouseMove(dx, dy);
      if (arcade.mouseMove(dx, dy)) return;
      const sensitivity = view === 'gta' ? (arcade.scoped ? .00048 : .0024) : .0022;
      player.yaw -= dx * sensitivity;
      player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - dy * sensitivity));
    },
  });
  const map = createMap({ THREE, K, osm, onClose: moved => settings.mapClosed(moved), player, phys, spawns, places: placeInfo, directory: META, shopAt, prepareShopSearch:shoppingReady, container: $('app'), zoneAt: () => currentZone, leaveArea, notice: toast, openLandmark: landmark => route.openLandmark(landmark) });
  const settings = createSettings({
    health,
    daylight, weather, sound, setTimeMode, setWeather, map, refreshKeys,
    getMode: () => pendingMode ?? (player.fly ? 'explore' : String(view)), setMode: setView,
    pause() {
      pointer.stop(); response.silence();
      resetTouch(); releaseKeys();
      $('help').classList.add('hidden');
      $('toast').classList.remove('show');
    },
    resume(e) {
      // Exclude the pause from the adaptive resolution sample.
      frames = 0;
      fpsT0 = performance.now();
      pointer.start(e);
    },
  });
  // The bottom hints never gate input. Mouse capture still needs a real gesture.
  const hideHints = () => $('start').classList.add('hidden');
  const lookAround = e => { hideHints(); pointer.start(e); };
  canvas.addEventListener('click', hideHints);
  $('start').addEventListener('click', lookAround);
  $('start-explore').addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    setView('explore');
    lookAround(e);
  });
  addEventListener('keydown', e => {
    const editing = e.target.matches?.('input, select');
    if (keyIs('settings', e) && (settings.active || (!editing && playable()))) {
      e.preventDefault();
      if (!e.repeat) {
        if (settings.active) settings.close(e);
        else settings.open();
      }
      return;
    }
    if (settings.active || editing || counter.active || guide.active || response.down || map.isOpen()) return;
    if (playable()) {
      if (!e.repeat && MOVE_CODES.has(e.code)) hideHints();
      const crouching = !player.fly && !drive?.active && !boarding && keyHeld('crouch', keys);
      if (keyIs('crouch', e) || keyIs('jump', e) ||
          ((e.ctrlKey || e.metaKey) && crouching && MOVE_CODES.has(e.code))) e.preventDefault();
      if (!e.repeat && keyIs('jump', e) && !player.fly && !drive?.active && !boarding) jumpPressed = true;
    }
    keys[e.code] = true;
    if (liftMenuOpen) { if (keyIs('floor', e)) pickFloorByKey(e.code); if (keyIs('menuClose', e)) closeMenu(); return; }
    if (arcade.press(e)) return;
    // F is only the car (in and out); flying is G (js/keys.js has every key)
    if (keyIs('car', e)) { if (!e.repeat) pressCar(true); return; }
    if (drive?.active && (keyIs('interact', e) || keyIs('respawn', e) || keyIs('fly', e))) return;
    if (keyIs('fly', e) && !e.repeat && !boarding) toggleFly();
    if (keyIs('interact', e) && !e.repeat && nearIt) use(nearIt);
    if (keyIs('map', e)) { map.toggle(); if (map.isOpen()) document.exitPointerLock?.(); }
    if (keyIs('live', e) && !e.repeat) setTimeMode('live');
    else if (keyIs('night', e) && !e.repeat) setNight(!daylight.state.night);
    if (keyIs('help', e)) $('help').classList.toggle('hidden');
    if (keyIs('weather', e) && !e.repeat) {
      setWeather(WEATHERS[(WEATHERS.indexOf(weather.state.name) + 1) % WEATHERS.length]);
      toast('날씨 · ' + weather.state.label);
    }
    if (keyIs('mute', e) && !e.repeat && sound) toast(sound.toggleMute() ? `소리 끔 (${keyLabel('mute')} 켜기)` : `소리 켬 · 음량 ${Math.round(sound.volume * 100)}%`);
    if (keyIs('view', e) && !e.repeat) cycleView();
    if ((keyIs('volDown', e) || keyIs('volUp', e)) && sound) toast(`음량 ${Math.round(sound.setVolume(sound.volume + (keyIs('volUp', e) ? 0.1 : -0.1)) * 100)}%`);
    if (keyIs('respawn', e)) { const r = player.respawn; player.teleport(r.x, r.y, r.z, r.yaw); }
  });
  // F (or the touch 차 button): get in beside a car (in third person the character walks to the door first), get out
  // when driving. Away from any car it only says so (F flew before G did).
  function pressCar(hint) {
    if (boarding || response.down) return;
    if (startBoarding() || drive?.pressF()) return;
    if (hint) toast(`${keyLabel('car')}는 차 옆에서 타기예요 · 비행 모드는 ${keyLabel('fly')}`);
  }
  function toggleFly() {
    if (response.down) return;
    setView(player.fly ? previousView : 'explore');
  }
  addEventListener('keyup', e => releaseKey(keys, e));
  function toast(t, pointerHint = false) { const el = $('toast'); el.classList.toggle('pointer-hint',pointerHint); el.textContent = t; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 1800); }
  window.__toast = toast;
  // The visible left pad moves; a separate finger anywhere outside UI looks.
  const touch = { mx: 0, mz: 0, id: null, lookId: null, lx: 0, ly: 0 };
  const stick = $('stick'), knob = $('knob');
  function resetPad() {
    touch.id = null; touch.mx = touch.mz = 0;
    knob.style.transform = ''; stick.classList.remove('on');
  }
  function resetTouch() { resetPad(); touch.lookId = null; }
  function movePad(t) {
    const rect = stick.getBoundingClientRect();
    const dx = t.clientX - (rect.left + rect.width / 2), dy = t.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy), radius = rect.width * .30;
    const reach = Math.min(distance, radius), scale = distance ? reach / distance : 0;
    knob.style.transform = `translate(${dx * scale}px,${dy * scale}px)`;
    // A small dead zone lets a resting thumb stay still.
    const strength = Math.max(0, (reach - radius * .10) / (radius * .90));
    touch.mx = distance ? dx / distance * strength : 0;
    touch.mz = distance ? dy / distance * strength : 0;
  }
  addEventListener('touchstart', e => {
    if (!playable()) return;
    for (const t of e.changedTouches) {
      if (t.target.closest?.('#stick')) {
        hideHints();
        if (touch.id === null) { touch.id = t.identifier; stick.classList.add('on'); movePad(t); }
        continue;
      }
      if (t.target.closest?.('button,select,#map-full,#elev,#controls,.gt-mini')) continue;
      hideHints();
      if (touch.lookId === null) { touch.lookId = t.identifier; touch.lx = t.clientX; touch.ly = t.clientY; }
    }
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (menuIsOpen() || map.isOpen()) { resetTouch(); return; }
    for (const t of e.changedTouches) {
      if (t.identifier === touch.id) movePad(t);
      if (t.identifier === touch.lookId) { player.yaw -= (t.clientX - touch.lx) * 0.005; player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - (t.clientY - touch.ly) * 0.005)); touch.lx = t.clientX; touch.ly = t.clientY; }
    }
  }, { passive: true });
  function endTouches(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === touch.id) resetPad();
      if (t.identifier === touch.lookId) touch.lookId = null;
    }
  }
  addEventListener('touchend', endTouches, { passive: true });
  addEventListener('touchcancel', endTouches, { passive: true });
  // a key held while the window loses focus never sends its keyup: drop every held key (a car would keep accelerating)
  const releaseKeys = () => { jumpPressed = false; for (const k in keys) keys[k] = false; };
  addEventListener('blur', () => { resetTouch(); releaseKeys(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { resetTouch(); releaseKeys(); } });
  $('btn-use').addEventListener('click', () => nearIt && use(nearIt));
  $('btn-map').addEventListener('click', () => { resetTouch(); map.toggle(); });
  $('btn-run').addEventListener('click', () => { touch.run = !touch.run; $('btn-run').classList.toggle('on', touch.run); });
  $('btn-fly').addEventListener('click', () => { if (!drive?.active && !boarding) toggleFly(); });
  $('btn-car').addEventListener('click', () => pressCar(false));
  $('btn-view').addEventListener('click', () => cycleView());   // V: first / third person

  // elevator / interact menu
  function use(it) {
    if (menuIsOpen() || map.isOpen() || drive?.active || boarding) return;
    if (it.placedItem) return placements.collect(it.id);
    if (it.shopDirectory) {
      resetTouch(); releaseKeys();
      guide.open(catalog.gotoDirectoryEntries);
      return;
    }
    if (it.shop) {
      const merchant = it.merchant ?? catalog?.findMerchant(it.shop, it.place, it.floor ?? currentZone?.floor);
      if (!merchant) return;
      resetTouch(); releaseKeys();
      counter.open(merchant, it.zone ?? {name:it.shop, place:it.place, floor:it.floor ?? currentZone?.floor});
      return;
    }
    if (it.elevator) return openMenu(it.elevator);
    if (it.onUse) it.onUse(player, K);
  }
  let menuEl = null;
  function openMenu(el) {
    liftMenuOpen = true; menuEl = el; resetTouch(); document.exitPointerLock?.();
    const box = $('elev'); box.innerHTML = `<div class="elev-title">${el.name}</div>`;
    const list = document.createElement('div'); list.className = 'elev-list';
    [...el.floors].sort((a, b) => b.y - a.y).forEach((f, i) => {
      const b = document.createElement('button'); b.innerHTML = `<b>${f.label}</b><span>${f.name || ''}</span>`;
      if (Math.abs(f.y - player.y) < 1.2) b.classList.add('here');
      b.onclick = () => { goFloor(f); }; list.appendChild(b);
    });
    box.appendChild(list); const c = document.createElement('button'); c.className = 'elev-close'; c.textContent = `닫기 (${keyLabel('menuClose')})`; c.onclick = closeMenu; box.appendChild(c);
    box.classList.remove('hidden');
  }
  function goFloor(f) { player.teleport(menuEl.x + (f.dx || 0), f.y + 0.05, menuEl.z + (f.dz || 0), player.yaw); closeMenu(); toast(`${menuEl.name} · ${f.label} ${f.name || ''}`); }
  function pickFloorByKey(code) { const n = code.slice(-1); const f = menuEl.floors.find(f => f.label.replace(/[^0-9B]/g, '') === n || f.label === n + 'F' || f.label === n + '층'); if (f) goFloor(f); }
  function closeMenu() { liftMenuOpen = false; $('elev').classList.add('hidden'); }

  // ---- loop ----
  // ---- routes: every room/floor has its own address (#/place/floor?p=x,y,z,yaw) ----
  // Walking into another place/floor pushes a history entry (so Back returns to the previous room); the position
  // inside the room is kept up to date with replaceState. Opening an address goes straight to that spot, or to
  // the first spawn of that room when it has no position.
  const route = (() => {
    const keyOf = zn => zn && zn.place && zn.place !== 'streets' ? `${zn.place}/${zn.floor || '1F'}` : (player.y < -2 ? 'underground' : 'street');
    let cur = null, pending = null, since = 0, lastWrite = 0, applying = false;
    const enc = k => '#/' + k.split('/').map(encodeURIComponent).join('/');
    const href = k => `${enc(k)}?p=${player.x.toFixed(1)},${player.y.toFixed(1)},${player.z.toFixed(1)},${Math.round(((player.yaw * 180 / Math.PI) % 360 + 360) % 360)}${Math.abs(player.pitch) >= Math.PI / 360 ? ',' + Math.round(player.pitch * 180 / Math.PI) : ''}`;
    function parse(h) {
      const m = /^#\/([^?]*)(?:\?(.*))?$/.exec(h || ''); if (!m) return null;
      const key = m[1].split('/').map(decodeURIComponent).join('/'), q = new URLSearchParams(m[2] || ''), p = q.get('p');
      return { key, destination:q.get('destination'), basementPin:q.get('basementPin') === '1', pos: p ? p.split(',').map(Number) : null };
    }
    function go(r) {
      if (!r) return false;
      applying = true; setTimeout(() => { applying = false; }, 800);
      if (r.pos && r.pos.length >= 3 && r.pos.every(Number.isFinite)) {
        let [x, y, z] = r.pos;
        // A remotely selected OSM basement pin is checked in the scene that owns its floor.
        if (r.basementPin) {
          const spot = map.basementLanding(x, y, z);
          if (!spot) { toast('이 지점 주변에 걸을 수 있는 바닥이 없어요.'); return false; }
          ({x, y, z} = spot);
        }
        player.teleport(x, y, z, r.pos[3] != null ? r.pos[3] * Math.PI / 180 : player.yaw);
        if (r.basementPin) player.y = y;
        if (r.pos.length === 5) player.pitch = Math.max(-1.5, Math.min(1.5, r.pos[4] * Math.PI / 180));
        return true;
      }
      const [addressPlace, floor] = r.key.split('/');
      const place = META?.[addressPlace]?.floorAliases?.[floor] ?? addressPlace;
      const entrance = r.destination && spawns.find(s => s.place === place &&
        s.floor === floor && s.destinationId === r.destination);
      const firstSpawn = spawns.find(s => s.place === place);
      let landingFloor = floor;
      if (!floor && firstSpawn && phys.zoneAt(firstSpawn.x, (firstSpawn.y ?? 0) + .1, firstSpawn.z)?.place !== place) {
        landingFloor = LANDMARKS.find(l => l.place === place && l.arrivalFloor)?.arrivalFloor;
      }
      const sp = entrance || (landingFloor && floorArrival(phys, K._, player, place, landingFloor)) || firstSpawn;
      if (sp) { player.teleport(sp.x, sp.y ?? 0, sp.z, sp.yaw); return true; }
      return false;
    }
    addEventListener('popstate', () => {
      clearTimeout(reloadTimer);
      const r = parse(location.hash);
      if (META && AREA.id !== 'all' && areaIdForKey(r?.key, r?.pos, META) !== AREA.id) {
        leaving = true;
        location.reload();
        return;
      }
      if (leaving) $('loading').classList.add('hidden');
      leaving = false;
      go(r);
    });
    return {
      openLandmark(landmark) {
        if (!META?.[landmark.place]) return false;
        const key = landmark.place + '/' + landmark.arrivalFloor;
        const hash = enc(key) + (landmark.destinationId ? '?destination=' + encodeURIComponent(landmark.destinationId) : '');
        if (AREA.id !== 'all' && areaIdForKey(key, null, META) !== AREA.id) {
          leaving = true;
          history.pushState(null, '', hash);
          location.reload();
          return true;
        }
        if (!go({key, destination:landmark.destinationId})) return false;
        history.pushState(null, '', hash);
        return true;
      },
      start() { const r = parse(location.hash); if (r && !start) go(r); },
      update(zn) {
        const now = performance.now(), k = keyOf(zn);
        if (k !== (pending ?? cur)) { pending = k; since = now; }
        if (pending && now - since > 600) {
          const first = cur === null; cur = pending; pending = null; lastWrite = now;
          if (!SHOT) { if (first || applying) history.replaceState(null, '', href(cur)); else history.pushState(null, '', href(cur)); }
        } else if (cur && now - lastWrite > 2000 && !SHOT) { lastWrite = now; history.replaceState(null, '', href(cur)); }
      },
    };
  })();
  route.start();
  drive?.resume();
  camera.position.set(player.x, player.y + player.eye + relief(player.x, player.z), player.z);
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
  K._.ensureDetail(player.x, player.y + player.eye, player.z, SHOT ? 45 : 24, Infinity, SHOT ? null : camera);
  createRender({ THREE, renderer, scene, camera, kit: K._, daylight, U: sunU, shade: streetShade, reversed,
    // height above the eye of the overhead light plane: just under the ceiling, 0 under the open sky
    roof: () => { const zn = phys.zoneAt(player.x, player.y + .1, player.z); if (!zn?.place || zn.place === 'city' || OUTDOOR.has(zn.place)) return 0;
      const top = phys.ceilingAbove(player.x, player.z, player.y + .5, player.y + 15) - player.y - player.eye; return Number.isFinite(top) ? Math.max(.3, Math.min(1.15, top - .2)) : 0; } });
  if (OPUS) window.__lab.set({ shadow: 1, sun: 2.6, sky: .7, tone: 'neutral', ao: LOW ? 0 : 1, samples: LOW ? 0 : 4, room: 1, surf: 1 });
  const clock = new THREE.Clock(); let t = 0, frames = 0, fpsT0 = performance.now(), fps = 0;
  let signsGo = false;
  const scratch = document.createElement('canvas'), sctx = scratch.getContext('2d');
  const mipPages = new Set();
  let mipTime = 0;
  function uploadSignRects(jobs) {
    const byPage = new Map();
    for (const j of jobs) { if (!byPage.has(j.r.page)) byPage.set(j.r.page, []); byPage.get(j.r.page).push(j); }
    for (const [page, list] of byPage) {
      const props = renderer.properties.get(page.t);
      if (!props.__webglTexture || page.t.version === 0 || page.t.needsUpdate) { page.t.needsUpdate = true; continue; } // not uploaded yet: full upload next render
      renderer.state.bindTexture(gl.TEXTURE_2D, props.__webglTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      const S = K._.atlas.SIZE;
      for (const j of list) {
        scratch.width = j.pw; scratch.height = j.ph; sctx.clearRect(0, 0, j.pw, j.ph);
        sctx.drawImage(page.c, j.r.x, j.r.y, j.pw, j.ph, 0, 0, j.pw, j.ph);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, j.r.x, S - j.r.y - j.ph, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
      }
      mipPages.add(page);
    }
    const now = performance.now();
    if (now-mipTime >= 150 || !K._.atlas.pending()) {
      for (const page of mipPages) {
        renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(page.t).__webglTexture);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      mipPages.clear();
      mipTime = now;
    }
  }
  // Dynamic resolution: drop the pixel ratio while the frame rate is low, raise it again when there is headroom.
  // Skipped for screenshots, ?fixedres, and while the tab is hidden (browsers throttle hidden tabs to ~1 fps).
  function adaptResolution(f) {
    if (SHOT || Q.has('fixedres') || document.hidden || f < 3) return;
    let np = pixelRatio;
    if (f < 40) np = Math.max(0.5, pixelRatio * (f < 25 ? 0.75 : 0.88));
    else if (f > 57 && pixelRatio < MAX_PR) np = Math.min(MAX_PR, pixelRatio * 1.08);
    if (Math.abs(np - pixelRatio) > 0.01) { pixelRatio = np; renderer.setPixelRatio(pixelRatio); }
  }
  // Walked into another area? Only on a clear move, never while brushing past a door, an arcade or a plaza edge:
  //  - into a building: standing under a roof, at least 3.5 m deep inside that building's zones (8 points around you
  //    all belong to it), for 1.2 s;
  //  - out of the building this page shows: at least 3 m away from all of its zones, for 1 s;
  //  - into another outdoor district: 25 m past the district edge.
  // Floors of the same building never reload (elevators, stairs and escalators stay inside the page).
  let areaPending = null, areaSince = 0; const bootT = performance.now();
  const OWN = AREA.id.startsWith('in:') ? new Set(AREA.id.slice(3).split('+')) : null;
  const bldgAt = (x, y, z) => { const zn = phys.zoneAt(x, y + 0.1, z); return zn && zn.place && zn.place !== 'city' && !OUTDOOR.has(zn.place) ? zn.place : null; };
  const ring = (x, y, z, r, test) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (!test(bldgAt(x + Math.cos(a) * r, y, z + Math.sin(a) * r))) return false; } return test(bldgAt(x, y, z)); };
  const sameArea = (a, b) => a && b && areaIdAt({ place: a }, 0, 0, 0) === areaIdAt({ place: b }, 0, 0, 0);
  function wantedArea(zn) {
    const x = player.x, y = player.y, z = player.z, here = bldgAt(x, y, z);
    if (OWN) { // inside a building page: stay unless clearly out of it
      if (here && OWN.has(here)) return AREA.id;
      if (!ring(x, y, z, 3, p => !p || !OWN.has(p))) return AREA.id;
      if (here && ring(x, y, z, 3.5, p => sameArea(p, here)) && phys.ceilingAbove(x, z, y + 0.5, y + 15) < Infinity) return areaIdAt({ place: here }, x, y, z);
      return 'out:' + districtAt(x, z).id;
    }
    if (here && ring(x, y, z, 3.5, p => sameArea(p, here)) && phys.ceilingAbove(x, z, y + 0.5, y + 15) < Infinity) return areaIdAt({ place: here }, x, y, z);
    const d = districtAt(x, z);
    if ('out:' + d.id !== AREA.id && districtAt(x + 25, z).id === d.id && districtAt(x - 25, z).id === d.id && districtAt(x, z + 25).id === d.id && districtAt(x, z - 25).id === d.id) return 'out:' + d.id;
    return AREA.id;
  }
  function areaWatch(zn) {
    if (AREA.id === 'all' || leaving || menuIsOpen() || performance.now() - bootT < 2000) return;
    const id = wantedArea(zn);
    if (id === AREA.id) { areaPending = null; return; }
    if (id !== areaPending) { areaPending = id; areaSince = performance.now(); return; }
    if (performance.now() - areaSince < (id.startsWith('in:') ? 1200 : 1000)) return;
    const key = zn && zn.place ? `${zn.place}/${zn.floor || '1F'}` : (player.y < -2 ? 'underground' : 'street');
    reloadAt(key, player.x, player.y, player.z, player.yaw * 180 / Math.PI, areaName(id, META));
  }
  // While the avatar loads, or when there isn't room for the camera boom,
  // keep the eye-height camera available. Exploration never needs the avatar.
  let view = 1, boarding = null, avatarPin = null, camBlend = null;
  const tpCC = makeCamCollide(phys, relief), tpPivot = new THREE.Vector3(), tpDir = new THREE.Vector3(), tpPos = new THREE.Vector3();
  const WALK_RUN = player.run;
  // a respawn (R), a map jump or a floor pick on the way to the door calls the walk off (otherwise it would go on
  // from wherever the player was put and end at the door, in the car)
  const cancelBoarding = () => { boarding = null; avatarPin = null; };
  const placements = createPlacements({ THREE, scene, phys, player, relief, notice: toast,
    area: AREA.id.startsWith('in:') ? AREA.id : 'out', areaName: AREA_NAME,
    onFoot: () => !drive?.active && !boarding });
  const canAct = () => view === 'gta' && !player.fly && !boarding && !drive?.active &&
    playable() && $('help').classList.contains('hidden');
  const response = createResponse({scene, health, isInterior: AREA.id.startsWith('in:'), driveSys: drive?.sys, player, camera, sound, phys, relief, osm, traffic, parked: pedCars,
    canStrike: canAct,
    onDown() {
      resetTouch(); releaseKeys(); cancelBoarding();
      arcade.reset(); arcade.step(0, avatar, false);
      avatar?.setAction(null);
      if (avatar?.loaded) {
        avatar.still();
        return collapseShot({ avatar, camera, player, relief, phys, boom: tpCC });
      }
    },
    location: () => [hudZone.textContent, daylight.state.clock].filter(Boolean).join(' · '),
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) response.silence(); });
  { const tp = player.teleport; player.teleport = (...a) => {
    cancelBoarding(); arcade.release(); response.reset();
    const result = tp(...a);
    if (view !== 1) {
      tpCC.reset(); camBlend = null;
      avatarFrame.face = player.yaw + Math.PI;
    }
    return result;
  }; }
  async function ensureAvatar() {
    if (avatar?.loaded) return true;
    avatarP ??= import('./character/index.js').then(async ({ createAvatar }) => {
      avatar = createAvatar({ THREE, scene, relief, floorAt: phys.support, sun });
      return avatar.load(getLook());
    }).catch(e => { console.warn('[character]', e); return false; });
    return avatarP;
  }
  const arcade = createArcade({ canvas, scene, camera, player, sound, pedestrians, traffic, relief, response,
    actionVehicle: () => view === 'gta' && drive?.active ? drive.car : null,
    parked: pedCars, sweep: tpCC.sweep, mouseActive: pointer.active,
    available: () => !response.down && canAct() });
  const cycleView = () => {
    if (!response.down) setView(view === 1 ? 3 : view === 3 ? 'gta' : 1);
  };
  let modeRequest = 0, pendingMode = null, previousView = 3;
  async function setView(mode, initial = false) {
    mode = String(mode);
    if (!['1','3','explore','gta'].includes(mode)) return;
    const explore = mode === 'explore';
    const v = explore ? 1 : mode === 'gta' ? mode : Number(mode);
    const request = ++modeRequest;
    pendingMode = mode;
    if (v !== 1 && !avatar?.loaded) {
      if (!initial) toast('3인칭 캐릭터 불러오는 중…');
      const ok = await ensureAvatar();
      if (modeRequest !== request) return;
      if (!ok) {
        pendingMode = null;
        avatarP = null;
        toast('캐릭터를 불러오지 못했어요');
        return;
      }
    }
    pendingMode = null;
    if (explore && drive?.active) { drive.leave(); saveCar(); }
    if (v === 1) cancelBoarding();
    if (explore && !player.fly && !initial) previousView = view;
    if (!explore) previousView = v;
    if (player.fly !== explore) {
      player.fly = explore;
      player.vy = 0;
      player.surface = null;
      player.grounded = false;
      $('btn-fly').classList.toggle('on', explore);
    }
    if (view === 'gta' && v !== 'gta') { response.reset(); arcade.reset(); }
    arcade.release();
    view = v;
    if (!SHOT) {
      try { sessionStorage.setItem('gtw.view', mode); } catch {}
      // An explicit share link should not override a later menu choice on the next area reload.
      if (!initial && (Q.has('view') || Q.has('fly'))) {
        const url = new URL(location.href);
        url.searchParams.delete('fly');
        url.searchParams.set('view', mode);
        history.replaceState(history.state, '', url);
      }
    }
    player.run = view !== 1 ? 7 : WALK_RUN;
    if (view !== 1) {
      avatar.fadeTo(1, 0);
      tpCC.reset(); camBlend = null; avatarFrame.face = player.yaw + Math.PI;
    }
    if (initial) return;
    if (explore) toast(`맵 탐방 · 비행 모드 · ${keyLabel('up')} 상승 / ${keyLabel('down')} 하강 · ${keyLabel('fly')} 착지`);
    else if (view === 'gta') toast(`GTA 모드 · ${keyLabel('weapon')} 무기 선택 · ${keyLabel('aim')} 조준 · ${keyLabel('fire')} 발사`);
    else toast(view === 3 ? `3인칭 시점 · ${keyLabel('view')} GTA 모드` : `1인칭 시점 · ${keyLabel('view')} 3인칭`);
  }
  const TP_BOOM = 3.2, TP_SIDE = 0.45, TP_HEAD = 1.55;
  // the camera behind the character's right shoulder, looking where the walker looks; returns the boom length
  function thirdPersonCamera(dt, rig) {
    const boom = rig?.distance ?? TP_BOOM, side = rig?.side ?? TP_SIDE;
    const yaw = player.yaw, pitch = Math.max(-1.1, Math.min(0.85, player.pitch));
    const floor = player.y + relief(player.x, player.z);
    const head = (rig?.up ?? TP_HEAD) * (avatar?.scale ?? 1) - player.crouch * .46;   // (the pivot at the drawn character's shoulder height)
    tpPivot.set(player.x, floor + head, player.z);
    // back along the view, up as it pitches down, and a little to the right (right: (cos yaw, -sin yaw))
    tpDir.set(Math.sin(yaw) * Math.cos(pitch) * boom + Math.cos(yaw) * side, -Math.sin(pitch) * boom, Math.cos(yaw) * Math.cos(pitch) * boom - Math.sin(yaw) * side);
    const full = tpDir.length(); tpDir.multiplyScalar(1 / full);
    // looking up, the boom swings under the pivot: shortened so the camera stays 0.3 m above the floor
    const len = Math.min(tpCC.placeOutside(tpPivot, tpDir, full, 0.2, dt), tpDir.y < -1e-3 ? (head - 0.3) / -tpDir.y : Infinity);
    tpPos.copy(tpPivot).addScaledVector(tpDir, len);
    // just out of the car: from the chase camera to the shoulder in half a second
    if (camBlend) { camBlend.t += dt / 0.5; const k = Math.min(1, camBlend.t), e = k * k * (3 - 2 * k); tpPos.lerpVectors(camBlend.from, tpPos, e); if (k >= 1) camBlend = null; }
    tpPos.y = Math.max(tpPos.y, floor + 0.3);
    camera.position.copy(tpPos);
    // the view goes on up with the mouse past the boom's limit (down it stops with the boom: a view straight down
    // from over the shoulder loses the character at the frame's edge)
    camera.rotation.set(Math.max(-1.1, player.pitch + (rig?.kick ?? 0)), yaw, 0, 'YXZ');
    avatarFrame.boom = len;
    return len;
  }
  // F beside a car in third person: the character walks to the driver's door first, then gets in (and dissolves)
  function startBoarding() {
    if (view === 1 || !avatar?.loaded || !drive || drive.active || player.fly) return false;
    const car = drive.closest();
    if (!car) return false;
    // A traffic vehicle will have moved on before the walk to its door ends.
    if (car.trafficCar || car === response.availableCar && response.car.speed > 0) return drive.pressF(car);
    const door = drive.doorSpot(car);
    if (!door) return false;
    // round the car, not through it: from the other side or from beyond a bumper, by the corners of the nearer end
    const sh = Math.sin(car.heading), ch = Math.cos(car.heading), hl = car.spec.L / 2 + 0.7, hw = car.spec.W / 2 + 0.6;
    const local = (x, z) => { const dx = x - car.pos.x, dz = z - car.pos.z; return [dx * sh + dz * ch, dx * ch - dz * sh]; };
    const world = (a, c) => ({ x: car.pos.x + a * sh + c * ch, z: car.pos.z + a * ch - c * sh });
    const [pa, pc] = local(player.x, player.z), [, dc] = local(door.x, door.z), side = Math.sign(dc) || 1, end = Math.sign(pa) || -1;
    const path = [];
    if (Math.sign(pc) !== side) path.push(world(end * hl, Math.sign(pc || -side) * hw), world(end * hl, side * hw));
    else if (Math.abs(pa) > car.spec.L / 2) path.push(world(end * hl, side * hw));
    path.push(door);
    boarding = { car, t: 0, path, to: door, face: Math.atan2(car.pos.x - door.x, car.pos.z - door.z), at: { x: player.x, z: player.z } };
    return true;
  }
  const boardPos = { x: 0, z: 0 };
  function boardStep(dt) {
    const b = boarding; b.t += dt;
    // moved off the walk by something else (a teleport not seen by the wrapper): call it off
    if (Math.hypot(player.x - b.at.x, player.z - b.at.z) > 1) { cancelBoarding(); return; }
    let step = 2.6 * dt;
    while (b.path.length && b.t < 4) {
      const w = b.path[0], dx = w.x - player.x, dz = w.z - player.z, d = Math.hypot(dx, dz);
      if (d > step) {
        // the walls the walker hits (a stall, a post): blocked, the character gets in from here, as without the walk
        boardPos.x = player.x + dx / d * step; boardPos.z = player.z + dz / d * step;
        const wx = boardPos.x, wz = boardPos.z;
        phys.resolve(boardPos, player.r, player.y, player.y + player.height, player.step);
        if (Math.hypot(boardPos.x - wx, boardPos.z - wz) > 0.02) { b.path.length = 0; break; }
        player.x = wx; player.z = wz; b.at.x = wx; b.at.z = wz; return;
      }
      player.x = w.x; player.z = w.z; b.at.x = w.x; b.at.z = w.z; step -= d; b.path.shift();
    }

    // at the door: in, and the character dissolves where it stood
    avatarPin = { x: player.x, y: player.y, z: player.z, face: b.face };
    boarding = null;
    if (drive.pressF(b.car)) avatar.fadeTo(0, 0.35); else avatarPin = null;
  }
  let wasDriving = false, driverFigure = null;
  function avatarFrame(dt, driving, input, moveDt = dt) {
    if (!avatar?.loaded) return;
    avatar.group.rotation.z = 0;
    if (wasDriving && !driving && view !== 1) {   // just got out: appear at the door, facing the way the car faces
      avatarPin = null; avatar.fadeTo(0, 0); avatar.fadeTo(1, 0.4); avatar.still();
      avatarFrame.face = player.yaw + Math.PI; camBlend = { t: 0, from: camera.position.clone() };
      thirdPersonCamera(0);
    }
    wasDriving = driving;
    if (avatarPin && avatar.fade <= 0.001) avatarPin = null;
    // on foot and not getting in (a car left by R or the map in the frame it was got into): shown again
    if (!driving && !avatarPin && !drive?.active && avatar.fadeTarget < 1) avatar.fadeTo(1, 0.4);
    const at = avatarPin || player, near = (avatarFrame.boom ?? TP_BOOM) > 1;
    const intent = boarding ? 2.6 : Math.hypot(input.f, input.s) > 0.1 ? (input.run ? player.run : player.speed) : 0;
    // an escalator or moving walk carries the walker: that part of the motion is not walking (he stands and rides)
    const mv = !driving && !avatarPin && !boarding && player.grounded && player.surface?.move;
    const carry = mv ? (avatarFrame.carry ??= [0, 0]) : null;
    if (carry) { carry[0] = mv[0] * moveDt; carry[1] = mv[1] * moveDt; }
    avatar.update(dt, { x: at.x, y: at.y, z: at.z, intent, camera, moveDt, carry, visible: view !== 1 && !arcade.scoped && near && !player.fly && (!driving || !!avatarPin),
      surface: player.grounded && player.surface, look: getLook(),
      crouch: player.crouch, airborne: !player.grounded && !boarding && !driving && !player.fly, vy: player.vy,
      face: avatarPin ? avatarPin.face : boarding && boarding.path.length <= 1 && Math.hypot(boarding.to.x - player.x, boarding.to.z - player.z) < 0.3 ? boarding.face : avatarFrame.face, snap: avatarFrame.face !== undefined });
    avatarFrame.face = undefined;
  }
  const initialView = setView(startView, true);

  // ---- the city traffic reacts to the player (js/traffic-react.js): the player's cars, and the walker when
  // standing on the street level, are boxes the cars near the player stop for; the city cars near the player
  // are boxes the driven car collides with (a hit stops that car for a few seconds and it honks)
  const walkerBox = { x: 0, z: 0, sh: 0, ch: 1, hl: 0.35, hw: 0.35, speed: 0, ref: 'walker' }, nearBoxes = [];
  const carBoxes = [];
  function syncCarBoxes() {
    while (drive && carBoxes.length < drive.cars.length) {
      const ref = drive.cars[carBoxes.length];
      carBoxes.push({ ref, hl:ref.spec.L / 2, hw:ref.spec.W / 2 });
    }
  }
  const near = { x: 0, z: 0, boxes: nearBoxes };
  if (traffic) traffic.onHonk = (x, z) => sound?.horn(Math.hypot(x - camera.position.x, z - camera.position.z));
  function trafficNear() {
    syncCarBoxes();
    nearBoxes.length = 0; near.x = player.x; near.z = player.z;
    for (const b of carBoxes) {
      const v = b.ref; if (Math.abs(v.pos.y) > 2) continue;
      b.x = v.pos.x; b.z = v.pos.z; b.sh = Math.sin(v.heading); b.ch = Math.cos(v.heading); b.speed = Math.abs(v.speed);
      b.patience = v === drive.car ? 7 : 3;   // the car the player sits in may pull away any moment
      nearBoxes.push(b);
    }
    if (!drive?.active && !player.fly && Math.abs(player.y) < 1) { walkerBox.x = player.x; walkerBox.z = player.z; nearBoxes.push(walkerBox); }
    nearBoxes.push(...response.cars);
    return near;
  }
  // the player's cars for the pedestrians to step out of the way of (fwd: -1 while reversing)
  const pedCarList = [];
  function pedCars() {
    syncCarBoxes();
    pedCarList.length = 0;
    for (const b of carBoxes) {
      const v = b.ref; if (Math.abs(v.pos.y - player.y) > 2) continue;
      b.x = v.pos.x; b.z = v.pos.z; b.sh = Math.sin(v.heading); b.ch = Math.cos(v.heading); b.speed = Math.abs(v.speed); b.fwd = v.speed < -0.1 ? -1 : 1;
      pedCarList.push(b);
    }
    for (const b of response.cars) if (Math.abs(player.y - b.ref.pos.y) < 2) pedCarList.push(b);
    return pedCarList;
  }
  // Driving: only outdoor districts change (25 m past the edge, after 0.6 s), never into a building.
  let carWasActive = !!drive?.active;
  function driveAreaWatch() {
    if (!exteriorTerrain || AREA.id === 'all' || leaving || performance.now() - bootT < 2000) return;
    const x = player.x, z = player.z, d = districtAt(x, z), id = 'out:' + d.id;
    const clear = id !== AREA.id && [[25, 0], [-25, 0], [0, 25], [0, -25]].every(([a, b]) => districtAt(x + a, z + b).id === d.id);
    if (!clear) { areaPending = null; return; }
    if (id !== areaPending) { areaPending = id; areaSince = performance.now(); return; }
    if (performance.now() - areaSince < 600) return;
    reloadAt('street', x, player.y, z, player.yaw * 180 / Math.PI, areaName(id, META));
  }
  function updateEnvironment(dt, driving) {
    weather.update(dt, { shelter, camera, height: renderer.domElement.height, reach: coverRing });
    // after the weather: the sky reads this frame's weatherCloudiness / weatherHaze, not last frame's
    daylight.sync();
    streetShade?.update(camera.position, daylight.state, scene.userData.weatherCloudiness);
    if (streetShade?.real) { streetShade.sun.strength = 0; K._.ground.shade.uShadeArea.value.w = 0; }
    if (streetShade && shelter !== 'open') streetShade.sun.strength = 0;
    if (sound) {
      const W = weather.state;
      sound.update(dt, { rain: W.rain, snow: W.snow, wet: W.wet, shelter, inCar: driving });
      if (driving) sound.car(drive.car, { wet: W.wet, cover: W.cover });
    }
    updateText(hudWeather, `날씨 ${weather.state.label} · ${keyLabel('weather')}` + (sound?.muted ? ` · 소리 꺼짐 · ${keyLabel('mute')}` : ''));
  }
  function frame() {
    const elapsed = clock.getDelta() * (arcade.choosing ? .2 : 1);
    const dt = Math.min(elapsed, 0.05);
    // Preview the sky and precipitation, but freeze the player, traffic and game events.
    if (settings.active || counter.active || guide.active) {
      updateEnvironment(dt, !!drive?.active);
      if (settings.active) settings.update(dt);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
      return;
    }
    const slowDt = response.recovery(Math.min(elapsed, .25));
    if (response.down) {
      // Keep the street moving on the slower clock, without accepting gameplay input.
      t += slowDt;
      if (traffic) traffic.update(slowDt, camera, trafficNear());
      if (crowdMotion) visitorClock.value = t;
      pedestrians?.update(slowDt, player, camera, carBoxes.length || response.car ? pedCars() : null);
      weather.update(slowDt, { shelter, camera, height: renderer.domElement.height, reach: coverRing });
      K._.cull(player.x, player.y + player.eye, player.z, false, camera);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
      return;
    }
    t += dt;
    const input = {
      f: (keyHeld('forward', keys) ? 1 : 0) - (keyHeld('back', keys) ? 1 : 0) - touch.mz,
      s: (keyHeld('right', keys) ? 1 : 0) - (keyHeld('left', keys) ? 1 : 0) + touch.mx,
      crouch: !boarding && !drive?.active && !player.fly && keyHeld('crouch', keys),
      run: keyHeld('run', keys) || touch.run, jump: jumpPressed || keyHeld('jump', keys), up: keyHeld('up', keys), down: keyHeld('down', keys),
    };
    jumpPressed = false;
    if (input.crouch) input.run = false;
    if (menuIsOpen() || map.isOpen()) { resetTouch(); input.f = input.s = 0; input.jump = input.up = input.down = false; }
    // Low frame rates should not shorten every step. Keep collision and gravity
    // substeps small, and discard elapsed time after tab suspension or a long pause.
    const movementTime = elapsed > 0.5 ? dt : Math.min(elapsed, 0.15);
    const movementSteps = Math.max(1, Math.ceil(movementTime / 0.05));
    // Map arrivals and floor changes happen between frames. Only sweep the actual walking step.
    const startX = player.x, startZ = player.z;
    drive?.setGrip(weather.state.gripAt(shelter));   // a wet or snowy road (a roof keeps it dry)
    if (drive?.active) {
      const obstacles = pedCars().filter(box => box.ref !== drive.car);
      if (Math.abs(player.y) < 3 && traffic?.near) obstacles.push(...traffic.near);
      drive.sys.setDynamic(obstacles);
    } else drive?.sys.setDynamic(null);
    if (boarding) { input.f = input.s = 0; input.jump = input.up = false; }
    const driving = drive ? drive.update(movementTime, { f: input.f, s: input.s, hb: keyHeld('handbrake', keys) }) : false;
    const shoulder = arcade.step(dt, avatar, driving);
    let walkedThrough=false;
    if (!driving) {
      if (boarding) boardStep(dt);
      else for (let i = 0; i < movementSteps; i++) player.update(movementTime / movementSteps, input);
      drive?.keepOut();
      if(!boarding && !player.fly) for(const door of walkDoors){
        if(!door.crossed(startX,startZ,player)) continue;
        door.onUse(player,K);
        walkedThrough=true;
        break;
      }
      if (view !== 1 && avatar?.loaded && !arcade.scoped) thirdPersonCamera(dt, shoulder);
      else {
        camera.position.set(player.x, player.y + player.eye + relief(player.x, player.z), player.z);
        camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
      }
    }
    avatarFrame(dt, driving, input, boarding ? dt : movementTime);
    arcade.render(avatar);
    response.update(dt);
    // someone at the wheel once the character has dissolved at the door (js/drive/driver.js)
    if (driving) driverFigure ??= createDriverFigure(THREE);
    driverFigure?.update(driving ? drive.car : null, driving && !avatarPin, camera);
    daylight.sky.position.copy(camera.position);
    for (const f of K._.frameFns) { try { f(dt, t, player); } catch (e) { } }
    if (traffic) traffic.update(dt, camera, trafficNear());
    if (crowdMotion) visitorClock.value = t;
    pedestrians?.update(dt, player, camera, carBoxes.length || response.car ? pedCars() : null);
    pickups.update(dt, player);
    // zone + interactables
    currentZone = phys.zoneAt(player.x, player.y + 0.1, player.z);
    // Keep the destination hash until the scheduled area reload reads it.
    if (!leaving) route.update(currentZone);
    if (!driving) { areaWatch(currentZone); if(!walkedThrough) portalCheck(startX, startZ); }
    else driveAreaWatch();
    if (drive && drive.active !== carWasActive) { carWasActive = drive.active; saveCar(); }
    pinUpdate();
    // the weather around the viewer: nothing falls indoors or underground (player.y is the local storey height).
    // (Known limit: this is the walker's spot, not the third-person camera's, so at a door the camera a few metres
    // behind can be outside while the walker is in, and the rain goes for both.)
    shelter = shelterAt(phys, player.x, player.y, player.z, currentZone, OUTDOOR);
    // under a cover: the roof's outline round the viewer, measured again after a step of a metre or a new storey
    if (shelter === 'cover' && !(coverAt && Math.hypot(player.x - coverAt.x, player.z - coverAt.z) < 1 && Math.abs(player.y - coverAt.y) < 0.5)) {
      coverAt = { x: player.x, y: player.y, z: player.z }; coverReach(phys, player.x, player.y, player.z, coverRing);
    }
    updateEnvironment(dt, driving);
    reLive?.update(camera, performance.now());
    const zname = currentZone?.name || (player.y < -2 ? '지하' : districtAt(player.x, player.z).name);
    showPlace(zname + (currentZone?.floor ? ` · ${currentZone.floor}` : ''), currentZone?.sub || '');
    if (!driving && !boarding && playable() && !menuIsOpen() && !map.isOpen()) placements.update(movementTime);
    nearIt = !driving && !boarding ? placements.nearest() : null;
    let closest = nearIt ? 0 : Infinity;
    if (!driving) for (const it of K._.interactables) {
      const dx = it.x - player.x, dz = it.z - player.z;
      if (Math.abs(dx) >= it.r || Math.abs(dz) >= it.r) continue;
      const distance = dx*dx + dz*dz;
      if (distance >= it.r*it.r || distance >= closest || (it.y != null && Math.abs(it.y-player.y) >= 2.5)) continue;
      if ((it.shop || it.shopDirectory) && !shoppingReady()) continue;
      if (it.shopZone) {
        const contact = shopAt(it.shopZone);
        if (contact) { closest = distance; nearIt = contact; }
        continue;
      }
      if (it.shop && !catalog.findMerchant(it.shop, it.place, it.floor ?? currentZone?.floor)) continue;
      if (it.elevator && !it.elevator.floors.some(f => Math.abs(f.y-player.y) < 1.5)) continue;
      closest = distance; nearIt = it;
    }
    if (!driving && !boarding && !nearIt) nearIt = shopAt(currentZone);
    const carPrompt = drive?.prompt() || (driving ? `${drive.kmh().toFixed(0)} km/h` : '');
    const actionPrompt = nearIt ? `${keyLabel('interact')} · ${nearIt.label}` : '';
    updateText(hudPrompt, nearIt?.placedItem ? actionPrompt : carPrompt || actionPrompt);
    hudPrompt.classList.toggle('show', !!(carPrompt || nearIt));
    $('btn-use').classList.toggle('show', !!nearIt);
    $('btn-car').classList.toggle('show', !!(carPrompt || drive?.active));
    frames++; { const now = performance.now(); if (now - fpsT0 > 1000) { fps = frames * 1000 / (now - fpsT0); frames = 0; fpsT0 = now; adaptResolution(fps); } }
    if (!$('help').classList.contains('hidden')) updateText(hudCoord, `x ${player.x.toFixed(0)}  z ${player.z.toFixed(0)}  높이 ${(player.y + relief(player.x, player.z)).toFixed(1)}m  ${player.fly ? '✈ ' : ''}${driving ? `🚗 ${drive.kmh().toFixed(0)} km/h  ` : ''}${fps.toFixed(0)}fps${pixelRatio < Math.min(devicePixelRatio, 2) - 0.01 ? ` · 해상도 ${Math.round(pixelRatio / Math.min(devicePixelRatio, 2) * 100)}%` : ''}`);
    map.update(dt);
    // lazy floor detail near the camera (bounded per frame); screenshots paint new sign text immediately
    if (K._.ensureDetail(player.x, player.y + player.eye, player.z, SHOT ? 60 : 48, SHOT ? Infinity : 2, SHOT ? null : camera) && SHOT && K._.atlas.pending()) { K._.atlas.flushAll(); for (const p of K._.atlas.pages) p.t.needsUpdate = true; }
    K._.cull(player.x, player.y + player.eye, player.z, false, camera);
    // Bound both canvas work and GPU uploads while walking.
    if (signsGo && K._.atlas.pending()) uploadSignRects(K._.atlas.flush(1.5, player.x, player.z, 8));
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  // Noto Sans KR is served in unicode-range slices; load the slices for every character the signs use, otherwise
  // canvas text silently falls back to another font for glyphs whose slice is not loaded yet.
  const signFonts = fontsReady.then(() => { const txt = K._.atlas.chars(); return Promise.race([Promise.all(['400', '700'].map(w => document.fonts.load(`${w} 32px "Noto Sans KR"`, txt))), new Promise(r => setTimeout(r, 8000))]).catch(() => { }); }).then(() => mark('signFonts'));
  if (SHOT) { await signFonts; K._.atlas.flushAll(); for (const p of K._.atlas.pages) p.t.needsUpdate = true; }
  else signFonts.then(() => { signsGo = true; });
  // First upload and draw the visible room under the arrival screen. The next
  // presented frame is available for input without paying that upload cost.
  if (!SHOT) {
    if (streetArrival || AREA.id.startsWith('in:')) {
      progress(.92);
      K._.cull(player.x,player.y+player.eye,player.z,true,camera);
      await prepareArrivalView(THREE,renderer,scene,camera);
    }
    renderer.render(scene, camera);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }
  await initialView;
  $('loading').classList.add('hidden');
  mark('ready');
  const reLive = reModels.length ? loadReModels({THREE, scene, models:reModels, stand:reStand, renderer, terrain:exteriorTerrain}) : null;
  Object.assign(window.__world, { ready: true, area: AREA.id, wantedArea: () => wantedArea(phys.zoneAt(player.x, player.y + 0.1, player.z)), K, phys, player, camera, scene, renderer, map, places: placeInfo, stats: { ...K._.stats, phys: phys.stats, draw: () => renderer.info.render }, setNight, setTimeMode, daylight, drive, weather, sound, traffic, pedestrians, pickups, relief,
    placements, character: { arcade, response, get avatar() { return avatar; }, get view() { return view; }, get boarding() { return !!boarding; }, setView } });
  frame();
}
boot().catch(e => { fail('boot', e); status('오류: ' + e.message); });
