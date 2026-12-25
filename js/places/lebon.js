import {displaySight} from './lebon-sight.js';
import {officeFloors} from './lebon-upper.js';
import {flowerFloors} from './lebon-market.js';
import {clinicFloor} from './lebon-clinic.js';
import {boothWood,chairDistance,caseFinish,marketTrim} from './lebon-jewelry.js';
import {publicFixtures,coreTrim,lowerLobby} from './lebon-circulation.js';
import {flightFinish,thresholdTrim,coveredGarden,gateHouse,displayMounts,eastNotice} from './lebon-forecourt.js';
import {stoneFinish,shopFrontWindows,returnWindow,stonePiers,entranceOrder,bowWindows,clinicLanding} from './lebon-elevation.js';
import {displayRows,caseFootprints} from '../../assets/models/concourse-jewelry/model.js';
import {jewelleryTrays,flowerTrays,placeMarketGoods} from './flower-market-retail.js';
// 르본시티. OSM shell with estimated room divisions and photo-relative tenant groups.
// s7's terminal/subway frames do not depict this building. Keep its separate 3F–6F flower market.
// Local u runs east along the 신반포로 frontage, v runs into the building (south).
export const meta = {
  id: 'lebon', name: '르본시티 · 강남귀금속타운', claims: [413280002],
  // Keep the measured-in-game wall crossings exported by the previous
  // generation. The mouldings, entrance boards and inside wayfinding
  // carry the labels, so a second virtual door would cover the glass.
  streetEntrances: [
    {x:-210.5,z:11.8,y:0,w:3.8,nx:.952,nz:-.307,other:null,authoredDoor:true},
    {x:-238.1,z:2,y:0,w:3,nx:-.303,nz:-.953,other:null,authoredDoor:true},
  ],
  sources: ['data/osm.json', 'data/research/streets.json', 'data/research/lebon.json',
    'https://www.helloooh.co.kr/gangnam-seocho/?idx=760',
    'https://www.healingnlife.com/news/articleView.html?idxno=875',
    'https://helix-amc.com/seocho',
    'https://www.dailygaewon.com/news/articleView.html?idxno=2195',
    'https://map.naver.com/p?c=18,0,0,0,adh&p=FmNf2XmJtk1RjDP3k0TI7A,230,18,51,Float', '.codex-jobs/evidence/research_lebon.json',
    'refs/interior/lebon/kakao_roadview_20260625_left.jpg',
    'refs/interior/lebon/blog_2026-09_yeboh_resetting_06.jpg',
    'refs/interior/lebon/blog_2026-09_yeboh_resetting_07.jpg',
    'refs/interior/lebon/blog_2026-09_honamseon_flower_02.jpg',
    '.codex-jobs/evidence/walk_s7_central_famille.json',
    '.codex-jobs/evidence/walk_synthesis.md'],
};

export function build(K) {
  const PI = Math.PI, R = Math.atan2(14.04, 44.12), C = Math.cos(R), S = Math.sin(R);
  const W = Math.hypot(44.12, 14.04), D = 38.32, U = W / 2;
  const P = (u,v) => [-260.03 + C*u + S*v, 9.01 - S*u + C*v];
  const rect = (u0,v0,u1,v1) => [P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)];
  const footprint = K.osmBuilding(413280002)[0].poly;
  const F = {N:R+PI,S:R,E:R+PI/2,W:R-PI/2};
  const box = (u,v,y,w,d,h,mat,o={}) => {const [x,z]=P(u,v); K.box({x,z,y,w,d,h,rotY:R,mat,...o});};
  const cyl = (u,v,y,r,h,mat,o={}) => {const [x,z]=P(u,v); K.cyl({x,z,y,r,h,mat,seg:10,...o});};
  const sign = (text,u,v,y,w,h,face='S',o={}) => {const [x,z]=P(u,v); K.sign(text,{x,z,y,w,h,rotY:F[face],bg:null,fg:'#292925',...o});};
  const wall = (a,b,c,d,y0,y1,o={}) => {const p=P(a,b),q=P(c,d);K.wall(...p,...q,y0,y1,o);};
  const slab = (a,b,c,d,y,o={}) => K.slab(rect(a,b,c,d),y,o);
  const stairs = (a,b,c,d,ya,yb,w=2.3) => {const p=P(a,b),q=P(c,d);K.stairs(...p,...q,{ya,yb,w,mat:'lebon-stone',railMat:0x514e48});};
  const at = (u,v,y) => {const [x,z]=P(u,v);return [x,y,z];};
  const beam = (a,b,width,mat) => {
    const A=new K.THREE.Vector3(...at(...a)), B=new K.THREE.Vector3(...at(...b));
    const d=B.clone().sub(A).normalize(), e=new K.THREE.Vector3(0,1,0).cross(d);
    if(e.lengthSq()<.01)e.set(1,0,0);else e.normalize();
    const f=d.clone().cross(e).normalize();
    const pts=c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([j,k])=>c.clone().addScaledVector(e,j*width/2).addScaledVector(f,k*width/2).toArray());
    const aa=pts(A),bb=pts(B);
    for(let i=0;i<4;i++)K.quad(mat,[aa[i],aa[(i+1)%4],bb[(i+1)%4],bb[i]], [f.clone().negate(),e,f,e.clone().negate()][i].toArray());
  };
  const gold={color:0xdab44d,gloss:.7}, metal={color:0xb7bec2,gloss:.5}, wood={tex:'wood',color:0x97603c,gloss:.3};
  const stone='lebon-stone', cream=0xddd1b4, white=0xf2f0e9;
  stoneFinish({K});
  K.texture('lebon-travertine',256,256,(g,w,h)=>{
    g.fillStyle='#ded6c3';g.fillRect(0,0,w,h);const rnd=K.rand(41328);
    for(let i=0;i<210;i++){g.strokeStyle=`rgba(128,117,93,${.03+rnd()*.1})`;g.lineWidth=.3+rnd();const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+4,y+12,x-4,y+25,x+1,y+40);g.stroke();}
    g.strokeStyle='#b9b2a3';g.lineWidth=1;g.strokeRect(0,0,w,h);
  },[.85,.85]);
  K.texture('lebon-white-tile',128,128,(g,w,h)=>{
    g.fillStyle='#eeece5';g.fillRect(0,0,w,h);
    g.strokeStyle='#b4b1a8';g.lineWidth=1.5;g.strokeRect(0,0,w,h);
  },[.6,.6]);
  K.texture('lebon-forecourt-granite',256,256,(g,w,h)=>{
    const rnd=K.rand(413281);
    g.fillStyle='#aeafa9';g.fillRect(0,0,w,h);
    for(let row=0;row<4;row++){
      for(let col=-1;col<2;col++){
        const gray=168+Math.floor(rnd()*9);
        g.fillStyle='rgb('+[gray,gray+1,gray-1].join(',')+')';
        g.fillRect(col*128+(row%2)*64+1,row*64+1,127,63);
      }
    }
    for(let i=0;i<5400;i++){
      g.fillStyle=i%2?'rgba(253,253,243,.11)':'rgba(38,44,44,.09)';
      g.fillRect(rnd()*w,rnd()*h,1.5,1.5);
    }
    g.strokeStyle='rgba(69,74,71,.42)';g.lineWidth=1;
    for(let row=0;row<4;row++)for(let col=-1;col<2;col++)
      g.strokeRect(col*128+(row%2)*64,row*64,128,64);
  },[1.24,1.24]);
  const polish={tex:'lebon-travertine',gloss:.5};
  const floors=[
    {label:'B1',y:K.LEVELS.B1,name:'토다이 반포점 · 영업 종료 / 기전실'},
    {label:'1F',y:0,name:'강남귀금속타운 · 공주방 · 상가관리실'},
    {label:'2F',y:5.5,name:'헬릭스동물메디컬센터 · 24시 동물응급센터'},
    {label:'3F',y:10.4,name:'강남꽃도매상가 · 생화 · 소재 · 바구니'},
    {label:'4F',y:15,name:'강남꽃도매상가 · 생화 · 소재 · 바구니'},
    {label:'5F',y:19.6,name:'강남꽃도매상가 · 조화 · 생화 · 화환'},
    {label:'6F',y:24.2,name:'강남꽃도매상가 · 조화 · 프리저브드플라워'},
    {label:'7F',y:28.8,name:'서초피브로한의원 · 학원 · 사무실'},
    {label:'8F',y:33.4,name:'사무실'},
  ];
  const L={K,P,rect,at,F,R,S,C,W,D,U,box,cyl,beam,sign,wall,slab,footprint,floors,polish};
  const stairLimits=[35.25,25,43.95,35.8];
  const stairHole=rect(...stairLimits);
  L.displaySight=displaySight(L,stairLimits);
  K.groundHole(stairHole);
  for(let i=0;i<floors.length;i++){
    const f=floors[i], top=floors[i+1]?.y??38;
    K.slab(footprint,f.y,{mat:i===1?polish:{tex:'tile',color:i>2?0xd8d5c8:0xe5e3dd,gloss:.3},holes:i?[stairHole]:[],thick:.28,under:white});
    // Cull only across complete floor plates in this dedicated interior.
    // Keep every line of sight through the original switchback opening.
    const limits={eyeMin:f.y+.052,eyeMax:top-.336,wholePlaceOnly:true};
    K.occludingSlab({poly:footprint,holes:i?[stairHole]:[],y:f.y,...limits});
    K.occludingSlab({poly:footprint,holes:i===8?[]:[stairHole],y:top-.28,...limits});
    const openings=[];
    const opening=(u,v,w,y0,y1)=>{const [x,z]=P(u,v);openings.push({x,z,w,y0,y1});};
    if(i===1){opening(U,0,6.4,0,3.4);opening(W,17.8,4.4,0,3.2);}
    if(i===2){opening(16,0,2.6,f.y,f.y+3);opening(30.3,0,2.6,f.y,f.y+3);opening(U,0,10.6,f.y,f.y+3.8);}
    // Actual small windows, with real openings through the stone shell.
    if(i>0)for(const edge of ['N','S','W','E']){
      if(edge==='N'&&i>=3){shopFrontWindows(L,i,opening);continue;}
      const front=edge==='N'||edge==='S', span=front?W:D, n=front?7:6;
      for(let k=0;k<n;k++){
        const t=4+(span-8)*(k+.5)/n;
        if(i===1&&((edge==='N'&&Math.abs(t-U)<5)||(edge==='E'&&Math.abs(t-17.8)<4)))continue;
        if(i===2&&edge==='N'&&t>13&&t<34)continue;
        const u=front?t:edge==='W'?0:W,v=front?(edge==='N'?0:D):t;
        const ww=i===1?3.0:3.2,hh=i===1?1.45:1.65, yy=f.y+1.75;
        opening(u,v,ww,yy,yy+hh);
        returnWindow(L,edge,u,v,yy,ww,hh,i,k);
      }
    }
    K.polyWalls(footprint,f.y,top,{mat:stone,inner:white,thick:.28,openings});
    K.zone({name:'르본시티',floor:f.label,sub:f.name,poly:footprint,y0:f.y,y1:top,priority:35});
    for(const u of [13.9,32])for(const v of [6.8,19.3,32.1])cyl(u,v,f.y,.32,top-f.y-.3,white);
    // Perimeter bands stay thin; never place an opaque solid prism through an interior.
    if(i>1){box(U,0,top-.45,W,.18,.18,cream,{solid:false});box(U,D,top-.45,W,.18,.18,cream,{solid:false});}
    // Stair enclosure, open west lobby access at every full landing.
    wall(34.6,23,34.6,37.5,f.y,top,{mat:white,openings:[{at:1.1,w:2,y0:f.y,y1:f.y+2.8}]});
    wall(34.6,37.5,45,37.5,f.y,top,{mat:white});
    wall(45,23,45,37.5,f.y,top,{mat:white});
    // Rails close the open slab edge but keep the two stair run ends open.
    for(const u of [35.25,43.95])wall(u,25,u,35.8,f.y,f.y+1.05,{mat:0x5e6260,thick:.055});
    wall(35.25,35.8,43.95,35.8,f.y,f.y+1.05,{mat:0x5e6260,thick:.055});
    wall(38.5,25,40.7,25,f.y,f.y+1.05,{mat:0x5e6260,thick:.055});
    if(i===floors.length-1)wall(35.25,25,38.5,25,f.y,f.y+1.05,{mat:0x5e6260,thick:.055});
    if(i<floors.length-1){
      const mid=(f.y+top)/2;
      stairs(37.1,25,37.1,33.5,f.y,mid,2.5);
      // No collision ceiling: the night room light stops at the first ceiling, which would leave the landing itself unlit.
      slab(35.4,33.5,43.8,35.7,mid,{mat:'tile',thick:.18,ceil:false});
      // Half-landing guard: every edge except the two 2.5 m stair mouths (u 35.85..38.35, 40.85..43.35).
      for(const [a,b,c,d] of [[35.4,33.5,35.85,33.5],[38.35,33.5,40.85,33.5],[43.35,33.5,43.8,33.5],[35.4,33.5,35.4,35.7],[35.4,35.7,43.8,35.7],[43.8,33.5,43.8,35.7]])
        wall(a,b,c,d,mid,mid+1.05,{mat:0x5e6260,thick:.055});
      stairs(42.1,33.5,42.1,25,mid,top,2.5);
    }
  }
  buildRoofDisplay(L);
  K.slab(footprint,38,{mat:'roofgravel',under:white});
  // Lobby elevators as seen in the 2024 photo: paired stainless doors with a directory between.
  for(const u of [7,11.3]){const [x,z]=P(u,3.1);K.elevator({name:'르본시티 승강기',x,z,rotY:R,w:2.5,d:2.5,floors,mat:0xd5d1c5,doorMat:metal});}
  // Photo flower_lebon_02: the lobby directory belongs on the pier BETWEEN the doors.
  // The pair's absolute position remains inferred; neither 1.2 m elevator opening is narrowed.
  publicFixtures(L);
  // Closed B1 premises; the circulation lobby and stairs remain accessible.
  wall(.7,12,31.8,12,-6,-.3,{mat:0x888984,openings:[]});
  // Animal hospital rooms are a restrained schematic; its actual plan is unavailable.
  wall(27,7,27,31,5.5,10.1,{mat:0xe4e9e5,openings:[{at:7,w:2.2,y0:5.5,y1:8.2},{at:17,w:2.2,y0:5.5,y1:8.2}]});
  for(const v of [7,19,31])wall(27,v,v===31?34.6:44.7,v,5.5,10.1,{mat:white});
  // Upper offices: actual names from the photographed directory, approximate room divisions.
  for(const f of floors.slice(7))for(const u of [15,31])wall(u,10,u,32,f.y,f.y+4.25,{mat:white,openings:[{at:7,w:2,y0:f.y,y1:f.y+2.7}]});

  // Forecourt / entrance bay. All public thresholds remain at street y=0.
  slab(0,-5.6,W,0,.025,{mat:'lebon-forecourt-granite',thick:.08});
  slab(W,14.9,W+3,20.6,0,{mat:'sidewalk',thick:.08});
  clinicLanding(L);
  K.zone({name:'르본시티',floor:'2F',sub:'헬릭스동물메디컬센터 입구',poly:rect(16,-4,30.3,.4),y0:5.5,y1:10.4,priority:36});
  // From across Sinbanpo-ro the shopfront is visible under the two concrete
  // flights, with a short landing and round supports. Keep a walkable ramp
  // behind the individual stone treads and leave headroom beneath the upper run.
  function entryStair(start,end) {
    const dir=Math.sign(end-start), mid=(start+end)/2;
    const a=mid-dir*.65,b=mid+dir*.65,v=-2.2,half=1.2;
    const stairMat=0xbaa98e, iron=0x423f38;
    function flight(u0,u1,lo,hi) {
      K.ramp(...P(u0,v),...P(u1,v),{ya:lo,yb:hi,w:2*half,mat:stairMat,under:0xab9980,railMat:iron});
      const n=Math.round((hi-lo)/.17),run=(u1-u0)/n,rise=(hi-lo)/n;
      for(let j=0;j<n;j++) {
        box(u0+(j+.5)*run,v,lo+j*rise,Math.abs(run),half*2-.05,rise+.004,stairMat,{solid:false});
      }
      flightFinish(L,u0,u1,v,lo,hi,n);
      K.phys.addCeiling(rect(u0,v-half,u1,v+half),lo-.25,{heights:[lo-.25,hi-.25,hi-.25]});
    }
    flight(start,a,0,2.72);
    slab(Math.min(a,b),v-half,Math.max(a,b),v+half,2.72,{thick:.32,mat:stairMat,under:0xab9980});
    for(const side of [-1,1]){
      const edge=v+side*half;
      beam([a,edge,3.67],[b,edge,3.67],.079,iron);
      for(const u of [a,mid,b]) box(u,edge,2.72,.045,.045,.96,iron,{solid:false});
      K.phys.addWall(...P(a,edge),...P(b,edge),2.72,3.68,.04,'lebon');
    }
    cyl(mid,v,0,.21,2.42,cream,{seg:12});
    flight(b,end,2.72,5.5);
    cyl(end-dir*.85,v,0,.23,4.85,cream,{seg:12});
  }
  entryStair(3.8,16);entryStair(42.5,30.3);
  entranceOrder(L);
  function scroll(cx,cy,r,start,turn,vAt){
    // Flat wrought-iron scrolls repeat behind the straight top rail and flank the glass doors.
    let prev;
    for(let j=0;j<=13;j++){
      const t=j/13,theta=start+turn*t,rad=r*(1-t*.87),u=cx+Math.cos(theta)*rad;
      const q=[u,vAt(u),cy+Math.sin(theta)*rad];
      if(prev)beam(prev,q,.027,0x343b38);
      prev=q;
    }
  }
  bowWindows(L);
  for(const u of [U-3.35,U+3.35])box(u,-.12,0,.12,.16,3.4,metal,{solid:false});
  box(U,-.12,3.15,6.8,.16,.2,metal,{solid:false});
  // Dark, glazed sliding leaves stack at the sides; the existing central
  // approach remains open from the crossing all the way to the sales floor.
  for(const side of [-1,1]){
    const leaf=U+side*2.55;
    box(leaf,.03,0,1.23,.06,3,'glass');
    for(const du of [-.62,.62])box(leaf+du,-.065,0,.10,.15,3.08,0x333b39,{solid:false});
    for(const y of [.06,2.90])box(leaf,-.065,y,1.32,.15,.145,0x333b39,{solid:false});
    for(const du of [-.30,.30]) {
      scroll(leaf+du,2.08,.30,0,5.9,()=>-.104);
      scroll(leaf+du,1.47,.28,Math.PI,5.9,()=>-.104);
    }
    box(leaf-side*.48,-.16,.94,.05,.09,.50,metal,{solid:false});
  }
  box(U,-.08,3.03,6.7,.25,.38,0x303836,{solid:false});
  stonePiers(L);
  sign(['꽃','강남 꽃도매상가','3층·4층 생화 · 소재 · 꽃자재','5층 화환 · 조화','6층 도자기 · 조화','← 상가 입구'],W-2.8,-.2,3.7,4.3,5.9,'N',{bg:'#17683f',fg:'#f2e8ad',box:.12});
  sign('르본시티상가 재개발 대상지 선정',8.8,-.21,8.8,13.2,.65,'N',{bg:'#f0ecdf',fg:'#96434b'});
  sign(['강남귀금속타운','후문 입구'],W+.21,17.8,3.7,4.8,.9,'E',{bg:'#555956',fg:'#fff'});
  eastNotice(L);
  // Photo01's planted, translucent side passage; this side assignment is inferred.
  coveredGarden(L);
  thresholdTrim(L);
  gateHouse(L);

  // Furnishing helpers: static rings and leaves are merged raw faces, not hundreds of separate meshes.
  const ring=(u,v,y,r,mat=gold,vertical=false)=>{
    const n=10,th=.018;
    for(let k=0;k<n;k++){
      const a=k*PI*2/n,b=(k+1)*PI*2/n;
      const pt=(t,rr)=>vertical?at(u+Math.cos(t)*rr,v,y+Math.sin(t)*rr):at(u+Math.cos(t)*rr,v+Math.sin(t)*rr,y);
      K.quad(mat,[pt(a,r-th),pt(a,r),pt(b,r),pt(b,r-th)],vertical?[S,0,C]:[0,1,0]);
    }
  };
  const lamp=(u,v,y)=>{cyl(u,v,y,.14,.035,metal,{solid:false,seg:8});cyl(u,v,y-.012,.105,.02,{tex:'emit',color:0xf6f5de},{solid:false,seg:8});};
  const named=new Map([[15,'아뜨리에주얼리'],[19,'에덴쥬얼리'],[21,'홍보석'],[25,'그랑프리'],[31,'승보주얼리'],[32,'에스더'],[34,'사라쥬얼리'],[37,'영쥬얼리'],[41,'쥬얼리예보'],[43,'삼보사'],[69,'예성쥬얼리'],[122,'보다쥬얼리']]);
  const booths=[];
  for(const [u,face] of [[3.3,'E'],[12.6,'W'],[17.9,'E'],[28.4,'W']])for(const v of [9,11.2,13.4,15.6,21,23.2,25.4,27.6])booths.push({u,v,face});
  for(const [u,face] of [[34.6,'E'],[43.1,'W']])for(const v of [9,11.2,13.4,21])booths.push({u,v,face});
  for(const u of [2.4,5.5,8.6,11.7,14.8,17.9,21,24.1,27.2,30.3])booths.push({u,v:35.2,face:'N'});
  for(const u of [2.4,15.9,19,27.5,30.6,33.7,36.8,39.9,43])booths.push({u,v:2.5,face:'S'});
  // Preserve all 59 counters. Only assign shop numbers that actually occur in the research.
  // Photo06: looking into the modeled main aisle, 러브스톤 is left and 홍보석21 right.
  // Photo07: 삼보사43 beside 쥬얼리예보41, 영쥬얼리37 behind/right, facing the same aisle.
  // These relations are seen; choosing these rows and the photo heading is an inference.
  const numbered=[[0,15],[1,19],[16,21],[3,25],[4,31],[5,32],[6,34],[18,37],[9,41],[8,43],[10,69],[11,122]];
  for(const [i,num] of numbered)Object.assign(booths[i],{num,name:named.get(num)});
  for(const [i,name] of [[24,'러브스톤'],[12,'삼정보석'],[13,'윤보석'],[14,'비비드'],[15,'금보사'],[17,'실비아쥬얼리'],[19,'코아주얼리'],[2,'라보떼주얼리']])booths[i].name=name;
  booths[18].face='W';
  const jewelleryName=(b,i)=>b.name??['순금 · 예물','보석 · 귀금속','금 · 은 · 시계'][i%3];
  booths.forEach((b,i)=>{
    const {u,v,face,num}=b, name=jewelleryName(b,i);
    const du=face==='E'?1:face==='W'?-1:0, dv=face==='S'?1:face==='N'?-1:0;
    const [x,z]=P(u+du*2.1,v+dv*2.1);
    K.interact({x,y:0,z,r:1.15,yaw:F[face],shop:name,floor:'1F',label:name+' · 상품 문의',
      zone:{name,place:'lebon',floor:'1F',approximate:true,...(num && {unit:num+'호'})}});
    const shape=jewelleryTrays[name];
    if(!shape)return;
    const width=du?1:2.65/1.7;
    const pieces=side=>[-.12,.12].map(offset=>[
      u+du*1.335+dv*(side+offset)*width,v+dv*1.335-du*(side+offset)*width,.835]);
    const companion=['순금 · 예물','금 · 은 · 시계'].includes(name)?'fishring':
      name==='쥬얼리예보'?'tennisbracelet':name==='러브스톤'?'bracelet':shape;
    const first=pieces(-.318);
    if(companion===shape)first.push(...pieces(.318));
    else placeMarketGoods(K,P,name,companion,'1F',0,F[face],pieces(.318),1.5);
    placeMarketGoods(K,P,name,shape,'1F',0,F[face],first,1.5);
  });
  const flowerShops = {
    '3F':['삼중원예','벧엘원예','에이스플라워'],
    '4F':[null,'코벤트원예','청목소재'],
    '5F':['보라미화원'],
  };
  const flowerBays = [];
  for(const u of [4,13.5,29.5,41])for(const v of [10.2,22,33]){
    if(u <= 34 || v <= 19) flowerBays.push([u,v]);
  }
  const flowerName=(floor,i)=>flowerShops[floor]?.[i]??(['3F','4F'].includes(floor)?'생화 · 소재 · 바구니':'조화 · 화병 · 리본');
  for(const f of floors.slice(3,7))flowerBays.forEach(([u,v],i)=>{
    const shop=flowerName(f.label,i),[x,z]=P(u,v-3),shape=flowerTrays[shop];
    K.interact({x,y:f.y,z,r:1.4,yaw:F.N,shop,floor:f.label,label:shop+' · 상품 문의',
      zone:{name:shop,place:'lebon',floor:f.label,approximate:true}});
    const shelf=[-1.08,-.58,-.08,.42].map(t=>[u+t,v-1.67,f.y+.7]);
    placeMarketGoods(K,P,shop,shape,f.label,f.y,F.N,shelf);
  });
  const shopGlass=K.material('lebonDisplayGlass',new K.THREE.MeshPhongMaterial({
    color:0xe2f6fc,transparent:true,opacity:.11,depthWrite:false,specular:0xffffff,shininess:72
  }));
  const booth=(b,i,shade)=>{
    const {u,v,face}=b, ns=face==='E'?1:face==='W'?-1:0, vs=face==='S'?1:face==='N'?-1:0;
    const cu=u+ns*1.15,cv=v+vs*1.15,wide=ns?1.7:2.65;
    const dims=ns?[.78,wide]:[wide,.78], backdims=ns?[.24,wide]:[wide,.24];
    const nm=jewelleryName(b,i);
    shade(cu,cv,wide+.46,1.23,!!ns);
    // The walkable top and rear partition keep the same collision envelopes.
    box(cu,cv,0,...dims,.72,boothWood(i));box(cu,cv,.72,...dims,.06,metal);
    box(cu,cv,.78,...dims,.4,shopGlass,{solid:false});
    box(u-ns*.9,v-vs*.9,.25,...backdims,2.15,boothWood(i));
    const trim=(a,d,y,w,depth,h,mat)=>box(cu+vs*a+ns*d,cv-ns*a+vs*d,y,
      ns?depth:w,ns?w:depth,h,mat,{solid:false});
    const frame=[0x9f7445,0x8b7251,0x957354,0xac8349][i%4], light={tex:'emit',color:0xfff2d0};
    for(const side of [-1,1]){
      trim(side*(wide/2-.014),.38,.78,.028,.024,.4,frame);
      trim(side*(wide/2-.035),-.356,1.15,.03,.036,1.53,frame);
      trim(side*(wide/2-.035),.39,.07,.05,.018,.61,frame);
    }
    trim(0,.385,1.16,wide,.026,.026,frame);
    trim(0,.379,1.148,wide-.05,.01,.012,light);
    trim(0,0,2.588,wide+.07,.84,.052,wood);
    trim(0,.123,2.573,wide-.09,.07,.016,light);
    trim(0,.394,.09,wide,.02,.025,frame);
    trim(0,-1.885,1.01,wide-.045,.109,1.18,0x46342d);
    for(let j=0;j<3;j++)trim(0,-1.817,1.352+j*.385,wide-.085,.025,.014,light);
    // Behind the detailed necklaces the card silhouettes stay lit down the aisle.
    const rear=(a,h)=>at(cu+vs*a-ns*1.826,cv-ns*a-vs*1.826,h);
    for(let j=0;j<3;j++)for(let k=0;k<12;k++){
      const a=(k-5.5)*wide*.077,b=wide*.035,h=1.02+.385*j;
      K.quad({tex:'emit',color:(i+j+k)%5?0xd1bc98:0xad9475},
        [rear(a-b,h),rear(a+b,h),rear(a+b,h+.324),rear(a-b,h+.324)],[ns*C+vs*S,0,-ns*S+vs*C]);
    }
    sign(nm,cu+ns*.45,cv+vs*.45,2.8,wide+.1,.36,face,{bg:'#e9e7de',fg:'#272726'});
    if(b.num){
      // Photo07: gold number on a navy diamond, not a rectangular numbered label.
      const bu=cu+ns*.46,bv=cv+vs*.46,by=2.47,sz=.23;
      K.quad(0x273445,[at(bu,bv,by-sz),at(bu+vs*sz,bv-ns*sz,by),at(bu,bv,by+sz),at(bu-vs*sz,bv+ns*sz,by)],[ns*C+vs*S,0,-ns*S+vs*C]);
      sign(String(b.num),bu,bv,by,.27,.19,face,{fg:'#dec377'});
    }else sign('귀금속',cu+ns*.46,cv+vs*.46,2.47,.5,.25,face,{bg:'#273445',fg:'#dec377'});
    for(const t of [-.43,.43]){
      const dist=chairDistance(i,ns?-t*ns:t*vs);
      const su=cu+ns*dist+(ns?0:t),sv=cv+vs*dist+(ns?t:0);
      shade(su,sv,.86,.86,false,true);
      cyl(su,sv,.72,.25,.1,0x804332,{seg:18});cyl(su,sv,0,.035,.72,0x2c2926);
      cyl(su,sv,.817,.234,.009,0x985945,{solid:false,seg:18});
      cyl(su,sv,.706,.23,.015,metal,{solid:false,seg:16});
      cyl(su,sv,.008,.205,.026,metal,{solid:false,seg:16});
      ring(su,sv,.26,.19,metal);
    }
    lamp(cu,cv,3.12);
    caseFinish(L,b,i,cu,cv,ns,vs,wide,trim);
  };
  // Keep one GLB for all 59 counters. Build only the matching fixture
  // row as the camera approaches, instead of loading the floor in one turn.
  const caseRows=[];
  for(const [i,b]of booths.entries()){
    const {u,v,face}=b,ns=face==='E'?1:face==='W'?-1:0,vs=face==='S'?1:face==='N'?-1:0;
    const cu=u+ns*1.15,cv=v+vs*1.15,[x,z]=P(cu,cv);
    const prior=caseRows.at(-1),angle=F[face];
    if(!prior||prior.length>=4||prior[0].angle!==angle||Math.hypot(prior.at(-1).x-x,prior.at(-1).z-z)>3.2)
      caseRows.push([]);
    caseRows.at(-1).push({x,z,angle,width:ns?1.7:2.65,cu,cv,i});
  }
  let shade;
  for(const row of caseRows){
    const u=row.map(o=>o.cu),v=row.map(o=>o.cv);
    const poly=rect(Math.min(...u)-2.21,Math.min(...v)-2.21,Math.max(...u)+2.21,Math.max(...v)+2.21);
    K.detail({name:'귀금속 진열 · '+jewelleryName(booths[row[0].i],row[0].i),floor:'1F',y0:0,y1:5.5,poly,visibleFrom:L.displaySight(1,poly)},()=>{
      shade??=caseFootprints(K,at);
      for(const {i}of row)booth(booths[i],i,shade);
    });
  }
  officeFloors(L);
  flowerFloors(L,flowerBays,flowerName);
  clinicFloor(L);
  for(let fi=0;fi<floors.length;fi++){
    const f=floors[fi],y=f.y,top=floors[fi+1]?.y??38;
    K.detail({floor:f.label,y0:y,y1:top,poly:footprint,name:f.name},()=>{
      coreTrim(L,fi);
      if(fi>=7)for(const v of [5.6,17.8,30.7])for(const u of [7,17,U,30,40]){
        if(u>34&&v>24)continue;
        box(u,v,top-.44,1.2,.28,.06,{tex:'emit',color:0xf5f5df},{solid:false});
      }
      if(fi===1){
        displayRows(K,caseRows);
        // Photo07's white square tiles belong to the wider shop-group aisle;
        // photo06's beige main aisle and both black inlay lines remain intact.
        K.hpoly({tex:'lebon-white-tile',gloss:.5},rect(5.7,7,10.3,16.8),.006,true);
        K.hpoly({tex:'lebon-white-tile',gloss:.5},rect(5.7,16.8,U-3.3,19.2),.006,true);
        // Small ceiling cameras seen in the same photo, above the walking space.
        for(const [u,v] of [[8,8],[8,15],[U,17.8]]){
          const cy=u===U?4.5:top-.37;
          cyl(u,v,cy,.14,.07,0x292b2c,{solid:false,seg:8});
          const [x,z]=P(u,v);K.dome({x,z,y:cy-.03,rx:.105,ry:.12,rz:.105,hemi:false,seg:8,rings:4,mat:0x14171c});
        }
        // Photo06: TWO aligned black-square inlay lines; not a guessed single diamond stripe.
        for(const u of [U-1.8,U+1.8])for(let v=2;v<33;v+=1.3)box(u,v,.007,.22,.22,.012,{color:0x333734,gloss:.5},{solid:false});
        // Barrel ceiling and stepped cove, above the 6m main passage.
        for(let k=0;k<16;k++){
          const a=-3+k*6/16,b=-3+(k+1)*6/16;
          const yy=t=>4.03+.56*Math.sqrt(Math.max(0,1-t*t/9));
          K.quad(white,[at(U+a,1,yy(a)),at(U+b,1,yy(b)),at(U+b,33,yy(b)),at(U+a,33,yy(a))],[0,-1,0]);
        }
        for(const du of [-3.2,3.2]){
          box(U+du,17,3.66,.44,32,.18,white,{solid:false});
          box(U+du,17,3.91,.42,32,.1,{tex:'emit',color:0xe4f5ef},{solid:false});
          for(let v=3;v<33;v+=3)lamp(U+du,v,3.61);
        }
        // Wrought iron curls at a shop entrance; leave the centre open.
        for(const s of [-1,1])for(let k=0;k<22;k++){
          const a=k*PI/6,b=(k+1)*PI/6,rr=.42*(1-k/30);
          beam([18+s*.9+rr*Math.cos(a),6.8,1.5+rr*Math.sin(a)],[18+s*.9+rr*Math.cos(b),6.8,1.5+rr*Math.sin(b)],.035,0x242827);
        }
        marketTrim(L);
        sign('강남귀금속타운',U,6.539,3.206,4.72,.572,'N',{fg:'#755d2c'});
      }else if(fi===0){
        lowerLobby(L);
      }
    });
  }
  // Eleven useful arrivals, all on real registered floors, never inside furnishings.
  for(const f of floors){const [x,z]=P(U,f.label==='1F'?7:f.label==='B1'?8:17.8);K.spawn({name:`르본시티 ${f.label} · ${f.name}`,x,z,y:f.y,yaw:R+PI,group:'르본시티'});}
  for(const [name,u,v,yaw] of [['강남귀금속타운 정문',U,-5,R+PI],['강남귀금속타운 후문',W+1.5,17.8,R+PI/2]]){
    const [x,z]=P(u,v);K.spawn({name,x,z,y:0,yaw,group:'르본시티'});
  }
}

function buildRoofDisplay(L) {
  const {K}=L;
  // January 2026 road view: pale notice screen, red heading and rows of
  // dark type. The text is below legibility; paint only its observed layout.
  K.texture('lebon-roof-led-art',512,288,(g,w,h)=>{
    g.fillStyle='#e5e6e2'; g.fillRect(0,0,w,h);
    const textRow = (x,y,width,height,color) => {
      g.fillStyle=color;
      for(let offset=0;offset<width;offset+=7){
        if(offset%49===42)continue;
        g.fillRect(x+offset,y,4,height);
        g.fillRect(x+offset+4,y+1,1,height-2);
      }
    };
    textRow(95,35,322,13,'#9b4640');
    for(const [row,width] of [378,348,365,285,340,241].entries()){
      textRow(59,81+row*24,width,6,'#62655f');
    }
  },[1,1]);
  K.material('lebon-roof-led',new K.THREE.MeshBasicMaterial({map:K.T.surface('lebon-roof-led-art').tex,vertexColors:true}));
  const x=-224,z=6,rot=105*Math.PI/180,u=[Math.cos(rot),-Math.sin(rot)],n=[Math.sin(rot),Math.cos(rot)];
  displayMounts(L,x,z,rot);
  K.box({x,z,y:39,w:11.6,h:7,d:.45,rotY:rot,mat:0x282b2a,solid:false});
  const P=(s,y)=>[x+u[0]*s+n[0]*.24,y,z+u[1]*s+n[1]*.24];
  K.quad('lebon-roof-led',[P(-5.5,39.25),P(5.5,39.25),P(5.5,45.75),P(-5.5,45.75)],[n[0],0,n[1]]);
  for(const s of [-3.7,3.7])K.box({x:x+u[0]*s,z:z+u[1]*s,y:38,w:.26,h:1.1,d:.4,rotY:rot,mat:0x55534b,solid:false});
}
