import { carGeometries } from '../cars/bake.js';
import { plantStreetTree } from '../streetscape.js';
import { registerStreetMaterials, kerbDetail, roadCover } from '../street-materials.js';
import {placeXiPortal} from '../../assets/models/banpo-xi-portal/model.js';
import {crossingWay as gyeseongCrossing,northLanding as gyeseongNorthLanding} from '../../assets/models/gyeseong-crossing/layout.js';
import {placePedestrianHead} from '../../assets/models/sinbanpo-crossing/model.js';
import {crossingWay as flyoverCrossingWay,carriageways as flyoverRoads,markingWidth as flyoverWidth,markingFaces as flyoverMarkings,landings as flyoverLandings} from '../../assets/models/sinbanpo-crossing/layout.js';
import {placeSingleDetail} from '../../assets/models/interior-architecture/single-detail.js';
import {crossingWay as banpoStopWay, markingFaces as banpoStopMarkings, markingColor as banpoStopPaint} from '../../assets/models/banpo-stop-crossing/layout.js';
import {diningWallOpening,upperPoint as famillePoint} from './_familleUpperPlan.js';
import {placeExit8Lamp} from '../../assets/models/exit8-sidewalk-lamp/model.js';
import {placeGoterCrossing} from '../../assets/models/goter-crossing/model.js';
import {placeSeoulCityBus} from '../../assets/models/seoul-city-bus/model.js';
import {placeMedianShelters} from '../../assets/models/sinbanpo-bus-shelters/model.js';
import { gardenPoint, gardenStation, gardenSurface, gardenKerb, gardenBend, gardenTerrainEdge, gardenSurveyY, hotelCourtDatum } from './_gardenGrade.js';
import { familleWalkRise } from '../garden_terrain.js';
import { relief, exteriorReliefEnabled } from '../banpo_relief.js';
import { buildGardenPublicFork, publicForkRoads } from './_gardenPublicFork.js';
import { buildGardenFrontage, frontageWays } from './_gardenFrontage.js';
import { gardenPaving, gardenParkedCar } from './_gardenArrival.js';
import { buildFamilleGarageEntry, familleRampOpening, garageWallOpening } from './_familleGarageEntry.js';
import { buildRearParking } from './_rearParking.js';
import { buildHotelForecourtGarden } from './_hotelForecourtGarden.js';
// Detailed public right-of-way. x east / z south; all dimensions in metres.
// Sources and assumptions: OSM centre lines are authoritative over prose research.
// The Central City footbridge crosses SAPYEONG-DAERO, with a northern spiral.
// OSM's two Sapyeong tube widths (20 m each) overlap: use their shared 17 m
// envelope, inferred four lanes, -6 m invert and 4.6 m clearance instead.
// Inferred: street tree species, furnishing styles, flyover 6.5 m deck, footbridge
// 6.2 m deck/pylon silhouette, accessible south lift, taxi queue, bus-lane paint.
// No invented stop IDs or live arrival times. Exit shafts remain gotomall/station-owned.
// Round20: the approved walk overrides older roadview/OSM furniture at G13.
// Match gotomall's final round20 L stair exactly, including the last flight.
// The approved #217 pose is on its last steps; the level top is (329,-232.5).
const G13_WELLS = [
  [[334.717502,-236.773694],[339.103797,-234.824229],[336.695396,-229.405327],[332.309101,-231.354791]],
  [[335.830215,-233.744046],[335.057540,-229.107995],[328.633390,-230.178686],[329.406065,-234.814738]],
];
const inG13 = (x,z) => x>=313&&x<=348&&z>=-243&&z<=-225;
const ROAD_IDS = [37402467,71105531,71105555,97847428,131326713,131327735,218681382,218722041,218722042,218722043,218870939,218870945,218913526,218913527,301889788,309355890,443523921,473798788,473798790,480856735,480856736,480856737,480856741,480856742,498559927,498559932,498559933,522783547,522946367,522946368,523144216,523341064,523344135,523344137,523344143,525738543,525738544,525738545,525738546,547990887,547990890,547990891,547990895,562661077,623304593,655403256,674432577,674432580,691602197,799014370,799014371,799014372,816395058,816395059,816395060,828782197,828782198,831108561,831108562,831108563,831108564,845497255,868689632,921261337,921681811,1011881496,1033191354,1033191355,1252436243,1263366775,1389238182,1389238183,1389238184,1389238185,1420100037,1420100038,1472739714,1497710490,1497710491,1498239506,1499902350,1499902351,1499902352,1499902353,1499902354,1499902355,1532298610,218722037,218722038,282194887,418110854,799014358,799014359,1252436244];
const WALK_IDS = [301889787,301889789,308003937,606009741,665106093,665106094,665106095,665106096,665106097,816395057,845497271,845497273,1213763241,1213763242,1213763243,1232132158,1232132177,1232132196,1232132199,1481658419,1481658421,1481658423,1481658424,1481658425,1497710483,1497710484,1497710485,1497710486,1497710487,1497710488,1497710489,1497710492,1497710493,1497710494,1497710495,309355888,845497252,845497256,845497259,845497272];
// These ways are built once at the parking district's local elevations.
const gardenWays = [...frontageWays, 593858541, 1232132207, 593858544, 356129692, 593858532, 356129686, 593858542, 593858547, 921681575,
  1065783060, 1065783059, // deck-level links of 593858542: left to the city they were laid on the ground under the deck
  1067157381, // actual granite steps on the rear plaza
  1481658411, // the public sidewalk runs on the roof, above the west access walk
  ...publicForkRoads];
const MIDO_FIRST = [333257775,333257776,333257777,333257778,333257779,333257780,333257781,333257782];
export const meta = {
  id: 'streets', name: '고속터미널 거리 · 신반포로와 사평대로',
  claims: [886400346, 606009742, 431589113, 1173093430, 184583238, ...MIDO_FIRST],
  // 831108569 is the footway through the east parking aisle, not service301889794.
  claimRoads: [...gardenWays, ...ROAD_IDS, ...WALK_IDS, 831108565, 831108569, 1420100042, 1420100043,
    1488612111, // sidewalk of the 신반포로 flyover approach at the east map edge: it rises with the carriageway drawn here
    1213763244, 1232132157, 1232132198, 1232132167, 1232132156], // crossing paint replaced here, avoiding city duplicates
  sources: ['https://map.naver.com/p?p=aCT2_emNgSI_1k6R5N2mnw,-64.33,-8.12,80,Float',
    'https://map.naver.com/p?p=u9mhTbZWIk_aEAHNzhQsow,-64,0,80,Float',
    'https://map.naver.com/p?p=Srmy-zB-0nbNRYq8Aw5DZA,53.83,0.93,80,Float',
    'data/osm.json', 'data/research/streets.json', 'refs/roadview/manifest.json',
    '.codex-jobs/evidence/audit_streets.json', '.codex-jobs/evidence/up20_streets.json',
    'refs/user_walk/20261107/manifest.json', 'refs/user_walk/20261107/places.json',
    'refs/user_walk/20261107/IMG_0249.jpg', 'refs/user_walk/20261107/IMG_0251.jpg',
    'refs/user_walk/20261107/IMG_0252.jpg', 'refs/user_walk/20261107/IMG_0255.jpg',
    'refs/roadview/gs_caltex/notes.json', 'refs/roadview/gs_caltex/rv_gs_canopy_from_G13.jpg',
    'refs/roadview/gs_caltex/rv_g13_exit_lot.jpg',
    'https://www.asiae.co.kr/en/article/2025121008310383822',
    'https://www.seocho.go.kr/site/seocho/ex/bbs/View.do?bcIdx=406159&cbIdx=61',
    'refs/roadview/cc_02_sinbanporo_west_from_main_gate_tan_block_led.jpg',
    'refs/roadview/gb_03_front_plaza_arch_canopy_shelters.jpg',
    'refs/roadview/gb_05_sinbanporo_east_bus_shelters_terminal_side.jpg',
    'refs/roadview/gb_01_north_wing_plaza_lot_from_sinbanporo.jpg',
    'refs/roadview/ssg_04_east_lot_north_view.jpg',
    'refs/roadview/bp_01_banpo_shoppingtown_exit82_north.jpg',
    'refs/roadview/bp_02_banpo_shoppingtown_gotomall_canopy_west.jpg',
    'refs/roadview/police_01_front.jpg', 'refs/roadview/police_02_box_and_exit3_W.jpg',
    'refs/roadview/street_01_sinbanpo_median_busstop_E.jpg',
    'refs/roadview/junction_01_jamwonro_N.jpg', 'refs/roadview/junction_02_jamwonro_E.jpg',
    'refs/roadview/junction_03_jamwonro_S.jpg', 'refs/aerial/police_islands.jpg',
    'refs/interior/police_box/notes.json', 'refs/interior/taxi/notes.json',
    'https://mediahub.seoul.go.kr/archives/2005907',
    'https://mediahub.seoul.go.kr/archives/2011689',
    'https://www.seocho.go.kr/site/seocho/ex/bbs/internet/fun/BbsCustomFView.do?bcIdx=367637',
    'https://news.seoul.go.kr/traffic/archives/515178',
    'https://topis.seoul.go.kr/map/openPopBusRoute.do?routId=104000012',
    'https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=136724&menuNo=200010'],
};

// Geometry of the 7.5 m roadside fixture placed by the detailed streets module.
export function roadsideLampShape(x,y,z,yaw){
  const dx=Math.sin(yaw),dz=Math.cos(yaw),headX=x+dx*1.8,headZ=z+dz*1.8;
  return {
    mast:{x,z,y,r:.11,h:7.5,seg:8},
    arm:[[x,y+7.3,z],[x+dx*1.7,y+7.5,z+dz*1.7],.07],
    hood:{x:headX,z:headZ,y:y+7.42,w:.5,h:.15,d:1.1,rotY:yaw},
    lens:{x:headX,z:headZ,y:y+7.4,w:.4,h:.025,d:.9,rotY:yaw},
  };
}

export function build(K) {
  const PI = Math.PI, ROAD = 0.04, WALK = 0.15;
  placeGoterCrossing(K);
  const roadPaint = color => ({tex:'streets-paint',color});
  const C = { steel: 0x48545d, silver: 0x9daab0, yellow: 0xf2c329, white: roadPaint(0xf4f1e6), blue: roadPaint(0x238bd2), green: 0x075847 };
  const byId = new Map(K.osm.roads.map(r => [r.id, r]));
  // The downloaded extract stops 잠원로 (218870939) at (859,-1670), short of the cross street east of it, and the
  // carriageway ended square on bare ground. Carry its last bearing on to that street (local copy only).
  {const r=byId.get(218870939),[a,b]=r?r.pts.slice(-2):[];if(b&&b[0]<900)byId.set(r.id,{...r,pts:[...r.pts,[950,b[1]+(950-b[0])*(b[1]-a[1])/(b[0]-a[0])]]});}
  const roads = meta.claimRoads.filter(id => !gardenWays.includes(id)).map(id => byId.get(id)).filter(Boolean);
  const flyIds = new Set([480856735,480856736,1420100037,1420100038]);
  const tunnelIds = new Set([71105531,71105555,1499902351,1499902352,1499902353,1499902354]);
  // OSM labels the approach sections at layer zero too. They belong to the
  // structure throughout and cannot participate in a ground-level junction.
  const separateCarriageways = K._.separateCarriageways ||= new Set();
  for (const id of [...flyIds, ...tunnelIds]) separateCarriageways.add(id);
  const foot = r => ['footway','steps','pedestrian','path'].includes(r.hw);
  const surfaceRoads = roads.filter(r => !foot(r) && !r.tunnel && !r.bridge && !flyIds.has(r.id) && !tunnelIds.has(r.id));
  const major = r => ['primary','secondary'].includes(r.hw);
  const rnd = K.rand(7781);
  const rect = (x,z,w,d) => [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
  const mix = (a,b,t) => a+(b-a)*t;
  const emit = color => ({tex:'emit',color});
  function path(pts) {
    const cum=[0]; for(let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    return {pts,cum,L:cum[cum.length-1]};
  }
  function at(p,s,off=0) {
    s=Math.max(0,Math.min(p.L,s)); let i=1; while(i<p.pts.length-1&&p.cum[i]<s)i++;
    const a=p.pts[i-1],b=p.pts[i],L=p.cum[i]-p.cum[i-1]||1,u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,t=(s-p.cum[i-1])/L;
    return {x:mix(a[0],b[0],t)-v*off,z:mix(a[1],b[1],t)+u*off,u,v,rot:Math.atan2(u,v)};
  }
  const roadBounds = new WeakMap();
  function nearest(x,z,list=surfaceRoads) {
    let bestRoad, bestSegment, bestX, bestZ, bestDistance=Infinity, cutoffSq=Infinity;
    for (const r of list) {
      let box=roadBounds.get(r);
      if (!box) {
        box=K.polyBBox(r.pts);
        roadBounds.set(r,box);
      }
      // A whole road whose enclosing box is farther than the best projected
      // point cannot change either the road or the orientation at the kerb.
      const gapX=Math.max(box[0]-x,0,x-box[2]), gapZ=Math.max(box[1]-z,0,z-box[3]);
      if (gapX*gapX+gapZ*gapZ>cutoffSq) continue;
      for (let i=1;i<r.pts.length;i++) {
        const a=r.pts[i-1],b=r.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],ll=dx*dx+dz*dz;
        if (!ll) continue;
        const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/ll));
        const xx=a[0]+dx*t,zz=a[1]+dz*t,ex=x-xx,ez=z-zz,sq=ex*ex+ez*ez;
        if (sq>cutoffSq) continue;
        const distance=Math.hypot(ex,ez);
        if (distance<bestDistance) {
          bestDistance=distance;
          // Keep rounded, nearly tied projections eligible for the original distance comparison.
          cutoffSq=sq*(1+8*Number.EPSILON);
          bestRoad=r; bestSegment=i; bestX=xx; bestZ=zz;
        }
      }
    }
    if (!bestRoad) return {d:Infinity};
    const a=bestRoad.pts[bestSegment-1],b=bestRoad.pts[bestSegment];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.sqrt(dx*dx+dz*dz);
    return {r:bestRoad,d:bestDistance,x:bestX,z:bestZ,u:dx/length,v:dz/length,rot:Math.atan2(dx,dz)};
  }
  function stripPoly(a,b,w) { const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L*w/2,nz=dx/L*w/2;return [[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]]; }
  function flat(a,b,w,y,mat,walk=false) { const q=stripPoly(a,b,w); if(walk)K.slab(q,y,{mat,thick:0.15,ceil:false});else K.hpoly(mat,q,y);return q; }
  function beam(a,b,r,mat=C.steel) { // solid-looking round bar in arbitrary 3-D orientation, merged faces
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz); if(L<0.001)return;
    const u=[dx/L,dy/L,dz/L],n=Math.abs(u[1])>.95?[1,0,0]:[-u[2],0,u[0]],nl=Math.hypot(...n);for(let k=0;k<3;k++)n[k]/=nl;
    const v=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]];
    for(let j=0;j<6;j++){const c0=Math.cos(j*PI/3),s0=Math.sin(j*PI/3),c1=Math.cos((j+1)*PI/3),s1=Math.sin((j+1)*PI/3);const p=(o,c,s)=>o.map((q,k)=>q+r*(n[k]*c+v[k]*s));const mid=(j+.5)*PI/3,normal=n.map((q,k)=>q*Math.cos(mid)+v[k]*Math.sin(mid));K.quad(mat,[p(a,c0,s0),p(b,c0,s0),p(b,c1,s1),p(a,c1,s1)],normal);}
  }
  function rail(a,b,ya,yb,style='road') {
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),fine=style==='bridge',height=fine?1.18:0.85;
    beam([a[0],ya+height,a[1]],[b[0],yb+height,b[1]],fine?.045:.065,C.silver);
    beam([a[0],ya+.48,a[1]],[b[0],yb+.48,b[1]],.035,C.silver);
    const n=Math.max(1,Math.ceil(L/(fine?.85:3)));
    for(let i=0;i<=n;i++){const t=i/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),y=mix(ya,yb,t);K.box({x,z,y,w:.055,h:height,d:.055,mat:C.steel,solid:false});}
    // Short segments prevent sloping rail collision from extending beneath the span.
    for(let s=0;s<L;s+=2){const t=s/L,t1=Math.min(L,s+2)/L;
      K.phys.addWall(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[0],b[0],t1),mix(a[1],b[1],t1),Math.min(mix(ya,yb,t),mix(ya,yb,t1)),Math.max(mix(ya,yb,t),mix(ya,yb,t1))+height,.045,'streets');}
  }
  function line(p,offset,width,start,end,y,color) { const a=at(p,start,offset),b=at(p,end,offset);flat([a.x,a.z],[b.x,b.z],width,y,color); }
  function arrow(p,s,off,y,reverse=false,turn='straight') {
    const q=at(p,s,off),u=q.u*(reverse?-1:1),v=q.v*(reverse?-1:1),P=(t,n)=>[q.x+u*t-v*n,q.z+v*t+u*n];
    if(turn===true)turn='left';
    flat(P(-2.3,0),P(turn==='left'||turn==='right'?.4:1.45,0),.22,y,C.white);
    if(turn!=='left'&&turn!=='right')K.hpoly(C.white,[P(.65,-.65),P(2.3,0),P(.65,.65),P(1.1,0)],y);
    if(turn&&turn!=='straight') {const side=turn==='left'?-1:1;
      flat(P(.3,0),P(.3,side*.95),.22,y,C.white);
      K.hpoly(C.white,[P(-.3,side*.65),P(.3,side*1.5),P(.9,side*.65),P(.3,side*.9)],y);
    }
  }
  function markings(r,p,height=()=>ROAD) {
    if(r.hw==='busway')return;
    const lanes=laneCount(r),laneW=r.width/lanes,ground=surfaceRoads.includes(r);
    // Paint is a face, not a walkable ramp. Clip actual polygons at the stop
    // lines, crossing aprons and OSM busways; no asphalt cover-up over old paint.
    function stroke(off,width,s,e,color) {
      for(let t=s;t<e-.001;){const i=p.cum.findIndex(v=>v>t+.001),end=Math.min(e,i<0?e:p.cum[i]);
        const a=at(p,t,off),b=at(p,end,off),poly=stripPoly([a.x,a.z],[b.x,b.z],width);
        if(ground)paint(poly,color===C.yellow?roadPaint(color):color,ROAD+.02);else {
          const ny=(height(end)-height(t))/(end-t||1);
          K.quad(color,poly.map(([x,z])=>[x,height(t)+.02+((x-a.x)*a.u+(z-a.z)*a.v)*ny,z]),[0,1,0]);
        }t=end;
      }
    }
    for(let k=1;k<lanes;k++){
      if(!r.oneway&&k===lanes/2)continue;
      const off=-r.width/2+k*laneW;
      for(let s=0;s<p.L;s+=8)stroke(off,.15,s,Math.min(p.L,s+3),C.white);
      if(ground)for(let s=0;s<p.L;s+=1){const q=at(p,Math.min(p.L,s+.5),off);
        if(approaches.some(a=>{const t=(q.x-a.x)*a.u+(q.z-a.z)*a.v,n=-(q.x-a.x)*a.v+(q.z-a.z)*a.u;
          return t>=5.2&&t<=35.2&&Math.abs(n)<a.r.width/2+.2;}))stroke(off,.15,s,Math.min(p.L,s+1),C.white);
      }
    }
    if(!r.oneway)for(const off of [-.15,.15])stroke(off,.15,0,p.L,C.yellow);
    // In Korea traffic keeps right: a one-way carriageway's median is its
    // negative offset side. Use a yellow edge only where an opposing way exists.
    for(const off of [-r.width/2+.22,r.width/2-.22]){
      const q=at(p,p.L/2),paired=ground&&r.oneway&&roadNetwork.some(b=>{if(b.id===r.id||!b.oneway||b.name!==r.name)return false;const n=nearest(q.x,q.z,[b]);return n.d<r.width+12&&n.u*q.u+n.v*q.v<-.65;});
      stroke(off,.15,0,p.L,paired&&off<0?C.yellow:C.white);
      if(paired&&off<0)stroke(off+.3,.15,0,p.L,C.yellow);
    }
  }
  registerStreetMaterials(K);
  // gb_01: red brick is confined to the terminal fence-side strip.
  K.texture('streets-kerb-brick',256,128,(g,w,h)=>{
    g.fillStyle='#8c796d';g.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
      g.fillStyle=(i+j)%3?'#9a4a3a':'#9f5141';
      g.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);
    }
  },[1.6,.8]);
  buildHotelDrive(K,clipped);
  buildGardenPromenade(K,beam);
  buildLowerPromenade(K,beam);
  buildMidoFrontage(K);
  buildSeoulStMaryFrontage(K);
  // Ground holes do not clip previously registered road surfaces. Subtract the
  // open cuts from our ground geometry before submitting it to the real kit.
  const cutPaths = [[[-433.45,473.1],[-211.18,362.25]],[[-79.33,301.845],[85.2,217.68]]];
  // The police-front mouth is line 3's numbered exit 1, built by gotomall.
  // Do not cap its descending stairs with a road or island slab.
  const exitOneHole=[[49.686,-104.971],[53.151,-106.269],[49.960,-114.791],[46.495,-113.493]];
  // The same holds for every other street stair of gotomall and the station
  // (their K.groundHole quads; keep in step with gotomall EXITS / station exit()).
  const stairHoles=[
    [[-53.94,-86.72],[-45.42,-89.91],[-44.12,-86.44],[-52.65,-83.25]], // 8
    [[-347.22,36.19],[-343.75,34.9],[-340.56,43.42],[-344.02,44.72]], // G1
    [[-377.9,-14.52],[-372.66,-16.48],[-371.36,-13.01],[-376.6,-11.05]], // G2: opening ends after the first flight
    [[-305.95,12.94],[-302.48,11.65],[-299.29,20.17],[-302.76,21.47]], // G3
    [[-312.92,-34.9],[-304.4,-38.09],[-303.1,-34.63],[-311.62,-31.43]], // G4
    [[-226.79,-24.46],[-218.27,-27.65],[-216.97,-24.18],[-225.49,-20.99]], // G5
    [[50.39,-162.53],[58.92,-165.72],[60.21,-162.26],[51.69,-159.06]], // G10
    [[223.61,-227.51],[232.13,-230.7],[233.43,-227.24],[224.9,-224.05]], // G12
    [[309.64,-260.1],[318.17,-263.29],[319.46,-259.82],[310.94,-256.63]], // G14
    [[325.54,-266.12],[334.06,-269.31],[335.36,-265.84],[326.84,-262.65]], // G16
    [[49.2,164],[55.02,164],[55.02,179.15],[49.2,179.15]], // station exit 3
    // station exits 5 and 6 on the 반포대로 west sidewalk: exit()'s poly P(-.1,-2.8)..P(15.1,2.8) (paired exits run to
    // 15.1) from the station.js exit table (5: origin [-181.49,274.20] heading [-.544,-.839]; 6: [-197.92,248.87]
    // heading [.544,.839]); must match it.
    [[-183.78,275.81],[-192.05,263.05],[-187.36,260.01],[-179.09,272.76]], // station exit 5
    [[-195.63,247.26],[-187.36,260.02],[-192.05,263.06],[-200.32,250.31]], // station exit 6
  ];
  const cuts=[...cutPaths.map(([a,b])=>stripPoly(a,b,18)),exitOneHole,...stairHoles,...G13_WELLS];
  const inCut=(x,z)=>cuts.some(q=>K.pointInPoly(x,z,q));
  // Inside a street stair hole or within r of its rim (trees, tree grates and warning tiles keep clear of the mouth).
  const polyNear=(q,x,z,r)=>K.pointInPoly(x,z,q)||q.some((a,i)=>{const b=q[(i+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<r;});
  const nearCut=(x,z,r)=>[exitOneHole,...stairHoles,...G13_WELLS].some(q=>polyNear(q,x,z,r));
  function half(poly,a,b,inside) {
    const cross=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
    const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=cross(p),dq=cross(q),ip=inside?dp>=-1e-8:dp<=1e-8,iq=inside?dq>=-1e-8:dq<=1e-8;if(ip)out.push(p);if(ip!==iq){const t=dp/(dp-dq);out.push([mix(p[0],q[0],t),mix(p[1],q[1],t)]);}}return out;
  }
  function clipped(poly, exclusions=cuts) {
    let pieces=[poly];
    for(const cut of exclusions){const area=cut.reduce((sum,p,i)=>{const q=cut[(i+1)%cut.length];return sum+p[0]*q[1]-q[0]*p[1];},0),clip=area>0?cut:[...cut].reverse(),next=[];for(const piece of pieces){let remain=piece;for(let i=0;i<clip.length&&remain.length>2;i++){const a=clip[i],b=clip[(i+1)%clip.length],outside=half(remain,a,b,false);if(outside.length>2&&K.polyArea(outside)>.0001)next.push(outside);remain=half(remain,a,b,true);}}pieces=next;}return pieces;
  }
  // ssg_03/04 show an uninterrupted asphalt aisle. Reuse the surveyed store
  // frame to clip only footway paving; leave its service road and parking paint.
  const ssgPoint=(u,v)=>[-107.07+62.61*u/67+30.43*v/84.7-.32*u/67*v/84.7,
    -24.31-23.77*u/67+79.03*v/84.7+.13*u/67*v/84.7];
  const eastLot=[[70.7,-12],[91.2,-12],[91.2,55],[70.7,55]].map(([u,v])=>ssgPoint(u,v));
  const real=K;K=Object.create(real);
  // A building page keeps only the street near its doors. Skip each piece the page
  // can neither show nor let the visitor reach before clipping and triangulating it.
  // Later code here reads heights off the floors under the footbridge and the flyover sign;
  // keep every piece over those spots so the kept bridge and sign stand where they did.
  const footPath=path(byId.get(301889788).pts),heightProbes=[footPath.pts[1],footPath.pts.at(-1),...[0,22,55].map(s=>{const q=at(footPath,s);return [q.x,q.z];}),(q=>[q.x,q.z])(at(footPath,34,2)),[-334.4,1],(q=>[q.x,q.z])(at(path(byId.get(480856735).pts),80,5.6))];
  const may=(x0,z0,x1,z1,y0,y1)=>real.areaMayKeep(x0,z0,x1,z1,y0,y1)||heightProbes.some(([x,z])=>x>=x0-1&&x<=x1+1&&z>=z0-1&&z<=z1+1);
  const polyMay=(poly,y0,y1,pad=0)=>{const b=real.polyBBox(poly);return may(b[0]-pad,b[1]-pad,b[2]+pad,b[3]+pad,y0,y1);};
  const nearMay=(x,z,r,y0,y1)=>may(x-r,z-r,x+r,z+r,y0,y1);
  K.box=o=>{const {x=0,y=0,z=0,w=1,h=1,d=1}=o,r=Math.hypot(w,d)/2;if(nearMay(x,z,r,Math.min(y,y+h),Math.max(y,y+h)))return real.box(o);};
  K.cyl=o=>{const {x=0,y=0,z=0,r=.4,h=3}=o;if(nearMay(x,z,r,Math.min(y,y+h),Math.max(y,y+h)))return real.cyl(o);};
  K.dome=o=>{const {x=0,y=0,z=0,rx=5,ry=5,rz=rx}=o;if(may(x-rx,z-rz,x+rx,z+rz,y-Math.abs(ry),y+Math.abs(ry)))return real.dome(o);};
  K.wall=(ax,az,bx,bz,y0,y1,o={})=>{const t=(o.thick??.2)+.01;if(may(Math.min(ax,bx)-t,Math.min(az,bz)-t,Math.max(ax,bx)+t,Math.max(az,bz)+t,Math.min(y0,y1),Math.max(y0,y1)))return real.wall(ax,az,bx,bz,y0,y1,o);};
  K.quad=(mat,p,n,uvs)=>{let x0=Infinity,z0=Infinity,y0=Infinity,x1=-Infinity,z1=-Infinity,y1=-Infinity;for(const v of p){if(v[0]<x0)x0=v[0];if(v[0]>x1)x1=v[0];if(v[1]<y0)y0=v[1];if(v[1]>y1)y1=v[1];if(v[2]<z0)z0=v[2];if(v[2]>z1)z1=v[2];}if(may(x0,z0,x1,z1,y0,y1))return real.quad(mat,p,n,uvs);};
  K.vehicle=o=>{const {x=0,y=0,z=0}=o;if(nearMay(x,z,9,y-2,y+6))return real.vehicle(o);};
  K.slab=(poly,y,o={})=>{if(!polyMay(poly,y-Math.abs(o.thick??.3),y))return;if(y>=0&&y<=.2){for(const p of clipped(poly))real.slab(p,y,o);}else real.slab(poly,y,o);};
  K.hpoly=(mat,poly,y,up=true,holes)=>{if(!polyMay(poly,y,y))return;if(y>=0&&y<=.2){for(const p of clipped(poly))real.hpoly(mat,p,y,up,holes);}else real.hpoly(mat,poly,y,up,holes);};
  K.ramp=(ax,az,bx,bz,o={})=>{const w=(o.w??2)/2+.05,ya=o.ya??0,yb=o.yb??1;if(!may(Math.min(ax,bx)-w,Math.min(az,bz)-w,Math.max(ax,bx)+w,Math.max(az,bz)+w,Math.min(ya,yb)-.5,Math.max(ya,yb)+1.5))return;if(o.ya>=0&&o.yb>=0&&o.ya<=.2&&Math.abs(o.ya-o.yb)<.001){for(const p of clipped(stripPoly([ax,az],[bx,bz],o.w||2)))real.slab(p,o.ya,{mat:o.mat,thick:.05,under:false,edge:false,ceil:false});}else real.ramp(ax,az,bx,bz,o);};
  const laneCount=r=>r.lanes||Math.max(r.oneway?1:2,Math.min(r.oneway?4:6,Math.round(r.width/3.4/(!r.oneway?2:1))*(!r.oneway?2:1)));
  const roadNetwork=K.osm.roads.filter(r=>['primary','secondary','tertiary','residential','unclassified','service','busway'].includes(r.hw)&&!r.bridge&&!r.tunnel&&r.layer<=0&&!flyIds.has(r.id)&&!tunnelIds.has(r.id));
  const owned=new Set(meta.claimRoads),crossings=roads.filter(r=>r.footway==='crossing');
  const carRoads=roadNetwork.filter(r=>r.hw!=='service'&&r.hw!=='busway'); // at-grade carriageways, claimed here or drawn by the city
  // Side streets that the city layer draws (not claimed here) still open onto these roads: their carriageway
  // is cut out of the sidewalk paving and the kerb, like the claimed ones that the proximity test skips.
  // Only the three 신반포로 mouths beside the terminal (x 110, 181, 255): farther mouths carry other paving
  // layers and paired junctions that this cut would leave as islands, so they keep their sidewalk band.
  const sideMouthIds=new Set([413372926,913695003,913695004,418110858,215040178]); // + 잠원로 mouths 신반포로33길, 잠원로8길
  const sideCuts=roadNetwork.filter(r=>sideMouthIds.has(r.id)&&!owned.has(r.id)&&['tertiary','residential','unclassified'].includes(r.hw))
    .flatMap(r=>r.pts.slice(1).map((b,i)=>[r.pts[i],b,r.width])).filter(([a,b])=>[a,b].some(e=>{const n=nearest(...e,surfaceRoads.filter(major)),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return n.d<45&&Math.abs(n.u*(b[0]-a[0])+n.v*(b[1]-a[1]))/L<.8;}))
    .map(([a,b,w])=>{const poly=stripPoly(a,b,w);return {poly,bb:K.polyBBox(poly)};});
  // The slip road 1122880433 (primary_link, city-drawn) leaves 사평대로 at x 520..540 at a shallow angle: its last
  // three pieces open the south sidewalk band in the same way (the band lay across its yellow centre line).
  for(const r of [byId.get(1122880433)].filter(Boolean))for(let i=r.pts.length-3;i<r.pts.length;i++){const poly=stripPoly(r.pts[i-1],r.pts[i],r.width);sideCuts.push({poly,bb:K.polyBBox(poly)});}
  // Surface footway 831108569 crosses the lowered east vestibule and the
  // rear stair. End the paving, including its bend patches, at the walls.
  for(const [a,b,c,d] of [[-9,.52,4,23.72],[-11.56,.595,-9,3.295],[-11.56,20.51,-9,23.21]]){
    const poly=[famillePoint(a,b),famillePoint(c,b),famillePoint(c,d),famillePoint(a,d)];
    sideCuts.push({poly,bb:K.polyBBox(poly)});
  }
  const nearSideCut=(x,z,r=1.5)=>sideCuts.some(c=>polyNear(c.poly,x,z,r)); // street furniture keeps out of the opened mouths
  const sideCutsNear=poly=>{const b=K.polyBBox(poly);const area=q=>Math.abs(K.polyArea(q)),A=area(poly);return sideCuts.filter(c=>c.bb[0]<b[2]&&c.bb[2]>b[0]&&c.bb[1]<b[3]&&c.bb[3]>b[1]).map(c=>c.poly).filter(c=>clipped(poly,[c]).reduce((sum,q)=>sum+area(q),0)<A-.01);};
  const flyoverCrossing=byId.get(flyoverCrossingWay);
  const flyoverEnds=flyoverCrossing&&[flyoverCrossing.pts[0],flyoverCrossing.pts.at(-1)];
  const flyoverLandingPads=flyoverEnds?flyoverLandings(...flyoverEnds):[];
  const surveyedCrossings=K.osm.roads.filter(r=>r.footway==='crossing');
  const junctions=[],approaches=[],crosswalks=[],paintMasks=[];
  // OSM splits a junction into several ways and several signal nodes. Treat
  // their cluster as ONE junction, including the otherwise unmarked Banpo box.
  const signalGroups=[];
  for(const n of K.osm.nodes.filter(n=>n.k==='traffic_signals')){
    const q=nearest(n.x,n.z);if(!q.r||q.d>q.r.width/2+3)continue;
    const g=signalGroups.find(g=>g.some(a=>Math.hypot(a.x-n.x,a.z-n.z)<52));
    if(g)g.push(n);else signalGroups.push([n]);
  }
  signalGroups.push([{x:-342,z:7,name:'반포대로'}]);
  function frame(j,p){const x=p[0]-j.x,z=p[1]-j.z;return [x*j.u+z*j.v,-x*j.v+z*j.u];}
  function framePoly(j,pad=0){return [[-j.hu-pad,-j.hv-pad],[j.hu+pad,-j.hv-pad],[j.hu+pad,j.hv+pad],[-j.hu-pad,j.hv+pad]].map(([a,b])=>[j.x+j.u*a-j.v*b,j.z+j.v*a+j.u*b]);}
  function insideJ(j,x,z,pad=0){const [a,b]=frame(j,[x,z]);return Math.abs(a)<j.hu+pad&&Math.abs(b)<j.hv+pad;}
  function segmentCross(a,b,c,d){const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],den=ux*vz-uz*vx;
    if(Math.abs(den)<1e-6)return null;const dx=c[0]-a[0],dz=c[1]-a[1],t=(dx*vz-dz*vx)/den,s=(dx*uz-dz*ux)/den;
    return t>=0&&t<=1&&s>=0&&s<=1?[a[0]+ux*t,a[1]+uz*t]:null;
  }
  for(const g of signalGroups){
    let x=g.reduce((s,n)=>s+n.x,0)/g.length,z=g.reduce((s,n)=>s+n.z,0)/g.length;
    const q=nearest(x,z,surfaceRoads.filter(major));if(!q.r)continue;
    const j={x,z,u:q.u,v:q.v,hu:10,hv:10,name:g.find(n=>n.name)?.name||q.r.name,arms:[]};
    for(const n of g){const [a,b]=frame(j,[n.x,n.z]);j.hu=Math.max(j.hu,Math.abs(a)+4);j.hv=Math.max(j.hv,Math.abs(b)+4);}
    // Round 10: Goter's four-sided crossing opened 2025-12-08. The 2024-12-09
    // Banpo-dong crossing is a separate project (Seocho press release above).
    // Preserve these crossing ends and gotomall's stairs: entrances were not
    // relocated. Right-turn lanes were adjusted; their exact widths are unknown.
    if(Math.hypot(x-360,z+263)<45)Object.assign(j,{x:358,z:-261,u:.934,v:-.357,hu:18,hv:21,name:'고속터미널교차로'});
    if(x===-342)Object.assign(j,{u:.934,v:-.357,hu:25,hv:25,name:'반포대로'});
    // Small signalised crossings still need room for the road width, but the
    // surrounding box never extends into the next block as a giant rectangle.
    const norm=Math.hypot(j.u,j.v);j.u/=norm;j.v/=norm;
    junctions.push(j);paintMasks.push(framePoly(j,4.5));
    const perimeter=framePoly(j,4.5);
    for(const r of roadNetwork.filter(r=>['primary','secondary','tertiary'].includes(r.hw))){
      for(let i=1;i<r.pts.length;i++)for(let e=0;e<4;e++){
        const a=r.pts[i-1],b=r.pts[i],hit=segmentCross(a,b,perimeter[e],perimeter[(e+1)%4]);if(!hit)continue;
        const L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;
        const dir=(hit[0]-j.x)*tx+(hit[1]-j.z)*tz>0?1:-1;
        if(j.arms.some(a=>Math.hypot(a.x-hit[0],a.z-hit[1])<3&&Math.abs(a.u*tx+a.v*tz)>.9))continue;
        const arm={x:hit[0],z:hit[1],u:tx*dir,v:tz*dir,r,j,incoming:!r.oneway||dir<0,owned:owned.has(r.id)};
        const surveyed=surveyedCrossings.map(c=>{const a=c.pts[0],b=c.pts[c.pts.length-1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
          return {c,x,z,L,d:Math.hypot(x-arm.x,z-arm.z),dot:Math.abs((dx*arm.u+dz*arm.v)/L)};})
          .filter(c=>c.L>=r.width*.65&&c.d<((r.id===547990890&&c.c.id===1232132199)?20:13)&&c.dot<.4).sort((a,b)=>a.d-b.d)[0];
        // 반포대로 west arm: OSM maps its zebra (1232132199) 15 m south of the box edge, beside the G2
        // stair rather than under its canopy, so this junction snaps to the surveyed way from farther away.
        let walkX=arm.v,walkZ=-arm.u,span=r.width;
        if(surveyed){
          const pts=surveyed.c.pts,a=pts[0],b=pts[pts.length-1];
          const hit=segmentCross(a,b,r.pts[i-1],r.pts[i]);
          if(hit){
            [arm.x,arm.z]=hit;
            walkX=(b[0]-a[0])/surveyed.L;walkZ=(b[1]-a[1])/surveyed.L;
            span=r.width/Math.abs(walkX*arm.v-walkZ*arm.u);
            // 1232132199 ends on the island kerb: keep that end instead of centring on the road hit.
            if(surveyed.c.id===1232132199){
              const ta=(a[0]-hit[0])*walkX+(a[1]-hit[1])*walkZ;
              arm.surveyEnd=[a,Math.max(ta,-span/2),span/2];
            }
          }
        }
        j.arms.push(arm);if(!arm.owned)continue;
        // The full crossing strip, the 2.5m clearance and approach stop line
        // form one exclusion for every kind of longitudinal paint.
        const end=[arm.x+arm.u*5.45,arm.z+arm.v*5.45],start=[arm.x-arm.u*2.5,arm.z-arm.v*2.5];
        paintMasks.push(stripPoly(start,end,r.width+.3));
        // The two carriageways share one continuous, marked public crossing.
        const sharesFlyoverCrossing=flyoverCrossing&&flyoverRoads.includes(r.id)&&nearest(arm.x,arm.z,[flyoverCrossing]).d<10;
        if(arm.surveyEnd){const [,ta,h]=arm.surveyEnd,o=ta<0?-1:1;
          // span from the island kerb end across the carriageway
          const e0=o<0?Math.max(ta,-h):Math.min(ta,h);
          crosswalks.push({a:[arm.x+walkX*e0,arm.z+walkZ*e0],b:[arm.x-walkX*o*h,arm.z-walkZ*o*h],w:5,arm});
        }else if(!sharesFlyoverCrossing)crosswalks.push({a:[arm.x+walkX*span/2,arm.z+walkZ*span/2],b:[arm.x-walkX*span/2,arm.z-walkZ*span/2],w:5,arm});
        if(arm.incoming)approaches.push(arm);
      }
    }
  }
  // Surveyed ways retain their curb and median endpoints. Node-only crossings
  // arrive here with endpoints inferred from the road's local normal.
  function addCrossing(pts,w=4.5,allowJunction=false,wayId){
    const a=pts[0],b=pts[pts.length-1],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    if(!allowJunction&&junctions.some(j=>insideJ(j,x,z,14)))return;
    if(crosswalks.some(c=>Math.hypot((c.a[0]+c.b[0])/2-x,(c.a[1]+c.b[1])/2-z)<8))return;
    const width=Math.max(4,Math.min(6,w));
    crosswalks.push({a,b,w:width,wayId});
    paintMasks.push(stripPoly(a,b,width+.5));
  }
  for(const r of crossings){const a=r.pts[0],b=r.pts[r.pts.length-1],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    // 1497710492 crossed a service lane where gotomall's exit 8 stair now stands: its stripes ran into the
    // stair wall. The paved apron around the exit (exit8Apron below) carries that walk instead.
    if(r.id===1497710492)continue;
    // A module-owned zebra may cross a city-owned approach (Samho south).
    // The city reuses this claimed way, so this module must still paint it.
    const shared=junctions.some(j=>j.arms.some(a=>!a.owned&&Math.hypot(a.x-x,a.z-z)<14));
    const flyover=r.id===flyoverCrossingWay;
    addCrossing(r.pts,flyover?flyoverWidth:r.width,shared||flyover,r.id);
  }
  for(const n of K.osm.nodes.filter(n=>n.k==='crossing')){
    const q=nearest(n.x,n.z);if(!q.r||q.d>q.r.width/2||!major(q.r))continue;
    addCrossing([[q.x+q.v*q.r.width/2,q.z-q.u*q.r.width/2],[q.x-q.v*q.r.width/2,q.z+q.u*q.r.width/2]]);
  }
  // The buses' surveyed ribbons replace the overlapping generic car paint.
  const medianBusWays=K.osm.roads.filter(r=>[1420100042,1420100043].includes(r.id));
  const busMasks=medianBusWays.flatMap(r=>r.pts.slice(1).map((b,i)=>stripPoly(r.pts[i],b,6.2)));
  const medianPlatforms=[[-70.27,-95.53,1420100043],[6.55,-132.2,1420100042]].map(([x,z,id])=>{
    const q=nearest(x,z,[byId.get(id)]);return stripPoly([x-q.u*13,z-q.v*13],[x+q.u*13,z+q.v*13],3.2);
  });
  const indexedMasks=[...paintMasks,...busMasks,...medianPlatforms].map(poly=>({poly,bb:K.polyBBox(poly)}));
  const terminalRoad=byId.get(828782198);
  const onTerminalMedian=(x,z)=>{
    const q=nearest(x,z,[terminalRoad]);
    const off=(x-q.x)*(-q.v)+(z-q.z)*q.u;
    return x>=60&&x<=330&&off>=6.9&&off<=12.5;
  };
  function paint(poly,mat,y,includeBus=true){const bb=K.polyBBox(poly),list=includeBus?indexedMasks:indexedMasks.slice(0,paintMasks.length);
    const overlaps=list.filter(({bb:b})=>bb[0]<=b[2]&&bb[2]>=b[0]&&bb[1]<=b[3]&&bb[3]>=b[1]).map(m=>m.poly);
    for(const piece of clipped(poly,overlaps))K.hpoly(mat,piece,y);
  }
  // Each segment is its own rectangle, so every bend leaves an open wedge on its outer side.
  // Fill it, also where the next OSM way of the same street carries on from the last node.
  const sameNode=(p,q)=>Math.abs(p[0]-q[0])<.01&&Math.abs(p[1]-q[1])<.01;
  const carriesOn=(r,list)=>r.name?list.find(o=>o!==r&&o.name===r.name&&o.pts.length>1&&sameNode(o.pts[0],r.pts.at(-1))):null;
  function bendWedges(r){
    const next=carriesOn(r,roads.filter(o=>!foot(o)&&!o.bridge)),pts=next?[...r.pts,next.pts[1]]:r.pts;
    for(let i=1;i+1<pts.length;i++){
      const a=pts[i-1],b=pts[i],c=pts[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);
      if(!l1||!l2)continue;
      const d1=[(b[0]-a[0])/l1,(b[1]-a[1])/l1],d2=[(c[0]-b[0])/l2,(c[1]-b[1])/l2],turn=d1[0]*d2[1]-d1[1]*d2[0];
      if(Math.abs(turn)<.005||d1[0]*d2[0]+d1[1]*d2[1]<.85)continue;
      const w=-Math.sign(turn)*(i===r.pts.length-1?Math.min(r.width,next.width):r.width)/2;
      const wedge=[b,[b[0]-d1[1]*w,b[1]+d1[0]*w],[b[0]-d2[1]*w,b[1]+d2[0]*w]];
      if(!polyMay(wedge,0,ROAD+.1))continue;
      K.hpoly('asphalt',wedge,ROAD);K.phys.addSurface(wedge,ROAD,{tag:'streets'});
    }
  }
  // The 신반포로 flyover approach (x 970..1000) is cut by the map edge while it still climbs. Each deck is closed
  // across its high end, and its open outer edge between stations s0..s1 carries a concrete parapet.
  const deckConc={tex:'concrete',color:0xc2c2b8};
  function deckGuards(p,w,h,end,side,s0,s1){
    const e=at(p,end),top=h(end)+1.1;
    K.wall(e.x-e.v*w/2,e.z+e.u*w/2,e.x+e.v*w/2,e.z-e.u*w/2,0,top,{thick:.3,mat:deckConc});
    const a=at(p,s0,side*w/2),b=at(p,s1,side*w/2),ya=h(s0),yb=h(s1),n=[-a.v*side,0,a.u*side];
    const q=[[a.x,ya-.25,a.z],[b.x,yb-.25,b.z],[b.x,yb+1.1,b.z],[a.x,ya+1.1,a.z]];
    K.quad(deckConc,q,n);K.quad(deckConc,[q[1],q[0],q[3],q[2]],n.map(v=>-v));
    K.phys.addWall(a.x,a.z,b.x,b.z,ya-.25,ya+1.1,.1,'streets',yb-ya);
  }
  // Every claimed ordinary road, including residential branches, is rendered here.
  for(const r of roads) {
    if(r.id===301889788||r.id===301889787||flyIds.has(r.id)||tunnelIds.has(r.id))continue;
    const p=path(r.pts);if(!p.L)continue;
    if(r.footway==='crossing')continue;
    if(foot(r)&&r.bridge) {
      // Flyover sidewalk: same gradient as carriageway 218722037 beside it, and it ends on that deck's end line.
      const lane=byId.get(218722037),a=r.pts[0],b=r.pts.at(-1),u=[(b[0]-a[0])/p.L,(b[1]-a[1])/p.L];
      const L=Math.min(p.L,(lane.pts[0][0]-a[0])*u[0]+(lane.pts[0][1]-a[1])*u[1]),h=s=>WALK+3*s/path(lane.pts).L,w=r.width||2.5,e=at(p,L);
      K.ramp(...a,e.x,e.z,{w,ya:h(0),yb:h(L),mat:'streets-pavers',rails:false});
      deckGuards(p,w,h,L,-1,0,L);
      continue;
    }
    if(foot(r)) {
      for(let i=1;i<r.pts.length;i++){
        const poly=stripPoly(r.pts[i-1],r.pts[i],r.width||2.5);
        if(!polyMay(poly,0,WALK))continue;
        const mouth=sideCutsNear(poly); // slivers left at a mouth corner are dropped
        // OSM joins a sidewalk to the street on the carriageway centre line: the end piece of such a way stops at the carriageway edge.
        const pb=K.polyBBox(poly),lanes=[...new Set([i===1?r.pts[0]:null,i===r.pts.length-1?r.pts[i]:null].filter(Boolean).map(e=>nearest(e[0],e[1],carRoads)).filter(n=>n.r&&n.d<.6).map(n=>n.r))]
          .flatMap(o=>o.pts.slice(1).map((b,k)=>stripPoly(o.pts[k],b,o.width))).filter(c=>{const b=K.polyBBox(c);return b[0]<pb[2]&&b[2]>pb[0]&&b[1]<pb[3]&&b[3]>pb[1];});
        for(const piece of clipped(poly,[eastLot,...mouth,...lanes]))if(!(mouth.length||lanes.length)||Math.abs(K.polyArea(piece))>=1)K.slab(piece,WALK,{mat:'streets-pavers',thick:.15,ceil:false});
      }
      // Each piece is its own rectangle: where the path turns, a round patch of the same width closes the
      // notch between the two rectangle ends (the outer side of a bend was left saw-toothed).
      for(let i=1;i+1<r.pts.length;i++){
        const a=r.pts[i-1],b=r.pts[i],c=r.pts[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);
        if(!l1||!l2||((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/l1/l2>.97)continue;
        const rad=(r.width||2.5)/2,disc=Array.from({length:16},(_,k)=>[b[0]+rad*Math.cos(k*PI/8),b[1]+rad*Math.sin(k*PI/8)]);
        if(!polyMay(disc,0,WALK))continue;
        const mouth=sideCutsNear(disc);
        for(const piece of clipped(disc,[eastLot,...mouth]))if(!mouth.length||Math.abs(K.polyArea(piece))>=1)K.slab(piece,WALK,{mat:'streets-pavers',thick:.15,ceil:false});
      }
      continue;
    }
    const hs=s=>r.bridge?ROAD+3*(r.pts[0][0]>990?1-s/p.L:s/p.L):ROAD;
    // Asphalt and paint stay within half the width of the centre line; cars and zones below still run.
    if(polyMay(r.pts,0,r.bridge?ROAD+3.1:ROAD+.1,r.width/2+4.5)){ // +4 m: a kept car's wheels may rest on a neighbouring road
      for(let i=1;i<r.pts.length;i++)K.ramp(...r.pts[i-1],...r.pts[i],{w:r.width,ya:hs(p.cum[i-1]),yb:hs(p.cum[i]),mat:'asphalt',rails:false});
      if(!r.bridge)bendWedges(r);
      else if(r.pts[0][0]>990)deckGuards(p,r.width,hs,0,-1,0,4.2); // westbound: the eastbound deck ends 4.1 m short beside it
      else deckGuards(p,r.width,hs,p.L,1,0,p.L); // eastbound: south edge
      markings(r,p,hs);
      // Keep ironwork out of pedestrian crossings, bus platforms and open cuts.
      if(major(r) && surfaceRoads.includes(r)) {
        const laneWidth=r.width/laneCount(r);
        for(let s=23+r.id%17;s<p.L-14;s+=59){
          const q=at(p,s,r.width/2-laneWidth*.54);
          if(inCut(q.x,q.z)||inG13(q.x,q.z)||onTerminalMedian(q.x,q.z))continue;
          if(indexedMasks.some(({bb})=>q.x>=bb[0]-.6&&q.x<=bb[2]+.6&&q.z>=bb[1]-.6&&q.z<=bb[3]+.6))continue;
          roadCover(K,q,ROAD+.009);
        }
      }
    }
    if(r.hw!=='busway')for(let s=40;s<p.L-8;s+=70){const q=at(p,s);if(q.x<-650||q.x>650||q.z<-750||q.z>600)continue;const lanes=laneCount(r),k=Math.floor(rnd()*lanes),off=-r.width/2+(k+.5)*r.width/lanes,v=at(p,s,off);
      if(inCut(v.x,v.z)||indexedMasks.some(m=>K.pointInPoly(v.x,v.z,m.poly))||medianBusWays.some(b=>nearest(v.x,v.z,[b]).d<7))continue;
      K.vehicle({x:v.x,z:v.z,y:hs(s),rotY:v.rot+(r.oneway||k>=lanes/2?0:PI),kind:rnd()<.14?'taxi':'car',lamps:true});}
    if(major(r))for(let i=1;i<r.pts.length;i++)K.zone({name:r.name,floor:'지상',sub:r.name==='신반포로'?'고속터미널 · 반포쇼핑타운':r.name==='사평대로'?'서울성모병원 · 서리풀공원':r.name==='잠원로'?'잠원동 · 반포역':'반포대교 · 반포한강공원',poly:stripPoly(r.pts[i-1],r.pts[i],r.width+14),y0:-.2,y1:4,priority:1});
  }
  // 반포대교 south abutment. OSM starts the bridge at the end node of ground carriageway 674432580, but the
  // deck (hangang) is already 15 m up there, so the 20 m carriageway stopped bare on the grass. Close the
  // deck width with a concrete abutment up to the deck underside and the rest of the road end with a barrier.
  {
    const r=byId.get(674432580),e=r.pts.at(-1),q=r.pts.at(-2),L=Math.hypot(e[0]-q[0],e[1]-q[1]),u=[(e[0]-q[0])/L,(e[1]-q[1])/L];
    const P=(t,v=.5)=>[e[0]+u[0]*v-u[1]*t,e[1]+u[1]*v+u[0]*t],mid=P(-8),deck=K.phys.support(...mid,60).y;
    if(deck>8){
      const a=P(-20.3),b=P(4.15),c=P(14.1,.2),conc={tex:'concrete',color:0xc2c2b8}; // the barrier also closes the east sidewalk
      flat(P(12,-3.7),P(12,.2),3.7,WALK,'streets-pavers',true); // the sidewalk band stopped 3.6 m short of the road end
      K.wall(...P(10.18,-3.7),...P(10.18,.2),ROAD,WALK,{thick:.28,mat:0xbfc1ba,solid:false});
      const base=Math.min(...[a,mid,b,c].map(p=>relief(...p)))-.6,top=relief(...mid)+deck-.3;
      K.withTerrainSurface(0,()=>{
        K.wall(...a,...b,base,top,{thick:1,mat:conc});
        K.wall(...P(4.15,.2),...c,base,relief(...c)+.9,{thick:.4,mat:conc});
      });
    }
  }
  const stops=K.osm.nodes.filter(n=>n.k==='bus_stop'&&n.x>-460&&n.x<620&&n.z>-600&&n.z<560);
  const exits=K.osm.exits||[];
  const exit8=exits.find(exit=>exit.ref==='8');
  const bboxes=K.osm.buildings.map(b=>({b,bb:K.polyBBox(b.poly)}));
  const ccStop={x:-171.44,z:-45.71};
  const ccRoad=nearest(ccStop.x,ccStop.z,surfaceRoads.filter(r=>r.name==='신반포로'));
  const ccDir=ccRoad.u<0?-1:1,ccUx=ccRoad.u*ccDir,ccUz=ccRoad.v*ccDir;
  const inWestCanopy=(x,z)=>{
    const dx=x-ccStop.x,dz=z-ccStop.z,along=dx*ccUx+dz*ccUz,across=-dx*ccUz+dz*ccUx;
    return along>-38&&along<2&&across>.2&&across<6.3;
  };
  function inBuilding(x,z,ignoreUnderground=false) {return bboxes.some(({b,bb})=>(!ignoreUnderground||Number(b.layer||0)>=0)&&x>bb[0]-1&&x<bb[2]+1&&z>bb[1]-1&&z<bb[3]+1&&K.pointInPoly(x,z,b.poly));}
  const flyRoads=[...flyIds].map(id=>byId.get(id)).filter(Boolean);
  function clearFurniture(x,z) {return nearest(x,z,flyRoads).d>10&&!inG13(x,z)&&!inCut(x,z)&&!inBuilding(x,z)&&!inWestCanopy(x,z)&&!inTaxiStand(x,z)&&!indexedMasks.some(m=>K.pointInPoly(x,z,m.poly))&&!stops.some(p=>Math.hypot(p.x-x,p.z-z)<10)&&!exits.some(p=>Math.hypot(p.x-x,p.z-z)<5)&&!crossings.some(r=>nearest(x,z,[r]).d<4);}
  const furniture=[],farLamps=[];
  const overWalks=K.osm.roads.filter(r=>r.layer>=0&&!r.tunnel&&(r.hw==='steps'||(foot(r)&&r.bridge))); // stair flights and footbridge decks: no far lamp comes up through them
  const gyeseongLanding=gyeseongNorthLanding(byId.get(gyeseongCrossing));
  function lamp(x,z,rot,y=WALK,surveyed=false) {
    if(y===WALK&&x>89&&x<106&&z>234.8&&z<238.2)return; // the footbridge's south flight (steps 301889787) stands here
    if(y===WALK&&(inG13(x,z)||onTerminalMedian(x,z)||inWestCanopy(x,z)||inTaxiStand(x,z)))return;
    if(y===WALK && gyeseongLanding && !surveyed){
      const {corner,lamp:site}=gyeseongLanding;
      if(Math.hypot(x-corner[0],z-corner[1])<.65 || Math.hypot(x-site[0],z-site[1])<1.25)return;
    }
    const dx=Math.sin(rot),dz=Math.cos(rot);
    K.streetLight?.(x+dx*1.8,y+7.4,z+dz*1.8);
    if(y===WALK && exit8 && Math.hypot(x-exit8.x,z-exit8.z)<5){
      placeExit8Lamp(K,x,y,z,rot);
      K.streetLight?.(x-dx*1.05,y+4.1-.08,z-dz*1.05,.23);
      return;
    }
    const {mast,arm,hood,lens}=roadsideLampShape(x,y,z,rot);
    K.cyl({...mast,mat:C.steel});
    beam(...arm);
    K.box({...hood,mat:C.steel,solid:false});
    K.box({...lens,mat:emit(0xffedc2),solid:false});
  }
  // The short row of stone planters follows the curb in front of the department store.
  // The row begins 2 m east of the taxi stand: 12.8 m farther west its first two planters stood inside the
  // stand's railed queue lane and closed it. The kerb lamp at (-94.2,-70.5) falls midway between two planters.
  const plazaX=-93.96,plazaZ=-69.97,plazaAngle=.3631;
  const plazaCos=Math.cos(plazaAngle),plazaSin=Math.sin(plazaAngle);
  function replacesPlazaTree(x,z){
    const dx=x-plazaX,dz=z-plazaZ;
    return Math.abs(dx*plazaCos-dz*plazaSin)<8.8 && Math.abs(dx*plazaSin+dz*plazaCos)<1.25;
  }
  function treePit(x,z,y=WALK) {
    if(inG13(x,z)||onTerminalMedian(x,z)||inWestCanopy(x,z)||inTaxiStand(x,z))return;
    // NEW-1: police_01 shows an open apron/sky, with no south-kerb trees.
    // Reject only trees here; the furnishing pass still keeps lamps/bollards.
    const south=nearest(x,z,[byId.get(828782198)]);
    const southOff=-(x-south.x)*south.v+(z-south.z)*south.u;
    if(x>=0&&x<=40&&southOff>6.9&&southOff<12.5)return;
    const north=nearest(x,z,[byId.get(523344143)]);
    const northOff=-(x-north.x)*north.v+(z-north.z)*north.u;
    if(x>=-40&&x<=60&&northOff>7.5&&northOff<10.5)return; // replaced by the photographed 7.5 m row below
    const mature=Math.hypot(x-358,z+261)<100||(x>-95&&x<50&&z<-110);
    const h=(mature?10.5:6.5)+rnd()*2,kind=mature?'zelkova':rnd()<.55?'ginkgo':'zelkova';
    if(replacesPlazaTree(x,z))return;
    if(nearCut(x,z,3)||nearSideCut(x,z))return; // not in the mouth of an exit stair (after rnd: the tree sequence stays the same)
    if(x>102&&x<112&&z>229&&z<239)return; // nor under the footbridge's lift landing, 5 m over this sidewalk
    K.box({x,z,y:y+.005,w:1.55,h:.08,d:1.55,mat:0x666d64,top:'streets-grate',solid:false});
    K.tree(x,z,{y:y+.07,h,kind});
    for(const dx of [-.58,.58])for(const dz of [-.58,.58])K.box({x:x+dx,z:z+dz,y:y+.1,w:.045,h:.8,d:.045,mat:C.steel,solid:false});
  }
  const planterName='신반포로 · 석재 화분의 전정 수목';
  const planterOffsets=[-7.8,-2.6,2.6,7.8];
  for(const a of planterOffsets){
    const cx=plazaX+a*plazaCos,cz=plazaZ-a*plazaSin;
    const corners=[[-.42,-.42],[.42,-.42],[.42,.42],[-.42,.42]].map(([u,v])=>
      [cx+u*plazaCos+v*plazaSin,cz-u*plazaSin+v*plazaCos]);
    K.phys.addPolyWalls(corners,WALK,WALK+.68,.015,'streets');
  }
  K.detail({name:planterName,floor:'지상',rect:[plazaX-8.2,plazaZ-3.7,plazaX+8.2,plazaZ+3.7],
    y0:WALK,y1:WALK+1.72,visualOnly:true,silhouetteDistance:145,
    visibleFrom:(x,y,z)=>y>-1 && y<7 && (x-plazaX)*plazaSin+(z-plazaZ)*plazaCos<20}, kit=>{
    const T=kit.THREE,ground=relief(plazaX,plazaZ);
    const translations=planterOffsets.map(a=>[a,relief(plazaX+a*plazaCos,plazaZ-a*plazaSin)-ground,0]);
    // A single painted profile is available on the first visible frame. The
    // eight-sided crown sits above the square rim and its short stem.
    const profile=[
      [.40,0,0x74726f],[.42,.66,0x817e79],[.36,.68,0x545044],[.074,.68,0x4e4337],
      [.052,1.05,0x534a3b],[.35,1.18,0x384d30],[.69,1.31,0x465d38],
      [.61,1.46,0x536e3e],[.32,1.57,0x607746],[0,1.59,0x617747]];
    const far=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),8);
    const pos=far.attributes.position,col=new Float32Array(pos.count*3),paint=new T.Color();
    for(let i=0;i<pos.count;i++){
      const j=i%profile.length,[r,,tone]=profile[j],x=pos.getX(i),z=pos.getZ(i);
      if(j<3){const scale=r/Math.max(Math.abs(x),Math.abs(z));pos.setXYZ(i,x*scale,pos.getY(i),z*scale);}
      paint.setHex(tone).toArray(col,3*i);
    }
    far.setAttribute('color',new T.BufferAttribute(col,3));far.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({vertexColors:true});mat.defines={BANPO_RIGID:1,STREET_TREE:1};
    placeSingleDetail(kit,{name:planterName,file:'../sinbanpo-plaza-planters/planter.glb',
      at:[plazaX,WALK,plazaZ],angle:plazaAngle,rigidGround:ground,translations,
      fallback:far,fallbackMaterial:mat,eyeHeight:1,range:29,exitRange:34,floorTolerance:4,
      closeVisibleFrom:eye=>(eye.x-plazaX)*plazaSin+(eye.z-plazaZ)*plazaCos<20,
      loadSurface:async file=>(await import('../../assets/models/sinbanpo-plaza-planters/model.js')).loadPlazaPlanter(T,file)});
  });
  // Offset the actual south carriageway edge. Use final world-x for the arch
  // crossing, so the road's 21-degree angle cannot shift grass into its opening.
  function terminalStrip(x0,x1,offset,width,draw) {
    const p=path(terminalRoad.pts);
    for(let i=1;i<p.pts.length;i++){
      const seg=path([p.pts[i-1],p.pts[i]]),a=at(seg,0,offset),b=at(seg,seg.L,offset);
      const lo=Math.max(x0,a.x),hi=Math.min(x1,b.x);if(hi<=lo)continue;
      const pos=x=>[x,mix(a.z,b.z,(x-a.x)/(b.x-a.x))];
      let poly=stripPoly(pos(lo),pos(hi),width);
      poly=half(half(poly,[x0,1],[x0,-1],true),[x1,-1],[x1,1],true);
      draw(poly,pos(lo),pos(hi));
    }
  }
  // Sidewalks stop across side roads, crossings and building footprints. The
  // inner edge of a paired carriageway is rejected by the road proximity test.
  const forkLanes=publicForkRoads.map(id=>byId.get(id)).filter(r=>r.hw!=='footway');
  const forkApproaches=new Set([218681382,498559933,218870945,691602197]);
  const forkCuts=forkLanes.flatMap(r=>r.pts.slice(1).map((b,i)=>stripPoly(r.pts[i],b,r.width+.25)));
  // North side of 498559932 and of the lanes that climb out of the underpass (473798790): the terrain under the
  // band already falls towards the level below the garden deck, and paving laid on it folded down that slope.
  // There each cross-section of the band stays level with its kerb wherever the ground is lower (onKerbLevel);
  // the grass bank of _gardenFrontage.js begins on the band's outer edge at the same height.
  const kerbLevels=new Map();
  const kerbLevel=(r,side)=>{
    if(side!==1||(r.id!==498559932&&r.id!==473798790&&r.id!==691602197))return null;
    if(!kerbLevels.has(r.id)){
      const p=path(r.pts),A=at(p,0,r.width/2+.15),B=at(p,p.L,r.width/2+.15),dx=B.x-A.x,dz=B.z-A.z,L2=dx*dx+dz*dz;
      kerbLevels.set(r.id,(x,z)=>{const t=Math.max(0,Math.min(1,((x-A.x)*dx+(z-A.z)*dz)/L2));return Math.max(relief(x,z),relief(A.x+dx*t,A.z+dz*t));});
    }
    return kerbLevels.get(r.id);
  };
  const onKerbLevel=(r,side,fn)=>{const surface=kerbLevel(r,side);return surface?K.withTerrainSurface(surface,fn):fn();};
  for(const r of surfaceRoads.filter(major)) {
    const p=path(r.pts);
    for(const side of [-1,1])for(let s=4;s<p.L-2;s+=7) {
      const off=side*(r.width/2+2),q=at(p,s,off),n=nearest(q.x,q.z,surfaceRoads.filter(a=>a!==r));
      if(inG13(q.x,q.z)||onTerminalMedian(q.x,q.z))continue;
      if((n.r&&n.d<n.r.width/2+1.5)||inBuilding(q.x,q.z)||inCut(q.x,q.z))continue;
      const a=at(p,Math.max(0,s-3.6),off),b=at(p,Math.min(p.L,s+3.6),off);
      const fork=forkApproaches.has(r.id);
      // Paving and kerb only; the furniture below decides the random tree sequence and must always run.
      if(!may(Math.min(a.x,b.x)-4.2,Math.min(a.z,b.z)-4.2,Math.max(a.x,b.x)+4.2,Math.max(a.z,b.z)+4.2,ROAD,WALK));
      else if(fork){
        onKerbLevel(r,side,()=>{for(const poly of clipped(stripPoly([a.x,a.z],[b.x,b.z],3.7),forkCuts)){
          K.slab(poly,WALK,{mat:'streets-pavers',thick:WALK,ceil:false});
        }});
      }else{
        const strip=stripPoly([a.x,a.z],[b.x,b.z],3.7),mouth=sideCutsNear(strip);
        if(!mouth.length)onKerbLevel(r,side,()=>flat([a.x,a.z],[b.x,b.z],3.7,WALK,'streets-pavers',true));
        else for(const poly of clipped(strip,mouth))if(Math.abs(K.polyArea(poly))>=1)K.slab(poly,WALK,{mat:'streets-pavers',thick:.15,ceil:false});
      }
      const nr=fork?nearest(q.x,q.z,forkLanes):null;
      if(nr?.r && nr.d<nr.r.width/2+3.6) continue;
      const ca=at(p,Math.max(0,s-3.6),side*(r.width/2+.18)),cb=at(p,Math.min(p.L,s+3.6),side*(r.width/2+.18));
      const kerbMouth=sideCutsNear(stripPoly([ca.x,ca.z],[cb.x,cb.z],.28));
      if(kerbMouth.length){
        // the kerb stops at the side street's carriageway edges
        for(let k=0;k<8;k++){const u=[mix(ca.x,cb.x,k/8),mix(ca.z,cb.z,k/8)],v=[mix(ca.x,cb.x,(k+1)/8),mix(ca.z,cb.z,(k+1)/8)];
          if(!kerbMouth.some(m=>K.pointInPoly((u[0]+v[0])/2,(u[1]+v[1])/2,m))&&!inCut(...u)&&!inCut(...v))K.wall(...u,...v,ROAD,WALK,{thick:.28,mat:0xbfc1ba,solid:false});}
      }else
      if(!inCut(ca.x,ca.z)&&!inCut(cb.x,cb.z)){
        K.wall(ca.x,ca.z,cb.x,cb.z,ROAD,WALK,{thick:.28,mat:0xbfc1ba,solid:false});
        kerbDetail(K,ca,cb,side,ROAD,WALK);
      }
      if(Math.abs(q.x)<650&&q.z>-750&&q.z<650&&clearFurniture(q.x,q.z)&&furniture.every(a=>Math.hypot(a[0]-q.x,a[1]-q.z)>17)) {
        onKerbLevel(r,side,()=>{
        const f=at(p,s,side*(r.width/2+1.2));treePit(f.x,f.z);furniture.push([q.x,q.z]);
        if(furniture.length%2===0){const l=at(p,s+5,side*(r.width/2+.7));if(!nearSideCut(l.x,l.z))lamp(l.x,l.z,q.rot+side*PI/2);}
        if(furniture.length%4===0){const m=at(p,s+2.4,side*(r.width/2+2.5));if(!inBuilding(m.x,m.z)&&!inCut(m.x,m.z))K.person(m.x,WALK,m.z);} // beside the tree pit, not on its grate
        });
      }else if(!(Math.abs(q.x)<650&&q.z>-750&&q.z<650)&&clearFurniture(q.x,q.z)&&farLamps.every(a=>Math.hypot(a[0]-q.x,a[1]-q.z)>(a[2]===side?34:16))){
        // Night sweep N048/N049: beyond the tree-lined core the kerbs had no lamp at all. Lamps only (no rnd()),
        // every 34 m on each kerb (the core's spacing), so the tree and traffic sequence stays as it was.
        const l=at(p,s+5,side*(r.width/2+.7));
        if(!nearSideCut(l.x,l.z)&&!inBuilding(l.x,l.z)&&!inCut(l.x,l.z)&&!overWalks.some(o=>nearest(l.x,l.z,[o]).d<o.width/2+1.5)){farLamps.push([q.x,q.z,side]);onKerbLevel(r,side,()=>lamp(l.x,l.z,q.rot+side*PI/2));}
      }
    }
  }
  // Where a street changes from one OSM way to the next, the 7 m pieces above stop short of the shared
  // node and the bend opens a wedge on its outer side. Carry the paving and kerb through. Paving only,
  // so the furniture sequence above stays the same.
  for(const r of surfaceRoads.filter(major)) {
    const next=carriesOn(r,surfaceRoads.filter(major));
    if(!next)continue;
    const p=path(r.pts),pn=path(next.pts);
    if(p.L<8||pn.L<1)continue;
    let last=4;while(last+7<p.L-2)last+=7;
    const from=Math.min(p.L,last+3.6),fork=forkApproaches.has(r.id)||forkApproaches.has(next.id);
    const e=at(p,p.L),f=at(pn,0),outer=-Math.sign(e.u*f.v-e.v*f.u);
    for(const side of [-1,1]){
      const off=side*(r.width/2+2),offN=side*(next.width/2+2),m=at(p,p.L,off);
      if(inG13(m.x,m.z)||onTerminalMedian(m.x,m.z)||inBuilding(m.x,m.z)||inCut(m.x,m.z))continue;
      // Inner edge of a paired carriageway (same test as the 7 m pieces above): no paving island on the centre line.
      const nb=nearest(m.x,m.z,surfaceRoads.filter(o=>o!==r&&o!==next&&major(o)&&o.oneway&&o.name===r.name));
      if(nb.r&&nb.d<nb.r.width/2+1.5)continue;
      const a=at(p,from,off),b=at(p,p.L,off),c=at(pn,0,offN),d=at(pn,.4,offN);
      const polys=[stripPoly([a.x,a.z],[b.x,b.z],3.7),stripPoly([c.x,c.z],[d.x,d.z],3.7)];
      const kb=at(p,p.L,side*(r.width/2+.18)),kc=at(pn,0,side*(next.width/2+.18));
      if(side===outer){
        const ring=(q,o,w)=>at(q,o,side*(w/2+.15)),rim=(q,o,w)=>at(q,o,side*(w/2+3.85));
        const pts=[ring(p,p.L,r.width),rim(p,p.L,r.width),rim(pn,0,next.width),ring(pn,0,next.width)];
        polys.push(pts.map(q=>[q.x,q.z]));
      }
      for(const poly of polys){
        if(!polyMay(poly,ROAD,WALK,4.2))continue;
        onKerbLevel(kerbLevel(r,side)?r:next,side,()=>{for(const piece of fork?clipped(poly,forkCuts):[poly])K.slab(piece,WALK,{mat:'streets-pavers',thick:fork?WALK:.15,ceil:false});});
      }
      const ka=at(p,from,side*(r.width/2+.18)),kd=at(pn,.4,side*(next.width/2+.18));
      const kerbs=[[ka,kb],[kc,kd]];if(side===outer)kerbs.push([kb,kc]);
      for(const [u,v] of kerbs)if(!inCut(u.x,u.z)&&!inCut(v.x,v.z))K.wall(u.x,u.z,v.x,v.z,ROAD,WALK,{thick:.28,mat:0xbfc1ba,solid:false});
    }
  }
  // 498559932 runs straight on as 473798790 under another name, so the loop above skips their node and the
  // north band stopped for 4.5 m there. Same band and kerb across the node.
  {
    const r=byId.get(498559932),next=byId.get(473798790),p=path(r.pts),pn=path(next.pts);
    let last=4;while(last+7<p.L-2)last+=7;
    const a=at(p,last+3.6,r.width/2+2),b=at(pn,.4,next.width/2+2),ka=at(p,last+3.6,r.width/2+.18),kb=at(pn,.4,next.width/2+.18);
    if(polyMay(stripPoly([a.x,a.z],[b.x,b.z],3.7),ROAD,WALK,4.2)){
      onKerbLevel(r,1,()=>flat([a.x,a.z],[b.x,b.z],3.7,WALK,'streets-pavers',true));
      K.wall(ka.x,ka.z,kb.x,kb.z,ROAD,WALK,{thick:.28,mat:0xbfc1ba,solid:false});
    }
  }
  placeXiPortal(K);
  plantSurveyedPinOaks(K);
  // sr-07 / street_01: continuous mature light-green crowns on the north
  // sidewalk. OSM chainage preserves the oblique kerb at both ends of the row.
  // Keep the whole row in the street tile. A short detail radius makes
  // mature crowns pop in when looking across the boulevard.
  {
    const p=path(byId.get(523344143).pts);
    for(let s=0;s<p.L;s+=7.5){
      const q=at(p,s,8.5);
      // The mall footprint is layer -1: it must not erase surface trees.
      // Above-ground buildings/canopies and the 8-2 mouth retain clearance.
      if(q.x< -40||q.x>60||inBuilding(q.x,q.z,true)||inCut(q.x,q.z)||nearCut(q.x,q.z,3)||
        exits.some(e=>e.ref==='8-2'&&Math.hypot(e.x-q.x,e.z-q.z)<3))continue;
      K.box({x:q.x,z:q.z,y:WALK+.005,w:1.55,h:.06,d:1.55,mat:0x666d64,top:'streets-grate',solid:false});
      plantStreetTree(K,'streets',q.x,q.z,WALK+.06,'zelkova',10.9+.66*Math.sin(s*4.32),.17,7,8);
    }
  }
  // gb_03/04/05: low concrete island, 1.2m grass inside a 1.5m kerb envelope;
  // no trees or poles between the through lanes and the terminal service lane.
  for(const [x0,x1] of [[60,315]]){
    terminalStrip(x0,x1,7.85,1.5,poly=>K.slab(poly,ROAD+.2,{mat:0xb9b6ad,thick:.2,ceil:false}));
    terminalStrip(x0,x1,7.85,1.2,poly=>K.hpoly(0x6f8f3e,poly,ROAD+.202));
  }
  // sr-02 / gb_03: the crossing is behind an uninterrupted planted island.
  // Follow the 21-degree road bearing, not a fixed world-z rectangle. These
  // street surfaces also cover the older terminal brick that extended into
  // the service lane and its public sidewalk; the terminal owns the arches.
  terminalStrip(110,200,11.3,5.4,poly=>K.slab(poly,ROAD+.008,{mat:'asphalt',thick:.05,ceil:false}));
  for(const off of [8.85,13.75])terminalStrip(110,200,off,.15,poly=>K.hpoly(C.white,poly,ROAD+.012));
  terminalStrip(110,200,19,10,poly=>K.slab(poly,WALK,{mat:'streets-arch-pavers',thick:.15,ceil:false}));
  terminalStrip(110,200,14.1,.22,poly=>K.slab(poly,WALK+.025,{mat:0xc2c1b9,thick:.18,ceil:false}));
  terminalStrip(136,146,11.3,.01,(poly,a,b)=>arrow(path([a,b]),5,0,ROAD+.015,false));
  // Outer sidewalk: the roadview red strip sits by the fence, not on the island.
  // Separate runs follow the service-lane side and then the parking-lot edge.
  const gbPoint=(u,v)=>[2.3+.9348*u+.3552*v,-59.24-.3552*u+.9348*v];
  const fenceRuns=[[[75,-33],[95,-33]],[[100,-25],[156,-25]],[[170,-25],[207,-25]],[[236,-44],[260,-44]]];
  const serviceCuts=K.osm.roads.filter(r=>[1065783063,1065783064,1065783065,1065783067].includes(r.id))
    .flatMap(r=>r.pts.slice(1).map((b,i)=>stripPoly(r.pts[i],b,r.width+.1)));
  for(const [index,pair] of fenceRuns.entries()){
    const [a,b]=pair.map(([u,v])=>gbPoint(u,v));
    for(const poly of clipped(stripPoly(a,b,2),serviceCuts))
      K.slab(poly,WALK,{mat:index===1||index===2?'streets-arch-pavers':'streets-kerb-brick',thick:.15,ceil:false});
  }
  // gb_03: 0.5 m white bars continue from the service kerb through the arch.
  // Keep the grass island intact; the zebra begins on the public sidewalk.
  for(let off=14.5;off<24;off+=1)
    terminalStrip(141.5,148.5,off,.5,poly=>K.hpoly(C.white,poly,WALK+.012));
  for(const [x,z] of [[114.2336,-130.6556],[184.344,-157.296]])lamp(x,z,PI+.365);
  // Night sweep N051: no kerb run passes the 사평대로 pedestrian island (footway 1232132177), so its two
  // crossings were unlit. One mast per crossing head, arm along the crossing.
  lamp(456,25,.45);lamp(452,16,-2.1);
  // Night sweep U050-1/U046-1/U053-1/U047-2: the kerb run skipped its lamp here (ramp, stop, crossing or tree
  // count), leaving 25-36 m gaps beyond a lamp's reach. One mast on the kerb nearest each dark spot.
  for(const [id,x,z,sides] of [[525738543,-525,-525,[-1,1]],[525738544,-458,-383],[498559932,345,69],[1011881496,-60,597]]){
    const r=byId.get(id),q=r&&nearest(x,z,[r]);if(!q?.r)continue;
    for(const side of sides||[Math.sign((z-q.z)*q.u-(x-q.x)*q.v)||1]){const off=side*(r.width/2+.7);onKerbLevel(r,side,()=>lamp(q.x-q.v*off,q.z+q.u*off,q.rot+side*PI/2,WALK,true));}
  }
  // sr-03: single swept arm immediately east of the butterfly arch.
  {
    const x=151,z=-145,y=WALK,col=0x8d9396;
    K.cyl({x,z,y,r:.12,h:9.45,seg:12,mat:col});
    const q=nearest(x,z,[terminalRoad]),nx=q.v,nz=-q.u;
    let prev=[x,y+9.45,z];
    for(let k=1;k<=10;k++){
      const t=k/10,p=[x+nx*2.5*t,y+9.45+.55*Math.sin(t*PI/2),z+nz*2.5*t];
      beam(prev,p,.085,col);prev=p;
    }
    K.box({x:prev[0],z:prev[2],y:prev[1]-.12,w:.36,h:.13,d:.9,rotY:Math.atan2(nx,nz),mat:0x727c7d,solid:false});
    K.box({x:prev[0],z:prev[2],y:prev[1]-.125,w:.27,h:.015,d:.7,rotY:Math.atan2(nx,nz),mat:emit(0xe9eedc),solid:false});
  }
  // sr-04: back of the eastbound cantilever sign, south kerb of the road.
  // Its location is an image estimate; it must not be planted in westbound lanes.
  {
    const x=26,z=-117.5,q=nearest(x,z,[terminalRoad]),nx=q.v,nz=-q.u;
    const col=0x8d9396,rot=Math.atan2(q.u,q.v),px=x+nx*3,pz=z+nz*3;
    K.cyl({x,z,y:WALK,r:.25,h:8.9,seg:12,mat:col});
    beam([x,8.65,z],[x+nx*7.3,8.65,z+nz*7.3],.16,col);
    K.box({x:px,z:pz,y:6,w:6,h:2.5,d:.18,rotY:rot,mat:0x7d8285,solid:false});
    for(const side of [-1,1])for(const h of [6.12,8.38])
      beam([px-nx*2.85+q.u*side*.12,h,pz-nz*2.85+q.v*side*.12],[px+nx*2.85+q.u*side*.12,h,pz+nz*2.85+q.v*side*.12],.045,0xb2b9b7);
    for(let s=-2.6;s<2.7;s+=1.3)beam([px+nx*s+q.u*.12,6.13,pz+nz*s+q.v*.12],[px+nx*s+q.u*.12,8.36,pz+nz*s+q.v*.12],.035,col);
  }
  // Raised granite-edged island wrapping the existing line-3 exit 1 shaft.
  // The SE mouth remains paved and open; gotomall owns stairs and balustrades.
  const policeIsland=[[39.7,-121.3],[44.7,-124],[48.4,-121.5],[55.7,-108.1],[57.2,-103.6],[53.6,-100],[49.2,-101.9],[44,-113]];
  K.slab(policeIsland,.18,{mat:'streets-pavers',thick:.18,ceil:false}); // proxy clips exitOneHole once
  for(let i=0;i<policeIsland.length;i++){
    if(i===4||i===5)continue; // step-free mouth landing
    const a=policeIsland[i],b=policeIsland[(i+1)%policeIsland.length];K.wall(...a,...b,0,.18,{thick:.22,mat:0xc2c4bd,solid:false});
  }
  // The planted tip of the police island is not a strip of walkable
  // paving. Fill the interior too: a hollow kerb still let visitors spawn
  // between the boxwoods on the way to the first subway entrance.
  const tip=[[40.1,-121],[44.5,-123.4],[47.4,-121.7],[43.6,-119.8]];
  K.hpoly({tex:'grass',color:0x718245},tip,.412);
  for(let i=0;i<4;i++){
    const a=tip[i],b=tip[(i+1)%4];
    K.wall(...a,...b,.18,.408,{thick:.112,mat:0x958679,solid:false});
    K.wall(...a,...b,.408,.481,{thick:.173,mat:0xcfc0aa,solid:false});
  }
  // Taper the collision radii along the median, leaving the carriageway
  // clear on the narrow ends. No hollow space inside a ring of walls.
  for(const [x,z,r] of [[40.32,-121,.093],[40.84,-121.05,.29],[41.5,-121.1,.57],
    [42.38,-121.25,.976],[43.13,-121.39,1.18],[43.65,-120.49,.509],
    [44.41,-122.72,.476],[46.99,-121.7,.196],[46.28,-121.68,.52],
    [45.41,-121.68,1.011],[44.53,-121.63,1.354],[43.86,-121.54,1.487]])
    K.phys.addWall(x-.046,z,x+.046,z,.18,.94,r,'streets');
  for(const [i,[x,z]] of [[41.4,-121.11],[42.43,-121.32],[43.4,-121.8],
    [44.64,-122.44],[45.55,-121.93],[44.76,-121.17],[43.56,-120.72]].entries()){
    K.dome({x,z,y:.405,rx:.678,ry:.48+.083*Math.sin(i*2.75),rz:.519,seg:9,rings:5,
      mat:[0x5a753d,0x495d37,0x56692c][i%3]});
    K.dome({x:x-.158,z:z-.047,y:.584,rx:.437,ry:.324,rz:.338,seg:7,rings:3,mat:0x6a823e});
  }
  flat([52.2,-102],[53.8,-103.2],.6,.19,'streets-tactile');
  // A small slip-road island at Samho Garden. OSM road envelopes leave this
  // corner clear; the crossing's north landing is paving rather than shrubs.
  const slipIsland=[[466,53],[472,52],[476,57],[473,61],[468,58],[464,55]];
  K.slab(slipIsland,.18,{mat:'streets-pavers',thick:.18,ceil:false});
  K.hpoly({tex:'grass',color:0x78944d},[[467,55],[471.8,54],[474,57],[472.5,59],[468.5,57]],.185);
  for(const [x,z] of [[469,55.5],[471.5,56],[472,58]])K.dome({x,z,y:.18,rx:.65,ry:.45,rz:.6,seg:8,rings:4,mat:0x56753e});
  flat([469.8,53],[472.5,53],.6,.19,'streets-tactile');
  if(gyeseongLanding){
    const {lamp:[x,z],yaw,warning}=gyeseongLanding;
    lamp(x,z,yaw,WALK,true);
    K.hpoly('streets-tactile',warning,WALK+.006);
  }
  for(const {curb,warning} of flyoverLandingPads){
    K.slab(curb,WALK,{mat:'streets-pavers',thick:.15,ceil:false});
    K.hpoly('streets-tactile',warning,WALK+.006);
  }
  // A point outside a road's bounding box (grown by half its width) is off that road: most roads need no closer look.
  const roadReach=roadNetwork.map(r=>{const m=r.width/2+.3,b=K.polyBBox(r.pts);return [b[0]-m,b[1]-m,b[2]+m,b[3]+m];});
  const offRoads=(x,z)=>roadNetwork.every((r,i)=>{const b=roadReach[i];return x<b[0]||x>b[2]||z<b[1]||z>b[3]||nearest(x,z,[r]).d>r.width/2+.3;});
  const pavement=(x,z)=>!(x>346&&x<487&&z>-49&&z<86&&
    forkLanes.some(r=>nearest(x,z,[r]).d<r.width/2+.3)) && (medianPlatforms.some(p=>K.pointInPoly(x,z,p))||offRoads(x,z));
  function curbSite(x,z,dx,dz){for(let t=0;t<=32;t+=.5){const xx=x+dx*t,zz=z+dz*t;if(pavement(xx,zz)&&!inBuilding(xx,zz)&&!inCut(xx,zz))return [xx,zz];}return null;}
  const pedestrianSites=[];
  function bollard(x,z,y=WALK){
    K.cyl({x,z,y,r:.085,h:.82,seg:8,mat:0x34393a});
    for(const h of [.54,.68])K.cyl({x,z,y:y+h,r:.089,h:.055,seg:8,mat:C.yellow,solid:false});
  }
  function pedestrianSignal(x,z,ux,uz){
    const site=curbSite(x,z,-ux,-uz);if(!site)return;
    // The south-arm crossing's median end found the G2 sidewalk 23 m away, beside no crossing.
    if(Math.hypot(x+347.9,z+19.1)<1.5&&Math.hypot(site[0]-x,site[1]-z)>12)return;
    [x,z]=site;
    // These two old standalone heads share the roadview-aligned southeast mast.
    if([[383.53,-248.49],[374.03,-243.41]].some(([px,pz])=>Math.hypot(x-px,z-pz)<.65))return;
    if(pedestrianSites.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.4))return;pedestrianSites.push(site);
    const rot=Math.atan2(ux,uz),side=[uz,-ux],P=(a,y,b=.135)=>[x+side[0]*a+ux*b,y,z+side[1]*a+uz*b];
    K.cyl({x,z,y:WALK,r:.055,h:2.95,seg:8,mat:C.steel});
    K.box({x,z,y:2.18,w:.32,h:.68,d:.23,rotY:rot,mat:0x171d21,solid:false});
    for(const [cy,green] of [[2.68,false],[2.36,true]]){
      const col=emit(green?0x1f5e48:0xff4a3b),pt=P(0,cy+.072);
      K.dome({x:pt[0],y:pt[1],z:pt[2],rx:.042,ry:.042,rz:.025,seg:8,rings:4,hemi:false,mat:col});
      beam(P(0,cy+.025),P(0,cy-.055),.019,col);
      for(const side of [-1,1]){
        beam(P(0,cy-.05),P(side*.05,cy-.13),.015,col);
        beam(P(0,cy+.015),P(side*(green?.07:.04),cy-.035),.014,col);
      }
    }
  }
  // Place the two street-facing complex markers inside their mapped parcels.
  const residentialStreet=byId.get(523344140);
  for(const [id,name,side] of [[413354835,'반포르엘',-1],[413367377,'신반포4차',1]]){
    const parcel=K.osm.areas.find(a=>a.id===id);
    const road=nearest(-94,-235,[residentialStreet]),nx=-road.v*side,nz=road.u*side;
    K.zone({name,floor:'거리',sub:'신반포로23길',poly:parcel.poly,y0:0,y1:3,priority:2});
    for(let off=road.r.width/2+2;off<45;off+=.5){
      const x=road.x+nx*off,z=road.z+nz*off;
      if(!K.pointInPoly(x,z,parcel.poly)||inBuilding(x,z))continue;
      const rotY=Math.atan2(-nx,-nz);
      K.box({x,z,y:.08,w:4.2,d:.48,h:1.25,rotY,mat:0x605d56});
      K.sign(name,{x:x-nx*.26,z:z-nz*.26,y:.83,w:3.55,h:.52,rotY,bg:null,fg:'#fff4da'});
      K.spawn({name:name+' · 신반포로23길',x:road.x+nx*(road.r.width/2+1),z:road.z+nz*(road.r.width/2+1),y:WALK,yaw:rotY,group:'고속터미널 거리'});
      break;
    }
  }
  const crossingControls = K.osm.nodes.filter(n => n.k === 'crossing' &&
    ['uncontrolled', 'traffic_signals'].includes(n.crossing));
  function hasPedestrianSignal(a, b) {
    // Match the nearest explicit control tag on this crossing strip. A node
    // on a neighbouring carriageway must not disable this crossing's heads.
    const dx = b[0] - a[0], dz = b[1] - a[1], lengthSquared = dx*dx + dz*dz;
    let best = 2, control;
    for (const n of crossingControls) {
      const t = Math.max(0, Math.min(1, ((n.x-a[0])*dx + (n.z-a[1])*dz) / (lengthSquared || 1)));
      const distance = Math.hypot(n.x-a[0]-t*dx, n.z-a[1]-t*dz);
      if (distance < best) { best = distance; control = n.crossing; }
    }
    return control !== 'uncontrolled';
  }
  function zebra(a,b,w=5,wayId){
    const p=path([a,b]);
    if(wayId===banpoStopWay){
      for(const face of banpoStopMarkings(a,b))K.hpoly(banpoStopPaint,face,ROAD+.034);
    }else if(wayId===flyoverCrossingWay){
      for(const face of flyoverMarkings(a,b))K.hpoly(C.white,face,ROAD+.034);
    }else for(let s=.24;s<p.L-.2;s+=.96){const q=at(p,s),r=at(p,Math.min(p.L-.15,s+.48));flat([q.x,q.z],[r.x,r.z],w,ROAD+.034,C.white);}
    if(wayId===flyoverCrossingWay){
      for(const landing of flyoverLandingPads)placePedestrianHead(K,landing,WALK);
      return;
    }
    const signalised = hasPedestrianSignal(a, b);
    for(const [end,sgn] of [[0,-1],[p.L,1]]){
      const q=at(p,end),x=q.x+q.u*sgn*.6,z=q.z+q.v*sgn*.6;
      // Warning tiles follow the walking axis; the 0.15m curb is stepable.
      // In half-metre pieces: a crossing that lands beside an exit stair must not lay tiles over the stair hole.
      for(let t=-w/2+.25;t<w/2;t+=.5){const tx=x-q.v*t,tz=z+q.u*t;if(pavement(tx,tz)&&!nearCut(tx,tz,.3))K.box({x:tx,z:tz,y:WALK+.003,w:.5,h:.012,d:.6,rotY:q.rot,mat:'streets-tactile',solid:false});}
      const px=x-q.v*(w/2+.4),pz=z+q.u*(w/2+.4);
      if (signalised) pedestrianSignal(px,pz,-q.u*sgn,-q.v*sgn);
      const bx=x+q.v*(w/2-.2),bz=z-q.u*(w/2-.2);if(pavement(bx,bz)&&!nearCut(bx,bz,.3))bollard(bx,bz);
    }
  }
  // A signal head searches 32 m for pavement and dedupes within 1.4 m: a zebra whose
  // 36 m surround is hidden can neither draw nor block a kept head.
  for(const c of crosswalks)if(polyMay([c.a,c.b],0,3.2,36))zebra(c.a,c.b,c.w,c.wayId);
  // The completion aerial shows a five-bar zebra and paired triangles
  // across the curved G14 slip lane, separate from the main junction zebras.
  // Fit only the paint to the existing OSM link; no new traffic controls.
  const g14Slip=byId.get(715692644);
  if(g14Slip){
    const lane=path(g14Slip.pts),s=lane.L*.548,q=at(lane,s);
    if(nearMay(q.x,q.z,5,ROAD,ROAD+.08)){
      const xy=(along,across)=>[q.x+q.u*along-q.v*across,q.z+q.v*along+q.u*across];
      const paintY=ROAD+.036;
      for(let i=-2;i<=2;i++){
        const across=i*.704;
        flat(xy(-1.28,across),xy(1.28,across),.385,paintY,C.white);
      }
      for(const across of [-.79,.79])
        K.hpoly(C.white,[xy(-2.03,across),xy(-2.93,across+.32),xy(-2.93,across-.32)],paintY,true);
    }
  }
  function signal(a){
    const far=a.j.arms.filter(b=>b!==a&&b.u*a.u+b.v*a.v<-.55&&(!a.r.oneway||!b.incoming))
      .sort((b,c)=>Number(c.r.name===a.r.name)-Number(b.r.name===a.r.name))[0];
    const base=far||{x:a.j.x-a.u*18,z:a.j.z-a.v*18,r:a.r};
    const nx=a.v,nz=-a.u,rot=Math.atan2(a.u,a.v),reach=Math.max(6,Math.min(12,a.r.width*.65+1));
    let x=base.x+nx*(base.r.width/2+1),z=base.z+nz*(base.r.width/2+1);
    // OSM parallel carriageway widths sometimes overlap: find actual pavement
    // beyond their union before placing the mast's collision base.
    let site=curbSite(x,z,nx,nz);
    if(!site)for(const t of [4,8,12]){site=curbSite(x-a.u*t,z-a.v*t,nx,nz);if(site)break;}
    if(!site)return;[x,z]=site;
    if(Math.hypot(x-384.49,z+254.80)<.75)return;
    K.withTerrainAnchor(x, z, () => {
      K.cyl({x,z,y:WALK,r:.14,h:6.8,seg:10,mat:C.silver});
      K.box({x,z,y:WALK,w:.42,h:.22,d:.42,mat:0x8d9290});
      beam([x,6.85,z],[x-nx*reach,6.85,z-nz*reach],.105,C.silver);
      beam([x,6.3,z],[x-nx*2,6.85,z-nz*2],.065,C.silver);
      const busy=Math.hypot(a.j.x-358,a.j.z+261)<20;
      for(const offset of busy?[reach-.65,Math.max(3.4,reach*.47)]:[reach-.65]){
        const hx=x-nx*offset,hz=z-nz*offset;
        beam([hx,6.85,hz],[hx,6.27,hz],.045,C.steel);
        K.box({x:hx,z:hz,y:6.03,w:1.35,h:.4,d:.28,rotY:rot,mat:0x20272b,solid:false});
        for(let i=0;i<4;i++){
          const px=hx+nx*(i-1.5)*.31+a.u*.155,pz=hz+nz*(i-1.5)*.31+a.v*.155;
          K.box({x:px,z:pz,y:6.09,w:.245,h:.28,d:.11,rotY:rot,mat:0x10181b,solid:false});
          if(i===2)K.sign('←',{x:px+a.u*.061,z:pz+a.v*.061,y:6.23,w:.19,h:.19,rotY:rot,bg:'#101b18',fg:'#274b37'});
          else K.dome({x:px+a.u*.066,z:pz+a.v*.066,y:6.23,rx:.088,ry:.088,rz:.088,seg:10,rings:5,hemi:false,mat:i===0?emit(0xf73c35):i===1?0x493e22:0x214e38});
        }
      }
      if(busy){
        // The existing mast bases stay on pavement. The closer side repeater,
        // equipment box and camera make the photographed corner legible.
        K.slab(rect(x,z,1.7,1.7),WALK,{mat:'streets-pavers',thick:.15,ceil:false});
        K.box({x:x-nx*.23,z:z-nz*.23,y:3.45,w:.31,h:.9,d:.24,rotY:rot,mat:0x20272b,solid:false});
        for(let i=0;i<3;i++)K.dome({x:x-nx*.23+a.u*.15,z:z-nz*.23+a.v*.15,y:4.18-i*.27,rx:.085,ry:.085,rz:.085,seg:8,rings:4,hemi:false,mat:i===0?emit(0xef4439):0x223b31});
        K.box({x:x+nx*.25,z:z+nz*.25,y:.5,w:.38,h:.65,d:.25,rotY:rot,mat:0x8e9694,solid:false});
        beam([x,7,z],[x+a.u*.8,7.3,z+a.v*.8],.035,C.silver);
        K.box({x:x+a.u*.82,z:z+a.v*.82,y:7.22,w:.18,h:.17,d:.4,rotY:rot,mat:0xd8ddd8,solid:false});
        K.box({x:x+a.u*1.02,z:z+a.v*1.02,y:7.25,w:.13,h:.1,d:.015,rotY:rot,mat:0x202a30,solid:false});
      }
      K.sign(a.r.name||'고속터미널',{x:x-nx*2.5,z:z-nz*2.5,y:6.23,w:3.2,h:.55,rotY:rot,bg:'#155b9c',fg:'#fff',twoSided:true,box:.08});
    });
  }
  const banpoCrosswalk=crosswalks.find(c=>c.wayId===banpoStopWay);
  // Keep the full turn-arrow and bus-stencil footprint clear of the shorter mapped zebra.
  const banpoStencilExclusion=banpoCrosswalk&&stripPoly(banpoCrosswalk.a,banpoCrosswalk.b,banpoCrosswalk.w+4.6);
  for(const a of approaches){
    // Stop line and arrows lie within 40 m of the arm; the mast stands across the junction, within 80 m of it.
    if(!nearMay(a.x,a.z,40,0,7.6)&&!nearMay(a.j.x,a.j.z,a.j.hu+a.j.hv+80,0,7.6))continue;
    const r=a.r,lanes=laneCount(r),lw=r.width/lanes;
    // Outward-coordinate normal is the left side of approaching traffic.
    const P=(t,n)=>[a.x+a.u*t-a.v*n,a.z+a.v*t+a.u*n];
    const lo=-r.width/2+.15,hi=r.oneway?r.width/2-.15:-.3;
    flat(P(5.2,lo),P(5.2,hi),.45,ROAD+.036,C.white);
    const count=r.oneway?lanes:lanes/2;
    for(let k=0;k<count;k++)for(const t of [13.2,30.2]){
      const n=r.oneway?-r.width/2+(k+.5)*lw:-r.width/2+(k+.5)*lw;
      const point=P(t,n),q=nearest(point[0],point[1],surfaceRoads);
      if(!q.r||q.d>q.r.width/2||junctions.some(j=>insideJ(j,...point,5))||[...busMasks,...medianPlatforms].some(p=>K.pointInPoly(...point,p)))continue;
      if(banpoStencilExclusion&&K.pointInPoly(...point,banpoStencilExclusion))continue;
      const destinations=a.j.arms.filter(b=>b!==a&&(!b.r.oneway||!b.incoming));
      const hasLeft=destinations.some(b=>a.u*b.v-a.v*b.u>.55),hasRight=destinations.some(b=>a.u*b.v-a.v*b.u<-.55);
      const route=path([P(t+3,n),P(t-3,n)]),turn=k===count-1&&count>1&&hasLeft?'left':k===0&&hasRight?'straightRight':'straight';
      arrow(route,3,0,ROAD+.037,false,turn);
    }
    signal(a);
  }
  // sr-06: other junctions use OSM lane tangents; the reviewed Goter box
  // uses frame-matched colour routes below. White lane guides stay intact.
  function movementPath(a,b,left=false,center=false){
    const inn=center?0:left?(a.r.oneway?a.r.width/2-1.8:-1.8):-a.r.width/2+1.8;
    const out=center?0:left?(b.r.oneway?-b.r.width/2+1.8:1.8):b.r.width/2-1.8;
    const start=[a.x+a.u*5.2-a.v*inn,a.z+a.v*5.2+a.u*inn];
    const end=[b.x+b.u*5.2-b.v*out,b.z+b.v*5.2+b.u*out];
    const lead=6,sa=[start[0]-a.u*lead,start[1]-a.v*lead],eb=[end[0]-b.u*lead,end[1]-b.v*lead];
    const d=Math.hypot(eb[0]-sa[0],eb[1]-sa[1])*(left?.58:.33);
    const c=[sa[0]-a.u*d,sa[1]-a.v*d],e=[eb[0]-b.u*d,eb[1]-b.v*d],pts=[start,sa];
    for(let i=1;i<=48;i++){const t=i/48,v=1-t;
      pts.push([v*v*v*sa[0]+3*v*v*t*c[0]+3*v*t*t*e[0]+t*t*t*eb[0],v*v*v*sa[1]+3*v*v*t*c[1]+3*v*t*t*e[1]+t*t*t*eb[1]]);
    }
    pts.push(end);return path(pts);
  }
  function pathPaint(p,off,width,color,dash=0,gap=0,y=ROAD+.031,mask=null){
    for(let s=0;s<p.L;s+=dash?dash+gap:p.L){
      const end=Math.min(p.L,s+(dash||p.L));
      for(let t=s;t<end-.001;){
        const next=p.cum.find(v=>v>t+.001),e=Math.min(end,next??end),a=at(p,t,off),b=at(p,e,off);
        if(mask && Math.max(a.x,b.x)+width>=mask.bb[0] && Math.max(a.z,b.z)+width>=mask.bb[1] &&
           Math.min(a.x,b.x)-width<=mask.bb[2] && Math.min(a.z,b.z)-width<=mask.bb[3]){
          const poly=stripPoly([a.x,a.z],[b.x,b.z],width);
          for(const piece of clipped(poly,[mask.poly]))K.hpoly(color,piece,y);
        }else flat([a.x,a.z],[b.x,b.z],width,y,color);
        t=e;
      }
    }
  }
  // The pink guide runs along the surface stalls. At the west end the
  // vehicle aisle bends right; the service yard farther north is separate.
  const lotAisle = byId.get(830683723), lotExit = byId.get(816395055);
  const hotelApproach = byId.get(301889794);
  if (lotAisle && lotExit && hotelApproach) {
    const shared = lotExit.pts.findIndex(p => Math.hypot(p[0]-hotelApproach.pts[0][0],p[1]-hotelApproach.pts[0][1]) < .1);
    if (shared >= 0) {
      const approach = [...lotAisle.pts, ...lotExit.pts.slice(1,shared+1), hotelApproach.pts[1]];
      pathPaint(path(approach),.65,.34,0xcf829e,0,0,ROAD+.034);
    }
  }
  const flyoverStrip=flyoverEnds&&stripPoly(...flyoverEnds,flyoverWidth+.12);
  const flyoverPaintMask=flyoverStrip&&{poly:flyoverStrip,bb:K.polyBBox(flyoverStrip)};
  function guideCurve(a,b,color,left=false){
    const p=movementPath(a,b,left),paired=a.j.name==='고속터미널교차로';
    const mask=a.j.arms.some(arm=>flyoverRoads.includes(arm.r.id))?flyoverPaintMask:null;
    for(const off of paired?[-.8,.8]:[0])pathPaint(p,off,.45,color,0,0,ROAD+.031,mask);
  }
  for(const j of junctions.filter(j=>j.arms.length>=4&&j.hu+j.hv>31)){
    if(!nearMay(j.x,j.z,j.hu+j.hv+60,0,.2))continue; // guide curves stay near their junction
    const incoming=j.arms.filter(a=>a.owned&&a.incoming),paired=incoming.filter(a=>a.r.oneway);
    const trunk=(paired.length?paired:incoming).sort((a,b)=>b.r.width-a.r.width)[0]?.r.name;
    for(const a of incoming.filter(a=>j.name!=='고속터미널교차로'&&a.r.name===trunk).slice(0,2)){
      const exits=j.arms.filter(b=>b!==a&&(!b.r.oneway||!b.incoming));
      const straight=exits.find(b=>b.r.name===a.r.name&&a.u*b.u+a.v*b.v<-.8);
      const left=exits.find(b=>a.u*b.v-a.v*b.u>.65);
      if(straight)guideCurve(a,straight,0x50cbb1);if(left)guideCurve(a,left,0xe477a1,true);
    }
    if(j.name==='고속터미널교차로'){
      for(const a of incoming){
        const exits=j.arms.filter(b=>b!==a&&(!b.r.oneway||!b.incoming));
        for(const [b,left] of [[exits.find(b=>a.u*b.u+a.v*b.v<-.8),false],[exits.find(b=>a.u*b.v-a.v*b.u>.65),true]])
          if(b)pathPaint(movementPath(a,b,left),1.8,.15,0xf4f1e6,.75,.75,ROAD+.033);
      }
      // junction_01/02: mint crosses both north and east views just ahead.
      // In road coordinates u is ENE and v is SSE; u-v=4 crosses the
      // north sightline at v=-4 and the east sightline at u=4.
      const P=(u,v)=>[j.x+j.u*u-j.v*v,j.z+j.v*u+j.u*v];
      // Seocho's December 2025 post-opening aerial shows a narrow yellow
      // hatched keep-clear border, not a yellow grid across the centre.
      // Relative positions are photo-fit within the existing zebra crossings.
      const yellowBorder=0xdeb542;
      const keepClear=[[-11.7,-14.4],[11.1,-14.4],[11.1,13.8],[-11.7,13.8]];
      for(let e=0;e<keepClear.length;e++){
        const [x,z]=keepClear[e],[bx,bz]=keepClear[(e+1)%keepClear.length];
        const len=Math.hypot(bx-x,bz-z),dx=(bx-x)/len,dz=(bz-z)/len;
        const coord=(t,inset)=>P(x+dx*t-dz*inset,z+dz*t+dx*inset);
        flat(coord(0,0),coord(len,0),.19,ROAD+.030,yellowBorder);
        for(let t=1.12;t<len-1.0;t+=1.09)
          flat(coord(t,.06),coord(t+.80,.91),.125,ROAD+.030,yellowBorder);
      }
      const mint=path([[-19,-23],[-7,-11],[4,0],[13,9],[23,19]].map(([u,v])=>P(u,v)));
      // junction_02/03: pink is a shallow far-side crossing, not the old
      // foreground semicircle. Keep it at least 17 m from the camera.
      const pink=path([[17,-23],[17.8,-14],[18.8,-4],[20,7],[21,13]].map(([u,v])=>P(u,v)));
      for(const off of [-.75,.75]){
        pathPaint(mint,off,.45,0x50cbb1);
        pathPaint(pink,off,.45,0xe477a1);
      }
      // junction_03: the double yellow starts under the panorama camera
      // and initially heads yaw 268 (22 degrees left of the 246 view).
      const yellow=path([[0,0],[8,3.39],[16,7.3],[24,12]].map(([u,v])=>P(u,v)));
      for(const off of [-.15,.15])pathPaint(yellow,off,.15,0xe2b31f);
    }
  }
  K.texture('streets-bus-stencil',256,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#e8e5d7';g.font='bold 105px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('버스',128,170);g.fillText('전용',128,340);},[2,5],{transparent:true});
  // Two surveyed busways take precedence at the median stops. Beyond them the
  // innermost lane of each Sinbanpo carriageway continues the bus demarcation.
  const blueRoads=surfaceRoads.filter(r=>r.name==='신반포로'&&major(r)&&r.oneway);
  for(const r of [...blueRoads,...medianBusWays]){
    const p=path(r.pts),bus=r.hw==='busway';
    const lane=bus?0:-r.width/2+r.width/laneCount(r)/2;
    const bounds=bus?[-2.8,2.8]:[-r.width/2+.9,-r.width/2+r.width/laneCount(r)];
    for(const edge of bounds)for(let s=0;s<p.L;){
      const q=at(p,s),reviewStop=[[-70.27,-95.53],[6.55,-132.2]].some(([x,z])=>Math.hypot(q.x-x,q.z-z)<35);
      const oldStop=Math.hypot(q.x-559.18,q.z+333.88)<25;
      // sr-07: a single 3 m dash / 3 m gap at the two reviewed median stops.
      for(const delta of oldStop&&!reviewStop?[-.14,.14]:[0]){
        const end=Math.min(p.L,s+(oldStop&&!reviewStop?8:3));
        for(let t=s;t<end;t+=1){const a=at(p,t,edge+delta),b=at(p,Math.min(end,t+1),edge+delta);if(nearMay(a.x,a.z,1.3,ROAD,ROAD+.05))paint(stripPoly([a.x,a.z],[b.x,b.z],.15),C.blue,ROAD+.027,!bus);}
      }
      s+=reviewStop?6:8;
    }
    for(let s=35;s<p.L;s+=100){const q=at(p,s,lane);if(junctions.some(j=>insideJ(j,q.x,q.z,22))||(!bus&&medianBusWays.some(b=>nearest(q.x,q.z,[b]).d<7)))continue;
      if(banpoStencilExclusion&&K.pointInPoly(q.x,q.z,banpoStencilExclusion))continue;
      const rot=q.rot+PI,c=Math.cos(rot),sn=Math.sin(rot),P=(x,z)=>[q.x+x*c+z*sn,ROAD+.032,q.z-x*sn+z*c];
      K.quad('streets-bus-stencil',[P(-1,2.5),P(1,2.5),P(1,-2.5),P(-1,-2.5)],[0,1,0]);
    }
  }
  function shelter(x,z,name,id='',island=false,roadId,base=0) {
    const near=nearest(x,z,roadId?[byId.get(roadId)]:surfaceRoads),rot=near.rot-PI/2+(island?PI:0),c=Math.cos(rot),s=Math.sin(rot),P=(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c});
    // At Banpo Station the island ends before the zebra beside exit 5.
    // Keep the existing mapped stop; move its second bay to the boarding side.
    const banpoStop=id==='22018', islandStart=banpoStop?-5.6:-13;
    const islandLength=13-islandStart, islandCenter=(13+islandStart)/2;
    const platform=island?P(islandCenter,0):{x,z};
    K.box({...platform,y:base,w:island?islandLength:8,h:WALK,d:island?3.2:3.1,rotY:rot,mat:'streets-pavers'});
    const tactile=P(island?islandCenter:0,1.35);K.box({...tactile,y:base+WALK+.006,w:island?islandLength-1:7.7,h:.014,d:.35,rotY:rot,mat:'streets-tactile',solid:false});
    const photoMedian=id==='22019'||id==='22020';
    if(photoMedian)placeMedianShelters(K,P,rot,id,base+WALK);
    else {
      K.withTerrainAnchor(x,z,()=>{
        K.box({x,z,y:base+2.9,w:6.6,h:.16,d:2.7,rotY:rot,mat:C.steel,solid:false});K.box({x,z,y:base+2.86,w:6.2,h:.025,d:1.9,rotY:rot,mat:emit(0xfff0d2),solid:false});
        for(const u of [-3,0,3]) {const p=P(u,-.95), drop=relief(p.x,p.z)-relief(x,z);K.box({...p,y:base+WALK+drop,w:.1,h:2.77-drop,d:.1,mat:C.steel});}
        for(const u of [-1.5,1.5]) {const p=P(u,-.98);K.box({...p,y:base+.65,w:2.85,h:2.02,d:.045,rotY:rot,mat:'glass',solid:true});}
        for(const v of [-1.2,1.2]) {const p=P(0,v);K.sign([name,id?'정류소 '+id:'서울 시내버스'],{...p,y:base+2.61,w:5.5,h:.46,rotY:rot+(v<0?PI:0),bg:'#133b52',fg:'#fff'});}
        const led=P(1.8,-.86);K.sign(['버스 도착 안내','노선 정보 확인'],{...led,y:base+2.03,w:1.7,h:.56,rotY:rot,bg:'#091718',fg:'#f2bd43',box:.05});
        const map=P(-2.6,-.89);K.sign(['주변 안내','고속터미널역','반포한강공원'],{...map,y:base+1.52,w:.58,h:1.25,rotY:rot,bg:'#e8e7db',fg:'#254859'});
      });
      const bench=P(-.4,-.6);K.box({...bench,y:base+.57,w:2.9,h:.09,d:.48,rotY:rot,mat:'wood'});for(const u of [-1.5,.8]){const p=P(u,-.6);K.box({...p,y:base+WALK,w:.12,h:.42,d:.4,mat:C.steel});}
    }
    for(let i=0;i<4;i++){const p=P(-1.8+i*1.15,.4+(i%2)*.2);K.person(p.x,base+WALK,p.z,{shirt:[0xf1e3cc,0x283e55,0x914d3d,0x5e7967][i]});}
    const pole=P(4,0);K.cyl({...pole,y:base+WALK,r:.075,h:3.6,mat:C.steel});K.sign(['버스',id||name],{...pole,y:base+3.05,w:.9,h:.9,rotY:rot,bg:'#1768a5',fg:'#fff',twoSided:true});
    if(island){
      // street_01: paired narrow dark-steel shelters, upright information
      // screens, granite platform edge and black post-and-rail fencing.
      if(!photoMedian){
        const bay=banpoStop?8.3:-8.3,second=P(bay,0);
        K.withTerrainAnchor(second.x,second.z,()=>{
          K.box({...second,y:2.9,w:6.6,h:.16,d:2.7,rotY:rot,mat:0x2e383b,solid:false});
          for(const u of [bay-3,bay,bay+3]){const a=P(u,-.95), drop=relief(a.x,a.z)-relief(second.x,second.z);K.box({...a,y:WALK+drop,w:.09,h:2.77-drop,d:.09,mat:C.steel});}
          for(const u of [bay-1.5,bay+1.5]){const a=P(u,-.98);K.box({...a,y:.55,w:2.85,h:2.12,d:.035,rotY:rot,mat:'glass',solid:false});}
        });
        const seat=P(bay,-.55);K.box({...seat,y:.57,w:3.1,h:.09,d:.48,rotY:rot,mat:'wood'});
        for(const u of [banpoStop?11.4:-11.4,2.9]){
          const a=P(u,-.55);K.box({...a,y:.2,w:.8,h:2.45,d:.16,rotY:rot,mat:0x202c31,solid:false});
          const screen=P(u,-.43);K.sign(['서울','버스 안내','고속터미널'],{...screen,y:1.55,w:.65,h:1.9,rotY:rot,bg:'#acd4dd',fg:'#183a50'});
        }
      }
      function fence(start,end,v){const a=P(start,v),b=P(end,v);
        for(const y of [.48,.85,1.12])beam([a.x,y,a.z],[b.x,y,b.z],.028,0x293b3a);
        for(let u=start;u<=end+.01;u+=1.7){const q=P(u,v);K.box({...q,y:WALK,w:.085,h:1.04,d:.085,mat:0x293b3a,solid:false});K.box({...q,y:1.13,w:.16,h:.06,d:.16,mat:0x293b3a,solid:false});}
        K.phys.addWall(a.x,a.z,b.x,b.z,WALK,1.18,.035,'streets');
      }
      fence(islandStart+.3,12.7,-1.49);
      const boardingRails=banpoStop?[[-4.7,-3.6],[4.8,5.3],[11.9,12.7]]:[[-12.7,-11.9],[-4.7,-3.6],[4.8,12.7]];
      for(const [a,b] of boardingRails)fence(a,b,1.49);
      for(const v of [-1.6,1.6]){const a=P(islandStart,v),b=P(13,v);K.wall(a.x,a.z,b.x,b.z,0,WALK,{thick:.18,mat:0xbfc2bc,solid:false});}
    }
    K.zone({name,floor:'지상',sub:id?'버스정류장 · '+id:'버스정류장',poly:rect(x,z,30,10),y0:base,y1:base+4,priority:4});
    return {rot,P};
  }
  const stopSpecs=[[-70.27,-95.53,'고속터미널(중)','22020',true,1420100043],[6.55,-132.2,'고속터미널','22019',true,1420100042],[-89.24,-115.7,'고속터미널','',false],[-145.79,-94.99,'호남고속·신세계','',false],[-171.44,-45.71,'고속터미널호남선','22220',false],[137.14,155.74,'고속터미널역 3번출구','',false,593858541],[407.01,-117.03,'고속터미널','',false],[559.18,-333.88,'반포역','22018',true],[-400.22,-210.78,'반포대교남단·한강공원입구','',false],[-70.52,518.16,'서울성모병원·서울지방조달청','',false]];
  for(const [x,z,n,id,isl,roadId] of stopSpecs)if(id!=='22220') {
    const base=roadId===593858541?gardenSurface(gardenStation(x,z),.4448*(x-71.26)+.89563*(z-143.25)):0;
    shelter(x,z,n,id,isl===true,roadId,base);
  }
  // cc_02: continuous pale-frame glass canopy west of the CC forecourt. The
  // OSM stop is its east end; extend 36m west along the surveyed curb tangent.
  {
    const end=ccStop,ux=ccUx,uz=ccUz,rot=Math.atan2(-uz,ux);
    // OSM stop nodes lie in the carriageway. Move the canopy behind the curb
    // rather than centring its columns on that node (cc_02 south sidewalk).
    const P=(u,v)=>({x:end.x+ux*(u-18)-uz*(v+3.2),z:end.z+uz*(u-18)+ux*(v+3.2)});
    const center=P(0,0),frame=0xb8c1bf;
    K.box({...center,y:ROAD,w:36.4,h:WALK-ROAD,d:3.5,rotY:rot,mat:'streets-pavers'});
    K.box({...center,y:3.17,w:36.4,h:.045,d:3.4,rotY:rot,mat:{tex:'glass',color:0xc7d7d3},solid:false});
    for(const v of [-1.7,1.7]){const p=P(0,v);K.box({...p,y:3.14,w:36.4,h:.12,d:.09,rotY:rot,mat:frame,solid:false});}
    for(let u=-18;u<=18;u+=6){
      const p=P(u,0);K.box({...p,y:3.1,w:.1,h:.12,d:3.4,rotY:rot,mat:frame,solid:false});
      // Slim pale arched supports, limited to the glass roof's 3.2m height.
      for(const side of [-1,1]){
        let prev=P(u,side*1.5),py=WALK;
        for(let k=1;k<=6;k++){
          const t=k/6,point=P(u,side*(1.5-.6*t*t)),y=WALK+(3.1-WALK)*t;
          beam([prev.x,py,prev.z],[point.x,y,point.z],.055,0xd5dad6);prev=point;py=y;
        }
      }
    }
    for(let u=-15;u<=15;u+=6){
      const p=P(u,1.45);K.box({...p,y:.45,w:5.8,h:2.3,d:.035,rotY:rot,mat:{tex:'glass',color:0xc2d0c9},solid:false});
    }
    for(const u of [-14,10]){
      const p=P(u,1.35);K.box({...p,y:.3,w:1.3,h:2.05,d:.15,rotY:rot,mat:frame,solid:false});
      // Only broad green/cream colour blocks are resolved in the photograph.
      const f=P(u,1.25);K.box({...f,y:.4,w:1.16,h:1.8,d:.015,rotY:rot,mat:emit(0x748d84),solid:false});
      const lower=P(u,1.24);K.box({...lower,y:.4,w:1.16,h:.45,d:.015,rotY:rot,mat:emit(0xd6d7c6),solid:false});
    }
    const label=P(14,-1.71);K.sign('고속터미널호남선',{...label,y:2.94,w:4.1,h:.28,rotY:rot+PI,bg:'#56645f',fg:'#eee'});
    K.zone({name:'고속터미널호남선',floor:'지상',sub:'버스정류장 · 22220',poly:stripPoly([P(-18,0).x,P(-18,0).z],[P(18,0).x,P(18,0).z],4),y0:0,y1:4,priority:4});
  }
  const busRoad=byId.get(1420100043),bq=nearest(-69,-96,[busRoad]);
  placeSeoulCityBus(K,bq,ROAD,'142');
  const westBus=nearest(8,-132,[byId.get(1420100042)]);
  placeSeoulCityBus(K,westBus,ROAD,'360');
  const bus2=at(path(byId.get(523344143).pts),190,-5.3);K.vehicle({x:bus2.x,z:bus2.z,y:ROAD,rotY:bus2.rot,kind:'cityBus',color:0x4d9c50,label:'반포역'});
  buildG13Street(K, {beam, flat, clipped, rect, terminalStrip, streetSlab:real.slab});
  buildGsCaltex(K);
  // Rental stations retain OSM locations and verified station numbers.
  function bike(x,z,rot) {
    const c=Math.cos(rot),s=Math.sin(rot),P=(u,y,v=0)=>[x+u*c+v*s,y,z-u*s+v*c];
    for(const u of [-.63,.63]){for(let j=0;j<12;j++){const a=j*PI/6,b=(j+1)*PI/6;beam(P(u+Math.cos(a)*.33,.53+Math.sin(a)*.33),P(u+Math.cos(b)*.33,.53+Math.sin(b)*.33),.025,0x263035);}beam(P(u,.53),P(u+.28,.71),.012,C.silver);}
    for(const [a,b] of [[[-.63,.53],[-.17,1.05]],[[-.17,1.05],[.23,.55]],[[.23,.55],[-.63,.53]],[[.23,.55],[.46,1.1]],[[.46,1.1],[-.17,1.05]],[[.46,1.1],[.63,.53]]])beam(P(...a),P(...b),.035,0x86bd4c);
    beam(P(-.17,1.05),P(-.17,1.24),.03,C.silver);beam(P(-.32,1.24),P(.0,1.24),.06,0x202a2b);
    beam(P(.46,1.1),P(.43,1.38),.03,C.silver);beam(P(.43,1.38,-.24),P(.43,1.38,.24),.026,0x222a2b);
    const bag=P(.7,1.05);K.box({x:bag[0],z:bag[2],y:1.05,w:.36,h:.26,d:.38,rotY:rot,mat:'streets-grate',solid:false});
  }
  const bikePois=K.osm.pois.filter(p=>p.kind==='bicycle_rental'&&p.x>-450&&p.x<600&&p.z>-600&&p.z<550);
  for(const p of bikePois) {
    const q=nearest(p.x,p.z),rot=q.rot-PI/2,c=Math.cos(rot),s=Math.sin(rot);
    K.box({x:p.x,z:p.z,y:0,w:8.6,h:WALK,d:2.8,rotY:rot,mat:'streets-pavers'});
    for(let i=0;i<7;i++){const u=(i-3)*1.02,x=p.x+c*u,z=p.z-s*u;K.box({x,z,y:WALK,w:.12,h:.7,d:.5,rotY:rot,mat:0x97bb7b});if(i!==2&&i!==5&&nearMay(x,z,1.2,0,1.5))bike(x,z,q.rot);}
    const x=p.x-c*4.3,z=p.z+s*4.3;K.box({x,z,y:WALK,w:.65,h:2.2,d:.2,rotY:rot,mat:0x347a43});
    K.sign(['따릉이',p.ref],{x,z,y:1.97,w:.6,h:.62,rotY:rot,bg:'#3b8a49',fg:'#fff',twoSided:true});
    K.sign(p.name.replace('gate','출입구'),{x:p.x,z:p.z,y:.34,w:7.8,h:.23,rotY:rot,bg:'#e5eddf',fg:'#315735'});
  }
  function guide(x,z,rot,lines) {
    const c=Math.cos(rot),s=Math.sin(rot);for(const u of [-5.4,5.4]){K.cyl({x:x+c*u,z:z-s*u,y:0,r:.13,h:7.9,mat:C.silver,seg:8});}
    beam([x-c*5.4,7.7,z+s*5.4],[x+c*5.4,7.7,z-s*5.4],.13,C.silver);
    K.sign(lines,{x,z,y:6.5,w:9.5,h:2.05,rotY:rot,bg:'#086249',fg:'#fff',box:.12});
  }
  guide(-274,-11,PI/2+.36,['↑ 반포대교 · 한강공원','← 동작대교     강남역 →']);
  guide(235,137,PI/2+.46,['↑ 강남역','서초IC · 경부고속도로']);
  guide(-365,-134,-.36,['↑ 반포대교','반포한강공원']);
  // Round 8: photo taxi/06 supplies the white arch, clear roof and dark sign beam.
  // No taxi POI is present in this OSM extract. Both curb positions are inferred;
  // the terminal service-lane stand stays west of the surveyed arch crossing.
  // Hoisted so earlier automatic street furniture can reserve these footprints.
  function inTaxiStand(x,z) {
    for(const [cx,cz,a] of [[-111.887,-61.999,.371006],[103.774,-133.587,-.047950]]) {
      const dx=x-cx,dz=z-cz,c=Math.cos(a),s=Math.sin(a);
      if(Math.abs(dx*c-dz*s)<11&&Math.abs(dx*s+dz*c)<3.6)return true;
    }
    // Reserve the photographed wall/bench approach as well as the smoking booth.
    const dx=x+115.4,dz=z+48.7,t=dx*.254-dz*.967,n=dx*.967+dz*.254;
    return Math.hypot(x+118,z+44)<3.3||(t>-3&&t<12&&Math.abs(n)<3.5);
  }
  K.texture('streets-taxi-granite',256,256,(g,w,h)=>{
    g.fillStyle='#777b7b';g.fillRect(0,0,w,h);
    const noise=K.rand(806);
    for(let i=0;i<3800;i++){const v=94+Math.floor(noise()*62);g.fillStyle=`rgb(${v},${v+2},${v+2})`;g.fillRect(noise()*w,noise()*h,1,1);}
    g.strokeStyle='#555a59';g.lineWidth=1.5;
    for(let j=0;j<=4;j++){g.beginPath();g.moveTo(0,j*64);g.lineTo(w,j*64);g.stroke();for(let i=-1;i<3;i++)g.strokeRect(i*128+(j%2)*64,j*64,128,64);}
  },[2.4,1.6]);
  K.texture('streets-taxi-wall',256,256,(g,w,h)=>{
    g.fillStyle='#805e50';g.fillRect(0,0,w,h);
    const noise=K.rand(805);
    for(let i=0;i<6500;i++){g.fillStyle=['#473e38','#b29679','#a17e64','#6c5044'][i%4];g.fillRect(noise()*w,noise()*h,1+noise()*2,1+noise()*2);}
    g.strokeStyle='#56473f';g.lineWidth=2;g.strokeRect(0,0,w,h);
  },[1.2,.8]);
  function taxiStand(roadId,anchor,name) {
    const r=byId.get(roadId),p=path(r.pts),q=nearest(...anchor,[r]),off=r.width/2+2.2;
    const rot=Math.atan2(-q.v,q.u),cx=q.x-q.v*off,cz=q.z+q.u*off;
    const P=(u,v,y=0)=>[cx+q.u*u-q.v*v,y,cz+q.v*u+q.u*v];
    const B=(u,v,y,w,d,h,mat,solid=false)=>{const a=P(u,v,y);K.box({x:a[0],y,z:a[2],w,d,h,rotY:rot,mat,solid});};
    const poly=[P(-9.4,-1.9),P(9.4,-1.9),P(9.4,2.2),P(-9.4,2.2)].map(a=>[a[0],a[2]]);
    K.slab(poly,WALK,{mat:'streets-pavers',thick:.15,ceil:false});
    K.hpoly('streets-taxi-granite',poly,WALK+.012);
    // Clear 1.4m rear walking aisle; kerb rails break at the boarding opening.
    B(0,.85,WALK+.006,18,.35,.014,'streets-tactile');
    B(5.6,-.35,WALK+.006,.65,2.75,.014,'streets-tactile');
    const roofY=v=>3.15+.36*Math.cos(v/1.85*PI/2);
    for(let u=-9;u<9;u+=1.5)for(let v=-1.85;v<1.84;v+=.925){
      K.quad({tex:'glass',color:0xc7dedf},[P(u,v,roofY(v)),P(u+1.5,v,roofY(v)),P(u+1.5,v+.925,roofY(v+.925)),P(u,v+.925,roofY(v+.925))],[0,1,0]);
      beam(P(u,v,roofY(v)),P(u,v+.925,roofY(v+.925)),.035,0x56656b);
    }
    for(const v of [-1.85,0,1.85])beam(P(-9,v,roofY(v)),P(9,v,roofY(v)),.055,0x536067);
    for(const u of [-9,-4.5,0,4.5,9])for(const side of [-1,1]){
      const base=P(u,side*1.62,WALK);
      K.cyl({x:base[0],z:base[2],y:WALK,r:.19,h:.7,seg:10,mat:0xf0efea});
      let prev=base;
      for(let k=1;k<=12;k++){
        const t=k/12,point=P(u,side*(1.62-.58*t*t),WALK+(3.2-WALK)*t);
        beam(prev,point,.18,0xf0efea);prev=point;
      }
      beam(prev,P(u,0,roofY(0)),.12,0xf0efea);
    }
    // A dark street-facing fascia carries the same sign on both visible faces.
    B(0,-1.88,2.83,18,.14,.35,0x303639);
    const signP=P(0,-1.88,3.015);
    // Photo06: small lettering on the continuous fascia, rather than an
    // oversized separate signboard. The original curved white posts remain.
    for(const face of [rot,rot+PI])K.sign(['TAXI','택시승차'],{x:signP[0],z:signP[2],y:3.015,w:1.2,h:.31,rotY:face,bg:null,fg:'#eeeeea',offset:.085});
    for(const u of [-7.5,-3,1.5,6])B(u,-1.65,2.78,.22,.13,.045,emit(0xe4e4d9));
    function queueRail(a,b,v,glass=false){
      const pa=P(a,v),pb=P(b,v);
      for(let u=a;u<=b+.01;u+=1.8)B(u,v,WALK,.055,.055,1.08,0x303b3e,true);
      for(const y of [.45,1.12])beam(P(a,v,y),P(b,v,y),.035,0x303b3e);
      K.phys.addWall(pa[0],pa[2],pb[0],pb[2],WALK,1.15,.025,'streets');
      if(glass)K.quad({tex:'glass',color:0xc4d3cd},[P(a,v,.47),P(b,v,.47),P(b,v,1.08),P(a,v,1.08)],[-q.v,0,q.u]);
    }
    queueRail(-8.6,3.8,-1.7,true);queueRail(7.4,8.6,-1.7,true);
    queueRail(-6.8,2.5,-.32);
    for(const [u,v,shirt] of [[-5.7,.22,0x303639],[-3.1,.22,0x293034],[-1.1,.7,0x242d31],[.5,.22,0xddd7c7],[3.2,-.7,0x424b50]]){const a=P(u,v,WALK);K.person(a[0],WALK,a[2],{rotY:rot+PI,shirt,pants:0x30373b});}
    for(const u of [-6.4,.05]){
      B(u,.28,WALK,.33,.25,.48,u<0?0x8e2433:0x5f4e59);beam(P(u-.1,.28,.62),P(u-.1,.28,.93),.018,C.silver);beam(P(u+.1,.28,.62),P(u+.1,.28,.93),.018,C.silver);beam(P(u-.1,.28,.93),P(u+.1,.28,.93),.024,C.steel);
    }
    // Decorative twin lantern, as in the canopy photo, set behind the queue.
    const lp=P(-7.5,2.6,WALK);K.cyl({x:lp[0],z:lp[2],y:WALK,r:.105,h:3.7,seg:10,mat:0x303a3e});
    for(const u of [-8.1,-6.9]){
      beam(P(-7.5,2.6,3.35),P(u,2.6,3.55),.06,0x303a3e);
      const a=P(u,2.6,3.75);K.dome({x:a[0],z:a[2],y:a[1],rx:.18,ry:.25,rz:.18,mat:emit(0xe7e9df),hemi:false,seg:8,rings:5});
      beam(P(u,2.6,3.55),P(u,2.6,4.03),.035,0x303a3e);
    }
    let station=0,best=Infinity;
    for(let i=1;i<r.pts.length;i++){
      const a=r.pts[i-1],b=r.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],len=p.cum[i]-p.cum[i-1],t=Math.max(0,Math.min(1,((q.x-a[0])*dx+(q.z-a[1])*dz)/(len*len)));
      const dist=Math.hypot(q.x-a[0]-dx*t,q.z-a[1]-dz*t);if(dist<best){best=dist;station=p.cum[i-1]+len*t;}
    }
    for(let i=0;i<3;i++){
      // Hold cars behind the boarding point on the service lane. The previous
      // three-abreast camera composition was the queue's front, not gb_03's arch.
      const a=at(p,station-21+i*6.6,r.width/2-1.15),col=[0xb7bdbe,0xf1f1e8,0xd7dddc][i];
      K.vehicle({x:a.x,z:a.z,y:ROAD,rotY:a.rot,kind:'taxi',color:col,decorate(){
        const nx=Math.cos(a.rot),nz=-Math.sin(a.rot);
        for(const side of [-1,1])K.sign(i===2?'카카오 T':'서울 택시',{x:a.x+nx*side*.944,z:a.z+nz*side*.944,y:.78,w:1.25,h:.24,rotY:a.rot+side*PI/2,bg:null,fg:'#25323b',offset:.015});
      }});
    }
    K.zone({name,floor:'1F',sub:'택시 승차장',poly,y0:0,y1:4,priority:5});
    const sp=P(5.6,1.45,WALK);K.spawn({name,x:sp[0],z:sp[2],y:WALK,yaw:rot,group:'고속터미널 거리'});
  }
  taxiStand(218913527,[-115,-70],'호남선 · 센트럴시티 택시 승차장');
  taxiStand(1065783063,[104,-138.3],'경부선 터미널 택시 승차장');
  // Photo06's green village bus is across the carriageway, not in the taxi bay.
  {const a=nearest(-112,-84,[byId.get(1420100043)]);K.vehicle({x:a.x,z:a.z,y:ROAD,rotY:a.rot,kind:'cityBus',color:0x3c963d,label:'서초14'});}
  // Photo05: a clear granite promenade past the smoking booth, brown stone
  // planter to the left and two paired red cylindrical benches to the right.
  // Its orientation/length remains inferred from the established curb location.
  {
    const ux=.254,uz=-.967,nx=.967,nz=.254,rot=Math.atan2(ux,uz);
    const P=(t,n,y=.15)=>[-115.4+ux*t+nx*n,y,-48.7+uz*t+nz*n];
    const footprint=[P(-2.5,-2.25),P(11.7,-2.25),P(11.7,2.45),P(-2.5,2.45)].map(p=>[p[0],p[2]]);
    K.slab(footprint,.15,{mat:'streets-taxi-granite',thick:.15,ceil:false});
    const a=P(-2.5,-2.5),b=P(8.2,-2.5);
    K.wall(a[0],a[2],b[0],b[2],.15,1.22,{thick:.34,mat:{tex:'streets-taxi-wall',gloss:.3}});
    beam(P(-2.5,-2.5,1.24),P(8.2,-2.5,1.24),.18,{tex:'streets-taxi-wall',gloss:.3});
    // Planting stays behind the wall; neither a shrub nor a branch blocks the aisle.
    const bed=[P(-2.5,-3.6),P(8.2,-3.6),P(8.2,-2.7),P(-2.5,-2.7)].map(p=>[p[0],p[2]]);
    K.hpoly({tex:'grass',color:0x354b32},bed,1.17);
    for(const t of [0,3.5,7]){const a=P(t,-3.1,1.17);K.dome({x:a[0],y:a[1],z:a[2],rx:.42,ry:.35,rz:.55,mat:0x3f573d,seg:8,rings:4});}
    for(const t of [1.8,6.5]){
      for(const n of [1.52,1.88]){
        const a=P(t-1,n,.69),b=P(t+1,n,.69);beam(a,b,.16,0x9e2832);
        for(const [end,normal] of [[a,[-ux,0,-uz]],[b,[ux,0,uz]]])for(let i=0;i<12;i++){
          const q=ang=>[end[0]+nx*.16*Math.cos(ang),end[1]+.16*Math.sin(ang),end[2]+nz*.16*Math.cos(ang)];
          K.quad(0xa93038,[end,q(i*PI/6),q((i+1)*PI/6),end],normal);
        }
      }
      for(const dt of [-.65,.65]){const a=P(t+dt,1.7,.15);K.box({x:a[0],z:a[2],y:.15,w:.2,d:.4,h:.45,rotY:rot,mat:0x842833});}
    }
    const walker=P(8.8,.3);K.person(walker[0],.15,walker[2],{rotY:rot+PI,shirt:0x5c6265,pants:0x9b978c});
  }
  // taxi/05 shows a glass smoking booth beside the plaza. This small enclosure's
  // position is inferred in the east edge of the existing forecourt, off its door axis.
  {
    const x=-118,z=-44,rot=.3724,c=Math.cos(rot),s=Math.sin(rot),P=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    const poly=[P(-1.8,-1.2),P(1.8,-1.2),P(1.8,1.2),P(-1.8,1.2)];
    K.slab(poly,.15,{mat:'streets-pavers',thick:.15,ceil:false});
    K.polyWalls(poly,.15,2.55,{mat:{tex:'glass',color:0xa9bfc2},thick:.04,openings:[{x:x+s*1.2,z:z+c*1.2,w:1.15,y0:.15,y1:2.3}]});
    for(const [px,pz] of poly)K.box({x:px,z:pz,y:.15,w:.08,h:2.5,d:.08,rotY:rot,mat:0x5c686e});
    K.box({x,z,y:2.6,w:3.75,h:.15,d:2.55,rotY:rot,mat:0x667278,solid:false});
    K.sign('흡연부스',{x:x+s*1.23,z:z+c*1.23,y:2.4,w:2.6,h:.3,rotY:rot,bg:'#5c686e',fg:'#f3f2ea'});
    for(const u of [-1.35,1.35]){const p=P(u,-.55);K.cyl({x:p[0],z:p[1],y:.15,r:.13,h:.85,seg:10,mat:C.silver});K.cyl({x:p[0],z:p[1],y:1,r:.15,h:.035,seg:10,mat:0x333b3d,solid:false});}
    for(const u of [-1,0,1]){const p=P(u,-.95);K.box({x:p[0],z:p[1],y:2.36,w:.62,h:.16,d:.08,rotY:rot,mat:0x323b3e,solid:false});}
  }
  // G2's mural corridor belongs to the separate onebailey task, not this street
  // sign. Research uses the 2025 report's ~350m Seoul / ~160m Picasso lengths;
  // no corridor or underground connection is fabricated here without a junction.
  K.sign(['반포한강공원 가는 길','← 고투몰 출구 · 반포대로'],{x:-297,z:-30,y:2.1,w:3.1,h:.85,rotY:.36,bg:'#234d40',fg:'#fff',box:.1});

  // Flyover: approach ways tagged layer=0 are real ramps, not flat end stubs.
  for(const id of flyIds) {
    const r=byId.get(id),p=path(r.pts),w=14.2, datum=relief(...r.pts[0]);
    const start=id===1420100038?ROAD:6.5;
    const finish=(id===480856736?ROAD:6.5)+relief(...r.pts.at(-1))-datum;
    const H=s=>mix(start,finish,s/p.L);
    K.withTerrainAnchor(...r.pts[0],()=>{
      for(let s=0;s<p.L;s+=5){const e=Math.min(p.L,s+5),a=at(p,s),b=at(p,e),ya=H(s),yb=H(e);
        K.ramp(a.x,a.z,b.x,b.z,{w,ya,yb,mat:'asphalt',rails:false});
        const poly=stripPoly([a.x,a.z],[b.x,b.z],w);
        K.quad(0x9ca7ad,[[poly[3][0],ya-.85,poly[3][1]],[poly[2][0],yb-.85,poly[2][1]],[poly[1][0],yb-.85,poly[1][1]],[poly[0][0],ya-.85,poly[0][1]]],[0,-1,0]);
        for(const side of [-1,1]){const aa=at(p,s,side*(w/2+.05)),bb=at(p,e,side*(w/2+.05));
          K.quad({tex:'concrete',color:0xb2bac0},[[aa.x,ya-.85,aa.z],[bb.x,yb-.85,bb.z],[bb.x,yb+.7,bb.z],[aa.x,ya+.7,aa.z]],[side*-a.v,0,side*a.u]);
          // The parapet also faces the carriageway: without this face a driver saw the lower street straight through it.
          {const ai=at(p,s,side*w/2),bi=at(p,e,side*w/2);K.quad({tex:'concrete',color:0xb2bac0},[[ai.x,ya,ai.z],[bi.x,yb,bi.z],[bi.x,yb+.7,bi.z],[ai.x,ya+.7,ai.z]],[side*a.v,0,side*-a.u]);}
          rail([aa.x,aa.z],[bb.x,bb.z],ya,yb);
          if(ya>4.5&&yb>4.5){K.quad('glass',[[aa.x,ya+.7,aa.z],[bb.x,yb+.7,bb.z],[bb.x,yb+2.2,bb.z],[aa.x,ya+2.2,aa.z]],[side*-a.v,0,side*a.u]);beam([aa.x,ya+.65,aa.z],[aa.x,ya+2.2,aa.z],.045,C.silver);beam([aa.x,ya+2.2,aa.z],[bb.x,yb+2.2,bb.z],.045,C.silver);if(e>=p.L||H(Math.min(p.L,e+5))<=4.5)beam([bb.x,yb+.65,bb.z],[bb.x,yb+2.2,bb.z],.045,C.silver);}
        }
      }
      markings({...r,width:w,lanes:4},p,H);
      for(let s=20;s<p.L-8;s+=30){const q=at(p,s),h=H(s),base=relief(q.x,q.z)-datum;if(h-base<4.5)continue;K.cyl({x:q.x,z:q.z,y:base,r:.85,h:h-base-1,seg:12,mat:{tex:'concrete',color:0xc2c2b8}});K.box({x:q.x,z:q.z,y:h-1.2,w:11,h:.55,d:2,rotY:q.rot,mat:'concrete',solid:false});}
      for(let s=28;s<p.L-15;s+=65){const q=at(p,s,2);K.vehicle({x:q.x,z:q.z,y:H(s),rotY:q.rot,kind:'car',lamps:true});const l=at(p,s,-7.3);lamp(l.x,l.z,q.rot+PI/2,H(s));}
    });
    for(let i=1;i<r.pts.length;i++)K.zone({name:'강남터미널고가도로',floor:'고가',sub:'반포대로 · 반포대교 방면',poly:stripPoly(r.pts[i-1],r.pts[i],16),y0:3.5,y1:10,priority:5});
  }
  const signDeck=K.phys.support(-334.4,1,14).y;
  K.sign('강남터미널고가도로',{x:-334.4,z:1,y:signDeck-.9,w:9,h:.7,rotY:PI/2+.43,bg:'#71858b',fg:'#fff'});

  // Sapyeong underpass: one continuous opening avoids overlapping ground holes.
  const tp=path([[-433.45,473.1],[-374.6,443.745],[-211.18,362.25],[-79.33,301.845],[74.27,222.13],[85.2,217.68]]);
  const west=tp.cum[2],east=tp.cum[3],TW=17;
  const tunnelH=s=>s<west?mix(ROAD,-6,s/west):s>east?mix(-6,ROAD,(s-east)/(tp.L-east)):-6;
  // Single mitered cut; its top is restored over the roofed tunnel only.
  const left=[],right=[];
  for(let i=0;i<tp.pts.length;i++){const a=tp.pts[Math.max(0,i-1)],b=tp.pts[Math.min(tp.pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);left.push([tp.pts[i][0]-dz/L*9,tp.pts[i][1]+dx/L*9]);right.push([tp.pts[i][0]+dz/L*9,tp.pts[i][1]-dx/L*9]);}
  const tunnelOutline=[...left,...right.slice().reverse()];
  K.groundHole(tunnelOutline);
  // End wall sections at both portal planes. Inside the covered length the
  // retaining wall meets the underside of the roof instead of the surface zebra.
  const sections=new Set([west,east,tp.L]);
  for(let s=0;s<tp.L;s+=4)sections.add(s);
  const stations=[...sections].sort((a,b)=>a-b),soffit=-1.4;
  for(let i=1;i<stations.length;i++){
    const s=stations[i-1],e=stations[i],a=at(tp,s),b=at(tp,e),ya=tunnelH(s),yb=tunnelH(e);
    const covered=s>=west&&e<=east,top=covered?soffit:1;
    real.ramp(a.x,a.z,b.x,b.z,{w:TW,ya,yb,mat:'asphalt',rails:false}); // the digest walks the whole underpass on every page
    for(const side of [-1,1]){
      const aa=at(tp,s,side*(TW/2)),bb=at(tp,e,side*(TW/2));
      K.quad({tex:'concrete',color:0xc4c7bf},[[aa.x,ya,aa.z],[bb.x,yb,bb.z],[bb.x,top,bb.z],[aa.x,top,aa.z]],[side*a.v,0,side*-a.u]);
      K.phys.addWall(aa.x,aa.z,bb.x,bb.z,Math.min(ya,yb),top,.15,'streets');
      K.quad(0x747d7b,[[aa.x,ya+.35,aa.z],[bb.x,yb+.35,bb.z],[bb.x,yb+.65,bb.z],[aa.x,ya+.65,aa.z]],[side*a.v,0,side*-a.u]);
      if(!covered){
        beam([aa.x,top,aa.z],[bb.x,top,bb.z],.06,C.silver);
        // The parapet also needs a face towards the surface road and a cap, out to the edge of the cut;
        // with the inner face alone only the rail showed from the carriageway.
        const ao=at(tp,s,side*9),bo=at(tp,e,side*9),conc={tex:'concrete',color:0xc4c7bf};
        K.quad(conc,[[bo.x,-.5,bo.z],[ao.x,-.5,ao.z],[ao.x,top,ao.z],[bo.x,top,bo.z]],[side*-a.v,0,side*a.u]);
        K.quad(conc,[[aa.x,top,aa.z],[bb.x,top,bb.z],[bo.x,top,bo.z],[ao.x,top,ao.z]],[0,1,0]);
        if(s===0||s===east)K.quad(conc,[[aa.x,-.5,aa.z],[ao.x,-.5,ao.z],[ao.x,top,ao.z],[aa.x,top,aa.z]],[-a.u,0,-a.v]);
        if(e===west||e===tp.L)K.quad(conc,[[bb.x,-.5,bb.z],[bo.x,-.5,bo.z],[bo.x,top,bo.z],[bb.x,top,bb.z]],[a.u,0,a.v]);
        // The cut is 0.5 m wider than the lanes: without collision on the drawn outer face and end faces a walker
        // from the surface road stepped into that slot behind the parapet and fell out of the world.
        K.phys.addWall(ao.x,ao.z,bo.x,bo.z,-.5,top,.15,'streets');
        if(s===0||s===east)K.phys.addWall(aa.x,aa.z,ao.x,ao.z,-.5,top,.15,'streets');
        if(e===west||e===tp.L)K.phys.addWall(bb.x,bb.z,bo.x,bo.z,-.5,top,.15,'streets');
      }
      if(covered&&s%4===0){const p=at(tp,s,side*7.7);K.box({x:p.x,z:p.z,y:-1.55,w:.24,h:.045,d:1.5,rotY:p.rot,mat:emit(0xffedca),solid:false});}
    }
    const aa=at(tp,s),bb=at(tp,e);K.quad(C.yellow,[[aa.x-.12,ya+.016,aa.z],[bb.x-.12,yb+.016,bb.z],[bb.x+.12,yb+.016,bb.z],[aa.x+.12,ya+.016,aa.z]],[0,1,0]);
    
  }
  // Reuse the hole's four vertices; a separate rectangular roof leaves a
  // sliver of unsupported ground on both sides of the surface crossing.
  real.slab([left[2],left[3],right[3],right[2]],0,{mat:'concrete',under:'ceiling',thick:-soffit});
  for(const [s,rot] of [[west,at(tp,west).rot+PI],[east,at(tp,east).rot]]){
    const q=at(tp,s);K.sign(['사평지하차도','높이 4.5m'],{x:q.x,z:q.z,y:-.75,w:8.5,h:1.05,rotY:rot,bg:'#405956',fg:'#fff',box:.1});
    for(let u=-8;u<8;u+=.8){const p=at(tp,s,u);K.box({x:p.x,z:p.z,y:-1.4,w:.4,h:.3,d:.15,rotY:rot,mat:Math.round(u/.8)%2?C.yellow:0x282d31,solid:false});}
  }
  markings({width:TW,lanes:4,oneway:false},tp,tunnelH);
  for(const s of [west+24,east-25]){const q=at(tp,s,6.5);K.sign('비상구  →',{x:q.x,z:q.z,y:-4.1,w:1.5,h:.35,rotY:q.rot-PI/2,bg:'#168257',fg:'#fff'});}
  // Short fans make the original west OSM endpoints reachable without a cliff.
  for(const [a,b] of [[[-447.72,471.65],[-433.45,473.1]],[[-419.18,474.56],[-433.45,473.1]]])flat(a,b,12,ROAD,'asphalt',true);
  K.zone({name:'사평지하차도',floor:'지하차도',sub:'사평대로 · 콘크리트 지하 통과 구간',poly:tunnelOutline,y0:-7,y1:-.25,priority:8});
  // The roofed length is a zone of its own: night lighting treats a street zone as a lit room only where a roof
  // covers most of it, and the open ramps make up three quarters of the outline above.
  K.zone({name:'사평지하차도',floor:'지하차도',sub:'사평대로 · 콘크리트 지하 통과 구간',poly:[left[2],left[3],right[3],right[2]],y0:-7,y1:soffit,priority:9});
  // Raised maintenance ledge; road ramps provide the continuous walking route.
  const maint=at(tp,east-9,7.65);K.box({x:maint.x,z:maint.z,y:-6,w:.8,h:.15,d:3,mat:'concrete'});

  // Central City pedestrian bridge. OSM spiral is retained, not a rectangle.
  const fr=byId.get(301889788),fp=path(fr.pts),descent=fp.cum[2];
  // Sample the two different approach grades after the garden has been built.
  // Keep five metres clear to the underside above the raised collector.
  const northLanding=K.phys.support(...fr.pts.at(-1),1.2).y;
  const roadUnder=K.phys.support(...fr.pts[1],13).y;
  const BRIDGE=Math.max(northLanding+4.85,roadUnder+5.25);
  const fh=s=>s<=descent?BRIDGE:mix(BRIDGE,northLanding,(s-descent)/(fp.L-descent));
  // The level span keeps ONE world height. Heights here are relative to the terrain relief, and the relief
  // datum steps 10.6 m where the span leaves the garden deck for 사평대로 (z 194..202): drawn at one relative
  // height the deck climbed that step like a wall. The span hangs at the height of its north end instead;
  // deckY is the same deck in relative metres at a point (for the stair, the lift and the things on the deck).
  const deckLift=relief(...fr.pts[2]),level=fn=>K.withTerrainSurface(deckLift,fn),deckY=(x,z)=>BRIDGE+deckLift-relief(x,z);
  // The glowing edge strips are the footbridge's only lighting, and a drawn strip lights nothing at night.
  // Each station gets one luminaire 3 m beside the walk, over the ground where it can: on alternate sides,
  // but always on the road side of the south flight, whose other side is the unlit hospital forecourt.
  // All of them hang at ONE height, 3.2 m over the level span, also beside the stair and the spiral, and shine
  // stronger the further the walk lies below them, up to a quarter of a roadside lamp (from that height more
  // lays a street-lamp pool on the ground around the stair and under the spiral). Lower lamps or lamps over the walk itself do not work:
  // the night lighting takes the floor under every lamp that lies higher than the lowest lamp head around for
  // an upper level, and then drops the roadside lamps from 사평대로 and its sidewalks in whole 10 m tiles.
  const walkLamps=[];
  function lightWalks(){
    const top=BRIDGE+deckLift+3.2;
    const over=(x,z,y)=>Math.max(...[[0,0],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]].map(([dx,dz])=>K.phys.support(x+dx,z+dz,y-.3).y));
    walkLamps.forEach(([x,z,h,nx,nz,south],n)=>{
      const drop=top-h-relief(x,z);
      const sites=[1,-1].map(side=>{const s=south?(nz<0?side:-side):n%2?-side:side,lx=x+nx*3*s,lz=z+nz*3*s,ly=top-relief(lx,lz);return [lx,ly,lz,over(lx,lz,ly)];});
      const site=sites.find(q=>q[3]<q[1]-4.5)||sites.sort((p,q)=>p[3]-q[3])[0];
      K.streetLight?.(site[0],site[1],site[2],Math.min(.26,.5*(9+drop*drop)**1.5/(50*drop)));
    });
  }
  function walkSpan(p,H,w,steps=false,trim=false) {
    for(let i=1;i<p.pts.length;i++){
      if(p===fp&&i<=2)level(()=>piece(i));else piece(i);
    }
    function piece(i){
      const a=p.pts[i-1],b=p.pts[i],ya=H(p.cum[i-1]),yb=H(p.cum[i]);
      const L=p.cum[i]-p.cum[i-1];if(L<.02)return;
      if(steps&&Math.abs(ya-yb)>.02)K.stairs(...a,...b,{w,ya,yb,rails:false,mat:{tex:'darkstone',color:0xe5e0d3},sideMat:0x8a999e});
      else K.ramp(...a,...b,{w,ya,yb,rails:false,mat:'streets-pavers',under:0x7a979d});
      for(const side of [-1,1]){const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,aa=[a[0]-dz*side*w/2,a[1]+dx*side*w/2],bb=[b[0]-dz*side*w/2,b[1]+dx*side*w/2];if(trim){const pad=Math.min(1.45,L*.4),t0=pad/L,t1=1-t0;rail([mix(aa[0],bb[0],t0),mix(aa[1],bb[1],t0)],[mix(aa[0],bb[0],t1),mix(aa[1],bb[1],t1)],mix(ya,yb,t0),mix(ya,yb,t1),'bridge');}else if(i===1&&p===fp&&side===-1){const t=Math.min(.08,2/L);rail([mix(aa[0],bb[0],t),mix(aa[1],bb[1],t)],bb,mix(ya,yb,t),yb,'bridge');}else rail(aa,bb,ya,yb,'bridge');beam([aa[0],ya+.13,aa[1]],[bb[0],yb+.13,bb[1]],.035,emit(0xf2d7a2));}
      // Stations for the night lighting of the walk, every 10 m along it (registered by lightWalks). At 5 m more
      // lamps reached one 10 m tile than the night lighting keeps for it, and the ground showed tile edges.
      // Heights count from the relief under the point; the level span counts from the relief of its north end.
      const flat=p===fp&&i<=2,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
      for(let s=Math.ceil((p.cum[i-1]-5)/10)*10+5;s<p.cum[i];s+=10){
        const t=(s-p.cum[i-1])/L,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);
        walkLamps.push([x,z,mix(ya,yb,t)+(flat?deckLift-relief(x,z):0),-uz,ux,p!==fp]);
      }
    }
  }
  walkSpan(fp,fh,2.5,true);
  // The south flight follows the mapped steps (301889787): the deck is about 5 m over the 사평대로 sidewalk.
  // Only where the deck stands much higher over its foot (no relief: an indoor area's street shell) the
  // flight folds back along the sidewalk so its street entrance keeps regular stair pitches.
  const south=byId.get(301889787).pts,southTop=deckY(...south[2]),folded=southTop-WALK>8;
  const sp=path(folded?[south[0],[76.3,243.7],[77.75,246.7],south[1],south[2]]:south);
  const flatRun=folded?sp.cum[2]-sp.cum[1]:0,stairRun=sp.L-flatRun;
  const southY=s=>{
    const climbed=folded?Math.min(s,sp.cum[1])+Math.max(0,s-sp.cum[2]):s;
    return mix(WALK,southTop,climbed/stairRun);
  };
  walkSpan(sp,southY,2.5,true,true);
  for(let i=1;i<sp.pts.length-1;i++){
    const [x,z]=sp.pts[i];
    K.slab(rect(x,z,2.9,2.9),southY(sp.cum[i]),{mat:'darkstone',thick:.18});
  }
  level(()=>K.slab(rect(103.49,231.64,2.5,2.5),BRIDGE,{mat:'streets-pavers',thick:.18}));
  for(const [x,z,y] of [[72.92,167.76,northLanding],[90.19,236.92,WALK]]){
    K.slab(rect(x,z,2.5,2.5),y,{mat:'streets-pavers',thick:.18});
  }
  lightWalks();
  for(const s of [0,22,55]){
    const q=at(fp,s), base=K.phys.support(q.x,q.z,13).y;
    K.cyl({x:q.x,z:q.z,y:base,r:.38,h:deckY(q.x,q.z)-base-.25,seg:12,mat:0x8a9d9e});
  }
  // The mast and its stays hang from the level span: its foot is the ground under it in the span's heights.
  const tower=at(fp,34,2), towerTop=BRIDGE+10.8;
  const towerBase=K.phys.support(tower.x,tower.z,13).y+relief(tower.x,tower.z)-deckLift;
  level(()=>{
    beam([tower.x,towerBase,tower.z],[tower.x-2,towerTop,tower.z-1],.32,0x477b87);
    beam([tower.x-.25,towerBase+.2,tower.z+.3],[tower.x-2.25,towerTop-.2,tower.z-.7],.035,emit(0x8ad7e1));
    for(const s of [4,13,22,43,52,58]){const q=at(fp,s,1.5);beam([tower.x-2,towerTop-.4,tower.z-1],[q.x,BRIDGE-.1,q.z],.023,C.silver);}
  });
  const label=at(fp,26,-1.35);K.sign('센트럴씨티보도육교',{x:label.x,z:label.z,y:deckY(label.x,label.z)-.35,w:12,h:.65,rotY:label.rot+PI/2,bg:'#63848a',fg:'#fff'});
  if(folded)K.sign(['서리풀공원 산책길','미도산  →'],{x:99,z:239,y:2.1,w:2.4,h:.8,rotY:PI,bg:'#375f46',fg:'#fff',box:.1});
  else K.sign(['서리풀공원 산책길','미도산  →'],{x:101.2,z:235.12,y:1.9,w:2.4,h:.8,rotY:PI,bg:'#375f46',fg:'#fff',box:.1}); // on the kerb-side flank of the flight
  K.sign(['고속터미널역  ←','센트럴시티 · 신세계'],{x:74,z:177,y:northLanding+2.4,w:2.9,h:.8,rotY:.4,bg:'#273e54',fg:'#fff',box:.1});
  const led=at(fp,5,1.35);K.sign(['센트럴씨티보도육교','서초구 · 함께 걷는 거리'],{x:led.x,z:led.z,y:deckY(led.x,led.z)+1.7,w:3.8,h:.65,rotY:led.rot+PI/2,bg:'#12282a',fg:'#8ddfda',box:.14});
  // Its back faces 사평대로: the same two lines there, instead of a blank black slab over the carriageway.
  K.sign(['센트럴씨티보도육교','서초구 · 함께 걷는 거리'],{x:led.x-Math.sin(led.rot+PI/2)*.14,z:led.z-Math.cos(led.rot+PI/2)*.14,y:deckY(led.x,led.z)+1.7,w:3.8,h:.65,rotY:led.rot-PI/2,bg:'#12282a',fg:'#8ddfda'});
  // The board stands on two posts bracketed to the deck edge (it hung in the air outside the railing).
  for(const ds of [-1.8,1.8]){const q=at(fp,5+ds,1.42),e=at(fp,5+ds,1.25),y=deckY(q.x,q.z);beam([q.x,y-.12,q.z],[q.x,y+1.4,q.z],.04);beam([e.x,y-.12,e.z],[q.x,y-.12,q.z],.04);}
  // Existing accessible circulation is a guess: lift existence unresolved.
  // Round 10's unverified audit describes an older stairs-only model. Preserve
  // the current lift as instructed, without treating it as a verified facility.
  // The landing starts beside the head of the south flight (x 104.7): over the flight it hid the top steps.
  level(()=>K.slab(rect(107.35,232.5,5.3,3),BRIDGE,{mat:'streets-pavers',thick:.28}));
  K.slab(rect(109,235,4.4,7),WALK,{mat:'streets-pavers',thick:.15});
  const liftTop=deckY(109,235); // the lift's upper stop, level with the deck
  K.elevator({shaft:false,name:'보도육교 승강기',x:109,z:235,rotY:PI,w:2.2,d:2.2,mat:'glass',doorMat:0x8dabae,topH:2.9,floors:[{label:'지상',y:WALK,name:'사평대로 보도'},{label:'육교',y:liftTop,name:'센트럴씨티보도육교'}]});
  // kit.wall cannot combine vertically stacked door openings: lower lintels
  // cover upper doors. Build each floor's doorway separately; retain K elevator UI.
  const shaft=rect(109,235,2.2,2.2), shaftTop=liftTop+2.9;
  K.wall(107.9,233.9,107.9,236.1,WALK,shaftTop,{mat:'glass',thick:.12});
  K.wall(110.1,233.9,110.1,236.1,WALK,shaftTop,{mat:'glass',thick:.12});
  K.wall(107.9,236.1,110.1,236.1,WALK,shaftTop,{mat:'glass',thick:.12});
  for(const [y,top,label] of [[WALK,liftTop,'지상'],[liftTop,shaftTop,'육교']]){
    K.slab(shaft,y,{mat:'metal',thick:.05,ceil:false});
    K.wall(107.9,233.9,110.1,233.9,y,top,{mat:0x8dabae,thick:.12,openings:[{at:1.1,w:1.25,y0:y,y1:y+2.2}]});
    K.sign(label,{x:109,z:233.8,y:y+2.45,w:.6,h:.3,rotY:PI,bg:'#133a41',fg:'#fff'});
  }
  level(()=>{
  rail([104,231],[110,231],BRIDGE,BRIDGE,'bridge');rail([105,234],[107.8,234],BRIDGE,BRIDGE,'bridge');
  K.zone({name:'센트럴씨티보도육교',floor:'육교',sub:'사평대로 횡단 · 고속터미널역 ↔ 서리풀공원',poly:stripPoly([103.49,231.64],[78.96,177.26],6),y0:BRIDGE-.65,y1:BRIDGE+3,priority:10});
  });
  K.zone({name:'센트럴씨티보도육교',floor:'계단',sub:'나선형 계단 · 고속터미널역 3번출구',rect:[65,162,81,179],y0:northLanding-.1,y1:BRIDGE+2,priority:10});
  for(const [s,shirt] of [[26,0xe6dac7],[47,0x477186]]){const q=at(fp,s,.4);K.person(q.x,s<=descent?deckY(q.x,q.z):fh(s),q.z,{shirt});}

  // Small pavement details are visible from eye level, without wasting geometry
  // on distant residential branches. Street names stay Korean throughout.
  for(const r of surfaceRoads.filter(major)) {
    const p=path(r.pts);for(let s=15;s<p.L-12;s+=23){const q=at(p,s,r.width/2-.4);if(Math.abs(q.x)>650||q.z<-650||q.z>600)continue;
      K.box({x:q.x,z:q.z,y:ROAD+.002,w:.45,h:.008,d:.8,rotY:q.rot,mat:'streets-grate',solid:false});
    }
  }
  const spawn=(name,x,y,z,yaw)=>K.spawn({name,x,y,z,yaw:yaw*PI/180,group:'고속터미널 거리'});
  spawn('신반포로 · 고속터미널 중앙정류장',-75,WALK,-96,290);
  spawn('신반포로 · 호남선 앞',-155,WALK,-92,290);
  spawn('반포대로 · 한강공원 가는 길',-371,WALK,-136,20);
  spawn('사평대로 · 보도육교 남쪽',94,WALK,240,0);
  const deck=at(fp,24);spawn('센트럴씨티보도육교 위',deck.x,deckY(deck.x,deck.z),deck.z,24);
  const under=at(tp,(west+east)/2,6.8);spawn('사평지하차도 내부',under.x,-6,under.z,295);
  const over=at(path(byId.get(480856735).pts),80,5.6);spawn('강남터미널고가도로 위',over.x,K.phys.support(over.x,over.z,14).y,over.z,20);
  spawn('잠원로 · 반포쇼핑타운',350,WALK,-303,180);
  buildRoadviewBuildings(K);
}

// Round20 / ST-L1,L2: streets owns the enclosure and footway; gotomall owns
// every descending tread, the ground hole and the B1 lift landing/connection.
function buildG13Street(K, {beam, flat, clipped, rect, terminalStrip, streetSlab}) {
  const PI=Math.PI, WALK=.15, frame=0x8d9998, dark=0x3b3d3f;
  const glass={tex:'glass',color:0x86b5a0};
  K.texture('streets-g13-pavers',256,256,(g,w,h)=>{
    g.fillStyle='#777a75';g.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      g.fillStyle=['#aaa9a4','#a4a6a0','#b0b0aa','#a8aaa5'][(i+9+j*3)%4];
      g.fillRect(i*64+(j%2)*32+1,j*32+1,62,30);
    }
  },[.8,.8]);
  K.texture('streets-g13-graphic',1024,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle='#b9e34e';g.font='900 400px Arial, sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText('G13',w/2,210,w-50);
    g.globalCompositeOperation='destination-in';g.beginPath();
    for(let x=7;x<w;x+=14)for(let y=7;y<410;y+=14){g.moveTo(x+5.8,y);g.arc(x,y,5.8,0,PI*2);}
    g.fill();g.globalCompositeOperation='source-over';
    g.fillStyle='#edf1e4';g.font='bold 59px Arial, sans-serif';g.fillText('GOTO MALL',w/2,465);
  },[1,1],{transparent:true});
  // Remove the old raised grass rather than overlaying its .242 m surface.
  // Tapered pavement follows the surveyed road and fans out beside the lift.
  terminalStrip(315,347,10.7,6.7,poly=>K.slab(poly,WALK,{mat:'streets-g13-pavers',thick:.15,ceil:false}));
  const apron=[[324,-232.0],[346.5,-240.0],[346.5,-228.7],[325,-228.7]];
  for(const p of clipped(apron))K.slab(p,WALK,{mat:'streets-g13-pavers',thick:.15,ceil:false});
  // Exit 8 stands on the junction of two service lanes that the city layer draws (831108560, 301889794), flush
  // with the 신반포로 kerb line: asphalt and lane paint ran up to its stone plinth on three sides. A paved
  // apron (u along the stair from its west end, v across it towards the south) joins the south sidewalk, the
  // strip from the 신반포로 crossing (1497710494) and the walk round the east end; the lanes start beyond it.
  {
    const P=(u,v)=>[-53.94+.936*u+.349*v,-86.72-.351*u+.938*v];
    const exit8Apron=[P(-1,0),P(1.5,-1.9),P(10.2,-1.9),P(11.6,-.5),P(11.6,5.2),P(-1,5.2)];
    for(const p of clipped(exit8Apron))K.slab(p,WALK,{mat:'streets-pavers',thick:.15,ceil:false});
  }
  // G1 stands on the 반포대로 kerb line: the east half of its stair mouth and its east glass wall met the
  // cycleway band and the carriageway, and the crossing ended on the glass. Same kind of apron (u along the
  // stair from its north end, v across it towards the road), tapered back into the sidewalk at both ends.
  {
    const P=(u,v)=>[-347.22+.351*u+.938*v,36.19+.936*u-.349*v];
    const g1Apron=[P(-1,-.4),P(-1,3.7),P(.7,5.4),P(11.6,5.4),P(13.3,3.7),P(13.3,-.4)];
    for(const p of clipped(g1Apron))K.slab(p,WALK,{mat:'streets-pavers',thick:.15,ceil:false});
  }
  // The exit mouth at x330 has no transverse wall, post or rail. Dimensions
  // are fitted to the approved landing; the broader review bbox was approximate.
  const north=-234.9,south=-230.1;
  K.box({x:332.75,z:-232.5,y:3.05,w:7.1,h:.19,d:5.08,mat:0xd0d3cf,solid:false});
  K.box({x:332.75,z:-232.5,y:3.035,w:6.92,h:.015,d:4.9,mat:0xf0eee6,solid:false});
  for(const z of [north,south]){
    K.wall(331,z,336.25,z,0,0.35,{mat:{tex:'darkstone',color:0xa5a7a0},thick:.16});
    K.wall(331,z,336.25,z,.35,3.04,{mat:glass,thick:.035});
    for(const x of [331,332.75,334.5,336.25])K.box({x,z,y:.32,w:.075,h:2.73,d:.09,mat:frame,solid:false});
    for(const y of [.35,1.55,2.97])K.box({x:333.625,z,y,w:5.25,h:.055,d:.08,mat:frame,solid:false});
    const dz=z===north?-.025:.025,normal=[0,0,z===north?-1:1];
    const xs=z===north?[335.95,331.2]:[331.2,335.95];
    K.quad('streets-g13-graphic',[[xs[0],.48,z+dz],[xs[1],.48,z+dz],[xs[1],2.85,z+dz],[xs[0],2.85,z+dz]],normal);
  }
  // Closed far end stops short of the lift's west-facing approach.
  K.wall(336.25,north,336.25,south,0,.35,{mat:0x949e98,thick:.14});
  K.wall(336.25,north,336.25,south,.35,3.05,{mat:glass,thick:.035});
  for(const z of [north,-232.5,south])K.box({x:336.25,z,y:.35,w:.08,h:2.7,d:.07,mat:frame,solid:false});
  for(let x=329.8;x<336.2;x+=1.25)K.box({x,z:-232.5,y:3.018,w:.026,h:.017,d:4.7,mat:0xa7ada9,solid:false});
  for(const x of [330.2,333.1,335.3])K.box({x,z:-232.5,y:2.995,w:.55,h:.02,d:.22,mat:{tex:'emit',color:0xf5f3df},solid:false});
  K.sign('G13',{x:329.18,z:-232.5,y:2.83,w:2.2,h:.37,rotY:-PI/2,bg:'#437a64',fg:'#d8ec90'});
  // Roof ends above the open landing. No decorative soffit is put over the
  // lower flight, which is left to gotomall's photo-based stair enclosure.
  const lift=rect(339,-232,2.5,2.5);
  // The west lift door needs its own street deck over the eastern edge of
  // the LOWER flight (floor below -4 m). Do not cap any upper stair tread.
  streetSlab(lift,WALK,{mat:'metal',thick:.15,ceil:true});
  streetSlab(rect(337.35,-231.9,.9,2.6),WALK,{mat:'streets-g13-pavers',thick:.15,ceil:true});
  K.polyWalls(lift,WALK,4.03,{mat:glass,thick:.06,openings:[{x:337.75,z:-232,w:1.45,y0:WALK,y1:2.52}]});
  for(const x of [337.75,340.25])for(const z of [-233.25,-230.75])
    K.box({x,z,y:WALK,w:.1,h:3.9,d:.1,mat:0xadb6b2});
  for(const y of [.15,2.62,3.94]){
    for(const z of [-233.25,-230.75])K.box({x:339,z,y,w:2.6,h:.09,d:.1,mat:0xadb6b2,solid:false});
    for(const x of [337.75,340.25])K.box({x,z:-232,y,w:.1,h:.09,d:2.6,mat:0xadb6b2,solid:false});
  }
  K.box({x:339,z:-232,y:4.03,w:2.7,h:.16,d:2.7,mat:0xc3cbc5,solid:false});
  K.box({x:337.4,z:-232,y:2.54,w:.85,h:.12,d:1.9,mat:0xc5cbc5,solid:false});
  for(const z of [-232.74,-231.26])K.box({x:337.7,z,y:WALK,w:.16,h:2.38,d:.15,mat:0xb6beb8,solid:false});
  K.box({x:337.7,z:-232,y:2.36,w:.16,h:.18,d:1.5,mat:0xb6beb8,solid:false});
  K.sign(['승강기','↑ ↓'],{x:337.65,z:-232,y:3.15,w:1.8,h:.7,rotY:-PI/2,bg:null,fg:'#e5eee8'});
  K.sign('화장실',{x:339,z:-230.71,y:1.0,w:1.25,h:.23,bg:null,fg:'#e9efea'});
  K.sign('♿',{x:339,z:-230.71,y:1.52,w:.46,h:.5,bg:null,fg:'#e9efea'});
  // Narrow approach rail stays south of the door, away from the stair mouth.
  beam([338.0,.98,-230.45],[340.4,.98,-230.45],.025,0xaeb6b2);
  for(const x of [338.0,339.2,340.4])K.cyl({x,z:-230.45,y:WALK,r:.025,h:.84,seg:6,mat:0xaeb6b2});
  // Cabinets, hinges, vent slits and warning plates from the June roadview.
  for(const x of [341.55,343.1]){
    K.box({x,z:-231,y:WALK,w:1.42,h:1.3,d:.8,mat:0xb9bcb4});
    K.box({x,z:-231,y:1.45,w:1.47,h:.055,d:.86,mat:0xc7c9c1,solid:false});
    K.box({x,z:-231.412,y:.24,w:.025,h:1.12,d:.012,mat:0x787f79,solid:false});
    for(const dx of [-.12,.12])K.box({x:x+dx,z:-231.43,y:.78,w:.035,h:.15,d:.025,mat:0x5b625f,solid:false});
    for(let y=.35;y<.59;y+=.055)K.box({x:x+.42,z:-231.414,y,w:.31,h:.018,d:.012,mat:0x6e7670,solid:false});
    K.sign('⚡',{x:x-.48,z:-231.421,y:1.23,w:.17,h:.17,rotY:PI,bg:'#e1c64f',fg:'#4a4939'});
  }
  // Tactile line turns toward the open landing; no strip crosses the well.
  flat([315.5,-227.6],[328.2,-232.5],.32,WALK+.012,'streets-tactile');
  flat([328.2,-232.5],[330.35,-232.5],.45,WALK+.014,'streets-tactile');
  flat([340.5,-234.6],[345.8,-236.6],.35,WALK+.012,'streets-tactile');
  const curbZ=x=>-234.65-(x-330)*.387;
  for(const [a,b] of [[315,326.1],[331.4,345.5]]){
    const za=curbZ(a),zb=curbZ(b);
    K.wall(a,za,b,zb,.04,WALK,{mat:0xb9bcb6,thick:.22,solid:false});
    for(const y of [.59,1.12])beam([a,y,za],[b,y,zb],.035,dark);
    const n=Math.ceil((b-a)/1.8);
    for(let i=0;i<=n;i++){
      const x=a+(b-a)*i/n,z=curbZ(x);
      K.cyl({x,z,y:WALK,r:.045,h:1.0,seg:8,mat:dark});
    }
    K.phys.addWall(a,za,b,zb,WALK,1.13,.04,'streets');
  }
  // The photographed square obelisk, not a roofed bus shelter.
  K.box({x:328,z:-234,y:WALK,w:.35,h:2.7,d:.35,mat:0x454a50});
  // Lettering as photographed (#218): ~0.4 m of stacked 한강공원, the rotated
  // HANGANGPARK line, a small yellow arrow tile, 500m and a gold 반포.
  K.box({x:328,z:-234,y:2.78,w:.36,h:.05,d:.36,mat:0x2f3337,solid:false});
  for(const y of [2.62,2.66,2.7])K.box({x:328,z:-233.822,y,w:.12,h:.012,d:.01,mat:0x23272a,solid:false});
  K.sign(['한','강','공','원'],{x:328,z:-233.817,y:2.4,w:.11,h:.42,bg:null,fg:'#dadcd3'});
  K.texture('streets-hangang-v',64,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.rotate(PI/2);g.fillStyle='#cfd2c9';
    g.font='600 44px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HANGANGPARK',0,0,h-20);g.restore();
  },[1,1],{transparent:true});
  K.quad('streets-hangang-v',[[327.968,1.66,-233.815],[328.032,1.66,-233.815],[328.032,2.14,-233.815],[327.968,2.14,-233.815]],[0,0,1]);
  K.sign('→',{x:328,z:-233.816,y:1.56,w:.085,h:.085,bg:'#e3b23c',fg:'#26292b',bold:true});
  K.sign('500m',{x:328,z:-233.816,y:1.46,w:.11,h:.045,bg:null,fg:'#d6d6cc'});
  K.sign('반포',{x:328,z:-233.816,y:1.36,w:.08,h:.05,bg:null,fg:'#d2ad55'});
  K.sign('버스',{x:325.7,z:curbZ(325.7)+.33,y:2.6,w:.55,h:.38,bg:'#1f6694',fg:'#f4f2e8',twoSided:true});
  K.cyl({x:325.7,z:curbZ(325.7)+.33,y:WALK,r:.038,h:2.7,seg:8,mat:dark});
  // Eastbound electric bus is immediately outside the south kerb. Keep its
  // doors and both boarding gaps clear; route numbers/ads are not invented.
  const busRot=Math.atan2(.934,-.357),c=Math.cos(busRot),s=Math.sin(busRot);
  for(const [x,color] of [[326.1,0x2053a0],[311.3,0x66ad32]]){
    const z=curbZ(x)-1.55;
    K.vehicle({x,z,y:.04,rotY:busRot,kind:'cityBus',color,label:color===0x2053a0?'전기버스':'지선버스',decorate(){
      K.box({x,z,y:2.97,w:2.53,h:.2,d:10.8,rotY:busRot,mat:0xe0e4df,solid:false});
      if(color===0x2053a0){
        const B=(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c});
        K.box({...B(0,0),y:3.17,w:1.55,h:.22,d:7.6,rotY:busRot,mat:0xb2b9bd,solid:false});
        for(const v of [-3.25,.9,4.2]){
          K.box({...B(-1.27,v),y:.46,w:.03,h:2.27,d:1.15,rotY:busRot,mat:0x24383e,solid:false});
          K.box({...B(-1.29,v),y:.51,w:.025,h:2.16,d:.035,rotY:busRot,mat:0xa4b0ad,solid:false});
        }
        for(const v of [-4.4,-2,-.5,2.5,4.6])K.box({...B(-1.27,v),y:1.45,w:.025,h:1.2,d:.07,rotY:busRot,mat:0x303a3f,solid:false});
        K.sign('전기버스',{...B(-1.29,-3.5),y:2.78,w:1.25,h:.2,rotY:busRot-PI/2,bg:null,fg:'#e6eee6'});
        K.sign('♿',{...B(-1.29,.1),y:.98,w:.46,h:.46,rotY:busRot-PI/2,bg:'#2357a0',fg:'#fff'});
      }
    }});
  }
  // Large plane tree with pale bark. Polish: from the #224-#226
  // spot its trunk stands WNW (~280-285 deg) in front of the kerb with the
  // buses right behind it, and #225 only catches its crown at the top right.
  K.hpoly(0x9c8a6c,[[324.6,-230.3],[326.0,-230.3],[326.0,-228.9],[324.6,-228.9]],WALK+.006);
  plantStreetTree(K,'streets',325.3,-229.6,WALK,'plane',10.9,.37,5.8,12);
  K.zone({name:'고투몰 G13 출구',floor:'지상',sub:'신반포로 · 버스정류장',rect:[315,-239,346,-225],y0:0,y1:4.3,priority:5});
  K.spawn({name:'고투몰 G13 · 버스정류장',x:328,y:WALK,z:-232.5,yaw:51.1*PI/180,group:'고속터미널 거리'});
}

// Round 4: these formerly unclaimed city-fill buildings are visible landmarks
// in cc_02, ssg_04 and bp_01. Keep their OSM footprints and known floor counts.
// This is exterior streetscape work; unobserved interiors stay unmodelled.
function buildRoadviewBuildings(K) {
  const PI=Math.PI;
  // sr-05: the two photographed junction corners replace city-generic blocks
  // on their exact OSM footprints. No invented window bays on 해돋는집.
  K.texture('streets-sunrise-grooved-brick',192,256,(g,w,h)=>{
    g.fillStyle='#a4553d';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){
      g.fillStyle='#793f32';g.fillRect(x,0,3,h);
      g.fillStyle='#bc7052';g.fillRect(x+3,0,2,h);
    }
    g.strokeStyle='rgba(94,54,43,.45)';g.lineWidth=1;
    for(let y=0;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  },[1.2,2.4]);
  K.texture('streets-xi-plaza-glass',192,256,(g,w,h)=>{
    g.fillStyle='#3f6fa6';g.fillRect(0,0,w,h);
    g.fillStyle='#547eaa';g.fillRect(5,5,92,246);
    g.fillStyle='rgba(202,220,218,.19)';g.fillRect(5,112,182,35);
    g.fillStyle='#d7dddb';g.fillRect(0,0,5,h);g.fillRect(187,0,5,h);g.fillRect(0,0,w,4);g.fillRect(0,252,w,4);
    g.fillStyle='#a9b9c4';g.fillRect(0,126,w,2);
  },[1.5,3.5]);
  for(const b of K.osmBuilding(606009742)){
    K.prism(b.poly,0,9,{side:'streets-sunrise-grooved-brick',top:0x8e5847,bottom:0x6c5147});
    for(let i=0;i<b.poly.length;i++){
      const a=b.poly[i],c=b.poly[(i+1)%b.poly.length];
      K.wall(...a,...c,8.88,9.04,{mat:0xaf6a4c,thick:.1,solid:false});
    }
  }
  for(const b of K.osmBuilding(431589113)){
    K.prism(b.poly,0,16.8,{side:{tex:'streets-xi-plaza-glass'},top:0xb5b6ac,bottom:0x9eaaa7});
    for(let i=0;i<b.poly.length;i++){
      const a=b.poly[i],c=b.poly[(i+1)%b.poly.length];
      for(const y of [.25,4.2,8.4,12.6,16.55])K.wall(...a,...c,y,y+.22,{mat:0xd2d8d5,thick:.17,solid:false});
      K.cyl({x:a[0],z:a[1],y:0,r:.19,h:16.82,seg:4,mat:0xd8dcd7,solid:false});
    }
    // The narrow tall white-framed bays punctuate the long curtain wall.
    const a=b.poly[4],c=b.poly[5],L=Math.hypot(c[0]-a[0],c[1]-a[1]);
    for(const t of [.08,.8]){
      const x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;
      for(const side of [-1,1])K.box({x:x+dx*side*1.6,z:z+dz*side*1.6,y:0,w:.35,h:18.1,d:.35,mat:0xcbd0ca,solid:false});
      K.wall(x-dx*1.8,z-dz*1.8,x+dx*1.8,z+dz*1.8,17.8,18.1,{thick:.5,mat:0xcbd0ca,solid:false});
    }
  }
  // Round 8: the police-specific roadviews supersede the blurred ssg_04
  // checkerboard inference. The OSM footprint stays authoritative. Local u
  // follows the west facade toward the south; v points into the building.
  K.texture('streets-police-stone',512,512,(g,w,h)=>{
    const random=K.rand(9365378),tile=w/3;
    g.fillStyle='#737971';g.fillRect(0,0,w,h);
    for(let j=0;j<6;j++)for(let i=0;i<3;i++){
      const x=i*tile,y=j*tile/2,tone=random()*9;
      g.fillStyle='rgb('+(166+tone)+','+(168+tone)+','+(159+tone)+')';
      g.fillRect(x+1,y+1,tile-1.3,tile/2-1.3);
      g.fillStyle='rgba(246,244,219,.56)';
      g.fillRect(x+1,y+1,tile-1.7,.93);g.fillRect(x+1,y+1,.84,tile/2-1.7);
      g.fillStyle='rgba(60,62,53,.18)';
      g.fillRect(x+tile-1.74,y+1,1.3,tile/2-2);g.fillRect(x+1,y+tile/2-1.42,tile-2,1.1);
    }
    for(let i=0;i<31842;i++){
      const x=random()*w,y=random()*h,r=random()+.24;
      g.fillStyle=i%2?'rgba(240,236,231,.235)':'rgba(72,76,66,.17)';
      g.fillRect(x,y,r*1.38,r*.82);
    }
  },[3,3]);
  K.texture('streets-police-roadglass',1024,512,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#9eb4b7'],[.36,'#7f9598'],[.58,'#536969'],[.895,'#445552'],[1,'#77817b']])sky.addColorStop(t,c);
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    const rand=K.rand(3890534);
    for(let k=0;k<7;k++){
      const x=21+k*158,y=65+196*rand(),floors=Math.ceil((389-y)/16);
      g.fillStyle='rgba(65,86,91,.32)';g.fillRect(x,y,146,401-y);
      for(let i=0;i<floors;i++)for(let j=0;j<8;j++){
        g.fillStyle=rand()<.72?'rgba(37,45,48,.27)':'rgba(159,163,158,.27)';
        g.fillRect(x+6+j*17,y+6+16*i,13,10);
      }
    }
    g.fillStyle='rgba(191,201,201,.083)';
    for(let k=0;k<42;k++)g.fillRect(k*36.4,0,31,h);
    g.fillStyle='rgba(150,157,151,.20)';g.fillRect(0,411,w,29);
    g.fillStyle='rgba(44,47,41,.34)';g.fillRect(0,445,w,18);
    for(let i=0;i<14;i++){
      const x=91*i-36;
      g.fillStyle='rgba(36,49,44,.54)';g.fillRect(x,376,5+rand()*3,75);
      for(let j=0;j<55;j++){
        g.fillStyle=rand()<.74?'rgba(28,57,52,.28)':'rgba(121,142,109,.14)';
        g.beginPath();g.arc(x+rand()*89-42,355+rand()*55,5+13*rand(),0,2*PI);g.fill();
      }
    }
    for(let i=0;i<5134;i++){
      g.fillStyle='rgba(209,212,200,.055)';
      g.fillRect(rand()*w,rand()*h,.61,1+rand()*9);
    }
  },[1,1]);
  K.texture('streets-police-frit',256,256,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle='rgba(67,87,89,.55)';
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){g.beginPath();g.arc(42+i*85,42+j*85,34-(i+j)%2*5,0,PI*2);g.fill();}
  },[2.1,2.1],{transparent:true});
  K.texture('streets-police-glazing',256,256,(g,w,h)=>{
    g.fillStyle='#526e69';g.fillRect(0,0,w,h);
    for(let i=0;i<32;i++){g.fillStyle=i%3?'rgba(182,204,186,.06)':'rgba(20,42,41,.12)';g.fillRect(i*8,0,4+(i%5),h);}
    g.fillStyle='rgba(183,201,185,.16)';g.fillRect(0,24,w,25);
    g.fillStyle='rgba(20,39,38,.2)';g.fillRect(0,210,w,46);
  },[1.72,2.0]);
  K.texture('streets-police-taegeukgi',384,256,(g,w,h)=>{
    g.fillStyle='#f9f9f4';g.fillRect(0,0,w,h);
    g.save();g.translate(w/2,h/2);g.scale(2,2);
    const angle=Math.atan2(2,3),red='#cd2e3a',blue='#0047a0';
    const arc=(u,r,c,a=PI*2)=>{
      g.fillStyle=c;g.beginPath();g.arc(u,0,r,0,a);g.fill();
    };
    g.save();g.rotate(angle);
    arc(0,32,red);arc(0,32,blue,PI);arc(-16,16,red);arc(16,16,blue);
    g.restore();
    g.fillStyle='#1e2325';
    for(const [a,gap] of [[PI+angle,0],[-angle,5],[PI-angle,2],[angle,7]]){
      g.save();g.rotate(a);g.translate(64*11/12,0);
      for(let i=0;i<3;i++){
        const x=(i-1)*8-8/3;
        if(gap&(1<<i)){
          g.fillRect(x,-16,16/3,44/3);
          g.fillRect(x,4/3,16/3,44/3);
        }else g.fillRect(x,-16,16/3,32);
      }
      g.restore();
    }
    g.restore();
  },[1,1],{doubleSide:true});
  K.texture('streets-police-cctv',384,240,(g,w,h)=>{
    g.fillStyle='#16282b';g.fillRect(0,0,w,h);
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){
      const x=i*64+2,y=j*60+2,k=i+j*6;
      g.fillStyle=['#687879','#738379','#697681'][k%3];g.fillRect(x,y,60,54);
      g.fillStyle='#b5b5a0';g.fillRect(x+3,y+2,14+(k%4)*3,25);g.fillRect(x+40,y+7,17,18);
      g.fillStyle='#3c514e';g.fillRect(x+25,y+3,9,16);
      g.fillStyle='#38464a';g.beginPath();g.moveTo(x+23,y+23);g.lineTo(x+38,y+23);g.lineTo(x+56,y+52);g.lineTo(x+3,y+52);g.closePath();g.fill();
      g.fillStyle='#c5d0c7';g.fillRect(x+28,y+33,7,4);g.fillRect(x+32,y+44,8,4);
      g.fillStyle='#64c5a3';g.fillRect(x+3,y+48,13,2);
    }
  },[1,1]);
  // A common atlas preserves the continuation of reflections across the
  // vertical frame. The two spandrels share the same glass colour.
  K.texture('streets-banpo-panel',1024,512,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    for(const [i,c] of [[0,'#c0d3ce'],[.34,'#809a96'],[.6,'#738c85'],[.74,'#496864'],[1,'#96a49d']])sky.addColorStop(i,c);
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(226,235,218,.19)';
    g.beginPath();g.moveTo(0,0);g.lineTo(528,0);g.lineTo(204,392);g.lineTo(0,452);g.fill();
    for(let j=0;j<16;j++){
      const x=j*56+205,top=121+Math.sin(j*.47)*11-j*2;
      g.fillStyle='rgba(44,72,68,.159)';g.fillRect(x,top,54,411);
      for(let y=top+4;y<h;y+=28){
        g.fillStyle='rgba(205,225,205,.14)';g.fillRect(x,y,51,2);
        g.fillStyle='rgba(45,64,61,.079)';g.fillRect(x+6,y,17,24);
        g.fillRect(x+27,y,17,24);
      }
    }
    for(let i=0;i<148;i++){
      g.fillStyle='rgba(38,69,59,.067)';
      g.beginPath();g.arc((i*231)%1049,457+36*Math.sin(i*32.1),13+(i%13)*2,0,2*PI);g.fill();
    }
    for(let i=0;i<4927;i++){
      g.fillStyle=i%3?'rgba(219,235,231,.047)':'rgba(21,49,44,.052)';
      g.fillRect(i*37.56%w,i*31.649%h,.89,1.45+(i%8));
    }
  },[1,1]);
  K.texture('streets-banpo-filter',256,256,(g,w,h)=>{
    g.fillStyle='rgba(165,189,175,.079)';g.fillRect(0,0,w,h);
    for(const q of [0,1])for(const r of [0,1]){
      const x=64+128*q,y=64+128*r;
      g.fillStyle='rgba(29,51,50,.28)';
      g.beginPath();g.arc(x,y,58,0,2*PI);g.fill();
      for(let i=-53;i<57;i+=6){
        const len=Math.sqrt(54*54-Math.min(54,Math.abs(i))**2);
        g.fillStyle='rgba(166,183,164,.42)';g.fillRect(x-len,y+i,len*2,.79);
      }
    }
  },[1,1],{transparent:true});

  K.texture('streets-banpo-carpet',512,512,(g,w,h)=>{
    g.fillStyle='#8e9291';g.fillRect(0,0,w,h);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      g.save();g.translate(64+i*128,64+j*128);
      if((i+j)%2)g.rotate(PI/2);
      g.fillStyle=(i+j)%2?'#646e74':'#747f83';g.fillRect(-64,-64,128,128);
      for(let x=0;x<128;x++){
        g.fillStyle=x%12===0?'rgba(176,187,183,.17)':x%5===0?'rgba(9,21,36,.19)':'rgba(244,228,186,.06)';
        g.fillRect(x-64,-64,1,128);
        for(let k=0;k<16;k++){
          g.fillStyle=(k+x)%3?'rgba(215,207,182,.11)':'rgba(8,28,30,.165)';
          g.fillRect(x-64,-64+(x*25+k*35.6)%126,1,2);
        }
      }
      g.fillStyle='#596164';g.fillRect(-64,-64,128,1);
      g.restore();
    }
  },[2,2]);
  K.texture('streets-banpo-ash',512,256,(g,w,h)=>{
    g.fillStyle='#ccab84';g.fillRect(0,0,w,h);
    for(let j=0;j<4;j++){
      g.save();g.beginPath();g.rect(0,j*64,512,64);g.clip();
      for(let i=-12;i<75;i++){
        const phi=i*.539+2.63*j;
        g.beginPath();
        for(let k=0;k<=24;k++){
          const angle=k/12*PI;
          g.lineTo(k*w/24,j*64+i+Math.sin(angle)*4.314+Math.cos(angle*2+j)*1.18+.6*Math.sin(phi+angle*3));
        }
        g.strokeStyle=i%3?'rgba(106,63,31,.144)':'rgba(254,235,199,.37)';g.lineWidth=.69;g.stroke();
      }
      g.fillStyle='rgba(103,70,47,.24)';g.fillRect(0,j*64,512,.95);
      g.restore();
    }
  },[1.73,.89]);
  K.texture('streets-office-ao',128,128,(g,w,h)=>{
    const light=g.createRadialGradient(64,64,0,64,64,64);
    for(const [k,c]of [[0,.34],[.47,.198],[.73,.067],[1,0]])light.addColorStop(k,'rgba(26,22,15,'+c+')');
    g.fillStyle=light;g.fillRect(0,0,128,128);
  },[1,1],{transparent:true});

  // Simplified winged badge, at three sizes on the canopy, flags and print.
  const banpoInsignia=(g,x,y,r)=>{
    g.save();g.translate(x,y);g.scale(r/100,r/100);
    const creamy='#fff2b3',gold='#efc266',edge='#b37b32';
    const path=(pts,c)=>{
      g.fillStyle=c;g.beginPath();for(const [a,b] of pts)g.lineTo(a,b);
      g.closePath();g.fill();
    };
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      for(let i=0;i<6;i++){
        const x=99-i*9,y=-52+i*15;
        path([[0,-25],[x,y],[x-10,y+17],[12,25]],edge);
        path([[0,-24],[x,y],[x-12,y+12],[16,14]],i%2?gold:creamy);
      }
      for(let i=0;i<3;i++)path([[0,17],[i*12+9,45],[i*9+4,61-i*5],[-9,56]],gold);
      g.restore();
    }
    path([[-16,5],[-15,-45],[-24,-56],[8,-56],[29,-42],[13,-40],[13,5]],creamy);
    const dot=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,4,r,0,PI*2);g.fill();};
    dot(31,edge);dot(27,creamy);dot(20,'#e34c45');
    g.fillStyle='#315387';g.beginPath();g.arc(0,4,20,0,PI);g.fill();
    g.restore();
  };
  K.texture('streets-banpo-standards',384,256,(g,w,h)=>{
    g.fillStyle='#202f62';g.fillRect(0,0,w,h);
    g.strokeStyle='#9c835d';g.lineWidth=2;g.strokeRect(8,8,w-16,h-16);
    banpoInsignia(g,w*.5,h*.417,92);
    g.fillStyle='#f5dd96';g.textAlign='center';g.font='bold 32px sans-serif';
    g.fillText('경 찰',w*.5,210);
  },[1,1],{doubleSide:true});
  K.texture('streets-banpo-sign',1536,448,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    for(const [u,c] of [[0,'#142a5c'],[.13,'#385095'],[.43,'#154b96'],[1,'#153c81']])sky.addColorStop(u,c);
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(254,255,247,.14)';g.fillRect(26,131,w-52,3);
    for(let j=0;j<12532;j++){
      g.fillStyle=j%2?'rgba(223,233,255,.051)':'rgba(15,18,61,.078)';
      g.fillRect((j*61.67)%w,(j*47.21)%h,1.22,2.5);
    }
    banpoInsignia(g,243,249,164);
    const print=(text,x,y,size,max)=>{
      g.font='900 '+size+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      g.fillStyle='#112853';g.fillText(text,x+4,y+6,max);
      g.fillStyle='#f8fbf8';g.fillText(text,x,y,max);
    };
    g.textAlign='center';print('서울서초경찰서  |  반포지구대',w*.5,101,66,1300);
    print('경찰',676,335,209,373);
    print('POLICE',1164,335,143,546);
  },[1,1]);

  // The wording, red coat and telephone follow the facade notes. The print
  // is a new illustration on a stretched sheet, not a photographic likeness.
  K.texture('streets-banpo-112',2048,384,(g,w,h)=>{
    const gradient=(x0,y0,x1,y1,...colours)=>{
      const f=g.createLinearGradient(x0,y0,x1,y1);
      colours.forEach((c,i)=>f.addColorStop(i/(colours.length-1),c));return f;
    };
    const fill=(colour,shape)=>{
      g.fillStyle=colour;g.beginPath();
      for(const p of shape) {
        if(p.length===6)g.bezierCurveTo(...p);
        else if(p.length===4)g.quadraticCurveTo(...p);
        else g.lineTo(...p);
      }
      g.closePath();g.fill();
    };
    const oval=(x,y,rx,ry,c,tilt=0)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,tilt,0,PI*2);g.fill();
    };
    const stroke=(c,r,...shape)=>{
      g.lineWidth=r;g.strokeStyle=c;g.beginPath();
      for(const p of shape)p.length===2?g.lineTo(...p):g.quadraticCurveTo(...p);
      g.stroke();
    };
    g.fillStyle=gradient(0,0,2048,178,'#254c93','#0c397f','#1360a2','#113c7a');
    g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++)stroke('rgba(203,234,250,.061)',1.7,[75+i*11,384],[833,335-i*9,1345+i*94,-8]);
    for(let i=0;i<3;i++){
      g.strokeStyle='rgba(178,227,247,.085)';g.lineWidth=12-i*3;
      g.beginPath();g.arc(1677,148,246+61*i,0,2*PI);g.stroke();
    }
    const print=(s,x,y,r,span,c)=>{
      g.textAlign='center';g.font='900 '+r+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      g.fillStyle='#112953';g.fillText(s,x+2,y+3,span);
      g.fillStyle=c;g.fillText(s,x,y,span);
    };
    print('잘못 건 112신고전화',713,123,98,1237,'#fffdf7');
    print('긴급출동의 발목을 잡습니다',713,227,97,1261,'#fffdf7');
    print('＊한해 840만건 (전체신고의 약 45%)',713,294,40,1139,'#ffe492');
    banpoInsignia(g,119,333,39);
    print('서울서초경찰서',282,347,32,238,'#fff9e9');
    // Separate ink shapes for the collar, shirt, shadows, hand and receiver.
    g.save();g.translate(1646,0);
    const red=gradient(-270,360,132,350,'#911e2b','#ea4b3e','#c13532','#93212b');
    const skin=gradient(-92,172,76,103,'#ecb698','#ffdfbd','#efb094');
    const hair=gradient(-73,24,31,93,'#26364d','#202434','#141d31');
    fill(red,[[-349,411],[-338,322,-303,303,-172,277],[-102,263,-76,239],[79,224],[140,260,204,272],[298,293,325,347,328,410]]);
    fill('#801f2c',[[-295,410],[-273,351,-265,344],[-275,393,-257,412]]);
    fill('#e7dfd1',[[-104,257],[83,249],[71,391],[-65,399]]);
    fill('#d6987e',[[-45,178],[64,168],[66,243],[8,307],[-59,254],[-47,225]]);
    fill('#a4655a',[[-48,210],[58,160],[52,218],[-21,268,-52,241]]);
    fill('#fbf8eb',[[-56,227],[-19,273,8,300],[-55,341],[-91,251]]);
    fill('#f5ecdf',[[65,218],[8,300],[71,335],[99,258]]);
    fill('#414962',[[8,299],[34,320],[17,343],[36,402],[-4,402],[2,344],[-13,316]]);
    fill('#832637',[[-178,269],[-87,233],[-37,397],[-136,330],[-119,299]]);
    fill('#f35541',[[-178,263],[-92,232],[-34,400],[-118,332],[-111,289]]);
    fill('#862834',[[81,224],[163,274],[127,299],[144,332],[52,394]]);
    fill('#db4635',[[81,224],[144,266],[119,299],[129,332],[47,394]]);
    oval(69,147,26,33,'#d88d7e',.33);
    fill(skin,[[-97,80],[-71,50,-28,45],[56,58,78,112],[63,172,22,213,-21,225],[-58,241,-77,218,-86,185],[-100,138,-97,80]]);
    fill('#da9881',[[-24,223],[37,196,43,160],[53,116,62,116],[67,178,16,218,-27,229],[-52,236,-64,223]]);
    fill(hair,[[-104,125],[-109,82,-120,68,-103,47],[-115,43,-119,24,-99,30],[-81,35,-41,1,1,13],[23,15,38,21,44,29],[95,13,126,88,82,133],[67,126,59,152,56,162],[42,147,46,107,27,76],[7,90,-53,85,-71,68],[-74,88,-94,77,-94,118]]);
    fill('#3b4658',[[-101,50],[-55,56,2,-3,40,36],[9,23,-29,73,-101,50]]);
    stroke('#754a43',2,[-104,60],[-77,80,-53,70]);
    for(const [x,y,a] of [[-75,126,-.14],[-7,130,.127]]){
      g.save();g.translate(x,y);g.rotate(a);
      oval(0,0,14,7,'#f6eee0');oval(-6,.2,5.4,6.9,'#312734');
      oval(-8,-2,1.7,1.53,'#fffceb');
      stroke('#302731',2.2,[-15,1],[-1,-13,16,2]);
      stroke('#412d31',5,[-17,-14],[1,-23,17,-13]);g.restore();
    }
    stroke('#c08267',2.9,[-50,128],[-51,146,-61,154],[-59,159,-48,160]);
    fill('#773936',[[-66,185],[-47,169,-22,181],[-29,192,-56,193]]);
    fill('#f8e7d8',[[-63,184],[-51,171,-24,181],[-40,180,-63,185]]);
    stroke('#b27161',2,[-54,198],[-41,201,-34,197]);
    g.save();g.translate(78,169);g.rotate(.199);
    fill('#263348',[[-16,-71],[-11,-83,23,-79],[31,-72],[32,60],[29,70,22,69],[-12,67],[-16,62]]);
    fill('#141d2f',[[-14,-74],[16,-76],[15,61],[-12,62]]);
    oval(4,-62,4.2,5.1,'#405767');g.restore();
    fill('#d98e7b',[[62,217],[80,143],[100,130],[117,156],[118,197],[139,252],[105,285],[77,240]]);
    fill(skin,[[54,174],[38,162,43,151],[47,149],[75,176],[89,163],[93,120],[103,115,109,144],[117,160,119,190],[124,215,137,239],[94,259],[69,231,60,190]]);
    for(const [i,len] of [43,59,55,39].entries()){
      g.save();g.translate(82+i*5,186-i*7);g.rotate(-.276+i*.131);
      oval(0,-len*.5,7.55,len*.514,'#c38270');
      oval(1.5,-len*.54,6.8,len*.488,'#f7c6a5');
      g.restore();
    }
    fill('#f7efdd',[[82,249],[151,219],[166,249],[99,293]]);
    fill('#d43b34',[[88,272],[163,228],[270,395],[139,411]]);
    stroke('#7b2028',3,[89,274],[144,396]);
    oval(132,294,5.6,5.6,'#7d2d32');
    g.restore();
    for(let k=0;k<17;k++){
      const x=k*131-16;
      g.fillStyle=gradient(x,0,x+74,0,'rgba(64,86,120,0)','rgba(10,20,49,.052)','rgba(245,245,236,.046)','rgba(255,255,255,0)');
      g.fillRect(x,0,74,h);
    }
    g.strokeStyle='rgba(230,229,206,.45)';g.lineWidth=1.6;g.strokeRect(9,8,w-18,h-16);
    for(let y=0;y<h;y+=3){
      g.fillStyle='rgba(255,249,225,.036)';g.fillRect(0,y,w,1);
    }
  },[1,1],{doubleSide:true});

  K.texture('streets-banpo-notices',1024,512,(g,w,h)=>{
    const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b);};
    const text=(s,x,y,r,c,cap)=>{
      g.fillStyle=c;g.textAlign='center';g.font='800 '+r+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      g.fillText(s,x,y,cap);
    };
    const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();};
    rect(0,0,w,h,'#2f665d');
    for(let i=0;i<7605;i++)
      rect(i*411.34%w,i*81.432%h,1.6,1.8,i%2?'#315f56':'#376d65');
    for(let j=0;j<3;j++){
      const k=[18,33,24][j],x=40+j*324;
      const ink=['#215383','#ba673d','#2b7c76'][j];
      g.save();g.translate(x,k);g.rotate([.013,-.012,.005][j]);
      rect(4,7,288,454,'#1e423b');rect(0,0,288,454,'#fffdf0');
      rect(0,0,288,12,ink);rect(18,86,252,3,ink);
      text(['분실물 안내','교통 안전','주민 소식'][j],144,65,36,ink,245);
      if(j===1){
        rect(17,96,254,157,'#e8e2d4');
        for(let i=0;i<9;i++)rect(27+27*i,149,17,74,'#fbfcf6');
        rect(200,111,44,99,'#2b343a');dot(222,135,14,'#de5340');dot(222,181,14,'#407c6c');
        text('횡단보도 앞 일시정지',144,287,21,ink,237);
      }else if(j===0){
        rect(18,103,252,150,'#dae8e7');rect(93,132,96,98,ink);
        rect(103,142,76,64,'#fef9de');rect(118,121,44,18,'#436979');
        dot(222,182,42,'#184370');dot(222,182,33,'#c8deeb');
        g.save();g.translate(242,208);g.rotate(-.64);rect(-7,0,14,43,'#243e5c');g.restore();
        text('유실물 통합포털',144,287,22,ink,234);
      }else{
        rect(18,99,252,36,'#dfebe5');
        text('반포동 생활 안전 안내',144,125,20,ink,229);
        for(let i=0;i<6;i++)rect(23,154+18*i,217+19*Math.sin(i*5),5,'#9b9f98');
        rect(20,275,238,3,ink);
      }
      for(let i=0;i<5;i++)rect(24,309+i*15,211+23*Math.cos(i*3+j),5,'#9ca4a5');
      banpoInsignia(g,77,414,23);text('반포지구대',177,422,19,ink,174);
      for(const x of [21,267]){dot(x,22,5.6,'#525a59');dot(x-1,20,3.1,'#d0cec1');}
      g.restore();
    }
    {
      const gloss=g.createLinearGradient(0,0,w,h);
      gloss.addColorStop(0,'rgba(215,235,239,.19)');gloss.addColorStop(.5,'rgba(241,244,232,.09)');
      gloss.addColorStop(.51,'rgba(75,121,127,.07)');gloss.addColorStop(1,'rgba(72,104,115,.16)');
      rect(0,0,w,h,gloss);
    }
  },[1,1]);

  K.texture('streets-banpo-car',512,144,(g,w,h)=>{
    g.fillStyle='#2458a4';g.fillRect(0,0,w,h);
    banpoInsignia(g,93,72,76);
    g.fillStyle='#f9f8ec';g.textAlign='center';g.font='bold 93px sans-serif';
    g.fillText('경 찰',320,107,296);
  },[1,1]);
  K.texture('streets-banpo-bonnet',512,384,(g,w,h)=>{
    banpoInsignia(g,256,154,219);
    g.textAlign='center';g.font='bold 72px sans-serif';g.fillStyle='#184c87';
    g.fillText('경   찰',256,361,324);
  },[1,1],{transparent:true});

  for(const b of K.osmBuilding(886400346)){
    const p=b.poly,L=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),D=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1]);
    const ux=(p[1][0]-p[0][0])/L,uz=(p[1][1]-p[0][1])/L,vx=-uz,vz=ux;
    // v is east/northeast, the opposite of the west outward normal.
    const P=(u,v)=>[p[0][0]+ux*u-vx*v,p[0][1]+uz*u-vz*v];
    const pos=(u,v)=>{const q=P(u,v);return {x:q[0],z:q[1]};};
    const rot=Math.atan2(vx,vz),frame=0x394b49,stone='streets-police-stone',glass={tex:'glass',color:0x557d75};
    const localBox=(u,v,y,w,h,d,mat,solid=true)=>K.box({...pos(u,v),y,w,h,d,rotY:rot,mat,solid});
    const localRect=(u0,v0,u1,v1)=>[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)];
    const localWall=(u0,v0,u1,v1,y0,y1,opts)=>{const a=P(u0,v0),c=P(u1,v1);K.wall(...a,...c,y0,y1,opts);};
    const face=(uvys,mat,normal=[vx,0,vz])=>K.quad(mat,uvys.map(([u,v,y])=>{const q=P(u,v);return [q[0],y,q[1]];}),normal);
    const bar=(a,b,r,mat)=>{ // round tubes in the police local frame
      const A=P(a[0],a[1]),B=P(b[0],b[1]),aa=[A[0],a[2],A[1]],bb=[B[0],b[2],B[1]];
      const d=bb.map((v,i)=>v-aa[i]),len=Math.hypot(...d),n=Math.abs(d[1])>len*.95?[1,0,0]:[-d[2],0,d[0]],nl=Math.hypot(...n);
      for(let i=0;i<3;i++)n[i]/=nl;const m=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]].map(v=>v/len);
      for(let j=0;j<8;j++){const q=(p,t)=>p.map((v,i)=>v+r*(n[i]*Math.cos(t)+m[i]*Math.sin(t))),t=j*PI/4,t1=(j+1)*PI/4;
        K.quad(mat,[q(aa,t),q(bb,t),q(bb,t1),q(aa,t1)],n.map((v,i)=>v*Math.cos((t+t1)/2)+m[i]*Math.sin((t+t1)/2)));}
    };
    const apron=localRect(-1,-10.6,L+1,0);
    K.slab(apron,.15,{mat:'streets-pavers',thick:.15,ceil:false});
    K.slab(p,0,{mat:{tex:'tile',color:0xd4d4c9},thick:.2});
    const stairHole=localRect(1.1,D-2.15,L-1.3,D-.55);
    K.slab(p,4.05,{mat:0xd3d3ca,under:'ceiling',thick:.22,holes:[stairHole]});
    K.slab(p,8.05,{mat:'roofgravel',under:'ceiling',thick:.23});
    // The door is a genuine 2.2 m opening through the curtain wall, with the
    // glass leaves parked to either side. Nothing spans the entrance at foot level.
    localWall(0,0,L,0,0,8.05,{mat:glass,thick:.06,openings:[{at:9.3,w:2.2,y0:0,y1:2.9}]});
    localWall(0,0,0,D,0,8.05,{mat:'streets-police-glazing',mat2:0xd9d9ce,thick:.06});
    localWall(L,0,L,D,0,8.05,{mat:stone,mat2:0xe0dfd4,thick:.2});
    localWall(0,D,L,D,0,8.05,{mat:stone,mat2:0xe0dfd4,thick:.2});
    const st0=P(1.25,D-1.35),st1=P(L-1.5,D-1.35);
    K.stairs(...st0,...st1,{w:1.45,ya:0,yb:4.05,mat:0xc5c8c1,nosing:0x747c77,rails:true});
    // 2F guard along the stair opening; the arrival end (u=L-1.3) stays open.
    localWall(1.1,D-2.15,L-1.3,D-2.15,4.05,5.1,{mat:0x8a9096,thick:.05});
    localWall(1.1,D-2.15,1.1,D-.55,4.05,5.1,{mat:0x8a9096,thick:.05});
    // Photo18/23 show a low suspended office ceiling and a partition in front
    // of the stair/service strip. Keep the upper floor and its stairs intact.
    K.slab(localRect(.18,.18,L-.18,D-2.35),2.78,{mat:0xdad9cf,under:'ceiling',thick:.08,walk:false});
    localWall(1.45,10.1,11.9,10.1,0,2.7,{mat:0xd5d5c9,mat2:0xc9cec5,thick:.12});
    localWall(9.45,8.95,9.45,10.1,0,1.4,{mat:0xa38f6a,thick:.1});
    // The apron has 8 bays before the doorway and 4 after it. The vertical
    // lines split at the opening so the glazing never crosses the threshold.
    const kick=0x2d4140,cap=0x66807e;
    const divisions=Array.from({length:9},(_,i)=>.046+i*(8.2-.046)/8);
    divisions.push(9.3,10.4);
    for(let i=1;i<=4;i++)divisions.push(10.4+(L-10.448)*i/4);
    const grids=[.178,.86,1.238,2.406,2.895,3.384,4.04,4.68,5.119,6.38,7.411,8.016];
    const pane=(a,b,y,h,d,material,reflected=true)=>{
      const pt=(u,y)=>{const [x,z]=P(u,d);return [x,y,z];};
      const uv=(u,j)=>[u/L,j/8.05];
      K.quad(material,[pt(a,y),pt(b,y),pt(b,h),pt(a,h)],[vx,0,vz],
        reflected?[uv(a,y),uv(b,y),uv(b,h),uv(a,h)]:[[0,0],[1,0],[1,1],[0,1]]);
    };
    for(const u of divisions){
      const base=u===9.3?2.894:.143;
      localBox(u,-.067,base,.054,8.047-base,.128,kick,false);
      localBox(u,-.132,base,.027,8.047-base,.007,cap,false);
    }
    for(let j=0;j<grids.length;j++){
      const y=grids[j],y1=grids[j+1],open=y<2.893;
      for(const [a,b] of open?[[0,8.2],[10.4,L]]:[[0,L]]){
        localBox((a+b)*.5,-.053,y-.022,b-a,.044,.133,frame,false);
        localBox((a+b)*.5,-.122,y+.009,b-a,.01,.01,cap,false);
      }
      if(!y1)break;
      for(let i=1;i<divisions.length;i++){
        if(open&&(i===9||i===10))continue;
        const a=divisions[i-1]+.026,b=divisions[i]-.026;
        if(j===1||j===2||j===3||j===7||j===8){
          pane(a,b,y,y1,-.079,'streets-banpo-filter',false);
        }else{
          const k=(i*11+5)%7,shade=[0xf3ffff,0xe0e7e5,0xe9f4f0,0xd3e1dd,0xf6f9ff,0xf4f8f7,0xdae5dd][k];
          pane(a,b,y,y1,-.052,{tex:'streets-banpo-panel',color:shade,gloss:.65});
        }
      }
    }

    // sr-01 / police_01: west-to-east is glass, west-leaning STONE wedge,
    // glass widening toward the roof, then stone. The former green diagonal
    // band inverted both the material allocation and the direction of slope.
    const nn=[-ux,0,-uz],roadGlass={tex:'streets-police-roadglass',gloss:.28};
    const roadFace=(v0,v1,v2,v3,y0=.7,y1=7.95,mat=roadGlass)=>{
      const pts=[[v0,y0],[v1,y0],[v2,y1],[v3,y1]];
      const xy=pts.map(([v,y])=>{const [x,z]=P(-.13,v);return [x,y,z];});
      const uv=pts.map(([v,y])=>{
        if(mat===roadGlass)return [v/D,y/8.05];
        const wedge=v0===5.5, tail=v0===11.9;
        const patch=wedge?(v+1.3*(y-.7)/7.25-5.5)/3.3:
          tail?(v-11.9)/(1.3*3):v/3.3;
        return [patch,(y-.32)/(1.28*6)];
      });
      K.quad(mat,xy,nn,uv);
    };

    roadFace(0,5.5,4.2,0);
    roadFace(5.5,8.8,7.5,4.2,.7,7.95,stone);
    roadFace(8.8,11.9,11.9,7.5);
    roadFace(11.9,D,D,11.9,.2,7.95,stone);
    roadFace(0,11.9,11.9,0,.2,.7,stone);
    roadFace(0,D,D,0,7.95,8.05,stone);
    // sr-01: actual 0.6 m stone plinth, not a dark foreground pole.
    localWall(0,0,0,5.5,.15,.75,{thick:.34,mat:stone,solid:false});
    // A slim grey corner frame and the existing dark 1.2 m glass mullions.
    bar([-.19,.04,.15],[-.19,.04,8.05],.12,0xaab1af);
    for(let v=1.2;v<5.5;v+=1.2){
      const top=Math.min(7.95,.7+(5.5-v)/1.3*7.25);
      bar([-.16,v,.7],[-.16,v,top],.035,0x2f3a3a);
    }
    for(let v=8.1;v<11.9;v+=1.2){
      const bottom=Math.max(.7,.7+(8.8-v)/1.3*7.25);
      bar([-.16,v,bottom],[-.16,v,7.95],.035,0x2f3a3a);
    }
    for(const [base,top] of [[5.5,4.2],[8.8,7.5],[11.9,11.9]])
      bar([-.16,base,.7],[-.16,top,7.95],.04,0x2f3a3a);
    for(const y of [.7,4.03,7.95]){
      const t=(y-.7)/7.25;
      bar([-.16,0,y],[-.16,5.5-1.3*t,y],.035,0x2f3a3a);
      bar([-.16,8.8-1.3*t,y],[-.16,11.9,y],.035,0x2f3a3a);
    }
    for(let y=1.6;y<7.9;y+=1.28){
      const t=(y-.7)/7.25;
      bar([-.15,5.5-1.3*t,y],[-.15,8.8-1.3*t,y],.012,0x7e8680);
      bar([-.15,11.9,y],[-.15,D,y],.012,0x7e8680);
    }
    for(const v of [6.6,7.7])bar([-.15,v,.7],[-.15,v-1.3,7.95],.012,0x7e8680);
    for(const v of [13.2,14.5])bar([-.15,v,.2],[-.15,v,7.95],.012,0x7e8680);
    // The glazing and stone returns use independent face joints. Leave the
    // asymmetric stone wedge exactly where the 2026 facade notes place it.
    for(const y of [.824,1.274,2.53,3.37,4.61,5.858,7.465]){
      const shift=(y-.7)/7.25*1.3;
      for(const [p,q] of [[.07,5.5-shift],[8.8-shift,11.9]]){
        localBox(-.156,(p+q)/2,y,.051,.033,q-p,0x344746,false);
        localBox(-.187,(p+q)/2,y+.022,.014,.012,q-p,0x647773,false);
      }
    }
    for(const x of [-.107,L+.11]){
      localBox(x,D*.5,.021,.055,.129,D,0x716f66,false);
      localBox(x,D*.5,.132,.074,.023,D,0x90968f,false);
    }
    for(const y of [3.927,7.84]){
      localBox(L+.107,D*.5,y,.06,.067,D,0x6e7672,false);
      localBox(L+.116,D*.5,y+.065,.089,.027,D,0xc0c3b9,false);
      localBox(L*.5,D+.122,y,L,.077,.051,0x6e7672,false);
    }

    // Folded roof cap, with a drip channel to the annex. The front cap
    // stays level with the base of the landmark.
    for(const x of [.022,L-.022]){
      localBox(x,D*.5,8.047,.145,.179,D+.12,0x959b96,false);
      localBox(x,D*.5,8.213,.192,.043,D+.182,0x626b69,false);
      localBox(x,D*.5,8.25,.178,.016,D+.178,0xb1b6ad,false);
    }
    for(const z of [-.03,D-.02]){
      const capH=z>0?.183:.027;
      localBox(L*.5,z,8.046,L,.002+capH,.157,0x727d77,false);
      localBox(L*.5,z,8.047+capH,L+.19,.021,.202,0x9ba49f,false);
    }
    for(const v of [.38,D-.46]){
      const x=L+.19;
      bar([x,v,.11],[x,v,7.844],.061,0x7e8a85);
      bar([x,v,7.844],[L+.042,v,8.04],.061,0x7e8a85);
      for(let j=0;j<6;j++){
        const y=.288+j*1.428;
        localBox(x-.037,v,y,.156,.056,.039,0x424b48,false);
        bar([x,v,y-.004],[x,v,y+.049],.074,0x4a5251);
      }
    }

    // Low glass annex behind the main block. The shell already existed.
    // As the function and doorway position are not visible in the available
    // photographs, the rear entrance and seating below are an interpretation.
    const annex=localRect(0,D,L,D+5),middle=L*.5;
    const rear=(x,d,y,w,h,b,c,solid=false)=>localBox(x,D+d,y,w,h,b,c,solid);
    K.slab(annex,0,{mat:'tile',thick:.18});
    K.slab(annex,3.8,{mat:'roofgravel',thick:.155,under:'ceiling'});
    const windowGlass={tex:'glass',color:0x83a79f};
    localWall(0,D+5,L,D+5,0,3.8,{mat:windowGlass,thick:.055,openings:[{at:middle,w:2.29,y0:0,y1:2.548}]});
    const cross=0x304541,trimGrey=0x65766d;
    const jambs=[.03,1.52,2.959,4.402,middle-1.145];
    for(const sign of [-1,1]){
      const lx=sign===-1?0:L;
      localWall(lx,D,lx,D+5,0,3.8,{mat:windowGlass,thick:.055});
      for(let i=0;i<4;i++){
        const z=.026+i*1.237;
        rear(lx,z,.051,.132,3.597,.062,cross);
        rear(lx+.071*sign,z,.051,.013,3.597,.032,trimGrey);
      }
      for(const x0 of jambs){
        const x=sign<0?x0:L-x0;
        rear(x,4.997,.008,.064,3.651,.133,cross);
        rear(x,5.066,.012,.031,3.622,.013,trimGrey);
      }
      for(const [y,h,mat] of [[.02,.266,stone],[.29,.045,cross],[.814,.042,cross],[1.048,.04,cross],[2.548,.068,cross],[3.342,.042,cross],[3.46,.228,0x53665e]]){
        const center=y<2.548?middle+sign*(middle+1.145)*.5:middle+sign*middle*.5;
        rear(center,4.998,y,y<2.548?middle-1.145:middle,h,.124,mat);
        rear(lx,2.509,y,.126,h,4.977,mat);
      }
      rear(lx,2.499,3.672,.223,.136,5.21,cross);
      rear(lx,2.486,3.789,.244,.038,5.268,trimGrey);
      const leaf=middle+1.728*sign;
      rear(leaf,4.858,.057,1.128,2.401,.045,windowGlass);
      for(const y of [.037,1.077,2.489])rear(leaf,4.862,y,1.143,.058,.058,trimGrey);
      for(const x of [leaf-.551,leaf+.551])rear(x,4.853,.042,.055,2.501,.082,trimGrey);
      rear(middle+1.233*sign,4.802,.904,.046,.563,.059,0xb6bcb5);
      rear(lx+sign*.056,4.622,0,.136,.092,.421,0x737d74);
    }
    rear(middle,5.054,3.672,L+.246,.136,.191,cross);
    rear(middle,5.055,3.791,L+.248,.039,.231,trimGrey);
    rear(middle,5.002,2.561,2.399,.203,.257,0x5c6b64);
    rear(middle,5.141,2.594,.316,.102,.08,cross);
    rear(middle,5.188,2.62,.135,.02,.017,0x8dc2bb);
    rear(middle,4.239,.003,2.262,.014,1.259,0x45534f);
    for(let k=0;k<46;k++)
      rear(middle-1.091+.048*k,4.239,.017,.023,.004,1.221,0x525f5a);
    K.zone({name:'반포지구대',floor:'1F',sub:'유리 별관',poly:annex,y0:0,y1:3.8,priority:8});

    // Narrow tempered-glass roof, set in steel channels.
    const brushed={tex:'metal',color:0xb4bdb8,gloss:.57};
    const soffit=0xb2bfba;
    for(const x of [7.592,11.008]){
      localBox(x,-2.259,.15,.111,2.964,.122,brushed);
      localBox(x,-2.259,.15,.186,.214,.208,0x616e6c,false);
      localBox(x,-2.259,.346,.149,.034,.174,soffit,false);
      localBox(x,-2.259,2.975,.205,.08,.211,0x495157,false);
    }
    for(const x of [7.51,8.406,9.302,10.194,11.09]){
      localBox(x,-1.263,3.036,.072,.146,2.37,brushed,false);
      localBox(x,-1.263,3.192,.068,.014,2.363,0x55665f,false);
      localBox(x,-1.263,3.207,.084,.022,2.364,brushed,false);
    }
    for(const v of [-2.394,-1.233,-.129]){
      localBox(9.3,v,3.039,3.732,.143,.092,soffit,false);
      localBox(9.3,v,3.217,3.731,.016,.051,brushed,false);
    }
    for(const x of [7.959,8.857,9.746,10.639])for(const v of [-1.816,-.681]){
      localBox(x,v,3.174,.865,.029,1.121,{tex:'glass',color:0xa9c0b6,gloss:.47},false);
    }
    for(const u of [7.667,10.933]){
      localBox(u,-1.28,2.997,.188,.046,1.578,0x546663,false);
      localBox(u,-1.28,2.98,.133,.019,1.47,{tex:'emit',color:0xf3fff9},false);
      bar([u,-2.281,3.232],[u,-.12,4.669],.016,brushed);
      localBox(u,-.143,4.573,.132,.21,.093,0x929e9a,false);
      for(const v of [-2.268,-1.472,-.317])
        localBox(u,v,3.056,.081,.093,.061,brushed,false);
    }
    // Backlight the sign itself at dusk. A single downlight reaches the near
    // vehicles without displacing either of the street's existing lamp rows.
    const letteringMap=K.T.custom('streets-banpo-sign').tex;
    const fascia=new K.THREE.MeshBasicMaterial({map:letteringMap});
    K.material('streets-banpo-lit',fascia);
    const floodPos=pos(7.567,-2.692);
    const forecourtLight=new K.THREE.PointLight(0xffefd4,0,13.468,2);
    forecourtLight.position.set(floodPos.x,3.161,floodPos.z);K.addMesh(forecourtLight);
    for(const x of [7.567,11.053]){
      localBox(x,-2.378,3.094,.061,.079,.536,0x6b766c,false);
      localBox(x,-2.578,3.084,.247,.116,.135,0x3b4849,false);
      localBox(x,-2.645,3.103,.206,.077,.017,{tex:'emit',color:0xfff7e1},false);
    }
    K.onNight?.(lit=>{
      fascia.color.setHex(lit?0xdde6ff:0xffffff);
      forecourtLight.intensity=lit?25:0;
    });

    // The crest and all lettering share a single, sheltered sign face.
    localBox(9.3,-2.392,3.25,3.829,1.153,.172,0x68797a,false);
    localBox(9.3,-2.487,3.277,3.769,1.094,.037,0x143169,false);
    const signPlane=(v)=>[[7.435,v,3.29],[11.165,v,3.29],[11.165,v,4.366],[7.435,v,4.366]];
    face(signPlane(-2.514),'streets-banpo-lit');
    for(const y of [3.245,4.385]){
      localBox(9.3,-2.398,y,3.865,.032,.302,brushed,false);
      localBox(9.3,-2.519,y-.012,3.848,.014,.061,0x3f4c4c,false);
    }
    for(const x of [7.399,11.201]){
      localBox(x,-2.445,3.269,.041,1.116,.157,brushed,false);
      for(const y of [3.364,4.286])
        bar([x,-2.51,y],[x,-2.537,y],.013,0x3c4d4e);
    }

    // Sample the same continuous print across folds. The outer edges match
    // the clamps on the poles and the knots at the four banner corners.
    const cloth=(material,cols,rows,point)=>{
      const uvPoint=(s,t)=>{
        const [u,v,y]=point(s,t),[x,z]=P(u,v);
        return [x,y,z];
      };
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const u=i/cols,v=j/rows,w=(i+1)/cols,h=(j+1)/rows;
        const uv=[[u,v],[w,v],[w,h],[u,h]],pts=uv.map(([s,t])=>uvPoint(s,t));
        const [a,b,c]=pts;
        const [x,y,z]=b.map((p,k)=>p-a[k]),[X,Y,Z]=c.map((p,k)=>p-b[k]);
        const norm=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],len=Math.hypot(...norm);
        K.quad(material,pts,norm.map(n=>n/len),uv);
      }
    };

    const hanging=(s,t)=>{
      const x=.469+(L-.938)*s;
      const y=5.22+t*2.409-.153*Math.sin(s*PI)-.009*Math.sin(s*PI*16);
      const v=-.209-(.076+.034*Math.sin(s*PI*25+t*.54))*Math.sin(t*PI);
      return [x,v,y];
    };
    cloth('streets-banpo-112',64,6,hanging);
    for(let i=0;i<=8;i++)for(const t of [0,1]){
      const [x,v,y]=hanging(i/8,t);
      const sign=t?1:-1;
      bar([x,v-.006,y-.039*sign],[x,v-.008,y+.024*sign],.019,brushed);
      const to=[x+(i===0?-.361:i===8?.36:0),-.118,y+sign*.202];
      bar([x,v-.024,y-.014*sign],to,.008,0xb2b1a4);
      localBox(to[0],to[1],to[2]-.036,.059,.073,.097,brushed,false);
    }
    // Slide the panels behind the adjacent fixed glass. The 2.2 m clear
    // opening is also used by the collision wall.
    for(const side of [-1,1]){
      const a=9.3+side*1.666;
      localBox(9.3+1.132*side,-.057,.153,.061,2.731,.156,0xc4d0c9,false);
      localBox(a,.103,.171,1.064,2.611,.025,glass,false);
      for(const du of [-.532,.532])localBox(a+du,.103,.171,.036,2.611,.044,0xaab6b2,false);
      for(const y of [.171,1.121,2.74])localBox(a,.103,y,1.066,.048,.054,0x919e98,false);
      const u=a-side*.422;
      bar([u,.061,.921],[u,.061,1.441],.017,0xd1d6d2);
      for(const y of [.921,1.441])bar([u,.061,y],[u,.113,y],.019,0x849992);
    }
    localBox(9.3,.071,2.762,4.514,.151,.13,0x81928e,false);
    localBox(9.3,-.043,2.788,.359,.081,.137,0x19272c,false);
    localBox(9.3,-.024,.137,2.205,.017,.089,0x889491,false);

    localBox(7.89,-.164,1.686,.435,.539,.091,brushed,false);
    localBox(7.89,-.211,1.712,.398,.493,.028,0xc4ac62,false);
    localBox(7.89,-.226,1.721,.384,.468,.021,0x295883,false);
    K.sign(['2019','우수 지구대'],{...pos(7.89,-.242),y:1.96,w:.34,h:.275,rotY:rot,bg:null,fg:'#fff3bc',pxPerM:519});
    for(const u of [7.729,8.05])for(const y of [1.746,2.163])
      bar([u,-.233,y],[u,-.246,y],.009,0xd4c478);
    K.tree(...[pos(12.4,-1.4).x,pos(12.4,-1.4).z],{y:.15,h:3.0,kind:'pine'});
    K.person(pos(11.65,-4.125).x,.15,pos(11.65,-4.125).z,{h:1.735,rotY:rot+PI-.693,shirt:0x29465a,pants:0x202e38});
    localBox(9.3,-.434,.15,2.17,.011,.786,0x464e4c,false);
    for(let i=0;i<3;i++){
      const u=11.505+i*.906,d=-.866,q=pos(u,d);
      const top=i===1?6.542:5.764,length=i===1?1.074:.93;
      const pole=(y,r,h,mat,solid=false)=>K.cyl({...q,y,r,h,seg:12,mat,solid});
      pole(.15,.134,.195,0x787f79,true);
      pole(.345,.093,.061,brushed);
      pole(.406,.036,top-.277,brushed);
      for(const [j,r] of [.029,.043,.049,.042,.029,.016].entries())
        pole(top+.123+j*.018,r,.018,0xdaa854);
      for(const y of [top,top-length*2/3]){
        pole(y-.019,.047,.039,0x7c827b);
        bar([u,d,y],[u+.068,d,y],.009,brushed);
      }
      bar([u-.049,d,.687],[u-.042,d,top+.08],.006,0x9a978e);
      bar([u-.087,d,1.018],[u-.079,d,1.164],.011,brushed);
      bar([u-.079,d,1.09],[u,d,1.09],.013,brushed);
      cloth(i===1?'streets-police-taegeukgi':'streets-banpo-standards',21,6,(s,t)=>{
        const a=2*PI*(1.362*s-.112*t)+i*.75;
        const x=u+.06+length*s*(.714+.089*t)+.052*s*Math.sin(a);
        const v=d-s*.42-.067*Math.sin(PI*s)*Math.sin(a*1.2)-.052*s*Math.sin(a);
        const y=top-(1-t)*length*2/3-s*(.25+.114*s)+.048*s*Math.sin(1.4*a);
        return [x,v,y];
      });
    }

    // Forecourt boundary and parking remain fully inside the service-road curb.
    for(let u=0;u<=L;u+=1.8){
      if(u>7.5&&u<11)continue;
      const q=pos(u,-10.1);K.cyl({...q,y:.15,r:.09,h:.73,seg:8,mat:0x323a39});
      K.cyl({...q,y:.64,r:.095,h:.12,seg:8,mat:0xe8be35,solid:false});
    }
    // police_01: low yellow/black steel hoops, not just upright bollards.
    // Their separated spans leave the forecourt entrances and sidewalk open.
    for(const v of [1.0,4.0,7.0,10.0,13.0]){
      const pts=[[-2.2,v-.65,.15],[-2.2,v-.65,.68],[-2.2,v-.54,.82],[-2.2,v+.54,.82],[-2.2,v+.65,.68],[-2.2,v+.65,.15]];
      for(let i=1;i<pts.length;i++)bar(pts[i-1],pts[i],.052,i%2?0x2a302e:0xd9c45d);
      bar([-2.2,v-.65,.43],[-2.2,v-.65,.57],.054,0xd9c45d);bar([-2.2,v+.65,.43],[-2.2,v+.65,.57],.054,0xd9c45d);
    }
    for(let u=1;u<7;u+=2){
      const a=P(u,-3),c=P(u,-4.241);K.wall(...a,...c,.78,.83,{mat:0x9ba9a6,thick:.05,solid:false});
      for(const v of [-3,-4.241])K.cyl({...pos(u,v),y:.15,r:.035,h:.68,mat:0x9ba9a6,seg:6});
    }
    // Keep the fleet's baked mesh immutable. Split only this vehicle's rear
    // polygons at the gasket, then raise the extracted window and door about
    // their shared hinge. The motion starts from the actual tail profile.
    const hingeY=1.347,hingeZ=-1.531,openAngle=1.454;
    const liftgate=(at,normal=false)=>{
      const y=normal?0:hingeY,z=normal?0:hingeZ;
      const C=Math.cos(openAngle),S=Math.sin(openAngle);
      return [at[0],y+C*(at[1]-y)-S*(at[2]-z),z+C*(at[2]-z)+S*(at[1]-y)];
    };
    const patrolShape=(q,angle,wheels,tilt)=>{
      const T=K.THREE;
      const body=carGeometries(T,'hatch',1);
      const xyz=[],normals=[],colour=[],colors=new T.Color();
      const push=(vertices,raise)=>{
        for(let n=1;n<vertices.length-1;n++)for(const a of [vertices[0],vertices[n],vertices[n+1]]){
          const v=raise?liftgate(a):a;
          const normal=raise?liftgate(a.slice(3,6),true):a.slice(3,6);
          xyz.push(v[0],v[1],v[2]);normals.push(...normal);colour.push(a[6],a[7],a[8]);
        }
      };
      const planes=[v=>-1.469-v[2],v=>v[1]-.496,v=>hingeY-v[1],v=>.522-v[0],v=>.522+v[0]];
      const split=(tri)=>{
        let moving=tri;
        for(const distance of planes){
          if(moving.every(v=>distance(v)<0)){push(moving,false);return;}
          if(moving.every(v=>distance(v)>=0))continue;
          const same=[],lifted=[];
          for(let i=0;i<moving.length;i++){
            const a=moving[i],b=moving[(i+1)%moving.length];
            const A=distance(a),B=distance(b);
            (A>=0?lifted:same).push(a);
            if((A>=0)!==(B>=0)){
              const intersection=a.map((v,j)=>v+(b[j]-v)*A/(A-B));
              same.push(intersection);lifted.push(intersection);
            }
          }
          if(same.length>=3)push(same,false);
          if(lifted.length<3)return;
          moving=lifted;
        }
        push(moving,true);
      };
      const make=(g,paint,j=-1)=>{
        const pos=g.attributes.position.array,dir=g.attributes.normal.array,col=g.attributes.color.array;
        const mat=g.attributes.aMat.array,idx=g.index.array;
        const across=j%2?1:-1,dx=.7575*across,dz=j<2?-1.31:1.31;
        const wheelDatum=j>=0?wheels[j]-wheels.height-new T.Vector3(dx,0,dz).applyAxisAngle(new T.Vector3(0,1,0),angle).applyQuaternion(tilt).y:0;
        const vertices=Array.from({length:pos.length/3},(_,i)=>{
          let k=i*3;
          const v=[pos[k],pos[k+1],pos[k+2],dir[k],dir[k+1],dir[k+2]];
          const c=colors.setRGB(col[k],col[k+1],col[k+2]);
          if(j>=0){
            v[0]=across*v[0]+dx;v[2]=across*v[2]+dz;v[1]+=wheelDatum-.008;
            v[3]*=across;v[5]*=across;
          }else if(paint)c.multiplyScalar(.925);
          else if(mat[i*4+3]===-1){
            const sky=Math.max(0,Math.min(1,(v[1]-.93)*2.36));
            const reflect=.64+.13*Math.sin(v[0]*8+v[2]*10.43)+.63*sky*sky;
            c.setHex(0x364858).multiplyScalar(reflect);
          }
          else if(mat[i*4+2]===2)c.setHex(0xab2834);
          v.push(c.r,c.g,c.b);return v;
        });
        for(let i=0;i<idx.length;i+=3){
          const tri=[vertices[idx[i]],vertices[idx[i+1]],vertices[idx[i+2]]];
          if(j<0&&tri.some(v=>v[2]<-1.469&&v[1]>.481))split(tri);
          else push(tri,false);
        }
      };
      make(body.paint,true);make(body.trim,false);
      for(let i=0;i<4;i++)make(body.wheel,false,i);
      const shape=new T.BufferGeometry();
      for(const [key,arr] of [['position',xyz],['normal',normals],['color',colour]])
        shape.setAttribute(key,new T.Float32BufferAttribute(arr,3));
      shape.computeBoundingBox();shape.computeBoundingSphere();
      const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:31,specular:0x27292c});
      material.defines={BANPO_RIGID:1};
      const mesh=new T.Mesh(shape,material);
      mesh.position.set(q.x,wheels.height,q.z);
      mesh.rotation.y=angle;mesh.quaternion.premultiply(tilt);
      mesh.name='반포지구대 · 견학 순찰차';
      return K.addMesh(mesh);
    };

    for(const u of [2.5,6]){
      const hatch=u===6;
      const centre=-7.2,q=pos(u,centre),a=rot+PI;
      const panel=(x,z,y,w,h,d,mat)=>localBox(u-x,centre+z,.15+y,w,h,d,mat,false);
      const tube=(p,q,r,mat)=>bar([u-p[0],centre+p[2],.15+p[1]],[u-q[0],centre+q[2],.15+q[1]],r,mat);
      const vertex=([x,y,z])=>{
        const [px,pz]=P(u-x,centre+z);return [px,y+.15,pz];
      };
      const normal=([x,y,z])=>[-ux*x-vx*z,y,-uz*x-vz*z];
      const faceCar=(points,n,c,uv)=>K.quad(c,points.map(vertex),normal(n),uv);
      const steel=0x888d8c,rubber=0x192125;
      const trim=()=>{
        // The two bonnets have different cambers and windscreen setbacks.
        const heights=hatch?[1.007,.989,.962,.92,.861]:[1.017,1.004,.987,.96,.918];
        for(let i=0;i<4;i++)for(let j=0;j<6;j++){
          const corner=(s,t)=>{
            const x=(s-3)*.13;
            return [x,heights[t]+.0052-.041*x*x,1.205+.185*t];
          };
          const uv=(s,t)=>[s/6,1-t/4];
          const ij=[[j,i+1],[j+1,i+1],[j+1,i],[j,i]];
          faceCar(ij.map(q=>corner(...q)),[0,1,.146],'streets-banpo-bonnet',ij.map(q=>uv(...q)));
        }

        // The roof bar has feet on either side of the crown, not an opaque
        // strip through the glazing. The two coloured lenses stay unlit.
        const h=hatch?1.47:1.45;
        for(const side of [-1,1]){
          panel(.466*side,-.237,h-.063,.122,.096,.226,rubber);
          panel(.466*side,-.237,h+.014,.127,.042,.216,steel);
        }
        panel(0,-.237,h+.048,1.31,.03,.291,0x515d60);
        panel(0,-.237,h+.078,.358,.081,.28,0xd8dfde);
        panel(0,-.237,h+.159,1.281,.015,.286,steel);
        for(const sign of [-1,1]){
          panel(.41*sign,-.237,h+.078,.461,.078,.286,sign<0?0xa52227:0x265da2);
          for(let k=0;k<9;k++)for(const z of [-.385,-.089]){
            const x=(.209+.05*k)*sign;
            panel(x,z,h+.099,.038,.036,.009,sign<0?0xeb5544:0x5196d3);
          }
          for(let j=-3;j<=3;j++)panel(j*.04,-.237+sign*.144,h+.103,.016,.028,.012,rubber);
        }
        // Leave the arched areas and both tyre treads completely clear.
        for(const sign of [-1,1]){
          const width=hatch?.898:.918;
          const spans=[[-.818,-.344],[-.344,.036],[.036,.412],[.412,.821]];
          for(const [z0,z1] of spans){
            for(const [lo,hi,x0,x1,mat] of [
              [.381,.405,width+.012,width+.013,0x183550],
              [.405,.499,width+.013,width+.012,0xedcc36],
              [.499,.622,width+.012,width+.009,0x2458a4],
              [.622,.793,width+.009,width-.006,0x2458a4],
              [.793,.851,width-.006,width-.014,0x2458a4],
            ]){
              faceCar([[sign*x0,lo,z0],[sign*x0,lo,z1],[sign*x1,hi,z1],[sign*x1,hi,z0]],
                [sign,.067,0],mat);
            }
          }
          const x=sign*(width+.013);
          const skin=[[x,.552,-.423],[x,.552,.423],[x-sign*.013,.785,.423],[x-sign*.013,.785,-.423]];
          faceCar(skin,[sign,.05,0],'streets-banpo-car',sign>0?[[1,0],[0,0],[0,1],[1,1]]:undefined);
          for(const z of [-.644,.486]){
            panel(sign*(width-.009),z,.862,.048,.03,.179,0xbec1bd);
            panel(sign*(width+.011),z,.854,.006,.013,.155,rubber);
          }
        }
      };
      if(hatch)K.withParkedVehicle(q.x,.15,q.z,a,.7575,1.31,0,(_wheel,wheels,tilt)=>{
        const car={...q,y:.15,rotY:a,kind:'hatch',color:0xf1f2ec};
        const pose=K.parkedModel(car,kept=>{
          const hull=localRect(u-.901,centre-2.18,u+.901,centre+2.355);
          K.phys.addPolyWalls(hull,.15,1.62,.02,'streets');
          K.phys.addSurface(hull,1.62,{});
          if(!kept)return;
          trim();
          // Boot lining
          const felt=0x393e40,piping=0x2b3336,black=0x171d21;
          // Carpeting returns around the wheel wells and under the bench.
          panel(0,-1.024,.308,1.481,.162,2.01,black);
          panel(0,-1.399,.39,1.155,.102,1.31,0x272d2f);
          panel(0,-1.36,.491,1.063,.021,1.331,felt);
          for(let i=-12;i<=12;i++)panel(i*.04,-1.383,.512,.009,.004,1.235,0x42494b);
          panel(0,-2.073,.473,1.091,.072,.172,rubber);
          panel(0,-2.073,.543,1.052,.013,.089,0x595d5b);
          panel(0,-2.089,.556,.126,.009,.074,black);
          tube([-.036,.574,-2.114],[.036,.574,-2.114],.009,steel);
          // Rear bench with centre section, head restraints and parcel shelf.
          panel(0,-.641,.449,1.382,.533,.205,0x252a2b);
          panel(0,-.65,.931,1.33,.059,.371,black);
          panel(0,-.371,.948,1.311,.039,.303,0x484e50);
          for(const sign of [-1,1]){
            panel(sign*.228,-.761,.521,.439,.409,.067,0x303739);
            panel(sign*.353,-.797,.623,.093,.166,.013,0x1f292a);
            panel(sign*.353,-.804,.701,.083,.034,.012,piping);
            for(const d of [-.072,.072])panel(sign*.36+d,-.602,.957,.013,.119,.013,steel);
            panel(sign*.36,-.592,1.028,.284,.169,.127,0x22282a);
            panel(sign*.36,-.611,1.178,.245,.035,.091,0x293032);
            panel(sign*.592,-1.261,.441,.175,.357,.917,black);
            panel(sign*.589,-1.264,.742,.174,.075,.677,0x282e2e);
          }
          // Cut edge of the hatch, trunk reveal, hinges and paired lift stays.
          const edge=[[.498,-2.095],[.723,-2.095],[.902,-2.084],[.992,-2.031],[1.099,-1.871],[1.24,-1.688],[1.347,-1.53]];
          for(const sign of [-1,1]){
            const jamb=edge.map(([y,z])=>[.522*sign,y,z]);
            for(let i=1;i<jamb.length;i++){
              const a=jamb[i-1],b=jamb[i],A=liftgate(a),B=liftgate(b);
              tube(a,b,.021,0x1f2526);
              tube(A,B,.019,0x1e2628);
              const x=.494*sign;
              faceCar([a,b,[x,b[1],b[2]+.087],[x,a[1],a[2]+.087]],[-sign,0,0],0x272f32);
              const fold=([u,y,z])=>[u-sign*.032,y-.029,z+.007];
              faceCar([A,B,fold(B),fold(A)],[-sign,0,0],0x333d3e);
            }
            panel(.34*sign,-1.521,1.31,.087,.069,.112,0x222a2c);
            const A=[.483*sign,.876,-2.022],B=liftgate([.487*sign,1.031,-1.955]);
            tube(A,B,.011,0xa7ada9);
            tube(A,A.map((v,k)=>v+(B[k]-v)*.524),.024,0x181e21);
            tube([sign*.531,A[1],A[2]],A,.019,0x383d3d);
            tube([sign*.514,B[1],B[2]],B,.022,rubber);
            panel(.533*sign,-1.329,.811,.04,.14,.952,piping);
            panel(.572*sign,-1.298,.941,.125,.037,1.255,0x34393a);
          }
          const across=(y,z,r,c)=>tube(liftgate([-.519,y,z]),liftgate([.519,y,z]),r,c);
          across(.511,-2.125,.027,rubber);across(.996,-2.021,.027,piping);
          tube([-.524,1.339,-1.529],[.524,1.339,-1.529],.024,0x292e30);
          const cover=(w,A,B,c)=>{
            const pts=[[-w,...A],[w,...A],[w,...B],[-w,...B]].map(v=>liftgate(v));
            faceCar(pts,[0,-1,.14],c);
          };
          cover(.505,[.51,-2.098],[.704,-2.05],0x292f30);
          cover(.505,[.704,-2.05],[.903,-2.003],0x303638);
          cover(.505,[.903,-2.003],[.994,-2.024],0x393f40);
          for(const x of [-.135,.135])tube(liftgate([x,.637,-2.059]),liftgate([x,.624,-1.977]),.019,rubber);
          tube(liftgate([-.135,.624,-1.977]),liftgate([.135,.624,-1.977]),.017,rubber);
          // Rear defroster wires printed on the inside of the glass.
          for(let i=3;i<14;i++){
            const k=i/16;
            across(1.012+.331*k,-1.972+.468*k,.0017,0x554638);
          }
          // Compact medical case, folded warning triangle and safety vests.
          const caseAt=(x,z,w,d,h,c,edge)=>{
            panel(x,z,.516,w,h,d,c);
            panel(x,z,.515,w+.002,.026,d+.003,edge);
            panel(x,z,.498+h,w+.007,.037,d+.009,edge);
            for(const side of [-1,1]){
              panel(x+side*w*.303,z-d/2-.013,.466+h,.043,.067,.029,0xaab2af);
              tube([x+.083*side,.535+h,z],[x+.083*side,.578+h,z],.012,rubber);
            }
            tube([x-.083,.578+h,z],[x+.083,.578+h,z],.012,rubber);
          };
          caseAt(-.234,-1.401,.415,.398,.282,0xae4335,0x742928);
          for(const i of [0,1])
            panel(-.234,-1.606,.656-(i?.061:.016),i?.032:.125,i?.122:.032,.012,0xf5eee5);
          caseAt(.238,-1.117,.403,.444,.21,0x496276,0x293f50);
          panel(.191,-1.447,.516,.485,.08,.146,0xba4333);
          for(const y of [.523,.569])panel(.191,-1.521,y,.461,.012,.007,0xe8a978);
          for(let i=0;i<3;i++){
            const x=.216+i*.014,z=-1.753-i*.011,y=.516+i*.048;
            panel(x,z,y,.377,.046,.279,0xe7bd2e);
            panel(x,z-.143,y+.009,.38,.019,.012,0xdde0c5);
            for(const d of [-1,1])panel(x+d*.108,z,y+.046,.043,.003,.282,0xdfdfc8);
          }
          for(const sign of [-1,1]){
            panel(.449*sign,-1.674,.548,.028,.034,.148,rubber);
            tube([.448*sign,.589,-1.748],[.448*sign,.589,-1.603],.01,steel);
          }

          return patrolShape(q,a,wheels,tilt);
        });
        if(pose){pose.wheels=wheels;pose.tilt=tilt;}
      });
      else K.vehicle({...q,y:.15,rotY:a,kind:'car',body:'car',color:0xf1f2ec,decorate:trim});
      const a0=P(u-1.35,-9.8),a1=P(u-1.35,-4.5);
      K.wall(...a0,...a1,.155,.16,{thick:.1,mat:0xe1e2d5,solid:false});
    }
    const pineFrame=0x315b55;
    for(const x of [11.672,13.828]){
      localBox(x,-3,.15,.137,1.93,.129,pineFrame);
      localBox(x,-3,.15,.263,.198,.379,0x92968d);
      localBox(x,-3,.342,.223,.043,.284,0x636f67,false);
      localBox(x,-3.066,.405,.03,.296,.005,0x779588,false);
    }
    localBox(12.75,-3,.646,2.406,1.455,.167,pineFrame);
    localBox(12.75,-3.083,.702,2.235,1.10,.041,brushed,false);
    face([[11.661,-3.111,.732],[13.839,-3.111,.732],[13.839,-3.111,1.783],[11.661,-3.111,1.783]],'streets-banpo-notices');
    for(const x of [11.631,12.386,13.115,13.861]){
      localBox(x,-3.119,.692,.024,1.135,.052,brushed,false);
      localBox(x,-3.143,1.178,.029,.135,.04,0x525955,false);
    }
    for(const y of [.65,1.817,2.081])localBox(12.75,-3.012,y,2.518,.052,.397,pineFrame,false);
    localBox(12.75,-3.014,2.124,2.546,.026,.443,0x67867d,false);
    localBox(12.75,-3.107,1.868,2.379,.202,.03,0xe6e3d2,false);
    K.sign('게   시   판',{...pos(12.75,-3.13),y:1.965,w:.811,h:.164,rotY:rot,bg:null,fg:'#284c42',pxPerM:362});

    // Eight young visitors on the vehicle side of the main door axis.
    // The clear strip through the apron continues out between the bollards.
    const schoolVisit=[
      [7.522,-9.206,1.105],[8.161,-9.147,1.161],
      [7.416,-8.499,1.078],[8.184,-8.412,1.196],
      [7.58,-7.828,1.136],[8.231,-7.654,1.091],
      [7.462,-7.074,1.162],[8.027,-6.79,1.149]
    ];
    for(const [i,[u,v,h]] of schoolVisit.entries()){
      const q=pos(u,v),look=pos(i%3?6.137:7.605,i%3?-8.162:-5.566);
      K.person(q.x,.15,q.z,{rotY:Math.atan2(look.x-q.x,look.z-q.z),h,
        shirt:[0x9dd7c8,0xc7e8de,0xa8d0c5,0xa2c7b9][i%4],pants:i%2?0x596568:0xd4c1aa});
    }
    const visitingOfficer=pos(7.605,-5.566);
    K.person(visitingOfficer.x,.15,visitingOfficer.z,{h:1.763,rotY:rot+.127,shirt:0x2c4e61,pants:0x25313c});
    // The rooftop runner is a flat two-sided landmark. The layers are all
    // cut in the same local drawing units and overlap through the core.
    const silhouette=(path,colour,depth)=>{
      const poly=path.map(([u,y])=>[4.5+(u-4.5)*.6,8.1+(y-7.9)*.6]);
      const points=poly.map(([u,y])=>new K.THREE.Vector2(u,y));
      const winding=K.THREE.ShapeUtils.isClockWise(points)?-1:1;
      const triangles=K.THREE.ShapeUtils.triangulateShape(points,[]);
      for(const [v,normal] of [[-depth,[vx,0,vz]],[depth,[-vx,0,-vz]]]){
        for(const [a,b,c] of triangles)
          face([a,b,c,c].map(k=>[poly[k][0],v,poly[k][1]]),colour,normal);
      }
      for(let i=0;i<poly.length;i++){
        const [u,y]=poly[i],[x,h]=poly[(i+1)%poly.length];
        const len=Math.hypot(h-y,x-u);
        const n=winding*(h-y)/len,m=winding*(u-x)/len;
        face([[u,-depth,y],[x,-depth,h],[x,depth,h],[u,depth,y]],colour,[ux*n,m,uz*n]);
      }
    };
    {
      const cut=silhouette,navy=0x1c3449,shadow=0x142434,skin=0xcb9974,
        blue=0x285878,cuff=0x386987,dress=0x232f40,leather=0x1e2427;
      const disc=(x,y,w,h,c,d)=>{
        const a=[];
        for(let i=0;i<16;i++)a.push([x+w*Math.cos(i*PI/8),y+h*Math.sin(i*PI/8)]);
        cut(a,c,d);
      };
      // Trailing sleeve, fingers, trouser leg and lifted heel.
      cut([[3.88,10.31],[3.59,10.46],[3.07,10.62],[2.92,10.65],[2.76,10.6],[2.09,10.21],[1.52,9.761],
        [1.69,9.49],[2.41,9.927],[2.93,10.142],[3.577,9.78],[3.86,9.92]],0x234b67,.072);
      cut([[1.46,9.772],[1.561,9.826],[1.793,9.526],[1.664,9.449]],navy,.093);
      cut([[1.536,9.739],[1.386,9.689],[1.204,9.608],[1.118,9.372],[1.137,9.293],[1.227,9.405],
        [1.223,9.244],[1.299,9.231],[1.377,9.404],[1.503,9.472],[1.499,9.344],[1.577,9.396],[1.641,9.526]],skin,.08);
      cut([[4.091,9.659],[4.8,9.476],[4.676,9.074],[4.459,8.877],[3.717,8.571],[3.086,8.302],
        [2.153,8.024],[2.001,8.321],[2.999,8.79],[3.355,8.97],[3.633,9.292]],dress,.092);
      cut([[1.185,8.21],[1.792,8.211],[2.108,8.356],[2.317,8.088],[2.198,7.953],[1.973,7.913],
        [1.37,7.984],[1.185,8.044],[1.128,8.123]],leather,.118);
      cut([[1.185,8.063],[1.895,7.973],[2.238,8.034],[2.198,7.942],[1.942,7.891],[1.293,7.986]],shadow,.129);
      // Jacket, neck and radio belt.
      cut([[3.294,9.229],[3.349,9.6],[3.558,10.192],[3.83,10.479],[4.606,10.823],[4.854,10.854],
        [5.274,10.728],[5.552,10.485],[5.261,9.805],[4.56,9.218],[3.902,9.067]],blue,.128);
      cut([[3.322,9.478],[3.793,9.625],[4.414,9.785],[4.874,10.205],[4.565,9.533],[3.535,9.206]],0x1e4a68,.131);
      cut([[3.336,9.397],[3.783,9.188],[4.398,9.089],[4.504,9.264],[3.934,9.355],[3.387,9.547]],leather,.149);
      cut([[3.633,9.477],[3.881,9.439],[3.918,9.071],[3.536,9.112]],0x111d25,.156);
      cut([[4.882,10.802],[5.098,11.109],[5.542,10.737],[5.31,10.439]],skin,.132);
      cut([[4.568,10.723],[4.859,10.948],[5.446,10.589],[5.319,10.281]],navy,.144);
      cut([[4.308,10.513],[4.607,10.734],[4.853,10.684],[4.622,10.406]],cuff,.159);
      // Bent knee and planted shoe. The front knee overlaps the waist.
      cut([[4.177,9.292],[4.872,9.786],[5.336,9.897],[5.644,9.832],[5.804,9.646],[5.839,9.405],
        [5.62,8.467],[5.696,8.26],[5.105,8.196],[5.037,8.455],[5.094,9.133],[4.468,8.963],[4.199,9.021]],0x25384a,.161);
      cut([[5.375,9.762],[5.598,9.696],[5.704,9.48],[5.548,8.645],[5.459,9.245],[5.152,9.481]],0x2f4557,.164);
      cut([[5.062,8.399],[5.676,8.468],[5.837,8.264],[6.342,8.213],[6.604,8.139],[6.687,8.058],
        [6.652,7.972],[5.237,7.971],[5.032,8.074]],leather,.16);
      cut([[5.112,8.014],[6.658,8.045],[6.652,7.916],[5.18,7.916]],0x111921,.168);
      cut([[5.703,8.392],[5.996,8.247],[6.105,8.168],[5.897,8.198]],0x424446,.172);
      // Reaching hand, epaulette and sleeve patch.
      cut([[4.701,10.332],[4.938,10.507],[5.224,10.427],[5.94,10.002],[6.2,9.921],
        [7.591,9.792],[7.692,9.365],[6.048,9.472],[5.828,9.528],[4.958,9.784],[4.721,9.966]],0x2e6184,.172);
      cut([[6.013,9.964],[6.96,9.806],[7.419,9.81],[7.446,9.738],[6.423,9.82]],cuff,.174);
      cut([[7.395,9.819],[7.64,9.816],[7.757,9.354],[7.493,9.35]],navy,.181);
      cut([[7.616,9.714],[7.799,9.829],[8.043,10.08],[8.133,10.077],[8.151,10.022],[8.039,9.824],
        [8.226,9.857],[8.369,9.838],[8.384,9.792],[8.116,9.743],[8.394,9.75],[8.406,9.68],
        [8.166,9.637],[8.343,9.637],[8.362,9.568],[8.156,9.529],[8.235,9.47],
        [8.125,9.426],[7.747,9.442]],skin,.176);
      cut([[4.868,10.366],[5.209,10.366],[5.286,10.176],[5.086,9.983],[4.89,10.153]],navy,.178);
      cut([[4.934,10.286],[5.062,10.255],[5.175,10.287],[5.079,10.133]],0xe3cb87,.182);
      // Cap brim, sideburn and the short profile on both sides.
      cut([[5.088,11.284],[5.818,11.29],[5.862,11.079],[5.951,10.998],[6.011,10.914],[5.884,10.897],
        [5.806,10.673],[5.708,10.607],[5.519,10.619],[5.207,10.836],[5.103,11.047]],0xd6a682,.145);
      cut([[5.008,11.319],[5.427,11.295],[5.366,10.982],[5.272,10.88],[5.073,10.969]],0x2a2724,.157);
      disc(5.393,10.989,.092,.106,skin,.163);
      disc(5.742,11.069,.023,.032,leather,.166);
      cut([[5.72,10.819],[5.872,10.81],[5.835,10.771],[5.743,10.779]],0x995845,.166);
      cut([[5.008,11.233],[4.879,11.491],[4.923,11.548],[5.577,11.65],[5.904,11.611],[5.981,11.526],
        [5.954,11.257],[5.735,11.179],[5.29,11.194]],navy,.176);
      cut([[5.001,11.267],[5.934,11.357],[6.239,11.313],[6.294,11.233],[5.945,11.212],[5.471,11.195],
        [5.052,11.148]],shadow,.186);
      cut([[5.023,11.314],[5.975,11.4],[5.956,11.366],[5.043,11.282]],0x76838a,.182);
      cut([[5.536,11.523],[5.643,11.472],[5.755,11.53],[5.693,11.386],[5.624,11.352]],0xf2cc76,.187);
      // Steel mounting shoe fixed to the parapet.
      localBox(4.631,.001,8.035,3.166,.075,.466,0x45545a,false);
      for(const u of [3.163,4.902,5.69]){
        localBox(u,.001,8.089,.259,.031,.408,0x566366,false);
        for(const v of [-.176,.176])
          K.cyl({...pos(u,v),y:8.106,r:.022,h:.037,seg:6,mat:brushed,solid:false});
      }
    }

    K.zone({name:'반포지구대',floor:'1F',sub:'민원 안내',poly:p,y0:0,y1:4.05,priority:8});
    K.zone({name:'반포지구대',floor:'2F',sub:'업무 공간',poly:p,y0:4.05,y1:8.05,priority:8});
    // The upper floor has no public room plan. Use a walkable, non-specific
    // office layout with a meeting room, desks and a staff break area.
    const inkBlue=0x203949,oak='streets-banpo-ash',felt='streets-banpo-carpet';
    const chalk=0xe2e4dd,zinc=0x849397,graphite=0x303a40,rail=0x435056,slate=0x354b58;
    const metal={tex:'metal',color:0x879397,gloss:.49};
    const inside=(u,v,h,w,y,d,color,solid=false)=>localBox(u,v,4.05+h,w,y,d,color,solid);
    const plate=(name,u,v,y,w,h,angle=rot,bg='#334756',fg='#f3f3e9')=>
      K.sign(name,{...pos(u,v),rotY:angle,y:4.05+y,w,h,bg,fg,bold:true,pxPerM:210});
    const shade=(a,d,y,w,l)=>{
      const pts=localRect(a-w*.5,d-l*.5,a+w*.5,d+l*.5);
      K.quad('streets-office-ao',pts.map(([x,z])=>[x,y,z]),[0,1,0]);
    };
    const chairs=new Map(),frames=new Map();
    const seatSurface=new K.THREE.MeshLambertMaterial({vertexColors:true});
    const taskChair=(type)=>{
      if(frames.has(type))return frames.get(type);
      const T=K.THREE,co=[],rgb=[],ix=[];
      const ink=0x2c3538,edge=0x536164,black=0x1e272b,steel=0x859193;
      const rolling=type==='office',sofa=type==='lounge',guest=type==='waiting';
      const cloth=sofa?0x677870:guest?0x45606c:rolling?0x384853:0x445d6f;
      let ring;
      const loop=(n,rgb24,shade,point)=>{
        const c=new T.Color(rgb24).multiplyScalar(shade);
        const first=co.length/3;
        for(let j=0;j<n;j++){
          const a=2*Math.PI*j/n;
          const [x,y,z]=point(a,j);co.push(x,y,z);
          const s=.965+.035*Math.sin(a);
          rgb.push(c.r*s,c.g*s,c.b*s);
          if(ring!==undefined){
            const next=(j+1)%n;
            ix.push(ring+j,first+j,first+next,ring+j,first+next,ring+next);
          }
        }
        ring=first;
      };
      const tube=(start,end,r,color=ink,n=8)=>{
        const u=new T.Vector3(...start),v=new T.Vector3(...end),w=v.clone().sub(u).normalize();
        const a=new T.Vector3(Math.abs(w.x)>.8?0:1,Math.abs(w.x)>.8?1:0,0)
          .addScaledVector(w,-(Math.abs(w.x)>.8?w.y:w.x)).normalize();
        const b=a.clone().cross(w);
        ring=undefined;
        for(const [t,rho,light]of [[0,.001,.79],[0,.93,.81],[1,1,1],[1,.001,.98]]){
          const p=u.clone().lerp(v,t);
          loop(n,color,light,phi=>p.clone().addScaledVector(a,r*rho*Math.cos(phi)).addScaledVector(b,r*rho*Math.sin(phi)).toArray());
        }
      };
      const pad=(x,y,z,w,h,l,col,lean=0,curve=0,soft=.44)=>{
        const p=t=>Math.sign(t)*Math.abs(t)**soft;
        ring=undefined;
        for(const [t,r,s]of [[0,.001,.54],[0,.829,.58],[.103,.978,.831],[.46,.999,.972],
          [.531,1,.86],[.821,.991,.973],[.957,.913,1.02],[1,.001,1]]){
          loop(16,col,s,a=>{
            const dx=p(Math.cos(a)),dz=p(Math.sin(a));
            return [x+.5*r*w*dx,y+t*h,z+.5*r*l*dz+t*lean+curve*dx*dx*r*r];
          });
        }
      };
      // Frame, castors or skids, then the seat cushion and the lumbar shell.
      if(rolling){
        tube([0,.081,0],[0,.353,0],.039,black);
        tube([0,.221,0],[0,.384,0],.022,steel);
        for(let j=0;j<5;j++){
          const a=j*2*Math.PI/5,x=.252*Math.cos(a),z=.252*Math.sin(a);
          tube([0,.13,0],[x,.081,z],.022,edge,6);
          tube([x,.064,z],[x,.093,z],.014,black,6);
          tube([x-.022,.034,z],[x+.022,.034,z],.034,ink);
        }
      }else for(const s of [-1,1]){
        const r=sofa?.299:.209;
        if(sofa){
          for(const e of [-1,1])tube([s*r,0,e*.234],[s*r,.233,e*.207],.029,0x786453);
        }else{
          tube([s*r,.019,-.207],[s*r,.019,.21],.02,steel);
          for(const e of [-1,1])tube([s*r,.019,e*.21],[s*r,.398,e*.17],.016,steel);
        }
      }
      if(sofa){
        pad(0,.16,0,.776,.181,.712,cloth);
        pad(0,.319,.084,.617,.134,.561,0x758981);
        pad(0,.329,-.216,.71,.566,.204,cloth,-.073,.034);
        for(const s of [-1,1])pad(.344*s,.31,.049,.118,.318,.565,cloth);
      }else{
        pad(0,.354,0,.458,.064,.409,black);
        pad(0,.394,.021,.487,.089,.456,cloth);
        for(const s of [-1,1]){
          tube([s*.178,.383,-.123],[s*.184,.711,-.217],.021,ink);
          if(!guest){
            tube([s*.219,.399,-.093],[s*.253,.641,-.101],.021,edge);
            pad(s*.253,.623,.012,.063,.043,.308,ink);
          }
        }
        if(rolling){
          for(const s of [-1,1])tube([s*.206,.542,-.18],[s*.219,1.053,-.262],.019,black);
          pad(0,.524,-.229,.438,.525,.064,ink,-.081,.078);
          for(let j=0;j<13;j++){
            const y=.633+.028*j,z=-.194-.0042*j;
            for(const s of [-1,1])tube([s*.159,y,z+.043],[0,y,z],.0027,edge,4);
          }
          pad(0,.507,-.201,.443,.14,.068,edge,0,.069);
        }else{
          pad(0,.537,-.223,.496,guest?.301:.407,.084,cloth,-.059,.064);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(co,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
      frames.set(type,g);return g;
    };
    const sitAt=(u,v,y,angle,type)=>{
      const sofa=type==='lounge',w=sofa?.816:.513,d=sofa?.803:.536;
      const s=pos(u,v);
      shade(u,v,y+.004,1.563*w,1.59*d);
      K.box({...s,y,w,h:sofa?.855:.772,d,rotY:angle,mat:graphite,skip:['n','s','e','w','top','bottom']});
      if(!chairs.has(type))chairs.set(type,[]);
      chairs.get(type).push([s.x,y,s.z,angle]);
    };
    const setChairs=()=>{
      const T=K.THREE,o=new T.Object3D();
      for(const [type,instances] of chairs){
        const mesh=new T.InstancedMesh(taskChair(type),seatSurface,instances.length);
        mesh.name='반포지구대 · '+({lounge:'휴게 의자',office:'사무 의자',meeting:'회의 의자',waiting:'대기석'}[type]);
        for(const [n,[x,y,z,a]] of instances.entries()){
          o.position.set(x,y,z);o.rotation.y=a;o.updateMatrix();
          mesh.setMatrixAt(n,o.matrix);
        }
        mesh.computeBoundingBox();mesh.computeBoundingSphere();
        K.addMesh(mesh,{stationaryInstances:true});
      }
      chairs.clear();
    };

    const partition=(u,v,a,b)=>{
      const len=Math.hypot(a-u,b-v),n=Math.ceil(len/1.244),step=len/n;
      const s=(a-u)/len,t=(b-v)/len;
      const rib=(at,h,w,y,d,mat,solid=false)=>
        inside(u+s*at,v+t*at,h,w*s+d*t,y,d*s+w*t,mat,solid);
      rib(len*.5,.043,len,2.722,.032,{tex:'glass',color:0x86a5a5},true);
      for(const [h,y] of [[.009,.071],[2.706,.066]])rib(len*.5,h,len,y,.091,rail);
      for(let j=0;j<=n;j++)rib(step*j,.055,.042,2.677,.069,rail);
      for(const [h,y] of [[.789,.026],[.846,.164],[1.049,.012]])
        rib(len*.5,h,len,y,.041,0xbccac9);
      rib(len*.5,2.772,len,.925,.113,0xd5d9d5);
    };
    partition(2.012,2.169,9.012,2.169);
    partition(9.012,2.169,9.012,6.916);
    partition(2.012,6.916,4.671,6.916);
    partition(6.346,6.916,9.012,6.916);
    inside(2.012,4.543,.006,.141,3.698,4.749,0xd9d8cf,true);
    inside(5.508,6.916,2.376,1.701,1.322,.142,chalk);
    inside(5.508,6.916,2.329,1.701,.047,.151,graphite);
    for(const a of [4.671,6.346])inside(a,6.916,0,.067,2.356,.152,graphite);
    inside(5.507,4.533,.002,6.897,.008,4.675,felt);
    plate('회의실',5.508,7.003,2.578,.689,.232,rot+PI);
    // High skirting follows the right-hand wall without narrowing the stair.
    inside(L-.117,D*.5,0,.055,.113,D-.25,rail);
    inside(6.882,D-.116,0,13.541,.112,.049,rail);
    // One continuous header, opposite louvres and side jambs. All sides
    // remain permeable around the enclosed room.
    for(const [a,b] of [[.165,4.441],[4.492,8.823],[8.867,L-.18]]){
      const center=(a+b)*.5;
      inside(center,.191,3.082,b-a,.129,.153,rail);
    }
    K.detail({name:'반포지구대 회의실과 휴게공간',floor:'2F',poly:p,y0:4.05,y1:8.05},K=>{
      const cab=inside;
      for(const [i,[a,b]] of [[.165,4.441],[4.492,8.823],[8.867,L-.18]].entries()){
        const w=b-a,down=[1.25,1.72,1.53][i],center=(a+b)*.5;
        for(let y=3.019;y>down;y-=.083){
          cab(center,.182,y,w,.074,.054,0xddded8);
          cab(center,.215,y-.007,w,.021,.036,0xadb7b5);
        }
        for(const t of [-1,1])cab(center+t*w*.321,.227,down-.042,.012,3.124-down,.012,zinc);
      }
      for(const u of [3.59,7.477,11.206])for(const v of [3.271,5.699,8.636,11.153]){
        cab(u,v,3.687,1.372,.075,.443,0xb4bdbb);
        cab(u,v,3.677,1.294,.01,.371,{tex:'emit',color:0xf4f2e8});
      }
      for(const u of [5.61,10.347])for(const v of [4.599,9.957]){
        cab(u,v,3.627,.811,.136,.814,0xe1e1dc);
        cab(u,v,3.609,.547,.018,.544,0x929c9a);
        for(const i of [-1,1]){
          cab(u+i*.33,v,3.609,.048,.018,.549,rail);
          cab(u,v+i*.33,3.609,.551,.018,.048,rail);
        }
      }
      // Veneered conference table; two mitred slabs share a recessed rail.
      shade(5.506,4.48,4.062,6.243,2.152);
      for(const x of [3.614,5.506,7.398]){
        cab(x,4.478,.011,.137,.686,1.081,graphite,true);
        cab(x,4.478,.013,.203,.035,1.182,rail);
        cab(x,4.478,.152,.142,.451,.249,oak);
      }
      cab(5.506,4.478,.589,4.536,.101,.311,rail);
      cab(5.506,4.478,.689,4.729,.079,1.286,oak,true);
      for(const s of [-1,1]){
        cab(5.506,4.478+.322*s,.768,4.734,.019,.638,oak);
        for(const [j,u] of [3.505,4.408,6.611,7.509].entries()){
          sitAt(u,4.478+s*(.998+.031*Math.sin(j)),4.062,rot+(s<0?PI:0)+.068*Math.sin(j*5+s),'meeting');
          if((j===0&&s===-1)||(j===3&&s===1))continue;
          const x=u+.056*s,v=4.478+s*.412;
          cab(x,v,.787,.299,.011,.333,j%2?0x64685f:slate);
          cab(x,v,.798,.277,.009,.302,0xf5f3e7);
          for(let k=0;k<5;k++)cab(x-.015,v+(.097-k*.018)*s,.807,.184,.002,.003,zinc);
          bar([x+.118,v+.103,4.869],[x+.127,v-.091,4.869],.005,j%2?0x455574:0x86473e);
          K.cyl({...pos(x-.261,v-.146*s),y:4.837,h:.102,r:.044,seg:14,mat:chalk,solid:false});
          K.cyl({...pos(x-.261,v-.146*s),y:4.939,h:.002,r:.036,seg:14,mat:0x4c3727,solid:false});
        }
      }
      for(const u of [4.29,6.72]){
        cab(u,4.478,.787,.428,.012,.123,graphite);
        cab(u,4.46,.799,.412,.004,.064,zinc);
        for(const k of [-.14,.14])cab(u+k,4.511,.799,.041,.006,.044,inkBlue);
      }
      // Display and marker ledge face into the room.
      cab(2.137,4.477,1.048,.096,1.231,2.188,0x222a2e);
      cab(2.189,4.477,1.076,.017,1.176,2.126,inkBlue);
      plate(['반포지구대','정기 회의'],2.205,4.477,1.713,1.694,.57,rot+PI/2,'#203949');
      cab(2.22,4.477,.972,.277,.046,2.212,oak);
      for(let j=0;j<3;j++)bar([2.179+j*.042,4.09,5.083],[2.179+j*.042,4.235,5.083],.009,[0x33485b,0x784637,rail][j]);
      // Freestanding office desks with matching underframes. The open side
      // of the chair always faces the edge of the worktop.
      const screen=(a,d,s)=>{
        const face=rot+(s>0?PI:0);
        cab(a,d,.772,.319,.024,.209,rail);
        cab(a,d,.795,.041,.242,.047,rail);
        cab(a,d,.929,.63,.381,.048,graphite);
        cab(a,d-s*.027,1.016,.192,.047,.014,0x545e62);
        cab(a,d+s*.025,.951,.588,.336,.009,slate);
        plate('업무 안내',a,d+s*.032,1.132,.398,.123,face,'#354b58','#e8efed');
        cab(a+.217*s,d+s*.027,.937,.007,.004,.006,{tex:'emit',color:0xb6eda4});
        const k=d+s*.351;
        cab(a,k,.773,.434,.021,.168,graphite);
        for(let j=0;j<4;j++){
          cab(a,k+.034*(j-1.5),.794,.415,.004,.023,0x727c7b);
        }
        for(let j=0;j<9;j++)cab(a-.165+.041*j,k,.797,.006,.001,.136,graphite);
        cab(a+.333*s,k,.772,.177,.007,.209,0x6e8582);
        cab(a+.343*s,k,.779,.064,.033,.096,0x2a3237);
      };
      const files=(u,d,y,span,skin)=>{
        const n=Math.floor(span/.047),t=span/n;
        for(let j=0;j<n;j++){
          const a=u+t*(j+.5)-span*.5;
          const h=.253+.039*Math.sin(4.13*j);
          cab(a,d,y,t-.004,h,.18,skin[(j+2)%skin.length]);
          cab(a,d-.092,y+h*.657,t-.014,.104,.007,0xf0eddf);
          cab(a,d-.096,y+h*.836,t-.022,.008,.002,0x556774);
        }
      };
      const tones=[0x2c4a64,0x9caba3,0xd8dfd7,0x41696b,0x968971];
      for(const [i,a] of [3.046,5.144,8.447].entries()){
        shade(a,9.509,4.055,2.624,2.286);
        for(const s of [-1,1]){
          cab(a+s*.89,9.509,.004,.052,.698,1.199,rail,true);
          cab(a+s*.89,9.509,.021,.073,.034,1.292,zinc);
          const d=9.509+s*.338;
          cab(a,d,.69,2.071,.082,.655,i===2?oak:chalk,true);
          screen(a,d-s*.169,s);
          // One visitor's chair is pushed slightly back from the desk.
          sitAt(a+(i===2?.142:0),9.509+s*(i===0&&s===1?1.132:1.043),4.053,
            rot+(s>0?0:PI)+.097*Math.sin(i+s),'office');
          const t=a-s*.604;
          cab(t,d,.037,.431,.545,.532,0xd3d7d2,true);
          for(let j=0;j<3;j++){
            cab(t,d+s*.273,.051+.17*j,.391,.161,.023,0xe1e2d8);
            cab(t,d+s*.288,.154+.17*j,.166,.021,.014,0x77827e);
          }
          if(s===-1)files(a+.51,d,.772,.313,tones);
          else{
            for(let j=0;j<3;j++)cab(a-.531,d,.772+j*.026,.287,.025,.318,j===1?slate:chalk);
            cab(a+.706,d,.772,.111,.127,.116,0x606e6e);
            for(let j=0;j<3;j++)bar([a+.675+j*.025,d,4.911],[a+.674+j*.033,d+.013,5.013+.018*j],.004,tones[j]);
          }
        }
        cab(a,9.509,.769,2.024,.663,.023,i===2?0xb7a58c:0x57777a);
        cab(a,9.509,1.431,2.044,.017,.027,rail);
      }
      // Sideboard. The file edges all point toward the central aisle.
      for(const a of [2.39,4.595,8.774,10.961]){
        cab(a,12.449,.018,2.121,.781,.434,0xb0b5ad,true);
        cab(a,12.449,.799,2.138,.049,.472,oak);
        for(let j=0;j<4;j++){
          const u=a-.789+.526*j;
          cab(u,12.224,.115,.515,.651,.031,chalk);
          cab(u+(j%2===0?.219:-.219),12.189,.481,.015,.222,.047,zinc);
        }
        if(a<10)files(a+.352,12.451,.848,.724,tones);
      }

      // Small break area and a low oak table between opposing seats.
      for(const s of [-1,1])for(const d of [3.764,4.729]){
        sitAt(10.971+s*1.193,d,4.053,rot-s*PI/2,'lounge');
      }
      shade(10.97,4.235,4.055,1.37,2.27);
      for(const d of [3.721,4.76]){
        cab(10.97,d,.013,.571,.036,.123,rail);
        cab(10.97,d,.049,.111,.365,.074,zinc);
      }
      cab(10.97,4.235,.414,.68,.063,1.483,oak,true);
      cab(10.98,4.608,.477,.286,.039,.363,0x7b4b33);
      cab(10.98,4.608,.487,.288,.024,.356,chalk);
      cab(10.98,4.608,.517,.247,.006,.064,0xd2b698);

      // Break counter, cork divider and recycling cupboard.
      const cup=(u,v,h,r,tone)=>{
        const a=pos(u,v);
        K.cyl({...a,y:4.05+h,r,h:.109,seg:16,mat:tone,solid:false});
        K.cyl({...a,y:4.157+h,r:r*.817,h:.004,seg:16,mat:0x514334,solid:false});
      };
      cab(11.447,9.647,.008,2.302,.824,.661,oak,true);
      cab(11.447,9.634,.831,2.378,.051,.724,0xd1d4ce);
      cab(11.447,9.963,.872,2.29,.896,.057,0x829186,true);
      cab(11.447,9.933,1.657,2.347,.033,.342,oak);
      for(let i=0;i<4;i++){
        const u=10.591+i*.571;
        cab(u,9.304,.083,.555,.729,.027,0xb4bdb9);
        cab(u,9.281,.726,.166,.019,.052,rail);
        cab(u,9.261,.719,.159,.031,.028,zinc);
      }
      // Compact espresso maker and the tray underneath its spout.
      cab(10.713,9.687,.882,.544,.038,.464,graphite);
      cab(10.713,9.776,.92,.544,.46,.284,rail);
      cab(10.713,9.571,1.215,.544,.165,.209,0x263237);
      cab(10.713,9.463,1.282,.188,.046,.008,0x77898a);
      cab(10.713,9.528,1.171,.064,.055,.053,metal);
      cab(10.713,9.492,.92,.369,.012,.162,zinc);
      cup(10.713,9.512,.932,.054,chalk);
      for(let j=0;j<5;j++)cup(10.546+j*.161,9.878,1.69,.051,j%2?chalk:slate);
      for(let j=0;j<3;j++){
        const a=pos(11.204+j*.161,9.807);
        K.cyl({...a,y:4.932,r:.069,h:.222,seg:16,mat:[0x714534,0xf4e7c7,0xa57b57][j],solid:false});
        K.cyl({...a,y:5.154,r:.07,h:.028,seg:16,mat:inkBlue,solid:false});
      }
      plate('휴게 공간',12.001,9.926,1.359,.719,.271,rot,'#294545');
      const shrub=(u,d)=>{
        const base=pos(u,d),point=(x,z,h)=>[base.x+x,4.05+h,base.z+z];
        shade(u,d,4.056,.912,.873);
        K.cyl({...base,y:4.055,h:.427,r:.209,seg:16,mat:0xb8b8ad});
        K.cyl({...base,y:4.433,h:.068,r:.234,seg:20,mat:chalk,solid:false});
        K.cyl({...base,y:4.501,h:.006,r:.211,seg:20,mat:0x634c38,solid:false});
        for(let j=0;j<27;j++){
          const a=j*2.3986,len=.219+.154*Math.cos(j*3.41),y=.541+(j%7)*.116;
          const x=Math.cos(a),z=Math.sin(a);
          const axis=(k,dz,w=0)=>point(x*len*k+z*w,z*len*k-x*w,y+dz);
          const tone=[0x446143,0x526b43,0x627c58,0x476f55][j%4];
          const start=point(x*.005,z*.005,.455);
          const hinge=axis(.49,.087);
          for(const s of [-1,1]){
            const mid=axis(.636,.161,.064*s),stem=axis(.689,.214);
            const end=axis(1.086,.107);
            for(const k of [-1,1]){
              K.quad(tone,[hinge,mid,end,stem],[x*.26*k,k*.93,z*.25*k]);
              K.quad(0x385739,[start,axis(.49,.082,.009*s),hinge,point(0,0,.453)],[z*k,0,-x*k]);
            }
          }
        }
      };
      shrub(9.71,2.371);
      shrub(10.511,10.588);
      // A bright notice board on the previously blank wall.
      cab(L-.142,6.524,1.073,.071,1.206,3.396,graphite);
      cab(L-.181,6.524,1.119,.015,1.112,3.314,0xb7ae99);
      plate('소식과 일정',L-.193,6.524,2.087,1.432,.187,rot-PI/2);
      for(let j=0;j<6;j++){
        const d=5.223+j*.522,h=1.564+.018*Math.sin(j);
        cab(L-.195,d,h-.339,.016,.683,.439,0xf4f4ee);
        cab(L-.204,d,h+.201,.011,.098,.397,[0x33495a,0x9c724c,0x4d7069][j%3]);
        for(let i=0;i<8;i++)cab(L-.204,d,h+.089-i*.046,.008,.009,.322-.064*Math.cos(j+i),0x969b94);
        cab(L-.209,d,h+.258,.024,.036,.04,0x963e36);
      }
      for(const [u,v,angle,shirt] of [[3.046,8.466,rot+PI,0x5c707c],
        [5.144,10.552,rot,0x526566],[3.505,5.476,rot,0x8a9384]]){
        const a=pos(u,v);
        K.person(a.x,4.06,a.z,{rotY:angle,h:u<3.2?1.731:u<4?1.675:1.627,sit:true,shirt,pants:0x313c42});
      }

      // Work tables
      setChairs();

      // Vinyl floor. Use room coordinates so the only baked shadows are
      // those of fixed partitions and furniture. The stair opening is clear.
      const limit=D-2.176;
      K.texture('streets-banpo-vinyl',1024,1024,(g,w,h)=>{
        g.save();g.scale(w/L,h/limit);
        g.fillStyle='#c4c3bb';g.fillRect(0,0,L,limit);
        for(let i=0;i<23;i++)for(let j=0;j<23;j++){
          const x=i*.626,d=j*.626;
          const k=(i*7+j*23+j*i*7)%13;
          g.fillStyle='rgb('+(206+k*.71)+','+(206+k*.564)+','+(197+k*.51)+')';
          g.fillRect(x,d,.619,.621);
        }
        for(let k=0;k<15680;k++){
          g.fillStyle=k%2?'rgba(103,98,78,.107)':'rgba(247,251,247,.174)';
          g.fillRect((k*21.0143)%L,(k*17.1873)%limit,.019,.014);
        }
        const cove=(x,d,w,l,tone)=>{
          g.save();g.translate(x,d);g.scale(w,l);
          const grad=g.createRadialGradient(0,0,0,0,0,1);
          for(const [r,k] of [[0,1],[.65,.32],[1,0]])grad.addColorStop(r,'rgba('+(tone>0?'255,255,249':'40,43,41')+','+Math.abs(tone)*k+')');
          g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
        };
        for(const x of [3.59,7.477,11.206])for(const d of [3.271,5.699,8.636,11.153])cove(x,d,2.4,1.22,.33);
        for(let i=0;i<14;i++)cove(.521+i,1.024,.677,2.818,.441);
        for(const [u,d,a,b,t] of [[.01,6.46,.42,12,-.31],[L,6.38,.65,12,-.372],
          [6.92,.01,14,.39,-.392],[7.09,limit,14,.88,-.477],[2.04,4.54,.432,4.835,-.294],
          [8.997,4.54,.319,4.11,-.151],[5.51,2.17,5.32,.267,-.216]])cove(u,d,a,b,t);
        for(const x of [3.046,5.144,8.447]){
          cove(x,9.546,1.792,1.261,-.534);
          for(const s of [-1,1]){
            cove(x,9.513+s*1.074,.474,.553,-.346);
            cove(x+.895*s,9.509,.27,.916,-.482);
          }
        }
        for(const x of [2.39,4.595,8.774,10.961])cove(x,12.405,1.654,.492,-.51);
        for(const a of [9.778,12.164])for(const d of [3.764,4.729])cove(a,d,.717,.716,-.56);
        cove(10.97,4.23,.617,1.162,-.37);
        cove(11.447,9.645,1.816,.869,-.56);
        g.restore();
      },[L,limit]);
      const vinyl=localRect(.038,.035,L-.051,limit).map(([x,z])=>[x,4.052,z]);
      K.quad('streets-banpo-vinyl',vinyl,[0,1,0],[[0,1],[1,1],[1,0],[0,0]]);

      // Office furnishings
    });

    // Both the mounting and the seats are visible through the glass.
    K.detail({name:'반포지구대 유리 별관',floor:'1F',poly:annex,y0:0,y1:3.8},K=>{
      const loungeTimber='streets-banpo-ash';
      rear(middle,.172,.008,L-.077,2.94,.107,0xe6e4d9);
      rear(middle,.267,.012,L-.083,.142,.082,0x35413e);
      rear(middle,.239,2.738,L-.128,.143,.082,0xb9bbae);
      for(const u of [3.077,L-3.077]){
        shade(u,D+1.025,.006,5.255,1.681);
        rear(u,.226,.194,4.867,2.494,.071,0x634830);
        for(let j=0;j<52;j++){
          const x=u-2.392+j*.0937;
          rear(x,.275,.201,.075,2.481,.046,loungeTimber);
        }
        for(const y of [.638,2.415])rear(u,.325,y,4.906,.061,.087,0xbb9d7d);
        for(const dx of [-1.824,-.866,.866,1.824]){
          sitAt(u+dx,D+1.033,.004,rot+PI,'lounge');
        }
        rear(u,1.267,0,.598,.48,.623,0xbca384,true);
        rear(u,1.267,.48,.651,.051,.664,0xe2d3bc);
        for(let k=0;k<3;k++){
          rear(u-.043,1.292,.531+.018*k,.28,.008,.257,0xf0efde);
          rear(u-.043,1.292,.539+.018*k,.285,.01,.26,[0xeab974,0x6e929d,0x4e7976][k]);
        }
        for(const dx of [-1.535,0,1.535]){
          const x=u+dx;
          rear(x,.323,1.152,1.212,1.058,.068,0x332e27);
          rear(x,.366,1.174,1.163,1.008,.032,0xf1eee2);
        }
      }
      setChairs();
      // Framed graphic studies of the Han river. One atlas, six views.
      K.texture('streets-banpo-river',1536,384,(g,w,h)=>{
        const rand=K.rand(31822);
        for(let k=0;k<2;k++){
          g.save();g.translate(768*k,0);g.scale(1,2);
          const sky=g.createLinearGradient(0,0,0,128);
          sky.addColorStop(0,k?'#779fac':'#d49178');
          sky.addColorStop(1,k?'#deded5':'#f3d196');
          g.fillStyle=sky;g.fillRect(0,0,768,128);
          g.fillStyle='#ffeab4';g.beginPath();g.arc(k?143:468,64,24,0,2*PI);g.fill();
          for(let i=0;i<3;i++){
            g.fillStyle=(k?['#8daba6','#6d8b83','#536f6c']:['#c59180','#9e7773','#625d68'])[i];
            g.beginPath();g.moveTo(0,172);
            for(let x=0;x<780;x+=7)
              g.lineTo(x,77+i*15-10*Math.cos(x*.031+i*6)-14*Math.sin(x*.016+i)-rand()*5);
            g.lineTo(790,158);g.closePath();g.fill();
          }
          for(let i=0;i<87;i++){
            const x=rand()*785,y=76+rand()*49,dim=7+rand()*14;
            g.fillStyle=i%3?'#e4dbb9':'#546475';g.fillRect(x,y,dim,127-y);
            g.fillStyle=i%3?'#a6a6a1':'#364c55';g.fillRect(x,y,dim*.351,127-y);
          }
          g.fillStyle=k?'#478691':'#5f7791';g.fillRect(0,124,768,69);
          for(let i=0;i<295;i++){
            g.fillStyle='rgba(245,238,191,.28)';g.fillRect(rand()*768,124+67*rand(),12*rand(),1.36);
          }
          g.fillStyle=k?'#2b515d':'#343950';g.fillRect(0,118,768,6);
          for(let x=0;x<770;x+=79){
            g.fillRect(x,122,8,21);g.fillRect(x-2,137,12,8);
            g.fillRect(x+39,103,1.2,16);
            g.beginPath();g.arc(x+39.5,103,2,0,PI*2);g.fill();
          }
          for(let i=0;i<136;i++){
            const x=rand()*771;
            g.fillStyle=i%2?'#305c52':'#437963';
            g.beginPath();g.arc(x,193-14*Math.cos(x*.038),rand()*8+6,0,2*PI);g.fill();
          }
          g.restore();
        }
      },[1,1]);
      for(const [k,u] of [3.077,L-3.077].entries())for(let i=0;i<3;i++){
        const x=u+1.535*(1-i),v=D+.391;
        const lo=.5*k+i/6,hi=lo+1/6;
        const pt=(h,y)=>{const p=pos(x+h,v);return [p.x,y,p.z];};
        K.quad('streets-banpo-river',[pt(.524,1.257),pt(-.524,1.257),pt(-.524,2.11),pt(.524,2.11)],
          [-vx,0,-vz],[[lo,0],[hi,0],[hi,1],[lo,1]]);
      }
      // Slim pendants, connected to the ceiling on two short hangers.
      for(const x of [1.577,4.476,middle,L-4.476,L-1.577]){
        const d=2.859;
        for(const side of [-1,1]){
          const r=x+side*.716;
          bar([r,D+d,3.231],[r,D+d,3.649],.009,0x46524b);
          rear(r,d,3.584,.11,.061,.146,0x565e5a);
        }
        rear(x,d,3.129,1.975,.109,.219,0x55615e);
        rear(x,d,3.115,1.873,.025,.169,{tex:'emit',color:0xfff6df});
      }
      const tap=middle+.597;
      rear(tap,.6,.859,.383,.617,.353,0xb0b4ad);
      rear(tap,.794,.871,.315,.556,.014,0x253438);
      rear(tap,.829,1.205,.27,.029,.122,0x5b6863);
      rear(tap,.886,1.149,.051,.068,.051,metal);
      rear(tap,.88,.919,.274,.03,.194,0x64706a);
      for(let j=0;j<3;j++)rear(tap-.065+j*.065,.809,1.277,.036,.019,.022,[0x5b838c,0xc9816c,0x95b280][j]);
      for(let i=0;i<3;i++)for(let j=0;j<5-i;j++)
        K.cyl({...pos(middle+.08-.128*i,D+.627),r:.041+j*.002,h:.071,y:.86+j*.023,seg:12,mat:0xede9df,solid:false});
      rear(middle-.61,.612,.867,.271,.348,.224,0x596e6a);
      for(let i=0;i<15;i++){
        rear(middle-.717+i*.015,.652,1.172,.013,.092,.118,i%4?0xe5d9c8:0xa0aea7);
      }

      rear(middle,.273,.147,2.389,2.539,.079,0xa3afab);
      rear(middle,.318,.168,2.348,2.502,.047,0x6d7e7d);
      rear(middle,.354,1.907,1.673,.416,.022,0x30494b);
      K.sign('반포지구대',{...pos(middle,D+.389),rotY:rot+PI,y:2.109,w:1.391,h:.272,bg:null,fg:'#fff8e7',pxPerM:261});
      rear(middle,.596,.027,1.901,.783,.55,0xd5d5cb,true);
      rear(middle,.603,.803,1.959,.056,.616,loungeTimber);
      for(let i=-1;i<=1;i++){
        rear(middle+i*.61,.894,.113,.583,.662,.034,0xebe9dd);
        rear(middle+i*.61,.921,.66,.221,.024,.031,0x55625f);
      }
    });

    const outside=pos(9.3,-5.2);K.spawn({name:'반포지구대 앞',...outside,y:.15,yaw:rot,group:'고속터미널 거리'});
    // Interior furniture uses the desk/CCTV photos, not the unrelated shopping
    // arcade images in the source folder. Room arrangement is a modest inference.
    K.detail({name:'반포지구대 민원실',floor:'1F',poly:p,y0:0,y1:4.05},K=>{
      const box=(u,v,y,w,h,d,mat,solid=true)=>K.box({...pos(u,v),y,w,h,d,rotY:rot,mat,solid});
      const person=(u,v,o)=>{const q=pos(u,v);K.person(q.x,0,q.z,o);};
      const monitor=(u,v,y,w=.82,h=.5,staff=false)=>{
        const base=staff?1.01:.815;
        box(u,v,base+.021,.08,y+.104-base,.08,0x4d5957,false);
        box(u,v,base,.38,.025,.24,0x343e3b,false);
        box(u,v,y,w,h,.075,0x19292e,false);
        const z=v+(staff?-1:1)*.041;
        box(u,z,y+.032,w-.052,h-.066,.014,0x26373d,false);
        for(let j=0;j<17;j++)box(u-.238+j*.029,z+(staff?-.008:.008),y+h-.108,.016,.045,.006,0x141c22,false);
        box(u,z+(staff?-.008:.008),y+.094,.081,.193,.012,0x3f4a4e,false);
        K.sign(['업무 안내','서울서초경찰서'],{...pos(u,v+(staff?.045:-.045)),y:y+h/2,w:w-.08,h:h-.075,rotY:rot+(staff?PI:0),bg:'#cddcdb',fg:'#37577d'});
      };
      const chair=(u,v,office=true)=>sitAt(u,v,.002,rot+(v>7||u<2?PI:0),office?'office':'meeting');
      box(7,4.4,0,8.6,.95,.8,{tex:'wood',color:0xb1a28a});box(7,4.4,.95,8.7,.06,.95,{color:0x539b61,gloss:.5});
      // Leave each visitor a clear line to the seated clerk.
      const openings=[3.8,6.8,9.8];
      for(const [a,b] of [[2.7,3.36],[4.24,6.36],[7.24,9.36],[10.24,11.3]]){
        const u=(a+b)*.5;
        box(u,3.99,1.01,b-a,.31,.08,{tex:'wood',color:0xc2b191});
        box(u,3.943,1.297,b-a,.038,.242,oak,false);
        for(const x of [a+.012,b-.012])box(x,3.987,1.01,.026,.297,.101,0x9e7f62,false);
      }
      for(const u of openings){
        box(u,3.949,.948,.865,.063,.396,oak,false);
        box(u,3.993,1.011,.699,.011,.338,0x444e4e,false);
        box(u-.055,3.971,1.022,.274,.007,.256,chalk,false);
        for(let j=0;j<4;j++)box(u-.056,3.894+j*.014,1.029,.181,.002,.004,zinc,false);
      }
      K.sign('민원 안내',{...pos(7,3.937),y:.674,w:2.164,h:.337,rotY:rot,bg:'#244455',fg:'#f6f2e9',pxPerM:235});
      box(10.644,10.018,1.417,2.089,1.1,.054,0x3a5158,false);
      K.sign('반포지구대',{...pos(10.644,9.974),y:2.318,w:1.995,h:.26,rotY:rot,bg:'#e6e2d5',fg:'#2c4958'});
      for(const u of [3.8,6.8,9.8]){
        monitor(u+(u<5?.591:-.557),4.304,1.12,.799,.541,true);box(u,4.635,1.011,.66,.025,.21,0x303f40,false);
        for(let row=0;row<3;row++)for(let col=0;col<10;col++)box(u-.28+col*.06,4.57+row*.06,1.036,.042,.005,.04,0x606b67,false);
        box(u+.43,4.64,1.011,.22,.012,.25,0x3c4141,false);box(u+.43,4.64,1.023,.075,.03,.11,0x1d2628,false);
        chair(u,5.45);
        box(u,8.9,.7,2.0,.1,.85,0xc9c2af);box(u,8.92,.8,1.7,.015,.65,{color:0x5c9264,gloss:.3},false);
        for(const du of [-.5,.5])box(u+du,8.9,0,.06,.7,.65,0x959e96);
        monitor(u-.37,9.0,.91,.73,.47);monitor(u+.43,9.0,.91,.66,.47);
        box(u,8.62,.82,.66,.025,.2,0x3d4847,false);chair(u,8.0);
        // Paper stacks, document holders and upright files stay on the desks.
        for(let n=0;n<4;n++)box(u+.65,8.71,.82+n*.018,.28,.016,.24,n%2?0xe4dfc5:0xf0eee3,false);
        box(u-.69,8.95,.82,.12,.3,.24,0x46728e,false);
      }
      for(const u of [1.862,2.557,3.252,4.474,5.169,5.864])sitAt(u,1.49,.003,rot+PI,'waiting');
      for(const u of [2.65,4.85,7.05])for(const y of [1.36,2.06]){
        box(u,9.96,y,1.95,.61,.08,0x19292d,false);
        face([[u-.9,9.905,y+.055],[u+.9,9.905,y+.055],[u+.9,9.905,y+.555],[u-.9,9.905,y+.555]],'streets-police-cctv');
        for(const du of [-.6,.6])bar([u+du,9.96,y],[u+du,9.96,y-.18],.012,0x343c3b);
      }
      box(11.8,7.6,0,.85,2.15,.65,0xe0e1d7);for(let y=1.3;y<1.8;y+=.12)box(11.8,7.24,y,.66,.025,.02,0x84918f,false);
      for(const u of [3,7,11])for(const v of [3,7.5]){
        box(u,v,2.655,1.25,.045,.27,0xa6b1ab,false);box(u,v,2.65,1.15,.012,.22,{tex:'emit',color:0xf4f1e1},false);
      }
      // Ceiling cassette, return slots and cable raceway from photo18/23.
      box(8,6.0,2.63,.95,.07,.95,0xd3d4cb,false);box(8,6.0,2.61,.58,.02,.58,0x8d9792,false);
      for(const side of [-1,1]){box(8+side*.38,6,2.605,.06,.02,.72,0x596c68,false);box(8,6+side*.38,2.605,.72,.02,.06,0x596c68,false);}
      box(5.3,9.8,2.52,7.7,.1,.13,0xbfc6bd,false);
      // Phone with keypad and curled cord, printer and a document stand.
      box(9.07,4.62,1.015,.33,.065,.26,0x1f292b,false);box(9.07,4.51,1.08,.34,.055,.07,0x182326,false);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(9.0+i*.047,4.62+j*.043,1.082,.025,.006,.024,0x7f8f85,false);
      for(let j=0;j<10;j++)bar([8.88+j*.015,4.6+(j%2)*.05,1.075],[8.895+j*.015,4.6+((j+1)%2)*.05,1.075],.009,0x1c2829);
      box(5.5,4.5,1.02,.63,.35,.46,0xd5d9d1,false);box(5.5,4.35,1.34,.48,.04,.26,0x899b94,false);box(5.5,4.65,1.15,.48,.025,.29,0xf0eee1,false);
      box(8.35,4.512,1.011,.362,.596,.019,0x4b5a58,false);
      box(8.35,4.495,1.011,.394,.033,.228,0x636e69,false);
      K.sign(['민원 업무 안내','반포지구대'],{...pos(8.35,4.533),y:1.36,w:.34,h:.5,rotY:rot+PI,bg:'#f2efe5',fg:'#456774'});
      const table=pos(1.2,6.7);K.cyl({...table,y:.7,r:.65,h:.07,seg:20,mat:0xe2dac2});K.cyl({...table,y:0,r:.07,h:.7,seg:8,mat:0x88948e});
      chair(1.1,5.85,false);box(1.2,6.7,.78,.42,.02,.28,0xc79a40,false);
      box(11.8,9.1,0,.86,1.7,.45,0xb5b29e);for(let y=.4;y<1.7;y+=.4){box(11.8,9.1,y,.9,.045,.47,0x8b9488,false);for(let i=0;i<5;i++)box(11.46+i*.15,9.04,y+.06,.1,.27,.28,[0x576e7b,0xd4cfbb,0x506d61][i%3],false);}
      K.sign(['관할 안내','반포동 · 고속터미널'],{...pos(10.644,9.974),y:1.81,w:1.995,h:.65,rotY:rot,bg:'#e8e7da',fg:'#546b70'});
      setChairs();
      const trim=(u,v,y,w,h,d,c)=>box(u,v,y,w,h,d,c,false);
      // The visitor-side face returns around a stone toe kick. The lower
      // section under the writing ledge has a continuous recessed handle.
      trim(7,3.985,.028,8.615,.104,.053,0x303f41);
      for(let i=0;i<68;i++){
        const u=2.731+i*.1271;
        trim(u,3.991,.146,.016,.776,.022,i%3?0x845d42:0x72513c);
        if(!openings.some(t=>Math.abs(t-u)<.442))trim(u,3.949,1.012,.016,.271,.022,i%3?0x845d42:0x72513c);
      }
      trim(7,3.968,.478,2.221,.392,.041,0x263b47);
      for(const x of [2.763,5.276,8.624,11.237])trim(x,3.934,1.022,.046,.261,.027,0xe1ddd0);
      // Plaster returns frame the public entrance and the writing area.

      const words=(text,u,d,y,w,h,angle=rot,bg='#f3f1e8',fg='#30526b')=>
        K.sign(text,{...pos(u,d),y,w,h,rotY:angle,bg,fg,pxPerM:228});
      const leftWall=(x,d,w,sign,label)=>{
        const direction=sign>0?rot+PI/2:rot-PI/2;
        trim(x,d,0,.063,2.667,w,0xdedfd5);
        trim(x+sign*.037,d,.008,.031,.102,w,rail);
        trim(x+sign*.037,d,.835,.051,.054,w,oak);
        for(let i=0;i<Math.floor(w/.692);i++)
          trim(x+sign*.032,d-w*.5+.218+i*.692,.118,.009,.714,.015,0xb6b8ac);
        trim(x+sign*.055,d,1.096,.046,1.097,2.695,0x32454f);
        trim(x+sign*.083,d,1.137,.019,1.015,2.607,0xb6b9ad);
        for(let i=-1;i<=1;i++){
          const v=d+i*.851;
          trim(x+sign*.1,v,1.215,.011,.754,.762,0xf5f4e8);
          const mat=[0x526f77,0x345b6f,0x75675e][i+1];
          trim(x+sign*.111,v,1.826,.014,.139,.761,mat);
          words(label[i+1],x+sign*.124,v,1.895,.649,.099,direction,null,'#ffffff');
          for(let j=0;j<7;j++){
            trim(x+sign*.109,v+.017*sign,1.681-.045*j,.009,.012,.541+.085*Math.sin(j+i*7),0x9b9e9a);
          }
          trim(x+sign*.108,v,1.293,.008,.062,.585,0xc7d4d1);
          for(const off of [-.305,.305])trim(x+sign*.115,v+off,1.99,.041,.025,.027,metal);
        }
      };
      leftWall(.097,4.893,9.221,1,['주민 소식','생활 안전','분실물 안내']);
      leftWall(L-.148,4.852,9.218,-1,['민원 안내','교통 안전','알림 마당']);
      // Drop-in tray and the low ledge between waiting seats.
      const a=3.86;
      box(a,1.473,.016,.501,.474,.657,oak);
      trim(a,1.473,.484,.513,.046,.689,0xc1c7bb);
      for(let k=0;k<4;k++){
        trim(a,1.628,.53+k*.013,.266,.012,.317,k%2?0x467082:0xe6e5d9);
      }
      const writing=(x,z)=>{
        const base=pos(x,z);
        K.cyl({...base,y:.786,r:.054,h:.122,seg:18,mat:0x496571,solid:false});
        for(let j=0;j<4;j++)bar([x-.034+j*.017,z,.844],[x-.07+j*.049,z-.021+.04*Math.sin(j),.994-.018*Math.cos(j)],.004,[inkBlue,0xbf5248,rail,0x857452][j]);
      };
      writing(1.577,6.802);
      trim(1.207,6.597,.807,.303,.009,.244,0xede9d5);
      for(let j=0;j<5;j++)trim(1.209,6.556+j*.021,.816,.197,.002,.005,zinc);
      // The stair run is left open behind a slatted base. No piece extends
      // past the existing wall into the access corridor.
      for(let j=0;j<47;j++){
        const x=1.535+j*.222;
        trim(x,10.169,.041,.116,2.601,.012,j%3?0xc8c7b7:0xbbbeaf);
      }
      trim(6.675,10.176,.026,10.446,.117,.041,rail);
      trim(6.675,10.176,2.231,10.446,.047,.049,metal);
      words(['2층 계단  →','회의실 · 업무 공간'],6.742,10.213,1.646,1.815,.522,rot+PI,'#364d57','#ffffff');
      for(const x of [2.645,4.813,8.422,11.952]){
        trim(x,11.615,2.615,1.103,.083,.311,0xb5bbba);
        trim(x,11.615,2.601,1.043,.014,.234,{tex:'emit',color:0xf0f6ef});
      }
      // Steel cupboard doors fit between the stair stringer and the plinth.
      const cheek=D-2.075;
      for(let j=0;j<24;j++){
        const run=(L-2.75)/24, rise=4.05/24;
        const a=1.25+j*run, x=a+run*.5;
        const h=(j+1)*rise;
        trim(x,cheek-.008,.012,run-.007,h-.025,.022,0xc3c4b9);
        trim(x,cheek-.021,.008,run,.109,.019,rail);
        trim(x,cheek-.022,h-.056,run,.045,.02,0x717d7b);
        if(j)trim(a,cheek-.022,h-rise-.018,.015,rise,.019,0x717d7b);
        if(j<10)continue;
        const top=Math.min(h-.299,2.161);
        trim(x,cheek-.023,.136,run-.013,top-.136,.008,0x687274);
        trim(x,cheek-.033,.146,run-.027,top-.16,.019,j>19?0xb7bfb7:0xd4d5c8);
        const u=x+(j%2?-1:1)*(run*.5-.07);
        trim(u,cheek-.049,.823,.022,.178,.052,0x526269);
        for(let k=0;k<5;k++)
          trim(x,cheek-.044,.233+k*.027,.313,.011,.007,0x929c99);
      }
      trim(11.464,cheek-.014,2.197,1.856,.421,.086,0x1d454b);
      words('1층    민원 안내   →',11.464,cheek-.067,2.408,1.684,.289,rot,null,'#f6f5eb');
      for(const side of [-1,1])trim(11.464+side*.89,cheek-.061,2.378,.018,.041,.016,metal);

      // Two simple form holders and pens on the low shelf.
      for(const u of [3.178,10.889]){
        trim(u,3.976,1.338,.392,.046,.182,rail);
        for(const s of [-1,1]){
          trim(u,3.975+.051*s,1.381,.378,.113,.016,zinc);
          trim(u,3.958+.051*s,1.388,.337,.174,.014,s>0?0xcdd7d1:0xe8e2cf);
        }
        bar([u-.164,3.894,1.394],[u-.119,3.914,1.616],.009,inkBlue);
      }
      for(const u of [2.557,5.169]){
        const jacket=u>4?0x8f7772:0x526475;
        person(u,1.493,{rotY:rot+PI,h:u>4?1.634:1.707,shirt:jacket,pants:0x363742,sit:true});
      }

      person(6.8,5.45,{rotY:rot,h:1.706,shirt:0x294b61,pants:0x24323a,sit:true});
      person(9.8,5.45,{rotY:rot,h:1.656,shirt:0xd8bc4b,pants:0x444b45,sit:true});
      for(const [u,v,color] of [[4.9,6.9,0x323f4c],[6.4,7.15,0x416c7b],[7.7,7.1,0x81918b],[8.8,8.1,0x34596a]])person(u,v,{rotY:rot+PI,shirt:color,pants:0x303a40});
    });
  }


}

// Round 20 / daiso ST-L3, ST-L4, ST-D1. The 2026-06 Kakao views set the
// station exterior; the approved 2026-11 walk establishes its relation to G13.
// Dimensions of canopy, islands and service wall are inferred within the real
// octagonal footprint. Keep both west apron entrances open to 광장주차장.
function buildGsCaltex(K) {
  const PI=Math.PI, G=.08, teal=0x1d97a8, silver=0xd6d7d8;
  const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  const box=(x,z,y,w,h,d,mat,solid=true,rotY=0)=>K.box({x,z,y,w,h,d,mat,solid,rotY});
  const strip=(a,b,w,y,mat)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L*w/2,nz=dx/L*w/2;
    K.hpoly(mat,[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],y);
  };
  const bar=(a,b,r,mat)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);if(L<.001)return;
    const u=[dx/L,dy/L,dz/L],n=Math.abs(u[1])>.95?[1,0,0]:[-u[2],0,u[0]],nl=Math.hypot(...n);for(let i=0;i<3;i++)n[i]/=nl;
    const v=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]];
    for(let i=0;i<6;i++){
      const p=t=>n.map((k,j)=>(k*Math.cos(t)+v[j]*Math.sin(t))*r),p0=p(i*PI/3),p1=p((i+1)*PI/3);
      K.quad(mat,[a.map((k,j)=>k+p0[j]),b.map((k,j)=>k+p0[j]),b.map((k,j)=>k+p1[j]),a.map((k,j)=>k+p1[j])],n);
    }
  };
  const arrow=(x,z,angle)=>{
    const c=Math.cos(angle),s=Math.sin(angle),p=[[-.32,1.65],[.32,1.65],[.32,-.35],[.95,-.35],[0,-1.7],[-.95,-.35],[-.32,-.35]];
    K.hpoly(0xf0efe7,p.map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]),G+.018);
  };
  K.texture('streets-gs-teal',128,128,(g,w,h)=>{
    g.fillStyle='#1d97a8';g.fillRect(0,0,w,h);g.fillStyle='#168a9c';g.fillRect(0,0,2,h);g.fillRect(0,0,w,2);
    g.fillStyle='#2b9dac';g.fillRect(3,3,w-4,1);
  },[1.4,1.15]);
  K.texture('streets-gs-silver',128,128,(g,w,h)=>{
    g.fillStyle='#d6d7d8';g.fillRect(0,0,w,h);g.fillStyle='#c1c6c8';g.fillRect(0,0,1,h);g.fillRect(0,0,w,1);
    g.fillStyle='#dde0e0';g.fillRect(2,2,1,h-3);
  },[1.6,1.4]);
  K.texture('streets-gs-window',256,256,(g,w,h)=>{
    g.fillStyle='#334c50';g.fillRect(0,0,w,h);
    const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#516768');sky.addColorStop(.48,'#3a555a');sky.addColorStop(1,'#233c40');g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#75817d';g.fillRect(17,32,28,190);g.fillStyle='#3e5656';g.fillRect(21,39,4,162);
    g.fillStyle='#7a8983';g.fillRect(181,62,24,153);g.fillStyle='#283f42';g.fillRect(186,68,3,137);
    g.fillStyle='#19363d';g.fillRect(72,168,86,84);g.fillStyle='#80918b';g.fillRect(0,232,w,3);
  },[2.7,2.1]);
  K.texture('streets-gs-concrete',256,256,(g,w,h)=>{
    g.fillStyle='#bdb9b0';g.fillRect(0,0,w,h);const rnd=K.rand(20033);
    for(let i=0;i<2600;i++){g.fillStyle=i%2?'#c5c1b8':'#aaa89e';const x=rnd()*w,y=rnd()*h;g.fillRect(x,y,.7,.7);}
    g.strokeStyle='#aaa89f';g.lineWidth=.6;g.strokeRect(.5,.5,w-1,h-1);
  },[4.5,4.5]);

  // Layout first: the broad, open concrete apron is a traversable ground surface.
  // It ends south of G13; it never bridges the stair opening or the curb footway.
  // Round20 polish: the pump canopy stands SE of the office (aerial roof + its
  // shadow, and the column vanishing lines in #220/#222), so the apron also
  // runs south under it, between the office and the east service lane.
  K.slab([[312,-229],[365,-229],[365,-198.45],[369.1,-186.6],[351.6,-180.6],[345.9,-197],[312,-197]],G,
    {mat:'streets-gs-concrete',under:false,thick:.08,ceil:false,edge:false});
  for(const b of K.osmBuilding(1173093430)){
    const p=b.poly,cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length;
    const normals=K.orient(p),face=(i,start,y,w,h,mat,off=.045)=>{
      const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=normals[i];
      const A=[a[0]+u[0]*start+n[0]*off,a[1]+u[1]*start+n[1]*off],B=[A[0]+u[0]*w,A[1]+u[1]*w];
      K.quad(mat,[[A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+h,B[1]],[A[0],y+h,A[1]]],[n[0],0,n[1]]);
    };
    K.slab(p,0,{mat:'tile',thick:.12,ceil:false});
    // A modest rear service stair is inferred; the photographed public entrance
    // and all octagonal wall coordinates remain on the OSM outline.
    K.slab(p,3.55,{mat:'tile',under:'ceiling',thick:.18,holes:[rect(333,-202.8,340.1,-201.1)]});
    K.slab(p,7.5,{mat:0xadb5b4,under:'ceiling',thick:.17});
    K.polyWalls(p,0,6.15,{mat:'streets-gs-teal',inner:0xd5d8ce,thick:.16,
      openings:[{x:333.13,z:-213.195,w:2.0,y0:0,y1:2.7}]});
    const fascia=p.map(([x,z])=>{const L=Math.hypot(x-cx,z-cz);return[x+(x-cx)/L*.8,z+(z-cz)/L*.8];});
    K.prism(fascia,6.1,7.5,{mat:'streets-gs-silver',top:0xd1d5d4,bottom:0xb6bdbc,solid:false});
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      // Upper ribbon and lower glazing are individual bays, not a 3F facade.
      face(i,.38,4.1,L-.76,1.77,'streets-gs-window');
      face(i,.31,3.96,L-.62,.11,0x4f777d,.065);face(i,.31,5.87,L-.62,.1,0x87a1a0,.065);
      for(let t=.38;t<L-.2;t+=1.32)face(i,t,4.06,.045,1.86,0x6d8a8c,.07);
      for(const [lo,hi] of (i===6?[[.22,(L-2)/2],[(L+2)/2,L-.22]]:[[.22,L-.22]])){
        face(i,lo,.35,hi-lo,2.36,'streets-gs-window');
        face(i,lo,.3,hi-lo,.07,0xa1aaa5,.07);face(i,lo,2.71,hi-lo,.07,0x9da8a2,.07);
        for(let t=lo;t<hi;t+=1.42)face(i,t,.3,.055,2.48,0xb3bcb5,.08);
      }
      const n=normals[i],mx=(a[0]+b[0])/2+n[0]*.95,mz=(a[1]+b[1])/2+n[1]*.95;
      if(i%2===0){bar([mx,7.47,mz],[mx+n[0]*.34,7.63,mz+n[1]*.34],.035,0x717d7e);
        box(mx+n[0]*.35,mz+n[1]*.35,7.61,.4,.1,.27,0x5b696b,false,Math.atan2(n[0],n[1]));
        box(mx+n[0]*.35,mz+n[1]*.35,7.59,.32,.025,.22,{tex:'emit',color:0xe3e8df},false,Math.atan2(n[0],n[1]));}
    }
    // The two glazed entrance leaves stand open at the north face.
    const ex=333.13,ez=-213.195,ea=Math.atan2(normals[6][0],normals[6][1]);
    K.sign('222',{x:334.65,z:-213.85,y:2.6,w:.34,h:.45,rotY:ea,bg:'#e6e6dd',fg:'#4d666b'});
    for(const x of [ex-.85,ex+.85])box(x,ez+.48,.03,.04,2.65,.95,{tex:'glass',color:0x82a8a4},false,ea);
    K.stairs(333.3,-202,339.8,-202,{w:1.45,ya:0,yb:3.55,mat:0xb8bdb7,rails:true});
    // 2F guard on three sides of the stair opening; the east arrival end stays open.
    for(const [ax,az,bx,bz] of [[333,-202.8,340.1,-202.8],[333,-201.1,340.1,-201.1],[333,-202.8,333,-201.1]])
      K.wall(ax,az,bx,bz,3.55,4.6,{mat:0x8a9096,thick:.05});
    K.elevator({name:'사무동 승강기',x:331.9,z:-205.1,rotY:PI/2,w:1.8,d:1.8,topH:2.45,
      floors:[{label:'1F',y:0,name:'사무동'},{label:'2F',y:3.55,name:'사무동'}],mat:0xc9ceca});
    K.zone({name:'GS칼텍스 사무동',floor:'1F',sub:'사무동',poly:p,y0:0,y1:3.55,priority:7});
    K.zone({name:'GS칼텍스 사무동',floor:'2F',sub:'사무동',poly:p,y0:3.55,y1:7.5,priority:7});
  }

  // Round20 polish / layout: the canopy is not N-S beside the office. #220 and
  // #222 both see its two column rows converging AWAY from the camera, front
  // face square to the view, and the aerial shows its pale roof (with the
  // central skylight strip) and its shadow at x 346-366, z -208..-184. A
  // bundle fit of the octagon corners, pump 33 and the columns gives rows
  // 8.7 m apart, 6.4 m bays, axis bearing ~161 deg (parallel to 잠원로).
  // u = along the lanes (SSE), l = across (ENE); front (north) edge at t=-10.8.
  const CA=.3316,cu=[Math.sin(CA),Math.cos(CA)],cr=[Math.cos(CA),-Math.sin(CA)],C0=[356,-196.2];
  const CF=(l,t)=>[C0[0]+l*cr[0]+t*cu[0],C0[1]+l*cr[1]+t*cu[1]];
  const cbox=(l,t,y,w,h,d,mat,solid=false)=>{const q=CF(l,t);box(q[0],q[1],y,w,h,d,mat,solid,CA);};
  const CW=6.75,CL=10.8,ROWS=[-4.35,4.35],BAYS=[-9.6,-3.2,3.2,9.6];
  cbox(0,0,5.35,CW*2,1.0,CL*2,'streets-gs-teal');
  cbox(0,0,6.35,CW*2+.12,.12,CL*2+.12,silver);
  cbox(0,0,5.27,CW*2-.2,.08,CL*2-.2,0xe5e5de);
  cbox(0,0,5.26,2.25,.025,CL*2-.6,0x2e9ca8);
  for(const l of ROWS)for(const t of BAYS){
    cbox(l,t,G,.55,5.27-G,.55,0xe3e5df,true);
    cbox(l,t,G,.57,.55,.57,teal);cbox(l,t,4.95,.58,.32,.58,teal);
    for(const y of [1.5,2.8,4.1])cbox(l,t,y,.565,.012,.565,0xb4c1bd);
  }
  // Glass barrel skylight on the roof axis; its ribbed semicircular front end
  // shows above the fascia in #220 and #222.
  const T0=-CL+1.4,T1=CL-1.4,arch=(th,t)=>{const q=CF(Math.cos(th)*1.22,t);return [q[0],6.47+Math.sin(th)*1.12,q[1]];};
  for(let i=0;i<12;i++){
    const t0=i*PI/12,t1=(i+1)*PI/12,m=(t0+t1)/2;
    K.quad({tex:'glass',color:0xbdd4c8},[arch(t0,T0),arch(t0,T1),arch(t1,T1),arch(t1,T0)],[Math.cos(m)*cr[0],Math.sin(m),Math.cos(m)*cr[1]]);
    for(let t=T0;t<=T1+.01;t+=(T1-T0)/6)bar(arch(t0,t),arch(t1,t),.025,0x7b908d);
    for(const t of [T0,T1]){const c=CF(0,t);bar([c[0],6.47,c[1]],arch(m,t),.02,0x7b908d);}
  }
  for(const th of [0,PI/2,PI])bar(arch(th,T0),arch(th,T1),.025,0x7b908d);
  for(const l of [-3.8,-1.7,1.7,3.8])for(const t of [-8.4,-5.6,-2.8,0,2.8,5.6,8.4]){
    const q=CF(l,t);
    K.cyl({x:q[0],z:q[1],y:5.12,r:.19,h:.12,seg:12,mat:0xa3aca7,solid:false});
    K.cyl({x:q[0],z:q[1],y:5.095,r:.14,h:.025,seg:12,mat:{tex:'emit',color:0xf0efe2},solid:false});
  }
  {const q=CF(4.3,-CL-.04);K.sign('GS칼텍스',{x:q[0],z:q[1],y:5.86,w:3.0,h:.55,rotY:CA+PI,bg:null,fg:'#fff',bold:true});}

  // White/teal dispensers. The island runs along the cabinet's wide face (u);
  // screens face both lanes (+-v); teal hoop guards stand at the island ends
  // (#223/#224 see the screens head-on with a hoop left and right).
  const pump=(x,z,number,rotY=0,{base=true,guards=true}={})=>{
    const c=Math.cos(rotY),s=Math.sin(rotY),P=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
    const pb=(u,v,y,w,h,d,mat,solid=false)=>{const q=P(u,v);box(q[0],q[1],y,w,h,d,mat,solid,rotY);};
    const rail=(a,b,r,mat)=>{const q=P(a[0],a[2]),v=P(b[0],b[2]);bar([q[0],a[1],q[1]],[v[0],b[1],v[1]],r,mat);};
    if(base){pb(0,0,G,2.3,.16,1.05,0x9ba9a5,true);pb(0,0,G+.155,2.32,.012,1.07,0x2b8e9b);}
    const B=G+(base?.16:.16);
    pb(0,0,B,.86,.77,.62,0x198d9b,true);
    pb(0,0,B+.77,.86,1.06,.62,0xd9dfd8,true);pb(0,0,B+1.83,1.0,.16,.76,0xcdd5ce,false);
    for(const side of [-1,1]){
      pb(0,side*.312,B+1.15,.62,.49,.025,0x364d50);pb(0,side*.33,B+1.34,.5,.14,.014,0xa9b9aa);
      for(const u of [-.18,0,.18])pb(u,side*.332,B+1.18,.11,.08,.016,0xd8d9c5);
      const q=P(0,side*.39);if(number)K.sign(String(number),{x:q[0],z:q[1],y:B+1.92,w:.42,h:.15,rotY:rotY+(side<0?PI:0),bg:null,fg:'#304e56'});
      K.sign('GS칼텍스',{x:q[0],z:q[1],y:B+.44,w:.6,h:.12,rotY:rotY+(side<0?PI:0),bg:null,fg:'#fff'});
    }
    for(const side of [-1,1]){
      const pts=[[side*.43,1.79,0],[side*.68,1.57,0],[side*.78,.56,0],[side*.68,.19,0],[side*.46,.27,0],[side*.43,1.01,0]];
      for(let i=1;i<pts.length;i++)rail(pts[i-1].map((v,j)=>j===1?v+B:v),pts[i].map((v,j)=>j===1?v+B:v),.03,0x252d2c);
      pb(side*.46,0,B+.87,.1,.28,.16,0x202d2d);
      if(guards)hoop(P,side*.86,side*1.12,base?G+.16:G+.16,rail);
    }
  };
  const hoop=(P,ua,ub,y0,rail,v=0,col=0x2f9fb4)=>{
    rail([ua,y0,v],[ua,y0+.55,v],.045,col);rail([ua,y0+.55,v],[(ua+ub)/2,y0+.66,v],.045,col);
    rail([(ua+ub)/2,y0+.66,v],[ub,y0+.55,v],.045,col);rail([ub,y0+.55,v],[ub,y0,v],.045,col);
  };
  // Under the canopy: one long island per column row, dispensers in the bays.
  const ISL=CA-PI/2;
  for(const [k,l] of ROWS.entries()){
    cbox(l,0,G,1.15,.16,CL*2-1.2,0x9ba9a5,true);cbox(l,0,G+.155,1.17,.012,CL*2-1.18,0x2b8e9b);
    for(const [j,t] of [-6.4,0,6.4].entries()){const q=CF(l,t);pump(q[0],q[1],k===0&&j===1?23:null,ISL,{base:false,guards:false});}
    for(const t of [-CL+.75,CL-.75]){
      const q=CF(l,t),c=Math.cos(ISL),s=Math.sin(ISL),P=(u,v)=>[q[0]+u*c+v*s,q[1]-u*s+v*c];
      const rail=(a,b,r,mat)=>{const A=P(a[0],a[2]),V=P(b[0],b[2]);bar([A[0],a[1],A[1]],[V[0],b[1],V[1]],r,mat);};
      hoop(P,-.15,.15,G+.16,rail,-.32);hoop(P,-.15,.15,G+.16,rail,.32);
    }
    const q=CF(l,-CL+.45);
    box(q[0],q[1],G+.18,.65,1.5,.12,0x989f8a,false,CA);
    K.sign(['주유 안내','안전 운행'],{x:q[0]-cu[0]*.08,z:q[1]-cu[1]*.08,y:G+.98,w:.58,h:1.3,rotY:CA+PI,bg:'#eee3a0',fg:'#315f66'});
  }
  // Pump 33 stands alone NNW of the office: bundle fit (#219/#220/#223/#224/#225).
  const P33=[331,-221.45],R33=-.436;
  pump(P33[0],P33[1],33,R33);
  {const c=Math.cos(R33),s=Math.sin(R33),P=(u,v)=>[P33[0]+u*c+v*s,P33[1]-u*s+v*c];
    const q=[P(-1.45,-1.25),P(-5.2,-1.25),P(-5.2,1.25),P(-1.45,1.25)];
    for(let i=0;i<3;i++)strip(q[i],q[i+1],.1,G+.013,0xe0c23a);}

  // Thin paint stays non-colliding; the forecourt connects straight through.
  // North edge: red curb paint only. ~3.4 m south runs the trench drain, blue
  // with a dark grate slot and its own red line, bending SW at its west end
  // (#219-#222). Thin blue lane lines continue beyond it.
  // West of x~333 the sidewalk pavers (6.7 m from the kerb) reach into the
  // apron, so the red line follows their edge there. The drain bends with it.
  const zE=x=>-227.47-(x-330)*.387,RN=[.361,.933],RD=[.933,-.361],ro=(x,o)=>[x+RN[0]*o,zE(x)+RN[1]*o];
  strip([332.9,-228.6],[364.7,-228.6],.17,G+.012,0xd4462a);
  strip(ro(332.9,.1),ro(316,.1),.17,G+.012,0xd4462a);
  const DB=[333.1,-225.45],DW=[DB[0]+RD[0]*-16.2,DB[1]+RD[1]*-16.2];
  for(const [a,b] of [[DB,[361.6,-225.45]],[DB,DW]]){
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=[-dz/L,dx/L],off=(p,o)=>[p[0]+n[0]*o,p[1]+n[1]*o];
    const sg=b[0]>a[0]?-1:1;
    strip(off(a,sg*.3),off(b,sg*.3),.15,G+.012,0xd4462a);
    strip(a,b,.36,G+.013,0x2c63c8);
    strip(off(a,sg*.04),off(b,sg*.04),.07,G+.016,0x2b2f2f);
  }
  strip([361.6,-225.3],[361.6,-199],.11,G+.012,0x2b6fd6);
  strip([337.5,-224.6],[358.6,-211.2],.11,G+.012,0x2b6fd6);
  for(const l of ROWS)for(const t of [-6.4,0,6.4]){
    const q=[CF(l-1.3,t-2.2),CF(l+1.3,t-2.2),CF(l+1.3,t+2.2),CF(l-1.3,t+2.2)];
    for(let i=0;i<4;i++)strip(q[i],q[(i+1)%4],.07,G+.013,0xd6bf63);
  }
  arrow(323.3,-223.4,-PI/2-.37);arrow(341,-227.1,PI/2);arrow(362.5,-218,0);arrow(347.5,-221.2,CA);
  K.floorText('일단 정지',{x:358.8,z:-226.7,y:G+.02,w:4.0,h:.85,rotY:PI/2,fg:'#e2bd37'});
  // Stop markings for the westbound exits, read facing W (#219/#225/#226):
  // a blue box with yellow bars before the NW exit, a second text past the drain.
  // floorText runs left-to-right along (cos r,-sin r): here along -RN, top to WSW.
  {const SR=Math.atan2(RN[1],-RN[0]),stop=(c,box)=>{
      const Q=(a,b)=>[c[0]+RD[0]*a+RN[0]*b,c[1]+RD[1]*a+RN[1]*b];
      if(box){const q=[Q(-2.1,-1.1),Q(2.1,-1.1),Q(2.1,1.1),Q(-2.1,1.1)];for(let i=0;i<4;i++)strip(q[i],q[(i+1)%4],.13,G+.013,0x2b6fd6);}
      for(const a of [-.62,.62])strip(Q(a,-.95),Q(a,.95),.09,G+.014,0xe2bd37);
      K.floorText('일단 정지',{x:c[0],z:c[1],y:G+.02,w:1.85,h:.62,rotY:SR,fg:'#e2bd37'});
    };
    stop(ro(329.2,1.5),true);stop(ro(323.2,4.6),false);}
  for(const [x,z] of [[324,-222.2],[328.2,-218.6],[333.4,-219.2],[339.5,-218.1],[344.9,-225.2],[349.5,-211.6],[354.2,-213.2],[360,-222]]){
    box(x,z,G,.48,.045,.48,0x4a4d43,false);
    const n=8,base=.22,top=.055,h=.76,poly=[];for(let i=0;i<n;i++)poly.push([Math.cos(i*PI/4),Math.sin(i*PI/4)]);
    for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];K.quad(0xcc673e,[[x+a[0]*base,G+.045,z+a[1]*base],[x+b[0]*base,G+.045,z+b[1]*base],[x+b[0]*top,G+h,z+b[1]*top],[x+a[0]*top,G+h,z+a[1]*top]],[a[0],.2,a[1]]);}
    K.cyl({x,z,y:G+.48,r:.12,h:.12,seg:8,mat:0xe6e6db,solid:false});
  }
  // Parked vehicles along the north (entrance) face, parallel to it, with the
  // black rubber mat and the striped cone in front (#220/#223).
  K.vehicle({x:335.3,z:-216.6,y:G,rotY:PI/2+.4,kind:'car',color:0x242e37});
  K.vehicle({x:330.4,z:-214.9,y:G,rotY:PI/2+.4,kind:'car',color:0xe8e9e3});
  box(334.6,-219.4,G,3.2,.02,1.5,0x22262a,false,.4);
  // Hand-wash bay: a black tarp on a light frame in front of the west wall,
  // SSW of pump 33 (#223-#225). Visual only; the lane past it stays open.
  {const TA=.4,tc=[322.7,-213.6],c=Math.cos(TA),s=Math.sin(TA),P=(u,v)=>[tc[0]+u*c+v*s,tc[1]-u*s+v*c];
    for(const u of [-2.2,2.2])for(const v of [-2.6,0,2.6]){const q=P(u,v);K.cyl({x:q[0],z:q[1],y:G,r:.035,h:2.85,seg:6,mat:0x8d9696,solid:false});}
    const q=P(0,0);box(q[0],q[1],2.9,4.7,.08,5.5,0x1b1f22,false,TA);
    for(const u of [-2.25,2.25]){const e=P(u,0);box(e[0],e[1],1.9,.04,1.05,5.5,0x22272b,false,TA);}
    const bk=P(0,2.75);box(bk[0],bk[1],.9,4.5,2.05,.04,0x1d2226,false,TA);
    const cv=P(.2,-.4);K.vehicle({x:cv[0],z:cv[1],y:G,rotY:TA,kind:'car',color:0x2a4f8c,solid:false});}

  // West boundary: the white wall with teal coping runs parallel to the lot
  // edge (bearing ~157), just west of the service lane, and stops short of
  // 신반포로 to leave the west entry open. The pole stands ~1 m in front of
  // it (ray from #224/#225/#226 at bearing 245, panel ~20 m away).
  const WD=[.391,.921],WN=[.921,-.391],W0=[314.3,-222.2],WP=t=>[W0[0]+WD[0]*t,W0[1]+WD[1]*t],WR=Math.atan2(WN[0],WN[1]);
  const wall=(a,b)=>{
    K.wall(...a,...b,G,1.35,{thick:.22,mat:0xe3e4dc});
    K.wall(...a,...b,1.35,1.55,{thick:.28,mat:0x168c99});
  };
  wall(WP(0),WP(14.2));wall(WP(20.5),WP(30.5));
  const wallSign=(text,t,y,w,h,bg,fg)=>{const q=WP(t);K.sign(text,{x:q[0]+WN[0]*.14,z:q[1]+WN[1]*.14,y,w,h,rotY:WR,bg,fg});};
  wallSign(['2026년 1월 1일 기계세차 요금','세차장 이용 안내'],1.4,.94,2.6,.64,'#ecece0','#73574e');
  wallSign(['세차장 진입 안내','손세차 · 기계세차'],4.3,.86,1.25,.95,'#f2efe4','#c0395a');
  wallSign('주입구',8.0,.72,.55,.24,'#f2efe4','#333c3b');
  wallSign(['협정차량 파손시 손해배상 불가','세차중 핸드폰 사용 절대 금지'],10.6,.92,1.7,.55,'#f4f1ea','#c52f3c');
  wallSign('손세차',24,.93,2.2,.55,'#f2efe4','#222d2e');
  wallSign('기계세차',27,.9,1.8,.5,'#f2efe4','#333c3b');
  for(const dt of [-.25,0,.25]){const q=WP(8.9+dt);K.cyl({x:q[0]+WN[0]*.3,z:q[1]+WN[1]*.3,y:G,r:.045,h:4.8,seg:8,mat:0x2ea5b2,solid:false});}
  // Pole sign: twin posts, white GS panel over the teal band, KIXX below
  // (#225 heights: panel 5.45-7.45 m, KIXX 4.38-4.82 m). Text only, no logo
  // artwork (PLACE_API sign rule); prices are not invented.
  const PL=WP(2.3),pole=[PL[0]+WN[0]*.95,PL[1]+WN[1]*.95],PR=WR;
  const pq=(a,y,w,h,d,mat,solid=false)=>{box(pole[0]+WD[0]*a,pole[1]+WD[1]*a,y,w,h,d,mat,solid,PR);};
  for(const a of [-.92,.92])pq(a,G,.15,7.55,.15,0x16949f,true);
  pq(0,7.5,2.05,.16,.18,0x16949f);
  pq(0,5.45,1.95,2.0,.16,0xe5e5df);pq(0,5.45,1.98,.5,.19,0x168e9b);pq(0,4.38,1.85,.44,.15,0xe3561d);
  for(const side of [-1,1]){
    const o2=[pole[0]+WN[0]*side*.11,pole[1]+WN[1]*side*.11],ry=WR+(side<0?PI:0);
    K.sign('GS',{x:o2[0],z:o2[1],y:6.62,w:1.2,h:.78,rotY:ry,bg:'#f3f2e9',fg:'#1b8492',bold:true});
    K.sign('GS칼텍스',{x:o2[0],z:o2[1],y:5.7,w:1.75,h:.4,rotY:ry,bg:'#168e9b',fg:'#fff',bold:true});
    K.sign('KIXX prime',{x:o2[0],z:o2[1],y:4.6,w:1.7,h:.34,rotY:ry,bg:'#e3561d',fg:'#fff',bold:true});
  }
}

// The yard under the garden deck meets the 사평대로 bank along one straight terrain grid line: every
// low survey node beside the bank lies on it, and every sloping terrain cell lies south of it. Past the
// bank the line turns round the east end of the deck to its end face at station 396.5. A concrete wall
// on this line closes the hollow under the deck and hides the slope from the yard. Its face stops
// 0.25 m under whatever is built above, so the deck, its banks and their ramps stay as they are.
// The player has no head collision, so anyone who steps off a kerb onto bare ground could walk on
// under a bank that is only waist high. Collision lines along the foot of the bank and at the deck's
// west end stop that. Every wall here stands 1.6 m tall, above a jump, where the surface over it
// allows, and never more than 0.45 m over the surface, so people walking on the bank are not stopped.
function buildYardWall(K) {
  if (!exteriorReliefEnabled()) return;
  const conc={tex:'concrete',color:0xb9b4ab};
  const at=(x,z)=>({x,z,ground:relief(x,z),over:K.phys.support(x,z,60).y});
  const stop=p=>p.ground+Math.min(p.over+.45,Math.max(1.6,p.over-.25));
  const run=(line,faced)=>{
    let u=0;
    for(let k=1;k<line.length;k++){
      const a=line[k-1], b=line[k], L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(L)), step=L/n;
      const nx=(b[1]-a[1])/L, nz=(a[0]-b[0])/L; // the yard side (north-west)
      let p=at(...a);
      for(let i=1;i<=n;i++,u+=step){
        const q=at(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n), over=Math.min(p.over,q.over);
        if(over>(faced?.6:.05)) K.phys.addWall(p.x,p.z,q.x,q.z,Math.min(p.ground,q.ground)-.3,Math.min(stop(p),stop(q)),.1,'streets');
        if(faced&&over>1){
          const v=[[p.x,p.ground-.3,p.z],[q.x,q.ground-.3,q.z],[q.x,q.ground+q.over-.25,q.z],[p.x,p.ground+p.over-.25,p.z]];
          const uv=v.map(([,y],m)=>[(u+(m===1||m===2?step:0))/3,y/3]);
          K.quad(conc,v,[nx,0,nz],uv); K.quad(conc,v,[-nx,0,-nz],uv);
        }
        p=q;
      }
    }
  };
  K.withTerrainSurface(0,()=>{
    run([[225,125],[435,20],[440,10],[441.73,-2.44]],true);
    run([gardenPoint(140,56.5),gardenPoint(360,56.5),gardenPoint(382,53),gardenPoint(383,49.6)],false);
    run([gardenPoint(0,52.5),gardenPoint(0,56.6)],false);
  });
}

// Ground-level route from the bus yard through the subway forecourt
// to the east wing. Both well cutouts include their end parapets.
function buildFamilleWalk(K) {
  const paving='garden-grey-paving', stone={tex:'concrete',color:0xc6b9aa};
  const steel=0x9ca8a9, dark=0x383c3b, amber=0xefbd38;
  const rect=(x,z,u,v)=>[[x,z],[u,z],[u,v],[x,v]];
  const box=(x,y,z,w,h,d,mat,solid=false,rotY=0)=>K.box({x,y,z,w,h,d,mat,solid,rotY});
  const post=(x,z,y,h,r,mat=steel,solid=false)=>K.cyl({x,y,z,h,r,mat,seg:10,solid});
  const base=.08, upper=base+familleWalkRise;
  const granite={tex:'concrete',color:0xab8980};
  K.texture('famille-walk-dots',96,96,(g,w,h)=>{
    g.fillStyle='#ba872c';g.fillRect(0,0,w,h);
    g.fillStyle='#efbd38';g.fillRect(1,1,w-2,h-2);
    for(let i=12;i<w;i+=24) for(let j=12;j<h;j+=24){
      for(const k of [1,0]){
        g.fillStyle=k?'#ad7722':'#ffcf52';
        g.beginPath();g.arc(i+k,j+2*k,7,0,Math.PI*2);g.fill();
      }
    }
  },[.3,.3]);
  // Two backlit dining cards at the bottom of the forecourt steps.
  for(const [key,bg] of [['bowl','#833d2e'],['coffee','#336151']]){
    K.texture('famille-card-'+key,256,256,(g,w,h)=>{
      g.fillStyle=bg;g.fillRect(0,0,w,h);
      const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
      disc(134,139,102,'#311e1c');disc(128,128,103,'#f4e5c4');
      if(key==='coffee'){
        disc(128,128,78,'#ceb396');disc(192,127,24,'#fff6dd');disc(128,128,67,'#fff6dd');
        disc(128,128,59,'#542d1d');disc(128,128,54,'#ad6132');
        for(let i=-3;i<=3;i++){
          disc(128+i*7,123+Math.abs(i)*3,12,'#fff3d9');
          disc(128+i*6,116+Math.abs(i)*3,9,'#ad6132');
        }
        disc(128,115,9,'#fff3d9');
      }else{
        disc(128,128,89,'#b6643d');
        for(let i=0;i<13;i++){
          g.beginPath();g.arc(128+9*Math.sin(i),128+8*Math.cos(i),36+3*i,i*.9,i*.9+5.64);
          g.strokeStyle='#efce8f';g.lineWidth=4;g.stroke();
        }
        for(let i=0;i<15;i++)disc(96+13*Math.sin(i*7),90+i*4,8,i%2?'#65905d':'#3b6448');
        disc(146,135,31,'#fefadb');disc(145,133,18,'#edac30');
        g.fillStyle='#311b17';g.rotate(-.38);g.fillRect(92,181,165,6);g.fillRect(89,193,164,6);
      }
    },[1,1]);
  }
  const warning=(x,z,w,h)=>K.hpoly('famille-walk-dots',rect(x-w/2,z-.3,x+w/2,z+.3),h+.009);
  const rail=(a,b,z,y)=>{
    const count=Math.ceil((b-a)/1.6);
    for(let i=0;i<=count;i++)post(a+i*(b-a)/count,z,y,.96,.033);
    for(const h of [.34,.58,.94]) box((a+b)/2,y+h,z,b-a,.045,.048,steel);
    K.phys.addWall(a,z,b,z,y-.05,y+.98,.055,'streets');
  };

  K.withTerrainAnchor(45,135,()=>{
    // Flat local interiors do not have the survey ramp up to the top.
    if(!exteriorReliefEnabled()) {
      K.ramp(47.5,85,47.5,115,{w:35,ya:base,yb:upper,rails:false,mat:paving});
    }
    const finish={mat:paving,thick:upper+.04,edgeMat:stone,ceil:false};
    K.slab([[30,115],[65,115],[65,120],[49,120],[49,117],[42,117],[42,120],[30,120]],upper,finish);
    K.stairs(45.5,120.24,45.5,117,{ya:base,yb:upper,w:7,mat:stone,nosing:dark,railMat:steel});
    for(const [a,b] of [[30,42],[49,65]]){
      rail(a,b,119.82,upper);
      K.wall(a,120,b,120,-.03,upper,{mat:granite,thick:.14});
      for(let x=a+.5;x<b;x++)box(x,base,120.079,.018,1.53,.012,0x856f67);
      box((a+b)/2,upper-.1,120,b-a,.1,.28,stone);
    }
    for(const x of [30,65]) K.wall(x,115,x,120,base,upper,{mat:stone,thick:.12});
    for(const x of [42,49]) K.phys.addWall(x,117,x,120,0,upper,.05,'streets');
    for(const x of [42.6,44.05,46.95,48.4]){
      post(x,115.8,upper,.82,.068,steel,true);
      post(x,115.8,upper+.65,.06,.07,amber);
    }
    // Pave over the unused ground between the two wells. The subway
    // stair treads and their moving neighbours retain their own floors.
    // Follow the jambs of the recessed Famille entrance, so the plaza
    // surface does not bridge the stair or project into the vestibule.
    K.slab([[30,120],[42,120],[42,120.24],[49,120.24],[49,120],[65,120],[65,139.8],
      [58,144.3],[40,144.3],famillePoint(-9,3.37),famillePoint(-11.56,3.37),
      famillePoint(-11.56,.52),famillePoint(-5.26,.52),[30,141.4]],base,{mat:paving,thick:.09,ceil:false,
      holes:[rect(34.6,125.09,40.4,140.19),rect(52.21,124.09,58.01,139.19)]});
    warning(45.5,116.52,6.6,upper);
    warning(45.5,120.84,6.6,base);
    for(const [x,z] of [[37.5,124.25],[55.11,123.25]]){
      warning(x,z,5.4,base);
      K.hpoly(amber,rect(x-.15,122.25,x+.15,z-.3),base+.008);
    }
    K.hpoly(amber,rect(37.35,122.1,55.26,122.4),base+.008);
    K.hpoly(amber,rect(45.35,121.14,45.65,141.7),base+.008);
    K.hpoly(amber,rect(40.78,141.7,58.6,142),base+.008);
    K.hpoly('famille-walk-dots',[famillePoint(-11.66,.76),famillePoint(-12.08,.76),
      famillePoint(-12.08,3.13),famillePoint(-11.66,3.13)],base+.01);
    // Pair of black lightboxes left of the steps, ribbed vent to the right.
    for(const [x,title,detail] of [[39.5,'파미에스테이션','카페 · 레스토랑'],[40.92,'동관  2F','식당가  →']]){
      box(x,base,120.28,1.36,2.1,.26,dark,true);
      box(x,.18,120.42,1.2,1.9,.03,{tex:'emit',color:0xffe7bc});
      K.sign([title,detail],{x,z:120.45,y:1.69,w:1.14,h:.55,bg:'#f7ebd7',fg:'#3f352c'});
      K.quad(x<40?'famille-card-bowl':'famille-card-coffee',
        [[x-.51,.27,120.45],[x+.51,.27,120.45],[x+.51,1.29,120.45],[x-.51,1.29,120.45]],[0,0,1]);
    }
    box(53.8,upper,117.8,4,2.1,2.2,stone,true);
    for(let i=0;i<16;i++)box(53.8,upper+.16+i*.11,118.92,3.63,.077,.08,0x53575a);
    box(50,base,120.6,.73,1,.62,0xbc602e,true);
    box(50,1.08,120.6,.8,.12,.69,0xe69b39);
    box(50,.83,120.92,.54,.13,.025,dark);
  });
  // The third pier rises behind the Famille second-floor gallery wall.
  // Keep the whole shaft outside the aisle in front of Cha'R.
  for(const [x,z] of [[42.2,144.05],[49.9,144.6],[55.2,157.45],[60.5,178.7],[68.5,195.3]]){
    const h=hotelCourtDatum(x,z)+11.2-relief(x,z);
    box(x,0,z,.68,h,.68,stone,true);
    box(x,0,z,.75,.44,.75,dark);
    box(x,h-.54,z,1.52,.5,1.25,0x85817d);
  }
  K.sign('파미에스테이션   →',{x:46,z:143.5,y:3.4,w:5.9,h:.64,bg:'#2a4945',fg:'#fff5da',box:.1});
  box(46,3.72,143.5,6.2,.13,.48,0x494740);
  for(const x of [43.25,48.75])post(x,143.5,3.83,.99,.028,dark);
  buildExitThreeCourt(K,box);
  buildExitThreeWalk(K,box,post,stone,granite,steel);
}

// The street outside #3 is the lower level. The motor court and the
// footbridge each have their own datum. In particular, a pedestrian arriving
// at the foot of 831108566 is on neither upper deck.
function buildExitThreeCourt(K,box){
  const metal=0x414a47, edge=0xa59c85,stone='garden-grey-paving',dark=0x393936;
  const glow={tex:'emit',color:0xfff3cc},dots='famille-walk-dots',ribs='exit-3-guidance';
  const emit=c=>({tex:'emit',color:c});
  K.texture(ribs,128,128,(g,w,h)=>{
    g.fillStyle='#c88c27';g.fillRect(0,0,w,h);
    g.fillStyle='#e7b742';g.fillRect(1,1,w-2,h-2);
    for(let i=0;i<4;i++){
      g.fillStyle='#bc8122';g.fillRect(6+32*i,6,17,119);
      g.fillStyle='#f9cd63';g.fillRect(6+32*i,5,15,117);
      g.fillStyle='#ffdc87';g.fillRect(6+32*i,6,2,115);
    }
  },[.3,.3]);
  const strip=(a,b,width,y,mat,t=.022)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    box((a[0]+b[0])/2,y,(a[1]+b[1])/2,width,t,l,mat,false,Math.atan2(dx,dz));
  };
  // A small turn apron around the front edge of the well, stopping at
  // the public crossing. The west half leads to the next footway.
  const apron=[[46.31,179.21],[56.45,179.21],[57.68,181.97],[59.33,185.63],[59.74,188.1],
    [58.89,195],[56.9,196.87],[54.43,201.56],[48.17,203.59],[46.67,202.78],[46,193.65]];
  K.slab(apron,.052,{mat:stone,edge:false,under:false,ceil:false});
  const turn=[[56.72,179.21],[56.72,174.78],[58.29,174.24],[58.29,180.89],[57.98,182.53]];
  K.slab(turn,.058,{mat:stone,edge:false,under:false,ceil:false});
  for(const z of [181.14,181.28,185.53,186.04,192.88,193])strip([47.82,z],[57.59,z],.072,.057,0x85786b,.009);
  for(const x of [49.65,49.82,54.63,54.79])strip([x,181.33],[x,192.8],.05,.057,0x998773,.009);
  for(const x of [50.18,52.07,53.53])strip([x,179.61],[x,181.38],.29,.072,ribs,.016);
  strip([50.17,181.4],[56.93,181.4],.312,.071,ribs,.02);
  strip([56.93,181.4],[56.93,174.77],.312,.071,ribs,.02);
  for(const x of [50.18,52.07,53.53,56.93])box(x,.074,181.4,.602,.024,.592,dots);
  // The zebra runs across the service lane towards the existing three
  // risers. Only its two landings get raised pavers.
  strip([57.14,174.31],[57.73,175.68],.482,.174,dots,.021);
  const civil='exit-3-granite';
  K.texture(civil,512,512,(g,w,h)=>{
    const rand=K.rand(9141);
    g.fillStyle='#736557';g.fillRect(0,0,w,h);
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){
      const x=i*w/3,y=h*j/6;
      g.fillStyle=['#998375','#927969','#927f6d','#a28974','#a18a77'][Math.floor(rand()*5)];
      g.fillRect(x+1,y+1,w/3-2,h/6-2);g.fillStyle='#ffffff48';
      g.fillRect(x+1,y+1,w/3-2,1.4);g.fillRect(x+1,y+1,1.4,h/6-2);
    }
    for(let i=0;i<28000;i++){
      g.fillStyle=i%3?'#ddd3c52f':'#43333238';
      g.fillRect(rand()*w,rand()*h,1+1.7*rand(),1.65);
    }
  },[3,3]);
  // The retaining cheeks on the west side remain clear of the Famille
  // ramp. Finish this side only, leaving the garage and dining openings.
  const wx=z=>46.38+.065*(z-183.55);
  for(let i=0;i<8;i++){
    const z=185.21+3.12*i,x=wx(z)+.24;
    if(i<4 || i>5){
      box(x,0,z,.238,3.11,3.118,civil,false,.065);
      box(x+.044,3.12,z,.337,.09,3.147,edge,false,.065);
    }
    box(x+.024,3.212,z,.296,2.69,3.099,metal,false,.065);
    for(let l=0;l<15;l++)box(x+.154,3.247+l*.175,z,.177,.073,3.086,0x73746b,false,.065);
    box(x+.079,5.93,z,.198,.186,3.17,dark,false,.065);
    box(x+.14,6.15,z,.158,3.42,3.074,0xb5b0a7,false,.065);
    box(x+.214,6.15,z-1.507,.072,3.42,.079,0x8c8b7c);
  }
  // Tiered beds are on the far side of the path, not on the crossing.
  function bed(x,z,w,d,rot,tree=false){
    const C=Math.cos(rot),S=Math.sin(rot);
    const B=(u,v,y,a,b,t,mat,solid=false)=>box(x+C*u+S*v,y,z-S*u+C*v,a,t,b,mat,solid,rot);
    B(0,0,0,w,d,.72,civil,true);
    B(0,0,.72,w+.066,d+.066,.095,0xd0bda6);
    B(0,0,.816,w-.191,d-.191,.034,0x4a392d);
    if(tree)K.tree(x,z,{h:5.82,y:.83,kind:'zelkova'});
    const columns=Math.max(1,Math.floor(w/.63)),rows=Math.max(1,Math.floor(d/.63));
    for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
      const a=(i+.5-columns*.5)*.598,b=(j+.5-rows*.5)*.598;
      if(tree&&Math.hypot(a,b)<.41)continue;
      const id=i+j*columns;
      K.dome({x:x+a*C+b*S,y:.84,z:z-a*S+b*C,rx:.424,ry:.32+.156*Math.sin(7.24*id),seg:7,rings:3,
        mat:[0x435d3b,0x34492c,0x5a7035,0x67773a,0x3e573a][(id*7)%5]});
    }
    for(const a of [-1,1])B((w/2+.022)*a,0,.587,.018,d-.2,.03,emit(0xffe1af));
  }
  for(const [z,d] of [[186.46,4.934],[191.84,4.934],[195.07,1.12],[204.24,2.02]]){
    bed(wx(z)+1.244,z,1.774,d,.065,d>2.1);
  }
  for(let i=0;i<5;i++){
    const x=51.6+i*4.104,z=206.11-i*.99;
    bed(x,z,3.94,1.92,.237,i%2===0);
  }
  // Follow the back of the planting instead of stretching the road's
  // tessellated green bank across a full storey of exposed grade.
  const backing=[[46.96,210.1],[53.41,208.79],[59.8,206.92],[65.89,204.61],[71.19,203.97]];
  for(let k=1;k<backing.length;k++){
    const a=backing[k-1],b=backing[k];
    const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const direction=Math.atan2(a[1]-b[1],b[0]-a[0]);
    const n=Math.ceil(span/2.51);
    for(let l=0;l<n;l++){
      const t=(l+.5)/n,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]);
      const panel=span/n;
      const wall=(off,y,w,h,d,m)=>box(x-Math.sin(direction)*off,y,z-Math.cos(direction)*off,w,h,d,m,false,direction);
      // Keep each joint plumb on the bank, with the upper coping a
      // little below street height. None of these boards supports traffic.
      const y=relief(x,z),h=(exteriorReliefEnabled()?gardenSurveyY(17.69)-.83:10.4)-y;
      K.withTerrainSurface(y,()=>{
        wall(0,-.58,panel+.043,h+.58,.34,'garden-stone-panels');
        const dx=panel*.5*Math.cos(direction),dz=-panel*.5*Math.sin(direction);
        K.phys.addWall(x-dx,z-dz,x+dx,z+dz,-.62,h-.19,.238,'streets');
        wall(.16,0,panel-.012,2.18,.214,civil);
        wall(.163,2.17,panel+.015,.121,.301,edge);
        wall(.166,h-.242,panel+.041,.233,.34,metal);
        for(const gap of [2.99,4.75,6.53,8.26])if(gap<h-.29)
          wall(.176,gap,panel-.04,.039,.042,0x776d5d);
        const xx=x-(panel/2)*Math.cos(direction),zz=z+(panel/2)*Math.sin(direction);
        box(xx,0,zz,.163,h-.201,.57,metal,false,direction);
      });
    }
  }
  // Shallow transverse girders and coffered soffit at the south end.
  // The upper street owns the structural slab and the road itself.
  const H=(x,z)=>hotelCourtDatum(x,z)+11.18-relief(x,z);
  for(const [x,z] of [[49.6,193.93],[50.45,203.34],[62.52,202.36]]){
    const h=H(x,z);
    box(x,0,z,.739,h,.72,metal,true);
    box(x,.1,z,.86,.47,.86,civil);
    box(x,h-.76,z,1.22,.742,1.28,0xa8a59d);
    box(x,.55,z,.764,.097,.764,edge);
  }
  K.withTerrainSurface(hotelCourtDatum,()=>{
    for(let i=0;i<8;i++){
      const z=180.13+3.489*i,x0=wx(z)+.14,x1=Math.min(65.2+(z-182)*.48,68.53-(Math.max(0,z-200)*1.75));
      box((x0+x1)/2,10.462,z,x1-x0,.703,.349,0x898c87);
      box((x0+x1)/2,10.434,z,x1-x0+.051,.082,.498,0x676962);
      for(let x=x0+3;x<x1-1;x+=4.05){
        box(x,10.332,z,2.378,.134,.272,0x3f484a);
        box(x,10.318,z,2.314,.026,.232,glow);
      }
    }
    for(const x of [51.2,56.55,60.28]){
      box(x,10.799,192,.17,.225,27.17,0x69685e);
      box(x+.19,10.779,192,.081,.16,27.16,0xbbbbb1);
    }
  });
  for(const [x,z] of [[51.3,183.18],[51.9,192.51],[58.21,198.8]])K.streetLight?.(x,H(x,z)-1.03,z,.39);
  // A lighted walk to the spiral. Gate lettering faces the approaching
  // pedestrian at street height, separate from the overhead hotel signs.
  const signX=57.217,signZ=180.186;
  for(const x of [signX-.925,signX+.925]) {
    box(x,2.969,signZ,.035,H(x,signZ)-3.01,.035,metal);
    box(x,2.68,signZ,.055,.812,.05,metal);
  }
  box(signX,2.368,signZ,2.88,.717,.143,0x283d3a);
  for(const side of [-1,1])K.sign(side>0?['센트럴씨티보도육교  →','서울성모병원']:['고속터미널역  3번 출구  →','파미에스테이션  →'],{
    x:signX,z:signZ,y:2.731,w:2.73,h:.604,bg:null,fg:'#fff6e2',rotY:side<0?Math.PI:0,offset:.08});
}

// Crossing 831108566, facing the footbridge. The open smoking bay runs
// parallel to the road. The through path is outside the row of planters.
function buildExitThreeWalk(K,box,post,stone,granite,steel) {
  const rot=Math.atan2(5.92,13.65),c=Math.cos(rot),s=Math.sin(rot);
  const p=(u,v)=>[64+u*c+v*s,171.63-u*s+v*c];
  const quad=(a,b,d,e)=>[p(a,b),p(d,b),p(d,e),p(a,e)];
  const block=(u,v,y,w,d,h,mat,solid=false)=>{
    const [x,z]=p(u,v);box(x,y,z,w,h,d,mat,solid,rot);
  };
  const level=.56, mat='jw-court-granite', dark=0x343736;
  K.stairs(...p(-1.35,0),...p(-.18,0),{w:4.8,ya:.05,yb:level,mat:stone,nosing:0x746961,rails:false});
  // The east lift opens on the pavement, below the garden terrace. Keep
  // the cabin and canopy level and fan the two ramps into that landing.
  const taper=6.1,threshold=10.25,landing=-13.35,shoulder=-9.3;
  K.slab([p(-.18,-16),p(taper,-16),p(taper,shoulder),p(11,shoulder),p(11,3.3),p(-.18,3.3)],
    level,{mat,thick:.65,edgeMat:granite,ceil:false});
  K.ramp(...p((taper-.18)/2,-16),...p((taper-.18)/2,-23),{w:taper+.18,ya:level,yb:.05,mat,rails:false});
  K.ramp(...p(11,(shoulder+3.3)/2),...p(15.8,(shoulder+3.3)/2),{w:3.3-shoulder,ya:level,yb:.05,mat,rails:false});
  const sat=t=>Math.max(0,Math.min(1,t));
  function paving(left,right,from,to,height){
    const poly=quad(left,from,right,to);
    const support=K.phys.addSurface(poly,0,{tag:'streets'}),terrain=support.heightOffset;
    support.heightOffset=(x,z)=>{
      const dx=x-64,dz=z-171.63;
      return (terrain?.(x,z)??0)+height(dx*c-dz*s,dx*s+dz*c);
    };
    const columns=Math.ceil((right-left)/.668),rows=Math.ceil((to-from)/.668);
    const du=(right-left)/columns,dv=(to-from)/rows;
    for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
      const u=left+i*du,v=from+j*dv;
      const a=(height(u+du,v+dv/2)-height(u,v+dv/2))/du;
      const b=(height(u+du/2,v+dv)-height(u+du/2,v))/dv;
      const n=Math.hypot(1,a,b),patch=[[u,v],[u+du,v],[u+du,v+dv],[u,v+dv]];
      K.quad(mat,patch.map(([x,z])=>{
        const pt=p(x,z);return [pt[0],height(x,z),pt[1]];
      }),[(-a*c-b*s)/n,1/n,(a*s-b*c)/n],patch.map(([x,z])=>[(-z-16)/3.6,(x+.18)/3.6]));
    }
  }
  const eastHeight=(u,v)=>{
    const t=sat((u-taper)/(threshold-taper)),q=sat((v-landing)/(shoulder-landing));
    const h=.05+(level-.05)*Math.min(1,(v+23)/7,(15.8-u)/4.8);
    return h*(1-t*(1-q));
  };
  // Split at each change in grade and leave the zero-height area to the
  // existing ground and cabin mesh to avoid two coplanar floors.
  paving(taper,threshold,-23,-16,eastHeight);
  paving(taper,threshold,-16,landing,eastHeight);
  for(const [a,b] of [[taper,threshold],[threshold,11],[11,15.8]])paving(a,b,landing,shoulder,eastHeight);
  for(const [a,b] of [[-23,-16],[-16,-12]]){
    paving(-3.78,-.18,a,b,(u,v)=>.05+(level-.05)*(u+3.78)/3.6*Math.min((v+23)/7,(-12-v)/4));
  }
  K.ramp(...p(5.41,3.3),...p(5.41,7),{w:11.18,ya:level,yb:.05,mat,rails:false});
  for(const [u,y] of [[-1.79,.064],[.32,level+.01]])
    K.hpoly('famille-walk-dots',quad(u-.3,-2.4,u+.3,2.4),y);
  for(const [a,b] of [[-16,-2.4],[2.4,3.3]]){
    block(.15,(a+b)/2,0,.66,b-a,level+.41,granite,true);
    block(.15,(a+b)/2,level+.41,.76,b-a,.08,stone);
  }
  const planter=(u,v,w,d)=>{
    block(u,v,level,w,d,.51,0x49372b,true);
    for(let i=0;i<4;i++) block(u,v,level+.04+i*.119,w+.025,d+.025,.104,0x845538);
    block(u,v,level+.51,w-.06,d-.06,.035,0x383929);
    for(const off of [-.32,.32]) {
      const [x,z]=p(u+off*w,v+off*d);
      for(let i=0;i<3;i++)K.dome({x,z,y:level+.52+i*.33,rx:.24-i*.036,ry:.92+.21*off,seg:7,rings:4,mat:[0x264b34,0x345d39,0x477447][i]});
    }
  };
  for(let i=0;i<6;i++)planter(4.85,-15+i*1.63,.58,1.55);
  for(let i=0;i<3;i++)planter(1.08+i*1.02,-4.15,.98,.61);
  for(let i=0;i<5;i++){
    block(.81,-14.65+2.23*i,level,.77,2.23,1.28,{tex:'grass',color:0x52613c},true);
    if(i%2===0)K.tree(...p(.81,-14.65+2.23*i),{y:level,h:3.23,kind:'pine'});
  }
  for(const v of [-13.1,-7.1]){
    for(const dv of [-1.55,1.55]) block(1.58,v+dv,level,.4,.14,.39,dark);
    for(const u of [1.39,1.56,1.73])block(u,v,level+.39,.15,4.2,.065,0x75452b,true);
  }
  for(const v of [-14,-11.48,-8.96,-6.44]){
    const [x,z]=p(3.19,v);
    post(x,z,level,.81,.146,steel,true);
    post(x,z,level+.81,.053,.16,dark);
    post(x,z,level+.864,.04,.18,steel);
    post(x,z,level+.905,.008,.117,dark);
  }
  const [x,z]=p(3.55,-4.14);
  post(x,z,level,1.78,.038,dark);
  K.sign('흡연구역',{x,z,y:level+1.64,w:1.37,h:.43,rotY:rot,twoSided:true,bg:'#28534c',fg:'#ffffff',box:.07});
  const [lx,lz]=p(.35,-2.91);
  post(lx,lz,level,3.48,.07,dark);
  post(lx,lz,level+3.48,.24,.19,{tex:'emit',color:0xfff0cf});
  post(lx,lz,level+3.72,.09,.31,dark);
}

// Two levels alongside the same retaining bank. The upper pavement follows
// the garden. This lower walk starts at the Exit 3 court and stays to the
// north of the bank on the way to the stairs. The link below the turn in
// the service drive is reconstructed, not a surveyed entrance.
function buildLowerPromenade(K,beam){
  const run=.065,scale=Math.hypot(1,run),angle=Math.atan2(.4448,.89563)-Math.atan(run);
  const P=(s,q)=>gardenPoint(s,q+(s+104)*run);
  const base=relief(52,188);
  const top=exteriorReliefEnabled()?gardenSurveyY(17.69)+.685:11.59;
  const h=(d)=>base+d*(top-base)/10.93;
  const level=35.15,w=3.55;
  const granite='garden-grey-paving',strip='garden-stone-panels';
  const graniteWall='exit-3-granite',dark=0x474642,metal=0x726659;
  const light={tex:'emit',color:0xffe7bd};
  // Three landings break the ascent. Support and visible slab are built
  // on the same world plane to keep the sloping bank out of the footway.
  const knots=[
    [-40.6,37.12,h(.13)],[-47,36.62,h(.18)],[-60,level,h(.32)],
    [-77,level,h(1.19)],[-96,level,h(2.48)],[-104,level,h(3.1)],
    [-112.3,level,h(4.43)],[-114,level,h(4.43)],
    [-121.2,level,h(7.98),1],[-122.87,level,h(7.98)],[-130.49,level,top,1]
  ];
  const cross=(s,q,off)=>P(s-run*off/(scale*scale),q+off);
  const loc=(s,q,y,v=0)=>{const [x,z]=cross(s,q,v);return [x,y,z]};
  const plate=(s,q,y,d,width,depth,height,mat)=>{
    const [x,z]=cross(s,q,d);K.box({x,z,y,w:width,h:height,d:depth,rotY:angle,mat,solid:false});
  };
  K.withTerrainSurface(0,()=>{
    // Those crossing under the hotel access lane must see an underside,
    // even when the carriageway is drawn front-side only from the street.
    const roof=exteriorReliefEnabled()?gardenSurveyY(17.69)+.16:11.04;
    const line=(s,q)=>{const [x,z]=P(s,q);return [x,roof,z]};
    K.quad('concrete',[line(-114.23,32.82),line(-107.48,32.82),
      line(-107.48,37.62),line(-114.23,37.62)],[0,-1,0]);
    for(const s of [-113.78,-110.9,-107.92]){
      plate(s,level,roof-.45,0,.366,4.86,.48,metal);
      plate(s,level,roof-.481,0,.27,3.48,.035,light);
    }
    // Street-facing frame at the end of the lower court.
    for(const side of [-1,1]){
      plate(-47.01,36.62,base+.054,side*2.11,.52,.42,3.097,graniteWall);
      plate(-47.01,36.62,base+.76,side*2.11,.592,.51,.078,metal);
    }
    plate(-47.01,36.62,base+2.707,0,.581,5.13,.492,dark);
    plate(-47.01,36.62,base+2.666,0,.247,3.39,.041,light);
    const [ex,ez]=P(-47.01,36.62);
    plate(-47.02,36.62,base+.032,-2.787,.295,1.082,2.765,graniteWall);
    plate(-47.02,36.62,base+.032,2.394,.295,.279,2.765,graniteWall);
    // Faceted buttresses carry the long outer edge back toward the
    // western driveway without a single block floating over the street.
    for(const s of [-51.5,-60.8,-70.1,-79.4,-88.7,-98]){
      const q=31.58,[x,z]=P(s,q),ground=relief(x,z);
      const high=hotelCourtDatum(x,z)+11.26;
      plate(s,q,ground-.36,0,.814,.831,high-ground+.36,0xa7a298);
      K.phys.addWall(x-.04,z,x+.04,z,ground-.36,high-.39,.481,'streets');
      plate(s,q,ground-.16,0,1.024,1.028,.895,graniteWall);
      plate(s,q,high-1.08,0,1.19,1.23,.871,metal);
      plate(s,q,high-.38,0,1.251,9.64,.44,0x8c877f);
      for(const off of [1.6,3.54]){
        plate(s,q,high-.451,off,.82,.24,.083,dark);
        plate(s,q,high-.477,off,.746,.201,.03,light);
      }
    }
    for(const side of [1,-1]){
      K.sign(side>0?'↑  사평대로    |    파미에스테이션':'고속터미널역    |    3번 출구  ↑',
        {x:ex,y:base+2.946,z:ez,w:3.63,h:.368,bg:null,fg:'#fbf6e6',offset:.299,rotY:angle+side*Math.PI/2});
    }
    for(let j=1;j<knots.length;j++){
      const [a,l,ya]=knots[j-1],[b,r,yb,stairs]=knots[j];
      const start=P(a,l),end=P(b,r);
      const place=(t,off,d)=>loc(a+(b-a)*t,l+(r-l)*t,ya+(yb-ya)*t+d,off);
      const plane=(d,u,v,mat)=>{
        const verts=[place(0,u,d),place(0,v,d),place(1,v,d),place(1,u,d)];
        K.quad(mat,verts,[0,1,0],[[a/3,u/3],[a/3,v/3],[b/3,v/3],[b/3,u/3]]);
      };
      if(stairs){
        K.stairs(...start,...end,{ya,yb,w,rails:false,mat:strip,nosing:0xc5af73});
        for(const [s,y] of [[a+.39,ya],[b-.39,yb]])
          plate(s,level,y+.011,0,.55,w-.31,.014,'famille-walk-dots');
      }else{
        plane(0,-w/2,w/2,granite);
        for(const k of [-1,1])plane(.009,k*1.43,k*1.52,strip);
        const len=Math.hypot(end[0]-start[0],end[1]-start[1]);
        const dx=(end[0]-start[0])*.022/len,dz=(end[1]-start[1])*.022/len;
        K.phys.addRamp(start[0]-dx,start[1]-dz,end[0]+dx,end[1]+dz,w/2+.036,ya,yb,{tag:'streets'});
      }
      for(const k of [-1,1]){
        const side=k*w/2,embedded=k>0&&j>=2&&j<=7;
        if(k===1&&(stairs || j===9)){
          const panel=(t,y)=>place(t,side+.08,y);
          const left=panel(0,0),right=panel(1,0);
          const high=top-.275;
          K.quad(graniteWall,[[left[0],ya-.87,left[2]],[right[0],yb-.87,right[2]],
            [right[0],high,right[2]],[left[0],high,left[2]]],[-.445,0,-.896],
            [[a/3,(ya-.87)/3],[b/3,(yb-.87)/3],[b/3,high/3],[a/3,high/3]]);
          K.quad('concrete',[[left[0],high,left[2]],[right[0],high,right[2]],
            loc(b,level,high,.173+side),loc(a,level,high,.173+side)],[0,-1,0]);
        }
        const lo=place(0,side,-.21),hi=place(1,side,-.21);
        const normal=[.445*k,0,.896*k];
        K.quad(graniteWall,[[lo[0],lo[1]-4,lo[2]],[hi[0],hi[1]-4,hi[2]],
          place(1,side,.01),place(0,side,.01)],normal,[[a/3,0],[b/3,0],[b/3,1.4],[a/3,1.4]]);
        if(j===1)continue;
        const foot=place(0,side,0),endFoot=place(1,side,0);
        K.phys.addWall(foot[0],foot[2],endFoot[0],endFoot[2],ya-1.21,ya+1.13,.075,'streets',yb-ya);
        const n=Math.ceil((a-b)/1.88);
        if(embedded){
          const H=j<=3?3.08:2.67;
          const wallTop=(t)=>place(t,side,H);
          K.quad(graniteWall,[lo,hi,wallTop(1),wallTop(0)],normal.map(c=>-c),
            [[a/3,0],[b/3,0],[b/3,H/3],[a/3,H/3]]);
          for(const [y,size,mat] of [[.36,.051,metal],[H,.086,dark],[H-.187,.025,light]])
            beam(place(0,side,y),place(1,side,y),size,mat);
          for(let j=0;j<n;j++){
            const t=j/n;
            plate(a+(b-a)*t,l+(r-l)*t,ya+(yb-ya)*t,side,.081,.121,H,dark);
          }
        }
        const v=side-k*.122;
        for(let i=0;i<=n;i++){
          const t=i/n;
          plate(a+(b-a)*t,l+(r-l)*t,ya+(yb-ya)*t-.093,v,.064,.064,1.104,metal);
        }
        for(const [y,size] of [[.145,.032],[.635,.025],[1.005,.051]])
          beam(place(0,v,y),place(1,v,y),size,metal);
      }
    }
    // Tie to the south promenade while the bank falls away again at the
    // north corner of the round building. The landing has a full parapet.
    // The triangular edge of the pavilion garden crosses the corner of
    // this landing. Mitre the parapet around it, clear of the existing rail.
    const p=[P(-130.48,33.31),P(-130.48,38.73),P(-135.46,38.73),
      P(-135.46,36.74),P(-132.67,33.31)];
    K.slab(p,top,{mat:granite,thick:.37,edgeMat:metal,under:'concrete'});
    for(const [i,j] of [[0,4],[4,3],[3,2]]){
      K.wall(...p[i],...p[j],top,top+.88,{thick:.24,mat:graniteWall});
      K.wall(...p[i],...p[j],top+.88,top+1.07,{thick:.31,mat:0xc7bbaf});
    }
    // Recessed lights and protective posts on the open side of the walk.
    for(let j=2;j<knots.length;j++){
      const [a,l,ya]=knots[j-1],[b,r,yb]=knots[j],n=Math.max(1,Math.floor((a-b)/6.4));
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,s=a+(b-a)*t,q=l+(r-l)*t,y=ya+(yb-ya)*t;
        plate(s,q,y-.42,-1.76,.184,.177,3.23,dark);
        plate(s,q,y+2.69,-1.23,.225,1.24,.158,dark);
        plate(s,q,y+2.669,-1.1,.174,.914,.026,light);
        const [x,z]=cross(s,q,-1.1);
        // Street lights are registered in local metres even inside
        // withTerrainSurface. Subtract the terrain exactly once here.
        K.streetLight?.(x,y+2.66-relief(x,z),z,.113);
      }
    }
  });
}

// The west approach to the court meets path 1481658411 at its second
// node. Keep people at road height across that node. Directly draping the
// walk onto the terrain made a five-metre plunge just past the junction.
function buildGardenPromenade(K,beam){
  const rise=.065, P=(s,q)=>gardenPoint(s,q+(s+104)*rise);
  const angle=Math.atan2(.4448,.89563)-Math.atan(rise);
  const span=Math.hypot(1,rise);
  const at=(s,q,y,w,d,h,mat,solid=false)=>{
    const [x,z]=P(s,q);
    K.box({x,y,z,w:w*span,d,h,mat,rotY:angle,solid});
  };
  const band=(a,b,u,v)=>[P(a,u),P(b,u),P(b,v),P(a,v)];
  const granite='jw-court-granite',cap=0xe1ccbc,trim=0x856858;
  const frame=0x554c48,bronze=0xa3876c,illuminated={tex:'emit',color:0xffefd2};
  const exterior=exteriorReliefEnabled();
  // Take over only this OSM way from the city renderer. Preserve its
  // western run on the ground up to the foot of the Famille pavilion.
  const site=K.osm.roads.find(item=>item.id===1481658411);
  if(site){
    const route=[...site.pts.slice(0,-3),P(-137.45,39.44)];
    const edges=route.map(([x,z],i)=>{
      const normal=(a,b)=>{
        const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
        return [-dz/l,dx/l];
      };
      const l=normal(route[Math.max(0,i-1)],route[Math.max(1,i)]);
      const r=normal(route[Math.min(i,route.length-2)],route[Math.min(i+1,route.length-1)]);
      const factor=site.width/(2*(1+l[0]*r[0]+l[1]*r[1]));
      return [-1,1].map(v=>[x+(l[0]+r[0])*factor*v,z+(l[1]+r[1])*factor*v]);
    });
    for(let i=1;i<edges.length;i++)K.hpoly(granite,
      [edges[i-1][0],edges[i][0],edges[i][1],edges[i-1][1]],.058);
  }
  // Local courtyard coordinates. The roof gradient and the surveyed street
  // both vary slightly across the walk. Follow them at the landing edges.
  const grade=(s,q)=>{
    const road=exterior?gardenSurveyY(17.69):11.5;
    const deck=road+(exterior?.221:.245);
    const high=exterior?road+.401:11.56;
    const u=Math.min(1,Math.max(0,(-114.16-s)/23.94));
    return deck+(high-deck)*u-(q-40.5)*(exterior?.039+.057*u:0);
  };
  const roadBase=(x,z)=>{
    const v=.4448*(x-71.26)+.89563*(z-143.25);
    const s=gardenStation(x,z);
    return grade(s,v-(s+104)*rise);
  };
  const a=-138.1,b=-114.12;
  K.withTerrainSurface(roadBase,()=>{
    K.slab(band(a,b,37.12,43.57),0,{mat:granite,thick:.46,under:'concrete',edgeMat:trim});
    for(const [q,w] of [[37.38,.38],[37.83,.1],[42.87,.12],[43.27,.42]]){
      K.hpoly('garden-stone-panels',band(a,b,q-w/2,q+w/2),.011);
    }
    for(const s of [-136.4,-130.7,-125,-119.3,-114.82]){
      K.hpoly(trim,band(s-.026,s+.026,37.12,43.57),.014);
      K.hpoly(cap,band(s+.026,s+.054,37.12,43.57),.014);
    }
    for(const [q,lo,hi] of [[37.33,-130.57,-114.58],[43.36,-133.6,-114.54]]){
      const core=(lo+hi)*.5,L=hi-lo;
      at(core,q,0,L,.32,.221,trim);
      at(core,q,.22,L,.35,.069,cap);
      const count=Math.ceil(L/1.85);
      for(let i=0;i<=count;i++){
        const s=lo+L*i/count;
        at(s,q,.284,.107,.123,.921,frame);
        at(s,q,.285,.166,.177,.15,bronze);
        at(s,q,1.07,.119,.138,.063,bronze);
        if(i%3===0)at(s,q,.32,.067,.187,.058,illuminated);
        if(!i)continue;
        for(let k=1;k<=11;k++)at(s-L/count*k/12,q,.4,.024,.041,.594,frame);
      }
      for(const [h,w,t,m] of [[.354,.061,.068,frame],[.99,.056,.058,frame],[1.19,.104,.079,bronze]])
        at(core,q,h,L+.13,w,t,m);
      K.phys.addWall(...P(lo,q),...P(hi,q),0,1.25,.12,'streets');
    }
    // Lamps sit on the raised kerb. Keep the centre free across the
    // joint where the old unanchored light projected out of the pavers.
    for(const s of [-117.31,-126.28]){
      const q=43.31,[x,z]=P(s,q);
      at(s,q,0,.45,.423,.46,trim);
      K.cyl({x,z,y:.45,h:.38,r:.167,seg:10,mat:bronze,solid:false});
      K.cyl({x,z,y:.79,h:4.38,r:.076,seg:10,mat:frame,solid:false});
      const [u,v]=P(s,q-1.22);
      beam([x,4.78,z],[u,5.28,v],.055,frame);
      at(s,q-.86,5.112,.162,1.891,.164,frame);
      at(s,q-1.154,5.092,.118,1.156,.027,illuminated);
      K.streetLight?.(u,roadBase(u,v)+5.08-relief(u,v),v,.486);
    }
  });
  // Taper into the west edge of the hotel garden at the opposite kerb.
  // At q=42 the plan once had a narrow slit down to the basement road.
  const patch=(x,z)=>{
    const s=gardenStation(x,z),q=.4448*(x-71.26)+.89563*(z-143.25)-(s+104)*rise;
    const u=Math.min(1,Math.max(0,(s+109.48)/2.14)),low=grade(-114.16,q);
    const t=Math.min(1,Math.max(0,(q-36)/7.2));
    const high=(hotelCourtDatum(x,z)+11.68)*(1-t)+(exterior?gardenSurveyY(17.69)+.1:11.59)*t;
    return low+(high-low)*u+.019;
  };
  K.withTerrainSurface(patch,()=>{
    for(const [l,r] of [[-109.48,-108.41],[-108.41,-107.34],[-107.34,-106.61]]){
      K.slab(band(l,r,36.5,43.395),0,{mat:granite,under:'concrete',edgeMat:trim,thick:.38});
    }
  });
  // The east retaining edge cuts diagonally across the outer walk. Ease
  // the short step there back into the pavement, outside the planted bed.
  const seam=q=>-48.4-.405*(q-41);
  const apron=(x,z)=>{
    const s=gardenStation(x,z);
    const q=.4448*(x-71.26)+.89563*(z-143.25)-(s+104)*rise;
    const h=hotelCourtDatum(x,z)+11.68;
    const t=Math.min(1,Math.max(0,(q-36)/7.2));
    const west=h+((exterior?gardenSurveyY(17.69)+.1:11.59)-h)*t;
    return west+Math.max(0,h-.178-west)*Math.min(1,Math.max(0,1+(s-seam(q)+.07)/2.7))+.016;
  };
  K.withTerrainSurface(apron,()=>{
    for(const [p,r] of [[38.35,39.65],[39.65,41.48],[41.48,43.37]]){
      const u=seam(p),v=seam(r);
      for(const [i,j] of [[-2.77,-1.42],[-1.42,-.07],[-.07,.115]]){
        K.slab([P(u+i,p),P(u+j,p),P(v+j,r),P(v+i,r)],0,
          {mat:granite,under:false,edge:false,ceil:false});
      }
    }
  });
}

// Draw the raised restaurant aisles and the hotel motor court at their own
// levels, above the ground-level services for the terminal and the hotel.
function buildHotelDrive(K,clipPavement) {
  // Same frontage frame as the Famille gallery (u west along the wall, v out).
  const FA = 62 / Math.hypot(62,24), FB = 24 / Math.hypot(62,24);
  const FROT = Math.atan2(FB,FA);
  const FP = (u,v) => [29-FA*u+FB*v,144+FB*u+FA*v];
  const parkingRoad = K.osm.roads.find(r => r.id === 593858532);
  const eastRoad = K.osm.roads.find(r => r.id === 301889794);
  if (!parkingRoad || !eastRoad) return;
  const eastJunction = eastRoad.pts.find(p => Math.abs(p[0] - 71.54) < .01);
  if (!eastJunction) return;

  gardenPaving(K);
  buildGardenTerrain(K);
  buildGardenFrontage(K, road);
  buildGardenPublicFork(K);
  {
    // Along the retaining face on the parking side the grass is drawn up to the face, but its last strip stops
    // 0.1 to 0.4 m short of it: one dropped into that slot behind the face and stood under the grass. Short
    // strips along the face fill the slot, each 4 cm under the grass beside it. The collision of the face
    // itself stopped 0.42 m under the grass, so somebody dropping past it outside still got in over its top:
    // it now reaches the grass.
    const face=[[441.6,-39],[438,-33],[435.9,-23.5],gardenPoint(396.5,20)];
    for(let i=1;i<face.length;i++){
      const [ax,az]=face[i-1], [bx,bz]=face[i], L=Math.hypot(bx-ax,bz-az), ux=(bx-ax)/L, uz=(bz-az)/L;
      const nx=uz, nz=-ux, grass=t=>{ // the grass lies east of the face
        for(let d=.1;d<.75;d+=.05){const r=K.phys.support(ax+ux*t+nx*d,az+uz*t+nz*d,14);if(r.y>=1&&r.s?.tag==='streets')return r.y;}
        return 0;
      };
      for(let t=0;t<L;t+=.25){
        const u=Math.min(L,t+.25), ya=grass(t), yb=grass(u);
        if(!ya||!yb||Math.abs(ya-yb)>.3)continue;
        K.phys.addRamp(ax+ux*(t-.03)+nx*.22,az+uz*(t-.03)+nz*.22,ax+ux*(u+.03)+nx*.22,az+uz*(u+.03)+nz*.22,.25,ya-.04,yb-.04,{tag:'streets'});
        K.phys.addWall(ax+ux*t,az+uz*t,ax+ux*u,az+uz*u,Math.min(ya,yb)-.9,Math.min(ya,yb)-.04,.04,'streets');
      }
    }
  }
  // The railed footway runs on for 2 m under the last planted quad of the tip and ends there over bare ground,
  // and the grass of the planter beside it overhangs its kerb by a hand. Stepping down off the grass one landed
  // right on the small face pieces above, which pushed one along and in under the grass, where the footway ends
  // and the planter is hollow. Here one thick wall does their work: behind the drawn kerb face along the
  // footway (t along it, o across it towards the road), and across the footway under the grass edge up to
  // where the grass is low enough to step onto. Whoever lands at its foot is pushed back out onto the footway.
  {
    const P=(t,o)=>[437.58+.2626*t+.9649*o,-20.66+.9649*t-.2626*o], a=[439.85,-10.32], b=[441.29,-9.98];
    for(let i=0;i<8;i++){
      const px=a[0]+(b[0]-a[0])*i/8, pz=a[1]+(b[1]-a[1])*i/8, qx=a[0]+(b[0]-a[0])*(i+1)/8, qz=a[1]+(b[1]-a[1])*(i+1)/8;
      const top=K.phys.support((px+qx)/2,(pz+qz)/2,14);
      if(top.y>1.2&&top.s?.tag==='streets')K.phys.addWall(px,pz,qx,qz,.7,top.y,.3,'streets');
    }
    for(let t=-.2;t<10.55;t+=.3){
      const p=P(t,-.85), q=P(t+.3,-.85), m=P(t+.15,-.85), f=P(t+.15,.3);
      const top=K.phys.support(m[0],m[1],14), foot=K.phys.support(f[0],f[1],14);
      if(top.s?.tag==='streets'&&foot.s?.tag==='streets'&&foot.y>.5&&top.y>foot.y+.3)
        K.phys.addWall(...p,...q,foot.y-.3,Math.min(top.y,foot.y+.8),.3,'streets');
    }
  }
  buildParkingFlyover(K);
  buildRearParking(K);
  buildYardWall(K);
  const deck=11.5, exterior=exteriorReliefEnabled();
  const onCourt=build=>K.withTerrainSurface(hotelCourtDatum,build);
  // Relative grades meet the existing hotel and parking thresholds.
  // At the west return, OSM 593858532 runs round the rectangular lawn.
  // Its east–west section is a vehicle aisle with parallel spaces on the
  // lawn side, visible in the hotel's event-arrival aerial. Keep the old
  // lower street contact and reach the court at the end of the long bend.
  const westFoot=parkingRoad.pts[0], westBend=parkingRoad.pts[2];
  const at=(s,v)=>gardenPoint(s,v);
  const westStations=[westFoot,parkingRoad.pts[1],westBend,at(-104,3.35),at(-91,4.60),
    at(-75,5.65),at(-61,6.25),at(-58,4.8),at(-56.9,2),FP(18,15.7)];
  const westLengths=[0];
  for(let i=1;i<3;i++) westLengths.push(westLengths[i-1]+Math.hypot(
    westStations[i][0]-westStations[i-1][0],westStations[i][1]-westStations[i-1][1]));
  const westGround=.041+relief(...westFoot);
  const westHigh=deck+hotelCourtDatum(...westBend);
  const heights=westStations.map((point,i)=>i<2?
    westGround+(westHigh-westGround)*westLengths[i]/westLengths[2]:deck+hotelCourtDatum(...point));
  // Continuous concrete below the western approach keeps the carriageway
  // above the first-floor access street. Both edges follow the same bends.
  const visual=westStations.slice(0,4);
  for(let i=1;i<visual.length;i++){
    const a=visual[i-1],b=visual[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    for(const side of [-1,1]){
      const edge=p=>[p[0]-side*dz/l*3.3,p[1]+side*dx/l*3.3];
      const start=edge(a),end=edge(b);
      const pieces=i===2?[[0,1.08,0],[1.08,5.62,1],[5.62,l,0]]:[[0,l,0]];
      for(const [s,t,gap] of pieces){
        const at=u=>{
          const x=start[0]+u*dx/l,z=start[1]+u*dz/l;
          const y=heights[i-1]+u*(heights[i]-heights[i-1])/l+.04;
          return {x,z,y,lo:gap?y-.64:relief(x,z)-.12};
        };
        const p=at(s),q=at(t);
        K.withTerrainSurface(0,()=>K.quad('concrete',[[p.x,p.lo,p.z],
          [q.x,q.lo,q.z],[q.x,q.y,q.z],[p.x,p.y,p.z]],
          [side*-dz/l,0,side*dx/l]));
      }
    }
  }
  K.withTerrainSurface(0,()=>road(westStations,heights,3.3));
  // Parallel parking along the lawn, with a clear gap before the separate
  // Famille garage turn. The bay sizes and car occupancy are reconstructed.
  const lawnBay=(s,v)=>at(s,7.8+(s+104)*.065+v);
  onCourt(()=>{
    const strip=(s0,s1,v0,v1,material,y)=>K.hpoly(material,
      [lawnBay(s0,v0),lawnBay(s1,v0),lawnBay(s1,v1),lawnBay(s0,v1)],deck+y);
    const first=-103,end=-72.5;
    const apron=[lawnBay(first-2,-.7),lawnBay(end+2,-.7),lawnBay(end,2.8),lawnBay(first,2.8)];
    K.slab(apron,deck+.07,{mat:'asphalt',under:'concrete',thick:.28});
    for(let s=first;s<=end+.01;s+=6.1) strip(s-.055,s+.055,.05,2.53,0xe2dfce,.09);
    strip(first,end,2.4,2.53,0xe2dfce,.092);
    strip(first,end,2.56,2.77,0x616362,.096);
    for(let s=first+.08;s<end-.08;s+=.24) strip(s,s+.09,2.59,2.74,0x303435,.099);
    const cars=[0x46515a,0xc7cbcb,0xdedbd6,0x42484b,0x989d9d];
    for(const [i,color] of cars.entries()){
      const s=first+3.05+6.1*i;
      const [x,z]=lawnBay(s,1.23);
      gardenParkedCar(K,x,z,deck+.071,Math.atan2(.89563,-.4448)-.065,color,'streets');
    }
  });
  // Successive street-view stations from the lower fork beside the bus yard
  // to the bend at the hotel. Distances follow the cameras; heights interpolate
  // between the surveyed flat aisle and the existing raised hotel threshold.
  const climb=[[6.2,32.2],[7.2,43.3],[6.9,54.5],[8.2,65.6],[11.9,76.1],
    [15.6,86.7],[19.5,97.2],[23.4,107.7],[27.2,118.2],[31.3,128.6],[36.3,138.6]];
  const chain=[0];
  for(let i=1;i<climb.length;i++) chain.push(chain[i-1]+Math.hypot(
    climb[i][0]-climb[i-1][0],climb[i][1]-climb[i-1][1]));
  const lower=exterior?gardenSurveyY(11.07)-.061:0,upper=deck+hotelCourtDatum(...climb.at(-1));
  const mid=exterior?gardenSurveyY(15.55)-.061:deck*59.3/chain.at(-1);
  // Only the abutments touch the terrain. Interpolate the raised road in
  // world elevation so hills underneath it do not kink the visible grade.
  const approachHeight=chain.map((d,i)=>(d<=59.3?lower+(mid-lower)*d/59.3:
    mid+(upper-mid)*(d-59.3)/(chain.at(-1)-59.3))-relief(...climb[i]));
  // Bring the bend around the outside of the modelled gallery to the kerb.
  const valetTurn=[[38,146],[35,153],FP(3,15.7),FP(18,15.7),FP(28,15.7)];
  const turnHeight=valetTurn.map(()=>deck);
  // The footway fills the inside of the turning court over the service level.
  onCourt(()=>K.slab([[23.2,145.8],[33.7,139.5],[35.1,146],[32.3,152.2],[29.7,157.5],[27.5,157.6]],
    deck,{mat:'sidewalk',under:'concrete',thick:.48}));
  // The eastern vehicle approach and the canopy share a flush landing.
  road(climb,approachHeight,2.85,climb.length);
  onCourt(()=>road([climb.at(-1),...valetTurn],[deck,...turnHeight],2.85));
  // From the collector, turn at the footbridge and follow the garden side
  // of the hotel to the canopy. The parking portal is a separate downward turn.
  const eastEntry=[eastJunction,...eastRoad.pts.slice(1,5),[40,150],[36,151.6],
    [35,153],...valetTurn.slice(2)];
  onCourt(()=>road(eastEntry,eastEntry.map(()=>deck),2.85));
  // The eastern kerb of the planted court runs down to this access street.
  const walk=[...eastEntry.slice(0,7)].map(([x,z])=>[x-3.2,z+1.45]);
  onCourt(()=>{for(let i=1;i<walk.length;i++) K.ramp(...walk[i-1],...walk[i],{ya:deck+.03,yb:deck+.03,w:2.2,mat:'sidewalk',rails:false});});
  // The arrival court is a roof over the occupied Famille hall. Only the
  // exposed perimeter has an earth-retaining face down to the lower street.
  function courtDeck(retainingEdge, overHall, height, side, solid) {
    for (const piece of clipPavement([...retainingEdge,...overHall],[familleRampOpening])) {
      K.slab(piece,height,{mat:'sidewalk',under:'concrete',edge:false,thick:.32});
    }
    for(let i=1;i<retainingEdge.length;i++){
      // The last diagonal crosses the public dining corridor below the court.
      // Fit the opening to its two faces (v=20.68 and 23.72) along this wall.
      const a=retainingEdge[i-1],b=retainingEdge[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const openings=i===retainingEdge.length-1
        ? [{at:(25-22.2)*length/5,w:3.04*length/5,y0:5,y1:8.23},
           {at:(25-21.92)*length/5,w:3.94*length/5,y0:-.09,y1:3.8}] : [];
      // Two stacked east–west galleries pass through the return of the bank.
      if(solid && i<=2){
        const start=i===1?18.45:23, end=i===1?23:43;
        const lo=Math.max(20.68,start),hi=Math.min(23.72,end),scale=length/(end-start);
        openings.push({at:((lo+hi)/2-start)*scale,w:(hi-lo)*scale+.02,y0:5,y1:8.23});
        const end1F=i===1?end:23.82;
        openings.push({at:(end1F-start)*scale/2,w:(end1F-start)*scale+.02,y0:-.09,y1:3.8});
      }
      openings.push(...garageWallOpening(a,b,-.09,height-.32),...diningWallOpening(a,b));
      if(retainingEdge===eastRetaining && i===6){
        // The bottom of this wall follows the motor court datum. Convert
        // the portal lintel back to the lower walk's local height.
        const lintel=3.215+relief(47.4,199.25)-hotelCourtDatum(47.4,199.25);
        openings.push({at:9.75,w:6.28,y0:-.09,y1:lintel});
      }
      // The hotel lane bridges two public levels here. Carry its edge
      // on a shallow beam, leaving the street and gallery clear below.
      if(retainingEdge===eastRetaining && i<=5){
        K.wall(...a,...b,height-.73,height,{mat:0x928d84,thick:.28,solid:false});
        K.wall(...a,...b,height-.22,height-.16,{mat:0x585856,thick:.3,solid:false});
        continue;
      }
      K.wall(...a,...b,-.09,height-.32,{mat:side,thick:.08,solid,openings});
    }
  }
  const eastRetaining=[[38,142],[51.2,144],[59.4,169.8],[73.8,199.2],
    [69,204],[48,209],FP(-2,43),FP(-2,27),FP(16,27),FP(16,25),FP(19,20)];
  onCourt(()=>courtDeck(eastRetaining,[FP(15,14),FP(3,13),[32.3,151]],deck+.002,0xa09385,false));
  const [sx,sz]=eastEntry[2];
  onCourt(()=>K.sign(['JW 메리어트  ↑','정문 · 발레'],{x:sx-4.3,z:sz+1.8,y:deck+2.15,w:2.25,h:.76,
    rotY:Math.atan2(.42,.91),bg:'#443a32',fg:'#f4eadb',box:.08}));

  function road(stations,height,halfWidth,guardSegments=0){
    const normal = (a, b) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      return [-dz / length, dx / length];
    };
    const sections = stations.map((p, i) => {
      const prev = normal(stations[Math.max(0, i - 1)], stations[Math.max(1, i)]);
      const next = normal(stations[Math.min(i, stations.length - 2)], stations[Math.min(i + 1, stations.length - 1)]);
      const scale = 1 + prev[0] * next[0] + prev[1] * next[1];
      return offset => p.map((axis, j) => axis + offset * (prev[j] + next[j]) / scale);
    });
    for (let i=1;i<sections.length;i++) {
      const a=stations[i-1], b=stations[i], ya=height[i-1], yb=height[i];
      const direction=normal(a,b);
      const strip=(lo,hi,y,mat)=>{
        const pts=[sections[i-1](lo),sections[i](lo),sections[i](hi),sections[i-1](hi)];
        K.quad(mat,pts.map(([x,z],j)=>[x,y+(j===0||j===3?ya:yb),z]),[0,1,0],pts.map(([x,z])=>[x/5,z/5]));
      };
      strip(-halfWidth,halfWidth,.061,'asphalt');
      K.phys.addRamp(...a,...b,halfWidth+.04,ya+.061,yb+.061,{tag:'streets'});
      if (i<stations.length-1){
        // The rectangular ramp colliders leave a wedge on the outside of
        // each mitred turn. Cover it at the shared cross-section height.
        const next=normal(b,stations[i+1]);
        const turn=direction[0]*next[1]-direction[1]*next[0];
        const outside=-Math.sign(turn)*halfWidth;
        if (Math.abs(turn)>.001) K.phys.addSurface([b,
          b.map((n,j)=>n+outside*direction[j]),sections[i](outside),
          b.map((n,j)=>n+outside*next[j])],yb+.061,{tag:'streets'});
      }
      if(i>1 && i<sections.length-1) strip(.13-halfWidth,.25-halfWidth,.068,0xe7dfc9);
      if (i>guardSegments) continue;
      strip(halfWidth-.25,halfWidth-.13,.07,0xe7dfc9);
      for(const side of [-1,1]){
        const offset=side*(halfWidth+.12), p=sections[i-1](offset), q=sections[i](offset);
        const face=(loA,loB,hiA,hiB,mat)=>{
          const pts=[[p[0],loA,p[1]],[q[0],loB,q[1]],[q[0],hiB,q[1]],[p[0],hiA,p[1]]];
          K.quad(mat,pts,[direction[0]*side,0,direction[1]*side]);
          K.quad(mat,[...pts].reverse(),[-direction[0]*side,0,-direction[1]*side]);
        };
        face(Math.max(.01,ya-.55),Math.max(.01,yb-.55),ya+.32,yb+.32,0x9e9286);
        for(const h of [.55,.84]) face(ya+h,yb+h,ya+h+.07,yb+h+.07,0xb7bab8);
        const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.6);
        for(let j=0;j<n;j++){
          const t=j/n, end=(j+1)/n, base=ya+(yb-ya)*t;
          const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;
          K.box({x,z,y:base+.27,w:.075,d:.075,h:.64,mat:0x747d7d,solid:false});
          K.phys.addWall(x,z,p[0]+(q[0]-p[0])*end,p[1]+(q[1]-p[1])*end,base-.45,base+1.12,.12,'streets');
        }
      }
      if (yb>3.4 && i%2===0){
        const [x,z]=sections[i](0);
        K.box({x,z,y:0,w:1.05,d:1.45,h:yb-.45,mat:'concrete',solid:true});
      }
      const left=sections[i-1](-halfWidth),right=sections[i-1](halfWidth);
      const endLeft=sections[i](-halfWidth),endRight=sections[i](halfWidth);
      K.quad('concrete',[[left[0],ya-.45,left[1]],[right[0],ya-.45,right[1]],
        [endRight[0],yb-.45,endRight[1]],[endLeft[0],yb-.45,endLeft[1]]],[0,-1,0]);
    }
    return sections;
  }
  // March 2024 Naver panorama nOOQgVZmQWe4Z-qIb--3fg: the black
  // 2.0 m gateway beside the canopy leads DOWN to Shinsegae Famille parking.
  const rect = (u0,v0,u1,v1) => [FP(u0,v0),FP(u1,v0),FP(u1,v1),FP(u0,v1)];
  const bankRetaining=[FP(48.64,18.45),FP(51,23),FP(51,43),FP(-2,43),
    FP(-2,27),FP(16,27),FP(16,25),FP(21,20)];
  onCourt(()=>courtDeck(bankRetaining,[FP(21,11.45),FP(45,11.45)],deck,'concrete',true));
  buildHotelForecourtGarden(K);
  buildFamilleWalk(K);
  buildFamilleGarageEntry(K);
  // Lay-by below the glass vaults, with a parallel surface lane on the garden side.
  onCourt(()=>{
  K.slab([FP(21,24.3),FP(24.8,17.5),FP(39,17.5),FP(42,21.2),FP(40,24),FP(26,24.4)],deck+.062,{mat:'asphalt',thick:.24});
  for (const u of [27,33,39]) K.hpoly(0xf0eee7,rect(u,19.9,u+2,20),deck+.073);
  for(let u=36.2;u<39.6;u+=.82) K.hpoly(0xe6e4db,rect(u,13.25,u+.4,18.15),deck+.073);
  // A flush walking apron from the gallery opening to the covered kerb.
  K.slab(rect(21,11.4,42,15.7),deck+.056,{mat:'darkstone',thick:.24});
  const [x,z] = FP(35.8,12.55);
  K.box({x,z,y:deck,w:.86,d:.55,h:1.03,rotY:FROT,mat:0x483b30,solid:true});
  K.sign('VALET',{x:x+.29*FB,z:z+.29*FA,y:deck+.76,w:.71,h:.22,rotY:FROT,
    bg:null,fg:'#f6e2b1'});
  });
}

// Both indoor areas load the street module. Keep the terrace in short sections
// so exterior culling retains the pavement at either restaurant door.
function buildGardenTerrain(K) {
  const P=gardenPoint, H=gardenSurface;
  const worldHeight=(s,v)=>H(s,v)+relief(...P(s,v));
  K.texture('garden-stone-panels',256,256,g=>{
    g.fillStyle='#af9e94';g.fillRect(0,0,256,256);
    for(let j=0;j<4;j++)for(let i=-1;i<3;i++){
      g.fillStyle=['#bfb1a8','#b9aba3','#c3b5ac'][(i+j+3)%3];
      g.fillRect(i*128+(j%2)*64+1,j*64+1,126,62);
    }
  },[4,4]);
  const local=([x,z])=>[gardenStation(x,z),.4448*(x-71.26)+.89563*(z-143.25)];
  const surface=(outline,mat,lift=0)=>{
    const vertices=outline.map(([s,v])=>{
      const [x,z]=P(s,v);
      return [x,worldHeight(s,v)+lift,z];
    });
    const uv=outline.map(([s,v],i)=>[s/4,mat==='garden-stone-panels'?vertices[i][1]/4:v/4]);
    K.withTerrainSurface(0,()=>K.quad(mat,vertices,[0,1,0],uv));
  };
  // Follow the crossfall of each rendered quad. A single ramp along the
  // road centre gives both kerbs its centre height and creates steps at bends.
  function supportPatch(outline,lift=0,contour=false) {
    let [a,b,c,d]=outline;
    const mix=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
    const dist=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
    const rise=(p,q)=>Math.abs(worldHeight(...p)-worldHeight(...q));
    // Orient the support along the greater slope. Limit the height error
    // across each strip on diagonal turns and cambered lanes.
    // `contour` lays thin strips along the band instead. The bands of the nose run askew to the stations:
    // strips across them stood a metre apart in height on the stone face, with no floor between.
    if (contour || rise(a,b)+rise(d,c)>rise(a,d)+rise(b,c)) [a,b,c,d]=[a,d,c,b];
    const slices=Math.max(1,Math.ceil(Math.max(dist(a,b),dist(c,d))/(contour?.3:1.5)),
      Math.ceil(Math.max(rise(a,b),rise(c,d))/.1));
    for(let i=0;i<slices;i++){
      const f=(i+.5)/slices, from=mix(a,b,f), to=mix(d,c,f);
      const width=dist(from,to);
      if(width<.001) continue;
      const normalWidth=(p,q)=>Math.abs((q[0]-p[0])*(to[1]-from[1])-
        (q[1]-p[1])*(to[0]-from[0]))/width;
      const half=Math.max(normalWidth(a,b),normalWidth(d,c))/(2*slices)+.035;
      const left=worldHeight(...a)+(worldHeight(...b)-worldHeight(...a))*f;
      const right=worldHeight(...d)+(worldHeight(...c)-worldHeight(...d))*f;
      // A contour strip ends square to its own run, askew to the station line where two pieces meet, so every
      // joint was a row of saw-teeth without floor. Each strip runs 0.15 m on past both ends, on its own slope.
      const over=contour?.15/width:0;
      K.withTerrainSurface(0,()=>K.phys.addRamp(...P(...mix(from,to,-over)),...P(...mix(from,to,1+over)),half,
        left-(right-left)*over+lift,right+(right-left)*over+lift,{tag:'streets'}));
    }
  }
  const patch=(s0,v0,s1,v1,mat,lift)=>surface([[s0,v0],[s1,v0],[s1,v1],[s0,v1]],mat,lift);
  const rim=(s,v,t,w,stone=false)=> {
    const a=P(s,v), b=P(t,w), ya=H(s,v), yb=H(t,w);
    if(stone) {
      const high=worldHeight(s,v), low=worldHeight(t,w);
      const base=Math.min(relief(...a),relief(...b))-.15;
      K.withTerrainSurface(0,()=>K.quad('garden-stone-panels',
        [[a[0],base,a[1]],[a[0],high,a[1]],[b[0],low,b[1]],[b[0],base,b[1]]],
        [.89563,0,-.4448],[[v/4,base/4],[v/4,high/4],[w/4,low/4],[w/4,base/4]]));
    } else {
      K.quad('concrete',[[a[0],-.08,a[1]],[b[0],-.08,b[1]],
        [b[0],yb,b[1]],[a[0],ya,a[1]]],[0,0,-1]);
    }
    // On a sloping end face the collision follows the drawn face in short
    // pieces; one wall at the lowest height lets people in under the bank.
    // The pieces are 0.25 m long and reach the surface itself. Metre pieces at their lowest end less 0.14 m
    // stood up to 0.4 m under the grass: from the lower verge outside one stepped over the wall, could not
    // step up onto the grass, and dropped through the end face into the hollow.
    const pieces=Math.abs(ya-yb)>.3?Math.ceil(Math.hypot(t-s,w-v)*4):1;
    for(let i=0;i<pieces;i++){
      const f=i/pieces, g=(i+1)/pieces, mid=(p,q,u)=>p+(q-p)*u;
      const yf=H(mid(s,t,f),mid(v,w,f)), yg=H(mid(s,t,g),mid(v,w,g));
      K.phys.addWall(...P(mid(s,t,f),mid(v,w,f)),...P(mid(s,t,g),mid(v,w,g)),-.08,
        pieces>1?Math.max(yf,yg):Math.min(yf,yg)-.14,.06,'streets');
    }
  };
  // Keep the ground against the back of the parking structure. The north
  // service aisle and the P entrance at station 396, offset 2 stay at 1F.
  const breaks=[0,104,160,196,207.5,291.6,325,347,355.6,367,372,...gardenBend.map(b=>b[0])];
  const outer=gardenTerrainEdge;
  const endSection=station=>{
    const ledge=35-12*(station-373.5)/23, edge=outer(station);
    return [19,ledge,ledge+1.38,(ledge+1.38+edge-1)/2,edge-1,edge];
  };
  for(let i=1;i<breaks.length;i++){
    const begin=breaks[i-1], end=breaks[i];
    const north=begin>=291.6?19:begin>=196?-3.9:16.76;
    const frontage=begin>=291.6?20:16.76;
    for(let s=begin;s<end;s+=4){
      const t=Math.min(s+4,end);
      const fa=outer(s),fb=outer(t);
      // Slice along the fall line. Adjacent bands share the same vertices
      // at the perimeter, including the narrowing end by the service fork.
      const nose=s>=373.5;
      const bandWidth=s>=325&&s<367?2:s<105?4:8;
      const bands=Math.ceil((Math.max(fa,fb)-north)/bandWidth);
      function section(station,endV){
        if(nose) return endSection(station);
        if(s>=196 && s<373.5){
          // Match the first cross-section of the curved retaining wall.
          // Its face starts flush with the slope here, so the three
          // planted strips share the single approach band's straight edge.
          if(station===373.5) return [north,21.3,26,32,35,endV-1,endV];
          const last=gardenKerb(station)-3.55;
          // Explicitly end the bank before the horizontal walking surface.
          return [north,21.3,26,32,35.35,last,endV];
        }
        return Array.from({length:bands+1},(_,j)=>north+(endV-north)*j/bands);
      }
      const a=section(s,fa),b=section(t,fb);
      for(let j=0;j<a.length-1;j++){
        const v=a[j],V=a[j+1],w=b[j],W=b[j+1];
        const va=(v+V)/2,vb=(w+W)/2;
        let mat=va<frontage+4?'sidewalk':'asphalt';
        if(s<109 && (va<19 || va>38.5)) mat='sidewalk';
        if(s>=196 && !nose && j===5)mat='garden-grey-paving';
        if(s>=279 && !nose && j===4) mat={tex:'grass',color:0x83956d};
        if(nose)mat=j===1?'garden-stone-panels':j===2||j===3?{tex:'grass',color:0x83956d}:'garden-grey-paving';
        const outline=[[s,v],[t,w],[t,W],[s,V]];
        // Leave the stairwell of the glazed tower (stations 219..223.2,
        // offsets up to -1.5) open so its top flight reaches the garden.
        if(j===0 && begin===207.5 && t>219 && s<223.2){
          for(const [l,r] of [[s,Math.min(t,219)],[Math.max(s,223.2),t]]){
            if(r-l<.01) continue;
            const part=[[l,v],[r,w],[r,W],[l,V]];
            surface(part,mat); supportPatch(part);
          }
          const l=Math.max(s,219), r=Math.min(t,223.2);
          const part=[[l,-1.5],[r,-1.5],[r,W],[l,V]];
          surface(part,mat); supportPatch(part);
          continue;
        }
        // 더 바이킹 (gyeongbu_east) begins 2 m west of the wing, at station 289.65, offsets 3.1..19.1: the
        // paving is not drawn inside the room, where it lay 5 cm over the restaurant floor. Support stays.
        if(j===0 && begin===207.5 && t>289.65){
          const l=Math.max(s,289.65);
          for(const part of [[[s,v],[l,v],[l,V],[s,V]],[[l,v],[t,w],[t,3.1],[l,3.1]],[[l,19.1],[t,19.1],[t,W],[l,V]]])
            if(part[1][0]-part[0][0]>.01)surface(part,mat);
        }else
        surface(outline,mat);
        // On the nose the deck band (j 0) narrows eastwards. One strip about its tilted centre line left a wedge
        // of drawn paving without floor at each end: people fell 9 m into the hollow. It is laid in contour
        // strips like the bands below it, which follow both edges of the band.
        if (nose || Math.abs(worldHeight(s,V)-worldHeight(s,v))>.12 || Math.abs(worldHeight(t,W)-worldHeight(t,w))>.12) {
          supportPatch(outline,0,nose);
        } else {
          K.withTerrainSurface(0,()=>K.phys.addRamp(...P(s,va),...P(t,vb),Math.max(V-v,W-w)/2+.025,
            worldHeight(s,va),worldHeight(t,vb),{tag:'streets'}));
        }
      }
      // The service block has a solid end. Past it the pavement is the
      // roof of an open-sided car park; a ground-height rim hid both decks.
      if(begin===196) rim(s,north,t,north);
      if(begin===207.5){
        for(const [l,r] of [[s,Math.min(t,219)],[Math.max(s,223.2),t]]){
          if(l>=r) continue;
          const a=P(l,north), b=P(r,north), ya=H(l,north), yb=H(r,north);
          const edge=[[a[0],ya,a[1]],[b[0],yb,b[1]]];
          const band=(bottom,top,mat)=>{
            const face=[...edge.map(([x,y,z])=>[x,y+bottom,z]),
              ...[...edge].reverse().map(([x,y,z])=>[x,y+top,z])];
            K.quad(mat,face,[-.4448,0,-.89563]);
            if(bottom>0) K.quad(mat,face.slice().reverse(),[.4448,0,.89563]);
          };
          band(-.24,.13,0xbfc1bd);
          const inner=[P(l,-1.4),P(r,-1.4)];
          K.quad(0x727979,[[a[0],ya-.24,a[1]],[b[0],yb-.24,b[1]],
            [inner[1][0],H(r,-1.4)-.24,inner[1][1]],[inner[0][0],H(l,-1.4)-.24,inner[0][1]]],[0,-1,0]);
          // Open-air roof edge above the long window band. The gap is the
          // glass stair enclosure; the lower aisles remain clear of rails.
          for(const y of [.52,.99]) band(y,y+.05,0x969c9c);
          K.box({x:a[0],z:a[1],y:ya+.12,w:.075,d:.075,h:.94,mat:0x808688,solid:false});
          K.phys.addWall(...a,...b,Math.min(ya,yb)-.18,Math.max(ya,yb)+1.06,.075,'streets');
        }
      }
    }
  }
  rim(196,-3.9,196,16.76);
  // The deck ramps into the east wing pass between offsets -1.4 and 17.
  rim(291.6,-3.9,291.6,-1.4);
  rim(291.6,17,291.6,19);
  // Close every band of the terrace, including the flat top below the
  // railing. A diagonal from the top to the toe left the rail in mid-air.
  const edgeProfile=endSection(396.5);
  for(let j=1;j<edgeProfile.length;j++) rim(396.5,edgeProfile[j-1],396.5,edgeProfile[j],true);
  // The paved deck band (offset 19..23) ends on that face 6 m above the planted strip, with nothing along the
  // edge: a post-and-rail guard like the one on the footway below, with collision.
  {
    const s=396.42, a=P(s,19), b=P(s,23), ya=H(s,19), yb=H(s,23), L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const n=[(b[1]-a[1])/L,0,(a[0]-b[0])/L];
    for(let i=0;i<=4;i++){const v=19+i, [x,z]=P(s,v);K.box({x,z,y:H(s,v),w:.065,d:.065,h:1.1,mat:0x7f8787,solid:false});}
    for(const h of [.52,1.05]){
      const bar=[[a[0],ya+h,a[1]],[b[0],yb+h,b[1]],[b[0],yb+h+.055,b[1]],[a[0],ya+h+.055,a[1]]];
      K.quad(0x929999,bar,n); K.quad(0x929999,[...bar].reverse(),n.map(c=>-c));
    }
    K.phys.addWall(...a,...b,Math.min(ya,yb),Math.max(ya,yb)+1.1,.05,'streets');
    // Round the last post one slid down the stone face (offset 23..24.4) and off its end, 4 m above the grass:
    // the end of that face is closed the same height, without a rail on the stonework.
    for(let v=23;v<24.39;v+=.2)K.phys.addWall(...P(s,v),...P(s,v+.2),H(s,v+.2),H(s,v)+1.1,.05,'streets');
  }
  // The stone face of the nose is a retaining wall. Under the deck edge at its top it had no collision, so
  // from the grass below one walked in under the paving and dropped into the closed hollow beneath the deck.
  for(let s=373.5;s<396.5;s++){
    const t=Math.min(s+1,396.5), ledge=u=>35-12*(u-373.5)/23;
    K.phys.addWall(...P(s,ledge(s)),...P(t,ledge(t)),-.08,Math.min(H(s,ledge(s)),H(t,ledge(t)))-.14,.06,'streets');
  }
  // The parking floors under the deck end at station 196 on the Famille side and at offset 17 on the
  // east side. Past them the deck stands 10 m over bare ground. Close both ends from the ground to the
  // deck, faced on both sides, so nobody walks or falls into that hollow from any parking floor. The
  // east wall runs over the service block, whose roof is level with the third floor.
  const shut=(s,v,t,w,top)=>{
    const a=P(s,v), b=P(t,w), L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=[(b[1]-a[1])/L,0,(a[0]-b[0])/L];
    const pieces=Math.ceil(L/4), step=L/pieces/3;
    for(let i=0;i<pieces;i++){
      const f=i/pieces, g=(i+1)/pieces, at=u=>[s+(t-s)*u,v+(w-v)*u];
      const p=P(...at(f)), q=P(...at(g)), yp=top??H(...at(f)), yq=top??H(...at(g));
      const face=[[p[0],-.08,p[1]],[q[0],-.08,q[1]],[q[0],yq,q[1]],[p[0],yp,p[1]]];
      const uv=face.map(([,y],k)=>[(i+(k===1||k===2?1:0))*step,y/3]);
      K.quad('concrete',face,n,uv); K.quad('concrete',face,n.map(c=>-c),uv);
      K.phys.addWall(...p,...q,-.08,Math.min(yp,yq)-.14,.06,'streets');
    }
  };
  shut(196,41,196,16.76);
  shut(196,17,291.6,17);
  // The west end of the deck starts at station 0, past the Famille building. The footbridge landing and
  // exit 3 stay outside it. Beyond the collector the ground climbs under the bank to 사평대로; the yard
  // wall builder carries this line on to the low walls at the foot of the bank once the bank exists.
  shut(6.6,16.8,0,16.8);
  // A shallow covered arcade wraps the parking return, beside the
  // footbridge. Keep the lower walk open through to the mapped turning
  // point at (84.69,160.26), six metres inside the upper deck line.
  shut(0,39,0,52.5);
  const bayRot=Math.atan2(.4448,.89563);
  const bayBox=(s,v,y,w,d,h,mat,solid=false)=>{
    const [x,z]=P(s,v);K.box({x,z,y,w,d,h,rotY:bayRot,mat,solid});
  };
  K.slab([P(0,16.8),P(6.6,16.8),P(6.6,39),P(0,39)],.085,
    {mat:'garden-grey-paving',thick:.11,ceil:false});
  K.slab([P(0,16.8),P(6.6,16.8),P(6.6,39),P(0,39)],4.66,
    {mat:'concrete',under:'ceiling',thick:.28});
  K.wall(...P(6.6,16.8),...P(6.6,39),0,4.6,{mat:0x4d5350});
  K.wall(...P(0,39),...P(6.6,39),0,4.6,{mat:'concrete'});
  for(let j=0;j<=6;j++){
    const v=16.8+j*3.7;
    bayBox(0,v,0,.34,.34,H(0,v),0xd2d0c9,true);
    if(j===6)break;
    const m=v+1.85;
    bayBox(2.9,m,4.32,1.6,.15,.07,{tex:'emit',color:0xfff1ce});
    bayBox(6.41,m,0,.26,3.66,.67,0xb69587);
    for(let k=0;k<3;k++){
      bayBox(6.4,v+.59+1.23*k,.67,.12,1.16,3.49,{tex:'glass',color:0x729093});
      bayBox(6.32,v+.05+1.23*k,.67,.08,.065,3.5,0xdcd9cd);
    }
    bayBox(0,m,4.35,.3,3.72,1.05,0xaba49d);
    bayBox(0,m,5.4,.18,3.72,3.27,0x3d5156);
    for(let k=0;k<3;k++)bayBox(-.12,v+k*1.23,5.4,.09,.07,3.27,0xc0c2bc);
    for(const h of [5.52,7.82,8.6])bayBox(-.12,m,h,.09,3.7,.065,0xc1c7c5);
    const y=H(0,m);
    bayBox(0,m,8.67,.34,3.72,y-8.67,{tex:'concrete',color:0xc3c2bf});
    for(const h of [9.1,9.7,10.3,10.9])if(h<y)bayBox(-.18,m,h,.03,3.7,.035,0x767773);
    bayBox(0,m,y-.16,.37,3.69,1.09,0xcac7ba,true);
  }
  // Beside the car ramp into the third floor (its side wall stands at offset 13.05) the same line was open
  // for 3.7 m: from the ramp head one looked over the glass guard into the closed hollow and the street below.
  shut(0,13.05,0,16.8);
  // The lane itself ends on the third floor at offset 11.1..13.05 with a glass guard and no floor behind it:
  // below the lane the same line is closed up to the floor, so the guard does not look under the ramp.
  shut(0,11.1,0,13.05,9);
  // The surface climbs about 10 m in model height across the street-side
  // band. Close the hollow beneath it with two low walls that stop people
  // at street level and stay under the surface: a kerb at the foot of the
  // bank and a taller one further in, which a jump does not clear.
  for(let s=-112;s<396;s+=4){
    if(Math.min(H(s,56.5),H(s+4,56.5))<=2) continue;
    K.phys.addWall(...P(s,58),...P(s+4,58),-.08,1.1,.06,'streets');
    K.phys.addWall(...P(s,56.5),...P(s+4,56.5),-.08,1.6,.06,'streets');
  }

  const roads=new Map(K.osm.roads.map(r=>[r.id,r]));
  const lotTurn=roads.get(593858544);
  const first=roads.get(593858542), last=roads.get(593858547);
  const aisle=[...first.pts,lotTurn.pts[1],...last.pts.slice(1)].map(local);
  const west=roads.get(356129686).pts.map(local),east=roads.get(921681575).pts.map(local);
  // Shared cross sections keep the surface and the narrow pink guidance line
  // continuous around the west return into the collector.
  function ribbon(path,lo,hi,mat,lift,walk=false){
    const normals=path.slice(1).map(([s,v],i)=>{
      const [a,b]=path[i], L=Math.hypot(s-a,v-b); return [-(v-b)/L,(s-a)/L];
    });
    const pair=path.map(([s,v],i)=>{
      const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)];
      const k=1+a[0]*b[0]+a[1]*b[1];
      return [lo,hi].map(d=>[s+d*(a[0]+b[0])/k,v+d*(a[1]+b[1])/k]);
    });
    for(let i=1;i<pair.length;i++){
      const a=pair[i-1], b=pair[i];
      const pieces=Math.max(1,Math.ceil(Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])/4));
      const slice=u=>a.map((p,j)=>p.map((x,k)=>x+(b[j][k]-x)*u));
      let prev=a;
      for(let j=1;j<=pieces;j++){
        const next=slice(j/pieces);
        const outline=[prev[0],next[0],next[1],prev[1]];
        surface(outline,mat,lift);
        if (walk) supportPatch(outline,lift);
        prev=next;
      }
    }
  }
  // OSM 1232132207 is the inner service road in front of the western
  // building, distinct from both the bus stop roadway and the public
  // collector. Both mouths join 593858541 at shared OSM nodes.
  // The grey footway follows the 1067157386 / 7384 / 7383 / 7385
  // frontage, not the separate lower collector. Keep the walking line
  // on the building side of the head-in parking stalls.
  const facadeWalk=[[4,19],[110,19],[118,19],[130,18.7],[175,19.35],[186,20.65],
    [196,20.65],[208,19.55],[280,19.65],[289.54,19.93]];
  // The rebuilt landing follows this same grade across both parking wings.
  const onWalk=(x,z)=>{
    const [s,v]=local([x,z]);
    return worldHeight(s,v)+.037;
  };
  for(let i=1;i<facadeWalk.length;i++){
    const [s,v]=facadeWalk[i-1],[t,w]=facadeWalk[i];
    const n=Math.ceil((t-s)/2), at=u=>v+(w-v)*(u-s)/(t-s);
    for(let j=0;j<n;j++){
      const a=s+(t-s)*j/n,b=s+(t-s)*(j+1)/n;
      // Follow the sweeps already painted on the two marked driveways.
      if((a>=96&&b<=116)||(a>=178&&b<=182)){
        continue;
      }
      K.withTerrainSurface(onWalk,()=>K.slab([P(a,at(a)-.82),P(b,at(b)-.82),
        P(b,at(b)+.82),P(a,at(a)+.82)],0,{mat:'garden-grey-paving',under:false,edge:false,ceil:false}));
      // Only the raised landing gets a visible exposed kerb. Follow the
      // same graded surface as the slabs; this is a face, not another floor
      // or a blocker across either end of the pedestrian route.
      if(a>=175 && b<=208) {
        const outer=u=>P(u,at(u)+.82);
        const [ax,az]=outer(a),[bx,bz]=outer(b);
        const ya=onWalk(ax,az),yb=onWalk(bx,bz);
        const base=u=>worldHeight(u,at(u)+.82)+.006;
        const normal=[-(bz-az),0,bx-ax], len=Math.hypot(normal[0],normal[2]);
        K.withTerrainSurface(0,()=>K.quad(0x8a8275,[[ax,base(a),az],[bx,base(b),bz],
          [bx,yb,bz],[ax,ya,az]],[normal[0]/len,0,normal[2]/len]));
      }
    }
  }
  // Game wayfinding only. Both panels stand outside the walk and existing
  // driveways, so the route remains legible from hotel and brewery ends.
  for(const [s,v,text] of [[8,17.65,['데블스도어 · 파미에스테이션','보행로 →']],
    [281,17.65,['← JW 메리어트 서울','보행로']]]){
    const [x,z]=P(s,v);
    K.withTerrainSurface(onWalk,()=>{
      K.cyl({x,z,y:0,r:.045,h:1.69,mat:0x4f5754,solid:false});
      K.sign(text,{x,z,y:1.81,w:1.65,h:.53,rotY:Math.atan2(.4448,.89563),bg:'#343e3c',fg:'#f4ede0',
        twoSided:true,pxPerM:120});
    });
  }

  const westLoop=roads.get(1232132207).pts.map(local);
  const innerTurn=lotTurn.pts.slice(1).map(local);
  for(const path of [aisle,west,east,westLoop,innerTurn]) ribbon(path,-3,3,'asphalt',.09,true);
  // Two rows of vehicles parallel to the upper western aisles in the
  // aerial. Keep a crossable tail at both ends for each swept turn.
  const parkRot=Math.atan2(.89563,-.4448);
  for(const [v,start,end] of [[21.3,18,79],[31.1,30,78.8]]) {
    patch(start,v-1.1,end,v+1.1,'asphalt',.072);
    for(let s=start;s<=end+.01;s+=6.1) patch(s-.052,v-1.1,s+.052,v+1.1,0xe1dfd2,.087);
    patch(start,v-1.13,end,v-1.02,0xe1dfd2,.086);
    for(let i=0;i<Math.round((end-start)/6.1);i++){
      if((i+(v<25?1:2))%4===0)continue;
      const s=start+(i+.5)*6.1,[x,z]=P(s,v);
      const color=[0x414a4f,0xdfdfd9,0xa9adaf,0xe5e0da,0x4e4844][i%5];
      K.withTerrainSurface(worldHeight(s,v),()=>gardenParkedCar(K,x,z,.09,parkRot,color,'streets'));
    }
  }
  ribbon(aisle,-1.45,-1.16,0xc57691,.111);
  ribbon(east,-.45,-.13,0xc57691,.135);
  ribbon(west.slice(2),.62,.92,0xc57691,.111);
  // Row of head-in surface spaces behind the pedestrian apron. Keep the
  // restaurant entries and the vehicle junction at station 268 clear.
  for(const [start,end] of [[135,177],[211,258],[282,311],[333,356]]){
    for(let s=start;s<=end;s+=2.6){
      patch(s,20.75,s+.09,25.6,0xe5e2d7,.075);
      patch(s,20.75,s+1.95,20.83,0xe5e2d7,.077);
    }
  }
  for(const s of [338.2,340.8,343.4]){
    const [x,z]=P(s,23.7);
    K.floorText('♿',{x,z,y:H(s,23.7)+.12,w:1.25,h:1.25,
      rotY:Math.atan2(.4448,.89563),fg:'#eeeade'});
  }
  // The end of the inner parking row faces a low fenced planting bed.
  // Vehicles leave through the mapped returns to the collector.
  for(const v of [28.8,31.8,34.8]){
    const [x,z]=P(373.4,v), y=H(373.4,v);
    K.box({x,z,y,w:.12,d:.12,h:.9,mat:0x545952,solid:false});
  }
  K.wall(...P(373.4,28.8),...P(373.4,34.8),H(373.4,32)+.65,H(373.4,32)+.75,
    {mat:0x707b70,thick:.08,solid:false});
  K.phys.addWall(...P(373.4,28.8),...P(373.4,34.8),H(373.4,32)-.15,H(373.4,32)+.9,.1,'streets');
  // Long planting beds with rose stone edges divide the inner car park from
  // the public approach. Breaks connect the aisles at the mapped returns.
  for(const [start,end] of [[120,179],[197,207]]){
    for(let s=start;s<end;s+=4){
      const t=Math.min(s+4,end);
      patch(s,35.4,t,39.8,0xa68370,.32);
      patch(s+.04,35.62,t-.04,39.57,'grass',.35);
      for(const v of [35.4,39.8]){
        const a=P(s,v), b=P(t,v);
        K.quad(0xad8875,[[a[0],H(s,v),a[1]],[b[0],H(t,v),b[1]],
          [b[0],H(t,v)+.32,b[1]],[a[0],H(s,v)+.32,a[1]]],
          v===35.4?[-.4448,0,-.89563]:[.4448,0,.89563]);
      }
    }
    for(let s=start+7;s<end-3;s+=13){
      const [x,z]=P(s,37.6);
      K.tree(x,z,{y:H(s,37.6)+.32,h:4.3,kind:'pine'});
    }
  }
}

// The blue-girder parking ramp crosses the level bus-yard aisle. Its south
// landing is on the garden deck. The hotel approach is farther west.
function buildParkingFlyover(K) {
  // Rain tracks run down the pale parapet and bare concrete piers. Keep
  // the painted white plinth separate, as in the view from the bus yard.
  K.texture('parking-ramp-concrete',128,192,(g,w,h)=>{
    const random=K.rand(356129692);
    g.fillStyle='#b0ada6';g.fillRect(0,0,w,h);
    for(let i=0;i<54;i++){
      const x=random()*w, run=8+random()*h*.72;
      const drip=g.createLinearGradient(0,0,0,run);
      drip.addColorStop(0,'rgba(61,64,60,.14)');drip.addColorStop(1,'rgba(80,82,77,0)');
      g.fillStyle=drip;g.fillRect(x,0,1+random()*4,run);
    }
    for(let i=0;i<1300;i++){
      g.fillStyle=i%2?'#ded7c924':'#514e4a1c';g.fillRect(random()*w,random()*h,1,1);
    }
  },[3.6,3.6]);
  const points=K.osm.roads.find(r=>r.id===356129692).pts.slice();
  // Add the transition to the level final 18 m even where OSM only records
  // the bend endpoints.
  let remaining=18;
  for(let i=points.length-1;i>0;i--) {
    const a=points[i-1], b=points[i], len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(len>remaining) {
      const t=1-remaining/len;
      points.splice(i,0,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
      break;
    }
    remaining-=len;
  }
  // This F002 spot lies 1.1 m off the elevated lane centre and on the
  // blue span in the aerial. Its height belongs to the deck, not the aisle below.
  const a=points[1], b=points[2];
  const vx=b[0]-a[0],vz=b[1]-a[1];
  const f=((206.50-a[0])*vx+(58.16-a[1])*vz)/(vx*vx+vz*vz);
  points.splice(2,0,[a[0]+vx*f,a[1]+vz*f]);
  const chain=[0];
  const normals=[];
  for(let i=1;i<points.length;i++){
    const dx=points[i][0]-points[i-1][0], dz=points[i][1]-points[i-1][1];
    const length=Math.hypot(dx,dz);
    chain.push(chain[i-1]+length);
    normals.push([-dz/length,dx/length]);
  }
  const width=5.6, datum=relief(...points[0]);
  const deck=12.6+relief(...points.at(-1))-datum;
  const riseRun=chain.at(-1)-18;
  // Resolve heights at the two landings once. The concrete span crosses the
  // lower service aisle independently of the relief directly beneath it.
  const measured=exteriorReliefEnabled()?gardenSurveyY(18.22)-datum:
    .035+(deck-.035)*chain[2]/riseRun;
  const height=s=>s<=chain[2] ? .035+(measured-.035)*s/chain[2]:
    measured+(deck-measured)*Math.min(1,(s-chain[2])/(riseRun-chain[2]));
  // A shared cross section at each bend keeps the deck and parapets continuous.
  const edges=points.map(([x,z],i)=>{
    const a=normals[Math.max(0,i-1)], b=normals[Math.min(i,normals.length-1)];
    const scale=width/2/(1+a[0]*b[0]+a[1]*b[1]);
    return [-1,1].map(side=>[x+side*scale*(a[0]+b[0]),z+side*scale*(a[1]+b[1])]);
  });
  K.withTerrainAnchor(...points[0], buildSpan);
  function buildSpan() {
    for(let i=1;i<points.length;i++){
      const a=points[i-1], b=points[i], y0=height(chain[i-1]), y1=height(chain[i]);
      const [l,r]=edges[i-1], [L,R]=edges[i];
      const v=([x,z],y)=>[x,y,z];
      const corners=[v(r,y0),v(R,y1),v(L,y1),v(l,y0)];
      K.quad('asphalt',corners,[0,1,0]);
      // The last piece lies on the parking roof slab: its soffit and blue girder face would hang 0.6 m
      // below the third-floor ceiling, so they are drawn only where the span is in the open.
      const onRoof=i===points.length-1;
      // The piece before it crosses the 3F screen of the parking deck (famille offset -1.4) about 4 m
      // before the joint: clip those faces to the outside of that screen.
      const below=(color,p,n)=>{
        if(i!==points.length-2)return K.quad(color,p,n);
        const out=[], side=([x,,z])=>.4448*(x-71.26)+.89563*(z-143.25)+1.4;
        p.forEach((q,k)=>{
          const o=p[(k+1)%4], f=side(q), g=side(o);
          if(f<0)out.push(q);
          if((f<0)!==(g<0))out.push(q.map((c,m)=>c+(o[m]-c)*f/(f-g)));
        });
        for(let k=1;k+1<out.length;k+=2)K.quad(color,[out[0],out[k],out[k+1],out[Math.min(k+2,out.length-1)]],n);
      };
      if(!onRoof)below(0x697077,corners.slice().reverse().map(([x,y,z])=>[x,y-.23,z]),[0,-1,0]);
      const length=chain[i]-chain[i-1];
      K.phys.addRamp(...a,...b,width/2,y0,y1,{tag:'streets'});
      if(i<points.length-1){
        const [x,z]=b;
        const joint=Array.from({length:12},(_,j)=>[x+width/2*Math.cos(j*Math.PI/6),z+width/2*Math.sin(j*Math.PI/6)]);
        K.phys.addSurface(joint,y1,{tag:'streets'});
      }
      for(const [side,start,end] of [[1,r,R],[-1,l,L]]){
        const normal=[normals[i-1][0]*side,0,normals[i-1][1]*side];
        for(const [bottom,top,color] of [[-.23,.47,'parking-ramp-concrete'],[.79,.87,0xa9abab]]){
          K.quad(color,[v(start,y0+bottom),v(end,y1+bottom),v(end,y1+top),v(start,y0+top)],normal,
            [[chain[i-1]/3,1],[chain[i]/3,1],[chain[i]/3,0],[chain[i-1]/3,0]]);
        }
        if(!onRoof){
          // Two recessed plate girders flank the lighter deck soffit.
          // Derive offsets from the shared bend cross-sections so neither
          // flange breaks where the ramp curves onto the garage.
          const inset=(p,c,d)=>p.map((x,j)=>x+(c[j]-x)*d/(width/2));
          const edge=(d,dy)=>[v(inset(start,a,d),y0+dy),v(inset(end,b,d),y1+dy)];
          const strip=(lo,hi,mat,n)=>below(mat,[lo[0],lo[1],hi[1],hi[0]],n);
          strip(edge(.38,-.96),edge(.38,-.23),0x376b91,normal);
          strip(edge(.49,-.96),edge(.49,-.23),0x254961,normal.map(v=>-v));
          strip(edge(.19,-.98),edge(.19,-.90),0x335874,normal);
          strip(edge(.19,-.97),edge(.66,-.97),0x263d50,[0,-1,0]);
          strip(edge(.19,-.90),edge(.38,-.90),0x64849b,[0,1,0]);
        }
        const pieces=Math.ceil(length/3);
        for(let j=0;j<pieces;j++){
          const at=t=>start.map((n,k)=>n+(end[k]-n)*t);
          const h=t=>y0+(y1-y0)*t;
          const t=j/pieces, t2=(j+1)/pieces, [x,z]=at(t);
          K.box({x,z,y:h(t)+.46,w:.075,d:.075,h:.37,mat:0xa8abac,solid:false});
          K.phys.addWall(x,z,...at(t2),h(t)-.9,h(t2)+.9,.07,'streets');
        }
      }
      // Supports are off the through lane at the crossing.
      if(i===1||i===2){
        for(const t of (i===1?[.32,.65]:[.42])){
          const h=y0+(y1-y0)*t, x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
          const rotY=Math.atan2(b[0]-a[0],b[1]-a[1]);
          const foot=relief(x,z)-datum-.1;
          const whiteBase=Math.min(foot+1.15,h-.9);
          if(whiteBase>foot) K.box({x,z,y:foot,w:3.6,d:1.5,h:whiteBase-foot,rotY,mat:0xe2e0db,solid:true});
          if(h-.88>whiteBase) K.box({x,z,y:whiteBase,w:3.6,d:1.5,h:h-.88-whiteBase,rotY,mat:'parking-ramp-concrete',solid:true});
          K.box({x,z,y:h-1.55,w:width-.15,d:1.65,h:.59,rotY,mat:'parking-ramp-concrete',solid:false});
          for(const side of [-1,1]){
            const [nx,nz]=normals[i-1],off=side*(width/2-.43);
            K.box({x:x+nx*off,z:z+nz*off,y:h-.96,w:.53,d:.62,h:.08,rotY,mat:0x474d51,solid:false});
          }
        }
      }
    }
  }
}

// Retain Seoul's surveyed trunk positions. Each short row shares a draw and the
// three rows share the same near mesh. The photographed unplanted gaps stay open.
function plantSurveyedPinOaks(K){
  const strips=[
    [[-249.64,-51.87],[-243.79,-54.39],[-238.18,-56.66],[-232.33,-59.06],[-225.84,-61.08],[-216.48,-60.76]],
    [[-188.67,-70.99]],
    [[-123.25,-97.99],[-119.37,-96.52],[-114.38,-98.41]],
  ];
  const subject='반포센트럴자이 앞 신반포로 · 대왕참나무';
  let fallback,mat,phase;
  strips.forEach((sites,i)=>{
    const xs=sites.map(p=>p[0]),zs=sites.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    const x=(x0+x1)/2,z=(z0+z1)/2,ground=relief(x,z),name=subject+' 열 '+(i+1);
    K.detail({name,floor:'지상',rect:[x0-3,z0-3,x1+3,z1+3],y0:0,y1:8.1,
      visualOnly:true,silhouetteDistance:240,visibleFrom:(_x,y)=>y>-1},kit=>{
      const T=kit.THREE;
      if(!fallback){
        const {calendar,parts}=publicPinOakOutline();
        const now=new Date(Date.now()+9*3600000);
        const monthDay=(now.getUTCMonth()+1)*100+now.getUTCDate();
        for(const [start,row] of calendar)if(monthDay>=start)phase=row;
        fallback=pinOakSilhouette(T,parts,phase);
        mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
        mat.defines={BANPO_RIGID:1,STREET_TREE:1};
      }
      const instances=sites.map(([sx,sz])=>{
        const matrix=new T.Matrix4().makeRotationY((sx*3+sz)%6);
        matrix.setPosition(sx-x,relief(sx,sz)-ground,sz-z);
        return {matrix,color:new T.Color().setScalar(.90+(Math.abs(Math.round(sx*7+sz*3))%9)*.016)};
      });
      placeSingleDetail(kit,{name,nativeInstanceName:subject,file:'../sinbanpo-public-oaks/pin-oak.glb',
        at:[x,0,z],angle:0,rigidGround:ground,fallback,fallbackMaterial:mat,instances,
        range:43,exitRange:51,eyeHeight:4.1,floorTolerance:13,
        loadSurface:async file=>{
          const {loadArchitecture}=await import('../../assets/models/interior-architecture/model.js');
          const [surface]=await loadArchitecture(file),map=surface.material.map;
          map.offset.y=-phase/8;
          const painted=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.39});
          painted.defines={BANPO_RIGID:1,STREET_TREE:1};surface.material=painted;
          return [surface];
        }});
    });
  });
}

function pinOakSilhouette(T,parts,phase){
  const vertices=[],colors=[];
  const leafTone=[0x527340,0x857447,0x926445,0x625646,0x9aa55c][phase];
  const width=[1,.98,.80,0,.73][phase];
  for(const [shade,cm,faces] of parts){
    const foliage=shade>0;
    if(foliage && !width)continue;
    const mid=[0,0,0];
    for(let i=0;i<cm.length;i++)mid[i%3]+=cm[i]/(cm.length/3);
    const c=new T.Color(foliage?leafTone:0x60594c).multiplyScalar(foliage?shade:1);
    for(let face=0;face<faces.length;face+=3){
      if(foliage && phase===2 && (face/3)%5===1)continue;
      for(let corner=0;corner<3;corner++){
        const vertex=faces[face+corner]*3;
        for(let axis=0;axis<3;axis++){
          const v=cm[vertex+axis];
          vertices.push((foliage?mid[axis]+(v-mid[axis])*width:v)/100);
        }
        colors.push(c.r,c.g,c.b);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();return geo;
}

// Centimetres in the game's Y-up frame, exported from the editable distant tree.
function publicPinOakOutline(){
  // BEGIN PUBLIC PIN OAK OUTLINE
  const pinOakCalendar=[[0,2],[301,3],[405,4],[501,0],[1001,1],[1120,2]];
  const pinOakDistant=[
    [0.93,[-89,304,-58,24,442,-62,-59,451,-168,-193,427,-128,-193,457,4,-59,433,44,-81,580,-53],[0,2,1,6,1,2,0,3,2,6,2,3,0,4,3,6,3,4,0,5,4,6,4,5,0,1,5,6,5,1]],
    [0.97,[83,329,-76,200,481,-124,80,450,-193,-28,473,-108,26,467,13,167,454,3,75,601,-71],[0,2,1,6,1,2,0,3,2,6,2,3,0,4,3,6,3,4,0,5,4,6,4,5,0,1,5,6,5,1]],
    [0.9,[64,316,106,150,446,39,18,450,19,-44,465,130,51,437,219,170,467,163,58,590,98],[0,2,1,6,1,2,0,3,2,6,2,3,0,4,3,6,3,4,0,5,4,6,4,5,0,1,5,6,5,1]],
    [0.99,[-80,388,94,-37,503,-7,-181,532,24,-194,503,161,-58,521,215,40,521,111,-72,644,87],[0,2,1,6,1,2,0,3,2,6,2,3,0,4,3,6,3,4,0,5,4,6,4,5,0,1,5,6,5,1]],
    [0.98,[99,453,14,107,591,-81,8,576,-16,45,572,92,166,593,93,204,563,-14,89,705,13],[0,2,1,6,1,2,0,3,2,6,2,3,0,4,3,6,3,4,0,5,4,6,4,5,0,1,5,6,5,1]],
    [1.02,[-45,498,-72,-85,632,-163,-147,609,-71,-72,640,12,36,613,-28,28,626,-136,-40,750,-66],[0,2,1,6,1,2,0,3,2,6,2,3,0,4,3,6,3,4,0,5,4,6,4,5,0,1,5,6,5,1]],
    [1.07,[-6,564,20,-68,667,-37,-86,691,58,6,682,104,82,673,36,36,697,-51,-5,800,19],[0,2,1,6,1,2,0,3,2,6,2,3,0,4,3,6,3,4,0,5,4,6,4,5,0,1,5,6,5,1]],
    [0,[0,0,-16,-16,0,0,0,0,16,16,0,0,1,320,-10,-9,320,0,1,320,10,12,320,0,4,774,-5,3,774,-4,4,774,-3,5,774,-4,0,283,-6,-5,284,4,5,288,2,-124,499,-81,-124,499,-80,-123,499,-80,0,323,-5,-5,329,2,5,325,4,115,522,-106,114,522,-106,115,522,-105,0,370,-4,-5,365,4,5,362,1,89,511,147,88,510,147,90,510,147,0,410,-5,-5,403,1,5,407,4,-111,573,130,-111,573,130,-110,573,131,0,448,-6,-4,450,3,4,444,3,137,636,19,136,636,20,137,636,20,0,485,-5,-5,488,3,5,490,2,-62,681,-100,-63,681,-99,-61,681,-99,0,529,-6,-5,527,3,5,528,3,-8,739,28,-8,739,29,-7,739,29],[0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7,4,5,9,4,9,8,5,6,10,5,10,9,6,7,11,6,11,10,7,4,8,7,8,11,12,13,16,12,16,15,13,14,17,13,17,16,14,12,15,14,15,17,18,19,22,18,22,21,19,20,23,19,23,22,20,18,21,20,21,23,24,25,28,24,28,27,25,26,29,25,29,28,26,24,27,26,27,29,30,31,34,30,34,33,31,32,35,31,35,34,32,30,33,32,33,35,36,37,40,36,40,39,37,38,41,37,41,40,38,36,39,38,39,41,42,43,46,42,46,45,43,44,47,43,47,46,44,42,45,44,45,47,48,49,52,48,52,51,49,50,53,49,53,52,50,48,51,50,51,53]],
  ];
  // END PUBLIC PIN OAK OUTLINE
  return {calendar:pinOakCalendar,parts:pinOakDistant};
}

// Existing Banpo Mido 1 (not the proposed redevelopment) and the public face
// of the CMC main building. Both use mapped ground footprints, not aerial
// roof pixels, which shift towards the camera on tall buildings.
function buildMidoFrontage(K) {
  const slabHeight = 2.9, roof = 15 * slabHeight;
  // Reference: the 2024 ground photo shows shut/open balcony leaves, pale
  // aluminium and cream concrete, not a uniform glass curtain wall.
  K.texture('mido-window-bank',1024,512,(g,w,h)=>{
    const rnd=K.rand(7804);
    const fleck=(n,style)=>{g.fillStyle=style;for(let i=0;i<n;i++)
      g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2);};
    g.fillStyle='#d7d7ce';g.fillRect(0,0,w,h);
    fleck(6400,'#77776c18');fleck(3400,'#ffffed31');
    const panes=['#394648','#526768','#52605e','#9eb1af','#283230','#657879','#a0a7a0','#748988'];
    for(let col=0;col<8;col++){
      const x=col*128;
      g.fillStyle='#9d9e96';g.fillRect(x+7,65,114,362);
      g.fillStyle='#242f30';g.fillRect(x+10,73,108,342);
      const widths=col%3===1?[29,25,23,25]:[35,20,27,20];
      let q=x+12;
      for(let j=0;j<widths.length;j++){
        const d=widths[j], shade=panes[Math.floor(rnd()*panes.length)];
        g.fillStyle=shade;g.fillRect(q,79,d-2,259);
        const sky=g.createLinearGradient(0,79,0,337);
        sky.addColorStop(0,'#bfd9d558');sky.addColorStop(.54,'#a2b8ae13');
        sky.addColorStop(1,'#19231d51');g.fillStyle=sky;g.fillRect(q,79,d-2,259);
        // Dark lower glazing / older balcony guards, never over the jamb.
        g.fillStyle=j===3&&col%3===1?'#b6bbb4':'#303a3b';
        g.fillRect(q,339,d-2,69);
        g.fillStyle='#b1b8b2';g.fillRect(q,336,d-2,3);
        if((col===2&&j===0)||(col===6&&j===2)){
          g.fillStyle='#b3af9c80';g.fillRect(q+2,84,d-6,239);
          g.fillStyle='#625e5145';for(let c=q+4;c<q+d-4;c+=4)g.fillRect(c,85,1,237);
        }
        g.fillStyle='#d1d4ca';g.fillRect(q+d-3,76,2,334);q+=d;
      }
      g.fillStyle='#e5e5d9';g.fillRect(x+7,66,114,8);g.fillRect(x+7,413,114,8);
      g.fillStyle='#eeeae0';g.fillRect(x+8,70,3,345);
      g.fillStyle='#a6a397';g.fillRect(x+9,421,110,4);
    }
    g.fillStyle='#b6b5aa';g.fillRect(0,494,w,4);
    g.fillStyle='#dfddd1';g.fillRect(0,498,w,5);
  },[25.6,slabHeight]);
  K.texture('mido-gable',512,256,(g,w,h)=>{
    const rnd=K.rand(905);
    g.fillStyle='#d7d8d0';g.fillRect(0,0,w,h);
    g.fillStyle='#c2c3ba65';g.fillRect(0,0,22,h);g.fillRect(490,0,22,h);
    g.fillStyle='#c6c7bb50';g.fillRect(157,0,192,h);
    g.fillStyle='#a5a79a38';
    for(let i=0;i<3700;i++)g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1);
    // Formwork pattern flanking the narrow stair core shown in the photo.
    for(const [lo,hi] of [[24,153],[351,488]]){
      g.save();g.beginPath();g.rect(lo,0,hi-lo,h);g.clip();
      for(let row=-1;row<9;row++)for(let x=lo-32;x<hi+42;x+=32){
        const y=row*32;
        g.lineWidth=1.2;g.strokeStyle='#9ca1956d';
        g.beginPath();g.moveTo(x,y);g.lineTo(x+16,y+16);g.lineTo(x+32,y);g.stroke();
        g.strokeStyle='#f1f2e6b0';g.beginPath();g.moveTo(x,y+3);g.lineTo(x+16,y+19);g.lineTo(x+32,y+3);g.stroke();
      }
      g.restore();
    }
    for(const x of [197,288]){
      g.fillStyle='#b1b2a8';g.fillRect(x-2,51,29,49);
      g.fillStyle='#3d4745';g.fillRect(x,54,25,43);
      g.fillStyle='#73817c';g.fillRect(x,54,25,2);
      g.fillStyle='#e4e4d6';g.fillRect(x-3,99,31,3);
    }
    g.fillStyle='#a9aa9f';g.fillRect(155,252,195,2);
  },[13,slabHeight]);
  // The 308 number sits on a largely blind, diagonally patterned panel
  // facing the public approach, not on the generic stair-window treatment.
  K.texture('mido-308-concrete-relief',512,384,(g,w,h)=>{
    g.fillStyle='#d5d7d1';g.fillRect(0,0,w,h);
    const rnd=K.rand(308);
    for(let i=0;i<1900;i++){
      g.fillStyle=rnd()>.57?'#8e96941b':'#f8f6ec27';
      g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2);
    }
    const pass=(stroke,offset)=>{
      g.strokeStyle=stroke;g.lineWidth=2.25;g.beginPath();
      for(let ix=-1;ix<5;ix++)for(let iz=-1;iz<4;iz++){
        const x=ix*128,y=iz*128+offset;
        for(let k=0;k<6;k++){
          const q=k*6;
          if((ix+iz+20)%2){
            g.moveTo(x,y+64+q);g.lineTo(x+48-q,y+16);g.lineTo(x+88,y+56+q);
            g.lineTo(x+128,y+16+q);
          }else{
            g.moveTo(x,y+16+q);g.lineTo(x+40,y+56+q);g.lineTo(x+80+q,y+16);
            g.lineTo(x+128,y+64-q);
          }
        }
      }
      g.stroke();
    };
    pass('#74817a80',0);pass('#f7f8ede0',2.45);
    g.fillStyle='#9aa39b58';g.fillRect(0,382,w,2);
  },[6.4,4.8]);
  K.texture('mido-308-number',256,128,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    g.font='700 105px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#273138';
    g.fillText('308',w/2,h/2+2,w*.89);
  },[3.65,1.6],{transparent:true});
  K.texture('mido-plinth',256,256,(g,w,h)=>{
    const rnd=K.rand(112);
    g.fillStyle='#b9b7a8';g.fillRect(0,0,w,h);
    const damp=g.createLinearGradient(0,0,0,h);
    damp.addColorStop(0,'#c6c4b4');damp.addColorStop(1,'#8a8979');
    g.fillStyle=damp;g.fillRect(0,0,w,h);
    for(let i=0;i<2400;i++){const r=rnd();g.fillStyle=r>.5?'#5a5a4c1e':'#e9e4d125';
      g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,2+rnd()*3);}
    g.fillStyle='#76786748';g.fillRect(0,0,2,h);
  },[4.1,3.2]);
  // One evidence-matched elevation first. The annotated site plan shows
  // 307's eight-unit long leg and a separate two-unit return. The northeast
  // photo sees that leg obliquely from outside, not the opposite access side.
  // All depths and fine subdivisions here are approximations, not a survey.
  const build307Balconies=(a,c,nx,nz,len)=>{
    const dx=(c[0]-a[0])/len,dz=(c[1]-a[1])/len;
    const V=(u,y,d)=>[a[0]+dx*u+nx*d,y,a[1]+dz*u+nz*d];
    const front=(u,U,y,Y,d,mat,uv)=>K.quad(mat,[V(u,y,d),V(U,y,d),V(U,Y,d),V(u,Y,d)],[nx,0,nz],uv);
    const strip=(u,U,y,d,D,mat)=>K.quad(mat,[V(u,y,d),V(U,y,d),V(U,y,D),V(u,y,D)],[0,1,0]);
    const ret=(u,y,Y,d,D,sign,mat)=>K.quad(mat,[V(u,y,d),V(u,y,D),V(u,Y,D),V(u,Y,d)],[dx*sign,0,dz*sign]);
    const w=len/8, depth=-.36;
    // Full-height pale concrete jambs interrupt dark window groups, with
    // visible corner returns when seen alongside the outer plinth.
    for(let i=0;i<=8;i++){
      const span=i===0||i===8?.60:.51;
      const u=Math.max(0,i*w-span/2), U=Math.min(len,i*w+span/2);
      front(u,U,0,roof,.035,'mido-gable',[[.28,0],[.29,0],[.29,0.88],[.28,.88]]);
      if(i>0)ret(u,0,roof,depth,.035,-1,0xaea99d);
      if(i<8)ret(U,0,roof,depth,.035,1,0xc8c4b7);
    }
    for(let floor=0;floor<15;floor++){
      const y=floor*slabHeight;
      for(let bay=0;bay<8;bay++){
        const u=bay*w+(bay===0?.30:.255),U=(bay+1)*w-(bay===7?.30:.255);
        const slabY=y+.47, glassTop=y+2.86;
        front(u,U,y,y+.47,0,0xd0cdc1);
        strip(u,U,slabY,depth,.075,0xe1ddd0);
        front(u,U,slabY-.085,slabY,.075,0xd9d6cd);
        const phase=((bay*3+floor*5+Math.floor(floor/3))%8)/8;
        // About three groups per home-width, with painted sliding leaves and
        // lower opaque pieces kept behind the casting plane of the jamb.
        front(u,U,y,glassTop,depth,'mido-window-bank',[[phase,0],[phase+.375,0],[phase+.375,1],[phase,1]]);
        front(u,U,glassTop,y+slabHeight,depth,0xaaa89a);
      }
    }
  };
  const build308Gable=(a,c,nx,nz,len)=>{
    const dx=(c[0]-a[0])/len,dz=(c[1]-a[1])/len;
    const V=(u,y,d)=>[a[0]+u*dx+d*nx,y,a[1]+u*dz+d*nz];
    const light=0xdaddd5, edge=0xc3c7c1, low=1.76;
    const panel=(u,U,y,Y,d,mat,uv)=>K.quad(mat,
      [V(u,y,d),V(U,y,d),V(U,Y,d),V(u,Y,d)],[nx,0,nz],uv);
    // Wide blank concrete bands flank the patterned spine. Thin cast joints
    // and projecting edge ribs give the panel shape under an oblique view.
    panel(0,len,0,roof,.005,light);
    const u=len*.27, U=len*.76, step=3*slabHeight;
    for(let y=low;y<roof-.65;y+=step){
      const Y=Math.min(y+step-.035,roof-.65);
      panel(u,U,y,Y,.022,'mido-308-concrete-relief',[[0,0],[1,0],[1,(Y-y)/4.8],[0,(Y-y)/4.8]]);
    }
    const rib=(u)=>{const q=V(u,0,.06);K.box({
      x:q[0],z:q[2],y:0,h:roof-.22,w:.21,d:.22,rotY:Math.atan2(nx,nz),mat:edge,solid:false
    });};
    for(const pos of [len*.232,len*.79])rib(pos);
    const mid=(u+U)/2,y=roof-8.0;
    panel(mid-1.825,mid+1.825,y-.80,y+.80,.045,'mido-308-number',[[0,0],[1,0],[1,1],[0,1]]);
  };
  for(const id of MIDO_FIRST){
    const b=K.osmBuilding(id)[0];if(!b)continue;
    const p=b.poly, [x0,z0,x1,z1]=K.polyBBox(p);
    if(!K.areaMayKeep(x0,z0,x1,z1,-5,roof+2))continue;
    const centre=[(x0+x1)/2,(z0+z1)/2], normals=K.orient(p);
    K.withTerrainAnchor(...centre,()=>{
      K.hpoly(0x526c5c,p,roof+.11);
      // A deep footing intersects the existing hillside without flattening it.
      K.phys.addPolyWalls(p,-10,roof+.12,.10,'streets');
      for(let i=0;i<p.length;i++){
        const a=p[i], c=p[(i+1)%p.length], [nx,nz]=normals[i], len=Math.hypot(c[0]-a[0],c[1]-a[1]);
        const wide=len>18, mat=wide?'mido-window-bank':'mido-gable';
        // Fit whole window bays on each mapped face: no chopped glass at corners.
        const bays=Math.max(1,Math.round(len/3.2));
        const tile=wide?len/(bays/8):len;
        const face=(lo,hi,material,v0,v1,u0=0,dU=len/tile)=>K.quad(material,
          [[a[0],lo,a[1]],[c[0],lo,c[1]],[c[0],hi,c[1]],[a[0],hi,a[1]]],[nx,0,nz],
          [[u0,v0],[u0+dU,v0],[u0+dU,v1],[u0,v1]]);
        face(-10,0,'mido-plinth',0,3.125,0,len/4.1);
        // Projected slab edge gives the glass line a silhouette on oblique
        // approaches. Visual only: the footprint remains the collision wall.
        if(id===333257777&&i===2)build307Balconies(a,c,nx,nz,len);
        else if(id===333257775&&i===1)build308Gable(a,c,nx,nz,len);
        else if(wide)for(let level=0;level<15;level++){
          const floorY=level*slabHeight;
          const phase=((level*3+Math.floor(level/3)+id+i)%8)/8;
          face(floorY,(level+1)*slabHeight,mat,0,1,phase);
          const y=floorY+.46;
          const A=[a[0]+nx*.105,y,a[1]+nz*.105],B=[c[0]+nx*.105,y,c[1]+nz*.105];
          K.quad(0xd1d1c5,[A,B,[B[0],y+.075,B[2]],[A[0],y+.075,A[2]]],[nx,0,nz]);
          K.quad(0xdeded1,[[a[0],y+.075,a[1]],[A[0],y+.075,A[2]],
            [B[0],y+.075,B[2]],[c[0],y+.075,c[1]]],[0,1,0]);
        }
        else face(0,roof,mat,0,15);
        face(roof,roof+.42,0x9da89c,0,1);
        if(!(id===333257775&&i===1)&&len>8&&len<18&&nx>.45&&b.name){
          K.sign(b.name,{x:(a[0]+c[0])/2+nx*.08,z:(a[1]+c[1])/2+nz*.08,
            y:roof-7.8,w:3.35,h:.80,rotY:Math.atan2(nx,nz),fg:'#3e4848',bg:null,pxPerM:96});
        }
      }
    });
  }
  // North-east approach follows the mapped service road, on the inner edge
  // of the curve. Do not invent a gate or import the redevelopment drawing.
  const path=[[456.22,325.62],[453.84,327.26],[450.65,332.56],[447.93,336.32],[434.78,353.25],[428.68,361.58]];
  const edge=(i,offset)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],p=path[i];
    const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
    return [p[0]-dz/d*offset,p[1]+dx/d*offset];
  };
  for(let i=1;i<path.length;i++){
    K.slab([edge(i-1,2.87),edge(i,2.87),edge(i,4.24),edge(i-1,4.24)],.087,
      {mat:'streets-pavers',side:0xa9a396,thick:.088,ceil:false});
  }
}

function buildSeoulStMaryFrontage(K) {
  const hospital=K.osmBuilding(184583238)[0];if(!hospital)return;
  const ox=-40.25,oz=435.12,theta=Math.atan2(14.91,82.22);
  const cu=Math.cos(theta),su=Math.sin(theta);
  const P=(u,v)=>[ox+cu*u+su*v,oz-su*u+cu*v];
  const rect=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
  // The kit's gloss cube depicts an indoor ceiling; on this outdoor
  // curtain wall it reads like repeating light blobs. Paint the sky tint instead.
  const wardGlass='cmc-glass-bands', podiumGlass='cmc-podium-glass';
  // Blue-grey window glass is interrupted by thinner dark frames and opaque
  // pale spandrels. Draw original atlases from exterior refs; no photo decals.
  const glazing=(g,w,h,podium)=>{
    const rnd=K.rand(podium?245:867);
    const colours=['#6f91ab','#62829e','#476984','#56778e','#91aab7','#577c98','#738ea4'];
    g.fillStyle='#a8b0b4';g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      const x=i*w/8, a=w/8;
      const sky=g.createLinearGradient(0,30,0,h-31);
      sky.addColorStop(0,podium?'#9cb5c2':'#92adc4');
      sky.addColorStop(.28,colours[(i*5)%7]);sky.addColorStop(1,podium?'#526b7d':'#344e6c');
      g.fillStyle=sky;g.fillRect(x+3,31,a-5,h-58);
      g.fillStyle=['#3149592c','#d6e3ea22','#576e8b35'][i%3];
      g.fillRect(x+3,36,a-5,118);
      const shade=.60+rnd()*.29;
      g.fillStyle='#e1e9e627';g.fillRect(x+4,39,(a-7)*shade,154);
      g.fillStyle='#3f535f';g.fillRect(x,0,3,h);g.fillRect(x+3,podium?202:138,a-3,3);
      g.fillStyle='#c1c9c9';g.fillRect(x+3,0,1,h);
    }
    for(const [y,t,col] of [[0,10,'#cad0ce'],[10,4,'#5c6b71'],[h-34,5,'#394e5c'],
      [h-29,podium?25:17,podium?'#688698':'#aeb7bb'],[h-11,2,'#3a4b57']]){
      g.fillStyle=col;g.fillRect(0,y,w,t);
    }
  };
  K.texture('cmc-glass-bands',1024,256,(g,w,h)=>glazing(g,w,h,false),[12,4.55]);
  K.texture('cmc-podium-glass',1024,256,(g,w,h)=>glazing(g,w,h,true),[12,4.55]);
  // The Digital Library view shows bright floor rails and irregular darker
  // window runs on the two flat south ward wings, not a tiled set of blinds.
  // One original elevation atlas replaces the two repeating south faces.
  const southWard=K.texture('cmc-south-ward-elevation',1024,512,(g,w,h)=>{
    const rnd=K.rand(831);
    const rows=17, cols=26, dy=h/rows, dx=w/cols;
    const glass=['#4e6e73','#658589','#5a797f','#78969a','#54757b'];
    g.fillStyle='#42575c';g.fillRect(0,0,w,h);
    for(let row=0;row<rows;row++){
      const y=row*dy, darkStart=Math.floor(rnd()*10), darkEast=13+Math.floor(rnd()*10);
      g.fillStyle=row%4===0?'#b4bab6':'#a8b3b1';g.fillRect(0,y,w,3);
      g.fillStyle='#788986';g.fillRect(0,y+3,w,1.1);
      for(let bay=0;bay<cols;bay++){
        const x=bay*dx, dark=(bay>=darkStart&&bay<darkStart+2)||(bay>=darkEast&&bay<darkEast+2);
        g.fillStyle=glass[Math.floor(rnd()*glass.length)];g.fillRect(x+1,y+4.1,dx-2,dy-5);
        if(dark){
          g.fillStyle='#344d53';g.fillRect(x+1,y+4.1,dx-2,dy*.55);
        }else{
          g.fillStyle='#a7bcb94a';g.fillRect(x+1,y+5,(dx-2)*(.35+.55*rnd()),dy*.48);
        }
        g.fillStyle='#3b535d';g.fillRect(x+1,y+dy*.68,dx-2,1.3);
      }
    }
  },[77,76]);

  // The south wall has real aluminium bars below. Omit painted mullions
  // on its material so that two overlapping grids never alias at distance.
  const southGlass=K.texture('cmc-south-pane',256,256,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#88a9bd');sky.addColorStop(.57,'#698fa9');sky.addColorStop(1,'#4b718d');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    const bounce=g.createLinearGradient(0,0,w,0);
    bounce.addColorStop(0,'#b1c9d400');bounce.addColorStop(.42,'#b1c9d42d');
    bounce.addColorStop(1,'#b1c9d400');
    g.fillStyle=bounce;g.fillRect(0,0,w,h);
    g.fillStyle='#a0b5bc';g.fillRect(0,213,w,27);
    g.fillStyle='#526b7b';g.fillRect(0,240,w,16);
  },[12,4.55]);
  K.texture('cmc-orange-cladding',512,384,(g,w,h)=>{
    const rnd=K.rand(2098);
    g.fillStyle='#755147';g.fillRect(0,0,w,h);
    const palette=['#a36c54','#a6725a','#a06a55','#98634f','#a57057','#a77059','#9f6a55'];
    for(let row=0;row<6;row++)for(let col=0;col<4;col++){
      const x=col*128,y=row*64;
      g.fillStyle=palette[Math.floor(rnd()*palette.length)];g.fillRect(x+1,y+1,126,62);
      g.fillStyle='#d1a18746';g.fillRect(x+1,y+1,126,1);
    }
    for(let i=0;i<5100;i++){
      g.fillStyle=rnd()>.52?'#613a2c19':'#e7bb9420';
      g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1);
    }
  },[5.28,3.3]);
  const silverPanels=K.texture('cmc-thin-panel',384,256,(g,w,h)=>{
    g.fillStyle='#aeb7bd';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64){
      g.fillStyle='#969fa5';g.fillRect(0,y,w,1);
      for(let x=0;x<w;x+=96)g.fillRect(x,y,1,64);
      g.fillStyle='#c4cbcc';g.fillRect(0,y+1,w,1);
    }
  },[4.8,2.4]);
  const shaft=K.texture('cmc-shaft',768,256,(g,w,h)=>{
    const t=g.createLinearGradient(0,0,w,0);
    t.addColorStop(0,'#a5afb9');t.addColorStop(.45,'#c0c7cc');t.addColorStop(1,'#a5b1bb');
    g.fillStyle=t;g.fillRect(0,0,w,h);
    g.fillStyle='#939ea8';g.fillRect(0,0,w,2);g.fillRect(0,130,w,1);
    for(let x=48;x<w;x+=96)g.fillRect(x,0,1,h);
    g.fillStyle='#596d7a';g.fillRect(124,66,508,23);
    g.fillStyle='#354e60';g.fillRect(126,70,503,15);
    g.fillStyle='#bec7ca';g.fillRect(120,63,515,3);g.fillRect(121,89,514,4);
    g.fillStyle='#87969f';for(let x=171;x<628;x+=63)g.fillRect(x,68,3,19);
  },[22,4.55]);
  K.texture('cmc-vent',96,64,(g,w,h)=>{
    g.fillStyle='#26373e';g.fillRect(0,0,w,h);
    g.fillStyle='#566167';for(let i=0;i<w;i+=8)g.fillRect(i,0,1,h);
  },[2.2,2.4]);
  K.texture('cmc-south-canopy-soffit',768,432,(g,w,h)=>{
    g.fillStyle='#b3b6b4';g.fillRect(0,0,w,h);
    const rnd=K.rand(481);
    const cols=8,rows=5,dx=w/cols,dy=h/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      g.fillStyle=['#c0c4c0','#b9bfbb','#bcc1bd','#b8bdb9'][(i*3+j*7)%4];
      g.fillRect(i*dx+1.4,j*dy+1.4,dx-2.8,dy-2.8);
    }
    g.fillStyle='#646f661f';
    for(let i=0;i<1900;i++)g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1);
  },[11.6,6.4]);
  const [x,z]=P(24,1);
  const box=(u,v,y,w,d,h,mat,opts={})=>{const [x,z]=P(u,v);K.box({x,z,y,w,d,h,mat,rotY:theta,solid:false,...opts});};
  const plaque=(text,u,v,y,w,h,opts={})=>{const [x,z]=P(u,v);K.sign(text,{x,z,y,w,h,rotY:theta,fg:'#e8efea',bg:null,bold:true,...opts});};
  const wall=(u,v,U,V,y,h,mat,o={})=>K.wall(...P(u,v),...P(U,V),y,h,{mat,thick:.16,...o});
  K.withTerrainAnchor(x,z,()=>{
    const shell=hospital.poly, normals=K.orient(shell), podiumTop=28;
    for(let i=0;i<shell.length;i++){
      if(i===8)continue; // the real recessed public face is drawn below
      const a=shell[i],b=shell[(i+1)%shell.length], [nx,nz]=normals[i];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      K.quad(0xbcc4bd,[[a[0],-13,a[1]],[b[0],-13,b[1]],[b[0],.3,b[1]],[a[0],.3,a[1]]],[nx,0,nz]);
      K.quad(podiumGlass,[[a[0],.3,a[1]],[b[0],.3,b[1]],[b[0],21.6,b[1]],[a[0],21.6,a[1]]],
        [nx,0,nz],[[0,0],[len/12,0],[len/12,21.3/4.55],[0,21.3/4.55]]);
      // Marriott archive: the rust-red top band continues across both
      // north-facing steps. Only the short west wing stays silver.
      const clad=i>=11&&i<=17, tile=clad?'cmc-orange-cladding':silverPanels;
      const at=(d,y,depth=0)=>[a[0]+(b[0]-a[0])*d/len+nx*depth,y,
        a[1]+(b[1]-a[1])*d/len+nz*depth];
      const band=(mat,l,r,lo,hi,depth=0,ux=clad?5.28:4.8,uy=clad?3.3:2.4)=>
        K.quad(mat,[at(l,lo,depth),at(r,lo,depth),at(r,hi,depth),at(l,hi,depth)],
          [nx,0,nz],[[l/ux,lo/uy],[r/ux,lo/uy],[r/ux,hi/uy],[l/ux,hi/uy]]);
      if(i===14||i===16||i===18){
        // Dark, recessed horizontal window groups are visible in the
        // 2015 Marriott photo. These widths/depths are photo proportions.
        const groups=i===14?2:i===16?3:1, margin=i===18?2.7:2.3;
        const gap=i===18?0:1.8, sill=22.1, head=25.4, inset=-.32;
        const width=(len-2*margin-(groups-1)*gap)/groups;
        band(tile,0,len,21.6,sill);
        band(tile,0,len,head,podiumTop);
        band(tile,0,margin,sill,head);
        for(let group=0;group<groups;group++){
          const l=margin+group*(width+gap), r=l+width;
          band(0x354757,l,r,sill,head,inset);
          const reveal=clad?0x785346:0x7d8a92, [tx,tz]=[(b[0]-a[0])/len,(b[1]-a[1])/len];
          K.quad(reveal,[at(l,sill,inset),at(l,sill),at(l,head),at(l,head,inset)],[tx,0,tz]);
          K.quad(reveal,[at(r,sill),at(r,sill,inset),at(r,head,inset),at(r,head)],[-tx,0,-tz]);
          K.quad(reveal,[at(l,sill),at(l,sill,inset),at(r,sill,inset),at(r,sill)],[0,1,0]);
          K.quad(reveal,[at(l,head,inset),at(l,head),at(r,head),at(r,head,inset)],[0,-1,0]);
          const panes=Math.round(width/1.42);
          for(let bar=1;bar<panes;bar++){
            const d=l+width*bar/panes;
            band(0x5d6461,d-.04,d+.04,sill,head,inset+.018);
          }
          band(tile,r,group===groups-1?len:r+gap,sill,head);
        }
      }else band(tile,0,len,21.6,podiumTop);
      if(i===16)band(tile,len-.98,len,2.8,21.6,.025); // rust-red end jamb before the west wing
      K.phys.addWall(...a,...b,-13,podiumTop,.12,'streets');
    }
    K.hpoly(0x727d78,shell,podiumTop);
    // South approach and stylised terracotta podium. The Digital Library
    // photograph shows terracotta here, but not the same opening layout as
    // the Marriott-facing front. This apron mesh is not a measured elevation.
    const split=62, end=83.56, setback=-2.05;
    const terracotta='cmc-orange-cladding';
    // Preserve the previous collision cross-section and the south entrance.
    // Nothing about the podium visual model changes the public apron.
    for(const [u,U,low,high] of [[0,18.2,-9,28],[25.8,end,-9,28],[18.2,25.8,-9,-.45],[18.2,25.8,4.8,28]])
      K.phys.addWall(...P(u,0),...P(U,0),low,high,.08,'streets');
    const skin=(u,v,U,V,lo,hi,mat,o={})=>wall(u,v,U,V,lo,hi,mat,{solid:false,...o});
    const recess=(u,U,v,y,Y)=>skin(u,v,U,v,y,Y,0x283841,{thick:.10});
    const serviceVent=(u,U,v,y,Y,mat)=>{
      skin(u,v-.12,U,v-.12,y,Y,'cmc-vent',{thick:.12});
      box((u+U)/2,v,y,(U-u)+.13,.28,.075,mat);
      box((u+U)/2,v,Y-.075,(U-u)+.13,.28,.075,mat);
    };
    const windowWall=(u,U,v,lo,hi,pitch,offset=0)=>{
      skin(u,v,U,v,lo,hi,southGlass,{vBase:offset,thick:.14});
      const panels=Math.round((U-u)/pitch);
      for(let i=0;i<=panels;i++){
        const x=u+(U-u)*i/panels;
        box(x,v+.09,lo,.076,.12,hi-lo,i%4===0?0x758c96:0x4e626c);
      }
      for(let y=lo;y<=hi-.01;y+=2.275)
        box((u+U)/2,v+.105,y,U-u,.24,.074,0x80969f);
    };
    // Horizontal podium glass crosses several floors as a single projected
    // envelope. Real glass bars wrap the corner; brick and coping sit behind it.
    skin(0,0,end,0,-9,.23,0x9a9c92,{openings:[{at:22,w:7.6,y0:-.45,y1:.25}]});
    skin(0,-.36,split,-.36,.23,2.67,silverPanels,
      {openings:[{at:22,w:7.6,y0:.23,y1:2.68}]});
    skin(0,-.36,1.10,-.36,2.67,5.65,silverPanels);
    skin(58.80,-.36,split,-.36,2.67,5.65,silverPanels);
    windowWall(1.1,18.2,-.36,2.67,5.65,1.47,1.1);
    windowWall(25.8,58.8,-.36,2.67,5.65,1.47,1.1);
    skin(18.2,-.36,25.8,-.36,4.82,5.65,silverPanels);
    skin(split,-.36,split,setback,.23,6.24,silverPanels);
    windowWall(1.1,58.8,-.08,5.65,21.4,1.47);
    skin(1.1,-1.48,1.1,-.08,5.65,21.4,podiumGlass,{thick:.10});
    skin(58.8,-.97,58.8,-.08,5.65,21.4,podiumGlass,{thick:.10});
    box(29.95,-.48,21.36,57.70,.94,.24,0xaebec1);
    for(const y of [7.96,12.51,17.06])
      box(29.95,.06,y,57.70,.22,.112,0x6d8690);
    // Terracotta is an L-shaped volume, not a stripe on glass.
    box(60.40,-.85,4.40,3.20,1.73,23.60,terracotta);
    skin(0,-.80,58.80,-.80,21.38,28,terracotta,{thick:.39,
      openings:[[3.7,12.7],[16.1,24.1],[28.9,37.1],[41.1,50.2],[52.9,57.6]]
        .map(([u,U])=>({at:(u+U)/2,w:U-u,y0:21.64,y1:24.50}))});
    for(const [u,U] of [[3.7,12.7],[16.1,24.1],[28.9,37.1],[41.1,50.2],[52.9,57.6]])
      serviceVent(u,U,-.89,21.64,24.50,0x93634e);
    box(29.6,-.99,27.90,59.20,1.97,.10,0xa9806c);
    plaque('서울성모병원',54.3,-.58,26.02,10.6,1.15,{fg:'#edecea',pxPerM:76});
    // Separate silver-clad return wing. Deep top slot is open visually to
    // a dark backing wall, with posts in the actual opening.
    skin(split,setback,end,setback,.23,2.90,silverPanels,{thick:.35});
    skin(split,setback,63.1,setback,2.90,6.15,silverPanels);
    skin(81.65,setback,end,setback,2.90,6.15,silverPanels);
    windowWall(63.1,81.65,setback,2.90,6.15,1.28,1.2);
    windowWall(63.1,81.65,setback+.13,6.15,21.35,1.28);
    for(const [u,depth] of [[62.55,1.30],[82.43,1.60]])
      box(u,setback+.22,5.97,1.56,depth,19.46,silverPanels);
    skin(split,setback,end,setback,21.35,25.65,silverPanels,{thick:.36,
      openings:[{at:10.65,w:16.0,y0:21.88,y1:24.58}]});
    serviceVent(64.65,80.65,setback-.24,21.88,24.58,0xa2acb2);
    recess(split,end,setback-2.1,25.55,27.64);
    for(const u of [62.25,70.2,77.6,83.15])
      box(u,setback-.55,25.52,.39,.56,2.11,0xb5bec1);
    box((split+end)/2,setback-.31,27.56,end-split,1.10,.44,silverPanels);
    skin(end,setback,end,0,.23,28,silverPanels,{thick:.22});
    skin(0,-.8,0,0,5.9,28,silverPanels,{thick:.18});
    wall(18.2,-1.45,25.8,-1.45,-.35,4.82,{tex:'glass',color:0x75979f},{thick:.10});
    for(const u of [18.2,20.1,22,23.9,25.8])
      box(u,-1.36,-.28,.09,.14,5.05,0x536568);
    box(22,-1.19,4.24,7.66,.28,.58,0x3a555d);
    plaque('서울성모병원 본관 · 남문',22,-1.01,4.53,5.8,.29);
    for(const u of [18.2,25.8])wall(u,-1.42,u,0,-.28,4.8,0x929e9d);
    // The visitor photo shows the larger canopy above the shuttle
    // approach with a grey jointed underside and inset circular lights.
    box(22,1.93,4.91,11.6,6.4,.26,0x82908c,{skip:['bottom']});
    K.quad('cmc-south-canopy-soffit',[[16.2,-1.27],[16.2,5.13],[27.8,5.13],[27.8,-1.27]]
      .map(([u,v])=>{const [x,z]=P(u,v);return [x,4.908,z];}),[0,-1,0],[[0,0],[0,1],[1,1],[1,0]]);
    box(22,5.11,4.92,11.54,.055,.095,0xa7aeac);
    for(const u of [17.72,20.58,23.42,26.28])for(const v of [.25,3.55]){
      const [x,z]=P(u,v);
      K.cyl({x,z,y:4.885,r:.135,h:.025,seg:14,mat:0x767d79,solid:false});
      K.cyl({x,z,y:4.881,r:.100,h:.008,seg:14,mat:{tex:'emit',color:0xffefcf},solid:false});
    }
    for(const u of [16.65,27.35])box(u,4.0,-.36,.29,.29,5.4,0x7a8481,{solid:true});
    // Text-only landmark for the operator-confirmed pick-up outside the
    // south door. Set off the doorway centre; it does not mark a surveyed bay.
    const stopU=25.80,stopV=3.96;
    for(const off of [-.54,.54])box(stopU+off,stopV,3.09,.033,.033,1.82,0x687479);
    box(stopU,stopV,2.59,2.18,.073,.50,0x183b6b);
    // Operator-listed station entrances, set in the game's own sign style.
    // Do not imply a photographed layout or an operating shuttle simulation.
    for(const [face,rotY] of [[1,theta],[-1,theta+Math.PI]]){
      const signV=stopV+face*.047;
      plaque('셔틀버스 승강장',stopU,signV,2.944,1.96,.193,
        {fg:'#f3f5f5',pxPerM:240,rotY});
      plaque('고속터미널역 3번 · 서초역 7번',stopU,signV,2.731,2.06,.133,
        {fg:'#dcecff',pxPerM:285,rotY});
    }
    // The Marriott and Firstige archive photos show the rounded core on
    // the Sapyeong-daero / north elevation. From the Digital Library the
    // opposite elevation has a flat narrow glazed strip instead.
    const towerFace=-45,towerBack=-81;
    for(const [a,b] of [[-11,29],[46,83]]) {
      box((a+b)/2,(towerBack+towerFace)/2,28,b-a,towerFace-towerBack,76,wardGlass,
        {floorH:4.55,skip:['s']});
      const [ax,az]=P(a,towerFace),[bx,bz]=P(b,towerFace);
      const u=a<0?0:.5, v=u+.5;
      K.quad(southWard,[[ax,28,az],[bx,28,bz],[bx,104,bz],[ax,104,az]],
        [su,0,cu],[[u,0],[v,0],[v,1],[u,1]]);
      box((a+b)/2,(towerBack+towerFace)/2,104,b-a,towerFace-towerBack,9.4,silverPanels);
      box((a+b)/2,towerFace+.06,105.2,b-a-2,.13,2.8,'cmc-vent');
    }
    box(37.5,-63,28,17.5,36,85.5,silverPanels);
    // The south/back centre is flat, with a glazed inner band and a
    // light service rib beside it; keep the established height and footprint.
    wall(33.5,towerFace+.09,42.4,towerFace+.09,28,108.7,wardGlass,{solid:false,thick:.14});
    box(44.35,towerFace+.13,28,2.6,.32,81.5,silverPanels);
    const shaftArc=Array.from({length:13},(_,i)=>P(37.5-9*Math.cos(i*Math.PI/12),towerBack-4.9*Math.sin(i*Math.PI/12)));
    const arcU=[0];
    for(let i=1;i<shaftArc.length;i++)
      arcU[i]=arcU[i-1]+Math.hypot(shaftArc[i][0]-shaftArc[i-1][0],shaftArc[i][1]-shaftArc[i-1][1]);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      const A=shaftArc[i], B=shaftArc[i+1];
      const n=[-Math.cos((a+b)/2),-Math.sin((a+b)/2)];
      const nx=cu*n[0]+su*n[1],nz=-su*n[0]+cu*n[1];
      const u=arcU[i]/arcU[12],v=arcU[i+1]/arcU[12];
      K.quad(shaft,[[A[0],28,A[1]],[B[0],28,B[1]],[B[0],106,B[1]],[A[0],106,A[1]]],[nx,0,nz],
        [[u,0],[v,0],[v,17.14],[u,17.14]]);
    }
    K.hpoly(0xb8c1be,shaftArc,106);
    plaque('가톨릭대학교 서울성모병원',10,towerBack-.16,110.7,29,1.42,
      {fg:'#414d54',pxPerM:52,rotY:theta+Math.PI});
    plaque('가톨릭대학교 서울성모병원',20,towerFace+.16,110.7,29,1.42,{fg:'#414d54',pxPerM:52});
  });
  // Public apron only, clear of the centre of the exterior drive. Terrain-
  // following paving joins the level threshold without a false raised deck.
  K.slab(rect(16.6,.03,27.4,6.6),.079,{mat:'streets-pavers',thick:.09,ceil:false});
  K.slab(rect(18.26,-1.37,25.74,.12),.083,{mat:'streets-pavers',thick:.09,ceil:false});
  K.zone({name:'서울성모병원 본관',floor:'지상',sub:'남문 앞 보행 공간',
    poly:rect(16.6,0,27.4,6.65),y0:-.45,y1:3.1,priority:9});
}
