// 잠원한강공원 수영장 compound on a level terrace at the surveyed facility pin (422.79, -1576.40).
// Research: the pin is a public-data facility point; basin outlines, buildings and the fence line are not
// surveyed. The 2026 operating notice has the pool closed for rebuilding, so the compound is fenced and
// shut, with drained basins (it is also the closed season). Three basins (성인 · 청소년 · 유아) are the usual
// set of the Han river pools; their sizes here are estimates.
import { relief } from '../banpo_relief.js';
export function poolCompound(K,J,G){
  const {C,frame,mix,len,band,paint,box,rod,beam,sign,zone,spawn,bench,bins,strip,cutouts,reserved,paths,lit,chair}=J;
  const ROT=.74,F=frame(422.79,-1576.40,ROT),R=(a0,v0,a1,v1)=>[F(a0,v0),F(a1,v0),F(a1,v1),F(a0,v1)];
  const LEVEL=-.2,A0=-42,A1=42,V0=-8,V1=38;
  const drop=(x,z)=>LEVEL-relief(x,z);            // deck height seen from the bare ground at (x,z)
  K.texture('jamwon_pool_pavers',256,256,(g,w,h)=>{g.fillStyle='#8f9189';g.fillRect(0,0,w,h);for(let row=0;row<8;row++)for(let col=-1;col<8;col++){const v=176+((row*13+col*7+40)%14);g.fillStyle=`rgb(${v},${v-1},${v-9})`;g.fillRect(col*36+(row%2)*18+1,row*32+1,34,30);}},[2,2]);
  K.texture('jamwon_pool_tile',128,128,(g,w,h)=>{g.fillStyle='#6fb6c9';g.fillRect(0,0,w,h);g.strokeStyle='#d8eef0';g.lineWidth=1.5;for(let i=0;i<=128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(128,i);g.stroke();}const r=K.rand(18);for(let i=0;i<60;i++){g.fillStyle='rgba(60,96,84,.16)';g.fillRect(r()*w,r()*h,3+r()*9,2+r()*5);}},[1.6,1.6]);
  K.texture('jamwon_hoarding',256,128,(g,w,h)=>{g.fillStyle='#f1f0ea';g.fillRect(0,0,w,h);g.fillStyle='#2f7fa6';g.fillRect(0,h*.72,w,h*.28);g.fillStyle='#8cc7d8';g.beginPath();for(let x=0;x<=w;x+=4)g.lineTo(x,h*.72+Math.sin(x/w*Math.PI*4)*7);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.strokeStyle='#c9c8c1';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);},[4,2.2]);
  const deck=R(A0,V0,A1,V1),court=R(-13,V1,13,47);
  reserved.push(R(A0-3,V0-5,A1+3,49));
  for(const p of[deck,court]){cutouts.push(p);K.groundHole(p);}
  zone('잠원수영장',R(A0,V0,A1,47),-3,'1F','리모델링 공사 중 · 미개장',8);
  const basins=[{n:'성인풀',r:[-37,-3,13,18],d:1.25},{n:'청소년풀',r:[18,-3,39,11],d:.95},{n:'유아풀',r:[21,15.5,37,24.5],d:.45}];
  K.withTerrainSurface(LEVEL,()=>{
    const holes=basins.map(b=>R(...b.r));
    K.slab(deck,0,{mat:'jamwon_pool_pavers',holes,thick:.3,ceil:false});
    K.slab(court,0,{mat:'jamwon_pavers',thick:.3,ceil:false});
    for(const b of basins){
      const p=R(...b.r),[a0,v0,a1,v1]=b.r;
      K.slab(p,-b.d,{mat:'jamwon_pool_tile',thick:.2,ceil:false});K.polyWalls(p,-b.d,.0,{mat:'jamwon_pool_tile',inner:'jamwon_pool_tile',thick:.12});
      // Coping stones and a grated overflow channel round the rim.
      for(let i=0;i<4;i++){const a=p[i],c=p[(i+1)%4];K.hpoly(0xe8e4d6,band(a,c,.5,-.25),.012);K.hpoly(0x7d8a8a,band(a,c,.14,-.6),.011);}
      // Left-over rain water and leaves at the deep end of the drained basin.
      K.hpoly({color:0x5d93a3,gloss:.5},R(a0+.4,v0+.4,a0+(a1-a0)*.2,v1-.4),-b.d+.02);
      for(let i=0;i<14;i++){const q=F(a0+1+((i*37)%((a1-a0-2)*10))/10,v0+1+((i*53)%((v1-v0-2)*10))/10);K.hpoly([0x8a6b3c,0xa5823f,0x6f5a34][i%3],J.disc(q[0],q[1],.09,5),-b.d+.03);}
      const s=F((a0+a1)/2,v1+.9);K.sign([b.n,'수심 '+b.d.toFixed(1)+' m'],{x:s[0],y:.32,z:s[1],w:1.5,h:.42,rotY:ROT,bg:'#f3efe6',fg:'#1f5d86',twoSided:true});box(s[0],0,s[1],.05,.32,.05,C.post);
    }
    // Adult pool: 8 lanes of 2.5 m, black lane lines with T ends, backstroke turn marks, starting blocks and ladders.
    {const[a0,v0,a1,v1]=basins[0].r,d=basins[0].d,y=-d+.012;
      for(let k=0;k<8;k++){const v=v0+.5+2.5*(k+.5);paint(F(a0+2,v),F(a1-2,v),.25,y,0x1c2f44);for(const a of[a0+2,a1-2])paint(F(a,v-.5),F(a,v+.5),.25,y,0x1c2f44);
        const b=F(a1+.45,v);K.box({x:b[0],y:0,z:b[1],w:.6,h:.45,d:.5,rotY:ROT,mat:0xe9e7dc,solid:false});K.box({x:b[0],y:.45,z:b[1],w:.62,h:.04,d:.52,rotY:ROT,mat:0x2f6f96,solid:false});
        K.sign(String(k+1),{x:b[0]+Math.cos(ROT)*.31,y:.14,z:b[1]-Math.sin(ROT)*.31,w:.24,h:.24,rotY:ROT+Math.PI/2,bg:'#ffffff',fg:'#1c2f44'});}
      for(const a of[a0+5,a1-5])paint(F(a,v0),F(a,v1),.12,y,0xc8483a);
      for(const[a,v]of[[a0+3,v0],[a1-3,v0],[a0+3,v1],[a1-3,v1],[(a0+a1)/2,v0],[(a0+a1)/2,v1]]){const s=v===v0?-1:1,Q=(da,dv,h)=>{const q=F(a+da,v+dv*s);return[q[0],h,q[1]];};
        for(const da of[-.3,.3]){rod(Q(da,.5,0),Q(da,.5,.85),.022,.022,0xcfd6d3,5);rod(Q(da,.5,.85),Q(da,-.12,.85),.022,.022,0xcfd6d3,5);rod(Q(da,-.12,.85),Q(da,-.12,-d+.1),.022,.022,0xcfd6d3,5);}
        for(let j=0;j<4;j++)rod(Q(-.3,-.12,-.2-j*.28),Q(.3,-.12,-.2-j*.28),.02,.02,0xcfd6d3,5);}
      // Lane ropes are off for the season, wound on two reels by the deep end.
      for(const v of[v0-2.2,v1+2.2]){const c=F(a0-2.2,v);for(const u of[-.55,.55]){const q=F(a0-2.2+u,v);K.box({x:q[0],y:0,z:q[1],w:.06,h:.85,d:.85,rotY:ROT,mat:C.steel,solid:false});}
        for(let t=0;t<9;t++)for(let j=0;j<10;j++){const s0=j*Math.PI/5,s1=(j+1)*Math.PI/5,o=-.42+t*.105,pa=F(a0-2.2+o,v+.34*Math.cos(s0)),pb=F(a0-2.2+o,v+.34*Math.cos(s1));beam([pa[0],.5+.34*Math.sin(s0),pa[1]],[pb[0],.5+.34*Math.sin(s1),pb[1]],.05,(j+t)%4<2?0x2f5d86:0xf1eee3);}void c;}
    }
    // 유아풀: mushroom shower in the middle.
    {const q=F(29,20);rod([q[0],-.45,q[1]],[q[0],1.9,q[1]],.12,.1,0xf3f1e8,8);K.dome({x:q[0],y:1.85,z:q[1],rx:1.5,ry:.55,rz:1.5,mat:0xe8573f,seg:12,rings:4});for(let i=0;i<6;i++){const a=i*Math.PI/3;K.dome({x:q[0]+Math.cos(a)*.9,y:2.12,z:q[1]+Math.sin(a)*.9,rx:.2,ry:.08,rz:.2,mat:0xf6f3ea,seg:6,rings:2});}}
    // ---- buildings on the inland side: gate house, changing rooms, first-aid and plant room ----
    function block(a0,v0,a1,v1,h,name,doorAt,col=0xe9e6da){
      const p=R(a0,v0,a1,v1),d=F(doorAt,v0);
      K.slab(p,.02,{mat:'tile',thick:.1,ceil:false});
      K.polyWalls(p,-.5,h,{mat:col,inner:'tile',thick:.2,openings:[{x:d[0],z:d[1],w:1.6,y0:.02,y1:2.3}]});
      K.slab(R(a0-.5,v0-1.4,a1+.5,v1+.4),h,{mat:0xd9d6ca,under:0xe9e7dd,thick:.22,walk:false,ceil:false});
      K.phys.addCeiling(R(a0+.8,v0+.8,a1-.8,v1-.8),h,{});
      // Blue band and high strip windows facing the pool.
      for(let a=a0+1.2;a<a1-1;a+=3.2){if(Math.abs(a-doorAt)<1.8)continue;const q=F(a+.9,v0-.11);K.box({x:q[0],y:2.05,z:q[1],w:1.8,h:.55,d:.05,rotY:ROT,mat:0x7fa9b8,solid:false});}
      const b=F((a0+a1)/2,v0-.12);K.box({x:b[0],y:h-.5,z:b[1],w:a1-a0,h:.3,d:.04,rotY:ROT,mat:0x2f7fa6,solid:false});
      const s=F(doorAt,v0-.14);sign(name,s[0],2.62,s[1],Math.min(3.6,a1-a0-1),.42,ROT+Math.PI,'#2f7fa6','#ffffff');
      for(const a of[a0-.3,a1+.3]){const q=F(a,v0-1.2);rod([q[0],0,q[1]],[q[0],h,q[1]],.06,.06,0xd9dcd6,6);}
      return p;
    }
    block(-36,29,-12,37,3.2,'여자 탈의실 · 샤워실',-24);block(12,29,36,37,3.2,'남자 탈의실 · 샤워실',24);
    block(-10,31,-3.2,37,3.2,'매표소 · 의무실',-6.6,0xdfe6e3);block(3.2,31,10,37,3.2,'관리실 · 물품보관',6.6,0xdfe6e3);
    // Entrance canopy between the two small blocks, closed turnstiles under it.
    K.slab(R(-4,29.4,4,38.4),3.5,{mat:0x2f7fa6,under:0xeef0ea,thick:.25,walk:false,ceil:false});
    for(const a of[-3.7,3.7])for(const v of[29.8,38])rod([F(a,v)[0],0,F(a,v)[1]],[F(a,v)[0],3.5,F(a,v)[1]],.07,.07,0xf1eee3,6);
    for(const a of[-2,-.65,.65,2]){const q=F(a,33.5);K.box({x:q[0],y:0,z:q[1],w:.28,h:1,d:1.2,rotY:ROT,mat:0xb9c0bd,solid:true});}
    for(const a of[-1.32,0,1.32]){const q=F(a,33.5);K.box({x:q[0],y:.72,z:q[1],w:1.05,h:.05,d:.05,rotY:ROT,mat:0x9aa29f,solid:true});}
    {const s=F(0,38.55);sign(['잠원한강공원 수영장'],s[0],3.05,s[1],6.4,.62,ROT,'#2f7fa6','#ffffff');}
    // ---- shade canopies and loungers along the inland side of the adult pool ----
    for(let i=0;i<6;i++){const ca=-33+i*9.2,cv=23.4,hw=3.9,hd=2.4;
      for(const da of[-hw,hw])for(const dv of[-hd,hd]){const q=F(ca+da,cv+dv);rod([q[0],0,q[1]],[q[0],2.5+(dv<0?.0:.35),q[1]],.045,.045,0xf1eee3,5);}
      const P=(da,dv,y)=>{const q=F(ca+da,cv+dv);return[q[0],y,q[1]];},col=i%2?0xf2efe4:0x6fa6c4;
      for(let j=0;j<6;j++){const t0=-1+j/3,t1=-1+(j+1)/3,sag=t=>.32*(1-t*t);
        K.quad(col,[P(t0*hw,-hd,2.5-sag(t0)),P(t1*hw,-hd,2.5-sag(t1)),P(t1*hw,hd,2.85-sag(t1)),P(t0*hw,hd,2.85-sag(t0))],[0,1,0]);
        K.quad(0xdddbd0,[P(t0*hw,hd,2.84-sag(t0)),P(t1*hw,hd,2.84-sag(t1)),P(t1*hw,-hd,2.49-sag(t1)),P(t0*hw,-hd,2.49-sag(t0))],[0,-1,0]);}
      for(const dv of[-hd,hd])beam(P(-hw,dv,dv<0?2.5:2.85),P(hw,dv,dv<0?2.5:2.85),.03,0xf1eee3);
    }
    function lounger(a,v,face){const sh=[[-1,.3],[-.35,.27],[.1,.3],[.5,.55],[.9,.86]],Q=(du,dv,h)=>{const q=F(a+du,v+dv*face);return[q[0],h,q[1]];};
      for(let j=1;j<sh.length;j++){const[u0,h0]=sh[j-1],[u1,h1]=sh[j];K.quad(0xf3f1e8,[Q(-.33,u0,h0),Q(.33,u0,h0),Q(.33,u1,h1),Q(-.33,u1,h1)],[0,1,0]);K.quad(0xd5d8d2,[Q(-.33,u1,h1-.05),Q(.33,u1,h1-.05),Q(.33,u0,h0-.05),Q(-.33,u0,h0-.05)],[0,-1,0]);}
      for(const dv of[-.8,.35])for(const du of[-.3,.3])rod(Q(du,dv,0),Q(du,dv,.28),.02,.02,0xc9ccc6,4);}
    {
      // Stacked for the closed season: loungers in rows under the canopies, parasols folded.
      for(let i=0;i<6;i++)for(let k=0;k<3;k++)lounger(-35.4+i*9.2+k*2.4,23.4,-1);
      for(let i=0;i<7;i++){const q=F(-30+i*7,-5.2);rod([q[0],0,q[1]],[q[0],2.4,q[1]],.03,.03,0xf1eee3,5);K.dome({x:q[0],y:1.2,z:q[1],rx:.16,ry:1.15,rz:.16,mat:i%2?0x4f87a8:0xf1eee3,seg:6,rings:4,hemi:false});K.cyl({x:q[0],y:0,z:q[1],r:.28,h:.09,mat:0xdcdcd2,seg:10});}
      // Lifeguard chairs with rungs and a ring buoy.
      for(const[a,v,f]of[[-12,-4.4,1],[15.5,6,1],[-12,19.6,-1]]){const Q=(du,dv,h)=>{const q=F(a+du,v+dv*f);return[q[0],h,q[1]];};
        for(const du of[-.45,.45]){rod(Q(du,-.55,0),Q(du,-.15,1.9),.04,.04,0xf1eee3,5);rod(Q(du,.9,0),Q(du,.2,1.9),.04,.04,0xf1eee3,5);}
        for(let j=0;j<5;j++)rod(Q(-.45,.8-j*.13,.3+j*.33),Q(.45,.8-j*.13,.3+j*.33),.025,.025,0xf1eee3,4);
        const s=F(a,v);K.box({x:s[0],y:1.9,z:s[1],w:1,h:.06,d:.8,rotY:ROT,mat:0xf1eee3,solid:false});chair(s[0],1.96,s[1],ROT+(f>0?Math.PI:0),0xe8573f);
        const c=Q(.62,0,1.3);for(let j=0;j<12;j++){const t=j*Math.PI/6,u=(j+1)*Math.PI/6;beam([c[0],c[1]+.27*Math.sin(t),c[2]+.27*Math.cos(t)],[c[0],c[1]+.27*Math.sin(u),c[2]+.27*Math.cos(u)],.05,j%3?0xf1eee3:0xe2603a);}}
      // Outdoor showers and foot bath by the changing rooms.
      for(const a of[-9.5,9.5]){for(let k=0;k<3;k++){const q=F(a+(a<0?-1:1)*k*1.1,27.6);rod([q[0],0,q[1]],[q[0],2.2,q[1]],.03,.03,0xcfd6d3,5);rod([q[0],2.2,q[1]],[F(a+(a<0?-1:1)*k*1.1,27.2)[0],2.15,F(a+(a<0?-1:1)*k*1.1,27.2)[1]],.02,.02,0xcfd6d3,4);}
        K.hpoly(0x9fb9bd,R(Math.min(a,a+(a<0?-3:3))-.5,26.6,Math.max(a,a+(a<0?-3:3))+.5,28.2),.012);}
      for(const[a,v]of[[-40,10],[40,13],[0,-6.3],[-25,-6.3]])bins(...F(a,v),ROT);
      // Building work: stacked pavers, barriers and a notice by the gate.
      for(let i=0;i<5;i++){const q=F(14+i*1.5,25.6);K.box({x:q[0],y:0,z:q[1],w:1.1,h:.5+((i*7)%3)*.25,d:1.1,rotY:ROT+i*.1,mat:[0xb5b2a6,0x9c9a90,0xc4b39a][i%3],solid:false});}
      for(let i=0;i<6;i++){const q=F(-9+i*3.6,26.4);K.box({x:q[0],y:0,z:q[1],w:1.9,h:.08,d:.45,rotY:ROT,mat:0x3a3f3d,solid:false});K.box({x:q[0],y:.08,z:q[1],w:1.8,h:.75,d:.05,rotY:ROT,mat:i%2?0xe8a23a:0xf1eee3,solid:false});}
    }
    // ---- perimeter: plinth or retaining wall following the ground, chain-link fence with a hoarding band ----
    const ring=[[A0,V0],[A1,V0],[A1,V1],[13,V1],[13,47],[-13,47],[-13,V1],[A0,V1]];
    for(let i=0;i<ring.length;i++){
      const a=F(...ring[i]),b=F(...ring[(i+1)%ring.length]),L=len(a,b),n=Math.ceil(L/3),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L; // outward for this winding
      const gate=i===4;
      for(let k=0;k<n;k++){
        const p=mix(a,b,k/n),q=mix(a,b,(k+1)/n),g0=-drop(p[0],p[1]),g1=-drop(q[0],q[1]);   // ground height seen from the deck
        const lo=Math.min(g0,g1,0)-.35,hi=Math.max(g0,g1,0)+.12;
        // Outside face down to the ground (plinth where the terrace is filled), inside face up to the lawn where it is cut.
        K.quad({tex:'concrete',color:0xc9c6ba},[[p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],hi,q[1]],[p[0],hi,p[1]]],[nx,0,nz],[[0,lo/2],[1.5,lo/2],[1.5,hi/2],[0,hi/2]]);
        K.quad({tex:'concrete',color:0xd3d0c5},[[q[0]-nx*.25,0,q[1]-nz*.25],[p[0]-nx*.25,0,p[1]-nz*.25],[p[0]-nx*.25,hi,p[1]-nz*.25],[q[0]-nx*.25,hi,q[1]-nz*.25]],[-nx,0,-nz]);
        K.quad(0xdedbd0,[[p[0],hi,p[1]],[q[0],hi,q[1]],[q[0]-nx*.25,hi,q[1]-nz*.25],[p[0]-nx*.25,hi,p[1]-nz*.25]],[0,1,0]);
        if(gate)continue;
        // Fence on the kerb: posts, mesh, and the white-and-blue site hoarding on the lower 1.8 m.
        const m0=[p[0]-nx*.12,p[1]-nz*.12],m1=[q[0]-nx*.12,q[1]-nz*.12],l=len(m0,m1);
        rod([m0[0],hi,m0[1]],[m0[0],hi+2.6,m0[1]],.04,.04,0x5c6c66,5);
        K.quad('jamwon_chainlink',[[m0[0],hi+1.8,m0[1]],[m1[0],hi+1.8,m1[1]],[m1[0],hi+2.6,m1[1]],[m0[0],hi+2.6,m0[1]]],[nx,0,nz],[[0,0],[l/.6,0],[l/.6,.8/.6],[0,.8/.6]]);
        K.quad('jamwon_hoarding',[[m0[0],hi,m0[1]],[m1[0],hi,m1[1]],[m1[0],hi+1.8,m1[1]],[m0[0],hi+1.8,m0[1]]],[nx,0,nz],[[k*.75,0],[(k+1)*.75,0],[(k+1)*.75,1],[k*.75,1]]);
        K.quad(0xdcdad0,[[m1[0],hi,m1[1]],[m0[0],hi,m0[1]],[m0[0],hi+1.8,m0[1]],[m1[0],hi+1.8,m1[1]]],[-nx,0,-nz]);
        beam([m0[0],hi+2.6,m0[1]],[m1[0],hi+2.6,m1[1]],.025,0x5c6c66);
      }
      K.phys.addWall(a[0],a[1],b[0],b[1],-3,3.2,.12,'jamwon_hangang');
      if(gate){
        // Closed double gate of the forecourt with the works notice.
        const m=mix(a,b,.5),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
        for(const t of[.08,.5,.92]){const p=mix(a,b,t);rod([p[0],0,p[1]],[p[0],2.4,p[1]],.06,.06,0x44524d,6);}
        for(const[t0,t1]of[[.08,.5],[.5,.92]]){const p=mix(a,b,t0),q=mix(a,b,t1),l=len(p,q);K.quad('jamwon_chainlink',[[p[0],.1,p[1]],[q[0],.1,q[1]],[q[0],2.3,q[1]],[p[0],2.3,p[1]]],[nx,0,nz],[[0,0],[l/.6,0],[l/.6,3.6],[0,3.6]]);for(const h of[.1,1.2,2.3])beam([p[0],h,p[1]],[q[0],h,q[1]],.03,0x44524d);}
        for(const[t0,t1]of[[0,.08],[.92,1]]){const p=mix(a,b,t0),q=mix(a,b,t1);K.quad('jamwon_hoarding',[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],2.4,q[1]],[p[0],2.4,p[1]]],[nx,0,nz]);}
        sign(['잠원수영장 리모델링 공사 중','공사 구역 · 관계자 외 출입금지'],m[0]+nx*.06,1.25,m[1]+nz*.06,5.2,1.15,Math.atan2(nx,nz),'#f4d23c','#272a25');
        sign('안전제일',m[0]+nx*.06-ux*6.2,1.5,m[1]+nz*.06-uz*6.2,1.6,.5,Math.atan2(nx,nz),'#2f8a4f','#ffffff');
      }
    }
  });
  // ---- approach outside the gate: ramped apron up to the bare ground, links to the road end and the riverside lanes ----
  const gateOut=F(0,47.4),far=F(0,58);
  K.ramp(gateOut[0],gateOut[1],far[0],far[1],{w:9,ya:drop(...gateOut)+.02,yb:.05,mat:'jamwon_pavers',rails:false});
  const inland=[far,[438,-1508],[416,-1474],[392,-1440],[385,-1432]];
  for(let i=1;i<inland.length;i++){strip(inland[i-1],inland[i],3.5,.05,'jamwon_pavers');paths.push([inland[i-1],inland[i],4.2]);lit.push([inland[i-1],inland[i],2.5]);}
  const east=[far,F(20,56),F(48,46),F(48,-12),[424.7,-1618.8],[398,-1617.2]];
  for(let i=1;i<east.length;i++){strip(east[i-1],east[i],2.6,.05,'jamwon_pavers');paths.push([east[i-1],east[i],3.2]);if(i===3)lit.push([east[i-1],east[i],2]);}
  strip([398,-1617.2],[386.6,-1616.2],2.6,.05,'jamwon_pavers',1.065);paths.push([[398,-1617.2],[386,-1616],3.2]);
  // Terrace planting: a hedge at the foot of the river-side plinth, trees on the inland bank.
  {
    for(let a=A0+2;a<A1-2;a+=2.4)G.shrub(...F(a,V0-1.3-((a*3)%2)*.4),1,1.1+((a*5)%3)*.15);
    for(let v=V0+2;v<V1-2;v+=2.6)G.shrub(...F(A0-1.4,v),.95,1.05);
    const g=F(-6.2,49.2);for(const d of[-1,1]){const q=F(-6.2+d,49.2);box(q[0],0,q[1],.08,2.1,.08,C.post);}
    sign(['잠원한강공원 수영장 안내','2026년 리모델링 공사로 운영하지 않습니다','문의: 한강사업본부 잠원안내센터'],g[0],1.45,g[1],2.2,1.05,ROT,'#f3f1e6','#26463c');
    for(const a of[-9,9]){const b=F(a,50.5);bench(b[0],b[1],ROT);}bins(...F(11.5,49.4),ROT);
    J.bikeStands(...F(-17,49.5),ROT+Math.PI/2,7,0);
  }
  for(let a=-40;a<=44;a+=7.6){if(Math.abs(a)<15)continue;K.tree(...F(a,43.5+((a*7)%3)),{h:9+((a*3)%4),kind:a%3?'zelkova':'plane'});}
  for(let v=-4;v<40;v+=8.5)K.tree(...F(A1+10,v),{h:8+((v*5)%3),kind:'maple'});
  spawn('잠원수영장 · 공사 안내',F(0,54)[0],.05,F(0,54)[1],Math.round(ROT*180/Math.PI));
  return {F,ROT};
}
