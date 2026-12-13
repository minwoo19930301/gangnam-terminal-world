import {displayRows,caseFootprints} from '../../assets/models/concourse-jewelry/model.js';
import {jewelleryTrays,flowerTrays,placeMarketGoods} from './flower-market-retail.js';
// 르본시티, round 13. OSM shell; photo-relative shop groups, NOT a measured shop plan.
// s7's terminal/subway frames do not depict this building. Keep its separate 3F–6F flower market.
// Local u runs east along the 신반포로 frontage, v runs into the building (south).
export const meta = {
  id: 'lebon', name: '르본시티 · 강남귀금속타운', claims: [413280002],
  sources: ['data/osm.json', 'data/research/streets.json',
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
  K.texture(stone,256,256,(g,w,h)=>{
    g.fillStyle='#cdb894';g.fillRect(0,0,w,h);g.strokeStyle='#bba582';g.lineWidth=1;
    for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    for(let j=0;j<4;j++)for(let x=(j%2)*128;x<w;x+=256){g.beginPath();g.moveTo(x,j*64);g.lineTo(x,(j+1)*64);g.stroke();}
  },[3.2,2]);
  K.texture('lebon-travertine',256,256,(g,w,h)=>{
    g.fillStyle='#ded6c3';g.fillRect(0,0,w,h);const rnd=K.rand(41328);
    for(let i=0;i<210;i++){g.strokeStyle=`rgba(128,117,93,${.03+rnd()*.1})`;g.lineWidth=.3+rnd();const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+4,y+12,x-4,y+25,x+1,y+40);g.stroke();}
    g.strokeStyle='#b9b2a3';g.lineWidth=1;g.strokeRect(0,0,w,h);
  },[.85,.85]);
  K.texture('lebon-cyan',128,64,(g,w,h)=>{
    g.fillStyle='#34bdd1';g.fillRect(0,0,w,h);g.fillStyle='#152c43';
    for(let x=-24;x<w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x+9,0);g.lineTo(x+33,h);g.lineTo(x+24,h);g.fill();}
  },[2.3,.65]);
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
  K.material('lebon-sash',new K.THREE.MeshLambertMaterial({color:0x527975,vertexColors:true,transparent:true,opacity:.68,depthWrite:false,side:K.THREE.DoubleSide}));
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
  // The street-facing office/market windows form a continuous recessed band
  // between two broad end piers. Both cropped end elevations show the narrower
  // single light beside the sign. The unseen full bay count is fitted to the OSM span.
  function frontWindows(y,opening) {
    const lower=y+1.38, height=1.72, bay=(W-15.6)/12, trim={solid:false};
    for(const u of [5.45,W-5.45])
      windowBay(u,.90,true);
    for(let i=0;i<12;i++)
      windowBay(7.8+bay*(i+.5),bay-.36,false);
    function windowBay(u,width,slit) {
      const h=slit?1.46:height;
      opening(u,0,width,lower,lower+h);
      box(u,.13,lower,width,.035,h,{tex:'glass',color:0x5d968e},trim);
      box(u,.08,lower+h-.13,width,.13,.13,0x3b4844,trim);
      box(u,.09,lower+.37,width,.09,.055,0x667570,trim);
      // More of the tinted top sash reflects the sky than the inset lower ventilator.
      K.quad('lebon-sash',[at(u-width/2,.09,lower+.44),at(u+width/2,.09,lower+.44),
        at(u+width/2,.09,lower+h-.13),at(u-width/2,.09,lower+h-.13)],[-S,0,-C]);
      if(!slit)box(u,.09,lower,.045,.1,.37,metal,trim);
    }
    for(const [dy,d,h,col] of [[-.19,.40,.18,cream],[-.24,.32,.055,0xa9957b],[height,.51,.22,cream],[height+.22,.6,.085,0xd8c4a6]]){
      box(U,-d/3,lower+dy,W-14.7,d,h,col,trim);
    }
  }
  const stairHole=rect(35.25,25,43.95,35.8);
  K.groundHole(stairHole);
  for(let i=0;i<floors.length;i++){
    const f=floors[i], top=floors[i+1]?.y??38;
    K.slab(footprint,f.y,{mat:i===1?polish:{tex:'tile',color:i>2?0xd8d5c8:0xe5e3dd,gloss:.3},holes:i?[stairHole]:[],thick:.28,under:white});
    const openings=[];
    const opening=(u,v,w,y0,y1)=>{const [x,z]=P(u,v);openings.push({x,z,w,y0,y1});};
    if(i===1){opening(U,0,6.4,0,3.4);opening(W,17.8,4.4,0,3.2);}
    if(i===2){opening(16,0,2.6,f.y,f.y+3);opening(30.3,0,2.6,f.y,f.y+3);opening(U,0,10.6,f.y,f.y+3.8);}
    // Actual small windows, with real openings through the stone shell.
    if(i>0)for(const edge of ['N','S','W','E']){
      if(edge==='N'&&i>=3){frontWindows(f.y,opening);continue;}
      const front=edge==='N'||edge==='S', span=front?W:D, n=front?7:6;
      for(let k=0;k<n;k++){
        const t=4+(span-8)*(k+.5)/n;
        if(i===1&&((edge==='N'&&Math.abs(t-U)<5)||(edge==='E'&&Math.abs(t-17.8)<4)))continue;
        if(i===2&&edge==='N'&&t>13&&t<34)continue;
        const u=front?t:edge==='W'?0:W,v=front?(edge==='N'?0:D):t;
        const ww=i===1?3.0:3.2,hh=i===1?1.45:1.65, yy=f.y+1.75;
        opening(u,v,ww,yy,yy+hh);
        const off=edge==='N'?-.025:edge==='S'?.025:0;
        if(front){box(u,v+off,yy,ww,.06,hh,'glass',{solid:false});box(u,v+off,yy, .07,.14,hh,metal,{solid:false});box(u,v+off,yy+hh/2,ww,.12,.055,metal,{solid:false});}
        else{box(u+(edge==='W'?-.025:.025),v,yy,.06,ww,hh,'glass',{solid:false});box(u,v,yy,.14,.07,hh,metal,{solid:false});}
        const frame=front?[ww+.28,.22]:[.22,ww+.28];
        box(u,v,yy-.12,...frame,.12,cream,{solid:false});box(u,v,yy+hh,...frame,.12,cream,{solid:false});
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
  buildRoofDisplay(K);
  K.slab(footprint,38,{mat:'roofgravel',under:white});
  // Lobby elevators as seen in the 2024 photo: paired stainless doors with a directory between.
  for(const u of [7,11.3]){const [x,z]=P(u,3.1);K.elevator({name:'르본시티 승강기',x,z,rotY:R,w:2.5,d:2.5,floors,mat:0xd5d1c5,doorMat:metal});}
  // Photo flower_lebon_02: the lobby directory belongs on the pier BETWEEN the doors.
  // The pair's absolute position remains inferred; neither 1.2 m elevator opening is narrowed.
  box(9.15,4.15,0,1.3,.4,3.15,stone);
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
  slab(16,-4,30.3,.4,5.5,{mat:polish,thick:.28});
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
        for(const side of [-1,1]) if(j%2===0)
          box(u0+j*run,v+side*half,lo+j*rise,.045,.045,.94,iron,{solid:false});
      }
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
  for(const u of [17.2,29.1]){
    box(u,-3.1,0,1.65,1.65,.35,0x493b33);cyl(u,-3.1,.35,.65,.33,cream);
    cyl(u,-3.1,.68,.49,8.45,cream,{seg:18});cyl(u,-3.1,9.13,.7,.26,cream);
    box(u,-3.1,9.39,1.6,1.6,.32,cream,{solid:false});
    for(let k=0;k<12;k++){const a=k*PI/6;beam([u+.5*Math.cos(a),-3.1+.5*Math.sin(a),1],[u+.5*Math.cos(a),-3.1+.5*Math.sin(a),8.95],.045,0xc4b795);}
    for(const du of [-.56,.56])for(let k=0;k<13;k++){const a=k*PI/6,b=(k+1)*PI/6,rr=.24*(1-k/18);beam([u+du+rr*Math.cos(a),-3.64,9.2+rr*Math.sin(a)],[u+du+rr*Math.cos(b),-3.64,9.2+rr*Math.sin(b)],.065,cream);}
  }
  box(U,-2.15,9.72,15.6,4.8,.68,cream,{solid:false});
  box(U,-2.18,10.4,16.3,5,.25,cream,{solid:false});
  for(const [v,y,w,d,h,col] of [[-4.59,9.72,15.7,.18,.12,0xbda88c],[-4.59,10.32,15.9,.24,.08,0xae9577],[-4.66,10.48,16.25,.26,.10,cream]]){
    box(U,v,y,w,d,h,col,{solid:false});
  }
  for(let u=U-7.62;u<U+7.65;u+=.23)box(u,-4.63,10.37,.115,.12,.10,0xc6b192,{solid:false});
  sign('르본시티',U,-4.73,10.02,7.2,.55,'N',{fg:'#6d5b38'});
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
  // Bowed glass bay and fascia, segmented around a shallow convex arc.
  for(let k=0;k<12;k++){
    const a=U-5.25+k*10.5/12,b=a+10.5/12;
    const curve=u=>-3.55-.65*Math.sin((u-(U-5.25))/10.5*PI);
    wall(a,curve(a),b,curve(b),5.5,9.65,{mat:'glass',thick:.04});
    beam([a,curve(a),5.5],[a,curve(a),9.65],.065,0x303a35);
    wall(a,curve(a)-.15,b,curve(b)-.15,4.0,5.5,{mat:0xb0aea6,thick:.12,solid:false});
    beam([a,curve(a)-.18,5.7],[b,curve(b)-.18,5.7],.06,0x222725);
    beam([a,curve(a)-.18,6.65],[b,curve(b)-.18,6.65],.06,0x222725);
    if(k%2===0)beam([a,curve(a)-.18,5.7],[a,curve(a)-.18,6.65],.045,0x222725);
    const bow=u=>curve(u)-.18;
    scroll((a+b)/2,6.38,.25,Math.PI,4.9,bow);
    scroll((a+b)/2,5.96,.25,0,4.9,bow);
  }
  sign('강남귀금속타운',U,-4.45,4.77,10.5,1.02,'N',{fg:'#fafaf1',bold:true});
  sign('순금 · 예물 · 보석 · 시계수리',U,-4.42,3.85,9.5,.32,'N',{bg:'#171918',fg:'#efa34c'});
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
  for(const [u,w] of [[7.9,15.5],[38.2,15.7]]){
    box(u,-.55,9.9,w,1.3,.32,'lebon-cyan',{solid:false});
    sign('헬릭스동물메디컬센터',u,-1.22,10.65,w-.7,.65,'N',{fg:'#dddcd1'});
  }
  sign('24시 동물응급센터',39.8,-.18,9.35,11.8,.82,'N',{bg:'#bd294c',fg:'#fff'});
  // Looking south from the pavement, the flower directory is on the left
  // (east) and the jewellery lettering on the right (west) of the same facade.
  for(const u of [2.35,W-2.35]) {
    box(u,-.15,10.34,4.7,.50,27.9,stone,{solid:false});
    for(const du of [-1.33,1.33]){
      box(u+du,-.46,11.1,.16,.18,23.8,cream,{solid:false});
      box(u+du,-.55,11.08,.28,.22,.23,cream,{solid:false});
    }
    for(const [y,h,d] of [[34.87,.19,.66],[37.80,.34,.76],[38.14,.18,.92]]){
      box(u,-.18,y,4.76,d,h,cream,{solid:false});
    }
  }
  for(const [u,text,colors] of [
    [2.35,'강남귀금속타운도매',['#233e65','#233e65','#a22c36','#a22c36','#a22c36','#263e64','#263e64','#a22c36','#a22c36']],
    [W-2.35,'강남꽃도매상가',['#526181','#526181','#bb536a','#2e65a0','#2e65a0','#2e65a0','#2e65a0']]]){
    [...text].forEach((t,i)=>sign(t,u,-.54,33.55-i*(21.5/(text.length-1)),1.9,1.82,'N',{fg:colors[i],bold:true}));
  }
  // Projecting cornice on the long front catches a separate shadow over the top row.
  for(const [y,h,d] of [[37.36,.18,.61],[37.59,.24,.76],[37.83,.17,.94]]){
    box(U,-.19,y,W-8.7,d,h,cream,{solid:false});
  }
  sign(['강','남','꽃','도','매','상','가'],W+.2,3.4,23,2.6,22,'E',{fg:'#237c4b',bg:'#cfbb98'});
  sign(['꽃','강남 꽃도매상가','3층·4층 생화 · 소재 · 꽃자재','5층 화환 · 조화','6층 도자기 · 조화','← 상가 입구'],W-2.8,-.2,3.7,4.3,5.9,'N',{bg:'#17683f',fg:'#f2e8ad',box:.12});
  sign('르본시티상가 재개발 대상지 선정',8.8,-.21,8.8,13.2,.65,'N',{bg:'#f0ecdf',fg:'#96434b'});
  sign(['강남귀금속타운','후문 입구'],W+.21,17.8,3.7,4.8,.9,'E',{bg:'#555956',fg:'#fff'});
  sign(['강남 귀금속 타운','← 후문 입구'],W+2.1,19.9,1.25,2,1.8,'E',{bg:'#f2eee4',fg:'#25487c',twoSided:true,box:.1});
  // Photo01's planted, translucent side passage; this side assignment is inferred.
  slab(W,1.5,W+3.5,14.5,0,{mat:{tex:'concrete',color:0x9b625b},thick:.08});
  box(W+3.05,8,0,.65,12,.7,'brick');
  for(let j=0;j<8;j++){
    const a=W+j*3.5/8,b=W+(j+1)*3.5/8,yy=u=>3.1+.48*Math.sin((u-W)/3.5*PI);
    K.quad('glass',[at(a,1.5,yy(a)),at(b,1.5,yy(b)),at(b,14.5,yy(b)),at(a,14.5,yy(a))],[0,1,0]);
    for(const v of [1.5,4.75,8,11.25,14.5])beam([a,v,yy(a)],[b,v,yy(b)],.06,0x454e49);
  }
  for(let j=0;j<9;j++){
    const v=2.3+j*1.35;cyl(W+3.03,v,.7,.28,.65,[0xe4e4d7,0x6d746c,0xc4c4b5][j%3]);
    beam([W+3.03,v,1.2],[W+3.03,v,2.7],.055,0x786344);
    for(let k=0;k<7;k++){
      const a=k*2.4,h=1.7+(k%3)*.32;
      K.quad(0x426c38,[at(W+3.03,v,h),at(W+3.03+Math.cos(a)*.6,v+Math.sin(a)*.6,h+.3),at(W+3.03+Math.cos(a+.3)*.65,v+Math.sin(a+.3)*.65,h+.42),at(W+3.03,v,h+.1)],[0,1,0]);
    }
  }
  // Parking sign / gate: the research position is an estimate, and the first pins fell on the 신반포로
  // carriageway. The group stands on the open ground behind the sidewalk, toward the west car park.
  box(-3.6,-10.7,0,5.8,3.4,3.2,0x222b2b);
  box(-3.6,-10.7,3.2,6.3,3.8,.22,0xc6c7b8);
  sign('TODAI 토다이',-3.6,-12.6,4.1,7,1.3,'N',{fg:'#254b89'});
  sign(['K-POP 롤러스케이트장','K-뷰티 카페 · 오픈 예정'],-3.6,-12.43,2.35,5,.9,'N',{bg:'#ebe1ad',fg:'#3e3e3b'});
  box(-8.3,-10.7,0,2.1,2,2.6,0xbec4b1);
  box(-8.3,-11.72,1.1,1.7,.04,1.15,'glass',{solid:false});
  box(-10.2,-11.5,0,.55,.55,1.1,0xeebf35);
  box(-12,-11.5,.95,3.1,.12,.14,0xf5f2df,{solid:false});
  for(let i=0;i<5;i++)box(-10.9-i*.55,-11.5,.95,.2,.13,.15,0xc12d2d,{solid:false});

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
  const directory=(u,v,y,face='S',w=3.1)=>{
    sign('르본시티  REBORN CITY',u,v,y+2.85,w+.2,.42,face,{fg:'#8a713a'});
    sign(['층별 안내','8층  사무실','7층  학원 · 한의원 · 사무실','6층  조화 · 프리저브드플라워','5층  조화 · 생화 · 화환','4층  생화 · 소재 · 바구니','3층  생화 · 소재 · 바구니','2층  헬릭스동물메디컬센터','1층  강남귀금속타운 · 공주방','지하1층  토다이 · 기전실'],u,v,y+1.65,w,2.1,face,{bg:'#e0dfd3',fg:'#283b5b',box:.08});
  };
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
  const cases=[];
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
    box(cu,cv,0,...dims,.72,wood);box(cu,cv,.72,...dims,.06,metal);
    box(cu,cv,.78,...dims,.4,shopGlass,{solid:false});
    box(u-ns*.9,v-vs*.9,.25,...backdims,2.15,wood);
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
    const [x,z]=P(cu,cv);
    let row=cases.at(-1);
    if(!row||row.length>=4||row[0].angle!==F[face]||Math.hypot(row.at(-1).x-x,row.at(-1).z-z)>3.2){
      row=[];cases.push(row);
    }
    row.push({x,z,width:wide,angle:F[face]});
    sign(nm,cu+ns*.45,cv+vs*.45,2.8,wide+.1,.36,face,{bg:'#e9e7de',fg:'#272726'});
    if(b.num){
      // Photo07: gold number on a navy diamond, not a rectangular numbered label.
      const bu=cu+ns*.46,bv=cv+vs*.46,by=2.47,sz=.23;
      K.quad(0x273445,[at(bu,bv,by-sz),at(bu+vs*sz,bv-ns*sz,by),at(bu,bv,by+sz),at(bu-vs*sz,bv+ns*sz,by)],[ns*C+vs*S,0,-ns*S+vs*C]);
      sign(String(b.num),bu,bv,by,.27,.19,face,{fg:'#dec377'});
    }else sign('귀금속',cu+ns*.46,cv+vs*.46,2.47,.5,.25,face,{bg:'#273445',fg:'#dec377'});
    for(const t of [-.43,.43]){
      const su=cu+ns*.84+(ns?0:t),sv=cv+vs*.84+(ns?t:0);
      shade(su,sv,.86,.86,false,true);
      cyl(su,sv,.72,.25,.1,0x804332,{seg:18});cyl(su,sv,0,.035,.72,0x2c2926);
      cyl(su,sv,.817,.234,.009,0x985945,{solid:false,seg:18});
      cyl(su,sv,.706,.23,.015,metal,{solid:false,seg:16});
      cyl(su,sv,.008,.205,.026,metal,{solid:false,seg:16});
      ring(su,sv,.26,.19,metal);
    }
    lamp(cu,cv,3.12);
    if(b.num===21||i%9===0)sign(['오늘의 금 시세','순금 · 상담 문의'],u-ns*.5,v-vs*.5,2.17,wide,.45,face,{bg:'#101013',fg:'#f55b48'});
  };
  const flower=(u,v,y,color,artificial=false)=>{
    cyl(u,v,y,.22,.42,artificial?0xe2dfd3:0x444a42,{seg:7});
    for(let k=0;k<5;k++){
      const a=k*2.4,du=Math.cos(a)*.19,dv=Math.sin(a)*.19,h=.72+(k%3)*.13;
      beam([u+du,v+dv,y+.35],[u+du*1.4,v+dv*1.4,y+h],.025,0x497045);
      const uu=u+du*1.4,vv=v+dv*1.4;
      K.quad(0x537d41,[at(uu,vv,y+h-.25),at(uu+.17,vv+.06,y+h-.12),at(uu+.02,vv+.02,y+h-.1),at(uu-.11,vv-.03,y+h-.2)],[0,1,0]);
      for(let j=0;j<5;j++){const a=j*PI*2/5,b=(j+1)*PI*2/5;K.quad(color,[at(uu,vv,y+h+.035),at(uu+.13*Math.cos(a),vv+.13*Math.sin(a),y+h),at(uu+.17*Math.cos((a+b)/2),vv+.17*Math.sin((a+b)/2),y+h-.025),at(uu+.13*Math.cos(b),vv+.13*Math.sin(b),y+h)],[0,1,0]);}
      cyl(uu,vv,y+h,.035,.035,0xeac461,{solid:false,seg:5});
    }
  };
  for(let fi=0;fi<floors.length;fi++){
    const f=floors[fi],y=f.y,top=floors[fi+1]?.y??38;
    K.detail({floor:f.label,y0:y,y1:top,poly:footprint,name:f.name},()=>{
      directory(16.4,4.45,y);
      sign('계단 ↑',33.7,23.4,y+2.4,1.6,.5,'W',{bg:'#286c50',fg:'#fff'});
      for(const v of [5.6,17.8,30.7])for(const u of [7,17,U,30,40]){
        if(u>34&&v>24)continue;
        box(u,v,top-.44,1.2,.28,.06,{tex:'emit',color:0xf5f5df},{solid:false});
      }
      for(const u of [13.9,32])for(const v of [6.8,19.3,32.1]){
        cyl(u,v,y,.34,1.5,wood,{solid:false});
      }
      if(fi===1){
        directory(9.15,4.4,0,'S',1.18);
        cases.length=0;
        const shade=caseFootprints(K,at);
        booths.forEach((b,i)=>booth(b,i,shade));
        displayRows(K,cases);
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
        sign('공주방 · 한복',3.5,31.9,2.7,4,.5,'N',{bg:'#e9e3d7'});
        box(3.5,34.1,0,3.5,.6,.9,wood);
        sign('상가관리실',30.9,37.5,2.3,3,.5,'N',{bg:'#eeede2'});
        // No stale numeric gold quote is presented as a current market price.
        sign('강남귀금속타운',U,6.6,3.2,5,.65,'N',{fg:'#755d2c'});
        for(const [u,v] of [[22.2,12],[24.1,24],[8,18],[30,30]]){const p=P(u,v);K.person(p[0],0,p[1],{rotY:R,shirt:0x6a756e,pants:0x353942});}
      }else if(fi>=3&&fi<=6){
        const artificial=fi>=5;
        let n=0;
        for(const [u,v] of flowerBays){
          const ww=6.5,dd=4.6;
          // Display plinth: drawn only, with a 1.1 m collision edge, so nobody steps up among the pots.
          box(u,v,y,ww,dd,.28,0x6e7569,{solid:false});
          K.phys.addPolyWalls(rect(u-ww/2,v-dd/2,u+ww/2,v+dd/2),y,y+1.1,.02,'lebon');
          box(u,v+1.8,y+.28,ww,.7,.65,0xb4b9a7);
          sign(flowerName(f.label,n),u,v-2.35,y+2.8,ww-.3,.5,'N',{bg:fi===5&&n===0?'#224b9a':artificial?'#e3dacb':'#e8eadd',fg:fi===5&&n===0?'#fff':'#24533b'});
          box(u,v,y+3.4,ww,dd,.1,{tex:'ceiling',color:0xe0dccb},{solid:false});
          for(const du of [-1.8,1.8])box(u+du,v,y+3.28,.08,2.6,.07,{tex:'emit',color:0xf5f0d7},{solid:false});
          const colors=[0xefdfce,0xe9a2b2,0xc36b94,0xeccb4c,0xc7b3d5,0xf2ebe0];
          box(u-.33,v-1.63,y+.28,2.15,.63,.42,wood,{solid:false});
          for(let a=0;a<6;a++)for(let b=0;b<3;b++){
            if(b===0 && (a===2 || a===3)) continue;
            flower(u-2.6+a*1.03,v-1.4+b*1.2,y+.28+(b===2?.65:0),colors[(a+b+n)%colors.length],artificial);
          }
          if(artificial)for(let j=0;j<5;j++){
            cyl(u-2+j,v+1.8,y+1,.18,.55,0xddded4,{seg:8});
            ring(u-2+j,v+1.8,y+1.56,.18,0xc5a979);
          }
          n++;
        }
        sign(['강남꽃도매상가',f.name.split(' · ').slice(1).join(' · ')],U,7,y+2.9,6,.85,'N',{bg:'#286c4d',fg:'#fff'});
        if(fi===3||fi===4)sign(['생화시장 주차 안내','영수증 지참 · 주차 확인'],18,4.6,y+2.1,3,.75,'S',{bg:'#f1eee2',fg:'#2b4d3c'});
        // Ribbon spools / basket stock on the artificial-flower levels.
        if(artificial)for(let k=0;k<8;k++){
          const u=2+k*1.6;box(u,37,y+.3,1.25,.65,1.6,wood);
          for(let j=0;j<3;j++)cyl(u,37,y+.5+j*.45,.28,.24,[0xaca3c8,0xe2b7c3,0xc6b17d][j],{seg:8});
        }
        if(fi===6){
          for(const v of [9,13]){
            for(const u of [1.2,6.6])box(u,v,y,.06,.55,2.5,0x303634);
            for(const h of [.35,1.1,1.85]){
              box(3.9,v,y+h,5.6,.65,.07,0x303634);
              for(let j=0;j<8;j++)cyl(1.5+j*.68,v,y+h+.07,.19,.5+(j%3)*.12,'glass',{seg:8,solid:false});
            }
          }
        }
      }else if(fi===2){
        sign('헬릭스동물메디컬센터',17,8.6,y+2.8,11,.75,'N',{fg:'#2b7287'});
        box(16,10.4,y,7,1.15,1.05,{color:0xe0e8e7,gloss:.3});
        sign('접수 · 안내',16,9.8,y+.7,3,.35,'N',{fg:'#287081'});
        for(const u of [4,8,12,16])box(u,14,y+.4,2.5,.8,.48,0x8baba8);
        for(const [v,name] of [[13,'진료실'],[25,'처치실']]){
          sign(name,26.85,v,y+2.3,2,.5,'W',{bg:'#e6eeeb',fg:'#256e7d'});
          const desk=v===25?30.5:35;
          box(desk,v,y+.75,3.3,1.1,.22,metal);box(desk,v,y,2.4,.6,.75,white);
          for(const u of v===25?[31]:[31,40])box(u,v+3,y,1.7,.7,1.8,0xc6d1d0);
        }
        sign('24시 동물응급센터',21,20,y+2.7,7,.65,'N',{bg:'#b83251',fg:'#fff'});
      }else if(fi===0){
        sign(['토다이 반포점','영업 종료'],17,11.8,y+2.5,9,1.3,'N',{bg:'#333d42',fg:'#cececa'});
        for(let v=0;v<18;v++)box(17,11.75,y+.1+v*.18,12,.07,.07,0x626b6b,{solid:false});
        sign('기전실',31.5,34,y+2.2,2.5,.5,'W',{bg:'#dcddd6'});
      }else{
        const names=fi===7?['서초피브로한의원','하선정요리학원','(주)항진 T&D']:['사무실','사무실','사무실'];
        [7,23,38].forEach((u,j)=>{
          sign(names[j],u,11,y+2.5,6,.55,'N',{bg:'#e9e5d9'});
          if(u<34)for(const v of [15,24]){box(u,v,y+.72,3.5,1.4,.1,wood);box(u,v,y,2.2,.8,.72,0xc4c6bf);}
        });
      }
    });
  }
  // Eleven useful arrivals, all on real registered floors, never inside furnishings.
  for(const f of floors){const [x,z]=P(U,f.label==='1F'?7:f.label==='B1'?8:17.8);K.spawn({name:`르본시티 ${f.label} · ${f.name}`,x,z,y:f.y,yaw:R+PI,group:'르본시티'});}
  for(const [name,u,v,yaw] of [['강남귀금속타운 정문',U,-5,R+PI],['강남귀금속타운 후문',W+1.5,17.8,R+PI/2]]){
    const [x,z]=P(u,v);K.spawn({name,x,z,y:0,yaw,group:'르본시티'});
  }
}

function buildRoofDisplay(K) {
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
  K.box({x,z,y:39,w:11.6,h:7,d:.45,rotY:rot,mat:0x282b2a,solid:false});
  const P=(s,y)=>[x+u[0]*s+n[0]*.24,y,z+u[1]*s+n[1]*.24];
  K.quad('lebon-roof-led',[P(-5.5,39.25),P(5.5,39.25),P(5.5,45.75),P(-5.5,45.75)],[n[0],0,n[1]]);
  for(const s of [-3.7,3.7])K.box({x:x+u[0]*s,z:z+u[1]*s,y:38,w:.26,h:1.1,d:.4,rotY:rot,mat:0x55534b,solid:false});
}
