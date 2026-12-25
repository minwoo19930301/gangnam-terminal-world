// 한남대교 남단: deck, girders, piers, parapets and lamps, the park stair and lift, the lanes below the bridge
// and 제4주차장. Rebuilt 2026-12-26 (second round). Levels, collision, the stair and lift pin, lamp registrations
// and the lanes under the bridge keep their earlier values. Research gives the stair pin and the car park's name
// and place (한남대교 남단); girder type, pier shape, lane layout on the deck, bay layout and the gate are estimates.
import { relief } from '../banpo_relief.js';
export function hannamBridge(K,J){
  const {C,rect,box,sign,slab,zone,spawn,frame,dist,mix,len,band,strip,elbow,paint,beam,rod,rail,bench,lamp,chair,table,cone,bicycle,bins,cutouts,subtract,park:parkPoly,paths,reserved,lit,posts,LAWN,road,area,disc}=J;
    const a=[993,-2110],b=[881,-2365],q=band(a,b,34),L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]],P=(s,o=0)=>[a[0]+u[0]*s+n[0]*o,a[1]+u[1]*s+n[1]*o],axis=Math.atan2(-u[0],-u[1]);
    for(const[key,col]of[['jamwon_lane_red','#ad5146'],['jamwon_lane_green','#477c6d'],['jamwon_lot','#777975'],['jamwon_bridge_concrete','#b9bcb7']])K.texture(key,128,128,(g,w,h)=>{const r=K.rand(940);g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<800;i++){g.fillStyle=i%2?'#ffffff0d':'#1820200c';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}if(key.includes('concrete')){g.strokeStyle='#7b817d60';g.lineWidth=1;g.strokeRect(0,0,w,h);}},[3,3]);
    const concrete='jamwon_bridge_concrete',stairVoid=rect(958.7,-2160.1,962.1,-2145.95);
  K.texture('jamwon_pier_stain',128,512,(g,w,h)=>{g.fillStyle='#b9bcb7';g.fillRect(0,0,w,h);const r=K.rand(4410);
    for(let i=0;i<900;i++){g.fillStyle=i%2?'#ffffff10':'#20282810';g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}
    for(let i=0;i<9;i++){const x=r()*w,l=h*(.2+r()*.5);const s=g.createLinearGradient(0,0,0,l);s.addColorStop(0,'rgba(60,62,56,.4)');s.addColorStop(1,'rgba(60,62,56,0)');g.fillStyle=s;g.fillRect(x,0,2+r()*5,l);}
    g.strokeStyle='#8d928c';g.lineWidth=1;for(let y=0;y<h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}},[2.6,8]);
  K.texture('jamwon_deck_asphalt',128,128,(g,w,h)=>{const r=K.rand(77);g.fillStyle='#5d605e';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){g.fillStyle=i%2?'#ffffff0e':'#0c101010';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}},[3,3]);
  const STEEL=0x8fa3a6,RAILC=0xcfd4d0;
    const D=4.5,lift=(x,z)=>D-relief(x,z),onDeck=f=>K.withTerrainSurface(D,f),light=(x,y,z,k)=>K.streetLight?.(x,y+lift(x,z),z,k);
    const deckSlab=(p,y,mat)=>K.slab(p,y,{mat,under:0xb9bcb7,thick:.16,ceil:false});
  // Concrete parapet with a steel top rail: same line and height as the earlier railing, so collision is unchanged in plan.
  function parapet(p,q,y=8.4){const L=len(p,q);if(L<.05)return;K.phys.addWall(p[0],p[1],q[0],q[1],y,y+1.15,.12,'jamwon_hangang');
    K.wall(p[0],p[1],q[0],q[1],y,y+.78,{thick:.34,mat:{tex:concrete,color:0xe2e2da},solid:false});K.wall(p[0],p[1],q[0],q[1],y+.78,y+.84,{thick:.42,mat:0xcfcfc6,solid:false});
    const n=Math.max(1,Math.round(L/2.5));for(let i=0;i<=n;i++){const m=mix(p,q,i/n);box(m[0],y+.84,m[1],.06,.3,.06,RAILC);}
    beam([p[0],y+1.14,p[1]],[q[0],y+1.14,q[1]],.035,RAILC);}
  // Pier: collision box as before; drawn as a chamfered wall column on a plinth, flood stain at the foot, river piers carried below the water.
  const pier=(x,z,w,h,d)=>{h+=lift(x,z);const F=frame(x,z,axis),c=[F(-w/2,-d/2),F(w/2,-d/2),F(w/2,d/2),F(-w/2,d/2)];K.phys.addPolyWalls(c,0,h,.02,'jamwon_hangang');K.phys.addCeiling(c,0,{});
    const wet=!K.pointInPoly(x,z,parkPoly)&&relief(x,z)<-6.1&&x<960,k=.32,o=[F(-w/2+k,-d/2),F(w/2-k,-d/2),F(w/2,-d/2+k),F(w/2,d/2-k),F(w/2-k,d/2),F(-w/2+k,d/2),F(-w/2,d/2-k),F(-w/2,-d/2+k)];
    K.prism(o,wet?-3:0,h-1.9,{mat:'jamwon_pier_stain',solid:false});
    if(!wet){const ring=(k,y0,y1,c)=>K.prism(o.map(p=>[x+(p[0]-x)*k,z+(p[1]-z)*k]),y0,y1,{mat:c,solid:false});ring(1.012,.35,1.05,0x8e9385);ring(1.008,1.05,1.45,0xa3a79c);}
    if(wet)K.prism(o.map(p=>[x+(p[0]-x)*1.03,z+(p[1]-z)*1.03]),-1.75,-.55,{mat:0x59604f,solid:false});
    else K.prism([F(-w/2-.25,-d/2-.25),F(w/2+.25,-d/2-.25),F(w/2+.25,d/2+.25),F(-w/2-.25,d/2+.25)],0,.35,{mat:0xa9aca6,solid:false});
    // Drain pipe down the face and a painted pier number.
    const dp=F(w/2+.08,d/2-.5);rod([dp[0],.4,dp[1]],[dp[0],h-.3,dp[1]],.06,.06,0x6f7a78,5);};
  onDeck(()=>{
    for(const piece of subtract(q,stairVoid))K.slab(piece,8.4,{mat:'jamwon_lot',under:concrete,thick:1.1});
    parapet(q[0],mix(q[0],q[3],38/L));parapet(mix(q[0],q[3],58/L),q[3]);parapet(q[1],q[2]);
    // The modelled deck section ends in mid-air at both ends: close them like the long sides.
    parapet(q[0],q[1]);parapet(q[3],q[2]);
    // Deck-level guard on the three closed sides of the stair hole (the mouth at z -2145.95 stays open)
    // and along the open west deck edge between the stair forecourt and the resumed bridge railing.
    rail([962.1,-2145.95],[962.1,-2160.1],8.4);rail([962.1,-2160.1],[958.7,-2160.1],8.4);rail([958.7,-2160.1],[958.7,-2145.95],8.4);rail([958.66,-2145.9],mix(q[0],q[3],58/L),8.4);
    // Six steel plate box girders (trapezoid section) with cross frames; they leave the stair and its middle landing clear.
    for(const off of[-13.6,-8.2,-2.7,2.7,8.2,13.6])for(const[s0,s1]of [[0,35],[70,L]]){
      const Q=(s,o,y)=>{const p=P(s,off+o);return[p[0],y,p[1]];};
      K.quad(STEEL,[Q(s0,-.8,5.45),Q(s1,-.8,5.45),Q(s1,.8,5.45),Q(s0,.8,5.45)],[0,-1,0]);
      for(const e of[-1,1])K.quad(STEEL,[Q(s0,e*.8,5.45),Q(s1,e*.8,5.45),Q(s1,e*1.2,7.3),Q(s0,e*1.2,7.3)],[n[0]*e,-.2,n[1]*e]);
      for(const s of[s0,s1])K.quad(0x7c8f92,[Q(s,-.8,5.45),Q(s,.8,5.45),Q(s,1.2,7.3),Q(s,-1.2,7.3)],[s===s0?-u[0]:u[0],0,s===s0?-u[1]:u[1]]);
      for(let s=s0+2.5;s<s1;s+=5)for(const e of[-1,1])beam(Q(s,e*.83,5.5),Q(s,e*1.2,7.25),.035,0x74878a);
    }
    for(let s=5;s<L;s+=10){if(s>33&&s<72)continue;const c=P(s,-13.6),d=P(s,13.6);beam([c[0],6.9,c[1]],[d[0],6.9,d[1]],.09,0x74878a);beam([c[0],5.9,c[1]],[d[0],5.9,d[1]],.06,0x74878a);}
    for(const off of[-10.9,5.4]){const c=P(70,off),d=P(L,off);rod([c[0],6.6,c[1]],[d[0],6.6,d[1]],.13,.13,0x4f5b5c,6);}
    // Hammerhead cap over each pier row, bearings under every girder; soffit light panels as before (their lights are registered).
    for(let s=20;s<L;s+=s===20?45:30){const c=P(s,-15.2),d=P(s,15.2),m=P(s,0);K.box({x:m[0],y:4.55,z:m[1],w:30.4,h:.9,d:2.9,rotY:axis,mat:concrete,solid:false});
      for(const off of[-13.6,-8.2,-2.7,2.7,8.2,13.6]){const b=P(s,off);box(b[0],5.45,b[1],.7,.12,.7,0x3d4646,false,axis);}
      for(const off of[-10,3,10]){const p=P(s+8,off);box(p[0],7.1,p[1],.3,.08,1.25,'emit',false,axis);if(s+8<L)light(p[0],7.05,p[1],.5);}void c;void d;}
    // A second panel row half-way between the pier rows: the deck lamps above would otherwise take every light slot of these ground tiles.
    // The west panel at s 58 is left out: the bridge stair comes down there.
    for(let s=58;s<L-8;s+=30)for(const off of[-10,3,10]){if(s===58&&off===-10)continue;const p=P(s,off);box(p[0],7.1,p[1],.3,.08,1.25,'emit',false,axis);light(p[0],7.05,p[1],.5);}
    // Road lamps: positions and registered lights as before (staggered edge rows, twin-head median row); tapered poles with a swept arm.
    const head=(h,dir)=>{K.box({x:h[0],y:17.43,z:h[1],w:1.15,h:.1,d:.42,rotY:axis,mat:0xd9dcd6,solid:false});K.box({x:h[0],y:17.4,z:h[1],w:.8,h:.03,d:.3,rotY:axis,mat:'emit',solid:false});void dir;};
    const deckLamp=(t,o)=>{const p=P(t,o),h=P(t,o-Math.sign(o)*2.6),e=P(t,o-Math.sign(o)*.5);
      K.cyl({x:p[0],y:8.4,z:p[1],r:.2,h:.45,mat:0x4b5654,seg:8});rod([p[0],8.85,p[1]],[p[0],16.6,p[1]],.11,.07,0x4b5654,7);rod([p[0],16.6,p[1]],[e[0],17.3,e[1]],.07,.06,0x4b5654,6);rod([e[0],17.3,e[1]],[h[0],17.5,h[1]],.06,.05,0x4b5654,6);head(h);light(h[0],17.38,h[1],1.5);};
    for(let s=12;s<L-4;s+=24){const p=P(s,0);K.cyl({x:p[0],y:8.4,z:p[1],r:.2,h:.9,mat:0x4b5654,seg:8});rod([p[0],9.3,p[1]],[p[0],17.2,p[1]],.11,.07,0x4b5654,7);
      for(const e of[-1.5,1.5]){const h=P(s,e);rod([p[0],17.1,p[1]],[h[0],17.5,h[1]],.06,.05,0x4b5654,6);head(h);}light(p[0],17.38,p[1],1);}
    for(let s=6;s<L-4;s+=12){const west=Math.round((s-6)/12)%2===0,o=west?-16.2:16.2,t=west&&s>40?s+8:s;if(t>L-4){for(const e of[-16.2,16.2])deckLamp(s,e);continue;}deckLamp(t,o);}
    // Carriageway: wearing course east of the walkway band, median barrier, lane lines, expansion joints.
    {const Y=8.415,H=(a0,o0,a1,o1,mat,y=Y)=>K.hpoly(mat,[P(a0,o0),P(a1,o0),P(a1,o1),P(a0,o1)],y);
      H(0,-8,L,16.4,'jamwon_deck_asphalt');
      for(const o of[-7.7,-.7,.7,15.9])H(.3,o-.075,L-.3,o+.075,0xf2f0e4,Y+.006);
      for(const o of[-4.2,4.4,8.1,11.8])for(let s=2;s<L-4;s+=8)H(s,o-.07,s+3,o+.07,0xf2f0e4,Y+.006);
      for(let s=30;s<L;s+=45)H(s-.18,-17,s+.18,17,0x2f3536,Y+.008);
      const a=P(.4,0),b=P(L-.4,0);K.wall(a[0],a[1],b[0],b[1],8.4,9.2,{thick:.5,mat:{tex:concrete,color:0xdcdcd3},solid:false});K.phys.addWall(a[0],a[1],b[0],b[1],8.4,9.2,.25,'jamwon_hangang');
      // Kerb between the walkway band and the carriageway; it opens nowhere because nothing crosses on the level.
      const k0=P(.4,-8.15),k1=P(L-.4,-8.15);K.wall(k0[0],k0[1],k1[0],k1[1],8.4,8.56,{thick:.2,mat:0xc9c9c0,solid:false});
      const t=P(26,-12.6);sign(['한남대교','Hannam Bridge'],t[0],10.6,t[1],2.6,.8,axis+Math.PI,'#205b97','#ffffff');for(const d of[-1.15,1.15]){const m=P(26+d,-12.6);box(m[0],8.4,m[1],.08,2.2,.08,0x4b5654);}
    }
    deckSlab(rect(956,-2145.9,963.1,-2140),8.42,{tex:'concrete',color:0xd0cec3});deckSlab(rect(962.5,-2150,972,-2144),8.42,'sidewalk');
    parapet(mix(q[0],q[3],38/L),[961.26,-2140]);parapet([961.26,-2140],[956,-2140]);parapet([956,-2140],[956,-2145.9]);parapet([956,-2145.9],[958.66,-2145.9]);
  });
    for(let s=20;s<L;s+=s===20?45:30)for(const o of[-13,13]){const p=P(s,o);pier(p[0],p[1],2.15,6.6,2.8);}
    function delineator(x,z,y=.065){K.cyl({x,y,z,r:.18,h:.045,mat:0xe56f36,seg:10});for(const[h,r,c]of[[.05,.075,0xe9783d],[.27,.078,C.white],[.36,.071,0xe9783d],[.51,.073,C.white],[.60,.066,0xe9783d]])K.cyl({x,y:y+h,z,r,h:h===.6?.09:.12,mat:c,seg:8});}
    function trafficCone(x,z,y=0){box(x,y,z,.42,.05,.42,0xc95127);for(let i=0;i<7;i++){const h=i*.085,r=.16-i*.018;K.cyl({x,y:y+.05+h,z,r,h:.086,mat:i===3||i===4?C.white:0xe65d2a,seg:10});}}
    function ornateRail(c,d,y=.065){const len=Math.hypot(d[0]-c[0],d[1]-c[1]),nn=Math.ceil(len/.45),dx=(d[0]-c[0])/len,dz=(d[1]-c[1])/len;for(const h of[.12,1.05,1.18])beam([c[0],y+h,c[1]],[d[0],y+h,d[1]],h===1.18?.05:.025,0xd6d9d3);for(let i=0;i<=nn;i++){const p=mix(c,d,i/nn);if(i%5===0)box(p[0],y,p[1],.10,1.22,.10,0xe0e1d8);for(let j=0;j<6;j++){const h0=.14+j*.15,h1=h0+.15,s0=Math.sin(j*Math.PI/3)*.11,s1=Math.sin((j+1)*Math.PI/3)*.11;beam([p[0]+dx*s0,y+h0,p[1]+dz*s0],[p[0]+dx*s1,y+h1,p[1]+dz*s1],.018,0xd6d9d3);}}}
    function arrow(x,z,y,rot=0){const F=frame(x,z,rot);K.hpoly(0xf5f2de,[[-.11,1.5],[.11,1.5],[.11,-.3],[.48,-.3],[0,-1.4],[-.48,-.3],[-.11,-.3]].map(p=>F(...p)),y);}
    // Preserve the transverse park connection; add the long bridge-axis vista
    // visible in photo04 instead of making the cross-path masquerade as it.
    const pa=[900,-2220],pb=[972,-2186],p=band(pa,pb,6.8,1.2);strip(pa,pb,3,.075,'jamwon_lane_red');slab(band(pa,pb,2.4,3),.07,'jamwon_lane_green');paths.push([pa,pb,9]);
    // The riverside lanes cross this path 15 m from its west end: both railings open there, and the path lies 1 cm above them so one surface shows.
    // The north railing starts only after the paver link has left the path, so it does not stand across that walkway.
    for(const[c,d,g0,g1]of[[p[0],p[3],.165,.27],[p[1],p[2],.14,.245]]){ornateRail(c===p[0]?mix(c,d,.085):c,mix(c,d,g0));ornateRail(mix(c,d,g1),d);}
    // The paver link starts a metre early and lies on top, so the square end of the red lane stays inside it;
    // its east half lies below the riverside lanes, which run across its end unbroken.
    strip([899.02,-2219.82],[914.4,-2222.67],4,.08,'sidewalk');strip([914.4,-2222.67],[927,-2225],4,.055,'sidewalk');strip([972,-2186],[989,-2295],3,.065,'sidewalk');
    // The bridge-axis lanes end square on the lawn a metre short of the river bank (it crosses them at s 157..162), where the bank railing closes the view.
    const ca=P(76,-4),cb=P(156,-4);strip(ca,cb,3.4,.065,'jamwon_lane_red');slab(band(ca,cb,2.5,-3.05),.065,'jamwon_lane_green');slab(band(ca,cb,4.7,4.1),.065,{tex:'concrete',color:0xd4c8ab});paths.push([ca,cb,11]);
    // The railings stand on the two outer edges of the lanes (offsets -4.4 and +6.5 from the red lane's centre line), with no strip of lawn between.
    const edge=band(ca,cb,10.9,1.05);ornateRail(edge[0],edge[3]);ornateRail(edge[1],edge[2]);
    for(const off of[-.2,1.65,-1.68]){const c=P(76,-4+off),d=P(156,-4+off);paint(c,d,off===-.2?.15:.11,.085,off===-.2?0xf2c74d:0xf4eee0);}
    for(let s=78;s<156;s+=3){const p=P(s,-5.8);delineator(...p);}for(const s of[89,117,151]){const p=P(s,-4);arrow(p[0],p[1],.09,axis);const w=P(s,-7.05);K.floorText('보행로',{x:w[0],y:.09,z:w[1],w:1.5,h:3.4,rotY:axis,fg:'#f4f4e9'});}
    for(const t of[.2,.6,.9]){const p=mix(pa,pb,t);arrow(p[0],p[1],.09,Math.atan2(-(pb[0]-pa[0]),-(pb[1]-pa[1])));const w=band(pa,pb,.01,3)[0],v=band(pa,pb,.01,3)[3],wp=mix(w,v,t);K.floorText('보행로',{x:wp[0],y:.09,z:wp[1],w:1.5,h:2.6,rotY:-2,fg:'#ffffff'});}
    zone('한남대교 하부',rect(875,-2370,994,-2150),0,'1F','자전거길 · 보행로 · 사방치기',6);
    slab([[1000,-2100.5],[1500,-2100.5],[1500,-2600],[1410,-2540],[1300,-2440],[1230,-2390],[1110,-2280],[1030,-2180],[1000,-2154.56]],0,{tex:'grass',color:0xb9caa0});
    const park=rect(977,-2192,1059,-2106);slab(park,.025,'jamwon_lot');zone('잠원 제4주차장',park,0,'1F','한남대교 남단 · 계단 연결');
    // East of x 1000 the modelled ground stops at z -2100 (the corner of the map export). 올림픽대로 runs along that line on its embankment,
    // so its retaining wall closes the park's south side there; the entry lane runs up to a dark, closed underpass mouth in it.
    K.wall(1000,-2100.3,1500,-2100.3,0,5.5,{mat:{tex:'concrete',color:0xd0cec3},thick:.4});
    // Collision only: the map edge x 1000 is closed for 40 m south of the wall end, so the short detour from the lot round that end is shut.
    // (The edge stays open further south: that guard belongs to the city layer.)
    K.phys.addWall(1000.2,-2100.3,1000.2,-2060,0,5.5,.12,'jamwon_hangang');
    slab(rect(1040,-2106,1048,-2100.5),.025,'jamwon_lot');box(1044,0,-2100.56,7.2,4.6,.12,0xb9bcb7);box(1044,0,-2100.64,6.4,4.2,.06,0x1b2022);
  // ---- 제4주차장: three double rows and a north single row of 2.5 x 5 m bays, gate and pay station on the entry lane ----
  const bays=[];
  {const X0=989,N=19,rows=[[-2126.7,2],[-2146.7,2],[-2166.7,2],[-2189.4,1]],WL=0xf2f0e4;
    for(const[zc,dbl]of rows){
      if(dbl===2)paint([X0,zc],[X0+N*2.5,zc],.12,.045,WL);
      for(let i=0;i<=N;i++){const x=X0+i*2.5;if(dbl===2)paint([x,zc-5],[x,zc+5],.12,.045,WL);else paint([x,zc-2.4],[x,zc+2.6],.12,.045,WL);}
      for(let i=0;i<N;i++){const x=X0+(i+.5)*2.5;
        for(const sd of dbl===2?[-1,1]:[1]){const z=dbl===2?zc+sd*2.6:zc+.2;
          K.box({x,y:.025,z:dbl===2?zc+sd*.75:zc-1.9,w:1.8,h:.12,d:.16,mat:0xd9c23a,solid:false});
          const dis=zc===-2146.7&&sd===1&&i<3;
          if(dis){K.hpoly(0x2f6fb0,rect(x-1.15,zc+.2,x+1.15,zc+4.9),.04);K.floorText('장애인',{x,y:.05,z:zc+2.8,w:1.7,h:.9,fg:'#ffffff'});}
          bays.push([x,z,dbl===2?(sd>0?Math.PI:0):Math.PI,dis]);}}
      // Planted island with a kerb at both ends of each row.
      for(const x of[X0-1.3,X0+N*2.5+1.3]){const d=dbl===2?5:2.5,z=dbl===2?zc:zc+.1;K.box({x,y:.025,z,w:1.8,h:.16,d:d*2,mat:0xb9b6ac,solid:true});K.hpoly('grass',rect(x-.75,z-d+.15,x+.75,z+d-.15),.19);if(dbl===2)K.tree(x,z,{y:.19,h:7.5+((x+zc)%3+3)%3,kind:'zelkova'});}
    }
    // Aisle arrows and the stop lines at the ends of the aisles.
    for(const z of[-2136.7,-2156.7,-2179.5]){for(const x of[1000,1022])arrow(x,z,.05,z===-2156.7?-Math.PI/2:Math.PI/2);}
    // Entry lane on the east side: two-way, centre line, gate arms, booth, pay station.
    for(const x of[1040.2,1047.8])paint([x,-2108],[x,-2190],.12,.05,WL);
    for(let z=-2110;z>-2190;z-=6)paint([1044,z],[1044,z-3],.12,.05,0xe6b547);
    for(const z of[-2140,-2165]){arrow(1042.1,z,.05);arrow(1045.9,z,.05,Math.PI);}
    K.box({x:1044,y:.025,z:-2116,w:1.2,h:.18,d:5.2,mat:0xc9c9c0,solid:true});
    K.box({x:1044,y:.2,z:-2116.6,w:1.1,h:2.3,d:2,mat:0xe4e6e0,solid:true});K.box({x:1044,y:1.1,z:-2115.58,w:.8,h:.9,d:.04,mat:0x4d6a72,solid:false});K.box({x:1044,y:2.5,z:-2116.6,w:1.5,h:.12,d:2.4,mat:0x285480,solid:false});
    for(const[sx,lab]of[[-1,'입구'],[1,'출구']]){const px=1044+sx*.62,z=-2113.8;K.box({x:px,y:.2,z,w:.34,h:1.05,d:.34,mat:0xe9a52c,solid:true});
      beam([px,1.05,z],[px+sx*3.4,1.05,z],.045,0xf2f0e4);for(let k=0;k<4;k++)beam([px+sx*(.5+k*.8),1.05,z],[px+sx*(.85+k*.8),1.05,z],.047,0xd4442f);
      K.phys.addWall(px,z,px+sx*3.4,z,.025,1.2,.05,'jamwon_hangang');
      sign(lab,1044+sx*2,3.2,-2113.6,1.5,.5,0,sx<0?'#2f7a4f':'#b4402f','#ffffff');}
    for(const x of[1040.1,1047.9])box(x,.025,-2113.6,.12,3.5,.12,0x4b5654);box(1044,3.48,-2113.6,8,.1,.12,0x4b5654);
    sign(['잠원 제4주차장','한남대교 남단 · 공영주차장'],1044,3.75,-2113.5,5.4,.7,0,'#285480','#ffffff');
    sign(['주차요금 5분당 150원','무인정산 · 카드 전용'],1044,1.75,-2117.65,1,.55,Math.PI,'#f3f1e6','#26463c');
    K.box({x:986.4,y:.025,z:-2141.6,w:.75,h:1.75,d:.55,mat:0x2f5d86,solid:true});sign(['무인정산기','출차 전 사전정산'],986.4,1.3,-2141.3,.66,.4,0,'#f4d23c','#272a25');
    K.box({x:986.4,y:1.85,z:-2141.6,w:1.3,h:.06,d:1,mat:0x4e6166,solid:false});
    bins(986.6,-2138.6,Math.PI/2,.025);
  }
  rail([1048,-2111],[1048,-2187],.025);for(let z=-2118;z>-2187;z-=9){K.tree(1059,z,{h:9+(Math.abs(z)%3),kind:'zelkova'});lamp(1056,z+2,false,0,.6);}
  // Light poles in the median of the double rows (positions and lights as before).
  for(const z of[-2130,-2150,-2170])for(const x of[1003,1024])lamp(x,z+3.3,false,.025,.6);
    // Official bridge stair pin and verified stair/elevator route are retained.
    const stairs=[[960.36,-2145.90],[960.36,-2159],[980,-2159],[980,-2145.9]];
    // Raised outdoor slabs show plain concrete below (the kit default is an indoor ceiling with light panels).
    K.stairs(...stairs[0],...stairs[1],{ya:8.4,yb:4.2,w:2.7,rails:true,mat:'concrete'});deckSlab(rect(958.6,-2161,981.5,-2159),4.2,'sidewalk');K.stairs(...stairs[2],...stairs[3],{ya:4.2,yb:.025,w:2.7,rails:true,mat:'concrete'});strip(stairs[3],[985,-2145.9],3,.025,'sidewalk');
    // Forecourt outer edges (it projects west of the deck) and the middle landing: guarded everywhere except the stair mouths.
    rail([958.6,-2161],[981.5,-2161],4.2);rail([958.6,-2161],[958.6,-2159],4.2);rail([981.5,-2161],[981.5,-2159],4.2);rail([961.75,-2159],[978.6,-2159],4.2);
    // Night: the bridge stair had no light of its own. The lamp table counts the treads below the deck top with the under-deck panels,
    // so the stair's lights must stay below the deck top + 0.3 m, and more than 1.2 m off the flight and the landing (a light counted on
    // them would split the parking-lot tiles at the landing's height): a soffit panel like the others under the deck west of the lower
    // flight, and two low step lights on the deck 1.4 m east of the hole's rail for the upper flight.
    onDeck(()=>box(957.35,7.1,-2157.5,.3,.08,1.25,'emit',false,axis));light(957.35,7.05,-2157.5,.5);
    for(const z of[-2149,-2153]){onDeck(()=>{box(963.5,8.4,z,.25,.16,.5,C.dark);box(963.37,8.44,z,.02,.08,.4,'emit');});light(963.5,8.5,z,.5);}
    K.elevator({name:'한남대교 공원 승강기',x:966,z:-2147,w:2.2,d:2.2,rotY:Math.PI/2,floors:[{label:'1F',y:.025,name:'제4주차장'},{label:'2F',y:8.4+lift(966,-2147),name:'한남대교 보도'}]});slab(rect(962.5,-2150,978,-2144),.025,'sidewalk');
    zone('한남대교 보도',rect(955,-2151,973,-2140),8.4,'2F','공원 내려가는 계단',4);
    // Upper-mouth walls follow the descent: they never cap the stair opening.
    for(const x of[958.75,961.97]){box(x,8.4,-2146.3,.3,1.15,1.2,{tex:'concrete',color:0xeeeadd},true);beam([x,9.55,-2145.7],[x,5.35,-2159],.11,0xd4d2c8);for(let i=0;i<13;i++){const z=-2146.3-i*.92,y=8.4-(i*.92+.4)/13.1*4.2;box(x,y,z,.17,.95,.90,{tex:'wood',color:0xa88c70});}beam([x,9.05,-2146],[x,4.95,-2158.8],.04,0x4b5654);}
    box(960.36,8.405,-2145.55,2.65,.03,.55,0xe4b83e);for(let i=0;i<17;i++)for(let j=0;j<3;j++)K.cyl({x:959.13+i*.15,y:8.435,z:-2145.72+j*.16,r:.035,h:.018,mat:0xf3cb58,seg:6});
    K.texture('jamwon_gate_stripe',128,256,(g,w,h)=>{g.fillStyle='#e5b92d';g.fillRect(0,0,w,h);g.strokeStyle='#242824';g.lineWidth=28;for(let y=-180;y<360;y+=70){g.beginPath();g.moveTo(-20,y);g.lineTo(w+20,y+140);g.stroke();}},[.7,1.4]);
    box(958.05,8.4,-2144.8,.62,1.12,.18,'jamwon_gate_stripe');for(const dx of[-.37,.37])beam([958.05+dx,8.4,-2144.8],[958.05+dx,9.62,-2144.8],.05,0xc9cfcb);for(let i=0;i<10;i++){const t=i*Math.PI/10-.022,v=(i+1)*Math.PI/10+.022;beam([958.05+Math.cos(t)*.37,9.62+Math.sin(t)*.37,-2144.8],[958.05+Math.cos(v)*.37,9.62+Math.sin(v)*.37,-2144.8],.05,0xc9cfcb);}
    for(const[x,z]of[[957.5,-2144.8],[962.5,-2145.1],[957.2,-2142.8]])trafficCone(x,z,8.4);
    for(const[x,col]of[[956.3,0x388865],[957.1,0xa7b8ac]]){box(x,8.4,-2144.9,.65,1.02,.65,col);box(x,9.2,-2144.54,.27,.22,.025,0x24332c);sign('분리수거',x,8.94,-2144.54,.55,.16,0,'#f2f1e8','#24453c');}
    K.texture('jamwon_no_motorcycle',128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#c9342e';g.beginPath();g.arc(64,64,62,0,Math.PI*2);g.fill();g.fillStyle='#f6f5eb';g.beginPath();g.arc(64,64,49,0,Math.PI*2);g.fill();g.strokeStyle='#232a27';g.lineWidth=5;for(const x of[37,90]){g.beginPath();g.arc(x,83,15,0,Math.PI*2);g.stroke();}g.beginPath();g.moveTo(37,83);g.lineTo(56,56);g.lineTo(73,83);g.lineTo(90,83);g.lineTo(78,48);g.lineTo(68,48);g.moveTo(49,61);g.lineTo(69,61);g.stroke();g.strokeStyle='#c9342e';g.lineWidth=9;g.beginPath();g.moveTo(31,20);g.lineTo(99,108);g.stroke();},[1,1],{transparent:true,doubleSide:true});
    K.cyl({x:957.5,y:8.4,z:-2146.5,r:.045,h:3.1,mat:C.steel,seg:8});box(957.5,10.65,-2146.5,.75,.75,.025,'jamwon_no_motorcycle');sign('오토바이통행금지',957.5,10.4,-2146.48,.9,.22,0,'#efeee7','#202a28');
    // Clock/crossing composition, placed under a box girder rather than lawn.
    K.texture('jamwon_clock',256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#55635d';g.beginPath();g.arc(128,128,122,0,Math.PI*2);g.fill();g.fillStyle='#eeeee2';g.beginPath();g.arc(128,128,109,0,Math.PI*2);g.fill();g.strokeStyle='#2d4443';g.lineWidth=4;for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(128+Math.sin(a)*87,128-Math.cos(a)*87);g.lineTo(128+Math.sin(a)*101,128-Math.cos(a)*101);g.stroke();}g.lineWidth=7;g.beginPath();g.moveTo(128,128);g.lineTo(84,94);g.moveTo(128,128);g.lineTo(166,61);g.stroke();},[1,1],{transparent:true,doubleSide:true});
    const cp=P(101,-.6),cr=P(101,-1.25);K.cyl({x:cp[0],z:cp[1],y:.065,r:.075,h:5,mat:C.dark,seg:10});box(cr[0],3.2,cr[1],.85,.85,.025,'jamwon_clock',false,axis);const armA=P(101,-1.9),armB=P(101,.7);beam([armA[0],4.75,armA[1]],[armB[0],4.75,armB[1]],.035,C.dark);for(const t of[-1.8,.6]){const p=P(101,t);box(p[0],4.7,p[1],.7,.1,.28,0x78877d,false,axis);box(p[0],4.685,p[1],.58,.025,.2,'emit',false,axis);}
    sign(['횡단보도','속도를 줄이시오'],cp[0],2.5,cp[1],.8,.75,axis,'#2574a6');for(let i=0;i<5;i++){const p=P(93+i*.38,-4);paint(P(93+i*.38,-5.5),P(93+i*.38,-2.5),.18,.091,0xf0e1b1);}
    for(const s of[101,110,121]){const p=P(s,2.4);bench(p[0],p[1],axis);}
    // Rental forecourt and actual painted pier; no freestanding panda sphere.
    K.texture('jamwon_rental_pavers',128,128,(g,w,h)=>{g.fillStyle='#8c8d7e';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){g.fillStyle=(i+j)%3?'#aaa18c':'#ae8b7b';g.fillRect(i*18+(j%2)*9-9,j*16+1,16,14);}},[2,2]);
    slab(rect(969,-2209,991,-2189),.07,'jamwon_rental_pavers');box(971,.07,-2203.8,2.8,6.4,2.8,concrete,true);box(982,.07,-2206.8,5.7,2.7,3.5,0x8d9b91,true);box(982,1.1,-2205.02,4.4,1.05,.04,0x405650);box(982,2.77,-2206.8,6.1,.2,4,0x456962);sign('자전거 대여소',982,2.45,-2204.98,4.5,.5,0,'#3a6056');
    K.texture('jamwon_panda_mural',256,256,(g,w,h)=>{g.fillStyle='#a9aca0';g.fillRect(0,0,w,h);g.fillStyle='#73835d';g.fillRect(0,208,w,48);g.fillStyle='#24312d';g.beginPath();g.ellipse(112,170,66,47,-.4,0,Math.PI*2);g.fill();g.fillStyle='#edeee4';g.beginPath();g.ellipse(127,141,59,73,-.35,0,Math.PI*2);g.fill();g.fillStyle='#26302b';g.beginPath();g.ellipse(105,165,67,19,-.5,0,Math.PI*2);g.fill();for(const[x,y]of[[91,69],[157,75]]){g.beginPath();g.arc(x,y,17,0,Math.PI*2);g.fill();}g.fillStyle='#eeeeE5';g.beginPath();g.ellipse(126,99,44,40,0,0,Math.PI*2);g.fill();g.fillStyle='#27312c';for(const[x,y]of[[108,96],[143,100]]){g.beginPath();g.ellipse(x,y,10,15,.4,0,Math.PI*2);g.fill();}g.beginPath();g.ellipse(125,117,10,6,0,0,Math.PI*2);g.fill();},[2.7,2.7]);
    box(971,.25,-2202.38,2.7,2.7,.025,'jamwon_panda_mural');for(const[x,z]of[[969,-2210],[993,-2211]])K.tree(x,z,{h:9,kind:'pine'});
    // A curved green approach deck remains clear above the bike racks. It leaves the bridge's east
    // edge (17 m off the axis) and rejoins it downstream, so neither end hangs in mid-air. Joints are
    // mitred, both ends are trimmed to the bridge edge (its railing closes them), and piers carry it.
    const curve=[P(76.5,17),P(89,28),[985,-2215],[987,-2228],[984,-2240],[978,-2253],[969,-2266],P(167.4,35),P(181.5,26.5),P(193,17)],last=curve.length-1;
    const flank=k=>curve.map((p,i)=>{const c=curve[Math.max(0,i-1)],d=curve[Math.min(last,i+1)],l=Math.hypot(d[0]-c[0],d[1]-c[1]),dx=(d[0]-c[0])/l,dz=(d[1]-c[1])/l,g=[p[0]-dz*2.8*k,p[1]+dx*2.8*k];
      if(i>0&&i<last)return g;const t=(17-(g[0]-a[0])*n[0]-(g[1]-a[1])*n[1])/(dx*n[0]+dz*n[1]);return[g[0]+dx*t,g[1]+dz*t];});
    const fl=flank(-1),fr=flank(1);
    onDeck(()=>{for(let i=1;i<=last;i++){K.slab([fl[i-1],fr[i-1],fr[i],fl[i]],8.5,{mat:'jamwon_lot',under:0x91aa94,thick:1.4});rail(fl[i-1],fl[i],8.5);rail(fr[i-1],fr[i],8.5);}});
    for(const[x,z]of[[985,-2215],[985.5,-2234],[973.5,-2259.5],[957.7,-2277.3]])pier(x,z,1.5,7.1,1.5);
  K.detail({name:'한남대교 하부와 제4주차장',floor:'1F',rect:[875,-2370,1064,-2106],y0:0,y1:6},()=>{
    for(let row=0;row<3;row++)for(let i=0;i<16;i++){const x=973.6+i*.72,z=-2194-row*3.1;bicycle(x,z,Math.PI/2,.07,[0x394240,0x993f37,0xd4d7ca][(i+row)%3]);box(x,.87,z-.6,.36,.25,.36,0x5b6762);box(x,1.12,z-.6,.37,.025,.37,0xa1aaa2);}
    const paints=[0xe1e3d9,0x667783,0x303a3f,0xa8c9bd,0xc6c9c2,0xc4a55d,0x7a2f2c];
    bays.forEach(([x,z,yaw,dis],i)=>{if(dis||(i*7+3)%10<5)return;K.vehicle({x,y:.025,z,rotY:yaw,body:i%5===2?'suv':'car',color:paints[i%paints.length]});});
      for(let i=0;i<8;i++){const x=941+(i%2)*1.1,z=-2169-Math.floor(i/2)*1.2;for(const[a,b]of[[[x,z],[x+1,z]],[[x,z],[x,z+1.1]],[[x+1,z],[x+1,z+1.1]],[[x,z+1.1],[x+1,z+1.1]]])paint(a,b,.07,.04,[0xe6d06c,0xc97b72,0x8bb7c1][i%3]);K.floorText(String(i+1),{x:x+.5,y:.05,z:z+.55,w:.5,h:.6,fg:'#ffffff'});}
      sign('사방치기',941,1.7,-2167,2.8,.5);for(const x of[939.75,942.25])box(x,0,-2167,.07,1.95,.07,C.dark,false);bench(944,-2159);bench(949,-2159);sign('한남대교',971,3.8,-2184,4,.8,0,'#205b97');
      // The board hangs from the deck soffit (7.3) between two girders.
      for(const x of[969.6,972.4])beam([x,4.2,-2184],[x,7.3+lift(x,-2184),-2184],.03,C.dark);
      for(const[s,off,sit]of[[110,2.4,true],[137,-7,false],[147,-7,false],[128,-4,false]]){const p=P(s,off);K.person(p[0],.065,p[1],{sit,rotY:axis,shirt:s%2?0x548293:0xc38b75});}const cy=P(150,-4);bicycle(cy[0],cy[1],axis+Math.PI/2,.065,0x354b4c);K.person(cy[0],.22,cy[1],{sit:true,shirt:0xb64e46,rotY:axis});
    });
}
