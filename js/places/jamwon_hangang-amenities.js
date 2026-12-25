// Small park buildings and furniture of 잠원한강공원: toilets, kiosks, shelters, picnic tables, guide boards,
// exercise equipment, the roadside 제6주차장 and the east rental point with the 잠원2호 store.
// Research gives pins for the rental point, the 잠원2호 store and names 제6주차장 "신잠원나들목 부근";
// every footprint, the toilets, kiosks and shelters and their positions are estimates of the usual
// Han river park furniture. Buildings stand level on a terrain anchor.
export function amenities(K,J,G){
  const {C,frame,mix,len,band,paint,box,rod,beam,sign,zone,spawn,bench,bins,strip,slab,rect,reserved,paths,lit,chair,bicycle,bikeStands,lamp,disc}=J;
  K.texture('jamwon_cladding',128,128,(g,w,h)=>{g.fillStyle='#b48f67';g.fillRect(0,0,w,h);const r=K.rand(33);for(let x=0;x<w;x+=16){g.fillStyle=['#a9835c','#bb966d','#b18a61','#c29d74'][(x/16)%4];g.fillRect(x+1,0,14,h);g.fillStyle='#6f553b';g.fillRect(x,0,1,h);}for(let i=0;i<300;i++){g.fillStyle='rgba(70,48,30,.12)';g.fillRect(r()*w,r()*h,1,6+r()*18);}},[1.2,1.2]);
  K.texture('jamwon_stoneblock',128,128,(g,w,h)=>{g.fillStyle='#8f8d85';g.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=-1;i<3;i++){const v=168+((i*31+j*17+80)%26);g.fillStyle=`rgb(${v},${v-2},${v-10})`;g.fillRect(i*64+(j%2)*32+2,j*32+2,60,28);}},[1.6,1.2]);
  K.texture('jamwon_awning',64,64,(g,w,h)=>{for(let i=0;i<4;i++){g.fillStyle=i%2?'#f2efe4':'#2f6f5a';g.fillRect(i*16,0,16,h);}},[1.2,1]);
  K.texture('jamwon_parkmap',512,256,(g,w,h)=>{
    g.fillStyle='#eef0e6';g.fillRect(0,0,w,h);g.fillStyle='#9cc7e2';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,60);g.bezierCurveTo(360,120,200,70,0,150);g.fill();
    g.fillStyle='#b9d59a';g.beginPath();g.moveTo(0,150);g.bezierCurveTo(200,70,360,120,w,60);g.lineTo(w,120);g.bezierCurveTo(360,180,200,130,0,210);g.fill();
    g.strokeStyle='#c6603c';g.lineWidth=3;g.beginPath();g.moveTo(0,168);g.bezierCurveTo(200,88,360,138,w,78);g.stroke();
    g.strokeStyle='#8a8f88';g.lineWidth=7;g.beginPath();g.moveTo(0,228);g.bezierCurveTo(200,150,360,198,w,138);g.stroke();
    g.fillStyle='#2f7fa6';g.fillRect(246,116,26,14);g.fillStyle='#b0714f';g.fillRect(292,118,18,10);g.fillStyle='#3f7598';g.fillRect(274,122,14,8);
    g.fillStyle='#d6402f';g.beginPath();g.arc(150,150,7,0,Math.PI*2);g.fill();
    g.fillStyle='#26463c';g.font='bold 15px sans-serif';g.fillText('한 강',40,40);g.fillText('수영장',236,108);g.fillText('체육시설',286,146);g.fillText('신잠원나들목',112,186);g.fillText('잠원나들목',340,170);g.fillText('한남대교 →',420,104);g.fillText('← 반포한강공원',8,200);g.fillText('올림픽대로',200,236);
    g.fillStyle='#d6402f';g.fillText('현 위치',160,146);
  },[1,1]);
  const anchored=(x,z,f)=>K.withTerrainAnchor(x,z,f);
  // ---- public toilet: stone plinth, timber cladding, flat roof with a deep eave, screened doors ----
  function toilet(x,z,rot,label='화장실'){
    const F=frame(x,z,rot),R=(u0,v0,u1,v1)=>[F(u0,v0),F(u1,v0),F(u1,v1),F(u0,v1)],W=4.9,D=2.7,H=3,fp=R(-W,-D,W,D);
    reserved.push(R(-W-1.5,-D-1.5,W+1.5,D+3.6));
    anchored(x,z,()=>{
      K.slab(R(-W-.3,-D-.3,W+.3,D+2.9),.06,{mat:'jamwon_pavers',thick:.5,ceil:false});
      K.slab(fp,.1,{mat:'tile',thick:.1,ceil:false});
      const doors=[F(-2.6,D),F(2.6,D)];
      K.polyWalls(fp,-.5,1,{mat:'jamwon_stoneblock',inner:'tile',thick:.22,openings:doors.map(d=>({x:d[0],z:d[1],w:1.15,y0:.1,y1:1}))});
      K.polyWalls(fp,1,H,{mat:'jamwon_cladding',inner:'tile',thick:.22,openings:doors.map(d=>({x:d[0],z:d[1],w:1.15,y0:1,y1:2.25}))});
      K.wall(...F(0,-D),...F(0,D),.1,H,{mat:'tile',thick:.16});
      K.slab(R(-W-.8,-D-.6,W+.8,D+1.5),H,{mat:0x4a5653,under:{tex:'wood',color:0xc7a783},thick:.2,walk:false,ceil:false});
      K.phys.addCeiling(R(-W+.5,-D+.5,W-.5,D-.5),H,{});
      const eave=F(0,D+1.5);K.box({x:eave[0],y:H-.14,z:eave[1],w:2*W+1.7,h:.14,d:.1,rotY:rot,mat:0x3a4442,solid:false});
      // High ventilation glazing on the back and ends.
      for(const u of[-3.4,-1.5,1.5,3.4]){const q=F(u,-D-.12);K.box({x:q[0],y:2.2,z:q[1],w:1.3,h:.5,d:.05,rotY:rot,mat:0x9fbcc4,solid:false});}
      // Slatted timber screens in front of the doors.
      for(const s of[-1,1]){const a=F(s*1.5,D+1.35),b=F(s*3.9,D+1.35);K.phys.addWall(a[0],a[1],b[0],b[1],.06,2.1,.05,'jamwon_hangang');
        for(let k=0;k<9;k++){const q=F(s*(1.5+k*.3),D+1.35);K.box({x:q[0],y:.06,z:q[1],w:.2,h:2.05,d:.06,rotY:rot,mat:{tex:'wood',color:0xb9936b},solid:false});}
        for(const hgt of[.3,1.9]){const m=F(s*2.7,D+1.38);K.box({x:m[0],y:hgt,z:m[1],w:2.5,h:.06,d:.04,rotY:rot,mat:0x5a4937,solid:false});}
        const g=F(s*2.6,D+.13);sign(s<0?'남자':'여자',g[0],2.5,g[1],.9,.34,rot,s<0?'#2a5f9a':'#b8475a','#ffffff');}
      const t=F(0,D+1.56);sign(label,t[0],H+.02,t[1],2.6,.5,rot,'#33423f','#ffffff');
      const acc=F(0,D+.13);sign(['장애인 화장실','이용 가능'],acc[0],1.7,acc[1],.8,.42,rot,'#2a5f9a','#ffffff');
      // Wall lights under the eave: the block is a lit point of the park after dark.
      for(const u of[-2.6,2.6]){const q=F(u,D+.3);K.box({x:q[0],y:2.62,z:q[1],w:.5,h:.08,d:.22,rotY:rot,mat:'emit',solid:false});}
    });
    {const q=F(0,D+1);K.streetLight?.(q[0],2.6,q[1],.4);J.posts.push(q);}
    K.zone({name:'잠원한강공원 '+label,poly:fp,y0:-.3,y1:3.2,floor:'1F',sub:'남 · 여 · 장애인',priority:6});
    K.detail({name:label+' 내부',floor:'1F',poly:fp,y0:-.3,y1:3.2},()=>anchored(x,z,()=>{
      for(const s of[-1,1]){
        for(let k=0;k<3;k++){const q=F(s*(1+k*1.25),-D+.95);K.box({x:q[0],y:.1,z:q[1],w:.05,h:2,d:1.6,rotY:rot,mat:0xd9d6cb,solid:true});const d=F(s*(1.62+k*1.25),-D+1.75);K.box({x:d[0],y:.25,z:d[1],w:1.15,h:1.85,d:.04,rotY:rot,mat:s<0?0x6f8fa8:0xb98a94,solid:true});
          const wc=F(s*(1.62+k*1.25),-D+.55);K.box({x:wc[0],y:.1,z:wc[1],w:.4,h:.42,d:.6,rotY:rot,mat:0xf4f3ee,solid:false});}
        const c=F(s*4.45,.9);K.box({x:c[0],y:.1,z:c[1],w:.55,h:.82,d:2.6,rotY:rot,mat:0xcfcbc0,solid:true});
        for(const dv of[-.7,.1,.9]){const b=F(s*4.4,.9+dv);K.cyl({x:b[0],y:.9,z:b[1],r:.19,h:.05,mat:0xf4f3ee,seg:10});}
        const m=F(s*4.72,.9);K.box({x:m[0],y:1.25,z:m[1],w:.03,h:.8,d:2.3,rotY:rot,mat:{color:0xbfd3d8,gloss:.7},solid:false});
        const l=F(s*2.5,0);K.box({x:l[0],y:H-.24,z:l[1],w:1.6,h:.04,d:.3,rotY:rot,mat:'emit',solid:false});
      }
    }));
    return F;
  }
  // ---- kiosk (매점): service window, counter, striped awning, cooker table and parasol seats ----
  function kiosk(x,z,rot,name,lines){
    const F=frame(x,z,rot),R=(u0,v0,u1,v1)=>[F(u0,v0),F(u1,v0),F(u1,v1),F(u0,v1)],W=3.4,D=2.2,H=2.9,fp=R(-W,-D,W,D);
    reserved.push(R(-W-1.5,-D-1.5,W+7,D+8));
    anchored(x,z,()=>{
      K.slab(R(-W-.4,-D-.4,W+6.4,D+7),.06,{mat:'jamwon_pavers',thick:.5,ceil:false});
      K.slab(fp,.1,{mat:'tile',thick:.1,ceil:false});
      const win=F(-.4,D),door=F(W,-.6);
      K.polyWalls(fp,-.5,H,{mat:0xe9e6da,inner:0xf1eee3,thick:.18,openings:[{x:win[0],z:win[1],w:4.4,y0:1.05,y1:2.25},{x:door[0],z:door[1],w:.95,y0:.1,y1:2.15}]});
      K.slab(R(-W-.3,-D-.3,W+.3,D+.3),H,{mat:0x3f4c49,under:0xf1eee3,thick:.18,walk:false,ceil:false});K.phys.addCeiling(R(-W+.4,-D+.4,W-.4,D-.4),H,{});
      const c=F(-.4,D+.28);K.box({x:c[0],y:.98,z:c[1],w:4.6,h:.07,d:.6,rotY:rot,mat:{color:0xcfd3d0,gloss:.5},solid:false});
      // Awning out over the counter.
      const A=(u,v,y)=>{const q=F(u,v);return[q[0],y,q[1]];};
      K.quad('jamwon_awning',[A(-2.9,D+.1,2.72),A(2.1,D+.1,2.72),A(2.1,D+1.7,2.22),A(-2.9,D+1.7,2.22)],[0,1,0],[[0,0],[5,0],[5,1],[0,1]]);
      K.quad(0xdad7cc,[A(-2.9,D+1.7,2.21),A(2.1,D+1.7,2.21),A(2.1,D+.1,2.71),A(-2.9,D+.1,2.71)],[0,-1,0]);
      for(const u of[-2.9,2.1])beam(A(u,D+.1,2.4),A(u,D+1.7,2.2),.015,0x59665f);
      const s=F(0,D+.12);sign(name,s[0],H-.1,s[1],5.4,.56,rot,'#2f6f5a','#ffffff');
      const m=F(2.75,D+.11);sign(lines,m[0],1.25,m[1],1,1.5,rot,'#f6f3e8','#2b3a35');
      // Stock seen through the window: drink cooler, shelves of snacks.
      const fr=F(-2.4,D-1.3);K.box({x:fr[0],y:.1,z:fr[1],w:1,h:1.9,d:.7,rotY:rot,mat:0xdfe3e0,solid:false});
      for(let r=0;r<3;r++)for(let i=0;i<8;i++){const q=F(-1.2+i*.42,D-1.7);K.box({x:q[0],y:1.1+r*.36,z:q[1],w:.3,h:.26,d:.2,rotY:rot,mat:[0xd9523f,0xe9b53a,0x4f8fb0,0x6aa85a,0xf2efe4][(i+r*2)%5],solid:false});}
      for(const u of[-1.5,1.2]){const q=F(u,D-.25);K.box({x:q[0],y:2.62,z:q[1],w:1.2,h:.05,d:.2,rotY:rot,mat:'emit',solid:false});}
      // Instant noodle cooker table by the side wall.
      const t=F(W+1.5,D-.4);K.box({x:t[0],y:.06,z:t[1],w:1.6,h:.85,d:.7,rotY:rot,mat:0xb9c0bd,solid:true});
      for(const du of[-.4,.4]){const q=F(W+1.5+du,D-.4);K.box({x:q[0],y:.91,z:q[1],w:.5,h:.3,d:.46,rotY:rot,mat:0x2b3230,solid:false});}
      const ts=F(W+1.5,D-.02);sign('즉석라면 조리기',ts[0],.55,ts[1],1.4,.24,rot,'#d9523f','#ffffff');
      // Round tables with parasols on the forecourt.
      for(const[u,v,col]of[[-1.6,D+4,0x2f6f5a],[2.6,D+4.6,0xf2efe4],[W+4,D+2.4,0x2f6f5a]]){const q=F(u,v);
        K.cyl({x:q[0],y:.06,z:q[1],r:.05,h:2.35,mat:0xcfd3d0,seg:6});K.cyl({x:q[0],y:.76,z:q[1],r:.55,h:.04,mat:0xf1eee3,seg:14});K.cyl({x:q[0],y:.06,z:q[1],r:.26,h:.06,mat:0x8f948f,seg:10});
        for(let j=0;j<8;j++){const a0=j*Math.PI/4,a1=(j+1)*Math.PI/4;K.triangle(j%2?col:0xf2efe4,[[q[0],2.42,q[1]],[q[0]+Math.cos(a1)*1.35,2.05,q[1]+Math.sin(a1)*1.35],[q[0]+Math.cos(a0)*1.35,2.05,q[1]+Math.sin(a0)*1.35]],[0,1,0],[[0,0],[1,0],[0,1]]);K.triangle(0xd9d6cb,[[q[0],2.41,q[1]],[q[0]+Math.cos(a0)*1.35,2.04,q[1]+Math.sin(a0)*1.35],[q[0]+Math.cos(a1)*1.35,2.04,q[1]+Math.sin(a1)*1.35]],[0,-1,0],[[0,0],[1,0],[0,1]]);}
        for(let j=0;j<4;j++){const a=j*Math.PI/2+.5;chair(q[0]+Math.cos(a)*.95,.06,q[1]+Math.sin(a)*.95,Math.atan2(Math.cos(a),Math.sin(a)),0xe9e6da);}}
      const bn=F(-W-.1,D+2.2);K.box({x:bn[0],y:.06,z:bn[1],w:.55,h:1.75,d:.6,rotY:rot,mat:0x3f6f96,solid:true});const bs=F(-W-.1,D+2.51);sign(['얼음','아이스크림'],bs[0],1.3,bs[1],.5,.4,rot,'#ffffff','#2a5f9a');
    });
    {const q=F(0,D+2.5);K.streetLight?.(q[0],2.5,q[1],.4);J.posts.push(q);}
    K.zone({name,poly:R(-W-.4,-D-.4,W+6.4,D+7),y0:-.3,y1:3.2,floor:'1F',sub:'음료 · 간식 · 즉석라면',priority:6});
    K.detail({name:name+' 손님',floor:'1F',poly:R(-W-.4,-D-.4,W+6.4,D+7),y0:-.3,y1:3.2},()=>anchored(x,z,()=>{
      const p=F(-.2,D-1);K.person(p[0],.1,p[1],{rotY:rot,shirt:0x2f6f5a,pants:0x2e3432});
      const c=F(.6,D+1.2);K.person(c[0],.06,c[1],{rotY:rot+Math.PI,outfit:'knit'});const d=F(1.5,D+1.6);K.person(d[0],.06,d[1],{rotY:rot+Math.PI+.4,outfit:'cardigan'});
    }));
    return F;
  }
  // ---- timber shelter (사각 정자형 그늘막) with a slatted roof and two benches ----
  function shelter(x,z,rot=0,w=4.4,d=3.6){
    const F=frame(x,z,rot),wood={tex:'wood',color:0x9a7650},dark={tex:'wood',color:0x6f563c};
    reserved.push([F(-w/2-1,-d/2-1),F(w/2+1,-d/2-1),F(w/2+1,d/2+1),F(-w/2-1,d/2+1)]);
    anchored(x,z,()=>{
      K.slab([F(-w/2-.4,-d/2-.4),F(w/2+.4,-d/2-.4),F(w/2+.4,d/2+.4),F(-w/2-.4,d/2+.4)],.08,{mat:'jamwon_pavers',thick:.5,ceil:false});
      for(const u of[-w/2,w/2])for(const v of[-d/2,d/2]){const q=F(u,v);K.box({x:q[0],y:.08,z:q[1],w:.16,h:2.55,d:.16,rotY:rot,mat:dark,solid:true});K.box({x:q[0],y:.08,z:q[1],w:.26,h:.18,d:.26,rotY:rot,mat:0x8f8d85,solid:false});}
      for(const v of[-d/2,d/2]){const q=F(0,v);K.box({x:q[0],y:2.6,z:q[1],w:w+.9,h:.2,d:.12,rotY:rot,mat:dark,solid:false});}
      for(let u=-w/2-.3;u<=w/2+.31;u+=.42){const q=F(u,0);K.box({x:q[0],y:2.8,z:q[1],w:.08,h:.16,d:d+1,rotY:rot,mat:wood,solid:false});}
      const P=(u,v,y)=>{const q=F(u,v);return[q[0],y,q[1]];};
      K.quad({tex:'wood',color:0xb9936b},[P(-w/2-.45,-d/2-.5,2.97),P(w/2+.45,-d/2-.5,2.97),P(w/2+.45,d/2+.5,2.97),P(-w/2-.45,d/2+.5,2.97)],[0,1,0]);
      K.quad({tex:'wood',color:0xa5825d},[P(-w/2-.45,d/2+.5,2.96),P(w/2+.45,d/2+.5,2.96),P(w/2+.45,-d/2-.5,2.96),P(-w/2-.45,-d/2-.5,2.96)],[0,-1,0]);
      for(const v of[-d/2+.55,d/2-.55]){const q=F(0,v);bench(q[0],q[1],rot+(v<0?0:Math.PI),.08);}
    });
  }
  // ---- A-frame picnic table ----
  function picnicTable(x,z,rot=0,y=0){const F=frame(x,z,rot),wood={tex:'wood',color:0xa9865e};
    const t=F(0,0);K.box({x:t[0],y:y+.72,z:t[1],w:1.8,h:.06,d:.78,rotY:rot,mat:wood,solid:true});
    for(const v of[-.72,.72]){const q=F(0,v);K.box({x:q[0],y:y+.42,z:q[1],w:1.8,h:.05,d:.28,rotY:rot,mat:wood,solid:false});}
    for(const u of[-.7,.7]){const a=F(u,-.78),b=F(u,-.22),c=F(u,.22),d=F(u,.78);beam([a[0],y,a[1]],[b[0],y+.72,b[1]],.04,0x6f563c);beam([d[0],y,d[1]],[c[0],y+.72,c[1]],.04,0x6f563c);beam([F(u,-.74)[0],y+.4,F(u,-.74)[1]],[F(u,.74)[0],y+.4,F(u,.74)[1]],.035,0x6f563c);}}
  // ---- park guide board with the map ----
  function guideMap(x,z,rot,title='잠원한강공원 종합안내'){const F=frame(x,z,rot);
    for(const u of[-1.25,1.25]){const q=F(u,0);K.box({x:q[0],y:0,z:q[1],w:.1,h:2.35,d:.1,rotY:rot,mat:C.post,solid:true});}
    const c=F(0,0);K.box({x:c[0],y:.75,z:c[1],w:2.4,h:1.45,d:.06,rotY:rot,mat:0x33423f,solid:false});
    const f=F(0,.035),P=(u,y)=>{const q=F(u,.036);return[q[0],y,q[1]];};
    K.quad('jamwon_parkmap',[P(-1.12,.82),P(1.12,.82),P(1.12,1.86),P(-1.12,1.86)],[Math.sin(rot),0,Math.cos(rot)]);
    sign(title,f[0],1.9,f[1],2.24,.26,rot,'#2f6f5a','#ffffff');
    const b=F(0,-.035);K.sign(['이용 안내','자전거 · 보행자 분리 통행','반려견 목줄 착용 · 쓰레기 되가져가기'],{x:b[0],y:.95,z:b[1],w:2.2,h:.95,rotY:rot+Math.PI,bg:'#f3f1e6',fg:'#26463c'});
  }
  // ---- drinking fountain ----
  function fountain(x,z,y=0){K.cyl({x,y,z,r:.2,h:.86,mat:0xa9a79d,seg:8});K.cyl({x,y:y+.86,z,r:.24,h:.06,mat:0xc9cdca,seg:10});rod([x,y+.9,z],[x+.08,y+1.02,z],.012,.012,0xdfe3e0,4);K.hpoly(0x8d8f88,disc(x,z,.6,10),y+.02);}
  // ---- outdoor exercise equipment (체력단련장) ----
  function fitness(poly){
    const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cz=poly.reduce((s,p)=>s+p[1],0)/poly.length,rot=.55,F=frame(cx,cz,rot),steel=0xdadfdc,yel=0xe9b53a,grn=0x3f8a5a;
    const P=(u,v,y)=>{const q=F(u,v);return[q[0],y,q[1]];},y=.05;
    // pull-up bars, three heights
    for(let i=0;i<4;i++)rod(P(-6+i*1.5,-3,y),P(-6+i*1.5,-3,[2.4,2.4,2.1,1.8][i]+y),.045,.045,grn,6);
    for(let i=0;i<3;i++)rod(P(-6+i*1.5,-3,[2.3,2.0,1.7][i]+y),P(-4.5+i*1.5,-3,[2.3,2.0,1.7][i]+y),.022,.022,steel,5);
    // parallel bars
    for(const v of[-.28,.28]){for(const u of[1,3.2])rod(P(u,-3+v,y),P(u,-3+v,1.4),.04,.04,grn,6);rod(P(.7,-3+v,1.4),P(3.5,-3+v,1.4),.025,.025,steel,5);}
    // waist twisters: post with three discs
    {const c=P(-4,1.2,y);rod(c,[c[0],1.25,c[2]],.06,.06,yel,6);for(let k=0;k<3;k++){const a=k*2.094,q=F(-4+Math.cos(a)*.75,1.2+Math.sin(a)*.75);K.cyl({x:q[0],y:y+.12,z:q[1],r:.24,h:.04,mat:0x4b5653,seg:10});rod([q[0],y,q[1]],[q[0],y+.12,q[1]],.03,.03,steel,4);rod([c[0],1.2,c[2]],[q[0]+(c[0]-q[0])*.55,1.2,q[1]+(c[2]-q[1])*.55],.02,.02,yel,4);}}
    // air walkers: frame with two swinging foot bars
    for(const u0 of[-.6,1.3]){for(const v of[-.3,.3]){rod(P(u0,1+v,y),P(u0,1+v,1.5),.04,.04,yel,6);rod(P(u0,1+v,1.4),P(u0+.12*(v>0?1:-1),1+v,.3),.022,.022,steel,4);const f=P(u0+.12*(v>0?1:-1),1+v,.26);K.box({x:f[0],y:f[1],z:f[2],w:.34,h:.04,d:.14,rotY:rot,mat:0x333b39,solid:false});}
      rod(P(u0,.7,1.5),P(u0,1.3,1.5),.04,.04,yel,6);rod(P(u0-.3,1,1.15),P(u0+.3,1,1.15),.02,.02,steel,4);rod(P(u0-.3,1,y),P(u0-.3,1,1.15),.03,.03,yel,5);}
    // inclined sit-up benches
    for(const u0 of[3.6,5]){K.quad(0x3a6f96,[P(u0-.25,.2,.25),P(u0+.25,.2,.25),P(u0+.25,2,.75),P(u0-.25,2,.75)],[0,1,0]);K.quad(0x2b3230,[P(u0-.25,2,.72),P(u0+.25,2,.72),P(u0+.25,.2,.22),P(u0-.25,.2,.22)],[0,-1,0]);
      for(const du of[-.25,.25]){rod(P(u0+du,2,y),P(u0+du,2,.75),.03,.03,grn,5);rod(P(u0+du,.2,y),P(u0+du,.2,.55),.03,.03,grn,5);}rod(P(u0-.25,.2,.55),P(u0+.25,.2,.55),.025,.025,steel,5);}
    const b=P(-7.2,2.6,0);box(b[0],0,b[2],.08,2,.08,C.post);sign(['체력단련장 이용 안내','준비운동 후 이용 · 어린이는 보호자와 함께'],b[0],1.45,b[2],1.8,.7,rot+Math.PI/2,'#2f6f5a','#ffffff');
    for(const[u,v]of[[-2,3.4],[2.5,3.6]]){const q=F(u,v);bench(q[0],q[1],rot+Math.PI);}
  }
  // ---- 제6주차장: one row of bays on the river side of the park road (잠원로, OSM 799014359) ----
  function parkingSix(){
    const segs=[[[284,-1331],[338,-1383],30,72],[[346,-1390],[385,-1432],4,54]];
    K.texture('jamwon_lot',128,128,(g,w,h)=>{const r=K.rand(940);g.fillStyle='#6f716d';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=i%2?'#ffffff0d':'#1820200e';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}},[3,3]);
    const cars=[];
    segs.forEach(([a,b,s0,s1],si)=>{
      const L=len(a,b),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,rx=uz,rz=-ux,Pt=(s,o)=>[a[0]+ux*s+rx*o,a[1]+uz*s+rz*o];
      const apron=[Pt(s0,2.7),Pt(s1,2.7),Pt(s1,9.2),Pt(s0,9.2)];
      slab(apron,.045,'jamwon_lot');reserved.push([Pt(s0-1,3),Pt(s1+1,3),Pt(s1+1,11.5),Pt(s0-1,11.5)]);
      const n=Math.floor((s1-s0)/2.5);
      for(let i=0;i<=n;i++){const s=s0+i*2.5;paint(Pt(s,3.9),Pt(s,9),.12,.06);}
      paint(Pt(s0,9),Pt(s0+n*2.5,9),.12,.06);
      for(let i=0;i<n;i++){const s=s0+(i+.5)*2.5,w=Pt(s,8.35);K.box({x:w[0],y:.045,z:w[1],w:1.7,h:.11,d:.16,rotY:Math.atan2(uz,ux)*-1,mat:0xd9c23a,solid:false});
        const dis=si===0&&i<2;if(dis){K.hpoly(0x2f6fb0,[Pt(s-1.15,4),Pt(s+1.15,4),Pt(s+1.15,8.9),Pt(s-1.15,8.9)],.055);K.floorText('장애인',{x:Pt(s,6.4)[0],y:.062,z:Pt(s,6.4)[1],w:1.6,h:.9,rotY:Math.atan2(rx,rz),fg:'#ffffff'});}
        else if((i*7+si*3)%5!==0)cars.push([Pt(s,6.3),Math.atan2(rx,rz)+((i+si)%3===0?Math.PI:0),i+si*40]);}
      // Granite kerb and a hedge behind the bays; a lamp every eighth bay.
      const k0=Pt(s0,9.35),k1=Pt(s1,9.35);K.box({x:(k0[0]+k1[0])/2,y:0,z:(k0[1]+k1[1])/2,w:s1-s0,h:.16,d:.18,rotY:-Math.atan2(uz,ux),mat:C.granite,solid:false});
      G.hedge(Pt(s0+.5,10.1),Pt(s1-.5,10.1),.8,.9);
      for(let s=s0+5;s<s1;s+=20){const q=Pt(s,9.7);lamp(q[0],q[1],false,0,.5,5.4);}
      if(si===0){const q=Pt(s0-1.2,5.2);box(q[0],0,q[1],.09,2.6,.09,C.post);sign(['잠원 제6주차장','신잠원나들목 · 공영주차장'],q[0],2.05,q[1],2.1,.7,Math.atan2(-ux,-uz),'#285480','#ffffff');
        const m=Pt(s0+6,9.75);K.box({x:m[0],y:0,z:m[1],w:.7,h:1.7,d:.5,rotY:-Math.atan2(uz,ux),mat:0x2f5d86,solid:true});sign(['무인정산기','사전정산'],m[0]-rx*.26,1.25,m[1]-rz*.26,.6,.36,Math.atan2(-rx,-rz),'#f4d23c','#272a25');}
    });
    zone('잠원 제6주차장',[[296,-1354],[338,-1379],[385,-1429],[378,-1440],[330,-1393],[288,-1362]],0,'1F','신잠원나들목 부근 노상 주차',5);
    K.detail({name:'잠원 제6주차장 차량',floor:'1F',rect:[285,-1445,392,-1345],y0:-1,y1:4},()=>{
      const paints=[0xe1e3d9,0x667783,0x303a3f,0xa8c9bd,0xc6c9c2,0x8a2f2f,0x2f4f7a];
      for(const[p,yaw,i]of cars)K.vehicle({x:p[0],y:.045,z:p[1],rotY:yaw,kind:'car',color:paints[i%paints.length]});
    });
  }
  // ---- east end: bicycle rental point and the 잠원2호 store (both at the tourism-map pins) ----
  function eastServices(){
    const rental=rect(1112,-2371,1144,-2356);zone('잠원 자전거 대여소',rental,0,'1F','한남대교 남단 상류');
    slab(rect(1112,-2371,1144,-2357),.03,'jamwon_pavers');strip([1117.5,-2369],[1106.5,-2395],3,.04,'jamwon_pavers');paths.push([[1117.5,-2369],[1106.5,-2395],4]);reserved.push(rect(1090,-2392,1146,-2354));
    anchored(1121,-2364,()=>{
      K.box({x:1121,y:0,z:-2364,w:6,h:2.8,d:3.8,mat:0x9ca99d,solid:true});sign('자전거 대여소',1121,2.3,-2361.9,5,.65);box(1121,1.0,-2362.08,4.4,.9,.04,0x405650);box(1121,.95,-2361.9,4.6,.05,.4,0x6f7a70);box(1121,2.8,-2364,6.4,.2,4.4,0x456962);
      sign(['1시간 3,000원부터','신분증 지참 · 09:00 ~ 일몰'],1121,1.55,-2362.05,2.6,.5,0,'#f3f1e6','#26463c');
    });
    bikeStands(1134,-2364,0,10,.03,1);
    K.detail({name:'잠원 자전거 대여소',floor:'1F',rect:[1090,-2374,1145,-2324],y0:0,y1:5},()=>{for(let row=0;row<2;row++)for(let i=0;i<13;i++)bicycle(1127+i*.95,-2366.5+row*3.6,Math.PI/2,.04,[0x9ba66c,0x5b8191,0xc78359][i%3]);});
    // Store: single-storey glazed front toward the riverside lanes.
    const rot=-2.67,F=frame(1104,-2379,rot),R=(u0,v0,u1,v1)=>[F(u0,v0),F(u1,v0),F(u1,v1),F(u0,v1)],W=5.5,D=3.2,H=3.3,fp=R(-W,-D,W,D);
    anchored(1104,-2379,()=>{
      K.slab(R(-W-1,-D-.6,W+1,D+6),.05,{mat:'jamwon_pavers',thick:.5,ceil:false});
      K.slab(fp,.1,{mat:'tile',thick:.1,ceil:false});const door=F(2.4,D);
      K.polyWalls(fp,-.5,H,{mat:0xeceae0,inner:0xf4f2ea,thick:.2,openings:[{x:door[0],z:door[1],w:1.8,y0:.1,y1:2.3}]});
      K.slab(R(-W-.4,-D-.4,W+.4,D+1.6),H,{mat:0x3f4c49,under:0xf1eee3,thick:.2,walk:false,ceil:false});K.phys.addCeiling(R(-W+.4,-D+.4,W-.4,D-.4),H,{});
      const g=F(-1.6,D+.12);K.box({x:g[0],y:.7,z:g[1],w:5.6,h:1.7,d:.04,rotY:rot,mat:'glass',solid:false});
      const s=F(0,D+.13);sign('세븐일레븐 한강잠원2호점',s[0],2.62,s[1],8.2,.6,rot,'#f8f7ed','#176843');
      for(const[c,h]of[[0xe15d39,2.52],[0xf4a547,2.44],[0x24834c,2.36]]){const q=F(0,D+.13);K.box({x:q[0],y:h,z:q[1],w:10.6,h:.07,d:.03,rotY:rot,mat:c,solid:false});}
      for(const[u,v]of[[-3,D+3.4],[1,D+4]]){const q=F(u,v);picnicTable(q[0],q[1],rot,.05);}
      const bq=F(4.8,D+.6);bins(bq[0],bq[1],rot,.05);
    });
    K.zone({name:'세븐일레븐 한강잠원2호점',poly:fp,y0:-.3,y1:3.4,floor:'1F',sub:'편의점',priority:6});
    {const q=F(0,D+2.5);K.streetLight?.(q[0],2.6,q[1],.4);J.posts.push(q);}
    K.detail({name:'세븐일레븐 한강잠원2호점 내부',floor:'1F',poly:fp,y0:-.3,y1:3.4},()=>anchored(1104,-2379,()=>{
      const c=F(-3.9,1.6);K.box({x:c[0],y:.1,z:c[1],w:2.2,h:.95,d:.7,rotY:rot,mat:0xc5b795,solid:true});sign('계산대',c[0],2.1,c[1],1.4,.3,rot);
      for(const u of[-1.5,1,3.4]){const q=F(u,-.6);K.box({x:q[0],y:.1,z:q[1],w:.9,h:1.4,d:3.2,rotY:rot,mat:0xd6d0bb,solid:true});for(let h=0;h<3;h++)for(let j=0;j<6;j++){const b=F(u,-1.9+j*.52);K.box({x:b[0],y:.32+h*.42,z:b[1],w:.98,h:.26,d:.34,rotY:rot,mat:[0x9daf61,0xdd8b66,0xdfbd67,0x6f9fc0][(j+h)%4],solid:false});}}
      for(let i=0;i<4;i++){const q=F(-4.6+i*2.2,-D+.5);K.box({x:q[0],y:.1,z:q[1],w:2,h:2.1,d:.7,rotY:rot,mat:0xe9ece8,solid:true});}
      for(const u of[-3,0,3]){const q=F(u,0);K.box({x:q[0],y:H-.26,z:q[1],w:1.6,h:.04,d:.3,rotY:rot,mat:'emit',solid:false});}
      const p=F(-3.9,.9);K.person(p[0],.1,p[1],{rotY:rot,shirt:0x1f7a4a,pants:0x2e3432});
    }));
    spawn('세븐일레븐 잠원2호 · 자전거 대여소',F(1,D+3)[0],.05,F(1,D+3)[1],Math.round((rot+Math.PI)*180/Math.PI+360)%360);
  }
  return {toilet,kiosk,shelter,picnicTable,guideMap,fountain,fitness,parkingSix,eastServices};
}
