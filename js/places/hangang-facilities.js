import { relief } from '../banpo_relief.js';
import { waterHeight } from '../banpo_dem.js';
import { C, PATHS, ISLETS, PIERS, LAWNS, SEORAE_PATHS } from './hangang-kit.js';
export function buildSeorae(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  // 서래섬: real long island outline and winding OSM paths, connected at both ends.
  const sr=area(25979109).poly,srPaths=[];
  K.slab(sr,.015,{mat:{tex:'grass',color:0xc3c69e},thick:.35,ceil:false});
  for(const id of [...SEORAE_PATHS,414267188]) {
    const r=K.osm.roads.find(r=>r.id===id);
    for(let i=1;i<r.pts.length;i++){
      const a=r.pts[i-1],b=r.pts[i];strip(a,b,r.bridge?4.3:2.7,.07,r.bridge?'wood':{tex:'sidewalk',color:0xc1b091});srPaths.push([a,b]);
      if(r.bridge){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*2.15,nz=(b[0]-a[0])/L*2.15;for(const s of [-1,1])rail([a[0]+nx*s,a[1]+nz*s],[b[0]+nx*s,b[1]+nz*s],.07);}
    }
  }
  const srShelters=[617417304,617417306].map(id=>building(id).poly);
  // Park lamps along the island paths, one every 26 m of path, .55 m outside the paving edge.
  for(const id of SEORAE_PATHS) {
    const r=K.osm.roads.find(r=>r.id===id);if(r.bridge)continue;
    for(let i=1,run=13;i<r.pts.length;i++) {
      const a=r.pts[i-1],b=r.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(;run<L;run+=26) {
        const x=a[0]+(b[0]-a[0])*run/L-(b[1]-a[1])/L*1.9,z=a[1]+(b[1]-a[1])*run/L+(b[0]-a[0])/L*1.9;
        if(inside([x,z],sr,1)&&!srPaths.some(([p,q])=>distSeg(x,z,p,q)<1.8)&&!srShelters.some(q=>K.pointInPoly(x,z,q)||q.some((p,j)=>distSeg(x,z,p,q[(j+1)%q.length])<1)))lamp(x,z);
      }
      run-=L;
    }
  }
  for(let n=0,g=0;n<85&&g<2500;g++) {
    const x=-1605+rnd()*540,z=-495+rnd()*295;
    if(!inside([x,z],sr,4)||srPaths.some(([a,b])=>distSeg(x,z,a,b)<3))continue;
    // no tree through a shelter: skip the drawing only, so every other tree keeps its place and kind
    if(srShelters.some(q=>K.pointInPoly(x,z,q)||q.some((p,i)=>distSeg(x,z,p,q[(i+1)%q.length])<2.5))){rnd();n++;continue;}
    K.tree(x,z,{h:3.8+rnd()*3.8,kind:['zelkova','cherry','plane','zelkova','maple','ginkgo'][n%6]});n++;
  }
  for(const [x,z] of [[-1500,-273],[-1415,-311],[-1224,-407],[-1144,-432]])bench(x,z);
  // The two mapped buildings on the island are rest shelters (amenity=shelter): open pavilions, not blocks.
  for(const id of [617417304,617417306]) {
    const q=building(id).poly,cx=(q[0][0]+q[2][0])/2,cz=(q[0][1]+q[2][1])/2;
    const W=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),D=Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]),rot=Math.atan2(q[2][0]-q[1][0],q[2][1]-q[1][1]);
    K.hpoly({tex:'sidewalk',color:0xc1b091},q,.06);
    for(const [i,j,t] of [[0,3,0],[0,3,.5],[0,3,1],[1,2,0],[1,2,.5],[1,2,1]])K.cyl({x:q[i][0]+(q[j][0]-q[i][0])*t,y:.06,z:q[i][1]+(q[j][1]-q[i][1])*t,r:.08,h:2.5,seg:8,mat:dark,solid:false});
    box(cx,2.56,cz,W+.9,.14,D+.9,0x8d7a5f,false,rot);
    box(cx,.06,cz,1.7,.42,D-3,'wood',false,rot);
  }
  H.signPost('서래섬',-1130,2.2,-409,5,1);
  // Natural island edge: reed beds in the shallows and sedge on the rim (planting scheme, not surveyed).
  {
    const ns=K.orient(sr);let k=0;
    sr.forEach((a,i)=>{
      const b=sr[(i+1)%sr.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=ns[i];
      for(let s=1;s<L;s+=2.6){
        const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L,patch=Math.sin(x*.05)+Math.sin(z*.08+2);k++;
        if(patch>.2&&!srPaths.some(([p,q])=>distSeg(x,z,p,q)<4)){F.reed(x+n[0]*(1+k%3*.6),-1.5,z+n[1]*(1+k%3*.6),2.1,k);if(k%2)F.reed(x+n[0]*2.6,-1.5,z+n[1]*2.6,1.8,k+7000);}
        else if(patch<-.6&&k%2)F.rock(x+n[0]*.9,-.75,z+n[1]*.9,.4,k);
        if(k%3===0&&inside([x-n[0]*1.2,z-n[1]*1.2],sr,.6)&&!srPaths.some(([p,q])=>distSeg(x-n[0]*1.2,z-n[1]*1.2,p,q)<2.2))F.sedge(x-n[0]*1.2,.02,z-n[1]*1.2,.75,k);
      }
    });
  }
  K.zone({name:'서래섬',floor:'산책로',sub:'한강 수변 · 나무그늘 쉼터',poly:sr,y0:0,y1:8,priority:3});
  // 서래나루 (OSM 847013234) stands on its own pier 848771872, which city.js decks at .25 with its two gangways.
  // Two glazed storeys set 1.5 m back from the deck edge; the plan inside is not known, so the volume is closed.
  {
    const P=building(847013234).poly,n=P.length;let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}
    const sg=A>0?1:-1,nrm=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/L*sg,(b[0]-a[0])/L*sg];};
    const off=d=>P.map((v,i)=>{const p=P[(i+n-1)%n],q=P[(i+1)%n],n1=nrm(p,v),n2=nrm(v,q),m=[n1[0]+n2[0],n1[1]+n2[1]],k=d/Math.max(.35,(m[0]*n1[0]+m[1]*n1[1]));return[v[0]+m[0]*k,v[1]+m[1]*k];});
    const inner=off(1.5),skin=off(1.44);
    K.prism(inner,.25,7.6,{mat:0x6f929b,top:false}); // tinted glazing seen as a solid volume; the plan inside is unknown
    K.prism(skin,.7,7.6,{mat:{tex:'glass',color:0xb9d6de},top:false,bottom:false,solid:false});
    // Window division: slim dark mullions about every 1.6 m on each glazed face.
    for(let i=0;i<n;i++){const a=skin[i],b=skin[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),c=Math.max(1,Math.round(L/1.6));
      for(let j=1;j<c;j++){const t=j/c;box(a[0]+(b[0]-a[0])*t,.7,a[1]+(b[1]-a[1])*t,.08,6.9,.1,0x3a4a50,false,r);}}
    // A closed glazed door with frame and canopy faces each gangway landing (847013236 north, 847013235 east); no way in.
    for(const L of[[-1034.5,-496.4],[-1010.6,-519.2]]){let best=null;
      for(let i=0;i<n;i++){const a=inner[i],b=inner[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<2.6)continue;
        const t=Math.min(l-1.2,Math.max(1.2,((L[0]-a[0])*dx+(L[1]-a[1])*dz)/l)),x=a[0]+dx/l*t,z=a[1]+dz/l*t,d=Math.hypot(L[0]-x,L[1]-z);
        if(!best||d<best.d)best={d,x,z,r:Math.atan2(-dz,dx),o:nrm(b,a)};} // nrm(a,b) points into the volume here
      const {x,z,r,o}=best,X=x+o[0]*.08,Z=z+o[1]*.08;
      box(X,.25,Z,2.1,2.65,.14,0x2b3337,false,r);
      box(X+o[0]*.04,.3,Z+o[1]*.04,1.8,2.5,.08,{tex:'glass',color:0x9fc0c8},false,r);
      box(X+o[0]*.1,1.1,Z+o[1]*.1,.04,.5,.04,0xc9ccce,false,r);
      box(x+o[0]*.6,2.95,z+o[1]*.6,2.8,.12,1.2,0xe8e4da,false,r);}
    for(const y of[.25,3.9])K.prism(off(1.4),y,y+.45,{mat:0xe8e4da,top:false,solid:false});
    K.slab(P.map(v=>[v[0],v[1]]),7.6,{mat:0xd9d4c8,thick:.4});
    {const a=inner[2],b=inner[3],o=nrm(a,b),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);sign('서래나루',(a[0]+b[0])/2-o[0]*.12,5.6,(a[1]+b[1])/2-o[1]*.12,6,1,r,'#2d4a52');} // face toward the bank gangways
  }
}

export function buildTunnel(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  // OSM 반포나들목 EAST of Banpo Bridge, NOT the new west-side 세빛섬나들목.
  // Seoul 2014026 distinguishes the two; the audit's rename and 8×3×85m
  // dimensions refer to the west tunnel and must not overwrite this geometry.
  // The article's circular green lookout belongs to 암사초록길, not this park.
  // Retain the mapped axis, extend the bank ramp 28m along
  // its approach cycleway so it emerges beyond all three at-grade road ribbons.
  // Portal elevation/length is inferred; the old bank marker remains underground.
  const ta=[-213.15,-657.14],tb=[-297.9343132274,-791.0994577995],tl=Math.hypot(tb[0]-ta[0],tb[1]-ta[1]),tx=(tb[0]-ta[0])/tl,tz=(tb[1]-ta[1])/tl,tnx=-tz,tnz=tx;
  const tp=(s,off=0)=>[ta[0]+tx*s+tnx*off,ta[1]+tz*s+tnz*off],tr=Math.atan2(tx,tz);
  const tunnelPoly=[tp(-2,-3.3),tp(tl+2,-3.3),tp(tl+2,3.3),tp(-2,3.3)];
  K.groundHole(tunnelPoly);
  // Finishes of the underpass (2026-12-26): glazed wall tile with a blue band and dark skirting, granite floor with
  // a tactile centre line and drain channels, white soffit with two continuous light lines, handrails, hung
  // direction signs, wall maps, emergency bells and a flood-gate frame at the park mouth. Finishes are estimates.
  const TILE='hg_wall_tile',P3=(s,off,y)=>{const q=tp(s,off);return[q[0],y,q[1]];},c0=22,c1=tl-22;
  strip(tp(-3),tp(0),5.6,0,'sidewalk');strip(tp(tl),tp(tl+3),5.6,0,'sidewalk');
  strip(tp(0),tp(c0),5.6,0,'hg_course',-4.2,true);strip(tp(c0),tp(c1),5.6,-4.2,'hg_granite');strip(tp(c1),tp(tl),5.6,-4.2,'hg_course',0,true);
  for(const side of [-1,1]) {
    K.wall(...tp(0,side*3),...tp(tl,side*3),-4.5,.15,{mat:TILE,thick:.25});
    K.wall(...tp(c0,side*2.86),...tp(c1,side*2.86),-3.3,-2.7,{mat:{tex:TILE,color:0x5fa3b4},thick:.035,solid:false});
    K.wall(...tp(c0,side*2.86),...tp(c1,side*2.86),-2.7,-2.64,{mat:0xd7b951,thick:.04,solid:false});
    K.wall(...tp(c0,side*2.86),...tp(c1,side*2.86),-4.2,-3.9,{mat:0x3f4a4c,thick:.04,solid:false});
    strip(tp(c0,side*2.62),tp(c1,side*2.62),.16,-4.178,0x2c3236);
    // handrail on brackets, carried up both ramps
    for(const [s0,s1,y0,y1] of[[1,c0,.95,-3.3],[c0,c1,-3.3,-3.3],[c1,tl-1,-3.3,.95]]){
      F.rod(P3(s0,side*2.74,y0),P3(s1,side*2.74,y1),.022,C.galv,6);
      for(let s=s0+1;s<s1;s+=2.4){const y=y0+(y1-y0)*(s-s0)/(s1-s0);F.rod(P3(s,side*2.86,y-.06),P3(s,side*2.74,y),.012,C.galv,4);}
    }
    rail(tp(0,side*3.22),tp(21,side*3.22),.17);
    rail(tp(tl-21,side*3.22),tp(tl,side*3.22),.17);
    // light lines in the soffit, in 3 m lengths
    for(let s=c0+1.2;s<c1-3;s+=3.4){const q=tp(s+1.5,side*1.55);box(q[0],-.72,q[1],.2,.05,3.1,0xd9dde0,false,tr);box(q[0],-.735,q[1],.13,.02,3,{tex:'emit',color:0xfff1cc},false,tr);}
  }
  const roof=[tp(c0,-3.3),tp(c1,-3.3),tp(c1,3.3),tp(c0,3.3)];
  K.slab(roof,-.35,{mat:'asphalt',under:'hg_soffit',thick:.32,walk:false});
  // walking band and a band for pushed bicycles, tactile centre strip
  strip(tp(c0,-1.4),tp(c1,-1.4),2.3,-4.185,{tex:'hg_block',color:0xe6e2d8});
  strip(tp(0),tp(c0),.24,.018,0xd7b951,-4.182);
  strip(tp(c0),tp(c1),.24,-4.17,0xd7b951);
  strip(tp(c1),tp(tl),.24,-4.182,0xd7b951,.018);
  K.texture('hangang-tunnel-waves',512,256,(g,w,h)=>{
    g.fillStyle='#dce7df';g.fillRect(0,0,w,h);
    for(let j=0;j<6;j++){g.strokeStyle=['#7aabae','#a1bcb5','#547f94'][j%3];g.lineWidth=6;g.beginPath();for(let x=0;x<=w;x+=8){const y=h*.45+j*15+Math.sin(x/80+j*.6)*22;x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
  },[5.5,1.6]);
  for(let s=28;s<c1;s+=9)for(const side of [-1,1]){const q=tp(s,side*2.84);box(q[0],-4.2,q[1],.14,3.53,.3,{tex:TILE,color:0xbfd3d6},false,tr);}
  let bay=0;
  for(let s=35;s<tl-28;s+=23,bay++) {
    for(const side of [-1,1]) {
      const a=tp(s-2.75,side*2.81),b=tp(s+2.75,side*2.81);
      K.quad('hangang-tunnel-waves',[[a[0],-2.55,a[1]],[b[0],-2.55,b[1]],[b[0],-1.05,b[1]],[a[0],-1.05,a[1]]],[-side*tnx,0,-side*tnz]);
      for(const [u,v,y0,y1] of[[-2.8,2.8,-2.6,-2.55],[-2.8,2.8,-1.05,-1],[-2.8,-2.75,-2.6,-1],[2.75,2.8,-2.6,-1]]){const e=tp(s+u,side*2.8),f=tp(s+v,side*2.8);K.quad(0x3f4a4c,[[e[0],y0,e[1]],[f[0],y0,f[1]],[f[0],y1,f[1]],[e[0],y1,e[1]]],[-side*tnx,0,-side*tnz]);}
    }
    // direction sign hung from the soffit, both faces
    const p=tp(s+6);
    box(p[0],-1.86,p[1],3.72,.72,.05,0x23292c,false,tr);
    for(const o of[-1.6,1.6])F.rod(P3(s+6,o,-1.14),P3(s+6,o,-.67),.012,C.galv,4);
    K.sign('반포한강공원 ↑',{x:p[0],y:-1.5,z:p[1],w:3.6,h:.65,rotY:tr+Math.PI,bg:'#174b5d',fg:'#ffffff',offset:.04});
    K.sign('고속터미널역 ↑',{x:p[0],y:-1.5,z:p[1],w:3.6,h:.65,rotY:tr,bg:'#174b5d',fg:'#ffffff',offset:.04});
    const q=tp(s,1.35);K.floorText('↑ 한강공원',{x:q[0],y:-4.16,z:q[1],w:1.7,h:1.3,rotY:tr+Math.PI,fg:'#285665'});
    const w=tp(s+11,-1.4);K.floorText('자전거는 끌고 가세요',{x:w[0],y:-4.16,z:w[1],w:2,h:.7,rotY:tr+Math.PI/2,fg:'#8a5a2a'});
    // emergency bell and a camera on alternate bays
    const side=bay%2?1:-1,e=tp(s+13,side*2.8),face=Math.atan2(-side*tnx,-side*tnz);
    box(e[0],-3.1,e[1],.3,.4,.12,0xc23b2e,false,tr);K.sign('비상벨',{x:e[0]-side*tnx*.07,y:-2.55,z:e[1]-side*tnz*.07,w:.5,h:.16,rotY:face,bg:'#c23b2e',fg:'#ffffff'});
    const cam=tp(s+15,-side*2.3);box(cam[0],-.82,cam[1],.12,.12,.12,0xe9ebe7);K.dome({x:cam[0],y:-.98,z:cam[1],rx:.09,ry:-.09,rz:.09,mat:0x1c1d1e,seg:10,rings:3});
  }
  for(const [s,face,park] of [[c0,tr+Math.PI,false],[c1,tr,true]]) {
    // Granite-faced shoulders and a deep lintel frame the mouth.
    for(const side of [-1,1]){const p=tp(s,side*3.08);box(p[0],-4.4,p[1],.52,4.7,1.2,{tex:'hg_granite_large',color:0xe6e2da},true,tr);}
    const p=tp(s);box(p[0],-.73,p[1],6.7,.95,1.2,{tex:'hg_granite_large',color:0xe6e2da},true,tr);
    const q=tp(s+(s===c0?-.7:.7));
    K.sign(['반포나들목',s===c0?'반포한강공원 · 세빛섬':'고속터미널역 방면'],{x:q[0],y:-1.35,z:q[1],w:5.2,h:.75,rotY:face,bg:'#244e58',fg:'#ffffff'});
    const lp=tp(s+(s===c0?-1:1));box(lp[0],-.83,lp[1],4.7,.08,.2,{tex:'emit',color:0xffe8b2},false,tr);
    // wall map inside each mouth
    const inn=s===c0?3.2:-3.2,m=tp(s+inn,2.82);
    box(m[0],-3.25,m[1],.06,1.3,1.9,0x23292c,false,tr);K.sign(['반포한강공원 안내도','현 위치 · 반포나들목','달빛광장 350m · 세빛섬 600m'],{x:m[0]-tnx*.04,y:-2.6,z:m[1]-tnz*.04,w:1.8,h:1.2,rotY:Math.atan2(-tnx,-tnz),bg:'#f3f1e8',fg:'#23323a'});
    if(park){
      // flood gate (육갑문) frame with its guide posts and hazard stripes; the leaf is stored open
      const g=s+1.6;
      for(const side of[-1,1]){const a=tp(g,side*2.78);box(a[0],-4.2,a[1],.16,3.5,.3,0x6b7a80,false,tr);for(let k=0;k<5;k++)box(a[0],-4.2+k*.7,a[1],.17,.35,.31,k%2?0x2c3236:0xe0b020,false,tr);}
      const h=tp(g);box(h[0],-.95,h[1],5.8,.26,.3,0x6b7a80,false,tr);
      const n=tp(g+.4,-2.3);K.sign(['육갑문','홍수 시 폐쇄'],{x:n[0],y:-1.2,z:n[1],w:1.2,h:.4,rotY:tr,bg:'#e0b020',fg:'#23292c'});
    }
  }
  for(const [s,text,face] of [[-1,'반포나들목 · 반포한강공원',tr+Math.PI],[tl+1,'반포나들목 · 고속터미널역',tr]]) {
    const p=tp(s,3.7);
    for(const o of[-2.6,2.6])box(p[0]+Math.cos(face)*o,0,p[1]-Math.sin(face)*o,.12,3.05,.12,dark);
    box(p[0],2.15,p[1],5.6,.92,.05,0x23292c,false,face);
    K.sign(text,{x:p[0],y:2.6,z:p[1],w:5.5,h:.85,rotY:face,bg:'#244e58',fg:'#ffffff',twoSided:true,offset:.03});
  }
  K.zone({name:'반포나들목',floor:'지하통로',sub:'올림픽대로 하부 · 반포한강공원 연결',poly:tunnelPoly,y0:-4.4,y1:0,priority:8});
  strip(tp(tl+3),[-305.53,-799.57],5,0,'sidewalk');
  const way=tp(tl+4,7.5);
  H.signPost(['고속터미널역 8-1번 출구','세빛섬 · 달빛광장 ←'],way[0],2.2,way[1],5,1.1,tr);
}

export function buildStore(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  // CU follows its rotated two-storey OSM footprint. A solid fascia encloses the
  // shop front; the stair is behind an internal wall, with both landings clear.
  const up=building(320797969).poly,uf=[(up[2][0]+up[3][0])/2,(up[2][1]+up[3][1])/2];
  const ul=Math.hypot(up[3][0]-up[2][0],up[3][1]-up[2][1]),ux=(up[3][0]-up[2][0])/ul,uz=(up[3][1]-up[2][1])/ul,ur=Math.atan2(-uz,ux);
  const cup=(a,b)=>[uf[0]+ux*a+uz*b,uf[1]+uz*a-ux*b];
  const cur=(a,b,c,d)=>[cup(a,b),cup(c,b),cup(c,d),cup(a,d)];
  const cub=(a,y,b,w,h,d,mat,solid=false)=>{const p=cup(a,b);box(p[0],y,p[1],w,h,d,mat,solid,ur);};
  const csign=(text,a,y,b,w,h,bg='#63398a',fg='#ffffff')=>{const p=cup(a,b);sign(text,p[0],y,p[1],w,h,ur,bg,fg);};
  const stairHole=cur(-3.65,2.65,-.95,15.4);
  K.slab(up,0,{mat:'tile'});K.slab(up,3.4,{mat:'hg_oak',under:'hg_soffit',holes:[stairHole]});
  K.stairs(...cup(-2.3,3),...cup(-2.3,15),{w:2.4,ya:0,yb:3.4,mat:'concrete'});
  K.slab(cur(-3.65,15,-.85,17.3),3.4,{mat:'wood',thick:.18});
  K.wall(...cup(-.8,3),...cup(-.8,14.8),0,3.2,{mat:0xd7dbce,thick:.16});
  rail(cup(-.95,2.65),cup(-.95,14.85),3.4,true);
  rail(cup(-3.65,2.65),cup(-.95,2.65),3.4,true);
  csign('2층 휴게공간 ↑',-2.3,2.2,2.7,2.4,.45,'#f2f0e5','#476244');
  // Opaque rear/side panels, glazed front and clear 2.3m entrance on the south face.
  K.polyWalls(up,0,3.4,{mat:0xe7e6dc,thick:.16,openings:[{edge:2,at:ul*.5+1.15,w:2.3,y0:0,y1:2.7},{edge:2,at:1.7,w:2.7,y0:.65,y1:2.7}]});
  K.wall(...cup(-ul/2+.35,0),...cup(-ul/2+3.05,0),.65,2.7,{mat:'glass',thick:.035});
  K.polyWalls(up,3.4,6.8,{mat:'glass',thick:.035});
  K.slab(up,6.8,{mat:'metal',under:'hg_soffit'});
  {const q=cup(-4.2,-2.4),r=cup(4.6,-2.6);F.bench(q[0],q[1],ur);F.bins(r[0],r[1],ur);}
  for(const a of [-ul/2+.12,ul/2-.12]){cub(a,0,10,.18,6.8,20,0x87928c);}
  cub(0,2.72,-.12,ul+.25,.68,.3,0x63398a);
  cub(0,2.66,-.31,ul+.25,.075,.04,0xb5d66f);
  cub(0,3.35,0,ul+.6,.16,1.25,0xd7dcd3);
  csign('CU',-2.3,3.02,-.31,2.6,.54,'#63398a','#b8db79');
  csign('반포한강공원',1.7,3.02,-.31,3.5,.48);
  csign('편의점 · 음료 · 간식',-2.5,1.25,-.23,2.2,.5,'#f3f3e9','#405c43');
  // Door jambs preserve the opening; no transparent collision plane spans it.
  for(const a of [0,2.3])cub(a,0,-.03,.08,2.7,.12,0x718b7d);
  const ce=cup(2.3,17.2);
  lift({name:'CU 승강기',x:ce[0],z:ce[1],w:1.7,d:1.7,floors:[{label:'1층',y:0,name:'편의점'},{label:'2층',y:3.4,name:'휴게공간'}]});
  cub(2.7,0,3.2,1.6,.95,.7,0xc9c9b6,true);cub(2.7,.95,3.2,1.7,.06,.8,0xf0ede0);cub(2.9,1.01,3.25,.35,.32,.2,dark);
  csign('계산대',2.6,2.1,3.3,1.6,.4,'#f0f1e5','#476443');
  for(const b of [7,11]) {
    cub(.8,0,b,2.5,1.55,.52,0xe0dfd0,true);
    for(let j=0;j<4;j++){
      cub(.8,.16+j*.36,b-.1,2.58,.045,.62,0x81968e);
      for(let i=0;i<7;i++)cub(-.26+i*.34,.2+j*.36,b-.22,.22,.25,.2,[0xcaba6e,0x85a9ac,0xb77568,0xb5c88e][(i+j)%4]);
    }
  }
  for(const b of [7,10,13]){
    cub(3.65,0,b,.65,2.25,2.3,0xa8b9ad,true);cub(3.28,.18,b,.04,1.9,2.12,{tex:'glass',color:0xa8d6cc});
    for(let j=0;j<4;j++)for(let i=0;i<6;i++)cub(3.25,.3+j*.43,b-.85+i*.32,.11,.25,.17,[0x90b9a2,0xd8c26f,0x87adc8][i%3]);
  }
  csign('음료 · 냉장',3.0,2.65,11,2.2,.4,'#f0f1e5','#476443');
  cub(3.35,3.4,8,.65,.88,9,0x9d855f,true);
  for(const b of [4.8,7.2,9.6,12]){const p=cup(2.45,b);chair(p[0],3.4,p[1],ur-Math.PI/2,0x819f8c);}
  for(const b of [5,10]){const p=cup(.8,b);table(p[0],3.4,p[1]);}
  csign('2층 휴게공간',0,5.7,18.5,4,.65,'#f0f1e5','#476443');
  for(const y of [3.08,6.48])for(const b of [3,7,11,16])cub(.7,y,b,1.6,.04,.45,{tex:'emit',color:0xfff2d4});
  for(let i=0;i<2;i++)K.zone({name:'CU 반포한강공원',floor:(i+1)+'층',sub:i?'휴게공간':'편의점 · 음료 · 간식',poly:up,y0:i*3.4,y1:(i+1)*3.4,priority:5});
  // Park pavilions on their OSM footprints: public toilets and the bicycle rental office.
  // Rendered walls with a dark plinth, an overhanging flat roof and a door canopy (finishes estimated).
  for(const [id,label] of [[560449164,'화장실'],[1067146733,'자전거 대여']]) {
    const p=building(id).poly,b=K.polyBBox(p),cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2;
    K.slab(p,0,{mat:'tile'});
    K.polyWalls(p,0,3,{mat:0xe2ded3,inner:0xeeeae0,openings:[{x:cx,z:b[3],w:1.6,y0:0,y1:2.5}]});
    K.slab(p.map(q=>[cx+(q[0]-cx)*1.14,cz+(q[1]-cz)*1.14]),3,{mat:'metal',under:'hg_soffit_wood',thick:.22});
    p.forEach((a,k)=>{const q=p[(k+1)%p.length];K.wall(a[0],a[1],q[0],q[1],0,.45,{thick:.26,mat:0x55595a,solid:false});});
    box(cx,2.55,b[3]+.7,3.2,.1,1.4,0x3b4449);for(const s of[-1.45,1.45])K.cyl({x:cx+s,y:0,z:b[3]+1.3,r:.04,h:2.55,mat:0x3b4449,seg:8,solid:false});
    sign(label,cx,2.82,b[3]+1.42,2.9,.42,0,'#1f4a5a');
    if(id===560449164){
      K.wall(cx,cz,cx,b[1],0,2.6,{mat:0xd0d7ce});for(const x of [cx-1,cx+1])box(x,.7,cz,.6,.15,.4,0xe6ece5);
      sign('남자',cx-1.6,1.9,b[3]+.13,.7,.32,0,'#2a5f9a');sign('여자',cx+1.6,1.9,b[3]+.13,.7,.32,0,'#b0486a');
      F.bins(cx+3.4,b[3]+1.2,0);
    } else {
      for(let k=0;k<7;k++)F.bike(b[0]-1.4-k*.0,.0,b[3]+1.2+k*.62,.25,[0xe8c84a,0x5aa0d8,0xd86a5a][k%3],.03);
      F.board(cx+3.6,b[3]+1.6,0,['자전거 대여','1인용 · 2인용 · 어린이용','반납은 대여한 곳으로'],{w:2,h:1.1,bg:'#f3f1e8',fg:'#23323a'});
    }
  }
}

export function buildParking(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  const {park}=H;
  // Park car parks with actual polygon limits, marked stalls and static parked cars.
  for(const id of [320797972,320797230]) {
    const p=area(id).poly,b=K.polyBBox(p);K.hpoly({tex:'parking',color:0xaaaaa3},p,.08);
    // column lamps in the aisles between the stall rows
    for(let z=b[1]+11;z<b[3]-4;z+=24)for(let x=b[0]+12;x<b[2]-6;x+=38)if(inside([x,z],p,3))F.lamp(x,z,{y:.08,h:7.2,strength:.4,col:C.galv});
    for(let z=b[1]+5;z<b[3]-4;z+=12)for(let x=b[0]+4;x<b[2]-4;x+=3) {
      if(!inside([x,z],p,3))continue;
      box(x-1.35,.087,z,.08,.005,5,0xe7e6da);
      const car=rnd()<.6; // keep the draw; leave the stall empty where an OSM tree stands in it
      if(car&&!K.osm.trees.some(t=>Math.abs(t[0]-x)<2.4&&Math.abs(t[1]-z)<3.6))K.vehicle({x,y:.08,z,kind:'car',rotY:0,solid:true});
    }
    H.signPost('반포한강공원 '+(id===320797972?'2':'1')+'주차장',(b[0]+b[2])/2,2.5,b[3],9,.9);
  }
}

export function buildBackdrop(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  // Far-bank silhouettes only, beyond the detailed OSM boundary (avoid duplicate city buildings).
  for(let i=0;i<22;i++) {
    const x=-1600+i*72,z=-2260-(i%4)*42,h=45+(i%7)*9;
    box(x,0,z,30,h,23,{tex:'apt',color:0xaab7bd});
    box(x,h,z,21,2,18,0x8c9ba7);
  }
  // HG-T2: the February views have layered blue-grey ridgelines, not a green
  // hemisphere. These distant, non-colliding profiles are an unsurveyed backdrop;
  // retain the existing Namsan tower and its 150m summit anchor.
  const distantRidges=[
    {z:-2860,front:-2640,color:0x9ba9b7,points:[[-1820,32],[-1620,58],[-1440,49],[-1250,103],[-1090,81],[-930,136],[-760,107],[-570,121],[-390,78],[-220,99],[-40,64],[190,73],[390,28]]},
    {z:-2550,front:-2350,color:0x8a98a8,points:[[-1580,18],[-1400,45],[-1260,39],[-1130,69],[-1010,87],[-900,104],[-790,138],[-700,150],[-610,135],[-490,103],[-350,92],[-220,59],[-80,67],[80,31],[220,12]]},
  ];
  for(const ridge of distantRidges)for(let i=1;i<ridge.points.length;i++){
    const a=ridge.points[i-1],b=ridge.points[i];
    K.quad(ridge.color,[[a[0],-5,ridge.front],[b[0],-5,ridge.front],[b[0],b[1],ridge.z],[a[0],a[1],ridge.z]],[0,1,1]);
    K.quad(ridge.color,[[a[0],a[1],ridge.z],[b[0],b[1],ridge.z],[b[0],-5,ridge.z-180],[a[0],-5,ridge.z-180]],[0,1,-1]);
  }
  K.cyl({x:-700,y:150,z:-2550,r:3,h:68,seg:12,mat:0xc4ccd0,solid:false});
  K.cyl({x:-700,y:206,z:-2550,r:12,h:10,seg:16,mat:0xc9d0d3,solid:false});
  K.cyl({x:-700,y:216,z:-2550,r:.65,h:27,seg:8,mat:0xd8dedf,solid:false});
}
