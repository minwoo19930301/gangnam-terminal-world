// Sports ground on the flat terrace between the pool and 잠원나들목: two tennis courts, two basketball
// courts, a futsal pitch and two badminton courts, with fences, nets, masts, benches and boards.
// 잠원한강공원 has these kinds of courts, but the research file holds no surveyed position or count for
// them: the layout here is an estimate (see data/research/jamwon_hangang.json notes). Line dimensions are
// the governing bodies' standard ones (ITF, FIBA, futsal 40 x 20 m, BWF).
export function sportsGround(K,J,G){
  const {C,frame,mix,len,band,paint,arc,box,rod,beam,sign,slab,zone,spawn,bench,bins,cutouts,reserved,paths,strip,lit}=J;
  const ROT=.856,F=frame(447,-1698,ROT);            // a: along the park (north-east), p: inland
  const R=(a0,p0,a1,p1)=>[F(a0,p0),F(a1,p0),F(a1,p1),F(a0,p1)];
  const LINE=0xf4f2e6,Y=.05;
  const line=(a0,p0,a1,p1,w=.05,y=Y+.012,col=LINE)=>paint(F(a0,p0),F(a1,p1),w,y,col);
  const circle=(a,p,r,t0,t1,w=.05,y=Y+.012,col=LINE)=>{const c=F(a,p);arc(c[0],c[1],r,t0-ROT,t1-ROT,w,y,col);};
  K.texture('jamwon_chainlink',64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#c9d0cc';g.lineWidth=2.2;for(let i=-64;i<=128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.stroke();g.beginPath();g.moveTo(i+64,0);g.lineTo(i,64);g.stroke();}},[1,1],{transparent:true,doubleSide:true});
  K.texture('jamwon_net',64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#22262a';g.lineWidth=2;for(let i=0;i<=64;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(64,i);g.stroke();}},[1,1],{transparent:true,doubleSide:true});
  K.texture('jamwon_goalnet',64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#f3f3ee';g.lineWidth=2.4;for(let i=0;i<=64;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(64,i);g.stroke();}},[1,1],{transparent:true,doubleSide:true});
  K.texture('jamwon_acrylic',128,128,(g,w,h)=>{g.fillStyle='#cfcfcf';g.fillRect(0,0,w,h);const r=K.rand(71);for(let i=0;i<2400;i++){g.fillStyle=i%2?'#ffffff10':'#00000012';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}},[2,2]);
  K.texture('jamwon_turf',128,128,(g,w,h)=>{g.fillStyle='#4f8a48';g.fillRect(0,0,w,h);g.fillStyle='#5a964f';g.fillRect(0,0,w/2,h);const r=K.rand(9);for(let i=0;i<3000;i++){g.fillStyle=i%2?'#ffffff0c':'#0b2a0b1c';g.fillRect(r()*w,r()*h,1,2+r()*2);}},[8,8]);
  const hard=c=>({tex:'jamwon_acrylic',color:c});
  // Chain-link run: posts, top and bottom rails, mesh card and a thin collision wall. gates: [[t0,t1]] openings along the run.
  function fence(a,b,h=3,gates=[],y=Y){
    const L=len(a,b),n=Math.max(1,Math.round(L/3)),col=0x56695f;
    for(let i=0;i<=n;i++){const p=mix(a,b,i/n);rod([p[0],y-.05,p[1]],[p[0],y+h,p[1]],.038,.038,col,5);}
    const runs=[];let t=0;for(const[g0,g1]of gates.slice().sort((u,v)=>u[0]-v[0])){if(g0>t)runs.push([t,g0]);t=g1;}if(t<L)runs.push([t,L]);
    for(const[s0,s1]of runs){const p=mix(a,b,s0/L),q=mix(a,b,s1/L),l=s1-s0;
      K.quad('jamwon_chainlink',[[p[0],y+.05,p[1]],[q[0],y+.05,q[1]],[q[0],y+h,q[1]],[p[0],y+h,p[1]]],[-(b[1]-a[1])/L,0,(b[0]-a[0])/L],[[0,0],[l/.6,0],[l/.6,h/.6],[0,h/.6]]);
      for(const hh of[.05,h])beam([p[0],y+hh,p[1]],[q[0],y+hh,q[1]],.022,col);
      K.phys.addWall(p[0],p[1],q[0],q[1],y,y+h,.04,'jamwon_hangang');}
    for(const[g0,g1]of gates)for(const s of[g0,g1]){const p=mix(a,b,s/L);rod([p[0],y-.05,p[1]],[p[0],y+2.2,p[1]],.045,.045,col,5);}
  }
  function fenceBox(a0,p0,a1,p1,h,gates={}){ // gates: {s:[[t0,t1]],n:..,w:..,e:..} measured along each side
    fence(F(a0,p0),F(a1,p0),h,gates.s||[]);fence(F(a1,p0),F(a1,p1),h,gates.e||[]);fence(F(a1,p1),F(a0,p1),h,gates.n||[]);fence(F(a0,p1),F(a0,p0),h,gates.w||[]);
  }
  // Light mast: tapered pole, cross arm, three floodlight heads. Registered as one park lamp so the courts are lit at night.
  function mast(a,p,toward,h=8.5){const q=F(a,p),t=F(a+toward[0],p+toward[1]),dx=t[0]-q[0],dz=t[1]-q[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
    K.cyl({x:q[0],y:0,z:q[1],r:.2,h:.35,mat:0x9a9c95,seg:8});rod([q[0],.3,q[1]],[q[0],h,q[1]],.1,.06,0x59665f,7);
    beam([q[0]+uz*1.1,h-.15,q[1]-ux*1.1],[q[0]-uz*1.1,h-.15,q[1]+ux*1.1],.045,0x59665f);
    for(const s of[-.9,0,.9]){const x=q[0]-uz*s+ux*.22,z=q[1]+ux*s+uz*.22,rot=Math.atan2(ux,uz);K.box({x,y:h-.42,z,w:.5,h:.34,d:.2,rotY:rot,mat:0x2d3634,solid:false});K.box({x:x+ux*.105,y:h-.39,z:z+uz*.105,w:.42,h:.27,d:.02,rotY:rot,mat:'emit',solid:false});}
    K.streetLight?.(q[0]+ux*1.5,h-.4,q[1]+uz*1.5,.7);J.posts.push([q[0],q[1]]);
    K.phys.addPolyWalls(J.disc(q[0],q[1],.2,6),0,2.2,.02,'jamwon_hangang');
  }
  const whole=R(-52,53,112,99);reserved.push(whole);
  zone('잠원한강공원 체육시설',whole,0,'1F','테니스장 · 농구장 · 풋살장 · 배드민턴장',10);

  // ---- service walk along the river side of the courts, with two links down to the riverside lanes ----
  const walk=[F(-56,55.2),F(112,55.2),F(150,54),F(205.4,50.7)];
  for(let i=1;i<walk.length;i++){strip(walk[i-1],walk[i],3,.05,'jamwon_pavers');paths.push([walk[i-1],walk[i],3.6]);lit.push([walk[i-1],walk[i],2.3]);}
  for(const a of[-4,88]){const top=F(a,53.7),foot=F(a+10,4.25);strip(top,F(a+8,12),2.4,.05,'jamwon_pavers');strip(F(a+8,12),foot,2.4,.05,'jamwon_pavers',.06);paths.push([top,foot,3]);}

  // ---- tennis: 2 courts, 23.77 x 10.97 m, run-off 6.4 m behind the baselines and 3.66 m at the sides ----
  {const a0=-50,a1=-13.4,p0=58,p1=94.6;
    K.slab(R(a0,p0,a1,p1),Y,{mat:hard(0x5c8a66),thick:.12,ceil:false});
    for(let k=0;k<2;k++){
      const ca=(a0+a1)/2,cp=p0+9.15+k*18.3,hl=23.77/2,hw=10.97/2,sw=8.23/2;
      K.hpoly(hard(0x3f7598),R(ca-hl,cp-hw,ca+hl,cp+hw),Y+.006);
      for(const s of[-1,1]){line(ca-hl,cp+s*hw,ca+hl,cp+s*hw);line(ca-hl,cp+s*sw,ca+hl,cp+s*sw);       // doubles and singles side lines
        line(ca+s*hl,cp-hw,ca+s*hl,cp+hw,.1);                                                             // baseline (10 cm)
        line(ca+s*6.4,cp-sw,ca+s*6.4,cp+sw);line(ca+s*hl,cp,ca+s*(hl-.1),cp,.05);}                        // service line, centre mark
      line(ca-6.4,cp,ca+6.4,cp);                                                                          // centre service line
      // Net: posts .914 m outside the doubles lines, 1.07 m at the posts and .914 m at the centre strap.
      const A=F(ca,cp-hw-.914),B=F(ca,cp+hw+.914),M=F(ca,cp);
      for(const q of[A,B])rod([q[0],Y,q[1]],[q[0],Y+1.1,q[1]],.04,.04,0x2f3b39,6);
      for(const[u,v,hu,hv]of[[A,M,1.07,.914],[M,B,.914,1.07]]){K.quad('jamwon_net',[[u[0],Y+.06,u[1]],[v[0],Y+.06,v[1]],[v[0],Y+hv-.05,v[1]],[u[0],Y+hu-.05,u[1]]],[1,0,0],[[0,0],[len(u,v)/.25,0],[len(u,v)/.25,3.6],[0,3.6]]);
        beam([u[0],Y+hu-.025,u[1]],[v[0],Y+hv-.025,v[1]],.028,0xf3f1e8);}
      box(M[0],Y,M[1],.05,.914,.05,0xf3f1e8);K.phys.addWall(A[0],A[1],B[0],B[1],Y,Y+1,.03,'jamwon_hangang');
      // Umpire chair and a players' bench on the river side of each court.
      const u=F(ca+.9,cp-hw-1.6);for(const d of[-.3,.3]){rod([u[0]+d,Y,u[1]-.3],[u[0]+d*.7,Y+1.75,u[1]],.025,.025,0xdfe2dc,5);rod([u[0]+d,Y,u[1]+.3],[u[0]+d*.7,Y+1.75,u[1]],.025,.025,0xdfe2dc,5);}
      K.box({x:u[0],y:Y+1.75,z:u[1],w:.5,h:.06,d:.5,rotY:ROT,mat:0x2f6b56,solid:false});
      const b=F(ca-5.5,cp-hw-2.4);bench(b[0],b[1],ROT+Math.PI,Y);
    }
    line(a0+.4,p0+18.3,a1-.4,p0+18.3,.06,Y+.012,0x4b755a);
    fenceBox(a0,p0,a1,p1,4,{s:[[16.8,18.3]]});
    // Windscreen cloth on the lower half of the two end fences.
    for(const a of[a0+.04,a1-.04]){const u=F(a,p0+.3),v=F(a,p1-.3);K.quad({tex:'jamwon_net',color:0x2c5a44},[[u[0],Y+.1,u[1]],[v[0],Y+.1,v[1]],[v[0],Y+2,v[1]],[u[0],Y+2,u[1]]],[1,0,0],[[0,0],[240,0],[240,14],[0,14]]);}
    for(const[a,p,t]of[[a0+.6,p0+.6,[1,1]],[a1-.6,p0+.6,[-1,1]],[a0+.6,p1-.6,[1,-1]],[a1-.6,p1-.6,[-1,-1]]])mast(a,p,t);
    const s=F((a0+a1)/2-4,p0-.12);sign(['잠원 테니스장','이용시간 06:00 ~ 22:00 · 사전 예약제'],s[0],2.3,s[1],3.4,.8,ROT+Math.PI,'#235a48','#ffffff');
    K.zone({name:'잠원 테니스장',poly:R(a0,p0,a1,p1),y0:-.2,y1:6,floor:'1F',sub:'하드코트 2면',priority:5});
  }
  // ---- basketball: 2 courts 28 x 15 m (FIBA) ----
  {const a0=-7,a1=27,p0=58,p1=97;
    K.slab(R(a0,p0,a1,p1),Y,{mat:hard(0x587f62),thick:.12,ceil:false});
    for(let k=0;k<2;k++){
      const ca=(a0+a1)/2,cp=p0+10+k*19,hl=14,hw=7.5;
      K.hpoly(hard(0xb0714f),R(ca-hl,cp-hw,ca+hl,cp+hw),Y+.006);
      line(ca-hl,cp-hw,ca+hl,cp-hw);line(ca-hl,cp+hw,ca+hl,cp+hw);line(ca-hl,cp-hw,ca-hl,cp+hw);line(ca+hl,cp-hw,ca+hl,cp+hw);line(ca,cp-hw,ca,cp+hw);
      circle(ca,cp,1.8,0,Math.PI*2);
      for(const s of[-1,1]){
        const base=ca+s*hl,hoop=base-s*1.575;
        K.hpoly(hard(0x3e6f8e),R(Math.min(base,base-s*5.8),cp-2.45,Math.max(base,base-s*5.8),cp+2.45),Y+.009);
        line(base,cp-2.45,base-s*5.8,cp-2.45);line(base,cp+2.45,base-s*5.8,cp+2.45);line(base-s*5.8,cp-2.45,base-s*5.8,cp+2.45); // key 4.9 x 5.8
        circle(base-s*5.8,cp,1.8,s>0?Math.PI/2:-Math.PI/2,s>0?Math.PI*1.5:Math.PI/2);                                        // free-throw semicircle
        // Three-point line: 6.75 m arc from the hoop centre, straight .9 m inside each side line.
        const t=Math.acos((hw-.9)/6.75)-Math.PI/2,run=Math.sqrt(6.75*6.75-(hw-.9)*(hw-.9));
        line(base,cp-hw+.9,hoop-s*run,cp-hw+.9);line(base,cp+hw-.9,hoop-s*run,cp+hw-.9);
        circle(hoop,cp,6.75,(s>0?Math.PI:0)+t,(s>0?Math.PI:0)-t);
        circle(hoop,cp,1.25,s>0?Math.PI/2:-Math.PI/2,s>0?Math.PI*1.5:Math.PI/2);                                               // no-charge semicircle
        // Goal: post behind the baseline, arm, 1.8 x 1.05 m board 1.2 m inside, rim at 3.05 m.
        const post=F(base+s*1,cp),bp=F(base-s*1.2,cp),rim=F(hoop,cp),top=[post[0],Y+3.55,post[1]];
        rod([post[0],Y,post[1]],top,.09,.075,0x33413e,7);rod(top,[bp[0],Y+3.45,bp[1]],.06,.05,0x33413e,6);
        K.box({x:bp[0],y:Y+2.9,z:bp[1],w:.05,h:1.05,d:1.8,rotY:ROT,mat:0xf1f0ea,solid:false});
        const f=F(base-s*1.228,cp);K.box({x:f[0],y:Y+3.05,z:f[1],w:.012,h:.45,d:.59,rotY:ROT,mat:0xc9482f,solid:false});K.box({x:f[0]-Math.cos(ROT)*s*.002,y:Y+3.1,z:f[1]+Math.sin(ROT)*s*.002,w:.014,h:.35,d:.49,rotY:ROT,mat:0xf1f0ea,solid:false});
        for(let j=0;j<12;j++){const u=j*Math.PI/6,v=(j+1)*Math.PI/6;beam([rim[0]+Math.cos(u)*.23,Y+3.05,rim[1]+Math.sin(u)*.23],[rim[0]+Math.cos(v)*.23,Y+3.05,rim[1]+Math.sin(v)*.23],.012,0xe0582f);
          K.quad('jamwon_goalnet',[[rim[0]+Math.cos(u)*.23,Y+3.04,rim[1]+Math.sin(u)*.23],[rim[0]+Math.cos(v)*.23,Y+3.04,rim[1]+Math.sin(v)*.23],[rim[0]+Math.cos(v)*.14,Y+2.62,rim[1]+Math.sin(v)*.14],[rim[0]+Math.cos(u)*.14,Y+2.62,rim[1]+Math.sin(u)*.14]],[Math.cos(u),0,Math.sin(u)]);}
        K.phys.addPolyWalls(J.disc(post[0],post[1],.12,6),0,3,.02,'jamwon_hangang');
      }
    }
    // Ball-stop fences behind the four baselines only; the long sides stay open to the walk.
    fence(F(a0,p0),F(a0,p1),3);fence(F(a1,p0),F(a1,p1),3);
    mast(a0+.5,p0+19.5,[1,0]);mast(a1-.5,p0+19.5,[-1,0]);
    for(const p of[p0+.9,p1-.9]){const b=F((a0+a1)/2-6,p),c=F((a0+a1)/2+6,p);bench(b[0],b[1],p<70?ROT+Math.PI:ROT,Y);bench(c[0],c[1],p<70?ROT+Math.PI:ROT,Y);}
    const s=F((a0+a1)/2,p0-.6);box(s[0],0,s[1],.07,2.2,.07,C.post);sign(['잠원 농구장','야간 조명 22:00 소등'],s[0],1.85,s[1],2.4,.6,ROT+Math.PI,'#8b4a2e','#ffffff');
    K.zone({name:'잠원 농구장',poly:R(a0,p0,a1,p1),y0:-.2,y1:6,floor:'1F',sub:'전면 코트 2면',priority:5});
  }
  // ---- futsal 40 x 20 m on synthetic turf, ball-stop cage ----
  {const a0=33,a1=81,p0=58,p1=84,ca=57,cp=71,hl=20,hw=10,w=.08;
    K.slab(R(a0,p0,a1,p1),Y,{mat:'jamwon_turf',thick:.12,ceil:false});
    line(ca-hl,cp-hw,ca+hl,cp-hw,w);line(ca-hl,cp+hw,ca+hl,cp+hw,w);line(ca-hl,cp-hw,ca-hl,cp+hw,w);line(ca+hl,cp-hw,ca+hl,cp+hw,w);line(ca,cp-hw,ca,cp+hw,w);
    circle(ca,cp,3,0,Math.PI*2,w);K.hpoly(LINE,J.disc(...F(ca,cp),.12,10),Y+.012);
    for(const s of[-1,1]){
      const g=ca+s*hl;
      // Penalty area: quarter circles of 6 m round each post joined by a 3.16 m line; marks at 6 m and 10 m.
      circle(g,cp-1.5,6,s>0?Math.PI:-Math.PI/2,s>0?Math.PI*1.5:0,w);circle(g,cp+1.5,6,s>0?Math.PI/2:0,s>0?Math.PI:Math.PI/2,w);line(g-s*6,cp-1.58,g-s*6,cp+1.58,w);
      for(const d of[6,10])K.hpoly(LINE,J.disc(...F(g-s*d,cp),.1,8),Y+.013);
      for(const c of[-1,1])circle(g,cp+c*hw,.25,0,Math.PI*2,w);
      // Goal 3 x 2 m with net.
      const A=F(g,cp-1.5),B=F(g,cp+1.5),A2=F(g+s*1,cp-1.5),B2=F(g+s*1,cp+1.5),col=0xf4f3ee;
      for(const q of[A,B])rod([q[0],Y,q[1]],[q[0],Y+2,q[1]],.04,.04,col,6);rod([A[0],Y+2,A[1]],[B[0],Y+2,B[1]],.04,.04,col,6);
      for(const[q,r]of[[A,A2],[B,B2]]){rod([q[0],Y+2,q[1]],[r[0],Y+.02,r[1]],.02,.02,col,4);}
      K.quad('jamwon_goalnet',[[A[0],Y+2,A[1]],[B[0],Y+2,B[1]],[B2[0],Y+.03,B2[1]],[A2[0],Y+.03,A2[1]]],[s*Math.cos(ROT),.5,-s*Math.sin(ROT)],[[0,0],[12,0],[12,8],[0,8]]);
      for(const[q,r]of[[A,A2],[B,B2]])K.triangle('jamwon_goalnet',[[q[0],Y+2,q[1]],[q[0],Y+.03,q[1]],[r[0],Y+.03,r[1]]],[0,0,1],[[0,8],[0,0],[4,0]]);
    }
    fenceBox(a0,p0,a1,p1,4,{s:[[22.5,24.3]]});
    for(const[a,p,t]of[[a0+.6,p0+.6,[1,1]],[a1-.6,p0+.6,[-1,1]],[a0+.6,p1-.6,[1,-1]],[a1-.6,p1-.6,[-1,-1]]])mast(a,p,t);
    for(const a of[ca-8,ca+8]){const b=F(a,p0+1.2);bench(b[0],b[1],ROT+Math.PI,Y);}
    const s=F(ca-6,p0-.12);sign(['잠원 풋살장','인조잔디 · 축구화 스터드 금지'],s[0],2.3,s[1],3.2,.8,ROT+Math.PI,'#2f6a3a','#ffffff');
    K.zone({name:'잠원 풋살장',poly:R(a0,p0,a1,p1),y0:-.2,y1:6,floor:'1F',sub:'인조잔디 40 × 20 m',priority:5});
  }
  // ---- badminton: 2 courts 13.4 x 6.1 m ----
  {const a0=33,a1=81,p0=87.5,p1=98;K.slab(R(a0,p0,a1,p1),Y,{mat:hard(0x4f8068),thick:.12,ceil:false});
    for(let k=0;k<2;k++){const ca=45+k*24,cp=92.7,hl=6.7,hw=3.05,w=.04;
      K.hpoly(hard(0x3c8a6e),R(ca-hl,cp-hw,ca+hl,cp+hw),Y+.006);
      for(const s of[-1,1]){line(ca-hl,cp+s*hw,ca+hl,cp+s*hw,w);line(ca-hl,cp+s*(hw-.46),ca+hl,cp+s*(hw-.46),w);      // doubles / singles side lines
        line(ca+s*hl,cp-hw,ca+s*hl,cp+hw,w);line(ca+s*(hl-.76),cp-hw,ca+s*(hl-.76),cp+hw,w);                         // back boundary, doubles long service
        line(ca+s*1.98,cp-hw,ca+s*1.98,cp+hw,w);line(ca+s*1.98,cp,ca+s*hl,cp,w);}                                    // short service line, centre line
      const A=F(ca,cp-hw),B=F(ca,cp+hw);for(const q of[A,B])rod([q[0],Y,q[1]],[q[0],Y+1.55,q[1]],.03,.03,0x2f3b39,6);
      K.quad('jamwon_net',[[A[0],Y+.79,A[1]],[B[0],Y+.79,B[1]],[B[0],Y+1.53,B[1]],[A[0],Y+1.53,A[1]]],[1,0,0],[[0,0],[40,0],[40,5],[0,5]]);
      beam([A[0],Y+1.535,A[1]],[B[0],Y+1.535,B[1]],.02,0xf3f1e8);K.phys.addWall(A[0],A[1],B[0],B[1],Y,Y+1.5,.03,'jamwon_hangang');
    }
    const s=F(57,p0-.5);box(s[0],0,s[1],.07,1.9,.07,C.post);sign('배드민턴장',s[0],1.6,s[1],1.8,.42,ROT+Math.PI,'#2c6f5a','#ffffff');
    K.zone({name:'잠원 배드민턴장',poly:R(a0,p0,a1,p1),y0:-.2,y1:5,floor:'1F',sub:'야외 코트 2면',priority:5});
  }
  // ---- planting, seats and a guide board round the courts ----
  for(let a=-48;a<=108;a+=9.5)if(Math.abs(a-(-4))>4&&Math.abs(a-88)>4)K.tree(...F(a+(a%2?1:-1),101.5+((a*7)%5)*.5),{h:8.5+((a*3)%4),kind:a%19<9?'zelkova':'plane'});
  G.hedge(F(-52,57.1),F(-34.5,57.1),.7,.85);G.hedge(F(-31,57.1),F(-10,57.1),.7,.85);G.hedge(F(29.6,58),F(29.6,97),.8,.9);
  for(const a of[-9.6,-11.2])for(let p=60;p<96;p+=5.2)G.shrub(...F(a+((p*3)%2)*.3,p),.9,1,0);
  const board=F(-2,56.9);for(const d of[-1.15,1.15]){const q=F(-2+d,56.9);box(q[0],0,q[1],.09,2.3,.09,C.post);}
  sign(['잠원한강공원 체육시설 안내','① 테니스장  ② 농구장  ③ 풋살장  ④ 배드민턴장','예약 · 문의: 서울시 공공서비스예약, 한강사업본부 잠원안내센터'],board[0],1.55,board[1],2.3,1.2,ROT+Math.PI,'#f3f1e6','#26463c');
  for(const a of[-30,10,50,74]){const b=F(a,56.9);bench(b[0],b[1],ROT);}
  for(const a of[-20,30,84])bins(...F(a,56.9),ROT);
  // Drinking fountain (granite pedestal, steel bowl) at the foot of the basketball courts.
  {const q=F(29.5,56.4);K.cyl({x:q[0],y:0,z:q[1],r:.2,h:.86,mat:0xa9a79d,seg:8});K.cyl({x:q[0],y:.86,z:q[1],r:.24,h:.06,mat:0xc9cdca,seg:10});rod([q[0],.9,q[1]],[q[0]+.08,1.02,q[1]],.012,.012,0xdfe3e0,4);}
  spawn('잠원 체육시설 · 농구장 앞',...[F(10,54.6)[0],.05,F(10,54.6)[1]],Math.round((ROT+Math.PI)*180/Math.PI)%360);
  return {F,ROT,R};
}
