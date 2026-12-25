// 신잠원나들목 (square concrete bore beside the vehicle bore) and 잠원나들목 (silver arch, photo 01) under 올림픽대로,
// with the levee they pass through. Rebuilt 2026-12-26 (second round): tiled and panelled bore walls, ceiling
// lighting with conduit, drainage channels, handrails, floodgate gantries (육갑문) at the park portals, height-limit
// bar on the vehicle bore, name plates, battered slope paving on the park faces and a maintenance stair on each.
// Floors, walls, lids, the levee's collision seals and the expressway decks keep their earlier values.
// Research: portal positions and the two portal looks (HF_65 square concrete, photo 01 metal arch). The floodgate
// gantry, tile pattern, signs inside the bores, the slope batter and the stairs are estimates.
export function underpasses(K,J){
  const {C,rect,box,sign,slab,zone,spawn,frame,dist,mix,len,band,strip,elbow,paint,beam,rod,rail,bench,lamp,cone,cutouts,subtract,park,paths,reserved,lit,posts,LAWN,road,area,disc}=J;
  K.texture('jamwon_granite',256,256,(g,w,h)=>{g.fillStyle='#cac3b7';g.fillRect(0,0,w,h);const r=K.rand(1765);for(let i=0;i<6000;i++){g.fillStyle=i%2?'#f0ece52b':'#4b494223';g.fillRect(r()*w,r()*h,1,1);}g.strokeStyle='#a9a49b';g.lineWidth=1;g.strokeRect(0,0,w,h);},[1.2,.6]);
  K.texture('jamwon_setts',256,256,(g,w,h)=>{g.fillStyle='#8e8c86';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){g.fillStyle=['#93918a','#85857f','#a4a29b'][(i+j+12)%3];g.fillRect(i*36+(j%2)*18+2,j*32+2,32,28);}},[1.2,1.2]);
  for(const r of road(282194887))for(let i=1;i<2;i++)strip(r.pts[i-1],r.pts[i],7,.03,'asphalt');
  strip([396.27,-1245.58],[361,-1253.4],7,.03,'asphalt');
  strip([361,-1253.4],[350.65,-1253.39],3.5,.03,'jamwon_setts',.075);
  for(const r of road(703825832))for(let i=2;i<r.pts.length;i++)strip(r.pts[i-1],r.pts[i],7,.03,'asphalt');
  K.texture('jamwon_hex_revetment',512,512,(g,w,h)=>{
    g.fillStyle='#969b87';g.fillRect(0,0,w,h);
    for(let row=-1;row<10;row++)for(let col=-1;col<10;col++){
      const x=col*64+(row%2)*32,y=row*55;
      g.beginPath();for(let j=0;j<6;j++){const a=j*Math.PI/3;const xx=x+31*Math.cos(a),yy=y+31*Math.sin(a);j?g.lineTo(xx,yy):g.moveTo(xx,yy);}g.closePath();
      const grad=g.createLinearGradient(x-25,y-28,x+25,y+28);grad.addColorStop(0,'#c8c9b8');grad.addColorStop(.45,'#aeb19d');grad.addColorStop(1,'#767e71');g.fillStyle=grad;g.fill();g.strokeStyle='#6c7368';g.lineWidth=2;g.stroke();
    }
  },[3.2,3.2]);
  K.texture('jamwon_silver_panels',512,256,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,w,0);for(const [t,c]of[[0,'#7c898b'],[.22,'#b6c3c2'],[.4,'#e5e8dd'],[.6,'#a3b1af'],[.8,'#d2d9d0'],[1,'#7c898b']])gr.addColorStop(t,c);g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='#86918c';g.lineWidth=2;g.strokeRect(2,2,w-4,h-4);
  },[2.8,1.15]);
  // Slope paving of the levee's park faces: precast concrete blocks in a lattice with grass in the joints.
  K.texture('jamwon_slope_block',256,256,(g,w,h)=>{g.fillStyle='#5f7447';g.fillRect(0,0,w,h);const r=K.rand(521);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=172+Math.floor(r()*22);g.fillStyle=`rgb(${v},${v-2},${v-12})`;g.fillRect(i*64+5,j*64+5,54,54);g.fillStyle='#5f7447';g.fillRect(i*64+22,j*64+22,20,20);g.fillStyle='rgba(40,48,36,.25)';g.fillRect(i*64+5,j*64+54,54,5);}
    for(let i=0;i<500;i++){g.fillStyle=i%2?'#ffffff0f':'#1c241c14';g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}},[2,2]);
  // Bore wall finish: glazed tile dado with a blue band below painted concrete (one tile course per 15 cm).
  K.texture('jamwon_tunnel_tile',256,512,(g,w,h)=>{g.fillStyle='#d9d8cf';g.fillRect(0,0,w,h);const r=K.rand(96);
    for(let i=0;i<1200;i++){g.fillStyle=i%2?'#ffffff12':'#30383814';g.fillRect(r()*w,r()*h*.55,1+r()*3,1+r()*4);}
    const y0=h*.55;g.fillStyle='#ecebe2';g.fillRect(0,y0,w,h-y0);
    for(let y=y0;y<h;y+=22)for(let x=-32;x<w;x+=64){const v=226+Math.floor(r()*14);g.fillStyle=`rgb(${v},${v},${v-8})`;g.fillRect(x+((Math.round((y-y0)/22))%2)*32+1,y+1,62,20);}
    g.fillStyle='#2f6f9a';g.fillRect(0,y0,w,22);g.fillStyle='#8fb7cf';g.fillRect(0,y0+22,w,5);g.fillStyle='#4f5a58';g.fillRect(0,h-16,w,16);},[1.6,3.6]);
  K.texture('jamwon_grate',64,64,(g,w,h)=>{g.fillStyle='#2a2f2e';g.fillRect(0,0,w,h);g.fillStyle='#8d9592';for(let x=4;x<w;x+=12)g.fillRect(x,6,6,h-12);g.fillStyle='#6f7774';g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5);},[.3,.3]);
  K.texture('jamwon_hazard',64,64,(g,w,h)=>{g.fillStyle='#e9bf2a';g.fillRect(0,0,w,h);g.fillStyle='#22262a';for(let i=-64;i<128;i+=32){g.beginPath();g.moveTo(i,h);g.lineTo(i+16,h);g.lineTo(i+48,0);g.lineTo(i+32,0);g.fill();}},[.5,.5]);
  const TILE='jamwon_tunnel_tile',GATE=0x5f7884,GATE2=0x4b626d;
  let boreTop=3.5;const opt_top=()=>boreTop;
  const access=[[344.24,-1268.03,0],[334.76,-1275.72,0],[297.31,-1315.35,0],[283.79,-1330.92,0]];
  for(let i=1;i<access.length;i++){const a=access[i-1],b=access[i],p=band(a,b,3.4);cutouts.push(p);K.groundHole(p);strip(a,b,3.25,a[2],i===2?0xaca9a0:'concrete',b[2]);paths.push([a,b,5]);}
  for(const r of road(1497710475)){strip(r.pts[0],r.pts[1],2.5,.025,'jamwon_pavers');paths.push([r.pts[0],r.pts[1],2.5]);}
  tunnel(access[1],access[2],3.25,'신잠원나들목');
  // Shared fittings of a bore between two floor points: P(s,t,h) is the bore frame (s along, t to the left wall side).
  function fittings(P,L,w,opt={}){
    const yaw=opt.yaw,top=opt.top??3.5,lt=opt.left??(()=>-w/2),e=P(0,1,0),o=P(0,0,0),nv=[o[0]-e[0],0,o[2]-e[2]];
    // Drainage channel with a grating along the foot of the left wall and a kerb skirting on both.
    {const n=Math.ceil(L/6);for(let i=0;i<n;i++){const s0=L*i/n,s1=L*(i+1)/n;
      K.quad('jamwon_grate',[P(s0,lt(s0)+.06,.022),P(s1,lt(s1)+.06,.022),P(s1,lt(s1)+.3,.022),P(s0,lt(s0)+.3,.022)],[0,1,0],[[0,0],[(s1-s0)/.3,0],[(s1-s0)/.3,1],[0,1]]);
      K.quad(0x8f958f,[P(s0,w/2-.02,0),P(s1,w/2-.02,0),P(s1,w/2-.02,.14),P(s0,w/2-.02,.14)],nv);}}
    // Handrail on the right wall, brackets every 2 m.
    rod(P(.6,w/2-.09,.9),P(L-.6,w/2-.09,.9),.022,.022,0xcfd4d0,5);for(let s=.6;s<L;s+=2)rod(P(s,w/2-.09,.9),P(s,w/2-.01,.82),.012,.012,0x9aa29f,4);
    // Ceiling: cable tray on one side, conduit, and a linear fitting every 4.5 m.
    if(opt.tray!==false){const a=P(0,-w/2+.35,top-.12),b=P(L,-w/2+.35,top-.12);beam(a,b,.07,0x7d8785);rod(P(0,.3,top-.05),P(L,.3,top-.05),.018,.018,0x9aa29f,4);}
    for(let s=2;s<L;s+=4.5){const p=P(s,.3,top-.07);K.box({x:p[0],y:p[1]-.02,z:p[2],w:.16,h:.05,d:1.2,rotY:yaw,mat:0xd9dcd6,solid:false});K.box({x:p[0],y:p[1]-.04,z:p[2],w:.1,h:.02,d:1.1,rotY:yaw,mat:'emit',solid:false});}
  }
  // Signs and safety equipment along a bore, alternating walls. Text reads to people walking either way.
  function wayfinding(P,L,w,yaw,name,h=1.75){
    const R=(s,t,y,txt,ww,hh,bg,fg,face)=>{const p=P(s,t,y);K.sign(txt,{x:p[0],y:p[1],z:p[2],w:ww,h:hh,rotY:yaw+face,bg,fg});};
    const stops=[L*.22,L*.5,L*.78];
    stops.forEach((s,i)=>{
      R(s,w/2-.1,h,i===1?[name,'한강공원 ↔ 잠원동']:['자전거는 내려서','끌고 가세요'],1.5,.5,i===1?'#2f6f9a':'#f4d23c',i===1?'#ffffff':'#272a25',-Math.PI/2);
      // Emergency bell with a red lamp and a fire extinguisher box on the left wall.
      const b=P(s+1.2,-w/2+.12,1.25);K.box({x:b[0],y:b[1],z:b[2],w:.1,h:.32,d:.26,rotY:yaw,mat:0xd9d9d0,solid:false});const l=P(s+1.2,-w/2+.12,1.62);K.box({x:l[0],y:l[1],z:l[2],w:.09,h:.1,d:.1,rotY:yaw,mat:0xd4402f,solid:false});
      R(s+1.2,-w/2+.19,1.95,'비상벨',.34,.14,'#d4402f','#ffffff',Math.PI/2);
      const f=P(s-1.2,-w/2+.14,.25);K.box({x:f[0],y:f[1],z:f[2],w:.16,h:.7,d:.4,rotY:yaw,mat:0xc9382c,solid:false});R(s-1.2,-w/2+.23,1.08,'소화기',.36,.14,'#ffffff','#c9382c',Math.PI/2);
      // Dome camera under the ceiling.
      const c=P(s+3,0,opt_top(h)-.08);K.dome({x:c[0],y:c[1]-.12,z:c[2],rx:.1,ry:.1,rz:.1,mat:0x23282a,seg:8,rings:3,hemi:false});
    });
    R(L*.5+2.4,w/2-.1,h+.45,'방범 CCTV 작동 중',.9,.16,'#ffffff','#2b3a35',-Math.PI/2);
  }
  // Photo01 is a portal through a levee, not an open stairwell in the lawn.
  function tunnel(a,b,w,name,approach=false){
    // HF1iiczAe6M_65: the OSM Sinjamwon bore is rectangular concrete.
    // The silver arch in the older photo belongs to the other Jamwon access.
    if(name==='신잠원나들목'){concreteTunnel(a,b,w,approach);return;}
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,base=a[2]??-4,end=b[2]??base;
    const P=(s,t,h)=>[a[0]+ux*s+nx*t,base+(end-base)*s/L+h,a[1]+uz*s+nz*t],yaw=Math.atan2(-ux,-uz),silver={tex:'jamwon_silver_panels',gloss:.5};
    // Collision walls stand behind the wall finishes. Each straight run overlaps its neighbour by 0.3 m so the bends show no wedge of sky.
    for(const side of[-1,1]){const p=P(-.3,side*(w/2+.08),0),q=P(L+.3,side*(w/2+.08),0);K.wall(p[0],p[2],q[0],q[2],Math.min(base,end)-.1,Math.max(base,end)+2.6,{mat:{tex:'darkstone',color:0xb6afa0},thick:.12});}
    const segments=Math.ceil(L/3.2),R0=w/2,arc=(s0,s1,mat,r,y0=2.35)=>{for(let k=0;k<12;k++){const t=k*Math.PI/12,u=(k+1)*Math.PI/12,tm=(t+u)/2;
      K.quad(mat,[P(s0,Math.cos(t)*r,y0+Math.sin(t)*1.32*r/R0),P(s1,Math.cos(t)*r,y0+Math.sin(t)*1.32*r/R0),P(s1,Math.cos(u)*r,y0+Math.sin(u)*1.32*r/R0),P(s0,Math.cos(u)*r,y0+Math.sin(u)*1.32*r/R0)],[-nx*Math.cos(tm),-Math.sin(tm),-nz*Math.cos(tm)]);}};
    for(let i=0;i<segments;i++){
      const s0=i?L*i/segments:-.3,s1=i<segments-1?L*(i+1)/segments:L+.3;
      // Silver vault (photo 01), with a steel arch rib at every joint.
      arc(s0,s1,silver,R0);arc(s0-.04,s0+.08,0x7f8c8e,R0-.03);
      // Walls up to the springing: enamel panels in two courses with joints, a dark kick course at the foot.
      for(const side of[-1,1]){const t=side*(w/2-.05),nn=[-side*nx,0,-side*nz];
        K.quad(0x596663,[P(s0,t,0),P(s1,t,0),P(s1,t,.22),P(s0,t,.22)],nn);
        K.quad(side<0?{color:0xe7e6dc,gloss:.3}:silver,[P(s0+.02,t,.22),P(s1-.02,t,.22),P(s1-.02,t,1.3),P(s0+.02,t,1.3)],nn);
        K.quad(side<0?{color:i%4===1?0x6fa3bf:0xd9dfdc,gloss:.3}:silver,[P(s0+.02,t,1.32),P(s1-.02,t,1.32),P(s1-.02,t,2.35),P(s0+.02,t,2.35)],nn);
        K.quad(0x8b9693,[P(s0,t+side*.01,1.3),P(s1,t+side*.01,1.3),P(s1,t+side*.01,1.32),P(s0,t+side*.01,1.32)],nn);}
    }
    // Exterior shell follows the ramp instead of putting a flat cap through it.
    K.quad('concrete',[P(0,-w/2-.22,3.9),P(L,-w/2-.22,3.9),P(L,w/2+.22,3.9),P(0,w/2+.22,3.9)],[0,1,0]);
    // A collision roof that follows the ramp, so the night room light counts the bore as covered.
    K.phys.addCeiling(band(a,b,w+.2),base+3.9,{heights:[base+3.9,base+3.9,end+3.9]});
    zone(name,band(a,b,w+.2),Math.min(base,end),'1F','보행 통로 · 한강공원 연결',Math.abs(end-base)+3.8);
    // A continuous light line at the crown; it is part of the static build so the bore never shows dark from outside.
    for(let s=1;s<L;s+=3.2){const p=P(s+1.1,0,3.62);K.box({x:p[0],y:p[1],z:p[2],w:.14,h:.035,d:2.1,rotY:yaw,mat:'emit',solid:false});}
    K.detail({name:name+(approach?' 진입부':' 내부'),floor:'1F',poly:band(a,b,w+1),y0:Math.min(base,end),y1:Math.max(base,end)+3.9},()=>{
      // Cycle lane in red on the right, yellow tactile line, walking lane on the left.
      for(const [off,width,mat]of[[.85,1.5,0xa66d4d],[-.05,.12,C.yellow]]){const p=P(0,off-width/2,.02),q=P(L,off-width/2,.02),r=P(L,off+width/2,.02),s=P(0,off+width/2,.02);K.quad(mat,[p,q,r,s],[0,1,0]);}
      boreTop=3.55;fittings(P,L,w,{yaw,top:3.55,tray:false});
      if(!approach)wayfinding(P,L,w,yaw,name,1.6);
      for(const s of[6,L-6]){const p=P(s,-1.25,.035);K.floorText('보행',{x:p[0],y:p[1],z:p[2],w:.8,h:1.2,rotY:yaw,fg:'#ffffff'});const q=P(s,.85,.035);K.floorText('자전거',{x:q[0],y:q[1],z:q[2],w:.9,h:1.5,rotY:yaw,fg:'#ffffff'});}
    });
  }
  function concreteTunnel(a,b,w,approach){
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
    const P=(s,t,h)=>[a[0]+ux*s+nx*t,a[2]+(b[2]-a[2])*s/L+h,a[1]+uz*s+nz*t],yaw=Math.atan2(-ux,-uz);
    const concrete={tex:'concrete',color:0xc6c8bd};
    // The street camera looks past the centre pier into the long bore. Flare
    // its left mouth by 65 cm, tapering to the surveyed-width inner segment.
    const flare=approach&&a===access[0]?.65:0,left=s=>-w/2-flare*(1-s/L),split=s=>left(s)+(w/2-left(s))*.45;
    for(const side of[-1,1]){const p=P(0,side<0?left(0)-.06:w/2+.06,0),q=P(L,side<0?left(L)-.06:w/2+.06,0);
      K.wall(p[0],p[2],q[0],q[2],-.1,3.5,{mat:TILE,thick:.14});}
    if(flare){const floor=[P(0,left(0),0),P(0,-w/2,0),P(L,-w/2,0)].map(p=>[p[0],p[2]]);K.slab(floor,0,{mat:concrete,thick:.16,ceil:false});}
    // One overlapping full-width lid also bridges the car-bore/central-pier
    // slot. Flat underside at 3.5 m; no diagonal closing plane or sky seam.
    K.slab(band(a,b,12,-3.4),3.7,{mat:concrete,under:0xb5b9b1,thick:.2,walk:false});
    // Floor: walking lane in light resin, cycle lane in red, a yellow divider (HF_65).
    K.quad(0xbfc0b6,[P(0,left(0),.015),P(L,left(L),.015),P(L,w/2,.015),P(0,w/2,.015)],[0,1,0]);
    K.quad(0xc8743c,[P(0,split(0),.021),P(L,split(L),.021),P(L,w/2,.021),P(0,w/2,.021)],[0,1,0]);
    K.quad(0xe3bd43,[P(0,split(0)-.035,.024),P(L,split(L)-.035,.024),P(L,split(L)+.035,.024),P(0,split(0)+.035,.024)],[0,1,0]);
    boreTop=3.5;fittings(P,L,w,{yaw,top:3.5,left});
    zone('신잠원나들목',band(a,b,w+.2),Math.min(a[2],b[2]),'1F','차도 옆 분리 보행 통로',Math.abs(b[2]-a[2])+3.4);
    if(!approach){
      K.detail({name:'신잠원나들목 보행 통로 안내',floor:'1F',poly:band(a,b,w+1),y0:-.2,y1:3.6},()=>{boreTop=3.5;wayfinding(P,L,w,yaw,'신잠원나들목');
        for(const s of[8,L-8]){const p=P(s,-.75,.03);K.floorText('보행',{x:p[0],y:p[1],z:p[2],w:.7,h:1.1,rotY:yaw,fg:'#4b5653'});const q=P(s,.85,.03);K.floorText('자전거',{x:q[0],y:q[1],z:q[2],w:.8,h:1.3,rotY:yaw,fg:'#ffffff'});}});
      // The intermediate OSM vertices made an artificial dogleg hide the exit.
      // Keep both mapped mouths and run the photographed flat tube straight.
      const carA=[340.27,-1264.22,0],carB=[286.1,-1318.65,0],carL=Math.hypot(carB[0]-carA[0],carB[1]-carA[1]);
      const bore=[carA,[...mix(carA,carB,12/carL),0],carB];
      for(let i=1;i<bore.length;i++){
        const c=bore[i-1],d=bore[i],w=5.0,p=band(c,d,w),ya=c[2],yb=d[2];
        // A 35 cm splay toward the central pier gives the street camera a clear
        // view through this mouth too; the regular 5 m width resumes at 12 m.
        if(i===1){const nx=-(d[1]-c[1])/12,nz=(d[0]-c[0])/12;p[1]=[p[1][0]+nx*.35,p[1][1]+nz*.35];}
        cutouts.push(p);
        // Each hole stays under 220 m2, so the city reads the bore as a well and keeps the motorway ribbon,
        // its lane paint and its street trees out of it (the long piece is opened as two halves).
        if(i===1)K.groundHole(p);else{const m0=mix(p[0],p[3],.5),m1=mix(p[1],p[2],.5);K.groundHole([p[0],p[1],m1,m0]);K.groundHole([m0,m1,p[2],p[3]]);}
        K.slab(p,0,{mat:i===1?'jamwon_setts':'jamwon_wet_path',thick:.16,ceil:false});
        K.slab(band(c,d,5.9),3.7,{mat:concrete,under:0xa9aea6,thick:.2,walk:false});
        for(const[e,f]of[[p[0],p[3]],[p[1],p[2]]]){
          K.wall(...e,...f,-.1,3.5,{mat:TILE,thick:.15});
        }
      }
      // Vehicle bore: centre line, two rows of fittings, reflective edge markers.
      const cu=[(carB[0]-carA[0])/carL,(carB[1]-carA[1])/carL],cyaw=Math.atan2(carA[0]-carB[0],carA[1]-carB[1]),CP=(s,t,h)=>[carA[0]+cu[0]*s-cu[1]*t,h,carA[1]+cu[1]*s+cu[0]*t];
      for(let t=2;t<carL;t+=4.5)for(const o of[-1.3,1.3]){const q=CP(t,o,3.43);K.box({x:q[0],y:q[1]-.02,z:q[2],w:.16,h:.05,d:1.2,rotY:cyaw,mat:0xd9dcd6,solid:false});K.box({x:q[0],y:q[1]-.04,z:q[2],w:.1,h:.02,d:1.1,rotY:cyaw,mat:'emit',solid:false});}
      for(let t=13;t<carL-1;t+=5){K.quad(0xe6c14a,[CP(t,-.06,.02),CP(t+2.5,-.06,.02),CP(t+2.5,.06,.02),CP(t,.06,.02)],[0,1,0]);for(const o of[-2.38,2.38]){const q=CP(t,o,.9);K.box({x:q[0],y:q[1],z:q[2],w:.03,h:.12,d:.12,rotY:cyaw,mat:0xf0a52c,solid:false});}}
      for(const o of[-2.25,2.25])K.quad(0xf0efe4,[CP(12,o-.05,.02),CP(carL,o-.05,.02),CP(carL,o+.05,.02),CP(12,o+.05,.02)],[0,1,0]);
    }
  }
  // Floodgate gantry (육갑문) in front of a park portal: two guide towers, hoist beam, the leaf parked above the opening.
  function floodgate(Pf,tc,wide,out,yaw,label){
    const s=out*.6,hw=wide/2+.5,B=(t,y,w,h,d,m,ds=0)=>{const p=Pf(s+ds,t,y);K.box({x:p[0],y:p[1],z:p[2],w,h,d,rotY:yaw,mat:m,solid:false});};
    for(const sd of[-1,1]){B(tc+sd*hw,0,.5,8.9,.75,GATE);B(tc+sd*(hw-.3),0,.12,4.6,.3,GATE2);B(tc+sd*hw,0,.8,.35,1.05,0x9a9c95);
      const p=Pf(s,tc+sd*hw,0);K.phys.addPolyWalls(disc(p[0],p[2],.38,6),0,3,.02,'jamwon_hangang');}
    B(tc,8.5,wide+1.9,.6,.9,GATE);B(tc,9.1,wide+2.3,.08,1.3,GATE2);
    for(const sd of[-1,1]){B(tc+sd*wide*.3,9.18,1.1,.7,.8,0x3f4f57);rod(Pf(s,tc+sd*wide*.3,8.5),Pf(s,tc+sd*wide*.3,8.05),.03,.03,0x2b3336,4);}
    // Leaf: skin plate with five girders, hazard band on the sill beam.
    B(tc,4.45,wide+.5,3.6,.14,GATE2);for(let k=0;k<5;k++)B(tc,4.5+k*.82,wide+.5,.16,.3,GATE);
    {const a=Pf(s+out*.16,tc-wide/2-.25,4.45),b=Pf(s+out*.16,tc+wide/2+.25,4.45);K.quad('jamwon_hazard',[a,b,[b[0],b[1]+.3,b[2]],[a[0],a[1]+.3,a[2]]],[Math.sin(yaw),0,Math.cos(yaw)],[[0,0],[(wide+.5)/.5,0],[(wide+.5)/.5,.6],[0,.6]]);}
    const n=Pf(s+out*.17,tc,6.1);sign([label,'홍수 시 폐쇄'],n[0],n[1],n[2],Math.min(3.4,wide),.8,yaw,'#f3f1e6','#2b3a35');
    // Access ladder on one tower.
    for(let y=.6;y<8.4;y+=.35)rod(Pf(s+out*.42,tc+hw-.2,y),Pf(s+out*.42,tc+hw+.2,y),.012,.012,0xcfd4d0,4);
  }
  function levee(route,w,name){
    const mouth=route[route.length-1],street=route[0],dx=street[0]-mouth[0],dz=street[1]-mouth[1],length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length,nx=-uz,nz=ux;
    const P=(s,t,h=0)=>[mouth[0]+ux*s+nx*t,h,mouth[1]+uz*s+nz*t],plan=(s,t)=>{const p=P(s,t);return[p[0],p[2]];};
    const fade=t=>Math.max(0,Math.min(1,(105-Math.abs(t))/55)),crest=5.85;
    // Broad, tapered earthwork follows the landward edge; holes remain below it.
    const ts=[-105,-75,-50,-16,-w/2,w/2,16,50,75,105];
    // Sinjamwon: park road 799014359 (7 m) runs along the park face line, so the bank on that side
    // stands back sb metres behind a 1 m portal pier (tR) and leaves the carriageway clear.
    const sb=name==='신잠원나들목'?4.6:0,tR=w/2+1.18;
    if(sb)K.quad(LAWN,[P(0,-tR,crest*.84),P(sb,-tR,crest*.84),P(sb,-w/2,crest*.84),P(0,-w/2,crest*.84)],[0,1,0]);
    for(let i=1;i<ts.length;i++)for(const [sA,s1]of[[0,20],[20,length-18],[length-18,length]]){
      const t0=ts[i-1],t1=ts[i],s0=sA===0&&t1<=-w/2?sb:sA,h=(s,t)=>crest*fade(t)*(s<=sb||s===length?.84:1);
      K.quad(LAWN,[P(s0,t0,h(s0,t0)),P(s1,t0,h(s1,t0)),P(s1,t1,h(s1,t1)),P(s0,t1,h(s0,t1))],[0,1,0],[[t0/5,s0/5],[t0/5,s1/5],[t1/5,s1/5],[t1/5,s0/5]]);
    }
    // The earthwork is only drawn sheets over level ground. Invisible collision seals its footprint
    // (both faces, both tapered ends, the carriageway edges) so nobody walks in under the grass.
    const seal=(a,b,top=crest+2,y0=-.5)=>K.phys.addWall(a[0],a[1],b[0],b[1],y0,top,.1,'jamwon_hangang'),decks=[];
    // Sinjamwon's park portal is 10 m deep in front of the car bore: close its two flanks as well.
    if(name==='신잠원나들목'){seal(plan(0,7.4),plan(10.4,9.4),3.7);seal(plan(10.4,1.9),plan(10.4,4.4),3.7);}
    for(const s of[0,length]){
      const normal=s===0?[-ux,0,-uz]:[ux,0,uz],half=w/2+.18;
      for(const side of[-1,1]){
        const back=s===0&&side===-1?sb:0;
        if(back){seal(plan(0,-half),plan(0,-tR));seal(plan(0,-tR),plan(back,-tR));
          K.quad('jamwon_hex_revetment',[P(0,-half,0),P(0,-tR,0),P(0,-tR,crest*.84),P(0,-half,crest*.84)],normal,[[-half/3.2,0],[-tR/3.2,0],[-tR/3.2,crest*.84/3.2],[-half/3.2,crest*.84/3.2]]);
          K.quad('jamwon_hex_revetment',[P(0,-tR,0),P(back,-tR,0),P(back,-tR,crest*.84),P(0,-tR,crest*.84)],[-nx,0,-nz],[[0,0],[back/3.2,0],[back/3.2,crest*.84/3.2],[0,crest*.84/3.2]]);}
        seal(plan(s+back,side*(name==='신잠원나들목'&&side===1?7.4:back?tR:half)),plan(s+back,side*100));
      }
      // Faces. Park side: slope paving battered 1.2 m beyond the wing walls, with a toe kerb and its own collision line.
      for(const side of[-1,1]){
        const back=s===0&&side===-1?sb:0,start=name==='신잠원나들목'&&side===1?7.4:back?tR:half,street=name==='신잠원나들목'&&s===length;
        const wing=name==='신잠원나들목'&&side===1||name!=='신잠원나들목'&&side===-1?20:12,bat=s===0&&!back?1.2:0,ts=[start,wing];for(let i=1;i<=10;i++)ts.push(wing+(105-wing)*i/10);
        if(bat)seal(plan(-bat,side*wing),plan(-bat,side*100),2.2);
        for(let i=1;i<ts.length;i++){
          const t0=side*ts[i-1],t1=side*ts[i],h0=crest*fade(t0)*.84,h1=crest*fade(t1)*.84,k=i>1?bat:0,toe=s+back-k;
          K.quad(street?0xbdbfbe:k?'jamwon_slope_block':'jamwon_hex_revetment',[P(toe,t0,0),P(toe,t1,0),P(s+back,t1,h1),P(s+back,t0,h0)],[normal[0],k?.25:0,normal[2]],[[t0/2,0],[t1/2,0],[t1/2,h1/2],[t0/2,h0/2]]);
          if(h0+h1>.2)beam(P(s+back,t0,h0+.06),P(s+back,t1,h1+.06),.1,0xcfd0c6);
          if(k){beam(P(toe-.06,t0,.1),P(toe-.06,t1,.1),.1,0xb5b2a8);
            if(i===2)K.quad('jamwon_slope_block',[P(toe,t0,0),P(s,t0,0),P(s,t0,h0),P(s,t0,h0)],[0,0,1]);}
        }
      }
      // Sinjamwon has a square lintel; retain the separate Jamwon metal arch.
      if(name==='신잠원나들목'){
        K.quad({tex:'concrete',color:0xc5c6bc},[P(s,-half,3.25),P(s,7.4,3.25),P(s,7.4,4.91),P(s,-half,4.91)],normal);
        const pier=half+(s===length?.65:0);
        K.quad({tex:'concrete',color:0xb4b8af},[P(s,pier,0),P(s,pier+.4,0),P(s,pier+.4,3.25),P(s,pier,3.25)],normal);
      }else for(let k=0;k<20;k++){const a=k*Math.PI/20,b=(k+1)*Math.PI/20,t0=Math.cos(a)*half,t1=Math.cos(b)*half,h0=2.32+Math.sin(a)*1.38,h1=2.32+Math.sin(b)*1.38;
        K.quad('jamwon_hex_revetment',[P(s,t0,h0),P(s,t1,h1),P(s,t1,4.91),P(s,t0,4.91)],normal,[[k/10,0],[(k+1)/10,0],[(k+1)/10,.5],[k/10,.5]]);
        beam(P(s,t0,h0),P(s,t1,h1),.10,0xc7cac0);const out=s===0?-.7:.7;
        K.quad({tex:'metal',color:0x9ca6a1},[P(s,t0,h0),P(s+out,t0,h0),P(s+out,t1,h1),P(s,t1,h1)],[0,-1,0]);
        beam(P(s+out,t0,h0),P(s+out,t1,h1),.045,C.dark);
      }
      for(const side of[-1,1]){
        const back=s===0&&side===-1?sb:0,inner=name==='신잠원나들목'&&side===1?7.4:back?-tR:side*(w/2+.3),outer=name==='신잠원나들목'&&side===1?20:side*12;
        K.quad(name==='신잠원나들목'&&s===length?0xbdbfbe:'jamwon_hex_revetment',[P(s+back-.18,inner,0),P(s+back-.18,outer,0),P(s+back-.18,outer,1.0),P(s+back-.18,inner,4.75)],normal,[[0,0],[3,0],[3,.32],[0,1.48]]);
        beam(P(s+back-.23,inner,4.75),P(s+back-.23,outer,1),.09,0xcbd0c6);
      }
      const out=s===0?-1:1;slab([plan(s+out*1,-12),plan(s+out*7,-12),plan(s+out*7,12),plan(s+out*1,12)],0,{tex:'concrete',color:0xc0c0b6});
      // Five posts frame a clear 1.4m walking gap; no centre bollard blocks route.
      for(const t of(name==='신잠원나들목'&&s===length?[]:[-5.4,-3.8,-1.7,1.7,4.1,5.7])){const p=P(s+out*3,t);K.cyl({x:p[0],y:0,z:p[2],r:.14,h:1,mat:0x44534e,seg:10});K.cyl({x:p[0],y:.58,z:p[2],r:.145,h:.18,mat:C.yellow,seg:10});}
      const yaw=Math.atan2(normal[0],normal[2]);
      for(const[t,label]of(name==='신잠원나들목'&&s===length?[]:[[-w/2-.65,'20'],[w/2+.65,'진입금지']])){const p=P(s+out*.4,t,2.15);K.sign(label,{x:p[0],y:p[1],z:p[2],w:label==='20'?.48:.65,h:.5,rotY:yaw,bg:'#f4eee2',fg:'#b42d2d',twoSided:true});}
      if(name!=='신잠원나들목'||s!==length){const p=P(s+out*.42,0,4.25);sign(name,p[0],p[1],p[2],w,.4,yaw,'#4c605a');}
      // Noise screen on the crest above the opening: steel posts, an opaque lower panel and clear panels over it.
      for(let t=-58;t<58;t+=2.9){const ss=s===0&&t<-3?sb:s,a=P(ss,t,crest*fade(t)*.84),b=P(ss,t+2.9,crest*fade(t+2.9)*.84);
        K.quad(0x93a09b,[a,b,[b[0],b[1]+.7,b[2]],[a[0],a[1]+.7,a[2]]],normal);K.quad({tex:'glass',color:0xaabdbb},[[a[0],a[1]+.7,a[2]],[b[0],b[1]+.7,b[2]],[b[0],b[1]+1.85,b[2]],[a[0],a[1]+1.85,a[2]]],normal);
        beam(a,[a[0],a[1]+2,a[2]],.055,0x5c6a66);beam([a[0],a[1]+1.85,a[2]],[b[0],b[1]+1.85,b[2]],.03,0x5c6a66);beam([a[0],a[1]+.7,a[2]],[b[0],b[1]+.7,b[2]],.025,0x5c6a66);}
      if(s===0){
        // Floodgate, bronze name plate, and the maintenance stair of the levee beside the slope paving.
        const sj=name==='신잠원나들목';
        floodgate(P,sj?(7.4-half)/2:0,sj?7.4+half+.9:w+1.8,-1,yaw,sj?'신잠원 육갑문':'잠원 육갑문');
        const np=P(-.2,sj?8.6:-w/2-2.4,1.5);K.sign([name,'서울특별시 한강 제방 통로'],{x:np[0],y:np[1],z:np[2],w:1.1,h:.5,rotY:yaw,bg:'#6f5a3a',fg:'#f0e2b8'});
        const t0=sj?24:26,sy=crest*.84,A=plan(-2.1,t0),B=plan(-2.1,t0+11.5);
        K.stairs(A[0],A[1],B[0],B[1],{ya:0,yb:sy,w:1.4,rails:true,mat:'concrete'});
        const land=[plan(-2.8,t0+11.5),plan(0,t0+11.5),plan(0,t0+13.4),plan(-2.8,t0+13.4)];K.slab(land,sy,{mat:'concrete',under:0xb5b9b1,thick:.2,ceil:false});
        rail(land[0],land[3],sy);rail(land[3],land[2],sy);rail(land[0],plan(-1.4,t0+11.5),sy);
        // Brace under the landing, locked gate on the crest side.
        for(const q of[plan(-2.6,t0+13.2),plan(-2.6,t0+11.8)])box(q[0],0,q[1],.14,sy-.2,.14,0x6f7a78,true);
        const g=P(-.06,t0+12.45,sy+.9);K.sign(['제방 점검로','관계자 외 출입금지'],{x:g[0],y:g[1],z:g[2],w:1.5,h:.6,rotY:yaw,bg:'#f4d23c',fg:'#272a25'});
        const gb=P(-.05,t0+12.45,sy);K.box({x:gb[0],y:gb[1],z:gb[2],w:1.9,h:1.9,d:.05,rotY:yaw,mat:'jamwon_chainlink',solid:false});
        reserved.push([plan(-4.2,t0-2),plan(0,t0-2),plan(0,t0+15),plan(-4.2,t0+15)]);
      }
    }
    // Decks retain the OSM carriageway centre lines and 17.5m width. Their
    // reconstructed height feathers back into the city's y=.03 ribbons.
    for(const id of[46676451,46709879])for(const r of road(id))for(let i=1;i<r.pts.length;i++){
      const a=r.pts[i-1],b=r.pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/5);
      // The carriageway crosses the bank obliquely, so one deck edge is k metres further up the taper than the centre line.
      // The level deck takes its height from that edge; otherwise the grass sheet lies over half the lanes as a wedge.
      const k=r.width/2*Math.abs((b[0]-a[0])*ux+(b[1]-a[1])*uz)/len+2,run=r.pts.slice(1,i).reduce((t,p,m)=>t+Math.hypot(p[0]-r.pts[m][0],p[1]-r.pts[m][1]),0),lw=r.width/(r.lanes||5);
      for(let j=0;j<n;j++){const c=mix(a,b,j/n),d=mix(a,b,(j+1)/n),local=p=>[(p[0]-mouth[0])*ux+(p[1]-mouth[1])*uz,(p[0]-mouth[0])*nx+(p[1]-mouth[1])*nz],cc=local(c),dd=local(d);
        if(Math.abs((cc[1]+dd[1])/2)<=107){decks.push([c,d,r.width]);const e=band(c,d,r.width),top=crest*Math.max(fade(cc[1]),fade(dd[1]))+1.4,low=crest*Math.min(fade(cc[1]),fade(dd[1]))-.5;seal(e[0],e[3],top,low);seal(e[1],e[2],top,low);}
        if(Math.min(Math.abs(cc[1]),Math.abs(dd[1]))>105+k||cc[0]<12||cc[0]>length-10)continue;
        const ya=.06+crest*fade(Math.abs(cc[1])-k),yb=.06+crest*fade(Math.abs(dd[1])-k);strip(c,d,r.width,ya,'asphalt',yb);
        const bd=band(c,d,r.width);for(const[a,b]of[[bd[0],bd[3]],[bd[1],bd[2]]]){beam([a[0],ya+.5,a[1]],[b[0],yb+.5,b[1]],.12,0xc9c9bf);
          // A concrete edge closes the downhill side, where the level deck stands proud of the bank.
          K.quad({tex:'concrete',color:0xc9c9bf},[[a[0],ya-.8,a[1]],[b[0],yb-.8,b[1]],[b[0],yb,b[1]],[a[0],ya,a[1]]],[a[0]-c[0],0,a[1]-c[1]]);}
        // Lane paint continues the city carriageway: white edge line, yellow median pair on the left, 3 m dashes every 8 m.
        const pl=len/n,s0=run+j*pl,line=(off,u,v,col)=>K.quad(col,band(mix(c,d,u),mix(c,d,v),.15,off).map((p,m)=>[p[0],ya+(yb-ya)*(m<2?u:v)+.02,p[1]]),[0,1,0]);
        line(r.width/2-.18,0,1,0xf4f1e6);for(const inset of[.22,.52])line(inset-r.width/2,0,1,0xf2c329);
        for(let q=Math.floor(s0/8)*8;q<s0+pl;q+=8){const u=Math.max(0,(q-s0)/pl),v=Math.min(1,(q+3-s0)/pl);if(v-u>.01)for(let m=1;m<(r.lanes||5);m++)line(-r.width/2+m*lw,u,v,0xf4f1e6);}
      }
    }
    // End caps where the bank is still knee-high, left open only across the two carriageways.
    for(const t of[-100,100]){let from=null;for(let s=t<0?sb:0;s<=length+.5;s+=.5){
      const p=plan(Math.min(s,length),t),shut=s<=length&&decks.every(([c,d,rw])=>dist(p[0],p[1],c,d)>rw/2-.6);
      if(shut&&from===null)from=p;if(from&&(!shut||s>=length)){seal(from,shut||s>length?p:plan(s-.5,t),2.4);from=null;}
    }}
  }
  tunnel(access[0],access[1],3.25,'신잠원나들목',true);tunnel(access[2],access[3],3.25,'신잠원나들목',true);levee(access,3.25,'신잠원나들목');
  // HF_65: street-side apron and tall acoustic-panel screen, not an invented
  // occupied building. Keep both surveyed bores and their ramp levels intact.
  {
    const u=[.692,.722],n=[-.722,.692],P=(s,t,h=0)=>[344.24+u[0]*s+n[0]*t,h,-1268.03+u[1]*s+n[1]*t],p=(s,t)=>{const q=P(s,t);return[q[0],q[2]];},a=Math.atan2(u[0],u[1]);
    slab([p(0,-3),p(15,-3),p(15,2.8),p(0,2.8)],.075,{tex:'jamwon_granite',gloss:.5});
    strip(p(0,4.8),p(15,4.8),3.5,.075,{tex:'jamwon_setts',gloss:.3});
    const curbA=p(.1,2.9),curbB=p(15,2.9);K.wall(...curbA,...curbB,.075,.18,{mat:0xaaa9a3,thick:.15,solid:false});
    // New apron ties to the unchanged surveyed pedestrian and vehicle mouths.
    strip(p(0,0),p(1,0),3.25,0,'jamwon_granite',.075);
    for(const side of[-1,1]){const t=side<0?-2.1:7.4;K.quad(0xbdbfbe,[P(0,t,0),P(12,t,0),P(12,t,1.05),P(0,t,4.91)],[side*n[0],0,side*n[1]]);beam(P(0,t,4.91),P(12,t,1.05),.06,0xcbd0c6);}
    K.detail({name:'신잠원나들목 광장과 방음벽',floor:'1F',rect:[322,-1286,365,-1240],y0:0,y1:12},()=>{
      for(let t=-2;t<13;t+=1.5){
        for(let row=0;row<4;row++)K.quad({tex:'metal',color:row%2?0xa09a8c:0xb4b0a4},[P(-.3,t,4.95+row*1.1),P(-.3,t+1.48,4.95+row*1.1),P(-.3,t+1.48,6.03+row*1.1),P(-.3,t,6.03+row*1.1)],[u[0],0,u[1]]);
        beam(P(-.18,t,4.9),P(-.18,t,10.8),.045,0x776e5c);
        beam(P(-.18,t,10.8),P(-2.3,t,11.3),.035,0x8a8e85);
      }
      for(const h of[5,6.1,7.2,8.3,9.4,10.8])beam(P(-.16,-2,h),P(-.16,13,h),.04,0x7c7b70);
      const s=P(.14,9.55,5.42);sign('신잠원나들목',s[0],s[1],s[2],3,.68,a,'#806150','#f0e7d2');
      const g=P(6.6,.1,.077);box(g[0],g[1],g[2],1.35,.015,2.15,0x8a7360,false,a);
      box(g[0],.094,g[2],1,.012,1.8,0x363b39,false,a);
      for(let t=-.33;t<=.53;t+=.09)beam(P(5.75,t,.11),P(7.45,t,.11),.014,0x74766e);
      const plaque=P(.12,0,3.86);sign('보행자 통로',plaque[0],plaque[1],plaque[2],.75,.22,a,'#c8bda3','#514b3f');
      const round=P(.12,3.1,4.12);K.dome({x:round[0],y:round[1],z:round[2],rx:.17,ry:.17,rz:.045,mat:0xd4d1c7,seg:12,rings:6,hemi:false});
      const sticker=P(.3,-1.58,1.5);sign(['한강공원','보행자 통로'],sticker[0],sticker[1],sticker[2],.5,.45,a,'#327a99');
    });
  }
  // Height-limit gantry over the vehicle lane on the street side: striped bar at 3.0 m under a 3.5 m bore.
  {const u=[.692,.722],n=[-.722,.692],Q=(s,t,h=0)=>[344.24+u[0]*s+n[0]*t,h,-1268.03+u[1]*s+n[1]*t],a=Math.atan2(u[0],u[1]);
    for(const t of[2.95,7.0]){const p=Q(6.5,t);rod([p[0],.08,p[2]],[p[0],3.6,p[2]],.07,.06,0x4b5654,6);}
    rod(Q(6.5,2.95,3.55),Q(6.5,7.0,3.55),.05,.05,0x4b5654,6);
    {const p=Q(6.5,2.95,3),q=Q(6.5,7.0,3);K.quad('jamwon_hazard',[p,q,[q[0],3.28,q[2]],[p[0],3.28,p[2]]],[u[0],0,u[1]],[[0,0],[8,0],[8,.56],[0,.56]]);K.quad('jamwon_hazard',[q,p,[p[0],3.28,p[2]],[q[0],3.28,q[2]]],[-u[0],0,-u[1]],[[0,0],[8,0],[8,.56],[0,.56]]);
      for(const t of[3.6,6.3]){rod(Q(6.5,t,3.28),Q(6.5,t,3.55),.012,.012,0x2b3336,4);}}
    const s=Q(6.62,4.97,3.9);sign(['높이제한 3.0m','차량 서행 · 보행자 주의'],s[0],s[1],s[2],2.6,.6,a,'#f3f1e6','#b4302a');
    const np=Q(.14,-1.3,2.3);K.sign(['신잠원나들목','서울특별시 한강 제방 통로'],{x:np[0],y:np[1],z:np[2],w:1,h:.46,rotY:a,bg:'#6f5a3a',fg:'#f0e2b8'});
  }
  J.access=access;
  // Primary paper locates the older 잠원나들목 park portal at this pin.
  // The street-side alignment and ramps are inferred, connecting to 잠원로.
    const old=[[806,-1650,0],[770,-1675,0],[741,-1708,-4],[698,-1779,-4],[678.49,-1805.34,0]];
    strip(old[0],old[1],4,0,'jamwon_pavers');paths.push([old[0],old[1],6]);
    for(let i=2;i<old.length;i++){const a=old[i-1],b=old[i],p=band(a,b,5.6);cutouts.push(p);K.groundHole(p);strip(a,b,5.2,a[2],'concrete',b[2]);paths.push([a,b,7]);if(i!==3){const q=band(a,b,5.8);for(const[u,v]of[[q[0],q[3]],[q[1],q[2]]])K.wall(...u,...v,-4.15,.8,{mat:{tex:'darkstone',color:0xb6afa0},thick:.3});}}
    tunnel(old[2],old[3],5.2,'잠원나들목');
    tunnel(old[1],old[2],5.2,'잠원나들목',true);tunnel(old[3],old[4],5.2,'잠원나들목',true);levee(old.slice(1),5.2,'잠원나들목');
  J.oldAccess=old;
}
