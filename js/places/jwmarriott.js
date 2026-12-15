import {registerSalonSix,tableRuns as salonSixTables} from '../../assets/models/jw-salon-six/model.js';
import {registerHotelWalnut} from '../../assets/models/jw-arrival/walnut.js';
import {registerMargauxHearth} from '../../assets/models/margaux-woodfire/model.js';
import {registerRetailGallery} from '../../assets/models/jw-retail-gallery/model.js';
import {registerGardenWindow} from '../../assets/models/margaux-garden-window/model.js';
import {margauxChairs} from '../../assets/models/margaux-chair/model.js';
import {registerExecutiveSeats} from '../../assets/models/executive-seating/model.js';
import {tables as executiveTables} from '../../assets/models/executive-seating/layout.js';
import {registerLoungeService} from '../../assets/models/lounge-table-service/model.js';
import {registerTamayura} from '../../assets/models/tamayura/model.js';
import { registerMobo, seatX as moboChairs } from '../../assets/models/mobo-bar/model.js';
import { registerCellar } from '../../assets/models/margaux-cellar/model.js';
import { placeCornerSofa } from '../../assets/models/lounge-upholstery/model.js';
import { placeDrapery } from '../../assets/models/lounge-drapery/model.js';
import { placePiano } from '../../assets/models/lounge-piano/model.js';
import { OPEN_STAGE_FRONT } from './_junctions.js';
import {registerExecutiveService} from '../../assets/models/executive-service/model.js';
import {registerFlavorsBreakfast} from '../../assets/models/flavors-breakfast/model.js';
import {registerArrival,upperWell} from '../../assets/models/jw-arrival/model.js';
import {beads as arrivalBeads, rows as arrivalRows} from '../../assets/models/jw-arrival/layout.js';
import {registerCoffers,ceilingZones} from '../../assets/models/jw-arrival/ceiling.js';
import { placeDesserts, placeGateaux } from '../../assets/models/patisserie/model.js';
import { placeLoungeChairs } from '../../assets/models/lounge-chair/model.js';
import { exteriorFixtures, interiorBounds } from '../../assets/models/jwmarriott/entrance.js';
import { detailModule } from '../detail-module.js';

const fixtureFloors = { cakes: '2F', booth: '7F', display: '7F', herbs: '7F', tea: '8F' };
const fixtureResources = Object.fromEntries(Object.keys(interiorBounds).map(key => [
  key, detailModule(new URL(`../../assets/models/jwmarriott/${key}.js`, import.meta.url), module => module.default),
]));
export const prepareFullDetail = () => Promise.all(Object.values(fixtureResources).map(resource => resource.load()));
if (new URL(import.meta.url).protocol === 'file:') await prepareFullDetail();

// JW 메리어트 호텔 서울 — 센트럴시티 동측 블록 (OSM 136986976), 지상 33층 · 지하 4층.
// Local frame: u = across the block (east, toward the 경부선 service road), v = along the block (south, toward 사평대로).
// Round 20: the north podium and B1 public interiors belong to centralcity.
// The hotel retains its tower, documented southern entrance and upper hotel floors.
// Podium 1F–6F over the whole footprint, 7F = podium roof (JW 가든 + 더 마고 그릴 / 모보 바 pavilion),
// tower 8F (체크인 로비 · 더 라운지) – 33F (펜트하우스), crown to 144 m (= OSM height).
export const meta = {
  id: 'jwmarriott',
  name: 'JW 메리어트 호텔 서울',
  claims: [136986976],
  claimRoads: [],
  claimAreas: [],
  streetEntrances: [{x:3.64,z:166.74,y:11.5,w:4.4,nx:.359,nz:.933,other:null,authoredDoor:true}],
  sources: [
    'https://ko.wikipedia.org/wiki/JW_메리어트_호텔_서울',
    'https://www.marriott.com/ko/hotels/seljw-jw-marriott-hotel-seoul/dining/',
    'https://themargauxgrill.jwmarriottseoul.com/contact-location',
    'https://www.haeahn.com/en/project/detail.do?prjctSeq=3123',
    'https://www.etoday.co.kr/news/view/1654095',
    'https://www.stayfolio.com/findstay/jw-marriott-hotel-seoul',
    'https://middleeasttraveller.com/jw-marriott-hotel-seoul-review/',
    'https://commons.wikimedia.org/wiki/File:메리어트호텔.jpg (2009 tower photo: ribbon windows, crown plaque, podium granite)',
    'https://www.trvlogue.com/ko/jw-marriott-seoul-fitness-guide',
    'OSM 136986976 footprint, POIs 12076553105 (THE LOUNGE), 12079262441 (Flavors), 933102389',
    'refs/user_walk/20261107/manifest.json (private, 2026-11-07 primary reference)',
    '.codex-jobs/evidence/up20_cc.json (round 20 verified public-space ownership)',
  ],
};

// ---------------- frame ----------------
const C0 = [-23.6925, 99.5825];
const SV = [0.359001, 0.933337];          // +v (local south)
const EV = [SV[1], -SV[0]];               // +u (local east)
const R = Math.atan2(SV[0], SV[1]);       // box rotY that aligns local z with +v
const P = (u, v) => [C0[0] + u * EV[0] + v * SV[0], C0[1] + u * EV[1] + v * SV[1]];
const RECT = (u0, v0, u1, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
const FACE = { S: R, N: R + Math.PI, E: R + Math.PI / 2, W: R - Math.PI / 2 };
const yawTo = (du, dv) => { const fx = du * EV[0] + dv * SV[0], fz = du * EV[1] + dv * SV[1]; return Math.atan2(-fx, -fz); };
// The right-hand flights face away from the driveway. Their top edge is
// shared by the 5F foyer, the 4F slab cutout and the two side guards.
const valetWell = {left:5.9,right:9.85,head:53.15,foot:69.75,up:7.05,down:8.7};
// OSM edge lines in local coords (the footprint is a 0.3° skewed rectangle)
const UE = 33.31, UW = -33.31;
const vN = u => -60.73 + 0.0045 * u, vS = u => 60.735 + 0.00465 * u;
const FPOSM = [[29.26, 144.45], [-14.35, 31.08], [-76.64, 54.72], [-33.04, 168.08]];

// ---------------- floors ----------------
const LV = [['B4', -21], ['B3', -16], ['B2', -11], ['B1', -6], ['1F', 0], ['2F', 6], ['3F', 11.5], ['4F', 16.5], ['5F', 21], ['6F', 26], ['7F', 30.5], ['8F', 35.5], ['9F', 41], ['10F', 45], ['11F', 49]];
for (let n = 12; n <= 33; n++) LV.push([n + 'F', +(53 + 3.6 * (n - 12)).toFixed(2)]);
const ROOF = 135.8, CROWN = 144;
const Y = {}; LV.forEach(([k, y]) => { Y[k] = y; });
const NEXT = {}; LV.forEach(([k, y], i) => { NEXT[k] = i + 1 < LV.length ? LV[i + 1][1] : ROOF; });
const ROOMF = []; for (let n = 12; n <= 32; n++) ROOMF.push(n);

// tower + core (local)
const TW = [-8, 6, 16, 58];
const EL = { u: 9.9, v: 32 };                       // guest elevator car centre (2.2 x 2.2), door faces west
const ELH = [8.75, 30.85, 11.05, 33.15];
const STH = [10.4, 24.2, 15.8, 30.65];              // stair void (flights run along u)
// B2–B4 end here (local v): the Line 7 concourse, platform and track trench of station.js pass south of it.
const VB = 38.2;
const HALL = [-2, 42, 16.5, 55];                   // ground entrance double-height void; photo plan remains approximate
const ESC = {                                       // podium escalator voids (hole in the upper floor)
  '2F': [21.6, 30, 25.2, 41.6], '4F': [21.6, 31.7, 25.2, 41.6], '5F': [26.0, 32.6, 29.6, 41.6],
};
const BALL = [-31, -56, 3, -10];
const POOL = [-28, -50, -13, -25], KIDS = [-8, -50, 0, -42], SCUBA = [-8, -28, 0, -20];  // B3 basins                    // 5F 그랜드 볼룸 (7 m ceiling, through 6F)

// palette
const STONE = 0xd8cab2, STONE_D = 0xb8a68a, BRONZE = 0x7a5f40, WARM = 0xece4d6, WALNUT = 0x6b4a32, IVORY = 0xf3ecdf;
const HEX = n => '#' + n.toString(16).padStart(6, '0');
const GL = { tex: 'glass', color: 0x8fa9b8 }, GLD = { tex: 'glass', color: 0x60798a };

export function build(K) {
  // R20: transfer intact, previously photo-traced hotel fitouts to the west
  // podium band. Only this inferred registration changes; their materials,
  // furniture, sculpture, table settings and signs are retained.
  const baseKit = K;
  const ID = { su: 1, sv: 1, du: 0, dv: 0 };
  let fit = ID;
  const setFit = (du=0, su=1, dv=0, sv=1) => { fit={du,su,dv,sv}; };
  const mapPoint = (x,z,m=fit) => {
    const dx=x-C0[0], dz=z-C0[1], u=dx*EV[0]+dz*EV[1], v=dx*SV[0]+dz*SV[1];
    return P(u*m.su+m.du,v*m.sv+m.dv);
  };
  const mapPoly = (poly,m=fit) => poly?.map(q=>mapPoint(...q,m));
  const mapOpts = o => ({...o,holes:o.holes?.map(p=>mapPoly(p))});
  const scaledAxis = (rot=0) => {
    const du=Math.cos(rot)*EV[0]-Math.sin(rot)*EV[1],dv=Math.cos(rot)*SV[0]-Math.sin(rot)*SV[1];
    const xx=du*fit.su*EV[0]+dv*fit.sv*SV[0],zz=du*fit.su*EV[1]+dv*fit.sv*SV[1];
    return {scale:Math.hypot(xx,zz),rot:Math.atan2(-zz,xx)};
  };
  K = new Proxy(baseKit,{get(target,key){
    if(key==='box')return o=>{if(fit===ID)return target.box(o);const[x,z]=mapPoint(o.x,o.z),a=scaledAxis(o.rotY),b=scaledAxis((o.rotY||0)+Math.PI/2);return target.box({...o,x,z,w:o.w*a.scale,d:o.d*b.scale,rotY:a.rot});};
    if(key==='wall')return(ax,az,bx,bz,y0,y1,o={})=>{if(fit===ID)return target.wall(ax,az,bx,bz,y0,y1,o);const a=mapPoint(ax,az),b=mapPoint(bx,bz),scale=Math.hypot(b[0]-a[0],b[1]-a[1])/Math.hypot(bx-ax,bz-az);return target.wall(...a,...b,y0,y1,{...o,openings:o.openings?.map(p=>({...p,at:p.at*scale,w:p.w*scale}))});};
    if(key==='slab')return(poly,y,o={})=>target.slab(mapPoly(poly),y,mapOpts(o));
    if(key==='prism')return(poly,y0,y1,o={})=>target.prism(mapPoly(poly),y0,y1,mapOpts(o));
    if(key==='polyWalls')return(poly,y0,y1,o={})=>target.polyWalls(mapPoly(poly),y0,y1,{...o,openings:o.openings?.map(p=>{const[x,z]=mapPoint(p.x,p.z);return{...p,x,z};})});
    if(key==='hpoly')return(mat,poly,y,up,holes)=>target.hpoly(mat,mapPoly(poly),y,up,holes?.map(p=>mapPoly(p)));
    if(key==='quad')return(mat,points,normal)=>target.quad(mat,points.map(([x,y,z])=>{const[a,b]=mapPoint(x,z);return[a,y,b];}),normal);
    if(key==='cyl'||key==='dome')return o=>{const[x,z]=mapPoint(o.x,o.z);return target[key]({...o,x,z,...(key==='cyl'?{r:o.r*Math.sqrt(fit.su*fit.sv)}:{rx:o.rx*Math.sqrt(fit.su*fit.sv),rz:o.rz*Math.sqrt(fit.su*fit.sv)})});};
    if(key==='sign'||key==='floorText')return(text,o)=>{const[x,z]=mapPoint(o.x,o.z),axis=scaledAxis(o.rotY);return target[key](text,{...o,x,z,w:o.w*axis.scale,rotY:axis.rot});};
    if(key==='person')return(x,y,z,o)=>{const[a,b]=mapPoint(x,z);return target.person(a,y,b,o);};
    if(key==='crowd')return(poly,...args)=>target.crowd(mapPoly(poly),...args);
    if(key==='zone')return o=>target.zone({...o,poly:o.poly?mapPoly(o.poly):o.poly});
    if(key==='spawn')return o=>{const[x,z]=mapPoint(o.x,o.z);return target.spawn({...o,x,z});};
    if(['escalator','stairs','ramp'].includes(key))return(ax,az,bx,bz,o)=>target[key](...mapPoint(ax,az),...mapPoint(bx,bz),o);
    return target[key];
  }});
  const rnd = K.rand(976);
  // ---------- custom textures ----------
  // tower shaft (Commons 메리어트호텔.jpg, 2009): continuous dark-blue glass ribbon per floor between cream spandrel bands
  K.texture('jwTower', 256, 256, (g, w, h) => {
    g.fillStyle = '#e4ded2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${150 + (i * 37) % 50},${140 + (i * 11) % 40},120,0.07)`; g.fillRect((i * 97) % w, (i * 53) % h, 5, 2); }
    const g0 = h * 0.24, g1 = h * 0.7;
    const gr = g.createLinearGradient(0, g0, 0, g1); gr.addColorStop(0, '#6f8aa6'); gr.addColorStop(0.45, '#3d5a7a'); gr.addColorStop(1, '#22374f');
    g.fillStyle = gr; g.fillRect(0, g0, w, g1 - g0);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(w * 0.08, g0, w * 0.3, g1 - g0);
    g.fillStyle = '#1c2a38'; g.fillRect(0, g0, 3, g1 - g0); g.fillRect(w / 2 - 1, g0, 2, g1 - g0);
    g.fillStyle = '#b9b2a4'; g.fillRect(0, g0 - 3, w, 3); g.fillRect(0, g1, w, 3);
    g.fillStyle = 'rgba(90,80,64,0.18)'; g.fillRect(0, h * 0.94, w, 2); g.fillRect(0, h * 0.1, w, 1);
  }, [3.0, 1], { facade: true });
  // tower crown band: cream stone panels with joint lines
  K.texture('jwCrown', 256, 256, (g, w, h) => {
    g.fillStyle = '#e6e0d4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${150 + (i * 13) % 40},${140 + (i * 7) % 40},120,0.08)`; g.fillRect((i * 71) % w, (i * 37) % h, 3, 2); }
    g.strokeStyle = 'rgba(110,98,80,0.25)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  }, [1.5, 1.2]);
  // podium (Commons photo): grey-beige granite, thin rose joint lines, small square punched windows
  K.texture('jwPodium', 256, 256, (g, w, h) => {
    g.fillStyle = '#c9beb2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { const c = 160 + (i * 13) % 50; g.fillStyle = `rgba(${c},${c - 12},${c - 22},0.2)`; g.fillRect((i * 71) % w, (i * 37) % h, 2 + i % 3, 2); }
    g.strokeStyle = 'rgba(150,110,100,0.35)'; g.lineWidth = 2;
    for (let y = h / 8; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(90,80,70,0.12)'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.fillStyle = '#3c4c5a'; g.fillRect(w * 0.38, h * 0.3, w * 0.24, h * 0.27);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(w * 0.38, h * 0.3, w * 0.08, h * 0.27);
    g.fillStyle = '#d8d0c4'; g.fillRect(w * 0.36, h * 0.57, w * 0.28, h * 0.025);
  }, [4.2, 1], { facade: true });
  K.texture('jwStone', 256, 256, (g, w, h) => {
    g.fillStyle = '#d9ccb6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const c = 170 + (i * 13) % 50; g.fillStyle = `rgba(${c},${c - 15},${c - 40},0.25)`; g.fillRect((i * 71) % w, (i * 37) % h, 2 + i % 3, 2); }
    g.strokeStyle = 'rgba(80,60,40,0.22)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  }, [1.6, 1.6]);
  K.texture('jwPassageTravertine',256,256,(g,w,h)=>{
    g.fillStyle='#d9cbb5';g.fillRect(0,0,w,h);
    for(let j=0;j<128;j++){
      const y=(j*103.61)%h;
      g.strokeStyle=j%5===0?'rgba(255,249,227,.21)':'rgba(125,112,88,.11)';
      g.lineWidth=.38+(j%4)*.18;g.beginPath();
      for(let x=0;x<=w;x+=4){
        const dy=Math.sin(x*Math.PI*2/w+j*1.37)*.75+Math.sin(x*Math.PI*6/w+j*2)*.28;
        if(x===0)g.moveTo(x,y+dy);else g.lineTo(x,y+dy);
      }
      g.stroke();
    }
    g.strokeStyle='rgba(94,84,70,.33)';g.lineWidth=.75;
    g.strokeRect(.4,.4,w-.8,h-.8);
  },[1.46,1.03]);
  K.texture('jwGalleryFloor',128,128,(g,w,h)=>{
    g.fillStyle='#ccbda4';g.fillRect(0,0,w,h);
    for(let n=0;n<110;n++){
      const x=(n*73.17)%w,y=(n*47.32)%h;
      g.fillStyle=n%3?'rgba(253,243,219,.13)':'rgba(115,103,86,.10)';
      g.fillRect(x,y,1+n%3,.7);
    }
    g.strokeStyle='rgba(100,92,77,.36)';g.lineWidth=.8;g.strokeRect(.4,.4,w-.8,h-.8);
  },[.88,.88]);
  K.texture('jwPassageSoffit',64,128,(g,w,h)=>{
    g.fillStyle='#55483f';g.fillRect(0,0,w,h);
    for(let n=0;n<19;n++){
      g.fillStyle=n%4?'rgba(74,52,43,.12)':'rgba(192,164,132,.10)';
      g.fillRect(0,n*6.57,w,1);
    }
    g.fillStyle='#39332e';g.fillRect(0,0,w,1.1);
  },[1.1,.46]);
  K.texture('jwCarpet', 256, 256, (g, w, h) => {
    g.fillStyle = '#6d5646'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(214,180,120,0.55)'; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, h / 2, 20 + i * 26, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = 'rgba(30,20,15,0.25)'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 6, h);
  }, [2.4, 2.4]);
  K.texture('jwBallCarpet', 256, 256, (g, w, h) => {
    g.fillStyle = '#3d4a63'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(220,190,120,0.6)'; g.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 60, h / 2 + Math.sin(a) * 60, 30, 14, a, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.arc(w / 2, h / 2, 26, 0, Math.PI * 2); g.stroke();
  }, [3, 3]);
  K.texture('jwWine', 256, 256, (g, w, h) => {
    g.fillStyle = '#3b2a1e'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      g.fillStyle = '#20150e'; g.fillRect(c * 32 + 2, r * 32 + 2, 28, 28);
      g.fillStyle = ['#4a1420', '#2d3a1c', '#5a1a26', '#1d2a14'][(r * 3 + c) % 4]; g.beginPath(); g.arc(c * 32 + 16, r * 32 + 16, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(c * 32 + 12, r * 32 + 11, 4, 3);
    }
  }, [1.2, 1.2]);

  // Round 6, refs/interior/jw: horizontal stone grain and warmer walnut.
  // These are material traces, not photographic images projected onto the rooms.
  for (const [key, base] of [['jwHoney', '#ded0b8'], ['jwLoungeStone', '#d4b58d']]) K.texture(key, 512, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const r = K.rand(505);
    for (let i = 0; i < 150; i++) {
      g.fillStyle = i % 3 ? 'rgba(150,120,80,.10)' : 'rgba(255,240,210,.18)';
      g.fillRect(r() * w, r() * h, 40 + r() * 160, 1 + r());
    }
    g.strokeStyle = 'rgba(112,96,75,.18)'; g.lineWidth = 1; g.strokeRect(.5, .5, w - 1, h - 1);
  }, [1.2, .6]);
  K.texture('jwTravertine', 512, 256, (g, w, h) => {
    g.fillStyle = '#dfbfa1'; g.fillRect(0, 0, w, h); const r = K.rand(606);
    for (let i = 0; i < 360; i++) {
      g.fillStyle = i % 3 ? 'rgba(120,90,60,.12)' : 'rgba(250,231,208,.22)';
      g.fillRect(r() * w, r() * h, 12 + r() * 130, .4 + r() * 1.1);
    }
    // Wall cladding has explicit staggered 1.2 x .6 m joints in the lift vestibule.
    g.fillStyle = 'rgba(120,90,60,.10)'; g.fillRect(0, 0, w, 1);
  }, [1.2, .6]);
  registerHotelWalnut(K);
  K.texture('jwDarkMarble', 512, 256, (g, w, h) => {
    g.fillStyle = '#282926'; g.fillRect(0, 0, w, h); const r = K.rand(1919);
    for (let i = 0; i < 55; i++) {
      g.strokeStyle = i % 4 ? 'rgba(220,214,197,.32)' : 'rgba(249,243,222,.8)'; g.lineWidth = .6 + r() * 2;
      const yy = r() * h; g.beginPath(); g.moveTo(0, yy);
      for (let x = 0; x <= w; x += 24) g.lineTo(x, yy + Math.sin(x / 42 + i) * 9 + r() * 12); g.stroke();
    }
  }, [2, 1]);
  K.texture('jwGreyMarble', 512, 256, (g, w, h) => {
    g.fillStyle = '#b9b6b0'; g.fillRect(0, 0, w, h); const r = K.rand(1906);
    for (let i = 0; i < 42; i++) {
      g.strokeStyle = i % 3 ? 'rgba(74,72,70,.48)' : 'rgba(243,238,225,.6)'; g.lineWidth = .6 + r() * 2;
      const yy = r() * h; g.beginPath(); g.moveTo(0, yy);
      for (let x = 0; x <= w; x += 24) g.lineTo(x, yy + x * .18 + Math.sin(x / 55 + i) * 12 + r() * 10);
      g.stroke();
    }
  }, [2, 1]);
  for (const [key, base] of [['jwGreyStone', '#a29d96'], ['jwCorridorStone', '#b8afa5']]) K.texture(key, 256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = K.rand(1818);
    for (let i = 0; i < 600; i++) { g.fillStyle = i % 2 ? 'rgba(240,230,212,.08)' : 'rgba(92,83,73,.06)'; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1); }
    g.strokeStyle = 'rgba(72,65,58,.25)'; g.lineWidth = 1; g.strokeRect(.5, .5, w - 1, h - 1);
  }, [.9, .9]);
  K.texture('jwTerrazzo', 256, 256, (g, w, h) => {
    g.fillStyle = '#a7a198'; g.fillRect(0, 0, w, h); const r = K.rand(2020);
    for (let i = 0; i < 5000; i++) { g.fillStyle = ['#c3bdb3', '#807c74', '#d9d4c8', '#989389'][i % 4]; const s = .4 + r() * 1.3; g.fillRect(r() * w, r() * h, s, s); }
  }, [1.4, 1.4], {lazy:true});
  for (const [key, base, colors] of [
    ['jwFoyerCarpet', '#394d66', ['#d0bd98', '#26394f', '#65778a', '#a69f8e']],
    ['jwLoungeRug', '#b9aa94', ['#c9bda8', '#a2998b', '#b4a58e', '#d0c3ae']],
  ]) K.texture(key, 512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = K.rand(1010);
    // Short broken brush tufts in clouds, not the previous long 5 x 7 m streaks.
    for (let i = 0; i < 6800; i++) {
      let x = r() * w, yy = r() * h;
      const cloud = Math.sin(x / 51 + Math.sin(yy / 73)) + Math.cos(yy / 59);
      g.strokeStyle = colors[(i + (cloud > .4 ? 2 : 0)) % colors.length];
      g.globalAlpha = .14 + r() * .34; g.lineWidth = .6 + r() * 1.8;
      g.beginPath(); g.moveTo(x, yy);
      for (let n = 0; n < 3; n++) { x += (r() - .5) * 5; yy += 1 + r() * 4; g.lineTo(x, yy); } g.stroke();
    } g.globalAlpha = 1;
  }, [2.4, 2.4], {lazy:true});
  K.texture('jwChevron', 256, 256, (g, w, h) => {
    g.fillStyle = '#594438'; g.fillRect(0, 0, w, h);
    for (let j = -4; j < 8; j++) for (let i = 0; i < 4; i++) {
      const x = i * 64, yy = j * 64; g.fillStyle = ['#513d2d', '#5e4734', '#49372a', '#69513c'][(i + j + 8) % 4];
      g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 32, yy + 32); g.lineTo(x + 32, yy + 62); g.lineTo(x, yy + 30); g.closePath(); g.fill();
      g.fillStyle = ['#614b37', '#4b392b', '#58422f'][(i + j + 9) % 3];
      g.beginPath(); g.moveTo(x + 32, yy + 32); g.lineTo(x + 64, yy); g.lineTo(x + 64, yy + 30); g.lineTo(x + 32, yy + 62); g.closePath(); g.fill();
    }
  }, [1.2, 1.2]);
  K.texture('jwSheer', 128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x++) {
      const fold = .72 + .18 * Math.pow(Math.sin(x / w * Math.PI * 4), 2);
      g.fillStyle = `rgba(239,231,219,${fold})`; g.fillRect(x, 0, 1, h);
    }
    g.fillStyle = 'rgba(239,231,219,.8)';
    for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 1, h);
  }, [.48, 2], { transparent: true });
  // Keep these as texture specs: custom MeshPhong overrides swallowed the kit's gloss
  // flag and repeated the same UV scale twice. Polished surfaces opt into gloss below.
  K.texture('jwFoyerBronze', 128, 128, (g, w, h) => {
    g.fillStyle = '#756653'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i += 2) { g.fillStyle = i % 6 ? 'rgba(225,203,169,.035)' : 'rgba(42,32,21,.04)'; g.fillRect(0, i, w, 1); }
  }, [1.2, 1.2]);
  K.texture('jwWallWash', 128, 256, (g, w, h) => {
    const glow = g.createRadialGradient(w / 2, h * .85, 0, w / 2, h * .85, h * .8);
    glow.addColorStop(0, 'rgba(255,195,104,.55)'); glow.addColorStop(.4, 'rgba(255,181,81,.22)'); glow.addColorStop(1, 'rgba(255,181,81,0)');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
  }, [1, 1], { transparent: true });

  // ---------- helpers (local frame) ----------
  // Record furnishing commands per visited floor, then let K.detail construct their geometry.
  // Slabs, opaque partitions, columns, rails and circulation execute immediately. The explicit
  // structural flag is for a stage/column/door built with a furniture primitive, not a size heuristic.
  let detailQueue = null;
  function inFit(placement,fn) {
    const before = fit;
    fit = placement;
    try { return fn(); } finally { fit = before; }
  }
  const DEC = fn => {
    const captured=fit;
    const draw=()=>inFit(captured,fn);
    return detailQueue?detailQueue.push(draw):draw();
  };
  const STRUCT = fn => { const prev = detailQueue; detailQueue = null; try { return fn(); } finally { detailQueue = prev; } };
  const DETAIL = (floor, rect, name, fn, y1 = NEXT[floor], visibleFrom) => {
    const commands = [], prev = detailQueue;
    detailQueue = commands;
    try { fn(); } finally { detailQueue = prev; }
    K.detail({ floor, y0: Y[floor], y1, poly: RECT(...rect), name, visibleFrom }, () => {
      for (const draw of commands) draw();
      commands.length = 0;
    });
  };
  const DK = Object.fromEntries(['quad', 'dome', 'hpoly', 'prism'].map(method => [method, (...args) => DEC(() => K[method](...args))]));
  // Blender X follows local u, Blender Y points north, and Z is height.
  // Submit to the same material batches and fitted floor frame as the room.
  const fixture=(key,u,v,y,angle=0,scale=1)=>{
    const cs=Math.cos(angle),sn=Math.sin(angle),placement=fit;
    const position=(bx,by)=>P(u+(bx*cs+by*sn)*scale/1000,v+(bx*sn-by*cs)*scale/1000);
    if (fixtureFloors[key] && baseKit.recordHotelFixture) {
      const frame = (bx,by) => mapPoint(...position(bx,by),placement);
      baseKit.recordHotelFixture(key,fixtureFloors[key],frame(0,0),frame(1000,0),frame(0,-1000),y,scale);
    }
    function draw(model){
      const materials=model.materials.map(m=>m.tex||m.gloss?m:m.color);
      const points=model.points.map(([bx,by,bz])=>{
        const [x,z]=position(bx,by);
        return [x,y+bz*scale/1000,z];
      });
      for(const [m,i,j,k,l=k] of model.faces){
        const a=points[i],b=points[j],c=points[k],d=points[l];
        const ab=b.map((x,h)=>x-a[h]),ac=c.map((x,h)=>x-a[h]);
        const n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
        const length=Math.hypot(...n);
        if(length>1e-8)K.quad(materials[m],[a,b,c,d],n.map(value=>value/length));
      }
    }
    const resource = fixtureResources[key];
    if (!resource) return DEC(() => draw(exteriorFixtures[key]));
    const [x0, z0, low, x1, z1, high] = interiorBounds[key];
    const poly = [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
      .map(([bx, by]) => mapPoint(...position(bx, by), placement));
    // Register when the room becomes visible, using the original fitted room coordinates.
    DEC(() => baseKit.detail({
      name: 'JW 메리어트 · ' + key,
      floor: fixtureFloors[key],
      resource,
      visualOnly: true,
      poly,
      y0: y + low * scale / 1000,
      y1: y + high * scale / 1000,
    }, () => inFit(placement, () => draw(resource.value))));
  };
  const B = (o) => { const [x, z] = P(o.u ?? 0, o.v ?? 0); const { u, v, r, structural, ...rest } = o; const draw = () => K.box({ ...rest, x, z, rotY: R + (r || 0) }); return structural ? draw() : DEC(draw); };
  const SG = (text, o) => { const [x, z] = P(o.u, o.v); const { u, v, f, ...rest } = o; DEC(() => K.sign(text, { ...rest, x, z, rotY: FACE[f || 'S'] })); };
  const WL = (u0, v0, u1, v1, y0, y1, o = {}) => { const a = P(u0, v0), b = P(u1, v1); const draw = () => K.wall(a[0], a[1], b[0], b[1], y0, y1, o); return o.solid === false ? DEC(draw) : draw(); };
  const SLAB = (rect, y, o = {}) => K.slab(RECT(...rect), y, { ...o, holes: o.holes ? o.holes.map(h => RECT(...h)) : undefined });
  const PR = (rect, y0, y1, o = {}) => K.prism(RECT(...rect), y0, y1, o);
  const ZN = (name, floor, sub, rect, y0, y1, priority = 0) => K.zone({ name, floor, sub, poly: Array.isArray(rect[0]) ? rect : RECT(...rect), y0, y1, priority });
  const CY = (u, v, y, r, h, mat, o = {}) => { const [x, z] = P(u, v); const { structural, ...rest } = o; const draw = () => K.cyl({ x, y, z, r, h, mat, ...rest }); return structural ? draw() : DEC(draw); };
  const ESCL = (u0, v0, u1, v1, ya, yb, dir) => { const a = P(u0, v0), b = P(u1, v1); K.escalator(a[0], a[1], b[0], b[1], { ya, yb, dir, w: 1.1 }); };
  const STR = (u0, v0, u1, v1, ya, yb, w, o = {}) => { const a = P(u0, v0), b = P(u1, v1); K.stairs(a[0], a[1], b[0], b[1], { ya, yb, w, ...o }); };
  const FT = (text, o) => { const [x, z] = P(o.u, o.v); const { u, v, r, ...rest } = o; K.floorText(text, { ...rest, x, z, rotY: R + (r || 0) }); };
  const CROWD = (rect, y, n, seed) => DEC(() => K.crowd(RECT(...rect), y, n, { seed }));
  const MAN = (u, v, y, o = {}) => { const [x, z] = P(u, v); DEC(() => K.person(x, y, z, o)); };
  const TREE = (u, v, y, o = {}) => { const [x, z] = P(u, v); K.tree(x, z, { y, ...o }); };
  const SUBZ = (name, k, sub, rect, y1) => ZN(name, k, `${meta.name} · ${sub}`, rect, Y[k], y1 ?? NEXT[k], 1);
  const SUBZS = (name, k, sub, rect, y1) => ZN(name, k, sub, rect, Y[k], y1 ?? NEXT[k], 1);   // short label (dense floor plans)
  const HP = (mat, rect, y, up = true, holes) => K.hpoly(mat, Array.isArray(rect[0]) ? rect : RECT(...rect), y, up, holes ? holes.map(h => RECT(...h)) : undefined);
  const SPAWN = (name, u, v, y, du, dv, options) => { const [x, z] = P(u, v); K.spawn({ name, x, y, z, yaw: yawTo(du, dv), ...options }); };
  // ceiling light panels (emit quads facing down) on a grid inside rect
  const LIGHTS = (rect, yc, sp = 4.2, s = 1.2, col = 0xfff3dc, skip) => {
    const [u0, v0, u1, v1] = rect;
    for (let u = u0 + sp / 2; u < u1; u += sp) for (let v = v0 + sp / 2; v < v1; v += sp) {
      if (skip && skip(u, v)) continue;
      const p = [P(u - s / 2, v - s / 2), P(u + s / 2, v - s / 2), P(u + s / 2, v + s / 2), P(u - s / 2, v + s / 2)];
      DK.quad({ tex: 'emit', color: col }, p.map(q => [q[0], yc - 0.02, q[1]]), [0, -1, 0]);
    }
  };
  const inR = (u, v, r, m = 0) => u > r[0] - m && u < r[2] + m && v > r[1] - m && v < r[3] + m;
  // railing (glass + handrail) along a local segment
  const RAIL = (u0, v0, u1, v1, y, h = 1.1) => STRUCT(() => { WL(u0, v0, u1, v1, y, y + h, { mat: GL, thick: 0.04 }); WL(u0, v0, u1, v1, y + h, y + h + 0.06, { mat: BRONZE, thick: 0.08, solid: false }); });
  const RAILBOX = (r, y, open) => { // glass rail around a void; open: 'n'|'s'|'e'|'w' side left open
    const [u0, v0, u1, v1] = r;
    if (open !== 'n') RAIL(u0, v0, u1, v0, y); if (open !== 's') RAIL(u0, v1, u1, v1, y);
    if (open !== 'w') RAIL(u0, v0, u0, v1, y); if (open !== 'e') RAIL(u1, v0, u1, v1, y);
  };
  // furniture
  const TABLE = (u, v, y, o = {}) => {
    const n = o.chairs ?? 4, rt = o.r ?? 0.55, th = o.h ?? 0.74;
    if (o.square) B({ u, v, y: y + th - 0.04, w: rt * 2, d: rt * 2, h: 0.04, mat: o.top ?? WALNUT, solid: false, skip: ['bottom'] });
    else CY(u, v, y + th - 0.04, rt, 0.04, o.top ?? 0xf6f2ea, { seg: 10, solid: false });
    CY(u, v, y, 0.07, th - 0.04, 0x3a3430, { seg: 6, caps: false });
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * Math.PI * 2 + (o.rot || 0), cu = u + Math.cos(a) * (rt + 0.38), cv = v + Math.sin(a) * (rt + 0.38);
      B({ u: cu, v: cv, y, w: 0.46, d: 0.46, h: o.cover ? 0.95 : 0.46, mat: o.chair ?? 0x8a6e55, solid: false, skip: ['bottom'], r: -a });
      if (!o.cover) B({ u: u + Math.cos(a) * (rt + 0.6), v: v + Math.sin(a) * (rt + 0.6), y: y + 0.46, w: 0.46, d: 0.06, h: 0.45, mat: o.chair ?? 0x8a6e55, solid: false, skip: ['bottom'], r: Math.PI / 2 - a });
    }
    B({ u, v, y, w: rt * 1.6, d: rt * 1.6, h: th, mat: 0, solid: true, skip: ['top', 'bottom', 'n', 's', 'e', 'w'] }); // collision only
  };
  const SOFA = (u, v, y, w, face, mat = 0xcfc3b0) => { // face: direction the seat looks at
    const along = face === 'N' || face === 'S';
    const W = along ? w : 0.9, D = along ? 0.9 : w;
    B({ u, v, y, w: W, d: D, h: 0.42, mat, skip: ['bottom'] });
    const bu = face === 'E' ? -0.38 : face === 'W' ? 0.38 : 0, bv = face === 'S' ? -0.38 : face === 'N' ? 0.38 : 0;
    B({ u: u + bu, v: v + bv, y: y + 0.42, w: along ? w : 0.16, d: along ? 0.16 : w, h: 0.42, mat, solid: false, skip: ['bottom'] });
  };
  const PLANT = (u, v, y, s = 1) => { CY(u, v, y, 0.3 * s, 0.55 * s, 0x6e5a48, { seg: 8 }); B({ u, v, y: y + 0.55 * s, w: 0.7 * s, d: 0.7 * s, h: 1.1 * s, mat: 0x4c7a3e, solid: false, skip: ['bottom'] }); };
  const FLOWERS = (u, v, y, s = 1) => { CY(u, v, y, 0.9 * s, 0.85, 0x2b2622, { seg: 12 }); CY(u, v, y + 0.85, 0.3 * s, 0.5 * s, 0xe8e2d8, { seg: 8, solid: false }); for (let i = 0; i < 7; i++) { const a = i * 0.9; B({ u: u + Math.cos(a) * 0.35 * s, v: v + Math.sin(a) * 0.35 * s, y: y + 1.2 * s, w: 0.45 * s, d: 0.45 * s, h: 0.5 * s + (i % 3) * 0.2, mat: [0xe9d5c9, 0xc84d5a, 0xf2ead8, 0x6b8f4a, 0xd98ca2][i % 5], solid: false }); } };
  const CHAND = (u, v, yTop, s = 1) => { CY(u, v, yTop - 0.3, 0.05, 0.3, BRONZE, { seg: 4, solid: false, caps: false }); CY(u, v, yTop - 0.3 - 1.0 * s, 0.85 * s, 1.0 * s, { tex: 'glass', color: 0xfff6e0 }, { seg: 12, solid: false }); CY(u, v, yTop - 0.3 - 0.75 * s, 0.55 * s, 0.45 * s, { tex: 'emit', color: 0xffe9b8 }, { seg: 10, solid: false }); };
  const DOORP = (u, v, y, f, w = 1.0, mat = WALNUT, h = 2.25) => { // flat door panel on a wall face, f = facing
    const along = f === 'E' || f === 'W';
    B({ u, v, y, w: along ? 0.06 : w, d: along ? w : 0.06, h, mat, solid: false, skip: ['bottom', 'top'] });
    const hu = f === 'E' ? 0.05 : f === 'W' ? -0.05 : (w * 0.35), hv = f === 'S' ? 0.05 : f === 'N' ? -0.05 : (w * 0.35);
    B({ u: u + hu, v: v + hv, y: y + 1.0, w: 0.05, d: 0.05, h: 0.12, mat: 0xc9a85c, solid: false });
  };
  const BOH = (rect, y, h, mat = WARM) => PR(rect, y, y + h, { mat, top: false, bottom: false, walkTop: false });

  const SLATS = (axis, line, s0, s1, y, h, spacing = .24, section = {}) => {
    // w spans the screen; d is its depth, independent of wall orientation.
    const w = section.w ?? .075, d = section.d ?? .17;
    for (let s = s0; s <= s1; s += spacing) B({ u: axis === 'u' ? line : s, v: axis === 'u' ? s : line, y, w: axis === 'u' ? d : w, d: axis === 'u' ? w : d, h, mat: 'jwWalnut', solid: false });
  };
  const COVE = (rect, yc, finish = 0xe5ded0) => {
    const [a, b, c, d] = rect;
    HP(finish, rect, yc, false);
    for (const u of [a + .12, c - .12]) B({ u, v: (b + d) / 2, y: yc - .1, w: .14, d: d - b - .2, h: .035, mat: { tex: 'emit', color: 0xeec58c }, solid: false });
    for (const v of [b + .12, d - .12]) B({ u: (a + c) / 2, v, y: yc - .1, w: c - a - .2, d: .14, h: .035, mat: { tex: 'emit', color: 0xeec58c }, solid: false });
  };
  const ROUND = (u, v, y, r = .55, h = .72, top = 0xe7dfd0) => {
    CY(u, v, y + h - .055, r, .055, top, { seg: 20, solid: false });
    CY(u, v, y + .04, .065, h - .095, 0x282421, { seg: 8, solid: false });
    CY(u, v, y + .015, r * .48, .035, 0x282421, { seg: 12, solid: false });
    B({ u, v, y, w: r * 1.4, d: r * 1.4, h, mat: 0, solid: true, skip: ['top', 'bottom', 'n', 's', 'e', 'w'] });
  };
  const CONE = (u, v, y, rBottom, rTop, h, mat, o = {}) => {
    const seg = o.seg ?? 12, bottom = [], top = [];
    for (let i = 0; i < seg; i++) {
      const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
      const p = P(u + Math.cos(a) * rBottom, v + Math.sin(a) * rBottom);
      const q = P(u + Math.cos(b) * rBottom, v + Math.sin(b) * rBottom);
      const t = P(u + Math.cos(a) * rTop, v + Math.sin(a) * rTop);
      const s = P(u + Math.cos(b) * rTop, v + Math.sin(b) * rTop);
      const n = P(u + Math.cos((a + b) / 2), v + Math.sin((a + b) / 2)), c = P(u, v);
      const slope = (rBottom - rTop) / h, len = Math.hypot(1, slope);
      DK.quad(mat, [[p[0], y, p[1]], [q[0], y, q[1]], [s[0], y + h, s[1]], [t[0], y + h, t[1]]], [(n[0] - c[0]) / len, slope / len, (n[1] - c[1]) / len]);
      bottom.push(p); top.push(t);
    }
    DK.hpoly(mat, top, y + h, true); DK.hpoly(mat, bottom, y, false);
    if (o.solid) B({ u, v, y, w: Math.max(rBottom, rTop) * 1.4, d: Math.max(rBottom, rTop) * 1.4, h, mat: 0, solid: true, skip: ['top', 'bottom', 'n', 's', 'e', 'w'] });
  };
  const CHAIR = (u, v, y, face = 'S', mat = 0xb9a58a) => {
    const ang = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }[face];
    const at = (a, b) => [u + a * Math.cos(ang) + b * Math.sin(ang), v - a * Math.sin(ang) + b * Math.cos(ang)];
    CY(u, v, y + .36, .34, .14, mat, { seg: 12, solid: false });
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI;
      const p = at(Math.cos(a) * .39, -Math.sin(a) * .34), q = at(Math.cos(b) * .39, -Math.sin(b) * .34);
      WL(...p, ...q, y + .42, y + .72 + .23 * Math.sin((a + b) / 2), { mat, thick: .09, solid: false });
    }
    for (const a of [-.25, .25]) for (const b of [-.23, .23]) { const p = at(a, b); B({ u: p[0], v: p[1], y, w: .035, d: .035, h: .38, mat: 0x272321, solid: false }); }
    B({ u, v, y: y + .18, w: .66, d: .64, h: .62, r: ang, mat: 0, solid: true, skip: ['top', 'bottom', 'n', 's', 'e', 'w'] });
  };
  const FLOWER = (u, v, y, s = 1, palette = [0x6b844b, 0xc36d45, 0xd8af70, 0xe0c6ad], o = {}) => {
    if (o.vase !== false) CY(u, v, y, .19 * s, .4 * s, 0xd4d1c5, { seg: 12, solid: false });
    const r = K.rand(Math.round((u + 90) * 113 + v * 17));
    for (let i = 0; i < (o.stems ?? 34); i++) {
      const a = i * 2.399, reach = (.18 + r() * .55) * s;
      const du = Math.cos(a) * reach, dv = Math.sin(a) * reach, h = (.45 + r() * .9) * s;
      const p = P(u, v), q = P(u + du, v + dv);
      if(o.roundStems) ROD([u,y+.25*s,v],[u+du,y+h,v+dv],.011,0x596840,4);
      else DK.quad(0x596840, [[p[0] - .008, y + .25 * s, p[1]], [p[0] + .008, y + .25 * s, p[1]], [q[0] + .008, y + h, q[1]], [q[0] - .008, y + h, q[1]]], [0, 0, 1]);
      const [x, z] = P(u + du, v + dv);
      DK.dome({ x, y: y + h, z, rx: .08 * s, ry: .06 * s, rz: .09 * s, mat: palette[i % palette.length], seg: 6, rings: 3, hemi: false });
      const leaf = P(u + du * .65, v + dv * .65);
      DK.quad(0x536a3c, [[leaf[0] - .13 * s, y + h * .65, leaf[1]], [leaf[0], y + h * .8, leaf[1] + .1 * s], [leaf[0] + .13 * s, y + h * .65, leaf[1]], [leaf[0], y + h * .55, leaf[1] - .1 * s]], [0, 1, 0]);
    }
  };

  // Thin rods in local (u,y,v) coordinates, with round cross-section from every camera angle.
  const ROD = (a, b, radius, mat, seg = 6) => {
    const V = K.THREE.Vector3, ap = P(a[0], a[2]), bp = P(b[0], b[2]);
    const start = new V(ap[0], a[1], ap[1]), end = new V(bp[0], b[1], bp[1]);
    const axis = end.clone().sub(start).normalize(), across = new V(0, 1, 0);
    if (Math.abs(axis.y) > .95) across.set(1, 0, 0);
    across.cross(axis).normalize(); const other = axis.clone().cross(across);
    const offset = t => across.clone().multiplyScalar(Math.cos(t) * radius).addScaledVector(other, Math.sin(t) * radius);
    for (let i = 0; i < seg; i++) {
      const a0 = i * 2 * Math.PI / seg, a1 = (i + 1) * 2 * Math.PI / seg, p = offset(a0), q = offset(a1);
      DK.quad(mat, [start.clone().add(p).toArray(), end.clone().add(p).toArray(), end.clone().add(q).toArray(), start.clone().add(q).toArray()], offset((a0 + a1) / 2).normalize().toArray());
    }
  };
  const PLACESETTING = (u, v, y, du, dv) => {
    // Two plates, linen, knife/fork, water glass and stemware at a single cover.
    const px = u + du * .28, pz = v + dv * .28, sideU = -dv, sideV = du;
    CY(px, pz, y, .125, .012, 0xeeeae1, { seg: 20, solid: false });
    CY(px, pz, y + .012, .094, .009, 0xfaf5e9, { seg: 18, solid: false });
    B({ u: px, v: pz, y: y + .023, w: .11, d: .16, h: .018, r: du ? Math.PI / 2 : 0, mat: 0xe5ddcc, solid: false });
    for (const s of [-1, 1]) {
      const cu = px + sideU * .16 * s, cv = pz + sideV * .16 * s;
      B({ u: cu, v: cv, y: y + .009, w: du ? .17 : .018, d: du ? .018 : .17, h: .009, mat: 0xa9a79d, solid: false });
      if (s < 0) for (let i = 0; i < 3; i++) B({ u: cu + sideU * (i - 1) * .008 - du * .065, v: cv + sideV * (i - 1) * .008 - dv * .065, y: y + .01, w: .004, d: .028, h: .009, mat: 0xc7c5ba, solid: false });
    }
    const gu = u + sideU * .2 + du * .04, gv = v + sideV * .2 + dv * .04;
    CY(gu, gv, y + .005, .033, .09, { tex: 'glass', color: 0xe2e0d8 }, { seg: 10, caps: false, solid: false });
    CY(gu + du * .09, gv + dv * .09, y + .004, .034, .006, 0xc7c5bc, { seg: 10, solid: false });
    CY(gu + du * .09, gv + dv * .09, y + .01, .006, .07, 0xc7c5bc, { seg: 6, solid: false });
    CONE(gu + du * .09, gv + dv * .09, y + .08, .018, .038, .07, { tex: 'glass', color: 0xe7e4dc }, { seg: 10 });
  };

  // 1F edge walls (OSM line, inset), with openings given in the edge parameter (v for E/W, u for N/S)
  const EW = (edge, s0, s1, y0, y1, o = {}) => {
    const th = o.thick ?? 0.3; let A, Bp, at;
    if (edge === 'E') { A = [UE - th / 2, s1]; Bp = [UE - th / 2, s0]; at = s => s1 - s; }
    if (edge === 'W') { A = [UW + th / 2, s0]; Bp = [UW + th / 2, s1]; at = s => s - s0; }
    if (edge === 'N') { A = [s1, vN(s1) + th / 2]; Bp = [s0, vN(s0) + th / 2]; at = s => s1 - s; }
    if (edge === 'S') { A = [s0, vS(s0) - th / 2]; Bp = [s1, vS(s1) - th / 2]; at = s => s - s0; }
    WL(A[0], A[1], Bp[0], Bp[1], y0, y1, { ...o, thick: th, mat: o.mat, mat2: o.inner ?? o.mat, openings: (o.openings || []).map(p => ({ ...p, at: at(p.s) })) });
  };

  // =====================================================================
  // SLABS (every floor)
  // =====================================================================
  const FPL = FPOSM;
  const FPB = [P(UE, VB), FPOSM[1], FPOSM[2], P(UW, VB)];   // basement outline (B2–B4), cut north of Line 7
  // podium slabs inset 6 cm from the facade plane (outer wall face sits on the footprint line → slab edge z-fighting)
  const FPLI = FPL.map(([x, z]) => { const dx = x - C0[0], dz = z - C0[1], u = dx * EV[0] + dz * EV[1], v = dx * SV[0] + dz * SV[1]; return P(u - Math.sign(u) * 0.06, v - Math.sign(v) * 0.06); });
  const holesFor = (k) => {
    const h = [ELH];
    if (k !== 'B4') h.push(STH);
    if (ESC[k]) h.push(ESC[k]);
    if (k === '6F') h.push([-19.3,.1,3,32]);
    if (k === 'B3') h.push(POOL, KIDS, SCUBA);
    if (k === '2F') h.push(HALL);
    // Escalator and stair well up from the 7m store-link hall (the stair lane runs on past its landing), and the link lift.
    if (k === '3F') h.push([27.30,11.20,32.95,19.00],[27.30,19.00,29.75,20.50],[30.85,.30,32.85,2.30],upperWell);
    if (k === '9F') h.push([3.0, 48.8, 5.2, 57]);
    return h;
  };
  const floorMat = { B4: { tex: 'tile', color: 0xc9c5bd }, B3: { tex: 'tile', color: 0xe6e2da }, B2: { tex: 'marble', color: 0xe8dfd0 }, '1F': 'jwHoney', '2F': { tex: 'marble', color: 0xeee4d4 }, '3F': 'jwCarpet', '4F': 'jwCarpet', '5F': 'jwCarpet', '6F': { tex: 'concrete', color: 0xcfcac2 }, '7F': { tex: 'sidewalk', color: 0xe2dacb }, '8F': 'jwHoney', '9F': 'jwChevron', '10F': 0xa59b8a, '11F': 0xa59b8a };
  for (const [k, y] of LV) {
    if (k === 'B1' || k === '1F') continue; // public lower slabs/voids belong to centralcity
    if (k === '2F') {
      // R20: no hotel slab through the 8.8m central hall, its 1M gallery,
      // Sweet Garden well or public lift. Separate edge strips avoid holes
      // crossing the outer slab boundary (the old northern hole did that).
      SLAB([UW + .06, 0, 2, 60.5], y, { mat: floorMat[k], under: { tex: 'ceiling', color: 0xf4efe6 }, holes: [[-31.6,42,-14.025,55],[-12.25,24.2,-5.15,39.5],[-2.9,30,1,41.6]], thick: .3 });
      continue;
    }
    const tower = y >= Y['8F'];
    const poly = tower ? RECT(TW[0] + 0.06, TW[1] + 0.06, TW[2] - 0.06, TW[3] - 0.06) : ['3F','4F','5F','6F','7F'].includes(k) ? RECT(UW + .06, 0, UE - .06, 60.5) : y < Y.B1 ? FPB : (y > 1 ? FPLI : FPL);   // inset: keeps the slab edge off the facade plane (z-fighting)
    const holes = holesFor(k).map(h => RECT(...h));
    // The escalator crosses the south edge, so this is an open notch,
    // not a hole touching the outer polygon (invalid for triangulation).
    const {left,right,head}=valetWell;
    const floorPoly = k==='4F'||k==='5F'
      ? [...poly.slice(0,3),P(right,60.5),P(right,head),P(left,head),P(left,60.5),poly[3]] : poly;
    K.slab(floorPoly, y, { mat: floorMat[k] ?? (tower ? 'jwCarpet' : 'tile'), under: k === 'B4' ? false : { tex: 'ceiling', color: 0xf4efe6 }, thick: 0.3, holes, edgeMat: STONE_D });
  }
  // tower roof + podium roof is the 7F slab
  SLAB([TW[0] + 0.06, TW[1] + 0.06, TW[2] - 0.06, TW[3] - 0.06], ROOF, { mat: 'roofgravel', under: { tex: 'ceiling', color: 0xf4efe6 }, thick: 0.4, holes: [] });

  // =====================================================================
  // ENVELOPE
  // =====================================================================
  // basement retaining walls
  K.polyWalls(FPB, Y.B4, Y.B1 - 0.3, { mat: 0x8d8a84, inner: 0xd9d4cb, thick: 0.4 });
  // 1F: shared walls N/W (stone both sides, junction openings), glass storefront E/S
  const H1 = 6;
  // J5 at street level and the skewed department-store mezzanine bridge
  // cross this shared podium wall at different positions.
  EW('N', UW, UE, 0, H1, { mat: { tex: 'jwStone' }, inner: WARM, openings: [
    { s: -0.04, w: 6.8, y0: 0, y1: H1 },
    { s: 3.7, w: 6.4, y0: 3.6, y1: H1 },
  ] });
  const plazaV = (OPEN_STAGE_FRONT.x - C0[0]) * SV[0] + (OPEN_STAGE_FRONT.z - C0[1]) * SV[1];
  EW('W', -60.88, 60.58, 0, H1, { mat: { tex: 'jwStone' }, inner: WARM, openings: [
    { ...OPEN_STAGE_FRONT, s: plazaV }, { s: -0.12, w: 6.6, y0: 0, y1: 3.3 }
  ] });
  EW('E', -60.58, -30, 0, H1, { mat: { tex: 'jwStone' }, inner: WARM });
  EW('E', -30, 60.89, 0, 4.2, { mat: GL, thick: 0.06, openings: [{ s: 0, w: 5, y0: 0, y1: 3.4 }, { s: 44.5, w: 3.2, y0: 0, y1: 3.4 }, { s: 52.5, w: 3.2, y0: 0, y1: 3.4 }] });
  EW('E', -30, 60.89, 4.2, H1, { mat: { tex: 'jwStone' }, inner: WARM });
  EW('S', UW, -10, 0, H1, { mat: { tex: 'jwStone' }, inner: WARM });
  EW('S', -10, 4, 0, 4.2, { mat: GL, thick: 0.06 });
  EW('S', -10, 2.2, 4.2, H1, { mat: { tex: 'jwStone' }, inner: WARM });
  // 1F stone piers on the glass storefronts
  for (let v = -27; v <= 60; v += 6) if (Math.abs(v - 0) > 3.2 && Math.abs(v - 44.5) > 2.2 && Math.abs(v - 52.5) > 2.2) B({ u: UE - 0.2, v, y: 0, w: 0.7, d: 0.9, h: 4.2, mat: { tex: 'jwStone' } });
  for (let u = -8; u <= 2; u += 6) if (Math.abs(u - 8) > 2.6) B({ u, v: vS(u) - 0.2, y: 0, w: 0.9, d: 0.7, h: 4.2, mat: { tex: 'jwStone' } });
  // 2F–5F department-store guide passages cross the north podium seam.
  // Their widths are plan-derived, not a claim about the unseen structure.
  const seamRanges={'2F':[[.5,66.5]],'3F':[[.5,34.8],[36.8,66.5]],'4F':[[.5,66.5]],'5F':[[.5,66.5]],'6F':[[.5,66.5]]};
  const storeLevel={'2F':7,'3F':11.8,'4F':16.6,'5F':21.4,'6F':26.2};
  for (const k of ['2F', '3F', '4F', '5F', '6F']) {
    const interior=(seamRanges[k]||[]).map(([a,b])=>{const u=-33.31+(a+b)/2*66.62/67,[x,z]=P(u,vN(u));return{x,z,w:(b-a)*66.62/67,y0:storeLevel[k],y1:storeLevel[k]+3.4};});
    const original=k==='2F'?[{x:-46,z:43.1,w:6.8,y0:6,y1:7.3},OPEN_STAGE_FRONT,{x:15,z:149.9,w:30,y0:6,y1:9.5}]:[];
    if (k==='3F') {
      const [x,z]=P(1.4,vS(1.4));
      interior.push({x,z,w:4.4,y0:Y[k],y1:Y[k]+3.4});
    }
    if(['3F','4F','5F'].includes(k)){
      const {left,right}=valetWell;
      const mid=(left+right)/2,[x,z]=P(mid,vS(mid));
      interior.push({x,z,w:right-left,y0:k==='3F'?15.25:Y[k],y1:k==='5F'?24.65:NEXT[k]});
    }
    K.polyWalls(FPL,Y[k],NEXT[k],{mat:{tex:'jwPodium'},inner:WARM,thick:.35,floorH:NEXT[k]-Y[k],openings:[...original,...interior]});
  }
  // podium cornice + 7F parapet (stone base + glass balustrade)
  K.polyWalls(RECT(UW,0,UE,60.5), Y['7F'] - 0.6, Y['7F'] + 0.45, { mat: STONE_D, inner: STONE, thick: 0.5 });
  K.polyWalls(RECT(UW,0,UE,60.5), Y['7F'] + 0.45, Y['7F'] + 1.25, { mat: GL, thick: 0.04 });
  // tower bands
  const twp = RECT(...TW);
  const opW = (u, v, w, y0, y1) => { const [x, z] = P(u, v); return { x, z, w, y0, y1 }; };
  K.polyWalls(twp, Y['7F'], Y['8F'], { mat: GL, thick: 0.05, openings: [opW(4, 6, 3.2, Y['7F'], Y['7F'] + 2.8), opW(-8, 20, 2.4, Y['7F'], Y['7F'] + 2.8), opW(-8, 50, 2.4, Y['7F'], Y['7F'] + 2.8), opW(16, 50, 2.4, Y['7F'], Y['7F'] + 2.8), opW(4, 58, 3.2, Y['7F'], Y['7F'] + 2.8)] });
  K.polyWalls(twp, Y['8F'], Y['12F'], { mat: GLD, thick: 0.05 });
  // room shaft 12F–32F: ribbon-window facade texture; two show rooms get real clear windows (2006 west, 2014 east)
  const SHOWW = [[-8, 33.0, 4.0, Y['20F']], [16, 42.5, 5.4, Y['20F']]];
  K.polyWalls(twp, Y['12F'], Y['33F'], { mat: { tex: 'jwTower' }, inner: 0xe9e1d3, thick: 0.3, floorH: 3.6, openings: SHOWW.map(([u, v, w, y]) => opW(u, v, w, y + 0.95, y + 2.75)) });
  for (const [u, v, w, y] of SHOWW) {
    const uu = u < 0 ? u + 0.05 : u - 0.05;
    WL(uu, v - w / 2, uu, v + w / 2, y + 0.95, y + 2.75, { mat: { tex: 'glass', color: 0xc8dcea }, thick: 0.03 });
    for (let k = 0; k <= 3; k++) B({ u: uu, v: v - w / 2 + k * w / 3, y: y + 0.95, w: 0.12, d: 0.08, h: 1.8, mat: 0x2a3644, solid: false, skip: ['top', 'bottom'] });
    B({ u: u < 0 ? u + 0.3 : u - 0.3, v, y: y + 0.82, w: 0.45, d: w, h: 0.13, mat: 0xefe8dc, skip: ['bottom'] });   // window sill
  }
  K.polyWalls(twp, Y['33F'], ROOF, { mat: GLD, thick: 0.05 });
  // spandrel bands on the glass floors (8F–11F lobby block, 33F penthouse)
  for (const y of [Y['7F'], Y['8F'], Y['9F'], Y['10F'], Y['11F'], Y['12F'], Y['33F'], Y['33F'] + 3.6]) {
    B({ u: -8.12, v: 32, y: y - 0.45, w: 0.24, d: 52.5, h: 0.75, mat: 0xe4ded2, solid: false });
    B({ u: 16.12, v: 32, y: y - 0.45, w: 0.24, d: 52.5, h: 0.75, mat: 0xe4ded2, solid: false });
    B({ u: 4, v: 5.88, y: y - 0.45, w: 24.5, d: 0.24, h: 0.75, mat: 0xe4ded2, solid: false });
    B({ u: 4, v: 58.12, y: y - 0.45, w: 24.5, d: 0.24, h: 0.75, mat: 0xe4ded2, solid: false });
  }
  for (const k of ['9F', '10F', '11F']) {
    const y = Y[k] + 0.3, h = 0.75;
    B({ u: -8.12, v: 32, y, w: 0.24, d: 52.5, h, mat: 0xe4ded2, solid: false }); B({ u: 16.12, v: 32, y, w: 0.24, d: 52.5, h, mat: 0xe4ded2, solid: false });
    B({ u: 4, v: 5.88, y, w: 24.5, d: 0.24, h, mat: 0xe4ded2, solid: false }); B({ u: 4, v: 58.12, y, w: 24.5, d: 0.24, h, mat: 0xe4ded2, solid: false });
  }
  // glass-band mullions
  for (const [y0, y1] of [[Y['8F'], Y['12F']], [Y['33F'], ROOF]]) {
    for (let v = 7.5; v < 58; v += 1.5) { B({ u: -8.07, v, y: y0, w: 0.14, d: 0.08, h: y1 - y0, mat: 0x26323f, solid: false, skip: ['top', 'bottom'] }); B({ u: 16.07, v, y: y0, w: 0.14, d: 0.08, h: y1 - y0, mat: 0x26323f, solid: false, skip: ['top', 'bottom'] }); }
    for (let u = -6.5; u < 16; u += 1.5) { B({ u, v: 5.93, y: y0, w: 0.08, d: 0.14, h: y1 - y0, mat: 0x26323f, solid: false, skip: ['top', 'bottom'] }); B({ u, v: 58.07, y: y0, w: 0.08, d: 0.14, h: y1 - y0, mat: 0x26323f, solid: false, skip: ['top', 'bottom'] }); }
  }
  // crown (135.8 → 144): flat cream stone band, dark window strip at its foot, square plaque + dark slot on the short faces
  K.polyWalls(twp, ROOF, CROWN, { mat: { tex: 'jwCrown' }, inner: STONE_D, thick: 0.5 });
  K.polyWalls(twp, CROWN, CROWN + 0.25, { mat: 0xcfc8ba, thick: 0.7 });
  B({ u: -8.3, v: 32, y: ROOF + 0.5, w: 0.1, d: 51.2, h: 0.9, mat: 0x22374f, solid: false, skip: ['top', 'bottom'] });
  B({ u: 16.3, v: 32, y: ROOF + 0.5, w: 0.1, d: 51.2, h: 0.9, mat: 0x22374f, solid: false, skip: ['top', 'bottom'] });
  for (const [v, f, dv] of [[5.7, 'N', -0.06], [58.3, 'S', 0.06]]) {
    B({ u: 4, v, y: Y['31F'], w: 1.4, d: 0.12, h: ROOF + 2.0 - Y['31F'], mat: 0x22374f, solid: false });
    B({ u: 4, v, y: ROOF + 1.9, w: 5.4, d: 0.16, h: 5.4, mat: 0x2a2018, solid: false });
    SG(['JW'], { u: 4, v: v + dv * 2, y: ROOF + 4.6, w: 4.6, h: 3.0, f, bg: '#b8975a', fg: '#2a2018', bold: true });
    SG(['MARRIOTT'], { u: 4, v: v + dv * 2, y: ROOF + 2.55, w: 4.6, h: 1.0, f, bg: '#b8975a', fg: '#2a2018' });
  }
  B({ u: -4.5, v: 12, y: ROOF, w: 4, d: 3.2, h: 2.6, mat: 0x9a9690 }); B({ u: 12, v: 52, y: ROOF, w: 4, d: 3.2, h: 2.6, mat: 0x9a9690 });
  for (let i = 0; i < 3; i++) CY(12 + (i - 1) * 1.4, 12, ROOF, 0.55, 2.2, 0xa8a49c, { seg: 10 });
  PR([-1, 22, 9, 42], ROOF, ROOF + 4.5, { mat: 0xb9b2a4, top: 0x8a857c });   // machine room / BMU housing
  // JW MARRIOTT letters at the top of the long faces (navy letters, as in the 2009 photo)
  SG(['JW MARRIOTT'], { u: -8.32, v: 32, y: ROOF + 5.6, w: 28, h: 2.8, f: 'W', bg: '#e4ded2', fg: '#1d3566', bold: true });
  SG(['JW MARRIOTT'], { u: 16.32, v: 32, y: ROOF + 5.6, w: 28, h: 2.8, f: 'E', bg: '#e4ded2', fg: '#1d3566', bold: true });

  // =====================================================================
  // CORE: stairs + guest elevator + service blocks (B4 → 33F)
  // =====================================================================
  const hotelKit=K;
  // The hotel's B1 core continues in the west podium band. Its former tower
  // position cut through the public House food hall and its open court.
  const westCoreBase=Y.B1;
  const corePieces=(lo,hi,draw)=>{
    for(const[a,b,du]of[[lo,Math.min(hi,westCoreBase),0],[Math.max(lo,westCoreBase),Math.min(hi,9.5),-21],[Math.max(lo,9.5),hi,0]]){
      if(b<=a)continue;const before=fit;setFit(du);try{draw(a,b);}finally{fit=before;}
    }
  };
  K=new Proxy(hotelKit,{get(target,key){
    if(key==='prism')return(poly,a,b,o)=>corePieces(a,b,(lo,hi)=>target.prism(poly,lo,hi,o));
    if(key==='wall')return(ax,az,bx,bz,a,b,o)=>corePieces(a,b,(lo,hi)=>target.wall(ax,az,bx,bz,lo,hi,o));
    if(key==='box')return o=>corePieces(o.y,o.y+o.h,(lo,hi)=>target.box({...o,y:lo,h:hi-lo}));
    if(key==='slab')return(poly,y,o)=>{const before=fit;if(y>=westCoreBase&&y<9.5)setFit(-21);try{return target.slab(poly,y,o);}finally{fit=before;}};
    if(key==='stairs')return(ax,az,bx,bz,o)=>{if(o.ya>=Y.B2&&o.ya<0||o.ya>=6&&o.ya<9.5)return;const before=fit;if(o.ya>=0&&o.ya<9.5)setFit(-21);try{return target.stairs(ax,az,bx,bz,o);}finally{fit=before;}};
    if(key==='sign')return(text,o)=>{const before=fit;if(o.y>=westCoreBase&&o.y<9.5)setFit(-21);try{return target.sign(text,o);}finally{fit=before;}};
    if(key==='zone')return o=>{if(o.floor==='B1')return;const before=fit;if(o.y0>=0&&o.y0<9.5)setFit(-21);try{return target.zone(o);}finally{fit=before;}};
    if(key==='groundHole')return()=>{};
    return target[key];
  }});
  const coreMat = { tex: 'jwStone', color: 0xe6dccb };
  PR([11.1, 30.75, 15.8, 33.25], Y.B4, ROOF, { mat: coreMat, top: false, bottom: false, walkTop: false });
  PR([8.8, 33.25, 15.8, VB], Y.B4, Y.B1 - 0.3, { mat: coreMat, top: false, bottom: false, walkTop: false });
  PR([8.8, 33.25, 15.8, 39.5], Y.B1 - 0.3, ROOF, { mat: coreMat, top: false, bottom: false, walkTop: false });
  const topStair = Y['33F'] + 3.2;
  WL(8.85, 24.2, 15.85, 24.2, Y.B4, topStair, { mat: coreMat, mat2: 0xd9d4cb, thick: 0.2 });
  WL(8.85, 30.65, 15.85, 30.65, Y.B4, topStair, { mat: 0xd9d4cb, thick: 0.2 });
  WL(15.85, 24.2, 15.85, 30.65, Y.B4, Y['12F'], { mat: coreMat, mat2: 0xd9d4cb, thick: 0.2 });
  WL(8.85, 24.2, 8.85, 30.65, Y.B4, topStair, { mat: coreMat, mat2: 0xd9d4cb, thick: 0.2, openings: LV.map(([, y]) => ({ at: 3.2, w: 1.7, y0: y, y1: y + 2.3 })) });
  for (let i = 0; i < LV.length; i++) {
    const [k, y] = LV[i];
    // decorative elevator doors + floor plate signage at the hall
    for (const dv of [34.9, 37.7]) { if (k === '1F' && dv === 37.7) continue; B({ u: 8.76, v: dv, y, w: 0.05, d: 1.15, h: 2.35, mat: k === '1F' ? 0x3d3028 : 0x8a7458, solid: false, skip: ['top', 'bottom'] }); }
    if (!['1F', '2F', '8F'].includes(k)) SG([k], { u: 8.72, v: 36.3, y: y + 2.75, w: 1.0, h: 0.45, f: 'W', bg: '#2b241d', fg: '#e8d6b0' });
    SG(['비상구'], { u: 8.72, v: 27.4, y: y + 2.55, w: 0.9, h: 0.28, f: 'W', bg: '#1d7a3a', fg: '#ffffff' });
    // Round 10: photos 07/08 establish reception on 8F. The audit requests lift-only
    // visitor access from L; the photographs do not establish exclusive circulation.
    // Close the existing emergency-core portals on every floor reachable by the L–5F
    // escalators, so that those stairs cannot become an invented check-in route.
    // Keep the flights intact; these static door leaves implement visitor circulation,
    // not a claim about surveyed fire-door appearance or real emergency operation.
    if (['1F', '2F', '3F', '4F', '5F'].includes(k)) {
      B({ u: 8.85, v: 27.4, y, w: .1, d: 1.7, h: 2.3, mat: 0x3e342c, structural: true });
      B({ u: 8.79, v: 27.4, y: y + .95, w: .025, d: 1.25, h: .055, mat: BRONZE, solid: false });
      SG(['비상계단', '8층 체크인은 엘리베이터 이용'], { u: 8.78, v: 27.4, y: y + 1.6, w: 1.35, h: .35, f: 'W', bg: '#3e342c', fg: '#ece2db', bold: false });
    }
    if (i === LV.length - 1) break;
    const h = LV[i + 1][1] - y;
    STR(10.4, 25.4, 14.2, 25.4, y, y + h / 2, 1.8);
    if (k !== 'B2') B({ u: 15.0, v: 27.425, y: y + h / 2 - 0.2, w: 1.6, d: 6.35, h: 0.2, mat: 0x9a958e }); // S149: no flights rise from B2 (they surfaced in the B1 food hall)
    STR(14.2, 28.6, 10.4, 28.6, y + h / 2, y + h, 1.8);
  }
  // close the stair eye + south gap so you cannot drop through the shaft (landing edges)
  for (const u of [10.4, 14.2]) for (const [v0, v1] of [[26.3, 27.7], [29.5, 30.55]]) WL(u, v0, u, v1, Y.B4, topStair, { mat: 0xb8b2a8, thick: 0.06 });
  // 33F has no flight going up and 3F has none arriving from 2F: guard those two open landing edges
  WL(10.4, 24.3, 10.4, 26.3, Y['33F'], Y['33F'] + 1.1, { mat: 0xb8b2a8, thick: 0.06 });
  WL(10.4, 24.3, 10.4, 26.3, Y.B2, Y.B2 + 1.1, { mat: 0xb8b2a8, thick: 0.06 }); // S149: B2 has no flight going up either
  WL(10.4, 27.7, 10.4, 29.5, Y['3F'], Y['3F'] + 2.6, { mat: 0xb8b2a8, thick: 0.06 });
  K.groundHole(RECT(...STH));
  // The shifted west-core stair tops out at 2F (y=6) 0.25 m short of the 2F slab hole edge (u=-12.25); the
  // hole is wider than the stair void, so the last tread ended over nothing. Close it with a landing at the
  // stair's own datum, flush with the 2F slab (same y, edge to edge), through the existing 2F door in the shaft wall.
  baseKit.slab(RECT(-12.3,26.3,-10.55,30.6),Y['2F'],{mat:{tex:'marble',color:0xeee4d4},under:false,edge:false,thick:.3});
  const elevFloors = [
    ['B4', '마르퀴스 피트니스 · 농구장 · 스쿼시 · 조깅트랙'], ['B3', '마르퀴스 수영장 · 키즈풀 · 스쿠버풀'], ['B2', '마르퀴스 스파 리셉션 · 라커 · 스파 레스토랑'],
    ['3F', '연회장 살롱 1–6'], ['4F', '웨딩 · 연회 사무실'], ['5F', '그랜드 볼룸'], ['6F', '연회 지원 (직원)'],
    ['7F', '더 마고 그릴 · 모보 바 · JW 가든'], ['8F', '로비 · 체크인 · 더 라운지'], ['9F', '이그제큐티브 라운지'], ['10F', '사무실'], ['11F', '호텔 사무실'],
  ];
  for (const n of ROOMF) elevFloors.push([n + 'F', `객실 ${n}01–${n}19`]);
  elevFloors.push(['33F', '펜트하우스']);
  // elevator hall dressing on every stop: bronze portal, call-button plate, floor + use sign, core zone for the map
  const ELNAME = Object.fromEntries(elevFloors);
  for (const [k, y] of LV) {
    for (const dv of [-0.68, 0.68]) B({ u: 8.7, v: EL.v + dv, y, w: 0.1, d: 0.14, h: 2.32, mat: 0x544739, solid: false });
    B({ u: 8.7, v: EL.v, y: y + 2.2, w: 0.1, d: 1.5, h: 0.14, mat: 0x544739, solid: false });
    B({ u: 8.74, v: 33.6, y: y + 0.95, w: 0.04, d: 0.16, h: 0.36, mat: 0x544739, solid: false });
    for (const dy of [1.04, 1.2]) B({ u: 8.71, v: 33.6, y: y + dy, w: 0.03, d: 0.07, h: 0.07, mat: { tex: 'emit', color: 0xffd890 }, solid: false });
    if (!['1F', '2F', '8F'].includes(k)) SG([k, ELNAME[k] || ''], { u: 8.68, v: EL.v, y: y + 2.95, w: 2.0, h: 0.55, f: 'W', bg: '#2b241d', fg: '#e8d6b0' });
    else if (k !== '1F') SG(k, { u: 8.68, v: EL.v, y: y + 2.65, w: .35, h: .18, f: 'W', bg: null, fg: '#c5aa7b', bold: false });
    SUBZS('엘리베이터 · 계단', k, 'B4–33F', [8.8, 24.2, 15.85, y < Y.B1 ? VB : 39.5]);
  }
  const [ex, ez] = P(EL.u, EL.v);
  // Keep the kit interaction and all stops; draw its shaft locally so photo 06's flush
  // bronze doors do not inherit the kit's red LED signs and pale wall caps.
  K.elevator({ name: 'JW 메리어트 엘리베이터', x: ex, z: ez, rotY: FACE.W, w: 2.2, d: 2.2, shaft: false, mat: 0x3e342c, doorMat: 0x3e342c, floors: elevFloors.map(([label, name]) => ({ label, y: Y[label], name })) });
  const shaftTop = Y['33F'] + 3.2, shaftStyle = { mat: 0x3e342c, capMat: 0x3e342c, thick: .15 };
  WL(11, 30.9, 11, 33.1, Y.B4, shaftTop, shaftStyle);
  WL(8.8, 30.9, 11, 30.9, Y.B4, shaftTop, shaftStyle);
  WL(11, 33.1, 8.8, 33.1, Y.B4, shaftTop, shaftStyle);
  WL(8.8, 33.1, 8.8, 30.9, Y.B4, shaftTop, { ...shaftStyle, openings: LV.map(([, y]) => ({ at: 1.1, w: 1.2, y0: y, y1: y + 2.4 })) });
  // Extend the car floor under the west sill to meet the floor cut at u=8.75.
  for (const [, y] of LV) SLAB([8.70, 30.9, 11, 33.1], y, { mat: 'jwGreyStone', under: 0x3e342c, thick: .05, edge: false, ceil: false });

  K=hotelKit;fit=ID;
  {
    const[x,z]=P(EL.u-21,EL.v);
    K.elevator({name:'JW 호텔 서측 연결 엘리베이터',x,z,rotY:FACE.W,w:2.2,d:2.2,shaft:false,
      floors:[{label:'1F',y:0,name:'호텔 현관'},{label:'2F',y:6,name:'호텔 레스토랑'},{label:'3F',y:11.5,name:'호텔 상층 엘리베이터 연결'}]});
    for(const y of[0,6,11.5])SLAB([-12.2,30.85,-9.95,33.15],y,{mat:'jwGreyStone',thick:.05,ceil:false});
    // Displaced core stops at 9.5; the small 3F landing uses the existing
    // floor and opens onto a new passage through previously guessed support rooms.
    SLAB([-14,29.5,8.7,34.5],11.5,{mat:'jwCarpet',thick:.05,ceil:false});
    SG('호텔 상층 엘리베이터 →',{u:-11,v:29.6,y:13.6,w:3,h:.3,f:'S',bg:'#3d3028',fg:'#eee3cc'});
  }
  // The hotel directions show the department store 2F entering hotel 1F.
  // An entrance gallery meets that threshold at 7m and turns at dark timber, as in
  // the visitor photographs: west to the boutiques and the short interior grade to
  // the 6m restaurant lobby (its slope is schematic), east into a level hall.
  // Hotel and store use different floor datums, so the hall's escalator pair, stair
  // and two-stop lift take the 4.5m to the 3F prefunction. Bay, flights and lift
  // positions are model fits; the store's lobby-escalator route guide supports the type.
  {
    const stone = { tex: 'marble', color: 0xe8dfcf, gloss: .4 };
    const timber = { tex: 'wood', color: 0x50392d };
    const threshold = [24.58, -.14, 26.72, .02];
    // The strip runs 3m deep to the timber, so a visitor who comes through the store door
    // (the page reloads 1.5m past it) stands well back from the timber and reads its signs.
    const entrance = [17.97, 0, 26.72, 3.00];
    const turn = [17.97, 3.00, 22.50, 3.45];
    const grade = [1.94, .85, 18.05, 3.45];
    // East of the entrance strip to the podium wall, south to the foot of the flights.
    const hall = [[26.72,0],[33,0],[33,11.2],[27.3,11.2],[27.3,3.00],[26.72,3.00]].map(([u,v])=>P(u,v));
    const flights = [27.30, 11.20, 32.95, 20.50], liftCar = [30.85, .30, 32.85, 2.30];
    for (const rect of [threshold, entrance, turn]) {
      SLAB(rect, 7, { mat: stone, under: WARM, thick: .13 });
    }
    K.slab(hall, 7, { mat: stone, under: WARM, thick: .13, holes: [RECT(...liftCar)] });
    for (const rect of [entrance, turn, grade, hall]) {
      ZN('백화점 연결 갤러리', '1F', 'JW 메리어트 · 백화점 2층 연결', rect, rect === grade ? 5.97 : 6.93, 10.37, 16);
      HP(0xeae2d5, rect, 10.37, false);
      K.phys.addCeiling(Array.isArray(rect[0]) ? rect : RECT(...rect), 10.37, {});
    }
    LIGHTS([26.72, 0, 33, 11.2], 10.37, 3, .22, 0xfff3dc, (u, v) => (u < 27.3 && v > 3.00) || inR(u, v, liftCar, .4));
    K.ramp(...P(1.94, 2.15), ...P(18.05, 2.15), { ya: 6, yb: 7, w: 2.6, mat: stone, sideMat: WARM, rails: false });
    // The entrance photograph shows the art corridor ending at dark timber; the gallery turns there.
    // Both runs overlap at the outer corner and keep timber end caps (no pale stripe at the turn).
    WL(22.50, 3.00, 27.30, 3.00, 6.86, 10.38, { mat: timber, thick: .10, capMat: 0x50392d });
    WL(27.30, 2.95, 27.30, 20.50, 6.86, 11.20, { mat: timber, thick: .10, capMat: 0x50392d });
    for (const [a,b,c,d] of [
      [22.50,3.00,22.50,3.45], [2,3.45,3.65,3.45], [21.05,3.45,22.50,3.45],
      [2,.85,17.97,.85], [17.97,0,17.97,.85], [17.97,0,24.58,0],
    ]) WL(a,b,c,d,5.98,10.38, { mat: WARM, thick: .10 });
    // The boutique aisle opens over the grade behind a kerb and glass balustrade.
    WL(3.65, 3.45, 18.15, 3.45, 5.98, 7.00, { mat: WARM, thick: .10 });
    WL(3.65, 3.45, 18.15, 3.45, 7.00, 8.10, { mat: GL, thick: .04 });
    WL(3.65, 3.45, 18.15, 3.45, 8.10, 8.16, { mat: BRONZE, thick: .08, solid: false });
    // Framed art and a timber dado on the podium wall carry the art corridor into the hall.
    WL(32.99, 2.45, 32.99, 11.20, 7.00, 7.95, { mat: timber, thick: .03, solid: false });
    for (const [v, c] of [[4.1, 0xb9a27f], [6.5, 0x7d8c8a], [8.9, 0xc7b8a0]]) {
      B({ u: 32.96, v, y: 8.15, w: .05, d: 1.6, h: 1.2, mat: 0x2a211b, solid: false });
      B({ u: 32.93, v, y: 8.25, w: .02, d: 1.36, h: 1.0, mat: c, solid: false });
    }
    // Escalator pair and a stair with a half landing: foot on the hall floor at v 11.2, heads on the 3F prefunction.
    ESCL(30.55, 11.20, 30.55, 19.00, 7, Y['3F'], 'up');
    ESCL(32.15, 11.20, 32.15, 19.00, 7, Y['3F'], 'down');
    STR(28.60, 11.20, 28.60, 15.10, 7, 9.25, 2.0, { mat: stone, sideMat: WARM });
    // The half landing runs from the timber to the escalator glass, so no slot opens beside it.
    SLAB([27.35, 15.10, 29.85, 16.60], 9.25, { mat: stone, under: WARM, thick: .13 });
    STR(28.60, 16.60, 28.60, 20.50, 9.25, Y['3F'], 2.0, { mat: stone, sideMat: WARM });
    for (const [a,b,c,d] of [[29.75,19,32.95,19], [29.75,19,29.75,20.5], [27.30,20.5,29.75,20.5]]) {
      WL(a,b,c,d,5.60,11.20, { mat: WARM, thick: .10 });
    }
    WL(27.30, 11.20, 32.95, 11.20, 10.37, 11.50, { mat: WARM, thick: .10, solid: false });
    HP(0x3a2f28, [27.30, 11.20, 32.95, 19.00], 6.84);
    HP(0x3a2f28, [27.30, 19.00, 29.75, 20.50], 6.84);
    for (const [a,b,c,d] of [[27.30,11.20,32.95,11.20], [27.30,11.20,27.30,20.50], [32.95,11.20,32.95,19.00], [29.75,19.00,29.75,20.50]]) {
      RAIL(a, b, c, d, Y['3F']);
    }
    // A bulkhead over the heads of the flights carries the 3F signs.
    WL(27.30, 19.00, 32.95, 19.00, 14.00, Y['4F'] - .3, { mat: WARM, thick: .10, solid: false });
    {
      // A map search for the flights lands at their foot, facing up them.
      const [x, z] = P(30.13, 10.3);
      K.zone({ name: '호텔 연결 에스컬레이터', floor: '1F', sub: '3F 연회장 · 신세계백화점 2층', poly: RECT(...flights),
        y0: 6.93, y1: 9.40, priority: 16, mapArrival: { x, z, y: 7, yaw: yawTo(0, 1) } });
      // Above the half landing the HUD already names the floor the flights arrive at.
      ZN('호텔 연결 에스컬레이터', '3F', '3F 연회장 · 신세계백화점 2층', flights, 9.40, 11.45, 16);
    }
    {
      const [x, z] = P((liftCar[0] + liftCar[2]) / 2, (liftCar[1] + liftCar[3]) / 2);
      // Finished like the tower lift (photo 06): flush bronze doors and a dark shaft drawn here,
      // without the kit's red floor displays and pale caps. The shaft runs out to the store
      // wall and the podium wall, so no slot opens beside it.
      K.elevator({ name: 'JW 메리어트 연결 엘리베이터', x, z, rotY: FACE.W, w: 2.0, d: 2.0, shaft: false, mat: 0x3e342c, doorMat: 0x3e342c,
        floors: [{ label: '1F', y: 7, name: '백화점 연결 갤러리 · 신세계 2층' }, { label: '3F', y: Y['3F'], name: '연회장 프리펑션 · 현관 라운지' }] });
      const top = Y['4F'] - .3, style = { mat: 0x3e342c, capMat: 0x3e342c, thick: .15 }, door = 1.30;
      WL(30.85, .08, 32.95, .08, 7, top, style);
      WL(32.95, .08, 32.95, 2.30, 7, top, style);
      WL(32.95, 2.30, 30.85, 2.30, 7, top, style);
      WL(30.85, 2.30, 30.85, .08, 7, top, { ...style, openings: [7, Y['3F']].map(y => ({ at: 2.30 - door, w: 1.2, y0: y, y1: y + 2.4 })) });
      for (const [y, text] of [[7, '3F 연회장 · 현관 라운지'], [Y['3F'], '신세계백화점 2층 · 불가리']]) {
        SLAB(liftCar, y, { mat: 'jwGreyStone', under: 0x3e342c, thick: .05, edge: false, ceil: false });
        for (const dv of [-0.68, 0.68]) B({ u: 30.75, v: door + dv, y, w: 0.1, d: 0.14, h: 2.32, mat: 0x544739, solid: false });
        B({ u: 30.75, v: door, y: y + 2.2, w: 0.1, d: 1.5, h: 0.14, mat: 0x544739, solid: false });
        B({ u: 30.79, v: 2.12, y: y + 0.95, w: 0.04, d: 0.16, h: 0.36, mat: 0x544739, solid: false });
        for (const dy of [1.04, 1.2]) B({ u: 30.76, v: 2.12, y: y + dy, w: 0.03, d: 0.07, h: 0.07, mat: { tex: 'emit', color: 0xffd890 }, solid: false });
        SG(['엘리베이터', text], { u: 30.73, v: door, y: y + 2.8, w: 1.9, h: .5, f: 'W', bg: '#2b241d', fg: '#e8d6b0' });
      }
    }
    // Flowers by the timber and a few visitors make the hall a hotel arrival, not a stair hall.
    FLOWERS(28.15, 6.6, 7, .8);
    CROWD([29.3, 2.7, 32.4, 10.4], 7, 3, 303);
    // The shorter zone covers the corner, where its centre faces a flat panel.
    // Both indexed arrivals look down the open customer aisle toward the lift.
    for(const [bounds,u,v,y] of [[[21.04,4.54,26.86,6.70],22.84,5.75,7],
                                   [[21.80,6.60,26.86,14.79],24.35,10.7,7]]){
      const [x,z]=P(u,v);
      K.zone({name:'하우스 전용 승강기 연결통로',floor:'1F',sub:'호텔 로비 · 하우스 오브 신세계',
        poly:RECT(...bounds),y0:6.94,y1:10.97,priority:17,mapArrival:{x,z,y,yaw:R+Math.PI}});
    }
    // The passage mouth sign points north to the flights down to the store link.
    SG('신세계백화점 2층 · 불가리',{u:26.09,v:30.5,y:Y['3F']+2.5,w:1.8,h:.32,f:'S',bg:'#49392f',fg:'#fff1d8'});
    SG('↓ 신세계백화점 2층 · 불가리',{u:30.13,v:19.07,y:Y['3F']+2.95,w:2.8,h:.32,f:'S',bg:'#49392f',fg:'#fff1d8'});
    SG('↑ 엘리베이터 · 신세계백화점 2층',{u:30.13,v:19.07,y:Y['3F']+3.4,w:3.4,h:.3,f:'S',bg:'#49392f',fg:'#f2e5c9'});
    SG('객실 엘리베이터 · 8F 체크인 →',{u:30.13,v:18.93,y:Y['3F']+2.95,w:3.0,h:.32,f:'N',bg:'#49392f',fg:'#f2e5c9'});
    // Keep the north doorway opposite the pastry shop; its threshold is 1m higher.
    WL(-15.5,.35,1.99,.35,6,9.38, { mat: WARM, thick: .10, openings: [{ at: 10.5, w: 7, y0: 7, y1: 9.38 }] });
    ZN('호텔 식당층 연결통로', '2F', '호텔 현관 · 승강기', [-15.55,.35,2,3.5], 6,9.4,2);
    SG(['JW MARRIOTT','현관 로비 · 승강기 →'], { u: 23.75, v: 2.93, y: 8.65, w: 1.70, h: .43, f: 'N', bg: '#49392f', fg: '#f2e5c9' });
    SG(['← 3F 연회장','에스컬레이터 · 엘리베이터'], { u: 26.55, v: 2.93, y: 8.65, w: 1.40, h: .43, f: 'N', bg: '#49392f', fg: '#f2e5c9' });
    SG('3F 연회장 · 현관 라운지 ↑', { u: 30.13, v: 11.14, y: 10.18, w: 3.4, h: .3, f: 'N', bg: '#49392f', fg: '#f2e5c9' });
    SG('← 로비 하행 · 승강기', { u: -15.34, v: 2.95, y: 7.65, w: 2.1, h: .3, f: 'E', bg: '#3c332d', fg: '#f2e5c9' });
  }
  // =====================================================================
  // ZONES (one per floor)
  // =====================================================================
  const NM = meta.name;
  const zf = (k, sub, rect) => ZN(NM, k, sub, rect ?? (Y[k] >= Y['8F'] ? TW : FPL), Y[k], NEXT[k]);
  zf('B4', '마르퀴스 스파 & 피트니스 클럽 · 피트니스 · 농구 코트 · 스쿼시 · 85m 조깅트랙', FPB);
  zf('B3', '마르퀴스 스파 & 피트니스 클럽 · 25m 6레인 수영장 · 키즈풀 · 자쿠지 · 스쿠버풀', FPB);
  zf('B2', '마르퀴스 스파 & 피트니스 클럽 · 리셉션 · 스파 트리트먼트 · 라커 · 스파 레스토랑', FPB);
  zf('1F', '호텔 현관 · 컨시어지 · 벨 데스크', [-33.2,4,2,60.4]);
  zf('2F', '플레이버즈(뷔페) · 타마유라(일식) · 파티세리 · 카페 원',[-33.2,-6,2,60.4]);
  zf('3F', '연회장 살롱 1–6 · 프리펑션');
  zf('4F', '웨딩 상담 · 연회 사무실');
  const [foyerX,foyerZ]=P(18,30.2);
  const ballroomFoyerArrival={x:foyerX,z:foyerZ,y:Y['5F'],yaw:yawTo(1,-3.4)};
  // The footprint centre falls on a raised ballroom fixture. Guests enter on the foyer floor.
  K.zone({name:NM,floor:'5F',sub:'그랜드 볼룸 (천고 7m · 버진로드 21m) · 신부 대기실',
    poly:FPL,y0:Y['5F'],y1:NEXT['5F'],priority:0,mapArrival:ballroomFoyerArrival});
  zf('6F', '연회 지원 · 볼룸 상부 (직원 구역)', [UW,0,UE,60.5]);
  zf('7F', 'JW 가든 · 더 마고 그릴 · 모보 바', [UW,0,UE,60.5]);
  zf('8F', '로비 · 프런트 데스크(체크인) · 더 라운지');
  zf('9F', '이그제큐티브 라운지 · 비즈니스 센터');
  zf('10F', '사무실');
  zf('11F', '사무실');
  for (const n of ROOMF) zf(n + 'F', `객실층 · ${n}01–${n}19호`);
  zf('33F', '펜트하우스 (복층)');

  // =====================================================================
  // SPAWNS
  // =====================================================================
  SPAWN('JW 메리어트 1F 목걸이 조형물', -16.02, 48.5, 0, -1, 0);
  SPAWN('JW 메리어트 1F 승강기 홀', -14.7, 40, 0, .15, -1);
  SPAWN('더 라운지 8F · 피아노와 소파', 1.4, 36.9, Y['8F'], -1, -.05);
  SPAWN('더 라운지 8F · 바', -2.1, 16.4, Y['8F'], 0, -1);
  // The fitted east wall opens at u=-15.5, v=18.5. Stand just inside its public doorway.
  SPAWN('플레이버즈 2F · 입구', -16.2, 18.5, Y['2F'], -1, 0, {
    floor:'2F', mapDestination:true, aliases:['Flavors(플레이버즈)', 'JW 메리어트 플레이버즈'], poiIds:[12079262441]
  });
  SPAWN('플레이버즈 2F · 다이닝', -20.6757, 29, Y['2F'], -1, .4);
  SPAWN('그랜드 볼룸 5F · 포이어', 7, 35, Y['5F'], 1, 0);
  SPAWN('이그제큐티브 라운지 9F', 5.5, 22, Y['9F'], .5, -1);
  SPAWN('모보 바 7F · 정원 쪽 카운터', 7.16, 9.42, Y['7F'], 1, .62);
  SPAWN('JW 가든 (7F)', 4, 3.5, Y['7F'], 0, 1);
  SPAWN('마르퀴스 수영장 (B3)', -6, -10, Y.B3, -.4, -1);
  SPAWN('객실 2006 (20F)', -1.3, 34.5, Y['20F'], -1, -.55);

  SPAWN('타마유라 스시 바 (2F)',-8.1,50.08,Y['2F'],-.7,1);
  SPAWN('타마유라 데판야키 (2F)',-9.4,44.50,Y['2F'],-.7,1);
  SPAWN('타마유라 티 바 (2F)',-8.05,44.64,Y['2F'],1,.65);

  // ---------- floors ----------
  // ---------- sub-zones (map search + HUD) ----------

  // shop/restaurant front: axis 'u' = wall along v at u=line, axis 'v' = wall along u at v=line
  const FRONT = (axis, line, s0, s1, y, yc, f, label, o = {}) => {
    const dc = o.door ?? (s0 + s1) / 2, dw = o.dw ?? 2.6, gh = o.gh ?? 3.2;
    const seg = (a, b, y0, y1, opts) => axis === 'u' ? WL(line, a, line, b, y0, y1, opts) : WL(a, line, b, line, y0, y1, opts);
    // 2F restaurant entries: lettering on walnut piers, as at FLAVORS (photo 18).
    if (y === Y['2F']) {
      seg(s0, s1, y, yc, { mat: 'jwWalnut', thick: .2, openings: [{ at: dc - s0, w: dw, y0: y, y1: y + gh }, ...(o.extraOpenings || [])] });
      const off = { E: [.12, 0], W: [-.12, 0], N: [0, -.12], S: [0, .12] }[f];
      let cs = o.signAt ?? (s0 + s1) / 2;
      if (Math.abs(cs - dc) < dw / 2 + 1) cs = dc - dw / 2 - 1.3;
      SG(label, { u: (axis === 'u' ? line : cs) + off[0], v: (axis === 'u' ? cs : line) + off[1], y: y + 2.6, w: 1.8, h: .2, f, bg: null, fg: '#c4a273', font: 'Georgia, serif', bold: false });
      return;
    }
    seg(s0, s1, y, y + gh, { mat: o.glass ?? GL, thick: 0.05, openings: [{ at: dc - s0, w: dw, y0: y, y1: y + gh }] });
    seg(s0, s1, y + gh, yc, { mat: o.fascia ?? 0x2e2925, mat2: o.inner ?? WARM, thick: 0.25 });
    for (let s = s0 + 1.6; s < s1 - 0.2; s += 1.6) if (Math.abs(s - dc) > dw / 2 + 0.15) B(axis === 'u' ? { u: line, v: s, y, w: 0.09, d: 0.09, h: gh, mat: BRONZE, solid: false, skip: ['top', 'bottom'] } : { u: s, v: line, y, w: 0.09, d: 0.09, h: gh, mat: BRONZE, solid: false, skip: ['top', 'bottom'] });
    const off = { E: [0.16, 0], W: [-0.16, 0], N: [0, -0.16], S: [0, 0.16] }[f];
    const cs = o.signAt ?? (s0 + s1) / 2, fh = yc - y - gh;
    SG([label], { u: (axis === 'u' ? line : cs) + off[0], v: (axis === 'u' ? cs : line) + off[1], y: y + gh + fh / 2, w: Math.min((s1 - s0) * 0.75, o.sw ?? 9), h: Math.min(1.15, fh * 0.75), f, bg: o.bg ?? HEX(o.fascia ?? 0x2e2925), fg: o.fg ?? '#f2e6cf', sub: o.sub, subFg: o.subFg });
  };
  // rooms along a wall line with door openings + labels. rooms: [[s0,s1,label]], doorFace = side the doors face
  const ROOMROW = (axis, line, rooms, y, h, f, o = {}) => {
    const s0 = rooms[0][0], s1 = rooms[rooms.length - 1][1];
    const ops = rooms.map(([a, b]) => ({ at: (o.doorAt ? o.doorAt(a, b) : (a + b) / 2) - s0, w: o.dw ?? 1.6, y0: y, y1: y + (o.dh ?? 2.6) }));
    if (axis === 'u') WL(line, s0, line, s1, y, y + h, { mat: o.mat ?? WARM, mat2: o.mat2 ?? o.mat ?? WARM, thick: 0.2, openings: ops });
    else WL(s0, line, s1, line, y, y + h, { mat: o.mat ?? WARM, mat2: o.mat2 ?? o.mat ?? WARM, thick: 0.2, openings: ops });
    const off = { E: [0.12, 0], W: [-0.12, 0], N: [0, -0.12], S: [0, 0.12] }[f];
    for (const [a, b, label] of rooms) {
      const c = o.doorAt ? o.doorAt(a, b) : (a + b) / 2;
      SG([label], { u: (axis === 'u' ? line : c) + off[0], v: (axis === 'u' ? c : line) + off[1], y: y + (o.dh ?? 2.6) + 0.35, w: o.lw ?? 1.6, h: 0.36, f, bg: o.lbg ?? '#3a2f26', fg: o.lfg ?? '#f0e2c4' });
    }
  };
  const PARTS = (axis, at, list, a0, a1, y, h, mat = WARM) => { for (const s of list) axis === 'u' ? WL(s, a0, s, a1, y, y + h, { mat, thick: 0.15 }) : WL(a0, s, a1, s, y, y + h, { mat, thick: 0.15 }); };

  // The Gangnam 2F plan lists all three boutiques at JW Marriott 1F. Their order and
  // dimensions on this shared aisle are schematic. It meets the flat turn beyond the
  // photographed art passage, above the 1F dining ceilings and before the HOS mezzanine.
  DETAIL('1F', [3.65, 3.45, 21.05, 13.85], '호텔 부티크 통로', () => {
    const now = Date.now();
    const agnonaOpen = now >= Date.parse('2026-09-10T00:00:00+09:00') && now < Date.parse('2027-03-01T00:00:00+09:00');
    const fronts = [
      { name: '토즈', label: "TOD’S", fascia: 0x282522, ink: '#ffffff', inner: 0xe8d8bd, accent: 0xad6742, goods: 'bags' },
      { name: '로저 비비에', label: 'Roger Vivier', fascia: 0xe6dfd1, ink: '#a92a51', inner: 0xeacec4, accent: 0xa88756, goods: 'shoes' },
      { name: agnonaOpen ? '아뇨나' : '팝업 행사장', label: agnonaOpen ? 'AGNONA' : 'POP-UP', fascia: 0xb0a596,
        ink: '#332e29', inner: 0xe9e0d2, accent: 0x847664, goods: agnonaOpen ? 'knitwear' : 'event' },
    ];
    const y = 7, soffit = 10.37, left = 3.65, width = 5.8;
    const right = left + width * fronts.length, aisle = 3.45, front = 7.45, back = 13.85;
    const wing = [left, aisle, right, back];
    SLAB(wing, y, { mat: 'jwHoney', under: WARM, thick: .13 });
    HP(WARM, wing, soffit, false);
    K.phys.addCeiling(RECT(...wing), soffit, {});
    ZN('호텔 부티크 통로', '1F', 'JW 메리어트 · 백화점 2층 연결', wing, y - .05, soffit, 16);
    WL(18.15, aisle, right, aisle, 9.7, soffit, { mat: WARM, thick: .12 });
    SG('호텔 부티크', { u: (18.15 + right) / 2, v: aisle - .08, y: 9.98, w: 1.55, h: .29, f: 'N', bg: null, fg: '#483b31' });
    SG('하우스 전용 승강기', { u: right-.08, v: 5.56, y: y+2.66, w: 1.65, h: .25, f: 'W', bg: null, fg: '#493629' });
    WL(left, aisle, left, front, y, soffit, { mat: WARM, thick: .12 });
    WL(right, aisle, right, front, y, soffit, { mat: WARM, thick: .12, openings: [{ at: 2.12, w: 1.88, y0: y, y1: y + 2.4 }] });
    LIGHTS([left, aisle, right, front], soffit, 2.7, .18);
    WL(left, back, right, back, y, soffit, { mat: 'jwTravertine', thick: .15 });
    for (let i = 0; i <= fronts.length; i++) {
      const u = left + i * width;
      WL(u, front, u, back, y, soffit, { mat: WARM, thick: .15 });
    }
    for (const [i, shop] of fronts.entries()) {
      const lo = left + i * width, hi = lo + width, mid = (lo + hi) / 2;
      const bay = [lo + .09, front + .06, hi - .09, back - .08];
      FRONT('v', front, lo, hi, y, soffit, 'N', shop.label, {
        dw: 3.65, gh: 2.75, sw: 3.1, fascia: shop.fascia, inner: shop.inner, fg: shop.ink
      });
      ZN(shop.name, '1F', shop.goods === 'bags' || shop.goods === 'shoes' ? 'JW 메리어트 · 부티크' : 'JW 메리어트 · 팝업', bay, y - .04, soffit, 17);
      HP(shop.goods === 'bags' ? shop.accent : shop.inner, [lo + .55, front + .75, hi - .55, back - 1.25], y + .018);
      LIGHTS(bay, soffit, 2.7, .2, 0xffe5c6);
      if (shop.goods === 'event') continue;
      if (shop.goods === 'knitwear') {
        const v = back - 1;
        for (const u of [lo + .85, hi - .85]) B({ u, v, y, w: .08, h: 1.75, d: .36, mat: shop.accent });
        B({ u: mid, v, y: y + 1.67, w: width - 1.65, h: .06, d: .06, mat: shop.accent, solid: false });
        for (const [j, color] of [0xbcb6a7, 0x7a6d63, 0xd6c8b6, 0x6d6966, 0xb78c73, 0xd3cec4].entries()) {
          B({ u: lo + 1 + j * .75, v, y: y + .5, w: .42, h: 1.14, d: .24, mat: color, solid: false });
        }
      } else {
        for (const shelf of [.8, 1.45]) {
          B({ u: mid, v: back - .52, y: y + shelf, w: width - .8, d: .72, h: .06, mat: shop.accent });
          for (const [j, color] of [0x5b483b, 0xae9472, 0x39312e, 0xa66d62].entries()) {
            const u = lo + .95 + j * 1.3, v = back - .58;
            if (shop.goods === 'bags') {
              B({ u, v, y: y + shelf + .06, w: .42, h: .28, d: .16, mat: color, solid: false });
              ROD([u - .12,y + shelf + .33,v],[u,y + shelf + .46,v],.016,color);
              ROD([u,y + shelf + .46,v],[u + .12,y + shelf + .33,v],.016,color);
            } else {
              B({ u, v, y: y + shelf + .06, w: .18, h: .1, d: .35, mat: color, solid: false });
              B({ u, v: v - .09, y: y + shelf + .16, w: .1, h: .024, d: .065, mat: shop.accent, solid: false });
            }
          }
        }
      }
    }
  }, 10.37);

  registerSalonSix(baseKit,{P,RECT,angle:R,y:Y['3F']});
  registerArrival(baseKit,P,RECT,R);
  registerFlavorsBreakfast(baseKit,P,RECT,R);
  registerExecutiveService(baseKit,P,RECT,R);
  registerExecutiveSeats(baseKit,P,RECT,R);
  registerCoffers(baseKit,P,RECT,R);
  DETAIL('1F', [-33.2, 4, 2, 60.4], '호텔 현관 홀 · 승강기 로비', floor1, 15.77);
  DETAIL('2F', [UW, -6, 2, 60.9], '플레이버즈 · 파티세리 · 타마유라', floor2);
  floor3(); floor4();
  // The ballroom's double-height event space is visible from the sixth floor.
  // Its broad bounds also cover the 7F pavilion, where the opaque roof slab
  // under the bar, its garden entrance, the cellar and the foyer blocks it.
  const ballroomVisible=(x,height,z)=>{
    if(height<Y['7F'])return true;
    const dx=x-C0[0],dz=z-C0[1];
    const u=dx*EV[0]+dz*EV[1],v=dx*SV[0]+dz*SV[1];
    return !inR(u,v,[-7.92,1,15.90,22]) && !inR(u,v,[-7.92,22,8.95,40]);
  };
  DETAIL('5F', [UW, -60.7, UE, 60.9], '그랜드 볼룸 · 포이어', floor5, 28.4,ballroomVisible);
  floor6(); floor7();
  DETAIL('8F', TW, '더 라운지 · 프런트', floor8);
  floors9to11(); roomFloors(); floor33(); basements(); exterior();

  // =====================================================================
  // 1F — 현관 로비 + 센트럴시티/신세계 연결 아케이드
  // =====================================================================
  function floor1() {
    const y = 0, yc = NEXT['1F'] - 0.3;
    setFit(-29.7,.95);
    // Round 20 sweet/L2,L12 and ccm/L1: the former north food court,
    // loading rooms, poster walls and full-width connecting arcade were invented.
    // centralcity now constructs the hall/1M arcade and the HOS upper floor.
    // ---- ground entrance hall, photos 05/11/12/14/15 ----
    // The lower hall opens through 2F. Its central well continues through the back of the modelled 3F salon.
    HP('jwHoney', [-3.7, 4, 33, 60.4], .009, true, [[21.4, 29.5, 29.8, 41.8], [8.8, 24.2, 15.9, 39.5]]);
    HP('jwWalnut', [-3.7, 4, 33, 60.4], 5.66, false, [HALL, [8.8, 24.2, 15.9, 39.5], [21.4, 29.5, 29.8, 41.8]]);
    fit=ID;
    for(const [u,v,U,V,h] of ceilingZones)HP(0x483328,[u,v,U,V],h+.205,false);
    const [a,b,c,e]=upperWell;
    for(const [u,v,U,V] of [[a,b,c,b],[c,b,c,e],[c,e,a,e],[a,e,a,b]]){
      WL(u,v,U,V,11.22,15.57,{mat:'jwWalnut',thick:.105});
      WL(u,v,U,V,13.03,13.22,{mat:0x392d26,thick:.15,solid:false});
      WL(u,v,U,V,13.08,13.11,{mat:{tex:'emit',color:0xdca575},thick:.157,solid:false});
    }
    for(const v of [42.04,54.96])WL(-31.56,v,-14.06,v,8.07,11.37,{mat:'jwWalnut',thick:.08});
    for(const u of [-31.55,-14.07])WL(u,42.05,u,54.95,8.07,11.37,{mat:'jwWalnut',thick:.08});
    setFit(-29.7,.95);
    // Upper galleries: inset glazing, walnut blades, continuous warm wash under the screen.
    for (const v of [42.08, 54.92]) {
      WL(-1.9, v, 16.4, v, 6, 8.15, { mat: GL, thick: .045 });
      SLATS('v', v, -1.85, 16.35, 3.45, 4.5, .16, { w: .05, d: .12 });
      B({ u: 7.25, v, y: 3.39, w: 18.2, d: .1, h: .055, mat: { tex: 'emit', color: 0xe8ae65 }, solid: false });
    }
    // Rear elevation is layered, with a lit slatted middle gallery and a recessed glazed upper tier.
    WL(-1.92, 42, -1.92, 55, 0, 3.3, { mat: 'jwWalnut', thick: .1 });
    B({ u: -1.88, v: 48.5, y: 3.3, w: .38, d: 13, h: .45, mat: 0x241c17, solid: false });
    B({ u: -1.67, v: 48.5, y: 3.3, w: .04, d: 12.7, h: .04, mat: { tex: 'emit', color: 0xe8ae65 }, solid: false });
    WL(-2.02, 42.1, -2.02, 54.9, 3.75, 5.6, { mat: { tex: 'emit', color: 0x87572f }, thick: .025, solid: false });
    SLATS('u', -1.8, 42.15, 54.85, 3.75, 1.85, .12, { w: .04, d: .12 });
    B({ u: -1.88, v: 48.5, y: 5.6, w: .32, d: 13, h: .4, mat: 0x241c17, solid: false });
    B({ u: -1.69, v: 48.5, y: 5.6, w: .04, d: 12.7, h: .05, mat: { tex: 'emit', color: 0xe8ae65 }, solid: false });
    WL(-1.92, 42.1, -1.92, 54.9, 6, 8.15, { mat: GL, thick: .045, solid: false });
    WL(-3.65, 42.1, -3.65, 54.9, 6, 8.15, { mat: 'jwWalnut', thick: .08, solid: false });
    HP(0x3b2c22, [-3.65, 42.1, -1.98, 54.9], 6.02);
    HP(0x30241d, [-3.65, 42.1, -1.98, 54.9], 8.14, false);
    for (let v = 42.2; v < 54.9; v += 1.6) B({ u: -1.88, v, y: 6, w: .05, d: .035, h: 2.15, mat: 0x302824, solid: false });
    B({ u: -3.45, v: 48.5, y: 7.98, w: .08, d: 12.6, h: .035, mat: { tex: 'emit', color: 0xd98a4a }, solid: false });
    // 05: an amber walnut screen conceals the entrance-side slab edge and upper white ceiling.
    WL(16.45, 42, 16.45, 55, 5.6, 8.15, { mat: 'jwWalnut', thick: .08, solid: false });
    WL(16.4, 42.2, 16.4, 54.8, 3.6, 8.1, { mat: { tex: 'emit', color: 0xd98a4a }, thick: .025, solid: false });
    SLATS('u', 16.3, 42.2, 54.8, 3.6, 4.5, .15, { w: .05, d: .12 });
    B({ u: 16.27, v: 48.5, y: 5.48, w: .3, d: 13, h: .45, mat: 0x241c17, solid: false });
    B({ u: 16.3, v: 48.5, y: 3.3, w: .35, d: 13, h: .3, mat: 0x241c17, solid: false });
    for (const v of [45.6, 51.4]) {
      CY(.6, v, 0, .5, 3.4, 'jwWalnut', { seg: 24, structural: true });
      B({ u: .6, v, y: 3.4, w: 1.1, d: 1.15, h: .28, mat: 0x241c17, solid: false });
    }
    // A glazed bronze screen with pale layered timber in the lower rear wall (12/14).
    for (let v = 42.7; v < 54.7; v += .62) {
      B({ u: -1.65, v, y: .15, w: .09, d: .33, h: 3.05, mat: [0xb5a18b, 0xc9b9a5, 0x9c846c][Math.round(v * 10) % 3], solid: false });
      B({ u: -1.35, v, y: 0, w: .05, d: .04, h: 3.35, mat: 0x302824, solid: false });
    }
    WL(-1.3, 42.2, -1.3, 54.8, .12, 3.3, { mat: { tex: 'glass', color: 0xc2bba9 }, thick: .03, solid: false });
    for (const yy of [.12, 1.65, 3.3]) B({ u: -1.26, v: 48.5, y: yy, w: .07, d: 12.6, h: .045, mat: 0x302824, solid: false });
    for (const v of [43.2, 45.6, 48, 50.4, 53.6]) B({ u: -1.15, v, y: .12, w: .06, d: .14, h: .06, mat: { tex: 'emit', color: 0xedc58d }, solid: false });
    for (const v of [44.7, 52.3]) B({ u: 3.1, v, y: 0, w: .6, d: 2.4, h: .45, mat: 0xb9b3a6 });
    LIGHTS([-1.4, 42.6, 16.5, 55], 11.14, 3.6, .16, 0xf3d3a1,(u,v)=>inR(-29.7+u*.95,v,upperWell,.10));
    // Low vestibule and concierge remain under the unchanged facade/entrance canopy.
    for (const [u, label] of [[25.8, '컨시어지'], [19.8, '벨 데스크']]) {
      B({ u, v: 57.7, y: 0, w: 3.6, d: .9, h: .98, mat: 'jwWalnut', top: 'jwDarkMarble' });
      SG(label, { u, v: 57.22, y: .73, w: .85, h: .17, f: 'N', bg: null, fg: '#dfcfab' });
    }
    MAN(25.8, 58.7, 0, { shirt: 0x292623 });
    CHAIR(13.8, 52.8, 0, 'W', 0x93836d); MAN(13.8, 52.8, 0, { sit: true, shirt: 0x34302a, rotY: FACE.W });
    // Preserve the 1F/2F escalator and its open landing.
    setFit(-24.4);
    ESCL(22.6, 40.4, 22.6, 30, 0, 6, 'up'); ESCL(24.2, 40.4, 24.2, 30, 0, 6, 'down');
    B({ u: 27.8, v: 35.65, y: 0, w: 3.5, d: 9.8, h: .6, mat: 'jwTravertine', structural: true });
    // 06/07: warm staggered travertine, three flush bronze portals and one aubergine directory panel.
    setFit(-21);
    COVE([4.2, 24.2, 8.68, 39.6], 3.5);
    WL(4.2, 25, 4.2, 38.7, 0, 3.5, { mat: 'jwTravertine', thick: .12 });
    for (let row = 0; row < 6; row++) {
      const yy = row * .6;
      B({ u: 4.263, v: 31.85, y: yy, w: .004, d: 13.7, h: .006, mat: 0xbca080, solid: false });
      for (let v = 25 + (row % 2) * .6; v < 38.7; v += 1.2) B({ u: 4.264, v, y: yy, w: .004, d: .006, h: Math.min(.6, 3.5 - yy), mat: 0xbca080, solid: false });
    }
    for (const [v0, v1] of [[24.2, 26.5], [28.3, 30.9], [33.15, 39.5]]) B({ u: 8.66, v: (v0 + v1) / 2, y: 0, w: .12, d: v1 - v0, h: 3.5, mat: 'jwTravertine', solid: false });
    for (const v of [32, 34.9]) {
      for (const dv of [-.69, .69]) B({ u: 8.54, v: v + dv, y: 0, w: .06, d: .08, h: 2.42, mat: 0x544739, solid: false });
      B({ u: 8.54, v, y: 2.36, w: .06, d: 1.45, h: .09, mat: 0x544739, solid: false });
      if (v !== 32) {
        B({ u: 8.52, v, y: 0, w: .035, d: 1.27, h: 2.35, mat: 0x3e342c, solid: false });
        B({ u: 8.49, v, y: 0, w: .012, d: .018, h: 2.35, mat: 0x241f1b, solid: false });
      }
      SG('L', { u: 8.48, v, y: 2.69, w: .22, h: .25, f: 'W', bg: null, fg: '#4a3e32' });
      B({ u: 8.49, v: v + .91, y: .97, w: .04, d: .12, h: .3, mat: 0x514234, solid: false });
    }
    // The third photographed portal turns onto a short return, leaving a 2.5 m passage at west.
    WL(6.95, 39.35, 8.72, 39.35, 0, 3.5, { mat: 'jwTravertine', thick: .16 });
    B({ u: 7.82, v: 39.245, y: 0, w: 1.22, d: .035, h: 2.35, mat: 0x3e342c, solid: false });
    B({ u: 7.82, v: 39.219, y: 0, w: .015, d: .01, h: 2.35, mat: 0x241f1b, solid: false });
    for (const u of [7.16, 8.48]) B({ u, v: 39.22, y: 0, w: .07, d: .055, h: 2.42, mat: 0x544739, solid: false });
    B({ u: 7.82, v: 39.22, y: 2.36, w: 1.4, d: .055, h: .08, mat: 0x544739, solid: false });
    SG('L', { u: 7.82, v: 39.21, y: 2.69, w: .22, h: .25, f: 'N', bg: null, fg: '#4a3e32' });
    SG('▲ 8', { u: 8.48, v: 32, y: 2.55, w: .31, h: .1, f: 'W', bg: '#211f1b', fg: '#b8d5cf' });
    B({ u: 4.29, v: 36.3, y: .64, w: .045, d: .72, h: 1.72, mat: 0x594250, solid: false });
    SG('JW MARRIOTT', { u: 4.32, v: 36.3, y: 2.245, w: .43, h: .065, f: 'E', bg: null, fg: '#e4d9df', font: 'Georgia, serif', pxPerM: 700 });
    const directory = [
      ['33', '펜트하우스', '프레지덴셜 펜트하우스'], ['32', '앰배서더 펜트하우스', '객실'], ['12', '객실', '12–31층'],
      ['9', '이그제큐티브 라운지', '비즈니스 센터'], ['8', '리셉션 · 컨시어지', 'THE LOUNGE'], ['7', '더 마고 그릴 · 모보 바', 'JW 가든'],
      ['5', '그랜드 볼룸', '웨딩 센터'], ['3', '살롱 1–6', '연회장'], ['2', 'FLAVORS · TAMAYURA', '플레이버즈 · 파티세리 · 타마유라'],
      ['L', '현관 · 벨 데스크', '신세계백화점 연결'], ['B2', '마르퀴스 피트니스 클럽', '스파 · 주차장'], ['B3', '주차장', '호텔 주차장'],
    ];
    for (const [i, [floor, facility, detail]] of directory.entries()) {
      const yy = 2.1 - i * .12;
      SG(floor, { u: 4.32, v: 36.58, y: yy, w: .1, h: .058, f: 'E', bg: null, fg: '#e4d9df', bold: true, pxPerM: 700 });
      SG(facility, { u: 4.32, v: 36.22, y: yy + .012, w: .55, h: .045, f: 'E', bg: null, fg: '#e4d9df', bold: false, align: 'left', pxPerM: 700 });
      SG(detail, { u: 4.32, v: 36.22, y: yy - .036, w: .55, h: .032, f: 'E', bg: null, fg: '#cfbdc7', bold: false, align: 'left', pxPerM: 700 });
      B({ u: 4.318, v: 36.3, y: yy - .068, w: .006, d: .6, h: .004, mat: 0x8a7380, solid: false });
    }
    // 08: small bronze button plates inside the functional lift; its opening stays clear.
    B({ u: 10.0, v: 30.99, y: .88, w: 1.12, d: .035, h: 1.25, mat: 0x3e342c, solid: false });
    for (const [i, label] of ['12 객실', '11 사무실', '10 사무실', '9 라운지', '8 리셉션', '7 레스토랑', '6 사무실', '5 그랜드 볼룸', '3 살롱', '2 플레이버즈', 'L 현관', 'B2 마르퀴스'].entries()) {
      const u = i % 2 ? 9.73 : 10.27, yy = 1.94 - Math.floor(i / 2) * .16;
      B({ u, v: 31.018, y: yy - .055, w: .47, d: .008, h: .11, mat: i === 7 ? 0xe5ece2 : 0x99886c, solid: false });
      SG(label, { u, v: 31.031, y: yy, w: .44, h: .089, f: 'S', bg: '#3e342c', fg: '#ece5d3', bold: false, pxPerM: 600 });
      B({ u: u + .19, v: 31.05, y: yy - .015, w: .026, d: .012, h: .03, mat: i === 7 ? 0xe8f3ec : 0xb39d78, solid: false });
    }
    SG('◀ ▶     ▶ ◀', { u: 10, v: 31.03, y: .94, w: .66, h: .095, f: 'S', bg: '#3e342c', fg: '#ece5d3' });
    setFit(-29.7,.95);
    // 13: enclosed 3.9 m hotel passage, bronze display glazing over small walnut relief blocks.
    WL(-1.17, 5, -1.17, 24, 0, 3.5, { mat: 'jwWalnut', thick: .08 });
    WL(3, 5, 3, 24, 0, 3.5, { mat: 'jwTravertine', thick: .12 });
    for (let v0 = 5; v0 < 24; v0 += 1.6) {
      const v1 = Math.min(v0 + 1.6, 24);
      for (let vv = v0 + .2; vv < v1 - .1; vv += .3) for (let yy = .15, row = 0; yy < 3.3; yy += .6, row++) B({ u: -1.11 + (row % 2) * .015, v: vv, y: yy, w: .045, d: .28, h: .57, mat: 'jwWalnut', solid: false, skip: ['w', 'top', 'bottom'] });
      WL(-1, v0 + .03, -1, v1 - .03, .05, 3.44, { mat: { tex: 'glass', color: 0xb5a38b }, thick: .025, solid: false });
      B({ u: -.97, v: v0, y: 0, w: .06, d: .06, h: 3.5, mat: 0x2a2420, solid: false });
      for (const yy of [.025, 1.72, 3.44]) B({ u: -.97, v: (v0 + v1) / 2, y: yy, w: .06, d: v1 - v0, h: .06, mat: 0x2a2420, solid: false });
      for (const dv of [.45, 1.15]) if (v0 + dv < v1) B({ u: -.95, v: v0 + dv, y: .05, w: .1, d: .04, h: .04, mat: { tex: 'emit', color: 0xe6be7d }, solid: false });
    }
    B({ u: -.97, v: 24, y: 0, w: .06, d: .06, h: 3.5, mat: 0x2a2420, solid: false });
    HP('jwCorridorStone', [-.96, 5, 2.94, 24], .018);
    HP('jwWalnut', [-1.05, 5, 3.06, 24], 3.4, false);
    B({ u: 1, v: 14.5, y: 3.36, w: .05, d: 18.6, h: .025, mat: { tex: 'emit', color: 0xefcb91 }, solid: false });
    // 13: broad walnut blades on the opposite side, cream soffit and recessed light apertures.
    for (const [a, b] of [[7.5, 11.4], [16, 20.8]]) {
      for (let v = a; v < b; v += .38) B({ u: 2.76, v, y, w: .3, d: .15, h: 3.35, mat: 'jwWalnut', solid: false });
      B({ u: 2.78, v: (a + b) / 2, y: 1.63, w: .31, d: b - a, h: .045, mat: 0x4b3427, solid: false });
    }
    HP(0xe9e1d3, [1.5, 7, 2.95, 22.6], 3.33, false);
    for (let v = 6; v < 24; v += 2.4) {
      CY(.55, v, 3.365, .045, .015, 0x28221c, { seg: 10, solid: false });
      CY(.55, v, 3.359, .018, .009, { tex: 'emit', color: 0xf0cb92 }, { seg: 8, solid: false });
    }
    WL(-1.1, 5, 3.05, 5, 0, 3.5, { mat: 'jwTravertine', thick: .12 });
    B({ u: 1, v: 5.075, y: 1.25, w: .8, d: .04, h: .85, mat: 0x2a2420, solid: false });
    B({ u: 1, v: 5.101, y: 1.32, w: .66, d: .016, h: .71, mat: 0xc4aa85, solid: false });
    B({ u: .88, v: 5.113, y: 1.42, w: .08, d: .006, h: .47, mat: 0x715a45, solid: false });
    LIGHTS([17, 42, 32, 60], 5.64, 4.2, .14, 0xefcb91);
    setFit(-21);
    SG(['체크인 · 더 라운지 8층', '3층에서 상층 엘리베이터로 환승'], { u: 4.25, v: 40.2, y: 1.5, w: 1.35, h: .37, f: 'S', bg: '#594250', fg: '#ece2db' });
    setFit(-29.7,.95);
    SUBZ('목걸이 조형물 · 현관 홀', '1F', '장미셸 오토니엘 · 아이보리 더블 네크리스', HALL, 15.76);
    setFit(-21);
    SUBZ('엘리베이터 홀', '1F', '트래버틴 벽 · 층별 안내', [4.2, 24.2, 8.8, 39.6]);
    setFit(-29.7,.95);
    SUBZ('컨시어지 · 벨 데스크', '1F', '짐 보관 · 안내', [17, 55.2, 30, 60.4]);
    SUBZ('호텔 현관 로비', '1F', '리셉션은 8층', [-3.7, 4, 33, 60.4]);
    fit=ID;

  }

  // =====================================================================
  // 2F — 플레이버즈 · 타마유라 · 파티세리 · 카페 원 · 신세계 연결
  // =====================================================================
  function floor2() {
    const y = Y['2F'], yc = NEXT['2F'] - 0.3;
    // The restaurant doorway and its opaque front wall are at v=43. Project each entire
    // neighbouring room onto that opening, conservatively retaining anything visible through it.
    function diningRoom(name,rect,build){
      const [left,front,right,back]=rect;
      const visible=(wx,eye,wz)=>{
        if(eye<y||eye>yc)return true;
        const dx=wx-C0[0],dz=wz-C0[1],u=dx*EV[0]+dz*EV[1],v=dx*SV[0]+dz*SV[1];
        if(u< -13.86||u> -3.60||v<43.15||v>55.4)return true;
        const t0=(v-43)/(v-front),t1=(v-43)/(v-back);
        const lo=Math.min(u+(left-u)*t0,u+(left-u)*t1);
        const hi=Math.max(u+(right-u)*t0,u+(right-u)*t1);
        return hi>=-11.70&&lo<=-9.30;
      };
      DETAIL('2F',rect,name,build,NEXT['2F'],visible);
    }
    diningRoom('카페 원 · 카운터와 좌석',[-33.2,-.2,-16.8,12.2],()=>{
      // The north section is the Central City double-height hall below.
      // Its 1M bridge is at y=3.6, built by centralcity, not this former y=6 link.
      // 카페 원: west north bay, retaining every furnishing.
      setFit(-11.88,.64,4,2/3);
      FRONT('u', -8, -6, 12, y, yc, 'E', 'CAFÉ ONE', { sub: '카페 원', fascia: 0x3b2c22, fg: '#efe2c4' });
      WL(-33.1, -6, -8, -6, y, yc, { mat: WARM });
      HP({ tex: 'wood', color: 0xc8a477 }, [-33, -6, -8, 12], y + 0.01);
      B({ u: -30.8, v: 3, y, w: 1.2, d: 10, h: 1.05, mat: 0x3b2c22, top: 0xefe6d8 });
      for (let v = -1; v <= 7; v += 2) B({ u: -30.6, v, y: y + 1.05, w: 0.7, d: 1.6, h: 0.45, mat: GL, solid: false });
      for (let u = -26; u <= -11; u += 3.5) for (let v = -3.5; v <= 9.5; v += 3.2) TABLE(u, v, y, { r: 0.42, chairs: 2, chair: 0xd8cbb5 });
      CROWD([-27, -4, -10, 10], y, 6, 201);
      SUBZ('카페 원', '2F', '카페 · 델리', [-33, -6, -8, 12]);
    });
    diningRoom('플레이버즈 · 뷔페와 다이닝',[-33.3,11.7,-14.25,41.95],()=>{
      // Keep the inferred western boundary fixed and make a narrow public aisle
      // between Flavors and the Patisserie. Their real widths are not surveyed.
      setFit(-17.391891892,17.5/37);
      // 플레이버즈: photos 17–20. The unobserved southern extension is screened off.
      WL(-33.1, 12, 4, 12, y, yc, { mat: 'jwWalnut' });
      WL(4, 12, 4, 41.7, y, yc, { mat: 'jwWalnut', thick: .2, openings: [{ at: 6.5, w: 3.4, y0: y, y1: y + 3.45 }, {at:20,w:3.2,y0:y,y1:y+3.45}] });
      WL(-33, 41.7, 4, 41.7, y, yc, { mat: 'jwWalnut', thick: .12 });
      HP({ tex: 'jwTerrazzo', color: 0x77746d, gloss: .3 }, [-33, 12, 4, 60.4], y + .012, true, [[-2, 42, 4, 55]]);
      // Photo 20 alternates flecked terrazzo aisles with smooth, darker seating bays.
      for (const rect of [[-19.4, 27.3, -12.2, 34.4], [-11.6, 27.3, -4.2, 34.4], [-19.4, 36.3, -4.2, 41.2]]) HP({ tex: 'jwGreyStone', color: 0x77736b, gloss: .3 }, rect, y + .016);
      // 18: medium walnut pier, concealed top wash, celadon vase and dried flowers.
      B({ u: 4.115, v: 14.6, y, w: .025, d: 2.7, h: yc - y - .04, mat: 'jwWalnutLight', solid: false });
      SG('F L A V O R S', { u: 4.16, v: 14.6, y: y + 2.72, w: 1.4, h: .24, f: 'E', bg: null, fg: '#d4b078', bold: false, font: 'Georgia, serif', pxPerM: 260 });
      B({ u: 4.24, v: 14.6, y: yc - .08, w: .3, d: 2.85, h: .12, mat: 0x2a221c, solid: false });
      B({ u: 4.15, v: 14.6, y: yc - .1, w: .06, d: 2.7, h: .025, mat: { tex: 'emit', color: 0xe3af6d }, solid: false });
      CONE(5.25, 14.6, y, .45, .15, .745, { tex: 'jwWalnut', gloss: .5 }, { seg: 28 });
      CY(5.25, 14.6, y + .745, .65, .055, { tex: 'jwWalnut', gloss: .5 }, { seg: 32, solid: false });
      const [vaseX, vaseZ] = P(5.25, 14.6);
      DK.dome({ x: vaseX, y: y + 1.05, z: vaseZ, rx: .25, ry: .28, rz: .25, hemi: false, mat: { color: 0xdcd9c6, gloss: .3 }, seg: 28, rings: 12 });
      CY(5.25, 14.6, y + 1.23, .14, .08, { color: 0xdcd9c6, gloss: .3 }, { seg: 24, solid: false });
      FLOWER(5.25, 14.6, y + .97, 1.1, [0x923323, 0xba4d2e, 0x64704d, 0xb78851, 0xc5b28c], { vase: false, stems: 104, dried: true });
      // 17: cream acoustic ceiling, warm perimeter wash and staggered brass tubes.
      // Its photographed double height remains compressed into the retained 5.2 m floor stack.
      COVE([-32.7, 12.2, 3.8, 26.2], yc - .03, 0xe6dfce);
      CY(-11.5, 20.7, y, .58, yc - y - .02, { tex: 'jwWalnut', color: 0x796c65, gloss: .5 }, { seg: 48, structural: true });
      for (const h of [.1, 2.1, 4.15]) CY(-11.5, 20.7, y + h, .583, .014, 0x30261e, { seg: 36, solid: false });
      SLATS('v', 12.16, -32.7, 3.7, y, yc - y, .10, { w: .035, d: .05 });
      for (let i = 0; i < 48; i++) {
        const u = -18.2 + (i % 8) * .48, v = 17 + Math.floor(i / 8) * .62;
        const h = 1.1 + ((i * 7) % 13) * .13, bot = y + 2.25 + ((i * 3) % 9) * .105;
        const tubeH = Math.min(h, yc - .11 - bot);
        CY(u, v, bot + tubeH, .008, yc - .04 - bot - tubeH, 0x4c4237, { seg: 4, solid: false });
        CY(u, v, bot, .035, tubeH, { color: i % 3 ? 0xb18b52 : 0xd0ad70, gloss: .5 }, { seg: 12, solid: false });
        CY(u, v, bot - .012, .035, .018, { tex: 'emit', color: 0xf8ddb2 }, { seg: 8, solid: false });
      }
      // 19: veined grey marble blocks and a bright, glazed dessert case.
      HP(0x30241d, [-32.8, 26.4, -21, 41.5], yc - .18, false);
      for (let v = 26.5; v < 41.5; v += .3) B({ u: -27, v, y: yc - .38, w: 11.5, d: .08, h: .2, mat: { tex: 'jwWalnut', color: 0xa29182, gloss: .3 }, solid: false });
      // The counter room has horizontal baffles, circular spots, and an illuminated rear screen.
      LIGHTS([-32, 27, -21.8, 40.8], yc - .4, 2.7, .09, 0xffd6a0);
      for (const v of [28.2, 30.9, 33.6, 36.3, 39]) B({ u: -32.9, v, y: y + .18, w: .025, d: 1.2, h: 3.7, mat: { tex: 'emit', color: 0xa58b68 }, solid: false });
      SLATS('u', -32.85, 12.5, 41.5, y, yc - y, .10, { w: .035, d: .05 });
      FLOWER(-29.3, 33.65, y + 1.05, 1.25, [0xb64b24, 0xd47c38, 0xc7ad72, 0x75804a], { stems: 90, dried: true });
      B({ u: -29.3, v: 33.65, y, w: 1.5, d: 1.4, h: 1.05, mat: { tex: 'jwDarkMarble', gloss: .5 } });
      B({ u: -21.5, v: 33, y, w: 1, d: 8, h: .95, mat: { tex: 'jwDarkMarble', gloss: .5 } });
      HP({ tex: 'emit', color: 0xf4efe6 }, [-21.94, 29.06, -21.06, 36.94], y + .96);
      B({ u: -21.5, v: 33, y: y + .96, w: 1, d: 8, h: .35, mat: { tex: 'glass', color: 0xdde2db }, solid: false });
      for (const v of [29, 31, 33, 35, 37]) B({ u: -21.5, v, y: y + .96, w: 1.02, d: .035, h: .35, mat: 0xb9b9ad, solid: false });
      for (let j = 0; j < 12; j++) CY(-21.5, 29.35 + j * .66, y + .98, .16, .13, j % 3 ? 0xf2e6d6 : 0x6b3b2a, { seg: 10, solid: false });
      // 20: full-height slender screens, three lit coffers and close-set upholstered booths.
      HP(0xdbd5c6, [-20.4, 26.4, 3.7, 41.6], yc - .02, false);
      for (const rect of [[-19, 27, -12, 34], [-11, 27, -4, 34], [-19, 35, -4, 41]]) COVE(rect, yc - .06, 0xe9dfc9);
      SLATS('u', -20.5, 27.2, 33.4, y, yc - y, .10, { w: .035, d: .05 });
      SLATS('v', 35.8, -18.8, -12, y, yc - y, .10, { w: .035, d: .05 });
      SLATS('v', 35.8, -7.7, -.2, y, yc - y, .10, { w: .035, d: .05 });
      // 20: curved tan backs, upholstered arms, four separate legs and a dark plinth below booths.
      const diningChair = (u, v, du, dv) => {
        const cu = u + du * .88, cv = v + dv * .88, su = -dv, sv = du;
        CY(cu, cv, y + .39, .29, .12, 0xb9aa8d, { seg: 14, solid: false });
        for (let i = 0; i < 9; i++) {
          const a = -.2 + i * (Math.PI + .4) / 9, b = -.2 + (i + 1) * (Math.PI + .4) / 9;
          const at = t => [cu + su * Math.cos(t) * .32 + du * Math.sin(t) * .28, cv + sv * Math.cos(t) * .32 + dv * Math.sin(t) * .28];
          WL(...at(a), ...at(b), y + .46, y + .72 + Math.sin((a + b) / 2) * .22, { mat: 0xb4a186, capMat: 0xc7b69b, thick: .065, solid: false });
        }
        for (const a of [-.2, .2]) for (const b of [-.19, .19]) B({ u: cu + su * a + du * b, v: cv + sv * a + dv * b, y, w: .033, d: .033, h: .4, mat: 0x292522, solid: false });
      };
      const diningSet = (u, v, booth = false) => {
        ROUND(u, v, y, .51, .74, 'jwDarkMarble');
        if (booth) {
          HP(0x514b42, [u - 1.16, v - .5, u + 1.16, v + 1.2], y + .019);
          // A seven-segment curved U, open to the north, with a continuous low seat.
          for (let i = 0; i < 7; i++) {
            const a = -Math.PI * .08 + i * Math.PI * 1.16 / 6, cu = u + Math.cos(a) * .91, cv = v + Math.sin(a) * .91;
            B({ u: cu, v: cv, y, w: .49, d: .25, h: 1.1, r: -a - Math.PI / 2, mat: 0xb4a186, solid: false });
            B({ u: u + Math.cos(a) * .71, v: v + Math.sin(a) * .71, y: y + .32, w: .49, d: .5, h: .16, r: -a - Math.PI / 2, mat: 0xc4b297, solid: false });
          }
          diningChair(u, v, 0, -1);
        } else for (const [du, dv] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) diningChair(u, v, du, dv);
        for (const [du, dv] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) PLACESETTING(u, v, y + .742, du, dv);
        B({ u, v, y: y + .76, w: .09, d: .035, h: .18, mat: 0x493429, solid: false });
        SG('메뉴', { u, v: v + .025, y: y + .87, w: .07, h: .07, f: 'S', bg: '#e5d8bc', fg: '#544135', bold: false, pxPerM: 500 });
        for (const du of [-.1, .1]) CY(u + du, v, y + .745, .022, .065, du < 0 ? 0x33302a : 0xe3ded1, { seg: 8, solid: false });
      };
      let seatIndex = 0;
      for (let u = -18.8; u < 3; u += 2.6) for (const v of [28.4, 31, 33.6, 37.3, 39.9]) {
        if ((u > 1 && v < 33.4) || Math.hypot(u + 18, v - 33) < 1.55 || Math.hypot(u + 1, v - 27.5) < 1.55 || Math.hypot(u + 9, v - 29) < 1.55) continue;
        diningSet(u, v, seatIndex++ % 3 === 0);
      }
      for (let u = -30.8; u <= -9.1; u += 2.4) for (let v = 14; v < 25; v += 2.4) {
        if (Math.abs(u + 21.2) < .2 || Math.hypot(u + 11.5, v - 20.7) < 1.7 || Math.hypot(u + 8, v - 24) < 1.55) continue;
        diningSet(u, v);
      }
      // Tall wine cabinet against the east wall, with five backlit shelves behind glass.
      B({ u: 3.5, v: 30, y, w: .5, d: 6, h: 2.4, mat: 'jwWalnut' });
      B({ u: 3.23, v: 30, y: y + .1, w: .02, d: 5.8, h: 2.2, mat: 0x26221c, solid: false });
      for (let row = 0; row < 5; row++) {
        B({ u: 3.1, v: 30, y: y + .25 + row * .43, w: .28, d: 5.8, h: .035, mat: { tex: 'emit', color: 0xdcc49a }, solid: false });
        for (let j = 0; j < 20; j++) {
          B({ u: 3.1, v: 27.25 + j * .285, y: y + .29 + row * .43, w: .09, d: .1, h: .23, mat: j % 3 ? 0x33402a : 0x542e28, solid: false });
          B({ u: 3.1, v: 27.25 + j * .285, y: y + .52 + row * .43, w: .04, d: .04, h: .07, mat: 0xb29862, solid: false });
        }
      }
      WL(2.94, 27, 2.94, 33, y + .1, y + 2.4, { mat: GL, thick: .025, solid: false });
      // Stemware rack beside the buffet, seen through the slender walnut screen in photo 20.
      B({ u: -19.8, v: 39.3, y, w: .6, d: 3.8, h: 1.02, mat: 'jwWalnut', top: 'jwDarkMarble' });
      for (let row = 0; row < 3; row++) {
        B({ u: -19.8, v: 39.3, y: y + 1.08 + row * .46, w: .58, d: 3.8, h: .03, mat: 0xbab8a9, solid: false });
        for (let i = 0; i < 16; i++) {
          const v = 37.55 + i * .23, yy = y + 1.13 + row * .46;
          CY(-19.8, v, yy, .042, .012, 0xc7c4b7, { seg: 8, solid: false });
          CY(-19.8, v, yy + .012, .006, .09, 0xc7c4b7, { seg: 6, solid: false });
          CONE(-19.8, v, yy + .1, .025, .055, .09, { tex: 'glass', color: 0xe2e0d3 }, { seg: 10 });
        }
      }
      LIGHTS([-32, 13, 3.6, 25], yc - .06, 2.6, .08, 0xf0c98e);
      LIGHTS([-20, 27, 3.6, 41], yc - .12, 3.2, .08, 0xf0c98e);
      MAN(-16, 40.1, y, { sit: true, shirt: 0xddd4c7 }); MAN(-31.18, 38.02, y, { shirt: 0xe5e0d5, rotY: FACE.E });
      // The hall void is kept out of all restaurant/landing surfaces and bounded at 2F.
      SUBZ('플레이버즈', '2F', '뷔페 · 황동 펜던트 · 대리석 카운터', [-33, 12, 4, 41.7]);
      SUBZ('플레이버즈 다이닝', '2F', '월넛 스크린 · 소파 좌석', [-20.4, 26.4, 3.7, 41.6]);
    });
    diningRoom('파티세리 · 진열장과 티 바',[-14.2,3.3,2.25,26.3],()=>{
      // 파티세리 · 티 바 — intact east fitout transferred to the west band.
      // Leave the north edge as a continuous public aisle to the hotel lift.
      setFit(-31,1,7.71875,.703125);
      FRONT('u', 17, -6, 26, y, yc, 'W', 'PÂTISSERIE', { sub: '파티세리 · 티 바', door: 16.76923, dw: 4, extraOpenings: [{ at: 10, w: 4, y0: y, y1: y + 3.2 }], signAt: 12, fascia: 0x3b2c22, fg: '#efe2c4' });
      // The northern pastry-shop frontage faces the public corridor.
      WL(17, -6, 33.1, -6, y, yc, { mat: WARM, openings: [{ at: 9, w: 7, y0: 7, y1: 10.5 }] }); WL(17, 26, 33.1, 26, y, yc, { mat: WARM });
      HP({ tex: 'marble', color: 0xf6efe4 }, [17, -6, 33, 26], y + 0.01);
      K.material('jwPastryCaseGlass', new K.THREE.MeshPhongMaterial({
        color:0xd8e8ef, transparent:true, opacity:.12, depthWrite:false, shininess:80,
      }));
      for(const v of [10,15,20]){
        B({u:21,v,y,w:1,d:4.2,h:.95,mat:0x2a2420,top:0xe8e0d0});
        B({u:21,v,y:y+.95,w:.9,d:4,h:.42,mat:'jwPastryCaseGlass',solid:false,skip:['bottom']});
        for(const u of [20.55,21.45]){
          B({u,v,y:y+1.37,w:.014,d:4,h:.014,mat:0xac9877,solid:false});
          for(const dv of [-1.99,1.99])
            B({u,v:v+dv,y:y+.95,w:.012,d:.012,h:.42,mat:0xac9877,solid:false});
        }
        if(v===15){
          const [x,z]=mapPoint(...P(21,v));
          DEC(()=>placeDesserts(baseKit,x,y+.955,z,R+Math.PI/2));
          SG('바닐라 플랑  ·  마카롱',{u:20.487,v,y:y+.83,w:1.2,h:.15,f:'W',bg:'#463a35',fg:'#f2e3c7',pxPerM:420,padding:.025});
        }else if(v===20){
          const [x,z]=mapPoint(...P(21,v));
          DEC(()=>placeGateaux(baseKit,x,y+.955,z,R+Math.PI/2));
          SG('홀케이크  ·  쁘띠 가토',{u:20.487,v,y:y+.83,w:1.2,h:.15,f:'W',bg:'#463a35',fg:'#f2e3c7',pxPerM:420,padding:.025});
        }else{
          for(const dv of [-1.4,-.47,.47,1.4])fixture('cakes',21,v+dv,y+.955,Math.PI/2);
        }
      }
      B({ u: 32.4, v: 10, y, w: 0.9, d: 30, h: 2.4, mat: WALNUT, solid: true });
      for (let k = 0; k < 3; k++) B({ u: 31.9, v: 10, y: y + 0.9 + k * 0.5, w: 0.1, d: 29, h: 0.04, mat: 0xc9a85c, solid: false });
      B({ u: 28, v: -2.5, y, w: 6, d: 1.0, h: 1.05, mat: 0x3b2c22, top: 0xefe6d8 }); SG(['티 바'], { u: 28, v: -1.9, y: y + 2.4, w: 1.8, h: 0.4, f: 'S', bg: '#2b241d', fg: '#efe2c4' });
      for (let u = 24.5; u <= 30; u += 2.8) for (let v = 3; v <= 22; v += 3.2) TABLE(u, v, y, { r: 0.38, chairs: 2, chair: 0xe8dccb });
      CROWD([18, -4, 31, 24], y, 8, 204);
      SUBZ('파티세리 · 티 바', '2F', '케이크 · 베이커리 · 차', [17, -6, 33, 26]);
    });
    fit=ID;RAILBOX([-31.6,42,-14.025,55],y);
    // escalator hall
    fit=ID;
    RAILBOX([-2.9,30,1,41.6],y,'n');
    setFit(-28.4);
    // The relocated lower lift provides the 3F connection; the old flights
    // intersected the observed HOS 1M and had no photo support.
    SG('3F 연회장 · 5F 그랜드 볼룸', { u: 27.8, v: 41.3, y: y + 2.6, w: 1.6, h: .16, f: 'S', bg: null, fg: '#c5aa7b', bold: false });
    // 타마유라 (일식, 룸 7실)
    setFit(-31);
    WL(17,43,33.1,43,y,yc,{mat:WALNUT,mat2:WARM,thick:.17,openings:[{at:3.50,w:2.20,y0:y,y1:y+2.80}]});
    WL(17,43,17,60.4,y,yc,{mat:WARM});
    HP({tex:'wood',color:0xd6b88c},[17,43,33,60.4],y+.01);
    registerTamayura(baseKit,{point:(u,v)=>P(u-31,v),rotation:R,y});
    ROOMROW('u', 27.5, [[43.3, 47.4, '룸 1'], [47.4, 51.5, '룸 2'], [51.5, 55.5, '룸 3']], y, yc - y, 'W', { dw: 1.4, lw: 1.0, mat: 0xe9dcc4 });
    PARTS('v', 0, [47.4, 51.5], 27.5, 33.1, y, yc - y, 0xe9dcc4);
    ROOMROW('v', 55.5, [[17.2, 21.2, '룸 4'], [21.2, 25.2, '룸 5'], [25.2, 29.2, '룸 6'], [29.2, 33.1, '룸 7']], y, yc - y, 'N', { dw: 1.4, lw: 1.0, mat: 0xe9dcc4 });
    PARTS('u', 0, [21.2, 25.2, 29.2], 55.5, 60.4, y, yc - y, 0xe9dcc4);
    for (const [u, v] of [[30.3, 45.35], [30.3, 49.45], [30.3, 53.5], [19.2, 58], [23.2, 58], [27.2, 58], [31.1, 58]]) TABLE(u, v, y, { square: true, r: 0.7, chairs: 4, h: 0.72, top: 0x3a2a20, chair: 0x8a6e55, rot: Math.PI / 4 });
    SUBZ('타마유라', '2F', '일식 · 데판야키 · 룸 7실', [17, 43, 33, 60.4]);
    fit=ID;
    for(const r of[[-17,-6,-14,12],[-14,26,-12.3,42],[-14,41.8,2,43],[-12.2,26,2,29.6]]){
      HP('jwGreyStone',r,y+.008);HP(0x4a3e35,r,yc-.02,false);LIGHTS(r,yc-.03,2.8,.08,0xffdfac);
    }
    SUBZ('2F 로비','2F','레스토랑 · 호텔 상층 연결',[-17,0,2,43]);
    SUBZ('에스컬레이터 홀','2F','호텔 현관 연결',[-5,26,2,43]);
    ZN('타마유라 스시 바','2F','편백 카운터 · 8석',[-13.9,50,-6.1,54.3],y,yc,2);
    ZN('타마유라 데판야키','2F','철판 카운터 · 8석',[-13.93,44.8,-8.68,49.2],y,yc,2);
    ZN('타마유라 티 바','2F','차 카운터 · 6석',[-8.23,43.8,-5.07,48.35],y,yc,2);

  }

  // =====================================================================
  // 3F — 연회장 살롱 6개
  // =====================================================================
  function floor3() {
    const y = Y['3F'], yc = NEXT['3F'] - 0.3;
    const bins = [[-31, -19.5], [-19.5, -8], [-8, 3.5]];
    setFit(0,1,65.5,1);
    BOH([-33.1, -60.4, 3.5, -58], y, yc - y); BOH([-33.1, -58, -31, -12], y, yc - y);
    // row A (north, doors face south), row B (south, doors face north)
    ROOMROW('v', -38, bins.map(([a, b], i) => [a, b, `살롱 ${i + 1}`]), y, yc - y, 'S', { dw: 2.0, lw: 1.6 });
    ROOMROW('v', -32, bins.map(([a, b], i) => [a, b, `살롱 ${i + 4}`]), y, yc - y, 'N', { dw: 2.0, lw: 1.6 });
    PARTS('u', 0, [-19.5, -8], -58, -38, y, yc - y, 0xe2d6c0); PARTS('u', 0, [-19.5, -8], -32, -12, y, yc - y, 0xe2d6c0);
    WL(3.5, -58, 3.5, -38, y, yc, { mat: WARM }); WL(3.5, -32, 3.5, -12, y, yc, { mat: WARM });
    bins.forEach(([a, b], i) => {
      for (const [v0, v1, n] of [[-58, -38, i + 1], [-32, -12, i + 4]]) {
        if(n===6){
          for(const [du,dv,w,d,h] of salonSixTables){
            const u=(a+b)/2+du,v=(v0+v1)/2+dv;
            PR([u-w/2,v-d/2,u+w/2,v+d/2],y,y+h,{side:false,top:false,bottom:false,walkTop:false});
          }
          // The zone polygon goes through the fitted plan; its explicit arrival
          // is already in world space, on the open approach beside the doorway.
          const [x,z]=P(2.05,37.9);
          K.zone({name:'살롱 6',floor:'3F',sub:meta.name+' · U자 회의 배치',poly:RECT(a,v0,b,v1),
            y0:y,y1:NEXT['3F'],priority:1,mapArrival:{x,z,yaw:yawTo(-6.65,9.6)}});
          continue;
        }
        const well=n===4?[upperWell[0],upperWell[1]-65.5,upperWell[2],upperWell[3]-65.5]:null;
        HP('jwBallCarpet', [a, v0, b, v1], y + 0.01,true,well?[well]:undefined);
        CHAND((a + b) / 2, (v0 + v1) / 2, yc, 1.0);
        for (const du of [-2.8, 2.8]) for (const dv of [-4.5, 0, 4.5]) {
          const u=(a+b)/2+du,v=(v0+v1)/2+dv;
          if(!well||!inR(u,v,well,1.37))TABLE(u,v,y,{r:.75,chairs:6,cover:true,chair:IVORY});
        }
        LIGHTS([a, v0, b, v1], yc, 3.8, 0.7, 0xfff0d6,well?(u,v)=>inR(u,v,well,.45):undefined);
        SUBZ(`살롱 ${n}`, '3F', '연회 · 미팅 · 스몰 웨딩', [a, v0, b, v1]);
      }
    });
    fit=ID;
    BOH([-33.1,53.5,-1.6,60.4],y,yc-y);
    // prefunction (east band + corridor between rows)
    for (const [u, v, f] of [[10, 15.5, 'E'], [10, 21.5, 'E'], [22, 21.5, 'E'], [22, 25.5, 'E'], [10, 50, 'E']]) SOFA(u, v, y, 3.2, f, 0xbfae92);
    for (const v of [19.5, 45.5]) { B({ u: 12, v, y, w: 1.0, d: 4.2, h: 0.76, mat: 0xf2ede4, solid: true }); MAN(12.9, v, y, { rotY: FACE.W, shirt: 0x1d2433 }); }
    SG(['오늘의 행사 안내', '살롱 1 · 기업 세미나 10:00', '살롱 4 · 돌잔치 12:00', '그랜드 볼룸(5F) · 웨딩 13:00'], { u: 4.9, v: 0, y: y + 1.9, w: 2.8, h: 2.0, f: 'E', bg: '#1c1a18', fg: '#efe2c4' });
    FLOWERS(20, 30.5, y, 1.2); FLOWERS(20, 10, y, 1.0);
    // The former 2F flight was removed when the lower lobby moved. Its
    // obsolete 3F floor well and rail crossed the department-store passage.
    ESCL(22.6, 40.4, 22.6, 31.7, y, Y['4F'], 'up'); ESCL(24.2, 40.4, 24.2, 31.7, y, Y['4F'], 'down');
    SG(['4F · 5F 그랜드 볼룸'], { u: 23.4, v: 41.3, y: y + 2.9, w: 3.6, h: 0.42, f: 'S', bg: '#2b241d', fg: '#efe2c4' });
    DOORP(4.93, 10, y, 'E', 1.2, 0xbcae98); DOORP(4.93, 14, y, 'E', 1.2, 0xbcae98); SG(['화장실'], { u: 5.0, v: 12, y: y + 2.75, w: 2.2, h: 0.45, f: 'E', bg: '#2b241d', fg: '#f0e2c4' });
    LIGHTS([3.5, 0, 33, 60.4], yc, 4.5, 1.0, 0xfff0d6, (u, v) => inR(u, v, [8.8, 24.2, 15.9, 39.5], 0.6) || inR(u, v, [21, 29, 30, 42]) || (u < 4.9 && v > -12));
    LIGHTS([-31, 27.5, 3.5, 33.5], yc, 3, 0.8);
    CROWD([6, 0, 27, 25], y, 18, 301); CROWD([-30, 28, 3, 33], y, 5, 302);
    SUBZ('행사 안내 · 등록 데스크', '3F', '살롱 행사 접수', [10, 17.5, 14, 47.5]); SUBZ('화장실', '3F', '연회장 층', [2.5, 8, 4.9, 16]);
    SUBZ('연회장 프리펑션', '3F', '살롱 1–6 로비', [3.5, 0, 33, 60.4]);
  }

  // =====================================================================
  // 4F — 웨딩 · 연회 사무실
  // =====================================================================
  function floor4() {
    const y = Y['4F'], yc = NEXT['4F'] - 0.3;
    setFit(0,1,15.0248756,.75124378);
    BOH([-33.1, -20, -12, 60.4], y, yc - y); BOH([-12, 14, 4.9, 38], y, yc - y);
    SG(['연회 주방 · 직원 통로'], { u: 10, v: -19.9, y: y + 2.65, w: 2.6, h: 0.35, f: 'S', bg: '#333', fg: '#fff' }); DOORP(10, -19.97, y, 'S', 1.6, 0x8c867c);
    // glass-fronted rooms along u = 4.9 (doors face the east hall)
    const rooms = [[-20, -12, '웨딩 상담실 1'], [-12, -4, '웨딩 상담실 2'], [-4, 4, '연회 예약실'], [4, 14, '연회 사무실'], [38, 46, '신부 메이크업실'], [46, 60.4, '드레스룸']];
    for (const [v0, v1, n] of rooms) {
      FRONT('u', 4.9, v0, v1, y, yc, 'E', n, { door: v0 + 1.8, dw: 1.6, fascia: 0xe8dcc4, fg: '#6b4a32', gh: 2.9, sw: 3.6 });
      HP(n.startsWith('연회') ? { tex: 'carpet', color: 0x8a7a6a } : { tex: 'wood', color: 0xc8a477 }, [-12, v0, 4.9, v1], y + 0.01);
      LIGHTS([-12, v0, 4.9, v1], yc, 3.2, 0.7, 0xfff0d6);
      SUBZ(n, '4F', n.startsWith('웨딩') ? 'JW 웨딩 상담' : n.startsWith('연회') ? '연회 · 행사 문의' : '그랜드 볼룸 웨딩', [-12, v0, 4.9, v1]);
    }
    for (const v of [-12, -4, 4, 14, 38, 46]) WL(-12, v, 4.9, v, y, yc, { mat: 0xefe6da, thick: 0.15 });
    // 웨딩 상담실: round table, sofa, album sideboard, presentation screen
    for (const v0 of [-20, -12]) {
      TABLE(-3, v0 + 4, y, { r: 0.75, chairs: 4, chair: 0xe8dccb, top: 0xf6f2ea });
      FLOWERS(-3, v0 + 4, y + 0.74, 0.35);
      SOFA(-9.5, v0 + 4, y, 2.6, 'E', 0xe6dccb);
      B({ u: -11.6, v: v0 + 4, y, w: 0.5, d: 3.2, h: 0.9, mat: WALNUT, top: 0xefe7da });
      for (let j = 0; j < 6; j++) B({ u: -11.55, v: v0 + 2.7 + j * 0.45, y: y + 0.9, w: 0.3, d: 0.08, h: 0.32, mat: [0xf2ede4, 0xc9a85c, 0x7a5f40][j % 3], solid: false });
      B({ u: -11.85, v: v0 + 4, y: y + 1.4, w: 0.05, d: 2.2, h: 1.25, mat: 0x0d1014, solid: false }); B({ u: -11.8, v: v0 + 4, y: y + 1.45, w: 0.01, d: 2.1, h: 1.15, mat: { tex: 'emit', color: 0xf2e2d8 }, solid: false });
      for (const dv of [1.6, 6.4]) B({ u: -4, v: v0 + dv - (dv < 4 ? 1.48 : -1.48), y: y + 0.9, w: 6, d: 0.04, h: 1.6, mat: 0xd9cbb4, solid: false });
      SOFA(2.2, v0 + 1.4, y, 1.0, 'N', 0xe8dccb); SOFA(3.6, v0 + 1.4, y, 1.0, 'N', 0xe8dccb); TABLE(2.9, v0 + 2.9, y, { r: 0.4, chairs: 0, h: 0.45, top: 0x5a463a });
      CY(1.0, v0 + 6.6, y, 0.35, 0.12, 0xd8cab2, { seg: 12 }); CY(1.0, v0 + 6.6, y + 0.12, 0.38, 1.0, 0xfbf9f4, { seg: 12, solid: false }); B({ u: 1.0, v: v0 + 6.6, y: y + 1.12, w: 0.36, d: 0.26, h: 0.45, mat: 0xfbf9f4, solid: false }); CY(1.0, v0 + 6.6, y + 1.57, 0.1, 0.18, 0xd8c0a8, { seg: 8, solid: false });
      PLANT(4.2, v0 + 7.2, y, 0.8);
      MAN(-1.9, v0 + 4, y, { sit: true, rotY: FACE.W, shirt: 0x1d2433 }); MAN(-4.1, v0 + 3.2, y, { sit: true, rotY: FACE.E }); MAN(-4.1, v0 + 4.8, y, { sit: true, rotY: FACE.E, shirt: 0xe8b8c0 });
    }
    // 연회 예약실 + 연회 사무실: desks with monitors
    const DESK = (u, v, f = 'W') => {
      B({ u, v, y, w: 0.8, d: 1.6, h: 0.75, mat: 0xe8e0d0, top: 0xf2ede4 });
      const du = f === 'W' ? 0.15 : -0.15;
      B({ u: u + du, v, y: y + 0.75, w: 0.05, d: 0.6, h: 0.4, mat: 0x1a1d22, solid: false }); B({ u: u + du - (f === 'W' ? 0.03 : -0.03), v, y: y + 0.8, w: 0.01, d: 0.55, h: 0.32, mat: { tex: 'emit', color: 0xcfe2f2 }, solid: false });
      B({ u: u - (f === 'W' ? 0.75 : -0.75), v, y, w: 0.5, d: 0.5, h: 0.46, mat: 0x2b2b2b, solid: false });
    };
    DESK(-8, -2); DESK(-8, 2); SOFA(1.5, 0, y, 2.2, 'W', 0xcfc3b0); MAN(-8.75, -2, y, { sit: true, rotY: FACE.E, shirt: 0x1d2433 });
    for (const u of [-9.5, -5.5, -1.5]) for (const v of [6.5, 11]) DESK(u, v);
    for (let v = 5; v <= 13; v += 1.2) if (Math.abs(v-5.8)>1.4) B({ u: 4.3, v, y, w: 0.6, d: 1.0, h: 1.3, mat: 0x9a968e });
    MAN(-10.25, 6.5, y, { sit: true, rotY: FACE.E }); MAN(-2.25, 11, y, { sit: true, rotY: FACE.E, shirt: 0xf2f2f2 });
    // 신부 메이크업실: vanity mirrors with bulb frames + chairs
    for (let i = 0; i < 3; i++) {
      const v = 39.5 + i * 2.2;
      B({ u: -11.6, v, y, w: 0.6, d: 1.8, h: 0.78, mat: 0xf2ede4 }); B({ u: -11.85, v, y: y + 1.0, w: 0.04, d: 1.4, h: 1.1, mat: { tex: 'glass', color: 0xe8f2f8 }, solid: false });
      for (const dv of [-0.75, 0.75]) B({ u: -11.82, v: v + dv, y: y + 1.0, w: 0.06, d: 0.08, h: 1.1, mat: { tex: 'emit', color: 0xfff2d0 }, solid: false });
      B({ u: -10.6, v, y, w: 0.6, d: 0.6, h: 0.6, mat: 0xd8c3a0, solid: false });
    }
    SOFA(1.5, 42, y, 2.6, 'W', 0xf6f2ea); MAN(-10.6, 41.7, y, { sit: true, rotY: FACE.W, shirt: 0xf8f8f8 });
    // 드레스룸: gown racks, fitting podium, three-way mirror
    for (let i = 0; i < 9; i++) { const v = 47.5 + i * 1.1; CY(-10.9, v, y, 0.42, 1.3, 0xfbf9f4, { seg: 10, solid: false }); B({ u: -10.9, v, y: y + 1.3, w: 0.4, d: 0.3, h: 0.45, mat: 0xfbf9f4, solid: false }); }
    B({ u: -10.9, v: 52, y: y + 1.85, w: 0.06, d: 10.5, h: 0.05, mat: 0xc9a85c, solid: false });
    CY(-4, 54, y, 1.1, 0.25, 0xe8dcc4, { seg: 16 }); CY(-4, 54, y + 0.25, 0.5, 1.2, 0xfbf9f4, { seg: 12, solid: false }); B({ u: -4, v: 54, y: y + 1.45, w: 0.4, d: 0.3, h: 0.4, mat: 0xfbf9f4, solid: false });
    for (const [du, dv, r] of [[-1.6, 0, 0], [-1.2, -1.2, 0.6], [-1.2, 1.2, -0.6]]) B({ u: -4 + du, v: 54 + dv, y, w: 0.06, d: 1.0, h: 2.1, mat: { tex: 'glass', color: 0xe8f2f8 }, solid: false, r });
    SOFA(1.5, 54, y, 2.6, 'W', 0xe8dccb);
    // east hall: wedding showcase table, flower arch, brochure stand, consultants
    for (const [u, v, f] of [[12, -10, 'S'], [12, -5, 'N'], [26, 50, 'W'], [26, 56, 'W']]) SOFA(u, v, y, 3, f, 0xd7c8b0);
    TABLE(12, -7.5, y, { r: 0.7, chairs: 0, h: 0.45, top: 0x5a463a });
    for (let v = -16; v <= 8; v += 6) B({ u: 31.8, v, y: y + 0.6, w: 0.3, d: 4.2, h: 2.6, mat: 0xf0e8de, solid: true });
    SG(['JW 웨딩'], { u: 31.6, v: -4, y: y + 3.4, w: 4, h: 0.6, f: 'W', bg: '#ece4d6', fg: '#7a5f40' });
    TABLE(20, 6, y, { r: 0.95, chairs: 10, cover: true, chair: IVORY, top: 0xf8f5ee }); FLOWERS(20, 6, y + 0.74, 0.45);
    for (let i = 0; i < 10; i++) { const a = i / 9 * Math.PI; B({ u: 26 + Math.cos(a) * 1.6, v: 14, y: y + Math.sin(a) * 2.4, w: 0.55, d: 0.4, h: 0.55, mat: [0xf3f0ea, 0xe6b8c0, 0xd4e4c8][i % 3], solid: false }); }
    for (const du of [-1.6, 1.6]) CY(26 + du, 14, y, 0.08, 2.4, 0xc9a85c, { seg: 6 });
    SG(['웨딩 쇼케이스 · 테이블 세팅 샘플'], { u: 20, v: 3.2, y: y + 2.6, w: 3.2, h: 0.36, f: 'N', bg: '#2b241d', fg: '#efe2c4', twoSided: true });
    B({ u: 10.5, v: 16, y, w: 0.5, d: 1.4, h: 1.4, mat: WALNUT }); for (let j = 0; j < 3; j++) B({ u: 10.78, v: 15.6 + j * 0.4, y: y + 1.0, w: 0.05, d: 0.3, h: 0.4, mat: 0xf2ede4, solid: false });
    B({ u: 18, v: 22, y, w: 3.2, d: 0.9, h: 1.05, mat: WALNUT, top: 0xefe7da }); SG(['웨딩 · 연회 안내'], { u: 18, v: 21.5, y: y + 1.5, w: 2.2, h: 0.32, f: 'N', bg: '#2b241d', fg: '#e8d29a' }); MAN(18, 22.9, y, { shirt: 0x1d2433, rotY: FACE.N });
    fit=ID;
    RAILBOX(ESC['4F'], y, 'n');
    ESCL(27, 40.4, 27, 32.6, y, Y['5F'], 'up'); ESCL(28.6, 40.4, 28.6, 32.6, y, Y['5F'], 'down');
    SG(['5F 그랜드 볼룸'], { u: 27.8, v: 41.3, y: y + 2.7, w: 3.2, h: 0.42, f: 'S', bg: '#2b241d', fg: '#efe2c4' });
    setFit(0,1,15.0248756,.75124378);
    // The grid runs in the stretched frame above; the core and the escalator well are real coordinates.
    LIGHTS([4.9, -20, 33, 60.4], yc, 4.5, 1.0, 0xfff0d6, (u, v) => { const tv = 15.0248756 + .75124378 * v; return inR(u,tv,[valetWell.left,valetWell.head,valetWell.right,60.5],.5) || inR(u, tv, [8.8, 24.2, 15.9, 39.5], 0.6) || inR(u, tv, [21, 29, 30, 42]); });
    for (const [u, v] of [[20, 6], [20, 46]]) CHAND(u, v, yc, 0.9);
    CROWD([6, -18, 31, 28], y, 10, 401); CROWD([10.5, 42, 24, 58], y, 4, 402);
    SUBZ('웨딩 라운지', '4F', '웨딩 쇼케이스 · 상담 대기', [4.9, -20, 33, 60.4]);
    fit=ID;
  }

  // =====================================================================
  // 5F — 그랜드 볼룸 (천고 7m, 버진로드 21m)
  // =====================================================================
  function floor5() {
    const y = Y['5F'], yc = NEXT['5F'] - 0.3, bc = 28.0;
    setFit(3-3*22.3/34,22.3/34,56*32/46,32/46);
    const [b0, c0, b1, c1] = BALL;
    WL(b0, c0, b1, c0, y, bc + 0.4, { mat: 0xe8dcc4, mat2: WARM, thick: 0.3 });
    WL(b0, c0, b0, c1, y, bc + 0.4, { mat: WARM, mat2: 0xe8dcc4, thick: 0.3 });
    WL(b1, c0, b1, c1, y, bc + 0.4, { mat: STONE, mat2: 0xe8dcc4, thick: 0.3, openings: [{ at: 11, w: 2.6, y0: y, y1: y + 3.4 }, { at: 31, w: 2.6, y0: y, y1: y + 3.4 }] });
    WL(b1, c1, b0, c1, y, bc + 0.4, { mat: STONE, mat2: 0xe8dcc4, thick: 0.3, openings: [{ at: 7, w: 2.8, y0: y, y1: y + 3.6 }, { at: 17, w: 3.2, y0: y, y1: y + 3.8 }, { at: 27, w: 2.8, y0: y, y1: y + 3.6 }] });
    PR(BALL, bc, bc + 0.4, { mat: STONE_D, bottom: { tex: 'ceiling', color: 0xf6eedd }, top: { tex: 'concrete', color: 0xb9b4ac } });
    HP('jwBallCarpet', BALL, y + 0.01);
    // stage + flower backdrop + screen
    B({ u: -14, v: -53.4, y, w: 20, d: 5, h: 0.75, mat: 0x3a2f28, top: 0xefe6d8, structural: true });
    for (const du of [-4, 4]) STR(-14 + du, -49.6, -14 + du, -50.9, y, y + 0.75, 1.4, { rails: false });
    B({ u: -14, v: -55.8, y, w: 22, d: 0.3, h: 6.5, mat: 0xf3e4e2, solid: false });
    for (let i = 0; i < 40; i++) B({ u: -24.5 + (i % 20) * 1.1, v: -55.55, y: y + 0.9 + Math.floor(i / 20) * 2.2 + rnd() * 1.6, w: 0.7, d: 0.25, h: 0.6, mat: [0xf2f2ee, 0xe6b8c0, 0xd4e4c8, 0xf6e6c8][i & 3], solid: false });
    SG(['JW MARRIOTT', '그랜드 볼룸'], { u: -14, v: -55.5, y: y + 5.4, w: 4.5, h: 1.1, f: 'S', bg: '#f3e4e2', fg: '#b89a62' });
    // 21 m virgin road with flower stands
    B({ u: -14, v: (15-56*32/46)/(32/46), y, w: 3, d: 21/(32/46), h: 0.12, mat: IVORY, solid: false, skip: ['bottom'] });
    for (let v = -50; v <= -31; v += 3.2) for (const du of [-2.1, 2.1]) { CY(-14 + du, v, y, 0.12, 1.1, 0xd8d0c4, { seg: 6 }); B({ u: -14 + du, v, y: y + 1.1, w: 0.7, d: 0.7, h: 0.5, mat: [0xf3f0ea, 0xe6b8c0][(v | 0) & 1], solid: false }); }
    for (let v = -48; v <= -33; v += 5) CHAND(-14, v, bc, 0.8);
    // round tables (10 seats each)
    for (const u of [-27.5, -23, -18.5, -9.5, -5, -0.5]) for (let v = -47; v <= -14; v += 5) TABLE(u, v, y, { r: 0.9, chairs: 10, cover: true, chair: IVORY, top: 0xf8f5ee });
    for (const u of [-24, -4]) for (const v of [-48, -37, -26, -15]) CHAND(u, v, bc, 1.6);
    LIGHTS(BALL, bc, 3.6, 0.5, 0xffe9c0);
    for (const [a, b] of [[[b0 + 0.3, c0 + 0.3], [b1 - 0.3, c0 + 0.3]], [[b0 + 0.3, c1 - 0.3], [b1 - 0.3, c1 - 0.3]]]) { const p = [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1] + (a[1] > -30 ? -0.6 : 0.6)), P(a[0], a[1] + (a[1] > -30 ? -0.6 : 0.6))]; DK.quad({ tex: 'emit', color: 0xffe2b0 }, p.map(q => [q[0], bc - 0.02, q[1]]), [0, -1, 0]); }
    CROWD([-30, -45, 2, -12], y, 26, 501);
    SG(['그랜드 볼룸'], { u: -14, v: -9.75, y: y + 4.3, w: 5, h: 0.8, f: 'S', bg: '#d8cab2', fg: '#7a5f40' });
    SG(['그랜드 볼룸'], { u: 3.2, v: -35, y: y + 4.0, w: 5, h: 0.6, f: 'E', bg: '#d8cab2', fg: '#7a5f40' });
    SUBZ('그랜드 볼룸', '5F', '천고 7m · 버진로드 21m · 웨딩 · 연회', BALL, bc);
    fit=ID;
    // Shinsegae's annex lift lobby projects through the shared wall here (5F walls + 6F return): wrap it in a stone pier and bulkhead.
    PR([-4.8, 0.05, 1.6, 1.05], y, 24.9, { mat: 0xe8dcc4, walkTop: false }); PR([-6.6, 0.05, 1.6, 1.8], 24.9, bc, { mat: 0xe8dcc4, walkTop: false });
    // 09–10: cream stone border, lengthwise blue/cream carpet, bronze ceiling grid,
    // recessed walnut doors and a low black flower console. Unseen adjoining rooms stay plain.
    BOH([-15, 57, 3, 60.4], y, yc - y);
    setFit(0,1,46,1);
    FRONT('u', -18, 0, 14, y, yc, 'E', '신부 대기실', { door: 7, dw: 2.2, fascia: 0x514238, fg: '#e7ddd0', glass: GL, sw: 1.8 });
    WL(-33.1, 0, -18, 0, y, yc, { mat: 0xdcd0bf });
    SOFA(-28, 7, y, 3.6, 'E', 0xe4dbcf);
    SUBZ('신부 대기실', '5F', '그랜드 볼룸 웨딩', [-33, 0, -18, 14]);
    fit=ID;
    HP({ tex: 'jwHoney', gloss: .7 }, [-18, 46, 3, 56], y + 0.012);
    HP('jwFoyerCarpet', [-18, 47.4, 3, 54.6], y + 0.018);
    HP({ tex: 'jwHoney', gloss: .7 }, [3, 0, 32.95, 46], y + 0.012, true, [ELH, STH, ESC['5F']]);
    HP('jwFoyerCarpet', [5.4, 3.5, 30.5, 45.6], y + 0.018, true, [ELH, STH, ESC['5F']]);
    HP({ tex: 'jwHoney', gloss: .7 }, [16, 24.2, 33, 60.4], y + 0.012, true, [ESC['5F']]);
    HP('jwFoyerCarpet', [17.5, 24.2, 24.7, 58.5], y + 0.018);
    const fCeil = y + 3.65;
    // The source ceiling is a dark mirrored bronze grid, not a luminous tile array.
    const bronzeCeiling = (r) => {
      const [u0, v0, u1, v1] = r;
      B({ u: (u0 + u1) / 2, v: (v0 + v1) / 2, y: fCeil, w: u1 - u0, d: v1 - v0, h: 0.08, mat: { tex: 'jwFoyerBronze', gloss: .7 }, solid: false });
      // Individual smoked-bronze coffers have a fine recessed edge, rather than one flat dark roof.
      for (let u = u0, i = 0; u < u1; u += 2.1, i++) for (let v = v0, j = 0; v < v1; v += 2.4, j++) {
        const w = Math.min(2.1, u1 - u), d = Math.min(2.4, v1 - v);
        B({ u: u + w / 2, v: v + d / 2, y: fCeil - .025, w: w - .075, d: d - .075, h: .018, mat: { tex: 'jwFoyerBronze', color: [0xead9c1, 0xd8c2a5, 0xe0cdb4][(i + j * 2) % 3], gloss: .7 }, solid: false });
      }
      for (let u = u0; u <= u1; u += 2.1) B({ u, v: (v0 + v1) / 2, y: fCeil - 0.07, w: 0.045, d: v1 - v0, h: 0.07, mat: 0x241f1a, solid: false });
      for (let v = v0; v <= v1; v += 2.4) B({ u: (u0 + u1) / 2, v, y: fCeil - 0.07, w: u1 - u0, d: 0.045, h: 0.07, mat: 0x241f1a, solid: false });
      for (let u = u0 + 1.05; u < u1; u += 4.2) for (let v = v0 + 1.2; v < v1; v += 2.4) {
        CY(u, v, fCeil - .09, .105, .024, 0x211c18, { seg: 12, solid: false });
        CY(u, v, fCeil - .096, .06, .015, { tex: 'emit', color: 0xffe0ae }, { seg: 12, solid: false });
      }
    };
    bronzeCeiling([3.1, .2, 32.9, 46]); bronzeCeiling([-18, 46, 3, 56]);
    bronzeCeiling([16.1, 24.2, 32.9, 60.3]);
    bronzeCeiling([3.1, 46, 16.1, 60.3]);
    HP('jwFoyerCarpet', [5.4,45.6,10.42,valetWell.head],y+.018);
    // Warm recessed perimeter slots are visible in both foyer photographs.
    for (const u of [16.35, 32.65]) B({ u, v: 42.2, y: fCeil - .105, w: .045, d: 35.7, h: .025, mat: { tex: 'emit', color: 0xffd49b }, solid: false });
    // The photographed approach dresses the core's existing blank east face and the east wall.
    // No new circulation wall or second escalator is introduced.
    for (const [u, a, b] of [[15.98, 24.2, 39.5], [32.98, 24.2, 60.3]]) {
      B({ u, v: (a + b) / 2, y, w: .08, d: b - a, h: 3.58, mat: { tex: 'jwWalnut', color: 0x997e6b, gloss: .3 }, solid: false });
      for (let v = a; v <= b; v += 1.2) B({ u: u < 20 ? u + .045 : u - .045, v, y, w: .012, d: .018, h: 3.58, mat: 0x2f261e, solid: false });
    }
    SLATS('u', 16.09, 24.4, 30.4, y, 3.58, .25, { w: .08, d: .18 });
    SLATS('u', 32.75, 24.4, 31.8, y, 3.58, .25, { w: .08, d: .18 });
    // Timber blades beside the ballroom portals preserve the actual door openings.
    for (const [a, b] of [[.7, 6.3], [9.0, 20.0], [23.1, 31.8]]) SLATS('u', 3.28, a, b, y, 3.58, 0.22);
    SLATS('u', 32.65, 0, 60, y, 3.58, 0.24);
    B({ u: 32.58, v: 30, y: y + 0.06, w: 0.09, d: 60, h: 0.035, mat: { tex: 'emit', color: 0xe7b66d }, solid: false });
    // Recessed ballroom portals: narrow bronze jambs and concealed warm lintel washes.
    for (const v of [11*32/46, 31*32/46]) {
      for (const dv of [-1.43, 1.43]) B({ u: 3.32, v: v + dv, y, w: .16, d: .075, h: 3.45, mat: 0x745d43, solid: false });
      B({ u: 3.32, v, y: y + 3.42, w: .16, d: 2.94, h: .075, mat: 0x745d43, solid: false });
      B({ u: 3.43, v, y: y + 3.37, w: .06, d: 2.65, h: .024, mat: { tex: 'emit', color: 0xe5b878 }, solid: false });
      SG('그랜드 볼룸', { u: 3.4, v: v + 2, y: y + 1.55, w: .62, h: .17, f: 'E', bg: '#2f261e', fg: '#e6d3a8', bold: false, padding: .12, pxPerM: 320 });
    }
    for (const v of [19, 41, 56]) {
      B({ u: 32.48, v, y: y + 1.5, w: .09, d: .23, h: .58, mat: 0x342920, solid: false });
      B({ u: 32.42, v, y: y + 1.56, w: .026, d: .13, h: .46, mat: { tex: 'emit', color: 0xd9b074 }, solid: false });
    }
    setFit(0,1,56,1);
    // Photo 10's intimate end bay opens into the existing broad pre-function corridor.
    // These short returns frame the console without reducing the circulation beyond this bay.
    for (const u of [10.5, 25.0]) {
      WL(u, -53.3, u, -46.3, y, fCeil, { mat: { tex: 'jwWalnut', color: 0xb39b86, gloss: .3 }, thick: .18 });
      const faceU = u < 18 ? u + .13 : u - .13;
      SLATS('u', faceU, -53.05, -49.2, y, 3.55, .24, { w: .075, d: .17 });
      B({ u: faceU, v: -51.1, y: y + .055, w: .06, d: 3.85, h: .025, mat: { tex: 'emit', color: 0xffcd85 }, solid: false });
    }
    HP({ tex: 'jwHoney', gloss: .7 }, [10.65, -53.15, 24.85, -46.3], y + .023);
    HP('jwFoyerCarpet', [12.05, -50.75, 23.45, -46.3], y + .027);
    // Champagne framed panels and flower console, with narrow dark joints as in photo 10.
    B({ u: 17.6, v: -53.25, y, w: 14, d: 0.12, h: 3.55, mat: { color: 0xc9b08e, gloss: .5 }, solid: false });
    for (let u = 10.6; u <= 24.6; u += 2) B({ u, v: -53.15, y, w: 0.045, d: 0.08, h: 3.55, mat: 0x3c3028, solid: false });
    for (const dy of [0.55, 2.7]) B({ u: 17.6, v: -53.15, y: y + dy, w: 14, d: 0.08, h: 0.035, mat: 0x5e5144, solid: false });
    B({ u: 18.5, v: -51.9, y, w: 4.32, d: .98, h: .07, mat: { tex: 'jwHoney', gloss: .5 }, solid: false });
    B({ u: 18.5, v: -51.9, y: y + .07, w: 4.2, d: 0.9, h: 0.85, mat: { tex: 'jwDarkMarble', gloss: .7 } });
    B({ u: 16.2, v: -51.9, y: y + 0.82, w: 1.8, d: 0.85, h: 0.05, mat: 0xbda67d, solid: false });
    for (const u of [15.4, 17]) B({ u, v: -51.9, y, w: 0.055, d: 0.85, h: 0.82, mat: 0x9d8764, solid: false });
    for (let i = 0; i < 9; i++) {
      const u = 15.65 + i * .56, v = -51.9 + (i % 3 - 1) * .16, s = .72 + (i % 4) * .055;
      CY(u, v, y + .87, .1 + (i % 2) * .025, .24 + (i % 3) * .07, { tex: 'glass', color: 0xc5d1bd }, { seg: 12, solid: false });
      FLOWER(u, v, y + .97, s, [0xef7e43, 0xd75138, 0xe7a84a, 0x72924b], { vase: false, stems: 42 });
    }
    // Queue ropes and a slender display console at the edge of the photograph, leaving its central carpet clear.
    for (const v of [-52.2, -50.3]) {
      CY(11.5, v, y, .17, .035, 0x8e8067, { seg: 12, solid: false });
      CY(11.5, v, y + .035, .025, .92, 0xb5a17d, { seg: 10, solid: false });
      CY(11.5, v, y + .94, .05, .045, 0xc2ae88, { seg: 10, solid: false });
    }
    for (let i = 0; i < 10; i++) {
      const v = -52.2 + (i + .5) * .19, sag = .2 * Math.sin((i + .5) / 10 * Math.PI);
      B({ u: 11.5, v, y: y + .9 - sag, w: .03, d: .2, h: .035, mat: 0x26211c, solid: false });
    }
    B({ u: 28.4, v: -47.5, y: y + .86, w: .8, d: 2.7, h: .055, mat: 0xc8b898, solid: false });
    for (const du of [-.35, .35]) for (const dv of [-1.25, 1.25]) B({ u: 28.4 + du, v: -47.5 + dv, y, w: .035, d: .035, h: .86, mat: 0xa4916e, solid: false });
    for (const v of [-48.2, -46.8]) FLOWER(28.4, v, y + .915, .8, [0x557441, 0x819b5a, 0xe6d6b7, 0x78984f]);
    fit=ID;
    // Photo 09 shows two amber event-registration counters at the escalator approach.
    // Preserve them: the audit's proposed removal conflicts with the photo. Hotel check-in is on 8F.
    for (const u of [19, 27]) {
      B({ u, v: 26.8, y, w: 4.0, d: 0.85, h: 0.93, mat: 0xa9693e, top: 0xe1c8a5 });
      B({ u, v: 26.8, y, w: 4.05, d: 0.89, h: 0.2, mat: 0x342c24, solid: false });
      for (const du of [-1.2, 0, 1.2]) B({ u: u + du, v: 27.235, y: y + .2, w: .012, d: .012, h: .68, mat: 0x86532f, solid: false });
      // Guest books, pens, envelope trays and card holders use human-sized dimensions.
      for (const du of [-1.1, .35]) {
        B({ u: u + du, v: 26.93, y: y + .94, w: .4, d: .29, h: .025, mat: 0xece5d8, solid: false });
        B({ u: u + du, v: 26.93, y: y + .969, w: .006, d: .27, h: .003, mat: 0x998f7c, solid: false });
        B({ u: u + du + .27, v: 26.98, y: y + .945, w: .012, d: .14, h: .01, mat: 0x26231f, solid: false });
      }
      B({ u: u + 1.35, v: 26.75, y: y + .94, w: .36, d: .28, h: .06, mat: 0x806346, solid: false });
      B({ u: u + 1.35, v: 26.75, y: y + 1, w: .3, d: .22, h: .014, mat: 0xe6dfd0, solid: false });
      SG('연회 접수', { u: u - .1, v: 26.85, y: y + 1.08, w: .4, h: .12, f: 'S', bg: '#47382c', fg: '#e0d0ab', bold: false });
      B({ u: u + 2.45, v: 26.8, y, w: 0.055, d: 0.055, h: 1.85, mat: 0x362e25, solid: false });
      B({ u: u + 2.45, v: 26.8, y: y + .99, w: .68, d: .08, h: 1.0, mat: 0x272522, solid: false });
      SG(['그랜드 볼룸', '연회 안내'], { u: u + 2.45, v: 26.855, y: y + 1.49, w: .60, h: .92, f: 'S', bg: '#3d91bc', fg: '#e9edf0', bold: false });
      CY(u + 2.45, 26.8, y, .25, .025, 0x66523c, { seg: 12, solid: false });
      MAN(u - .55, 25.85, y, { shirt: 0x29282a, rotY: FACE.S });
    }
    for (let u = 16.4, i = 0; u < 30.2; u += 1.25, i++) {
      B({ u, v: 24.9 + (i % 2) * .13, y, w: 1.23, d: .12, h: 1.95, mat: [0x39352e, 0x4c463a, 0x302f29][i % 3], solid: false });
      B({ u: u + .61, v: 24.92 + (i % 2) * .13, y, w: .025, d: .14, h: 1.95, mat: 0x1c1b18, solid: false });
    }
    // Discreet waiting groups continue the same finish along the full pre-function hall.
    for (const [u, v, face] of [[6.4, 22, 'E'], [30.6, 44, 'W'], [6.4, 5, 'E'], [18.2, 52, 'E']]) {
      const inward = face === 'E' ? 1 : -1;
      CHAIR(u, v - 1.1, y, face, 0xc3b6a0); CHAIR(u, v + 1.1, y, face, 0xc3b6a0);
      ROUND(u + inward * .55, v, y, .42, .48, 'jwDarkMarble');
      FLOWER(u + inward * .55, v, y + .48, .24, [0x75835b, 0xc99468, 0xdfc6ad]);
    }
    B({ u: 30.7, v: 42.8, y, w: .9, d: 3.8, h: .82, mat: 'jwWalnut', top: 'jwDarkMarble' });
    for (let i = 0; i < 7; i++) {
      CY(30.7, 41.6 + i * .37, y + .84, .055, .13, { tex: 'glass', color: 0xe2ddd2 }, { seg: 8, solid: false });
      CY(30.7, 41.6 + i * .37, y + .836, .08, .01, 0xe7e0d4, { seg: 10, solid: false });
    }
    RAILBOX(ESC['5F'], y, 'n');
    // Keep the actual moving escalator; add the photographed green comb/landing indicators.
    for (const u of [26.85, 28.65]) {
      B({ u, v: 32.64, y: y + .035, w: .78, d: .16, h: .018, mat: { tex: 'emit', color: 0x42ce99 }, solid: false });
      for (const du of [-.46, .46]) B({ u: u + du, v: 32.95, y: y + .12, w: .035, d: .6, h: .055, mat: { tex: 'emit', color: 0x42ce99 }, solid: false });
    }
    SG('그랜드 볼룸', { u: 30.3, v: 30.1, y: y + 1.55, w: 0.8, h: 0.32, f: 'S', bg: '#382e28', fg: '#e6dcc7' });
    DOORP(4.93, 20, y, 'E', 1.2, 0x68513c); DOORP(4.93, 24, y, 'E', 1.2, 0x68513c);
    SG('화장실', { u: 5.02, v: 22, y: y + 1.5, w: 0.45, h: 0.23, f: 'E', bg: '#382e28', fg: '#eee5d5' });
    MAN(12, 17.7, y, { shirt: 0x26252a }); MAN(24.5, -28, y, { shirt: 0x5b4d44 });
    SUBZ('방명록 · 축의금 접수', '5F', '웨딩 리셉션', [16.2, 24.6, 30.2, 28.2]);
    SUBZ('웨딩 무대', '5F', '그랜드 볼룸 · 플라워 월', [-24, 0, -4, 5]); SUBZ('버진로드 21m', '5F', '그랜드 볼룸', [-15.5, 5, -12.5, 26]);
    SUBZ('그랜드 볼룸 포이어', '5F', '푸른 추상 카펫 · 브론즈 격자 천장 · 리셉션', [3, 0, 33, 60.4]);
    // The removed speculative bridal flower wall consumed 24 random values.
    // Preserve the existing rooftop tree heights and basement vehicle layout downstream.
    for (let i = 0; i < 24; i++) rnd();
  }

  // =====================================================================
  // 6F — 볼룸 상부 · 직원 구역
  // =====================================================================
  function floor6() {
    const y = Y['6F'], yc = NEXT['6F'] - 0.3, WH = 0xe4e0d8;
    BOH([-33.1, 0, -19.3, 32], y, yc - y); BOH([-33.1, 32, 4.9, 60.4], y, yc - y);
    setFit(0,1,30.2,.5);
    BOH([21, 20, 33.1, 44], y, yc - y, 0xb9b4ac); BOH([20, 44, 33.1, 60.4], y, yc - y);
    SG(['기계실 · 전기실'], { u: 20.9, v: 32, y: y + 2.6, w: 2.4, h: 0.38, f: 'W', bg: '#333', fg: '#fff' }); DOORP(20.93, 28, y, 'W', 1.6, 0x8c867c);
    SG(['직원 휴게실'], { u: 20.9, v: 52, y: y + 2.6, w: 2.0, h: 0.38, f: 'W', bg: '#333', fg: '#fff' }); DOORP(19.93, 50, y, 'W', 1.2, 0x8c867c);
    HP({ tex: 'concrete', color: 0xd6d2ca }, [3, -56, 33.1, 60.4], y + 0.008);
    // ballroom roof void: catwalk edge + plant sign
    SG(['볼룸 천장 설비 구역'], { u: 3.35, v: -33, y: y + 2.0, w: 3.2, h: 0.4, f: 'E', bg: '#333', fg: '#fff' });
    // room partitions (corridors: u 18–21 north-south, v -30…-24 east-west)
    const room = (u0, v0, u1, v1, name, sub, doorSide, at) => {
      const ops = [{ at, w: 3.0, y0: y, y1: y + 2.4 }];
      if (doorSide === 'E') { WL(u1, v0, u1, v1, y, yc, { mat: WH, thick: 0.15, openings: ops }); SG([name], { u: u1 + 0.1, v: v0 + at, y: y + 2.7, w: 2.2, h: 0.36, f: 'E', bg: '#333', fg: '#fff' }); }
      if (doorSide === 'W') { WL(u0, v0, u0, v1, y, yc, { mat: WH, thick: 0.15, openings: ops }); SG([name], { u: u0 - 0.1, v: v0 + at, y: y + 2.7, w: 2.2, h: 0.36, f: 'W', bg: '#333', fg: '#fff' }); }
      if (doorSide === 'S') { WL(u0, v1, u1, v1, y, yc, { mat: WH, thick: 0.15, openings: ops }); SG([name], { u: u0 + at, v: v1 + 0.1, y: y + 2.7, w: 2.2, h: 0.36, f: 'S', bg: '#333', fg: '#fff' }); }
      if (doorSide === 'N') { WL(u0, v0, u1, v0, y, yc, { mat: WH, thick: 0.15, openings: ops }); SG([name], { u: u0 + at, v: v0 - 0.1, y: y + 2.7, w: 2.2, h: 0.36, f: 'N', bg: '#333', fg: '#fff' }); }
      SUBZ(name, '6F', sub, [u0, v0, u1, v1]);
    };
    // 연회 창고 (NW): stacked banquet chairs, round table tops on dollies, carts
    WL(4.9, -30, 18, -30, y, yc, { mat: WH, thick: 0.15 });
    room(4.9, -60.4, 18, -30, '연회 창고', '연회 의자 · 원탁 · 무대 자재', 'E', 20);
    for (let u = 6.5; u <= 16; u += 1.6) for (let v = -54; v <= -44; v += 2.5) for (let k = 0; k < 6; k++) B({ u, v, y: y + k * 0.22, w: 0.5, d: 0.5, h: 0.2, mat: k % 2 ? IVORY : 0xc9a85c, solid: k === 0 });
    for (let i = 0; i < 5; i++) { B({ u: 7 + i * 2.1, v: -37, y, w: 1.4, d: 0.6, h: 0.12, mat: 0x5a5a5a }); for (let k = 0; k < 4; k++) B({ u: 7 + i * 2.1, v: -37.2 + k * 0.12, y: y + 0.12, w: 1.8, d: 0.06, h: 1.8, mat: 0xa88a62, solid: false }); }
    B({ u: 12, v: -33, y, w: 6, d: 1.2, h: 0.75, mat: 0x6b4a32 }); B({ u: 12, v: -33, y: y + 0.75, w: 5.8, d: 1.0, h: 0.06, mat: 0xd8d0c4, solid: false });
    // 린넨실 (NE): shelving with folded linen + linen carts
    WL(21, -30, 33.1, -30, y, yc, { mat: WH, thick: 0.15 });
    room(21, -60.4, 33.1, -30, '린넨실', '테이블 린넨 · 객실 리넨', 'W', 20);
    for (const u of [24, 28, 32.3]) { B({ u, v: -43, y, w: 0.6, d: 22, h: 2.4, mat: 0x9a968e, skip: ['bottom'] }); for (let k = 0; k < 4; k++) for (let v = -53; v <= -33; v += 1.25) B({ u: u - 0.31, v, y: y + 0.3 + k * 0.55, w: 0.04, d: 1.0, h: 0.3, mat: [0xfbfaf6, 0xf2ede4, 0xe8c8c8, 0xdce4ec][(k + Math.round(v)) & 3], solid: false }); }
    for (const v of [-50, -45, -40]) { B({ u: 22.3, v, y: y + 0.15, w: 0.9, d: 1.4, h: 0.85, mat: 0x5a6a7a, solid: false }); B({ u: 22.3, v, y: y + 1.0, w: 0.8, d: 1.3, h: 0.25, mat: 0xfbfaf6, solid: false }); }
    // 연회 조정실 (W, office) + 직원 탈의실 (E)
    WL(4.9, -4, 8.85, -4, y, yc, { mat: WH, thick: 0.15 }); WL(15.85, -4, 18, -4, y, yc, { mat: WH, thick: 0.15 }); WL(4.9, -24, 18, -24, y, yc, { mat: WH, thick: 0.15 }); WL(21, -24, 33.1, -24, y, yc, { mat: WH, thick: 0.15 });
    room(4.9, -24, 18, -4, '연회 조정실', '연회 운영 · 행사 조정', 'E', 10);
    for (const u of [7.5, 11, 14.5]) for (const v of [-20, -15, -10]) { if (v === -10 && u > 8.85) continue; /* inside the stair core */ B({ u, v, y, w: 1.4, d: 0.75, h: 0.74, mat: 0xe8e0d0 }); B({ u, v: v - 0.25, y: y + 0.74, w: 0.6, d: 0.05, h: 0.38, mat: 0x1a1d22, solid: false }); B({ u, v: v + 0.65, y, w: 0.5, d: 0.5, h: 0.46, mat: 0x2b2b2b, solid: false }); }
    B({ u: 5.1, v: -14, y: y + 0.9, w: 0.06, d: 4, h: 1.6, mat: 0xf6f6f2, solid: false }); SG(['오늘의 연회 · 그랜드 볼룸 13:00', '살롱 1 10:00 · 살롱 4 12:00'], { u: 5.2, v: -14, y: y + 1.7, w: 3.6, h: 0.9, f: 'E', bg: '#f6f6f2', fg: '#333' });
    MAN(7.5, -19.35, y, { sit: true, rotY: FACE.N, shirt: 0x1d2433 }); MAN(14.5, -14.35, y, { sit: true, rotY: FACE.N, shirt: 0xf2f2f2 });
    WL(21, -4, 33.1, -4, y, yc, { mat: WH, thick: 0.15 });
    room(21, -24, 33.1, -4, '직원 탈의실', '사물함 · 샤워실', 'W', 4);
    for (const v of [-21, -15, -9]) { B({ u: 27, v, y, w: 10, d: 0.6, h: 1.95, mat: 0x7d8a96 }); for (let u = 22.6; u < 32; u += 0.55) B({ u, v: v - 0.31, y: y + 0.1, w: 0.02, d: 0.02, h: 1.75, mat: 0x4a5560, solid: false }); B({ u: 27, v: v + 1.4, y, w: 8, d: 0.4, h: 0.45, mat: 0xb98f63 }); }
    // 세탁물 집하장 (E middle)
    room(21, -4, 33.1, 20, '세탁물 집하장', '객실 · 연회 세탁물', 'W', 12);
    for (let i = 0; i < 8; i++) { const u = 23 + (i % 4) * 2.4, v = 0 + Math.floor(i / 4) * 6; B({ u, v, y: y + 0.15, w: 1.0, d: 1.6, h: 0.9, mat: 0xd0d4d8, solid: false }); B({ u, v, y: y + 1.05, w: 0.9, d: 1.5, h: 0.2, mat: [0xfbfaf6, 0xe8e2d8][i & 1], solid: false }); }
    for (let i = 0; i < 4; i++) { const v = 8 + i * 2.6; B({ u: 32, v, y, w: 1.6, d: 1.4, h: 1.5, mat: 0xc8ccd0 }); CY(31.18, v, y + 0.6, 0.35, 0.05, 0x2b2b2b, { seg: 12, solid: false }); }
    // 직원 식당 (SW)
    WL(4.9, 40, 20, 40, y, yc, { mat: WH, thick: 0.15, openings: [{ at: 9, w: 2.4, y0: y, y1: y + 2.6 }] });
    WL(20, 40, 20, 60.4, y, yc, { mat: WH, thick: 0.15 });
    SG(['직원 식당'], { u: 13.9, v: 39.9, y: y + 2.9, w: 2.2, h: 0.4, f: 'N', bg: '#333', fg: '#fff' });
    HP({ tex: 'tile', color: 0xe6e2da }, [4.9, 40, 20, 60.4], y + 0.012);
    B({ u: 6, v: 50, y, w: 1.0, d: 14, h: 0.95, mat: 0xb8bcc0, top: 0xd8dcdf }); B({ u: 5.6, v: 50, y: y + 0.95, w: 0.5, d: 13, h: 0.45, mat: GL, solid: false });
    for (let j = 0; j < 8; j++) B({ u: 6.1, v: 44 + j * 1.6, y: y + 0.95, w: 0.6, d: 0.9, h: 0.08, mat: [0xd9a46a, 0x9fc06a, 0xe8d6b8, 0xc8553a][j & 3], solid: false });
    for (let u = 9.5; u <= 18; u += 3) for (let v = 43; v <= 58; v += 3.2) TABLE(u, v, y, { square: true, r: 0.55, chairs: 4, chair: 0x8a8a8a, top: 0xf2f2f2 });
    CROWD([8, 42, 19, 59], y, 12, 601); MAN(5.3, 47, y, { shirt: 0xf2f2f2, rotY: FACE.E });
    SUBZ('직원 식당', '6F', '직원 전용 · 조식 · 중식 · 석식', [4.9, 40, 20, 60.4]);
    SG(['STAFF ONLY · 직원 전용'], { u: 6.6, v: 22.0, y: y + 2.6, w: 3.0, h: 0.4, f: 'S', bg: '#333', fg: '#fff' });
    LIGHTS([3, -60.4, 33, 60.4], yc, 4, 0.7, 0xf2f6ff, (u, v) => inR(u, 30.2 + .5 * v, [8.8, 24.2, 15.9, 39.5], 0.6) || inR(u, v, [20, 20, 33, 60.4]) || u < 4.9);
    MAN(19.5, -27, y, { shirt: 0x1d2433 }); MAN(19.5, 10, y, { shirt: 0xf2f2f2 }); MAN(26, -27, y, { shirt: 0x2b3a55 });
    SUBZ('직원 복도', '6F', '연회 지원 동선', [18, -30, 21, 40], NEXT['6F']);
    fit=ID;
  }

  // =====================================================================
  // 7F — JW 가든 (포디움 옥상) · 더 마고 그릴 · 모보 바
  // =====================================================================
  function floor7() {
    const y = Y['7F'], yc = NEXT['7F'] - 0.3;
    // ---- pavilion interior (tower footprint) ----
    WL(-7.85, 22, 15.85, 22, y, yc, { mat: WALNUT, mat2: WALNUT, openings: [{ at: 8, w: 3, y0: y, y1: y + 2.8 }] });
    WL(-7.85, 40, 15.85, 40, y, yc, { mat: WALNUT, mat2: WALNUT, openings: [{ at: 10, w: 3, y0: y, y1: y + 2.8 }] });
    // MOBO bar (north)
    HP({ tex: 'jwLoungeStone', color: 0xb6ac98, gloss:.27 },[-7.85,6.1,15.85,22],y+.013);
    registerMobo(baseKit,{P,rect:RECT,angle:R,y});
    const invisibleBar=['top','bottom','n','s','e','w'];
    B({u:12,v:14.25,y,w:1.07,d:10.13,h:1.074,mat:WALNUT,skip:invisibleBar});
    B({u:14.54,v:14.25,y,w:.86,d:10.14,h:1.03,mat:WALNUT,skip:invisibleBar});
    for(const x of moboChairs)B({u:11.01,v:14.25-x,y,w:.48,d:.48,h:.766,mat:WALNUT,skip:invisibleBar});
    for(const u of [8.22,10.53,12.84])B({u,v:20.70,y,w:2.26,d:.47,h:2.57,mat:WALNUT,skip:invisibleBar});
    for (const v of [9,14,19]){
      SOFA(-6.6,v,y,3.2,'E',0x635347);
      TABLE(-4.6,v,y,{r:.45,chairs:0,h:.50,top:0x947f69});
    }
    SG(['MOBO BAR'], { u: 4, v: 21.75, y: y + 3.6, w: 4.5, h: 0.7, f: 'N', bg: '#6b4a32', fg: '#e0b870', sub: '모보 바' });
    LIGHTS([-7.85, 6.1, 15.85, 22], yc, 3.2, 0.3, 0xffc880);
    CROWD([-3.8, 8, 8.2, 20], y, 6, 701);
    SUBZ('모보 바', '7F', '바 · 칵테일 · 야외 테라스', [-8, 6, 16, 22]);
    // foyer and wine cellar
    HP({ tex: 'darkstone', color: 0x7c7064 }, [-7.85, 22, 8.85, 40], y + 0.01);
    WL(-1, 24, -1, 38, y, y + 3.4, { mat: GL, thick: 0.05, openings: [{ at: 7, w: 1.4, y0: y, y1: y + 2.4 }] });
    WL(-7.85, 24, -1, 24, y, y + 3.4, { mat: GL, thick: 0.05 }); WL(-7.85, 38, -1, 38, y, y + 3.4, { mat: GL, thick: 0.05 });
    const cellarRacks=registerCellar(baseKit,{P,rect:RECT,angle:R,y});
    const unseen=['top','bottom','n','s','e','w'];
    for(const [u,v,turn] of cellarRacks){
      const end=turn===R||turn===R+Math.PI;
      B({u,v,y,w:end?1.96:.53,d:end?.53:1.96,h:2.43,mat:0x302927,skip:unseen});
    }
    B({u:-4.43,v:32.76,y,w:1.14,d:.61,h:.88,mat:0xb99d73,skip:unseen});
    for(const v of [26.25,35.51])B({u:-4.43,v,y,w:1.16,d:.44,h:.74,mat:0xb98e65,skip:unseen});
    SG(['WINE CELLAR'], { u: -0.9, v: 31, y: y + 3.0, w: 2.6, h: 0.4, f: 'E', bg: '#1f1a16', fg: '#e0b870', sub: '더 마고 그릴 · 와인 셀러' });
    SUBZ('와인 셀러', '7F', '더 마고 그릴', [-8, 24, -1, 38]);
    B({ u: 4.5, v: 31, y, w: 0.8, d: 1.4, h: 1.15, mat: WALNUT }); MAN(5.3, 31, y, { shirt: 0x1d2433, rotY: FACE.W });
    SG(['← THE MARGAUX GRILL', 'MOBO BAR →'], { u: 8.75, v: 31, y: y + 2.4, w: 2.4, h: 0.9, f: 'W', bg: '#1f1a16', fg: '#e0b870' });
    // The Margaux Grill (south)
    HP({ tex: 'tile', color: 0xcbb9a7 }, [-7.85, 40, 15.85, 57.9], y + 0.01);
    B({ u: 11.6, v: 49, y, w: 1.2, d: 14, h: 1.0, mat: 0x2a2018, top: 0x4a4a4a });
    B({ u: 14.6, v: 49, y, w: 2.2, d: 14, h: 0.95, mat: 0x5a5a5a, top: 0x3a3a3a });
    // Keep the existing collision volume. Its old solid front hid the entire fire.
    B({u:14.6,v:49,y:y+.95,w:1.6,d:3,h:.7,mat:0x2a2a2a,skip:['top','bottom','n','s','e','w']});
    registerMargauxHearth(baseKit,{P,rect:RECT,angle:R,y});
    for (const v of [43.5, 47, 51, 54.5]) MAN(13.6, v, y, { shirt: 0xf2f2f2, rotY: FACE.W });
    // The architect's 7F photographs show cream banquettes enclosed by oak
    // returns and individual bronze lanterns. Keep the eastern kitchen aisle clear.
    const tableDepths=[43.5,47.5,51.5,55.5];
    for(const v of tableDepths){
      fixture('booth',-6.5,v,y,-Math.PI/2);
      B({u:-6.5,v,y,w:.85,d:2.38,h:.50,solid:true,skip:['top','bottom','n','s','e','w']});
      TABLE(-5.5,v,y,{square:true,r:.5,chairs:0,top:0xcab49a});
      CHAIR(-4.64,v,y,'W',0x615244);
    }
    const diningRows=[-1.5,2.5,6.5].map(u=>{
      const row=[];
      for(const v of tableDepths){
        TABLE(u,v,y,{square:true,r:.5,chairs:0,top:0xcab49a});
        for(const [du,dv,angle] of [[0,.88,0],[-.88,0,-Math.PI/2],[0,-.88,Math.PI],[.88,0,Math.PI/2]]){
          const [x,z]=P(u+du,v+dv);
          row.push([x,y,z,R+angle]);
        }
      }
      return row;
    });
    DEC(()=>margauxChairs(baseKit,diningRows));
    fixture('display',6.05,40.23,y+.70);
    // Herb beds sit inside the existing lawn edge along the public garden path.
    for (const v of [13, 15, 17]) fixture('herbs', -13.5, v, y + .03, Math.PI / 2);

    SG(['THE MARGAUX GRILL'], { u: 3.5, v: 40.3, y: y + 3.6, w: 6.5, h: 0.65, f: 'S', bg: '#6b4a32', fg: '#e0b870', sub: '더 마고 그릴' });
    registerGardenWindow(baseKit,{P,rect:RECT,angle:R,y});
    CROWD([-7, 41, 9, 57], y, 16, 702);
    SUBZ('더 마고 그릴', '7F', '우드 파이어 그릴 · 스테이크', [-8, 40, 16, 58]);
    // ---- outdoor: JW 가든 on the podium roof ----
    // The physical roof and parapet end at v=0. Fit the garden to the
    // supported strip beside the pavilion and keep the north bar door clear.
    // The operator documents the garden and dining on 7F, not surveyed dimensions.
    const gy = y + 0.03;
    const roofSurface=(name,mat,rect,height)=>{
      baseKit.recordHotelRoof?.(name,mapPoly(RECT(...rect)),height,mat);
      HP(mat,rect,height);
    };
    roofSurface('모보 바 테라스',{ tex: 'wood', color: 0x9a7452 }, [-8, .45, 16, 5.9], gy);
    for (const [u, v] of [[-5, 2.8], [0, 2.5], [9, 2.5], [14, 2.8]]) { TABLE(u, v, y, { r: 0.5, chairs: 4, top: 0xeeeeee, chair: 0x2b2b2b }); CY(u, v, y + 0.74, 0.04, 1.6, 0xdddddd, { seg: 4, solid: false, caps: false }); CY(u, v, y + 2.3, 1.4, 0.06, 0xf2ede4, { seg: 10, solid: false }); }
    const lawns = [[-31, 8, -24, 56], [-17, 8, -12, 56], [19, 8, 31, 56]];
    for (const r of lawns) { roofSurface('정원 잔디',{ tex: 'grass', color: 0x8db86a }, r, gy); const [a, b, c, d] = r; for (const [p, q, s, t] of [[a, b, c, b], [a, d, c, d], [a, b, a, d], [c, b, c, d]]) { const horiz = q === t; B({ u: (p + s) / 2, v: (q + t) / 2, y, w: horiz ? Math.abs(s - p) : 0.5, d: horiz ? 0.5 : Math.abs(t - q), h: 0.55, mat: 0x4e7a3c, top: 0x5a8a44 }); } }
    roofSurface('정원 산책로',{ tex: 'darkstone', color: 0xc9bfae }, [-23.6, 5.5, -17.4, 57], gy + 0.005);
    // Night: the garden has no roof, so only registered lamps light it. Slim post lamps stand in the
    // lawn kerbs beside the promenade and the perimeter paving (positions are inferred, not surveyed).
    // The two posts on the south perimeter paving stand clear of the kerbs: over the street lamps below,
    // the night light gives a surface only the lamps whose foot is on its own level, and a lamp on a
    // kerb counts as standing on the kerb top, so without them the paving and lawns there stay black.
    for (const [u, v] of [[-31, 8], [-31, 24], [-31, 40], [-31, 56], [-24, 8], [-24, 24], [-24, 40], [-24, 56], [-17, 16], [-17, 32], [-17, 48], [-12, 8], [-12, 24], [-12, 40], [-12, 56], [-28, 58.5], [-14.5, 58.5]]) {
      CY(u, v, y, 0.05, 4, 0x3b302a, { seg: 6, solid: false });
      CY(u, v, y + 4, 0.16, 0.18, { tex: 'emit', color: 0xfff0d0 }, { seg: 8, solid: false });
      const [lx, lz] = P(u, v); baseKit.streetLight?.(lx, y + 4.05, lz, .23);
    }
    // 0.55 m, like the lawn kerbs: taller than a footstep, so nobody walks across the water.
    B({ u: -20.5, v: 31, y, w: 3.1, d: 17, h: 0.55, mat: STONE, top: STONE, solid: true, skip: [] });
    roofSurface('리플렉팅 풀','water', [-21.85, 23, -19.15, 39], y + 0.57);
    for (let i = 0; i < 6; i++) CY(-21.3 + (i % 3) * .8, 27 + Math.floor(i / 3) * 8, y + 0.5, 0.08, 0.9, { tex: 'emit', color: 0xdff2ff }, { seg: 6, solid: false });
    const trees = [];
    for (let v = 12; v <= 52; v += 8) {
      trees.push([-27.5,v,'zelkova'],[-14.5,v,'cherry'],[25,v,'zelkova']);
    }
    for (const [u, v, kind] of trees) TREE(u, v, y + 0.55, { h: 4.5 + rnd() * 2, kind });
    for (const [u, v, f] of [[-23.3, 46, 'E'], [-17.7, 46, 'W'], [-23.3, 18, 'E'], [-17.7, 18, 'W'], [-9.3, 30, 'W'], [17.4, 30, 'E']]) { B({ u, v, y, w: f === 'E' || f === 'W' ? 0.6 : 2, d: f === 'E' || f === 'W' ? 2 : 0.6, h: 0.45, mat: { tex: 'wood', color: 0x9a7452 } }); }
    // pergola over the terrace edge
    for (let u = -7; u <= 15; u += 5.5) for (const v of [.65, 5.5]) if (!(v > 0 && Math.abs(u - 4) < 2)) CY(u, v, y, 0.12, 3, 0x3b302a, { seg: 6 });
    for (let u = -7.5; u <= 15.5; u += 0.9) B({ u, v: 3.1, y: y + 3, w: 0.12, d: 5.3, h: 0.18, mat: 0x3b302a, solid: false });
    B({ u: -20.5, v: 56.8, y, w: 4.4, d: 0.6, h: 1.2, mat: { tex: 'jwStone' } }); SG(['JW 가든'], { u: -20.5, v: 56.45, y: y + 0.8, w: 3.4, h: 0.5, f: 'N', bg: '#d9ccb6', fg: '#5a4630' });
    SG(['JW GARDEN'], { u: -20.5, v: 7, y: y + 2.4, w: 3.2, h: 0.45, f: 'N', bg: '#2b241d', fg: '#efe2c4', twoSided: true });
    CROWD([-23.5, 9, -17.5, 22], y, 10, 703); CROWD([-7, 1, 15, 5], y, 8, 704);
    SUBZ('리플렉팅 풀', '7F', 'JW 가든 수경 시설', [-22.05, 22.5, -18.95, 39.5]); SUBZ('모보 바 테라스', '7F', '파라솔 좌석 · 퍼골라', [-8, .45, 16, 5.9]); SUBZ('정원 산책로', '7F', 'JW 가든', [-23.6, 5.5, -17.4, 57]);
    // Guests view the grill across the serving counter. Keep the existing
    // floor area and include its spectator bay rather than dropping them behind the counter.
    const [guestX,guestZ]=P(9.22,47.1);
    const hearthFront=[[10.8,41],[15.85,41],[15.85,57],[10.8,57],[10.8,48.35],
      [8.92,48.35],[8.92,46.65],[10.8,46.65]];
    K.zone({name:'그릴 오픈 키친',floor:'7F',sub:meta.name+' · 더 마고 그릴 · 우드 파이어',
      poly:hearthFront.map(([u,v])=>P(u,v)),y0:y,y1:NEXT['7F'],priority:1,
      mapArrival:{x:guestX,z:guestZ,yaw:yawTo(14.6-9.22,49-47.1)}});
    SUBZ('JW 가든', '7F', '루프탑 정원 · 모보 바 테라스', [-33, .25, -8.1, 60.3]);
  }

  // =====================================================================
  // 8F — reception and The Lounge, photos 01–04. No sculpture/15 m atrium here.
  // =====================================================================
  function floor8() {
    const y = Y['8F'], yc = y + 5.2;
    registerLoungeService(K,P,R,y);
    HP({ tex: 'jwLoungeStone', gloss: .5 }, [-7.85, 6.15, 15.85, 57.85], y + .008, true, [ELH, STH]);
    // Separate rug islands preserve the polished honey-stone circulation between seating bays.
    HP('jwLoungeRug', [-7.4, 14.1, 2.3, 24.5], y + .018);
    HP('jwLoungeRug', [-7.4, 30.5, 1.2, 44.2], y + .018);
    HP(0x3a2b24, [-7.85, 6.1, 5.1, 48], yc - .02, false);
    // 01 is a ten-metre copper screen bay; 02 is the adjacent plain sheer-curtain bay.
    // Keeping them separate lets the piano and sofa read together against pale glazing.
    WL(-7.62, 6.5, -7.62, 47.8, y + .04, yc - .07, { mat: 'jwSheer', thick: .012, solid: false });
    // Full-height ribbons already reached this floor's soffit; finer, staggered copper strips
    // and a closer upward trace view recover the tall screen visible in photo 01.
    for (let v = 14.1, i = 0; v < 24.3; v += .052, i++) B({ u: -7.49 + Math.sin(i * 1.73) * .024, v, y: y + .035, w: .024, d: .026, h: 5.095, mat: { color: [0xb65a2c, 0x884023, 0xc3763f, 0x723a27][i % 4], gloss: .3 }, solid: false, skip: ['top', 'bottom'] });
    B({ u: -7.65, v: 27.15, y: yc - .08, w: .1, d: 41.3, h: .06, mat: 0x70513a, solid: false });
    B({ u: -7.3, v: 27.15, y: yc - .1, w: .06, d: 41.3, h: .025, mat: { tex: 'emit', color: 0xe3af6d }, solid: false });
    B({ u: -7.76, v: 27.15, y: y + 2.9, w: .035, d: 41.3, h: .5, mat: 0x3a2b24, solid: false });
    for (let v = 7; v < 48; v += 3) B({ u: -7.77, v, y, w: .03, d: .03, h: 5.1, mat: 0x302824, solid: false });
    // The pale upper curtain has a softly scalloped hem over the dark spandrel.
    for (let v = 6.5; v < 47.8; v += .12) {
      const vn = Math.min(v + .12, 47.8), a = P(-7.6, v), b = P(-7.6, vn);
      const hem = t => y + 3.48 + Math.cos((t - 6.5) * Math.PI * 4) * .065;
      DK.quad('jwSheer', [[a[0], hem(v), a[1]], [b[0], hem(vn), b[1]], [b[0], yc - .08, b[1]], [a[0], yc - .08, a[1]]], [EV[0], 0, EV[1]]);
    }
    const ring = (u, cv, cy, rv, ry, width, mat = 0xd0b78d, seg = 40) => {
      for (let i = 0; i < seg; i++) {
        const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
        const at = (t, rr) => { const p = P(u, cv + Math.cos(t) * (rv + rr)); return [p[0], y + cy + Math.sin(t) * (ry + rr), p[1]]; };
        DK.quad(mat, [at(a, -width / 2), at(b, -width / 2), at(b, width / 2), at(a, width / 2)], [EV[0], 0, EV[1]]);
      }
    };
    for (const v of [16.8, 21.2]) ring(-7.42, v, 3.4, 1.6, 1.6, .025, { color: 0x68402c, gloss: .3 }, 80);
    const rod = (a, b, radius, mat, seg = 5) => {
      const pa = P(a[0], a[2]), pb = P(b[0], b[2]);
      const A = new K.THREE.Vector3(pa[0], a[1], pa[1]), Bp = new K.THREE.Vector3(pb[0], b[1], pb[1]);
      const d = Bp.clone().sub(A).normalize(), ref = Math.abs(d.y) > .92 ? new K.THREE.Vector3(1, 0, 0) : new K.THREE.Vector3(0, 1, 0);
      const n = new K.THREE.Vector3().crossVectors(d, ref).normalize(), m = new K.THREE.Vector3().crossVectors(d, n).normalize();
      for (let i = 0; i < seg; i++) {
        const t = i / seg * Math.PI * 2, tn = (i + 1) / seg * Math.PI * 2;
        const offset = t => n.clone().multiplyScalar(Math.cos(t) * radius).addScaledVector(m, Math.sin(t) * radius);
        const oa = offset(t), ob = offset(tn), N = offset((t + tn) / 2).normalize();
        DK.quad(mat, [A.clone().add(oa).toArray(), Bp.clone().add(oa).toArray(), Bp.clone().add(ob).toArray(), A.clone().add(ob).toArray()], N.toArray());
      }
    };
    const goblet = (u, v, yy, scale = 1, mat = { tex: 'glass', color: 0xe1e7df }) => {
      CY(u, v, yy, .043 * scale, .008 * scale, mat, { seg: 10, solid: false });
      CY(u, v, yy + .008 * scale, .008 * scale, .085 * scale, mat, { seg: 6, solid: false });
      CONE(u, v, yy + .093 * scale, .022 * scale, .054 * scale, .085 * scale, mat, { seg: 12 });
      CY(u, v, yy + .178 * scale, .054 * scale, .048 * scale, mat, { seg: 12, solid: false, caps: false });
      CY(u, v, yy + .225 * scale, .055 * scale, .003 * scale, 0xd9dfd8, { seg: 12, solid: false, caps: false });
    };
    // 03: panelled walnut back wall, three densely stocked illuminated niche shelves.
    WL(-7.75, 6.35, 4.8, 6.35, y, yc, { mat: 'jwWalnut', thick: .1 });
    WL(4.8, 6.35, 4.8, 14, y, yc, { mat: 'jwWalnut', thick: .12 });
    for (let u = -7.7; u < 4.8; u += 1.4) B({ u, v: 6.46, y, w: .055, d: .06, h: 5.1, mat: 0x725139, solid: false });
    for (const yy of [1.4, 3.1, 4.8]) B({ u: -1.45, v: 6.46, y: y + yy, w: 12.4, d: .06, h: .055, mat: 0x725139, solid: false });
    B({ u: -2.1, v: 8.9, y, w: 9.2, d: .8, h: 1.02, mat: 0x242725, top: { tex: 'jwDarkMarble', gloss: .7 } });
    B({ u: -2.1, v: 8.9, y: y + 1.02, w: 9.35, d: .9, h: .075, mat: { tex: 'jwDarkMarble', gloss: .7 }, solid: false });
    for (let u = -6.6; u < 2.5; u += .22) B({ u, v: 9.32, y: y + .08, w: .035, d: .035, h: .9, mat: 0x151a18, solid: false });
    B({ u: -2.1, v: 7.15, y, w: 8.8, d: .9, h: .92, mat: 0x292b27, top: { tex: 'jwDarkMarble', gloss: .7 } });
    B({ u: -2.1, v: 6.51, y: y + 1.25, w: 5, d: .035, h: 1.35, mat: { tex: 'emit', color: 0xf3c98a }, solid: false });
    for (const u of [-4.64, .44]) B({ u, v: 6.69, y: y + 1.22, w: .08, d: .35, h: 1.43, mat: 0x4c3729, solid: false });
    B({ u: -2.1, v: 6.69, y: y + 2.6, w: 5.16, d: .35, h: .06, mat: 0x4c3729, solid: false });
    for (let row = 0; row < 3; row++) {
      const yy = y + 1.35 + row * .4;
      B({ u: -2.1, v: 6.76, y: yy, w: 5, d: .35, h: .035, mat: { tex: 'emit', color: 0xf7d8a0 }, solid: false });
      for (let i = 0; i < 40; i++) {
        const u = -4.5 + i * .123, v = 6.79, h = .26 + ((i * 7 + row) % 5) * .02;
        const bottle = { color: [0xb5842b, 0x687b4b, 0xc0c4b7, 0x77472d, 0xc7a55e][(i + row) % 5], gloss: .5 };
        const rr = .032 + (i % 3) * .005;
        CY(u, v, yy + .035, rr, h - .09, bottle, { seg: 10, solid: false });
        CONE(u, v, yy + h - .055, rr, .016, .025, bottle, { seg: 10 });
        CY(u, v, yy + h - .03, .016, .065, bottle, { seg: 8, solid: false });
        CY(u, v, yy + h + .032, .017, .015, i % 3 ? 0xbba05b : 0x344936, { seg: 8, solid: false });
        B({ u, v: v + .048, y: yy + .08, w: .065, d: .004, h: .075, mat: 0xe4d9b8, solid: false, skip: ['top', 'bottom', 'n', 'e', 'w'] });
      }
    }
    for (const yy of [1.0, 1.2]) B({ u: -2.1, v: 6.83, y: y + yy, w: 5, d: .42, h: .025, mat: { tex: 'glass', color: 0xc5d2c9 }, solid: false });
    for (let i = 0; i < 30; i++) {
      const u = -4.4 + i * .16;
      CY(u, 6.89, y + 1.025, .048, .145, { tex: 'glass', color: 0xe5e0d5 }, { seg: 6, solid: false, caps: false });
    }
    // 03 foreground: full spirit bottles, a wooden tasting tray and stainless service pitchers.
    for (const [i, u] of [-5.55, -4.85, -3.85].entries()) {
      const col = { color: [0x98a675, 0xbca55b, 0x70412b][i], gloss: .5 }, h = [.37, .32, .41][i];
      CY(u, 8.82, y + 1.1, .078, h * .68, col, { seg: 14, solid: false });
      CONE(u, 8.82, y + 1.1 + h * .68, .078, .031, .055, col, { seg: 14 });
      CY(u, 8.82, y + 1.155 + h * .68, .031, h * .32 - .055, col, { seg: 10, solid: false });
      CY(u, 8.82, y + 1.1 + h, .034, .024, i ? 0x312a22 : 0xddd8c7, { seg: 10, solid: false });
      B({ u, v: 8.9, y: y + 1.17, w: .11, d: .007, h: .12, mat: i === 2 ? 0xe8ddc9 : 0xf0ead7, solid: false });
      B({ u, v: 8.905, y: y + 1.19, w: .06, d: .004, h: .016, mat: i === 2 ? 0x6f382b : 0x68848b, solid: false });
    }
    B({ u: -2.1, v: 9.0, y: y + 1.1, w: 1.15, d: .52, h: .035, mat: 0xb68c5e, solid: false });
    for (const u of [-2.67, -1.53]) B({ u, v: 9.0, y: y + 1.135, w: .018, d: .52, h: .025, mat: 0xd0a273, solid: false });
    for (let i = 0; i < 6; i++) {
      const u = -2.48 + (i % 3) * .37, v = 8.85 + Math.floor(i / 3) * .27;
      CY(u, v, y + 1.138, .045, .012, 0xdfd6bc, { seg: 12, solid: false });
      CY(u, v, y + 1.15, .046, .1, { tex: 'glass', color: 0xdce4dc }, { seg: 12, solid: false, caps: false });
      CY(u, v, y + 1.15, .039, .025, 0xc59a4f, { seg: 12, solid: false });
    }
    for (const [i, u] of [.15, .62, 1.16, 1.74].entries()) {
      const h = [.26, .31, .24, .29][i], vv = i % 2 ? 8.82 : 9.04, metal = { tex: 'metal', color: 0xc3c7c3, gloss: .7 };
      CONE(u, vv, y + 1.1, .095, .067, h, metal, { seg: 16 });
      CY(u, vv, y + 1.1 + h, .073, .012, metal, { seg: 16, solid: false, caps: false });
      for (let j = 0; j < 10; j++) {
        const t = -.5 * Math.PI + j / 10 * Math.PI, tn = -.5 * Math.PI + (j + 1) / 10 * Math.PI;
        rod([u + .071 + Math.cos(t) * .07, y + 1.1 + h * .54 + Math.sin(t) * h * .31, vv], [u + .071 + Math.cos(tn) * .07, y + 1.1 + h * .54 + Math.sin(tn) * h * .31, vv], .009, metal, 6);
      }
    }
    for (const u of [-6.05, -5.8, -1.13, -.85]) goblet(u, 9.17, y + 1.1);
    for (const u of [-5.8, -5.52, -5.24]) goblet(u, 7.25, y + .93, .92);
    for (const u of [-5.5, -3.25, -.95, 1.3]) {
      CY(u, 7.3, yc - .09, .1, .045, { color: 0x38271e, gloss: .3 }, { seg: 16, solid: false });
      CY(u, 7.3, yc - .095, .053, .008, { tex: 'emit', color: 0xffd7a1 }, { seg: 16, solid: false });
    }
    MAN(-.4, 8.0, y, { shirt: 0x2c2925, rotY: FACE.S });
    SG('THE LOUNGE', { u: 4.65, v: 12.6, y: y + 1.6, w: .95, h: .22, f: 'S', bg: null, fg: '#c7a573', bold: false });
    // The bench remains separate from the curved piano rim on the same rug.
    const [pianoX,pianoZ]=P(-4.8,41.0);
    B({u:-4.8,v:42.8,y:y+.42,w:.85,d:.38,h:.1,mat:0,skip:['top','bottom','n','s','e','w']});
    placePiano(K,pianoX,y,pianoZ,R);
    // The hotel's public gallery shows a tied, mauve interior drape behind
    // the oatmeal sofa. The returns sit within the seating area, clear of the aisle.
    const [drapeX,drapeZ]=P(-4.74,30.58);
    placeDrapery(K,drapeX,y,drapeZ,R);
    // 02: the piano and oatmeal L-sofa share one continuous rug, with copper/burgundy cushions.
    const [sofaX,sofaZ]=P(-3.65,34.35);
    for(const [u,v,w,d] of [[-6.35,34.8,.9,7.2],[-3.6,31.35,6.25,.9]]){
      B({u,v,y,w,d,h:.42,mat:0,skip:['top','bottom','n','s','e','w']});
    }
    placeCornerSofa(K,sofaX,y,sofaZ,R);
    // Photo 02 has an oval pale stone top overlapping a rectangular orange-walnut table.
    // Preserve both pieces, their flowers and the continuous rug beneath the sofa/piano.
    const oval = Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2; return P(-3.6 + Math.cos(t) * .78, 34.15 + Math.sin(t) * 1.12); });
    DK.prism(oval, y + .385, y + .44, { mat: { tex: 'marble', color: 0xd7c7ae, gloss: .5 }, solid: false });
    CY(-3.6, 34.15, y + .025, .065, .36, { color: 0x403027, gloss: .3 }, { seg: 12, solid: false });
    B({ u: -3.6, v: 34.15, y: y + .025, w: .65, d: 1.1, h: .045, mat: 0x30241e });
    B({ u: -3.45, v: 36.35, y: y + .35, w: 1.85, d: 1.25, h: .075, mat: { tex: 'wood', color: 0xb2713f, gloss: .3 }, solid: false });
    B({ u: -3.45, v: 36.35, y: y + .35, w: 1.87, d: 1.27, h: .018, mat: 0xbd8452, solid: false });
    B({ u: -3.45, v: 36.35, y, w: 1.35, d: .8, h: .35, mat: 0x27201b });
    FLOWER(-3.45, 36.35, y + .45, .23);
    fixture('tea',-3.8,36.66,y+.426,Math.PI/2,.85);
    for (const [u, v] of [[-4.0, 34.6], [-3.1, 35.95]]) {
      CY(u, v, y + .447, .1, .014, 0xf1ebde, { seg: 14, solid: false });
      CY(u, v, y + .461, .052, .062, 0xe7dfd1, { seg: 12, solid: false, caps: false });
      B({ u: u + .15, v, y: y + .447, w: .08, d: .16, h: .007, mat: 0xd9d2c4, solid: false });
    }
    // Photo 01's foreground leather is brown; photo 04's small tubs are grey taupe.
    const tub = (u, v, face, brown = false) => {
      const shell = brown ? 0x8b6048 : 0x8a7d80, seat = brown ? 0xa57958 : 0x9a8b8e, piping = brown ? 0x624431 : 0x71686e;
      const ang = face === 'E' ? Math.PI / 2 : -Math.PI / 2;
      const at = (a, r, yy) => { const du = Math.cos(a) * r, dv = Math.sin(a) * r; const p = P(u + du * Math.cos(ang) + dv * Math.sin(ang), v - du * Math.sin(ang) + dv * Math.cos(ang)); return [p[0], y + yy, p[1]]; };
      CY(u, v, y + .025, .42, .37, shell, { seg: 16, solid: true });
      CY(u, v, y + .395, .35, .075, seat, { seg: 16, solid: false });
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * 5 / 6 + i * Math.PI / 12, b = a + Math.PI / 12, mid = (a + b) / 2;
        const nu = Math.cos(mid - ang), nv = Math.sin(mid - ang);
        const n = [nu * EV[0] + nv * SV[0], 0, nu * EV[1] + nv * SV[1]];
        const ha = .72 + .19 * Math.sin(i / 16 * Math.PI), hb = .72 + .19 * Math.sin((i + 1) / 16 * Math.PI);
        DK.quad(shell, [at(a, .42, .35), at(b, .42, .35), at(b, .42, hb), at(a, .42, ha)], n);
        DK.quad(seat, [at(b, .34, .42), at(a, .34, .42), at(a, .34, ha), at(b, .34, hb)], n.map(v => -v));
        DK.quad(seat, [at(a, .34, ha), at(b, .34, hb), at(b, .42, hb), at(a, .42, ha)], [0, 1, 0]);
        for (const base of [.4, .55, .7]) {
          if (base + .14 > Math.min(ha, hb)) continue;
          DK.quad(piping, [at(a, .423, base), at(a + .018, .423, base), at(b, .423, base + .14), at(b - .018, .423, base + .14)], n);
          DK.quad(piping, [at(b, .423, base), at(b - .018, .423, base), at(a, .423, base + .14), at(a + .018, .423, base + .14)], n);
          DK.quad(piping, [at(a, .337, base), at(a + .014, .337, base), at(b, .337, base + .14), at(b - .014, .337, base + .14)], n.map(v => -v));
          DK.quad(piping, [at(b, .337, base), at(b - .014, .337, base), at(a, .337, base + .14), at(a + .014, .337, base + .14)], n.map(v => -v));
        }
      }
    };
    for (const [u, v] of [[-3.8, 20], [.4, 25.7], [.3, 28.6], [.5, 45.7], [1.6, 14.8]]) {
      ROUND(u, v, y, .62, .62, { tex: 'marble', color: 0xe8dcc8, gloss: .5 });
      tub(u - 1.1, v, 'E', v === 20 || v < 18); tub(u + 1.1, v, 'W', v === 20 || v < 18);
      if(v!==20&&v!==25.7) FLOWER(u, v, y + .63, .18, [0x763553, 0xa14f71, 0x567442]);
    }
    // Photos 01/04 show the fan-back cane chairs and dusty rose cushions.
    // Keep circulation in the normal build; the woven set is shared by the five seats.
    const loungeChairs = [[-6.6,15.45,1],[-6.6,18.1,1],[-6.6,20.75,1],[-6.6,23.4,1],[3.65,20.5,-1]];
    for (const [u,v] of loungeChairs) {
      B({u,v,y,w:.7,d:.8,h:.75,mat:0,solid:true,structural:true,skip:['top','bottom','n','s','e','w']});
    }
    K.detail({floor:'8F',y0:y,y1:yc,poly:RECT(-7.3,14.6,4.3,24.1),name:'더 라운지 · 라탄 좌석'}, () => placeLoungeChairs(K,loungeChairs.map(([u,v,face]) => {
      const [x,z] = P(u,v);
      return [x,y,z,R+(face < 0 ? Math.PI : 0)];
    })));
    for (const v of [16.77, 19.42, 22.07]) ROUND(-6.45, v, y, .3, .55, 0x1c1a18);
    // Photo 04's black lacquer screen and tub seats occupy the opposite end-wall corner.
    // This is kept clear of the frontal bar camera and of the central lift approach.
    WL(4.92, 14, 4.92, 24.1, y, yc, { mat: { tex: 'jwWalnut', gloss: .3 }, thick: .12 });
    for (let i = 0; i < 7; i++) {
      const v = 14 + i * .69;
      B({ u: 4.72, v, y, w: .72, d: .07, h: 2.65, r: Math.PI / 2 + (i % 2 ? .16 : -.16), mat: { color: i % 2 ? 0x171b1c : 0x0c1011, gloss: .7 }, solid: false });
      B({ u: 4.65, v: v + .1, y: y + .45, w: .014, d: .075, h: 1.8, mat: { color: i % 3 ? 0xc7c7bc : 0x7e8b8d, gloss: .7 }, solid: false });
    }
    B({ u: 4.0, v: 22.9, y, w: .65, d: 1.5, h: .82, mat: 'jwWalnut', top: { tex: 'jwDarkMarble', gloss: .7 } });
    for (let i = 0; i < 4; i++) goblet(3.95, 22.43 + i * .3, y + .83, .85);
    MAN(-4.9, 20, y, { sit: true, rotY: FACE.E, shirt: 0x65554b });
    MAN(1.5, 45.7, y, { sit: true, rotY: FACE.W, shirt: 0x90837a });
    LIGHTS([-7.4, 7, 4.6, 47], yc - .04, 2.6, .07, 0xf3d4a4);
    // Photos 07/08 confirm reception on 8F, beside The Lounge; exact desk positions remain approximate.
    for (const u of [7.6, 10.6, 13.6]) B({ u, v: 48.2, y, w: 2.5, d: .9, h: 1.08, mat: 'jwWalnut', top: 'jwHoney' });
    SG('체크인 · 체크아웃', { u: 10.6, v: 47.72, y: y + .78, w: 1.1, h: .16, f: 'N', bg: null, fg: '#e4d3b2', bold: false });
    WL(6, 53.5, 15.85, 53.5, y, yc, { mat: 'jwWalnut' });
    BOH([6, 53.6, 15.85, 57.9], y, 5.2);
    SG('JW MARRIOTT', { u: 10.9, v: 53.35, y: y + 2.5, w: 2.5, h: .36, f: 'N', bg: null, fg: '#c5aa7b' });
    MAN(10.6, 49.6, y, { shirt: 0x292623 });
    STR(4.1, 56.2, 4.1, 48.8, y, Y['9F'], 1.8);
    COVE([5.2, 6.2, 15.8, 24.1], yc);
    COVE([2.5, 39.6, 8.7, 48.5], yc);
    COVE([5.2, 24.2, 8.7, 39.5], y + 3.5);
    HP(0xe4dccd, [6, 48.5, 15.8, 53.5], yc, false);
    SUBZ('프런트 데스크', '8F', '체크인 · 체크아웃', [5.2, 44, 16, 53.5]);
    // The old map centre lay under the open lid. Aim across the keys from
    // the front corner of the same listening area, beside the bench.
    const [listenerX,listenerZ]=P(-3.74,43.14);
    K.zone({name:'그랜드 피아노',floor:'8F',sub:meta.name+' · 더 라운지',
      poly:RECT(-6,39.3,-3.6,43.3),y0:y,y1:NEXT['8F'],priority:1,
      mapArrival:{x:listenerX,z:listenerZ,yaw:yawTo(-1.06,-2.14)}});
    SUBZ('더 라운지 바', '8F', '대리석 바 · 월넛 패널', [-7.85, 6.1, 4.8, 13.4]);
    SUBZ('더 라운지', '8F', '구리빛 커튼 · 크림 소파 · 피아노', [-8, 14, 5.2, 48]);
    SUBZ('엘리베이터 홀', '8F', '객실 · 레스토랑 층 연결', [5.2, 24.2, 8.8, 39.5]);
    SUBZ('9F 라운지 계단', '8F', '이그제큐티브 라운지 연결', [3, 48.8, 5.2, 57]);
  }

  // =====================================================================
  // 9F–11F — 이그제큐티브 라운지 · 사무실 (2026 lift directory)
  // =====================================================================
  function floors9to11() {
    for (const k of ['9F', '10F', '11F']) {
      const y = Y[k], yc = NEXT[k] - 0.3;
      LIGHTS([2.5, 24.2, 8.8, 39.6], yc, 3.5, 0.6);
      if (k === '9F') {
        DETAIL(k, TW, '이그제큐티브 라운지 · 비즈니스 센터', () => {
        // 16: herringbone timber, blue rugs, ivory round tables and softly curved bucket chairs.
        RAILBOX([3.0, 48.8, 5.2, 57], y, 'n');
        WL(-7.85, 24.2, 8.85, 24.2, y, yc, { mat: 'jwWalnut', openings: [{ at: 13.55, w: 2.4, y0: y, y1: y + 2.6 }] });
        HP({ tex: 'jwChevron', gloss: .3 }, [-7.85, 6.1, 15.85, 24.2], y + 0.012);
        for (const r of [[-7.2, 7.8, 3.2, 14.2], [6.8, 7.7, 15.2, 13.8], [-7.2, 16.1, 3.2, 22.6], [6.8, 16.1, 15.2, 22.6]]) {
          const [a, b, c, d] = r, cu = (a + c) / 2, cv = (b + d) / 2, poly = [];
          for (let n = 0; n < 48; n++) { const angle = n / 48 * Math.PI * 2; poly.push(P(cu + Math.cos(angle) * (c - a) / 2, cv + Math.sin(angle) * (d - b) / 2)); }
          DK.hpoly('jwFoyerCarpet', poly, y + .018, true);
        }
        COVE([-7.8, 6.15, 15.8, 24.1], y + 3.45, 0xf1eee5);
        // 16: small recessed spots, flat cream ceiling and a continuous amber window cove.
        for (const u of [-7.53, 15.53]) {
          B({ u, v: 15.1, y: y + 3.2, w: .32, d: 17.7, h: .16, mat: 0xe8e1d2, solid: false });
          B({ u: u < 0 ? u + .17 : u - .17, v: 15.1, y: y + 3.32, w: .09, d: 17.65, h: .055, mat: { tex: 'emit', color: 0xffb65c }, solid: false });
          for (let v = 7.3; v < 24; v += 1.5) B({ u, v, y: y + .35, w: .08, d: .045, h: 2.8, mat: 0x8f918b, solid: false });
          B({ u, v: 15.1, y: y + .95, w: .19, d: 17.7, h: .065, mat: 0xe1ded3, solid: false });
        }
        for (const u of [-5.8, 1.9, 8.4, 13.8]) for (const v of [8.3, 13.1, 17.9, 22.7]) {
          CY(u, v, y + 3.405, .085, .018, 0xd8d5cb, { seg: 12, solid: false });
          CY(u, v, y + 3.397, .039, .014, { tex: 'emit', color: 0xffe4bb }, { seg: 10, solid: false });
        }
        // The photo wall is an open fine grid with heavier rails, framed glazed bays and a bronze doorway.
        for (const [a, b] of [[-7.65, 4.35], [7.05, 15.6]]) {
          SLATS('v', 23.95, a, b, y, 3.35, .13, { w: .022, d: .052 });
          for (let dy = .17; dy < 3.35; dy += .21) B({ u: (a + b) / 2, v: 23.9, y: y + dy, w: b - a, d: .035, h: .016, mat: 0x9b7c58, solid: false });
          for (const dy of [.08, .83, 1.58, 2.33, 3.27]) B({ u: (a + b) / 2, v: 23.87, y: y + dy, w: b - a, d: .045, h: .035, mat: 0x8d6f4f, solid: false });
          for (let u = a; u < b; u += 2.3) B({ u, v: 23.84, y, w: .07, d: .06, h: 3.35, mat: 0x73563e, solid: false });
        }
        for (const u of [4.43, 6.97]) B({ u, v: 24.03, y, w: .15, d: .22, h: 2.76, mat: 0x997b4b, solid: false });
        B({ u: 5.7, v: 24.03, y: y + 2.64, w: 2.69, d: .22, h: .12, mat: 0x997b4b, solid: false });
        const executiveTable = (u, v, r = .69, h = .73) => {
          B({ u, v, y, w: r * 1.35, d: r * 1.35, h, mat: 0, solid: true, skip: ['top', 'bottom', 'n', 's', 'e', 'w'] });
          CY(u + .23, v - .08, y + h + .012, .09, .012, 0xf0ebe0, { seg: 16, solid: false });
          CY(u + .23, v - .08, y + h + .024, .045, .075, 0xe9e4da, { seg: 12, solid: false, caps: false });
          CY(u + .23, v - .08, y + h + .025, .037, .055, 0x4d3020, { seg: 12, solid: false });
          B({ u: u + .29, v: v - .08, y: y + h + .043, w: .035, d: .026, h: .032, mat: 0xe9e4da, solid: false });
          B({ u: u - .23, v: v + .1, y: y + h + .012, w: .23, d: .15, h: .016, mat: 0x2f302d, solid: false });
          B({ u: u - .23, v: v + .06, y: y + h + .03, w: .23, d: .025, h: .22, mat: 0x2f302d, solid: false });
          SG('라운지 안내', { u: u - .23, v: v + .077, y: y + h + .14, w: .17, h: .085, f: 'S', bg: '#343530', fg: '#dcd7cb', bold: false });
        };
        // Staggered islands reproduce the overlapping seating in 16; u=4.4..6.7 remains the lift aisle.
        for (const [i,[u,v]] of executiveTables.entries()) {
          executiveTable(u,v,i%3 ? .67 : .77);
          const chairs=[[u-1.12,v,Math.PI/2],[u+1.12,v,-Math.PI/2]];
          if(i%3!==2)chairs.push([u,v-1.10,0]);
          for(const [cu,cv,angle] of chairs)B({u:cu,v:cv,y:y+.18,w:.66,d:.64,h:.62,r:angle,mat:0,solid:true,skip:['top','bottom','n','s','e','w']});
        }
        for (const [u, w, mat] of [[-4.5, 4.5, 0x78604e], [.3, 3.1, 0x8c6f61], [10.8, 4.8, 0x846957]]) {
          SOFA(u, 22.9, y, w, 'N', mat);
          for (let du = -w / 2 + .45; du < w / 2; du += .8) {
            B({ u: u + du, v: 22.88, y: y + .43, w: .73, d: .66, h: .1, mat, solid: false });
            B({ u: u + du, v: 23.17, y: y + .53, w: .42, d: .14, h: .36, r: du < 0 ? -.08 : .08, mat: du < 0 ? 0xd8c7a8 : 0x554439, solid: false });
          }
        }
        SG('이그제큐티브 라운지', { u: 7.5, v: 24.32, y: y + 1.5, w: 0.9, h: 0.28, f: 'S', bg: '#46382e', fg: '#dfd3bd' });
        // Photo 16: a blue-shirted guest working at the nearer window table.
        MAN(-.87, 10.7, y, { sit: true, rotY: FACE.E, shirt: 0x59758e, pants: 0x403c35 });
        B({ u: .13, v: 10.7, y: y + .775, w: .28, d: .34, h: .018, mat: { color: 0x424642, gloss: .3 }, solid: false });
        B({ u: .25, v: 10.7, y: y + .793, w: .025, d: .34, h: .24, mat: 0x303532, solid: false });
        B({ u: .232, v: 10.7, y: y + .82, w: .006, d: .29, h: .185, mat: 0x6d817e, solid: false });
        MAN(-5.92, 14.8, y, { sit: true, rotY: FACE.E, shirt: 0x59718b });
        MAN(-.87, 20.6, y, { sit: true, rotY: FACE.E, shirt: 0x463c35 });
        MAN(14.52, 10.4, y, { sit: true, rotY: FACE.W, shirt: 0xc6b9a5 });
        SUBZ('이그제큐티브 라운지', '9F', '창가 좌석 · 조식 · 해피아워', [-8, 6, 16, 24.2]);
        SUBZ('라운지 계단 홀', '9F', '8F 로비 연결 계단', [-7.85, 48, 5.2, 57.9]);
        // The directory confirms a business centre; these desks and the south waiting area are inferred.
        WL(5.2, 39.6, 15.85, 39.6, y, yc, { mat: 0xd6cbbb, thick: 0.15 });
        WL(5.2, 39.6, 5.2, 57.9, y, yc, { mat: 0xd6cbbb, thick: 0.15, openings: [{ at: 4.4, w: 1.6, y0: y, y1: y + 2.4 }] });
        SG('비즈니스 센터', { u: 5.07, v: 42.5, y: y + 1.5, w: 0.7, h: 0.25, f: 'W', bg: '#49392e', fg: '#e5dcca' });
        HP({ tex: 'jwChevron', gloss: .3 }, [5.3, 39.7, 15.8, 57.8], y + 0.012);
        COVE([5.3, 39.7, 15.8, 57.8], y + 3.45);
        for (const v of [42, 46.2, 50.4]) {
          B({ u: 14.7, v, y, w: 1.7, d: .8, h: .74, mat: 'jwWalnut', top: 'jwHoney' });
          B({ u: 14.93, v, y: y + .86, w: .055, d: .5, h: .36, mat: 0x333631, solid: false });
          B({ u: 14.89, v, y: y + .9, w: .012, d: .43, h: .28, mat: 0x65716d, solid: false });
          B({ u: 14.48, v, y: y + .75, w: .22, d: .44, h: .022, mat: 0x474944, solid: false });
          CHAIR(13.45, v, y, 'E', 0xb3a38d);
        }
        B({ u: 10.2, v: 55.3, y: y + .7, w: 4.1, d: 1.25, h: .07, mat: 'jwWalnut' });
        for (const u of [8.65, 11.75]) B({ u, v: 55.3, y, w: .1, d: .8, h: .7, mat: 0x3b3028, solid: false });
        for (const u of [9, 11.3]) for (const v of [54.1, 56.5]) CHAIR(u, v, y, v < 55 ? 'S' : 'N', 0xc5b79f);
        SOFA(-6.4, 44.7, y, 4, 'E', 0x877363);
        SOFA(-6.4, 53.9, y, 4, 'E', 0x877363);
        ROUND(-3.8, 44.7, y, .65, .45, 'jwHoney'); ROUND(-3.8, 53.9, y, .65, .45, 'jwHoney');
        for (const v of [44.7, 53.9]) {
          FLOWER(-3.8, v, y + .46, .24, [0x5f774c, 0xe0c4a2, 0x986f50]);
          CHAIR(-2.6, v, y, 'W', 0xc5b79f);
        }
        COVE([-7.8, 39.7, 2.75, 57.8], y + 3.45, 0xf1eee5);
        SUBZ('비즈니스 센터', '9F', '비즈니스 서비스', [5.2, 39.6, 15.85, 57.9]);
        });
        continue;
      }
      // 08 labels both floors as offices. Unphotographed offices stay undecorated.
      for (const [v0, v1] of [[6.2, 24], [39.7, 57.8]]) {
        WL(5.2, v0, 5.2, v1, y, yc, { mat: 0xccc0ac, thick: .15, openings: [{ at: 2, w: 1.4, y0: y, y1: y + 2.3 }] });
        SG('사무실', { u: 5.08, v: v0 + 3.2, y: y + 1.5, w: .42, h: .17, f: 'W', bg: '#514536', fg: '#ece4d6' });
        HP(0xe7dfd1, [5.3, v0, 15.8, v1], yc - .04, false);
      }
      COVE([-7.8, 6.2, 5, 57.8], yc - .05);
      SUBZ('사무실', k, '호텔 사무실', TW);
    }
  }

  // =====================================================================
  // 12F–32F — 객실층 (corridor template) + 객실 2006 (20F) fully modeled
  // =====================================================================
  function roomFloors() {
    const west = [[6.15, 13, 1, true]];
    for (let i = 2; i <= 10; i++) west.push([13 + (i - 2) * 4.444, 13 + (i - 1) * 4.444, i, false]);
    west.push([51, 57.85, 11, true]);
    const east = [[51, 57.85, 12, true], [45.5, 51, 13, false], [39.5, 45.5, 14, false], [18.5, 24.2, 17, false], [13, 18.5, 18, false], [6.15, 13, 19, true]];
    for (const n of ROOMF) {
      const y = Y[n + 'F'], yc = y + 3.3, show = n === 20;
      const dW = (a, b, s) => s ? b - 1.4 : b - 0.8;
      const showRoom = west[5]; // room 06
      WL(3, 6.15, 3, 57.85, y, yc, { mat: 0xdccbb0, thick: 0.15, openings: show ? [{ at: dW(showRoom[0], showRoom[1], false) - 6.15, w: 1.0, y0: y, y1: y + 2.25 }] : [] });
      WL(5.2, 6.15, 5.2, 24.2, y, yc, { mat: 0xdccbb0, thick: 0.15 }); WL(5.2, 39.5, 5.2, 57.85, y, yc, { mat: 0xdccbb0, thick: 0.15, openings: show ? [{ at: 44.7 - 39.5, w: 1.0, y0: y, y1: y + 2.25 }] : [] });
      WL(5.2, 24.2, 8.85, 24.2, y, yc, { mat: 0xdccbb0, thick: 0.15 }); if (!show) WL(5.2, 39.5, 8.85, 39.5, y, yc, { mat: 0xdccbb0, thick: 0.15 });   // lift hall ends: close off the east rooms
      for (const [a, b, no, suite] of west) {
        const v = dW(a, b, suite), num = `${n}${String(no).padStart(2, '0')}`;
        if (!(show && no === 6)) DOORP(3.09, v, y, 'E', suite ? 1.2 : 0.95, 0x5a3e2a, 2.3);
        SG([num], { u: 3.1, v: v + (suite ? -1.0 : -0.85), y: y + 1.55, w: 0.36, h: 0.17, f: 'E', bg: '#3a2c20', fg: '#e8d29a', pxPerM: 360 });
        if (!(show && no === 6)) SUBZS(`${num}호`, n + 'F', suite ? '스위트' : '디럭스', [-7.85, a, 3, b], y + 3.3);
      }
      for (const [a, b, no, suite] of east) {
        const v = dW(a, b, suite), num = `${n}${String(no).padStart(2, '0')}`;
        if (!(show && no === 14)) DOORP(5.11, v, y, 'W', suite ? 1.2 : 0.95, 0x5a3e2a, 2.3);
        SG([num], { u: 5.1, v: v + (suite ? -1.0 : -0.85), y: y + 1.55, w: 0.36, h: 0.17, f: 'W', bg: '#3a2c20', fg: '#e8d29a', pxPerM: 360 });
        if (!(show && no === 14)) SUBZS(`${num}호`, n + 'F', suite ? '스위트' : '디럭스', [5.2, a, 15.85, b], y + 3.3);
      }
      for (let v = 8; v < 57; v += 4) { const p = [P(3.6, v - 0.35), P(4.6, v - 0.35), P(4.6, v + 0.35), P(3.6, v + 0.35)]; K.quad({ tex: 'emit', color: 0xfff0d0 }, p.map(q => [q[0], yc - 0.02, q[1]]), [0, -1, 0]); }
      SUBZS('객실 복도', n + 'F', `${n}01–${n}19호`, [3, 6.15, 5.2, 57.85], y + 3.3);
      LIGHTS([5.2, 24.2, 8.8, 39.5], yc, 3.5, 0.6);
      SG([`${n}F`], { u: 3.1, v: 32, y: y + 1.9, w: 1.4, h: 0.8, f: 'E', bg: '#d8cab2', fg: '#7a5f40' });
      SG([`${n}01 – ${n}11  /  ${n}12 – ${n}19`], { u: 3.1, v: 32, y: y + 1.2, w: 2.4, h: 0.3, f: 'E', bg: '#dccbb0', fg: '#5a4630' });
      B({ u: 3.25, v: 32, y, w: 0.4, d: 1.6, h: 0.85, mat: WALNUT, top: 0xe8e0d0 });
      if (n % 3 === 0) { B({ u: 4.1, v: 12 + (n % 5) * 7, y, w: 0.8, d: 1.4, h: 1.1, mat: 0xd8d2c6, solid: false }); MAN(4.4, 14 + (n % 5) * 7, y, { shirt: 0x2b3a55 }); }
    }
    // ---- room 2006 (디럭스 킹, west view) — fully furnished ----
    const y = Y['20F'], yc = y + 3.3, [a, b] = west[5];
    const LAMP = (u, v, yy, hgt = 0.62) => { CY(u, v, yy, 0.07, hgt - 0.28, 0x8a7458, { seg: 6, solid: false }); CY(u, v, yy + hgt - 0.3, 0.2, 0.3, { tex: 'emit', color: 0xfff0c8 }, { seg: 10, solid: false }); };
    const PILLOWS = (u, v, w, yy) => { for (let i = 0; i < Math.round(w / 0.7); i++) B({ u: u - w / 2 + 0.35 + i * 0.7, v, y: yy, w: 0.62, d: 0.32, h: 0.2, mat: 0xfbfaf6, solid: false }); };
    WL(-7.85, a, 3, a, y, yc, { mat: 0xe8dfd0, thick: 0.15 }); WL(-7.85, b, 3, b, y, yc, { mat: 0xe8dfd0, thick: 0.15 });
    HP({ tex: 'carpet', color: 0xb8a68c }, [-7.85, a, -0.8, b], y + 0.01); HP({ tex: 'wood', color: 0x9c7a58 }, [-0.8, b - 1.6, 3, b], y + 0.012);
    B({ u: 2.5, v: b - 0.12, y, w: 0.95, d: 0.05, h: 2.25, mat: 0x5a3e2a, solid: false });                      // door leaf (open)
    // bathroom (marble) by the door: tub, vanity + mirror, WC, glass shower
    WL(-0.8, a, -0.8, b - 1.6, y, yc, { mat: 0xefe9de, thick: 0.12 });
    WL(-0.8, b - 1.6, 3, b - 1.6, y, yc, { mat: 0xefe9de, thick: 0.12, openings: [{ at: 1.8, w: 0.9, y0: y, y1: y + 2.2 }] });
    HP({ tex: 'marble', color: 0xf2ede4 }, [-0.8, a, 3, b - 1.6], y + 0.015);
    B({ u: 1.6, v: a + 0.45, y, w: 2.6, d: 0.8, h: 0.55, mat: 0xf8f8f6, top: 0xdfeef4 });
    B({ u: -0.25, v: a + 0.75, y, w: 1.0, d: 1.4, h: 0.04, mat: 0xd8d0c4, solid: false }); WL(0.25, a + 0.05, 0.25, a + 1.5, y, y + 2.1, { mat: { tex: 'glass', color: 0xdff0f6 }, thick: 0.02, solid: false });
    B({ u: 2.55, v: b - 2.45, y, w: 0.8, d: 1.2, h: 0.85, mat: 0x6b4a32, top: 0xf2ede4 }); CY(2.5, b - 2.45, y + 0.85, 0.2, 0.12, 0xffffff, { seg: 10, solid: false });
    B({ u: 2.95, v: b - 2.45, y: y + 1.15, w: 0.04, d: 1.1, h: 0.95, mat: { tex: 'glass', color: 0xe8f2f8 }, solid: false });
    B({ u: 0.2, v: b - 2.15, y, w: 0.5, d: 0.65, h: 0.42, mat: 0xf8f8f6, solid: false }); B({ u: 0.2, v: b - 1.82, y: y + 0.42, w: 0.45, d: 0.15, h: 0.35, mat: 0xf8f8f6, solid: false });
    K.quad({ tex: 'emit', color: 0xfff6e8 }, [P(0.2, a + 0.6), P(2.4, a + 0.6), P(2.4, b - 2.2), P(0.2, b - 2.2)].map(q => [q[0], y + 2.6, q[1]]), [0, -1, 0]);
    HP({ tex: 'ceiling', color: 0xf4efe6 }, [-0.8, a, 3, b - 1.6], y + 2.62, false);
    // entry: wardrobe + minibar
    B({ u: 1.2, v: b - 0.3, y, w: 2.0, d: 0.5, h: 2.4, mat: 0x6b4a32, solid: true }); B({ u: 1.2, v: b - 0.56, y: y + 1.2, w: 2.3, d: 0.02, h: 0.02, mat: 0xc9a85c, solid: false });
    // headboard wall (walnut panel + art) and king bed
    B({ u: -4.3, v: a + 0.1, y, w: 4.6, d: 0.08, h: 2.7, mat: 0x6b4a32, solid: false });
    B({ u: -4.3, v: a + 0.2, y: y + 0.3, w: 2.4, d: 0.12, h: 1.25, mat: 0xd9cbb4, solid: false });                // upholstered headboard
    B({ u: -4.3, v: a + 0.17, y: y + 1.75, w: 1.6, d: 0.04, h: 0.8, mat: 0x8aa0b0, solid: false }); B({ u: -4.3, v: a + 0.16, y: y + 1.7, w: 1.75, d: 0.03, h: 0.9, mat: 0xc9a85c, solid: false });
    B({ u: -4.3, v: a + 1.3, y, w: 2.0, d: 2.1, h: 0.36, mat: 0x4a3a2c, skip: ['bottom'] });
    B({ u: -4.3, v: a + 1.3, y: y + 0.36, w: 1.95, d: 2.05, h: 0.24, mat: 0xf8f6f2, solid: false, skip: ['bottom'] });
    B({ u: -4.3, v: a + 1.75, y: y + 0.6, w: 2.0, d: 1.2, h: 0.06, mat: 0xfdfcf8, solid: false });              // duvet fold
    B({ u: -4.3, v: a + 2.0, y: y + 0.61, w: 2.02, d: 0.42, h: 0.06, mat: 0x7a5f40, solid: false });              // bed runner
    PILLOWS(-4.3, a + 0.48, 1.9, y + 0.6); PILLOWS(-4.3, a + 0.68, 1.4, y + 0.62);
    for (const du of [-1.55, 1.55]) { B({ u: -4.3 + du, v: a + 0.45, y, w: 0.6, d: 0.5, h: 0.55, mat: WALNUT }); LAMP(-4.3 + du, a + 0.45, y + 0.55); }
    B({ u: -4.3, v: a + 2.75, y, w: 1.4, d: 0.45, h: 0.45, mat: 0xb8a68c, solid: false });                    // bench at the foot
    // media wall opposite the bed: credenza + TV
    B({ u: -4.6, v: b - 0.3, y, w: 2.8, d: 0.5, h: 0.6, mat: WALNUT, top: 0x2b241d });
    B({ u: -4.6, v: b - 0.1, y: y + 1.0, w: 1.45, d: 0.05, h: 0.85, mat: 0x0d1014, solid: false }); B({ u: -4.6, v: b - 0.13, y: y + 1.03, w: 1.37, d: 0.01, h: 0.79, mat: { tex: 'emit', color: 0x24384c }, solid: false });
    // writing desk + chair by the window, armchair + floor lamp in the corner
    B({ u: -7.2, v: b - 1.2, y, w: 0.6, d: 1.5, h: 0.75, mat: WALNUT, top: 0x3b2c22 }); B({ u: -6.55, v: b - 1.2, y, w: 0.5, d: 0.5, h: 0.46, mat: 0x5a4636, solid: false }); B({ u: -6.35, v: b - 1.2, y: y + 0.46, w: 0.08, d: 0.48, h: 0.5, mat: 0x5a4636, solid: false });
    LAMP(-7.3, b - 0.65, y + 0.75, 0.5);
    SOFA(-7.05, a + 3.3, y, 0.9, 'E', 0x8a7a6a); LAMP(-7.3, a + 2.6, y, 1.6);
    CY(-6.2, a + 3.3, y, 0.3, 0.5, 0x2b241d, { seg: 10 });
    // drapes, sheer + ceiling cove light + downlights
    for (const v of [a + 0.25, b - 0.25]) B({ u: -7.55, v, y: y + 0.05, w: 0.25, d: 0.35, h: 3.15, mat: 0xd9cdb8, solid: false });
    B({ u: -7.7, v: (a + b) / 2, y: y + 3.15, w: 0.2, d: b - a - 0.2, h: 0.12, mat: 0x6b4a32, solid: false });
    K.quad({ tex: 'emit', color: 0xfff2dc }, [P(-5.4, a + 1.3), P(-2.8, a + 1.3), P(-2.8, b - 1.3), P(-5.4, b - 1.3)].map(q => [q[0], yc - 0.02, q[1]]), [0, -1, 0]);
    SUBZ('객실 2006 · 디럭스 킹', '20F', '킹 베드 · 욕조 · 시티 뷰 (반포 방면)', [-7.85, a, 3, b], yc);
    SUBZ('2006 욕실', '20F', '욕조 · 샤워 · 세면대', [-0.8, a, 3, b - 1.6], yc);
    // ---- room 2014 (디럭스 트윈, east view toward 경부선 터미널) — fully furnished ----
    {
      const a2 = 39.5, b2 = 45.5, bw = 9.0;
      WL(5.2, a2, 8.8, a2, y, yc, { mat: 0xe8dfd0, thick: 0.15 }); WL(5.2, b2, 15.85, b2, y, yc, { mat: 0xe8dfd0, thick: 0.15 });
      WL(8.8, a2 + 0.08, 15.85, a2 + 0.08, y, yc, { mat: 0xe8dfd0, thick: 0.05, solid: false });
      HP({ tex: 'carpet', color: 0xa89a86 }, [bw, a2, 15.85, b2], y + 0.01); HP({ tex: 'wood', color: 0x9c7a58 }, [5.2, b2 - 1.6, bw, b2], y + 0.012);
      B({ u: 5.75, v: b2 - 0.12, y, w: 0.95, d: 0.05, h: 2.25, mat: 0x5a3e2a, solid: false });
      WL(bw, a2, bw, b2 - 1.6, y, yc, { mat: 0xefe9de, thick: 0.12 });
      WL(5.2, b2 - 1.6, bw, b2 - 1.6, y, yc, { mat: 0xefe9de, thick: 0.12, openings: [{ at: 1.9, w: 0.9, y0: y, y1: y + 2.2 }] });
      HP({ tex: 'marble', color: 0xf2ede4 }, [5.2, a2, bw, b2 - 1.6], y + 0.015);
      B({ u: 6.0, v: a2 + 1.4, y, w: 1.2, d: 2.4, h: 0.04, mat: 0xd8d0c4, solid: false }); WL(5.3, a2 + 2.65, 6.7, a2 + 2.65, y, y + 2.1, { mat: { tex: 'glass', color: 0xdff0f6 }, thick: 0.02, solid: false });
      B({ u: 8.0, v: a2 + 0.5, y, w: 1.6, d: 0.55, h: 0.85, mat: 0x6b4a32, top: 0xf2ede4 }); B({ u: 8.0, v: a2 + 0.2, y: y + 1.15, w: 1.5, d: 0.04, h: 0.95, mat: { tex: 'glass', color: 0xe8f2f8 }, solid: false });
      B({ u: 8.4, v: a2 + 2.6, y, w: 0.65, d: 0.5, h: 0.42, mat: 0xf8f8f6, solid: false });
      K.quad({ tex: 'emit', color: 0xfff6e8 }, [P(5.6, a2 + 0.4), P(8.6, a2 + 0.4), P(8.6, b2 - 2.0), P(5.6, b2 - 2.0)].map(q => [q[0], y + 2.6, q[1]]), [0, -1, 0]);
      HP({ tex: 'ceiling', color: 0xf4efe6 }, [5.2, a2, bw, b2 - 1.6], y + 2.62, false);
      B({ u: 7.4, v: b2 - 0.35, y, w: 2.4, d: 0.55, h: 2.4, mat: 0x6b4a32 });
      B({ u: 12.4, v: a2 + 0.18, y, w: 6.6, d: 0.08, h: 2.7, mat: 0x5a4636, solid: false });
      for (const uc of [11.0, 13.9]) {
        B({ u: uc, v: a2 + 0.27, y: y + 0.3, w: 1.3, d: 0.1, h: 1.15, mat: 0xcfc2ad, solid: false });
        B({ u: uc, v: a2 + 1.3, y, w: 1.2, d: 2.05, h: 0.36, mat: 0x4a3a2c, skip: ['bottom'] });
        B({ u: uc, v: a2 + 1.3, y: y + 0.36, w: 1.16, d: 2.0, h: 0.24, mat: 0xf8f6f2, solid: false, skip: ['bottom'] });
        B({ u: uc, v: a2 + 1.95, y: y + 0.61, w: 1.2, d: 0.38, h: 0.06, mat: 0x3d4a63, solid: false });
        PILLOWS(uc, a2 + 0.5, 1.1, y + 0.6);
      }
      B({ u: 12.45, v: a2 + 0.45, y, w: 0.6, d: 0.5, h: 0.55, mat: WALNUT }); LAMP(12.45, a2 + 0.45, y + 0.55);
      B({ u: 9.6, v: a2 + 0.45, y, w: 0.5, d: 0.5, h: 0.55, mat: WALNUT }); LAMP(9.6, a2 + 0.45, y + 0.55);
      B({ u: 12.0, v: b2 - 0.3, y, w: 2.8, d: 0.5, h: 0.6, mat: WALNUT, top: 0x2b241d });
      B({ u: 12.0, v: b2 - 0.1, y: y + 1.0, w: 1.45, d: 0.05, h: 0.85, mat: 0x0d1014, solid: false }); B({ u: 12.0, v: b2 - 0.13, y: y + 1.03, w: 1.37, d: 0.01, h: 0.79, mat: { tex: 'emit', color: 0x24384c }, solid: false });
      SOFA(15.1, b2 - 1.5, y, 0.9, 'W', 0x7a6a5a); CY(14.2, b2 - 1.5, y, 0.3, 0.5, 0x2b241d, { seg: 10 }); LAMP(15.3, b2 - 0.6, y, 1.6);
      for (const v of [a2 + 0.3, b2 - 0.25]) B({ u: 15.55, v, y: y + 0.05, w: 0.25, d: 0.35, h: 3.15, mat: 0xd9cdb8, solid: false });
      K.quad({ tex: 'emit', color: 0xfff2dc }, [P(bw + 1.6, a2 + 1.3), P(14.2, a2 + 1.3), P(14.2, b2 - 1.3), P(bw + 1.6, b2 - 1.3)].map(q => [q[0], yc - 0.02, q[1]]), [0, -1, 0]);
      SUBZ('객실 2014 · 디럭스 트윈', '20F', '트윈 베드 · 샤워 · 경부선 터미널 방면 뷰', [5.2, a2, 15.85, b2], yc);
    }
  }

  // =====================================================================
  // 33F — 펜트하우스 (복층)
  // =====================================================================
  function floor33() {
    const y = Y['33F'], ym = y + 3.6, yc = ROOF - 0.4;
    WL(-7.85, 24.2, 8.85, 24.2, y, yc, { mat: 0xdccbb0, thick: 0.2 });
    WL(-7.85, 39.5, 8.85, 39.5, y, yc, { mat: 0xdccbb0, thick: 0.2, openings: [{ at: 12, w: 1.6, y0: y, y1: y + 2.5 }] });
    WL(3, 24.2, 3, 39.5, y, yc, { mat: 0xdccbb0, thick: 0.15 });
    K.hpoly({ tex: 'ceiling', color: 0xf4efe6 }, RECT(3, 24.2, 8.85, 39.5), y + 3.4, false);
    DOORP(4.1, 24.29, y, 'S', 1.6, 0x3a2c20, 2.5); SG(['펜트하우스 B'], { u: 4.1, v: 24.35, y: y + 2.85, w: 1.6, h: 0.3, f: 'S', bg: '#2b241d', fg: '#e8d29a' });
    SG(['펜트하우스 A'], { u: 4.1, v: 39.35, y: y + 2.85, w: 1.6, h: 0.3, f: 'N', bg: '#2b241d', fg: '#e8d29a' });
    LIGHTS([3, 24.2, 8.8, 39.5], y + 3.4, 3.5, 0.5);
    // penthouse A: double-height living + mezzanine bedroom (east part)
    HP({ tex: 'wood', color: 0x9c7a58 }, [-7.85, 39.6, 15.85, 57.9], y + 0.01);
    SLAB([6, 39.65, 15.85, 57.9], ym, { mat: { tex: 'carpet', color: 0xb8a68c }, thick: 0.25, holes: [] });
    STR(-2, 56.6, 6, 56.6, y, ym, 1.5);
    RAIL(6, 39.7, 6, 55.7, ym); RAIL(6, 57.35, 6, 57.9, ym);
    for (const [u, v, f] of [[-5.5, 50, 'S'], [-1.5, 53.5, 'W'], [-5.5, 54, 'N']]) SOFA(u, v, y, 3.2, f, 0xe8e0d2);
    TABLE(-4, 52, y, { r: 0.7, chairs: 0, h: 0.42, top: 0x2b2b2b });
    B({ u: 2.5, v: 50.5, y: y + 0.65, w: 1.5, d: 2.2, h: 0.35, mat: 0x0f0f10 });
    TABLE(-2, 44, y, { square: true, r: 1.0, chairs: 8, top: 0x2b241d, chair: 0xd8cbb5 });
    B({ u: 10.5, v: 45, y, w: 3, d: 1.2, h: 0.95, mat: 0x2b2b2b, top: 0xefe9de }); B({ u: 15.3, v: 48, y, w: 0.9, d: 8, h: 2.3, mat: WALNUT });
    B({ u: 11, v: 51, y: ym, w: 2.0, d: 2.2, h: 0.55, mat: 0x5a4636, top: 0xf8f6f2 }); B({ u: 11, v: 52.2, y: ym, w: 2.6, d: 0.1, h: 1.3, mat: 0x4a3a2c, solid: false });
    SOFA(11, 44, ym, 2.4, 'S', 0x8a7a6a);
    CHAND(-1, 47, yc, 1.6);
    LIGHTS([-7.85, 39.6, 6, 57.9], yc, 3.5, 0.5); LIGHTS([6, 39.6, 15.85, 57.9], ym - 0.25, 3.5, 0.5);
    SUBZ('펜트하우스 A', '33F', '복층 · 최상층 · 전망', [-7.85, 39.5, 15.85, 58], ROOF);
    // Night: the room light stops at the first ceiling, which here is the underside of the mezzanine.
    baseKit.coveredLightWell?.(RECT(6, 39.65, 15.85, 57.9), ym, yc);
    // penthouse B (closed, furnished behind glass)
    for (const [u, v, f] of [[-4, 12, 'S'], [0, 16, 'W'], [10, 12, 'S']]) SOFA(u, v, y, 3.2, f, 0xe8e0d2);
    HP({ tex: 'wood', color: 0x9c7a58 }, [-7.85, 6.1, 15.85, 24.2], y + 0.01);
    SUBZ('펜트하우스 B', '33F', '복층 · 최상층 (비공개)', [-7.85, 6.1, 15.85, 24.2], ROOF); SUBZ('펜트하우스 홀', '33F', '전용 현관', [3, 24.2, 8.85, 39.5], ROOF);
  }

  // =====================================================================
  // B2–B4 — 기존 지하층 · 마르퀴스 스파 & 피트니스 클럽
  // =====================================================================
  function basements() {
    // Round 20 sweet/L1, ssg1f/C01, famille/L10: B1 is Sweet Park and
    // House of Shinsegae. Its floors, walls, ceilings, signs and furnishings
    // are supplied by centralcity; no hotel parking remains on this level.
    // ---------- B2 Marquis reception / spa / lockers / spa restaurant ----------
    {
      const y = Y.B2, yc = NEXT.B2 - 0.3;
      BOH([-33.1, -60.4, 33.1, -6], y, yc - y);
      HP({ tex: 'ceiling', color: 0xf4efe6 }, [-33.1, -6, 33.1, VB], yc - 0.01, false, [ELH]); // S151: own ceiling (centralcity's B1 slab is not drawn on the hotel page)
      // locker rooms (west block): 남성 v 14–26, 여성 v 26–38 (the floor ends at VB, north of the Line 7 concourse)
      WL(-6, 14, -6, VB, y, yc, { mat: 0xe6dccb, thick: 0.2, openings: [{ at: 3.5, w: 1.8, y0: y, y1: y + 2.5 }, { at: 21.5, w: 1.8, y0: y, y1: y + 2.5 }] });
      WL(-33.1, 14, -6, 14, y, yc, { mat: 0xe6dccb, thick: 0.2 }); WL(-33.1, 26, -6, 26, y, yc, { mat: 0xe6dccb, thick: 0.2 });
      for (const [v0, v1, name, rows, vanV, col] of [[14, 26, '남성 라커', [17.5, 21.5], 25.4, 0x5a4636], [26, 38, '여성 라커', [29.5, 33.5], 37.4, 0x8a6e55]]) {
        HP({ tex: 'wood', color: 0xb8946a }, [-33, v0, -6, v1], y + 0.01);
        for (const v of rows) {
          B({ u: -19.5, v, y, w: 17, d: 1.2, h: 2.1, mat: col, top: 0xe8e0d0 });
          for (let u = -27.6; u < -11; u += 0.6) for (const s of [-1, 1]) { B({ u, v: v + s * 0.61, y: y + 0.1, w: 0.02, d: 0.02, h: 1.9, mat: 0x2b241d, solid: false }); B({ u: u + 0.25, v: v + s * 0.61, y: y + 1.1, w: 0.06, d: 0.02, h: 0.06, mat: 0xc9a85c, solid: false }); }
          B({ u: -19.5, v: v + 2.25, y, w: 14, d: 0.4, h: 0.45, mat: 0xc8a477 });
        }
        B({ u: -20, v: vanV, y, w: 16, d: 0.6, h: 0.8, mat: 0xf2ede4, top: 0x2b241d });
        B({ u: -20, v: vanV + (vanV > 50 ? 0.28 : 0.28), y: y + 1.05, w: 15.6, d: 0.04, h: 1.2, mat: { tex: 'glass', color: 0xe8f2f8 }, solid: false });
        for (let u = -27; u <= -13; u += 2.3) { B({ u, v: vanV - 0.8, y, w: 0.45, d: 0.45, h: 0.55, mat: 0x6b4a32, solid: false }); B({ u, v: vanV + 0.1, y: y + 0.8, w: 0.18, d: 0.12, h: 0.22, mat: 0x1a1a1a, solid: false }); }
        WL(-29, v0, -29, v1, y, yc, { mat: { tex: 'tile', color: 0xdfe8ec }, thick: 0.15, openings: [{ at: (v1 - v0) * 0.3, w: 1.4, y0: y, y1: y + 2.3 }, { at: (v1 - v0) * 0.7, w: 1.4, y0: y, y1: y + 2.3 }] });
        SG(['샤워실'], { u: -28.9, v: v0 + (v1 - v0) * 0.3, y: y + 2.6, w: 1.4, h: 0.32, f: 'E', bg: '#2b241d', fg: '#efe2c4' }); SG(['건식 사우나'], { u: -28.9, v: v0 + (v1 - v0) * 0.7, y: y + 2.6, w: 1.6, h: 0.32, f: 'E', bg: '#2b241d', fg: '#efe2c4' });
        HP({ tex: 'tile', color: 0xdfe8ec }, [-33, v0, -29, v1], y + 0.012);
        for (let v = v0 + 1.5; v < v0 + (v1 - v0) * 0.5; v += 1.6) { B({ u: -32.9, v, y: y + 1.9, w: 0.2, d: 0.2, h: 0.1, mat: 0xc0c0c0, solid: false }); WL(-33.1, v + 0.8, -31.5, v + 0.8, y, y + 2.1, { mat: { tex: 'glass', color: 0xdff0f6 }, thick: 0.03, solid: false }); }
        B({ u: -31, v: v0 + (v1 - v0) * 0.78, y, w: 3.6, d: 3.0, h: 0.45, mat: { tex: 'wood', color: 0xb8865a } }); B({ u: -32.6, v: v0 + (v1 - v0) * 0.78, y: y + 0.45, w: 0.8, d: 3.0, h: 0.45, mat: { tex: 'wood', color: 0xb8865a } });
        LIGHTS([-29, v0, -6, v1], yc, 3.6, 0.8, 0xfff0d6); LIGHTS([-33, v0, -29, v1], yc, 3, 0.5, 0xffe2b8);
        CROWD([-27, v0 + 2, -9, v1 - 2], y, 5, v0 * 7);
        SUBZ(name, 'B2', '사물함 · 파우더룸 · 샤워 · 건식 사우나', [-33.1, v0, -6, v1]);
      }
      for (const r of [[-6, 14, 8.8, 38], [8.8, 14, 17, 24.2], [15.9, 24.2, 17, 38]]) HP({ tex: 'marble', color: 0xe9e0d0 }, r, y + 0.01);
      B({ u: -3.2, v: 28, y, w: 0.9, d: 7, h: 1.08, mat: 0x2b241d, top: 0xefe7da }); MAN(-4.3, 26.5, y, { shirt: 0x111111, rotY: FACE.E }); MAN(-4.3, 29.5, y, { shirt: 0x111111, rotY: FACE.E });
      B({ u: -5.9, v: 28, y, w: 0.15, d: 12, h: yc - y, mat: WALNUT, solid: false, skip: ['top', 'bottom'] });
      SG(['MARQUIS'], { u: -5.75, v: 28, y: y + 3.2, w: 6, h: 0.9, f: 'E', bg: '#6b4a32', fg: '#d8b878' });
      SG(['마르퀴스 스파 & 피트니스 클럽'], { u: -5.75, v: 28, y: y + 2.3, w: 5.4, h: 0.5, f: 'E', bg: '#6b4a32', fg: '#efe2c4' });
      for (const [v, n] of [[17.5, '남성 라커 · 사우나'], [35.5, '여성 라커 · 사우나']]) SG([n], { u: -5.85, v, y: y + 2.8, w: 2.8, h: 0.38, f: 'E', bg: '#2b241d', fg: '#efe2c4' });
      SG(['수영장 B3 · 피트니스 B4 →', '엘리베이터 · 계단 이용'], { u: 8.7, v: 20.5, y: y + 2.5, w: 3.0, h: 0.6, f: 'W', bg: '#2b241d', fg: '#efe2c4' });
      SUBZ('마르퀴스 리셉션', 'B2', '회원 · 투숙객 체크인', [-6, 14, 8.8, 38]);
      // spa corridor + treatment rooms (9 + couples)
      const rooms = []; for (let i = 0; i < 10; i++) rooms.push([-30 + i * 6, -24 + i * 6, i < 9 ? `트리트먼트 ${i + 1}` : '커플 스위트']);
      ROOMROW('v', 8, rooms, y, yc - y, 'S', { dw: 1.2, lw: 1.8, mat: 0xe6dccb });
      PARTS('u', 0, rooms.slice(1).map(r => r[0]), -6, 8, y, yc - y, 0xe6dccb);
      WL(-33.1, 8, -30, 8, y, yc, { mat: 0xe6dccb }); WL(30, 8, 33.1, 8, y, yc, { mat: 0xe6dccb });
      WL(-30, -6, -30, 8, y, yc, { mat: 0xe6dccb }); WL(30, -6, 30, 8, y, yc, { mat: 0xe6dccb });
      const MBED = (u, v) => { B({ u, v, y, w: 0.8, d: 2.0, h: 0.7, mat: 0x5a4636, skip: ['bottom'] }); B({ u, v, y: y + 0.7, w: 0.82, d: 2.0, h: 0.06, mat: 0xf8f6f2, solid: false }); B({ u, v: v - 0.75, y: y + 0.76, w: 0.6, d: 0.3, h: 0.1, mat: 0xe8dcc4, solid: false }); B({ u, v: v + 0.4, y: y + 0.76, w: 0.82, d: 0.6, h: 0.05, mat: 0xb89a74, solid: false }); };
      rooms.forEach(([a, b], i) => {
        const c = (a + b) / 2, couple = i === 9;
        HP({ tex: 'wood', color: 0x9a7452 }, [a, 0, b, 8], y + 0.01); HP({ tex: 'tile', color: 0xd8d0c4 }, [a, -6, b, 0], y + 0.012);
        WL(a, 0, b, 0, y, yc, { mat: 0xe6dccb, thick: 0.12, openings: [{ at: 4.6, w: 0.9, y0: y, y1: y + 2.2 }] });
        if (couple) { MBED(c - 1.2, 3.6); MBED(c + 1.2, 3.6); B({ u: c - 1.2, v: -3, y, w: 1.8, d: 2.6, h: 0.6, mat: 0xf8f8f6, top: 0xcfe4ec }); }
        else { MBED(c, 3.6); B({ u: a + 0.9, v: -3.4, y, w: 1.4, d: 1.4, h: 0.04, mat: 0xc8c0b4, solid: false }); WL(a + 0.1, -2.6, a + 1.7, -2.6, y, y + 2.1, { mat: { tex: 'glass', color: 0xdff0f6 }, thick: 0.02, solid: false }); }
        B({ u: b - 0.55, v: 3.6, y, w: 0.5, d: 0.8, h: 0.85, mat: 0x6b4a32, solid: false }); for (let k = 0; k < 3; k++) CY(b - 0.55, 3.3 + k * 0.3, y + 0.85, 0.11, 0.1, 0xfbfaf6, { seg: 8, solid: false });
        B({ u: a + 0.35, v: 6.8, y, w: 0.6, d: 1.6, h: 0.85, mat: 0x6b4a32, top: 0xefe9de }); CY(a + 0.35, 6.8, y + 0.85, 0.18, 0.1, 0xffffff, { seg: 8, solid: false });
        CY(c + 1.4, 6.6, y, 0.22, 0.45, 0x3a2c20, { seg: 8, solid: false }); PLANT(a + 0.6, 1.0, y, 0.7);
        B({ u: (a + a + 4.0) / 2, v: 0.1, y, w: 3.8, d: 0.06, h: 3.0, mat: { tex: 'wood', color: 0x8a6446 }, solid: false });
        B({ u: c, v: 0.15, y: y + 1.2, w: 1.4, d: 0.04, h: 0.9, mat: [0x8aa0b0, 0xb89a74, 0x9fb08a][i % 3], solid: false });
        for (const du of [-1.6, 1.6]) B({ u: c + du, v: 0.2, y: y + 1.7, w: 0.22, d: 0.08, h: 0.4, mat: { tex: 'emit', color: 0xffcf90 }, solid: false });
        for (let k = 0; k < 3; k++) CY(b - 0.5, 1.2 + k * 0.25, y, 0.06, 0.12, { tex: 'emit', color: 0xffc070 }, { seg: 6, solid: false });
        K.quad({ tex: 'emit', color: 0xffd8a8 }, [P(c - 0.8, 2.6), P(c + 0.8, 2.6), P(c + 0.8, 4.6), P(c - 0.8, 4.6)].map(q => [q[0], yc - 0.02, q[1]]), [0, -1, 0]);
        SUBZ(couple ? '커플 스위트' : `트리트먼트 ${i + 1}`, 'B2', couple ? '마르퀴스 스파 · 2인 트리트먼트 · 욕조' : '마르퀴스 스파 · 트리트먼트룸 · 샤워', [a, -6, b, 8]);
        if (i % 3 === 1) MAN(c + 0.8, 4.6, y, { shirt: 0xf2ede4, rotY: FACE.W });
      });
      SUBZ('스파 복도', 'B2', '트리트먼트룸 1–9 · 커플 스위트', [-33, 8, 33, 14]);
      HP({ tex: 'darkstone', color: 0x6d6258 }, [-33, 8, 33, 14], y + 0.012);
      SUBZ('마르퀴스 스파', 'B2', '트리트먼트룸 9 · 커플 스위트', [-30, -6, 30, 8]);
      // spa restaurant
      FRONT('u', 17, 14, 38, y, yc, 'W', '스파 레스토랑', { sub: '마르퀴스 · 한식', door: 22, dw: 2.4, signAt: 30, fascia: 0x2b241d, fg: '#efe2c4' });
      WL(17, 14, 33.1, 14, y, yc, { mat: WARM });
      HP({ tex: 'wood', color: 0xb8946a }, [17, 14, 33, 38], y + 0.01);
      for (let u = 20.5; u <= 30; u += 3.2) for (let v = 17; v <= 36; v += 3.8) TABLE(u, v, y, { square: true, r: 0.45, chairs: 4, rot: Math.PI / 4, chair: 0x8a6e55 });
      CROWD([19, 16, 31, 36], y, 10, 1201);
      SUBZ('마르퀴스 스파 레스토랑', 'B2', '한식 · 건강식', [17, 14, 33, 38]);
      for (const [u, v, f] of [[0, 36, 'N'], [12, 18, 'S']]) SOFA(u, v, y, 2.4, f, 0xf0e8dc);
      LIGHTS([-6, 14, 17, 38], yc, 4.2, 0.8, 0xfff0d6, (u, v) => inR(u, v, [8.8, 24.2, 15.9, 39.5], 0.6));
      LIGHTS([-33, 8, 33, 14], yc, 3.5, 0.5, 0xffe2b8);
      CROWD([-4, 15, 8, 35], y, 8, 1202);
    }
    // ---------- B3 pool ----------
    {
      const y = Y.B3, yc = NEXT.B3 - 0.3;
      BOH([-33.1, -8, 4.9, VB], y, yc - y, 0xdde6ea); BOH([9.2, -8, 33.1, 24.0], y, yc - y, 0xdde6ea); BOH([15.95, 24.0, 33.1, VB], y, yc - y);
      BOH([18, -60.4, 33.1, -40], y, yc - y, 0xd8cfc0);
      HP({ tex: 'tile', color: 0xdfe8ec }, [-33, -60.4, 33, -8], y + 0.01, true, [POOL, KIDS, SCUBA]);
      const basin = (r, fy, entry) => {
        const [u0, v0, u1, v1] = r;
        SLAB(r, fy, { mat: { tex: 'tile', color: 0x5fa8cc }, under: false, edge: false });
        const op = entry ? [{ at: entry - u0, w: 1.4, y0: fy, y1: y }] : [];
        WL(u0, v0, u1, v0, fy, y, { mat: { tex: 'tile', color: 0x7fbcd8 }, thick: 0.2 });
        WL(u0, v1, u1, v1, fy, y, { mat: { tex: 'tile', color: 0x7fbcd8 }, thick: 0.2, openings: op });
        WL(u0, v0, u0, v1, fy, y, { mat: { tex: 'tile', color: 0x7fbcd8 }, thick: 0.2 }); WL(u1, v0, u1, v1, fy, y, { mat: { tex: 'tile', color: 0x7fbcd8 }, thick: 0.2 });
        HP('water', r, y - 0.14); HP('water', r, y - 0.15, false); // S137: surface seen from inside the basin
      };
      basin(POOL, y - 1.6, -14.2); STR(-14.2, -28, -14.2, -25.1, y - 1.6, y, 1.2, { rails: false });
      for (let i = 0; i < 6; i++) { const uc = POOL[0] + 1.25 + i * 2.5; K.quad(0x1d3a5a, [P(uc - 0.12, -49), P(uc + 0.12, -49), P(uc + 0.12, -26), P(uc - 0.12, -26)].map(q => [q[0], y - 1.58, q[1]]), [0, 1, 0]); }
      for (let i = 1; i < 6; i++) B({ u: POOL[0] + i * 2.5, v: -37.5, y: y - 0.2, w: 0.08, d: 24.6, h: 0.08, mat: i & 1 ? 0xd23a3a : 0x2a5ad2, solid: false });
      for (let i = 0; i < 6; i++) { FT(String(i + 1), { u: POOL[0] + 1.25 + i * 2.5, v: -51, y: y + 0.03, w: 0.8, h: 0.8, fg: '#1d3a5a' }); B({ u: POOL[0] + 1.25 + i * 2.5, v: -50.6, y, w: 0.7, d: 0.7, h: 0.45, mat: 0xf2f2f2 }); }
      basin(KIDS, y - 0.45); basin(SCUBA, y - 3.5, -7.3); STR(-7.3, -24, -7.3, -20.1, y - 3.5, y, 1.2, { rails: false });
      SG(['키즈풀'], { u: -4, v: -50.3, y: y + 2.4, w: 1.8, h: 0.4, f: 'S', bg: '#1d3a5a', fg: '#fff' });
      SG(['스쿠버 다이빙 풀'], { u: -4, v: -19.8, y: y + 2.4, w: 2.6, h: 0.4, f: 'S', bg: '#1d3a5a', fg: '#fff' });
      // jacuzzi
      for (const [du, dv, w, d] of [[0, -2.6, 5.2, 0.4], [0, 2.6, 5.2, 0.4], [-2.6, 0, 0.4, 5.2], [2.6, 0, 0.4, 5.2]]) B({ u: -4 + du, v: -35 + dv, y, w, d, h: 0.5, mat: { tex: 'tile', color: 0x9fcfe0 } });
      HP('water', [-6.4, -37.4, -1.6, -32.6], y + 0.42); SG(['자쿠지'], { u: -4, v: -32.2, y: y + 2.2, w: 1.6, h: 0.36, f: 'S', bg: '#1d3a5a', fg: '#fff' });
      for (let v = -48; v <= -27; v += 3.5) { B({ u: -31, v, y, w: 0.8, d: 2.0, h: 0.35, mat: 0xf2f2ee, solid: false }); B({ u: -31, v: v - 0.8, y: y + 0.35, w: 0.8, d: 0.5, h: 0.4, mat: 0xf2f2ee, solid: false }); }
      for (let u = 4; u <= 14; u += 3.3) B({ u, v: -12, y, w: 0.8, d: 2.0, h: 0.35, mat: 0xf2f2ee, solid: false });
      for (const [v, n] of [[-57, '건식 사우나'], [-51, '습식 사우나'], [-45, '냉탕 · 온탕']]) { DOORP(17.97, v, y, 'W', 1.0, 0x9a7452); SG([n], { u: 17.9, v, y: y + 2.5, w: 1.8, h: 0.36, f: 'W', bg: '#2b241d', fg: '#efe2c4' }); }
      SG(['MARQUIS POOL'], { u: -20.5, v: -60.2, y: y + 3.2, w: 6, h: 0.8, f: 'S', bg: '#d9d4cb', fg: '#1d3a5a', sub: '마르퀴스 수영장 · 25m 6레인' });
      for (let u = -30; u <= 30; u += 10) for (const v of [-56, -42, -28, -14]) if (!inR(u, v, POOL, 0.8) && !inR(u, v, KIDS, 0.8) && !inR(u, v, SCUBA, 0.8) && !inR(u, v, [18, -60.4, 33.1, -40], 0.6) && !inR(u, v, [-6.6, -37.6, -1.4, -32.4], 0.5)) CY(u, v, y, 0.45, yc - y, 0xeef2f4, { seg: 12 });
      LIGHTS([-33, -60.4, 33, -8], yc, 4, 1.2, 0xeaf6ff, (u, v) => inR(u, v, [18, -60.4, 33.1, -40]));
      HP({ tex: 'tile', color: 0xdfe8ec }, [4.9, -8, 9.2, VB], y + 0.01);
      LIGHTS([4.9, -8, 9.2, VB], yc, 3.5, 0.6);
      SG(['수영장 ↑'], { u: 7.05, v: 22, y: y + 2.8, w: 1.8, h: 0.4, f: 'S', bg: '#1d3a5a', fg: '#fff' });
      CROWD([-32, -58, -29, -26], y, 4, 1301); CROWD([-12, -48, 16, -10], y, 6, 1302);
      for (let i = 0; i < 5; i++) { const [x, z] = P(POOL[0] + 1.25 + (i % 6) * 2.5, -45 + i * 4); K.person(x, y - 1.25, z, { shirt: 0x2a5ad2 }); }
      // A customer searching for a pool arrives on its dry deck, facing the water.
      for (const [name,sub,basinRect] of [
        ['25m 6레인 수영장','마르퀴스',POOL], ['키즈풀','마르퀴스',KIDS], ['스쿠버 다이빙 풀','수심 3.5m',SCUBA],
      ]) {
        const [west,north,east,south] = basinRect;
        const [x,z] = P((west+east)/2,south+.90);
        K.zone({name,floor:'B3',sub:meta.name+' · '+sub,poly:RECT(west,north,east,south+1.5),
          y0:y,y1:NEXT.B3,priority:1,mapArrival:{x,z,yaw:yawTo(0,-1)}});
      }
      SUBZ('자쿠지', 'B3', '마르퀴스', [-6.6, -37.6, -1.4, -32.4]); SUBZ('사우나', 'B3', '건식 · 습식 · 냉탕 · 온탕', [18, -60.4, 33.1, -40]); SUBZ('수영장 통로', 'B3', '엘리베이터 ↔ 수영장', [4.9, -8, 9.2, VB]);
      SUBZ('마르퀴스 수영장', 'B3', '25m 6레인 · 키즈풀 · 자쿠지 · 스쿠버 다이빙 풀 · 사우나', [-33, -60.4, 33, -8]);
    }
    // ---------- B4 fitness ----------
    {
      const y = Y.B4, yc = NEXT.B4 - 0.3;
      BOH([-33.1, -60.4, 1, -20], y, yc - y, 0x9a968e); SG(['수영장 기계실'], { u: -16, v: -19.9, y: y + 2.6, w: 2.4, h: 0.38, f: 'S', bg: '#333', fg: '#fff' });
      BOH([-33.1, 22, 4.9, VB], y, yc - y); BOH([15.95, 24, 33.1, VB], y, yc - y);
      // basketball court
      const CT = [2, -58, 32, -43];
      HP({ tex: 'wood', color: 0xd2a26a }, CT, y + 0.012);
      const line = (u0, v0, u1, v1) => K.quad(0xffffff, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)].map(q => [q[0], y + 0.02, q[1]]), [0, 1, 0]);
      line(2, -58, 32, -57.9); line(2, -43.1, 32, -43); line(2, -58, 2.1, -43); line(31.9, -58, 32, -43); line(16.95, -58, 17.05, -43);
      for (const [u, s] of [[2.6, 1], [31.4, -1]]) { B({ u, v: -50.5, y: y + 2.9, w: 0.08, d: 1.8, h: 1.05, mat: 0xf6f6f6, solid: false }); CY(u + s * 0.45, -50.5, y + 3.05, 0.23, 0.04, 0xe06020, { seg: 10, solid: false, caps: false }); B({ u: u - s * 0.3, v: -50.5, y, w: 0.15, d: 0.15, h: 3.4, mat: 0x333333 }); }
      WL(2, -43, 13, -43, y, y + 3.5, { mat: 0x2b2b2b, thick: 0.05, solid: true }); WL(21, -43, 32, -43, y, y + 3.5, { mat: 0x2b2b2b, thick: 0.05 });
      SG(['농구 코트'], { u: 17, v: -42.9, y: y + 3.9, w: 2.6, h: 0.42, f: 'S', bg: '#2b241d', fg: '#efe2c4' });
      SUBZ('농구 코트', 'B4', '마르퀴스 피트니스', CT);
      // squash + screen golf + GX studio
      for (const u0 of [2, 9]) { WL(u0, -40, u0, -30, y, yc, { mat: 0xf2f2f2, thick: 0.15 }); WL(u0, -40, u0 + 6.4, -40, y, yc, { mat: 0xf2f2f2, thick: 0.15 }); WL(u0 + 6.4, -40, u0 + 6.4, -30, y, yc, { mat: 0xf2f2f2, thick: 0.15 }); WL(u0, -30, u0 + 6.4, -30, y, y + 3, { mat: GL, thick: 0.05, openings: [{ at: 5.4, w: 0.9, y0: y, y1: y + 2.2 }] }); HP({ tex: 'wood', color: 0xe0b888 }, [u0, -40, u0 + 6.4, -30], y + 0.012); line(u0 + 0.1, -39.2, u0 + 6.3, -39.1); }
      SG(['스쿼시'], { u: 8.7, v: -29.9, y: y + 3.4, w: 1.8, h: 0.38, f: 'S', bg: '#2b241d', fg: '#efe2c4' });
      for (let i = 0; i < 3; i++) { const u0 = 17 + i * 5; WL(u0, -40, u0, -30, y, yc, { mat: 0x3a3a3a, thick: 0.15 }); B({ u: u0 + 2.5, v: -39.7, y: y + 0.5, w: 4.2, d: 0.08, h: 2.6, mat: { tex: 'emit', color: 0x6abf5a }, solid: false }); HP({ tex: 'grass', color: 0x4f9a48 }, [u0, -40, u0 + 5, -30], y + 0.012); MAN(u0 + 2.5, -34, y, { rotY: FACE.N }); }
      WL(32, -40, 32, -30, y, yc, { mat: 0x3a3a3a, thick: 0.15 }); WL(17, -40, 32, -40, y, yc, { mat: 0x3a3a3a, thick: 0.15 });
      SG(['스크린 골프'], { u: 24.5, v: -29.9, y: y + 3.4, w: 2.6, h: 0.38, f: 'S', bg: '#2b241d', fg: '#efe2c4' });
      FRONT('v', -4, 17, 33.1, y, yc, 'S', 'GX STUDIO', { sub: '필라테스 · 요가', door: 19, dw: 1.6, fascia: 0x2b2b2b, gh: 3.0 });
      WL(17, -26, 33.1, -26, y, yc, { mat: 0xdfe8ec }); WL(17, -26, 17, -4, y, yc, { mat: 0xdfe8ec });
      HP({ tex: 'wood', color: 0xd6b88c }, [17, -26, 33, -4], y + 0.012);
      for (let u = 19; u <= 31; u += 2.4) for (let v = -24; v <= -8; v += 3.2) B({ u, v, y, w: 0.65, d: 1.8, h: 0.03, mat: 0x6a5aa0, solid: false });
      B({ u: 32.8, v: -15, y: y + 0.3, w: 0.06, d: 20, h: 3.5, mat: 0xcfe0ea, solid: false });
      // 85 m jogging track + gym floor
      const TR = [-31, -17, -5, -0.5];
      HP({ tex: 'concrete', color: 0xb8433a }, TR, y + 0.014, true, [[-29.4, -15.4, -6.6, -2.1]]);
      FT('조깅 트랙 85m', { u: -18, v: -16.2, y: y + 0.03, w: 4, h: 1, fg: '#ffffff' });
      for (let i = 0; i < 6; i++) B({ u: -26 + i * 3.6, v: -9, y, w: 1.0, d: 2.0, h: 0.03, mat: 0x2b5a8a, solid: false });
      HP({ tex: 'tile', color: 0x6a6a6a }, [-32, 0, 4.9, 22], y + 0.012);
      for (let i = 0; i < 8; i++) { const u = -30 + i * 3.4; B({ u, v: 2.4, y, w: 0.9, d: 2.0, h: 0.3, mat: 0x2b2b2b }); B({ u, v: 1.6, y: y + 0.3, w: 0.8, d: 0.12, h: 1.2, mat: 0x3a3a3a, solid: false }); B({ u, v: 1.6, y: y + 1.5, w: 0.6, d: 0.3, h: 0.35, mat: { tex: 'emit', color: 0x5aa0e0 }, solid: false }); }
      for (let i = 0; i < 6; i++) { const u = -29 + i * 4.5; B({ u, v: 7.5, y, w: 0.6, d: 1.4, h: 1.1, mat: 0x3a3a3a }); CY(u, 7.0, y + 0.4, 0.3, 0.06, 0x111111, { seg: 10, solid: false }); }
      for (let i = 0; i < 10; i++) { const u = -30 + (i % 5) * 6, v = 12 + Math.floor(i / 5) * 5.5; B({ u, v, y, w: 1.4, d: 2.0, h: 2.1, mat: [0x2b2b2b, 0x4a4a4a][i & 1] }); B({ u: u + 0.9, v, y: y + 0.4, w: 0.2, d: 1.2, h: 1.2, mat: 0xb8b8b8, solid: false }); }
      for (const v of [10, 16]) B({ u: 2.5, v, y, w: 0.6, d: 3.6, h: 1.6, mat: 0x3a3a3a });
      B({ u: -32.9, v: 11, y: y + 0.3, w: 0.06, d: 21, h: 3.2, mat: 0xcfe0ea, solid: false });
      SG(['MARQUIS FITNESS'], { u: -32.8, v: 11, y: y + 4.1, w: 6, h: 0.6, f: 'E', bg: '#2b241d', fg: '#d8b878', sub: '마르퀴스 피트니스 · 장비 350여 대' });
      CROWD([-31, 1, 3, 21], y, 14, 1401); CROWD([-30, -16.5, -6, -1], y, 5, 1402); CROWD([4, -56, 30, -45], y, 6, 1403);
      LIGHTS([-33, -20, 33, 22], yc, 4, 1.2, 0xf2f6ff, (u, v) => inR(u, v, [17, -40, 32, -30]));
      LIGHTS(CT, yc, 5, 1.6, 0xf8faff);
      // ---- free weights (SE): rubber floor, power racks, benches, dumbbell racks, mirror wall ----
      HP({ tex: 'concrete', color: 0x3a3c40 }, [16.2, -3.6, 33, 22], y + 0.013);
      B({ u: 32.9, v: 9, y: y + 0.2, w: 0.06, d: 22, h: 2.6, mat: { tex: 'glass', color: 0xe8f2f8 }, solid: false });
      for (let i = 0; i < 4; i++) {
        const v = -1 + i * 4.2, u = 19.5;
        for (const [du, dv] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) B({ u: u + du, v: v + dv, y, w: 0.1, d: 0.1, h: 2.3, mat: 0x1a1a1a });
        for (const dv of [-0.6, 0.6]) B({ u, v: v + dv, y: y + 2.25, w: 1.3, d: 0.1, h: 0.08, mat: 0x1a1a1a, solid: false });
        B({ u, v, y: y + 1.35, w: 2.2, d: 0.05, h: 0.05, mat: 0xb8b8b8, solid: false }); for (const du of [-0.95, 0.95]) CY(u + du, v, y + 1.12, 0.23, 0.05, 0x111111, { seg: 12, solid: false });
        B({ u, v, y, w: 1.6, d: 1.6, h: 0.04, mat: 0x6a4a2a, solid: false });
      }
      for (let i = 0; i < 4; i++) { const v = 0 + i * 4.2, u = 24.5; B({ u, v, y, w: 0.4, d: 1.3, h: 0.45, mat: 0x1a1a1a }); B({ u, v: v - 0.45, y: y + 0.45, w: 0.4, d: 0.5, h: 0.5, mat: 0x1a1a1a, solid: false, r: 0.5 }); }
      for (const v of [2, 12]) { B({ u: 31.8, v, y, w: 0.9, d: 7, h: 0.75, mat: 0x2b2b2b }); for (let k = 0; k < 12; k++) for (const dy of [0.75, 0.42]) B({ u: 31.8, v: v - 3.2 + k * 0.58, y: y + dy, w: 0.5, d: 0.16, h: 0.16, mat: 0x555555, solid: false }); }
      for (let i = 0; i < 6; i++) CY(28 + (i % 3) * 0.9, 19.5 + Math.floor(i / 3) * 0.9, y, 0.32, 0.12 + (i % 2) * 0.06, 0x202020, { seg: 10 });
      MAN(20.3, 3.2, y, { shirt: 0x2b2b2b }); MAN(24.5, 4.3, y, { shirt: 0x8a1c2a }); MAN(30.6, 12, y, { shirt: 0x2a5ad2, rotY: FACE.E });
      SG(['FREE WEIGHTS'], { u: 32.8, v: 9, y: y + 3.4, w: 4, h: 0.5, f: 'W', bg: '#2b241d', fg: '#d8b878', sub: '프리웨이트 존' });
      SUBZ('프리웨이트 존', 'B4', '파워랙 · 벤치 · 덤벨', [16.2, -3.6, 33, 22]);
      // ---- cardio (centre): treadmills + bikes facing the screens ----
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
        const u = 6.5 + i * 2.2, v = -1.5 + r * 5.4;
        B({ u, v, y, w: 0.8, d: 1.9, h: 0.22, mat: 0x2b2b2b }); B({ u, v: v - 0.75, y: y + 0.22, w: 0.75, d: 0.1, h: 1.1, mat: 0x3a3a3a, solid: false });
        B({ u, v: v - 0.82, y: y + 1.32, w: 0.55, d: 0.08, h: 0.32, mat: { tex: 'emit', color: 0x5aa0e0 }, solid: false });
        for (const du of [-0.34, 0.34]) B({ u: u + du, v: v - 0.4, y: y + 0.22, w: 0.05, d: 0.7, h: 0.9, mat: 0x4a4a4a, solid: false });
      }
      for (let i = 0; i < 4; i++) { const u = 6.5 + i * 2.2, v = 15.5; B({ u, v, y, w: 0.5, d: 1.2, h: 0.55, mat: 0x3a3a3a }); B({ u, v: v - 0.5, y: y + 0.55, w: 0.4, d: 0.2, h: 0.5, mat: 0x3a3a3a, solid: false }); B({ u, v: v + 0.3, y: y + 0.6, w: 0.3, d: 0.4, h: 0.08, mat: 0x111111, solid: false }); }
      for (let i = 0; i < 3; i++) { B({ u: 7.6 + i * 3.3, v: -4.4, y: y + 1.6, w: 1.6, d: 0.06, h: 0.95, mat: 0x0d1014, solid: false }); B({ u: 7.6 + i * 3.3, v: -4.36, y: y + 1.64, w: 1.5, d: 0.01, h: 0.87, mat: { tex: 'emit', color: 0x3a6a9a }, solid: false }); }
      for (const [u, v] of [[6.5, 0.4], [10.9, 5.8], [13.1, -1.5], [8.7, 11.2]]) MAN(u, v, y + 0.22, { shirt: [0x2a5ad2, 0xc84d5a, 0x2b2b2b, 0x6b8f4a][(u | 0) & 3] });
      SUBZ('카디오 존', 'B4', '러닝머신 · 실내 사이클', [4.9, -4, 15.9, 20]);
      // ---- stretching / functional (north-centre): turf lane, mats, plyo boxes, rig ----
      HP({ tex: 'grass', color: 0x4f8a48 }, [-4, -19, 16, -15.5], y + 0.013);
      for (let i = 0; i < 4; i++) B({ u: 2 + i * 3.5, v: -17.2, y, w: 0.9, d: 0.6, h: 0.45 + (i % 2) * 0.15, mat: 0x2b2b2b });
      for (let u = -3; u <= 15; u += 1.8) for (const v of [-12, -9]) B({ u, v, y, w: 0.65, d: 1.8, h: 0.03, mat: [0x6a5aa0, 0x2b5a8a, 0x9a4a5a][((u + 3) / 1.8 | 0) % 3], solid: false });
      for (const u of [-3.5, 1.5, 6.5, 11.5]) B({ u, v: -6, y, w: 0.1, d: 0.1, h: 2.6, mat: 0x1a1a1a }); B({ u: 4, v: -6, y: y + 2.55, w: 15.2, d: 0.12, h: 0.12, mat: 0x1a1a1a, solid: false });
      for (let i = 0; i < 8; i++) CY(-3 + i * 0.6, -14.2, y, 0.13, 0.28, 0x2b2b2b, { seg: 8 });
      MAN(4, -12, y, { shirt: 0x9a4a5a }); MAN(8, -17, y, { shirt: 0x2b2b2b });
      SUBZ('스트레칭 · 기능성 존', 'B4', '터프 레인 · 매트 · 플라이오 박스', [-4, -20, 16, -4.5]);
      // ---- fitness desk at the elevator hall + water station ----
      B({ u: 12.8, v: 21.1, y, w: 5, d: 0.9, h: 1.08, mat: 0x2b241d, top: 0xefe7da }); MAN(12.8, 21.9, y, { shirt: 0x111111, rotY: FACE.N });
      B({ u: 15.4, v: 23.0, y, w: 0.6, d: 1.8, h: 2.0, mat: WALNUT }); for (let k = 0; k < 4; k++) B({ u: 15.08, v: 23, y: y + 0.3 + k * 0.42, w: 0.04, d: 1.6, h: 0.22, mat: 0xfbfaf6, solid: false });
      SG(['MARQUIS FITNESS DESK'], { u: 12.8, v: 20.6, y: y + 2.7, w: 3.6, h: 0.42, f: 'N', bg: '#2b241d', fg: '#d8b878', sub: '마르퀴스 피트니스 데스크' });
      B({ u: 5.4, v: 12, y, w: 0.6, d: 0.6, h: 1.2, mat: 0xd8dcdf }); CY(5.4, 12, y + 1.2, 0.2, 0.45, { tex: 'glass', color: 0xbfe0f0 }, { seg: 10, solid: false });
      SUBZ('피트니스 데스크', 'B4', '수건 · 락커 키 · PT 예약', [9.5, 19.5, 16, 24]);
      SUBZ('GX 스튜디오', 'B4', '필라테스 · 요가 · 그룹 운동', [17, -26, 33, -4]);
      SUBZ('85m 조깅 트랙', 'B4', '마르퀴스 피트니스', [-31, -17, -5, -0.5]);
      SUBZ('마르퀴스 피트니스', 'B4', '장비 350여 대 · 85m 조깅트랙 · GX 스튜디오', [-33, -20, 33, 22]);
      SUBZ('스쿼시 · 스크린 골프', 'B4', '마르퀴스 피트니스', [2, -40, 32, -30]);
    }
  }

  // =====================================================================
  // EXTERIOR — south entrance, signage, flags, planters
  // =====================================================================
  function exterior() {
    // South-facing doors and a covered pedestrian approach from the exit 3 side.
    const u=1.4,v=vS(u), deck=Y['3F'];
    // Haeahn's entrance elevation shows three glazed barrel vaults across the drop-off.
    // The central arch shares the pedestrian axis above the Famille gallery.
    const span=7, back=v+11.9, front=back+7.2;
    const glass={tex:'glass',color:0xbad4dc},rim=0x9c846e,strip={tex:'emit',color:0xffedd3};
    for(const bay of [-1,0,1]){
      const mid=u+bay*span;
      for(let i=0;i<12;i++){
        const arch=t=>[mid-span/2*Math.cos(t),deck+4.35+2.15*Math.sin(t)];
        const [x0,y0]=arch(i*Math.PI/12),[x1,y1]=arch((i+1)*Math.PI/12);
        const corners=[[x0,y0,back],[x1,y1,back],[x1,y1,front],[x0,y0,front]].map(([x,y,z])=>{
          const [wx,wz]=P(x,z);return [wx,y,wz];
        });
        // Each pane follows its real roof pitch, rather than reflecting as a flat sheet.
        const rise = y1-y0, run = x1-x0, length = Math.hypot(run,rise);
        const normal = [-rise*EV[0]/length,run/length,-rise*EV[1]/length];
        K.quad(glass,corners,normal);
        K.quad(glass,[...corners].reverse(),normal.map(n=>-n));

        if(i%3===0) ROD([x0,y0,back],[x0,y0,front],.055,rim);
      }
      for(const depth of [back,(back+front)/2,front])fixture('canopy',mid,depth,deck+4.35);
      // The architect's courtyard photo shows a row of bowed ribs, each with a
      // slim warm underside. Keep the insertions in the three vaults, not in
      // the street-wide lighting rig.
      for (const [fraction,power] of [[.26,.17],[.72,.12]]) {
        const [x,z]=mapPoint(...P(mid,back+(front-back)*fraction));
        K.streetLight?.(x,deck+5.4,z,power);
      }
      for (const fraction of [.18,.49,.81]) {
        const depth=back+(front-back)*fraction;
        const edge=(i,drop,dv)=>{
          const t=i*Math.PI/16, x=mid-span/2*Math.cos(t);
          const [wx,wz]=P(x,depth+dv);
          return [wx,deck+4.35+2.15*Math.sin(t)-drop,wz];
        };
        for(let i=0;i<16;i++){
          K.quad(0x6d594a,[edge(i,.085,-.081),edge(i+1,.085,-.081),
            edge(i+1,.085,.081),edge(i,.085,.081)],[0,-1,0]);
          K.quad(strip,[edge(i,.089,-.026),edge(i+1,.089,-.026),
            edge(i+1,.089,.026),edge(i,.089,.026)],[0,-1,0]);
          for(const side of [-1,1]) K.quad(rim,[edge(i,0,.081*side),
            edge(i+1,0,.081*side),edge(i+1,.085,.081*side),edge(i,.085,.081*side)],
          [SV[0]*side,0,SV[1]*side]);
        }
      }
    }
    fixture('bow',u,back-.61,deck+5.65);
    // The east frontage panel would stand inside the ballroom escalator wing, whose own south wall carries the cladding.
    fixture('frontage',u-9.31,back-.77,deck+4.52);
    for(const edge of [-1.5,-.5,.5,1.5]) for(const depth of [back,front]){
      CY(u+edge*span,depth,deck,.17,4.35,rim,{seg:10});
    }
    // The public entrance meets the kerb under the middle vault. The recessed
    // hotel wall behind the gallery is the inner threshold of this approach.
    const bronze=0x835c4a, mullion=0x342e2a;
    const facade=back-.15;
    for (const side of [-1,1]) {
      B({u:u+side*2.68,v:facade,y:deck,w:.54,d:.35,h:3.94,mat:bronze});
      // Fixed glass sidelights leave the centre open for walking in either direction.
      B({u:u+side*1.92,v:facade,y:deck,w:.94,d:.09,h:3.13,mat:GL,solid:true});
      for (let i=0;i<5;i++) {
        const x=u+side*(3+(.5+i)*1.48);
        B({u:x,v:facade,y:deck,w:1.48,d:.1,h:3.94,mat:{tex:'glass',color:0x505b61},solid:true});
        B({u:x-side*.73,v:facade+.07,y:deck,w:.06,d:.12,h:3.94,mat:mullion,solid:false});
      }
    }
    B({u,v:facade,y:deck+3.13,w:5.9,d:.36,h:.81,mat:bronze,solid:false});
    B({u,v:facade,y:deck+3.94,w:span*3,d:.4,h:.37,mat:0x604a40,solid:false});
    B({u,v:facade-.12,y:deck+4.31,w:span*3,d:.16,h:1.32,mat:0x796351,solid:false});
    B({u,v:facade+.193,y:deck+3.22,w:4.32,d:.045,h:.61,mat:0x473830,solid:false});
    SG('JW MARRIOTT',{u,v:facade+.226,y:deck+3.55,w:3.55,h:.38,f:'S',bg:null,fg:'#fff0d5',pxPerM:180});
    for (const rib of [-1.5,-.5,.5,1.5]) {
      B({u:u+rib*span,v:(back+front)/2,y:deck+4.29,w:.15,d:front-back,h:.08,mat:0x605344,solid:false});
    }
    // The official entrance image shows a separate amber soffit with a row
    // of recessed lights tucked behind the glazed vault. Retain all spans and grade.
    const soffitNear=facade+.18,soffitFar=back+1.68,soffitY=deck+3.94;
    K.texture('jwArrivalBronzeSoffit',512,128,(g,w,h)=>{
      const r=K.rand(42418);g.fillStyle='#a88760';g.fillRect(0,0,w,h);
      for(let i=0;i<w;i++){
        const shade=r();g.fillStyle=shade<.45?'#684b3424':'#edd3ab30';g.fillRect(i,0,1,h);
      }
      g.fillStyle='#6a50393b';g.fillRect(0,0,w,2);g.fillRect(0,h-2,w,2);
    },[2.2,.84]);
    B({u,v:(soffitNear+soffitFar)/2,y:soffitY,w:20.95,d:soffitFar-soffitNear,h:.17,
      mat:{tex:'jwArrivalBronzeSoffit',gloss:.33},side:0x68503b,solid:false});
    B({u,v:soffitFar-.027,y:soffitY-.012,w:21,d:.08,h:.20,mat:0x4f4942,solid:false});
    for(const dv of [.40,1.20])for(let n=-6;n<=6;n++){
      const x=u+n*1.51+(dv>.8 ? .16 : 0);
      CY(x,soffitNear+dv,soffitY-.016,.062,.018,0x665645,{seg:10,solid:false});
      CY(x,soffitNear+dv,soffitY-.020,.039,.008,{tex:'emit',color:0xffe1b9},{seg:10,solid:false});
    }
    // The two visual leaves tuck behind the sidelights. The existing
    // public opening and its collision stay exactly as they were.
    const T=K.THREE;
    const doorMetal=new T.MeshStandardMaterial({color:0x383132,roughness:.48,metalness:.43});
    const doorGlass=new T.MeshStandardMaterial({color:0x90a7b2,transparent:true,opacity:.26,roughness:.17,metalness:.08});
    const portalDepth=facade-.08;
    const rectangle=(Path,x0,y0,x1,y1)=>{
      const p=new Path();p.moveTo(x0,y0);p.lineTo(x1,y0);p.lineTo(x1,y1);p.lineTo(x0,y1);p.closePath();return p;
    };
    const frame=rectangle(T.Shape,-.713,.011,.713,3.077);
    frame.holes.push(rectangle(T.Path,-.667,.085,.667,3.003));
    // All four frame rails share one mesh and both halves reuse their geometry.
    const frameGeo=new T.ExtrudeGeometry(frame,{depth:.070,bevelEnabled:false});
    frameGeo.translate(0,0,-.035);
    const paneGeo=new T.PlaneGeometry(1.338,2.928);
    doorGlass.side=T.DoubleSide;
    const leaves=[];
    for(const side of [-1,1]){
      const group=new T.Group(),x=u+side*.725;
      [group.position.x,group.position.z]=P(x,portalDepth);
      group.position.y=deck;group.rotation.y=R;
      const frameMesh=new T.Mesh(frameGeo,doorMetal);
      const pane=new T.Mesh(paneGeo,doorGlass);
      pane.position.y=1.544;
      group.add(frameMesh,pane);K.addMesh(group);
      leaves.push({group,x,side});
    }
    let opening=0;
    const doorway=P(u,portalDepth);
    K.onFrame((dt,t,player)=>{
      const dx=player.x-doorway[0],dz=player.z-doorway[1];
      const target=Math.abs(player.y-deck)<1.8&&Math.abs(dx*EV[0]+dz*EV[1])<2.4&&Math.abs(dx*SV[0]+dz*SV[1])<3.45?1:0;
      const next=opening+(target-opening)*Math.min(1,dt*6);
      if(Math.abs(next-opening)<.0005)return;
      opening=next;
      for(const {group,x,side}of leaves){
        const shift=side*opening*1.37;
        group.position.x=doorway[0]+(x-u+shift)*EV[0];
        group.position.z=doorway[1]+(x-u+shift)*EV[1];
      }
    });
    // Valet arrival. The gallery is a through-route behind the sculpture,
    // with two unobstructed paths from the entrance past its low round base.
    const upper=Y['5F'], ceiling=upper+4.3, floor=deck+.025;
    const west=u-9.2,east=u+10.4,walnut=0x372820;
    const lounge=[west,v-.45,east,facade+.04];
    const {left,right,head,foot,up,down}=valetWell;
    const amber={tex:'emit',color:0xffcd89};
    SLAB(lounge,floor,{mat:'jwHoney',thick:.2});
    SLAB(lounge,ceiling,{mat:walnut,under:0x281f1b,thick:.30,walk:false});
    WL(west,v-.45,west,facade,deck,ceiling,{mat:{tex:'jwPodium'},mat2:walnut,floorH:4});
    WL(east,v-.45,east,facade,deck,ceiling,{mat:walnut});
    WL(west,v+.35,east,v+.35,deck,ceiling,{mat:walnut,openings:[
      {at:u-west,w:3.4,y0:deck,y1:deck+3.5},
      {at:(left+right)/2-west,w:right-left,y0:15.25,y1:24.65}
    ]});
    WL(west,facade,east,facade,deck+3.94,ceiling,{mat:{tex:'jwPodium'},mat2:walnut,floorH:4});
    ZN('JW 메리어트 현관 라운지','3F','유리 조각 · 카페 · 백화점 연결',lounge,deck-.12,ceiling,22);
    SG('신세계백화점 2층 연결통로 →',{u,v:v+.55,y:deck+3.17,w:2.35,h:.245,f:'S',bg:'#49392f',fg:'#fff1d8'});

    K.texture('jwLobbyContact',128,128,g=>{
      const wash=g.createRadialGradient(64,64,0,64,64,64);
      wash.addColorStop(0,'rgba(45,24,13,.72)');
      wash.addColorStop(.55,'rgba(45,24,13,.5)');
      wash.addColorStop(1,'rgba(45,24,13,0)');
      g.fillStyle=wash;g.fillRect(0,0,128,128);
    },[1,1],{transparent:true});
    // A shallow timber lining covers the rear faces of the exterior
    // entrance arch above the storefront when looking back from the gallery.
    B({u:(west+east)/2,v:facade-.93,y:deck+4.3,w:east-west,h:ceiling-deck-4.5,d:.12,mat:'jwWalnut',solid:false});
    B({u:(west+east)/2,v:facade-.46,y:deck+4.33,w:east-west,h:.12,d:1.06,mat:0x53402e,solid:false});
    for(const y of [deck+4.41,deck+7.59,deck+10.77]){
      B({u:(west+east)/2,v:facade-1.013,y,w:east-west,h:.058,d:.056,mat:amber,solid:false});
    }
    const shadow=(x,z,rx,rz=rx,y=floor)=>{
      K.quad('jwLobbyContact',RECT(x-rx,z-rz,x+rx,z+rz).map(([a,b])=>[a,y+.007,b]),[0,1,0]);
    };
    // Photo 11: paired cylindrical walnut columns, lattice, pale stone foot,
    // and warm light grazing the vertical fins over the rear opening.
    for(const x of [u-3.48,u+3.48]) for(const z of [v+2.71,v+8.48]){
      shadow(x,z,.88);
      CY(x,z,floor,.47,.18,'jwGreyStone',{seg:24});
      CY(x,z,floor+.18,.41,ceiling-floor-.46,'jwWalnut',{seg:24});
      for(let y=floor+.18;y<ceiling-.3;y+=3.08)
        CY(x,z,y,.416,.026,0x3b261a,{seg:24,solid:false});
    }
    for(const [a,b] of [[west+.1,left-.09],[right+.09,east-.08]]){
      const start=deck+3.57, width=b-a;
      for(const y of [start,start+4.5]){
        B({u:(a+b)/2,v:v+.5,y,w:width,h:2.79,d:.14,mat:0xc18758,solid:false});
        B({u:(a+b)/2,v:v+.57,y,w:width,h:.062,d:.11,mat:amber,solid:false});
      }
      for(let x=a+.05;x<b;x+=.205)
        B({u:x,v:v+.69,y:start,w:.088,d:.2,h:ceiling-.3-start,mat:'jwWalnut',solid:false});
    }
    for(let i=-7;i<=7;i++) for(let j=0;j<16;j++){
      const long=(i+j)%2===0;
      B({u:u+i*.625,v:v+.98+j*.68,y:ceiling-.4,w:long?1.01:.055,d:long?.055:1.13,
        h:.11,mat:long?0x95694a:0x70482e,solid:false});
    }
    for(const x of [u-2.4,u+2.4]) for(const z of [v+1.92,v+5.56,v+9.53])
      CY(x,z,ceiling-.43,.14,.125,strip,{seg:12,solid:false});

    // Photo 15: reuse the individually shaped glass beads from the existing
    // atrium installation, instanced in a single draw for this taller axis.
    const art=v+5.57, plinthH=.29;
    shadow(u,art,1.87);
    shadow(u,art,.87,.67,floor+plinthH);
    CY(u,art,floor,1.13,.09,0x72675a,{seg:40});
    CY(u,art,floor+.09,1.25,plinthH-.09,'jwGreyStone',{seg:40});
    // Low protective cords keep the player's half-metre step from letting
    // them walk through the sculpture, leaving clear paths on either side.
    const posts=8,post=(i)=>[u+1.43*Math.sin(i*Math.PI/4),art+1.43*Math.cos(i*Math.PI/4)];
    for(let i=0;i<posts;i++){
      const [a,b]=post(i),[c,d]=post(i+1);
      CY(a,b,floor,.085,.023,BRONZE,{seg:12,solid:false});
      CY(a,b,floor+.02,.014,.674,0xc2b7a3,{seg:8,solid:false});
      ROD([a,floor+.66,b],[c,floor+.66,d],.008,0xa49075);
      const [x,z]=P(a,b),[x1,z1]=P(c,d);
      K.phys.addWall(x,z,x1,z1,floor,floor+.67,.012,'jwmarriott');
    }
    const count=Object.values(arrivalBeads).reduce((n,list)=>n+list.length,0);
    const sculpture=new T.InstancedMesh(new T.SphereGeometry(1,10,7),
      new T.MeshPhongMaterial({color:0xffffff,emissive:0x4b4438,specular:0xfff6dd,shininess:68}),count);
    const bead=new T.Object3D(), vertical=new T.Vector3(0,1,0);
    const [sx,sz]=P(u,art), ratio=(ceiling-.3-floor-plinthH)/(15.36-.297);
    sculpture.name='JW 현관 · 유리 고리 조각';
    // The kit's culling batches retain per-instance world matrices only.
    const artPose=new T.Matrix4().makeRotationY(R).setPosition(sx,floor+plinthH,sz);
    const glassColors=[0xfffcef,0xd2e0dc,0xf5dca6,0xfff7de,0xebedf1].map(c=>new T.Color(c));
    let n=0;
    for(const [key,list] of Object.entries(arrivalBeads)){
      const y=arrivalRows.find(r=>r.key===key).y;
      for(const b of list){
        bead.position.set(b.x,(b.z+y-.297)*ratio,b.d);
        bead.quaternion.setFromUnitVectors(vertical,new T.Vector3(b.axis[0],b.axis[2],b.axis[1]));
        bead.scale.set(b.rx,b.rz*ratio,b.ry);bead.updateMatrix();
        sculpture.setMatrixAt(n,bead.matrix.premultiply(artPose));sculpture.setColorAt(n++,glassColors[b.variant%glassColors.length]);
      }
    }
    K.addMesh(sculpture,{stationaryInstances:true});

    // Left-hand lounge bay. Keep this unbranded pending a confirmed tenant.
    const counter=west+2.75;
    shadow(counter,v+3.4,2.99,1.19);
    MAN(counter+.17,v+2.18,floor,{shirt:0x1e2324,rotY:FACE.S});
    B({u:counter,v:v+3.4,y:floor,w:4.32,h:.97,d:1.01,mat:'jwWalnut'});
    B({u:counter,v:v+3.4,y:floor+.97,w:4.46,h:.085,d:1.14,mat:'jwGreyStone',solid:false});
    B({u:counter,v:v+3.925,y:floor+.86,w:4.3,h:.035,d:.04,mat:amber,solid:false});
    B({u:counter,v:v+2.46,y:floor+3.5,w:5.31,h:.26,d:3.66,mat:'jwWalnut',solid:false});
    for(let i=-2;i<=2;i++) CY(counter+i*.89,v+3.39,floor+3.44,.104,.07,strip,{solid:false});
    SG('C O F F E E',{u:counter,v:v+1,y:floor+2.69,w:1.98,h:.355,f:'S',bg:'#342620',fg:'#ffe4ae'});
    B({u:counter-1.08,v:v+3.34,y:floor+1.06,w:1.58,d:.68,h:.56,mat:GL,solid:false});
    for(let i=0;i<2;i++){
      const y=floor+1.07+i*.241;
      B({u:counter-1.08,v:v+3.34,y,w:1.59,d:.69,h:.026,mat:0xb5926b,solid:false});
      for(let j=0;j<5;j++) CY(counter-1.68+.3*j,v+3.44,y+.032,.109,.116,i?0xffd092:0x954d2b,{seg:9,solid:false});
    }
    B({u:counter+.63,v:v+3.35,y:floor+1.06,w:.83,h:.47,d:.55,mat:0x302925,solid:false});
    for(let i=0;i<3;i++) CY(counter+1.29+.18*i,v+3.52,floor+1.06,.065,.19,IVORY,{solid:false});
    for(const z of [v+6.36,v+8.52]){
      const [a,b]=P(west+.125,z-.98),[c,d]=P(west+.125,z+.98);
      K.quad('jwWallWash',[[a,floor+.68,b],[c,floor+.68,d],[c,floor+3.76,d],[a,floor+3.76,b]],[EV[0],0,EV[1]]);
      B({u:west+.19,v:z,y:floor+2.26,w:.16,d:.31,h:.55,mat:amber,solid:false});
    }
    for(const x of [u-2.49,u+2.49]){
      CY(x,v+1.04,floor,.37,.76,'jwDarkMarble',{seg:18});
      FLOWER(x,v+1.04,floor+.76,.97,[0xf3d799,0xf6ecdc,0xedbf72,0x788a45],{stems:21,roundStems:true});
      shadow(x,v+1.04,.61);
    }
    SOFA(west+.81,v+7.44,floor,4.24,'E',0xa26f4d);
    for(const z of [v+6.36,v+8.52]){
      ROUND(west+1.98,z,floor,.51,.65,'jwDarkMarble');
      shadow(west+1.98,z,.67);
      shadow(west+3.18,z,.57);
      CHAIR(west+3.18,z,floor,'W',0xc1a388);
      CY(west+1.98,z,floor+.66,.065,.134,IVORY,{solid:false});
    }

    // The lower route turns into its own department-store passage behind
    // the artwork. The salon floor occupies the far side of these partitions.
    const passageMat={tex:'wood',color:0x49392e};
    // The public display arcade has pale travertine, while the rooms on the reverse
    // side of these same partitions keep their original finish.
    const limestone={tex:'jwPassageTravertine'};
    for(const [a,b,c,d] of [[-.9,60.6,-.9,56.5],[-.9,56.5,24.25,56.5],
      [3.68,60.45,27.05,60.45],[27.05,60.45,27.05,29.2],
      // Recess this partition beside the 4F down flight; its former straight
      // run occupied the tread centre while the adjacent up flight stayed clear.
      [24.25,56.5,24.25,42.0],[24.25,42.0,25.12,41.4],
      [25.12,41.4,25.12,31.0],[25.12,31.0,24.25,30.2],[24.25,30.2,24.25,29.2]]){
      const mu=(a+c)/2,mv=(b+d)/2;
      const vLeg=Math.abs(c-a)<Math.abs(d-b);
      const facing= vLeg ? -(d-b)*((mv>56.5?13.05:25.65)-mu) : (c-a)*(58.47-mv);
      const arcSide=facing>=0;
      WL(a,b,c,d,deck,deck+3.8,{mat:arcSide?limestone:passageMat,mat2:arcSide?passageMat:limestone});
    }
    for(const r of [[-.9,56.5,27.05,60.45],[24.25,29.15,27.05,56.5]]){
      // Gallery finish layer 3.2 cm proud of the 3F slab: visual only, walking stays on deck.
      SLAB(r,deck+.032,{mat:{tex:'jwGalleryFloor',gloss:.30},thick:.05,walk:false});
      ZN('신세계백화점 연결통로','3F','신관 2층 방면',r,deck-.08,deck+3.8,28);
    }
    const soffit={mat:passageMat,under:'jwPassageSoffit',thick:.07,walk:false};
    SLAB([-.9,56.5,27.05,60.45],deck+3.46,soffit);
    // Follow the same recess as the wall so the adjacent rising escalator remains uncovered.
    K.slab([[24.25,29.15],[27.05,29.15],[27.05,56.5],[24.25,56.5],[24.25,42],
      [25.12,41.4],[25.12,31],[24.25,30.2]].map(([u,v])=>P(u,v)),deck+3.46,soffit);
    registerRetailGallery(baseKit,P,RECT,R,deck);
    // Below the 3F floor the House lift hall (centralcity, walnut east wall at JW u 26.83), the hall
    // timber at u 27.30 and the partition below close the House side of the former ramp slot.
    WL(27.05,20.5,27.05,29.25,7,deck-.3,{mat:passageMat});
    // The elevated belts run forward over the lower retail gallery. The
    // bridge underside clears its ceiling, preserving both public routes.
    for(const [x,dir] of [[up,'up'],[down,'down']]){
      K.escalator(...P(x,foot),...P(x,head),{ya:floor,yb:upper,dir,w:1.1,openTruss:true});
    }
    for(const x of [left,right]){
      WL(x,head,x,v+.36,15.25,upper,{mat:'jwWalnut',mat2:'jwWalnut'});
      RAIL(x,head,x,v+.36,upper);
    }
    WL(left,head,right,head,15.25,upper-.33,{mat:'jwWalnut'});
    SG('5F   그랜드 볼룸   ↑',{u:(left+right)/2,v:v+.61,y:24.92,w:2.78,h:.31,f:'S',bg:'#37291f',fg:'#ebd4a1'});
    SG('연회장   ↑',{u:left-.09,v:foot+.26,y:deck+1.65,w:1.01,h:.26,f:'S',bg:'#37291f',fg:'#ebd4a1'});
    CY(left-.09,foot+.26,floor,.042,1.59,BRONZE,{solid:false});
    const [boardX,boardZ]=P(up,foot+.9);
    K.zone({name:'연회장 에스컬레이터',floor:'3F',sub:'현관 라운지 ↔ 그랜드 볼룸',poly:RECT(left,head,right,foot+1.78),
      y0:deck-.12,y1:upper-.2,priority:23,mapArrival:{x:boardX,y:floor,z:boardZ,yaw:yawTo(0,-1)}});
    ZN('그랜드 볼룸 입구','5F','연회장 포이어',[left,head-3.55,right,head],upper-.15,upper+3.9,25);
    // Keep the outer cladding and footing where the previous lateral bank stood.
    SLAB([east,v-.4,27.2,facade],ceiling,{mat:walnut,under:walnut,walk:false});
    const outerPanel={tex:'jwPodium'};
    WL(east,facade,27.2,facade,deck,ceiling,{mat:outerPanel,mat2:walnut,floorH:4});
    WL(27.2,v-.4,27.2,facade,deck,ceiling,{mat:walnut,mat2:outerPanel,floorH:4});
    WL(u+7,facade,27.2,facade,8.7,deck,{mat:'jwGreyStone'});
    WL(27.2,v-.4,27.2,facade,8.7,deck,{mat:'jwGreyStone'});
    WL(u+7,v+.35,27.2,v+.35,8.7,deck,{mat:'jwGreyStone',solid:false});
    SPAWN('JW 메리어트 정문',u,facade-1,deck,0,-1);
    // sidewalk planters along the east side
    for (let v = -50; v <= 30; v += 10) { B({ u: 35.0, v, y: 0, w: 1.4, d: 3.6, h: 0.6, mat: { tex: 'jwStone' } }); TREE(35.0, v, 0.6, { h: 6, kind: 'zelkova' }); }
    CROWD([33.5, -40, 37.5, 36], 0, 8, 1501);
  }
}
