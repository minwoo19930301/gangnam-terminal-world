import { relief } from '../banpo_relief.js';
import { waterHeight } from '../banpo_dem.js';
import { PATHS, ISLETS, PIERS, LAWNS, SEORAE_PATHS } from './hangang-kit.js';
import { createFinish } from './hangang-kit.js';
import { createFurniture } from './hangang-furniture.js';
import { buildPark, buildBankViewers } from './hangang-park.js';
import { buildIslands, buildSebit } from './hangang-sebit.js';
import { buildBridges, buildFountain } from './hangang-bridge.js';
import { buildSeorae, buildTunnel, buildStore, buildParking, buildBackdrop } from './hangang-facilities.js';

// 반포 수변: OSM footprints are the building/deck boundaries, not illustrative circles.
// Floor heights, partitions and furniture layouts are reconstructions, not surveyed plans.
// Tenant labels follow data/research/hangang.json and named OSM POIs. No current-tenant claim.
// Solbit's Mood Seoul and second-floor live performances follow Seoul's 2024 report;
// exact elevations, furniture and current operations remain reconstruction assumptions.
// Model coordinates on the bridges use the river datum. The decks meet the
// surveyed roads at both ends and retain the lower span's navigation hump.
// Gabit's retained 0 / 5 / 18 / 23m levels give the convention hall a 13m volume;
// the precise floor elevations and 700-seat theatre arrangement are reconstruction choices.
export const meta = {
  id: 'hangang', name: '반포한강공원 · 세빛섬',
  claims: [414267182,320797228,320797229,320797969,560449164,1067146733,617417304,617417306,847013234],
  claimRoads: [...PATHS,...SEORAE_PATHS,37928409,674432572,1091571409,1091571410,596516315,560449165,713327919],
  claimAreas: [418249072,769712608,25979109,...LAWNS,...ISLETS,...PIERS,320797972,320797230,1091571021,1085504592,1538963197],
  sources: [
    'https://map.naver.com/p?c=14137190.461,4510690.326,16,0,0,2,dh',
    'https://hangang.seoul.go.kr/www/contents/856.do?mid=849',
    'https://hangang.seoul.go.kr/www/bbsPost/19/209/detail.do?mid=724',
    'https://www.somesevit.co.kr/kr/company/facilities.do',
    'https://www.somesevit.co.kr/kr/business/chavit/introduce.do',
    'https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=308',
    'https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=292',
    'https://mediahub.seoul.go.kr/archives/2002598',
    'https://hangang.seoul.go.kr/archives/46727',
    'https://mediahub.seoul.go.kr/archives/2008745',
    'https://www.mt.co.kr/estate/2014/12/27/2014122400441651139',
    'https://www.telltrip.com/domestic-travel/sebitseom-han-river-floating-islands/',
    'https://mediahub.seoul.go.kr/archives/2010487',
    'https://mediahub.seoul.go.kr/archives/2014026',
    'https://mediahub.seoul.go.kr/archives/2019683',
    'https://mediahub.seoul.go.kr/archives/2004701',
    'https://www.somesevit.co.kr/kr/business/gavit/introduce.do',
    'https://www.youtube.com/watch?v=F9MdeqY0Rro',
    'https://www.youtube.com/watch?v=hTkViN9S1vg',
    'https://www.youtube.com/watch?v=MQ3DaFYo2R8',
  ],
};

export { fountainScheduled } from './hangang-bridge.js';

export function build(K) {
  const { THREE } = K, rnd = K.rand(20261106), F = createFinish(K), Fu = createFurniture(K, F);
  const sceneOptions=new URLSearchParams(globalThis.location?.search||'');
  const festival=sceneOptions.get('festival')==='1',proposal=sceneOptions.get('proposal')==='1';
  const area = id => K.osm.areas.find(a => a.id === id);
  const building = id => K.osmBuilding(id)[0];
  const rect = (x0,z0,x1,z1) => [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  const metal = 0x8eabb7, dark = 0x253844, warm = 0xc6ab81;
  const box = (x,y,z,w,h,d,mat,solid=false,rotY=0) => K.box({x,y,z,w,h,d,mat,solid,rotY});
  const sign = (text,x,y,z,w=4,h=0.65,rotY=0,bg='#183f4c',fg='#ffffff') => K.sign(text,{x,y,z,w,h,rotY,bg,fg,twoSided:true});
  const inside = (p, poly, pad=1) => K.pointInPoly(p[0],p[1],poly) && [[pad,0],[-pad,0],[0,pad],[0,-pad]].every(o=>K.pointInPoly(p[0]+o[0],p[1]+o[1],poly));
  const distSeg = (x,z,a,b) => { const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))); return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz); };
  function strip(a,b,w,y,mat='sidewalk',yb=y,rails=false) { K.ramp(a[0],a[1],b[0],b[1],{w,ya:y,yb,mat,rails}); }
  function rail(a,b,y,glass=false,col=metal) {
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<0.2)return;
    K.wall(...a,...b,y,y+1.12,{thick:0.045,mat:glass?'glass':col,solid:true,openings:glass?[]:[{at:L/2,w:L,y0:y+0.14,y1:y+0.95}]});
    const n=Math.ceil(L/2.1);
    for(let i=0;i<=n;i++)box(a[0]+(b[0]-a[0])*i/n,y,a[1]+(b[1]-a[1])*i/n,0.075,1.17,0.075,col);
    if(!glass)K.wall(...a,...b,y+0.47,y+0.50,{thick:0.035,mat:col,solid:false});
  }
  // Four merged faces per slender structural member; no mesh per cable/rib.
  function rod3(a,b,r,mat) {
    const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d),H=Math.hypot(d[0],d[2]);
    if(L<.001)return;
    const u=H>.001?[-d[2]/H*r,0,d[0]/H*r]:[r,0,0];
    const v=H>.001?[-d[0]*d[1]/H/L*r,H/L*r,-d[2]*d[1]/H/L*r]:[0,0,r];
    const corners=[u,v,u.map(n=>-n),v.map(n=>-n)];
    for(let i=0;i<4;i++){
      const q=corners[i],s=corners[(i+1)%4],normal=q.map((n,j)=>(n+s[j])/r);
      K.quad(mat,[a.map((n,j)=>n+q[j]),b.map((n,j)=>n+q[j]),b.map((n,j)=>n+s[j]),a.map((n,j)=>n+s[j])],normal);
    }
  }
  function cableRail(a,b,y=0) {
    rail(a,b,y,false,0xd7dcd8);
    for(const h of [.27,.69,.88])K.wall(...a,...b,y+h,y+h+.018,{thick:.018,mat:0xcbd2cf,solid:false});
  }
  function slopeRail(a,b,ya,yb,col=metal) {
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
    for(const h of [.5,1.1])for(const f of [1,-1])K.quad(col,[[a[0],ya+h,a[1]],[b[0],yb+h,b[1]],[b[0],yb+h+.06,b[1]],[a[0],ya+h+.06,a[1]]],[nx*f,0,nz*f]);
    // Short collision spans track the deck, leaving the park and lower bridge open below.
    for(let s=0;s<L;s+=2){const t=s/L,u=Math.min(1,(s+2)/L),y0=ya+(yb-ya)*t,y1=ya+(yb-ya)*u;K.phys.addWall(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.min(y0,y1),Math.max(y0,y1)+1.16,.04,'hangang');}
  }
  // Park furniture comes from hangang-kit.js; these keep the call shape the bridge and island code uses.
  const bench=(x,z,rot=0,y=0)=>F.bench(x,z,rot,{y});
  // lit=false: drawn only. The caller registers the luminaire itself (a lamp inside a lazy detail group, which
  // is built too late, or one on a bridge deck, whose datum is not the terrain).
  const lamp=(x,z,y=0,h=4.7,lit=true)=>F.lamp(x,z,{y,h,lit});
  function visitor(x,y,z,i=0,rot=0,sit=false) {
    K.person(x,y,z,{h:1.61+(i%5)*.035,rotY:rot,sit,shirt:[0xddd9ce,0x354551,0x9a7567,0x779390,0x272a30][i%5],pants:i%2?0x35424a:0x69685e});
    if(!sit&&i%3===0){
      const bx=x+Math.cos(rot)*.3,bz=z-Math.sin(rot)*.3;
      box(bx,y+.48,bz,.22,.31,.13,[0xb8a388,0x524a42,0xc5c6bd][i%3],false,rot);
      rod3([bx-.07,y+.77,bz],[bx,y+.89,bz],.013,0x5e5a50);rod3([bx,y+.89,bz],[bx+.07,y+.77,bz],.013,0x5e5a50);
    }
  }
  // Indoor planter: a fibre-cement trough with soil, a shrub and grasses (no faceted domes).
  function planter(x,z,y=0,w=2) {
    box(x,y,z,w,0.55,w*.6,0x6b6f6e,true);box(x,y+0.55,z,w-0.1,0.03,w*.6-0.1,0x3d3327);
    const n=Math.max(1,Math.round(w/.8));
    for(let j=0;j<n;j++){const px=x+(j-(n-1)/2)*.7;F.shrub(px,y+.5,z,.42,j%2?'box':'spirea',Math.round(x*31+z*17+y*7+j));F.sedge(px+.3,y+.56,z+.1,.55,Math.round(x*13+z*29+j));}
  }
  // Furniture is modelled and instanced in hangang-furniture.js; these keep the call shape of the first model.
  const chair=(x,y,z,rot=0,col=warm)=>Fu.put('chair',x,y,z,rot+Math.PI,col);
  const table=(x,y,z,kind='dining')=>Fu.diningSet(x,y,z,kind==='banquet'?{seats:8,cloth:true,chairs:0xd8cdb8,r:1.8}:{seats:4,round:true,r:1.15,chairs:0x75877c});
  // Shop gondola: steel carcass, four shelves of boxed goods on the +z face.
  function shelf(x,y,z,w=2.2) {
    box(x,y,z,w,1.85,.42,0xe8e6e0,true);box(x,y,z+.02,w+.04,.12,.5,0x3a3d3f);box(x,y+1.85,z,w+.04,.05,.48,0x3a3d3f);
    for(let j=0;j<4;j++){box(x,y+.2+j*.42,z+.32,w,.03,.3,0xc9ccce);box(x,y+.17+j*.42,z+.47,w,.035,.012,[0xe8c84a,0xf3f1e8][j%2]);
      for(let lx=-w/2+.5;lx<w/2-.3;lx+=.98)Fu.put('goods',x+lx,y+.23+j*.42,z+.32,0,[0xffffff,0xe6e6f0,0xf0e6e0][j%3]);}
    Fu.claim(x,z,w/2+.7,y);
  }
  // Buffet island: stone-topped counter, chafing dishes under a glass guard, plate stacks and heat lamps.
  function buffet(x,y,z,w=7) {
    box(x,y,z,w-.1,.1,1.15,0x26292b);box(x,y+.1,z,w,.77,1.3,0x5a5048,true);box(x,y+.87,z,w+.1,.05,1.45,{tex:'hg_terrazzo',color:0xf2efe8,gloss:.5});
    for(let i=0;i<6;i++){
      const lx=x-w*.4+i*w*.16;
      box(lx,y+.92,z,.66,.12,.5,0xc9ccce);box(lx,y+.94,z,.74,.02,.58,0x9aa3a6);
      K.dome({x:lx,y:y+1.04,z,rx:.31,ry:.2,rz:.24,mat:i%2?0xd8dadb:[0xbc6548,0xcaa24c,0x70994a][i%3],seg:14,rings:5});
      if(i%2)K.cyl({x:lx,y:y+1.24,z,r:.03,h:.04,mat:0x26292b,seg:8,solid:false});
      K.sign(['구이','샐러드','파스타','한식','해산물','디저트'][i],{x:lx,y:y+.6,z:z+.66,w:.5,h:.14,rotY:0,bg:'#2b2422',fg:'#e9d3a6'});
    }
    for(const dx of [-w*.46,w*.46]){box(x+dx,y+.92,z,.05,.75,.05,0xc9ccce);K.cyl({x:x+dx*.94,y:y+.92,z:z+.4,r:.13,h:.22,mat:0xf4f2ec,seg:12,solid:false});}
    box(x,y+1.62,z,w*.94,.03,1.1,{tex:'glass',color:0xcfe2e4});
    for(let i=0;i<3;i++)Fu.pendant(x-w*.3+i*w*.3,y+3.6,z,1.5,0xb39865,.2);
    Fu.claim(x,z,w/2+.9,y);
  }
  function lift(o) {
    // K.wall cannot combine vertically stacked openings at the same horizontal
    // position. The engine elevator otherwise seals its own doors. Register its
    // normal interaction, but build the front one storey at a time here.
    K.elevator({...o,shaft:false});
    const {x,z,w,d,floors}=o,p=rect(x-w/2,z-d/2,x+w/2,z+d/2),bot=floors[0].y,top=floors[floors.length-1].y+3.2;
    for(const [a,b] of [[p[0],p[1]],[p[1],p[2]],[p[3],p[0]]])K.wall(...a,...b,bot,top,{mat:{tex:'hg_granite_large',color:0xe9e5dc},thick:.15});
    floors.forEach((f,i)=>{
      K.wall(...p[2],...p[3],f.y,i<floors.length-1?floors[i+1].y:top,{mat:{tex:'hg_granite_large',color:0xe9e5dc},thick:.15,openings:[{at:w/2,w:Math.min(1.3,w-.3),y0:f.y,y1:f.y+2.3}]});
      // stainless door surround, lintel indicator and call plate
      {const dw=Math.min(1.3,w-.3);for(const s of[-1,1])box(x+s*(dw/2+.05),f.y,z+d/2+.08,.1,2.36,.05,0xc9ccce);box(x,f.y+2.3,z+d/2+.08,dw+.2,.12,.05,0xc9ccce);box(x,f.y+2.44,z+d/2+.085,.36,.1,.02,{tex:'emit',color:0xffb65a});}
      K.slab(p,f.y+.012,{mat:'metal',thick:.05,ceil:false}); // a hair above the storey slab it stands on
      sign(f.label,x,f.y+2.6,z+d/2+.1,.65,.3,0,'#172b36','#f3c175');
      box(x+w/2-.12,f.y+1.05,z+d/2+.08,.1,.22,.02,0xc9ccce);box(x+w/2-.12,f.y+1.13,z+d/2+.092,.03,.03,.008,{tex:'emit',color:0xffb65a});
    });
  }
  function nearestEdge(poly,x,z) {
    let e=0,d=Infinity;
    poly.forEach((a,i)=>{const q=distSeg(x,z,a,poly[(i+1)%poly.length]);if(q<d){d=q;e=i;}});
    const a=poly[e],b=poly[(e+1)%poly.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const t=Math.max(.15,Math.min(.85,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(L*L)));
    return {edge:e,at:t*L,x:a[0]+t*(b[0]-a[0]),z:a[1]+t*(b[1]-a[1]),rot:Math.atan2(...K.orient(poly)[e])};
  }
  // An outdoor sign panel on its own posts and backing plate (base = the floor it stands on).
  const signPost=(text,x,y,z,w=4,h=.65,rotY=0,bg='#183f4c',fg='#ffffff',base=0)=>{
    sign(text,x,y,z,w,h,rotY,bg,fg);
    const ux=Math.cos(rotY),uz=-Math.sin(rotY);
    box(x,y-h/2-.04,z,w+.1,h+.08,.03,0x2c3236,false,rotY);
    for(const s of(w>2.2?[-1,1]:[0]))K.cyl({x:x+ux*s*(w/2-.14),y:base,z:z+uz*s*(w/2-.14),r:.05,h:y+h/2+.04-base,mat:0x2c3236,seg:8,solid:false});
  };
  const H={Fu,signPost,rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F};
  buildPark(K,H);
  buildSeorae(K,H);
  buildIslands(K,H);
  buildSebit(K,H);
  buildBridges(K,H);
  buildBankViewers(K,H);
  buildFountain(K,H);
  buildTunnel(K,H);
  buildStore(K,H);
  buildParking(K,H);
  buildBackdrop(K,H);
  F.flush();
  const {lowDatum,spanDatum}=H;
  // Eight intentional arrival points. Upper floors remain reachable by stairs and lifts.
  for(const s of [
    {name:'달빛광장 · 분수 관람',x:-629,y:.09,z:-736,yaw:.35},
    {name:'가빛섬 · 카페돌체',x:-882,y:0,z:-723,yaw:1.3},
    {name:'가빛섬 · 비스타 루프탑 전망',x:-881,y:23,z:-731,yaw:-.9},
    {name:'채빛섬 · 채빛 퀴진',x:-775,y:7,z:-816,yaw:1.2},
    {name:'솔빛섬 · 무드서울',x:-883,y:0,z:-828,yaw:1.57},
    {name:'잠수교 · 한강 산책',x:-700,y:1.6+lowDatum(-700,-934)-relief(-700,-934),z:-934,yaw:.37},
    {name:'반포대교 · 상층',x:-689.1,y:15.13+spanDatum-relief(-689.1,-940),z:-940,yaw:.37},
    {name:'반포나들목 · 공원 입구',x:-297.9343132274,y:0,z:-791.0994577995,yaw:.56},
  ])K.spawn({...s,group:'반포한강공원 · 세빛섬'});
}
