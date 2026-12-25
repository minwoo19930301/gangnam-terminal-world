import {roofTerrace} from './_familleRoofTerrace.js';
import {eastCap} from './_familleGarageCap.js';
import {westGardenRoof,eastGardenDatum} from './_familleGardenRoof.js';
import {garageDecks} from './_familleGarage.js';
import {nulang} from './_familleNulang.js';
import {texas} from './_familleTexas.js';
import {deckRetail} from './_familleDeckRetail.js';
import {parkingOpening,parkingFlight,gardenStairCover} from './_familleDeckStair.js';
import {deckKit} from './_familleDeck.js';
import {rendeja} from './_familleRendeja.js';
import {coffeeRoom,coffeeStreet,gardenBridge} from './_familleUpperWalk.js';
import {upperGalleryKit,entranceGallery,upperFanlight,arrivalArcade} from './_familleUpperGallery.js';
import {brickHallRooms,agraPendant,waffleFixtures} from './_familleMerchantRooms.js';
import {flightTrim} from './_famillePavilion.js';
import {houseFront,hallFurniture} from './_familleEastHall.js';
import {buildShowcases} from './_familleShowcase.js';
import {finishes} from './_familleCraft.js';
import {buildRearArcade} from './famille_rear_arcade.js';
import {shopSign} from './famille_signs.js';
import {vaultPoints, vaultTriangles} from '../../assets/models/interior-architecture/vault-contact.js';
import {buildFamilleSubway,familleSubwayWell} from './_familleSubway.js';
import {familleY,retailKit} from './famille_grade.js';
import {buildGalleryRestaurants} from './famille_gate1_dining.js';
import {galleryShopfronts} from '../../assets/models/famille-shopfront/model.js';
import {FA,FB,upperPoint as FP,diningSpan} from './_familleUpperPlan.js';
import { beanBrothers } from '../../assets/models/bean-brothers/room.js';
import {terminalPoint} from './sweet-park-plan.js';
import {placeCharDining} from '../../assets/models/char-dining/place.js';
import { loadArchitecture, placeArchitecture } from '../../assets/models/interior-architecture/model.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import {soi,kervan,ebt,diningStreet} from './_familleUpperDining.js';
import { gardenSurface } from './_gardenGrade.js';
import { relief } from '../banpo_relief.js';
import { displayGoods } from '../../assets/models/shopping-goods/counter.js';

// Local route tests and the browser share the two meshes exported from gallery.blend.
const fixtureURL = new URL('../../assets/models/famille/gallery.glb', import.meta.url);
const fixtureBytes = fixtureURL.protocol === 'file:'
  ? await (await import('node:fs/promises')).readFile(fixtureURL)
  : new Uint8Array(await (await fetch(fixtureURL)).arrayBuffer());
const galleryFixtures = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
  fixtureBytes.buffer.slice(fixtureBytes.byteOffset, fixtureBytes.byteOffset + fixtureBytes.byteLength), ''
)).scene;

// Round 20. The user's 2026-11-07 photographs override the older GPS/plan fit.
// The indoor restaurant street meets parking 2F. The garden is above parking 3F.
const galleryRib = await loadArchitecture('gallery-rib.glb');

export const meta = {
  id: 'famille', name: '파미에스테이션', claims: [414891732],
  claimRoads: [],
  // A scene transfer advances the player by 1.5 m. Keep both arrivals on
  // the flat side of the sill, clear of the eight exterior treads.
  additionalEntrances: [...[21.86,1.945].map(v=>{
    const [x,z]=FP(-7.35,v);
    return {x,z,y:familleY,w:2.7,nx:FA,nz:-FB,other:null,authoredDoor:true};
  }),
  // The vestibule is enclosed on both sides. A single door at the
  // outside of the canopy lands arrivals in the clear, 2.37 m from
  // the shaft centre. A side portal put people on a rising road ramp.
  {x:69.4-3.87*FB,z:152.5-3.87*FA,y:0,w:2.173,nx:-FB,nz:-FA,other:null,authoredDoor:true},
  {"x":74.47,"z":148.36,"y":12.6,"w":3.4,"nx":-0.956,"nz":0.295,"other":null},{"x":73.44,"z":147.19,"y":9,"w":5,"nx":-0.896,"nz":0.445,"other":null},{"x":261.26,"z":86.28,"y":12.6,"w":10,"nx":0.896,"nz":-0.445,"other":null}],
  sources: [
    'refs/user_walk/20261107/manifest.json', 'refs/user_walk/20261107/places.json',
    '.codex-jobs/evidence/up20_famille.json',
    '.codex-jobs/evidence/centralcity_r19_snapshot.js', 'data/research/famille.json',
  ],
};
const FR = (a,b,c,d) => [FP(a,b),FP(c,b),FP(c,d),FP(a,d)];
const FROT = Math.atan2(FB,FA);
const zinc=0x4e6763, flashing=0x79918a;

export function build(K) {
  familleMaterials(K);
  buildDeck(K);
  K.withTerrainSurface(relief(...FP(15,4))+familleY,()=>buildHall(retailKit(K),K));
  buildUpper(K);
}

function familleMaterials(K){
  // A kiln blend of six wire-cut buff bricks. The thin dark top bedding
  // and broken arris catch the relief of the brick, including the high piers.
  let seed=395217;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  K.texture('famille-buff',768,512,(g,w,h)=>{
    g.fillStyle='#cfc1ab';g.fillRect(0,0,w,h);
    const brick=['#b8875c','#c69970','#bc8d62','#c89770','#c0926b','#cda17c'];
    for(let r=0;r<16;r++)for(let c=-1;c<8;c++){
      const x=c*96+(r%2)*48,y=r*32;
      g.fillStyle='#9e7c5f';g.fillRect(x+1,y+1,93,29);
      g.fillStyle=brick[Math.floor(random()*6)];g.fillRect(x+2,y+2.3,92,27.75);
      g.fillStyle='#ffdcb178';g.fillRect(x+3,y+29,90,1.25);
      for(let j=0;j<18;j++){
        const m=random()*1.8;
        g.fillStyle=j%3?'rgba(85,53,36,.068)':'rgba(255,221,177,.31)';
        g.fillRect(x+3+random()*86,y+random()*6+2.7,m,random()*16+3);
      }
    }
    for(let i=0;i<27000;i++){
      g.fillStyle=i%2?'rgba(89,62,46,.12)':'rgba(245,222,188,.2)';
      g.fillRect(random()*w,random()*h,random()*2+.5,random()*2+.7);
    }
  },[1.79,1.08]);
  K.texture('famille-plank',768,512,(g,w,h)=>{
    g.fillStyle='#9f9991';g.fillRect(0,0,w,h);
    for(let r=0;r<16;r++)for(let c=-1;c<3;c++){
      const x=c*256+(r%4)*64,y=r*32;
      const v=177+Math.floor(random()*31);
      g.fillStyle='rgb('+v+','+(v-4)+','+(v-12)+')';g.fillRect(x+.65,y+.65,254.7,30.7);
      g.fillStyle='#fffdf5a6';g.fillRect(x+1,y+1,254,.96);
      for(let j=0;j<46;j++){
        const u=x+random()*190,t=y+3+random()*25;
        g.strokeStyle=j%2?'rgba(255,242,220,.2)':'rgba(128,91,55,.10)';
        g.lineWidth=.3+random();g.beginPath();g.moveTo(u,t);
        g.bezierCurveTo(u+16,t-.7,u+29,t+2.3,u+63,t);g.stroke();
      }
    }
  },[3.8,2.35]);
  K.texture('famille-gingham',64,64,(g,w,h)=>{
    g.fillStyle='#f4e3d5';g.fillRect(0,0,w,h);
    g.fillStyle='#e7b6ac';g.fillRect(0,0,w/2,h);g.fillRect(0,0,w,h/2);
    g.fillStyle='#d99e97';g.fillRect(0,0,w/2,h/2);
  },[.19,.19]);
  K.texture('famille-mint-tiles',64,64,(g,w,h)=>{
    g.fillStyle='#b5cdc1';g.fillRect(0,0,w,h);
    g.fillStyle='#95b3a7';g.fillRect(1,1,w-2,h-2);
  },[.095,.095]);
  // Port the r19 food-led poster vocabulary with original procedural artwork.
  K.texture('famille-ebt-menu',256,320,(g,w,h)=>{
    g.fillStyle='#e7b956';g.fillRect(0,0,w,h);
    for(const[cx,cy,rr,bread]of [[.26,.23,.23,true],[.73,.47,.27,false],[.27,.77,.22,true]]){
      const x=cx*w,y=cy*h,r=rr*w;g.fillStyle='#b27b3e';g.beginPath();g.ellipse(x,y,r,r*(bread?.76:1),0,0,Math.PI*2);g.fill();
      g.fillStyle='#f4cf72';g.beginPath();g.ellipse(x,y,r*.91,r*(bread?.65:.91),0,0,Math.PI*2);g.fill();
      for(let i=0;i<17;i++){const a=i*2.4,d=r*.73*Math.sqrt((i+.5)/17);g.fillStyle=['#a64d32','#6e7042','#ede0a2'][i%3];g.beginPath();g.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,4+i%3,3+i%2,a,0,Math.PI*2);g.fill();}
    }
  },[1.4,1]);
}
function buildUpper(K){
  const B=(u,v,y,w,d,h,mat,extra={})=>{const[x,z]=FP(u,v);return K.box({x,z,y,w,d,h,rotY:FROT,mat,...extra});};
  const W=(a,b,c,d,lo,hi,mat,extra={})=>K.wall(...FP(a,b),...FP(c,d),lo,hi,{mat,thick:.16,...extra});
  const S=(text,u,v,y,w,h,normal='v',o={})=>{const[x,z]=FP(u,v);K.sign(text,{x,z,y,w,h,rotY:normal==='v'?FROT:normal==='-v'?FROT+Math.PI:normal==='u'?FROT-Math.PI/2:FROT+Math.PI/2,bg:null,fg:'#eee8d9',...o});};
  const slab=(a,b,c,d,y,mat,opts={})=>K.slab(FR(a,b,c,d),y,{mat,thick:.22,under:'ceiling',...opts});
  // L1/L4/L5/L12: survey-photo stations, not percentages of an old plan.
  const upper=upperGalleryKit(K,{P:FP,rect:FR,R:FROT,beam:fBeam});
  const stairEdge=entranceGallery(upper);
  slab(-28.1,17.9,-14,21.1,5,'famille-plank');
  slab(-27,11.8,4.2,17.9,5,'famille-plank'); // north restaurant bays
  slab(-14,17.9,4.2,25.2,5,'famille-plank');
  slab(4.2,13,8.55,25.2,5,'famille-plank'); // west hall / arched window
  slab(8.55,19.3,14.4,25.2,5,'famille-plank'); // landing behind escalator heads
  // No ground slab below the elevated east street: exits 2/7 and the exit-3
  // stair/canopy retain their own ground holes and headroom under +5 m.
  W(-41,21.1,-27.8,21.1,5,7.85,0xe9e3dc,{openings:[{at:6.4,w:2.5,y0:5,y1:7.5}]});
  W(stairEdge,17.9,-27,17.9,5,7.85,0xe9e3dc);
  // Collision behind the entrance panel, closing the gap to the deck's west wall.
  W(-39.95,17.0,-39.95,17.75,5,7.85,0x303333);
  W(-39.95,17.75,-38.68,17.75,5,7.85,0x282722);
  // The open lobby slab follows the diagonal head of the flight. Only
  // its short west return needs a guard beyond the physical handrail.
  W(-38.68,17.75,-38.68,16.86,5,6.1,0xbebdb6);
  W(-38.68,16.86,-38.34,16.86,5,6.1,0xbebdb6);
  W(-28.1,17.9,-28.1,21.1,5,7.85,0x1c1b19,{openings:[{at:1.6,w:2.6,y0:5,y1:7.55}]});
  W(-28.1,21.1,-14,21.1,5,8.65,'famille-buff');
  W(-27,11.8,-14,11.8,5,8.65,'famille-buff');
  W(-14,11.8,4.2,11.8,5,9.55,'famille-buff');
  W(-14,25.2,14.4,25.2,5,9.6,'famille-buff');
  W(-27,11.8,-27,17.9,5,8.65,'famille-buff');
  // Along the right of EBT the gallery passes beneath the hotel court.
  // Keep the escalator landing intact. Both retaining walls in streets.js
  // have the same 3.04 m clear opening as this stretch of the corridor.
  const north=20.68,south=23.72,mid=(north+south)/2;
  W(14.4,19.3,14.4,25.2,5,9.6,'famille-buff',{openings:[{at:mid-19.3,w:south-north,y0:5,y1:8.23}]});
  const cream=0xefe9dd, bronze=0x594835;
  const aisle=FR(14.4,north,52,south), cafe=FR(22.5,south,37.5,south+3);
  const hallZone=(poly,name,sub,priority=15)=>K.zone({name,floor:'2F',sub,poly,y0:4.8,y1:8.45,priority});
  K.slab(aisle,5,{mat:'famille-plank',thick:.22});
  K.slab(aisle,8.43,{mat:zinc,under:cream,thick:.20,walk:false});
  W(14.4,north,52,north,5,8.23,'famille-buff');
  for(const [a,b] of [[14.4,22.5],[37.5,52]]) W(a,south,b,south,5,8.23,'famille-buff');
  hallZone(aisle,'파미에스테이션','빈브라더스 · 신세계아카데미 · 서초구 육아나눔터');

  // The FP203 coffee bar uses depth s and transverse t. Here +s follows
  // +v into the shop and positive t runs back towards the escalators.
  K.slab(cafe,5,{mat:'tile',thick:.22});
  K.slab(cafe,8.62,{mat:zinc,under:cream,thick:.2,walk:false});
  beanBrothers(K,{
    R:FROT, P:(s,t)=>FP(-t,s), RECT:(a,b,c,d)=>FR(-d,a,-b,c),
    lwall:(a,b,c,d,lo,hi,o)=>W(-b,a,-d,c,lo,hi,o.mat,o),
    lbox:(s,t,ds,dt,y,h,mat,o)=>B(-t,s,y,dt,ds,h,mat,o),
    lsign:(text,s,t,y,w,h,face,o)=>S(text,-t,s,y,w,h,face==='N'?'-v':'v',o),
  },south,-37.5,south+3,-22.5,5);
  hallZone(cafe,'빈브라더스','파미에스테이션 · 카페',21);
  B(30,south,7.81,15,.18,.62,0x292a29,{solid:false});
  shopSign(K,'BEAN BROTHERS',30,south-.11,7.98,3.12,.34,'-v');
  S('빈브라더스',22.42,south-.47,7.37,.92,.32,'-u',{bg:'#252726',box:.065,twoSided:true});

  // Ease into the garden at the existing stair guard. Use the terminal
  // frame at the last cross section so both decks share the same edge.
  const start=[FP(52,north),FP(52,south)];
  const end=[terminalPoint(202.60,38.45),terminalPoint(206.10,38.45)];
  const link=[start[0],end[0],end[1],start[1]];
  // Share the garden landing's finished level over the sloping ground.
  K.withTerrainAnchor(...terminalPoint(190,10),()=>{
    K.slab(link,5,{mat:'famille-plank',thick:.22,edgeMat:bronze});
    K.slab(link,8.43,{mat:zinc,under:cream,thick:.2,edgeMat:zinc,walk:false});
    hallZone(link,'파미에스테이션 정원 연결통로','신세계아카데미 · 서초구 육아나눔터');
    gardenBridge(upper,start,end,link);
  });
  coffeeStreet(upper);
  coffeeRoom(upper);
  // The dead-end directory wall stops short of the restaurant street's
  // northern opening: the photographed slight northward turn remains open.
  W(-13.8,19.9,-13.8,21.15,5,8.5,'famille-buff');
  W(-14,21.1,-14,25.2,5,9.55,'famille-buff');
  // Close the two vertical changes of roof level over the dining corridor.
  // The original wood and dark slatted soffits remain visible from below.
  W(-28.1,17.9,-28.1,21.1,7.85,8.65,0x3a2a22,{mat2:zinc,solid:false});
  W(-14,11.8,-14,21.1,8.65,9.55,0x282624,{mat2:zinc,solid:false});
  const metalRoof=(a,b,c,d,y,under)=>{
    slab(a,b,c,d,y,zinc,{under,walk:false,edgeMat:zinc});
    for(const v of [b,d])B((a+c)/2,v,y-.12,c-a,.32,.16,flashing,{solid:false});
    for(let u=a+.3;u<c;u+=.9)B(u,(b+d)/2,y,.035,d-b,.045,flashing,{solid:false});
  };
  // Cap the battens and twin light panels at the top landing.
  slab(-40.55,14.3,-36,18.05,8.29,zinc,{under:0xe6e4da,walk:false,thick:.14,edgeMat:flashing});
  W(-40.55,17.9,-36,17.9,7.85,8.29,zinc,{solid:false});
  metalRoof(-41,17.9,-28.1,21.1,7.85,{tex:'wood',color:0x3a2a22});
  metalRoof(-28.1,11.8,-14,21.1,8.65,0x141414);
  metalRoof(-14,11.8,8.55,25.2,9.55,0x141414);
  metalRoof(8.55,20,14.4,25.2,9.55,0x2a201a);
  // L6: K.escalator expects low -> high even for the down conveyor.
  const ascents=[[22,155.5,25.9,165.8,'down'],[20.2,156.2,24.1,166.5,'up']];
  for(const [x,z0,endX,z1,dir] of ascents){
    K.escalator(x,z0,endX,z1,{ya:familleY,yb:5,w:1.1,dir,openTruss:true,
      sideMat:0x737670,truss:0x5b5b52});
    // Boxed toe and cross-member end where a standing visitor has
    // 2.32 m of headroom. The rear cross aisle is open underneath.
    const slope=Math.atan2(endX-x,z1-z0),len=Math.hypot(endX-x,z1-z0);
    const toe=.9/(5-familleY),cross=3.22/(5-familleY);
    const pos=(t,h=0)=>[x+t*(endX-x),familleY+h,z0+t*(z1-z0)];
    const h=2.256,pt=pos(cross);
    K.box({x:pt[0],z:pt[2],rotY:slope,w:1.057,d:.168,y:familleY,h,mat:'famille-buff'});
    K.box({x:pt[0],z:pt[2],rotY:slope,w:1.15,d:.256,y:familleY+h-.192,h:.18,mat:0xdfd7c4,solid:false});
    const shoe=pos((toe+cross)/2);
    K.box({x:shoe[0],z:shoe[2],rotY:slope,w:1.03,d:len*(cross-toe),y:familleY,h:.184,mat:0x4d473c});
    for(const side of [-1,1]){
      const dx=.518*Math.cos(slope)*side,dz=-.518*Math.sin(slope)*side;
      const panel=(t,y)=>{const p=pos(t,y);return [p[0]+dx,p[1],p[2]+dz];};
      for(let j=0;j<6;j++){
        const a=toe+(cross-toe)*j/6,b=a+(cross-toe)/6-.0015;
        const top=t=>(t-toe)*(5-familleY);
        K.quad('famWalnutReeds',[panel(a,.037),panel(b,.037),panel(b,top(b)),panel(a,top(a))],
          [dx/.518,0,dz/.518],[[0,0],[1,0],[1,top(b)],[0,top(a)]]);
      }
    }
  }
  K.detail({name:'파미에 동관 · 상하행 스테인리스 트러스',floor:'1F',
    poly:FR(9.76,7.51,13.92,19.87),y0:familleY,y1:6.24,visualOnly:true},()=>{
    for(const [x,z0,endX,z1,dir] of ascents)
      flightTrim(K,{x,z0,endX,z1,ya:familleY,yb:5,w:1.1,dir,tube:(a,b,t,m)=>fBeam(K,a,b,t,m)});
  });
  // Head comb plates bridge the 9 cm v-coordinate difference, without filling
  // any of the descending void below v=19.2.
  slab(8.55,18.7,9.95,19.3,5,'famille-plank',{thick:.16});
  slab(9.95,19.16,11.55,20.05,5.009,'metal',{thick:.04});
  slab(11.85,19.18,13.4,20.05,5.009,'metal',{thick:.04});
  upperFanlight(upper);
  // Parapet on the open north end over the hall, and collision for the drawn
  // balustrades either side of the escalator heads (u 9.95..13.4 stays open).
  W(4.2,11.8,4.2,13,5,6.05,'famille-buff');
  W(4.2,13,8.55,13,5,6.05,'famille-buff');
  W(8.55,19.26,9.95,19.26,5,6.03,upper.glass,{thick:.035});
  W(13.4,19.26,14.4,19.26,5,6.03,upper.glass,{thick:.035});
  arrivalArcade(upper);
  K.zone({name:'파미에스테이션',floor:'2F',sub:'차알 · 소이연남 · 케르반 · 이비티',poly:FR(-41,11.8,14.4,25.2),y0:4.8,y1:9.65,priority:15});
  K.spawn({name:'파미에 2층 식당가',x:47.8,y:5,z:157.7,yaw:111*Math.PI/180,group:'파미에스테이션'});
  K.spawn({name:'파미에 에스컬레이터 상단',x:25.5,y:5,z:167.2,yaw:21*Math.PI/180,group:'파미에스테이션'});

  W(-27,17.9,-5.5,17.9,5,6.1,upper.glass,{thick:.035,openings:[{at:3.6,w:1.36,y0:5,y1:6.1},{at:13.2,w:1.36,y0:5,y1:6.1},{at:18.6,w:1.36,y0:5,y1:6.1}]});
  // The 2F indoor dining span has a continuous floor and structural ceiling.
  for(const yy of [5,8.43])K.occludingSlab({poly:FR(...diningSpan),y:yy,eyeMin:5.05,eyeMax:8.37});
  placeCharDining(K,FP,FROT);
  diningStreet(upper);
  soi(upper);
  kervan(upper);
  ebt(upper);
  upper.detail('하행 에스컬레이터 1층 안내',9.9,19.6,13.55,21.3,()=>{
    const f=upper.frame(11.673,20.273);
    f.box(0,0,2.789,2.855,.139,.45,0x36524b);
    f.box(0,.015,2.757,2.868,.153,.036,0xa58551);
    f.box(0,.018,3.215,2.896,.16,.042,0x946632);
    for(const m of [-1,1])f.box(m*1.113,0,3.253,.033,.037,1.049,0x292926);
    f.sign('1층  ↓    파미에스테이션',0,.089,3,2.401,.233);
    upper.frame(11.673,20.273,upper.N).sign('2층  식당가    ·    빈브라더스',0,.091,3,2.644,.206);
  },{visualOnly:true});
}
// Small faceted rods merge into the kit batches (no per-object draw calls).
function fBeam(K,a,b,r,mat){
  const d=b.map((n,i)=>n-a[i]),l=Math.hypot(...d);if(l<1e-5)return;
  const t=d.map(n=>n/l),e=Math.abs(t[1])>.9?[1,0,0]:[0,1,0];
  let n=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],nl=Math.hypot(...n);n=n.map(x=>x/nl*r/2);
  const m=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]];
  const pp=(p,s,q)=>p.map((x,i)=>x+s*n[i]+q*m[i]);
  const ca=[pp(a,1,1),pp(a,-1,1),pp(a,-1,-1),pp(a,1,-1)],cb=[pp(b,1,1),pp(b,-1,1),pp(b,-1,-1),pp(b,1,-1)];
  for(let j=0;j<4;j++){const normal=a.map((x,i)=>(ca[j][i]+ca[(j+1)%4][i])/2-x),len=Math.hypot(...normal);K.quad(mat,[ca[j],cb[j],cb[(j+1)%4],ca[(j+1)%4]],normal.map(x=>x/len));}
}
function buildDeck(K) {
  const PI=Math.PI, ex=.89563,ez=-.4448,nx=.4448,nz=.89563;
  const P=(s,v)=>[71.26+ex*s+nx*v,143.25+ez*s+nz*v];
  const R=(s0,v0,s1,v1)=>[P(s0,v0),P(s1,v0),P(s1,v1),P(s0,v1)];
  const faceSouth=Math.atan2(nx,nz), faceEast=Math.atan2(ex,ez);
  const wall=(s0,v0,s1,v1,y0,y1,o={})=>K.wall(...P(s0,v0),...P(s1,v1),y0,y1,o);
  const sign=(text,s,v,y,w,h,face=faceSouth,bg='#eeeeea',fg='#2c6db4')=>{const [x,z]=P(s,v);K.sign(text,{x,z,y,w,h,rotY:face,bg,fg,twoSided:true});};
  const poly=K.osmBuilding(414891732)[0]?.poly||[[76.39,153.44],[82.23,150.54],[84.82,155.7],[172.9,111.97],[165.18,96.61],[71.26,143.25]];
  const concrete={tex:'concrete',color:0x5f5c57};
  const deck=deckKit(K,fBeam);
  const {floor}=garageDecks(deck,poly);
  // Sunken planting follows the north edge, not an axis-aligned rectangle.
  // No full underground foundation is added near station passages.
  const trench=R(4.5,-6,43,-.2);K.groundHole(trench);
  K.slab(trench,-2,{mat:{tex:'grass',color:0x3a4430},under:'concrete',thick:.15});
  wall(4.5,-6,43,-6,-2,0,{mat:{tex:'concrete',color:0xb9bbaf},thick:.3});
  wall(4.5,-6,4.5,-.2,-2,0,{mat:0xb9bbaf,thick:.2});
  wall(43,-6,43,-.2,-2,0,{mat:0xb9bbaf,thick:.2});
  K.zone({name:'파미에 주차장',floor:'1F',sub:'주차 구역',poly,y0:0,y1:4.7,priority:5});
  K.zone({name:'파미에 주차장',floor:'2F',sub:'파미에스테이션 · 주차 구역 A',poly,y0:5,y1:8,priority:5});
  // Stop the garage room at the suspended beam / light plane. Letting
  // its 1.2 m trilinear volume reach the top slab also lights the paving
  // in the open garden above, especially on the public cross-place route.
  const garden=12.6,garageLightPlane=garden-1.08;
  K.zone({name:'파미에 주차장',floor:'3F',sub:'A구역 · 파미에가든 계단',poly,y0:8.95,y1:12.4,priority:6}).roofLimit=garageLightPlane;
  westGardenRoof(deck,concrete,parkingOpening(deck,2));
  parkingFlight(deck,2);
  gardenStairCover(deck);
  // Place the café clerk between the service counter and its backbar.
  const gardenHost=(name,s,v)=>{
    const [x,z]=P(s,v);
    K.person(x,garden,z,{shirt:0x454138,pants:0x282a29,rotY:faceSouth});
    K.interact({x,y:garden,z,r:1.55,shop:name,floor:'4F',label:name+' 직원에게 메뉴 문의'});
  };
  // Garden directory unit 6 (BP4-2), between emart24 and the pharmacy.
  // The branch's Kakao pin 819497603 projects to s55.33/v6.76 on this slab.
  // Keep the two neighbouring approaches and the 3F stair at s66.53 clear.
  rendeja(deck);
  deckRetail(deck);
  gardenHost('랑데자뷰',55.35,4.36);
  for(const [label,shape,s] of [['제주 비자림 라떼','coffee',54.62],['크림치즈 스콘','pastry',54.96]]) {
    const [x,z]=P(s,5);
    displayGoods(K,{name:'랑데자뷰 · '+label,shape,angle:faceSouth,ground:relief(x,z),
      floor:'4F',floorY:garden,positions:[[x,garden+.945,z]]});
  }
  texas(deck);
  // Keep the public car park continuous past the short OSM western building.
  // Bend the garden aisle around the separate transverse block at station 197.
  // Start at the main deck's east edge (s 104.87..104.94): a wider lap fights the green 3F floor at the same height.
  const extension=[P(104.85,1),P(160,1),P(196,26),P(196,41),P(156,17),P(104.93,17)];
  const gardenExt=[[104.86,1],[160,1],[196,26],[196,41],[156,17],[104.86,17]];
  // The upper drive cuts across this garage wing. Its wearing course and
  // the planted deck share a surveyed grade; the three decks below stay level.
  // Preserve the restaurant sill and the joint to the older west building.
  // The three parking decks run on under the same roof to the street-side posts (offset -1.4, built with
  // the rear aisle), so their zone does too: the room light at night must not stop at a line across the deck.
  const decks=[P(104.85,-1.4),P(196.75,-1.4),P(196.75,26),P(196,26),P(196,41),P(156,17),P(104.93,17)];
  for(const level of [0,5,9,garden]) {
    if(level===garden)eastCap(K,gardenExt,concrete);
    else K.slab(extension,level,{mat:floor,thick:.24,under:concrete});
    // The OSM service drive (y .02) crosses this wing at grade; the 1F deck finish lies over it, under the bay lines.
    if(level===0) K.hpoly(floor,extension,.028,true);
    if(level===garden){
      K.withTerrainSurface(eastGardenDatum,()=>{
        K.zone({name:'파미에가든',floor:'4F',sub:'동측 주차 구역 · 식당가',
          poly:[P(104.86,1),P(160,1),P(182.694,16.76),P(104.86,16.76)],
          y0:level-.08,y1:level+2.8,priority:7}).roofLimit=level-.08;
      });
    }else{
      const room=K.zone({name:'파미에 주차장',floor:String([0,5,9].indexOf(level)+1)+'F',
        sub:'동측 주차 구역 · 식당가',poly:decks,y0:level-.08,y1:level+2.8,priority:7});
      if(level===9)room.roofLimit=garageLightPlane;
    }
  }
  nulang(deck);
  roofTerrace(deck);
  sign('데블스도어 · 더 바이킹 →',283,39,gardenSurface(283,39)+1.65,4.6,.4,faceEast+PI);
  const start=P(72.8,8);
  K.spawn({name:'파미에 주차장 4층 · 파미에가든',x:start[0],z:start[1],y:garden,yaw:faceEast,group:'파미에스테이션'});
  K.spawn({name:'파미에 주차장 2층',x:103.9,y:5,z:135.3,yaw:103.1*PI/180,group:'파미에스테이션'});

  K.detail({name:'파미에 선큰 식재',floor:'1F',poly:trench,y0:-2,y1:3},()=>{
    for(let s=6;s<42;s+=3){const [x,z]=P(s,-3.2+(s%2)*.7);K.dome({x,z,y:-1.8,rx:1,ry:1.2,rz:.7,mat:0x52683d});const p=P(s+.9,-1.7);K.dome({x:p[0],z:p[1],y:-1.95,rx:.65,ry:.45,rz:.48,mat:0x7c8073});}
    for(const s of [9,21,34]){const [x,z]=P(s,-4.6);K.tree(x,z,{y:-2,h:4.3,kind:'zelkova'});}
  });
}

// Photo-first east hall and gallery, round 20. Geometry helpers are local to this function.
function buildHall(K,upperKit) {
  const C=FA,S=FB,R=FROT,PI=Math.PI,P=FP,rect=FR;
  // Keep the upper storey and roof on their existing structural datum.
  const upper=draw=>K.withTerrainSurface(relief(...P(15,4)),draw);
  const high=y=>y-familleY;
  const B=(u,v,y,w,d,h,mat,solid=false)=>{const[x,z]=P(u,v);return K.box({x,z,y,w,d,h,rotY:R,mat,solid});};
  const wall=(a,b,c,d,y0,y1,opts={})=>K.wall(...P(a,b),...P(c,d),y0,y1,{mat:'famille-buff',thick:.24,...opts});
  const sign=(text,u,v,y,w,h,face='v',opts={})=>{const[x,z]=P(u,v);K.sign(text,{x,z,y,w,h,rotY:face==='u'?R-PI/2:face==='-u'?R+PI/2:face==='-v'?R+PI:R,bg:null,fg:'#f6f1e5',...opts});};
  const cyl=(u,v,y,r,h,mat)=>{const[x,z]=P(u,v);K.cyl({x,z,y,r,h,mat,seg:12});};
  const dome=(u,v,y,rx,ry,rz,mat)=>{const[x,z]=P(u,v);K.dome({x,z,y,rx,ry,rz,mat,hemi:false,seg:12,rings:8});};
  const xyz=([u,v,y])=>{const[x,z]=P(u,v);return[x,y,z];};
  const beam=(a,b,t,mat)=>fBeam(K,xyz(a),xyz(b),t,mat);
  const brick='famille-buff',cream=0xe9e1cf,iron=0x282928,brass=0xb28e4e;
  const tile={tex:finishes(K).marble,color:0xece2cd,scale:[1.6,1.6],gloss:.24};
  const hall=rect(4,0,22,20),gallery=rect(22,0,70.56,11.5);
  // Trace the entire retail perimeter, including the shallow shops and
  // both links to Central City. The subway stairs keep their own opening.
  K.groundHole([[-9,.52],[4,.52],[4,0],[8.15,0],[8.15,-3.5],[12.25,-3.5],
    [12.25,0],[22.55,0],[22.55,-2.44],[27.85,-2.44],[27.85,0],
    [70.56,0],[70.56,2.75],[73.7,2.75],[73.7,7.25],[70.56,7.25],
    [70.56,11.5],[67.05,11.5],[67.05,23.72],[46.2,23.72],[46.2,29.35],
    [24,29.35],[24,23.72],[22.4,23.72],[22.4,26.9],[17.6,26.9],
    [17.6,23.72],[-9,23.72]].map(([u,v])=>P(u,v)),[familleSubwayWell]);
  // These slabs are shallow ceilings over the station, not masses that fill its B1/B2 voids.
  K.slab(hall,0,{mat:tile,under:'concrete',thick:.18});
  K.slab(gallery,0,{mat:tile,under:'concrete',thick:.18});
  // JF1 is a level 4 m doorway into centralcity's independently rebuilt HOS lobby.
  K.slab(rect(8.15,-3.5,12.25,1.35),0,{mat:{tex:'darkstone',color:0x282824,gloss:.3},thick:.12});
  // JF2 reaches the centreline seam only, without replacing centralcity's west gallery.
  K.slab(rect(69.9,2.75,73.7,7.25),0,{mat:tile,thick:.12});
  // Hall north facade: broad bronze-framed opening, with a fully clear central 4m door.
  wall(4,0,22,0,0,high(10),{openings:[{at:6.15,w:8,y0:0,y1:4.35},{at:14.3,w:6.1,y0:0,y1:3.8}]});
  // East JAJU / Agra frontage. Upper openings preserve sight into the 2F restaurants.
  wall(4,0,4,20,0,high(10),{openings:[{at:1.95,w:2.75,y0:0,y1:3.55},{at:18.84,w:2.02,y0:0,y1:3.48},{at:7.2,w:5.8,y0:0,y1:4.25},{at:14.2,w:5.8,y0:0,y1:4.25},{at:7.2,w:5.6,y0:high(5),y1:high(8.65)},{at:15.851,w:8.302,y0:high(4.998),y1:high(9.45)}]});
  K.slab(rect(-9,.52,4.2,3.37),0,{mat:tile,thick:.16});
  sign('나가는 곳',4.21,1.95,3.27,1.4,.24,'u');
  const rod=(a,b,t,m)=>fBeam(K,a,b,t,m);
  houseFront(K,{P,R,rect,rod});
  hallFurniture(K,{P,R,rect,rod});
  sign('호남선 터미널 ↑',69.38,.16,3.59,2.22,.38,'v',{bg:'#33483e'});
  B(69.38,0,3.35,2.36,.26,.50,iron);
  sign('← 하우스 오브 신세계',69.38,-.16,3.59,2.22,.38,'-v',{bg:'#33483e'});
  for(const v of [3.32,8.18])B(61.36,v,3.99,.038,.038,high(10.67)-3.99,iron);
  B(61.36,5.75,3.50,.10,5.76,.56,iron);
  sign('갓덴스시 · 와필레 · 하우스 오브 신세계 ↑',61.42,5.75,3.78,5.6,.44,'u',{bg:'#33483e'});
  sign('↑ 호남선 터미널 · 파미에스테이션',61.3,5.75,3.78,5.6,.44,'-u',{bg:'#33483e'});
  // The 1F return stops below the landing slab. The brick piers at
  // u=4 belong to the ground floor. Carry the upper roof on a lintel
  // instead of drawing a second collar through the 2F pedestrian path.
  wall(4,20,22,20,0,high(4.7),{openings:[{at:3,w:4.65,y0:0,y1:3.46},{at:13.9,w:6.5,y0:0,y1:3.46}]});
  upper(()=>{wall(4,20,14.4,20,9.455,10);wall(14.4,20,22,20,4.7,10);});
  // Hall west is fully open to the gallery for its north 11.5m.
  wall(22,11.5,22,20,0,high(10),{openings:[{at:5.2,w:3.3,y0:0,y1:3.46}]});
  buildFamilleSubway(K,rod);
  buildRearArcade(K,{P,rect,B,wall,sign,cyl,dome,R,tile,rod});
  // Shallow public-facing shop shells avoid a new wall inside the station exits.
  K.slab(rect(-1,3.37,4,17.6),0,{mat:tile,thick:.18});
  K.slab(rect(-1,3.8,4,11.8),high(5),{mat:'famille-plank',under:'ceiling',thick:.22});
  wall(-1,3.8,-1,17.6,0,high(4.8));wall(-1,3.8,4,3.8,0,high(4.8));wall(-1,10.7,4,10.7,0,high(4.8));wall(-1,17.6,4,17.6,0,high(4.8));
  // Shared gallery zones cover these small rooms. Anchor the shop interactions
  // on the two existing attendants inside the respective storefronts.
  for(const [name,v] of [['자주',9],['아그라',13]]){
    const [x,z]=P(1,v);
    K.interact({x,y:0,z,r:1.55,shop:name,floor:'1F',label:name+' 직원에게 상품 문의'});
  }
  // The final opening, just beyond the last brick pier, brings the Gate 1
  // passage onto the gallery without cutting through either corner shop.
  const diningBays=[38.2,44.7,51.2,57.7];
  const diningPiers=[35.3,41.8,48.3,54.8,61.3];
  const fanOpenings=Array.from({length:7},(_,i)=>({at:3.2+i*6.5,w:5.3,y0:high(5),y1:high(7.9)}));
  // The four flat casements belong to the storefront meshes. Their sills
  // follow the tenants, while the arched fanlights stay with the roof.
  const southOpenings=fanOpenings.map((o,i)=>diningBays.includes(25.2+i*6.5)?{...o,y0:5,y1:7.9}:o);
  // The last bay sits below the adjoining courtyard floor. Its two end
  // walls must finish against the soffit, not cut across the 2F walk above.
  const courtClearance=u=>({at:(u+70.56)/2-22,w:70.56-u,y0:high(4.7),y1:high(8)});
  wall(22,0,70.56,0,0,high(8),{openings:[{at:47.38,w:2.36,y0:0,y1:3.85},{at:3.2,w:5.6,y0:0,y1:4.1},...Array.from({length:6},(_,i)=>({at:9.7+i*6.5,w:5.3,y0:0,y1:4.1})),...fanOpenings,courtClearance(67.05)]});
  // Align the second ground-level bay with the station crosswalk. The old
  // wall returned at u=34.35, in front of almost a metre of the bridge.
  const lowerSouth=Array.from({length:7},(_,i)=>({
    at:i===1?10.12:3.2+i*6.5,w:i===1?6.14:5.3,y0:0,y1:4.1
  }));
  wall(22,11.5,70.56,11.5,0,high(8),{openings:[...lowerSouth,...southOpenings,courtClearance(67.4)]});
  // Wafille's photographer faces a left-hand counter and a mint banquette along
  // the right wall. Fit the two-table vignette in a shallow bay clear of JF1.
  const cafe=rect(22.55,-2.44,27.85,.10);
  K.slab(cafe,.012,{mat:{tex:'wood',color:0xb29173},thick:.085});
  K.slab(cafe,3.33,{mat:cream,under:cream,walk:false,thick:.09});
  wall(22.55,-2.44,27.85,-2.44,.012,3.33,{mat:0x705442});
  wall(27.85,-2.44,27.85,0,.012,3.33,{mat:0x705442});
  wall(22.55,0,22.55,-2.44,.012,3.33,{mat:0x9dc0b7});
  B(22.695,-1.2,.83,.043,2.4,.49,'famille-mint-tiles');
  B(22.695,-1.2,1.32,.043,2.4,1.92,'famille-gingham');
  B(25.2,-2.31,2.65,5.12,.06,.61,'famille-gingham');
  K.zone({name:'와필레',floor:'1F',sub:'파미에스테이션 · 디저트 카페',poly:cafe,y0:0,y1:3.3,priority:21});
  // The Wafille mesh has an open counter to the right of its standing menu cards.
  {
    const [x,z]=P(25.65,.53), [sx,sz]=P(25.83,-1.47);
    K.interact({shop:'와필레',floor:'1F',x,z,y:0,r:1.2,label:'와필레 직원에게 메뉴 문의'});
    K.person(sx,.012,sz,{rotY:R,shirt:0xe9e6d8,pants:0x35312a});
    for(const [u,label,shape] of [[25.35,'아이스크림 와플','waffle'],[25.68,'아이스 카페라떼','icedlatte']]){
      const [gx,gz]=P(u,-.38);
      displayGoods(K,{name:'와필레 · '+label,shape,angle:R,ground:relief(gx,gz),positions:[[gx,1.086,gz]]});
    }
  }
  buildGalleryRestaurants(K,{P,rect,B,wall,sign,cyl,R,ground:relief});
  // Shallow displays continue along the shared JW boundary.
  buildShowcases(K,{P,rect,R,rod});
  // The last restaurant extends to the back aisle. The bay at u=64.2
  // is a through passage and must stay open beyond the stone pier.
  for(const [lo,hi] of [[35.5,42],[42,48.55]]){
    const diningBay=rect(lo,11.5,hi,14.6);
    K.slab(diningBay,0,{mat:tile,thick:.16});
    wall(lo,14.6,hi,14.6,0,4.1,{mat:0x856650});
    wall(lo,11.5,lo,14.6,0,4.1);
    K.slab(diningBay,4.1,{mat:cream,thick:.14});
    K.coveredLightWell(diningBay,familleY,familleY+4.1);
  }
  // The operator photograph shows rectangular casements across from the fanlights.
  // IDBR's gallery photograph places the Wafille sign on the arched side.
  // One narrow return next to the crosswalk is built separately. A standard
  // 1.01 m stone base here would cancel the extra clearance at the opening.
  galleryShopfronts(K,P,R,diningBays,diningPiers.slice(1));
  upper(()=>{
    // Continuous cream cornices, matching the retained gallery's brick-pier / fanlight grammar.
    for(const v of [0,11.5])for(const[y,h,d]of [[4.45,.18,.44],[4.66,.14,.6],[7.8,.2,.46]]){
      const strips=v===11.5&&y<7?[[22,35.3],[61.3,70.56]]:[[22,y<7?70.56:v===0?67.05:67.4]];
      for(const [a,b] of strips)B((a+b)/2,v,y,b-a,d,h,cream);
    }
    for(const v of [0,20])for(const[y,h,d]of [[4.7,.16,.48],[4.88,.091,.62],[9.2,.18,.5]])B(13,v,y,18,d,h,cream);
    for(const[y,h,w]of [[4.7,.16,.48],[4.88,.091,.62],[9.2,.18,.5]])B(4,10,y,w,20,h,cream);
    // The gallery is a full-width white barrel vault, with glazing only in the central crown strip.
    const roof=(u0,u1)=>{
      const spans=[];
      for(let u=u0;u<=u1+.01;u+=6.5) {
        const scale=Math.min(1,(u1-u)/6.5);
        const [x,z]=P(u,5.75); spans.push([x,8,z,R,scale]);
        const points=vaultPoints.map(([east,north,up])=>[...P(u-scale*east,5.75-north),8+up]);
        for(const face of vaultTriangles){
          const triangle=face.map(index=>points[index]);
          K.phys.addCeiling(triangle.map(([x,z])=>[x,z]),triangle[0][2],{
            heights:triangle.map(point=>point[2])});
        }
      }
      placeArchitecture(upperKit,galleryRib,'파미에 갤러리 아치와 벽등',spans,{skylight:true});
    };
    // The final 3 m of gallery floor run inside Central City's second floor.
    const vaultStart=22, vaultEnd=67.4;
    const vaultSpan=vaultEnd-vaultStart,vaultCenter=(vaultStart+vaultEnd)/2;
    roof(vaultStart,vaultEnd);
    B(vaultEnd+.06,5.75,8,.12,11.5,3,cream); // end wall closing the barrel above the arch
    // A shallow continuous plaster vault over the JAJU hall meets the taller
    // glazed gallery at u=22. Use each rendered plane for the lighting volume.
    const hallHeight=v=>9.8+.55*Math.sin(v*PI/8);
    const section=(u,v0,v1,lo0,lo1,hi0,hi1,mat)=>{
      const points=[[u,v0,lo0],[u,v1,lo1],[u,v1,hi1],[u,v0,hi0]].map(xyz);
      K.quad(mat,points,[C,0,-S]);
      K.quad(mat,points,[-C,0,S]);
    };
    const skin=(u0,u1,v0,v1,a,b,mat,up)=>{
      const points=[[u0,v0,a],[u1,v0,a],[u1,v1,b],[u0,v1,b]].map(xyz);
      const angle=Math.atan2(a-b,v1-v0);
      K.quad(mat,points,[S*Math.sin(angle)*up,Math.cos(angle)*up,C*Math.sin(angle)*up]);
    };
    for(let v=0;v<8;v+=.5){
      const next=v+.5,a=hallHeight(v),b=hallHeight(next);
      skin(4,22,v,next,a,b,0xeeeae0,-1);
      skin(4,22,v,next,a+.22,b+.22,zinc,1);
      K.phys.addCeiling(rect(4,v,22,next),a,{heights:[a,a,b,b]});
      section(4,v,next,9.77,9.77,a+.22,b+.22,cream);
      for(let u=4;u<=22;u+=3){
        beam([u,v,a-.075],[u,next,b-.075],.16,cream);
        beam([u,v,a+.22],[u,next,b+.22],.065,flashing);
      }
    }
    // The weather skin and the end trims use the same section as the Blender
    // gallery. Leave the daylight panes between its two shoulders exposed.
    const profile=new Map();
    for(const [east,north,up] of vaultPoints){
      if(east!==0)continue;
      const v=5.75-north;
      profile.set(v,Math.max(profile.get(v)??0,8+up));
    }
    const rim=[...profile].sort(([a],[b])=>a-b);
    const end=(v,y)=>Math.min(y,v<8?hallHeight(v):9.85)-.16;
    const top=(v,y)=>Math.max(y+.14,v<8?hallHeight(v)+.22:10.12);
    for(let i=1;i<rim.length;i++){
      const [v0,a]=rim[i-1],[v1,b]=rim[i];
      const lo0=end(v0,a),lo1=end(v1,b);
      section(22,v0,v1,lo0,lo1,top(v0,a),top(v1,b),cream);
      beam([22,v0,lo0],[22,v1,lo1],.16,0xd8cdb8);
      if(v0<3.2-.001||v1>8.3+.001){
        skin(vaultStart,vaultEnd,v0,v1,a+.14,b+.14,zinc,1);
        for(let u=vaultStart;u<vaultEnd;u+=6.5)beam([u,v0,a+.14],[u,v1,b+.14],.07,flashing);
      }
    }
    for(const v of [3.2,8.3])B(vaultCenter,v,10.67,vaultSpan,.13,.21,zinc);
    for(const v of [0,11.5]){
      B(vaultCenter,v,8,vaultSpan,.62,.21,zinc);
      B(vaultCenter,v,8.16,vaultSpan,.70,.07,flashing);
    }
    // The escalator's luminous black grid is a suspended ceiling. A separate
    // standing-seam roof keeps its light panels inside the building at night.
    B(13,14,9.97,18.45,12.4,.15,zinc);
    for(let u=4;u<=22;u+=.75)B(u,14,10.12,.032,12.34,.048,flashing);
    for(const v of [0,8,20]){
      B(13,v,9.77,18.45,.45,.35,zinc);
      B(13,v,9.71,18.52,.5,.09,cream);
      B(13,v,10.11,18.54,.5,.07,flashing);
    }
    const ceilingPanel=(u,v,y,w,d,h,mat)=>{
      const outline=B(u,v,y,w,d,h,mat);
      K.phys.addCeiling(outline,y);
    };
    for(let u=4;u<22;u+=3)for(let v=8;v<20;v+=2){
      ceilingPanel(u+1.5,v+1,9.85,2.92,1.92,.1,{tex:'emit',color:0xf2eddf});
      B(u+1.5,v+1,9.82,.035,1.92,.055,0x968e7e);
    }
    for(let u=4;u<=22;u+=3)ceilingPanel(u,14,9.7,.13,12,.25,iron);
    for(let v=8;v<=20;v+=2)ceilingPanel(13,v,9.7,18,.13,.25,iron);
  });
  // Architectural columns are solid in the permanent build and clear of every passage.
  for(const[u,v]of [[4,0],[4,3.7],[4,10.7],[4,17.7],[22,0],[22,11.5],[22,20],[4,20]]){
    const corner=u===4&&v>17;
    B(u,v,0,1.05,1.05,high(corner?4.7:9.3),brick,true);B(u,v,0,1.15,1.15,.3,cream);B(u,v,high(4.45),1.25,1.25,.45,cream);
    if(!corner)B(u,v,high(9.1),1.3,1.3,.22,cream);
  }
  for(const u of [28.8,...diningPiers,67.8])for(const v of [0,11.5]){
    if(u===35.3&&v===11.5){
      const pier=35.391;
      B(pier,v,0,.394,.65,high(8),brick,true);
      B(pier,11.163,.19,.384,.142,high(7.6),finishes(K).limestone);
      B(pier,11.174,.006,.406,.236,.218,cream);
      B(pier,11.102,.205,.406,.127,.049,brass);
      B(pier,11.161,high(7.795),.504,.291,.23,cream);
      B(pier,11.139,high(7.724),.456,.242,.075,brass);
      continue;
    }
    B(u,v,0,.8,.65,high(u===67.8?4.7:8),brick,true);
    if(v===11.5&&diningPiers.includes(u))continue;
    B(u,v,0,1,.85,.23,cream);
    B(u,v,high(4.45),1.1,.9,.42,cream);
  }
  B(66.933,0,high(5),.235,.65,3,brick);
  K.zone({name:'파미에스테이션',floor:'1F',sub:'벽돌 홀 · 하우스 오브 신세계 · JAJU · 아그라',poly:hall,y0:0,y1:4.8,priority:18});
  // The east shop shells are roofed rooms too; without a zone they went dark at night.
  K.zone({name:'파미에스테이션',floor:'1F',sub:'벽돌 홀 · JAJU · 아그라',poly:rect(-1,3.8,4,17.6),y0:0,y1:4.7,priority:18});
  K.zone({name:'파미에스테이션',floor:'1F',sub:'갓덴스시 · 달가마 · 와필레 · 하우스 오브 신세계',poly:gallery,y0:0,y1:high(4.68),priority:18,streetAccess:false});
  {const[x,z]=P(15,4);K.spawn({name:'파미에 1층 벽돌 홀',x,z,y:0,yaw:20*PI/180,group:'파미에스테이션'});}
  // Semicircular glass fanlight with three cream moulding courses, black fan muntins and plinth.
  const fan=(u,v,width,face='v')=>{
    const rad=width/2,base=5.05,ht=2.65;
    // Thin brick spandrels above the curved opening keep the arch silhouette exact.
    for(let i=0;i<28;i++){const a=-rad+width*i/28,b=-rad+width*(i+1)/28,ya=base+ht*Math.sqrt(Math.max(0,1-(a/rad)**2)),yb=base+ht*Math.sqrt(Math.max(0,1-(b/rad)**2));const q=(x,y)=>face==='u'?[u,v+x,y]:[u+x,v,y];K.quad(brick,[xyz(q(a,ya)),xyz(q(b,yb)),xyz(q(b,8.7)),xyz(q(a,8.7))],face==='u'?[-C,0,S]:v>5?[-S,0,-C]:[S,0,C]);}
    const pt=(a,y)=>face==='u'?[u,v+a,y]:[u+a,v,y];
    for(let i=0;i<24;i++){
      const a=i*PI/24,b=(i+1)*PI/24;
      K.quad('glass',[xyz(pt(0,base)),xyz(pt(rad*Math.cos(a),base+ht*Math.sin(a))),xyz(pt(rad*Math.cos(b),base+ht*Math.sin(b))),xyz(pt(0,base))],face==='u'?[-C,0,S]:v>5?[-S,0,-C]:[S,0,C]);
      for(let n=0;n<3;n++)beam(pt((rad+.10+n*.13)*Math.cos(a),base+(ht+.10+n*.13)*Math.sin(a)),pt((rad+.10+n*.13)*Math.cos(b),base+(ht+.10+n*.13)*Math.sin(b)),.12,cream);
    }
    beam(pt(-rad-.4,base-.05),pt(rad+.4,base-.05),.20,cream);
    for(const a of [PI/6,PI/3,PI/2,2*PI/3,5*PI/6])beam(pt(0,base),pt(rad*Math.cos(a),base+ht*Math.sin(a)),.065,iron);
  };
  upper(()=>{
    // The long gallery's pairs of fanlights enter view progressively along the walk.
    for (let bay=0; bay<7; bay+=2) {
      const first=25.2+bay*6.5, last=25.2+Math.min(bay+1,6)*6.5;
      K.detail({name:'파미에 갤러리 반원창',floor:'1F',y0:0,y1:10,poly:rect(first-3,0,last+3,11.5)},()=>{
        for(let u=first;u<=last+.01;u+=6.5){
          fan(u,.18,5.25);
          if(!diningBays.includes(u))fan(u,11.32,5.25);
        }
      });
    }
  });
  // Register the stock before the hall trim. retailKit supplies the floor drop.
  // All copies of one model share a batch, visible from the open shop side only.
  const agraTables=[[.32,12.2],[.7,15.7],[2.6,15.7]];
  const tabletop=(name,shape,places)=>displayGoods(K,{
    name,shape,angle:R-PI/2,ground:relief(...P(15,4)),positions:places.map(xyz)
  });
  const mugs=[],glasses=[];
  for(const side of [-1,1])for(const v of [-.28,-.09,.1,.29]){
    mugs.push([1.5+side*.48,7.2+v,.85]);
    glasses.push([1.5+side*.14,7.2+v,1]);
  }
  tabletop('자주 · 도자기 머그','mug',mugs);
  tabletop('자주 · 내열 유리잔','milkglass',glasses);
  tabletop('아그라 · 버터 치킨 커리','curry',agraTables.map(([u,v])=>[u+.15,v+.015,.79]));
  tabletop('아그라 · 갈릭 난','naan',agraTables.map(([u,v])=>[u-.125,v,.79]));

  brickHallRooms(K,{P,R,B,rect,rod});
  const shopTrim=(name,v0,v1,draw)=>K.detail({
    name,floor:'1F',poly:rect(-1,v0,4,v1),y0:0,y1:3.5,visualOnly:true,
    visibleFrom:(x,y,z)=>y>-.45 && y<3.55
  },draw);
  shopTrim('자주 · 생활용품 진열대',3.8,10.7,()=>{
    const linen=[0x98a998,0xeee3cc,0xd69a79,0xb4c3c6], oak=0xb88c62;
    const towels=(u,v,y,n)=>{
      for(let i=0;i<3;i++){
        const cloth=linen[(i+n)%4],x=u+(i%2)*.012,top=y+i*.064;
        B(x,v,top,.33,.28,.061,cloth);
        B(x+.163,v,top+.014,.012,.28,.008,cream);
        B(x,v,top,.337,.053,.063,0xfaf4e8);
      }
    };
    for(const v of [5,9.4]){
      for(const u of [3.68,3.92])B(u,v,0,.04,.07,1.4,0xa9aaa4);
      B(3.8,v,.12,.2,.033,1.24,'glass');
      B(3.8,v,1.36,.28,.07,.04,0x77766e);
    }
    for(const[u,v,r]of [[1.5,7.2,.9],[.54,5.3,.56],[.54,9.7,.56]]){
      cyl(u,v,0,r*.76,.08,oak);cyl(u,v,.08,r*.41,.67,0xd8ccb1);
      cyl(u,v,.75,r,.08,oak);cyl(u,v,.83,r,.02,0xf7f0df);
      if(u===1.5){
        // A pair of boxed gift sets on either side of the sample cups.
        for(const d of [-.64,.64]){
          B(u,v+d,.85,.39,.21,.134,linen[d>0?0:2]);
          B(u,v+d,.984,.4,.217,.022,cream);
          B(u,v+d,.85,.406,.054,.16,oak);
        }
        B(u,v,.85,.52,.88,.15,oak);
        B(u+.69,v,.85,.065,.28,.12,cream);
        sign('JAJU',u+.727,v,.91,.22,.062,'u',{fg:'#322d26',pxPerM:260});
      }else for(const d of [-.18,.18])towels(u,v+d,.85,d>0?0:2);
    }
    // A continuous timber display wall with individually banded linens and boxed stock.
    B(-.8,7.2,0,.2,6.3,2.47,oak);
    for(let k=0;k<=6;k++)B(-.47,4.08+1.04*k,0,.53,.043,2.48,oak);
    for(const y of [.14,.7,1.26,1.82,2.42]){
      B(-.47,7.2,y,.57,6.3,.045,cream);
      if(y>.14)B(-.22,7.2,y-.012,.035,6.22,.012,{tex:'emit',color:0xffefc9});
    }
    for(let k=0;k<6;k++){
      const v=4.6+1.04*k;
      for(const y of [.185,.745,1.305,1.865]){
        if((k%2===0)===(y<1)){
          for(const d of [-.205,.205])towels(-.4,v+d,y,k);
        }else for(let i=0;i<3;i++){
          const h=.22+(i%2)*.085, z=v+(i-1)*.285;
          B(-.4,z,y,.33,.25,h,linen[(i+k)%4]);
          B(-.4,z,y+h,.34,.257,.032,cream);
          B(-.231,z,y+.08,.012,.116,.078,0xf8f5ec);
          B(-.223,z,y+.113,.005,.069,.012,iron);
        }
      }
    }
  });
  shopTrim('아그라 · 다이닝 룸',10.7,17.6,()=>{
    const walnut=0x543629,velvet=0x804437;
    for(const [u,v] of agraTables){
      cyl(u,v,0,.25,.055,iron);cyl(u,v,.055,.075,.645,iron);
      B(u,v,.70,.78,.78,.073,walnut);
      B(u,v,.773,.78,.78,.007,brass);
      B(u,v,.78,.78,.78,.01,0x48291e);
      for(const side of [-1,1]){
        const z=v+side*.62;
        B(u,z,.43,.43,.44,.087,velvet);
        B(u,z+side*.19,.50,.43,.06,.49,velvet);
        B(u,z+side*.19,.99,.43,.063,.018,walnut);
        B(u,z+side*.19,.95,.433,.063,.01,brass);
        B(u,z,.517,.425,.30,.018,0x9c523e);
        for(const edge of [-.206,.206])B(u+edge,z+side*.19,.51,.025,.07,.47,walnut);
        for(const a of [-.16,.16])for(const d of [-.16,.16])B(u+a,z+d,0,.035,.035,.43,walnut);
        B(u,v+side*.262,.79,.51,.224,.006,0xcdab80);
        cyl(u,v+side*.262,.796,.094,.015,cream);
        cyl(u,v+side*.262,.811,.078,.002,0xe4d1b4);
        cyl(u+.19,v+side*.295,.796,.035,.10,brass);
        cyl(u+.19,v+side*.295,.896,.03,.002,0x584630);
        B(u-.17,v+side*.262,.796,.071,.169,.013,0xf7edda);
        B(u-.17,v+side*.278,.809,.011,.116,.006,0xc8b89f);
        dome(u-.17,v+side*.211,.813,.018,.005,.026,0xc8b89f);
      }
      agraPendant(K,{P,R,rod},u,v);
    }
  });
  K.detail({name:'파미에 벽돌 홀 · 유리 천창 갤러리',floor:'1F',y0:0,y1:11,poly:[P(4,0),P(70.56,0),P(70.56,11.5),P(22,11.5),P(22,20),P(4,20)]},()=>{
    upper(()=>fan(4.2,7.2,5.5,'u'));
    // Lower fascia and transom follow the brick bays; unnamed units receive no invented brand.
    for(let u=25.2;u<69;u+=6.5)for(const v of [.12,11.38]){
      if((v===11.38&&diningBays.includes(u))||(v===.12&&u>25.2))continue;
      B(u,v,3.3,5.5,.17,.65,0x151514);
      B(u,v,4.02,5.5,.13,.35,'glass');
    }
    for(const v of [7.2,14.2])B(4.15,v,3.35,.20,5.8,.7,0x101217);
    shopSign(K,'JAJU',4.27,7.2,3.70,5.79,.69,'u');
    shopSign(K,'Agra',4.27,14.2,3.74,5.79,.62,'u');
    shopSign(K,'와필레',25.2,.225,3.625,5.49,.64);
    // Agra's white arch and open French doors preserve the walkable entrance.
    const av=14.2;for(let i=0;i<20;i++){const a=i*PI/20,b=(i+1)*PI/20;beam([4.35,av+2.7*Math.cos(a),2.0+1.3*Math.sin(a)],[4.35,av+2.7*Math.cos(b),2.0+1.3*Math.sin(b)],.19,0xeee8df);}
    for(const v of [av-2.5,av+2.5]){
      B(4.32,v,0,.12,.12,2.4,0xf3eee4);
      B(3.8,v,0,1.05,.07,2.3,'glass');
      for(const u of [3.3,4.3])B(u,v,0,.05,.09,2.35,0xf2eee5);
      for(const y of [.05,.35,2.3])B(3.8,v,y,1.05,.10,.055,0xf2eee5);
    }
    B(5.0,av-2.4,0,.38,.38,.16,iron);B(5.0,av-2.4,.15,.16,.16,1.0,iron);sign('메뉴 · 대기 등록',5.05,av-2.4,1.3,.5,.38,'u',{bg:'#293e63',fg:'#d7eaff'});
    // Dining set ported from r19: table, four legs, seats, crockery and a menu card.
    const dining=(u,v)=>{
      B(u,v,.72,.78,.78,.06,{color:0xe4d3b3,gloss:.3});
      for(const a of [-.29,.29])for(const b of [-.29,.29])B(u+a,v+b,0,.045,.045,.72,iron);
      for(const d of [-.64,.64]){B(u,v+d,.43,.44,.44,.08,0x6b5845);B(u,v+d+Math.sign(d)*.2,.5,.44,.06,.42,0x6b5845);for(const a of [-.16,.16])for(const b of [-.16,.16])B(u+a,v+d+b,0,.035,.035,.43,iron);cyl(u,v+Math.sign(d)*.22,.79,.13,.018,0xf2e8d7);cyl(u+.2,v+Math.sign(d)*.22,.79,.045,.12,0xe8dfc9);}
      B(u,v,.79,.04,.22,.22,0x2b3338);
    };
    // Restaurant bays face the walk from JAJU to the Honam turn.
    for (const u of [38.2,44.7,57.7]) {
      dining(u-1.15,9.15);
      dining(u+1.15,9.15);
    }
    // The ceiling strip, menu and side seating face the gallery in the operator's storefront photograph.
    const fixtureMat=new K.THREE.MeshLambertMaterial({vertexColors:true});
    function mountFixture(key,u,v,y){
      const source=galleryFixtures.getObjectByName(key), mesh=new K.THREE.Mesh(source.geometry,fixtureMat);
      const [x,z]=P(u,v);
      mesh.name=key;
      mesh.position.set(x,y,z);
      mesh.rotation.y=R;
      K.addMesh(mesh);
    }
    mountFixture('Wafille',25.2,0,.013);
    // Collision silhouettes follow the visible counter, bench and two tables.
    B(26.34,-.55,.012,2.40,.76,.97,0xb0d7cc,true);
    B(22.88,-.84,.012,.41,2.60,.38,0x7a503b,true);
    for(const v of [-.03,-1.32]) B(23.50,v,.67,.70,.71,.06,0xb0d7cc,true);
    waffleFixtures(K,P,R);
    for(const u of [23.66,25.05,26.44]) B(u,-1.14,3.205,1.0,.65,.05,{tex:'emit',color:0xffefda});
    mountFixture('GalleryClock',41.80,1.15,3.47);
    B(35.30,.37,2.32,.78,.062,.25,0x4c4237);
    sign('FAMILLE STATION',35.30,.411,2.445,.70,.11,'v',{fg:'#ded1b3',pxPerM:180});
    upper(()=>{
      for(let u=4.5;u<22;u+=.65){B(u,.32,9.35,.20,.43,.4,cream);B(u,19.66,9.35,.20,.43,.4,cream);}
      for(let v=.5;v<20;v+=.65)B(4.34,v,9.35,.43,.20,.4,cream);
      for(let u=28.8;u<67;u+=6.5)for(const v of [.50,11]){ // the u 67.8 piers stand inside Central City's 2F
        beam([u,v,5.1],[u,v,5.8],.04,iron);beam([u,v,5.8],[u+.25,v,6.0],.04,iron);dome(u+.25,v,5.7,.17,.10,.17,{tex:'emit',color:0xfff4d8});
      }
    });
    // Floor banding is flush, so no invented steps enter the approved walk.
    for(const v of [1.1,10.4])B(46.3,v,.006,48.5,.30,.008,0xa39b8e);
    for(let u=22;u<70;u+=6.5)B(u,5.75,.007,.32,11.5,.008,0xa39b8e);
    // Population follows walls and shop recesses, leaving central route and escalator landings clear.
    for(const[u,v,shirt]of [[1,9,0xd6d0c3],[1,13,0x2d3332],[16.7,2.4,0xa89f8a],[26.5,2.3,0xb5a38c],[34.3,4.25,0x444943],[43,8.3,0xa58a77],[55,3.1,0x393d43],[64,8,0xc3b79e]]){const[x,z]=P(u,v);K.person(x,0,z,{shirt,rotY:R-PI/2});}
  });
}
