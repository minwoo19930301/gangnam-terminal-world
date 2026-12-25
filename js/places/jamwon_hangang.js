// 잠원한강공원: riverside park between 반포한강공원 and 한남대교 on its real OSM outline and terrain.
// Rebuilt 2026-12-26. Helper modules (jamwon_hangang-*.js) hold the parts:
//   tools      shared drawing helpers and registers        planting   shrubs, hedges, reeds, beds, poplars
//   underpass  신잠원나들목 · 잠원나들목 and the levee       riverway   through lanes, poplar stretch, east river reach
//   bank       stepped courses, riprap, reed belt, guards  courts     tennis, basketball, futsal, badminton
//   pool       잠원수영장 terrace (closed for rebuilding)    amenities  toilets, kiosks, shelters, 제6주차장, rental
//   vessels    서울웨이브 · 서울로얄마리나 · 잠원1호 선상 편의점    hannam     한남대교 남단 and 제4주차장
// Local OSM is preserved at its real coordinates; unrecorded facilities are anchored by source pins or marked as
// estimates in data/research/jamwon_hangang.json. Dimensions and heights are reconstructions.
import { tools } from './jamwon_hangang-tools.js';
import { planting } from './jamwon_hangang-planting.js';
import { underpasses } from './jamwon_hangang-underpass.js';
import { riverway, riverExtension } from './jamwon_hangang-riverway.js';
import { riverBank } from './jamwon_hangang-bank.js';
import { sportsGround } from './jamwon_hangang-courts.js';
import { poolCompound } from './jamwon_hangang-pool.js';
import { amenities } from './jamwon_hangang-amenities.js';
import { seoulWaveVessel, marina, floatingHouse, gangway } from './jamwon_hangang-vessels.js';
import { hannamBridge } from './jamwon_hangang-hannam.js';
const PATHS=[305677075,919393789,919393790,697678242,697678244,697678248,892370125,892370126,892370127,408858834,1497710475,1497710499,1497710500,949348575,949348576];
export const meta={id:'jamwon_hangang',name:'잠원한강공원',claims:[],claimRoads:[...PATHS,282194887,282194888,703825832,1497710476],claimAreas:[981963451,1532626249],sources:['data/osm.json','refs/aerial/jamwon_park.jpg','refs/interior/jamwon_park/notes.json','https://hangang.seoul.go.kr/www/contents/657.do?mid=454','https://magazine.sfac.or.kr/html/view.asp?PubDate=202004&CateMasterCd=300&CateSubCd=2336','https://www.directwedding.co.kr/weddinghall/marevo-in-wave','https://mediahub.seoul.go.kr/archives/2017290']};
export function build(K){
  const J=tools(K);
  const {C,tau,area,road,rect,box,sign,slab,zone,spawn,frame,dist,mix,len,band,strip,elbow,paint,arc,disc,beam,rod,rail,guard,bench,lamp,chair,table,cone,bicycle,bins,bikeStands,
    cutouts,subtract,ground,park,paths,reserved,lit,posts,LAWN,relief,rnd}=J;
  // Direct colours avoid multiplying an already dark asphalt/green grass map.
  for(const[key,col]of[['jamwon_orange','#c58b68'],['jamwon_walk_orange','#cfa181'],['jamwon_wet_path','#555951'],['jamwon_mud','#81735e']])K.texture(key,256,256,(g,w,h)=>{
    g.fillStyle=col;g.fillRect(0,0,w,h);const r=K.rand(1509);
    for(let i=0;i<4200;i++){g.fillStyle=i%3?'#d9cbb91a':'#25362519';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
  },[2,2]);
  // Small concrete block pavers of the walks; warm grey with a few darker units.
  K.texture('jamwon_pavers',256,256,(g,w,h)=>{g.fillStyle='#8f8b80';g.fillRect(0,0,w,h);const r=K.rand(4127);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const v=178+Math.floor(r()*26),warm=r()<.18;g.fillStyle=warm?`rgb(${v-8},${v-22},${v-34})`:`rgb(${v},${v-3},${v-12})`;g.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);}},[1.6,1.6]);
  // Cycle lane asphalt: fine dark aggregate, lighter than the carriageway map.
  K.texture('jamwon_cycle',256,256,(g,w,h)=>{g.fillStyle='#676a67';g.fillRect(0,0,w,h);const r=K.rand(2291);for(let i=0;i<5200;i++){g.fillStyle=i%3?'#ffffff12':'#10141416';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}},[2.5,2.5]);
  // Lane colours of the riverside through route (the 한남 hues): authored directly, a tint over the dark asphalt map rendered near-black.
  for(const[key,col]of[['jamwon_lane_red','#ad5146'],['jamwon_lane_green','#477c6d'],['jamwon_cycle_light','#989a96']])K.texture(key,128,128,(g,w,h)=>{const r=K.rand(940);g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<800;i++){g.fillStyle=i%2?'#ffffff0d':'#1820200c';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}},[3,3]);
  const G=planting(K,J),A=amenities(K,J,G);
  const WHITE=0xf3f1e4,YELLOW=0xe9c24a;
  // Painted bicycle with a direction arrow, read when riding along (ux,uz).
  function bikeMark(x,z,ux,uz,y,col=WHITE){
    const P=(s,t)=>[x+ux*s-uz*t,z+uz*s+ux*t],a0=Math.atan2(uz,ux);
    for(const s of[-.42,.42]){const c=P(s,0);arc(c[0],c[1],.27,0,tau,.06,y,col,10);}
    for(const[p,q]of[[[-.42,0],[-.08,-.02]],[[-.08,-.02],[.2,.36]],[[.2,.36],[-.3,.36]],[[-.3,.36],[-.08,-.02]],[[.2,.36],[.42,0]],[[.2,.36],[.3,.5]]])paint(P(p[0],p[1]),P(q[0],q[1]),.06,y,col);
    K.hpoly(col,[P(1.1,-.07),P(1.75,-.07),P(1.75,-.24),P(2.2,0),P(1.75,.24),P(1.75,.07),P(1.1,.07)],y);void a0;
  }
  underpasses(K,J);
  const access=J.access;
  // Levee footprints (the grass sheets stand 5 m over the ground there): no tree, lamp or bench is set out inside them.
  for(const[m,s]of[[[283.79,-1330.92],[344.24,-1268.03]],[[678.49,-1805.34],[770,-1675]]]){const L=len(m,s),u=[(s[0]-m[0])/L,(s[1]-m[1])/L],n=[-u[1],u[0]],Q=(a,t)=>[m[0]+u[0]*a+n[0]*t,m[1]+u[1]*a+n[1]*t];reserved.push([Q(-1.6,-106),Q(L+2,-106),Q(L+2,106),Q(-1.6,106)]);
    // The concrete apron in front of each park portal lay under the lawn sheet: cut the grass there.
    cutouts.push([Q(-7.05,-12.05),Q(-.95,-12.05),Q(-.95,12.05),Q(-7.05,12.05)]);}
  zone('잠원한강공원',park,0,'1F','한강 산책로 · 잔디 쉼터',12);

  // ================= west reach: the OSM walks and the 한강남자전거길 pair =================
  // 892370127 is a 20 m footway stub whose east end joins nothing in OSM: left out.
  const manual=new Set([1497710475,1497710499,1497710500,949348575,949348576,408858834,892370127]);
  for(const id of PATHS)if(!manual.has(id))for(const r of road(id)){
    const cy=r.hw==='cycleway',w=cy?Math.max(2,r.width):Math.max(2.5,r.width),mat=cy?'jamwon_cycle':'jamwon_pavers';let run=0;
    for(let i=1;i<r.pts.length;i++){
      const a=r.pts[i-1],b=r.pts[i],L=len(a,b);strip(a,b,w,.065,mat);paths.push([a,b,w]);if(i>1)elbow(r.pts[i-2],a,b,w,.065,mat);
      if(L<.2){run+=L;continue;}
      const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,e=band(a,b,w-.22);
      if(cy){
        // White edge lines, and a bicycle mark with its arrow about every 70 m (each way of the pair is one-way).
        paint(e[0],e[3],.09,.078,WHITE);paint(e[1],e[2],.09,.078,WHITE);
        if(Math.floor((run+L)/70)>Math.floor(run/70)&&L>3){const m=mix(a,b,.5);bikeMark(m[0],m[1],ux,uz,.079);}
      }else{
        // Granite edging both sides of the block paving.
        const k=band(a,b,w+.14);K.hpoly(C.granite,band(k[0],k[3],.14),.07);K.hpoly(C.granite,band(k[1],k[2],.14),.07);
      }
      run+=L;
    }
  }
  // Lamp runs: [a,b,verge offset from the axis,ya,yb,land side only]. The posts are set out after every path and facility exists.
  for(const id of PATHS)if(!manual.has(id))for(const r of road(id))for(let i=1;i<r.pts.length;i++)lit.push([r.pts[i-1],r.pts[i],Math.max(r.hw==='cycleway'?2:2.5,r.width)/2+.8]);
  // HF_90/110/130: paired cycle and walking lanes continue out of the tunnel.
  // Their surveyed axis is fixed; widths and the exact crossing paint are inferred.
  for(const r of road(408858834))for(let i=1;i<r.pts.length;i++){
    const a=r.pts[i-1],b=r.pts[i];strip(a,b,3.8,.065,{tex:'jamwon_orange',gloss:.3});
    slab(band(a,b,1.85,2.85),.065,{tex:'jamwon_walk_orange',gloss:.3});paths.push([a,b,9]);lit.push([a,b,4.9,0,0,true]);
    if(i<3)paint(a,b,.09,.081,0xd8ba70);
    else if(i===3)paint(a,mix(a,b,.15),.09,.081,0xd8ba70);
    const p=band(a,b,3.8);paint(p[1],p[2],.12,.081);
  }
  // HF_130: the zebra lies on a transverse service road, not on orange paving.
  // It serves the fitness ground (OSM 1532626249) and ends at that ground's north corner, not out in the lawn.
  strip([247.5,-1373.2],[265.4,-1392.05],5.8,.086,{tex:'jamwon_wet_path',gloss:.3});
  const crossingA=[259.74,-1376.82],crossingB=[251.9,-1384.26];
  slab(band(crossingA,crossingB,1.85,2.85),.091,{tex:'jamwon_walk_orange',gloss:.3});
  {const q=band(crossingA,crossingB,3.8);paint(q[1],q[2],.12,.102);}
  // A separate tree-lined walking path reaches Wave's shore gangway. It never
  // cuts across the water to the cafe (HF_185/215); both ends meet mapped paths.
  const waveWalk=[[253.4,-1385.7],[248,-1404],[247,-1430],[243,-1453],[238.4,-1472.59]];
  for(let i=1;i<waveWalk.length;i++){strip(waveWalk[i-1],waveWalk[i],2.5,.065,i<3?{tex:'jamwon_wet_path',gloss:.3}:'jamwon_mud');paths.push([waveWalk[i-1],waveWalk[i],5.5]);}
  const dirtSpur=[[243,-1453],[236,-1453],[227,-1456],[219,-1453]];
  for(let i=1;i<dirtSpur.length;i++){strip(dirtSpur[i-1],dirtSpur[i],1.6,.07,'jamwon_mud');paths.push([dirtSpur[i-1],dirtSpur[i],3.5]);}
  // HF_215: irregular damp margins and three puddles around the worn spur.
  for(let j=1;j<dirtSpur.length;j++){
    const a=dirtSpur[j-1],b=dirtSpur[j],len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len;
    for(let k=0;k<Math.ceil(len*2);k++){const q=mix(a,b,k/(Math.ceil(len*2))),off=(k%2?1:-1)*(.7+(k%4)*.11),r=.2+(k%3)*.1;
      K.hpoly('jamwon_mud',Array.from({length:9},(_,i)=>[q[0]+nx*off+Math.cos(i*Math.PI*2/9)*r,q[1]+nz*off+Math.sin(i*Math.PI*2/9)*r*.7]),.074);}
  }
  // HF_215 wet streaks reflect the sky: long broken margins, not oval stones.
  for(const[x,z,len,w]of[[234.5,-1453.45,3.1,.34],[228.4,-1455.65,3.8,.27],[221.4,-1453.8,2.8,.3]]){
    const edge=Array.from({length:9},(_,i)=>[x-len/2+i*len/8,z+Math.sin(i*2.6)*w*.17]);
    for(let j=0;j<3;j++){
      const ww=w*(1-j*.24),p=[...edge.map((a,i)=>[a[0],a[1]-ww*(.5+.3*Math.sin(i*1.7))]),...edge.map((a,i)=>[a[0],a[1]+ww*(.4+.25*Math.cos(i*2.3))]).reverse()];
      K.hpoly({color:[0x8f8279,0x9a908a,0xb0aaa7][j],gloss:.5},p,.076+j*.001);
    }
  }
  strip([213,-1445],[226,-1462],3,.082,{color:0xbcbcb8,gloss:.3});
  const crossA=[190.22,-1424.12],crossB=[238.4,-1472.59],crossL=Math.hypot(crossB[0]-crossA[0],crossB[1]-crossA[1]);
  const crossAt=.6;K.hpoly({color:0xbcbcb8,gloss:.3},band(mix(crossA,crossB,Math.max(0,crossAt-20/crossL)),mix(crossA,crossB,Math.min(1,crossAt+20/crossL)),3),.087);
  // JW-C2: keep the surveyed-side leaf viewpoint; yaw77 looks between vessel
  // and bank. Tape is perpendicular at2m and water begins2.5m beyond it.
  const leafYaw=77*Math.PI/180,leafP=(s,t)=>[203-Math.sin(leafYaw)*s+Math.cos(leafYaw)*t,-1447.8-Math.cos(leafYaw)*s-Math.sin(leafYaw)*t];
  // City-owned river geometry includes the small landward part of this inlet.
  // Cut the full patch out of park grass without rendering a second water face.
  cutouts.push([leafP(4.5,-11),leafP(4.5,11),leafP(30,11),leafP(30,-11)]);
  // Keep trunks outside the whole adjoining walking/cycle width, including bends.
  // Invoked by lazy detail only, after bikeLink below has been initialized.
  function vergePoint(x,z){
    for(let pass=0;pass<5;pass++)for(const[route,w]of[[waveWalk,2.5],[bikeLink,3],[dirtSpur,1.6]])for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)),qx=a[0]+t*dx,qz=a[1]+t*dz,L=Math.hypot(x-qx,z-qz),clear=w/2+.78;
      if(L<clear){const nx=L>.001?(x-qx)/L:-dz/Math.sqrt(l2),nz=L>.001?(z-qz)/L:dx/Math.sqrt(l2);x=qx+nx*clear;z=qz+nz*clear;}
    }
    return[x,z];
  }
  for(const[x,z]of[[265,-1378],[278,-1353]]){K.streetLight?.(x+.55,4.62,z,.45);posts.push([x,z]);}
  // Complete ways above preserve the three western paths across the Banpo edge.
  strip([226.35,-1384.83],[238.65,-1389.18],3,.065,{tex:'jamwon_orange',gloss:.3});strip([222.75,-1391.13],[238.65,-1389.18],2,.066,{tex:'jamwon_orange',gloss:.3});
  // The grey cycleways meet these connectors at about 45 degrees: a round orange pad as wide as the connector
  // covers both the outside notch and the square grey end at each joint.
  for(const[x,z,w,y]of[[222.75,-1391.13,2,.067],[226.35,-1384.83,3,.067]])K.hpoly({tex:'jamwon_orange',gloss:.3},Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*w/2,z+Math.sin(i*Math.PI/8)*w/2]),y);
  riverway(K,J);
  const promenade=J.promenade,popHeight=J.popHeight;
  // This inferred connector used to cut diagonally through waveWalk at the
  // same height, producing the brown wedge in HF_185. Follow its west side.
  const bikeLink=[[238.65,-1389.18],[242,-1404],[241,-1430],[237,-1453],[238.4,-1472.59],[262,-1486],[289.49,-1501.82]];
  for(let i=1;i<bikeLink.length;i++){strip(bikeLink[i-1],bikeLink[i],3,.05,'jamwon_wet_path');paths.push([bikeLink[i-1],bikeLink[i],4]);lit.push([bikeLink[i-1],bikeLink[i],2.3]);}
  for(let i=1;i<3;i++){const a=waveWalk[i-1],b=waveWalk[i],q=band(a,b,.16,-1.38);slab(q,.13,0x9faaa2);}
  // The two OSM gangways: the 서울웨이브 one is shortened to the moved hull as before; both are steel truss gangways now.
  gangway(K,J,[192.82,-1511.13],[234.12,-1476.21],3.2,.12,{deck:{tex:'wood',color:0xa6aba4},lit:true,wetFrom:7,wetTo:36,bankEnd:'b'});
  for(const r of road(949348575))gangway(K,J,r.pts[0],r.pts[1],3.2,.12,{wetFrom:12,wetTo:13,bankEnd:'b'});
  // Life rings on the 서울웨이브 gangway rails.
  {const p=band([192.82,-1511.13],[234.12,-1476.21],3.2);for(const[a,b]of[[p[0],p[3]],[p[1],p[2]]])for(const t of[.2,.75]){const q=mix(a,b,t),dx=(b[0]-a[0])/len(a,b),dz=(b[1]-a[1])/len(a,b);for(let j=0;j<12;j++){const u=j*Math.PI/6,v=(j+1)*Math.PI/6;beam([q[0]+dx*.3*Math.cos(u),.77+.3*Math.sin(u),q[1]+dz*.3*Math.cos(u)],[q[0]+dx*.3*Math.cos(v),.77+.3*Math.sin(v),q[1]+dz*.3*Math.cos(v)],.06,j%3?0xdf713c:0xf1e9d5);}}}
  // The marina gangway lands on the lawn bank; a railed boardwalk carries it up to the poplar path.
  const gangA=[283.48,-1546.43],gangB=[298.2,-1532.7],gangM=mix(gangA,gangB,.8);strip(gangA,gangM,3.2,.12,'wood',1.085);strip(gangM,gangB,3.2,1.085,'wood',1.085);paths.push([gangA,gangB,5]);
  for(let k=0;k<4;k++){const q=band(mix(gangA,gangB,k*.2),mix(gangA,gangB,(k+1)*.2),3.2),y=.02+.965/.8*(k+.5)*.2;rail(q[0],q[3],y);rail(q[1],q[2],y);}
  // OSM promenade node to OSM Wave shore bridge: pave the 5.6m joining apron.
  strip([238.4,-1472.59],[234.12,-1476.21],4.4,.065,'jamwon_pavers',.12);
  paths.push([[238.4,-1472.59],[234.12,-1476.21],5]);
  const fitness=area(1532626249).poly;slab(fitness,.03,{tex:'jamwon_pavers',color:0xe6dcc6});zone('잠원 체력단련장',fitness,0);reserved.push(fitness);
  A.fitness(fitness);
  // ---- exit of 신잠원나들목: planting, boards and the first furniture a visitor meets ----
  A.toilet(287,-1356,-1.08);strip([282.06,-1353.36],[276,-1353.8],2.2,.05,'jamwon_pavers');paths.push([[282.06,-1353.36],[276,-1353.8],2.8]);
  A.guideMap(283.9,-1344.2,-1.08);A.fountain(280.4,-1349.6);
  K.detail({name:'신잠원 출구와 서울웨이브 산책길',floor:'1F',rect:[190,-1480,290,-1330],y0:0,y1:7},()=>{
    const a=[259.74,-1376.82],b=[251.9,-1384.26],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
    for(let i=0;i<6;i++){const p=mix(a,b,(3.2+i*.8)/L);paint([p[0]-nx*1.78,p[1]-nz*1.78],[p[0]+nx*1.78,p[1]+nz*1.78],.46,.102);}
    const stop=mix(a,b,1.7/L);paint([stop[0]-nx*1.85,stop[1]-nz*1.85],[stop[0]+nx*1.85,stop[1]+nz*1.85],.22,.103);
    box(256.8,0,-1389,.08,2.4,.08,C.post);sign(['한강공원','서울웨이브아트센터 →'],256.8,2,-1389,2.3,.75,.8,'#386b8a');
    cone(256.1,-1382.5,.065);lamp(265,-1378,false,0,0);lamp(278,-1353,false,0,0);
    for(const[x,z,k]of[[250,-1419,'knit'],[250.6,-1420,'cardigan'],[244,-1440,'suit'],[272,-1359,'stripe'],[273,-1360,'knit']])K.person(x,.065,z,{rotY:(x*3+z)%6,outfit:k});
    bins(268.6,-1371.5,.5);bench(262.4,-1363.2,5.2);bench(257.4,-1373.5,5.2);
    // Low flowering bed where the lanes meet the bank viewpoint (the pergola of gourds of the 2025 walk, out of season).
    K.hpoly('jamwon_flowers',[leafP(-2,-10),leafP(-2,10),leafP(4.4,10),leafP(4.4,-10)],.09);
    for(let i=0;i<34;i++){const q=leafP(-1.6+((i*37)%56)/10,-9.5+((i*53)%190)/10);G.tuft(q[0],q[1],.09,.55);}
    for(let i=0;i<40;i++){const p=leafP(4.5,-10+i*.5),q=leafP(4.5,-10+(i+1)*.5);beam([p[0],.5,p[1]],[q[0],.5,q[1]],.018,i%2?0xece3cd:0xdd8b49);}
    for(const t of[-10,-5,0,5,10]){const[x,z]=leafP(4.5,t);box(x,.05,z,.06,.5,.06,0x8b8d7a);}
  });
  // Trees along the exit lanes and the walk to 서울웨이브: the big canopy trees stand on the left (river-side) verge.
  for(const r of road(408858834))for(let i=1;i<r.pts.length;i++){
    const a=r.pts[i-1],b=r.pts[i],L=len(a,b);if(L<1)continue;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
    for(let j=0;j<Math.ceil(L/9);j++){
      const q=mix(a,b,Math.min(.96,(4+j*9+(j%3)*1.3)/L)),off=-(7.5+(j%3)*2),[x,z]=vergePoint(q[0]+nx*off,q[1]+nz*off);
      if(J.clear(x,z,1))K.tree(x,z,{h:8+((i*3+j*7)%5),kind:(i+j)%3?'zelkova':'plane'});
      if(j%2===0&&!(i===1&&j===0)){const[x1,z1]=vergePoint(q[0]+nx*11,q[1]+nz*11);if(J.clear(x1,z1,1))K.tree(x1,z1,{h:8.5+(j%3),kind:'zelkova'});}
    }
  }
  for(let j=0;j<7;j++)G.shrub(274.6+(j%3)*.9,-1361.2+Math.floor(j/3)*1.5,1+(j%2)*.2,1.1+(j%3)*.15);
  for(const[x,z,h]of[[252,-1390,6.5],[257.5,-1387.5,7.2],[247.5,-1396,6.8]])K.tree(x,z,{h,kind:'maple'});
  // A row of zelkovas and ginkgos flanks the walking path; trunks leave its full 2.5 m clear.
  for(let i=0;i<12;i++){const z=-1396-i*5.8,j=waveWalk.findIndex((p,k)=>k>0&&p[1]<=z),a=waveWalk[j-1],b=waveWalk[j],x=a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]);
    for(const side of(i===2||i===8?[-1,1]:[1])){const[xx,zz]=vergePoint(x+side*(side<0?2.8:3.5),z);K.tree(xx,zz,{h:8+(i%3)*.6,kind:i%4===3?'ginkgo':'zelkova'});}
    if(i%4===1){const[bx,bz]=vergePoint(x+5.2,z+2.6);bench(bx,bz,-Math.PI/2);}
  }
  // ---- riverside terrace (photo 10): paving runs out to the coping of the stepped bank, whose guard is its railing ----
  const riverA=[51,-1382],riverB=[111,-1387];
  slab([[51,-1383.64],[68.23,-1386.34],[103.99,-1389.86],[111,-1391.14],[111.34,-1382.94],[51.34,-1377.94]],.065,{tex:'jamwon_pavers',color:0xe9e2d0});
  reserved.push([[49,-1391.5],[113,-1393.5],[113,-1376.5],[49,-1376.5]]);
  // Two posts on the land edge of this paved riverside terrace (it had none, and the park lamps 20 m inland left it black at night).
  {const e=band(riverA,riverB,0,4.6);for(const t of[.15,.62]){const p=mix(e[0],e[2],t);lamp(p[0],p[1],false,.065,.6,6.2);}}
  K.detail({name:'잠원 수변 산책 쉼터',floor:'1F',rect:[50,-1392,112,-1373],y0:0,y1:4},()=>{
    for(let i=0;i<6;i++){const p=mix(riverA,riverB,.12+i*.14);K.person(p[0],.065,p[1]-(i%2?.2:1.4),{rotY:i%2?Math.PI:0,outfit:['knit','cardigan','stripe','suit'][i%4]});}
    bicycle(74,-1381,.7,.065);bicycle(88,-1382.4,-.4,.065,0x626b70);
    for(const t of[.3,.52,.74,.93]){const p=mix(riverA,riverB,t);bench(p[0]+.3,p[1]+3.2,.083,.065);}
    bins(96.4,-1382.4,.083,.065);
    for(const t of[.08,.42,.84]){const p=mix(riverA,riverB,t);K.cyl({x:p[0],y:.065,z:p[1]+3.6,r:.5,h:.5,mat:0xb5b2a6,seg:10});G.shrub(p[0],p[1]+3.6,.55,.7,.5);}
  });
  // ---- picnic lawn (photos 02 and 11): tents, shelters, the banner mast ----
  reserved.push(rect(14,-1244,70,-1182));
  // The lawn-edge strip runs on south to the paver footway (892370125 passes x 16 at z -1166), so it no longer ends square on the grass.
  strip([16,-1166],[16,-1245],2.5,.04,'jamwon_pavers');paths.push([[16,-1166],[16,-1245],2.5]);
  A.shelter(23.5,-1190.5,.2);A.shelter(62,-1214,1.2);
  for(const[x,z,h,k]of[[32,-1203,10,'zelkova'],[22,-1225,10,'zelkova'],[51,-1210,11,'plane'],[61,-1234,9,'zelkova'],[57.5,-1229.5,10,'maple'],[41,-1241,9,'zelkova'],[29,-1186,9,'cherry'],[66,-1200,8,'cherry']])K.tree(x,z,{h,kind:k});
  K.detail({name:'잠원 잔디와 피크닉 쉼터',floor:'1F',rect:[5,-1350,90,-1165],y0:0,y1:10},()=>{
    const tents=[[27,-1200],[39,-1208],[28,-1220],[38,-1197],[46,-1216],[20,-1212],[55,-1203],[34,-1231],[57,-1223],[21,-1236],[44,-1235]];
    for(let i=0;i<tents.length;i++){
      const[x,z]=tents[i],col=[0xe0b127,0x496959,0x39505c,0x469591,0xc9553f][i%5],r=(i*1.3)%3;
      K.hpoly(0xc9d3c0,disc(x,z,1.9,10,1.25),.03);
      K.dome({x,y:.03,z,rx:1.6,ry:1.3,rz:1.15,mat:col,seg:12,rings:5});
      K.dome({x:x+Math.sin(r)*.01,y:.04,z:z+1.09,rx:.72,ry:1.05,rz:.03,mat:0x26302f,seg:10,rings:5});
      for(const dx of[-1.75,1.75])beam([x+dx*.8,.9,z],[x+dx*1.25,.03,z+.2],.008,0xd9d6c8);
      K.person(x+2.2,.03,z+.3,{sit:true,outfit:['knit','cardigan','stripe'][i%3]});if(i%3===0)K.person(x+2.7,.03,z-.8,{sit:true,outfit:'blouse'});
      box(x+2.9,.03,z+.5,.42,.3,.3,0xc3a77f);box(x+1.9,.03,z+1.2,.22,.28,.18,0xbd4237);
    }
    // The close pole has two long blue banners, as in photo02.
    K.cyl({x:53,z:-1226,y:0,r:.15,h:6.1,mat:0x888f8b,seg:12});
    beam([51.95,4.05,-1226],[54.05,4.05,-1226],.035,C.steel);
    for(const x of[52.48,53.52])sign(['한강','달빛축제','잠원한강공원'],x,2.95,-1226,.72,2.1,0,'#284d78','#eee2af');
    bench(18,-1219,.05);bench(18,-1231,.05);bench(61,-1239,Math.PI);bins(18.2,-1225,Math.PI/2);
    A.picnicTable(47.5,-1190,.3);A.picnicTable(36,-1187.5,-.2);A.picnicTable(66.5,-1226,1.1);
    // Small stroller and kick scooters at the picnic blanket edge.
    box(41,.38,-1211,.55,.32,.7,0x777f80);K.dome({x:41,y:.75,z:-1211.12,rx:.36,ry:.38,rz:.4,mat:0x414e58,seg:8,rings:4});
    for(const dx of[-.3,.3])for(const dz of[-.3,.3])K.dome({x:41+dx,y:.15,z:-1211+dz,rx:.11,ry:.11,rz:.09,mat:0x303738,seg:8,rings:4,hemi:false});
    for(const x of[30,44]){box(x,.1,-1216,.2,.06,.68,0xb9aa8e);beam([x,.12,-1216.3],[x,.82,-1216.3],.025,C.steel);beam([x-.2,.82,-1216.3],[x+.2,.82,-1216.3],.025,C.dark);}
  });
  // Kiosk and toilets by the small plaza where the walks and the cycleway pair meet (OSM pedestrian area 892370126).
  A.kiosk(74,-1297,Math.PI/2,'한강공원 매점',['라면','김밥','음료','커피','아이스크림']);A.toilet(72,-1319,Math.PI/2);
  strip([83,-1297],[87.4,-1297.3],2.4,.05,'jamwon_pavers');strip([77.5,-1319],[84.8,-1318.6],2.2,.05,'jamwon_pavers');paths.push([[83,-1297],[87.4,-1297.3],3],[[77.5,-1319],[84.8,-1318.6],3]);
  A.guideMap(82.5,-1285.5,Math.PI/2);A.fountain(84,-1290.5);
  bikeStands(79,-1281,.99,8);
  box(65,0,-1280,.1,2.9,.1,C.post);box(70,0,-1280,.1,2.9,.1,C.post);sign('잠원한강공원',67.5,2.3,-1280,5,.8);

  // ================= facilities =================
  // One vessel: Seoul Wave's 2020 exterior, Marebo's 2025 2F/3F fit-out.
  // The OSM gangway is surveyed geometry; hull, floor plan and heights are inferred.
  seoulWaveVessel(K,J);
  floatingHouse(K,J,{name:'서울로얄마리나',tenant:'SEOUL ROYAL MARINA',x:257.93,z:-1572.23,w:25,d:23,levels:3,door:[265.45,-1563.27],style:'marina'});
  marina(K,J);
  poolCompound(K,J,G);
  // Photo17: tall poplars on the river side, spreading trees on the land side.
    const popA=promenade[0],popB=[447,-1698],popRoute=promenade.slice(0,promenade.findIndex(p=>p[0]===447)+1);
    const popP=(s,o)=>{for(let i=1;i<popRoute.length;i++){const a=popRoute[i-1],b=popRoute[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L||i===popRoute.length-1){const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;return[a[0]+ux*s-uz*o,a[1]+uz*s+ux*o,popHeight(a)+(popHeight(b)-popHeight(a))*s/L];}s-=L;}};
    const popLength=popRoute.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-popRoute[i][0],p[1]-popRoute[i][1]),0);
  for(let i=0;i<Math.floor(popLength/6);i++){
    const p=popP(i*6,-4.6);
    G.poplar(p[0],p[1],15+(i%4)*.9+((i*7)%3)*.5,p[2]-.3);
    // The source also has landward trees, set back from the narrow poplar row.
    if(i%2===0){const q=popP(i*6,12.5+(i%5)*2.2);if(J.clear(q[0],q[1],1.5))K.tree(q[0],q[1],{h:8+(i%6)*.6,kind:i%3?'zelkova':'maple'});}
    const riverPost=popP(i*6,-3.05),riverNext=popP((i+1)*6,-3.05);box(riverPost[0],riverPost[2]-.08,riverPost[1],.08,.6,.08,0x8a7458);const gangSide=p=>(p[0]-gangA[0])*(gangB[1]-gangA[1])-(p[1]-gangA[1])*(gangB[0]-gangA[0]);
    // The rope leaves the boardwalk mouth open.
    if(!(gangSide(riverPost)*gangSide(riverNext)<0&&Math.hypot(riverPost[0]-gangB[0],riverPost[1]-gangB[1])<8))beam([riverPost[0],riverPost[2]+.4,riverPost[1]],[riverNext[0],riverNext[2]+.4,riverNext[1]],.014,0xd9d3bd);
    if(i%9===4){const b=popP(i*6,2.6);bench(b[0],b[1],Math.atan2(popP(i*6+1,0)[0]-popP(i*6,0)[0],popP(i*6+1,0)[1]-popP(i*6,0)[1])+Math.PI/2,b[2]-.04);}
  }
  // Bicycle marks and the name of the route on the grey poplar stretch.
  for(const s of[20,95,170,245]){if(s>popLength-8)continue;const p=popP(s,-.75),q=popP(s+1,-.75),ux=q[0]-p[0],uz=q[1]-p[1];bikeMark(p[0],p[1],ux,uz,p[2]+.017);}
  K.detail({name:'포플러 길 산책객',floor:'1F',poly:band(popA,popB,15),y0:0,y1:5},()=>{for(const[s,o,k]of[[29,.6,'knit'],[31,-.6,'suit'],[82,.5,'cardigan'],[120,-.7,'stripe']]){const p=popP(s,o);K.person(p[0],p[2],p[1],{rotY:2.37,outfit:k});}});
  // ---- 잠원나들목 park side: walk to the riverside lanes, delivery zone ----
  const old=J.oldAccess;
  strip([678.49,-1805.34],[620,-1820],4,.065,'jamwon_pavers');strip([620,-1820],[566,-1835],4,.065,'jamwon_pavers');paths.push([[678.49,-1805.34],[620,-1820],6],[[620,-1820],[566,-1835],6]);lit.push([[678.49,-1805.34],[620,-1820],2.8],[[620,-1820],[566,-1835],2.8]);
    sign(['잠원나들목','한강공원'],670,1.9,-1800,2.6,.8,.6);
    K.detail({name:'잠원나들목 입구',floor:'1F',rect:[660,-1820,695,-1788],y0:0,y1:7},()=>{
      for(const[x,z]of[[670,-1804],[686,-1809],[669,-1812]])K.person(x,0,z,{shirt:0xb9b8a6,pants:0x35464a,rotY:.6});
      K.tree(660,-1796,{h:10,kind:'zelkova'});
    });
    K.floorText('배달존',{x:687,y:.04,z:-1810,w:3,h:1.7,fg:'#f6e8a3'});
    slab(rect(684,-1816,693,-1807),.035,{tex:'concrete',color:0xc5c1b2});
    zone('잠원나들목 배달존',rect(684,-1816,693,-1807),.035,'1F','배달음식 수령');
    // 2026 audit places this immediately outside the portal, off its through line.
    strip([683,-1806],[688,-1808],2.4,0,'jamwon_pavers',.035);
    sign(['땡겨요 배달존','잠원나들목'],691,1.65,-1813,2.8,1.1,0,'#e4723d');
    K.detail({name:'잠원나들목 배달 수령',floor:'1F',rect:[684,-1816,693,-1807],y0:0,y1:4},()=>{
      for(let i=0;i<3;i++){const x=686+i*1.05;box(x,.035,-1815.2,.8,1.05,.75,[0x526b62,0x657987,0x898e7a][i]);box(x,.88,-1814.81,.45,.15,.025,0x263f3b);sign(['분리수거','종이 · 캔 · 병'][i?1:0],x,.62,-1814.8,.65,.2,0,'#e5e4d5','#31453c');}
    });
    spawn('잠원나들목 · 거리 입구',770,0,-1674,32);
    spawn('잠원나들목 · 공원 입구',677,0,-1808,212);
  A.guideMap(664.2,-1798.4,-2.53);
  sportsGround(K,J,G);
  {const F=frame(447,-1698,.856);A.toilet(...F(98,66.5),-2.286);A.kiosk(...F(98.5,88),-2.286,'한강공원 매점 체육시설점',['음료','생수','간식','라면','대여: 공 · 라켓']);}
  riverExtension(K,J);
  hannamBridge(K,J);
  // Photo12's roof explicitly says 잠원1호, not 잠원2호. Its address pin is
  // independently corroborated by an event organizer's Google Maps link.
  // Audit: photo13 is CU Apgujeong Cruise's roof, not this vessel's terrace.
    floatingHouse(K,J,{name:'세븐일레븐 한강르네상스잠원1호점',tenant:'7-ELEVEN',x:1374.43,z:-2579.16,w:26,d:18,levels:2,door:[1383.5,-2563.8],style:'seven'});
    strip([1383.5,-2563.8],[1383.5,-2552.7],4,.12,'wood');
  A.eastServices();
  for(let i=0;i<11;i++){const x=918+i*18,z=-2180-i*17;if(i!==1&&i!==2)K.tree(x,z,{h:7+(i%3),kind:i%2?'ginkgo':'zelkova'});if(i%3===0){bench(x+3,z-2);lamp(x+4,z,true,0,i?.45:0);}}
  // The first banner post stands on the low bank (grade about -3) within 30 m of the deck panels: registered, its head lay below the grass
  // under the deck, the lamp table split the underpass tiles into two levels and the lower grass lost the panels along a tile edge.
    spawn('한남대교 · 분리 자전거길',927,.065,-2225,315);
    spawn('제4주차장 · 한남대교 계단',985,0,-2151,0);
    spawn('세븐일레븐 잠원1호 · 선상 데크',1383.5,.12,-2561,0);
  A.parkingSix();
  const B=riverBank(K,J,G);
  // Grass is last so every sunken facility can register its exact cutout.
  ground(park,.012,LAWN);

  // ================= planting over the open lawns =================
  const carWays=K.osm.roads.filter(r=>/^(residential|service|unclassified|living_street|tertiary|secondary|primary|trunk|motorway)/.test(r.hw)&&!r.tunnel&&!(r.layer<0)).flatMap(r=>r.pts.slice(1).map((b,i)=>[r.pts[i],b,r.width]));
  const trunk=K.osm.roads.filter(r=>r.hw==='trunk').flatMap(r=>r.pts.slice(1).map((b,i)=>[r.pts[i],b]));
  const edgeD=(x,z)=>park.reduce((m,a,i)=>Math.min(m,dist(x,z,a,park[(i+1)%park.length])),1e9);
  const shoreD=(x,z)=>B.shore.slice(1).reduce((m,b,i)=>Math.min(m,dist(x,z,B.shore[i],b)),1e9);
  const plantable=(x,z,pad=3)=>J.clear(x,z,pad)&&!K.pointInPoly(x,z,fitness)&&!carWays.some(([a,b,w])=>dist(x,z,a,b)<w/2+2)&&edgeD(x,z)>4;
  const planted=[];
  const plant=(x,z,h,kind,gap=5)=>{if(!plantable(x,z)||planted.some(p=>Math.hypot(p[0]-x,p[1]-z)<gap))return false;planted.push([x,z]);K.tree(x,z,{h,kind});return true;};
  // 1) Screen belt at the foot of the 올림픽대로 embankment: two staggered rows along the park's inland edge.
  {const inland=[park[34],...park.slice(0,10)];for(let i=1;i<inland.length;i++){const a=inland[i-1],b=inland[i],L=len(a,b),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,sg=K.pointInPoly((a[0]+b[0])/2+nx*5,(a[1]+b[1])/2+nz*5,park)?1:-1;
    for(let s=4;s<L;s+=8.5){const t=s/L,row=Math.round(s/8.5)%2,o=sg*(7+row*6.5+rnd()*2),q=mix(a,b,t);plant(q[0]+nx*o,q[1]+nz*o,8.5+rnd()*4,['zelkova','plane','zelkova','pine','zelkova'][Math.floor(rnd()*5)],6);}}}
  // 2) Groves on the open lawn: clumps of five to nine trees with shrubs at their feet, more open toward the water.
  const groves=[];
  for(let n=0,g=0;n<58&&g<6000;g++){const x=-45+rnd()*975,z=-1110-rnd()*990;if(!plantable(x,z,7)||shoreD(x,z)<16||groves.some(p=>Math.hypot(p[0]-x,p[1]-z)<30))continue;groves.push([x,z]);n++;
    const kinds=[['zelkova','zelkova','plane'],['maple','maple','maple'],['zelkova','plane','zelkova'],['pine','pine','pine'],['cherry','cherry','cherry'],['zelkova','zelkova','zelkova'],['ginkgo','ginkgo','ginkgo']][n%7],m=5+Math.floor(rnd()*5);
    for(let k=0,t=0;k<m&&t<60;t++){const a=rnd()*tau,d=2+Math.sqrt(rnd())*11;if(plant(x+Math.cos(a)*d,z+Math.sin(a)*d,7+rnd()*5,kinds[k%3],4.6))k++;}
    for(let k=0;k<4;k++){const a=rnd()*tau,d=3+rnd()*9,sx=x+Math.cos(a)*d,sz=z+Math.sin(a)*d;if(plantable(sx,sz,1.5)&&!planted.some(p=>Math.hypot(p[0]-sx,p[1]-sz)<1.6))G.shrub(sx,sz,.8+rnd()*.5,.8+rnd()*.5);}
    if(n%4===0){const bx=x+13,bz=z+2;if(plantable(bx,bz,1.5)){bench(bx,bz,Math.PI/2);lamp(bx+1.4,bz+2,true,0,trunk.some(([a,b])=>dist(bx+1.4,bz+2,a,b)<70)?0:.45);}}
  }
  // 3) Single specimen trees between the groves, and meadow tufts along the lawn's river edge.
  for(let n=0,g=0;n<70&&g<4000;g++){const x=-45+rnd()*975,z=-1110-rnd()*990;if(shoreD(x,z)<12)continue;if(plant(x,z,6+rnd()*5,n%7===0?'pine':n%5===0?'plane':'zelkova',11))n++;}
  // Benches facing the water with a litter pair now and then, along the riverside walk (OSM 305677075).
  for(const r of road(305677075)){let run=0;for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],L=len(a,b);if(L<1){run+=L;continue;}
    if(Math.floor((run+L)/46)>Math.floor(run/46)){const m=mix(a,b,.5),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,sg=shoreD(m[0]+nx*4,m[1]+nz*4)>shoreD(m[0]-nx*4,m[1]-nz*4)?1:-1,x=m[0]+nx*sg*3.6,z=m[1]+nz*sg*3.6;
      if(K.pointInPoly(x,z,park)&&J.clear(x,z,.3)){bench(x,z,Math.atan2(nx*sg,nz*sg),.02);if(Math.floor((run+L)/46)%3===0)bins(x+(b[0]-a[0])/L*2.2,z+(b[1]-a[1])/L*2.2,Math.atan2(-nx*sg,-nz*sg));}}
    run+=L;}}
  // ---- through route east of the poplar stretch: kerb between the two lanes, bicycle marks, walking-lane lettering ----
  function dressLanes(pts){let run=40;const hanA=[993,-2110],hanB=[881,-2365];for(let i=1;i<pts.length;i++){const a0=pts[i-1],b0=pts[i];if(a0[0]>=289&&b0[0]<=447&&a0[1]<=-1500&&b0[1]>=-1699)continue;const L0=len(a0,b0);if(L0<1)continue;
    const ux=(b0[0]-a0[0])/L0,uz=(b0[1]-a0[1])/L0,nx=-uz,nz=ux,n=Math.ceil(L0/12);
    for(let k=0;k<n;k++){const a=mix(a0,b0,k/n),b=mix(a0,b0,(k+1)/n),m=mix(a,b,.5);if(dist(m[0],m[1],hanA,hanB)<30)continue;
      K.hpoly(C.granite,band(a,b,.34,1.65),.062);paint(...band(a,b,0,-1.42).filter((_,j)=>j===0||j===3),.08,.079,WHITE);paint(...band(a,b,0,4.14).filter((_,j)=>j===0||j===3),.08,.074,WHITE);}
    for(let s=90-run%90;s<L0-16;s+=90){const m=mix(a0,b0,s/L0);if(dist(m[0],m[1],hanA,hanB)<40)continue;bikeMark(m[0]+nx*.75,m[1]+nz*.75,ux,uz,.081);bikeMark(m[0]+ux*14-nx*.75,m[1]+uz*14-nz*.75,-ux,-uz,.081);
      K.floorText('보행로',{x:m[0]+ux*6+nx*3,y:.075,z:m[1]+uz*6+nz*3,w:1.7,h:.62,rotY:Math.atan2(-ux,-uz)+Math.PI/2,fg:'#f4f4e9'});}
    run+=L0;}}
  dressLanes(promenade);dressLanes(J.eastWay);
  // ---- lawn east of the map export (한남대교 to the 잠원1호 store): tree rows by the lanes, groves, seats ----
  {const ext=J.extension,hanA=[993,-2110],hanB=[881,-2365],way=J.eastWay,bankD=(x,z)=>J.eastBank.slice(1).reduce((m,b,i)=>Math.min(m,dist(x,z,J.eastBank[i],b)),1e9),
      wayD=(x,z)=>way.slice(1).reduce((m,b,i)=>Math.min(m,dist(x,z,way[i],b)),1e9);
    const ok=(x,z,pad=2)=>K.pointInPoly(x,z,ext)&&x>936&&z<-2104&&dist(x,z,hanA,hanB)>24&&!reserved.some(p=>K.pointInPoly(x,z,p))&&!paths.some(([a,b,w])=>dist(x,z,a,b)<w/2+pad)&&!K.pointInPoly(x,z,rect(972,-2196,1064,-2102))&&!K.pointInPoly(x,z,rect(962,-2290,996,-2186))&&bankD(x,z)>5&&!K.pointInPoly(x,z,J.sevenInlet)&&!(x>1340&&x<1410&&z<-2540&&z>-2612);
    const put=(x,z,h,kind,gap=5)=>{if(!ok(x,z)||planted.some(p=>Math.hypot(p[0]-x,p[1]-z)<gap))return false;planted.push([x,z]);K.tree(x,z,{h,kind});return true;};
    for(let i=1;i<way.length;i++){const a=way[i-1],b=way[i],L=len(a,b),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
      for(let s=6;s<L;s+=13){const q=mix(a,b,s/L);put(q[0]+nx*8.2,q[1]+nz*8.2,8+((s*7)%4),Math.round(s/13)%5===0?'ginkgo':'zelkova',7);
        if(Math.round(s/13)%5===2){const x=q[0]+nx*6.3,z=q[1]+nz*6.3;if(ok(x,z,.3))bench(x,z,Math.atan2(nx,nz));}}}
    const er=K.rand(88231);
    for(let n=0,g=0;n<54&&g<6000;g++){const x=940+er()*560,z=-2104-er()*746;if(!ok(x,z,6)||wayD(x,z)<16||bankD(x,z)<14)continue;n++;
      const kinds=[['zelkova','plane','zelkova'],['pine','pine','pine'],['cherry','cherry','cherry'],['zelkova','zelkova','zelkova'],['maple','maple','maple']][n%5],m=4+Math.floor(er()*5);
      for(let k=0,t=0;k<m&&t<50;t++){const a=er()*tau,d=2+Math.sqrt(er())*10;if(put(x+Math.cos(a)*d,z+Math.sin(a)*d,7+er()*5,kinds[k%3],4.6))k++;}
      for(let k=0;k<3;k++){const a=er()*tau,d=3+er()*8,sx=x+Math.cos(a)*d,sz=z+Math.sin(a)*d;if(ok(sx,sz,1.5)&&!planted.some(p=>Math.hypot(p[0]-sx,p[1]-sz)<1.6))G.shrub(sx,sz,.8+er()*.5,.8+er()*.5);}}
  }
  // A post low on the river bank (head below the grass under Hannam bridge) near the deck's under-panels is unlit: registered, it split
  // the underpass tiles into two levels and left a straight dark seam on the lower grass. Its neighbours still light the path.
  // Path lamps: one post about every 28 m on the verge of the paved walks and cycleways, as along the real riverside paths.
  // On the low river terrace (grade below -3) the posts are 6.2 m tall: with 4.8 m posts their heads stood lower than the bank-top lamps'
  // ground, the lamp table split the bank tiles into two levels, and the lawn on the slope went dark along a straight tile edge.
  // A post never stands on a path, a carriageway, a facility, the water side, under a roof or bridge, or within 20 m of another lamp.
  {const own=new Set(lit.map(l=>l[0])),hanA=[993,-2110],hanB=[881,-2365];let last=null,s=0;
    const free=(x,z,y,open)=>(open||K.pointInPoly(x,z,park)&&!park.some((a,i)=>dist(x,z,a,park[(i+1)%park.length])<1.5))
      &&!lit.some(l=>dist(x,z,l[0],l[1])<l[2]-.3)&&!paths.some(([a,b,w])=>!(own.has(a)&&lit.some(l=>l[0]===a&&l[1]===b))&&dist(x,z,a,b)<w/2+.4)
      &&!carWays.some(([a,b,w])=>dist(x,z,a,b)<w/2+1.5)&&!cutouts.some(p=>K.pointInPoly(x,z,p))&&!reserved.some(p=>K.pointInPoly(x,z,p))&&!K.pointInPoly(x,z,fitness)
      &&dist(x,z,hanA,hanB)>19&&!Number.isFinite(K.phys.ceilingAbove(x,z,y+.65,y+9))&&!(K.phys.support(x,z,y+1.2).y>y+.4);
    for(const[a,b,off,ya=0,yb=0,land=false]of lit){
      const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;if(last!==a)s=14;
      for(;s<L;s+=28){const q=mix(a,b,s/L),y=ya+(yb-ya)*s/L;for(const side of land?[1]:[1,-1]){const x=q[0]+nx*off*side,z=q[1]+nz*off*side;
        if(posts.some(p=>Math.hypot(p[0]-x,p[1]-z)<20))break;if(free(x,z,y,land&&a[0]>780)){const low=relief(x,z)<-3;lamp(x,z,false,y,Math.hypot(x-945,z+2175)<50?0:low?.6:.45,low?6.2:4.8);break;}}}
      s-=L;last=b;}}
  spawn('신잠원나들목 · 거리 입구',345,0,-1267,43);
  spawn('신잠원나들목 · 내부',316,0,-1295.6,43);
  spawn('잠원 잔디 쉼터',48,.065,-1254,0);
  spawn('한강 산책로 · 반포 연결',-13.88,.065,-1163.19,0);
}
