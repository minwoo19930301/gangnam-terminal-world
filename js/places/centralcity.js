import {bayFrame as arcadeFrame} from './_familleCraft.js';
import {coffeeWindow} from './_familleShopView.js';
import {atriumRailing,gardenLounge} from './_familleGardenLounge.js';
import {buildDiningAnnex} from './_familleAnnex.js';
import {buildRoofFlights} from './_familleWestStair.js';
import {coffeeService,westRestaurant} from './_familleWestDining.js';
import {southService} from './_familleSouthService.js';
import {southPassage} from './_familleSouthPassage.js';
import {lowerKit,suitcase,prepareSouthHall,buildSouthHall,linkPastryPassage} from './_familleSouthHall.js';
import {waitingArcade,westGalleryKit,westRecesses} from './_familleWestGallery.js';
import {galleryJunction} from './_familleEastHall.js';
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
import {stationCourts} from './_familleStationCourts.js';
import {stationThresholds} from './_familleStationThresholds.js';
import {stationBays} from './_familleStationBays.js';
import {buildPlazaRoom} from './_famillePlaza.js';
import {gateGallery} from './_familleGateOneGallery.js';
import {gateOneShop,nativeGateOne} from './_familleGateOne.js';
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
  // Existing 5 m opening in JW's east wall, 1F on the shared podium.
  // Keep 41 cm clear of each jamb for the walking capsule.
  additionalEntrances:[{x:7.39695547,z:87.62417669,y:0,w:4.18,nx:.933337,nz:-.359001,other:null,authoredDoor:true}],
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
  // Photo 09: shallow barrel in laminated translucent sheets. The three
  // contact lines follow the exact local roof tangents, including end bays.
  K.material('ccDropRoof',new K.THREE.MeshLambertMaterial({
    color:0xc5dddb,transparent:true,opacity:.52,side:K.THREE.DoubleSide,depthWrite:false
  }));
  function canopy(s0,s1,t0,t1,y){
    const sc=(s0+s1)/2,half=(s1-s0)/2;
    const rise=.61,r=(half*half+rise*rise)/(2*rise);
    const Y=s=>y+rise-r+Math.sqrt(r*r-(s-sc)**2);
    const coord=(s,t)=>hallXYZ(s,t,Y(s));
    const steel=0xf1f2ed,count=Math.ceil((t1-t0)/4),step=(t1-t0)/count;
    const cut=n=>s0+n*(s1-s0)/10;
    for(let k=0;k<10;k++){
      const a=cut(k),b=cut(k+1),sn=((a+b)/2-sc)/r;
      for(let n=0;n<count;n++){
        const t=t0+step*n;
        K.quad('ccDropRoof',[coord(a,t),coord(b,t),coord(b,t+step),coord(a,t+step)],
          [AX*sn,Math.sqrt(1-sn*sn),AZ*sn]);
      }
    }
    for(let n=0;n<=count;n++){
      const t=t0+step*n;
      hallCurve(u=>{const s=s0+(s1-s0)*u;return[s,t,Y(s)-.021];},10,.096,steel);
      for(const side of[-1,1]){
        const x=sc+side*1.272;
        hallTube([sc+side*.048,t,.151],[x,t,Y(x)-.042],.144,steel);
        trim(x,t,.205,.194,Y(x)-.161,.139,0x99a5a6);
      }
      const base=s0>100?.15:.015;
      trim(sc,t,.371,.323,base,.246,0x788687);
      trim(sc,t,.391,.341,base+.217,.046,0xc5d1d0);
      if(n===count)continue;
      for(const s of[sc-.877,sc+.877]){
        trim(s,t+step*.5,.113,step,Y(s)-.153,.107,0x818c8f);
        trim(s,t+step*.5,.081,step-.47,Y(s)-.17,.032,{tex:'emit',color:0xfff0d6});
      }
    }
    for(const s of[s0,sc,s1]){
      trim(s,(t0+t1)/2,s===sc?.122:.185,t1-t0,Y(s)-.106,.129,0xc2c9cb);
      trim(s,(t0+t1)/2,.122,t1-t0,Y(s)+.016,.028,0xe0e4e3);
    }
    // Drip rails are above head height. No new posts in the passenger route.
    for(const edge of[s0,s1])trim(edge,(t0+t1)/2,.201,t1-t0,y-.119,.037,0x69777b);
  }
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
  const arrivalS=t=>localS(T(7))+(t-localT(T(7)))*(localS(T(8))-localS(T(7)))/(localT(T(8))-localT(T(7)));
  const arrivalOpenings=[[-80,4.2],[-62,4.2],[-44,4.2],[-29,6.2]];
  const southOpenings=[[-81,4],[-54,5],[-10,6],[2,8]];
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
  const southFinishes=prepareSouthHall(K);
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
  // Retain the common Blender fleet and its wheel contact model. The stock
  // body roof is y 3.400, HVAC pod y 3.526 at local z -3.420..+.300.
  K.texture('ccCoachLid',256,512,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0);
    for(const [u,c]of[[0,'#8b9291'],[.039,'#d6d8d5'],[.104,'#fbfbf1'],[.76,'#eeeae0'],[.96,'#dad9d1'],[1,'#90908a']])grad.addColorStop(u,c);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(const x of[6,15,23,w-24,w-16,w-7]){
      g.fillStyle='#969897';g.fillRect(x,0,2,h);g.fillStyle='#fffff7';g.fillRect(x+2,0,2,h);
    }
    for(let i=0;i<6;i++)for(const x of[4,11,w-13,w-5]){
      g.fillStyle='#5c676d';g.fillRect(x,65+i*72,4,2);
    }
    for(let k=1;k<=6;k++){
      g.fillStyle='#a3a39d';g.fillRect(24,k*73,w-48,1);g.fillStyle='#fffff7';g.fillRect(24,k*73+1,w-48,1);
    }
  });
  K.texture('ccCoachAC',192,448,(g,w,h)=>{
    g.fillStyle='#d0d4d5';g.fillRect(0,0,w,h);
    g.fillStyle='#f6f6ee';g.fillRect(3,3,w-6,h-6);
    for(let n=0;n<76;n++)for(const x of[9,w-25]){
      g.fillStyle='#686e6e';g.fillRect(x,14+5.52*n,16,3);
    }
    const disk=(y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(96,y,r,0,2*PI);g.fill();};
    for(const y of[102,244]){
      disk(y,63,'#929997');disk(y,60,'#d7ddd9');disk(y,56,'#21272d');
      for(let n=0;n<9;n++){
        const a=n*2*PI/9;
        g.save();g.translate(96,y);g.rotate(a);
        g.fillStyle='#4d5457';g.beginPath();g.moveTo(0,0);g.lineTo(36,-37);g.lineTo(43,-26);g.lineTo(15,0);g.fill();
        g.strokeStyle='#a8adae';g.lineWidth=1.4;g.beginPath();g.moveTo(0,0);g.lineTo(56,0);g.stroke();g.restore();
      }
      for(const r of[21,30,38,44,50]){
        g.beginPath();g.arc(96,y,r,0,2*PI);g.lineWidth=1;g.strokeStyle='#939b9d';g.stroke();
      }
      disk(y,11,'#b0b4b4');disk(y,7,'#484d52');
    }
    for(let j=0;j<16;j++){
      g.fillStyle='#777e7f';g.fillRect(38,330+6*j,116,3);
      g.fillStyle='#bdbcb5';g.fillRect(38,333+6*j,116,1);
    }
  });
  function coachRoof(s,t,face,body){
    const dir=face===F.E?1:-1;
    const at=(u,v,h)=>hallXYZ(s+u,t+v*dir,h);
    const surface=(mat,u,a,b,y)=>K.quad(mat,[at(-u,a,y),at(u,a,y),at(u,b,y),at(-u,b,y)],[0,1,0]);
    surface({tex:'ccCoachLid',color:body},1.203,-5.674,5.529,3.414);
    surface('ccCoachAC',.761,-3.417,.294,3.535);
    for(const side of[-1,1]){
      trim(s+side*.783,t-1.56*dir,.037,3.755,3.403,.121,0x9aa0a3);
      trim(s+side*1.143,t,.041,10.928,3.408,.039,0xb6b7b2);
    }
    for(const h of[2.7,-4.607]){
      trim(s,t+h*dir,1.013,.848,3.401,.052,0x667378);
      trim(s,t+h*dir,.941,.779,3.452,.021,0xc9d3d7);
      trim(s,t+(h+.255)*dir,.93,.094,3.473,.028,0xe9e7da);
    }
  }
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
      coachRoof(s,t,face,body);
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
  // ---- vertical circulation (strip)
  escPair(-1, 9.5, 17.4, YB1, Y1, 'f1', true);          // E1 north: B1 ↔ 1F (신반포로 입구 홀)
  // The 1F operator guide puts the hall escalator between units 5 and 8 (E1).
  // The B1 guide shows a shopping aisle at the former inferred second pair.
  // Round20: both hall upper flights are now in hallR20 on the GATE 3 axis.
  // Door-front basement/upper flights were unsupported by either official 1F plan; removed.
  // The roof cut stays in the structural plate. Both stair assemblies are
  // made by buildRoofFlights after the public gallery finishes are available.
  hole(['rf'],RECT(142,31.3,148.9,33.7));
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
  K.texture('ccHallBrick',256,128,(g,w,h)=>{
    g.fillStyle='#c9b79c';g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
      g.fillStyle=['#a56f4d','#af7855','#b47e58','#a76d4b'][(row+col+9)%4];
      g.fillRect(col*36+(row%2)*18+1,row*16+1,34,14);
    }
  },[2.16,.96]);
  // Honam boarding hall. One door datum drives both approaches and the apron.
  const hallFace=(mat,s,t,y,w,h,face='E')=>{
    const r=F[face],n=[Math.sin(r),0,Math.cos(r)],u=[Math.cos(r),0,-Math.sin(r)],[x,z]=P(s,t);
    K.quad(mat,[[x-u[0]*w/2,y-h/2,z-u[2]*w/2],[x+u[0]*w/2,y-h/2,z+u[2]*w/2],[x+u[0]*w/2,y+h/2,z+u[2]*w/2],[x-u[0]*w/2,y+h/2,z-u[2]*w/2]],n);
  };
  const trim=(s,t,w,d,y,h,mat)=>lbox(s,t,w,d,y,h,mat,{solid:false});
  const hallXYZ=(s,t,y)=>{const[x,z]=P(s,t);return[x,y,z];};
  const stainless={color:0xd0cdc3,gloss:.7}, smokeTrim={color:0x4c504e,gloss:.6};
  const enamel={color:0xcd2130,gloss:.1},gasket=0x51161c,ink=0x171a21;
  const aisleGlow={tex:'emit',color:0xfff1d4};
  function hallDisplay(name,w,h,draw){
    const key=K.texture(name,w,h,draw);
    return K.material(key+'Lamp',new K.THREE.MeshBasicMaterial({map:K.T.surface(key).tex}));
  }
  function boardPrint(g,str,x,y,size,fill='#fff',weight=600,align='left'){
    g.fillStyle=fill;g.font=weight+' '+size+'px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y);
  }

  // Diffuse contact falloff on the polished floor. One 128px alpha mask for
  // all feet and thresholds, independent of the expensive real-time shadow map.
  K.texture('ccSeatShade',128,128,(g,w,h)=>{
    const shade=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    for(const [u,a] of[[0,.71],[.37,.59],[.62,.33],[.82,.14],[1,0]])shade.addColorStop(u,'rgba(33,27,25,'+a+')');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
  });
  const ccShade=K.material('ccContactShade',new K.THREE.MeshBasicMaterial({
    map:K.T.surface('ccSeatShade').tex,opacity:.59,transparent:true,depthWrite:false
  }));
  function contact(s,t,w,d,y=.052){
    K.quad(ccShade,[hallXYZ(s-w/2,t-d/2,y),hallXYZ(s+w/2,t-d/2,y),
      hallXYZ(s+w/2,t+d/2,y),hallXYZ(s-w/2,t+d/2,y)],[0,1,0]);
  }

  // Gate 13, 2024 field photograph: two-tier display and bronze clock surround.
  // The timepiece is one shared texture, updated only at the minute boundary.
  const localMinutes=()=>(Math.floor(Date.now()/60000)+540)%720;
  let displayedMinute=localMinutes();
  function drawGateClock(g){
    const dial=(r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,2*PI);g.fill();};
    const spoke=(angle,r0,r1,width,color)=>{
      g.beginPath();g.moveTo(Math.sin(angle)*r0,-Math.cos(angle)*r0);
      g.lineTo(Math.sin(angle)*r1,-Math.cos(angle)*r1);g.lineWidth=width;g.strokeStyle=color;g.stroke();
    };
    g.save();g.translate(192,192);g.fillStyle='#24192d';g.fillRect(-192,-192,384,384);
    for(const a of[-1,1])for(const b of[-1,1]){
      g.save();g.translate(a*172,b*172);dial(16,'#c69579');dial(12,'#322638');dial(5,'#dcad85');
      for(let i=1;i<=9;i++){g.translate(-a*8,0);dial(2.3,'#ba8367');}
      g.restore();
    }
    dial(183,'#78554a');dial(180,'#f1cda2');dial(177,'#402942');dial(171,'#bd8c76');dial(169,'#1b1d35');
    for(let n=0;n<60;n++){
      const a=n*PI/30;
      spoke(a,n%5?154:148,164,n%5?1.7:3.8,'#f5d0aa');
      if(n%5===0)boardPrint(g,String(n/5||12),127*Math.sin(a),-127*Math.cos(a),30,'#ffe5c3',500,'center');
    }
    spoke(displayedMinute*PI/360,-13,91,8,'#fff1d3');
    spoke(displayedMinute*PI/30,-24,142,5,'#fff1d3');
    dial(9,'#d7955b');dial(4,'#fff4db');g.restore();
  }
  const clockFace=hallDisplay('ccBronzeClock',384,384,drawGateClock),clockMap=K.T.surface('ccBronzeClock').tex;
  K.onFrame(()=>{
    const minute=localMinutes();
    if(displayedMinute===minute)return;
    displayedMinute=minute;drawGateClock(clockMap.image.getContext('2d'));clockMap.needsUpdate=true;
  });

  // Original terminal landscape on the long-format LEDs. The photographed
  // advertising slots change often. Keep gate IDs independent from the picture.
  function journeyPanel(id,sky,label,caption){
    return hallDisplay(id,768,384,(g,w,h)=>{
      const r=K.rand(117),grad=g.createLinearGradient(0,0,0,h);
      sky.forEach((color,i)=>grad.addColorStop(i/(sky.length-1),color));
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      const dot=(x,y,r,fill)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r*1.288,r,0,0,PI*2);g.fill();};
      dot(577,148,46,'#fff4d1');
      for(let i=0;i<3;i++){
        g.fillStyle=['#495784','#32416b','#192946'][i];g.beginPath();g.moveTo(0,283);
        for(let x=0;x<=w;x+=4)g.lineTo(x,195+i*28-15*Math.sin(x*.019+i)-8*Math.cos(x*.038+i)-r()*4);
        g.lineTo(w,283);g.fill();
      }
      for(let n=0;n<59;n++){
        const x=n*13.1,roof=181+r()*77+Math.sin(x*.024)*16;
        g.fillStyle=n%4?'#223658':'#162a49';g.fillRect(x,roof,14,282-roof);
        for(let y=roof+4;y<275;y+=6)for(let k=0;k<3;k++)if(r()<.32){
          g.fillStyle=r()<.5?'#ffcb90':'#adcce0';g.fillRect(x+2+4*k,y,2,1.7);
        }
      }
      g.fillStyle='#17253e';
      for(const [x,y,a,b] of[[457,114,6,139],[450,129,20,17],[454,121,12,8],[459,81,2,42],[0,277,w,8]])g.fillRect(x,y,a,b);
      for(let x=0;x<w;x+=52){g.fillRect(x,283,7,11);dot(x,274,2,'#ffe5ba');}
      g.fillStyle='#172b50';g.fillRect(0,294,w,h-294);
      for(let n=0;n<640;n++){
        const x=w*r(),y=295+88*r();g.fillStyle=Math.abs(x-573)<r()*58?'#e8a575':'#436080';
        g.fillRect(x,y,2+15*r(),1);
      }
      const shade=g.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#041432de');shade.addColorStop(.77,'#06123500');
      g.fillStyle=shade;g.fillRect(0,0,w,h);
      boardPrint(g,caption,46,77,26,'#ffde9a',600);boardPrint(g,label,43,145,52);
      g.fillStyle='#f9dabc';g.fillRect(46,206,71,4);
      boardPrint(g,'센트럴시티터미널',46,332,24,'#f2f6ff',500);
      g.fillStyle='#02051b15';for(let j=0;j<h;j+=3)g.fillRect(0,j,w,1);
    });
  }
  const mountainPanel=hallDisplay('ccCountryMorning',768,384,(g,w,h)=>{
    const random=K.rand(62),sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#7197af');sky.addColorStop(.41,'#f2ebcc');sky.addColorStop(1,'#80a994');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#ffefb6';g.beginPath();g.ellipse(501,104,55,43,0,0,2*PI);g.fill();
    for(let i=0;i<7;i++){
      g.fillStyle=['#9baea1','#7b9a93','#62847e','#416e70','#22575a','#134145','#062e36'][i];
      g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=3){
        const ridge=156+i*34+22*Math.sin(x*.022+i*.9)+15*Math.sin(x*.047+i)+47*Math.sin(x*.007+1.2*i);
        g.lineTo(x,ridge-random()*(4+2*i));
      }
      g.lineTo(w,h);g.fill();
    }
    const veil=g.createLinearGradient(0,0,w,0);
    veil.addColorStop(0,'#062632df');veil.addColorStop(.82,'#11353800');g.fillStyle=veil;g.fillRect(0,0,w,h);
    boardPrint(g,'센트럴시티터미널',45,81,24,'#fff0bc');
    boardPrint(g,'호남으로',42,162,65);
    boardPrint(g,'즐거운 여행 되세요',46,304,25,'#f0ffdf',500);
  });
  const journey=[
    journeyPanel('ccSkyAmber',['#394685','#e38978','#ffda88','#ea9965'],'여행의 시작','서울에서 호남으로'),
    journeyPanel('ccSkyBlue',['#08133e','#155fa0','#7ccedb','#adddfa'],'국내호텔 특가','Trip.com'),
  ];
  const boardingGuide=hallDisplay('ccBoardGuide',256,256,(g,w,h)=>{
    g.fillStyle='#16233c';g.fillRect(0,0,w,h);
    ['승차 안내','출발 시각','승차홈 번호','도착지 확인'].forEach((line,i)=>{
      g.fillStyle=i%2?'#123d86':i?'#112f65':'#185ac7';g.fillRect(0,i*64,w,62);
      boardPrint(g,i?'0'+i:'●',13,33+i*64,22,'#92e0ff');
      boardPrint(g,line,53,33+i*64,27);
    });
  });
  // Vertical highlights of curved lacquer panels and their horizontal joints.
  K.texture('ccGateLacquer',256,384,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0);
    for(const [x,c] of [[0,'#791622'],[.18,'#b41e28'],[.3,'#da3338'],[.39,'#e54949'],[.46,'#cc222f'],[.7,'#af1728'],[1,'#871621']])grad.addColorStop(x,c);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(const y of[20,112,210,307,377]){
      g.fillStyle='#4a101a';g.fillRect(0,y,w,2);g.fillStyle='#f46f72';g.fillRect(0,y+2,w,1);
    }
    const shadow=g.createLinearGradient(0,0,0,h);
    shadow.addColorStop(0,'#300b1755');shadow.addColorStop(.2,'#140b1900');shadow.addColorStop(.74,'#170d1600');shadow.addColorStop(1,'#20071466');
    g.fillStyle=shadow;g.fillRect(0,0,w,h);
  });
  const lacquer={tex:'ccGateLacquer'};

  function roundJamb(sc,sign,r){
    // A true cylindrical half-shell with jamb returns, cap, and inset kick plate.
    const s=sc+sign*(1.60+r),t=6.17,cap=[];
    const profile=(u,y)=>hallXYZ(s+r*Math.sin(PI*(u-.5)),t+.86*Math.sin(PI*u),y);
    for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12,v=PI*((a+b)*.5-.5);
      const sn=Math.sin(v)/r,cs=Math.cos(v)/.86,len=Math.hypot(sn,cs);
      const norm=[(AX*sn+EX*cs)/len,0,(AZ*sn+EZ*cs)/len];
      const [x,,z]=profile(a,3.56);cap.push([x,z]);
      for(const [y,Y,mat] of [[.01,.13,smokeTrim],[.13,3.56,lacquer]]){
        K.quad(mat,[profile(a,y),profile(b,y),profile(b,Y),profile(a,Y)],norm,[[a,0],[b,0],[b,1],[a,1]]);
      }
    }
    const [x,,z]=profile(1,3.56);cap.push([x,z]);K.hpoly(enamel,cap,3.56,true);
    // Low collision envelope stops short of the 3.2 m sliding-door lane.
    contact(s,6.728,3.08,1.592);
    lbox(s,6.13,2*r,.105,.02,2.76,0x981825);
    lbox(s,6.68,1.5*r,.7,.02,2.76,0x971924,{skip:['top','bottom','n','s','e','w']});
  }

  function vent(s){
    // Recessed air nozzle, with a rolled aluminium rim and a dark inner duct.
    const y=3.15,at=(a,r,t)=>hallXYZ(s+Math.sin(a)*r,t,y+Math.cos(a)*r);
    const arc=(a,b,r,R,t,T)=>[at(a,r,t),at(b,r,t),at(b,R,T),at(a,R,T)];
    for(let j=0;j<12;j++){
      const a=PI*j/6,b=PI*(j+1)/6;
      K.quad(stainless,arc(a,b,.135,.083,7.088,7.117),[EX,0,EZ]);
      K.quad(j<3||j>8?0x86827a:0xbab6ac,arc(a,b,.083,.052,7.117,7.079),[EX,0,EZ]);
    }
    hallFace(ink,s,7.078,y,.114,.114);
  }

  function gateHead({s,p},w){
    const low=p>=2&&p<=4,h=low?1.97:3.11,y=3.57,mid=y+h/2;
    const span=w-.19,noW=low?1.22:1.66;
    trim(s,6.57,w,.61,3.48,.14,gasket);
    trim(s,6.7,w,.29,y,h,ink);
    for(const ds of[-1,1])trim(s+ds*(w/2-.062),6.29,.105,.67,3.59,h-.05,0x30343b);
    if(p===4){
      // HgbY_flKpMI_16, low blue terminal fascia.
      trim(s,6.89,w,.11,3.59,1.81,enamel);
      lsign('호남선 고속터미널',s-.68,6.95,4.21,4.37,.67,'E',{bg:'#196190',fg:'#fff',pxPerM:120});
      lsign('4',s+2.28,6.95,4.6,1.01,1.25,'E',{bg:'#b5212c',fg:'#fff',pxPerM:135});
      return;
    }
    const ns=s+(span-noW)/2,screenW=span-noW-.04,clockSize=low?.92:1.49;
    const x=ns+noW*.282;
    lsign('승차홈',x,6.85,y+h-.24,.664,.262,'E',{bg:null,fg:'#fff',pxPerM:145,padding:0});
    lsign(String(p),ns-noW*.16,6.85,y+h*.747,noW*.65,h*.398,'E',{bg:null,fg:'#fff',pxPerM:135,padding:0});
    hallFace([2,6,8,10,12].includes(p)?boardingGuide:clockFace,ns,6.864,y+.059+clockSize/2,clockSize,clockSize);
    const illustration=[5,7,10,12].includes(p)?mountainPanel:journey[[8,11].includes(p)?1:0];
    if(low){
      const caption=p===2?'센트럴시티터미널':'승차 안내';
      const line=p===2?'서울에서 호남으로':'승차홈과 출발 시각을 확인하세요';
      const px=s-(noW+.04)/2;
      hallFace(0x092747,px,6.864,mid,screenW,h-.119);
      lsign(caption,px,6.872,mid+.361,3.513,.361,'E',{bg:null,fg:'#edc997',pxPerM:109});
      lsign(line,px,6.872,mid-.203,4.184,.412,'E',{bg:null,fg:'#fff',pxPerM:103});
    }else hallFace(illustration,s-(noW+.04)/2,6.864,mid,screenW,h-.119);
    trim(s+span/2-noW-.02,6.864,.027,.035,y+.06,h-.12,0x060911);
  }
  function boardingGate(bb){
    const {s,p}=bb,width=p===13?5.94:6.52;
    for(const sign of[-1,1])roundJamb(s,sign,(width/2-1.6)*.5);
    trim(s,6.47,width,1.20,2.78,.74,enamel);
    trim(s,6.52,width,1.15,2.755,.05,gasket);
    trim(s,6.54,width,1.09,3.49,.044,gasket);
    gateHead(bb,width);
    const near=RECT(s-3.5,4.9,s+3.5,7.4);
    hallFurnish(near,()=>{
      for(const sign of[-1,1]){
        for(const ds of[.92,1.37,1.82,2.27])vent(s+sign*ds);
        // Paired glass leaves parked on the platform side, behind the cheeks.
        const ss=s+sign*2.23;
        trim(ss,5.783,1.26,.044,.16,2.49,'glass');
        for(const ds of[-.6,.6])trim(ss+ds,5.775,.063,.065,.12,2.54,stainless);
        for(const yy of[.16,1,2.61])trim(ss,5.756,1.24,.078,yy,.062,smokeTrim);
        hallTube([ss-sign*.51,5.698,.96],[ss-sign*.51,5.698,1.62],.033,stainless);
        for(const y of[.96,1.62])hallTube([ss-sign*.51,5.698,y],[ss-sign*.51,5.78,y],.033,stainless);
        trim(s+sign*1.627,6.123,.063,.68,.045,2.697,stainless);
        trim(s+sign*1.651,6.406,.036,.49,.094,2.61,smokeTrim);
        // Clear return screen and its stainless pull frame the open door.
        const pane=s+sign*1.637;
        trim(pane,6.742,.025,.585,.112,2.537,{tex:'glass',color:0xa2b4c4});
        trim(pane,7.036,.056,.049,.09,2.603,stainless);
        for(const y of[.118,1.08,2.598])trim(pane,6.744,.055,.607,y,.051,smokeTrim);
        trim(pane,6.773,.057,.491,1.15,.018,0xf1cb70);
        hallTube([pane-sign*.035,6.93,.947],[pane-sign*.035,6.93,1.572],.029,stainless);
        trim(s+sign*1.72,6.583,.064,.08,1.021,.069,0x45464a);
        trim(s+sign*1.72,6.628,.044,.014,1.047,.016,aisleGlow);
        lsign('자동문',ss,5.721,1.31,.42,.114,'W',{bg:'#8b2833',fg:'#fff'});
      }
      trim(s,6.3,3.22,1.12,2.67,.111,smokeTrim);
      for(const tt of[5.86,6.18,6.53])trim(s,tt,3.17,.044,2.66,.013,stainless);
      trim(s,5.944,3.19,.42,.115,.018,stainless);
      for(const tt of[5.79,5.85,5.91])trim(s,tt,3.1,.018,.133,.003,smokeTrim);
      trim(s,7.12,1.36,.16,2.827,.63,ink);
      lsign(p+'번 승차홈',s,7.2,3.145,1.254,.504,'E',{bg:'#f8f4e6',fg:'#213344',pxPerM:140});
      trim(s+2.74,6.956,.4,.19,3.016,.34,smokeTrim);
      lsign('비상구',s+2.74,7.05,3.185,.385,.27,'E',{bg:'#138467',fg:'#fff',pxPerM:135});
    });
    trim(s,5.85,width,.17,2.77,.73,0x922130);
    lsign('센트럴시티터미널',s,5.76,3.15,2.65,.38,'W',{bg:null,fg:'#fff',pxPerM:110});
  }

  // Platform canopy and aperture frame. The glazing continues above the short
  // roof on the apron side. A single raised walk links all boarding points.
  K.texture('ccPierGranite',256,192,(g,w,h)=>{
    const rng=K.rand(411);
    g.fillStyle='#b9b6af';g.fillRect(0,0,w,h);
    for(let i=0;i<2700;i++){
      g.fillStyle=i%4===0?'#46413a33':i%2?'#fffded6b':'#75756e36';
      g.fillRect(rng()*w,rng()*h,1+2*rng(),1+2*rng());
    }
    g.fillStyle='#736f68';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);
    g.fillStyle='#d8d6cc';g.fillRect(0,2,w,1);g.fillRect(2,0,1,h);
  },[1.1,1.074]);
  K.texture('ccPlatformLight',256,256,(g,w,h)=>{
    const film=g.createLinearGradient(0,0,0,h);
    for(const [u,c]of[[0,'#302f2c'],[.122,'#4c5554'],[.57,'#273742'],[1,'#57443a']])film.addColorStop(u,c);
    g.fillStyle=film;g.fillRect(0,0,w,h);
    for(const x of[13,91,166,219]){
      g.fillStyle='#d8ddd414';g.fillRect(x,0,31,h);g.fillStyle='#fce7aa65';g.fillRect(x,23,38,4);
    }
    g.fillStyle='#282624c2';g.fillRect(0,173,w,83);g.fillStyle='#746c5d';g.fillRect(0,168,w,5);
    for(let n=0;n<7;n++){
      g.fillStyle=n%2?'#18252c':'#383838';g.fillRect(20+n*34,162-(n%3)*12,29,15+12*(n%3));
    }
  });
  K.texture('ccApronSoffit',256,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0);
    grad.addColorStop(0,'#686c72');grad.addColorStop(.47,'#afb1b4');grad.addColorStop(1,'#81858c');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=32){
      g.fillStyle='#383e48';g.fillRect(i,0,2,h);g.fillStyle='#d3d2d1';g.fillRect(i+2,0,1,h);
    }
    g.fillStyle='#48494c';g.fillRect(0,0,w,2);
  },[1.8,3.6]);
  function boardingPlatform(){
    const roof=RECT(-10,-1.5,149,6);
    K.hpoly('ccApronSoffit',roof,5.2,false,[],R+PI/2);K.phys.addCeiling(roof,5.2,{});
    K.hpoly({tex:'metal',color:0x858888},roof,5.33,true,[],R);
    trim(69.5,-1.496,159,.219,4.93,.433,0x5c686d);
    trim(69.5,-1.611,159,.063,5.292,.082,stainless);
    trim(69.5,-1.585,159,.17,4.925,.058,0x374348);
    for(const s of[-9.94,148.94])trim(s,2.25,.123,7.59,5.174,.165,0x797e81);
    trim(69.5,2.4,159,.15,5.012,.188,0x646972);
    trim(69.5,5.66,159,.22,4.935,.286,stainless);
    for(let s=-8.5;s<149;s+=3){
      trim(s,2.28,.132,7.31,5.07,.126,0x4b5154);
      for(const t of[.52,4.05])trim(s,t,.082,2.58,5.051,.04,aisleGlow);
    }
    K.slab(RECT(-10,3,149,6),.12,{mat:{tex:'ccPolishedMarble',color:0xe1e0dd,scale:[.84,.84]},under:0x85888a,thick:.12});
    trim(69.5,3.016,159,.052,.003,.123,0x555657);
    trim(69.5,3.18,159,.104,.121,.006,0xf1ca5b);
    K.hpoly(M.asphalt,RECT(-10,0,149,3),.013,true);
    for(const {s,p} of bays){
      if(s+6<149){
        const m=s+6;
        lbox(m,.6,1.1,1.1,0,5.2,'ccPierGranite');
        trim(m,.6,1.18,1.18,0,.21,smokeTrim);trim(m,.6,1.23,1.23,4.94,.22,0xcac7bc);
        for(const y of[1.15,2.2,3.29,4.38])trim(m,.6,1.115,1.115,y,.014,0x827b76);
      }
      const panelS=s-1.54;
      trim(panelS,3.42,.126,.84,3.51,.98,0x26313b);
      for(const t of[3.13,3.71])hallTube([panelS,t,4.49],[panelS,t,5.1],.037,smokeTrim);
      lsign(String(p),panelS,3.42,4,.79,.93,'N',{bg:'#124391',fg:'#ffffff',twoSided:true,offset:.072,pxPerM:118});
    }
  }

  const ticketTouch=hallDisplay('ccTicketTouch',288,352,(g,w,h)=>{
    g.fillStyle='#eff0ed';g.fillRect(0,0,w,h);
    g.fillStyle='#173255';g.fillRect(0,0,w,55);
    boardPrint(g,'센트럴시티터미널',18,29,21);
    boardPrint(g,'승차권 발매',18,102,34,'#202c43',700);
    ['승차권 구매','예매 승차권 출력','취소 · 변경'].forEach((t,n)=>{
      const y=144+n*60;g.fillStyle=['#d0443f','#1857a0','#374760'][n];g.fillRect(15,y,w-30,50);
      boardPrint(g,t,30,y+26,22);boardPrint(g,'›',246,y+26,27);
    });
  });
  function ticketMachine(s,t){
    const shell=0xedeae2,base=0x292f38;
    contact(s,t+.12,1.421,1.117);
    lbox(s,t,.672,.558,0,.99,shell);
    trim(s,t,.698,.595,.015,.084,base);
    trim(s,t-.073,.672,.404,.987,.887,shell);
    trim(s,t+.12,.61,.092,1.016,.776,base);
    hallFace(ticketTouch,s,t+.169,1.405,.51,.634);
    trim(s,t+.225,.69,.25,.976,.05,stainless);
    trim(s,t+.31,.224,.111,.833,.099,base);
    trim(s,t+.364,.136,.022,.879,.013,{tex:'emit',color:0xa3fbb4});
    trim(s,t+.285,.468,.021,.521,.156,base);
    trim(s,t+.343,.46,.129,.52,.021,smokeTrim);
    trim(s,t+.304,.373,.016,.607,.017,stainless);
    trim(s,t+.132,.647,.048,1.797,.067,0x32445c);
    lsign('승차권 발매',s,t+.161,1.827,.467,.069,'E',{bg:null,fg:'#fff',pxPerM:230,padding:0});
  }

  // Small shop vitrines and machine recesses alternate behind the red portals.
  // Preserve the separate surveyed emart24 island and the gift shop in bay 9–10.
  K.texture('ccBoothSlats',128,128,(g,w,h)=>{
    g.fillStyle='#443934';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){
      g.fillStyle='#78574a';g.fillRect(x,0,12,h);
      g.fillStyle='#9d7764';g.fillRect(x,0,3,h);
    }
  },[.51,1]);
  function betweenGates(s,w,i){
    const ticket=i%3===0&&i!==9,wood={tex:'wood',color:0xd6ae81},color=ticket?wood:enamel;
    const front=ticket?7.13:7.68;
    const side=s=>lbox(s,(front+6.18)/2,.151,front-6.18,0,3.14,color);
    side(s-w/2+.09);side(s+w/2-.09);
    trim(s,(front+6.16)/2,w,front-6.09,2.678,.467,color);
    trim(s,front+.045,w-.08,.122,2.642,.057,smokeTrim);
    trim(s,front+.035,w-.302,.091,2.615,.042,aisleGlow);
    trim(s,6.152,w-.19,.133,0,3.49,'ccBoothSlats');
    if(!ticket){
      lbox(s,6.939,w-.282,1.476,0,.781,0x953038);
      for(const off of[-1.82,0,1.82])contact(s+off,7.591,3.19,1.072);
    }
    hallFurnish(RECT(s-w/2,5.84,s+w/2,8.48),()=>{
      if(ticket||i===9){
        const foliage=K.rand(633+i);
        trim(s,front-.238,w-.37,.47,3.115,.139,0x364035);
        for(let k=0;k<12;k++){
          const x=s+(k-5.5)*(w-.63)/12;
          shrub(x,front-.143,3.213,.778,.37+foliage()*.28,k);
          if(k<3||k>=9)shrub(x,front+.068,3.272,.594,.314+foliage()*.342,k,true);
        }
      }
      if(ticket){
        lsign('무인발권기',s,front+.052,2.902,2.05,.313,'E',{bg:null,fg:'#fff',pxPerM:128});
        for(const dy of[-1.5,-.5,.5,1.5])ticketMachine(s+dy,7.396);
        return;
      }
      const top=0xe3d2bf;
      trim(s,7.69,w-.22,.203,.778,.08,top);
      trim(s,7.692,w-.316,.041,.04,.088,smokeTrim);
      for(const dir of[-1,1])trim(s+dir*(w/2-.217),7.51,.101,.252,.843,1.829,wood);
      // A recessed end bay for packaged goods and a stainless counter return.
      for(let j=0;j<4;j++){
        const y=.861+j*.395;
        trim(s,6.493,w-.445,.412,y,.045,wood);
        trim(s,6.69,w-.435,.041,y,.034,stainless);
        trim(s,6.637,w-.52,.063,y-.011,.015,aisleGlow);
        for(let k=0;k<14;k++){
          const m=s+(k-6.5)*(w-.71)/14;
          const tone=[0x40796b,0xd9a740,0xac4545,0xddd4ac,0x748eaa,0xc47552][(j+i+Math.floor(k/3))%6];
          const h=.196+.025*((j+Math.floor(k/2))%4);
          trim(m,6.501,.21,.157,y+.045,h,tone);
          hallFace(top,m,6.584,y+h*.54,.179,.061);
        }
      }
      const c=s+.882;
      for(let n=0;n<2;n++){
        const y=.878+n*.236;
        trim(c,7.374,2.368,.543,y,.024,smokeTrim);
        for(let k=0;k<8;k++)trim(c+(k-3.5)*.274,7.452,.225,.277,y+.023,.119,k%3?0xb76e40:0xd5a972);
      }
      trim(c,7.657,2.37,.022,.831,.601,'glass');
      trim(c,7.378,2.381,.588,1.416,.026,'glass');
      for(const m of[c-1.168,c+1.168])trim(m,7.481,.039,.419,.851,.59,stainless);
      trim(s-1.068,7.44,.474,.224,.859,.369,ink);
      hallFace({tex:'emit',color:0x8eb4ce},s-1.068,7.559,1.073,.406,.226);
      trim(s-1.068,7.538,.135,.055,.858,.061,stainless);
      if(i===9){
        trim(s+1.5,7.59,.036,.053,2.36,.302,smokeTrim);
        trim(s+1.5,7.648,.577,.113,1.849,.577,0xb62032);
        lsign('Lotto',s+1.497,7.704,2.141,.493,.188,'E',{bg:null,fg:'#fff',pxPerM:156});
      }
      const category=i===9?'복권':i%4===1?'간식 · 음료':i%4===2?'여행용품':'편의점';
      lsign(category,s,front+.049,2.893,1.853,.297,'E',{bg:null,fg:'#fff',pxPerM:120});
    });
  }

  function boardingRibbon(){
    const doors=bays.map(bb=>({at:bb.s+10,w:3.2,y0:0,y1:2.8}));
    lwall(-10,6,149,6,0,3.55,{mat:enamel,thick:.16,openings:doors});
    lwall(-10,6,149,6,3.55,7.864,{mat:'glass',thick:.043,solid:false});
    for(const y of[3.55,4.958,5.26,7.766])trim(69.5,6,159,.183,y,.103,0xcccac3);
    for(let s=-10;s<=149;s+=1.5)trim(s,6,.072,.128,3.55,4.27,0xb5b7b6);
    lwall(-10,.3,-10,6,0,HALL_CROWN,{mat:'ccBand',thick:.3});
    lwall(149,6,149.6,.6,0,HALL_CROWN,{mat:0xd7d2c8,thick:.3});
    for(const [i,bb]of bays.entries()){
      boardingGate(bb);
      if(i===bays.length-1)break;
      const next=bays[i+1].s,mid=(next+bb.s)*.5;
      if(i!==8)betweenGates(i===3?bb.s+9.7:mid,Math.min(5.41,next-bb.s-6.6),i);
      for(const s of[mid-1.55,mid+1.55]){
        trim(s,5.892,2.914,.075,.686,1.916,smokeTrim);
        hallFace('ccPlatformLight',s,5.849,1.652,2.8,1.793,'W');
        hallFace({tex:'glass',color:0x84645b},s,5.841,1.652,2.8,1.793,'W');
        trim(s,5.807,.051,.065,.716,1.846,stainless);
        trim(s,5.797,2.87,.057,1.541,.051,stainless);
        trim(s,5.787,2.953,.201,.687,.074,0xb6b7b5);
      }
    }
    boardingPlatform();
  }
  boardingRibbon();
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
  // Photo 05/06/15: double-curved black lamp standards, planted seat islands
  // and foliage above the smaller ticket recesses.
  const castIron=0x22272a;
  function stationLamp(s,t){
    const moulding=(u,y,r,h,mat)=>lcyl(s,u,y,r,h,mat,{solid:false,seg:10});
    contact(s,t,1.19,1.19);
    lcyl(s,t,0,.158,.494,castIron);
    moulding(t,.14,.099,3.898,castIron);
    for(const [h,r,d] of[[.015,.26,.082],[.097,.211,.071],[.476,.183,.076],[.548,.139,.042],
      [1.08,.122,.063],[3.45,.139,.088],[3.95,.133,.104],[4.07,.091,.138]])moulding(t,h,r,d,castIron);
    for(const h of[.467,1.164,3.546,3.911])moulding(t,h,.137,.014,0xac8b5f);
    for(const dir of[-1,1]){
      const tip=t+dir*.943;
      const curve=(u,d)=>[s,t+dir*(.043+.9*Math.sin(u*PI/2)),3.43+(.58-d)*Math.cos(u*PI/2)];
      for(const d of[0,.124])hallCurve(u=>curve(u,d),6,d?.039:.063,castIron);
      for(const u of[.34,.62])hallTube(curve(u,0),curve(u,.124),.025,castIron);
      moulding(tip,3.352,.076,.122,castIron);
      // Revolved flared bell with a separate lip and warm diffuser.
      const profile=[[3.362,.057],[3.269,.099],[3.163,.194],[3.136,.247]];
      const at=(a,[y,r])=>hallXYZ(s+Math.sin(a)*r,tip+Math.cos(a)*r,y);
      for(let k=1;k<profile.length;k++)for(let n=0;n<10;n++){
        const a=n*PI/5,b=(n+1)*PI/5,m=(a+b)/2,lo=profile[k],hi=profile[k-1];
        K.quad(castIron,[at(a,lo),at(b,lo),at(b,hi),at(a,hi)],
          [Math.sin(m+R+PI/2)*.8,.6,Math.cos(m+R+PI/2)*.8]);
      }
      moulding(tip,3.099,.262,.042,castIron);
      moulding(tip,3.087,.24,.014,0xc0a270);
      moulding(tip,3.048,.202,.04,{tex:'emit',color:0xffedbe});
      moulding(tip,3.013,.096,.038,{tex:'emit',color:0xffefc7});
    }
  }
  K.texture('ccShrubSpray',256,256,(g,w,h)=>{
    const rng=K.rand(173);
    g.clearRect(0,0,w,h);
    for(let n=0;n<20;n++){
      const rise=97+rng()*131,reach=(rng()-.5)*214;
      const point=u=>[128+reach*u,h-rise*(u*1.5-u*u*.5)];
      g.beginPath();for(let k=0;k<=12;k++)g.lineTo(...point(k/12));
      g.lineWidth=2;g.strokeStyle='#536433';g.stroke();
      for(let k=1;k<=16;k++){
        const u=k/17,[x,y]=point(u),angle=reach*.006+(k%2?-1:1)*(.42+rng());
        g.save();g.translate(x,y);g.rotate(angle);
        const len=14+21*rng(),radius=6+4*rng();
        const shade=['#254627','#426535','#567b39','#7a9540','#89a95c'][Math.floor(rng()*2+u*3)];
        g.fillStyle=shade;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-radius*1.66,-len*.3,0,-len);
        g.quadraticCurveTo(radius*1.34,-len*.3,0,0);g.fill();g.strokeStyle='#c0cd743f';
        g.beginPath();g.moveTo(0,0);g.lineTo(0,-len*.8);g.lineWidth=1.45;g.stroke();g.restore();
      }
    }
  },[1,1],{transparent:true,doubleSide:true});
  function shrub(s,t,y,w,h,angle,down=false){
    for(let i=0;i<3;i++){
      const a=angle+i*PI/3,ds=w*Math.cos(a)/2,dt=w*Math.sin(a)/2;
      const normal=[-AX*Math.sin(a)+EX*Math.cos(a),0,-AZ*Math.sin(a)+EZ*Math.cos(a)];
      const top=y+(down?-h:h);
      K.quad('ccShrubSpray',[hallXYZ(s-ds,t-dt,y),hallXYZ(s+ds,t+dt,y),hallXYZ(s+ds,t+dt,top),hallXYZ(s-ds,t-dt,top)],normal);
    }
  }
  // Waiting parties on the concourse. The groups stand on one side
  // of the walking lane. Their headings come from companions, doors
  // and the information desks instead of unrelated random azimuths.
  const hallTrips=lowerKit(K,0,{});
  const dayClothes=[
    [0x8f6252,0x282b30,'blouse'],[0x374b52,0x5d504a,'suit'],
    [0x656954,0x3b3b39,'knit'],[0xc2b5a5,0x394661,'shirt'],
    [0x9b7b48,0x34312e,'cardigan'],[0x39455b,0x5a4e49,'shirt'],
    [0x674f45,0x27363f,'knit'],[0x546e68,0x40322b,'cardigan'],
    [0xe6ddca,0x4b5148,'blouse'],[0x373734,0x273136,'suit']
  ];
  function passenger(s,t,a,id,sit=false){
    const [shirt,pants,outfit]=dayClothes[id%dayClothes.length];
    const h=[1.62,1.787,1.679,1.606,1.751,1.702,1.683,1.724,1.575,1.768,1.671][id%11];
    lperson(s,t,sit?.019:.012,{rotY:a,sit,shirt,pants,outfit,h});
  }
  function concoursePeople(){
    const pair=(s,t,ds,dt,id)=>{
      const a=R+Math.atan2(dt,ds);
      passenger(s,t,a+.14,id);
      passenger(s+ds,t+dt,a+PI-.173,id+3);
    };
    // The nearest standing feet are at least 0.84 m off the yellow
    // centreline t=11.60. Leave all three tactile spurs clear as well.
    for(const [s,t,ds,dt,id]of[
      [-5.24,9.67,.803,.321,9],[6.172,12.897,.899,.403,2],
      [13.876,9.254,1.02,-.346,21],[27.536,12.883,1.142,.298,12],
      [39.339,9.527,.819,.416,34],[56.072,12.817,.741,.353,17],
      [70.633,9.96,.823,-.211,8],[84.057,12.776,.871,.286,13],
      [95.644,9.733,.776,.421,5],[102.116,12.813,.833,.422,31],
      [126.264,9.663,.904,.258,17],[138.155,12.978,1.068,-.323,36]
    ])pair(s,t,ds,dt,id);
    for(const [s,t,gate,id]of[
      [.176,10.214,-3,13],[3.416,12.741,9,15],[10.241,10.494,9,3],
      [17.884,9.872,21,10],[34.515,9.003,33,9],[47.028,9.483,50,14],
      [52.292,12.735,50,8],[60.068,10.544,62,25],[76.179,10.005,74,38],
      [88.175,9.88,86,11],[97.608,12.841,98,26],[106.819,10.311,110,22],
      [119.347,9.376,122,17],[130.844,10.118,134,33],[141.747,9.582,146,28]
    ])passenger(s,t,R+Math.atan2(5.83-t,gate-s),id);
    // Family groups beside the shopfronts. Do not stand on the
    // elevator thresholds, the black sculpture plinth or the kiosks.
    for(const [s,t,ds,dt,id]of[
      [1.366,24.382,.713,.745,1],[7.211,23.511,.631,-.857,14],
      [12.014,25.661,.977,.264,24],[15.183,22.49,.78,.497,36],
      [24.197,25.651,.832,-.202,15],[27.464,22.448,.669,.702,48],
      [34.551,26.197,.821,.087,44],[37.037,22.803,.671,-.471,19],
      [65.417,25.317,.761,.366,18],[69.068,23.681,.976,-.024,31],
      [74.089,25.174,.808,-.268,33],[-19.438,17.067,.904,-.189,22],
      [-14.776,20.376,.414,.899,42],[-12.73,15.463,.782,.611,37]
    ])pair(s,t,ds,dt,id);
    for(const [s,t,a,id]of [
      [8.607,25.931,.77,14],[15.05,24.284,2.111,21],
      [18.487,25.643,.94,39],[26.551,26.023,.654,24],
      [32.057,22.119,1.403,35],[67.646,22.044,1.613,48],
      [72.531,24.903,2.132,20],[-16.981,17.215,.343,41],[-12.661,25.428,-.291,36]
    ])passenger(s,t,R+a,id);
  }

  function seatIsland(s,t,w,index){
    const granite={tex:'darkstone',color:0x707375,gloss:.22},rand=K.rand(8475+index);
    // Slight setback beneath the projecting seat edge, with metal shadow gap.
    for(let i=0;i<4;i++)contact(s+(.25*i-.375)*w,t,w*.574,3.941);
    lbox(s,t,w-.146,2.36,0,.378,granite);
    trim(s,t,w-.098,2.4,.363,.038,0x232829);
    trim(s,t,w,2.57,.397,.091,granite);
    trim(s,t,w-.821,1.48,.487,.192,granite);
    trim(s,t,w-.916,1.372,.664,.026,0x393b2c);
    for(let i=0;i<Math.floor(w/1.3);i++){
      trim(s-w/2+.72+i*1.3,t,.009,2.568,.483,.009,0x282628);
    }
    for(const ds of w<5?[0]:[-w*.295,w*.295]){
      const [x,z]=P(s+ds,t);
      K.tree(x,z,{y:.68,h:(s<38?3.86:4.36)+rand()*.31,kind:'zelkova'});
    }
    const count=Math.ceil((w-1.5)/.58);
    for(let j=0;j<=count;j++)for(const side of[-1,1]){
      const bs=s+(j/count-.5)*(w-1.5),bt=t+side*(.248+.162*rand());
      const h=.52+.56*rand(),[x,z]=P(bs,bt);
      K.dome({x,z,y:.666,rx:.325,ry:.206,rz:.254,seg:6,rings:2,mat:j%3?0x315036:0x35532f});
      shrub(bs,bt,.667,.842+rand()*.233,h,rand()*PI);
      shrub(bs+.1,bt+side*.143,.65,.651,h*.65,.41);
    }
    // Six distinct seating patterns. Two travellers may share a corner,
    // while a person alone looks diagonally towards the boarding screens.
    // Normalized offsets stay on the bench and clear the trees behind it.
    const layout=[
      [[[-.391,-.249,3],[-.125,.337,5],[-.016,-.291,2],[.329,.393,15]],
       [[-.337,.189,4],[.137,-.311,17],[.25,.373,33]]],
      [[[-.358,.441,8],[-.222,-.366,5],[.264,.36,11]],
       [[-.268,.214,6],[.082,-.481,2],[.206,.332,13]]],
      [[[-.162,.41,16],[.035,-.303,27]],[[.266,.27,22]]],
      [[[-.32,.247,9],[.117,.361,4],[.273,-.41,13]],
       [[-.272,-.391,26],[-.102,.268,15],[.315,-.261,18]]],
      [[[-.39,.209,9],[-.27,-.313,20],[.068,.332,23],[.324,-.166,5]],
       [[-.387,.184,12],[.117,-.226,7],[.225,.302,38]]],
      [[[-.366,-.341,17],[-.041,.222,3],[.082,-.302,6],[.278,.477,2]],
       [[-.311,-.338,29],[-.197,.272,14],[.108,-.091,3],[.378,.391,8]]]
    ];
    for(const [i,party]of layout[index].entries()){
      const side=i?1:-1,base=side===1?F.E:F.W;
      for(const [position,angle,guest]of party){
        const inset=1.088+.068*Math.cos(guest*1.72);
        passenger(s+w*position,t+side*inset,base+angle,guest+20*index,true);
      }
    }
    const [u,side,paint]=[[-.274,1,0x674538],[.102,-1,0x723f39],[-.143,1,0x415963],
      [.193,1,0x6e6047],[-.038,1,0x596675],[-.178,-1,0x7a6856]][index];
    suitcase(hallTrips,s+u*w,t+side*1.582,(side===1?F.E:F.W)+.17,paint);

  }
  // Between the shops, preserving the west approach to the fish-pastry booth
  // and keeping the smaller planter clear of the deli near the escalators.
  const islands=[[8,7.42],[19.4,6.11],[77,4.39],[118.61,5.809],[128,7.82],[139.45,7.81]];
  for(const [index,[s,w]]of islands.entries()){
    hallFurnish(RECT(s-w/2-1.5,12.91,s+w/2+1.5,18.21),()=>{
      seatIsland(s,15.803,w,index);
      if(index!==2)stationLamp(s+w/2+.473,15.803);
    });
  }
  hallFurnish(RECT(-9,5,148,19),()=>{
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
    for(let n=0;n<4;n++)ticketMachine(38.1+n*.86,8.65);
    // Luggage sits beside passengers, keeping both continuous walking aisles clear.
    for(const [ss,tt,col]of[[19,17.7,0x606a77],[70,17.6,0x9a5e51],[113,17.6,0x424d59],[133.5,17.7,0x636a53]]){
      lbox(ss,tt,.4,.28,.06,.55,col,{solid:false});
      for(const d of [-.14,.14]){lcyl(ss+d,tt,.01,.04,.06,0x232626,{solid:false});hallTube([ss+d,tt,.6],[ss+d,tt,.96],.018,0x868d8b);}
      hallTube([ss-.14,tt,.96],[ss+.14,tt,.96],.025,0x303a3a);
    }
  });

  // One set of bearings for the two roof spans. Keep gallery edges, the stair
  // opening and the low corridor over gates 2–4 on their own height datums.
  const hallDarkSlat={tex:'metal',color:0x45484c};
  const vaultY=t=>t<=20.5?8.5-.62*((t-14.5)/8.5)**2
    :t<23?8.191+.076*(t-20.5):8.49-.18*((t-30)/9)**2;
  const enamelSteel=0xf6f3e9,pierStone={tex:'ccPolishedMarble',color:0xf9f8f6,gloss:.3};
  K.texture('ccBrushedVault',512,256,(g,w,h)=>{
    const rand=K.rand(714);
    for(let i=0;i<8;i++){
      const grad=g.createLinearGradient(0,i*32,0,i*32+32);
      grad.addColorStop(0,'#70717a');grad.addColorStop(.055,'#aeacac');grad.addColorStop(.11,'#ddd9cf');
      grad.addColorStop(.42,'#c5c3c2');grad.addColorStop(1,'#b7b7ba');
      g.fillStyle=grad;g.fillRect(0,i*32,w,32);
    }
    const wash=g.createLinearGradient(0,0,w,0);
    for(const [d,col] of[[0,'#20202630'],[.2,'#292c3205'],[.47,'#fffdf608'],[.83,'#22272a09'],[1,'#2c2c3330']])wash.addColorStop(d,col);
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    for(let i=0;i<650;i++){
      g.fillStyle=i%2?'#12141d09':'#ffffff19';g.fillRect(rand()*w,Math.floor(rand()*h),10+rand()*70,1);
    }
    g.fillStyle='#32394445';g.fillRect(0,0,1,h);
  },[9.5,3.4]);
  // Luminous skylight panels in the vault. The diffuse face prevents a view
  // into the parking deck above and turns down with the scene's night state.
  K.texture('ccSkyDiffuser',128,128,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    for(const [stop,c]of[[0,'#95a6b5'],[.061,'#cee5ee'],[.309,'#f2f8ff'],[.82,'#fffef4'],[.959,'#dfecf0'],[1,'#8f9dad']])grad.addColorStop(stop,c);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){
      g.fillStyle='rgba(139,174,190,.14)';g.fillRect(x,0,2,h);
    }
  });
  const skylight=new K.THREE.MeshBasicMaterial({map:K.T.surface('ccSkyDiffuser').tex});
  const lightSkin=K.material('ccSkyLightSheet',skylight);
  K.onNight?.(night=>skylight.color.setHex(night?0x8e9fa9:0xfffcf6));
  // Align the nine-and-a-half metre roof bays with the main bearing line.
  function vaultSkin(s0,s1,t0,t1){
    const count=Math.ceil((t1-t0)*1.3),dt=(t1-t0)/count;
    const panelA=t0+9*dt,panelB=t0+12*dt;
    const steel={tex:'ccBrushedVault',color:0xdcdfe4};
    for(let row=0,s=s0;s<s1;row++,s+=9.5){
      const e=Math.min(s+9.5,s1),glazed=s0===39&&row%2===0&&e-s>9.4;
      const x=s+3.01,z=e-.365;
      for(let k=0;k<count;k++){
        const a=t0+dt*k,b=t0+dt*(k+1),A=vaultY(a),B=vaultY(b),d=(B-A)/(b-a),len=Math.hypot(1,d);
        const panel=(m,p,q,lit=false)=>{
          const u=lit?0:(p+7)/9.5,v=lit?3:(q+7)/9.5;
          const r=lit?(a-panelA)/(panelB-panelA):a/3.4,l=lit?(b-panelA)/(panelB-panelA):b/3.4;
          K.quad(m,[hallXYZ(p,a,A),hallXYZ(q,a,A),hallXYZ(q,b,B),hallXYZ(p,b,B)],
            [EX*d/len,-1/len,EZ*d/len],[[u,r],[v,r],[v,l],[u,l]]);
        };
        if(!glazed||k<9||k>=12)panel(steel,s,e);
        else{
          panel(steel,s,x);panel(lightSkin,x,z,true);panel(steel,z,e);
          for(let i=0;i<=3;i++){
            const ss=x+(z-x)*i/3;
            beam([ss,a,A-.047],[ss,b,B-.047],.084,0x677480);
          }
        }
      }
      if(glazed)for(const tt of[panelA,panelB])trim((x+z)/2,tt,z-x+.109,.123,vaultY(tt)-.111,.121,0x606d76);
    }
  }
  function capital(s,t,w,y){
    const topW=w+.85;
    const lower=RECT(s-w/2,t-w/2,s+w/2,t+w/2),upper=RECT(s-topW/2,t-topW/2,s+topW/2,t+topW/2);
    const [x,z]=P(s,t),h=.806;
    for(let k=0;k<4;k++){
      const j=(k+1)%4,dx=(lower[k][0]+lower[j][0])*.5-x,dz=(lower[k][1]+lower[j][1])*.5-z;
      const dy=-w*.425/(2*h),len=Math.hypot(dx,dz,dy);
      K.quad({color:0x474340,gloss:.2},[[lower[k][0],y,lower[k][1]],[lower[j][0],y,lower[j][1]],
        [upper[j][0],y+h,upper[j][1]],[upper[k][0],y+h,upper[k][1]]],[dx/len,dy/len,dz/len]);
    }
    trim(s,t,w+.04,w+.04,y-.046,.055,0x57524a);
    trim(s,t,topW+.05,topW+.05,y+h-.1,.065,0x9c8a65);
    trim(s,t,topW+.087,topW+.087,y+h-.035,.134,0x302e2d);
  }
  function bearing(s,t,low=false,w=1.1){
    const y=low?5.24:3.76;
    contact(s,t,2.71,2.71);
    lbox(s,t,w,w,0,y,pierStone);
    trim(s,t,w+.046,w+.046,0,.158,0x2d3030);
    trim(s,t,w+.051,w+.051,.151,.018,stainless);
    for(let yy=1.24;yy<y-.1;yy+=1.223)trim(s,t,w+.014,w+.014,yy,.014,0xb4b4af);
    if(low){
      trim(s,t,w+.18,w+.18,5.185,.16,smokeTrim);
      for(const side of[-1,1])trim(s,t+side*.56,.20,.12,2.6,.35,{tex:'emit',color:0xffd9a0});
    }else capital(s,t,w,y);
  }
  // Lower chord springs from the pier head, rising above the 6.68 m display.
  // Truss web feet are on chord nodes, including those around the short end bay.
  function rib(a,b,n){
    hallCurve(a,n,.213,enamelSteel);hallCurve(b,n,.152,0xe9e7df);
    for(let i=0;i<=n;i++){
      const u=i/n;
      if(i%2===0)hallTube(a(u),b(u),.101,0xe9e6da);
      if(i<n)hallTube((i%2?b:a)(u),(i%2?a:b)((i+1)/n),.126,enamelSteel);
    }
  }
  function transverse(s,t,east=false){
    const start=east?t:6.1,end=east?39.48:t;
    const run=u=>start+(end-start)*u;
    const rise=u=>east?4.601+2.139*u+5.74*u*(1-u):6.84-2.239*u+5.56*u*(1-u);
    const bottom=u=>[s,run(u),rise(u)],top=u=>[s,run(u),vaultY(run(u))-.244];
    rib(bottom,top,east?14:12);
    const point=east?1/7:5/6,base=t+(east?.656:-.656);
    const [,far,h]=bottom(point);
    hallCurve(u=>[s,base+(far-base)*u,4.592+(h-4.592)*(1.45*u-.45*u*u)],6,.184,enamelSteel);
    hallTube([s,base,4.54],[s,base,4.727],.236,smokeTrim);
    // The lintel side keeps a clear band of glazing. No diagonal cuts through a clock.
    const endT=east?end:start;
    hallTube([s,endT,rise(east?1:0)],[s,endT,vaultY(endT)-.21],.208,enamelSteel);
  }
  function crossTie(a,b,t0,t1,y0=4.61,y1=4.61){
    const pt=(u,d)=>[a+(b-a)*u,t0+(t1-t0)*u,y0+(y1-y0)*u+5.986*u*(1-u)+d];
    rib(u=>pt(u,0),u=>pt(u,.76),8);
  }
  function spot(s,t,h=.36){
    const y=vaultY(t)-h;
    hallTube([s,t,y+.135],[s,t,vaultY(t)],.042,smokeTrim);
    lcyl(s,t,y,.139,.208,0x68696a,{solid:false,seg:8});
    lcyl(s,t,y-.007,.105,.015,aisleGlow,{solid:false,seg:8});
  }
  function highBays(){
    vaultSkin(-10,3,6,23);vaultSkin(39,149,6,23);vaultSkin(40,138,23,39.5);
    // Close the gap above the gallery rail along the white corridor.
    vaultSkin(3,39,6,23);
    for(const s of[3,39]){
      for(let t=6;t<19.9;t+=.5){
        const e=Math.min(t+.5,19.9),direction=s===3?-1:1;
        K.quad(0xe7e4dc,[hallXYZ(s,t,5.688),hallXYZ(s,e,5.688),hallXYZ(s,e,vaultY(e)),hallXYZ(s,t,vaultY(t))],
          [AX*direction,0,AZ*direction]);
      }
    }
    trim(21,6.082,36,.19,5.59,.123,0xd3d2cc);
    for(const [s0,s1] of[[-10,3],[39,149]]){
      for(const y of[6.841,7.613])hallTube([s0,6.09,y],[s1,6.09,y],.172,enamelSteel);
      for(let s=s0;s<s1;s+=1.52){
        const end=Math.min(s+1.52,s1);
        hallTube([s,6.09,6.841],[end,6.09,7.613],.104,enamelSteel);
      }
    }
    let prev;
    for(let s=-7;s<=145;s+=9.5){
      const t=s===145?17.6:20.5,low=s>3&&s<39;
      bearing(s,t,low,s>=40&&s<=138?1.10:1);
      if(!low){
        transverse(s,t);
        if(s>=69&&s<=135.5)transverse(s,t,true);
        if(prev&&!prev.low&&prev.s===s-9.5){
          crossTie(prev.s,s,prev.t,t);
          for(const [x,z]of[[prev.s,s],[s,prev.s]]){
            hallTube([x,6.09,7.613],[z,z===s?t:prev.t,vaultY(z===s?t:prev.t)-.244],.105,0xdcdad0);
          }
          for(const u of[.28,.72]){
            const ss=prev.s+u*9.5;
            for(const tt of[8.65,16.03])spot(ss,tt);
          }
        }
      }
      prev={s,t,low};
      if(Math.round(s)%3===0)lsign(['← 화장실','지하철 · 식당가 ↑'],s,t-.59,2.65,.98,.38,'W',{bg:'#353435',fg:'#ffffff',pxPerM:110});
      if(s<40||s>138.5)lbox(s,27.2,.75,.75,Y2,C2-Y2,'ccPolishedMarble');
    }
    // Tie the eastern girder to the actual column locations, including the
    // offset southeast bearing. The upper chord meets each transverse rib.
    const line=[[61.5,30],[83,30],[96,30],[126.94,30.608],[136,30],[138.5,30]];
    for(let i=1;i<line.length;i++){
      const [s,t]=line[i-1],[end,to]=line[i];
      if(i<line.length-1)bearing(end,to);
      const n=2*Math.ceil((end-s)/3.5);
      const at=(u,h)=>[s+u*(end-s),t+u*(to-t),h];
      const foot=u=>at(u,4.61+Math.min(6.1,(end-s)*.56)*u*(1-u));
      rib(foot,u=>at(u,7.108),n);
      for(const rev of[0,1]){
        const end=foot(Math.abs(rev-1/n));
        hallTube(at(Math.abs(rev-.53/(line[i][0]-s)),4.564),end,.173,enamelSteel);
      }
    }
    for(let s=69;s<135;s+=9.5){
      const end=Math.min(s+9.5,138);
      hallTube([s,20.5,vaultY(20.5)-.244],[end,39.48,vaultY(39.48)-.244],.114,enamelSteel);
      hallTube([s,39.48,vaultY(39.48)-.244],[end,20.5,vaultY(20.5)-.244],.114,enamelSteel);
    }
    hallTube([69,39.46,6.745],[135.5,39.46,6.745],.206,enamelSteel);
    for(let ss=44;ss<138;ss+=9.5)for(const t of[24.1,34.23,38.08])spot(ss,t,.414);
    for(const t of[8.65,16.03])for(const s of[-8.5,41.08,147.1])spot(s,t);
  }
  highBays();
  hallFurnish(RECT(65,17,117,31),()=>{
    // cc_hall07/12: small black directions wrap the marble pier at eye level.
    for(const ss of [69,107]){
      lsign(['← 승차홈','도착하는 곳 ↑','택배 · 택시 →'],ss,19.94,2.48,.90,.54,'W',{bg:'#39383a',fg:'#f2efea',align:'left',bold:false,pxPerM:150,box:.025});
      lsign(['화장실 ↑','파미에스테이션 →'],ss+.52,20.5,2.48,.87,.36,'S',{bg:'#39383a',fg:'#f2efea',bold:false,pxPerM:130});
    }
    // Round11 HOS square replaces the former s113,t28 blind metal sweep.

  });
  // The former dark slatted northern soffit is superseded by the frame-matched
  // white corridor ceiling below; do not leave a second ceiling hiding it.
  // Close the north lobby's missing roof/wall slot, preserving the exterior pylon only above roof level.
  const northSlot=RECT(-18,.3,-9,7);K.hpoly(hallDarkSlat,northSlot,8.6,false);K.phys.addCeiling(northSlot,8.6,{});
  for(let tt=6;tt<23;tt+=.5){
    const a=P(-10,tt),b=P(-10,tt+.5);
    K.quad(0x4a4d52,[[a[0],C1,a[1]],[b[0],C1,b[1]],[b[0],vaultY(tt+.5),b[1]],[a[0],vaultY(tt),a[1]]],[AX,0,AZ]);
  }
  // cc_hall04: wired glass gallery, white wayfinding frieze and dark acoustic
  // ceiling. The glass itself is the guard. All clips and fascias are visual.
  function hallRail(a,b,c,d,y){
    const run=Math.hypot(c-a,d-b),count=Math.ceil(run/1.48);
    const side=a===c,along=(u,h)=>[a+(c-a)*u,b+(d-b)*u,y+h];
    const line=(depth,h,height,mat)=>trim((a+c)/2,(b+d)/2,side?depth:run,side?run:depth,y+h,height,mat);
    lwall(a,b,c,d,y,y+1.05,{thick:.037,mat:{tex:'glass',color:0xc5deda}});
    line(.123,-.038,.133,smokeTrim);
    line(.101,1.007,.071,stainless);
    line(.201,-.352,.297,0xf6f3eb);
    line(.201,-.388,.041,0x9c998f);
    line(.168,-.437,.061,0x31302e);
    for(let i=0;i<=count;i++){
      const [s,t]=along(i/count,0);
      trim(s,t,.039,.039,y+.063,.985,0xbbc5bb);
      trim(s,t,.078,.078,y+.071,.195,stainless);
      trim(s,t,.069,.069,y+.927,.091,stainless);
    }
    if(run>6){
      const lights=Math.floor(run/4.5);
      for(let k=0;k<lights;k++){
        const [s,t]=along((k+.5)/lights,0);
        trim(s,t,side?.096:3.15,side?3.15:.096,y-.454,.026,aisleGlow);
      }
    }
  }
  function galleryFinish(){
    // Rounded aluminium capping above the low ceiling, seen from the overlooks.
    K.hpoly({tex:'ccBrushedVault',color:0x9da3a3},RECT(3,6.2,39,15.657),5.823,true,[],R);
    // Clear outer panels preserve the view toward the boarding lobby below.
    K.hpoly({tex:'glass',color:0xbcc8c8},RECT(3,15.657,39,19.9),5.735,true);
    trim(21,15.651,36,.122,5.659,.193,0xadb4b1);
    trim(21,17.817,36,.091,5.698,.097,0xafb1af);
    K.coveredLightWell?.(RECT(3,6.25,39,19.928),5.684,8.501);
    trim(21,19.899,36,.132,5.653,.217,0xc5c0b1);
    trim(21,19.95,36,.062,5.65,.049,0x6d706d);
    for(let s=3.16;s<39;s+=3.56){
      trim(s,13.067,.079,13.652,5.771,.134,0x7e8181);
      trim(s,17.769,.114,4.271,5.666,.117,0xddd9cf);
      for(const t of[8.56,15.11,19.41])hallTube([s,t,5.749],[s,t,vaultY(t)],.045,stainless);
    }
    // Side-lit archive below the balcony. Direction and floor legends stay
    // separate from the retail identification boards on the concourse walls.
    for(const s of[11.7,29.3,45.1,55.6,144.16]){
      const t=s<39?21.36:23;
      trim(s,t-.148,5.059,.139,4.165,.512,0xede9df);
      lsign('↓  1층   호남선 승차홈',s,t-.219,4.423,4.067,.334,'W',{bg:null,fg:'#202c30',pxPerM:132});
    }
    // Keep the luminous cornice short. There is no storefront in the open
    // gallery between the north half and the House passage.
    for(const [s,t,n] of[[14,23.189,2],[32,23.189,2],[148,23.215,1]]){
      for(let k=0;k<n;k++){
        const x=s+(k-(n-1)/2)*4.451;
        trim(x,t,4.451,.316,4.063,.143,0x3d4142);
        for(const ds of[-1.464,1.464])trim(x+ds,t,.058,.087,4.193,.631,0x56524a);
        trim(x,t-.164,4.371,.043,4.163,.031,{tex:'emit',color:0x7fdda1});
        trim(x,t-.164,4.371,.043,4.078,.037,{tex:'emit',color:0xda5443});
      }
    }
    // The exterior stairs, roof opening, lift shafts and inter-store routes
    // are all retained. Ceiling and terrazzo returns stop at their footprints.
    const ceiling={tex:'ccApronSoffit',color:0x989fa5};
    for(const [a,b]of[[-17.65,39],[138.55,150.72]]){
      const t0=a<0?23.05:23.15,t1=30.15;
      K.hpoly(ceiling,RECT(a,t0,b,t1),8.486,false,[],R);
      trim((a+b)*.5,t0,b-a,.21,8.325,.174,0x636363);
      trim((a+b)*.5,t1,b-a,.153,8.355,.16,0x5a5a59);
      for(let s=a+.88;s<b-.35;s+=2.815){
        trim(s,26.628,.14,6.8,8.42,.074,0x434848);
        for(const t of[24.8,28.524])trim(s,t,.066,1.983,8.406,.022,aisleGlow);
      }
    }
    // Each trim ends before the adjacent gallery or stair landing.
    for(const [s0,s1,edge] of[[-17.9,2.73,23],[3.03,38.97,21.36],[39.06,61.27,23],[138.72,150.94,23]]){
      for(const [offset,width,mat] of[[.18,.244,0x585b5a],[.354,.026,0xae906a]]){
        K.hpoly(mat,RECT(s0,edge+offset-width/2,s1,edge+offset+width/2),Y2+.012,true);
      }
    }
    for(const s of[-7,2.5,12,21.5,31,145]){
      // Inset floor plates, pier rebates and flush floor index signs.
      trim(s,27.2,.79,.79,Y2,.167,smokeTrim);
      trim(s,27.2,.805,.805,Y2+.164,.022,0xaa9579);
      trim(s,27.2,.841,.841,8.314,.139,0x5d6060);
      for(const yy of[6.16,7.318])trim(s,27.2,.762,.762,yy,.012,0xb9b6a9);
      lsign('2층',s,26.794,6.87,.464,.239,'W',{bg:'#253239',fg:'#f7f2eb',pxPerM:140,box:.024});
    }
    // Back-of-house service spine at the south end. Recesses frame the actual
    // unbroken brick wall, leaving the east corridor and all landings clear.
    for(let t=1.4;t<34;t+=4.62){
      trim(155.36,t,.165,.46,Y2,3.366,0x9f8978);
      trim(155.316,t,.221,.54,Y2,.154,0x464847);
      trim(155.33,t,.207,.57,8.228,.196,0xc7bca9);
      trim(155.236,t,.086,.22,7.328,.58,0x554536);
      trim(155.182,t,.034,.145,7.364,.508,aisleGlow);
      trim(153.262,t,4.333,.234,8.321,.165,0x817d72);
    }
    trim(155.362,16.3,.151,35.157,Y2,.126,0x424346);
    trim(155.296,16.3,.215,35.157,8.277,.151,0x58534e);
    trim(155.226,16.3,.095,35.157,8.245,.045,aisleGlow);
    // The northern service slab has no public lift stop at this height.
    // Wrap the blind shaft in fluted metal, with no implied door or tenant.
    function returnWall(a,b,y,h){
      const count=Math.ceil((b-a)/4.437),pitch=(b-a)/count;
      const line=s=>localT(T(11))+(s-localS(T(11)))*(localT(T(12))-localT(T(11)))/(localS(T(12))-localS(T(11)));
      for(let i=0;i<count;i++){
        const s=a+(i+.5)*pitch,t=line(s)-.397;
        trim(s,t,pitch,.131,y,h,{tex:'ccPierGranite',color:0xfaf7f0,scale:[1.312,1.165]});
        trim(s,t-.077,pitch,.091,y,.191,smokeTrim);
        trim(s,t-.154,pitch,.248,y+h-.257,.221,0x68615c);
        trim(s,t-.257,pitch-.21,.075,y+h-.276,.027,aisleGlow);
        trim(s-pitch/2+.059,t-.073,.111,.122,y+.183,h-.374,0x928771);
        if(i%3===1){
          trim(s,t-.086,pitch*.761,.193,y+.349,h-.883,'ccBoothSlats');
          trim(s,t-.208,pitch*.651,.093,y+.497,h-1.228,0x4d504f);
          for(let k=0;k<9;k++)trim(s,t-.257,pitch*.657,.04,y+.578+k*(h-1.462)/8,.041,0xa6a39c);
        }
      }
    }
    returnWall(-17.78,38.994,Y2,3.568);
    returnWall(138.74,150.638,Y2,3.568);
    returnWall(138.74,151.664,.036,4.558);
    // Side landing lighting and long flanking strips terminate short of the
    // parking stairs and the atrium. Keep the clear plates fully passable.
    for(let s=-16.21;s<39;s+=4.543){
      for(const t of[31.694,34.198]){
        trim(s,t,3.941,.251,8.431,.12,0x5f6160);
        trim(s,t,3.75,.159,8.421,.031,aisleGlow);
      }
      trim(s,34.411,.115,8.531,8.457,.132,0x817f79);
    }
    for(const s of[-10.81,-.837,9.113,19.044,28.922,37.553]){
      lbox(s,33.553,.761,.761,Y2,3.47,pierStone);
      trim(s,33.553,.798,.798,Y2,.137,smokeTrim);
      trim(s,33.553,.921,.921,8.339,.19,smokeTrim);
      trim(s,33.553,.878,.878,8.328,.032,aisleGlow);
    }
    for(const side of[-1,1]){
      trim(14.5+side*1.133,36.7,.101,2.329,Y2,3.517,'ccBoothSlats');
      trim(14.5,36.7+side*1.133,2.321,.103,Y2,3.517,'ccBoothSlats');
    }
    trim(14.5,36.7,2.387,2.387,Y2,.16,smokeTrim);
    trim(14.5,36.7,2.418,2.418,8.31,.227,0x4e4844);
    trim(14.5,36.7,2.399,2.399,8.282,.031,aisleGlow);
    // Separate the two physical upper plates from the tall 1F atrium volume.
    for(const [a,b,t,label]of[[-17.82,61.43,23.02,'북측'],[138.57,150.94,23.02,'남측'],[3.06,38.94,21.41,'북측']]){
      const far=t<22?23.02:38.16;
      lzone(a,t,b,far,{name:'호남선 '+label+' 발코니',floor:'2F',sub:'대합실 위층',priority:4,y0:4.833,y1:8.496});
    }
  }
  // Round19 CC-C3: HgbY_flKpMI_16 is the low, white boarding corridor.
  // The existing gallery stays at 5 m. Its soffit/white face is visible below
  // the rail; the corridor ceiling stops short so the glass is not buried.
  const gate4Ceiling=RECT(3,6.2,39,19.9);
  K.hpoly(0xf4f3ef,RECT(3,6.2,39,15.657),5.7,false);K.phys.addCeiling(gate4Ceiling,5.7,{});
  K.slab(RECT(3,21.4,39,23.1),Y2,{mat:M.f2Floor,under:0xf3f1e9,thick:.24});
  lbox(21,21.36,36,.22,4.2,.8,0xf5f2e9,{solid:false});
  hallRail(3,21.36,39,21.36,Y2);
  // Audit R106/R251: the 1M strip south of the gate-4 gallery also overlooks the concourse.
  hallRail(39,21.36,39,23,Y2);hallRail(39,23,61.5,23,Y2);hallRail(61.5,23,61.5,38.7,Y2);
  K.texture('ccGate4BuffBrick',256,128,(g,w,h)=>{
    g.fillStyle='#d5b28b';g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<7;col++){
      const x=col*43+(row%2)*21.5,y=row*16;
      g.fillStyle=['#d0ad88','#d9b790','#cba780'][(row+col+7)%3];g.fillRect(x+1,y+1,41,14);
      g.strokeStyle='#e4d6be';g.lineWidth=1;g.strokeRect(x,y,43,16);
    }
  },[1.5,.75]);
  hallFurnish(RECT(2,6,41,25),()=>{
    for(let ss=4.25;ss<39;ss+=2.5)for(let tt=7.4;tt<15.6;tt+=2.5){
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
  const hallFloorClear=(s,t)=>!H.f1.some(h=>K.pointInPoly(...P(s,t),h));
  // Cut inlay strips around the actual stair apertures. Merge adjacent clear
  // intervals rather than giving every half-metre tile six invisible box faces.
  function floorRuns(axis,from,to,center,half,draw){
    const point=(along,cross)=>axis==='s'?[along,center+cross]:[center+cross,along];
    let start=null;
    for(let a=from;a<to-.001;a+=.5){
      const b=Math.min(a+.5,to);
      const clear=[-half,half,0].every(d=>hallFloorClear(...point(a,d))&&hallFloorClear(...point(b,d)));
      if(clear&&start===null)start=a;
      if(start!==null&&(!clear||b>=to)){
        const end=clear?b:a;
        draw(start,end,(d,e)=>[point(start,d),point(end,d),point(end,e),point(start,e)].map(q=>P(...q)));
        start=null;
      }
    }
  }
  for(const t of[10.65,22.1])floorRuns('s',-10,149,t,.2,(_,__,strip)=>K.hpoly(0x3d3a36,strip(-.2,.2),.014,true));
  for(let s=-6;s<149;s+=12)floorRuns('t',6,28,s,.2,(_,__,strip)=>K.hpoly(0x3d3a36,strip(-.2,.2),.015,true));
  for(let s=6;s<149;s+=12){
    const t=24.7;
    if([[s-1.65,t],[s+1.65,t],[s,t-1.65],[s,t+1.65]].every(q=>hallFloorClear(...q))){
      K.hpoly(0x303a39,[P(s-1.65,t),P(s,t-1.65),P(s+1.65,t),P(s,t+1.65)],.018,true);
      K.hpoly(0xefeee6,[P(s-1.18,t),P(s,t-1.18),P(s+1.18,t),P(s,t+1.18)],.020,true);
    }
  }
  K.texture('ccGuideTiles',128,128,(g,w,h)=>{
    g.fillStyle='#d6a547';g.fillRect(0,0,w,h);g.fillStyle='#a27836';
    g.fillRect(0,0,w,3);g.fillRect(0,0,3,h);
    g.fillStyle='#efbd61';g.fillRect(3,3,w,2);g.fillRect(3,3,2,h);
  },[.42,.42]);
  function tactile(axis,a,b,c){
    floorRuns(axis,a,b,c,.213,(from,to,strip)=>{
      K.hpoly('ccGuideTiles',strip(-.21,.21),.055,true,[],R);
      for(const d of[-.15,-.05,.05,.15]){
        const mid=(from+to)*.5,w=to-from;
        if(axis==='s')trim(mid,c+d,w,.034,.055,.009,0xf1be60);
        else trim(c+d,mid,.034,w,.055,.009,0xf1be60);
      }
    });
  }
  tactile('s',-7,149,11.6);
  for(const {s,p}of bays)if([1,11,13].includes(p)){
    tactile('t',6.32,11.39,s);
    for(const t of[6.53,11.6]){
      trim(s,t,.423,.423,.059,.009,0xe5ad49);
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)lcyl(s+.079*i,t+.079*j,.068,.024,.008,0xf1c86a,{solid:false,seg:6});
    }
  }
  for(const s of[21,124])tactile('t',28.1,37.5,s);
  hallFurnish(RECT(-20,8,146,26.4),concoursePeople);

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
  // This freestanding bar faces the foot of the JAJU belts (walk 1304).
  // The global warp for the perimeter shops put its counter across the
  // lounge up escalator. Register the island in the court frame instead.
  const kiboPoint=(px,py)=>courtP(-3.85+(py-400)*.067,11.9+(px-1630)*.115);
  const kiboRect=(a,b,c,d)=>[kiboPoint(a,b),kiboPoint(c,b),kiboPoint(c,d),kiboPoint(a,d)];
  const hosRect=cell=>cell.name==='키보 아츠아츠'?kiboRect:HRect;
  // Register the customer side before streaming the furniture, for map search too.
  const orderPoint=(shop,[x,z],y,yaw)=>K.interact({shop,x,y,z,yaw,floor:'B1',r:1.48,label:shop+' · 주문'});
  // House food hall. Work in metres normal to the counter edge to keep
  // furniture and dishes in register through the non-affine guide fit.
  const diningTrim={color:0xb99359,gloss:.67},darkTrim={color:0x593d2a,gloss:.43};
  const cooktop={color:0x343337,gloss:.58},steelPanel={color:0xb2b0aa,gloss:.61};
  const sycamore={tex:'wood',color:0xecc489,gloss:.34,scale:[3.15,.75]};
  const counterStone={tex:'marble',color:0xeadaaf,gloss:.42,scale:[2.43,1.86]};
  const houseOak={tex:'wood',color:0x633b27,gloss:.36};
  const linen={tex:'emit',color:0xffdda0},reading={tex:'emit',color:0xffe6b9};
  const jewel=K.texture('ccHouseWelt',256,256,(g,w,h)=>{
    const r=K.rand(46138);
    g.fillStyle='#d7d0c7';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=4){
      g.fillStyle=x%8?'#c9c4bd':'#eee9e4';g.fillRect(x,0,1,h);
    }
    for(let y=0;y<h;y+=3){
      g.fillStyle=y%6?'#ffffff37':'#3218112e';g.fillRect(0,y,w,1);
    }
    for(let i=0;i<4400;i++){
      g.fillStyle=i%2?'#31131530':'#fff9ef3f';g.fillRect(r()*w,r()*h,3*r(),.6);
    }
  },[.387,.387]);
  const fireTile=K.texture('ccHouseFireTile',384,384,(g,w,h)=>{
    const random=K.rand(39424);
    g.fillStyle='#685847';g.fillRect(0,0,w,h);
    for(let a=0;a<12;a++)for(let b=0;b<4;b++){
      const x=a*32,y=b*96,k=Math.floor(random()*22);
      const shine=g.createLinearGradient(x,y,x+39,y+31);
      shine.addColorStop(0,'#a99b85');
      shine.addColorStop(.217,'#ebe4d8');
      shine.addColorStop(.53,'rgb('+(193+k)+','+(186+k)+','+(177+k)+')');
      shine.addColorStop(1,'#bdb4a6');
      g.fillStyle=shine;g.fillRect(x+1,y+1,30.7,94.5);
      g.fillStyle='rgba(60,44,19,.17)';g.fillRect(x+31,y+6,1,85);
      for(let j=0;j<27;j++)g.fillRect(x+random()*31,y+random()*94,.72,.62);
    }
  },[1.031,1.031]);
  const mirrorPlane=K.texture('ccHouseReflector',512,256,(g,w,h)=>{
    const streak=g.createLinearGradient(0,0,198,283);
    for(const [t,v] of [[0,'#b69c78'],[.31,'#eed7b0'],[.44,'#a78a6b'],[.62,'#857764'],[.86,'#dcc7a7'],[1,'#d3b991']])streak.addColorStop(t,v);
    g.fillStyle=streak;g.fillRect(0,0,w,h);
    for(let i=0;i<13;i++){
      const y=i*18;
      g.fillStyle='rgba(101,69,46,.12)';g.fillRect(0,y,w,i%3+1);
    }
  },[2.281,1.151]);
  const mirrored={tex:mirrorPlane,gloss:.717};
  const counterStaff=[0xe6d9be,0xe7e4d7,0xf0ece1,0x323331,0xc9b99e];
  const counterGuests=[0x957063,0x5c5851,0x21354a,0xb7a891,0x8d9a9e,0x405553,0xe3d7c5,0x845857,0x2c3033,0x839077];
  function diningBench(cell,f,rot,base,service=tableService(K,cell.name,base,facadeGround)){
    const stock=[];
    const frame=(x,z,a=0)=>{
      const q=f.at(x,z);
      return arcadeFrame(K,q.x,q.z,base,rot+a);
    };
    const pos=(x,z)=>{const p=f.at(x,z);return [p.x,p.z];};
    const tube=(a,b,d,m)=>entryTubeWorld(f.xyz(...a),f.xyz(...b),d,m);
    const cylinder=(x,z,y,r,h,m)=>stock.push([...f.xyz(x,z,y),r,h,m]);
    function cook(x,z,index,a=0){
      const q=pos(x,z);
      if(b1Reserved(...q,.34))return;
      K.person(q[0],base+.032,q[1],{rotY:rot+a,h:1.62+(index%4)*.048,
        shirt:counterStaff[index%counterStaff.length],pants:0x333339,browse:false});
    }
    function stool(x,z,angle,index,tint,occupied,seat=.667){
      // The open side and the foot rail both face the chef. Leave room
      // behind the cushioned seat for the pelvis and upper arms.
      const c=frame(x,z,angle),{box,disk}=c;
      const panel={tex:jewel,color:tint,gloss:.22};
      for(const a of [-1,1])for(const b of [-1,1]){
        const u=a*.187,v=b*.166;
        entryTubeWorld(c.xyz(u,v,.039),c.xyz(u*.842,v*.831,seat-.062),.039,houseOak);
        disk(u,v,.031,.023,.051,diningTrim,8);
      }
      for(const b of [-1,1]){
        box(.169*b,0,seat-.126,.043,.363,.048,houseOak);
        box(.169*b,0,seat-.411,.026,.354,.024,diningTrim);
      }
      box(0,-.163,seat-.411,.374,.034,.032,diningTrim);
      disk(0,0,seat-.114,.236,.052,houseOak,14);
      disk(0,0,seat-.065,.231,.073,panel,16);
      for(let i=0;i<7;i++){
        const q=(i-3)*.347;
        const b=c.at(.267*Math.sin(q),.268*Math.cos(q));
        const piece=arcadeFrame(K,b.x,b.z,base,rot+angle+q);
        const top=seat+.309-.059*Math.abs(i-3)/3;
        piece.box(0,.003,seat+.103,.101,.041,top-seat-.103,houseOak);
        piece.box(0,-.022,seat+.114,.093,.034,top-seat-.128,panel);
        piece.box(0,.002,top,.1,.048,.016,houseOak);
        if(i===1||i===5)piece.box(0,.001,seat-.086,.041,.038,.231,darkTrim);
      }
      if(occupied){
        const p=c.at(0,.002);
        K.person(p.x,base+seat-.444,p.z,{sit:true,rotY:rot+angle+PI+(index%5-2)*.052,
          h:1.56+((index*17)%27)*.009,shirt:counterGuests[(index*7+cell.name.length)%counterGuests.length]});
      }
    }
    function place(x,z,angle,j,height=1.015){
      service.setting(pos(x,z),base+height,rot+angle,j);
    }
    function line(x,z,w,h=1.015,top=counterStone,timber=houseOak){
      f.box(x,z,.032,w-.172,.538,.121,darkTrim);
      f.box(x,z,.151,w-.112,.612,h-.223,timber,true);
      f.box(x,z+.307,.163,w-.132,.029,.019,diningTrim);
      const bays=Math.ceil(w/.598);
      for(let j=1;j<bays;j++)f.box(x+w*(j/bays-.5),z+.31,.19,.016,.024,h-.309,darkTrim);
      f.box(x,z+.317,h-.117,w-.08,.02,.031,linen);
      f.box(x,z,h-.073,w,.781,.074,top);
      f.box(x,z+.392,h-.056,w-.023,.024,.013,diningTrim);
    }
    function pass(x,z,w,h=.883,mat=steelPanel){
      const n=Math.max(2,Math.round(w/.634));
      f.box(x,z,.037,w-.151,.499,.146,cooktop);
      f.box(x,z,.178,w-.037,.592,h-.197,mat,true);
      f.box(x,z,h-.046,w,.676,.046,steelPanel);
      for(let j=0;j<n;j++){
        const u=x+w*((j+.5)/n-.5);
        f.box(u,z+.295,.199,w/n-.015,.034,h-.291,mat);
        f.box(u,z+.319,h-.217,.174,.022,.025,cooktop);
        f.box(u,z+.339,h-.21,.148,.025,.015,diningTrim);
      }
    }
    function bowls(x,z,y,k){
      for(let n=0;n<k;n++){
        cylinder(x,z,y+.036*n,.082,.033,0xf4ead5);
        cylinder(x,z,y+.036*n+.03,.092,.008,0xd9c9ad);
      }
    }
    function sake(x,z,y,n,colour){
      for(let i=0;i<n;i++){
        const u=x+.124*i,t=.17+(i*43%11)*.007;
        const glass=colour||[0x384037,0x634324,0x5d6c63,0x394445,0x817038][i%5];
        cylinder(u,z,y,.042,t,glass);
        cylinder(u,z,y+t,.031,.029,glass);
        cylinder(u,z,y+t+.029,.017,.073,glass);
        cylinder(u,z,y+t+.102,.019,.026,i%2?0xc6984a:0xe0d3b0);
        cylinder(u,z,y+.044,.044,.083,[0xd2cfbd,0xb74631,0xebe2c0,0x293e47][i%4]);
      }
    }
    function screen(x,z,w,h,y=.11,material='glass'){
      f.box(x,z,y,w,.034,h,material);
      for(const m of [-1,1])f.box(x+m*(w*.5-.026),z,y,.053,.091,h,darkTrim);
      for(const u of [y,y+.586*h,y+h-.041])f.box(x,z,u,w,.063,.052,diningTrim);
    }
    function finish(){
      service.finish();
      if(stock.length)K.stockCylinders(cell.name+' · 식기와 병',stock);
    }
    return {f,frame,pos,tube,cylinder,cook,stool,place,line,pass,bowls,sake,screen,finish};
  }


  // Adapt the operator plan to the elbow beside Kim Susa. The east side
  // folds 2.47 m before the back wall at guide row 563. A shorter return
  // keeps all three seats in front of it instead of one against the wall.
  function houseDiningPlan(cell,base,rot,mid){
    const orders=[];
    const sushi=cell.name==='김수사';
    const kitchen=cell.name==='미도한우함박'?'griddle':cell.name==='혼'?'pot':'korean';
    // Leave a 1.24 m setback around the actual end of the escalator.
    const inset=kitchen==='pot'?1.24:0;
    const f=arcadeFrame(K,mid[0]-inset*Math.sin(rot),mid[1]-inset*Math.cos(rot),base,rot);
    const data=sushi?[10,0,.779]:kitchen==='korean'?[7,-1.847,.764]:kitchen==='griddle'?[4,-.683,.807]:[5,0,.772];
    const [count,axis,step]=data;
    const guests=Array.from({length:count},(_,j)=>{
      const x=axis+(j-(count-1)*.5)*step;
      const free=(j+count)%3===1||j===Math.floor(count*.5);
      if(free)orders.push(x);
      return {j,x,free};
    });
    for(const x of orders.sort((a,b)=>Math.abs(a-axis)-Math.abs(b-axis))){
      const p=f.at(x,.209);
      orderPoint(cell.name,[p.x,p.z],base,rot);
    }
    return {base,rot,f,axis,guests,kitchen,sushi,inset};
  }

  function sushiBar(cell,dining){
    const {f,base,rot,guests}=dining,{box,disk}=f;
    const {frame,pos,tube,cook,stool,place,pass,bowls,sake,finish}=diningBench(cell,f,rot,base);
    const back={tex:fireTile,color:0xe0cfb6,gloss:.398};
    // One U-shaped cut of pale timber. An offset inner radius maintains
    // a constant top width through both curved corners.
    function bar(extra,y,t,mat,solid=false){
      const points=[],bend=(side,outer,from,to)=>{
        const radius=outer?.991+extra:.219-extra;
        for(let i=0;i<=8;i++){
          const a=from+(to-from)*i/8;
          points.push([side*(3.508+radius*Math.sin(a)),-2.172+radius*Math.cos(a)]);
        }
      };
      const edge=4.499+extra,inside=3.727-extra;
      points.push([-edge,-3.371]);bend(-1,true,PI/2,0);bend(1,true,0,PI/2);
      points.push([edge,-4.558],[inside,-4.558]);bend(1,false,PI/2,0);bend(-1,false,0,PI/2);
      points.push([-inside,-3.371]);
      K.prism(points.map(p=>pos(...p)),base+y,base+y+t,{mat,solid,walkTop:false});
    }
    bar(-.111,.036,.124,darkTrim);
    bar(-.069,.159,.736,'ccHosHoney',true);
    bar(-.061,.214,.023,diningTrim);
    bar(-.046,.894,.049,linen);
    bar(.016,.939,.077,sycamore);
    for(const m of [-1,1]){
      tube([m*3.479,-1.019,.273],[m*3.479,-1.259,.273],.038,diningTrim);
      for(let j=0;j<14;j++)box(m*(.126+j*.249),-1.223,.254,.02,.048,.583,sycamore);
    }
    for(const x of [-2.312,-.1,2.193])tube([x,-1.019,.273],[x,-1.257,.273],.037,diningTrim);
    tube([-3.525,-1.019,.273],[3.525,-1.019,.273],.043,diningTrim);
    // Seat backs and knees face the curved bar on all three sides.
    for(const {j,x,free} of guests){
      stool(x,-.663,j===2?.069:0,j,0xb14e39,!free);
      if(!free||j===3)place(x,-1.511,0,j,1.016);
    }
    for(const m of [-1,1])for(let j=0;j<3;j++){
      const z=m<0?-1.653-j*.679:-2.131-j*.915;
      stool(m*4.964,z,m*PI/2,10+j+(m>0?3:0),0x994632,(j===0)!==(m>0)||j===1);
      place(m*4.126,z,m*PI/2,10+j,1.016);
    }
    // Black tile service rail, refrigerated ingredient case and three
    // timber boards. Dishes come from the same model set as ordering.
    pass(0,-2.246,6.243,.871,steelPanel);
    for(let j=0;j<3;j++){
      const x=(j-1)*2.066;
      box(x,-2.263,.872,1.843,.571,.052,sycamore);
      for(const m of [-1,1])box(x+.811*m,-2.547,.926,.073,.089,.134,houseOak);
      const q=pos(x+.131,-2.136);
      K.dome({x:q[0],z:q[1],y:base+.922,rx:.147,ry:.038,rz:.082,mat:0x414440,seg:10,rings:4});
      bowls(x-.572,-2.216,.925,3+j%2);
      cook(x-.27,-2.948,j,j===0?.196:j===1?-.165:.033);
    }
    const ingredients=[];
    for(const side of [-1,1]){
      const x=side*1.375;
      box(x,-1.902,1.016,2.113,.326,.036,steelPanel);
      for(const m of [-1,1]){
        box(x+1.019*m,-1.916,1.052,.047,.301,.194,steelPanel);
        box(x,-1.919+.137*m,1.052,2.006,.021,.173,'glass');
      }
      box(x,-1.916,1.223,2.111,.328,.026,'glass');
      box(x,-1.923,1.245,2.122,.031,.016,diningTrim);
      for(let j=0;j<10;j++){
        const c=x-.892+.197*j;
        box(c,-1.91,1.053,.18,.222,.023,0xe5dfc6);
        ingredients.push([...f.xyz(c,-1.909,1.108),[0xe1ac7b,0xe38d78,0xb74736,0x687d44,0xf4d4a3][(j+(side+1))%5]]);
      }
    }
    K.stockEllipsoids('김수사 · 냉장 쇼케이스',{rx:.072,ry:.037,rz:.065,seg:8,rings:4},ingredients);
    // Rear preparation line, textured tiles and lacquer-backed shelves.
    box(.488,-5.427,.031,7.972,.164,3.431,back);
    pass(.449,-4.976,7.844,.917,sycamore);
    for(const x of [-2.332,.307,2.946]){
      box(x,-5.327,1.182,2.264,.075,1.534,houseOak);
      for(const m of [-1,1])box(x+1.139*m,-5.183,1.168,.053,.346,1.581,sycamore);
      for(const y of [1.182,1.682,2.181,2.683]){
        box(x,-5.171,y,2.261,.341,.044,sycamore);
        box(x,-5.036,y-.028,2.211,.032,.026,reading);
      }
      for(let j=0;j<3;j++){
        const y=1.226+j*.499;
        if(x<0||j===1)sake(x-.868,-5.19,y,j===2?14:11);
        else for(let k=0;k<7;k++)bowls(x-.85+.285*k,-5.18,y,4+(j+k)%3);
      }
    }
    // Freestanding glass-topped welcome chest moved away from the
    // nearest dining stool and fitted against the right pier.
    box(5.791,-1.11,.039,.669,1.543,.854,'ccHosHoney',true);
    box(5.791,-1.11,.893,.717,1.579,.041,sycamore);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const z=-1.594+i*.487,y=.089+j*.247;
      box(5.448,z,y,.054,.461,.226,houseOak);
      disk(5.393,z,y+.107,.032,.026,diningTrim,8);
    }
    for(const m of [-1,1])box(5.791,-1.11+m*.761,.934,.676,.022,.253,'glass');
    box(5.791,-1.11,1.183,.704,1.563,.023,'glass');
    for(const m of [-1,1])box(5.791+.323*m,-1.11,.934,.022,1.512,.253,'glass');
    for(let j=0;j<5;j++)bowls(5.761,-1.682+.282*j,.935,2);
    // Pale frosted fins carry the vertical sign and mask the kitchen.
    for(const m of [-1,1]){
      const x=m*5.702,z=m<0?-1.649:-3.566;
      box(x,z,.033,.117,m<0?2.761:3.303,3.092,houseOak,true);
      box(x-m*.071,z,.761,.042,m<0?2.687:3.127,2.274,0xd8c9b0);
      const n=m<0?13:15;
      for(let k=0;k<n;k++)box(x-m*.103,z+(k-(n-1)/2)*.211,.774,.056,.023,2.235,diningTrim);
    }
    box(-5.696,-.209,.037,.558,.211,3.162,'ccHosHoney',true);
    box(-5.696,-.087,.592,.428,.067,2.415,darkTrim);
    for(const [j,t] of [...'SUSHI BAR'].entries()){
      if(t!==' ')f.sign(t,-5.696,-.035,2.788-.239*j,.221,.191,'#ffedc9',{bold:true,glow:true});
    }
    // Reflective ceiling cassettes follow the cooking line, with the
    // fascia held behind the lounge boundary and no cap on the atrium.
    box(0,-2.831,3.149,11.991,5.722,.255,darkTrim);
    for(let j=0;j<7;j++)for(let k=0;k<4;k++){
      const x=(j-3)*1.628,z=-.689-1.341*k;
      box(x,z,3.118,1.595,1.316,.043,mirrored);
      if(k!==1||j%2){
        disk(x,z,3.074,.089,.059,darkTrim,12);
        disk(x,z,3.059,.066,.019,reading,12);
      }
    }
    for(const m of [-1,1])box(m*5.817,-2.83,3.082,.066,5.514,.079,linen);
    for(const z of [-.099,-5.478])box(0,z,3.062,11.624,.082,.112,linen);
    box(0,.021,3.144,11.952,.047,.131,sycamore);
    box(0,.063,3.281,11.974,.062,.027,diningTrim);
    box(0,.089,3.133,2.366,.108,.426,houseOak);
    f.sign(cell.name,0,.154,3.357,1.289,.288,'#ffdfab',{bold:true});
    finish();
  }


  // This kitchen is truncated by both incline lanes. Align the tiled
  // rear wall and griddle to the real court rather than the rectangular
  // extent of the dining guide. Keep the entire passenger void clear.
  function midoPass(dining,fire){
    const {f,base}=dining;
    const d=arcadeFrame(K,...courtP(6.766,12.702),base,courtR-PI/2);
    const {box,disk}=d;
    box(0,0,.038,4.844,.139,3.394,fire,true);
    f.box(1.466,-7.332,.038,1.699,.134,3.394,fire,true);
    for(let j=0;j<7;j++)box((j-3)*.707,-.081,.169,.026,.037,3.133,diningTrim);
    for(const y of [.254,2.953])box(0,-.089,y,4.758,.048,.042,diningTrim);
    for(const x of [-1.504,1.498]){
      box(x,-.104,1.682,.164,.085,.493,houseOak);
      box(x,-.151,1.747,.103,.033,.363,linen);
    }
    box(.237,.442,.058,3.53,.562,.163,darkTrim);
    box(.237,.442,.194,3.616,.599,.676,steelPanel,true);
    box(.237,.442,.862,3.747,.742,.048,steelPanel);
    box(.237,.429,2.213,3.773,.762,.284,steelPanel);
    box(.237,.817,2.239,3.756,.042,.048,diningTrim);
    box(.237,.713,2.186,3.667,.059,.032,reading);
    for(const x of [-.679,1.153]){
      box(x,.446,2.496,1.133,.547,.751,steelPanel);
      for(let j=0;j<5;j++)box(x,.713,2.566+.096*j,.924,.041,.023,cooktop);
    }
    const pucks=[];
    for(const x of [-.865,.237,1.339]){
      box(x,.448,.907,.917,.481,.038,cooktop);
      for(const m of [-1,1]){
        disk(x+.178*m,.446,.944,.163,.027,0x282923,12);
        pucks.push([...d.xyz(x+.178*m,.448,1.009),m>0?0x884225:0x8d4e31]);
      }
      box(x,.749,.333,.973,.053,.447,cooktop);
      box(x,.786,.387,.889,.038,.352,steelPanel);
      box(x,.821,.627,.676,.043,.039,darkTrim);
    }
    K.stockEllipsoids('미도한우함박 · 철판 위 함박',{rx:.117,ry:.039,rz:.094,seg:10,rings:4},pucks);
    // The complete soffit and each individual inset cassette share the
    // diagonal cut. Insets that survive the cut keep their downlights.
    const limit=([x,z])=>(x-4)*courtB-(z-137)*courtA-12.732;
    const panel=(x,z,w,d,y,h,mat)=>{
      const pp=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
        const q=f.at(x+u*w*.5,z+v*d*.5);return [q.x,q.z];
      });
      const shape=clipHalf(pp,limit);
      if(shape.length>2)K.prism(shape,base+y,base+y+h,{mat,solid:false});
    };
    panel(0,-3.824,4.811,7.397,3.188,.217,0x543226);
    for(let j=-1;j<=1;j++)for(let k=0;k<5;k++){
      const x=j*1.591,z=-.839-k*1.479,q=f.at(x,z);
      panel(x,z,1.514,1.408,3.136,.057,houseOak);
      if(k%2===0&&limit([q.x,q.z])<-.15){
        f.disk(x,z,3.069,.089,.073,cooktop,10);
        f.disk(x,z,3.062,.068,.013,reading,10);
      }
    }
  }


  // Three separate tenants on the east side. Each shop keeps its own
  // hood and service line, the long one also has a screened dining room.
  function eastKitchen(cell,dining){
    const {f,base,rot,axis,kitchen,guests,inset}=dining,{box,disk}=f;
    const {frame,pos,tube,cook,stool,place,line,pass,bowls,sake,screen,finish}=diningBench(cell,f,rot,base);
    const iron=kitchen==='griddle',pot=kitchen==='pot',room=kitchen==='korean';
    const w=room?10.626:pot?4.831:4.937;
    const span=room?5.637:pot?3.912:3.238;
    const upper=room?0x323e3a:pot?0x714c34:0x543226;
    const textile=room?0x335c55:pot?0xbe7846:0x79422e;
    const fire={tex:fireTile,color:room?0x9ab5a1:pot?0xa1846a:0xe7dfce,gloss:.36};
    if(iron)midoPass(dining,fire);
    else{
      // Glazed rear panels above a steel-lined pass.
      box(0,-7.332+inset,.033,w-.183,.134,3.421,fire,true);
      box(0,-7.15+inset,.051,w-.357,.286,.847,upper);
      for(let j=0;j<3;j++){
        const x=axis+(j-1)*span*.289;
        box(x,-7.18+inset,1.236,span*.27,.16,1.397,darkTrim);
        box(x,-7.084+inset,1.292,span*.27-.085,.037,1.288,houseOak);
        for(const y of [1.318,1.751,2.197,2.59]){
          box(x,-6.931+inset,y,span*.309,.341,.034,sycamore);
          box(x,-6.781+inset,y-.032,span*.278,.031,.025,linen);
        }
        for(let k=0;k<3;k++){
          if(j===k)sake(x-.12*Math.floor(span*.728),-6.962+inset,1.357+k*.437,Math.floor(span*1.932));
          else for(const m of [-1,0,1])bowls(x+m*.233,-6.951+inset,1.359+k*.437,4+(j+k+m+5)%4);
        }
      }
      // The kitchen island and extraction unit fit the tenant width, not
      // the much longer shared cell on the opposite side of the passage.
      pass(axis,-4.199,span+.144,.882,houseOak);
      box(axis,-4.157,2.23,span+.231,.961,.307,darkTrim);
      box(axis,-4.156,2.162,span+.229,.933,.101,cooktop);
      box(axis,-3.666,2.245,span+.242,.049,.039,diningTrim);
      box(axis,-3.812,2.147,span-.311,.061,.019,reading);
      for(const d of [-1,1]){
        box(axis+span*.242*d,-4.188,2.533,.861,.624,.827,steelPanel);
        for(let j=0;j<4;j++)box(axis+span*.242*d,-3.864,2.614+.092*j,.714,.027,.022,cooktop);
      }
      const stations=room?4:3;
      for(let j=0;j<stations;j++){
        const u=axis+span*((j+.5)/stations-.5);
        box(u,-4.195,.883,span/stations-.099,.441,.038,cooktop);
        disk(u,-4.191,.92,.198,.183,room?0x443c38:steelPanel,14);
        disk(u,-4.191,1.094,.202,.021,diningTrim,14);
        disk(u,-4.191,1.119,.18,.011,pot?0x925635:0xc6aa81,12);
        for(const m of [-1,1])box(u+.221*m,-4.191,1.031,.078,.067,.029,cooktop);
      }
      // Fascia, individually framed ceiling panels, hidden perimeter strip.
      box(0,-3.827+inset,3.186,w-.071,7.401,.219,upper);
      const n=room?6:3;
      for(let j=0;j<n;j++)for(let m=0;m<5;m++){
        const x=w*((j+.5)/n-.5),z=inset-.821-1.473*m;
        box(x,z,3.129,w/n-.085,1.398,.062,pot?mirrored:0xd9ccac);
        if(m%2===0){
          disk(x,z,3.07,.079,.062,cooktop,10);
          disk(x,z,3.067,.06,.023,reading,10);
        }
      }
    }
    // Shift shoulder lines and working heights for a pair sharing a pass.
    cook(axis-span*.231,-3.043,iron?1:2,.228);
    cook(axis+span*.218,-2.737,pot?1:3,pot?-.16:-.354);
    if(room)cook(axis-.521,-5.738,0,PI-.09);
    line(axis,-1.557,span,1.015,pot?sycamore:counterStone,room?upper:houseOak);
    if(iron){
      screen(axis,-1.962,span-.128,.577,1.081);
      box(axis,-2.001,1.011,span-.077,.132,.079,darkTrim);
      for(let j=0;j<3;j++)bowls(axis+(j-1)*.833,-1.862,1.017,2);
    }
    for(const {x,free,j} of guests){
      stool(x,-.633,(j%3-1)*.043,j+5,textile,!free);
      if(!free||j===0)place(x,-1.487,0,j);
      if(pot){
        disk(x,-1.813,1.016,.118,.021,cooktop,12);
        disk(x,-1.813,1.038,.078,.012,diningTrim,12);
      }
    }
    tube([axis-span*.478,-.997,.257],[axis+span*.478,-.997,.257],.041,diningTrim);
    for(const n of [-1,0,1])tube([axis+n*span*.436,-.997,.257],[axis+n*span*.436,-1.299,.257],.034,diningTrim);
    box(0,inset-.203,2.716,w-.122,.194,.707,upper);
    box(0,inset-.098,2.696,w-.137,.097,.048,diningTrim);
    box(0,inset-.096,3.375,w-.127,.107,.044,diningTrim);
    box(0,inset-.169,2.649,w-.14,.061,.067,linen);
    const label=iron?'MIDO HANWOO HAMBAK':cell.name;
    f.sign(label,axis,inset-.08,3.1,iron?3.106:room?2.356:.682,iron?.273:.348,'#ffe6bd',{bold:true});
    if(iron)f.sign('HAMBURGER STEAK',axis,inset-.067,2.854,1.659,.102,'#ffdd9c',{bold:true});
    for(const m of [-1,1]){
      const x=m*(w*.5-.137),shift=iron&&m>0?-1.24:0;
      box(x,shift-.221,.036,.19,.381,2.706,'ccHosHoney',true);
      box(x,shift-.042,.113,.137,.043,2.474,darkTrim);
      box(x,shift-.014,.129,.024,.036,2.442,diningTrim);
      box(x,shift-.211,2.596,.24,.408,.074,diningTrim);
      if(pot||shift<0){
        box(x,inset-.792+shift,2.632,.191,1.381,.154,upper);
        box(x,inset-.792+shift,2.607,.039,1.316,.029,linen);
      }
      if(pot||room){
        box(x,-2.998,.037,.131,5.312,.984,houseOak);
        box(x,-2.998,1.021,.083,5.264,1.891,'glass');
        for(let j=0;j<7;j++)box(x,-.418-.846*j,1.024,.133,.044,2.146,diningTrim);
      }
    }
    if(pot){
      // Set the ornamental return trim back as far as the posts too.
      for(const side of [-1,1]){
        const x=side*2.291;
        box(x,-.791,.669,.121,1.195,.098,houseOak);
        box(x,-.815,1.666,.137,.137,.39,diningTrim);
        box(x,-.803,1.729,.194,.211,.27,linen);
        box(x,-.802,1.686,.201,.226,.041,darkTrim);
      }
    }
    if(!room)return finish();
    // A four-top in a glazed private room. Keep a real opening right
    // of the screen so the inner table can be reached from the aisle.
    const centre=3.344;
    box(1.412,-3.938,.039,.141,6.843,2.931,upper,true);
    box(1.472,-3.938,.086,.084,6.753,.911,houseOak);
    for(let j=0;j<14;j++){
      const z=-.67-j*.472;
      box(1.493,z,1.082,.051,.383,1.719,fire);
      box(1.535,z,1.089,.021,.036,1.737,diningTrim);
    }
    screen(2.378,-2.067,1.901,2.827,.039);
    box(2.371,-2.048,.044,1.823,.078,.762,upper,true);
    for(let j=0;j<8;j++)box(1.585+j*.213,-2.016,.811,.014,.027,2.057,diningTrim);
    box(centre,-2.079,2.874,3.751,.118,.281,darkTrim);
    // Twin benches and walnut pedestal table.
    const table=frame(centre,-4.769);
    table.box(0,0,.042,.745,1.076,.089,darkTrim);
    table.box(0,0,.127,.399,.891,.581,houseOak);
    table.box(0,0,.701,1.227,1.876,.077,counterStone,true);
    for(const m of [-1,1]){
      const b=frame(centre+m*1.089,-4.769,m*PI/2);
      b.box(0,0,.046,1.933,.672,.323,houseOak,true);
      b.box(0,0,.367,1.984,.697,.111,{tex:jewel,color:0x275147});
      b.box(0,.302,.429,2.024,.119,.617,{tex:jewel,color:0x395c51});
      b.box(0,.298,1.041,2.035,.132,.046,diningTrim);
      for(let j=0;j<10;j++)b.box((j-4.5)*.198,.232,.537,.024,.027,.431,0x334f47);
      for(const sign of [-1,1]){
        const p=b.at(sign*.433,-.046);
        if(m!==sign||m<0)K.person(p.x,base+.047,p.z,{sit:true,h:1.622+.069*(sign+1),rotY:rot-m*PI/2+.074*sign,shirt:m===1?0x623e2e:sign<0?0xcbc1ac:0x40534e});
        place(centre+.321*m,-4.769-sign*m*.433,m*PI/2,sign===m?1:0,.778);
      }
    }
    for(const z of [-4.293,-5.303]){
      disk(centre,z,2.027,.014,1.174,diningTrim,8);
      disk(centre,z,1.933,.183,.196,linen,14);
      disk(centre,z,1.917,.199,.027,diningTrim,14);
      disk(centre,z,2.112,.192,.029,diningTrim,14);
    }
    finish();
  }


  // This side of the hall crosses the distorted Sweet Park–lounge seam.
  // Measure along the physical edge. Interior depth is not parallel to
  // the centre line on the guide, even for a rectangular plan cell.
  function counterFrame(base,wp,rot){
    const p=wp(0,0),q=wp(1,0),m=wp(.5,0);
    const edge=Math.atan2(p[1]-q[1],q[0]-p[0]);
    const angle=edge+(Math.cos(edge-rot)<0?PI:0);
    const f=arcadeFrame(K,...m,base,angle);
    return {f,base,rot:angle};
  }
  function eelPlan(cell,base,wp,rot){
    const room=cell.front==='N',layout=counterFrame(base,wp,rot),{f}=layout;
    const count=room?10:12,step=room?.817:.812,axis=room?-.396:-.355;
    const bar=room?-2.602:-1.578,entry=room?-1.033:.042;
    const guests=Array.from({length:count},(_,j)=>({j,x:axis+step*(j-(count-1)*.5),free:room?j%3===1:[1,4,6,10].includes(j)}));
    for(const {x} of guests.filter(p=>p.free).sort((a,b)=>Math.abs(a.x-axis)-Math.abs(b.x-axis))){
      const q=f.at(x,entry);
      orderPoint(cell.name,[q.x,q.z],base,layout.rot);
    }
    return {...layout,axis,room,bar,guests,entry};
  }

  function eelBar(cell,dining){
    const {f,base,rot,guests,bar,room,axis}=dining,{box,disk}=f;
    const {frame,tube,cylinder,cook,stool,place,line,pass,bowls,sake,screen,finish}=diningBench(cell,f,rot,base);
    const lacquer={tex:'wood',color:0x723b25,gloss:.49};
    const burnt={tex:fireTile,color:0x503932,gloss:.401},bronze={color:0xab8155,gloss:.62};
    const w=room?8.626:9.957,seat=bar+.947,end=room?-5.795:-3.287,skin=room?houseOak:burnt;
    // The southern cell always had a full-width solid guide line facing
    // the aisle. Keep the line and sill, but let people see the second bar
    // through individual panes. Entrance is via its existing west opening.
    if(room){
      const len=10.757;
      box(0,-.012,-.48,len,.124,1.224,houseOak,true);
      box(0,-.012,.743,len,.036,1.831,'glass');
      box(0,-.012,2.569,len,.136,1.151,burnt,true);
      for(const edge of [-1,1])box(edge*(len*.5-.121),0,.732,.228,.188,1.848,houseOak,true);
      box(0,.052,.16,len,.026,.548,burnt);
      for(let j=0;j<10;j++){
        const x=(j-4.5)*1.035;
        box(x,0,.688,.043,.113,1.939,houseOak);
        box(x,.059,.753,.019,.033,1.881,diningTrim);
      }
      for(const h of [.122,.689,.752,2.28,2.591,2.677])box(0,.013,h,len,.173,.047,diningTrim);
      box(0,.037,2.636,len,.146,.041,reading);
      // Two separate unlettered end lights flank the central portal post.
      for(const x of [-3.657,3.362]){
        box(x,.108,1.352,.209,.114,.863,bronze);
        box(x,.193,1.437,.191,.148,.671,reading);
      }
      // Sunk rear cabinets occupy the wedge beyond the shorter guide cell.
      // Their use and shape are inferred, no destination is added here.
      box(-1.417,-6.291,.039,9.399,.183,3.816,houseOak,true);
      box(-1.452,-6.109,.143,9.207,.264,.819,darkTrim);
      for(let j=0;j<6;j++){
        const x=-5.241+j*1.471;
        box(x,-6.185,1.021,1.392,.09,1.855,burnt);
        for(const y of [1.119,1.702,2.284,2.861]){
          box(x,-6.032,y,1.43,.336,.047,bronze);
          box(x,-5.903,y-.028,1.401,.038,.021,linen);
        }
        for(let q=0;q<3;q++){
          const h=1.166+.583*q;
          if((q+j)%3===2)sake(x-.536,-6.026,h,9);
          else{
            for(let k=0;k<5;k++){
              const z=-6.024,u=x-.491+k*.237;
              cylinder(u,z,h,.082,.143+q*.037,k%2?0xa45437:0x393633);
              cylinder(u,z,h+.141+q*.037,.088,.025,0xcea35d);
            }
          }
        }
      }
      // The regular rails continue round the exposed end but stop
      // short of the clear passage back to the Sweet Park stairs.
      for(const m of [-1,1]){
        const x=m<0?-5.164:3.724;
        box(x,-5.238,.038,.155,1.861,3.271,burnt,true);
        box(x,-4.312,.223,.223,.124,2.862,diningTrim);
      }
      pass(axis,-5.48,7.668,.899,lacquer);
      cook(-.687,-4.722,2,PI-.205);
    }else{
      box(axis,end,.039,9.629,.124,3.381,burnt,true);
      box(axis,end+.094,.131,9.566,.081,.774,houseOak);
      box(axis,end+.107,1.012,6.816,.093,1.386,steelPanel);
      pass(axis,end+.451,9.215,.922,steelPanel);
      // A low charcoal grille at the back of the display kitchen. The
      // food rests on skewers over slotted steel grates.
      const grill=[];
      for(let j=0;j<4;j++){
        const x=axis-2.392+1.561*j;
        box(x,-2.886,.925,1.363,.453,.052,cooktop);
        for(let k=0;k<6;k++){
          const u=x-.471+.187*k;
          box(u,-2.886,.973,.022,.46,.018,steelPanel);
          if(j===0||j===3){
            tube([u,-3.087,1.046],[u,-2.618,1.046],.012,sycamore);
            grill.push([...f.xyz(u,-2.891,1.05),k%2?0xa94827:0x843925]);
          }
        }
      }
      K.stockEllipsoids('키쿠카와 · 장어구이',{rx:.068,ry:.031,rz:.141,seg:8,rings:5},grill);
      for(let i=0;i<2;i++){
        const x=axis+(i?1:-1)*2.177;
        box(x,-2.976,1.927,3.918,.524,.212,steelPanel);
        box(x,-2.731,1.931,3.923,.054,.043,diningTrim);
        box(x,-2.956,2.132,2.499,.42,.873,steelPanel);
        for(let j=0;j<12;j++)box(x-1.159+j*.207,-2.734,2.226,.023,.055,.479,cooktop);
      }
      for(const m of [-1,1]){
        const x=axis+m*4.227;
        for(let j=0;j<4;j++){
          const y=1.142+.431*j;
          box(x,-3.036,y,1.036,.344,.033,houseOak);
          if(j%2)sake(x-.343,-2.986,y+.034,6);
          else for(const b of [-1,0,1])bowls(x+b*.24,-3.029,y+.034,4+j);
        }
      }
    }
    // Hinoki dining counter. Width and order positions follow the real
    // tangent. The old positions were on the opaque partition itself.
    line(axis,bar,w,1.015,sycamore,lacquer);
    for(const {x,j,free} of guests){
      stool(x,seat,(j%5-2)*.037,j,room?0x573929:0x92563c,!free,.657);
      if(!free||j===4)place(x,bar+.076,0,j);
      if(!free&&j%2===0){
        cylinder(x-.21,bar-.188,1.016,.046,.17,0x2c231d);
        cylinder(x-.21,bar-.188,1.181,.052,.027,0x9c2f22);
      }
    }
    const left=axis-w*.481,right=axis+w*.481;
    tube([left,bar+.541,.263],[right,bar+.541,.263],.047,diningTrim);
    for(let j=0;j<5;j++){
      const x=left+(right-left)*j/4;
      tube([x,bar+.541,.263],[x,bar+.27,.263],.037,diningTrim);
    }
    for(let j=0;j<3;j++){
      const x=axis+(j-1)*2.461;
      cook(x,bar-(room?.973:.658),room?4-j:j,j===0?.091:j===1?-.146:.191);
      if(room){
        box(x,bar-.296,1.015,1.13,.213,.167,lacquer);
        box(x,bar-.296,1.179,1.156,.242,.029,diningTrim);
        for(let i=0;i<4;i++)bowls(x-.36+.243*i,bar-.289,1.212,2);
      }
    }
    const depth=room?6.208:3.254;
    box(axis,-depth*.5,3.165,w+.364,depth,.206,skin);
    for(let j=0;j<16;j++)box(axis+(j-7.5)*(w+.196)/16,-depth*.5,3.09,.069,depth-.051,.108,sycamore);
    for(const m of [-1,1])box(axis+m*w*.5,-depth*.5,3.055,.041,depth,.041,linen);
    for(let j=0;j<5;j++){
      const x=axis+(j-2)*1.692;
      disk(x,bar+.045,2.167,.012,1.024,darkTrim,8);
      disk(x,bar+.045,2.223,.053,.11,diningTrim,10);
      disk(x,bar+.045,2.065,.097,.169,linen,12);
      disk(x,bar+.045,2.037,.109,.037,bronze,12);
    }
    const signZ=room?-4.227:-.182;
    box(axis,signZ,2.412,room?6.977:w+.291,.206,.727,burnt);
    box(axis,signZ+.092,2.397,room?7.004:w+.302,.091,.052,diningTrim);
    box(axis,signZ+.111,3.103,room?7.007:w+.31,.086,.043,linen);
    f.sign('KIKUKAWA',axis,signZ+.121,2.781,2.934,.319,'#ffdc9e',{font:SERIF});
    finish();
  }


  // Three west-side tenants have different, non-convex guide outlines.
  // The ice counter is split by the original white walkway. The separate
  // back of house under it can be approached through that gap and from
  // the open side of the lift. No stock, chef or seat occupies a cutout.
  function westernPlan(cell,base,wp,rot){
    const v=counterFrame(base,wp,rot),{f}=v;
    const gelato=cell.kind==='icecream',broth=cell.name==='미가훠궈';
    const order=(x,z,a=0)=>{
      const q=f.at(x,z);orderPoint(cell.name,[q.x,q.z],base,v.rot+a);
    };
    if(gelato){
      order(3.302,-.131);
      order(4.41,-.146);
    }else if(broth){
      order(4.729,-1.582,PI/2);
      order(2.242,-1.573,-PI/2);
    }else{
      order(1.843,.074);
      order(.331,.074);
    }
    return {...v,gelato,broth};
  }
  function lantern(f,x,z,y,r,h,shade,stem){
    f.disk(x,z,y+h,.014,Math.max(.03,stem-y-h),darkTrim,8);
    f.disk(x,z,y-.018,r*.576,h+.041,diningTrim,12);
    for(let j=0;j<7;j++){
      const a=(j+.5)/7;
      f.disk(x,z,y+h*j/7,r*Math.sqrt(1-(a-.5)**2*2.497),h/7-.002,shade,12);
    }
  }
  function splitFloor(cell,material,y=.031){
    let rects=[cell.rect_display];
    for(const [a,b,c,d] of B1_WHITE){
      const result=[];
      for(const [l,r,u,v] of rects){
        const x=Math.max(l,a),z=Math.max(r,b),w=Math.min(u,c),h=Math.min(v,d);
        if(w<=x||h<=z){result.push([l,r,u,v]);continue;}
        for(const q of [[l,r,x,v],[w,r,u,v],[x,r,w,z],[x,h,w,v]])if(q[2]>q[0]&&q[3]>q[1])result.push(q);
      }
      rects=result;
    }
    for(const q of rects)K.hpoly(material,HRect(...q),foodLevel+y,true);
  }
  function noodleBar(cell,dining){
    const {f,base,rot}=dining,{box,disk}=f;
    const {frame,tube,cylinder,cook,stool,place,line,pass,bowls,sake,finish}=diningBench(cell,f,rot,base);
    const ink={tex:'wood',color:0x4a3529},earth={tex:fireTile,color:0xb59569,gloss:.282};
    splitFloor(cell,{tex:'ccHosStoneHerringbone',color:0xd9c5ad,gloss:.296});
    const axis=1.843;
    line(axis,-1.522,4.401,.987,sycamore,houseOak);
    const timber=0x9d5235;
    // Five front stools. Short counter returns clear the full width of
    // the black-lined guide notch beneath the adjacent lift lobby.
    for(let i=0;i<5;i++){
      const x=axis+(i-2)*.756;
      stool(x,-.63,.027*(i-2),i+9,timber,i!==0&&i!==2,.652);
      if(i!==0)place(x,-1.45,0,i,.988);
    }
    for(const m of [-1,1]){
      const x=axis+1.825*m;
      const a=frame(x,-3.117,m*PI/2);
      a.box(0,0,.036,2.262,.477,.133,darkTrim);
      a.box(0,0,.161,2.354,.565,.741,houseOak,true);
      a.box(0,0,.901,2.377,.612,.036,reading);
      a.box(0,0,.936,2.411,.747,.052,sycamore);
      for(let k=0;k<3;k++){
        const z=-2.322-.738*k;
        stool(x+.909*m,z,m*PI/2,k+(m>0?0:5),timber,m<0?k!==1:k!==2,.652);
        if(m<0?k!==1:k!==2)place(x+.046*m,z,m*PI/2,k,.988);
      }
      tube([x+.488*m,-1.515,.263],[x+.488*m,-4.222,.263],.032,diningTrim);
      for(const z of [-2.117,-3.992])tube([x+.488*m,z,.263],[x+.273*m,z,.263],.031,diningTrim);
    }
    tube([-.459,-1.023,.263],[4.143,-1.023,.263],.038,diningTrim);
    for(const x of [-.192,1.84,3.816])tube([x,-1.023,.263],[x,-1.268,.263],.033,diningTrim);
    // Stockpots, noodle baskets and two low shelves wrapping the pass.
    pass(axis,-2.193,2.233,.878,houseOak);
    pass(2.376,-4.793,4.081,.929,steelPanel);
    for(let j=0;j<3;j++){
      const x=1.28+j*1.157;
      disk(x,-4.814,.932,.227,.304,steelPanel,14);
      disk(x,-4.814,1.232,.239,.025,diningTrim,14);
      disk(x,-4.814,1.252,.213,.016,0xb58558,12);
      for(const m of [-1,1])box(x+m*.231,-4.815,1.109,.074,.137,.036,cooktop);
      tube([x,-4.687,1.24],[x+.123,-4.503,1.467],.024,houseOak);
      bowls(1.163+j*.438,-2.193,.878,3+j);
    }
    cook(1.214,-2.981,1,.046);
    cook(2.716,-3.781,3,PI-.162);
    box(3.491,-7.723,.033,5.99,.133,3.237,earth,true);
    pass(3.511,-7.038,5.866,.901,ink);
    for(let i=0;i<5;i++){
      const x=1.274+i*1.106;
      box(x,-7.319,1.187,1.064,.284,1.481,ink);
      for(const h of [1.201,1.632,2.064,2.498]){
        box(x,-7.107,h,1.102,.372,.047,sycamore);
        box(x,-6.971,h-.033,1.073,.043,.036,linen);
      }
      for(let n=0;n<3;n++){
        if((i+n)%2)sake(x-.336,-7.113,1.253+.43*n,7);
        else for(const m of [-1,0,1])bowls(x+m*.232,-7.109,1.256+.43*n,5+m);
      }
    }
    // Layered wood lintel, amber paper shades and a pair of wall globes.
    box(2.136,-2.76,3.142,5.644,5.526,.179,ink);
    box(3.585,-6.599,3.131,6.225,2.157,.193,earth);
    for(let j=0;j<7;j++)box(-.217+j*.775,-2.725,3.076,.116,5.399,.112,sycamore);
    for(let i=0;i<3;i++){
      lantern(f,.49+i*1.424,-1.578,2.133,.184,.239,reading,3.146);
      disk(.828+i*1.408,-4.329,3.031,.081,.104,linen);
    }
    for(const m of [-1,1]){
      const x=axis+2.702*m;
      box(x,-.599,.039,.25,.268,3.341,'ccHosHoney',true);
      box(x,-.479,.236,.192,.084,2.611,ink);
      const p=f.at(x,-.332);
      K.dome({x:p.x,z:p.z,y:base+1.932,rx:.153,ry:.153,rz:.153,hemi:false,mat:linen,seg:12,rings:7});
      box(x,-.434,1.754,.147,.071,.354,diningTrim);
    }
    box(axis,-.489,2.583,5.72,.234,.764,houseOak);
    box(axis,-.339,2.661,4.527,.099,.559,ink);
    box(axis,-.349,2.624,4.55,.089,.034,reading);
    f.sign('TACHIBANA',axis,-.278,2.928,2.607,.318,'#ffd593',{font:SERIF});
    finish();
  }


  function gelatoRooms(cell,dining){
    const {f,rot,base}=dining,{box,disk}=f;
    const {pos,frame,cook,place,pass,bowls,tube,cylinder,finish}=diningBench(cell,f,rot,base);
    const cream={tex:'marble',color:0xf2ddba,gloss:.458};
    const mint={tex:fireTile,color:0x7aa595,gloss:.39},pistachio=0x688676;
    const cone={tex:'wood',color:0xc77e42},blush=0xe2a9a0;
    splitFloor(cell,{tex:'ccHosStoneHerringbone',color:0xfaf2ec,gloss:.302});
    function roundedCase(x,z,r,low){
      const xy=(j,u,v)=>[x+Math.cos(j*PI/22)*u,z+v,low+.739*Math.sin(j*PI/22)];
      const arc=(i,r,d,h=0)=>{
        const q=xy(i,r,d);q[2]+=h*Math.sin(i*PI/22);
        return f.xyz(...q);
      };
      const n=[Math.sin(rot),0,Math.cos(rot)];
      for(let i=0;i<22;i++){
        K.quad(sycamore,[arc(i,r,.061),arc(i+1,r,.061),arc(i+1,r+.144,.061,.143),arc(i,r+.144,.061,.143)],n);
        const q=xy(i,r,.071),t=xy(i+1,r,.071);
        tube(q,t,.027,diningTrim);
        tube(xy(i,r-.023,-.096),xy(i+1,r-.023,-.096),.045,reading);
        const a=(i+.5)*PI/22;
        K.quad(houseOak,[arc(i,r,-.149),arc(i+1,r,-.149),arc(i+1,r,.061),arc(i,r,.061)],
          [-Math.cos(a)*Math.cos(rot),-Math.sin(a),Math.cos(a)*Math.sin(rot)]);
      }
      for(const d of [-1,1]){
        const u=x+(r+.067)*d;
        box(u,z-.041,.042,.137,.21,low-.038,sycamore,true);
        box(u,z+.066,.247,.034,.026,low-.241,diningTrim);
        box(u,z-.023,.054,.179,.242,.173,pistachio);
      }
    }
    const x=3.207,z=-1.772;
    roundedCase(x,-.338,2.011,2.165);
    for(const s of [-1,1]){
      box(x+s*2.029,-1.161,2.93,.077,1.962,.121,houseOak);
      box(x+s*2.027,-1.114,2.92,.031,1.962,.084,linen);
    }
    box(3.741,-2.586,3.126,4.094,4.553,.221,pistachio);
    box(4.703,-4.676,.039,4.539,.143,3.14,mint,true);
    pass(4.685,-4.19,4.434,.879,cream);
    box(4.689,-4.521,1.203,4.257,.096,1.422,cream);
    for(let j=0;j<5;j++){
      const u=3.066+j*.801;
      disk(u,-2.563,2.997,.059,.159,reading,12);
      for(const h of [1.294,1.744,2.194]){
        box(u,-4.334,h,.798,.299,.038,diningTrim);
        for(let i=0;i<4;i++){
          const a=u+(i-1.5)*.164;
          for(let k=0;k<4+j%3;k++)cylinder(a,-4.321,h+.044+k*.039,.06+.004*k,.042,[0xd1c496,0xb3cbc0,0xe6bbaf][(i+j)%3]);
        }
      }
    }
    // Inclined double glazing and individually filled stainless tubs.
    box(x,z,.044,3.384,.727,.117,darkTrim);
    box(x,z,.159,3.524,.808,.693,mint,true);
    box(x,z,.849,3.652,.954,.087,cream);
    box(x,z+.462,.732,3.509,.036,.033,diningTrim);
    box(x,z+.463,.771,3.519,.031,.044,reading);
    const flavours=[0xdd9078,0xf2deb2,0x86785c,0xcb7152,0xeaba9d,0xa4b47e,0xf2d68a,0xc08781,0xc8abde,0x5c3c33];
    const scoops=[];
    for(let n=0;n<2;n++)for(let i=0;i<6;i++){
      const u=x-.84+.333*i,v=z-.119+.334*n,h=.946+(1-n)*.071;
      box(u,v,.932,.309,.307,h-.908,steelPanel);
      box(u,v,h+.024,.286,.284,.018,flavours[(i+6*n)%flavours.length]);
      for(let k=0;k<4;k++)scoops.push([...f.xyz(u+(k%2-.5)*.122,v+((k>>1)-.5)*.124,h+.055),flavours[(i+6*n)%flavours.length]]);
    }
    K.stockEllipsoids(cell.name+' · 냉동 진열',{rx:.071,ry:.043,rz:.071,seg:8,rings:4},scoops);
    const plane=(u,h)=>f.xyz(x+u,z+.453-(h-.93)*.424,h);
    const a=Math.atan(.424);
    K.quad('glass',[plane(-1.114,.931),plane(1.114,.931),plane(1.114,1.304),plane(-1.114,1.304)],
      [Math.sin(rot)*Math.cos(a),Math.sin(a),Math.cos(rot)*Math.cos(a)]);
    for(const m of [-1,1]){
      entryTubeWorld(plane(1.114*m,.936),plane(1.114*m,1.305),.024,diningTrim);
      box(x+1.113*m,z,.937,.029,.708,.357,'glass');
    }
    box(x,z,1.304,2.271,.641,.026,'glass');
    box(x,z+.321,1.299,2.273,.035,.038,diningTrim);
    box(x,z-.316,1.289,2.291,.049,.054,reading);
    // Dessert and order previews share the real GLB miniatures.
    for(const m of [-1,1])place(x+m*1.456,z+.047,0,m+1,.936);
    cook(x+.873,-2.937,3,.059);
    cook(x-.328,-2.953,1,-.187);
    box(x,-.597,2.319,3.797,.257,.508,0x463d34);
    f.sign('IceCreamSociety',x,-.457,2.639,2.721,.271,'#fff1cc',{font:SERIF});
    f.sign('SWEET BOUTIQUE',x,-.456,2.429,1.335,.111,'#fedbb1',{bold:true});
    // Separate short room on the far side of the public cut. Keep the
    // full width and the sightline around both diagonal jambs.
    const short=-3.429;
    roundedCase(short,-.578,1.477,2.163);
    box(-2.787,-2.061,3.127,2.631,2.812,.242,houseOak);
    box(-1.037,-5.88,.044,3.042,.226,3.149,pistachio,true);
    for(const [j,xx,zz] of [[0,-3.364,-1.784],[1,-2.591,-3.568],[2,-1.637,-5.126]]){
      const c=frame(xx,zz);
      c.disk(0,0,.044,.231,.056,diningTrim);
      c.disk(0,0,.081,.052,.643,diningTrim);
      c.disk(0,0,.718,.411,.066,cream,14,true);
      lantern(f,xx,zz,1.912,.161,.219,linen,3.28);
      if(j!==1)place(xx,zz,0,j,.784);
      for(const side of [-1,1]){
        c.disk(side*.784,0,.042,.231,.366,side>0?blush:pistachio,12,true);
        c.disk(side*.784,0,.407,.245,.081,{tex:jewel,color:side>0?0xcca18a:0x629081},14);
        if(j===0&&side===1||j===1&&side===-1)continue;
        const p=c.at(side*.747,.016);
        K.person(p.x,base+.043,p.z,{sit:true,rotY:rot-side*PI/2+.071*j,h:1.553+.061*j,
          shirt:counterGuests[3+j+side]});
      }
    }
    finish();
  }


  function hotpotRoom(cell,dining){
    const {f,rot,base}=dining,{box,disk}=f;
    const {frame,tube,cylinder,cook,place,line,pass,bowls,sake,finish}=diningBench(cell,f,rot,base);
    const red={tex:'emit',color:0xff7042},teak={tex:'wood',color:0x623323,gloss:.438};
    const iron={tex:'wood',color:0x302b27},wine={tex:jewel,color:0x8d3825};
    const copper={color:0xbf763f,gloss:.634},darkVein={tex:'marble',color:0x705142,gloss:.368};
    const porcelain=0xf1e4c8;
    // Trim the infill to the interior elbow of the official plan.
    const shape=[[1463,444],[1531,444],[1531,589],[1488,589],[1488,502],[1463,502]].map(p=>HP(...p));
    K.hpoly({tex:'ccHosStoneHerringbone',color:0xb79f88,gloss:.262},shape,base+.037,true);
    K.prism(shape,base+3.287,base+3.509,{mat:iron,solid:false});
    function fret(x,z,w,h=2.674){
      box(x,z,.043,w,.144,.683,teak,true);
      box(x,z,.733,w,.051,h-.688,'glass');
      const count=Math.floor(w/.328);
      for(let j=0;j<=count;j++){
        const v=x+w*(j/count-.5);
        box(v,z,.684,.043,.094,h-.658,iron);
        if(j){
          const u=v-.5*w/count;
          box(u,z,1.741,w/count,.062,.034,iron);
          box(u,z,1.921,w/count,.067,.033,iron);
          box(u,z,1.747,.021,.054,.187,copper);
        }
      }
      for(const y of [.239,.689,1.241,h-.02])box(x,z,y,w,.166,.044,diningTrim);
    }
    // The dairy counter is on the other side of this screen. Both
    // entries remain open to the hallway. Do not bridge the notch.
    fret(.678,-.163,4.577);
    fret(-5.711,-.165,3.581);
    for(const [x,w] of [[-2.784,2.392],[5.551,4.289]]){
      for(const m of [-1,1]){
        const end=x+(w*.5-.088)*m;
        box(end,-.201,.039,.147,.227,3.181,teak,true);
        box(end,-.123,.207,.088,.083,2.657,copper);
        box(end,-.195,.152,.174,.261,.163,darkVein);
      }
      box(x,-.189,2.583,w,.281,.639,iron);
      box(x,-.061,2.607,w,.077,.039,diningTrim);
      box(x,-.055,3.211,w,.046,.035,linen);
      f.sign(cell.name,x,-.034,2.887,w>3?1.974:1.526,.313,'#f7e4c6',{font:SERIF});
    }
    // Concierge desk and real ordering positions on both sides of it.
    box(3.496,-1.578,.042,1.271,1.073,1.006,teak,true);
    box(3.496,-1.578,1.043,1.386,1.158,.081,counterStone);
    for(const side of [-1,1]){
      const d=frame(3.496,-1.578,side*PI/2);
      d.box(0,.547,.197,.824,.034,.659,diningTrim);
      d.box(0,.563,.217,.788,.031,.617,darkVein);
      d.box(0,.42,1.124,.166,.177,.146,cooktop);
      d.box(0,.367,1.211,.463,.051,.295,cooktop);
      d.box(0,.403,1.239,.409,.027,.223,0xe5d2b6);
      for(let k=0;k<3;k++)d.box(0,.423,1.301+k*.043,.298,.022,.015,k?0xc4a293:0xa55e37);
    }
    cook(3.426,-2.593,3,.358);
    // Sauce bar with individual ingredient vessels and two cover rails.
    pass(.015,-.768,2.738,.871,teak);
    box(.015,-.239,1.047,2.716,.129,1.121,iron);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++){
      const x=-1.109+.316*i,z=-.631-.277*j;
      cylinder(x,z,.874,.122,.101,0xa16035);
      cylinder(x,z,.973,.107,.012,[0x873b21,0x4d4225,0x88341c,0xc49b53,0x567442,0xede0a0][(i+j*5)%6]);
      tube([x-.044,z,.987],[x+.094,z-.103,1.06],.013,steelPanel);
    }
    for(const m of [-1,1])tube([.015+1.32*m,-.756,.863],[.015+1.32*m,-.756,1.499],.033,diningTrim);
    box(.015,-.763,1.482,2.762,.689,.026,'glass');
    box(.015,-1.093,1.47,2.774,.051,.061,diningTrim);
    for(const y of [1.591,2.045]){
      box(.015,-.472,y,2.714,.256,.043,houseOak);
      sake(-1.099,-.483,y+.047,18);
    }
    const rolls=[];
    // Handled divided pot. The top is cut by one S-shaped partition,
    // with each broth triangulated independently against the same seam.
    function stove(x,z,id){
      disk(x,z,.776,.335,.028,cooktop,16);
      disk(x,z,.803,.271,.153,copper,20);
      for(const m of [-1,1]){
        const path=[];
        for(let j=0;j<=12;j++)path.push([x+m*.239*Math.sin(j*PI/12),z+.239*Math.cos(j*PI/12)]);
        for(let j=1;j<12;j++)path.push([x+.051*Math.sin(-j*PI/6),z-.239+j*.478/12]);
        K.hpoly(m===1?0xb33a1e:0xe6cda2,path.map(([u,v])=>{const q=f.at(u,v);return [q.x,q.z];}),base+.958,true);
        box(x+m*.293,z,.898,.08,.087,.026,diningTrim);
        for(let j=0;j<4;j++){
          const a=.238+j*.887;
          cylinder(x+m*.136*Math.sin(a),z+.139*Math.cos(a),.958,.018,.012,[0x496339,0xe6a14c,0xc14632,0x80542e][(id+j)%4]);
        }
      }
      for(let j=0;j<12;j++){
        const p=u=>[x+.051*Math.sin(-u*PI/6),z-.239+u*.478/12,.969];
        tube(p(j),p(j+1),.013,diningTrim);
      }
      for(const m of [-1,1]){
        box(x+m*.548,z,.784,.278,.648,.018,porcelain);
        for(let j=0;j<6;j++)rolls.push([...f.xyz(x+m*.549,z-.242+.0967*j,.832),m>0?0xba5b43:[0x5f8b50,0xa3b66d,0x789941][j%3]]);
      }
    }
    function table(x,z,id){
      const b=frame(x,z);
      b.box(0,0,.041,.636,.481,.106,darkVein);
      b.box(0,0,.146,.356,.359,.566,teak);
      b.box(0,0,.694,1.738,1.258,.087,counterStone,true);
      stove(x,z,id);
      for(const m of [-1,1]){
        const a=frame(x,z+m*1.019,m===1?0:PI);
        a.box(0,0,.042,1.814,.584,.331,iron,true);
        a.box(0,0,.371,1.856,.624,.094,wine);
        a.box(0,.283,.451,1.834,.113,.451,wine);
        a.box(0,.316,.897,1.863,.129,.039,teak);
        for(const side of [-1,1]){
          const q=a.at(side*.451,.007);
          if((id*7+m*3+side+4)%5!==0)K.person(q.x,base+.039,q.z,{sit:true,
            rotY:rot+(m>0?PI:0)-side*.084,h:1.591+.047*((id+side+m+4)%5),
            shirt:counterGuests[(id*5+side*2+m+6)%counterGuests.length]});
          cylinder(x+.447*side,z+.444*m,.781,.098,.061,porcelain);
          cylinder(x+.617*side,z+.444*m,.785,.044,.142,0x66574a);
          for(const n of [-1,1])box(x+.448*side,z+.573*m+.012*n,.782,.261,.011,.012,0x77462e);
        }
      }
      for(const m of [-1,1])lantern(f,x+.468*m,z,2.079,.207,.418,red,3.32);
    }
    for(const [i,[x,z]] of [[-4.379,-3.859],[-3.85,-7.969],[.011,-3.962],[.063,-7.876],[4.375,-4.963],[4.06,-8.293],[8.282,-6.263],[8.729,-10.192]].entries())table(x,z,i);
    K.stockEllipsoids('미가훠궈 · 채소와 고기 접시',{rx:.095,ry:.035,rz:.037,seg:8,rings:4},rolls);
    // Preparation line and an offset lattice between the dining rooms.
    pass(8.834,-12.691,4.712,.934,teak);
    place(8.379,-12.66,0,0,.934);
    for(let j=0;j<4;j++)bowls(7.134+j*.273,-12.622,.935,4+j%2);
    cook(9.773,-12.014,1,PI-.3);
    box(8.834,-13.014,1.015,4.826,.111,2.179,teak);
    for(const y of [1.184,1.622,2.054,2.489]){
      box(8.831,-12.894,y,4.767,.323,.038,diningTrim);
      sake(6.882,-12.867,y+.043,12);
      for(let j=0;j<6;j++)bowls(8.996+j*.317,-12.827,y+.048,4+(j%2));
    }
    fret(-4.171,-5.858,2.251,2.267);
    fret(.102,-5.867,2.596,2.267);
    fret(8.611,-8.234,2.971,2.573);
    for(const [x,z,l] of [[-4.046,-5.672,5.192],[.157,-5.142,7.462],[4.299,-5.457,8.226],[8.644,-8.074,7.028]]){
      for(const m of [-1,1]){
        box(x+m*1.303,z,3.146,.121,l,.161,teak);
        box(x+m*1.214,z,3.16,.027,l,.054,linen);
      }
    }
    finish();
  }


  // Keep the authored Blender entrance and curved machine counter.
  // The two aisles continue round its ends, past the illuminated arch.
  // The former twelve-metre worktop cut off both sides of the shop.
  function arabicaRoom(cell,dining){
    const {f,base,rot,entry}=dining,{box,disk}=f;
    const {frame,pos,cook,place,pass,bowls,finish}=diningBench(cell,f,rot,base);
    const white={color:0xf4f5ef,gloss:.363},snow={tex:'emit',color:0xf6f5eb};
    const anodised={color:0xcbcbc4,gloss:.436},ash={tex:'wood',color:0xb99067,gloss:.315};
    K.hpoly({tex:'wood',color:0xd8c6a7},HRect(...cell.rect_display),base+.031,true);
    arabicaFront(K,entry[0],base,entry[1],rot);
    const plan=Array.from({length:33},(_,i)=>pos(-2.25+i*4.5/32,-.82*(1.59+.30*((i-16)/16)**2)));
    plan.push(pos(2.25,-.82*2.3),pos(-2.25,-.82*2.3));
    K.phys.addPolyWalls(plan,base+.05,base+1.065,.021,'centralcity');
    // Maintain coffee clearance either side of the existing grinders.
    for(const m of [-1,1]){
      place(m*1.712,-1.633,0,m>0?1:0,1.065);
      place(m*2.01,-1.694,0,m<0?1:0,1.065);
      cook(m*.735,-2.824,m<0?1:2,m*.129);
    }
    // Retracted side returns and rear run, clear of the GLB niches.
    box(1.319,-5.914,.038,15.121,.129,3.911,white);
    pass(.019,-4.983,5.049,.892,white);
    for(const m of [-1,1]){
      box(m*2.577,-3.664,.041,.127,3.617,2.473,white);
      box(m*2.659,-3.661,.154,.056,3.596,2.217,anodised);
      for(const y of [.421,.926,1.461,2.009]){
        const x=m*2.782;
        box(x,-3.584,y,.247,3.191,.047,ash);
        box(m*2.893,-3.587,y-.029,.051,3.175,.036,snow);
        for(let k=0;k<11;k++){
          const z=-2.201-k*.273;
          if(y>1){
            const t=.276+(k%3)*.027;
            box(x,z,y+.047,.153,.186,t,k%2?0xe4d9bf:0xc2996d);
            box(x,z,y+t+.043,.09,.199,.044,ash);
            box(x+m*.077,z,y+.136,.017,.147,.128,white);
          }else{
            disk(x,z,y+.047,.075,.117,k%2?0xe9deca:0xf7f7ef,10);
            box(x,z+.072,y+.063,.039,.089,.061,anodised);
          }
        }
      }
      for(const k of [0,1,2])bowls(m*(1.196+.291*k),-4.916,.893,4+k);
    }
    // A circular, suspended bean cellar. Each filled sack has a seam,
    // creased shoulders and a folded top, behind the two neon hoops.
    const jute=K.texture('ccArabicaJute',256,256,(g,w,h)=>{
      const rnd=K.rand(5426);
      g.fillStyle='#cda879';g.fillRect(0,0,w,h);
      for(let j=0;j<128;j++){
        g.fillStyle=j%4?'#79563043':'#ffefc26f';g.fillRect(2*j,0,.8,h);
        g.fillStyle=j%3?'#956d444e':'#ffeac673';g.fillRect(0,2*j,w,.8);
      }
      for(let j=0;j<320;j++){
        g.fillStyle=j%2?'#fff5d09c':'#5a3b2367';g.fillRect(rnd()*w,rnd()*h,rnd()*2.9,rnd()*1.4);
      }
    },[.655,.813]);
    const cy=-2.868;
    function hoop(outer,inner,y,h,mat){
      const ring=r=>Array.from({length:56},(_,j)=>pos(r*Math.sin(j*PI/28),cy+r*Math.cos(j*PI/28)));
      K.prism(ring(outer),base+y,base+y+h,{holes:[ring(inner)],mat,solid:false});
    }
    hoop(2.103,1.692,2.677,.094,white);
    hoop(2.114,2.067,2.672,.062,snow);
    hoop(1.758,1.683,2.661,.054,snow);
    hoop(2.111,1.682,3.449,.095,white);
    hoop(2.131,2.074,3.468,.053,snow);
    disk(0,cy,3.443,1.658,.054,mirrored,32);
    for(let j=0;j<24;j++){
      const t=j*PI/12,r=1.913;
      const a=frame(r*Math.sin(t),cy+r*Math.cos(t),t);
      const c=Math.cos(t+rot),s=Math.sin(t+rot);
      const h=.556+.037*(j%3),k=(j%5-2)*.017;
      const layers=[[.003,.159,.089,0],[.121,.211,.142,0],[h*.681,.19,.131,k*.72],[h-.055,.157,.082,k],[h,.174,.043,k]];
      for(let n=0;n<4;n++)for(let i=0;i<10;i++){
        const p=(id,u)=>{
          const [y,w,d,v]=layers[id],q=u*PI/5;
          return a.xyz(v+w*Math.sin(q),d*Math.cos(q),2.767+y);
        };
        const u=(i+.5)*PI/5;
        const nx=Math.sin(u),nz=Math.cos(u);
        K.quad(jute,[p(n,i),p(n,i+1),p(n+1,i+1),p(n+1,i)],
          [c*nx+s*nz,0,-s*nx+c*nz],[[i*.15,n*.25],[(i+1)*.15,n*.25],[(i+1)*.15,(n+1)*.25],[i*.15,(n+1)*.25]]);
      }
      a.box(k,0,2.756+h,.361,.089,.056,ash);
      a.box(k,.043,2.761+h,.346,.029,.026,0xab804e);
      a.sign('%',k*.33,.148,3.029,.151,.143,'#493f2f',{bold:true,pxPerM:215});
      if(j%3===0){
        a.disk(.216,.067,2.733,.013,.721,anodised,8);
        a.disk(.217,.069,3.516,.017,.561,anodised,8);
      }
    }
    // A pair of low seating bays beyond the returns. Keep the long
    // side open to the merchandise wall on the guide's north edge.
    for(const [x,z,yaw,people] of [[-4.713,-2.553,PI/2,1],[-4.72,-4.823,PI/2,2],[5.21,-2.274,0,1],[5.19,-4.728,0,2],[7.622,-2.362,0,2],[7.654,-4.679,0,1]]){
      const p=frame(x,z,yaw);
      p.disk(0,0,.036,.219,.051,anodised);
      p.disk(0,0,.086,.048,.614,anodised);
      p.disk(0,0,.695,.401,.059,white,18,true);
      place(x,z,yaw,people,.754);
      for(const m of [-1,1]){
        const q=p.at(.784*m,0);
        p.disk(.784*m,0,.046,.181,.348,ash,10,true);
        p.disk(.784*m,0,.391,.222,.077,{tex:jewel,color:0xcdb68f},14);
        if(people===2||m<0)K.person(q.x,base+.033,q.z,{sit:true,h:1.571+.088*people,
          rotY:rot+yaw-m*PI/2+m*.077,shirt:counterGuests[(Math.abs(Math.floor(x+z))+m+3)%counterGuests.length]});
      }
    }
    box(1.259,-3.08,3.949,15.107,5.688,.155,anodised);
    for(const x of [-5.981,-4.552,-3.441,3.392,4.651,5.752,6.976,8.416]){
      box(x,-3.093,3.818,.123,5.441,.152,white);
      box(x,-3.093,3.801,.067,5.397,.029,snow);
    }
    for(const x of [-6.246,8.962]){
      box(x,-3.061,.042,.091,5.558,3.858,white);
      for(let j=0;j<7;j++){
        box(x,-.696-.734*j,.178,.118,.027,3.579,anodised);
      }
    }
    finish();
  }


  // The blended guide bends through almost 45 degrees in this cell.
  // Measure arc length in metres first, then orient the seat normal
  // to the actual counter. Equal steps in the source drawing crowded
  // two people into a spacing of under half a metre.
  function barPath(wp,rot){
    const samples=[],N=96;
    let len=0;
    for(let j=0;j<=N;j++){
      const p=wp(j/N,0);
      if(j)len+=Math.hypot(p[0]-samples[j-1].p[0],p[1]-samples[j-1].p[1]);
      samples.push({p,d:len});
    }
    function sample(s){
      let i=1;
      while(i<N&&samples[i].d<s)i++;
      const u=(i-1+(s-samples[i-1].d)/(samples[i].d-samples[i-1].d))/N;
      const p=wp(u,0),l=wp(Math.max(0,u-.007),0),r=wp(Math.min(1,u+.007),0);
      const tangent=Math.atan2(l[1]-r[1],r[0]-l[0]);
      const yaw=tangent+(Math.cos(tangent-rot)<0?PI:0);
      return {p,yaw};
    }
    const at=(s,z)=>{
      const {p,yaw}=sample(s);
      return [p[0]+Math.sin(yaw)*z,p[1]+Math.cos(yaw)*z];
    };
    return {len,sample,at};
  }
  function superstarPlan(cell,base,wp,rot){
    const path=barPath(wp,rot),guests=[];
    for(let j=0;j<14;j++){
      const s=1.03+(path.len-2.06)*j/13;
      const free=[2,5,8,11].includes(j);
      if(free)orderPoint(cell.name,path.at(s,.433),base,path.sample(s).yaw);
      guests.push({s,j,free});
    }
    return {base,path,guests};
  }
  function superstarBar(cell,dining){
    const {base,path,guests}=dining,{at,sample,len}=path;
    const service=tableService(K,cell.name,base,facadeGround);
    const frame=s=>arcadeFrame(K,...sample(s).p,base,sample(s).yaw);
    const stock=[],metal={color:0x9e7252,gloss:.645},red={color:0xc5482e,gloss:.417};
    const shadow=0x382924,ceramic={tex:fireTile,color:0x8c4639,gloss:.45};
    const sunset={tex:'emit',color:0xe59551};
    splitFloor(cell,{tex:'ccHosParquet',gloss:.348});
    function ribbon(a,b,near,far,y,h,mat,solid=false){
      const n=Math.max(2,Math.ceil((b-a)/.261)),pts=[];
      for(let j=0;j<=n;j++)pts.push(at(a+(b-a)*j/n,near));
      for(let j=n;j>=0;j--)pts.push(at(a+(b-a)*j/n,far));
      K.prism(pts,base+y,base+y+h,{mat,solid,walkTop:false});
    }
    // Continuous red lacquer bar and a separate bronze foot rail.
    ribbon(.581,len-.584,-1.044,-1.445,.043,.155,shadow);
    ribbon(.541,len-.544,-.981,-1.482,.197,.719,red,true);
    ribbon(.535,len-.539,-.963,-1.488,.876,.041,linen);
    ribbon(.443,len-.45,-.841,-1.585,.915,.08,counterStone);
    ribbon(.443,len-.45,-.838,-.894,.927,.018,metal);
    ribbon(.718,len-.783,-.695,-.737,.241,.042,metal);
    for(let j=0;j<46;j++){
      const s=.719+j*(len-1.552)/45,f=frame(s);
      f.box(0,-.967,.253,.022,.025,.592,ceramic);
      if(j%5===0)f.box(0,-.864,.247,.029,.302,.034,metal);
    }
    for(const {s,j,free} of guests){
      const f=frame(s),rot=sample(s).yaw;
      const b=diningBench(cell,f,rot,base,service);
      b.stool(0,-.311,(j%3-1)*.043,j,0xa93f2b,!free,.638);
      if(!free||j===8)service.setting(at(s,-1.198),base+.995,rot,j);
    }
    service.finish();
    // Backlit glass liquor case following the same offset as the bar.
    // Keep the central cooking pass visible between the two bays.
    ribbon(.409,len-.177,-2.628,-2.738,.046,2.955,ceramic,true);
    ribbon(.469,len-.191,-2.404,-2.644,.041,.828,shadow);
    ribbon(.419,len-.193,-2.359,-2.667,.865,.059,steelPanel);
    for(const [a,b] of [[.518,5.418],[8.511,len-.312]]){
      ribbon(a,b,-2.609,-2.656,1.06,1.631,sunset);
      for(let j=0;j<3;j++){
        const h=1.109+j*.497;
        ribbon(a,b,-2.317,-2.621,h,.042,metal);
        for(let k=0;k<22;k++){
          const s=a+(b-a)*(k+.594)/22,paint=[0x324434,0x80512d,0x584334,0xc78c51,0x2a433e][(k+2*j)%5];
          const p=frame(s),t=.166+.01*((5*k+j)%7);
          const part=(y,r,h,m)=>stock.push([...p.xyz(.001,-2.461,y),r,h,m]);
          part(h+.043,.042,t,paint);
          part(h+.087,.043,.081,k%2?0xe3cfab:0x734531);
          part(h+t+.043,.022,.084,paint);
          part(h+t+.123,.024,.029,0xd19d57);
        }
      }
    }
    const pan=frame(6.897);
    pan.box(0,-2.539,1.04,2.014,.095,1.736,steelPanel);
    pan.box(0,-2.321,2.131,2.263,.474,.286,steelPanel);
    pan.box(0,-2.106,2.123,2.017,.077,.025,reading);
    for(const x of [-.49,.49]){
      pan.disk(x,-2.375,.927,.182,.121,cooktop,12);
      pan.box(x,-2.164,.964,.061,.196,.031,darkTrim);
    }
    for(const [s,h,d] of [[1.612,1.67,.193],[4.378,1.729,-.151],[6.841,1.704,.205],[9.751,1.646,-.103]]){
      const q=at(s,-1.979);
      if(!b1Reserved(...q,.278))K.person(q[0],base+.037,q[1],{rotY:sample(s).yaw+d,h,shirt:d>0?0xf4eddf:0x282824});
    }
    K.stockCylinders('슈퍼스타 · 앰버 장식장',stock);
    // Deep fascia and a run of individually pitched mirror panels.
    ribbon(.251,len-.178,-.091,-2.784,3.129,.146,houseOak);
    ribbon(.274,len-.186,-.111,-.351,2.631,.531,0xf3e8d4);
    ribbon(.282,len-.206,-.141,-.311,2.619,.049,shadow);
    ribbon(.303,len-.217,-.342,-.413,2.627,.041,reading);
    for(let j=0;j<16;j++){
      const a=.335+j*(len-.598)/16,b=a+(len-.921)/16;
      ribbon(a,b,-.431,-2.649,3.09,.049,mirrored);
      const q=frame((a+b)*.5);
      if(j%3!==1)q.disk(0,-1.363,3.038,.073,.063,reading,10);
    }
    const title=frame(8.889);
    title.box(0,-.089,2.658,4.008,.108,.436,0xf1e6cf);
    title.sign('Superstar',0,-.023,2.873,2.482,.336,'#a44127',{font:SERIF});
  }


  function katsuBar(cell,dining){
    const {f,base,rot}=dining,{box,disk}=f;
    const {pos,tube,cook,stool,place,pass,bowls,sake,screen,finish}=diningBench(cell,f,rot,base);
    const dark={tex:'wood',color:0x44362b,gloss:.33};
    const warm={tex:'emit',color:0xffdda6};
    K.hpoly({tex:'wood',color:0xc99762,gloss:.332},hosRect(cell)(...cell.rect_display),base+.033,true);
    // Rolled stainless edge and dark ribs below the overhanging top.
    function rim(left,right,y,h,d,tr,mat,solid=false){
      const out=[];
      for(const m of [-1,1])for(let j=0;j<=8;j++){
        const a=(m===1?j:8-j)*PI/16,x=m<0?left:right;
        out.push(pos(x+m*(tr+d)*Math.sin(a),-1.56+(tr+d)*Math.cos(a)));
      }
      out.push(pos(right+tr+d,-1.793-d),pos(left-tr-d,-1.793-d));
      K.prism(out,base+y,base+y+h,{mat,solid,walkTop:false});
    }
    rim(-2.483,2.483,.036,.132,0,.107,dark);
    rim(-2.483,2.483,.168,.778,0,.262,'ccHosHoney',true);
    rim(-2.483,2.483,.89,.041,0,.284,diningTrim);
    rim(-2.483,2.483,.944,.067,.086,.298,steelPanel);
    for(let j=0;j<32;j++)box((j-15.5)*.154,-1.291,.207,.027,.031,.648,dark);
    tube([-2.415,-1.091,.254],[2.415,-1.091,.254],.039,diningTrim);
    for(const x of [-2.347,-.735,.734,2.344])tube([x,-1.114,.254],[x,-1.34,.254],.042,diningTrim);
    for(let j=0;j<7;j++){
      const x=(j-3)*.742,free=j===1||j===4;
      stool(x,-.605,(j%3-1)*.066,j+4,0x87624e,!free);
      if(!free||j===1)place(x,-1.486,0,j,1.011);
    }
    // Open kitchen, metal grid and small stock displays beyond the pass.
    pass(.019,-3.137,5.336,.86,steelPanel);
    box(0,-3.536,.037,6.354,.154,3.121,0x7c6a59,true);
    screen(0,-3.416,5.966,1.939,1.009,mirrored);
    for(let j=0;j<11;j++)box((j-5)*.529,-3.355,1.023,.032,.113,1.907,dark);
    for(const h of [1.294,1.968,2.625])box(0,-3.343,h,5.789,.131,.036,dark);
    for(const m of [-1,1]){
      const x=m*1.849;
      box(x,-3.102,1.061,1.439,.361,.061,houseOak);
      box(x,-3.078,1.022,1.425,.299,.026,linen);
      sake(x-.561,-3.118,1.126,10);
      for(const j of [-1,0,1])bowls(.779*m+.208*j,-3.148,.86,4+j+1);
      cook(m*1.086,-2.343,m<0?1:3,m*.237);
    }
    box(0,-1.894,3.053,6.281,3.257,.144,dark);
    for(let j=0;j<5;j++){
      const x=(j-2)*1.195;
      box(x,-1.829,3.011,1.166,2.862,.057,mirrored);
      lantern(f,x,-1.692,2.029,.115,.211,warm,3.065);
      box(x,-.569,2.578,1.166,.236,.563,houseOak);
      box(x,-.427,2.628,1.099,.071,.464,reading);
      for(let k=1;k<10;k++)box(x,-.385,2.621+k*.046,1.127,.047,.011,dark);
    }
    for(const m of [-1,1]){
      box(3.038*m,-.544,2.513,.074,.238,.689,dark);
      disk(2.967*m,-.543,3.182,.027,-base-3.723,diningTrim);
      box(2.992*m,-3.421,.033,.171,.163,3.094,houseOak,true);
    }
    box(0,-.312,2.628,2.786,.087,.445,dark);
    for(const h of [2.653,3.036])box(0,-.252,h,2.711,.037,.013,diningTrim);
    f.sign('KATSU & TAPAS',0,-.249,2.841,2.155,.225,'#ffdfac',{font:SERIF});
    finish();
  }


  // A single authored layout feeds interactions at load time and
  // interior detail when the guest enters the appropriate district.
  function hosB1Cell(cell){
    const [x0,y0,x1,y1]=cell.rect_display,dx=x1-x0,dy=y1-y0,front=cell.front;
    const base=x0>=1400?foodLevel:YB1;
    const BP=cell.name==='키보 아츠아츠'?kiboPoint:HP;
    const uv=(u,v)=>front==='N'?[x0+u*dx,y0+v*dy]:front==='S'?[x1-u*dx,y1-v*dy]:
      front==='W'?[x0+v*dx,y1-u*dy]:[x1-v*dx,y0+u*dy];
    const wp=(u,v)=>BP(...uv(u,v)),c=wp(.5,.5),m=wp(.5,0);
    const rot=Math.atan2(m[0]-c[0],m[1]-c[1]);
    if(cell.name==='키쿠카와')return {draw:eelBar,plan:eelPlan(cell,base,wp,rot)};
    if(cell.name==='슈퍼스타')return {draw:superstarBar,plan:superstarPlan(cell,base,wp,rot)};
    if(cell.name==='%아라비카'){
      const q=BP(x0,392),nx=Math.sin(rot),nz=Math.cos(rot);
      orderPoint(cell.name,[q[0]-.24*nx,q[1]-.24*nz],base,rot);
      const entry=[q[0]+.22*nx,q[1]+.22*nz];
      return {draw:arabicaRoom,plan:{entry,base,rot,f:arcadeFrame(K,...entry,base,rot)}};
    }
    if(cell.name==='키보 아츠아츠'){
      const f=arcadeFrame(K,...m,base,rot);
      for(const x of [.742,-1.484]){
        const q=f.at(x,.138);orderPoint(cell.name,[q.x,q.z],base,rot);
      }
      return {draw:katsuBar,plan:{f,base,rot}};
    }
    if(['타치바나','미가훠궈','아이스크림 소사이어티'].includes(cell.name)){
      const plan=westernPlan(cell,base,wp,rot);
      return {draw:plan.gelato?gelatoRooms:plan.broth?hotpotRoom:noodleBar,plan};
    }
    const plan=houseDiningPlan(cell,base,rot,m);
    return {draw:plan.sushi?sushiBar:eastKitchen,plan};
  }


  // The guide narrows from just under three metres to a little under
  // two and a half. Build full coffers from that profile instead of
  // passing solid divider panels and rib posts through the two counters.
  const hosB1Finish=()=>{
    const path=(x,y,z)=>{const p=HP(x,y);return [p[0],foodLevel+z,p[1]];};
    const tube=(p,q,d,m)=>entryTubeWorld(path(...p),path(...q),d,m);
    const panel=(p,q,a,b,m,n)=>K.quad(m,[path(...p),path(...q),path(...a),path(...b)],n);
    const x0=1400,x1=1618,y0=320.2,y1=342.8;
    for(const r of [[x0,320,1785,343],[1559,343,1580,589],[1698,398,1714,589]]){
      K.hpoly({tex:'ccHosParquet',gloss:.371},HRect(...r),foodLevel+.033,true);
    }
    const stops=[1400,1412,1424,1435,1445,1455,1465,1475,1484,1493,1503,1513,1523,1533,1544,1555,1567,1577,1587,1597,1607,1618];
    const edges=[y0,y1];
    for(const y of edges){
      const s=y===y0?1:-1;
      for(const [offset,d,m]of [[1.261,1.352,houseOak],[2.941,.187,diningTrim],[3.433,.111,diningTrim]]){
        const p=y+s*offset;
        K.hpoly(m,HRect(x0,p-d*.5,x1,p+d*.5),foodLevel+.039,true);
      }
    }
    // Pale moulded vault with its own intrados, bronze spring line,
    // alternating ribs and a continuous recessed amber strip on both sides.
    const profile=(t,offset)=>[y0+(y1-y0)*t,2.741+.614*Math.pow(Math.max(0,Math.sin(t*PI)),.46)-offset];
    const down=[0,-1,0];
    for(let j=0;j<stops.length-1;j++){
      const l=stops[j],r=stops[j+1],centre=(l+r)*.5;
      const a=HP(l,331.5),b=HP(r,331.5),dist=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const dx=(b[0]-a[0])/dist,dz=(b[1]-a[1])/dist;
      const ribWidth=dist>1.611?.539:.432;
      for(let k=0;k<14;k++){
        const [v,h]=profile(k/14,0),[w,t]=profile((k+1)/14,0);
        const hdiff=(t-h)/(.106*(w-v)),cr=1/Math.sqrt(1+hdiff*hdiff);
        const normal=[-dz*hdiff*cr,-cr,dx*hdiff*cr];
        panel([l,v,h],[r,v,h],[r,w,t],[l,w,t],0xeee8de,normal);
        if(l===1465)continue;
        const p=l+ribWidth;
        panel([l,v,h-.109],[p,v,h-.109],[p,w,t-.109],[l,w,t-.109],0xfff7e5,normal);
        for(const x of [l,p]){
          const m=x===l?-1:1;
          panel([x,v,h],[x,v,h-.109],[x,w,t-.109],[x,w,t],0xd2baa2,[dx*m,0,dz*m]);
        }
      }
      for(const y of edges){
        const t=y===y0?1:-1;
        const v=y+.532*t;
        tube([l,v,2.777],[r,v,2.777],.096,darkTrim);
        tube([l,v,2.811],[r,v,2.811],.049,diningTrim);
        tube([l,y+1.06*t,2.884],[r,y+1.06*t,2.884],.048,reading);
      }
      if(j%2===0){
        const f=arcadeFrame(K,...HP(centre,331.5),foodLevel,Math.atan2(dx,dz));
        f.disk(0,0,3.236,.154,.146,darkTrim);
        f.disk(0,0,3.205,.112,.041,diningTrim);
        f.disk(0,0,3.191,.083,.022,reading);
      }
    }
    // Existing inset portal at 1465. Return legs stop at the inner
    // jambs. No partition extends from this portal into either kitchen.
    const p=HP(1465,320.88),q=HP(1465,342.12),from=HP(1461,331.5);
    const m=p.map((v,i)=>(v+q[i])/2),span=Math.hypot(p[0]-q[0],p[1]-q[1]);
    let nx=(p[1]-q[1])/span,nz=(q[0]-p[0])/span;
    if(nx*(from[0]-m[0])+nz*(from[1]-m[1])<0){nx=-nx;nz=-nz;}
    const yaw=Math.atan2(nx,nz),portal=arcadeFrame(K,...m,foodLevel,yaw);
    const opposite=arcadeFrame(K,...m,foodLevel,yaw+PI);
    for(const side of [-1,1]){
      const a=side*span*.5;
      portal.box(a,0,.043,.158,.274,2.822,houseOak,true);
      portal.box(a,0,.049,.197,.302,.237,darkTrim);
      portal.box(a,0,.301,.177,.301,.043,diningTrim);
      portal.box(a,0,2.663,.211,.317,.073,diningTrim);
      portal.box(a,.144,.397,.031,.022,2.223,diningTrim);
      portal.box(a,-.144,.397,.031,.022,2.223,diningTrim);
    }
    portal.box(0,0,2.728,span+.167,.277,.68,houseOak);
    portal.box(0,0,2.704,span+.231,.316,.038,diningTrim);
    portal.box(0,0,2.697,span-.241,.089,.021,reading);
    for(const [f,text] of [[portal,'HOUSE OF SHINSEGAE'],[opposite,'SWEET PARK']]){
      f.box(0,.143,2.811,span-.123,.051,.393,0x38291f);
      f.box(0,.171,3.206,span-.103,.031,.034,diningTrim);
      f.sign(text,0,.181,3.006,span-.237,.181,'#ffe6be',{font:SERIF,pxPerM:198});
    }
    // Paired window lights and reeded panes at the existing wall bays.
    for(const [a,b]of [[1401.1,1419.9],[1495.5,1530.4]])for(const y of edges){
      if(y===y1&&a<1410)continue;
      const A=HP(a,y),B=HP(b,y),w=Math.hypot(B[0]-A[0],B[1]-A[1]);
      const point=A.map((v,i)=>(v+B[i])*.5),r=Math.atan2(A[1]-B[1],B[0]-A[0]);
      const f=arcadeFrame(K,...point,foodLevel,r+(y===y0?0:PI));
      const n=Math.ceil(w/.908);
      f.box(0,0,.043,w,.166,.562,houseOak,true);
      f.box(0,0,.603,w,.047,2.176,'glass');
      for(let j=0;j<=n;j++){
        const x=w*(j/n-.5);
        f.box(x,0,.607,.061,.157,2.198,houseOak);
        if(j===0)continue;
        const u=x-w*.5/n;
        for(let k=-2;k<=2;k++)f.box(u+.089*k,0,.609,.014,.081,2.107,diningTrim);
        if(j%3===1){
          f.box(u,0,1.34,.273,.146,.631,darkTrim);
          f.box(u,0,1.391,.183,.257,.507,linen);
          f.box(u,0,1.598,.234,.283,.048,diningTrim);
        }
      }
      for(const y of [.588,1.051,2.518,2.727])f.box(0,0,y,w,.147,.042,diningTrim);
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
  const spChandelier=(s,t,brass)=>{
    // A sloped six-spoke fitting carries every globe back to the hanger.
    // All opal shades share the warm material in the detail batch.
    const frame=arcadeFrame(K,...P(s,t),YB1,R),{disk,xyz}=frame;
    const shade={tex:'emit',color:0xfff3de},rim=0x705138;
    const pearl=(u,v,y,r)=>{
      K.dome({...frame.at(u,v),y:YB1+y,rx:r,ry:r*1.08,rz:r,hemi:false,seg:9,rings:5,mat:shade});
    };
    disk(0,0,4.784,.161,.071,rim,10);
    disk(0,0,4.716,.083,.072,brass,10);
    disk(0,0,3.752,.026,.968,rim,8);
    disk(0,0,3.696,.104,.129,brass,10);
    disk(0,0,3.674,.059,.027,rim,10);
    pearl(0,0,3.576,.116);
    const radius=.544;
    for(let n=0;n<6;n++){
      const a=n*PI/3,b=a+PI/3;
      const u=radius*Math.cos(a),v=radius*Math.sin(a),h=3.925;
      entryTubeWorld(xyz(0,0,3.767),xyz(u,v,h),.031,brass);
      entryTubeWorld(xyz(u,v,h),xyz(radius*Math.cos(b),radius*Math.sin(b),h),.019,rim);
      disk(u,v,h-.047,.034,.116,rim,8);
      disk(u,v,h+.043,.058,.035,brass,8);
      pearl(u,v,h+.154,.095);
    }
  };
  const spVault=(cs,ct,drawVault)=>{
    const [x,z]=P(cs,ct);
    drawVault(x,YB1,z,R);
    // The chocolate shop and the tea bar have photographed pendant or backlit ceilings.
    const tenantLamps=(cs>=chocS0&&cs<=chocS1&&ct>=chocT0&&ct<=chocT1)
      ||(cs>=chageeCeiling[0]&&cs<=chageeCeiling[2]&&ct>=chageeCeiling[1]&&ct<=chageeCeiling[3]);
    if(!tenantLamps)spChandelier(cs,ct,b1Brass);
  };
  const spStaff=(s,t,face)=>{
    if(b1Reserved(...P(s,t),.4))return;
    // The articulated body carries the garment. A separate hat or apron at
    // a fixed world height would cut through the moving shoulders and hair.
    const n=Math.abs(Math.trunc(s*53+t*37)),uniform=[
      ['shirt',0xe6dfca,0x494044],['blouse',0x365043,0x2d3134],
      ['shirt',0x343533,0x33312b],['blouse',0xefe6d6,0x524438]
    ][n%4];
    lperson(s,t,YB1,{outfit:uniform[0],shirt:uniform[1],pants:uniform[2],rotY:F[face]+((n%13)-6)*.027});
  };
  const pastryDisplay=pastryCases(K);
  function islandTrays(cell,s,t,ds,dt,index,upper){
    // Some displays already have a product-specific Blender model.
    // These are the remaining cabinets with the old generic parcel rows.
    const {name,front}=cell,along=front==='N'||front==='S';
    const width=along?ds:dt,depth=along?dt:ds;
    const frame=arcadeFrame(K,...P(s,t),YB1,F[{N:'E',S:'W',E:'S',W:'N'}[front]]);
    const {box,disk,xyz}=frame;
    const kind={
      '쟝블랑제리':'bun','장 블랑제리':'bun','르빵':'loaf','오뜨르 베이커리':'sourdough',
      '스코프':'scone','태극당':'monaka','프랑스 루브르바게트':'baton',
      '산스커피':'coffee','버터베이커리':'viennoiserie','만나당':'hangwa',
      '마담 피에르 오제':'roulade','마망갸또':'gifts','구뜨몽떼':'tart',
      '쉐프조':'gateau','해피해피 케이크':'gateau','크림한상 / 1994 양과점':'gateau'
    }[name]??'gifts';
    const bronze=0xb6945f,cream=0xffe9c2;
    const card=[0x612e24,0x6c4c37,0x34483a,0x8a4839][index%4];
    const stock=[],fruit=[];
    const random=K.rand(1117+index);
    const columns=Math.min(9,Math.max(1,Math.floor((width-.31)/.389)));
    const rows=Math.min(3,Math.max(1,Math.floor((depth-.295)/.342)));
    const dx=(width-.293)/columns,dz=(depth-.297)/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const u=(i+.5-columns/2)*dx,v=(j+.5-rows/2)*dz;
      const plate=kind==='gifts'||kind==='hangwa'||kind==='coffee'?0x3d3026:0xf2e9d8;
      const hue=[0x974827,0xbc6e36,0xe6a257,0xa75530][Math.floor(random()*4)];
      const w=Math.min(.334,dx-.024),d=Math.min(.296,dz-.035);
      box(u,v,.81,w,d,.009,plate);
      if(j===rows-1){
        box(u,v+d*.485,.821,.101,.009,.043,cream);
        box(u,v+d*.485+.005,.836,.058,.002,.008,card);
        box(u,v+d*.485,.819,.104,.017,.006,bronze);
      }
      if(kind==='gateau'||kind==='tart'){
        const rad=kind==='tart'?.094:.108;
        disk(u,v,.819,rad+.011,.006,bronze,10);
        disk(u,v,.825,rad,.057,kind==='gateau'?0xead6b6:0xb37749,12);
        disk(u,v,.856,rad+.001,.008,kind==='tart'?0xd5aa5a:0xb85c55,12);
        disk(u,v,.882,rad-.011,.018,0xfaf0dc,10);
        for(let a=0;a<5;a++){
          const q=a*PI*2/5+i;
          fruit.push([...xyz(u+.052*Math.cos(q),v+.052*Math.sin(q),.909),j%2?0xb52d25:0x782724]);
        }
      }else if(kind==='monaka'||kind==='gifts'||kind==='hangwa'){
        const tray=kind==='monaka'?0xfff4de:kind==='gifts'?card:0xaf774c;
        box(u,v,.819,.24,.195,.029,tray);
        for(const a of [-.073,0,.073])for(const b of [-.043,.043]){
          const paint=kind==='monaka'?0xefbd82:[0xdb8a45,0x946439,0x927c4b,0x713328][Math.floor(random()*4)];
          box(u+a,v+b,.848,.063,.071,.027,paint);
          box(u+a,v+b,.875,.052,.061,.007,kind==='monaka'?0xf3cc96:0xdfb46d);
        }
      }else if(kind==='coffee'){
        for(const dir of [-1,1]){
          const x=u+dir*.064;
          box(x,v,.819,.103,.074,.096,i%2?card:0xaf906c);
          box(x,v,.915,.103,.027,.009,bronze);
          box(x,v+.039,.848,.055,.005,.049,0xf0e1c8);
        }
      }else if(kind==='roulade'){
        // The cut end faces the aisle. Each ring is part of the actual roll.
        const wheel=(v,r,len,mat)=>{
          const shape=[];
          for(let k=0;k<12;k++){
            const q=k*PI/6,[x,,z]=xyz(u+r*Math.cos(q),v,.883+r*Math.sin(q));
            shape.push([x,YB1+.884+r*Math.sin(q),z]);
          }
          const c=xyz(u,v,.884);
          for(let k=0;k<12;k++){
            const a=shape[k],b=shape[(k+1)%12];
            const p=new K.THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
            const n=p.cross(new K.THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize().toArray();
            K.triangle(mat,[a,b,c],n,[[0,0],[1,0],[.5,1]]);
            if(len){
              const q=xyz(u,v-len,.884),shift=o=>[o[0]+q[0]-c[0],o[1],o[2]+q[2]-c[2]];
              const n=new K.THREE.Vector3(.5*(a[0]+b[0])-c[0],.5*(a[1]+b[1])-c[1],.5*(a[2]+b[2])-c[2]).normalize().toArray();
              K.quad(mat,[a,shift(a),shift(b),b],n);
              const back=new K.THREE.Vector3(q[0]-c[0],0,q[2]-c[2]).normalize().toArray();
              K.triangle(mat,[shift(b),shift(a),q],back,[[1,0],[0,0],[.5,1]]);
            }
          }
        };
        wheel(v+.091,.064,.185,hue);wheel(v+.092,.052,0,0xffedc7);wheel(v+.093,.024,0,0xd5a26d);
      }else if(kind==='loaf'){
        box(u,v,.819,.196,.119,.063,hue);
        for(const a of [-.061,0,.061])stock.push([...xyz(u+a,v,.89),0xb97033]);
      }else if(kind==='baton'||kind==='viennoiserie'){
        for(const a of [-.048,.048]){
          box(u,v+a,.819,.276,.068,.024,0xb96934);
          for(const b of [-.086,-.022,.051,.09])stock.push([...xyz(u+b,v+a,.854),hue]);
        }
      }else{
        for(const a of [-.077,.072])for(const b of [-.058,.048]){
          stock.push([...xyz(u+a,v+b,.863),hue]);
          box(u+a,v+b,.906,.064,.012,.006,kind==='bun'?0xf4daa8:0xb97648);
        }
      }
      if(upper&&(i+2*j)%3!==1){
        box(u,v,.972,.246,.204,.062,card);
        box(u,v,1.033,.251,.206,.017,i%2?cream:bronze);
        box(u,v,1.05,.031,.21,.006,card);
        box(u,v+.069,1.055,.102,.044,.004,0xf7edde);
      }
    }
    if(stock.length)K.stockEllipsoids(name+' · 구움과자',{rx:.061,ry:.044,rz:.047,seg:8,rings:5},stock);
    if(fruit.length)K.stockEllipsoids(name+' · 과일 장식',{rx:.018,ry:.021,rz:.018,seg:7,rings:4},fruit);
  }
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
    const cell=B1_CELLS[seed],island=cell.zone==='sweet_islands';
    const baseTone=chefsStage?0x475747:island?[0x583a24,0x563b30,0x4c3832,0x5b452a][seed%4]:0x63422a;
    K.prism(shape(),YB1,YB1+.70,{mat:{tex:'wood',color:baseTone}});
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
    if(stock&&B1_CELLS[seed].zone==='sweet_islands'){
      islandTrays(B1_CELLS[seed],s,t,ds,dt,seed,middleShelf);
      stock=false;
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
    // Plain service slats on the rear. The remaining three faces are
    // framed on their straight runs, clear of each brass corner post.
    if(island&&!chefsStage){
      const front={N:'E',S:'W',W:'N',E:'S'}[cell.front];
      const back={N:'S',S:'N',W:'E',E:'W'}[front];
      const veneer={tex:'wood',color:[0x754c30,0x805b3f,0x6e4432,0x906845][seed%4]};
      const rails=seed%3===0?northTrim:veneer;
      for(const [x,z,run,axis]of [[s0,t,dt,'N'],[s1,t,dt,'S'],[s,t0,ds,'W'],[s,t1,ds,'E']]){
        const span=run-2*cut-.043;
        if(span<.15)continue;
        const {box}=arcadeFrame(K,...P(x,z),YB1,F[axis]);
        if(axis===back){
          for(let u=-span*.5+.032;u<span*.5-.026;u+=.154)box(u,.009,.153,.031,.02,.434,veneer);
          continue;
        }
        for(const h of [.133,.599])box(0,.01,h,span,.023,.032,rails);
        const bays=Math.max(1,Math.round(span/.704)),pitch=span/bays;
        for(let n=0;n<bays;n++){
          const u=(n+.5)*pitch-span*.5;
          box(u,.006,.188,pitch-.071,.016,.387,veneer);
          if(seed%3===0)box(u,.015,.211,pitch-.113,.009,.34,northLime);
          box(u-pitch*.5+.009,.013,.162,.025,.027,.44,rails);
        }
        box(span*.5-.009,.013,.162,.025,.027,.44,rails);
      }
    }else{
      for(let u=t0+cut+.05;u<t1-cut-.03;u+=.17)lbox(s0-.009,u,.02,.035,YB1+.15,.43,0x9b7750,{solid:false});
    }
    return true;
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
  const spQueue=cell=>{
    // The existing moon-jar cabinet and the attendant occupy the back
    // of the island. A return at its west end receives the wrapping line.
    const [s0,t0]=spBounds(cell.rect_display);
    const felt={tex:'wood',color:0x523e30};
    const edge=0x8e6c45;
    const put=(u,v,du,dv,h,dy,col,solid=false)=>lbox(s0+u,t0+v,du,dv,YB1+h,dy,col,{solid});
    const rod=(u,v,h,r,dy,col)=>lcyl(s0+u,t0+v,YB1+h,r,dy,col,{solid:false});
    put(1.871,2.244,2.086,.511,0,.867,felt,true);
    put(1.871,2.244,2.145,.566,.867,.057,{tex:'marble',color:0xe8decf,gloss:.35});
    put(1.871,2.244,2.154,.575,.85,.017,edge);
    for(let i=0;i<3;i++){
      const u=1.065+i*.282;
      for(let n=0;n<3-i;n++){
        const h=.924+n*.098;
        put(u,2.241,.241,.216,h,.069,0xeee6d8);
        put(u,2.241,.247,.222,h+.069,.02,0xc49c72);
        put(u,2.241,.043,.229,h+.089,.004,0x803b2d);
      }
    }
    // Paper carry bags, rolled fabric handles, a low wrapping tray.
    for(let n=0;n<2;n++){
      const u=2.322+n*.228;
      put(u,2.148,.193,.112,.924,.239,0xecdccb);
      put(u,2.148,.18,.102,1.163,.002,0xa3876c);
      for(const t of [2.098,2.198]){
        for(const d of [-.054,.054])rod(u+d,t,1.162,.004,.053,0x674d39);
        put(u,t,.111,.007,1.215,.007,0x674d39);
      }
    }
    put(1.897,2.265,.334,.254,.924,.017,0x513b32);
    put(1.897,2.265,.314,.239,.941,.004,0xad8555);
    const lane=[
      [.166,2.796,.166,6.69],[.166,6.69,3.725,6.69],
      [3.725,6.69,3.725,5.516],[3.725,5.516,5.176,5.516],
      [5.176,5.516,5.176,6.67],[1.87,5.39,1.87,3.856],
      [1.87,3.856,6.16,3.856]
    ];
    const posts=new Set();
    for(const [a,b,c,d]of lane){
      const count=Math.ceil(Math.hypot(c-a,d-b)/1.68);
      K.phys.addWall(...P(s0+a,t0+b),...P(s0+c,t0+d),YB1,YB1+.94,.02,'centralcity');
      for(let n=0;n<=count;n++){
        const u=a+(c-a)*n/count,v=b+(d-b)*n/count,key=[u,v].map(x=>x.toFixed(2)).join('/');
        if(posts.has(key))continue;
        posts.add(key);
        rod(u,v,0,.125,.023,0x323031);
        rod(u,v,.023,.073,.031,0x49484a);
        rod(u,v,.054,.021,.79,0x353433);
        rod(u,v,.831,.038,.087,0x453d38);
        rod(u,v,.918,.038,.009,edge);
      }
      put((a+c)*.5,(b+d)*.5,Math.max(.009,Math.abs(c-a)),Math.max(.009,Math.abs(d-b)),.863,.047,0x805245);
    }
    const order=[
      [1.976,3.061],[1.084,3.14],[.713,3.945],[.726,4.826],
      [.807,5.712],[1.444,6.187],[2.365,6.063],[3.045,5.646],
      [3.279,4.837],[4.172,4.627],[5.028,4.62],[5.884,4.783],
      [6.068,5.699],[6.142,6.534]
    ];
    for(const [i,[u,v]] of order.entries()){
      const [a,b]=order[i-1]??[1.89,2.332],angle=R+Math.atan2(b-v,a-u);
      lperson(s0+u,t0+v,YB1,{rotY:angle+.19*Math.sin(7*i+.12)});
    }
    lsign(['한정선','대기 안내'],s0+5.176,t0+6.685,YB1+1.062,.352,.287,'E',{bg:'#754c43',fg:'#f5ead6',font:SERIF,bold:false});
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
    K.stairs(...P(s0-.96,mid),...P(s0,mid),{ya:YB1,yb:fiveLevel,w:t1-t0-.426,mat:0x706a63,nosing:0xede4d5,rails:false});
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
  // Local u follows the facade towards the south, d runs into the
  // restaurant. The position of every serving interaction remains on
  // its original floor even before either room streams in.
  function eastRestaurant(cell,base){
    const [s0,t0,s1,t1]=spBounds(cell.rect_display),mid=(t0+t1)*.5;
    const f=arcadeFrame(K,...P(s0,mid),base,F.N);
    const q=(u,d)=>P(s0+d,mid-u);
    const v=(u,d,y)=>f.xyz(u,-d,y);
    const box=(u,d,h,w,l,t,m,solid=false)=>f.box(u,-d,h,w,l,t,m,solid);
    const disk=(u,d,h,r,t,m,seg=12)=>f.disk(u,-d,h,r,t,m,seg);
    const sign=(str,u,d,h,w,t,fg,opts={})=>f.sign(str,u,-d,h,w,t,fg,opts);
    const person=(u,d,yaw,options={})=>lperson(s0+d,mid-u,base,{rotY:yaw,...options});
    const stop=(u,d,w,l,height,start=0)=>{
      K.phys.addPolyWalls(RECT(s0+d-l*.5,mid-u-w*.5,s0+d+l*.5,mid-u+w*.5),base+start,base+height,.013,'centralcity');
    };
    const meal=tableService(K,cell.name,base,facadeGround);
    const set=(u,d,h,angle,index=0)=>meal.setting(q(u,d),base+h,angle,index);
    return {q,v,box,disk,sign,person,stop,set,finish:()=>meal.finish(),base,mid,s0,s1,width:t1-t0,depth:s1-s0};
  }
  const canteen={
    red:0xaa2725,coal:0x2e2927,steel:{color:0xb1b2ad,gloss:.623},
    white:{color:0xebe9df,gloss:.161},chalk:0xe9e0d1,
    oak:{tex:'wood',color:0xa56b46},table:{tex:'wood',color:0xb3865a},
    pad:0xba4934,porcelain:{tex:'ccEateryTile',gloss:.227},light:{tex:'emit',color:0xffeed6}
  };
  K.texture('ccEateryTile',384,384,(c,w,h)=>{
    const r=K.rand(15831);
    c.fillStyle='#a69480';c.fillRect(0,0,w,h);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const x=i*64,y=j*64;
      const a=c.createLinearGradient(x,y,x+59,y+67);
      const tint=r()>.49;
      a.addColorStop(0,tint?'#efe9dc':'#eee5d3');
      a.addColorStop(.45,tint?'#f3eddf':'#fcf4e6');
      a.addColorStop(1,tint?'#e1d9c9':'#e9dfcf');
      c.fillStyle=a;c.fillRect(x+.67,y+.67,62.86,62.86);
      c.fillStyle='rgba(255,255,255,.47)';
      c.fillRect(x+1,y+1,61,1.4);c.fillRect(x+1,y+1,1.3,61);
      c.fillStyle='rgba(89,79,63,.16)';
      c.fillRect(x+2,y+62,61,1.37);c.fillRect(x+62,y+2,1.27,61);
    }
    for(let i=0;i<7500;i++){
      c.fillStyle=r()>.48?'rgba(118,74,55,.051)':'rgba(255,255,244,.37)';
      c.fillRect(r()*w,r()*h,.57+r()*2,.58+r()*2);
    }
  },[1.31,1.31]);
  function eateryLamp(f,u,d,ceiling,width,bottom,color){
    const {disk}=f,{coal,steel,light}=canteen;
    disk(u,d,ceiling-.041,.083,.048,steel);
    disk(u,d,bottom+.146,.009,ceiling-bottom-.159,coal,7);
    disk(u,d,bottom+.181,width*.246,.091,coal);
    disk(u,d,bottom+.136,width*.49,.064,color);
    disk(u,d,bottom+.088,width*.747,.061,color);
    disk(u,d,bottom+.03,width*.911,.068,color);
    disk(u,d,bottom,width,.037,color);
    disk(u,d,bottom-.014,width*.924,.019,light);
  }
  function cafeTable(f,u,d,opts={}){
    const {box,set,person,stop}=f,{coal,table,steel}=canteen;
    const {height=.764,width=.746,len=.779,seat=true,meals=true,index=0,guests=0}=opts;
    box(u,d,0,.424,.443,.033,coal);
    box(u,d,.033,.088,.09,height-.097,steel);
    box(u,d,height-.083,width*.67,len*.69,.038,coal);
    box(u,d,height-.049,width,len,.049,table);
    stop(u,d,width,len,height);
    if(meals)set(u,d,height,index%2?F.S:F.N,index);
    if(!seat)return;
    for(const n of [-1,1]){
      const a=u+n*(width*.5+.303),y=.452;
      const back=a+n*.194;
      box(a,d,y-.051,.411,.435,.051,0x614432);
      box(a,d,y,.423,.451,.022,0x785341);
      box(back,d,.647,.037,.435,.148,canteen.oak);
      for(const b of [-.168,.168])for(const c of [-.181,.181]){
        box(a+b,d+c,0,.029,.029,b*n>0?.763:.401,coal);
      }
      box(back,d,.57,.032,.416,.032,coal);
      for(const c of [-.18,.18])box(a,d+c,.183,.339,.027,.026,coal);
      stop(a,d,.406,.419,.451);
      if(guests===2||guests===n)person(a,d,n===-1?F.W:F.E,{sit:true,h:n===1?1.617:1.736});
    }
  }
  function drinkCabinet(f,u,d,staff=false){
    const {box,disk}=f,{steel,coal,red,white}=canteen;
    box(u,d,0,1.237,.531,.813,red,true);
    box(u,d,.813,1.279,.564,.049,steel);
    box(u,d-.276,.132,1.107,.019,.596,0x832526);
    for(let i=0;i<3;i++){
      const a=u-.371+i*.371;
      box(a,d,.862,.257,.311,.047,coal);
      box(a,d+.063,.909,.152,.126,.407,steel);
      box(a,d+.025,1.275,.211,.202,.103,red);
      disk(a,d-.068,.914,.069,.231,white);
      disk(a,d-.068,1.145,.072,.023,red);
      disk(a,d-.068,1.168,.011,.119,coal,7);
    }
    if(staff)f.person(u-.163,d+.772,F.N+.11,{shirt:0x992529,outfit:'shirt',pants:0x373535});
  }

  function fiveCheck(f,depth,u0,u1,bottom=.883){
    const {box}=f;
    const n=Math.max(1,Math.ceil((u1-u0)/.225)),du=(u1-u0)/n;
    for(let i=0;i<n;i++){
      const a=u0+(i+.5)*du;
      box(a,depth,bottom+(i%2)*.217,du-.003,.018,.213,canteen.red);
    }
    for(const h of [bottom-.041,bottom+.461])box((u0+u1)/2,depth,h,u1-u0,.024,.017,canteen.red);
  }
  function fiveWindow(f,H){
    const {s0,mid,width,depth,box,stop,person,disk,v,sign}=f;
    const {oak,coal,porcelain,red,white,steel}=canteen;
    // The Blender shopfront includes the fountain, register, awning,
    // menu boards and check tile. Its solid footprints use full extents.
    const [x,z]=P(s0+.34,mid);
    restaurantFront(K,'fiveGuys',x,fiveLevel,z,F.N);
    for(const [u,d,w,l,h]of [
      [-2.52,.11,.135,.33,2.95],[1.14,.11,.14,.33,2.95],
      [2.53,.14,.125,.34,2.90],[-.76,1.87,2.72,.69,.87],
      [-2.791,.26,.35,.64,3.12],[2.791,.26,.35,.64,3.12],
      [.71,1.72,1.13,.70,.925],[-.57,2.40,3.63,.12,2.64],
      [1.882,.16,1.37,.37,2.41]
    ])stop(u,.34+d,w,l,h);
    for(const dir of [-1,1]){
      const side=dir*(width*.5-.064);
      box(side,depth*.5,0,.11,depth,.794,oak,true);
      box(side,depth*.5,.794,.131,depth,.067,coal);
      box(side,depth*.5,.862,.062,depth,.036,steel);
      box(side,depth*.5,.897,.025,depth,1.52,'glass');
      box(side,depth*.5,2.408,.064,depth,.053,coal);
      for(const d of [.084,1.749,3.422,5.068,depth-.077]){
        box(side,d,.85,.097,.086,H-.85,coal);
        box(side-dir*.055,d,.852,.018,.065,1.576,steel);
      }
      box(dir*3.233,.361,0,.436,.486,3.72,porcelain,true);
      box(dir*3.233,.362,.024,.441,.501,.115,coal);
      box(dir*3.233,.362,2.95,.478,.497,.085,oak);
    }
    // Infill only above the supplied arch. Shade the return along the core.
    box(0,.531,3.694,width,.655,H-3.695,porcelain);
    for(const d of [.19,.877]){
      box(0,d,3.757,width,.046,.139,oak);
      box(0,d,3.719,width,.044,.027,canteen.light);
    }
    box(0,depth-.073,0,width-.216,.117,H,porcelain,true);
    box(0,depth-.142,0,width-.223,.036,.149,coal);
    fiveCheck(f,depth-.146,-width*.5+.107,width*.5-.107,.937);
    for(const u of [-2.464,-.008,2.464]){
      box(u,depth-.158,1.773,1.327,.077,1.126,coal);
      box(u,depth-.207,1.817,1.246,.031,1.031,white);
      sign(u<0&&Math.abs(u)>1?'BURGERS':u>1?'SHAKES':'FRIES',
        u,depth-.228,2.338,.989,.218,'#a52827',{bold:true});
      for(const h of [2.04,2.63])box(u,depth-.232,h,.813,.012,.022,red);
    }
    drinkCabinet(f,1.926,1.239,true);
    // Paper cups, cartons and prep ledge behind the shake window.
    box(1.921,2.766,0,1.39,.375,.783,steel,true);
    box(1.921,2.766,.783,1.451,.397,.071,porcelain);
    for(let n=0;n<4;n++){
      const u=1.409+.257*n;
      for(let i=0;i<n+3;i++){
        disk(u,2.721,.854+.036*i,.053,.042,white,10);
        disk(u,2.721,.878+.036*i,.055,.011,red,10);
      }
    }
    // Small peanut stand on the return to the seating area.
    box(-1.951,3.008,0,.762,.381,.784,oak,true);
    box(-1.951,3.008,.784,.798,.407,.063,steel);
    const nuts=[];
    for(let n=0;n<2;n++){
      const u=-2.139+n*.377;
      disk(u,3.005,.847,.155,.128,steel);
      disk(u,3.005,.972,.15,.014,0xa16e49);
      for(let j=0;j<36;j++){
        const q=j*2.383,r=.129*Math.sqrt(j/36);
        nuts.push([...v(u+r*Math.cos(q),3.005+r*Math.sin(q),.985+.024*(1-r/.129)),
          [0xac7443,0xb78858,0xd4a46c][j%3]]);
      }
    }
    K.stockEllipsoids('파이브가이즈 · 땅콩',{rx:.018,ry:.011,rz:.01,seg:6,rings:3},nuts);
    for(const [i,u]of [-1.625,.975].entries()){
      const d=depth-1.65;
      cafeTable(f,u,d,{height:.79,guests:i===0?-1:2});
      eateryLamp(f,u,d,H,.226,2.994,red);
    }
    person(-1.783,1.127,F.S+.117,{outfit:'stripe'});
  }
  function fiveDining(f,H){
    const {width,depth,person,box,sign,set,disk,stop}=f;
    const {white,oak,coal,porcelain,pad,steel,red}=canteen;
    const half=width*.5,D=depth-.141;
    box(0,.312,2.758,width,.531,.648,coal);
    box(0,.464,3.406,width,.422,H-3.406,porcelain);
    box(0,.059,3.411,width,.037,.079,red);
    sign('FIVE GUYS',0,.036,3.094,3.921,.377,'#fffbf4',{bold:true,pxPerM:153});
    for(const dir of [-1,1]){
      const u=dir*(half-.139);
      box(u,.187,0,.253,.32,2.816,oak,true);
      box(u,.021,.036,.275,.031,.086,coal);
      box(u,.021,2.584,.275,.033,.09,steel);
      box(u,depth*.5+.188,.024,.075,depth-.383,2.943,porcelain);
      box(u-dir*.064,depth*.5+.188,.041,.062,depth-.373,.225,coal);
      box(u-dir*.059,depth*.5+.188,1.921,.036,depth-.372,.068,red);
      box(u-dir*.059,depth*.5+.188,1.998,.024,depth-.375,.031,canteen.light);
      for(const d of [1.584,3.548,5.325,6.574]){
        box(u-dir*.042,d,2.281,.09,.067,H-2.281,oak);
        box(u-dir*.094,d,1.94,.124,.123,.287,coal);
        box(u-dir*.179,d,1.918,.046,.121,.304,canteen.light);
      }
    }
    box(0,depth-.078,.015,width-.305,.12,H-.015,porcelain);
    box(0,D,.019,width-.298,.037,.122,coal);
    fiveCheck(f,D-.013,-half+.215,half-.215,.948);
    box(0,D-.019,3.172,width-.289,.042,.133,oak);
    for(const [i,u]of [2.535,-.065,-2.665].entries()){
      // Existing sales point stands 1.2 m ahead of this table.
      cafeTable(f,u,depth*.5,{height:.79,guests:[-1,2,0][i]});
      eateryLamp(f,u,depth*.5,H,.223,2.871,red);
      const seat=depth-.53,table=depth-1.276;
      box(u,seat,.038,2.312,.642,.338,oak);
      box(u,seat,.376,2.346,.664,.094,pad);
      box(u,seat+.243,.47,2.336,.147,.427,0xa4322a);
      box(u,seat+.245,.896,2.343,.159,.028,oak);
      stop(u,seat,2.305,.631,.466);
      for(const dx of [-.801,-.399,0,.399,.801]){
        box(u+dx,seat+.167,.481,.019,.024,.399,0x923329);
        box(u+dx,seat-.325,.373,.021,.018,.086,0x98302a);
      }
      box(u,seat+.277,1.786,1.732,.078,1.072,coal);
      box(u,seat+.217,1.845,1.625,.053,.957,white);
      for(let j=0;j<2;j++){
        box(u,seat+.184,2.043+j*.408,1.024,.008,.016,red);
      }
      sign(['FIVE GUYS','BURGERS','FRIES'][i],u,seat+.173,2.246,1.383,.223,'#ae2825',{bold:true});
      box(u,table,0,.626,.391,.033,coal);
      box(u,table,.033,.082,.116,.671,steel);
      box(u,table,.704,1.381,.696,.063,oak);
      stop(u,table,1.372,.682,.764);
      for(const n of [-1,1]){
        const du=u+n*.361;
        if(i!==1||n===1)set(du,table,.768,F.N);
        if(i===0||i===1&&n===1||i===2&&n===-1){
          person(du,seat-.048,F.N+n*.063,{sit:true,h:i===2?1.724:1.636});
        }
      }
      eateryLamp(f,u,table,H,.189,2.816,red);
    }
    for(const u of [-4.26,4.24]){
      box(u,5.396,0,.751,.814,.826,oak,true);
      box(u,5.396,.825,.768,.836,.052,steel);
      for(let n=0;n<5;n++){
        box(u,5.396,.876+n*.036,.609,.415,.03,coal);
      }
      box(u,5.695,.858,.629,.139,.368,red);
      sign('FIVE GUYS',u,5.622,1.049,.53,.101,'#f4e9d4',{bold:true});
    }
  }
  function fiveGuys(cell){
    const f=eastRestaurant(cell,fiveLevel);
    const H=fiveCeiling-fiveLevel;
    for(const u of [-1,1])for(const shift of [.161,.481]){
      f.box(u*(f.width*.5-shift),f.depth*.5,H-.124,.112,f.depth,.124,canteen.coal);
      f.box(u*(f.width*.5-shift),f.depth*.5,H-.143,.071,f.depth,.022,canteen.light);
    }
    for(const d of [1.26,3.15,f.depth-1.158]){
      f.box(0,d,H-.052,f.width,.081,.052,0xbaada1);
      for(let i=-2;i<=2;i++){
        const u=i*(f.width-.846)/5;
        f.disk(u,d,H-.07,.071,.037,canteen.steel);
        f.disk(u,d,H-.088,.051,.018,canteen.light);
      }
    }
    if(cell.rect_display[0]===1276)fiveWindow(f,H);
    else fiveDining(f,H);
    f.finish();
  }

  function tileArc(f,d,a,b,spring=2.094,rise=.879){
    const {v,box}=f,{porcelain,light,steel,white}=canteen;
    const width=b-a,r=width*.5,span=Math.max(14,Math.ceil(width*5));
    function surface(mat,p,du,dv){
      const [x,y,z]=p[0],q=j=>new K.THREE.Vector3(p[j][0]-x,p[j][1]-y,p[j][2]-z);
      const n=q(1).cross(q(3)).normalize().toArray();
      K.quad(mat,p,n,[[0,0],[du,0],[du,dv],[0,dv]]);
    }
    const edge=(i,depth,offset=0)=>{
      const t=i*PI/span;
      return v(a+r-r*Math.cos(t),depth,spring+offset+rise*Math.sin(t));
    };
    const front=d-.15,back=d+.15;
    for(let i=0;i<span;i++){
      const left=front,right=back;
      const T=(j,k)=>v(a+r-r*Math.cos(j*PI/span),k,spring+rise+.21);
      surface(i%2?white:0xf2eada,[edge(i,left),edge(i+1,left),T(i+1,left),T(i,left)],.208,.446);
      surface(white,[edge(i+1,right),edge(i,right),T(i,right),T(i+1,right)],.208,.446);
      surface(porcelain,[edge(i,left),edge(i,right),edge(i+1,right),edge(i+1,left)],.306,.205);
      for(const direction of [-1,1]){
        const z=d+direction*.154;
        const face=(mat,l,h)=>{
          const points=[edge(i,z,l),edge(i+1,z,l),edge(i+1,z,h),edge(i,z,h)];
          surface(mat,direction===1?points.reverse():points,.254,.026);
        };
        face(steel,0,.019);face(light,.029,.062);
      }
    }
    box((a+b)*.5,d,spring+rise+.21,width,.354,.076,0xddd3bd);
  }
  function chipotleSeating(f){
    const {box,stop,set,person,disk,width,depth,v}=f;
    const {steel,coal,table,oak,porcelain,light}=canteen;
    const stations=[-5.33,-2.21,.91,4.03],top=3.259;
    // The order counter's map arrival is directly opposite bay 3.
    // Keep a full 94 cm reverse step clear of its column and booth.
    const supports=stations.map((u,i)=>i===2?u-.685:u);
    // Parallel colonnades sit on the edges of the dining bays.
    // Seating is confined to alternate bays. Both aisles remain open.
    for(const d of [.306,depth-.281]){
      for(const [i,u]of supports.entries()){
        box(u,d,0,.323,.352,.183,0x796452);
        box(u,d,.183,.279,.299,1.94,porcelain);
        box(u,d,2.086,.354,.349,.082,0xddd0b5);
        box(u,d,2.175,.338,.324,1.008,porcelain);
        if(i===0||i===3)box(u,d,top-.106,.343,.368,.112,porcelain);
        stop(u,d,.317,.338,3.08);
        if(i<3)tileArc(f,d,u+.159,supports[i+1]-.159);
        for(const n of [-1,1]){
          box(u,d+n*.159,1.612,.077,.051,.277,0x604832);
          box(u,d+n*.198,1.663,.083,.066,.175,light);
        }
      }
    }
    for(const [i,u]of stations.entries()){
      const beam=supports[i];
      box(beam,depth*.5,top-.063,.230,depth-.64,.069,0xc7b899);
      box(beam,depth*.5,top-.083,.139,depth-.72,.025,light);
      // Slim brushed-steel high tops on the street side. Chromium
      // ring and foot bar are below the leather seats at each table.
      const edge=1.691,high=i%2===0,h=high?.968:.778;
      box(u,edge,0,.422,.433,.032,coal);
      box(u,edge,.032,.077,.077,h-.089,steel);
      box(u,edge,h-.057,.708,.695,.057,table);
      stop(u,edge,.70,.683,h);
      set(u,edge,h,F.S,i);
      for(const n of high?[-1,1]:[0]){
        const a=u+n*.196,z=edge-.674,k=high?.648:.471;
        disk(a,z,.017,.151,.022,steel);
        disk(a,z,.039,.029,k-.097,steel,8);
        disk(a,z,k-.058,.171,.031,coal,14);
        disk(a,z,k-.027,.176,.049,0x92572e,14);
        disk(a,z,k-.232,.116,.021,steel);
        stop(a,z,.309,.309,k);
      }
      // Deep bent leather booths across the aisle. The rounded return
      // is separate from the straight back and the low toe board.
      const w=[1.168,1.479,1.554,1.687][i],x=u+(i===0?.248:0),z=i===2?5.006:5.146;
      box(x,z,0,w-.081,.575,.331,oak);
      box(x,z,.331,w,.653,.132,0xa76642);
      box(x,z+.252,.463,w,.165,.638,0x8c5031);
      box(x,z+.252,1.101,w+.022,.163,.049,0x603d2b);
      stop(x,z,w-.032,.625,.446);
      for(let j=0;j<6;j++){
        const a=x+(j-2.5)*(w-.157)/6;
        box(a,z+.162,.484,.012,.029,.604,0x754326);
        box(a,z-.326,.346,.012,.01,.101,0x814929);
      }
      for(const n of [-1,1]){
        const a=x+n*(w*.5-.089);
        disk(a,z+.238,.428,.094,.69,0x8e5335);
        disk(a,z+.238,1.118,.093,.033,0x634330);
      }
      box(x,4.375,0,.391,.352,.027,coal);
      box(x,4.375,.027,.089,.09,.689,steel);
      box(x,4.375,.716,w-.147,.638,.059,table);
      stop(x,4.375,w-.168,.633,.774);
      set(x,4.375,.775,F.N,i+1);
      if(i!==2)person(x-.109,z-.057,F.N-.072,{sit:true,h:i%2?1.635:1.748});
      eateryLamp(f,beam,4.39,top-.056,.143,2.406,0x594334);
      eateryLamp(f,beam,edge,top-.056,.151,2.511,0x594334);
    }
  }

  function chipotleBar(f){
    const {width,depth,box,disk,person,stop,q,v}=f;
    const {steel,white,porcelain,oak,coal,light}=canteen;
    const [x,z]=q(0,2.16);
    restaurantFront(K,'chipotle',x,YB1+.035,z,F.N);
    // A 0.90 m worktop isn't a wall of radius 0.90 m. Follow the actual
    // front edge and the staff-side return of the Blender worktop.
    stop(-.17,2.16,6.23,.898,.975);
    stop(0,3.93,6.88,.10,2.745);
    for(const u of [-3.48,3.48])stop(u,2.81,.101,.143,2.03);
    stop(2.525,3.38,1.183,.321,1.536);
    for(const [u,d,a]of [[-2.506,3.303,.11],[-.248,3.215,-.219],[1.531,3.228,.186]]){
      person(u,d,F.N+a,{outfit:'shirt',shirt:0x383433,pants:0x303232});
    }
    const half=width*.5-.124;
    for(const n of [-1,1]){
      const u=n*half;
      box(u,4.453,0,.136,5.464,.12,steel);
      box(u,4.453,.12,.108,5.423,3.111,porcelain,true);
      box(u,4.453,3.207,.147,5.493,.102,0x694636);
      const end=n*3.559;
      tileArc(f,2.812,Math.min(u,end),Math.max(u,end),2.091,.843);
      box(u,2.818,0,.208,.355,3.291,porcelain);
      box(u,2.818,2.131,.252,.389,.041,steel);
    }
    box(0,depth-.176,0,width-.324,.14,3.295,porcelain);
    box(0,depth-.274,.091,width-.345,.061,.339,0x554339);
    for(const n of [-1,1]){
      const u=n*4.682;
      // View through each end bay into the working kitchen and pass.
      box(u,depth-.651,0,2.17,.712,.854,steel,true);
      box(u,depth-.691,.854,2.185,.779,.065,white);
      for(const shift of [-.71,0,.71]){
        const x=u+shift;
        box(x,depth-1.021,.071,.667,.047,.717,0x8a8983);
        box(x,depth-1.057,.664,.279,.064,.034,steel);
        box(x,depth-.71,.919,.536,.524,.028,coal);
        disk(x,depth-.71,.947,.199,.211,steel,13);
        disk(x,depth-.71,1.158,.207,.036,coal,13);
        disk(x,depth-.71,1.19,.044,.036,steel);
      }
      box(u,depth-.718,2.101,2.216,.888,.378,steel);
      box(u,depth-.718,2.478,1.221,.77,.818,0x86827c);
      box(u,depth-1.071,2.081,2.003,.04,.022,light);
      for(let j=-6;j<=6;j++)box(u+j*.149,depth-1.171,2.201,.034,.023,.196,0x535551);
      const apron=n<0?0x67463c:0x5c4944;
      box(u,2.716,0,2.183,.674,.846,apron,true);
      box(u,2.719,.846,2.221,.693,.048,steel);
      for(let i=0;i<14;i++)box(u-.991+i*.152,2.366,.139,.018,.027,.661,0x825b49);
      for(let j=-1;j<=1;j++){
        const a=u+j*.468;
        if(n>0){
          for(let h=0;h<4-j;h++){
            disk(a,2.686,.894+.039*h,.131,.043,0xbd9664,12);
            disk(a,2.686,.928+.039*h,.132,.009,0xeddabc,12);
          }
        }else{
          box(a,2.715,.894,.421,.415,.129,steel);
          box(a,2.715,1.023,.396,.386,.005,0x35332f);
          for(let m=0;m<4;m++)box(a,2.557+m*.103,1.035,.408,.015,.009,0xa8a39a);
        }
      }
    }
    person(-4.657,4.226,F.N-.033,{outfit:'shirt',shirt:0x383637,pants:0x302e2c});
    person(4.3,3.818,F.N+.316,{outfit:'shirt',shirt:0x352f31,pants:0x332f2a});
    box(0,depth-2.143,3.307,width-.233,3.964,.092,porcelain);
    for(const d of [3.68,5.673]){
      box(0,d,3.205,width-.634,.059,.081,coal);
      box(0,d,3.182,width-.661,.036,.023,light);
    }
  }
  function chipotle(cell){
    const f=eastRestaurant(cell,YB1);
    if(cell.rect_display[0]===1344)chipotleBar(f);
    else chipotleSeating(f);
    f.finish();
  }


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
  // Sweet Park, northern arcade. All stations below are in the same
  // December guide coordinates as the pastry islands and Gate 9.
  const northBay=(px,py,angle=F.W)=>arcadeFrame(K,...BP(px,py),YB1,angle);
  const northTrim={color:0xa68554,gloss:.696},northOak={tex:'wood',color:0x764826};
  const northBronze={color:0x493728,gloss:.541},northOpal={tex:'emit',color:0xffebbe};
  const northLime={tex:'marble',color:0xe3daca,scale:[1.673,2.112],gloss:.34};
  const northPearl={color:0xf9f4e9,gloss:.317};
  K.texture('ccIvorySkim',672,384,(g,w,h)=>{
    const random=K.rand(2963981);
    const wash=g.createLinearGradient(0,0,w,.2*h);
    for(const [x,c] of [[0,'#e7ded1'],[.21,'#ede5d7'],[.55,'#f2eadc'],[.85,'#e8ded0'],[1,'#e7ded1']])wash.addColorStop(x,c);
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    for(let i=0;i<12091;i++){
      g.fillStyle=i%3?'rgba(107,91,70,.052)':'rgba(255,244,227,.177)';
      g.fillRect(random()*w,random()*h,.579+random()*1.211,.861+random()*.738);
    }
    for(let i=0;i<67;i++){
      const x=random()*w,y=random()*h;
      g.strokeStyle=i%2?'#9a917b09':'#faf8e723';g.lineWidth=.67+random()*2.728;
      g.beginPath();g.arc(x,y,11+random()*186,random(),2.31*random());g.stroke();
    }
  },[3.811,2.993],{lazy:true});
  const northPlaster={tex:'ccIvorySkim',gloss:.061};
  function arcadeCove(f,x,z,h,d,size=1){
    const {box}=f;
    for(const [w,y,t,m] of [[.356,.036,.103,northLime],[.411,.139,.031,northTrim],
      [.386,.17,.071,northBronze],[.273,.242,.067,northOpal],[.222,.309,.217,northPlaster]]){
      box(x,z,h+y*size,w*size,d,t*size,m);
    }
  }
  // Shallow elliptical shells converge on shadow gaps. Unlike the pastry
  // bay plaster vaults, this arcade runs continuously along the shops.
  function northBarrel(u0,u1,v0,v1,spring,rise,coffers){
    const f=northBay((u0+u1)*.5,v0),{box,xyz}=f;
    const radius=.065*(u1-u0),depth=.13*(v1-v0),steps=32;
    const arch=t=>[-radius*Math.cos(t*PI),spring+rise*Math.sin(t*PI)];
    for(let j=0;j<steps;j++){
      const [x,y]=arch(j/steps),[u,w]=arch((j+1)/steps);
      const a=u-x,b=w-y,len=Math.hypot(a,b);
      const vu=(x+radius)/3.811,vv=(u+radius)/3.811;
      const n=[AX*b/len,-a/len,AZ*b/len];
      K.quad(northPlaster,[xyz(x,0,y),xyz(x,depth,y),xyz(u,depth,w),xyz(u,0,w)],n,
        [[vu,0],[vu,depth/2.993],[vv,depth/2.993],[vv,0]]);
      for(const [z,m] of [[0,-1],[depth,1]]){
        K.quad(northLime,[xyz(x,z,y),xyz(u,z,w),xyz(u,z,5.615),xyz(x,z,5.615)],
          [-EX*m,0,-EZ*m],[[vu,0],[vv,0],[vv,1],[vu,1]]);
      }
      for(let i=1;i<coffers;i++){
        const z=depth*i/coffers;
        for(const [thick,drop,mat] of [[.104,.032,northLime],[.038,.088,northTrim]]){
          entryTubeWorld(xyz(x,z,y-drop),xyz(u,z,w-drop),thick,mat);
        }
      }
    }
    for(const m of [-1,1]){
      if(m<0||u1===1344)arcadeCove(f,m*radius,depth*.5,spring-.323,depth,.814);
      const [x,h]=arch(m<0?.079:.921);
      box(x,depth*.5,h-.071,.093,depth,.084,northBronze);
      box(x,depth*.5,h-.084,.059,depth,.019,northOpal);
    }
    for(let i=0;i<coffers;i++){
      const z=depth*(i+.5)/coffers;
      for(const w of [.313,.687]){
        const [x,h]=arch(w);
        f.disk(x,z,h-.059,.109,.087,northBronze,12);
        f.disk(x,z,h-.068,.081,.038,northOpal,12);
      }
    }
  }

  function northPendant(f,r,drop,pairs){
    // Brass radial stems, brown sockets, opal shades, and a separate
    // crown attachment. Keep clearance above the bakery queues.
    const {disk,xyz}=f;
    const dark=northBronze,m=northTrim;
    const globe=(x,z,y,rad)=>{
      const a=f.at(x,z);
      K.dome({x:a.x,z:a.z,y:YB1+y,rx:rad,ry:rad*1.061,rz:rad,hemi:false,
        seg:10,rings:6,mat:northOpal});
    };
    const y=drop;
    disk(0,0,y-.117,.053,5.125-y,m,10);
    disk(0,0,y-.078,.149,.252,dark,12);
    disk(0,0,y+.031,.179,.081,m,12);
    const rings=pairs?[[r,y+.264,12,0],[r*.579,y+.542,8,PI/8]]:[[r,y+.206,7,0]];
    for(const [radius,h,count,start] of rings)for(let j=0;j<count;j++){
      const a=start+2*PI*j/count,b=start+2*PI*(j+1)/count;
      const x=radius*Math.cos(a),z=radius*Math.sin(a);
      entryTubeWorld(xyz(0,0,h-.334),xyz(x,z,h-.117),.036,m);
      entryTubeWorld(xyz(x,z,h-.158),xyz(radius*Math.cos(b),radius*Math.sin(b),h-.158),.023,dark);
      disk(x,z,h-.202,.028,.147,dark,8);
      disk(x,z,h-.105,.072,.053,m,10);
      globe(x,z,h+.041,pairs?.121:.103);
    }
    globe(0,0,y-.158,pairs?.159:.124);
  }


  function arcadeDeli(){
    const f=northBay(1366.5,320),{box,sign}=f;
    const blue={color:0x224683,gloss:.428},pale={color:0xe4e7df,gloss:.22};
    const chrome={color:0x959b98,gloss:.461},white={tex:'emit',color:0xe5f2f5};
    const black=0x2d3331,timber={tex:'wood',color:0xab7651,scale:[1.52,1.12]};
    const wide=8.513;
    // Stainless cooking line, two pass shelves and a suspended extract hood.
    box(0,-3.482,3.443,wide,6.937,.138,pale);
    box(0,-6.888,.054,wide,.128,3.417,'ccSweetBrick');
    box(0,-6.43,.073,8.281,.768,.822,chrome,true);
    box(0,-6.425,.881,8.291,.809,.096,black);
    for(let j=-5;j<=5;j++){
      const x=j*.731;
      box(x,-6.038,.145,.698,.041,.644,j%3?chrome:0x697370);
      box(x,-5.998,.673,.287,.041,.035,pale);
      if(j>=2){
        box(x,-6.358,.955,.683,.582,.417,j===4?white:chrome);
        box(x,-6.045,1.028,.618,.044,.218,black);
        box(x,-6.006,1.241,.614,.066,.044,chrome);
      }
    }
    box(2.542,-6.346,2.048,3.231,1.057,.359,chrome);
    box(2.548,-6.549,2.406,2.732,.614,1.073,0xb4b8b4);
    box(2.539,-5.801,2.057,3.219,.047,.096,black);
    for(let j=0;j<6;j++)box(1.322+j*.481,-5.761,2.104,.262,.027,.017,chrome);
    for(const h of [1.34,1.895]){
      box(-1.621,-6.541,h,4.449,.426,.063,timber);
      for(let j=0;j<14;j++){
        const x=-3.588+j*.305;
        box(x,-6.492,h+.07,.24,.304,.232,j%3?0xc8b08c:pale);
        box(x,-6.331,h+.101,.174,.018,.072,j%3?0x365987:0x487553);
      }
    }
    // Guide front [1333,320]—[1400,320], no spill into the House passage.
    for(const m of [-1,1]){
      box(m*4.122,-.181,.032,.294,.354,3.294,blue,true);
      box(m*4.123,.015,.171,.247,.052,2.068,northOak);
      box(m*4.124,.043,2.246,.242,.059,.045,northTrim);
      box(m*4.124,-3.469,.061,.098,6.72,.171,blue);
      box(m*4.124,-3.469,2.279,.087,6.716,1.172,'ccSweetBrick');
    }
    box(0,-.184,2.676,wide,.412,.742,blue);
    box(0,-.16,3.419,wide,.453,.089,northBronze);
    box(0,-.087,3.51,wide,.186,.653,'ccSweetBrick');
    box(0,-.042,3.533,wide,.123,.041,northTrim);
    box(0,-.192,2.619,wide,.369,.056,chrome);
    box(0,-.096,2.601,wide-.29,.083,.041,white);
    sign('LENWICH',0,.043,3.067,4.011,.509,'#ffffff',{pxPerM:189});
    for(const z of [-1.163,-3.396,-5.56]){
      box(0,z,3.401,7.719,.187,.088,black);
      for(const i of [-2,-1,0,1,2])box(i*1.523,z,3.385,1.416,.119,.023,white);
    }
    for(const [j,[title,rest]] of [['샌드위치','레니스 샌드위치'],['샐러드','스테이크 샐러드'],
      ['치아바타','다크 치아바타'],['샐러드','구운 연어 샐러드']].entries()){
      const u=(j-1.5)*1.604;
      box(u,-4.149,1.997,1.597,.094,.921,black);
      box(u,-4.091,2.044,1.512,.034,.824,pale);
      box(u,-4.052,2.645,1.494,.041,.211,blue);
      sign(title,u,-4.026,2.749,1.219,.148);
      sign(rest,u,-4.034,2.177,1.441,.135,'#244587',{pxPerM:198});
      for(let n=0;n<3;n++)box(u,-4.058,2.295+n*.093,.831-.124*n,.023,.032,n===1?0x827363:0xba8654);
      for(const m of [-1,1])box(u+m*.523,-4.149,2.867,.039,.039,.613,black);
    }
    // Framed pass-through, till at the left, refrigerated section at the right.
    box(-.361,-.913,.032,6.915,1.024,.794,blue,true);
    box(-.361,-.908,.745,7.023,1.129,.134,northPearl);
    box(-.361,-.399,.094,6.904,.036,.569,timber);
    for(let i=0;i<81;i++)box(-3.733+i*.084,-.373,.126,.033,.038,.522,0x805738);
    box(-.363,-.284,.702,6.973,.066,.058,chrome);
    box(-.363,-.38,.032,6.979,.102,.058,black);
    box(-2.931,-.68,.872,.673,.491,.124,black);
    box(-2.935,-.755,.964,.47,.11,.318,0x343c43);
    box(-2.938,-.69,.999,.384,.029,.214,blue);
    box(.315,-.592,.888,4.947,.061,.428,displayGlass);
    box(.315,-.948,1.319,4.973,.798,.031,displayGlass);
    for(let j=0;j<4;j++)box(-2.157+j*1.647,-.562,.866,.039,.089,.506,chrome);
    box(.314,-.567,1.312,5.004,.081,.041,chrome);
    const fruit=[];
    for(let i=0;i<11;i++){
      const x=-1.879+i*.431;
      box(x,-.978,.874,.422,.562,.078,chrome);
      box(x,-.974,.926,.376,.506,.029,0x64675b);
      const tint=[0x809149,0xc24c3b,0xe9b157,0x728852,0xe1d5bc,0xb56f55][i%6];
      for(let j=-1;j<=1;j++)for(let n=-1;n<=1;n++){
        const p=f.xyz(x+j*.108,-.97+n*.16,.971+.013*Math.cos(i-j+n));
        fruit.push([...p,tint]);
      }
    }
    K.stockEllipsoids('렌위치 · 샐러드 칸',{rx:.061,ry:.036,rz:.087,seg:7,rings:4},fruit);
    for(const [j,x] of [-1.769,-.581,.679,1.763].entries()){
      const z=-1.697;
      box(x,z,.793,1.033,.439,.061,chrome);
      for(const m of [-1,1])box(x+m*.334,-1.552,.668,.079,.358,.142,chrome);
      for(let i=0;i<3;i++){
        const q=x+(i-1)*.323;
        for(const [h,t,colour] of [[.856,.073,0xd99b50],[.931,.027,0x729343],[.96,.05,0x9a503e],
          [1.012,.023,0xf4bb44],[1.038,.079,j%2?0xc49564:0xecbd77]])box(q,z,h,.267,.313,t,colour);
        box(q,z,.84,.082,.338,.312,pale);
      }
    }
    // Freestanding narrow cabinet. Leave a staff passage along the east jamb.
    box(-3.639,-2.364,.043,.846,.853,1.867,pale,true);
    box(-3.644,-1.924,.224,.701,.064,1.368,black);
    for(let j=0;j<3;j++){
      box(-3.639,-1.863,.376+j*.366,.672,.19,.033,pale);
      for(const m of [-2,-1,0,1,2])f.disk(-3.637+m*.113,-1.863,.414+j*.366,.05,.219,
        [0x895038,0x9eb6bb,0xbb6e57][j],8);
    }
    for(const [u,v,shirt,turn] of [[-2.656,-1.989,0x272f46,-.205],[.514,-2.499,0xe9e1cd,.381]]){
      const p=f.at(u,v);
      K.person(p.x,YB1,p.z,{rotY:F.W+turn,shirt,pants:0x243047});
    }
  }


  function arcadeAccessories(){
    const f=northBay(1065,440.8),{box,sign,xyz}=f;
    const rose={color:0xd4ada0,gloss:.491},silver={color:0xbfc3c5,gloss:.697};
    const silverTone=0xd5d7d8,bronze=0xbd9762,ink=0x473e37,canvas=0xe6dacc;
    const stone={tex:'marble',color:0xe0cfc0,scale:[1.67,1.1],gloss:.413};
    const jewelry=[],pearls=[];
    function bust(x,z,h,i){
      const paint=i%3?0xebe4d9:0x6d5849;
      box(x,z,h,.216,.129,.028,northBronze);
      box(x,z,h+.029,.159,.094,.077,paint);
      jewelry.push([...xyz(x,z,h+.151),paint]);
      box(x,z,h+.183,.081,.069,.091,paint);
      const loop=[[-.071,.232],[-.089,.181],[-.067,.147],[0,.091],[.067,.147],[.089,.181],[.071,.232]];
      for(let j=1;j<loop.length;j++){
        const [x1,y1]=loop[j-1],[x2,y2]=loop[j];
        entryTubeWorld(xyz(x+x1,z+.073,h+y1),xyz(x+x2,z+.073,h+y2),.0092,i%2?silver:northTrim);
      }
      pearls.push([...xyz(x,z+.079,h+.089),i%2?silverTone:bronze]);
    }
    // Leave a central break in the front counter. The short wing ends
    // before the connecting market wall at the north-west corner.
    for(const m of [-1,1]){
      const half=m<0?1.383:1.021,x=m*(1.113+half);
      const w=2*half;
      box(x,-.827,.026,w,.674,.629,stone,true);
      box(x,-.826,.024,w+.023,.723,.134,northBronze);
      box(x,-.817,.621,w+.039,.742,.074,northTrim);
      box(x,-.817,.687,w+.015,.722,.033,canvas);
      box(x,-.493,.732,w,.041,.433,displayGlass);
      box(x,-.816,1.146,w+.042,.763,.028,displayGlass);
      for(let k=0;k<3;k++){
        box(x+half*(k-1),-.495,.682,.033,.035,.495,northTrim);
        box(x,-.448,.057+k*.549,w+.026,.034,.036,k?rose:northTrim);
      }
      const n=m<0?3:2;
      for(let j=-n;j<=n;j++)bust(x+.354*j,-.932,.718,j*3+m);
      box(x,-.627,.731,w-.176,.153,.038,ink);
      for(let j=-n*3;j<=n*3;j++){
        box(x+j*.126,-.613,.772,.056,.028,.053,j%2?silver:northTrim);
        pearls.push([...xyz(x+j*.126,-.603,.838),j%4?silverTone:bronze]);
      }
    }
    box(.198,-2.665,.018,2.423,.899,.849,stone,true);
    box(.198,-2.663,.841,2.547,.986,.079,northTrim);
    for(let i=-3;i<=3;i++)bust(.198+i*.326,-2.632,.928,i);
    box(.198,-2.665,.915,2.517,.947,.486,displayGlass);
    // Shop cabinet faces the open entry, with velvet pads and small
    // parcels distributed between the mirror panels.
    box(-.608,-5.091,.028,6.912,.543,2.664,northOak,true);
    for(const i of [-2,-1,0,1,2]){
      const x=-.575+i*1.332;
      box(x,-4.805,.519,1.212,.043,1.916,i%2?0xdecec2:0x9e8774);
      for(let j=0;j<4;j++){
        const h=.558+j*.466;
        box(x,-4.661,h,1.194,.331,.044,northTrim);
        box(x,-4.531,h-.018,1.119,.082,.033,northOpal);
        if(j===1&&i%2===0)for(const n of [-1,0,1])bust(x+n*.341,-4.667,h+.042,i+n);
        else for(let n=0;n<5;n++){
          const a=x+(n-2)*.222;
          box(a,-4.659,h+.044,.18,.213,.117,(n+j+i)%2?rose:canvas);
          box(a,-4.658,h+.158,.189,.224,.041,ink);
        }
      }
    }
    box(-.61,-4.716,2.48,6.943,.391,.221,northBronze);
    box(-.588,-4.672,2.686,6.969,.497,.085,northTrim);
    K.stockEllipsoids('장신구 받침',{rx:.113,ry:.089,rz:.063,seg:10,rings:6},jewelry);
    K.stockEllipsoids('장신구 · 펜던트',{rx:.016,ry:.021,rz:.014,seg:7,rings:4},pearls);
    box(0,-2.655,3.04,7.944,5.39,.131,northLime);
    for(const x of [-3.504,-1.272,1.272,2.947]){
      box(x,-2.648,3.004,.071,5.263,.054,northTrim);
      for(const z of [-1.086,-2.881,-4.473])f.disk(x,z,2.977,.107,.062,northOpal,10);
      box(x,-.744,.06,.079,.081,2.972,northTrim);
      box(x,-1.049,.06,.069,.076,2.972,northTrim);
    }
    box(0,-.583,2.463,7.875,.467,.599,northBronze);
    box(0,-.317,2.525,7.858,.107,.404,rose);
    for(const y of [2.521,2.928])box(0,-.273,y,7.896,.116,.033,northTrim);
    sign('S.style ACC',1.139,-.244,2.74,3.529,.311,'#36271f',{pxPerM:206});
    const clerk=f.at(2.615,-1.992);
    K.person(clerk.x,YB1,clerk.z,{rotY:F.W+.284,shirt:0x282832,pants:0x292422});
  }


  function arcadePopup(){
    const f=northBay(1250.5,320),{box}=f;
    const prunus=0x663239,cream=0xf7ebd5;
    box(0,-3.588,3.267,3.374,6.89,.131,northPlaster);
    box(0,-.146,2.562,3.366,.308,.822,prunus);
    box(0,-.115,3.401,3.399,.226,.732,'ccSweetBrick');
    box(0,-.142,3.327,3.398,.394,.076,northTrim);
    box(0,-.189,2.507,3.388,.406,.074,northTrim);
    f.sign('팝업',0,.024,2.966,1.193,.345,'#f5e5cf',{pxPerM:183});
    for(const m of [-1,1]){
      box(m*1.545,-.161,.038,.231,.286,2.547,prunus,true);
      box(m*1.541,.003,.179,.041,.037,2.316,northTrim);
      box(m*1.099,-1.372,3.231,.116,2.231,.047,northOpal);
    }
    box(-.04,-.976,.028,2.792,.967,.639,northOak,true);
    box(-.04,-.935,.049,2.856,1.162,.118,northBronze);
    box(-.04,-.946,.618,2.865,1.096,.097,northTrim);
    box(-.04,-.955,.711,2.832,1.082,.027,northPearl);
    box(-.04,-.454,.719,2.766,.033,.439,displayGlass);
    box(-.04,-.927,1.165,2.767,1.044,.041,displayGlass);
    box(-.04,-.421,1.143,2.841,.067,.058,northTrim);
    for(let j=0;j<7;j++){
      const x=-1.193+.383*j;
      box(x,-.849,.742,.335,.607,.031,prunus);
      for(let n=0;n<3;n++){
        const z=-1.007+n*.18;
        f.disk(x,z,.776,.084,.097,n%2?cream:0xba773e,10);
        f.disk(x,z,.871,.089,.029,j%2?0x644432:0xb67249,10);
        f.disk(x,z,.896,.029,.022,0xd2a372,7);
      }
    }
    box(0,-4.057,.03,3.316,.516,2.715,northOak,true);
    for(let j=0;j<4;j++){
      box(0,-3.66,.821+j*.457,3.139,.404,.057,northTrim);
      box(0,-3.483,.804+j*.457,3.06,.043,.017,northOpal);
      for(let n=0;n<9;n++){
        const x=-1.286+n*.321,y=.891+j*.457;
        box(x,-3.698,y,.294,.247,.188,(j+n)%3?cream:prunus);
        box(x,-3.696,y+.177,.298,.253,.061,(j+n)%3?prunus:cream);
        box(x,-3.568,y+.033,.122,.014,.078,northTrim);
      }
    }
    const p=f.at(.314,-2.057);
    K.person(p.x,YB1,p.z,{rotY:F.W-.063,shirt:0xebdfd7,pants:0x452d24});
  }

  function northArcade(){
    // The four escalators cross the original barrel between plan
    // x1259 and x1352. Stop the finishes before their second handrail.
    const spans=[1078,1143.5,1208.5,1274.5,1344];
    for(let n=1;n<spans.length;n++){
      const a=spans[n-1],b=spans[n];
      northBarrel(a,b,320.22,439.78,4.031,.996,3);
      const x=(a+b)*.5;
      northPendant(northBay(x,380),n===2?.963:.584,n===2?3.176:3.697,n===2);
      for(const y of [340,419.8])northPendant(northBay(x,y),.461,3.744,false);
    }
    // Overhead returns link the station passage to the high cabinets.
    // Preserve the east wall's turn into the Food Hall access corridor.
    const lid=(a,b,c,d,h,warm=true)=>{
      const f=northBay((a+c)*.5,(b+d)*.5),w=.13*(c-a),l=.13*(d-b);
      f.box(0,0,h,w,l,.156,northPlaster);
      for(const m of [-1,1]){
        f.box((w*.5-.23)*m,0,h-.152,.263,l,.214,northLime);
        f.box((w*.5-.34)*m,0,h-.151,.052,l,.123,northTrim);
        f.box((w*.5-.396)*m,0,h-.097,.063,l,.042,northOpal);
      }
      if(warm){
        const repeat=Math.max(1,Math.round(l/2.753));
        for(let i=0;i<repeat;i++){
          const z=(i+.5)*l/repeat-l*.5;
          f.disk(0,z,h-.051,.161,.079,northBronze,12);
          f.disk(0,z,h-.064,.127,.029,northOpal,12);
        }
      }
    };
    lid(1078,266.07,1116,320.22,3.365);
    lid(1032,397.4,1078,439.78,3.722,false);
    lid(1032,439.78,1258.25,454,4.079,false);
    lid(1344,320.22,1400,342.88,3.921);
    lid(1344,343,1389,439.78,4.094);
    const lobby=northBay(1097,266);
    lobby.box(0,.071,2.951,4.961,.196,.563,northLime);
    lobby.box(0,.208,2.949,4.96,.117,.043,northBronze);
    lobby.box(0,.239,3.001,4.794,.072,.033,northOpal);
    lobby.box(0,.283,3.058,4.556,.087,.241,northBronze);
    lobby.sign('↑  고속터미널역',0,.334,3.174,3.754,.157,undefined,{pxPerM:194});
    const rosette=northBay(1097,320);
    rosette.box(0,.059,3.29,4.983,.203,.911,northLime);
    rosette.box(0,.194,3.411,4.98,.086,.066,northTrim);
    rosette.box(0,.186,3.505,4.898,.077,.037,northOpal);
    const arch=northBay(1298.5,320);
    arch.box(0,-.144,3.346,8.896,.242,1.327,'ccSweetBrick');
    arch.box(0,-.043,3.384,8.862,.193,.052,northTrim);
    arch.box(0,-.036,3.478,8.848,.166,.039,northOpal);
    // Captive cornice over the throat, raised above the three
    // independent storefronts. Keep all trim out of the open void.
    for(const [a,b,h,v] of [[1116,1344,3.906,320.143],[1078,1258.3,3.846,439.53]]){
      const f=northBay((a+b)*.5,v);
      f.box(0,0,h,(b-a)*.13,.168,.247,northLime);
      f.box(0,0,h-.039,(b-a)*.13,.248,.056,northTrim);
      f.box(0,0,h+.144,(b-a)*.13,.195,.043,northOpal);
    }
  }


  // Western wall shops. Plan +X is station +S. Their four thresholds
  // look out towards the first line of dessert islands, across the
  // uninterrupted aisle at x1087..1089. The party walls share piers.
  const dessertFrame=(v,station=1079)=>northBay(station,v,F.S);
  const westTile={tex:'ccSweetBrick',color:0xfffaf5,gloss:.18};
  function wallShopPiers(){
    // One jamb at each party wall centre, rather than two solids 13 cm
    // apart on opposite sides of a tiled wall. Narrow returns keep the
    // pre-existing biscuit and chocolate shop models visible.
    for(const [i,v] of [539.974,595.5,654.5,716.5,777.061].entries()){
      const f=dessertFrame(v),{box}=f,w=i===2||i===3?.33:.47;
      box(0,-.061,.023,w,.384,3.686,westTile,true);
      for(const [h,t,b,d,m] of [[.028,.17,.127,.489,northBronze],[.201,.05,.091,.471,northTrim],
        [.279,.104,.044,.41,northLime],[2.253,.037,.026,.411,northTrim],
        [3.048,.052,.091,.446,northBronze],[3.131,.103,.112,.473,northLime],
        [3.244,.074,.191,.527,northTrim],[3.328,.253,.217,.593,northLime]]){
        box(0,-.061,h,w+b,d,t,m);
      }
      for(const m of [-1,1])box((w*.5-.032)*m,.135,.366,.031,.032,2.632,northTrim);
      box(0,.173,1.669,.132,.111,.613,northBronze);
      box(0,.224,1.728,.109,.109,.491,northOpal);
      for(const h of [1.714,1.941,2.203])box(0,.261,h,.157,.109,.039,northTrim);
    }
  }
  K.detail({name:'스위트파크 · 서측 연속 기둥',floor:'B1',y0:YB1,y1:-.3,poly:BRect(1074,537,1082,779)},wallShopPiers);

  function shopTransom(f,w,h,rise,timber,trim){
    const {xyz,box}=f;
    const radius=(w-.452)*.5;
    const point=(u,d,r=0)=>xyz((radius+r)*Math.cos(u),d,h+(rise+r)*Math.sin(u));
    box(0,-.064,h-.106,w-.356,.276,.131,timber);
    box(0,.079,h-.118,w-.308,.045,.033,trim);
    for(let j=0;j<24;j++){
      const a=j*PI/24,b=(j+1)*PI/24;
      K.triangle(displayGlass,[xyz(0,-.069,h),point(a,-.069),point(b,-.069)],[AX,0,AZ],
        [[.5,0],[.5+.5*Math.cos(a),Math.sin(a)],[.5+.5*Math.cos(b),Math.sin(b)]]);
      K.quad(timber,[point(a,.067),point(b,.067),point(b,.067,.178),point(a,.067,.178)],
        [AX,0,AZ],[[0,0],[.311,0],[.311,.117],[0,.117]]);
      K.quad(northBronze,[point(a,.067),point(b,.067),point(b,-.176),point(a,-.176)],
        [EX*-Math.cos(a),-Math.sin(a),EZ*-Math.cos(a)]);
      entryTubeWorld(point(a,.081,.037),point(b,.081,.037),.036,trim);
      entryTubeWorld(point(a,.071,.148),point(b,.071,.148),.024,trim);
    }
    for(let j=-6;j<=6;j++){
      const x=radius*j/7,t=rise*Math.sqrt(1-(x/radius)**2);
      box(x,-.059,h,.039,.087,t,timber);
      box(x,-.014,h,.014,.013,t,trim);
    }
    const z=.262;
    box(0,-.033,h+z,radius*2*Math.sqrt(1-(z/rise)**2),.122,.042,timber);
  }

  // At the pop-up, the Blender asset is the pair of display tables
  // with the cut bagels and flowered bags. Its local origin is the top.
  // Fit the service room around that asset, with the centre aisle clear.
  function hazRoom(f,w){
    const {box,sign,at,xyz}=f;
    const navy={color:0x273c62,gloss:.323},sugar={color:0xefe6d1,gloss:.26};
    const oak={tex:'wood',color:0xba8b61,scale:[1.308,1.137]};
    const steel={color:0x919899,gloss:.626},ink=0x303238;
    const crust=[0xca863c,0xa15b26,0xd39443,0xbf7843,0xa25829];
    // Folded paper sleeves, alternating rows of crust colour and a
    // shallow lip on the warm tray keep the counter legible at eye level.
    const buns=[];
    function shelf(x,z,h,width,count){
      box(x,z,h,width,.462,.037,oak);
      box(x,z+.217,h+.026,width,.027,.062,northTrim);
      box(x,z+.17,h-.021,width-.077,.029,.032,northOpal);
      for(let i=0;i<count;i++){
        const a=x-width*.5+(i+.5)*width/count;
        for(const d of [-.094,.093])buns.push([...xyz(a,z+d,h+.106),crust[(i+Math.round(z*4+50))%5]]);
        box(a,z+.138,h+.069,.047,.189,.089,i%3===0?navy:sugar);
      }
    }
    // Service end in the negative-Z half of the existing shop cell.
    box(0,-5.953,.053,w-.242,.123,3.123,westTile);
    box(0,-5.497,.05,w-.477,.771,.842,navy,true);
    box(0,-5.477,.868,w-.424,.815,.068,northLime);
    for(let i=-4;i<=4;i++){
      const x=i*.715;
      box(x,-5.096,.156,.674,.076,.644,oak);
      box(x,-5.061,.634,.273,.061,.033,northTrim);
    }
    for(const m of [-1,1]){
      const x=m*2.258;
      box(x,-5.766,.934,1.932,.258,1.814,navy);
      box(x,-5.621,1.029,1.816,.063,1.594,oak);
      for(let j=0;j<4;j++)shelf(x,-5.459,1.126+.389*j,1.721,7);
    }
    box(0,-5.814,1.291,2.227,.166,1.246,northLime);
    box(0,-5.702,1.356,2.081,.081,1.101,navy);
    sign(['HAZ','BAKERY'],0,-5.644,1.913,1.729,.781,'#fff3d4',{font:SERIF,pxPerM:174});
    box(0,-5.413,2.807,w-.343,.764,.126,oak);
    box(0,-5.129,2.753,w-.616,.11,.053,northOpal);
    // Pack station and cooling rack. Leave both sides of the
    // front sampling tables open from the main promenade.
    box(-1.566,-3.747,.059,3.139,.716,.841,navy,true);
    box(-1.566,-3.754,.858,3.206,.778,.088,northPearl);
    for(let j=0;j<18;j++)box(-3.03+j*.174,-3.382,.144,.098,.042,.674,0x385275);
    box(-.711,-3.734,.939,.414,.299,.092,ink);
    box(-.711,-3.723,.99,.331,.088,.286,ink);
    box(-.711,-3.669,1.039,.319,.029,.182,0x587382);
    for(let j=0;j<6;j++){
      const x=-2.806+j*.305;
      for(let a=0;a<j%3+1;a++){
        box(x,-3.727,.941+a*.159,.289,.378,.136,sugar);
        box(x,-3.728,1.071+a*.159,.3,.393,.031,navy);
        box(x,-3.531,.971+a*.159,.144,.018,.051,0x8c6539);
      }
    }
    for(const m of [-1,1])for(const n of [-1,1]){
      box(2.524+m*.581,-3.543+n*.241,.036,.041,.041,2.124,steel);
      f.disk(2.524+m*.581,-3.543+n*.241,.018,.063,.058,ink,9);
    }
    for(let j=0;j<7;j++)shelf(2.524,-3.543,.318+.261*j,1.191,5);
    K.stockEllipsoids('하츠베이커리 · 빵 진열',{rx:.087,ry:.069,rz:.077,seg:8,rings:5},buns);
    box(0,-3.085,3.142,w-.211,5.747,.115,sugar);
    for(let i=-1;i<=1;i++){
      const x=i*2.226;
      box(x,-3.113,3.095,.112,5.487,.065,navy);
      for(const z of [-1.371,-3.269,-4.716]){
        f.disk(x,z,3.016,.097,.113,northTrim,10);
        f.disk(x,z,3.007,.08,.027,northOpal,10);
      }
    }
    box(0,-.111,2.473,w-.356,.312,.592,navy);
    box(0,-.061,2.416,w-.278,.339,.071,northTrim);
    sign('HAZ BAKERY',0,.066,2.765,3.364,.398,'#fff1ca',{pxPerM:202,font:SERIF});
    shopTransom(f,w,3.117,.81,oak,northTrim);
    for(const [x,z,shirt,ang] of [[-1.161,-4.683,0xdedad1,.191],[1.789,-2.335,0x25344f,-.439]]){
      const p=at(x,z);
      K.person(p.x,YB1,p.z,{rotY:F.S+ang,shirt,pants:0x393125});
    }
  }


  function potatoShop(f,w){
    const {box,xyz,at,sign}=f;
    const oak={tex:'wood',color:0x99663d,scale:[1.467,.811]};
    const charcoal={tex:'wood',color:0x493a30,scale:[1.102,1.103]};
    const pine={tex:'wood',color:0xd8b080,scale:[1.447,.826]};
    const steel={color:0x999893,gloss:.512},white=0xede3cb;
    const rnd=K.rand(2588801);
    const chips=[0xd89a3e,0xb68644,0xe8b753,0xc9933e,0xe1a74b,0xb77738];
    function packet(x,z,h,index){
      const c=[0xc9bba4,0xd8d0c2,0x765145,0x996633][index%4];
      box(x,z,h,.167,.091,.264,c);
      box(x,z,h+.253,.183,.054,.045,c);
      box(x,z+.047,h+.063,.129,.012,.097,0x6a4831);
      for(let i=0;i<5;i++)box(x+.023*(i-2),z+.058,h+.061,.012,.008,.083,chips[(index+i)%6]);
      box(x,z+.055,h+.189,.094,.012,.038,index%2?0x5e4530:0xe3d7bd);
    }
    box(0,-5.924,.028,w-.256,.149,3.14,charcoal);
    box(0,-5.447,.013,w-.406,.843,.797,oak,true);
    box(0,-5.427,.811,w-.314,.894,.082,pine);
    for(let j=-10;j<=10;j++)box(.323*j,-5.015,.039,.04,.051,.751,charcoal);
    for(const x of [-2.543,2.543]){
      box(x,-5.741,.901,1.959,.293,1.829,pine);
      for(let j=0;j<4;j++){
        const h=.907+.429*j;
        box(x,-5.482,h,1.893,.38,.057,oak);
        box(x,-5.331,h-.037,1.782,.061,.048,northOpal);
        for(let n=0;n<8;n++)packet(x+(n-3.5)*.219,-5.481,h+.048,n+j);
      }
    }
    // A small steel preparation line is visible through the opening.
    box(.017,-5.833,.906,2.964,.123,1.767,steel);
    box(.017,-5.409,2.227,2.912,.912,.541,steel);
    box(.017,-5.398,2.756,2.387,.782,.418,charcoal);
    box(.017,-4.938,2.227,2.911,.034,.16,northBronze);
    box(.017,-5.069,2.193,2.743,.106,.041,northOpal);
    for(const s of [-1,1]){
      f.disk(s*.726,-5.429,.899,.373,.041,northBronze,16);
      f.disk(s*.726,-5.429,.945,.237,.276,steel,16);
      f.disk(s*.726,-5.429,1.221,.256,.041,white,16);
      f.disk(s*.726,-5.429,1.266,.046,.052,northBronze,10);
    }
    box(0,-3.1,3.064,w-.243,5.801,.125,charcoal);
    for(let x=-3.24;x<3.3;x+=.388)box(x,-3.109,2.967,.094,5.748,.119,oak);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*1.268;
      f.disk(x,-2.744,2.449,.014,.638,northBronze,8);
      f.disk(x,-2.744,2.339,.078,.123,northBronze,12);
      f.disk(x,-2.744,2.166,.182,.181,pine,16);
      f.disk(x,-2.744,2.145,.191,.026,northOpal,16);
    }
    box(0,-.136,2.523,w-.377,.284,.516,charcoal);
    box(0,-.093,2.464,w-.38,.314,.063,pine);
    box(0,-.072,2.998,w-.365,.346,.063,pine);
    sign('이모야 킨지로',0,.023,2.768,3.11,.323,'#ffebca',{pxPerM:192});
    shopTransom(f,w,3.114,.798,charcoal,northTrim);
    // The free end turns back towards the preparation area, with a
    // 1.15 m gap for staff. Product piles use independent random slants.
    box(.356,-1.08,.028,5.913,1.161,.819,charcoal,true);
    box(.356,-1.085,.797,6.021,1.224,.071,pine);
    box(.356,-.466,.042,6.011,.083,.171,northBronze);
    for(let j=0;j<54;j++)box(-2.508+j*.107,-.481,.21,.054,.056,.572,oak);
    box(1.112,-1.181,1.233,4.292,.731,.043,displayGlass);
    box(1.104,-.783,.891,4.271,.024,.361,displayGlass);
    for(let i=0;i<5;i++)box(-1.024+i*1.071,-.793,.865,.034,.045,.408,northTrim);
    box(1.113,-.766,1.226,4.363,.036,.035,northTrim);
    for(let j=0;j<7;j++){
      const u=-.713+j*.607;
      box(u,-1.149,.865,.573,.671,.071,steel);
      for(const m of [-1,1])box(u+.272*m,-1.166,.915,.028,.669,.078,steel);
      for(let n=0;n<26;n++){
        const x=u+(rnd()-.5)*.354,z=-1.144+(rnd()-.5)*.413;
        const h=.939+n*.0029,a=rnd()*PI,L=.073+.048*rnd();
        const dx=L*Math.cos(a),dz=L*Math.sin(a),colour=j===3||j===6?0x6d4235:chips[Math.floor(rnd()*6)];
        entryTubeWorld(xyz(x-dx,z-dz,h),xyz(x+dx,z+dz,h+.018*rnd()),.024,colour);
      }
      box(u,-.635,.861,.328,.087,.124,0xf8eed8);
      box(u,-.579,.932,.21,.013,.018,charcoal);
      box(u,-.579,.892,.11,.013,.023,0xaa7642);
    }
    for(let j=0;j<5;j++){
      packet(-2.361+j*.241,-.866,.861,j);
      packet(-2.368+j*.241,-1.149,.861,j+2);
    }
    box(-1.897,-1.441,.867,.449,.163,.319,northBronze);
    box(-1.88,-1.349,.932,.391,.047,.222,0x72756e);
    for(const [x,z,c,t] of [[-.853,-2.28,0xf0e7d6,-.089],[1.247,-3.791,0x47392d,.327]]){
      const p=at(x,z);K.person(p.x,YB1,p.z,{shirt:c,pants:0x323127,rotY:F.S+t});
    }
  }

  function chocolatePortal(f,w){
    const copper={color:0xc37d57,gloss:.523},dark=0x58302c;
    const {box,sign}=f;
    // The L-case and the suspended menu screens already belong to the
    // shop model. Set the portal outside it and keep its open south end.
    box(0,.028,3.299,w-.39,.137,.419,copper);
    box(0,.047,3.707,w-.124,.189,.084,northLime);
    box(0,.055,3.276,w-.383,.209,.047,dark);
    box(0,.082,3.723,w-.173,.104,.028,northTrim);
    box(0,.083,3.316,3.901,.087,.389,dark);
    sign('PIERRE MARCOLINI',0,.141,3.506,3.409,.237,'#f4ddc4',{pxPerM:201,font:SERIF});
    for(const m of [-1,1]){
      const x=m*(w/2-.286);
      box(x,.041,.067,.103,.271,3.214,copper);
      box(x,.183,.058,.081,.039,3.241,northTrim);
      box(x,.117,.053,.137,.201,.171,dark);
    }
  }

  function westDesserts(cell){
    const [,a,,b]=cell.rect_display,f=dessertFrame((a+b)*.5),w=.13*(b-a);
    if(cell.name==='하츠베이커리'){
      hazRoom(f,w);
      const [x,z]=BP(1071,570),[s,t]=BPst(1071,570);
      lbox(s,t,.77,2.55,YB1,.84,0xf1debe,{skip:['top','bottom','e','w','n','s']});
      hazBakery(K,x,YB1+.80,z,R);
      return;
    }
    if(cell.name==='이모야 킨지로'){
      potatoShop(f,w);return;
    }
    if(cell===chocolateCell){
      chocolatePortal(f,w);drawChocolatier();return;
    }
  }

  // The south edge is set out from the floor guide in the same frame as
  // the pastry hall. The north-facing shops use local +X to the viewer's
  // right, i.e. towards west on the printed plan.
  function southRoom(px,py,angle=F.E){
    const f=northBay(px,py,angle);
    const box=(u,d,h,w,l,t,m,solid=false)=>f.box(u,-d,h,w,l,t,m,solid);
    const disk=(u,d,h,r,t,m,n=12)=>f.disk(u,-d,h,r,t,m,n);
    const sign=(str,u,d,h,w,t,fg,o={})=>f.sign(str,u,-d,h,w,t,fg,o);
    const v=(u,d,h)=>f.xyz(u,-d,h),q=(u,d)=>f.at(u,-d);
    const tube=(a,b,r,m)=>entryTubeWorld(v(...a),v(...b),r,m);
    const person=(u,d,yaw,opts={})=>{
      const {x,z}=q(u,d);
      K.person(x,YB1,z,{rotY:yaw,...opts});
    };
    const shape=(mat,g,uv,reverse=false)=>{
      const p=g.map(a=>v(...a));
      const [x,y,z]=p[0],delta=i=>new K.THREE.Vector3(p[i][0]-x,p[i][1]-y,p[i][2]-z);
      const normal=delta(1).cross(delta(3)).normalize();
      K.quad(mat,p,normal.toArray(),uv);
      if(reverse)K.quad(mat,[p[3],p[2],p[1],p[0]],normal.negate().toArray(),[uv[3],uv[2],uv[1],uv[0]]);
    };
    return {box,disk,sign,v,q,tube,person,shape};
  }
  // Printed and woven materials for the shop. The hanging cloth, bags
  // and folded ends intentionally use original non-logo motifs.
  const southPrints=[
    ['#f8f1de','#285946','#d46632','#e69642'],
    ['#e9dfc9','#302a27','#ab3932','#3a3330'],
    ['#f3eee3','#344877','#6381a7','#dbb466'],
    ['#e6ae91','#e7d2b2','#9d4035','#b52e2f']
  ].map((inks,i)=>{
    const name='ccCottonPrint'+i;
    K.texture(name,384,384,(g,w,h)=>{
      const rand=K.rand(54928+i);
      g.fillStyle=inks[0];g.fillRect(0,0,w,h);
      for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){
        const x=a*96,y=b*96;
        g.save();g.translate(x,y);
        g.fillStyle=inks[1+(a+b)%2];
        if(i%2){
          g.rotate(PI*.5*((a+2*b)%4));
          for(let k=0;k<3;k++){
            g.beginPath();
            g.lineWidth=9;
            g.strokeStyle=inks[1+(b+k)%3];
            g.arc(-31,26,19+11*k,-PI*.51,.022);g.stroke();
          }
          g.beginPath();g.arc(19,-24,10,0,2*PI);g.fill();
        }else{
          g.rotate(.23+a*.36+b*.51);
          for(let k=0;k<4;k++){
            g.fillStyle=inks[1+((k+b)%2)];
            g.beginPath();
            g.moveTo(0,-5);g.bezierCurveTo(-13,-9,-18,-24,2,-42);
            g.bezierCurveTo(17,-22,14,-9,0,-5);g.fill();
            g.rotate(PI*.5);
          }
          g.fillStyle=inks[3];g.beginPath();g.arc(0,0,7,0,2*PI);g.fill();
        }
        g.restore();
      }
      for(let x=0;x<384;x+=2){
        g.fillStyle=x%4?'rgba(37,35,30,.06)':'rgba(255,255,255,.088)';
        g.fillRect(x,0,.72,384);g.fillRect(0,x,384,.8);
      }
      for(let a=0;a<13000;a++){
        g.fillStyle=rand()<.67?'rgba(247,243,231,.21)':'rgba(37,35,30,.07)';
        g.fillRect(383*rand(),383*rand(),1.8*rand(),2.24*rand());
      }
    },[.793,.793]);
    return {tex:name};
  });
  function cloth(f,c,d,h,w,dy,ink,waves=3,ripple=.042){
    const n=waves*7;
    const at=(i,j)=>{
      const k=i/n;
      return [c+(k-.5)*w,d+ripple*Math.sin(k*waves*PI*2+.611),
        h+dy*j+(j===0?.019*Math.cos(PI*(6*k+.51)):0)];
    };
    for(let i=0;i<n;i++){
      const u=i*w/n/.776,a=(i+1)*w/n/.776,v=dy/.776;
      f.shape(ink,[at(i,0),at(i+1,0),at(i+1,1),at(i,1)],[[u,0],[a,0],[a,v],[u,v]],true);
    }
  }
  function carryBag(f,u,d,y,i){
    const m=southPrints[i%4],{box,tube}=f;
    const loop=[0x325346,0x34302e,0x344168,0xca7448][i%4];
    box(u,d,y,.306,.093,.267,m);
    box(u,d,y+.267,.282,.076,.004,0x322d29);
    for(const s of [-1,1]){
      const at=k=>[u+.086*Math.cos(k*PI/7),d+s*.042,y+.265+.132*Math.sin(k*PI/7)];
      for(let k=0;k<7;k++)tube(at(k),at(k+1),.014,loop);
    }
  }
  function textileTable(f){
    const {box,disk,tube,sign,person}=f;
    const maple={tex:'wood',color:0xbe9b68};
    const cream=0xf3ebda;
    box(0,5.249,0,1.776,.457,.699,maple,true);
    box(0,5.249,.699,2.294,.844,.067,cream,true);
    box(0,5.249,.766,2.241,.788,.005,maple);
    for(let i=0;i<4;i++){
      const u=-.104+i*.269;
      for(let j=0;j<2;j++){
        const d=5.093+j*.262;
        const col=[0x56413b,0x803932,0x40634b,0x466481][(i+j)%4];
        disk(u,d,.771,.092,.012,cream);
        disk(u,d,.783,.058,.121,col);
        disk(u,d,.878,.059,.019,cream);
        disk(u,d,.904,.057,.004,cream);
        disk(u,d,.908,.048,.003,0x4e453a);
        const ring=k=>[u+.059+.031*Math.sin(k*PI/6),d,.844+.037*Math.cos(k*PI/6)];
        for(let a=0;a<6;a++)tube(ring(a),ring(a+1),.012,col);
      }
    }
    for(let j=0;j<5;j++){
      box(-.709,5.196,.771+.044*j,.483,.349,.043,southPrints[(j+1)%4]);
    }
    box(.889,5.324,.772,.292,.153,.031,0x363435);
    box(.889,5.324,.799,.11,.062,.196,0x28272b);
    box(.889,5.291,.903,.335,.047,.187,0x33373a);
    box(.889,5.266,.916,.301,.009,.151,0x879493);
    person(.581,5.989,F.E-.136,{shirt:0x2b2d2b,outfit:'stripe'});
    sign('marimekko',0,6.532,2.279,2.147,.441,'#272325',{bold:true,font:SERIF});
  }

  function southTextiles(){
    // Threshold 5.72 m wide. Keep the entrance and both sides of
    // the table free. Two offset panels hang from independent rods.
    const f=southRoom(1112,842),{box,sign,disk,person,tube,shape}=f;
    const birch={tex:'wood',color:0xc6a26b},cream=0xf2eedf,ink=0x36332e;
    box(0,3.362,.021,5.645,6.685,.016,birch);
    box(0,6.627,0,5.54,.095,3.164,cream,true);
    box(0,3.348,3.147,5.648,6.606,.117,cream);
    box(0,.674,2.694,5.674,.279,.627,cream);
    sign('marimekko',0,.513,3.021,3.001,.476,'#141412',{font:SERIF,bold:true,pxPerM:246});
    for(const dir of [-1,1]){
      box(dir*2.774,3.598,0,.121,6.081,3.157,cream,true);
      box(dir*2.679,3.602,.026,.083,6.067,.112,birch);
      box(dir*2.699,.729,0,.253,.285,2.704,birch,true);
      box(dir*1.915,1.114,0,1.323,.826,.139,birch,true);
      box(dir*1.915,1.114,.139,1.353,.861,.033,cream);
      K.phys.addPolyWalls([f.q(dir*1.915-.641,.684),f.q(dir*1.915+.641,.684),
        f.q(dir*1.915+.641,1.532),f.q(dir*1.915-.641,1.532)].map(v=>[v.x,v.z]),YB1,YB1+2.67,.019,'centralcity');
      for(const [idx,z]of [.801,1.471].entries()){
        box(dir*1.92,z,2.647,1.33,.026,.03,ink);
        cloth(f,dir*1.921,z,idx===0?.924:.201,1.236,idx===0?1.719:2.442,
          southPrints[(idx+(dir===1?1:2))%4],4,.036);
      }
      carryBag(f,dir*1.683,1.011,.172,dir===1?1:3);
      for(let i=0;i<3;i++){
        box(dir*2.073,.967,.172+i*.038,.314,.236,.037,southPrints[(i+1)%4]);
      }
      for(const z of [1.657,2.651,4.259,5.634]){
        box(dir*2.396,z,.026,.036,.04,2.205,ink);
      }
      // Powder-coated rails and individual hangers project from the sides.
      box(dir*2.394,3.669,2.196,.035,4.063,.036,ink);
      box(dir*2.396,3.652,.108,.531,4.051,.076,birch,true);
      for(let j=0;j<10;j++){
        const z=1.772+j*.264;
        const x=dir*(2.372+.039*Math.sin(j*1.8));
        tube([x,z,2.193],[x,z,2.043],.012,ink);
        for(const n of [-1,1])tube([x,z,2.049],[x+n*.231,z,1.948],.027,birch);
        const m=southPrints[(j+(dir>0?1:2))%4];
        cloth(f,x,z,1.006-.089*(j%3),.437,1.018+.089*(j%3),m,2,.027);
        box(x,z+.022,1.026,.423,.048,.865,m);
      }
      for(const z of [4.403,4.875,5.336]){
        for(const y of [.749,1.382]){
          box(dir*2.334,z,y,.567,.46,.026,birch,true);
          carryBag(f,dir*2.272,z,y+.026,Math.round(y*4+z));
        }
      }
      box(dir*2.334,4.891,2.112,.567,1.44,.06,birch);
      box(dir*2.334,4.89,2.092,.496,1.372,.019,{tex:'emit',color:0xffebcb});
    }
    // A curved suspended band threads through the two layers and rises
    // above the entrance. It is a winter installation, above the clear width of the door.
    for(const side of [-1,1]){
      const point=(a,h)=>[side*(.27+2.414*a),1.136+.155*Math.sin(a*5.84),
        2.528-.126*a-.981*a*a+.036*Math.sin(a*11)+h];
      for(let i=0;i<32;i++){
        const a=i/32,b=(i+1)/32;
        shape(0x265f40,[point(a,-.121),point(b,-.121),point(b,.123),point(a,.123)],
          [[0,0],[1,0],[1,1],[0,1]],true);
        tube(point(a,.122),point(b,.122),.023,0x1e4930);
        tube(point(a,-.122),point(b,-.122),.02,0x204631);
        if(i%10===0){
          const [u,d,h]=point(a,.12);
          box(u,d,h,.006,.006,3.144-h,0x766b57);
        }
      }
    }
    box(0,1.136,2.415,.56,.02,.239,0x23583a);
    for(const u of [-1.602,0,1.602]){
      box(u,3.417,3.047,.072,5.931,.063,ink);
      for(let k=0;k<6;k++){
        const d=.779+k*.953;
        disk(u,d,2.947,.052,.129,ink);
        disk(u,d,2.932,.049,.023,{tex:'emit',color:0xfff3dd});
      }
    }
    textileTable(f);
    person(-1.526,3.184,F.S+.212,{outfit:'cardigan'});
    person(1.409,2.114,F.N-.153,{outfit:'knit'});
  }

  K.texture('ccWinterGallery',640,384,(g,w,h)=>{
    // Original night landscape for the illuminated entry. No licensed
    // event graphics, characters or product artwork are reproduced.
    const r=K.rand(20874),sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#0d2849');sky.addColorStop(.57,'#416991');sky.addColorStop(1,'#e6ada6');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#fff4da';g.beginPath();g.arc(173,121,63,0,2*PI);g.fill();
    for(let i=0;i<3;i++){
      g.fillStyle=['#7994ac','#e5e5d8','#fbf5e9'][i];g.beginPath();g.moveTo(0,h);
      for(let j=0;j<=80;j++){
        g.lineTo(j*8,236+i*39+23*Math.sin(j*.11+i*2)+8*Math.sin(j*.038+i));
      }
      g.lineTo(w,h);g.closePath();g.fill();
    }
    for(let i=0;i<29;i++){
      const x=r()*w,y=253+r()*73,H=r()**1.5*133+20;
      g.fillStyle=i%5===0?'#f1b66d':i%4===0?'#23615c':'#153e46';
      for(let j=0;j<3;j++){
        const dy=y-H*.226*j,k=H*(.25-j*.036);
        g.beginPath();g.moveTo(x-k,dy);g.lineTo(x+k,dy);g.lineTo(x,dy-H*.49);
        g.closePath();g.fill();
      }
    }
    for(let i=0;i<408;i++){
      g.fillStyle=i%4===0?'rgba(255,255,255,.44)':'#e7f4f9';
      g.beginPath();g.arc(r()*w,r()*h,.76+2.24*r()**3,0,PI*2);g.fill();
    }
    g.fillStyle='rgba(11,28,47,.16)';
    for(let i=0;i<h;i+=3)g.fillRect(0,i,w,.69);
    for(let i=0;i<w;i+=5)g.fillRect(i,0,.66,h);
  },[3.626,2.17]);
  function southArts(){
    const f=southRoom(1136,829.5,F.N);
    const {box,disk,person,shape,sign,v}=f;
    const stone={tex:'marble',color:0xebe5d7,gloss:.187};
    const black={color:0x2e2c29,gloss:.519},steel={color:0xbeb7a8,gloss:.572};
    const dark={tex:'wood',color:0x5e4837};
    const opal={tex:'emit',color:0xfff1d2};
    const colors=[0xd79f66,0x375b73,0x514454,0xbf622f,0x3c6866,0xc39440];
    box(0,4.789,.021,5.286,9.557,.015,stone);
    box(0,4.788,3.212,5.286,9.575,.124,0xefe9df);
    box(-2.548,4.78,.049,.103,9.494,3.166,dark);
    box(0,9.448,.033,5.133,.122,3.187,black);
    box(0,.167,2.724,5.286,.334,.584,black);
    sign('ANOTHER  PALM',0,-.009,3.011,3.381,.328,'#f5ecdc',{bold:true,pxPerM:178});
    box(2.475,.215,0,.28,.352,2.73,steel,true);
    box(-2.475,.215,0,.28,.352,2.73,steel,true);
    box(2.463,4.833,2.793,.306,9.548,.488,black);
    lsign('ANOTHER  PALM',...BP(1173,849.91),YB1+3.036,3.792,.274,'W',
      {bg:null,fg:'#fff6df',font:SERIF,bold:true,pxPerM:164});
    // LED entrance panels stay shallow on the door jambs. A panorama
    // at the far end draws the eye through the open gallery.
    for(const u of [-1,1]){
      const x=u<0?-1.921:2.389,r=u<0?.398:.163;
      box(x,.198,.032,2*r+.044,.223,2.682,black,true);
      const q=u<0?.133:.615;
      shape('ccWinterGallery',[[x-r,.066,.119],[x+r,.066,.119],[x+r,.066,2.642],[x-r,.066,2.642]],
        [[q,0],[q+r*.471,0],[q+r*.471,1],[q,1]]);
    }
    const pano=(d,w,h)=>{
      const a=w*.5;
      shape('ccWinterGallery',[[-a,d,h],[a,d,h],[a,d,h+2.312],[-a,d,h+2.312]],
        [[0,0],[1,0],[1,1],[0,1]]);
      for(const y of [h-.028,h+2.312])box(0,d-.008,y,w+.071,.048,.028,steel);
      for(const n of [-1,1])box(a*n,d-.008,h,.026,.052,2.312,steel);
    };
    pano(9.381,4.203,.518);
    // Preserve the time-gated installation on its exact plinth and at
    // its existing height. All neighbouring gifts are outside its bounds.
    const [s,t]=BPst(1173,817.5),[x,z]=P(s,t);
    anotherPalmEdition(K,x,YB1+1.155,z,F.E+PI);
    box(-1.561,4.81,.036,.793,2.374,.98,black,true);
    box(-1.561,4.81,1.016,.966,2.459,.038,opal);
    box(-1.561,4.81,1.054,.996,2.463,.101,stone);
    const gifts=(u,d,h,w,l,n)=>{
      for(let i=0;i<n;i++){
        const y=h+i*.082;
        box(u,d,y,w,l,.071,colors[(n+i)%6]);
        box(u,d,y+.071,w+.003,l+.003,.008,0xf3eddb);
        box(u,d,y+.079,.038,l+.006,.003,0xaa8648);
      }
    };
    for(const n of [-1,1]){
      const d=4.81+n*2.539;
      box(-1.656,d,.033,.953,2.366,.667,dark,true);
      box(-1.656,d,.7,1.035,2.431,.064,stone);
      for(let i=0;i<5;i++){
        const z=d+(i-2)*.432;
        gifts(-1.884,z,.764,.313,.294,1+((i+2+n)%4));
        gifts(-1.446,z,.764,.263,.234,1+((i+1)%3));
      }
      for(const y of [1.494,2.192]){
        box(-2.246,d,y,.516,2.549,.062,steel);
        box(-2.09,d,y-.031,.132,2.438,.029,opal);
        for(let j=0;j<6;j++){
          const z=d+(j-2.5)*.389;
          box(-2.217,z,y+.062,.211,.261,.304,colors[(j+1)%6]);
          box(-2.106,z,y+.103,.026,.143,.107,0xede3ba);
        }
      }
    }
    // Abstract brass and ceramic mobiles occupy the opposite end;
    // the large doorway along the south face remains open.
    box(.015,8.749,.036,3.977,.736,.527,0xab8655,true);
    box(.015,8.749,.563,4.024,.767,.05,0xe9dcc5);
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.45;
      const h=.181+.088*Math.sin(i*2.073);
      disk(u,8.742,.613,.16,h,black);
      disk(u,8.742,.613+h,.115,.026,steel);
      disk(u,8.742,.633+h,.043,.067,steel);
      const q=f.q(u,8.742);
      K.dome({...q,y:YB1+.823+h,rx:.123,ry:.143,rz:.13,hemi:false,
        seg:12,rings:7,mat:colors[i%6]});
    }
    box(2.374,1.736,.041,.416,1.438,.843,dark,true);
    box(2.374,1.736,.884,.44,1.503,.061,stone);
    gifts(2.372,1.409,.945,.33,.407,2);
    carryBag(f,2.333,2.123,.945,1);
    person(2.389,2.977,F.N+.154,{outfit:'suit',shirt:0x333235});
    person(-.618,7.792,F.S-.237,{outfit:'cardigan'});
    for(const u of [-1.842,0,1.839]){
      box(u,4.8,3.154,.071,8.991,.068,black);
      for(let i=0;i<10;i++){
        const d=.595+i*.946;
        disk(u,d,3.021,.048,.133,black,9);
        disk(u,d,3.017,.043,.009,opal,9);
      }
    }
  }


  function walnutRoom(){
    // Keep the photographed walnut irons and package rack. The small
    // cabinet now sits inside a shop, with the baking pass along its back.
    const f=southRoom(1223,754.5,F.N),{box,sign,disk,person,tube,v}=f;
    const [s,t]=BPst(1232,754.5),[x,z]=P(s,t);
    buchangWalnutCounter(K,x,YB1,z,F.N);
    K.phys.addPolyWalls(RECT(s-.43,t-2.15,s+.52,t+2.15),YB1,YB1+.94,.015,'centralcity');
    const oak={tex:'wood',color:0x905933},paper=0xe9dcbd,ink=0x3a2e23;
    const steel=canteen.steel;
    box(0,2.717,.021,5.802,5.37,.014,oak);
    box(0,2.712,3.078,5.808,5.361,.109,paper);
    box(0,5.358,.022,5.751,.085,3.057,paper,true);
    box(0,5.219,.151,5.711,.121,2.33,oak);
    box(0,4.922,.034,4.853,.604,.727,oak,true);
    box(0,4.923,.761,4.936,.699,.079,paper);
    for(const n of [-1,1]){
      box(n*2.813,2.67,0,.147,5.265,3.135,oak,true);
      box(n*2.659,.422,0,.221,.563,2.619,oak,true);
      box(n*2.659,.14,.022,.245,.061,.127,ink);
      for(const off of [-.084,0,.084])box(n*2.659+off,.136,.158,.021,.051,2.45,0xb3895d);
      box(n*2.42,1.719,.028,.533,2.014,.863,oak,true);
      for(let i=0;i<6;i++){
        const u=n*(2.257+i*.084);
        box(u,1.69,1.641,.031,2.664,.079,oak);
      }
      for(const y of [1.193,1.623,2.071]){
        box(n*1.546,4.991,y,1.296,.363,.031,paper);
        for(let i=0;i<5;i++){
          const u=n*1.546+.237*(i-2);
          box(u,4.975,y+.031,.219,.211,.236,i%2?ink:paper);
          box(u,4.868,y+.064,.035,.007,.181,i%2?0xc6a371:ink);
        }
      }
    }
    for(let n=0;n<14;n++){
      const u=(n-6.5)*.39;
      box(u,2.916,2.947,.084,4.791,.131,oak);
      if(n%3===1)box(u,2.716,2.934,.038,3.942,.016,canteen.light);
    }
    box(0,.369,2.494,5.711,.489,.519,oak);
    box(0,.118,2.499,5.715,.031,.035,ink);
    sign('부창제과',0,.112,2.759,1.681,.274,'#fff6df',{font:SERIF,bold:true,pxPerM:242});
    for(const n of [-1,1]){
      box(n*1.631,.11,2.748,.94,.018,.014,0xdab185);
      disk(n*1.723,.902,2.066,.053,.912,ink);
      disk(n*1.723,.902,2.055,.146,.065,ink);
      disk(n*1.723,.902,1.78,.114,.275,canteen.light,14);
      disk(n*1.723,.902,1.761,.144,.034,ink);
    }
    box(0,4.977,.849,1.446,.657,1.306,steel,true);
    for(const h of [.918,1.273,1.628]){
      box(0,4.625,h,1.287,.048,.281,0x524033);
      box(0,4.586,h+.123,1.163,.026,.075,0x91653b);
      box(0,4.561,h+.229,.706,.031,.019,steel);
    }
    box(0,4.887,2.173,1.63,.721,.138,steel);
    box(0,5.054,2.311,.735,.457,.754,steel);
    const bread=[];
    for(const n of [-1,1]){
      const u=n*1.46;
      box(u,2.805,.023,1.258,.466,.77,oak,true);
      box(u,2.811,.793,1.27,.477,.047,steel);
      box(u,2.81,.84,1.137,.437,.038,ink);
      for(let i=0;i<7;i++)for(let j=0;j<3;j++){
        const a=u+(i-3)*.148,b=2.813+(j-1)*.122;
        bread.push([...v(a,b,.899),[0xad6532,0xb46e37,0xcc8a4b][(i+j)%3]]);
        box(a,b,.928,.008,.063,.006,0x774128);
      }
    }
    K.stockEllipsoids('부창제과 · 조리실 철판',{rx:.049,ry:.036,rz:.043,seg:8,rings:5},bread);
    person(-.913,2.103,F.N+.16,{outfit:'shirt',shirt:0xf3e9cf,pants:0x4f4537});
    person(1.388,3.708,F.N-.063,{outfit:'shirt',shirt:0x6e4732,pants:0x393231});
  }
  function teaRoom(cell,caseRect,index){
    const f=southRoom(1304.5,731),{box,sign,disk,person,shape}=f;
    const bamboo={tex:'wood',color:0xb68b5a},wood={tex:'wood',color:0x705337};
    const cloth=0xe7dcbd,light=canteen.light;
    spVitrine(caseRect,index,false,false,(s,t)=>{
      const [x,z]=P(s,t);
      chageeCounter(K,x,YB1,z,F.E);
      K.phys.addWall(...P(s-3.22,t-2.55),...P(s+3.22,t-2.55),YB1,YB1+3.14,.055,'centralcity');
    });
    // Shadow slot between the lattice and the arcade vault.
    box(0,2.95,3.198,7.059,5.832,.071,bamboo);
    for(const n of [-1,1]){
      if(n<0){
        // The east end is a service opening along the narrow through
        // aisle. The lattice hangs from the soffit behind the crosswalk.
        box(-3.419,4.728,.039,.147,1.939,3.173,wood,true);
        box(-3.419,1.879,2.438,.146,3.746,.762,cloth);
        for(let j=0;j<14;j++)box(-3.511,.393+j*.228,2.408,.059,.033,.736,wood);
        box(-3.493,1.859,2.351,.113,3.719,.073,bamboo);
        box(-3.485,1.859,2.329,.041,3.62,.022,light);
        continue;
      }
      box(n*3.429,2.903,.039,.147,5.69,3.173,wood,true);
      box(n*3.356,1.912,.036,.052,3.554,3.121,cloth);
      box(n*3.333,.242,.038,.214,.162,3.161,bamboo);
      for(let j=0;j<14;j++){
        const d=.418+j*.226;
        box(n*3.309,d,.094,.074,.029,2.844,wood);
      }
      for(const h of [.156,.923,1.45,2.112,2.79]){
        box(n*3.259,1.895,h,.041,3.219,.039,bamboo);
      }
    }
    for(let n=-10;n<=10;n++){
      const u=n*.325;
      box(u,1.837,3.129,.052,3.44,.072,wood);
    }
    box(0,.226,3.033,6.963,.16,.11,bamboo);
    box(0,.274,3.019,6.783,.091,.014,light);
    // Finished rear wall visible from the cross-aisle beyond the counter.
    box(0,5.758,.044,6.814,.219,3.15,bamboo,true);
    for(let i=-9;i<=9;i++){
      box(i*.354,5.898,.144,.024,.087,2.931,wood);
    }
    box(0,5.946,1.821,2.481,.047,.755,cloth);
    lsign('CHAGEE',...BP(1304.5,777.072),YB1+2.206,1.551,.281,'W',
      {bg:null,fg:'#6d4636',font:SERIF,bold:true,pxPerM:184});
    person(1.555,2.402,F.E-.118,{outfit:'shirt',shirt:0xe9dfc4,pants:0x5a4c3f});
    person(-1.821,2.765,F.E+.09,{outfit:'blouse',shirt:0xebe5d6,pants:0x514d42});
  }

  function gelatoRoom(){
    const [s,t]=BPst(1348,516),[x,z]=P(s,t);
    vanLeeuwen(K,x,YB1,z,F.N);
    K.phys.addPolyWalls(RECT(s-.055,t-2.70,s+.855,t+2.70),YB1,YB1+1.06,.015,'centralcity');
    K.phys.addWall(...P(s+2.24,t-3.24),...P(s+2.24,t+3.24),YB1,YB1+2.96,.075,'centralcity');
    const f=southRoom(1344,516,F.N),{box,disk,person}=f;
    const oak={tex:'wood',color:0x946441},milk=0xefe6cb,antique=0x70523a;
    box(0,3.442,3.221,7.189,6.572,.079,milk);
    box(0,3.994,.023,7.065,5.874,.031,canteen.porcelain);
    for(const n of [-1,1]){
      box(n*3.495,2.967,.022,.121,5.592,3.207,oak,true);
      box(n*3.171,.512,.016,.637,.341,.16,antique,true);
      box(n*3.216,2.363,1.651,.371,3.695,.065,oak);
      box(n*3.229,2.733,1.723,.257,3.032,1.491,0xe5d9bd);
      box(n*3.116,2.05,.058,.233,3.296,1.124,oak,true);
      for(let i=0;i<7;i++){
        const d=.875+i*.221;
        disk(n*3.146,d,1.716,.078,.154,[0xbdd3cb,0xeea889,0xe5b1b0,0xc8c5e3][i%4]);
        disk(n*3.146,d,1.871,.082,.019,0xf3ece4);
      }
    }
    // The cold-room equipment is visible from the service return,
    // clear of the kiosk's original branded cups and glass service rail.
    for(let i=0;i<3;i++){
      const u=-1.764+1.764*i;
      box(u,5.746,.047,1.604,.631,2.397,canteen.steel,true);
      box(u,5.409,.194,1.498,.071,1.982,0x655a4c);
      box(u,5.361,.265,1.397,.045,1.813,0xb4ac93);
      for(const n of [-1,1])box(u+n*.073,5.319,.713,.038,.041,.791,0xe9e6dd);
      for(let k=0;k<9;k++)box(u+(k-4)*.113,5.419,2.261,.038,.052,.124,0x544e44);
      disk(u,1.339,3.178,.101,.041,antique);
      disk(u,1.339,3.161,.073,.017,canteen.light);
    }
    person(-1.77,2.02,F.N+.12,{outfit:'blouse',shirt:0xebe6da,pants:0x555b63});
    person(.672,2.101,F.N-.102,{outfit:'shirt',shirt:0xa9c6c0,pants:0x494d52});
  }
  function southBakery(){
    const [s,t]=BPst(1060.5,851),[x,z]=P(s,t);
    bakeryCafe(K,x,YB1,z,F.E);
    K.phys.addWall(...P(s-3.10,t-1.17),...P(s+3.10,t-1.17),YB1,YB1+3.1,.075,'centralcity');
    K.phys.addPolyWalls(RECT(s-2.16,t-.69,s+2.16,t+.39),YB1,YB1+.99,.02,'centralcity');
    const f=southRoom(1060.5,842),{box,disk,tube,person,v}=f;
    const butter=0xf0d894,caramel=0x9c6235,parchment=0xf4ecd4;
    box(0,3.379,3.148,7.286,6.529,.13,parchment);
    box(0,.171,2.951,7.169,.079,.222,butter);
    box(0,.121,2.934,7.148,.051,.036,caramel);
    box(0,.197,2.919,7.019,.058,.02,canteen.light);
    for(const n of [-1,1]){
      const a=n*3.381;
      box(a,.411,.021,.369,.509,3.104,butter,true);
      box(a,.137,.024,.406,.045,.137,caramel);
      box(a,2.451,.043,.157,3.785,.796,butter,true);
      box(a,3.227,.838,.109,5.682,2.261,parchment);
      for(let i=-2;i<=2;i++)box(a+.051*i,.136,.254,.023,.041,2.651,0xffefcf);
      box(a-n*.565,1.203,.044,.603,.866,.698,caramel,true);
      box(a-n*.565,1.203,.742,.628,.891,.059,parchment);
      for(let i=0;i<3;i++){
        const u=a-n*.565;
        box(u,.944+.225*i,.801,.381,.209,.167,i%2?butter:0xdfae76);
        box(u,.944+.225*i,.969,.372,.215,.027,parchment);
      }
    }
    // A bakery holding rack and stacked sheet pans are visible from
    // each short return. Only bread, metalwork and the equipment are new.
    const trays=[];
    for(const n of [-1,1]){
      const u=n*2.028;
      for(const h of [-.811,.811]){
        box(u+h,4.725,.052,.045,.816,2.126,canteen.steel);
      }
      for(let j=0;j<6;j++){
        const h=.418+j*.294;
        box(u,4.715,h,1.61,.753,.029,0x76523b);
        for(let k=0;k<5;k++)for(let z=0;z<3;z++){
          trays.push([...v(u+(k-2)*.293,4.456+z*.253,h+.087),k%3?0xe6ab64:0xb57536]);
        }
      }
      box(u,4.644,2.161,1.692,.931,.091,caramel);
    }
    K.stockEllipsoids('베이커리 · 발효 빵틀',{rx:.118,ry:.069,rz:.082,seg:8,rings:5},trays);
    for(const u of [-2.759,2.759]){
      disk(u,.434,2.413,.026,.688,caramel,8);
      disk(u,.434,2.302,.207,.158,butter);
      disk(u,.434,2.269,.225,.037,caramel);
      disk(u,.434,2.257,.173,.019,canteen.light);
    }
    person(-2.63,2.936,F.E-.13,{outfit:'shirt',shirt:0xe7cf98,pants:0x77543f});
  }


  const spCell=(cell,index)=>{
    if(cell.name==='마리메꼬')return southTextiles();
    if(cell.name==='어나더팜')return southArts();
    if(cell.name==='렌위치')return arcadeDeli();
    if(cell.name==='S.style ACC')return arcadeAccessories();
    if(cell.zone==='sweet_north'&&cell.name==='팝업')return arcadePopup();
    if(cell.name==='시코르'||cell.name==='케이스티파이')return arcadeRetail(cell);
    if(cell.name==='비스퀴테리 M.O'){
      const [,t0,s1,t1]=spBounds(cell.rect_display),s=s1-.13;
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
    if(cell.name==='폼폼푸린 베이커리 카페')return southBakery();
    if(cell.name==='아임도넛'){
      const [s,t]=BPst(1298.5,315),[x,z]=P(s,t);
      imDonut(K,x,YB1,z,F.W);
      K.phys.addPolyWalls(RECT(s-3.205,t-.105,s+3.205,t+.845),YB1,YB1+1.07,.015,'centralcity');
      K.phys.addWall(...P(s-4.10,t+2.31),...P(s+4.10,t+2.31),YB1,YB1+3.13,.07,'centralcity');
      return;
    }
    if(cell.name==='밴루엔 아이스크림')return gelatoRoom();
    if(cell.name==='부창제과')return walnutRoom();
    if(cell.name==='파이브가이즈'){fiveGuys(cell);return;}
    if(cell.name==='치폴레'){chipotle(cell);return;}
    if(cell===chocolateCell||cell.name==='하츠베이커리'||cell.name==='이모야 킨지로')return westDesserts(cell);
    const r=cell.rect_display,[x0,y0,x1,y1]=r,[s0,t0,s1,t1]=spBounds(r),front=cell.front,face={N:'E',S:'W',E:'S',W:'N'}[front];
    const retail=['beauty','accessory'].includes(cell.kind);
    const i=3,depth=Math.min(11,(y1-y0)*.45),sideDepth=Math.min(11,(x1-x0)*.45);
    let caseRect=front==='N'?[x0+i,y0+i,x1-i,y0+i+depth]:front==='S'?[x0+i,y1-i-depth,x1-i,y1-i]:front==='W'?[x0+i,y0+i,x0+i+sideDepth,y1-i]:[x1-i-sideDepth,y0+i,x1-i,y1-i];
    if(['크림한상 / 1994 양과점','마망갸또','만나당'].includes(cell.name))caseRect=[x0+3,y0+3,x1-3,y1-3];
    if(cell.name==='한정선')caseRect=[x0+3,y1-15,x1-3,y1-6];
    // The cream tiled piers are .84 m across and their chamfered plinths
    // need a few centimetres clear of the glass, including its brass lip.
    if(['마담 피에르 오제','쉐프조'].includes(cell.name))caseRect[3]=599.94;
    if(cell.name==='해피해피 케이크')caseRect[3]=658.04;
    caseRect=spSafeCounter(cell,caseRect);
    if(cell.name==='차지'&&caseRect)return teaRoom(cell,caseRect,index);
    if(cell.zone!=='sweet_islands')BSign(cell.name,r,cell.entrance||front,2.65);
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
    // One continuous floor grid, including the approach to Gate 9.
    if(key==='sweet_north')spFinish(area,YB1+.018,{tex:'ccB1Checker',gloss:.277},2.4);
    if(key==='hos')K.hpoly({tex:'ccHosParquet',gloss:.5},poly,foodLevel+.018,true);
    if(key==='hos'){
      for(const cell of B1_CELLS.filter(c=>c.zone===key)){
        const {draw,plan}=hosB1Cell(cell);
        K.detail({floor:'B1',y0:YB1,y1:0,poly:hosRect(cell)(...cell.rect_display),name:cell.name},()=>draw(cell,plan));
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
      const pierS=s0+3*ds,pierT=t1-2*dt;
      const drawVault=vaultRenderer(K,dt,ds);
      for(const offset of [-ds,0,ds]){
        const s=pierS+offset;
        K.phys.addPolyWalls(RECT(s-.42,pierT-.42,s+.42,pierT+.42),YB1,YB1+3.5,.025,'centralcity');
      }
      K.detail({floor:'B1',y0:YB1,y1:0,poly:RECT(pierS-ds-.55,pierT-.55,pierS+ds+.55,pierT+.55),name:'디저트 홀 기둥'},()=>{
        const [x,z]=P(pierS,pierT);
        arcadePiers(K,x,YB1,z,R+PI,ds);
      });
      // The next spring line lies above a public aisle. Offset these
      // three shafts into the stalls. Brackets carry the arch across
      // the reveal without narrowing the route below.
      for(const n of [-1,0,1]){
        const endS=pierS+n*ds,endT=pierT-dt;
        const s=endS-(n===0?.481:0),t=endT+.866;
        K.phys.addPolyWalls(RECT(s-.281,t-.281,s+.281,t+.281),YB1,YB1+3.45,.018,'centralcity');
        K.detail({floor:'B1',y0:YB1,y1:0,poly:RECT(s-.47,endT-.55,endS+.47,t+.55),name:'디저트 홀 · 교차 통로 받침',visualOnly:true},()=>{
          const box=(u,v,y,w,d,h,m)=>lbox(s+u,t+v,w,d,YB1+y,h,m,{solid:false});
          box(0,0,0,.561,.561,.094,northBronze);
          box(0,0,.094,.545,.545,.056,northTrim);
          box(0,0,.15,.48,.48,.122,northBronze);
          box(0,0,.272,.452,.452,2.579,northPlaster);
          for(let i=0;i<13;i++){
            const m=i%5===3?northLime:northPearl;
            box(0,0,.277+i*.188,.463,.463,.184,m);
          }
          for(const x of [-.169,.169])for(const z of [-1,1]){
            box(x,z*.235,.273,.018,.011,2.489,northTrim);
            box(x*.793,z*.235,.273,.011,.009,2.489,northBronze);
          }
          for(const m of [-1,1]){
            box(0,m*.263,2.033,.069,.066,.625,northBronze);
            box(0,m*.303,2.154,.165,.081,.221,northTrim);
            const f=arcadeFrame(K,...P(s,t),YB1,m===1?F.E:F.W);
            for(const [h,r]of [[2.112,.104],[2.338,.134]]){
              f.disk(0,.357,h-.049,r+.012,.021,northTrim,12);
              f.disk(0,.357,h-.028,r,.056,northOpal,14);
              f.disk(0,.357,h+.028,r+.012,.019,northTrim,12);
            }
          }
          box(0,0,2.721,.51,.51,.094,northBronze);
          box(0,0,2.815,.598,.598,.043,northTrim);
          for(let i=0;i<7;i++){
            const q=(i+1)/7,w=.601+.071*q*q;
            box((endS-s)*q*q,-.866*q*q,2.858+.083*i,w,.631+.164*q,.084,northLime);
            if(i===0||i===4)box((endS-s)*q*q,-.866*q*q,2.922+.083*i,w+.032,.654+.164*q,.019,northTrim);
          }
          box(endS-s,-.866,3.439,.782,.861,.062,northBronze);
          box(endS-s,-.866,3.501,.845,.924,.067,northTrim);
        });
      }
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
    if(key==='sweet_north')K.detail({floor:'B1',y0:YB1,y1:0,poly,name,visualOnly:true},northArcade);
  }
  // Gate 9 runs parallel to the north arcade. Its transverse barrel
  // ends at the foot of the escalators, never above their inclined run.
  K.detail({floor:'B1',y0:YB1,y1:0,poly:BRect(1032,454,1258,488),name:'북측 대리석 연결 통로',visualOnly:true},()=>{
    const [s0,t0,s1,t1]=spBounds([1032,454,1258.1,488]);
    const width=t1-t0,span=s1-s0,steps=34;
    const transit=arcadeFrame(K,...P(s0,(t0+t1)*.5),YB1,R);
    const at=t=>[-width*.5*Math.cos(t*PI),3.586+.988*Math.sin(t*PI)];
    for(let i=0;i<steps;i++){
      const [x,y]=at(i/steps),[u,w]=at((i+1)/steps),a=u-x,b=w-y,q=Math.hypot(a,b);
      const f=transit.xyz;
      K.quad(northPlaster,[f(x,0,y),f(u,0,w),f(u,span,w),f(x,span,y)],
        [EX*b/q,-a/q,EZ*b/q],[[x/2.1,0],[u/2.1,0],[u/2.1,span/3.869],[x/2.1,span/3.869]]);
    }
    for(const m of [-1,1]){
      arcadeCove(transit,m*(width*.5-.071),span*.5,3.316,span,.869);
      const x=m*(width*.5-.109);
      transit.box(x,span*.5,.028,.104,span,.008,0x3b3933);
      transit.box(x-.084*m,span*.5,.028,.033,span,.008,northTrim);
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
    // Kikukawa south keeps 1435..1493 as a framed glass window in eelBar.
    [[1493,343],[1493,432]],[[1435,432],[1493,432]],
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
      [[1032,480],[1032,775]],[[1032,810],[1032,894]],
      // The connected parquet branch spans s=87.9..92.9. The previous
      // return ran unbroken through the passage at t=21.033. The west
      // jamb remains 58 cm beyond Marimekko's back wall at plan x=1134.
      [[1032,894],[1138.5,894]],[[1177,894],[1343,894]],
      [[1343,755],[1400,755]],[[1400,755],[1400,488]],
    ])BWall(a,b,a[0]===1400&&b[0]===1400?restaurantReturn:0xd8cdb9,BP,-.31);
  });
  K.withSharedShell('shinsegae',()=>{
    const branchT=BPst(1138.5,894)[1];
    lwall(87.89568,branchT,92.90068,branchT,YB1+3.626,-.31,{mat:0xe2d5bf,thick:.12,solid:false});
    linkPastryPassage(K,YB1);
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
  // The same rays drive the map and the held-back chase-camera lanes.
  // They include the generic map pin, not just the labelled shops.
  const publicB1=[];
  const b1Arrival=options=>{
    const {x,z,yaw}=options,dx=-Math.sin(yaw),dz=-Math.cos(yaw);
    publicB1.push((u,v)=>{
      const a=u-x,b=v-z,d=a*dx+b*dz,w=a*dz-b*dx;
      return d>-3.79&&d<1.53&&Math.abs(w)<.837;
    });
    K.spawn(options);
  };
  K.detail({floor:'B1',y0:YB1,y1:0,poly:b1PlanOutline,name:'공식 B1 통로 · 고객과 안내'},()=>{
    // Place pairs at a common display, with a few bystanders comparing
    // adjacent cabinets. No position depends on a neighbouring GLB loading.
    const r=K.rand(12120),shoppers=[];
    const fronts=B1_CELLS.filter(c=>c.zone!=='hos'||c.name==='%아라비카');
    const inside=(px,py,margin)=>fronts.some(c=>{
      const [a,b,d,e]=c.rect_display;
      return px>a-margin&&px<d+margin&&py>b-margin&&py<e+margin;
    });
    const visitor=(px,py,tx,ty)=>{
      if(px>=1078&&px<=1116&&py<327||inside(px,py,4.417))return false;
      if(py>=532&&py<=785&&([1086.8,1151,1214.25,1272].some(i=>Math.abs(px-i)<5.228)))return false;
      const [s,t]=BPst(px,py);
      if(fiveBays.some(([s0,t0,,t1])=>s>s0-1.6&&s<s0+.25&&t>t0-.35&&t<t1+.35))return false;
      const q=BP(px,py),[x,z]=q;
      if(!K.pointInPoly(x,z,b1PlanOutline)||publicB1.some(block=>block(x,z)))return false;
      if(shoppers.some(([a,b])=>(x-a)**2+(z-b)**2<.71)||!canStand(q))return false;
      const [u,v]=BP(tx,ty);
      shoppers.push(q);
      K.person(x,YB1,z,{rotY:Math.atan2(u-x,v-z)+.36*(r()-.5)});
      return true;
    };
    for(let n=0;n<1190&&shoppers.length<129;n++){
      const {rect_display:[a,b,d,e],front}=fronts[Math.floor(r()*fronts.length)];
      const ns=front==='N'||front==='S',k=.12+.76*r();
      const tx=ns?a+(d-a)*k:front==='W'?a:d,ty=ns?front==='N'?b:e:b+(e-b)*k;
      const away=5.15+15.45*r();
      const x=tx+(ns?0:front==='W'?-away:away),y=ty+(ns?front==='N'?-away:away:0);
      if(!visitor(x,y,tx,ty)||r()<.42)continue;
      const step=(6.89+2.2*r())*(r()<.5?1:-1),skew=5.3*(r()-.5);
      visitor(x+(ns?step:skew),y+(ns?skew:step),tx,ty);
    }
    for(let n=0;n<1900&&shoppers.length<161;n++){
      const u=1040+343*r(),v=298+586*r();
      if(inside(u,v,14))continue;
      const target=v<451?[u+(r()-.5)*25,r()<.52?320:440]:[u<1183?1081:1280,v];
      if(!visitor(u,v,...target)||r()<.49||shoppers.length>=161)continue;
      visitor(u+(r()<.5?7.09:-7.09),v+(r()-.5)*6,...target);
    }
  });
  // Existing J3/J4/J7 transit circulation continues outside the drawn retail plan.
  // The old unverified GATE8 door and distant cinema were removed: 8GATE belongs to the market north edge.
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
  hole(['rf'],RECT(172.8,-95.8,179.7,-93.4));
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
          // The shared cinema hall cuts through the old podium edge.
          // This aperture stops short of the separate rotary threshold.
          const from=atOn(a,b,-125.036247-ix,36.881800-iz);
          const to=atOn(a,b,-115.862736-ix,60.342065-iz);
          ops.push({at:(from+to)/2,w:Math.abs(to-from),y0:YB1,y1:YB1+4.46});
        }
        // The open Sweet Park sales floor continues on both sides of the old
        // podium perimeter. Retain that perimeter outside the operator's plan.
        const sweetHall=publicFloorOpening(a[0]+ix,a[1]+iz,b[0]+ix,b[1]+iz,[b1PlanOutline]);
        if(sweetHall?.w>.02)ops.push({...sweetHall,y0:YB1,y1:CB});
        K.wall(a[0] + ix, a[1] + iz, b[0] + ix, b[1] + iz, YB1, Math.max(localS(a),localS(b))>169 ? familleY-.3 : CB, { mat:i>=6&&i<=15?southFinishes.stone:M.wallB1,thick:.3,openings:ops });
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
    // The last two formerly overlapping apertures form one 6.2 m entrance.
    const D7=arrivalOpenings.map(([t,width])=>[...P1(arrivalS(t),t),width,Y1,3]);
    edge(6,Y1,C1,'ccBand',M.wallIn);
    edge(7,Y1,C1,'ccBand',M.wallIn,D7);
    edge(8, Y1, C1, SOUTH_STONE, M.wallIn, [[...P1(186, -98.6), 4, Y1, 3.0]],{vBase:0});
    const D9 = southOpenings.map(([t,w])=>[...P1(sE9(t),t),w,Y1,3.2]);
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
    // JF2 was modeled as a section of the weather wall, with a second
    // concrete plinth occupying the same plane inside the public arcade.
    // Now one masonry party wall stops at the actual soffit. Its two-sided
    // entrance follows this oblique OSM edge, not either floor's axis.
    const jf2=P(189.5,39);
    edge(10,familleY,C1,'ccFamBuffBrick','ccFamBuffBrick',[[...jf2,5.8,familleY,C1]]);
    onGardenJoint(()=>galleryJunction(K,TERM[11],TERM[10],jf2,thick,familleY,C1));
    for(const i of [8,9]) edge(i,0,0.55,0x595955,M.wallIn,i===9?[...D9,atriumMouth]:[[...P1(186,-98.6),4,0,.55]]);
    const southFace=Math.atan2(ns[9][0],ns[9][1]);
    for(const [x,z,w] of southGlass) {
      const ux=Math.cos(southFace),uz=-Math.sin(southFace);
      K.wall(x-ux*w/2,z-uz*w/2,x+ux*w/2,z+uz*w/2,0.65,3.25,{mat:'glass',thick:0.04});
      for(const d of [-w/2,0,w/2]) K.box({x:x+ux*d,z:z+uz*d,y:0.6,w:0.1,h:2.7,d:0.12,rotY:southFace,mat:0x656d6c,solid:false});
    }
    // The sill, glazing and stair hardware share the apertures above.
    // See stationThresholds() at the inward flights.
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
      edge(i,C1,YR,(i===8||i===9)?SOUTH_STONE:i===10?'ccFamBuffBrick':BAND,M.wallIn,openings,(i===8||i===9)?{vBase:0}:{});
      const face=Math.atan2(ns[i][0],ns[i][1]),ux=Math.cos(face),uz=-Math.sin(face);
      // Form both the reveals and the bars in each actual cutout's frame.
      // The two wider terrace openings are not fixed glass.
      const fitWindows=()=>{
        for(const [x,z,w,y0,y1] of windows){
          if(i===11&&y0===7)continue;
          if(i===5){
            const panel=(u,yy,width,h,depth,mat)=>K.box({x:x+u*ux+ns[i][0]*.063,z:z+u*uz+ns[i][1]*.063,
              y:yy,w:width,h,d:depth,rotY:face,mat,solid:false});
            for(const u of[-w*.485,0,w*.485])panel(u,y0,.047,y1-y0,.14,0x48575c);
            for(const y of[y0,y1-.044,y1-.411])panel(0,y,w,.044,.147,0x617279);
          }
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

    // Continuous west lintel and coping behind the cladding. The window
    // reveals use edge 5's own frame and the retained openings cut above.
    for(const [y,h,dt,mat]of[[5.17,.232,.352,0x3a494e],[5.42,.133,.281,0xa2a9ab],
      [7.65,.146,.29,0x4b5154],[8.755,.268,.381,0x5a6166],[9.085,.111,.218,stainless]]){
      trim(75.5,-dt*.5,150.9,dt,y,h,mat);
    }
    for(let s=0;s<150;s+=3.6){
      trim(s,-.147,.122,.236,5.374,3.378,0x959fa2);
      trim(s,-.263,.049,.049,5.372,3.381,0xb9c1c1);
    }
    trim(70,-.352,21.162,.226,7.169,1.657,0x28353b);
    trim(70,-.483,21.204,.045,7.158,.022,0xb9a880);
    lsign('센트럴시티터미널',70,-.469,8.01,16.5,1.113,'W',{bg:null,fg:'#fff',pxPerM:85});
    const sf=Math.atan2(ns[9][0],ns[9][1]);
    const sAt=t=>P1(sE9(t)+.25,t);
    let p=sAt(-55); sign('CENTRAL CITY',{x:p[0],z:p[1],y:8.15,w:17,h:1.15,rotY:sf,bg:null,fg:'#ffffff'});
    p=sAt(2);sign('파미에스테이션',{x:p[0],z:p[1],y:3.6,w:7,h:0.65,rotY:sf,bg:'#27423b',fg:'#ffffff'});
    // Arrival-side wall is slightly oblique in the survey. The south endpoint
    // of its glazing and every door reveal use the same slope as OSM edge 7.
    const shore=0x263b3b;
    for(const [t,width] of arrivalOpenings){
      const s=arrivalS(t),frame=width+.472;
      trim(s-.143,t,.301,frame,3.003,.674,shore);
      trim(s-.159,t,.451,frame+.125,3.633,.133,0x78817c);
      trim(s-.326,t,.057,frame-.128,3.004,.039,aisleGlow);
      trim(s-.362,t,.638,frame,3.735,.075,0x424b4d);
      lsign('센트럴시티  ·  하차장',s-.306,t,3.337,3.342,.385,'N',{bg:null,fg:'#fef1da',pxPerM:127});
      for(const side of[-1,1]){
        const m=t+side*(width/2+.119),jamb=arrivalS(m);
        trim(jamb-.128,m,.343,.23,.137,2.887,shore);
        trim(jamb-.312,m,.04,.127,.138,2.874,stainless);
        trim(jamb-.331,m,.041,.073,.768,1.9,0xb19c69);
        // Fixed return light beside the opening. Preserve the full clear span.
        trim(jamb-.069,m+side*.541,.078,.835,.361,2.559,0x445459);
        trim(jamb-.141,m+side*.541,.043,.761,.422,2.402,'glass');
        for(const y of[.424,1.146,2.766])trim(jamb-.181,m+side*.541,.094,.763,y,.056,stainless);
        trim(jamb-.196,m+side*.541,.057,.665,1.242,.039,0xdbb970);
      }
    }
    // The exterior page renders the surveyed bank, which drops about 7.5 m
    // from the service road to Famille. Keep the loading shelter on the road
    // shoulder with the exterior coaches. The interior uses its flat datum.
    const outdoors=!!relief(...P(156.5,-60)),kerb=outdoors?158.52:162.9;
    const deckLevel=outdoors?Math.max(...[-91,-64,-48,-32].map(t=>relief(...P(156.5,t)))):0;
    const landingGround=(x,z)=>{
      const h=facadeGround(x,z);
      if(!outdoors)return h;
      const s=localS([x,z]),t=localT([x,z]);
      // Blend both ends into the service lane and all four door thresholds.
      const w=Math.max(0,Math.min(1,(s-kerb)/1.315,(166.93-s)/(166.93-kerb-3.15),(t+97)/3,(-23-t)/3));
      return h+(deckLevel-h)*w;
    };
    if(outdoors)K.withTerrainSurface(deckLevel,()=>canopy(kerb,kerb+4,-94,-26,3.55));
    else canopy(kerb,kerb+4,-94,-26,3.55);
    K.withTerrainSurface(landingGround,()=>{
      for(const [t0,t1] of [[-94,-66],[-62,-50],[-46,-34],[-30,-26]]){
        for(let t=t0;t<=t1+.01;t+=2){
          hallTube([kerb,t,.012],[kerb,t,1.122],.061,stainless);
          lcyl(kerb,t,.011,.081,.186,0x6a7376,{solid:false,seg:8});
        }
        for(const y of[.577,1.114])hallTube([kerb,t0,y],[kerb,t1,y],.063,stainless);
      }
      const near=kerb+.1,far=167.8,guide=kerb+3.01;
      lbox((near+far)/2,-60,far-near,74,0,.15,{tex:'ccPierGranite',scale:[2.2,1.32]});
      trim(near+.042,-60,.083,74,.151,.012,0x525c5a);
      trim(near+.187,-60,.083,74,.151,.013,0xe0ba5a);
      // Longitudinal guide and the four individually aligned door branches.
      K.hpoly('ccGuideTiles',RECT(guide-.185,-94,guide+.185,-27),.166,true,[],R);
      for(const off of[-.135,-.046,.043,.132])trim(guide+off,-60.5,.027,67,.164,.009,0xf2c365);
      for(const [t]of arrivalOpenings){
        const a=guide+.185,b=167.78;
        K.hpoly('ccGuideTiles',RECT(a,t-.19,b,t+.19),.167,true,[],R);
        for(const dt of[-.126,-.042,.042,.126])trim((a+b)/2,t+dt,b-a,.024,.167,.008,0xf7c765);
      }
      if(outdoors){
        // Exposed landing over the bank. All four cuts in the guard line up
        // with the doors and remain wider than the routes from the kerb.
        const lip=kerb+3.465;
        let first=-94;
        for(const [t,w]of arrivalOpenings){
          const end=t-w*.5-.24;
          if(end>first){
            lwall(lip,first,lip,end,.153,1.088,{mat:'glass',thick:.035});
            for(const y of[.219,1.103])trim(lip,(first+end)/2,.082,end-first,y,.053,stainless);
            const count=Math.ceil((end-first)/1.511);
            for(let k=0;k<=count;k++)trim(lip,first+(end-first)*k/count,.063,.063,.151,1.02,smokeTrim);
          }
          first=t+w*.5+.24;
          for(const side of[-1,1]){
            const axis=t+side*(w*.5+.24);
            // Segment the handrails at the terrain joins so the rails follow
            // the descent while the independent barrel above stays plumb.
            for(let j=0;j<=6;j++)trim(lip+.794*j,axis,.066,.066,.151,.964,stainless);
            for(const y of[.713,1.091])trim(lip+2.382,axis,4.823,.059,y,.052,stainless);
          }
        }
      }
      // Stand between the V frames and away from the tactile path.
      for(let i=0;i<14;i++){
        const x=near+(i%3?.837:2.357),t=-92+4*(i+Math.floor(i/5))+(i%2?.29:-.29);
        lperson(x,t,.15,{rotY:i%2?F.N:F.S,shirt:[0x606961,0x283b51,0xbd966f,0x818790,0x4c3b37][i%5]});
      }
      if(outdoors)lzone(kerb,-94,167.9,-26,{name:'호남선 하차장',floor:'1F',sub:'도착 · 택시 승강장 · 지하철 방면',y0:-.5,y1:3.59,priority:3});
    });
    // Tie night illumination to actual strip lights, on both height datums.
    for(let t=-92;t<-26;t+=8){
      const [x,z]=P(kerb+2,t);
      K.streetLight?.(x,deckLevel+3.797-relief(x,z),z,.384);
    }
    const dropLabel=()=>{
      for(const t of[-88,-56,-36]){
        trim(kerb+2,t,2.146,.149,2.755,.549,0x233832);
        for(const side of[-1,1])trim(kerb+2+side*.879,t,.036,.036,3.304,.689,stainless);
        lsign('호남선 하차장',kerb+2,t,3.035,1.799,.324,'W',{bg:null,fg:'#fffae5',twoSided:true,offset:.089,pxPerM:120});
      }
    };
    if(outdoors)K.withTerrainSurface(deckLevel,dropLabel);
    else dropLabel();
    for(const t of[-92,-72,-52,-32])entryDoubleLamp(...P(167.5,t),.15);
    // On a street page the coaches wait 2.3 m out from the kerb, clear of the surveyed bank, so they stand level.
    const coachS=relief(...P(158.6,-80))?156.5:158.8;
    for(const [i,t] of [-64,-48,-32].entries())coach(coachS,t,F.E,i,'서울 센트럴시티');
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
  // A recessed storefront keeps the gift shop entry off both boarding paths.
  // Plan position is approximate. Display fixtures are inferred from the name.
  function giftBay(){
    const s=104,a=s-2.56,b=s+2.56,front=8.83;
    const ash={tex:'wood',color:0xd2b48a},carbon=0x232e3c;
    lwall(a,6.19,a,front,0,3.3,{mat:carbon,thick:.144});
    lwall(b,6.19,b,front,0,3.3,{mat:carbon,thick:.144});
    lwall(a,6.19,b,6.19,0,3.3,{mat:'ccBoothSlats',thick:.106});
    lwall(a,front,b,front,0,2.65,{mat:'glass',thick:.04,openings:[{at:2.56,w:2.3,y0:0,y1:2.65}]});
    trim(s,7.54,5.04,2.74,2.68,.547,carbon);
    trim(s,7.48,4.814,2.579,2.649,.041,ash);
    trim(s,8.827,5.2,.353,2.58,.724,carbon);
    trim(s,8.994,5.288,.058,2.573,.043,0xc7ae7d);
    lsign('디지털기프트샵',s,9.006,2.953,2.73,.359,'E',{bg:null,fg:'#fff8df',pxPerM:125});
    trim(s,6.454,4.39,.328,0,.624,0x5e4537);
    for(const side of[-1,1]){
      const u=s+side*1.84;
      lbox(u,8.278,1.126,.852,.016,.902,ash);
      trim(u,8.278,1.178,.87,.918,.049,0xf6eee0);
      trim(u,8.718,1.131,.048,.022,.082,carbon);
      for(const ds of[1.165,2.476])trim(s+side*ds,8.859,.082,.091,.021,2.609,carbon);
      for(const y of[.117,2.433])trim(u,8.858,1.344,.073,y,.05,stainless);
    }
    hallFurnish(RECT(101,5.6,107,9.3),()=>{
      for(const ds of[-1.77,0,1.77]){
        trim(s+ds,7.15,1.023,.185,2.598,.086,aisleGlow);
        trim(s+ds,8.258,.708,.128,2.603,.059,aisleGlow);
      }
      // Four tiers of hanging accessories, sealed packets and tablet cradles.
      const colors=[0xf3efe0,0xbcd3df,0x7d8eaf,0xe7b791,0x3f5056];
      for(let i=0;i<4;i++){
        const y=.654+i*.413;
        trim(s,6.426,4.477,.319,y,.041,ash);
        trim(s,6.564,4.423,.044,y-.024,.024,aisleGlow);
        for(let k=0;k<19;k++){
          const u=s+(k-9)*.226;
          trim(u,6.426,.157,.061,y+.058,.271,colors[(i+Math.floor(k/3))%5]);
          hallFace(k%5?0x293849:0xd88d61,u,6.461,y+.185,.096,.163);
          hallFace(0xeaeaea,u,6.47,y+.285,.114,.017);
        }
      }
      for(const side of[-1,1]){
        const x=s+side*1.84;
        for(let i=0;i<3;i++){
          const u=x+(i-1)*.318;
          trim(u,8.45,.191,.195,.963,.058,stainless);
          trim(u,8.45,.033,.064,1.014,.247,smokeTrim);
          trim(u,8.449,.164,.039,1.097,.301,ink);
          hallFace({tex:'emit',color:[0x90bdd5,0x6292ab,0xd98b70][i]},u,8.473,1.247,.146,.269);
        }
        for(let i=0;i<5;i++)trim(s+side*2.466,7.078,.046,1.526,.626+i*.396,.201,ash);
      }
    });
  }
  giftBay();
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
  // Static brushed-mirror backing. The room sheen is supplied by the
  // shared environment. Vertical shifts are deliberate at bevels.
  K.texture('ccLoungeMirrorPanel',256,512,(g,w,h)=>{
    const rnd=K.rand(1651),v=g.createLinearGradient(0,0,w,.134*w);
    for(const [p,c]of [[0,'#4f3d32'],[.02,'#fae5c6'],[.118,'#78634c'],[.238,'#ccb388'],
      [.415,'#f5dcb3'],[.438,'#756350'],[.616,'#bea485'],[.83,'#e6d2b1'],[1,'#84705b']])v.addColorStop(p,c);
    g.fillStyle=v;g.fillRect(0,0,w,h);
    for(const j of [0,1,2,3]){
      const cy=89+j*126;
      for(const [u,depth,tint]of [[-16,36,'#3c241c71'],[-13,9,'#6e3d1c94'],[-9,2,'#fff4cee9'],[-4,12,'#ffdc8b6e'],[13,2,'#fff4d6cb']]){
        g.fillStyle=tint;g.beginPath();g.moveTo(0,cy+u);g.lineTo(w,cy+u+8);
        g.lineTo(w,cy+u+depth+8);g.lineTo(0,cy+u+depth);g.closePath();g.fill();
      }
    }
    for(let j=0;j<630;j++){
      g.fillStyle=j%2?'#fff8cc16':'#3725151f';g.fillRect(w*rnd(),h*rnd(),.7,3+rnd()*52);
    }
  },[1,1]);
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
  K.detail({name:'하우스 라운지 · 헤링본과 여섯 좌석군 · 28명',floor:'B1',y0:foodLevel,y1:HOS_YM+3.4,poly:hosRoofHole},()=>{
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
    const visitor=(ss,tt,angle,n)=>lperson(ss,tt,0,{sit:true,rotY:angle+.038*(n%5-2),h:1.61+.037*(n%7),shirt:[0xd7c6ad,0x383c38,0xf0e6d3,0x7d6858,0x88989a,0x544e49][n%6]});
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
    // Photo 1307, November 22. The central serving console and its
    // bevelled mirror post are one assembly, ending at the ceiling socket.
    const oak={tex:'wood',color:0x75442f,gloss:.32},bronze={color:0xa98152,gloss:.67};
    const porcelain={color:0xf0e5c9,gloss:.48};
    const base=(s,t,a,b,y,h,mat,solid=false)=>lbox(106.95+s/.82,27.8+t,a/.82,b,y,h,mat,{solid});
    base(0,0,2.291,.998,0,.13,0x463227);
    base(0,0,2.46,1.1,.103,.859,oak,true);
    base(0,0,2.5,1.126,.954,.023,bronze);
    base(0,0,2.52,1.132,.977,.07,{tex:'marble',color:0xe6d4ba,gloss:.55});
    for(const m of [-1,1]){
      for(let j=-2;j<=2;j++){
        const s=j*.477;
        base(s,.562*m,.461,.021,.163,.738,0x482918);
        base(s,.574*m,.413,.022,.198,.662,'ccHosHoney');
        base(s,.595*m,.236,.029,.733,.028,bronze);
        base(s,.57*m,.469,.029,.919,.016,{tex:'emit',color:0xffcc95});
      }
      base(m*1.233,0,.024,1.074,.164,.742,'ccHosHoney');
      for(let j=-5;j<=5;j++)base(m*1.257,j*.0905,.027,.023,.183,.709,oak);
    }
    const postTop=HOS_YM+3.349-foodLevel;
    base(0,0,.455,.427,1.047,postTop-1.047,0x37281d);
    for(const y of [1.049,1.115,postTop-.058])base(0,0,.539,.505,y,.051,bronze);
    const joints=[1.168,3.451,5.982,8.325,10.723,postTop-.058];
    for(let j=0;j<4;j++){
      const side=j%2,sign=j>1?-1:1,n=side?.239:.223;
      const norm=side?[courtA*sign,0,courtB*sign]:[courtB*sign,0,-courtA*sign];
      const v=(u,e,y)=>{
        const [x,z]=courtP(-1.341+(side?e*sign:u),.3+(side?u:e*sign));
        return [x,y+foodLevel,z];
      };
      const w=side?.224:.241;
      for(let i=0;i<joints.length-1;i++){
        const y=joints[i]+.004,h=joints[i+1]-.004;
        for(const [a,b,da,db,shift]of [[-w,-w+.018,-.017,0,.135],[-w+.018,0,0,0,0],
          [.003,w-.018,0,0,.081],[w-.018,w,0,-.017,.213]]){
          const u0=.19+j*.017+shift+a*.66,u1=u0+(b-a)*.66;
          const v0=(y-1.047)/12.65+shift,v1=v0+(h-y)/12.65;
          hosLoungeKit.quad({tex:'ccLoungeMirrorPanel',gloss:.918,color:[0xf6eee6,0xeadfcb,0xc7bba9,0xfff4da][j]},
            [v(a,n+da,y),v(b,n+db,y),v(b,n+db,h),v(a,n+da,h)],norm,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
        }
      }
    }
    // Amber vessels with stems and petal clusters on either end. None of
    // these small accents contributes a new collision next to an occupied seat.
    for(const m of [-1,1]){
      const s=106.95+1.003*m,t=27.8+.094*m;
      const pot=(y,r,h,mat)=>lcyl(s,t,y,r,h,mat,{seg:16,solid:false});
      pot(1.048,.091,.049,bronze);
      pot(1.096,.124,.181,{color:0x896146,gloss:.78});
      pot(1.275,.104,.047,bronze);pot(1.322,.079,.057,porcelain);
      for(let k=0;k<17;k++){
        const a=k*2.3962+m,r=.145*Math.sqrt((k+1)/17),y=1.521+.164*(1-r/.145);
        const ds=r*Math.cos(a),dt=r*Math.sin(a);
        const p=(f,h,l)=>{const[x,z]=P(s+ds*f+dt*l,t+dt*f-ds*l);return [x,h+foodLevel,z];};
        for(const [u,v] of [[.049,0],[0,.053]]){
          const l=(f,y)=>{const[x,z]=P(s+ds*f-u,t+dt*f-v);return [x,y+foodLevel,z];};
          const r=(f,y)=>{const[x,z]=P(s+ds*f+u,t+dt*f+v);return [x,y+foodLevel,z];};
          const tip=1.334+.575*(y-1.334);
          const leaf=[p(.205,1.349,0),l(.592,tip),p(.913,y-.044,0),r(.592,tip)];
          for(const side of [-1,1]){
            hosLoungeKit.quad(k%2?0x54613d:0x798457,leaf,u?[side*courtB,0,-side*courtA]:[side*courtA,0,side*courtB]);
          }
        }
        lcyl(s+ds,t+dt,y-.03,.042,.053,k%3===1?0xd5af83:porcelain,{seg:7,solid:false});
        lcyl(s+ds,t+dt,y+.018,.018,.018,0xcd9649,{seg:6,solid:false});
      }
    }
    for(const [ss,tt,a,h,shirt]of [[104.85,27.8,1.36,1.68,0xbba18c],[109.05,27.8,-1.77,1.802,0x455158],
      [98.1,29.4,2.825,1.776,0x676355],[116.4,29.5,-.127,1.711,0xcfbaa1]]){
      lperson(ss,tt,0,{rotY:R+a,h,shirt});
    }

  });

  // Famille 1F: official raster coordinates. The long street is the south terminal wing;
  // OSM593858530 is its round annex, not the entire32-unit floorplate.
  const FP=(px,py)=>[203-(py-47)*32/233,-96+(px-83)*132/1202];
  const famCells=[
    // Round20 famille/L2,L15: JAJU/아그라 and the east-end node belong to famille.js.
    [8,'천진포자',747,161,837,249,'W','food'],
    [13,'에토레',632,207,688,249,'W','food'],[14,'이마트24 파미에 2호점',616,161,688,205,'S','store'],[15,'차이797',632,48,668,131,'N','food'],
    [16,'폴바셋',581,87,630,131,'N','cafe'],[17,'일상정원',591,161,630,249,'S','food'],[18,'슈가스컬',553,161,589,249,'S','food'],
    [28,'부다스벨리',354,92,405,131,'N','food'],
  ];
  const retail=retailKit(K);
  const retailDatum=(x,z)=>facadeGround(x,z)+familleY;
  const onRetail=draw=>K.withTerrainSurface(retailDatum,draw);
  onRetail(()=>{
    gateGallery(retail,{P,R,RECT,rod:entryTubeWorld,sE9});
    const otherShops=famCells.map(([id,raw,x0,y0,x1,y1,face,kind])=>{
      const a=FP(x0,y0),b=FP(x1,y1);
      const base0=Math.max(172.7,Math.min(a[0],b[0]));
      // Keep the two plaza rooms clear of the lower landing.
      const plazaRoom=[17,18].includes(id);
      const s0=plazaRoom?173.6:base0;
      const s1=plazaRoom?178.7:Math.max(base0+2.3,a[0],b[0]);
      return [id,raw,s0,a[1]+.12,s1,b[1]-.12,face,kind];
    });
    stationCourts(retail,{P,R,RECT,rod:entryTubeWorld});
    for(const [id,name,s0,t0,s1,t1,face,kind] of [...otherShops,...gateOneShops]){
      if(buildPlazaRoom(retail,{P,R,RECT,beam:entryTubeWorld,ground:facadeGround},
        {id,name,s0,t0,s1,t1,face}))continue;
      if(gateOneShop(retail,{P,R,RECT,beam:entryTubeWorld,ground:facadeGround},
        {id,name,s0,t0,s1,t1,face}))continue;
      if([8,20,22].includes(id)){
        const zone=nativeGateOne(retail,{P,R,zone:lzone,shop:name,id,s0,t0,s1,t1});
        const author=id===20?seesShop:id===8?tianjinShop:gelatiShop;
        author(retail,{P,R,lbox,lwall,lzone:zone},s0,t0,s1,t1);
      }
    }
  });
  // The filmed BUDDHA'S BELLY arch needs a double-height viewing bay. Widen
  // only this portion of the existing street void, as a single connected hole.
  const west2=westGalleryKit(K),walkRail=atriumRailing(west2);
  // At the reading room the original .40 m gap could not clear a walker.
  // Continue the upper aisle on a local cantilever. Keep it and both
  // bridges in this same slab cut, with an unbroken rail around the step.
  const famVoidST=[[187.8,-92],[191.1,-92],[191.1,-68],[191.8,-68],[191.8,-59.8],[191.1,-59.8],
    [191.1,34],[187.8,34],[187.8,-29.84],[188.978,-29.84],[188.978,-40.74],
    [187.8,-40.74],[187.8,-59.8],[184.8,-59.8],[184.8,-68],[187.8,-68]];
  const famVoid=famVoidST.map(([s,t])=>P(s,t));
  hole(['f2'],famVoid);
  // Light wells to either side of the existing 2F pedestrian crossing. The
  // upper classrooms, shops and crosswalk retain their full walking surfaces.
  for(const [s0,t0,s1,t1] of [[193,18.6,201.9,21.8],[192.4,26.9,195.45,28.5]]){
    hole(['f2'],RECT(s0,t0,s1,t1));
    for(const [a,b,c,d] of [[s0,t0,s1,t0],[s1,t0,s1,t1],[s1,t1,s0,t1],[s0,t1,s0,t0]])
      walkRail(a,b,c,d);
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
    if(a[0]!==b[0]){walkRail(...a,...b);continue;}
    let lo=Math.min(a[1],b[1]);const hi=Math.max(a[1],b[1]);
    for(const [t0,t1] of crossings) if(lo<t0&&hi>t1){
      walkRail(a[0],lo,a[0],t0);
      lo=t1;
    }
    walkRail(a[0],lo,a[0],hi);
  }
  for(const [t0,t1] of crossings){
    K.slab(RECT(187.78,t0,191.12,t1),Y2,{mat:{tex:'tile',color:0xcac0b1},under:0xe2dace,thick:.16});
    for(const t of [t0,t1])walkRail(187.8,t,191.1,t);
  }
  lzone(168.3,-96,203.6,38,{place:'famille',name:'파미에스테이션',floor:'1F',sub:'1층 매장 · 1~7게이트',y0:familleY,y1:4.65,priority:5});
  lzone(187.8,-92,191.1,34,{place:'famille',name:'파미에스테이션 실내 거리',floor:'1F',sub:'1층 매장 안내',y0:familleY,y1:8.5,priority:6});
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
  const sideFlights={...stairsFinish,rails:true,sideMat:0xc3baa9,railMat:0x3f3e39};
  for(const [t,w] of southOpenings){
    K.stairs(...P(sE9(t),t),...P(sE9(t)-2.4,t),{...sideFlights,w});
  }
  K.stairs(...P(186,-98.6),...P(186,-96.2),{...sideFlights,w:4});
  stationThresholds(K,{P,R,RECT,southOpenings,arrivalOpenings,sE9,arrivalS,rod:entryTubeWorld});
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
  stationBays(K,{P,R,RECT,rod:entryTubeWorld,clockFace});
  onRetail(()=>{
    groundDetail('파미에 1층 안내',RECT(187,-29,192,-22),()=>{
      lsign(['파미에스테이션','1층 매장 안내'],189.5,-26,3.15,4.8,.7,'W',{bg:'#383228',fg:'#f4e6c5'});
    });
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
      // A double-sided directory stands on a drained stone foot. Keep
      // the two bypasses and the route beside the underside of the arcade.
      const ss=187.58,tt=-41.5;
      lbox(ss,tt,.423,3.723,.026,.098,0x5b5548);
      lbox(ss,tt,.372,3.667,.124,.126,0xb2a18b);
      lbox(ss,tt,.241,3.567,.25,2.719,'ccFamBrick');
      lbox(ss,tt,.296,3.709,2.969,.068,0xd6c3a2,{solid:false});
      lbox(ss,tt,.422,3.806,3.036,.056,0x313334,{solid:false});
      for(const m of [-1,1]){
        const q=ss+.155*m,side=m===1?'S':'N';
        lbox(q,tt,.101,3.264,.574,2.107,0x282522,{solid:false});
        for(const h of [.604,2.612])lbox(q+.049*m,tt,.027,3.209,h,.041,0xb59866,{solid:false});
        for(const v of [-1.571,1.571])lbox(q+.047*m,tt+v,.029,.043,.649,1.967,0xb59866,{solid:false});
        for(const v of [-1.696,1.696])lbox(q-.018*m,tt+v,.086,.116,.211,2.799,0x383934,{solid:false});
        lbox(q+.023*m,tt,.145,3.203,2.682,.061,0x282522,{solid:false});
        lbox(q+.051*m,tt,.038,3.037,2.671,.014,{tex:'emit',color:0xfef0d4},{solid:false});
        const da=P(ss+.214*m,tt-1.52*m),db=P(ss+.214*m,tt+1.52*m);
        K.quad('ccFamDirectory17',[[da[0],.686,da[1]],[db[0],.686,db[1]],
          [db[0],2.586,db[1]],[da[0],2.586,da[1]]],[AX*m,0,AZ*m]);
        lsign('파미에스테이션',ss+.168*m,tt,2.861,1.81,.189,side,{bg:'#332b25',fg:'#f5e2bc'});
      }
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
    [6,'무월식탁',[342,51,421,98],'N','food']
  ];
  // Photo sequence #244–260 identifies four restaurants in the separate
  // east entrance hall. Their western floor-key proxies shared the same
  // names and menus. Fit seating to those west bays rather than a second
  // set of shops. The original key is retained in the research log.
  buildRoofFlights(west2);
  westRecesses(west2,clockFace);
  for(const [id,name,r,front,kind]of fam2Cells){
    const a=F2P(r[0],r[1]),b=F2P(r[2],r[3]);
    const s0=Math.min(a[0],b[0]),s1=Math.max(a[0],b[0]),t0=a[1]+.12,t1=b[1]-.12;
    if(id===1){
      KNOWN.add(name);
      const cafe=coffeeWindow(K,s1-1.34,(t0+t1)/2);
      halffCoffee(cafe.kit,{P,RECT,lbox,lwall,lsign,lzone,R},s0,t0,s1,t1,Y2);
      coffeeService(west2,s1,t0,t1,cafe.visibleFrom);
      continue;
    }
    if(id===4){
      // The coffee room now sits opposite the rest arcade. Reserve the
      // original through aisle and rebuild the four seats in their bays.
      waitingArcade(west2,s0,t0,s1,t1);
      lzone(s0,t0,s1,t1,{name,place:'famille',floor:'2F',y0:Y2,y1:8.45,priority:12});
      continue;
    }
    KNOWN.add(name);
    westRestaurant(west2,{id,name,s0,t0,s1,t1,front});
  }
  lzone(168.3,-96,187.7,38,{place:'famille',name:'파미에스테이션',floor:'2F',sub:'하프커피 · 카츠8 · 매우매오 · 무월식탁',y0:Y2,y1:8.6,priority:7});
  // Frame HgbY_flKpMI_29 shows a short local step down, not an entire B1 drop.
  // The authoritative 1F guide places both terminal gates on the same floor;
  // keep the two existing level connections and lead onward to the real exit.
  for (const [side,face,label] of [[-1,'N','파미에스테이션 · 계단 ↓'],[1,'S','호남선 터미널 ↑']]) {
    lsign(label,167+side*.015,21.8,3.77,4.7,.5,face,{bg:'#302d26',fg:'#f7d66a'});
  }
  onGardenDatum(cafeDatum,()=>gardenLounge(west2));
  onGardenDatum(cafeDatum,()=>buildGardenGallery(K,{P,RECT,lbox,lwall,lcyl,lsign,lzone,beam,y:Y2,west:west2}));
  // Night: the garden landing under the glass canopy has no collision roof, and the flight and the upper terrace are open.
  // The canopy counts as the landing's roof; one lamp on the facade beside the middle of the flight lights the flight and the terrace.
  K.coveredLightWell?.(RECT(202.6,19,206.05,37.05),Y2,8.4);
  {const [x,z]=P(209.6,30.5);K.streetLight?.(x,11.8+cafeDatum-relief(x,z),z,.5);}

  // Official Famille M1F drawing: Outback long west bar and DimDimSum east corner, not1F shops.
  buildDiningAnnex(west2);
  outbackFront(K,{P,R,lbox,lsign,lzone});
  dimDimsum(K,{P,RECT,R,lbox,lwall,lsign,lzone});
  lzone(190,-50,203,20,{name:'파미에스테이션 중층',floor:'1M',sub:'아웃백 · 딤딤섬',y0:5,y1:8.6,priority:8});
  // Round20 famille/L2: the paired 2F↔1F flights are rebuilt at (26,166)→(22,156) by famille.
  // No ghost flight, slab hole, landing rails or directional sign at this gallery end.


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
  // The station hall and long north arcade meet exactly at s=151. Give
  // the granite floor its own coursing while retaining the elevator opening.
  const split=151;
  const northBasement=clipHalf(B1POLY,q=>localS(q)-split);
  const southBasement=clipHalf(B1POLY,q=>split-localS(q));
  K.slab(northBasement,YB1,{mat:'ccLinkMarble',under:false,ceil:false,
    holes:H.b1.filter(h=>localS(h[0])<split),edge:false});
  buildSouthHall(K,{Y:YB1,outline:southBasement,holes:H.b1.filter(h=>localS(h[0])>=split),
    mat:southFinishes,clip:clipHalf,localT});
  southService(K,{Y:YB1,mat:southFinishes});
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
  // The four Sweet Garden flights rise through this same B1 sheet.
  // Cut both its visible underside and collision from the 1F opening.
  planCeilingHoles.push(hallLayout(.011).well);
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
  // The passage owns its recessed storefronts, supports and coffering.
  // The existing vertical opening at the northern end stays clear.
  southPassage(K,{Y:YB1,mat:southFinishes});
  K.hpoly('ccHosParquet',RECT(87,16.6,94,38.3),YB1+.022,true);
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
  // Keep a 2.53 m landing between the stair rail and the service wall.
  // The old corner at t -1.40 left only 85 cm including wall thickness.
  const serviceEdge=.285;
  const boh2=RECT(155.7,serviceEdge+.15,168.4,33.8);
  onGardenJoint(()=>K.slab(south2,Y2,{mat:M.f2Floor,under:0xece4d3,holes:[...H.f2.filter(h=>K.pointInPoly(...center(h),south2)),boh2],thick:.3}));
  K.hpoly(0xece4d3,boh2,Y2-.3,false);
  lwall(155.4,serviceEdge,168.6,serviceEdge,Y2,C2,{mat:'ccFamBuffBrick'});
  lwall(155.5,serviceEdge,155.5,34,Y2,C2,{mat:'ccFamBuffBrick'});
  lwall(168.52,-1.41,168.52,serviceEdge,Y2,C2,{mat:'ccFamBuffBrick'});
  lwall(155.4,34,168.6,34,Y2,C2,{mat:'ccFamBuffBrick'});
  // One plain service door on the lift-lobby face, so the long brick wall reads as back-of-house.
  lbox(162,serviceEdge-.09,1.14,.03,Y2,2.18,0x3b3e40,{solid:false});lbox(162,serviceEdge-.106,1,.04,Y2,2.1,0x8b8f90,{solid:false});
  lbox(162.38,serviceEdge-.15,.04,.05,Y2+.98,.14,0x2a2c2d,{solid:false});
  lsign('관계자 외 출입금지',162,serviceEdge-.137,Y2+1.55,.72,.15,'W',{bg:'#4a4e51',fg:'#ffffff',pxPerM:180});
  // Glass balustrades on the 2F edges that overlook the high concourse.
  galleryFinish();
  hallRail(138.5,23,151,23,Y2);hallRail(138.5,23,138.5,38.3,Y2);hallRail(151,.2,151,23,Y2);
  hallRail(-18,23,3,23,Y2);hallRail(3,21.36,3,23,Y2);hallRail(-18,23,-18,38.3,Y2);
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
    for(const [s,t] of [[225,-90],[225,-72],[225,-38],[230,-17],[268,-94],[268,-69],[246,6.5]]){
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
      [251,3.75],[277,-61.25],[273,-41.25],[235,-13.75],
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
  lzone(151, -99, 205, 39, { name: '파미에스테이션 2F', floor: '2F', sub: '하프커피 · 카츠8 · 매우매오 · 무월식탁', y0: C1, y1: C2, priority: 2 });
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
    b1Arrival({name:'디저트 아일랜드 앞',destinationId:'sweet-park',aliases:['디저트 매대'],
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
    b1Arrival({name:cell.name,aliases:cell.aliases,pitchDeg:cell.pitchDeg,place:'centralcity',floor:'B1',
      mapDestination:true,x,y:YB1,z,yaw:Math.atan2(x-lookX,z-lookZ)});
  }
  {
    // Start on the public approach to the Food Hall's wood portal, not in
    // the restaurant or on the upper Famille terrace.
    const [x,z]=HP(1369,331.5),[lookX,lookZ]=HP(1420,331.5);
    b1Arrival({name:'하우스 오브 신세계 푸드홀 입구',destinationId:'house-of-shinsegae',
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
  const upperLanding=hosUpperR20(K,foodLevel,gateWine,facadeGround);
  // The B1 plan puts the door beside Miga Hotpot and Ice Cream Society, facing
  // the lounge. Fit the car inside the marked bay, clear of Miga's frontage.
  const [cabS,markerT]=HPst(1544,459),cabT=markerT-.74;
  const [cabX,cabZ]=P(cabS,cabT);
  const basement={label:'B1',y:foodLevel,name:'푸드홀'};
  const basementLanding=K.elevator({name:upperLanding.name,x:cabX,z:cabZ,rotY:F.W,
    w:1.4,d:1.8,topH:2.75,mat:0x635246,doorMat:0x51453c,floors:[basement]});
  K.slab(RECT(cabS-.7,cabT-.9,cabS+.7,cabT+.9),foodLevel+2.83,{mat:0x706355,under:0xe1d6c1,walk:false,thick:.08});
  lsign('하우스 오브 신세계',cabS,cabT-.99,foodLevel+2.7,1.35,.19,'W',{bg:'#4c4036',fg:'#fff3dc'});
  // Raised B1 lift between the two shopfronts. The three solid walls,
  // 1.10 m opening, car footprint and four-floor interaction remain the
  // standard elevator. Finish the cabin and outer returns locally.
  K.detail({name:'하우스 푸드홀 · 승강기',floor:'B1',poly:RECT(cabS-1.3,cabT-1.72,cabS+1.3,cabT+1.23),
    y0:foodLevel,y1:foodLevel+3.128,visualOnly:true},()=>{
    const f=arcadeFrame(K,cabX,cabZ,foodLevel,F.W),{box}=f;
    const satin={color:0xb9aa8a,gloss:.462},marble={tex:'marble',color:0xebe3d2,gloss:.354};
    box(0,-.792,.066,1.181,.023,2.556,mirrored);
    box(0,-.773,.061,1.184,.031,.578,houseOak);
    for(const t of [.126,.631,2.551])box(0,-.743,t,1.206,.044,.038,satin);
    box(0,-.689,.927,1.153,.046,.044,satin);
    for(const m of [-1,1]){
      box(m*.603,-.013,.039,.029,1.511,2.557,marble);
      box(m*.561,-.032,.926,.043,1.271,.044,satin);
      box(m*.562,-.619,.926,.113,.039,.044,satin);
      box(m*.562,.582,.926,.113,.039,.044,satin);
      box(m*.568,.368,1.063,.036,.218,.517,darkTrim);
      for(let j=0;j<4;j++)box(m*.552,.37,1.122+j*.104,.023,.089,.044,j===0?reading:satin);
      box(m*.588,-.692,.122,.029,.042,2.398,linen);
      box(m*.539,.061,2.587,.066,1.279,.046,reading);
    }
    box(0,.018,2.631,1.246,1.694,.097,0xe1d9c9);
    box(0,.018,2.593,.799,1.136,.041,mirrored);
    box(0,.129,.028,1.171,1.734,.011,marble);
    for(let j=0;j<3;j++)box(0,.852+.071*j,.034,1.064,.019,.009,satin);
    for(const m of [-1,1]){
      box(m*.805,0,.044,.094,1.992,2.783,houseOak);
      box(m*.861,-.054,.227,.039,1.752,2.423,0x725037);
      for(let i=0;i<7;i++)box(m*.885,-.733+.222*i,.263,.022,.028,2.317,satin);
      box(m*.795,1.006,.043,.235,.191,2.786,houseOak);
      box(m*.831,1.101,.208,.081,.046,2.324,diningTrim);
      box(m*.821,1.129,.272,.034,.017,2.231,linen);
      box(m*.846,0,.069,.166,2.027,.133,darkTrim);
      box(m*.836,-.046,2.632,.175,1.952,.048,diningTrim);
    }
    box(0,-1.023,.047,1.821,.153,2.746,houseOak);
    for(let j=0;j<9;j++)box((j-4)*.179,-1.107,.281,.034,.028,2.326,sycamore);
    box(0,-.036,2.801,1.91,2.303,.197,houseOak);
    box(0,-.015,2.789,1.926,2.312,.042,diningTrim);
    box(0,-.015,2.993,1.927,2.309,.041,linen);
    box(0,1.011,2.584,1.444,.061,.012,satin);
  });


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
function hallLayout(bleed=0){
  const PI=Math.PI,R=Math.atan2(.358,.934),AX=Math.sin(R),AZ=Math.cos(R),EX=AZ,EZ=-AX;
  const P=(s,t)=>[-46+(s+19)*AX+t*EX,43.1+(s+19)*AZ+t*EZ];
  const RECT=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
  return {PI,R,AX,AZ,EX,EZ,P,RECT,well:RECT(21-bleed,2.25-bleed,33+bleed,8.75+bleed)};
}

function hallR20(K) {
  const {PI,R,AX,AZ,EX,EZ,P,RECT,well}=hallLayout();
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
  const floorFace=(poly,mat,y=.028,axis=0)=>{
    // Clip ornamental faces too: a non-colliding marble face can still hide a well.
    const clip=(poly,f)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);if(fa<=0)out.push(a);if((fa<=0)!==(fb<=0)){const k=fa/(fa-fb);out.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]);}}return out;};
    let rest=poly;for(const f of[q=>q[0]-21,q=>33-q[0],q=>q[1]-2.25,q=>8.75-q[1]]){const part=clip(rest,f);if(part.length>=3)K.hpoly(mat,part.map(q=>P(...q)),y,true,null,axis);rest=clip(rest,q=>-f(q));if(rest.length<3)break;}
  };
  const marble={tex:'marble',color:0xe9e8e4,gloss:.7};
  // End the cut at the conveyor landing so the deck cannot cover its first downhill step.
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
  // Keep the tread paths clear through their actual endpoints rather
  // than capping the last .4/.6 m with the upper landing surface.
  K.slab([[32,-12],[38,-12],[38,12],[32,12],[32,8.75],[33,8.75],
    [33,3.44],[33.6,3.44],[33.6,2.34],[33,2.34],[33,2.25],[32,2.25],
    [32,-.34],[32.4,-.34],[32.4,-1.44],[32,-1.44]].map(q=>P(...q)),3.6,
    {mat:galleryMat,thick:.22});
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
  // Keep the 2.10 × 7.20 flight and the actual 1M slab cut. The opaque
  // stepped core used to be open to the 1F controller at its high end.
  function northGalleryStair(){
    const bronze={color:0x9f7947,gloss:.61},bronzeEdge={color:0xddbd87,gloss:.63};
    const mode={color:0x344842,gloss:.46},slate={tex:'marble',color:0x50605a,gloss:.39};
    const skin={tex:'marble',color:0xd7cdbd,gloss:.32},rim={tex:'marble',color:0xebe5d7,gloss:.51};
    const beam={tex:'emit',color:0xffebbf},d={solid:false};
    const stairP=(s,t,y)=>{const [x,z]=P(s,t);return [x,y,z];};
    const rail=(s,t)=>-2.5+s*t;
    const segment=(s,t,y,w,h,r,mat)=>lbox(s,t,w,r,y,h,mat,d);
    const s0=-2.5,t0=-22,t1=-14.8,rise=3.6,steps=21;
    const at=f=>t0+(t1-t0)*f,high=f=>rise*f;
    K.stairs(...P(s0,t0),...P(s0,t1),{ya:0,yb:rise,w:2.1,
      mat:{tex:'marble',color:0xf1ebdc,gloss:.39},nosing:slate,railMat:bronze,sideMat:skin});
    // Rear return and skirts stop below the treads. No collision crosses
    // the moving surface, the ascending centre line or the 1M head.
    lwall(-3.56,t1,-1.44,t1,0,3.302,{mat:slate,thick:.034});
    for(const side of [-1,1]){
      const s=rail(side,1.063),lip=rail(side,1.193);
      lwall(lip,t0,lip,t1,rise,rise+1.022,{mat:'glass',thick:.028});
      for(let i=1;i<7;i++){
        const p1=i/7,p2=(i+1)/7,back=high(p1)-.023;
        K.phys.addWall(...P(s,at(p1)),...P(s,at(p2)),0,back,.048,'centralcity');
      }
    }
    lwall(-3.695,t0,-1.305,t0,rise,4.622,{mat:'glass',thick:.029});
    K.detail({name:'중앙홀 · 중층 서측 계단',floor:'1F',poly:RECT(-4.26,-23.65,.02,-13.11),y0:0,y1:5.27},()=>{
      const plate=(s,a,b,h0,h1,mat)=>face(mat,[stairP(s,at(a),high(a)+h0),stairP(s,at(b),high(b)+h0),
        stairP(s,at(b),high(b)+h1),stairP(s,at(a),high(a)+h1)],true);
      for(const sign of [-1,1]){
        const s=rail(sign,1.05),side=rail(sign,1.083),lip=rail(sign,1.193);
        for(const [layer,y,w,mat] of [[side,.018,.067,slate],[side,.154,.033,bronze],[side,.201,.018,beam]]){
          const a=y>.1?.024:.01;
          tube([layer,at(a),high(a)+y],[layer,at(.994),high(.994)+y],w,mat);
        }
        // The load-bearing cheeks carry real joints, a foot moulding and
        // a canted cap. The landing guard is independent of the handrail.
        for(let i=0;i<7;i++){
          const a=i/7+.001,b=(i+1)/7-.001;
          face(i%2?skin:rim,[stairP(side,at(a),.028),stairP(side,at(b),.028),
            stairP(side,at(b),high(b)+.133),stairP(side,at(a),high(a)+.133)],true);
          if(i)segment(side,at(i/7),.019,.015,high(i/7)+.126,.012,bronze);
          const x=at(a+.015);
          if(i%2===1){
            segment(side+sign*.016,x,.177,.239,.096,.284,bronze);
            segment(side+sign*.041,x,.221,.031,.032,.212,beam);
          }
          plate(s,a+.003,b-.003,.258,.836,'glass');
        }
        for(let i=0;i<=7;i++){
          const f=i===0?.014:i===7?.986:i/7,t=at(f);
          segment(s,t,high(f)+.122,.046,.804,.047,bronze);
          segment(s,t,high(f)+.157,.079,.075,.08,bronzeEdge);
          segment(lip,t,3.617,.034,1.007,.034,bronze);
          segment(lip,t,3.597,.077,.112,.074,mode);
        }
        for(const [y,width,mat] of [[3.638,.076,slate],[3.708,.017,bronzeEdge],[4.618,.062,bronze]]){
          tube([lip,t0,y],[lip,t1,y],width,mat);
        }
        for(const [t,y,dir] of [[t0,.95,-1],[t1,4.55,1]]){
          tube([s,t,y],[s,t+dir*.229,y],.059,bronze);
          tube([s,t+dir*.229,y],[s,t+dir*.229,y-.173],.059,bronze);
          tube([s,t+dir*.229,y-.173],[s,t+dir*.229,y-.739],.041,bronze);
          segment(s,t+dir*.229,y-.95,.084,.231,.084,slate);
        }
        segment(side,-18.394,.032,.071,.122,7.24,slate);
        segment(side,-18.188,.156,.075,.026,6.828,bronzeEdge);
      }
      for(const [y,w,mat] of [[3.638,.076,slate],[3.708,.017,bronzeEdge],[4.618,.062,bronze]]){
        tube([-3.703,t0,y],[-1.297,t0,y],w,mat);
      }
      for(const s of [-3.69,-2.5,-1.31])segment(s,t0,3.6,.048,1.016,.048,bronze);
      for(const [t,y] of [[t0-.479,.029],[t1+.469,3.609]]){
        // Contrasting field and purpose-made stud rows at both landings.
        segment(s0,t,y,1.984,.008,.378,slate);
        for(let i=0;i<19;i++)for(const line of [-1,0,1])
          lcyl(s0+(i-9)*.102,t+line*.092,y+.008,.026,.008,bronzeEdge,{solid:false,seg:8});
      }
      for(let i=0;i<steps;i++){
        const h=high((i+1)/steps),t=at(i/steps);
        segment(s0,t+.072,h+.002,2.068,.004,.024,slate);
        if(i%3===1)segment(s0,t-.006,h-.109,.649,.013,.008,bronze);
      }
      // The solid end now reads as a real stone return with a mounting
      // seam, a closed bronze inset and restrained lighting.
      for(const off of [-.972,-.843,.843,.972])segment(s0+off,t1+.043,.112,.033,3.121,.037,bronze);
      for(const [y,h,mat] of [[.032,.107,mode],[.145,.035,bronze],[2.917,.027,bronzeEdge],[3.205,.066,bronze]])
        segment(s0,t1+.048,y,2.128,h,.054,mat);
      segment(s0,t1+.058,.407,1.42,2.258,.051,bronze);
      segment(s0,t1+.094,.449,1.351,2.169,.027,rim);
      for(let i=-4;i<=4;i++){
        const q=i/4,base=.849+.128*Math.cos(q*3.14),h=1.117+.338*Math.sin(q*3.14);
        segment(s0+.131*i,t1+.126,base,.066,h,.047,i%2?bronze:slate);
      }
      const marker=(h,label,side)=>{
        segment(s0+.008,t0-.021,h-.193,1.926,.402,.067,mode);
        lsign(label,s0,t0-.07,h,1.803,.338,side,{bg:null,fg:'#fff7e4',pxPerM:236});
      };
      marker(4.175,'1M   중층 식당가   ↑','W');
      lsign('1F  오픈 스테이지',s0,t0+.026,4.175,1.822,.284,'E',{bg:null,fg:'#fff6dc',pxPerM:228});
    });
  }
  northGalleryStair();
  // The public floor wraps behind the stair and both north corner walls.
  // In the raw model all three neighbouring *interior* openings were
  // mistaken for exterior portals because the 1F zone ended at s=0.
  function northUndercroft(){
    const w0=-18.771,t0=-32.412,t1=-3.329;
    const ceiling=[[-3.702,-22.002],[-1.298,-22.002],[-1.298,-14.798],[-3.702,-14.798]].map(q=>P(...q));
    const front=[P(w0,t0),P(0,t0),P(0,t1),P(w0,t1)];
    const [x,z]=P(-5.73,-23.661);
    K.zone({name:'센트럴시티 중앙홀',sub:'오픈 스테이지 · 중층 계단',floor:'1F',poly:front,
      y0:0,y1:3.422,priority:8,shop:false,streetAccess:false,mapArrival:{x,z,yaw:R-2.01}});
    K.slab([[w0,t1],[w0,t0],[3,t0],[3,-30],[-15.2,-30],[-15.2,t1]].map(q=>P(...q)),0,
      {mat:marble,under:false,ceil:false,edge:false});
    // The public gallery crosses above the first bay. Fit its cladding
    // under the slab; keep the complete stairwell clear at every height.
    const ledger={tex:'marble',color:0xded7ca,gloss:.29};
    const soffit=0xf4efe5;
    K.hpoly(soffit,front,3.289,false,[ceiling]);
    K.phys.addCeiling(front,3.289,{holes:[ceiling]});
    const ends=[[w0,-32.411,-.016,-32.411],[w0,-32.406,w0,t1]];
    // Continuous inner stone skin strictly inside both existing party walls.
    // Its back lies flush with the surveyed model's skew rather than cutting
    // into either of the adjoining module's public rooms.
    for(const end of ends)lwall(...end,0,3.314,{mat:ledger,thick:.084});
    for(const s of [-3.702,-1.298])lbox(s,-18.4,.035,7.23,3.256,.134,ledger,{solid:false});
    for(const t of [-22.002,-14.798])lbox(-2.5,t,2.438,.03,3.256,.134,ledger,{solid:false});
    const trim=(s,t,ds,dt,y,h,mat)=>lbox(s,t,ds,dt,y,h,mat,{solid:false});
    const walnut={tex:'wood',color:0x82705c},brass={color:0xb28d5f,gloss:.47};
    const soot={color:0x393734,gloss:.23},fir={tex:'marble',color:0x4f635b,gloss:.36};
    const line={tex:'emit',color:0xffe7b5},white={tex:'emit',color:0xfff6e6};
    // Ends of the suspended ceiling line up exactly with the upper slab
    // edge and the ticket-hall partition. Keep the plate behind the rail.
    trim(-.051,-22.187,.11,20.435,3.208,.189,ledger);
    trim(-.048,-22.187,.112,20.435,3.196,.018,brass);
    trim(-.049,-22.187,.117,20.435,3.281,.029,soot);
    trim(-.054,-22.187,.106,20.435,3.392,.02,soffit);
    trim(-.078,-30.71,.14,3.427,3.391,.244,ledger);
    trim(-.1,-30.718,.149,3.419,3.615,.024,brass);
    K.detail({name:'중앙홀 · 계단 뒤 회랑',floor:'1F',y0:0,y1:3.435,poly:front},()=>{
      // Fine perimeter slots, bronze reveals and continuous stone skirting.
      for(const [y,h,mat,width] of [[.038,.134,fir,.104],[.185,.016,brass,.098],[2.142,.029,brass,.087],
        [2.186,.047,soot,.123],[2.246,.017,line,.129],[3.039,.089,ledger,.142],[3.129,.056,brass,.157]]){
        trim(w0+.05,(t1+t0)/2,width,t1-t0,y,h,mat);
        trim(w0/2,t0+.05,-w0,width,y,h,mat);
        trim((w0-7)/2,-3.419,-w0-7,width,y,h,mat);
      }
      // Granite return around the rear of the retained café.
      for(const [s,t,ds,dt] of [[-5.602,-8.094,.052,7.824],[-2.78,-12.1,5.542,.061]]){
        trim(s,t,ds,dt,.186,2.995,ledger);
        for(const [y,h,mat] of [[.039,.14,fir],[.18,.021,brass],[2.322,.043,brass],[2.867,.141,soot],[3.129,.101,ledger]])
          trim(s,t,ds+.036,dt+.036,y,h,mat);
      }
      for(let i=1;i<6;i++)trim(-5.653,-12.005+i*1.303,.028,.019,.202,2.12,brass);
      for(let i=1;i<5;i++)trim(-5.491+i*1.081,-12.148,.019,.032,.202,2.12,brass);
      // The transverse joints of the ceiling and the square floor module
      // align at the spine, returning around the projecting staircase.
      const depth=t1-t0,sz=depth/7;
      const coffer=(a,b,c,e,index)=>{
        const m=(a+c)/2,n=(b+e)/2,L=c-a,D=e-b;
        const perimeter=(off,w,h,y,mat)=>{
          for(const sign of [-1,1]){
            trim(m,n+sign*(D/2-off-w/2),L-2*off,w,y,h,mat);
            trim(m+sign*(L/2-off-w/2),n,w,D-2*off-2*w,y,h,mat);
          }
        };
        perimeter(.001,.123,.104,3.158,ledger);
        perimeter(.125,.028,.059,3.19,brass);
        perimeter(.154,.095,.039,3.245,soot);
        perimeter(.198,.038,.017,3.24,line);
        if(index%2===0)for(const side of [-1,1]){
          trim(m+side*(L*.31),n,.135,D-.83,3.226,.056,soot);
          trim(m+side*(L*.31),n,.057,D-.917,3.218,.011,white);
        }else{
          trim(m,n,L-.888,.137,3.22,.067,soot);
          for(const side of [-1,1])for(const f of [.22,.37]){
            lcyl(m+side*L*f,n,3.158,.084,.117,brass,{solid:false,seg:12});
            lcyl(m+side*L*f,n,3.153,.061,.009,white,{solid:false,seg:12});
          }
        }
      };
      for(let j=0;j<7;j++){
        const b=t0+j*sz,e=b+sz;
        coffer(-18.625,b,-12.238,e,j);
        coffer(-12.236,b,-5.799,e,j+1);
        if(e<-22.06)coffer(-5.797,b,-.194,e,j);
      }
      coffer(-5.797,t0+2*sz,-.194,-22.157,3);
      coffer(-5.793,-14.634,-.196,-12.164,1);
      trim(-.887,-18.372,.138,7.249,3.225,.064,soot);
      trim(-.887,-18.372,.077,7.071,3.217,.011,line);
      for(let i=0;i<8;i++){
        const t=-21.729+i*.974;
        trim(-4.739,t,1.787,.047,3.163,.128,walnut);
      }
      const stripe=(s,t,ds,dt,y,mat)=>K.hpoly(mat,RECT(s-ds/2,t-dt/2,s+ds/2,t+dt/2),y,true);
      for(const [back,far] of [[-17.859,-31.455],[-17.672,-31.272]]){
        stripe(back,-17.731,.063,26.767,.028,fir);
        stripe(back/2,far,-back,.067,.028,fir);
      }
      for(const [s,w,h,mat] of [[-6.59,.139,.029,fir],[-6.467,.054,.03,brass],[-6.382,.031,.029,fir]]){
        stripe(s,-17.771,w,27.062,h,mat);
      }
      // Threshold direction is to the real upper restaurant gallery.
      trim(-2.5,-22.32,2.248,.084,2.578,.409,soot);
      trim(-2.5,-22.354,2.291,.082,2.565,.026,brass);
      for(const x of [-3.277,-1.723])trim(x,-22.32,.028,.028,2.967,.336,brass);
      lsign('←  오픈 스테이지',-2.5,-22.269,2.783,2.093,.286,'E',{bg:null,fg:'#fffbea',pxPerM:228});
      lsign('↑   중층 식당가   1M',-2.5,-22.381,2.782,2.109,.313,'W',{bg:null,fg:'#fffbea',pxPerM:246});
    });
  }
  northUndercroft();
  // The unmarked wing behind the stair has no verified tenant. Use
  // freestanding banquettes and low planting, leaving both end aisles,
  // the clear route to the flight and the original corner walls in place.
  function northGallerySeats(){
    const lamps={tex:'emit',color:0xffefcf},band={color:0xac8652,gloss:.53};
    const wood={tex:'wood',color:0x77543d,gloss:.26},bronze={color:0x6a533b,gloss:.41};
    const white={tex:'marble',color:0xe5dbca,gloss:.45},base={tex:'marble',color:0x4f5c53,gloss:.34};
    const ink={color:0x2c3434,gloss:.29},sand={color:0xb28d65,gloss:.23};
    const leather=[{color:0x718375,gloss:.26},{color:0x936244,gloss:.31},{color:0x65757c,gloss:.22}];
    const positions=[[-15.37,-28.864,2.328,0],[-15.109,-18.438,4.38,1],[-15.257,-8.547,3.832,2]];
    const greens=[[-9.983,-25.671,.469],[-9.899,-15.917,.491],[-9.821,-5.836,.461]];
    const outline=(s,t,w,len,r,n=5)=>{
      const q=[];
      for(let k=0;k<4;k++)for(let j=0;j<=n;j++){
        const a=(k+j/n)*PI/2;
        q.push(P(s+(k===0||k===3?1:-1)*(w/2-r)+Math.cos(a)*r,
          t+(k<2?1:-1)*(len/2-r)+Math.sin(a)*r));
      }
      return q;
    };
    // Solid seat-and-back envelopes match the low obstacle at ankle and
    // waist levels. Collision is present before a seat is in detail range.
    for(const [s,t,L] of positions){
      K.phys.addPolyWalls(outline(s,t,1.424,L,.334,4),0,.665,.018,'centralcity');
    }
    for(const [s,t,r] of greens)
      K.phys.addPolyWalls(outline(s,t,r*2,r*2,r,3),0,.717,.021,'centralcity');
    K.detail({name:'중앙홀 · 계단 뒤 좌석과 석재 벽감',floor:'1F',y0:0,y1:3.31,poly:RECT(-18.83,-32.44,-5.46,-3.311)},()=>{
      const decor={solid:false},trim=(s,t,ds,dt,y,h,m)=>lbox(s,t,ds,dt,y,h,m,decor);
      const shadow=K.material('ccGallerySoftShadow',new K.THREE.MeshBasicMaterial({
        color:0x3a362b,transparent:true,opacity:.112,depthWrite:false,side:K.THREE.DoubleSide
      }));
      const lathe=(s,t,rows,cap,n=4)=>{
        let old,h;
        for(const [y,w,L,r,mat] of rows){
          const next=outline(s,t,w,L,r,n);
          if(old)for(let i=0;i<next.length;i++){
            const a=old[i],b=old[(i+1)%old.length],c=next[(i+1)%next.length],p=next[i];
            face(mat,[[a[0],h,a[1]],[b[0],h,b[1]],[c[0],y,c[1]],[p[0],y,p[1]]]);
          }
          h=y;old=next;
        }
        if(cap)K.hpoly(cap,old,h,true);
      };
      for(const [s,t,L,key] of positions){
        for(const extra of [.037,.12,.239])
          K.hpoly(shadow,outline(s,t,1.41+extra,L+extra,.354+extra*.43),.022+extra*.019,true);
        lathe(s,t,[[.029,1.218,L-.281,.36],[.121,1.218,L-.281,.36,ink],
          [.151,1.365,L-.118,.381,band],[.175,1.391,L-.091,.387,lamps],
          [.341,1.42,L-.017,.411,wood],[.369,1.432,L,.417,bronze]],wood);
        for(const side of [-1,1]){
          const center=s+side*.421,col=leather[key],n=Math.round(L/.722),D=(L-.254)/n;
          for(let i=0;i<n;i++){
            const m=t+(i+.5-n/2)*D;
            lathe(center,m,[[.368,.517,D-.048,.039],[.392,.564,D-.014,.058,col],
              [.454,.572,D-.014,.06,col],[.469,.556,D-.021,.061,sand],
              [.478,.552,D-.027,.057,col],[.496,.506,D-.063,.049,col]],col,3);
          }
          trim(s+side*.129,t,.046,L-.409,.439,.304,wood);
          for(let j=0;j<2;j++)trim(s+side*.151,t,.017,L-.411,.521+j*.125,.019,band);
          for(const m of [-1,1])trim(s+side*.583,t+m*(L*.5-.16),.141,.028,.305,.093,band);
        }
        lathe(s,t,[[.397,.212,L-.417,.096],[.748,.186,L-.422,.088,ink],
          [.772,.227,L-.391,.095,band],[.933,.201,L-.433,.089,leather[key]],
          [.978,.131,L-.482,.064,leather[key]]],leather[key],4);
        for(const sign of [-1,1]){
          const rail=t+sign*(L/2-.14);
          trim(s,rail,.934,.169,.37,.084,wood);
          trim(s,rail,.834,.18,.454,.012,band);
          trim(s,rail,.802,.164,.466,.019,white);
        }
      }
      // Different species, inclinations and crown heights; each folded
      // leaf has two faces and a recessed central vein.
      function garden(s,t,r,seed){
        const random=K.rand(seed+8173),wooden=seed===1;
        const [x,z]=P(s,t);
        for(const add of [.047,.127]){
          const w=2*r+add;
          K.hpoly(shadow,outline(s,t,w,w,w/2,5),.026+add*.018,true);
        }
        const lip=(y,radius,h,mat)=>K.cyl({x,z,y,r:radius,h,mat,solid:false,seg:28});
        lip(.031,r*.771,.112,bronze);lip(.123,r*.814,.051,band);
        lip(.166,r*.944,.453,wooden?wood:white);
        if(wooden)for(let i=0;i<30;i++){
          const a=i*PI/15;trim(s+r*.949*Math.cos(a),t+r*.949*Math.sin(a),.027,.027,.181,.42,bronze);
        }
        lip(.602,r,.027,band);lip(.629,r*.975,.036,white);lip(.665,r*.891,.019,0x49372c);
        const woodTones=[0x4f6943,0x718354,0x2d5641,0x85975c,0x485f3b];
        for(let i=0;i<seed*5+23;i++){
          const a=i*2.399963+seed,side=Math.sin(a),front=Math.cos(a);
          const h=(.57+random()*.645)*(seed===1?1.179:seed===0?.883:.736);
          const bend=.198+random()*.437,w=.057+random()*.051;
          const root=r*(.07+.441*random());
          const f=(q,b=0,j=0)=>{
            const d=root+Math.sin(q*.827)*bend+q*q*.148;
            return [x+side*d+front*b,.673+h*(q+.241*Math.sin(q*PI)-.256*q*q)+j,z+front*d-side*b];
          };
          const col=woodTones[i%woodTones.length];
          for(const dir of [-1,1]){
            const edge=q=>f(q,dir*(.002+w*Math.pow(Math.abs(Math.sin(PI*q)),.635)),
              -.047*Math.sin(q*PI)*(.82+Math.sin(i+q*PI)*.17));
            const vein=q=>f(q,0,.008*Math.sin(q*PI));
            for(let j=0;j<4;j++){
              const begin=j/4,end=(j+1)/4;
              face(dir>0?col:woodTones[(i+1)%5],[vein(begin),edge(begin),edge(end),vein(end)],true);
            }
          }
        }
      }
      for(const [j,o] of greens.entries())garden(...o,j);
      // Shallow illuminated wall niches take their three-centred curve
      // from the existing balcony bays. Keep every niche within 165 mm
      // of the current walls, away from the circulation band.
      const alcove=(s,t,angle,width,key)=>{
        const b=arcadeFrame(K,...P(s,t),0,angle);
        const radius=width*.408,top=1.659,dark=key%2?ink:base;
        b.box(0,.018,.268,width,.045,1.792,bronze);
        b.box(0,.047,.309,width-.081,.021,1.702,dark);
        for(const side of [-1,1]){
          b.box(side*(width*.5-.091),.083,.358,.046,.069,1.613,band);
          b.box(side*(radius-.008),.08,.391,.038,.044,top-.387,band);
        }
        const arch=(a,r,v,y)=>b.xyz(r*Math.sin(a),v,top+Math.cos(a)*y);
        for(let i=0;i<20;i++){
          const a=-PI/2+i*PI/20,c=a+PI/20;
          face(band,[arch(a,radius,.104,.269),arch(c,radius,.104,.269),
            arch(c,radius-.035,.104,.236),arch(a,radius-.035,.104,.236)],true);
        }
        const high=.479+key*.413;
        for(let i=0;i<18;i++){
          const p=(i-8.5)/8.5,u=p*radius*.911;
          const a=.561+.196*Math.cos(p*4.43+high)+.077*Math.sin(p*6.891+high);
          const h=.614+.325*Math.cos(p*3.55+high*.58);
          b.box(u,.096,a,width*.021,.067,h,i%3?band:champagneTint);
          if(i%3===0)b.box(u,.138,a+.012,width*.006,.022,h*.875,lamps);
        }
        b.box(0,.081,1.955,width-.24,.12,.029,bronze);
        b.box(0,.106,1.941,width-.293,.074,.017,lamps);
      };
      const champagneTint={color:0xd6b588,gloss:.45};
      const span=28.571/7;
      for(let i=0;i<7;i++){
        const t=-32.225+(i+.5)*span;
        if(i%2===0)alcove(-18.716,t,F.S,3.372,i);
        for(const dt of [-1.96,-1.843]){
          trim(-18.645,t+dt,.141,.058,.195,2.883,white);
          trim(-18.577,t+dt,.021,.023,.213,2.824,band);
        }
        if(i%2===1){
          trim(-18.627,t,.124,.169,.452,1.353,wood);
          trim(-18.562,t,.073,.092,.599,1.057,lamps);
          for(const y of [.583,1.642])trim(-18.558,t,.096,.132,y,.037,band);
        }
      }
      for(const [s,t,angle,w,key] of [[-15.214,-32.357,F.E,4.271,8],[-8.793,-32.357,F.E,4.823,3],
        [-3.252,-32.357,F.E,3.614,1],[-13.415,-3.467,F.W,4.94,9]]){
        alcove(s,t,angle,w,key);
      }
      for(const s of [-17.872,-12.142,-6.233,-.887]){
        trim(s,-32.296,.194,.143,.167,2.877,wood);
        trim(s,-32.211,.052,.067,.226,2.779,band);
      }
      // Seats use the model's hip origin. Small offsets towards the aisle
      // leave room for the actual backrests and bags on neighbouring pads.
      const visit=(index,side,dt,dy,h,yaw,outfit,shirt,pants)=>{
        const [s,t]=positions[index];
        for(const offset of [-.103,.103]){
          const qs=s+side*.833,qt=t+dt+side*yaw*.307+offset;
          for(const extra of [0,.051])K.hpoly(shadow,outline(qs,qt,.286+extra,.13+extra,.061,3),.032+extra*.029,true);
        }
        lperson(s+side*.403,t+dt,dy,{rotY:(side>0?F.S:F.N)+yaw,h,sit:true,outfit,shirt,pants});
      };
      visit(0,-1,.476,.038,1.691,.172,'knit',0x6b7896,0x383a45);
      visit(1,1,-.478,.029,1.737,.074,'shirt',0x928267,0x48484b);
      visit(1,1,.752,.034,1.71,-.198,'cardigan',0x465658,0x282a31);
      visit(1,-1,1.538,.027,1.749,-.036,'hoodie',0x675872,0x353638);
      visit(2,1,-.713,.041,1.687,.099,'knit',0x8c6555,0x41443d);
      for(const [s,t,angle,h,outfit,shirt] of [[-14.267,-29.416,F.N+.18,1.638,'blouse',0x747978],
        [-16.968,-10.084,F.N-.119,1.767,'shirt',0x435772]])
        lperson(s,t,.021,{rotY:angle,h,outfit,shirt,pants:0x35393c,browse:false});
      const book=arcadeFrame(K,...P(-14.74,-19.799),.496,F.S-.226);
      for(const [off,col] of [[.003,0x314644],[.024,0xf1ead6],[.041,0x4e4641]]){
        book.box(0,0,off,.182,.263,.021,col);
      }
      book.box(.039,0,.064,.017,.237,.002,0xcfb16a);
      const tote=arcadeFrame(K,...P(-14.79,-8.115),.495,F.S+.073);
      tote.box(0,0,.005,.313,.147,.281,0xcba885);
      for(const side of [-1,1]){
        tote.box(0,side*.069,.029,.296,.019,.029,0x7a6149);
        for(const u of [-.078,.078])tote.box(u,side*.047,.267,.013,.016,.122,0x5b4630);
        tote.box(0,side*.047,.372,.163,.016,.016,0x5b4630);
      }
    });
  }
  northGallerySeats();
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
  // Reveal the depth of the cut, including the underside seen while
  // ascending. The existing Blender soffit retains its own footprint.
  const bankDetail=()=>{
    const steel={color:0x9c9f9b,gloss:.57},steelEdge={color:0x5b6262,gloss:.51};
    const bronze={color:0x987e54,gloss:.46},lamp={tex:'emit',color:0xe0f5ef};
    const dark={color:0x323937,gloss:.27},plaster={tex:'marble',color:0xe0d9cc};
    const free=(s,t,ds,dt,y,h,mat)=>lbox(s,t,ds,dt,y,h,mat,{solid:false});
    for(const [t,sign]of[[2.25,-1],[8.75,1]]){
      free(27,t,12,.084,-.312,.32,steel);
      free(27,t+sign*.067,12,.138,-.349,.053,dark);
      free(27,t+sign*.061,11.948,.047,-.354,.015,lamp);
      for(let i=0;i<12;i++){
        free(21.5+i,t-sign*.048,.085,.018,-.286,.261,steelEdge);
        free(21.5+i,t+sign*.024,.079,.113,.028,.117,bronze);
      }
      free(27,t+sign*.031,12,.083,.127,.028,steel);
      free(27,t,12,.082,.921,.062,steelEdge);
    }
    free(21,5.5,.082,6.509,-.312,.323,steel);
    free(20.97,5.5,.111,6.533,-.361,.067,dark);
    free(20.948,5.5,.039,6.42,-.368,.014,lamp);
    free(20.971,5.5,.086,6.533,.129,.032,steel);
    // Head and foot comb plates stay the original moving assemblies.
    // Thin sill lines indicate the travel direction without a solid step.
    for(const [index,t]of [3.05,4.65,6.25,7.85].entries()){
      for(const [s,y,m] of [[20.322,K.LEVELS.B1,-1],[33.667,0,1]]){
        free(s,t,.276,1.242,y+.018,.011,steel);
        for(let j=0;j<7;j++)free(s+(j-3)*.034,t,.013,1.181,y+.03,.005,steelEdge);
        const boarding=(index<2)===(m<0);
        free(s+m*.237,t,.065,1.14,y+.016,.009,boarding?0x3c786d:0x925643);
      }
    }
    // A common light trough and two destination faces parallel to the
    // comb plates. No extra barriers or controls are added to the lanes.
    function approach(s,t,h,y,rot,caption,width){
      const bar=arcadeFrame(K,...P(s,t),y,rot);
      bar.box(0,0,h,width,.106,.389,dark);
      bar.box(0,0,h-.029,width+.022,.129,.036,bronze);
      bar.box(0,.006,h-.039,width-.234,.061,.019,lamp);
      bar.sign(caption,0,.058,h+.191,width-.187,.198,'#fff8e9',{pxPerM:163});
      for(const m of [-1,1])bar.disk(m*(width*.381),0,h+.383,.017,-.31-y-h-.378,steelEdge,9);
    }
    approach(19.982,3.843,2.797,K.LEVELS.B1,F.N,'↑  1F  중앙홀',2.737);
    // Ground-floor exit over the downhill pair, supported from the 1M deck.
    const desc=arcadeFrame(K,...P(34.035,7.032),0,F.S);
    desc.box(0,0,2.421,2.978,.113,.419,0x305a56);
    desc.box(0,.001,2.395,3.014,.137,.031,bronze);
    desc.sign('B1  스위트 가든',0,.065,2.646,2.698,.211,'#fff8e6');
    for(const m of [-1,1])desc.disk(m*1.147,0,2.837,.017,.562,steelEdge,8);
    // Pale panelled return above the garden. Do not cover either of
    // the sloped short flights that enter the mezzanine from its north.
    free(33.031,5.533,.094,6.189,3.404,.106,steel);
    for(let i=1;i<6;i++){
      const t=3.018+i*1.03;
      free(33.872,t,1.499,1.009,3.299,.075,plaster);
      free(33.261,t,.065,.939,3.279,.026,lamp);
    }
  };
  K.detail({name:'스위트 가든 · 중앙홀 승강구',floor:'B1',poly:RECT(18.7,2,35.21,9),
    y0:K.LEVELS.B1,y1:3.48},bankDetail);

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
  // The north and east shops share the registered edges and the 1M gallery.
  const shopFurnish=(y,poly,name,fn)=>{
    const opt={name:'중앙홀 매장 · '+name,floor:y?'1M':'1F',y0:y,y1:y+3.4,poly};
    let built=false;const once=()=>{if(built)return;built=true;fn();};
    K.detail(opt,once);
    // The neighbouring Shinsegae area includes the connecting 1M corridor.
    // Keep its restaurant interiors visible before the area reload; the
    // once guard avoids duplicating details when both groups are enabled.
    if(y===3.6){K._.setCurrent('shinsegae');K.detail(opt,once);K._.setCurrent('centralcity');}
  };
  // Lower only the upper joinery. The neighbouring department store's
  // 0.50 m slab starts at y=6.50 over these rooms. Preserve door heights,
  // furniture, handrails and people at their original metre dimensions.
  const shopTop=h=>h<=2.312?h:2.312+(h-2.312)*.625;
  function galleryJoinery(v){
    const box=(x,z,y,w,d,h,mat,solid)=>v.box(x,z,shopTop(y),w,d,shopTop(y+h)-shopTop(y),mat,solid);
    const disk=(x,z,y,r,h,mat,seg,solid)=>v.disk(x,z,shopTop(y),r,shopTop(y+h)-shopTop(y),mat,seg,solid);
    const sign=(name,x,z,y,w,h,fg,opt)=>{
      const lo=shopTop(y-h/2),hi=shopTop(y+h/2);
      return v.sign(name,x,z,(hi+lo)/2,w,hi-lo,fg,opt);
    };
    return {...v,box,disk,sign};
  }

  // Each hall room has its own shop coordinates. Its origin is the
  // door centre, negative depth runs into the shop. Only the shell and
  // ceiling are created on initial entry to this level.
  function hallBay(name,origin,face,w,d,door,y){
    const yaw=F[face],cen=P(...origin),base=y+.044;
    const upper=y===3.6,local=arcadeFrame(K,...cen,base,yaw);
    const v=upper?galleryJoinery(local):local;
    const {box,disk,at,sign}=v;
    const frame=(u,z,a=0,h=0)=>{
      const p=at(u,z),f=arcadeFrame(K,p.x,p.z,base+h,yaw+a);
      return upper&&h===0?galleryJoinery(f):f;
    };
    const localPoly=(u,z,a,b)=>{
      const pt=(x,v)=>{const q=at(x,v);return[q.x,q.z];};
      return [pt(u,z),pt(a,z),pt(a,b),pt(u,b)];
    };
    const reveal=0x302e2b,iron={color:0x424343,gloss:.42};
    const gilt={color:0xb39a66,gloss:.61};
    const oak={tex:'wood',color:0xb38a59,gloss:.43};
    const tea={tex:'wood',color:0x584132,gloss:.32};
    const stone={tex:'marble',color:0xe3ddcd,gloss:.52};
    const steel={color:0xb2b2ab,gloss:.64};
    const lamp={tex:'emit',color:0xffe1b3};
    const round=(u,z,h,r,thick,mat,seg=12)=>{
      v.disk(u,z,h,r,thick,mat,seg);
    };
    const extent=localPoly(-w/2+.077,-d+.083,w/2-.077,-.072);
    if(upper)K.slab(localPoly(-w/2,-d,w/2,0),6.487,
      {mat:iron,under:0xebe8dc,thick:.051,walk:false});
    else K.slab(extent,y+3.226,{mat:iron,under:0xebe8dc,thick:.092,walk:false});
    function envelope(floor,finish,wall,worktop){
      K.hpoly(floor,extent,base,true);
      // The setback glazing already exists as a collidable wall. Feed
      // the jambs, sill and transom from that actual opening width.
      box(0,.049,2.428,w-.091,.275,.743,finish);
      box(0,.169,2.443,w-.142,.099,.043,worktop);
      box(0,.131,3.096,w-.131,.118,.051,worktop);
      box(0,-.115,2.396,w-.222,.603,.044,reveal);
      box(0,-.081,2.373,w-.428,.047,.023,lamp);
      for(const m of [-1,1]){
        const side=(w-door)/2,u=m*(w+door)/4;
        box(u,.001,.006,side-.052,.14,.129,finish);
        box(u,.003,.121,side-.056,.11,.038,worktop);
        box(m*(door/2+.031),.037,.022,.081,.178,2.388,finish);
        box(m*(door/2+.021),.113,.192,.031,.053,2.197,worktop);
        box(m*(w/2-.067),.013,.029,.113,.206,2.451,finish);
        if(side>1.447)box(u,.023,.147,.037,.098,2.255,finish);
        box(u,.013,2.171,side,.059,.041,finish);
        box(u,.069,.944,side-.117,.022,.038,worktop);
        box(m*(w/2-.147),-d+.164,.068,.134,.193,2.989,finish);
      }
      box(0,-d+.094,.029,w-.195,.036,3.056,wall);
      box(0,-d+.158,.026,w-.249,.096,.137,finish);
      box(0,-d+.177,2.938,w-.19,.149,.097,finish);
      box(0,-d+.224,2.89,w-.316,.047,.058,lamp);
      box(0,-.07,.002,door-.067,.145,.013,worktop);
    }
    function spot(u,z,h=3.087){
      round(u,z,h-.061,.089,.067,reveal,12);
      round(u,z,h-.067,.069,.013,gilt,12);
      round(u,z,h-.076,.052,.016,lamp,12);
    }
    function pendant(u,z,h,colour,size=.206){
      round(u,z,h+.159,.013,2.946-h,reveal,8);
      round(u,z,3.013,.096,.081,iron,12);
      round(u,z,h+.149,size*.306,.116,colour);
      round(u,z,h+.035,size*.817,.127,colour,18);
      round(u,z,h,size,.061,colour,18);
      round(u,z,h-.028,size*.79,.036,lamp,18);
    }
    const vessels=[];
    function cylinder(u,z,h,r,l,mat){
      const p=at(u,z);
      // Instanced stock uses integer vertex colours, including when the
      // matching serving ware is specified as a glossy local material.
      vessels.push([p.x,base+h,p.z,r,l,mat.color??mat]);
    }
    function cup(u,z,h,colour=0xe4dfd4){
      cylinder(u,z,h,.078,.011,0xe3ded4);
      cylinder(u,z,h+.012,.049,.078,colour);
      cylinder(u,z,h+.089,.041,.003,0x553c26);
      box(u+.054,z,h+.033,.022,.019,.04,colour);
    }
    function machine(u,z,h,colour){
      const f=frame(u,z);
      f.box(0,0,h,.769,.462,.066,iron);
      f.box(0,-.138,h+.065,.734,.183,.377,colour);
      f.box(0,.026,h+.297,.776,.403,.18,colour);
      f.box(0,.242,h+.323,.679,.032,.107,iron);
      for(const m of [-1,1]){
        f.disk(m*.173,.081,h+.253,.085,.054,steel,10);
        f.box(m*.173,.157,h+.105,.151,.072,.072,0xe6e3d9);
        for(let n=0;n<3;n++)f.box(m*(.073+n*.085),.265,h+.358,.048,.012,.034,n===1?lamp:steel);
      }
      f.box(0,0,h+.481,.791,.451,.033,steel);
      for(let i=0;i<5;i++){
        const c=u-.296+i*.139;
        cylinder(c,z+.082,h+.513,.043,.072,0xe6e1d8);
        if(i>1)cylinder(c,z-.082,h+.513,.047,.077,0x38433e);
      }
    }
    function till(u,z,h,colour=iron){
      box(u,z,h,.339,.266,.047,iron);
      box(u,z,h+.047,.087,.098,.114,steel);
      box(u,z,h+.136,.403,.079,.235,colour);
      box(u,z+.043,h+.157,.34,.014,.181,0x202e30);
      box(u,z+.053,h+.276,.227,.009,.029,0xa5c1ad);
      box(u+.299,z+.099,h,.143,.161,.073,reveal);
      box(u+.299,z+.107,h+.072,.104,.103,.009,steel);
    }
    function patron(u,z,a,h,shirt,sit=false,browse=false){
      const p=at(u,z);
      K.person(p.x,base,p.z,{h,rotY:yaw+a,shirt,pants:0x3e4144,sit,browse});
    }
    // Seat and table tops carry their own footprint. Plate rims, feet
    // and arms stay out of the player collision grid.
    function chair(u,z,a,colour,timber=oak,guest){
      const f=frame(u,z,a);
      f.box(0,0,.358,.449,.451,.075,colour,true);
      f.box(0,-.196,.702,.434,.058,.119,timber);
      for(const m of [-1,1]){
        f.box(m*.175,-.185,.014,.044,.044,.744,timber);
        f.box(m*.175,.171,.014,.042,.041,.346,timber);
      }
      f.box(0,-.19,.594,.387,.044,.069,timber);
      if(guest)patron(u,z,a+guest[2],guest[0],guest[1],true);
    }
    function tabletop(u,z,width,depth,colour=oak){
      const posts=Math.max(1,Math.ceil(Math.max(width,depth)/1.379));
      for(let i=0;i<posts;i++){
        const fraction=(i+.5)/posts-.5;
        const q=u+(width>depth?fraction*width:0),r=z+(depth>=width?fraction*depth:0);
        round(q,r,.01,.196,.047,iron);
        round(q,r,.044,.041,.682,iron);
        round(q,r,.665,.136,.043,iron);
      }
      box(u,z,.706,width,depth,.055,colour,true);
    }
    function finish(){if(vessels.length)K.stockCylinders('중앙홀 · '+name+' · 식기와 상품',vessels);}
    return {v,frame,box,disk,at,sign,base,name,origin,face,w,d,door,y,extent,
      round,localPoly,envelope,spot,pendant,cylinder,cup,machine,till,patron,chair,tabletop,finish,
      reveal,iron,gilt,oak,tea,stone,steel,lamp};
  }

  function northCafe(room){
    const {frame,box,round,sign,base,name,origin,w,d,envelope,spot,pendant,cup,machine,till,
      patron,chair,tabletop,cylinder,finish,reveal,iron,gilt,oak,tea,stone,steel,lamp}=room;
    const milk={color:0xeeeade,gloss:.32},garden={color:0x365547,gloss:.23};
    const forest={tex:'tile',color:0x476557,gloss:.28};
    const slate={tex:'tile',color:0x696058,gloss:.37},rust={color:0x925137,gloss:.23};
    const sb=name==='STARBUCKS',ice=name==="o'slo";
    const floor=sb?slate:ice?{tex:'tile',color:0xd7d6c7,gloss:.49}:{tex:'marble',color:0xdac89f,gloss:.55};
    const flank=sb?reveal:ice?0xd2c2a8:0x793c36;
    envelope(floor,flank,sb?tea:ice?milk:0xc6b5a3,sb?oak:ice?iron:gilt);
    if(sb){
      hallLandmarkName('starbucks',name,origin[0]+.218,origin[1],base+2.762,4.22,.647,'S');
    }else{
      if(ice)box(0,.189,2.507,3.47,.056,.564,milk);
      sign(name,0,.246,2.766,ice?1.901:2.667,.457,ice?'#374234':'#f3dba4',{font:'serif',pxPerM:176});
    }
    function storage(u,z,length,h,colour){
      const count=Math.max(2,Math.floor(length/.674)),span=length/count;
      box(u,z,.019,length,.481,h-.031,iron,true);
      for(let j=0;j<count;j++){
        const x=u-length/2+(j+.5)*span;
        box(x,z+.244,.114,span-.018,.025,h-.186,colour);
        box(x,z+.264,h-.146,.207,.031,.021,steel);
      }
      box(u,z,h-.053,length+.023,.55,.063,steel);
    }
    function island(u,z,length,depth,colour,h=.903){
      box(u,z,.021,length-.047,depth-.039,h-.027,colour,true);
      box(u,z+.5*depth,.013,length,.04,.071,reveal);
      box(u,z+.5*depth,h-.081,length,.024,.023,lamp);
      box(u,z,h-.056,length+.033,depth+.053,.069,stone);
      for(let i=0;i<Math.floor(length/.151);i++){
        box(u-length/2+.085+i*.151,z+depth*.5,.105,.032,.026,h-.204,ice?oak:sb?tea:gilt);
      }
    }
    function menu(u,z,h,label,items,w){
      box(u,z,h,w,.075,.684,flank);
      box(u,z+.042,h+.034,w-.078,.028,.609,sb?iron:milk);
      sign(label,u,z+.073,h+.483,w*.722,.132,sb?'#fff2d3':'#33291c',{pxPerM:213});
      sign(items,u,z+.073,h+.229,w*.812,.258,sb?'#f3e6d3':'#44382d',{pxPerM:208});
    }
    function cakeCase(u,z,len,colour){
      const glass={tex:'glass',color:0xd3e5d8};
      box(u,z,.934,len,.507,.072,colour);
      for(const m of [-1,1]){
        box(u+m*len/2,z,1.004,.015,.513,.663,glass);
        for(const side of [-1,1])box(u+m*(len/2-.008),z+.241*side,1.004,.028,.029,.676,colour);
      }
      box(u,z+.258,1.009,len,.014,.639,glass);
      box(u,z,1.658,len+.047,.554,.041,colour);
      for(const y of [1.034,1.242,1.449]){
        box(u,z,y,len-.021,.459,.021,milk);
        box(u,z+.236,y,len-.031,.028,.035,colour);
        box(u,z-.194,y+.166,len-.039,.042,.018,lamp);
        const cakes=Math.floor(len/.292);
        for(let k=0;k<cakes;k++){
          const x=u-len/2+len*(k+.5)/cakes,coats=[0x653621,0xc49659,0xf8dcb5,0xae663f];
          const idx=(k+Math.floor(y*5))%4;
          box(x,z+.007,y+.026,.217,.181,.017,0xede6d5);
          box(x,z+.007,y+.043,.14,.141,.078,coats[idx]);
          box(x,z+.007,y+.117,.148,.144,.009,idx===0?0xcc8542:0xffebd0);
          cylinder(x+.014,z+.043,y+.132,.019,.019,idx%2?0x872622:0x60442c);
          box(x,z+.139,y+.022,.104,.013,.047,milk);
        }
      }
    }
    for(const u of [-w/2+.773,0,w/2-.773]){
      spot(u,-.848);spot(u,1.322-d);
    }
    // Warm wash to the lowered perimeter walls. The west return
    // stops on either side of the real second door into Central F1.
    for(const m of [-1,1]){
      const x=m*(w/2-.112),side=[[-d+.103,-.114]];
      if(sb&&m<0)side.splice(0,1,[-d+.104,-4.471],[-1.73,-.114]);
      for(const [a,b]of side){
        box(x,(a+b)/2,.041,.053,b-a,.928,ice?oak:sb?tea:rust);
        box(x,(a+b)/2,1.001,.097,b-a,.034,gilt);
        box(x,(a+b)/2,1.034,.039,b-a,1.937,ice?milk:sb?0xd0c6ad:0xe5cdad);
      }
      box(x,-d/2,2.888,.125,d-.185,.182,flank);
      box(x-m*.078,-d/2,2.941,.049,d-.247,.042,lamp);
    }
    // Cross-grain strips and individual downlights sit on a shallow
    // ceiling carrier. Three separate counter layouts follow below.
    for(let i=0;i<7;i++)box(0,-d+.526+.211*i,3.011,w-.304,.095,.076,sb?tea:ice?oak:flank);
    if(sb){
      storage(0,-5.467,5.649,.906,iron);
      island(.007,-3.993,5.38,.694,tea,.927);
      machine(-1.683,-5.464,.921,iron);machine(.267,-5.464,.921,iron);
      till(-1.265,-3.876,.946);cakeCase(1.429,-3.969,1.806,iron);
      for(let i=0;i<4;i++){
        const x=-2.411+i*1.581;
        menu(x,-5.724,1.936,['커피','음료','티','푸드'][i],[
          ['아메리카노','카페 라떼'],['콜드 브루','초콜릿'],['얼 그레이','캐모마일'],['케이크','샌드위치']][i],1.405);
      }
      for(let n=0;n<3;n++){
        const x=-2.33+n*.171;
        for(let i=0;i<4;i++)cylinder(x,-4.012,.942+.041*i,.045,.084,0xf5eadb);
      }
      patron(-.876,-4.694,.139,1.696,0x2c5441);
      patron(1.417,-4.762,-.359,1.767,0x394a39);
      // Shared table with an inset charging spine. Aisles from the
      // front and the side meet at a clear square before the register.
      const c=.849,z=-1.509;
      tabletop(c,z,.788,1.959,oak);
      box(c,z,.759,.099,1.786,.015,iron);
      for(const a of [-.639,0,.639]){
        box(c,z+a,.774,.083,.134,.015,steel);
        box(c,z+a,.79,.039,.063,.005,reveal);
      }
      const readers=[[1.705,0x56667c,.094],null,[1.628,0xc18e67,-.087],[1.681,0x8e8075,.076]];
      let k=0;
      for(const m of [-1,1])for(const s of [-1,1]){
        chair(c+m*.621,z+s*.511,-m*PI/2,tea,oak,readers[k]);
        if(readers[k])cup(c+m*.203,z+s*.584,.764);
        k++;
      }
      for(const s of [-1,1])pendant(c,z+.503*s,2.099,iron,.197);
      tabletop(-2.378,-.929,.667,.677,oak);
      for(const m of [-1,1])chair(-2.374+m*.549,-.929,-m*PI/2,tea,oak,m===1?[1.652,0x55715e,.078]:null);
      cup(-2.216,-.87,.764,0x36533c);
      // Merchandise shelving faces the long return. The corner beside
      // the display remains free for guests looking across both doors.
      const f=frame(3.097,-1.867,-PI/2);
      f.box(0,0,.081,2.534,.178,2.295,tea,true);
      for(let j=0;j<4;j++){
        f.box(0,.104,.407+j*.465,2.429,.242,.041,oak);
        for(let k=0;k<7;k++){
          const u=-1.042+k*.348;
          f.box(u,.159,.451+j*.465,.191,.113,j%2?.241:.184,k%3===0?garden:milk);
          f.box(u,.219,.508+j*.465,.082,.019,.045,0xab854b);
        }
      }
      for(const t of [-4.466,-1.735])box(-3.32,t,.019,.2,.084,2.523,reveal);
      box(-3.31,-3.099,2.542,.156,2.817,.432,tea);
      // Thin side-wall return ends at the existing 3GATE antechamber.
      frame(-3.408,-3.099,-PI/2).sign('STARBUCKS',0,.008,2.748,1.914,.264);
    }else if(ice){
      storage(0,-4.986,6.371,.873,milk);
      island(0,-3.478,5.966,.739,milk);
      menu(-1.47,-5.221,1.932,'밀크 아이스크림',['우유','바닐라'],1.883);
      menu(1.556,-5.221,1.932,'아이스크림',['컵','콘'],1.883);
      for(const x of [-1.734,-.778,.178]){
        box(x,-4.951,.903,.831,.533,.971,steel);
        box(x,-4.669,1.572,.761,.063,.243,0x363936);
        box(x,-4.657,.968,.727,.082,.373,iron);
        box(x,-4.544,.958,.687,.292,.061,steel);
        for(const a of [-.224,0,.224]){
          round(x+a,-4.578,1.286,.041,.231,steel,10);
          round(x+a,-4.533,1.389,.027,.319,reveal,8);
          box(x+a,-4.51,1.666,.103,.043,.067,lamp);
        }
      }
      till(1.939,-3.409,.92);patron(1.364,-4.204,-.246,1.687,0xe2d8bf);
      patron(-2.141,-4.231,.167,1.735,0x6d6859);
      for(let i=0;i<9;i++){
        const u=-2.499+.241*i;
        cylinder(u,-3.379,.929,.067,.11,i%2?0xc49a57:0xd7b273);
        for(let j=0;j<4;j++)cylinder(u,-3.379,1.034+j*.043,.072-.013*j,.051,i%3===2?0x6c3a2a:0xfff1d8);
      }
      for(let i=0;i<3;i++)pendant((i-1)*1.879,-3.397,2.04,0x577263,.144);
      for(const m of [-1,1]){
        const x=m*3.071;
        tabletop(x,-1.675,.64,.674,stone);
        for(const j of [-1,1]){
          chair(x,-1.675+j*.579,j>0?PI:0,0xb8ba9f,oak,m+j?[1.664,m>0?0x7a6868:0xb97e56,.077]:null);
        }
        cup(x+.081,-1.637,.769);
        box(x,-.231,.035,1.103,.284,.411,oak,true);
        box(x,-.233,.446,1.149,.312,.031,milk);
        sign("o'slo",x,.109,1.47,.678,.212,'#344936');
      }
    }else{
      storage(0,-5.441,5.334,.925,rust);
      island(-.114,-3.971,5.223,.678,flank,.871);
      machine(-1.432,-5.405,.938,iron);
      menu(.943,-5.725,1.937,'젤라토',['컵 · 콘','여러 가지 맛'],2.153);
      menu(-1.446,-5.725,1.937,'브런치',['크루아상','샌드위치'],2.173);
      patron(-1.377,-4.676,-.103,1.698,0x825f45);
      patron(.746,-4.679,.192,1.66,0x504946);
      till(-2.017,-3.897,.89,flank);
      // Two rows of stainless gelato pans with a glass cover, labels
      // and a horizontal light bar. No borrowed food photograph.
      const tones=[0x9e6039,0xe3bdb4,0xe0be88,0xb7a771,0x613924,0xe2d3bb,0xadae84,0xc18e62];
      const x0=.62;
      box(x0,-3.968,.898,3.087,.656,.049,steel);
      for(let j=0;j<2;j++)for(let k=0;k<8;k++){
        const u=x0+(k-3.5)*.368,z=-3.837-j*.296;
        box(u,z,.951,.341,.272,.059,iron);
        box(u,z,1.003,.312,.249,.038,tones[(k+j*3)%8]);
        for(let n=0;n<3;n++)box(u+.083*(n-1),z,1.028,.069,.197,.037+.009*((k+j+n)%3),tones[(k+j*3)%8]);
        if(!j)box(u,z+.122,1.068,.089,.019,.064,milk);
      }
      box(x0,-3.617,.931,3.107,.024,.579,'glass');
      box(x0,-3.941,1.514,3.063,.654,.021,'glass');
      box(x0,-3.616,1.486,3.189,.053,.059,gilt);
      for(const s of [-1,1]){
        box(x0+s*1.536,-3.945,.928,.043,.673,.621,flank);
        box(x0+s*1.547,-3.601,.935,.049,.074,.592,gilt);
      }
      box(x0,-3.645,1.464,3.057,.044,.034,lamp);
      for(const m of [-1,1]){
        const u=m*2.102;
        tabletop(u,-1.62,.684,.757,stone);
        for(const j of [-1,1])chair(u,-1.617+j*.671,j>0?PI:0,rust,tea,m+j===2?null:[1.618+.04*m,j>0?0xb6a179:0x62695a,m*.084]);
        cup(u+.08,-1.622,.764);
        pendant(u,-1.619,1.978,gilt,.211);
        for(let i=0;i<7;i++){
          const x=m*(1.677+i*.183);
          box(x,-.112,.047,.054,.101,.851,gilt);
        }
      }
    }
    finish();
  }

  // The separate east-side coffee room and mobile shop (units 20/21)
  // look onto the perimeter corridor. Both keep the plan's E frontage.
  function eastRetail(room){
    const {frame,box,round,sign,name,w,d,envelope,spot,pendant,cup,machine,till,
      patron,chair,tabletop,cylinder,finish,reveal,iron,gilt,oak,tea,stone,steel,lamp}=room;
    if(name==='스타벅스'){
      const holly={tex:'tile',color:0x375646,gloss:.32};
      const sage={tex:'carpet',color:0x58624e};
      const linen={tex:'carpet',color:0xc4a885};
      envelope({tex:'tile',color:0xab9c84,gloss:.31},reveal,holly,gilt);
      sign('STARBUCKS',0,.221,2.766,4.659,.54,'#eaf1df',{pxPerM:190});
      // The frame of the two long windows also supports the service
      // bar. Guests look through it into the outer passage.
      for(const m of [-1,1]){
        const u=m*3.277;
        box(u,-.396,.927,2.971,.469,.072,oak,true);
        for(const k of [-1,0,1]){
          const s=u+k*1.067;
          box(s,-.233,.069,.059,.072,.866,tea);
          box(s,-.328,.831,.047,.186,.074,steel);
          box(s,-.491,1.003,.14,.093,.019,steel);
          box(s,-.49,1.023,.085,.052,.007,iron);
          round(s,-.957,.069,.248,.059,iron);
          round(s,-.957,.108,.047,.514,steel);
          round(s,-.957,.307,.174,.044,steel);
          round(s,-.957,.578,.224,.062,tea);
          room.disk(s,-.957,.64,.207,.046,sage,10,true);
        }
        box(u,-.844,1.983,2.643,.088,.079,reveal);
        for(const k of [-1,1])box(u+.902*k,-.84,2.059,.014,.018,1.032,iron);
        box(u,-.837,1.939,2.616,.041,.044,lamp);
        spot(u,-1.874);
      }
      // A rear backbar leaves a continuous staff lane behind the
      // register. Its return does not intercept the pickup aisle.
      box(.032,-7.553,.028,9.173,.511,.856,tea,true);
      box(.032,-7.552,.884,9.235,.565,.068,iron);
      machine(-2.486,-7.495,.955,steel);machine(-1.554,-7.492,.955,steel);
      for(let i=0;i<9;i++){
        const u=-4.165+i*1.047;
        box(u,-7.297,.102,.995,.035,.717,oak);
        box(u,-7.264,.712,.226,.033,.031,steel);
      }
      for(const m of [-1,1]){
        const u=3.696*m;
        box(u,-7.75,1.038,1.801,.121,1.723,tea);
        for(let j=0;j<3;j++){
          box(u,-7.643,1.107+j*.535,1.754,.262,.052,oak);
          box(u,-7.513,1.173+j*.535,1.719,.036,.035,gilt);
          for(let i=0;i<6;i++){
            const x=u-.725+i*.289,h=1.169+j*.535;
            cylinder(x,-7.592,h,.076,.318,i%2?0xe6e1d0:0x597862);
            cylinder(x,-7.592,h+.303,.081,.031,0x343735);
            cylinder(x,-7.592,h+.122,.081,.054,0xd6af7c);
          }
        }
      }
      for(let k=0;k<4;k++){
        const u=(k-1.5)*1.26;
        box(u,-7.781,1.934,1.208,.059,.717,iron);
        sign(['커피','라떼','티','디저트'][k],u,-7.739,2.454,1.081,.167);
        for(let i=0;i<4;i++){
          box(u-.133,-7.731,2.304-i*.071,.597-(k+i)%3*.12,.016,.019,0xb3b5a6);
          box(u+.361,-7.731,2.304-i*.071,.164,.016,.019,0xa89b83);
        }
      }
      box(.02,-5.931,.043,7.723,.724,.853,tea,true);
      box(.02,-5.942,.878,7.817,.827,.082,stone);
      box(.02,-5.56,.051,7.723,.049,.097,iron);
      box(.02,-5.542,.812,7.723,.048,.029,lamp);
      for(let i=0;i<24;i++)box(-3.67+i*.321,-5.553,.168,.302,.059,.602,i%3?oak:tea);
      till(-1.119,-5.904,.966);till(.106,-5.904,.966);
      for(let i=0;i<6;i++){
        const u=1.258+i*.31;
        box(u,-5.949,.964,.254,.428,.024,tea);
        cup(u,-5.816,.989);
        cylinder(u,-6.011,.99,.066,.129,i%2?0x244b3d:0xb19068);
      }
      box(-2.726,-5.937,.971,1.764,.646,.476,'glass');
      for(let level=0;level<2;level++){
        box(-2.725,-5.941,.981+.204*level,1.765,.607,.029,steel);
        for(let i=0;i<6;i++){
          const x=-3.412+i*.267;
          cylinder(x,-5.897,1.015+.204*level,.114,.024,0xdacdb0);
          cylinder(x,-5.897,1.035+.204*level,.089,.061,level?0xb2834c:0x6a422a);
          cylinder(x,-5.897,1.096+.204*level,.069,.015,0xe5c793);
        }
      }
      box(-2.713,-5.931,1.447,1.831,.667,.048,iron);
      patron(-.413,-6.749,.174,1.679,0x2c5241);
      patron(-2.012,-6.765,3.023,1.714,0x344e38);
      // Deep side banquettes, independent two-seaters and hanging
      // lights leave the central approach wholly open.
      const guests=[[1.711,0xa7997b,-.087],[1.606,0x964f3b,.068],null,[1.718,0x555f6a,.095],
        [1.755,0x394c3b,-.085],null,[1.612,0x878354,.175],[1.657,0xbf8e70,.023]];
      let k=0;
      for(const m of [-1,1]){
        box(m*4.917,-3.604,.053,.121,3.681,2.417,tea);
        box(m*4.759,-3.604,.819,.21,3.548,1.278,sage);
        box(m*4.711,-3.604,2.073,.248,3.501,.055,oak);
        for(const i of [0,1]){
          const z=-2.761-1.533*i,u=m*3.809;
          box(m*4.478,z,.037,.678,1.305,.336,tea,true);
          box(m*4.458,z,.372,.639,1.331,.069,linen);
          box(m*4.684,z,.436,.13,1.286,.524,sage);
          tabletop(u,z,.641,.755,oak);
          const guest=guests[k++];
          if(guest)patron(m*4.403,z,-m*PI/2+guest[2],guest[0],guest[1],true);
          chair(m*3.185,z,m*PI/2,tea,oak,guests[k++]);
          cup(u,z-.141,.768);
          pendant(u,z,1.941,iron,.196);
        }
      }
      for(const m of [-1,1]){
        const u=1.819*m;
        tabletop(u,-3.238,.731,.721,oak);
        for(const j of [-1,1])chair(u,-3.238+j*.615,j===1?PI:0,sage,tea,
          j===1||m===1?[1.614+.037*j, j===1?0x373d50:0x916653,m*.05]:null);
        cup(u+.087,-3.093,.767,0x395c45);
        spot(u,-3.244);
      }
      for(let i=0;i<6;i++)pendant(-3.344+1.332*i,-5.928,2.391,gilt,.167);
      for(let j=0;j<6;j++){
        const z=-2.267-j*.931;
        box(0,z,2.947,w-.319,.101,.139,iron);
        for(const m of [-1,1])box(m*2.366,z-.036,2.893,2.671,.077,.054,lamp);
      }
      finish();return;
    }

    // The old centre plinth crossed the entire direct line from the
    // doorway into the room. Place live devices on two narrow rails
    // framing that axis. No operator plans, prices or personal data.
    const paper=0xf1ebe4,peach=0xd67043,orange={color:0xe55f29,gloss:.44};
    envelope({tex:'tile',color:0xc9c4b7,gloss:.37},0xfaf4ea,paper,steel);
    sign('SK텔레콤',0,.237,2.759,2.546,.483,'#bc4128',{pxPerM:192});
    for(const m of [-1,1]){
      box(m*2.472,-.113,.019,1.684,.174,.529,paper,true);
      box(m*2.472,-.108,.546,1.691,.201,.073,steel);
      box(m*2.472,.007,.623,1.613,.042,.024,lamp);
      box(m*2.472,-.169,.623,1.349,.048,.846,paper);
      box(m*2.472,-.124,.691,1.259,.036,.714,m<0?0xe29c77:0x515e6e);
      for(let i=0;i<4;i++){
        const u=m*2.472-.37+i*.247;
        box(u,-.105,.793,.162,.058,.409,iron);
        box(u,-.073,.818,.132,.019,.352,[0x3a6477,0x94a9af,0xd4b0a3,0x765479][i]);
        box(u,-.055,1.082,.091,.013,.032,lamp);
      }
      const t=m*1.692;
      box(t,-2.202,.053,.511,1.634,.781,paper,true);
      box(t,-2.202,.834,.616,1.731,.071,oak);
      box(t,-2.202,.073,.548,1.651,.057,steel);
      box(t,-2.202,.762,.542,1.665,.048,lamp);
      for(let j=0;j<5;j++){
        const q=frame(t,-1.53-.333*j,-m*PI/2);
        q.disk(0,0,.908,.053,.041,steel,8);
        q.box(0,-.009,.948,.024,.041,.078,steel);
        q.box(0,.028,.958,.081,.023,.157,reveal);
        q.box(0,.043,.966,.073,.009,.139,j%2?0x557889:0x9c7e74);
        q.box(0,.05,1.064,.047,.009,.014,lamp);
        q.box(0,.172,.912,.139,.099,.011,0xf5e6d5);
        q.box(0,.143,.928,.099,.016,.02,iron);
      }
      for(const y of [.735,1.179,1.623,2.067]){
        const f=frame(m*3.291,-2.262,-m*PI/2);
        f.box(0,.041,y,2.759,.186,.043,steel);
        f.box(0,.162,y+.016,2.768,.061,.021,lamp);
        for(let k=0;k<9;k++){
          const x=-1.196+.293*k;
          f.box(x,.066,y+.05,.174,.067,.267,paper);
          f.box(x,.104,y+.084,.137,.015,.163,[0x4d566a,0xd1b091,0xacc1be,0x8d563e][(k+Math.round(y*6))%4]);
        }
      }
      const u=m*1.679;
      box(u,-4.463,.013,1.965,.694,.713,paper,true);
      box(u,-4.436,.723,2.05,.744,.059,oak);
      box(u,-4.801,.782,.062,.048,.208,steel);
      box(u,-4.774,.909,.612,.072,.392,reveal);
      box(u,-4.733,.929,.559,.019,.349,0x283f51);
      box(u,-4.693,1.144,.292,.028,.058,peach);
      box(u,-4.693,1.022,.426,.028,.027,0xb8c7cb);
      for(const j of [-1,1])chair(u+j*.489,-3.633,PI,0x6b7074,steel,m+j===0?[1.673,m>0?0x7b605b:0x616873,.077]:null);
      chair(u,-5.214,0,iron,steel,[1.669,0xb4bbc7,-.073*m]);
      box(u,-5.826,.996,2.042,.088,1.491,m>0?0x674d55:0x616f79);
      box(u,-5.763,1.084,1.884,.039,1.317,paper);
      sign(m<0?'상담':'SK텔레콤',u,-5.713,1.905,1.257,.267,'#514a40');
      box(u,-5.714,1.405,1.329,.028,.116,orange);
    }
    for(const u of [-2.616,0,2.616]){
      box(u,-3.011,2.966,.216,5.544,.126,iron);
      box(u,-3.011,2.935,.171,5.468,.034,lamp);
    }
    for(const u of [-1.49,1.49])for(const z of [-1.294,-2.704,-4.416])spot(u,z);
    finish();
  }

  function shackRoom(room){
    const {frame,box,sign,at,base,envelope,spot,cylinder,till,patron,chair,tabletop,finish,
      reveal,iron,oak,tea,steel,lamp}=room;
    const wall=0xdbdad3,powder={color:0xedeee7,gloss:.41};
    const slate={tex:'tile',color:0x363b38,gloss:.38};
    const bark={tex:'wood',color:0x84553d,gloss:.38};
    const coal={color:0x222929,gloss:.5},green=0x8db95c;
    const milk=0xf4efe0;
    K.texture('ccShackAggregate',384,384,(g,w,h)=>{
      const rnd=K.rand(827013);
      g.fillStyle='#ccc7b8';g.fillRect(0,0,w,h);
      const shades=['#eae4d5','#aba69f','#787875','#d8b98d','#f4f1e4','#aab6aa'];
      for(let i=0;i<2644;i++){
        const u=rnd()*w,v=rnd()*h,r=(.54+3.74*rnd()**4);
        g.beginPath();g.moveTo(u-r,v);g.lineTo(u-r*.37,v-r*1.168);
        g.lineTo(u+r*.725,v-r*.894);g.lineTo(u+r,v+r*.651);
        g.lineTo(u+r*.113,v+r*.512);g.closePath();
        g.fillStyle=shades[Math.floor(rnd()*shades.length)];g.fill();
      }
      g.fillStyle='#544f484b';g.fillRect(0,0,1,h);g.fillRect(0,0,w,1);
    },[2.554,2.554]);
    envelope({tex:'ccShackAggregate',gloss:.44},coal,slate,steel);
    // The projecting word band reads from the central hall. Move the
    // vertical neon mark onto the fixed pane, never in the open door.
    sign('CUSTARD  FRIES  SHAKES  HOT DOGS  CONCRETES  FLOATS  CONES  BURGERS  FROZEN',
      0,.226,2.785,10.614,.247,'#f1f5e5',{pxPerM:139});
    for(const m of [-1,1]){
      const x=m*3.538;
      box(x,.076,.036,3.713,.211,.159,iron);
      box(x,.045,2.137,3.768,.094,.041,steel);
      for(const u of [-1.237,1.237])box(x+u,.037,.157,.039,.112,2.277,iron);
      for(let j=0;j<5;j++)box(x-1.626+j*.798,.179,2.489,.034,.058,.543,iron);
    }
    box(-3.37,.109,1.827,2.823,.067,.043,iron);
    for(const x of [-4.582,-2.135])box(x,.131,1.028,.027,.079,1.441,steel);
    sign(['SHAKE','SHACK'],-3.373,.212,1.696,2.579,1.121,'#9bdfff',{pxPerM:208});
    // Three freestanding ordering stations use the inner left bay.
    // Each has a pedestal, reader, receipt slot and framed lit display.
    for(let k=0;k<3;k++){
      const z=-1.077-k*1.126,f=frame(-4.698,z,PI/2);
      f.box(0,0,.013,.574,.558,.061,iron,true);
      f.box(0,-.028,.068,.336,.244,.961,coal,true);
      f.box(0,-.047,.859,.591,.183,1.002,reveal);
      f.box(0,.047,.937,.538,.047,.893,iron);
      f.box(0,.082,.981,.476,.022,.817,milk);
      f.box(0,.113,1.495,.447,.021,.261,green);
      f.sign('주문하기',0,.127,1.617,.348,.083,'#17271c',{pxPerM:260});
      for(const m of [-1,1]){
        f.box(.107*m,.102,1.239,.19,.023,.197,0xefe1ba);
        f.box(.107*m,.123,1.278,.131,.017,.068,m<0?0x93623a:0xc08441);
      }
      f.sign('포장 · 매장',0,.124,1.121,.398,.092,'#313635',{pxPerM:246});
      f.box(0,.081,.864,.621,.184,.102,steel);
      f.box(.146,.18,.879,.144,.061,.118,iron);
      f.box(-.091,.176,.891,.213,.027,.027,reveal);
    }
    // Steel hood and backsplash. Five separate overhead menu boards
    // stand forward of the stainless kitchen, clear of the near guests.
    box(0,-10.382,.016,10.243,.668,.841,steel,true);
    box(0,-10.361,.861,10.239,.678,.073,iron);
    box(-1.853,-10.533,1.204,5.134,.381,.588,steel);
    for(let i=0;i<6;i++){
      const x=-4.114+i*.798;
      box(x,-10.311,.967,.711,.433,.071,reveal);
      for(let n=0;n<6;n++)box(x-.283+n*.116,-10.315,1.035,.026,.396,.013,steel);
      box(x,-10.027,.532,.686,.068,.179,iron);
      for(const m of [-1,1])box(x+m*.136,-9.985,.575,.076,.029,.071,steel);
    }
    box(-1.894,-10.051,1.851,5.272,1.037,.401,steel);
    box(-1.896,-9.551,1.848,5.307,.076,.169,iron);
    for(let i=0;i<22;i++)box(-4.307+i*.231,-9.998,1.841,.096,.818,.039,iron);
    for(let i=0;i<3;i++){
      const x=1.397+i*.946;
      box(x,-10.268,.959,.812,.468,.703,iron);
      box(x,-10.025,1.319,.763,.094,.314,steel);
      for(let n=0;n<3;n++){
        box(x+(n-1)*.211,-9.965,1.404,.112,.044,.179,[0x813938,0xc49a50,green][n]);
        box(x+(n-1)*.211,-9.967,1.195,.043,.041,.182,steel);
      }
    }
    for(let i=0;i<5;i++){
      const x=-3.853+i*1.931;
      box(x,-9.054,2.064,1.854,.096,.783,iron);
      box(x,-8.989,2.116,1.742,.043,.683,i%2?milk:reveal);
      sign(['버거','감자튀김','쉐이크','핫도그','음료'][i],x,-8.961,2.668,1.148,.139,i%2?'#354030':'#cae7a9',{pxPerM:176});
      for(let r=0;r<4;r++){
        const h=2.154+r*.106;
        box(x-.187,-8.963,h,.971-.056*((r+i)%3),.014,.031,i%2?0x857c66:0xe8e7d4);
        box(x+.531,-8.962,h,.264,.016,.026,i%2?0x8f9e66:0x95b873);
      }
      for(const m of [-1,1])box(x+m*.479,-9.061,2.847,.037,.044,.232,steel);
    }
    // Service and tray bays, backed by the two-ended staff aisle.
    box(-.404,-8.241,.043,8.734,.731,.879,slate,true);
    box(-.394,-8.236,.916,8.801,.807,.074,steel);
    for(let k=0;k<4;k++){
      const u=-3.523+k*2.102;
      box(u,-7.856,.104,2.041,.038,.739,tea);
      box(u,-7.826,.133,1.998,.031,.031,steel);
      box(u,-7.838,.829,2.037,.022,.042,lamp);
    }
    for(const x of [-2.886,-1.524])till(x,-8.174,.992,coal);
    for(const x of [.68,1.519,2.358])for(let k=0;k<4;k++)box(x,-8.141,.994+.039*k,.687,.404,.03,iron);
    for(const [x,a,h] of [[-2.971,.126,1.698],[-.958,.35,1.717],[1.778,-.072,1.667],[3.26,PI-.095,1.762]])
      patron(x,-9.291,a,h,0x393f36);
    // Integrated leafy screens use folded leaves at the back of the
    // benches. The leaves are separate from the bench collision volume.
    function leaves(x,z,h,n){
      const green=[0x2e5639,0x647743,0x506938,0x405d3e];
      for(let j=0;j<n;j++){
        const a=2.42*j+z;
        const c=Math.cos(a),s=Math.sin(a),range=.157+.066*Math.cos(a*2.188);
        const pt=(u,t,v)=>{
          const q=at(x+c*u-s*t,z+s*u+c*t);
          return [q.x,base+h+v,q.z];
        };
        const y=.316+.181*Math.cos(a*.667),u=range*.66;
        const foot=pt(0,0,0),tip=pt(range,0,y),ridge=pt(u,0,y*.723);
        for(const m of [-1,1]){
          const q=pt(u,.067*m,y*.611),p=m<0?[foot,q,tip,ridge]:[foot,ridge,tip,q];
          K.quad(green[(j+(m+1)/2)%green.length],p,[0,1,0]);
        }
      }
    }
    function tray(x,z,n){
      box(x,z,.763,.435,.294,.018,iron);
      box(x,z,.779,.402,.261,.006,milk);
      // Bun, beef, cheese and a lettuce edge on greaseproof paper.
      const a=x-.087;
      for(const [h,r,th,c]of [[.785,.084,.031,0xbf844c],[.816,.097,.019,0x604028],
        [.834,.096,.012,0xe69b32],[.846,.088,.009,0x922f25],[.854,.103,.009,0x829249],
        [.863,.088,.032,0xd29446],[.894,.078,.013,0xdeaa5c]])cylinder(a,z,h,r,th,c);
      box(x+.096,z,.784,.108,.108,.083,0xd5be90);
      for(let i=0;i<5;i++)box(x+.063+i*.017,z,.865,.012,.049,.065+.017*((i+n)%3),0xf0bc59);
      if(n%2===0){
        cylinder(x+.04,z+.253,.765,.05,.148,0xf5ead3);
        cylinder(x+.04,z+.253,.856,.051,.025,green);
        cylinder(x+.04,z+.253,.913,.054,.009,milk);
        cylinder(x+.04,z+.253,.922,.004,.086,green);
      }
    }

    const shirts=[0x475866,0xbf9980,0x7e8c73,0x53626d,0xa98c5b,0x7c5245,0x748182];
    let seed=0;
    const guest=()=>{seed++;return[1.603+.019*(seed*7%11),shirts[seed*2%7],.131*Math.cos(seed*2.4)];};
    // White tubular chairs on one side and timber-backed green bays
    // on the other. The floor between the kiosks and the counter stays
    // clear of the shared seats and the pendant supports.
    box(5.087,-3.771,.047,.429,6.649,1.06,bark,true);
    box(5.077,-3.769,1.093,.452,6.684,.049,iron);
    box(4.654,-3.761,.042,.567,6.485,.329,tea,true);
    for(let i=0;i<4;i++){
      const z=-1.379-i*1.568;
      const seat=guest();
      box(4.647,z,.369,.541,1.498,.073,bark);
      box(4.848,z,.44,.081,1.491,.533,oak);
      tabletop(3.977,z,.786,.91,tea);
      if(i!==2)patron(4.631,z,-PI/2+seat[2],seat[0],seat[1],true);
      chair(3.303,z,PI/2,powder,powder,i===3?null:guest());
      tray(3.911,z-.092,i);
      for(let k=0;k<3;k++)leaves(5.065,z-.492+k*.496,1.15,6);
    }
    for(const z of [-4.916,-6.334]){
      tabletop(-4.222,z,.787,.876,tea);
      for(const m of [-1,1])chair(-4.222+m*.657,z,-m*PI/2,powder,powder,m===1&&z<-6?null:guest());
      tray(-4.143,z-.111,3);
    }
    for(const z of [-2.702,-5.676]){
      tabletop(-1.61,z,1.208,.788,tea);
      for(const m of [-1,1])for(const k of [-1,1]){
        chair(-1.61+m*.336,z+k*.652,k>0?PI:0,powder,powder,(m+k===2||z<-4&&m<0&&k<0)?null:guest());
      }
      for(const m of [-1,1])tray(-1.61+m*.307,z-.074,m+1);
    }
    patron(-3.877,-2.117,-1.483,1.761,0x606461);
    patron(1.891,-7.299,3.067,1.657,0x7c513a);
    const screen=frame(-5.303,-5.513,PI/2);
    screen.box(0,0,1.511,2.216,.125,1.124,coal);
    screen.box(0,.069,1.561,2.146,.031,1.033,0x33403f);
    screen.sign('SHAKE SHACK',0,.098,2.122,1.825,.229,'#d6f4c5');
    // Diagonal leaf panels and paired linear lights in a pale open
    // grid over a dark ceiling. Only the service lane uses a plain tray.
    box(0,-5.396,3.034,10.781,10.617,.049,coal);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*1.44;
      box(x,-4.486,2.897,.063,8.357,.145,powder);
      for(let j=0;j<5;j++){
        const z=-1.022-j*1.584;
        if(i<7){
          const f=frame(x+.719,z,(j+i)%2?-.735:.735);
          f.box(0,0,2.911,.053,2.018,.12,wall);
        }
        if((j+i)%3===0)box(x,z,2.865,.058,1.104,.045,lamp);
      }
    }
    for(let i=0;i<6;i++)box(0,-.23-i*1.584,2.895,10.679,.083,.147,powder);
    for(let j=0;j<7;j++){
      const u=-4.301+j*1.443;
      spot(u,-8.56,2.986);
      if(j%2===0)spot(u,-4.311,3.064);
    }
    finish();
  }

  // Two neighbouring frontages share a stone canopy, but the camera
  // should read a bank lobby and the smaller private reception as two
  // distinct spaces. No customer information is displayed.
  function hallBank(room){
    const {frame,box,sign,envelope,spot,pendant,patron,chair,cup,round,finish,w,
      iron,gilt,oak,tea,steel,stone,lamp}=room;
    const branch=room.name==='우리은행';
    const cobalt={color:0x1264a2,gloss:.55},steelBlue={color:0x445c76,gloss:.43};
    const walnut={tex:'wood',color:0x8d6745,gloss:.34};
    const milk={tex:'marble',color:0xf0eee7,gloss:.48},desk=0xd9dee0;
    const dark={tex:'carpet',color:0x455061},cream={tex:'carpet',color:0xd2c3a5};
    const linen={tex:'carpet',color:0x84725a};
    const blue=0x0f5f9b;
    envelope(branch?milk:stone,branch?0xe3e8e3:tea,branch?milk:walnut,branch?steel:gilt);
    if(branch){
      sign('우리은행',-1.123,.242,2.771,2.128,.391,'#0b5997',{pxPerM:195});
      sign('WOORI BANK',1.373,.242,2.784,2.391,.227,'#2169a3',{pxPerM:170});
      box(-2.671,.114,.361,1.549,.082,1.539,cobalt);
      box(-2.675,.162,.413,1.417,.022,1.431,steelBlue);
      sign('우리은행',-2.661,.197,1.274,1.212,.249,'#fffef5',{pxPerM:220});
      for(let j=0;j<5;j++)box(-2.668,.187,.626+j*.068,1.159-j*.12,.024,.029,j%2?0x48a0c2:0x71b9d7);
    }else{
      sign('TWO CHAIRS W',0,.242,2.889,2.964,.226,'#edce94',{font:'serif',pxPerM:192});
      sign('센트럴시티',0,.241,2.634,1.786,.116,'#f7e5ce',{pxPerM:207});
      for(const m of [-1,1])for(let j=0;j<8;j++)
        box(m*(1.058+j*.104),.062,.173,.021,.042,1.932,gilt);
    }
    for(const side of [-1,1]){
      const u=(w/2-.115)*side;
      box(u,-5.416,.115,.052,10.548,2.892,branch?0xdcdedb:0xd2bea2);
      box(u,-5.417,.013,.118,10.596,.134,branch?steel:tea);
      box(u,-5.428,2.782,.142,10.511,.298,branch?desk:walnut);
      box(u-side*.091,-5.418,2.781,.049,10.544,.047,lamp);
      for(let j=0;j<7;j++)box(u-side*.04,-.56-j*1.583,.046,.034,.163,2.577,branch?steel:gilt);
    }
    const monitor=(u,z,h)=>{
      box(u,z,h,.296,.189,.019,steel);
      box(u,z,h,.065,.043,.213,iron);
      box(u,z,h+.146,.568,.063,.327,steelBlue);
      box(u,z+.041,h+.176,.527,.027,.273,0x374754);
      box(u,z+.057,h+.296,.079,.018,.036,steel);
      box(u,z-.163,h+.016,.466,.141,.027,steelBlue);
    };
    // Show only the publicly accessible counter, self-service machines,
    // ticket stand and waiting seats visible from the retail aisle.
    if(branch){
      for(let n=0;n<3;n++){
        const f=frame(-3.233,-1.113-n*1.264,PI/2);
        f.box(0,0,.018,1.163,.649,2.119,desk,true);
        f.box(0,.336,.084,1.014,.083,1.522,steelBlue);
        f.box(0,.365,1.064,.702,.053,.447,iron);
        f.box(0,.399,1.104,.611,.032,.382,0x437a99);
        f.box(0,.421,1.37,.508,.021,.089,0xeff8fb);
        for(let m=0;m<3;m++)f.box(0,.426,1.159+m*.062,.334+.035*m,.02,.018,steel);
        f.box(0,.443,.879,.973,.238,.085,steel);
        f.box(.177,.491,.966,.238,.13,.013,iron);
        f.box(0,.362,.655,.479,.066,.114,iron);
        f.box(0,.411,.691,.337,.025,.022,steel);
        f.box(0,.349,1.684,1.094,.053,.329,cobalt);
        f.sign('자동화기기',0,.388,1.851,.832,.159,'#f4f6ea',{pxPerM:207});
        for(const m of [-1,1])f.box(m*.571,.449,.917,.039,.319,.713,'glass');
      }
      box(-2.569,-5.177,.035,.456,.416,.947,steel,true);
      box(-2.559,-5.157,.977,.532,.055,.617,iron);
      box(-2.559,-5.117,1.026,.461,.04,.511,cobalt);
      sign('번호표',-2.552,-5.088,1.373,.401,.099,'#fcfbf2',{pxPerM:261});
      box(-2.545,-5.091,1.077,.292,.038,.061,milk);
      box(-2.545,-5.062,1.098,.193,.039,.017,steelBlue);
      const chairs=[[1.644,-5.521,0x50484b],[2.346,-3.861,0xc78d66],[3.029,-2.137,0x526455]];
      for(const z of [-2.131,-3.86,-5.528]){
        box(2.334,z,.023,2.031,.549,.291,iron,true);
        for(let i=0;i<3;i++){
          const x=1.642+i*.691;
          box(x,z,.314,.674,.584,.121,dark);
          box(x,z+.237,.427,.651,.124,.391,steelBlue,true);
          for(const m of [-1,1])box(x+m*.301,z,.422,.042,.374,.139,steel);
        }
      }
      for(const [u,z,shirt] of chairs)patron(u,z,PI+.031,1.699,shirt,true);
      for(const [i,u] of [-2.391,0,2.39].entries()){
        box(u,-8.023,.016,2.221,.778,.761,stone,true);
        box(u,-8.006,.778,2.246,.81,.064,desk);
        box(u,-7.604,.054,2.193,.067,.667,walnut);
        box(u,-7.561,.689,2.202,.051,.053,lamp);
        box(u-.865,-8.097,.843,.031,.61,.521,'glass');
        monitor(u+.479,-7.938,.844);
        box(u-.447,-8.024,.847,.306,.244,.018,steelBlue);
        chair(u,-8.803,0,dark,steel,[1.631+i*.028,i%2?0x667587:0xa4a9bd,.126]);
        chair(u,-7.123,PI,dark,steel,i===1?null:[1.733-.037*i,i?0x9a7e68:0x45586e,.069]);
        box(u,-9.191,2.031,1.993,.084,.528,cobalt);
        sign('창구   '+(i+1),u,-9.119,2.311,1.292,.233,'#edf6ff',{pxPerM:171});
        for(const m of [-1,1])box(u+m*.431,-9.209,2.547,.028,.046,.541,iron);
        spot(u,-8.671);
      }
      box(0,-10.701,.147,7.125,.086,2.743,steelBlue);
      box(0,-10.643,1.109,7.041,.074,.66,milk);
      sign('우리은행',0,-10.571,1.461,1.987,.311,'#1e5c9a',{pxPerM:180});
      patron(-2.159,-2.414,-1.511,1.723,0x765663);
      patron(-1.372,-5.966,-.886,1.653,0xb6b7a4);
      for(const z of [-.957,-2.971,-4.983,-6.993]){
        box(0,z,3.011,6.883,.243,.075,steel);
        box(0,z,2.997,6.779,.195,.025,{tex:'emit',color:0xf3f8ef});
      }
    }else{
      // A private reception is represented at schematic scale. The
      // fluted glazed return gives the rear seating some privacy.
      const glass={tex:'glass',color:0xc9c4aa};
      box(-1.226,-2.496,.03,.766,2.656,.317,tea,true);
      box(-1.249,-2.493,.351,.748,2.619,.091,cream);
      box(-1.518,-2.521,.438,.186,2.621,.552,linen);
      for(const j of [-1,1]){
        box(-1.23,-2.496+j*1.29,.369,.79,.108,.246,walnut);
        box(-1.215,-2.511+j*1.286,.615,.831,.138,.043,gilt);
      }
      patron(-1.463,.711,PI+.137,1.704,0x4e584e);
      patron(-1.143,-2.291,1.439,1.659,0x66645b,true);
      round(-.998,-3.443,.458,.172,.014,walnut);
      cup(-1.006,-3.453,.472);
      for(const s of [-1,1]){
        const u=s*(w/2-.231);
        for(let i=0;i<4;i++){
          box(u,-1.433-i*2.506,.889,.059,1.721,1.615,walnut);
          box(u-s*.043,-1.433-i*2.506,.975,.036,1.576,1.437,cream);
          const tones=[0x69705f,0x777a76,0x554335,0xaa895c];
          for(let k=0;k<9;k++){
            const h=.866+.29*Math.cos(k*.68+i*.763);
            box(u-s*.071,-1.998-i*2.506+k*.138,1.121,.031,.109,h,tones[(k+i)%4]);
          }
        }
      }
      box(-.944,-5.009,.02,1.739,.139,2.884,glass,true);
      for(let n=0;n<19;n++)box(-1.746+n*.09,-4.922,.083,.021,.059,2.756,gilt);
      for(const h of [.031,1.048,2.802])box(-.945,-4.923,h,1.771,.101,.089,tea);
      box(-.835,-7.964,.019,1.661,.848,.758,tea,true);
      box(-.836,-7.962,.765,1.732,.871,.064,stone);
      box(-.847,-7.525,.038,1.694,.054,.631,walnut);
      monitor(-1.282,-8.078,.833);cup(-.387,-7.856,.835);
      chair(-.772,-7.058,PI,cream,tea,[1.71,0x5d5147,.094]);
      chair(-.822,-8.939,0,linen,tea,[1.671,0x444b4e,-.114]);
      box(0,-10.212,.132,3.426,.697,.716,oak,true);
      box(0,-10.194,.829,3.516,.754,.053,gilt);
      box(0,-10.643,1.121,3.439,.078,1.151,tea);
      sign('TWO CHAIRS W',0,-10.586,1.716,2.431,.237,'#e4c984',{font:'serif',pxPerM:160});
      for(const z of [-1.901,-4.077,-6.213,-8.845])pendant(.628,z,2.214,gilt,.253);
      for(let i=0;i<15;i++)box(-1.504+.217*i,-5.35,2.926,.081,10.116,.164,walnut);
    }
    finish();
  }

  function provence(room){
    const {frame,box,disk,round,sign,envelope,spot,pendant,cylinder,till,patron,finish,
      gilt,oak,tea,steel,stone,lamp}=room;
    const flax={tex:'wood',color:0xd2b482,gloss:.33};
    const chamomile={color:0xdda835,gloss:.45};
    const lemon={color:0xf4ca48,gloss:.46};
    const porcelain={tex:'tile',color:0xe5d1b0,gloss:.51};
    const slate=0x463226;
    envelope(flax,chamomile,porcelain,tea);
    box(0,.211,2.471,4.86,.059,.619,lemon);
    sign("L'OCCITANE",0,.254,2.836,3.258,.322,'#372314',{font:'serif',pxPerM:228});
    sign('EN PROVENCE',0,.256,2.597,1.622,.12,'#473423',{font:'serif',pxPerM:241});
    // Amber flacons, tubes and soap boxes at proper shelf depths. All
    // cylindrical stock is batched independently of the shelf carcass.
    const colours=[0xae6223,0xd2be80,0x536778,0xdfceaa,0xa48cae,0x879479];
    function bottle(u,z,y,i){
      const c=colours[i%colours.length];
      cylinder(u,z,y,.038,.102,c);
      cylinder(u,z,y+.098,.033,.034,c);
      cylinder(u,z,y+.129,.018,.027,0xb19868);
      cylinder(u,z,y+.157,.022,.027,i%3?0x383533:0xede4d8);
      cylinder(u,z,y+.033,.039,.044,0xead7a9);
    }
    for(const m of [-1,1]){
      box(m*2.212,-4.839,.024,.347,8.979,.42,oak,true);
      box(m*2.335,-4.885,.444,.119,9.11,2.537,chamomile);
      for(let j=0;j<6;j++){
        const z=-1.155-j*1.49;
        box(m*2.216,z,.483,.122,1.407,2.112,porcelain);
        box(m*2.205,z-.717,.314,.423,.057,2.264,tea);
        for(let k=0;k<4;k++){
          const h=.549+k*.473;
          box(m*2.136,z,h,.318,1.412,.048,oak);
          box(m*1.961,z,h+.009,.037,1.373,.029,lamp);
          for(let i=0;i<7;i++){
            const p=z-.581+i*.193;
            if((j+k)%3===0){
              box(m*2.063,p,h+.051,.113,.132,.194,colours[(i+j)%6]);
              box(m*1.998,p,h+.124,.025,.104,.036,0xe1cd9c);
            }else bottle(m*2.061,p,h+.051,(i%2)+k+j);
          }
        }
        box(m*2.138,z,2.428,.341,1.427,.083,oak);
        if(j%2===0)frame(m*1.963,z,-m*PI/2).sign(
          ['시어 버터','핸드 케어','향수'][j/2],0,.043,2.692,1.056,.119,'#3f3427',{pxPerM:207});
      }
      // Glazed vitrines inside the two fixed panes. The main door
      // retains a continuous, straight walk to the rear till.
      box(m*1.759,-.232,.009,1.037,.393,.616,chamomile,true);
      box(m*1.756,-.221,.631,1.083,.394,.049,stone);
      for(let k=0;k<4;k++){
        const u=m*1.761-.346+k*.232;
        const h=.714+.109*(k%3);
        box(u,-.224,.678,.203,.241,h-.677,oak);
        bottle(u,-.217,h,k+1);
      }
    }
    for(const [u,z,r] of [[-1.079,-2.444,.543],[1.042,-5.317,.508]]){
      disk(u,z,.034,r*.794,.663,chamomile,22,true);
      round(u,z,.678,r,.063,stone,28);
      round(u,z,.722,r+.008,.019,gilt,28);
      round(u,z,.738,r*.417,.237,oak,16);
      round(u,z,.966,r*.454,.049,stone,16);
      for(let j=0;j<12;j++){
        const a=j*PI/6;
        bottle(u+Math.cos(a)*r*.718,z+Math.sin(a)*r*.718,.745,j);
      }
      for(let j=0;j<5;j++)bottle(u-.158+j*.079,z,1.018,j);
      pendant(u,z,2.143,gilt,.246);
    }
    box(-.298,-8.441,.029,3.046,.741,.866,tea,true);
    box(-.296,-8.421,.874,3.125,.806,.077,stone);
    box(-.307,-8.049,.137,2.838,.076,.546,lemon);
    box(-.307,-7.998,.713,2.977,.043,.034,lamp);
    till(-.591,-8.396,.957);
    for(let i=0;i<3;i++){
      box(.29+i*.249,-8.395,.956,.23,.207,.26,chamomile);
      box(.29+i*.249,-8.397,1.215,.219,.197,.038,0xf1d179);
    }
    box(0,-10.348,.062,4.329,.623,.876,oak,true);
    box(0,-10.387,.926,4.389,.582,.071,stone);
    box(0,-10.71,1.214,4.381,.134,1.358,lemon);
    sign("L'OCCITANE",0,-10.624,1.827,2.854,.359,'#533627',{font:'serif',pxPerM:188});
    for(const z of [-1.312,-3.674,-6.534,-8.637])for(const m of [-1,1])spot(m*1.461,z);
    patron(-.563,-9.352,.09,1.624,0xdbae4b);
    patron(1.353,-3.144,1.616,1.731,0x626e63,false,true);
    patron(-1.283,-5.994,-1.438,1.607,0xb39678,false,true);
    finish();
  }

  const M={part:0xf0ede6};
  // The gallery keeps a single dark-framed reveal against the shared
  // glazing. Seating, serving route and work lines belong to each bay.
  function galleryDiner(room,theme){
    const {box,frame,disk,sign,chair,tabletop,patron,pendant,till,round,cylinder,spot,
      envelope,name,w,d,gilt,steel,iron,stone,oak,tea,lamp}=room;
    const {wood=oak,lining,seat,edge,print='#f8f1e4',label=name,card,wall,floor}=theme;
    const carbon={color:0x282b29,gloss:.45};
    const narrow=w<5.9;
    const margin=w/2-.15,pass=-d+2.08;
    envelope(floor,carbon,wall,edge);
    sign(label,0,.226,2.704,Math.min(w-1.101,theme.length||4.26),.419,print,{pxPerM:151});
    for(let m of [-1,1]){
      box(m*(w*.5-.355),.209,2.583,.052,.039,.339,edge);
      box(m*(w*.5-.445),.205,2.669,.031,.041,.165,edge);
      const side=m*margin;
      // Stop at the return of the Ongozisin bridge. That edge is a
      // handrail, not an opaque shop wall.
      if(m===1&&name==='온고지신')continue;
      box(side,-d*.5,.032,.108,d-.303,1.047,lining);
      box(side-m*.02,-d*.5,1.069,.139,d-.317,.077,wood);
      box(side-m*.019,-d*.5,.039,.136,d-.358,.099,carbon);
      for(let i=1;i<=5;i++){
        const z=-d*i/6;
        box(side,z,1.143,.086,.064,1.942,wood);
        box(side-m*.03,z,.156,.076,.039,.876,wood);
      }
    }
    // One weighted menu stand, readable from gallery eye level.
    const u=-w*.5+.584;
    box(u,.366,.004,.383,.313,.025,carbon);
    box(u,.366,.029,.052,.041,.795,steel);
    box(u,.36,.824,.589,.062,.528,carbon);
    box(u,.395,.848,.541,.023,.479,0xeee8d8);
    sign(card,u,.413,1.11,.484,.338,'#342f2b',{pxPerM:300});
    box(u,.421,.941,.326,.013,.014,edge);
    // Beams, asymmetric pools of task light and a recessed return.
    box(0,pass-.13,2.578,w-.226,.54,.493,lining);
    box(0,pass+.142,2.581,w-.237,.048,.066,wood);
    box(0,pass+.076,2.532,w-.46,.062,.052,lamp);
    for(const z of [-.81,-d*.346,pass+1.561]){
      spot(.113,z);
      for(const m of [-1,1])spot(m*(margin-.384),z);
    }
    function worktop(chef,offset=0,split=0){
      const back=-d+.561;
      box(0,back,.094,w-.671,.609,.785,steel,true);
      box(0,back,.872,w-.584,.729,.059,steel);
      for(let i=0;i<6;i++){
        const s=(i-2.5)*(w-.814)/6;
        box(s,back+.329,.148,(w-.929)/6,.036,.656,i%2?0xa3a39d:0x959995);
        box(s,back+.361,.703,.248,.021,.037,steel);
      }
      const len=w-.608-split;
      box(offset,pass,.04,len-.095,.558,.836,lining,true);
      box(offset,pass,.852,len,.726,.074,wood);
      box(offset,pass+.29,.216,len-.129,.045,.057,edge);
      box(offset,pass+.30,.743,len-.129,.034,.038,edge);
      for(let s=-len/2+.12;s<len/2-.062;s+=.368)
        box(offset+s,pass+.299,.282,.037,.036,.461,wood);
      till(offset+len*.5-.819,pass+.021,.928);
      box(offset-.679,pass-.036,.929,.889,.431,.047,stone);
      for(let j=0;j<3;j++){
        for(let i=0;i<3;i++)cylinder(offset-.999+j*.261,pass-.052,.98+i*.016,.113,.013,j===2?0x373f3b:0xece4d9);
      }
      patron(offset+.571,pass-.811,-.152,chef,theme.staff||0xefece1);
      // Kitchen light trough, extraction hood and stacked crockery.
      if(name!=='온고지신'){
        box(-.345,back+.038,1.886,w-1.78,.794,.23,steel);
        box(-.345,back-.07,2.115,w-2.069,.577,.313,0x939996);
        box(-.345,back+.257,1.861,w-2.124,.139,.027,lamp);
        for(let i=0;i<6;i++)box(-.936+i*.186,back+.447,2.018,.103,.014,.038,carbon);
        for(const u of [-1.321,-.588,.302]){
          disk(u,back,.939,.217,.032,carbon,14);
          disk(u,back,.967,.187,.163,steel,16);
          disk(u,back,1.128,.194,.021,iron,16);
          disk(u,back,1.147,.038,.055,carbon,8);
        }
      }
    }
    function rice(u,z,h=.761,colour=0xe7dfcc){
      cylinder(u,z,h,.086,.022,colour);
      cylinder(u,z,h+.02,.094,.041,colour);
      cylinder(u,z,h+.061,.091,.01,0xf4eed7);
      cylinder(u,z,h+.071,.069,.012,0xfaf4e1);
    }
    function bowl(u,z,h,colour,soup,garnish=0x537346){
      cylinder(u,z,h,.107,.021,colour);
      cylinder(u,z,h+.019,.126,.056,colour);
      cylinder(u,z,h+.075,.14,.043,colour);
      cylinder(u,z,h+.117,.133,.005,soup);
      for(let i=0;i<4;i++){
        const a=i*1.784;
        box(u+Math.cos(a)*.066,z+Math.sin(a)*.074,h+.122,.052,.031,.012,i===2?0xeece8b:garnish);
      }
    }
    function plate(u,z,h,colour,food){
      cylinder(u,z,h,.151,.018,colour);
      cylinder(u,z,h+.017,.17,.012,colour);
      cylinder(u,z,h+.029,.134,.004,food);
    }
    function utensils(u,z,h=.761){
      box(u,z,h,.122,.177,.008,0xe7e1cf);
      for(const a of [-.012,.012])box(u+a,z,h+.009,.011,.218,.009,steel);
    }
    function banquette(m,z,len,upholstery=seat){
      const x=m*(w/2-.488);
      box(x,z,.02,.551,len-.04,.324,wood,true);
      box(x+m*.232,z,.296,.149,len,.607,upholstery);
      box(x+m*.235,z,.914,.154,len,.057,wood);
      box(x,z,.339,.472,len,.096,upholstery);
      const count=Math.round(len/.631);
      for(let i=0;i<count;i++){
        const row=z-len/2+(i+.5)*len/count;
        box(x+m*.173,row,.475,.084,len/count-.029,.404,upholstery);
        box(x+m*.116,row,.671,.021,.024,.021,edge);
      }
      return x;
    }
    function booth(m,z,pair,span=1.32,material=wood){
      const x=m*(w/2-1.172);
      tabletop(x,z,.792,span,material);
      const all=span<1.16?[z]:[z-.327,z+.327];
      for(const [i,row]of all.entries()){
        const seated=pair[i*2],guest=pair[i*2+1];
        if(seated)patron(x+m*.669,row,-m*PI/2+seated[2],seated[0],seated[1],true);
        chair(x-m*.669,row,m*PI/2,seat,wood,guest);
      }
      return x;
    }
    function partition(m,z,slats=true){
      const x=m*(w*.5-.972);
      box(x,z,.03,1.617,.108,1.018,wood,true);
      box(x,z,1.043,1.645,.126,.046,edge);
      if(!slats)return;
      for(let i=0;i<8;i++)box(x+(i-3.5)*.208,z,1.088,.058,.061,.709,wood);
      box(x,z,1.795,1.647,.083,.048,wood);
    }
    return {pass,margin,worktop,rice,bowl,plate,utensils,banquette,booth,partition,carbon,narrow};
  }

  function northDiner(room){
    const {name,box,disk,frame,round,pendant,chair,tabletop,patron,cylinder,cup,machine,
      oak,tea,iron,stone,gilt,steel,lamp,finish,w,d}=room;
    if(name==='이춘복참치'){
      const hinoki={tex:'wood',color:0xd6af79,gloss:.37};
      const {pass,worktop,plate,utensils,banquette,booth,partition}=galleryDiner(room,{
        wood:hinoki,lining:tea,seat:0x4c4139,edge:gilt,wall:0xcdc5b0,
        floor:{tex:'wood',color:0x8b6951,gloss:.26},card:['이춘복','참치'],length:2.404});
      worktop(1.749);
      // Join the bar at right angles. The glass cap, ice wells and
      // individual cutting boards face the stools along the short return.
      box(1.599,-6.363,.025,.732,2.835,.665,tea,true);
      box(1.599,-6.363,.689,.863,2.886,.076,hinoki);
      box(1.91,-6.362,.765,.224,2.737,.176,steel);
      box(1.91,-6.362,.927,.247,2.759,.06,iron);
      for(const s of [1.824,2.006])box(s,-6.362,.987,.021,2.723,.179,'glass');
      box(1.914,-6.362,1.162,.23,2.755,.033,'glass');
      box(1.918,-6.362,1.202,.267,2.792,.022,steel);
      for(let i=0;i<14;i++)box(1.91,-7.585+.187*i,1.004,.123,.161,.046,
        [0xcd7866,0x8a3432,0xd49480,0xab493e][(i*3)%4]);
      function sashimi(u,z,h){
        box(u,z,h,.389,.246,.031,0x343534);
        for(let i=0;i<6;i++){
          const x=u-.132+i*.053;
          box(x,z+.009,h+.031,.048,.145,.037,[0x9f3734,0xb5544b,0xe09a85][i%3]);
          box(x,z+.009,h+.064,.005,.112,.005,0xf0c4ac);
        }
        cylinder(u-.089,z-.093,h+.031,.023,.014,0x688556);
      }
      for(const[i,v]of[-5.216,-5.948,-6.742].entries()){
        chair(.943,v,PI/2,0x302d2c,tea,i===1?[1.662,0x475862,-.076]:null);
        if(i!==1)continue;
        sashimi(1.483,v,.767);cup(1.608,v+.275,.765,0x485147);
      }
      patron(2.298,-5.675,-PI*.467,1.697,0xe4dfd4);
      for(const v of [-5.585,-7.306])pendant(1.611,v,1.949,0x38312e,.217);
      banquette(-1,-3.606,5.829);
      for(const [v,guests]of [
        [-1.436,[[1.579,0xa76f55,-.039],[1.799,0xc6c3b5,.178]]],
        [-3.559,[]],
        [-5.846,[[1.763,0x373e42,-.133],null,null,[1.7,0x817063,.154]]]
      ]){
        const x=booth(-1,v,guests);
        pendant(x,v,1.911,0xba9663,.172);
        if(guests.length){sashimi(x,v-.287,.763);utensils(x+.267,v-.327);cup(x-.221,v+.195,.763);}
      }
      for(const z of [-2.47,-4.718])partition(-1,z);
      const table=booth(1,-2.784,[[1.678,0xd1c7b1,.051]]);
      banquette(1,-2.771,1.828);
      plate(table,-3.102,.761,0x414946,0xdaab86);
      pendant(table,-2.774,1.964,0x8b623d,.177);
      for(let i=0;i<9;i++)box(0,-.675-i*.829,2.988,w-.334,.079,.117,tea);
      // Short fabric panels sit entirely above the clear door.
      for(let i=0;i<5;i++){
        const a=(i-2)*.476;
        box(a,-.317,2.12,.451,.033,.317,0x353a44);
        box(a,-.291,2.164,.433,.017,.017,0xd5bf88);
      }
    }else if(name==='온고지신'){
      const celadon={color:0x789282,gloss:.48};
      const elm={tex:'wood',color:0x805735,gloss:.29};
      const {pass,worktop,banquette,booth}=galleryDiner(room,{
        label:'Ongozisin',length:2.393,wood:elm,lining:0xd9cbb0,seat:0x839082,edge:gilt,wall:0xddcfb6,
        floor:{tex:'marble',color:0xc7bba2,gloss:.22},staff:0x988069,card:['온고지신','차']});
      worktop(1.653,-.137,.316);
      // A tall open timber tea shelf and a stepped collection of urns.
      machine(1.441,-d+.574,.934,iron);
      for(const x of [-2.115,-.932,.251,1.434])box(x,-d+.221,.933,.064,.199,1.903,elm);
      for(let j=0;j<3;j++){
        const h=1.108+j*.569;
        box(-.34,-d+.309,h,3.628,.355,.071,elm);
        box(-.34,-d+.293,h-.025,3.441,.077,.027,lamp);
        for(let i=0;i<9;i++){
          const x=-1.919+i*.397;
          const col=(i+2*j)%3===1?celadon:(i+j)%2===1?0x494435:0xe7ddc5;
          cylinder(x,-d+.323,h+.071,.1,.052,col);
          cylinder(x,-d+.323,h+.122,.128,.164+.026*(i%3),col);
          cylinder(x,-d+.323,h+.285+.026*(i%3),.079,.046,col);
        }
      }
      function teaSet(x,v){
        box(x,v,.766,.568,.308,.023,elm);
        cylinder(x-.137,v,.793,.088,.116,celadon);
        cylinder(x-.137,v,.907,.064,.028,0x455347);
        cylinder(x-.137,v,.935,.026,.019,elm);
        box(x-.22,v,.852,.089,.044,.033,celadon);
        for(const m of [-1,1])cup(x+.142,v+m*.071,.791,0xf1ebd9);
      }
      banquette(-1,-2.712,4.408);
      for(const [v,guests] of [[-1.289,[]],[-3.648,[[1.684,0x62586a,-.041],[1.589,0xc19f7a,.143]]]]){
        const x=booth(-1,v,guests,1.169);
        pendant(x,v,1.746,0xc79d65,.199);
        if(guests.length)teaSet(x,v-.17);
      }
      // Free-standing two-tops along the open bridge rail.
      for(let j=0;j<2;j++){
        const v=-1.478-2.262*j;
        tabletop(1.728,v,.886,.774,elm);
        for(const m of [-1,1])
          chair(1.728,v+m*.684,m>0?PI:0,0xd7c7ae,elm,j===0&&m<0?[1.643,0x384b4f,-.129]:null);
        pendant(1.728,v,1.926,0x768a80,.166);
        if(j===0)teaSet(1.728,v);
      }
      for(let j=0;j<3;j++){
        const x=-1.783+j*1.783;
        box(x,-3.02,2.953,.127,5.631,.151,elm);
        box(x,-3.02,2.942,.043,5.402,.015,lamp);
      }
      for(let j=0;j<3;j++){
        const v=-1.197-j*1.349;
        const f=frame(-2.541,v,PI/2);
        f.box(0,0,1.186,1.079,.075,1.447,elm);
        f.box(0,.041,1.251,.979,.029,1.302,0xeee3ca);
        for(let i=-2;i<=2;i++)f.box(i*.182,.071,1.238,.021,.024,1.32,elm);
        for(const h of [1.401,2.2,2.318])f.box(0,.075,h,1.01,.028,.029,elm);
      }
    }else if(name==='샤브보트'){
      const graphite={color:0x3b4342,gloss:.45};
      const {worktop,plate,utensils,banquette,booth,partition}=galleryDiner(room,{
        length:2.464,wood:oak,lining:0x424a44,seat:0x544d47,edge:steel,
        wall:0xd4cebc,floor:{tex:'ccR20GalleryTile',color:0xbab2a4,gloss:.35},card:['샤브보트','샤브샤브']});
      worktop(1.768);
      function hotPot(x,v,served){
        box(x,v,.762,.393,.435,.02,graphite);
        disk(x,v,.78,.173,.014,steel,16);
        disk(x,v,.794,.16,.005,0x343936,18);
        if(!served)return;
        disk(x,v,.799,.151,.12,steel,18);
        disk(x,v,.912,.167,.023,steel,18);
        disk(x,v,.93,.151,.01,0xa57242,18);
        for(const k of [-1,1])box(x+k*.172,v,.888,.066,.062,.04,graphite);
        for(let i=0;i<8;i++){
          const a=i*2.328;
          box(x+Math.cos(a)*.098,v+Math.sin(a)*.101,.942,.058,.053,.018+(i%3)*.013,
            [0x6c8f48,0x819549,0xc9936d,0xeee3b2][i%4]);
        }
        plate(x,v-.426,.762,0xfcf5e0,0xbd7663);
      }
      // Five individual heating positions on the left, two shared
      // banquettes on the right. Each hotplate has its own recessed ring.
      tabletop(-2.536,-3.713,.754,5.91,oak);
      box(-2.893,-3.716,.763,.053,5.82,.197,graphite);
      for(const [i,guest] of [null,[1.681,0x935f4b,.05],null,[1.789,0x314f55,-.061],[1.611,0xc0a282,.087]].entries()){
        const z=-1.398-i*1.175;
        chair(-1.829,z,-PI/2,0x435149,oak,guest);
        hotPot(-2.532,z,!!guest);
        if(guest)cup(-2.626,z+.353,.762);
        if(i%2===0)pendant(-2.466,z,1.955,0x39453c,.197);
      }
      banquette(1,-3.847,5.858);
      for(let i=0;i<2;i++){
        const z=-2.064-3.234*i,guests=i?[]:[[1.674,0x4f5559,-.134],null,null,[1.563,0xd3c4b9,-.062]];
        const x=booth(1,z,guests,2.09);
        hotPot(x,z+.517,!i);hotPot(x,z-.438,!i);
        if(!i)utensils(x+.282,z+.034);
        pendant(x,z,1.884,0x425047,.214);
      }
      partition(1,-3.68,false);
      for(let i=0;i<7;i++){
        const x=-2.777+i*.926;
        box(x,-3.956,2.952,.09,7.372,.15,graphite);
        if(i%2)box(x,-3.956,2.926,.041,7.11,.033,lamp);
      }
    }else{
      const cherry={tex:'wood',color:0x955636,gloss:.4};
      const red=0x8d4035;
      const {worktop,plate,utensils,banquette,booth,partition,rice}=galleryDiner(room,{
        length:3.703,wood:cherry,lining:0xb69061,seat:red,edge:0xdaae69,wall:0xece5ce,
        floor:{tex:'ccR20GalleryTile',color:0xcab9a1,gloss:.29},staff:0x363c39,
        card:['101번지','남산돈까스']});
      worktop(1.642);
      for(const m of [-1,1]){
        banquette(m,-3.835,6.11);
        for(let j=0;j<3;j++){
          const z=-1.668-2.13*j,group=m<0?j+1:j===0?0:j===1?4:0;
          const pair=[[],[[1.767,0x454c5b,-.103],[1.608,0xb69879,-.066]],[],
            [null,[1.757,0x647465,.172]],[[1.638,0xb87a6c,.071],null,null,[1.731,0x414746,-.086]]][group];
          const x=booth(m,z,pair,1.392);
          if(j<2)partition(m,z-1.04,false);
          if(pair.length){
            for(const [i,guest] of pair.entries()){
              if(!guest)continue;
              const q=x+(i%2?-.176:.176)*m,v=z+(i>1?.329:-.321);
              plate(q,v,.763,0xf8ecdf,0xab5d2e);
              for(let n=0;n<4;n++)box(q-.087+.051*n,v,.796,.044,.164,.023,0x884124);
              rice(q,v-.229);utensils(q,v+.228);
            }
          }
          pendant(x,z,1.918,0xa4563c,.174);
        }
      }
      for(const m of [-1,1]){
        for(let i=0;i<3;i++){
          const z=-1.665-i*2.13;
          const p=frame(m*3.064,z,-m*PI/2);
          p.box(0,0,1.287,1.564,.047,1.039,cherry);
          p.box(0,.032,1.36,1.465,.037,.899,0xeee4d5);
          for(let i=-3;i<=3;i++){
            p.box(i*.177,.067,1.451,.133,.032,.16+(.5+.5*Math.cos(i*3))*.349,0x9b7252);
          }
          p.box(0,.091,1.416,1.344,.033,.046,0x805342);
        }
      }
      for(const z of [-.672,-2.736,-4.87,-6.968])
        box(0,z,2.897,w-.11,.159,.179,cherry);
    }
    finish();
  }

  function eastDiner(room){
    const {name,w,d,frame,box,disk,chair,tabletop,patron,spot,pendant,cup,cylinder,finish,
      oak,tea,gilt,steel,iron,lamp,stone}=room;
    const pho=name==='르사이공',riceHouse=name==='수라빔',sundae=name==='순대실록',
      wok=name==='중화가정',snack=name==='삼맛종합분식';
    const identity=pho?
      ['Le Saigon',0x236259,0x8c5f3d,0xc2915c,0xe3bc78,0xe3d5b7,0xbfb098,'#94ddba',['르사이공','쌀국수']]:
      riceHouse?[name,0x82745e,0x79634e,0x85623f,0xccac67,0xdcd5bf,0xd4c7b2,'#f7e8cc',['수라빔','비빔밥']]:
      sundae?[name,0x323535,0xb88c57,0xc49a65,0xb48d57,0xe7e4dc,0xc3b8a7,'#fcf4ed',['순대실록','순대국']]:
      wok?[name,0x532f29,0x84362d,0x563829,0xd2ad63,0xc6bda8,0xb39f8b,'#f2ddaf',['중화가정','짜장면']]:
      snack?[name,0xe4d5ae,0x376758,0xc0804e,0xa24f37,0xeedec0,0xc4bdac,'#f4eed5',['삼맛','종합분식']]:
      [name,0x625040,0x784432,0xa16d42,0xcfa46c,0xdccbae,0xcca97a,'#f9e6ce',['놀부보쌈','족발·김치찜']];
    const [label,lining,seat,tone,edge,wall,floor,print,card]=identity;
    const wood={tex:'wood',color:tone,gloss:.34};
    const {pass,worktop,utensils,rice,plate,bowl,banquette,booth,partition,carbon}=galleryDiner(room,{
      wood,lining,seat,edge,label,wall,card,print,length:label.length>9?4.398:label.length>6?3.614:2.667,
      staff:snack?0x467164:riceHouse?0x6e625b:sundae?0x373a39:0xedeae0,
      floor:{tex:snack||sundae||riceHouse?'ccR20GalleryTile':wok?'marble':'wood',color:floor,gloss:.37}});
    worktop(pho?1.716:snack?1.621:sundae?1.795:1.679);
    function sauce(u,v,colour,top){
      cylinder(u,v,.763,.047,.123,colour);
      cylinder(u,v,.885,.034,.044,colour);
      cylinder(u,v,.929,.026,.032,top);
    }
    function smallDish(u,v,food,base=.762){
      cylinder(u,v,base,.078,.032,0xeae6da);
      cylinder(u,v,base+.032,.064,.009,food);
      box(u,v,base+.041,.052,.043,.014,food);
    }
    // Open wooden dining tables. Sit pairs at the actual chair centres.
    function freestanding(u,v,pair=[],n=2,length=.819){
      tabletop(u,v,length,n===2?1.36:.837,wood);
      for(let i=0;i<n;i++){
        const q=n===1?v:v+(i?1:-1)*.326;
        for(const m of [-1,1])chair(u+m*(length/2+.264),q,-m*PI/2,seat,wood,pair[2*i+(m+1)/2]);
      }
    }
    if(pho){
      // Timber tables, greens and the two condiments identified at the
      // branch. Rattan shades taper in layers over the tables.
      for(const m of [-1,1]){
        for(let i=0;i<3;i++){
          const v=-1.717-i*2.132,u=m*(i%2?1.891:2.068);
          const pair=m<0?[[],[[1.678,0x517473,.047],[1.757,0xa79380,.168]],[]][i]:
            [[[1.572,0x835766,-.06]],[],[[1.769,0x516272,-.022],null,null,[1.663,0xccb699,.091]]][i];
          freestanding(u,v,pair);
          sauce(u-.162,v+.523,0x593e2a,0x3f4535);sauce(u+.17,v+.504,0xb4432f,0x738950);
          for(const [j,p] of pair.entries())if(p){
            const x=u+(j%2?.181:-.181),z=v+(j>1?.217:-.246);
            bowl(x,z,.762,0xf2ece1,0xc3986c);utensils(x,z-.242);
          }
          pendant(u,v,1.914,0xb38549,.224);
          for(let j=0;j<3;j++)disk(u,v,1.983+.072*j,.189-.031*j,.05,0xd8b983,12);
        }
        for(let j=0;j<3;j++){
          const f=frame(m*(w/2-.185),-1.698-j*2.136,-m*PI/2);
          f.box(0,.015,1.21,1.441,.117,1.241,0x275b4f);
          for(let i=0;i<10;i++)f.box(0,.086,1.278+i*.11,1.342,.057,.056,0x497567);
          f.box(0,.13,1.189,1.558,.082,.064,wood);
        }
      }
      for(const v of [-.688,-2.813,-4.948,-7.088])box(0,v,2.88,w-.294,.134,.214,lining);
    }else if(riceHouse){
      // Warm wall niches with stacked bowls, loose two-tops, and a
      // longer settee overlooking the central aisle.
      banquette(1,-3.668,6.119);
      for(let j=0;j<3;j++){
        const v=-1.542-2.159*j,comfort=j===0?[]:j===1?
          [[1.639,0x7b6f69,.015],[1.623,0xb4826f,-.143]]:[null,[1.772,0x414445,.057]];
        const x=booth(1,v,comfort,1.421);
        if(j!==2)partition(1,v-1.058,false);
        pendant(x,v,1.938,0xa3875c,.193);
        for(const [i,a]of comfort.entries())if(a)bibim(x+(i?-.178:.176),v-.324);
        const f=frame(3.284,v,-PI/2);
        f.box(0,0,1.373,1.327,.091,1.136,lining);
        f.box(0,.057,1.43,1.216,.059,1.024,wall);
        for(let j=0;j<2;j++){
          const h=1.443+.493*j;
          f.box(0,.099,h,1.221,.278,.062,wood);
          for(let i=-1;i<=1;i++){
            f.disk(.383*i,.117,h+.062,.108,.08,j?0xded9c7:0x747f72,14);
            f.disk(.383*i,.117,h+.142,.12,.056,j?0xded9c7:0x747f72,14);
            f.disk(.383*i,.117,h+.19,.109,.01,j?0xaca897:0x4e5f53,14);
          }
        }
      }
      function bibim(u,v){
        bowl(u,v,.764,0x363735,0xe2d091);
        cylinder(u,v,.89,.061,.011,0xf4ead1);
        cylinder(u,v,.902,.028,.013,0xdf973e);
        smallDish(u,v+.287,0x9a5035);smallDish(u,v+.469,0x678249);
      }
      for(let i=0;i<4;i++){
        const z=-1.188-i*1.766;
        const x=i%2?-2.216:-1.926;
        const guest=[null,[1.72,0x4d5f61,-.148],null,[1.563,0xe3c8b7,.099]][i];
        freestanding(x,z,[guest],1);
        if(guest){bibim(x-.126,z-.149);cup(x+.137,z-.144,.764);}
        spot(x,z);
      }
      for(let i=0;i<5;i++)box(-2.126+.17*(i-2),-3.818,2.936,.088,6.953,.134,wood);
    }else if(sundae){
      // The branch view shows a dark upper plane, repeated pale battens
      // and the dark horizontal frame used at its window.
      box(0,-3.963,2.914,w-.209,7.63,.153,carbon);
      for(let i=-9;i<=9;i++)box(.287*i,-3.967,2.812,.069,7.53,.098,wood);
      for(const v of [-.598,-3.844,-7.263]){
        box(0,v,2.72,w-.356,.101,.101,iron);
        box(0,v,2.696,w-.53,.061,.029,lamp);
      }
      for(const m of [-1,1])for(let j=0;j<3;j++){
        const u=m*1.844,v=-1.81-j*2.107;
        const guests=m<0?[[[1.694,0x8a674d,-.093],[1.769,0x463d56,.118]],[],[[1.728,0x6c7b81,.069]]][j]:
          [[],[null,[1.606,0x947966,.173],[1.687,0xb5b896,.054]],[]][j];
        freestanding(u,v,guests);
        // Stainless water carafe, condiment pot and self-serve cups.
        cylinder(u-.086,v+.448,.764,.061,.256,steel);
        cylinder(u-.086,v+.448,1.019,.065,.052,0x373b3a);
        cylinder(u+.105,v+.458,.765,.062,.105,0xa17151);
        cylinder(u+.105,v+.458,.87,.067,.03,0x523733);
        for(const [i,guest] of guests.entries())if(guest){
          const x=u+(i%2?.174:-.18),z=v+(i>1?.189:-.291);
          bowl(x,z,.765,0x2f302d,0xb09b83);
          rice(x,z-.244,.765,steel);
        }
        if(j!==1)pendant(u,v,1.951,0x383831,.193);
      }
    }else if(wok){
      // A deep corner with a round group table and sliding lattice panels.
      for(const m of [-1,1])for(let i=0;i<3;i++){
        const z=-1.607-i*2.357;
        const f=frame(2.817*m,z,-m*PI/2);
        f.box(0,.034,1.149,1.833,.086,1.502,wood);
        f.box(0,.098,1.231,1.684,.044,1.343,0xd6b782);
        for(let k=-3;k<=3;k++)f.box(k*.227,.117,1.195,.04,.05,1.408,lining);
        for(let k=0;k<4;k++)f.box(0,.15,1.308+k*.391,1.722,.035,.036,lining);
        if(i===2&&m<0)continue;
        const u=1.793*m;
        const pair=m<0&&i===0?[[1.714,0x505856,.166],[1.707,0x957863,-.092]]:
          m>0&&i===1?[null,[1.621,0x747351,.084]]:[];
        freestanding(u,z,pair,1);
        pendant(u,z,1.878,0x9e4131,.19);
        disk(u,z,1.826,.073,.034,edge,12);
        for(const [i,guest]of pair.entries())if(guest){
          const x=u+(i?.175:-.175);
          bowl(x,z-.074,.767,0xede9e1,0x432f23,0x7b9459);
          smallDish(x,z+.202,0xe1b34b);
        }
      }
      const x=-1.75,z=-6.09;
      disk(x,z,.023,.328,.06,iron);
      disk(x,z,.082,.083,.627,wood);
      disk(x,z,.706,.652,.056,wood,24,true);
      for(let j=0;j<4;j++){
        const a=PI*.5*j+.731;
        chair(x+.892*Math.sin(a),z+.892*Math.cos(a),a+PI,seat,wood,
          [null,[1.662,0x5f5157,.137],[1.785,0xb3ab96,-.119],null][j]);
      }
      pendant(x,z,1.851,0x9e4131,.241);
      plate(x,z,.765,0xf7eed5,0xb47943);
      for(let j=0;j<6;j++)cylinder(x+.087*Math.sin(j),z+.085*Math.cos(j),.796,.036,.033,0xa46430);
      for(const m of [-1,1])cup(x+.277*m,z,.764);
    }else if(snack){
      // Side service window, vitrines and quick counter seating. The
      // menu assortment here is illustrative; no prices are shown.
      const x=2.368,z=-3.745;
      tabletop(x,z,.811,6.148,wood);
      for(let i=0;i<6;i++){
        const q=-1.236-i*1.005;
        const guest=[null,[1.587,0xdab7a7,.136],[1.675,0x434b5d,-.072],null,[1.794,0x6b6255,.155],null][i];
        chair(x-.694,q,PI/2,seat,steel,guest);
        if(guest){
          box(x,q,.764,.431,.263,.038,0xe6e7cd);
          for(let k=0;k<5;k++){
            const u=x-.164+k*.081;
            cylinder(u,q,.802,.037,.043,0x31382d);
            cylinder(u,q,.843,.031,.005,0xf3edd8);
            box(u,q,.848,.032,.028,.006,k%2?0xe49e41:0x84934d);
          }
          bowl(x,q-.334,.764,0xb6c9b8,0xc98647);
        }
      }
      box(x,-3.75,2.424,.484,6.326,.168,seat);
      box(x,-3.75,2.39,.159,6.199,.042,lamp);
      for(const z of [-1.24,-6.279])box(x,z,2.59,.044,.044,.539,steel);
      banquette(-1,-2.347,3.451);
      const x0=booth(-1,-2.346,[[1.606,0xb07462,.051],null,null,[1.651,0x475466,-.072]],1.763);
      for(const m of [-1,1])bowl(x0,-2.346+m*.378,.764,0xb6c9b8,0xc55e38);
      partition(-1,-4.135,false);
      const f=frame(-2.339,-5.727,PI/2);
      f.box(0,0,0,2.742,.895,.892,lining,true);
      f.box(0,0,.89,2.821,.968,.092,steel);
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.654;
        f.box(x,0,.979,.565,.635,.067,steel);
        f.box(x,0,1.046,.497,.583,.021,[0xab4c32,0xcf8532,0xd2a662,0xb89a63][j]);
        for(let i=-2;i<=2;i++)f.box(x+i*.087,0,1.066,.056,.295,.038,j===0?0xcb764c:0xdec18a);
      }
      f.box(0,.398,.982,2.742,.022,.382,'glass');
      for(const m of [-1,1])f.box(m*1.348,.382,.982,.042,.055,.391,iron);
      f.box(0,.272,1.36,2.793,.336,.056,iron);
      f.box(0,.235,1.333,2.664,.111,.034,lamp);
    }else{
      // Two larger bossam booths and two tables along the opposite side.
      banquette(1,-3.729,6.032);
      for(const [i,z] of [-2.13,-5.369].entries()){
        const guests=i?[]:[[1.762,0x56636b,.138],[1.59,0x9e7869,-.021],[1.622,0x777656,.071]];
        const x=booth(1,z,guests,1.988);
        pendant(x,z,1.978,0xb28251,.214);
        if(i)continue;
        box(x,z,.763,.391,.711,.035,0x372e27);
        for(let j=0;j<7;j++){
          box(x,z+.087*(j-3),.799,.294,.063,.042,0xba8463);
          box(x+.106,z+.087*(j-3),.841,.074,.066,.01,0xe1c39f);
        }
        for(const q of [-1,1]){
          smallDish(x-.131,z+.483*q,0xb4543c);smallDish(x+.147,z+.487*q,0x65844b);
          rice(x-.102,z+.748*q);cup(x+.175,z+.749*q,.763);
        }
      }
      partition(1,-3.773);
      for(const z of [-1.934,-5.95]){
        freestanding(-1.841,z,z<-3?[[1.732,0x676671,.129]]:[]);
        pendant(-1.841,z,1.947,0xb28251,.216);
        if(z<-3){
          bowl(-1.992,z-.392,.764,0x373631,0xa34c35);rice(-1.991,z-.121);utensils(-1.71,z-.164);
        }
      }
      for(const q of [-1,1]){
        box(q*1.732,-3.859,2.91,1.393,6.806,.175,wood);
        for(let i=-3;i<=3;i++)box(q*1.732+i*.186,-3.859,2.85,.043,6.677,.062,0xc28b57);
      }
      const h=frame(-2.488,-3.921,PI/2);
      h.box(0,0,0,1.313,.572,.742,wood,true);
      for(let j=0;j<4;j++){
        const y=.74+j*.391;
        h.box(0,0,y,1.386,.63,.064,wood);
        for(let i=-2;i<=2;i++)for(let n=0;n<=2;n++)h.disk(i*.237,.111,y+.065+n*.061,.09,.059,0xe6dfcd,10);
      }
      for(const k of [-.646,.646])h.box(k,0,.73,.081,.631,1.47,wood);
    }
    finish();
  }


  function shop(o) {
    const {axis,u0,u1,f,b,y,h,name,kind}=o;
    const pt = (u, v) => axis === 's' ? [u, v] : [v, u];
    const W2 = (ua, va, ub, vb, y0, y1, oo) => { const A = pt(ua, va), B = pt(ub, vb); lwall(A[0], A[1], B[0], B[1], y0, y1, oo); };
    const face = axis === 's' ? (f > b ? 'E' : 'W') : (f > b ? 'S' : 'N');
    const len = u1 - u0, dep = Math.abs(f - b), um = (u0 + u1) / 2;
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
    W2(u0,b,u1,b,y,y+h,{mat:kind==='food'?0xe7dccb:M.part,thick:.15});
    const dw=Math.min(3.2,len*.45);
    W2(u0,f,u1,f,y,y+h,{mat:'glass',thick:.04,openings:[{at:len/2,w:dw,y0:y,y1:y+(y?2.42:3)}]});
    const bounds=RECT(...pt(u0,Math.min(f,b)),...pt(u1,Math.max(f,b)));
    const bay=hallBay(name,pt(um,f),face,len,dep,dw,y);
    const draw=y===3.6?(face==='S'?northDiner:eastDiner):
      face==='E'?eastRetail:kind==='cafe'?northCafe:name==='SHAKE SHACK'?shackRoom:
      kind==='bank'?hallBank:provence;
    shopFurnish(y,bounds,name,()=>draw(bay));
  }
  const storefront=(name,s0,t0,s1,t1,face,y=0,kind='food',fit={})=>{
    const axis=face==='E'||face==='W'?'s':'t';
    const mezzanine = y === 3.6;
    if (mezzanine || fit.mapName) {
      // The department-store bridge overlaps the Shabuboat guide cell. The
      // dining room owns its interior; the public aisle stays outside its door.
      const floor = mezzanine ? '1M' : '1F';
      const sub = fit.mapSub || (mezzanine ? '센트럴시티 중층 식당가' : name);
      zone(fit.mapName || name,floor,s0,t0,s1,t1,y,y+3.25,sub,mezzanine ? 14 : 12);
    }
    // Adjoining shops share their full-height party wall. Preserve the
    // existing open cafe side and the single bridge railing.
    shop({axis,u0:axis==='s'?s0:t0,u1:axis==='s'?s1:t1,
      f:face==='W'?t0:face==='E'?t1:face==='N'?s0:s1,
      b:face==='W'?t1:face==='E'?t0:face==='N'?s1:s0,
      openSideU0:fit.openSideU0||(mezzanine&&((face==='W'&&s0>0)||(face==='S'&&t0===10.5))),
      y,h:mezzanine?2.879:3.25,name,kind});
  };
  storefront("o'slo",-5.5,-12,-.1,-4.2,'S',0,'cafe',
    {mapName:'오슬로 센트럴시티점',mapSub:"o'slo · 아이스크림"});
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
  // JW's public podium. The upper surface of the first slab stops at
  // t=27.2. The former 4 m strip doubled the floor for 1.2 m, then ran
  // out before the eastern façade and never reached its existing door.
  // The shared wall and its six stone piers remain in jwmarriott.js.
  function eastPodium(){
    const lightStone={tex:'marble',color:0xe3dccb,gloss:.38};
    const oak={tex:'wood',color:0xa47a52,gloss:.34};
    const bronze={color:0x9b805b,gloss:.62};
    const charcoal={color:0x393c39,gloss:.32};
    const band={tex:'marble',color:0x8c8375,gloss:.48};
    const olive={tex:'marble',color:0x5e7168,gloss:.43};
    const lamp={tex:'emit',color:0xffe7c7};
    const piece=(s,t,w,d,y,h,mat)=>lbox(s,t,w,d,y,h,mat,{solid:false});
    const strip=(...pairs)=>pairs.map(p=>P(...p));
    const north=-10.98,south=44.561;
    // The wall adapts from the old stone thickness to the glass line
    // at JW v=-30. Stop the floor at the physical inside face.
    const edge=[[south,33.921],[11.686,33.883],[11.686,33.726],[north,33.698]];
    const foot=strip([north,27.2],[33.297,27.2],[33.297,28.951],[south,28.951],...edge);
    const ceiling=strip([north,26],[0,26],[0,27.2],[33.297,27.2],
      [33.297,28.951],[south,28.951],...edge);
    const hall=strip([north,18],[-1,18],[-1,17],[0,17],[0,26],[33.297,26],
      [33.297,28.951],[south,28.951],...edge);
    const [x,z]=P(11.434,31.372);
    K.zone({name:'센트럴시티 중앙홀',sub:'동측 통로',floor:'1F',y0:0,y1:3.337,
      poly:hall,priority:9,shop:false,streetAccess:false,mapArrival:{x,z,yaw:R+PI}});
    const gate=[7.39695547,87.62417669],nx=.933337,nz=-.359001;
    const sill=(u,v)=>[gate[0]-nz*u+nx*v,gate[1]+nx*u+nz*v];
    const door=arcadeFrame(K,...gate,0,Math.atan2(nx,nz));
    K.withSharedShell('jwmarriott',()=>{
      K.slab(foot,0,{mat:lightStone,under:false,ceil:false,thick:.128});
      K.slab(ceiling,3.592,{mat:band,under:0xe4dccc,thick:.212,walk:false});
      // Short blind returns at the existing café flank and bronze House
      // passage flank. No new public route is inferred behind either.
      lwall(north+.048,26,north+.048,33.709,0,3.393,{mat:lightStone,thick:.097});
      lwall(south-.048,28.961,south-.048,33.92,0,3.394,{mat:band,thick:.097});
      // A 15 cm-high footway runs two metres deep outside the door.
      // Meet it at full height with a short, flush sloping apron.
      K.ramp(...sill(0,-.833),...sill(0,1.218),{
        ya:.003,yb:.153,w:4.868,mat:{tex:'tile',color:0x9f9684,gloss:.28},rails:false});
      // Narrow local frame in the jamb recess. JW supplies both outer
      // walls and the actual 5 m gap. Nothing solid crosses the passage.
      door.box(0,-.042,2.896,5.013,.311,.469,charcoal);
      door.box(0,.127,2.916,5.083,.041,.053,bronze);
      door.box(0,-.248,2.811,5.155,.556,.091,bronze);
      door.box(0,-.461,2.796,4.874,.049,.027,lamp);
      for(const m of [-1,1]){
        door.box(m*2.454,-.084,.019,.093,.311,2.908,charcoal);
        door.box(m*2.419,-.263,.153,.054,.078,2.629,bronze);
        door.box(m*2.433,.082,.163,.043,.043,2.569,lamp);
        door.box(m*2.396,-.256,.284,.032,.047,2.368,lamp);
      }
      door.sign('센트럴시티 중앙홀',0,.142,3.151,3.069,.271,'#f5ebd7',{pxPerM:167});
      const reverse=arcadeFrame(K,...gate,0,Math.atan2(nx,nz)+PI);
      reverse.sign('나가는 곳',0,.226,3.144,1.656,.276,'#faeedc',{pxPerM:168});
    });
    // Side-wall seats sit outside both through lines. The four bays
    // do not coincide with the hotel stone piers or the bank doors.
    const seats=[[13.947,23.562,1],[18.115,23.562,0],[22.593,23.562,2],[26.565,23.562,1]];
    for(const [s,t]of seats)lbox(s,t,2.793,.594,.021,.382,charcoal,{solid:true});
    function craft(){
      const brass={color:0xc3a070,gloss:.56},teal={tex:'carpet',color:0x50615a};
      const cinnamon={tex:'carpet',color:0x90624a},tweed={tex:'carpet',color:0xa6916e};
      const maple={tex:'wood',color:0xc4a176,gloss:.32};
      // One radius of glazing in the hotel disappears at the butt of
      // the glass and solid walls. Finish the inside of that abutment.
      piece(11.657,33.547,.178,.313,0,3.384,charcoal);
      piece(11.632,33.355,.224,.084,.127,3.149,bronze);
      const mid=(north+11.646)/2,run=11.646-north;
      piece(mid,33.567,run,.144,.027,.134,charcoal);
      piece(mid,33.534,run,.129,.154,.035,bronze);
      piece(mid,33.574,run,.139,2.856,.528,oak);
      piece(mid,33.405,run,.218,2.879,.075,charcoal);
      piece(mid,33.396,run,.109,2.845,.041,lamp);
      // Thirteen standing limestone panels in a wood reveal. The wider
      // central panels step out to carry backlit lettering.
      const count=13,pitch=run/count;
      for(let i=0;i<count;i++){
        const s=north+(i+.5)*pitch;
        piece(s,33.609,pitch-.024,.111,.193,2.633,i%4===2?band:lightStone);
        piece(s-pitch/2,33.526,.034,.14,.182,2.696,bronze);
        if(i%3!==1)continue;
        piece(s,33.494,.157,.127,.937,1.328,charcoal);
        piece(s,33.382,.094,.098,.973,1.247,lamp);
        for(const h of [.926,2.201])piece(s,33.396,.135,.127,h,.074,brass);
      }
      for(const [s,m,t0,t1] of [[north,1,26.1,33.539],[south,-1,29.093,33.754]]){
        const w=t1-t0,T=(t0+t1)/2;
        piece(s+m*.132,T,.076,w,.026,.165,bronze);
        piece(s+m*.145,T,.101,w,2.966,.419,oak);
        for(let j=0;j<18;j++){
          const t=t0+w*(j+.5)/18;
          piece(s+m*.172,t,.134,.123,.213,2.741,j%3?oak:maple);
          if(j%5===0)piece(s+m*.251,t,.028,.047,.276,2.645,lamp);
        }
      }
      // Limestone strip with green stone inlays. The outer stripe stops
      // short of the rising entrance sill, both inner stripes return at
      // the two bay openings without a solid curb.
      for(const [t,s0,s1,w] of [[32.918,-10.811,38.997,.133],[29.984,-10.815,44.327,.136],
        [26.769,-10.805,4.887,.081],[23.963,12.046,28.96,.077]]){
        const c=(s0+s1)/2,r=s1-s0;
        piece(c,t,r,w,.011,.009,olive);
        piece(c,t+.107,r,.024,.014,.009,bronze);
      }
      for(const s of [-9.713,-6.815,-3.919,-1.019,1.878,4.775,7.672,10.569,
        13.466,16.363,19.26,22.157,25.054,27.951,30.848,33.745,36.642]){
        piece(s,31.457,.014,2.802,.014,.008,band);
      }
      // The first 22.6 m looks toward the coffee and mobile frontages.
      // The ceiling changes to shallower white coves next to the windows.
      function downlight(s,t,y){
        const [x,z]=P(s,t);
        for(const [r,dy,h,mat] of [[.113,.093,.097,charcoal],[.084,.101,.017,brass],[.071,.107,.013,lamp]])
          K.cyl({x,z,y:y-dy,r,h,mat,seg:12,solid:false});
      }
      for(let j=0;j<19;j++){
        const s=north+.128+j*(south-north-.256)/18;
        const lo=s<0?26:s<5?26.3:s<12?29.05:s<33.195?23.066:29.058;
        const hi=s<11.648?33.489:33.744;
        const t=(lo+hi)/2,l=hi-lo;
        piece(s,t,.172,l,3.172,.224,j<8?oak:0xebe2d2);
        piece(s,t,.186,l-.083,3.152,.034,bronze);
        if(j===0)continue;
        const c=s-(south-north-.256)/36;
        downlight(c,31.233,3.382);
        if(c<4.5)downlight(c,27.997,3.382);
        if(c>13&&c<32.91)downlight(c,25.636,3.385);
      }
      const cove=(a,b,t)=>{
        const r=b-a,c=(a+b)/2;
        piece(c,t,r,.318,3.228,.162,lightStone);
        piece(c,t,r-.046,.212,3.181,.047,charcoal);
        piece(c,t,r-.095,.134,3.155,.034,lamp);
      };
      cove(-10.747,44.32,32.663);cove(-10.749,44.314,30.221);
      cove(-10.786,4.862,26.937);cove(12.183,33.187,24.086);
      // Vertical mullions only between existing piers. The glass itself
      // is not duplicated. Keep 39.186..44.186 open at the eastern door.
      for(const [a,b]of [[11.817,14.211],[15.141,20.214],[21.157,26.211],[27.161,32.212],[33.16,39.046]]){
        const t=33.762+(a-11.8)*.00117;
        const n=Math.ceil((b-a)/1.571);
        for(let i=0;i<=n;i++){
          const s=a+(b-a)*i/n;
          piece(s,t,.055,.103,.008,3.371,charcoal);
          piece(s,t-.071,.027,.053,.211,3.015,bronze);
        }
        piece((a+b)/2,t,b-a,.121,.031,.151,band);
        piece((a+b)/2,t-.056,b-a,.053,1.124,.039,bronze);
        piece((a+b)/2,t,b-a,.149,3.086,.24,oak);
      }

      // Segment the store backs with a ceramic skirting up to the four
      // relief bays. The transverse aisle by TWO CHAIRS W stays clear.
      for(const [a,b,t] of [[12.07,28.959,23.122],[33.382,44.417,29.052]]){
        const c=(a+b)/2,r=b-a;
        piece(c,t,r,.086,.009,.133,band);
        piece(c,t,r,.066,.137,.029,bronze);
        piece(c,t,r,.119,3.108,.271,oak);
        piece(c,t+.094,r-.22,.05,3.076,.043,lamp);
      }
      piece(12.114,26.096,.141,5.773,.028,.142,bronze);
      piece(12.089,26.086,.103,5.811,2.869,.364,oak);
      for(let j=0;j<12;j++)piece(12.108,23.388+j*.474,.059,.411,.227,2.549,j%2?band:lightStone);
      for(let j=0;j<seats.length;j++){
        const [s,t,o]=seats[j],mat=[teal,tweed,cinnamon][o];
        piece(s,t,2.823,.604,.347,.047,brass);
        piece(s,t-.294,2.833,.076,.409,.622,oak);
        piece(s,t-.318,2.982,.057,1.107,1.688,lightStone);
        for(const m of [-1,1]){
          piece(s+1.436*m,t-.282,.052,.093,1.121,1.621,brass);
          piece(s+1.378*m,t,.058,.517,.372,.271,oak);
          piece(s+1.373*m,t,.073,.567,.637,.027,bronze);
        }
        for(let i=0;i<4;i++){
          piece(s+(i-1.5)*.664,t+.01,.648,.554,.394,.059,mat);
          piece(s+(i-1.5)*.664,t-.223,.658,.078,.479,.438,mat);
        }
        for(let i=0;i<22;i++){
          const m=(i-10.5)*.117,len=.432+.433*Math.sin(m*2.389+j*.627)**2;
          const h=1.633+.188*Math.cos(m*2.218+j*.708);
          piece(s+m,t-.262,.078,.087,h-.215,len,i%4===0?teal:i%2?oak:brass);
          piece(s+m,t-.208,.036,.034,h+len-.233,.057,brass);
        }
        if(j!==1){
          lperson(s+(j%2?.34:-.994),t+.019,.013,{rotY:F.E+.066-.07*j,
            sit:true,shirt:[0x8b7765,0xb59174,0x515d78,0x373731][j],h:1.63+j*.024});
        }
      }
      // When entering from the footway the first line of sight is the
      // blind timber return. Point to the real branch around its north end.
      // No opening or commercial tenancy is implied behind this wall.
      const returnBay=arcadeFrame(K,...P(41.565,29.101),0,F.E);
      const clue=(x,z,y,w,d,h,mat)=>returnBay.box(x,z,y,w,d,h,mat);
      clue(0,0,0.178,5.065,.096,2.84,lightStone);
      for(const i of [-1,1]){
        clue(i*2.529,.054,.213,.064,.057,2.799,bronze);
        clue(i*2.343,.079,.293,.072,.104,2.617,brass);
        clue(i*2.339,.148,.393,.041,.049,2.418,lamp);
      }
      for(let i=0;i<8;i++){
        const s=33.747+i*.667;
        piece(s,29.105,.646,.144,.189,2.821,i%2?oak:maple);
        piece(s-.286,29.195,.065,.086,.279,2.633,bronze);
        if(i%2===1)piece(s-.217,29.213,.051,.052,.517,2.162,lamp);
      }
      clue(0,.084,.441,4.227,.083,2.274,bronze);
      clue(0,.144,.475,4.143,.046,2.187,charcoal);
      clue(0,.173,.84,4.066,.025,.032,brass);
      clue(0,.169,2.437,4.065,.025,.024,bronze);
      returnBay.sign('센트럴시티 중앙홀',-.34,.18,1.884,2.641,.352,'#f9edde',
        {pxPerM:169});
      returnBay.sign('3게이트   ·   스위트 가든',-.38,.18,1.36,2.356,.19,'#dbcaad',{pxPerM:178});
      // A real raised arrow has no font fallback and follows the right
      // turn as seen looking in from outside.
      const pointer=(a,b,w=.078)=>{
        const [x,y]=a,[u,v]=b,z=.215;
        const l=Math.hypot(u-x,v-y),dx=(v-y)*w*.5/l,dy=(x-u)*w*.5/l;
        face(lamp,[[x+dx,y+dy],[u+dx,v+dy],[u-dx,v-dy],[x-dx,y-dy]].map(
          ([p,h])=>returnBay.xyz(p,z,h)),true);
      };
      pointer([1.077,1.665],[1.767,1.665]);
      pointer([1.471,1.967],[1.767,1.638]);
      pointer([1.471,1.353],[1.767,1.689]);
      // Bronze and green nosing turns with the route at the wall.
      for(const [s,t,ds,dt]of [[41.211,31.997,.063,1.819],[37.272,31.099,7.939,.063]]){
        piece(s,t,ds,dt,.02,.011,olive);
      }
      for(const [i,s]of [39.987,39.486,38.985].entries()){
        const f=arcadeFrame(K,...P(s,31.112),.025,F.N);
        for(const m of [-1,1]){
          const origin=f.at(.117*m,-.066);
          arcadeFrame(K,origin.x,origin.z,.029,F.N-1.061*m).box(0,0,0,.054,.313,.015,i===1?olive:bronze);
        }
      }

      // The three directional blades are read on the natural transfer
      // lines, clear of shop signs and above all head clearance probes.
      function blade(s,t,w,angle,text,back){
        const origin=P(s,t);
        const f=arcadeFrame(K,...origin,0,angle);
        for(const m of [-1,1])f.disk(m*w*.402,0,2.833,.018,.547,steel,8);
        f.box(0,0,2.423,w,.124,.434,charcoal);
        f.box(0,0,2.418,w+.047,.131,.041,bronze);
        f.sign(text,0,.074,2.656,w-.263,.217,'#f6f1df',{pxPerM:150});
        if(back)arcadeFrame(K,...origin,0,angle+PI).sign(back,0,.078,2.656,w-.236,.211,'#ffefcf',{pxPerM:143});
      }
      const steel={color:0x888478,gloss:.64};
      blade(1.871,22.142,3.807,F.W,'나가는 곳  →','↑  센트럴시티 중앙홀');
      blade(18.034,31.423,2.598,F.N,'↑  나가는 곳','↑  스타벅스 · SK텔레콤');
      blade(31.021,25.987,3.115,F.E,'↑  중앙홀 · 3게이트','나가는 곳  →');
      // Static bystanders are below the header rather than in the path.
      for(const [s,t,h,a,shirt] of [[-4.181,32.677,1.711,1.813,0x503c42],
        [3.989,28.18,1.76,.697,0x415150],[13.48,28.715,1.673,2.972,0xb28560],
        [28.169,32.951,1.721,1.629,0x787f54],[36.985,29.677,1.667,.517,0x943f34]]){
        lperson(s,t,.013,{h,rotY:R+a,shirt});
      }
    }
    K.detail({name:'중앙홀 동측 보행로',floor:'1F',poly:hall,y0:0,y1:3.59,
      sharedWith:'jwmarriott'},()=>K.withSharedShell('jwmarriott',craft));
  }
  eastPodium();
  const northNames=[['이춘복참치',-29,-23.5],['온고지신',-9.5,-4],['샤브보트',4,10.5],['101번지 남산돈까스',10.5,17]];
  for(const[name,a,b]of northNames){const back=name==='온고지신'?-13.2:-15.2;slab(back,a,-11,b,3.6,{mat:galleryMat});storefront(name,back,a,-5,b,'S',3.6);}
  // The 1M guide places Bodyfriend's door in the east side of its short
  // wing. Set the facade 1.8m inside the guide line to retain the gallery's
  // through aisle. Ongojisin limits the north end, and the south return
  // clears the existing stair to 1F.
  const loungeFront=-3.35, loungeDoorT=-11.44;
  const loungeShape=[[-7.94,-9.5],[loungeFront,-9.5],[loungeFront,-13.34],
    [-4.65,-13.34],[-4.65,-18.34],[-15.18,-18.34],[-15.18,-13.34],[-7.94,-13.34]];
  const loungePoly=loungeShape.map(q=>P(...q));
  // The L-shaped showroom has a narrow arrival bay and a longer,
  // perpendicular display wing. Only the western extension is outside
  // the existing gallery slab.
  slab(-15.18,-18.34,-11,-13.34,3.6,{mat:galleryMat,under:0xeeeae2});
  K.zone({name:'바디프랜드',floor:'1M',sub:'안마의자 체험 라운지',poly:loungePoly,y0:3.6,y1:6.85,priority:13});
  for(let i=0;i<loungeShape.length;i++){
    const a=loungeShape[i],b=loungeShape[(i+1)%loungeShape.length];
    const door=i===1;
    // The Ongozisin party wall already exists as far as s=-5.
    const start=i===0?[-5,a[1]]:a;
    lwall(...start,...b,3.6,6.477,{mat:door?'glass':0xe3dfd5,thick:.1,
      ...(door?{openings:[{at:a[1]-loungeDoorT,w:3.05,y0:3.6,y1:6.18}]}:{})});
  }
  K.slab(loungePoly,6.487,{mat:0x423e38,under:0xe9e5dd,thick:.051,walk:false});
  function recliner(s,t,angle,finish,cushion,trim,relaxed){
    const yaw=F.E+angle,base=3.649;
    const {box,disk,xyz,at}=arcadeFrame(K,...P(s,t),base,yaw);
    const body={color:finish,gloss:.51},skin={color:cushion,gloss:.18},
      metal={color:trim,gloss:.63},baseTrim={color:0x353638,gloss:.45};
    const soft=(n,p)=>Math.sign(n)*Math.pow(Math.abs(n),p);
    // Each upholstered block follows changing sections along the rail.
    // Sections specify centre in depth and height, then half-width and
    // half-height. Narrow piping and arm shells follow the same curve.
    function sweep(mat,x,sections,p=.72,sides=12){
      let prev;
      for(const[z,h,r,b]of sections){
        const section=[];
        for(let j=0;j<sides;j++){
          const a=2*PI*j/sides;
          section.push(xyz(x+r*soft(Math.cos(a),p),z,h+b*soft(Math.sin(a),p)));
        }
        if(prev)for(let i=0;i<sides;i++){
          const j=(i+1)%sides;
          face(mat,[prev[i],prev[j],section[j],section[i]]);
        }
        prev=section;
      }
    }
    function trimRing(side,centre,r,width,mat){
      const[x,v,h]=centre,pt=(i,r)=>xyz(x*side,v+Math.cos(i*PI/12)*r,h+Math.sin(i*PI/12)*r);
      for(let i=0;i<24;i++)
        face(mat,[pt(i,r),pt(i,r-width),pt(i+1,r-width),pt(i+1,r)],true);
    }
    const back=relaxed?1.047:.775,front=relaxed?.953:.775,height=relaxed?.993:1.203;
    const seat=.439;
    const limits=[[-.362,-back+.075],[.362,-back+.075],[.427,-.573],[.427,.314],
      [.286,front-.044],[-.286,front-.044],[-.427,.314],[-.427,-.573]];
    K.phys.addPolyWalls(limits.map(([x,z])=>{const q=at(x,z);return[q.x,q.z];}),base,base+height,.012,'centralcity');
    box(0,-.087,.014,.594,.962,.08,baseTrim);
    box(0,-.089,.091,.567,.918,.089,metal);
    sweep(body,0,[[-back,height-.29,.114,.049],[-back+.034,height-.28,.251,.166],
      [-back+.137,height-.261,.346,.253],[-back+.299,height-.46,.383,.24],[-.329,.413,.378,.262],
      [-.13,.316,.327,.204],[.186,.274,.311,.129],[.294,.282,.13,.059]],.73,14);
    sweep(skin,0,[[-back+.09,height-.147,.159,.093],[-back+.17,height-.132,.276,.11],
      [-back+.231,height-.15,.27,.148],[-back+.365,height-.296,.26,.122],[-.224,.589,.231,.159],
      [-.132,.457,.196,.068]],.55,14);
    // A slightly projecting soft head pad, shoulder seam and lumbar roll.
    sweep(skin,0,[[-back+.169,height-.126,.139,.065],[-back+.212,height-.129,.197,.099],
      [-back+.268,height-.155,.186,.077],[-back+.313,height-.206,.107,.018]],.62);
    sweep(skin,0,[[-.293,.516,.155,.035],[-.148,.458,.256,.076],[.217,seat,.253,.08],
      [.324,seat-.037,.211,.064],[.36,.365,.126,.032]],.56);
    for(const m of [-1,1]){
      const arm=m*.341;
      sweep(body,arm,[[-.596,.722,.032,.096],[-.477,.701,.077,.204],[-.251,.499,.084,.262],
        [.029,.396,.081,.205],[.309,.396,.075,.141],[.422,.412,.048,.086],[.442,.408,.017,.012]],.62);
      sweep(metal,m*.411,[[-.416,.713,.004,.01],[-.201,.657,.012,.017],
        [.087,.589,.012,.014],[.36,.513,.006,.011]],.78,8);
      sweep(skin,arm,[[-.406,.718,.038,.043],[-.218,.694,.088,.071],
        [.184,.624,.09,.065],[.353,.6,.076,.05],[.381,.576,.026,.016]],.55);
      // Recessed hand slot beneath the pad and stitched shoulder side.
      sweep(baseTrim,m*.311,[[-.217,.61,.052,.027],[.15,.546,.061,.042],
        [.344,.53,.053,.023],[.379,.519,.037,.01]],.62);
      sweep(skin,m*.25,[[-back+.158,height-.212,.047,.085],
        [-back+.263,height-.231,.1,.139],[-back+.413,height-.351,.086,.152],
        [-.267,.688,.069,.068]],.67);
      trimRing(m,[.429,-.152,.518],.114,.017,metal);
      trimRing(m,[.431,-.152,.518],.044,.009,metal);
      const foot=m*.149,high=relaxed?.348:.154;
      sweep(body,foot,[[.235,.348,.065,.082],[.321,.336,.131,.159],[front-.283,high+.061,.142,.166],
        [front-.109,high,.139,.113],[front-.023,high,.105,.091],[front,high,.018,.022]],.61);
      sweep(skin,foot,[[.31,.428,.074,.045],[.399,.422,.087,.064],
        [front-.143,high+.074,.088,.056],[front-.092,high+.043,.041,.016]],.71);
      for(const j of [-1,1])sweep(skin,foot+j*.089,[[.336,.421,.034,.045],
        [.419,.439,.044,.079],[front-.204,high+.123,.044,.078],
        [front-.122,high+.08,.029,.045]],.63,8);
      sweep(metal,foot,[[front-.117,high,.139,.114],[front-.081,high,.133,.108]],.59);
    }
    // Articulated side display and slim cable stem.
    disk(.363,.227,.656,.019,.129,metal,10);
    box(.363,.215,.781,.163,.039,.109,baseTrim);
    box(.363,.191,.794,.151,.014,.089,0x375863);
    box(.363,.181,.843,.083,.01,.018,0xb9dad5);
  }
  shopFurnish(3.6,loungePoly,'바디프랜드',()=>{
    const black={color:0x353635,gloss:.51},trim={color:0xb99b67,gloss:.51};
    const elm={tex:'wood',color:0x9b744f,gloss:.36};
    const fluted={tex:'wood',color:0x714e33,gloss:.33};
    const plaster={tex:'marble',color:0xd7d2c7,gloss:.21};
    const light={tex:'emit',color:0xffe9c5};
    const foyer=galleryJoinery(arcadeFrame(K,...P(loungeFront,loungeDoorT),3.644,F.S));
    const wing=galleryJoinery(arcadeFrame(K,...P(-4.65,-18.34),3.644,F.E));
    const {box,sign}=foyer;
    K.hpoly(plaster,RECT(-7.874,-13.287,-3.372,-9.582),3.644,true);
    K.hpoly({tex:'wood',color:0x987858},RECT(-15.12,-18.281,-4.716,-13.29),3.644,true);
    function spot(f,x,z){
      f.disk(x,z,2.96,.08,.101,black);
      f.disk(x,z,2.95,.063,.016,light);
    }
    // The glass gives the entrance depth and the centre 3.05m stays open.
    box(0,.072,2.536,3.837,.223,.581,black);
    box(0,.145,2.525,3.775,.089,.047,trim);
    box(0,-.103,2.512,3.766,.12,.033,light);
    sign('바디프랜드',0,.209,2.764,2.474,.311,'#f4e8ce');
    for(const m of [-1,1]){
      box(m*1.678,.007,.018,.281,.138,2.511,black);
      box(m*1.573,.081,.219,.054,.074,2.119,trim);
      for(let i=0;i<3;i++)box(m*(1.689+i*.058),.083,.078,.024,.027,2.402,elm);
    }
    box(0,-.07,.006,3.071,.179,.013,trim);
    box(-.43,-4.459,.039,2.67,.122,2.977,elm);
    for(let i=0;i<22;i++)box(-1.677+.112*i,-4.377,.046,.037,.062,2.948,fluted);
    box(-.519,-4.302,1.179,2.022,.146,.879,plaster);
    box(-.518,-4.291,1.13,1.921,.064,.049,light);
    sign('BODYFRIEND',-.514,-4.216,1.638,1.721,.213,'#40352c');
    // Desk with a recessed toe, countertop, reference swatches and terminal.
    box(1.196,-2.309,.012,1.058,.553,.091,black);
    box(1.196,-2.309,.101,1.153,.591,.863,elm,true);
    box(1.196,-2.309,.964,1.223,.65,.073,plaster);
    box(1.196,-2.021,.871,1.173,.037,.043,trim);
    for(let i=0;i<11;i++)box(.675+i*.105,-2.014,.146,.032,.055,.698,fluted);
    box(1.339,-2.392,1.035,.193,.168,.132,black);
    box(1.339,-2.369,1.137,.389,.086,.232,black);
    for(let i=0;i<4;i++)box(.823+i*.081,-2.203,1.037,.072,.189,.025,
      [0x3e4443,0x8b6951,0xcebc9f,0xe8dec9][i]);
    lperson(-6.614,-10.224,3.644,{h:1.685,shirt:0x3d4646,rotY:F.S-.152});
    for(const z of [-.669,-2.246,-3.789])spot(foyer,-.53,z);
    spot(foyer,1.112,-2.02);
    box(-1.744,-.642,.077,.106,.844,2.867,fluted);
    box(-1.679,-.643,.134,.029,.622,2.733,light);
    // Framed timber returns between the bays. Aisle stays open along
    // the north side, and the centre unit extends by sliding forward.
    wing.box(5.273,.117,.029,10.333,.128,2.969,fluted);
    wing.box(6.795,4.872,.012,6.779,.119,3.011,plaster);
    wing.box(6.789,4.776,.108,6.772,.087,.113,trim);
    wing.box(6.789,4.714,2.897,6.771,.182,.111,elm);
    wing.box(6.786,4.647,2.866,6.684,.049,.041,light);
    for(const u of [3.171,6.796]){
      wing.box(u,1.234,.01,.122,2.106,.958,fluted,true);
      wing.box(u,1.237,.969,.163,2.157,.092,trim);
      for(let i=0;i<10;i++)wing.box(u,.275+i*.208,1.061,.1,.061,1.779,elm);
      wing.box(u,1.215,2.838,.147,2.134,.188,elm);
    }
    const variants=[
      [1.599,1.17,.161,0xe3cfac,0xb9a184,0x9c7750,false],
      [4.989,1.483,-.096,0x383a3b,0x49443f,0xd3a172,true],
      [8.536,1.308,-.243,0xb6997c,0x644a40,0xc7a86c,false]
    ];
    variants.forEach(([u,v,angle,shell,seat,edge,rest],i)=>{
      recliner(-4.65-u,-18.34+v,angle,shell,seat,edge,rest);
      const mat={color:[0xb5a99a,0x967764,0x8e9180][i],gloss:.11};
      wing.box(u,1.501,.001,2.339,2.559,.005,mat);
      wing.box(u,.218,.199,2.529,.113,2.642,plaster);
      wing.box(u,.244,2.826,2.436,.121,.063,light);
      for(const m of [-1,1]){
        wing.box(u+1.294*m,.248,.183,.056,.13,2.709,elm);
        wing.box(u+1.181*m,.284,.298,.031,.071,2.449,trim);
        spot(wing,u+m*.664,1.529);
      }
      wing.box(u,1.508,2.997,2.72,.13,.06,black);
      wing.box(u+1.018,1.242,.069,.41,.526,.427,elm,true);
      wing.box(u+1.018,1.242,.491,.451,.575,.045,plaster);
      wing.box(u+1.036,1.265,.537,.257,.353,.023,black);
      wing.box(u+1.036,1.273,.56,.217,.309,.009,0x96b5b6);
      // Upholstery chips on a side rail, without product claims.
      if(i>0){
        wing.box(u,4.749,1.103,2.082,.147,.938,elm);
        for(let j=0;j<6;j++)wing.box(u-.796+.318*j,4.666,1.257,.271,.041,.636,
          [0xb49579,0x4d524d,0xe1c8ae,0x866552,0xc1ae97,0x3d4240][(i*3+j)%6]);
        spot(wing,u,4.267);
      }
    });
    lperson(-14.593,-15.764,3.644,{rotY:F.W+.821,h:1.739,shirt:0x767665,browse:true});
  });

  for(const[name,a,b]of[['르사이공',0,7],['수라빔',7,14],['순대실록',14,20],['중화가정',20,26],['삼맛종합분식',26,32],['놀부보쌈족발·김치찜',32,38]]){slab(a,26,b,27.2,3.6,{mat:galleryMat});storefront(name,a,17,b,27.2,'W',3.6);}
  // A small lift in the south-east perimeter serves all public upper floors.
  const[xl,zl]=P(41.9,14.5);
  for(const y of[0,3.6,7])slab(38,11.5,43,17.5,y,{mat:marble,under:false,ceil:false});
  K.slab([[36,3.55],[38,3.55],[38,2.4],[38.5,2.4],[38.5,11.5],
    [38,11.5],[38,17.5],[36,17.5]].map(q=>P(...q)),7,{mat:galleryMat,thick:.22});
  // The ground door faces the plaza. The upper doors open onto the side
  // galleries, including the cut through the adjoining 2F boutique wall.
  const liftStops=[
    {label:'1F',y:0,name:'중앙홀'},
    {label:'1M',y:3.6,name:'중층 식당가'},
    // The hotel ramp is shallower than the ground-level shaft. Re-centre
    // the upper arrival, preserving the same door alignment and 1.20 m gap.
    {label:'2F',y:7,name:'백화점 2층',dx:-.253*Math.sin(R),dz:-.253*Math.cos(R)}
  ];
  const liftWall={mat:{tex:'marble',color:0xdacfbf},thick:.15};
  const liftDoor=y=>({at:1.05,w:1.2,y0:y,y1:y+2.4});
  // Cut back only the portion against JW's second-storey sloped gallery.
  // The finished face there varies from s=42.50 to 42.52.
  for(const [y,top,back]of [[0,5.976,42.95],[5.976,10.2,42.449]]){
    lwall(back,13.45,back,15.55,y,top,y?{...liftWall,thick:.079}:liftWall);
    lwall(40.85,15.55,back,15.55,y,top,liftWall);
    lwall(40.85,13.45,back,13.45,y,top,y?liftWall:{...liftWall,openings:[liftDoor(0)]});
  }
  lwall(40.85,13.45,40.85,15.55,0,10.2,{...liftWall,openings:[liftDoor(3.6),liftDoor(7)]});
  // Keep the registered stops and aperture width, including the 90°
  // turn from the plaza to the two upper doors. The car is visible at
  // each stop; the existing floor selector changes level.
  function hallCar({label,y,name}){
    const ground=y===0;
    const car=arcadeFrame(K,xl,zl,y,ground?F.W:F.N);
    const reverse=arcadeFrame(K,xl,zl,y,(ground?F.W:F.N)+PI);
    // Three door returns share a fixed jamb. Only the top car has the
    // shorter side panels; the handrails, mirror and backplate stay aligned.
    const upper=label==='2F',depth=upper?.746:1;
    const along=v=>v<.938?.938+(v-.938)*depth:v;
    const box=(x,v,h,w,d,t,mat)=>{
      const rear=v<-.735,wide=d>.42;
      car.box(x,along(v),h,w,wide?d*depth:rear?d*.79:d,t,mat);
    };
    const disk=(x,v,...rest)=>car.disk(x,along(v),...rest);
    const sign=(text,x,v,h,w,t,...rest)=>car.sign(text,x,along(v),h,
      upper&&v<0?w*.69:w,upper&&v<0?t*.84:t,...rest);
    const brass={color:0xac9167,gloss:.58},steel={color:0x969b99,gloss:.61};
    const nickel={color:0xc6c5bc,gloss:.57},rim={color:0x494438,gloss:.42};
    const glass={color:0x7e8886,gloss:.79},dark={color:0x393933,gloss:.29};
    const walnut={tex:'wood',color:0x6b4831,gloss:.38};
    const lamp={tex:'emit',color:0xffecd2};
    const panel={tex:'marble',color:0xcabfa7,gloss:.35};
    // Floor plate, perimeter inlay and sill guide.
    box(0,0,.004,1.981,1.968,.016,steel);
    box(0,-.047,.021,1.746,1.709,.009,panel);
    box(0,.957,.022,1.201,.337,.027,nickel);
    for(let i=0;i<3;i++)box(0,.993+i*.046,.047,1.186,.014,.006,rim);
    for(const m of [-1,1]){
      box(m*.857,-.051,.027,.022,1.662,.013,brass);
      box(0,-.042+m*.824,.027,1.713,.023,.013,brass);
      // Flush folded jamb, seal, bevel and return into the reveal.
      box(m*.716,1.132,.018,.226,.079,2.451,steel);
      box(m*.622,1.035,.036,.051,.265,2.342,rim);
      box(m*.628,1.05,.034,.03,.26,2.381,nickel);
      box(m*.771,1.178,.035,.015,.013,2.359,brass);
      box(m*.912,1.133,.08,.147,.073,2.297,panel);
      box(m*.907,1.172,.125,.024,.013,2.212,brass);
      box(m*.811,.934,.039,.351,.078,2.386,steel);
      // Three staggered side panels, toe strip and recessed handrail.
      for(let i=0;i<3;i++){
        const z=-.619+i*.628;
        box(m*.952,z,.039,.061,.616,2.456,i===1?nickel:steel);
        box(m*.911,z,.179,.031,.551,1.988,i===1?glass:walnut);
        box(m*.896,z,2.171,.047,.553,.021,brass);
      }
      box(m*.909,0,.032,.073,1.884,.127,rim);
      box(m*.845,-.063,.842,.061,1.577,.056,nickel);
      for(const u of [-.609,.494])box(m*.881,u,.837,.11,.04,.041,steel);
    }
    box(0,1.132,2.395,1.936,.082,.351,steel);
    box(0,1.188,2.442,.796,.066,.251,dark);
    sign(label,0,1.229,2.569,.499,.176,'#ffe9b7',{pxPerM:197});
    box(0,1.044,2.359,1.265,.277,.044,rim);
    box(0,1.051,2.348,1.145,.061,.017,lamp);
    box(.904,1.184,.884,.174,.062,.453,rim);
    box(.904,1.224,.927,.134,.025,.369,nickel);
    for(const h of [1.021,1.189]){
      box(.904,1.239,h,.072,.017,.066,brass);
      box(.904,1.251,h+.009,.051,.008,.049,dark);
    }
    box(0,-.946,.041,1.901,.068,2.378,walnut);
    box(0,-.896,.647,1.687,.047,1.468,brass);
    box(0,-.867,.694,1.621,.032,1.376,glass);
    for(const x of [-.651,.651]){
      box(x,-.819,.791,.043,.105,.044,steel);
      box(x,-.878,2.151,.199,.052,.018,lamp);
    }
    box(0,-.783,.794,1.544,.058,.053,nickel);
    box(0,-.843,1.388,.928,.029,.35,dark);
    sign(label+'   '+name,0,-.822,1.559,.814,.103,'#efdfc6',{pxPerM:258});
    box(-.785,.876,.853,.222,.041,.842,rim);
    for(const [i,stop]of liftStops.entries()){
      const h=.959+i*.215;
      box(-.785,.844,h,.152,.041,.149,stop.label===label?brass:steel);
      reverse.sign(stop.label,.785,-along(.816),h+.071,.099,.067,'#1d211e',{pxPerM:270});
    }
    box(0,-.009,2.426,1.983,1.999,.084,rim);
    for(const x of [-.661,0,.661]){
      box(x,-.048,2.401,.612,1.742,.031,nickel);
      for(const v of [-.531,.531]){
        disk(x,v,2.361,.093,.043,steel,12);
        disk(x,v,2.353,.076,.015,lamp,12);
      }
    }
    for(const x of [-.331,.331])box(x,-.043,2.377,.043,1.76,.035,lamp);
  }
  for(const floor of liftStops)hallCar(floor);

  K.elevator({name:'센트럴시티 중앙홀 엘리베이터',x:xl,z:zl,w:2.1,d:2.1,shaft:false,floors:liftStops});
  // Model the 2F landing from the actual gap between the Shinsegae piers.
  // Columns, store floor and the opening toward the restroom stay in their
  // owner. The fitted joinery faces only the lift side of that public wall.
  K.withSharedShell('shinsegae',()=>{
    const band={color:0x644c37,gloss:.35},brass={color:0xa98b60,gloss:.48};
    const stone={tex:'marble',color:0xcdbfae,gloss:.33},nickel={color:0xaea38f,gloss:.53};
    const timber={tex:'wood',color:0x7d5337,gloss:.32};
    const wash={tex:'emit',color:0xffe4b9},white={tex:'emit',color:0xfff4de};
    const bronze={color:0x33332d,gloss:.29},cream={color:0xe1dbcd,gloss:.24};
    const apron=arcadeFrame(K,...P(39.212,3.759),7,F.S-.003354);
    for(let i=0;i<4;i++){
      // The 650 mm pier faces slightly more than 30 mm beyond the wall.
      const u=1.6475+3.295*i;
      for(const m of [-1,1]){
        apron.box(u+m*.657,.011,.061,1.306,.012,.802,stone);
        apron.box(u+m*.657,.012,.874,1.306,.011,2.481,i===3?timber:cream);
        apron.box(u+m*1.292,.021,.043,.027,.014,3.332,brass);
        apron.box(u+m*1.253,.024,.861,.012,.016,2.483,band);
      }
      apron.box(u,.023,.018,2.618,.019,.118,bronze);
      apron.box(u,.021,.841,2.61,.017,.033,brass);
      apron.box(u,.021,3.249,2.616,.016,.114,band);
      if(i===3){
        const x=u-.528;
        apron.box(x,.035,1.306,1.598,.028,.543,brass);
        apron.box(x,.052,1.331,1.541,.015,.487,bronze);
        apron.sign('←  2F   신세계백화점',x,.066,1.653,1.341,.158,'#fff2d4',{pxPerM:227});
        apron.sign('SHINSEGAE',x,.066,1.467,.621,.067,'#f4d7a3',{pxPerM:343});
        for(let k=0;k<9;k++){
          const z=.02+.009*(k%3);
          apron.box(u+.484+.087*k,z,.871,.041,z*1.41,2.369,nickel);
        }
      }else{
        // Sawn slats of varying depths turn the light toward the passage.
        for(let k=0;k<18;k++){
          const depth=.015+.019*Math.abs(Math.cos((k-9)*.33+i*.86));
          const y=1.203+.32*Math.sin(k*.18+i*.71);
          apron.box(u+(k-8.5)*.121,.02+depth/2,y,.074,depth,2.951-y,k%3?timber:band);
          if(k%4===1)apron.box(u+(k-8.5)*.121,.022+depth,y+.037,.013,.007,2.86-y,brass);
        }
      }
    }
    // Recessed light trough, ceiling ties and local cove above the
    // opening; taper to the 1.54 m space alongside the car fascia.
    const f=arcadeFrame(K,...P(40.33,2.488),7,F.E);
    const {box,disk}=f;
    for(const [u,v,w,d,h]of [[0,5.464,2.303,10.923,3.339],[.335,11.998,1.491,2.14,2.898]]){
      box(u,v,h,w,d,.077,cream);
      box(u,v-d/2,h-.071,w,.072,.147,stone);
      box(u,v+d/2,h-.071,w,.072,.147,stone);
      for(const m of [-1,1]){
        const x=u+m*(w/2-.108);
        box(x,v,h-.036,.204,d,.108,bronze);
        box(x,v,h-.047,.072,d-.065,.016,wash);
        box(x-m*.119,v,h-.026,.035,d,.071,brass);
      }
    }
    for(let j=0;j<8;j++){
      const z=.682+1.368*j;
      box(0,z,3.316,1.803,.028,.032,nickel);
      for(const m of [-1,1]){
        disk(m*.598,z+.211,3.313,.092,.044,bronze,12);
        disk(m*.598,z+.211,3.301,.064,.022,white,12);
      }
    }
    box(.335,10.895,2.896,1.514,.146,.459,stone);
    box(.335,10.803,2.902,1.469,.052,.034,brass);
    for(const v of [11.404,12.474]){
      disk(.335,v,2.865,.103,.049,bronze);
      disk(.335,v,2.853,.077,.021,white);
    }
    const facade=arcadeFrame(K,...P(40.773,14.5),7,F.N);
    for(const m of [-1,1]){
      facade.box(m*1.071,-.066,.044,.116,.227,2.865,stone);
      facade.box(m*1.009,.067,.13,.026,.041,2.513,brass);
      facade.box(m*1.043,.053,.143,.021,.029,2.486,wash);
    }
    facade.box(0,-.043,2.723,2.226,.192,.203,stone);
    facade.box(0,.072,2.734,2.214,.057,.028,brass);
    for(const [v,y]of [[1.875,3.339],[8.899,3.339]]){
      box(.031,v,2.451,1.619,.096,.329,bronze);
      box(.031,v,2.435,1.657,.112,.027,brass);
      for(const x of [-.583,.645])disk(x,v,2.769,.013,y-2.759,nickel,8);
      f.sign('↑   신세계백화점',.031,v+.054,2.618,1.343,.152,'#fff0cf');
      const back=arcadeFrame(K,...P(40.299,2.488+v),7,F.W);
      back.sign('↑  중앙홀 승강기',0,.054,2.618,1.381,.15,'#fff0cf');
    }
    // CLADDING: keep the through-opening for the original store service room.
    const opposite=arcadeFrame(K,...P(41.551,10.491),7,F.N);
    for(let j=0;j<6;j++){
      const a=(j-2.5)*.953;
      opposite.box(a,.009,.04,.94,.031,2.906,stone);
      opposite.box(a,.031,.063,.941,.019,.128,band);
      opposite.box(a,.027,2.697,.941,.023,.021,brass);
    }
    opposite.box(0,.022,2.972,5.709,.051,.356,band);
    for(let i=0;i<3;i++){
      opposite.box((i-1)*1.897,.041,2.987,1.711,.048,.239,bronze);
      for(const h of [3.015,3.068,3.121,3.174])
        opposite.box((i-1)*1.897,.068,h,1.692,.035,.015,nickel);
    }
    // The restroom recess projects 0.75 m into the opposite wall.
    // Face just the visible return and the shared lift bulkhead. The
    // department's original sign, door and circulation remain in place.
    const cap=arcadeFrame(K,...P(41.233,7.608),7,F.E-.0031);
    const wall=arcadeFrame(K,...P(41.527,3.394),7,F.N-.0031);
    const turn=arcadeFrame(K,...P(40.892,1.655),7,F.E-.0031);
    const graphite={tex:'marble',color:0x494643,gloss:.35};
    const satin={color:0xbaad96,gloss:.51};
    function wainscot(f,u,w,h,tone){
      f.box(u,.009,.035,w,.024,h,tone);
      f.box(u,.029,.037,w,.032,.14,graphite);
      f.box(u,.032,.176,w,.028,.016,satin);
      f.box(u,.023,h-.124,w,.026,.118,band);
      for(const side of [-1,1])
        f.box(u+side*(w/2-.013),.026,.177,.025,.022,h-.116,brass);
    }
    wainscot(cap,0,.738,3.009,timber);
    cap.box(0,.029,.235,.582,.029,2.522,graphite);
    cap.box(0,.045,.288,.523,.023,2.419,stone);
    cap.box(0,.063,1.184,.461,.033,.868,brass);
    cap.box(0,.085,1.211,.427,.029,.814,bronze);
    for(const m of [-1,1])cap.box(m*.307,.041,.24,.019,.018,2.501,wash);
    // Enamel outline in relief facing the lift. The old Korean room label
    // remains on the return face over the door.
    const point=(u,y)=>cap.xyz(u,.104,y);
    for(let i=0;i<14;i++){
      const theta=j=>2*PI*j/14;
      const disk=(j,r)=>point(r*Math.cos(theta(j)),1.855+r*Math.sin(theta(j)));
      face(white,[disk(i,.009),disk(i,.051),disk(i+1,.051),disk(i+1,.009)],true);
    }
    face(white,[point(-.059,1.776),point(-.109,1.552),point(.109,1.552),point(.059,1.776)],true);
    for(const m of [-1,1]){
      cap.box(m*.038,.108,1.435,.037,.01,.137,white);
      cap.box(m*.037,.108,1.343,.023,.008,.039,satin);
    }
    cap.sign('화장실',0,.112,1.323,.302,.081,'#fff0d3',{pxPerM:326});
    cap.box(0,.021,3.062,.729,.031,.253,cream);
    cap.box(0,.031,3.293,.773,.057,.042,brass);
    cap.box(0,.011,3.317,.778,.068,.031,wash);
    const end=arcadeFrame(K,...P(40.804,7.542),7,F.N-.0031);
    end.box(0,0,.026,.164,.046,3.078,graphite);
    end.box(0,.026,.166,.055,.019,2.684,brass);
    for(let i=0;i<3;i++)wainscot(wall,(i-1)*.898,.887,3.194,i===1?cream:stone);
    // A light timber cove follows the blind corner back to the public lift.
    wall.box(-.046,.044,2.742,2.622,.044,.05,brass);
    wall.box(-.046,.046,2.795,2.622,.029,.036,wash);
    const jamb=arcadeFrame(K,...P(41.896,4.843),7,F.E-.0031);
    wainscot(jamb,0,.695,3.006,stone);
    for(const m of [-1,1])jamb.box(m*.266,.041,.211,.018,.019,2.663,satin);
    const reveal=arcadeFrame(K,...P(42.292,6.158),7,F.N-.0031);
    for(const m of [-1,1])wainscot(reveal,m*.648,1.278,2.958,cream);
    reveal.box(0,.044,2.854,2.576,.034,.041,wash);
    wainscot(turn,0,1.294,3.107,stone);
    turn.box(0,.032,.224,1.148,.026,2.681,timber);
    for(const m of [-1,1]){
      turn.box(m*.514,.057,.246,.022,.019,2.611,brass);
      turn.box(m*.479,.067,.444,.015,.016,2.264,wash);
    }
    turn.box(0,.063,1.206,.873,.036,.615,satin);
    turn.box(0,.09,1.224,.833,.025,.577,bronze);
    turn.sign('2F  매장  →',0,.114,1.561,.688,.123,'#ffefd2',{pxPerM:251});
    turn.sign('중앙홀 에스컬레이터',0,.114,1.381,.712,.072,'#efd8a4',{pxPerM:313});
    turn.box(0,.033,3.263,1.266,.049,.12,band);
    // Close the narrow strip over the shop-facing lift without dropping
    // anything into the accessible path or the call station behind it.
    const last=arcadeFrame(K,...P(40.396,2.018),7,F.E);
    last.box(0,0,3.34,2.346,.964,.076,cream);
    last.box(0,-.475,3.276,2.348,.062,.123,stone);
    last.box(0,-.451,3.255,2.35,.061,.024,brass);
    last.box(-.833,.004,3.294,.078,.911,.049,wash);
    last.box(.764,.001,3.296,.101,.909,.046,wash);
    const passage=arcadeFrame(K,...P(41.596,6.121),7,F.E);
    passage.box(0,0,3.081,1.461,2.627,.117,cream);
    passage.box(.058,-1.246,3.05,1.318,.086,.038,wash);
    passage.box(.068,1.198,3.05,1.356,.052,.034,wash);
    for(const [x,v,d]of [[.806,-.456,.911],[-.632,-.364,.706]]){
      box(x,v,.009,.06,d,.009,band);
      box(x-.048,v,.011,.018,d,.008,brass);
    }
    // The inlay turns around the projected corner before meeting the lift.
    for(const [v,sgn]of [[5.301,1],[2.393,-1]]){
      box(-.49,v,.009,.347,.062,.008,band);
      box(-.538,v+sgn*.047,.009,.297,.016,.009,brass);
    }
    box(-.348,3.847,.009,.056,2.856,.009,band);
    box(-.396,3.847,.009,.017,2.992,.01,brass);

    // No second walk surface over the existing department floor.
    for(const [u,v,d]of [[.806,5.542,11.129],[.786,11.993,2.094],[-.632,8.144,5.68],[-.632,1.178,2.361]]){
      box(u,v,.008,.066,d,.009,band);
      box(u-.048,v,.009,.017,d,.01,brass);
    }
  });


  // Frame the open south return where the two short flights meet
  // the lift gallery. Keep hooks and beam ends off the belt paths.
  K.detail({name:'중층 환승 회랑',floor:'1M',poly:RECT(31.98,-12.07,43,17.5),y0:3.6,y1:6.47},()=>{
    const dark={color:0x333332,gloss:.3},iron={color:0x4c514f,gloss:.33};
    const bronze={color:0xa2855c,gloss:.51};
    const warm={tex:'emit',color:0xffecd5},cool={tex:'emit',color:0xecece8};
    const pale={tex:'marble',color:0xcac4bb,gloss:.42};
    const f=arcadeFrame(K,...P(35,-12),3.6,F.E);
    const {box,disk}=f;
    // The beam lengths follow the recessed descending escalator.
    for(let j=0;j<16;j++){
      const v=.763+j*1.452,len=v<14.098||v>20.75?5.672:4.706,x=(len-5.672)*.5;
      box(x,v,2.636,len,.081,.181,iron);
      box(x,v,2.614,len+.043,.138,.031,dark);
      for(const m of [-1,1]){
        disk(x+m*len*.289,v,2.463,.079,.151,dark,10);
        disk(x+m*len*.289,v,2.451,.064,.018,warm,10);
      }
    }
    for(const [x,start,end]of[[-2.511,0,24],[2.502,0,14.1],[1.511,14.11,20.75],[2.517,20.753,24]]){
      const v=(start+end)*.5,span=end-start;
      box(x,v,2.695,.308,span,.132,dark);
      box(x,v,2.674,.183,span-.07,.022,cool);
    }
    for(const x of [-1.754,.883])box(x,11.986,2.744,.069,23.862,.056,bronze);
    const trim=(s,t,ds,dt,h,width,mat)=>lbox(s,t,ds,dt,3.6+h,width,mat,{solid:false});
    // A two-stage guide line and washable skirting retain the glass rails.
    for(const [s,t,u,v]of [[32.091,-11.92,37.937,-11.92],[37.913,-11.95,37.913,11.54],
      [32.09,-11.912,32.09,-1.669],[32.09,-.103,32.09,2.154],[33.087,3.661,33.087,8.737],
      [32.087,8.765,32.087,11.545]]){
      const a=(s+u)*.5,b=(t+v)*.5,w=Math.abs(u-s),d=Math.abs(v-t);
      trim(a,b,w||.101,d||.101,.011,.108,iron);
      trim(a,b,w||.114,d||.114,.117,.027,bronze);
    }
    for(const [s,t,ds,dt]of [[36.648,-.011,.067,23.799],[35.188,12.998,3.038,.063],
      [37.937,16.55,4.703,.052],[39.908,14.53,.033,3.079]]){
      trim(s,t,ds,dt,.012,.008,bronze);
    }
    const portal=arcadeFrame(K,...P(38.082,14.5),3.6,F.N);
    for(const m of [-1,1]){
      portal.box(m*2.561,.056,.017,.217,.284,2.792,pale);
      portal.box(m*2.484,.218,.122,.023,.052,2.544,bronze);
      portal.box(m*2.458,.188,.149,.021,.068,2.454,warm);
    }
    portal.box(0,.038,2.533,5.385,.302,.291,pale);
    portal.box(0,.187,2.487,5.347,.046,.06,bronze);
    portal.box(0,.131,2.471,4.907,.047,.025,warm);
    portal.box(0,-1.145,2.638,4.38,2.12,.132,pale);
    for(const x of [-1.539,1.539])portal.box(x,-1.199,2.613,.141,1.887,.039,cool);
    const sign=(s,t,angle,w,text)=>{
      const bar=arcadeFrame(K,...P(s,t),3.6,angle);
      bar.box(0,0,2.181,w,.121,.376,dark);
      bar.box(0,0,2.163,w+.041,.137,.027,bronze);
      bar.sign(text,0,.071,2.376,w-.214,.192,'#ffebc1');
      for(const m of [-1,1])bar.disk(m*w*.387,0,2.555,.015,.297,iron,10);
    };
    sign(35.502,10.719,F.W,3.625,'↑  중층 식당가    엘리베이터');
    sign(35.116,4.417,F.E,3.005,'1F  중앙홀  →');
    sign(39.189,14.571,F.N,2.887,'1F  ·  1M  ·  2F');
  });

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
  // The customer's left partition at o'slo and the Starbucks side door
  // exist in their own stores. Join the stepped corners without closing
  // either cafe opening. Stop the two corridor cheeks at the store jamb.
  const gatePier={tex:'marble',color:0xd9d5cb,gloss:.39};
  for(const m of [-1,1]){
    lwall(-19.5,m*3.3,-7,m*3.3,0,3.35,{mat:gatePier,thick:.14});
    lwall(-7,m*3.3,-7,m*4.217,0,3.332,{mat:gatePier,thick:.116});
  }
  lwall(-7,-4.2,-5.5,-4.2,0,3.317,{mat:gatePier,thick:.15});
  lwall(-7,4.25,-6,4.25,0,3.317,{mat:gatePier,thick:.18});
  const gateCrown=RECT(-19.298,-3.238,-7,3.238),ante=RECT(-7,-4.132,0,4.178);
  K.hpoly(0x795c36,gateCrown,3.32,false);K.phys.addCeiling(gateCrown,3.32,{});
  K.hpoly(0xe9e5da,ante,3.32,false);K.phys.addCeiling(ante,3.32,{});

  // The low side passage skirts the south-west edge of the Sweet Garden well.
  slab(27,-12,38,2.2,0,{under:false,ceil:false});
  K.hpoly(0xe9e7e1,RECT(32,-5,38,2.2),3.18,false);K.phys.addCeiling(RECT(32,-5,38,2.2),3.18,{});
  K.hpoly(0xe9e7e1,RECT(32,-12,33,-5),3.46,false);K.phys.addCeiling(RECT(32,-12,33,-5),3.46,{});
  K.phys.addCeiling(RECT(33,-12,38,-5),3.225,{});
  // The 3 GATE leads to 1F; the separate central escalator reaches 2F.
  lsign(['백화점 1층 · 3 GATE','백화점 2층 · 중앙홀 에스컬레이터'],35,-1.7,1.8,3.6,.7,'N',{bg:null,fg:'#403f38'});
  lbox(35,-1.8,.65,2.7,0,3.15,{tex:'marble',color:0xd0c8b8});
  // The open shoulder from the bus hall to the House entrance is under
  // the hotel podium. Continue the interior exactly up to the skewed lobby
  // zone, not through it. No new outside entrance or point of interest.
  function southHallTurn(){
    const stone={tex:'marble',color:0xe5ddd1,gloss:.46},base={tex:'marble',color:0x5a5752,gloss:.31};
    const gold={color:0xaf8b5c,gloss:.53},champagne={color:0xd4b890,gloss:.42};
    const walnut={tex:'wood',color:0x73513c,gloss:.31},oak={tex:'wood',color:0x977456};
    const slate={color:0x333b36,gloss:.33},chalk=0xede6d9,brass=0x785a34;
    const warm={tex:'emit',color:0xffe8bc},white={tex:'emit',color:0xfff5df};
    const flat=(s,t,ds,dt,y,h,mat)=>lbox(s,t,ds,dt,y,h,mat,{solid:false});
    const q=points=>points.map(p=>P(...p));
    const arm=q([[38,-18],[45.747,-18],[45.723,2.277],[45.722,3.579],[43.577,3.579],
      [43.577,11.5],[38,11.5]]);
    const [x,z]=P(39.938,-14.749);
    K.zone({name:'센트럴시티 연결 통로',sub:'중앙홀 · JW 메리어트 호텔',floor:'1F',poly:arm,
      y0:0,y1:3.588,priority:8,shop:false,mapArrival:{x,z,yaw:R-PI/2}});
    const soffit=(poly,y,colour)=>{
      K.hpoly(colour,poly,y,false);
      K.phys.addCeiling(poly,y,{});
    };
    K.withSharedShell('jwmarriott',()=>{
      K.slab(arm,0,{mat:stone,under:false,ceil:false,edge:false});
      // Return the border to the existing bus-hall seam. The interior
      // ceiling has two datums to clear the hotel ramp and the 1M guard.
      slab(33,-32.712,37.8,-30,0,{mat:stone,under:false,ceil:false,edge:false});
      const flatTop=q([[33,-32.61],[41.687,-32.61],[41.687,11.5],[38,11.5],
        [38,-12],[32,-12],[32,-31],[33,-31]]);
      soffit(flatTop,6.376,chalk);
      soffit(q([[41.687,-32.605],[45.747,-32.605],[45.723,2.277],[45.722,3.579],
        [43.577,3.579],[43.577,11.5],[41.687,11.5]]),5.604,0xe6d9c9);
      flat(41.68,-10.548,.113,44.067,5.561,.846,walnut);
      flat(39.842,11.477,3.684,.084,6.354,.41,chalk);
      // Service side of the existing florist. Retain all three underlying
      // walls and door axes. Return the stone piers past the open corners.
      for(const [s,t,ds,dt] of [[38.086,-8.51,.052,7.154],[35.502,-12.084,5.214,.052],[35.564,-4.918,4.947,.052]]){
        flat(s,t,ds,dt,.039,3.291,stone);
        for(const [y,h,mat] of [[.033,.122,base],[.162,.017,gold],[2.674,.024,brass],[2.794,.04,warm],[3.165,.149,walnut]]){
          flat(s,t,ds+.032,dt+.032,y,h,mat);
        }
      }
      // Side of the overhanging mezzanine. This is its actual cut edge,
      // never a solid panel over the glass or a closure across an aisle.
      for(const [s,t,ds,dt] of [[38.065,-.251,.134,23.486],[35.021,-12.06,6.163,.13]]){
        flat(s,t,ds,dt,3.25,.287,stone);
        flat(s,t,ds+.027,dt+.027,3.492,.072,brass);
        flat(s,t,ds+.047,dt+.047,3.277,.029,warm);
        flat(s,t,ds+.068,dt+.068,3.558,.06,gold);
      }
      for(const [y,h,mat] of [[5.559,.067,brass],[5.648,.027,gold],[6.246,.087,brass],[6.339,.028,warm]]){
        flat(41.68,-10.548,.152,44.085,y,h,mat);
      }
    });
    // A skewed seam between the hotel's last polished panel (JW u=1.65)
    // and the straight plinth of the House facade. The existing lift
    // vestibule, wall and its level change stay completely untouched.
    K.withSharedShell('jwmarriott',()=>{
      const edge=s=>2.268997+.00117198*(s-45.723);
      const strip=(a,b,i,j,y,mat)=>K.hpoly(mat,q([[a,i(a)],[b,i(b)],[b,j(b)],[a,j(a)]]),y,true);
      for(const [a,b] of [[45.723,72.432],[82.31,99.514]]){
        strip(a,b,edge,()=>3.581,.018,stone);
        strip(a,b,s=>edge(s)+.016,s=>edge(s)+.085,.022,base);
        strip(a,b,s=>edge(s)+.114,s=>edge(s)+.146,.024,gold);
        strip(a,b,()=>3.266,()=>3.528,.026,base);
        strip(a,b,()=>3.227,()=>3.242,.028,champagne);
        const n=Math.round((b-a)/1.294),d=(b-a)/n;
        for(let i=1;i<n;i++){
          const s=a+i*d;
          strip(s-.004,s+.004,p=>edge(p)+.149,()=>3.211,.021,brass);
        }
      }
    });
    K.detail({name:'중앙홀 · 호텔 접속부 천장과 창가',floor:'1F',y0:0,y1:6.4,
      poly:RECT(31.87,-32.63,45.748,11.59),sharedWith:'jwmarriott'},()=>{
      // Suspended stepped ribs, a pale lens and the channel for the
      // recessed lighting. The higher row is visible from the first balcony.
      const panel=(a,b,c,d,y,lead)=>{
        const W=c-a,D=d-b,cx=(a+c)/2,cz=(b+d)/2;
        const trim=(offset,w,u,h,material)=>{
          for(const sign of [-1,1]){
            flat(cx,cz+sign*(D/2-offset-w/2),W-2*offset,w,y-u,h,material);
            flat(cx+sign*(W/2-offset-w/2),cz,w,D-2*(w+offset),y-u,h,material);
          }
        };
        trim(.001,.183,.197,.199,stone);trim(.184,.032,.145,.145,gold);
        trim(.217,.149,.111,.111,slate);trim(.237,.042,.118,.009,warm);
        if(lead){
          trim(.479,.037,.059,.056,brass);
          trim(.601,.017,.034,.034,champagne);
          for(let i=-1;i<=1;i++){
            const s=cx+i*.535;
            lcyl(s,cz,y-.128,.129,.121,slate,{solid:false,seg:20});
            lcyl(s,cz,y-.134,.102,.018,gold,{solid:false,seg:20});
            lcyl(s,cz,y-.139,.077,.011,white,{solid:false,seg:16});
          }
        }else{
          for(const offset of [-.401,-.315,-.226,.226,.315,.401]){
            flat(cx+offset,cz,.044,D-1.251,y-.056,.056,oak);
          }
          flat(cx,cz,.187,D-1.052,y-.064,.062,slate);
          flat(cx,cz,.062,D-1.205,y-.078,.021,warm);
        }
      };
      const run=(-12+32.546)/4;
      for(let i=0;i<4;i++){
        const start=-32.546+i*run;
        panel(33.08,start,37.397,start+run-.002,6.376,i%2===0);
        panel(37.399,start,41.555,start+run-.002,6.376,i%2===1);
        panel(41.791,start,45.68,start+run-.002,5.604,i%2===0);
      }
      for(let i=0;i<6;i++){
        const start=-12+i*23.498/6,end=start+23.498/6;
        panel(38.019,start,41.556,end-.002,6.376,i%2===0);
        if(i<4)panel(41.792,start,45.661,Math.min(end-.002,3.532),5.604,i%2===1);
      }
      for(let i=0;i<9;i++){
        flat(41.612,-30.154+4.83*i,.073,.082,5.593,.773,gold);
      }
      for(let i=0;i<24;i++){
        const t=3.691+i*.327;
        flat(42.651,t,1.743,.064,5.478,.127,walnut);
        if(i%4===0)flat(42.651,t,1.581,.041,5.465,.019,warm);
      }
      // Narrow luminous brackets support the top reveal facing the hotel.
      // Between this edge and the real upper corridor there is a true void.
      for(let i=0;i<=12;i++){
        const t=-11.924+i*1.936;
        flat(38.083,t,.192,.141,5.931,.502,walnut);
        flat(38.088,t,.339,.131,5.922,.055,gold);
      }
      flat(38.088,-.292,.241,23.411,6.093,.152,stone);
      flat(38.102,-.292,.296,23.411,6.031,.029,warm);
      // Paired stone flanks surround a shallow arrangement of folded
      // metal leaves. It is original decoration, not a second florist.
      const leaf=(t,y,a,L,w,colour)=>{
        const pt=(along,across,x)=>{const [px,pz]=P(38.141+x,t+along*Math.sin(a)+across*Math.cos(a));
          return[px,y+along*Math.cos(a)-across*Math.sin(a),pz];};
        const root=pt(0,0,.032),apex=pt(L,0,.036),rib=pt(L*.548,0,.121);
        for(const side of [-1,1]){
          const p=pt(L*.405,side*w,.059),e=pt(L*.741,side*w*.764,.033);
          face(colour,[root,p,rib,pt(L*.269,0,.081)],true);
          face(colour,[rib,p,e,apex],true);
        }
      };
      for(const t of [-11.696,-11.151,-5.842,-5.289]){
        flat(38.128,t,.08,.225,.183,2.491,walnut);
        flat(38.179,t,.041,.049,.207,2.43,gold);
      }
      flat(38.134,-8.499,.067,4.446,.362,2.141,brass);
      flat(38.184,-8.499,.061,4.373,.398,2.07,slate);
      for(let i=0;i<9;i++){
        const t=-10.387+i*.469;
        const y=.719+.187*Math.cos(i*.63),h=.667+.555*Math.abs(Math.sin(i*.747+.341));
        for(const along of [-1,0,1])
          leaf(t,y,along*.479,h*(along?.739:1),.118,along===1?gold:along?0x739283:champagne);
      }
      for(const [t,side] of [[-12.145,-1],[-4.854,1]]){
        for(let i=0;i<7;i++){
          const s=33.445+i*.677;
          flat(s,t,.04,.059,.187,2.477,brass);
          flat(s,t+side*.032,.068,.019,.891,1.735,champagne);
        }
        for(const s of [33.641,37.634]){
          flat(s,t+side*.057,.291,.083,.385,2.133,walnut);
          flat(s,t+side*.118,.082,.054,.715,1.423,warm);
        }
      }
      // Insets follow the lobby boundary without painting across the
      // House ramp, previous marble lift mat or restaurant openings.
      const line=(s,t,w,d,mat,y=.023)=>K.hpoly(mat,RECT(s-w/2,t-d/2,s+w/2,t+d/2),y,true);
      for(const [s,w,mat] of [[38.561,.095,base],[38.677,.072,gold],[38.771,.037,base],[42.101,.068,base],[42.231,.036,gold]]){
        line(s,-3.836,w,27.57,mat);
      }
      for(const [t,w,mat] of [[-17.921,.11,base],[-17.751,.047,gold],[-12.515,.047,gold],[-12.397,.069,base],[-4.544,.096,base],[-4.421,.032,gold],[2.366,.054,gold]]){
        line(42.227,t,6.877,w,mat,.025);
      }
      // Clear through route under the sign. These are existing destinations.
      for(const s of [38.971,41.171])flat(s,-15.907,.028,.028,3.426,2.952,brass);
      flat(40.071,-15.907,2.803,.113,2.972,.498,slate);
      flat(40.071,-15.908,2.841,.117,2.944,.036,gold);
      lsign('중앙홀   ↑    JW 메리어트   →',40.071,-15.971,3.205,2.687,.297,'W',
        {bg:null,fg:'#fff7e5',pxPerM:224});
      lsign('←   JW 메리어트    호남선   ↑',40.071,-15.838,3.205,2.687,.297,'E',
        {bg:null,fg:'#fff7e5',pxPerM:224});
    });
  }
  southHallTurn();
  // Main ceiling has no 5m slab over the central void.
  // The high central-flight heads pass through the central ceiling: leave
  // a narrow opening over both lanes and their upper approach.
  for(const q of [[0,-31,23.3,12],[23.3,-31,32,-1.4],[23.3,2.4,32,12]]){
    K.hpoly(0xf4f1ea,RECT(...q),6.42,false);K.phys.addCeiling(RECT(...q),6.42,{});
  }
  const plazaSoffit=RECT(3,-33,33,-31);
  K.hpoly(0xf4f1ea,plazaSoffit,6.42,false);K.phys.addCeiling(plazaSoffit,6.42,{});
  // Keep the public ceiling out of the shop interiors. The old
  // full-width rectangle bisected the signs at the front of the bays.
  const galleryCeiling=poly=>{
    K.hpoly(0x252724,poly,6.459,false);
    K.phys.addCeiling(poly,6.459,{});
  };
  for(const rect of [
    [-5,-29,0,-23.5],[-11,-23.5,0,-18.34],[-4.65,-18.34,0,-13.34],
    [-3.35,-13.34,0,-9.5],[-11,-13.34,-7.94,-9.5],[-5,-9.5,0,-4],
    [-11,-4,0,4],[-5,4,0,17],[-11,17,0,26],[0,12,38,17],
    [32,-12,38,12],[38,11.5,40.85,17.5],[40.85,11.5,43,13.45],[40.85,15.55,43,17.5]
  ]){const[a,b,c,d]=rect;galleryCeiling(RECT(a-.006,b-.006,c+.006,d+.006));}
  galleryCeiling([P(-19.6,storeEnd-3.2),P(-11,-3.2),P(-11,3.2),P(-19.6,storeEnd+3.2)]);
  // A continuous corner guard follows the surveyed *model* slab edge.
  // Column axes break the east spans; the broad, low middle reveal on
  // the north side follows the user's views above Gate 3. Profiles and
  // moulding sizes are inferred. Keep every crown under the 2F floor.
  function galleryArcade(){
    const stone={tex:'marble',color:0xeeeae1,gloss:.24};
    const ashlar=0xe9e6df,bead=0xf9f5ed,sand=0xd5c7ac,shade=0xb7ac9c;
    const bronze={color:0x8e7348,gloss:.53},gold={color:0xb29a6e,gloss:.49};
    const wood={tex:'wood',color:0x694d35,gloss:.52};
    const light={tex:'emit',color:0xffebcd};
    function front(edge,nodes,length,loc,corner){
      const {box,xyz}=edge;
      // One uninterrupted physics rail per edge. The loop ends no
      // longer leave a rectangular opening at the abutting corner.
      const [a,b]=loc(nodes[0]),[c,d]=loc(nodes.at(-1));
      K.phys.addWall(...P(a,b),...P(c,d),3.589,4.719,.021,'centralcity');
      const joints=nodes.length;
      for(let i=0;i<joints;i++){
        if(corner&&i===0)continue;
        const x=nodes[i];
        // Structural piers are shared between adjacent radial spans.
        box(x,0,3.599,.407,.489,2.797,stone,true);
        box(x,0,3.602,.477,.55,.122,sand);
        box(x,0,3.722,.439,.537,.109,bead);
        box(x,0,4.981,.469,.542,.048,sand);
        box(x,0,5.028,.506,.563,.094,stone);
        box(x,0,5.121,.532,.584,.036,bead);
        for(const sign of [-1,1]){
          box(x,sign*.251,3.839,.254,.016,1.107,ashlar);
          for(const side of [-1,1])box(x+side*.132,sign*.264,3.839,.017,.023,1.109,bead);
          box(x,sign*.267,3.835,.284,.017,.029,bead);
          box(x,sign*.267,4.927,.285,.016,.027,bead);
        }
      }
      const centre=(nodes[0]+nodes[joints-1])/2;
      // Dressed coping, under-balcony nosing and cove shadow.
      box(centre,-.015,3.57,length,.271,.088,stone);
      box(centre,.141,3.599,length,.071,.026,bronze);
      box(centre,0,6.386,length,.475,.062,sand);
      for(const m of [-1,1]){
        box(centre,m*.228,6.337,length,.081,.052,bead);
        box(centre,m*.202,6.302,length,.057,.034,shade);
      }
      function roll(lo,hi,sign,height,rad,steps){
        // Flat rolled bronze strip wrapping each half-loop with actual
        // front and back faces. The uprights are independent brass bars.
        const span=hi-lo,middle=(lo+hi)/2;
        const pos=(a,k)=>xyz(middle+(.5*span-k)*Math.cos(a),.007,
          height+sign*(rad-k)*Math.sin(a));
        for(let i=0;i<steps;i++){
          const x=i*PI/steps,y=(i+1)*PI/steps;
          face(gold,[pos(x,0),pos(y,0),pos(y,.017),pos(x,.017)],true);
        }
      }
      function bay(left,right){
        const mid=(left+right)*.5,span=right-left;
        const broad=span>6;
        const [p,q]=loc(mid),[x,z]=P(p,q),r=span*.5+.414;
        // Skip construction of small beads in unrelated streamed rooms.
        if(!K.areaMayKeep(x-r,z-r,x+r,z+r,3.44,6.49))return;
        const rx=span*.5-.209,spring=5.139;
        const ry=broad?.957:Math.min(1.018,rx*.708);
        const seg=broad?32:span<2.8?14:20;
        const arc=(i,dr,depth)=>{
          const theta=PI*i/seg;
          return xyz(mid+(rx+dr)*Math.cos(theta),depth,spring+(ry+dr)*Math.sin(theta));
        };
        const top=(v,y)=>[v[0],y,v[2]];
        for(let i=0;i<seg;i++){
          const n=i+1;
          // Intrados, parallel front/rear faces, raised outer keystone
          // trim. No filled plane across the walker's view.
          face(ashlar,[arc(i,0,-.164),arc(n,0,-.164),arc(n,0,.164),arc(i,0,.164)],true);
          for(const m of [-1,1]){
            const r=.165*m,j=.192*m;
            const a=arc(i,.139,r),b=arc(n,.139,r);
            face(stone,[a,b,top(b,6.392),top(a,6.392)],true);
            face(bead,[arc(i,0,r),arc(n,0,r),arc(n,.04,j),arc(i,.04,j)],true);
            face(i%2===0?ashlar:stone,
              [arc(i,.04,j),arc(n,.04,j),arc(n,.116,j),arc(i,.116,j)],true);
            face(sand,[arc(i,.116,j),arc(n,.116,j),b,a],true);
          }
        }
        const apex=spring+ry;
        for(const m of [-1,1]){
          box(mid,m*.198,apex-.014,broad?.239:.162,.086,.181,stone);
          box(mid,m*.207,apex+.166,broad?.253:.191,.094,.045,bead);
          box(mid,m*.246,apex+.037,.057,.015,.063,sand);
        }
        // Form a lip, continuous solid handrail, chased fillet and linked
        // looped bars at the dimensions of the actual opening.
        const opening=span-.421;
        box(mid,0,3.661,opening,.052,.058,bronze);
        box(mid,0,4.592,opening,.048,.031,bronze);
        box(mid,0,4.655,opening,.084,.044,gold);
        box(mid,0,4.697,opening,.109,.049,wood);
        box(mid,.039,4.684,opening,.024,.011,light);
        const n=Math.max(3,Math.round(opening/.302));
        for(let i=0;i<=n;i++){
          const a=mid-opening*.5+i*opening/n,b=a+opening/n;
          box(a,0,3.694,.023,.029,.962,gold);
          if(i%3===0)box(a,0,4.117,.051,.048,.082,bronze);
          if(i===n)continue;
          roll(a,b,1,3.692,.176,5);roll(a,b,-1,4.59,.16,5);
        }
      }
      for(let i=1;i<joints;i++)bay(nodes[i-1],nodes[i]);
    }
    front(arcadeFrame(K,...P(0,0),0,F.S),
      [-29,-25,-21,-17,-13,-9,-5.2,3,7.5,12],41,t=>[0,t],false);
    front(arcadeFrame(K,...P(0,12),0,F.W),
      [0,2,6.333,10.667,15,19.667,24.333,29,32],32,s=>[s,12],true);
  }
  galleryArcade();

  // The 3GATE name is read from the central hall before any of the shop
  // atlas pages load. Keep the opening free below the original fascia.
  function gatePortal(){
    const s=arcadeFrame(K,...P(0,0),0,F.S);
    const bronze={color:0x474336,gloss:.47},obsidian={color:0x171b1a,gloss:.44};
    const metal={color:0xa58d70,gloss:.61},gold={color:0xd2af72,gloss:.48};
    const frost={tex:'emit',color:0xe6f5ff},stone={tex:'marble',color:0xe2dcd1,gloss:.28};
    const dark={color:0x282925,gloss:.21},black={color:0x171714,gloss:.25};
    function cornice(f,x,span){
      f.box(x,-.054,3.127,span,.255,.442,stone);
      f.box(x,.069,3.114,span,.044,.074,bronze);
      f.box(x,.092,3.184,span,.048,.024,metal);
      f.box(x,.066,3.231,span-.112,.043,.197,black);
      for(let i=0;i<5;i++)f.box(x,.096,3.241+.041*i,span-.145,.048,.017,metal);
      f.box(x,.063,3.447,span,.077,.066,stone);
      f.box(x,.076,3.512,span,.084,.057,metal);
      const count=Math.floor(span/1.875);
      for(let j=1;j<count;j++)f.box(x-span*.5+span*j/count,.128,3.217,.042,.04,.234,bronze);
    }
    for(const [a,b]of[[-29,-4.2],[4.2,17]])cornice(s,(a+b)/2,b-a);
    cornice(arcadeFrame(K,...P(19,12),0,F.W),0,38);
    s.box(0,-.036,3.042,8.41,.321,.535,obsidian);
    s.box(0,.138,3.073,8.39,.061,.469,black);
    s.box(0,.16,3.067,8.423,.091,.025,metal);
    s.box(0,.171,3.534,8.423,.071,.032,bronze);
    s.box(0,.182,3.052,8.07,.036,.015,frost);
    s.box(0,.018,3.02,8.301,.23,.023,bronze);
    for(const n of [-1,1]){
      s.box(n*4.098,.091,.051,.136,.238,3.048,stone);
      s.box(n*4.021,.177,.039,.028,.114,3.007,bronze);
      s.box(n*4.054,.213,.137,.017,.041,2.841,metal);
      s.box(n*4.103,.166,.011,.201,.188,.165,bronze);
    }
    for(let i=0;i<9;i++){
      const t=-3.602+i*.898;
      s.disk(t,.034,2.998,.054,.029,black,10);
      s.disk(t,.034,2.991,.043,.014,frost,10);
    }
    // The red flower is built in relief using alternating facets, sized
    // for the black 1F header rather than a substituted font character.
    const vermilion={tex:'emit',color:0xd52a37},red={color:0x9d182b,gloss:.44};
    function petal(a,r,d){return s.xyz(-3.412+r*Math.cos(a),d,3.311+r*Math.sin(a));}
    for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4;
      for(const n of [-1,1])face(n<0?red:vermilion,[
        petal(a,.014,.195),petal(a+n*.321,.116,.186),
        petal(a+n*.221,.188,.192),petal(a,.163,.229)
      ],true);
    }
    hallLandmarkName('shinsegae','SHINSEGAE',.181,-.23,3.318,5.615,.458,'S');
    s.box(2.906,.187,3.18,.019,.017,.252,gold);
    hallLandmarkName('gate3','GATE 3',.192,3.414,3.317,.853,.261,'S');
    // Return face sits completely behind the original lintel beam.
    const reverse=arcadeFrame(K,...P(-.219,0),0,F.N);
    reverse.box(0,0,2.992,8.107,.115,.298,dark);
    reverse.box(0,.059,3.002,8.101,.033,.025,gold);
    reverse.sign('센트럴시티 중앙홀',0,.064,3.149,2.234,.157,'#f0ecde',{pxPerM:219});
  }
  gatePortal();

  // Public approach stairs and escalators must remain visible from the entrance.
  // Seven engaged and freestanding shafts. The first gallery piers share
  // their exact axes with the half columns: the stone detail must never
  // reappear behind the arched wall or intersect the rim of its walkway.
  const shaftPositions=[[2,-14.4],[2,11.7],[15,-11.5],[15,11.7],[29,-11.5],[29,11.7],[19,-27]];
  function hallOrder(){
    const white={color:0xf5f1e8,gloss:.22},stone={color:0xe6ded1,gloss:.22};
    const shadow={color:0xc8bfb2,gloss:.19},linen={color:0xeae4d8,gloss:.3};
    const bronze={color:0xb49867,gloss:.51},edge={color:0xf8f4ed,gloss:.38};
    const ashlar={tex:'marble',color:0xe7e0d4,gloss:.47},plinth={tex:'marble',color:0xc6bfb1,gloss:.52};
    const dim={tex:'marble',color:0x8a8072,gloss:.34},deco={solid:false};
    const frame=(s,t,u,v,y)=>{const [x,z]=P(s+u,t+v);return [x,y,z];};
    const turn=(a,r,tangent=0)=>[r*Math.cos(a)-tangent*Math.sin(a),r*Math.sin(a)+tangent*Math.cos(a)];
    const contact=K.material('ccShaftShade',new K.THREE.MeshBasicMaterial({
      transparent:true,opacity:.086,depthWrite:false,color:0x584633,side:K.THREE.DoubleSide
    }));
    function column(s,t){
      const engaged=t>11,span=engaged?PI:PI*2,origin=engaged?PI:0;
      // Preserve the earlier 20-sided support and the low, walkable .18 m
      // stone plinth. The carving is visual, never a forest of colliders.
      K.phys.addSurface(RECT(s-.65,t-.65,s+.65,t+.65),.18,{tag:'centralcity'});
      const [x,z]=P(s,t);
      for(const [radius,y0,y1] of [[.64,.18,.3],[.49,.3,5.22]]){
        const outline=Array.from({length:20},(_,i)=>[x+Math.cos(i*PI/10)*radius,z+Math.sin(i*PI/10)*radius]);
        K.phys.addPolyWalls(outline,y0,y1,.02,'centralcity');
      }
      // Back edge of the engaged order is against the arcade pier. The
      // projecting base returns to the shop wall only below its lintel.
      const square=(w,y,h,material,returnDepth=.034)=>{
        const end=engaged?returnDepth:w/2;
        lbox(s,t+(end-w/2)*.5,w,w/2+end,y,h,material,deco);
      };
      for(const rr of [.859,.798,.759]){
        const end=engaged?.293:rr;
        K.hpoly(contact,RECT(s-rr,t-rr,s+rr,t+end),.036+.008*rr,true);
      }
      square(1.282,.013,.087,dim,.351);
      square(1.297,.099,.026,bronze,.354);
      square(1.272,.125,.058,ashlar,.351);
      if(engaged){
        lbox(s,t+.155,.958,.327,.18,3.163,ashlar,deco);
        lbox(s,t+.024,.906,.079,3.342,1.543,stone,deco);
        for(const sign of [-1,1]){
          lbox(s+sign*.473,t+.135,.034,.244,.393,2.854,linen,deco);
        }
      }
      // Profile of the turned limestone base. A true torus, cavetto and
      // narrow fillets meet the lower extremity of each carved channel.
      const datum=(a,r,y,k=0)=>frame(s,t,...turn(a,r,k),y);
      const profile=(rows,n=engaged?24:48)=>{
        let old=null;
        for(const [y,r,mat] of rows){
          const ring=Array.from({length:n+1},(_,i)=>datum(origin+span*i/n,r,y));
          if(old)for(let j=0;j<n;j++)face(mat,[old[j],old[j+1],ring[j+1],ring[j]]);
          old=ring;
        }
      };
      profile([[.18,.642],[.216,.642,plinth],[.235,.62,ashlar],[.247,.589,white],
        [.284,.587,shadow],[.302,.594,edge],[.321,.617,stone],[.356,.621,linen],
        [.382,.612,white],[.413,.568,edge],[.424,.532,shadow],[.445,.514,linen],
        [.469,.514,bronze],[.475,.533,stone],[.497,.538,white],[.524,.503,edge],
        [.551,.499,stone]]);
      // Twenty-four concave flutes. Their flat fillets remain level with
      // the shaft. The lower and upper stops are segmental stone returns.
      const flutes=engaged?12:24;
      const levels=[[.548,.499,0],[.623,.493,1],[2.148,.488,1],[3.429,.465,1],
        [4.561,.448,1],[4.647,.451,0]];
      const curve=[[0,0],[.083,0],[.188,.63],[.337,.938],[.5,1],[.663,.938],[.813,.63],[.917,0],[1,0]];
      for(let j=0;j<flutes;j++){
        let prev=null;
        for(const [y,r,depth] of levels){
          const row=curve.map(([u,f])=>datum(origin+span*(j+u)/flutes,r-depth*f*.039,y));
          if(prev)for(let i=0;i<row.length-1;i++){
            const mat=i===0||i===7?edge:i===1||i===6?stone:i===3||i===4?linen:white;
            face(mat,[prev[i],prev[i+1],row[i+1],row[i]]);
          }
          prev=row;
        }
      }
      profile([[4.644,.451],[4.659,.481,white],[4.68,.486,edge],[4.698,.459,stone],
        [4.716,.459,bronze],[4.731,.495,stone],[4.771,.499,white],[4.794,.469,shadow],
        [4.941,.492,linen],[5.203,.548,stone],[5.293,.618,linen],[5.314,.627,edge]]);
      // Two staggered courses of folded acanthus. Every return wraps its
      // own projecting edge so that looking up reveals the carved underside.
      function sprig(a,width,baseY,h,r,proj){
        let old=null;
        const outline=[[0,.21,0],[.19,.77,.117],[.321,.596,.189],[.389,1,.287],
          [.523,.736,.309],[.601,.894,.472],[.749,.53,.552],[.91,.351,.711],[1,.214,.972],[.932,.125,1]];
        for(const [v,w,k] of outline){
          const radius=r+k*proj,point=(u,d)=>datum(a,radius+d,baseY+h*v,width*u*w);
          const row=[point(-1,-.016),point(-.19,.008),point(0,.018),point(.19,.008),point(1,-.016)];
          if(old)for(let i=0;i<4;i++)face(i===1||i===2?edge:stone,[old[i],old[i+1],row[i+1],row[i]],true);
          old=row;
        }
      }
      for(const [n,height,w,y,r,proj,off] of [[16,.292,.087,4.765,.466,.131,.5],[12,.369,.119,4.939,.482,.202,0]]){
        const count=engaged?n/2:n;
        for(let j=0;j<count;j++)sprig(origin+span*(j+(engaged?.5:off))/count,w,y,height,r,proj);
      }
      // Pairs of spiral volutes straddle the four corners of the abacus.
      // Spirals are short square-section carved ribbons, not spherical caps.
      function scroll(a,sign){
        const centre=.465*sign;
        const point=q=>{
          const r=.163*Math.exp(-q*.126),p=.636+q*.004;
          return [s+Math.cos(a)*p-Math.sin(a)*(centre+sign*r*Math.sin(q)),
            t+Math.sin(a)*p+Math.cos(a)*(centre+sign*r*Math.sin(q)),5.163+r*Math.cos(q)];
        };
        let last=point(0);
        for(let i=1;i<=16;i++){
          const next=point(i*.57);
          tube(last,next,.069-i*.0016,i%5===0?linen:edge);
          last=next;
        }
      }
      if(engaged){scroll(1.5*PI,-1);scroll(1.5*PI,1);scroll(0,-1);scroll(PI,1);}
      else for(let i=0;i<4;i++)for(const sign of [-1,1])scroll(i*PI/2,sign);
      for(const [r,y,h,mat] of [[1.303,5.301,.047,shadow],[1.361,5.348,.04,edge],
        [1.424,5.387,.111,ashlar],[1.442,5.492,.017,bronze],[1.472,5.509,.046,edge],
        [1.507,5.552,.061,linen],[1.484,5.612,.046,white]])square(r,y,h,mat);
      // The original cap stopped in space. These bearings meet the actual
      // beam, the side of the 1M cornice, or a circular coffer centre.
      if(t>11){
        square(1.082,5.655,.423,ashlar,.042);
        square(1.248,6.076,.084,stone,.069);
        square(1.283,6.157,.25,linen,.102);
      }else if(s===15){
        lbox(15.499,t,1.711,.604,5.651,.751,white,deco);
        lbox(15.47,t,1.604,.645,5.694,.056,stone,deco);
      }else if(s!==2){
        // Carry the final pair axially into the actual coffer. The
        // geometric centre of the surrounding medallion is offset, so
        // a sloping box joining those centres would read as a broken cap.
        profile([[5.656,.685],[5.68,.677,stone],[5.719,.611,edge],
          [5.753,.585,shadow],[5.808,.589,white],[5.827,.617,edge],
          [5.994,.617,ashlar],[6.033,.642,stone],[6.086,.714,white],
          [6.119,.733,edge],[6.161,.736,stone],[6.182,.667,shadow],
          [6.362,.667,white]],12);
      }
    }
    for(const v of shaftPositions)column(...v);
  }

  // The existing deep green circle and terracotta crescent keep their
  // measured-in-model radii. Cut each radial stone at the arcade edges:
  // the earlier 19 m rays continued through the cafe and under counters.
  function compassStone(){
    // Reproducible mineral fields. Veins branch at the fracture rather
    // than crossing the whole hall as identical diagonal strokes.
    const [cx,cz]=P(15,0);
    const matchPeriod=q=>Math.abs(q)/Math.max(1,Math.round(Math.abs(q)/3.141));
    const length=matchPeriod(cx*AX+cz*AZ),depth=matchPeriod(cx*AZ-cz*AX);
    K.texture('ccVerdeAntico',512,512,(g,w,h)=>{
      const rand=K.rand(971345);
      g.fillStyle='#25453c';g.fillRect(0,0,w,h);
      const patch=(x,y,r,c)=>{
        const f=g.createRadialGradient(x,y,1,x,y,r);
        f.addColorStop(0,c);f.addColorStop(1,'rgba(42,64,51,0)');
        g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);
      };
      for(let k=0;k<187;k++){
        patch(rand()*w,rand()*h,10+rand()*77,k%3?'rgba(103,128,110,.244)':'rgba(7,20,16,.473)');
      }
      for(let j=0;j<36;j++){
        const x=rand()*w,y=rand()*h,L=29+rand()*423,a=(rand()-.5)*.91+(j%4?-.399:1.41);
        const points=[[x,y]],n=6+Math.ceil(L/5);
        let X=x,Y=y,A=a;
        for(let k=0;k<n;k++){
          A=a+(A-a)*.66+(rand()-.5)*1.021;
          X+=Math.cos(A)*L/n;Y+=Math.sin(A)*L/n;
          points.push([X,Y]);
        }
        for(const [width,col] of [[7.3,'rgba(125,163,129,.094)'],[2.37,'rgba(160,176,145,.15)'],
          [.526+rand()*.71,j%4?'rgba(223,218,193,.29)':'rgba(11,37,28,.49)']]){
          g.lineWidth=width;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);
          for(const p of points)g.lineTo(...p);
          g.stroke();
        }
        for(let k=3;k<n;k+=11){
          const [x0,y0]=points[k],sign=rand()>.56?1:-1;
          g.lineWidth=.46+rand()*.44;g.strokeStyle='rgba(198,202,168,.36)';
          g.beginPath();g.moveTo(x0,y0);
          let px=x0,py=y0;
          for(let l=0;l<6;l++){
            const d=a+sign*(.29+rand()*.64);
            px+=Math.cos(d)*rand()*8;py+=Math.sin(d)*rand()*8;
            g.lineTo(px,py);
          }
          g.stroke();
        }
      }
      for(let j=0;j<3792;j++){
        g.fillStyle=j%4?'rgba(13,23,18,.16)':'rgba(235,220,185,.21)';
        g.fillRect(rand()*w,rand()*h,.41+rand()*1.46,.55+rand());
      }
      g.strokeStyle='rgba(21,36,27,.29)';g.lineWidth=.86;g.strokeRect(0,0,w,h);
    },[depth,length]);
    const verde={tex:'ccVerdeAntico',gloss:.123},quartz={tex:'ccQuietMarble',gloss:.47};
    const terra={tex:'ccQuietMarble',color:0xd7957f,gloss:.49};
    const rouge={tex:'ccQuietMarble',color:0xb6745e,gloss:.37};
    const bronze={color:0xab8652,gloss:.54},fine={color:0x353a32,gloss:.19};
    const grey={tex:'ccQuietMarble',color:0x5a655f,gloss:.39};
    const polar=(r,theta)=>[15+r*Math.cos(theta),r*Math.sin(theta)];
    const plate=(r0,r1,a,b,mat,y)=>floorFace([polar(r0,a),polar(r1,a),polar(r1,b),polar(r0,b)],mat,y);
    const cropPoly=points=>{
      let poly=points;
      for(const f of [([s])=>.125-s,([s])=>s-32.44,([s,t])=>-6.908-t,([s,t])=>t-6.911]){
        const next=[];
        for(let i=0;i<poly.length;i++){
          const a=poly[i],b=poly[(i+1)%poly.length],u=f(a),v=f(b);
          if(u<=0)next.push(a);
          if((u<=0)!==(v<=0)){
            const k=u/(u-v);next.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]);
          }
        }
        if(next.length<3)return null;
        poly=next;
      }
      return poly;
    };
    const ray=(points,mat,y)=>{const q=cropPoly(points);if(q)floorFace(q,mat,y);};
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      ray([polar(6.854,a),polar(18.714,a),polar(18.714,a+.032),polar(6.854,a+.032)],terra,.016);
      ray([polar(6.882,a+.033),polar(18.714,a+.033),polar(18.714,a+.036),polar(6.882,a+.036)],bronze,.019);
      if(i%2===0){
        ray([polar(7.117,a+.047),polar(12.392,a+.119),polar(8.297,a+.128)],grey,.021);
        ray([polar(8.341,a+.129),polar(12.379,a+.123),polar(8.65,a+.236)],terra,.022);
      }
    }
    // Stone edges are separated by an intentional 10 mm pale joint. The
    // long radial strips end on the two return bands, clear of the well.
    for(let j=0;j<27;j++){
      const s=1.736+j*1.08;
      for(const sign of [-1,1]){
        const a=sign>0?7.056:-11.89,b=sign>0?11.537:-7.019;
        const tile=(x,w,mat,y)=>floorFace([[s+x,a],[s+w+x,a],[s+2.02+w+x,b],[s+2.02+x,b]],mat,y);
        tile(.007,.431,j%7===2?rouge:terra,.016);
        tile(.458,.025,bronze,.019);
      }
    }
    for(const t of [-6.994,6.987]){
      floorFace([[1.62,t],[32.028,t],[32.028,t+.035],[1.62,t+.035]],bronze,.019);
    }
    const n=128;
    floorFace(Array.from({length:n},(_,i)=>polar(6.49,2*i*PI/n)),verde,.019,R);
    // Slab joints stop just short of the metal edge. They use the model
    // axes and therefore remain stable when viewed from the upper gallery.
    for(let i=-5;i<=5;i++){
      const offset=i*length/3,rad=Math.sqrt(6.379**2-offset**2);
      const q=[[offset-.004,-rad],[offset+.004,-rad],[offset+.004,rad],[offset-.004,rad]];
      floorFace(q.map(([u,v])=>[15+u,v]),fine,.021);
      const step=i*depth/3,d=Math.sqrt(6.379**2-step**2);
      floorFace([[15-d,step-.004],[15+d,step-.004],[15+d,step+.004],[15-d,step+.004]],fine,.021);
    }
    for(let i=0;i<n;i++){
      const a=-PI/2+2*i*PI/n,b=a+2*PI/n,half=i<n/2;
      if(half){
        plate(5.65,6.493,a,b,Math.floor(i/4)%4===1?rouge:terra,.027);
        plate(5.631,5.65,a,b,bronze,.029);
        if(i%4===0)plate(5.648,6.502,a,a+.0021,quartz,.029);
      }
      plate(6.459,6.515,a,b,bronze,.031);
      plate(6.515,6.739,a,b,quartz,.022);
      plate(6.739,6.789,a,b,grey,.021);
      plate(6.789,6.818,a,b,bronze,.022);
      if(i%8===0)plate(6.529,6.728,a,a+.011,bronze,.024);
    }
  }

  K.detail({name:'중앙홀 · 대리석과 아케이드',floor:'1F',y0:0,y1:9,poly:RECT(-11,-33,38,26)},()=>{
    compassStone();
    hallOrder();
    // Move both panels off the backs of the column axes. Each sign now
    // hangs below the soffit, with a return, a rear face and two stems.
    const header=(s,t,w,front,back,bg)=>{
      const black={color:0x202926,gloss:.2},metal={color:0xa39076,gloss:.44};
      const block=(u,v,y,ds,dt,h,mat)=>lbox(s+u,t+v,ds,dt,y,h,mat,{solid:false});
      for(const x of [-.361,.361]){
        const u=x*w,reach=12.119-t;
        block(u,0,3.06,.036,.035,.219,metal);
        block(u,.006,3.249,.075,.104,.068,black);
        block(u,reach/2,3.273,.053,reach+.044,.052,metal);
        block(u,reach-.011,3.306,.104,.111,.097,black);
        tube([s+u,t+.228,3.267],[s+u,t+reach-.114,3.063],.042,metal);
        block(u,reach-.078,3.025,.071,.113,.312,metal);
      }
      block(0,0,2.564,w+.038,.083,.519,black);
      block(0,-.001,2.552,w+.069,.104,.02,metal);
      for(const [m,text,dir] of [[-1,front,'W'],[1,back,'E']])
        lsign(text,s,t+m*.054,2.824,w,.452,dir,{bg:m<0?bg:'#3a4842',fg:'#fff',pxPerM:162});
    };
    header(3.029,10.724,5.051,'↑ 경부선 · 영동선   지하철 3·7·9호선','↑ 오픈 스테이지 · 호남선','#166f72');
    header(30.738,10.738,3.791,'파미에주차장   ↑','↑ 호남선 · 중앙홀','#282c2c');
    lsign('← 지하철 3·7·9호선 B1',32.3,8.7,1.12,3.3,.4,'N',{bg:'#1a526a',fg:'#fff'});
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
    // Hold small groups at the edges of the through routes instead
    // of a single procession through the two escalator approaches.
    const tripKit={K,frame:(s,t,yaw)=>arcadeFrame(K,...P(s,t),.034,yaw)};
    function guest(s,t,a,h,outfit,shirt,pants,browse=false){
      lperson(s,t,.033,{rotY:a,h,outfit,...(shirt?{shirt,pants}:{}),browse});
    }
    guest(2.74,-5.846,F.N-.279,1.687,'cardigan',0xb0896c,0x383639);
    guest(1.917,-6.462,F.S+.309,1.763,'knit',0x455968,0x343739);
    suitcase(tripKit,2.924,-5.398,F.S+.158,0x7e6955);
    guest(4.701,6.389,F.S+.23,1.645,'blouse');
    guest(5.653,6.901,F.N+.362,1.712,'shirt',0x748379,0x363c42);
    guest(13.327,-8.155,F.E-.669,1.787,'suit',0x464950,0x282d32);
    suitcase(tripKit,13.021,-7.786,F.E-.448,0x5e777e);
    guest(24.674,-9.108,F.S-.407,1.617,'stripe');
    guest(6.726,-17.223,F.W+.268,1.684,'knit',0x784e48,0x393830);
    // One guest studies the outer blossom racks. A second stands in
    // the back of the shop rather than on the narrow side of its case.
    guest(36.172,-7.157,F.S+.335,1.618,'cardigan',0x556354,0x44413b,true);
    guest(33.814,-9.817,F.S+.279,1.703,'blouse',0xd2b69c,0x50443e,true);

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
      const a=Math.max(.252,s-ds/2),b=t-dt/2,c=s+ds/2,d=Math.min(11.751,t+dt/2),[x,z,X,Z]=opening;
      if(c<=a||d<=b)return;
      const parts=X<=a||x>=c||Z<=b||z>=d?[[a,b,c,d]]:[
        [a,b,Math.min(c,x),d],[Math.max(a,X),b,c,d],
        [Math.max(a,x),b,Math.min(c,X),Math.min(d,z)],
        [Math.max(a,x),Math.max(b,Z),Math.min(c,X),d],
      ];
      for(const [q,v,Q,V] of parts)if(Q-q>.005&&V-v>.005)
        lbox((q+Q)/2,(v+V)/2,Q-q,V-v,y,h,mat,{solid:false});
    };
    const cofferDisc=(s,t,r,y,h,mat,opts)=>{
      const [a,b,c,d]=opening;
      if(s-r<.252||t+r>11.751||(s+r>a&&s-r<c&&t+r>b&&t-r<d))return;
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
  // Four continuously wrapped faces on each of the eight existing GLB
  // cabinets. The moving water is original; no exhibition media are bundled.
  // One elapsed-time uniform drives every pier. The floor samples the
  // correct face with a mirrored ray, without a second camera or render target.
  function stagePanels(){
    const [cx,cz]=P(18.25,-21.5),T=K.THREE;
    const time={value:0},dim={value:1},axis={value:new T.Vector2(AX,AZ)};
    const frozen=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    K.onNight?.(night=>{dim.value=night?.73:1;});
    if(!frozen)K.onFrame((dt,_t,p)=>{
      if(!p||Math.abs(p.y)>11||Math.abs(cx-p.x)>58||Math.abs(cz-p.z)>58)return;
      time.value+=Math.min(.09,Math.max(0,dt));
    });
    const art=`
      varying vec2 ccUV;
      varying vec3 ccSight;
      uniform float ccEpoch, ccDim;
      uniform vec2 ccAxis;
      vec3 ccRibbon(vec2 st,float rough){
        float a=st.x*6.2831853, y=st.y, t=ccEpoch*.128;
        float lobe=.196*sin(a+t)+.047*sin(a*3.-2.31*t);
        float wave=.512+lobe+.097*sin(a*2.-t+.583);
        float mist=y-wave;
        float field=1./(1.+24.*mist*mist);
        vec3 ink=mix(vec3(.002,.009,.033),vec3(.011,.127,.245),field);
        ink+=vec3(.003,.022,.056)*(.5+.5*cos(a*3.+y*12.-t*1.4));
        float h=y-.216-.148*cos(a-1.36*t)-.149*sin(2.*a-t+.13);
        float wing=.07+.025*cos(a*3.+2.*t)+rough*.084;
        float curl=h+.026*sin(a*4.+y*9.+t);
        float layer=1.-smoothstep(.0,wing,abs(curl));
        ink=mix(ink,vec3(.019,.279,.477),layer*.76);
        float spread=.133+.087*cos(a*2.+t*.52);
        float line=mist+.057*sin(a*2.+t+mist*8.);
        float fan=1.-smoothstep(.002,spread+rough*.067,abs(line));
        vec3 mint=mix(vec3(.022,.376,.62),vec3(.136,.753,.673),.48+.47*sin(a*2.+1.2*t));
        ink=mix(ink,mint,fan*.9);
        float d=abs(line-.055);
        float aa=max(.002,min(.022,fwidth(line)))+rough*.027;
        float thread=1.-smoothstep(.0,aa+.007,d);
        float filaments=.5+.5*cos(142.*line+3.*sin(a*4.+t));
        ink+=vec3(.01,.057,.069)*filaments*fan*(1.-rough);
        ink=mix(ink,vec3(.69,.91,.86),thread*.69);
        float drift=y-.736-.088*sin(a*2.+2.+t*1.6)-.103*cos(a-t*.68);
        float shine=1.-smoothstep(.0,.071+rough*.041,abs(drift));
        float glint=1.-smoothstep(.0,.004+aa,abs(drift+.003));
        ink+=vec3(.238,.093,.018)*shine*shine;
        ink=mix(ink,vec3(.97,.649,.286),glint*.88);
        return ink*ccDim;
      }
    `;
    const surface=`
      vec3 artColor=ccRibbon(ccUV,0.);
      // Fade the fine LED subdivisions before their projected size drops below one pixel.
      vec2 grid=vec2(ccUV.x*864.,ccUV.y*486.);
      vec2 pixel=abs(fract(grid)-.5);
      float visible=1.-smoothstep(.12,.41,max(fwidth(grid.x),fwidth(grid.y)));
      float gap=smoothstep(.36,.49,max(pixel.x,pixel.y));
      diffuseColor.rgb=artColor*(1.-.19*visible*gap);
    `;
    const reflection=`
      float pole=floor(ccUV.x);
      vec2 pt=vec2((fract(ccUV.x)-.5)*6.,(ccUV.y-.5)*6.);
      vec2 d=-vec2(dot(ccSight.xz,ccAxis),dot(ccSight.xz,vec2(ccAxis.y,-ccAxis.x)));
      d=mix(d,vec2(.0001),lessThan(abs(d),vec2(.0001)));
      vec2 lo=(vec2(-.81)-pt)/d,hi=(vec2(.81)-pt)/d;
      vec2 edge=min(lo,hi),back=max(lo,hi);
      float k=max(edge.x,edge.y);
      float y=k*ccSight.y+.043;
      if(k<=.0||k>min(back.x,back.y)||y<.64||y>4.62)discard;
      vec2 hit=pt+d*k;
      float facet=edge.x>edge.y?(hit.x>0.?2.43+hit.y:5.67-hit.y):
        (hit.y>0.?4.05-hit.x:.81+hit.x);
      float ridge=1.-smoothstep(.699,.825,min(abs(hit.x),abs(hit.y)));
      float mask=smoothstep(.64,.98,y)*(1.-smoothstep(4.13,4.62,y));
      float falloff=1.-smoothstep(.864,2.93,max(abs(pt.x),abs(pt.y)));
      vec3 glow=ccRibbon(vec2(facet/6.48+pole*.113,clamp((y-.76)/3.68,0.,1.)),1.);
      diffuseColor.rgb=glow*1.32+vec3(.042,.091,.099);
      diffuseColor.a=(.087+.087*ridge)*falloff*mask;
    `;
    function make(mirror){
      const mat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:mirror,
        depthWrite:!mirror,polygonOffset:mirror,polygonOffsetFactor:mirror?-1:0,polygonOffsetUnits:mirror?-1:0});
      mat.name=mirror?'오픈 스테이지 · 미디어월 대리석 반사':'오픈 스테이지 · 파동';
      mat.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{ccEpoch:time,ccDim:dim,ccAxis:axis});
        shader.vertexShader=shader.vertexShader.replace('#include <common>',
          '#include <common>\nvarying vec2 ccUV; varying vec3 ccSight;')
          .replace('#include <project_vertex>',
            '#include <project_vertex>\nccUV=uv; ccSight=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+art)
          .replace('#include <map_fragment>',mirror?reflection:surface);
      };
      mat.customProgramCacheKey=()=>mirror?'cc-stage-floor-1':'cc-stage-water-1';
      return K.material(mirror?'ccOpenReflection':'ccOpenWater',mat);
    }
    const screen=make(false),floor=make(true);
    const centers=[];
    const black={color:0x191a20,gloss:.24},rim={color:0x494c4e,gloss:.53};
    const steel={color:0x919ba2,gloss:.58},stone={tex:'marble',color:0xccc9c4,gloss:.28};
    const lens={tex:'emit',color:0xd1e1df};
    for(const s of[5.5,14.5,23.5,31])for(const t of[-16,-27]){
      const index=centers.length,phase=index*.113;
      centers.push([t+21.5,0,s-18.25]);
      // The authored black sill, upper cabinet and reduced white shaft
      // remain the Blender mesh. Seal only the two edges and the return.
      lbox(s,t,1.6,1.6,0,6.2,0x222227,{skip:['top','bottom','n','s','e','w']});
      const pts=RECT(s-.81,t-.81,s+.81,t+.81);
      for(let k=0;k<4;k++){
        const a=pts[k],b=pts[(k+1)%4],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
        const u=k/4+phase;
        K.quad(screen,[[a[0],.76,a[1]],[b[0],.76,b[1]],[b[0],4.44,b[1]],[a[0],4.44,a[1]]],
          [-dz/length,0,dx/length],[[u,0],[u+.25,0],[u+.25,1],[u,1]]);
        const f=arcadeFrame(K,(a[0]+b[0])*.5,(a[1]+b[1])*.5,0,Math.atan2(-dz,dx));
        for(const y of [.739,4.439]){
          f.box(0,.004,y,1.628,.027,.022,black);
          f.box(0,.012,y+.004,1.604,.023,.007,rim);
        }
        f.box(-.806,.001,.757,.009,.014,3.689,black);
        f.box(0,.002,.088,1.593,.048,.023,rim);
        f.box(0,-.199,5.318,1.204,.089,.078,stone);
        f.box(0,-.193,5.298,1.229,.119,.032,steel);
        f.box(0,-.205,5.271,1.244,.144,.031,black);
        for(const u of [-.525,.525]){
          f.box(u,.008,4.551,.032,.02,.527,black);
          f.box(u,.008,4.559,.014,.022,.511,rim);
        }
        for(let n=0;n<5;n++)f.box(0,.003,4.832+n*.037,.924,.024,.016,black);
        if((k+index)%4===0){
          f.box(0,.007,.14,1.044,.033,.461,black);
          f.box(0,.024,.162,1.011,.016,.415,0x303037);
          f.box(-.381,.039,.297,.091,.023,.028,rim);
          f.disk(.411,.035,.515,.013,.016,lens,7);
        }
        if(lexusShow)f.sign('LEXUS LOUNGE',0,.018,1.267,1.262,.145,'#f5f7f3');
      }
      // The eight non-overlapping 5.88 m patches see only their own cabinet.
      const surface=RECT(s-2.94,t-2.94,s+2.94,t+2.94).map(([x,z])=>[x,.042,z]);
      K.quad(floor,surface,[0,1,0],[[index+.01,.01],[index+.99,.01],[index+.99,.99],[index+.01,.99]]);
    }
    placeStageMedia(K,cx,cz,R,centers);
  }
  K.detail({name:'오픈 스테이지 · LED 기둥',floor:'1F',y0:0,y1:6.5,poly:RECT(3,-32,33,-13)},stagePanels);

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
    // Match the cushion centres from open-stage-lounge/build.py. Local x
    // runs along the row, while positive z faces the south table.
    const white={color:0xe5ded2,gloss:.37},amber={color:0xa47f54,gloss:.4};
    const leather={tex:'wood',color:0x8a6045,gloss:.34},ink={color:0x242729,gloss:.43};
    const contact=K.material('ccStageContact',new K.THREE.MeshBasicMaterial({
      color:0x554e43,transparent:true,opacity:.113,depthWrite:false,side:K.THREE.DoubleSide
    }));
    const body=arcadeFrame(K,loungeX,loungeZ,0,R-PI/2);
    const shade=(u,v,w,d,h)=>{
      const a=w*.5,b=d*.5;
      const turn=(p,q)=>body.xyz(u+p,v+q,h);
      K.quad(contact,[turn(-a,-b),turn(-a,b),turn(a,b),turn(a,-b)],[0,1,0]);
    };
    for(const m of [-1,1]){
      const ss=54.8,tt=20.45-m*2.05,tableT=20.45-m*.95;
      // The actual upholstered top is .501 m. At .43 the player could
      // climb over the sofa and walk through the seated readers.
      lbox(ss,tt,2.722,.881,.104,.397,0xefeee7,collider);
      lbox(ss,tableT,1.301,.716,.477,.064,0xf2efe6,collider);
      shade(0,m*2.046,2.789,.956,.037);
      shade(0,m*2.061,2.586,.853,.039);
      shade(0,m*.951,1.298,.696,.036);
      for(const u of [-.521,.521])shade(u,m*.951,.11,.607,.038);
      for(const u of [-1.084,1.084])for(const v of [-.292,.292])
        shade(u,m*2.048+v,.166,.152,.04);
    }
    lperson(54.016,18.516,.034,{sit:true,rotY:F.E-.138,h:1.682,
      outfit:'knit',shirt:0x8a6c55,pants:0x424143});
    lperson(55.574,22.416,.035,{sit:true,rotY:F.W-.192,h:1.726,
      outfit:'shirt',shirt:0x546b67,pants:0x343638});
    // Small objects go beside the two cups already modeled on the GLB.
    // Folded shopping guide, paper sleeve, thin card and a zip wallet.
    const b=arcadeFrame(K,...outer.P(8.528,-19.027),.549,R-PI/2+.189);
    b.box(0,0,.001,.218,.272,.012,white);
    b.box(-.056,0,.014,.108,.275,.005,0x2c5457);
    b.box(.058,0,.015,.102,.273,.004,0xf5ebd9);
    for(let i=0;i<8;i++)b.box(.059,-.101+i*.022,.021,.076-.009*(i%3),.004,.002,i%3?ink:amber);
    b.box(-.056,-.042,.021,.071,.067,.003,amber);
    b.box(-.056,-.042,.022,.054,.049,.003,0x334443);
    const wallet=arcadeFrame(K,...outer.P(8.506,-16.927),.545,R-PI/2-.157);
    wallet.box(0,0,.003,.175,.103,.022,ink);
    wallet.box(0,0,.017,.178,.104,.009,leather);
    wallet.box(-.062,.003,.026,.014,.111,.004,amber);
    wallet.box(.183,.032,.003,.094,.058,.003,0xcfc7b7);
    wallet.box(.185,.036,.006,.076,.009,.003,0x434b57);
    // A soft bag on the unoccupied cushion and a shorter coordinated
    // bag on the opposite outer edge keep the public aisle free.
    const satchel=arcadeFrame(K,...outer.P(9.573,-20.098),.491,R+.09);
    satchel.box(0,0,.009,.222,.341,.287,leather);
    satchel.box(-.104,0,.044,.04,.305,.222,0x60452d);
    for(const n of [-1,1]){
      satchel.box(n*.069,-.167,.037,.019,.029,.281,ink);
      for(const m of [-1,1])satchel.disk(n*.065,m*.099,.284,.009,.117,amber,6);
      satchel.box(n*.065,0,.388,.021,.207,.023,ink);
    }
    const parcel=arcadeFrame(K,...outer.P(8.027,-16.046),.482,R-.072);
    parcel.box(0,0,.014,.239,.306,.064,0xa9a38e);
    parcel.box(0,0,.078,.244,.314,.022,0xc8b899);
    parcel.box(-.063,0,.1,.026,.318,.003,0x536551);
    parcel.box(0,.053,.1,.245,.021,.004,0x536551);

    });
    K.detail({name:'오픈 스테이지 · 미디어월 관람객',floor:'1F',y0:0,y1:2.4,poly:RECT(51,8,78,24)},()=>{
      const positions=[
        [59.202,22.916,F.S-.672,1.743,'shirt',0x6d7e84,0x373f43],
        [59.213,21.929,F.E-.387,1.616,'cardigan',0xd5b382,0x66574c],
        [68.348,10.618,F.S+.286,1.736,'knit',0x555548,0x3f3d38],
        [76.161,19.222,F.E+.166,1.657,'blouse',0x8f5753,0x4b4145],
        [76.989,19.417,F.N-.484,1.707,'shirt',0xb09e89,0x374650]
      ];
      for(const [s,t,a,h,outfit,shirt,pants]of positions)
        lperson(s,t,.029,{h,rotY:a,outfit,shirt,pants,browse:false});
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
    // The dark gallery ceiling and the line of white service panels
    // are below the 2F slab. The inspection panels face the corridor.
    const black={color:0x272a2c,gloss:.27},steel={color:0x555b58,gloss:.36};
    const strip={tex:'emit',color:0xfff0cf},diffuser={tex:'emit',color:0xf2f1ea};
    const brass={color:0xab936e,gloss:.51},mesh={color:0x3b3e3e,gloss:.26};
    function canopy(s,t,rot,len,depth){
      const f=arcadeFrame(K,...P(s,t),3.6,rot);
      const {box,disk}=f;
      const n=Math.max(2,Math.round(len/1.38)),step=len/n;
      const run=len/2,spine=depth*.585;
      for(const z of [1.197,spine,depth-.426])box(run,z,2.628,len,.067,.183,black);
      for(const z of [.628,1.183])box(run,z,2.648,len,.037,.037,brass);
      box(run,spine-.333,2.682,len,.256,.147,mesh);
      box(run,spine-.34,2.652,len,.172,.039,steel);
      box(run,depth-1.141,2.738,len,.074,.081,steel);
      for(const m of [0,1])box(run,depth-.856+m*.104,2.766,len,.05,.042,0x58493a);
      for(let i=0;i<n;i++){
        const x=(i+.5)*step,k=i*step;
        box(x,.914,2.656,step-.054,.568,.11,black);
        box(x,.914,2.64,step-.108,.507,.022,i%4===0?0xdedfd8:diffuser);
        box(k+.032,depth/2+.391,2.602,.064,depth-.887,.094,black);
        box(k+.032,depth/2+.391,2.58,.102,depth-.899,.029,steel);
        for(const z of [1.181,spine,depth-.425]){
          box(k+.03,z,2.692,.026,.032,.166,steel);
          box(k+.03,z,2.547,.124,.102,.032,black);
        }
        if(i%2===0){
          box(x,spine,2.594,.472,.088,.051,black);
          for(const m of [-1,1]){
            disk(x+m*.171,spine,2.45,.061,.152,black,10);
            disk(x+m*.171,spine,2.441,.048,.019,strip,10);
          }
        }
        if(i%4===3){
          box(x,depth-.697,2.686,step-.314,.394,.06,black);
          for(let j=0;j<6;j++)box(x,depth-.827+j*.053,2.657,step-.366,.021,.039,steel);
        }
      }
    }
    canopy(-5,-29,F.S,15.66,5);
    canopy(-3.35,-13.34,F.S,3.84,3.35);
    canopy(-5,-9.5,F.S,26.5,5);
    canopy(0,17,F.W,38,5);
    // Short secondary spans follow the branching side passages.
    function lateral(s,t,rot,span,width){
      const f=arcadeFrame(K,...P(s,t),3.6,rot),n=Math.ceil(span/1.4);
      for(const m of [-1,1]){
        f.box(m*(width*.5-.453),span*.5,2.646,.148,span,.113,mesh);
        f.box(m*(width*.5-.453),span*.5,2.631,.052,span-.146,.021,strip);
      }
      for(let i=0;i<n;i++){
        const z=span*(i+.5)/n;
        f.box(0,z,2.708,width,.076,.13,black);
        if(i%2===1){
          f.disk(0,z,2.619,.096,.093,steel,12);
          f.disk(0,z,2.602,.071,.021,diffuser,12);
        }
      }
    }
    lateral(-11,-20.92,F.S,6,5.08);
    lateral(-11,-11.422,F.S,3,3.7);
    lateral(-11,0,F.S,6,7.94);
    lateral(-11,21.5,F.S,10.975,8.87);
    const bearing=R-Math.atan2(storeEnd,8.6),run=Math.hypot(8.6,storeEnd);
    lateral(-19.6,storeEnd,bearing,run,5.577);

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
    // Keep the gallery spawn, lift approach and all ten door axes
    // clear. Two patrons wait on the existing timber seats.
    for(const [s,t,angle,h,shirt,sit] of [
      [-.936,6.452,F.N+.041,1.671,0x77675a,true],
      [-.942,-11.511,F.N-.119,1.727,0x39525c,true],
      [9.028,12.829,F.W-.168,1.746,0x8a7768,false],
      [25.944,12.736,F.W+.373,1.598,0x535d54,false]
    ])lperson(s,t,3.6,{rotY:angle,h,shirt,sit});
  });
  // High-contrast palmettes in shallow glazed vitrines. The walks identify
  // the marble edging and advertising zones, but not current campaigns.
  // These non-branded brass reliefs are a modeled, reversible infill.
  K.detail({name:'3게이트 · 금빛 천장과 안내',floor:'1F',y0:0,y1:3.4,poly:RECT(-19.5,-4.2,0,4.2),sharedWith:'shinsegae'},()=>{
    const dark={color:0x232725,gloss:.32},slate={tex:'marble',color:0x505858,gloss:.39};
    const stone={tex:'marble',color:0xe4ddcd,gloss:.41},seal={color:0x1a1e1b,gloss:.2};
    const gold={color:0xc49757,gloss:.52},champ={color:0xdabc8e,gloss:.41};
    const gilt={color:0x82643a,gloss:.42},blackened={color:0x453c2e,gloss:.36};
    const amber={tex:'emit',color:0xffddb1},opal={tex:'emit',color:0xfff1d7},cool={tex:'emit',color:0xc9e6e6};
    const jade={color:0x214842,gloss:.27},ink={color:0x273940,gloss:.26},lacquer={color:0x744437,gloss:.31};
    const trim=(s,t,ds,dt,y,h,mat)=>lbox(s,t,ds,dt,y,h,mat,{solid:false});
    const roof=arcadeFrame(K,...P(-19.227,0),0,F.S);
    // Laminated brass ceiling panels and dark, slotted returns.
    for(let i=0;i<10;i++){
      const d=.609+i*1.218;
      for(let j=-2;j<=2;j++){
        roof.box(j*1.081,d,3.243,1.068,1.202,.054,(i+j)%3?champ:gold);
        roof.box(j*1.081,d-.598,3.223,1.072,.034,.033,gilt);
        if(Math.abs(j)===2&&i%2===0){
          roof.disk(j*1.081,d,3.206,.086,.048,blackened,12);
          roof.disk(j*1.081,d,3.197,.062,.018,opal,12);
        }
      }
      for(const m of [-1,1])roof.box(m*3.023,d,3.054,.423,1.204,.214,gilt);
    }
    for(const m of [-1,1]){
      roof.box(m*2.755,6.103,3.229,.113,12.168,.071,dark);
      roof.box(m*2.754,6.103,3.19,.086,12.166,.063,amber);
      roof.box(m*2.842,6.103,3.068,.034,12.161,.11,champ);
      roof.box(m*3.009,6.103,3.036,.186,12.177,.023,dark);
      for(let i=-1;i<=1;i++)roof.box(m*3.009+i*.051,6.103,3.026,.021,12.177,.019,blackened);
      for(const u of [.538,1.618])roof.box(m*u,6.103,3.223,.032,12.164,.045,gilt);
      for(const [u,h,w,c]of [[2.806,.033,.142,dark],[2.687,.034,.023,champ],[2.558,.034,.041,slate]]){
        roof.box(m*u,6.109,h,w,11.844,.008,c);
      }
    }
    for(const v of [.227,12.001]){
      roof.box(0,v,.033,5.757,.142,.008,dark);
      roof.box(0,v+(v<1?.112:-.112),.034,5.347,.021,.009,gold);
      roof.box(0,v,3.085,6.331,.17,.154,blackened);
      roof.box(0,v,3.073,5.48,.059,.014,opal);
    }
    // Six framed bays alternate a brass openwork screen with a calm
    // stone field. The louvred pilasters have real lit reveals.
    function display(f,x,k,m){
      const {box,xyz}=f,selected=(k+(m>0?1:0))%3;
      const ground=[jade,ink,lacquer][selected];
      box(x,.019,.246,1.794,.05,2.512,blackened);
      box(x,.044,.291,1.701,.02,2.407,ground);
      for(const side of [-1,1]){
        box(x+side*.826,.057,.276,.042,.051,2.423,champ);
        box(x+side*.866,.058,.281,.019,.027,2.434,gilt);
        box(x+side*.794,.077,.317,.014,.018,2.347,amber);
        box(x,.054,1.483+side*1.207,1.741,.057,.035,gold);
      }
      const v=.058,z=1.509,u=x+.141*m*(selected-1);
      const point=(a,b,c,p)=>xyz(u+Math.cos(a)*b,v+p,z+Math.sin(a)*c);
      for(let i=0;i<36;i++){
        const a=2*PI*i/36,b=2*PI*(i+1)/36;
        const q=1+.04*Math.cos(a*6);
        const ray=(lambda,r,deep)=>point(lambda,.513*r,.746*r,deep);
        face(champ,[ray(a,1,.003),ray(a,1.033,.007),ray(b,1.033,.007),ray(b,1,.003)],true);
        if(i%2||selected===0&&i%4!==0)continue;
        face(i%4?gilt:gold,[ray(a,.152,.018),ray(b,.534,.013),ray(a,.878*q,.008),ray(a+a-b,.54,.021)],true);
        face(champ,[ray(a,.152,.018),ray(a,.878*q,.008),ray(a+a-b,.54,.021),ray(a,.351,.027)],true);
      }
      for(const j of [-1,1]){
        box(x,.072,1.476+j*1.007,.839,.018,.021,champ);
        box(x,.074,1.476+j*.954,.385,.015,.009,champ);
      }
      box(x,.09,.299,1.582,.009,2.396,'glass');
      for(const side of [-1,1])for(const h of [.344,2.633])
        box(x+side*.749,.102,h,.062,.029,.027,metal);
    }
    const metal={color:0xb8b9af,gloss:.61};
    for(const m of [-1,1]){
      const f=arcadeFrame(K,...P(-13.15,3.224*m),0,m<0?F.E:F.W);
      for(let i=0;i<6;i++){
        const x=(i-2.5)*2.004;
        f.box(x,.011,.033,1.992,.022,3.005,stone);
        f.box(x,.027,.054,1.992,.034,.145,slate);
        f.box(x,.033,2.801,1.994,.033,.159,slate);
        if((i+(m<0?1:0))%2===0)display(f,x,i,m);
        else{
          for(let j=-1;j<=1;j++){
            f.box(x+j*.57,.026,.241,.564,.027,2.503,j===0?stone:slate);
            f.box(x+j*.57,.048,.275,.505,.019,2.386,j===0?slate:stone);
          }
          if(i===3||i===2){
            f.box(x,.064,1.347,1.401,.031,.286,blackened);
            f.sign('SHINSEGAE',x,.084,1.493,1.153,.133,'#f4e5c9',{pxPerM:217});
          }
        }
      }
      for(let i=-3;i<=3;i++){
        const x=i*2.004;
        f.box(x,.026,.019,.174,.086,2.995,gilt);
        f.box(x,.076,.069,.117,.027,2.899,champ);
        f.box(x,.092,.18,.03,.011,2.632,blackened);
        f.box(x,.098,.194,.014,.013,2.611,amber);
      }
    }
    const [x,z]=P(-18.118,0);
    K.floorText('SHINSEGAE',{x,z,y:.042,w:3.306,h:.561,rotY:R,fg:'#353a39'});

    // Antechamber before the Starbucks side entrance. Slate spandrels
    // frame the two dark glazing bays and the existing pet notice.
    const side=arcadeFrame(K,...P(-3.521,-4.121),0,F.E);
    for(let i=0;i<6;i++){
      const u=(i-2.5)*1.129;
      side.box(u,.006,.032,1.117,.018,3.204,stone);
      side.box(u,.027,.041,1.119,.022,.132,slate);
      side.box(u,.034,2.909,1.116,.031,.212,slate);
      side.box(u,.037,3.119,1.11,.025,.037,blackened);
    }
    for(const u of [-1.779,1.439]){
      side.box(u,.042,.248,2.411,.056,2.534,blackened);
      side.box(u,.069,.301,2.276,.031,2.424,slate);
      for(let j=-1;j<=1;j++){
        const x=u+.732*j;
        side.box(x,.088,.321,.706,.042,2.361,j?ink:jade);
        side.box(x,.118,.341,.677,.023,2.319,'glass');
        side.box(x,.138,.364,.033,.034,2.238,champ);
        side.box(x,.127,2.643,.672,.06,.021,opal);
      }
      for(const m of [-1,1]){
        side.box(u+m*1.142,.105,.289,.046,.119,2.451,gilt);
        side.box(u,.132,1.482+m*1.191,2.302,.061,.039,champ);
      }
    }
    side.box(-.112,.053,.813,.813,.079,1.314,dark);
    side.box(-.112,.102,.852,.733,.024,1.241,stone);
    side.sign('반려동물 출입 기준',-.112,.124,1.866,.612,.111,'#423a34',{pxPerM:316});
    side.sign(['매장별 출입 안내를','확인해 주세요'],-.112,.124,1.075,.562,.169,'#63554a',{pxPerM:343});
    for(const [u,h,w,d]of [[0,1.356,.192,.132],[-.091,1.417,.154,.116],[.086,1.417,.154,.116],
      [-.18,1.562,.074,.127],[-.067,1.635,.084,.156],[.062,1.635,.084,.156],[.184,1.562,.074,.127]]){
      side.box(u-.112,.131,h,w,.019,d,blackened);
    }
    const coffee=arcadeFrame(K,...P(-3.207,4.146),0,F.W);
    for(const n of [-1,1]){
      coffee.box(n*1.425,.041,.038,.094,.143,2.786,slate);
      coffee.box(n*1.378,.126,.137,.017,.036,2.649,champ);
      coffee.box(n*1.452,.107,.164,.018,.052,2.611,opal);
    }
    coffee.box(0,.036,2.942,2.961,.146,.086,champ);
    coffee.box(0,.047,3.051,2.968,.123,.018,cool);
    // Cold white edges change to gold at the stepped opening.
    for(const m of [-1,1]){
      trim(-3.541,3.248*m,6.727,.319,3.137,.162,slate);
      trim(-3.541,3.251*m,6.707,.205,3.127,.062,seal);
      trim(-3.541,3.248*m,6.677,.062,3.106,.031,cool);
      trim(-3.557,3.611*m,6.743,.033,3.227,.056,gilt);
      trim(-3.566,3.854*m,6.777,.114,.025,.012,slate);
      trim(-3.566,3.754*m,6.777,.033,.025,.013,champ);
      trim(-6.918,m*3.736,.092,.861,.038,3.231,slate);
      trim(-6.849,m*3.354,.068,.122,.041,3.219,champ);
      trim(-6.838,m*3.718,.039,.041,.214,2.704,opal);
    }
    for(let i=0;i<7;i++){
      const p=-6.411+i*.949;
      trim(p,0,.935,6.147,3.258,.041,stone);
      for(const t of [-1.91,1.91]){
        lcyl(p,t,3.224,.088,.042,blackened,{solid:false,seg:12});
        lcyl(p,t,3.213,.069,.02,opal,{solid:false,seg:12});
      }
    }
    trim(-6.945,0,.188,6.671,2.963,.341,blackened);
    trim(-6.816,0,.089,6.641,2.965,.042,champ);
    trim(-6.988,0,.078,5.977,2.951,.019,amber);
    trim(-6.855,0,.094,6.428,.034,.008,slate);
    trim(-6.782,0,.041,6.416,.034,.009,gold);
  });

  // Lift the old tiered placeholders into individual folded branches,
  // preserving the white pair near the glass doors and green hall tree.
  function gateTree(s,t,phase){
    const pale=s<0,boughs=pale?[0xd5d8c8,0xe9e7da,0xbfc6bf,0xf9f7ee]:[0x214e3a,0x2e6040,0x38654a,0x415f4a];
    const ornaments=pale?[0xb97e45,0xb2d0c8,0xb65642,0xdbc28a]:[0x94513c,0xc79543,0xc9bc96,0x9e3940];
    const shine={tex:'emit',color:0xffdda3},bronze={color:0xa7804d,gloss:.38};
    const [x,z]=P(s,t),parts=[];
    const point=(r,a,h)=>[x+r*Math.cos(a),h,z+r*Math.sin(a)];
    const stand=arcadeFrame(K,x,z,0,R);
    stand.disk(0,0,.023,.329,.241,{color:0x474236,gloss:.28});
    for(const h of [.035,.233])stand.disk(0,0,h,.343,.031,bronze,16);
    stand.disk(0,0,.248,.061,.299,0x503424,9);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      stand.disk(.325*Math.cos(a),.325*Math.sin(a),.066,.011,.161,bronze,6);
    }
    for(let j=0;j<12;j++){
      const h=.363+j*.159;
      const r=(.553-j*.0389)*(1-.033*(j%3));
      const n=18-Math.floor(j/2);
      const axis=k=>2*PI*k/n+phase+j*.713;
      for(let k=0;k<n;k++){
        const a=axis(k),q=r*(.906+.132*Math.sin(k*12.54+j*.755));
        const foot=point(q,a,h+.019*Math.cos(a*7));
        const root=point(q*.321,a,h+.271);
        const out=point(q*.806,a+.178,h+.123);
        const edge=point(q*.812,a-.17,h+.083);
        face(boughs[(k+j)%3],[root,out,foot,edge],true);
        if((k+j)%2===0){
          const fold=point(q*.613,a+.091,h+.171);
          face(boughs[(k+j)%3+1],[root,fold,point(q*1.042,a+.094,h+.016),point(q*.853,a-.041,h+.078)],true);
        }
        if((k+j*2)%5===0)parts.push([...point(q*1.022,a,h+.035),ornaments[(k*3+j)%4]]);
        if((k+j)%4===0){
          const [u,y,v]=point(q*1.064,a,h+.074);
          K.cyl({x:u,z:v,y,r:.015,h:.029,mat:shine,seg:6,solid:false});
        }
      }
    }
    K.stockEllipsoids('3게이트 장식 구슬',{rx:.041,ry:.044,rz:.041,seg:7,rings:5},parts);
    stand.disk(0,0,2.249,.016,.193,bronze,7);
    const pointTop=(a,r,v)=>stand.xyz(Math.sin(a)*r,v,2.453+Math.cos(a)*r);
    for(let i=0;i<8;i++){
      const a=i*PI*.25;
      face(i%2?shine:bronze,[pointTop(a-.372,.062,0),pointTop(a,.169,0),pointTop(a+.372,.062,0),pointTop(0,0,.047)],true);
    }
  }
  K.detail({name:'2026년 11월 · 3게이트 겨울 장식',floor:'1F',y0:0,y1:3.4,poly:RECT(-19,-3.2,-15.8,3.2),sharedWith:'shinsegae'},()=>{
    gateTree(-17,-2.45,.138);gateTree(-17,2.45,.75);
  });
  K.detail({name:'중앙홀 · 겨울 장식',floor:'1F',y0:0,y1:3.4,poly:RECT(34.97,-5.4,37,-3.52)},()=>{
    gateTree(36,-4.5,1.23);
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
function hosUpperR20(K,foodLevel,gateWine,facadeGround) {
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
  // The three-storey lounge is a single room. The two lower fascias are
  // built from the same rim path as the guards so the landings stay open.
  const copper={color:0xb58b57,gloss:.67},grain={tex:'ccHosHoney',color:0xe8d4b6,gloss:.32};
  const cove={tex:'emit',color:0xffdeb3},espresso={color:0x553321,gloss:.32};
  const reveal=0x302720;
  const trim=(...args)=>box(...args,{solid:false});
  function ledge(a,b,c,d){
    const length=Math.hypot(c-a,d-b),u=(c-a)/length,v=(d-b)/length;
    // Motion along this perimeter is clockwise in s,t. A positive inset
    // moves away from the edge toward the open court.
    const at=(p,f=0)=>[a+u*p-v*f,b+v*p+u*f];
    const part=(p,f,w,depth,y,h,mat)=>{
      const [s,t]=at(p,f);
      trim(s,t,u?w:depth,u?depth:w,y,h,mat);
    };
    const face=(p,f,w,y,h,mat)=>{
      const l=Q(...at(p-w/2,f)),r=Q(...at(p+w/2,f));
      K.quad(mat,[[l[0],y,l[1]],[r[0],y,r[1]],[r[0],y+h,r[1]],[l[0],y+h,l[1]]],
        [u*EX-v*AX,0,u*EZ-v*AZ]);
    };
    return {length,at,part,face};
  }
  function rimSegments(y,fn){
    fn(ledge(courtEnd,-6,courtEnd,6));
    fn(ledge(courtStart,6,courtStart,-6));
    for(const t of [-6,6]){
      const spans=y===YM&&t===6?[[courtStart,courtEnd]]:
        [[courtStart,upLane-.75],[upLane+.75,downLane-.75],[downLane+.75,courtEnd]];
      for(const [a,b] of spans)fn(t<0?ledge(a,t,b,t):ledge(b,t,a,t));
    }
  }
  function galleryGlass(edge,y){
    const {length:L,at,part}=edge;
    // Keep the real guard as one wall, independent of the removable
    // glazing panels. No added wall between a rider and a landing.
    wall(...at(0),...at(L),y,y+1.04,{mat:'glass',thick:.032});
    const pieces=Math.max(1,Math.round(L/1.224));
    part(L/2,0,L,.114,y,.097,espresso);
    part(L/2,0,L,.073,y+.097,.022,copper);
    part(L/2,0,L,.083,y+1.004,.035,copper);
    part(L/2,0,L,.112,y+1.039,.069,espresso);
    part(L/2,0,L,.081,y+1.108,.012,grain);
    for(let i=0;i<=pieces;i++){
      const p=.024+i*(L-.048)/pieces;
      part(p,0,.027,.054,y+.118,.892,copper);
      if(i===0||i===pieces||i%2===0){
        part(p,0,.067,.067,y+.106,.138,copper);
        part(p,0,.054,.067,y+.954,.059,copper);
      }
    }
  }
  // The deck edge below B1 is already closed by the slab and the
  // retaining wall. A short reveal spans just the remaining soffit gap.
  K.polyWalls(court,-.381,.003,{mat:reveal,thick:.079,solid:false});
  function balconyFace(edge,y){
    const {length:L,part,face}=edge;
    const bottom=y===Y1?-.422:y-.486,top=y-.059;
    const height=top-bottom,count=Math.max(1,Math.round(L/1.146)),pitch=L/count;
    part(L/2,.055,L,.051,bottom,height,espresso);
    part(L/2,.067,L,.125,bottom-.027,.045,copper);
    part(L/2,.077,L,.092,bottom+.019,.039,cove);
    part(L/2,.066,L,.098,top-.041,.085,copper);
    for(let i=0;i<count;i++){
      const p=pitch*(i+.5);
      part(p,.088,pitch-.027,.028,bottom+.067,height-.126,grain);
      part(p-pitch/2+.006,.099,.021,.052,bottom+.042,height-.076,espresso);
      if(pitch<.43)continue;
      if(y===Y1){
        part(p,.106,pitch-.092,.038,bottom+.091,.037,espresso);
        part(p,.132,pitch-.177,.021,bottom+.12,.018,cove);
        face(p,.108,pitch-.069,bottom+.14,height-.208,'ccHosUplight');
      }else face(p,.107,pitch-.05,bottom+.072,height-.144,'ccHosUplight');
    }
  }
  for(const y of [Y1,YM]){
    rimSegments(y,edge=>{balconyFace(edge,y);galleryGlass(edge,y);});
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
  // Recessed ceiling above the three-storey room. The bronze trim and
  // warm perimeter are tucked behind the lip of the coffer, with one
  // cut-out in the lower skin per recessed light.
  const frameRing=(inset,thick,y,h,mat)=>{
    const loop=d=>QR(courtStart+d,-6+d,courtEnd-d,6-d);
    K.prism(loop(inset),y,y+h,{mat,holes:[loop(inset+thick)],solid:false});
  };
  frameRing(-.31,.397,YM+3.079,.319,grain);
  frameRing(-.282,.392,YM+3.057,.036,copper);
  frameRing(.097,.044,YM+3.118,.072,cove);
  frameRing(.297,.104,YM+3.176,.217,espresso);
  // A 200 mm load-bearing slab closes the void at 7.9 m. Recess the
  // diffuser rings into a 78 mm lining, clear of the slab and of the
  // copper lip across the entire central field, not just at the sample.
  const courtSoffit=YM+3.4;
  frameRing(.382,.122,courtSoffit-.123,.047,copper);
  frameRing(.54,.034,courtSoffit-.089,.071,reveal);
  const recessed=[];
  for(let row=0;row<4;row++)for(let col=0;col<5;col++){
    const s=courtMiddle+(row-1.5)*3.011,t=(col-2)*2.338;
    const [x,z]=Q(s,t);
    const opening=r=>Array.from({length:14},(_,i)=>{
      const a=i*PI/7;
      return [x+r*Math.sin(a),z+r*Math.cos(a)];
    });
    recessed.push(opening(.155));
    K.prism(opening(.17),courtSoffit-.092,courtSoffit-.076,{mat:copper,holes:[opening(.134)],solid:false});
    K.prism(opening(.153),courtSoffit-.076,courtSoffit-.011,{mat:reveal,holes:[opening(.138)],solid:false});
    K.cyl({x,z,y:courtSoffit-.026,r:.14,h:.018,mat:0xa08a75,seg:14,solid:false});
    K.cyl({x,z,y:courtSoffit-.038,r:.089,h:.013,mat:{tex:'emit',color:0xffedcb},seg:14,solid:false});
  }
  const coffer=QR(courtStart+.493,-5.507,courtEnd-.493,5.507);
  K.prism(coffer,courtSoffit-.078,courtSoffit-.008,{mat:0xe8d8c0,holes:recessed,solid:false});
  for(const m of [-1,1]){
    trim(courtMiddle+m*3.011,0,.024,10.054,courtSoffit-.095,.018,0xc5aa89);
    for(const n of [-1,1]){
      const s=courtMiddle+3.011*m,t=3.423*n;
      trim(s,t,.135,2.328,courtSoffit-.107,.029,0x73583f);
      for(let i=0;i<5;i++)trim(s+.025*(i-2),t,.012,2.315,courtSoffit-.123,.018,0xd0b38c);
    }
  }

  function flightEdge(s,ya,yb,dir){
    // Cross-grain breaks and a recessed handrail light sit below the
    // moving kit. The kit owns the continuous handrail and return.
    for(const m of [-1,1]){
      for(const [d,h,mat]of [[.193,.064,copper],[.26,.025,cove],[.807,.055,espresso]]){
        tube([s+.606*m,6,ya-d],[s+.606*m,-6,yb-d],h,mat);
      }
      for(let i=0;i<10;i++){
        const v=(i+.5)/10,t=6-12*v,y=ya+(yb-ya)*v;
        trim(s+m*.598,t,.027,.025,y-.861,.806,espresso);
      }
    }
    for(const [t,y]of [[6.23,ya],[-6.23,yb]]){
      trim(s,t,1.17,.449,y+.003,.014,0x5d5146);
      trim(s,t,1.136,.411,y+.017,.012,0xbeb5a2);
      for(let i=-10;i<=10;i++)trim(s+i*.049,t,.008,.396,y+.029,.009,0x746e65);
      const pass=(t>0)===(dir==='up'),arrow=pass?0x2e8a70:0x8d4035;
      for(const m of [-1,1]){
        const q=s+m*.384;
        trim(q,t,.171,.235,y+.039,.008,arrow);
        if(pass){
          for(const j of [-1,1])K.hpoly({tex:'emit',color:0xb9f5dc},
            [[q,t-.076*Math.sign(t)],[q+j*.068,t+.014*Math.sign(t)],
             [q+j*.068,t+.068*Math.sign(t)],[q,t-.021*Math.sign(t)]].map(p=>Q(...p)),y+.048,true);
        }else trim(q,t,.134,.039,y+.047,.006,{tex:'emit',color:0xffdfc8});
      }
    }
  }
  K.zone({name:'하우스 오브 신세계',sub:'푸드홀 라운지 · 와인셀러',floor:'B1',
    poly:court,y0:foodLevel,y1:Y1,priority:11,streetAccess:false,shop:false});
  // The 1F balcony is the transfer between the stacked pairs. Walk around
  // the opening to continue to 1M (Nov 22, frames 1391–1416).
  for(const [s,dir] of [[upLane,'up'],[downLane,'down']]){
    for(const [ya,yb] of [[foodLevel,Y1],[Y1,YM]]){
      K.escalator(...Q(s,6),...Q(s,-6),{ya,yb,w:1.18,dir,sideMat:'ccR20HosHoney',truss:'ccR20HosHoney',openTruss:true});
      flightEdge(s,ya,yb,dir);
    }
  }
  K.slab(QR(-8.4,-7.0,8.6,-6.0),YM,{mat:{tex:'marble',color:0xe8dfd0,gloss:.5},thick:.2});
  K.slab(QR(5.8,6,8.6,7.65),Y1,{mat:{tex:'marble',color:0xe8dfd0,gloss:.5},thick:.2});
  // The wine gallery is compressed in plan around the retained lobby
  // staircase. Use metres for all fittings after registering its outline.
  // The display cases, sales desk, glassware, lettering and ceiling strips
  // are the authored Blender set in assets/models/house-wine-cellar.
  function cellarEnvelope(poly,y,opening){
    const [front]=reg(...H1(1482.5,1117)),mouth=opening.w/2;
    const pecan={tex:'ccCellarOak',gloss:.3};
    const ivory={color:0xdfd5bf,gloss:.37},steel={color:0x906745,gloss:.74};
    const mirror={tex:'ccLoungeMirrorPanel',gloss:.83};
    const umber=0x382719,warm={tex:'emit',color:0xffdfb4};
    K.texture('ccCellarOak',256,512,(g,w,h)=>{
      const rnd=K.rand(2786);
      const base=g.createLinearGradient(0,0,w,0);
      for(const [x,c]of [[0,'#492d20'],[.013,'#a46940'],[.063,'#9f6b4a'],[.41,'#a47450'],
        [.652,'#ac7854'],[.935,'#956243'],[.989,'#85543a'],[1,'#37261f']])base.addColorStop(x,c);
      g.fillStyle=base;g.fillRect(0,0,w,h);
      for(let n=0;n<244;n++){
        const x=n*1.05;
        g.lineWidth=.4+rnd()*.8;g.strokeStyle=n%3?'#4623113b':'#f7b57730';
        g.beginPath();g.moveTo(x,0);
        g.bezierCurveTo(x+.024*(x-128),174,x-21*Math.sin(x*.022),288,x,h);g.stroke();
      }
      for(let i=0;i<360;i++){
        g.fillStyle=i%3?'#3b170f25':'#ffcf821c';
        g.fillRect(rnd()*w,rnd()*h,.74,rnd()*42+1);
      }
      const shade=g.createLinearGradient(0,0,0,h);
      for(const [x,c]of [[0,'#2a161343'],[.176,'#6a221400'],[.76,'#dfa46c11'],[.962,'#5a29164c'],[1,'#21180e8c']])shade.addColorStop(x,c);
      g.fillStyle=shade;g.fillRect(0,0,w,h);
    },[.642,3.222]);
    K.texture('ccCellarFloor',512,512,(g,w,h)=>{
      const rnd=K.rand(5445);
      g.fillStyle='#382621';g.fillRect(0,0,w,h);
      for(let j=0;j<10;j++){
        const x=j*w/10,shift=(j*167)%256;
        for(let k=-1;k<=1;k++){
          const v=k*256+shift;
          g.fillStyle=['#b58862','#b2805e','#aa7656','#bd916c','#b17b50'][(3*j+2*k+5)%5];
          g.fillRect(x+.75,v+.75,w/10-1.5,254.5);
          for(let i=0;i<42;i++){
            const u=x+2+i*1.117;
            g.strokeStyle=i%4?'#673b2038':'#d2a07675';
            g.lineWidth=.45+rnd()*.7;g.beginPath();g.moveTo(u,v+2);
            g.bezierCurveTo(u+2.1,92+v,u-4*rnd(),157+v,u,254+v);g.stroke();
          }
          g.fillStyle='#f3d5bf66';g.fillRect(x+1,v+1,w/10-2,.7);
        }
      }
    },[2.166,2.389]);
    K.polyWalls(poly,y,y+3.219,{mat:pecan,inner:pecan,capMat:0x553825,thick:.12,openings:[opening]});
    K.hpoly({tex:'ccCellarFloor',gloss:.28},poly,y+.018,true);
    houseWineDisplays(K,Q,R,y,poly,opening);
    const form=(s,t,ds,dt,h,k,mat,solid=false)=>box(s,t,ds,dt,y+h,k,mat,{solid});
    // Four caissons and two vertical sconces on each side. The centre
    // remains open, exactly the aperture used by the display-case loader.
    for(const m of [-1,1]){
      for(let j=0;j<4;j++){
        const t=m*(mouth+.615+1.044*j);
        form(front-.039,t,.079,1.017,.091,2.917,pecan);
        form(front-.088,t,.039,1.027,.067,.101,steel);
        form(front-.094,t-m*.493,.049,.027,.121,2.892,steel);
        form(front-.088,t,.041,1.031,2.889,.163,umber);
        form(front-.107,t,.049,1.031,2.872,.035,warm);
        if(j===0||j===3){
          form(front-.106,t,.065,.181,.591,1.957,umber);
          form(front-.159,t,.074,.116,.759,1.651,steel);
          const [x,z]=Q(front-.214,t);
          K.cyl({x,z,y:y+.892,r:.051,h:1.346,mat:warm,seg:14,solid:false});
          for(const h of [.831,2.236])K.cyl({x,z,y:y+h,r:.067,h:.064,mat:steel,seg:14,solid:false});
          const v=(d,h)=>{const[x,z]=Q(front-.088,t+d);return [x,y+h,z];};
          K.quad('ccHosUplight',[v(-.487,.222),v(.487,.222),v(.487,2.791),v(-.487,2.791)],[-AX,0,-AZ]);
        }
      }
      form(front+.033,m*(mouth+.034),.356,.092,.018,2.927,steel);
      form(front-.138,m*(mouth+.034),.024,.061,.214,2.488,mirror);
      form(front-.182,m*(mouth+.123),.083,.141,.018,.196,umber);
      form(front-.161,m*(mouth+.088),.177,.144,2.788,.123,steel);
      form(front+.17,m*3.786,.072,3.215,2.832,.063,steel);
      form(front+.171,m*3.778,.091,3.131,2.813,.024,warm);
    }
    form(front+.036,0,.344,4.427,2.861,.324,pecan);
    form(front-.162,0,.088,4.527,2.831,.046,steel);
    form(front-.171,0,.089,4.527,3.125,.042,steel);
    sig('W I N E   C E L L A R',front-.156,0,y+3.009,2.527,.198,'N',{bg:null,fg:'#ffebcb',pxPerM:240});
    form(front+.012,0,.663,4.174,.019,.022,ivory);
    for(const m of [-1,1])form(front+.012+m*.279,0,.028,4.174,.041,.012,steel);
    // This aisle and the custom portal at the west end are narrow.
    // Recess stock behind glass in the blind corner of the end wall.
    form(2.239,-8.191,.086,2.023,.024,2.717,pecan,true);
    form(2.299,-8.191,.033,2.117,.071,2.608,0x3d2d28);
    wall(2.781,-9.219,2.781,-7.193,y+.046,y+2.64,{mat:'glass',thick:.029});
    K.detail({name:'와인셀라 · 끝 진열장과 오크 장식벽',floor:'1F',poly,y0:y,y1:y+3.2},()=>{
      cellarJoinery(form,y,front,steel,pecan,ivory,warm);
    });
  }
  function cellarJoinery(form,y,front,steel,pecan,ivory,warm){
    const bottleParts=[];
    const vintage=(t,h,n)=>{
      const [x,z]=Q(2.517,t);
      const body=[0x262d1a,0x574024,0x302922,0x3d2930,0x2b351a][n%5];
      const seal=[0x8f3942,0xcb9e51,0xd1bf8a,0x42251f][n%4];
      const paper=[0xe4cdac,0x97805c,0x662627,0xede6d2,0x463c39][n%5];
      const layer=(from,r,h0,color)=>bottleParts.push([x,y+h+from,z,r,h0,color]);
      layer(0,.047,.196,body);layer(.041,.049,.079,paper);layer(.12,.049,.006,seal);
      layer(.197,.039,.023,body);layer(.22,.027,.019,body);
      layer(.237,.016,.067,body);layer(.269,.018,.058,seal);
      form(2.566,t,.009,.037,h+.067,.028,n%3?0xc3a575:0x5d3830);
      form(2.564,t,.009,.043,h+.103,.008,0xb5997c);
    };
    for(const m of [-1,1]){
      form(2.499,-8.191+1.042*m,.593,.081,.039,2.697,pecan);
      form(2.801,-8.191+1.036*m,.051,.023,.081,2.621,steel);
      form(2.816,-8.191+.033*m,.033,.024,.156,2.463,steel);
      form(2.837,-8.191+.081*m,.048,.034,1.041,.428,steel);
      for(const h of [1.026,1.451])form(2.843,-8.191+.081*m,.078,.063,h,.047,ivory);
    }
    for(let j=0;j<6;j++){
      const h=.233+j*.464;
      form(2.521,-8.191,.452,2.059,h,.047,pecan);
      form(2.755,-8.191,.039,2.076,h,.029,steel);
      form(2.403,-8.191,.063,1.982,h-.026,.022,warm);
      if(j===5)break;
      for(let i=0;i<10;i++){
        const t=-8.191+(.167*(i-4.5))+(i<5?-.064:.064);
        if((j===1||j===4)&&(i===1||i===8)){
          form(2.512,t,.133,.133,h+.047,.325,j===1?0x614332:0x363430);
          form(2.583,t,.016,.098,h+.194,.115,ivory);
        }else vintage(t,h+.047,i+Math.floor(j*1.87));
        form(2.762,t,.022,.11,h+.014,.026,0x3b3025);
      }
    }
    K.stockCylinders('와인셀라 · 서편 잠금 진열장의 예시 병',bottleParts);
    form(2.52,-8.191,.559,2.16,.041,.181,pecan);
    form(2.54,-8.191,.598,2.16,2.609,.138,steel);
    for(let j=0;j<14;j++)form(2.817,-8.191+.137*(j-6.5),.034,.085,2.667,.025,0x36261d);
    // Endgrain, bronze channels and lighting are fitted beside the
    // Blender ceiling cassettes. Leave 20 mm at each long edge.
    const linear=(s,t,ds,dt,parallel)=>{
      form(s,t,ds,dt,3.072,.106,pecan);
      for(const m of [-1,1]){
        const f=(parallel?dt:ds)*.39*m;
        form(s+(parallel?0:f),t+(parallel?f:0),parallel?ds:.021,parallel?.021:dt,3.041,.04,steel);
      }
      form(s,t,parallel?ds:.054,parallel?.054:dt,3.058,.019,warm);
    };
    linear(6.672,-7.191,8.742,.252,true);
    linear(11.429,-1.132,.341,14.327,false);
    // The old map spur continued into the rear of the black stairs,
    // behind a solid jamb. Close the room at the actual supported wall.
    form(12.049,6.407,1.512,.124,.034,2.832,pecan);
    form(12.049,6.322,1.306,.031,.466,1.884,steel);
    form(12.049,6.293,1.249,.031,.489,1.839,0x3f332e);
    for(const h of [.511,1.105,1.701,2.293]){
      form(12.049,6.219,1.247,.143,h,.044,steel);
      form(12.049,6.174,1.228,.038,h-.027,.026,warm);
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<7;i++){
        const s=12.049+.163*(i-3),h=.555+j*.594;
        form(s,6.207,.106,.093,h,.331+j*.019,[0x8a593c,0x493732,0x453b29][(i+j)%3]);
        form(s,6.159,.066,.016,h+.108,.109,ivory);
        form(s,6.154,.079,.014,h+.266,.016,steel);
      }
    }
    // The shallow northern wall backs the counter. Do not repeat
    // the five standing shelves on the opposite side of the corridor.
    for(let j=0;j<11;j++){
      const s=3.292+j*.733;
      form(s,-7.033,.027,.036,.043,2.956,steel);
      form(s+.343,-7.029,.632,.026,.08,.073,0x4b3627);
      form(s+.353,-7.037,.713,.054,2.91,.072,steel);
      if([2,5,8].includes(j)){
        form(s+.35,-7.057,.31,.03,1.077,.948,0x493125);
        form(s+.35,-7.082,.167,.038,1.131,.831,steel);
        const [x,z]=Q(s+.35,-7.144);
        K.cyl({x,z,y:y+1.208,r:.041,h:.664,mat:warm,seg:12,solid:false});
      }
    }
    for(const [s,t,h,a,shirt] of [[5.772,-7.351,1.724,.238,0xb0775b],[9.42,-7.324,1.783,-2.797,0x3b4142],
      [12.465,5.232,1.689,-1.847,0xd5c3a1]]){
      const [x,z]=Q(s,t);K.person(x,y+.018,z,{h,rotY:R+a,shirt});
    }
  }
  // Dining wings. Floor-plan coordinates are warped, whereas settings
  // and furniture need their real widths after the plan registration.
  function diningFit(name,y){
    const wood={tex:'wood',color:0x69432f,gloss:.32};
    const dark={tex:'wood',color:0x412c24,gloss:.41};
    const copper={color:0xba9158,gloss:.57},steel={color:0x918a7e,gloss:.57};
    const opal={tex:'emit',color:0xffe8bd},ceramic={color:0xe3d9bb,gloss:.52};
    const black=0x251f1c,plates=[],people=[0x50573e,0xa88e74,0x263042,0xe9d7b8,0x5b4947,0x757e77,0x394751];
    const frame=(s,t,a=0)=>arcadeFrame(K,...Q(s,t),y,R+a);
    const bar=(s,t,ds,dt,h,d,mat,solid=false)=>box(s,t,ds,dt,y+h,d,mat,{solid});
    function stock(f,u,v,h,r,k,color){
      const p=f.at(u,v);plates.push([p.x,y+h,p.z,r,k,color]);
    }
    function diner(s,t,a,index,sit=true){
      const [x,z]=Q(s,t);
      K.person(x,y+.029,z,{sit,h:1.607+.023*(index*3%8),rotY:R+a+.057*(index%3-1),
        shirt:people[(index*3+2)%people.length],pants:index%2?0x434245:0x393b41});
    }
    function chair(s,t,a,n,occupied,colour,cushion=false){
      const b=frame(s,t,a),{box,disk}=b;
      if(cushion){
        box(0,0,.032,.611,.562,.314,dark,true);
        box(0,0,.345,.629,.579,.071,colour);
        box(0,0,.417,.597,.538,.031,colour);
      }else{
        disk(0,0,.031,.19,.024,black,10);
        disk(0,0,.052,.058,.317,steel,9);
        disk(0,0,.351,.244,.051,dark,12,true);
        disk(0,0,.404,.232,.065,colour,12);
        for(const m of [-1,1])box(m*.172,-.164,.324,.024,.039,.425,wood);
        for(let j=-2;j<=2;j++){
          const theta=j*.263;
          const back=frame(s-.236*Math.cos(a+theta),t-.236*Math.sin(a+theta),a+theta);
          back.box(0,0,.683,.067,.048,.216,colour);
          back.box(0,0,.898,.067,.05,.022,wood);
        }
      }
      if(occupied)diner(s,t,a,n);
    }
    function setting(s,t,a,h,n,gold=false){
      const f=frame(s,t,a);
      f.box(0,0,h,.372,.237,.005,n%2?0xa88f70:0xaf997e);
      stock(f,0,0,h+.006,.097,.019,0xdfd5be);
      stock(f,0,0,h+.025,.081,.003,0xfaf1db);
      stock(f,.134,.052,h+.007,.035,.057,gold?0xcbb180:0x908879);
      stock(f,.134,.052,h+.064,.028,.002,0x403022);
      stock(f,-.133,.063,h+.007,.047,.035,0xddd4c1);
      stock(f,-.133,.063,h+.042,.039,.005,n%2?0x906331:0xbb5942);
      for(const m of [-1,1])f.box(.113+m*.009,-.008,h+.026,.006,.217,.006,gold?copper:steel);
      f.box(.113,.021,h+.006,.055,.017,.018,ceramic);
    }
    function pendant(s,t,low,r,mat){
      const {disk}=frame(s,t);
      disk(0,0,3.052,.074,.086,black,10);
      disk(0,0,low+.251,.012,3.054-low-.25,copper,7);
      disk(0,0,low+.238,.077,.052,copper,10);
      disk(0,0,low+.043,r,.206,mat,18);
      disk(0,0,low+.232,r+.011,.021,copper,18);
      disk(0,0,low+.029,r+.011,.023,copper,18);
      disk(0,0,low+.009,r*.76,.021,opal,16);
    }
    function coveLine(s,t,ds,dt){
      bar(s,t,ds,dt,3.048,.118,dark);
      bar(s,t,ds>.1?ds-.014:.034,dt>.1?dt-.014:.034,3.041,.015,opal);
    }
    function spot(s,t,h=3.092){
      const {disk}=frame(s,t);
      disk(0,0,h,.094,.091,0x332d27,10);
      disk(0,0,h-.018,.063,.024,opal,10);
    }
    function finish(){K.stockCylinders(name+' · 음식·다기와 시음용 잔',plates);}
    return {wood,dark,copper,steel,opal,ceramic,black,frame,bar,stock,diner,chair,setting,pendant,coveLine,spot,finish};
  }
  function galbiHouse(name,poly,openings,y){
    const f=diningFit(name,y),{bar,frame,opal,copper,wood,dark,black}=f;
    const stone={tex:'marble',color:0x776d5f,gloss:.37};
    const screen={tex:'wood',color:0xb38659,gloss:.31};
    const door=-36.691;
    const [front]=reg(...H1(1445,474)),middle=(3.041+6.663)/2;
    K.polyWalls(poly,y,y+3.22,{mat:dark,inner:0x726659,thick:.12,openings});
    K.hpoly(stone,poly,y+.025,true);
    K.hpoly(0x443932,poly,y+3.166,false);
    const host=frame(front,middle);
    for(const m of [-1,1]){
      host.box(m*1.321,0,.026,.228,.411,3.123,dark);
      host.box(m*1.314,.216,.076,.166,.027,2.381,stone);
      host.box(m*1.214,.213,.074,.017,.026,2.383,copper);
      host.box(m*1.325,.266,.772,.106,.084,1.083,opal);
      host.box(m*1.325,.288,.78,.018,.087,1.114,wood);
    }
    host.box(0,.03,2.461,2.939,.399,.639,dark);
    host.box(0,.212,2.496,2.876,.077,.044,copper);
    host.sign('윤해운대갈비',0,.251,2.772,1.871,.329,'#f1dfc0',{font:'serif',pxPerM:224});
    bar(-9.715,7.289,.176,1.25,2.348,.811,wood);
    sig('윤해운대갈비',-9.618,7.289,y+2.648,.995,.232,'S',{bg:null,fg:'#f6e5d1',pxPerM:232});
    // A fixed doorway masks the partition seam without narrowing the
    // west aisle that continues into the ten-place heritage room.
    wall(door,3.162,door,7.791,y,y+3.17,{mat:dark,thick:.112,
      openings:[{at:.858,w:1.264,y0:y,y1:y+2.424}]});
    bar(door,4.02,.207,1.447,2.408,.11,screen);
    for(const m of [-1,1])bar(door,4.02+m*.674,.18,.086,.032,2.413,screen);
    K.detail({name,floor:'1F',poly,y0:y,y1:y+3.2},()=>{
      const {stock,diner,chair,setting,pendant,coveLine,spot,finish,steel,ceramic}=f;
      const linen={tex:'carpet',color:0x997656},leather={color:0x4a4338,gloss:.43};
      const table=(s,t,length,width,heritage)=>{
        const p=frame(s,t);
        p.box(0,0,.673,width,length,.081,heritage?wood:stone,true);
        p.box(0,0,.629,width-.081,length-.059,.048,heritage?dark:copper);
        for(const m of [-1,1]){
          p.box(0,m*length*.321,.03,width*.432,.221,.607,dark);
          p.box(0,m*length*.321,.029,width*.732,.391,.057,black);
        }
      };
      const grill=(s,t,n)=>{
        const p=frame(s,t),{disk,box}=p;
        disk(0,0,.751,.262,.024,0x28221d,20);
        disk(0,0,.776,.247,.036,copper,20);
        disk(0,0,.813,.224,.02,0x493531,20);
        disk(0,0,.833,.17,.034,0x352e28,16);
        for(let i=-6;i<=6;i++)box(.024*i,0,.867,.009,2*Math.sqrt(.166**2-(.024*i)**2),.007,steel);
        for(const m of [-1,1]){
          box(.261*m,0,.788,.079,.037,.026,copper);
          for(let j=-1;j<=1;j++){
            const a=m*1.619+j*.391;
            stock(p,.2*Math.sin(a),.2*Math.cos(a),.834,.017,.014,0xd5b871);
          }
        }
        if(n!==1)for(let j=0;j<3;j++){
          const x=(j-1)*.078;
          box(x,0,.874,.057,.133-.015*(j%2),.017,[0x824638,0xa45140,0x91533e][j]);
          for(const d of [-1,0,1])box(x,.028*d,.891,.058,.005,.004,0x592d21);
        }
        // Tea and the small side dishes flank the grill.
        for(const m of [-1,1])for(const j of [-1,0,1]){
          stock(p,.153*j,.359*m,.754,.064,.029,0xe2d9c9);
          stock(p,.153*j,.359*m,.784,.056,.009,[0x6d7832,0xb9482d,0x71432f][j+1]);
        }
      };
      // Main hall. The narrow strip along t=7.28 is the continuing
      // side entrance, not a second row of tables.
      for(let j=0;j<4;j++){
        const s=-25.148-3.046*j,t=5.866;
        table(s,t,1.693,1.371,false);grill(s,t,j);
        for(const a of [-1,1])for(const b of [-1,1]){
          const n=j*4+(a>0?2:0)+(b>0?1:0);
          chair(s+b*.416,t+a*1.084,-a*PI/2,n,![3,6,7,10,13].includes(n),leather);
          setting(s+b*.416,t+a*.507,-a*PI/2,.755,n);
        }
        const {disk}=frame(s,t);
        disk(0,0,2.122,.096,.965,steel,12);
        disk(0,0,2.049,.127,.171,0x362e25);
        disk(0,0,2.003,.21,.073,steel);
        disk(0,0,1.994,.149,.018,opal);
        bar(s+1.391,t-.131,.107,3.982,2.991,.166,dark);
        for(const m of [-1,1])spot(s+1.394,t+m*1.42,2.934);
      }
      // Back wall, columns and timber fretwork of the traditional room.
      const centre=-39.717;
      bar(centre,5.473,5.972,4.519,.031,.031,screen);
      for(const m of [-1,1]){
        const t=m<0?3.193:7.748;
        bar(centre,t,5.879,.062,.204,2.417,0xf0dbb6);
        for(let j=0;j<35;j++)bar(centre+(j-17)*.169,t-m*.054,.021,.045,.376,2.143,wood);
        for(let j=0;j<=12;j++)bar(centre,t-m*.055,5.873,.046,.376+j*.177,.021,wood);
        for(let j=-2;j<=2;j++)bar(centre+j*1.414,t-m*.091,.136,.139,.028,2.921,dark);
        bar(centre,t-m*.121,5.911,.177,2.644,.286,wood);
      }
      for(let j=-3;j<=3;j++){
        bar(centre+j*.867,5.461,.126,4.527,2.886,.201,wood);
        bar(centre,5.46+j*.603,5.969,.106,3.032,.105,screen);
      }
      bar(-42.749,5.491,.126,4.458,.051,2.837,wood);
      bar(-42.627,5.82,.138,2.119,1.571,.64,black);
      sig('해운대암소갈비집',-42.54,5.82,y+1.887,1.943,.299,'S',{bg:null,fg:'#dfc692',font:'serif',pxPerM:241});
      table(centre,5.821,4.059,1.24,true);
      for(const m of [-1,1]){
        grill(centre+m*1.032,5.821,m+1);
        pendant(centre+m*1.018,5.821,2.166,.287,opal);
        for(let j=0;j<5;j++){
          const s=centre+.769*(j-2),n=16+(m>0?5:0)+j;
          chair(s,5.821+m*1.024,-m*PI/2,n,![17,24].includes(n),linen,true);
          setting(s,5.821+m*.444,-m*PI/2,.755,n,true);
        }
      }
      // Reception desk and side-entrance colonnade.
      bar(-22.543,5.985,.671,1.687,.042,.936,dark,true);
      bar(-22.543,5.985,.703,1.742,.984,.056,stone);
      for(let j=0;j<=14;j++)bar(-22.184,5.245+j*.106,.061,.053,.096,.847,wood);
      bar(-22.491,5.887,.191,.359,1.041,.035,steel);
      bar(-22.476,5.887,.047,.355,1.076,.231,black);
      diner(-23.317,5.788,.041,14,false);
      for(let j=0;j<8;j++){
        const s=-10.521-j*1.309;
        bar(s,6.808,.104,.077,.032,3.126,wood);
        bar(s,7.732,.097,.086,.032,3.126,wood);
        bar(s,7.274,.102,.937,2.942,.214,dark);
        spot(s,7.274,2.889);
        if(j%2===1){
          bar(s+.511,6.817,.459,.063,1.059,.804,black);
          bar(s+.511,6.859,.391,.029,1.092,.731,ceramic);
          for(let n=-3;n<=3;n++)bar(s+.511+n*.039,6.881,.017,.009,1.257,.336+.084*Math.sin(n),wood);
        }
      }
      coveLine(-28.393,3.495,15.815,.085);coveLine(-28.393,7.438,15.815,.085);
      for(let i=0;i<10;i++){
        const s=-21.193-1.647*i;
        bar(s,3.199,.068,.078,.042,2.932,dark);
        bar(s,7.729,.074,.085,.042,2.932,dark);
        bar(s,3.241,.111,.036,1.251,.714,copper);
        bar(s,3.269,.052,.049,1.291,.634,opal);
      }
      finish();
    });
  }
  function baijiuHouse(name,poly,openings,y){
    const f=diningFit(name,y),{bar,frame,dark,wood,copper,black,opal}=f;
    const [front]=reg(...H1(1498,474)),centre=-5.389,width=3.125;
    K.texture('ccDiningPaper',256,256,(g,w,h)=>{
      const rnd=K.rand(172);
      g.fillStyle='#f2e4bd';g.fillRect(0,0,w,h);
      for(let j=0;j<1832;j++){
        const x=w*rnd(),v=h*rnd();
        g.strokeStyle=j%2?'#67482d26':'#fff6d696';
        g.beginPath();g.moveTo(x,v);g.lineTo(x+(rnd()-.5)*8,v+(rnd()-.5)*13);g.stroke();
      }
    },[.615,.716]);
    const paper={tex:'ccDiningPaper' ,color:0xe8cb99};
    const lacquer={tex:'wood',color:0x792d21,gloss:.55};
    const stone={tex:'marble',color:0x4d463d,gloss:.34};
    const [x,z]=Q(front,centre);
    // The arithmetic guide midpoint lands against the jamb after
    // registration. Centre the reveal on the usable portion of the gap.
    const entered={...openings[0],x,z,w:width};
    K.polyWalls(poly,y,y+3.22,{mat:dark,inner:lacquer,thick:.12,openings:[entered]});
    K.hpoly(stone,poly,y+.023,true);
    K.hpoly(0x453129,poly,y+3.178,false);
    const host=frame(front,centre);
    for(const m of [-1,1]){
      host.box(m*(width/2+.063),.027,.029,.138,.274,3.117,wood);
      host.box(m*(width/2+.065),.192,.122,.057,.059,2.179,copper);
      host.box(m*1.423,.036,2.277,.317,.241,.268,dark);
    }
    host.box(0,0,2.39,3.492,.412,.694,dark);
    host.box(0,.209,2.44,3.434,.042,.593,wood);
    host.box(0,.237,2.465,2.365,.053,.539,lacquer);
    host.box(0,.259,2.48,2.295,.039,.487,black);
    host.sign('高 粱 酒 館',0,.29,2.753,1.961,.412,'#ffe3a8',{font:'serif',pxPerM:244});
    for(let j=0;j<14;j++)bar(front+.073,-3.553+j*.153,.196,.071,.032,3.109,wood);
    bar(front+.188,-2.562,.09,1.661,1.253,.632,black);
    sig('고량주관',front+.251,-2.562,y+1.566,1.236,.26,'S',{bg:null,fg:'#f6d69e',font:'serif',pxPerM:224});
    // The operator describes private rooms. A continuous spine preserves
    // access to the last chamber while other rooms are occupied.
    const start=-25.176,pitch=4.386,side=-2.766,screen=-7.056;
    const chamber=i=>start-(i+.5)*pitch;
    for(let i=0;i<4;i++){
      const s=chamber(i),door=s+1.241;
      wall(s+pitch/2,screen,s+pitch/2,side,y,y+3.144,{mat:dark,thick:.11});
      wall(s-pitch/2,side,s+pitch/2,side,y,y+3.144,{mat:wood,thick:.097,
        openings:[{at:pitch/2+1.241,w:1.222,y0:y,y1:y+2.361}]});
      for(const m of [-1,1])bar(door+m*.64,side,.086,.209,.019,2.455,dark);
      bar(door,side,1.385,.223,2.341,.133,copper);
      K.hpoly({tex:'carpet',color:i%2?0x745447:0x754f40},QR(s-1.992,-6.951,s+1.992,-2.891),y+.035,true);
    }
    K.detail({name,floor:'1F',poly,y0:y,y1:y+3.19},()=>{
      const {stock,diner,chair,setting,pendant,coveLine,spot,finish,steel,ceramic}=f;
      const leather={color:0x522e26,gloss:.33};
      const gold=0xd6ae68;
      function liquor(s,t,h,n){
        const p=frame(s,t),body=[0xefe7d5,0x6c1f14,0x47392d,0xe3d0a2,0x194745][n%5];
        stock(p,0,0,h,.056,.14,body);
        stock(p,0,0,h+.14,.047,.037,body);
        stock(p,0,0,h+.177,.03,.029,body);
        stock(p,0,0,h+.206,.021,.059,body);
        stock(p,0,0,h+.213,.026,.041,gold);
        stock(p,0,0,h+.264,.033,.026,0x801817);
        p.box(.057,0,h+.053,.011,.07,.081,n%3?0xb3442b:0xe0c285);
        p.box(.064,0,h+.069,.004,.022,.049,ceramic);
      }
      for(let i=0;i<4;i++){
        const s=chamber(i),t=-4.978,p=frame(s,t),{disk,box}=p;
        // Tea stand, circular marble tabletop and raised dark-glass lazy Susan.
        disk(0,0,.039,.451,.074,dark,16);
        disk(0,0,.113,.258,.563,wood);
        disk(0,0,.669,.834,.037,copper,22);
        disk(0,0,.706,.868,.065,{tex:'marble',color:0xd3b895,gloss:.43},24,true);
        disk(0,0,.771,.224,.036,steel,14);
        disk(0,0,.807,.512,.03,{color:0x423129,gloss:.75},22);
        const inhabited=i!==2;
        for(let j=0;j<6;j++){
          const a=j*PI/3,c=Math.cos(a),b=Math.sin(a),n=i*6+j;
          chair(s+1.267*c,t+1.267*b,a+PI,n,inhabited&&n!==4&&n!==19,leather);
          setting(s+.705*c,t+.705*b,a+PI,.772,n,true);
          // Low dishes with shared sides and a porcelain badging ring.
          stock(p,.328*b,.328*c,.837,.115,.027,0xf0dfc5);
          if(inhabited){
            stock(p,.328*b,.328*c,.864,.089,.031,[0x865237,0x52663f,0xb75e3c][n%3]);
            for(const m of [-1,0,1])stock(p,.329*b+.041*m,.325*c,.893,.019,.018,0xc6a45f);
          }
        }
        liquor(s,t,.837,i+1);
        pendant(s,t,1.989,.379,paper);
        for(let j=0;j<21;j++){
          const a=2*PI*j/21;
          stock(p,.388*Math.cos(a),.388*Math.sin(a),2.037,.006,.183,0x573523);
        }
        // A floor-to-ceiling panel, dim wall light and brass grilles
        // on the corridor side of the sliding door.
        bar(s-.764,side+.062,2.146,.038,.332,1.867,paper);
        for(let j=0;j<=15;j++)bar(s-1.832+.144*j,side+.108,.022,.046,.353,1.847,dark);
        for(const h of [.299,.747,1.788,2.209])bar(s-.762,side+.111,2.302,.052,h,.039,dark);
        bar(s-.373,side+.156,.107,.039,1.012,.592,copper);
        bar(s-.373,side+.188,.089,.034,1.064,.489,opal);
        for(const m of [-1,1]){
          bar(s+1.952*m,t,.128,4.059,2.885,.212,wood);
          bar(s,t+m*1.956,3.941,.126,2.891,.206,wood);
          bar(s+1.314*m,-7.006,.381,.092,.751,1.429,wood);
          bar(s+1.314*m,-6.943,.221,.063,.877,1.197,paper);
          bar(s+1.314*m,-6.887,.048,.054,.996,.942,opal);
          spot(s+m*1.414,t+.84);
        }
        bar(s,-7.001,1.927,.085,.951,1.447,dark);
        bar(s,-6.937,1.803,.063,1.01,1.329,paper);
        for(let j=-4;j<=4;j++)bar(s+.191*j,-6.876,.016,.037,1.146,.766+.228*Math.sin(i+j),wood);
        spot(s+1.242,-2.021);
      }
      bar(-23.015,-6.816,3.712,.462,.043,2.816,dark,true);
      for(let j=0;j<5;j++){
        const h=.601+j*.427;
        bar(-23.003,-6.58,3.433,.274,h,.051,wood);
        bar(-23.003,-6.516,3.393,.033,h-.025,.025,opal);
        for(let n=0;n<14;n++)liquor(-24.511+n*.228,-6.553,h+.051,j+n);
      }
      for(const s of [-24.812,-23.036,-21.241])bar(s,-6.481,.084,.128,.199,2.638,wood);
      bar(-22.971,-5.296,3.247,.619,.037,.926,lacquer,true);
      bar(-22.971,-5.296,3.326,.731,.963,.077,stone);
      bar(-22.971,-4.956,3.26,.057,.798,.045,copper);
      for(let j=0;j<4;j++){
        const s=-24.197+.797*j;
        pendant(s,-5.282,2.156,.157,paper);
        for(let k=0;k<4;k++){
          const cup=frame(s+.079*k,-5.139);
          stock(cup,0,0,1.041,.02,.021,gold);stock(cup,0,0,1.061,.028,.052,0xe7d4bb);
        }
      }
      diner(-23.566,-6.075,PI/2,6,false);
      coveLine(-31.492,-1.561,21.948,.083);
      coveLine(-32.104,-6.557,20.697,.071);
      for(let j=0;j<14;j++)bar(-21.293-j*1.566,-1.405,.047,.066,.05,3.04,wood);
      finish();
    });
  }
  // The original coffee strip was 72.6 cm from wall to wall. The two
  // tenants keep the same joint perimeter, area split and approach sides.
  // Turn the common wall into the rear of the coffee counter instead.
  const barNorth=reg(...H1(1608,547))[0],barSouth=reg(...H1(1608,701))[0];
  const barWest=reg(...H1(1750,547))[1],barEast=reg(...H1(1608,547))[1];
  const registered=reg(...H1(1708,547))[1],notch=-8.225,returnS=-7.495;
  const cafeArea=(barSouth-barNorth)*(registered-barWest);
  const joint=barNorth+(cafeArea-(returnS-barNorth)*(notch-barWest))/(barEast-notch);
  const cafeOutline=[[barNorth,barWest],[barNorth,barEast],[joint,barEast],
    [joint,notch],[returnS,notch],[returnS,barWest]].map(p=>Q(...p));
  const pastaOutline=[[joint,barEast],[barSouth,barEast],[barSouth,barWest],
    [returnS,barWest],[returnS,notch],[joint,notch]].map(p=>Q(...p));
  function linkedBars(name,y,cafe){
    const f=diningFit(name,y),{bar,dark,frame,opal,wood,copper}=f;
    const poly=cafe?cafeOutline:pastaOutline;
    const carbon={tex:'marble',color:0x706e6b,gloss:.31},milk={tex:'wood',color:0xd6b183};
    const paint=cafe?milk:carbon;
    const outer={mat:paint,mat2:dark,thick:.078,capMat:0x392e27};
    const hatch=(at,w)=>[{at,w,y0:y,y1:y+2.554}];
    if(cafe){
      // Orient the inward face of wall() toward the hall on each side.
      wall(barNorth,barWest,barNorth,barEast,y,y+3.197,{...outer,openings:hatch(1.231,1.847)});
      wall(returnS,barWest,barNorth,barWest,y,y+3.197,outer);
      wall(barNorth,barEast,joint,barEast,y,y+3.197,outer);
      // Keep the common threshold wide enough for the turn under the
      // folded counter. A single shared partition is registered once.
      wall(joint,barEast,joint,notch,y,y+3.197,{mat:milk,mat2:carbon,thick:.084,openings:hatch(.57,.993)});
      wall(joint,notch,returnS,notch,y,y+3.197,{mat:milk,mat2:carbon,thick:.084});
      wall(returnS,notch,returnS,barWest,y,y+3.197,{mat:milk,mat2:carbon,thick:.084});
      const p=frame(barNorth,-8.113,PI);
      p.box(0,.03,2.447,2.403,.173,.711,wood);
      p.box(0,.136,2.489,2.226,.053,.556,dark);
      p.sign('P E E R   C O F F E E',0,.176,2.753,1.796,.287,'#f6edd8',{pxPerM:224});
      for(const m of [-1,1]){
        p.box(.982*m,.026,.047,.104,.129,2.403,wood);
        p.box(.997*m,.101,.119,.02,.036,2.251,copper);
      }
      p.box(0,.154,2.429,1.845,.041,.027,opal);
    }else{
      const [centre]=reg(...H1(1608,624)),w=4.2;
      wall(joint,barEast,barSouth,barEast,y,y+3.197,{...outer,openings:hatch(centre-joint,w)});
      wall(barSouth,barEast,barSouth,barWest,y,y+3.197,outer);
      wall(barSouth,barWest,returnS,barWest,y,y+3.197,outer);
      const p=frame(centre,barEast,PI/2);
      p.box(0,.007,2.443,w+.211,.132,.697,carbon);
      p.box(0,.081,2.483,w+.043,.031,.593,0x292929);
      p.box(0,.083,2.455,w+.026,.058,.026,opal);
      p.sign('바위파스타바',0,.113,2.773,2.136,.302,'#f5efdc',{font:'serif',pxPerM:240});
      for(const m of [-1,1]){
        p.box(m*(w/2+.046),0,.047,.082,.163,2.527,carbon);
        p.box(m*(w/2+.046),.083,.213,.029,.036,2.188,copper);
      }
    }
    K.hpoly(cafe?{tex:'wood',color:0xb48e69}:carbon,poly,y+.026,true);
    K.hpoly(cafe?0xdbc5a2:0x464549,poly,y+3.139,false);
    K.zone({name,floor:'1F',poly,y0:y,y1:y+3.4,priority:11});
    K.detail({name,floor:'1F',poly,y0:y,y1:y+3.191},()=>{
      if(cafe)peerCoffee(f,y,milk);
      else handPasta(f,y,carbon);
      f.finish();
    });
  }
  // A short wood bar with two pour-over stations. The long side aisle
  // runs from the end entrance to the passage into the restaurant.
  function peerCoffee(f,y,milk){
    const {bar,frame,stock,wood,black,dark,opal,steel,ceramic,diner,spot,coveLine}=f;
    const slate={color:0x27272a,gloss:.46},cream={color:0xe6e1d4,gloss:.42};
    const station=frame(-9.375,-8.518,PI/2);
    station.box(0,0,.035,3.324,.431,.892,wood,true);
    station.box(0,0,.928,3.393,.504,.074,milk);
    station.box(0,.216,.876,3.349,.069,.039,steel);
    for(let i=0;i<38;i++)station.box(-1.594+.086*i,.237,.191,.057,.048,.676,milk);
    station.box(.145,.273,.634,1.331,.033,.198,slate);
    station.sign('P E E R',.145,.304,.729,.786,.13,'#efe4cf',{pxPerM:236});
    // The notch closes behind stock. Shelves are kept above the
    // standing barista and the two thin kettle spouts swing toward the bar.
    for(let j=0;j<3;j++){
      const h=1.823+j*.352;
      station.box(-.005,-.678,h,3.555,.174,.042,milk);
      station.box(-.005,-.611,h-.03,3.547,.026,.03,opal);
      for(let k=0;k<17;k++){
        const u=-1.592+.198*k;
        if(j===0){
          stock(station,u,-.689,h+.043,.054,.116,0xf3ebd3);
          stock(station,u,-.689,h+.159,.049,.007,0x99866b);
          station.box(u+.061,-.688,h+.071,.041,.014,.068,cream);
        }else{
          station.box(u,-.68,h+.042,.151,.099,.217,k%3===1?0x364257:0xdbc4a3);
          station.box(u,-.627,h+.084,.112,.019,.071,cream);
          station.box(u,-.68,h+.261,.157,.036,.019,dark);
        }
      }
    }
    for(const m of [-1,1]){
      const center=m*.65,origin=-9.375-center;
      station.box(center,.016,1.005,.903,.338,.015,slate);
      station.box(center-.121,.016,1.019,.211,.221,.039,0x4d4b47);
      station.box(center-.121,.108,1.055,.123,.018,.008,opal);
      station.disk(center-.121,.017,1.058,.069,.108,'glass',12);
      stock(station,center-.121,.017,1.059,.065,.062,0x44291b);
      for(let j=0;j<5;j++)stock(station,center-.121,.017,1.166+.022*j,.033+j*.013,.022,0xe4ded1);
      stock(station,center-.121,.017,1.274,.069,.008,0x694332);
      const q=center+.199;
      station.disk(q,.05,1.021,.092,.133,slate);
      station.disk(q,.05,1.155,.076,.032,slate);
      station.disk(q,.05,1.188,.022,.029,black);
      station.box(q+.107,.051,1.076,.037,.028,.106,black);
      station.box(q+.089,.051,1.166,.07,.031,.019,black);
      // local X increases toward decreasing s
      const spout=[[.277,1.079],[.334,1.116],[.367,1.206],[.397,1.226],[.421,1.209]];
      for(let j=1;j<spout.length;j++){
        const [a,b]=spout[j-1],[c,d]=spout[j];
        tube([origin-a,-8.468,y+b],[origin-c,-8.468,y+d],.016,black);
      }
    }
    for(const q of [-1.43,-1.28,1.244,1.396]){
      stock(station,q,.034,1.004,.056,.132,0xf0e4d0);
      stock(station,q,.034,1.032,.057,.08,0x26304b);
      stock(station,q,.034,1.137,.054,.007,0x6a3824);
    }
    for(const q of [-1.449,-.736,0,.744,1.437]){
      station.disk(q,0,2.193,.009,.939,steel,7);
      station.disk(q,0,2.074,.107,.146,slate);
      station.disk(q,0,2.054,.082,.021,opal);
    }
    bar(-10.188,-7.019,3.026,.074,1.018,1.246,dark);
    bar(-10.188,-7.066,2.879,.041,1.084,1.121,0x313336);
    for(let j=0;j<4;j++){
      const s=-11.21+j*.666;
      bar(s,-7.093,.581,.022,1.179,.938,ceramic);
      bar(s,-7.113,.442,.029,1.857,.119,[0x313a51,0x715042,0x474932,0x9b692b][j]);
      for(let i=0;i<5;i++)bar(s+.036*(i%2),-7.116,.318-.046*(i%2),.031,1.307+i*.073,.017,0x715d4a);
    }
    coveLine(-10.173,-7.276,3.414,.079);
    spot(-11.793,-8.053);
    diner(-9.413,-9.018,PI/2,4,false);
  }
  function handPasta(f,y,carbon){
    const {bar,frame,chair,diner,stock,black,steel,opal,ceramic,copper,spot}=f;
    const satin={color:0xb2ada3,gloss:.69},leather={color:0x87523c,gloss:.41};
    // A shallow bow leaves the two ends behind the aisle. This keeps the
    // kitchen on one side and the diners' shoulders on the other.
    const first=returnS+.229,last=barSouth-.418,length=last-first;
    const back=s=>-8.643+.088*Math.sin(PI*(s-first)/length);
    function bow(inset){
      const a=first+inset,b=last-inset;
      const points=[];
      for(const m of [-1,1]){
        for(let j=0;j<=24;j++){
          const s=a+(b-a)*(m===1?24-j:j)/24;
          const k=(j===0||j===24)?.036:0;
          points.push(Q(s,back(s)+m*(.202-inset-k)));
        }
      }
      return points;
    }
    K.prism(bow(.041),y+.031,y+.932,{mat:carbon,walkTop:false});
    K.prism(bow(.016),y+.93,y+.977,{mat:0x43382a,solid:false});
    K.prism(bow(0),y+.977,y+1.031,{mat:satin,solid:false});
    const food=[];
    for(let j=0;j<10;j++){
      const s=first+.454+j*(length-.908)/9,t=back(s),p=frame(s,t,PI/2);
      const open=j===2||j===6;
      if(!open)chair(s,t+.554,-PI/2,j+3,j!==7&&j!==3,leather);
      p.box(0,.013,1.032,.464,.337,.004,black);
      if(open||j===3){
        p.box(.034,.018,1.036,.171,.217,.012,ceramic);
        for(let i=0;i<5;i++)p.box(.031,.077-.024*i,1.049,.107-(i%2)*.031,.007,.002,0x705436);
      }else food.push(p.xyz(0,.021,1.038));
      for(const m of [-1,1])p.box(.196*m,.043,1.041,.014,.156,.009,steel);
      const u=-.276;
      stock(p,u,.007,1.032,.034,.009,0xafa996);
      stock(p,u,.007,1.041,.005,.093,0xdac59a);
      stock(p,u,.007,1.135,.041,.066,0x7b4033);
      p.disk(u,.007,1.123,.046,.106,'glass',9);
      if(j%2===0){
        stock(p,.307,0,1.033,.058,.026,0x7c6548);
        stock(p,.307,0,1.059,.009,.259,0xb18e5b);
        p.disk(.307,0,1.318,.063,.097,opal,12);
        p.disk(.307,0,1.416,.071,.016,copper,12);
      }
    }
    displayGoods(K,{shape:'pasta',positions:food,name:'바위파스타바 · 생면 요리',
      angle:R+PI/2,floor:'1F',floorY:y,height:.262,scale:[.805,.805,.805],
      bothSides:true,ground:facadeGround(food[0][0],food[0][2])});
    // Mirror ceiling, steel pickup section and extraction hoods.
    bar(-2.824,-8.705,8.865,.84,2.971,.156,satin);
    for(let j=0;j<11;j++){
      const s=-6.987+.82*j;
      bar(s,-8.691,.038,.808,2.935,.054,black);
      bar(s,-8.709,.03,.723,2.913,.023,opal);
      if(j%2===0)spot(s,-7.552,3.033);
    }
    for(const s of [-5.409,-1.951,.649]){
      bar(s,-9.061,1.14,.524,2.24,.736,carbon);
      bar(s,-8.907,1.276,.776,2.176,.122,steel);
      for(let j=0;j<14;j++)bar(s-.514+j*.079,-8.929,.045,.433,2.154,.029,black);
      bar(s,-8.546,1.213,.038,2.139,.049,opal);
    }
    for(const s of [-4.383,-1.361]){
      const [x,z]=Q(s,-9.017);
      K.person(x,y+.032,z,{rotY:R+PI/2+.025,h:s< -3?1.741:1.681,
        shirt:s< -3?0xe2ded3:0x332e2a,pants:0x302c2d});
    }
    for(const [s,L]of [[-6.266,1.598],[-2.874,1.57],[.549,1.781]]){
      bar(s,-9.198,L,.181,.026,.941,black);
      bar(s,-9.133,L,.302,.969,.066,satin);
      bar(s,-9.174,L,.167,1.712,.047,satin);
      for(let j=-3;j<=3;j++){
        const p=frame(s+.187*j,-9.172);
        stock(p,0,0,1.76,.058,.163,j%2?0xba8147:0x493e2c);
        stock(p,0,0,1.923,.062,.032,0xd6c096);
        p.disk(0,.049,1.038,.074,.094,steel,9);
        p.box(.064,.049,1.109,.127,.026,.023,black);
      }
    }
    for(let j=0;j<6;j++){
      const s=-2.962+.831*j;
      bar(s,-6.951,.794,.036,.169,2.739,carbon);
      bar(s,-6.982,.023,.032,.212,2.681,steel);
      bar(s,-6.974,.757,.047,2.745,.036,opal);
    }
  }
  // Original in-game studies. These are procedural prints for the
  // gallery model and do not depict a real artist's current exhibition.
  function galleryPrints(){
    const pigments=[
      ['#c2c8ba','#5c7f78','#243c3d','#273834','#a86038','#e3d7bf'],
      ['#b2c5ce','#578198','#203a59','#304654','#986449','#c6b8a0'],
      ['#e2c190','#b7774b','#85442e','#5a3126','#ae9465','#526659'],
      ['#bbb6a7','#59635a','#39443e','#242829','#ad603c','#d4bca1'],
    ];
    const bank=pigments.map((colors,i)=>K.texture('ccGalleryStudy'+i,384,384,(g,w,h)=>{
      const rnd=K.rand(127332+i*317);
      const sky=g.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,colors[0]);sky.addColorStop(.514,'#f1e2c4');sky.addColorStop(1,colors[1]);
      g.fillStyle=sky;g.fillRect(0,0,w,h);
      const bx=w*(.61+.19*Math.cos(2.33*i)),by=h*(.23+.087*i);
      g.fillStyle=i%2?'#eee3c499':'#d5704799';g.beginPath();g.arc(bx,by,23+6*i,0,2*PI);g.fill();
      const horizon=.53*h;
      function stroke(y,x,span,ink,width){
        g.strokeStyle=ink;g.lineWidth=width;g.beginPath();
        g.moveTo(x,y);g.lineTo(x+span,y);g.stroke();
      }
      for(let j=0;j<7;j++){
        const y=h*(.39+.033*j),kx=8+12*rnd();
        g.fillStyle=colors[1+j%3]+(j<3?'77':'ae');
        g.beginPath();g.moveTo(0,y+39);
        for(let x=0;x<=w;x+=2){
          const phase=.941*j+1.902*i+x*.0151;
          g.lineTo(x,y-kx*Math.cos(phase)-9*Math.sin(2.97*phase)-4*rnd());
        }
        g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill();
      }
      g.fillStyle=colors[1];g.fillRect(0,horizon,w,h-horizon);
      for(let j=0;j<2419;j++){
        const x=rnd()*w,y=horizon+rnd()*(h-horizon);
        const hue=Math.abs(x-bx)<16+rnd()*39?'#ffe4a2':colors[1+Math.floor(rnd()*4)];
        stroke(y,x,2+31*rnd(),hue+(rnd()<.3?'9a':'5e'),.7+2*rnd());
      }
      // Five bridge supports cut through the reflection at different depths.
      for(let j=-1;j<7;j++){
        const x=j*71+i*7,top=horizon-3.55*j,low=horizon+29+3.06*j;
        g.fillStyle=colors[3];g.fillRect(x,top,5+1.2*j,low-top);
        g.fillRect(x-4,top-1,17+1.4*j,6);
        g.beginPath();g.moveTo(x,top-3);g.lineTo(x+72,top-6.55);
        g.lineTo(x+72,top-1);g.lineTo(x,top+3);g.closePath();g.fill();
        for(let n=0;n<14;n++)stroke(low+3*n,x+4*rnd()-3,10*rnd()+7,colors[3]+'70',1.57);
      }
      const near=i%2?1:-1;
      for(let j=0;j<40;j++){
        const x=w*.5+near*(w*.34+57*rnd());
        const y=(.361+.69*rnd())*h;
        g.strokeStyle=colors[3]+'b5';g.lineWidth=.67+2*rnd();g.beginPath();
        g.moveTo(x,y);g.lineTo(x-39*near,h);g.stroke();
        for(let n=0;n<12;n++){
          const xx=x+41*rnd()-19,yy=y+27*rnd()-15;
          stroke(yy,xx,1+rnd()*7,colors[(j+n)%5]+'bc',.84+2.4*rnd());
        }
      }
      for(let j=0;j<16084;j++){
        g.fillStyle=j%2?'#0000001f':'#fff7ec2b';g.fillRect(rnd()*w,rnd()*h,rnd()*1.72,1);
      }
    },[1,1]));
    // Five distinct small studies for the returns, avoiding a repeated
    // riverscape on facing walls. Names and imagery are model-only.
    const inks=['#233c37','#b45933','#daae68','#78775c','#3a5663','#833c34'];
    for(let i=0;i<5;i++)bank.push(K.texture('ccGalleryReturn'+i,288,288,(g,w,h)=>{
      const rnd=K.rand(84201+i*999),ink=(n,a='')=>inks[(n+i)%inks.length]+a;
      g.fillStyle=['#dcb781','#d6c9a9','#d0dbce','#e5d4be','#bac3bd'][i];g.fillRect(0,0,w,h);
      const dot=(x,y,r,c)=>{
        g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill();
      };
      const shape=(points,c)=>{
        g.fillStyle=c;g.beginPath();g.moveTo(...points[0]);
        for(const p of points.slice(1))g.lineTo(...p);
        g.closePath();g.fill();
      };
      if(i===0){
        // A roofline seen in winter haze, split by two ginkgo trunks.
        dot(174,92,51,'#efe3b999');
        for(let j=0;j<6;j++){
          const x=267*rnd()-136,y=125+j*27;
          shape([[x,y],[x+57,y+31],[x+151,y-43],[x+229,y+28],[x+284,y+6],[x+211,y+54],[x+41,y+53]],ink((j+1)%3,'95'));
        }
        for(const u of [61,217]){
          shape([[u-7,h],[u+29,2],[u+33,2],[u+3,h]],ink(0,'de'));
          for(let k=0;k<18;k++){
            const y=28+k*13,x=u+.121*(h-y),m=k%2?1:-1;
            shape([[x,y],[x+78*m,y-54],[x+m*23,y-7],[x,y+12]],ink(3,'91'));
          }
        }
      }else if(i===1){
        // Reed beds in a pale mist.
        dot(122,117,73,'#f5e6c8');
        for(let j=0;j<146;j++){
          const x=w*rnd(),y=h*(.169+rnd()*.718),dx=43*Math.sin(x*.031);
          shape([[x,h],[x+dx,y],[x+2+rnd()*3,h]],ink(2+j%4,'76'));
          for(let k=0;k<5;k++)dot(x+dx+k*.67,y-k*4,3+rnd()*4,ink(j%4,'67'));
        }
      }else if(i===2){
        // A large wheel with offset engraved ring patterns.
        dot(115,134,128,ink(3));dot(95,105,104,ink(4));dot(137,114,71,ink(0));
        for(let j=0;j<79;j++){
          g.beginPath();g.arc(93,149,21+j*1.759,-1.925+j*.011,2.611-j*.013);
          g.lineWidth=.51+rnd()*1.31;g.strokeStyle=j%3?'#f7dfb9b4':ink(4,'a2');g.stroke();
        }
      }else if(i===3){
        // Folded sheets merging with a copper-coloured field.
        shape([[0,0],[138,0],[99,288],[0,288]],ink(2));
        for(let j=0;j<18;j++){
          const x=-59+j*19,y=w*.415+Math.sin(j*.529)*57;
          shape([[x,y],[x+36,48+j*3],[x+97,y+106],[x+76,y+41]],ink(j%5,'d8'));
          shape([[x+4,y],[x+23,96+j*3],[x+99,y+99]],'#f8d8a791');
        }
      }else{
        // Low evening windows and thin reflections.
        g.fillStyle=ink(0);g.fillRect(0,68,w,220);
        for(let j=0;j<13;j++){
          const y=16+rnd()*144;
          g.fillStyle=ink((j%2)+1,'de');g.fillRect(j*22,y,19,203-y);
          for(let k=0;k<41;k++){
            g.fillStyle=ink(k%5,'a6');g.fillRect(j*22+4*rnd(),207+k*2,19*rnd(),2);
            if(y+k*8<191&&rnd()<.469){
              g.fillStyle='#eac28eaa';g.fillRect(j*22+4,y+k*8+2,6+rnd()*6,4);
            }
          }
        }
      }
      for(let k=0;k<3204;k++){
        g.fillStyle=k%3?'#191b1513':'#ffe9c035';g.fillRect(w*rnd(),h*rnd(),1+rnd()*3,.61+rnd()*.84);
      }
    },[1,1]));
    return bank;

  }
  function houseGallery(name,poly,y,opening,entry){
    const f=diningFit(name,y);
    const {bar,frame,wood,copper,black,opal,diner}=f;
    const chalk=0xf2f0eb,plaster=0xe6e2d9,white={color:0xeeede9,gloss:.22};
    const timber={tex:'wood',color:0xbda58b,gloss:.27};
    const [back,left]=reg(...HM(1305,238)),[front,right]=reg(...HM(1068,365));
    const wallT=entry-1.7,middle=(back+front)/2;
    const west=left+.132,east=right-.132;
    K.polyWalls(poly,y,y+3.216,{mat:plaster,inner:chalk,capMat:chalk,thick:.12,openings:[opening]});
    K.hpoly({tex:'wood',color:0xc9aa82,gloss:.29,scale:[3.484,3.271]},poly,y+.024,true,null,R+PI/2);
    K.hpoly(chalk,poly,y+3.209,false);
    // Both ends are clear: the door opens into a full loop around the wall.
    wall(middle-1.75,wallT,middle+1.75,wallT,y,y+3.206,{mat:chalk,thick:.24});
    const reveal=opening.w/2;
    for(const m of [-1,1]){
      const t=entry+m*(reveal+.227);
      const p=frame(front-.192,t);
      p.disk(0,0,.022,.329,2.946,white,28,true);
      p.disk(0,0,.023,.341,.123,0xc6beb3,28);
      p.disk(0,0,2.931,.336,.076,0xe6e2dc,28);
      const face=m<0?left:right;
      bar(middle,face-m*.142,front-back-.273,.041,.024,.103,0xdfd9cf);
      bar(middle,face-m*.172,front-back-.342,.019,.124,.015,0x877d72);
      bar(middle,wallT+m*.126,3.467,.019,.022,.091,0xd8d6ce);
    }
    bar(front-.121,entry,.41,opening.w+.971,2.887,.301,plaster);
    bar(front-.243,entry,.117,opening.w-.062,2.859,.039,opal);
    bar(front-.13,entry,.798,opening.w-.144,.026,.014,0xb19e83);
    sig(['SHINSEGAE','GALLERY'],front+.047,entry-reveal-1.408,y+1.691,1.278,.387,'S',
      {bg:null,fg:'#343433',pxPerM:218,font:'serif'});
    // A continuous timber seat has one broad support at each end.
    bar(middle+.126,2.747,2.34,.603,.348,.119,timber,true);
    for(const m of [-1,1])bar(middle+.126+.831*m,2.747,.154,.521,.026,.322,wood);
    const sculpture=[back+1.899,3.607];
    bar(...sculpture,1.071,1.071,.028,.681,white,true);
    bar(...sculpture,1.033,1.033,.711,.037,0x43372b);
    K.detail({name,floor:'1M',y0:y,y1:y+3.23,poly},()=>{
      const prints=galleryPrints();
      const wash=K.texture('ccGalleryBeam',128,256,(g,w,h)=>{
        const pool=g.createRadialGradient(w*.5,h*.275,.1,w*.5,h*.278,w*.597);
        pool.addColorStop(0,'#fff4d342');pool.addColorStop(.7,'#fff5e223');pool.addColorStop(1,'#fff9ef00');
        g.fillStyle=pool;g.fillRect(0,0,w,h);
      },[1,1],{transparent:true});
      function picture(s,t,a,width,height,index,base=1.544){
        const p=frame(s,t,a),{box,face}=p;
        const finish=index%2?0x544736:0xb99b7b;
        const h=base-height/2;
        box(0,.025,h+.008,width-.016,.058,height-.016,0x8b8374);
        box(0,.063,h+.027,width-.053,.024,height-.054,0xf7f5f0);
        for(const m of [-1,1]){
          box(m*(width-.025)/2,.061,h,.026,.08,height,finish);
          box(0,.061,base+m*(height-.024)/2-.011,width,.079,.024,finish);
        }
        // The printed image and the frame are different layers with
        // a recessed linen mount between them.
        face(prints[index%prints.length],0,.083,h+.109,width-.219,height-.218);
        const u=width/2+.188;
        box(u,.024,1.166,.179,.021,.121,white);
        for(let j=0;j<3;j++)box(u-.011,.038,1.244-j*.021,.107-j*.015,.004,.007,0x958e7e);
        face(wash,0,.008,.314,width+.748,2.837);
      }
      picture(back+.126,1.213,0,2.281,1.601,0);
      picture(back+.126,-2.737,0,1.768,1.772,2);
      picture(back+.126,4.203,0,1.224,1.573,1);
      picture(middle-1.93,west,PI/2,1.831,1.283,4);
      picture(middle+1.145,west,PI/2,1.366,1.887,3);
      picture(middle-.107,east,-PI/2,1.84,1.45,5);
      picture(middle+2.647,east,-PI/2,1.417,1.376,6);
      picture(middle,wallT+.126,PI/2,1.913,1.342,7);
      picture(middle,wallT-.126,-PI/2,1.739,1.472,8);
      // Recessed gallery tracks with independently aimed heads.
      for(const [t,aim]of [[west+1.274,-1],[east-1.274,1],[wallT-1.353,1],[wallT+1.343,-1]]){
        bar(middle,t,front-back-.976,.087,3.097,.108,0x5c574e);
        bar(middle,t,front-back-1.094,.031,3.087,.012,0x302e2b);
        for(let i=-2;i<=2;i++){
          const s=middle+i*1.457;
          bar(s,t,.093,.064,2.964,.128,0x3d3b37);
          tube([s,t,2.998+y],[s,t+.227*aim,2.784+y],.139,0x756e63);
          tube([s,t+.225*aim,2.787+y],[s,t+.246*aim,2.766+y],.092,opal);
        }
      }
      // A self-authored copper fold on the rear plinth. Each return
      // has its own face normal and a dark inside, avoiding crossed planes.
      const [s0,t0]=sculpture;
      const ribbon=(i,side)=>{
        const p=i/46,theta=p*PI*2.54-1.894,r=.251+.092*Math.cos(theta*3)+.117*side;
        const [x,z]=Q(s0+r*Math.sin(theta),t0+r*Math.cos(theta));
        return [x,y+.751+p*1.109+side*.085*Math.sin(theta*2),z];
      };
      for(let j=0;j<46;j++){
        const a=ribbon(j,-1),b=ribbon(j,1),c=ribbon(j+1,1),d=ribbon(j+1,-1);
        const sub=(p,q)=>p.map((n,i)=>n-q[i]);
        const u=sub(b,a),v=sub(d,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
        const len=Math.hypot(...n);
        K.quad(j%5?copper:0xbe7a4c,[a,b,c,d],n.map(t=>t/len));
        K.quad({color:0x744527,gloss:.64},[d,c,b,a],n.map(t=>-t/len));
      }
      diner(middle+.622,2.746,-PI/2,3,true);
      diner(middle-.536,2.746,PI/2,6,true);
      diner(middle-1.641,-3.736,-1.486,0,false);
      diner(back+1.362,1.34,3.033,5,false);
    });
  }
  // Public face only. The clinic's own site describes reserved treatment
  // rooms. Keep those doors closed and focus on the public circulation.
  function clinicReception(name,poly,y,openings){
    const f=diningFit(name,y);
    const {bar,frame,opal,copper,spot}=f;
    const ivory={color:0xe8e2d5,gloss:.27},moss={color:0x696f64,gloss:.34};
    const stone={tex:'marble',color:0xd7d1c4,gloss:.41},ash={tex:'wood',color:0xb4926c};
    K.polyWalls(poly,y,y+3.099,{mat:ivory,inner:0xe8e2d8,thick:.082,openings});
    // The mezzanine ceiling ends before this shifted tenant. Its own
    // recessed slab covers the 1.1 m projection toward the atrium.
    K.slab(poly,y+3.061,{thick:.124,mat:0xc3b5a0,under:0xf0ece4,edgeMat:0xe5dbcd,walk:false});
    K.hpoly(stone,poly,y+.029,true);
    const blade=(s,t,length,ends,sign=false)=>{
      bar(s,t,length,.168,2.406,.531,ivory);
      bar(s,t-.072,length,.048,2.385,.029,copper);
      bar(s,t-.096,length-.157,.021,2.378,.019,opal);
      for(const [offset,width]of ends){
        const a=s+offset-width/2,b=a+width;
        wall(a,t,b,t,y+.024,y+2.394,{mat:{tex:'glass',color:0xb4c5bd},thick:.032});
        for(const u of [a,b])bar(u,t,.033,.078,.047,2.359,ash);
        for(const h of [.048,.836,1.742])bar((a+b)/2,t,width,.038,h,.028,copper);
        for(let i=0;i<Math.ceil(width/.084);i++){
          const u=a+.045+i*.084;
          bar(u,t,.027,.048,.851,.879,0xdaddd5);
        }
      }
      if(sign)sig(name,s,t-.112,y+2.664,1.827,.278,'W',{bg:null,fg:'#4d5145',pxPerM:203});
    };
    blade(-1.756,7.972,8.012,[[-3.427,1.142],[3.343,1.238]]);
    blade(4.208,7.464,3.861,[[-1.667,.509],[1.657,.527]],true);
    for(const m of [-1,1]){
      bar(-5.773,8.667+m*.594,.101,.043,.039,2.414,copper);
      bar(-5.837,8.667+m*.597,.038,.022,.26,1.889,opal);
    }
    bar(-5.767,8.667,.126,1.233,2.396,.043,copper);
    // Reception occupies the widest part of the irregular floor plate.
    // Its rolled end, the desktop and the supporting body share one plan.
    const shape=[];
    for(const m of [-1,1])for(let i=0;i<=10;i++){
      const a=PI*(i/10)+(m<0?PI:0);
      shape.push(Q(7.537+.217*Math.cos(a),8.822+.585*m+.217*Math.sin(a)));
    }
    K.prism(shape,y+.069,y+.966,{mat:ash,walkTop:false});
    K.prism(shape,y+.968,y+1.028,{mat:ivory,solid:false});
    K.detail({name,floor:'1M',poly,y0:y,y1:y+3.054},()=>{
      // Fluted timber, stone return and a blank visitor-facing panel.
      for(let j=0;j<18;j++)bar(7.304,8.306+j*.061,.032,.029,.161,.771,0xb6936b);
      bar(7.711,8.69,.133,.268,1.029,.036,moss);
      bar(7.713,8.69,.031,.038,1.066,.128,moss);
      bar(7.694,8.69,.041,.456,1.184,.287,moss);
      bar(7.719,8.69,.006,.404,1.206,.234,0x3b4642);
      for(let j=0;j<3;j++)bar(7.514,9.249-j*.031,.211,.018,1.031,.104,ivory);
      bar(7.511,9.215,.229,.113,1.031,.029,copper);
      f.diner(8.119,8.803,PI,4,false);
      for(let i=0;i<21;i++){
        const t=7.685+.047*i;
        bar(8.451,t,.037,.024,.106,2.705,ash);
      }
      bar(8.804,9.383,.119,1.079,.157,2.448,ash);
      bar(8.737,9.383,.043,.929,.213,2.319,ivory);
      bar(8.693,9.056,.082,.027,.832,.479,copper);
      // Narrow back-wall seating and flush privacy screens are offset
      // from the west entry walk. The thin map spur is a solid panel bank.
      for(let j=0;j<3;j++){
        const s=-3.872+j*.912;
        bar(s,9.122,.857,.36,.046,.329,ash,true);
        bar(s,9.105,.879,.417,.379,.079,moss);
        bar(s,9.264,.881,.071,.449,.407,moss);
      }
      f.diner(-3.872,9.051,-PI/2,7,true);
      for(const s of [-4.927,-.424,1.343,3.377,4.471]){
        const t=s<2?9.274:8.621;
        bar(s,t,.947,.029,.083,2.364,ash);
        bar(s,t-.025,.874,.036,.126,2.256,ivory);
        bar(s+.315,t-.061,.032,.059,.907,.374,copper);
        bar(s,t-.051,.543,.013,2.086,.024,moss);
      }
      for(let j=0;j<12;j++){
        const s=-2.622+j*.704;
        bar(s,9.971,.683,.128,.107,2.643,ash);
        bar(s,10.126,.689,.043,.196,2.444,ivory);
        bar(s,10.157,.629,.019,.242,2.349,0xb9c2ba);
        for(let i=0;i<5;i++)bar(s-.224+i*.112,10.182,.014,.036,.275,2.29,ivory);
      }
      bar(-1.744,8.262,7.724,.129,2.851,.088,ivory);
      bar(-1.744,8.265,7.657,.055,2.836,.027,opal);
      bar(4.973,7.828,5.098,.121,2.851,.088,ivory);
      bar(4.973,7.824,5.046,.041,2.836,.027,opal);
      for(const s of [-5.127,-3.41,-1.592,.361,1.719,3.33,4.669,6.363,7.513]){
        spot(s,s<2?8.927:s<6?8.316:8.729,2.822);
      }
    });
  }
  // The four domestic rooms in Shinsegae's 28 August 2024 launch.
  // The mezzanine registration compresses the 777 m² store into a
  // narrow perimeter band. Keep a continuous aisle along the vitrines.
  function mezzanineHouse(name,poly,y,entry){
    const f=diningFit(name,y);
    const {frame,bar,wood,dark,copper,opal,black}=f;
    const oak={tex:'wood',color:0xab825c,gloss:.36};
    const lime={tex:'marble',color:0xe2cfb9,gloss:.35};
    const parchment=0xeee4d3,mirror={color:0x84959a,gloss:.72};
    const knots=poly.map(([x,z])=>[(x-4)*AX+(z-137)*AZ,(x-4)*EX+(z-137)*EZ]);
    const back=s=>axis(s,knots.slice(1,5));
    const front=s=>axis(s,[knots[0],knots[7],knots[6],knots[5]]);
    const panes=[[-25.76,3.544],[-12.159,3.961],[-5.142,3.576],[6.237,4.715]];
    const openings=[{...entry,y1:y+2.43}];
    for(const [s,w]of panes){
      const [x,z]=Q(s,front(s));
      openings.push({x,z,w,y0:y+.306,y1:y+2.352});
    }
    K.polyWalls(poly,y,y+3.39,{mat:wood,inner:0xe1d5bd,thick:.086,openings});
    K.slab(poly,y+3.161,{mat:0xb2a083,under:0xede3d5,edgeMat:wood,walk:false,thick:.283});
    K.hpoly({tex:'wood',color:0xb98f6d,gloss:.38},poly,y+.028,true,[],R);
    for(const [s,w]of panes){
      const a=s-w/2,b=s+w/2;
      wall(a,front(a)-.033,b,front(b)-.033,y+.301,y+2.357,{mat:{tex:'glass',color:0xc1c9c0},thick:.033});
      for(const u of [a,b,s]){
        bar(u,front(u)-.024,.076,.141,.302,2.06,dark);
        bar(u,front(u)+.052,.034,.021,.306,2.047,copper);
      }
      for(const h of [.271,2.349])bar(s,front(s)-.016,w+.202,.15,h,.056,copper);
      bar(s,front(s)+.072,w+.124,.029,2.354,.017,opal);
      bar(s,front(s)-.155,w-.131,.271,.187,.142,oak,true);
      bar(s,front(s)-.144,w-.133,.284,.329,.029,lime);
    }
    const door=(entry.x-4)*AX+(entry.z-137)*AZ;
    for(const m of [-1,1]){
      const u=door+m*2.106;
      bar(u,front(u)-.054,.135,.244,.034,2.646,dark);
      bar(u,front(u)+.076,.033,.017,.076,2.564,copper);
      bar(u,front(u)-.028,.061,.049,2.662,.213,dark);
    }
    bar(door,front(door)-.047,4.346,.256,2.406,.427,dark);
    bar(door,front(door)+.091,4.249,.032,2.44,.017,copper);
    bar(door,front(door)-.072,4.083,.061,2.393,.021,opal);
    sig('BOONTHESHOP',door,front(door)+.092,y+2.673,2.483,.194,'E',
      {bg:null,fg:'#fff4d0',font:'serif',pxPerM:224});
    sig('M E Z Z A N I N E',door,front(door)+.092,y+2.518,1.68,.071,'E',
      {bg:null,fg:'#ead3b2',font:'serif',pxPerM:265});
    // Blind jambs and overhead transoms divide the rooms without
    // introducing door leaves across the compressed through-walk.
    for(const s of [-20.321,-6.463,2.866]){
      const a=back(s),b=front(s);
      bar(s,a+.239,.177,.343,.036,2.63,wood,true);
      bar(s,b-.143,.162,.193,.036,2.63,wood,true);
      bar(s,(a+b)/2,.184,b-a-.077,2.383,.491,wood);
      bar(s,(a+b)/2,.115,b-a-.443,2.37,.021,copper);
      bar(s,(a+b)/2,.041,b-a-.562,2.351,.027,opal);
    }
    K.detail({name,floor:'1M',poly,y0:y,y1:y+3.391},()=>{
      // Window mouldings and the recessed spotlight rail.
      for(const [s,w]of panes){
        const t=front(s)-.177;
        bar(s,t,w-.083,.171,2.273,.086,dark);
        bar(s,t,w-.221,.03,2.268,.012,opal);
        for(let i=0;i<6;i++){
          const u=s+(i-2.5)*(w-.44)/6;
          bar(u,t,.322,.153,.361,.083+Math.cos(i)*.016,parchment);
          const bank=frame(u,t);
          const h=.444+Math.cos(i)*.016;
          bank.disk(0,0,h,.054,.089,i%2?wood:copper,10);
          bank.disk(0,0,h+.089,.078,.129,i%3?parchment:0x42605d,10);
          bank.disk(0,0,h+.218,.047,.033,copper,10);
        }
      }
      for(let j=0;j<16;j++){
        const s=-27.543+j*2.4,t=(back(s)+front(s))/2;
        bar(s,t-.279,2.343,.091,2.792,.089,dark);
        for(const offset of [-.34,.257])f.spot(s+offset,t-.279,2.728);
      }
      // Each cabinet uses the actual changing depth along the outer
      // wall. The drawer pulls and all merchandise face toward the aisle.
      function cabinet(s,w,levels,tone=parchment){
        const t=back(s)+.141;
        const b=frame(s,t,PI/2);
        b.box(0,.135,.044,w,.341,.439,wood,true);
        b.box(0,.029,.49,w,.062,1.922,tone);
        for(const m of [-1,1]){
          b.box(m*(w/2-.035),.131,.437,.069,.357,2.226,wood);
          b.box(m*w*.247,.326,.091,w*.471,.068,.343,oak);
          b.box(m*w*.247,.372,.318,.22,.028,.028,copper);
        }
        b.box(0,.119,2.424,w,.314,.256,wood);
        for(const h of levels){
          b.box(0,.15,h,w-.059,.389,.037,lime);
          b.box(0,.332,h-.018,w-.097,.013,.029,copper);
          if(h>.58)b.box(0,.275,h-.016,w-.094,.039,.019,opal);
        }
        return b;
      }
      const colours=[0x3b403b,0xcec1a6,0x733d33,0x967765,0x2d333b,0xdedacb,0x495465];
      function sculpture(b,u,h,i){
        const m=colours[i%7];
        b.disk(u,.191,h,.113,.052,dark,10);
        b.disk(u,.191,h+.054,.046,.069,copper,9);
        for(let j=0;j<4;j++)b.disk(u,.191,h+.124+j*.046,.064+Math.sin(j+i)*.029,.047,m,10);
      }

      // Study. Recessed volumes, a small desk lamp and an upholstered
      // reading nook at the wide northern end.
      for(const [j,s]of [-27.288,-25.293,-21.562].entries()){
        const b=cabinet(s,1.846,[.472,.956,1.412,1.932,2.369],0x835d46);
        for(const [r,h]of [.509,.993,1.449,1.969].entries()){
          for(let i=0;i<9;i++){
            const u=(i-4)*.078+(j%2?.391:-.41);
            const height=.224+.028*((i*17+j*5+r)%5);
            b.box(u,.137,h,.071,.151,height,colours[(i+j+r)%7]);
            b.box(u,.218,h+height-.043,.041,.016,.018,0xcfae74);
          }
          if(r%2===0)sculpture(b,j%2?-.41:.287,h,j+r);
          else for(let i=0;i<3;i++)b.box(j%2?-.41:.237,.171,h+.04*i,.421,.215,.039,colours[j+i]);
        }
      }
      bar(-28.169,-8.081,.533,1.359,.049,.336,dark,true);
      bar(-28.191,-8.067,.596,1.378,.357,.106,0xac8170);
      bar(-28.468,-8.081,.15,1.37,.453,.519,0x946652);
      for(const m of [-1,1])bar(-28.181,-8.081+.608*m,.588,.127,.431,.209,0x895a41);
      f.diner(-28.139,-8.116,0,1);
      bar(-23.381,-9.257,1.492,.492,.077,.702,wood,true);
      bar(-23.381,-9.213,1.537,.617,.772,.063,oak);
      const lamp=frame(-23.904,-9.281);
      lamp.disk(0,0,.837,.112,.026,copper);
      lamp.disk(0,0,.863,.021,.293,dark);
      lamp.disk(0,0,1.154,.142,.158,opal);
      lamp.disk(0,0,1.312,.149,.015,copper);
      for(let i=0;i<4;i++)bar(-23.304,-9.191,.299,.267,.836+i*.036,.034,colours[i]);
      bar(-23.334,-9.637,1.477,.039,1.272,.974,dark);
      bar(-23.334,-9.604,1.357,.026,1.321,.871,parchment);
      for(let i=0;i<8;i++)bar(-23.841+i*.121,-9.583,.082,.023,1.445+.018*i,.394+.097*Math.cos(i),colours[(i+2)%7]);
      f.diner(-26.386,-8.923,-PI/2,4,false);
      // Dressing room. Shoes sit on individually contoured soles, with
      // a raised heel and two upper pieces. Garments hang from a brass rail.
      for(const [j,s]of [-18.845,-16.783].entries()){
        const b=cabinet(s,2.037,[.472,.964,1.455,1.933,2.331]);
        for(const [r,h]of [.509,1.001,1.492,1.97].entries())for(let i=0;i<5;i++){
          const u=(i-2)*.359;
          const hue=[0x372521,0x634137,0x29261f,0x916549][(r+i+j)%4];
          b.box(u,.207,h+.013,.241,.117,.023,black);
          b.disk(u+.116,.207,h+.013,.058,.023,black,9);
          b.box(u-.082,.207,h,.064,.113,.015,dark);
          b.disk(u+.11,.207,h+.036,.055,.044,hue,8);
          b.box(u,.207,h+.036,.216,.112,.057,hue);
          b.box(u-.033,.207,h+.092,.126,.105,.059,hue);
          b.box(u-.033,.207,h+.148,.075,.061,.009,black);
          if((r+i)%2)b.box(u+.032,.207,h+.109,.021,.121,.017,copper);
        }
      }
      for(const [j,s]of [-14.052,-11.416,-8.239].entries()){
        const t=back(s);
        bar(s,t+.281,2.36,.279,.041,.153,wood,true);
        bar(s,t+.257,2.367,.29,2.132,.337,wood);
        bar(s,t+.337,2.304,.027,2.119,.019,opal);
        bar(s,t+.352,2.317,.023,1.964,.032,copper);
        for(const m of [-1,1])bar(s+1.137*m,t+.289,.041,.239,.183,2.132,copper);
        for(let i=0;i<7;i++){
          const u=s-.948+i*.301,l=.627+.084*((i*3+j)%4);
          const hue=colours[(i*5+j)%7];
          bar(u,t+.352,.019,.019,1.781,.199,copper);
          for(const m of [-1,1]){
            tube([u,t+.352,1.799+y],[u,t+.352+.173*m,1.69+y],.023,oak);
            bar(u,t+.352+.151*m,.075,.084,l+.092,1.63-l,hue);
          }
          bar(u,t+.352,.101,.263,l,1.743-l,hue);
          bar(u,t+.481,.109,.023,l,.894*(1.733-l),hue);
          bar(u,t+.358,.124,.184,1.739,.072,hue);
        }
      }
      f.diner(-15.459,-9.192,-PI/2,3,false);
      f.diner(-9.887,-9.506,-PI/2-.379,6,false);
      // Living room. Draw the deep walnut frame, books and a clipped
      // wool rug on separate elevations to keep the door free.
      const rug={tex:'carpet',color:0x826451};
      bar(-1.226,-8.932,6.884,1.675,.031,.019,rug);
      bar(-1.226,-8.932,6.767,1.557,.051,.005,{tex:'carpet',color:0xcaa67c});
      bar(-1.226,-8.932,6.679,1.454,.057,.006,rug);
      for(const [j,s]of [-5.178,1.532].entries()){
        const b=cabinet(s,1.999,[.471,1.061,1.678,2.31],j?oak:parchment);
        for(let i=0;i<3;i++){
          const h=[.508,1.098,1.715][i];
          sculpture(b,i%2?.583:-.487,h,i+j);
          sculpture(b,i%2?.281:-.04,h,i+j+3);
          for(let k=0;k<4;k++)b.box(i%2?-.423:.499,.14,h+k*.05,.316-.011*k,.207,.048,colours[(k+i)%7]);
        }
      }
      const leather=0x9a5d3c;
      bar(-1.801,-9.661,3.071,.545,.041,.33,dark,true);
      bar(-1.801,-9.861,3.127,.177,.326,.623,leather);
      for(const m of [-1,1])bar(-1.801+m*1.475,-9.641,.167,.632,.345,.31,leather);
      for(let i=0;i<3;i++){
        const u=-2.701+i*.902;
        bar(u,-9.598,.889,.496,.368,.094,leather);
        bar(u,-9.778,.876,.156,.458,.455,0xad714f);
      }
      for(const x of [-2.733,-.885])f.diner(x,-9.524,PI/2,2+Math.round(x*2+6));
      bar(-1.732,-9.919,2.538,.037,1.173,1.233,wood);
      bar(-1.732,-9.884,2.423,.038,1.228,1.118,parchment);
      for(let j=0;j<13;j++)bar(-2.783+j*.175,-9.857,.16,.034,1.305+.156*Math.sin(j*.63)+.154,
        .479+.249*Math.cos(j*.56),[0x40433f,0xb48053,0x888576,0x616e71][Math.floor(j/4)]);
      // Powder room. Mirror bays are framed by frosted light strips
      // with bottles, tester trays and boxes at working height.
      for(const [j,s]of [4.426,6.637,8.844].entries()){
        const b=cabinet(s,1.531,[.679,2.351],0xb79878);
        b.box(0,.07,.897,1.391,.037,1.349,dark);
        b.box(0,.093,.935,1.24,.026,1.27,mirror);
        for(const m of [-1,1])b.box(m*.581,.119,.937,.037,.027,1.265,opal);
        b.box(0,.153,.461,1.459,.314,.229,wood);
        b.box(0,.155,.711,1.476,.427,.129,lime);
        for(let i=0;i<7;i++){
          const u=-.608+i*.203,h=.103+.039*((i+j)%3);
          b.box(u,.235,.839,.18,.128,.031,dark);
          b.disk(u,.235,.871,.04,h,colours[(i+j)%7],9);
          b.disk(u,.235,.871+h,.021,.04,copper,9);
          b.disk(u,.235,.911+h,.027,.026,black,9);
        }
      }
      f.diner(5.528,-9.641,-PI/2,4,false);
      bar(9.805,-8.883,.117,1.648,.117,2.383,oak);
      bar(9.739,-8.883,.044,1.469,.216,2.169,mirror);
      for(const m of [-1,1])bar(9.705,-8.883+m*.618,.031,.042,.253,2.081,opal);
    });
  }
  // South of the 1M court. Guide coordinates still set the stepped
  // returns and door axes. Only the two shop lips and the public PSR
  // vestibule move inwards to fit human-scale furniture on this plan.
  function southSalon(name,kind,poly,y,entry){
    const f=diningFit(name,y),{bar,frame,opal,copper,wood,dark,black}=f;
    const restaurant=name==='트웰브 강남',studio=kind==='rugs';
    const cream=0xeee6d8,oak={tex:'wood',color:0xad865b,gloss:.36};
    const marble={tex:'marble',color:0xddd2c2,gloss:.43},shale={color:0x41473e,gloss:.53};
    const front=kind==='psr'?8.481:7.765;
    const door=(entry.x-4)*EX+(entry.z-137)*EZ;
    const width=restaurant?2.096:studio?3.293:1.548;
    const timber=restaurant?dark:studio?oak:shale;
    const lower=restaurant?2.296:2.383;
    const openings=[{x:entry.x,z:entry.z,w:width,y0:y,y1:y+lower}];
    const lights=restaurant?[1.46,5.204]:[];
    for(const t of lights){
      const [x,z]=Q(front,t);
      openings.push({x,z,w:t<2?1.411:.788,y0:y+.495,y1:y+2.173});
    }
    K.polyWalls(poly,y,y+3.388,{mat:timber,inner:restaurant?wood:studio?cream:0xe0d9c7,thick:.079,openings});
    K.slab(poly,y+3.132,{mat:wood,under:restaurant?{color:0x634437,gloss:.72}:cream,
      thick:restaurant?.218:.251,edgeMat:timber,walk:false});
    K.hpoly(restaurant?{tex:'wood',color:0x9e6e4d,gloss:.45}:studio?marble:{tex:'carpet',color:0xab9982},
      poly,y+.029,true,[],R);
    for(const m of [-1,1]){
      const t=door+m*(.044+width/2);
      bar(front+.023,t,.227,.121,.023,2.787,timber);
      bar(front-.103,t,.054,.021,.049,2.683,copper);
    }
    bar(front+.017,door,.26,width+.21,lower-.024,.448,timber);
    bar(front-.076,door,.041,width-.106,lower-.032,.027,opal);
    bar(front-.123,door,.021,width+.135,lower+.411,.022,copper);
    sig(restaurant?'TWELVE':studio?'JAIPUR RUGS':'PSR',front-.119,door,y+lower+.214,
      restaurant?1.33:studio?2.061:.673,.221,'N',{bg:null,fg:studio?'#332617':'#ffebbf',font:'serif',pxPerM:221});
    for(const t of lights){
      const w=t<2?1.411:.788;
      wall(front+.039,t-w/2,front+.039,t+w/2,y+.491,y+2.175,{mat:{tex:'glass',color:0xe3c7b1},thick:.027});
      for(const a of [t-w/2,t+w/2,...(w>1?[t]:[])])bar(front+.032,a,.114,.037,.468,1.817,copper);
      for(const h of [.477,1.022,2.171])bar(front+.032,t,.102,w+.037,h,.033,copper);
      bar(front-.094,t,.159,w+.073,.406,.073,marble);
    }
    function trim(s,t,w){
      bar(s,t,.146,w,2.582,.296,timber);
      bar(s-.036,t,.101,w-.038,2.562,.029,copper);
      bar(s-.094,t,.036,w-.133,2.546,.017,opal);
    }
    function banquet(s,t,width,colour){
      bar(s,t,.503,width,.041,.324,dark,true);
      bar(s+.217,t,.137,width,.29,.719,colour);
      const n=Math.round(width/.736);
      for(let i=0;i<n;i++){
        const u=t+width*((i+.5)/n-.5);
        bar(s-.061,u,.511,width/n-.021,.36,.11,colour);
        bar(s+.122,u,.148,width/n-.023,.466,.521,colour);
        bar(s+.054,u,.012,width/n-.031,.923,.008,0xe5cca4);
      }
      for(const m of [-1,1]){
        bar(s-.017,t+(width/2-.042)*m,.527,.084,.364,.328,colour);
        bar(s-.022,t+(width/2-.042)*m,.459,.076,.696,.024,wood);
      }
    }
    function paper(s,t,h,r){
      const {disk}=frame(s,t);
      disk(0,0,h,.103,.023,copper);
      disk(0,0,h+.019,.019,.328,copper,9);
      disk(0,0,h+.276,r,.195,opal);
      for(const j of [0,1])disk(0,0,h+.271+j*.198,r+.003,.013,copper);
      disk(0,0,h+.484,.024,.033,copper);
    }
    if(restaurant){
      // Warm wood and lacquer, leather, brass and paper are from the
      // project designer's account. The seating count fits the model.
      trim(10.691,3.158,5.634);
      banquet(10.343,3.059,5.016,0x844932);
      const tables=[1.416,3.011,4.729];
      for(const [i,t]of tables.entries()){
        const b=frame(9.486,t);
        b.disk(0,0,.037,.307,.037,dark,15);
        b.disk(0,0,.067,.064,.618,copper,10,true);
        b.disk(0,0,.676,.412,.061,wood,22);
        b.disk(0,0,.721,.417,.041,marble,22,true);
        if(i!==1)f.diner(10.157,t,PI-.104*i,3+i);
      }
      bar(9.959,6.601,1.203,.606,.044,.906,wood,true);
      bar(9.91,6.589,1.274,.676,.951,.087,marble);
      bar(9.295,6.579,.034,.524,.103,.766,oak);
      K.detail({name,floor:'1M',poly,y0:y,y1:y+3.36},()=>{
        // Set the art and edge seams behind the leather backrest.
        for(let j=0;j<29;j++){
          const t=.486+j*.194;
          bar(10.734,t,.042,.017,.129,2.506,dark);
          if(j%4===0)bar(10.701,t,.029,.019,1.189,1.264,copper);
        }
        for(let j=0;j<7;j++)bar(9.288,.697+j*.811,2.513,.027,2.857,.063,copper);
        bar(8.116,3.091,.224,5.583,2.713,.216,wood);
        bar(8.153,3.091,.041,5.388,2.707,.022,opal);
        for(const [i,t]of tables.entries()){
          f.spot(9.403,t,2.828);
          const b=frame(9.507,t);
          for(const [r,h,k]of [[.137,.766,.023],[.111,.789,.009],[.061,.798,.011]])
            b.disk(0,.137,h,r,k,h>.79?0xc9905c:cream);
          for(const u of [-.187,.187])b.box(u,.122,.764,.014,.218,.013,copper);
          b.disk(.226,-.048,.765,.046,.072,cream,10);
          b.disk(.226,-.048,.835,.039,.005,0x694134,10);
          paper(9.333,t-.166,.765,.117);
          bar(10.704,t,.064,1.219,1.268,1.079,copper);
          bar(10.659,t,.038,1.126,1.307,1.006,cream);
          for(let k=0;k<8;k++)bar(10.624,t+(k-3.5)*.11,.034,.101,1.459+.084*Math.cos(k*.986),
            .427+.093*Math.sin(k+i),[0x4a5e56,0x9a674e,0xc1966f,0x504339][Math.floor(k/2)]);
        }
        paper(9.615,6.756,1.045,.127);
        for(let j=0;j<5;j++)bar(9.693+j*.048,6.457,.044,.287,1.043,.059+j*.013,dark);
        bar(10.119,6.503,.057,.304,1.043,.222,shale);
      });
      return;
    }
    if(!studio){
      // Only the public approach and waiting alcove. The room behind
      // the privacy screens remains closed to the public route.
      bar(10.706,-6.413,.146,2.389,.064,2.614,wood);
      trim(10.595,-6.418,2.314);
      banquet(10.244,-6.431,1.917,0xc0a78d);
      f.diner(10.058,-6.742,PI-.174,2);
      bar(9.543,-5.412,1.17,.429,.024,2.618,shale,true);
      bar(9.472,-5.651,.894,.061,.096,2.551,wood);
      bar(9.473,-5.689,.726,.032,.183,2.426,oak);
      bar(9.195,-5.722,.027,.044,.911,.466,copper);
      bar(9.344,-7.556,1.826,.238,.047,2.617,wood,true);
      bar(9.333,-7.418,1.609,.051,.137,2.449,cream);
      bar(9.341,-7.374,1.508,.038,.991,1.163,dark);
      bar(9.334,-7.344,1.421,.021,1.031,1.087,0x3b4848);
      K.detail({name,floor:'1M',poly,y0:y,y1:y+3.3},()=>{
        for(let i=0;i<12;i++)bar(8.742+i*.109,-7.315,.084,.035,
          1.182+.082*Math.sin(.4*i),.596+.121*Math.cos(.83*i),i%3?0xb38965:0xe8d1ae);
        bar(10.641,-6.392,.068,1.764,1.311,.963,dark);
        bar(10.582,-6.392,.051,1.668,1.357,.869,cream);
        sig('PSR',10.554,-6.391,y+1.787,.714,.199,'N',{bg:null,fg:'#624b32',font:'serif',pxPerM:231});
        for(const t of [-7.057,-6.579,-6.1,-5.618])f.spot(9.284,t,2.797);
      });
      return;
    }

    // Four suspended and sixteen rolled pieces beside a 4 by 4 swatch
    // cabinet. All textile motifs are newly drawn for this reconstruction.
    const loom=K.texture('ccWovenSamples',768,768,(g,w,h)=>{
      const ground=['#b28266','#637c77','#c7b492','#b5a393','#788491','#ad8658','#8d645d','#c9bfa9'];
      const thread=['#e4d5bb','#af9474','#54615c','#68564d','#5a6473','#d3af8f'];
      for(let j=0;j<16;j++){
        const left=(j%4)*192,top=Math.floor(j/4)*192;
        g.fillStyle=ground[(j*5+Math.floor(j/4))%8];
        g.fillRect(left,top,192,192);
        for(let i=0;i<6;i++){
          g.lineWidth=i%2?1.5:2.5;
          g.strokeStyle=thread[(i+j)%6];
          g.strokeRect(left+3+i*2,top+3+i*2,186-i*4,186-i*4);
        }
        for(let row=0;row<8;row++)for(let col=0;col<6;col++){
          const x=left+28+col*27,y=top+26+row*20;
          const c=thread[(j+col+row)%6];
          g.fillStyle=c;
          g.beginPath();
          g.moveTo(x-12,y);g.lineTo(x,y-9);g.lineTo(x+12,y);g.lineTo(x,y+9);g.closePath();
          g.fill();
          g.fillStyle=ground[(j+row)%8];
          g.fillRect(x-5,y-4,10,8);
          g.fillStyle=thread[(j*3+2)%6];
          g.fillRect(x-2,y-2,4,4);
        }
      }
      for(let i=0;i<768;i+=3){
        g.fillStyle='rgba(47,27,14,.17)';g.fillRect(i,0,1,h);
        g.fillStyle='rgba(255,233,205,.28)';g.fillRect(0,i,w,1);
      }
    });
    trim(9.633,-2.453,4.968);
    bar(9.651,-2.418,.233,5.069,.089,2.46,oak,true);
    bar(9.457,-3.198,.432,3.241,.087,.416,wood,true);
    bar(9.451,-3.198,.457,3.284,.509,.069,oak);
    bar(9.514,-.786,.227,1.497,.283,2.09,dark);
    f.diner(8.876,-4.444,-.404,6,false);
    K.detail({name,floor:'1M',poly,y0:y,y1:y+3.39},()=>{
      const textile=(s,t,h,w,d,tile,fold=0)=>{
        const u=((tile%4)*192+2)/768,v=(Math.floor(tile/4)*192+2)/768;
        const count=fold?12:1;
        const p=(i,height)=>{const [x,z]=Q(s-fold*Math.cos(i*PI*.5),t+w*(i/count-.5));return [x,y+height,z];};
        for(let i=0;i<count;i++){
          const a=u+(188/768)*i/count,b=u+(188/768)*(i+1)/count;
          K.quad(loom,[p(i,h),p(i+1,h),p(i+1,h+d),p(i,h+d)],[-AX,0,-AZ],[[a,v],[b,v],[b,v+188/768],[a,v+188/768]]);
        }
      };
      bar(9.331,-3.171,.047,3.242,2.449,.044,copper);
      for(let i=0;i<4;i++){
        const t=-4.401+.813*i;
        f.spot(8.938,t,2.789);
        bar(9.391,t,.169,.037,2.455,.069,dark);
        bar(9.402,t,.05,.794,.67,1.788,{tex:'carpet',color:0xc9b490});
        textile(9.344,t,.692,.786,1.766,i*4+i,.029);
        for(let j=0;j<17;j++){
          const v=t+(j-8)*.044;
          bar(9.355-.026*Math.cos((j+1)*1.12),v,.013,.018,.631,.082+(j%2)*.024,cream);
        }
      }
      for(let j=0;j<16;j++){
        const row=Math.floor(j/4),col=j%4;
        const t=-1.307+col*.347,h=.383+row*.473;
        textile(9.396,t,h,.307,.421,j);
        bar(9.37,t,.087,.065,h+.39,.052,copper);
        const b=frame(9.308,-4.617+j*.189);
        const tone=[0xb28266,0x637c77,0xc7b492,0xb5a393,0x788491,0xad8658,0x8d645d,0xc9bfa9][j%8];
        b.disk(0,0,.117,.082,.383,tone,10);
        b.disk(0,0,.498,.05,.007,cream,10);
        b.disk(0,0,.503,.024,.005,dark,8);
        b.disk(0,0,.31,.085,.038,cream,10);
      }
      f.spot(8.844,-.706,2.789);
    });
  }
  const hosUpperCell=(name,coords,face,kind,y,fn=H1)=>{
    // Keep whole furnished rooms, moving their fronts just clear of the verified court landings.
    const shift=name==='분더샵 메자닌'?-1.4:name==='신세계안피부과'?1.1:0;
    // Retain every display while fitting the west wing clear of JW's y6 hotel rooms.
    // Keep the cellar's oak finish and wall inside the deck notch beside the longer stair.
    const cellT=t=>name==='분더샵 메자닌'?-7+(t+shift+7)*.78:t+shift;
    const P=(s,t)=>{const[a,b]=reg(s,t);return Q(a,cellT(b));};
    const upperPoly=(points,f)=>points.map(q=>P(...f(...q)));
    const poly=upperPoly(coords,fn),pts=coords.map(q=>fn(...q));
    const salon=kind==='rugs'||kind==='psr'||name==='트웰브 강남';
    if(kind==='psr'){
      // Recover a full door-width public vestibule in the recess.
      // Keep the stepped returns and the shop on its other side.
      const end=reg(...HM(1304,973))[1];
      const west=-7+(reg(...HM(1382,1008))[1]-1.4+7)*.78;
      const [a,b]=[reg(...HM(1304,973))[0],reg(...HM(1382,1008))[0]];
      poly.splice(1,2,Q(a,end),Q(8.481,end),Q(8.481,west),Q(b,west));
    }else if(salon){
      for(let i=0;i<coords.length;i++)if(coords[i][1]===894)
        poly[i]=Q(7.765,reg(...pts[i])[1]);
    }
    const s0=Math.min(...pts.map(q=>q[0])),s1=Math.max(...pts.map(q=>q[0])),t0=Math.min(...pts.map(q=>q[1])),t1=Math.max(...pts.map(q=>q[1]));
    const sourceDoor={'와인셀라':[1482.5,1117],'분더샵 메자닌':[1385.225,700],'트웰브 강남':[1134,894],'PSR':[1342,973]}[name];
    const [ss,tt]=sourceDoor?fn(...sourceDoor):[face==='N'?s0:face==='S'?s1:(s0+s1)/2,face==='E'?t1:face==='W'?t0:(t0+t1)/2];
    const door=salon?Q(kind==='psr'?8.481:7.765,reg(ss,tt)[1]):P(ss,tt),frontWidth=face==='N'||face==='S'?t1-t0:s1-s0;
    const openings=[{x:door[0],z:door[1],w:Math.min(4.2,frontWidth-1),y0:y,y1:y+2.9}];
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
    if(kind==='wine')return cellarEnvelope(poly,y,openings[0]);
    if(name==='윤해운대갈비')return galbiHouse(name,poly,openings,y);
    if(name==='고량주관')return baijiuHouse(name,poly,openings,y);
    if(kind==='fashion')return mezzanineHouse(name,poly,y,openings[0]);
    if(kind==='office')return clinicReception(name,poly,y,openings);
    if(gallery)return houseGallery(name,poly,y,openings[0],reg(ss,tt)[1]);
    if(salon)return southSalon(name,kind,poly,y,openings[0]);
  };
  hosUpperCell('윤해운대갈비',[[1248,251],[1445,251],[1445,474],[1353,474],[1353,577],[1248,577]],'S','food',Y1);
  hosUpperCell('고량주관',[[1498,251],[1626,251],[1626,474],[1498,474]],'S','food',Y1);
  // The narrow L'Occitane sliver at the left crop of this guide is the
  // full plaza store in hallR20, beside the shared 1F passage.
  linkedBars('바위파스타바',Y1,false);
  linkedBars('피어커피',Y1,true);
  // The House and department-store 1F guides both put a men's/women's
  // restroom entrance against the cellar's north edge. The schematic fit
  // narrows this doorway and the Famille stair cuts into the rear of the bay.
  // Model only the supported entrance before that stair, keeping its landing clear.
  {
    const [front, right] = reg(...H1(1194,712));
    const [, left] = reg(...H1(1262,712));
    // The former back wall stopped the left side of the stair exit.
    // Keep the guide's flared entrance but pull only its hidden rear
    // back by 0.50 m to leave the landing clear across all 3.7 m.
    const back = 4.85, middle = (left+right)/2;
    const mouthLeft=left-.32,mouthRight=right+.32;
    const tile={tex:'marble',color:0xd2c4ab,gloss:.32};
    const trim={tex:'wood',color:0x765136,gloss:.37};
    const finish={mat:tile,thick:.063};
    wall(front,mouthLeft,back,left,Y1,Y1+3.207,finish);
    wall(front,mouthRight,back,right,Y1,Y1+3.207,finish);
    wall(back,left,back,right,Y1,Y1+3.207,{mat:tile,mat2:trim,thick:.091});
    wall(front,mouthLeft,front,mouthRight,Y1+2.265,Y1+3.206,{mat:trim,thick:.137});
    sig('화장실',front-.079,middle,Y1+2.53,.752,.177,'N',{bg:null,fg:'#f7eedb',pxPerM:197});
    const ceiling=[Q(front,mouthLeft),Q(back,left),Q(back,right),Q(front,mouthRight)];
    K.slab(ceiling,Y1+2.841,{mat:trim,under:0xeee6d7,thick:.113,walk:false});
    for(const t of [mouthLeft,mouthRight]){
      box(front,t,.144,.069,Y1,2.317,trim,{solid:false});
      box(front-.079,t,.032,.023,Y1+.061,2.195,0xb79867,{solid:false});
    }
    box(front+.117,middle,.061,1.215,Y1+2.245,.039,{tex:'emit',color:0xffe5c1},{solid:false});
    box(back-.058,middle,.028,.714,Y1+.019,2.179,trim,{solid:false});
    box(back-.081,middle,.022,.619,Y1+.064,2.104,0xad8859,{solid:false});
    box(back-.102,middle+.209,.038,.031,Y1+.808,.376,0xc8ae86,{solid:false});
    box(back+.074,middle,.066,.752,Y1+.037,2.843,trim,{solid:false});
    for(let j=0;j<5;j++)box(back+.121,middle-.288+.143*j,.031,.027,Y1+.054,2.821,0x996e45,{solid:false});
    K.zone({name:'화장실 입구',floor:'1F',sub:'남자 화장실 · 여자 화장실 · 와인셀러 앞',
      poly:[Q(front,mouthLeft),Q(back,left),Q(back,right),Q(front,mouthRight)],y0:Y1,y1:Y1+2.80,priority:12});
  }
  // Retain the L-shaped gallery and its north approach. In the registered plan,
  // the x1153–1358 spur lay behind the solid stair return at t=6.7.
  hosUpperCell('와인셀라',[[1359,1117],[1608,1117],[1608,702],[1759,702],[1759,1338],[1359,1338]],'N','wine',Y1);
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
  K.stairs(...Q(foot,9.81),...Q(head,9.81),{w:3.7,ya:familleY,yb:Y1,mat:stone,nosing:{color:0xa88a60,gloss:.64},rails:false});
  K.slab(QR(6.6,7.96,head,11.66),Y1,{mat:stone,thick:.16});
  K.zone({name:'하우스 오브 신세계',floor:'1F',sub:'파미에스테이션 · 와인셀러 연결 계단',
    poly:QR(4,7.96,13.2,11.66),y0:familleY,y1:Y1+2.4,priority:13,streetAccess:false});
  const brass={color:0xb49661,gloss:.68};
  for(const [t,son]of [[8.017,-1],[11.592,1]]){
    // Keep a continuous grasp line to the landing without free ends.
    const rail=[[12.49,familleY+.173],[12.49,familleY+.84],[12.417,familleY+.938],
      [foot,familleY+.938],[head,Y1+.938],[6.481,Y1+.938],[6.418,Y1+.861],[6.418,Y1+.111]];
    for(let i=1;i<rail.length;i++)
      tube([rail[i-1][0],t,rail[i-1][1]],[rail[i][0],t,rail[i][1]],.046,brass);
    for(let j=0;j<6;j++){
      const s=foot-.154-j*.769,h=familleY+(Y1-familleY)*(foot-s)/(foot-head);
      tube([s,t,h+.769],[s,t,h+.941],.033,brass);
      tube([s,t,h+.769],[s,t+son*.136,h+.769],.036,brass);
    }
    for(const [s,y]of [[12.49,familleY],[6.418,Y1]]){
      box(s,t,.078,.077,y,.186,brass,{solid:false});
      box(s,t,.125,.122,y,.041,0x484034,{solid:false});
    }
  }
  box(6.564,9.825,.174,3.827,3.661,.494,{tex:'wood',color:0x664435},{solid:false});
  box(6.651,9.825,.058,3.791,3.659,.031,brass,{solid:false});
  box(6.649,9.825,.061,3.803,4.093,.022,brass,{solid:false});
  sig('1F   와인셀러',6.666,9.825,3.884,1.416,.194,'S',{bg:null,fg:'#fff3db',pxPerM:222});
  // Nov 7 walk 279–281 and Nov 22 1298–1304. The paired belts meet
  // the Famille apron side by side, centred on t=14.85.
  K.zone({name:'하우스 오브 신세계',sub:'푸드홀 ↔ 파미에스테이션 · JAJU',floor:'B1',
    poly:entryWell,y0:foodLevel,y1:familleY,priority:12,streetAccess:false,shop:false});
  for(const [t,dir] of [[14.01,'up'],[15.69,'down']]){
    K.escalator(...Q(2.6,t),...Q(13.44,t),{ya:foodLevel,yb:familleY,w:1.18,dir,sideMat:0x22272a});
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
  wall(8.7,6.7,10.85,6.7,familleY,YM-.23,{mat:'ccCellarOak',mat2:0x2a2928,thick:.16});
  // Projecting to Famille coordinates, s=17 ended 1.42 m beyond
  // the JF1 wall into the shopfront and the narrow exit beside JAJU.
  // Keep the floor shared, but terminate both wall returns under the lintel.
  const jamb=15.49;
  wall(10.85,6.7,jamb,6.7,familleY,5.4,{mat:0x2a2928,thick:.16});
  wall(2.6,17.2,jamb,17.2,foodLevel,5.4,{mat:0x2a2928,thick:.16});
  // Direction and destination are read from both approaches. The
  // slim through-lit mullion is mounted to the stepped central pier.
  const panelWood={tex:'wood',color:0x815438,gloss:.37};
  const pillarReveal={color:0x2a2420,gloss:.56};
  box(10.092,12.25,6.211,.581,familleY,5.4-familleY,panelWood);
  box(13.094,12.25,.361,1.111,familleY,5.4-familleY,panelWood);
  box(13.278,12.25,.079,1.061,familleY+.107,6.391,0x765036,{solid:false});
  for(const t of [11.746,12.754]){
    box(13.323,t,.037,.027,familleY+.088,6.55,brass,{solid:false});
    box(13.332,t,.039,.016,familleY+.186,5.833,pillarReveal,{solid:false});
  }
  for(const h of [.089,.873,2.258,3.749,5.087,6.498]){
    box(13.324,12.25,.022,1.039,familleY+h,.016,0x3b261f,{solid:false});
    box(13.327,12.25,.029,1.039,familleY+h+.016,.007,brass,{solid:false});
  }
  box(13.342,12.25,.053,.962,familleY+1.057,1.071,0x41372e,{solid:false});
  box(13.367,12.25,.03,.019,familleY+1.146,.905,brass,{solid:false});
  for(const h of [1.104,2.069])box(13.373,12.25,.032,.891,familleY+h,.019,brass,{solid:false});
  for(const [t,tag,sub]of [[12.01,'↖ 1F','와인셀러'],[12.49,'B1 ↘','푸드홀']]){
    sig(tag,13.38,t,familleY+1.743,.354,.171,'S',{bg:null,fg:'#f6deb6',pxPerM:291});
    sig(sub,13.38,t,familleY+1.408,.377,.115,'S',{bg:null,fg:'#fff5db',pxPerM:307});
  }
  box(13.367,12.25,.083,.145,familleY+2.642,1.696,pillarReveal,{solid:false});
  box(13.425,12.25,.066,.082,familleY+2.716,1.553,{tex:'emit',color:0xffe9bb},{solid:false});
  for(const h of [2.617,4.317])box(13.434,12.25,.155,.153,familleY+h,.047,brass,{solid:false});
  // The glass-block clerestory closes onto the escalator soffit. Carry
  // the returns back to the lower landing so the street sky cannot show.
  // Under the 1M overhang (s < 10.85, t < 9.02) the 1M slab is the lobby ceiling; a fascia closes the step.
  const lobbyRoof=[Q(10.85,6.7),Q(jamb,6.7),Q(jamb,17.2),Q(9,17.2),Q(9,9.02),Q(10.85,9.02)];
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
  // The south return of the clinic stops inboard of the walnut
  // balustrade. Close the open strip over the last stair treads to
  // the adjoining soffit, then turn the face up at the higher lintel.
  const returnT=reg(...HM(683,925))[1]+1.1;
  const sEnd=reg(...HM(683,925))[0];
  const stairCap=[[6.1,returnT],[sEnd,returnT],[sEnd,returnT-1.1],
    [9.005,returnT-1.1],[9.005,11.822],[6.1,11.822]].map(p=>Q(...p));
  K.slab(stairCap,4.452,{thick:.182,under:0xe7decd,mat:0xa59178,edgeMat:0x4d3625,walk:false});
  wall(9,returnT,9,11.793,4.267,5.399,{mat:{tex:'wood',color:0x473529},thick:.037,solid:false});
  wall(9,returnT,10.846,returnT,4.266,5.398,{mat:0x544637,thick:.034,solid:false});
  // The glass blocks are recessed into a solid end wall.
  // Each has a light well, a shaped bevel and a separate glass face.
  const lintel={tex:'darkstone',color:0x373230,gloss:.51};
  const sash={color:0x54504a,gloss:.39};
  box(10.777,14.449,.129,3.888,2.314,3.086,lintel,{solid:false});
  box(10.818,16.775,.154,.739,2.311,3.089,lintel,{solid:false});
  box(10.862,14.45,.149,3.858,2.299,.571,0x272626,{solid:false});
  for(const h of [2.323,2.853])box(10.951,14.45,.038,3.848,h,.027,brass,{solid:false});
  sig('HOUSE OF SHINSEGAE',10.947,14.45,2.659,2.893,.179,'S',
    {bg:null,fg:'#fff2d7',font:'serif',pxPerM:202});
  sig('F O O D   H A L L',10.947,14.45,2.442,1.496,.11,'S',
    {bg:null,fg:'#f8e6c6',font:'serif',pxPerM:226});
  const arch=(t,h,s=10.859)=>{
    const [x,z]=Q(s,t);
    return [x,h,z];
  };
  const transom=[[-1.885,2.886],[1.885,2.886],[1.885,4.369],[1.264,5.03],[-1.264,5.03],[-1.885,4.369]];
  for(let i=0;i<transom.length;i++){
    const [u,h]=transom[i],[v,g]=transom[(i+1)%transom.length];
    tube([10.944,14.45+u,h],[10.944,14.45+v,g],.039,brass);
    tube([10.919,14.45+u*1.016,h+.013],[10.919,14.45+v*1.016,g+.013],.072,sash);
  }
  const lens=K.texture('ccBeltGlassWells',128,128,(g,w,h)=>{
    const grad=g.createRadialGradient(58,53,6,64,63,81);
    grad.addColorStop(0,'#ede8d7');grad.addColorStop(.73,'#d0c8b9');
    grad.addColorStop(1,'#967f5e');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let j=2;j<124;j+=4){
      g.lineWidth=1.7;g.beginPath();g.moveTo(j,0);
      g.bezierCurveTo(j-4,36,j+5,92,j,128);
      g.strokeStyle='rgba(238,243,239,.44)';g.stroke();
    }
    for(let i=0;i<7;i++){
      g.lineWidth=i%2?1:2;
      g.strokeStyle=i%2?'rgba(53,47,40,.13)':'rgba(255,243,220,.67)';
      g.strokeRect(i*2,i*2,w-i*4,h-i*4);
    }
  });
  for(let j=0;j<10;j++){
    const width=18-2*Math.max(0,j-6),base=2.904+.21*j;
    for(let i=0;i<width;i++){
      const t=14.45+.207*(i-(width-1)/2);
      const inset=(r,s)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>arch(t+a*r,base+.103+b*r,s));
      const rim=inset(.098,10.858),face=inset(.086,10.902);
      const light={tex:'emit',color:[0xe5d8bc,0xf4e6c8,0xe7e3d6,0xddd6c2][(i+3*j)%4]};
      K.quad(light,rim,[AX,0,AZ]);
      for(let h=0;h<4;h++){
        const k=(h+1)%4,nx=[0,.8,0,-.8][h],ny=[-.8,0,.8,0][h];
        K.quad(h===2?light:{color:h===0?0xa79e8b:0xd6cfbd,gloss:.79},
          [rim[h],rim[k],face[k],face[h]],[.6*AX+nx*EX,ny,.6*AZ+nx*EZ]);
      }
      K.quad({tex:lens,gloss:.74},face,[AX,0,AZ]);
      K.quad({tex:'glass',color:0xe5e6d8},inset(.082,10.909),[AX,0,AZ]);
    }
  }
  // Reveal the overhead sign from the JAJU side. The long panel and
  // wall piers are built on the edge of the opening, clear of the belts.
  for(const t of [12.525,16.385]){
    box(10.907,t,.193,.066,2.317,3.074,sash,{solid:false});
    box(11.008,t,.024,.033,2.378,2.891,brass,{solid:false});
  }
  // Permanent side linings keep the entire stair enclosed when details stream out.
  wall(6.35,7.86,10.85,7.86,familleY,YM-.23,{mat:0x3c3531,thick:.09});
  wall(10.85,7.86,12.65,7.86,familleY,5.4,{mat:0x3c3531,thick:.09});
  wall(6.35,11.77,12.65,11.77,familleY,5.4,{mat:0x3c3531,thick:.09});
  function makeLobbyFinish(){
    const plate=(s,t,w,d,h,l,mat)=>box(s,t,w,d,h,l,mat,{solid:false});
    const night={tex:'emit',color:0xffe7bc},shadow=0x25211c;
    // Recessed stair soffit. Its trim fits the lower of the old
    // mezzanine overhang and the adjacent glass-block header.
    plate(8.605,9.828,4.477,3.842,4.133,.116,0xe6ddcc);
    plate(10.831,10.381,.049,2.743,4.125,1.263,panelWood);
    plate(9.923,11.706,1.82,.035,4.13,1.023,panelWood);
    for(const h of [4.151,4.249,5.19])plate(10.865,10.354,.037,2.767,h,.042,brass);
    for(const t of [8.018,11.589]){
      plate(8.592,t,4.471,.12,4.074,.093,shadow);
      plate(8.584,t,4.442,.046,4.065,.021,night);
    }
    function pin(s,t,h,r=.083){
      const [x,z]=Q(s,t);
      K.cyl({x,z,y:h-.073,r:r+.044,h:.074,mat:0x2e2825,seg:14,solid:false});
      K.cyl({x,z,y:h-.079,r:r+.019,h:.022,mat:brass,seg:14,solid:false});
      K.cyl({x,z,y:h-.081,r,h:.013,mat:night,seg:14,solid:false});
    }
    for(const s of [6.735,8.11,9.447,10.621])for(const t of [8.681,10.858])pin(s,t,4.135);
    // Shallow panels are scribed to the lower and upper portions of each
    // wall. Mount the wall lamps to their backs instead of suspending them.
    const tread=s=>Y1-(Y1-familleY)*Math.max(0,s-head)/(foot-head);
    const mount=(s,t,h,side)=>{
      plate(s,t,.229,.066,h-.215,.421,shadow);
      plate(s,t+side*.037,.201,.044,h-.183,.368,brass);
      plate(s,t+side*.071,.142,.05,h-.121,.25,shadow);
      const [x,z]=Q(s,t+side*.107);
      K.dome({x,z,y:h,rx:.091,ry:.152,rz:.087,mat:night,seg:10,rings:5,hemi:false});
      for(const offset of [-.172,.143])plate(s,t+side*.112,.079,.083,h+offset,.026,brass);
    };
    for(const [t,side]of [[7.915,1],[11.713,-1]]){
      for(let j=0;j<9;j++){
        const s=6.699+j*.694,ceiling=s<10.791?4.128:5.387;
        plate(s,t,.686,.026,familleY+.043,ceiling-familleY-.043,panelWood);
        plate(s+.346,t,.01,.031,familleY+.048,ceiling-familleY-.048,shadow);
      }
      for(const s of [8.057,10.073,12.074])mount(s,t+side*.054,tread(s)+2.068,side);
      for(const dh of [.182,.214,1.108]){
        const mat=dh===.182?shadow:brass;
        tube([6.392,t+side*.027,Y1+dh],[head,t+side*.027,Y1+dh],.019,mat);
        tube([head,t+side*.027,Y1+dh],[foot,t+side*.027,familleY+dh],.019,mat);
      }
    }
    // Brass spindles and cap shoes support the continuous wall-mounted
    // handrail. The stamped warning tiles stop before the landing aisle.
    const studs=[];
    for(const [s,h]of [[foot+.231,familleY],[head-.409,Y1]]){
      for(let j=0;j<11;j++){
        const t=8.31+j*.30;
        plate(s,t,.316,.295,h+.009,.016,0xcba23e);
        for(let a=0;a<5;a++)for(let b=0;b<5;b++){
          const [x,z]=Q(s+(a-2)*.058,t+(b-2)*.057);
          studs.push([x,h+.026,z,.016,.006,0xe4be63]);
        }
      }
    }
    K.stockCylinders('와인셀러 계단 · 점형블록',studs);
    // Lower approach and escalator side walls.
    for(let j=0;j<10;j++){
      const s=3.07+j*1.067;
      plate(s,17.098,1.055,.037,foodLevel+.069,7.859,reveal);
      plate(s+.522,17.063,.024,.044,foodLevel+.079,7.83,panelWood);
      plate(s,12.592,1.039,.047,familleY+.067,3.716,panelWood);
      plate(s+.499,12.611,.022,.065,familleY+.117,3.644,brass);
    }
    for(const s of [4.661,6.819,9.157,11.808,14.421])
      mount(s,17.036,s<10.776?.581:1.172,-1);
    for(const t of [12.973,16.709]){
      for(let j=0;j<10;j++){
        const s=3.24+j*.993,y=foodLevel+(familleY-foodLevel)*(s-2.6)/10.84;
        plate(s,t,.016,.035,y+.027,familleY-y+.999,brass);
        if(j%2===1)pin(s,t+(t<14.85?.436:-.44),s<10.79?2.438:5.399,.067);
      }
    }
    for(const s of [3.669,5.673,7.672,9.92]){
      plate(s,14.712,.143,3.956,2.373,.067,panelWood);
      plate(s,14.712,.042,3.841,2.361,.013,brass);
    }
    // The clear center divider hides a narrow bronze cableway.
    for(const t of [14.806,14.894])
      tube([2.624,t,foodLevel+.233],[13.441,t,familleY+.233],.071,brass);
    // High lobby panels and the suspension tracks sit between the
    // high window and JF1. Keep clear of the hotel deck above.
    for(const s of [11.062,12.427,13.827,15.211]){
      plate(s,11.872,.067,10.419,5.331,.068,shadow);
      for(const t of [8.24,10.38,13.977,15.879])pin(s+.147,t,5.392);
    }
    for(const t of [6.884,11.513,16.918]){
      plate(13.191,t,4.459,.091,5.227,.172,panelWood);
      plate(13.191,t,4.435,.052,5.214,.021,night);
    }
    for(const h of [familleY+.163,1.598,3.773,5.132]){
      plate(13.161,6.805,4.536,.046,h,.034,brass);
      plate(13.157,17.028,4.477,.043,h,.034,brass);
    }
    // Protection cabinet is set against the pier, outside the
    // escalator cross-aisle and wheelchair turning space.
    plate(13.451,12.597,.237,.283,familleY+.036,.541,0x66382c);
    plate(13.573,12.599,.026,.246,familleY+.056,.493,0xaa3829);
    plate(13.597,12.682,.021,.029,familleY+.188,.173,brass);
    sig('소화기',13.591,12.603,familleY+.45,.18,.077,'S',{bg:null,fg:'#fff4dc',pxPerM:320});
  }
  K.detail({name:'하우스 남측 로비 · 계단과 채광창',floor:'1F',y0:foodLevel,y1:5.4,
    poly:QR(2.53,6.7,15.49,17.2)},makeLobbyFinish);
  // The west aisle is only 89 cm wide at 1F before subtracting wall
  // thickness. The old visual-only piers at t=−6.4 intersected walkers.
  // Set the slim mirror mullions in the rail returns, outside both belts.
  K.detail({name:'하우스 라운지 · 거울 기둥과 목재 조명 홈',floor:'1F',y0:foodLevel,y1:YM+3.4,poly:court},()=>{
    for(const x of [courtStart+.096,courtEnd-.086])for(const m of [-1,1]){
      const t=5.907*m,s=x,w=.077,hw=.052;
      const loop=[[-hw,-w],[hw,-w],[w,-hw],[w,hw],[hw,w],[-hw,w],[-w,hw],[-w,-hw]];
      const ring=loop.map(([a,b])=>Q(s+a,t+b));
      const point=(j,h)=>[ring[j][0],h,ring[j][1]];
      const levels=[Y1+.077,2.611,YM-.124,YM+.084,6.018,YM+3.018];
      for(let i=1;i<levels.length;i++){
        const y=levels[i-1],h=levels[i];
        for(let j=0;j<8;j++){
          const n=(j+1)%8;
          const a=ring[j],b=ring[n];
          const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
          const u=.1+.085*j,v=(y-foodLevel)/12.93;
          K.quad({tex:'ccLoungeMirrorPanel',color:j%2?0xf3e8cb:0xd6c5ae,gloss:.91},
            [point(j,y),point(n,y),point(n,h),point(j,h)],[-dz/l,0,dx/l],
            [[u,v],[u+.083,v],[u+.083,v+(h-y)/12.93],[u,v+(h-y)/12.93]]);
        }
        trim(s,t,.161,.161,h-.009,.018,copper);
      }
      trim(s,t,.169,.169,Y1,.082,copper);
      trim(s,t,.169,.169,YM+3.002,.078,copper);
    }
    // The lower band stops at the mezzanine floor. The top band tucks
    // under the ceiling so neither one masks the east aisle at eye level.
    for(const [y,h]of [[YM-.453,.208],[YM+2.966,.271]]){
      trim(courtMiddle,9.05,courtLength,.176,y,h,grain);
      trim(courtMiddle,8.969,courtLength,.058,y-.021,.043,copper);
      trim(courtMiddle,8.927,courtLength,.029,y+.024,.028,cove);
      for(let i=0;i<=11;i++)trim(courtStart+i*courtLength/11,8.947,.025,.031,y+.052,h-.057,espresso);
    }
  });
  // The two north corridors used to drop 1.05 m onto the unregistered
  // floor behind the central lift. Its doors open on the other side.
  // Close both ends independently, keeping the hotel overlook on the
  // west and the long accessible route around the east side of the hall.
  function northDiningPassage(){
    const {bar,opal,dark,black,frame}=diningFit('하우스 북측 복도',Y1);
    const sand={tex:'marble',color:0xd0bd9d,gloss:.39};
    const travertine={tex:'marble',color:0xa0886e,gloss:.36};
    const walnut={tex:'wood',color:0x745344,gloss:.33};
    const tea={tex:'wood',color:0x463225,gloss:.38};
    const champagne={color:0xc6a063,gloss:.66};
    const ink={color:0x3e342f,gloss:.39};
    const wallT=[reg(...H1(1498,474))[1],reg(...H1(1445,474))[1]];
    const [front]=reg(...H1(1445,474)),end=north+.126;
    const mid=.5*(wallT[0]+wallT[1]),width=wallT[1]-wallT[0];
    const f0=-7.2,lo=-9.45;
    wall(end-.064,wallT[0]-.021,end-.064,wallT[1]+.021,Y1,4.3,{mat:dark,thick:.128});
    wall(end-.064,lo,end-.064,f0+.028,Y1,4.3,{mat:walnut,thick:.128});
    // The 1M slab changes thickness over the north end. A suspended
    // plaster tray and a raised outer shadow gap turn the corner.
    bar((end+front)/2,mid,front-end,width,3.089,.11,0xcebda7);
    bar((end+front)/2,(lo+f0)/2,front-end,f0-lo,3.087,.11,0xc6b199);
    bar((front-8.219)/2,-1.382,-8.219-front,15.978,3.092,.106,0xdbceba);
    bar((front-10.077)/2,6.53,-10.077-front,.241,3.056,.131,tea);
    // Low millwork and its collision stay in the normal build. There is
    // a continuous 3.3 m clear path across the corridor even at these benches.
    const seats=[[-38.873,-1],[-32.159,1],[-25.331,-1]];
    for(const [s,m] of seats){
      const t=mid+m*(width/2-.367);
      bar(s,t,2.379,.559,.022,.385,tea,true);
    }
    const plinth=-13.951,axisT=-.759;
    bar(plinth,axisT,1.435,3.228,.014,.383,ink,true);
    K.detail({name:'하우스 북측 복도 · 식당 앞 대기실',floor:'1F',
      poly:QR(north,lo,-8.119,6.653),y0:Y1,y1:4.302},()=>{
      const lamp=(s,t,h=3.072)=>{
        const {disk}=frame(s,t);
        disk(0,0,h-.052,.104,.084,black,12);
        disk(0,0,h-.059,.079,.019,champagne,12);
        disk(0,0,h-.067,.063,.016,opal,12);
      };
      const lines=(s,t,w,d,h)=>{
        bar(s,t,w,d,h,.079,ink);
        bar(s,t,w-.052,d-.052,h-.015,.021,cove);
      };
      // A narrow paper lantern held off the wall by a pair of bronze
      // standoffs. No service door or tenant occupies this recess.
      function sconce(s,t,m){
        bar(s,t,.186,.064,1.243,.953,ink);
        bar(s,t-m*.041,.085,.066,1.284,.887,champagne);
        bar(s,t-m*.098,.107,.075,1.316,.824,opal);
        for(const y of [1.287,2.119])bar(s,t-m*.073,.143,.166,y,.047,copper);
        bar(s,t-m*.144,.011,.018,1.307,.844,ink);
      }
      const a=front-end;
      for(const m of [-1,1]){
        const t=mid+m*width/2;
        bar((front+end)/2,t-m*.064,a,.127,.002,.125,dark);
        bar((front+end)/2,t-m*.066,a,.126,.123,.022,champagne);
        bar((front+end)/2,t-m*.091,a,.182,2.871,.224,ink);
        bar((front+end)/2,t-m*.194,a,.032,2.931,.047,opal);
        bar((front+end)/2,t-m*.243,a,.111,2.977,.113,walnut);
        bar((front+end)/2,t-m*.871,a,.022,.008,.007,copper);
        for(let j=0;j<14;j++){
          const s=end+(j+.5)*a/14;
          const natural=(j+(m===1?1:0))%4;
          bar(s,t-m*.028,a/14-.021,.052,.156,2.678,natural<2?travertine:walnut);
          bar(s,t-m*.071,.029,.044,.186,2.617,champagne);
          if(j%2===0)sconce(s,t-m*.054,m);
          if(j%2===1)lamp(s,t-m*.76);
        }
        bar((front+end)/2,t-m*.062,a,.063,2.824,.049,copper);
      }
      // Curved relief bands drawn as separate patinated metal leaves,
      // sitting at different depths inside a stone-backed wall recess.
      const W=width-.801,C=mid;
      bar(end+.039,C,.074,W+.254,.211,2.502,travertine);
      bar(end+.083,C,.047,W+.118,.277,2.369,ink);
      bar(end+.111,C,.017,W,.321,2.28,sand);
      for(const m of [-1,1])bar(end+.121,C+m*(W/2+.047),.055,.036,.299,2.337,champagne);
      for(const h of [.292,2.602])bar(end+.126,C,.069,W+.135,h,.036,champagne);
      const facePoint=(x,y,d)=>{
        const [wx,wz]=Q(end+d,C+x);
        return [wx,Y1+y,wz];
      };
      const mountain=(x,j)=>1.648-j*.211+.232*Math.sin(x*2.313+j*1.03)+.099*Math.cos(x*3.021-j*.811);
      const colours=[0xb4976f,0x7a735d,0x585646,0x4a5250,0x403c31];
      for(let j=0;j<5;j++){
        const y=x=>mountain(x,j),d=.129+j*.016;
        for(let n=0;n<26;n++){
          const x=(n/26-.5)*W,v=((n+1)/26-.5)*W;
          const panel=(a,b,c,f,mat)=>K.quad(mat,
            [facePoint(x,a,d),facePoint(v,b,d),facePoint(v,c,d),facePoint(x,f,d)],[AX,0,AZ]);
          panel(.337,.337,y(v)-.024,y(x)-.024,colours[j]);
          panel(y(x)-.024,y(v)-.024,y(v),y(x),champagne);
        }
      }
      for(let i=0;i<29;i++){
        const at=a=>facePoint(.819+Math.cos(a)*.212,2.105+.212*Math.sin(a),.137);
        const a=at(i*2*PI/29),b=at((i+1)*2*PI/29),c=facePoint(.819,2.105,.137);
        K.quad({color:0xbb8540,gloss:.49},[c,a,b,c],[AX,0,AZ]);
      }
      bar(end+.175,C,.352,W+.3,.067,.142,walnut);
      bar(end+.232,C,.261,W+.136,.195,.029,champagne);
      lines(end+.496,mid,.14,width-.689,3.043);
      // Continue the jambs across the narrower hotel overlook.
      bar(end+.048,(lo+f0)/2,.097,2.061,.113,2.776,tea);
      for(let j=0;j<9;j++){
        const t=lo+.198+j*.232;
        bar(end+.143,t,.104,.112,.149,2.713,j%2?walnut:sand);
        if(j%3===1)bar(end+.212,t,.045,.024,.241,2.537,opal);
      }
      for(let i=0;i<14;i++){
        const s=end+(i+.5)*a/14;
        bar(s,f0-.037,a/14-.022,.068,.107,2.876,i%2?walnut:tea);
        bar(s,lo+.037,.053,.083,1.076,2.046,ink);
        bar(s,lo+.047,.176,.098,1.089,.109,champagne);
        bar(s,f0-.081,.042,.055,.177,2.685,champagne);
        if(i%2)lamp(s,(lo+f0)/2);
      }
      bar((end+front)/2,lo+.043,a,.113,2.973,.136,walnut);
      bar((end+front)/2,f0-.063,a,.135,.021,.13,ink);
      lines((end+front)/2,f0-.257,a,.113,3.032);

      const moss={tex:'carpet',color:0x4d594a};
      const rust={tex:'carpet',color:0x8e4f36};
      for(let j=0;j<seats.length;j++){
        const [s,m]=seats[j],t=mid+m*(width/2-.367);
        bar(s,t,2.408,.562,.361,.037,copper);
        bar(s,t+m*.245,2.421,.067,.396,.479,tea);
        for(let k=0;k<3;k++){
          const h=s+(k-1)*.783;
          bar(h,t-m*.028,.772,.509,.395,.059,j%2?rust:moss);
          bar(h,t+m*.194,.779,.083,.514,.291,j%2?rust:moss);
        }
        for(const m2 of [-1,1]){
          bar(s+m2*1.182,t,.043,.414,.402,.275,tea);
          bar(s+m2*1.182,t,.056,.479,.651,.029,champagne);
        }
      }
      const visitor=(s,t,a,h,shirt,sit=false)=>{
        const [x,z]=Q(s,t);
        K.person(x,Y1+.012,z,{rotY:R+a,h,shirt,sit,pants:0x424141});
      };
      visitor(-32.933,mid+width/2-.419,-PI/2+.112,1.665,0xaf7a61,true);
      visitor(-25.317,mid-width/2+.419,PI/2-.095,1.708,0x3f4a3d,true);
      visitor(-27.623,mid+width/2-.746,2.931,1.794,0x3a5152);
      // The broad crossing before the two restaurants is a public aisle.
      // Keep the straight line between both doors free of the seats and
      // preserve the continuous strip along the escalator balustrade.
      bar(plinth,axisT,1.494,3.254,.369,.039,copper);
      bar(plinth,axisT,1.513,3.297,.399,.06,sand);
      bar(plinth,axisT,.414,2.719,.459,.447,tea);
      bar(plinth,axisT,.443,2.786,.896,.025,champagne);
      bar(plinth,axisT,.354,2.677,.924,.034,ink);
      for(const m of [-1,1]){
        for(const k of [-1,0,1]){
          bar(plinth+m*.479,axisT+k*.998,.513, .982,.46,.049,m>0?moss:rust);
          bar(plinth+m*.236,axisT+k*.862,.076,.849,.549,.297,m>0?moss:rust);
        }
      }
      // A group of cut branches held between the bench backs. Simple
      // lanceolate folded leaves work from both sides at standing height.
      const green=[0x577048,0x616234,0x8e8747,0x275445,0x887450];
      for(let n=0;n<17;n++){
        const t=axisT-1.182+n*.148,p=plinth+.077*Math.sin(n*2.044);
        const h=1.18+.235*Math.cos(n*1.399)+.121*Math.sin(n*1.941)+.146;
        const a=n*1.678,b=p+.105*Math.cos(a),c=t+.106*Math.sin(a);
        tube([p,t,Y1+.939],[b,c,Y1+h],.013,0x463b29);
        for(let j=0;j<4;j++){
          const angle=a+j*1.91,height=h-.049*j;
          const ds=Math.sin(angle),dt=Math.cos(angle);
          const leaf=(u,v,y)=>{
            const [x,z]=Q(b+u*ds+v*dt,c+u*dt-v*ds);
            return [x,Y1+height+y,z];
          };
          const from=leaf(0,0,0),tip=leaf(.172,0,.106+.041*Math.cos(a+j));
          const ridge=leaf(.092,0,.09);
          for(const m of [-1,1]){
            const q=leaf(.102,m*.051,.045);
            K.quad(green[(n+j+(m+1)/2)%green.length],m===1?[from,q,tip,ridge]:[from,ridge,tip,q],[0,1,0]);
          }
        }
      }
      visitor(plinth-.501,axisT+.992,PI+.109,1.718,0x393d45,true);
      visitor(plinth+.518,axisT-.032,.233,1.617,0xd8bea5,true);
      visitor(-16.251,-4.598,2.933,1.661,0x4b3d43);
      visitor(-16.65,5.388,-2.614,1.695,0xd7a071);
      // Shared ceiling: shadow reveals along the returns, three big
      // recessed lanterns over the waiting island and deep walnut beams.
      for(let i=0;i<6;i++){
        const t=-7.872+2.631*i;
        bar(-14.227,t,11.988,.116,2.971,.134,tea);
        for(const s of [-18.472,-16.139,-11.816,-9.338])lamp(s,t+.373);
      }
      for(const s of [-19.69,-13.94,-8.798]){
        lines(s,-1.343,.127,15.247,3.022);
      }
      for(const t of [axisT-1.073,axisT,axisT+1.073]){
        const {disk}=frame(plinth,t);
        disk(0,0,2.903,.046,.151,ink,10);
        disk(0,0,2.854,.373,.067,champagne,24);
        disk(0,0,2.701,.354,.162,opal,24);
        disk(0,0,2.671,.369,.039,ink,24);
        disk(0,0,2.649,.302,.029,opal,24);
      }
      // Short, widely spaced vertical battens turn into the return at
      // the second entrance. The original jambs and nameboard stand clear.
      for(let i=0;i<16;i++){
        const s=-19.629+i*.614;
        bar(s,6.606,.056,.093,.049,2.973,walnut);
        if(i%3===1)sconce(s,6.546,1);
      }
      bar(-14.878,6.582,9.76,.117,.026,.091,tea);
    });
  }
  northDiningPassage();
  // The HOS area follows the supported approach all the way onto each lift pad.
  const lift=Q(-13,12.2),pad=QR(-17.5,8.5,-8.5,16.5);
  const [galleryEnd,outerEast]=reg(...HM(683,238));
  const [,outerWest]=reg(...HM(1730,238));
  // The lift apron projects over the lower lobby. Follow the outside of the
  // joined mezzanine floors, leaving the full aisle and pad entrance clear.
  const {s:joinS,west:joinWest,east:joinEast}=houseMezzJoin;
  // Stop at the actual shifted clinic return. The clinic end wall
  // now guards the last metre; the old handrail crossed its reception.
  const clinicReturn=returnT;
  const balconyEdge=[[galleryEnd,outerWest],[galleryEnd,outerEast],[-25,outerEast],
    [-25,joinWest],[joinS,joinWest],null,[joinS,joinEast],[joinS,16.5],[-8.5,16.5],[-8.5,12.5],
    [6.1,12.5],[6.1,clinicReturn]];
  for(let i=1;i<balconyEdge.length;i++){
    if(!balconyEdge[i-1]||!balconyEdge[i])continue;
    const [a,b]=balconyEdge[i-1],[c,d]=balconyEdge[i];
    wall(a,b,c,d,YM,YM+1.04,{mat:0xc5b7a1,thick:.09});
    tube([a,b,YM+1.055],[c,d,YM+1.055],.055,0x9a7f52);
  }
  // Match the two edges left between the upper shop ceiling and the
  // hotel. This piece meets the L corridor above, leaving the escalator
  // throat, the rear landing of the lift and the car itself open.
  const bridge=liftPassage;
  const sideCanopy=[[-17.5,bridge.wide],[bridge.high,bridge.wide],
    [bridge.high,bridge.east],[-13.7,bridge.east],[-13.7,13.1],
    [-12.3,13.1],[-12.3,11.42],[-11.9,11.42],[-11.9,bridge.west],
    [jwEdge,bridge.west],[jwEdge,outerEast],[6.1,outerEast],
    [6.1,12.5],[-8.5,12.5],[-8.5,16.5],[-17.5,16.5]].map(p=>Q(...p));
  const soffitOak={tex:'wood',color:0x977050,gloss:.38},warmStrip={tex:'emit',color:0xffe6ba};
  const soffit=7.78,lowSoffit=bridge.lobbyY-.14;
  K.slab(sideCanopy,soffit+.184,{mat:0xc3b6a3,under:0xece2d3,edgeMat:soffitOak,walk:false,thick:.184});
  K.slab(QR(-25,outerEast,bridge.high,bridge.west),bridge.lobbyY,
    {mat:soffitOak,under:0xd7cbba,edgeMat:soffitOak,walk:false,thick:.14});
  // At the change in soffit height only the shallow return is needed:
  // the L corridor above owns the opposite face.
  wall(-25,outerEast,bridge.high,outerEast,lowSoffit,7.899,{mat:soffitOak,thick:.036,solid:false});
  for(const [a,b,c,d] of [[-17.5,14.407,-14.008,14.407],
    [-14.008,14.407,-14.008,11.374],[-11.889,11.42,-11.889,bridge.west],
    [-11.9,11.448,-12.253,11.448]]){
    wall(a,b,c,d,lowSoffit,bridge.lobbyY,{mat:soffitOak,thick:.038,solid:false});
  }
  // The cabinet behind the clinic and the entrance canopy use the
  // same edge. Raise the narrow joint above the rear feature panels.
  wall(-5.8,10.216,6.081,10.216,7.566,soffit,{mat:soffitOak,thick:.043,solid:false});
  function houseLiftAisle(){
    const trim=(s,t,w,d,h,l,mat)=>box(s,t,w,d,h,l,mat,{solid:false});
    const ash={tex:'wood',color:0x9d7352,gloss:.33},gilt={color:0xa08761,gloss:.75};
    const steel={color:0x66584a,gloss:.52},glass={tex:'glass',color:0xd1c8b7};
    const ink=0x312820,cream=0xf5e4c6,stone={tex:'marble',color:0xe0d9cb,gloss:.5};
    function lamp(s,t,top){
      const [x,z]=Q(s,t);
      K.cyl({x,z,y:top-.066,r:.112,h:.075,mat:ink,seg:10,solid:false});
      K.cyl({x,z,y:top-.073,r:.085,h:.014,mat:gilt,seg:10,solid:false});
      K.cyl({x,z,y:top-.075,r:.072,h:.013,mat:warmStrip,seg:10,solid:false});
    }
    function cove(s,t,w,d,h){
      trim(s,t,w,d,h-.117,.124,ash);
      trim(s,t,Math.max(.018,w-.047),Math.max(.018,d-.047),h-.122,.016,ink);
      trim(s,t,Math.max(.018,w-.089),Math.max(.018,d-.089),h-.133,.017,warmStrip);
    }
    // Keep furniture and mullions away from the 1M passage mouth and
    // the longer 1F ramp. The old holes and fall guards stay in place.
    function transom(start,end,t,h,top,style){
      const count=Math.ceil((end-start)/1.472),delta=(end-start)/count;
      for(let i=0;i<count;i++){
        const s=start+(i+.5)*delta;
        trim(s,t,delta-.048,.023,h+1.092,top-h-1.223,glass);
        trim(s,t,delta-.028,.043,top-.168,.095,steel);
        trim(s,t-.038,delta-.022,.029,top-.136,.027,gilt);
        // For the 1F guard, do not tint the original rail glazing twice.
        if(!style){
          trim(s,t,delta-.019,.069,h+.049,.26,ash);
          trim(s,t-.042,delta-.042,.027,h+.296,.036,gilt);
        }else{
          trim(s,t-.058,delta-.018,.043,h+.057,.934,stone);
          trim(s,t-.069,delta-.032,.041,h+.886,.059,gilt);
        }
      }
      for(let j=0;j<=count;j++){
        const s=start+j*delta;
        trim(s,t,.043,.103,h+.039,top-h-.058,steel);
        trim(s,t-.068,.019,.046,h+.109,top-h-.213,gilt);
        trim(s,t,.089,.143,h+.024,.163,ink);
      }
    }
    for(const [floor,top]of [[Y1,YM-.2],[YM,soffit]]){
      const upper=floor===YM;
      transom(-8.443,6.046,12.484,floor,top,upper);
      transom(-17.453,-8.548,16.475,floor,top,upper);
      // Slim brass floor inlays lead to the side of the car with a door.
      for(const t of [10.014,10.928])for(const [a,b]of [[-23.91,-17.553],[-17.484,-10.111],[-10.046,5.698]])
        trim((a+b)/2,t,b-a,.019,floor+.013,.005,gilt);
      for(const s of [-10.901,-9.977])trim(s,12.213,.017,4.198,floor+.014,.005,gilt);
      trim(-12.536,14.312,4.517,.019,floor+.014,.005,gilt);
      // Main ceiling. Work in short bays at the change of level.
      for(const [a,b,h]of (upper?[[-24.841,-17.65,lowSoffit],[-17.494,-11.954,lowSoffit],[-11.797,5.949,soffit]]:
        [[-24.881,-17.807,YM-.2],[-17.1,6.029,YM-.2]])){
        const t=upper?10.498:10.32;
        const n=Math.round((b-a)/2.19);
        for(let i=0;i<n;i++){
          const s=a+(i+.5)*(b-a)/n;
          lamp(s,t,h);
          if(!upper||s< -17.55||s> -8.451){
            trim(s,10.765,.032,3.117,h-.029,.027,gilt);
          }
        }
        cove((a+b)/2,t-.825,b-a,.127,h);
      }
      for(const [a,b]of [[-8.269,5.861],[-17.364,-8.741]]){
        const t=b>0?12.3:16.229;
        cove((a+b)/2,t,b-a,.166,top);
      }
      for(let j=0;j<5;j++)lamp(-16.777+j*1.869,15.264,top);
      for(const s of [-16.476,-15.023,-10.789,-9.48])for(const t of [12.318,13.712]){
        lamp(s,t,upper&&s< -14?lowSoffit:top);
      }
      // Lift doors face t+. A directory on the back shows the turn
      // from the gallery. Keep the call panels and floor readouts visible.
      const rear=11.211;
      trim(-13,rear,1.547,.062,floor+.06,upper?2.214:2.924,ash);
      trim(-13,rear-.043,1.416,.041,floor+.281,1.622,ink);
      trim(-13,rear-.067,1.367,.021,floor+.317,1.566,stone);
      sig('전용 승강기',-13,rear-.083,floor+1.611,1.047,.175,'W',
        {bg:null,fg:'#3c3326',font:'serif',pxPerM:207});
      sig('JW 메리어트 로비   →',-13,rear-.083,floor+1.322,1.164,.139,'W',
        {bg:null,fg:'#4c4033',pxPerM:241});
      for(const [j,tag]of ['L   호텔 로비','1M   아트 앤 라이프','1F   와인셀러','B1   푸드홀'].entries())
        sig(tag,-13,rear-.085,floor+1.057-.175*j,1.05,.103,'W',
          {bg:null,fg:'#615039',pxPerM:268});
      for(const [m,j]of [[-1,0],[1,1]]){
        const s=-13+.811*m,h=upper?2.343:3.09;
        trim(s,12.173,.079,1.956,floor+.019,h,soffitOak);
        trim(s+m*.046,12.122,.014,1.857,floor+.121,h-.179,ash);
        for(const t of [11.187,12.565,13.124])trim(s,t,.107,.043,floor+.024,h,gilt);
        trim(s+m*.082,12.122,.027,.22,floor+.381,1.497,ink);
        trim(s+m*.105,12.122,.029,.074,floor+.523,1.232,warmStrip);
        // The emergency trim is set behind the kit's brass jamb hardware.
        trim(s,13.136,.076,.069,floor+.04,2.206,steel);
      }
    }
  }
  K.detail({name:'하우스 전용 승강기 · 1F · 1M 대기실',floor:'1M',y0:Y1,y1:7.82,
    poly:QR(-25,9.017,6.1,16.501)},houseLiftAisle);
  const liftFloor={mat:{tex:'marble',color:0xe5d9c1,gloss:.5},under:0xe8dec9,thick:.2};
  // Stand in front of the elevator and look along the public shopping aisle on each floor.
  const [apronX,apronZ]=Q(-13,9.8);
  const apronView={x:apronX,z:apronZ,yaw:R+PI};
  for(const [y,floor,sub] of [[Y1,'1F','와인셀러 · 레스토랑'],[YM,'1M','아트 앤 라이프 · 카페']]){
    // Meet the mezzanine edge so the lift aisle has no slot along its floor.
    // Cut back only the mezzanine corner where the restaurant passage rises.
    const approach=y===Y1?QR(-25,east,6.1,12.5):
      [Q(-25,outerEast),Q(6.1,outerEast),Q(6.1,12.5),Q(joinS,12.5),Q(joinS,joinWest),Q(-25,joinWest)];
    // The lift apron used to overlap the long approach and the back
    // shop slab. Split both at the car so only the steel car floor is
    // present between the jambs. The navigation zones remain continuous.
    const lead=y===Y1?east:outerEast;
    const surface=(...st)=>K.slab(st.map(q=>Q(...q)),y,liftFloor);
    const far=y===Y1?[[-25,12.5]]:[[joinS,12.5],[joinS,joinWest],[-25,joinWest]];
    surface([-25,lead],[6.1,lead],[6.1,12.5],[-12.3,12.5],[-12.3,11.3],
      [-13.7,11.3],[-13.7,12.5],...far);
    surface([-17.5,12.5],[-13.7,12.5],[-13.7,13.1],[-12.3,13.1],
      [-12.3,12.5],[-8.5,12.5],[-8.5,16.5],[-17.5,16.5]);
    for(const poly of [approach,pad]){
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
  // These three levels all use the same cabin interior. On L the
  // opening is on the other side, so the interior faces the corridor.
  function upperLiftCar(y,h,reverse){
    const v=arcadeFrame(K,...lift,y,R+(reverse?-PI/2:PI/2)),{box:panel}=v;
    const copper={color:0xbda783,gloss:.68},black=0x312a26;
    const stone={tex:'marble',color:0xe3d9c6,gloss:.37};
    panel(0,-.801,.048,1.226,.024,h-.122,{tex:'ccLoungeMirrorPanel',gloss:.84});
    panel(0,-.767,.044,1.209,.029,.608,soffitOak);
    for(const from of [.073,.636,h-.194])panel(0,-.734,from,1.221,.043,.031,copper);
    panel(0,-.683,.942,1.142,.039,.046,copper);
    for(const m of [-1,1]){
      panel(m*.605,-.009,.052,.035,1.543,h-.115,stone);
      panel(m*.561,-.019,.936,.033,1.314,.039,copper);
      panel(m*.558,.367,1.087,.024,.243,.565,black);
      panel(m*.541,.371,1.509,.018,.17,.105,warmStrip);
      for(let n=0;n<4;n++)panel(m*.534,.368,1.135+n*.092,.021,.088,.036,copper);
      for(const end of [-.612,.601])panel(m*.578,end,.933,.051,.052,.043,black);
      panel(m*.573,-.717,.11,.051,.043,h-.194,warmStrip);
      panel(m*.543,-.001,h-.08,.061,1.522,.031,black);
      panel(m*.553,.007,h-.1,.025,1.492,.031,warmStrip);
    }
    panel(0,0,h-.062,1.219,1.583,.069,soffitOak);
    panel(0,0,h-.067,.903,1.237,.023,black);
    panel(0,0,h-.076,.848,1.19,.024,warmStrip);
  }
  for(const h of [Y1,YM])K.phys.addCeiling(QR(-13.7,11.3,-12.3,13.1),h-.05,{});
  K.detail({name:'전용 승강기 · 금속 손잡이와 유백 천장판',floor:'1M',poly:QR(-14.003,10.906,-11.95,13.502),
    y0:Y1,y1:bridge.lobbyY,visualOnly:true},()=>{
    upperLiftCar(Y1,2.673,false);
    upperLiftCar(YM,2.416,false);
  });
  K.detail({name:'전용 승강기 · L 후면 출입문',floor:'L',poly:QR(-14.003,10.906,-11.95,13.502),
    y0:bridge.lobbyY,y1:bridge.roofY,sharedWith:'jwmarriott',visualOnly:true},()=>{
    K.withSharedShell('jwmarriott',()=>upperLiftCar(bridge.lobbyY,2.71,true));
  });
  // Framed restaurant lobby on the 1F. A recessed ring of light
  // casts across the oak, outside the opening of the wine display.
  function cellarThreshold(){
    const plate=(s,t,w,d,h,l,mat)=>box(s,t,w,d,Y1+h,l,mat,{solid:false});
    const oak={tex:'ccCellarOak',gloss:.33},satin={color:0xc1a26d,gloss:.71};
    const deep=0x382c24,indirect={tex:'emit',color:0xffdfae};
    const start=6.012,end=10.958,middle=(start+end)/2,span=end-start;
    for(const s of [start,end]){
      plate(s,0,.196,12.544,3.007,.194,oak);
      plate(s,0,.221,12.381,2.982,.041,satin);
      plate(s,0,.132,12.187,2.977,.021,deep);
      plate(s,0,.049,12.089,2.966,.024,indirect);
    }
    for(const m of [-1,1]){
      const t=6.373*m;
      plate(middle,t,span+.226,.236,3.005,.194,oak);
      plate(middle,t,span+.237,.248,2.989,.037,satin);
      plate(middle,t,span+.071,.131,2.981,.024,deep);
      plate(middle,t,span-.037,.048,2.967,.024,indirect);
      for(let j=0;j<6;j++){
        const [x,z]=Q(middle+1.487*m,-5.588+2.221*j);
        K.cyl({x,z,y:Y1+3.136,r:.128,h:.089,mat:deep,seg:12,solid:false});
        K.cyl({x,z,y:Y1+3.11,r:.107,h:.041,mat:satin,seg:12,solid:false});
        K.cyl({x,z,y:Y1+3.106,r:.076,h:.023,mat:indirect,seg:12,solid:false});
      }
      plate(middle,2.027*m,span-.115,.038,.047,.008,satin);
      plate(middle,2.087*m,span-.119,.011,.048,.009,deep);
    }
    for(let j=0;j<7;j++)plate(middle,-5.3+j*1.767,span-.259,.023,3.167,.057,satin);
    // West face of the stepped JAJU flank. Cap the return at the
    // shaft end, where the shop's stepped map edge meets the opening.
    for(let j=0;j<4;j++){
      const s=9.014+j*.534;
      plate(s,6.597,.517,.038,.048,2.922,oak);
      plate(s+.258,6.572,.017,.024,.042,2.941,satin);
    }
    for(const h of [.062,.793,2.939]){
      plate(9.793,6.572,2.106,.066,h,.033,satin);
      plate(9.8,6.561,2.114,.058,h+.039,.019,deep);
    }
  }
  K.detail({name:'와인셀러 앞 · 황동 띠와 격자 천장',floor:'1F',poly:QR(5.391,-6.833,11.079,6.701),
    y0:Y1,y1:YM,visualOnly:true},cellarThreshold);
  const houseLift=K.elevator({name:'하우스 오브 신세계 엘리베이터',x:lift[0],z:lift[1],rotY:R+PI/2,w:1.4,d:1.8,topH:liftPassage.lobbyY-YM,mat:{color:0x7a624c,gloss:.42},doorMat:{color:0x816e5a,gloss:.66},floors:[{label:'1F',y:Y1,name:'와인셀러 · 레스토랑 · 파미에스테이션 방향'},{label:'1M',y:YM,name:'아트 앤 라이프'}]});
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
    sig('L · JW MARRIOTT HOTEL',-13,11.109,lobbyY+2.328,1.151,.136,'W',{bg:'#463a32',fg:'#eee0c3'});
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
    // The L corridor is open to the arrival gallery at its northern end.
    // Register the timber before either the hotel or the boutique page
    // asks to build the shared wall panels.
    registerHotelWalnut(K);
    const walnut={tex:'jwWalnut',gloss:.37},paleOak={tex:'jwWalnutLight',gloss:.34};
    const gold={color:0xb99c70,gloss:.76},shade=0x302620,ivory=0xe1d6bb;
    const whiteLamp={tex:'emit',color:0xffefd0};
    const plinth={tex:'darkstone',color:0x493a2e,gloss:.46};
    const Ltrim=(s,t,w,d,h,k,mat,solid=false)=>box(s,t,w,d,lobbyY+h,k,mat,{solid});
    const bays=[-40.191,-38.072,-34.119,join,-26.046,-22.093,-18.19,-14.186];
    const floorField=K.texture('ccHouseJWtumbled',512,512,(g,w,h)=>{
      const rnd=K.rand(1892);
      const patina=['#e1d5c1','#e5dbc9','#e5d9c5','#ddd0bd'];
      for(let j=0;j<4;j++){
        const u=j%2*256,v=Math.floor(j/2)*256;
        g.fillStyle=patina[j];g.fillRect(u,v,256,256);
        for(let n=0;n<103;n++){
          g.strokeStyle=n%3?'rgba(101,79,58,.048)':'rgba(253,251,236,.31)';
          g.lineWidth=.23+rnd()*2.436;
          const p=rnd()*222,q=rnd()*96;
          g.beginPath();g.moveTo(u+p,v+q);
          g.bezierCurveTo(u+32+rnd()*144,v+q+51,u+124+rnd()*87,v+q+88,u+96+rnd()*116,v+q+151);
          g.stroke();
        }
        g.fillStyle='#cdc1aa';g.fillRect(u,v,256,1.25);g.fillRect(u,v,1.25,256);
        g.fillStyle='#e6dccc';g.fillRect(u,v+1.25,256,1);g.fillRect(u+1.25,v,1,256);
      }
    },[2.385,2.385]);
    K.hpoly({tex:floorField,gloss:.39},hall,lobbyY+.011,true,[],R);
    for(const t of [west+.553,wide-.553]){
      Ltrim(-26.143,t,23.857,.073,.014,.0025,plinth);
      for(const m of [-1,1])Ltrim(-26.143,t+m*.048,23.864,.012,.016,.003,gold);
    }
    // Drop the coffers only to the height of the existing through-sign
    // mounts. No second sign is placed under the passage.
    for(let i=0;i<bays.length;i++){
      const s=bays[i],t=i===0?11.49:middle,width=i===0?5.636:4.883;
      Ltrim(s,t,.319,width,3.51,.459,walnut);
      Ltrim(s,t,.363,width+.018,3.472,.061,shade);
      Ltrim(s,t,.301,width-.084,3.447,.036,gold);
      Ltrim(s,t,.271,width-.121,3.439,.017,walnut);
      if(i===0)continue;
      for(const m of [-1,1]){
        const u=middle+m*(wide-west)/2;
        Ltrim(s,u-.111*m,.329,.137,.073,3.47,walnut);
        Ltrim(s,u-.191*m,.279,.059,.146,3.247,paleOak);
        for(const a of [-1,1])Ltrim(s+a*.118,u-.223*m,.021,.023,.143,3.252,gold);
        Ltrim(s,u-.135*m,.396,.239,.041,.167,plinth);
        Ltrim(s,u-.127*m,.391,.248,3.313,.157,shade);
        Ltrim(s,u-.136*m,.415,.253,3.311,.019,gold);
      }
    }
    for(const [a,b,t]of [[low,high,west+.139],[-40.35,high,wide-.139]]){
      const length=b-a,s=(a+b)/2;
      for(const [h,d,width,mat]of [[.014,.153,.129,plinth],[.171,.029,.134,gold],
        [3.191,.231,.184,walnut],[3.393,.047,.251,gold],[3.442,.462,.229,walnut]])
        Ltrim(s,t,length,width,h,d,mat);
    }
    // A waiting bench and a compact service console on the inside wall.
    // All active furniture is flush with that wall, leaving both routes
    // between the lift, escalator and boutique clear.
    for(const s of [-23.966,-16.021]){
      Ltrim(s,13.868,2.174,.498,.033,.307,walnut,true);
      Ltrim(s,14.106,2.166,.154,.302,.608,paleOak);
      Ltrim(s,13.703,2.119,.057,.103,.079,gold);
    }
    Ltrim(-28.192,14.014,1.57,.367,.021,.911,walnut,true);
    Ltrim(-28.198,13.971,1.628,.457,.912,.093,{tex:'marble',color:0xd4c5b2,gloss:.37});
    // The button plate sits beside the clear 1.10 m lift opening.
    Ltrim(-13.611,11.187,.073,.119,.053,2.224,gold);
    Ltrim(-12.389,11.187,.073,.119,.053,2.224,gold);
    Ltrim(-13,11.182,1.217,.112,2.241,.181,walnut);
    Ltrim(-12.168,11.241,.135,.139,.713,.563,shade);
    Ltrim(-12.168,11.159,.104,.044,.764,.491,gold);
    Ltrim(-12.168,11.134,.057,.015,1.051,.064,whiteLamp);
    const passageDetail=()=>{
      const theme=K.texture('ccHouseLTriptych',768,384,(g,w,h)=>{
        // Original abstract landscape. The three grain studies share
        // their palette and horizon, but have distinct line and value.
        const random=K.rand(6753);
        for(let k=0;k<3;k++){
          const top=k*128;
          g.fillStyle=['#c1ad91','#a3a59d','#d5c6a8'][k];g.fillRect(0,top,w,128);
          for(let i=0;i<4;i++){
            g.fillStyle=['#867359','#615745','#51605b','#363d3f'][i];
            g.beginPath();g.moveTo(0,top+127);
            for(let j=0;j<=96;j++){
              const h=top+42+i*15+10*Math.sin(j*(.139+.03*k)+i)+7*Math.sin(i+j*.32)+random()*4;
              g.lineTo(j*(w/96),h);
            }
            g.lineTo(w,top+127);g.closePath();g.fill();
          }
          for(let j=0;j<882;j++){
            g.fillStyle=j%3?'rgba(249,231,191,.156)':'rgba(49,42,54,.127)';
            g.fillRect(random()*w,top+random()*123,random()*11,.31+random()*1.117);
          }
          g.fillStyle='#dfbc73';g.beginPath();
          g.arc([174,379,587][k],top+26+k*1.8,13,0,2*PI);g.fill();
        }
      });
      for(const [j,s]of [-35.989,-27.979,-20.246].entries()){
        Ltrim(s,14.241,2.094,.093,1.248,1.197,shade);
        Ltrim(s,14.189,2.042,.033,1.273,1.143,gold);
        Ltrim(s,14.159,1.968,.038,1.304,1.084,ivory);
        const at=(a,b)=>{const[x,z]=Q(s+a,14.137);return[x,lobbyY+b,z];};
        const u=.166,v=.834,l=(2-j)/3+.014,h=l+.307;
        K.quad({tex:theme,gloss:.27},[at(-.921,1.385),at(.921,1.385),at(.921,2.309),at(-.921,2.309)],
          [-EX,0,-EZ],[[u,l],[v,l],[v,h],[u,h]]);
        for(const m of [-1,1])Ltrim(s+m*.433,14.148,.034,.329,2.553,.041,gold);
        Ltrim(s,13.968,1.307,.124,2.525,.114,gold);
        Ltrim(s,13.963,1.177,.092,2.51,.032,whiteLamp);
      }
      for(let i=1;i<bays.length;i++){
        const a=bays[i-1]+.223,b=bays[i]-.223,t=i===1?11.47:middle;
        const w=b-a,d=i===1?5.338:4.547,s=(a+b)/2;
        Ltrim(s,t,w,d,3.833,.14,0xeee4d5);
        for(const m of [-1,1]){
          const u=t+(d/2-.113)*m;
          Ltrim(s,u,w+.115,.158,3.553,.284,walnut);
          Ltrim(s,u,w-.027,.103,3.519,.042,gold);
          Ltrim(s,u-.089*m,w-.069,.049,3.613,.041,whiteLamp);
          const c=s+(w/2-.046)*m;
          Ltrim(c,t,.077,d,3.657,.196,paleOak);
          Ltrim(c,t,.056,d-.143,3.645,.023,whiteLamp);
          for(const v of [-1,1]){
            const [x,z]=Q(s+v*w*.285,t+m*1.216);
            K.cyl({x,z,y:lobbyY+3.74,r:.149,h:.103,mat:shade,seg:14,solid:false});
            K.cyl({x,z,y:lobbyY+3.711,r:.119,h:.047,mat:gold,seg:14,solid:false});
            K.cyl({x,z,y:lobbyY+3.703,r:.081,h:.017,mat:whiteLamp,seg:14,solid:false});
          }
        }
        if(i<2)continue;
        // Raised field mouldings behind the picture lights and lounge.
        for(const m of [-1,1]){
          const u=(m<0?west:wide)-m*.072;
          const B=(x,h,l,k,mat)=>Ltrim(x,u,l,.046,h,k,mat);
          for(const j of [-1,1]){
            B(s+j*(w/2-.177),.364,.053,2.694,paleOak);
            B(s+j*(w/2-.23),.389,.015,2.648,gold);
          }
          for(const h of [.357,3.031])B(s,h,w-.292,.057,paleOak);
          for(const h of [.418,3.001])B(s,h,w-.421,.014,gold);
        }
        if(i%2===0){
          const v=west+.259;
          Ltrim(s,v,.173,.256,.978,1.112,shade);
          Ltrim(s,v+.112,.113,.071,1.035,.993,gold);
          Ltrim(s,v+.181,.097,.082,1.128,.812,whiteLamp);
          for(const h of [1.082,1.916])Ltrim(s,v+.143,.148,.194,h,.059,gold);
        }
      }

      for(const [index,s]of [-23.966,-16.021].entries()){
        const fabric=index?0x9e7c5d:0x73756a;
        for(const m of [-1,1]){
          Ltrim(s+.51*m,13.834,.978,.548,.351,.104,fabric);
          Ltrim(s+.512*m,14.015,.985,.116,.447,.399,fabric);
          Ltrim(s+1.044*m,13.831,.086,.536,.335,.256,walnut);
          Ltrim(s+1.044*m,13.834,.06,.503,.587,.031,gold);
          Ltrim(s+m*.502,13.946,.932,.021,.783,.009,gold);
        }
      }
      const traveller=(s,t,dir,shirt,pants,h,sit=false)=>{
        const [x,z]=Q(s,t);
        K.person(x,lobbyY+.015,z,{h,sit,rotY:R+dir,shirt,pants});
      };
      traveller(-24.438,13.77,-PI/2+.186,0x434e59,0x29323b,1.769,true);
      traveller(-18.993,12.772,PI/2-.617,0xba9267,0x564e4a,1.633);
      traveller(-19.824,12.576,1.473,0x33443c,0x343639,1.722);
      traveller(-15.484,13.772,-PI/2-.24,0xddd3bf,0x3c3431,1.62,true);
      const leather={color:0x774932,gloss:.34};
      for(const s of [-25.38,-16.941]){
        const t=13.381;
        Ltrim(s,t,.341,.231,.107,.491,leather);
        for(const j of [-1,1]){
          for(const i of [-1,1])Ltrim(s+.121*j,t+.074*i,.044,.047,.038,.082,shade);
          Ltrim(s+.096*j,t+.051,.022,.019,.575,.37,gold);
          Ltrim(s+.137*j,t-.124,.017,.021,.123,.432,paleOak);
        }
        Ltrim(s,t+.05,.239,.038,.944,.029,shade);
      }
      const vase=arcadeFrame(K,...Q(-28.271,13.941),lobbyY,R);
      for(const [h,r,d,mat]of [[1.006,.101,.061,shade],[1.061,.117,.098,gold],
        [1.155,.174,.142,0x958976],[1.296,.145,.101,0x958976],[1.394,.084,.058,gold]])
        vase.disk(0,0,h,r,d,mat);
      for(let k=0;k<11;k++){
        const dx=.224*Math.sin(k*2.12),dz=.134*Math.cos(k*2.12),h=1.917+.16*Math.sin(k*.67);
        rod(vase.xyz(0,0,1.432),vase.xyz(dx,dz,h),.009,0x4e6044);
        for(let j=0;j<4;j++){
          const v=k+.5*PI*j;
          vase.disk(dx+.039*Math.cos(v),dz+.039*Math.sin(v),h+.012*(j%2),.041,.043,k%3?0xe2d9c7:0xc19882,9);
        }
        vase.disk(dx,dz,h+.016,.035,.062,0xac813e,9);
      }
      // East return at the hotel lift. A second plaque would obscure
      // the door lettering, so the current blade stays on the same axis.
      for(const u of [-13.792,-12.179]){
        Ltrim(u,11.309,.112,.133,2.408,.997,walnut);
        Ltrim(u,11.237,.142,.084,2.54,.717,gold);
        Ltrim(u,11.175,.071,.051,2.63,.526,whiteLamp);
      }
      Ltrim(-13.012,10.503,1.624,1.349,3.723,.231,paleOak);
      Ltrim(-13.011,10.507,1.453,1.166,3.696,.039,shade);
      Ltrim(-13.009,10.498,1.206,.914,3.689,.02,whiteLamp);
    };
    K.detail({name:'전용 승강기 L층 회랑 · 대기석과 그림 조명',floor:'L',
      y0:lobbyY,y1:roofY,poly:hall,sharedWith:'jwmarriott'},()=>{
      K.withSharedShell('jwmarriott',passageDetail);
    });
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
      box(jwS-.08,t,.085,.054,YM+.12,.12,{tex:'emit',color:0x29ffe5},{solid:false});
    }
    box(jwS-.3,jwT,.57,1.17,YM+.01,.01,0x998e7c,{solid:false});
    box(jwS-.04,jwT,.036,1.11,YM+.022,.009,{tex:'emit',color:0x34ffd7},{solid:false});
    // The 1M approach has one fixed light and a single unobstructed
    // opening on the escalator axis. Anchor the tall vertical pulls to
    // the glass leaf. Its jamb and return are physical barriers.
    const leaf=(edge+left)/2;
    const field=(s,t,w,d,h,k,m)=>box(s,t,w,d,YM+h,k,m,{solid:false});
    for(const t of [jwSide,left]){
      box(door,t,.211,.101,YM,2.752,frame);
      field(door-.12,t,.039,.048,.027,2.661,brass);
      field(door-.073,t,.179,.164,.028,.185,plinth);
      field(door-.073,t,.179,.141,2.57,.182,shade);
    }
    field(door,jwT+.84,.229,left-jwSide,2.533,.226,frame);
    field(door-.105,jwT+.84,.062,left-jwSide+.127,2.744,.051,brass);
    field(door,jwT+.84,.209,left-jwSide+.104,2.788,.618,0xefe6d8);
    field(door-.123,jwT+.84,.041,left-jwSide-.193,2.585,.102,paleOak);
    field(door-.031,jwT,.058,1.494,2.512,.022,whiteLamp);
    field(door-.153,jwT+.84,.044,.113,2.588,.072,shade);
    wall(door,edge,door,left,YM,YM+2.552,{mat:{tex:'glass',color:0xbac1ba},thick:.024});
    for(const t of [edge,leaf,left-.028]){
      field(door,t,.063,.057,.023,2.511,shade);
      field(door-.041,t,.032,.019,.059,2.419,brass);
    }
    for(const y of [.076,1.207,1.266,2.394])field(door-.024,leaf,.019,left-edge-.081,y,.021,brass);
    for(const u of [edge+.213,left-.212]){
      for(const h of [.767,1.606])field(door-.074,u,.127,.049,h,.041,shade);
      field(door-.147,u,.047,.039,.745,.921,brass);
    }
    field(door-.071,leaf,.041,1.178,1.332,.284,shade);
    sig('JW MARRIOTT HOTEL  ↗',door-.099,leaf,YM+1.479,1.062,.112,'N',
      {bg:null,fg:'#fff4df',pxPerM:261});
    sig(['1M','아트 앤 라이프'],door-.132,jwSide-.37,YM+1.64,.48,.34,'N',
      {bg:'#eeeae1',fg:'#3f3831',pxPerM:312});
    box(door+.035,jwSide-.37,.3,.61,YM,3.4,0xe1d9cc);
    const artT=left-.077;
    wall(door,left,jwS+2.55,left,YM,YM+2.702,{mat:walnut,thick:.073});
    field(door+1.742,left-.044,3.381,.105,2.684,.151,shade);
    field(door+1.742,left-.081,3.29,.057,2.66,.029,whiteLamp);
    // Original colour relief. Facets turn in alternate directions so
    // the work changes in profile between ascent and the upper turn.
    for(let j=0;j<23;j++){
      const a=.126+j*.142,b=a+.064,c=a+.127,depth=.073+.026*Math.sin(.654*j);
      const low=.228+.351*(1+Math.sin(.326*j+1));
      const high=1.916+.443*Math.sin(.257*j);
      const hue=[0x425f74,0x935a3d,0x554344,0xa96335,0x5a5450,0x476568][Math.floor(j/4)];
      const p=(x,z,h)=>{const[u,v]=Q(door+x,artT-z);return[u,YM+h,v];};
      for(const [x1,x2,z1,z2,mat,side]of [[a,b,0,depth,hue,-1],[b,c,depth,0,brass,1]]){
        const nx=-.66*EX+.751*AX*side,nz=-.66*EZ+.751*AZ*side;
        K.quad(mat,[p(x1,z1,low),p(x2,z2,low),p(x2,z2,high),p(x1,z1,high)],[nx,0,nz]);
      }
    }
    // Finish the inclined approach and the two sides of the proscenium
    // all the way to the higher ceiling. Leave the belt's own rail bare.
    for(let j=0;j<6;j++){
      const s=jwS+.427+j*1.028;
      Ltrim(s,jwSide+.083,.028,.067,.084,3.656,gold);
      Ltrim(s,jwSide+.115,.113,.047,2.8,.461,shade);
      Ltrim(s,jwSide+.152,.058,.025,2.844,.367,whiteLamp);
      Ltrim(s,(jwSide+west)/2,.064,west-jwSide,3.902,.066,paleOak);
    }
    for(let j=0;j<5;j++){
      const s=jwS+.468+j*1.119;
      const h=.758+j*.493;
      field(s,jwSide+.068,.844,.054,h,.117,brass);
      field(s,jwSide+.1,.689,.042,h+.021,.063,whiteLamp);
    }
    Ltrim(jwEdge-.086,(jwSide+west)/2,.074,west-jwSide-.156,.117,3.623,paleOak);
    for(const t of [jwSide+.221,jwSide+1.067,west-1.196,west-.187])
      Ltrim(jwEdge-.134,t,.044,.034,.23,3.359,gold);
    Ltrim(jwEdge-.171,jwT+1.368,.056,1.784,.967,1.363,shade);
    Ltrim(jwEdge-.214,jwT+1.368,.037,1.693,1.013,1.266,ivory);
    sig('L',jwEdge-.236,jwT+1.368,lobbyY+1.912,.36,.287,'N',
      {bg:null,fg:'#483329',font:'serif',pxPerM:208});
    sig('호텔 로비  ·  부티크  ↖',jwEdge-.237,jwT+1.368,lobbyY+1.551,1.388,.167,'N',
      {bg:null,fg:'#4c3f39',pxPerM:216});
    sig('↖  하우스 전용 승강기',jwEdge-.237,jwT+1.368,lobbyY+1.281,1.409,.108,'N',
      {bg:null,fg:'#625348',pxPerM:236});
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
