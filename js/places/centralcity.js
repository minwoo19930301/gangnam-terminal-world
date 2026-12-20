import {tableService} from './b1_meals.js';
import {counterDetails,tableDetails,stockShelves} from './terminal_goods.js';
import {honamPassages} from './honam_passages.js';
import {placeTerminalLanding} from '../../assets/models/central-terminal-landing/model.js';
import {liftPassage,walnutWalls} from '../../assets/models/house-lift-passage/layout.js';
import {detailModule} from '../detail-module.js';
import {registerHotelWalnut} from '../../assets/models/jw-arrival/walnut.js';
import {hanjungsunIsland} from '../../assets/models/hanjungsun/model.js';
import {courtBounds,pavingLevel} from '../../assets/models/central-plaza-granite/layout.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {placeSingleDetail} from '../../assets/models/interior-architecture/single-detail.js';
import {exteriorReliefEnabled, relief, surveyElevation} from '../banpo_relief.js';
import {foodHallSeats} from '../../assets/models/house-entry-gallery/lounge.js';
import {houseEntryGallery,houseEntryRamp} from '../../assets/models/house-entry-gallery/model.js';
import {restaurantFront} from '../../assets/models/sweet-arcade/restaurant-fronts.js';
import {sweetGardenSoffit} from '../../assets/models/sweet-garden-soffit/model.js';
import {cakeCounter} from '../../assets/models/sweet-cake-counters/model.js';
import {gate9MarketApproach,gate9Plan,terminalLiftLanding,terminalOrigin,terminalRotation as R,terminalPoint as P,sweetParkLocal as BPst} from './sweet-park-plan.js';
import {transverseFloor} from '../../assets/models/megabox-central/layout.js';
import {publicFloorOpening,court,westApron} from '../../assets/models/cinema-rotary/layout.js';
import {pastryCases} from '../../assets/models/sweet-arcade/pastries.js';
import {arcadePiers,vaultRenderer,checkerFinish,endWall} from '../../assets/models/sweet-arcade/model.js';
import {houseWineDisplays} from '../../assets/models/house-wine-cellar/model.js';
import {marcoliniShop} from '../../assets/models/sweet-marcolini/model.js';
import {biscuiterieShop} from '../../assets/models/biscuiterie-mo/model.js';
import {fortnumShop} from '../../assets/models/fortnum-tea-shop/model.js';
import {bakeryCafe} from '../../assets/models/pompompurin-bakery/model.js';
import {hazBakery} from '../../assets/models/haz-bakery/model.js';
import {arabicaFront} from '../../assets/models/sweet-arabica/model.js';
import {imDonut} from '../../assets/models/im-donut/model.js';
import {vanLeeuwen} from '../../assets/models/van-leeuwen/model.js';
import {chageeCounter} from '../../assets/models/sweet-chagee/model.js';
import {buchangWalnutCounter} from '../../assets/models/buchang-walnut/model.js';
import {anotherPalmEdition} from '../../assets/models/another-palm-astro/model.js';
import {chefStageSigns} from '../../assets/models/sweet-chefs-stage/model.js';
import {marketWestReturn, cinemaAisleMouth} from './shinsegae-b1-plan.js';
import {placeStageMedia} from '../../assets/models/open-stage-media/model.js';
import {placeStageCoffers} from '../../assets/models/open-stage-coffer/model.js';
import {placeOpenStageLounge} from '../../assets/models/open-stage-lounge/model.js';
import {galleryLights} from '../../assets/models/famille-atrium/model.js';
import {placeLejardin} from '../../assets/models/lejardin-shop/model.js';
import {tianjinShop} from '../../assets/models/tianjin-baozi/room.js';
import {gelatiShop} from '../../assets/models/gelati/room.js';
import {seesShop} from '../../assets/models/sees/room.js';
import { halffCoffee } from '../../assets/models/halff/room.js';
import {outbackFront} from '../../assets/models/outback-central/front.js';
import { dimDimsum } from '../../assets/models/dimdimsum/restaurant.js';
import { buildHonamGateCoffee } from '../../assets/models/honam-gate-coffee/model.js';
import { OPEN_STAGE_FRONT } from './_junctions.js';
import { loadArchitecture, placeArchitecture } from '../../assets/models/interior-architecture/model.js';
import {familleY,retailKit} from './famille_grade.js';
import {gateOneShops} from './famille_gate1_plan.js';
import { buildFamilleAtrium } from './famille_atrium.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import { buildGardenGallery } from './famille_garden_gallery.js';

// 센트럴시티 — 호남선 고속버스터미널(센트럴시티터미널) · 파미에스테이션 · 메가박스 센트럴 · 옥상/타워 주차장
// Real OSM footprints: 356127040 (terminal complex, H9), 593858530 (파미에스테이션 원형관, 2F),
// 601356623 (타워주차장, H9), 1173096805 (버스 주차장 데크, layer 1), area 1173096801 (호남선 버스 주차장).
// The complex is a long low podium (1F terminal hall + 2F 식당가, 9 m) whose roof is a car deck with a one-way loop road
// (OSM service ways 593858534/536/537, layer 1) linked by bridges to the 타워주차장 and the yard deck (layer 2 roads).
//
// Local frame: the strip runs along OSM's west facade (-135.7,9.9)->(-80.7,150.7).
//   s = distance south along that facade, t = distance east (toward 신세계/JW). P(s,t) -> world [x,z].
//   strip:        s -22..151, t 0..38.5   (1F vaulted hall t6..23; 2F dining east of t23)
// Photo 11 / review supersede the round roof's unreliable OSM H8.4: two tiers and lantern to 22.6m, wall footprint unchanged.
//   south block:  s 151..204, t -98..38   (파미에스테이션 1F/2F, 하차장, 지하철 연결 B1)
const houseLiftSign=detailModule(new URL('../../assets/models/house-lift-passage/wayfinding.js',import.meta.url),m=>m.placeHouseLiftSign);
export const prepareFullDetail=()=>houseLiftSign.load();
if(new URL(import.meta.url).protocol==='file:')await prepareFullDetail();

const concourseDisplay = await loadArchitecture('terminal-led.glb');

export const meta = {
  id: 'centralcity',
  name: '센트럴시티 (호남선 터미널 · 파미에스테이션)',
  claims: [356127040, 593858530, 601356623, 1173096805],
  claimRoads: [593858534, 593858536, 593858537, 1128012726, 1128012724, 1185035520, 1065783056, 1185035521, 816395056, 1262591320, 1185035515],
  claimAreas: [1173096801],
  sources: [
    'refs/user_walk/20261107/manifest.json',
    'refs/user_walk/20261107/places.json',
    'refs/user_walk/20261107/IMG_0560.jpg', // user #526: primary ticket/well evidence (private)
    'refs/user_walk/20261107/manifest.json (private user photos; primary Round20 reference)',
    'refs/user_walk/20261107/places.json',
    '.codex-jobs/evidence/up20_cc1f.json',
    'refs/official/shinsegae/floor_B1.png',
    'refs/official/shinsegae/sweetpark_B1.png',
    'refs/user_walk/20261107/IMG_0454.jpg', // CHICOR entrance and subway signs
    'refs/user_walk/20261107/IMG_0455.jpg', // recessed oak trim
    'refs/official/shinsegae/hos_B1.png',
    'refs/official/centralcity/terminal_floor_1_ko.png',
    'refs/official/centralcity/terminal_floor_2.png',
    'refs/official/centralcity/famille_floor_1_ko_map.png',
    'refs/official/centralcity/famille_M1F.png',
    'refs/official/centralcity/famille_floor_2_ko_map.png',
    '.codex-jobs/evidence/walk_s7_central_famille.json',
    'refs/walk/s7_central_famille/FeFx7kfWgdo_181.jpg',
    'refs/walk/s7_central_famille/MMwnXpMqkZ0_65.jpg',
    'refs/walk/s5_ssg_b1/8xxIIvP9uAY_10.jpg',
    'refs/official/centralcity/terminal.html',
    'refs/official/centralcity/famille.html',
    'refs/official/shinsegae/hos_1F.jpg',
    'refs/official/shinsegae/hos_1M.jpg',
    'https://www.segye.com/newsView/20261105510641',
    'refs/aerial/famille_back.jpg',
    'refs/interior/famille_back/notes.json (location corrections in data/research/centralcity.json)',
    'refs/interior/famille_back/16_parking_entrance_booth_pine_sign.jpg',
    'refs/interior/famille_back/23_parking_fee_sign.jpg',
    'refs/interior/cc_hall/notes.json',
    'refs/interior/cc_famille/notes.json',
    'refs/roadview/cc_01_main_gate_plaza_spheres_shinsegae_west_tower.jpg',
    'refs/roadview/cc_02_sinbanporo_west_from_main_gate_tan_block_led.jpg',
    'refs/roadview/manifest.json',
    'refs/aerial/shinsegae_centralcity.jpg',
    'refs/photos/centralcity/01_main_gate.jpg',
    'refs/photos/centralcity/02_dropoff.jpg',
    'refs/photos/centralcity/03_cinus_entrance.jpg',
    'refs/photos/centralcity/05_underpass.jpg',
    'refs/photos/centralcity/07_honam_boarding.jpg',
    'refs/photos/centralcity/08_arcade.jpg',
    'refs/photos/centralcity/09_taxi.jpg',
    'refs/photos/centralcity/11_banpo_overview.jpg',
    'https://namu.wiki/w/센트럴시티',
    'https://ko.wikipedia.org/wiki/센트럴시티_(건축물)',
    'https://nuthang.com/센트럴시티-터미널/',
    'https://www.dailian.co.kr/news/view/688291/',
    'https://biz.newdaily.co.kr/site/data/html/2018/01/22/2018012210006.html',
    'https://biz.newdaily.co.kr/site/data/html/2016/05/24/2016052410007.html',
    'https://limeade.kr/센트럴-메가박스-상영시간표/',
    'https://www.kukinews.com/article/view/kuk201807180185',
    'OpenStreetMap (data/osm.json): footprints, service roads, POIs',
  ],
};

// Street pages lay every model on the surveyed relief, whose bank from 반포대로 down to the Famille floor
// runs through the west end of the south block. Inside that end (and its rear canopy) the whole building
// is drawn on the level floor datum instead, so walls, decks and roof stay plumb. Colliders keep following the
// walked ground exactly as before (nobody is inside on a street page). Interior pages have no relief.
export function build(K) {
  const [ox,oz]=terminalOrigin,sin=Math.sin(R),cos=Math.cos(R),floor=relief(...P(186,-60));
  if(!floor)return buildPlace(K);
  const facadeGround=(x,z)=>{
    const ground=relief(x,z),s=(x-ox)*sin+(z-oz)*cos,t=(x-ox)*cos-(z-oz)*sin;
    if(s<167.85||s>208.78||t<-99.5||t>-76)return ground;
    return ground+(floor-ground)*Math.min(1,(-76-t)/4);
  };
  return K.withTerrainSurface(facadeGround,()=>K.phys.withHeightOffset(null,()=>buildPlace(K,facadeGround)));
}
function buildPlace(K,facadeGround=relief) {
  const PI = Math.PI;
  const YB1 = K.LEVELS.B1, Y1 = 0, Y2 = 5, YR = 9; // B1 -6 · 1F 0 · 2F 5 · 옥상 9
  const C1 = Y2 - 0.3, C2 = YR - 0.4, CB = Y1 - 0.3; // ceiling undersides
  const rnd = K.rand(7311);
  const sign = (text, o) => K.sign(text, { pxPerM: 64, ...o });

  // ---------------------------------------------------------------- frame
  const AX = Math.sin(R), AZ = Math.cos(R), EX = Math.cos(R), EZ = -Math.sin(R);
  const [OX,OZ] = terminalOrigin;
  const RECT = (s0, t0, s1, t1) => [P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)];
  // Night: room light of a roof stair house. The room-light grid is 2 m, turned 21 degrees against this building: it lets the
  // light run about half a metre past a room's outline, wavers by a few decimetres along a wall and rounds corners by about a
  // metre. A well drawn on the walls put pale bands on the dark car deck; a plainly inset one left the corners and the door
  // wall black. So the well ends inside the wall lines (the stair-house walls are 0.4-0.5 m thick for this) and each corner on
  // open deck is drawn out to a point, ears = [t0/s0, t0/s1, t1/s1, t1/s0] in metres (0: plain corner). The insets and ears at
  // the two calls were tuned against the grid; the top lies between the lid's underside and its upper face.
  const stairHouseWell = (s0, t0, s1, t1, ears) => {
    const L = 1.2, at = [[s0, t0, -1, -1], [s1, t0, 1, -1], [s1, t1, 1, 1], [s0, t1, -1, 1]], pts = [];
    at.forEach(([s, t, ds, dt], n) => {
      const e = ears[n];
      if (!e) pts.push([s, t]);
      else if (n % 2) pts.push([s - ds * L, t], [s + ds * e, t + dt * e], [s, t - dt * L]);
      else pts.push([s, t - dt * L], [s + ds * e, t + dt * e], [s - ds * L, t]);
    });
    K.coveredLightWell?.(pts.map(q => P(q[0], q[1])), YR, YR + 3.75);
  };
  const F = { S: R, N: R + PI, E: R + PI / 2, W: R - PI / 2 };
  const lbox = (s, t, ds, dt, y, h, mat, o = {}) => { const [x, z] = P(s, t); return K.box({ x, z, y, h, w: dt, d: ds, rotY: R, mat, ...o }); };
  const lsign = (text, s, t, y, w, h, face, o = {}) => { const [x, z] = P(s, t); sign(text, { x, z, y, w, h, rotY: F[face], ...o }); };
  const lwall = (s0, t0, s1, t1, y0, y1, o = {}) => { const a = P(s0, t0), b = P(s1, t1); K.wall(a[0], a[1], b[0], b[1], y0, y1, o); };
  const lcyl = (s, t, y, r, h, mat, o = {}) => { const [x, z] = P(s, t); K.cyl({ x, z, y, r, h, mat, seg: 10, ...o }); };
  const lfloorText = (text, s, t, y, w, h, face, o = {}) => { const [x, z] = P(s, t); K.floorText(text, { x, z, y, w, h, rotY: F[face] + PI, ...o }); };
  const lperson = (s, t, y, o = {}) => { const [x, z] = P(s, t); K.person(x, y, z, o); };
  const lcrowd = (s0, t0, s1, t1, y, n, seed) => { // like K.crowd but keeps people out of voids/escalator holes
    const r = K.rand(seed * 101 + 7), hl = y === Y1 ? H.f1 : y === Y2 ? H.f2 : y === YB1 ? H.b1 : [];
    for (let k = 0, g = 0; k < n && g < n * 20; g++) {
      const s = s0 + r() * (s1 - s0), t = t0 + r() * (t1 - t0), [x, z] = P(s, t);
      if (hl.some(h => K.pointInPoly(x, z, h))) continue;
      K.person(x, y, z, { rotY: r() * 6.28 }); k++;
    }
  };
  const lzone = (s0, t0, s1, t1, o) => K.zone({ poly: RECT(s0, t0, s1, t1), ...o });
  // Static square-section struts. Raw faces avoid collision planes across the open hall.
  const beam = (a, b, width = 0.16, mat = 0xd8ded9) => {
    const pa = P(a[0], a[1]), pb = P(b[0], b[1]);
    const A = new K.THREE.Vector3(pa[0], a[2], pa[1]), B = new K.THREE.Vector3(pb[0], b[2], pb[1]);
    const D = B.clone().sub(A).normalize();
    const U = new K.THREE.Vector3(0, 1, 0).cross(D);
    if (U.lengthSq() < 0.01) U.set(1, 0, 0); else U.normalize();
    const V = D.clone().cross(U).normalize();
    const corners = C => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v]) => C.clone().addScaledVector(U,u*width/2).addScaledVector(V,v*width/2).toArray());
    const aa = corners(A), bb = corners(B);
    for (let i = 0; i < 4; i++) { const j = (i+1)%4, n = [V.clone().negate(), U, V, U.clone().negate()][i]; K.quad(mat,[aa[i],aa[j],bb[j],bb[i]],n.toArray()); }
    K.quad(mat,aa,D.clone().negate().toArray()); K.quad(mat,bb,D.toArray());
  };
  // Photo 01/03/09 round steel tubes; static octagonal faces merge with the rest of the module.
  const entryTubeWorld = (a,b,d=0.15,mat=0xf0f1ee) => {
    const A=new K.THREE.Vector3(...a),B=new K.THREE.Vector3(...b),D=B.clone().sub(A).normalize();
    const U=new K.THREE.Vector3(0,1,0).cross(D); if(U.lengthSq()<0.01)U.set(1,0,0);else U.normalize();
    const V=D.clone().cross(U).normalize();
    const ring=C=>Array.from({length:8},(_,i)=>C.clone().addScaledVector(U,Math.cos(i*PI/4)*d/2).addScaledVector(V,Math.sin(i*PI/4)*d/2).toArray());
    const aa=ring(A),bb=ring(B);
    for(let i=0;i<8;i++){const j=(i+1)%8,n=U.clone().multiplyScalar(Math.cos((i+.5)*PI/4)).addScaledVector(V,Math.sin((i+.5)*PI/4));K.quad(mat,[aa[i],aa[j],bb[j],bb[i]],n.toArray());}
  };
  const entryTube=(a,b,d,mat)=>{const aa=P(a[0],a[1]),bb=P(b[0],b[1]);entryTubeWorld([aa[0],a[2],aa[1]],[bb[0],b[2],bb[1]],d,mat);};
  const entryDoubleLamp=(x,z,y=0)=>{
    K.cyl({x,z,y,r:.13,h:3.9,mat:0x242a28,seg:10});
    K.cyl({x,z,y,r:.26,h:.16,mat:0x242a28,seg:10,solid:false});
    for(const d of [-.6,.6]){
      entryTubeWorld([x,y+3.45,z],[x+d,y+3.65,z],.08,0x242a28);
      entryTubeWorld([x+d,y+3.65,z],[x+d,y+4.08,z],.07,0x242a28);
      K.dome({x:x+d,z,y:y+4.12,rx:.26,ry:.34,rz:.26,hemi:false,seg:12,rings:8,mat:{tex:'emit',color:0xe5e5d7}});
      K.dome({x:x+d,z,y:y+4.35,rx:.35,ry:.12,rz:.35,seg:12,rings:4,mat:0x242a28});
    }
  };
  // Photo 09: 4 m barrel, 0.6 m rise, white V pairs every 4 m (about 20 degrees).
  const canopy = (s0,s1,t0,t1,y) => {
    const at=(s,t,yy)=>{const[x,z]=P(s,t);return[x,yy,z];},roofY=u=>y+.6*Math.sin(u*PI),sc=(s0+s1)/2;
    K.material('ccDropRoof',new K.THREE.MeshLambertMaterial({color:0xb8c4c6,transparent:true,opacity:.6,side:K.THREE.DoubleSide,depthWrite:false}));
    for(let k=0;k<12;k++){
      const u=k/12,v=(k+1)/12,a=s0+(s1-s0)*u,b=s0+(s1-s0)*v;
      K.quad('ccDropRoof',[at(a,t0,roofY(u)),at(b,t0,roofY(v)),at(b,t1,roofY(v)),at(a,t1,roofY(u))],[0,1,0]);
    }
    for(let t=t0;t<=t1+.01;t+=4){
      for(let k=0;k<12;k++)entryTube([s0+(s1-s0)*k/12,t,roofY(k/12)],[s0+(s1-s0)*(k+1)/12,t,roofY((k+1)/12)],.08,0xedefe9);
      for(const d of [-1,1])entryTube([sc+d*.05,t,.15],[sc+d*1.25,t,y+.4],.15,0xf0f1ee);
    }
    for(const ss of [s0,sc,s1])entryTube([ss,t0,roofY((ss-s0)/(s1-s0))],[ss,t1,roofY((ss-s0)/(s1-s0))],.10,0xd9dfdc);
  };

  // ---------------------------------------------------------------- footprints
  const osmPoly = (id, fb) => { const b = K.osmBuilding(id)[0]; return b ? b.poly.map(p => [p[0], p[1]]) : fb; };
  const TERM = osmPoly(356127040, [[-141.8, -11.4], [-140.9, -9.1], [-142.7, -8.1], [-140.8, -2.7], [-137.7, 4.3], [-135.7, 9.9], [-80.7, 150.7], [-93.3, 174.1], [-166.2, 202.1], [-153.5, 236], [-27.5, 185.3], [-33, 168.1], [-107.1, -24.3]]);
  const ROUND = osmPoly(593858530, null);
  const TOWER = osmPoly(601356623, null);
  const DECK = osmPoly(1173096805, null);
  const yardArea = (K.osm.areas || []).find(a => a.id === 1173096801);
  const YARD = yardArea ? yardArea.poly : [[-137, 57], [-209, 82], [-172, 185], [-99, 157]];
  const T = i => TERM[i];

  // B1 must stay north of the station's 7호선 concourse band (centerline (45,150)->(-175,262), half width 7)
  const bandS = p => (p[0] - 45) * 0.4537 + (p[1] - 150) * 0.8912;
  function clipHalf(poly, f) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b);
      if (fa <= 0) out.push(a);
      if ((fa <= 0) !== (fb <= 0)) { const k = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    }
    return out;
  }
  const localS=q=>(q[0]-OX)*AX+(q[1]-OZ)*AZ;
  const localT=q=>(q[0]-OX)*EX+(q[1]-OZ)*EZ;
  const subtractFloorRects=(poly,holes,sOf=localS,tOf=localT)=>{
    let pieces=[poly];
    for(const h of holes){
      const ss=h.map(sOf),tt=h.map(tOf),s0=Math.min(...ss),s1=Math.max(...ss),t0=Math.min(...tt),t1=Math.max(...tt),next=[];
      for(const piece of pieces){
        let rest=piece;
        for(const f of [q=>tOf(q)-t0,q=>t1-tOf(q),q=>sOf(q)-s0,q=>s1-sOf(q)]){
          const outside=clipHalf(rest,f);if(outside.length>=3&&Math.abs(K.polyArea(outside))>.001)next.push(outside);
          rest=clipHalf(rest,q=>-f(q));if(rest.length<3)break;
        }
      }
      pieces=next;
    }
    return pieces;
  };
  // station's B1 hall follows (45,150)->(-45,186)->(-68,195)->(-88,220)->(-175,262), 14 m wide: keep ≥7.6 m from it
  // Derive the shared sill from the footprint itself. Even a centimetre
  // between the two recessed floors exposes the default street surface.
  const sE9=t=>localS(T(9))+(t-localT(T(9)))*(localS(T(10))-localS(T(9)))/(localT(T(10))-localT(T(9)));
  // The bakery court opens on the aisle behind shops 20/21. The upstairs
  // garden still spans the original east edge of the connecting arcade.
  const atriumWestT=6.4, atriumEastT=16.2;
  // The service road climbs under the garden. The terrace, its stair landing
  // and the roof above the academy all bear on the same level as the rotunda.
  // Keep the survey for the rest of the building, including the outer roads.
  const cafeDatum=relief(...P(190,10));
  // Interior pages are already level. Keep their native ceiling occlusion.
  const onGardenDatum=(level,draw)=>exteriorReliefEnabled()?K.withTerrainSurface(level,draw):draw();
  const gardenJoint=(x,z)=>{
    const st=[x,z],ground=facadeGround(x,z);
    if(localT(st)<19 || localS(st)<190) return ground;
    const blend=Math.min(1,(localS(st)-190)/5,(localT(st)-19)/4);
    return ground+(cafeDatum-ground)*blend;
  };
  // The street facade aligns its visible slabs with the bank independently
  // of the walked ground. Add only the terrace adjustment to its colliders.
  const onGardenJoint=draw=>exteriorReliefEnabled()
    ? K.withTerrainSurface(gardenJoint,()=>K.phys.withHeightOffset((x,z)=>gardenJoint(x,z)-facadeGround(x,z),draw))
    : draw();
  const B1POLY = [T(0), T(1), T(2), T(3), T(4), T(5), T(6), T(7), T(8), T(9), P(sE9(-33), -33), P(201.2, -26.5), P(196.3, -18.5), P(191.6, -10.5), P(189.4, -4), P(189.4, 37.8), T(11), ...marketWestReturn, T(12)];
  void clipHalf; void bandS;
  // 1F interior outline: the west facade is set back to t=6 between s=-10 and s=149 (bus noses under the 2F overhang)
  const F1POLY = [T(0), T(1), T(2), T(3), P(-10, 0.3), P(-10, 6), P(149, 6), P(149.6, 0.6), T(7), T(8), T(9), T(10), T(11), T(12)];

  // ---------------------------------------------------------------- palette
  // Photo 07: a polished, pale marble surface; custom material keeps specular response
  // instead of the kit's default matte Lambert material (all geometry still merged).
  K.texture('ccQuietMarble',256,256,(g,w,h)=>{
    g.fillStyle='#e7e7df';g.fillRect(0,0,w,h);
    // The trace7 floor read as woodgrain. Soft irregular mineral clouds and a few
    // branching diagonal veins replace the evenly spaced parallel waves.
    const marbleRand=K.rand(8038);
    for(let i=0;i<36;i++){
      const x=marbleRand()*w,y=marbleRand()*h,r=18+marbleRand()*64;
      const shade=g.createRadialGradient(x,y,1,x,y,r);
      shade.addColorStop(0,i%3?'rgba(151,166,155,.085)':'rgba(255,255,250,.34)');shade.addColorStop(1,'rgba(239,239,230,0)');
      g.fillStyle=shade;g.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<5;i++){
      const x=-60+i*76,y=-25+marbleRand()*65;
      g.strokeStyle='rgba(117,142,133,.15)';g.lineWidth=.6+marbleRand()*1.1;
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+55,y+57,x+18,y+109,x+159,y+250);g.stroke();
      if(i%2){g.beginPath();g.moveTo(x+52,y+114);g.bezierCurveTo(x+78,y+129,x+116,y+140,x+153,y+165);g.stroke();}
    }
    g.strokeStyle='rgba(139,146,136,.16)';g.lineWidth=.6;g.strokeRect(0,0,w,h);
  },[1.2,1.2]);
  K.material('ccPolishedMarble', new K.THREE.MeshStandardMaterial({
    color: 0xf4f3ee, map: K.T.surface('ccQuietMarble').tex, roughness: 0.14, metalness: 0.04,
  }));
  const M = {
    hallFloor: { tex: 'ccPolishedMarble', scale: [1.2,1.2] }, b1Floor: { tex: 'tile', color: 0xc9b9a3 }, f2Floor: { tex: 'tile', color: 0xe2ddd3 },
    ceil: { tex: 'ceiling', color: 0xf4f2ee }, wallIn: 0xeeebe4, wallB1: 0xe4ddd0, part: 0xf3f0ea, dark: 0x2b2d30,
    // Aerial medium-grey yard: avoid multiplying the kit's near-black asphalt twice.
    steel: 0x6f767d, col: 0xe9ebe6, glass: 'glass', roof: 0xa9a7a0, asphalt: { tex: 'concrete', color: 0x9a9890, scale: [6,6] },
    wood: { tex: 'wood', color: 0xc8a27a }, platform: { tex: 'sidewalk', color: 0xd9d4ca },
  };
  // Photo 01: granite pylon panels, 1.0 x 0.5 m (four courses per repeat).
  K.texture('ccStone', 256, 128, (g,w,h) => {
    g.fillStyle='#a98e84'; g.fillRect(0,0,w,h);
    for(let row=0;row<4;row++) for(let col=-1;col<5;col++) {
      const x=col*64+(row%2)*32, y=row*32;
      g.fillStyle=['#a98f85','#ad9389','#a58c82','#b0978c'][(row+col+5)%4]; g.fillRect(x+1,y+1,62,30);
      g.strokeStyle='#7f716a'; g.lineWidth=1; g.strokeRect(x,y,64,32);
    }
  },[4,2]);
  // June 2026 cc_01: brown brick-like stone courses at the north entrance.
  // Keep the older podium/pavilion palette independent of this frontage update.
  K.texture('ccGateBrick',256,128,(g,w,h)=>{
    g.fillStyle='#79665e';g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
      const x=col*64+(row%2)*32,y=row*16;
      g.fillStyle=['#9c8175','#94796d','#a0877b','#977d72'][(row*3+col+9)%4];
      g.fillRect(x+1,y+1,62,14);
    }
  },[3.2,1.6]);
  K.texture('ccBand',256,128,(g,w,h)=>{
    g.fillStyle='#a5a09a';g.fillRect(0,0,w,h);g.strokeStyle='#7b7771';g.lineWidth=1;
    for(let y=0;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
  },[3.2,1.6]);
  K.texture('ccCheck',128,128,(g,w,h)=>{g.fillStyle='#dedbd4';g.fillRect(0,0,w,h);g.fillStyle='#595b58';g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2);},[2.4,2.4]);
  K.texture('ccRed',128,128,(g,w,h)=>{g.fillStyle='#933b32';g.fillRect(0,0,w,h);g.strokeStyle='#432925';g.lineWidth=2;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();},[1.2,1.2]);
  K.texture('ccLouver', 64, 64, (g, w, h) => { g.fillStyle = '#9aa2a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#5d656c'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8 + 5, w, 2); }, [1, 1]);

  // Round 5: observed interior materials, independent of the preserved exterior palette.
  const brickTexture=(key,colors,mortar)=>K.texture(key,256,128,(g,w,h)=>{
    g.fillStyle=mortar;g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
      g.fillStyle=colors[(row*3+col+9)%colors.length];g.fillRect(col*64+(row%2)*32+1,row*16+1,62,14);
    }
  },[1.04,.52]);
  brickTexture('ccFamBrick',['#b77b55','#be8259','#ab6d47','#c28a62'],'#ded1bb');
  brickTexture('ccFamBuffBrick',['#c3a17c','#c9a27a','#d6b08a','#c6a582'],'#e6dcc8');
  brickTexture('ccBackBrick',['#985c47','#a16b50','#89513e','#b17b5a'],'#b0a18d');
  brickTexture('ccWhiteBrick',['#e0ded5','#cdcfc6','#e8e5dc','#c4c8c0'],'#666b66');
  K.texture('ccGreyTile',256,128,(g,w,h)=>{
    g.fillStyle='#d1cdc6';g.fillRect(0,0,w,h);
    for(let row=0;row<4;row++)for(let col=-1;col<3;col++){
      g.fillStyle=['#d2cfc8','#ccc9c2','#d7d4cc'][(row+col+3)%3];g.fillRect(col*128+(row%2)*64+1,row*32+1,126,30);
    }
  },[1.2,1.2]);
  K.texture('ccBeigeTile',256,256,(g,w,h)=>{
    g.fillStyle='#ddd2bf';g.fillRect(0,0,w,h);
    for(let row=0;row<2;row++)for(let col=0;col<2;col++){
      g.fillStyle=['#e0d6c3','#d8ccb8','#e4dbca'][(row+col*2)%3];g.fillRect(col*128+1,row*128+1,126,126);
    }
  },[1.2,1.2]);
  K.texture('ccSmallCheck',128,128,(g,w,h)=>{g.fillStyle='#e8e4d9';g.fillRect(0,0,w,h);g.fillStyle='#373736';g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2);},[.9,.9]);
  K.texture('ccLinkMosaic',128,128,(g,w,h)=>{
    g.fillStyle='#888277';g.fillRect(0,0,w,h);
    for(let r=0;r<16;r++)for(let c=0;c<16;c++){g.fillStyle=['#a9a399','#b6b0a5','#8d887e','#c3bdb0'][(r*13+c*7)%4];g.fillRect(c*8+1,r*8+1,6,6);}
  },[1.2,1.2]);
  K.material('ccLinkMarble',new K.THREE.MeshStandardMaterial({map:K.T.surface('marble').tex,color:0xf1eadc,roughness:.24,metalness:.02}));
  K.material('ccDarkMarble',new K.THREE.MeshStandardMaterial({map:K.T.surface('marble').tex,color:0x47433d,roughness:.24,metalness:.04}));
  const SERIF='"Noto Serif KR","Batang","Times New Roman",serif';

  // ---------------------------------------------------------------- hole registry (slabs are laid last)
  const H = { b1: [], f1: [], f2: [], rf: [] };
  const honamWellR20=[[-71.7,100.8],[-66.2,114.8],[-62.5,113.3],[-68,99.3]];
  H.f1.push(honamWellR20);K.groundHole(honamWellR20);
  const hole = (levels, poly) => { for (const l of levels) H[l].push(poly); };
  const rail = (s0, t0, s1, t1, y) => { lwall(s0, t0, s1, t1, y, y + 1.05, { mat: 'glass', thick: 0.04 }); const a = P(s0, t0), b = P(s1, t1); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); K.box({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, y: y + 1.02, h: 0.06, w: 0.08, d: L, rotY: Math.atan2(b[0] - a[0], b[1] - a[1]), mat: 0x8a9096, solid: false }); };

  // escalator pair along s. bottom at sb (low y), top at st. up at t, down at t+1.5. returns nothing; cuts hole in `lvl`.
  function escPair(sb, st, t, ya, yb, lvl, groundToo) {
    const dir = Math.sign(st - sb);
    const a1 = P(sb, t), b1 = P(st, t), a2 = P(sb, t + 1.5), b2 = P(st, t + 1.5);
    K.escalator(a1[0], a1[1], b1[0], b1[1], { ya, yb, dir: 'up', w: 1.1 });
    K.escalator(a2[0], a2[1], b2[0], b2[1], { ya, yb, dir: 'down', w: 1.1 });
    const s0 = Math.min(sb - dir * 0.6, st), s1 = Math.max(sb - dir * 0.6, st);
    const hp = RECT(s0, t - 0.75, s1, t + 2.25);
    hole([lvl], hp); if (groundToo) K.groundHole(hp);
    // glass rails around the void on the upper floor (open at the top landing)
    rail(s0, t - 0.75, s1, t - 0.75, yb); rail(s0, t + 2.25, s1, t + 2.25, yb);
    const back = dir > 0 ? s0 : s1; rail(back, t - 0.75, back, t + 2.25, yb);
    // landing comb plates
    for (const [s, y] of [[sb, ya], [st, yb]]) lbox(s - dir * 0.5 * (s === sb ? 1 : -1), t + 0.75, 1.0, 2.7, y, 0.02, 0x9aa0a6, { solid: false });
  }
  // straight stair flight along s from (sa,y0) to (sb,y1) at t (w 2.2); hole cut in `lvl`
  function flight(sa, sb, t, y0, y1, lvl, groundToo) {
    const a = P(sa, t), b = P(sb, t);
    K.stairs(a[0], a[1], b[0], b[1], { w: 2.2, ya: y0, yb: y1, mat: { tex: 'darkstone', color: 0x9a948c } });
    if (lvl) { const hp = RECT(Math.min(sa, sb) - 0.2, t - 1.2, Math.max(sa, sb), t + 1.2); hole([lvl], hp); if (groundToo) K.groundHole(hp); }
  }
  function elev(name, s, t, face, floors, levels) {
    const [x, z] = P(s, t);
    const lift = K.elevator({ name, x, z, rotY: F[face], w: 2.2, d: 2.2, floors, mat: 0xb4b8bc, doorMat: 0x9ca4ab });
    const hp = RECT(s - 1.1, t - 1.1, s + 1.1, t + 1.1); hole(levels, hp); // = the 2.2 m car, no sill gap
    return lift;
  }

  // Furnishings are collected by room; walls, floors and circulation remain eager.
  const hallFurnish=(poly,fn)=>K.detail({floor:'1F',y0:0,y1:8.5,poly,name:'호남선 대합실 집기'},fn);
  const shopFurnish=(y,poly,name,fn)=>K.detail({
    floor:y===Y2||y===3.6?'1M':y<0?'B1':'1F',y0:y,y1:y+4.1,poly,name
  },fn);

  // ---------------------------------------------------------------- shop generator
  // row along axis 's' (depth along t) or 't' (depth along s). u0..u1 along the row, front at depth f, back at b.
  const BRAND = {
    '스타벅스': ['#00704a', '#ffffff'], '쉐이크쉑': ['#1b1b1b', '#ffffff'], '신한은행': ['#0046ff', '#ffffff'], '파리바게뜨': ['#14316b', '#ffffff'],
    '던킨': ['#ffffff', '#ff671f'], '아웃백 스테이크하우스': ['#4a1a10', '#f3e3c3'], '명동교자': ['#ffffff', '#b3261e'], '앤드테일 커피바': ['#1d1d1d', '#e8d8b0'],
    '리김밥': ['#ffd200', '#222222'], '소이연남': ['#f4efe6', '#1e5631'], '채선당 샤브보트': ['#2f7d32', '#ffffff'], '장터국수': ['#6b3f1d', '#ffffff'],
    '포브 FOURB': ['#f2ece0', '#3a2a1a'], '순대실록': ['#222222', '#ffffff'], '101번지 남산돈까스': ['#c62828', '#ffffff'], '르사이공': ['#0b6e4f', '#ffffff'],
    '우마이도': ['#111111', '#f5f5f5'], '스노우폭스': ['#24352c', '#ffffff'], '서대문 한옥집': ['#3e2723', '#ffecb3'], '홍대만뽀': ['#ffffff', '#111111'],
    '팔도국수 면주방': ['#8d1e1e', '#ffffff'], '더스파': ['#222222', '#f2d7b0'], '더 살롱': ['#222222', '#f2d7b0'], '더네일바': ['#f2d0d8', '#6a2a3a'],
  };
  const KIND_COL = { food: ['#7a2e22', '#fff'], cafe: ['#2d5a3d', '#fff'], store: ['#2a3a4a', '#fff'], bank: ['#1f4e9c', '#fff'], office: ['#3a3f45', '#fff'], toilet: ['#1d3557', '#fff'], flower: ['#fff', '#c2185b'], beauty: ['#222', '#f2d7b0'] };
  const SHOP_PAL = [
    { top: 0xc8a27a, leg: 0x3b2f27, chair: 0x2f5d50 }, { top: 0xeeeae2, leg: 0x2b2b2b, chair: 0x9a3b30 }, { top: 0x9a7a58, leg: 0x2a2522, chair: 0xd9a441 },
    { top: 0xb9c0c6, leg: 0x55606a, chair: 0x1f3b5a }, { top: 0xe0cfb4, leg: 0x6b4f37, chair: 0x6f7f45 }, { top: 0x3a3330, leg: 0x1b1b1b, chair: 0xc9b38a },
  ];
  const KNOWN = new Set([...Object.keys(BRAND), '화장실', '메가박스 센트럴 B1']);
  const menuFor = name => [name];
  function shop(o) {
    const { axis = 's', u0, u1, f, b, y, h = 4, name, kind = 'food', sub = null, open = false, noBack = false, seed = 1 } = o;
    if (!KNOWN.has(name)) return; // No invented tenants/category storefronts in unverified bays.

    const pt = (u, v) => axis === 's' ? [u, v] : [v, u];
    const W2 = (ua, va, ub, vb, y0, y1, oo) => { const A = pt(ua, va), B = pt(ub, vb); lwall(A[0], A[1], B[0], B[1], y0, y1, oo); };
    const face = axis === 's' ? (f > b ? 'E' : 'W') : (f > b ? 'S' : 'N');
    const dv = Math.sign(f - b), len = u1 - u0, dep = Math.abs(f - b), um = (u0 + u1) / 2;
    // partitions + back
    for(const [side,u] of [['left',u0],['right',u1]]){
      if(name==='호호식당'){
        // The operator describes full-height frameless glazing on three sides.
        W2(u,b,u,f,y,y+h,{mat:'glass',thick:.04});
        continue;
      }
      if(side!==o.galleryReturn){
        W2(u,b,u,f,y,y+h,{mat:M.part,thick:.15});
        continue;
      }
      // On the corners of the memorial plaza the display returns into the side aisle.
      W2(u,b,u,f,y,y+.36,{mat:0xc6b69d,thick:.18});
      W2(u,b,u,f,y+.36,y+3.12,{mat:'glass',thick:.035});
      W2(u,b,u,f,y+3.12,y+h,{mat:'ccFamBuffBrick',thick:.17});
      for(const band of [.36,2.64,3.12]) W2(u,b,u,f,y+band,y+band+.06,{mat:0x444a42,thick:.09,solid:false});
      for(let j=0;j<=3;j++){
        const [ss,tt]=pt(u,b+(f-b)*j/3);
        lbox(ss,tt,.075,.075,y+.36,2.76,0x49483d,{solid:false});
      }
    }
    if (!noBack) W2(u0, b, u1, b, y, y + h, { mat: kind === 'food' ? 0xe7dccb : M.part, thick: 0.15 });
    // front
    const dw = open ? len - 1.0 : Math.min(3.2, len * 0.45);
    if (kind === 'office' || kind === 'toilet') {
      const ops = kind === 'toilet' ? [{ at: len * 0.3, w: 1.4, y0: y, y1: y + 2.4 }, { at: len * 0.7, w: 1.4, y0: y, y1: y + 2.4 }] : [{ at: len / 2, w: 1.2, y0: y, y1: y + 2.4 }];
      W2(u0, f, u1, f, y, y + h, { mat: kind === 'toilet' ? 0xdfe3e6 : 0xd9d6cf, thick: 0.15, openings: ops });
    } else {
      W2(u0, f, u1, f, y, y + h, { mat: 'glass', thick: 0.04, openings: [{ at: o.doorAt ?? len / 2, w: o.doorW ?? dw, y0: y, y1: y + 3.0 }] });
    }
    const shopBounds=RECT(...pt(u0,Math.min(f,b)),...pt(u1,Math.max(f,b)));
    shopFurnish(y,shopBounds,name,()=>{
    // fascia band + sign
    const fy = y + Math.min(h - 0.45, 3.55);
    const fp = pt(um, f + dv * 0.12);
    lbox(fp[0], fp[1], axis === 's' ? len - 0.1 : 0.2, axis === 's' ? 0.2 : len - 0.1, fy - 0.4, 0.8, 0x26282b, { solid: false });
    const col = BRAND[name] || KIND_COL[kind] || KIND_COL.food;
    const sp = pt(um, f + dv * 0.24);
    if(name==='호호식당'){
      lbox(fp[0],fp[1],.24,len-.06,fy-.38,.75,0x4d4037,{solid:false});
      lsign(name,sp[0]-.04,sp[1],fy,2.9,.46,face,{bg:null,fg:'#fff2d1',font:'serif',pxPerM:140});
      // Timber slats sit beneath the dark backing. Long diffusers alternate
      // with clusters of small downlights in the photographed dining room.
      lbox((b+f)/2,um,dep,len,y+h-.08,.08,0x483425,{solid:false});
      for(let t=u0+.13;t<u1;t+=.18)
        lbox((b+f)/2,t,dep-.12,.123,y+h-.22,.15,{tex:'wood',color:0xbf915e},{solid:false});
      for(const s of [f+1.85,b-1.85]){
        for(const t of [um-.67,um+.67])
          lbox(s,t,2.15,.46,y+h-.244,.035,{tex:'emit',color:0xfff1d8},{solid:false});
        for(const t of [u0+.5,u1-.5])lcyl(s,t,y+h-.258,.072,.043,{tex:'emit',color:0xffeec9},{solid:false});
      }
    }else if(!o.receptionWidth)lsign(name, sp[0], sp[1], fy, Math.min(len - 0.6, o.famille?4.5:7.5), o.famille?.28:.66, face, { bg: o.famille?'#292b29':col[0], fg: o.famille?'#eee7d9':col[1], sub, pxPerM: 100 });
    // interior fixtures
    const R2 = K.rand(seed * 977 + Math.round(u0 * 13));
    const ip = (u, v) => pt(u, v); // local helper
    const inU = (k) => u0 + 0.8 + k * (len - 1.6);
    const vAt = (k) => b + dv * (0.6 + k * (dep - 1.2)); // 0 back .. 1 front
    const boxAt = (u, v, du, dv2, yy, hh, mat, oo = {}) => { const p = ip(u, v); lbox(p[0], p[1], axis === 's' ? du : dv2, axis === 's' ? dv2 : du, yy, hh, mat, oo); };
    if (kind === 'food' || kind === 'cafe') {
      const pal = SHOP_PAL[(((seed * 7 + Math.round(u0)) % SHOP_PAL.length) + SHOP_PAL.length) % SHOP_PAL.length];
      const brandHex = parseInt(col[0].slice(1), 16), darkBrand = (col[0] === '#ffffff' || col[0] === '#f4efe6' || col[0] === '#f2ece0') ? 0x3a3330 : brandHex;
      // counter: brand-coloured front, light top, register + (cafe) pastry case / (food) pickup shelf
      boxAt(um, vAt(0.05), len - 1.6, 0.7, y, 1.05, darkBrand, { top: kind === 'cafe' ? 0x2a2522 : 0xe9e4da });
      counterDetails(boxAt,ip,lcyl,y,um,len,vAt(.05),dv,kind);
      // back kitchen line (stainless) with hood for food, espresso machines for cafes
      if (dep > 3.5) {
        boxAt(um, b + dv * 0.45, len - 0.8, 0.6, y, 0.95, 0xb8bcc0, { top: 0xd0d4d8 });
        if (kind === 'food') boxAt(um, b + dv * 0.5, Math.min(len - 1.2, 4), 0.8, y + 1.75, 0.4, 0xa9aeb3, { solid: false });
        else for (const du of [-0.6, 0.6]) boxAt(um + du, b + dv * 0.45, 0.7, 0.45, y + 0.95, 0.45, 0x8f969c, { solid: false });
      }
      if (dep > 4) {
        const mp = ip(um, b + dv * 0.08), menu = menuFor(name, kind);
        lsign(o.famille?'메뉴':[name, ...menu], mp[0], mp[1], y + 2.95, Math.min(len - 1.2, o.famille?1.1:4.4), o.famille?.32:1.15, face, { bg: '#151515', fg: '#f5e6c8', pxPerM: 100, box: 0.05, boxMat: darkBrand });
        { const lp = ip(um, b + dv * 0.12); lbox(lp[0], lp[1], axis === 's' ? Math.min(len - 1.2, 4.4) : 0.05, axis === 's' ? 0.05 : Math.min(len - 1.2, 4.4), y + 2.3, 0.05, 'emit', { color: 0xfff1d0, solid: false }); }
      }
      // standing menu board outside the shop front
      if (!open && !o.noBoard && len > 5) { const ap = ip(u0 + 0.9, f + dv * 0.6); lsign([name, menuFor(name, kind)[0]], ap[0], ap[1], y + 0.75, 0.8, 1.0, face, { bg: '#262626', fg: '#ffffff', twoSided: true, pxPerM: 70 }); }
      // shop ceiling light panels
      const lp2 = ip(um, (f + b) / 2); lbox(lp2[0], lp2[1], axis === 's' ? Math.max(1, len - 3) : 0.6, axis === 's' ? 0.6 : Math.max(1, len - 3), y + h - 0.12, 0.05, 'emit', { color: 0xfff3dc, solid: false });
      const nT = Math.max(1, Math.floor((len - 1.5) / 2.4)), nV = o.tableRows??Math.max(1, Math.floor((dep - 3) / 2.4));
      for (let i = 0; i < nT; i++) for (let j = 0; j < nV; j++) {
        const u = u0 + 1.4 + i * (len - 2.8) / Math.max(1, nT - 1) * (nT > 1 ? 1 : 0) + (nT === 1 ? (len - 2.8) / 2 : 0);
        const v = b + dv * (2.6 + j * (o.tableRows?(dep-4.1)/Math.max(1,nV-1):2.4));
        if (Math.abs(v - f) < 1.1) continue;
        if (o.receptionWidth && Math.abs(u-um)<o.receptionWidth/2 && Math.abs(v-f)<5.2) continue;
        boxAt(u,v,.8,.8,y+.70,.055,pal.top);
        for(const du of [-.29,.29])for(const dv3 of [-.29,.29])boxAt(u+du,v+dv3,.045,.045,y,.70,pal.leg,{solid:false});
        tableDetails(boxAt,ip,lcyl,y,u,v,kind,name,i+2*j);
        for (const du of [-0.62, 0.62]) { boxAt(u + du, v, 0.42, 0.42, y, 0.45, pal.chair, { solid: false }); boxAt(u + du * 1.3, v, 0.08, 0.42, y + 0.45, 0.42, pal.chair, { solid: false }); }
        if (dep > 4 && R2() < 0.6) { const pp = ip(u, v); lbox(pp[0], pp[1], 0.3, 0.3, y + 2.15, 0.18, 'emit', { color: 0xffd9a0, solid: false }); }
        if (R2() < 0.45) { const p = ip(u + 0.62, v); K.person(p[0], y, p[1], { sit: true, rotY: R + (axis === 's' ? 0 : PI / 2) }); }
      }
    } else if (kind === 'store' || kind === 'flower' || kind === 'beauty') {
      boxAt(um, vAt(0), len - 1.2, 0.5, y, 1.9, kind === 'beauty' ? 0xf0e6e0 : 0xd9d2c4);
      if(kind!=='flower')stockShelves(boxAt,y,um,len-1.2,vAt(0),dv,kind==='beauty');
      if (kind === 'flower') for (let i = 0; i < Math.floor(len / 0.7); i++) {
        const p = ip(u0 + 0.5 + i * 0.7, f - dv * 0.6),q=P(...p);
        lcyl(p[0],p[1],y,.18,.35,0x7d7a73,{solid:false});
        for(const [dx,dz] of [[-.08,0],[.08,.04],[0,-.08]]){
          K.dome({x:q[0]+dx,z:q[1]+dz,y:y+.37,rx:.12,ry:.24,rz:.12,mat:0x4a7044,seg:6,rings:3});
          K.dome({x:q[0]+dx,z:q[1]+dz,y:y+.55,rx:.09,ry:.08,rz:.09,mat:[0xe6a0b3,0xe9d9df,0xb96f8a][i%3],seg:6,rings:2});
        }
      }
      else if (kind === 'beauty') { boxAt(um - len * 0.2, vAt(0.5), 1.2, 0.7, y, 0.75, 0xffffff); boxAt(um + len * 0.2, vAt(0.5), 0.6, 0.6, y, 1.1, 0x222222); }
      else boxAt(um, vAt(0.55), Math.max(1, len - 4), 1.0, y, 0.9, 0xb9a88f);
    } else if (kind === 'bank') {
      for (let i = 0; i < Math.floor((len - 1) / 1.3); i++) { const u = u0 + 1.0 + i * 1.3; boxAt(u, vAt(0), 0.9, 0.7, y, 1.75, 0x4b5a6a); const p = ip(u, vAt(0) + dv * 0.37); lbox(p[0], p[1], axis === 's' ? 0.55 : 0.02, axis === 's' ? 0.02 : 0.55, y + 1.05, 0.38, 'emit', { color: 0x8fc7ff, solid: false }); }
    }
    });
  }
  // generic B1 stall: open counter front, menu board, two stools
  function stall(o) { shop({ ...o, open: true, h: 3.6 }); }

  // ================================================================= 1F — 호남선 터미널 (strip)
  // cc_hall05/13/14 show numbered red gateways 13/1/11; older photos show 2–5/12.
  // Round20 #513–#527: 6/8/10/12 increase SSE; gate10 lies at s≈110.
  // The north four reviewed gateways keep their positions; intervening pitches are inferred.
  const BOARDING_DOORS = [-3,9,21,33,50,62,74,86,98,110,122,134,146].map((s,i)=>({p:i+1,s}));
  const DESTINATIONS=['광주','전주','목포','순천','여수']; // Research supports routes, not a bay-by-bay assignment.
  const OPS = [
    { n: '금호고속', c: 0xf2f1ec, stripe: 0xd2232a }, { n: '중앙고속', c: 0xe9e4d4, stripe: 0x263d60 },
    { n: '천일고속', c: 0xf2f1ec, stripe: 0x9c292e }, { n: '한일고속', c: 0xe9e4d4, stripe: 0x722534 },
    { n: '삼화고속', c: 0xf2f1ec, stripe: 0x30577e }, { n: '동부고속', c: 0xe9e4d4, stripe: 0x347b51 },
  ];
  // Aerial / photos 03,09: mostly ivory coaches with operator stripes, occasional
  // premium charcoal and red/white tour coaches. Exact allocations are inferred.
  const coach = (s,t,face,index,label='회송') => {
    const op=OPS[index%OPS.length], variant=index%20, premium=variant===16||variant===17, tour=variant>=18;
    const body=premium?0x2e3135:op.c, stripe=tour?0xd2232a:op.stripe;
    const [x,z]=P(s,t);
    K.vehicle({x,z,rotY:face,kind:'bus',color:body,label,decorate(){
      for(const side of [-1,1]) {
        lbox(s+side*1.263,t,0.026,11.65,tour?0.72:0.96,tour?0.7:0.4,premium?0xaaa69b:stripe,{solid:false});
        lsign(tour?'은하수고속관광':op.n,s+side*1.29,t,0.69,4.3,0.26,side<0?'N':'S',
          {bg:null,fg:premium?'#efeee8':'#373d3e',pxPerM:70});
      }
      lbox(s,t,2.46,11.7,3.16,0.25,body,{solid:false});
    }});
  };
  const PITCH = 3.6;
  const bays = BOARDING_DOORS;
  const HALL_CROWN = 8.5;
  // Round-section steel tubes merged into the kit, with no runtime allocations.
  const hallTube=(a,b,d=0.2,mat=0xeef0ec)=>{
    const pa=P(a[0],a[1]),pb=P(b[0],b[1]);
    // Truss tubes are only quads: a neighbour page that keeps nothing around one need not build it.
    if(!K.areaMayKeep(Math.min(pa[0],pb[0])-d,Math.min(pa[1],pb[1])-d,Math.max(pa[0],pb[0])+d,Math.max(pa[1],pb[1])+d,Math.min(a[2],b[2])-d,Math.max(a[2],b[2])+d))return;
    const A=new K.THREE.Vector3(pa[0],a[2],pa[1]),B=new K.THREE.Vector3(pb[0],b[2],pb[1]);
    const D=B.clone().sub(A).normalize(),U=new K.THREE.Vector3(0,1,0).cross(D);
    if(U.lengthSq()<0.01)U.set(1,0,0);else U.normalize();
    const V=D.clone().cross(U).normalize();
    for(let i=0;i<8;i++){
      const a0=i*PI/4,a1=(i+1)*PI/4,n=U.clone().multiplyScalar(Math.cos((a0+a1)/2)).addScaledVector(V,Math.sin((a0+a1)/2));
      const at=(C,q)=>C.clone().addScaledVector(U,Math.cos(q)*d/2).addScaledVector(V,Math.sin(q)*d/2).toArray();
      K.quad(mat,[at(A,a0),at(A,a1),at(B,a1),at(B,a0)],n.toArray());
    }
  };
  const hallCurve=(fn,n=10,d=0.2,mat=0xeef0ec)=>{for(let k=0;k<n;k++)hallTube(fn(k/n),fn((k+1)/n),d,mat);};
  const twinArch=(a,b,base,radius=9)=>{
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L),root=Math.sqrt(radius*radius-L*L/4);
    const pt=(u,upper=0)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,base+Math.sqrt(radius*radius-Math.pow((u-.5)*L,2))-root+upper];
    for(const upper of [0,.8])hallCurve(u=>pt(u,upper),n,0.18);
    for(let i=0;i<n;i++){hallTube(pt(i/n,(i%2)*.8),pt((i+1)/n,(1-i%2)*.8),0.10);hallTube(pt(i/n),pt(i/n,.8),0.08);}
  };

  // ---- vertical circulation (strip)
  escPair(-1, 9.5, 17.4, YB1, Y1, 'f1', true);          // E1 north: B1 ↔ 1F (신반포로 입구 홀)
  // The 1F operator guide puts the hall escalator between units 5 and 8 (E1).
  // The B1 guide shows a shopping aisle at the former inferred second pair.
  // Round20: both hall upper flights are now in hallR20 on the GATE 3 axis.
  // Door-front basement/upper flights were unsupported by either official 1F plan; removed.
  flight(142.2, 148.9, 32.5, Y2, YR, 'rf');

  rail(142, 31.3, 148.9, 31.3, YR); rail(142, 33.7, 148.9, 33.7, YR); rail(142, 31.3, 142, 33.7, YR);
  const ELEV_FLOORS = [{ label: 'B1', y: YB1, name: '메가박스 · 신세계 · 지하철 연결' }, { label: '1F', y: Y1, name: '호남선 터미널 · 승차홈' }, { label: 'R', y: YR, name: '옥상 주차장' }];
  // No stop at the y=5 plate over the shop block: no source names tenants there, so it stays the block's closed roof (the shaft still passes through it).
  elev('센트럴시티 터미널 엘리베이터', 14.5, 36.7, 'W', ELEV_FLOORS, ['b1', 'f1', 'f2', 'rf']);
  // The B1 shaft sits just outside the terminal's recessed market boundary.
  // Carry the public landing to the existing west-facing car sill.
  const terminalLiftApron=RECT(...terminalLiftLanding.rect);
  const [liftMapX,liftMapZ]=P(14.5,36.7);
  placeTerminalLanding(K,terminalLiftLanding.x,YB1,terminalLiftLanding.z,F.W);
  K.slab(terminalLiftApron,YB1,{mat:'ccLinkMarble',under:false,ceil:false,edge:false});
  lzone(13.6,34.30,15.4,37.62,{name:'센트럴시티 터미널 엘리베이터',floor:'B1',
    sub:'호남선 1층 · 지하 연결통로',y0:YB1-.2,y1:YB1+terminalLiftLanding.clearance,priority:18,
    mapArrival:{x:liftMapX,z:liftMapZ,yaw:R+PI/2}});
  // Round11: the previous s21,t37.3 shaft stood in the J4 doorway.
  // The complete B1/1F/1M/R bank now occupies a wall-side niche north of the passage.
  lsign('엘리베이터 · 전층 안내',14.5,35.4,3.2,3.6,.45,'W',{bg:'#403b33',fg:'#fff5df'});
  // stair house + elevator penthouse on the roof
  // Outer faces stay at s 140.5 / 151.5 and t 30.7. The walls are 0.4-0.5 m thick inwards so that the night room light can end
  // inside them (stairHouseWell), and the back wall stands on the deck edge (t 38.3): the 0.8 m dead strip that used to lie
  // between it and the hotel podium was too narrow for the light grid to keep dark.
  lwall(140.5, 30.9, 151.5, 30.9, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.4 }); lwall(140.5, 38.1, 151.5, 38.1, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.4 });
  lwall(140.75, 31.1, 140.75, 37.9, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.5 }); lwall(151.25, 31.1, 151.25, 37.9, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.5, openings: [{ at: 1.6, w: 2.4, y0: YR, y1: YR + 2.4 }] });
  lbox(146, 34.5, 11, 7.6, YR + 3, 0.25, 0xbab6ae, { solid: false });
  lsign('계단 · 1F 터미널 · B1', 151.5, 34.1, YR + 2.65, 3.6, 0.45, 'S', { bg: '#1d3557', fg: '#fff' });

  // ---- 2026 cc_hall 01–16: red gate drums, clock/LED heads and the lived-in waiting hall.
  // Drawing the inner lining separately keeps the earlier road-view boarding elevation intact.
  K.texture('ccHallVent',64,64,(g,w,h)=>{
    g.fillStyle='#bcbcb0';g.fillRect(0,0,w,h);
    g.fillStyle='#e3e2d4';g.beginPath();g.arc(w/2,h/2,w*.47,0,2*PI);g.fill();
    g.fillStyle='#5d625c';g.beginPath();g.arc(w/2,h/2,w*.33,0,2*PI);g.fill();
    g.fillStyle='#161c1c';g.beginPath();g.arc(w/2,h/2,w*.23,0,2*PI);g.fill();
  },[1,1]);
  K.texture('ccHallClock',256,256,(g,w,h)=>{
    g.fillStyle='#302b49';g.fillRect(0,0,w,h);g.strokeStyle='#c4ac9a';g.lineWidth=4;
    g.beginPath();g.arc(w/2,h/2,w*.43,0,2*PI);g.stroke();
    for(let i=0;i<60;i++){const a=i*PI/30,r=i%5===0?.34:.38;g.lineWidth=i%5===0?3:1;g.beginPath();g.moveTo(w/2+Math.sin(a)*w*r,h/2-Math.cos(a)*h*r);g.lineTo(w/2+Math.sin(a)*w*.41,h/2-Math.cos(a)*h*.41);g.stroke();}
    g.lineWidth=5;g.beginPath();g.moveTo(w*.5,h*.5);g.lineTo(w*.65,h*.28);g.moveTo(w*.5,h*.5);g.lineTo(w*.25,h*.45);g.stroke();
    g.fillStyle='#e5d1b5';g.beginPath();g.arc(w*.5,h*.5,4,0,2*PI);g.fill();
  },[1,1]);
  K.texture('ccHallBrick',256,128,(g,w,h)=>{
    g.fillStyle='#c9b79c';g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
      g.fillStyle=['#a56f4d','#af7855','#b47e58','#a76d4b'][(row+col+9)%4];
      g.fillRect(col*36+(row%2)*18+1,row*16+1,34,14);
    }
  },[2.16,.96]);
  const hallFace=(mat,s,t,y,w,h,face='E')=>{
    const r=F[face],n=[Math.sin(r),0,Math.cos(r)],u=[Math.cos(r),0,-Math.sin(r)],[x,z]=P(s,t);
    K.quad(mat,[[x-u[0]*w/2,y-h/2,z-u[2]*w/2],[x+u[0]*w/2,y-h/2,z+u[2]*w/2],[x+u[0]*w/2,y+h/2,z+u[2]*w/2],[x-u[0]*w/2,y+h/2,z-u[2]*w/2]],n);
  };
  const hallClock=(s,t,y,size,face='E')=>hallFace('ccHallClock',s,t,y,size,size,face);
  {
    const glassOps=bays.map(bb=>({at:bb.s+10,w:3.2,y0:0,y1:2.8}));
    // Shopfront glazing is retained only below the opaque transom and in the clerestory.
    lwall(-10,6,149,6,0,4.5,{mat:'glass',thick:.04,openings:glassOps});
    lwall(-10,6,149,6,4.5,6,{mat:0xe9e6de,thick:.16});
    lwall(-10,6,149,6,6,HALL_CROWN,{mat:'glass',thick:.04});
    lwall(-10,.3,-10,6,0,HALL_CROWN,{mat:'ccBand',thick:.3});
    lwall(149,6,149.6,.6,0,HALL_CROWN,{mat:0xd7d2c8,thick:.3});
    for(const bb of bays){
      const sc=bb.s,width=6.6;
      lwall(sc-width/2,6,sc+width/2,6,0,4.5,{mat:'ccRed',thick:.16,openings:[{at:width/2,w:3.2,y0:0,y1:2.8}]});
      hallFurnish(RECT(sc-4,4,sc+4,8),()=>{
      // 13/14: curved red cheeks, small round vents and open sliding-door leaves.
      for(const ds of [-2.45,2.45])for(let j=0;j<8;j++){
        const a=-PI/2+j*PI/8,b=-PI/2+(j+1)*PI/8;
        const at=(q,y)=>{const[x,z]=P(sc+ds+.78*Math.sin(q),6.15+.48*Math.cos(q));return[x,y,z];};
        const m=(a+b)/2;
        for(const [y0,y1] of [[.10,1.12],[1.14,2.20],[2.22,3.14]])K.quad(0xb82035,[at(a,y0),at(b,y0),at(b,y1),at(a,y1)],[AX*Math.sin(m)+EX*Math.cos(m),0,AZ*Math.sin(m)+EZ*Math.cos(m)]);
      }
      lbox(sc,6.38,6.5,.35,2.84,.55,0xa62a36,{solid:false});
      for(let ds=-2.8;ds<=2.81;ds+=.7)hallFace('ccHallVent',sc+ds,6.575,3.10,.27,.27);
      for(const ds of [-1.65,1.65]){
        lbox(sc+ds,6.12,.1,.12,0,2.9,0xc9ccce,{solid:false});
        lwall(sc+ds,6.18,sc+ds,7.15,0,2.7,{mat:'glass',thick:.035,solid:false});
      }
      lbox(sc,6.13,3.4,.14,2.8,.12,0xc9ccce,{solid:false});
      // The low northern lobby (photo21) has smaller heads; gate1 remains in the vaulted bay (photo13).
      const lowLobby=sc>=3&&sc<27,headH=lowLobby?1.6:3.3,cy=3.45+headH/2;
      lbox(sc,6.47,8.8,.18,3.45,headH,0x111418,{solid:false});
      lsign(['GATE',String(bb.p)],sc+3.35,6.58,cy+headH*.23,1.8,lowLobby?.63:1.13,'E',{bg:null,fg:'#ffffff',pxPerM:100});
      hallClock(sc+3.35,6.585,cy-headH*.22,lowLobby?.70:1.5);
      const ad=bb.p===11?['Trip.com','인스파이어 리조트','트립닷컴 국내호텔 특가']:bb.p===1?['창업의 시작','창업기업 지원 · 신용보증기금']:bb.p%3===0?['SHINSEGAE CENTRAL','센트럴시티']:['창업의 시작','창업기업 지원 · 신용보증기금'];
      // HgbY_flKpMI_16: gate 4 has a compact blue terminal name and a red
      // number plate. Its navy advertising head is absent in this dated frame.
      if(bb.p===4){
        lbox(sc,6.60,6.4,.05,3.43,1.65,0xb82035,{solid:false});
        lsign('호남선 고속터미널',sc-.5,6.66,3.76,4.9,.43,'E',{bg:'#206ea4',fg:'#ffffff',pxPerM:140});
        lsign('4',sc+2.38,6.68,4.48,.74,.94,'E',{bg:'#b32635',fg:'#fff0e6',pxPerM:140});
      }else lsign(ad,sc-1,6.58,cy,6.4,headH-.18,'E',{bg:bb.p===11?'#153383':bb.p%3===0?'#171c24':'#103244',fg:'#f3fafb',pxPerM:85});
      lsign('비상구',sc,6.61,2.62,.72,.2,'E',{bg:'#20743c',fg:'#ffffff'});
      });
    }
    // Photo01: low slatted platform canopy, granite piers and two-sided suspended blue numbers.
    const platformRoof=RECT(-10,-1.5,149,6);
    K.hpoly({tex:'metal',color:0x5d6166},platformRoof,5.2,false);K.phys.addCeiling(platformRoof,5.2,{});
    for(let ss=-9;ss<149;ss+=1.8)lbox(ss,2.25,.045,4.6,5.16,.025,{tex:'emit',color:0xf2f4f0},{solid:false});
    // Round 8 / photo01: closely spaced metal seams, granite caps and a glazed
    // boarding elevation remain visible along the platform instead of a blank opening.
    for(let ss=-9.8;ss<149;ss+=.32)lbox(ss,2.25,.017,7.35,5.145,.018,0x454b50,{solid:false});
    for(let ss=-4;ss<149;ss+=6)lcyl(ss,2.4,5.10,.13,.035,0xebe8db,{solid:false});
    for(const bb of bays){
      lbox(bb.s,4.5,4.0,3,0,.12,M.platform);
      if(bb.s+6<149){
        lbox(bb.s+6,.6,1.1,1.1,0,5.2,'ccStone');
        lbox(bb.s+6,.6,1.16,1.16,5.02,.18,0xc5bcb1,{solid:false});
        for(const yy of [1.1,2.2,3.3,4.4])lbox(bb.s+6,.6,1.115,1.115,yy,.018,0x8a8178,{solid:false});
      }
      hallFurnish(RECT(bb.s-5,-1,bb.s+5,7),()=>{
        // Photo01: open sliding leaves, stainless sill and door handles; the full
        // central 3.2 m walking aperture stays unobstructed.
        for(const side of [-1,1]){
          lbox(bb.s+side*1.87,5.87,.07,.08,.12,2.56,0xa8b0b1,{solid:false});
          lbox(bb.s+side*2.35,5.87,.86,.07,1.02,.055,0xa8b0b1,{solid:false});
          hallTube([bb.s+side*1.84,5.82,.93],[bb.s+side*1.84,5.82,1.62],.032,0xcbd0ce);
        }
        lbox(bb.s,5.88,3.26,.13,.075,.018,0xc6c8c3,{solid:false});
        lsign('승차장',bb.s+2.30,5.80,2.28,.77,.20,'W',{bg:'#80343a',fg:'#f5eee7',pxPerM:100});
      });
      lbox(bb.s-1.5,3.2,.12,.7,3.5,.9,0x1b3b8f,{solid:false});
      for(const tt of [2.96,3.44])hallTube([bb.s-1.5,tt,4.4],[bb.s-1.5,tt,5.2],.035,0x535a61);
      lsign(String(bb.p),bb.s-1.58,3.2,3.95,.6,.72,'N',{bg:'#1b3b8f',fg:'#fff',twoSided:true,offset:.02,pxPerM:100});
    }
    K.hpoly(M.asphalt,RECT(-10,0,149,3),.013,true);
  }
  {
    for(const [i,bb] of bays.entries()){
      const dest=DESTINATIONS[i%DESTINATIONS.length];
      lfloorText(String(bb.p),bb.s,-4.5,.03,2,1.6,'W',{fg:'#ffffff',bold:true});
      lfloorText(String(bb.p),bb.s,4.6,.13,.9,.7,'W',{fg:'#4a4d4f'});
      for(const ds of [-PITCH/2,PITCH/2])lbox(bb.s+ds,-6,.1,12,.025,.006,0xf2e7b1,{solid:false});
      if(i%5===2)continue;
      coach(bb.s,-3.6,F.E,i,dest);
    }
    K.hpoly(M.asphalt,RECT(-12,-18.3,151,0),.012,true);
  }
  // Night: the open bus lane and yard get light only from registered luminaires (K.streetLight).
  // heads: [ds,dt] unit directions of the arms; post:false hangs the head from a roof edge or deck face.
  const yardLamp=(s,t,heads,{h=9,post=true,reach=1.5,strength=1,y0=0}={})=>{
    if(post){lcyl(s,t,y0,.11,h-y0,0x565c5e);lcyl(s,t,y0,.2,.4,0x565c5e,{solid:false});}
    for(const [ds,dt] of heads){
      const hs=s+ds*reach,ht=t+dt*reach;
      entryTube([s,t,h-.12],[hs,ht,h],.09,0x565c5e);
      lbox(hs,ht,ds?.78:.36,dt?.78:.36,h-.07,.13,0x3c4144,{solid:false});
      lbox(hs,ht,ds?.66:.28,dt?.66:.28,h-.095,.025,{tex:'emit',color:0xffe9bd},{solid:false});
    }
    const [x,z]=P(s+heads[0][0]*reach*(heads.length>1?0:1),t+heads[0][1]*reach*(heads.length>1?0:1));
    K.streetLight?.(x,h-.1,z,strength); // one entry per lamp leaves room for neighbours in the same 10 m tile
  };
  // Twin-head masts on the line between the through lane and the yard row, floods under the platform eave between bays.
  for(let s=-4;s<147;s+=18.75)yardLamp(s,-18.1,[[0,1],[0,-1]]);
  for(const s of [3,27,56,80,104,128])yardLamp(s,-1.5,[[0,-1]],{h:5.12,post:false,reach:.55,strength:.7});
  // ---- 05/06/15: long granite seating ledges, dense planted beds and hanging bell lanterns.
  const hallLamp=(s,t)=>{
    lcyl(s,t,0,.13,3.85,0x222826);lcyl(s,t,0,.25,.15,0x222826,{solid:false});
    for(const dir of [-1,1]){
      hallCurve(u=>[s+dir*.72*u,t,3.55+.45*Math.sin(u*PI*.85)],7,.065,0x222826);
      hallTube([s+dir*.72,t,3.75],[s+dir*.72,t,3.56],.045,0x222826);
      const[x,z]=P(s+dir*.72,t);
      K.dome({x,z,y:3.48,rx:.24,ry:.18,rz:.24,seg:10,rings:4,mat:0x222826});
      lcyl(s+dir*.72,t,3.38,.15,.10,{tex:'emit',color:0xffe2a8},{solid:false});
    }
  };
  // Kiosk rear partitions must exist before any lazy furnishings are loaded.
  for(let i=0;i<bays.length-1;i++)lwall(bays[i].s+3.3,6.28,bays[i+1].s-3.3,6.28,0,4.5,{mat:0xb62432,thick:.16});
  hallFurnish(RECT(-9,5,148,19),()=>{
    let i=0;
    for(let ss=8;ss<=140;ss+=12){
      // Leave the boarding aisles clear of planting.
      if((ss>=82&&ss<=106)||(ss>=40&&ss<=78)||ss===32||ss===44)continue;
      const t=15.8;
      lbox(ss,t,8.5,2.6,0,.45,{tex:'darkstone',color:0x4c4f50},{top:0x555958});
      lbox(ss,t,7.6,1.65,.45,.30,0x42473d,{top:0x3f4f30});
      for(const ds of [-2.5,2.5]){const[x,z]=P(ss+ds,t);K.tree(x,z,{y:.75,h:ss<38?4.5:4.9+(i%2)*.5,kind:'zelkova'});}
      for(let k=0;k<6;k++){
        const bs=ss-3+k*1.2,bt=t+(k%2?.42:-.42),h=.8+(k%3)*.25;
        lcyl(bs,bt,.75,.35+(k%3)*.07,h,k%2?0x3e6b37:0x2f5a2e,{solid:false,seg:7});
        const[x,z]=P(bs,bt);K.dome({x,z,y:1.1+h*.3,rx:.55,ry:.25,rz:.35,seg:8,rings:3,mat:0x3a6738});
      }
      for(const side of [-1,1])for(let k=0;k<6;k++)if((k+i)%4!==0)lperson(ss-3.3+k*1.3,t+side*1.15,0,{sit:true,shirt:[0x222b34,0xe6e2d7,0x67674c,0x8e725f][(k+i)%4]});
      if(i%2===0)hallLamp(ss+4.7,t);
      i++;
    }
    // The spaces between drums are continuous red kiosks, not views onto the apron.
    for(let i=0;i<bays.length-1;i++){
      const a=bays[i].s+3.3,b=bays[i+1].s-3.3,ss=(a+b)/2,w=b-a;
      const kw=Math.min(w,5.4),kc=bays[i].s+6;
      lbox(kc,7.15,kw,1.9,0,.78,0xb62432,{top:0xd0c8bb});
      lbox(kc,7.15,kw,2,2.8,.6,0xb62432,{solid:false});
      for(const edge of [-1,1])lbox(kc+edge*(kw/2-.07),7.15,.14,1.9,.78,2.02,0xb62432,{solid:false});
      lwall(kc-kw/2+.15,8.12,kc+kw/2-.15,8.12,.78,2.8,{mat:'glass',thick:.035,solid:false});
      for(const ds of [-.65,.65])lbox(kc+ds,8.16,.045,.05,.8,2,0x4d5553,{solid:false});
      const emart=false,label=i%3===0?'무인발권기':'편의점'; // Round20: emart24 is the photographed island, not these unassigned gate kiosks.
      lsign(label,kc,8.19,3.10,kw-.35,.44,'E',{bg:emart?'#2a2a2a':'#eee9dc',fg:emart?'#ffffff':'#942b32',pxPerM:90});
      if(emart)lbox(kc,8.2,kw-.2,.025,2.80,.10,0xf39a1e,{solid:false});
      for(let k=0;k<9;k++)lbox(kc-kw*.4+k*kw*.09,7.6,.25,.3,.8,.16,[0xc5ac6e,0x8fa899,0x986d64][k%3],{solid:false});
      // Fine shop fittings make the glass read as a lit occupied kiosk.
      for(const yy of [1.25,1.82]){
        lbox(kc,6.65,kw-.48,.30,yy,.045,0xd2c4ad,{solid:false});
        for(let k=0;k<10;k++)lbox(kc-kw*.39+k*kw*.077,6.70,.17,.13,yy+.045,.17+(k%3)*.05,[0xd5ba84,0x7eaa9f,0xb98077,0xd4d2be][k%4],{solid:false});
      }
      lbox(kc,7.2,kw-.4,.45,2.76,.035,{tex:'emit',color:0xffe3b0},{solid:false});
      lbox(kc-kw*.29,7.88,.40,.18,.83,.32,0x303b40,{solid:false});
      hallFace({tex:'emit',color:0x789cb0},kc-kw*.29,7.99,1.03,.32,.19);
      for(const ds of [-kw*.42,kw*.42])lbox(kc+ds,8.19,.018,.025,.83,1.91,0xb9bbb3,{solid:false});
      if(i===9){
        lsign('●',kc+1.5,8.22,2.15,.7,.7,'E',{bg:null,fg:'#c92937',pxPerM:140,padding:0});
        lsign('Lotto',kc+1.5,8.25,2.15,.55,.18,'E',{bg:null,fg:'#ffffff',pxPerM:160});
      }
      void ss;
    }
    lbox(4,21,2.4,5,0,1.05,0xf4f1ea,{top:0x2b2d30});
    lsign(['종합안내','센트럴시티터미널'],4,21,3.6,4.6,.9,'N',{bg:'#4c443a',fg:'#fff',twoSided:true});
    lperson(5.6,20.2,0,{shirt:0x1d3557});
    const DIR=['층별 안내','R  옥상 주차장','1F  호남선 터미널','B1  지하철 · 신세계'];
    for(const ss of [-7,40.5,78.5])lsign(DIR,ss,19.91,2.3,1.03,1.55,'W',{bg:'#2b2b2d',fg:'#ffffff',box:.035,boxMat:0x292a2a,align:'left',bold:false,pxPerM:140});
    lsign(['지하철 3·7·9호선 · 메가박스','↓ 지하 1층  고투몰 · 신세계'],45.5,18.15,3.3,4.4,.75,'S',{bg:'#514c43',fg:'#ffffff'});
    lsign(['지하철 · 고투몰 ↓','지하 1층 연결통로'],10.2,18.15,3.3,4.2,.75,'S',{bg:'#514c43',fg:'#ffffff'});
    lsign('승차홈',49,24.75,3.3,4.4,.75,'S',{bg:'#514c43',fg:'#ffffff'});
  });
  // Round 7 / cc_hall22: the sculpture bench is the landmark in front of gate 4.
  // Photo shows one standing figure and four seated/cropped figures; no identity is inferred.
  K.material('ccBenchBronze',new K.THREE.MeshStandardMaterial({color:0x897144,metalness:.72,roughness:.42}));
  hallFurnish(RECT(28,17,136,27),()=>{
    const bronze='ccBenchBronze';
    const ell=(s,t,y,rx,ry,rz,mat=bronze)=>{const[x,z]=P(s,t);K.dome({x,z,y,rx,ry,rz,mat,hemi:false,seg:12,rings:8});};
    const limb=(a,b,d)=>hallTube(a,b,d,bronze);
    // Round19: preserve the complete sculpture/coloured seating ensemble in
    // the gate-4 gallery pocket, 7 m east of the clear filmed boarding aisle.
    for(let k=0;k<22;k++){
      const a=-3.6+k*7.2/22,b=-3.6+(k+1)*7.2/22;
      const poly=[P(33+a,24.0+.065*a*a),P(33+b,24.0+.065*b*b),P(33+b,24.62+.065*b*b),P(33+a,24.62+.065*a*a)];
      K.prism(poly,.48,.59,{mat:bronze,solid:false});
    }
    for(const ds of [-3,-1,1,3])lcyl(33+ds,24.3+.065*ds*ds,0,.065,.48,bronze,{solid:false});
    const figure=(ss,tt,standing=false,back=false)=>{
      const dir=back?-1:1,hip=standing?.90:.71,neck=standing?1.49:1.24;
      ell(ss,tt,hip+.24,.235,.34,.145);ell(ss,tt,neck+.19,.15,.20,.16);
      ell(ss,tt-dir*.025,neck+.28,.157,.12,.15,0x665337);
      ell(ss,tt+dir*.15,neck+.18,.035,.043,.045);
      // Subtle cheeks, ears and coat folds retain the full-size bronze silhouettes
      // but avoid the smooth toy-like heads in the round-7 comparison.
      for(const side of [-1,1]){
        ell(ss+side*.145,tt,neck+.17,.035,.065,.045);
        limb([ss+side*.16,tt+dir*.14,hip+.32],[ss+side*.20,tt+dir*.17,hip+.03],.018);
        limb([ss+side*.075,tt+dir*.155,neck+.23],[ss+side*.035,tt+dir*.17,neck+.22],.012);
      }
      limb([ss-.05,tt+dir*.16,neck+.10],[ss+.05,tt+dir*.16,neck+.10],.012);
      lcyl(ss,tt,neck-.06,.075,.14,bronze,{solid:false});
      for(const side of [-1,1]){
        const kneeT=tt+dir*(standing?.04:.42),kneeY=standing?.52:.52;
        limb([ss+side*.105,tt,hip],[ss+side*.15,kneeT,kneeY],.19);
        limb([ss+side*.15,kneeT,kneeY],[ss+side*.16,kneeT+dir*.08,.12],.13);
        ell(ss+side*.16,kneeT+dir*.17,.09,.11,.075,.21);
        limb([ss+side*.22,tt,neck-.07],[ss+side*.29,tt+dir*.08,hip+.12],.12);
        limb([ss+side*.29,tt+dir*.08,hip+.12],[ss+side*.19,tt+dir*.30,hip+.05],.095);
        ell(ss+side*.19,tt+dir*.30,hip+.05,.065,.045,.09);
      }
      // Lapels and restrained raised seams catch highlights on the bronze clothing.
      for(const side of [-1,1])limb([ss+side*.15,tt+dir*.14,neck-.04],[ss+side*.03,tt+dir*.16,hip+.16],.025);
    };
    figure(30.4,24.7,false,true);figure(32,24.13,false,true);
    figure(34,23.45,true,true);figure(35.2,24.5);figure(36.05,24.83);
    for(const [ss,tt,color] of [[31,22.35,0xe47c24],[34.4,22.35,0x83b627],[37.1,23.4,0x8db938]]){
      lbox(ss,tt,2.4,1.15,0,.44,color,{top:color});
      lbox(ss,tt-.4,2.4,.32,.44,.45,color,{solid:false});
      lperson(ss-.3,tt+.36,0,{sit:true,shirt:ss<32?0x34434d:0x333f33,rotY:F.E});
    }
    // cc_hall05/23: perforated metal four-seat rows, open legs and arm rests.
    for(const ss of [73,119,132]){
      lbox(ss,18.65,2.8,.09,.32,.10,0x62696b,{solid:false});
      for(const ds of [-1.12,1.12]){lbox(ss+ds,18.65,.08,.55,0,.36,0x60666a,{solid:false});}
      for(let n=0;n<4;n++){
        const seatS=ss-.99+n*.66;
        lbox(seatS,18.65,.58,.49,.43,.055,0xb2b8b7,{solid:false});
        lbox(seatS,18.40,.58,.055,.48,.46,0x989f9e,{solid:false});
        for(let row=0;row<4;row++)for(let col=0;col<6;col++)hallFace(0x50585a,seatS-.23+col*.09,18.435,.56+row*.09,.018,.022,'E');
        for(const d of [-.3,.3]){hallTube([seatS+d,18.4,.65],[seatS+d,18.9,.65],.038,0xbcc3c2);}
        if(n%3===0)lperson(seatS,18.73,0,{sit:true,rotY:F.E,shirt:0x4d535b});
      }
    }
    // cc_hall23: mustard fascia, scalloped striped awning, ribbed burgundy plinth.
    const ks=113,kt=16; // official unit28, at the far boarding-side end
    lbox(ks,kt,3.15,2.55,0,.94,0x703b2e,{top:0xe1d2aa});
    lbox(ks,kt-1.18,3.15,.15,.94,1.93,0xbf8c2b);
    for(const ds of [-1.49,1.49])lbox(ks+ds,kt,.18,2.55,.94,1.93,0xc89531);
    lbox(ks,kt,3.35,2.75,2.58,.74,0xc3932e,{solid:false});
    for(let ds=-1.45;ds<=1.45;ds+=.085)lbox(ks+ds,kt+1.29,.035,.035,.07,.82,0x4e2e28,{solid:false});
    for(let n=0;n<13;n++){
      const ss=ks-1.48+n*.247,color=n%2?0xe5cf9b:0x705239;
      const a=P(ss-.12,kt+1.36),b=P(ss+.12,kt+1.36),c=P(ss+.12,kt+1.69),d=P(ss-.12,kt+1.69);
      K.quad(color,[[a[0],2.57,a[1]],[b[0],2.57,b[1]],[c[0],2.22,c[1]],[d[0],2.22,d[1]]],[EX,.7,EZ]);
      ell(ss,kt+1.69,2.22,.115,.09,.015,color);
    }
    lsign('팥붕슈붕',ks,kt+1.40,2.96,2.7,.48,'E',{bg:null,fg:'#fff6df',pxPerM:140});
    lbox(ks,kt+.55,2.65,1.05,.95,.05,0xe9ddbf,{solid:false});
    lbox(ks-.75,kt+.8,.4,.28,1,.3,0x272e30,{solid:false});
    hallFace({tex:'emit',color:0x185ca7},ks-.75,kt+.96,1.19,.30,.2);
    for(const ds of [.2,.8]){
      lbox(ks+ds,kt+.05,.5,.65,1,.12,0xc5c5b6,{solid:false});
      for(let q=0;q<4;q++)ell(ks+ds-.15+q*.10,kt+.1,1.14,.04,.026,.10,0xc48a44);
    }
    for(const [ds,dt]of[[1.7,1.35],[-1.6,1.2]])lcyl(ks+ds,kt+dt,0,.08,.24,0xe4e1d8,{solid:false});
    lsign(['팥붕슈붕','따뜻한 붕어빵'],ks+1.60,kt,1.7,1.6,.7,'S',{bg:'#ede0c0',fg:'#693c2d',box:.035});
    lperson(ks+.3,kt-.7,0,{shirt:0xe8d4b0,rotY:F.E});
    // Photo23: the oblique side has a cream menu wrap, ribbed lower panels,
    // preparation trays and a low leaning menu board beside the little kiosk.
    lbox(ks+1.59,kt,.035,2.28,.98,1.48,0xeee0c4,{solid:false});
    lsign(['팥붕슈붕','따뜻한 붕어빵'],ks+1.62,kt,1.85,1.75,.72,'S',{bg:null,fg:'#704439',pxPerM:110});
    for(let tt=kt-1.05;tt<kt+1.08;tt+=.12)lbox(ks+1.60,tt,.035,.04,.07,.82,0x4e2e28,{solid:false});
    for(const ds of [-.2,.35,.8]){
      lcyl(ks+ds,kt-.65,1.02,.07,.21,0xd7cfb8,{solid:false});
      for(let n=0;n<3;n++)hallTube([ks+ds+.025*n,kt-.65,1.22],[ks+ds+.025*n,kt-.65,1.39],.012,0x655143);
    }
    lwall(ks-.25,kt+1.06,ks+1.25,kt+1.06,1.02,1.44,{mat:'glass',thick:.018,solid:false});
    for(const ds of [-.25,1.25])lbox(ks+ds,kt+1.07,.025,.025,1.02,.44,0xb4a58c,{solid:false});
    lbox(ks+2.02,kt+.30,.52,.08,.03,1.05,0xd9cdb2,{solid:false});
    lsign(['팥붕슈붕','붕어빵'],ks+2.02,kt+.355,.63,.43,.73,'E',{bg:'#e8dbc0',fg:'#795443',pxPerM:120});
    lbox(ks+2.02,kt+.30,.65,.48,.015,.035,0x8b7b64,{solid:false});
    // Ticket machines are modelled as four independent terminals, not a painted kiosk wall.
    for(let n=0;n<4;n++){
      const ss=38.1+n*.86;
      lbox(ss,8.65,.58,.47,0,1.64,0xdfe2dc,{top:0xb4bcb8});
      hallFace(0x27343e,ss,8.90,1.22,.44,.57);
      hallFace({tex:'emit',color:0xa2c4de},ss,8.914,1.25,.36,.43);
      lsign('승차권 발매',ss,8.93,1.73,.68,.16,'E',{bg:'#1f4666',fg:'#ffffff',pxPerM:100});
      for(const yy of [1.32,1.20,1.08])hallFace(0xe8eef0,ss,8.93,yy,.27,.04);
      lbox(ss,8.92,.29,.04,.67,.05,0x263132,{solid:false});
      lbox(ss+.19,8.93,.06,.04,.91,.12,0x384b49,{solid:false});
    }
    // Luggage sits beside passengers, keeping both continuous walking aisles clear.
    for(const [ss,tt,col]of[[19,17.7,0x606a77],[70,17.6,0x9a5e51],[113,17.6,0x424d59],[133.5,17.7,0x636a53]]){
      lbox(ss,tt,.4,.28,.06,.55,col,{solid:false});
      for(const d of [-.14,.14]){lcyl(ss+d,tt,.01,.04,.06,0x232626,{solid:false});hallTube([ss+d,tt,.6],[ss+d,tt,.96],.018,0x868d8b);}
      hallTube([ss-.14,tt,.96],[ss+.14,tt,.96],.025,0x303a3a);
    }
  });

  // Round 10 official 1F perimeter, HOS and plaza are built below.
  // 05/06: one column row, dark flared capitals and curved white lattice ribs.
  // Photo21's low lobby starts after gate1; its precise gate boundary remains an inference.
  const colS=[],vaultY=t=>8.5-.62*Math.pow((t-14.5)/8.5,2),hallDarkSlat={tex:'metal',color:0x45484c};
  for(let ss=-7;ss<=145;ss+=9.5){
    colS.push(ss);
    if(ss>=40&&ss<=138)continue; // Round20: honamR20 restores both back-fill and full-width truss bays.
    // Keep the last structural column outside the full Gate 1 sightline.
    const t=ss>=139?17.6:20.5,lowLobby=ss>=2&&ss<39,entryLobby=ss>=40&&ss<62,screenColumn=ss>=40&&ss<=69;
    lbox(ss,t,screenColumn?1.2:1.0,screenColumn?1.2:1.0,0,screenColumn?5.75:lowLobby?5.2:3.65,screenColumn?0x0d1114:'ccPolishedMarble');
    if(!screenColumn)for(let yy=1.15;yy<(lowLobby?5.1:3.6);yy+=1.15)lbox(ss,t,1.004,1.004,yy,.012,0xd4d5cc,{solid:false});
    lbox(ss,t,1.04,1.04,0,.15,0x202725,{solid:false});
    if(lowLobby){
      for(const side of [-1,1])lbox(ss,t+side*.56,.20,.12,2.6,.35,{tex:'emit',color:0xffd9a0},{solid:false});
    }else if(!entryLobby&&!(ss>=50&&ss<=78)){
      if(!screenColumn){
        const low=RECT(ss-.5,t-.5,ss+.5,t+.5),high=RECT(ss-.9,t-.9,ss+.9,t+.9);
        for(let k=0;k<4;k++){const j=(k+1)%4;K.quad(0x3a3d3f,[[low[k][0],3.65,low[k][1]],[low[j][0],3.65,low[j][1]],[high[j][0],4.45,high[j][1]],[high[k][0],4.45,high[k][1]]],[0,-1,0]);}
        K.hpoly(0x3a3d3f,high,4.45,true);
      }
      twinArch([ss,6.2],[ss,23],4.4,12.5);
      // Curved pickup branches meet the cross rib from the capital rim, rather than straight V struts.
      for(const dir of [-1,1]){const endT=t+dir*1.8,endY=4.4+Math.sqrt(156.25-Math.pow(endT-14.6,2))-Math.sqrt(156.25-16.8*16.8/4);hallCurve(u=>[ss,t+dir*(.72+u*1.08),4.45+(endY-4.45)*Math.sin(u*PI/2)],6,.16,0xeeeee3);}
    }
    if(Math.round(ss)%3===0)lsign(['← 화장실','지하철 · 식당가 ↑'],ss,t-.59,2.65,.98,.38,'W',{bg:'#353435',fg:'#ffffff',pxPerM:110});
    if((ss<40||ss>62)&&(ss<76||ss>86))lbox(ss,27.2,.75,.75,Y2,C2-Y2,'ccPolishedMarble');
  }
  hallFurnish(RECT(65,17,117,31),()=>{
    // cc_hall07/12: small black directions wrap the marble pier at eye level.
    for(const ss of [69,107]){
      lsign(['← 승차홈','도착하는 곳 ↑','택배 · 택시 →'],ss,19.94,2.48,.90,.54,'W',{bg:'#39383a',fg:'#f2efea',align:'left',bold:false,pxPerM:150,box:.025});
      lsign(['화장실 ↑','파미에스테이션 →'],ss+.52,20.5,2.48,.87,.36,'S',{bg:'#39383a',fg:'#f2efea',bold:false,pxPerM:130});
    }
    // Round11 HOS square replaces the former s113,t28 blind metal sweep.

  });
  // Gate-line ring beam carries the ribs without a second row of columns in front of the drums.
  for(const [a,b]of [[-10,50],[78,149]])hallTube([a,6.2,4.5],[b,6.2,4.5],.25,0xeeeee3);
  for(let i=0;i<colS.length-1;i++){
    const a=colS[i],b=colS[i+1];if((a<39&&b>3)||(a<78&&b>50))continue; // F18: no steel ribs below the stage coffers.
    twinArch([a,20.5],[b,20.5],4.4,9);
    twinArch([a,6.2],[b,6.2],4.4,9);
    // Photos05/06/08: the upper X lattice and suspended warm lamps carry across
    // the broad roof bays; keep every existing curved rib and its lower branch.
    hallTube([a,6.4,6.4],[b,20.3,7.68],.18,0xe5e2d2);
    hallTube([a,20.3,7.68],[b,6.4,6.4],.18,0xe5e2d2);
    hallTube([a,13.35,8.12],[b,13.35,8.12],.14,0xe5e2d2);
    for(const ss of [a+2.4,a+7.1]){
      hallTube([ss,13.35,8.12],[ss,13.35,7.43],.026,0x9fa397);
      lcyl(ss,13.35,7.30,.17,.10,0xddd8c4,{solid:false});
      lcyl(ss,13.35,7.28,.115,.025,{tex:'emit',color:0xfff1cc},{solid:false});
    }
  }
  for(const [s0,s1]of[[-10,3],[27,149]])for(let tt=6;tt<23;tt+=.5){
    const a=P(s0,tt),b=P(s1,tt),c=P(s1,tt+.5),d=P(s0,tt+.5);
    K.quad(0x777c80,[[a[0],vaultY(tt),a[1]],[b[0],vaultY(tt),b[1]],[c[0],vaultY(tt+.5),c[1]],[d[0],vaultY(tt+.5),d[1]]],[0,-1,0]);
    hallTube([s0,tt,vaultY(tt)-.025],[s1,tt,vaultY(tt)-.025],.023,0x555c60);
  }
  for(let ss=-6;ss<149;ss+=9.5)if(ss<3||ss>=27)for(const tt of [7,22])lcyl(ss,tt,vaultY(tt)-.12,.13,.035,{tex:'emit',color:0xf4f8f5},{solid:false});
  // The former dark slatted northern soffit is superseded by the frame-matched
  // white corridor ceiling below; do not leave a second ceiling hiding it.
  // Close the north lobby's missing roof/wall slot, preserving the exterior pylon only above roof level.
  const northSlot=RECT(-18,.3,-9,7);K.hpoly(hallDarkSlat,northSlot,8.6,false);K.phys.addCeiling(northSlot,8.6,{});
  for(let tt=6;tt<23;tt+=.5){
    const a=P(-10,tt),b=P(-10,tt+.5);
    K.quad(0x4a4d52,[[a[0],C1,a[1]],[b[0],C1,b[1]],[b[0],vaultY(tt+.5),b[1]],[a[0],vaultY(tt),a[1]]],[AX,0,AZ]);
  }
  // Round19 CC-C3: HgbY_flKpMI_16 is the low, white boarding corridor.
  // The existing gallery stays at 5 m. Its soffit/white face is visible below
  // the rail; the corridor ceiling stops short so the glass is not buried.
  const gate4Ceiling=RECT(3,6.2,39,19.9);
  K.hpoly(0xf4f3ef,gate4Ceiling,5.7,false);K.phys.addCeiling(gate4Ceiling,5.7,{});
  K.slab(RECT(3,21.4,39,23.1),Y2,{mat:M.f2Floor,under:0xf3f1e9,thick:.24});
  lbox(21,21.36,36,.22,4.2,.8,0xf5f2e9,{solid:false});
  rail(3,21.36,39,21.36,Y2);
  // Audit R106/R251: the 1M strip south of the gate-4 gallery also overlooks the concourse.
  rail(39,21.36,39,23,Y2);rail(39,23,61.5,23,Y2);rail(61.5,23,61.5,38.7,Y2);
  K.texture('ccGate4BuffBrick',256,128,(g,w,h)=>{
    g.fillStyle='#d5b28b';g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<7;col++){
      const x=col*43+(row%2)*21.5,y=row*16;
      g.fillStyle=['#d0ad88','#d9b790','#cba780'][(row+col+7)%3];g.fillRect(x+1,y+1,41,14);
      g.strokeStyle='#e4d6be';g.lineWidth=1;g.strokeRect(x,y,43,16);
    }
  },[1.5,.75]);
  hallFurnish(RECT(2,6,41,25),()=>{
    for(let ss=4.25;ss<39;ss+=2.5)for(let tt=7.4;tt<19.9;tt+=2.5){
      lcyl(ss,tt,5.655,.14,.025,0xd2d1c9,{solid:false,seg:16});
      lcyl(ss,tt,5.65,.10,.012,{tex:'emit',color:0xfff9ec},{solid:false,seg:16});
    }
    // Real shop units remain at t27–28, set back beyond the brick arcade.
    // Keep both 8 m department-store passage apertures free of new piers.
    for(const ss of[3.6,9.4,15.1,26.1,31.9,37.7]){
      lbox(ss,21.55,.55,.62,0,4.2,'ccGate4BuffBrick',{solid:false});
      lbox(ss,21.55,.72,.78,3.92,.28,0xe6dcc8,{solid:false});
      lbox(ss,21.55,.65,.70,0,.18,0xe6dcc8,{solid:false});
      lcyl(ss+.7,22.4,0,.30,.53,0xe9e6df,{solid:false,seg:16});
      for(let k=0;k<7;k++){
        const q=P(ss+.7+.15*Math.sin(k*2.4),22.4+.15*Math.cos(k*2.4));
        K.dome({x:q[0],z:q[1],y:.68+(k%3)*.18,rx:.18,ry:.27,rz:.17,mat:0x536d42,seg:8,rings:4});
      }
    }
    // Broad diagonal stone inlays, clipped before the retained B1 openings.
    for(let ss=4;ss<39;ss+=8)for(let t=6.5;t<20.9;t+=.35){
      const a=ss+(t-6.5)*.48,b=a+.4;
      if(b>39||H.f1.some(h=>K.pointInPoly(...P((a+b)/2,t+.175),h)))continue;
      K.hpoly(0x646663,[P(a,t),P(b,t),P(b+.168,t+.35),P(a+.168,t+.35)],.031,true);
    }
  });
  // 06/15/16: dark border bands, large black-and-white diamonds, yellow tactile route.
  // Photo21: broad, low-contrast chevron marble strips in the low northern lobby.
  K.texture('ccHallChevron',256,256,(g,w,h)=>{
    g.fillStyle='#e8e8e4';g.fillRect(0,0,w,h);
    for(let k=-4;k<8;k++)for(const side of [-1,1]){
      g.fillStyle=k%2?'#d5d6d2':'#e3e4df';g.beginPath();
      const yy=k*h/4;g.moveTo(w/2,yy);g.lineTo(w/2+side*w/2,yy+h/2);g.lineTo(w/2+side*w/2,yy+h/2+h/8);g.lineTo(w/2,yy+h/8);g.closePath();g.fill();
    }
  },[3.2,3.2]);
  for(const poly of [RECT(3,6.5,27,10.4),RECT(3,10.9,27,21.85)])K.hpoly('ccHallChevron',poly,.007,true);
  const hallFloorClear=(ss,t)=>!H.f1.some(h=>K.pointInPoly(...P(ss,t),h));
  for(const t of [10.65,22.1])for(let s=-10;s<149;s+=.5)if(hallFloorClear(s+.25,t))lbox(s+.25,t,.5,.4,.008,.006,0x3d3a36,{solid:false});
  for(let s=-6;s<149;s+=12)for(let t=6;t<28;t+=.5)if(hallFloorClear(s,t+.25))lbox(s,t+.25,.4,.5,.008,.006,0x3d3a36,{solid:false});
  for(let s=6;s<149;s+=12){
    const t=24.7;
    if([[s-1.65,t],[s+1.65,t],[s,t-1.65],[s,t+1.65]].every(q=>hallFloorClear(...q))){
      K.hpoly(0x303a39,[P(s-1.65,t),P(s,t-1.65),P(s+1.65,t),P(s,t+1.65)],.018,true);
      K.hpoly(0xefeee6,[P(s-1.18,t),P(s,t-1.18),P(s+1.18,t),P(s,t+1.18)],.020,true);
    }
  }
  for(let s=-7;s<149;s+=.5)if(hallFloorClear(s+.25,11.6)){
    lbox(s+.25,11.6,.5,.42,.022,.018,0xd4a34f,{solid:false});
    for(const dt of[-.13,0,.13])lbox(s+.25,11.6+dt,.47,.025,.041,.008,0xe8bd6c,{solid:false});
  }
  for(const bb of bays)if([1,11,13].includes(bb.p))lbox(bb.s,9.0,.42,5.2,.022,.018,0xd4a34f,{solid:false});
  for(const s of [21,124])lbox(s,32.8,.42,9.4,.022,.018,0xd4a34f,{solid:false});
  hallFurnish(RECT(-20,8,146,26.4),()=>{lcrowd(0,21.7,38,26.4,Y1,20,11);lcrowd(65,21.7,77,26.4,Y1,8,111);lcrowd(-8,10,146,12.5,Y1,38,12);lcrowd(-20,8,-11,26,Y1,10,13);});

  // Round20 user walk: the previous plan fit reflected the Sweet Park guide and
  // anchored it to the unrelated J4. Plan-right runs south along the terminal,
  // and plan-down runs west. Register the 9GATE end to the surveyed crossing.
  // The dimensions are an approximate 0.13 m/pixel photographic fit.

  // The published B1 guide spans both districts. Its west seam uses the 9GATE
  // fit. At the other end pin the lounge under the upper court and the public
  // escalator symbol to the photographed landing. The intervening fit is schematic.
  // Three shallow risers at Sweet Park. Keep the public B1
  // datum at the approach and use the raised finish throughout the Food Hall.
  const foodLevel=YB1+.48;
  const houseCourt=[3.53,135.79], houseLanding=[18.9,134.5];
  const gx=1750-1632,gy=375-457,guideLength2=gx*gx+gy*gy;
  const dx=houseLanding[0]-houseCourt[0],dz=houseLanding[1]-houseCourt[1];
  const hx=(dx*gx+dz*gy)/guideLength2,hz=(dz*gx-dx*gy)/guideLength2;
  const houseEast=(px,py)=>[houseCourt[0]+hx*(px-1632)-hz*(py-457),houseCourt[1]+hz*(px-1632)+hx*(py-457)];
  const houseSeam=1587, houseBlend=20, houseBlendStart=houseSeam-houseBlend, houseBlendEnd=houseSeam+houseBlend;
  const houseMid=(px,py)=>{
    const west=P(...BPst(1400,py)),east=houseEast(houseSeam,py),u=(px-1400)/(houseSeam-1400);
    return west.map((value,i)=>value+(east[i]-value)*u);
  };
  // The December 10 guide's north aisle is straight through this registration
  // seam. Smooth only the join at the aisle; the two photo anchors, Sweet Park,
  // the food-hall perimeter and the rooms farther from this aisle remain fixed.
  const houseBlendWeight=py=>{
    const t=Math.max(0,1-Math.max(0,(300-py)/30,(py-360)/40));
    return t*t*(3-2*t);
  };
  const HP=(px,py)=>{
    if(px<=1400)return P(...BPst(px,py));
    const prev=px<houseSeam?houseMid(px,py):houseEast(px,py);
    if(px<=houseBlendStart||px>=houseBlendEnd)return prev;
    const weight=houseBlendWeight(py);
    if(!weight)return prev;
    const t=(px-houseBlendStart)/(2*houseBlend),u=1-t;
    const a=houseMid(houseBlendStart,py),joint=houseEast(houseSeam,py),b=houseEast(houseBlendEnd,py);
    // Quadratic corner rounding matches both unaltered edge tangents.
    return prev.map((v,i)=>v+weight*(u*u*a[i]+2*u*t*joint[i]+t*t*b[i]-v));
  };
  const HPst=(px,py)=>{const q=HP(px,py);return[localS(q),localT(q)];};
  const houseCuts=[1400,houseBlendStart,houseBlendStart+5,houseBlendStart+10,houseBlendStart+15,houseSeam,
    houseSeam+5,houseSeam+10,houseSeam+15,houseBlendEnd];
  // Shared floor, ceilings and walls use the same sampled curved join.
  const HRect=(x0,y0,x1,y1)=>{
    const edge=y=>[x0,...(houseBlendWeight(y)?houseCuts:[1400,houseSeam]).filter(x=>x>x0&&x<x1),x1].map(x=>HP(x,y));
    return [...edge(y0),...edge(y1).reverse()];
  };
  const BP=(px,py)=>P(...BPst(px,py));
  const BRect=(x0,y0,x1,y1)=>[BP(x0,y0),BP(x1,y0),BP(x1,y1),BP(x0,y1)];
  // The official HOS plan has real notches, not filled bounding rectangles.
  const B1_WHITE=[[1531,534,1564,551],[1463,502,1488,589],[1521,418,1550,432],[1675,563,1698,589]];
  const BPrism=(r,y,h,mat,solid=true,project=BRect,cutout)=>{
    let pieces=[r];
    for(const cut of B1_WHITE){const next=[];for(const q of pieces){
      const a=Math.max(q[0],cut[0]),b=Math.max(q[1],cut[1]),c=Math.min(q[2],cut[2]),d=Math.min(q[3],cut[3]);
      if(a>=c||b>=d){next.push(q);continue;}
      for(const v of [[q[0],q[1],a,q[3]],[c,q[1],q[2],q[3]],[a,q[1],c,b],[a,d,c,q[3]]])if(v[2]-v[0]>.01&&v[3]-v[1]>.01)next.push(v);
    }pieces=next;}
    for(const q of pieces){
      const poly=project(...q);
      const fragments=cutout&&polygonsOverlap(poly,cutout)?subtractFloorRects(poly,[cutout]):[poly];
      for(const fragment of fragments)K.prism(fragment,y,y+h,{mat,solid,walkTop:solid});
    }
  };
  const shopHeadroom=4.2;
  const BWall=(a,b,mat=0xd8cdb9,project=BP,top=YB1+shopHeadroom)=>{
    if(project===HP)for(const px of houseCuts){
      if((a[0]-px)*(b[0]-px)>=0)continue;
      const py=a[1]+(b[1]-a[1])*(px-a[0])/(b[0]-a[0]);
      if(px!==1400&&px!==houseSeam&&!houseBlendWeight(py))continue;
      const cut=[px,py];BWall(a,cut,mat,project,top);BWall(cut,b,mat,project,top);return;
    }
    const qa=project(...a),qb=project(...b),L=Math.hypot(qb[0]-qa[0],qb[1]-qa[1]),n=Math.max(1,Math.ceil(L/.22));
    let run=null;
    for(let i=0;i<=n;i++){
      const u=i/n,q=[qa[0]+(qb[0]-qa[0])*u,qa[1]+(qb[1]-qa[1])*u];
      const blocked=i===n||b1Reserved(...q,.65);
      if(!blocked&&run===null)run=q;
      if(blocked&&run!==null){if(Math.hypot(q[0]-run[0],q[1]-run[1])>.05)K.wall(...run,...q,YB1,top,{mat,thick:.12});run=null;}
    }
  };
  // All cabinet footprints stay inside grey cells. White plan strips remain open passages.
  const BSign=(name,r,front='S',height=2.6)=>{
    const[x0,y0,x1,y1]=r,cx=(x0+x1)/2,cy=(y0+y1)/2;
    const a=front==='N'||front==='S'?BP(x0,front==='N'?y0:y1):BP(front==='W'?x0:x1,y0);
    const b=front==='N'||front==='S'?BP(x1,front==='N'?y0:y1):BP(front==='W'?x0:x1,y1);
    const c=BP(cx,cy),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;if(nx*(m[0]-c[0])+nz*(m[1]-c[1])<0){nx=-nx;nz=-nz;}
    sign(name,{x:m[0]+nx*.12,z:m[1]+nz*.12,y:YB1+height,w:Math.max(.65,L-.2),h:.42,rotY:Math.atan2(nx,nz),bg:'#43382f',fg:'#fff5dd',bold:true,box:0});
  };
  const sweetLiftST=(px,py)=>BPst(px,py);
  // Both photographed Famille escalator lanes need clearance along the full incline.
  const rampEnds=[[18.9,134.5],[22.9,144.8]].map(([x,z])=>[(x-OX)*AX+(z-OZ)*AZ,(x-OX)*EX+(z-OZ)*EZ]);
  const rampClear=[rampEnds[0][0]-1.3,Math.min(...rampEnds.map(q=>q[1]))-1.75,rampEnds[1][0]+1.3,Math.max(...rampEnds.map(q=>q[1]))+1.75];
  const B1_KEEP_CLEAR=[rampClear,[-4,15.7,11,20.6],[31,15.7,46,20.6],[13.25,33.4,15.75,38.15],[157,-8.2,164,-3.4],[19.7,32,22.3,43.5],[-26,10,-6.5,15.5],
    ...[[1054,523],[1411,472]].map(q=>{const[s,t]=sweetLiftST(...q);return q[0]===1411?[s-1.55,t-1.4,s+1.55,t+3.8]:[s-1.55,t-3.8,s+1.55,t+1.4];}),
    (()=>{const[s,t]=HPst(1544,459);return[s-4,t-1.1,s+1.55,t+1.1];})(),[73.6,14.6,78.4,17.5]];
  // A retained through-route starts inside the schematic Kikukawa cell after the gate/core fit.
  // Keep a customer aisle from that arrival to the nearest clear customer aisle; no tenant cell is relocated.
  const B1_ROUTE_START=[-93.4,57.8],B1_ROUTE_END=P(60,19.75);
  const routeDistance=(x,z)=>{
    const a=B1_ROUTE_START,b=B1_ROUTE_END,dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  };
  const routeAxis=[B1_ROUTE_END[0]-B1_ROUTE_START[0],B1_ROUTE_END[1]-B1_ROUTE_START[1]],routeLength=Math.hypot(...routeAxis),routeNormal=[-routeAxis[1]/routeLength,routeAxis[0]/routeLength];
  const routePoly=[[-.8,-1.05],[-.8,1.05],[routeLength+.8,1.05],[routeLength+.8,-1.05]].map(([along,side])=>[B1_ROUTE_START[0]+routeAxis[0]*along/routeLength+routeNormal[0]*side,B1_ROUTE_START[1]+routeAxis[1]*along/routeLength+routeNormal[1]*side]);
  const polygonsOverlap=(a,b)=>{
    for(const poly of [a,b])for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],nx=-(q[1]-p[1]),nz=q[0]-p[0],aa=a.map(v=>v[0]*nx+v[1]*nz),bb=b.map(v=>v[0]*nx+v[1]*nz);
      if(Math.max(...aa)<Math.min(...bb)||Math.max(...bb)<Math.min(...aa))return false;
    }return true;
  };
  const b1Reserved=(x,z,pad=.35)=>{
    const s=(x-OX)*AX+(z-OZ)*AZ,t=(x-OX)*EX+(z-OZ)*EZ;
    return routeDistance(x,z)<.85+pad||B1_KEEP_CLEAR.some(r=>s>r[0]-pad&&s<r[2]+pad&&t>r[1]-pad&&t<r[3]+pad);
  };
  const b1Safe=(r,project=BPst)=>{
    const[x0,y0,x1,y1]=r,poly=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(q=>project(...q));
    // Polygon clipping catches a long sheared edge crossing a core even if every vertex is outside.
    if(polygonsOverlap(poly.map(q=>P(...q)),routePoly))return false;
    return !B1_KEEP_CLEAR.some(q=>{
      let p=poly;
      for(const f of [v=>q[0]-.4-v[0],v=>v[0]-q[2]-.4,v=>q[1]-.4-v[1],v=>v[1]-q[3]-.4])p=clipHalf(p,f);
      return p.length>2;
    });
  };
  // Round18 D4–D6: independent HOS materials, sampled from the supplied B1 frames.
  K.texture('ccHosHoney',256,512,(g,w,h)=>{
    const veneer=g.createLinearGradient(0,0,w,0);
    for(const [at,shade] of [[0,'#9b6135'],[.05,'#bf8246'],[.31,'#b8793f'],[.51,'#ca9050'],[.78,'#c08749'],[1,'#ad703a']])veneer.addColorStop(at,shade);
    g.fillStyle=veneer;g.fillRect(0,0,w,h);
    for(let i=0;i<80;i++){const x=i*3.4;g.strokeStyle=i%4?'rgba(107,66,38,.18)':'rgba(255,208,131,.2)';g.lineWidth=.8;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+12,160,x-10,330,x+4,h);g.stroke();}
    g.fillStyle='#a76a2d';g.fillRect(0,0,2,h);
  },[1.5,3]);
  K.texture('ccHosParquet',512,512,(g,w,h)=>{
    g.fillStyle='#3b3a3f';g.fillRect(0,0,w,h);
    for(let a=0;a<4;a++)for(let b=0;b<4;b++){
      g.save();g.translate(a*128+64,b*128+64);if((a+b)%2)g.rotate(PI/2);
      for(let n=0;n<4;n++){const yy=-63+n*32;g.fillStyle=['#454147','#555052','#37373b','#696159'][(a+b+n)%4];g.fillRect(-63,yy,125,30);for(let k=0;k<4;k++){g.strokeStyle='rgba(235,225,204,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(-62,yy+4+k*6);g.bezierCurveTo(-20,yy+16+k*2,15,yy-3+k*7,62,yy+7+k*5);g.stroke();}}
      g.restore();g.fillStyle=(a+b)%2?'#d9bd70':'#eee7d8';g.fillRect(a*128-5,b*128-5,10,10);
    }
  },[1.4,1.4]);
  K.texture('ccHosStoneHerringbone',512,512,(g,w,h)=>{
    g.fillStyle='#c3c1b9';g.fillRect(0,0,w,h);
    g.save();g.translate(w/2,h/2);g.rotate(PI/4);
    for(let i=-8;i<8;i++)for(let j=-8;j<8;j++){
      const x=i*64,y=j*64;g.fillStyle=['#b8b8b1','#d0cec6','#bfc0b9','#d9d5cb'][(i+j+32)%4];
      g.fillRect(x,y,62,14);g.fillRect(x+48,y+16,14,46);
      g.strokeStyle='rgba(245,242,229,.35)';g.lineWidth=.8;g.beginPath();g.moveTo(x+2,y+6);g.lineTo(x+58,y+9);g.stroke();
    }g.restore();
  },[2.1,2.1]);
  K.texture('ccHosUplight',128,256,(g,w,h)=>{
    g.clearRect(0,0,w,h);const grad=g.createRadialGradient(w/2,h*.96,2,w/2,h*.9,h*.85);
    grad.addColorStop(0,'rgba(255,239,132,.92)');grad.addColorStop(.24,'rgba(255,196,64,.48)');grad.addColorStop(1,'rgba(255,176,45,0)');g.fillStyle=grad;g.fillRect(0,0,w,h);
  },[1,1],{transparent:true});
  const rampClearPoly=RECT(...rampClear);
  const courtR=Math.atan2(.358,.934),courtA=Math.sin(courtR),courtB=Math.cos(courtR);
  const courtP=(s,t)=>[4+courtA*s+courtB*t,137+courtB*s-courtA*t];
  const housePrism=(r,y,h,mat,solid=true)=>BPrism(r,y,h,mat,solid,HRect,rampClearPoly);
  const houseSafe=r=>b1Safe(r,HPst);
  // This freestanding bar faces the foot of the JAJU belts (walk 1304).
  // The global warp for the perimeter shops put its counter across the
  // lounge up escalator. Register the island in the court frame instead.
  const kiboPoint=(px,py)=>courtP(-3.85+(py-400)*.067,11.9+(px-1630)*.115);
  const kiboRect=(a,b,c,d)=>[kiboPoint(a,b),kiboPoint(c,b),kiboPoint(c,d),kiboPoint(a,d)];
  const hosRect=cell=>cell.name==='키보 아츠아츠'?kiboRect:HRect;
  // Register the customer side before streaming the furniture, for map search too.
  const orderPoint=(shop,[x,z],y,yaw)=>K.interact({shop,x,y,z,yaw,floor:'B1',r:1.48,label:shop+' · 주문'});
  const hosB1Cell=cell=>{
    const base=cell.rect_display[0]>=1400?foodLevel:YB1;
    const r=cell.rect_display,[x0,y0,x1,y1]=r,dx=x1-x0,dy=y1-y0,front=cell.front;
    const superstar=cell.name==='슈퍼스타',kibo=cell.name==='키보 아츠아츠',sushi=cell.name==='김수사',arabica=cell.name==='%아라비카';
    const BP=kibo?kiboPoint:HP,BRect=hosRect(cell);
    const b1Safe=kibo?r=>!polygonsOverlap(BRect(...r),routePoly):houseSafe;
    const BPrism=kibo?(r,y,h,mat,solid)=>K.prism(BRect(...r),y,y+h,{mat,solid,walkTop:solid}):housePrism;
    // u follows the shop front, v runs inward.
    const uv=(u,v)=>front==='N'?[x0+u*dx,y0+v*dy]:front==='S'?[x1-u*dx,y1-v*dy]:front==='W'?[x0+v*dx,y1-u*dy]:[x1-v*dx,y0+u*dy];
    const wr=(u0,v0,u1,v1)=>{const p=uv(u0,v0),q=uv(u1,v1);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];};
    const wp=(u,v)=>BP(...uv(u,v)),a=wp(0,0),b=wp(1,0),c=wp(.5,.5),m=wp(.5,0);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),dep=Math.hypot(...wp(.5,1).map((v,i)=>v-m[i]));
    const nx=(m[0]-c[0])/Math.hypot(m[0]-c[0],m[1]-c[1]),nz=(m[1]-c[1])/Math.hypot(m[0]-c[0],m[1]-c[1]),rot=Math.atan2(nx,nz);
    const barV=Math.min(.4,1.25/dep),barBack=barV+Math.min(.16,.58/dep),seatV=Math.max(.08,barV-.6/dep);
    const barMid=(barV+barBack)/2, seats=[];
    if(arabica){
      const [entryX,entryZ]=BP(x0,392);
      orderPoint(cell.name,[entryX-.24*nx,entryZ-.24*nz],base,rot);
    }else{
      const n=sushi?10:Math.max(3,Math.floor(len*.84/.68));
      for(let i=0;i<n;i++){
        const u=.1+.8*(i+.5)/n,q=wp(u,seatV);
        if(b1Reserved(...q,.28))continue;
        const [px,py]=uv(u,barMid),centre=wp(u,barMid);
        const clear=!B1_WHITE.some(([a,b,c,d])=>px>a-2&&px<c+2&&py>b-2&&py<d+2)
          &&!K.pointInPoly(...centre,rampClearPoly);
        seats.push({i,u,q,centre,clear});
      }
      // Face the nearest free seat at map arrival. Long bars also take orders at either end.
      const free=seats.filter(s=>s.clear&&s.i%3===2).sort((a,b)=>Math.abs(a.u-.5)-Math.abs(b.u-.5));
      for(const {u} of free)orderPoint(cell.name,wp(u,Math.max(.015,barV-1.08/dep)),base,rot);
    }
    return {base,r,x0,superstar,kibo,sushi,arabica,BP,BRect,b1Safe,BPrism,wr,wp,
      len,dep,nx,nz,rot,barV,barBack,seatV,barMid,seats};
  };
  const renderRestaurant=(cell,layout)=>{
    const {base,r,x0,superstar,kibo,sushi,arabica,BP,BRect,b1Safe,BPrism,wr,wp,
      len,dep,nx,nz,rot,barV,barBack,seatV,barMid,seats}=layout;
    const box=(u0,v0,u1,v1,y,h,mat,solid=false)=>{const rr=wr(u0,v0,u1,v1);if(!solid||b1Safe(rr))BPrism(rr,base+y,h,mat,solid);};
    const cyl=(u,v,y,rad,h,mat)=>{const q=wp(u,v);if(K.pointInPoly(...q,rampClearPoly))return;K.cyl({x:q[0],z:q[1],y:base+y,r:rad,h,mat,seg:12,solid:false});};
    const service=tableService(K,cell.name,base,facadeGround);
    if(arabica){
      // The published bay has a single opening between plan y=373 and 411.
      // Keep the two original solid worktops and their footprint.
      K.hpoly({tex:'wood',color:0xd8c6a7},BRect(...r),base+.031,true);
      box(.07,barV,.93,barBack,0,.99,0xe4e5df,true);
      box(.17,.79,.83,.92,0,.87,0xd2d0c6,true);
      box(.025,.97,.975,.995,0,3.3,0xe0dfd6);
      const [entryX,entryZ]=BP(x0,392);
      arabicaFront(K,entryX+.22*nx,base,entryZ+.22*nz,rot);
      // Leave clear space at the espresso machine and the two cup trays.
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const u=side*(1.36+.18*i),v=1.97*.82-.22;
        service.setting([entryX+nz*u-nx*v,entryZ-nx*u-nz*v],base+1.065,rot,i);
      }
      service.finish();
      return;
    }
    const plinth=superstar?0xc2452d:{tex:'wood',color:0x6b4226};
    K.hpoly(superstar?{tex:'ccHosParquet',gloss:.5}:{tex:'wood',color:0xd4b17b,gloss:.3},BRect(...r),base+.031,true);
    // Honey/charcoal rear wall with an amber wash; every fixture remains within its tenant cell.
    box(.025,.97,.975,.995,0,3.3,superstar?0x2b2b2b:'ccHosHoney');
    for(let u=.08;u<.96;u+=1.5/Math.max(1,len)){
      box(u-.015,.95,u+.015,.968,.08,3.18,0x6b4226);
      const z=wp(u,.945),ux=Math.cos(rot),uz=-Math.sin(rot);
      K.quad('ccHosUplight',[[z[0]-ux*.4,base+.06,z[1]-uz*.4],[z[0]+ux*.4,base+.06,z[1]+uz*.4],[z[0]+ux*.4,base+2.9,z[1]+uz*.4],[z[0]-ux*.4,base+2.9,z[1]-uz*.4]],[nx,0,nz]);
    }
    // Recessed golden coffers only over counters; the atrium itself stays completely open.
    box(.03,.12,.97,.96,3.22,.09,{color:0xd7ba7c,gloss:.5});
    box(.09,.2,.91,.89,3.18,.035,0xb19256);
    if(sushi||kibo||superstar)for(let u=.1;u<.9;u+=.2){
      box(u,.24,Math.min(.9,u+.17),.86,3.16,.025,{color:0xc9a35a,gloss:.5});
      cyl(u+.075,.5,3.12,.065,.025,{tex:'emit',color:0xc99862});
    }
    for(const v of [.18,.91])box(.08,v,.92,v+.012,3.17,.025,{tex:'emit',color:0xffc98a});
    if(kibo){
      // Shallow rounded stainless bar following the island's rounded plan front.
      const pts=[[.08,barBack],[.92,barBack],[.92,barV+.03],[.88,barV],[.12,barV],[.08,barV+.03]].map(q=>wp(...q));
      if(b1Safe(wr(.08,barV,.92,barBack))){K.prism(pts,base,base+.99,{mat:plinth});K.prism(pts,base+.99,base+1.05,{mat:{tex:'metal',color:0xb1b4b0,gloss:.5},solid:false});}
    }else{
      box(.07,barV,.93,barBack,0,.99,plinth,true);
      box(.065,barV-.012,.935,barBack+.012,.99,.06,{tex:'wood',color:0x8f5b31,gloss:.5});
    }
    if(sushi){
      // U counter flanks the chefs; its open kitchen faces the B1 lounge on the north edge.
      for(const u of [.07,.84]){box(u,barBack,u+.09,.82,0,.99,plinth,true);box(u-.01,barBack,u+.10,.84,.99,.06,{tex:'wood',color:0x9c693b,gloss:.5});}
      box(.34,.74,.66,.9,0,.87,{tex:'wood',color:0xbc8748},true);
      for(let u=.35;u<.66;u+=.1)for(const y of [.16,.43,.69]){box(u,.731,u+.085,.746,y,.22,0xac703a);cyl(u+.043,.724,y+.11,.035,.025,0x8f5c2d);}
    }
    const left=wp(.1,barMid),right=wp(.9,barMid);
    // Follow the edge of the sheared plan. Its inward axis need not
    // be perpendicular to the counter or to the wall behind it.
    const tangent=Math.atan2(left[1]-right[1],right[0]-left[0]);
    const servingAngle=tangent+(Math.cos(tangent-rot)<0?PI:0);
    for(const {i,u,q,centre,clear} of seats){
      cyl(u,seatV,.04,.23,.05,0x3a3129);cyl(u,seatV,.09,.045,.57,0x5b4936);cyl(u,seatV,.66,.23,.08,superstar?0xc2452d:0x795136);
      // Curved timber backs and individual place settings, not the former loose round cafe tables.
      for(let k=0;k<7;k++){const th=rot+PI/2+k*PI/6;K.box({x:q[0]+Math.sin(th)*.23,z:q[1]+Math.cos(th)*.23,y:base+.75,w:.11,d:.045,h:.22,rotY:th,mat:superstar?0xa5412f:0x84582e,solid:false});}
      if(i%3!==2)K.person(q[0],base+.24,q[1],{sit:true,rotY:rot+PI,shirt:[0xd7c9b6,0x4b5754,0x5a4b45,0x8c8b7a][i%4]});
      if(clear)service.setting(centre,base+1.05,servingAngle,i);
    }
    service.finish();
    if(sushi){
      // Six flank stools complete the photographed U, sixteen seats in total.
      for(const u of [.035,.965])for(const v of [barBack+.12,.59,.76]){
        const q=wp(u,v);cyl(u,v,.04,.23,.05,0x3a3129);cyl(u,v,.09,.045,.57,0x5b4936);cyl(u,v,.66,.23,.08,0x795136);
        box(u-.025,v-.024,u+.025,v+.024,.75,.22,0x84582e);
        K.person(q[0],base+.24,q[1],{sit:true,rotY:rot+(u<.5?-PI/2:PI/2),shirt:0x8a8374});
      }
      // Glass-topped drawer chest on the lounge-facing side, clear of the centre aisle.
      const chest=wp(.16,-.035),st=[(chest[0]-OX)*AX+(chest[1]-OZ)*AZ,(chest[0]-OX)*EX+(chest[1]-OZ)*EZ];
      lbox(...st,.5,1.6,base,.9,'ccHosHoney');
      lbox(...st,.52,1.62,base+.9,.28,'glass',{solid:false});
      for(const dt of[-.52,0,.52])for(const yy of [.16,.43,.70]){
        lbox(st[0]-.255,st[1]+dt,.022,.48,base+yy,.23,0xb57434,{solid:false});
        const q=P(st[0]-.28,st[1]+dt);K.dome({x:q[0],z:q[1],y:base+yy+.1,rx:.035,ry:.035,rz:.035,hemi:false,mat:0x815020,seg:8,rings:4});
      }
    }
    // Open cooking worktop, dishes, taps and supported staff behind the bar.
    box(.17,.79,.83,.92,0,.87,{tex:'metal',color:0xaeb0a8},true);
    for(let i=0;i<Math.max(3,Math.floor(len));i++){const u=.2+.6*i/Math.max(3,Math.floor(len));for(let j=0;j<4;j++)cyl(u,.84,.89+j*.018,.08,.014,0xeee9df);}
    for(const u of [.30,.67]){const q=wp(u,Math.max(barBack+.85/dep,.62));if(!b1Reserved(...q,.32)){K.person(q[0],base,q[1],{rotY:rot,shirt:0xf0ece1});K.cyl({x:q[0],z:q[1],y:base+1.63,r:.12,h:.16,mat:0xf2f0e8,seg:10,solid:false});}}
    if(superstar){
      // Three densely stocked orange-backlit bottle shelves, as in photo 07.
      box(.07,.925,.93,.95,1.12,1.65,{tex:'emit',color:0xc46e36});
      for(const yy of [1.18,1.72,2.26]){
        box(.07,.87,.93,.94,yy,.045,0x5a3828);
        for(let i=0;i<32;i++){const u=.09+.82*(i+.5)/32;cyl(u,.89,yy+.05,.035,.20,[0x3d4930,0x84502e,0xd0b880,0x382c22][i%4]);cyl(u,.89,yy+.25,.016,.08,0x9c805a);box(u-.022/len,.878,u+.022/len,.894,yy+.10,.075,0xe9dcc2);}
      }
      box(.01,.035,.99,.18,2.92,.25,0xf1eadb);
    }else if(kibo){
      // Five hanging light boxes and shaded task lamps in the view from
      // the descending belt. Thin horizontal shades sit in front of the glass.
      const frame=0x3b2e26;
      box(.03,.13,.97,.19,2.68,.54,frame);
      box(.045,.124,.955,.135,2.72,.46,{tex:'emit',color:0xffe8b9});
      for(let yy=2.74;yy<3.18;yy+=.048)box(.045,.116,.955,.124,yy,.012,frame);
      for(let i=0;i<6;i++){
        const u=.04+i*.184;
        box(u-.004,.108,u+.004,.16,2.68,.54,frame);
        cyl(u,.125,3.22,.016,-base-3.55,frame);
        if(i===0||i===5)continue;
        cyl(u,.46,2.1,.014,1.08,frame);
        cyl(u,.46,2.03,.085,.09,{tex:'emit',color:0xffe2a0});
        cyl(u,.46,2.10,.116,.06,0xb58b5a);
      }
      box(.055,.939,.945,.961,1.09,1.9,0xbab2a3);
      for(let i=0;i<=8;i++)box(.05+.111*i,.929,.056+.111*i,.94,1.09,1.87,frame);
      for(const y of [1.1,1.98,2.94])box(.05,.929,.945,.94,y,.032,frame);
    }
    const label=superstar?'Superstar':kibo?'KATSU & TAPAS':cell.name;
    const q=wp(.5,superstar?.03:kibo?.11:.055);
    sign(label,{x:q[0],z:q[1],y:base+(superstar?3.04:kibo?2.99:2.83),w:Math.min(len-.3,superstar?4.6:kibo?1.17:6),h:superstar?.48:kibo?.21:.38,rotY:rot,bg:superstar?null:kibo?'#e7dcc2':'#443122',fg:kibo?'#2d2822':'#fff3de',font:superstar?'Georgia,serif':SERIF,italic:superstar,pxPerM:120});
  };
  const hosB1Finish=()=>{
    const BP=HP,BPst=HPst,BRect=HRect,BPrism=housePrism;
    // Pull the ribs and their wood inlays into the 23-pixel public strip.
    const x0=1400,x1=1618,y0=321.5,y1=341.5,ym=(y0+y1)/2;
    for(const r of [[1400,320,1785,343],[1559,343,1580,589],[1698,398,1714,589]])K.hpoly({tex:'ccHosParquet',gloss:.5},BRect(...r),foodLevel+.033,true);
    for(const y of [y0,y1-2.2])K.hpoly({tex:'wood',color:0xc98a3e,gloss:.3},BRect(x0,y,x1,y+2.2),foodLevel+.036,true);
    const xyz=(px,py,h)=>{const q=BP(px,py);return[q[0],foodLevel+h,q[1]];};
    // White fan/rib plaster, flat at crown and gently radiused near each flank.
    const arch=(px,yy=0)=>{
      for(let i=0;i<12;i++){
        const a=i/12,b=(i+1)/12,pa=y0+1+(y1-y0-2)*a,pb=y0+1+(y1-y0-2)*b;
        const h=u=>3.02+.28*Math.pow(Math.sin(PI*u),.22)+yy;
        entryTubeWorld(xyz(px,pa,h(a)),xyz(px,pb,h(b)),.12,0xf4eee2);
      }
      for(const py of [y0+1,y1-1])entryTubeWorld(xyz(px,py,.2),xyz(px,py,3.02+yy),.12,0xf4eee2);
    };
    for(let px=x0;px<x1;px+=12)arch(px);
    for(let px=x0;px<x1;px+=12){
      const next=Math.min(px+12,x1);
      K.quad(0xe0d2bb,[xyz(px,y0+1,3.28),xyz(next,y0+1,3.28),xyz(next,y1-1,3.28),xyz(px,y1-1,3.28)],[0,-1,0]);
      // Recess the light ribbon between the curved ribs at the two shoulders.
      for(const flank of [y0+1.56,y1-1.56]){
        entryTubeWorld(xyz(px,flank,3.15),xyz(next,flank,3.15),.042,{tex:'emit',color:0xffeed0});
      }
    }
    for(let px=x0+5;px<x1;px+=30)for(const py of [y0+.8,y1-.8]){
      const q=BP(px,py);K.cyl({x:q[0],z:q[1],y:foodLevel,r:.19,h:.38,mat:0xb67831,seg:16,solid:false});
      K.cyl({x:q[0],z:q[1],y:foodLevel+.38,r:.065,h:2.6,mat:'ccHosHoney',seg:12,solid:false});
      for(const [h,r,d] of [[.04,.195,.035],[.36,.198,.04],[1.74,.094,.03],[2.03,.094,.03]]){
        K.cyl({x:q[0],z:q[1],y:foodLevel+h,r,h:d,mat:b1Brass,seg:12,solid:false});
      }
      K.dome({x:q[0],z:q[1],y:foodLevel+1.9,rx:.15,ry:.15,rz:.15,hemi:false,mat:{tex:'emit',color:0xffedce},seg:16,rings:7});
    }
    const entryX=1465; // inset portal leaves a real 2.7m standoff inside the enclosure
    // Honey panel returns anchor the portal to its wall; gaps remain at bar fronts.
    for(const[a,b]of [[1400,1403],[1494,1532]])for(const py of [y0-.6,y1+.6]){
      BPrism([a,py-.45,b,py+.45],foodLevel,3.28,'ccHosHoney',false);
    }
    for(const rr of [[entryX-1.1,266,entryX+1.1,y0],[entryX-1.1,y1,entryX+1.1,378]])BPrism(rr,foodLevel,3.44,'ccHosHoney',false);
    // Entrance portal faces the interior connection at the start of the north passage.
    for(const py of [y0,y1])BPrism([entryX-1.2,py-1.2,entryX+1.2,py+1.2],foodLevel,3.18,'ccHosHoney',false);
    BPrism([entryX-1.2,y0,entryX+1.2,y1],foodLevel+2.99,.44,'ccHosHoney',false);
    // HP shears the corridor. Align the letters to the exposed panel edge,
    // not the walkway centreline: those angles differ in this guide transform.
    const a=BP(entryX-1.2,y0),b=BP(entryX-1.2,y1),from=BP(entryX-5,ym);
    const m=a.map((v,i)=>(v+b[i])/2),span=Math.hypot(b[0]-a[0],b[1]-a[1]);
    let nx=(a[1]-b[1])/span,nz=(b[0]-a[0])/span;
    if(nx*(from[0]-m[0])+nz*(from[1]-m[1])<0){nx=-nx;nz=-nz;}
    const axis=Math.atan2(nx,nz);
    // Keep the lettering on the wood rather than straddling its top edge.
    for(const [height,h,depth,mat] of [[2.935,.49,.06,'ccHosHoney'],[3.405,.048,.09,b1Brass],
        [2.92,.04,.09,0x745033],[2.912,.012,.065,{tex:'emit',color:0xffebbc}]]){
      K.box({x:m[0]+nx*.035,z:m[1]+nz*.035,y:foodLevel+height,w:span+.30,h,d:depth,rotY:axis,mat,solid:false});
    }
    sign('HOUSE OF SHINSEGAE',{x:m[0]+nx*.078,z:m[1]+nz*.078,y:foodLevel+3.114,
      w:Math.min(span-.28,2.7),h:.25,rotY:axis,bg:null,fg:'#4d2a14',font:SERIF,pxPerM:180});
    const st=BPst(entryX-5,y1+4);lbox(st[0],st[1],.42,.12,foodLevel,1.48,0x4d3926,{solid:false});
    lsign(['하우스 오브 신세계','푸드홀'],st[0],st[1]+.07,foodLevel+1.04,.38,.6,'E',{bg:'#f1e5cc',fg:'#5c422b',font:SERIF});
    // Reeded glazing appears on the flanks without closing the corridor or any shop entry.
    for(const px of [1404,1504])for(const py of [y0+.25,y1-.25]){
      const a=BP(px,py),b=BP(px+9,py);
      K.wall(...a,...b,foodLevel+.6,foodLevel+2.75,{mat:'glass',thick:.025,solid:false});
      for(let k=0;k<=9;k++)entryTubeWorld(xyz(px+k,py,.6),xyz(px+k,py,2.75),.012,0xbaa478);
      for(const yy of [.6,1.65,2.75])entryTubeWorld(xyz(px,py,yy),xyz(px+9,py,yy),.045,0x93612e);
    }
  };
  // Canonical cells, not a generated tenant sequence. Black partitions are traced separately below.
  const B1_CELLS=[
    {"zone":"sweet_north","name":"시코르","rect_display":[1116,266,1237,320],"front":"S","kind":"beauty","arrival":[1176.5,336],"aliases":["CHICOR"]},
    {"zone":"sweet_north","name":"팝업","rect_display":[1237,266,1264,320],"front":"S","kind":"bakery"},
    {"zone":"sweet_north","name":"아임도넛","rect_display":[1264,266,1333,320],"front":"S","kind":"bakery","arrival":[1308.85,340],"aliases":["I’m donut?","I'm donut?"]},
    {"zone":"sweet_north","name":"렌위치","rect_display":[1333,266,1400,320],"front":"S","kind":"bakery","arrival":[1366.5,336],"aliases":["Lenwich"]},
    {"zone":"sweet","name":"케이스티파이","rect_display":[1033,345,1078,397],"front":"E","kind":"accessory","arrival":[1094,371],"aliases":["CASETiFY"]},
    {"zone":"sweet","name":"S.style ACC","rect_display":[1033,398,1097,453],"front":"S","kind":"accessory","arrival":[1065,459]},
    {"zone":"sweet","name":"배스 앤 바디 웍스","rect_display":[1098,398,1164,453],"front":"S","kind":"beauty","arrival":[1172,425],"lookAt":[1131,425.5],"aliases":["Bath & Body Works"]},
    {"zone":"sweet","name":"포트넘앤메이슨","rect_display":[1081,509,1164,533],"front":"E","kind":"tea","arrival":[1189,521],"aliases":["Fortnum & Mason"],"pitchDeg":3},
    {"zone":"sweet","name":"하츠베이커리","rect_display":[1032,540,1079,595],"front":"E","kind":"bakery","arrival":[1087,570],"aliases":["HAZ Bakery","하츠 베이커리"],"pitchDeg":-5},
    {"zone":"sweet","name":"이모야 킨지로","rect_display":[1032,596,1079,654],"front":"E","kind":"bakery","arrival":[1089,625],"aliases":["Imoya Kinjiro","이모야킨지로"]},
    {"zone":"sweet","name":"비스퀴테리 M.O","rect_display":[1032,655,1079,716],"front":"E","kind":"bakery","arrival":[1089,666],"lookAt":[1062,688],"pitchDeg":5,"aliases":["Biscuiterie M.O","비스퀴테리 엠오"]},
    {"zone":"sweet","name":"피에르 마르콜리니","rect_display":[1032,717,1079,777],"front":"E","kind":"chocolate","arrival":[1087,747],"aliases":["Pierre Marcolini"]},
    {"zone":"sweet","name":"어나더팜","rect_display":[1136,809,1210,850],"front":"N","entrance":"W","kind":"grocery","arrival":[1173,832],"aliases":["Another Palm"]},
    {"zone":"sweet","name":"폼폼푸린 베이커리 카페","rect_display":[1032,842,1089,894],"front":"N","kind":"cafe","arrival":[1060.5,826],"aliases":["Pompompurin"]},
    {"zone":"sweet","name":"마리메꼬","rect_display":[1090,842,1134,894],"front":"N","kind":"accessory","arrival":[1112,826]},
    {"zone":"sweet","name":"밴루엔 아이스크림","rect_display":[1344,488,1400,544],"front":"W","kind":"icecream","arrival":[1328,516]},
    {"zone":"sweet","name":"파이브가이즈","rect_display":[1344,545,1400,624],"front":"W","kind":"food"},
    {"zone":"sweet","name":"치폴레","rect_display":[1344,625,1400,718],"front":"W","kind":"food","arrival":[1332,671.5],"aliases":["Chipotle"]},
    {"zone":"sweet","name":"파이브가이즈","rect_display":[1276,550,1328,605],"front":"W","kind":"food","arrival":[1254,541],"lookAt":[1279,577],"pitchDeg":7,"aliases":["Five Guys"]},
    {"zone":"sweet","name":"치폴레","rect_display":[1281,610,1328,718],"front":"W","kind":"food"},
    {"zone":"sweet","name":"차지","rect_display":[1277,731,1332,777],"front":"N","kind":"cafe","arrival":[1284,723],"lookAt":[1304,744],"pitchDeg":5,"aliases":["CHAGEE"]},
    {"zone":"sweet","name":"부창제과","rect_display":[1223,732,1265,777],"front":"W","kind":"bakery","arrival":[1211,754.5]},
    {"zone":"sweet_islands","name":"크림한상 / 1994 양과점","rect_display":[1095,551,1120,578],"front":"N","kind":"bakery","arrival":[1107.5,539]},
    {"zone":"sweet_islands","name":"구뜨몽떼","rect_display":[1122,551,1147,564],"front":"N","kind":"bakery","arrival":[1134.5,539]},
    {"zone":"sweet_islands","name":"레브두","rect_display":[1122,565,1147,578],"front":"E","kind":"bakery","arrival":[1151,571.5]},
    {"zone":"sweet_islands","name":"팝업","rect_display":[1095,579,1120,605],"front":"N","kind":"bakery"},
    {"zone":"sweet_islands","name":"마담 피에르 오제","rect_display":[1122,579,1147,605],"front":"E","kind":"bakery","arrival":[1151,592]},
    {"zone":"sweet_islands","name":"키친205","rect_display":[1155,551,1178,578],"front":"N","kind":"bakery","arrival":[1166.5,539],"aliases":["Kitchen 205"]},
    {"zone":"sweet_islands","name":"쇼토","rect_display":[1180,551,1206,578],"front":"N","kind":"bakery","arrival":[1193,535]},
    {"zone":"sweet_islands","name":"시즈니크","rect_display":[1155,580,1178,605],"front":"W","kind":"bakery","arrival":[1149,592.5],"aliases":["Seasonique"]},
    {"zone":"sweet_islands","name":"쉐프조","rect_display":[1180,580,1206,605],"front":"E","kind":"bakery","arrival":[1218,592.5]},
    {"zone":"sweet_islands","name":"깰끄쇼즈 / 르솔레이 / 아우치+터치","rect_display":[1223,551,1264,578],"front":"N","kind":"bakery","arrival":[1243.5,535]},
    {"zone":"sweet_islands","name":"크라눌레","rect_display":[1223,580,1244,605],"front":"W","kind":"bakery","arrival":[1211,592.5]},
    {"zone":"sweet_islands","name":"팝업","rect_display":[1245,580,1264,605],"front":"N","kind":"bakery"},
    {"zone":"sweet_islands","name":"마망갸또","rect_display":[1095,610,1120,636],"front":"W","kind":"bakery","arrival":[1087,623]},
    {"zone":"sweet_islands","name":"만나당","rect_display":[1122,610,1147,636],"front":"E","kind":"bakery","arrival":[1151,623]},
    {"zone":"sweet_islands","name":"이스트우드","rect_display":[1155,610,1178,636],"front":"W","kind":"bakery","arrival":[1149,623]},
    {"zone":"sweet_islands","name":"삐아프","rect_display":[1180,610,1206,636],"front":"E","kind":"bakery","arrival":[1218,623]},
    {"zone":"sweet_islands","name":"팝업","rect_display":[1223,610,1264,636],"front":"N","kind":"bakery"},
    {"zone":"sweet_islands","name":"한과미의식","rect_display":[1095,638,1147,662],"front":"W","kind":"bakery","arrival":[1087,650]},
    {"zone":"sweet_islands","name":"팝업","rect_display":[1155,638,1178,662],"front":"N","kind":"bakery"},
    {"zone":"sweet_islands","name":"해피해피 케이크","rect_display":[1180,638,1206,662],"front":"E","kind":"bakery","arrival":[1218,650]},
    {"zone":"sweet_islands","name":"팝업","rect_display":[1223,638,1264,662],"front":"N","kind":"bakery"},
    {"zone":"sweet_islands","name":"프랑스 루브르바게트","rect_display":[1095,665,1147,691],"front":"W","kind":"bakery","arrival":[1087,678]},
    {"zone":"sweet_islands","name":"산스커피","rect_display":[1095,693,1147,718],"front":"W","kind":"bakery","arrival":[1087,705.5]},
    {"zone":"sweet_islands","name":"한정선","rect_display":[1155,665,1206,718],"front":"E","kind":"bakery","arrival":[1214,719],"lookAt":[1186,711],"pitchDeg":-4},
    {"zone":"sweet_islands","name":"오뜨르 베이커리","rect_display":[1223,665,1264,691],"front":"E","kind":"bakery","arrival":[1276,678]},
    {"zone":"sweet_islands","name":"팝업","rect_display":[1223,693,1264,718],"front":"E","kind":"bakery"},
    {"zone":"sweet_islands","name":"태극당","rect_display":[1094,725,1129,749],"front":"W","kind":"bakery","arrival":[1087,740]},
    {"zone":"sweet_islands","name":"버터베이커리","rect_display":[1132,725,1168,749],"front":"N","kind":"bakery","arrival":[1150,721],"aliases":["Butter Bakery"]},
    {"zone":"sweet_islands","name":"르빵","rect_display":[1170,725,1206,749],"front":"E","kind":"bakery","arrival":[1218,740]},
    {"zone":"sweet_islands","name":"스코프","rect_display":[1095,752,1150,777],"front":"S","kind":"bakery","arrival":[1122.5,793]},
    {"zone":"sweet_islands","name":"장 블랑제리","rect_display":[1152,752,1206,777],"front":"S","kind":"bakery","arrival":[1179,793],"aliases":["쟝블랑제리"]},
    {"zone":"hos","name":"키쿠카와","rect_display":[1424,285,1493,320],"front":"S","kind":"food"},
    {"zone":"hos","name":"슈퍼스타","rect_display":[1533,285,1618,320],"front":"S","kind":"bar"},
    {"zone":"hos","name":"%아라비카","rect_display":[1344,343,1389,462],"front":"W","kind":"cafe","arrival":[1328,402.5],"aliases":["응커피","% Arabica"]},
    {"zone":"hos","name":"키쿠카와","rect_display":[1435,343,1493,377],"front":"N","kind":"food"},
    {"zone":"hos","name":"타치바나","rect_display":[1494,343,1548,432],"front":"E","kind":"food"},
    {"zone":"hos","name":"키보 아츠아츠","rect_display":[1600,345,1660,400],"front":"S","kind":"food"},
    {"zone":"hos","name":"미도한우함박","rect_display":[1714,397,1785,443],"front":"W","kind":"food"},
    {"zone":"hos","name":"혼","rect_display":[1714,444,1785,489],"front":"W","kind":"food"},
    {"zone":"hos","name":"자주한상","rect_display":[1714,490,1785,589],"front":"W","kind":"food"},
    {"zone":"hos","name":"김수사","rect_display":[1580,529,1698,589],"front":"N","kind":"food"},
    {"zone":"hos","name":"미가훠궈","rect_display":[1463,444,1531,589],"front":"E","kind":"food"},
    {"zone":"hos","name":"아이스크림 소사이어티","rect_display":[1532,485,1558,589],"front":"E","kind":"icecream"},
    {"zone":"sweet","name":"팝업","rect_display":[1059,487,1164,507],"front":"S","kind":"bakery"}
  ];
  const b1PlanOutline=[[1032,345],[1078,345],[1078,266],[1400,266],[1400,755],[1343,755],[1343,894],[1032,894]].map(q=>BP(...q));
  K.withSharedShell('shinsegae',()=>K.slab(b1PlanOutline,YB1,{mat:{tex:'marble',color:0xe5dacc,gloss:.5},under:false,ceil:false,edge:false,holes:H.b1}));
  // 9GATE bridges the market's south wall and the newly registered B1 plan.
  // The exact fit is approximate; its direction and extent follow the supplied
  // photo walk, rather than the old J4 entrance on the opposite side.
  {
    const [mouthS,mouthT]=BPst(...gate9Plan);
    const a=gate9MarketApproach, b=P(mouthS+2.95,mouthT), d=[b[0]-a[0],b[1]-a[1]], len=Math.hypot(...d), n=[-d[1]/len*3.25,d[0]/len*3.25];
    const poly=[[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]];
    K.slab(poly,YB1,{mat:{tex:'marble',color:0xe5dacc,gloss:.5},under:false,ceil:false,edge:false});
    K.hpoly(0xf0e5d3,poly,-1.45,false);
    K.wall(...poly[0],...poly[1],YB1,-1.45,{mat:0xe6dac8,thick:.16});
    K.wall(...poly[3],...poly[2],YB1,-1.45,{mat:0xe6dac8,thick:.16});
    K.zone({name:'9GATE 연결통로',floor:'B1',sub:'신세계 마켓 · 스위트 파크',poly,y0:YB1,y1:-1.4,priority:8});
  }
  const B1_REGIONS=[
    ['sweet_north','스위트 파크 북측', [1032,266,1400,488]],
    ['sweet','스위트 파크 외곽 매장',[1032,488,1400,895]],
    ['sweet_islands','스위트 파크 디저트 아일랜드',[1089,540,1268,780]],
    ['hos','하우스 오브 신세계 푸드홀',[1400,266,1786,589]],
  ];
  // FeFx7kfWgdo_181/193: pale marble field with small black diamonds, not
  // the former equal-area dark checkerboard. Cream coves and brass remain.
  K.texture('ccB1Checker',256,256,(g,w,h)=>{
    g.fillStyle='#f3eee4';g.fillRect(0,0,w,h);g.strokeStyle='#cec9c0';g.lineWidth=.8;
    for(let i=-2;i<=3;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128+256,256);g.stroke();g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128-256,256);g.stroke();}
    g.fillStyle='#202321';for(let r=0;r<=2;r++)for(let c=0;c<=2;c++){const x=c*128,y=r*128;g.beginPath();g.moveTo(x-32,y);g.lineTo(x,y-32);g.lineTo(x+32,y);g.lineTo(x,y+32);g.closePath();g.fill();}
  },[2.4,2.4]);
  K.texture('ccBodyPlaid',128,128,(g,w,h)=>{g.fillStyle='#f1eee6';g.fillRect(0,0,w,h);for(let a=0;a<4;a++)for(let b=0;b<4;b++)if((a+b)%2){g.fillStyle=(a%2)?'#526a7f':'#899ba5';g.fillRect(a*32,b*32,32,32);}},[.8,.8],{lazy:true});
  K.texture('ccBodyScreen',256,160,(g,w,h)=>{
    const wash=g.createLinearGradient(0,0,w,h);wash.addColorStop(0,'#60385e');wash.addColorStop(.55,'#d56fa0');wash.addColorStop(1,'#a67bba');g.fillStyle=wash;g.fillRect(0,0,w,h);
    for(const[x,y,r]of[[213,39,35],[197,112,41],[238,83,29]]){g.strokeStyle='#eeb4ce';g.lineWidth=7;g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke();}
    g.fillStyle='#f1d9e6';g.fillRect(51,46,37,81);g.fillStyle='#c58da9';g.fillRect(55,58,29,54);g.fillStyle='#33203c';g.fillRect(59,36,21,13);
    g.fillStyle='#fff4f7';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText('배스 앤 바디 웍스',123,149);
  },[2.1,1.25],{lazy:true});
  const b1White=0xf0e5d3,b1Brass=0xa78b55,b1Wood={tex:'wood',color:0x806143};
  // FeFx7kfWgdo_181: the little oak house is the near end of the long
  // Bath & Body Works plan cell, not a distant counter across the passage.
  const bodyKiosk=()=>{
    const [ss,tt]=BPst(1131,425.5),front=ss+1.28,oak={tex:'wood',color:0xb39160,gloss:.3};
    // 4 x 2.5 m oak house, centred inside Bath & Body Works and facing plan south.
    lbox(ss,tt,2.5,4,YB1,.12,{color:0x242627,gloss:.5});
    lbox(ss,tt,2.42,3.92,YB1+.12,2.86,oak);
    lbox(front,tt,.055,3.42,YB1+.46,2.05,'ccBodyPlaid',{solid:false});
    for(const dt of [-1.89,1.89]){
      lbox(ss,tt+dt,2.52,.18,YB1+.12,2.86,oak,{solid:false});
      lbox(front+.025,tt+dt,.12,.23,YB1+.25,2.72,0xc4a476,{solid:false});
    }
    for(const yy of [.23,.48,2.52,2.91])lbox(front+.04,tt,.12,3.83,YB1+yy,.10,0x8d6c43,{solid:false});
    for(let dt=-1.45;dt<1.6;dt+=.73){
      lbox(front+.065,tt+dt,.04,.62,YB1+2.66,.18,0x947344,{solid:false});
      lbox(front+.09,tt+dt,.02,.51,YB1+2.69,.12,0xc09b65,{solid:false});
    }
    lbox(ss,tt,2.78,4.25,YB1+3,.13,0x40484b,{solid:false});
    const roof=(s,t,y)=>{const p=P(s,t);return[p[0],YB1+y,p[1]];};
    const e=[roof(ss-1.39,tt-2.13,3.12),roof(ss-1.39,tt+2.13,3.12),roof(ss+1.39,tt+2.13,3.12),roof(ss+1.39,tt-2.13,3.12)];
    const r=[roof(ss,tt-1.65,3.55),roof(ss,tt+1.65,3.55)];
    K.quad(0x4c5355,[e[0],e[1],r[1],r[0]],[-AX,1,-AZ]);K.quad(0x41494c,[e[2],e[3],r[0],r[1]],[AX,1,AZ]);
    K.quad(0x50585a,[e[3],e[0],r[0],r[0]],[-EX,1,-EZ]);K.quad(0x50585a,[e[1],e[2],r[1],r[1]],[EX,1,EZ]);
    lbox(front+.095,tt,.07,2.22,YB1+.96,1.33,0x151b20,{solid:false});
    const a=P(front+.14,tt-1.04),b=P(front+.14,tt+1.04);
    K.quad('ccBodyScreen',[[a[0],YB1+1.01,a[1]],[b[0],YB1+1.01,b[1]],[b[0],YB1+2.21,b[1]],[a[0],YB1+2.21,a[1]]],[AX,0,AZ]);
    lsign('Bath & Body Works',front+.17,tt,YB1+2.44,3,.23,'S',{bg:null,fg:'#e8f8ff',pxPerM:150});
    for(const side of [-1,1]){
      const faceT=tt+side*2.015;
      lbox(ss,faceT,1.17,.025,YB1+.72,1.63,0xe0d6b9,{solid:false});
      for(let i=0;i<12;i++){
        const a=PI*i/12,b=PI*(i+1)/12;
        entryTube([ss+.58*Math.cos(a),faceT,YB1+2.05+.58*Math.sin(a)],[ss+.58*Math.cos(b),faceT,YB1+2.05+.58*Math.sin(b)],.08,0x8d6a3e);
      }
      for(const d of [-.58,0,.58])entryTube([ss+d,faceT,YB1+.72],[ss+d,faceT,YB1+2.05],.055,0x8d6a3e);
      for(const yy of [1.12,1.65])entryTube([ss-.58,faceT,YB1+yy],[ss+.58,faceT,YB1+yy],.04,0x8d6a3e);
      for(const yy of [.75,1.18,1.61])lbox(ss,faceT+side*.035,1.13,.09,YB1+yy,.025,0xd7c7a4,{solid:false});
      for(let level=0;level<3;level++)for(let i=0;i<8;i++){
        const stockS=ss-.47+i*.135;
        lcyl(stockS,faceT+side*.025,YB1+.76+level*.43,.037,.17,[0xc8b174,0xc6a9a5,0xdce1d8][i%3],{seg:8,solid:false});
        lcyl(stockS,faceT+side*.025,YB1+.93+level*.43,.028,.025,b1Brass,{seg:8,solid:false});
      }
    }
    const ps=ss+.3,pt=tt+2.65;
    lcyl(ps,pt,YB1,.40,.60,0x252d27,{seg:16});
    lcyl(ps,pt,YB1+.6,.09,2.25,0x716149,{seg:8,solid:false});
    for(let leaf=0;leaf<12;leaf++){
      const a=leaf*PI/6,dx=Math.cos(a),dz=Math.sin(a),c=P(ps,pt);
      const root=[c[0],YB1+2.8,c[1]],tip=[c[0]+dx*1.20,YB1+2.45,c[1]+dz*1.20],mid=[c[0]+dx*.67,YB1+3.12,c[1]+dz*.67];
      entryTubeWorld(root,mid,.025,0x596247);entryTubeWorld(mid,tip,.018,0x596247);
      for(let j=1;j<6;j++){
        const u=j/6,xx=c[0]+dx*1.2*u,zz=c[1]+dz*1.2*u,yy=YB1+2.8+.35*Math.sin(u*PI)-.35*u;
        for(const side of [-1,1])K.quad(leaf%2?0x4c633b:0x627345,[[xx,yy,zz],[xx-dz*.32*(1-u)*side,yy-.10,zz+dx*.32*(1-u)*side],[xx+dx*.18,yy-.04,zz+dz*.18],[xx,yy,zz]],[0,1,0]);
      }
    }
  };
  // Round 18 Sweet Park: every fixture is expressed in the corrected official-plan frame.
  const checker=checkerFinish(K),restaurantReturn=endWall(K);
  const displayGlass=K.material('ccSweetRefrigeratedGlass',new K.THREE.MeshPhongMaterial({
    color:0xd9f4ec,specular:0xffffff,shininess:80,opacity:.145,transparent:true,depthWrite:false
  }));
  K.texture('ccSweetBrick',256,128,(g,w,h)=>{
    g.fillStyle='#e9ddc3';g.fillRect(0,0,w,h);g.strokeStyle='#c2b49c';g.lineWidth=1.6;
    for(let j=0;j<4;j++)for(let i=-1;i<4;i++)g.strokeRect(i*85+(j%2)*42,j*32,85,32);
  },[.45,.28]);
  K.texture('ccSweetFieldstone',256,128,(g,w,h)=>{
    g.fillStyle='#aaa391';g.fillRect(0,0,w,h);
    for(let j=-1;j<4;j++)for(let i=-1;i<5;i++){
      const x=i*61+(j%2)*30,y=j*40;g.fillStyle=['#424746','#393d3c','#555650'][(i+j+12)%3];
      g.beginPath();g.moveTo(x+3,y+8);g.lineTo(x+47,y+2);g.lineTo(x+59,y+27);g.lineTo(x+31,y+38);g.lineTo(x+2,y+31);g.closePath();g.fill();
    }
  },[1.2,.6]);
  const spBounds=r=>{const a=BPst(r[0],r[1]),b=BPst(r[2],r[3]);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];};
  const chocolateCell=B1_CELLS.find(cell=>cell.name==='피에르 마르콜리니');
  const [chocS0,chocT0,chocS1,chocT1]=spBounds(chocolateCell.rect_display);
  const chageeCeiling=spBounds([1280,737,1329,760]);
  const spFinish=(r,y,mat,repeat=1.3)=>{
    const[s0,t0,s1,t1]=spBounds(r);
    // A single 48 × 53 m face can have its centre outside the neighbouring
    // page, leaving a visible hole at the doorway. Keep each patch's UVs in
    // the same continuous grid when the area renderer clips the far patches.
    for(let a=s0;a<s1;a+=8)for(let b=t0;b<t1;b+=8){
      const c=Math.min(a+8,s1),d=Math.min(b+8,t1);
      const corners=[[a,b],[c,b],[c,d],[a,d]];
      K.quad(mat,corners.map(([s,t])=>{const [x,z]=P(s,t);return [x,y,z];}),[0,1,0],
        corners.map(([s,t])=>[(s-s0)/repeat,(t-t0)/repeat]));
    }
  };
  const spGlobe=(s,t,y,r=.16)=>{const[x,z]=P(s,t);K.dome({x,z,y,rx:r,ry:r,rz:r,hemi:false,seg:10,rings:6,mat:{tex:'emit',color:0xfff4dd}});};
  const spChandelier=(s,t,brass)=>{
    const y=YB1+3.95;
    lcyl(s,t,y,.028,.9,brass,{solid:false});
    for(let i=0;i<20;i++){const a=i*PI/10,b=(i+1)*PI/10;entryTube([s+.54*Math.cos(a),t+.54*Math.sin(a),y],[s+.54*Math.cos(b),t+.54*Math.sin(b),y],.045,brass);}
    for(let i=0;i<6;i++){const a=i*PI/3,ss=s+.54*Math.cos(a),tt=t+.54*Math.sin(a);lcyl(ss,tt,y-.20,.018,.42,brass,{solid:false});spGlobe(ss,tt,y+(i%2?.22:-.20));}
    spGlobe(s,t,y-.35,.18);
  };
  const spVault=(cs,ct,drawVault)=>{
    const [x,z]=P(cs,ct);
    drawVault(x,YB1,z,R);
    // The chocolate shop and the tea bar have photographed pendant or backlit ceilings.
    const tenantLamps=(cs>=chocS0&&cs<=chocS1&&ct>=chocT0&&ct<=chocT1)
      ||(cs>=chageeCeiling[0]&&cs<=chageeCeiling[2]&&ct>=chageeCeiling[1]&&ct<=chageeCeiling[3]);
    if(!tenantLamps)spChandelier(cs,ct,b1Brass);
  };
  const spPillar=(s,t)=>{
    if(b1Reserved(...P(s,t),.7))return;
    lbox(s,t,.58,.58,YB1,3.45,'ccSweetBrick');
    for(const yy of [.08,3.16,3.35])lbox(s,t,.69,.69,YB1+yy,.07,yy===3.16?0x453a2a:b1Brass,{solid:false});
  };
  const spStaff=(s,t,face)=>{
    if(b1Reserved(...P(s,t),.4))return;
    lperson(s,t,YB1,{shirt:0xece8df,pants:0x373b35,h:1.67,rotY:F[face]});
    lcyl(s,t,YB1+1.63,.12,.10,0x3f6b45,{solid:false});
    const ds=face==='N'?-.14:face==='S'?.14:0,dt=face==='E'?.14:face==='W'?-.14:0;
    lbox(s+ds,t+dt,face==='N'||face==='S'?.045:.32,face==='N'||face==='S'?.32:.045,YB1+.49,.58,0x3f6b45,{solid:false});
  };
  const pastryDisplay=pastryCases(K);
  const spVitrine=(r,seed=0,stock=true,middleShelf=true,customDisplay,chefsStage=false)=>{
    if(!b1Safe(r))return false;
    const[s0,t0,s1,t1]=spBounds(r),s=(s0+s1)/2,t=(t0+t1)/2,ds=s1-s0,dt=t1-t0,cut=Math.min(.25,ds*.22,dt*.16);
    const shape=(pad=0)=>[[s0+cut-pad,t0-pad],[s1-cut+pad,t0-pad],[s1+pad,t0+cut-pad],[s1+pad,t1-cut+pad],[s1-cut+pad,t1+pad],[s0+cut-pad,t1+pad],[s0-pad,t1-cut+pad],[s0-pad,t0+cut-pad]].map(p=>P(...p));
    // 30 cm white marble apron, then an 8 cm dark outline; no raised collision curb.
    K.hpoly({tex:'marble',color:0x17191a},shape(.38),YB1+.028,true);
    K.hpoly({tex:'marble',color:0xf2eee4},shape(.30),YB1+.030,true);
    if(customDisplay){
      K.prism(shape(),YB1,YB1+1.0,{side:false,top:false,bottom:false});
      customDisplay(s,t);
      return true;
    }
    K.prism(shape(),YB1,YB1+.70,{mat:{tex:'wood',color:0x63422a}});
    if(chefsStage){
      // Green-veined top and brass band in the opening photo. Keep the
      // same solid polygon underneath the display.
      K.prism(shape(.055),YB1+.69,YB1+.748,{mat:b1Brass,solid:false,top:false,bottom:false});
      K.prism(shape(.06),YB1+.748,YB1+.80,{
        mat:{tex:'marble',color:0x717f64,gloss:.68},top:{tex:'marble',color:0xc9c7ae,gloss:.60},solid:false
      });
      // Curved service glass, with a small radius at the upper visitor edge.
      // Each ring doubles as the short-end glass; no collision or ceiling is added.
      const stops=[[.81,-.026],[.98,-.026],[1.045,-.040],[1.10,-.078],[1.131,-.133]];
      const rings=stops.map(([,pad])=>shape(pad));
      for(let j=0;j<rings.length-1;j++)for(let i=0;i<8;i++){
        const k=(i+1)%8,a=rings[j][i],b=rings[j][k],c=rings[j+1][k],d=rings[j+1][i];
        const lo=YB1+stops[j][0],hi=YB1+stops[j+1][0];
        const u=new K.THREE.Vector3(b[0]-a[0],0,b[1]-a[1]);
        const v=new K.THREE.Vector3(d[0]-a[0],hi-lo,d[1]-a[1]);
        const normal=u.cross(v).normalize().toArray();
        K.quad('glass',[[a[0],lo,a[1]],[b[0],lo,b[1]],[c[0],hi,c[1]],[d[0],hi,d[1]]],normal);
      }
      const top=rings.at(-1);
      K.hpoly('glass',top,YB1+stops.at(-1)[0],true);
      K.prism(shape(-.137),YB1+1.119,YB1+1.134,{mat:b1Brass,solid:false,top:false,bottom:false});
      K.prism(shape(-.141),YB1+1.108,YB1+1.116,{mat:{tex:'emit',color:0xffe2ac},solid:false,top:false,bottom:false});
      for(const yy of [.08,.66])K.prism(shape(.015),YB1+yy,YB1+yy+.025,{mat:b1Brass,solid:false,top:false,bottom:false});
    }else{
      K.prism(shape(.06),YB1+.70,YB1+.80,{mat:{tex:'marble',color:0xece3cf,gloss:.7},solid:false});
      // Bronze lower lip and the continuous green edge of the toughened glass.
      K.prism(shape(.009),YB1+.78,YB1+.805,{mat:0xe2c18d,solid:false,top:false,bottom:false});
      K.prism(shape(.004),YB1+.032,YB1+.073,{mat:0x352620,solid:false,top:false,bottom:false});
      K.prism(shape(-.025),YB1+.805,YB1+1.13,{mat:displayGlass,solid:false,bottom:false});
      K.prism(shape(-.023),YB1+1.105,YB1+1.124,{mat:{tex:'emit',color:0xfff1d7},solid:false,top:false,bottom:false});
      for(const yy of [.08,.66,1.13])K.prism(shape(.015),YB1+yy,YB1+yy+.025,{mat:b1Brass,solid:false,top:false,bottom:false});
      const pp=shape(-.025);for(const[x,z]of pp)entryTubeWorld([x,YB1+.80,z],[x,YB1+1.14,z],.022,b1Brass);
    }
    if(middleShelf){
      const shelf=shape(-.041);
      K.prism(shelf,YB1+.96,YB1+.972,{mat:displayGlass,side:0x91aca0,bottom:false,solid:false});
      for(const [x,z] of shelf)K.box({x,z,y:YB1+.942,w:.047,d:.047,h:.018,rotY:R,mat:b1Brass,solid:false});
    }
    // Brand-specific pastries occupy the bottom of these two cases.
    const upperOnly=middleShelf&&!stock&&['시즈니크','크라눌레'].includes(B1_CELLS[seed]?.name);
    if((stock||upperOnly)&&B1_CELLS[seed].zone==='sweet_islands'){
      const [x,z]=P(s,t);
      if(pastryDisplay(B1_CELLS[seed].name,seed,x,YB1+.80,z,R,dt,ds,upperOnly))stock=false;
    }
    const rows=Math.max(1,Math.floor((ds-.22)/.27)),cols=Math.max(1,Math.floor((dt-.22)/.27));
    for(let i=0;stock&&i<rows;i++)for(let j=0;j<cols;j++){
      const ss=s0+.14+(i+.5)*(ds-.28)/rows,tt=t0+.14+(j+.5)*(dt-.28)/cols;
      lbox(ss,tt,.23,.23,YB1+.81,.018,0xe7ddc5,{solid:false});
      if((i+j+seed)%4===0){
        lbox(ss,tt,.12,.20,YB1+.83,.06,[0xf0dbc0,0xd7c9ad,0x8b5434][seed%3],{solid:false});
        lbox(ss,tt,.125,.035,YB1+.891,.008,0x6c4a32,{solid:false});
      }else{
        // Three tapered lobes read as a croissant instead of a repeated spherical cake.
        for(const[off,rx,rz]of [[-.045,.033,.034],[0,.055,.044],[.045,.033,.034]]){
          const[x,z]=P(ss+off,tt+Math.abs(off)*.35);K.dome({x,z,y:YB1+.84,rx,ry:.030,rz,mat:[0xc88c45,0xdba559,0xb97a38][(i+j)%3],seg:8,rings:3});
        }
      }
      if((i+j)%3===0)lbox(ss,tt,.12,.17,YB1+.98,.075,[0xd9b17a,0xe7cf9b,0x764a31][(seed+i)%3],{solid:false});
    }
    // Stop the narrow battens before the chamfer. At the angled corners
    // they would hang in the air beyond the face of the wood.
    for(let u=t0+cut+.05;u<t1-cut-.03;u+=.17)lbox(s0-.009,u,.02,.035,YB1+.15,.43,0x9b7750,{solid:false});
    return true;
  };
  const spArchFront=(cell)=>{
    // The eastern edge on the customer guide is +s. All four arches face
    // this continuous aisle, with the width of each shop spanning local t.
    const [,t0,s1,t1]=spBounds(cell.rect_display),t=(t0+t1)/2,s=s1-.03,w=t1-t0-.35;
    const oak={tex:'wood',color:0xad8151,gloss:.3};
    for(const side of [t0+.18,t1-.18])spPillar(s-.15,side);
    lbox(s,t,.30,w,YB1+2.20,.42,'ccSweetFieldstone',{solid:false});
    lbox(s+.10,t,.18,w,YB1+2.64,.42,oak,{solid:false});
    lsign(cell.name,s+.21,t,YB1+2.73,w*.76,.26,'S',{bg:'#191e1b',fg:'#f5e5b7',font:SERIF,bold:false,pxPerM:150});
    const glassPoint=(offset,height)=>{const[x,z]=P(s-.04,t+offset);return[x,height,z];};
    for(let i=0;i<20;i++){
      const a=PI*i/20,b=PI*(i+1)/20;
      const ta=Math.cos(a)*w/2,tb=Math.cos(b)*w/2,base=YB1+3.02;
      const ha=base+1.05*Math.sin(a),hb=base+1.05*Math.sin(b);
      entryTube([s,t+ta,ha],[s,t+tb,hb],.14,oak);
      K.quad('glass',[glassPoint(0,base),glassPoint(ta,ha),glassPoint(tb,hb),glassPoint(0,base)],[AX,0,AZ]);
    }
    for(let offset=-w/2+.25;offset<w/2;offset+=.40){
      const height=1.02*Math.sqrt(Math.max(0,1-offset*offset/(w*w/4)));
      lbox(s,t+offset,.10,.045,YB1+3.04,height,oak,{solid:false});
    }
    for(const h of [.32,.66])lbox(s,t,.09,w*Math.sqrt(1-(h/1.05)**2),YB1+3.02+h,.045,oak,{solid:false});
    if(cell.kind==='upcoming')lbox(s-.40,t,.12,w,YB1,2.20,0xc8c0b5);
  };
  const spCounterStand=(cell,r,face)=>{
    // Photos11/15: small brass-framed acrylic cards sit on the cases, leaving
    // the vaults visible. No suspended island fascias across the customer aisle.
    const[a,b,c,d]=spBounds(r),s=(a+c)/2,t=(b+d)/2,alongS=face==='E'||face==='W';
    lbox(s,t,alongS?.49:.035,alongS?.035:.49,YB1+1.18,.34,b1Brass,{solid:false});
    lbox(s,t,.10,.10,YB1+1.12,.06,0x242323,{solid:false});
    const ds=face==='N'?-.026:face==='S'?.026:0,dt=face==='W'?-.026:face==='E'?.026:0;
    lsign(cell.name==='시즈니크'?'SEASONIQUE':cell.name,s+ds,t+dt,YB1+1.35,.45,.30,face,{bg:'#151718',fg:'#f3efe5',font:SERIF,bold:false,pxPerM:320});
  };
  const spHangwa=(r)=>{
    const [a,b,c,d]=spBounds(r),w=c-a,l=d-b;
    if(w<.25||l<.36)return;
    const s=(a+c)/2,t=(b+d)/2,y=YB1+.81;
    const span=Math.min(w-.08,.66),length=Math.min(l-.08,.88);
    const colors=[0xd4a369,0x70513b,0xbaa069];
    for(let tray=0;tray<3;tray++){
      const z=t+(tray-1)*length/3;
      lbox(s,z,span,length/3-.025,y,.014,0x30312c,{solid:false});
      for(let j=0;j<2;j++)for(let i=0;i<3;i++){
        const u=s+(i-1)*span/3,v=z+(j-.5)*length/8;
        const sw=Math.min(.115,span*.26),tw=Math.min(.074,length*.1);
        lbox(u,v,sw,tw,y+.014,.036,colors[tray],{solid:false});
        for(let k=0;k<6;k++){
          const du=Math.sin(k*2.399+i)*sw*.36,dv=Math.cos(k*2.399+j)*tw*.36;
          lbox(u+du,v+dv,.010+k%3*.003,.006,y+.049,.004,
            (tray===1?[0xbc8b4e,0xc7a775,0x9b7947]:[0xf6d8a3,0x50382b,0x9f7d53])[k%3],{solid:false});
        }
      }
    }
  };
  const spCanele=(r)=>{
    const [s0,t0,s1,t1]=spBounds(r),ds=s1-s0,dt=t1-t0;
    if(ds<.34||dt<.34)return;
    const ns=Math.max(1,Math.min(6,Math.floor((ds-.16)/.17)));
    const nt=Math.max(1,Math.min(8,Math.floor((dt-.16)/.17)));
    // Fluted, dark caramel shells rather than the generic croissant case.
    const flutes=[.94,1,.93,.80];
    const height=.083;
    for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){
      const s=s0+.08+(i+.5)*(ds-.16)/ns,t=t0+.08+(j+.5)*(dt-.16)/nt;
      const ss=.057-(i+j)%3*.003;
      lcyl(s,t,YB1+.804,ss+.016,.009,0xe7dac4,{seg:10,solid:false});
      if(i===ns-1&&j===nt-1){
        // Open one pastry in place to distinguish the pale interior.
        const [x,z]=P(s,t);
        K.cyl({x,z,y:YB1+.813,r:ss,h:.030,seg:12,mat:0x68422c,solid:false});
        K.cyl({x,z,y:YB1+.843,r:ss*.82,h:.004,seg:12,mat:0xe9ce99,solid:false});
        continue;
      }
      const edge=Array.from({length:32},(_,k)=>{
        const a=(k/32+(i+j)%4*.023)*2*PI,r=ss*flutes[k%4];
        return [s+r*Math.cos(a),t+r*Math.sin(a)];
      });
      const base=edge.map(([u,v])=>P(s+(u-s)*.83,t+(v-t)*.83));
      const crown=edge.map(q=>P(...q));
      const h=YB1+.813;
      const baked=[0x62402c,0x704731,0x5d3826][(i+2*j)%3];
      for(let k=0;k<32;k++){
        const n=(k+1)%32,[a,b,c,d]=[base[k],base[n],crown[n],crown[k]];
        const da=d[0]-a[0],dz=d[1]-a[1],dx=b[0]-a[0],bz=b[1]-a[1];
        const normals=[bz*height,dx*dz-bz*da,-dx*height],len=Math.hypot(...normals);
        K.quad(k%4===2?0x55311f:baked,[[b[0],h,b[1]],[a[0],h,a[1]],[d[0],h+height,d[1]],[c[0],h+height,c[1]]],normals.map(v=>v/len));
      }
      K.hpoly(baked,crown,h+height,true);
      lcyl(s,t,h+height-.001,ss*.43,.006,0x48281d,{seg:8,solid:false});
    }
  };
  const spSeasonalFruit=(r)=>{
    const [s0,t0,s1,t1]=spBounds(r),ds=s1-s0,dt=t1-t0;
    if(ds<.34||dt<.51)return;
    // Operator's Sweet Park buyer photo: an exposed crumb band and peeled
    // whole redhyang on cream. Recent counter photos also show strawberry
    // cream and mango pieces; this rotation is representative, not a stock claim.
    const rows=[
      [['citrus',.174],['strawberry',.154],['mango',.144],['citrus',.110]],
      [['strawberry',.135],['citrus',.149],['mango',.160],['strawberry',.111]],
    ];
    const depth=ds>.87?2:1;
    const dome=(s,t,y,rx,ry,rz,mat)=>{const[x,z]=P(s,t);K.dome({x,z,y:YB1+y,rx,ry,rz,mat,seg:8,rings:3});};
    const disk=(s,t,y,r,h,mat)=>lcyl(s,t,YB1+y,r,h,mat,{solid:false,seg:12});
    for(let j=0;j<depth;j++){
      const row=rows[j],n=Math.min(row.length,Math.floor((dt-.24)/.42)+1),along=(dt-.24)/n;
      for(let i=0;i<n;i++){
        const [type,w]=row[i],s=s0+ds*(j+.5)/depth,t=t0+.12+(i+.5)*along;
        const r=Math.min(w,ds/depth*.33,along*.4);
        disk(s,t,.801,r+.030,.010,0xece7d9);
        disk(s,t,.811,r,.021,0xb97846);
        disk(s,t,.832,r*.99,.061,0xffebd2);
        if(type==='citrus'){
          for(let a=0;a<9;a++){
            const angle=2*PI*a/9,cs=Math.cos(angle),sn=Math.sin(angle);
            dome(s+r*.78*cs,t+r*.78*sn,.888,r*.20,.012,r*.19,a%2?0xc88044:0xe0a35d);
            if(a%2===0)dome(s+r*.93*cs,t+r*.93*sn,.847,r*.13,.017,r*.125,0xf5ac61);
          }
          disk(s,t,.892,r*.60,.010,0xfff3db);
          for(let a=0;a<7;a++){
            const angle=2*PI*a/7;
            dome(s+r*.215*Math.cos(angle),t+r*.215*Math.sin(angle),.902,r*.30,.048,r*.30,a%2?0xf7a04a:0xf38932);
          }
          lbox(s,t+.016,.019,.038,YB1+.943,.009,0x406846,{solid:false});
        }else if(type==='strawberry'){
          for(let a=0;a<6;a++){
            const angle=2*PI*a/6,ss=s+r*.53*Math.cos(angle),tt=t+r*.53*Math.sin(angle);
            dome(ss,tt,.891,r*.24,.031,r*.22,a%2?0xc9333c:0xdb4b48);
            if(a%2===0)dome(ss,tt,.915,.013,.009,.012,0x66874d);
          }
          dome(s,t,.893,r*.21,.043,r*.23,0xb92738);
        }else{
          for(let a=0;a<3;a++)for(let b=0;b<3;b++){
            const ss=s+(a-1)*r*.40,tt=t+(b-1)*r*.40;
            lbox(ss,tt,r*.34,r*.34,YB1+.891,(a+b)%2?.027:.035,(a+b)%2?0xf8a63b:0xffc85c,{solid:false});
          }
        }
        lbox(s-r-.031,t,.022,.065,YB1+.807,.007,0xf2e4d2,{solid:false});
      }
    }
  };
  const spQueue=(cell)=>{
    const[s0,t0,,t1]=spBounds(cell.rect_display),rows=4,cols=6;
    const front=t0+2.17,back=t1-.28;
    // Two folded lanes (12 people each) stay inside the official 한정선 cell.
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const s=s0+.52+row*.72,t=front+.31+col*(back-front-.63)/(cols-1);
      if(!b1Reserved(...P(s,t),.36))lperson(s,t,YB1,{shirt:[0x555c59,0x918d84,0x383c3d,0xaaa598,0x64705a,0xc9c1b4][(row+col)%6],pants:0x303334,rotY:col%2?F.S:F.N});
    }
    for(const s of [s0+.18,s0+1.62,s0+3.12]){
      for(const t of [front,back]){lcyl(s,t,YB1,.15,.035,0x282728,{solid:false});lcyl(s,t,YB1+.035,.025,.91,0x252426,{solid:false});}
      lbox(s,(front+back)/2,.025,back-front,YB1+.84,.065,0xcfc4ab,{solid:false});
    }
    lsign(['한정선','대기 안내'],s0+.22,t1-.31,YB1+1.04,.62,.68,'N',{bg:'#754c43',fg:'#f4e9d5',font:SERIF,bold:false});
  };
  const spSafeCounter=(cell,preferred)=>{
    if(b1Safe(preferred))return preferred;
    const r=cell.rect_display,[x0,y0,x1,y1]=r,[s0,t0,s1,t1]=spBounds(r);
    let parts=[[s0+.20,t0+.20,s1-.20,t1-.20]];
    // Keep the tenant in its traced cell. Only its cabinet changes size when a
    // retained core or J4 crosses the guide; never translate the whole shop.
    for(const q of B1_KEEP_CLEAR){
      const cut=[q[0]-.46,q[1]-.46,q[2]+.46,q[3]+.46],next=[];
      for(const p of parts){
        const a=Math.max(p[0],cut[0]),b=Math.max(p[1],cut[1]),c=Math.min(p[2],cut[2]),d=Math.min(p[3],cut[3]);
        if(a>=c||b>=d){next.push(p);continue;}
        for(const v of [[p[0],p[1],a,p[3]],[c,p[1],p[2],p[3]],[a,p[1],c,b],[a,d,c,p[3]]])if(v[2]-v[0]>.42&&v[3]-v[1]>.42)next.push(v);
      }parts=next;
    }
    const toPlan=p=>[x0+(p[0]-s0)*(x1-x0)/(s1-s0),y0+(t1-p[3])*(y1-y0)/(t1-t0),x0+(p[2]-s0)*(x1-x0)/(s1-s0),y0+(t1-p[1])*(y1-y0)/(t1-t0)];
    const candidates=[];
    for(const p of parts){
      const ds=Math.min(.9,p[2]-p[0]),dt=Math.min(.9,p[3]-p[1]);
      const options=cell.front==='N'||cell.front==='S'?[[p[0],p[1],p[0]+ds,p[3]],[p[2]-ds,p[1],p[2],p[3]]]:[[p[0],p[1],p[2],p[1]+dt],[p[0],p[3]-dt,p[2],p[3]]];
      for(const v of options){const plan=toPlan(v);if(b1Safe(plan))candidates.push({plan,area:(v[2]-v[0])*(v[3]-v[1])});}
    }
    candidates.sort((a,b)=>b.area-a.area);
    // A core-covered cell keeps its frontage; only its fitted cabinet is clipped.
    return candidates[0]?.plan??null;
  };
  // Operator opening photograph: dark sign, timber jambs, red checker tile
  // and dining tables visible directly from the public arcade.
  // Measure from the raised shop floor, not the public arcade. Keep the
  // threshold and the high ceiling even while the furniture streams out.
  const fiveLevel=YB1+.45, fiveCeiling=fiveLevel+1.2*shopHeadroom;
  const fiveBays=B1_CELLS.filter(c=>c.name==='파이브가이즈').map(c=>spBounds(c.rect_display));
  for(const [s0,t0,s1,t1] of fiveBays){
    const mid=(t0+t1)/2,room=RECT(s0,t0,s1,t1);
    K.hpoly(0xf8eee1,room,fiveCeiling,false);
    K.phys.addCeiling(room,fiveCeiling,{});
    K.polyWalls(room,fiveLevel+3.04,fiveCeiling,{mat:0xede0ce,inner:0xf7f2e9,thick:.07,solid:false});
    K.slab(RECT(s0,t0,s1,t1),fiveLevel,{mat:0x777772,under:false,ceil:false,thick:fiveLevel-YB1,edgeMat:0x777772});
    K.stairs(...P(s0-.96,mid),...P(s0,mid),{ya:YB1,yb:fiveLevel,w:Math.min(5.9,t1-t0),mat:0x706a63,nosing:0xede4d5,rails:false});
  }
  const fiveTableS=(x0,s0,s1)=>x0===1276?s1-1.65:(s0+s1)/2;
  for(const cell of B1_CELLS){
    if(cell.name!=='파이브가이즈'&&cell.name!=='치폴레')continue;
    const [x0,y0]=cell.rect_display,[s0,t0,s1,t1]=spBounds(cell.rect_display);
    if(cell.name==='파이브가이즈'){
      const aisleS=fiveTableS(x0,s0,s1);
      for(let t=t0+2.6;t<t1-1;t+=2.6)orderPoint(cell.name,P(aisleS-1.2,t),fiveLevel,F.N);
    }else if(x0===1344)orderPoint(cell.name,P(s0+.63,(t0+t1)/2),YB1,F.N);
    else for(let py=y0+13;py<cell.rect_display[3]-10;py+=24)orderPoint(cell.name,BP(x0+22,py),YB1,F.S);
  }
  const fiveGuys=cell=>{
    const [x0]=cell.rect_display,[s0,t0,s1,t1]=spBounds(cell.rect_display),mid=(t0+t1)/2;
    const timber={tex:'wood',color:0x956134};
    // The arcade vault ends at the transom. Continue the timber frame
    // into the taller dining room, with pendant lights over the tables.
    for(const t of [t0+.09,t1-.09]){
      lbox((s0+s1)/2,t,s1-s0,.14,fiveCeiling-.16,.16,0x403835,{solid:false});
      lbox((s0+s1)/2,t,s1-s0,.11,fiveCeiling-.18,.02,{tex:'emit',color:0xffe1ae},{solid:false});
    }
    for(const dy of [3.13,4.66])lbox(s0+.085,mid,.06,t1-t0-.16,fiveLevel+dy,.052,0x92232a,{solid:false});
    const span=x0===1276?5.87:t1-t0;
    lbox(s0+.27,mid,.58,span,fiveLevel+2.87,.18,0x312a25,{solid:false});
    lbox(s0-.05,mid,.10,span,fiveLevel+3.04,.60,0x322d2b,{solid:false});
    for(const dy of [3.10,3.54])lbox(s0-.11,mid,.04,span,fiveLevel+dy,.035,0xc59b6d,{solid:false});
    for(let t=mid-span/2+.13;t<mid+span/2;t+=.52)lbox(s0-.11,t,.04,.024,fiveLevel+3.11,.44,0xa28872,{solid:false});
    if(x0===1276){
      // The photographed dark portal opens onto the drink station. Keep this
      // service frontage distinct from the adjacent seating bay.
      const [x,z]=P(s0+.34,mid);
      restaurantFront(K,'fiveGuys',x,fiveLevel,z,F.N);
      for(const [start,end,along,w,h] of [[-2.6,-2.44,.11,.33,2.95],[1.07,1.30,.11,.33,2.95],
        [2.46,2.60,.14,.34,2.90],[-2.12,.62,1.87,.69,.87],[-2.96,-2.62,.26,.64,3.12],[2.62,2.96,.26,.64,3.12],[.15,1.27,1.72,.70,.925],[-2.38,1.25,2.40,.12,2.64]]){
        K.phys.addWall(...P(s0+.34+along,mid-start),...P(s0+.34+along,mid-end),fiveLevel,fiveLevel+h,w);
      }
    }else{
      for(const t of[t0+.18,t1-.18])lbox(s0+.15,t,.30,.28,fiveLevel,3.05,timber);
      lbox(s0+.35,mid,.30,t1-t0,fiveLevel+2.56,.49,0x302b27,{solid:false});
      lsign('FIVE GUYS',s0+.18,mid,fiveLevel+2.79,Math.min(3.3,t1-t0-.65),.35,'N',{bg:null,fg:'#fff9ed',bold:true,pxPerM:136});
      lbox(s1-.05,mid,.08,t1-t0-.3,fiveLevel,fiveCeiling-fiveLevel,0xe7e4df,{solid:false});
      // Carry the tile band across the dining return. Slender timber
      // reveals continue above the banquette to the top of the light cove.
      for(const y of [.08,.92,1.62,4.67])
        lbox(s1-.12,mid,.09,t1-t0-.26,fiveLevel+y,.055,y===.08?0x393430:0x982627,{solid:false});
      for(const t of [t0+.19,t1-.19])lbox(s1-.15,t,.17,.11,fiveLevel,fiveCeiling-fiveLevel,timber,{solid:false});
      for(let t=t0+2.6;t<t1-1.0;t+=2.6){
        lbox(s1-.43,t,.61,2.45,fiveLevel,.39,0x483b34);
        lbox(s1-.43,t,.64,2.46,fiveLevel+.39,.09,0x8f2824,{solid:false});
        lbox(s1-.20,t,.16,2.45,fiveLevel+.48,.40,0xac3435,{solid:false});
        lbox(s1-.13,t,.065,1.48,fiveLevel+2.25,.91,0x423530,{solid:false});
        lbox(s1-.17,t,.025,1.39,fiveLevel+2.30,.81,0xffefd8,{solid:false});
        lsign('FIVE GUYS',s1-.192,t,fiveLevel+2.70,1.18,.26,'N',{bg:null,fg:'#a62029',bold:true,pxPerM:132});
      }
      for(let i=0;i<Math.floor((t1-t0-.5)/.30);i++)for(let j=0;j<2;j++)
        if((i+j)%2===0)lbox(s1-.11,t0+.28+i*.30,.035,.29,fiveLevel+.97+j*.30,.29,0xae292d,{solid:false});
    }
    const aisleS=fiveTableS(x0,s0,s1);
    const service=tableService(K,cell.name,fiveLevel,facadeGround);
    for(let t=t0+2.6;t<t1-1.0;t+=2.6){
      lcyl(aisleS,t,fiveCeiling-1.36,.014,1.36,0x343232,{solid:false});
      lcyl(aisleS,t,fiveCeiling-1.54,.23,.19,0xab262a,{solid:false});
      lcyl(aisleS,t,fiveCeiling-1.56,.20,.025,{tex:'emit',color:0xffefd1},{solid:false});
      lbox(aisleS,t,.78,.72,fiveLevel+.72,.07,timber);
      service.setting(P(aisleS,t),fiveLevel+.79,F.N,0);
      lbox(aisleS,t,.12,.12,fiveLevel,.72,0x343438,{solid:false});
      for(const d of[-.63,.63]){
        lbox(aisleS,t+d,.43,.41,fiveLevel+.42,.08,0x654530,{solid:false});
        lbox(aisleS,t+d+Math.sign(d)*.19,.43,.055,fiveLevel+.48,.32,0x493b32,{solid:false});
        for(const u of[-.16,.16])for(const v of[-.14,.14])lbox(aisleS+u,t+d+v,.036,.036,fiveLevel,.42,0x393b39,{solid:false});
      }
    }
    service.finish();
  };
  const chipotle=cell=>{
    const [x0,y0,x1,y1]=cell.rect_display,[s0,t0,,t1]=spBounds(cell.rect_display);
    const mid=(t0+t1)/2;
    if(x0===1344){
      const s=s0+2.16,[x,z]=P(s,mid);
      restaurantFront(K,'chipotle',x,YB1+.035,z,F.N);
      K.phys.addWall(...P(s,mid+3.235),...P(s,mid-2.895),YB1,YB1+.95,.90);
      K.phys.addWall(...P(s+1.77,mid+3.44),...P(s+1.77,mid-3.44),YB1,YB1+2.69,.10);
      return;
    }
    // The operator describes seating but does not publish a surveyed table layout.
    // Fit a few tables into the other labelled footprint, leaving both aisles open.
    const service=tableService(K,cell.name,YB1,facadeGround);
    for(const px of [x0+13,x1-13])for(let py=y0+13;py<y1-10;py+=24){
      if(!b1Safe([px-6,py-8,px+6,py+8]))continue;
      const [s,t]=BPst(px,py);
      lbox(s,t,.76,.67,YB1+.72,.045,0xb98a60);
      service.setting(P(s,t),YB1+.765,px<x0+14?F.S:F.N,Math.floor((py-y0)/24));
      lbox(s,t,.095,.095,YB1,.72,0x52514b);
      for(const d of [-.53,.53]){
        for(const a of [-.16,.16])for(const b of [-.13,.13])
          lbox(s+a,t+d+b,.034,.034,YB1,.42,0x52514b,{solid:false});
        lbox(s,t+d,.42,.37,YB1+.42,.045,0x715d4c);
        lbox(s,t+d+Math.sign(d)*.155,.42,.045,YB1+.45,.32,0x715d4c);
      }
    }
    service.finish();
  };
  const [chocolateX,chocolateZ]=P(chocS1-.13,(chocT0+chocT1)/2);
  const drawChocolatier=marcoliniShop(K,chocolateX,YB1,chocolateZ,R);
  // IMG_0454 and the adjoining arcade in IMG_0455: recessed oak panels,
  // glazed arches, a wide central entrance and cool-lit shelves. These bays
  // use the existing guide footprints. Stock arrangement is illustrative.
  function arcadeRetail(cell) {
    const beauty=cell.name==='시코르',face=beauty?'W':'S';
    const [s0,t0,s1,t1]=spBounds(cell.rect_display);
    const width=beauty?s1-s0:t1-t0,depth=beauty?t1-t0:s1-s0;
    const axis=(u,v)=>beauty?[(s0+s1)/2+u,t0+v]:[s1-v,(t0+t1)/2+u];
    const at=(u,v)=>P(...axis(u,v));
    const box=(u,v,y,w,d,h,mat,solid=false)=>lbox(...axis(u,v),beauty?w:d,beauty?d:w,YB1+y,h,mat,{solid});
    const label=(str,u,v,y,w,h,fg='#fffdf8')=>lsign(str,...axis(u,v),YB1+y,w,h,face,{fg,bg:null,pxPerM:175});
    const oak={tex:'wood',color:0x966849},ink=0x37231c,rim=0xc99965;
    const white={tex:'emit',color:0xfff6e6},light={tex:'emit',color:0xddedff};
    const n=beauty?3:1,opening=beauty?5.08:2.84,span=(width-opening)/2/n;
    const brass={color:0xb9925d,gloss:.7},stone={tex:'marble',color:0xf5f1eb,gloss:.5};
    const tones=beauty?[0xeec4ca,0xeb997b,0xb5727f,0xe8e1cf,0x8baeb3,0x986565,0xdfb9a2,0xbf7f98]:
      [0xeda582,0x9dbec7,0x78719e,0x5c877f,0xe4bd8c,0xe7868e,0x8bceb3,0x444250];
    const stock=[];
    function cylinder(u,v,y,r,h,color){
      const [x,z]=at(u,v);
      stock.push([x,YB1+y,z,r,h,color]);
    }
    function goods(u,v,y,i){
      const color=tones[i%tones.length];
      if(beauty){
        const height=[.16,.105,.21,.134][Math.floor(i/3)%4];
        cylinder(u,v,y,.039,height,color);
        cylinder(u,v,y+height*.20,.040,height*.38,0xfff7ef);
        cylinder(u,v,y+height,i%3===0?.024:.037,.035,i%3?0xb49767:0x2b2531);
        if(i%3===0)cylinder(u,v,y+height+.035,.012,.024,0xe4d2bc);
      }else{
        box(u,v,y,.124,.04,.234,0x322f33);
        box(u,v-.018,y+.005,.113,.014,.22,color);
        box(u-.03,v-.029,y+.17,.047,.009,.05,0x2a2930);
        if(i%2)box(u,v-.027,y+.05,.082,.008,.018,0xfff8ef);
      }
    }
    // Panelled lintel, fluted trim and stone surrounds. Keep the entry
    // clear at its entire width down to the continuous B1 paving.
    box(0,.16,2.64,width,.28,.91,oak);
    for(const [y,h,c,d] of [[2.63,.05,ink,.34],[3.54,.11,ink,.38],[3.66,.07,rim,.44],[3.73,.45,0x494039,.29],[4.18,.08,white,.36]])
      box(0,.15,y,width,d,h,c);
    box(0,.105,4.26,width,.16,1.43,'ccSweetBrick');
    box(0,.03,4.29,width,.16,.038,0x7c6246);
    box(0,depth/2,3.84,width,depth,.09,0xf0e9dc);
    for(const pos of [1.2,3.7,depth-.52])box(0,pos,3.8,width-.45,.09,.043,light);
    box(0,.006,2.77,opening-.15,.07,.65,ink);
    box(0,-.04,2.81,opening-.24,.048,.56,oak);
    label(beauty?'CHICOR':'CASETiFY',0,-.072,3.09,opening-.38,beauty?.456:.38);
    // Wrap the storefronts back to the party walls, including the sides
    // visible from the main arcade as it turns toward CASETiFY.
    for(const dir of [-1,1]){
      const edge=dir*(width/2-.08);
      box(edge,depth/2,0,.16,depth,3.85,oak,true);
      box(edge,depth/2,3.85,.16,depth,1.84,'ccSweetBrick');
      box(edge,depth/2,3.62,.22,depth,.06,rim);
      box(edge,depth/2,.042,.22,depth,.16,ink);
      box(edge-dir*.086,depth/2,1.01,.016,depth-1.5,1.53,beauty?0xdceaf6:0xf3ede3);
      box(edge-dir*.12,depth/2,.95,.09,depth-1.4,.06,rim);
    }
    // The return faces the subway exit itself.
    if(beauty){
      for(let i=0;i<6;i++)box(-width/2-.02,.63+i*1.14,.22,.044,.995,2.35,ink);
      for(let i=0;i<6;i++)box(-width/2-.06,.63+i*1.14,.265,.045,.925,2.26,oak);
      for(const v of [1.74,5.16])box(-width/2-.13,v,1.4,.095,.25,.64,white);
      lsign('CHICOR',s0-.1,(t0+t1)/2,YB1+3.12,3.4,.46,'N',{bg:null,fg:'#ffffff',pxPerM:150});
    }
    for(const dir of [-1,1])for(let i=0;i<n;i++){
      const u=dir*(opening/2+(i+.5)*span);
      box(u,.013,2.77,span-.095,.046,.65,ink);
      box(u,-.014,2.814,span-.19,.026,.562,oak);
      box(u,.255,.02,span,.51,.69,oak,true);
      box(u,-.004,.09,span-.13,.045,.49,ink);
      box(u,-.03,.134,span-.224,.026,.402,oak);
      box(u,.23,.67,span,.63,.055,rim);
      for(const side of [-1,1])box(u+side*(span/2-.092),.155,.71,.178,.31,1.95,oak);
      const arch=angle=>[u+(span/2-.175)*Math.cos(angle),2.015+.598*Math.sin(angle)];
      for(let k=0;k<12;k++){
        const [a,y]=arch(k*PI/12),[b,h]=arch((k+1)*PI/12);
        const point=(x,h)=>{const [X,Z]=at(x,-.007);return[X,YB1+h,Z];};
        K.quad(0x80563c,[point(a,y),point(b,h),point(b,2.65),point(a,2.65)],[Math.sin(F[face]),0,Math.cos(F[face])]);
        entryTubeWorld(point(a,y),point(b,h),.054,ink);
      }
      box(u,.09,.72,span-.35,.01,1.89,displayGlass);
      box(u,.686,.72,span-.2,.06,1.95,light);
      const count=beauty?9:8;
      for(let row=0;row<4;row++){
        const y=.74+row*.355;
        box(u,.43,y-.035,span-.29,.44,.034,0xfffbef);
        box(u,.212,y-.035,span-.3,.024,.02,brass);
        for(let j=0;j<count;j++)goods(u+((j+.5)/count-.5)*(span-.45),.33,y,100+i*7+dir*3+row*3+j);
      }
    }
    // Backlit wall cabinets and accessible sample benches, separate from
    // the window displays. Centre line and walkways around both ends stay free.
    const bays=beauty?8:4,step=(width-.48)/bays;
    for(let k=0;k<bays;k++){
      const u=(k-(bays-1)/2)*step;
      box(u,depth-.31,.02,step-.058,.43,3.66,beauty?0x342c31:0x72513b,true);
      box(u,depth-.55,.47,step-.14,.066,2.05,light);
      label(beauty?['향수','스킨케어','메이크업','립 컬러'][k%4]:'CASETiFY',u,depth-.55,2.83,step-.25,.245);
      for(let row=0;row<5;row++){
        const y=.51+row*.396;
        box(u,depth-.67,y-.03,step-.11,.41,.03,0xfff5ea);
        for(let j=0;j<8;j++)goods(u+(j-3.5)*(step-.25)/8,depth-.715,y,12*k+row*5+j);
      }
    }
    if(beauty){
      box(0,depth-.85,.36,3.68,.15,2.92,0x32292e);
      box(0,depth-.96,.44,3.54,.08,2.76,{tex:'emit',color:0xe998a5});
      for(let i=0;i<7;i++){
        const u=(i-3)*.4;
        box(u,depth-1.014,1.12,.39,.04,.74+(i%3)*.18,tones[i]);
        box(u,depth-1.016,1.86+(i%3)*.18,.387,.04,.038,brass);
      }
      label('CHICOR',0,depth-1.04,2.67,3.17,.55);
    }
    for(const dir of [-1,1]) {
      const u=dir*width*.285,v=depth*.45,w=beauty?3.62:1.54;
      box(u,v,0,w,.97,.86,beauty?0x403238:oak,true);
      box(u,v,.86,w+.12,1.08,.09,stone);
      box(u,v-.498,.08,w,.02,.045,white);
      for(let j=0;j<3;j++){
        const y=.95+j*.109;
        box(u,v-.084+j*.19,y,w-.08,.18,.106,j%2?0xf9eee3:0xada7b6);
        for(let k=0;k<(beauty?20:7);k++){
          const count=beauty?20:7;
          goods(u+((k+.5)/count-.5)*(w-.17),v-.084+j*.19,y+.106,30+k+dir*3+j*2);
        }
      }
      const positions=Array.from({length:beauty?13:7},(_,i)=>{
        const [x,z]=at(u+(i-(beauty?6:3))*(beauty?.22:.17),v-.358);
        return[x,YB1+.95,z];
      });
      const shape=beauty?(dir<0?'lipstick':'perfume'):'phonecase';
      displayGoods(K,{name:cell.name+' · 시연대',shape,angle:F[face],floor:'B1',floorY:YB1,
        positions,ground:facadeGround(positions[0][0],positions[0][2])});
    }
    if(stock.length)K.stockCylinders('시코르 · 스킨케어와 향수',stock);
    const [x,z]=at(width*.28,depth*.45+1);
    K.person(x,YB1,z,{rotY:F[face],shirt:0x292731,pants:0x19191b});
  }
  const spCell=(cell,index)=>{
    if(cell.name==='시코르'||cell.name==='케이스티파이')return arcadeRetail(cell);
    if(cell.name==='비스퀴테리 M.O'){
      const [,t0,s1,t1]=spBounds(cell.rect_display),s=s1-.13;
      for(const t of [t0+.18,t1-.18])spPillar(s-.05,t);
      const [x,z]=P(s,(t0+t1)/2);
      biscuiterieShop(K,x,YB1,z,R);
      return;
    }
    if(cell.name==='포트넘앤메이슨'){
      const [,t0,s1,t1]=spBounds(cell.rect_display),s=s1-.09,t=(t0+t1)/2;
      const [x,z]=P(s,t);
      fortnumShop(K,x,YB1,z,R);
      // The channel letters and display drums leave the middle of the threshold open.
      for(const side of [-1,1]){
        const [cx,cz]=P(s-.56,t+side*.99);
        K.phys.addWall(cx,cz,cx,cz,YB1,YB1+1.52,.325,'centralcity');
      }
      for(const side of [-1,1]){
        const front=P(s-.16,t+side*1.437),back=P(s-3.96,t+side*1.437);
        K.phys.addWall(...front,...back,YB1,YB1+2.5,.031,'centralcity');
      }
      K.phys.addWall(...P(s-3.93,t-1.44),...P(s-3.93,t+1.44),YB1,YB1+2.5,.05,'centralcity');
      K.phys.addPolyWalls(RECT(s-2.56,t-.59,s-1.98,t+.59),YB1,YB1+.73,.02,'centralcity');
      return;
    }
    if(cell.name==='폼폼푸린 베이커리 카페'){
      const [s,t]=BPst(1060.5,851),[x,z]=P(s,t);
      bakeryCafe(K,x,YB1,z,F.E);
      K.phys.addWall(...P(s-3.10,t-1.17),...P(s+3.10,t-1.17),YB1,YB1+3.1,.075,'centralcity');
      K.phys.addPolyWalls(RECT(s-2.16,t-.69,s+2.16,t+.39),YB1,YB1+.99,.02,'centralcity');
      return;
    }
    if(cell.name==='아임도넛'){
      const [s,t]=BPst(1298.5,315),[x,z]=P(s,t);
      imDonut(K,x,YB1,z,F.W);
      K.phys.addPolyWalls(RECT(s-3.205,t-.105,s+3.205,t+.845),YB1,YB1+1.07,.015,'centralcity');
      K.phys.addWall(...P(s-4.10,t+2.31),...P(s+4.10,t+2.31),YB1,YB1+3.13,.07,'centralcity');
      return;
    }
    if(cell.name==='밴루엔 아이스크림'){
      const [s,t]=BPst(1348,516),[x,z]=P(s,t);
      vanLeeuwen(K,x,YB1,z,F.N);
      K.phys.addPolyWalls(RECT(s-.055,t-2.70,s+.855,t+2.70),YB1,YB1+1.06,.015,'centralcity');
      K.phys.addWall(...P(s+2.24,t-3.24),...P(s+2.24,t+3.24),YB1,YB1+2.96,.075,'centralcity');
      return;
    }
    if(cell.name==='부창제과'){
      const [s,t]=BPst(1232,754.5),[x,z]=P(s,t);
      buchangWalnutCounter(K,x,YB1,z,F.N);
      K.phys.addPolyWalls(RECT(s-.43,t-2.15,s+.52,t+2.15),YB1,YB1+.94,.015,'centralcity');
      return;
    }
    if(cell.kind==='upcoming'){spArchFront(cell);return;}
    if(cell.name==='파이브가이즈'){fiveGuys(cell);return;}
    if(cell.name==='치폴레'){chipotle(cell);return;}
    if(cell===chocolateCell){
      spArchFront(cell);
      drawChocolatier();
      return;
    }
    const r=cell.rect_display,[x0,y0,x1,y1]=r,[s0,t0,s1,t1]=spBounds(r),front=cell.front,face={N:'E',S:'W',E:'S',W:'N'}[front];
    const retail=['beauty','accessory'].includes(cell.kind),west=x0===1032&&y0>=540&&y1<=777;
    const i=3,depth=Math.min(11,(y1-y0)*.45),sideDepth=Math.min(11,(x1-x0)*.45);
    let caseRect=front==='N'?[x0+i,y0+i,x1-i,y0+i+depth]:front==='S'?[x0+i,y1-i-depth,x1-i,y1-i]:front==='W'?[x0+i,y0+i,x0+i+sideDepth,y1-i]:[x1-i-sideDepth,y0+i,x1-i,y1-i];
    if(['크림한상 / 1994 양과점','마망갸또','만나당'].includes(cell.name))caseRect=[x0+3,y0+3,x1-3,y1-3];
    if(cell.name==='한정선')caseRect=[x0+3,y1-15,x1-3,y1-6];
    caseRect=spSafeCounter(cell,caseRect);
    if(cell.name==='차지'&&caseRect){
      spVitrine(caseRect,index,false,false,(s,t)=>{
        const [x,z]=P(s,t);
        chageeCounter(K,x,YB1,z,F.E);
        spStaff(s0+2,(t0+t1)/2,face);
        K.phys.addWall(...P(s-3.22,t-2.55),...P(s+3.22,t-2.55),YB1,YB1+3.14,.055,'centralcity');
      });
      return;
    }
    if(west)spArchFront(cell);else if(cell.zone!=='sweet_islands')BSign(cell.name,r,cell.entrance||front,2.65);
    if(cell.name==='하츠베이커리'){
      // The full two-table footprint fits behind the plan-east frontage.
      const tableRect=[1068,560,1074,580];
      if(!b1Safe(tableRect))return;
      const [a,b,c,d]=spBounds(tableRect),s=(a+c)/2,t=(b+d)/2;
      const [x,z]=P(s,t);
      // Use the baked table for the visible top. Its walk blocker stays inside the tenant cell.
      lbox(s,t,.77,2.55,YB1,.84,0xf1debe,{skip:['top','bottom','e','w','n','s']});
      hazBakery(K,x,YB1+.80,z,R);
      return;
    }
    if(cell.name==='한정선'){
      if(caseRect){
        const [a,b,c,d]=spBounds(caseRect),[x,z]=P((a+c)/2,(b+d)/2);
        hanjungsunIsland(K,x,YB1,z,F.W);
      }
      spQueue(cell);
      return;
    }
    const chefStage=cell.name==='깰끄쇼즈 / 르솔레이 / 아우치+터치';
    const cake=cell.name==='키친205'||cell.name==='쇼토';
    const seasonalFruit=cell.name==='시즈니크',canele=cell.name==='크라눌레',hangwa=cell.name==='한과미의식';
    if(retail){
      if(caseRect){BPrism(caseRect,YB1,.9,{tex:'wood',color:0xd3c6af});for(let j=0;j<4;j++)BPrism(caseRect,YB1+.9+j*.4,.04,0xe6dcc9,false);}
    }else if(caseRect)spVitrine(caseRect,index,!chefStage&&!cake&&!seasonalFruit&&!canele&&!hangwa,!cake&&!chefStage&&!hangwa,undefined,chefStage);
    if(cell.name==='어나더팜'&&caseRect){
      const [a,b,c,d]=spBounds(caseRect),[x,z]=P((a+c)/2,(b+d)/2);
      anotherPalmEdition(K,x,YB1+1.155,z,F[face]+PI);
    }
    if(cell.zone==='sweet_islands'&&caseRect){
      if(chefStage){
        const [a,b,c,d]=spBounds(caseRect),[x,z]=P((a+c)/2,(b+d)/2);
        chefStageSigns(K,x,YB1,z,F[face],c-a,d-b);
      }else if(cake){
        const [a,b,c,d]=spBounds(caseRect),[x,z]=P((a+c)/2,(b+d)/2);
        cakeCounter(K,cell.name,x,YB1+.80,z,F[face]);
      }else{
        if(seasonalFruit)spSeasonalFruit(caseRect);
        if(canele)spCanele(caseRect);
        if(hangwa)spHangwa(caseRect);
        spCounterStand(cell,caseRect,face);
      }
    }
    const cs=(s0+s1)/2,ct=(t0+t1)/2;
    const ss=front==='N'?Math.min(s1-.35,s0+2):front==='S'?Math.max(s0+.35,s1-2):cs;
    const tt=front==='W'?Math.max(t0+.35,t1-2):front==='E'?Math.min(t1-.35,t0+2):ct;
    if(caseRect&&s1-s0>2.1&&t1-t0>1.6){
      const[a,b,c,d]=spBounds(caseRect);
      if(ss<a-.34||ss>c+.34||tt<b-.34||tt>d+.34)spStaff(ss,tt,face);
    }
    if(cell.name==='팝업'&&caseRect){
      const[a,b,c,d]=spBounds(caseRect),cols=Math.min(3,Math.max(1,Math.floor((d-b-.15)/.24)));
      for(let j=0;j<cols;j++)for(let level=0;level<2;level++)lbox((a+c)/2,(b+d)/2+(j-(cols-1)/2)*.24,.12,.20,YB1+.82+level*.065,.06,level?0xe2cfae:0xc8ac7d,{solid:false});
    }
  };
  const canStand=(q)=>{
    if(b1Reserved(...q,.45))return false;
    const p={x:q[0],z:q[1]};K.phys.resolve(p,.32,YB1,YB1+1.75,.5);
    return Math.hypot(p.x-q[0],p.z-q[1])<.018&&Math.abs(K.phys.support(q[0],q[1],YB1+.5).y-YB1)<.08&&K.phys.ceilingAbove(q[0],q[1],YB1+.1,YB1+2)>YB1+1.8;
  };
  const placeKioskStaff=([x0,y0,x1,y1])=>{
    const cx=(x0+x1)/2,cy=(y0+y1)/2,candidates=[];
    for(let a=0;a<11;a++)for(let b=0;b<11;b++){
      const px=x0+(a+.5)*(x1-x0)/11,py=y0+(b+.5)*(y1-y0)/11;
      if(B1_WHITE.some(v=>px>v[0]&&px<v[2]&&py>v[1]&&py<v[3]))continue;
      const q=BP(px,py);if(canStand(q))candidates.push({q,d:Math.hypot(px-cx,py-cy)});
    }
    candidates.sort((a,b)=>a.d-b.d);
    if(candidates.length){const q=candidates[0].q;K.person(q[0],YB1,q[1],{shirt:0x303633,rotY:R+PI/2});}
  };
  for(const [key,name,area]of B1_REGIONS){
    const poly=key==='hos'?HRect(...area):BRect(...area);
    K.zone({name,floor:'B1',sub:key==='hos'?'푸드홀 · 레스토랑':key==='sweet_islands'?'베이커리 · 디저트 · 팝업':'스위트 파크',poly,y0:YB1,y1:0,priority:7});
    if(key==='sweet')spFinish(area,YB1+.018,checker,3.9);
    // Islands are nested inside sweet: one continuous checker surface prevents overlapping UV grids.
    else if(key!=='sweet_islands')K.hpoly(key==='hos'?{tex:'ccHosParquet',gloss:.5}:{tex:'ccB1Checker',gloss:.5},poly,key==='hos'?foodLevel+.018:YB1+.018,true);
    if(key==='hos'){
      for(const cell of B1_CELLS.filter(c=>c.zone===key)){
        const layout=hosB1Cell(cell);
        K.detail({floor:'B1',y0:YB1,y1:0,poly:hosRect(cell)(...cell.rect_display),name:cell.name},()=>renderRestaurant(cell,layout));
      }
      K.detail({floor:'B1',y0:YB1,y1:0,poly,name},hosB1Finish);
      continue;
    }
    // Keep the original plan indices and geometry, but schedule the shops and
    // vaults by their own bounds. One distant glimpse must not build the hall.
    for(const [index,cell] of B1_CELLS.entries()) {
      if(cell.zone!==key)continue;
      K.detail({floor:'B1',y0:YB1,y1:0,poly:BRect(...cell.rect_display),name:cell.name,
        sharedWith:cell.name==='시코르'||cell.name==='케이스티파이'?'station':undefined},()=>{
        if(cell.name==='배스 앤 바디 웍스') {
          bodyKiosk();
          placeKioskStaff(cell.rect_display);
        } else spCell(cell,index);
      });
    }
    if(key==='sweet') {
      const [s0,t0,s1,t1]=spBounds(area), ns=Math.ceil((s1-s0)/7.6), nt=Math.ceil((t1-t0)/7.6);
      const ds=(s1-s0)/ns, dt=(t1-t0)/nt;
      // The three spring points along the rear of the first dessert islands
      // carry the cream tiled piers visible behind the cases in the operator photo.
      const pierS=s0+3*ds, pierT=t1-2*dt;
      const drawVault=vaultRenderer(K,dt,ds);
      for(const offset of [-ds,0,ds]){
        const s=pierS+offset;
        K.phys.addPolyWalls(RECT(s-.42,pierT-.42,s+.42,pierT+.42),YB1,YB1+3.5,.025,'centralcity');
      }
      K.detail({floor:'B1',y0:YB1,y1:0,poly:RECT(pierS-ds-.55,pierT-.55,pierS+ds+.55,pierT+.55),name:'디저트 홀 기둥'},()=>{
        const [x,z]=P(pierS,pierT);
        arcadePiers(K,x,YB1,z,R+PI,ds);
      });
      // Whole vault models intrude into the raised ceiling. On the few
      // boundary tiles, trim the arcade's 8×8 fallback surface to the shops.
      const clippedVault=(a,b,holes)=>{
        const axis=(values,origin,size)=>{
          const lo=Math.min(...values),hi=Math.max(...values);
          return [lo,...Array.from({length:7},(_,i)=>origin+(i+1)*size/8).filter(v=>v>lo+.001&&v<hi-.001),hi];
        };
        const at=(s,t)=>{
          const [x,z]=P(s,t),u=2*(s-a)/ds-1,v=2*(t-b)/dt-1;
          return [x,YB1+3.47+1.38*Math.sqrt(Math.max(0,1-Math.min(u*u,v*v))),z];
        };
        for(const part of subtractFloorRects(RECT(a,b,a+ds,b+dt),holes)){
          const ss=axis(part.map(localS),a,ds),tt=axis(part.map(localT),b,dt);
          for(let i=1;i<ss.length;i++)for(let j=1;j<tt.length;j++)
            K.quad(0xe7d5bf,[at(ss[i-1],tt[j-1]),at(ss[i],tt[j-1]),at(ss[i],tt[j]),at(ss[i-1],tt[j])],[0,-1,0]);
        }
      };
      for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){
        const a=s0+i*ds,b=t0+j*dt;
        const holes=fiveBays.filter(([l,d,r,u])=>a<r&&b<u&&a+ds>l&&b+dt>d).map(rect=>RECT(...rect));
        // The Honam well crosses two tile seams. Clip the decorative vaults
        // too or a full model and its chandelier hang through the handrails.
        if(polygonsOverlap(RECT(a,b,a+ds,b+dt),honamWellR20))holes.push(honamWellR20);
        if([P(a+ds/2,b+dt/2),P(a+.3,b+.3),P(a+ds-.3,b+dt-.3)].some(q=>b1Reserved(...q,.65)))continue;
        K.detail({floor:'B1',y0:YB1,y1:0,poly:RECT(a,b,a+ds,b+dt),name:name+' · 볼트 '+i+'-'+j},
          ()=>holes.length?clippedVault(a,b,holes):spVault(a+ds/2,b+dt/2,drawVault));
      }
    }
    if(key==='sweet'||key==='sweet_islands')continue;
    K.detail({floor:'B1',y0:YB1,y1:0,poly,name},()=>{
      // The private B1 walk shows a radial, two-tier globe chandelier in
      // the open arcade before CHICOR. Its position is photo-derived and
      // approximate; it is distinct from the southern Sweet Park vault lamps.
      if(key==='sweet_north'){
        const [cs,ct]=BPst(1176,380),y=YB1,brass=0x958054,dark=0x3d3d36;
        lcyl(cs,ct,y+3.12,.035,1.15,brass,{solid:false});
        lcyl(cs,ct,y+3.08,.25,.10,dark,{solid:false});
        lcyl(cs,ct,y+3.36,.17,.09,dark,{solid:false});
        for(const [r,h,n,phase] of [[.96,3.50,12,0],[.56,3.75,8,PI/8]])for(let i=0;i<n;i++){
          const a=2*PI*i/n+phase,ss=cs+r*Math.cos(a),tt=ct+r*Math.sin(a),hub=P(cs,ct),end=P(ss,tt);
          entryTubeWorld([hub[0],y+(r>.8?3.13:3.40),hub[1]],[end[0],y+h-.12,end[1]],.026,brass);
          lcyl(ss,tt,y+h-.12,.065,.10,dark,{solid:false});
          spGlobe(ss,tt,y+h,.105);
        }
      }
      // Northern shopping arcade retains its pale-diamond flooring and simple lighting.
      for(let py=area[1]+25;py<area[3]-10;py+=70){
        const px=(area[0]+area[2])/2,q=BP(px,py);if(b1Reserved(...q))continue;
        K.cyl({x:q[0],z:q[1],y:YB1+3.7,r:.045,h:.7,mat:b1Brass,seg:8,solid:false});
        for(let a=0;a<8;a++){const angle=a*PI/4,xx=q[0]+Math.cos(angle)*.52,zz=q[1]+Math.sin(angle)*.52;K.cyl({x:xx,z:zz,y:YB1+3.55,r:.07,h:.16,mat:{tex:'emit',color:0xffedce},seg:8,solid:false});}
        for(let k=0;k<14;k++){
          const a=PI*k/14,b=PI*(k+1)/14;
          entryTubeWorld([q[0]+EX*2.1*Math.cos(a),YB1+3.5+.8*Math.sin(a),q[1]+EZ*2.1*Math.cos(a)],[q[0]+EX*2.1*Math.cos(b),YB1+3.5+.8*Math.sin(b),q[1]+EZ*2.1*Math.cos(b)],.14,b1White);
        }
      }
    });
  }
  // CC-D3: the clean barrel follows the 9GATE white corridor after re-anchoring.
  // No transverse brown beam crosses its cream crown or warm coves.
  K.detail({floor:'B1',y0:YB1,y1:0,poly:BRect(1032,454,1343,488),name:'북측 대리석 연결 통로'},()=>{
    const[s0,t0,s1,t1]=spBounds([1032,454,1343,488]),sc=(s0+s1)/2,hw=(s1-s0)/2;
    spFinish([1032,454,1343,488],YB1+.022,{tex:'ccB1Checker'},2.4);
    for(const ss of [s0+.15,s1-.15])lbox(ss,(t0+t1)/2,.3,t1-t0,YB1+.026,.008,0x202321,{solid:false});
    const roof=(u,t)=>{const[x,z]=P(sc-hw*Math.cos(u*PI),t);return[x,YB1+3.65+.9*Math.sin(u*PI),z];};
    for(let i=0;i<32;i++){
      const a=i/32,b=(i+1)/32;
      K.quad(0xf0e7d6,[roof(a,t0),roof(a,t1),roof(b,t1),roof(b,t0)],[0,-1,0]);
    }
    for(const ss of [s0+.12,s1-.12]){
      lbox(ss,(t0+t1)/2,.15,t1-t0,YB1+3.61,.05,{tex:'emit',color:0xffe6b6},{solid:false});
      lbox(ss,(t0+t1)/2,.23,t1-t0,YB1+3.49,.10,0xd6c7aa,{solid:false});
    }
  });
  // Actual black-line room boundaries in the official east plan. Open grey islands receive no walls.
  // The northern shop backs meet the B1 slab. A partition-height top left
  // the outdoor building visible over the shops from the indoor escalator.
  for(const[a,b]of [
    [[1237,266],[1237,320]],[[1264,266],[1264,320]],[[1333,266],[1333,320]],[[1400,266],[1400,320]],
    [[1344,343],[1389,343]],[[1389,343],[1389,462]],[[1344,343],[1344,373]],[[1344,411],[1344,462]],[[1344,462],[1389,462]],
    [[1356,488],[1400,488]],[[1344,545],[1400,545]],[[1344,625],[1400,625]],
    [[1424,285],[1493,285]],[[1493,266],[1493,320]],[[1533,285],[1618,285]],
    [[1435,343],[1493,343]],[[1493,343],[1493,432]],[[1435,432],[1493,432]],
    [[1463,444],[1531,444]],[[1463,444],[1463,502]],[[1463,502],[1488,502]],[[1488,502],[1488,589]],
    [[1698,529],[1698,563]],[[1675,563],[1698,563]],
    [[1558,589],[1786,589]],[[1714,397],[1786,397]],[[1728,443],[1786,443]],[[1714,489],[1786,489]],
    [[1032,540],[1079,540]],[[1032,595],[1079,595]],[[1032,654],[1079,654]],[[1032,716],[1079,716]],
    [[1136,809],[1210,809]],[[1210,809],[1210,850]],
  ]){
    const isHouse=Math.min(a[0],b[0])>=1424||a[0]===1389||b[0]===1389||(a[0]===1344&&a[1]<=462&&b[1]<=462);
    BWall(a,b,isHouse?'ccHosHoney':0xd8cdb9,isHouse?HP:BP);
  }
  // Carry the black shop backs and the hall soffit into the neighbouring
  // view. The white café aisle, 9GATE and the House passage stay open.
  K.withSharedShell('shinsegae',()=>{
    for(const [a,b] of [
      [[1032,457],[1032,345]],[[1032,345],[1078,345]],[[1078,345],[1078,266]],
      [[1116,266],[1400,266]],
      [[1032,480],[1032,775]],[[1032,810],[1032,894]],[[1032,894],[1343,894]],
      [[1343,755],[1400,755]],[[1400,755],[1400,488]],
    ])BWall(a,b,a[0]===1400&&b[0]===1400?restaurantReturn:0xd8cdb9,BP,-.31);
  });
  // The B1 edge used to cross both escalators 4 m into their incline.
  // Return the two reveals along the existing 1F slot up to the landing.
  const wellEdgeS=BPst(1343,755)[0];
  const jambs=[0,3].map((i,side)=>{
    const foot=honamWellR20[i],head=honamWellR20[side?2:1];
    const fraction=(wellEdgeS-localS(foot))/(localS(head)-localS(foot));
    const t=localT(foot)+fraction*(localT(head)-localT(foot));
    lwall(wellEdgeS,BPst(1343,side?755:894)[1],wellEdgeS,t,YB1,-.31,{mat:0xd8cdb9,thick:.12});
    const jamb=P(wellEdgeS,t);
    K.wall(...jamb,...head,YB1,-.31,{mat:0xeae1d2,thick:.12});
    K.wall(...jamb,...head,-.58,-.52,{mat:{tex:'emit',color:0xffefcd},thick:.15,solid:false});
    const edgeT=BPst(1343,side?755:894)[1],run=Math.abs(t-edgeT);
    const bays=Math.ceil(run/1.88);
    for(let b=0;b<bays;b++){
      const m=t+(edgeT-t)*(b+.5)/bays;
      lbox(wellEdgeS-.072,m,.046,run/bays-.02,YB1+.045,4.45,'ccSweetBrick',{solid:false});
      lbox(wellEdgeS-.12,m,.055,run/bays,YB1+.045,.16,0x544639,{solid:false});
      if(b%2===0){
        lbox(wellEdgeS-.148,m,.09,.28,YB1+1.81,.66,0x866941,{solid:false});
        lbox(wellEdgeS-.205,m,.08,.19,YB1+1.87,.54,{tex:'emit',color:0xffeabd},{solid:false});
      }
    }
    return jamb;
  });
  K.wall(...honamWellR20[1],...honamWellR20[2],YB1,-.31,{mat:0xeae1d2,thick:.12});
  // The public plan ends at the south restaurant row. The north approach is
  // also continuous with Sweet Park at the white passage, between the flanking cells.
  const hosB1Poly=HRect(1400,266,1786,589);
  K.slab(hosB1Poly,foodLevel,{mat:'ccHosParquet',under:false,ceil:false,thick:foodLevel-YB1,edgeMat:'ccHosHoney'});
  // Close the unoccupied perimeter behind the restaurants, keeping the
  // two white cross-aisles, the lounge and the escalator approach open.
  for(const r of [[1400,266,1786,284],[1620,284,1786,309],[1400,502,1463,589]]){
    const [a,b,c,d]=r,face=b===502?b:d;
    housePrism(r,foodLevel,CB-foodLevel,'ccHosHoney');
    for(const [h,mat]of [[.12,0x513932],[3.08,{tex:'emit',color:0xffd59a}],[3.18,0x644627]])
      housePrism([a,face-.45,c,face+.45],foodLevel+h,.06,mat,false);
  }
  // Keep the two public breaks in the Sweet Park partition at their actual
  // plan widths. The stair collision and its rendered nosings share a run.
  for(const [lo,hi] of [[320,343],[462,488]]){
    const mid=(lo+hi)/2;
    K.stairs(...BP(1391,mid),...BP(1400,mid),{ya:YB1,yb:foodLevel,w:(hi-lo)*.13,
      mat:{tex:'marble',color:0xbfa887},nosing:0xffdfa3,rails:false});
    for(const py of [lo+.9,hi-.9]){
      const a=BP(1391,py),b=BP(1400,py);
      entryTubeWorld([a[0],YB1+.87,a[1]],[b[0],foodLevel+.87,b[1]],.045,b1Brass);
      for(const [[x,z],y] of [[a,YB1],[b,foodLevel]])K.cyl({x,z,y,r:.023,h:.87,mat:b1Brass,solid:false,seg:8});
    }
  }
  // The diagonal Food Hall perimeter passes below the JF1 stair, then below
  // the Famille shopfronts. Stop its top inside the thickness of those floors.
  for(const [a,b,top=CB] of [
    [[1400,266],[1786,266]],[[1786,266],[1786,380]],
    [[1786,380],[1786,589],familleY-.12],[[1786,589],[1725,589],familleY-.12],
    [[1725,589],[1400,589]]
  ])BWall(a,b,'ccHosHoney',HP,top);
  // Keep the café-to-escalator approach open. Only the House-side toilet remains.
  for(const[a,b]of [[[1389,378],[1424,378]],[[1389,378],[1389,437]],[[1424,378],[1424,437]]])BWall(a,b,'ccHosHoney',HP);
  {const q=HPst(1406.5,437);lsign('화장실',...q,YB1+2.55,1,.28,'S',{bg:'#493723',fg:'#fff0d4'});}
  BSign('스위트 가든',[1174,420,1301,498],'N',2.9);
  K.detail({floor:'B1',y0:YB1,y1:0,poly:BRect(1174,420,1301,498),name:'스위트 가든 · 곡선 벤치와 화분'},()=>{
    for(const[px,py]of [[1210,430],[1284,431]]){
      const q=BP(px,py);if(b1Reserved(...q,1.1))continue;
      K.cyl({x:q[0],z:q[1],y:YB1,r:.45,h:.48,mat:{tex:'marble',color:0xd8c9ad,gloss:.3},seg:24});
      K.cyl({x:q[0],z:q[1],y:YB1+.48,r:.36,h:.035,mat:0x554f3c,seg:24,solid:false});
      for(let n=0;n<18;n++){const a=n*2.4,rr=.27*Math.sqrt((n+.5)/18);K.dome({x:q[0]+Math.cos(a)*rr,z:q[1]+Math.sin(a)*rr,y:YB1+.55+n%3*.07,rx:.14,ry:.20,rz:.11,mat:[0x566f49,0x7c895e,0x415d3c][n%3],seg:8,rings:4});}
      for(let n=0;n<14;n++){const a=PI*.12+n*PI*.76/14,b=a+PI*.76/14;const aa=[q[0]+Math.cos(a)*.72,YB1+.44,q[1]+Math.sin(a)*.72],bb=[q[0]+Math.cos(b)*.72,YB1+.44,q[1]+Math.sin(b)*.72];entryTubeWorld(aa,bb,.17,0xa08458);}
    }
  });

  BSign('호남선 터미널 →',[1238,455,1301,482],'N',3.05);
  BSign('호남선 터미널 →',[1238,773,1343,808],'N',3.05);
  {const q=HPst(1739.5,398);lsign('신세계 아카데미 · 파미에스테이션 2층 →',...q,foodLevel+3.05,3,.3,'S',{bg:'#493723',fg:'#fff0d4'});}
  // The B1 guide sends Sweet Park visitors through 9GATE to the food floor.
  // The reverse face addresses visitors arriving from the market.
  const [gateS,gateT]=BPst(...gate9Plan);
  for(const [face,label] of [['S','↑ 신세계 마켓 · 9GATE'],['N','↑ 스위트 파크']]){
    lsign(label,gateS-.12,gateT,YB1+3.2,3.7,.42,face,
      {bg:'#43382f',fg:'#fff5dd',bold:true,pxPerM:120});
  }
  // The December B1 plans show the Food Hall past Sweet Park's north arcade,
  // between Lenwich and %Arabica. The sign faces people walking from Sweet Park.
  {
    const [x,z]=BP(1330,332),[lookX,lookZ]=BP(1270,332);
    sign('↑ 하우스 오브 신세계 · 푸드홀',{
      x,z,y:YB1+2.79,w:3.05,h:.37,rotY:Math.atan2(lookX-x,lookZ-z),
      bg:'#43382f',fg:'#fff5dd',bold:true,pxPerM:120,
    });
  }
  // A customer can leave via the revolving door or the level side aisle.
  // The subway module continues the walking surface beyond this threshold.
  K.withSharedShell('station',()=>{
    const [s,t]=BPst(1097,266);
    lbox(s,t,4.94,.24,YB1+2.96,2.73,0xdbcdb9,{solid:false});
    lbox(s,t-.14,4.94,.12,YB1+2.96,.04,0x967a50,{solid:false});
  });
  // Keep the drum on the shopping side of the loading boundary. Its fixed
  // glass shell and hub have collision; the three powered leaves are animated
  // only when approached. The parallel travellable aisle stays 1.65 m wide.
  {
    const [mid,t]=BPst(1097,286),s=mid-.72;
    const glass={tex:'glass',color:0x8acacc},steel={color:0xbcb8aa,gloss:.7};
    const deco={solid:false};
    K.withSharedShell('station',()=>{
      lcyl(s,t,YB1,.07,2.61,steel);
      for(const [y,r,h,mat] of [[.025,1.49,.01,0x575655],[2.53,1.46,.05,0x2d3030],
          [2.58,1.5,.19,steel],[2.77,1.45,.07,0x6b675b],[2.84,1.4,.13,0x393737]])
        lcyl(s,t,YB1+y,r,h,mat,{solid:false,seg:40});
      for(const side of [-1,1]){
        const edge=a=>[s+side*1.44*Math.cos(a),t+1.44*Math.sin(a)];
        for(let i=0;i<8;i++){
          const a=edge((i-4)*.144),b=edge((i-3)*.144);
          lwall(...a,...b,YB1+.06,YB1+2.53,{thick:.018,mat:glass});
          for(const h of [.03,.99,2.46])lwall(...a,...b,YB1+h,YB1+h+.06,{thick:.046,mat:steel,solid:false});
        }
        for(const pos of [-.576,0,.576])lcyl(...edge(pos),YB1+.05,.038,2.49,steel,deco);
      }
      lbox(mid-2.31,t,.29,.14,YB1,2.6,steel);
      lbox(mid+2.32,t,.16,.14,YB1,2.6,steel);
      lbox(mid+1.52,t,1.72,.17,YB1+2.48,.15,steel,deco);
      lbox(mid,t,4.94,.32,YB1+2.97,1.18,0xd8c6ac,deco);
      // The tiled return beside CASETiFY formerly showed an unfinished plane.
      const [left,far]=BPst(1078,345);
      for(let bay=0;bay<5;bay++){
        const center=far+(bay+.5)*1.54;
        lbox(left+.083,center,.036,1.515,YB1+.11,3.82,'ccSweetBrick',deco);
        lbox(left+.119,center,.04,1.525,YB1+.04,.13,0x493a31,deco);
        lbox(left+.145,center,.05,1.532,YB1+3.42,.076,0x96764e,deco);
        if(bay===1||bay===3){
          lbox(left+.18,center,.1,.28,YB1+1.32,.91,0x796549,deco);
          lbox(left+.24,center,.11,.19,YB1+1.4,.75,{tex:'emit',color:0xffe7bc},deco);
        }
      }
      const lamp={tex:'emit',color:0xfff8ec};
      for(let row=0;row<4;row++)for(const offset of [-1.77,1.77])
        lcyl(mid+offset,far+.95+row*1.92,YB1+4.094,.085,.044,lamp,deco);
      lbox(mid,(far+t)/2,4.94,t-far,YB1+4.14,.08,0xf4ebdb,deco);
      lbox(mid,far,4.94,.13,YB1+4.12,1.57,'ccSweetBrick',deco);
      lbox(mid,far-.08,4.94,.065,YB1+4.12,.06,0x8e7254,deco);
      lbox(mid,t+1.3,4.94,2.6,YB1+4.14,.08,0xe9dfcc,deco);
      lbox(mid,t-.19,4.94,.07,YB1+3.01,.055,0x9d8352,deco);
      lsign('↑   지하철  3·7·9호선   │   엔터식스',mid,t-.22,YB1+3.45,4.76,.57,'W',
        {bg:null,fg:'#242321',pxPerM:146});
      lsign('스위트 파크',mid,t+.22,YB1+3.45,4.62,.46,'E',{bg:null,fg:'#322921',pxPerM:136});
      lsign('↑',mid+1.54,t-.11,YB1+2.55,.19,.17,'W',{bg:'#184c40',fg:'#fff',pxPerM:178});
    });
    K.detail({floor:'B1',name:'시코르 옆 회전문',sharedWith:'station',poly:RECT(s-1.55,t-1.55,s+1.55,t+1.55),y0:YB1,y1:YB1+3},()=>{
      const T=K.THREE,[x,z]=P(s,t),geometry=new T.BoxGeometry();
      // Two instanced draws for all moving hardware and glass panels.
      const rotor=new T.Group(),matrix=new T.Matrix4(),local=new T.Matrix4();
      rotor.position.set(x,YB1,z);
      rotor.rotation.y=R;
      function blades(parts,material){
        const mesh=new T.InstancedMesh(geometry,material,3*parts.length);
        mesh.userData.dynamic=true;
        let slot=0;
        for(let i=0;i<3;i++)for(const [w,h,d,x,y] of parts){
          local.makeScale(w,h,d).setPosition(x,y,0);
          mesh.setMatrixAt(slot++,matrix.makeRotationY(i*2*PI/3).multiply(local));
        }
        rotor.add(mesh);
      }
      blades([[1.31,2.4,.018,.715,1.28]],new T.MeshPhongMaterial({color:0x97d7da,transparent:true,opacity:.23,depthWrite:false}));
      blades([[1.32,.075,.035,.72,.11],[1.32,.05,.035,.72,2.47],[1.24,.04,.09,.72,1.02],[.038,2.41,.037,1.37,1.28]],
        new T.MeshPhongMaterial({color:0xab9b7e,shininess:44}));
      K.addMesh(rotor);
      K.onFrame((dt,_,p)=>{
        if(Math.abs(p.y-YB1)<2&&(p.x-x)**2+(p.z-z)**2<30)rotor.rotation.y+=dt*.82;
      });
    });
  }
  // Sweet Park cars connect B1 with the existing department-store 1F landing.
  // Upper-floor destinations are not fabricated across the retained shared wall.
  const remoteP=(u,v)=>[-107.07+62.61*u/67+30.43*v/84.7-.32*u*v/(67*84.7),-24.31-23.77*u/67+79.03*v/84.7+.13*u*v/(67*84.7)];
  for(const [name,px,py]of [['스위트 파크 엘리베이터',1054,523],['스위트 파크 동측 엘리베이터',1411,472]]){
    const ss=sweetLiftST(px,py),q=P(...ss);
    K.slab(RECT(ss[0]-2,ss[1]-2,ss[0]+2,ss[1]+2),YB1,{mat:'ccLinkMarble',under:false,ceil:false,edge:false});
    // The west car is on the other side of the retained shared wall: its door
    // opens into the plan-south white aisle, never straight into that wall.
    // At t3 the east car and its apron stay inside the west facade. Its door
    // faces +t into the plan corridor, not -t into the exterior wall.
    const south=px===1054,panels=south?[[ss[0]-.9,ss[1]-.9,ss[0]+.9,ss[1]-.9],[ss[0]-.9,ss[1]+.9,ss[0]+.9,ss[1]+.9],[ss[0]-.9,ss[1]-.9,ss[0]-.9,ss[1]+.9]]:[[ss[0]-.9,ss[1]-.9,ss[0]-.9,ss[1]+.9],[ss[0]+.9,ss[1]-.9,ss[0]+.9,ss[1]+.9],[ss[0]-.9,ss[1]-.9,ss[0]+.9,ss[1]-.9]];
    for(const [a,b,c,d]of panels)lwall(a,b,c,d,YB1,YB1+2.9,{mat:0xbfc2bd,thick:.1});
    lsign('엘리베이터 · 백화점 1층',ss[0]+(south?.96:0),ss[1]+(south?0:.96),YB1+2.55,1.6,.28,south?'S':'E',{bg:'#302c29',fg:'#ffe6ba'});
    const menu=[['B1',YB1],['1F',0]];
    K.elevator({name,x:q[0],z:q[1],rotY:south?F.S:F.E,w:1.6,d:1.7,shaft:false,floors:menu.map(([label,y])=>{
      const p=label==='B1'?q:remoteP(4.15,2);
      return{label,y,name:label==='B1'?'스위트 파크':'신세계백화점',dx:p[0]-q[0],dz:p[1]-q[1]};
    })});
  }
  // Deterministic shoppers stand only in plan white space, outside core approaches and cell interiors.
  K.detail({floor:'B1',y0:YB1,y1:0,poly:BRect(1032,266,1786,895),name:'공식 B1 통로 · 고객과 안내'},()=>{
    // Leave the sight line from the chase camera to the steps clear on map arrival.
    const approaches=B1_CELLS.filter(c=>c.arrival&&c.lookAt).map(({arrival:[x,y],lookAt:[u,v]})=>{
      const len=Math.hypot(u-x,v-y)||1,dx=(u-x)/len,dy=(v-y)/len;
      return (px,py)=>{
        const along=(px-x)*dx+(py-y)*dy, across=(px-x)*dy-(py-y)*dx;
        return along>-3.6/.13&&along<1.5/.13&&Math.abs(across)<.85/.13;
      };
    });
    const r=K.rand(12120),shoppers=[];let placed=0;
    for(let tries=0;tries<16000&&placed<175;tries++){
      const px=1040+r()*735,py=275+r()*610;
      if(px>=1078&&px<=1116&&py<327)continue; // moving drum and level bypass
      if(B1_CELLS.some(c=>px>c.rect_display[0]-4&&px<c.rect_display[2]+4&&py>c.rect_display[1]-6&&py<c.rect_display[3]+6))continue;
      const [s,t]=BPst(px,py);
      if(fiveBays.some(([s0,t0,,t1])=>s>s0-1.6&&s<s0+.25&&t>t0-.35&&t<t1+.35))continue;
      const q=BP(px,py);if(!K.pointInPoly(...q,b1PlanOutline)||!canStand(q))continue;
      if(approaches.some(inView=>inView(px,py))||shoppers.some(([x,z])=>Math.hypot(x-q[0],z-q[1])<.76))continue;
      shoppers.push(q);
      K.person(q[0],YB1,q[1],{shirt:[0xb8a797,0x637467,0x858898,0x4e4746][placed%4],rotY:r()*2*PI});placed++;
    }
  });
  // Existing J3/J4/J7 transit circulation continues outside the drawn retail plan.
  // The old unverified GATE8 door and distant cinema were removed: 8GATE belongs to the market north edge.
  K.detail({floor:'B1',y0:YB1,y1:0,poly:RECT(140,0,189,38),name:'호남선 · 7호선 연결 안내'},()=>{
    for(const ss of [150,173,186])lsign('지하철 7호선 · 파미에스테이션 →',ss,17.5,YB1+3.1,5,.55,'S',{bg:'#39342e',fg:'#fff2d8',twoSided:true});
  });
  // ---- J3 corridor (owner): GOTO south wall (-150,-54.8) → north tip of the B1 (-128,-5)
  {
    const ax = -150, az = -54.9, bx = -131.8, bz = -14.4;
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, hw = 5;
    const poly = [[ax + nx * hw, az + nz * hw], [bx + nx * hw, bz + nz * hw], [bx - nx * hw, bz - nz * hw], [ax - nx * hw, az - nz * hw]];
    K.slab(poly, YB1, { mat: { tex: 'tile', color: 0xd7d0c4 }, under: false, ceil: false, edge: false });
    K.hpoly(M.ceil, poly, YB1 + 3.4, false);
    K.phys.addCeiling(poly, YB1 + 3.4, {});
    for (const sg of [1, -1]) K.wall(ax + nx * hw * sg, az + nz * hw * sg, bx + nx * hw * sg, bz + nz * hw * sg, YB1, YB1 + 3.4, { mat: 0xe6e0d4, thick: 0.25 });
    K.detail({floor:'B1',y0:YB1,y1:YB1+3.4,poly,name:'고투몰 연결통로 · 조명과 안내'},()=>{
    for (let k = 3; k < L - 2; k += 4) { K.box({ x: ax + ux * k, z: az + uz * k, y: YB1 + 3.32, w: 3.2, d: 0.4, h: 0.05, rotY: Math.atan2(ux, uz), mat: 'emit', solid: false }); }
    for (let k = 8; k < L - 6; k += 12) for (const sg of [1, -1]) {
      K.box({ x: ax + ux * k + nx * (hw - 0.6) * sg, z: az + uz * k + nz * (hw - 0.6) * sg, y: YB1, w: 1.0, d: 3.2, h: 2.2, rotY: Math.atan2(ux, uz), mat: 0x2f3338 });
      sign(['센트럴시티', 'CENTRAL CITY'], { x: ax + ux * k + nx * (hw - 1.12) * sg, z: az + uz * k + nz * (hw - 1.12) * sg, y: YB1 + 1.3, w: 2.8, h: 1.6, rotY: Math.atan2(-nx * sg, -nz * sg), bg: '#f2ede2', fg: '#1d3557' });
    }
    const m = 0.5; sign(['센트럴시티 · 호남선 터미널 ↓', '파미에스테이션 1층 · 신세계백화점'], { x: ax + ux * 3, z: az + uz * 3, y: YB1 + 2.9, w: 6, h: 0.75, rotY: Math.atan2(-ux, -uz), bg: '#1d3557', fg: '#fff', box: 0.06, boxMat: 0x1d3557 });
    sign(['GOTO MALL 고투몰 ↑', '고속터미널역 3·7·9호선'], { x: ax + ux * (L - 3), z: az + uz * (L - 3), y: YB1 + 2.9, w: 6, h: 0.75, rotY: Math.atan2(ux, uz), bg: '#202a36', fg: '#fff', box: 0.06, boxMat: 0x202a36 });
    const j3Rand=K.rand(31),j3People=[];
    for(let tries=0;tries<500&&j3People.length<10;tries++){
      const along=2+j3Rand()*(L-4),side=(j3Rand()-.5)*(hw*2-1.6),x=ax+ux*along+nx*side,z=az+uz*along+nz*side,p={x,z};
      K.phys.resolve(p,.32,YB1,YB1+1.75,.5);
      if(Math.hypot(p.x-x,p.z-z)>.018||j3People.some(q=>Math.hypot(q[0]-x,q[1]-z)<.75))continue;
      K.person(x,YB1,z,{rotY:j3Rand()*PI*2});j3People.push([x,z]);
    }void m;
    });
    K.zone({ name: '센트럴시티 ↔ 고투몰 연결통로', floor: 'B1', sub: '지하 연결통로 · 고속터미널역 · 경부선 방면', poly, y0: YB1 - 0.5, y1: YB1 + 3.4, priority: 2 });
  }

  // ================================================================= south block — 파미에스테이션 1F/2F, 하차장, 메가박스 B1
  // The boarding-hall gate opens onto the 1F arcade. The short Honam-side flight and its
  // level side passage are built at the connector below.
  // South elevator and officialeastescclusterretainupperaccess; B1remainsreachablefromhallcores.
  // OfficialGate5/6westcornercontainstoilets,notflights:removeoldB1/groundandground/upperstairs.
  // A newplan-backedupperescalatorisprovidedatFamilleGate3/unit32sidebelow.
  flight(173, 179.7, -94.6, Y2, YR, 'rf');

  rail(173, -95.8, 179.7, -95.8, YR); rail(173, -93.4, 179.7, -93.4, YR); rail(173, -95.8, 173, -93.4, YR);
  // Outer faces as before; walls 0.5 m thick inwards so the night room light can end inside them (stairHouseWell).
  lwall(170.7, -97.25, 182.3, -97.25, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.5 }); lwall(170.7, -89.55, 182.3, -89.55, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.5 });
  lwall(170.95, -97, 170.95, -89.8, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.5 }); lwall(182.05, -97, 182.05, -89.8, YR, YR + 3, { mat: 0xd0ccc4, thick: 0.5, openings: [{ at: 3.6, w: 2.4, y0: YR, y1: YR + 2.4 }] });
  lbox(176.5, -93.4, 11.4, 8, YR + 3, 0.25, 0xbab6ae, { solid: false });
  // Night: the stair hole and this stair house stand above the 2F room light, so they went black.
  // The hole is lit up to the roof slab only; above it the stair-house well takes over.
  K.coveredLightWell?.(RECT(173,-95.8,179.7,-93.4),Y2,C2);
  stairHouseWell(171.6,-96.8,181.5,-90.1,[1.6,1.4,1.2,1.1]);
  const SOUTH_FLOORS = [{ label: 'B1', y: YB1, name: '지하철 7호선 연결통로' }, { label: '1F', y: Y1, name: '파미에스테이션 · 하차장' }, { label: '2F', y: Y2, name: '파미에스테이션 2층 식당가 · 중층 식당 연결' }, { label: 'R', y: YR, name: '옥상 주차장' }];
  elev('파미에스테이션 엘리베이터', 160, -6, 'S', SOUTH_FLOORS, ['b1', 'f1', 'f2', 'rf']);
  // Round 10 replaces the guessed Famille 1F bay sequence with the official numbered plan below.
  {
    // Round14: official numbered 2F cells replace the former guessed dining row.
    // The main plate uses an independently scaled fit above the preserved 1F; the
    // detached Outback/DimDimSum annex remains the separately drawn M1F below.
    // Shop geometry is built after officialShop is available. Lighting/people follow
    // the original open gallery, not the now superseded tenant positions.
  }

  // Round20: the 중층 restaurant row is relocated by hallR20 below.

  // cc_famille26: upper-floor restaurant character. Exact tenancy bay/floor is unconfirmed.
  // Fit the photographed warm booths and wave cornice within the existing 2F envelope.
  // The former guessed Modern Shabu bay is replaced by the official HOS1M footprint.

  // ================================================================= envelope (walls) — terminal complex
  {
    const thick = 0.3;
    const ns = K.orient(TERM);
    const atOn = (a, b, x, z) => { const dx = b[0] - a[0], dz = b[1] - a[1]; return ((x - a[0]) * dx + (z - a[1]) * dz) / Math.hypot(dx, dz); };
    function edge(i, y0, y1, mat, inner, ops = [], extra = {}) {
      const a = TERM[i], b = TERM[(i + 1) % TERM.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
      const ix = -ns[i][0] * thick / 2, iz = -ns[i][1] * thick / 2;
      const plus = (-uz * ns[i][0] + ux * ns[i][1]) > 0;
      const o = { thick, openings: ops.map(p => ({ at: atOn(a, b, p[0], p[1]), w: p[2], y0: p[3] ?? y0, y1: p[4] ?? y0 + 3.2 })), ...extra };
      if (plus) { o.mat = mat; o.mat2 = inner; } else { o.mat = inner; o.mat2 = mat; }
      const draw=()=>K.wall(a[0] + ix, a[1] + iz, b[0] + ix, b[1] + iz, y0, y1, o);
      if(i===9||i===10) onGardenJoint(draw);
      else draw();
    }
    const BAND = { tex: 'ccBand' };
    // Photo 11: grey stone courses remain visible across the south podium;
    // four 0.6 m courses per repeat, aligned across both floor envelopes.
    K.texture('ccSouthStone',256,128,(g,w,h)=>{
      g.fillStyle='#a9a8a2';g.fillRect(0,0,w,h);
      for(let row=0;row<4;row++)for(let col=-1;col<5;col++){
        const x=col*64+(row%2)*32,y=row*32;
        g.fillStyle=['#a9a8a2','#aaa9a3','#a5a49e','#adaca6'][(row+col+5)%4];
        g.fillRect(x+1,y+1,63,31);
        g.strokeStyle='#8f8e88';g.lineWidth=1;g.strokeRect(x,y,64,32);
      }
    },[7.2,2.4]);
    const SOUTH_STONE={tex:'ccSouthStone'};
    const P1 = (s, t) => P(s, t);
    // B1 (only where B1POLY follows the TERM edges; the clipped south side gets its own wall below)
    const J4 = [-92, 15.5];
    {
      const nsB = K.orient(B1POLY);
      const J3P = P1(-21.6, 12.6);
      for (let i = 0; i < B1POLY.length; i++) {
        const a = B1POLY[i], b = B1POLY[(i + 1) % B1POLY.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.05) continue;
        const ops = [];
        // the last two are the open fronts onto the 7호선 B1 concourse (station module opens its wall at the same points)
        for (const [q, w] of [[J3P, 10.4], [[-42.6, 177.2], 8.4], [[-61.3, 184.4], 8.4]]) {
          const at = atOn(a, b, q[0], q[1]); const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
          const d = Math.abs((q[0] - a[0]) * uz - (q[1] - a[1]) * ux);
          if (d < 2.5 && at > -1 && at < L + 1) ops.push({ at, w, y0: YB1, y1: YB1 + 3.4 });
        }
        const ix = -nsB[i][0] * 0.15, iz = -nsB[i][1] * 0.15;
        // Opposite the market, the cinema aisle crosses the same edge owned by
        // the department store. Both sides of the B1 shell must stay open.
        const {x:mouthX, z:mouthZ, width} = cinemaAisleMouth;
        const at = atOn(a,b,mouthX-ix,mouthZ-iz);
        const offset = Math.abs((mouthX-a[0]-ix)*(b[1]-a[1])-(mouthZ-a[1]-iz)*(b[0]-a[0]))/L;
        if (offset<.45 && at>0 && at<L) ops.push({at,w:width,y0:YB1,y1:YB1+4.45});
        const liftThreshold=publicFloorOpening(a[0]+ix,a[1]+iz,b[0]+ix,b[1]+iz,[terminalLiftApron]);
        if(liftThreshold)ops.push({...liftThreshold,y0:YB1,y1:YB1+terminalLiftLanding.clearance});
        if(i===5){
          const crossing=publicFloorOpening(a[0]+ix,a[1]+iz,b[0]+ix,b[1]+iz,[court,westApron]);
          if(crossing)ops.push({...crossing,y0:YB1,y1:YB1+4.46});
        }
        // The open Sweet Park sales floor continues on both sides of the old
        // podium perimeter. Retain that perimeter outside the operator's plan.
        const sweetHall=publicFloorOpening(a[0]+ix,a[1]+iz,b[0]+ix,b[1]+iz,[b1PlanOutline]);
        if(sweetHall?.w>.02)ops.push({...sweetHall,y0:YB1,y1:CB});
        K.wall(a[0] + ix, a[1] + iz, b[0] + ix, b[1] + iz, YB1, Math.max(localS(a),localS(b))>169 ? familleY-.3 : CB, { mat: M.wallB1, thick: 0.3, openings: ops });
      }
    }
    // Stone north entry with recessed doors; retain shared J4/J6 openings on east wall
    const N1 = P1(-21.7, 19.5);
    edge(12,Y1,C1,'ccGateBrick',M.wallIn,[[N1[0],N1[1],6.6,Y1,8.5]]);
    for (const i of [0,1]) edge(i,Y1,C1,'ccGateBrick',M.wallIn);
    // The photo 03 pavilion supplies the plinth/glazing here; keep its bowed struts visible from the curb.
    edge(2,Y1,C1,'ccStone',M.wallIn,[[...P(-16.5,0),6.4,0,6]]);
    { const a = T(3), b = P(-10, 0.3);
      K.wall(a[0],a[1],b[0],b[1],Y1,C1,{mat:'glass',thick:.04});
      K.wall(a[0],a[1],b[0],b[1],C1,YR,{mat:'ccBand',mat2:0x4a4d52,thick:.18});
      for(let k=0;k<=1;k+=.25)K.box({x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,y:Y1,w:.12,d:.12,h:C1-Y1,mat:0x3a3f45,solid:false});
    }
    const { x: plazaX, z: plazaZ, w: plazaWidth, y1: plazaHead } = OPEN_STAGE_FRONT;
    edge(11, Y1, C1, 0xd7d2c8, M.wallIn, [[J4[0], J4[1], 8.4, Y1, Y1 + 3.4], [-82.640,39.138,8.4,Y1,Y1+3.4], [-55, 111.5, 6.6, Y1, Y1 + 3.4], [plazaX,plazaZ,plazaWidth,Y1,plazaHead]]);
    // south block 1F: e6 (connector), e7 (하차장 doors), e8 (west end), e9 (사평대로), e10 (JW ramp end)
    const D7 = [-80, -62, -44, -30, -28].map(t => { const p = P1(168.2, t); return [p[0], p[1], 4.2, Y1, 3.0]; });
    edge(6,Y1,C1,'ccBand',M.wallIn);
    edge(7,Y1,C1,'ccBand',M.wallIn,D7);
    edge(8, Y1, C1, SOUTH_STONE, M.wallIn, [[...P1(186, -98.6), 4, Y1, 3.0]],{vBase:0});
    const D9 = [[-81, 4], [-54, 5], [-10, 6], [2, 8]].map(([t,w])=>[...P1(sE9(t),t),w,Y1,3.2]);
    const atriumT=(atriumWestT+atriumEastT)/2;
    const atriumMouth = [...P1(sE9(atriumT),atriumT),atriumEastT-atriumWestT,Y1,C1];
    const southGlass = [-24,-16,-6].map(t => {
      const s=204.1-(t+98.9)*(1.3/135.8); return [...P1(s,t),3.6,0.65,3.25];
    });
    // Round 8: a brick-faced rear entrance stretch inside the existing podium footprint.
    // The supplied brick/glass-roof photos include Devil's Door elsewhere: use their
    // architectural vocabulary only, never move that shop or its separate building here.
    // Keep the full-width passage at t=-54 free of the fanlight and its sill.
    const rearArchTs=[-92,-86.8,-75,-69.8,-64.6,-59.4,-49,-43.8,-38.6];
    const rearArches=rearArchTs.map(t=>[...P1(sE9(t),t),2.1,.65,3.9]);
    edge(9,Y1,C1,SOUTH_STONE,M.wallIn,[...D9,atriumMouth,...southGlass,...rearArches],{vBase:0});
    const rearA=P(sE9(-96)+.18,-96),rearB=P(sE9(-35)+.18,-35);
    K.wall(...rearA,...rearB,.55,C1,{mat:'ccBackBrick',thick:.14,
      openings:[...rearArches,...D9].map(([x,z,w,y0,y1])=>({at:atOn(rearA,rearB,x,z),w,y0,y1}))});
    for(const t of rearArchTs){
      const c=P(sE9(t)+.27,t),ux=Math.cos(R),uz=-Math.sin(R);
      const at=(u,y,off=0)=>[c[0]+ux*u+AX*off,y,c[1]+uz*u+AZ*off];
      const n=[AX,0,AZ],r=1.05,spring=2.85,top=spring+r;
      K.quad({tex:'glass',color:0x91aaa2},[at(-r,.65),at(r,.65),at(r,spring),at(-r,spring)],n);
      for(let i=0;i<12;i++){
        const a=PI*i/12,b=PI*(i+1)/12;
        const u0=r*Math.cos(a),u1=r*Math.cos(b),y0=spring+r*Math.sin(a),y1=spring+r*Math.sin(b);
        K.quad({tex:'glass',color:0x91aaa2},[at(0,spring),at(u0,y0),at(u1,y1),at(0,spring)],n);
        K.quad('ccBackBrick',[at(u0,y0),at(u1,y1),at(u1,top),at(u0,top)],n);
        entryTubeWorld(at(u0,y0,.035),at(u1,y1,.035),.085,0x263c35);
      }
      for(const u of [-r,0,r])entryTubeWorld(at(u,.65,.035),at(u,u===0?top:spring,.035),.065,0x263c35);
      for(const y of [.65,1.65,2.85])entryTubeWorld(at(-r,y,.035),at(r,y,.035),.065,0x263c35);
      for(const a of [PI/4,3*PI/4])entryTubeWorld(at(0,spring,.035),at(r*Math.cos(a),spring+r*Math.sin(a),.035),.055,0x263c35);
      lbox(sE9(t)+.32,t,.48,2.45,.5,.13,0xbdb29e,{solid:false});
    }
    edge(8,familleY,0,SOUTH_STONE,M.wallIn);
    edge(9,familleY,0,SOUTH_STONE,M.wallIn,[[...P1(sE9(atriumT),atriumT),atriumEastT-atriumWestT,familleY,0]]);
    edge(10,familleY,0,0x9a968f,M.wallIn,[[...P(189.5,39),5.8,familleY,0]]);
    edge(10, Y1, C1, 0x9a968f, M.wallIn, [[...P(189.5,39),5.8,0,C1]]); // JF2: open gallery east end for famille
    // Photo 11: a dark plinth and glazed shops where the podium faces the round hall.
    for(const i of [8,9,10]) edge(i,0,0.55,0x595955,M.wallIn,i===9?[...D9,atriumMouth]:i===10?[[...P(189.5,39),5.8,0,C1]]:[[...P1(186,-98.6),4,0,.55]]);
    const southFace=Math.atan2(ns[9][0],ns[9][1]);
    for(const [x,z,w] of southGlass) {
      const ux=Math.cos(southFace),uz=-Math.sin(southFace);
      K.wall(x-ux*w/2,z-uz*w/2,x+ux*w/2,z+uz*w/2,0.65,3.25,{mat:'glass',thick:0.04});
      for(const d of [-w/2,0,w/2]) K.box({x:x+ux*d,z:z+uz*d,y:0.6,w:0.1,h:2.7,d:0.12,rotY:southFace,mat:0x656d6c,solid:false});
    }
    // Discrete glazed door recesses within stone walls, not an uninterrupted curtain wall.
    for(const [edgeNo,doors] of [[7,D7],[9,D9]]) {
      const n=ns[edgeNo],face=Math.atan2(n[0],n[1]);
      for(const [x,z,w] of doors) {
        K.box({x:x-n[0]*0.18,z:z-n[1]*0.18,y:2.7,w,h:0.35,d:0.12,rotY:face,mat:0x47615b,solid:false});
        for(const d of [-w/2,w/2]) K.box({x:x+Math.cos(face)*d,z:z-Math.sin(face)*d,y:0,w:0.13,h:2.8,d:0.16,rotY:face,mat:0xaeb5b1,solid:false});
      }
    }
    // Photo 11 podium and aerial west band: larger dark south openings and horizontal
    // west glazing. North wings stop at 6m below the separate 11.8m entrance pylons.
    for (let i = 0; i < TERM.length; i++) {
      if(i===12) { edge(i,C1,6,'ccGateBrick',M.wallIn,[[...N1,6.6,0,8.5]]); continue; }
      if(i<3) { edge(i,C1,6,'ccGateBrick',M.wallIn,i===2?[[...P(-16.5,0),6.4,0,6]]:[]); continue; }
      const windows=[];
      if(i===5) for(let s=1.8;s<149;s+=3.6) windows.push([...P(s,0),3.22,5.6,7.6]);
      if([8,9,10].includes(i)) {
        const a=TERM[i],b=TERM[(i+1)%TERM.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(i===8||i===9) for(let d=2.8;d<L-1.5;d+=4.5) windows.push([a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L,2.2,5.6,7.2]);
        else for(let d=2.4;d<L-1.5;d+=3.6) windows.push([a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L,1.2,5.25,6.45]);
      }
      if(i===11)windows.push([...P(53.3,38.5),2.8,7,9]);
      // Upper dining gallery lands on edge 10 as the arcade turns into the larger floor plate.
      const diningThreshold = P(198.1,37.25);
      if(i===10) for(let j=windows.length-1;j>=0;j--)
        if(Math.hypot(windows[j][0]-diningThreshold[0],windows[j][1]-diningThreshold[1])<2.55) windows.splice(j,1);
      // The garden and its two public facilities share a broad terrace opening at 2F.
      const gardenThreshold=P(sE9(28.15),28.15);
      if(i===9) for(let j=windows.length-1;j>=0;j--)
        if(Math.hypot(windows[j][0]-gardenThreshold[0],windows[j][1]-gardenThreshold[1])<9.75) windows.splice(j,1);
      const openings=[...windows];
      if(i===11) openings.push([plazaX,plazaZ,plazaWidth,C1,plazaHead]);
      if(i===10) openings.push([...diningThreshold,3.3,Y2+1.05,Y2+3.15]); // no gallery floor outside: keep a 1.05 m sill
      if(i===9) openings.push([...gardenThreshold,17.6,Y2,8.5]);
      edge(i,C1,YR,(i===8||i===9)?SOUTH_STONE:i===10?0x9a968f:BAND,M.wallIn,openings,(i===8||i===9)?{vBase:0}:{});
      const face=Math.atan2(ns[i][0],ns[i][1]),ux=Math.cos(face),uz=-Math.sin(face);
      // Form both the reveals and the bars in each actual cutout's frame.
      // The two wider terrace openings are not fixed glass.
      const fitWindows=()=>{
        for(const [x,z,w,y0,y1] of windows){
          if(i===11&&y0===7)continue;
          if(i!==8&&i!==9){
            K.wall(x-ux*w/2,z-uz*w/2,x+ux*w/2,z+uz*w/2,y0,y1,
              {mat:{tex:'glass',color:0x3d4a52},thick:.04});
            continue;
          }
          const frame=(u,h,width,height,off,depth,mat)=>K.box({
            x:x+ux*u+ns[i][0]*off,z:z+uz*u+ns[i][1]*off,
            y:h,w:width,h:height,d:depth,rotY:face,mat,solid:false
          });
          const height=y1-y0;
          frame(0,y0,w,height,-.125,.04,0x314441);
          frame(0,y1-.46,w,.4,-.096,.022,0x506865);
          for(const u of [-(w-.085)/2,(w-.085)/2])frame(u,y0,.085,height,-.029,.19,0x253b37);
          for(const u of [-w/6,w/6])frame(u,y0+.07,.043,height-.14,-.047,.115,0x253b37);
          frame(0,y1-.5,w,.05,-.024,.15,0x263a36);
          frame(0,y1-.07,w,.07,-.025,.185,0x213532);
          frame(0,y0,w+.16,.085,.019,.27,0x867f70);
        }
      };
      if(i===9||i===10) onGardenJoint(fitWindows);
      else fitWindows();
    }
    for (let i=0;i<TERM.length;i++) {
      const a=TERM[i],b=TERM[(i+1)%TERM.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const mouths=[[-136.4,6.9,8,YR,YR+1.2],[-28.5,182.2,6.2,YR,YR+1.2]].filter(q=>{
        const at=atOn(a,b,q[0],q[1]);return at>-4&&at<L+4&&Math.abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))/L<2;
      });
      if(i>2&&i!==12) edge(i,YR,YR+1.1,0xc7c3b9,0xbab5ad,mouths,{thick:0.25});
    }
    // cc_01 (June 2026): short brown pylons, a mint glazed lantern and a solid C
    // medallion above the full-width dark entrance. The north-tip opening remains
    // between Shinsegae's west tower (east) and the separate GOTO MALL cover (west).
    const gateStone={tex:'ccGateBrick'};
    const gateS=-23.5,gateT=19.5;
    const gateFront=gateS-3,gateBack=gateS+3,doorS=gateFront+1.7;
    for(const t of [13.2,25.8])lbox(gateS,t,6,6,0,11.8,gateStone);
    // The roadview lettering's first word is blurred; SHINSEGAE is the review's
    // probable transcription, recorded in modeling.guesses rather than confirmed.
    lbox(gateFront+.12,gateT,.24,6.6,3.6,2.4,gateStone,{solid:false});
    lbox(gateFront+.04,gateT,.24,6.6,2.9,.7,0x1c1f1e,{solid:false});
    lsign('SHINSEGAE CENTRAL CITY',gateFront-.10,gateT,3.25,6.1,.32,'N',{bg:null,fg:'#f0eee6',bold:false});
    for(const t of [16.28,22.72])lwall(gateFront,t,gateBack,t,0,3.6,{mat:0x1c1f1e,thick:.16});
    K.hpoly(0x242b28,RECT(gateFront,16.36,gateBack,22.64),2.9,false);
    K.phys.addCeiling(RECT(gateFront,16.36,gateBack,22.64),2.9,{});
    K.hpoly(0x535650,RECT(gateFront,16.36,gateBack,22.64),.021,true);
    K.material('ccEntryDoors',new K.THREE.MeshLambertMaterial({color:0x2a3230,transparent:true,opacity:.88,side:K.THREE.DoubleSide}));
    // Four glazed leaves: the centre pair is held open, preserving the walk-in route.
    for(const [t0,t1] of [[16.36,18.275],[20.725,22.64]]){
      lwall(doorS,t0,doorS,t1,0,2.72,{mat:'ccEntryDoors',thick:.04});
      for(const t of [t0,t1])entryTube([doorS-.04,t,0],[doorS-.04,t,2.72],.06,0x646d66);
    }
    for(const t of [18.275,20.725]){
      lwall(doorS,t,doorS+1.225,t,0,2.72,{mat:'ccEntryDoors',thick:.04});
      entryTube([doorS+1.225,t,0],[doorS+1.225,t,2.72],.055,0x646d66);
      entryTube([doorS+1.08,t,.85],[doorS+1.08,t,1.4],.035,0x9fa6a1);
    }
    for(const y of [.05,2.72,2.9])entryTube([doorS,16.36,y],[doorS,22.64,y],.065,0x646d66);
    lwall(doorS,16.36,doorS,22.64,2.75,2.9,{mat:'ccEntryDoors',thick:.04,solid:false});
    // Three visible glass faces plus a rear closure and sloped roof make a volume.
    K.material('ccEntryRoof',new K.THREE.MeshLambertMaterial({color:0xa8cbbf,transparent:true,opacity:.75,side:K.THREE.DoubleSide,depthWrite:false}));
    const gateRoofY=ss=>10.2+(ss-gateFront)/6*.4;
    const gateAt=(ss,t,yy)=>{const[x,z]=P(ss,t);return[x,yy,z];};
    for(const ss of [gateFront,gateBack]){
      // One pane per face: custom transparent wall materials otherwise get two
      // double-sided faces from K.wall, making opacity .75 accumulate to .94.
      K.quad('ccEntryRoof',[gateAt(ss,16.2,6),gateAt(ss,22.8,6),gateAt(ss,22.8,gateRoofY(ss)),gateAt(ss,16.2,gateRoofY(ss))],ss===gateFront?[-AX,0,-AZ]:[AX,0,AZ]);
      for(const t of [16.2,17.85,21.15,22.8])entryTube([ss,t,6],[ss,t,gateRoofY(ss)],.075,0x3b4d46);
      // The centre upright starts above the emblem; no bar crosses its face.
      entryTube([ss,19.5,9.1],[ss,19.5,gateRoofY(ss)],.075,0x3b4d46);
      for(const yy of [6,7.6,9.2])entryTube([ss,16.2,yy],[ss,22.8,yy],.075,0x3b4d46);
    }
    for(const t of [16.2,22.8]){
      K.quad('ccEntryRoof',[gateAt(gateFront,t,6),gateAt(gateBack,t,6),gateAt(gateBack,t,gateRoofY(gateBack)),gateAt(gateFront,t,gateRoofY(gateFront))],[t<gateT?-EX:EX,0,t<gateT?-EZ:EZ]);
      for(let ss=gateFront;ss<=gateBack+.01;ss+=1.5)entryTube([ss,t,6],[ss,t,gateRoofY(ss)],.075,0x3b4d46);
      for(const yy of [6,7.6,9.2])entryTube([gateFront,t,yy],[gateBack,t,yy],.075,0x3b4d46);
    }
    // Solid dark disc, thick cream C opening to the viewer's right (-t), gold core.
    // Each relief face is ≥0.35 m ahead of the glazing; the centre is never hollow.
    const emblemArc=(outer,inner,a0,a1,mat,depth)=>{
      const n=Math.ceil((a1-a0)*20),at=(r,a,ss)=>{const q=P(ss,gateT-r*Math.cos(a));return[q[0],7.55+r*Math.sin(a),q[1]];};
      const front=gateFront-.35-depth,back=front+.08;
      for(let i=0;i<n;i++){
        const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;
        K.quad(mat,[at(outer,a,front),at(outer,b,front),at(inner,b,front),at(inner,a,front)],[-AX,0,-AZ]);
        for(const [r,side] of [[outer,1],[inner,-1]]){
          if(!r)continue;
          const m=(a+b)/2;
          K.quad(mat,[at(r,a,front),at(r,b,front),at(r,b,back),at(r,a,back)],[-EX*Math.cos(m)*side,Math.sin(m)*side,-EZ*Math.cos(m)*side]);
        }
      }
      if(a1-a0<2*PI-.01)for(const [a,side] of [[a0,-1],[a1,1]])
        K.quad(mat,[at(inner,a,front),at(outer,a,front),at(outer,a,back),at(inner,a,back)],[EX*Math.sin(a)*side,Math.cos(a)*side,EZ*Math.sin(a)*side]);
    };
    emblemArc(1.46,0,0,2*PI,0x262c2a,0);
    emblemArc(1.25,.6,PI*.18,PI*1.82,0xe8e4d6,.09);
    emblemArc(.55,0,0,2*PI,0x7d6d3a,.10);
    // cc_01: visible pale sloped roof remains below the 11.8 m pylon tops.
    const roofAt=(ss,t)=>{const[x,z]=P(ss,t);return[x,gateRoofY(ss),z];};
    for(let ss=-26.5;ss<-20.51;ss+=1.5)for(let t=16.2;t<22.79;t+=1.65)
      K.quad('ccEntryRoof',[roofAt(ss,t),roofAt(ss,t+1.65),roofAt(ss+1.5,t+1.65),roofAt(ss+1.5,t)],[0,1,0]);
    for(const ss of [-26.5,-25,-23.5,-22,-20.5])entryTube([ss,16.2,gateRoofY(ss)],[ss,22.8,gateRoofY(ss)],.085,0x879c94);
    for(const t of [16.2,17.85,19.5,21.15,22.8])entryTube([-26.5,t,gateRoofY(-26.5)],[-20.5,t,gateRoofY(-20.5)],.085,0x879c94);

    // cc_01 forecourt: light granite paving, leafy trees, three dark stone spheres
    // and the red tubular bench at the west side. Keep the door approach clear.
    // Editable stone dimensions and colours from central-plaza-granite/plaza.blend.
    // BEGIN PLAZA SWATCH
    const swatch={
      mm:[3880,3880],
      x:[4,236,244,756,764,1276,1284,1796,1804,2316,2324,2836,2844,3356,3364,3876],
      y:[4,236,244,756,764,1276,1284,1796,1804,2316,2324,2836,2844,3356,3364,3876],
      joint:"#78766e",
      palette:["#706e65","#abb0a8","#ad8d7e","#adada5","#afafa6","#b19484","#b79989","#b7b6ac","#bcb8ac"],
      rows:["AGCGFFFC","GDIIHBIB","GEBBHDDB","GHIHIHBE","FBIHBDHI","CHIDDIBH","GEBHEDIH","FHDIIEDE"],
    };
    // END PLAZA SWATCH
    K.texture('ccPlazaGranite',256,256,(g,w,h)=>{
      g.fillStyle=swatch.joint;g.fillRect(0,0,w,h);
      swatch.rows.forEach((row,j)=>{
        const y=swatch.y[2*j]*h/swatch.mm[1],height=(swatch.y[2*j+1]-swatch.y[2*j])*h/swatch.mm[1];
        for(let i=0;i<row.length;i++){
          g.fillStyle=swatch.palette[row.charCodeAt(i)-65];
          g.fillRect(swatch.x[2*i]*w/swatch.mm[0],y,(swatch.x[2*i+1]-swatch.x[2*i])*w/swatch.mm[0],height);
        }
      });
      const noise=K.rand(431);
      for(const grain of ['rgba(53,45,38,.085)','rgba(245,240,224,.11)']){
        g.fillStyle=grain;
        for(let i=0;i<950;i++)g.fillRect(noise()*w,noise()*h,1+noise(),1);
      }
    },swatch.mm.map(mm=>mm/1000),{lazy:true});
    K.hpoly('ccPlazaGranite',RECT(...courtBounds),pavingLevel,true,null,R);
    for(const [t0,t1] of [[0,14],[25,38]]){
      if(t0===0){
        lbox(-27.5,(t0+t1)/2,1.8,t1-t0,0,.42,gateStone);
        lbox(-27.5,(t0+t1)/2,1.4,t1-t0-.4,.43,.22,0x40533b,{solid:false});
      }else{
        // The existing eastern bed has granite seating courses and a rail of clipped hedge behind them.
        const mid=(t0+t1)/2,[cx,cz]=P(-27.5,mid),poly=RECT(-28.4,t0,-26.6,t1);
        const name='센트럴시티 정문 · 동측 석재 앉음벽과 생울타리';
        K.phys.addSurface(poly,.42,{tag:'centralcity'});
        K.phys.addSurface(RECT(-27.94,t0+.19,-26.7,t1-.19),.655,{tag:'centralcity'});
        K.detail({name,floor:'지상',poly,y0:0,y1:1.12,visualOnly:true,silhouetteDistance:155,
          visibleFrom:(x,y,z)=>y>-1 && y<11 && (x-cx)*AX+(z-cz)*AZ<4},kit=>{
          const T=kit.THREE,ground=relief(cx,cz);
          const parts=[];
          function course(length,depth,across,bottom,height,color){
            const q=new T.BoxGeometry(length,height,depth).translate(0,bottom+height/2,across);
            const points=q.attributes.position,colors=[],tone=new T.Color(color);
            for(let i=0;i<points.count;i++){
              const [x,z]=P(-27.5+points.getZ(i),mid+points.getX(i));
              points.setY(i,points.getY(i)+relief(x,z)-ground);colors.push(tone.r,tone.g,tone.b);
            }
            q.setAttribute('color',new T.Float32BufferAttribute(colors,3));q.computeVertexNormals();parts.push(q);
          }
          course(13,1.8,0,0,.15,0x9f806f);course(13,1.8,0,.15,.27,0xb3947e);
          course(12.57,1.2,.19,.42,.068,0x50483f);course(12.62,1.24,.18,.488,.167,0xb99b85);
          course(12.3,.98,.20,.655,.325,0x4a6038);
          const silhouette=mergeGeometries(parts);for(const part of parts)part.dispose();
          const painted=map=>{const mat=new T.MeshLambertMaterial({vertexColors:true,map});mat.defines={BANPO_RIGID:1};return mat;};
          placeSingleDetail(kit,{name,file:'../central-plaza-seatwall/seatwall.glb',at:[cx,0,cz],angle:R,rigidGround:ground,
            fallback:silhouette,fallbackMaterial:painted(null),range:26,exitRange:31,floorTolerance:5,eyeHeight:.6,
            loadSurface:async file=>{const [surface]=await loadArchitecture(file);surface.material=painted(surface.material.map);return [surface];}});
        });
      }
      for(const [f,h] of [[.2,5.8],[.7,6.4]]){
        const q=P(-27.5,t0+(t1-t0)*f);K.tree(...q,{y:.45,h,kind:'zelkova'});
      }
    }
    // Editable circular relief bands from central-plaza-spheres/spheres.blend.
    // BEGIN PATINATED SPHERE BANDS
    const rippleTones=["#30463e","#566860","#778177"];
    const bronzeTones=["#46392f","#745347","#9a7561"];
    const patinaTones=["#446052","#687368","#96947b"];
    const patinaBands=[
      [897,312,312,306,20],
      [244,937,-250,399,16],
      [-697,659,-281,-544,20],
      [-993,-75,-87,141,13],
      [963,217,160,254,10],
      [-138,929,-343,-442,15],
      [-405,819,-408,-136,10],
      [-970,228,-82,-462,13],
      [682,517,-517,405,16],
      [169,689,705,219,14],
      [-383,801,461,217,17],
      [-686,256,-681,-172,20],
      [809,126,574,513,21],
      [202,692,694,435,14],
      [-395,471,789,-69,18],
      [-702,595,-391,504,23],
      [932,301,201,71,17],
      [-146,947,285,-359,21],
      [-183,924,336,-417,23],
      [-970,131,204,179,17],
      [924,365,112,-468,15],
      [523,798,301,361,20],
      [-305,780,-546,-225,14],
    ];
    // END PATINATED SPHERE BANDS
    K.texture('ccPlazaStone',512,256,(g,w,h)=>{
      const base=g.createLinearGradient(0,0,0,h);
      base.addColorStop(0,patinaTones[2]);base.addColorStop(.62,patinaTones[1]);base.addColorStop(1,patinaTones[0]);
      g.fillStyle=base;g.fillRect(0,0,w,h);
      const grain=K.rand(918);
      // Feather irregular patches across the oxidised skin, including both sides of the seam.
      for(let i=0;i<76;i++){
        const x=grain()*w,y=grain()*h,radius=3+grain()*23,shade=patinaTones[i%3];
        const paintPatch=gx=>{
          const patch=g.createRadialGradient(gx,y,0,gx,y,radius);
          patch.addColorStop(0,shade+'99');patch.addColorStop(1,shade+'00');
          g.fillStyle=patch;g.fillRect(gx-radius,y-radius,radius*2,radius*2);
        };
        paintPatch(x);
        if(x<radius)paintPatch(x+w);
        if(x>w-radius)paintPatch(x-w);
      }
      for(const tone of ['rgba(42,51,40,.22)','rgba(143,146,120,.32)','rgba(78,117,99,.38)']){
        g.fillStyle=tone;
        for(let i=0;i<950;i++)g.fillRect(grain()*w,grain()*h,1+grain()*4,1+grain()*3);
      }
      // Convert each original circle to the dome UVs. Continue over the horizontal seam.
      const samples=128,cos=[],sin=[];
      for(let j=0;j<=samples;j++){cos.push(Math.cos(2*PI*j/samples));sin.push(Math.sin(2*PI*j/samples));}
      g.lineJoin='round';
      for(const [nx,ny,nz,offset,width] of patinaBands){
        const n=Math.hypot(nx,ny,nz),x=nx/n,y=ny/n,z=nz/n,d=offset/1000;
        const axis=Math.hypot(x,y),ax=y/axis,ay=-x/axis,r=Math.sqrt(1-d*d);
        const bx=-z*ay,by=z*ax,bz=x*ay-y*ax;
        g.beginPath();
        let prevU=0,prevV=0;
        for(let j=0;j<=samples;j++){
          const px=x*d+r*(ax*cos[j]+bx*sin[j]),py=y*d+r*(ay*cos[j]+by*sin[j]);
          const u=((Math.atan2(-py,px)/(2*PI)+1)%1)*w;
          const v=Math.acos(Math.max(-1,Math.min(1,z*d+r*bz*sin[j])))*h/PI;
          if(j===0)g.moveTo(u,v);
          else if(Math.abs(u-prevU)>w/2){
            const shift=u>prevU?-w:w;
            g.lineTo(u+shift,v);g.moveTo(prevU-shift,prevV);g.lineTo(u,v);
          }else g.lineTo(u,v);
          prevU=u;prevV=v;
        }
        const line=width*w/(1000*2*PI*1.02);
        g.lineWidth=line+1.25;g.strokeStyle='rgba(53,62,46,.78)';g.stroke();
        g.lineWidth=line;g.strokeStyle='rgba(153,157,129,.91)';g.stroke();
      }
    },[1,1],{lazy:true});
    // The eastern sphere has many short horizontal ridges. The centre has vertical brown streaks.
    K.texture('ccPlazaRipple',256,128,(g,w,h)=>{
      g.fillStyle=rippleTones[1];g.fillRect(0,0,w,h);
      const grain=K.rand(859);
      for(let band=0;band<52;band++){
        const y=band*h/52;
        for(let x=-8;x<w;x+=4+grain()*7){
          const yy=y+Math.sin(x*.15+band)*1.3+grain()*2;
          const width=3+grain()*8;
          g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+width*.55,yy-1.8,x+width,yy-.6);
          g.strokeStyle=rippleTones[0];g.lineWidth=1.8;g.stroke();
          g.strokeStyle=rippleTones[2];g.lineWidth=.65;g.stroke();
        }
      }
    },[1,1],{lazy:true});
    K.texture('ccPlazaBronze',256,128,(g,w,h)=>{
      g.fillStyle=bronzeTones[1];g.fillRect(0,0,w,h);
      const grain=K.rand(919);
      for(let i=0;i<1500;i++){
        const x=grain()*w,y=grain()*h,len=1+grain()*8;
        g.fillStyle=bronzeTones[i%3]+'99';
        g.fillRect(x,y,1+grain()*1.6,len);
      }
    },[1,1],{lazy:true});
    // The frontal 2022 and 2026 street views show neighbouring centres about 1.8 diameters apart.
    const r=1.02,base=.018,foot=.065;
    let roundSurface;
    for(const [t,mat,name] of [[15.35,'ccPlazaStone','서쪽 녹청 구체'],[19,'ccPlazaBronze','가운데 갈색 구체'],
                               [22.65,'ccPlazaRipple','동쪽 잔물결 구체']]){
      const [x,z]=P(-45,t),subject='센트럴시티 광장 · '+name;
      K.withTerrainAnchor(x,z,()=>lcyl(-45,t,base,.31,.1,0x353833,{seg:20,solid:false}));
      const circle=Array.from({length:20},(_,i)=>[x+Math.cos(i*PI/10)*r,z+Math.sin(i*PI/10)*r]);
      K.phys.addPolyWalls(circle,base,base+foot+2*r,.02,'centralcity');
      K.detail({name:subject,floor:'지상',rect:[x-r,z-r,x+r,z+r],y0:base,y1:base+foot+2*r,
        visualOnly:true,silhouetteDistance:180,visibleFrom:(eyeX,y,eyeZ)=>y>-1 && y<12 && (eyeX-x)*AX+(eyeZ-z)*AZ<28},kit=>{
        const T=kit.THREE;
        if(!roundSurface){
          // Smooth normals keep the short-range lantern falloff continuous around the three rounded forms.
          // Match the original dome UVs and leave the native origin at the base of the sphere.
          roundSurface=new T.SphereGeometry(r,36,20).rotateY(PI).translate(0,r,0);
          const uv=roundSurface.attributes.uv;
          for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
        }
        const paint=new T.MeshLambertMaterial({map:kit.T.surface(mat).tex});
        paint.defines={BANPO_RIGID:1};
        const sculpture=new T.Mesh(roundSurface,paint);
        sculpture.name=subject;
        sculpture.position.set(x,base+foot+relief(x,z),z);sculpture.userData.terrainApplied=true;
        kit.addMesh(sculpture);
      });
    }
    // The roadview shows the black twin lantern on the curb side of the bronze sphere.
    // BEGIN CENTRAL LANTERN GLASS
    const plazaLenses=[[0.67,-0.0,4.225,4.265,0.145,0.166],[-0.67,-0.0,4.225,4.265,0.145,0.166]];
    // END CENTRAL LANTERN GLASS
    const lanternName='센트럴시티 조각 광장 · 두 갈래 보행등';
    const [lampX,lampZ]=P(-47.8,19),lampBase=.018;
    const footRing=Array.from({length:10},(_,i)=>[lampX+.19*Math.cos(i*PI/5),lampZ+.19*Math.sin(i*PI/5)]);
    K.phys.addPolyWalls(footRing,lampBase,lampBase+3.65,.012,'centralcity');
    // The two heads are 1.34m apart; one local entry leaves room for other street lights in the same tile.
    K.streetLight?.(lampX,lampBase+4.05,lampZ,.20);
    K.detail({name:lanternName,floor:'지상',rect:[lampX-1,lampZ-1,lampX+1,lampZ+1],
      y0:lampBase,y1:4.5,visualOnly:true,silhouetteDistance:120,
      visibleFrom:(x,y,z)=>y>-1 && y<9 && (x-lampX)*AX+(z-lampZ)*AZ<28},kit=>{
      const T=kit.THREE,ground=relief(lampX,lampZ);
      const cylinder=(top,bottom,height,x,y)=>new T.CylinderGeometry(top,bottom,height,8).translate(x,y,0);
      const simple=[cylinder(.072,.18,.19,0,.095),cylinder(.054,.082,3.55,0,1.965),
        new T.BoxGeometry(1.38,.075,.064).translate(0,3.675,0)];
      for(const [x] of plazaLenses){
        simple.push(cylinder(.108,.042,.28,x,3.78),cylinder(.038,.26,.18,x,4.36));
        for(const side of [-1,1]){
          const support=new T.CylinderGeometry(.015,.012,.38,4);
          support.rotateZ(-side*.29);support.translate(x+side*.16,4.09,0);simple.push(support);
        }
      }
      const rigid=mat=>{mat.defines={BANPO_RIGID:1};return mat;};
      const silhouette=mergeGeometries(simple);
      for(const part of simple)part.dispose();
      const at=[lampX,lampBase,lampZ];
      placeSingleDetail(kit,{name:lanternName,file:'../central-plaza-lantern/lantern.glb',at,angle:R,rigidGround:ground,
        fallback:silhouette,fallbackMaterial:rigid(new T.MeshLambertMaterial({color:0x303638})),
        material:rigid(new T.MeshLambertMaterial({vertexColors:true})),eyeHeight:2.3,range:27,exitRange:32,floorTolerance:8});
      // The cage is open. Its small downward-facing diffuser stays in place at both levels of detail.
      const panes=plazaLenses.map(([x,z,low,high,rb,rt])=>
        new T.CylinderGeometry(rt,rb,high-low,8).translate(x,(low+high)/2,z));
      const lens=rigid(new T.MeshLambertMaterial({color:0xa5aca6,emissive:0xffdfad,emissiveIntensity:0}));
      kit.onSolarAltitude?.(angle=>{lens.emissiveIntensity=1.05*(1-T.MathUtils.smoothstep(angle,-6,2));});
      const glass=new T.Mesh(mergeGeometries(panes),lens);
      for(const part of panes)part.dispose();
      glass.name='광장 보행등 · 처마 밑 확산판';
      glass.position.set(lampX,lampBase+ground,lampZ);glass.rotation.y=R;kit.addMesh(glass);
    });
    // Seoul Institute's 2020 plaza photograph and the 2022/2026 street views show
    // the open canopy off the gate approach, between the east bed and the three spheres.
    // BEGIN COURT CANOPY OUTLINE
    const courtCanopyOutline=[
      ["post",-2.3975,-1.1225,0.0906,-2.1625,-0.8775,2.37,"be814a"],
      ["post",-2.3975,0.8775,-0.1623,-2.1625,1.1225,2.37,"be814a"],
      ["post",2.1625,-1.1225,0.2735,2.3975,-0.8775,2.37,"be814a"],
      ["post",2.1625,0.8775,0.0354,2.3975,1.1225,2.37,"be814a"],
      ["roof",-2.5,-1.2,2.39,2.5,1.2,2.728,"ccc9b9"],
      ["louver",-1.325,-0.6,2.753,1.325,0.52,3.006,"ae6740"],
      ["bench",-0.78,-0.8275,0.5085,0.78,-0.3925,0.5955,"c8c8b9"],
      ["bench",-0.78,0.3925,0.3542,0.78,0.8275,0.4412,"c8c8b9"],
      ["panel",-0.305,-0.0975,0.004,0.305,0.0975,2.36,"a7aaa4"],
      ["shelf",-0.865,-0.235,0.82,0.605,0.235,0.88,"c8c8b9"],
    ];
    // END COURT CANOPY OUTLINE
    const canopyName='센트럴시티 조각 광장 · 열린 캐노피와 의자',canopyS=-32.2,canopyT=26.85;
    const [canopyX,canopyZ]=P(canopyS,canopyT);
    K.withTerrainAnchor(canopyX,canopyZ,()=>{
      for(const [role,x0,y0,z0,x1,y1,z1] of courtCanopyOutline){
        const poly=RECT(canopyS-y1,canopyT+x0,canopyS-y0,canopyT+x1);
        if(role==='roof')K.phys.addCeiling(poly,z0,{});
        if(role==='bench')K.phys.addSurface(poly,z1,{tag:'centralcity'});
        if(role==='post'||role==='panel'||role==='bench'||role==='shelf')
          K.phys.addPolyWalls(poly,role==='bench'?-0.4:z0-.08,z1,.012,'centralcity');
      }
    });
    K.detail({name:canopyName,floor:'지상',poly:RECT(canopyS-1.23,canopyT-2.52,canopyS+1.23,canopyT+2.52),
      y0:0,y1:3.25,visualOnly:true,silhouetteDistance:140,
      visibleFrom:(x,y,z)=>y>-1 && y<10 && (x-canopyX)*AX+(z-canopyZ)*AZ<8.8},kit=>{
      const T=kit.THREE,parts=[];
      for(const [,x0,y0,z0,x1,y1,z1,tone] of courtCanopyOutline){
        const surface=new T.BoxGeometry(x1-x0,z1-z0,y1-y0).translate((x0+x1)/2,(z0+z1)/2,-(y0+y1)/2);
        const colors=[],color=new T.Color('#'+tone);
        for(let i=0;i<surface.attributes.position.count;i++)colors.push(color.r,color.g,color.b);
        surface.setAttribute('color',new T.Float32BufferAttribute(colors,3));parts.push(surface);
      }
      const silhouette=mergeGeometries(parts);for(const part of parts)part.dispose();
      const paint=new T.MeshLambertMaterial({vertexColors:true});paint.defines={BANPO_RIGID:1};
      placeSingleDetail(kit,{name:canopyName,file:'../central-plaza-canopy/canopy.glb',at:[canopyX,0,canopyZ],
        angle:R,rigidGround:relief(canopyX,canopyZ),fallback:silhouette,fallbackMaterial:paint,
        material:paint,eyeHeight:1.55,range:30,exitRange:36,floorTolerance:7});
    });
    const benchAt=(u,y)=>{const q=P(-31,5+u);return[q[0],y,q[1]];};
    const benchCurve=[[-3,.55],[-1.2,.55],[-.7,.75],[-.25,1.15],[.2,1.22],[.65,.85],[1.1,.55],[3,.55]];
    for(let i=0;i<benchCurve.length-1;i++)entryTubeWorld(benchAt(...benchCurve[i]),benchAt(...benchCurve[i+1]),.24,0xb62436);
    for(const u of [-2.2,2.2])entryTubeWorld(benchAt(u,0),benchAt(u,.55),.16,0xb62436);

    // cc_01: black tubular street railing, with crossing and west entrance gaps.
    const plazaRail=(s0,t0,s1,t1)=>{
      const L=Math.hypot(s1-s0,t1-t0),n=Math.ceil(L/2);
      for(let i=0;i<=n;i++){
        const s=s0+(s1-s0)*i/n,t=t0+(t1-t0)*i/n;
        lcyl(s,t,.018,.035,1,0x25282a,{seg:8});
      }
      for(const y of [.52,1.018])entryTube([s0,t0,y],[s1,t1,y],.055,0x25282a);
      const a=P(s0,t0),b=P(s1,t1);K.phys.addWall(...a,...b,.018,1.018,.06,'centralcity');
    };
    plazaRail(-49.3,0,-49.3,14.5);plazaRail(-49.3,24,-49.3,38.5);
    plazaRail(-49.3,0,-41,0);plazaRail(-33,0,-28.7,0);
    // Inverted-U stands by the western end, clear of the east-facing stair mouth.
    for(const t of [2.5,4,5.5]){
      entryTube([-46.8,t,.05],[-46.8,t,.7],.055,0x454c49);
      entryTube([-45.6,t,.05],[-45.6,t,.7],.055,0x454c49);
      for(let k=0;k<8;k++){
        const a=PI*k/8,b=PI*(k+1)/8;
        entryTube([-46.2+.6*Math.cos(a),t,.7+.25*Math.sin(a)],[-46.2+.6*Math.cos(b),t,.7+.25*Math.sin(b)],.055,0x454c49);
      }
    }
    lcyl(-49.3,15.1,.018,.09,.95,0xe5e4df,{seg:12});
    for(const y of [.2,.58])lcyl(-49.3,15.1,y,.095,.18,0xb82736,{seg:12,solid:false});
    for(const t of [1.5,2.5])entryTube([-29.1,t,0],[-29.1,t,2.2],.065,0x474e4c);
    lbox(-29.1,2,.12,1.2,.4,1.8,0x1e3545,{solid:false});
    // Directory content stays simple: reference confirms board, not a legible map.
    lsign(['센트럴시티','안내'], -29.18,2,1.88,1,.42,'N',{bg:null,fg:'#e6e9e7'});

    // cc_01 right edge + cc_02 + aerial: one separate barrel-vaulted stair head.
    // gotomall.js has no exit at this footprint; do not duplicate the photo03 pavilion.
    const head={s0:-40.56,s1:-33.06,t0:-29.3,t1:-11.3},sc=(head.s0+head.s1)/2;
    K.material('ccStairGlass',new K.THREE.MeshLambertMaterial({color:0x9fbfb4,transparent:true,opacity:.68,side:K.THREE.DoubleSide,depthWrite:false}));
    const headGlass=(s0,t0,s1,t1,y0,y1,normal)=>{
      const a=P(s0,t0),b=P(s1,t1);
      K.quad('ccStairGlass',[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],normal);
      K.phys.addWall(...a,...b,y0,y1,.035,'centralcity');
    };
    for(const ss of [head.s0,head.s1]){
      lwall(ss,head.t0,ss,head.t1,0,1.6,{mat:0x8d9294,thick:.12});
      headGlass(ss,head.t0,ss,head.t1,1.6,3.4,ss===head.s0?[-AX,0,-AZ]:[AX,0,AZ]);
      for(let t=head.t0;t<=head.t1+.01;t+=1.2){
        entryTube([ss,t,0],[ss,t,1.6],.025,0x686f70);
        entryTube([ss,t,1.6],[ss,t,3.5],.055,0x596563);
      }
      for(const y of [1.6,3.4])entryTube([ss,head.t0,y],[ss,head.t1,y],.075,0x687472);
    }
    for(const t of [head.t0,head.t1]){
      const ops=t===head.t1?[{at:3.75,w:3.2,y0:0,y1:2.8}]:[];
      lwall(head.s0,t,head.s1,t,0,1.6,{mat:0x8d9294,thick:.12,openings:ops});
      if(t===head.t0)headGlass(head.s0,t,head.s1,t,1.6,3.5,[-EX,0,-EZ]);
      else{
        headGlass(head.s0,t,sc-1.6,t,1.6,3.5,[EX,0,EZ]);
        headGlass(sc+1.6,t,head.s1,t,1.6,3.5,[EX,0,EZ]);
        headGlass(sc-1.6,t,sc+1.6,t,2.8,3.5,[EX,0,EZ]);
      }
      for(let ss=head.s0;ss<=head.s1+.01;ss+=1.2){
        if(t===head.t1&&Math.abs(ss-sc)<1.6)continue;
        entryTube([ss,t,0],[ss,t,1.6],.025,0x686f70);
        entryTube([ss,t,1.6],[ss,t,3.5],.055,0x596563);
      }
    }
    for(const ss of [sc-1.6,sc+1.6])entryTube([ss,head.t1,0],[ss,head.t1,2.8],.09,0x64716e);
    entryTube([sc-1.6,head.t1,2.8],[sc+1.6,head.t1,2.8],.09,0x64716e);
    const half=4.05,barrelR=(half*half+1)/2;
    const headRoofY=ss=>3.5+Math.sqrt(barrelR*barrelR-(ss-sc)*(ss-sc))-(barrelR-1);
    const headRoofAt=(ss,t)=>{const q=P(ss,t);return[q[0],headRoofY(ss),q[1]];};
    for(let k=0;k<18;k++){
      const sa=sc-half+k*half/9,sb=sc-half+(k+1)*half/9;
      const poly=[headRoofAt(sa,head.t0-.3),headRoofAt(sb,head.t0-.3),headRoofAt(sb,head.t1+.3),headRoofAt(sa,head.t1+.3)];
      const ds=(sa+sb)/2-sc,n=[AX*ds/barrelR,Math.sqrt(barrelR*barrelR-ds*ds)/barrelR,AZ*ds/barrelR];
      K.quad(0xd9dcda,poly,n);K.quad(0xc4ccca,poly,n.map(v=>-v));
    }
    // Glazed gables close the curved ends; the entrance remains open below y2.8.
    for(const t of [head.t0,head.t1]){
      const normal=t===head.t0?[-EX,0,-EZ]:[EX,0,EZ];
      for(let k=0;k<16;k++){
        const sa=head.s0+(head.s1-head.s0)*k/16,sb=head.s0+(head.s1-head.s0)*(k+1)/16;
        const a=P(sa,t),b=P(sb,t);
        K.quad('ccStairGlass',[[a[0],3.5,a[1]],[b[0],3.5,b[1]],headRoofAt(sb,t),headRoofAt(sa,t)],normal);
      }
      for(let ss=head.s0;ss<=head.s1+.01;ss+=1.2)entryTube([ss,t,3.5],[ss,t,headRoofY(ss)],.055,0x596563);
    }
    for(const ss of [head.s0,head.s1])lbox(ss,(head.t0+head.t1)/2,.13,18,3.4,headRoofY(ss)-3.4,0x8d9294,{solid:false});
    for(let t=head.t0;t<=head.t1+.01;t+=1.2)for(let k=0;k<18;k++){
      const sa=sc-half+k*half/9,sb=sc-half+(k+1)*half/9;
      entryTube([sa,t,headRoofY(sa)+.035],[sb,t,headRoofY(sb)+.035],.055,0xe2e5e1);
    }
    for(const ss of [sc-half,sc,sc+half])entryTube([ss,head.t0-.3,headRoofY(ss)],[ss,head.t1+.3,headRoofY(ss)],.10,0xaeb9b5);
    // Round11: no plan-backed down-stair at this pavilion. Flush paving closes the old 1.4m pit.
    K.slab(RECT(head.s0,head.t0,head.s1,head.t1),0,{mat:0x9b9d97,thick:.12,under:0x7d8581});

    // cc_02 / photo09: long translucent kerb cover, clear of OSM service drives.
    canopy(-47,-43,-45,-5,3.5);
    // Leafy 8–10 m trees behind the stair head screen the roof-access bridge.
    lbox(-30,-17,1.6,31,0,.35,gateStone);
    lbox(-30,-17,1.25,30.6,.35,.2,0x40533b,{solid:false});
    for(const [i,t] of [-31,-24,-17,-10,-3].entries())K.tree(...P(-30,t),{y:.4,h:[8.5,9,10,9.4,8.8][i],kind:'zelkova'});

    // Photo 03 street escalator pavilion. Position is a documented approximation near (-140,-5).
    // The OSM footprint stays authoritative; openings are cut in existing slabs, not stacked over them.
    const pavilionHole=RECT(-20,2.55,-8.9,5.55);
    hole(['f1'],pavilionHole);K.groundHole(pavilionHole);
    hole(['f2','rf'],RECT(-21,.2,-9,7));
    for(const [t,dir] of [[3.3,'down'],[4.8,'up']]){
      const aa=P(-9.5,t),bb=P(-20,t);
      K.escalator(aa[0],aa[1],bb[0],bb[1],{ya:YB1,yb:Y1,w:1.1,dir,sideMat:{tex:'marble',color:0xe9ebe6}});
    }
    for(const t of [2.55,5.55])rail(-20,t,-8.9,t,0);
    rail(-8.9,2.55,-8.9,5.55,0);
    lwall(-20.5,6.5,-9.5,6.5,0,1,{mat:0xb48f88,thick:.3});
    lwall(-20.5,6.5,-9.5,6.5,1,4.2,{mat:{tex:'glass',color:0x5f9c9a},thick:.04});
    for(let yy=1.15;yy<4.2;yy+=.18)lbox(-15,6.5,11,.12,yy,.055,0x5f9c9a,{solid:false});
    // Pink plinth along the street-facing side leaves a 2.6 m opening onto the top landing.
    lwall(-16.6,.5,-9.5,.5,0,1,{mat:0xb48f88,thick:.3});
    lbox(-10.7,1.1,3,1.2,0,6,0xe8e9e3);
    for(let yy=.2;yy<5.9;yy+=.22)lbox(-10.7,.46,2.85,.12,yy,.10,0xffffff,{solid:false});
    const pavilionRoofY=t=>4.5+.7*Math.sin((t-.5)/6*PI);
    for(let k=0;k<12;k++){
      const t0=.5+k*.5,t1=t0+.5,at=(ss,t)=>{const[x,z]=P(ss,t);return[x,pavilionRoofY(t),z];};
      K.quad(0xd5d8da,[at(-20.5,t0),at(-20.5,t1),at(-9.5,t1),at(-9.5,t0)],[0,1,0]);
      K.quad(0xc5cbcc,[at(-20.5,t0),at(-20.5,t1),at(-9.5,t1),at(-9.5,t0)],[0,-1,0]);
    }
    for(const ss of [-19.8,-10.2])for(const tt of [.7,6.3]){
      const inward=tt<3?1:-1,pts=Array.from({length:7},(_,k)=>[ss,tt+inward*.65*Math.sin(k/6*PI/2),1+k/6*3.6]);
      for(let k=0;k<6;k++)entryTube(pts[k],pts[k+1],.15,0xc9ccce);
    }
    lsign('센트럴',-15,.28,3.3,5,1,'W',{bg:'#171c1e',fg:'#ffffff'});

    lsign('센트럴시티터미널',70,-0.2,7.8,20,1.4,'W',{bg:null,fg:'#ffffff'});
    const sf=Math.atan2(ns[9][0],ns[9][1]);
    const sAt=t=>P1(sE9(t)+.25,t);
    let p=sAt(-55); sign('CENTRAL CITY',{x:p[0],z:p[1],y:8.15,w:17,h:1.15,rotY:sf,bg:null,fg:'#ffffff'});
    p=sAt(2);sign('파미에스테이션',{x:p[0],z:p[1],y:3.6,w:7,h:0.65,rotY:sf,bg:'#27423b',fg:'#ffffff'});
    // Photo 09: translucent barrel shelter, inclined round struts, curb rails and double-globe lamps.
    const hf = Math.atan2(ns[7][0], ns[7][1]);
    p=P1(167.6,-60);sign('하차장',{x:p[0],z:p[1],y:3.05,w:5,h:.65,rotY:hf,bg:'#314a43',fg:'#ffffff'});
    canopy(162.9,166.9,-94,-26,3.55);
    // Rail openings align with boarding points; no continuous barrier across the passenger route.
    for(const [t0,t1] of [[-94,-66],[-62,-50],[-46,-34],[-30,-26]]){
      for(let t=t0;t<=t1+.01;t+=2)entryTube([162.9,t,.15],[162.9,t,1.15],.05,0xc9ccce);
      for(const yy of [.65,1.15])entryTube([162.9,t0,yy],[162.9,t1,yy],.055,0xc9ccce);
    }
    for(const t of [-92,-72,-52,-32])entryDoubleLamp(...P(167.5,t),.15);
    lbox(165.4,-60,4.8,74,0,.15,M.platform);
    // On a street page the coaches wait 2.3 m out from the kerb, clear of the surveyed bank, so they stand level.
    const coachS=relief(...P(158.6,-80))?156.5:158.8;
    for(const [i,t] of [-64,-48,-32].entries())coach(coachS,t,F.E,i,'서울 센트럴시티');
    K.crowd(RECT(163.5,-92,167.4,-28),.15,14,{seed:91});
    // On a street page the rank stands 1.1 m clear of the surveyed bank down to the drop-off, so the taxis sit level.
    const rankS=relief(...P(158.6,-80))?157.5:158.6;
    for(let k=0;k<5;k++){const[x,z]=P(rankS,-96+k*5.4);K.vehicle({x,z,rotY:F.E,kind:'taxi'});}
    lsign(['택시 승강장','하차장 서측'],163.4,-97,2.4,2.4,.8,'N',{bg:'#f2a33a',fg:'#1b1b1b',twoSided:true});
    lcyl(163.4,-97,0,.07,2,0x555b62);
    // The rotunda clerestory and the rear vault cover the two entrances.
    // No horizontal glass panel crosses the indoor approach at t=2.
  }
  // ================================================================= Round 10 official ground-floor plans
  // The official guides are schematic and their affine fit crosses the JW footprint.
  // Use explicitly recorded regional transforms; page relations are retained, distances are not surveyed.
  const YM=3.6;
  const planGate=(label,s,t,face='S',w=5,y=0)=>{
    const axis=face==='S'||face==='N';
    for(const d of [-w/2,w/2])lbox(s+(axis?0:d),t+(axis?d:0),.16,.16,y,3.2,0xa7a39a);
    lbox(s,t,axis?.18:w,axis?w:.18,y+2.95,.25,0x39342d,{solid:false});
    lsign(label,s+(face==='S'?.12:face==='N'?-.12:0),t+(face==='E'?.12:face==='W'?-.12:0),y+3.35,w,.5,face,{bg:'#40392e',fg:'#f6eedb',twoSided:true});
    // Door leaves are held open parallel to the jambs, never a glass collider across the passage.
    for(const d of [-w/2+.1,w/2-.1])lbox(s+(axis?.55:d),t+(axis?d:.55),axis?1.1:.035,axis?.035:1.1,y,2.8,'glass',{solid:false});
  };
  function gateDessertShop(name,s0,t0,s1,t1) {
    const cream=name==='크림라벨', width=t1-t0, mid=(t0+t1)/2;
    const fascia=cream?0x302620:0x19191a, frame=cream?0xc6ac8e:0x252323;
    const box=(s,t,ds,dt,y,h,mat)=>lbox(s,t,ds,dt,y,h,mat,{solid:false});
    for(const t of [t0+.07,t1-.07])lwall(s0,t,s1,t,0,3.9,{thick:.13,mat:0xece5d9});
    lwall(s1-.08,t0,s1-.08,t1,0,3.9,{thick:.13,mat:0xf0eade});
    for(const t of [t0+.13,t1-.13])lbox(s0+.08,t,.32,.26,0,3.9,0xe0d2ba);
    box(s0+.057,mid,.30,width-.27,3.04,.59,fascia);
    box(s0+.07,mid,.29,width-.27,3.63,.27,cream?0xb9a485:0x363433);
    lsign(cream?'CREAMLABEL':'Café Double Happiness',s0-.118,mid,3.34,
      width*(cream?.62:.8),.48,'N',{bg:null,fg:'#fffcf5',font:cream?'Georgia,serif':'Arial,sans-serif',bold:cream,italic:cream,pxPerM:140});

    // Creamlabel opens directly to the mall. Its lit cake case is on the customer's right.
    // The adjoining cafe has a dark glazed frontage and a recessed entrance.
    if(!cream){
      const doorWidth=1.8, front=s0+.17;
      lwall(front,t0+.2,front,t1-.2,0,3.04,{mat:'glass',thick:.035,
        openings:[{at:mid-t0-.2,w:doorWidth,y0:0,y1:2.85}]});
      for(const t of [t0+.23,mid-doorWidth/2,mid+doorWidth/2,t1-.23])box(front,t,.11,.065,0,3.04,frame);
      for(const t of [(t0+.23+mid-doorWidth/2)/2,(t1-.23+mid+doorWidth/2)/2]){
        box(front,t,.12,(width-doorWidth)/2-.23,0,.09,frame);
      }
    }
    const counterT=cream?t0+1.13:mid, counterS=cream?s0+.96:s1-.96;
    const counterWidth=cream?1.76:width-1.6;
    const samples=cream ? [
      ['딸기 생크림 케이크','cake',[-.64,0,.64]],
      ['무화과 생크림 케이크','figcake',[-.32,.32]],
    ] : [
      ['녹차빙수','matchabingsu',[.20,.67]],
      ['아이스크림 와플','waffle',[-.44]],
    ];
    const [cx,cz]=P(counterS,counterT);
    for(const [label,shape,offsets] of samples){
      displayGoods(retail,{name:name+' · '+label,shape,angle:F.N,ground:facadeGround(cx,cz),
        positions:offsets.map(offset=>{
          const [x,z]=P(counterS,counterT+offset);
          return [x,cream?1.205:.895,z];
        })});
    }
    shopFurnish(0,RECT(s0,t0,s1,t1),name,()=>{
      // The ceiling returns to the back wall instead of exposing the void
      // above the 3.9 m shop partitions. Pendant drops stop over the counter.
      box((s0+s1)/2,mid,s1-s0-.04,width-.19,3.78,.12,cream?0xe8d9c3:0x514639);
      for(const t of [t0+.27,t1-.27]){
        box((s0+s1)/2,t,s1-s0-.29,.2,3.69,.1,frame);
        box((s0+s1)/2,t,s1-s0-.42,.075,3.678,.016,{tex:'emit',color:0xffe5b6});
      }
      const lights=cream?2:5;
      for(let j=0;j<lights;j++){
        const t=counterT+counterWidth*((j+.5)/lights-.5);
        lcyl(counterS,t,2.55,.016,1.24,frame,{solid:false,seg:6});
        lcyl(counterS,t,2.49,.13,.13,cream?0xa57c48:0x252524,{solid:false});
        lcyl(counterS,t,2.415,.117,.08,{tex:'emit',color:0xffe7ba},{solid:false});
      }
      lbox(counterS,counterT,.82,counterWidth,0,.84,cream?0xeee2c7:'ccLinkMarble');
      box(counterS,counterT,.89,counterWidth+.05,.84,.055,0xf8f1df);
      if(cream){
        const caseFace=counterS-.36;
        box(caseFace,counterT,.035,counterWidth,.90,.67,'glass');
        for(const t of [counterT-counterWidth/2,counterT+counterWidth/2]){
          box(counterS,t,.77,.03,.90,.67,'glass');
          box(caseFace,t,.035,.035,.90,.67,frame);
        }
        for(const yy of [.92,1.18,1.46]){
          box(counterS,counterT,.73,counterWidth,yy,.025,0xf7f1de);
          if(yy===1.18)continue; // The middle shelf holds the native strawberry and fig slices.
          for(let i=0;i<5;i++){
            const t=counterT+(i-2)*.32;
            lcyl(counterS,t,yy+.03,.112,.105,[0xdfc8a7,0x76523b,0xe9d9b2][i%3],{solid:false});
            lcyl(counterS,t,yy+.135,.107,.028,0xffefdb,{solid:false});
            lcyl(counterS,t+.03,yy+.163,.032,.038,0xbb4e4d,{solid:false});
          }
        }
        const tablesT=t1-.83;
        for(const s of [s0+1.15,s1-1.02]){
          lcyl(s,tablesT,0,.095,.72,0x383531,{solid:false});
          lcyl(s,tablesT,.72,.39,.045,0xe7d6b7,{solid:false,seg:16});
          for(const t of [tablesT-.47,tablesT+.42])box(s,t,.32,.32,.05,.43,0x967250);
        }
        const prep=s1-.40;
        box(prep,mid,.47,width-1.25,.06,.83,0xd5cfc2);
        box(prep,mid,.51,width-1.16,.89,.05,0xf7f2e6);
        box(prep+.11,mid,.27,width-1.08,1.86,.04,0xc5c3bb);
        box(prep-.025,mid,.04,width-1.12,1.84,.022,'emit');
        for(let i=0;i<3;i++)box(prep,mid-.70-i*.24,.22,.22,1.90,.18,0xa2443d);
        box(prep,mid+.55,.37,.61,.95,.34,0x909395);
        lperson(s1-1.15,mid-.43,0,{rotY:F.N,shirt:0x302d29,pants:0x342e2b});
      }else{
        for(let i=0;i<4;i++){
          const t=t0+1.30+i*.47;
          box(counterS,t,.43,.34,.90,.035,0xf8eee0);
          for(let j=0;j<3;j++)box(counterS+(j-1)*.105,t,.085,.22,.94,.085,0xc98b4c);
        }
        box(counterS,t1-1.8,.35,.59,.90,.37,0x343335);
        box(s1-.48,mid,.08,width*.62,2.2,.47,0xfff3dd);
      }
    });
  }
  const officialShop=(name,s0,t0,s1,t1,face='W',kind='food',y=0,fit={})=>{
    KNOWN.add(name);
    const axis=face==='W'||face==='E'?'s':'t';
    shop({axis,u0:axis==='s'?s0:t0,u1:axis==='s'?s1:t1,
      f:face==='W'?t0:face==='E'?t1:face==='N'?s0:s1,
      b:face==='W'?t1:face==='E'?t0:face==='N'?s1:s0,
      y,h:y===YM?3.5:(y===0&&s1>61.5&&s0<138?3.3:3.9),name,kind,noBoard:true,famille:s0>=168.3&&y<=Y2,seed:Math.abs(Math.round(s0*31+t0)),...fit});
  };
  // Shared department-store openings: both jambs, thresholds and the full 8m passage stay clear.
  for(const [ss,label] of [[21,'신세계백화점 연결'],[46.2,'신세계백화점 연결']]){
    planGate(label,ss,38.1,'E',8);
    if(ss!==46.2)planGate(label,ss,23.1,'W',8);
    else{
      // CC-D2 / FeFx_233: this is a white open arcade, not a dark fascia
      // across a glass room. Retain the full eight-metre route to 신세계.
      for(const d of[-4.2,4.2]){
        lbox(ss+d,23.1,.36,.42,0,4.55,0xf4efe3,{solid:false});
        lbox(ss+d,23.1,.56,.62,3.18,.19,0xe6dcc8,{solid:false});
      }
      for(let k=0;k<24;k++){
        const a=PI*k/24,b=PI*(k+1)/24;
        entryTube([ss+4.2*Math.cos(a),23.1,3.35+1.45*Math.sin(a)],[ss+4.2*Math.cos(b),23.1,3.35+1.45*Math.sin(b)],.24,0xf1eadc);
      }
      lsign('신세계백화점',ss-3.85,23.03,2.65,.62,.26,'W',{bg:null,fg:'#534c40',pxPerM:130});
    }
    lbox(ss,30.6,.28,14.9,.032,.008,0xb89b64,{solid:false});
    for(const edge of ss===46.2?[]:[-4.25,4.25]){
      lwall(ss+edge,28,ss+edge,37.8,0,2.95,{mat:'glass',thick:.035,solid:false});
      lbox(ss+edge,32.9,.07,9.8,2.95,.08,0x87735b,{solid:false});
    }
    lzone(ss-4.1,22.8,ss+4.1,39.4,{name:'신세계백화점 연결통로',floor:'1F',sub:label,y0:0,y1:4.5,priority:7});
    K.hpoly({tex:'marble',color:0xf2ebe0,gloss:.7},RECT(ss-4,23,ss+4,38.5),.026,true);
  }
  // The west shop row stops at unit 10. Keep the adjoining concourse clear.
  const terminalUnits=[
    [3,'파리바게트',26,31,'cafe'],[4,'이도곰탕',31,36,'food'],[6,'삼백집',36,41,'food'],
    [7,'북촌손만두',50.5,56,'food'],[9,'플리퍼스',56,62,'cafe'],[10,'비파티세리',62,69,'cafe']
  ];
  for(const [,name,a,b,kind] of terminalUnits)
    officialShop(name,a,a>=50.5?30.5:28,b,38,'W',kind);
  // FeFx_233's left-hand shop row has cream arches. Keep both original
  // occupied cells and their fittings behind the moulded openings.
  shopFurnish(0,RECT(50,30,63,31),'매장 입구 아치',()=>{
    for(const [a,b]of[[50.5,56],[56,62]]){
      const mid=(a+b)/2,r=(b-a)/2-.25;
      for(const ss of[a+.12,b-.12]){
        lbox(ss,30.32,.28,.30,0,3.30,0xf2ebdc,{solid:false});
        lbox(ss,30.32,.43,.43,3.08,.20,0xe5dac5,{solid:false});
      }
      for(let k=0;k<18;k++){
        const u=PI*k/18,v=PI*(k+1)/18;
        entryTube([mid+r*Math.cos(u),30.30,3.22+1.18*Math.sin(u)],[mid+r*Math.cos(v),30.30,3.22+1.18*Math.sin(v)],.20,0xf2ebdc);
      }
    }
  });
  officialShop('굿모닝약국',-18,9,-13,12.5,'E','store');
  officialShop('이마트24 센트럴1호점',-18,22,-13,27,'E','store');
  // Round20: units 14/15/20/21 move to the JW hall/east passage.
  officialShop('오픈스테이지 스토어',-22,8,-18.5,13,'S','store');
  // The outer stone wall follows the angled footprint at s=-21.63..-21.47 here.
  // Keep the shop's rear partition and stock against its interior face.
  officialShop('디자인스킨',-21,28,-18.5,37.8,'S','store');
  // The numbered plan's six hexagonal islands are kept separate from the perimeter stores.
  const hexUnits=[[5,'모스버거',-2],[8,'리김밥',25],[12,'스타벅스센트럴F1',47.5],[13,'델리에또',82],[26,'공탕',100],[29,"DUNKIN'",78.154]];
  K.detail({name:'공식 1층 육각 매장',floor:'1F',y0:0,y1:4,poly:RECT(-8,12,131,26)},()=>{
    for(const [id,name,ss]of hexUnits){
      const tt=id===29?23.9:14.3,poly=id===29?RECT(ss-2.6,tt-1.6,ss+2.6,tt+1.6):Array.from({length:6},(_,i)=>P(ss+1.9*Math.cos(i*PI/3),tt+1.9*Math.sin(i*PI/3)));
      K.prism(poly,0,.94,{mat:{tex:'wood',color:id===12?0x516c54:0xb78b54},top:0xe9e0d0});
      for(let n=0;n<4;n++){lbox(ss-1.05+n*.65,tt+.35,.36,.45,.96,.12,[0xb87b3e,0xe8d6b3,0x906740][n%3],{solid:false});}
      lbox(ss,tt-1.4,2.6,.35,1.0,1.7,0x534431,{solid:false});
      lbox(ss-.8,tt+.9,.37,.3,.94,.35,0x2c3030,{solid:false});
      lsign(name,ss,tt+1.92,2.5,3.8,.53,'E',{bg:'#312f2b',fg:'#ffffff'});
      lwall(ss-1.25,tt+1,ss+1.25,tt+1,1.0,1.45,{mat:'glass',thick:.02,solid:false});
      lperson(ss,tt-.7,0,{shirt:0x364d3f});
      if(id===29){
        // #519: the retained products/register now sit in the rectangular burgundy booth.
        lbox(ss,tt,5.4,3.35,2.80,.42,0x782c3e,{solid:false});
        for(const ds of[-2.5,2.5])lbox(ss+ds,tt+1.55,.12,.12,.94,1.87,0x782c3e,{solid:false});
        lbox(ss,tt-1.55,5.1,.13,.94,1.86,0x782c3e,{solid:false});
        lwall(ss-2.1,tt+1.62,ss+.5,tt+1.62,1.0,1.66,{mat:'glass',thick:.025,solid:false});
        for(const y of[1.05,1.36]){
          lbox(ss-.8,tt+.9,2.5,.9,y,.035,0xc4c5bc,{solid:false});
          for(let n=0;n<8;n++)lcyl(ss-1.85+n*.3,tt+1.1,y+.035,.10,.055,n%2?0xca9b61:0x805240,{solid:false,seg:10});
        }
        lbox(ss,tt+.7,4.6,.8,2.74,.04,{tex:'emit',color:0xffefcf},{solid:false});
      }
    }
  });
  officialShop('디지털기프트샵',104,8.7,109,11.7,'E','store');
  // Unit28 retains the detailed photographed 팥붕슈붕 kiosk, repositioned above to s113,t16.
  planGate('센트럴시티 출입구',-18.2,19.5,'N',4);
  //3/4arewayfindingpassagesbracketingofficial20/21; externaldoorworldpositionsremainunverified.
  planGate('센트럴시티 3게이트 방면',-17.8,25,'N',3);
  planGate('센트럴시티 4게이트 방면',.5,25,'S',3);
  planGate('센트럴시티 1게이트',-12,10.4,'W',4);
  planGate('센트럴시티 2게이트',-12,24,'W',4);
  // Round20: hall, escalators and black HOS entry are built under JW below.
  // Same court and opening as the photographed 1F / 1M stack below JW.
  const courtRect=(a,b,c,d)=>[courtP(a,b),courtP(c,b),courtP(c,d),courtP(a,d)];
  const courtBox=(s,t,ds,dt,y,h,mat,o={})=>{const[x,z]=courtP(s,t);return K.box({x,z,w:dt,d:ds,y,h,rotY:courtR,mat,...o});};
  const hosRoofHole=courtRect(-8,-6,5.4,6),hosEntryWell=courtRect(2.6,12.9,13.44,16.8);
  K.zone({name:'하우스 오브 신세계',sub:'푸드홀 라운지',floor:'B1',poly:hosRoofHole,
    y0:foodLevel,y1:0,priority:11,streetAccess:false,shop:false});
  K.detail({name:'하우스 보이드 · 허니 우드와 앰버 업라이트',floor:'B1',y0:foodLevel,y1:0,poly:hosRoofHole},()=>{
    for(const t of [-6,6]){
      // Stop at the underside of the gallery (the House 1F slab, HOS_Y1-.23). The B1 aisle is
      // open along both edges, including the two boarding areas.
      const inner=t-Math.sign(t)*.11;
      courtBox(-1.3,t,13.4,.18,-.48,HOS_Y1+.25,'ccHosHoney',{solid:false});
      courtBox(-1.3,inner,13.4,.035,-.45,.045,{tex:'emit',color:0xffce8d},{solid:false});
      for(let ss=-7.5;ss<5.4;ss+=1.25){
        courtBox(ss,inner,.038,.035,-.4,HOS_Y1+.15,0x6f442c,{solid:false});
        const u=inner-Math.sign(t)*.04;
        // The upper pair straddles the 1M slab edge (underside HOS_YM-.23).
        for(const [base,h] of [[-.38,HOS_Y1-.5],[HOS_YM-.53,.4]]){
          const a=courtP(ss+.18,u),b=courtP(ss+.84,u);
          K.quad('ccHosUplight',[[a[0],base,a[1]],[b[0],base,b[1]],[b[0],base+h,b[1]],[a[0],base+h,a[1]]],
            [-Math.sign(t)*courtB,0,Math.sign(t)*courtA]);
        }
      }
    }
  });
  // Operator's B1 lounge photo: grey herringbone field with pale timber
  // dividing strips. Draw an original seamless 8-cell parquet pattern.
  K.texture('ccHosLoungeHerringbone',256,256,(g,w,h)=>{
    const cell=w/8,wrap=n=>(n%8+8)%8;
    const tones=['#877e72','#91897e','#807970','#9d9488','#8f8579','#a39a8c'];
    g.fillStyle='#756d62';g.fillRect(0,0,w,h);
    for(let row=-3;row<8;row++)for(let col=-3;col<8;col++){
      const phase=wrap(col+row);
      if(phase!==0&&phase!==4)continue;
      const x=col*cell,z=row*cell,horizontal=phase===0;
      const planks=horizontal?[4*cell,cell]:[cell,4*cell];
      g.fillStyle=tones[(wrap(col)*11+wrap(row)*17+phase)%tones.length];
      g.fillRect(x+1,z+1,planks[0]-2,planks[1]-2);
      for(let j=0;j<18;j++){
        const across=2+(j*13)%Math.floor(cell-4),along=3+(j*19)%Math.floor(4*cell-7);
        const length=3+(j*7)%Math.max(3,Math.min(19,Math.floor(4*cell-along-3)));
        g.fillStyle=j%3===0?'rgba(222,211,193,.19)':'rgba(69,60,50,.13)';
        g.fillRect(x+(horizontal?along:across),z+(horizontal?across:along),horizontal?length:1,horizontal?1:length);
      }
    }
  },[.94,.94]);
  // The operator's overhead image shows pale woven squares and a fine cream grid.
  K.texture('ccHosLoungeRug',384,384,(g,w,h)=>{
    g.fillStyle='#bb9e77';g.fillRect(0,0,w,h);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const n=(i*31+j*19)%7;
      g.fillStyle=['#c4a984','#bda17b','#c7ac88','#c1a580','#bda37d','#c4aa84','#c0a47e'][n];
      g.fillRect(i*96+2,j*96+2,92,92);
      g.strokeStyle='#ddc9a5';g.lineWidth=2;g.strokeRect(i*96+3,j*96+3,90,90);
    }
    for(let i=0;i<384;i+=3){
      g.fillStyle=i%2?'rgba(255,247,220,.07)':'rgba(102,79,50,.07)';
      g.fillRect(i,0,1,h);g.fillRect(0,i,w,1);
    }
  },[1.74,1.74]);
  // Restore the already reviewed sofa/tub-chair islands, now on the correct B1
  // floor beneath the interior court. No terminal furniture is placed outdoors.
  const hosLoungeKit=K;
  K.detail({name:'하우스 라운지 · 헤링본과 여섯 좌석군 · 28명',floor:'B1',y0:foodLevel,y1:0,poly:hosRoofHole},()=>{
    const K={...hosLoungeKit,
      box:o=>hosLoungeKit.box({...o,y:(o.y??0)+foodLevel}),
      cyl:o=>hosLoungeKit.cyl({...o,y:(o.y??0)+foodLevel}),
      hpoly:(mat,poly,y,...args)=>hosLoungeKit.hpoly(mat,poly,y+foodLevel,...args)};
    const R=courtR,P=(s,t)=>courtP((s-107)*.82-1.3,t-27.5);
    const RECT=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
    const lbox=(s,t,ds,dt,y,...args)=>courtBox((s-107)*.82-1.3,t-27.5,ds*.82,dt,y+foodLevel,...args);
    const lcyl=(s,t,y,r,h,mat,o={})=>{const[x,z]=P(s,t);return K.cyl({x,z,y,r,h,mat,seg:12,...o});};
    const lperson=(s,t,y,o)=>{const[x,z]=P(s,t);return K.person(x,y+foodLevel,z,o);};

    // 8xxIIvP9uAY_10: six separate islands; keep the two belts clear of seats.
    // Rugs/furniture fill the court, with stone cross aisles and a central walnut bar.
    const table=(ss,tt,r=.43)=>{
      lcyl(ss,tt,.69,r,.07,{tex:'marble',color:0xf0e9de,gloss:.7},{seg:20});
      lcyl(ss,tt,.662,r-.012,.028,0xac8d64,{seg:20,solid:false});
      lcyl(ss,tt,.035,.245,.055,0x805c42,{seg:20,solid:false});
      for(const offset of [-.136,.136])lbox(ss+offset,tt,.066,.237,.09,.58,
        {tex:'wood',color:0x835735,gloss:.31},{solid:false});
      for(const d of [-.14,.14]){lcyl(ss+d,tt,.764,.105,.015,0xf4eee1,{solid:false,seg:12});lcyl(ss+d,tt+.10,.78,.043,.09,0xe4d9c5,{solid:false,seg:8});}
      lcyl(ss,tt-.105,.764,.041,.080,0xc1b28e,{seg:10,solid:false});
      for(let i=0;i<5;i++){
        const a=i*2.40,ds=.037*Math.cos(a),dt=.037*Math.sin(a),z=.841+.013*(i%3);
        lcyl(ss+ds,tt-.105+dt,.820,.007,z-.820,0x5d714c,{seg:5,solid:false});
        lcyl(ss+ds,tt-.105+dt,z,.020,.019,0xf0e9ce,{seg:7,solid:false});
      }
    };
    const visitor=(ss,tt,angle,n)=>lperson(ss,tt,0,{sit:true,rotY:angle,shirt:[0xd7c6ad,0x383c38,0xf0e6d3,0x7d6858,0x88989a,0x544e49][n%6]});
    const seats={chair:[],sofa:[]};
    const tub=(ss,tt,angle,n)=>{
      seats.chair.push([...P(ss,tt),angle]);
      visitor(ss,tt,angle,n);
    };
    for(const [row,ss]of [102.4,106.95,111.55].entries())for(const [col,tt]of [25.7,29.9].entries()){
      const idx=row*2+col;
      const outer=RECT(ss-2.1,tt-1.45,ss+2.1,tt+1.45),field=RECT(ss-1.91,tt-1.29,ss+1.91,tt+1.29);
      K.hpoly({tex:'wood',color:0xc6a778},outer,.057,true,[field],R);
      K.hpoly(idx===1||idx===4?'ccHosLoungeRug':'ccHosLoungeHerringbone',field,.057,true,null,R+PI/4);
      if(idx===1||idx===4){
        table(ss,tt,.54);
        tub(ss-1.08,tt,R,idx*4);tub(ss+1.08,tt,R+PI,idx*4+1);
        tub(ss,tt-.95,R+PI/2,idx*4+2);tub(ss,tt+.95,R-PI/2,idx*4+3);
      }else{
        for(const d of [-1.08,1.08]){
          seats.sofa.push([...P(ss+d,tt),d>0?R:R+PI]);
          for(const side of [-.67,.67])visitor(ss+d,tt+side,d<0?R:R+PI,idx*4+(side>0?1:0)+(d>0?2:0));
        }
        table(ss,tt-.56);table(ss,tt+.56);
      }
    }
    // These instanced models have no built-in collision. Use the same footprint
    // before and after the detailed seats load, including for the chase camera.
    for(const [x,z] of seats.chair)
      K.phys.addWall(x,z,x,z,foodLevel,foodLevel+.69,.33,'centralcity');
    for(const [x,z,angle] of seats.sofa){
      const dx=.81*Math.cos(angle),dz=-.81*Math.sin(angle);
      K.phys.addWall(x-dx,z-dz,x+dx,z+dz,foodLevel,foodLevel+.79,.29,'centralcity');
    }
    foodHallSeats(hosLoungeKit,P(106.95,27.8),foodLevel,seats);
    lbox(106.95,27.8,3,1.1,0,1.04,{tex:'wood',color:0x805333},{top:{tex:'wood',color:0x9b6e46,gloss:.5}});
    // Mirror-faced column above the centre sideboard (Nov 22, 1307).
    const mirror=[0xbdb7aa,0xded5be,0x82705e,0x625443,0xc8bdad];
    const joints=[1.04,3.45,5.95,8.4,10.8,13.2,14.62];
    for(const [i,y] of joints.slice(0,-1).entries()){
      const h=joints[i+1]-y;
      for(const [j,off] of [-.16,0,.16].entries()){
        lbox(106.95+off,27.8,.16,.41,y,h-.012,{color:mirror[(i+j)%5],gloss:.94},{solid:false});
      }
    }
    for(const ss of [105.95,107.95]){lbox(ss,27.25,.7,.035,.18,.68,0x6a442a,{solid:false});lcyl(ss,27.8,1.05,.075,.16,0xc8ae81,{solid:false});}
    for(const [ss,tt]of [[104.85,27.8],[109.05,27.8],[98.1,29.4],[116.4,29.5]])lperson(ss,tt,0,{rotY:R+PI/2,shirt:0xb0a18b});
  });

  // Famille 1F: official raster coordinates. The long street is the south terminal wing;
  // OSM593858530 is its round annex, not the entire32-unit floorplate.
  // Round17: the schematic plans preserve tenancy order; photographed dining
  // fronts use open shells instead of the generic narrow, glazed restaurant cell.
  const famOpenShell=(s0,t0,s1,t1,y,back='ccFamBuffBrick')=>{
    lwall(s0,t0,s1,t0,y,y+3.4,{mat:back,thick:.15});
    lwall(s0,t1,s1,t1,y,y+3.4,{mat:back,thick:.15});
    lwall(s1,t0,s1,t1,y,y+3.4,{mat:back,thick:.15});
  };
  const famDiningTable=(s,t,y,seat=0x4b392b,occupied=2)=>{
    lbox(s,t,.78,.78,y+.72,.06,{color:0xe4d3b3,gloss:.3});
    for(const ds of [-.29,.29])for(const dt of [-.29,.29])lbox(s+ds,t+dt,.045,.045,y,.72,0x292926,{solid:false});
    for(const [i,dt]of [-.64,.64].entries()){
      lbox(s,t+dt,.44,.44,y+.43,.08,seat,{solid:false});
      lbox(s,t+dt+Math.sign(dt)*.2,.44,.06,y+.5,.42,seat,{solid:false});
      for(const a of [-.16,.16])for(const b of [-.16,.16])lbox(s+a,t+dt+b,.035,.035,y,.43,0x2c2924,{solid:false});
      lcyl(s,t+Math.sign(dt)*.22,y+.79,.13,.018,0xf2e8d7,{seg:12,solid:false});
      lcyl(s+.2,t+Math.sign(dt)*.22,y+.79,.045,.12,0xe8dfc9,{seg:8,solid:false});
      if(i<occupied)lperson(s,t+dt,y,{sit:true,rotY:dt<0?F.E:F.W,shirt:[0x514f42,0xb5a28d][i]});
    }
  };
  const FP=(px,py)=>[203-(py-47)*32/233,-96+(px-83)*132/1202];
  const famCells=[
    // Round20 famille/L2,L15: JAJU/아그라 and the east-end node belong to famille.js.
    [4,'',866,99,992,137,'N','office'],
    [7,'',754,48,862,89,'N','food'],[8,'천진포자',747,161,837,249,'W','food'],[9,'',720,87,785,131,'N','food'],
    [10,'',706,216,744,248,'S','food'],[11,'',705,161,728,213,'W','food'],
    [13,'에토레',632,207,688,249,'W','food'],[14,'이마트24 파미에 2호점',616,161,688,205,'S','store'],[15,'차이797',632,48,668,131,'N','food'],
    [16,'폴바셋',581,87,630,131,'N','cafe'],[17,'일상정원',591,161,630,249,'S','food'],[18,'슈가스컬',553,161,589,249,'S','food'],
    [28,'부다스벨리',354,92,405,131,'N','food'],[29,'',316,49,352,131,'N','food'],
    [30,'',195,151,302,249,'E','food'],[31,'',478,87,521,131,'N','food']
  ];
  const famProjected=[];
  const retail=retailKit(K);
  const retailDatum=(x,z)=>facadeGround(x,z)+familleY;
  const onRetail=draw=>K.withTerrainSurface(retailDatum,draw);
  onRetail(()=>{
    // Seating occupies the previous convenience store and florist bays.
    for(const [t0,t1] of [[28.8,36.95],[17.1,21.8]]){
      famOpenShell(192.8,t0,198.5,t1,0);
      for(let t=t0+1.25;t<t1-.9;t+=2.7)famDiningTable(196,t,0,0x54685f,0);
    }
    const otherShops=famCells.map(([id,raw,x0,y0,x1,y1,face,kind])=>{
      const a=FP(x0,y0),b=FP(x1,y1);
      const base0=Math.max(172.7,Math.min(a[0],b[0]));
      // Keep the two plaza rooms clear of the lower landing.
      const plazaRoom=[17,18].includes(id);
      const s0=plazaRoom?173.6:base0;
      const s1=plazaRoom?178.7:Math.max(base0+2.3,a[0],b[0]);
      const fit=plazaRoom?{tableRows:2,seed:Math.abs(Math.round(base0*31+a[1]+.12))}:id===13?{doorAt:4.6,doorW:1.7}:id===10?{doorAt:3.0,doorW:1.3}:{};
      return [id,raw,s0,a[1]+.12,s1,b[1]-.12,face,kind,fit];
    });
    for(const [id,raw,s0,t0,s1,t1,face,kind,fit] of [...otherShops,...gateOneShops]){
      // Empty names mark tenants whose physical shop and counter are in famille.js.
      const name=raw||'파미에스테이션';
      if(id===23||id===25){
        gateDessertShop(name,s0,t0,s1,t1);
        lzone(s0,t0,s1,t1,{place:'famille',name,floor:'1F',sub:'파미에스테이션 1층 '+id+'번',y0:0,y1:4.6,priority:9});
        continue;
      }
      if(id===20){seesShop(retail,{P,R,lbox,lwall,lzone},s0,t0,s1,t1);continue;}
      if(id===8){tianjinShop(retail,{P,R,lzone},s0,t0,s1,t1);continue;}
      if(id===22){gelatiShop(retail,{P,R,lbox,lwall,lzone},s0,t0,s1,t1);continue;}
      if(id===28)famOpenShell(s0,t0,s1,t1,0);else officialShop(name,s0,t0,s1,t1,face,kind,0,fit); // 에토레 door sits clear of the 일상정원 side wall
      famProjected.push({id,name:raw,s0,t0,s1,t1,face});
      // Every plan cell has a floor-rooted framed shopfront, including unassigned units.
      const isS=face==='S'||face==='N',fS=face==='S'?s1:face==='N'?s0:(s0+s1)/2,fT=face==='W'?t0:face==='E'?t1:(t0+t1)/2;
      const width=isS?t1-t0:s1-s0,normalS=face==='S'?1:face==='N'?-1:0,normalT=face==='E'?1:face==='W'?-1:0;
      for(const d of [-width/2+.12,width/2-.12]){
        const ps=fS+(isS?0:d),pt=fT+(isS?d:0);
        lbox(ps,pt,.24,.24,0,3.2,'ccFamBuffBrick');
        lbox(ps,pt,.36,.36,3.06,.16,0xe6dcc8,{solid:false});
      }
      lbox(fS,fT,isS?.26:width,isS?width:.26,3.12,.22,0xe6dcc8,{solid:false});
      // officialShop supplies the single, small charcoal fascia for each cell.
      // Door reveal and sill are flush; the facade glass itself is created by officialShop.
      lbox((id===13?s0+4.6:fS)+normalS*.17,fT+normalT*.17,isS?.45:id===13?1.7:Math.min(width-1,3),isS?Math.min(width-1,3):.45,.025,.015,0x8d8067,{solid:false});
      lzone(s0,t0,s1,t1,{...(id>=19&&id<=25?{place:'famille'}:{}),name:raw||'파미에스테이션',floor:'1F',sub:'파미에스테이션',y0:0,y1:4.6,priority:7});
    }
  });
  // The filmed BUDDHA'S BELLY arch needs a double-height viewing bay. Widen
  // only this portion of the existing street void, as a single connected hole.
  const famVoidST=[[187.8,-92],[191.1,-92],[191.1,-68],[191.8,-68],[191.8,-59.8],[191.1,-59.8],
    [191.1,34],[187.8,34],[187.8,-59.8],[184.8,-59.8],[184.8,-68],[187.8,-68]];
  const famVoid=famVoidST.map(([s,t])=>P(s,t));
  hole(['f2'],famVoid);
  // Light wells to either side of the existing 2F pedestrian crossing. The
  // upper classrooms, shops and crosswalk retain their full walking surfaces.
  for(const [s0,t0,s1,t1] of [[193,18.6,201.9,21.8],[192.4,26.9,195.45,28.5]]){
    hole(['f2'],RECT(s0,t0,s1,t1));
    for(const [a,b,c,d] of [[s0,t0,s1,t0],[s1,t0,s1,t1],[s1,t1,s0,t1],[s0,t1,s0,t0]])
      rail(a,b,c,d,Y2);
  }
  // Warm timber battens run below the middle footbridge. A visible seam in
  // the floor swings from the shop display windows into the open café court.
  for(let s=192.4;s<202.8;s+=.70){
    lbox(s,24.42,.12,4.95,4.52,.15,{tex:'wood',color:0xa88761},{solid:false});
    if(Math.round((s-192.4)/.70)%4===0)lbox(s+.065,24.42,.042,4.05,4.49,.04,{tex:'emit',color:0xffe5bb},{solid:false});
  }
  const bouquet=(s,t,y,petals)=>{
    lcyl(s,t,y,.16,.37,0x9c9990,{seg:12,solid:false});
    for(let k=0;k<7;k++){
      const a=k*2.4,reach=k===0?0:.13,ds=reach*Math.cos(a),dt=reach*Math.sin(a);
      const tip=y+.69+.09*Math.sin(k*1.24);
      entryTube([s,t,y+.30],[s+ds,t+dt,tip],.016,0x586749);
      const [x,z]=P(s+ds,t+dt);
      K.dome({x,z,y:tip,rx:.065,rz:.075,ry:.064,mat:petals[k%petals.length],hemi:false,seg:8,rings:4});
    }
  };
  onRetail(()=>{
    for(let n=0;n<4;n++) {
      const s=193.6+n*1.24;
      lbox(s,29.13,.95,.46,0,.35+.10*(n%2),{tex:'wood',color:0x997d62},{solid:false});
      bouquet(s-.20,29.10,.35+.10*(n%2),[0xd9a396,0xe8bb98,0xf0d5af]);
      bouquet(s+.20,29.13,.35+.10*(n%2),[0xb58aab,0xd5c4c2,0xc49cac]);
    }
    for(const yy of [.42,.84,1.26]){
      lbox(196.1,21.34,3.7,.48,yy,.04,0xe1ddd5,{solid:false});
      for(let k=0;k<15;k++){
        const ss=194.42+k*.24;
        const shades=[0xb9a261,0xa6b591,0x9a6151,0xb4beb3,0xc3b79e];
        lbox(ss,21.37,.17,.21,yy+.045,.22+.04*(k%3),shades[(k+Math.round(yy*6))%5],{solid:false});
        lbox(ss,21.475,.14,.01,yy+.12,.065,0xe9e1d1,{solid:false});
      }
    }
  });
  const crossings=[[-15.87,-13.14],[22.1,26.5]];
  for(let i=0;i<famVoidST.length;i++){
    const a=famVoidST[i],b=famVoidST[(i+1)%famVoidST.length];
    if(a[0]!==b[0]){rail(...a,...b,Y2);continue;}
    let lo=Math.min(a[1],b[1]);const hi=Math.max(a[1],b[1]);
    for(const [t0,t1] of crossings) if(lo<t0&&hi>t1){
      rail(a[0],lo,a[0],t0,Y2);
      lo=t1;
    }
    rail(a[0],lo,a[0],hi,Y2);
  }
  for(const [t0,t1] of crossings){
    K.slab(RECT(187.78,t0,191.12,t1),Y2,{mat:{tex:'tile',color:0xcac0b1},under:0xe2dace,thick:.16});
    for(const t of [t0,t1])rail(187.8,t,191.1,t,Y2);
  }
  lzone(168.3,-96,203.6,38,{place:'famille',name:'파미에스테이션',floor:'1F',sub:'1층 매장 · 1~7게이트',y0:familleY,y1:4.65,priority:5});
  lzone(187.8,-92,191.1,34,{place:'famille',name:'파미에스테이션 실내 거리',floor:'1F',sub:'1층 매장 안내',y0:familleY,y1:8.5,priority:6});
  const famGates=[[2,170.8,-28.7,'N'],[1,170.8,22,'N'],[4,189.3,-54,'S'],[5,189.3,-96,'W'],[6,178,-86,'W'],[7,171,-70,'N']];
  // The boarding-hall entrance has its own brick frame and head sign below.
  for(const [id,ss,tt,face]of famGates)if(id!==1)planGate('파미에스테이션 '+id+'게이트',ss,tt,face,4.5,ss>=172.28?familleY:0);
  // The two hall-side portals are genuine framed openings with brick returns and clear glazing.
  for(const [id,tt]of [[2,-28.7],[1,22]]){
    const jamb = id===1 ? 4.65 : 3.2;
    for(const d of [-jamb,jamb]){lbox(170.8,tt+d,1.1,1.55,0,4.3,'ccFamBuffBrick');lbox(170.8,tt+d,1.25,1.7,3.35,.2,0xe6dcc8,{solid:false});}
    lbox(170.8,tt,1.1,2*jamb+1.55,3.65,.65,'ccFamBuffBrick',{solid:false});
    if(id===1) {
      lsign('FAMILLE STATION',170.18,tt,3.67,5.7,.55,'N',{bg:'#151d2b',fg:'#ffffff'});
      lsign(['1','GATE'],170.17,tt-jamb,1.92,.48,.53,'N',{bg:'#322d2a',fg:'#fff5ea'});
    } else {
      lsign('파미에스테이션 2게이트',170.18,tt,3.24,5.7,.55,'N',{bg:'#324639',fg:'#fff1cd'});
    }
    for(const d of [-(jamb-.83),jamb-.83])lbox(170.8,tt+d,1.0,.035,.1,3.35,'glass',{solid:false});
    for(let i=0;i<16;i++){const a=i*PI/16,b=(i+1)*PI/16;beam([170.12,tt+2.95*Math.cos(a),3.7+1.1*Math.sin(a)],[170.12,tt+2.95*Math.cos(b),3.7+1.1*Math.sin(b)],.16,0xe9dec8);}
    if(id===2){
      lbox(180.44,tt,16.32,.16,familleY+.033,.006,0x9b8257,{solid:false});
      lfloorText('파미에스테이션 ↑',174,tt,familleY+.042,3.3,1.0,'S',{fg:'#4c5c47'});
    }
  }
  buildHonamGateCoffee(K,P,R);
  const gateWine=honamPassages(K,{P,R,RECT,lbox,lwall,lcyl,lsign,lzone,entryTube,rail,hole,
    wineDoor,houseLevel:HOS_Y1,upper:Y2,lower:familleY,ceiling:C1,top:C2,lightBay});
  for(let i=0;i<6;i++){
    lbox(170.2,26.65,.14,1.58,.01+i*.56,.553,0xd2c3b3,{solid:false});
    lbox(170.82,25.85,1.36,.045,.01+i*.56,.553,0xd2c3b3,{solid:false});
  }
  lsign(['1 GATE','파미에스테이션'],170.12,26.65,1.88,1.2,.36,'N',{bg:null,fg:'#362f2a',pxPerM:190});

  // The boarding concourse stays level all the way to Gate 1. Recess the
  // retail floor, keeping the roof and upper walkways at their old levels.
  const landingFinish={tex:'tile',color:0xd6c9b4,gloss:.3};
  const landingS=172.28, topS=169.88, rampS=167.28;
  const rightT=18.4, dividerT=23.65, leftT=25.65;
  const stairT=(rightT+dividerT)/2, landingWidth=dividerT-rightT;
  const stairTop=P(topS,stairT);
  const honamPart=K.captureHonamPart ?? ((_name,draw)=>draw());
  K.recordHonamFrame?.(stairTop,R);
  honamPart('윗참 · 석재 바닥',()=>{
    K.slab(RECT(topS-.55,rightT,topS,dividerT),.008,{mat:landingFinish,thick:.008,walk:false,ceil:false});
  });
  honamPart('호남선 쪽 경사 접속부',()=>{
    const t=(leftT+dividerT)/2;
    K.ramp(...P(rampS,t),...P(landingS,t),{
      w:leftT-dividerT,ya:Y1,yb:familleY,mat:landingFinish,rails:false,
    });
    for(const side of [dividerT,leftT]){
      for(const h of [.1,.97])entryTube([rampS,side,h],[landingS,side,familleY+h],.05,0x493b33);
      for(let i=0;i<=5;i++)lbox(rampS+i,side,.052,.052,familleY*i/5,.98,0x493b33,{solid:false});
    }
  });
  const stairsFinish={ya:Y1,yb:familleY,mat:0xe4ded2,nosing:0x60564f,rails:false};
  honamPart('반계단 · 디딤판과 챌판',()=>{
    K.stairs(...stairTop,...P(landingS,stairT),{...stairsFinish,w:landingWidth});
  });
  // Other drop-off doors also open at street level. These cuts are used
  // both to form the slab outline and to place the individual flights.
  const otherFlights=[-80,-62,-44,-28.7].map(t=>[t-2.28,t+2.28,topS]);
  for(const [lo,hi,start] of otherFlights){
    const t=(lo+hi)/2;
    K.stairs(...P(start,t),...P(landingS,t),{...stairsFinish,w:hi-lo,rails:true});
  }
  const slots=[...otherFlights,[rightT,dividerT,topS],[dividerT,leftT,rampS]];
  for(const [lo,hi,start] of slots){
    for(const t of [lo,hi]){
      if(t===dividerT && lo!==dividerT) continue;
      const [ax,az]=P(start,t),[bx,bz]=P(landingS,t);
      K.quad(landingFinish,[[ax,0,az],[bx,0,bz],[bx,familleY,bz],[ax,familleY,az]],
        [t===lo?EX:-EX,0,t===lo?EZ:-EZ]);
      K.phys.addWall(ax,az,bx,bz,familleY,1.04,.03,'centralcity');
    }
  }
  // Close off the ends of the upper floor without a collision across a tread.
  let lastT=-98.4;
  for(const [lo,hi] of [...slots,[38.2,38.2]]){
    if(lo>lastT){
      lwall(landingS,lastT,landingS,lo,familleY,0,{mat:landingFinish,thick:.06});
      if(lo<rightT){
        for(let t=lastT+.1;t<lo;t+=1.35)lbox(landingS,t,.05,.05,0,1,0x45372f,{solid:false});
        for(const h of [.12,.98])entryTube([landingS,lastT,h],[landingS,lo,h],.055,0x493b33);
      }
    }
    lastT=hi;
  }
  // Short inward flights from the exterior entrances. The open court
  // and the east passage meet the gallery on the same lowered plane.
  for(const [t,w] of [[-81,4],[-54,5],[-10,6],[2,8]]){
    K.stairs(...P(sE9(t),t),...P(sE9(t)-2.4,t),{...stairsFinish,w});
  }
  K.stairs(...P(186,-98.6),...P(186,-96.2),{...stairsFinish,w:4});
  const gateSign={bg:'#324639',fg:'#fff1cd',pxPerM:110,box:.06,boxMat:0x343530};
  for(const [s,y] of [[143,3.58],[176.75,4.3]])for(const t of [20.24,23.76])
    lbox(s,t,.035,.035,y,C1-y,0x343530,{solid:false});
  lsign(['파미에스테이션 ↑','1게이트 · 식당가'],143,22,3.24,4.2,.73,'N',gateSign);
  lsign(['← 갓덴스시 · 와필레','← 하우스 오브 신세계'],176.75,22,4.01,4.3,.63,'N',gateSign);
  lsign(['갓덴스시 · 와필레 →','하우스 오브 신세계 →'],175,37.73,2.32,4.05,.82,'W',gateSign);
  lsign('← 호남선 터미널',172.57,35.51,2.24,2.56,.42,'S',gateSign);
  lzone(138.1,19,169.4,25.4,{name:'호남선 · 파미에스테이션 연결통로',floor:'1F',
    sub:'1게이트 · 갓덴스시 · 하우스 오브 신세계 방면',y0:familleY,y1:4.65,priority:8});
  lzone(172.4,34.1,184.6,37.7,{place:'famille',name:'파미에스테이션',floor:'1F',
    sub:'갓덴스시 · 와필레 · 하우스 오브 신세계 방면',y0:familleY,y1:4.6,priority:9});
  for(const [s,t,ds,dt] of [[175,28.625,.16,13.41],[182.25,35.25,14.5,.16],[189.5,37.2,.16,4.06]])
    lbox(s,t,ds,dt,familleY+.033,.006,0x9b8257,{solid:false});
  // Continue the wine passage wall along the lower gallery.
  lwall(171.35,27.3,172.38,27.3,0,4.3,{mat:'ccFamBuffBrick',thick:.16});
  lwall(172.38,27.3,172.38,37.81,familleY,C1,{mat:'ccFamBuffBrick',thick:.16});
  lbox(175,37.79,5.24,.11,familleY,3.81-familleY,'ccFamBuffBrick',{solid:false});
  lsign(['호남선 터미널 ↑','승차홈'],171.48,22,3.72,4.6,.55,'S',{bg:'#324639',fg:'#fff1cd'});
  K.detail({name:'파미에 1게이트 · 짧은 계단과 구형 가로등',floor:'1F',y0:familleY,y1:4.8,poly:RECT(162.3,18.5,176,27.8)},()=>{
    for(const t of [17.6,26.5]){
      lbox(166,t,.65,.8,0,4.45,'ccFamBuffBrick');
      lbox(166,t,.85,1,3.5,.22,0xe6dcc8,{solid:false});
    }
    // Seoul St Mary's Hospital's public walk, 29–32s: dark stone edges,
    // arched iron pickets, amber warning tiles, and ringed white globe lamps.
    honamPart('양쪽 난간 · 반원 철물',()=>{
      for(const t of [rightT,dividerT]){
        const elevation=s=>familleY*(s-topS)/(landingS-topS);
        for(const s of [topS,(topS+landingS)/2,landingS])lbox(s,t,.055,.055,elevation(s),1.04,0x44392f,{solid:false});
        for(const h of [.12,.91,1.04])entryTube([topS,t,h],[landingS,t,familleY+h],.045,0x493b33);
        for(let i=0;i<8;i++){
          const start=topS+i*.30;
          for(const x of [start+.025,start+.275])entryTube([x,t,elevation(x)+.12],[x,t,elevation(x)+.76],.018,0x493b33);
          for(let j=0;j<6;j++){
            const arch=k=>{const a=k*PI/6,x=start+.15-.125*Math.cos(a);return [x,t,elevation(x)+.76+.135*Math.sin(a)];};
            entryTube(arch(j),arch(j+1),.018,0x493b33);
          }
        }
      }
    });
    honamPart('위아래 점형 경고판',()=>{
      for(const [s,h] of [[topS-.25,.012],[landingS+.25,familleY+.01]]){
        lbox(s,stairT,.32,landingWidth-.08,h+.005,.009,0xc79c48,{solid:false});
        for(let i=0;i<3;i++)for(let j=0;j<53;j++)lcyl(s+(i-1)*.089,stairT+(j-26)*.097,h+.014,.015,.005,0xddb766,{seg:6,solid:false});
      }
    });
    const lights=[[168.75,17.92,0],[172.55,18.15,familleY],[172.55,26.05,familleY]].map(([s,t,h])=>{
      const [x,z]=P(s,t);return [x,h,z,R];
    });
    galleryLights(K,lights);
  });
  planGate('7호선 3번 출구 방면',203,-54,'S',4);
  lzone(197,-56.5,204,-51.5,{name:'파미에스테이션 출구 연결',floor:'1F',sub:'7호선 3번 출구 방면',y0:familleY,y1:4.7,priority:8});
  lzone(149,13,172,24,{name:'센트럴시티 ↔ 파미에스테이션',floor:'1F',sub:'파미에 1·2게이트 · 호남선',y0:familleY,y1:4.7,priority:6});
  lzone(168.1,-30.5,172.3,24,{name:'파미에스테이션 1·2게이트 연결',floor:'1F',sub:'호남선 터미널 · 하차장',y0:familleY,y1:4.7,priority:6});
  const groundDetail=(name,poly,draw)=>K.detail({name,floor:'1F',y0:familleY,y1:4.8,poly},draw);
  // The luminous ceiling over Hoho's queue turns at the foot of the Honam
  // steps. The structural floor above it and the void over the arcade stay separate.
  const opal={tex:'emit',color:0xfff6e6}, bronze=0x514338, plaster=0xe0d3bc;
  function lightBay(s,t,ds,dt,top,rows,cols) {
    const trim=(x,z,w,d,y,h,mat)=>lbox(x,z,w,d,y,h,mat,{solid:false,skip:['top']});
    // Light is inset above the lower lip. The two reveals cast a dark line
    // around the panes even when their faces are lit at night.
    trim(s,t,ds,dt,top-.072,.07,bronze);
    K.hpoly(opal,RECT(s-ds/2+.07,t-dt/2+.07,s+ds/2-.07,t+dt/2-.07),top-.078,false);
    for(const side of [-1,1]){
      trim(s+side*(ds/2+.052),t,.125,dt+.23,top-.23,.23,plaster);
      trim(s,t+side*(dt/2+.052),ds-.024,.125,top-.23,.23,plaster);
      trim(s+side*(ds/2-.014),t,.048,dt,top-.144,.08,bronze);
      trim(s,t+side*(dt/2-.014),ds-.055,.048,top-.144,.08,bronze);
    }
    for(let i=1;i<rows;i++)trim(s+ds*(i/rows-.5),t,.041,dt-.06,top-.13,.056,bronze);
    for(let j=1;j<cols;j++)trim(s,t+dt*(j/cols-.5),ds-.06,.041,top-.132,.058,bronze);
  }
  groundDetail('호남선 연결통로 · 유백색 격자 천장과 난간',RECT(138.8,18.6,170.1,26.7),()=>{
    for(let i=-3;i<5;i++)lightBay(153.5+i*3.65,22,3.15,5.65,C1,2,3);
    for(const side of [-1,1]){
      const t=22+side*3.25;
      lbox(155.325,t,29.2,.28,C1-.19,.19,plaster,{solid:false});
      for(let i=0;i<16;i++)lcyl(141.65+i*1.825,t,C1-.206,.065,.02,opal,{solid:false});
    }
  });
  groundDetail('1게이트 · 갤러리 모퉁이',RECT(172.4,26,184.7,37.85),()=>{
    for(let i=0;i<3;i++)lightBay(175+i*3.77,35.87,3.22,2.75,C1,2,2);
    for(const s of [178,180.95,183.9]){
      lbox(s,37.69,.32,.28,familleY,4.4-familleY,plaster,{solid:false});
      lbox(s,37.56,.11,.10,2.27,.6,opal,{solid:false});
    }
    lbox(181.1,37.75,6.98,.2,familleY+.01,.76,{tex:'wood',color:0x74553a},{solid:false});
    lbox(181.1,37.65,6.98,.13,familleY+.77,.06,bronze,{solid:false});
    for(const t of [27.65,30.9,34.15,37.4]){
      lbox(172.52,t,.27,.38,familleY,C1-familleY,plaster,{solid:false});
      lbox(172.52,t,.37,.52,3.74,.15,0xf0e6d0,{solid:false});
    }
    for(const t of [29.3,32.55,35.8]){
      lbox(172.49,t,.07,2.77,familleY+.16,1.05,{tex:'wood',color:0x74553a},{solid:false});
      lbox(172.53,t,.11,2.88,familleY+1.21,.06,bronze,{solid:false});
      lbox(172.54,t,.12,.15,2.93,.52,opal,{solid:false});
    }
  });
  groundDetail('1게이트 · 매장 앞 천장과 고창',RECT(171.3,.1,177.85,34.3),()=>{
    for(let j=0;j<9;j++)lightBay(174.38,2.17+j*3.75,4.86,3.19,C1,3,2);
    for(const [id,,s0,t0,,t1] of gateOneShops){
      if(![20,21,23,25].includes(id))continue;
      // Mount the transoms on the shop heads. The old free-standing panes
      // in front of the stair landing crossed the lettering at eye level.
      const t=(t0+t1)/2,w=t1-t0,base=familleY+(id===20?3.64:3.9);
      lbox(s0+.08,t,.21,w,base,C1-base,0x443a32,{solid:false});
      lbox(s0-.07,t,.26,w,base,.085,0xd3bd9d,{solid:false});
      const count=Math.round(w/1.14);
      for(let k=0;k<count;k++){
        const mid=t0+w*(k+.5)/count;
        lbox(s0-.038,mid,.035,w/count-.082,base+.13,C1-base-.23,0xa18c74,{solid:false});
        lbox(s0-.067,mid,.038,.03,base+.13,C1-base-.23,bronze,{solid:false});
      }
      lbox(s0-.11,t,.08,w-.16,base+.092,.032,{tex:'emit',color:0xffd598},{solid:false});
    }
  });
  groundDetail('호호식당에서 포비로 이어지는 천장',RECT(177.45,7.4,203.1,11.6),()=>{
    // Leave the full height of the 2F crossing visible between these two runs.
    for(const start of [177.85,181.16,184.47,191.35,195.15,198.95]){
      const length=start<187?2.9:3.37;
      lightBay(start+length/2,9.5,length,3.24,C1,2,2);
      if(start>191)for(const side of [-1,1]){
        // Align short timber ribs to the light wells, leaving the atrium clear.
        const t=9.5+side*3.18;
        for(let k=0;k<10;k++){
          const x=start+length*(k+.5)/10;
          lbox(x,t,.095,2.72,C1-.125,.125,{tex:'wood',color:0x946744},{solid:false});
        }
        for(const x of [start+length*.2,start+length*.8])
          lcyl(x,t,C1-.10,.105,.105,opal,{solid:false});
      }
    }
  });
  onRetail(()=>groundDetail('파미에 광장 점자블록',RECT(179,-42,185,-34),()=>{
    // HgbY_36: tactile route turns at right angles across the open arrival plaza.
    lbox(181.6,-40.8,4,.3,.034,.012,0xd2af51,{solid:false});
    lbox(183.6,-38.1,.3,5.7,.034,.012,0xd2af51,{solid:false});
    for(let s=179.6;s<183.6;s+=.12)lbox(s,-40.8,.028,.22,.047,.008,0xe7c868,{solid:false});
    for(let t=-40.8;t<-35.4;t+=.12)lbox(183.6,t,.22,.028,.047,.008,0xe7c868,{solid:false});
  }));
  for(let tt=-90;tt<35;tt+=7.2){
    K.detail({name:'파미에 벽돌 아치',floor:'1F',y0:familleY,y1:8.4,poly:RECT(186,tt-3.6,193,tt+3.6)},()=>{
      for(const ss of [187.4,191.7]){
        // A pier and its plinth must clear the sides of the narrow shop entrances.
        if(gateOneShops.some(([,,s0,t0,s1,t1])=>
          ss>s0-.85&&ss<s1+.85&&tt>t0-.85&&tt<t1+.85))continue;
        if(ss>190&&Math.abs(tt-25.2)<1.1)continue; // keepofficialM1escalatorfreeofdecorativepiers
        if(ss<190&&tt>-71&&tt<-60)continue; // photographed 6.5m stand-off in front of BUDDHA'S BELLY
        if(ss<190&&tt>-45&&tt<-35)continue; // HgbY_36 open plaza, without a pier through its centre.
        if(ss>190&&Math.abs(tt+68.4)<1.1)continue; // keep the doorway clear of the decorative pier
        lbox(ss,tt,.42,.5,familleY,4.3-familleY,'ccFamBuffBrick');lbox(ss,tt,.65,.7,4.3,.22,0xe6dcc8,{solid:false});
        // The ribs rise above the 2F floor, so they stay inside the 2F void (s 187.8..191.1): at the pier
        // lines they arched over the 2F walkways. None over either 2F crossing or past the
        // void end (t 34), which the last two bays would reach.
        // Planes 0.6 m inside the void edge, so the feet clear the 2F glass railing on that edge.
        const rs=ss<190?188.4:190.5;
        if(tt>24||crossings.some(([a,b])=>tt+3.3>a && tt-3.3<b))continue;
        for(let j=0;j<12;j++){const a=j*PI/12,b=(j+1)*PI/12;beam([rs,tt+3.2*Math.cos(a),5.4+1.6*Math.sin(a)],[rs,tt+3.2*Math.cos(b),5.4+1.6*Math.sin(b)],.15,0xe9dec8);}
      }
      lightBay(189.45,tt,4.12,6.63,C2,3,4);
    });
  }
  const fittedShops=new Set(['JAJU','호호식당','아그라','일상정원']);
  onRetail(()=>{
    for(const {name,s0,s1,t0,t1} of famProjected){
      if(!name || (!fittedShops.has(name) && !name.includes('이마트'))) continue;
      groundDetail(name+' 집기',RECT(s0,t0,s1,t1),()=>{
        const ss=(s0+s1)/2,tt=(t0+t1)/2;
        // Every known unit gets stock/menus/tableware in its own cell, never an inferred neighboring tenant.
        if(name.includes('이마트')){
          // Backboards, upright standards, plinth and actual shelf boards anchor the stock.
          lbox(s0+.65,tt,.42,Math.max(1,t1-t0-1),0,2.25,0xbba98c);
          for(const yy of [.38,.98,1.58]){
            lbox(s0+.98,tt,.62,Math.max(1,t1-t0-1),yy,.055,0xe3d6bb,{solid:false});
            const n=Math.floor((t1-t0-1.34)/.18);
            for(let i=0;i<n;i++){
              const t=tt+(i-(n-1)/2)*.18,paint=[0xb14735,0x729475,0xdd903b,0x428592][Math.floor(i/4)%4];
              const can=(h,r,d,m)=>lcyl(s0+1.14,t,yy+h,r,d,m,{seg:8,solid:false});
              if(yy<1){
                can(.055,.063,.22,paint);can(.274,.06,.013,0xbac0c5);
                can(.103,.065,.069,0xebe9d8);
              }else{
                lbox(s0+1.08,t,.22,.144,yy+.055,.304,paint,{solid:false});
                lbox(s0+1.192,t,.009,.12,yy+.157,.08,0xeee5cf,{solid:false});
              }
              if(i%4===1)lbox(s0+1.296,t,.016,.132,yy,.05,0xffdb87,{solid:false});
            }
          }
          for(const t of [t0+.55,t1-.55])lbox(s0+1,t,.64,.055,0,2.25,0x9b8868,{solid:false});
          lbox(ss,tt,1.8,Math.max(.8,t1-t0-2),0,.84,0xd4c3a4,{top:0xe9dfcb});
          lperson(s0+1.8,t1-.8,0,{shirt:0x454d3d});
        }
        if(name==='호호식당'||name==='아그라'||name==='일상정원'){
          for(const side of [-1,1]){lbox(ss,tt+side*(t1-t0)*.30,1.3,.38,.43,.11,name==='일상정원'?0xe7cbb8:0x4a3b2b,{solid:false});lbox(ss-.6,tt+side*(t1-t0)*.30,.07,.38,.49,.55,0x866e4e,{solid:false});}
          lcyl(ss,tt,.81,.15,.025,0xeee5d4,{solid:false});lcyl(ss+.25,tt,.81,.045,.12,0xe5dccc,{solid:false});
          lbox(ss,tt,.04,.22,.83,.22,0x2b3338,{solid:false});
        }
        if(name==='일상정원'){lbox(ss,tt,Math.min(4,s1-s0-1),.35,.015,.1,0x887d68,{top:{tex:'water',color:0x77958a}});}
      });
    }
    for(const tt of [-78,-45,-12,16]){
      groundDetail('파미에 벤치',RECT(188,tt-1,191,tt+1),()=>{lbox(189.45,tt,.4,1.6,.4,.08,0x946e46);for(const d of [-.6,.6])lbox(189.45,tt+d,.32,.06,0,.4,0x292b28,{solid:false});});
    }
    groundDetail('파미에 1층 안내',RECT(187,-29,192,-22),()=>{
      lsign(['파미에스테이션','1층 매장 안내'],189.5,-26,3.15,4.8,.7,'W',{bg:'#383228',fg:'#f4e6c5'});
    });
    const buddh=famProjected.find(q=>q.id===28);
    if(buddh){
      const {s0,s1,t0,t1}=buddh,tt=(t0+t1)/2,w=t1-t0;
      groundDetail("BUDDHA'S BELLY",RECT(s0-1,t0-1,s1+1,t1+1),()=>{
        lbox(s0-.05,tt,.28,w,2.65,.64,0x263e50,{solid:false});
        lsign("BUDDHA'S BELLY",s0-.21,tt,2.98,w-.5,.34,'N',{bg:null,fg:'#f2f4f3'});
        lwall(s0,t0+.35,s0,t1-.35,0,2.65,{mat:'glass',thick:.035,openings:[{at:w/2-.35,w:1.8,y0:0,y1:2.65}]});
        for(const t of [t0+.35,tt-.9,tt+.9,t1-.35])lbox(s0,t,.06,.055,0,2.65,0x2d3531,{solid:false});
        lbox(s0-.08,tt,.42,w+.5,3.38,.28,0xe8d9bd,{solid:false});
        lbox(s0-.1,tt,.49,w+.7,3.65,.12,0xf0e3cc,{solid:false});
        for(const t of [t0+.35,t1-.35])lbox(s0-.04,t,.32,.45,3.8,2.65,'ccFamBuffBrick',{solid:false});
        lbox(s0-.03,tt,.08,w-1,3.82,.85,'glass',{solid:false});
        for(let i=0;i<16;i++){const a=i*PI/16,b=(i+1)*PI/16;beam([s0-.2,tt+(w-1)/2*Math.cos(a),4.65+1.65*Math.sin(a)],[s0-.2,tt+(w-1)/2*Math.cos(b),4.65+1.65*Math.sin(b)],.18,0xe8d9bd);}
        for(const t of [tt-1,tt,tt+1])lbox(s0-.13,t,.08,.06,3.82,2.4,0x68645b,{solid:false});
        const badge=(a)=>{const q=P(s0-.22,tt+1.55+.45*Math.cos(a));return[q[0],1.75+.45*Math.sin(a),q[1]];},bc=P(s0-.22,tt+1.55);
        for(let i=0;i<24;i++)K.quad(0x273128,[[bc[0],1.75,bc[1]],badge(i*PI/12),badge((i+1)*PI/12),[bc[0],1.75,bc[1]]],[-AX,0,-AZ]);
        lsign('THAI CUISINE',s0-.25,tt+1.55,1.75,.85,.16,'N',{bg:null,fg:'#f2e4cb'});
        for(const ds of [1.7,3.4])famDiningTable(s0+ds,tt+.9,0,0x423a2a,1);
        lbox(s1-.6,tt,.7,w-.7,0,.96,{tex:'wood',color:0x5f432f},{top:0xb7a487});
        for(let i=0;i<7;i++)lcyl(s1-.6,t0+.5+i*(w-1)/7,.98,.05,.25,[0x4b7555,0xc7a35d,0x7a5b44][i%3],{solid:false});
        lperson(s1-1.2,tt,0,{shirt:0x1e2a29});
        lbox(s0-.7,t0+.5,.06,.06,0,1.1,0x555348,{solid:false});
        lsign(['메뉴','태국 요리'],s0-.75,t0+.5,1.25,.64,.45,'N',{bg:'#e7e1d4',fg:'#353a32'});
        lcyl(s0-.6,t1-.3,0,.42,.55,0x33352d,{seg:12});
        for(let i=0;i<7;i++){const q=P(s0-.6+.26*Math.cos(i),t1-.3+.26*Math.sin(i));K.dome({x:q[0],z:q[1],y:1.15,rx:.3,ry:.65,rz:.3,mat:0x4e6642,seg:7,rings:4});}
      });
    }
    groundDetail('파미에 매장 안내판',RECT(187,-44,189,-39),()=>{
      // Frame85's black-framed directory documents the upper restaurants without
      // assigning the unlocated 3F dome to the existing round pavilion.
      K.texture('ccFamDirectory17',1024,640,(g,w,h)=>{
        g.fillStyle='#f4f2e9';g.fillRect(0,0,w,h);g.textAlign='left';g.textBaseline='middle';
        g.fillStyle='#302c28';g.font='25px sans-serif';g.fillText('파미에스테이션 매장 안내',45,42);
        // The frame has dense small wordmarks on 1F/2F, but only a few on 3F
        // and M·2·3. Do not invent tenants merely to fill the unverified positions.
        const rows=[
          ['3F',96,1,['STARBUCKS']],
          ['2F',180,3,['HALF COFFEE','카츠8','매우매오','빈브라더스','ebt PIZZA','무월식탁','빗경','루경','담꽃','위치네일스','KERVAN','신세계아카데미','소이연남','서초구 육아나눔터','차알','딤딤섬']],
          ['M·2·3',337,1,['OUTBACK','딤딤섬']],
          ['1F',415,3,['JAJU','아그라','센트럴연세치과','M플라워샵','이마트24','크리스피프레시','천진포자','청담미역','마르르','한우리','FOURB','에토레','차이797','Paul Bassett','일상정원','슈가스컬','키커피 컴퍼니','씨즈캔디','호호식당','GELATI GELATI','크림라벨','더블해피니스','오장동 함흥냉면','와라쿠샤샤',"BUDDHA’S BELLY",'갓덴스시','달가마','와필레']]
        ];
        rows.forEach(([floor,yy,count,brands])=>{
          g.textAlign='left';g.fillStyle='#83776a';g.font='21px sans-serif';g.fillText(floor,40,yy);
          const cols=count===1?Math.max(3,brands.length):Math.max(9,Math.ceil(brands.length/count)),dx=846/cols;
          brands.forEach((brand,i)=>{
            const xx=136+(i%cols+.5)*dx,by=yy+Math.floor(i/cols)*43;
            g.fillStyle=['#a34437','#375c45','#463e32','#987c45','#37435b','#835c7a'][i%6];
            let fs=brand.length>13?11:brand.length>8?13:16;
            g.font=(i%4===1?'bold ':'')+fs+'px '+(i%3===0?'serif':'sans-serif');g.textAlign='center';
            while(g.measureText(brand).width>dx-8&&fs>8){fs--;g.font=fs+'px '+(i%3===0?'serif':'sans-serif');}
            g.fillText(brand,xx,by);
            if(i%3===0){g.fillRect(xx-Math.min(dx*.25,22),by+12,Math.min(dx*.5,44),1);}
          });
          g.strokeStyle='#dedbd2';g.beginPath();g.moveTo(118,yy+count*43-13);g.lineTo(976,yy+count*43-13);g.stroke();
        });
      },[3.04,1.9]);
      // A dedicated flat brick panel is in front of the shop jambs, rather than
      // hanging a directory through an existing pier at t=-44.
      lbox(187.58,-41.5,.18,3.65,.35,2.75,'ccFamBrick');
      lbox(187.71,-41.5,.12,3.2,.62,2.06,0x282522,{solid:false});
      const da=P(187.78,-43.02),db=P(187.78,-39.98);
      K.quad('ccFamDirectory17',[[da[0],.7,da[1]],[db[0],.7,db[1]],[db[0],2.6,db[1]],[da[0],2.6,da[1]]],[AX,0,AZ]);
      lsign('파미에스테이션',187.79,-41.5,2.89,2.1,.25,'S',{bg:'#332b25',fg:'#c9b08b'});
      // Two-sided stand: the hall-side face carries the same directory.
      lbox(187.45,-41.5,.12,3.2,.62,2.06,0x282522,{solid:false});
      const ea=P(187.38,-43.02),eb=P(187.38,-39.98);
      K.quad('ccFamDirectory17',[[eb[0],.7,eb[1]],[ea[0],.7,ea[1]],[ea[0],2.6,ea[1]],[eb[0],2.6,eb[1]]],[-AX,0,-AZ]);
      lsign('파미에스테이션',187.37,-41.5,2.89,2.1,.25,'N',{bg:'#332b25',fg:'#c9b08b'});
    });
  });
  // Round14: the official 2F main plate, numbered cells 1..13, retains each
  // shop's row/side and the octagonal core gap. Distances are a regional fit;
  // a continuous 2.4m gallery remains between the north and south rows.
  // The diagram's two-pixel aisle at cells4/1 cannot be given a uniform metric
  // scale. A monotone fit reserves 2.4m at each facing storefront row while
  // retaining all source-cell ordering and the complete existing floor outline.
  const F2_BANDS=[[0,187.4],[10,186.6],[37,185],[51,184],[76,182],[78,179.6],
    [95,178.6],[98,178.4],[104,176],[134,174.7],[137,174.5],[177,172.1],[226,168.5]];
  const F2S=py=>{for(let i=1;i<F2_BANDS.length;i++){const[a,b]=F2_BANDS[i-1],[c,d]=F2_BANDS[i];if(py<=c)return b+(py-a)*(d-b)/(c-a);}return 168.5;};
  // Video rooms are broader than the map's five-metre cells. This monotone
  // horizontal fit keeps every numbered unit and its order, including the core.
  const F2_T_BANDS=[[0,-96],[95,-85],[169,-76],[220,-64.5],[245,-61.8],[290,-57],
    [293,-56.7],[342,-47],[421,-39],[492,-31.5],[531,-27.5],[640,-16],[758,-3.5],[900,11.6],[1238,38]];
  const F2T=px=>{for(let i=1;i<F2_T_BANDS.length;i++){const[a,b]=F2_T_BANDS[i-1],[c,d]=F2_T_BANDS[i];if(px<=c)return b+(px-a)*(d-b)/(c-a);}return 38;};
  const F2P=(px,py)=>[F2S(py),F2T(px)];
  const fam2Cells=[
    [1,'하프커피',[777,78,1188,225],'S','cafe'],
    [2,'카츠8',[376,104,596,225],'S','food'],
    [3,'매우매오',[531,10,640,95],'N','food'],
    [4,'파미에스테이션 휴게공간',[758,37,900,76],'N',null],
    [5,'이비티 피자',[421,51,492,98],'N','food'],
    [6,'무월식탁',[342,51,421,98],'N','food'],
    [8,'케르반 레스토랑',[293,51,342,98],'N','food'],
    [10,'소이연남',[169,51,220,134],'N','food'],
    [12,'차알',[95,177,201,215],'S','food'],
    [13,null,[36,177,94,215],'S',null]
  ];
  const fam2Projected=[];
  for(const [id,name,r,front,kind]of fam2Cells){
    const a=F2P(r[0],r[1]),b=F2P(r[2],r[3]);
    // A schematic cell touching the main cross-aisle keeps a customer door facing
    // that aisle; all tenant fronts and furniture stay in their own mapped cell.
    // Soi's back is inset to leave a continuous 1.2m upper gallery around the
    // enlarged 1F viewing bay. The two dining rows retain all ten tables.
    const s0=id===10?177.2:id===5?181.3:Math.min(a[0],b[0]),s1=id===10?183.6:id===5?187.4:Math.max(a[0],b[0]),t0=a[1]+.12,t1=b[1]-.12;
    // The operator's 2F key conflicts with its named mezzanine drawing and the branch's
    // directions. Keep the western cell and its existing public door without a second restaurant.
    if(id===13){
      famOpenShell(s1,t0,s0,t1,Y2);
      lwall(s1,t0,s1,t1,Y2,Y2+3.9,{mat:'glass',thick:.04,
        openings:[{at:(t1-t0)/2,w:Math.min(3.2,(t1-t0)*.45),y0:Y2,y1:Y2+3.0}]});
      continue;
    }
    fam2Projected.push({id,name,s0,s1,t0,t1,front});
    if(id===1){
      KNOWN.add(name);
      halffCoffee(K,{P,RECT,lbox,lwall,lsign,lzone,R},s0,t0,s1,t1,Y2);
      continue;
    }
    if(id===4){
      // The coffee bar now opens onto the east gallery from EBT. Keep
      // this bay open for seating off the aisle opposite Halff Coffee.
      famOpenShell(s0,t0,s1,t1,Y2,0xe9e6de);
      lzone(s0,t0,s1,t1,{name,place:'famille',floor:'2F',y0:Y2,y1:8.45,priority:12});
      K.detail({name,floor:'2F',poly:RECT(s0,t0,s1,t1),y0:Y2,y1:8.45},()=>{
        const oak={tex:'wood',color:0xb6936e}, brass=0x82664d;
        K.hpoly(oak,RECT(s0,t0,s1,t1),Y2+.018,true);
        for(let i=0;i<4;i++){
          const t=t0+(i+.5)*(t1-t0)/4;
          lbox(s1-.52,t,.74,2.72,Y2,.41,oak);
          lbox(s1-.52,t,.74,2.72,Y2+.41,.09,0x527069,{solid:false});
          lbox(s1-.21,t,.18,2.72,Y2+.5,.49,0x527069);
          for(const dt of [-.96,.96]){
            lcyl(s1-1.32,t+dt,Y2,.07,.61,brass,{seg:10,solid:false});
            lcyl(s1-1.32,t+dt,Y2+.61,.32,.055,oak,{seg:16});
          }
          lbox(s1-.1,t, .06,2.3,7.52,.08,{tex:'emit',color:0xffdfac},{solid:false});
          if(i%2===0)lperson(s1-.61,t,Y2,{sit:true,rotY:R+PI});
        }
      });
      continue;
    }else if([5,8,10].includes(id)){
      famOpenShell(s0,t0,s1,t1,Y2,id===5?0xe9ddc6:'ccFamBuffBrick');
      if(id===5){
        // Two glazed display windows flank the open entry, not a glass tunnel.
        lwall(s0,t0,s0,t1,Y2,Y2+2.65,{mat:'glass',thick:.035,openings:[{at:(t1-t0)/2,w:1.6,y0:Y2,y1:Y2+2.65}]});
      }
    }else officialShop(name,s0,t0,s1,t1,front,kind,Y2);
    if(id===10){
      const middle=(t0+t1)/2,[x,z]=P(s0+.55,middle),[lookX,lookZ]=P(s0+3,middle);
      K.spawn({name:'소이연남 파미에스테이션점 입구',place:'famille',floor:'2F',mapDestination:true,
        poiIds:[12079247767],x,y:Y2,z,yaw:Math.atan2(x-lookX,z-lookZ)});
    }
    lzone(s0,t0,s1,t1,{name,place:id===10?'famille':'centralcity',floor:'2F',sub:'파미에스테이션 2층',y0:Y2,y1:8.6,priority:9});
  }
  lzone(168.3,-96,187.7,38,{place:'famille',name:'파미에스테이션',floor:'2F',sub:'하프커피 · 카츠8 · 이비티 피자 · 케르반 · 소이연남',y0:Y2,y1:8.6,priority:7});
  K.texture('ccEbtPicturePoster19',256,320,(g,w,h)=>{
    g.fillStyle='#e7b956';g.fillRect(0,0,w,h);
    // MMwn_125 has food photography without the invented Korean advertising copy.
    // Three shaded pizza/bread forms reproduce its image-led yellow posters.
    for(const [cx,cy,rr,bread]of [[.26,.23,.23,true],[.73,.47,.27,false],[.27,.77,.22,true]]){
      const x=cx*w,y=cy*h,r=rr*w;
      g.fillStyle='rgba(104,58,23,.18)';g.beginPath();g.ellipse(x+5,y+7,r,r*(bread?.76:1),0,0,PI*2);g.fill();
      const fill=g.createRadialGradient(x-r*.3,y-r*.35,r*.08,x,y,r);
      fill.addColorStop(0,bread?'#f7dc94':'#f4cf72');fill.addColorStop(.73,bread?'#e1b466':'#ddb465');fill.addColorStop(1,'#b27b3e');
      g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r,r*(bread?.76:1),0,0,PI*2);g.fill();
      if(bread){g.strokeStyle='#f4dcaa';g.lineWidth=5;for(const d of [-.35,0,.35]){g.beginPath();g.moveTo(x+r*d-r*.18,y-r*.35);g.lineTo(x+r*d+r*.18,y+r*.3);g.stroke();}}
      else for(let i=0;i<17;i++){
        const a=i*2.4,rr2=r*.73*Math.sqrt((i+.5)/17);
        g.fillStyle=['#a64d32','#6e7042','#ede0a2'][i%3];g.beginPath();g.ellipse(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2,4+i%3,3+i%2,a,0,PI*2);g.fill();
      }
    }
  },[1.4,1]);
  for(const {id,name,s0,s1,t0,t1}of fam2Projected){
    if(![5,8,10].includes(id)) continue;
    K.detail({name:'파미에 2F · '+name,floor:'2F',y0:Y2,y1:8.7,poly:RECT(s0-2,t0,s1+2,t1)},()=>{
      const tt=(t0+t1)/2,w=t1-t0;
      K.hpoly({tex:'tile',color:id===5?0xe5ddcc:0xc4b49c,gloss:.3},RECT(s0,t0,s1,t1),Y2+.026,true);
      if(id===5){
        lbox(s0-.06,tt,.16,w,7.65,.75,{tex:'marble',color:0xe9ddc6,gloss:.3},{solid:false});
        lsign('ebt PIZZA',s0-.17,tt,8.12,1.9,.23,'N',{bg:null,fg:'#353129'});
        for(const side of [-1,1]){
          const t=tt+side*w*.29,ww=w*.35;
          for(let d=-ww/2;d<ww/2;d+=.18)lbox(s0-.25,t+d,.65,.17,7.54,.08,Math.round((d+ww/2)/.18)%2?0xf0e5cc:0xab4639,{solid:false});
          for(const dt of [-ww/2,0,ww/2])lbox(s0,t+dt,.065,.055,Y2,2.6,0xefe9dc,{solid:false});
          const pa=P(s0-.045,t-ww*.275),pb=P(s0-.045,t+ww*.275);
          K.quad('ccEbtPicturePoster19',[[pa[0],5.85,pa[1]],[pb[0],5.85,pb[1]],[pb[0],6.85,pb[1]],[pa[0],6.85,pa[1]]],[-AX,0,-AZ]);
          // The exterior folding seats have both crossed legs and supported backs.
          for(const ds of [-.55,-1.4]){
            lbox(s0+ds,t,.4,.4,Y2+.43,.035,0xeeeae1,{solid:false});
            lbox(s0+ds+.19,t,.045,.4,Y2+.46,.38,0xeeeae1,{solid:false});
            for(const d of [-.15,.15]){entryTube([s0+ds-.18,t+d,Y2],[s0+ds+.18,t+d,Y2+.43],.025,0xf1eee6);entryTube([s0+ds+.18,t+d,Y2],[s0+ds-.18,t+d,Y2+.43],.025,0xf1eee6);}
          }
          lbox(s0-1,t,.45,.5,Y2+.7,.045,0xf1eee6,{solid:false});
          for(const d of [-.18,.18])entryTube([s0-1.2,t+d,Y2],[s0-.8,t+d,Y2+.7],.025,0xeeeae1);
          for(const dt of [-ww/2,ww/2]){lcyl(s0-1.8,t+dt,Y2,.035,.93,0xb1b6b2,{seg:8,solid:false});lcyl(s0-1.8,t+dt,Y2,.12,.04,0x9da5a0,{seg:10,solid:false});}
          lbox(s0-1.8,t,.045,ww,Y2+.88,.07,0xa42d32,{solid:false});
          famDiningTable(s0+2.6,t,Y2,0x806d4e,1);
        }
        lbox(s1-.55,tt,.7,w-.8,Y2,1.0,0xd7c5a3,{top:0xe9e1d0});
        lperson(s1-1.1,tt,Y2,{shirt:0xf0e5d2});
      }else{
        lbox((s0+s1)/2,tt,s1-s0,w,8.4,.08,0x232726,{solid:false});
        for(let s=s0+.4;s<s1;s+=1.9)lbox(s,tt,.08,w,8.22,.15,0x3a3d39,{solid:false});
        for(let t=t0+.6;t<t1;t+=2.1)lbox((s0+s1)/2,t,s1-s0,.07,8.22,.15,0x3a3d39,{solid:false});
        if(id===8){
          lbox(s0-.08,t0+w*.25,.18,w*.48,7.58,.6,0x222b28,{solid:false});
          lsign('KERVAN',s0-.19,t0+w*.25,7.89,w*.4,.44,'N',{bg:null,fg:'#e8f3ff'});
          const qp=P(s0-.2,t0+.35);K.dome({x:qp[0],z:qp[1],y:7.9,rx:.07,ry:.22,rz:.22,mat:{tex:'emit',color:0xba3638},seg:12,rings:6});
          // Eight tables occupy the broad left dining area; bakery is on the right.
          for(let row=0;row<2;row++)for(let col=0;col<4;col++)famDiningTable(s0+1.3+row*2.2,t0+3.7+col*1.45,Y2,0x584634,row===0||col%2===0?2:1);
          lbox(s0+1.2,t0+1.25,1.9,2.0,Y2,.83,{tex:'wood',color:0x6c4931},{top:0xc5aa79});
          lbox(s0+1.2,t0+1.25,1.9,2.0,Y2+.83,.72,'glass',{solid:false});
          for(const yy of [Y2+.91,Y2+1.2]){
            lbox(s0+1.2,t0+1.25,1.8,1.9,yy,.035,0xb79a64,{solid:false});
            for(let i=0;i<3;i++)for(let j=0;j<4;j++)lcyl(s0+.6+i*.5,t0+.6+j*.4,yy+.05,.12,.09,[0xc9944a,0xd6ac62,0xa36b35][j%3],{seg:8,solid:false});
          }
          for(let t=t0+3;t<t1-.15;t+=.55)lbox(s0-.15,t,.035,.035,Y2,.95,0x292b27,{solid:false});
          for(const yy of [Y2+.25,Y2+.95])lbox(s0-.15,(t0+3+t1)/2,.055,t1-t0-3,yy,.045,0x292b27,{solid:false});
          for(let s=s0+.65,i=0;s<s1-.3;s+=1.2,i++)for(let t=t0+3.2,k=0;t<t1-.3;t+=1.2,k++){
            const lampY=Y2+2.4+((i+k)%3)*.2;
            lcyl(s,t,lampY+.16,.012,8.25-lampY-.16,0x655344,{seg:6,solid:false});
            const q=P(s,t);K.dome({x:q[0],z:q[1],y:lampY,rx:.13,ry:.18,rz:.13,hemi:false,mat:[0x65a4ad,0xdbaa5b,0xa66d6e][(i+k)%3],seg:10,rings:6});
            lcyl(s,t,lampY-.19,.055,.035,0xb4935a,{seg:8,solid:false});
          }
          lperson(s0+2.6,t0+1.3,Y2,{shirt:0x202626});
          lperson(s0+.1,t0+2.6,Y2,{shirt:0x7c7263});
        }else{
          lsign('소이연남',s0-.12,tt,7.98,2.7,.35,'N',{bg:null,fg:'#e7e1d1'});
          // Ten tables and twelve seated diners; all figures have chairs.
          for(let row=0;row<2;row++)for(let col=0;col<5;col++)famDiningTable(s0+2+row*2.6,t0+1.1+col*2.2,Y2,0x3e4034,row===0?2:col<2?1:0);
          for(let s=s0+1;s<s1-.4;s+=2.1)for(let t=t0+.8;t<t1-.3;t+=1.8){
            lcyl(s,t,8.05,.12,.06,{tex:'emit',color:0xffedce},{seg:12,solid:false});
            for(let j=0;j<3;j++){const q=P(s+.25+j*.18,t);K.dome({x:q[0],z:q[1],y:8.05-j*.12,rx:.17,ry:.23,rz:.2,mat:[0x546e49,0x687847,0x789052][j],seg:6,rings:3});}
          }
          lbox(s1-.5,tt,.65,w-1,Y2,.95,0x786548,{top:0xc5b490});
          lperson(s1-1.2,t1-1,Y2,{shirt:0xe9dfc9});
        }
      }
      // Actual back counters, registers, kitchen stock and menus replace the
      // repeated two-line brand board of the generic cell.
      lbox(s1-.55,t0+.8,.3,.4,Y2+1,.35,0x242927,{solid:false});
      for(let t=t0+.5;t<t1-.2;t+=.6){lcyl(s1-.4,t,Y2+1.02,.045,.17,0xded4bc,{solid:false});lbox(s1-.3,t,.16,.2,Y2+1.02,.14,0x785b40,{solid:false});}
      lsign('메뉴',s1-.12,t1-.65,7.3,.6,.35,'N',{bg:'#35392e',fg:'#e9dfca'});
    });
  }
  // Frame HgbY_flKpMI_29 shows a short local step down, not an entire B1 drop.
  // The authoritative 1F guide places both terminal gates on the same floor;
  // keep the two existing level connections and lead onward to the real exit.
  for (const [side,face,label] of [[-1,'N','파미에스테이션 · 계단 ↓'],[1,'S','호남선 터미널 ↑']]) {
    lsign(label,167+side*.015,21.8,3.77,4.7,.5,face,{bg:'#302d26',fg:'#f7d66a'});
  }
  onGardenDatum(cafeDatum,()=>buildGardenGallery(K,{P,RECT,lbox,lwall,lcyl,lsign,lzone,beam,y:Y2}));
  // Night: the garden landing under the glass canopy has no collision roof, and the flight and the upper terrace are open.
  // The canopy counts as the landing's roof; one lamp on the facade beside the middle of the flight lights the flight and the terrace.
  K.coveredLightWell?.(RECT(202.6,19,206.05,37.05),Y2,8.4);
  {const [x,z]=P(209.6,30.5);K.streetLight?.(x,11.8+cafeDatum-relief(x,z),z,.5);}

  // Official Famille M1F drawing: Outback long west bar and DimDimSum east corner, not1F shops.
  officialShop('아웃백',193,-48,202,-5,'N','food',5,{receptionWidth:8});
  outbackFront(K,{P,R,lbox,lsign,lzone});
  dimDimsum(K,{P,RECT,R,lbox,lwall,lsign,lzone});
  lzone(190,-50,203,20,{name:'파미에스테이션 중층',floor:'1M',sub:'아웃백 · 딤딤섬',y0:5,y1:8.6,priority:8});
  // Round20 famille/L2: the paired 2F↔1F flights are rebuilt at (26,166)→(22,156) by famille.
  // No ghost flight, slab hole, landing rails or directional sign at this gallery end.
  lsign(['중층','아웃백 · 딤딤섬'],190.7,-5,7.5,4.8,.6,'N',{bg:'#393327',fg:'#fff0d7'});

  // Round20 — private user walk #512–#532. Keep this replacement separate from
  // the strip-copy deletion (cc1f) and the B1 re-registration (ccb1).
  function honamR20() {
    const marble={tex:'marble',color:0xebebe8,gloss:.7};
    const inWell=(s,t)=>K.pointInPoly(...P(s,t),honamWellR20);
    // Freed north-strip cells become the terminal's public waiting/circulation
    // area. The plan is used for its boarding-side relation, never mirrored
    // to place a second Shake Shack/WOORI row here. Exact furniture is inferred.
    const northFill=RECT(-17,27,13,38.1);
    K.hpoly(marble,northFill,.037,true);
    K.hpoly(0xe8e5df,northFill,4.65,false);
    K.detail({name:'호남선 북측 대기 공간',floor:'1F',y0:0,y1:4.65,poly:northFill},()=>{
      for(const ss of[-13,-3,7]){
        lbox(ss,36.7,5.2,.64,.43,.07,0x292e30,{solid:false});
        lbox(ss,37,5.2,.08,.50,.45,0x252a2c,{solid:false});
        for(const d of[-2,2])lbox(ss+d,36.7,.10,.58,0,.43,0x7b8182,{solid:false});
        for(let n=0;n<7;n++)hallTube([ss-2.5+n*.83,36.42,.69],[ss-2.5+n*.83,36.95,.69],.035,0x9aa0a1);
        lperson(ss-1.5,36.55,0,{sit:true,rotY:F.W,shirt:0x4b535b});
      }
      for(let ss=-14;ss<13;ss+=4)lbox(ss,31.5,1.1,1.1,4.56,.035,{tex:'emit',color:0xf3f1e9},{solid:false});
      lsign(['호남선 터미널','승차홈 →'],12.5,37.2,2.65,3.6,.6,'N',{bg:'#343a3c',fg:'#ffffff'});
    });
    const hallPoly=RECT(78,6.25,138,39.5);
    K.hpoly(marble,hallPoly,.045,true,[honamWellR20]);
    // The dropped beam is the hand-off to the coffered passage under JW.
    // Its soffit is high enough to retain the broad uninterrupted 1F opening.
    const stageS = (OPEN_STAGE_FRONT.x - OX) * AX + (OPEN_STAGE_FRONT.z - OZ) * AZ;
    lbox(stageS,39.72,OPEN_STAGE_FRONT.w+.2,.62,7.8,.55,0xe9e5dc,{solid:false});
    // Approach the hall along the clear aisle in front of the B1 landing.
    const [arrivalX,arrivalZ]=P(124.5,28.5);
    lzone(83.8,6.2,138,40.2,{name:'호남선 대합실',floor:'1F',sub:'승차홈 · 스위트 파크 연결',y0:0,y1:8.5,priority:10,
      mapArrival:{x:arrivalX,z:arrivalZ,yaw:R}});

    // Back-fill the former Open Stage/Shake Shack strip. These structures are
    // terminal circulation, not another copy of the central hall under JW.
    const column=(ss,t)=>{
      lbox(ss,t,1.10,1.10,0,3.85,marble);
      lbox(ss,t,1.16,1.16,0,.15,0x242829,{solid:false});
      for(const y of[1.24,2.48,3.70])lbox(ss,t,1.105,1.105,y,.012,0xc5c9c5,{solid:false});
      const lo=RECT(ss-.55,t-.55,ss+.55,t+.55),hi=RECT(ss-.98,t-.98,ss+.98,t+.98);
      for(let k=0;k<4;k++){
        const j=(k+1)%4;
        K.quad(0x4b463f,[[lo[k][0],3.85,lo[k][1]],[lo[j][0],3.85,lo[j][1]],[hi[j][0],4.65,hi[j][1]],[hi[k][0],4.65,hi[k][1]]],[0,-1,0]);
      }
      for(const ds of[-1,1])for(const dt of[-1,1]){
        hallCurve(u=>[ss+ds*(.46+u*1.4),t+dt*(.46+u*1.4),4.55+1.55*Math.sin(u*PI/2)],8,.17,0xeef0ec);
        hallTube([ss+ds*.48,t+dt*.48,3.83],[ss+ds*.88,t+dt*.88,4.72],.14,0x403b36);
      }
    };
    const restoredS=[40.5,50,59.5,69,78.5,88,97.5,107,116.5,126,135.5];
    for(const ss of restoredS){column(ss,20.5);twinArch([ss,6.2],[ss,23],4.4,12.5);}
    // Northern bays already have their slatted roof; supply missing lattice
    // after cc1f removes the incompatible low Open Stage ceiling.
    for(const [a,b]of[[40.5,50],[50,59.5],[59.5,69],[69,78.5]]){
      twinArch([a,20.5],[b,20.5],4.4,9);
      hallTube([a,6.4,6.4],[b,20.3,7.68],.18);
      hallTube([a,20.3,7.68],[b,6.4,6.4],.18);
    }
    for(const ss of restoredS.filter(ss=>ss>61.5))twinArch([ss,20.5],[ss,39.5],4.4,16);
    for(const ss of[83,96,126.94,136])column(ss,ss===126.94?30.608:30);
    for(let ss=69;ss<135;ss+=9.5){
      const end=Math.min(ss+9.5,138);
      twinArch([ss,30],[end,30],5.35,9);
      hallTube([ss,21,6.8],[end,39,7.7],.16);
      hallTube([ss,39,7.7],[end,21,6.8],.16);
    }
    for(let t=23;t<39.5;t+=.5){
      const y=8.49-.18*Math.pow((t-30)/9,2),yy=8.49-.18*Math.pow((t+.5-30)/9,2);
      const a=P(40,t),b=P(138,t),c=P(138,t+.5),d=P(40,t+.5);
      K.quad(0x4f545a,[[a[0],y,a[1]],[b[0],y,b[1]],[c[0],yy,c[1]],[d[0],yy,d[1]]],[0,-1,0]);
      hallTube([40,t,y-.025],[138,t,y-.025],.025,0x6a7075);
    }
    for(const ss of[44,53.5,63,72.5,82,91.5,101,110.5,120,129.5,137])for(const t of[24,34,38]){
      lcyl(ss,t,8.08,.15,.06,0x373b3f,{solid:false,seg:12});
      lcyl(ss,t,8.065,.10,.025,{tex:'emit',color:0xf0f1e9},{solid:false,seg:12});
    }
    // New double charcoal lines: large diamonds, aligned with the terminal
    // grid and clipped segment-by-segment so no finish bridges the open well.
    for(const dir of[-1,1])for(let origin=38;origin<182;origin+=12)for(const offset of[-.24,.24]){
      for(let t=6.35;t<39.15;t+=.4){
        const s=origin+dir*(t-6.35)+offset;
        const poly=[[s-.065,t],[s+.065,t],[s+dir*.4+.065,t+.4],[s+dir*.4-.065,t+.4]];
        if(poly.some(([u,v])=>u<78.1||u>137.9||inWell(u,v)))continue;
        K.hpoly(0x3d4146,poly.map(q=>P(...q)),.049,true);
      }
    }

    // One photographed B1 pair. Slot corners are the shared world contract,
    // independent of any schematic-plan projection or upper HOS void.
    const top=[-64.9,112.8],foot=[-69.2,102.5];
    const es=(dx,dz)=>[dx/Math.hypot(dx,dz),dz/Math.hypot(dx,dz)];
    const along=es(top[0]-foot[0],top[1]-foot[1]),cross=[along[1],-along[0]];
    // The photographed head is 1.4m inside the slot outline: bridge that last
    // flat landing explicitly (K.escalator supplies only the sloping run).
    const headLeft=[top[0]-cross[0]*1.95,top[1]-cross[1]*1.95],headRight=[top[0]+cross[0]*1.95,top[1]+cross[1]*1.95];
    K.slab([headLeft,honamWellR20[1],honamWellR20[2],headRight],0,{mat:marble,under:0xe9e6dd,thick:.18});
    for(const [offset,dir]of[[-.78,'up'],[.78,'down']]){
      K.escalator(foot[0]+cross[0]*offset,foot[1]+cross[1]*offset,top[0]+cross[0]*offset,top[1]+cross[1]*offset,{ya:YB1,yb:0,w:1.22,dir,sideMat:0x161a1b,under:0xc8ccca});
    }
    const wellRail=(a,b)=>{
      K.wall(...a,...b,0,1.10,{mat:'glass',thick:.045});
      entryTubeWorld([a[0],1.11,a[1]],[b[0],1.11,b[1]],.075,{color:0xaeb8b8,gloss:.7});
      const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(let d=0;d<=L;d+=1.5){const u=d/L;K.cyl({x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,y:.02,r:.025,h:1.03,mat:0xadb6b6,seg:8,solid:false});}
      K.wall(...a,...b,.01,.12,{mat:0x171c1d,thick:.10,solid:false});
    };
    wellRail(honamWellR20[0],honamWellR20[1]);wellRail(honamWellR20[3],honamWellR20[2]);wellRail(honamWellR20[0],honamWellR20[3]);
    // The open SSE edge gives both lanes a level landing; no glass across it.
    lbox(108.20,28.55,.20,3.8,-1.45,1.40,0xf0ece2,{solid:false});
    lsign(['SHINSEGAE | 스위트 파크','신세계 마켓 (식품관)'],108.34,28.70,-.66,3.2,.55,'S',{bg:null,fg:'#3a3c3c',bold:false,pxPerM:130});
    lsign('✿',108.35,26.95,-.64,.32,.38,'S',{bg:null,fg:'#9d3542',pxPerM:140});
    lfloorText('B1',108.8,28.2,YB1+.025,.8,.6,'N',{fg:'#42413d'});
    lsign('↑  호남선 터미널   ·   파미에스테이션',108.06,28.52,-.86,3.38,.37,'N',
      {bg:null,fg:'#3d3e39',pxPerM:140});

    // Photographed tenant islands: all dimensions are perspective fits; the
    // anchors, orientation and walking gaps follow the approved user poses.
    const emS=98.559,emT=26.664;
    lbox(emS,emT,5.6,3.8,0,.9,0xeee5cc,{top:0x292c2c});
    lbox(emS+2.55,emT,.5,3.8,.9,2.05,0x343330);
    for(const t of[emT-1.84,emT+1.84])lbox(emS,t,5.6,.14,2.82,.55,0xe9ac2e,{solid:false});
    for(const ss of[emS-2.65,emS+2.65])for(const t of[emT-1.84,emT+1.84])lbox(ss,t,.20,.20,0,3.37,0xeab333);
    lbox(emS-2.68,emT,.13,3.8,2.82,.55,0x282b2e,{solid:false});
    lsign('emart24',emS,emT+1.94,3.10,4.4,.52,'E',{bg:null,fg:'#ffffff'});
    lsign('ALLDAY HIGHLIGHT',emS-2.77,emT,3.10,3.55,.32,'N',{bg:'#25282b',fg:'#ffffff'});
    const edS=115.216,edT=34.0;
    // Navy return at t33 leaves a 2.45m walkway beside slot t30.55.
    lbox(edS,edT,4.8,2.0,0,1.0,0x1e2b5e,{top:0xdadbd9});
    lbox(edS+2.28,edT,.24,2.0,1.0,1.55,0x1e2b5e);
    lbox(edS,edT-1,4.8,.1,1,1.1,0x1e2b5e,{solid:false});
    lbox(edS-2.4,edT,.14,2.15,2.55,.60,0x1e2b5e,{solid:false});
    lsign('EDIYA COFFEE',edS-2.50,edT,2.88,2.04,.34,'N',{bg:null,fg:'#ffffff'});
    lsign('EDIYA COFFEE',edS,edT-1.08,2.50,4.2,.45,'W',{bg:'#1e2b5e',fg:'#ffffff'});
    for(const t of[edT-.7,edT,edT+.7])lsign(['이디야커피','커피 · 음료'],edS-1.4,t,2.02,.60,.82,'N',{bg:'#f3eee0',fg:'#233357',box:.035});
    // Full-height UNIQLO advertising pier near the passage entrance.
    lbox(97.177,36.867,2.2,2.2,0,5.2,0x080d12);
    for(const face of['N','S','E','W']){
      const s=97.177+(face==='N'?-1.11:face==='S'?1.11:0),t=36.867+(face==='W'?-1.11:face==='E'?1.11:0);
      hallFace({tex:'emit',color:0x6689aa},s,t,2.65,2.1,4.18,face);
      lsign('UNIQLO',s+(face==='N'?-.01:face==='S'?.01:0),t+(face==='W'?-.01:face==='E'?.01:0),1.05,.92,.58,face,{bg:'#d92532',fg:'#ffffff'});
    }
    // A single curved Blender cabinet follows the existing 20 m video wall footprint.
    // Its pixel panels, protective trim and mounting frame are visual architecture.
    const [screenX,screenZ]=P(133.5,19);
    placeArchitecture(K,concourseDisplay,'호남선 대합실 곡면 전광판',[[screenX,4.85,screenZ,R]]);
    lsign('UNIQLO',133.4,19,6.4,4.2,.70,'N',{bg:'#d72934',fg:'#ffffff'});

    K.detail({name:'호남선 대합실 · 사진 기준 매장과 대기 좌석',floor:'1F',y0:0,y1:8.5,poly:hallPoly},()=>{
      for(const yy of[1.12,1.62,2.12]){
        lbox(emS+2.12,emT,.45,3.15,yy,.05,0xe0dac8,{solid:false});
        for(let n=0;n<12;n++)lbox(emS+2.06,emT-1.4+n*.25,.20,.16,yy+.05,.25,[0xd0aa58,0x9dbeb3,0xb37765,0xe0d3b4][n%4],{solid:false});
      }
      for(const [s,t]of[[emS-1.6,emT+.3],[edS-.5,edT]]){
        lbox(s,t,.38,.26,1,.38,0x222a32,{solid:false});
        hallFace({tex:'emit',color:0x8db7cb},s-.21,t,1.23,.28,.23,'N');
        lperson(s+.65,t,0,{shirt:s<105?0xe4c46c:0x263559,rotY:F.N});
      }
      lbox(edS+1.3,edT,.65,.55,1,.58,0xbbbdb9,{solid:false});
      for(const d of[-.22,.22]){lcyl(edS+1.2,edT+d,1.59,.10,.22,0x282a29,{solid:false});lcyl(edS+.45,edT+d,1.02,.055,.13,0xf0e9d9,{solid:false});}
      // AED/directory on the actual SE column, clear of the well landing.
      lsign(['층별 안내','1F  호남선 터미널','B1  스위트 파크 · 신세계 마켓','파미에스테이션 →'],126.94,30.02,2.0,.95,1.80,'W',{bg:'#494949',fg:'#f1f0e8',bold:false,pxPerM:140});
      lbox(126.94,29.83,.40,.22,0,1.40,0xf0eee7,{solid:false});
      lsign(['AED','자동심장충격기'],126.94,29.68,1.15,.36,.43,'W',{bg:'#ffffff',fg:'#496044'});
      lsign('♥',126.94,30.02,3.12,.28,.28,'W',{bg:'#287347',fg:'#ffffff'});
      const plant=(s,t)=>{
        lcyl(s,t,0,.47,.70,0xeeeae1,{solid:false,seg:18});lcyl(s,t,.70,.40,.04,0x39392d,{solid:false});
        for(let i=0;i<13;i++){
          const angle=i*2.4,dx=Math.sin(angle)*.45,dz=Math.cos(angle)*.45,pt=P(s+dx,t+dz);
          hallTube([s,t,.72],[s+dx,t+dz,1.4+(i%4)*.32],.024,0x635d3b);
          K.dome({x:pt[0],z:pt[1],y:1.4+(i%4)*.32,rx:.32,ry:.49,rz:.24,mat:[0x456440,0x57754a,0x3a583c][i%3],seg:8,rings:5});
        }
      };
      for(const [s,t]of[[83,28.7],[103.5,35.8],[126.94,32],[135.5,22.2]])plant(s,t);
      for(const [s,t]of[[89,23],[102,22],[129,24],[137,26]]){
        lbox(s,t,4.3,.58,.42,.08,0x252b2c,{solid:false});
        lbox(s,t-.28,4.3,.08,.5,.47,0x22282a,{solid:false});
        for(const ds of[-1.75,1.75])lbox(s+ds,t,.08,.5,0,.42,0x747b7d,{solid:false});
        for(let k=0;k<6;k++){hallTube([s-1.8+k*.72,t-.2,.72],[s-1.8+k*.72,t+.3,.72],.035,0x717a7b);if(k%2===0)lperson(s-1.8+k*.72,t+.1,0,{sit:true,rotY:F.E,shirt:[0x3b3e43,0x8e8275,0x263942][k/2]});}
      }
      for(const [s,t]of[[93,32],[103,31],[122.8,34.8],[129,35.5]])lperson(s,t,0,{rotY:F.N,shirt:0x343d45});
    });
  }
  honamR20();

  // ================================================================= slabs (after all holes are registered)
  K.slab(B1POLY,YB1,{mat:'ccLinkMarble',under:false,ceil:false,holes:H.b1,edge:false});
  const north=clipHalf(F1POLY,q=>localS(q)-landingS);
  const retailFloor=clipHalf(F1POLY,q=>landingS-localS(q));
  const join=north.findIndex(q=>Math.abs(localS(q)-landingS)<.0001);
  // Trace the same threshold on both sides of the cut. Neighbouring
  // stair/ramp openings share a divider, not a strip of walkable floor.
  const cut=[];
  for(const [lo,hi,start] of slots){
    if(cut.length && Math.abs(localT(cut.at(-1))-lo)<.0001) cut.pop();
    else cut.push(P(landingS,lo));
    cut.push(P(start,lo),P(start,hi),P(landingS,hi));
  }
  north.splice(join+1,0,...cut);
  K.groundHole([...retailFloor,...cut.slice().reverse()]);
  const terminalF1Holes=H.f1.filter(h=>h.some(q=>K.pointInPoly(...q,north)));
  K.slab(north,Y1,{mat:M.hallFloor,under:false,holes:terminalF1Holes,thick:.3});
  K.slab(retailFloor,familleY,{mat:{tex:'tile',color:0xe2d3b9,gloss:.5},under:0xeee6d6,thick:.3,edge:false});
  const center=poly=>poly.reduce((a,q)=>[a[0]+q[0]/poly.length,a[1]+q[1]/poly.length],[0,0]);
  // B1 coffer ceiling sits below the structural underside; keep the existing escalator openings.
  K.hpoly(0xeee6d6,north,-.3,false,terminalF1Holes);
  // The west strip under the bus noses has no 1F slab; close its B1 soffit too.
  K.hpoly(0xeee6d6,[T(3),T(4),T(5),T(6),T(7),P(149.6,.6),P(149,6),P(-10,6),P(-10,.3)],-.3,false);
  // Both B1 regions have enclosed soffits; the House retains its stacked void.
  // The well ends past the outline, so trace a notch instead of giving
  // Earcut a hole outside its polygon. This also uncaps the descending view.
  const planCeiling=[...b1PlanOutline.slice(0,6),jambs[1],honamWellR20[3],honamWellR20[0],jambs[0],...b1PlanOutline.slice(6)];
  const planCeilingHoles=H.f1.filter(h=>h!==honamWellR20&&h.some(q=>K.pointInPoly(...q,planCeiling)));
  K.withSharedShell('shinsegae',()=>K.hpoly(0xf0e5d3,planCeiling,-.31,false,planCeilingHoles));
  K.phys.addCeiling(planCeiling,-.31,{holes:planCeilingHoles});
  // The escalator well crosses the edge of the guide's footprint. An
  // interior-only triangulation hole leaves a diagonal across the landing.
  // Split at the plan seam and clip each convex half in the court's axes.
  const courtS=([x,z])=>(x-4)*courtA+(z-137)*courtB;
  const courtT=([x,z])=>(x-4)*courtB-(z-137)*courtA;
  // The lobby slab and adjoining Famille hall supply their own lower soffits.
  const ceilingCuts=[hosRoofHole,hosEntryWell,courtRect(...hosLobbyBounds),courtRect(15.49,-6,21,6.7)];
  for(const [lo,hi] of [[1400,houseSeam],[houseSeam,1786]]){
    const pieces=subtractFloorRects(HRect(lo,266,hi,589),ceilingCuts,courtS,courtT);
    for(const piece of pieces){
      K.hpoly(0xe9d9bc,piece,-.32,false);
      K.phys.addCeiling(piece,-.32,{});
    }
  }
  // Close the unused southern B1 floorplate. One eight-metre passage skirts
  // the interior House on its west and rejoins the J7/station approach.
  lwall(63.3,0,63.3,14.6,YB1,CB,{mat:0xe3d8c3});
  // The mall crosses this podium partition along the published café aisle.
  const cafePassage=publicFloorOpening(...P(63.3,22.6),...P(63.3,39),[transverseFloor]);
  lwall(63.3,22.6,63.3,39,YB1,CB,{mat:0xe3d8c3,openings:cafePassage?[{...cafePassage,y0:YB1,y1:YB1+4.45}]:[]});
  const linkRuns=[[63.3,14.6,69.6,22.6],[69.6,8.6,78.4,22.6],[78.4,8.6,138.4,16.6],[138.4,8.6,146.4,22.6],[146.4,14.6,169,22.6]];
  for(const[a,b,c,d]of linkRuns){
    const x0=Math.max(a,74.35),z0=Math.max(b,16.4),x1=Math.min(c,77.65),z1=Math.min(d,28.5);
    const pieces=x0<x1&&z0<z1?[[a,b,x0,d],[x1,b,c,d],[x0,b,x1,z0],[x0,z1,x1,d]]:[[a,b,c,d]];
    for(const[p,q,r,t]of pieces)if(r-p>.01&&t-q>.01){K.hpoly(0xeee4d3,RECT(p,q,r,t),-2.1,false);K.phys.addCeiling(RECT(p,q,r,t),-2.1,{});}
    for(let ss=a+2;ss<c;ss+=4)lbox(ss,(b+d)/2,.8,.35,-2.16,.04,{tex:'emit',color:0xffecc8},{solid:false});
  }
  for(const[a,b,c,d]of [[63.3,22.6,69.6,22.6],[63.3,14.6,69.6,14.6],[69.6,8.6,138.4,8.6],[78.4,16.6,138.4,16.6],[138.4,8.6,146.4,8.6],[146.4,14.6,169,14.6],[146.4,22.6,169,22.6]])
    lwall(a,b,c,d,YB1,CB,{mat:0xe3d8c3,openings:a===78.4?[{at:12,w:5,y0:YB1,y1:-2.1}]:[]});
  for(const[a,b,c,d]of [[69.6,8.6,69.6,14.6],[138.4,16.6,138.4,22.6],[146.4,8.6,146.4,14.6],[78.4,16.6,78.4,22.6],[69.6,22.6,74.35,22.6],[77.65,22.6,78.4,22.6]])
    lwall(a,b,c,d,YB1,CB,{mat:0xe3d8c3});
  // House side branch and descent landing remain fully connected to the main link.
  K.hpoly('ccHosParquet',RECT(87,16.6,94,38.3),YB1+.022,true);
  for(const ss of [70,150,165])lsign('지하철 7호선 · 파미에스테이션 →',ss,18.6,YB1+2.8,4,.35,'S',{bg:'#39342e',fg:'#fff2d8',twoSided:true});
  const east2=clipHalf(clipHalf(clipHalf(TERM,q=>localS(q)-151),q=>-18-localS(q)),q=>23-localT(q));
  const south2=clipHalf(TERM,q=>151-localS(q));
  // Round11: holes touching the outer edge produced an invalid Earcut triangle over HOS at y5,
  // even though physics excluded the hole. Explicit disjoint polygon pieces remove the visual slab too.
  const eastPieces=[clipHalf(east2,q=>localS(q)-61.5),clipHalf(east2,q=>138.5-localS(q))];
  for(const poly of eastPieces)for(const piece of subtractFloorRects(poly,H.f2))
    K.slab(piece,Y2,{mat:M.f2Floor,under:0xeee6d8,thick:.3});
  // S028: no source names tenants between the hall end and the official 2F cells (S<168.5).
  // That bare plate is closed as a walled back-of-house block in the Famille brick. A balcony
  // walk along the hall rail and the east corridor still join the roof stair, the lift and the cells.
  const boh2=RECT(155.7,-1.2,168.4,33.8);
  onGardenJoint(()=>K.slab(south2,Y2,{mat:M.f2Floor,under:0xece4d3,holes:[...H.f2.filter(h=>K.pointInPoly(...center(h),south2)),boh2],thick:.3}));
  K.hpoly(0xece4d3,boh2,Y2-.3,false);
  lwall(155.4,-1.4,168.6,-1.4,Y2,C2,{mat:'ccFamBuffBrick'});lwall(155.5,-1.4,155.5,34,Y2,C2,{mat:'ccFamBuffBrick'});lwall(155.4,34,168.6,34,Y2,C2,{mat:'ccFamBuffBrick'});
  // One plain service door on the lift-lobby face, so the long brick wall reads as back-of-house.
  lbox(162,-1.49,1.14,.03,Y2,2.18,0x3b3e40,{solid:false});lbox(162,-1.5,1,.04,Y2,2.1,0x8b8f90,{solid:false});
  lbox(162.38,-1.54,.04,.05,Y2+.98,.14,0x2a2c2d,{solid:false});
  lsign('관계자 외 출입금지',162,-1.53,Y2+1.55,.72,.15,'W',{bg:'#4a4e51',fg:'#ffffff',pxPerM:180});
  // Glass balustrades on the 2F edges that overlook the high concourse.
  rail(138.5,23,151,23,Y2);rail(138.5,23,138.5,38.3,Y2);rail(151,.2,151,23,Y2);
  rail(-18,23,3,23,Y2);rail(3,21.36,3,23,Y2);rail(-18,23,-18,38.3,Y2);
  // Night: the hall zone's room light stops under the shop-row ceiling (4.7), so both balcony plates and
  // the roof stair above the east one went black. Light the plates up to the roof slab (C2: nothing reaches the car deck), and the stair house above the east one.
  K.coveredLightWell?.(RECT(-18,23,61.5,38.7),Y2,C2);
  K.coveredLightWell?.(RECT(138.5,23,151,38.7),Y2,C2);
  // Night: the room-light cells just past the west wall (open deck) were dark and blended the inner NW corner of the stair house to black. Light that strip from 1.2 m above the deck up, so the walls inside and outside read lit while the deck floor stays as it was.
  K.coveredLightWell?.(RECT(138.5,30.5,144,38),YR+1.2,YR+3.75);
  stairHouseWell(141.2,31.5,150.7,37.4,[0,0,0,0]); // plain corners: ears on the south corners drew saw-tooth points on the deck strip at the parapet; the back wall stands against the lit hotel podium and the well stops short of it
  // Shop ceilings also stop explicitly at the HOS court rather than an edge-touching hole.
  for(const poly of [RECT(-18,28,61.5,38.2),RECT(138.5,28,151,38.2)])
    for(const piece of subtractFloorRects(poly,H.f2))K.hpoly(M.ceil,piece,4.68,false);
  // Cut the entrance/pavilion back from the roof so the pylons and glass canopy stand against sky.
  hole(['rf'],RECT(41.5,22.5,62,38.7));
  K.slab(RECT(41.5,22.5,62,38.7),10.4,{mat:M.roof,under:0xece4d6,thick:.3});
  // Audit R123/R194: upstand closing the gap between the car deck and the raised panel.
  K.polyWalls(RECT(41.5,22.5,62,38.7),YR,10.4,{mat:0xc7c3b9,inner:0xbab5ad,thick:.2});
  const roofMain=clipHalf(TERM,q=>-9-localS(q));
  const roofNorth=clipHalf(clipHalf(clipHalf(TERM,q=>localS(q)+9),q=>-18-localS(q)),q=>7-localT(q));
  const roofSlab=poly=>K.slab(poly,YR,{mat:M.roof,under:0xeee6d6,holes:H.rf.filter(h=>K.pointInPoly(...center(h),poly)),thick:.4});
  onGardenJoint(()=>roofSlab(roofMain));
  roofSlab(roofNorth);
  // Audit R064: the deck is cut back from the footprint at S=-18 and T=7; those cut edges had no parapet.
  roofNorth.forEach((a,i)=>{
    const b=roofNorth[(i+1)%roofNorth.length],on=f=>Math.abs(f(a))<.05&&Math.abs(f(b))<.05;
    const pw=(p,q)=>K.wall(p[0],p[1],q[0],q[1],YR,YR+1.1,{mat:0xc7c3b9,mat2:0xbab5ad,thick:.25});
    if(on(q=>localT(q)-7))pw(a,b);
    else if(on(q=>localS(q)+18)){
      // T7: doorway for footbridge 1185035515, which lands here at T 7.2..9.7.
      const ta=localT(a),tb=localT(b),at=t=>{const k=(t-ta)/(tb-ta);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
      const g0=7.2,g1=9.7,lo=Math.min(ta,tb),hi=Math.max(ta,tb);
      if(hi<=g0||lo>=g1)pw(a,b);else{if(lo<g0)pw(at(lo),at(g0));if(hi>g1)pw(at(g1),at(hi));}
    }
  });
  lwall(-9,.2,-9,7,YR,YR+1.1,{mat:0xc7c3b9,mat2:0xbab5ad,thick:.25}); // same cut: main deck edge over the pavilion void
  const northWing=clipHalf(TERM,q=>localS(q)+18);
  for(const poly of [clipHalf(clipHalf(northWing,q=>7-localT(q)),q=>localT(q)-16.2),clipHalf(northWing,q=>22.8-localT(q))]){
    if(poly.length>=3)K.slab(poly,6,{mat:0xa9a7a0,under:0xe9ebe6,thick:.2,walk:false});
  }

  // ================================================================= roof: car deck + one-way loop road (OSM layer-1 ways)
  {
    const yr = YR + 0.02;
    // The modern restaurant skylight replaces this small part of the parking deck.
    // Clip painted road surfaces too, so the view up through the roof stays unobstructed.
    const roofPieces=poly=>{
      const out=[];let rest=poly;
      for(const f of [q=>localS(q)-192,q=>201.35-localS(q),q=>localT(q)+63.85,q=>-52.15-localT(q)]){
        const piece=clipHalf(rest,f);if(piece.length>=3)out.push(piece);
        rest=clipHalf(rest,q=>-f(q));if(rest.length<3)break;
      }
      return out;
    };
    const overGlass=(s,t,pad=0)=>s>=192-pad&&s<=201.35+pad&&t>=-63.85-pad&&t<=-52.15+pad;
    const ribbon = (pts, w, col = 0x8e8c86) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2;
        const ext = 1.2, ux = (b[0] - a[0]) / L * ext, uz = (b[1] - a[1]) / L * ext;
        const ribbonPoly=[[a[0]-ux+nx,a[1]-uz+nz],[b[0]+ux+nx,b[1]+uz+nz],[b[0]+ux-nx,b[1]+uz-nz],[a[0]-ux-nx,a[1]-uz-nz]];
        for(const poly of roofPieces(ribbonPoly))K.hpoly(col,poly,yr,true);
        for (let k = 2; k < L - 2; k += 6) { const x = a[0] + (b[0] - a[0]) * k / L, z = a[1] + (b[1] - a[1]) * k / L; if(overGlass(localS([x,z]),localT([x,z]),1.4))continue; K.box({ x, z, y: yr + 0.004, w: 0.14, d: 2.6, h: 0.004, rotY: Math.atan2(b[0] - a[0], b[1] - a[1]), mat: 0xf4f4f4, solid: false }); }
      }
    };
    ribbon([[-131, 0], [-117, -5], [-55, 149], [-42, 157], [-33, 180]], 6.2);
    ribbon([[-108, 210], [-114, 193], [-81, 180], [-80, 166], [-71, 154], [-129, 5], [-131, 0]], 6.2);
    ribbon([[-31, 179.6], [-108, 210], [-121, 216]], 6.2);
    // direction arrows
    for (const [s, t, face] of [[20, 23.4, 'S'], [80, 23.9, 'S'], [130, 24.4, 'S'], [20, 8, 'N'], [80, 7.9, 'N'], [130, 7.9, 'N']]) lfloorText(face === 'S' ? '출구 ↓' : '↑ 진행', s, t, yr + 0.01, 3.0, 1.2, 'E', { fg: '#ffffff', bg: '#8e8c86' });
    // parking stalls: west strip t 0.8..5.4, centre double row t 11.2..20.8, east row t 28..33, south block rows
    const stall = (s, t0, t1, along) => { // line marking + maybe a car
      const a = P(s, t0), b = P(s, t1); K.quad(0xf4f4f4, [[a[0] - AX * 0.06, yr, a[1] - AZ * 0.06], [a[0] + AX * 0.06, yr, a[1] + AZ * 0.06], [b[0] + AX * 0.06, yr, b[1] + AZ * 0.06], [b[0] - AX * 0.06, yr, b[1] - AZ * 0.06]], [0, 1, 0]);
      void along;
    };
    const rows = [[0.8,5.4,F.W],[27.4,32.0,F.E]];
    for (const [t0, t1, rot] of rows) for (let s = -8; s < 148; s += 2.6) {
      if (s > 39.5 && s < 63.5 && t1 > 22.5) continue; // clear the raised2F link canopy
      if (s > 139 && t1 > 27) continue; if (s > 59.5 && s < 64.8 && t0 < 26 && t1 > 23.4) continue;
      stall(s, t0, t1);
      if (rnd() < 0.32 && s + 1.3 < 148) { const [x, z] = P(s + 1.3, (t0 + t1) / 2); K.vehicle({ x, z, y: YR, rotY: rot, kind: rnd() < 0.15 ? 'van' : 'car' }); }
    }
    // south block roof: rows between lanes (s 182..192) and north of north lane (s 169..174) + west lot
    for (let t = -44; t < 30; t += 2.6) for (const [s0, s1, rot] of [[182.2, 186.8, F.S], [187.2, 191.8, F.N]]) {
      const a = P(s0, t), b = P(s1, t); K.quad(0xf4f4f4, [[a[0] - EX * 0.06, yr, a[1] - EZ * 0.06], [a[0] + EX * 0.06, yr, a[1] + EZ * 0.06], [b[0] + EX * 0.06, yr, b[1] + EZ * 0.06], [b[0] - EX * 0.06, yr, b[1] - EZ * 0.06]], [0, 1, 0]);
      if (rnd() < 0.4) { const [x, z] = P((s0 + s1) / 2, t + 1.3); K.vehicle({ x, z, y: YR, rotY: rot, kind: 'car' }); }
    }
    for (let t = -88; t < -50; t += 2.6) for (const [s0, s1, rot] of [[170, 175, F.S], [184, 189, F.N], [189.4, 194.4, F.S]]) {
      if(s1>=192&&s0<=201.35&&t+2.6>=-63.85&&t<=-52.15)continue;
      const a = P(s0, t), b = P(s1, t); K.quad(0xf4f4f4, [[a[0] - EX * 0.06, yr, a[1] - EZ * 0.06], [a[0] + EX * 0.06, yr, a[1] + EZ * 0.06], [b[0] + EX * 0.06, yr, b[1] + EZ * 0.06], [b[0] - EX * 0.06, yr, b[1] - EZ * 0.06]], [0, 1, 0]);
      if (rnd() < 0.45) { const [x, z] = P((s0 + s1) / 2, t + 1.3); K.vehicle({ x, z, y: YR, rotY: rot, kind: 'car' }); }
    }
    // Night: the open deck is no room, so it was black. Ordinary twin-head car park masts (not floodlight
    // towers) stand on the median between the two lanes and on the line between back-to-back stall rows.
    for(const s of [0,21,42,63,84,105,126,147])yardLamp(s,16,[[0,1],[0,-1]],{y0:YR,h:YR+6});
    yardLamp(166,14,[[0,1],[0,-1]],{y0:YR,h:YR+6});
    for(const t of [-36.2,-15.4,5.4,26.2])yardLamp(187,t,[[1,0],[-1,0]],{y0:YR,h:YR+6,strength:.8});
    for(const t of [-82.8,-64.6])yardLamp(189.2,t,[[1,0],[-1,0]],{y0:YR,h:YR+6,strength:.8});
    for(const t of [-80.2,-59.4])yardLamp(169.3,t,[[1,0]],{y0:YR,h:YR+6,strength:.8}); // behind the west row, arm over the stalls
    // Small parking directory at the stair core; omit unverified tall floodlight towers.
    lsign('옥상 주차장',138,29,YR+1.8,3,0.55,'N',{bg:'#354c43',fg:'#ffffff',twoSided:true});
    lbox(62, 24.7, 2.6, 2.6, YR + 3.2, 0.3, 0xbab6ae, { solid: false });
    lsign('엘리베이터  1F · 2F · B1', 60.6, 24.7, YR + 2.7, 2.4, 0.35, 'N', { bg: '#1d3557', fg: '#fff' });
    // Layer-1 way 593858534 joins the terminal roof to the raised garden
    // court. Its bend sits behind the vault over the 1F restaurant windows.
    const rp = [[-34.4,181.3,YR],[-29.4,182.5,9.4],[-12.8,176.1,10.45],[-8,189,11.53]];
    const halfWidth=3.1;
    const normals=rp.slice(1).map(([x,z],i)=>{
      const dx=x-rp[i][0],dz=z-rp[i][1],length=Math.hypot(dx,dz);
      return [-dz/length,dx/length];
    });
    const edges=rp.map(([x,z],i)=>{
      const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)];
      const m=halfWidth/(1+a[0]*b[0]+a[1]*b[1]);
      return [-1,1].map(side=>[x+side*m*(a[0]+b[0]),z+side*m*(a[1]+b[1])]);
    });
    for (let i = 0; i < rp.length - 1; i++) {
      const [ax, az, ya] = rp[i], [bx, bz, yb] = rp[i + 1];
      const a=edges[i],b=edges[i+1],n=normals[i];
      const pt=([x,z],y)=>[x,y,z];
      const surface=dy=>[pt(a[0],ya+dy),pt(b[0],yb+dy),pt(b[1],yb+dy),pt(a[1],ya+dy)];
      K.quad('asphalt',surface(0),[0,1,0]);
      K.quad('concrete',surface(-.25),[0,-1,0]);
      K.phys.addRamp(ax,az,bx,bz,halfWidth,ya,yb,{tag:'centralcity'});
      // The ramp meets the hotel motor aisle at a T. Its guardrails
      // end at the near kerb, before the swept turn into the through lane.
      const guardT=i===rp.length-2?1-6.4/Math.hypot(bx-ax,bz-az):1;
      const guardY=ya+(yb-ya)*guardT;
      for(const [j,side] of [[0,-1],[1,1]]){
        const end=a[j].map((v,k)=>v+(b[j][k]-v)*guardT);
        for(const [lo,hi,mat] of [[-.25,.18,'concrete'],[.85,1,0xb0aca4]]){
          // Drawn on both faces: a single face shows only from outside, and the lane then seems to end in the air.
          for(const face of [1,-1])K.quad(mat,[pt(a[j],ya+lo),pt(end,guardY+lo),pt(end,guardY+hi),pt(a[j],ya+hi)],[n[0]*side*face,0,n[1]*side*face]);
        }
        K.phys.addWall(...a[j],...end,ya-.25,guardY+1,.06,'centralcity');
      }
      if(i+2<rp.length){
        // Rectangular ramp colliders leave a wedge outside a mitred bend.
        const next=normals[i+1],side=-Math.sign(n[0]*next[1]-n[1]*next[0]);
        const offset=v=>[bx+v[0]*halfWidth*side,bz+v[1]*halfWidth*side];
        K.phys.addSurface([[bx,bz],offset(n),b[side<0?0:1],offset(next)],yb,{tag:'centralcity'});
      }
    }
    // Outside, the terrace joint lowers the deck under the first ramp segment
    // and opens headroom below it. Close the roof edge the ramp crosses there,
    // keeping the parapet top under the ramp surface (local 9.4 at the edge).
    if(exteriorReliefEnabled()){
      const near=[-28.5,182.5];
      let edge=null,best=Infinity;
      TERM.forEach((a,i)=>{
        const b=TERM[(i+1)%TERM.length],dx=b[0]-a[0],dz=b[1]-a[1];
        const k=Math.max(0,Math.min(1,((near[0]-a[0])*dx+(near[1]-a[1])*dz)/(dx*dx+dz*dz)));
        const d=Math.hypot(a[0]+dx*k-near[0],a[1]+dz*k-near[1]);
        if(d<best){best=d;edge=[a,b];}
      });
      const deckAt=([x,z])=>YR+gardenJoint(x,z)-facadeGround(x,z);
      const along=z=>{const [a,b]=edge,k=(z-a[1])/(b[1]-a[1]);return [a[0]+(b[0]-a[0])*k,z];};
      const z1=Math.min(185.3,Math.max(edge[0][1],edge[1][1]));
      onGardenJoint(()=>{
        for(let z=180;z<z1-.01;z+=.5){
          const p=along(z),q=along(Math.min(z1,z+.5)),h=Math.min(1.1,9.4-Math.max(deckAt(p),deckAt(q)));
          if(h>.5)K.wall(...p,...q,YR,YR+h,{mat:0xc7c3b9,mat2:0xbab5ad,thick:.25});
        }
        // The lowered deck also slips under the ramp's mouth and south edge,
        // where there is no standing room. Close that slot down to the deck.
        const rampAt=([x,z])=>{
          let y=-Infinity;
          for(let i=0;i<2;i++){
            const [ax,az,ya]=rp[i],[bx,bz,yb]=rp[i+1],dx=bx-ax,dz=bz-az;
            const k=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
            if(Math.hypot(ax+dx*k-x,az+dz*k-z)<=halfWidth+.6)y=Math.max(y,ya+(yb-ya)*k);
          }
          return y;
        };
        const mixP=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
        const seg2=mixP(edges[1][1],edges[2][1],4/Math.hypot(edges[2][1][0]-edges[1][1][0],edges[2][1][1]-edges[1][1][1]));
        for(const [a,b,top] of [[edges[0][0],edges[0][1],0],[edges[0][1],edges[1][1],-.25],[edges[1][1],seg2,-.25]]){
          const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.4);
          for(let j=0;j<n;j++){
            const p=mixP(a,b,j/n),q=mixP(a,b,(j+1)/n),m=mixP(p,q,.5);
            const floor=K.phys.support(...m,deckAt(m)+.2).y;
            const hp=rampAt(p)+top-deckAt(p),hq=rampAt(q)+top-deckAt(q),h=Math.min(hp,hq);
            if(!(Math.abs(floor-deckAt(m))<.3&&h>.45&&h<4))continue;
            // Drawn with a sloped top on both faces, so it meets the ramp's underside.
            const l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;
            for(const face of [1,-1])K.quad(0xc7c3b9,[[p[0],YR,p[1]],[q[0],YR,q[1]],[q[0],YR+hq,q[1]],[p[0],YR+hp,p[1]]],[nx*face,0,nz*face]);
            K.phys.addWall(...p,...q,YR,YR+h,.1,'centralcity');
          }
        }
      });
    }
    sign(['출구', '사평대로 · 반포대로'], { x: -12.5, z: 180, y: 12.5, w: 3.6, h: 0.9, rotY: Math.atan2(-6.4 / 17.2, 16 / 17.2) + PI, bg: '#1b5e20', fg: '#fff', twoSided: true });
    K.zone({ name: '센트럴시티 옥상 주차장', floor: 'R', sub: '옥상 주차장 · 일방통행 순환로 · 승용차 주차', poly: TERM, y0: YR - 0.3, y1: YR + 6, priority: 1 });
  }
  // ---- bridge: roof north tip → 타워주차장 roof (OSM 1128012726), y=9
  const bridge = (pts, w = 6.4, y = YR + 0.01, gap = null) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L * w / 2, nz = (bx - ax) / L * w / 2;
      // Retain the OSM roof road at y9, but use a 0.65 m slab and Ø0.6 m piers.
      // The separate city-owned footway 1185035515 is not this bridge.
      K.slab([[ax+nx,az+nz],[bx+nx,bz+nz],[bx-nx,bz-nz],[ax-nx,az-nz]],y,
        {mat:0x8e8c86,under:0xa4a69f,thick:.65});
      for(const sg of [-1,1]){
        const A=[ax+nx*sg,az+nz*sg],B=[bx+nx*sg,bz+nz*sg];
        // A footway joining this side leaves a gap: split the rail into the
        // stretches that stay farther than gap.r from gap.p.
        let spans=[[0,1]];
        if(gap&&gap.side===sg){
          const dx=B[0]-A[0],dz=B[1]-A[1],t=((gap.p[0]-A[0])*dx+(gap.p[1]-A[1])*dz)/(L*L);
          const off=Math.hypot(A[0]+dx*t-gap.p[0],A[1]+dz*t-gap.p[1]);
          if(off<gap.r){const h=Math.sqrt(gap.r*gap.r-off*off)/L;
            spans=[[0,Math.min(1,t-h)],[Math.max(0,t+h),1]].filter(([u,v])=>v-u>.02);}
        }
        for(const [u,v] of spans){
          const a=[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u],b=[A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v],l=L*(v-u);
          for(const yy of [y+.5,y+1])entryTubeWorld([a[0],yy,a[1]],[b[0],yy,b[1]],.065,0x767d77);
          for(let k=0;k<=l;k+=2)entryTubeWorld([a[0]+(b[0]-a[0])*k/l,y,a[1]+(b[1]-a[1])*k/l],
            [a[0]+(b[0]-a[0])*k/l,y+1,a[1]+(b[1]-a[1])*k/l],.065,0x767d77);
          K.phys.addWall(...a,...b,y,y+1,.05,'centralcity');
        }
      }
      for (let k = 6; k < L - 3; k += 12) K.cyl({ x: ax + (bx - ax) * k / L, z: az + (bz - az) * k / L, y: 0, r: 0.3, h: y - .65, mat: 0xa9aaa4, seg: 12 });
      // Night: an open deck gets no room light, so the bridge went black. One low lamp per ~20 m on the centreline.
      for (let n = Math.max(1, Math.round(L / 20)), j = 0; j < n; j++) K.streetLight?.(ax + (bx - ax) * (j + .5) / n, y + 3, az + (bz - az) * (j + .5) / n, .3);
    }
  };
  bridge([[-136.4, 6.9], [-159, 15], [-172.6, 19.6]], 6.4, YR + 0.01, { side: 1, p: [-159.16, 14.99], r: 3.6 });
  bridge([[-177.3, 54.9], [-170.4, 75.3]]);

  // ---- footbridge OSM 1185035515 (footway, layer 2, bridge, 2.5 m).
  // Its outline is the separate building part 1185035514 (height 9 m), a U
  // that wraps the west ramp (1185035517, part 1185035516). Both ends sit at
  // roof level: the tower-parking bridge above (y9) and the terminal roof
  // deck. So it is a y9 walkway, not a ground stair.
  {
    const pts = [[-159.16, 14.99], [-160.3, 12.05], [-165.18, -1.26], [-141.31, -10.15], P(-20.6, 8.45), P(-17.7, 8.45)];
    // OSM's last leg crosses the north roof deck (S -18..-9, T>7) to the main
    // deck. That deck is walkable, so the bridge stops at its S=-18 edge, where
    // the parapet has a matching doorway (T 7.2..9.7, centred on T 8.45).
    const w = 2.5, y = YR + 0.012, hw = w / 2;
    const dir = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
    // Start inside the tower bridge deck so the two decks overlap seamlessly.
    const d0 = dir(pts[0], pts[1]); pts[0] = [pts[0][0] + d0[0] * 2.6, pts[0][1] + d0[1] * 2.6];
    const side = sg => pts.map((p, i) => {
      const a = dir(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), b = dir(pts[Math.min(i, pts.length - 2)], pts[Math.min(i + 1, pts.length - 1)]);
      const na = [-a[1], a[0]], nb = [-b[1], b[0]], m = [na[0] + nb[0], na[1] + nb[1]], ml = Math.hypot(...m);
      const k = hw / Math.max(.35, (m[0] * na[0] + m[1] * na[1]) / ml);
      return [p[0] + m[0] / ml * k * sg, p[1] + m[1] / ml * k * sg];
    });
    const L = side(1), Rr = side(-1);
    for (let i = 0; i < pts.length - 1; i++) {
      K.slab([L[i], L[i + 1], Rr[i + 1], Rr[i]], y, { mat: 0x9c9890, under: 0xb4b2ab, thick: .45 });
      for (const s of [L, Rr]) {
        const a = s[i], b = s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        // Open joint onto the tower bridge: no side rail on the first 1.2 m.
        const u0 = i === 0 ? Math.min(.9, 1.2 / l) : 0;
        const A = [a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0];
        for (const yy of [y + .55, y + 1.1]) entryTubeWorld([A[0], yy, A[1]], [b[0], yy, b[1]], .05, 0x767d77);
        const ll = l * (1 - u0);
        for (let k = 0; k <= ll; k += 1.6) entryTubeWorld([A[0] + (b[0] - A[0]) * k / ll, y, A[1] + (b[1] - A[1]) * k / ll],
          [A[0] + (b[0] - A[0]) * k / ll, y + 1.1, A[1] + (b[1] - A[1]) * k / ll], .045, 0x767d77);
        K.box({ x: (A[0] + b[0]) / 2, z: (A[1] + b[1]) / 2, y: y, w: .12, d: ll, h: .18, rotY: Math.atan2(b[0] - A[0], b[1] - A[1]), mat: 0x8a877f, solid: false });
        K.phys.addWall(...A, ...b, y, y + 1.1, .06, 'centralcity');
      }
    }
    // Piers: on open ground only, clear of every road and of the terminal itself.
    const roads = K.osm.roads.filter(r => r.id !== 1185035515 && r.hw !== 'footway' && r.hw !== 'corridor');
    const segD = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]); };
    const clear = p => !K.pointInPoly(p[0], p[1], TERM) && roads.every(r => r.pts.every((q, j) => j === 0 || segD(p, r.pts[j - 1], q) > (r.width || 5) / 2 + 1.2));
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 2; k <= l - 1; k += 1) {
        const p = [a[0] + (b[0] - a[0]) * k / l, a[1] + (b[1] - a[1]) * k / l];
        if (!clear(p)) continue;
        K.cyl({ x: p[0], z: p[1], y: 0, r: .28, h: y - .45, mat: 0xa9aaa4, seg: 12 });
        k += 8;
      }
    }
    // Night: the open footbridge gets no room light; one low lamp per ~20 m on the centreline.
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l > 5) for (let n = Math.max(1, Math.round(l / 20)), j = 0; j < n; j++) K.streetLight?.(a[0] + (b[0] - a[0]) * (j + .5) / n, y + 3, a[1] + (b[1] - a[1]) * (j + .5) / n, .3);
    }
    K.zone({ name: '센트럴시티 보행 육교', floor: 'R', sub: '타워주차장 연결교 ↔ 터미널 옥상', poly: [...L, ...Rr.slice().reverse()], y0: y - .3, y1: y + 3, priority: 2 });
  }

  // The arcade and the dome share a continuous shopping floor.
  if (ROUND) onGardenDatum(cafeDatum,()=>buildFamilleAtrium(K, {
    round:ROUND, exteriorEntry:Boolean(cafeDatum), entryTubeWorld, cafeDatum, wallB1:M.wallB1, ceiling:M.ceil,
    P, mouthWest:P(sE9(atriumWestT)-.02,atriumWestT), gardenCorner:P(sE9(32.8)-.02,32.8)
  }));

  const reserveDatum=cafeDatum;
  // Esri World Imagery z19 (447107,203148): keep the south road, curb and
  // western parking. The hotel shadow hides the exact planting line. Estimate
  // the short walk and planted beds from the street photo and Starbucks' own
  // Korea_Famille_Park_9.jpg, not from the edge of the 5m terrain cells.
  const reserveRim=ROUND && [...ROUND.slice(12),...ROUND.slice(0,3)];
  const tie=[[-70,215],[-71,216],[-71,221],[-70,230],[-65,235],[-60,240],
             [-54,240],[-49,240],[-45,240],[-35,235]];
  const reserveApron=reserveRim && reserveDatum ? [...reserveRim,tie[9],[-40,240],...tie.slice(0,9).reverse()] : null;
  if(reserveApron){
    const cafe=reserveDatum+9.6;
    const mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
    const finish=(x,z)=>{
      const t=Math.min(1,Math.max(0,(Math.hypot(x+47.05,z-214.45)-18)/6));
      return Math.max(relief(x,z),cafe+(surveyElevation(x,z)-cafe)*t);
    };
    const walk=reserveRim.map((a,i)=>{
      const b=tie[i];
      return mix(a,b,2.8/Math.hypot(b[0]-a[0],b[1]-a[1]));
    });
    // The café door and the public sidewalk are at different datums here;
    // keep the grade continuous rather than forcing steps in reverse.
    walk[7]=[-46.2,233.65]; walk[8]=[-41.65,232.85];
    const paving={tex:'ccPlazaGranite',color:0xd1ceca,scale:[2.5,2.5]};
    const lot={tex:'asphalt',color:0xe0dfdb,scale:[5,5]};
    // The Sapyeong-daero photograph shows pink jointed stone and a
    // distinct coping, not a raw soil edge. Avoid changing the grade here:
    // in the model the sidewalk is higher than the café threshold.
    K.texture('ccReserveRoseStone',256,96,(g,w,h)=>{
      const tone=['#9e8172','#a88c7c','#a18678','#ae8f81'];
      g.fillStyle='#7a6259';g.fillRect(0,0,w,h);
      for(let i=0;i<4;i++){
        g.fillStyle=tone[i];g.fillRect(i*64+1,2,62,92);
        for(let j=0;j<112;j++){
          const x=i*64+3+((j*23+i*11)%57),y=4+((j*43+i*19)%86);
          g.fillStyle=j%4?'rgba(70,49,41,.16)':'rgba(255,231,215,.21)';
          g.fillRect(x,y,j%9===0?2:1,1);
        }
      }
    },[2.55,.55]);
    const reserveStone={tex:'ccReserveRoseStone',color:0xd9beb3};
    K.withTerrainSurface(finish,()=>{
      const deck=(poly,mat)=>K.slab(poly,.075,{mat,thick:.26,edge:false,under:0x938b7f});
      for(let i=1;i<reserveRim.length;i++){
        const a=reserveRim[i-1],b=reserveRim[i],c=walk[i],d=walk[i-1];
        const u=tie[i-1],v=tie[i];
        deck([a,b,c,d],paving);
        deck([d,c,v,u],i===8||i===5?paving:lot);
        K.wall(...v,...u,-.45,.075,{mat:0x82786a,thick:.075,solid:false});
        if(i!==8&&i!==5)K.wall(...d,...c,.075,.15,{mat:0xaca79e,thick:.14,solid:false});
        if(![2,4,6,7,9].includes(i))continue;
        const along=(s,t)=>mix(mix(d,c,s),mix(u,v,s),t);
        const bed=(s,t)=>[along(s,.04),along(1-s,.04),along(1-s,t),along(s,t)];
        // The apron climbs over two metres per metre in the walking frame, so
        // the beds' side walls would rise under a walker crossing them and push
        // it off the paving into the pit. Keep the bed top walkable instead.
        // Leave a narrow asphalt margin next to the existing marked stalls.
        K.prism(bed(.015,.79),.035,.52,{mat:reserveStone,top:0xb69b8a,solid:false});
        K.prism(bed(.012,.80),.475,.537,{mat:0x9b7e72,top:0xb69b8a,solid:false});
        K.phys.addSurface(bed(.015,.79),.52,{tag:'centralcity'});
        K.prism(bed(.055,.74),.515,.57,{mat:0x526040,solid:false});
        const [x,z]=along(i%2?.37:.62,.41);
        K.tree(x,z,{y:.55,h:[5.6,4.8,6.1][i%3],kind:'zelkova'});
        for(let j=0;j<5;j++){
          const [x,z]=along(.14+j*.18,.22);
          K.dome({x,z,y:.56,rx:.47,rz:.41,ry:.39+.07*Math.sin(3*i+j),hemi:true,seg:10,rings:4,mat:[0x415932,0x556936,0x475932][j%3],solid:false});
        }
      }
      // Close the last triangular cell at sidewalk elevation, without
      // filling beyond the roadway or leaving the lower windows exposed.
      deck([tie[8],[-40,240],tie[9]],{tex:'sidewalk',color:0xe7ded0,scale:[2,2]});
      for(const i of [0,reserveRim.length-1]){
        const a=reserveRim[i],b=tie[i];
        K.wall(...a,...b,-12,.83,{mat:'ccFamBuffBrick',thick:.18});
        K.wall(...a,...b,.83,.91,{mat:0x626762,thick:.24,solid:false});
        // The last bed's top is only .3 below the coping, and the paving falls
        // away across this wall in the walking frame: keep it a full barrier.
        K.phys.addWall(...a,...b,.83,1.8,.12,'centralcity');
      }
    });
    // The apron is level in the world, but the ground under it drops into the
    // café pit. Close the space beneath it where the headroom runs out, so the
    // lower floor's rear door does not lead up through the ground to the road.
    {
      const apronAt=([x,z])=>finish(x,z)-relief(x,z)+.075;
      const south=[...tie.slice(0,9),[-40,240],tie[9]];
      const toward=[...reserveRim.slice(0,9),mix(reserveRim[8],reserveRim[9],.5),reserveRim[9]];
      const foot=[];
      for(let i=1;i<south.length;i++){
        const n=Math.max(1,Math.ceil(Math.hypot(south[i][0]-south[i-1][0],south[i][1]-south[i-1][1])/.4));
        for(let j=i===1?0:1;j<=n;j++){
          const p=mix(south[i-1],south[i],j/n),r=mix(toward[i-1],toward[i],j/n);
          let q=r;
          for(let k=0;k<=1;k+=.01){const c=mix(p,r,k);if(apronAt(c)>=2.6){q=c;break;}}
          foot.push(q);
        }
      }
      for(let i=1;i<foot.length;i++){
        // The apron climbs steeply in this frame: keep the top within a step
        // of the apron a body's width either side, so walkers above pass.
        const p=foot[i-1],q=foot[i],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;
        const nx=-(q[1]-p[1])/l*.6,nz=(q[0]-p[0])/l*.6;
        const at=[p,q,mix(p,q,.5)],near=at.flatMap(c=>[c,[c[0]+nx,c[1]+nz],[c[0]-nx,c[1]-nz]]);
        const top=Math.min(Math.min(...near.map(apronAt))+.35,Math.min(...at.map(apronAt))-.3);
        if(top>.75)K.wall(...p,...q,-.4,top,{mat:0x938b7f,thick:.2});
      }
      // The lower floor's rear door now sits about ten metres under the café
      // paving, with nothing behind it but the buried pit. Brick it up just
      // outside the glass, across the door and its two side bays, up to the
      // paving's underside.
      K.wall(-45.85,231.39,-40.73,230.25,-.4,9.4,{mat:'ccFamBuffBrick',thick:.24});
    }
    // Terminate directly against the north edge of OSM footway 1481658411.
    K.hpoly(paving,[tie[7],tie[8],[-45.1,241],[-49,242.6]],.079,true);
  }

  // ================================================================= 호남선 버스 주차장 (yard) + 데크 주차장 (1173096805)
  {
    K.hpoly(M.asphalt, YARD, 0.012, true);
    // Aerial: dense light-roofed coach rows west of the car deck, and a nose-in row at its east edge.
    // Geometry stays inside the claimed yard; eastern noses stop short of the circulation lane.
    let k=0;
    for(const [t,s0,s1,face] of [[-85,71,148,F.E],[-65,74,148,F.W],[-25.8,53,146,F.W]]) {
      for(let ss=s0;ss<s1;ss+=3.65) {
        if(t>-30&&ss<64)continue; // Keep the deck stair/elevator approach clear.
        if(!RECT(ss-1.4,t-6.25,ss+1.4,t+6.25).every(q=>K.pointInPoly(...q,YARD))) continue;
        for(const ds of [-1.65,1.65]) lbox(ss+ds,t,0.10,12.7,0.025,0.006,0xe7e5d8,{solid:false});
        lbox(ss,t+6.3,3.4,0.1,0.025,0.006,0xe7e5d8,{solid:false});
        if(k++%7===3) continue;
        coach(ss,t,face,k,'회송');
      }
    }
    // Clear central approach and south turning space; aerial shows paved service circulation.
    for(let ss=49;ss<146;ss+=10) lbox(ss,-93,3.6,0.12,0.026,0.006,0xd7c66b,{solid:false});
    // Night light for the open yard: masts on the west edge, floods on the car deck's outer faces.
    for(let ss=48;ss<146;ss+=19) yardLamp(ss,-93.8-.0293*(ss-40.9),[[0,1]]);
    // The deck outline is not parallel to the local axes: each arm root follows its face (0.12 m outside the outline, on the wall face).
    for(const ss of [57,76,95,114]) yardLamp(ss,-62.63-.02025*(ss-48.49)-.12,[[0,-1]],{h:8.5,post:false,reach:.9});
    for(const t of [-37,-55]) yardLamp(119.59+.01141*(t+64.07)+.12,t,[[1,0]],{h:8.5,post:false,reach:.9});
    for(const t of [-40,-56]) yardLamp(48.49+.02107*(t+62.63)-.12,t,[[-1,0]],{h:8.5,post:false,reach:.9});
    yardLamp(148.8,-46,[[-1,0]]); // south turning space, between the two row ends
    K.zone({ name: '호남선 버스 주차장', floor: '1F', sub: '고속버스 대기 주차 · 회차로', poly: YARD, y0: -0.5, y1: 4.2, priority: 0 });
  }
  if (DECK) {
    const yM = 4.5, yT = YR;
    const DH = { m: [], t: [] };
    // stairs + elevator at the north-east corner, ramp mid→top along the west side
    const dsA = 52, dt = -31; // local s,t (inside deck: s 48.5..120, t -64..-27.5)
    flight(dsA, dsA + 7.5, dt, 0, yM, null); flight(dsA + 7.5, dsA, dt - 2.6, yM, yT, null);
    DH.m.push(RECT(dsA - 0.2, dt - 1.2, dsA + 7.5, dt + 1.2)); DH.t.push(RECT(dsA - 0.2, dt - 3.8, dsA + 7.5, dt - 1.4));
    const rampA = P(70, -60.5), rampB = P(102, -60.5);
    K.ramp(rampA[0], rampA[1], rampB[0], rampB[1], { w: 5, ya: yM, yb: yT, mat: 0xa9a7a0, railMat: 0xb0aca4 });
    DH.t.push(RECT(69.5, -63.2, 102, -57.8));
    const [ex, ez] = P(56, -36); K.elevator({ name: '버스주차장 데크 엘리베이터', x: ex, z: ez, rotY: F.S, w: 2, d: 2, floors: [{ label: '1F', y: 0, name: '버스 대기 주차장' }, { label: '2F', y: yM, name: '데크 주차장' }, { label: 'R', y: yT, name: '옥상 데크 · 타워주차장 연결' }] });
    const eh = RECT(54.9, -37.1, 57.1, -34.9); DH.m.push(eh); DH.t.push(eh);
    K.slab(DECK, yM, { mat: 0xa9a7a0, under: { tex: 'concrete', color: 0x9a968f }, holes: DH.m, thick: 0.4 });
    K.slab(DECK, yT, { mat: 0xa9a7a0, under: { tex: 'concrete', color: 0x9a968f }, holes: DH.t, thick: 0.4 });
    for(const y of [yM,yT]) K.polyWalls(DECK,y,y+1.05,{mat:0xcbd0c9,thick:0.25,openings:y===yT?[{x:-170.4,z:75.3,w:8,y0:y,y1:y+1.1}]:[]});
    // Guards at floor level around the stair and ramp openings; the end where people step on or off stays open.
    for(const [y,s0,t0,s1,t1] of [
      [yM,51.8,-32.2,59.5,-32.2],[yM,51.8,-29.8,59.5,-29.8],[yM,51.8,-32.2,51.8,-29.8],
      [yT,51.8,-34.8,59.5,-34.8],[yT,51.8,-32.4,59.5,-32.4],[yT,59.5,-34.8,59.5,-32.4],
      [yT,69.5,-57.8,102,-57.8],[yT,69.5,-63.2,102,-63.2],[yT,69.5,-63.2,69.5,-57.8]
    ]) lwall(s0,t0,s1,t1,y,y+1.05,{mat:0xcbd0c9,thick:0.1});
    for(let i=0;i<DECK.length;i++) {const a=DECK[i],b=DECK[(i+1)%DECK.length];for(const y of [yM,yT])K.wall(a[0],a[1],b[0],b[1],y-0.6,y,{mat:0xd0d2ca,thick:0.3,solid:false});}
    for (let s = 50.5; s < 120; s += 8.5) for (const t of [-35, -55]) { lcyl(s, t, 0, 0.4, yM - 0.4, 0xc8c4bc); lcyl(s, t, yM, 0.4, yT - yM - 0.4, 0xc8c4bc); }
    // Aerial: four longitudinal stall rows, 2.5 x 5 m; the two paired rows face a 6 m central aisle.
    // Preserve the bridge, stairs, lift and west ramp. Stalls behind the ramp are omitted.
    const deckRows = [[-60.5,F.W],[-55.5,F.E],[-44.5,F.W],[-39.5,F.E]];
    for(const y of [yM,yT]) {
      const voids = y === yM ? DH.m : DH.t;
      // Paint aisles first, then stall lines above them so no road overlay erases the markings.
      lbox(84,-50,67,6,y+0.006,0.004,0x8e8c86,{solid:false});
      lbox(86,-32.2,60,5.4,y+0.006,0.004,0x8e8c86,{solid:false});
      lbox(64,-46,5.5,31,y+0.006,0.004,0x8e8c86,{solid:false});
      lbox(114,-46,5.5,31,y+0.006,0.004,0x8e8c86,{solid:false});
      const slots=[];
      for(let ss=51.5;ss<111;ss+=2.5) for(const [t,rot] of deckRows) {
        const corners=RECT(ss-1.25,t-2.5,ss+1.25,t+2.5);
        if(!corners.every(q=>K.pointInPoly(...q,DECK)))continue;
        if(ss>60&&ss<68)continue;
        if(ss<60&&t>-41)continue; // north stair/lift landing
        if(ss<58&&t<-51)continue; // clear the tower bridge landing and its turning area
        if(t<-58&&ss>67&&ss<105)continue; // west ramp and its approach
        if(corners.some(q=>voids.some(h=>K.pointInPoly(...q,h))))continue;
        for(const ds of [-1.25,1.25])lbox(ss+ds,t,0.09,5,y+0.018,0.005,0xffffff,{solid:false});
        lbox(ss,t+(rot===F.W?2.5:-2.5),2.5,0.09,y+0.018,0.005,0xffffff,{solid:false});
        slots.push({s:ss,t,rot});
      }
      // Fourteen cars per deck, eleven in the northern half, sampled without randomness in the total.
      const north=slots.filter(q=>q.s<85), south=slots.filter(q=>q.s>=85);
      const occupied=[];
      for(const [pool,count] of [[north,11],[south,3]])for(let i=0;i<Math.min(count,pool.length);i++)occupied.push(pool[Math.floor(i*pool.length/count)]);
      for(const [i,q] of occupied.entries()) {const [x,z]=P(q.s,q.t);K.vehicle({x,z,y,rotY:q.rot,kind:'car',color:[0xf2f1ec,0xc7ccce,0x3f4445,0xa7aba8][i%4]});}
    }
    for (const [s, t] of [[90, -27.4], [90, -64.2]]) lsign(['센트럴시티 버스주차장', 'P  데크 주차장'], s, t, yM - 0.45, 8, 0.8, t > -40 ? 'E' : 'W', { bg: '#1d3557', fg: '#fff' });
    K.zone({ name: '버스주차장 데크', floor: '2F', sub: '승용차 주차 · 데크 2층', poly: DECK, y0: yM - 0.3, y1: yT - 0.4, priority: 2 });
    K.zone({ name: '버스주차장 데크', floor: 'R', sub: '옥상 데크 주차 · 타워주차장 연결교', poly: DECK, y0: yT - 0.3, y1: yT + 5, priority: 2 });
    K.zone({ name: '버스주차장 데크 하부', floor: '1F', sub: '고속버스 회송 · 대기', poly: DECK, y0: -0.5, y1: yM - 0.4, priority: 1 });
  }
  // ================================================================= 타워주차장 (601356623): 1F · 2F · 옥상, helix ramp at the east end
  if (TOWER) {
    const y2 = 4.5, y3 = YR;
    const hx = -163.2, hz = 36.6, rIn = 3.0, rOut = 7.0, rMid = 5.0;
    const circ = (r, n = 20) => Array.from({ length: n }, (_, i) => [hx + Math.cos(i / n * PI * 2) * r, hz + Math.sin(i / n * PI * 2) * r]);
    const hHole = circ(rOut + 0.05);
    const TH = { m: [hHole], t: [hHole] };
    // helix: θ = π at each deck level (exit toward the deck, west); 2 turns over 9 m
    const N = 48;
    for (let i = 0; i < N; i++) {
      const a0 = PI + i / N * 4 * PI, a1 = PI + (i + 1) / N * 4 * PI;
      const ya = i / N * y3, yb = (i + 1) / N * y3;
      // Straight 15-degree pieces leave wedge gaps on the outer half of the turn. Each piece runs on along its chord,
      // at its own slope, until neighbours meet at the outer edge; the foot and the roof landing keep their ends.
      const hax = hx + Math.cos(a0) * rMid, haz = hz + Math.sin(a0) * rMid, hbx = hx + Math.cos(a1) * rMid, hbz = hz + Math.sin(a1) * rMid;
      const hL = Math.hypot(hbx - hax, hbz - haz), hux = (hbx - hax) / hL, huz = (hbz - haz) / hL, he = 1.95 * Math.tan(2 * PI / N) + 0.02;
      const he0 = i ? he : 0, he1 = i < N - 1 ? he : 0, hk = (yb - ya) / hL;
      K.ramp(hax - hux * he0, haz - huz * he0, hbx + hux * he1, hbz + huz * he1, { w: 3.9, ya: ya - hk * he0, yb: yb + hk * he1, rails: false, mat: { tex: 'concrete', color: 0x9e9a92 } });
      const pa = [hx + Math.cos(a0) * rOut, hz + Math.sin(a0) * rOut], pb = [hx + Math.cos(a1) * rOut, hz + Math.sin(a1) * rOut];
      if (i < 24) { // outer wall once, full height, with openings at the 3 levels where the ramp meets the decks
        const am = (a0 + a1) / 2, nearExit = Math.cos(am) < -0.96;
        const ops = nearExit ? [0, y2, y3].map(y => ({ at: 1.1, w: 2.2, y0: y, y1: y + 2.4 })) : [];
        K.wall(pb[0], pb[1], pa[0], pa[1], 0, y3 + 1.1, { mat: { tex: 'ccLouver' }, mat2: 0xc8c4bc, thick: 0.25, openings: ops });
      }
    }
    K.cyl({ x: hx, z: hz, y: 0, r: rIn, h: y3 + 1.2, mat: 0xc8c4bc, seg: 16 });
    // Roof level: the top ramp lands on the south half of the mouth only; guard its end and the north half (void over the 2F turn).
    K.wall(hx - rOut, hz, hx - rIn, hz, y3, y3 + 1.05, { mat: 0xd8d5cc, thick: 0.1 });
    K.wall(hx - rOut, hz, hx + Math.cos(PI + PI / 12) * rOut, hz + Math.sin(PI + PI / 12) * rOut, y3, y3 + 1.05, { mat: 0xd8d5cc, thick: 0.1 });
    // stairs + elevator at the west end
    K.stairs(-229, 55, -221.5, 55, { w: 2, ya: 0, yb: y2 }); K.stairs(-221.5, 57.6, -229, 57.6, { w: 2, ya: y2, yb: y3 });
    TH.m.push([[-229.2, 53.9], [-221.5, 53.9], [-221.5, 56.1], [-229.2, 56.1]]); TH.t.push([[-229.2, 56.5], [-221.5, 56.5], [-221.5, 58.7], [-229.2, 58.7]]);
    K.elevator({ name: '타워주차장 엘리베이터', x: -216, z: 54, rotY: PI / 2, w: 2, d: 2, floors: [{ label: '1F', y: 0, name: '주차장 입구' }, { label: '2F', y: y2, name: '주차 2층' }, { label: 'R', y: y3, name: '옥상 · 센트럴시티 옥상 연결교' }] });
    const teh = [[-217.1, 52.9], [-214.9, 52.9], [-214.9, 55.1], [-217.1, 55.1]]; TH.m.push(teh); TH.t.push(teh);
    K.slab(TOWER, y2, { mat: 0xa9a7a0, under: { tex: 'concrete', color: 0x9a968f }, holes: TH.m, thick: 0.4 });
    K.slab(TOWER, y3, { mat: 0xa9a7a0, under: { tex: 'concrete', color: 0x9a968f }, holes: TH.t, thick: 0.4 });
    K.hpoly(0xa9a7a0, TOWER, 0.015, true);
    // Guards at floor level around the two stair openings; the top of each flight stays open.
    for(const [y,x0,z0,x1,z1] of [
      [y2,-229.2,53.9,-221.5,53.9],[y2,-229.2,56.1,-221.5,56.1],[y2,-229.2,53.9,-229.2,56.1],
      [y3,-229.2,56.5,-221.5,56.5],[y3,-229.2,58.7,-221.5,58.7],[y3,-221.5,56.5,-221.5,58.7]
    ]) K.wall(x0,z0,x1,z1,y,y+1.05,{mat:0xd8d5cc,thick:0.1});
    // facade: louvre spandrels + parapets (ground level open toward the yard road)
    for (let i = 0; i < TOWER.length; i++) {
      const a = TOWER[i], b = TOWER[(i + 1) % TOWER.length];
      if (Math.hypot(a[0] - hx, a[1] - hz) < rOut + 1.5 && Math.hypot(b[0] - hx, b[1] - hz) < rOut + 1.5) continue;
      for(const y of [y2,y3]) {
        const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ops=[];
        if(y===y3) for(const [x,z] of [[-172.6,19.6],[-177.3,54.9]]) {
          const at=((x-a[0])*dx+(z-a[1])*dz)/L,d=Math.abs((x-a[0])*dz-(z-a[1])*dx)/L;
          if(d<2&&at>-4&&at<L+4)ops.push({at,w:8,y0:y,y1:y+1.2});
        }
        K.wall(a[0],a[1],b[0],b[1],y,y+1.1,{mat:0xd8d5cc,mat2:0xd8d5cc,thick:y===y3?0.45:0.25,openings:ops});
        K.wall(a[0],a[1],b[0],b[1],y-0.7,y,{mat:0xc8c4bc,thick:0.3,solid:false});
      }
      K.wall(a[0], a[1], b[0], b[1], y2 + 2.6, y3 - 1.0, { mat: { tex: 'ccLouver' }, thick: 0.08, solid: false });
    }
    // Complete the pale curb around the rounded east end as well as the west semicircle.
    for(let i=0;i<TOWER.length;i++) {
      const a=TOWER[i],b=TOWER[(i+1)%TOWER.length];
      if(Math.hypot(a[0]-hx,a[1]-hz)<rOut+1.5&&Math.hypot(b[0]-hx,b[1]-hz)<rOut+1.5)
        K.wall(a[0],a[1],b[0],b[1],y3,y3+1.1,{mat:0xd8d5cc,thick:0.45});
    }
    // columns + cars
    const bb = K.polyBBox(TOWER), towerCols = [];
    for (let x = bb[0] + 4; x < bb[2] - 2; x += 8.4) for (let z = bb[1] + 3; z < bb[3] - 2; z += 8.4) {
      if (!K.pointInPoly(x, z, TOWER) || Math.hypot(x - hx, z - hz) < rOut + 1) continue;
      K.cyl({ x, z, y: 0, r: 0.38, h: y2 - 0.4, mat: 0xc8c4bc, seg: 8 }); K.cyl({ x, z, y: y2, r: 0.38, h: y3 - y2 - 0.4, mat: 0xc8c4bc, seg: 8 }); towerCols.push([x, z]);
    }
    // Aerial roof rows follow the long axis of the parking structure (not the world grid).
    const pr=Math.atan2(0.336,0.942),pc=Math.cos(pr),ps=Math.sin(pr);
    const park=(u,v)=>[-232+pc*u+ps*v,54-ps*u+pc*v];
    let towerSlot=0;
    for(const y of [0,y2,y3]) for(let u=2;u<54;u+=2.7) for(const v of [-5.2,5.2]) {
      const [x,z]=park(u,v);
      if(![[-1.4,-2.6],[1.4,-2.6],[1.4,2.6],[-1.4,2.6]].every(([du,dv])=>K.pointInPoly(...park(u+du,v+dv),TOWER)))continue;
      if(Math.hypot(x-hx,z-hz)<rOut+4||(x>-231&&x<-213&&z>51&&z<60))continue;
      for(const du of [-1.3,1.3]){const [lx,lz]=park(u+du,v);K.box({x:lx,z:lz,y:y+0.018,w:0.09,d:4.9,h:0.005,rotY:pr,mat:0xefeee6,solid:false});}
      // A stall with a 1F/2F column standing in it keeps its lines but no car (the colour is still drawn, so later cars keep theirs).
      if((towerSlot++*7)%20<11){
        const color=[0xecece7,0xbfc2c1,0x343838,0x666e72][Math.floor(rnd()*4)];
        if(y<y3&&towerCols.some(([cx,cz])=>Math.abs((cx-x)*pc-(cz-z)*ps)<1.4&&Math.abs((cx-x)*ps+(cz-z)*pc)<2.8))continue;
        K.vehicle({x,z,y,rotY:pr+(v<0?PI:0),kind:'car',color});
      }
    }
    // OSM 1185035520 (layer 2 roof road) paint
    const rr = [[-166, 29], [-180, 34], [-184, 36], [-177, 56]];
    for (let i = 0; i < rr.length - 1; i++) { const a = rr[i], b = rr[i + 1]; K.box({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, y: y3 + 0.01, w: 5.5, d: Math.hypot(b[0] - a[0], b[1] - a[1]) + 4, h: 0.01, rotY: Math.atan2(b[0] - a[0], b[1] - a[1]), mat: 0x8e8c86, solid: false }); }
    // signs
    sign(['타워주차장', 'P  센트럴시티 · 신세계 · JW'], { x: -200, z: 24.6, y: 7.2, w: 9, h: 1.8, rotY: Math.atan2(-0.33, -0.94) + PI, bg: '#1d3557', fg: '#ffffff', twoSided: true });
    sign(['주차장 입구', '센트럴시티'], { x: -192, z: 62, y: 3.2, w: 4, h: 1.0, rotY: Math.atan2(0.336, 0.942), bg: '#1d3557', fg: '#fff', twoSided: true });
    K.zone({ name: '타워주차장', floor: '1F', sub: '주차장 입구 · 나선형 램프', poly: TOWER, y0: -0.5, y1: y2 - 0.4, priority: 2 });
    K.zone({ name: '타워주차장', floor: '2F', sub: '승용차 주차', poly: TOWER, y0: y2 - 0.4, y1: y3 - 0.4, priority: 2 });
    K.zone({ name: '타워주차장', floor: 'R', sub: '옥상 주차 · 센트럴시티 옥상/데크 연결교', poly: TOWER, y0: y3 - 0.4, y1: y3 + 5, priority: 2 });
  }

  // ================================================================= Round 8 — 파미에 주차장 / 반포천 복개주차장
  {
    // No amenity:parking polygon exists here in this OSM extract. The aerial gives
    // this conservative apron; primary roads, cycleway and sidewalks remain city-owned.
    // All spaces/cars are tested against their full road widths and building footprints.
    const LOT=[[-153,239],[-71,207],[-64,224],[-51,234],[-35,233],[-19,225],[-5,238],
      [-32,255],[-65,270],[-83,291],[-114,305],[-127,309],[-140,282],[-153,261],[-160,247]];
    const roadSurface={tex:'asphalt',color:0xe0dfdb,scale:[5,5]};
    // The lot surface leaves subway exit 4's stair well open (station.js exitSpecs '4': s -.1..15, v +-2.8).
    K.hpoly(roadSurface,LOT,.008,true,[[[-129.12,252.52],[-142.56,259.39],[-145.1,254.4],[-131.67,247.53]]]);
    const segDistance=(q,a,b)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz;
      const u=den?Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/den)):0;
      return Math.hypot(q[0]-a[0]-u*dx,q[1]-a[1]-u*dz);
    };
    const groundRoads=K.osm.roads.filter(r=>!r.tunnel&&!r.bridge&&r.layer<=0&&r.hw!=='corridor'&&!String(r.level||'').startsWith('-'));
    const nearbyRoads=groundRoads.filter(r=>r.pts.some(p=>p[0]>-240&&p[0]<100&&p[1]>175&&p[1]<365));
    const nearRoad=(q,pad=.7)=>nearbyRoads.some(r=>r.pts.slice(1).some((b,i)=>segDistance(q,r.pts[i],b)<r.width/2+pad));
    const nearbyBuildings=K.osm.buildings.filter(b=>b.poly.some(p=>p[0]>-180&&p[0]<30&&p[1]>185&&p[1]<325));
    const line=(a,b,w,y,mat)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),nx=-dz/d*w/2,nz=dx/d*w/2;
      K.quad(mat,[[a[0]+nx,y,a[1]+nz],[b[0]+nx,y,b[1]+nz],[b[0]-nx,y,b[1]-nz],[a[0]-nx,y,a[1]-nz]],[0,1,0]);
    };
    // Replace both claimed service ways over their ENTIRE OSM paths, not just the lot.
    // Way 1262591320 is mapped straight through subway exit 4. The lane and its edge lines stop at that
    // exit's housing and side aprons (station.js exitSpecs '4': s -.12..15.4, v +-5.05), so the stair well stays open.
    const exit4=[[-128.07,254.53],[-141.89,261.57],[-146.48,252.58],[-132.67,245.52]];
    for(const id of [816395056,1262591320]){
      const road=K.osm.roads.find(r=>r.id===id);if(!road)continue;
      for(let i=1;i<road.pts.length;i++){
        const a0=road.pts[i-1],b0=road.pts[i],d=Math.hypot(b0[0]-a0[0],b0[1]-a0[1]),nx=-(b0[1]-a0[1])/d,nz=(b0[0]-a0[0])/d;
        const at=u=>[a0[0]+(b0[0]-a0[0])*u,a0[1]+(b0[1]-a0[1])*u],n=id===1262591320?Math.ceil(d/.25):1;
        const cut=u=>n>1&&[-1,0,1].some(side=>{const q=at(u);return K.pointInPoly(q[0]+nx*road.width/2*side,q[1]+nz*road.width/2*side,exit4);});
        for(let k=0,from=0;k<n;k++){
          if(cut((k+.5)/n)){from=k+1;continue;}
          if(k<n-1&&!cut((k+1.5)/n))continue;
          const a=at(from/n),b=at((k+1)/n);from=k+1;
          line(a,b,road.width,.037,roadSurface);
          for(const side of [-1,1])line([a[0]+nx*(road.width/2-.15)*side,a[1]+nz*(road.width/2-.15)*side],
            [b[0]+nx*(road.width/2-.15)*side,b[1]+nz*(road.width/2-.15)*side],.09,.044,0xe5d9b3);
        }
      }
    }
    // Inferred short entrance spur: stops at the building-side pedestrian apron.
    line(P(248,-55),P(209,-55),7,.036,roadSurface);
    for(const t of [-58.15,-51.85])line(P(247,t),P(211,t),.10,.045,0xf1ede2);
    lfloorText('입구 ↑',234,-56.6,.049,2.6,2.1,'S',{fg:'#ffffff'});
    lfloorText('출구 ↓',234,-53.4,.049,2.6,2.1,'N',{fg:'#ffffff'});
    // A clear crossing follows the retained public sidewalk; barriers stand north of it.
    for(let t=-58;t<-52;t+=.9)lbox(240.2,t,.46,.55,.055,.005,0xf3f2e8,{solid:false});
    const rearWalkSegments=[[P(206.5,-33),[-69,230]],[[-69,230],[-47,235]],[[-47,235],[-47,230.4]]];
    const slots=[];
    for(const [row,s] of [216.5,221.5,232.5,237.5,253.5,258.5,274.5,279.5].entries()){
      for(let t=-110;t<=40;t+=2.5){
        if(s<250&&Math.abs(t+55)<6.1)continue; // gate lanes, booth and pedestrian gate
        if(s>226&&s<235&&t>-53&&t<-43.5)continue; // booth canopy / directory / mirror
        if(s<224&&t>-86&&t<-77)continue; // direct 4 m rear-door walking link
        const points=[];for(const ds of [-2.5,0,2.5])for(const dt of [-1.25,0,1.25])points.push(P(s+ds,t+dt));
        if(!points.every(q=>K.pointInPoly(...q,LOT)))continue;
        if(points.some(q=>nearRoad(q)||nearbyBuildings.some(b=>K.pointInPoly(...q,b.poly))))continue;
        if(points.some(q=>rearWalkSegments.some(([a,b])=>segDistance(q,a,b)<1.5)))continue;
        // Leave the other parking spaces at their original deterministic indices.
        // Do not stripe the short steep bank west of the café as a parking space.
        const steepReturn=reserveApron && s<224 && t>=-25 && t<=-15 &&
          points.some(q=>Math.abs(relief(...q)-relief(...P(s,t)))>.6);
        if(steepReturn || (reserveApron && points.some(q=>K.pointInPoly(...q,reserveApron)))){
          slots.push(null);
          continue;
        }
        for(const dt of [-1.25,1.25])lbox(s,t+dt,5,.10,.024,.005,0xf4f3ec,{solid:false});
        lbox(s+(row%2?2.5:-2.5),t,.1,2.5,.024,.005,0xf4f3ec,{solid:false});
        // Wheel stops and small stall numbers remain even in empty spaces.
        const stopS=s+(row%2?1.85:-1.85);
        lbox(stopS,t,.16,1.4,.03,.1,0x30352f,{solid:false});
        for(const dt of [-.45,.45])lbox(stopS,t+dt,.18,.24,.131,.006,0xe8bc54,{solid:false});
        slots.push({s,t,rot:row%2?F.S:F.N});
      }
    }
    // Deterministic exact occupancy, approximately 70%; no random cars in drive aisles.
    const occupied=Math.round(slots.length*.7),chosen=new Set();
    for(let k=0;k<occupied;k++)chosen.add(Math.floor((k+.5)*slots.length/occupied));
    slots.forEach((q,i)=>{
      if(!q || !chosen.has(i))return;const[x,z]=P(q.s,q.t);
      // On a street page the lot's north edge lies on the surveyed bank: a stall steeper than a parking grade keeps its lines but no car.
      const bank=[];for(const ds of [-2.2,0,2.2])for(const dt of [-1,0,1])bank.push(relief(...P(q.s+ds,q.t+dt)));
      if(Math.max(...bank)-Math.min(...bank)>.6)return;
      K.vehicle({x,z,y:.025,rotY:q.rot,kind:'car',color:[0xeeeae2,0x292d30,0xbec5c6,0x4f5961,0xe6e5e0,0x383f49,0x88776b][i%7]});
    });
    // Two accessible spaces on the north apron; a hatched transfer strip stays empty.
    for(const t of [-72,-67.8]){
      lbox(211.1,t,5,3.3,.026,.006,0x28567b,{solid:false});
      for(const dt of [-1.65,1.65])lbox(211.1,t+dt,5,.11,.035,.006,0xf0f0e8,{solid:false});
      for(const ds of [-2.5,2.5])lbox(211.1+ds,t,.11,3.3,.035,.006,0xf0f0e8,{solid:false});
      lfloorText('장애인 전용',211.1,t,.045,2.8,1.6,'N',{fg:'#ffffff'});
    }
    for(let s=209;s<213.5;s+=.7)lbox(s,-69.9,.1,.9,.04,.006,0xeeeeda,{solid:false});
    // Green translucent barrel canopy and white parking office from photo16.
    const boothS=228,boothT=-49.5;
    lbox(boothS,boothT,3.5,2.5,.03,2.6,0xdeddd3,{top:0xa8aaa2});
    for(const t of [boothT-1.26,boothT+1.26]){
      lbox(boothS,t,2.75,.035,1.05,1.1,0x253a38,{solid:false});
      for(const s of [boothS-.8,boothS+.8])lbox(s,t,.06,.05,1.02,1.16,0xd1d6cc,{solid:false});
    }
    lsign('주차 안내',boothS-1.78,boothT,2.1,2.2,.35,'N',{bg:'#314f44',fg:'#ffffff'});
    const canopyY=s=>3.3+.55*Math.sin((s-225.5)/5*PI);
    for(let i=0;i<12;i++){
      const a=225.5+i*5/12,b=225.5+(i+1)*5/12,at=(s,t)=>{const[x,z]=P(s,t);return[x,canopyY(s),z];};
      K.quad({tex:'glass',color:0x6eaea1},[at(a,-51.3),at(b,-51.3),at(b,-47.7),at(a,-47.7)],[0,1,0]);
      for(const t of [-51.3,-47.7])entryTube([a,t,canopyY(a)],[b,t,canopyY(b)],.08,0x2d544b);
    }
    for(const s of [225.5,230.5])for(const t of [-51.3,-47.7])lcyl(s,t,0,.07,3.3,0x294b43);
    lbox(228,-49.5,1.1,.9,2.65,.62,0xc3c6bb,{solid:false});
    lsign(['파미에 주차장','반포천 복개주차장','5분당 550원'],226.2,-47.4,1.65,2.1,1.3,'S',{bg:'#25332c',fg:'#f4ead3',twoSided:true});
    lcyl(226.2,-47.4,0,.075,1.2,0x37453b);
    lbox(232,-45,.32,1.1,0,3.6,0x25382e);
    lsign(['↑','반포천 공영주차장','(파미에)','← 사평대로 방향 출구'],232.18,-45,2.05,1.02,2.6,'S',{bg:'#25382e',fg:'#f0efe5'});
    for(const t of [-58.5,-51.5])for(const s of [235.5,237.5]){
      lcyl(s,t,0,.08,.85,0xc86942);lcyl(s,t,.56,.083,.12,0xe1e0d1,{solid:false});
    }
    const mirror=P(230.8,-45.5);
    K.cyl({x:mirror[0],z:mirror[1],y:0,r:.055,h:2.5,mat:0x6e746a,seg:8});
    K.dome({x:mirror[0],z:mirror[1],y:2.55,rx:.42,ry:.42,rz:.13,hemi:false,seg:16,rings:8,mat:0xb66d3e});
    K.dome({x:mirror[0],z:mirror[1]+.05,y:2.55,rx:.36,ry:.36,rz:.13,hemi:false,seg:16,rings:8,mat:0xafc3bc});
    // Open entrance barrier / closed exit barrier, each confined to its vehicle lane.
    for(const [t,open] of [[-58,true],[-55,false]]){
      lbox(229,t,.55,.45,0,1.05,0xd8d8c9);
      if(open)entryTube([229,t,1.05],[229,t+1.05,3.75],.09,0xeeeade);
      else{
        lbox(229,t+1.35,.10,2.7,1.04,.12,0xe9e8dd,{solid:false});
        for(let dt=.25;dt<2.7;dt+=.55)lbox(229,t+dt,.12,.22,1.04,.13,0xc54738,{solid:false});
      }
      lbox(230.7,t,.4,.32,0,1.05,0x343e38);
      lsign('정산',230.9,t,.8,.28,.16,'S',{bg:'#1c2526',fg:'#e7dbb7'});
    }
    // Preserve an unobstructed walking route from the lot along the south facade.
    const walkMat={tex:'sidewalk',color:0xe7ded0,scale:[2,2]};
    // Outside the facade, the paving and its collision surface follow the
    // open parking lot all the way under the level canopy.
    K.withTerrainSurface(relief,()=>{
      K.slab(RECT(204.6,-97,208.2,-33),.06,{mat:walkMat,thick:.08,ceil:false});
      K.slab(RECT(207,-83,227.4,-79),.06,{mat:walkMat,thick:.08,ceil:false});
      for(const [a,b] of rearWalkSegments){
        line(a,b,2.2,.06,walkMat);
      }
    });
    lsign(['파미에스테이션 ↑','지하철 · 센트럴시티'],217,-80.8,2.2,3.1,.8,'S',{bg:'#324c42',fg:'#ffffff',twoSided:true});
    lcyl(217,-80.8,0,.065,1.8,0x344c40);
    lsign('파미에스테이션',204.45,-81,3.45,5.3,.55,'S',{bg:'#2f493d',fg:'#fff9e8'});
    // Spring the gallery from the actual slanted brick wall, rather than
    // running the glazing on an unrelated rectangular slab. The far end of
    // the old canopy climbed the bank beyond the last public entrance.
    onGardenDatum(cafeDatum,()=>{
      // End at the southwest entrance before the rising bank reaches the
      // underside of the eave, leaving standing clearance across the walk.
      const first=-81.5,last=-35,bays=16,sections=12,span=4.35;
      const green=0x29463e,bead=0x638173,glazing={tex:'glass',color:0x91b8ac};
      const strip={tex:'emit',color:0xffe2ae};
      const profile=(u,t)=>[sE9(t)+.12+u*span,t,4.56+.76*Math.sin(PI*u)];
      const xyz=([s,t,y])=>{const [x,z]=P(s,t);return [x,y,z];};
      const station=i=>first+(last-first)*i/bays;
      for(let j=0;j<sections;j++){
        const a=j/sections,b=(j+1)/sections;
        const top=[profile(a,first),profile(b,first),profile(b,last),profile(a,last)];
        const points=top.map(xyz);
        const n=new K.THREE.Triangle(...points.slice(0,3).map(v=>new K.THREE.Vector3(...v))).getNormal(new K.THREE.Vector3());
        if(n.y<0)n.negate();
        K.quad(glazing,points,n.toArray());
        K.phys.addCeiling(top.map(([s,t])=>P(s,t)),top[0][2],{heights:top.map(p=>p[2])});
        for(let i=0;i<=bays;i++){
          const t=station(i);
          beam(profile(a,t),profile(b,t),i%4===0?.095:.048,i%4===0?green:bead);
        }
      }
      for(const u of [0,.25,.5,.75,1])beam(profile(u,first),profile(u,last),u===0||u===1?.17:.046,green);
      // A folded gutter, its shadow line and the underside light follow the
      // same eave. Short triangular knees seat the main ribs on the posts.
      for(const [offset,h,w,mat] of [[0,4.39,.17,green],[.075,4.50,.065,bead],[-.08,4.32,.048,strip]]){
        const end=t=>[sE9(t)+.12+span+offset,t,h];
        beam(end(first),end(last),w,mat);
      }
      for(let i=0;i<=bays;i+=4){
        const t=station(i),s=profile(1,t)[0];
        const foot=.06+relief(...P(s,t))-cafeDatum;
        lcyl(s,t,foot,.09,4.42-foot,green);
        lcyl(s,t,foot,.16,.21,green,{solid:false});
        beam([s,t,3.74],profile(.79,t),.077,green);
        for(const dir of [-1,1])if(i+dir>=0&&i+dir<=bays)
          beam([s,t,3.72],[sE9(t+dir*.86)+.12+span,t+dir*.86,4.4],.067,green);
      }
      // The rear night photo shows downturned shades and a hedge between
      // the covered path and the car park. Leave entrances and crossings open.
      for(let i=0;i<bays;i++){
        const t=station(i+.5),s=profile(.38,t)[0];
        lcyl(s,t,3.97,.017,profile(.38,t)[2]-3.97,green,{solid:false,seg:6});
        lcyl(s,t,3.9,.098,.13,green,{solid:false});
        lcyl(s,t,3.84,.25,.065,green,{solid:false});
        lcyl(s,t,3.807,.215,.035,strip,{solid:false});
      }
      for(const [from,to] of [[-77,-73],[-70,-64],[-62,-57],[-51,-47],[-44,-39]]){
        const count=Math.ceil((to-from)/1.2);
        for(let k=0;k<count;k++){
          const t=from+(to-from)*(k+.5)/count,s=sE9(t)+3.92;
          const foot=relief(...P(s,t))-cafeDatum, length=(to-from)/count;
          lbox(s,t,.58,length,foot-.55,1.02,0x957463);
          lbox(s,t,.62,length,foot+.46,.08,0xc5ad90,{solid:false});
          lbox(s,t,.53,length,foot+.53,.43+.045*(k%2),{tex:'grass',color:0x729461},{solid:false});
        }
      }
      for(const t of [-77.75,-72.4,-67.2,-62,-57.2,-51.45,-46.4,-41.2,-36]){
        const s=sE9(t)+.36;
        lbox(s,t,.28,.36,2.83,.15,green,{solid:false});
        lbox(s,t,.23,.28,2.76,.075,strip,{solid:false});
      }
    });
    // Stone planters, pine and lamps: leave door/gate approaches and public paths clear.
    for(const [s,t] of [[209.4,-92],[209.4,-62],[209.4,-42],[225,-45]]){
      lbox(s,t,1.2,5.5,.02,.45,{tex:'ccStone',color:0xe5d9bd});
      lbox(s,t,1.05,5.25,.47,.48,0x536849,{solid:false});
      K.tree(...P(s,t),{y:.5,h:5.8,kind:'pine'});
    }
    for(const [s,t] of [[225,-90],[225,-72],[225,-38],[230,-17],[268,-94],[268,-69],[246,6.5],[250,22]]){
      const q=P(s,t);if(nearRoad(q,.7)||(reserveApron && K.pointInPoly(...q,reserveApron)))continue;
      lcyl(s,t,0,.09,6.4,0x525b56);
      entryTube([s,t,6.1],[s,t+1.4,6.4],.07,0x525b56);
      lbox(s,t+1.4,.45,.8,6.32,.14,0x35463b,{solid:false});
      lbox(s,t+1.4,.36,.65,6.30,.025,{tex:'emit',color:0xffe4ae},{solid:false});
      {const [hx,hz]=P(s,t+1.4);K.streetLight?.(hx,6.3,hz);} // a drawn head lights nothing at night until it is registered
    }
    // Night: the posts above stand on the lot's edges only, so the inner aisles were black. More posts, about 20 m apart,
    // stand on stall dividers (between parked cars) at least 1.5 m clear of the drive lanes and the public walk.
    for(const [s,t] of [[225,-106.25],[256,-101.25],[253.5,-78.75],[256,-61.25],[248.5,-41.25],[249.5,-26.25],[266,-23.75],
      [251,3.75],[251.5,18.75],[277,-61.25],[273,-41.25],[235,-13.75],
      [235,-98.75],[210,-96.25],[212,-88.75]]){ // the last three: west corner of the lot, on both sides of the drive lane past subway exit 4
      const q=P(s,t);
      if(!K.pointInPoly(...q,LOT)||(reserveApron && K.pointInPoly(...q,reserveApron))||nearRoad(q,.7)||rearWalkSegments.some(([a,b])=>segDistance(q,a,b)<1.5))continue;
      lcyl(s,t,0,.09,6.4,0x525b56);
      entryTube([s,t,6.1],[s,t+1.4,6.4],.07,0x525b56);
      lbox(s,t+1.4,.45,.8,6.32,.14,0x35463b,{solid:false});
      lbox(s,t+1.4,.36,.65,6.30,.025,{tex:'emit',color:0xffe4ae},{solid:false});
      {const [hx,hz]=P(s,t+1.4);K.streetLight?.(hx,6.3,hz);}
    }
    // Street pages: the café forecourt roofs the buried ground north of its tie line. Stop the zone there,
    // or gen_meta reads that sealed pit as four "outside" doors and interior walkers reload into it.
    // Interior pages (no forecourt): run the zone up to 0.4 m inside the rotunda's glass from its west to its
    // south-east side, so the walk to the rear door never leaves a zone and never writes a '#/street' address.
    const rimIn=ROUND&&[...ROUND.slice(13),...ROUND.slice(0,4)].map(([x,z])=>[-47.05+(x+47.05)*.975,214.45+(z-214.45)*.975]);
    const lotZone=reserveApron?[LOT[0],LOT[1],...tie.slice(1,9),[-40,240],tie[9],...LOT.slice(5)]
      :rimIn?[LOT[0],LOT[1],...rimIn,...LOT.slice(5)]:LOT;
    K.zone({name:'파미에 주차장',floor:'1F',sub:'반포천 복개주차장 · 파미에스테이션 후문',poly:lotZone,y0:-.2,y1:5,priority:3});
    K.spawn({name:'파미에 주차장 · 후문 보행로',x:P(218,-81)[0],z:P(218,-81)[1],y:.06,yaw:R});
  }

  // ================================================================= zones
  lzone(-22.5, -1, 151, 39.5, { name: '센트럴시티터미널 (호남선)', floor: '1F', sub: '대합실 · 무인발권기 · 승차홈', y0: -0.5, y1: HALL_CROWN, priority: 2 });
  lzone(-12, -18, 151, 6, { name: '호남선 승차홈', floor: '1F', sub: '광주 · 전주 · 목포 · 여수 · 순천', y0: -0.5, y1: C1, priority: 3 });
  // Use the actual 1F perimeter. A rectangular zone extended past the solid
  // shop wall and generated a blue street door under the garden terrace.
  const southGroundWing = clipHalf(F1POLY, ([x,z]) => 151 - (x-OX)*AX - (z-OZ)*AZ);
  K.zone({ poly:southGroundWing, name: '파미에스테이션 · 하차장', floor: '1F', sub: '파미에스테이션 1층 매장 · 하차장', y0: familleY-.1, y1: C1, priority: 2 });
  lzone(151, -99, 205, 39, { name: '파미에스테이션 2F', floor: '2F', sub: '하프커피 · 카츠8 · 이비티 피자 · 케르반 · 소이연남', y0: C1, y1: C2, priority: 2 });
  lzone(-22.5, -1, 151, 39.5, { name: '센트럴시티 지하 연결통로', floor: 'B1', sub: '신세계백화점 · 메가박스 · 지하철 연결', y0: YB1 - 0.5, y1: CB, priority: 2 });
  K.zone({ poly: B1POLY.filter((p, i) => i >= 6 && i <= 16).concat([P(151, 38.5)]), name: '센트럴시티 남측 연결통로', floor: 'B1', sub: '메가박스 입구 · 지하철 7호선 · 1층 파미에스테이션', y0: YB1 - 0.5, y1: CB, priority: 2 });
  lzone(168.4, -89, 177.4, -10, { name: '센트럴시티 남측 연결통로', floor: 'B1', sub: '지하철 7호선 · 파미에스테이션', y0: YB1 - 0.5, y1: CB, priority: 3 });
  lzone(163, -94, 168.2, -26, { name: '호남선 하차장', floor: '1F', sub: '도착 · 택시 승강장 · 지하철 방면', y0: -0.5, y1: 4.4, priority: 3 });

  // ================================================================= spawns
  // yaw: facing local +s (south-ish) = R+π, -s = R, +t (east) = R+3π/2, -t (west) = R+π/2
  const YAW = { S: R + PI, N: R, E: R + 1.5 * PI, W: R + PI / 2 };
  const sp = (name, s, t, y, face, arrivalFloor) => { const [x, z] = P(s, t); K.spawn({ name, x, y, z, yaw: YAW[face], arrivalFloor }); };
  sp('센트럴시티 정문 (신반포로)', -30, 19.5, 0, 'S');
  sp('호남선 대합실 · 동상 벤치', 33, 22, 0, 'W');
  sp('호남선 승차홈 (8번)', bays.find(b => b.p === 8).s, 4.6, Y1 + 0.12, 'W');
  sp('호남선 지하 연결통로 (B1)', 7, 25, YB1, 'S');
  // Public aisle in front of the first row of dessert islands, facing the display.
  {
    const [x,z]=BP(1215,543),[lookX,lookZ]=BP(1243.5,559.5);
    K.spawn({name:'디저트 아일랜드 앞',destinationId:'sweet-park',aliases:['디저트 매대'],
      place:'centralcity',floor:'B1',mapDestination:true,x,y:YB1,z,yaw:Math.atan2(x-lookX,z-lookZ)});
  }
  // Customer positions are in the same 1823 × 1367 operator guide as the cells.
  // Aim across the counter perpendicular to its edge, including offset arrivals in narrow aisles.
  for(const cell of B1_CELLS){
    if(!cell.arrival)continue;
    const [u,v]=cell.arrival,[left,top,right,bottom]=cell.rect_display;
    const [lookU,lookV]=cell.lookAt||{
      N:[u,top+2],S:[u,bottom-2],W:[left+2,v],E:[right-2,v]
    }[cell.front];
    const [x,z]=BP(u,v),[lookX,lookZ]=BP(lookU,lookV);
    K.spawn({name:cell.name,aliases:cell.aliases,pitchDeg:cell.pitchDeg,place:'centralcity',floor:'B1',
      mapDestination:true,x,y:YB1,z,yaw:Math.atan2(x-lookX,z-lookZ)});
  }
  {
    // Start on the public approach to the Food Hall's wood portal, not in
    // the restaurant or on the upper Famille terrace.
    const [x,z]=HP(1369,331.5),[lookX,lookZ]=HP(1420,331.5);
    K.spawn({name:'하우스 오브 신세계 푸드홀 입구',destinationId:'house-of-shinsegae',
      aliases:['하우스 오브 신세계','하우스오브신세계','하우스 오브 신세계 푸드홀','House of Shinsegae'],
      place:'centralcity',floor:'B1',mapDestination:true,x,y:YB1,z,pitchDeg:-5,yaw:Math.atan2(x-lookX,z-lookZ)});
  }
  {const [x,z]=courtP(-1.3,7.6);K.spawn({name:'하우스 오브 신세계 · B1 라운지',x,z,y:foodLevel,yaw:courtR+PI/2,pitchDeg:16});}
  sp('호남선 대합실 · B1 연결', 124.5, 28.5, 0, 'N', '1F');
  sp('지하철 7호선 연결통로 (B1)', 173.4, -28, YB1, 'S');
  sp('파미에스테이션 1층 · 호호식당', 175.9, 14.1, familleY, 'S');
  sp('호남선 하차장 · 택시 승강장', 167.5, -50, 0.15, 'N');
  sp('파미에스테이션 중층 식당가', 192.1, -21, Y2, 'W');
  K.spawn({ name: '센트럴시티 ↔ 고투몰 연결통로 (B1)', x: -140.9, y: YB1, z: -34.6, yaw: Math.atan2(18.2, 40.5) + PI });
  hallR20(K);
  const upperLanding=hosUpperR20(K,foodLevel,gateWine);
  // The B1 plan puts the door beside Miga Hotpot and Ice Cream Society, facing
  // the lounge. Fit the car inside the marked bay, clear of Miga's frontage.
  const [cabS,markerT]=HPst(1544,459),cabT=markerT-.74;
  const [cabX,cabZ]=P(cabS,cabT);
  const basement={label:'B1',y:foodLevel,name:'푸드홀'};
  const basementLanding=K.elevator({name:upperLanding.name,x:cabX,z:cabZ,rotY:F.W,
    w:1.4,d:1.8,topH:2.75,mat:0x635246,doorMat:0x51453c,floors:[basement]});
  K.slab(RECT(cabS-.7,cabT-.9,cabS+.7,cabT+.9),foodLevel+2.83,{mat:0x706355,under:0xe1d6c1,walk:false,thick:.08});
  lsign('하우스 오브 신세계',cabS,cabT-.99,foodLevel+2.7,1.35,.19,'W',{bg:'#4c4036',fg:'#fff3dc'});
  // The upper and basement guides use separate world registrations. Keep their
  // floor-specific map pins and call buttons, but open the same four-stop car.
  const car={...upperLanding,floors:[{...basement,dx:cabX-upperLanding.x,dz:cabZ-upperLanding.z},...upperLanding.floors]};
  for(const landing of [upperLanding,basementLanding]){
    const call=K._.interactables.find(it=>it.elevator===landing);
    call.elevator=car;
    call.y=landing.floors[0].y;
    for(const floor of landing.floors.slice(1))K.interact({...call,y:floor.y});
  }
  sp('센트럴시티 옥상 주차장', 70, 16, YR, 'S');
}

// Nov 22 walk, 1376–84. Beside the restaurant lifts the glazed grid opens
// onto a directory. Turn left along the oak passage, then right before the
// service door. Both ends are labelled 1M. The grade is a model registration
// correction between the existing floors, not another flight of stairs.
// Since the House re-level (Dec 15) its 1M stands at 4.5 (hosUpperR20 YM): the
// correction is 0.9 m over the 26 m strip (3.4%). The soffit height keeps the
// House end under the L hall floor above it (underside 6.86).
const houseMezzJoin={s:-17.5,west:11.91,east:13.08};
// House 1F and 1M floor heights (hosUpperR20), shared with the court trim of the B1 lounge.
const HOS_Y1=1.05,HOS_YM=4.5;
function houseMezzPassage(K,{P,RECT,R,lbox,lwall,lsign,tube}){
  const {s,west,east}=houseMezzJoin,cs=Math.cos(R),sn=Math.sin(R);
  // Project the House lift apron origin into the parallel central hall axes.
  const [x0,z0]=P(0,0),end=(4-x0)*sn+(137-z0)*cs+s,dt=(4-x0)*cs-(137-z0)*sn;
  const a=dt+west,b=dt+east,mid=(a+b)/2,start=42.95,left=40.85;
  const low=3.6,high=4.5,head=2.34,rise=high-low;
  const oak={tex:'ccMezzOak',gloss:.28},plaster=0xf4eee1,trim=0x3c3028;
  K.texture(oak.tex,256,256,(g,w,h)=>{
    g.fillStyle='#bf996c';g.fillRect(0,0,w,h);
    const colors=['#e1c398','#dcb78c','#edcda3','#e7c69a','#e4c098'];
    for(let i=0;i<8;i++)for(let j=-1;j<2;j++){
      g.fillStyle=colors[(3*i+j+1)%colors.length];
      g.fillRect((i*53)%128+j*128,i*32,127.5,31.4);
    }
  },[3.5,1.55]);
  const light={tex:'emit',color:0xfff6da},decor={solid:false};
  const zone=poly=>K.zone({name:'하우스 오브 신세계 연결통로',floor:'1M',sub:'중층 식당가 · 신세계 안 피부과',
    poly,y0:low,y1:low+head,shop:false,priority:14});
  // Open bronze-framed leaves and a recessed ceiling alongside the lift.
  lbox(39.51,16.53,2.62,1.9,6.27,.1,0x302f2c,decor);
  for(const i of [38.76,39.64])lbox(i,16.53,.62,.8,6.245,.025,light,decor);
  lwall(left,15.59,left,17.5,low,6.35,{mat:plaster,thick:.10,openings:[{at:.95,w:1.52,y1:5.94}]});
  for(const t of [15.79,17.29]){
    lbox(left,t,.1,.055,low,2.36,trim,decor);
    lbox(left+.38,t,.75,.016,low,2.29,'glass',decor);
    for(const ds of [.26,.51,.74])lbox(left+ds,t,.03,.03,low,2.31,trim,decor);
    for(let i=0;i<=7;i++)lbox(left+.38,t,.76,.035,low+i*.327,.028,trim,decor);
  }
  lbox(left,16.54,.11,1.56,5.91,.06,trim,decor);
  lsign(['HOUSE OF SHINSEGAE','ART & LIFE'],left-.065,16.54,6.105,1.46,.26,'N',{bg:'#95774e',fg:'#fff9ea',pxPerM:220});
  lsign(['← 화장실','TOILET'],40.75,15.36,5.01,.36,.19,'N',{bg:null,fg:'#272520',pxPerM:260});
  const turn=RECT(left,17.5,start,b),vestibule=RECT(left,15.6,start,17.5);
  K.slab(turn,low,{mat:oak,uvRot:R,thick:.25});
  K.hpoly(oak,vestibule,low+.012,true,null,R);
  for(const [side,t] of [[left+.05,b],[start-.05,a]]){
    lbox(side,(17.5+t)/2,.05,t-17.5,low,.105,0xfff9ec,decor);
    lbox(side,(17.5+t)/2,.055,t-17.5,low+head-.035,.035,trim,decor);
  }
  for(const poly of [vestibule,turn]){
    zone(poly);
    K.slab(poly,low+head+.07,{under:plaster,walk:false,thick:.07});
  }
  for(const part of [[left,17.5,left,b],[left,b,start,b],[start,15.55,start,a]])
    lwall(...part,low,low+head,{mat:plaster,thick:.06});
  lsign(['HOUSE OF SHINSEGAE','메자닌 분더샵','신세계갤러리','자이푸르 러그','트웰브 강남','신세계 안 피부과'],
    start-.04,16.55,5.02,1.3,.93,'N',{bg:null,fg:'#282829',bold:false,pxPerM:210});
  lbox(41.57,b-.05,.92,.035,low,2.07,0xfdf9ef,decor);
  lbox(41.92,b-.08,.035,.04,4.51,.14,0x5e5c55,decor);
  for(let t=16.6;t<b;t+=2.15)lbox(41.9,t,.12,.12,low+head-.02,.02,light,decor);
  // The strip runs between the hotel flank above and the 1F passage.
  // Its walls and soffit follow the floor so neither neighbouring route is sealed.
  const poly=RECT(start,a,end,b),A=P(start,mid),grade=rise/(end-start);
  K.ramp(...A,...P(end,mid),{w:b-a,ya:low,yb:high,rails:false,mat:oak,under:plaster});
  K.phys.withHeightOffset((x,z)=>((x-A[0])*sn+(z-A[1])*cs)*grade,()=>{
    zone(poly);
    K.phys.addCeiling(poly,low-.25);
    K.phys.addCeiling(poly,low+head);
    for(const t of [a+.055,b-.055])K.phys.addWall(...P(start,t),...P(end,t),low,low+head,.015,'centralcity');
  });
  const point=(i,h)=>[poly[i][0],(i===0||i===3?low:high)+h,poly[i][1]];
  K.quad(plaster,poly.map((_,i)=>point(i,head)),[0,-1,0]);
  for(const [i,j,side] of [[0,1,1],[3,2,-1]]){
    // Line the face just inside the adjacent balcony parapet.
    const face=[point(i,0),point(j,0),point(j,head),point(i,head)]
      .map(([x,y,z])=>[x+cs*.055*side,y,z-sn*.055*side]);
    for(const n of [side,-side])K.quad(plaster,face,[n*cs,0,-n*sn]);
    const t=(side===1?a:b)+side*.075;
    for(const [h,mat] of [[.09,0xfff9ec],[head-.035,trim]])
      tube([start,t,low+h],[end,t,high+h],.05,mat);
  }
  for(let i=start+1;i<end;i+=2.3)lbox(i,mid,.1,.1,low+(i-start)*grade+head-.024,.023,light,decor);
  for(const t of [a,b]){
    lbox(start,t,.09,.115,low,head,plaster,decor);
    lbox(end,t,.11,.13,high,head,trim,decor);
  }
  lbox(end,mid,.11,b-a,high+head-.07,.08,trim,decor);
  lsign('중층 식당가',end+.065,mid,high+head-.115,b-a,.18,'S',{bg:'#43332c',fg:'#fff6df'});
  lsign('신세계 안 피부과  →',end-.065,mid,high+head-.115,b-a,.18,'N',{bg:'#43332c',fg:'#fff6df'});
}

// Round20 cc1f: the public hall is the ground floor of JW, not the Honam strip.
// W=(-46,43.1), a=SSE, e=ENE. P=W+19a is the GATE 3 portal.
function hallR20(K) {
  const PI=Math.PI,R=Math.atan2(.358,.934),AX=Math.sin(R),AZ=Math.cos(R),EX=AZ,EZ=-AX;
  const P=(s,t)=>[-46+(s+19)*AX+t*EX,43.1+(s+19)*AZ+t*EZ];
  const RECT=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
  const F={S:R,N:R+PI,E:R+PI/2,W:R-PI/2};
  const lbox=(s,t,ds,dt,y,h,mat,o={})=>{const[x,z]=P(s,t);K.box({x,z,w:dt,d:ds,y,h,rotY:R,mat,...o});};
  const lwall=(a,b,c,d,y0,y1,o={})=>K.wall(...P(a,b),...P(c,d),y0,y1,o);
  const lsign=(text,s,t,y,w,h,face,o={})=>{const[x,z]=P(s,t);K.sign(text,{x,z,y,w,h,rotY:F[face],pxPerM:110,...o});};
  // The hall's gate and Starbucks are the two landmarks visible in the
  // November 2026 walk. Draw their own text immediately: the shared sign
  // atlas may still be pending when a visitor first arrives in this area.
  const hallLandmarkName=(key,text,s,t,y,w,h,face)=>{
    const tex=K.texture(`cc_hall_${key}`,512,128,(g,tw,th)=>{
      g.clearRect(0,0,tw,th);g.fillStyle='#ddf6ff';g.textAlign='center';g.textBaseline='middle';
      g.font='600 78px Arial, sans-serif';g.fillText(text,tw/2,th/2,tw*.95);
    },[1,1],{transparent:true});
    const mat=K.material(`cc_hall_${key}_lit`,new K.THREE.MeshBasicMaterial({map:K.T.surface(tex).tex,transparent:true,alphaTest:.3}));
    const [x,z]=P(s,t),r=F[face],nx=Math.sin(r),nz=Math.cos(r),ux=Math.cos(r),uz=-Math.sin(r);
    const cx=x+nx*.02,cz=z+nz*.02,dx=ux*w/2,dz=uz*w/2;
    K.quad(mat,[[cx-dx,y-h/2,cz-dz],[cx+dx,y-h/2,cz+dz],[cx+dx,y+h/2,cz+dz],[cx-dx,y+h/2,cz-dz]],[nx,0,nz]);
  };
  const lcyl=(s,t,y,r,h,mat,o={})=>{const[x,z]=P(s,t);K.cyl({x,z,y,r,h,mat,seg:20,...o});};
  const lperson=(s,t,y,o={})=>K.person(...(()=>{const[x,z]=P(s,t);return[x,y,z];})(),o);
  const zone=(name,floor,a,b,c,d,y0,y1,sub,priority=12)=>K.zone({name,floor,poly:RECT(a,b,c,d),y0,y1,sub,priority});
  const slab=(a,b,c,d,y,opts={})=>K.slab(RECT(a,b,c,d),y,{mat:{tex:'marble',color:0xe9e8e4,gloss:.7},thick:.22,...opts});
  const face=(mat,points,twoSided=false)=>{
    const a=new K.THREE.Vector3(...points[1]).sub(new K.THREE.Vector3(...points[0]));
    const b=new K.THREE.Vector3(...points[2]).sub(new K.THREE.Vector3(...points[0]));
    const n=a.cross(b).normalize().toArray();K.quad(mat,points,n);
    if(twoSided)K.quad(mat,points,n.map(v=>-v));
  };
  const tube=(a,b,width=.04,mat=0xa48e6c)=>{
    const pa=P(a[0],a[1]),pb=P(b[0],b[1]);
    if(!K.areaMayKeep(Math.min(pa[0],pb[0])-width,Math.min(pa[1],pb[1])-width,Math.max(pa[0],pb[0])+width,Math.max(pa[1],pb[1])+width,Math.min(a[2],b[2])-width,Math.max(a[2],b[2])+width))return;
    const A=new K.THREE.Vector3(pa[0],a[2],pa[1]),B=new K.THREE.Vector3(pb[0],b[2],pb[1]),D=B.clone().sub(A).normalize();
    const U=new K.THREE.Vector3(0,1,0).cross(D);if(U.lengthSq()<.01)U.set(1,0,0);else U.normalize();
    const V=D.clone().cross(U).normalize();
    const ring=C=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>C.clone().addScaledVector(U,u*width/2).addScaledVector(V,v*width/2).toArray());
    const aa=ring(A),bb=ring(B);for(let i=0;i<4;i++)face(mat,[aa[i],aa[(i+1)%4],bb[(i+1)%4],bb[i]],true);
  };
  const glassRail=(a,b,c,d,y)=>{lwall(a,b,c,d,y,y+1.05,{mat:'glass',thick:.035});tube([a,b,y+1.06],[c,d,y+1.06],.065,0xaab1ae);};
  const floorFace=(poly,mat,y=.028)=>{
    // Clip ornamental faces too: a non-colliding marble face can still hide a well.
    const clip=(poly,f)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);if(fa<=0)out.push(a);if((fa<=0)!==(fb<=0)){const k=fa/(fa-fb);out.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]);}}return out;};
    let rest=poly;for(const f of[q=>q[0]-21,q=>33-q[0],q=>q[1]-2.25,q=>8.75-q[1]]){const part=clip(rest,f);if(part.length>=3)K.hpoly(mat,part.map(q=>P(...q)),y,true);rest=clip(rest,q=>-f(q));if(rest.length<3)break;}
  };
  // Keep the dark green circle legible: the strong shared reflection washes
  // its photographed colour to grey. Its actual gloss varies with lighting.
  const marble={tex:'marble',color:0xe9e8e4,gloss:.7},green={tex:'marble',color:0x203d35,gloss:.15},rose={tex:'marble',color:0xd48a6c,gloss:.7};
  // End the cut at the conveyor landing so the deck cannot cover its first downhill step.
  const well=RECT(21,2.25,33,8.75);
  K.groundHole(well);
  slab(-15.2,-30,38,27.2,0,{holes:[well],under:false,ceil:false});
  // Finish the plaza up to the shared beam along its whole open front.
  // The main slab above already covers t >= -30.
  slab(3,-33,33,-30,0,{under:false,ceil:false});
  slab(-19.5,-3.2,0,3.2,0,{under:false,ceil:false});
  // The south-west approach is inside the terminal, not an outdoor road.
  // Continue the photographed hall flooring to the public link toward Honam;
  // without it the renderer's grey fallback ground showed through here.
  slab(37.8,-33,49,-18,0,{under:false,ceil:false});
  zone('센트럴시티 연결 통로','1F',37.8,-33,49,-18,0,3.5,'호남선 대합실 · 중앙홀');
  // 1M: five-metre clear galleries, with a genuinely open central void.
  const galleryMat={tex:'ccR20GalleryTile',gloss:.3};
  // The photographed M1F passage has a regular pale square-tile grid.
  K.texture('ccR20GalleryTile',256,256,(g,w,h)=>{g.fillStyle='#e8e3d9';g.fillRect(0,0,w,h);g.strokeStyle='#bdb7ab';g.lineWidth=1;for(let p=0;p<=256;p+=64){g.beginPath();g.moveTo(p,0);g.lineTo(p,256);g.moveTo(0,p);g.lineTo(256,p);g.stroke();}},[2.4,2.4]);
  slab(-11,-29,0,26,3.6,{mat:galleryMat,holes:[RECT(-3.7,-22,-1.3,-14.8)]});
  slab(0,12,38,26,3.6,{mat:galleryMat});
  for(const q of[[32,-12,38,2.25],[32,8.75,38,12],[33,2.25,38,8.75]])slab(...q,3.6,{mat:galleryMat});
  // A guarded edge belongs at the current mezzanine end: the existing
  // level-1M slab ends here above the 1F hall. The user's central-hall walk
  // shows a metal mezzanine guard, though these model coordinates are not a
  // survey. Keep the lift-side continuation at t>=11.5 open.
  const galleryEdge=(s0,t0,s1,t1)=>{
    lwall(s0,t0,s1,t1,3.6,4.65,{mat:'glass',thick:.035});
    tube([s0,t0,4.66],[s1,t1,4.66],.065,0xaa9467);
    const L=Math.hypot(s1-s0,t1-t0),n=Math.ceil(L/.55);
    for(let i=0;i<=n;i++){
      const f=i/n;
      lbox(s0+(s1-s0)*f,t0+(t1-t0)*f,.035,.035,3.6,1.05,0xaa9467,{solid:false});
    }
  };
  galleryEdge(32,-12,38,-12);
  galleryEdge(38,-12,38,11.5);
  // Guard the remaining exposed 1M slab edges. Keep the upward escalator
  // landing and the Shinsegae and lift-side connections open; exact positions
  // are schematic, although the user's photos show metal gallery guards.
  galleryEdge(32,-12,32,-1.64);
  galleryEdge(32,-.14,32,2.14);
  galleryEdge(32,8.75,32,11.5);
  galleryEdge(0,-5.2,0,3);
  galleryEdge(-11,-4,-11,-3.2);
  galleryEdge(-11,3.2,-11,4);
  galleryEdge(-11,26,0,26);
  galleryEdge(38,11.5,43,11.5);
  galleryEdge(43,11.5,43,17.5);
  galleryEdge(38,17.5,40.85,17.5);
  houseMezzPassage(K,{P,RECT,R,lbox,lwall,lsign,tube});
  // Leave an opening for the short descending escalator's mezzanine landing.

  galleryEdge(33,3.64,33,8.75);
  galleryEdge(32,2.14,33,2.14);
  galleryEdge(32,8.75,33,8.75);
  galleryEdge(-11,17.5,-11,26);
  galleryEdge(-5.5,-29,0,-29);
  // North bridge shares the Shinsegae 1M crossing (J5); it has no step.
  // The 1M store doorway lies between the jewellery hall and travel desk,
  // to one side of the ground-floor gate. Meet the existing gallery at s=-11.
  const storeEnd=4.65;
  K.slab([P(-19.6,storeEnd-3.2),P(-11,-3.2),P(-10.5,-3.2),
    P(-10.5,3.2),P(-11,3.2),P(-19.6,storeEnd+3.2)],3.6,
    {mat:galleryMat,under:0xeeeae2,thick:.22});
  for(const t of[-3.15,3.15])glassRail(-19.6,t+storeEnd,-11,t,3.6);
  // West gallery branch/stair above the tall 1F passage.
  K.stairs(...P(-2.5,-22),...P(-2.5,-14.8),{ya:0,yb:3.6,w:2.1,mat:marble,rails:true});
  for(const ss of[-3.7,-1.3])glassRail(ss,-22,ss,-14.8,3.6);
  glassRail(-3.7,-22,-1.3,-22,3.6);
  // 2F flight and landing: kept separate from the 3.6m mezzanine.
  slab(29,-1.55,38,3.55,7,{mat:marble});
  // The hotel ramp crosses the west edge of this landing. Keep its 4.5 m
  // opening clear while retaining the remaining guardrail on the 불가리 side.
  // The 티파니-side stub is gone: Shinsegae's 2F floor and passage wall now stand behind it, so it guarded no edge.
  // The two modeled floor slabs overlap past this guard. Stop it one metre
  // earlier so the 2F public connection is navigable without squeezing
  // against Bulgari's perpendicular side wall; the fit is not surveyed.

  glassRail(36.92,2.5,38,2.5,7);
  // The two middle flights share the hall axis and boarding line with the
  // outside mezzanine flights. Their upper ends meet the existing 2F landing.
  for (const [t, dir] of [[1.63, 'up'], [.37, 'down']]) {
    const foot = P(16.5, t), top = P(29, t);
    K.escalator(...foot, ...top, { ya: 0, yb: 7, w: 1.1, dir });
    // The 2F retail route continues along these treads to the level plaza.
    // Central City's hall on either side keeps the uphill rider in that scene
    // until the retail aisle. A descending rider keeps the store scene until
    // the plaza: reloading mid-descent loses contact with the moving belt.
    const dx = top[0] - foot[0], dz = top[1] - foot[1], length = Math.hypot(dx, dz);
    const edge = (y, offset) => [
      foot[0] + dx * y / 7 - offset * dz / length,
      foot[1] + dz * y / 7 + offset * dx / length
    ];
    // A zone has constant vertical limits. Use 1 m rises so the floor below
    // stays in the hall. Individual tread sections are not map destinations.
    for (let y = 0; y < 7; y++) {
      K.phys.addZone({
        place: 'shinsegae', name: '광장 · 백화점 2층 에스컬레이터', floor: y < 3 ? '1F' : '2F',
        sub: '센트럴시티 중앙홀 ↔ 신세계백화점 2층', priority: 13, y0: y - .05, y1: y + 1.2,
        poly: [edge(y, -.56), edge(y + 1, -.56), edge(y + 1, .56), edge(y, .56)]
      });
    }
  }
  K.escalator(...P(16.5,-.89),...P(32.4,-.89),{ya:0,yb:3.6,w:1.1,dir:'up'});
  // Opposite the short ascent, the mezzanine descends on the hall's left.
  K.escalator(...P(16.5,2.89),...P(33.6,2.89),{ya:0,yb:3.6,w:1.1,dir:'down'});
  // Four-lane Sweet Garden bank: the B1 owner leaves its approach empty.
  for(const [i,t]of [3.05,4.65,6.25,7.85].entries())K.escalator(...P(21,t),...P(33,t),
    {ya:K.LEVELS.B1,yb:0,w:1.13,dir:i<2?'up':'down',openTruss:true});
  {
    const [x,z]=P(21,5.45);
    sweetGardenSoffit(K,x,K.LEVELS.B1,z,R+PI);
    // Keep the bed under the four flights; riders and the B1 through aisle remain clear.
    const gardenBed=RECT(24.75,2.86,31.67,7.74);
    K.phys.addSurface(gardenBed,K.LEVELS.B1+.265,{tag:'centralcity'});
    K.phys.addPolyWalls(gardenBed,K.LEVELS.B1,K.LEVELS.B1+.55,.02,'centralcity');
  }
  glassRail(21,2.25,33,2.25,0);glassRail(21,8.75,33,8.75,0);glassRail(21,2.25,21,8.75,0);
  // The lower approach is only the landing, not a second basement interior.
  slab(17,2.1,21,8.9,K.LEVELS.B1,{under:false,ceil:false});
  zone('센트럴시티 중앙홀','1F',0,-33,38,26,0,3.5,'신세계 3게이트 · 스위트 가든');
  zone('센트럴시티 중층 갤러리','1M',-11,-33,38,26,3.6,6.95,'중앙홀 에스컬레이터 · 중층 식당가');
  // Join the Shinsegae mezzanine marker across the existing bridge so area
  // changes in either direction do not route the player through outdoors.
  zone('신세계 중층 연결','1M',-21,-8,-11,10,3.6,6.95,'신세계 메자닌');
  zone('신세계백화점 연결통로','1F',-19.5,-4,0,4,0,3.5,'3게이트 · 스타벅스');
  zone('센트럴시티 2층 연결','2F',29,-1.5,38,2.5,7,10,'신세계백화점 2층 · 불가리 · 티파니');
  // Keep the lift aisle between Bulgari and the restroom on its indoor route.
  zone('센트럴시티 2층 연결','2F',39.22,1.7,40.45,11.5,7,10,'중앙홀 엘리베이터 · 신세계백화점');
  for(const [floor,y0,y1] of [['1F',0,3.5],['1M',3.6,6.95]])zone('센트럴시티 중앙홀 엘리베이터',floor,38,11.5,43,17.5,y0,y1,'센트럴시티 · 신세계백화점');
  // The 2F car opens onto the department store. Keep the car and its
  // 1.2 m boarding apron in Central City; the retail aisle has its own zone.
  zone('센트럴시티 중앙홀 엘리베이터','2F',39.65,13.45,42.95,15.55,7,10,'센트럴시티 · 신세계백화점');
  // The 1F north/east shops retain the former generated fitout, now on the correct fronts.
  const shopFurnish=(y,poly,name,fn)=>{
    const opt={name:'중앙홀 매장 · '+name,floor:y?'1M':'1F',y0:y,y1:y+3.4,poly};
    let built=false;const once=()=>{if(built)return;built=true;fn();};
    K.detail(opt,once);
    // The neighbouring Shinsegae area includes the connecting 1M corridor.
    // Keep its restaurant interiors visible before the area reload; the
    // once guard avoids duplicating details when both groups are enabled.
    if(y===3.6){K._.setCurrent('shinsegae');K.detail(opt,once);K._.setCurrent('centralcity');}
  };
  const M={part:0xf0ede6};
  const BRAND = {
    '스타벅스': ['#00704a', '#ffffff'], '쉐이크쉑': ['#1b1b1b', '#ffffff'], '신한은행': ['#0046ff', '#ffffff'], '파리바게뜨': ['#14316b', '#ffffff'],
    '던킨': ['#ffffff', '#ff671f'], '아웃백 스테이크하우스': ['#4a1a10', '#f3e3c3'], '명동교자': ['#ffffff', '#b3261e'], '앤드테일 커피바': ['#1d1d1d', '#e8d8b0'],
    '리김밥': ['#ffd200', '#222222'], '소이연남': ['#f4efe6', '#1e5631'], '채선당 샤브보트': ['#2f7d32', '#ffffff'], '장터국수': ['#6b3f1d', '#ffffff'],
    '포브 FOURB': ['#f2ece0', '#3a2a1a'], '순대실록': ['#222222', '#ffffff'], '101번지 남산돈까스': ['#c62828', '#ffffff'], '르사이공': ['#0b6e4f', '#ffffff'],
    '우마이도': ['#111111', '#f5f5f5'], '스노우폭스': ['#24352c', '#ffffff'], '서대문 한옥집': ['#3e2723', '#ffecb3'], '홍대만뽀': ['#ffffff', '#111111'],
    '팔도국수 면주방': ['#8d1e1e', '#ffffff'], '더스파': ['#222222', '#f2d7b0'], '더 살롱': ['#222222', '#f2d7b0'], '더네일바': ['#f2d0d8', '#6a2a3a'],
  };
  const KIND_COL = { food: ['#7a2e22', '#fff'], cafe: ['#2d5a3d', '#fff'], store: ['#2a3a4a', '#fff'], bank: ['#1f4e9c', '#fff'], office: ['#3a3f45', '#fff'], toilet: ['#1d3557', '#fff'], flower: ['#fff', '#c2185b'], beauty: ['#222', '#f2d7b0'] };
  const SHOP_PAL = [
    { top: 0xc8a27a, leg: 0x3b2f27, chair: 0x2f5d50 }, { top: 0xeeeae2, leg: 0x2b2b2b, chair: 0x9a3b30 }, { top: 0x9a7a58, leg: 0x2a2522, chair: 0xd9a441 },
    { top: 0xb9c0c6, leg: 0x55606a, chair: 0x1f3b5a }, { top: 0xe0cfb4, leg: 0x6b4f37, chair: 0x6f7f45 }, { top: 0x3a3330, leg: 0x1b1b1b, chair: 0xc9b38a },
  ];
  const KNOWN = new Set([...Object.keys(BRAND), '화장실', '메가박스 센트럴 B1']);
  const menuFor = name => [name];
  function shop(o) {
    const { axis = 's', u0, u1, f, b, y, h = 4, name, kind = 'food', sub = null, open = false, noBack = false, seed = 1 } = o;
    if (!KNOWN.has(name)) return; // No invented tenants/category storefronts in unverified bays.

    const pt = (u, v) => axis === 's' ? [u, v] : [v, u];
    const W2 = (ua, va, ub, vb, y0, y1, oo) => { const A = pt(ua, va), B = pt(ub, vb); lwall(A[0], A[1], B[0], B[1], y0, y1, oo); };
    const face = axis === 's' ? (f > b ? 'E' : 'W') : (f > b ? 'S' : 'N');
    const dv = Math.sign(f - b), len = u1 - u0, dep = Math.abs(f - b), um = (u0 + u1) / 2;
    // The mezzanine bridge is bordered by a low railing. Keep a barrier
    // at the same model boundary while leaving the view above it open.
    const bridgeEdge = (u) => {
      K.material('cc_bridge_guard_clear',new K.THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      W2(u,b,u,f,y,y+1.08,{mat:'cc_bridge_guard_clear',thick:.04});
      const a=pt(u,b),c=pt(u,f);tube([a[0],a[1],y+1.05],[c[0],c[1],y+1.05],.045,0x9e8761);
      for(let v=Math.min(b,f)+.2;v<Math.max(b,f);v+=.31){const q=pt(u,v);tube([q[0],q[1],y+.04],[q[0],q[1],y+1.04],.018,0x9e8761);}
    };
    // partitions + back
    if(!o.openSideU0)W2(u0,b,u0,f,y,y+h,{mat:M.part,thick:.15});
    if(y===3.6&&name==='온고지신')bridgeEdge(u1);else W2(u1,b,u1,f,y,y+h,{mat:M.part,thick:.15});
    if (!noBack) W2(u0, b, u1, b, y, y + h, { mat: kind === 'food' ? 0xe7dccb : M.part, thick: 0.15 });
    // front
    const dw = open ? len - 1.0 : Math.min(3.2, len * 0.45);
    if (kind === 'office' || kind === 'toilet') {
      const ops = kind === 'toilet' ? [{ at: len * 0.3, w: 1.4, y0: y, y1: y + 2.4 }, { at: len * 0.7, w: 1.4, y0: y, y1: y + 2.4 }] : [{ at: len / 2, w: 1.2, y0: y, y1: y + 2.4 }];
      W2(u0, f, u1, f, y, y + h, { mat: kind === 'toilet' ? 0xdfe3e6 : 0xd9d6cf, thick: 0.15, openings: ops });
    } else {
      W2(u0, f, u1, f, y, y + h, { mat: 'glass', thick: 0.04, openings: [{ at: len / 2, w: dw, y0: y, y1: y + 3.0 }] });
    }
    const shopBounds=RECT(...pt(u0,Math.min(f,b)),...pt(u1,Math.max(f,b)));
    shopFurnish(y,shopBounds,name,()=>{
    // fascia band + sign
    const mezzanine = y === 3.6;
    const fy = y + Math.min(h - 0.45, 3.55);
    const fp = pt(um, f + dv * 0.12);
    lbox(fp[0], fp[1], axis === 's' ? len - 0.1 : 0.2, axis === 's' ? 0.2 : len - 0.1, fy - (mezzanine ? .25 : .4), mezzanine ? .5 : .8, 0x202525, { solid: false });
    const col = mezzanine ? ['#202525', name === '르사이공' ? '#8ce3c0' : '#f6f4ec'] : (BRAND[name] || KIND_COL[kind] || KIND_COL.food);
    const sp = pt(um, f + dv * 0.24);
    const signName = mezzanine && name === '르사이공' ? 'Le Saigon' : mezzanine && name === '온고지신' ? 'Ongozisin' : name;
    if(name==='STARBUCKS'&&!mezzanine)hallLandmarkName('starbucks','STARBUCKS',sp[0],sp[1],fy,Math.min(len-.6,4.5),.48,face);
    else lsign(signName, sp[0], sp[1], fy, Math.min(len - 0.6, o.famille?4.5:mezzanine?4.6:7.5), o.famille?.28:mezzanine?.38:.66, face, { bg: o.famille?'#292b29':col[0], fg: o.famille?'#eee7d9':col[1], sub, pxPerM: 100 });
    // interior fixtures
    const R2 = K.rand(seed * 977 + Math.round(u0 * 13));
    const ip = (u, v) => pt(u, v); // local helper
    const inU = (k) => u0 + 0.8 + k * (len - 1.6);
    const vAt = (k) => b + dv * (0.6 + k * (dep - 1.2)); // 0 back .. 1 front
    const boxAt = (u, v, du, dv2, yy, hh, mat, oo = {}) => { const p = ip(u, v); lbox(p[0], p[1], axis === 's' ? du : dv2, axis === 's' ? dv2 : du, yy, hh, mat, oo); };
    if (kind === 'food' || kind === 'cafe') {
      // The 2021 Central City branch photograph shows light timber tables
      // and chairs, not the generic dark-blue seating. Its current fittings
      // and exact positions are not surveyed.
      const pal = name==='순대실록' ? {top:0xc49a65,leg:0x493d2e,chair:0xb68a54} : SHOP_PAL[(((seed * 7 + Math.round(u0)) % SHOP_PAL.length) + SHOP_PAL.length) % SHOP_PAL.length];
      const brandHex = parseInt(col[0].slice(1), 16), darkBrand = (col[0] === '#ffffff' || col[0] === '#f4efe6' || col[0] === '#f2ece0') ? 0x3a3330 : brandHex;
      // counter: brand-coloured front, light top, register + (cafe) pastry case / (food) pickup shelf
      boxAt(um, vAt(0.05), len - 1.6, 0.7, y, 1.05, darkBrand, { top: kind === 'cafe' ? 0x2a2522 : 0xe9e4da });
      counterDetails(boxAt,ip,lcyl,y,um,len,vAt(.05),dv,kind);
      // back kitchen line (stainless) with hood for food, espresso machines for cafes
      if (dep > 3.5) {
        boxAt(um, b + dv * 0.45, len - 0.8, 0.6, y, 0.95, 0xb8bcc0, { top: 0xd0d4d8 });
        if (kind === 'food') boxAt(um, b + dv * 0.5, Math.min(len - 1.2, 4), 0.8, y + 1.75, 0.4, 0xa9aeb3, { solid: false });
        else for (const du of [-0.6, 0.6]) boxAt(um + du, b + dv * 0.45, 0.7, 0.45, y + 0.95, 0.45, 0x8f969c, { solid: false });
      }
      if (dep > 4) {
        const mp = ip(um, b + dv * 0.08), menu = menuFor(name, kind);
        lsign(o.famille?'메뉴':[name, ...menu], mp[0], mp[1], y + 2.95, Math.min(len - 1.2, o.famille?1.1:4.4), o.famille?.32:1.15, face, { bg: '#151515', fg: '#f5e6c8', pxPerM: 100, box: 0.05, boxMat: darkBrand });
        { const lp = ip(um, b + dv * 0.12); lbox(lp[0], lp[1], axis === 's' ? Math.min(len - 1.2, 4.4) : 0.05, axis === 's' ? 0.05 : Math.min(len - 1.2, 4.4), y + 2.3, 0.05, 'emit', { color: 0xfff1d0, solid: false }); }
      }
      // standing menu board outside the shop front
      if (!open && !o.noBoard && len > 5) { const ap = ip(u0 + 0.9, f + dv * 0.6); lsign([name, menuFor(name, kind)[0]], ap[0], ap[1], y + 0.75, 0.8, 1.0, face, { bg: '#262626', fg: '#ffffff', twoSided: true, pxPerM: 70 }); }
      // Photo walk: the M1F restaurant frontage has slim freestanding menu
      // stands just outside the black-framed glass, not a row of solid walls.
      if (mezzanine && len > 5 && kind === 'food') {
        const u = u0 + .72, v = f + dv * .45, p = ip(u,v);
        lbox(p[0],p[1],.42,.42,y,.035,0x292d2b,{solid:false});
        lbox(p[0],p[1],.035,.035,y+.035,.87,0x6b706d,{solid:false});
        lsign([name,'메뉴 안내'],p[0],p[1],y+1.05,.48,.4,face,{bg:'#f3f1e9',fg:'#262c29',twoSided:true,pxPerM:100});
      }
      // shop ceiling light panels
      const lp2 = ip(um, (f + b) / 2); lbox(lp2[0], lp2[1], axis === 's' ? Math.max(1, len - 3) : 0.6, axis === 's' ? 0.6 : Math.max(1, len - 3), y + h - 0.12, 0.05, 'emit', { color: 0xfff3dc, solid: false });
      if(name==='순대실록'&&mezzanine){
        // The branch's 2021 interior has an open dark ceiling with close
        // parallel timber slats. Procedural geometry, not the source photo.
        for(let u=u0+.20;u<u1-.12;u+=.28)
          boxAt(u,(f+b)/2,.065,Math.max(.5,dep-.3),y+2.74,.045,0xa77a4c,{solid:false});
      }
      const nT = Math.max(1, Math.floor((len - 1.5) / 2.4)), nV = o.tableRows??Math.max(1, Math.floor((dep - 3) / 2.4));
      for (let i = 0; i < nT; i++) for (let j = 0; j < nV; j++) {
        // Keep the doorway and the centre aisle clear in narrow mezzanine
        // dining rooms. A single row of tables fits along the partition.
        const u = nT === 1 ? (mezzanine ? u0 + 1.4 : um)
          : u0 + 1.4 + i * (len - 2.8) / (nT - 1);
        const v = b + dv * (2.6 + j * (o.tableRows?(dep-4.1)/Math.max(1,nV-1):2.4));
        if (Math.abs(v - f) < 1.1) continue;
        boxAt(u,v,.8,.8,y+.70,.055,pal.top);
        for(const du of [-.29,.29])for(const dv3 of [-.29,.29])boxAt(u+du,v+dv3,.045,.045,y,.70,pal.leg,{solid:false});
        tableDetails(boxAt,ip,lcyl,y,u,v,kind,name,i+2*j);
        for (const du of [-0.62, 0.62]) { boxAt(u + du, v, 0.42, 0.42, y, 0.45, pal.chair, { solid: false }); boxAt(u + du * 1.3, v, 0.08, 0.42, y + 0.45, 0.42, pal.chair, { solid: false }); }
        if (dep > 4 && R2() < 0.6) { const pp = ip(u, v); lbox(pp[0], pp[1], 0.3, 0.3, y + 2.15, 0.18, 'emit', { color: 0xffd9a0, solid: false }); }
        if (R2() < 0.45) { const p = ip(u + 0.62, v); lperson(p[0], p[1], y, { sit: true, rotY: R + (axis === 's' ? 0 : PI / 2) }); }
      }
    } else if (kind === 'store' || kind === 'flower' || kind === 'beauty') {
      boxAt(um, vAt(0), len - 1.2, 0.5, y, 1.9, kind === 'beauty' ? 0xf0e6e0 : 0xd9d2c4);
      if(kind!=='flower')stockShelves(boxAt,y,um,len-1.2,vAt(0),dv,kind==='beauty');
      if (kind === 'flower') for (let i = 0; i < Math.floor(len / 0.7); i++) {
        const p = ip(u0 + 0.5 + i * 0.7, f - dv * 0.6),q=P(...p);
        lcyl(p[0],p[1],y,.18,.35,0x7d7a73,{solid:false});
        for(const [dx,dz] of [[-.08,0],[.08,.04],[0,-.08]]){
          K.dome({x:q[0]+dx,z:q[1]+dz,y:y+.37,rx:.12,ry:.24,rz:.12,mat:0x4a7044,seg:6,rings:3});
          K.dome({x:q[0]+dx,z:q[1]+dz,y:y+.55,rx:.09,ry:.08,rz:.09,mat:[0xe6a0b3,0xe9d9df,0xb96f8a][i%3],seg:6,rings:2});
        }
      }
      else if (kind === 'beauty') { boxAt(um - len * 0.2, vAt(0.5), 1.2, 0.7, y, 0.75, 0xffffff); boxAt(um + len * 0.2, vAt(0.5), 0.6, 0.6, y, 1.1, 0x222222); }
      else boxAt(um, vAt(0.55), Math.max(1, len - 4), 1.0, y, 0.9, 0xb9a88f);
    } else if (kind === 'bank') {
      for (let i = 0; i < Math.floor((len - 1) / 1.3); i++) { const u = u0 + 1.0 + i * 1.3; boxAt(u, vAt(0), 0.9, 0.7, y, 1.75, 0x4b5a6a); const p = ip(u, vAt(0) + dv * 0.37); lbox(p[0], p[1], axis === 's' ? 0.55 : 0.02, axis === 's' ? 0.02 : 0.55, y + 1.05, 0.38, 'emit', { color: 0x8fc7ff, solid: false }); }
    }
    });
  }
  const storefront=(name,s0,t0,s1,t1,face,y=0,kind='food',fit={})=>{
    KNOWN.add(name);const axis=face==='E'||face==='W'?'s':'t';
    const mezzanine = y === 3.6;
    if (mezzanine || fit.mapName) {
      // The department-store bridge overlaps the Shabuboat guide cell. The
      // dining room owns its interior; the public aisle stays outside its door.
      const floor = mezzanine ? '1M' : '1F';
      const sub = fit.mapSub || (mezzanine ? '센트럴시티 중층 식당가' : name);
      zone(fit.mapName || name,floor,s0,t0,s1,t1,y,y+3.25,sub,mezzanine ? 14 : 12);
    }
    shop({axis,u0:axis==='s'?s0:t0,u1:axis==='s'?s1:t1,f:face==='W'?t0:face==='E'?t1:face==='N'?s0:s1,b:face==='W'?t1:face==='E'?t0:face==='N'?s1:s0,y,h:3.25,name,kind,seed:Math.round(Math.abs(s0*31+t0*97)),noBoard:true,...fit});
    const front=face==='W'?t0:face==='E'?t1:face==='N'?s0:s1,lo=axis==='s'?s0:t0,hi=axis==='s'?s1:t1,mid=(lo+hi)/2,dw=Math.min(3.2,(hi-lo)*.45);
    for(let u=lo+.08;u<hi;u+=1.25){if(Math.abs(u-mid)<dw/2)continue;const ss=axis==='s'?u:front,tt=axis==='s'?front:u;lbox(ss,tt,axis==='s'?.045:.065,axis==='s'?.065:.045,y,2.9,0x202525,{solid:false});}
    if(name==='순대실록'&&y===3.6){
      // The photographed branch has dark horizontal mullions and a low
      // black sill across its glazed frontage. Keep the central entry open.
      for(const [a,b] of [[lo,mid-dw/2],[mid+dw/2,hi]]){
        const m=(a+b)/2,ss=axis==='s'?m:front,tt=axis==='s'?front:m;
        for(const [yy,hh] of [[y+.08,.12],[y+2.10,.055]])
          lbox(ss,tt,axis==='s'?b-a:.065,axis==='s'?.065:b-a,yy,hh,0x202525,{solid:false});
      }
    }

  };
  storefront("o'slo",-5.5,-12,-.1,-4.2,'S',0,'cafe');
  storefront('STARBUCKS',-6,4.3,-.1,10.9,'S',0,'cafe',{openSideU0:true,mapName:'스타벅스 센트럴F1',mapSub:'STARBUCKS · 스벅'});
  storefront('DELIETO',-6,11,-.1,17,'S',0,'cafe');
  // The side door into Starbucks opens onto the south antechamber.
  lwall(-6,4.25,-.1,4.25,0,3.3,{mat:0xedeae3,openings:[{at:2.8,w:2.6,y0:0,y1:3}]});
  storefront('SHAKE SHACK',6,12.1,17,23,'W',0,'food',{mapName:'쉐이크쉑 센트럴시티',mapSub:'SHAKE SHACK · 쉑쉑버거'});
  storefront('우리은행',17.2,12.1,24.8,23,'W',0,'bank',{mapName:'우리은행',mapSub:'센트럴시티 중앙홀'});
  storefront('TWO CHAIRS W 센트럴시티',25,12.1,29,23,'W',0,'bank',
    {mapName:'우리은행 TCW센트럴시티',mapSub:'TWO CHAIRS W 센트럴시티 · 자산관리'});
  storefront("L'OCCITANE",33,12.1,38,23,'W',0,'beauty',{mapName:'록시땅'});
  // From the plaza the recessed House entrance sits between the shop and
  // the lift. The stone apron ends at the open timber and brass doorway.
  const entryStone={tex:'tile',color:0x938f86,gloss:.26};
  K.hpoly(entryStone,RECT(38.05,10.35,40.7,17.7),.031,true);
  K.hpoly(entryStone,RECT(40.7,11.5,43,13.42),.031,true);
  const pier={mat:{tex:'marble',color:0xdacbb6},thick:.14};
  lwall(38.13,14.0,38.13,17.76,0,3.14,pier);
  lwall(40.72,15.57,40.72,23,0,3.14,pier);
  const reveal={tex:'wood',color:0x614732};
  lbox(39.38,17.70,2.65,.24,2.48,.66,reveal);
  for(const s of [38.31,40.45]){
    lbox(s,17.7,.40,.09,.08,2.39,'glass');
    for(const edge of [s-.20,s+.20])lbox(edge,17.7,.045,.16,.02,2.47,reveal);
    for(const y of [.08,1.04,2.34])lbox(s,17.64,.40,.04,y,.043,0xb19766,{solid:false});
  }
  // Return the soffit to the wood-floored turn beyond the door.
  K.slab(RECT(38.05,12.1,40.7,23),3.25,{mat:0xe3ded4,under:0xf0ece3,walk:false,thick:.11});
  for(const s of [38.44,40.29]){
    lbox(s,14.74,.04,4.8,3.126,.012,0x514f49,{solid:false});
    for(const t of [13.1,16.35])lcyl(s,t,3.11,.074,.02,'emit',{solid:false});
  }
  // The Naver-listed 122-1 flower shop faces the Sweet Park escalators and Open Stage.
  lwall(33,-12,38,-12,0,3.24,{mat:0xe1dbd1,thick:.08});
  lwall(33,-5,38,-5,0,3.24,{mat:0xe1dbd1,thick:.08});
  lwall(38,-12,38,-5,0,3.24,{mat:0xe1dbd1,thick:.08});
  zone('르자당 센트럴시티점','1F',33,-12,38,-5,0,3.28,'LEJARDIN · 122-1호',14);
  placeLejardin(K,P,R);
  // The public aisle faces the florist's lettered entrance and flower display.
  {
    const [x,z]=P(27.32,-7.55),[doorX,doorZ]=P(33.2,-8.45);
    K.spawn({name:'르자당 센트럴시티점 입구',destinationId:'lejardin',
      aliases:['르자당 꽃집','르자르댕','르자르뎅','Le Jardin','센트럴시티 꽃집','122-1호'],
      place:'centralcity',floor:'1F',mapDestination:true,x,y:0,z,yaw:Math.atan2(x-doorX,z-doorZ)});
  }
  // Units 20/21 are distinct from STARBUCKS central F1. Retain their fitout by the east passage.
  storefront('스타벅스',-11,18,-1,26,'E',0,'cafe');
  storefront('SK텔레콤',5,23,12,29,'E',0,'store');
  slab(-11,26,12,30,0,{under:false,ceil:false});
  const northNames=[['이춘복참치',-29,-23.5],['온고지신',-9.5,-4],['샤브보트',4,10.5],['101번지 남산돈까스',10.5,17]];
  for(const[name,a,b]of northNames){const back=name==='온고지신'?-13.2:-15.2;slab(back,a,-5,b,3.6,{mat:galleryMat});storefront(name,back,a,-5,b,'S',3.6);}
  // The 1M guide places Bodyfriend's door in the east side of its short
  // wing. Set the facade 1.8m inside the guide line to retain the gallery's
  // through aisle. Ongojisin limits the north end, and the south return
  // clears the existing stair to 1F.
  const loungeFront=-3.35, loungeDoorT=-11.44;
  const loungeShape=[[-7.94,-9.5],[loungeFront,-9.5],[loungeFront,-13.34],
    [-4.65,-13.34],[-4.65,-18.34],[-15.18,-18.34],[-15.18,-13.34],[-7.94,-13.34]];
  const loungePoly=loungeShape.map(q=>P(...q));
  K.slab(loungePoly,3.6,{mat:galleryMat,under:0xeeeae2,thick:.22});
  K.zone({name:'바디프랜드',floor:'1M',sub:'안마의자 체험 라운지',poly:loungePoly,y0:3.6,y1:6.85,priority:13});
  for(let i=0;i<loungeShape.length;i++){
    const a=loungeShape[i],b=loungeShape[(i+1)%loungeShape.length];
    const door=i===1,mat=door?'glass':0xe3dfd5;
    lwall(...a,...b,3.6,6.80,{mat,thick:.10,...(door?{openings:[{at:a[1]-loungeDoorT,w:3.05,y0:3.6,y1:6.18}]}:{})});
  }
  shopFurnish(3.6,loungePoly,'바디프랜드',()=>{
    lbox(loungeFront,loungeDoorT,.16,3.60,5.95,.43,0x292b2b,{solid:false});
    lsign('바디프랜드',loungeFront+.10,loungeDoorT,6.16,3.35,.34,'S',{bg:'#292b2b',fg:'#fff',pxPerM:150});
    lbox(-6.20,-10.15,1.80,.65,3.6,.92,0xb9a88f);
    // Two display chairs in the rear wing leave a clear way to the desk.
    for(const s of [-9.3,-12.9]){
      lbox(s,-16.95,.94,1.30,3.6,.52,0x8c847b);
      lbox(s,-17.44,.96,.32,4.07,.67,0x766f69);
      for(const side of [-.50,.50])lbox(s+side,-16.93,.16,1.04,3.95,.30,0xb9b1a5);
    }
  });
  for(const[name,a,b]of[['르사이공',0,7],['수라빔',7,14],['순대실록',14,20],['중화가정',20,26],['삼맛종합분식',26,32],['놀부보쌈족발·김치찜',32,38]]){slab(a,26,b,27.2,3.6,{mat:galleryMat});storefront(name,a,17,b,27.2,'W',3.6);}
  // A small lift in the south-east perimeter serves all public upper floors.
  const[xl,zl]=P(41.9,14.5);
  for(const y of[0,3.6,7])slab(38,11.5,43,17.5,y,{mat:marble,under:false,ceil:false});
  slab(36,2.4,38.5,17.5,7,{mat:galleryMat});
  // The ground door faces the plaza. The upper doors open onto the side
  // galleries, including the cut through the adjoining 2F boutique wall.
  const liftStops=[
    {label:'1F',y:0,name:'중앙홀'},
    {label:'1M',y:3.6,name:'중층 식당가'},
    {label:'2F',y:7,name:'백화점 2층'}
  ];
  const liftWall={mat:{tex:'marble',color:0xdacfbf},thick:.15};
  const liftDoor=y=>({at:1.05,w:1.2,y0:y,y1:y+2.4});
  lwall(42.95,13.45,42.95,15.55,0,10.2,liftWall);
  lwall(40.85,15.55,42.95,15.55,0,10.2,liftWall);
  lwall(40.85,13.45,42.95,13.45,0,10.2,{...liftWall,openings:[liftDoor(0)]});
  lwall(40.85,13.45,40.85,15.55,0,10.2,{...liftWall,openings:[liftDoor(3.6),liftDoor(7)]});
  for(const {label,y} of liftStops){
    K.hpoly('metal',RECT(40.85,13.45,42.95,15.55),y+.013,true);
    const ground=y===0;
    const s=ground?41.9:40.74,t=ground?13.34:14.5;
    lsign(label,s,t,y+2.59,.44,.19,ground?'W':'N',{bg:'#272623',fg:'#ffd5a8'});
    lbox(ground?s+.84:s,ground?t:t-.84,ground?.13:.035,ground?.035:.13,y+1.04,.24,0x454642,{solid:false});
    for(const offset of [-.63,.63])
      lbox(ground?s+offset:s,ground?t:t+offset,ground?.055:.035,ground?.035:.055,y,2.4,'metal',{solid:false});
  }
  K.elevator({name:'센트럴시티 중앙홀 엘리베이터',x:xl,z:zl,w:2.1,d:2.1,shaft:false,floors:liftStops});
  // The plaza walk places the full L'Occitane on the Sweet Garden arcade.
  // The HOS 1F guide continues past its south wall to Yoon and the court.
  // Both are 1F. The restaurant's entrance film turns left behind the
  // plaza store and right into a bronze-lined passage. Its grade is fitted here
  // to meet the separately registered restaurant floor and lift apron.
  const hosEntryFloor=0xd6c6b0;
  const flatPassage=[
    [[37.8,8.8,40.7,12]],[[38.05,11.95,40.7,25.6]],
    [[33.3,23.2,38.05,25.6],[34.5,24.4,R-PI/2]],
    [[33.3,25.6,35.7,28.95],[34.5,27.6,R+PI]],
  ];
  const entryZone=(poly,name,mapArrival)=>K.zone({
    name,floor:'1F',sub:'센트럴시티 중앙홀 · 윤해운대갈비',
    poly,y0:0,y1:3.35,priority:13,mapArrival
  });
  for(const [bounds,view] of flatPassage){
    const poly=RECT(...bounds);
    K.slab(poly,.008,{mat:hosEntryFloor,under:false,ceil:false,thick:.12});
    // The last two sections turn twice. A map visitor looks along the next open leg.
    let mapArrival;
    if(view){
      const [s,t,yaw]=view,[x,z]=P(s,t);
      mapArrival={x,z,yaw};
    }
    entryZone(poly,'하우스 오브 신세계 입구',mapArrival);
  }
  // The House 1F (hosUpperR20 Y1) is one half-flight above this hall floor. The first 2.4 m keep the
  // grade the vestibule paving was built on (vestibule.glb, 2.1 m over the whole passage); the ramp
  // bays beyond bayStart close the rest of the 1.05 m. The entrance and its two turns stay level.
  const passageLo=35.7,passageHi=69.08,mid=27.6,sideA=26.25,sideB=28.95,houseFloor=1.05,bayStart=38.1;
  const vestibuleGrade=(2.1-.008)/(passageHi-passageLo),bayFloor=.008+vestibuleGrade*(bayStart-passageLo);
  const bayGrade=(houseFloor-bayFloor)/(passageHi-bayStart);
  // The two ramps overlap by 5 cm (1.7 mm apart in height) so no support seam opens at bayStart.
  K.ramp(...P(passageLo,mid),...P(bayStart+.05,mid),{w:sideB-sideA,ya:.008,yb:bayFloor+.05*vestibuleGrade,mat:hosEntryFloor,rails:false});
  K.ramp(...P(bayStart,mid),...P(passageHi,mid),{w:sideB-sideA,ya:bayFloor,yb:houseFloor,mat:hosEntryFloor,rails:false});
  const passage=RECT(passageLo,sideA,passageHi,sideB);

  // The public restaurant film shows smooth, brown metal panels and pale stone flooring.
  const lining={mat:0x866c5d,thick:.13};
  for(const [a,b,c,d] of [[40.7,23,40.7,25.6],[40.7,25.6,35.7,25.6],
    [35.7,25.6,35.7,sideA],[38.05,23.2,33.3,23.2],[33.3,23.2,33.3,sideB],[33.3,sideB,35.7,sideB]]){
    lwall(a,b,c,d,0,3.25,lining);
  }
  // The recessed outer wall keeps the grade within the interior landing.
  // Finish the walls at its threshold so the lift aisle stays open.
  const passageCeiling={mat:0xd8d0c4,under:0xe6dfd3,walk:false,thick:.12};
  // The existing hall mezzanine sits directly above the first 2.4 m.
  for(const [a,b,roof] of [[passageLo,38.1,3.25],[38.1,passageHi,5.48]]){
    for(const t of [sideA,sideB])lwall(a,t,b,t,0,roof,lining);
    K.slab(RECT(a,sideA,b,sideB),roof,passageCeiling);
  }
  lwall(38.1,sideA,38.1,sideB,3.25,5.48,lining);
  for(const r of [[38.05,23,40.7,25.6],[33.3,23.2,38.05,25.6],[33.3,25.6,35.7,sideB]]){
    K.slab(RECT(...r),3.25,passageCeiling);
  }
  const [galleryX,galleryZ]=P(34.5,25.6);
  houseEntryGallery(K,galleryX,galleryZ,R);
  houseEntryRamp(K,P,R,bayStart,passageHi,mid,passageLo,houseFloor);
  const [footX,footZ]=P(passageLo,mid);
  const ceilingRise=(x,z)=>{
    const d=(x-footX)*AX+(z-footZ)*AZ;
    return d<bayStart-passageLo?d*vestibuleGrade:bayFloor-.008+(d-(bayStart-passageLo))*bayGrade;
  };
  K.phys.withHeightOffset(ceilingRise,()=>{
    // The ground slab continues underneath. The shopper zone and map probe
    // follow the ramp at every point, including its higher restaurant end.
    const [x,z]=P((passageLo+passageHi)/2,mid);
    K.zone({name:'센트럴시티 · 하우스 오브 신세계 연결통로',floor:'1F',sub:'센트럴시티 중앙홀 · 윤해운대갈비',
      poly:passage,y0:.008,y1:3.008,priority:13,mapArrival:{x,z,yaw:R+PI}});
    K.phys.addCeiling(RECT(38.1,sideA,passageHi,sideB),3.008);
  });
  for(const section of [[33.40,23.32,40.58,25.47],[33.40,25.47,35.60,28.80],[35.60,26.38,38.03,28.80]]){
    K.phys.addCeiling(RECT(...section),3.115,{});
  }
  K.phys.addPolyWalls(RECT(33.445,23.51,33.69,25.27),.008,1.28,.012,'centralcity');
  // Enclosure and corridor soffits. The west beam is the handoff to honamR20.
  lwall(-19.5,-3.3,-7,-3.3,0,3.35,{mat:{tex:'marble',color:0xeceae5},thick:.14});
  lwall(-19.5,3.3,-7,3.3,0,3.35,{mat:{tex:'marble',color:0xeceae5},thick:.14});
  lwall(-7,-4.2,0,-4.2,0,3.35,{mat:{tex:'marble',color:0xeceae5},thick:.16});
  K.hpoly(0xa8976a,RECT(-19.3,-3.2,-7,3.2),3.32,false);K.phys.addCeiling(RECT(-19.3,-3.2,-7,3.2),3.32,{});
  K.hpoly(0xf0efeb,RECT(-7,-4.2,0,4.2),3.32,false);K.phys.addCeiling(RECT(-7,-4.2,0,4.2),3.32,{});
  // The low side passage skirts the south-west edge of the Sweet Garden well.
  slab(27,-12,38,2.2,0,{under:false,ceil:false});
  K.hpoly(0xe9e7e1,RECT(32,-5,38,2.2),3.18,false);K.phys.addCeiling(RECT(32,-5,38,2.2),3.18,{});
  K.hpoly(0xe9e7e1,RECT(32,-12,33,-5),3.46,false);K.phys.addCeiling(RECT(32,-12,33,-5),3.46,{});
  K.phys.addCeiling(RECT(33,-12,38,-5),3.225,{});
  // The 3 GATE leads to 1F; the separate central escalator reaches 2F.
  lsign(['백화점 1층 · 3 GATE','백화점 2층 · 중앙홀 에스컬레이터'],35,-1.7,1.8,3.6,.7,'N',{bg:null,fg:'#403f38'});
  lbox(35,-1.8,.65,2.7,0,3.15,{tex:'marble',color:0xd0c8b8});
  // Main ceiling has no 5m slab over the central void.
  // The high central-flight heads pass through the central ceiling: leave
  // a narrow opening over both lanes and their upper approach.
  for(const q of [[0,-31,23.3,12],[23.3,-31,32,-1.4],[23.3,2.4,32,12]]){
    K.hpoly(0xf4f1ea,RECT(...q),6.42,false);K.phys.addCeiling(RECT(...q),6.42,{});
  }
  const plazaSoffit=RECT(3,-33,33,-31);
  K.hpoly(0xf4f1ea,plazaSoffit,6.42,false);K.phys.addCeiling(plazaSoffit,6.42,{});
  for(const rect of[[-11,-29,0,26],[0,12,34,26],[34,18,38,26]]){K.hpoly(0x1b1b1d,RECT(...rect),6.42,false);K.phys.addCeiling(RECT(...rect),6.42,{});}
  // Classical arcade: real open semicircles, not glass or a flat wall across the view.
  const arch=(s,t,axis)=>{
    const at=(u,y)=>axis==='s'?[s+u,t,y]:[s,t+u,y];
    const mapped=q=>{const[x,z]=P(q[0],q[1]);return[x,q[2],z];};
    for(const d of[-1.9,1.9]){const q=at(d,3.6);lbox(q[0],q[1],axis==='s'?.35:.52,axis==='s'?.52:.35,3.6,3.45,0xf3f1ec);}
    // The solid piers above stay (their tops are surfaces); the drawn arch and rail of a bay a neighbour page keeps nothing of are skipped.
    {const[x,z]=P(s,t);if(!K.areaMayKeep(x-3,z-3,x+3,z+3,3.3,7.3))return;}
    for(let i=0;i<20;i++){
      const a=PI*i/20,b=PI*(i+1)/20,innerA=at(1.7*Math.cos(a),5.15+1.7*Math.sin(a)),innerB=at(1.7*Math.cos(b),5.15+1.7*Math.sin(b));
      const outerA=at(1.94*Math.cos(a),5.15+1.94*Math.sin(a)),outerB=at(1.94*Math.cos(b),5.15+1.94*Math.sin(b));
      face(0xf3f1ec,[innerA,innerB,outerB,outerA].map(mapped),true);
      const topA=[outerA[0],outerA[1],7.12],topB=[outerB[0],outerB[1],7.12];
      face(0xf3f1ec,[outerA,outerB,topB,topA].map(mapped),true);
      tube(innerA,innerB,.07,0xe1ddd3);
    }
    const a=at(-1.7,3.6),b=at(1.7,3.6);lwall(a[0],a[1],b[0],b[1],3.6,4.7,{mat:'glass',thick:.025});
    tube(at(-1.7,4.71),at(1.7,4.71),.075,0xa48e6c);
    for(let u=-1.55;u<1.6;u+=.31){tube(at(u,3.64),at(u,4.65),.024,0x9e8761);for(const yy of[3.84,4.45])for(let i=0;i<6;i++){const a=PI*i/6,b=PI*(i+1)/6;const sign=yy<4?-1:1;tube(at(u+.12*Math.cos(a),yy+sign*.15*Math.sin(a)),at(u+.12*Math.cos(b),yy+sign*.15*Math.sin(b)),.019,0xa48e6c);}}
  };
  for(let t=-27;t<12;t+=4)if(Math.abs(t)>3)arch(0,t,'t');
  for(let s=2;s<32;s+=4)arch(s,12,'s');
  // The private 1M walk shows a broad, shallow arch above the central
  // rail between the repeated side bays. These dimensions are approximate;
  // retain the original open railing and all player collisions.
  {
    const centre=-1.1,rx=4.1,ry=.95,spring=5.15;
    K.material('cc_bridge_shallow_arch',new K.THREE.MeshLambertMaterial({color:0xf3f1ec,emissive:0x5b5954}));
    const at=(t,y)=>{const [x,z]=P(0,t);return [x,y,z];};
    for(let i=0;i<32;i++){
      const a=Math.PI*i/32,b=Math.PI*(i+1)/32;
      const A=at(centre+rx*Math.cos(a),spring+ry*Math.sin(a));
      const B=at(centre+rx*Math.cos(b),spring+ry*Math.sin(b));
      const C=at(centre+(rx+.15)*Math.cos(b),spring+(ry+.16)*Math.sin(b));
      const D=at(centre+(rx+.15)*Math.cos(a),spring+(ry+.16)*Math.sin(a));
      const band=[A,B,C,D],fill=[D,C,[C[0],7.12,C[2]],[D[0],7.12,D[2]]];
      face('cc_bridge_shallow_arch',band);face('cc_bridge_shallow_arch',band.slice().reverse());
      face('cc_bridge_shallow_arch',fill);face('cc_bridge_shallow_arch',fill.slice().reverse());
    }
  }
  // Fascia, ventilation louvers and uninterrupted gate opening under the gallery.
  for(const[a,b]of[[-29,-4.2],[4.2,17]])lbox(-.03,(a+b)/2,.3,b-a,3.1,.48,0xe6e4df,{solid:false});
  lbox(19,12,38,.28,3.1,.48,0xe6e4df,{solid:false});
  for(let y=3.14;y<3.48;y+=.045)lbox(19,11.84,37,.025,y,.012,0x8b8b83,{solid:false});
  lbox(0,0,.32,8.35,3.1,.48,0x121212,{solid:false});
  hallLandmarkName('shinsegae','SHINSEGAE',.18,-.2,3.32,5.9,.43,'S');
  lsign('✿',.19,-3.4,3.32,.48,.44,'S',{bg:null,fg:'#e60012'});
  hallLandmarkName('gate3','GATE 3',.19,3.48,3.32,.8,.25,'S');
  lsign(['신세계백화점 1층','3 GATE'],.30,0,2.72,5.6,.55,'S',{bg:'#34332f',fg:'#fff',twoSided:true});
  // Public approach stairs and escalators must remain visible from the entrance.
  K.detail({name:'중앙홀 · 대리석과 아케이드',floor:'1F',y0:0,y1:9,poly:RECT(-11,-33,38,26)},()=>{
    // Compass/star floor, terracotta rays, dark green 13m medallion.
    for(let i=0;i<16;i++){
      const a=i*PI/8,b=a+.035,polar=(r,ang)=>[15+r*Math.cos(ang),r*Math.sin(ang)];
      floorFace([polar(7,a),polar(19,a),polar(19,b),polar(7,b)],rose,.025);
      if(i%2===0)floorFace([polar(7.2,a),polar(12.5,a+.12),polar(8.7,a+.25)],{tex:'marble',color:0x5b6168,gloss:.5},.027);
    }
    const disc=Array.from({length:96},(_,i)=>[15+6.5*Math.cos(i*PI/48),6.5*Math.sin(i*PI/48)]);
    floorFace(disc,green,.032);
    const crescent=[];for(let i=0;i<=48;i++)crescent.push([15+6.5*Math.cos(-PI/2+i*PI/48),6.5*Math.sin(-PI/2+i*PI/48)]);for(let i=48;i>=0;i--)crescent.push([15+5.65*Math.cos(-PI/2+i*PI/48),5.65*Math.sin(-PI/2+i*PI/48)]);floorFace(crescent,rose,.035);
    for(let s=2;s<31;s+=1.08){floorFace([[s,7],[s+.48,7],[s+2.5,11.7],[s+2.02,11.7]],rose,.025);floorFace([[s,-12],[s+.48,-12],[s+2.5,-7],[s+2.02,-7]],rose,.025);}
    // Tall fluted shafts, layered plinths, leafy capitals and four scrolls.
    for(const[s,t]of[[2,-14.4],[2,11.7],[15,-11.5],[15,11.7],[29,-11.5],[29,11.7],[6,-27],[19,-27]]){
      lbox(s,t,1.3,1.3,0,.18,marble);lcyl(s,t,.18,.64,.12,0xf3f1ec);lcyl(s,t,.3,.49,4.92,0xf3f1ec);
      for(let k=0;k<20;k++){const a=k*PI/10;lcyl(s+.49*Math.cos(a),t+.49*Math.sin(a),.48,.035,4.44,0xdeddd7,{solid:false,seg:6});}
      for(const[y,r]of[[.37,.56],[4.85,.55],[5.0,.65],[5.23,.72]])lcyl(s,t,y,r,.14,0xf3f1ec,{solid:false});
      for(let k=0;k<12;k++){const a=k*PI/6;lbox(s+.5*Math.cos(a),t+.5*Math.sin(a),.17,.17,4.94,.38,0xf0eee6,{solid:false,rotY:R+a});}
      for(const d of[-.48,.48])for(const tt of[-.45,.45]){const[x,z]=P(s+d,t+tt);K.dome({x,z,y:5.15,rx:.18,ry:.18,rz:.16,hemi:false,seg:12,rings:8,mat:0xeeeae1});}
      lbox(s,t,1.45,1.45,5.35,.24,0xf4f1ea,{solid:false});
    }
    lsign(['SHAKE','SHACK'],11.5,11.96,1.85,2.6,1.35,'W',{bg:null,fg:'#8fd3ff'});
    lsign('CUSTARD FRIES SHAKES HOT DOGS CONCRETES FLOATS CONES BURGERS FROZEN',11.5,11.88,2.98,10.7,.24,'W',{bg:'#2a2f33',fg:'#ffffff',pxPerM:160});
    lsign('우리은행 WOORI BANK | TWO CHAIRS W 센트럴시티',23.1,11.86,2.92,11.5,.44,'W',{bg:'#dbe8ed',fg:'#ffffff',pxPerM:160});
    lsign('↑ 경부선 · 영동선   지하철 3·7·9호선',2.9,12,2.85,5.1,.45,'W',{bg:'#166f72',fg:'#fff'});
    lsign('파미에주차장 ↑',31,12,2.85,3.6,.4,'W',{bg:'#282c2c',fg:'#fff'});
    lsign('← 지하철 3·7·9호선 B1',32.3,8.7,1.12,3.3,.4,'N',{bg:'#1a526a',fg:'#fff'});
    // Retained three ordering kiosks and the bank's blue screen.
    for(const s of[8,10,12]){lbox(s,13,.42,.28,0,1.12,0x303936);lbox(s,13,.5,.18,1.12,.65,0x202723,{solid:false});lsign(['주문하기','포장 · 매장'],s,12.89,1.45,.45,.46,'W',{bg:'#e0e8d8',fg:'#2c473b'});}
    lsign('우리은행',20.4,12.02,1.6,3.2,1.55,'W',{bg:'#2779c3',fg:'#fff'});
    // Stainless entry warnings and the photographed mezzanine directory.
    for(const [t,dir]of [[-.26,'down'],[2.26,'up'],[-1.52,'mezz']]){lcyl(16,t,0,.09,1.05,0xaeb4b2,{solid:false});lsign(dir==='down'?'위험 진입금지':'↑ 걷거나 뛰지마세요',16,t,1.2,.5,.38,'N',{bg:dir==='down'?'#a83226':'#263c41',fg:'#fff'});}
    // The user's November 2026 walk shows a narrow illuminated direction
    // panel between the 2F escalators, indicating the department store and
    // hotel. This simplified screen is visual-only and does not embed the
    // photograph. Leave both escalator lanes and their physical approaches open.
    K.texture('ccHallTwoFloorGuide',256,512,(g,w,h)=>{
      g.fillStyle='#20252a';g.fillRect(0,0,w,h);
      g.strokeStyle='#d8f7fb';g.lineWidth=13;g.lineCap='square';g.beginPath();
      g.moveTo(w*.5,h*.43);g.lineTo(w*.5,h*.19);g.moveTo(w*.30,h*.29);g.lineTo(w*.5,h*.19);g.lineTo(w*.70,h*.29);g.stroke();
      g.textAlign='center';g.fillStyle='#e3faff';g.font='bold 25px sans-serif';
      g.fillText('신세계백화점',w/2,h*.62,w*.94);g.fillText('JW 메리어트 호텔',w/2,h*.76,w*.94);
    },[1,1]);
    K.material('ccHallTwoFloorGuideLit',new K.THREE.MeshBasicMaterial({map:K.T.surface('ccHallTwoFloorGuide').tex,side:K.THREE.DoubleSide}));
    lbox(15.84,1.0,.20,.48,0,1.75,0x202326,{solid:false});
    {const a=P(15.73,.77),b=P(15.73,1.23);
      K.quad('ccHallTwoFloorGuideLit',[[a[0],.15,a[1]],[b[0],.15,b[1]],[b[0],1.69,b[1]],[a[0],1.69,a[1]]],[-AX,0,-AZ],[[1,0],[0,0],[0,1],[1,1]]);}
    lbox(15.8,-4.5,.34,.72,0,2.6,0x242826);lsign(['↑ 중층 M1F','식당가 · 라이프','놀부보쌈족발·김치찜','삼맛종합분식 · 중화가정','순대실록 · 수라빔','르사이공 · 101번지 남산돈까스','샤브보트 · 온고지신','바디프랜드 · 이춘복참치'],15.61,-4.5,1.4,.69,2.25,'N',{bg:'#242826',fg:'#fff',pxPerM:180});
    const[x,z]=P(15.5,1.0);K.floorText('백화점 2F ↑',{x,z,y:.05,w:2.5,h:1,rotY:R+PI,fg:'#f4eee3'});
    // No visual floor or people are placed over the Sweet Garden well.
    for(const[s,t]of[[3,-5],[7,5],[12,-8],[22,-7],[4,8],[26,10],[35,-7],[7,-17]])lperson(s,t,0,{rotY:R+.7,shirt:0x353d3d});
  });
  // The ceiling spans 48 coffers. Stream one row at a time so the public
  // approach can draw the nearest mouldings before constructing the far rows.
  for(let s=2.7;s<32;s+=5.4){
    K.detail({name:'중앙홀 · 격자 천장',floor:'1F',y0:5.65,y1:6.40,
      poly:RECT(s-2.85,-30.85,s+2.85,12.65)},()=>buildCofferRow(s));
  }
  function buildCofferRow(s){
    // Cut only the moulding intersecting the upper escalator opening. The
    // remaining coffers retain their original pattern and materials.
    const [stageX,stageZ]=P(s,-22.6);
    placeStageCoffers(K,stageX,stageZ,R);
    const opening=[23.3,-1.4,32.1,2.4];
    const cofferBox=(s,t,ds,dt,y,h,mat)=>{
      const a=s-ds/2,b=t-dt/2,c=s+ds/2,d=t+dt/2,[x,z,X,Z]=opening;
      const parts=X<=a||x>=c||Z<=b||z>=d?[[a,b,c,d]]:[
        [a,b,Math.min(c,x),d],[Math.max(a,X),b,c,d],
        [Math.max(a,x),b,Math.min(c,X),Math.min(d,z)],
        [Math.max(a,x),Math.max(b,Z),Math.min(c,X),d],
      ];
      // Keep the 1M central overlook opening clear of the 1F coffer beam.
      // This cuts visual moulding only, not the ceiling or the floor.
      const a2=-.20,b2=-5.2,c2=.20,d2=3.2;
      for(const [u,v,U,V] of parts){
        const clear=c2<=u||a2>=U||d2<=v||b2>=V?[[u,v,U,V]]:[
          [u,v,Math.min(U,a2),V],[Math.max(u,c2),v,U,V],
          [Math.max(u,a2),v,Math.min(U,c2),Math.min(V,b2)],
          [Math.max(u,a2),Math.max(v,d2),Math.min(U,c2),V],
        ];
        for(const [q,r,Q,Rr] of clear)if(Q-q>.005&&Rr-r>.005)
          lbox((q+Q)/2,(r+Rr)/2,Q-q,Rr-r,y,h,mat,{solid:false});
      }
    };
    const cofferDisc=(s,t,r,y,h,mat,opts)=>{
      const [a,b,c,d]=opening;
      if(s+r>a&&s-r<c&&t+r>b&&t-r<d)return;
      lcyl(s,t,y,r,h,mat,opts);
    };
    for(let t=-28;t<12;t+=5.4){
      cofferBox(s,t,4.75,4.75,6.30,.06,0xe4e1da);
      for(const d of[-2.68,2.68]){cofferBox(s+d,t,.32,5.4,5.65,.75,0xf4f1ea);cofferBox(s,t+d,5.4,.32,5.65,.75,0xf4f1ea);cofferBox(s+d*.85,t,.09,4.65,6.05,.22,0xece9e2);cofferBox(s,t+d*.85,4.65,.09,6.05,.22,0xece9e2);}
      for(let u=-2.1;u<2.2;u+=.24)for(const d of[-2.25,2.25]){cofferBox(s+u,t+d,.09,.12,6.13,.12,0xf6f3ec);cofferBox(s+d,t+u,.12,.09,6.13,.12,0xf6f3ec);}
      if(t>-15)for(const r of[.65,.45,.24])cofferDisc(s,t,r,6.20,.045,0xe9e6de,{solid:false,seg:32});
      if(t < -15){
        // Small downlights run along the shared beams around the recessed panels.
        for(const offset of [-1.75,0,1.75]){
          cofferDisc(s+offset,t+2.68,.062,5.645,.008,{tex:'emit',color:0xf5f6f2},{solid:false});
          cofferDisc(s+2.68,t+offset,.062,5.645,.008,{tex:'emit',color:0xf5f6f2},{solid:false});
        }
      }else for(const ds of[-1.9,1.9])for(const dt of[-1.9,1.9])cofferDisc(s+ds,t+dt,.065,6.13,.035,{tex:'emit',color:0xf5f6f2},{solid:false});
    }
  }
  const visit = Date.now();
  const lexusShow = visit >= Date.parse('2026-11-05T00:00:00+09:00') &&
    visit < Date.parse('2026-11-09T00:00:00+09:00');
  zone('오픈 스테이지','1F',3,-32,33,-13,0,3.25,
    lexusShow ? '센트럴시티 팝업 광장 · 렉서스 올 뉴 ES' : '센트럴시티 팝업 광장');
  K.texture('ccR20Led',256,512,(g,w,h)=>{
    // A single abstract blue-water composition per face; exhibition programmes rotate.
    const grad=g.createLinearGradient(0,0,w*.4,h);
    grad.addColorStop(0,'#081629');grad.addColorStop(.44,'#064989');grad.addColorStop(.78,'#177cb0');grad.addColorStop(1,'#092d59');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let i=0;i<18;i++){
      const y=h*(i/16-.07),bend=Math.sin(i*1.45)*h*.10;
      const ribbon=g.createLinearGradient(0,y,w,y+h*.14);
      ribbon.addColorStop(0,'rgba(16,44,105,.5)');ribbon.addColorStop(.5,'rgba(93,203,223,.6)');ribbon.addColorStop(1,'rgba(22,69,136,.15)');
      g.fillStyle=ribbon;g.beginPath();g.moveTo(-20,y);
      g.bezierCurveTo(w*.31,y+h*.13+bend,w*.51,y-h*.18,w+20,y+h*.14);
      g.bezierCurveTo(w*.56,y-h*.11,w*.33,y+h*.17+bend,-20,y+.045*h);g.closePath();g.fill();
    }
    if(lexusShow){
      g.fillStyle='#f2f6fc';g.textAlign='center';g.font='bold 23px sans-serif';
      g.fillText('LEXUS LOUNGE',w/2,400);
    }
  },[1,1]);
  K.material('ccR20LedGlow',new K.THREE.MeshBasicMaterial({map:K.T.surface('ccR20Led').tex,color:0xffffff,side:K.THREE.DoubleSide}));
  K.detail({name:'오픈 스테이지 · LED 기둥',floor:'1F',y0:0,y1:6.5,poly:RECT(3,-32,33,-13)},()=>{
    const centers=[];
    for(const s of[5.5,14.5,23.5,31])for(const t of[-16,-27]){
      centers.push([t+21.5,0,s-18.25]);
      // Preserve the full-height original physics; the instanced cabinet supplies its finish.
      lbox(s,t,1.6,1.6,0,6.2,0x222227,{skip:['top','bottom','n','s','e','w']});
      const pts=RECT(s-.81,t-.81,s+.81,t+.81);
      for(let k=0;k<4;k++){
        const a=pts[k],b=pts[(k+1)%4],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
        K.quad('ccR20LedGlow',[[a[0],.76,a[1]],[b[0],.76,b[1]],[b[0],4.44,b[1]],[a[0],4.44,a[1]]],
          [-dz/length,0,dx/length],[[0,0],[1,0],[1,1],[0,1]]);
      }
    }
    const [x,z]=P(18.25,-21.5);
    placeStageMedia(K,x,z,R,centers);
  });
  // Reuse the detailed lounge, tableware and Lexus installation by a rigid translation
  // in the new hall frame. No copies remain in the terminal strip.
  const stageFrame={P,lbox,lsign,lwall,lcyl,lperson};
  {
    const outer=stageFrame;
    const P=(s,t)=>outer.P(s-46,t-38.5),RECT=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
    const lbox=(s,t,...args)=>outer.lbox(s-46,t-38.5,...args),lsign=(text,s,t,...args)=>outer.lsign(text,s-46,t-38.5,...args);
    const lwall=(a,b,c,d,...args)=>outer.lwall(a-46,b-38.5,c-46,d-38.5,...args),lcyl=(s,t,...args)=>outer.lcyl(s-46,t-38.5,...args),lperson=(s,t,...args)=>outer.lperson(s-46,t-38.5,...args);
    K.detail({name:'오픈 스테이지 · 이전한 라운지와 테이블',floor:'1F',y0:0,y1:3,poly:RECT(50,8,78,23)},()=>{
    // CC-D2: the white lounge is right of the 236-degree camera axis.
    // Its six-by-four-metre pocket stays between the s50 and s59.5 LED piers.
    const [loungeX,loungeZ]=P(54.8,20.45);
    placeOpenStageLounge(K,loungeX,loungeZ,R-PI/2);
    const collider={skip:['top','bottom','n','s','e','w']};
    for(const [ss,tt,reverse]of[[54.8,18.4,false],[54.8,22.5,true]]){
      // Preserve the seat and tabletop support heights of the original arrangement.
      lbox(ss,tt,2.75,.92,.14,.29,0xefeee7,collider);
      lperson(ss-.55,tt+(reverse?-.15:.15),0,{sit:true,rotY:reverse?F.W:F.E,shirt:reverse?0x596565:0xebe5da});
      const tableT=tt+(reverse?-1.1:1.1);
      lbox(ss,tableT,1.3,.72,.48,.07,0xf2efe6,collider);
    }

    });
    if (lexusShow) {
      K.detail({name:'오픈 스테이지 · 2026년 11월5~8일 렉서스 팝업',floor:'1F',y0:0,y1:8.3,poly:RECT(50,8,78,23)},()=>{
        lbox(66,14.2,12,5.5,.03,.12,{tex:'marble',color:0xddd5c7,gloss:.5});
        const q=P(66,14.2);K.vehicle({x:q[0],z:q[1],y:.15,rotY:R,kind:'car',color:0x111619,label:''});
        for(const [ss,tt]of [[60,11],[72,11],[69,18],[60,18]])lperson(ss,tt,0,{shirt:0x303735});
        for(const ss of [58,72]){lbox(ss,21,1.2,.7,0,.9,0xdad9d2);lwall(ss-.5,21,ss+.5,21,.9,1.45,{mat:'glass',thick:.025,solid:false});}
        lsign(['LEXUS LOUNGE','11월 5일~8일 · 오픈 스테이지'],65,10.3,2.8,6,.8,'W',{bg:'#252d35',fg:'#ffffff'});
      });
      K.detail({name:'렉서스 행사 · 안전선',floor:'1F',y0:0,y1:2.6,poly:RECT(50,8,78,23)},()=>{
        for(const ss of[60,63,66,69,72])for(const tt of[11.2,17.2])lcyl(ss,tt,0,.06,.95,0x242929,{solid:false});
        for(const tt of[11.2,17.2])lwall(60,tt,72,tt,.88,.96,{mat:0x252b29,thick:.025,solid:false});
        lsign('LEXUS POP-UP',73,14.2,1.1,.8,1.8,'N',{bg:'#f4f3ef',fg:'#28383e'});
      });
    }
  }
  K.detail({name:'중층 갤러리 · 검은 천장과 루프 난간',floor:'1M',y0:3.6,y1:7.1,poly:RECT(-11,-33,38,26)},()=>{
    // The user's M1F photos show a dark exposed grid across the corridor,
    // with a narrow strip of white panels above the shop fronts.
    for(let t=-27.5;t<17;t+=1.4)lbox(-5.55,t,.95,1.29,6.91,.06,{tex:'emit',color:0xf4f6f4},{solid:false});
    for(let s=0;s<38;s+=1.4)lbox(s,16.38,1.29,.95,6.91,.06,{tex:'emit',color:0xf4f6f4},{solid:false});
    for(let t=-27;t<18;t+=1.4)tube([-4.8,t,6.75],[-.6,t,6.75],.055,0x353838);
    for(let s=0;s<38;s+=1.4)tube([s,12.6,6.75],[s,16.8,6.75],.055,0x353838);
    for(const s of[1,12,23,34])lcyl(s,14,6.73,.10,.035,{tex:'emit',color:0xf3f2e9},{solid:false,seg:12});
    for(const t of[-21,-12,7]){lbox(-.9,t,.55,3.2,3.6,.44,{tex:'wood',color:0xc8a46c});for(const d of[-1.4,1.4])lbox(-.88,t+d,.58,.055,4.04,.035,0x2c7d78,{solid:false});}
    for(const[s,t]of[[-1.1,11],[10,12.6],[30,12.6]]){lbox(s,t,.3,.3,3.6,.8,0xa92c25);lcyl(s,t,3.65,.1,.5,0xd52c25,{solid:false});}
    lsign(['↑ 호남선 승차홈','← 지하철 3·7·9호선'],-2.5,-14,5.8,3,.6,'E',{bg:'#282c2c',fg:'#fff'});
    // Large white pots sit against the arcade, leaving the centre of the
    // public walkway unobstructed as in the photographed restaurant corridor.
    for(const [s,t]of[[6,12.85],[27,12.85]]){
      lcyl(s,t,3.6,.40,.48,0xf3f1e8,{solid:false,seg:16});
      lcyl(s,t,4.08,.045,1.05,0x645546,{solid:false,seg:8});
      for(const [ds,dt,dy]of[[0,0,0],[-.27,.05,-.14],[.28,-.05,-.08],[0,.23,.13]]){
        const [x,z]=P(s+ds,t+dt);K.dome({x,z,y:5.0+dy,rx:.30,ry:.35,rz:.27,mat:0x3f624c,seg:10,rings:5,hemi:false});
      }
    }
    for(const[s,t]of[[-2,5],[-2,-13],[10,14.5],[25,14.5]])lperson(s,t,3.6,{shirt:0x394744});
  });
  K.detail({name:'3게이트 · 금빛 천장과 안내',floor:'1F',y0:0,y1:3.4,poly:RECT(-19.5,-4.2,0,4.2)},()=>{
    for(const t of[-2.8,2.8]){lbox(-13.1,t,12,.06,3.12,.045,{tex:'emit',color:0xffe5af},{solid:false});lbox(-13,t,11.6,.14,.025,.009,{color:0x26282a,gloss:.5},{solid:false});}
    for(const s of[-18.6,-7.2])lbox(s,0,.14,5.7,.025,.009,{color:0x26282a,gloss:.5},{solid:false});
    for(const t of[-3.25,3.25])for(let s=-18;s<-7;s+=2.2){lbox(s,t,1.8,.06,.5,1.9,0x171d20,{solid:false});lsign('SHINSEGAE',s,t+(t<0?.04:-.04),1.6,1.65,.5,t<0?'E':'W',{bg:'#263338',fg:'#e6e1d4'});}
    for(const s of[-5.5,-2]){lbox(s,-4.08,1.4,.05,0,2.7,0x1c2325,{solid:false});lbox(s,-4.03,1.2,.03,.12,2.4,'glass',{solid:false});}
    for(const t of[-3.1,3.1])lbox(-3.3,t,5.9,.035,3.1,.025,{tex:'emit',color:0x91d7f4},{solid:false});
    // The cosmetics arcade already supplies the open glass door and sidelights.
    const[x,z]=P(-18,0);K.floorText('SHINSEGAE',{x,z,y:.035,w:3.4,h:.7,rotY:R,fg:'#323738'});
    lsign('반려동물 출입 기준',-2,-3.6,1.15,.7,1,'S',{bg:'#f1efea',fg:'#303535'});
  });
  // Seasonal decorations are a removable detail group, never collision boundaries.
  K.detail({name:'2026년 11월 · 3게이트 겨울 장식',floor:'1F',y0:0,y1:3.4,poly:RECT(-19,-3,38,3)},()=>{
    for(const[s,t]of[[-17,-2.45],[-17,2.45],[36,-4.5]]){
      lcyl(s,t,0,.32,.24,0xd6d3ca,{solid:false});for(let k=0;k<5;k++){const[x,z]=P(s,t);K.dome({x,z,y:.55+k*.36,rx:.65-k*.1,ry:.48,rz:.65-k*.1,mat:s<0?0xf4f3ec:0x34523e,seg:12,rings:5});}
      for(let k=0;k<12;k++){const a=k*2.4;lcyl(s+.35*Math.cos(a),t+.35*Math.sin(a),.55+(k%5)*.32,.045,.05,{tex:'emit',color:0xffedbd},{solid:false,seg:6});}
    }
  });
  for(const[name,s,t,y,yaw]of[['센트럴시티 중앙홀',8,0,0,R+PI],['센트럴시티 중층 갤러리',-2,5,3.6,R+PI],['스위트 가든 에스컬레이터',34,6,0,R],['3게이트 연결통로',-10,0,0,R]]){const[x,z]=P(s,t);K.spawn({name,x,z,y,yaw});}
}

// House of Shinsegae shops and their shared 1F–1M court below the hotel.
// Photographed south door and split-level stair override the former strip lobby.
// Closed leaves against the two existing boundary walls. The two plan
// registrations are separate, so use the doors explicitly to cross between them.
function wineDoor(box,sign,point,s,t,y,yaw,title) {
  const trim=(ds,dt,d,w,h0,h,mat)=>box(s-ds,t+dt,d,w,y+h0,h,mat,{solid:false});
  trim(.087,0,.05,1.8,.02,2.95,0x403329);
  for(const side of [-1,1]){
    trim(.121,side*.408,.025,.795,.06,2.4,0x58473b);
    trim(.141,side*.408,.019,.713,.23,2.12,{color:0x283334,gloss:.47});
    trim(.18,side*.074,.052,.031,.8,.67,0xc1a06d);
    trim(.14,side*.87,.085,.06,.02,2.94,0xb89a6b);
  }
  trim(.143,0,.077,1.77,2.48,.04,0xc1a06d);
  trim(.142,0,.077,1.77,2.92,.04,0xc1a06d);
  sign(title,s-.134,t,y+2.72,1.53,.2,'N',{bg:null,fg:'#ffebc9',pxPerM:200});
  // Centre the arrival in the aisle between the wine island and return wall.
  const [x,z]=point(s-1.22,t);
  const [ax,az]=point(s-.65,t),nx=(ax-x)/.57,nz=(az-z)/.57;
  function crossed(x0,z0,player){
    if(Math.abs(player.y-y)>.22) return false;
    const before=(x0-ax)*nx+(z0-az)*nz;
    const after=(player.x-ax)*nx+(player.z-az)*nz;
    if(before>=0 || after<0) return false;
    const f=before/(before-after);
    return Math.abs((x0-ax+(player.x-x0)*f)*nz-(z0-az+(player.z-z0)*f)*nx)<.72;
  }
  return {x,y,z,yaw,crossed};
}

const hosLobbyBounds=[6.1,6.7,17,17.2];
function hosUpperR20(K,foodLevel,gateWine) {
  const PI=Math.PI,R=Math.atan2(.358,.934),AX=Math.sin(R),AZ=Math.cos(R),EX=AZ,EZ=-AX;
  // The wine cellar stays at the court level above the recessed Famille lobby.
  // House 1M: 3.45 m above it, the storey the 1F rooms and wine cellar were built for.
  // The lift's L stop and the passage to the hotel are the hotel lobby floor (store 2F, y 7):
  // 2.36 m clear above the 1M under that 14 cm floor. 1.05 is close to the largest 1F height
  // these two rules allow (1.11); it is a model choice, not a measured rise.
  const Y1=HOS_Y1,YM=HOS_YM;
  const Q=(s,t)=>[4+AX*s+EX*t,137+AZ*s+EZ*t];
  const QR=(s0,t0,s1,t1)=>[Q(s0,t0),Q(s1,t0),Q(s1,t1),Q(s0,t1)];
  const F={S:R,N:R+PI,E:R+PI/2,W:R-PI/2};
  const axis=(v,knots)=>{let i=0;while(i<knots.length-2&&v>knots[i+1][0])i++;const[a,b]=[knots[i],knots[i+1]];return a[1]+(v-a[0])*(b[1]-a[1])/(b[0]-a[0]);};
  // r19 source registration, retained so every upper tenant and its furnishings move together.
  const hosMap=(s,t)=>[axis(s,[[-22.402,78],[-9.56959,89.8],[-7.2483,93.8],[-.836,99],[9.468,115],[45.122,138]]),axis(t,[[-34.845,18],[-22.284,21.5],[-13.084,33.5],[11.435,38.2]])];
  // Court fixed; extend the north wing and fit the unphotographed south wine wing inside JW.
  const reg=(s,t)=>{const[a,b]=hosMap(s,t);return[axis(a-107,[[-29,-43],[-8,-8],[8,8],[31,13]]),b-27.5];};
  const P=(s,t)=>Q(...reg(s,t));
  const RECT=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
  const box=(s,t,ds,dt,y,h,mat,o={})=>{const[x,z]=Q(s,t);return K.box({x,z,y,w:dt,d:ds,h,rotY:R,mat,...o});};
  const wall=(a,b,c,d,y0,y1,o={})=>K.wall(...Q(a,b),...Q(c,d),y0,y1,o);
  const sig=(text,s,t,y,w,h,face,o={})=>{const[x,z]=Q(s,t);K.sign(text,{x,z,y,w,h,rotY:F[face],...o});};
  const lbox=(s,t,ds,dt,y,h,mat,o={})=>{const a=reg(s-ds/2,t-dt/2),b=reg(s+ds/2,t+dt/2);return box((a[0]+b[0])/2,(a[1]+b[1])/2,b[0]-a[0],b[1]-a[1],y,h,mat,o);};
  const lsign=(text,s,t,y,w,h,face,o={})=>sig(text,...reg(s,t),y,Math.min(w,face==='N'||face==='S'?7:6),h,face,o);
  const lcyl=(s,t,y,r,h,mat,o={})=>{const[x,z]=P(s,t);K.cyl({x,z,y,r,h,mat,seg:12,...o});};
  const rod=(a,b,d,mat)=>{const A=new K.THREE.Vector3(...a),B=new K.THREE.Vector3(...b),D=B.clone().sub(A).normalize(),U=new K.THREE.Vector3(0,1,0).cross(D);if(U.lengthSq()<.01)U.set(1,0,0);else U.normalize();const V=D.clone().cross(U).normalize();const ring=C=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>C.clone().addScaledVector(U,u*d/2).addScaledVector(V,v*d/2).toArray());const aa=ring(A),bb=ring(B);for(let i=0;i<4;i++){const j=(i+1)%4;K.quad(mat,[aa[i],aa[j],bb[j],bb[i]],(i%2?U:V).toArray());}};
  const tube=(a,b,d=.04,mat=0xb49866)=>{const p=Q(a[0],a[1]),q=Q(b[0],b[1]);rod([p[0],a[2],p[1]],[q[0],b[2],q[1]],d,mat);};
  const rail=(a,b,c,d,y)=>{wall(a,b,c,d,y,y+1.04,{mat:'glass',thick:.035});tube([a,b,y+1.05],[c,d,y+1.05],.065,0x9a7f52);};
  K.texture('ccR20HosHoney',256,256,(g,w,h)=>{g.fillStyle='#a77543';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle=x%64?'#ad7e49':'#996b3f';g.fillRect(x+1,0,30,h);g.strokeStyle='#6c492e';g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}},[1.4,3.6]);
  K.texture('ccR20HosHerringbone',512,512,(g,w,h)=>{g.fillStyle='#1c1c1e';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.rotate(PI/4);for(let y=-640;y<640;y+=32)for(let x=-640;x<640;x+=128){const off=((y/32)%4)*32;g.fillStyle=['#252526','#2d2c2c','#202022','#29292a'][Math.abs((x/128+y/32)%4)];g.fillRect(x+off+1,y+1,125,29);g.strokeStyle='#575556';g.lineWidth=.75;g.strokeRect(x+off,y,128,32);g.fillStyle='#272728';g.fillRect(x+off+128,y+1,29,125);}g.restore();},[2.4,2.4]);
  const H1=(px,py)=>[4.316+(py-680.5)*(.092*85/126),-17.684-(px-1482.5)*(.092*85/126)];
  // Fit the band between the shared TWELVE/Jaipur frontage and the PSR
  // threshold while keeping the court and the outer mezzanine wall fixed.
  const HM=(px,py)=>{
    const south=axis(py,[[238,238],[894,894],[973,1170.5],[1348,1348]]);
    return [4.316+(south-695.5)*.039,-17.684-(px-1204.5)*.039];
  };
  const upperPoly=(coords,fn=H1)=>coords.map(q=>P(...fn(...q)));
  const upperRect=(r,fn=H1)=>upperPoly([[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],fn);
  // floor_B1.png, 2000px original: two belts at x=1749 and 1834 inside
  // the 1741..1841 void. Looking into the hall, ascent is on the right.
  const courtStart=-8, courtEnd=5.4;
  const laneAt=px=>courtStart+(px-1741)*(courtEnd-courtStart)/100;
  const upLane=laneAt(1749),downLane=laneAt(1834);
  const courtMiddle=(courtStart+courtEnd)/2, courtLength=courtEnd-courtStart;
  const court=QR(courtStart,-6,courtEnd,6);
  const hosDeck=upperRect([1149,250,1759,1338]),hosMDeck=upperRect([683,238,1730,1348],HM);
  const lobby=QR(...hosLobbyBounds),entryWell=QR(2.6,12.9,13.44,16.8);
  K.groundHole(court);
  K.groundHole([...lobby,Q(6.1,16.8),Q(2.6,16.8),Q(2.6,12.9),Q(6.1,12.9)]);
  const deckST=[reg(...H1(1149,250)),reg(...H1(1759,250)),reg(...H1(1759,1338)),reg(...H1(1149,1338))];
  // The stair reaches the outer edge, so cut an outline notch rather than an invalid outside hole.
  const north=deckST[0][0],south=deckST[2][0],west=deckST[1][1],east=deckST[0][1];
  const notchedDeck=[[north,east],[north,west],[south,west],[south,7.65],[6.1,7.65],[6.1,east]].map(q=>Q(...q));
  K.slab(notchedDeck,Y1,{mat:{tex:'wood',color:0xc4965c,gloss:.5},under:0xf2e8d5,holes:[court],thick:.23});
  // Retaining faces close the raised floor beside the split-level lobby.
  K.prism(notchedDeck,0,Y1-.23,{mat:'ccR20HosHoney',top:false,bottom:false,holes:[court],walkTop:false});
  // The open west edge above the hotel front lobby (a 0.6 m plinth comes within a step of the
  // 1F near s -13) is guarded up to the first restaurant wall. In pieces, as the hotel page keeps
  // a neighbour's faces by their centres near the junction.
  for(let a=north;a<-12.24-.01;a+=7.69)rail(a,-9.45,Math.min(a+7.69,-12.24),-9.45,Y1);
  // Close the step from the food-hall soffit to the gallery base.
  // Each rim picks out a separate gallery when viewed from below.
  K.polyWalls(court,-.36,.02,{mat:'ccR20HosHoney',thick:.08,solid:false});
  for(const y of [-.31,.12,Y1-.2,YM-.2,YM+3.19]){
    for(const t of [-6,6])box(courtMiddle,t,courtLength,.12,y,.065,{tex:'emit',color:0xffdc96},{solid:false});
    for(const s of [courtStart,courtEnd])box(s,0,.12,12,y,.065,{tex:'emit',color:0xffdc96},{solid:false});
  }
  K.slab(hosMDeck,YM,{mat:{tex:'marble',color:0xe8dfd0,gloss:.5},under:0xf4ebdd,holes:[court],thick:.23});
  // The south filler strip (s 10.85..13) stops at the lobby wall (t 6.7), so the lowered 1M datum
  // leaves the double-height lobby and the stair under its 5.4 ceiling.
  for(const poly of [RECT(-22.402,-34.845,-13.5265,3.014),QR(10.846,-9.5,13,6.7),RECT(-13.5265,2.6545,29.7635,3.014)])K.slab(poly,YM,{mat:0xc6bba3,under:0xeee0c4,walk:false,thick:.2});
  // The JW door on the 1M guide and the belt behind the glass (Nov 22,
  // 1386). Keep its upper return distinct from the two public atrium belts.
  const [jwS,jwT]=reg(...HM(1037,396));
  const jwHead=-12.4,jwEdge=-10.85,jwSide=jwT-.84;
  // The flight reaches the edge of the mezzanine ceiling. Notch that
  // edge all the way to the L passage, leaving full headroom through the turn.
  const [mNorth,mEast]=reg(...HM(683,238)),[mSouth,mWest]=reg(...HM(1730,1348));
  // The 1M deck reaches 0.2-0.8 m past the west cell walls (outer faces t -9.64..-10.19), beside
  // the hotel 2F floor (y 6). Fill its edge up to the hotel floor so it is no pit, stop the
  // mezzanine ceiling there, and close the House face to its old top as seen from the hotel side.
  const mOuter=-10.2;
  const mCeiling=[[mNorth,mEast],[mNorth,mOuter],[mSouth,mOuter],[mSouth,mEast],
    [jwEdge,mEast],[jwEdge,jwSide],[jwS-.05,jwSide],[jwS-.05,mEast]].map(p=>Q(...p));
  K.slab(mCeiling,YM+3.6,{mat:0xc6bba3,under:0xeee0c4,walk:false,thick:.2});
  // In 4 m pieces: the hotel page keeps a neighbour's faces by their centres near the junction.
  for(let a=mNorth;a<mSouth-.01;a+=4){
    const b=Math.min(a+4,mSouth);
    K.prism(QR(a,mWest,b,mOuter),YM,6,{mat:0xd8cfc0,walkTop:true});
    wall(a,mOuter,b,mOuter,6,8.92,{mat:'ccR20HosHoney',mat2:0xf0e5d0,thick:.12});
  }
  for(const s of [courtStart,courtEnd])box(s,0,.28,12.24,YM+3.24,.16,0x795337,{solid:false});
  for(const t of [-6,6])box(courtMiddle,t,courtLength,.28,YM+3.24,.16,0x795337,{solid:false});
  for(let s=courtStart+1.7;s<courtEnd;s+=3.34)for(const t of [-4.55,-2.25,0,2.25,4.55]){
    const [x,z]=Q(s,t);
    K.cyl({x,z,y:YM+3.35,r:.105,h:.05,mat:0x775636,seg:10,solid:false});
    K.cyl({x,z,y:YM+3.34,r:.077,h:.012,mat:{tex:'emit',color:0xfff5ce},seg:10,solid:false});
  }
  for(const y of [Y1,YM]){
    for(const s of [courtStart,courtEnd])rail(s,-6,s,6,y);
    for(const t of [-6,6]){
      if(y===YM&&t===6){rail(courtStart,t,courtEnd,t,y);continue;}
      rail(courtStart,t,upLane-.75,t,y);
      rail(upLane+.75,t,downLane-.75,t,y);
      rail(downLane+.75,t,courtEnd,t,y);
    }
  }
  K.zone({name:'하우스 오브 신세계',sub:'푸드홀 라운지 · 와인셀러',floor:'B1',
    poly:court,y0:foodLevel,y1:Y1,priority:11,streetAccess:false,shop:false});
  // The 1F balcony is the transfer between the stacked pairs. Walk around
  // the opening to continue to 1M (Nov 22, frames 1391–1416).
  for(const [s,dir] of [[upLane,'up'],[downLane,'down']]){
    for(const [ya,yb] of [[foodLevel,Y1],[Y1,YM]]){
      K.escalator(...Q(s,6),...Q(s,-6),{ya,yb,w:1.18,dir,sideMat:'ccR20HosHoney',truss:'ccR20HosHoney',openTruss:true});
      for(const ds of [-.7,.7])tube([s+ds,6,ya+.98],[s+ds,-6,yb+.98],.06,0x302a24);
      for(const [t,y] of [[6.1,ya],[-6.1,yb]]){
        box(s,t,1.17,.2,y+.007,.016,0xc4b49a,{solid:false});
        box(s,t,.85,.045,y+.024,.01,{tex:'emit',color:0x4cdcc8},{solid:false});
      }
    }
  }
  K.slab(QR(-8.4,-7.0,8.6,-6.0),YM,{mat:{tex:'marble',color:0xe8dfd0,gloss:.5},thick:.2});
  K.slab(QR(5.8,6,8.6,7.65),Y1,{mat:{tex:'marble',color:0xe8dfd0,gloss:.5},thick:.2});
  const hosUpperCell=(name,coords,face,kind,y,fn=H1)=>{
    // Keep whole furnished rooms, moving their fronts just clear of the verified court landings.
    const shift=name==='분더샵 메자닌'?-1.4:name==='신세계안피부과'?1.1:0;
    // Retain every display while fitting the west wing clear of JW's y6 hotel rooms.
    // Keep the cellar's oak finish and wall inside the deck notch beside the longer stair.
    const cellT=t=>kind==='wine'?Math.min(t,7.65):name==='분더샵 메자닌'?-7+(t+shift+7)*.78:t+shift;
    const P=(s,t)=>{const[a,b]=reg(s,t);return Q(a,cellT(b));};
    const upperPoly=(points,f)=>points.map(q=>P(...f(...q)));
    const lbox=(s,t,ds,dt,y,h,mat,o={})=>{const a=reg(s-ds/2,t-dt/2),b=reg(s+ds/2,t+dt/2);return box((a[0]+b[0])/2,(cellT(a[1])+cellT(b[1]))/2,b[0]-a[0],cellT(b[1])-cellT(a[1]),y,h,mat,o);};
    const lcyl=(s,t,y,r,h,mat,o={})=>{const[x,z]=P(s,t);K.cyl({x,z,y,r,h,mat,seg:12,...o});};
    const lsign=(text,s,t,y,w,h,face,o={})=>{const[a,b]=reg(s,t);sig(text,a,cellT(b),y,Math.min(w,face==='N'||face==='S'?7:6),h,face,o);};
    const poly=upperPoly(coords,fn),pts=coords.map(q=>fn(...q));
    const s0=Math.min(...pts.map(q=>q[0])),s1=Math.max(...pts.map(q=>q[0])),t0=Math.min(...pts.map(q=>q[1])),t1=Math.max(...pts.map(q=>q[1]));
    const sourceDoor={'와인셀라':[1482.5,1117],'분더샵 메자닌':[1385.225,700],'트웰브 강남':[1134,894],'PSR':[1342,973]}[name];
    const [ss,tt]=sourceDoor?fn(...sourceDoor):[face==='N'?s0:face==='S'?s1:(s0+s1)/2,face==='E'?t1:face==='W'?t0:(t0+t1)/2];
    const door=P(ss,tt),frontWidth=face==='N'||face==='S'?t1-t0:s1-s0;
    const openings=[{x:door[0],z:door[1],w:Math.min(4.2,frontWidth-1),y0:y,y1:y+2.9}];
    if(name==='피어커피'||name==='바위파스타바'){
      // The 42-pixel café cell narrows to 0.72 m here. Recess the shared
      // jamb at the north aisle so its entrance clears a player's width.
      // Keep the exterior wall continuous above the edge of the raised deck.
      const [x,z]=P(...fn(1708,557));
      openings.push({x,z,w:2.0,y0:y,y1:y+2.9});
      if(name==='바위파스타바'){
        const [x,z]=P(...fn(1688,547));
        openings.push({x,z,w:1.1,y0:y,y1:y+2.9});
      }
    }
    if(name==='윤해운대갈비'){
      // Audit R246: the registered south leg narrows to about 1 m, so the
      // dining room also opens through its hall-side wall (pixels x1353-1445).
      openings.push({x:(poly[2][0]+poly[3][0])/2,z:(poly[2][1]+poly[3][1])/2,w:2.4,y0:y,y1:y+2.9});
    }
    if(name==='신세계안피부과'){
      // The independent 1M guide otherwise lays this frontage through the
      // shared lift. Its open lobby continues along the court-side landing.
      const q=Q(-1.8,6.9313);openings.push({x:q[0],z:q[1],w:8.4,y0:y,y1:y+2.9});
      // The 1M guide leaves pixels x864–953 open on the clinic's north wall.
      // Keep the jamb at x954 and widen the 0.68 m registered gap toward x780.
      const [front, jamb]=reg(...fn(954,600)), width=1.14, middle=cellT(jamb)+width/2;
      const [x,z]=Q(front,middle);
      openings.push({x,z,w:width,y0:y,y1:y+2.46});
      sig(name,front-.04,middle,y+2.76,1.28,.27,'N',{bg:null,fg:'#48372d',pxPerM:180});
    }
    if(shift)K.slab(poly,y,{mat:{tex:'marble',color:0xe8dfd0,gloss:.5},under:0xf4ebdd,thick:.23});
    const gallery = kind === 'gallery';
    K.polyWalls(poly,y,y+3.22,{mat:gallery?0xf0ece4:'ccR20HosHoney',inner:gallery?0xf5f1eb:0xf0e5d0,thick:.12,openings});
    const zone = {name,floor:y===YM?'1M':'1F',poly,y0:y,y1:y+3.4,priority:11};
    if (name==='분더샵 메자닌') zone.sub='메자닌 분더샵 · 발렉스트라 · 꼬르떼 · 카미치에';
    if (name==='PSR') zone.sub='PSR 라운지 · 퍼스널 쇼핑 룸';
    if (kind==='wine') zone.sub='와인셀러 · 하우스오브신세계';
    if (gallery) {
      const visit = Date.now();
      zone.sub = visit >= Date.parse('2026-09-10T00:00:00+09:00') && visit < Date.parse('2026-11-19T00:00:00+09:00')
        ? 'BEYOND LANDSCAPE · 하우스오브신세계' : '하우스오브신세계 · 전시실';
    }
    K.zone(zone);
    if (kind==='wine') {
      K.hpoly({tex:'wood',color:0xb98a53,gloss:.3},poly,y+.018,true);
      houseWineDisplays(K,Q,R,y,poly,openings[0]);
      return;
    }
    if (gallery) {
      // The official gallery photographs show a clear view through two rounded
      // jambs and a freestanding wall with a passage on either side.
      const [back,left] = reg(s0,t0), [front,right] = reg(s1,t1);
      const [,entry] = reg(ss,tt), wallT = entry - 1.7, middle = (back+front)/2;
      wall(middle-1.75,wallT,middle+1.75,wallT,y,y+3.2,{mat:0xf2efe9,thick:.24});
      for (const side of [-1,1]) {
        const t = entry + side*(openings[0].w/2+.24), [x,z] = Q(front,t);
        K.cyl({x,z,y,r:.24,h:2.88,mat:0xeeeae3,seg:20});
      }
      sig(['SHINSEGAE','GALLERY'],front+.08,entry-openings[0].w/2-1.07,y+1.65,1.02,.32,'S',{bg:null,fg:'#332f2a'});
      K.detail({name,floor:'1M',poly,y0:y,y1:y+3.4},()=>{
        K.hpoly({tex:'wood',color:0xc7a77e,gloss:.25},poly,y+.018,true);
        K.hpoly(0xf4f1eb,poly,y+3.22,false);
        const decor = {solid:false};
        // Muted sample panels locate the display surfaces. The original
        // artworks and the measured positions of the exhibits are not available.
        const panel = (s,t,onSide,w,h,color) => {
          box(s,t,onSide?w:.07,onSide?.07:w,y+1.6-h/2,h,0x766b59,decor);
          box(s,t,onSide?w-.10:.085,onSide?.085:w-.10,y+1.65-h/2,h-.10,color,decor);
        };
        panel(back+.11,entry,false,2.18,1.52,0x869b7a);
        panel(back+.11,entry-2.7,false,1.04,.79,0x98b4c2);
        for (const side of [left+.12,right-.12]) {
          panel(middle-2.15,side,true,1.46,1.12,0xa2b29d);
          panel(middle+.8,side,true,1.18,.95,0xd1b595);
          box(middle,side+(side<entry?.68:-.68),front-back-1.0,.035,y+3.10,.05,0x9f9a90,decor);
        }
        for (const offset of [-.16,.16]) panel(middle,wallT+offset,true,1.84,1.36,offset<0?0x98a8b5:0xb0a1a4);
      });
      return;
    }
    lsign(name,ss,tt,y+2.65,Math.min(6,frontWidth-.4),.43,face,{bg:'#4a3526',fg:'#f5e4bb',font:"serif"});
    K.detail({name,floor:y===YM?'1M':'1F',y0:y,y1:y+3.3,poly},()=>{
      K.hpoly({tex:'wood',color:0xb98a53,gloss:.3},poly,y+.018,true);
      if (kind === 'rugs') {
        // The Gangnam showroom photograph shows full-length textiles on a
        // timber rail and a lit grid of swatches. Keep the shallow aisle open.
        const [back,left]=reg(s1,t0), [,right]=reg(s1,t1), span=right-left;
        const displayS=back-.20, timber={tex:'wood',color:0x9a7651}, decor={solid:false};
        box(displayS,(left+right)/2,.21,span-.25,y+.12,2.38,timber,decor);
        const weave=[0x8c9ca6,0xc5b293,0x9eaa9c,0xd0ba97,0xc5977e,0xad9c8d];
        for(let i=0;i<3;i++){
          const t=left+.68+i*.54, mat={tex:'carpet',color:weave[i]};
          box(displayS-.15-.025*i,t,.06,.92,y+.27,1.99,mat,decor);
        }
        for(let row=0;row<2;row++)for(let col=0;col<3;col++)
          box(displayS-.12,right-.51-col*.56,.05,.49,y+.45+row*.81,.71,{tex:'carpet',color:weave[row*3+col]},decor);
        return;
      }
      // The plan-to-world registration is piecewise scaled. Check spacing
      // after that transform so chairs and racks do not pile up where the
      // room footprint is compressed.
      const furnishedAt=[];
      // 1F dining rooms: the registration squeezes plan widths unevenly, so
      // step finely across the room and keep tables clear of walls and each other.
      const dining=kind==='food'&&y===Y1;
      const wallGap=q=>Math.min(...poly.map((a,i)=>{const b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(q[0]-a[0]-dx*u,q[1]-a[1]-dz*u);}));
      for(let seedS=s0+1.4;seedS<s1-1;seedS+=3.0)for(let seedT=t0+1.2;seedT<t1-1;seedT+=dining?.25:3.0){
        let s=seedS,t=seedT;
        const inLiftLane=(a,b)=>{const[u,v]=hosMap(a,b);return u>101&&u<110&&v>33.3&&v<35.5;};
        if(name==='신세계안피부과'&&inLiftLane(s,t)){
          // Retain the clinic table/chair clusters, moving only those which
          // collide with the newly aligned shaft and its northern approach.
          const next=[[s-4.5,t],[s+4.5,t],[s,t+4.5],[s,t-4.5],[s-7.5,t],[s+7.5,t]].find(q=>!inLiftLane(...q)&&K.pointInPoly(...P(...q),poly));
          if(next)[s,t]=next;
        }
        const q=P(s,t);if(!K.pointInPoly(...q,poly)||Math.hypot(s-ss,t-tt)<2.1)continue;
        if(name==='윤해운대갈비'&&Math.hypot(q[0]-openings[1].x,q[1]-openings[1].z)<1.8)continue; // keep the hall-side door clear
        if(dining&&(wallGap(q)<.85||furnishedAt.some(p=>Math.hypot(q[0]-p[0],q[1]-p[1])<2.3)))continue;
        if(y===YM && furnishedAt.some(p=>Math.hypot(q[0]-p[0],q[1]-p[1])<1.8))continue;
        furnishedAt.push(q);
        if(kind==='fashion'){
          // The Mezzanine is a residential-style fashion/lifestyle edit:
          // warm timber shelves, garments, low display tables and art objects.
          // Placement is a plan-based approximation, not a surveyed shop photo.
          const row=Math.round((seedS-s0)/3),col=Math.round((seedT-t0)/3);
          if((row+col)%3===0){
            if(name==='분더샵 메자닌'&&row===2&&col===1){
              // 2024 Gangnam opening photos show a pale shoe display set
              // into warm timber framing above wooden drawers. The precise
              // shelf position and current assortment are not surveyed.
              // https://www.newsis.com/view/?id=NISX20240828_0002866117
              lbox(s,t,1.55,.42,y,1.9,0xe4d9c8,{solid:false});
              lbox(s,t,1.55,.55,y,.38,{tex:'wood',color:0x795035},{solid:false});
              for(const d of[-.75,.75])lbox(s+d,t,.07,.54,y+.38,1.52,0x795035,{solid:false});
              for(const h of [.43,.89,1.35,1.79]){
                lbox(s,t,1.55,.55,y+h,.045,0xb68e67,{solid:false});
                for(const [i,d]of[-.54,-.18,.18,.54].entries()){
                  const c=i%3===0?0x282621:i%3===1?0x6b5545:0x3e3029;
                  lbox(s+d-.04,t+.30,.25,.18,y+h+.045,.065,c,{solid:false});
                  lbox(s+d+.04,t+.30,.11,.15,y+h+.11,.09,c,{solid:false});
                }
              }
            }else{
              lbox(s,t,1.55,.52,y,1.9,{tex:'wood',color:0x72553c},{solid:false});
              for(const h of [.42,.88,1.34,1.78])lbox(s,t,1.58,.56,y+h,.035,0xa78a68,{solid:false});
              for(const [i,d]of[-.53,-.27,0,.27,.53].entries()){
                lcyl(s+d,t,y+.92,.075,.20,[0xe5ded0,0x928575,0xd6c8b2,0x9b7254,0xe9e4db][i],{solid:false,seg:9});
                lbox(s+d,t,.16,.14,y+1.38,.27,[0xf0ece2,0x9f8d78,0xd8cec0][i%3],{solid:false});
              }
            }
          }else if((row+col)%3===1){
            for(const d of[-.72,.72])lbox(s+d,t,.045,.08,y,.15,0x746149,{solid:false});
            for(const d of[-.70,.70])lbox(s+d,t,.035,.035,y+.14,1.45,0x9c8968,{solid:false});
            lbox(s,t,1.42,.035,y+1.57,.035,0x9c8968,{solid:false});
            for(const [i,d]of[-.48,-.24,0,.24,.48].entries()){
              lbox(s+d,t,.17,.08,y+.57,.88,[0xd2c7b6,0x8f8580,0x292b2e,0xb6a391,0xe6ded0][i],{solid:false});
              lbox(s+d,t,.025,.025,y+1.44,.10,0x8e806c,{solid:false});
            }
          }else{
            lbox(s,t,1.45,.75,y+.65,.08,{tex:'wood',color:0x8a694e},{solid:false});
            for(const d of[-.55,.55])lbox(s+d,t,.06,.60,y,.65,0x73573f,{solid:false});
            for(const [i,d]of[-.42,0,.42].entries())lcyl(s+d,t,y+.73,.10,.22,[0xe8e0d1,0x8d7965,0xd0bd9e][i],{solid:false,seg:10});
          }
        }else if(kind==='psr'){
          // Private shopper rooms are lounges, not public sales racks.
          lbox(s,t,1.35,.65,y+.42,.16,0xb7a895,{solid:false});
          lbox(s,t+.24,1.35,.16,y+.58,.48,0xa99a87,{solid:false});
          lbox(s,t-.72,.90,.50,y+.44,.07,{tex:'wood',color:0x8a6e52},{solid:false});
          lcyl(s,t-.72,y+.51,.07,.16,0xded7c7,{solid:false,seg:9});
        }else if(name==='트웰브 강남'){
          // TWELVE's interior designer describes warm timber, leather
          // banquettes, brass-and-paper lamps, and an intimate dining salon.
          // These furnishings evoke that palette; their exact positions are
          // inferred from the official floor-plan footprint.
          lcyl(s,t,y+.72,.48,.07,{tex:'marble',color:0xe5d9c7,gloss:.5},{solid:false});
          lbox(s+.77,t,.48,1.10,y+.38,.18,0x724d42,{solid:false});
          lbox(s+1.0,t,.15,1.10,y+.56,.52,0x765044,{solid:false});
          lbox(s-.70,t,.43,.43,y+.42,.10,0x816c59,{solid:false});
          lbox(s-.89,t,.09,.43,y+.52,.40,0x816c59,{solid:false});
          lcyl(s+.13,t,y+.79,.045,.24,0x9f865f,{solid:false,seg:10});
          lcyl(s+.13,t,y+1.03,.14,.14,{tex:'emit',color:0xffe8ba},{solid:false,seg:12});
        }else{
          lcyl(s,t,y+.72,.48,.07,{tex:'marble',color:0xe9dec8,gloss:.5});
          for(const d of[-.7,.7]){lbox(s+d,t,.46,.46,y+.42,.1,0x8a6543,{solid:false});lbox(s+d+Math.sign(d)*.2,t,.08,.46,y+.52,.4,0x8a6543,{solid:false});}
        }
      }
    });
  };
  hosUpperCell('윤해운대갈비',[[1248,251],[1445,251],[1445,474],[1353,474],[1353,577],[1248,577]],'S','food',Y1);
  hosUpperCell('고량주관',[[1498,251],[1626,251],[1626,474],[1498,474]],'S','food',Y1);
  // The narrow L'Occitane sliver at the left crop of this guide is the
  // full plaza store in hallR20, beside the shared 1F passage.
  hosUpperCell('바위파스타바',[[1608,547],[1708,547],[1708,701],[1608,701]],'E','food',Y1);
  hosUpperCell('피어커피',[[1708,547],[1750,547],[1750,701],[1708,701]],'N','cafe',Y1);
  // The House and department-store 1F guides both put a men's/women's
  // restroom entrance against the cellar's north edge. The schematic fit
  // narrows this doorway and the Famille stair cuts into the rear of the bay.
  // Model only the supported entrance before that stair, keeping its landing clear.
  {
    const [front, right] = reg(...H1(1194,712));
    const [, left] = reg(...H1(1262,712));
    const back = 5.35, middle = (left+right)/2;
    // Flare each jamb by 0.32 m at the mouth. The registered room is only
    // 0.81 m wide here; the flared threshold allows approach from either side.
    const mouthLeft = left-.32, mouthRight = right+.32;
    const finish = {mat:0xe4dfd4,thick:.045};
    wall(front,mouthLeft,back,left,Y1,Y1+2.80,finish);
    wall(front,mouthRight,back,right,Y1,Y1+2.80,finish);
    wall(back,left,back,right,Y1,Y1+2.80,finish);
    wall(front,mouthLeft,front,mouthRight,Y1+2.28,Y1+2.80,finish);
    sig('화장실',front-.04,middle,Y1+2.53,.70,.23,'N',{bg:null,fg:'#393a36',pxPerM:200});
    K.zone({name:'화장실 입구',floor:'1F',sub:'남자 화장실 · 여자 화장실 · 와인셀러 앞',
      poly:[Q(front,mouthLeft),Q(back,left),Q(back,right),Q(front,mouthRight)],y0:Y1,y1:Y1+2.80,priority:12});
  }
  // L-shaped wine cellar surrounds the southern open court; no wall across the north approach.
  hosUpperCell('와인셀라',[[1153,790],[1359,790],[1359,1117],[1608,1117],[1608,702],[1759,702],[1759,1338],[1247,1338],[1247,967],[1153,967]],'N','wine',Y1);
  // West threshold in hos_1F.jpg, also marked at (1824,1229) on floor_1F.png.
  const cellarWine=wineDoor(box,sig,Q,...reg(...H1(1548,1338)),Y1,R-PI/2,'파미에 1게이트 · 호남선');
  K.portal({...gateWine,r:1,label:'하우스 오브 신세계 · 와인셀라로 이동',to:cellarWine});
  K.portal({...cellarWine,r:1,label:'파미에 1게이트 · 스타벅스 쪽으로 이동',to:gateWine});
  hosUpperCell('신세계 갤러리',[[1068,238],[1305,238],[1305,365],[1068,365]],'S','gallery',YM,HM);
  hosUpperCell('분더샵 메자닌',[[1315,249],[1597,249],[1631,523],[1661,793],[1641,1008],[1382,1008],[1388,435],[1315,365]],'E','fashion',YM,HM);
  hosUpperCell('신세계안피부과',[[780,600],[970,600],[970,733],[1038,733],[1038,905],[867,905],[867,925],[683,925],[683,646],[725,646],[725,790],[867,790],[867,733],[780,733]],'W','office',YM,HM);
  hosUpperCell('자이푸르 러그',[[1200,894],[1304,894],[1304,973],[1200,973]],'N','rugs',YM,HM);
  hosUpperCell('트웰브 강남',[[899,937],[1068,937],[1068,894],[1200,894],[1200,1117],[1234,1117],[1234,1241],[1305,1241],[1305,1348],[731,1348],[731,1248],[899,1248],[899,1144],[953,1144],[953,1050],[899,1050]],'N','cafe',YM,HM);
  hosUpperCell('PSR',[[1200,973],[1382,973],[1382,1008],[1677,1008],[1700,1205],[1603,1205],[1603,1255],[1572,1255],[1572,1348],[1305,1348],[1305,1241],[1234,1241],[1234,1117],[1200,1117]],'N','psr',YM,HM);

  for(const[poly,y,floor,sub]of[[hosDeck,Y1,'1F','와인셀러 · 레스토랑'],[hosMDeck,YM,'1M','아트 앤 라이프 · 카페']])K.zone({name:'하우스 오브 신세계',floor,sub,poly,y0:y,y1:y===Y1?YM:y+3.6,priority:10});
  // The upper stair head joins the retained east balcony without a step.
  K.slab(QR(4.0,6,6.6,12.1),Y1,{mat:{tex:'darkstone',color:0x303032,gloss:.3},thick:.2});
  // A continuous return around the two belts joins the dark threshold in Famille.
  const lobbyTile={tex:'ccR20HosHerringbone',gloss:.3};
  const apron=[...lobby,
    Q(6.1,16.8),Q(13.44,16.8),Q(13.44,12.9),Q(6.1,12.9)];
  // The sill overlaps the parquet. Recess the finish 4 mm below that stone
  // while keeping one level walking surface across both sides of JF1.
  K.slab(apron,familleY-.004,{mat:lobbyTile,under:0xe9d9bc,thick:.18,walk:false});
  K.phys.addSurface(apron,familleY,{tag:'centralcity'});
  // Close the step in the food hall ceiling along the edges of the recess.
  for(const [a,b,c,d] of [[6.1,6.7,6.1,12.9],[6.1,6.7,14.55,6.7]])
    wall(a,b,c,d,familleY-.18,-.32,{mat:'ccR20HosHoney',thick:.04,solid:false});
  // Keep the foot inside JF1 and use the former upper landing for the extra
  // risers. The 4.2 m run gives fourteen 30 cm treads up to the wine cellar.
  const foot=12.375,head=foot-4.2;
  const stone={tex:'darkstone',color:0x222224,gloss:.5};
  K.stairs(...Q(foot,9.81),...Q(head,9.81),{w:3.7,ya:familleY,yb:Y1,mat:stone,rails:false});
  K.slab(QR(6.6,7.96,head,11.66),Y1,{mat:stone,thick:.16});
  K.zone({name:'하우스 오브 신세계',floor:'1F',sub:'파미에스테이션 · 와인셀러 연결 계단',
    poly:QR(4,7.96,13.2,11.66),y0:familleY,y1:Y1+2.4,priority:13,streetAccess:false});
  for(const t of[7.93,11.69]){
    tube([foot,t,familleY+.94],[head,t,Y1+.94],.055,0xb49866);
    tube([head,t,Y1+.94],[6.325,t,Y1+.94],.055,0xb49866);
    for(const[s,y]of[[foot,familleY],[(foot+head)/2,(familleY+Y1)/2],[head,Y1],[6.325,Y1]])
      tube([s,t,y],[s,t,y+.94],.04,0xb49866);
  }
  for(const[s,y]of[[foot+.2,familleY+.015],[head-.35,Y1+.015]]){
    box(s,9.81,.36,3.5,y,.025,0xd7b550,{solid:false});
    for(let t=8.16;t<11.56;t+=.12)box(s,t,.32,.025,y+.026,.008,0xe5c76d,{solid:false});
  }
  // Nov 7 walk 279–281 and Nov 22 1298–1304. The paired belts meet
  // the Famille apron side by side, centred on t=14.85.
  K.zone({name:'하우스 오브 신세계',sub:'푸드홀 ↔ 파미에스테이션 · JAJU',floor:'B1',
    poly:entryWell,y0:foodLevel,y1:familleY,priority:12,streetAccess:false,shop:false});
  for(const [t,dir] of [[14.01,'up'],[15.69,'down']]){
    K.escalator(...Q(2.6,t),...Q(13.44,t),{ya:foodLevel,yb:familleY,w:1.18,dir,sideMat:0x22272a});
    for(const edge of [-.68,.68])tube([2.6,t+edge,foodLevel+.96],[13.44,t+edge,familleY+.96],.065,0x252b2b);
    for(const [s,y] of [[2.52,foodLevel],[13.53,familleY]]){
      box(s,t,.16,1.18,y+.012,.018,0xc7ccc8,{solid:false});
      box(s,t,.06,.72,y+.041,.04,{tex:'emit',color:0x41e5ce},{solid:false});
    }
  }
  // Leave a cross-aisle from both belts to JF1 before the brick pier.
  box(2.57,14.85,.22,4.57,-.45,.45,'ccR20HosHoney',{solid:false});
  for(const t of [12.75,16.95]){
    box(2.57,t,.22,.37,foodLevel,-foodLevel-.45,'ccR20HosHoney',{solid:false});
    box(2.45,t,.03,.06,foodLevel,-foodLevel-.45,0xb69c6a,{solid:false});
  }
  for(const t of [-1.16,1.16]){
    tube([2.62,14.85+t,foodLevel+3.29],[2.62,14.85+t,-.42],.028,0x695543);
    tube([14.89,14.33+t,familleY+2.94],[14.89,14.33+t,5.4],.028,0x695543);
  }
  sig('↑ 파미에스테이션   ·   JAJU',2.56,14.85,foodLevel+3.1,3.22,.44,'N',{bg:'#322c26',fg:'#ffe8bc'});
  sig('파미에스테이션   ·   JAJU  →',14.84,14.33,familleY+2.75,3.1,.4,'N',{bg:'#322c26',fg:'#ffe8bc'});
  for(const t of [12.9,16.8]){
    const inset=t<14.85?.054:-.054;
    wall(2.6,t,13.44,t,foodLevel,familleY,{mat:'ccR20HosHoney',thick:.08});
    tube([2.6,t+inset,foodLevel+1.15],[13.44,t+inset,familleY+1.15],.045,{tex:'emit',color:0xffdda5});
    rail(2.6,t,13.44,t,familleY);
  }
  rail(2.6,12.9,2.6,16.8,familleY);
  K.slab(QR(-2.3,12.4,2.6,17.2),foodLevel,{mat:{tex:'marble',color:0xddd2bc,gloss:.5},under:false,ceil:false,thick:.15});
  // Charcoal returns, walnut piers and the bevelled, backlit glass-block high window.
  // The House 1M deck (YM) overhangs the lobby for s < 10.85, t < 9.02: stop under its slab there.
  wall(8.7,6.7,10.85,6.7,familleY,YM-.23,{mat:0x2a2928,thick:.16});
  wall(10.85,6.7,17.0,6.7,familleY,5.4,{mat:0x2a2928,thick:.16});
  wall(2.6,17.2,17.0,17.2,foodLevel,5.4,{mat:0x2a2928,thick:.16});
  box(10.1,12.25,6.2,.58,familleY,5.4-familleY,{tex:'wood',color:0x8b5a33});
  box(13.1,12.25,.35,1.1,familleY,5.4-familleY,'ccHosHoney');
  for(const y of [familleY+1.09,familleY+2.38,familleY+3.68,3.68])box(13.278,12.25,.012,1.1,y,.012,0x594633,{solid:false});
  box(13.296,12.25,.045,.105,familleY,2.39,0xbe995f,{solid:false});
  box(13.32,12.25,.027,.23,familleY+.05,1.31,0xca9f61,{solid:false});
  sig(['1F','L','1M','1F','B1'],13.34,12.25,familleY+.74,.14,1.05,'S',{bg:null,fg:'#fff6db',pxPerM:420});
  box(13.34,12.25,.045,.058,familleY+1.64,.61,{tex:'emit',color:0xffe6bc},{solid:false});
  sig(['↖ 1F','와인셀러'],13.31,11.945,familleY+1.68,.41,.32,'S',{bg:null,fg:'#fff5db',pxPerM:320});
  sig(['B1F ↘','푸드홀'],13.31,12.555,familleY+1.68,.41,.32,'S',{bg:null,fg:'#fff5db',pxPerM:320});
  // The glass-block clerestory closes onto the escalator soffit. Carry
  // the returns back to the lower landing so the street sky cannot show.
  // Under the 1M overhang (s < 10.85, t < 9.02) the 1M slab is the lobby ceiling; a fascia closes the step.
  const lobbyRoof=[Q(10.85,6.7),Q(17,6.7),Q(17,17.2),Q(9,17.2),Q(9,9.02),Q(10.85,9.02)];
  wall(10.85,6.7,10.85,9.02,YM-.23,5.4,{mat:0x2a2928,thick:.12});
  K.hpoly(0xd2cec5,lobbyRoof,5.4,false);
  K.hpoly(0x5c4b39,QR(2.57,12.51,10.79,17.2),2.44,false);
  wall(2.57,12.51,2.57,17.2,familleY,2.45,{mat:0x453a31,solid:false});
  for(const t of [12.53,16.81]){
    wall(2.57,t,10.78,t,familleY,2.45,{mat:0x443833,solid:false});
    box(6.68,t+(t<14?.14:-.14),8,.035,2.39,.025,{tex:'emit',color:0xffdda5},{solid:false});
  }
  K.phys.addCeiling(QR(2.57,12.51,10.79,17.2),2.44,{});
  K.phys.addCeiling(lobbyRoof,5.4,{});
  // Back the illuminated upper window and tie the header into the lintel.
  box(10.8,14.45,.09,3.86,2.9,2.5,0x383132,{solid:false});
  for(const t of [12.56,16.34])box(10.8,t,.14,.09,2.45,2.95,0x50463b,{solid:false});
  const glassAt=(t,y)=>{const[x,z]=Q(10.86,t);return[x,y,z];};
  K.quad({tex:'emit',color:0xe6dfd3},[glassAt(12.55,2.9),glassAt(16.35,2.9),glassAt(16.35,4.35),glassAt(12.55,4.35)],[AX,0,AZ]);
  K.quad({tex:'emit',color:0xe6dfd3},[glassAt(12.55,4.35),glassAt(16.35,4.35),glassAt(15.75,5.05),glassAt(13.15,5.05)],[AX,0,AZ]);
  // The right edge is clipped diagonally above the square glass blocks.
  const grid=0x4a4238;
  for(let t=12.55;t<16.36;t+=.15){
    const h=Math.min(5.02,4.35+Math.min(t-12.55,16.35-t)*1.17);
    box(10.902,t,.035,.018,2.9,h-2.9,grid,{solid:false});
  }
  for(let y=3.05;y<5.04;y+=.15){
    const inset=Math.max(0,(y-4.35)/1.17);
    box(10.902,14.45,.035,3.8-2*inset,y,.018,grid,{solid:false});
  }
  box(10.79,14.45,.15,3.85,2.30,.60,0x2a2928,{solid:false});
  box(10.79,16.74,.15,.76,2.30,3.1,0x2a2928,{solid:false});
  sig(['HOUSE OF SHINSEGAE','FOOD HALL'],10.9,14.45,2.60,3.1,.41,'S',{bg:null,fg:'#f4f3ea',pxPerM:160});
  // Permanent side linings keep the entire stair enclosed when details stream out.
  wall(6.35,7.86,10.85,7.86,familleY,YM-.23,{mat:0x3c3531,thick:.09});
  wall(10.85,7.86,12.65,7.86,familleY,5.4,{mat:0x3c3531,thick:.09});
  wall(6.35,11.77,12.65,11.77,familleY,5.4,{mat:0x3c3531,thick:.09});
  K.detail({name:'하우스 남측 로비 · 검정 석재와 황동',floor:'1F',y0:familleY,y1:5.4,poly:lobby},()=>{
    // Three round stair lamps follow the profile of the black stone (walk 1298).
    for(const s of[8.1,10.1,12.2]){
      const tread=Y1-(Y1-familleY)*Math.max(0,s-head)/(foot-head);
      for(const t of[7.92,17.08]){const[x,z]=Q(s,t);K.dome({x,z,y:t<10?tread+2.05:familleY+2.35,rx:.10,ry:.16,rz:.10,mat:{tex:'emit',color:0xffeed3},seg:12,rings:6,hemi:false});}
      const[x,z]=Q(s,11.93);K.cyl({x,z,y:2.3,r:.085,h:.78,mat:{tex:'emit',color:0xffe7c4},seg:16,solid:false});
      for(const y of[2.27,3.09])K.cyl({x,z,y,r:.105,h:.04,mat:0xb9905a,seg:16,solid:false});
    }
    box(13.41,12.61,.23,.28,familleY+.015,.54,0x624832,{solid:false});
    sig('소화기',13.54,12.61,familleY+.46,.23,.09,'S',{bg:null,fg:'#fff4dc',pxPerM:320});
    for(let s=7.85;s<13.2;s+=1.25)box(s,11.964,.025,.025,familleY,5.35-familleY,0x67422b,{solid:false});
    for(let s=9.5;s<16.8;s+=2){const t0=s<10.85?9.02:6.8;box(s,(t0+11.6)/2,.06,11.6-t0,5.26,.04,0x232323,{solid:false});for(const t of[8,10.5,14]){if(t<t0)continue;const[x,z]=Q(s,t);K.cyl({x,z,y:5.22,r:.065,h:.018,mat:{tex:'emit',color:0xfff0d7},seg:12,solid:false});}}
  });
  K.detail({name:'하우스 상층 보이드 · 허니 우드와 앰버',floor:'1F',y0:Y1,y1:9.3,poly:hosDeck},()=>{
    // The Famille stair and lift aisle meet the east side at floor level.
    // Carry the timber finish above the aisle on each level.
    const trims=[[-9.55,Y1,YM+3.3],[9.05,YM-.48,YM],[9.05,YM+2.9,YM+3.3]];
    for(const [t,base,top] of trims){
      box(courtMiddle,t,courtLength,.18,base,top-base,'ccR20HosHoney',{solid:false});
      for(let s=courtStart+.4;s<courtEnd;s+=.96){
        box(s,t,.045,.2,base,top-base,0x6b4226,{solid:false});
        box(s,t+(t<0?.13:-.13),.12,.07,base+.1,.08,{tex:'emit',color:0xffc98a},{solid:false});
      }
    }
    // The operator photo shows tall champagne mirror cladding in stacked
    // panels. Refinish the existing four piers, not the rail or landing.
    // Alternating narrow facets catch highlights without a reflection pass.
    const shades=[
      {color:0xdcd0bc,gloss:.92},{color:0xafa499,gloss:.92},
      {color:0xd1bca5,gloss:.89},{color:0x82746a,gloss:.86},
    ];
    const joints=[0,1.12,2.26,3.58,4.68,5.77,YM+3.6-Y1];
    const ring=[[-.16,-.12],[-.12,-.16],[.12,-.16],[.16,-.12],
      [.16,.12],[.12,.16],[-.12,.16],[-.16,.12]];
    for(const [index,[s,t]] of [courtStart-.2,courtEnd+.2]
      .flatMap(s=>[-6.4,6.4].map(t=>[s,t])).entries()){
      const local=(d,y)=>{const [x,z]=Q(s+d[0],t+d[1]);return [x,Y1+y,z];};
      for(let lift=0;lift<joints.length-1;lift++){
        const low=joints[lift],high=joints[lift+1];
        if(lift)box(s,t,.319,.319,Y1+low-.012,.024,0x806849,{solid:false});
        for(let n=0;n<ring.length;n++){
          const a=ring[n],b=ring[(n+1)%ring.length],wa=Q(s+a[0],t+a[1]),wb=Q(s+b[0],t+b[1]);
          const dx=wb[0]-wa[0],dz=wb[1]-wa[1],len=Math.hypot(dx,dz);
          K.quad(shades[(lift+index+(n%2===0?1:0))%shades.length],
            [local(a,low+.009),local(b,low+.009),local(b,high-.009),local(a,high-.009)],
            [-dz/len,0,dx/len]);
        }
      }
      box(s,t,.34,.34,Y1,.06,0x7c5c3f,{solid:false});
    }
    for(const y of [Y1-.12,YM-.12])for(const t of [-6.2,6.2]){
      box(courtMiddle,t,courtLength+.8,.045,y,.045,{tex:'emit',color:0xffd69a},{solid:false});
    }
  });
  // The HOS area follows the supported approach all the way onto each lift pad.
  const lift=Q(-13,12.2),pad=QR(-17.5,8.5,-8.5,16.5);
  const [galleryEnd,outerEast]=reg(...HM(683,238));
  const [,outerWest]=reg(...HM(1730,238));
  // The lift apron projects over the lower lobby. Follow the outside of the
  // joined mezzanine floors, leaving the full aisle and pad entrance clear.
  const {s:joinS,west:joinWest,east:joinEast}=houseMezzJoin;
  const balconyEdge=[[galleryEnd,outerWest],[galleryEnd,outerEast],[-25,outerEast],
    [-25,joinWest],[joinS,joinWest],null,[joinS,joinEast],[joinS,16.5],[-8.5,16.5],[-8.5,12.5],
    [6.1,12.5],[6.1,outerEast]];
  for(let i=1;i<balconyEdge.length;i++){
    if(!balconyEdge[i-1]||!balconyEdge[i])continue;
    const [a,b]=balconyEdge[i-1],[c,d]=balconyEdge[i];
    wall(a,b,c,d,YM,YM+1.04,{mat:0xc5b7a1,thick:.09});
    tube([a,b,YM+1.055],[c,d,YM+1.055],.055,0x9a7f52);
  }
  const liftFloor={mat:{tex:'marble',color:0xe5d9c1,gloss:.5},under:0xe8dec9,thick:.2};
  // Stand in front of the elevator and look along the public shopping aisle on each floor.
  const [apronX,apronZ]=Q(-13,9.8);
  const apronView={x:apronX,z:apronZ,yaw:R+PI};
  for(const [y,floor,sub] of [[Y1,'1F','와인셀러 · 레스토랑'],[YM,'1M','아트 앤 라이프 · 카페']]){
    // Meet the mezzanine edge so the lift aisle has no slot along its floor.
    // Cut back only the mezzanine corner where the restaurant passage rises.
    const approach=y===Y1?QR(-25,9.05,6.1,12.5):
      [Q(-25,outerEast),Q(6.1,outerEast),Q(6.1,12.5),Q(joinS,12.5),Q(joinS,joinWest),Q(-25,joinWest)];
    for(const poly of [approach,pad]){
      K.slab(poly,y,liftFloor);
      const mapArrival=poly===pad ? apronView : undefined;
      K.zone({name:'하우스 오브 신세계',floor,sub,poly,y0:y,y1:y+3.4,priority:10,mapArrival});
    }
  }
  // On the 1F the deck's east edge, the approach and the lift apron stand free over bare ground:
  // guard them, leaving the Central City passage mouth (t 13.17..15.87) open, and close the
  // ground under the apron and approach (the deck itself has its retaining faces).
  // The strip between the long restaurant wall (t 7.85) and that rail ends at the deck's north edge:
  // close its end too, so it is a railed dead end and not a 1.05 m drop onto the bare ground.
  rail(north,east,-25,east,Y1);rail(north,7.85,north,east,Y1);
  for(const edge of [[[-25,east],[-25,12.5],[-17.5,12.5],[-17.5,13.17]],
    [[-17.5,15.87],[-17.5,16.5],[-8.5,16.5],[-8.5,12.5],[6.1,12.5]]]){
    for(let i=1;i<edge.length;i++){
      const [a,b]=edge[i-1],[c,d]=edge[i];
      rail(a,b,c,d,Y1);
      wall(a,b,c,d,0,Y1-.23,{mat:'ccR20HosHoney',thick:.08});
    }
  }
  rail(6.1,12.5,6.1,12.1,Y1);rail(6.1,12.1,7,12.1,Y1);
  for (const y of [Y1,YM]) {
    // On the 1M it hangs lower, under the L lobby slab (underside 6.86).
    sig(['전용 승강기','L · JW 메리어트 로비'], -13,11.22,y+(y===YM?2.1:2.38),1.5,.35,'W',{bg:'#463a32',fg:'#eee0c3',twoSided:true});
  }
  const houseLift=K.elevator({name:'하우스 오브 신세계 엘리베이터',x:lift[0],z:lift[1],rotY:R+PI/2,w:1.4,d:1.8,topH:liftPassage.lobbyY-YM,floors:[{label:'1F',y:Y1,name:'와인셀러 · 레스토랑 · 파미에스테이션 방향'},{label:'1M',y:YM,name:'아트 앤 라이프'}]});
  {
    // The kit gives its standard stops one door direction. Register L on the same car
    // after drawing those stops so only its opposite door opens into the hotel.
    const {lobbyY,roofY,low,high,west,east,join}=liftPassage;
    const finish={tex:'marble',color:0xe5d9c1,gloss:.4};
    houseLift.floors.push({label:'L',y:lobbyY,name:'JW 메리어트 호텔 로비'});
    K.slab(QR(-13.7,11.3,-12.3,13.1),lobbyY,{mat:'metal',thick:.05});
    for(const s of [-13.7,-12.3])wall(s,11.3,s,13.1,lobbyY,roofY,{mat:0x655342,thick:.15});
    wall(-13.7,13.1,-12.3,13.1,lobbyY,roofY,{mat:0x4a4036,thick:.15});
    wall(-13.7,11.3,-12.3,11.3,lobbyY,roofY,{mat:0x655342,thick:.15,openings:[{at:.7,w:1.1,y0:lobbyY,y1:lobbyY+2.23}]});
    sig('L · JW MARRIOTT HOTEL',-13,11.195,lobbyY+2.27,1.25,.21,'W',{bg:'#463a32',fg:'#eee0c3'});
    // The L stop is the hotel lobby floor (store 2F, y 7), so the passage from the boutique aisle is
    // level. It takes in the dead bay east of the former 2 m slot up to the hotel partition: one lit
    // walnut hall about 4.9 m wide. The slab's own ceiling covers the 1M aisle and the oak passage below.
    const {wide}=liftPassage,middle=(west+wide)/2;
    const [wayX,wayZ]=Q(join,middle);
    const wayY=lobbyY;
    K.detail({name:'하우스 전용 승강기 · 양면 길안내',floor:'L',visualOnly:true,sharedWith:'jwmarriott',
      poly:QR(join-.4,middle-1,join+.4,middle+1),y0:wayY+2.4,y1:roofY,resource:houseLiftSign,
      visibleFrom:(x,y,z)=>Math.abs(y-(wayY+1.65))<2.4 &&
        Math.abs((x-wayX)*EX+(z-wayZ)*EZ)<(wide-west)/2+.2 && (x-wayX)**2+(z-wayZ)**2<23**2},
      ()=>houseLiftSign.value(K,wayX,wayY,wayZ,R));
    K.slab(QR(-14.04,west,-11.9,11.42),lobbyY,{mat:finish,thick:.14});
    // One outline for the corner by the boutique door and the whole hall, so no seam shows.
    const hall=[Q(-40.35,8.57),Q(low,8.57),Q(low,west),Q(high,west),Q(high,wide),Q(-40.35,wide)];
    K.slab(hall,lobbyY,{mat:finish,under:0xd7cbba,thick:.14});
    // Two rows of recessed downlights and a warm cove along each long wall.
    for(let s=low+1.2;s<high-.5;s+=2.4)for(const t of [west+1.25,wide-1.25])
      box(s,t,.55,.55,roofY-.025,.025,{tex:'emit',color:0xfff1d6},{solid:false});
    for(const t of [west+.08,wide-.08])
      box((high-40.35)/2,t,high+40.35,.04,roofY-.1,.035,{tex:'emit',color:0xffd9a6},{solid:false});
    // Framed art on the east wall, as in the hotel's own hall beyond it: abstract brushwork
    // in the hall's palette (an original pattern, not a copy of a real work).
    for(const [i,s,base,inks] of [[0,-35,'#b9a27f',['#7a5c3a','#ece2cf','#4f5d5c']],
      [1,-26,'#7d8c8a',['#2f3b3c','#c9b48a','#e6e0d2']],[2,-19,'#c7b8a0',['#8a6a48','#5e6f6c','#f3ecdf']]]){
      const art=K.texture('ccHosHallArt'+i,256,192,(g,w,h)=>{
        g.fillStyle=base;g.fillRect(0,0,w,h);
        let r=7919*(i+3);const rnd=()=>(r=r*16807%2147483647)/2147483647;
        g.lineCap='round';
        for(let k=0;k<12;k++){
          const x=w*rnd(),y=h*rnd();
          g.strokeStyle=inks[k%inks.length];g.globalAlpha=.5+.4*rnd();g.lineWidth=5+20*rnd();
          g.beginPath();g.moveTo(x,y);
          g.bezierCurveTo(x+w*(rnd()-.5),y+h*(rnd()-.5),x+w*(rnd()-.5),y+h*(rnd()-.5),x+.6*w*(rnd()-.5),y+.6*h*(rnd()-.5));
          g.stroke();
        }
        g.globalAlpha=1;
      },[1.36,1]);
      box(s,wide-.075,1.6,.05,lobbyY+1.15,1.2,0x2a211b,{solid:false});
      box(s,wide-.105,1.36,.02,lobbyY+1.25,1,art,{solid:false});
    }
    // The hotel's walnut finish already carries its own brown grain. A second
    // dark-brown tint made these panels nearly black even in daytime.
    registerHotelWalnut(K);
    const shell={mat:'jwWalnut',thick:.09};
    for(const [a,b,c,d,bottom,top] of walnutWalls()){
      if(a===high&&b===west&&d===west)continue; // doorway opposite the lift
      wall(a,b,c,d,bottom,top,shell);
    }
    // Right-hand escalator behind the glazed opening. The unphotographed
    // upper landing turns into the existing L lift corridor at its level.
    const frame=0x382e28,brass={color:0xb59865,gloss:.75},edge=jwT+.82;
    const door=jwS-.95,left=jwT+2.52;
    const jwDeck=[Q(jwHead,jwSide),Q(jwEdge,jwSide),Q(jwEdge,west),Q(high,west),Q(high,edge),Q(jwHead,edge)];
    K.slab(jwDeck,lobbyY,{mat:finish,under:0x504239,thick:.18});
    K.slab(QR(jwS-.05,jwSide,jwEdge,west),roofY+.12,{mat:0xc5b8a9,under:0xe8dfd2,walk:false,thick:.12});
    K.zone({name:'JW 메리어트 호텔 연결',sub:'1M · 호텔 로비',floor:'L',
      poly:QR(jwS,jwSide,jwEdge,west),y0:lobbyY-.72,y1:roofY,priority:17,streetAccess:false});
    wall(door,jwSide,jwS,jwSide,YM,YM+3.4,shell);
    wall(jwS,jwSide,jwEdge,jwSide,YM,roofY,shell);
    wall(jwS-.05,jwSide,jwS-.05,west,YM+3.4,roofY,shell);
    // Keep the passage lit without closing the adjacent 1M aisle.
    for(const t of [jwSide+.16,west-.16])
      box((jwS+jwEdge)/2,t,jwEdge-jwS,.055,roofY-.055,.035,{tex:'emit',color:0xffe8c8},{solid:false});
    wall(jwEdge,jwSide,jwEdge,west,lobbyY,roofY,shell);
    wall(jwEdge,west,-11.9,west,lobbyY,roofY,shell);
    rail(high,edge,jwHead,edge,lobbyY);
    rail(high,edge,high,west,lobbyY);
    K.escalator(...Q(jwS,jwT),...Q(jwHead,jwT),{ya:YM,yb:lobbyY,w:1.12,dir:'up',
      sideMat:0x373331,truss:0x352e27,openTruss:true});
    for(const t of [jwT-.64,jwT+.64]){
      tube([jwS,t,YM+.98],[jwHead,t,lobbyY+.98],.063,0x201e1c);
      box(jwS-.08,t,.085,.054,YM+.12,.12,{tex:'emit',color:0x29ffe5},{solid:false});
    }
    box(jwS-.3,jwT,.57,1.17,YM+.01,.01,0x998e7c,{solid:false});
    box(jwS-.04,jwT,.036,1.11,YM+.022,.009,{tex:'emit',color:0x34ffd7},{solid:false});
    // Dark bronze surround, finial light, fixed glass and open sliding leaf.
    for(const t of [jwSide,left]){
      box(door,t,.23,.12,YM,2.8,frame);
      box(door-.125,t,.025,.024,YM,2.78,brass,{solid:false});
    }
    box(door,jwT+.84,.23,left-jwSide, YM+2.56,.24,frame,{solid:false});
    box(door-.121,jwT+.84,.025,left-jwSide,YM+2.76,.03,brass,{solid:false});
    box(door,jwT+.84,.2,left-jwSide,YM+2.8,.6,0xeee5d5,{solid:false});
    box(door,edge,.055,.06,YM,2.56,frame);
    box(door,(edge+left)/2,.034,left-edge,YM+.05,2.48,'glass',{solid:false});
    for(const y of [1.21,1.25,1.29])box(door-.03,(edge+left)/2,.01,left-edge,YM+y,.012,0xafaaa3,{solid:false});
    sig('↗  JW MARRIOTT HOTEL',door-.04,jwT+1.67,YM+1.43,1.45,.15,'N',{bg:null,fg:'#fff6df',pxPerM:230});
    sig(['1M','아트 앤 라이프'],door-.135,jwSide-.37,YM+1.64,.48,.34,'N',{bg:'#eeeae1',fg:'#3f3831',pxPerM:360});
    box(door+.035,jwSide-.37,.3,.61,YM,3.4,0xe1d9cc);
    // Faceted colour mural inside the left reveal.
    const artT=left-.065;
    wall(door,left,jwS+2.55,left,YM,YM+2.7,{mat:0xb5a057,thick:.08,solid:false});
    const mural=(s,h)=>{const [x,z]=Q(door+s,artT);return [x,YM+h,z];};
    const rim=[[.03,1.68],[2.9,2.38],[3.24,1.17],[2.64,.34],[1.09,.21],[.03,.84]];
    for(const [i,color] of [0x295476,0x735043,0x55373d,0xbc5830,0x56515c,0x33627e].entries()){
      K.quad(color,[mural(1.84,1.16),mural(...rim[i]),mural(...rim[(i+1)%rim.length]),mural(1.84,1.16)],[-EX,0,-EZ]);
    }
    K.slab(hall,roofY+.12,{mat:0xc5b8a9,under:0xe8dfd2,walk:false,thick:.12});
    for(const [a,b,c,d] of [[high,west,-11.9,east],[-13.7,11.3,-12.3,13.1]]){
      K.slab(QR(a,b,c,d),roofY+.12,{mat:0xc5b8a9,under:0xe8dfd2,walk:false,thick:.12});
    }
    const hallName='하우스 오브 신세계 전용 승강기 · 호텔 연결';
    K.zone({name:hallName,floor:'L',sub:'JW 메리어트 호텔 로비',poly:QR(join,west,-11.9,east),y0:lobbyY-.07,y1:roofY,priority:18});
    K.zone({name:hallName,floor:'L',sub:'JW 메리어트 호텔 로비',poly:QR(join,east-.02,high,liftPassage.wide),y0:lobbyY-.07,y1:roofY,priority:18});
    K.zone({name:hallName,floor:'L',sub:'JW 메리어트 호텔 로비',poly:QR(-13.7,11.3,-12.3,13.1),y0:lobbyY-.1,y1:roofY,priority:18});
    sig('← 호텔 로비 · 부티크',-13,east-.11,lobbyY+2.25,1.35,.25,'W',{bg:'#513f32',fg:'#f4e1c7'});
  }

  K.zone({name:'하우스 오브 신세계',floor:'1F',sub:'파미에 출입구 · 푸드홀 내려가는 곳',poly:lobby,y0:familleY,y1:Y1,priority:12});
  const spawn=Q(16.4,9.4);K.spawn({name:'하우스 오브 신세계 남측 로비',x:spawn[0],y:familleY,z:spawn[1],yaw:R,group:'센트럴시티'});
  return houseLift;
}
