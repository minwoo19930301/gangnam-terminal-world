import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';
import {placeExitFourPavilion} from '../../assets/models/exit4-pavilion/model.js';
import { loadFixtureScene, mountFixture } from '../../assets/models/onebailey/load.js';
const stationSeats = await loadFixtureScene(new URL('../../assets/models/concourse-jewelry/station-seat.glb',import.meta.url));
import { JUNCTIONS, WELLS } from './_junctions.js';
import {sweetParkPoint} from './sweet-park-plan.js';
import { familleSubwayWell } from './_familleSubway.js';

// Destinations follow public visitor guides. Stair bearings and corridor turns are inferred.
const exitSpecs=[
  ['2',55.11,124.19,0,1, [45,150],'경부·영동선 터미널 · 반포미도아파트',{apron:[3.65,4.6]}],
  // Leave the covered 1F passage from JAJU clear behind the 15 m
  // stairwell. Keep the B1 landing tied to the existing concourse.
  ['7',37.5,125.19,0,1,[37,153],'센트럴시티 호남선 · 신세계백화점 · JW메리어트',{apron:[4.65,4.6]}],
  ['3',52.11,179.03,0,-1,[45,153],'사평대로 · JW메리어트 · 파미에스테이션'],
  ['4',-130.48,250.07,-.89,.455,[-148,248],'서울성모병원'],
  // 5 and 6 stand on the 반포대로 west sidewalk between the kerb and cycleway 845497253: a stair pointing at the
  // road ran 15 m into the lanes, so they run along the kerb instead. 5 keeps its street mouth at its OSM node's
  // place on that strip (the 반포대로 slip road starts just south of it) and descends north; 6 descends south
  // from 12 m south of its node (any farther north and its walk to the concourse passes 40 m). The two housings
  // meet end to end, the stair feet share one B1 lobby (`pair`, built by 5's `lobby`), and a single passage
  // leaves its road side and runs straight under the road into the open west end of the concourse; 6's
  // concourse target is reached through it (`shared`: no corridor of its own). streets.js cuts the matching
  // ground holes (stairHoles): keep them in step with these values.
  ['5',-181.49,274.20,-.544,-.839,[-174,261],'국립중앙도서관',{pair:1,lobby:true,stub:1,route:[[-182,262]],apron:[1.5,2.8],sides:[],poleV:-2.4}],
  ['6',-197.92,248.87,.544,.839,[-173,255],'래미안퍼스티지',{pair:-1,shared:true,apron:[8,4.1],sides:[-1],poleV:-4.2}],
];
const [,x4,z4,dx4,dz4]=exitSpecs.find(([id])=>id==='4');
// Only the open end of each street canopy is a door. Sampling the entire
// roof perimeter registers the side walls and misses individual escalators.
// Change areas on the level apron before the street view drops lower floors.
export const meta = {
  streetEntrances:exitSpecs.map(([id,x,z,dx,dz])=>{
    const len=Math.hypot(dx,dz),nx=-dx/len,nz=-dz/len;
    return {x:x+.8*nx,z:z+.8*nz,nx,nz,y:id==='4'?.06:0,w:4.96,other:null,authoredDoor:true};
  }),
  id: 'station', name: '고속터미널역 · 3·7·9호선', claims: [],
  sources: [
    'https://www.shinsegaecentral.com/about',
    'https://map.naver.com/p/entry/place/11567199',
    'https://map.naver.com/p/entry/place/11815569',
    'https://mediahub.seoul.go.kr/archives/2016717',
    'https://www.data.go.kr/data/15044261/fileData.do',
    'https://mediahub.seoul.go.kr/archives/162098',
    'https://mediahub.seoul.go.kr/archives/1139258',
    'https://itwiki.kr/w/고속터미널역',
    'https://www.ssyenc.com/upload/brochure/478dee260676480b9f7e26b0eb55d7d0.pdf',
    'https://mstore.enter6.co.kr/stores/68/directions',
    '.codex-jobs/evidence/walk_s4_enter6_subway.json',
    '.codex-jobs/evidence/up20_station.json',
    'refs/user_walk/20261107/places.json',
    'refs/user_walk/20261107/IMG_0107.jpg',
    'refs/user_walk/20261107/IMG_0108.jpg',
    'refs/user_walk/20261107/IMG_0109.jpg',
    'refs/user_walk/20261107/IMG_0110.jpg',
    'refs/user_walk/20261107/IMG_0111.jpg',
    'refs/user_walk/20261107/IMG_0112.jpg',
  ],
};

// The high ceiling and the soffit share one fitted opening.
// The upper circulation visible in photo 16 is scenery, not another floor.
export function line9Mezzanine(K,point,y,rot,perimeter,ceiling) {
  const count=80, tau=2*Math.PI, a=12.87, b=5.15;
  const strip=(k,offset=0)=>point((a+offset)*Math.cos(k*tau/count),(b+offset)*Math.sin(k*tau/count));
  const ring=d=>Array.from({length:count},(_,i)=>strip(i,d));
  const inner=ring(0),outer=ring(1.16);
  const metal={tex:'metal',color:0xb4b7b6},shadow=0x545858;
  const led={tex:'emit',color:0xfff5e6},glass={tex:'glass',color:0x72babc};
  // Close the upper void even when only the mall has streamed in. The
  // perimeter's lower edge never sweeps through the adjacent garden ceiling.
  K.slab(outer,y+5.02,{mat:'concrete',under:ceiling,thick:.17,walk:false,edge:true});
  K.slab(perimeter,y+3.79,{mat:'concrete',under:ceiling,holes:[inner],thick:.976,walk:false,edgeMat:0xd8d3c8});
  const end=(p,h)=>[p[0],y+h,p[1]];
  for(let i=0;i<count;i++){
    const X=inner[i],Z=inner[(i+1)%count];
    const dx=Z[0]-X[0],dz=Z[1]-X[1],span=Math.hypot(dx,dz),norm=[-dz/span,0,dx/span];
    function band(d,h0,h1,mat,gap=0) {
      const p=strip(i+gap,d),q=strip(i+1-gap,d);
      K.quad(mat,[end(p,h0),end(q,h0),end(q,h1),end(p,h1)],norm);
    }
    function lip(r,s,h,mat) {
      K.quad(mat,[end(strip(i,r),h),end(strip(i+1,r),h),
        end(strip(i+1,s),h),end(strip(i,s),h)],[0,-1,0]);
    }
    band(1.16,3.68,4.855,i%6===1?0x555957:0x83827c);
    band(1.134,4.64,4.74,shadow);
    band(1.119,4.725,4.776,led);
    // Stone-faced spandrel with a warm reveal, shadow line and stainless sill.
    band(-.011,2.795,3.79,0x786f61);
    band(-.022,2.84,3.548,i%3===0?0xdcd0ba:0xe0d5bf,.009);
    band(-.026,3.552,3.695,metal,.006);
    band(-.052,3.693,3.801,shadow);
    band(-.069,3.74,3.796,metal);
    lip(-.066,.14,2.786,0xb8ab98);
    band(-.066,2.786,2.84,metal);
    lip(.159,.254,2.8,led);
    band(-.04,2.882,2.914,led);
    band(.014,3.8,4.566,glass,.015);
    band(.011,4.132,4.153,0xaab8b6,.012);
    band(-.031,4.56,4.622,metal);
    lip(-.032,.044,4.557,shadow);
    if(i%2===0){
      const [x,z]=strip(i,.008);
      K.box({x,z,y:y+3.78,w:.038,d:.057,h:.826,mat:metal,rotY:Math.atan2(-dz,dx),solid:false});
    }
    if(i%4===0){
      const [x,z]=strip(i,.88);
      K.box({x,z,y:y+3.74,w:.15,d:.167,h:1.11,mat:0x9c9d97,rotY:Math.atan2(-dz,dx),solid:false});
    }
  }
  // Dark suspended grid around the frosted square and twin linear diffusers.
  function panel(u,v,w,d,h,depth,mat) {
    const [x,z]=point(u,v);
    K.box({x,z,y:y+h,w,d,h:depth,mat,rotY:rot,solid:false,skip:['top']});
  }
  for(let i=-10;i<=10;i++){
    const u=i*1.26;
    const d=2*6.17*Math.sqrt(1-((Math.abs(u)+.028)/14.02)**2);
    panel(u,0,.038,d,4.756,.093,shadow);
    panel(u,0,.026,d,4.745,.011,metal);
  }
  for(let i=-4;i<=4;i++){
    const v=i*1.26,w=2*14*Math.sqrt(1-((Math.abs(v)+.025)/6.28)**2);
    panel(0,v,w,.044,4.765,.084,0x727571);
    for(let j=-9;j<=8;j++){
      const u=(j+.5)*1.26;
      if((Math.abs(u)+.615)**2/186+(Math.abs(v+.63)+.613)**2/37>1||((j-i)%3!==0&&i!==0))continue;
      const size=i===0?.274:1.102;
      panel(u,v+.63,1.17,size+.074,4.777,.073,0x8d8f8a);
      panel(u,v+.63,1.084,size,4.762,.015,led);
    }
  }
  // Continuous row of downlights in the perimeter soffit. End the
  // luminaires before the curved glass, including at the narrow ends.
  for(const v of [-7.08,-4.2,-1.31,1.58,4.47])for(let i=-6;i<=6;i++){
    const u=i*2.52;
    if((Math.max(0,Math.abs(u)-.821)/13.32)**2+(Math.max(0,Math.abs(v)-.178)/5.62)**2<1)continue;
    panel(u,v,1.578,.281,2.789,.026,0xa8a8a3);
    panel(u,v,1.488,.222,2.782,.007,led);
    panel(u,v,1.49,.017,2.779,.003,metal);
  }
  return outer;
}

// One fare assembly for the metro halls and the mall-owned landings.
// The caller supplies the centre of each bank and the lane pitch, in metres.
export function fareHardware(K) {
  const paint=color=>({tex:'emit',color});
  function localBox(f,s,v,y,w,h,d,mat) {
    const p=f.at(s,v);K.box({x:p.x,z:p.z,y,w,h,d,rotY:p.rot,mat,solid:false});
  }
  function beam(a,b,r,mat=0x9ba7ad,seg=8) {
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),u=[dx/l,dy/l,dz/l];
    let v=Math.abs(u[1])<.95?[u[2],0,-u[0]]:[1,0,0];const vl=Math.hypot(...v);v=v.map(n=>n/vl);
    const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const p=(q,t)=>q.map((c,j)=>c+r*(v[j]*Math.cos(t)+w[j]*Math.sin(t)));
    for(let i=0;i<seg;i++){const t=i/seg*Math.PI*2,tt=(i+1)/seg*Math.PI*2,n=v.map((c,j)=>c*Math.cos((t+tt)/2)+w[j]*Math.sin((t+tt)/2));K.quad(mat,[p(a,t),p(b,t),p(b,tt),p(a,tt)],n);}
  }
  // Folded stainless shells with a dark recessed skirt. The clipped corners
  // belong to the actual footprint, so a traveller can brush past the nose.
  K.texture('station-brushed-steel',256,256,(g,w,h)=>{
    const r=K.rand(734339);
    g.fillStyle='#b7b8b5';g.fillRect(0,0,w,h);
    const wash=g.createLinearGradient(0,0,w,0);
    for(const [at,tint] of [[0,'#555d621f'],[.18,'#d3dddb22'],[.38,'#ffffff4a'],[.54,'#60809127'],[.73,'#4c464021'],[.94,'#e1e7df2a'],[1,'#555d621f']])wash.addColorStop(at,tint);
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    for(let i=0;i<1800;i++){
      g.fillStyle=i%2?'rgba(255,255,243,.085)':'rgba(30,44,48,.065)';
      g.fillRect(r()*w-50,r()*h,18+90*r(),.4+r()*.55);
    }
  },[.74,.88]);
  const inox={tex:'station-brushed-steel',gloss:.5};
  const satin={tex:'station-brushed-steel',color:0xbac7ce,gloss:.3};
  function foldedShell(f,s,v,y,w,h,d,cut,finish,solid=false){
    const x=w*.5,z=d*.5;
    const corners=[[-x+cut,-z],[x-cut,-z],[x,-z+cut],[x,z-cut],[x-cut,z],[-x+cut,z],[-x,z-cut],[-x,-z+cut]];
    K.prism(corners.map(([a,b])=>{const p=f.at(s+b,v+a);return [p.x,p.z];}),y,y+h,
      {mat:finish,solid,walkTop:false,bottom:false});
  }

  // Each pair swings away from the approaching side. There is no physical
  // barrier in the clear lane, even for a sprint or an immediately loaded room.
  // All paddles in one gate row share one draw and a preallocated pose matrix.
  let fareLeaf,leafMaterial;
  function lanePaddles(f,s,y,n,pitch){
    const T=K.THREE;
    if(!fareLeaf){
      const outline=new T.Shape();
      outline.moveTo(0,0);outline.lineTo(.314,0);
      outline.quadraticCurveTo(.372,0,.372,.055);outline.lineTo(.372,.355);
      outline.quadraticCurveTo(.372,.414,.314,.414);outline.lineTo(0,.414);outline.closePath();
      fareLeaf=new T.ExtrudeGeometry(outline,{depth:.024,curveSegments:4,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1});
      fareLeaf.translate(0,0,-.012);
      leafMaterial=new T.MeshStandardMaterial({color:0x549da4,transparent:true,opacity:.54,roughness:.19,metalness:.14,depthWrite:false});
    }
    const pivot=f.at(s),count=n-1;
    const flaps=new T.InstancedMesh(fareLeaf,leafMaterial,2*count);
    flaps.userData.dynamic=true;flaps.userData.pitch=pitch;flaps.name='station-fare-leaves';
    flaps.position.set(pivot.x,y+.37,pivot.z);flaps.rotation.y=pivot.rot;
    const mat=new T.Matrix4(),motion=new Float32Array(count),swing=new Int8Array(count);
    function pose(i){
      const middle=((count-1)/2-i)*pitch;
      for(let j=0;j<2;j++){
        const dir=j===0?1:-1;
        mat.makeRotationY(j*Math.PI-dir*swing[i]*motion[i]*1.558);
        mat.setPosition(middle-dir*(pitch/2-.234),0,0);
        flaps.setMatrixAt(i*2+j,mat);
      }
    }
    for(let i=0;i<count;i++)pose(i);
    flaps.boundingSphere=new T.Sphere(new T.Vector3(),n*.625+1);
    K.addMesh(flaps);
    let active=false;
    K.onFrame((dt,t,p)=>{
      const dx=p.x-pivot.x,dz=p.z-pivot.z,front=dx*pivot.ux+dz*pivot.uz;
      const near=Math.abs(p.y-y)<1.6&&Math.abs(front)<2.4;
      if(!near&&!active)return;
      const offset=dx*pivot.nx+dz*pivot.nz;
      let changed=false;
      active=false;
      for(let i=0;i<count;i++){
        const open=near&&Math.abs(offset-(i-(count-1)/2)*pitch)<pitch*.495;
        if(open&&!motion[i])swing[i]=front>0?-1:1;
        const next=open?Math.min(1,motion[i]+dt*4.8):Math.max(0,motion[i]-dt*2.45);
        if(next>0)active=true;
        if(next===motion[i])continue;
        motion[i]=next;pose(i);changed=true;
      }
      if(changed)flaps.instanceMatrix.needsUpdate=true;
    });
  }
  function bank(f,s,y,n,line,steel,pitch=1.25,insideMall=false) {
    const green=!steel&&line!==9;
    const olive={color:0x70923c,gloss:.5},lip=green?olive:inox;
    const dark={color:0x202d34,gloss:.3};
    const pt=(ds,dv,h)=>{const a=f.at(s+ds,dv);return [a.x,y+h,a.z];};
    const size=(n-1)*pitch+.63;
    localBox(f,s,0,y+.007,size,.012,1.84,insideMall?0x616a6b:{tex:'station-granite',color:0xbfc7c4,gloss:.3});
    for(const dir of [-1,1]){
      localBox(f,s+dir*.92,0,y+.019,size,.008,.033,satin);
      const gap=(n-2)*pitch*.5;
      if(!insideMall)localBox(f,s+dir*1.12,-gap,y+.007,.6,.01,.32,'station-tactile');
    }
    for(let i=0;i<n;i++){
      const v=(i-(n-1)*.5)*pitch;
      const part=(ds,dv,h,w,dy,d,mat)=>localBox(f,s+ds,v+dv,y+h,w,dy,d,mat);
      foldedShell(f,s,v,y+.018,.408,.081,1.54,.049,0x353b40);
      foldedShell(f,s,v,y+.098,.438,.791,1.609,.052,inox,true);
      foldedShell(f,s,v,y+.889,.439,.023,1.611,.052,0x3a464b);
      foldedShell(f,s,v,y+.912,.468,.085,1.664,.061,lip);
      foldedShell(f,s,v,y+.997,.449,.018,1.644,.062,inox);
      for(const dir of [-1,1]){
        const p=f.at(s+dir*.819,v),angle=p.rot+(dir===-1?Math.PI:0);
        part(dir*.805,0,.16,.312,.159,.018,green?olive:satin);
        part(dir*.812,0,.345,.298,.466,.024,0x414b50);
        part(dir*.827,0,.37,.278,.413,.013,dark);
        K.sign('↑',{x:p.x,z:p.z,y:y+.58,w:.217,h:.237,rotY:angle,bg:'#081716',fg:'#87ff66',offset:.018});
        K.sign(String(21+i),{x:p.x,z:p.z,y:y+.853,w:.113,h:.055,rotY:angle,bg:'#481b2b',fg:'#fff4dc',offset:.006});
        part(dir*.835,0,.939,.274,.019,.006,paint(0x6bffc0));
        part(0,dir*.221,.42,.009,.31,1.37,dark);
        for(const a of [-.54,-.28,.28,.54])part(a,dir*.228,.575,.012,.024,.041,0x526970);
        part(0,dir*.223,.336,.027,.502,.108,0x2c3f45);
        for(let j=0;j<4;j++)part(-.4,dir*.22,.195+j*.025,.005,.009,.328,0x5a6366);
        // A separate raised reader at each end with an inset screen and tap target.
        const centre=s+dir*.472;
        foldedShell(f,centre,v,y+1.014,.288,.057,.428,.038,0x414e55);
        foldedShell(f,centre,v,y+1.071,.27,.012,.404,.039,dark);
        part(dir*.385,0,1.083,.203,.006,.135,paint(0x538b9b));
        part(dir*.547,0,1.083,.192,.006,.137,0x36586b);
        const reader=f.at(s+dir*.547,v);
        K.floorText('카드',{x:reader.x,z:reader.z,y:y+1.092,w:.136,h:.068,rotY:angle,fg:'#b7ecfb'});
        part(dir*.66,0,1.084,.132,.006,.011,paint(0x82ebbd));
      }
      if(green){
        // The older model has a powder-coated rail along one edge of the top.
        const edge=v+.204;
        for(const dir of [-1,1]){
          beam(pt(dir*.79,edge,.797),pt(dir*.79,edge,1.015),.035,olive,6);
          beam(pt(dir*.79,edge,1.012),pt(dir*.625,edge,1.307),.035,olive,6);
        }
        beam(pt(-.636,edge,1.304),pt(.636,edge,1.304),.035,olive,6);
      }
    }
    lanePaddles(f,s,y,n,pitch);
  }
  K.texture('station-fare-dots',128,128,(g,w,h)=>{
    g.fillStyle='#d6ab48';g.fillRect(0,0,w,h);
    for(let x=12;x<w;x+=26)for(let z=12;z<h;z+=26){
      g.fillStyle='#a17d34';g.beginPath();g.arc(x,z,5,0,Math.PI*2);g.fill();
      g.fillStyle='#f1d065';g.beginPath();g.arc(x-1,z-1,4.5,0,Math.PI*2);g.fill();
    }
  },[.31,.31]);
  // Stainless machine bank shared by the transfer hall and north mall wall.
  // The screen tilts into the recess. The controls are scenery, not a payment UI.
  function fareKiosks(x,z,y,rot,n=4){
    const sn=Math.sin(rot),cs=Math.cos(rot);
    const f={at:(s,v=0)=>({x:x+sn*s-cs*v,z:z+cs*s+sn*v,rot})};
    const P=(a,d,h)=>[x+cs*a+sn*d,y+h,z-sn*a+cs*d];
    const b=(a,d,h,w,depth,t,m)=>localBox(f,d,-a,y+h,w,t,depth,m);
    const mark=(a,d,h,w,t,str,bg='#20232a',fg='#ffffff',ppm=195)=>{
      const [x,yy,z]=P(a,d,h);
      K.sign(str,{x,y:yy,z,rotY:rot,w,h:t,bg,fg,offset:.002,pxPerM:ppm});
    };
    const ink=0x182026,steel={color:0x868885,gloss:.46};
    const skin={tex:'station-brushed-steel',color:0xe7ded0,gloss:.42};
    const blue=0x294687;
    for(const refund of [false,true]){
      const key='station-charge-'+(refund?'refund':'main');
      K.texture(key,512,384,(g,w,h)=>{
        const grad=g.createLinearGradient(0,0,0,h);
        grad.addColorStop(0,'#e1f0ed');grad.addColorStop(.78,'#96c3cb');grad.addColorStop(1,'#5689b5');
        g.fillStyle=grad;g.fillRect(0,0,w,h);
        g.textAlign='center';g.textBaseline='middle';
        const glyph=(str,x,y,size,colour,width=w*.94)=>{
          g.fillStyle=colour;g.font='bold '+size+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';g.fillText(str,x,y,width);
        };
        glyph(refund?'교통카드를 넣어 주세요':'원하시는 업무를 선택해 주세요',w/2,49,26,'#162d48');
        const items=refund?['보증금 환급']:['목적지 선택','우대용','충전','카드 조회'];
        for(const [j,label] of items.entries()){
          const cx=(j+.5)*w/items.length;
          const bg=['#db8538','#844559','#42865f','#27517e'][j];
          g.fillStyle='#23405866';g.fillRect(cx-54,101,112,106);
          g.fillStyle=bg;g.fillRect(cx-56,96,112,106);
          g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(cx-24,119,48,30);
          g.fillStyle='#fff';g.fillRect(cx-23,126,46,6);g.fillRect(cx-19,139,13,3);
          glyph(label,cx,179,18,'#fff',101);
        }
        g.fillStyle='#17436c';g.fillRect(0,297,w,87);
        glyph('교통카드',w/2,258,23,'#285167');
        glyph('사용하신 카드와 잔돈을 확인하세요',w/2,337,22,'#ffffff');
      });
      K.material(key,new K.THREE.MeshBasicMaterial({map:K.T.custom(key).tex}));
    }
    const pitch=.964,overall=n*pitch-.23;
    const dark='#1b2632';
    for(let i=0;i<n;i++){
      const refund=i===n-1,w=refund?.71:.946;
      const left=i*pitch-overall/2,mid=left+w/2;
      const id=refund?'221':String(111+i);
      const casing=(a,d,h,W,D,H,m)=>b(mid+a,d,h,W,D,H,m);
      const glyph=(a,d,h,W,H,text,bg,fg,ppm)=>mark(mid+a,d,h,W,H,text,bg,fg,ppm);
      foldedShell(f,-.034,-mid,y+.012,w-.017,1.837,.624,.024,skin,true);
      casing(0,.006,.012,w-.056,.638,.064,ink);
      casing(0,.009,1.824,w-.009,.66,.042,inox);
      for(const side of [-1,1])casing((w/2-.022)*side,.293,.075,.012,.028,1.746,steel);
      const right=w*.5-.157;
      casing(right,.285,.071,.164,.032,1.423,blue);
      casing(right-.094,.289,.071,.021,.026,1.423,0x358364);
      casing(right+.107,.304,.853,.047,.044,.238,ink);
      casing(right+.111,.329,.888,.012,.011,.163,0x545b56);
      for(const h of [.076,1.815])glyph(-w/2+.109,.333,h,.144,.065,id,dark,'#ffffff',305);
      casing(0,.294,1.636,w-.128,.035,.14,0x194637);
      glyph(0,.317,1.712,w-.144,.105,refund?'보증금 환급기':'1회용 발매·교통카드 충전기','#132d49','#f9fbf7',337);
      const tw=refund?.271:.783,th=refund?.159:.472;
      const cx=refund?.072:0,cz=refund?1.282:1.036;
      casing(cx,.299,cz-.017,tw+.054,.062,th+.052,ink);
      for(const side of [-1,1])casing(cx+side*(tw*.5-.014),.349,cz,.042,.101,th,0x282e33);
      casing(cx,.349,cz+th-.029,tw,.092,.035,0x252a2b);
      casing(cx,.377,cz-.022,tw,.071,.023,0x22282d);
      const sw=tw*(refund?.856:.77),sl=mid+cx-sw/2,sr=sl+sw;
      const Q=(u,t)=>P(u,.396-t*.051,cz+.024+t*(th-.079));
      K.quad('station-charge-'+(refund?'refund':'main'),[Q(sl,0),Q(sr,0),Q(sr,1),Q(sl,1)],[sn,.136,cs]);
      if(refund){
        glyph(0,.315,1.571,w-.14,.084,'카드를 넣어 주세요','#238465','#ffffff',229);
        casing(.089,.319,1.112,.187,.061,.081,ink);
        casing(.089,.355,1.148,.151,.019,.009,paint(0x74bd83));
        glyph(.089,.346,1.222,.218,.051,'카드 넣는 곳','#dfebe6','#24292e',281);
      }else{
        for(const [u,t,label] of [[-.325,.123,'동전'],[-.152,.181,'지폐'],[.069,.167,'교통카드']]){
          casing(u,.315,.783,t+.022,.068,.197,ink);
          casing(u,.354,.857,t,.016,.069,0x070b10);
          casing(u,.363,.906,t-.02,.004,.011,paint(0x72cca6));
          glyph(u,.358,.953,t,.038,label,'#272f32','#f2f4ed',319);
        }
        glyph(-.222,.309,.712,.381,.105,['지폐와 동전','넣는 곳'],'#f5ce47','#323335',280);
        casing(.068,.356,.669,.196,.128,.112,0x1d2828);
        casing(.068,.437,.718,.157,.042,.017,0x969c9d);
        glyph(.068,.428,.756,.169,.036,'충전','#182022','#ffffff',312);
      }
      const out=refund?-.181:.039;
      casing(out,.311,.423,.267,.047,.195,ink);
      casing(out,.335,.458,.204,.022,.089,0x090d0f);
      casing(out,.359,.445,.189,.054,.018,inox);
      glyph(out,.347,.585,.231,.041,refund?'거스름돈':'승차권 · 거스름돈','#20252b','#ffffff',363);
      glyph(right,.317,.912,.134,.158,['사용','안내'],'#203c82','#ffffff',195);
      for(let t=0;t<19;t++)casing(right-.007*(t%4),.308,.801-t*.024,.121-.013*(t%4),.003,.005,0xc3d5dd);
    }
    for(const a of [-overall*.41,overall*.41])b(a,-.069,1.859,.048,.052,.396,steel);
    b(0,-.07,2.174,overall+.126,.182,.402,0x212b34);
    mark(0,.028,2.382,overall+.04,.331,'1회용 발매  ·  교통카드 충전',dark,'#ffffff',127);
    b(0,-.037,2.151,overall-.044,.074,.025,paint(0xfff5e2));
    for(let i=0;i<n;i++)b(i*pitch-overall/2+.431,1.012,.018,.668,.493,.021,'station-fare-dots');
  }
  return {bank,foldedShell,inox,satin,fareKiosks};
}

// Reconstruction assumptions: B1 is the contract's public connection mezzanine;
// the real Line 7 fare concourse is also represented at B2 (Seoul, 2026-01-09).
// Line 9 separates the lower concourse (B4) from its two B5 platforms.
// Depths are the shared world levels. The operator diagram is not to scale.
// Unsurveyed passage alignments, exit stair orientations and platform lengths are
// inferred. Line 3's 200 m hall extends the brief's schematic central segment to
// accommodate ten 19 m cars. Line 9 uses six cars; no speculative eight-car train.
// Round 7: photo-composed interiors, with per-room lazy furnishing.
// Shared mall-side halls are furnished only when the mall is absent; their
// full-world shells and gates belong to gotomall. Shop order is unsurveyed.
// Entrance paving, furniture and information kiosks are inferred streetscape;
// the station remains entirely underground. The unsurveyed 3↔9 stair bay is
// south of the Line 9 platform envelope so no stair skirt occupies its aisle.
export function build(K) {
  // Local material adaptation only: do not change the shared kit or neighbouring
  // modules. Glazed stone uses three restrained reflection strengths.
  const stoneGloss={'station-marble':.7,'station-granite':.5,'station-c3-marble':.3,'station-diagonal':.3,'station-panels':.3,'station-ceramic':.3,'station-concourse-bands':.3,'station-stone-diagonal':.3};
  const finish=mat=>typeof mat==='string'&&stoneGloss[mat]?{tex:mat,gloss:stoneGloss[mat]}:mat;
  const raw=K;K=Object.create(raw);
  const finished=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,['mat','top','side','bottom','inner'].includes(k)?finish(v):v]));
  for(const method of ['box','cyl'])K[method]=o=>raw[method](finished(o));
  K.slab=(p,y,o={})=>raw.slab(p,y,finished(o));
  K.wall=(ax,az,bx,bz,y0,y1,o={})=>raw.wall(ax,az,bx,bz,y0,y1,finished(o));
  K.polyWalls=(p,y0,y1,o={})=>raw.polyWalls(p,y0,y1,finished(o));
  K.quad=(m,...args)=>raw.quad(finish(m),...args);
  K.hpoly=(m,...args)=>raw.hpoly(finish(m),...args);
  const { B1, B2, B3, B4, B5 } = K.LEVELS;
  const C = { 3: 0xe8731a, 7: 0x8b9a4a, 9: 0xc99b5e };
  const CSS = { 3: '#e8731a', 7: '#8b9a4a', 9: '#c99b5e' };
  const mallHere=(()=>{const s=K.phys.support(-40,-110,B1+.5);return Math.abs(s.y-B1)<.3;})();
  const rect = (x0, z0, x1, z1) => [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  // Surveyed B3 span and bearing fitted to the mapped OSM tracks.
  // The 15 m normal offset balances the three OSM control offsets (13.39–16.61 m).
  const L3PTS=[[-36.242948355,-84.334771138],[42.547649300,106.920285695]];
  const nearL3=(x,z)=>{let b=1e9;for(let i=1;i<L3PTS.length;i++){const a=L3PTS[i-1],c=L3PTS[i],dx=c[0]-a[0],dz=c[1]-a[1];let t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);t=Math.max(0,Math.min(1,t));b=Math.min(b,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t));}return b;};
  const box = o => K.box({ solid: false, ...o });
  const paint = (color) => ({ tex: 'emit', color });
  // Round 13 retains signed/shared floor levels, not the video's estimated
  // physical-depth counts. New hall coordinates are schematic (research ledger).
  // Queue furnishings by substantial room, never individual fixtures.
  // Helpers retain their world coordinates; all walkable structure is built now.
  const detailRooms = [
    ['B1','연결 대합실 · 상점과 벽돌 홀',[-205,115,65,285]],
    ['B1','중앙 대합실 · 초록 개찰구',[-94,-124,-60,-74]],
    ['B1','9호선 상층 · 타원과 출구 홀',[-65,-146,43,-109]],
    ['B2','3호선 하부 대합실 · 대리석 출구',[-110,-104,-70,-40]],
    ['B2','3·7·9호선 환승통로',[-81,-101,57,156]],
    ['B2','7호선 대합실 · 개찰구',[-153,116,64,283]],
    ['B3','7호선 곡선 승강장',[-153,116,64,283]],
    ['B4','9호선 분기홀 · 환승 대합실',[-190,-164,61,-39]],
    ['B1','9호선 긴 에스컬레이터',[-1,-137,40,-124]],
    ['B1','3호선 개찰구 대합실',[-105,-84,-79,-42]],
    ['B1','경부선 서문 · 3호선 엔터식스 대합실',[3,13,39,47.5]],
    ['B3','3호선 양방향 승강장',[-52,-94,57,116]],
    ['B5','9호선 양방향 승강장',[-193,-165,61,-39]],
    ['B1','3호선 상부 대합실 · 8번 출구와 터미널 연결',[-54,-96,51,107]],
  ].map(([floor,name,bounds])=>({floor,name,rect:bounds,y0:K.LEVELS[floor],y1:K.LEVELS[floor]+4.95,jobs:[]}));
  detailRooms[12].y1=B4+1.8;
  detailRooms[11].y1=B2+1.66;
  detailRooms[13].y0=B2;
  detailRooms[8].y0=B4; // visible from either landing of the 15 m descent
  let furnishing = false;
  function later(x,y,z,fn) {
    if(furnishing||y>=-.1)return false;
    const floor=y>=B1-.1?'B1':y>=B2-.1?'B2':y>=B3-.1?'B3':'B4';
    const i=y<B4-1.72?12:floor==='B1'?(z>-95&&z<106&&nearL3(x,z)<23?13:x>3&&x<39&&z>13&&z<47.5?10:x<-79&&z>-84&&z<-42?9:z>0?0:x<-60?1:2):floor==='B2'?(z>100?5:x<-70&&z<-15?3:4):floor==='B3'?(z<116&&nearL3(x,z)<14.5?11:6):7;
    detailRooms[i].jobs.push(fn);return true;
  }
  // This short contact shadow belongs to a static passenger's feet. Avoid
  // inclined treads, seats and the train's interior floor.
  const contactKey='station-luggage-contact';
  K.texture(contactKey,128,128,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    const spot=(x,z,r,alpha)=>{
      const grad=g.createRadialGradient(x,z,1,x,z,r);
      grad.addColorStop(0,'rgba(23,20,15,'+alpha+')');
      grad.addColorStop(.4,'rgba(23,20,15,'+(alpha*.43)+')');
      grad.addColorStop(1,'rgba(23,20,15,0)');
      g.fillStyle=grad;g.fillRect(0,0,w,h);
    };
    spot(64,64,64,.43);spot(51,61,17,.51);spot(77,61,17,.51);
  },[1,1],{transparent:true,repeat:false});
  K.material(contactKey,new K.THREE.MeshBasicMaterial({map:K.T.custom(contactKey).tex,transparent:true,depthWrite:false}));
  function footfall(x,y,z,rot,w=1.04,d=.72) {
    const c=Math.cos(rot),s=Math.sin(rot);
    const P=(u,v)=>[x+c*w*u+s*d*v,y+.052,z-s*w*u+c*d*v];
    K.quad(contactKey,[P(-.5,.5),P(.5,.5),P(.5,-.5),P(-.5,-.5)],[0,1,0]);
  }
  const person=(x,y,z,o={})=>{
    if(later(x,y,z,()=>person(x,y,z,o)))return;
    K.person(x,y,z,o);
    if(!o.sit&&[B1,B2,B3,B4,B5].some(h=>Math.abs(h-y)<.032))footfall(x,y,z,o.rotY??0);
  };

  // Moulded two-shell spinner, with a recessed gasket, ribs and pull handle.
  function suitcase(x,y,z,rot,i){
    const c=Math.cos(rot),s=Math.sin(rot),h=i%3?.584:.677;
    const P=(u,v,t)=>[x+c*u+s*v,y+t,z-s*u+c*v];
    const b=(u,v,t,w,d,height,mat)=>{
      const [x,y,z]=P(u,v,t);
      box({x,y,z,w,d,h:height,rotY:rot,mat});
    };
    const colour=[0x425567,0x965347,0x50746b,0x937054,0x42474d][i%5],skin={color:colour,gloss:.38},rubber=0x292a2b;
    const curve=(a,d,r)=>{
      const ring=[];
      for(const [u0,v0,angle] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let k=0;k<=3;k++){
        const theta=Math.PI*(angle+k/3)/2;
        ring.push([u0*(a-r)+Math.cos(theta)*r,v0*(d-r)+Math.sin(theta)*r]);
      }
      return ring;
    };
    const rim=curve(.158,.092,.03),shell=curve(.192,.121,.057);
    const band=(A,B,t1,t2)=>{
      for(let k=0;k<A.length;k++){
        const j=(k+1)%A.length;
        const [a,b]=A[k],[m,n]=A[j],du=n-b,dv=a-m,L=Math.hypot(du,dv);
        const up=t1===.073?-.68:t2===h?.68:0;
        K.quad(skin,[P(a,b,t1),P(m,n,t1),P(...B[j],t2),P(...B[k],t2)],[(c*du+s*dv)/L,up,(c*dv-s*du)/L]);
      }
    };
    band(rim,shell,.073,.108);band(shell,shell,.108,h-.038);band(shell,rim,h-.038,h);
    K.hpoly(skin,rim.map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]),y+h);
    for(const dir of [-1,1]){
      b(.189*dir,0,.11,.01,.023,h-.145,rubber);
      for(const u of [-.113,-.056,0,.056,.113])b(u,dir*.121,.141,.015,.011,h-.221,skin);
      b(.059*dir,.06,h-.009,.012,.014,.924-h,inox);
      b(.06*dir,.06,h-.004,.021,.024,.034,rubber);
      for(const u of [-.132,.132]){
        b(u,dir*.065,.049,.043,.032,.043,rubber);
        beam(P(u-.016,dir*.065,.032),P(u+.016,dir*.065,.032),.03,rubber,8);
      }
    }
    b(0,0,h,.125,.024,.019,rubber);
    b(0,.06,.908,.144,.034,.03,rubber);
    b(.193,.01,h-.145,.012,.06,.085,0x393e40);
    b(-.095,.132,h-.178,.071,.008,.093,0xe6dcc5);
    b(-.095,.137,h-.136,.071,.006,.018,0xa1443d);
    footfall(x,y-.021,z,rot,.68,.527);
  }
  function traveler(x,y,z,i,o={}) {
    if(later(x,y,z,()=>traveler(x,y,z,i,o)))return;
    const p={x,z},support=K.phys.support(x,z,y+.3);
    K.phys.resolve(p,.29,y,y+1.7,.5);
    if(Math.abs(support.y-y)>.1||Math.hypot(p.x-x,p.z-z)>.04)return;
    const rot=o.rotY??[0,Math.PI,.6,3.6,-.8][i%5];
    // Let the rig dress visitors and move their bag with the spine or grip.
    // An explicit staff colour is still honoured on the signed walk-throughs.
    const luggage=o.luggage&&[B1,B2,B3,B4,B5].includes(y);
    const style=o.backpack?['shirt','knit','stripe'][i%3]:undefined;
    const natural=o.backpack||(!luggage&&o.pants==null&&(o.shirt==null||o.queue));
    person(x,y,z,{rotY:rot,shirt:natural?undefined:o.shirt??0x45464b,pants:o.pants,outfit:style,h:o.h});
    if(luggage){
      const u=(o.bagDirection??(i%2?-1:1))*.435,v=.021;
      const tx=x+Math.cos(rot)*u+Math.sin(rot)*v,tz=z-Math.sin(rot)*u+Math.cos(rot)*v;
      const q={x:tx,z:tz};
      K.phys.resolve(q,.27,y,y+.985,.5);
      if(Math.hypot(tx-q.x,tz-q.z)<.016&&Math.abs(K.phys.support(tx,tz,y+.2).y-y)<.04)
        suitcase(tx,y+.008,tz,rot+.14*Math.sin(i*4.6),i);
    }
  }
  const sign = (text, x, y, z, w, h, rotY=0, bg='#172532', fg='#ffffff') => {
    if(later(x,y,z,()=>sign(text,x,y,z,w,h,rotY,bg,fg)))return;
    // A centered backing avoids the kit's rotated/two-sided box hiding letters.
    box({x,y:y-h/2-.02,z,w:w+.06,h:h+.04,d:.09,rotY,mat:0x172532});
    const rgb=/^#[0-9a-f]{6}$/i.test(bg)?parseInt(bg.slice(1),16):0;
    const pale=((rgb>>16)*.299+((rgb>>8)&255)*.587+(rgb&255)*.114)>176;
    K.sign(text, {x,y,z,w,h,rotY,bg,fg:pale&&fg==='#ffffff'?'#243742':fg,twoSided:true,offset:.07});
  };

  K.texture('station-ceramic', 512, 512, (g,w,h) => {
    g.fillStyle='#dddcd3'; g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++) for(let col=0;col<4;col++) {
      g.fillStyle=['#f0eee5','#e6e4dc','#eae8df'][(row+col)%3];
      g.fillRect(col*128+2,row*64+2,124,60);
      g.fillStyle='#ffffff'; g.fillRect(col*128+3,row*64+3,122,1);
    }
  }, [2.4,2.4]);
  K.texture('station-granite', 512, 512, (g,w,h) => {
    g.fillStyle='#91979a'; g.fillRect(0,0,w,h);
    const r=K.rand(339734);
    for(let i=0;i<10000;i++) { g.fillStyle=i%3?'#717b81':'#c5cacb'; g.fillRect(r()*w,r()*h,1.1,1.1); }
    g.strokeStyle='#737c80'; g.lineWidth=1;
    for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,512);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(512,i*128);g.stroke();}
  }, [2.4,2.4]);
  // These finishes are local to the photographed c3 hall, not replacements
  // for the marble shared by the 7호선 and older central halls.
  K.texture('station-c3-marble',512,512,(g,w,h)=>{
    g.fillStyle='#dcd9d3';g.fillRect(0,0,w,h);const r=K.rand(17016);
    g.strokeStyle='#b9b6b0';g.lineWidth=.7;
    for(let i=0;i<9;i++){let x=r()*w,z=r()*h;g.beginPath();g.moveTo(x,z);for(let k=0;k<4;k++){x+=30+r()*28;z+=(r()-.5)*22;g.lineTo(x,z);}g.stroke();}
  },[1.2,2.4]);
  K.texture('station-c3-floor',512,512,(g,w,h)=>{
    g.fillStyle='#9c9b99';g.fillRect(0,0,w,h);const r=K.rand(17020);
    for(let i=0;i<19000;i++){g.fillStyle=i%3?'#c6c5c3':'#6f6e6c';g.fillRect(r()*w,r()*h,1+r()*1.5,1+r()*1.5);}
    g.strokeStyle='#858483';g.lineWidth=2;for(const a of [0,256]){g.beginPath();g.moveTo(a,0);g.lineTo(a,h);g.moveTo(0,a);g.lineTo(w,a);g.stroke();}
  },[1.2,1.2]);
  K.texture('station-flamed-pier',256,256,(g,w,h)=>{
    g.fillStyle='#8f8e8a';g.fillRect(0,0,w,h);const r=K.rand(17024);
    for(let i=0;i<7000;i++){g.fillStyle=i%2?'#b1b0aa':'#6d6e6b';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
  },[.6,.6]);
  K.texture('station-descent-stone',512,512,(g,w,h)=>{
    g.fillStyle='#e6e6e2';g.fillRect(0,0,w,h);g.strokeStyle='#a9adac';g.lineWidth=6;
    // _182 shows diamond joints, not the former almost invisible single seam.
    g.beginPath();
    for(const offset of [-h,0,h]){
      g.moveTo(0,offset);g.lineTo(w,offset+h);
      g.moveTo(0,offset+h);g.lineTo(w,offset);
    }
    g.stroke();
  },[1.2,2.4]);
  K.texture('station-mesh-guard',128,128,(g,w,h)=>{
    g.fillStyle='#bfc3c6';g.fillRect(0,0,w,h);g.fillStyle='#6e787e';
    for(let x=5;x<w;x+=10)for(let y=5;y<h;y+=10){g.beginPath();g.arc(x,y,2.3,0,Math.PI*2);g.fill();}
  },[.4,.4]);
  K.texture('station-psd-access',1024,128,(g,w,h)=>{
    g.fillStyle='#8a8d95';g.fillRect(0,0,w,h);g.textBaseline='middle';
    g.fillStyle='#ffffff';g.font='bold 82px sans-serif';g.fillText('6-2',35,66);
    g.strokeStyle='#f5c518';g.fillStyle='#f5c518';g.lineWidth=7;
    g.beginPath();g.arc(362,28,9,0,Math.PI*2);g.fill();
    g.beginPath();g.moveTo(358,44);g.lineTo(358,75);g.lineTo(391,75);g.lineTo(406,99);g.moveTo(360,55);g.lineTo(384,55);g.stroke();
    g.beginPath();g.arc(353,86,27,.18,Math.PI*1.75);g.stroke();
    g.font='bold 73px sans-serif';g.fillText('→ 5m',422,67);
    for(const x of [805,942]){
      g.strokeStyle='#ffffff';g.lineWidth=5;g.beginPath();g.arc(x,64,45,0,Math.PI*2);g.stroke();
      g.beginPath();g.moveTo(x-31,96);g.lineTo(x+31,32);g.stroke();
    }
    g.lineWidth=5;g.strokeRect(779,67,48,8);g.beginPath();g.moveTo(785,60);g.lineTo(785,43);g.stroke();
    g.beginPath();g.arc(940,41,7,0,Math.PI*2);g.stroke();g.beginPath();g.moveTo(939,52);g.lineTo(930,73);g.lineTo(951,88);g.moveTo(935,60);g.lineTo(961,69);g.moveTo(930,73);g.lineTo(918,93);g.stroke();
  },[2.6,.32]);
  // Two 300 mm tiles per pitch. Baked edge light and a fine grit keep the
  // safety strip legible down the full corridor without thousands of meshes.
  function tactileTile(g,w,dotted){
    const rand=K.rand(dotted?379:937);
    g.fillStyle='#917139';g.fillRect(0,0,w,w);
    for(let r=0;r<2;r++)for(let k=0;k<2;k++){
      g.save();g.translate(k*w*.5,r*w*.5);g.scale(w/512,w/512);
      g.fillStyle=['#d5ad49','#d6a849','#d3a443','#cfa449'][r+2*k];g.fillRect(1,1,254,254);
      g.fillStyle='#f7d37e';g.fillRect(2,1,251,2);
      if(dotted){
        for(let j=0;j<6;j++)for(let i=0;i<6;i++){
          const x=21+42.6*i,y=21+42.6*j;
          const spot=g.createRadialGradient(x-3,y-4,2,x,y,13);
          spot.addColorStop(0,'#ffe3a0');spot.addColorStop(.68,'#ddb34b');spot.addColorStop(1,'#966824');
          g.fillStyle=spot;g.beginPath();g.arc(x,y,13,0,Math.PI*2);g.fill();
        }
      }else for(let i=0;i<4;i++){
        const x=32+i*64;
        const grad=g.createLinearGradient(x-16,0,x+16,0);
        for(const [t,c] of [[0,'#9c7529'],[.12,'#f7d784'],[.29,'#e7bb51'],[.79,'#daae45'],[.98,'#8e6526']])grad.addColorStop(t,c);
        g.fillStyle=grad;g.fillRect(x-16,16,32,222);
        for(const y of [16,238]){g.beginPath();g.arc(x,y,16,0,Math.PI*2);g.fill();}
      }
      for(let i=0;i<3500;i++){
        g.fillStyle=i%3?'#4e381d18':'#fff7ca48';
        g.fillRect(rand()*256,rand()*256,1+rand()*2,1);
      }
      g.restore();
    }
  }
  K.texture('station-tactile',256,256,(g,w)=>tactileTile(g,w,true),[.6,.6]);
  K.texture('station-guide',256,256,(g,w)=>tactileTile(g,w,false),[.6,.6]);
  K.texture('station-ribbed',128,128,(g,w,h)=>{
    g.fillStyle='#bcc3c5';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle='#7d878c';g.fillRect(x,0,2,h);g.fillStyle='#e3e7e8';g.fillRect(x+3,0,1,h);}
  },[1.2,1.2]);
  K.texture('station-grid',512,512,(g,w,h)=>{
    g.fillStyle='#a8aaa7';g.fillRect(0,0,w,h);
    for(let r=0;r<2;r++)for(let c=0;c<2;c++){
      g.fillStyle=(r+c)%2?'#dfe1df':'#d7dad8';g.fillRect(c*256+2,r*256+2,252,252);
      g.fillStyle='#eeefec';g.fillRect(c*256+3,r*256+3,250,2);
    }
  },[1.2,1.2]);
  K.texture('station-panels',512,512,(g,w,h)=>{
    g.fillStyle='#b4b7b1';g.fillRect(0,0,w,h);
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){
      g.fillStyle=['#ecebe6','#f1f0eb','#e9e9e3'][(r+c)%3];g.fillRect(c*256+2,r*h/3+2,252,h/3-4);
    }
  },[1.2,1.8]);
  K.texture('station-marble',512,512,(g,w,h)=>{
    g.fillStyle='#c9ced0';g.fillRect(0,0,w,h);const rnd=K.rand(90106);
    // Irregular mineral clouds and branching veins; no parallel sinusoidal
    // bands (the previous finish looked like sand/wood in photos 01 and 06).
    for(let i=0;i<90;i++){
      const x=rnd()*w,z=rnd()*h,r=18+rnd()*85;
      const cloud=g.createRadialGradient(x,z,0,x,z,r);
      cloud.addColorStop(0,i%3?'#939fa755':'#f1f3f1aa');cloud.addColorStop(1,'#c9ced000');
      g.fillStyle=cloud;g.fillRect(x-r,z-r,r*2,r*2);
    }
    for(let i=0;i<45;i++){
      let x=rnd()*w,z=rnd()*h,angle=rnd()*Math.PI*2;
      const points=[[x,z]];
      for(let j=0;j<12;j++){angle+=(rnd()-.5)*1.8;x+=Math.cos(angle)*(10+rnd()*35);z+=Math.sin(angle)*(8+rnd()*22);points.push([x,z]);}
      for(const [width,color] of [[9,'#918f8660'],[3,'#72746d88'],[.9,'#f4f1e7']]){
        g.beginPath();points.forEach(([xx,zz],j)=>j?g.lineTo(xx,zz):g.moveTo(xx,zz));g.lineWidth=width;g.strokeStyle=color;g.stroke();
      }
    }
    g.strokeStyle='#a2a198';g.lineWidth=1.5;g.strokeRect(0,0,w,h);
  },[.9,.9]);
  K.texture('station-diagonal',512,512,(g,w,h)=>{
    g.fillStyle='#d6d3c9';g.fillRect(0,0,w,h);g.strokeStyle='#858a84';g.lineWidth=2;
    for(let i=-512;i<=1024;i+=128){g.beginPath();g.moveTo(i,0);g.lineTo(i+512,512);g.moveTo(i,0);g.lineTo(i-512,512);g.stroke();}
  },[2.4,2.4]);
  K.texture('station-brick',512,512,(g,w,h)=>{
    g.fillStyle='#efe4d2';g.fillRect(0,0,w,h);
    for(let r=0;r<12;r++)for(let c=-1;c<5;c++){
      g.fillStyle=['#d3a17a','#c8936c','#dcae88','#c99a74'][(r+c+8)%4];g.fillRect(c*128+(r%2)*64+3,r*h/12+2,122,h/12-4);
    }
  },[1.25,1]);
  K.texture('station-concourse-bands',512,512,(g,w,h)=>{
    for(let r=0;r<8;r++){
      g.fillStyle=r%2?'#8f7560':'#e9e0d0';g.fillRect(0,r*64,w,64);
      g.fillStyle='#bdb6a9';g.fillRect(0,r*64,w,1);
      for(let c=0;c<4;c++)g.fillRect(c*128+(r%2)*64,r*64,1,64);
    }
  },[2.8,2.4]);
  K.texture('station-platform-diagonal',512,512,(g,w,h)=>{
    g.fillStyle='#e7e2d6';g.fillRect(0,0,w,h);
    for(let i=-768;i<1024;i+=192){
      g.fillStyle='#8a7561';g.beginPath();g.moveTo(i,0);g.lineTo(i+92,0);g.lineTo(i+604,h);g.lineTo(i+512,h);g.closePath();g.fill();
      g.fillStyle='#c6b9a7';g.beginPath();g.moveTo(i+92,0);g.lineTo(i+112,0);g.lineTo(i+624,h);g.lineTo(i+604,h);g.closePath();g.fill();
    }
    g.strokeStyle='#aaa496';g.lineWidth=1;g.strokeRect(0,0,w,h);
  },[3.6,3.6]);
  K.texture('station-brushed',256,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0);
    for(const [t,c] of [[0,'#a8b2b7'],[.2,'#e8ecee'],[.55,'#b6c2c8'],[.83,'#f4f6f5'],[1,'#b2bfc6']])grad.addColorStop(t,c);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.fillStyle='#66798222';for(let i=0;i<h;i+=2)g.fillRect(0,i,w,1);
    g.fillStyle='#ffffff';for(const x of [55,209])g.fillRect(x,0,2,h);
  },[1.2,1.2]);
  K.texture('station-local-map',512,768,(g,w,h)=>{
    g.fillStyle='#1e2d40';g.fillRect(0,0,w,h);
    g.strokeStyle='#7c9299';g.lineWidth=9;
    for(const road of [[[0,470],[512,300]],[[0,160],[512,600]],[[110,0],[190,768]],[[400,0],[320,768]]]){
      g.beginPath();road.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
    }
    g.strokeStyle='#dfc371';g.lineWidth=15;g.beginPath();g.moveTo(0,530);g.lineTo(512,360);g.stroke();
    g.fillStyle='#84a386';for(const [x,y] of [[35,80],[330,640],[75,640]])g.fillRect(x,y,70,65);
    g.font='bold 25px sans-serif';g.textAlign='center';g.fillStyle='#f2eee3';
    for(const [text,x,y] of [['주변 안내',256,48],['고속터미널역',256,434],['신반포로',310,535],['경부선터미널',370,220],['센트럴시티',130,285],['신세계',110,360],['서울성모병원',375,705]])g.fillText(text,x,y);
    for(let i=0;i<8;i++){const x=90+(i%4)*105,y=380+Math.floor(i/4)*118;g.fillStyle='#ebc843';g.fillRect(x-12,y-18,24,26);g.fillStyle='#253345';g.font='bold 18px sans-serif';g.fillText(String(i+1),x,y+2);}
  },[1.15,1.8]);
  K.texture('station-violet-screen',256,512,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#7553c5');grad.addColorStop(1,'#d89ed9');g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.strokeStyle='#ecd9f3';g.lineWidth=8;g.beginPath();g.ellipse(w*.65,h*.47,w*.43,h*.29,.35,0,Math.PI*2);g.stroke();
  },[1.2,1.9]);
  K.texture('station-safety-disc',128,128,(g,w,h)=>{
    g.fillStyle='#eeeade';g.fillRect(0,0,w,h);
    g.beginPath();g.arc(w/2,h/2,48,0,Math.PI*2);g.fillStyle='#e9cf4b';g.fill();g.strokeStyle='#4b4d41';g.lineWidth=3;g.stroke();
    g.fillStyle='#33382e';g.font='bold 76px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',w/2,h*.54);
  },[.14,.14]);
  K.texture('station-stone-diagonal',512,512,(g,w,h)=>{
    g.fillStyle='#c4c3ba';g.fillRect(0,0,w,h);
    for(let i=-512;i<1024;i+=64){
      g.fillStyle=['#a6a79e','#d8d6ca','#bebfb4'][Math.abs(i/64)%3];
      g.beginPath();g.moveTo(i,0);g.lineTo(i+38,0);g.lineTo(i+550,h);g.lineTo(i+512,h);g.closePath();g.fill();
    }
    g.strokeStyle='#aaa99f';g.lineWidth=1;g.strokeRect(0,0,w,h);
  },[1.8,2.4]);
  // The route strip and the neighbouring names share a single metal frame.
  // West and east walls face opposite ways along the same track alignment.
  for(const side of [-1,1])K.texture('station-name-oval-'+side,1536,320,(g,w,h)=>{
    const ink='#25292b',orange='#e87627',bone='#f4f2eb';
    const wash=g.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'#ece9e0');wash.addColorStop(.51,'#f9f8f4');wash.addColorStop(1,'#ddd9d0');
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    g.fillStyle=orange;g.fillRect(0,h/2-10,w,20);
    const text=(label,x,y,size,weight=700,color=ink)=>{
      g.fillStyle=color;g.font=weight+' '+size+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y);
    };
    for(const [a,b,c] of [[409,141,orange],[394,124,bone]]){
      g.fillStyle=c;g.beginPath();g.ellipse(w/2,h/2,a,b,0,0,2*Math.PI);g.fill();
    }
    g.fillStyle=orange;g.beginPath();g.arc(518,146,57,0,2*Math.PI);g.fill();
    text('339',518,148,52,800,'#fff');
    text('고속터미널',815,133,91,800);text('Express Bus Terminal',812,211,35,600);
    for(const d of [-1,1]){
      const x=w/2+d*582,south=d*side<0;
      text(south?'교대':'잠원',x,100,55);
      text(south?'Seoul Nat’l Univ. of Education':'Jamwon',x,204,south?21:26,500);
      g.fillStyle=bone;g.beginPath();g.moveTo(x+d*132,160);g.lineTo(x+d*110,141);g.lineTo(x+d*110,179);g.fill();
    }
  },[5.7,1.188]);
  // Printed public information and travel lightboxes have separate artwork
  // for portrait and landscape media. Draw at print time, never per frame.
  function stationPrint(g,W,H,index,portrait){
    const rand=K.rand(index+2049),type='"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
    const label=(text,x,y,size,color,max=W*.9,weight=700,align='left')=>{
      g.font=weight+' '+Math.round(size)+'px '+type;g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;g.fillText(text,x*W,y*H,max);
    };
    const stroke=(color,width,pts)=>{
      g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(W*u,H*v):g.moveTo(W*u,H*v));g.strokeStyle=color;g.lineWidth=width;g.stroke();
    };
    const fade=(colors)=>{
      const grad=g.createLinearGradient(0,0,0,H);
      colors.forEach(([k,c])=>grad.addColorStop(k,c));fill(grad,0,0,W,H);
    };
    const ivory='#f9f5e7',ink='#182934';
    if(index===0||index===1){
      const day=index===0;
      fade(day?[[0,'#307b93'],[.55,'#94c4c4'],[.707,'#f1daba'],[.72,'#a9ceca'],[1,'#247785']]:
        [[0,'#162841'],[.48,'#505478'],[.65,'#d29489'],[.72,'#747093'],[1,'#213951']]);
      circle(W*.77,H*.264,W*.115,day?'#fcebbd':'#f6d6a1');
      const ridge=day?'#6e9e97':'#594d6e';
      g.fillStyle=ridge;g.beginPath();g.moveTo(0,H*.7);
      for(let j=0;j<=90;j++)g.lineTo(j*W/90,H*(.597+.043*Math.sin(j*.17)-.031*rand()));
      g.lineTo(W,H*.72);g.lineTo(0,H*.72);g.closePath();g.fill();
      for(let j=0;j<58;j++){
        const x=rand()*W,w=8+rand()*W*.053,h=(.037+.151*rand())*H,y=H*.698-h;
        fill(day?'#6c8a8b':'#272f4b',x,y,w,h);
        fill(day?'#8ca29f':'#3f4862',x+w*.67,y,w*.33,h);
        for(let v=y+5;v<H*.69;v+=8)for(let k=x+3;k<x+w-1;k+=5)if(rand()<.47)fill(day?'#b5c6be':'#eac587',k,v,2,3);
      }
      for(let j=0;j<650;j++){
        const x=rand()*W,v=rand();
        fill(j%3===0?'#fff8cd57':'#113e583c',x,H*(.712+v*.288),rand()*W*.055+.5,.84+2*v);
      }
      // Two decks and the fan of fountains over the Han River.
      for(let u=0;u<11;u++)fill(day?'#486f75':'#192d48',W*(.023+u*.097),H*.689,W*.016,H*.073);
      for(const v of [.671,.699]){
        fill('#223d53',0,H*v,W,H*.011);
        fill('#fcdfaf',0,H*(v-.004),W,H*.004);
      }
      for(let i=0;i<72;i++){
        const x=W*i/72,range=(.026+.016*Math.sin(i*.18))*H;
        g.beginPath();g.moveTo(x,H*.676);
        g.bezierCurveTo(x+range*.42,H*.65,x+range,H*.708,x+range*1.14,H*.74);
        g.lineWidth=portrait?1.75:2.8;g.strokeStyle=day?'#eaf7fbb9':['#deb5deb8','#b8ecfbc0','#ffdb85b4'][Math.floor(i/12)%3];g.stroke();
      }
      label(day?'서울의 물길':'밤의 한강',.066,.085,W*.04,ivory,W*.69);
      label(day?'반포한강공원':'반포대교',.056,.184,W*(portrait?.104:.082),ivory,W*.72,900);
      label(day?'한강을 걷다':'달빛무지개분수',.061,portrait?.27:.319,W*(portrait?.065:.046),ivory,W*.86,500);
      fill('#0e273cba',0,H*.919,W,H*.081);
      label('고속터미널역    8-1번 출구',.063,.96,W*.036,ivory,W*.83,600);
    }else if(index===2){
      fill('#f0ede3',0,0,W,H);fill('#1d3b48',0,0,W,H*.194);
      label('고속터미널역',.06,.102,W*(portrait?.093:.065),'#fff',W*.82,900);
      label('갈아타는 노선',.061,.25,W*(portrait?.056:.036),ink,W*.8);
      for(const [i,route] of [[0,['3','잠원','교대']],[1,['7','반포','내방']],[2,['9','신반포','사평']]]){
        const y=.391+i*.211,colour=CSS[route[0]];
        stroke(colour,portrait?12:13,[[.168,y],[.94,y]]);
        circle(W*.091,H*y,W*.052,colour);
        label(route[0],.091,y+.002,W*.067,'#ffffff',W*.08,800,'center');
        for(const [k,title] of [route[1],'고속터미널',route[2]].entries()){
          const u=.224+k*.33;
          circle(W*u,H*y,W*(k===1?.031:.021),ink);
          circle(W*u,H*y,W*(k===1?.023:.016),'#f4f4e7');
          label(title,u,y+.075,W*(portrait?.052:.038),ink,W*(k===1?.314:.205),k===1?800:550,'center');
        }
      }
      label('9호선 일반열차 기준',.937,.966,W*.031,'#4c5654',W*.75,500,'right');
    }else if(index===3){
      fill('#eec34c',0,0,W,H);fill('#202f35',0,H*.787,W,H*.213);
      label('승강장 안전',.058,.087,W*.042,ink,W*.715);
      label('발빠짐 주의',.055,.211,W*(portrait?.13:.097),ink,W*.89,900);
      const d=portrait?1.86:1;
      fill(ink,0,H*.611,W*.421,H*.14);fill(ink,W*.655,H*.611,W*.345,H*.14);
      for(let i=0;i<5;i++)fill('#eff0d9',W*(.677+i*.072),H*.633,W*.047,H*.011);
      g.save();g.translate(W*.511,H*.509);g.rotate(.446);
      g.fillStyle=ink;g.beginPath();
      for(const [i,[u,v]] of [[-.069,-.129],[.052,-.129],[.052,-.026],[.184,.027],[.205,.079],[-.069,.079]].entries()){
        i?g.lineTo(W*u,H*v):g.moveTo(W*u,H*v);
      }
      g.closePath();g.fill();g.restore();
      stroke('#ab2d22',7*d,[[.457,.658],[.532,.722],[.611,.658]]);
      label('열차와 승강장 사이',.071,.855,W*(portrait?.065:.041),ivory,W*.88);
      label('발밑을 확인하세요',.071,.933,W*(portrait?.06:.038),ivory,W*.87,500);
    }else{
      fill('#ecf0ed',0,0,W,H);fill('#164754',0,0,W,H*.241);
      label('승하차 질서',.065,.073,W*.041,'#faf8e9');
      label('내린 뒤에 타세요',.059,.166,W*(portrait?.098:.062),'#f9f8e6',W*.88,900);
      for(const u of [.18,.82]){
        fill('#286957',W*(u-.064),H*.414,W*.128,H*.327);
        stroke('#316e59',.054*W,[[u-.128,.507],[u,.381],[u+.128,.507]]);
      }
      fill('#c28227',W*.432,H*.346,W*.136,H*.329);
      stroke('#c28227',.063*W,[[.359,.603],[.50,.739],[.641,.603]]);
      label('가운데는 내리는 분에게',.5,.856,W*(portrait?.07:.044),ink,W*.904,700,'center');
      label('양쪽에 줄을 서 주세요',.5,.931,W*(portrait?.062:.039),ink,W*.896,500,'center');
    }
  }
  for(let theme=0;theme<5;theme++)for(const vertical of [false,true]){
    const name=(vertical?'station-poster-':'station-ad-')+theme;
    K.texture(name,vertical?512:1024,vertical?1024:512,(g,w,h)=>stationPrint(g,w,h,theme,vertical),[3.5,2.17],{lazy:true});
  }

  // An arc-length frame keeps curved platforms, rails, doors and cars aligned.
  function frame(points,exactStart=false) {
    const lengths=[0]; for(let i=1;i<points.length;i++) lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
    const length=lengths.at(-1);
    function at(s,v=0) {
      let i=0; while(i<points.length-2 && lengths[i+1]<s) i++;
      const a=points[i],b=points[i+1],l=lengths[i+1]-lengths[i],u=(s-lengths[i])/l;
      const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,nx=-uz,nz=ux;
      return {x:a[0]+(b[0]-a[0])*u+nx*v,z:a[1]+(b[1]-a[1])*u+nz*v,ux,uz,nx,nz,rot:Math.atan2(ux,uz)};
    }
    const edge = v => points.map((p,i)=>{
      const a=at(Math.max(0,lengths[i]-.01),v),b=at(Math.min(length,lengths[i]+.01),v);
      // Miter joins; adjacent segments share exact coordinates and slab edges.
      // The .01 m sample is for the miter normal, not the first floor edge.
      if(!i&&exactStart)return [a.x,a.z];
      if(!i||i===points.length-1)return [b.x,b.z];
      const p0=at(lengths[i]-.01),p1=at(lengths[i]+.01);
      const nx=p0.nx+p1.nx,nz=p0.nz+p1.nz,d=nx*p1.nx+nz*p1.nz;
      return [p[0]+v*nx/d,p[1]+v*nz/d];
    });
    const poly=(a,b)=>[...edge(a),...edge(b).reverse()];
    return {at,length,poly,edge,points,lengths};
  }
  function localBox(f,s,v,y,w,h,d,mat,solid=false) {
    const p=f.at(s,v);box({x:p.x,z:p.z,y,w,h,d,rotY:p.rot,mat,solid});
  }
  function localSign(f,s,v,y,text,w=5,h=.65,along=false,bg='#172532',fg='#ffffff') {
    const p=f.at(s,v);sign(text,p.x,y,p.z,w,h,p.rot+(along?Math.PI/2:0),bg,fg);
  }
  function localSlab(f,s0,s1,v0,v1,y,mat='station-granite') {
    const p=[f.at(s0,v0),f.at(s1,v0),f.at(s1,v1),f.at(s0,v1)].map(p=>[p.x,p.z]);
    K.slab(p,y,{mat});return p;
  }
  // Clip rectangular voids even where they meet an irregular hall boundary.
  // This prevents a partly-outside hole from invalidating Earcut's floor.
  function split(poly,axis,value,greater) {
    const out=[];
    for(let i=0;i<poly.length;i++) {
      const a=poly[i],b=poly[(i+1)%poly.length],aa=greater?a[axis]>=value:a[axis]<=value,bb=greater?b[axis]>=value:b[axis]<=value;
      if(aa)out.push(a);
      if(aa!==bb){const t=(value-a[axis])/(b[axis]-a[axis]);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}
    }return out;
  }
  function cutSlab(poly,y,holes=[],opts={}) {
    let pieces=[poly];
    for(const r of holes) {
      const next=[];
      for(const p of pieces) {
        let inside=p;
        for(const [axis,value,keepGreater] of [[0,r[0],true],[0,r[2],false],[1,r[1],true],[1,r[3],false]]) {
          if(inside.length<3)break;
          const outside=split(inside,axis,value,!keepGreater);
          if(outside.length>=3&&Math.abs(K.polyArea(outside))>.001)next.push(outside);
          inside=split(inside,axis,value,keepGreater);
        }
      }pieces=next;
    }
    for(const p of pieces)K.slab(p,y,{mat:'station-granite',...opts});
  }
  // A 3.6 m bay of demountable wall panels. The kick plate, reveals and
  // soffit returns stop at the very same cuts as the walk-through openings.
  function cladding(id,cool){
    const key='station-corridor-'+id;
    K.texture(key,768,512,(g,w,h)=>{
      const rand=K.rand(cool?712:719);
      g.fillStyle=cool?'#777d7d':'#89877e';g.fillRect(0,0,w,h);
      for(let k=0;k<6;k++)for(let j=0;j<4;j++){
        const x=k*128,y=10+j*119.8;
        const l=185+Math.floor(rand()*11);
        const grad=g.createLinearGradient(x,y,x+99,y+122);
        for(const [pos,t] of [[0,22],[.31,28],[1,16]]){
          const c=l+t;
          grad.addColorStop(pos,cool?'rgb('+(c-2)+','+c+','+(c-4)+')':'rgb('+(c+6)+','+c+','+(c-12)+')');
        }
        g.fillStyle=grad;g.fillRect(x+.74,y+1,126.52,118.4);
        g.fillStyle='#ffffff9c';g.fillRect(x+1,y+1.04,126,1.36);
        g.fillStyle='#665d5519';g.fillRect(x+1,y+117.3,126,1.29);
        for(let i=0;i<108;i++){
          g.fillStyle=i%2?'#725f4d17':'#ffffff40';
          g.fillRect(x+2+rand()*119,y+2+rand()*112,rand()*4+.2,.51+rand()*.85);
        }
      }
      // A single narrow accent course beneath the brushed coping.
      g.fillStyle=cool?'#899550':'#ab8b64';g.fillRect(0,8,w,5);
      g.fillStyle='#c7c8c1';g.fillRect(0,3,w,4);
      const shade=g.createLinearGradient(0,0,0,h);
      for(const [t,c] of [[0,'#312e2de6'],[.035,'#39352847'],[.16,'#433e330a'],[.38,'#fffdf106'],[.77,'#463a2e00'],[.955,'#332f293b'],[1,'#222523cf']])shade.addColorStop(t,c);
      g.fillStyle=shade;g.fillRect(0,0,w,h);
      // Three diffuse pools at the wall, independent of the player's torch.
      for(let i=0;i<3;i++){
        g.save();g.translate(i*256+128,100);g.scale(1,1.89);
        const lamp=g.createRadialGradient(0,0,18,0,0,149);
        lamp.addColorStop(0,'#fffce563');lamp.addColorStop(1,'#fffbe900');
        g.fillStyle=lamp;g.fillRect(-160,-160,320,320);g.restore();
      }
    },[3.6,2.82]);
    return {tex:key,gloss:.3};
  }
  const upperLining=cladding('upper',false),lowerLining=cladding('lower',true);
  function wallEdging(a,b,len,ops,y,h){
    const windows=ops.map(o=>[Math.max(0,o.at-o.w*.5),Math.min(len,o.at+o.w*.5)])
      .filter(([x,z])=>x<z).sort((a,b)=>a[0]-b[0]);
    const A=(t,k)=>a[k]+(b[k]-a[k])*t/len;
    const section=(s,e)=>{
      if(e-s<.014)return;
      const from=[A(s,0),A(s,1)],to=[A(e,0),A(e,1)];
      const strip=(level,d,t,mat)=>K.wall(...from,...to,y+level,y+level+t,{thick:d,solid:false,mat});
      strip(.008,.205,.123,0x484944);
      strip(.134,.209,.016,inox);
      strip(h-.201,.197,.033,0x5c605e);
      strip(h-.16,.244,.093,0xbdbfb8);
    };
    let u=0;
    for(const [start,end] of windows){section(u,start);u=Math.max(u,end);}
    section(u,len);
  }
  function lineWall(f,v,y,h,openings=[],mat='station-panels') {
    const e=f.edge(v);
    for(let i=0;i<e.length-1;i++) {
      const a=e[i],b=e[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const ops=[];
      for(const o of openings){
        const t=((o.x-a[0])*(b[0]-a[0])+(o.z-a[1])*(b[1]-a[1]))/(len*len);
        const dist=Math.hypot(a[0]+t*(b[0]-a[0])-o.x,a[1]+t*(b[1]-a[1])-o.z);
        if(t>=-.05&&t<=1.05&&dist<o.w)ops.push({at:t*len,w:o.w,y0:y,y1:y+(o.full?h:3.2)});
      }
      K.wall(...a,...b,y,y+h,{mat,thick:.18,openings:ops});
      if(mat===upperLining||mat===lowerLining)wallEdging(a,b,len,ops,y,h);
    }
  }
  function strip(f,s,v,y,w,len,mat){localBox(f,s,v,y,w,.018,len,mat);}
  // One illuminated surface per housing. The parallel diffusers, rolled
  // edges, socket clips and indirect spill share a single small light map.
  function diffuser(){
    const key='station-rail-luminaire';
    K.texture(key,96,512,(g,w,h)=>{
      const bed=g.createLinearGradient(0,0,w,0);
      for(const [t,c] of [[0,'#a8aaa6'],[.028,'#424845'],[.062,'#a9ada9'],[.25,'#fafbfa'],[.43,'#dbdfdf'],[.49,'#747f85'],[.53,'#b4bcc0'],[.75,'#fdfefa'],[.93,'#a3a8a9'],[.965,'#4b4b4a'],[1,'#d5d5d0']])bed.addColorStop(t,c);
      g.fillStyle=bed;g.fillRect(0,0,w,h);
      for(const x of [24,72]){
        g.fillStyle='#d4deda';g.fillRect(x-10,6,20,h-12);
        g.fillStyle='#ffffff';g.fillRect(x-8,6,16,h-12);
        for(const y of [4,249,257,503]){
          g.fillStyle='#616563';g.fillRect(x-10,y,20,6);
          g.fillStyle='#c4c5bd';g.fillRect(x-8,y,16,4);
        }
      }
      for(const y of [1,255,509]){
        g.fillStyle='#575853';g.fillRect(1,y,w-2,2);
      }
    },[1,1],{repeat:false});
    return K.material(key,new K.THREE.MeshBasicMaterial({map:K.T.custom(key).tex,toneMapped:false}));
  }
  const lampLens=diffuser();
  function light(f,s,v,y,length=2.4){
    const p=f.at(s,v);if(later(p.x,y,p.z,()=>light(f,s,v,y,length)))return;
    const P=(d,u)=>[p.x+p.ux*d-p.nx*u,y-.002,p.z+p.uz*d-p.nz*u];
    const half=length/2;
    localBox(f,s,v,y,.331,.08,length+.081,0x919697);
    K.quad(lampLens,[P(-half,-.151),P(-half,.151),P(half,.151),P(half,-.151)],[0,-1,0],
      [[0,0],[1,0],[1,1],[0,1]]);
  }
  function ceilingVent(f,s,v,y){
    const q=f.at(s,v);if(later(q.x,y,q.z,()=>ceilingVent(f,s,v,y)))return;
    const p=f.at(s,v);
    K.cyl({x:p.x,z:p.z,y:y+2.73,r:.38,h:.07,mat:0xd5d6d0,seg:20,solid:false});
    K.cyl({x:p.x,z:p.z,y:y+2.715,r:.29,h:.025,mat:0x777f7b,seg:20,solid:false});
    for(let q=-.2;q<=.2;q+=.08)localBox(f,s+q,v,y+2.708,.42,.012,.018,0xb8beb9);
  }
  function ceilingServices(f,width,y,h,holes=[]) {
    const p=f.at(f.length/2);if(later(p.x,y,p.z,()=>ceilingServices(f,width,y,h,holes)))return;
    for(let s=4;s<f.length-2;s+=7.2){
      if(insideVoid(f,s,0,holes,1))continue;
      localBox(f,s,0,y+h-.12,.6,.035,.6,0xa8aaa3);
      for(let i=0;i<9;i++)localBox(f,s-.24+i*.06,0,y+h-.143,.53,.02,.018,0x555d5d);
      const q=f.at(s+1.3,width*.18);
      K.cyl({x:q.x,z:q.z,y:y+h-.17,r:.075,h:.06,mat:0xf0eee7,seg:10,solid:false});
      localBox(f,s+2,width*.18,y+h-.19,.08,.06,.08,0xbfc3c0);
      if(Math.round(s/7.2)%3===0){
        localBox(f,s,width*.38,y+h-.25,.05,.16,.05,'metal');
        localBox(f,s,width*.38,y+h-.34,.13,.1,.25,0xf0eee9);
        localBox(f,s-.13,width*.38,y+h-.32,.075,.06,.025,0x263239);
      }
    }
  }
  // Metre positions are along this model's passenger route. The two faces
  // are separate itineraries, never a texture mirrored onto the other side.
  // Faces share one unlit atlas per hall, including the pictograms and arrows.
  function directions(f,y,id,boards){
    const key='station-directions-'+id;
    const faces=boards.flatMap(([,a,b])=>[a,b]);
    const pitch=80,W=1024,H=pitch*faces.length;
    K.texture(key,W,H,g=>{
      const text=(t,x,z,w,h,color)=>{
        g.font='700 '+h+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
        g.fillStyle=color;g.fillText(t,x,z,w);
      };
      const circle=(x,z,r,c)=>{
        g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fillStyle=c;g.fill();
      };
      const arrow=(x,d,c)=>{
        g.save();g.translate(x,0);g.rotate(d*Math.PI/2);
        g.strokeStyle=c;g.lineWidth=5.2;g.lineJoin='round';g.lineCap='square';
        g.beginPath();g.moveTo(0,20);g.lineTo(0,-19);g.moveTo(-17,-3);g.lineTo(0,-20);g.lineTo(17,-3);g.stroke();
        g.restore();
      };
      const coach=(x,c)=>{
        g.save();g.translate(x,0);g.fillStyle=c;g.fillRect(-17,-19,34,33);
        for(const i of [-1,1]){
          g.fillRect(i*12-3,13,6,7);circle(i*11,-18,6,c);
        }
        g.fillRect(-11,-24,22,5);g.fillStyle='#1048c8';g.fillRect(-14,-15,28,15);
        for(const i of [-1,1])circle(i*11,8,3,'#1048c8');
        g.restore();
      };
      g.textAlign='center';g.textBaseline='middle';
      for(const [r,sections] of faces.entries()){
        const scale=W/sections.reduce((n,[,t,,kind])=>n+Math.max(4,t.length)+({bus:3.7,exit:2.8}[kind]||2.6+(kind?.length||0)*1.4),0);
        g.save();g.translate(0,pitch*r+pitch/2);
        g.fillStyle='#24272a';g.fillRect(0,-pitch/2,W,pitch);
        for(const [turn,label,english,kind=''] of sections){
          const bus=kind==='bus',exit=kind==='exit',lines=bus||exit?'':kind;
          const w=scale*(Math.max(4,label.length)+(bus?3.7:exit?2.8:2.6+lines.length*1.4));
          const fg=exit?'#1c2123':'#fffcf0';
          if(exit||bus){
            g.fillStyle=exit?'#ffd13c':'#1048c8';g.fillRect(0,-35,w,70);
          }else{
            g.fillStyle='#5f6568';g.fillRect(0,-24,1.5,48);
          }
          arrow(turn===1?w-34:34,turn,fg);
          const start=turn===1?7:63;
          if(bus)coach(start+24,fg);
          for(let i=0;i<lines.length;i++){
            const x=start+25+i*52;
            circle(x,0,24,fg);circle(x,0,22,CSS[lines[i]]);
            text(lines[i],x,2,34,33,'#ffffff');
          }
          const tokens=bus?50:lines.length*52;
          const width=w-86-tokens,cx=start+tokens+7+width/2;
          text(label,cx,-8,width,33,fg);text(english,cx,18,width,15,fg);
          g.translate(w,0);
        }
        g.restore();
      }
    },[1,1],{repeat:false});
    K.material(key,new K.THREE.MeshBasicMaterial({map:K.T.custom(key).tex,toneMapped:false}));
    boards.forEach(([s,,,v=0,width=7.3],i)=>{
      const p=f.at(s,v),cy=y+2.39,height=Math.min(.515,Math.max(.316,width*.091));
      const casing=(x,h,w,t,d,m)=>box({x:p.x-p.nx*x,z:p.z-p.nz*x,y:h,w,h:t,d,rotY:p.rot,mat:m});
      casing(0,cy-height/2-.031,width+.064,height+.062,.134,0x242729);
      casing(0,cy-height/2-.021,width+.071,.012,.141,0x818583);
      for(const side of [-1,1]){
        const x=side*width*.361;
        casing(x,cy+height/2,.026,y+f.height-.09-cy-height/2,.031,0x393d41);
        casing(x,y+f.height-.112,.116,.034,.109,0x565856);
        const at=(u,h)=>[p.x+side*(p.ux*.069-p.nx*u),cy+h,p.z+side*(p.uz*.069-p.nz*u)];
        const row=2*i+(side>0?1:0),bottom=1-(row*pitch+74)/H,top=1-(row*pitch+6)/H;
        K.quad(key,[at(-width/2,-height/2),at(width/2,-height/2),at(width/2,height/2),at(-width/2,height/2)],
          [side*p.ux,0,side*p.uz],[[.001,bottom],[.999,bottom],[.999,top],[.001,top]]);
      }
    });
  }
  function wayfinding(f,s,y,width=7) {
    const p=f.at(s);if(later(p.x,y,p.z,()=>wayfinding(f,s,y,width)))return;
    const sections=[[-.38,.23,'← 고속버스터미널','#235da1','#ffffff'],[-.12,.28,'나가는 곳','#f4c82f','#242b2b'],[.17,.29,'③ ⑦ ⑨  타는 곳 ↑','#303538','#ffffff'],[.41,.18,'경부선 →','#235da1','#ffffff']];
    for(const [v,w,text,bg,fg] of sections){const q=f.at(s,v*width);sign(text,q.x,y+2.38,q.z,w*width,.43,p.rot,bg,fg);}
    for(const v of [-width*.4,width*.4])localBox(f,s,v,y+2.61,.025,.21,.025,'metal');
  }
  const insideVoid=(f,s,v,holes,pad=.6)=>{const p=f.at(s,v);return holes.some(r=>p.x>r[0]-pad&&p.x<r[2]+pad&&p.z>r[1]-pad&&p.z<r[3]+pad);};
  function hanging(f,s,y,label,width=6,height=2.85,line=0) {
    const q=f.at(s);if(later(q.x,y,q.z,()=>hanging(f,s,y,label,width,height,line)))return;
    const p=f.at(s),rot=p.rot,cy=height>=4?2.75:2.38;
    const exit=/출구|나가는/.test(label),bg=line===9?'#d8d2c4':'#2f3336',fg=line===9?'#3d3f8f':'#ffffff';
    for(const v of [-width*.38,width*.38])localBox(f,s,v,y+cy+.24,.03,Math.max(.06,height-cy-.24),.03,'metal');
    sign('',p.x,y+cy,p.z,width,.43,rot,bg,fg);
    const lines=exit?[]:[3,7,9].filter(n=>n===line||label.includes(String(n)));
    const iconW=lines.length*.43,exitW=exit?width*.29:0,textW=width-exitW-iconW-.16;
    const textAt=f.at(s,(exitW-iconW)/2);
    K.sign(label.replace(/나가는 곳\s*/g,''),{x:textAt.x,y:y+cy,z:textAt.z,w:textW,h:.39,rotY:rot,bg:null,fg,twoSided:true,offset:.08});
    lines.forEach((n,i)=>{const q=f.at(s,width/2-.24-i*.43);K.sign({3:'③',7:'⑦',9:'⑨'}[n],{x:q.x,y:y+cy,z:q.z,w:.34,h:.34,rotY:rot,bg:null,fg:CSS[n],twoSided:true,offset:.085});});
    if(exit){const q=f.at(s,-width/2+exitW/2);K.sign('나가는 곳',{x:q.x,y:y+cy,z:q.z,w:exitW,h:.43,rotY:rot,bg:'#f2c324',fg:'#252b2d',twoSided:true,offset:.08});}
  }
  function column(f,s,v,y,line,h=2.88,marble=false) {
    const p=f.at(s,v),r=line===3?.52:.39;
    if(line===7)localBox(f,s,v,y,1.5,h,.42,'station-panels',true);
    else K.cyl({x:p.x,z:p.z,y,r,h,mat:marble?'station-marble':{color:0xeeeee8,gloss:.3},seg:marble?8:24});
    if(line!==7){
    K.cyl({x:p.x,z:p.z,y,r:r+.015,h:.09,mat:0x343a3c,seg:16,solid:false});
    K.cyl({x:p.x,z:p.z,y:y+.09,r:r+.018,h:.09,mat:{tex:'metal',gloss:.7},seg:24,solid:false});
    }
    const finish=()=>{
    // Photos 10/11/17: cladding joints and a bent, broad route-colour sash.
    if(line!==7)for(let yy=.64;yy<h;yy+=.64)K.cyl({x:p.x,z:p.z,y:y+yy,r:r+.005,h:.009,mat:0x838982,seg:24,solid:false});
    if(!line)return;
    for(const facing of [p.rot,p.rot+Math.PI]){
      const rr=line===7?.225:r+.023,half=.58/(2*rr),bottom=.25,top=h;
      const bend=yy=>{const t=(yy-bottom)/(top-bottom);return (line===7?-1:1)*(.38-.82*Math.abs(t-.52));};
      const P=(yy,t)=>{
        if(line===7){const u=t*.31+bend(yy);return [p.x+Math.sin(facing)*rr+Math.cos(facing)*u,y+yy,p.z+Math.cos(facing)*rr-Math.sin(facing)*u];}
        const a=facing+bend(yy)+t*half;return [p.x+Math.sin(a)*rr,y+yy,p.z+Math.cos(a)*rr];
      };
      if(line===7){
        const nx=Math.sin(facing),nz=Math.cos(facing),Q=(u,yy,d=.218)=>[p.x+nx*d+Math.cos(facing)*u,y+yy,p.z+nz*d-Math.sin(facing)*u];
        K.quad({color:0xbfc2c0,gloss:.3},[Q(-.73,1.12),Q(.73,1.12),Q(.73,1.78),Q(-.73,1.78)],[nx,0,nz]);
        for(const yy of [.14,.72,1.1,1.8,2.4])beam(Q(-.74,yy),Q(.74,yy),.006,0x676c69,4);
      }
      for(let j=0;j<8;j++)for(let k=0;k<12;k++){
        const a=-1+k/6,b=-1+(k+1)/6,lo=bottom+(top-bottom)*j/8,hi=bottom+(top-bottom)*(j+1)/8;
        const tip=()=>hi;
        const normal=facing+bend((lo+hi)/2)+(a+b)/2*half;
        K.quad(C[line],[P(lo,a),P(lo,b),P(tip(b),b),P(tip(a),a)],[Math.sin(normal),0,Math.cos(normal)]);
      }
      const q={x:p.x+Math.sin(facing)*(rr+.019),z:p.z+Math.cos(facing)*(rr+.019),rotY:facing,bg:null,fg:'#ffffff',bold:false};
      if(line!==3)K.sign(line===7?'←':'→',{...q,y:y+2.36,w:.56,h:.35});
      K.sign({3:'③',7:'⑦',9:'⑨'}[line],{...q,y:y+1.77,w:.6,h:.64});
      const destinations={3:['대화','오금'],7:['장암','석남'],9:['개화','중앙보훈병원']}[line];
      K.sign(destinations[0],{...q,y:y+1.15,w:.43,h:.21});
      K.sign(destinations[1],{...q,y:y+.81,w:.43,h:.21});
      const tx=Math.cos(facing)*.22,tz=-Math.sin(facing)*.22;
      beam([q.x-tx,y+.98,q.z-tz],[q.x+tx,y+.98,q.z+tz],.006,0xffffff,4);
    }
    };
    if(!later(p.x,y,p.z,finish))finish();
  }
  function adPanel(f,s,v,y,{wide=false,led=false,theme=0,face=1,along=false,portrait=false}={}) {
    const queued=f.at(s,v);if(later(queued.x,y,queued.z,()=>adPanel(f,s,v,y,{wide,led,theme,face,along,portrait})))return;
    const p=f.at(s,v),rot=p.rot+(along?(face<0?Math.PI:0):face*Math.PI/2);
    const w=portrait?1.2:wide?3.46:.862,h=portrait?1.9:wide?1.869:2.015,base=wide?.471:.337;
    const nx=Math.sin(rot),nz=Math.cos(rot),ux=Math.cos(rot),uz=-Math.sin(rot);
    const component=(u,d,b,W,D,H,mat)=>box({x:p.x+ux*u+nx*d,y:y+b,z:p.z+uz*u+nz*d,w:W,h:H,d:D,rotY:rot,mat});
    component(0,0,base-.072,w+.136,.097,h+.157,led?0x202729:0x575b58);
    component(0,.054,base-.025,w+.067,.014,h+.062,0x14171b);
    const P=(u,b)=>[p.x+nx*.075+ux*u,y+base+b,p.z+nz*.075+uz*u];
    K.quad((wide?'station-ad-':'station-poster-')+Math.abs(theme%5),[P(-w/2,0),P(w/2,0),P(w/2,h),P(-w/2,h)],[nx,0,nz]);
    for(const side of [-1,1])component(side*(w/2+.051),.05,base-.05,.026,.04,h+.118,led?0x3d4141:inox);
    component(0,.066,base-.047,w-.04,.013,.012,paint(led?0x82b2aa:0xf4e9ce));
    component(0,.039,base+h+.055,w+.107,.058,.025,led?0x454845:inox);
  }
  function adPier(f,s,v,y,line) {
    const p=f.at(s,v);if(later(p.x,y,p.z,()=>adPier(f,s,v,y,line)))return;
    const body=(ds,dv,b,w,h,d,m,solid=false)=>localBox(f,s+ds,v+dv,y+b,w,h,d,m,solid);
    body(0,0,.016,1.076,.145,.551,0x33363b,true);
    body(0,0,.162,1.016,2.442,.282,0x22272c,true);
    for(const dir of [-1,1]){
      body(0,dir*.499,.183,.054,2.404,.323,0x374147);
      body(0,dir*.53,.203,.013,2.375,.174,inox);
      adPanel(f,s+dir*.138,v,y,{led:true,theme:Math.floor(s/9)+(dir<0?0:1),face:dir,along:true});
      for(let j=0;j<5;j++)body(dir*.153,0,2.46+.019*j,.693,.009,.012,0x0d1317);
    }
    body(0,0,2.604,1.028,.017,.332,inox);
    footfall(p.x,y,p.z,p.rot,1.814,1.14);
  }
  function tactile(f,s0,s1,v,y) {
    for(let s=s0;s<s1;s+=2.4)strip(f,s+Math.min(2.4,s1-s)/2,v,y+.024,.6,Math.min(2.4,s1-s),'station-guide');
  }
  // Rigid local facade axes. Positive u goes to a reader's right, positive
  // d out into the aisle. Do not let small details warp around a track bend.
  function fixtureFace(q,y,side=1){
    const rot=q.rot+side*Math.PI/2,sn=Math.sin(rot),cs=Math.cos(rot);
    const P=(u,d,h)=>[q.x+u*cs+sn*d,y+h,q.z-u*sn+cs*d];
    const b=(u,d,h,w,depth,t,mat,solid=false)=>{
      const [x,yy,z]=P(u,d,h);
      box({x,z,y:yy,w,d:depth,h:t,rotY:rot,mat,solid});
    };
    const plate=(u,d,h,w,t,str,bg='#ebf0ee',fg='#18416d',extra={})=>{
      const [x,yy,z]=P(u,d,h);
      K.sign(str,{x,y:yy,z,rotY:rot,w,h:t,bg,fg,offset:.005,pxPerM:218,...extra});
    };
    const face=(u,d,h,w,t,mat,uv)=>K.quad(mat,
      [P(u-w/2,d,h),P(u+w/2,d,h),P(u+w/2,d,h+t),P(u-w/2,d,h+t)],[sn,0,cs],uv);
    const rod=(u,d,h,u1,d1,h1,r,m,n=8)=>beam(P(u,d,h),P(u1,d1,h1),r,m,n);
    const drum=(u,d,h,r,t,mat,seg=10)=>{
      const [x,yy,z]=P(u,d,h);
      K.cyl({x,z,y:yy,r,h:t,mat,seg,solid:false});
    };
    return {P,b,plate,face,rod,drum,rot,sn,cs};
  }
  function vending(f,s,v,y) {
    const q=f.at(s,v);if(later(q.x,y,q.z,()=>vending(f,s,v,y)))return;
    const {b,face,plate,rot,drum}=fixtureFace(q,y,Math.sign(v));
    const dark=0x162934,ice=0xbcd4d4,teal=0x1f5867;
    localBox(f,s,v,y+.033,.723,1.846,1.184,dark,true);
    b(0,.372,.101,1.135,.037,1.739,teal);
    b(0,.377,.028,1.149,.053,.091,0x252727);
    for(const u of [-.56,.56])b(u,.388,.143,.022,.036,1.693,inox);
    b(0,.379,1.619,1.114,.037,.211,dark);
    plate(-.209,.406,1.719,.529,.148,'시원한 음료',null,'#f1faf7');
    plate(.299,.407,1.726,.274,.088,'카드 결제',null,'#85cdd5');
    b(-.121,.417,.624,.807,.062,.965,0xd7ebe8);
    const hues=[0xb65c4c,0x4f89ad,0xccab61,0x518575,0xa0462c,0xcbd8dc,0xd79e44];
    for(let j=0;j<4;j++){
      const base=.645+j*.228;
      b(-.121,.483,base,.803,.113,.053,0x202a31);
      for(let i=0;i<7;i++){
        const u=-.445+i*.108,k=(i+j*3)%7;
        drum(u,.491,base+.055,.038,.133,hues[k],10);
        drum(u,.491,base+.188,.038,.006,inox,10);
        if(j===3)drum(u,.491,base+.194,.022,.025,ice,8);
        b(u,.543,base+.008,.058,.012,.014,paint(0x79dbf2));
        b(u,.545,base+.028,.081,.009,.018,0xe8e6de);
        const row=j===1?6:j===2?7:5;
        const a=(k+.023)/8,c=(k+.977)/8,d=1-(row+.977)/8,e=1-(row+.023)/8;
        face(u,.53,base+.069,.048,.097,packPrint,[[a,d],[c,d],[c,e],[a,e]]);
      }
    }
    b(-.121,.503,1.559,.798,.112,.019,paint(0xe3fbff));
    for(const u of [-.532,.29])b(u,.517,.63,.021,.077,.962,inox);
    face(-.121,.552,.634,.797,.921,{tex:'glass',color:0x6087a8});
    b(.414,.43,.83,.189,.081,.719,0x253337);
    b(.414,.477,1.382,.157,.028,.122,0x344034);
    plate(.414,.497,1.442,.132,.07,'판매 중','#0f322c','#83fbc3',{pxPerM:441});
    for(const h of [.89,1.232]){
      b(.414,.483,h,.154,.044,.048,inox);
      b(.414,.507,h+.015,.122,.013,.013,0x101417);
    }
    b(.417,.486,1.005,.163,.043,.188,0x19619f);
    plate(.417,.514,1.097,.149,.083,'카드',null,'#fff',{pxPerM:375});
    b(-.12,.4,.222,.829,.073,.266,dark);
    b(-.12,.441,.238,.763,.014,.202,0x0f1418);
    b(-.12,.452,.286,.722,.021,.145,0x434c50);
    b(-.12,.473,.411,.749,.046,.011,inox);
    plate(-.119,.466,.355,.364,.081,'꺼내는 곳',null,'#c0c8c9');
    const p=f.at(s,v);footfall(p.x,y-.017,p.z,rot,1.93,1.18);
  }
  // Products seen at the back wall need a legible top, side and printed
  // front, but not the full close-up merchandise mesh. Use one original
  // package sheet for all three shops. One cell is 128 × 128 pixels.
  const packPrint='station-retail-labels';
  K.texture(packPrint,1024,1024,g=>{
    const catalog=[
      ['펜 세트','색연필','방안지','편지지','메모','스티커','연습장','카드'],
      ['파우치','필통','단추','밴드','키링','책갈피','가위','테이프'],
      ['클렌징','수분','토너','세럼','핸드','크림','로션','미스트'],
      ['진정','비누','보습','마스크','선크림','허브','에센스','팩'],
      ['쌀과자','감자칩','고소한 콩','땅콩','팝콘','사과칩','초콜릿','카라멜'],
      ['딸기','오렌지','유자','보리차','망고','포도','커피','우유'],
      ['다크','카라멜','코코아','아몬드','라떼','우유','헤이즐넛','바닐라'],
      ['금귤','청포도','탄산수','복숭아','딸기','레몬','사과','라임']
    ];
    const palette=['#b75c53','#6aa781','#679cbd','#e6995a','#ce7892','#d9bc52','#886ca5','#8aa7a3'];
    for(const [row,list] of catalog.entries())for(const [i,title] of list.entries()){
      g.save();g.translate(i*128,row*128);
      const hue=palette[(i+row)%8],paper=row<4?'#f8efda':hue,ink=row<4?hue:'#fff7dc';
      const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
      const oval=(color,x,y,rx,ry,angle=0)=>{
        g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill();
      };
      fill(paper,0,0,128,128);
      fill(ink,1,6,126,4);fill(ink,6,116,116,2);
      if(row<2){
        fill(ink,4,4,120,24);
        oval('#302823',64,16,10,4);
        for(let j=0;j<5;j++){
          const x=18+j*22,y=37+(j%2)*5;
          fill(palette[(i+j)%8],x,y,13,42);
          fill('#ffffff93',x+4,y+4,4,34);
        }
      }else if(row<4){
        for(let a=0;a<6;a++)oval(hue,64+17*Math.sin(a*1.047),45+17*Math.cos(a*1.047),8,14,-a*1.047);
        oval('#cd9f50',64,45,7,7);
      }else{
        oval(ink,64,51,44,29);
        if(row%2===0){
          for(let j=0;j<5;j++)oval(j%2?'#cf8041':'#eebc65',44+j*11,53+12*Math.sin(j*4),12,8,j*.9);
        }else{
          oval('#e5a346',62,53,22,20);oval('#688349',72,32,15,5,-.42);oval('#fff8c1',52,46,4,6,.65);
        }
      }
      g.textAlign='center';g.font='bold 23px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      g.fillStyle=row<4?'#344542':ink;g.fillText(title,64,107,99);
      const fold=g.createLinearGradient(0,0,128,0);
      for(const [t,val] of [[0,'#11101282'],[.09,'#ffffff39'],[.19,'#ffffff00'],[.83,'#25130700'],[1,'#21080960']])fold.addColorStop(t,val);
      fill(fold,0,0,128,128);g.restore();
    }
  },[1,1],{repeat:false});
  function retailBay(f,s,v,y,name){
    const q=f.at(s,v),{P,b,rot,face,plate}=fixtureFace(q,y);
    const text=(u,d,h,w,t,caption,fg,bg=null)=>plate(u,d,h,w,t,caption,bg,fg,{pxPerM:255});
    const type=name==='아트박스'?0:name==='네이처리퍼블릭'?1:2;
    const gift=type===0,care=type===1,mart=type===2,alternate=s>47;
    const accent=[0xa28667,0x607a4a,0x122e43][type];
    const rim=[0x473c36,0xb69b73,0x243341][type];
    const trim=0x373736,ivory=0xf1f0e6;
    const warm=paint(mart?0xdcefff:care?0xfffce7:0xffe5b2);
    const paper=gift?0xefdfc0:care?0xe6e2d8:0xcbd4d5;
    const base=mart?.104:.044;
    // Leave the middle open. Collision is registered before streaming detail.
    b(0,-1.247,0,4.412,.3,2.257,0x7c7671,true);
    const stands=mart?[[-1.558,1.142,.868],[1.505,1.298,.719]]:
      care?[[-1.39,1.384,.791],[1.359,1.523,.795]]:[[-1.49,1.238,.85],[1.389,1.47,.704]];
    for(const [u,w,h] of stands)b(u,.041,0,w,.559,h,rim,true);
    const specimens=(shape,points,size=1)=>{
      const positions=points.map(([u,d,h])=>P(u,d,h));
      const [x,,z]=positions[0];
      displayGoods(K,{name:'고속터미널역 · '+name+' · '+shape,shape,positions,
        angle:rot,ground:relief(x,z),floor:'B1',floorY:y,height:.235*size,scale:[size,size,size]});
    };
    const line=(n,u,d,h,gap)=>Array.from({length:n},(_,j)=>[u+gap*j,d,h]);
    const [left,right]=stands,lh=left[2]+.061,rh=right[2]+.061;
    if(gift){
      specimens(alternate?'toycar':'toy',line(alternate?3:5,-1.919,.17,lh,alternate?.374:.207),1.35);
      specimens('book',line(4,1.027,.136,rh,.248),1.12);
      specimens('pen',line(6,.823,.13,rh,.026));
    }else if(care){
      specimens('perfume',line(6,-1.916,.219,lh,.191),1.39);
      specimens('skincare',line(5,.99,.161,rh,.183),1.43);
      specimens('lipstick',line(6,1.017,.012,rh,.161),1.27);
    }else{
      specimens('juice',line(5,1.137,.165,rh,.187),1.08);
      specimens('chocolate',line(4,-1.852,.146,lh,.161));
    }
    const stock=()=>{
      // Each facade has its own section, illuminated reveal, and fittings.
      const lintel=gift?0xc7b8a3:care?0x37362e:0x11233a;
      b(0,.263,2.23,4.668,.447,.548,lintel);
      b(0,.24,2.195,4.659,.51,.048,rim);
      b(0,-.548,2.323,4.567,1.773,.118,paper);
      b(0,.287,2.765,4.71,.499,.093,0xbcbcb7);
      for(const side of [-1,1]){
        b(2.205*side,.18,0,.162,.543,2.246,gift?0xcebea8:rim);
        b(2.105*side,.309,.056,.035,.116,2.19,inox);
        b(2.181*side,.351,.005,.229,.237,.149,0x4b4e4f);
      }
      b(0,.285,.018,4.238,.235,.015,inox);
      b(0,.328,.029,4.195,.024,.012,trim);
      if(gift){
        for(let j=0;j<7;j++){
          b(0,.491,2.252+j*.074,4.641,.008,.004,0x8b817a);
          for(let a=-8;a<=8;a++)b(.267*a+(j%2)*.134,.494,2.253+j*.074,.005,.008,.069,0x8b817a);
        }
        for(const [j,ch] of [...'ARTBOX'].entries()){
          const u=-.886+j*.349;
          text(u+.015,.504,2.49,.319,.321,ch,'#43382d');
          text(u,.521,2.506,.303,.316,ch,'#ffdd7a');
        }
        for(const side of [-1,1]){
          b(2.196*side,.481,.334,.245,.076,1.623,0x46423c);
          face(2.196*side,.523,.341,.233,1.607,warm);
          text(2.196*side,.529,1.449,.188,.549,['문','구','점'],'#573332');
        }
      }else if(care){
        text(0,.496,2.5,3.574,.359,'NATURE REPUBLIC','#fffef5');
        for(let i=0;i<5;i++){
          const u=(i-2)*.843;
          const tag=alternate?['자연','보습','수분','진정','케어'][i]:['수분','선케어','보습','클렌징','피부'][i];
          b(u,.362,1.971,.459,.032,.294,0x4e7146);
          text(u,.383,2.121,.383,.204,tag,'#345036','#edf0d1');
          b(u,.311,2.248,.128,.102,.013,ivory);
        }
      }else{
        for(const side of [-1,1]){
          b(1.487*side,.49,2.365,1.666,.021,.245,paint(0x40e2e7));
          for(let j=0;j<3;j++)b(1.487*side,.51,2.377+j*.099,1.659,.009,.015,paint(0xa9f5fe));
        }
        text(-.242,.505,2.495,.527,.392,'GS','#fbfeff');
        text(.25,.506,2.495,.473,.392,'25','#3fe3e3');
      }
      for(const u of [-1.89,-1.23,-.612,0,.612,1.23,1.89])for(const d of [-.24,-.865]){
        const [x,yy,z]=P(u,d,2.278);
        K.cyl({x,y:yy,z,r:.084,h:.051,mat:rim,seg:10,solid:false});
        K.cyl({x,y:yy-.007,z,r:.062,h:.009,mat:warm,seg:10,solid:false});
      }
      for(const [u,w,h] of stands){
        b(u,.047,h,w+.037,.641,.061,care?0xf5ece0:gift?0xd6b48d:0x34373b);
        b(u,.322,base,w-.07,.031,h-base-.051,care?0xcfaf87:gift?0x534f4d:0x283848);
        b(u,.35,h-.032,w-.059,.018,.029,accent);
        b(u,.35,.05,w-.051,.03,.063,inox);
        for(let j=-1;j<=1;j++)b(u+j*w/4,.342,.105,.013,.019,h-.169,rim);
        if(care)for(let j=0;j<7;j++)b(u+(j-3)*.167,.055,h+.062,.143,.14,.118,0xede9e2);
        const category=gift?(u<0?alternate?'미니카':'인형':'노트 · 필기구'):care?(u<0?'향수':'기초화장품'):(u<0?'간식':'과일 음료');
        text(u,.362,h*.583,w*.736,.17,category,care?'#553f31':'#f6eed9');
      }
      const slots=mart?6:5,columns=mart?21:care?24:20;
      const pitch=4.15/columns,tiers=1.732/slots;
      // Inset lower cupboards and illuminated merchandising tracks.
      b(0,-1.076,.024,4.29,.136,.301,care?0xcda882:rim);
      for(let j=0;j<6;j++){
        const u=(j-2.5)*.704;
        b(u,-.915,.063,.684,.268,.264,care?0xceac7e:mart?rim:0x9d8b75);
        b(u,-.767,.257,.167,.025,.02,inox);
      }
      for(const u of [-2.112,-1.041,0,1.041,2.112])b(u,-.936,.303,.027,.316,1.873,inox);
      for(let j=0;j<=slots;j++){
        const t=.326+j*tiers;
        b(0,-.916,t,4.222,.431,.037,paper);
        b(0,-.699,t-.011,4.19,.026,.045,rim);
        b(0,-.757,t-.027,4.16,.048,.019,warm);
        for(let k=0;k<8;k++)b((k-3.5)*.51,-.681,t-.008,.154,.021,.037,0xffebbe);
        if(j===slots)continue;
        for(let i=0;i<columns;i++){
          const id=Math.floor(i/2)+j*11+(alternate?7:0),u=(i+.5-columns/2)*pitch;
          if((id*13+i*3)%41===7)continue;
          const h=tiers*(care?.492:gift?.704:.675)+.008*(id%5);
          const width=pitch*(care?.648:gift?.906:.838),d=-.79-(id%3)*.024;
          const r=type*2+(j%2)+(mart&&j>=4?2:0),c=(id+3*j)%8;
          const u0=(c+.023)/8,u1=(c+.977)/8,v0=1-(r+.978)/8,v1=1-(r+.023)/8;
          const art=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
          const base=t+.039;
          if(care&&id%3===1||mart&&r%2===1){
            const [x,yy,z]=P(u,d-.072,base),radius=width*.37;
            const col=care?[0xfff8e9,0xcfdbb9,0x89b79a]:[0xe2b35b,0xe6edeb,0x81beb4];
            K.cyl({x,y:yy,z,r:radius,h,mat:col[c%3],seg:8,solid:false});
            K.cyl({x,y:yy+h,z,r:radius*.76,h:.038,mat:care?ivory:accent,seg:8,solid:false});
            face(u,d-.07+radius,base+h*.12,radius*1.22,h*.695,packPrint,art);
          }else{
            b(u,d-.082,base,width,.146,h,care?paper:[0xc6ab7a,0x987359,0xd9c8ab][id%3]);
            face(u,d-.004,base,width,h,packPrint,art);
          }
        }
      }
      if(mart)for(const u of [-1.551,-.515,.515,1.551]){
        face(u,-.641,.327,.998,1.795,{tex:'glass',color:0x7199a2});
        for(const j of [-1,1])b(u+.509*j,-.625,.298,.031,.05,1.873,0x18242c);
        b(u+.414,-.581,.837,.031,.053,.623,inox);
      }
      if(gift){
        b(-1.46,-.08,lh,.892,.137,.193,0x8b7561);
        b(-1.46,-.08,lh+.193,.923,.179,.033,0xdfc29e);
        for(let i=0;i<4;i++){
          b(-1.785+.21*i,-.068,lh+.226,.177,.105,.18,[0xb27b74,0xe9c997,0x849f97,0xb8a4b0][i]);
          b(-1.785+.21*i,-.009,lh+.286,.125,.022,.045,0xf3eda6);
        }
      }
      if(mart){
        b(-1.537,-.13,lh,.35,.129,.1,0x46494a);
        b(-1.537,-.093,lh+.096,.432,.074,.279,0x20262c);
        text(-1.537,-.051,lh+.237,.391,.241,['교통카드','충전'],'#f3f6ed','#1e626e');
      }
      const [x,,z]=P(0,.23,0);
      footfall(x,y-.015,z,rot,4.7,1.29);
    };
    if(!later(q.x,y,q.z,stock))stock();
  }
  function storefront(f,s,v,y,name,kind,entry=false) {
    // Shallow display bays are inferred; names and the planted ENTER6 jamb
    // follow 02/03. Keep partition collision independent of the stock group.
    localBox(f,s,v+1.45,y,.12,2.9,4.7,0xe3dfd5,true);
    for(const ds of [-2.3,2.3])localBox(f,s+ds,v+.6,y,1.8,2.9,.12,0xbcbcb4,true);
    if(kind!=='plant')return retailBay(f,s,v,y,name);
    const stock=()=>{
    localBox(f,s,v-.3,y+2.24,.18,.5,4.65,kind==='plant'?0x35563a:0xe8e5dc);
    localSign(f,s,v-.42,y+2.48,name,4.3,.36,true,kind==='plant'?'#36563a':'#e9e8df');
    localBox(f,s+(entry?-1.6:0),v+.1,y,.6,.85,entry?.8:3.6,kind==='plant'?'wood':0xdfdbcb,true);
    const pal=[0xd6ba9f,0xc7cf9e,0xe5bec8,0x739b8a,0xe9dfbb];
    for(let r=0;r<3;r++){
      localBox(f,s,v+1.25,y+.45+r*.47,.35,.055,4.2,0xb3ac98);
      for(let c=0;c<17;c++){
        localBox(f,s+(c-8)*.23,v+1.18,y+.51+r*.47,.13,.2+(c%3)*.035,.14,pal[(c+r)%pal.length]);
        localBox(f,s+(c-8)*.23,v+1.1,y+.57+r*.47,.01,.065,.09,0xf3ede2);
        localBox(f,s+(c-8)*.23,v+1.18,y+.71+r*.47+(c%3)*.035,.09,.035,.1,0xe7d9bb);
      }
    }
    if(kind==='plant'){
      for(const ds of [-2.12,2.12]){
        localBox(f,s+ds,v-.4,y,.28,2.7,.36,0x36553b);
        for(let r=0;r<13;r++)localBox(f,s+ds+(r%3-1)*.09,v-.59,y+.1+r*.2,.12,.14,.18,[0x647b46,0x41623d,0x7b8851][r%3]);
      }
      localBox(f,s,v+.36,y+1.62,.035,.035,3.6,'metal');
      for(let c=0;c<11;c++)localBox(f,s+(c-5)*.3,v+.36,y+.98,.08,.57,.26,[0xd3c0a6,0x7b6d67,0x395257,0xa7917e][c%4]);
      // Foreground plant wall: dense leaves, hanging fern fronds and a small
      // cream-on-brown directory instead of a generic green shop fascia.
      localBox(f,s-1.45,v-.36,y,.2,2.75,1.55,0x28452b);
      const rnd=K.rand(207),green=[0x29452b,0x405f31,0x637b3e,0x7d8d50];
      for(let i=0;i<370;i++){
        const ss=s-2.15+rnd()*1.43,yy=y+.08+rnd()*2.64,vv=v-.5-rnd()*.12;
        const a=f.at(ss-.065,vv),b=f.at(ss+.065,vv),c=f.at(ss,vv-.04);
        K.quad(green[i%4],[[a.x,yy,a.z],[c.x,yy-.1,c.z],[b.x,yy,b.z],[c.x,yy+.1,c.z]],[-f.at(s).nx,0,-f.at(s).nz]);
      }
      for(let i=0;i<14;i++)for(let j=0;j<9;j++){
        const ss=s-2.1+i*.11+Math.sin(j*.3)*.12,yy=y+2.75-j*.075;
        localBox(f,ss,v-.6-j*.026,yy,.025,.035,.12,green[(i+j)%4]);
      }
      localSign(f,s-1.45,v-.72,y+1.81,['ENTER6','↑','FASHION THEATER'],1.02,.76,true,'#413d2b','#eee5c9');
      for(let i=0;i<6;i++){
        localBox(f,s+.2+i*.28,v-.18,y+.88,.18,.28,.22,[0xc4a385,0x924b41,0x3c4840][i%3]);
        const a=f.at(s+.2+i*.28-.07,v-.2),b=f.at(s+.2+i*.28+.07,v-.2);
        beam([a.x,y+1.16,a.z],[b.x,y+1.22,b.z],.015,0xd3ba8a,4);
      }
    }
    };
    const p=f.at(s,v);if(!later(p.x,y,p.z,stock))stock();
  }
  function beam(a,b,r,mat=0x9ba7ad,seg=8) {
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),u=[dx/l,dy/l,dz/l];
    let v=Math.abs(u[1])<.95?[u[2],0,-u[0]]:[1,0,0];const vl=Math.hypot(...v);v=v.map(n=>n/vl);
    const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const p=(q,t)=>q.map((c,j)=>c+r*(v[j]*Math.cos(t)+w[j]*Math.sin(t)));
    for(let i=0;i<seg;i++){const t=i/seg*Math.PI*2,tt=(i+1)/seg*Math.PI*2,n=v.map((c,j)=>c*Math.cos((t+tt)/2)+w[j]*Math.sin((t+tt)/2));K.quad(mat,[p(a,t),p(b,t),p(b,tt),p(a,tt)],n);}
  }
  function steelEscalator(ax,az,bx,bz,ya,yb,w,hazard=false,glazed=false) {
    const len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len,nx=-uz,nz=ux;
    for(const side of [-1,1]){
      const v=side*(w/2+.073),P=(t,h)=>[ax+(bx-ax)*t+nx*v,ya+(yb-ya)*t+h,az+(bz-az)*t+nz*v];
      const panel=[P(0,.06),P(1,.06),P(1,glazed?.32:.93),P(0,glazed?.32:.93)];
      for(const face of [-1,1])K.quad({tex:'station-brushed',gloss:.5},panel,[nx*side*face,0,nz*side*face],[[0,1],[len,1],[len,0],[0,0]]);
      if(glazed)K.quad('glass',[P(0,.32),P(1,.32),P(1,.94),P(0,.94)],[nx*side,0,nz*side]);
      beam(P(0,1.01),P(1,1.01),.045,0x202526,8);
      if(hazard)for(let i=0;i<Math.ceil(len/.28);i++){
        const t=i*.28/len,u=Math.min(1,(i+1)*.28/len);
        for(const face of [-1,1])K.quad(i%2?0x262a2a:0xe0c146,[P(t,.87),P(u,.87),P(u,.93),P(t,.93)],[nx*side*face,0,nz*side*face]);
      }
    }
  }
  function bench(f,s,v,y) {
    const q=f.at(s,v);if(later(q.x,y,q.z,()=>bench(f,s,v,y)))return;
    box({x:q.x,z:q.z,y:y+.42,w:.65,h:.11,d:3.5,rotY:q.rot,mat:'metal',solid:true,
      skip:['n','s','w','e','top','bottom']});
    // The backrest belongs on the wall side of each concourse.
    const seatYaw=Math.atan2(-q.uz,q.ux)+(v<0 ? Math.PI : 0);
    mountFixture(K,stationSeats,'StationSeat',[q.x,y,q.z],seatYaw);
  }
  function facilities(f,s,v,y) {
    const p=f.at(s,v);if(later(p.x,y,p.z,()=>facilities(f,s,v,y)))return;
    // Stainless enclosure, recessed call station and the separate bottle.
    // The housings face the platform on both sides of the tracks.
    const side=Math.sign(v),{P,b,plate,rod,drum,rot}=fixtureFace(p,y,side);
    const red=0xb52321,redDark=0x731c1b,ink=0x252b2f;
    const white='#fff9e9';
    const u=-side*.752;
    localBox(f,s,v,y,.397,1.979,.564,satin,true);
    b(0,0,.012,.59,.426,.073,ink);
    b(0,.196,.614,.482,.023,1.164,redDark);
    for(const dx of [-.258,.258])b(dx,.2,.054,.032,.037,1.917,inox);
    b(0,.194,1.792,.5,.034,.157,0xe6e4d0);
    plate(0,.218,1.87,.361,.132,'ⓘ   안내',null,'#27323b');
    for(const h of [.627,1.337]){
      b(0,.213,h,.462,.022,.431,red);
      for(const dy of [.019,.417])b(0,.227,h+dy,.452,.012,.007,inox);
      plate(0,.228,h+.331,.343,.102,h>1?'비상 전화':'도움 요청',null,white,{pxPerM:352});
      for(const du of [-.045,.045]){
        rod(du,.224,h+.13,du,.248,h+.13,.028,ink,8);
        b(du,.249,h+.112,.036,.012,.037,paint(du<0?0xff942e:0x73f047));
      }
      for(let j=0;j<3;j++)b(0,.23,h+.202+j*.013,.147,.012,.005,redDark);
    }
    b(0,.213,1.071,.462,.031,.246,red);
    plate(0,.236,1.21,.19,.148,'☎',null,white,{pxPerM:384});
    b(-.167,.24,1.156,.024,.043,.109,inox);
    b(0,.197,.102,.465,.022,.459,0xb9bdb8);
    b(-.179,.221,.272,.022,.04,.115,ink);
    plate(.022,.216,.339,.262,.159,'소화기',null,'#a32421');
    // Mount above eye level so the marker is visible along the platform.
    rod(0,0,1.975,0,0,2.233,.023,inox);
    b(0,.078,2.108,.108,.353,.329,inox);
    plate(0,.078,2.272,.321,.299,['☎','SOS'],'#b32525','#ffffff',
      {rotY:rot+Math.PI/2,twoSided:true,offset:.058,pxPerM:243});
    b(u,-.128,.005,.362,.141,1.274,inox,true);
    plate(u,-.052,1.11,.249,.232,['소화기','↓'],'#f7f4dc','#a71b19');
    b(u,.086,.009,.35,.35,.047,redDark,true);
    drum(u,.119,.052,.128,.051,ink,12);
    drum(u,.119,.092,.115,.433,red,12);
    for(const [j,r] of [.109,.098,.079,.048,.025].entries())drum(u,.119,.525+.023*j,r,.024,red,12);
    drum(u,.119,.634,.033,.065,ink);
    plate(u,.237,.326,.16,.2,['분말','소화기'],'#f1ece1','#b62822',{pxPerM:320});
    rod(u-.074,.123,.694,u+.086,.123,.694,.015,ink);
    rod(u+.08,.123,.74,u-.021,.123,.705,.013,red);
    const curve=[[0,.68],[.094,.677],[.144,.628],[.165,.572],[.165,.206]];
    for(let i=1;i<curve.length;i++){
      const [a,b0]=curve[i-1],[c,d]=curve[i];
      rod(u+a,.116,b0,u+c,.116,d,i===4?.016:.012,ink,6);
    }
    const [x,,z]=P(u*.5,0,0);
    footfall(x,y-.01,z,rot,1.965,.952);
  }
  const {bank,foldedShell,inox,satin,fareKiosks}=fareHardware(K);
  // Satin stainless steel. A small blurred cylinder map represents the tiled
  // hall, shopfront light and ceiling battens. It follows the view vector
  // but does not need reflection cameras or a scene capture at either level.
  function pierCover(){
    const id='station-pier-satin',environment=id+'-hall';
    K.texture(environment,512,256,(g,w,h)=>{
      const gradient=g.createLinearGradient(0,0,0,h);
      for(const [s,c] of [[0,'#f7f3de'],[.29,'#dbdfda'],[.417,'#888d91'],[.53,'#737b80'],[.644,'#adaea6'],[1,'#bbb2a3']])gradient.addColorStop(s,c);
      g.fillStyle=gradient;g.fillRect(0,0,w,h);
      const glow=(x,y,a,b,rgb,alpha)=>{
        g.save();g.translate(x,y);g.scale(a,b);
        const gradient=g.createRadialGradient(0,0,0,0,0,1);
        gradient.addColorStop(0,'rgba('+rgb+','+alpha+')');gradient.addColorStop(1,'rgba('+rgb+',0)');
        g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();
      };
      for(let j=-1;j<5;j++){
        const x=j*128;
        glow(x+8,132,34,92,'36,42,47',.71);
        glow(x+27,126,12,65,'24,31,37',.7);
        glow(x+43,122,10,83,'244,246,240',.72);
        glow(x+72,128,49,47,j%2?'246,225,198':'219,238,255',.72);
        glow(x+90,126,15,53,'39,44,42',.68);
        for(let i=0;i<6;i++){
          const xc=x+23+i*15;
          glow(xc,83-i*4,13,33,'255,255,250',.81);
          glow(xc,183+i*3,11,42,'254,240,219',.39);
        }
      }
    });
    K.texture(id,128,256,(g,w,h)=>{
      const r=K.rand(831);
      g.fillStyle='#edece7';g.fillRect(0,0,w,h);
      for(let i=0;i<800;i++){
        g.fillStyle=r()>.5?'#62646616':'#ffffff3d';
        g.fillRect(0,Math.floor(h*r()),w,1);
      }
    });
    const steel=new K.THREE.MeshLambertMaterial({map:K.T.custom(id).tex});
    steel.customProgramCacheKey=()=>id;
    steel.onBeforeCompile=shader=>{
      shader.uniforms.pierRoom={value:K.T.custom(environment).tex};
      shader.fragmentShader='uniform sampler2D pierRoom;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eyeDir=normalize(vViewPosition);
        vec3 returnDir=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
        float rim=1.0-abs(dot(eyeDir,normal));
        vec2 reflectedUV=vec2(.5+atan(returnDir.z,returnDir.x)*.15915494,.5+.485*returnDir.y);
        vec3 sheen=texture2D(pierRoom,reflectedUV).rgb;
        outgoingLight=outgoingLight*.226+sheen*diffuseColor.rgb*(1.05+.62*rim*rim);
        #include <opaque_fragment>
      `);
    };
    return K.material(id,steel);
  }
  const pierMetal=pierCover();
  function stainlessPier(p,y,r,height,seg){
    const drum=(h,w,d,m,solid=false)=>K.cyl({
      x:p.x,z:p.z,y:y+h,r:w,h:d,mat:m,solid,seg,caps:false
    });
    drum(0,r,height,{tex:pierMetal,scale:[1,.54]},true);
    drum(.002,r+.017,.092,0x444b4c);
    drum(.097,r+.012,.099,inox);
    drum(.197,r+.016,.008,0x494c4a);
    drum(height-.143,r+.012,.012,0x5b5c59);
    drum(height-.119,r+.023,.113,inox);
    // Four thin vertical joints, placed on the actual facet boundaries.
    for(let i=0;i<seg;i+=seg>12?seg/4:1){
      const t=Math.PI*2*i/seg,x=p.x+r*Math.cos(t),z=p.z+r*Math.sin(t);
      box({x,z,y:y+.2,rotY:-t,w:.008,h:height-.338,d:.008,mat:0x565957});
    }
  }
  function gates(f,s,y,n=7,line=7,steel=false,label='타는 곳') {
    const q=f.at(s);if(later(q.x,y,q.z,()=>gates(f,s,y,n,line,steel,label)))return;
    bank(f,s,y,n,line,steel);
    if(label)hanging(f,s,y,label,Math.min(9,n*1.25),f.height||2.85,line);
  }
  function ticketBank(f,s,v,y) {
    const q=f.at(s,v);if(later(q.x,y,q.z,()=>ticketBank(f,s,v,y)))return;
    const centre=f.at(s+2,v);
    fareKiosks(centre.x,centre.z,y,centre.rot+Math.PI/2);
  }
  function room(f,s,v,y,label) {
    // Use one rigid shopfront frame, even when the hall bends behind a corner.
    const {P,b,plate,rod,rot,sn,cs}=fixtureFace(f.at(s,v),y);
    const wc=label.includes('화장실'),trim=0x384145,ivory=0xe5e2d6,blue=0x1e4572;
    const rear=y===B1?-1.13:-1.42;
    b(0,rear,0,7,.114,2.8,'station-panels',true);
    for(const u of [-3.447,3.447]){
      b(u,(1.54+rear)/2,0,.106,1.54-rear,2.8,'station-panels',true);
      b(u,1.55,0,.135,.101,2.78,inox);
    }
    b(0,1.4,2.18,7,.343,.612,trim);
    b(0,1.58,2.275,6.94,.057,.414,wc?0xc6b6a1:0x92bbb3);
    b(0,1.627,2.715,7.04,.145,.077,inox);
    b(0,1.676,2.697,6.97,.094,.021,paint(0xfcfaed));
    for(const u of wc?[-3.19,-1.288,1.288,3.19]:[-3.324,-1.018,-.489,2.577,3.401])
      b(u,1.611,2.274,.033,.046,.432,inox);

    // Only model the public vestibules. The return walls screen the inner
    // facilities from the corridor on both sides of the family room.
    if(wc){
      for(const side of [-1,1]){
        b(1.4*side,.33,0,.18,2.36,2.25,'station-ceramic',true);
        b(3.205*side,.77,0,.396,1.56,2.23,'station-ceramic',true);
        b(2.42*side,-.6,0,1.97,.129,2.3,'station-panels',true);
        b(2.43*side,-.521,.01,1.87,.031,.125,trim);
        b(2.25*side,.5,2.131,1.65,2,.04,ivory);
        b(2.25*side,.56,2.117,1.08,.18,.021,paint(0xfff8e6));
        b(2.28*side,.82,.004,1.58,1.4,.024,0x777375);
        b(2.28*side,1.55,.012,1.64,.088,.017,inox);
        const col=side<0?'#8c3b54':'#26547f';
        plate(2.24*side,1.62,2.484,1.85,.405,side<0?'여자   Women':'남자   Men',col,'#ffffff');
        b(2.28*side,-.498,1,1.84,.021,.08,side<0?0xc89099:0x82a7b9);
        plate(2.26*side,-.48,1.476,.65,.43,'화장실',null,col);
        rod(1.539*side,.104,.82,1.539*side,1.35,.82,.022,inox);
        for(const d of [.104,1.35])rod(1.539*side,d,.82,1.479*side,d,.82,.021,inox);
      }
      b(0,1.313,0,2.74,.33,2.208,'station-panels',true);
      b(0,1.5,0,1.424,.085,2.208,trim);
      b(0,1.551,.042,1.289,.035,2.052,0xb99576);
      for(const u of [-.613,.613])b(u,1.578,.053,.043,.025,2.035,inox);
      rod(.473,1.617,.758,.473,1.617,1.294,.019,inox);
      for(const h of [.8,1.25])rod(.473,1.617,h,.473,1.56,h,.018,inox);
      plate(0,1.625,2.48,2.31,.405,['수유실','Nursing Room']);
      plate(-.02,1.577,1.552,.69,.33,'수유실','#f8f1e6','#665148');
      b(.94,1.521,1,.17,.082,.245,trim);
      plate(.94,1.565,1.116,.145,.166,'호출','#397365','#ffffff');
      return;
    }
    // Information counter with wheelchair-height section beside the sliding
    // frosted doors. Glazing is a single pane with a gap above the sill.
    const clear=(u,d,h,w,t,finish='glass')=>K.quad(finish,
      [P(u-w/2,d,h),P(u+w/2,d,h),P(u+w/2,d,h+t),P(u-w/2,d,h+t)],[sn,0,cs]);
    const mint=0xb5d2c8;
    b(1.206,1.216,0,4.42,.477,.677,0x587374,true);
    b(1.206,1.423,.04,4.365,.093,.58,mint);
    b(1.206,1.477,.02,4.4,.044,.103,trim);
    for(const u of [-3.39,-2.18,-1,.32,1.85,3.37])b(u,1.497,0,.066,.099,2.226,inox);
    b(-2.176,1.475,0,2.36,.061,2.172,0xafcfc7,true);
    for(const side of [-1,1]){
      const u=-2.193+side*.58;
      b(u,1.525,.07,1.12,.043,2.026,0xaac9c3);
      for(const h of [.29,.315,.76,1.58,1.606,1.63,1.937])b(u,1.55,h,1.127,.009,.012,ivory);
      b(u,1.551,.045,1.133,.018,.122,inox);
      plate(u,1.561,1.284,.7,.125,'서울교통공사',null,'#f8fffe');
      const a=-2.18+side*.132;
      rod(a,1.635,.724,a,1.635,1.411,.018,inox);
      for(const h of [.75,1.385])rod(a,1.631,h,a,1.563,h,.018,inox);
    }
    plate(-2.179,1.628,2.477,2.214,.419,['고객안전실','Information']);
    plate(1.038,1.628,2.477,2.99,.419,label,'#eaf1ef','#193e57');
    const lightBox=[-3.204,1.966,2.444];
    b(...lightBox,.108,.742,.683,trim);
    plate(...lightBox,.693,.63,['ⓘ','고객안전실','Information'],'#f3f6f6','#154582',
      {rotY:rot+Math.PI/2,twoSided:true,offset:.055});
    const littleFrame={at:(d,u=0)=>{const [x,,z]=P(-u,d,0);return {x,z,rot};}};
    for(const [u,w,sill] of [[-.34,1.242,.738],[1.088,1.432,.92],[2.607,1.437,.92]]){
      if(sill>.8)b(u,1.26,.644,w,.395,sill-.64,mint);
      foldedShell(littleFrame,1.297,-u,y+sill-.06,w+.034,.061,.778,.063,0x455050);
      b(u,1.448,sill+.088,w,.061,.031,inox);
      clear(u,1.439,sill+.112,w,2.17-sill-.112);
      clear(u,1.447,1.931,w,.091,{tex:'glass',color:0xc8dce7});
      b(u,1.47,1.959,w,.021,.015,ivory);
      b(u,1.445,2.121,w,.11,.073,trim);
    }
    // The right bay has a notice rack. Keep the main sightline to the
    // attendant and the lower window clear for a seated visitor.
    b(2.692,1.456,1.074,1.127,.031,.847,0x556b76);
    b(2.692,1.479,1.094,1.083,.017,.808,0xeeeeea);
    plate(2.692,1.491,1.82,1.071,.132,'지하철 이용 안내','#183f63','#ffffff');
    for(let i=0;i<3;i++){
      const u=2.346+.346*i;
      clear(u,1.498,1.121,.316,.599,'station-poster-'+[0,3,4][i]);
    }
    for(const [u,h] of [[.175,.738],[1.661,.92]]){
      b(u,1.574,h,.16,.17,.018,trim);
      rod(u,1.561,h+.015,u,1.557,h+.193,.009,trim);
      rod(u,1.557,h+.193,u,1.637,h+.262,.009,trim);
      rod(u,1.628,h+.253,u,1.669,h+.297,.022,trim);
      b(u,1.618,h+.018,.047,.023,.005,paint(0x54d99b));
      b(u-.568,1.349,h,.346,.333,.019,inox);
      b(u-.568,1.347,h+.019,.301,.289,.005,0x394a4e);
    }
    b(-.684,1.472,1.245,.445,.032,.239,blue);
    plate(-.684,1.491,1.364,.436,.228,['도움벨','Help'],'#145c92','#ffffff');
    b(-.685,1.506,.759,.162,.178,.046,ivory);
    const [bx,,bz]=P(-.685,1.521,.805);
    K.cyl({x:bx,z:bz,y:y+.805,r:.042,h:.018,seg:12,mat:0xe25634,solid:false});
    b(.732,1.496,1.87,.672,.023,.148,blue);
    plate(.732,1.513,1.945,.67,.143,'승차권 · 유실물','#2a5d8b','#ffffff');
    // Equipment and attendant stay behind the customer-facing counter.
    b(1.217,.766,.704,4.325,.652,.056,0xb8946d);
    for(const u of [-.8,1.78,3.202])b(u,.781,.058,.062,.575,.65,inox);
    b(1.24,rear+.24,.018,4.18,.353,.821,0xb6b9b3);
    b(1.24,rear+.24,.839,4.237,.397,.043,trim);
    for(let i=0;i<7;i++){
      const u=-.52+i*.58;
      b(u,rear+.424,.089,.557,.025,.687,ivory);
      b(u,rear+.446,.61,.17,.046,.028,trim);
    }
    for(let i=0;i<12;i++)b(2.211+i*.069,rear+.239,.89,.058,.252,.32,[blue,0xf0e7d1,0x4f6a62][i%3]);
    for(const u of [-.447,2.498]){
      b(u,.756,.766,.309,.185,.02,trim);
      b(u,.744,.78,.053,.065,.317,inox);
      b(u,.755,.907,.551,.083,.345,trim);
      b(u,.809,.967,.275,.062,.177,0x262b2d);
      for(let j=-4;j<=4;j++)b(u+j*.026,.846,1.095,.013,.014,.048,0x111719);
      b(u,.518,.76,.414,.139,.022,0x323c44);
      b(u+.029,.51,.784,.322,.097,.004,0x566168);
    }
    const [ax,,az]=P(.955,.106,0);
    person(ax,y+.015,az,{rotY:rot-.14,shirt:0x283e54,pants:0x333c4e,outfit:'shirt',h:1.694});
    b(.961,rear+.092,1.122,1.92,.043,.939,inox);
    b(.961,rear+.123,1.148,1.849,.025,.878,0x496367);
    for(let i=0;i<5;i++){
      const u=.28+i*.337;
      b(u,rear+.147,1.35,.273,.023,.428,i%2?ivory:0xe8e1c9);
      b(u,rear+.161,1.72,.244,.005,.021,i%2?blue:0xa55b42);
      for(let j=0;j<6;j++)b(u,rear+.161,1.39+j*.048,.216,.004,.008,0xb4ada3);
    }
    plate(.945,rear+.175,1.91,1.31,.15,'고속터미널역',null,'#eff1e9');
    for(const u of [-1.378,1.835]){
      b(u,.068,2.594,2.417,.54,.091,trim);
      b(u,.068,2.57,2.381,.501,.028,paint(0xfcfff8));
    }
  }
  function hallFinish(f,width,y,h,deck,lamps){
    const bases=[];
    const shade=(s,v,r=1.8,depth=r)=>bases.push({p:f.at(s,v),r,depth});
    if(deck===1){
      for(const s of b1Piers)shade(s,-5.7);
      for(let grid=15;grid<f.length-5;grid+=18)shade(retailPiers.get(grid)??grid,5.7);
      for(const s of b1ShopStations){
        shade(s,6.86,3.1,.82);
        lamps.push({p:f.at(s,6.35),length:3.95});
      }
      for(const s of [84,101,119])shade(s,-5.6,2.15,1.5);
      for(const s of [28,35.2,42.4,49.6])for(const v of [-3.2,3.2]){
        if(insideVoid(f,s,v,b1RoofHoles,1.5))continue;
        for(const dv of [-.92,.92])lamps.push({p:f.at(s,v+dv),length:2.43});
      }
      shade(62,4.28,4.8,1.13);
      shade(31.15,5.5,3,1.2);
    }else if(deck===2){
      for(const [x,z] of atrium7.piers)bases.push({p:{x,z,ux:1,uz:0},r:2.28});
      for(const [x,z] of [...atrium7.lights,...atrium7.lowerLights])lamps.push({p:{x,z,ux:0,uz:1},length:2.12});
      for(const [s,v] of steelPiers)shade(s,v);
      for(const s of [25.38,30.49,36.65]){
        shade(s,8.86,3.69,.835);
        lamps.push({p:f.at(s,8.4),length:4.62});
      }
      for(const s of [91,107])for(const v of [-8.2,8.2])shade(s,v);
      for(const s of [103,148])shade(s,10.96,4.6,1.35);
      shade(121,13.88,3.3,1.04);
    }else{
      for(let s=26;s<58;s+=12.5)for(const v of [-11.6,11.6])shade(s,v);
    }
    for(let s=0;s<=f.length;s+=2.6)for(const dir of [-1,1])shade(s,dir*width*.5,3,.97);
    return deckStone(f,deck,width*.5,y,lamps,bases,h-.17);
  }
  function hall(points,width,y,opts={}) {
    const f=frame(points,opts.exactStart),poly=f.poly(-width/2,width/2),holes=opts.holes||[];
    const h=opts.h||2.9,roofHoles=opts.roofHoles||[],lamps=[];
    if(!opts.crossLights)for(let s=2;s<f.length-1;s+=3.6){
      // The upper retail stretch uses paired round downlights instead.
      if(opts.deck===1&&s>26&&s<54)continue;
      const lanes=opts.deck===2||opts.deck===4?[-.405,-.231,0,.231,.405]:[-.26,.26];
      for(const lane of lanes){
        const v=width*lane;
        if(insideVoid(f,s,v,roofHoles,1.3))continue;
        const p=f.at(s,v);
        lamps.push({p,length:2.4});
        light(f,s,v,y+h-.15,2.4);
      }
    }
    const floorMat=opts.deck?hallFinish(f,width,y,h,opts.deck,lamps):opts.mat||'station-marble';
    f.floorMat=floorMat;
    f.height=h;
    if(opts.floorCuts)K.slab(poly,y,{mat:floorMat,holes:opts.floorCuts});
    else cutSlab(poly,y,holes,{mat:floorMat});
    // A thin finish at shared floor joints avoids coplanar neighbour tiles;
    // the registered walking surface stays exactly on the shared level.
    if(opts.jointFinish)K.hpoly(floorMat,poly,y+.02,true,holes.map(r=>rect(...r)));
    if(!opts.noRoof)cutSlab(poly,y+h,roofHoles,{mat:'concrete',under:'station-grid',thick:.08,walk:false});
    lineWall(f,-width/2,y,h,opts.openings||[],opts.wallMat);lineWall(f,width/2,y,h,opts.openings||[],opts.wallMat);
    ceilingServices(f,width,y,h,roofHoles);
    for(let s=2;s<f.length-1;s+=3.6){
      if(opts.tactile!==false&&!insideVoid(f,s,0,holes,1.5))strip(f,s,0,y+.012,.6,Math.min(3.6,f.length-s+1),'station-guide');
    }
    if(opts.crossLights)for(let s=2;s<f.length-1;s+=2.4)for(const v of [-2.4,0,2.4]){
      const a=f.at(s,v-.6),b=f.at(s,v+.6),cross=frame([[a.x,a.z],[b.x,b.z]]);
      light(cross,.6,0,y+h-.15,1.2);
    }
    const gatePoints=[...[...(opts.gateStations||[]),...(opts.signStations||[])].map(s=>f.at(s)),...(opts.gatePoints||[])];
    if(!opts.waymarks)for(let s=9;s<f.length-3;s+=22){
      const p=f.at(s);
      if(!insideVoid(f,s,0,roofHoles,2)&&gatePoints.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=8))hanging(f,s,y,opts.label||'3·7·9호선  갈아타는 곳 →',Math.min(width-1,8),h-.08,opts.line||0);
    }
    if(opts.ads)for(let s=7;s<f.length-5;s+=4.6)for(const side of [-1,1]){
      if(opts.clearBays?.some(([wall,centre,half])=>side===wall&&Math.abs(s-centre)<half))continue;
      const p=f.at(s,side*(width/2-.17));
      if((opts.openings||[]).every(o=>Math.hypot(o.x-p.x,o.z-p.z)>o.w/2+2)&&!insideVoid(f,s,side*(width/2-.17),holes,2))adPanel(f,s,side*(width/2-.17),y,{wide:true,face:side,theme:Math.floor(s/4.6)+(side>0?1:0)});
    }
    if(opts.floor)K.zone({name:opts.name||'고속터미널역',floor:opts.floor,sub:opts.sub||opts.label,poly,y0:y,y1:y+4.8});
    return f;
  }

  // Public B1 band stays outside the hotel and skirts the north of the rotunda.
  const b1Path=[[45,150],[-45,186],[-68,195],[-88,220],[-175,262]];
  const e4Point=(s,v)=>[x4+dx4*s-dz4*v,z4+dz4*s+dx4*v];
  const e4Across=([x,z])=>(dx4*(z-z4)-dz4*(x-x4))/(dx4*dx4+dz4*dz4);
  // A rectangle around the lift overlaps the oblique top steps. Cut
  // only the outside corner, leaving the full door width on the landing.
  function besideFour(poly){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const u=e4Across(a)-2.869,v=e4Across(b)-2.869;
      if(u>=0)out.push(a);
      if((u>=0)!==(v>=0))out.push(a.map((c,j)=>c+(b[j]-c)*u/(u-v)));
    }
    return out;
  }
  const b1Voids=[[17,145,25,163],[-126,235,-118,251]];
  // the concourse's north wall borders 파미에스테이션 B1 (센트럴시티): two open fronts into the food street
  // Exit targets lie on the hall centreline: cut only the incoming wall at
  // its actual intersection. Project the 6 m corridor width onto that wall
  // (exit 6 is oblique), rather than opening both walls around the target.
  const exitMouths=exitSpecs.filter(e=>!e[7]?.shared).flatMap(e=>{
    const target=e[5],via=e[7]?.route?.at(-1)||[e[1]+16*e[3],e[2]+16*e[4]],ray=[via[0]-target[0],via[1]-target[1]],hits=[];
    const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],f=frame(b1Path);
    for(const side of [-7,7]){
      const edge=f.edge(side);
      for(let i=0;i<edge.length-1;i++){
        const a=edge[i],d=[edge[i+1][0]-a[0],edge[i+1][1]-a[1]],q=[a[0]-target[0],a[1]-target[1]],den=cross(ray,d);
        if(Math.abs(den)<.001)continue;
        const t=cross(q,d)/den,u=cross(q,ray)/den;
        if(t>=0&&u>=0&&u<=1)hits.push({t,x:target[0]+ray[0]*t,z:target[1]+ray[1]*t,w:6.2*Math.hypot(...ray)*Math.hypot(...d)/Math.abs(den)});
      }
    }
    // Exit 2 enters the already open end of the hall, with no side-wall cut.
    hits.sort((a,b)=>a.t-b.t);return hits.length?[hits[0]]:[];
  });
  // Descending stair cores need floor voids, not gaps in both B1 perimeter walls.
  const publicOpen=[{x:-42.6,z:177.2,w:8},{x:-61.3,z:184.4,w:8},{x:-133,z:249,w:12},{x:-45,z:191,w:12},{x:-116,z:241.3,w:3.6,full:true},...exitMouths];
  // Return the outer wall along the actual well at Exit 4, outside the
  // handrail. A straight wall here ran through the fourth tread from B1.
  {
    const [x,z]=e4Point(10.62,1.852);
    publicOpen.push({x,z,w:9.3,full:true});
  }
  // Clip the south perimeter across the west staircase. At x=-124 the
  // intact wall used to cross the treads just above the walker's shoulders.
  publicOpen.push({x:-122,z:244.19,w:8.937,full:true});
  const northEdge=x=>150+.4*(45-x)-7*Math.hypot(1,.4);
  // The east stair reaches an open hall on Line 7. Follow the diagonal
  // of Exit 7 and leave a recess under the two wine hall escalators.
  // The lower and upper rooms have different outlines at this corner.
  const atrium7={
    outline:[[17,148.65],[20.16,145.86],[26.052,145.727],[22.871,137.247],
      [27.17,132.65],[34.03,132.65],
      [34.03,143.878],[25,147.49],[25,northEdge(25)],[17,northEdge(17)]],
    bounds:[17,132.65,34.03,147.49],
    piers:[[27.51,144.64,.594],[32.68,141.86,.601],[27.96,134.12,.532],
      [23.72,143.28,.525,true],[18.68,137.8,.493,true]],
    lights:[[19.31,149.63],[22.17,147.69],[27.88,139.96],[30.76,136.81],[31.25,143.19]],
    lowerLights:[[19.31,140.2],[19.31,143.55],[22.41,136.59],[22.41,140.2]]
  };
  // This opening is confined to the north wall and shares both end
  // points with the upper well. The far wall stays continuous.
  publicOpen.push({x:21,z:northEdge(21),w:8*Math.hypot(1,.4)+.008,full:true});
  // Shop openings avoid the existing ticket bank and staffed station office.
  // The eastern stair void ends beyond the original first shop. At the
  // other end keep the entire fridge, including its back, east of the
  // return wall of the adjoining concourse (s≈79.5).
  const b1ShopStations=[12.48,38,44,50,70.25,76.25],b1ShopFrame=frame(b1Path);
  const shopOpen=b1ShopStations.map(s=>({...b1ShopFrame.at(s,7),w:4.7,full:true}));
  // Use the bounding box only for clearing fixtures. The roof and its
  // lower finish must follow the narrower, rotated stairwell exactly.
  const b1RoofHoles=[K.polyBBox(familleSubwayWell)];
  const b1Piers=[33,57]; // keep the second steel pier beyond the stair landing
  const retailPiers=new Map([[15,15.92],[33,34.52],[51,54.46],[69,67.01]]);
  const b1=hall(b1Path,14,B1,{wallMat:upperLining,waymarks:true,deck:1,tactile:false,floor:'B1',name:'고속터미널역 연결 대합실',sub:'2~7번 출구 · 파미에스테이션 · 센트럴시티 · 신세계',label:'2–7 출구  |  센트럴시티 · 신세계 · JW메리어트',signStations:[...b1Piers,101],holes:b1Voids,noRoof:true,roofHoles:b1RoofHoles,openings:[...publicOpen,...shopOpen]});
  // One point chain from the terminal end to the Banpo-daero end. The
  // east stair needs a return to the south, the west stair one to the north.
  // The intermediate stations keep every run straight through the bends.
  const routeB1=[
    [0,0],[19.24,0],[19.24,-5.398],[31.55,-5.398],[31.55,0],
    [b1.lengths[1],0],[b1.lengths[2],0],[b1.lengths[3],0],
    [182,0],[182,4.15],[199.4,4.15],[199.4,0],[b1.length-.2,0]
  ];
  function guideCourse(points,y,skip=-1){
    for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1],len=Math.hypot(b.x-a.x,b.z-a.z);
      const ux=(b.x-a.x)/len,uz=(b.z-a.z)/len,rotY=Math.atan2(ux,uz);
      const P=(s,v,h)=>[a.x+ux*s-uz*v,y+h,a.z+uz*s+ux*v];
      // Separate short sections preserve the room culling bounds. Fit the
      // last tile to each junction instead of lapping unrelated strips.
      const start=i?.284:0,end=len-(i===points.length-2?0:.284);
      const tiles=Math.max(1,Math.round((end-start)/.3));
      const pitch=(end-start)/tiles;
      for(let j=0;j<tiles;j+=14){
        const count=Math.min(14,tiles-j),l=count*pitch;
        const s=start+pitch*j,e=s+l;
        const [x,yy,z]=P((s+e)/2,0,.009);
        box({x,y:yy,z,w:.603,h:.028,d:l,rotY,mat:0xbe983c,skip:['top','bottom']});
        K.quad('station-guide',[P(s,.3,.038),P(s,-.3,.038),P(e,-.3,.038),P(e,.3,.038)],
          [0,1,0],[[0,0],[1,0],[1,count/2],[0,count/2]]);
      }
      // Use a field of studs at a turn or decision point.
      if(i&&i!==skip){
        const w=.36;
        box({x:a.x,z:a.z,y:y+.009,w:2*w,d:2*w,h:.031,rotY,mat:0xc59d40,skip:['top','bottom']});
        K.quad('station-tactile',[P(-w,w,.042),P(-w,-w,.042),P(w,-w,.042),P(w,w,.042)],[0,1,0]);
      }
    }
  }
  guideCourse(routeB1.map(([s,v])=>b1.at(s,v)),B1,5);
  {
    // Cut the south edge of the soffit back to the stair lining between
    // the point the stairs reach it and the first full-height landing.
    const south=b1.edge(-7),north=b1.edge(7).reverse();
    const outer=s=>{
      const [a,b]=south.slice(-2);
      const at=([x,z])=>((x-x4)*dx4+(z-z4)*dz4)/(dx4*dx4+dz4*dz4);
      const t=(s-at(a))/(at(b)-at(a));
      return a.map((v,j)=>v+t*(b[j]-v));
    };
    const contour=[...south.slice(0,-1),outer(5.65),e4Point(5.65,2.9),
      e4Point(13.27,2.9),outer(13.27),south.at(-1),...north];
    K.slab(contour,B1+2.9,{mat:'concrete',under:'station-grid',thick:.08,walk:false,holes:[familleSubwayWell]});
    K.wall(...e4Point(5.65,2.9),...outer(5.65),B1+2.77,B1+3.22,
      {mat:upperLining,thick:.117,solid:false});
  }
  const endA=b1.at(0,3.5),endB=b1.at(0,7);
  K.wall(endA.x,endA.z,endB.x,endB.z,B1,B1+2.9,{mat:'station-panels'});
  b1ShopStations.forEach((s,i)=>{
    storefront(b1,s,6.9,B1,['아트박스','네이처리퍼블릭','편의점 GS25'][i%3],'stock');
    const bay=localSlab(b1,s-2.35,s+2.35,6.65,8.45,B1,b1.floorMat);
    K.slab(bay,B1+2.9,{mat:'concrete',under:'station-grid',thick:.08,walk:false});
  });
  for(let s=4;s<b1.length-3;s+=7.2)if(!insideVoid(b1,s,0,b1RoofHoles))ceilingVent(b1,s,0,B1);
  // bridge the seam between this concourse and the 파미에스테이션 B1 floor at the two open fronts
  // (slightly raised finish so it does not z-fight either floor; ceiling strip closes the slot above)
  for(const q of [[-42.6,177.2],[-61.3,184.4]]){const ux=.9314,uz=-.3639,nx=-uz,nz=ux;const Q=(a,b)=>[q[0]+ux*a+nx*b,q[1]+uz*a+nz*b];const r=[Q(-4.3,-2.2),Q(4.3,-2.2),Q(4.3,2.2),Q(-4.3,2.2)];K.slab(r,B1+.015,{mat:'station-marble',thick:.05,under:false,edge:false,ceil:false});K.hpoly('station-grid',r,B1+2.82,false);}
  // Set the first two retail piers between bays, off the fare and stair approaches.
  for(let grid=15;grid<b1.length-5;grid+=18){
    const s=retailPiers.get(grid)??grid;
    column(b1,s,5.7,B1,0);
    const q=b1.at(s,5.29);
    K.sign('고속터미널',{x:q.x,z:q.z,y:B1+1.8,rotY:q.rot+Math.PI/2,w:.69,h:.19,bg:'#193044'});
  }
  ticketBank(b1,29.15,5.7,B1);room(b1,62,5.7,B1,'역무실 · 고객안내');
  detailRooms[0].jobs.push(()=>{
    const bus=[0,'경부선','Gyeongbu Line','bus'],honam=[0,'호남선','Honam Line','bus'];
    const tracks=[0,'타는 곳','Tracks','379'],con7=[0,'대합실','Concourse','7'];
    const east=[0,'출구 2·3·7','Exit','exit'],west=[0,'출구 4·5·6','Exit','exit'];
    const food=[0,'파미에스테이션','Famille Station'],shop=[0,'신세계백화점','Shinsegae'];
    const library=[0,'출구 5·6','Exit','exit'],hospital=[0,'4  서울성모병원','St. Mary’s Hospital','exit'];
    const to=(turn,[, ...a])=>[turn,...a];
    directions(b1,B1,'upper',[
      [8,[tracks,food,honam],[[-1,'출구 7','Exit','exit'],[0,'출구 2','Exit','exit'],[1,'출구 3','Exit','exit']]],
      [17,[to(-1,con7),west,shop],[east,bus]],
      [33,[west,food,honam],[[1,'타는 곳','Tracks','379'],east,bus]],
      [56,[food,shop,honam],[bus,tracks,east]],
      [73,[food,west,honam],[east,tracks,bus]],
      [87.4,[to(-1,food),west,[1,'센트럴시티','Central City','bus']],[[-1,'센트럴시티','Central City','bus'],east,tracks]],
      [106.6,[west,con7,to(1,shop)],[to(-1,shop),food,east]],
      [140,[con7,west],[food,shop,honam]],
      [164,[con7,west],[food,shop,east]],
      [179,[to(-1,con7),hospital,library],[food,east,bus]],
      [205,[hospital,library],[east,to(1,con7)]],
      [219,[to(-1,hospital),library],[to(1,hospital),tracks,food]],
      [244,[[0,'5  국립중앙도서관','National Library of Korea','exit'],[0,'6  래미안퍼스티지','Raemian Firstige','exit']],[hospital,tracks]]
    ]);
  });
  // A metal return on the eight-metre public openings visually separates the
  // station grid from the much taller marble arcade on the other side.
  for(const s of [91.42,111.53]){
    const q=b1.at(s,7),rot=q.rot+Math.PI/2;
    const trim=(u,d,h,w,thick,height,mat)=>box({
      x:q.x-q.ux*u-q.nx*d,z:q.z-q.uz*u-q.nz*d,y:B1+h,w,d:thick,h:height,rotY:rot,mat
    });
    const signAt=(u,d,h,w,t,label,bg,fg,reverse=false)=>K.sign(label,{
      x:q.x-q.ux*u-q.nx*d,z:q.z-q.uz*u-q.nz*d,y:B1+h,w,h:t,
      rotY:rot+(reverse?Math.PI:0),bg,fg,offset:.008
    });
    for(const side of [-1,1]){
      trim(side*3.992,.011,0,.286,.59,2.816,0x433e37);
      trim(side*3.941,.043,.142,.176,.56,2.371,'station-c3-marble');
      trim(side*3.999,.339,.175,.022,.022,2.346,0xb69866);
      trim(side*3.865,.039,0,.068,.634,.204,0x5b544a);
      trim(side*3.9,.061,2.348,.096,.597,.128,0xa18c69);
      trim(side*3.83,.03,.213,.021,.038,2.128,paint(0xffe6b1));
      trim(0,side*.252,.009,7.76,.049,.014,0x6e6454);
    }
    trim(0,.01,2.263,8.24,.618,.561,0x353631);
    trim(0,.018,2.247,8.27,.636,.029,0xaa935d);
    trim(0,.005,2.724,8.27,.645,.018,0xa59060);
    trim(0,0,2.226,7.64,.09,.027,paint(0xffedcb));
    signAt(0,.322,2.541,4.91,.264,'센트럴시티   ·   신세계백화점',null,'#fff5da');
    signAt(0,.322,2.333,4.98,.114,'CENTRAL CITY     /     SHINSEGAE',null,'#d5b784');
    for(const side of [-1,1])signAt(3.39*side,.322,2.481,.334,.344,'↑',null,'#ffe7a1');
    signAt(0,-.304,2.532,5.96,.294,'고속터미널역   ③   ⑦   ⑨',null,'#fff5da',true);
    signAt(0,-.304,2.337,4.26,.112,'EXPRESS BUS TERMINAL STATION',null,'#d5b784',true);
    trim(0,0,.006,7.716,.55,.014,{tex:'station-granite',color:0xb3a994});
  }
  // Photos 07/18: brick piers and stainless-clad piers at the retail link.
  for(const s of [84,101,119]){
    localBox(b1,s,-5.6,B1+.35,1.05,2.47,1.6,'station-brick',true);
    localBox(b1,s,-5.6,B1,1.14,.35,1.7,0xe2d6c2,true);
    detailRooms[0].jobs.push(()=>{
    localBox(b1,s,-5.04,B1+1.225,.035,.55,1.1,'glass');
    const directory=b1.at(s,-5.01);
    K.sign(['신세계백화점 ↑','경부선 터미널','반포천 공영주차장 →'],{x:directory.x,z:directory.z,y:B1+1.55,w:1.1,h:.5,rotY:directory.rot-Math.PI/2,bg:null,fg:'#5a4a3a',bold:false,offset:.025});
    for(const ds of [-.19,.19]){
      const p=b1.at(s+ds,-4.9);
      localBox(b1,s+ds,-4.9,B1,.27,.06,.27,0xbe302b);
      K.cyl({x:p.x,z:p.z,y:B1+.09,r:.1,h:.43,mat:0xc33f29,seg:12,solid:false});
      localBox(b1,s+ds,-4.9,B1+.52,.14,.055,.12,'metal');
      localSign(b1,s+ds,-4.78,B1+.3,'소화기',.12,.18,true,'#f0ead9','#a82822');
      const a=b1.at(s+ds+.09,-4.89),b=b1.at(s+ds+.14,-4.89);
      beam([a.x,B1+.52,a.z],[b.x,B1+.17,b.z],.018,0x252b2d,6);
    }
    localBox(b1,s+.6,-5.04,B1+.42,.025,.12,.08,0xf1eee6);
    const standS=s+1.35,standV=-4.9;
    localBox(b1,standS,standV,B1,.28,.06,.7,0x262b2c);
    localBox(b1,standS,standV,B1+.06,.06,1.39,.55,0xf4f4f0);
    for(const ds of [-.295,.295])localBox(b1,standS+ds,standV,B1+.06,.08,1.39,.04,0x252a2c);
    const center=b1.at(standS,standV+.035),normal=[center.nx,0,center.nz];
    let previous=null;
    for(let i=0;i<=12;i++){
      const t=Math.PI*i/12,p=b1.at(standS+.275*Math.cos(t),standV+.035),q=[p.x,B1+1.45+.275*Math.sin(t),p.z];
      if(previous){K.quad(0xf4f4f0,[[center.x,B1+1.45,center.z],previous,q,q],normal);beam(previous,q,.02,0x252a2c,6);}previous=q;
    }
    localSign(b1,standS,standV+.08,B1+.93,['신세계백화점','↑','파미에스테이션','→'],.49,1.15,true,'#f4f4f0','#33393b');
    });
  }
  for(const s of b1Piers){
    const p=b1.at(s,-5.7);
    stainlessPier(p,B1,.45,s===33?2.82:2.842,8);
  }
  for(const s of [10,180])bench(b1,s,-5.5,B1);
  bench(b1,83.25,5.3,B1); // clear the open front and the pier at s=87
  // Photo 07's brick hall has plain pale stone paving, not the marbled retail
  // passage of photo 18. Finish only this local bay, retaining its walkable slab.
  const brickBay=(a,b,y,m)=>K.hpoly(m,[b1.at(a,-7),b1.at(b,-7),b1.at(b,7),b1.at(a,7)].map(p=>[p.x,p.z]),B1+y);
  brickBay(79.28,93.78,.009,{tex:'station-granite',color:0xe3dfd5,gloss:.3});
  for(const s of [79.28,93.78])brickBay(s-.059,s+.059,.013,{color:0x908475,gloss:.34});
  detailRooms[0].jobs.push(()=>{
    for(const s of [79,90])localBox(b1,s,-6.86,B1,.06,2.82,5.5,'station-brick');
    // Existing shop wall becomes the observed dark JAJU shutter frontage.
    localBox(b1,88.5,-6.79,B1+.05,.09,2.38,2.6,0x3d4140);
    for(let yy=.2;yy<2.25;yy+=.08)localBox(b1,88.5,-6.72,B1+yy,.025,.018,2.5,0x6b706b);
    localSign(b1,88.5,-6.68,B1+2.5,'JAJU',2.5,.29,true,'#2b302d','#e1ded0');
    const p=b1.at(90.5,-5.9);
    K.cyl({x:p.x,z:p.z,y:B1,r:.36,h:.4,mat:0xc5c2b6,seg:12,solid:false});
    beam([p.x,B1+.35,p.z],[p.x,B1+1.36,p.z],.04,0x665543,6);
    for(let i=0;i<50;i++){
      const a=i*2.4,r=.15+(i%4)*.06,yy=B1+.65+(i%9)*.11,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;
      K.quad([0x334f39,0x53684b,0x6c7856][i%3],[[x-.12,yy,z],[x,yy+.16,z-.03],[x+.12,yy,z],[x,yy-.07,z+.03]],[0,0,1]);
    }
    // Visible underside of the adjacent staircase in 07; this shallow wall
    // backing adds no invented floor, shaft opening or usable stair route.
    const A=b1.at(85.5,-6.68),B=b1.at(88.1,-6.68),N=b1.at(86,-6.68);
    K.quad(0x5b5d59,[[A.x,B1+.25,A.z],[B.x,B1+2.83,B.z],[A.x,B1+2.83,A.z],[A.x,B1+.25,A.z]],[-N.nx,0,-N.nz]);
    beam([A.x,B1+.25,A.z],[B.x,B1+2.83,B.z],.08,0x252c2e,6);
    for(const s of [80,86,92])for(const v of [-3,3]){
      const p=b1.at(s,v);K.cyl({x:p.x,z:p.z,y:B1+2.78,r:.1,h:.025,mat:paint(0xffedca),seg:12,solid:false});
    }
    // Photo 18: cream ceiling, circular cassette diffusers and inset lit shop
    // panels around the retained octagonal stainless columns.
    const ceil=[b1.at(26,-7),b1.at(54,-7),b1.at(54,7),b1.at(26,7)].map(p=>[p.x,p.z]);
    // The slab soffit is already at 2.82 m. Offset the cream ceiling
    // finish from it over the shops and around the shared stair opening.
    K.hpoly(0xd8d4c8,ceil,B1+2.799,false,[familleSubwayWell]);
    for(const s of [28,35.2,42.4,49.6])for(const v of [-3.2,3.2]){
      if(insideVoid(b1,s,v,b1RoofHoles,1.5))continue;
      const p=b1.at(s,v);K.cyl({x:p.x,z:p.z,y:B1+2.765,r:.11,h:.026,mat:paint(0xffedcc),seg:12,solid:false});
      for(const dv of [-1.2,1.2])localBox(b1,s,v+dv,B1+2.76,.035,.04,2.9,0x777b70);
      for(const dv of [-.92,.92]){
        localBox(b1,s,v+dv,B1+2.757,.202,.064,2.524,0x716d64);
        localBox(b1,s,v+dv,B1+2.742,.143,.021,2.434,paint(0xfff7db));
      }
      for(const ds of [-1.45,1.45])localBox(b1,s+ds,v,B1+2.76,2.4,.04,.035,0x777b70);
    }
  });
  for(let i=0;i<20;i++){
    const s=8+i*11;
    if(s>16&&s<33||s>178&&s<202)continue;
    const p=b1.at(s,[-2.51,1.64,3.32,-1.37,2.08][i%5]);
    traveler(p.x,B1,p.z,36+i,{rotY:p.rot+(i%2?0:Math.PI)+Math.sin(i)*.19,luggage:i%5===2,backpack:i%5===4});
  }

  const j=JUNCTIONS.find(j=>j.id==='J7');
  const jhall=hall([[-45,186],j.pa,[j.pb[0],j.pb[1]+.5]],j.width,B1,{signStations:[9],tactile:false,jointFinish:true,openings:[{x:-45,z:191,w:10}]});
  // Floor continues to pb; the neighbour owns its rotunda wall opening.
  // The concourse's skew south wall opens wider than this 8 m passage and the passage walls start at z=196:
  // close both corners along the concourse floor edge so no side opens onto the void.
  for(const [ax,az,bx,bz] of [[-38.55,190.96,-41,191.94],[-41,191.94,-41,196],[-49.73,195.37,-49,195.08],[-49,195.08,-49,196]])K.wall(ax,az,bx,bz,B1,B1+2.9,{mat:'station-panels',thick:.18});
  // One suspended sign with an independent destination on each face. This is
  // part of the shared J7 threshold, so it must render from either area.
  const throat=(x,z,w,d,h,t,m)=>box({x:-45+x,z,y:B1+h,w,d,h:t,mat:m});
  const brass={color:0xa28356,gloss:.53},bronze={color:0x62523e,gloss:.42};
  const j7z=194.6;
  throat(0,j7z,5.59,.209,2.19,.52,0x222a29);
  for(const x of [-2.37,2.37])throat(x,j7z,.033,.048,2.707,.126,bronze);
  for(const h of [2.177,2.692])throat(0,j7z,5.612,.228,h,.023,brass);
  for(const dir of [-1,1]){
    const label=(offset,w,text,bg,fg)=>{
      K.sign(text,{x:-45+dir*offset,z:j7z+dir*.113,y:B1+2.45,w,h:.422,rotY:dir<0?Math.PI:0,bg,fg,offset:.004,pxPerM:126});
    };
    label(-2.42,.585,dir<0?'↑':'⑦',dir<0?'#a3895d':'#727e42','#ffffff');
    label(.273,4.749,dir<0?'파미에스테이션 · 센트럴시티':'고속터미널역  타는 곳  ↑','#232d2d','#f9f6ea');
  }
  // The last repeated strip stopped short of the seam. Carry the ribs all
  // the way from the concourse junction to the rotunda without a gap.
  for(const [a,b] of [[186.4,195.2],[195.2,203.32]])throat(0,(a+b)/2,.598,b-a,.031,.019,'station-guide');
  throat(0,186.03,.826,.78,.04,.019,'station-tactile');
  for(const side of [-1,1]){
    const end=side===1?191.99:195.14;
    const length=203.37-end,mid=end+length*.5;
    throat(3.865*side,mid,.084,length,.039,.167,bronze);
    throat(3.865*side,mid,.091,length,.209,.015,brass);
    throat(3.849*side,mid,.097,length,2.455,.327,bronze);
    throat(3.804*side,mid,.048,length,2.428,.025,paint(0xffebc8));
    const bays=Math.ceil(length/1.46);
    for(let i=0;i<bays;i++){
      const z=end+(i+.5)*length/bays;
      throat(3.886*side,z,.04,length/bays-.018,.221,2.217,'station-c3-marble');
      throat(3.862*side,z-length/bays/2,.045,.016,.231,2.192,brass);
    }
    // A wall-mounted route index leaves the low ceiling clear.
    const x=-45+side*3.792;
    throat(side*3.81,200.95,.081,2.142,.875,1.128,bronze);
    const heading=side<0?'←  파미에스테이션':'파미에스테이션  →';
    const trains=side<0?'고속터미널역  →':'←  고속터미널역';
    K.sign([heading,'호남선 · 센트럴시티',trains],{x,y:B1+1.47,z:200.95,w:1.925,h:.884,
      bg:'#f2ead6',fg:'#403a31',rotY:-side*Math.PI/2,offset:.054,pxPerM:143});
  }
  for(const z of [196.13,199.65,202.88]){
    throat(0,z,7.657,.126,2.719,.107,bronze);
    throat(0,z,7.517,.056,2.703,.021,paint(0xfff3e0));
  }
  K.zone({name:'고속터미널역 연결통로',floor:'B1',sub:'파미에스테이션 · 센트럴시티 · 7호선',poly:jhall.poly(-3.94,3.94),y0:B1,y1:B1+2.9,priority:2});


  // Six paved approaches share a station identity. The number and the three
  // route colours stay readable even when the rest of the vestibule is dark.
  const headerAtlas='station-street-header';
  K.texture(headerAtlas,1280,6*146,(g,w,h)=>{
    const badge=(x,y,r,t,c)=>{
      g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill();
      label(t,x,y+2,r*1.42,2*r,'#ffffff');
    };
    const label=(t,x,y,size,width,color)=>{
      g.font='700 '+size+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
      g.fillStyle=color;g.fillText(t,x,y,width);
    };
    g.textAlign='center';g.textBaseline='middle';
    for(let n=2;n<=7;n++){
      g.save();g.translate(0,(n-2)*146);
      const grad=g.createLinearGradient(0,0,0,146);
      grad.addColorStop(0,'#1c2527');grad.addColorStop(.16,'#333c3f');grad.addColorStop(.77,'#252e31');grad.addColorStop(1,'#171e21');
      g.fillStyle=grad;g.fillRect(0,0,w,146);
      g.fillStyle='#ebc443';g.fillRect(22,19,121,108);
      label(String(n),82,75,95,98,'#1d282b');
      label('고속터미널',406,77,81,458,'#f6f5eb');
      label('Express Bus Terminal',801,60,33,328,'#ffffff');
      label('高速客运站    高速ターミナル',801,99,21,318,'#eceae2');
      for(const [i,line] of [3,7,9].entries())badge(1033+i*87,73,38,String(line),CSS[line]);
      g.restore();
    }
  },[1,1],{repeat:false});
  K.material(headerAtlas,new K.THREE.MeshBasicMaterial({map:K.T.custom(headerAtlas).tex,toneMapped:false}));
  const entryGlass=K.material('station-shelter-pane',new K.THREE.MeshPhongMaterial({
    color:0x9fc6c3,emissive:0x182520,shininess:68,specular:0xb1c5c1,transparent:true,
    opacity:.32,depthWrite:false,side:K.THREE.DoubleSide
  }));
  K.texture('station-street-granite',512,512,(g,w,h)=>{
    const rand=K.rand(314);
    g.fillStyle='#c6c1b5';g.fillRect(0,0,w,h);
    for(let i=0;i<56000;i++){
      g.fillStyle=['#f6efdd84','#695c4a83','#72695d35','#fff7f0bb'][i%4];
      g.fillRect(rand()*w,rand()*h,rand()*2.25+.31,rand()*2.01+.32);
    }
    for(let i=0;i<3;i++){
      g.fillStyle='#766f62';g.fillRect(0,Math.floor(i*h/3),w,1.65);
      g.fillStyle='#f8f4eb';g.fillRect(0,Math.floor(i*h/3)+2,w,1.35);
    }
    g.fillStyle='#76726a';g.fillRect(0,0,1.6,h);
    g.fillStyle='#fffaf0';g.fillRect(2,0,1,h);
  },[1.08,1.35]);
  K.texture('station-step-salt',384,256,(g,w,h)=>{
    const rand=K.rand(217);
    g.fillStyle='#b9b8b2';g.fillRect(0,0,w,h);
    for(let i=0;i<22000;i++){
      g.fillStyle=['#f2eed79a','#faf8eb88','#40373055','#514d4664'][i%4];
      g.fillRect(rand()*w,rand()*h,rand()*2.4+.55,rand()+.77);
    }
    g.fillStyle='#6d6c64';g.fillRect(0,0,1.5,h);
  },[.78,.44]);
  // Lower exit boxes face the opposite way from the street fascias. A
  // single atlas keeps the Korean and English on the same physical panel.
  const exitBox='station-concourse-exit';
  K.texture(exitBox,1280,6*156,(g,w,h)=>{
    const copy={
      2:['경부선·영동선 터미널     반포미도아파트','Express Bus Terminal    ·    Banpo Mido Apts.'],
      3:['사평로     서울성모병원     파미에스테이션','Sapyeong-ro    ·    Seoul St. Mary’s Hospital    ·    Famille Station'],
      4:['서울성모병원','Seoul St. Mary’s Hospital'],
      5:['국립중앙도서관','National Library of Korea'],
      6:['래미안퍼스티지','Raemian Firstige'],
      7:['센트럴시티     신세계백화점     JW 메리어트','Central City    ·    Shinsegae    ·    JW Marriott']
    };
    g.textAlign='left';g.textBaseline='middle';
    const text=(str,x,y,size,max,c='#202327')=>{
      g.font='700 '+size+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
      g.fillStyle=c;g.fillText(str,x,y,max);
    };
    for(let n=2;n<=7;n++){
      g.save();g.translate(0,(n-2)*156);
      const bg=g.createLinearGradient(0,0,0,156);
      bg.addColorStop(0,'#aaaba3');bg.addColorStop(.28,'#f7f6f0');
      bg.addColorStop(.75,'#f7f6f0');bg.addColorStop(1,'#bcbbb0');
      g.fillStyle=bg;g.fillRect(0,0,w,156);
      text(copy[n][0],48,52,48,877);
      text(copy[n][1],50,102,26,885,'#485052');
      g.fillStyle='#4a5052';g.fillRect(954,0,6,150);
      g.fillStyle='#ffcc18';g.fillRect(984,21,268,101);
      g.fillStyle='#191e21';g.beginPath();
      for(const [x,y] of [[999,69],[1033,32],[1067,69],[1046,69],[1046,106],[1020,106],[1020,69]])g.lineTo(x,y);
      g.closePath();g.fill();text(n+'번 출구',1078,74,57,161);
      g.fillStyle='#1d2022';g.fillRect(0,138,w,18);
      for(let i=-22;i<w;i+=53){
        g.fillStyle='#f5cb2e';g.beginPath();
        g.moveTo(i,156);g.lineTo(i+19,138);g.lineTo(i+46,138);g.lineTo(i+27,156);g.fill();
      }
      g.restore();
    }
  },[1,1],{repeat:false});
  K.material(exitBox,new K.THREE.MeshBasicMaterial({map:K.T.custom(exitBox).tex,toneMapped:false}));
  // Direction boards at the foot of the stair. The pair of west-facing
  // stairwells meets a T-shaped corridor, with one sign for both flights.
  const footDirections=(f,s,label,width=3.6)=>{
    const p=f.at(s);
    localBox(f,s,0,B1+2.193,width+.116,.488,.126,0x383f41);
    for(const side of [-1,1])localBox(f,s,side*(width/2-.26),B1+2.674,.055,.17,.044,0x575953);
    K.sign(label,{x:p.x,z:p.z,y:B1+2.438,w:width,h:.378,rotY:p.rot+Math.PI,offset:.07,bg:'#202a2c',fg:'#fff8de'});
  };
  function exit(e) {
    const [number,x,z,ux,uz,target,dest,fit={}]=e,rot=Math.atan2(ux,uz),nx=-uz,nz=ux;
    const P=(s,v)=>[x+ux*s+nx*v,z+uz*s+nz*v];
    // A paired exit's housing runs on to 15.1, where it meets its partner's end to end (see 5 and 6).
    const pair=fit.pair,end=pair?15.1:15;
    const poly=[P(-.1,-2.8),P(end,-2.8),P(end,2.8),P(-.1,2.8)];
    K.groundHole(poly);
    // Street photographs of 3 and 4 show paired machines on one side
    // and a separate stone stair on the right as seen from above.
    const twin=number==='3'||number==='4',stairV=twin?1.445:-1.25,stairW=twin?2.41:2.5;
    const escalators=twin?[[-.521,1.12,'up'],[-2.025,1.12,'down']]:[[1.2,1.65,'up']];
    const top=number==='4'?.06:0;
    K.stairs(...P(0,stairV),...P(14,stairV),{ya:top,yb:B1,w:stairW,mat:'station-step-salt',nosing:0x898575,railMat:inox,sideMat:'station-granite'});
    for(const [v,w,dir] of escalators){
      K.escalator(...P(14,v),...P(0,v),{ya:B1,yb:top,w,dir,sideMat:0x9b9c90});
    }
    // A closed, sloping metal bed joins adjacent balustrades and the
    // masonry returns. Keep it just under the moving tread planes and
    // do not give it the escalators' travel vector.
    const covers=twin?[[-2.799,-2.585],[-1.465,-1.081],[.039,.24],[2.65,2.799]]:
      [[-2.799,-2.5],[0,.375],[2.025,2.799]];
    for(const [l,r] of covers){
      const v=(l+r)*.5;
      K.ramp(...P(0,v),...P(14,v),{ya:top-.045,yb:B1-.045,w:r-l+.012,mat:inox,under:0x605f5b,rails:false});
    }
    // Close just the gaps at the lip. Keep the two comb plates open.
    const gaps=twin?[[-2.79,-2.626],[-1.381,-1.167],[.123,.24],[2.65,2.79]]:[[0,.289],[2.12,2.79]];
    for(const [v0,v1] of gaps){
      K.wall(...P(-.05,v0),...P(-.05,v1),top,top+1.035,{mat:'glass',thick:.04});
      const [px,pz]=P(-.05,(v0+v1)/2);
      box({x:px,z:pz,y:top+.041,w:v1-v0,d:.16,h:.774,rotY:rot,mat:inox});
      box({x:px,z:pz,y:top+.813,w:v1-v0+.017,d:.16,h:.046,rotY:rot,mat:0x333a39});
      box({x:px,z:pz,y:top+.632,w:(v1-v0)*.61,d:.173,h:.038,rotY:rot,mat:paint(0xe7b343)});
    }
    const bot=P(16,0),landing=frame([P(13.8,0),bot]);
    const cover=poly=>K.hpoly('station-grid',poly,B1+2.815,false);
    if(!pair){
      K.slab(landing.poly(-3,3),B1,{mat:b1.floorMat});
      cover([P(14.43,-3.08),P(16.04,-3.08),P(16.04,3.08),P(14.43,3.08)]);
    }
    const ops=[{x:target[0],z:target[1],w:6.2}];
    if(pair){
      // Paired exits: the two stair feet face each other 2.2 m apart under one housing. The partner with
      // `lobby` floors the shared foot (s 12.1..18.1, so also under both last steps) and roofs it, and the one
      // 6 m passage leaves its road side (sign `pair`) squarely across the two shaft ends (s 12.1..18.1); the
      // shaft walls open over that band, so no passage wall crosses a flight and the other side stays closed.
      if(fit.lobby){
        K.slab(frame([P(12.1,0),P(18.1,0)]).poly(-3,3),B1,{mat:b1.floorMat});
        K.slab(frame([P(13.5,0),P(16.7,0)]).poly(-3.1,3.1),B1+2.9,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
        hall([P(15.1,pair*3),P(15.1,pair*(3+fit.stub)),...(fit.route||[]),target],6,B1,{wallMat:upperLining,mat:b1.floorMat,waymarks:true,tactile:false,floor:'B1',name:'고속터미널역 5·6번 출구 통로',sub:dest,label:'7호선 타는 곳 ↓',openings:ops});
      }
    }else{
    // Exit 3 joins through the open hall end; a side cut at its stair landing
    // exposed a strip beyond the shaft wall when looking east from B1.
    // Close the landing's sides: fill the notch between landing and corridor
    // start and run the wall from the stairwell end to the corridor wall.
    // A corridor wall that would start across a stair/escalator foot is cut
    // back 3.1 m on that side only and the closure joins it there.
    const cf=frame([bot,target]),sl=p=>[(p[0]-x)*ux+(p[1]-z)*uz,(p[0]-x)*nx+(p[1]-z)*nz];
    for(const v of [-3,3]){
      let c=cf.at(0,v),[cs,cv]=sl([c.x,c.z]);
      if(cs<14.2&&Math.abs(cv)<2.9){
        const o=cf.at(0,v*1.5);ops.push({x:o.x,z:o.z,w:6.2,full:true});
        c=cf.at(3.1,v);[cs,cv]=sl([c.x,c.z]);if(cs<16)continue;
      }
      const C=[c.x,c.z],L=P(16,v),S=P(14.6,Math.sign(v)*2.9);
      if(Math.abs(K.polyArea([bot,C,L]))>.1){
        K.slab([bot,C,L],B1,{mat:b1.floorMat});
        cover([bot,C,L]);
      }
      for(const [p,q] of [[S,L],[L,C]])if(Math.hypot(q[0]-p[0],q[1]-p[1])>=.2)K.wall(...p,...q,B1,B1+2.9,{mat:upperLining,thick:.18});
    }
    hall([bot,target],6,B1,{wallMat:upperLining,mat:b1.floorMat,waymarks:true,tactile:false,exactStart:number==='4',floor:'B1',name:'고속터미널역 '+number+'번 출구 통로',sub:dest,label:'7호선 타는 곳 ↓',openings:ops});
    }
    for(const v of [-2.9,2.9]){
      const l=P(0,v),r=P(pair?end:14.6,v);
      const open=number==='4'?[{at:2.86,w:5.72,y0:B1,y1:B1+3.2}]:pair&&Math.sign(v)===pair?[{at:13.6,w:3,y0:B1,y1:B1+2.9}]:[];
      // Exit 4's stair walls also stand inside the B1 hall: tile them like the hall, not bare grey.
      K.wall(...l,...r,B1,1,{mat:'station-street-granite',thick:.22,openings:open});
      K.wall(...l,...r,.25,1.15,{mat:'glass',thick:.04});
    }
    // Close the far end of the stairwell above the B1 corridor mouth, up to a street-level parapet.
    {const l=P(14.6,-2.9),r=P(14.6,2.9);K.wall(...l,...r,pair?B1+2.9:B1+3.2,1.15,{mat:'station-street-granite',thick:.22});}
    const roof=frame([P(-.8,0),P(end,0)]);
    const covered=number==='2'||number==='7';
    const granite={tex:'station-street-granite',gloss:.32};
    const casing=number==='3'?0x3e534f:pair?0x564e44:0x454b4e;
    const silver=0x98a09d,ink=0x232e32;
    const pt=(s,v,h)=>{const q=P(s,v);return [q[0],h,q[1]];};
    const part=(s,v,h,len,w,t,mat,solid=false)=>{
      const [x,z]=P(s,v);box({x,z,y:h,w,d:len,h:t,rotY:rot,mat,solid});
    };
    const face=(s,v,h,width,height,label,bg,fg='#fffdf5',outside=true,offset=.012)=>{
      const [x,z]=P(s,v);
      K.sign(label,{x,z,y:h,w:width,h:height,bg,fg,rotY:rot+(outside?Math.PI:0),offset});
    };
    const rail=(s,u,h,t,w,k,r,m)=>beam(pt(s,u,h),pt(t,w,k),r,m,8);
    const header=(s,h,width,height)=>{
      const A=(v,y)=>pt(s,v,h+y),n=Number(number)-2;
      const u0=.003,u1=.997,v0=1-(n*146+141)/876,v1=1-(n*146+5)/876;
      K.quad(headerAtlas,[A(-width/2,0),A(width/2,0),A(width/2,height),A(-width/2,height)],
        [-ux,0,-uz],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
    };
    // Carry the stair cladding down to the exit lobby. The side-wall
    // openings at 4 and between 5/6 remain full-height pedestrian routes.
    const baseY=s=>top+(B1-top)*Math.min(14,Math.max(0,s))/14;
    const skin=(side,a,b,y0a,y0b,h,m,u=2.779)=>{
      K.quad(m,[pt(a,u*side,y0a),pt(b,u*side,y0b),pt(b,u*side,y0b+h),pt(a,u*side,y0a+h)],
        [-nx*side,0,-nz*side],[[a/1.2,0],[b/1.2,0],[b/1.2,h/.6],[a/1.2,h/.6]]);
    };
    for(const side of [-1,1]){
      const curb=side*2.775;
      // Warm horizontal bands pass the stairs in the same direction as
      // the handrail. Clip them to the high opening over the B1 hall.
      const runs=[[0,pair&&side===pair?12.05:14]];
      for(const [a,b] of runs){
        for(const [h,w,m,edge] of [[.061,.242,0x888577,2.767],[.302,.031,0xbab2a3,2.764],
            [1.43,.033,0x857d72,2.761],[1.464,.155,0xc6a78c,2.761],[1.621,.022,0x877565,2.761]]){
          skin(side,a,b,baseY(a)+h,baseY(b)+h,w,m,edge);
        }
        for(let s=Math.max(a,.65);s<b-.1;s+=2.4){
          const y=baseY(s);
          if(y<-.3)part(s,curb,y+.09,.019,.022,-y-.04,0x928c82);
        }
      }
      if(!pair||side!==pair){
        const len=pair?end-14:.64;
        for(const [h,w,m] of [[.061,.243,0x888577],[1.43,.2,0xc6a78c]])
          part(14+len/2,side*2.771,B1+h,len,.035,w,m);
      }
      if(number!=='4'){
        // A recessed aluminium notice case and a red emergency phone.
        // Small fittings are set into the masonry outside the stair rails.
        const s=10.94,q=baseY(s);
        if(side<0){
          part(s,side*2.701,q+.918,.343,.118,.653,0x9b2219);
          part(s,side*2.632,q+.996,.296,.045,.475,0xc8382a);
          part(s+.03,side*2.594,q+1.084,.049,.046,.282,0x612420);
          part(s+.087,side*2.594,q+1.087,.074,.054,.06,0x481815);
          part(s-.057,side*2.594,q+1.337,.087,.054,.059,paint(0xffc3a5));
          const [x,z]=P(s,side*2.603);
          K.sign('비상전화',{x,z,y:q+1.516,w:.297,h:.081,bg:'#962720',fg:'#ffffff',
            rotY:rot-Math.PI/2,offset:.016});
        }
        const s0=8.57,y0=baseY(s0)+1.388,v=side*2.742;
        part(s0,v,y0-.436,1.21,.061,.892,0x8e9593);
        part(s0,v-side*.042,y0-.392,1.118,.022,.804,0xf1eee8);
        for(let i=-1;i<=1;i++){
          const p=s0+.346*i;
          part(p,v-side*.059,y0-.279,.307,.017,.514,'station-poster-'+(i+2));
          part(p,v-side*.061,y0+.268,.302,.02,.037,[0x2e6174,0x407968,0xad7555][i+1]);
        }
      }
    }
    // All six boxes face the traveller coming up from the concourse.
    const signS=pair?13.69:14.86,sy=B1+2.202,sw=pair?5.124:5.24,sh=.625;
    part(signS,0,sy-.038,.155,sw+.1,sh+.08,0x3e4140);
    const A=(v,h)=>pt(signS+.082,v,sy+h);
    const yMax=1-((+number-2)*156+.8)/936,yMin=1-((+number-1)*156-.8)/936;
    K.quad(exitBox,[A(sw/2,0),A(-sw/2,0),A(-sw/2,sh),A(sw/2,sh)],
      [ux,0,uz],[[.003,yMin],[.997,yMin],[.997,yMax],[.003,yMax]]);
    face(signS,0,sy+.314,sw-.19,.484,pair?
      (pair===1?'③   ⑦   ⑨    타는 곳     →':'←    ③   ⑦   ⑨    타는 곳'):
      '↑    ③   ⑦   ⑨    타는 곳     Tracks','#252e31','#fffefa',true,.082);
    for(const h of [sy-.035,sy+sh+.013])part(signS+.012,0,h,.164,sw+.104,.019,0xa4a19a);
    if(!pair){
      part(14.9,0,B1+2.881,1.58,5.827,.193,0x6b6b63);
      for(let k=0;k<4;k++)part(14.516,0,B1+2.954+.057*k,.322,5.71,.033,0xa7a49c);
    }
    // Warning studs before each foot. The paired exit has one common
    // warning field centred between the last risers of 5 and 6.
    if(!fit.shared){
      const lead=pair?15.1:15.024;
      part(lead,0,B1+.023,.613,5.053,.025,'station-tactile');
      const join=([x,z])=>({x,z});
      const route=pair?[P(lead,2.5),P(lead,3+fit.stub),...(fit.route||[]),target]:[P(lead+.293,0),bot,target];
      if(number==='3')route.push([45,150]);
      if(number==='4')route.push([-148.5,249.2]);
      guideCourse(route.map(join),B1+.003);
      const f=frame(route);
      // Short signs are set beyond the turn, before the main wayfinding.
      if(f.length>7){
        const s=pair?6.8:number==='4'?5.2:5.65;
        footDirections(f,s,'↑   ③  ⑦  ⑨     타는 곳    Tracks');
        const p=f.at(s);
        const text=pair?'↖  ⑤  국립중앙도서관     |     래미안퍼스티지  ⑥  ↗':'↑   '+number+'번 출구    Exit '+number;
        K.sign(text,{x:p.x,z:p.z,y:B1+2.438,w:3.58,h:.379,rotY:p.rot,offset:.072,bg:'#ffca25',fg:'#202328'});
      }
    }
    // An open street canopy, two under-deck entrances and a shared back
    // wall for the paired sidewalk entrances. Nothing spans a stair below
    // pedestrian clearance. All structural posts sit on the side parapets.
    const lip=number==='3'?-1.15:-.67;
    const depth=end-lip,divisions=covered?5:6,span=depth/divisions;
    const eave=covered?3.18:3.34;
    const rafterY=v=>eave+(covered?0:.166*(1-Math.abs(v/3.03)));
    for(const d of [-1,1]){
      const v=2.927*d;
      part(7.14,v,.047,14.215,.23,.332,granite);
      part(7.14,v,.384,14.23,.244,.039,silver);
      part(7.14,v,1.151,14.32,.166,.062,inox);
      for(let i=0;i<divisions;i++){
        const a=lip+span*i,b=a+span,s=(a+b)/2;
        if(!covered){
          const h=rafterY(0),k=rafterY(3.03);
          K.quad(entryGlass,[pt(a,0,h),pt(b,0,h),pt(b,3.03*d,k),pt(a,3.03*d,k)],
            [nx*.055*d,.998,nz*.055*d]);
        }
        const a0=Math.max(.1,a+.05),b0=Math.min(end-.03,b-.05);
        if(i===0||i===divisions-1||pair){
          const n=covered?1.19:2.953;
          if(n>1.3)K.quad(entryGlass,[pt(a0,v,1.23),pt(b0,v,1.23),pt(b0,v,n),pt(a0,v,n)],[nx*d,0,nz*d]);
          for(const edge of [a0+.16,b0-.16])if(n>1.3)
            for(const h of [1.35,2.83])part(edge,v,h,.073,.087,.063,silver);
        }
        // Split panels, bolts and a small reveal between the two metal folds.
        const shaft=i===0?.23:a;
        part(shaft,v,.412,.149,.168,eave-.41,casing);
        part(shaft-.076,v,.438,.012,.118,eave-.556,silver);
        if(i===0){
          part(shaft,v,.096,.47,.313,2.961,casing);
          for(const h of [.187,1.017,2.08,2.986])part(shaft,v,h,.48,.319,.017,0x242729);
          part(shaft-.243,v,.268,.026,.108,2.21,inox);
        }
      }
      part((end+lip)/2,3.022*d,eave-.186,depth,.182,.239,casing);
      part((end+lip)/2,3.1*d,eave+.037,depth,.053,.042,silver);
      part((end+lip)/2,2.879*d,eave-.177,depth-.14,.067,.055,paint(0xffeed0));
      rail(.29,2.87*d,1.219,14.36,2.87*d,1.219,.029,inox);
      part(end-.09,v,.11,.17,.157,eave-.156,casing);
      // A cap over the street-side face of the ventilated plinth.
      for(let j=0;j<6;j++)part(1.25+j*2.39,3.031*d,.115,2.373,.045,.194,0x8f9088);
    }
    for(let i=0;i<=divisions;i++){
      const s=lip+i*span;
      for(const d of [-1,1])rail(s,0,rafterY(0)-.042,s,d*3.032,rafterY(3.032)-.042,.059,casing);
      if(i&&i<divisions){
        part(s,0,eave-.167,.122,5.83,.116,casing);
        part(s,0,eave-.184,.075,3.7,.027,paint(0xfff9ed));
      }
    }
    if(covered)part((end+lip)/2,0,eave+.001,depth,6.12,.06,0xaaa99f);
    else part((end+lip)/2,0,rafterY(0)-.047,depth,.12,.091,casing);
    part(lip+.149,0,eave-.851,.343,6.204,.926,casing);
    part(lip+.134,0,eave-.826,.361,5.654,.799,ink);
    header(lip-.051,eave-.784,5.549,.704);
    part(lip+.12,0,eave-.866,.406,6.193,.034,0x777f7e);
    part(lip+.245,0,eave-.882,.098,5.8,.025,paint(0xfff7dd));
    // A person leaving reads the destination instead of the entry name.
    face(lip+.325,0,eave-.398,5.45,.451,dest,null,'#fff9e5',false,.012);
    for(const h of [eave-.774,eave-.077])part(lip+.331,0,h,.031,5.536,.015,silver);
    for(const a of [3.6,10.5]){
      const [sx,sz]=P(a,0);K.streetLight?.(sx,eave-.22,sz,.24);
    }
    // A thin vertical subway marker clears the canopy lettering, even
    // beside the cycleway. Cross-street names run down its two broad faces.
    const furnitureSide=number==='4'?-1:1;
    const poleV=number==='5'?-3.146:furnitureSide*(fit.poleV||3.76),poleS=number==='5'?-.56:-1.46;
    const poleHeight=covered?3.71:4.09;
    part(poleS,poleV,0,.514,.543,.116,0x4b4d48);
    part(poleS,poleV,.124,.436,.455,poleHeight-.126,ink);
    for(const i of [-1,1]){
      part(poleS,poleV+i*.225,.13,.438,.023,poleHeight-.133,0x3c4342);
      part(poleS,poleV+i*.241,.14,.015,.012,poleHeight-.162,0xb09a62);
    }
    for(const h of [.14,poleHeight-.153,poleHeight-.58])part(poleS,poleV,h,.461,.491,.023,silver);
    part(poleS,poleV,poleHeight-.546,.452,.45,.337,paint(0xe4be42));
    for(const reverse of [-1,1]){
      const front=reverse===-1;
      const print=(h,w,t,str,fg,bg=null)=>face(poleS+reverse*.23,poleV,h,w,t,str,bg,fg,front,.008);
      print(poleHeight-.372,.398,.314,'전철','#292e34');
      print(poleHeight-.883,.389,.513,number,'#fcd34e');
      for(const [i,char] of [...'고속터미널'].entries())print(poleHeight-1.33-i*.296,.311,.283,char,'#f3f0df');
      for(const [i,line] of [3,7,9].entries())print(poleHeight-2.959-i*.177,.158,.151,{3:'③',7:'⑦',9:'⑨'}[line],CSS[line]);
      const [px,pz]=P(poleS,poleV+reverse*.236);
      K.sign(number,{x:px,y:poleHeight-.868,z:pz,rotY:rot-reverse*Math.PI/2,
        w:.35,h:.45,bg:null,fg:'#ffcd45',offset:.019});
    }
    // A modest paved forecourt and two narrow side aprons give each real OSM
    // entrance a street address without inventing an above-ground station hall.
    // On a narrow sidewalk the forecourt shrinks and the side apron stays off the cycleway.
    const [apronLen,apronHalf]=fit.apron||[8,5.2];
    const apron=frame([P(-apronLen,0),P(-.12,0)]);
    localSlab(apron,0,apron.length,-apronHalf,apronHalf,.025,'sidewalk');
    for(const side of fit.sides||[-1,1]){
      const edge=frame([P(-.12,side*4),P(15.4,side*4)]);
      localSlab(edge,0,edge.length,-1.05,1.05,.025,'sidewalk');
      strip(edge,edge.length/2,side*.98,.035,.1,edge.length,'darkstone');
    }
    strip(apron,apron.length-1,0,.048,apronHalf-.05,.6,'station-tactile');
    strip(apron,Math.min(3.2,apron.length/2),0,.048,.6,Math.min(6.4,apron.length),'station-tactile');
    for(const v of apronLen>7?[-apronHalf+.6,apronHalf-.6]:[]){
      const p=P(-6.8,v);
      K.cyl({x:p[0],y:.025,z:p[1],r:.12,h:.85,mat:0x45535b,seg:10});
      K.cyl({x:p[0],y:.65,z:p[1],r:.125,h:.12,mat:paint(0xd8d9c8),seg:10,solid:false});
    }
    if(['2','3','4'].includes(number)){
      const p=P(-3.1,furnitureSide*4.2), face=rot+Math.PI;
      box({x:p[0],z:p[1],y:.025,w:1.22,h:2.3,d:.32,rotY:rot,mat:0x344b59,solid:true});
      sign(['주변 안내',...dest.split(' · '),'3 · 7 · 9호선'],p[0]-ux*.2,1.42,p[1]-uz*.2,1.02,1.42,face,'#e9e8df');
      const seat=frame([P(6,-4.15),P(10,-4.15)]);
      bench(seat,2,0,.025);
      const planter=P(12.7,-4.15);
      box({x:planter[0],y:.025,z:planter[1],w:1.55,h:.45,d:1.55,mat:{tex:'concrete',color:0xf0ece4},solid:true});
      box({x:planter[0],y:.475,z:planter[1],w:1.3,h:.2,d:1.3,mat:0x557043});
      const pedestrian=P(-5,-2.8);person(pedestrian[0],.025,pedestrian[1],{shirt:0x657b8c});
    }
    if(number==='3'){
      const p=P(-5,4.85);K.cyl({x:p[0],y:0,z:p[1],r:.065,h:3.8,mat:0x4f5e65,seg:8});
      box({x:p[0],y:2.95,z:p[1],w:.31,h:.65,d:.22,rotY:rot,mat:0x263238});
      sign('보행 신호',p[0]-ux*.15,3.32,p[1]-uz*.15,.3,.12,rot+Math.PI,'#172532');
      sign('●',p[0]-ux*.15,3.12,p[1]-uz*.15,.21,.21,rot+Math.PI,'#172532','#ed6554');
    }
    // The stair has to win over adjacent pavement zones below the lip,
    // including while the rider pauses on the top of the incline.
    K.zone({name:'고속터미널역 '+number+'번 출구 계단',floor:'B1',sub:dest,
      poly:[P(0,-2.88),P(16.98,-2.88),P(16.98,2.88),P(0,2.88)],y0:B1,y1:.01,priority:4,streetAccess:false});
    K.zone({name:'고속터미널역 '+number+'번 출구',floor:'1F',sub:dest,poly:roof.poly(-5,5),y0:-.1,y1:4,priority:5});
  }
  exitSpecs.forEach(exit);
  // Exit corridor walls stop 3.1 m short of their targets: close the hall ends between them along the floor edges.
  // West end: the shared 5/6 passage enters the open hall end from the west; its two walls run on to the end
  // line, which is closed on both sides of it.
  for(const [ax,az,bx,bz] of [[-176.70,264.36,-174.02,264.03],[-174.02,264.03,-171.96,268.30],[-177.45,258.41,-176.77,258.32],[-178.04,255.70,-176.77,258.32],
    [49.31,149.99,47.69,151.61],[47.69,151.61,49.24,153.79],[45.14,145.69,43.7,146.75],[54.56,161.29,55.11,163.03],[55.11,163.03,55.01,164.43]])K.wall(ax,az,bx,bz,B1,B1+2.9,{mat:upperLining,thick:.18});
  K.hpoly('station-grid',[[52.11,163.03],[54.56,161.29],[55.11,163.03]],B1+2.815,false);
  K.slab([[52.11,163.03],[54.56,161.29],[55.11,163.03]],B1,{mat:b1.floorMat});
  K.slab([[44.9,149.85],[46.9,151.8],[45.9,152.5]],B1,{mat:b1.floorMat}); // hole where the exit 2 and 3 corridors meet the hall end
  K.slab([[44.9,149.85],[46.9,151.8],[45.9,152.5]],B1+2.9,{mat:'concrete',under:'station-grid',thick:.08,walk:false});

  // Real Line 7 curve, sampled from the two OSM track ways.
  const l7=frame([[49,130],[34.86,135.7],[4.24,146],[-22.5,160],[-40.4,172.4],[-73.2,198.1],[-112,238],[-133,264]]);
  const l3=frame(L3PTS,true);
  const l9=frame([[42,-142],[-71.16,-99],[-171.42,-61.66]]);

  // A car is rigid even on Line 7's curve. Take its chord between the end
  // stations of the offset rail, then find each outer leaf on the mitered
  // platform edge. The train shell, PSD, queue and sign all use this list.
  const platformEdge=4.438;
  function formation(f,line,side) {
    const count=line===3?10:line===7?8:6;
    // Fit ten rigid cars to the 190.57 m usable length, leaving the
    // clearance between bodies at each coupling. Other lines retain their pitch.
    const length=line===3?18.68:19.2,step=line===3?19.014:length+Math.min(.55,(f.length-1-count*length)/count);
    const centre=line===3?1.83:2.7,edge=line===3?3.565:platformEdge;
    // 6-2 is photographed at the western accessible boarding area on Line 9.
    const start=line===9?205.75-5*step-7.2:(f.length-count*step)/2;
    const track=f.edge(side*centre);
    const boundary=f.edge(side*edge);
    function onRail(s) {
      const i=Math.max(0,f.lengths.findIndex(t=>t>=s)-1);
      const k=(s-f.lengths[i])/(f.lengths[i+1]-f.lengths[i]);
      return track[i].map((x,j)=>x+(track[i+1][j]-x)*k);
    }
    const station=p=>{
      let best=Infinity,s=0;
      for(let i=0;i<screen.lengths.length-1;++i){
        const a=screen.lengths[i],len=screen.lengths[i+1]-a,m=screen.at(a+.001);
        const ds=Math.max(0,Math.min(len,.001+(p.x-m.x)*m.ux+(p.z-m.z)*m.uz));
        const q=screen.at(a+ds),d=Math.hypot(p.x-q.x,p.z-q.z);
        if(d<best){best=d;s=a+ds;}
      }
      return s;
    };
    const cars=[],doors=[];
    for(let c=0;c<count;c++){
      const a=onRail(start+c*step),b=onRail(start+c*step+length);
      const rot=Math.atan2(b[0]-a[0],b[1]-a[1]),sn=Math.sin(rot),cs=Math.cos(rot);
      const size=Math.hypot(b[0]-a[0],b[1]-a[1]),scale=size/length;
      const at=(s,v)=>({x:(a[0]+b[0])/2+sn*s*scale-cs*v,z:(a[1]+b[1])/2+cs*s*scale+sn*v});
      const openings=[];
      for(let j=0;j<4;j++){
        const ls=-7.1+j*4.7, pos=at(ls,side*1.5);
        const name=side<0?(c+1)+'-'+(j+1):(count-c)+'-'+(4-j);
        const opening={ls,name,pos,car:c,door:j};
        openings.push(opening);doors.push(opening);
      }
      cars.push({size,rot,at,openings});
    }
    // The platform follows the rigid door faces, not an inside rail sampled
    // at the centre of a curved car. Turn the screen at the inter-car gap.
    // At either end, continue on the surveyed track until the bridge.
    const screenEnds=boundary.filter((q,i)=>f.lengths[i]<start);
    const first=cars[0].at(-length/2,side*(edge-centre));
    const last=cars[count-1].at(length/2,side*(edge-centre));
    screenEnds.push([first.x,first.z]);
    for(let c=1;c<count;c++){
      const a=cars[c-1].at(length/2,side*(edge-centre));
      const b=cars[c].at(-length/2,side*(edge-centre));
      screenEnds.push([(a.x+b.x)/2,(a.z+b.z)/2]);
    }
    screenEnds.push([last.x,last.z],...boundary.filter((q,i)=>f.lengths[i]>start+(count-1)*step+length));
    const screen=frame(screenEnds,true);
    for(const d of doors)d.s=station(d.pos);
    return {cars,doors,screen,begin:0,step,length};
  }
  // The wall is continuous and walk-tested even when furnishings are unloaded.
  // Insets, sill and upper casing break at rail joints, never across a doorway.
  function platformScreens(plan,y,line,side){
    const {screen:r,doors,begin}=plan;
    const dark=line===9?0x202c38:0x303638;
    const jamb={color:line===9?0x40566c:line===7?0x758280:0x54595d,gloss:.52};
    const fascia={color:line===3?0xefede9:line===7?0x9baba8:0x28313e,gloss:.34};
    const metal={color:0xb1b8b7,gloss:.55};
    const top=line===9?3.21:3.10;
    // Work in the local metres of the glazing. Positive depth faces passengers.
    const piece=(s0,s1,fn)=>{
      let a=s0;
      for(let i=1;i<r.lengths.length;i++){
        const b=Math.min(s1,r.lengths[i]);
        if(b-a>.00001){fn((a+b)/2,b-a,a,b);a=b;}
        if(a>=s1-.00001)break;
      }
    };
    const trim=(s,len,v,h,d,t,m)=>localBox(r,s,side*v,y+h,d,t,len,m);
    const post=(s,w=.09)=>{
      trim(s,w,.02,.038,.142,2.385,jamb);
      trim(s,w*.58,.093,.095,.009,2.25,metal);
    };
    const label=(s,v,h,w,t,txt,bg,fg,ppm=100)=>{
      const p=r.at(s,side*v);
      K.sign(txt,{x:p.x,z:p.z,y:y+h,w,h:t,rotY:p.rot-side*Math.PI/2,fg,bg,offset:.004,pxPerM:ppm});
    };
    piece(begin,r.length,(s,len,a,b)=>{
      const p=r.at(a),q=r.at(b);
      K.wall(p.x,p.z,q.x,q.z,y,y+2.47,{thick:.021,mat:{tex:'glass',color:line===3?0xcdd5ce:0xafc2c1}});
      // Continuous extrusion with expansion joints on long runs. Short sections
      // keep the renderer's spatial batching effective around the curves.
      const n=Math.ceil(len/9);
      for(let i=0;i<n;i++){
        const u=a+len*(i+.5)/n,L=len/n;
        trim(u,L,.021,.009,.216,.088,dark);
        trim(u,L,.033,.098,.12,.085,jamb);
        trim(u,L,.042,2.389,.212,top-2.389,fascia);
        trim(u,L,.079,2.377,.186,.049,dark);
        trim(u,L,.078,2.426,.189,.045,metal);
        trim(u,L,.064,top-.029,.185,.03,dark);
        if(line===3)trim(u,L,.15,2.508,.016,.049,C[3]);
        if(line===7)trim(u,L,.15,2.497,.016,.09,0xbcc4c3);
        trim(u,L,0,.013,.56,.028,0x73777a);
        trim(u,L,.556,.013,.574,.027,'station-tactile');
        trim(u,L,.866,.013,.044,.025,line===3?0x578761:0x504f4c);
      }
    });
    const adorn=()=>{
      // The fixed windows have the kickplate and the shorter mid-rail.
      function fixed(a,b){
        piece(a,b,(s,len,left)=>{
          const count=Math.ceil(len/2.13),L=len/count;
          for(let k=0;k<count;k++){
            const t=left+(k+.5)*L;
            if(k)post(t-L/2,.075);
            trim(t,L,.028,.182,.114,.127,jamb);
            trim(t,L,.036,1.041,.104,.066,metal);
            if(line===9)trim(t,L,.036,.96,.083,.078,0x93383b);
            trim(t,L,.031,2.322,.142,.066,jamb);
          }
        });
      }
      post(begin);post(r.length);
      let last=begin;
      const next=line===3?(side<0?'잠원':'교대'):line===7?(side<0?'반포':'내방'):(side<0?'사평':'신반포');
      const current=line===3?'339':line===7?'734':'923';
      const unit=.93;
      for (const gate of doors) {
        const {s,name,door}=gate;
        fixed(last,s-unit);
        last=s+unit;
        for(const dir of [-1,1]){
          post(s+dir*unit,.116);
          const t=s+dir*.458;
          trim(t,.835,.025,.185,.08,.135,metal);
          trim(t,.83,.021,2.305,.082,.08,jamb);
          trim(s+dir*.029,.041,.021,.17,.086,2.167,jamb);
          if(line===9)trim(t,.854,.021,.98,.098,.061,0x973b37);
        }
        trim(s,.021,.017,.16,.035,2.19,0x161a1c);
        trim(s,.26,.156,2.395,.044,.045,0x262e30);
        trim(s,.168,.18,2.408,.007,.019,paint(0x88d9a7));
        // One position per real pair of leaves. No ad pier occupies a queue.
        label(s,.079,.457,1.38,.167,'▲  발빠짐 주의  ▲','#f1c652','#232821',145);
        if(line===9&&name==='6-2'&&side<0){
          const pts=[[-1.3,.93],[1.3,.93],[1.3,1.25],[-1.3,1.25]].map(([u,h])=>{
            const a=r.at(s+side*u,side*.114);return [a.x,y+h,a.z];
          });
          const p=r.at(s);
          K.quad('station-psd-access',pts,[side*p.nx,0,side*p.nz]);
        }else{
          for(const dir of [-1,1])label(s+dir*.45,.078,1.24,.698,.142,dir*side>0?'끼임 주의  ▶':'◀  끼임 주의','#3f494c','#ffde67',157);
        }
        if(line===9){
          label(s,.168,2.814,2.08,.224,side<0?'일반   중앙보훈병원':'일반   개화','#171d26','#fd795d',132);
        }else{
          label(s,.168,2.823,2.33,.29,current+'   고속터미널    '+next+' 방면',line===3?'#f0eee9':'#c6cecb','#273033',130);
        }
        label(s-side*1.418,.167,2.795,.59,.297,name,line===9?'#37485b':'#383e42','#ffffff',146);
        const p=r.at(s,side*1.049),rotY=p.rot-side*Math.PI/2;
        K.floorText(name,{x:p.x,z:p.z,y:y+.052,w:.77,h:.32,rotY,bg:line===7?'#b85761':line===3?'#25765e':'#46586c',fg:'#ffffff',pxPerM:138});
        for(const dir of [-1,1]){
          const q=r.at(s+dir*1.016,side*1.463);
          trim(s+dir*1.016,.468,1.463,.024,1.135,.013,line===7?0xb25d69:0x435b60);
          K.floorText('↑',{x:q.x,y:y+.046,z:q.z,w:.315,h:.596,rotY,fg:'#ffe18a',pxPerM:96});
        }
        if(door===1||door===3){
          const t=s-2.23;
          if(t<begin+.6)continue;
          trim(t,.998,.165,2.336,.158,.15,dark);
          label(t,.253,2.414,.928,.119,'안전선 밖에서 대기','#1d2729','#efa957',147);
        }
      }
      fixed(last,r.length);
    };
    const q=r.at(r.length/2);
    if(!later(q.x,y,q.z,adorn))adorn();
  }
  // Original train skin from measured-in-model components. The holes in the
  // skin are actual apertures. At an angle you see the seats, straps and the
  // opposite wall with parallax, rather than a dark rectangle over the body.
  function carriageMaterials(line){
    const key='station-train-'+line;
    const primer=line===3?'#df782a':line===7?'#526d3b':'#c5a454';
    const part=(id,size,draw)=>{
      K.texture(id,size,size,draw,[1,1],{transparent:true});
      K.material(id,new K.THREE.MeshLambertMaterial({
        map:K.T.custom(id).tex,alphaTest:.49,side:K.THREE.DoubleSide
      }));
      return id;
    };
    part(key,1024,(g,w,h)=>{
      const rand=K.rand(81+line);
      const fill=(c,x,y,W,H)=>{g.fillStyle=c;g.fillRect(x,y,W,H);};
      const gradient=g.createLinearGradient(0,0,0,h);
      for(const [stop,c] of [[0,'#666967'],[.04,'#b6b7b2'],[.105,'#f6f4ed'],[.18,'#d8d8d3'],[.62,'#b8bdba'],[.65,'#e1e2db'],[.8,'#caced0'],[.95,'#949e9d'],[1,'#707474']])gradient.addColorStop(stop,c);
      fill(gradient,0,0,w,h);
      for(let i=0;i<3600;i++)fill(i%2?'#ffffff1a':'#00000010',rand()*w,rand()*h,rand()*175,.91);
      fill(primer,0,740,w,115);
      fill('#ffffff60',0,735,w,3);
      fill('#00000026',0,855,w,4);
      if(line===3)fill('#333879',0,742,w,18);
      for(const x of [17,337]){
        fill('#51514e',x-7,38,335,978);
        fill(line===3?'#cd7025':'#bfc3c3',x,44,316,964);
        fill('#ffffff98',x+4,48,3,922);
        fill('#626768',x+311,48,4,935);
        fill('#aaaead',x+5,899,303,108);
        for(let u=20;u<307;u+=52)fill('#5c6261',x+u,909,4,4);
        if(line===3)fill('#343d79',x,742,316,18);
        if(line===9)fill(primer,x,740,316,115);
        fill('#fbefe6',x+39,670,226,35);
        fill('#31404d',x+51,681,191,5);
        fill('#31404d',x+61,691,176,4);
        fill('#c3c9cb',x+80,61,156,42);
      }
      function punch(x,y,w,h,r){
        const frame=(d,c)=>{
          g.beginPath();g.moveTo(x+r,y-d);
          g.arcTo(x+w+d,y-d,x+w+d,y+h,r+d);g.arcTo(x+w+d,y+h+d,x,y+h+d,r+d);
          g.arcTo(x-d,y+h+d,x-d,y,r+d);g.arcTo(x-d,y-d,x+w,y-d,r+d);
          g.closePath();g.fillStyle=c;g.fill();
        };
        frame(20,'#e8ebe6');frame(16,'#646867');frame(11,'#172121');
        g.globalCompositeOperation='destination-out';frame(0,'#ffffff');g.globalCompositeOperation='source-over';
      }
      for(const x of [67,387])punch(x,158,215,429,30);
      punch(699,133,287,494,18);
      fill('#f8f5e9',6,7,660,8);
      fill('#1b2725',328,48,10,968);
      fill('#575d5b',0,1010,w,14);
      for(let i=0;i<13;i++)fill('#e8e7d5',26+i*51,1019,32,3);
    });
    const straps=part('station-strap-rail',256,g=>{
      g.clearRect(0,0,256,256);
      g.fillStyle='#445254';g.fillRect(0,13,256,14);g.fillStyle='#ece9dc';g.fillRect(0,15,256,6);
      g.fillStyle='#777d7b';g.fillRect(105,15,46,124);
      g.fillStyle='#b8af9d';g.fillRect(110,16,36,124);
      g.fillStyle='#444847';g.fillRect(114,90,28,24);
      g.lineJoin='round';g.lineCap='round';
      for(const [w,c] of [[24,'#53534e'],[18,'#c3c5be'],[11,'#f8f8ec']]){
        g.beginPath();g.moveTo(128,121);g.lineTo(61,216);g.lineTo(194,216);g.closePath();g.lineWidth=w;g.strokeStyle=c;g.stroke();
      }
    });
    return {key,straps};
  }

  const stockSkin=new Map();
  function train(f,y,line,plan,side) {
    const q=f.at(f.length/2);if(later(q.x,y,q.z,()=>train(f,y,line,plan,side)))return;
    if(!stockSkin.has(line))stockSkin.set(line,carriageMaterials(line));
    const {key,straps}=stockSkin.get(line);
    const {cars,length}=plan,half=length*.5;
    const trim={color:0xcfd3ce,gloss:.5},lining=0xe2e1d8,glass={tex:'glass',color:0x577472};
    const seat=line===3?0xa05347:line===7?0x486073:0x517d83;
    const paintLine=line===3?0xe47921:line===7?0x516440:0xc8a354;
    for(const [c,car] of cars.entries()) {
      const {at,rot,size,openings}=car,cs=Math.cos(rot),sn=Math.sin(rot);
      const P=(s,v,h)=>{const p=at(s,v*side);return [p.x,y+h,p.z]};
      const body=(s,v,h,w,d,t,m)=>box({...at(s,v*side),y:y+h,w:d,h:t,d:w*size/length,rotY:rot,mat:m});
      const panel=(l,r,v,low,high,mat,u0=0,u1=1)=>{
        K.quad(mat,[P(l,v,low),P(r,v,low),P(r,v,high),P(l,v,high)],[-cs*side,0,sn*side],
          [[u0,0],[u1,0],[u1,1],[u0,1]]);
      };
      // Roll the eave into the roof, and tuck the ribbed underbody inside the sill.
      body(0,0,-.36,length,2.88,.395,0x707675);
      body(0,0,-.66,length-.22,2.51,.32,0x2e393c);
      body(0,0,.032,length,2.87,.019,0x989a95);
      body(0,0,2.457,length,2.9,.132,0xced1c9);
      body(0,0,2.658,length-.1,2.5,.113,0xb4bdbe);
      const edge=[[1.475,2.404],[1.45,2.538],[1.382,2.635],[1.252,2.729]];
      for(const dir of [-1,1])for(let j=1;j<edge.length;j++){
        const [a,z]=edge[j-1],[b,t]=edge[j],angle=Math.atan2(a-b,t-z);
        K.quad(trim,[P(-half,dir*a,z),P(half,dir*a,z),P(half,dir*b,t),P(-half,dir*b,t)],
          [-cs*side*dir*Math.cos(angle),Math.sin(angle),sn*side*dir*Math.cos(angle)]);
      }
      for(const v of [-.977,.977]){
        body(0,v,2.362,length-.38,.274,.105,0xa5acac);
        body(0,v,2.348,length-.46,.168,.015,paint(0xf3f9eb));
        body(0,v*.76,1.994,length-.21,.023,.023,trim);
      }
      // One punched sheet for each pair of doors and one for the fixed windows;
      // a single thin tinted plane behind them keeps the cabin visible.
      panel(-half,half,1.436,.04,2.417,glass);
      body(0,-1.44,.04,length,.093,2.422,lining);
      body(0,-1.371,1.901,length-.04,.088,.21,0x878e87);
      let end=-half;
      for(const {ls} of openings){
        const L=ls-.725,R=ls+.725;
        const window=(start,stop)=>{
          const w=stop-start,s=(start+stop)/2;
          panel(start,stop,1.474,.036,2.425,key,.655,1);
          body(s,-1.378,.929,w*.8,.072,1.025,0x636766);
          body(s,-1.33,.986,w*.778,.033,.884,0x293536);
          // Longitudinal bench with inclined back and a cap rail.
          body(s,-1.088,.305,w-.09,.455,.145,seat);
          body(s,-1.289,.438,w-.08,.09,.48,seat);
          body(s,-1.09,.281,w-.09,.444,.027,trim);
          body(s,-1.198,.055,w-.13,.195,.235,0x606665);
          body(s,-1.219,1.904,w-.08,.427,.056,trim);
          for(const u of [start+.087,stop-.087]){
            body(u,-.906,.22,.035,.039,1.80,trim);
            body(u,-1.116,.722,.039,.42,.042,trim);
          }
          const count=Math.max(3,Math.round(w/.484));
          panel(start+.09,stop-.09,-.735,1.588,2.028,straps,0,count);
          panel(start+.09,stop-.09,.734,1.595,2.028,straps,0,count);
        };
        window(end,L);
        panel(L,R,1.447,.036,2.425,key,.003,.649);
        for(const u of [L,R])body(u,1.463,.021,.038,.075,2.41,0x555d61);
        body(ls,1.452,.009,1.46,.095,.067,trim);
        body(ls,1.471,2.408,1.487,.078,.062,0x35393c);
        body(ls,-1.356,.046,1.37,.083,2.231,0xb5bab4);
        for(const leaf of [-1,1]){
          body(ls+leaf*.314,-1.304,.953,.464,.027,1.025,0x253336);
          body(ls+leaf*.315,-1.286,.83,.469,.019,.058,paintLine);
        }
        body(ls,-1.306,.09,.019,.037,2.179,0x464e4d);
        body(ls,-1.336,2.191,1.362,.1,.139,paint(0xe6e1ca));
        if(ls===openings.at(-1).ls)window(R,half);
        end=R;
      }
      // Put a few waiting riders behind the glass. The cab itself is closed.
      for(const bank of c%3===1?[-4.76,.01,4.39]:[-.4,4.81]){
        const p=at(bank,-side*1.105);
        person(p.x,y+.046,p.z,{sit:true,rotY:rot-side*Math.PI/2,h:1.715,shirt:[0x364c5d,0x696559,0xc6c0ac,0x923c38][(c+Math.floor(Math.abs(bank)))%4]});
      }
      if(c%2===0){
        const p=at(-2.94,.38*side);
        person(p.x,y+.051,p.z,{rotY:rot+side*.364,h:1.69,shirt:c%4?0x333b44:0xa5aa9c});
      }
      for(const ax of [-6.1,6.1]){
        body(ax,0,-.954,2.4,2.38,.452,0x242b2d);
        for(const offset of [-.776,.776])body(ax+offset,0,-1.035,.493,2.49,.445,0x171b1d);
      }
      for(const dir of [-1,1]){
        const s=dir*(half-.024);
        body(s,0,.032,.051,2.91,2.401,0x939c9b);
        body(s-dir*.05,0,.07,.051,1.12,2.03,0x435251);
        if(dir<0?c!==0:c!==cars.length-1)continue;
        // Front windscreen and destination box visible from the end bridge.
        body(s+dir*.065,0,.895,.102,2.69,1.497,0x192528);
        body(s+dir*.143,0,.978,.098,2.497,1.022,0x34484d);
        body(s+dir*.172,0,.987,.05,.065,1.084,0x1e2726);
        body(s+dir*.085,0,.244,.139,2.759,line===9?.623:.251,paintLine);
        for(const v of [-1,1]){
          body(s+dir*.147,v,.347,.072,.473,.265,0x303637);
          body(s+dir*.191,v,.396,.053,.319,.151,paint(dir<0?0xffefbb:0xee3931));
          const A=P(s+dir*.237,v*.13,1.017),B=P(s+dir*.238,v*.945,1.462);
          beam(A,B,.018,0x20252a,6);
        }
        const p=at(s+dir*.15,0);
        K.sign(line+'호선   고속터미널',{...p,y:y+2.198,w:1.664,h:.229,rotY:rot+(dir<0?Math.PI:0),bg:'#141f25',fg:'#efa86a',pxPerM:130});
      }
      if(c<cars.length-1)body(half+(plan.step-length)/2,0,.13,plan.step-length+.04,2.382,2.302,0x31373a);
    }
  }
  // Quarried finishes. A block of independently cut tiles repeats,
  // with an independent cutting angle and a clear joint on each stone.
  function mineralCut(g,w,h,line){
    const image=g.getImageData(0,0,w,h);
    if(!image||image.data.length!==w*h*4)return;
    const r=K.rand(1700+line), field=new Float32Array(65536);
    for(let i=0;i<field.length;i++)field[i]=r()-.5;
    const mix=(a,b,t)=>a+(b-a)*t;
    function noise(u,v){
      const x=Math.floor(u),z=Math.floor(v);
      const a=u-x,b=v-z,i=x&255,j=(x+1)&255,k=(z&255)<<8,l=((z+1)&255)<<8;
      const f=a*a*(3-2*a);
      return mix(mix(field[i+k],field[j+k],f),mix(field[i+l],field[j+l],f),b*b*(3-2*b));
    }
    const colors={3:[167,163,157],331:[183,179,171],332:[179,173,161],333:[171,166,155],337:[180,176,170],7:[167,160,150],9:[198,200,198],1:[181,179,169],2:[187,184,176],4:[169,168,164],923:[192,186,179],924:[216,216,212]}[line];
    const n=line===9?6:4,tile=w/n;
    for(let row=0;row<n;row++)for(let col=0;col<n;col++){
      const a=6.28*r(),c=Math.cos(a),s=Math.sin(a),u=116*r(),v=116*r();
      const tint=(r()-.5)*(line===7?30:line===2?32:9);
      for(let z=Math.floor(row*tile);z<Math.floor((row+1)*tile);z++)for(let x=Math.floor(col*tile);x<Math.floor((col+1)*tile);x++){
        const dx=x-Math.floor(col*tile),dz=z-Math.floor(row*tile);
        const X=u+(dx*c+dz*s)/tile,Y=v+(dz*c-dx*s)/tile;
        const grain=r()-.5,cloud=noise(X*4,Y*6);
        let value=tint+grain*(line===9?39:23)+cloud*11;
        if(line===7||line===1||line===2||line===923||line===924){
          // Displaced mineral veins with a thin translucent calcite rim.
          const bend=cloud*.32+noise(X*11,Y*12)*.127+noise(X*28,Y*42)*.072+grain*.02;
          const vein=Math.abs(noise(X*1.95+bend,Y*4.01+bend)-.097);
          const seam=Math.abs(noise(X*8+bend,Y*9)-.12);
          value+=noise(X*2.4,Y*3.8)*46+noise(X*72,Y*81)*24;
          value+=Math.max(0,1-vein*25)*29-Math.max(0,1-Math.abs(vein-.075)*35)*19;
          value+=Math.max(0,1-seam*65)*27;
          if(line!==7){
            value*=line===1?.68:line===924?.365:.71;
            // Hairline grey seams, mostly visible at the polished arris.
            value-=Math.max(0,1-Math.abs(vein-.034)*75)*31;
            value+=noise(X*21,Y*26)*8+noise(X*62,Y*16)*7;
            if(line===2){
              // Pale and smoky striations across each honed marble tile.
              const fold=Y+noise(X*3,Y*2)*.21+noise(X*12,Y*21)*.047+grain*.018;
              const band=noise(X*1.97,fold*9.3);
              value+=band*45+noise(X*6.7,fold*42)*23;
              value-=Math.max(0,.163-Math.abs(band-.09))*104;
              value+=Math.max(0,.071-Math.abs(band-.175))*205;
            }
          }
        }else if(line===9){
          const fleck=r();if(fleck<.09)value+=fleck<.046?65:-67;
        }else value+=noise(X*64,Y*68)*21;
        if(dx===0||dz===0)value-=line===9?57:47;
        else if(dx===1||dz===1)value+=16;
        const idx=(x+z*w)*4;
        for(let t=0;t<3;t++)image.data[idx+t]=colors[t]+value;
        image.data[idx+3]=255;
      }
    }
    g.putImageData(image,0,0);
  }

  // Compact plan of the actual lighting bays. R is the diffuse pool with
  // contact shadows at the bases, G is the luminous tube. A reflected sight
  // line into this plan moves with the eye, without an additional scene pass.
  function deckStone(f,line,width,y,lamps,bases,height=3.04){
    const name='station-stone-'+line,plan=name+'-lighting';
    const T=K.THREE,first=f.points[0],last=f.points.at(-1);
    const D=Math.hypot(last[0]-first[0],last[1]-first[1]);
    const cs=(last[0]-first[0])/D,sn=(last[1]-first[1])/D;
    const length=D+50,extent=line===4?68:line===1?88:116;
    const bounds=K.polyBBox(f.poly(-width,width));
    if(!K.areaMayKeep(...bounds,y-.4,y+.1))return 'station-granite';
    K.texture(name,512,512,(g,w,h)=>mineralCut(g,w,h,line));
    K.texture(plan,1024,512,(g,w,h)=>{
      g.fillStyle='#550000';g.fillRect(0,0,w,h);
      g.scale(w/length,h/extent);g.translate(25,extent/2);
      g.transform(cs,-sn,sn,cs,0,0);g.translate(-first[0],-first[1]);
      const spot=(p,s,v)=>{
        g.save();g.translate(p.x,p.z);g.rotate(Math.atan2(p.uz,p.ux));g.scale(s,v);
      };
      g.globalCompositeOperation='lighter';
      for(const {p,length} of lamps){
        spot(p,length/2+2.35,4.23);
        const gradient=g.createRadialGradient(0,0,0,0,0,1);
        gradient.addColorStop(0,'#770000');gradient.addColorStop(.58,'#420000');gradient.addColorStop(1,'#000000');
        g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();
        spot(p,line===9?.451:length,line===9?length:.39);
        g.fillStyle='#00ea00';g.fillRect(-.499,-.47,.998,.94);g.restore();
      }
      g.globalCompositeOperation='source-over';
      for(const {p,r,depth=r} of bases){
        spot(p,r,depth);
        const grad=g.createRadialGradient(0,0,0,0,0,1);
        grad.addColorStop(0,'rgba(0,0,0,.92)');grad.addColorStop(.34,'rgba(0,0,0,.68)');grad.addColorStop(1,'rgba(0,0,0,0)');
        g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
      }
    },[1,1],{srgb:false,repeat:false});
    const stone=new T.MeshLambertMaterial({map:K.T.custom(name).tex});
    // The tall drums occupy only the east end. Approximate their broad
    // reflected highlights on the stone from the eye and cylinder axes.
    // This uses the positions of the load-bearing drums and no second pass.
    const drums=line===2?atrium7.piers.map(([x,z,r,short])=>
      'drumLight+=samplePier(point,ray,eye,vec4('+x+','+z+','+r+','+(short?'4.8':'7.6')+'));').join('\n'):'';
    const b4Gallery=line===924,b5Platform=line===9,diamonds=line===3;
    stone.customProgramCacheKey=()=>drums?'station-east-floor-'+drums:b4Gallery?'station-923-gallery':b5Platform?'station-923-platform':diamonds?'station-339-inlay':'station-deck-v1';
    stone.onBeforeCompile=shader=>{
      shader.uniforms.deckPlan={value:K.T.custom(plan).tex};
      shader.uniforms.deckHeight={value:height};
      shader.uniforms.deckPose={value:new T.Vector4(first[0],first[1],cs,sn)};
      const reflectance={1:.262,2:.231,3:.146,4:.185,923:.343,924:.397,7:.255,9:.512};
      shader.uniforms.deckScale={value:new T.Vector4(1/length,1/extent,y,reflectance[line])};
      shader.fragmentShader='uniform sampler2D deckPlan; uniform float deckHeight; uniform vec4 deckPose; uniform vec4 deckScale;\n'+shader.fragmentShader;
      if(drums)shader.fragmentShader=`
        vec3 samplePier(vec2 point,vec2 ray,float eye,vec4 pier){
          vec2 delta=pier.xy-point;
          float t=dot(delta,ray)/max(.005,dot(ray,ray));
          float h=t*eye;
          float flank=length(delta-t*ray)/pier.z;
          float mask=smoothstep(-.52,.16,h)*(1.-smoothstep(pier.w*.85,pier.w,h));
          mask*=1.-smoothstep(.71,1.32+max(0.,h)*.09,flank);
          float ring=1.-smoothstep(.04,.63,abs(h-2.64));
          float steel=1.-smoothstep(.1,.49,abs(flank-.44));
          return mix(vec3(.052,.061,.064),vec3(.54,.53,.49),steel*.29+ring*.7)*mask;
        }
      `+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 planXZ=vec2(vMapUv.x,-vMapUv.y);
        mat2 planRotation=mat2(deckPose.z,-deckPose.w,deckPose.w,deckPose.z);
        vec2 deckXY=planRotation*(planXZ-deckPose.xy);
        vec3 mineral=texture2D(map,deckXY*vec2(.416667,-.416667)).rgb;
        vec2 atlasOffset=vec2(25.0*deckScale.x,.5);
        vec2 atlasScale=vec2(deckScale.x,-deckScale.y);
        float shade=texture2D(deckPlan,deckXY*atlasScale+atlasOffset).r;
        ${diamonds?`
        // Stone inserts in the tile coordinates, so the dark corners share
        // grout and catch the same light as the surrounding floor.
        vec2 grid=vec2(deckXY.x,abs(deckXY.y));
        float aa=max(.001,fwidth(grid.x)*.52+fwidth(grid.y)*.52);
        float chain=abs(mod(grid.x+.535,1.07)-.535)+abs(grid.y-6.19);
        vec2 d=abs(mod(grid+1.2,2.4)-1.2);
        float tile=max(abs(d.x+d.y-.015),abs(d.x-d.y));
        float corner=(1.-smoothstep(.24-aa,.24+aa,tile))*smoothstep(6.72,6.89,grid.y);
        float inlay=1.-smoothstep(.524-aa,.524+aa,chain);
        mineral=mix(mineral,vec3(.061,.067,.067),max(corner,inlay)*min(1.,.28/aa));
        `:''}
        ${b5Platform?`
        float sx=deckXY.x;
        float middle=.0031*min(121.05,sx)-.00355*max(0.,sx-121.05);
        float lateral=abs(deckXY.y-middle);
        float d=abs(mod(sx-1.122+5.34,10.68)-5.34);
        float aa=max(.0003,fwidth(sx)*.54);
        float black=(1.-smoothstep(.085-aa,.085+aa,d))*min(1.,.16/aa);
        float trim=smoothstep(5.48,5.517,lateral)*(1.-smoothstep(13.963,14.01,lateral));
        mineral=mix(mineral,vec3(.042,.043,.045),black*trim);
        shade=min(1.0,shade*1.071);
        `:''}
        ${b4Gallery?`
        // Inlaid charcoal cross joints wrap around the open escalator wells.
        // Feather the stone cut with its screen derivative to avoid distant
        // shimmer. The offset unfolds the shallow bend at the station centre.
        float sx=deckXY.x;
        float centre=.0034*min(90.05,sx)-.0041*max(0.,sx-90.05);
        float vv=abs(deckXY.y-centre);
        float joint=abs(mod(sx-.163+3.03,6.06)-3.03);
        float edgeY=abs(vv-7.47);
        float ax=max(.002,fwidth(sx)*.6),ay=max(.002,fwidth(vv)*.6);
        float jointInk=(1.-smoothstep(.051-ax,.051+ax,joint))*min(1.,.095/ax);
        float sideInk=(1.-smoothstep(.071-ay,.071+ay,edgeY))*min(1.,.135/ay);
        float edging=(1.-smoothstep(.016-ay,.016+ay,abs(edgeY-.151)))*min(1.,.035/ay);
        float ink=max(jointInk, max(sideInk,edging*.691));
        mineral=mix(mineral,vec3(.095,.098,.094),ink);
        `:''}
        diffuseColor.rgb*=mineral*(.56+.61*shade);
        vec2 sight=planRotation*(planXZ-cameraPosition.xz);
        float eye=max(.7,cameraPosition.y-deckScale.z);
        vec2 ceiling=deckXY+sight*(deckHeight/eye);
        float polishFactor=clamp(.45+mineral.g*.73,.43,1.0);
        vec2 sampleUV=(ceiling+vec2(.035,.106)*(mineral.r-.3))*atlasScale+atlasOffset;
        float shine=texture2D(deckPlan,sampleUV,${b5Platform?'.23':'1.22'}).g;
        float grazing=length(sight)/(eye+.001);
      `).replace('#include <opaque_fragment>',`
        ${drums?`
        if(abs(planXZ.x-26.)<19. && abs(planXZ.y-142.)<19.){
          vec2 point=planXZ+(mineral.rg-vec2(.42))*vec2(.196,.095);
          vec2 ray=point-cameraPosition.xz;
          vec3 drumLight=vec3(0.);
          ${drums}
          outgoingLight=mix(outgoingLight,drumLight,(.245+.115*polishFactor)*smoothstep(.0,.047,drumLight.r));
        }`:''}
        outgoingLight+=vec3(1.0,.983,.95)*deckScale.w*shine*polishFactor*(.65+.35*shade)*(1.0-smoothstep(5.3,17.,grazing));
        #include <opaque_fragment>
      `);
    };
    K.material(name,stone);
    return name;
  }
  function platformServices(f,line,width,y,roofH,holes){
    const lamps=[],bases=[],bays=[];
    const rows=line===3?[7.8,14.1]:line===7?[6.44,10.03]:[6.19,11.73];
    for(const side of [-1,1]){
      for(let i=0;i<f.lengths.length-1;i++){
        const a=f.lengths[i],b=f.lengths[i+1];
        if(b-a<.3)continue;
        const n=Math.max(1,Math.round((b-a)/(line===9?3.332:4.32))),pitch=(b-a)/n;
        for(let j=0;j<n;j++)for(const row of rows){
          const s=a+(j+.5)*pitch,v=side*row;
          const len=line===9?1.538:pitch-(line===7&&row>10?.48:.064);
          if(line===9){
            if(row>10&&(Math.abs(s-67.7)<1.83||line9Banks.some(b=>s>b.lo-.55&&s<b.hi+.55)))continue;
          }else if(holes.length&&insideVoid(f,s,v,holes,Math.min(2.3,len*.5)))continue;
          lamps.push({p:f.at(s,v),s,v,length:len,i:j});
        }
      }
      if(line===9){
        for(const s of piers923){
          const v=side*8.823;
          platformPier9(f,s,v,y);bases.push({p:f.at(s,v),r:1.77});
        }
        for(const s of angled923)bases.push({p:f.at(s,side*14.31),r:5,depth:1.958});
        continue;
      }
      for(let s=8;s<f.length-5;s+=12.5){
        const v=side*11.6;
        if(line===3&&side===-1&&s>120&&s<140||insideVoid(f,s,v,holes,2.1))continue;
        bases.push({p:f.at(s,v),r:2.55});
        bays.push({s,v});
      }
    }
    const deck=deckStone(f,line,width,y,lamps,bases);
    for(const {s,v} of bays){
      if(line===7){
        const actual={tex:'station-cut-pier',gloss:.47};
        localBox(f,s,v,y,1.01,3.09,.932,actual,true);
        localBox(f,s,v,y,1.064,.229,.986,{color:0x313535,gloss:.46});
        localBox(f,s,v,y+.229,1.048,.034,.965,inox);
        localBox(f,s,v,y+3.027,1.059,.099,.984,0x777372);
        for(const h of [.822,1.389,1.958,2.527])localBox(f,s,v,y+h,1.015,.009,.938,0x68605a);
        if(Math.floor(s/12.5)%3===1){
          for(const dir of [-1,1]){
            const p=f.at(s+dir*.472,v);
            K.sign('⑦  '+(v>0?'내방 방면':'반포 방면'),{x:p.x,z:p.z,y:y+1.739,w:.88,h:.268,
              rotY:p.rot+(dir>0?0:Math.PI),bg:'#586333',fg:'#ffffff',pxPerM:158});
          }
        }
      }else if(s>=83&&s<=121){
        localBox(f,s,v,y,1.05,3.1,1.05,'station-stone-diagonal',true);
        localBox(f,s,v,y,1.075,.178,1.075,0x454340);
      }else column(f,s,v,y,line,3.09);
    }
    const fittings=()=>{
      const roof=y+roofH-.08,base=line===3?0x817c70:0x878889;
      for(const {s,v,length:L,i} of lamps){
        if(line===9){
          const B=(h,w,t,d,m,ds=0,dv=0)=>localBox(f,s+ds,v+dv,roof-h,w,t,d,m);
          B(.034,L+.104,.041,.497,0x989b9e);
          B(.039,L+.048,.012,.444,inox);
          B(.048,L,.012,.392,paint(0xfdffff));
          for(const d of [-1,1]){
            B(.056,L,.018,.016,0x8b8c8c,.202*d);
            B(.051,L,.009,.012,0xcfd2d2,.075*d);
          }
          if(i%3===2&&Math.abs(v)>9){
            B(.023,.594,.032,.548,0x848282,.708,1.134*Math.sign(v));
            for(let k=0;k<11;k++)B(.029,.521,.014,.022,0x474b50,.47+.047*k,1.134*Math.sign(v));
          }
          if(i%4===1&&Math.abs(v)<9){
            const p=f.at(s-1.1,v);
            K.cyl({x:p.x,z:p.z,y:roof-.036,r:.076,h:.05,seg:12,mat:0xbdbec3,solid:false});
            K.cyl({x:p.x,z:p.z,y:roof-.055,r:.046,h:.022,seg:12,mat:0x7f8586,solid:false});
          }
          continue;
        }
        // Steel trough, folded sides, two tubes and their ceramic sockets.
        localBox(f,s,v,roof-.095,.398,.106,L,base);
        localBox(f,s,v,roof-.103,.326,.012,L-.051,0xd6dddc);
        for(const side of [-1,1]){
          localBox(f,s,v+side*.187,roof-.129,.024,.046,L,inox);
          localBox(f,s,v+side*.073,roof-.132,.058,.036,L-.127,paint(line===3?0xe4f7ff:0xfafffb));
          localBox(f,s+side*(L/2-.055),v,roof-.14,.362,.042,.069,0x777978);
        }
        if(line===3){
          localBox(f,s,v+.306,roof-.074,.065,.076,L,0x928c80);
          for(const ds of [-L/4,0,L/4])localBox(f,s+ds,v,roof-.137,.326,.032,.025,0xadb2b1);
        }
        if(i%3===1){
          const t=v+Math.sign(v)*.84;
          localBox(f,s,t,roof-.043,.568,.055,.382,0x777979);
          localBox(f,s,t,roof-.045,.482,.035,.324,0x30363a);
          for(let j=-4;j<=4;j++)localBox(f,s+j*.035,t,roof-.055,.486,.022,.009,0xa3a8a6);
        }
        if(i%5===2){
          const p=f.at(s-1.1,v-.86);
          K.cyl({x:p.x,z:p.z,y:roof-.064,r:.093,h:.065,seg:12,mat:0xd1d1c9,solid:false});
          K.cyl({x:p.x,z:p.z,y:roof-.089,r:.064,h:.025,seg:12,mat:0x8c9290,solid:false});
        }
      }
    };
    const p=f.at(f.length/2);
    if(!later(p.x,y,p.z,fittings))fittings();
    return deck;
  }
  // Line 9. The branch hall ends where the low ceiling above the screen
  // doors begins. Its cross section is fitted to the game stair and lift.
  // Clipping each folded face lets the ribs die into the oblique shaft
  // instead of omitting an entire arch when one corner touches the stair.
  function vault9(f,y,width) {
    const m=f.at(0),start=-8,end=31,span=10.02,pitch=3.25;
    const led=paint(0xf9fbff),diffuser=paint(0xfffcf0),grey=0x979a9b;
    const satin={tex:'metal',color:0xd4d6d7},dark=0x545759;
    const P=(s,v,h)=>{
      const p=f.at(s,v);
      return [p.x,y+h,p.z];
    };
    const N=(s,v,h)=>[s*m.ux+v*m.nx,h,s*m.uz+v*m.nz];
    const arch=v=>8.66-4.39*(v/span)**2;
    const edge=(a,idx,k,positive)=>{
      const out=[];
      for(let i=0;i<a.length;i++){
        const u=a[i],v=a[(i+1)%a.length];
        const x=positive?u[idx]>=k:u[idx]<=k,z=positive?v[idx]>=k:v[idx]<=k;
        if(x)out.push(u);
        if(x===z)continue;
        const t=(k-u[idx])/(v[idx]-u[idx]);
        if(t>.000001&&t<.999999)out.push(u.map((n,j)=>n+(v[j]-n)*t));
      }
      return out;
    };
    const face=(mat,p,n,uv)=>{
      const inv=1/Math.hypot(...n);n=n.map(x=>x*inv);
      if(p.every(q=>q[2]<=-136)||p.every(q=>q[2]>=-128)||p.every(q=>q[0]>=30)){
        K.quad(mat,p,n,uv);
        return;
      }
      const tex=uv||[[0,0],[1,0],[1,1],[0,1]];
      let poly=p.map((q,i)=>q.concat(tex[i]));
      for(const [idx,k,side] of [[0,30,true],[2,-136,false],[2,-128,true]]){
        const cut=edge(poly,idx,k,side);
        for(let i=1;i<cut.length-1;i++){
          const t=[cut[0],cut[i],cut[i+1]];
          K.triangle(mat,t.map(q=>q.slice(0,3)),n,t.map(q=>q.slice(3)));
        }
        poly=edge(poly,idx,k,!side);
        if(poly.length<3)return;
      }
    };
    // Each panel has a wash of light on its return and a thin seam along
    // the centre. The slotted luminaires have separate emitting faces.
    const key='station-923-ceiling-bay';
    K.texture(key,512,256,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,w,0);
      for(const [u,c] of [[0,'#646469'],[.091,'#bdbcb8'],[.153,'#f8f6f0'],[.313,'#e0ded9'],
        [.498,'#ccccc9'],[.69,'#e0ded9'],[.852,'#f8f6f0'],[.934,'#aeada9'],[1,'#67696c']])grad.addColorStop(u,c);
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      g.fillStyle='rgba(42,47,50,.23)';g.fillRect(w/2,0,1.5,h);g.fillRect(0,0,w,1);
      g.fillStyle='rgba(255,255,255,.67)';g.fillRect(w/2+1.5,0,1.5,h);g.fillRect(0,1,w,1);
    });
    const rib='station-923-rib';
    K.texture(rib,128,256,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,w,0);
      for(const [u,c] of [[0,'#b2b2b2'],[.035,'#e7e6e4'],[.15,'#b6b4b7'],[.56,'#d3d2cf'],[.932,'#bcbcc0'],[1,'#f7f6f0']])grad.addColorStop(u,c);
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      g.fillStyle='#86878a';g.fillRect(0,0,w,1);
      for(const x of [8,w-8])for(const z of [6,h-6]){
        g.fillStyle='#97989a';g.beginPath();g.arc(x,z,2.1,0,2*Math.PI);g.fill();
      }
    });
    const steps=28,cutouts=[[9,-136,30,-128]];
    // The back shell closes all seams. There is no low platform slab
    // behind the vault and no ceiling across the escalator tunnel.
    const plan=(s0,s1,v0,v1)=>[[s0,v0],[s1,v0],[s1,v1],[s0,v1]].map(([s,v])=>{
      const p=f.at(s,v);return [p.x,p.z];
    });
    cutSlab(plan(start,end,-width,width),y+8.947,cutouts,
      {mat:'concrete',under:0x808486,walk:false,edge:false,ceil:false,thick:.14});
    function soffit(c,d,h,k){
      let tile=plan(start,end,c,d);
      for(const [axis,limit,greater] of [[0,30,true],[1,-136,false],[1,-128,true]]){
        const part=split(tile,axis,limit,greater);
        if(part.length>=3&&Math.abs(K.polyArea(part))>.00001){
          const heights=part.map(([x,z])=>y+h+(k-h)*(((x-m.x)*m.nx+(z-m.z)*m.nz)-c)/(d-c));
          K.phys.addCeiling(part,heights[0],{heights});
        }
        tile=split(tile,axis,limit,!greater);
        if(tile.length<3)return;
      }
    }
    for(let j=0;j<steps;j++){
      const v0=span*(2*j/steps-1),v1=span*(2*(j+1)/steps-1),h0=arch(v0),h1=arch(v1);
      const n=N(0,(h1-h0)/(v1-v0),-1);
      soffit(v0,v1,h0,h1);
      function shell(mat,a,b,offset,tex){
        face(mat,[P(a,v0,h0+offset),P(b,v0,h0+offset),P(b,v1,h1+offset),P(a,v1,h1+offset)],n,tex);
      }
      shell(key,start,end,0,[[0,j/2],[12,j/2],[12,(j+1)/2],[0,(j+1)/2]]);
      for(const s of [start,end]){
        const normal=N(s===start?1:-1,0,0);
        const edge=s===start?start+.014:end-.051;
        const depth=s===start?4.15:3.19;
        face('station-923-panels',[P(edge,v0,depth),P(edge,v1,depth),P(edge,v1,h1+.025),P(edge,v0,h0+.025)],normal,
          [[j/4,0],[(j+1)/4,0],[(j+1)/4,(h1+.025-depth)/3.24],[j/4,(h0+.025-depth)/3.24]]);
      }
      for(let i=0;i<=12;i++){
        const s=start+pitch*i,a=Math.max(start,s-.218),b=Math.min(end,s+.218);
        shell(rib,a,b,-.362);
        for(const [x,side] of [[a,-1],[b,1]]){
          if(x===start||x===end)continue;
          face(0xb8b7b5,[P(x,v0,h0-.362),P(x,v1,h1-.362),P(x,v1,h1+.005),P(x,v0,h0+.005)],N(side,0,0));
          const x0=x+.014*side,x1=x+.102*side;
          shell(satin,x,x+.134*side,-.145);
          if(j>1&&j<steps-2)shell(diffuser,x0,x1,-.153);
          if(j===4||j===steps-5||j===13||j===14){
            shell(0x908f8a,x+.135*side,x+.409*side,-.087);
            shell(led,x+.164*side,x+.376*side,-.092);
          }
        }
      }
    }
    // The pitched soffit still has five metres of open hall below it at
    // the platform end. Close that trapezoid up to the actual incline.
    const stop=end-.051;
    const gap=z=>(z-f.at(stop).z)/m.nz;
    const va=gap(-128),vb=gap(-136);
    function height(v){return B1-.938-f.at(stop,v).x*.5-y;}
    const ha=height(va),hb=height(vb);
    K.quad('station-923-panels',[P(stop,va,3.191),P(stop,vb,3.191),
        P(stop,vb,hb+.008),P(stop,va,ha+.008)],N(-1,0,0),
      [[0,0],[(vb-va)/3.3,0],[(vb-va)/3.3,(hb-3.19)/3.24],[0,(ha-3.19)/3.24]]);
    const branchSign=Object.create(f);
    branchSign.height=3.067;
    directions(branchSign,y+.192,'9-branch',[[30.78,
      [[-1,'사평 · 중앙보훈병원','Sapyeong · VHS Medical Center','9'],[1,'신반포 · 개화','Sinbanpo · Gaehwa','9']],
      [[0,'나가는 곳','Exit','exit'],[0,'환승 통로','Transfer','37']],0,7.29]]);
    // Curved duct casings above the side aisles. Joints wrap around the
    // drum and finish behind the indirect linear fixture, not at eye level.
    const lamps=[],bases=[];
    for(const side of [-1,1]){
      const inner=span*side,rail=side*10.81;
      const aisle=(v,h,w,t,mat)=>localBox(f,11.5,v,y+h,w,t,39,mat);
      const base=4.148;
      K.phys.addCeiling(plan(start,end,inner,side*width),y+base);
      aisle(side*((span+width)/2),base,width-span,.511,'station-grid');
      aisle(side*13.935,3.923,1.694,.22,0xb3b9bc);
      aisle(side*13.145,3.898,.147,.061,led);
      aisle(side*13.018,3.987,.194,.084,0x9b9fa2);
      aisle(side*10.304,3.91,.741,.749,0x8c9092);
      aisle(side*10.047,4.173,.182,.164,satin);
      aisle(side*9.95,4.238,.073,.076,diffuser);
      aisle(side*11.814,3.916,.775,.18,dark);
      aisle(side*11.7,3.886,.541,.11,led);
      const casing=(a,b,r,cuff)=>{
        for(let k=0;k<12;k++){
          const t0=(k/12-.5)*Math.PI,t1=((k+1)/12-.5)*Math.PI;
          const Q=(s,t)=>P(s,rail+r*Math.sin(t),4.098-r*Math.cos(t));
          const mid=(t0+t1)*.5;
          face(cuff?dark:(k===3||k===8?0xb9bbbc:0xc6c8c8),
            [Q(a,t0),Q(b,t0),Q(b,t1),Q(a,t1)],N(0,Math.sin(mid),-Math.cos(mid)));
        }
      };
      casing(start,end,.718,false);
      for(let i=0;i<24;i++){
        const s=start+i*pitch/2;
        casing(s,s+.032,.728,true);
        localBox(f,s+.821,side*12.257,y+3.942,.034,.155,.03,satin);
        if(i%2===0){
          const lamp=s+pitch*.5;
          localBox(f,lamp,side*12.602,y+4.118,.241,.03,.793,0x898f95);
          localBox(f,lamp,side*12.602,y+4.105,.181,.013,.742,led);
          lamps.push({p:f.at(lamp,side*11.712),length:3.14});
          lamps.push({p:f.at(lamp,side*4.92),length:.566});
        }
      }
      const p=f.at(23,side*8);
      bases.push({p,r:1.937});
      const h=arch(8);
      K.cyl({x:p.x,z:p.z,y:y+3.87,r:.339,h:h-3.57,seg:20,mat:satin,solid:false});
      for(const [dh,r,t,mat] of [[3.839,.413,.079,dark],[3.91,.394,.13,satin],[h-.418,.371,.153,satin]])
        K.cyl({x:p.x,z:p.z,y:y+dh,r,h:t,seg:20,mat,solid:false});
    }
    // A square lintel resolves the transition between the sloped escalator
    // ceiling and the much higher arch. This is also the sign suspension.
    const X=30,top=y+8.83,low=y+4.52;
    K.quad('station-923-panels',[[X,low,-136],[X,low,-128],[X,top,-128],[X,top,-136]],
      [1,0,0],[[0,0],[2.4,0],[2.4,1.37],[0,1.37]]);
    for(const z of [-135.919,-128.081]){
      const v=-(z+142-12*43/113.16)/Math.hypot(1,43/113.16);
      const head=arch(v);
      box({x:30.06,z,y:low,w:.148,h:head-4.516,d:.185,mat:satin});
      box({x:30.148,z,y:low,w:.032,h:head-4.517,d:.053,mat:led});
    }
    box({x:31.737,z:-132,y:y+4.442,w:3.477,h:.244,d:8.11,mat:'station-grid',side:0xa6abab});
    box({x:33.476,z:-132,y:y+4.418,w:.083,h:.126,d:8.118,mat:0x5a5f62});
    K.phys.addCeiling(rect(30,-136,33.48,-128),y+4.442);
    for(const z of [-135.91,-128.09]){
      box({x:31.832,z,y:y+4.38,w:3.24,h:.063,d:.064,mat:led});
    }
    // Keep the new walking surface level with the established B4 floor.
    // The upper finish is continuous across the two old platform seams.
    const ground=frame([[f.at(start).x,f.at(start).z],[f.at(end).x,f.at(end).z]],true);
    const surface=deckStone(ground,923,width,y,lamps,bases,3.91);
    K.slab(plan(start,end,-width,width),y,{mat:surface,under:'concrete',thick:.28});
    for(const s of [-6.34,.16,6.66,13.16,19.66,26.16,30.24]){
      localBox(f,s,0,y+.0098,width*2-.031,.005,.133,0x575858);
      localBox(f,s+.105,0,y+.0098,width*2-.031,.005,.013,0xbcbcbb);
    }
    for(const v of [-10.311,10.311]){
      localBox(f,11.5,v,y+.015,.159,.004,38.989,0x575858);
      localBox(f,11.5,v+.146,y+.015,.037,.004,38.989,0x747877);
    }
  }
  // Official station diagram (Metro9, 4123): two distinct platform sides
  // beneath a common transfer deck. W9 keeps its original B4 landing.
  // The long axis follows the two straight OSM segments. Never straddle
  // their mitre with a bank of escalators, which must stay perfectly rigid.
  const line9Banks=[],line9Holes=[],platformRun=12.8;
  const quad9=(s0,s1,v0,v1)=>[[s0,v0],[s1,v0],[s1,v1],[s0,v1]].map(([s,v])=>{
    const p=l9.at(s,v);return [p.x,p.z];
  });
  for(const [s,dir] of [[37.4,1],[109.26,-1],[165,1]])for(const side of [-1,1]){
    const end=s+dir*platformRun,lo=Math.min(s,end),hi=Math.max(s,end);
    const centre=side*10.81;
    const core={s,end,lo,hi,dir,centre,side};
    line9Banks.push(core);
    line9Holes.push(quad9(lo,hi,centre-2.79,centre+2.79));
  }
  const line9Voids=line9Holes.map(c=>K.polyBBox(c));
  // Exact intersections with the southern face. Both corridors terminate on
  // the same mitred edge as the gallery rather than running into its floor.
  const south9=l9.edge(-14.8);
  function curb9(x){
    const j=x>=south9[1][0]?0:1;
    const [a,b]=south9[j],[c,d]=south9[j+1];
    return [x,b+(d-b)*(x-a)/(c-a)];
  }
  const southOpenings9=[[33.4,38.6],[-33,-25],[-79,-66.5]].map(([a,b])=>{
    const [x,z]=curb9((a+b)/2);
    return {x,z,w:Math.hypot(b-a,curb9(b)[1]-curb9(a)[1])};
  });
  function approaches9(f,y){
    const doors=[[-33,-25,-87,-29],[-79,-66.5,-76.5,-69]];
    const lightSteel={tex:'metal',color:0xc3c8c9};
    for(const [a,b,end,x] of doors){
      const [L,R]=[curb9(a),curb9(b)],elevator=a< -60;
      const finish='station-923-gallery-enamel';
      const patch=[L,R,[b,end],[a,end]],z=curb9(x)[1];
      K.slab(patch,y,{mat:'station-granite',thick:.24,edge:false});
      K.slab(patch,y+3.32,{mat:'concrete',under:'station-grid',walk:false,thick:.12});
      for(const [x0,z0] of [L,R])K.wall(x0,z0,x0,end,y,y+3.32,{mat:finish,thick:.18});
      if(elevator)K.wall(a,end,b,end,y,y+3.32,{mat:finish,thick:.18});
      const passage=frame([[x,end],[x,z]],true);
      passage.height=3.29;
      for(let i=1.73;i<passage.length-1;i+=3.1){
        for(const u of [-1.924,1.924]){
          if(elevator&&i>4.8&&u<0)continue;
          light(passage,i,u,y+3.08,1.842);
        }
      }
      const dx=R[0]-L[0],dz=R[1]-L[1],len=Math.hypot(dx,dz);
      const rotation=Math.atan2(-dz,dx);
      const beamAt=(offset,h,t,d,mat)=>{
        box({x:(a+b)/2+Math.sin(rotation)*offset,z:(R[1]+L[1])/2+Math.cos(rotation)*offset,y:y+h,
          w:len+.172,d,h:t,rotY:rotation,mat});
      };
      beamAt(0,3.136,.192,.297,0x778088);
      beamAt(-.132,3.106,.036,.062,paint(0xf7ffff));
      beamAt(-.136,3.27,.028,.068,lightSteel);
      for(const [x1,z1] of [L,R]){
        box({x:x1,y,z:z1,w:.287,h:3.2,d:.305,rotY:rotation,mat:lightSteel});
        box({x:x1,y,z:z1,w:.306,h:.227,d:.314,rotY:rotation,mat:0x57606a});
      }
      const inbound=[[0,'9호선 타는 곳','Tracks','9']];
      const outbound=elevator?[[1,'환승 승강기','Elevator','37']]:[[1,'갈아타는 곳','Transfer','37']];
      // Looking south the transfer passage and the lift turn to the right.
      directions(passage,y,elevator?'923-lift':'923-transfer',[[passage.length-2.28,inbound,outbound,0,elevator?3.61:5.42]]);
      K.zone({name:elevator?'고속터미널역 환승 승강기':'고속터미널역 9호선 환승통로',sub:'3 · 7호선 환승',floor:'B4',
        poly:patch,y0:y,y1:y+3.211,priority:4});
    }
    const A=f.at(80.22,1.489),B=f.at(122.23,1.489);
    guideCourse([A,{x:-29,z:-103},{x:-29,z:-83.3},{x:-42.11,z:-83.3}],y);
    guideCourse([B,{x:-69,z:-90},{x:-69,z:-79.7},{x:-75.124,z:-79.7}],y);
  }
  // Two rows of signs at the landings share their atlas between all six
  // flights. A separate pair of transverse signs hangs below the trusses.
  function hallSigns9(f,y){
    const way=(v,arrow)=>v>0
      ?[arrow,'신반포 · 김포공항 · 개화','Sinbanpo · Gimpo Int’l Airport · Gaehwa','9']
      :[arrow,'사평 · 올림픽공원 · 중앙보훈병원','Sapyeong · Olympic Park · VHS Medical Center','9'];
    const out=d=>[d,'나가는 곳','Way out','exit'];
    const change=d=>[d,'갈아타는 곳','Transfer','37'];
    const main=[],east=[],sides=[],down=[];
    const track=d=>[d,'타는 곳','Tracks','9'];
    for(const {s,dir,side,end,centre} of line9Banks){
      const up=[out(0),change(0)],go=[way(side,2)],next=[way(side,0)];
      const top=[s-dir*1.063,go,next,centre,5.116];
      const bottom=[end+dir*.52,up,[way(side,2)],centre,5.119];
      if(dir<0)[top[1],top[2]]=[top[2],top[1]];
      if(dir>0)[bottom[1],bottom[2]]=[bottom[2],bottom[1]];
      (s<46?east:sides).push(top);
      down.push(bottom);
      for(const flip of [-1,1]){
        const v=centre+dir*flip*1.846;
        const lamp=paint(flip>0?0x64efab:0xff443c);
        for(const [start,level,k] of [[s,B4,-1],[end,B5,1]]){
          const u=start+dir*k*.41,slot=v-dir*flip*.811;
          localBox(f,u,slot,level+.034,.172,.863,.208,0x44494b);
          localBox(f,u,slot,level+.89,.18,.086,.219,inox);
          localBox(f,u,slot,level+.082,.184,.071,.218,0xdeb539);
          localBox(f,u+dir*k*.105,slot,level+.754,.12,.114,.018,level===B4?lamp:paint(flip<0?0x64efab:0xff443c));
        }
      }
    }
    const both=[[way(-1,-1),way(1,1)],[way(1,-1),way(-1,1)]];
    east.push([33.53,both[0],[out(0),change(0)],0,8.24]);
    // Anchor the hangers to the actual arch rather than to a false flat lid.
    for(const [s,A,B] of [
      [63.71,[[-1,'승강기','Elevator'],change(0),[1,'승강기','Elevator']],[out(0),track(0)]],
      [81.057,[change(-1),track(0)],[out(0),change(1)]],
      [113.16,[change(0),track(0)],both[1]],
      [126.78,[change(-1),track(0)],[track(0),change(1)]],
      [160.72,both[0],[track(0),change(0),out(0)]]
    ]){
      main.push([s,A,B,0,7.62]);
      const P=(v,h)=>{const p=f.at(s,v);return [p.x,y+h,p.z];};
      for(const side of [-1,1]){
        const v=side*2.751;
        beam(P(v,4.206),P(v,7.785),.018,0x737b81,6);
        beam(P(v,4.244),P(side*3.575,4.829),.013,0x717c7f,6);
        beam(P(side*3.575,4.804),P(side*3.575,7.62),.012,0x737b81,6);
      }
      localBox(f,s,0,y+4.202,7.23,.08,.073,inox);
    }
    const board=(key,boards,h,level=y)=>directions({at:f.at,height:h},level,'923-'+key,boards);
    board('upper',east,4.669);
    board('branches',sides,4.284);
    board('gallery',main,4.301);
    board('lower',down,3.17,B5);
  }

  // Blue-white spill from the high perimeter slot, with a darker shadow
  // at the skirting. The courses stay aligned across the transfer portals.
  function galleryMaterial9(){
    const key='station-923-gallery-enamel';
    K.texture(key,768,768,(g,w,h)=>{
      const tint=g.createLinearGradient(0,0,0,h);
      for(const [t,c] of [
        [0,'#778b9c'],[.166,'#8f98a4'],[.24,'#f9ffff'],[.263,'#eaf5ff'],
        [.39,'#ccdff8'],[.72,'#c2cbd7'],[.911,'#b1b2b1'],[1,'#85878a']
      ])tint.addColorStop(t,c);
      g.fillStyle=tint;g.fillRect(0,0,w,h);
      const r=K.rand(92304);
      for(let j=0;j<7;j++)for(let i=0;i<4;i++){
        const x=i*w/4,q=j*h/7;
        g.fillStyle='rgba(52,60,70,'+(.03*r())+')';g.fillRect(x,q,w/4,h/7);
        g.fillStyle='#535964ad';g.fillRect(x,q,w/4,1.43);g.fillRect(x,q,1.31,h/7);
        g.fillStyle='#ffffffa8';g.fillRect(x,q+1.62,w/4,1.04);
        g.fillRect(x+1.37,q,1.01,h/7);
      }
      g.fillStyle='#565c64';g.fillRect(0,h-34,w,34);
      g.fillStyle='#949b9f';g.fillRect(0,h-32,w,5);
      g.fillStyle='#242a2f';g.fillRect(0,h-4,w,4);
    },[4.72,4.84]);
    return key;
  }
  function glassEnd9(f,y,turn,end){
    const key='station-923-arch-glass';
    K.texture(key,512,512,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,w,h);
      grad.addColorStop(0,'#94a8ac');grad.addColorStop(.46,'#bccdd1');grad.addColorStop(1,'#c4cfcf');
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const x=w/2*i,v=h/2*j;
        g.fillStyle='#788287';g.fillRect(x,v,256,2);g.fillRect(x,v,2,256);
        g.fillStyle='#e9f3f4';g.fillRect(x,v+2,256,1);g.fillRect(x+2,v,1,256);
        for(const u of [11,246])for(const z of [13,243]){
          g.fillStyle='#626b6c';g.beginPath();g.arc(x+u,v+z,3.43,0,Math.PI*2);g.fill();
          g.fillStyle='#eef5fa';g.fillRect(x+u-1,v+z-2,2,2);
        }
      }
    },[2.39,2.43]);
    for(const s of [46.25,end]){
      const dir=s===end?-1:1;
      localBox(f,s+dir*.14,0,y+4.301,17.18,.183,.19,0x99a2aa);
      localBox(f,s+dir*.232,0,y+4.418,17.21,.031,.108,paint(0xe0efff));
      if(s===end){
        const q=f.at(end-.118);
        const {b,plate}=fixtureFace({...q,rot:q.rot+Math.PI/2},y,1);
        b(0,.034,0,2.668,.055,2.901,0x596067);
        for(const d of [-1,1]){
          b(d*.641,.067,.083,1.259,.053,2.743,inox);
          b(d*.641,.092,1.425,.596,.014,.588,0x4f5d60);
          b(d*.641,.106,1.465,.513,.011,.503,0x1d262d);
          b(d*.147,.153,.82,.053,.105,.523,0x585e60);
          for(let i=0;i<8;i++)b(d*.641,.105,.184+.044*i,.933,.031,.017,0x4a4a4b);
        }
        b(0,.073,2.861,2.693,.173,.033,paint(0xf3ffff));
        plate(0,.106,2.336,1.417,.264,'관계자 외 출입금지','#713735','#fffffb');
      }
    }
    // Diffusers are behind the luggage and sign line. No geometry bridges
    // the openings in either side wall at walking height.
    for(const [a,b] of [[31,turn],[turn,end]]){
      for(const side of [-1,1]){
        const at=(v,h,w,t,m)=>localBox(f,(a+b)/2,side*v,y+h,w,t,b-a+.016,m);
        at(14.44,3.654,.476,.161,0x95a1a8);
        at(14.52,3.626,.207,.03,paint(0xf4ffff));
        at(14.207,3.688,.038,.053,paint(0xe8fbff));
        at(14.677,3.561,.033,.088,0x99a6b2);
      }
    }
  }

  function galleryPaths9(f,y,turn){
    const point=(s,v)=>f.at(s,v);
    const run=(level,...nodes)=>guideCourse(nodes.map(([s,v])=>point(s,v)),level);
    const trunk=1.8,aisle=6.235;
    const main=[34.43,67.7,80.22,112.23,turn,122.23,162.03];
    guideCourse([27.31,...main,162.35].map(s=>point(s,trunk)),y,5);
    approaches9(f,y);
    for(const side of [-1,1]){
      const along=[52.64,67.7,94.02,turn,180.24];
      guideCourse(along.map(s=>point(s,side*aisle)),B5,3);
      // The two lift landings have their own warning mat in the door frame.
      run(y,[67.7,trunk+side*.31],[67.7,side*10.319]);
      run(B5,[67.7,side*(aisle+.31)],[67.7,side*10.319]);
      for(const {s,end,dir,centre} of line9Banks){
        if(centre*side<0)continue;
        const x=s-2.97*dir,b=end+2.44*dir;
        run(y,[x,trunk+.315*side],[x,centre],[s-1.012*dir,centre]);
        run(B5,[b,side*(aisle+(dir>0?0:.315))],[b,centre],[end+1.025*dir,centre]);
        if(dir>0)localBox(f,b,side*aisle,B5+.025,.692,.019,.699,'station-tactile');
      }
    }
  }

  // Station names and express stops from the Metro9 station selector, in
  // increasing order. The graphic is redrawn for the width of the lightbox.
  function line9Diagram(side){
    const key='station-923-express-diagram-'+side;
    const stops='개화 김포공항 공항시장 신방화 마곡나루 양천향교 가양 증미 등촌 염창 신목동 선유도 당산 국회의사당 여의도 샛강 노량진 노들 흑석 동작 구반포 신반포 고속터미널 사평 신논현 언주 선정릉 삼성중앙 봉은사 종합운동장 삼전 석촌고분 석촌 송파나루 한성백제 올림픽공원 둔촌오륜 중앙보훈병원'.split(' ');
    const express=new Set([902,905,907,910,913,915,917,920,923,925,927,929,930,933,936,938]);
    K.texture(key,2048,512,(g,w,h)=>{
      const ink='#303436',local='#a6926c',red='#bd403d',paper='#f9f9f4';
      function box(x,z,a,b,c){g.fillStyle=c;g.fillRect(x,z,a,b);}
      function text(t,x,z,size,colour,align='center',weight=600){
        g.font=weight+' '+size+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
        g.textAlign=align;g.textBaseline='middle';g.fillStyle=colour;g.fillText(t,x,z);
      }
      function dot(x,z,r,c){
        g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,2*Math.PI);g.fill();
      }
      box(0,0,w,h,paper);box(0,0,w,76,ink);
      dot(53,38,29,local);text('9',53,40,42,'white');
      text('9호선 노선 안내',103,40,34,'white','left');
      text('Line 9   •   Local and express services',397,43,23,'#d7dbde','left',500);
      text('923   고속터미널',w-298,40,31,'#ffdc83','right');
      text('Express Bus Terminal',w-27,43,22,'#ffffff','right',500);
      const first=122,gap=(w-first-54)/37,X=i=>first+gap*(side>0?i:37-i);
      box(first,289,gap*37,17,local);
      box(Math.min(X(1),X(37)),355,gap*36,12,red);
      text('일반',56,299,26,ink);text('급행',56,362,26,red);
      for(let i=0;i<stops.length;i++){
        const name=stops[i],code=901+i,x=X(i),here=code===923;
        if(here){
          box(x-24,86,48,194,ink);
          box(x-3,296,6,66,ink);
          dot(x,297,20,ink);dot(x,361,18,ink);
        }
        for(let k=0;k<name.length;k++)
          text(name[k],x,241-(name.length-1-k)*25,25,here?'white':ink);
        text(String(code),x,268,16,here?'#ffe9b7':'#656963');
        dot(x,297,14,local);dot(x,297,9,here?ink:paper);
        if(!express.has(code))continue;
        dot(x,361,13,red);dot(x,361,8,here?ink:paper);
      }
      const x=X(22);
      g.beginPath();g.moveTo(x,382);g.lineTo(x-12,399);g.lineTo(x+12,399);g.closePath();g.fillStyle=ink;g.fill();
      text('현위치',x,422,25,ink);text('You are here',x,452,19,ink);
      box(0,h-17,w,17,local);
      const west=['신반포 · 김포공항 · 개화','Sinbanpo    Gimpo Int’l Airport    Gaehwa'];
      const east=['사평 · 올림픽공원 · 중앙보훈병원','Sapyeong    Olympic Park    VHS Medical Center'];
      const [l,r]=side>0?[west,east]:[east,west];
      for(const [x,align,t,e] of [[67,'left','←  '+l[0],l[1]],[w-54,'right',r[0]+'  →',r[1]]]){
        text(t,x,425,32,ink,align);text(e,x,461,21,'#56646b',align,500);
      }
    },[1,1],{repeat:false});
    K.material(key,new K.THREE.MeshBasicMaterial({map:K.T.custom(key).tex,toneMapped:false}));
    return key;
  }
  function lightbox9(f,s,side,y,key){
    const q=f.at(s,side*14.61),{b,face}=fixtureFace(q,y,side);
    b(0,0,.646,5.66,.137,1.576,0x58646c);
    b(0,.067,.689,5.583,.037,1.495,0x191d21);
    face(0,.094,.742,5.487,1.372,key);
    for(const m of [-1,1]){
      b(0,.079,1.424+m*.761,5.63,.065,.039,inox);
      b(m*2.804,.083,.654,.043,.042,1.557,inox);
      for(const h of [.848,1.446,2.008])b(m*2.806,.111,h,.021,.012,.021,0x3c4241);
    }
    b(0,.101,.717,5.49,.035,.016,paint(0xe3f4ff));
    b(0,.116,.626,5.79,.236,.055,inox);
  }

  // Leave the studs and the inside of every landing clear. The bus-transfer
  // clusters have wheeled luggage. Distinct headings avoid queues facing a
  // blank wall or both groups waiting for trains on the same side.
  function hallLife9(f,y){

    for(const side of [-1,1]){
      for(const s of [48.26,61.45,101.316,158.017,184.292])
        adPanel(f,s,side*14.607,y,{wide:s===61.45||s===158.017,face:side,theme:Math.round(s/7.42)+(side>0?1:3),portrait:false});
      for(const s of [32.8,94.46,143.36])facilities(f,s,side*13.928,y);
      for(const s of [72.808,116.742,148.232])bench(f,s,side*14.087,y);
    }
    for(const s of [80.26,121.66])adPanel(f,s,14.607,y,{wide:true,face:1,theme:s>110?3:1});
    for(const [i,[x,z,rot]] of [[-30.97,-91.51,Math.PI],[-27.326,-95.72,0],[-67.485,-80.47,Math.PI*.61]].entries())
      traveler(x,y,z,242+i,{rotY:rot,luggage:i===0,backpack:i===1});
    // Passengers reading the wall map, waiting at the lift, meeting a
    // companion, changing lines, or arriving from the coaches.
    const groups=[
      [30.03,-4.55,.035,1],[31.49,-5.89,-.187,3],[32.34,6.63,-.02,2],
      [32.81,7.71,.287],[35.416,-12.043,.047],[35.21,-9.039,3.25],
      [39.378,-3.01,.27,3],[41.08,-1.989,.246,1],[43.49,5.43,3.2],
      [45.469,-5.773,3.041],[48.635,.321,3.121,2],[50.412,4.926,.281],
      [53.653,-4.821,2.912],[54.849,-4.43,2.949,2],[55.052,-12.242,1.682,1],
      [56.213,-12.762,1.48,3],[55.66,12.945,-1.56],[58.238,3.373,1.403,1],
      [58.563,4.887,-1.54,2],[60.05,-6.814,2.961,3],[62.053,-4.51,.152],
      [62.769,-5.589,-.12,2],[64.733,8.176,-1.035],[65.727,9.875,-1.08,3],
      [69.968,-9.278,1.912],[70.612,6.147,.057,1],[72.036,4.739,3.319],
      [72.674,3.739,2.859,3],[74.861,-1.206,.203,2],[76.06,-7.655,.926,3],
      [76.749,-10.785,-1.66],[78.728,-11.281,-1.125,1],[78.021,-6.231,-.781],
      [78.686,-4.457,-1.176,2],[79.385,11.241,1.627],[82.093,5.301,3.172],
      [82.946,4.014,3.362,3],[83.826,-2.362,2.646,1],[85.38,-4.032,-2.312],
      [86.622,-4.912,1.011,2],[87.284,-13.02,-.223],[88.763,-12.798,1.44],
      [89.854,12.705,-1.61,1],[92.39,3.473,3.01],[94.487,-6.165,.435,3],
      [99.069,.348,-.12],[103.127,6.146,3.245,1],[104.152,5.324,3.03,3],
      [106.786,-4.021,.021],[109.922,3.142,-.234],[110.377,8.942,2.672],
      [111.072,-11.926,3.21],[114.438,-9.501,-2.446,1],[114.627,5.583,3.326,2],
      [117.898,-3.641,.096],[119.074,-6.619,.637,3],[120.707,-11.17,.731],
      [123.821,-7.591,-1.397,1],[125.133,-8.472,-1.452],[126.965,4.809,3.052],
      [129.966,.029,-.124],[130.779,-.773,.128,2],[134.227,6.369,3.087],
      [138.326,-12.633,1.374,1],[139.54,-12.463,1.685],[141.016,3.269,.217,3],
      [145.229,7.836,-.374],[147.74,.424,3.287,1],[148.061,-1.256,2.976],
      [150.49,-5.248,.308],[154.157,4.76,3.438,2],[158.994,6.31,-.856],
      [159.967,8.389,-.902,3],[163.813,-12.649,.185],[169.646,-4.003,3.138],
      [176.352,-2.213,2.925,2],[179.526,6.465,3.213],[182.467,-8.98,-.739]
    ];
    groups.forEach(([s,v,angle,style],i)=>{
      const q=f.at(s,v);
      traveler(q.x,y,q.z,271+i,{rotY:q.rot+angle,luggage:style===1,backpack:style===2,
        bagDirection:i%2?1:-1,h:[1.677,1.775,1.732,1.604,1.815,1.641,1.713][i%7]});
    });
  }

  // Square enamel-clad piers, recessed cross lights and a battered
  // advertising wall after the contractor's platform photograph (sec02_3).
  // The pitch is fitted to our carriage doors and the existing stair wells.
  const piers923=[6.04,17.12,28.21,60.35,79.66,90.51,113.73,124.56,135.44,146.01,156.55,184.24,194.83,203.41,215.83];
  const maps923=[57.63,88.21,149.868,210.38];
  const angled923=[7.19,25.88,124.455,156.217,185.173,218.74];
  function platformPier9(f,s,v,y){
    const jacket={color:0xd1d1cd,gloss:.561};
    const L=(h,w,t,mat,solid=false)=>localBox(f,s,v,y+h,w,t,w,mat,solid);
    L(0,.875,3.18,0x6c6c67,true);
    L(0,.922,.122,0x292828);
    L(.121,.917,.079,0x5a5a59);
    L(.2,.911,.462,0xadaba7);
    for(let i=0;i<4;i++)L(.681+i*.617,.906,.604,jacket);
    L(3.148,.942,.052,inox);
    for(const k of [-1,1]){
      for(const side of [-1,1])
        localBox(f,s+side*.449,v+k*.448,y+.212,.021,2.946,.023,inox);
    }
    if(piers923.indexOf(s)%3===1){
      for(const d of [-1,1]){
        const p=f.at(s+d*.46,v);
        K.sign('923   고속터미널',{x:p.x,y:y+1.596,z:p.z,rotY:p.rot+(d>0?0:Math.PI),
          w:.771,h:.16,fg:'#fffdf7',bg:'#8b7853',offset:.012,pxPerM:243});
      }
    }
  }
  function angled9(f,s,side,y,theme){
    const q=f.at(s,14.643*side),rot=q.rot+side*Math.PI/2;
    const {P,b,rod}=fixtureFace(q,y,side);
    const span=3.209;
    // A changing reveal depth at the lower edge gives the display its
    // actual lean. Its metal face, artwork and base share a single plane.
    const incline=h=>.845-.281*h,mat={color:0xc8c6bf,gloss:.44};
    const N=[Math.sin(rot)*.963,.271,Math.cos(rot)*.963];
    const face=(a,c,h,t,depth,m)=>{
      const A=incline(h)+depth,B=incline(t)+depth;
      K.quad(m,[P(a,A,h),P(c,A,h),P(c,B,t),P(a,B,t)],N);
    };
    face(-span,span,.122,2.762,0,mat);
    for(const x of [-2.145,-1.05,0,1.05,2.145])face(x-.008,x+.008,.164,2.748,.004,0x6a6966);
    for(const h of [.198,.809,1.42,2.03,2.633])face(-span,span,h,h+.014,.004,0x6e6c68);
    for(const d of [-1,1]){
      const u=d*span;
      K.quad(mat,[P(u,.01,.121),P(u,incline(.121),.121),P(u,incline(2.762),2.762),P(u,.01,2.762)],
        [d*Math.cos(rot),0,-d*Math.sin(rot)]);
      rod(u,incline(.145),.145,u,incline(2.768),2.768,.024,inox,6);
    }
    face(-1.837,1.837,.55,2.501,.026,0x373837);
    face(-1.743,1.743,.621,2.427,.04,'station-ad-'+theme);
    face(-1.828,1.828,2.482,2.494,.037,inox);
    b(0,.427,0,6.45,.885,.167,0x343334);
    b(0,.133,2.762,6.447,.309,.424,0x999c9b);
    b(0,.289,2.761,6.447,.026,.033,inox);
    b(0,.198,2.744,5.931,.072,.022,paint(0xfcfffd));
    const a=P(-span,.79,0),c=P(span,.79,0);
    K.phys.addWall(a[0],a[2],c[0],c[2],y,y+2.766,.049,'station');
    for(const x of [-span,span]){
      const p=P(x,.053,0),r=P(x,.773,0);
      K.phys.addWall(p[0],p[2],r[0],r[2],y,y+2.766,.041,'station');
    }
  }

  // The nearest stair is not always ahead. Keep the nearest stations and
  // the arrow to the foot of each flight consistent on both platforms.
  const wellLabels9=new Set();
  function wellName9(f,s,dir,side){
    const p=f.at(s,side*7.957),{b,face,plate}=fixtureFace(p,B5,side);
    const key='station-923-ident-'+side;
    if(!wellLabels9.has(key)){
      wellLabels9.add(key);
      K.texture(key,1536,256,(g,w,h)=>{
        const ink='#212736',gold='#a79368',white='#f9faf8';
        const dot=(x,y,r,col)=>{
          g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
        };
        const text=(t,x,z,size,c,max)=>{
          g.font='700 '+size+'px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
          g.fillStyle=c;g.fillText(t,x,z,max);
        };
        g.textAlign='center';g.textBaseline='middle';
        g.fillStyle=white;g.fillRect(0,0,w,h);
        g.fillStyle=gold;g.fillRect(0,h-23,w,23);
        g.fillRect(0,83,w,37);g.fillStyle=white;g.fillRect(379,0,792,h-23);
        for(const d of [-1,1]){
          const x=w*.5+d*528,prev=d*side<0;
          g.fillStyle=white;g.fillRect(x-111,0,222,157);
          dot(x-144*d,101,13,white);
          text(prev?'신반포':'사평',x,99,51,ink,213);
          text(prev?'Sinbanpo':'Sapyeong',x,160,29,ink,217);
          if(d<0){
            g.fillStyle=gold;
            g.beginPath();g.moveTo(x+d*133,61);g.lineTo(x+d*176,101);g.lineTo(x+d*133,142);g.fill();
          }
        }
        dot(511,111,78,gold);text('923',511,111,59,white,132);
        text('고속터미널',868,87,96,ink,504);
        text('Express Bus Terminal',865,169,41,ink,530);
      },[1,1],{repeat:false});
      K.material(key,new K.THREE.MeshBasicMaterial({map:K.T.custom(key).tex,toneMapped:false}));
    }
    b(0,.016,1.176,5.714,.079,1.009,0x35383a);
    face(0,.066,1.211,5.623,.942,key);
    b(0,.037,1.164,5.736,.104,.016,inox);
    b(0,.041,2.165,5.736,.104,.024,inox);
    const right=side*dir<0,u=(right?1:-1)*4.556;
    b(u,0,1.369,2.427,.062,.54,0x333335);
    plate(u,.042,1.644,2.383,.437,right?'나가는 곳  ·  ③ ⑦  →':'←  ③ ⑦  ·  나가는 곳','#2b2e31','#fff5b5');
  }

  function lowerConcourse9(f,y,width){
    const end=193.1,turn=f.lengths[1];
    const points=[-8,turn,end].map(s=>{const p=f.at(s);return [p.x,p.z];});
    const hall=frame(points,true);
    const floor=hall.poly(-width,width);
    K.zone({name:'고속터미널역 9호선 대합실',floor:'B4',sub:'양방향 타는 곳 · 지하 5층 승강장',poly:floor,y0:y,y1:y+8.86,priority:3});
    K.zone({name:'고속터미널역 9호선 환승홀',floor:'B4',sub:'긴 에스컬레이터 · 타는 곳 분기',poly:quad9(-8,31,-width,width),y0:y,y1:y+8.87,priority:4});
    const enamel=galleryMaterial9();
    for(const side of [-1,1]){
      const mapKey=line9Diagram(side);
      for(const s of [55.75,89.75,138.5])lightbox9(f,s,side,y,mapKey);
      for(const s of maps923)lightbox9(f,s,side,B5,mapKey);
    }
    glassEnd9(f,y,turn,end);
    for(const side of [-1,1])lineWall(hall,side*width,y,4.84,side<0?southOpenings9:[],enamel);
    for(const s of [-8,end]){
      const a=f.at(s,-width),b=f.at(s,width);
      K.wall(a.x,a.z,b.x,b.z,y,y+4.84,{mat:enamel,thick:.19});
    }
    const a=f.at(31,-width),b=f.at(31,width);
    K.wall(a.x,a.z,b.x,b.z,y+3.2,y+4.78,{mat:'station-panels',thick:.08});
    localBox(f,30.954,0,y+3.2,width*2,.139,.063,0x36414a);
    vault9(f,y,width);
    tactile(f,-6,26.68,1.8,y);tactile(f,-6,26.68,2.55,y);
    localBox(f,27,1.8,y+.024,22,.02,.6,'station-tactile');
    // A folded stainless barrier stays against the side, with a broad aisle.
    detailRooms[7].jobs.push(()=>{for(let s=5;s<17;s+=1.1){
      const p=f.at(s,-11.8),q=f.at(s+1.1,-11.8);
      beam([p.x,y+.18,p.z],[q.x,y+1.04,q.z],.025,0x9ba7a8,6);
      beam([p.x,y+1.04,p.z],[q.x,y+.18,q.z],.025,0x9ba7a8,6);
      localBox(f,s,-11.8,y,.035,1.12,.035,'metal');
    }});
    for(const v of [-8,8])column(f,23,v,y,9,3.9);
    // The directional board is suspended outside the incline on the landing.
    detailRooms[7].jobs.push(()=>{
      for(let s=5;s<18;s+=2.2){
        const p=f.at(s,-11.8);
        K.cyl({x:p.x,z:p.z,y:y+.02,r:.09,h:.055,mat:0x2c3336,seg:10,solid:false});
        localBox(f,s,-11.8,y+.06,.28,.04,.28,'metal');
      }
      for(let i=0;i<21;i++){
        const p=f.at(7+i*1.05,[-5.4,-2.3,4.8,7.1][i%4]);
        if(p.x>20&&p.x<36&&p.z>-138&&p.z<-126)continue;
        person(p.x,y,p.z,{shirt:[0xd4cec1,0x333941,0x56666e,0x6e7250][i%4]});
      }
    });
    lowerHallRoof(f,y,width,turn,end);
    hallSigns9(f,y);
    galleryPaths9(f,y,turn);
    detailRooms[7].jobs.push(()=>hallLife9(f,y));
    for(const bank of line9Banks){
      wellName9(l9,(bank.s+bank.end)/2,bank.dir,bank.side);
      pairedEscalators(l9,bank,B4,B5,'B4','B5','station-923-panels','9호선 승강장 연결 계단',
        bank.side>0?'신반포 · 개화 방면':'사평 · 중앙보훈병원 방면');
    }
    for(const side of [-1,1]){
      const p=f.at(67.7,side*12.92);
      const way=side===1?'신반포 · 개화':'사평 · 중앙보훈병원';
      lift(p.x,p.z,p.rot+side*Math.PI/2,[{label:'B4',y,name:'9호선 환승 대합실'},{label:'B5',y:B5,name:way+' 방면'}],'9호선 '+way+' 방면 승강기',false,true);
    }
  }

  // Two active belts straddle an independent, bidirectional stair. Match
  // hardware, tread pitch, collision strips and floor openings to one section.
  function pairedEscalators(f,{s,end,dir,centre},top,bottom,upper,lower,lining,name,sub,compact=false){
    const len=Math.abs(end-s),mid=(s+end)*.5,diagonal=Math.hypot(len,5);
    const band=compact?2.49:2.79,half=compact?.84:.9;
    const lane=compact?1.657:1.849,belt=compact?1.159:1.35;
    const steps=compact?30:32,pitch=len/steps;
    const at=(u,v)=>f.at(s+dir*u,centre+dir*v);
    const axis=(u,v,h)=>{const p=at(u,v);return [p.x,h,p.z];};
    const y=u=>top-5*u/len;
    const slab=(u,v,h,w,d,t,m)=>localBox(f,s+dir*u,centre+dir*v,h,w,t,d,m);
    const rail=(v,h,r,mat)=>beam(axis(0,v,top+h),axis(len,v,bottom+h),r,mat,8);
    // One walking flight and two belts. Faces and collision share exactly
    // the same transverse axis, even on the opposite, reverse-facing bank.
    for(const [v,mode] of [[-lane,'up'],[lane,'down']]){
      const a=at(len,v),b=at(0,v);
      K.escalator(a.x,a.z,b.x,b.z,{ya:bottom,yb:top,w:belt,dir:mode,openTruss:true,sideMat:0xb2b9bb,truss:0x55595b});
    }
    const a=at(0,0),b=at(len,0);
    K.phys.addRamp(a.x,a.z,b.x,b.z,half,top,bottom,{tag:'station'});
    for(let i=0;i<steps;i++){
      const u=i*pitch,h=y(u);
      slab(u+pitch*.5,0,h-.18,2*half,pitch,.18,'station-step-salt');
      slab(u+pitch-.055,0,h+.001,2*half-.012,.055,.002,i<2||i>=steps-2?0xcfb039:0x545655);
      slab(u+pitch-.011,0,h+.002,2*half-.01,.017,.003,inox);
    }
    const n=f.at(mid),out=[n.ux*5*dir/diagonal,len/diagonal,n.uz*5*dir/diagonal];
    for(const sign of [-1,1]){
      for(const [l,r] of [[half,lane-belt/2],[lane+belt/2,band]]){
        const v=sign*(l+r)/2,A=at(0,v),B=at(len,v);
        K.phys.addRamp(A.x,A.z,B.x,B.z,(r-l)/2+1e-7,top-.006,bottom-.006,{tag:'station'});
        K.quad(0x606567,[axis(0,sign*l,top),axis(0,sign*r,top),axis(len,sign*r,bottom),axis(len,sign*l,bottom)],out);
      }
      const v=sign*(half-.001);
      const p=at(0,v),q=at(len,v);
      K.phys.addWall(p.x,p.z,q.x,q.z,top-.32,top+1.036,.047,'station',bottom-top);
      rail(v,.984,.039,inox);
      rail(v,.551,.02,inox);
      for(let i=0;i<=10;i++){
        const u=.044+i*(len-.088)/10;
        beam(axis(u,v,y(u)-.01),axis(u,v,y(u)+.987),.027,inox,7);
      }
      for(const [u,level] of [[0,top],[len,bottom]]){
        const z=sign*(half+lane-belt/2)/2;
        slab(u,z,level,.191,.056,.88,0x697072);
        slab(u,z,level+.863,.231,.091,.045,0xdec452);
      }
      // A closed base instead of triangular trusses passing through the
      // passage beneath the flight. Walking strips continue on both sides.
      const l=at(0,sign*band),r=at(len,sign*band);
      K.wall(l.x,l.z,r.x,r.z,bottom,top-.054,{mat:lining,thick:.074});
      K.wall(l.x,l.z,r.x,r.z,top-.055,top+1.103,{mat:'glass',thick:.046});
      slab(len*.5,sign*band,top+1.065,.089,len,.075,inox);
      slab(len*.5,sign*band,top-.075,.141,len,.212,0x686b6b);
      for(let j=0;j<=10;j++)slab(j*len/10,sign*band,top+.104,.044,.035,1.021,inox);
    }
    const v0=at(0,-band),v1=at(0,band);
    K.wall(v0.x,v0.z,v1.x,v1.z,bottom,top-.126,{mat:lining,thick:.092});
    const t0=at(len,-band),t1=at(len,band);
    K.wall(t0.x,t0.z,t1.x,t1.z,top-.167,top+1.09,{mat:'glass',thick:.043});
    K.wall(t0.x,t0.z,t1.x,t1.z,bottom+3.16,top-.165,{mat:lining,thick:.072});
    slab(len,0,top+1.062,band*2,.079,.082,inox);
    slab(len,0,top-.153,band*2,.116,.285,0x696a65);
    for(const [u,h] of [[-.776,top],[len+.78,bottom]])for(const v of [-lane,0,lane])slab(u,v,h+.027,v===0?half*2-.042:belt-.052,.58,.017,'station-tactile');
    for(const [start,end,fl] of [[0,len/2,upper],[len/2,len,lower]]){
      const a=at(start,-band),b=at(end,-band),c=at(end,band),d=at(start,band);
      K.phys.addZone({place:'station',name,floor:fl,sub,
        poly:[a,b,c,d].map(p=>[p.x,p.z]),y0:y(end)-.18,y1:y(start)+1.48,priority:10});
    }
  }

  // In the B4 gallery the two outer aisles carry the escalator heads and
  // ventilation. The long central vault follows the actual rail centreline.
  function lowerHallRoof(f,y,width,turn,end){
    const head=46.25,half=8.61,crown=8.18;
    const height=v=>crown-3.898*(v/half)**2;
    const hbeam=paint(0xf7f9ff),warm=paint(0xfff5e5);
    const seams=0x595f65, trim={tex:'metal',color:0xd5d5d2};
    const lamps=[],bases=[];
    // Miter every pipe, panel and soffit at the curve of the tracks.
    const Q=(s,v,h)=>{
      const p=f.at(s,v);
      if(s===turn){
        const [x,z]=f.edge(v)[1];return [x,y+h,z];
      }
      return [p.x,y+h,p.z];
    };
    const poly=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>{
      const [x,_,z]=Q(s,v,0);return [x,z];
    });
    const axes=(s,along,across,h)=>{
      const p=f.at(s),l=Math.hypot(along,across,h);
      return [(along*p.ux+across*p.nx)/l,h/l,(along*p.uz+across*p.nz)/l];
    };
    const N=[0,-1,0];
    K.slab(quad9(31,head,-width,width),y+4.75,{mat:'concrete',under:'station-grid',walk:false,thick:.16});
    for(let s=32.87;s<head;s+=3.51){
      for(const v of [-10.81,-5.23,0,5.23,10.81]){
        light(f,s,v,y+4.498,2.24);
        lamps.push({p:f.at(s,v),length:2.24});
      }
    }
    for(const [a,b] of [[head,turn],[turn,end]]){
      const bays=18,pitch=(b-a)/bays,m=(a+b)/2;
      const L=(v,h,w,t,mat)=>localBox(f,m,v,y+h,w,t,b-a+.042,mat);
      K.hpoly(0x60686c,poly(a,b,-width,width),y+8.325,false);
      // Suspended side gantries and continuous rolled, segmented casings.
      for(const side of [-1,1]){
        const v=side*9.273;
        K.slab(poly(a,b,side*half,side*width),y+4.47,{mat:'concrete',under:'station-grid',thick:.211,walk:false});
        L(side*8.645,3.935,.262,.632,0x9ca7aa);
        L(side*8.503,4.126,.101,.058,hbeam);
        L(side*10.286,4.017,.514,.239,seams);
        L(side*10.276,3.989,.452,.03,hbeam);
        L(side*13.35,3.845,2.858,.407,0xc9cfd0);
        L(side*13.36,3.819,2.75,.026,0xb4babf);
        L(side*12.211,3.796,.244,.026,hbeam);
        L(side*14.406,3.766,.289,.089,seams);
        L(side*14.48,3.766,.171,.105,hbeam);
        const pipe=(x0,x1,r,band)=>{
          for(let i=0;i<10;i++){
            const t0=Math.PI*(i/10-.5),t1=Math.PI*((i+1)/10-.5);
            const anchor=(s,t)=>Q(s,v+Math.sin(t)*r,4.17-r*Math.cos(t));
            const mid=(t0+t1)*.5;
            K.quad(band?0x656b70:(i%3===0?0xbec5c8:0xc9d0d3),
              [anchor(x0,t0),anchor(x1,t0),anchor(x1,t1),anchor(x0,t1)],
              axes(m,0,Math.sin(mid),-Math.cos(mid)));
          }
        };
        pipe(a,b,.581);
        for(let i=0;i<2*bays;i++){
          const s=a+pitch*i/2;
          pipe(s,s+.029,.588,true);
          localBox(f,s+.038,side*13.44,y+3.802,2.19,.017,.024,0x888c8e);
        }
      }
      for(let i=0;i<bays;i++){
        const s=a+pitch*(i+.5);
        for(const side of [-1,1]){
          lamps.push({p:f.at(s,side*10.286),length:pitch-.022});
          lamps.push({p:f.at(s,side*3.785),length:.926});
        }
      }
      // White radial beams, indirect slots, and individual arched pan
      // joints. The two distant runs share their material and atlas.
      const count=20;
      for(let j=0;j<count;j++){
        const c=half*(2*j/count-1),d=half*(2*(j+1)/count-1);
        const h=height(c),k=height(d);
        const n=axes(m,0,(k-h)/(d-c),-1);
        K.phys.addCeiling(poly(a,b,c,d),y+h,{heights:[y+h,y+h,y+k]});
        const cap=(x0,x1,inset,mat,u=1)=>{
          K.quad(mat,[Q(x0,c,h-inset),Q(x1,c,h-inset),Q(x1,d,k-inset),Q(x0,d,k-inset)],
            n,[[0,0],[u,0],[u,1],[0,1]]);
        };
        cap(a,b,0,'station-923-ceiling-bay',bays);
        for(let i=0;i<=bays;i++){
          const s=a+pitch*i,left=Math.max(s-.223,a),right=Math.min(s+.223,b);
          cap(left,right,.356,'station-923-rib');
          for(const [loc,sign] of [[left,-1],[right,1]]){
            if(loc===a||loc===b)continue;
            K.quad(0xb6b9b8,[Q(loc,c,h-.356),Q(loc,d,k-.356),Q(loc,d,k),Q(loc,c,h)],axes(m,sign,0,0));
            if(j>0&&j<count-1)cap(loc+.021*sign,loc+.099*sign,.133,warm);
          }
        }
        const x=a===head?head:end;
        K.quad('station-923-arch-glass',[Q(x,c,4.22),Q(x,d,4.22),Q(x,d,k+.051),Q(x,c,h+.051)],
          axes(m,x===head?1:-1,0,0),[[j/3,0],[(j+1)/3,0],[(j+1)/3,(k-4.22)/2.32],[j/3,(h-4.22)/2.32]]);
      }
      // Parallel round channels and bracketed white acoustic baffles in
      // every other bay are visible above and between the main ribs.
      for(let i=0;i<bays;i++){
        const s=a+(i+.5)*pitch;
        for(const side of [-1,1]){
          const v=3.72*side;
          const support=(q,t)=>Q(s+q,side*t,height(t)-.36);
          const bn=(q,t)=>Q(s+q,side*t,height(t)-.645);
          const u=-.138,r=.138;
          for(let j=0;j<4;j++){
            const start=2.84+j*1.15,stop=start+1.15;
            K.quad(0xd1d3d1,[bn(u,start),bn(r,start),bn(r,stop),bn(u,stop)],N);
            for(const dir of [-1,1]){
              K.quad(0xbac0bd,[support(dir*r,start),support(dir*r,stop),bn(dir*r,stop),bn(dir*r,start)],axes(m,dir,0,0));
            }
          }
          localBox(f,s,side*2.822,y+height(2.822)-.682,.072,.343,.282,seams);
          localBox(f,s,side*7.418,y+height(7.418)-.749,.123,.506,.293,trim);
          for(const d of [-1,1]){
            localBox(f,s+.386*d,v,y+height(v)-.462,.782,.087,.176,trim);
            localBox(f,s+.386*d,v,y+height(v)-.477,.729,.015,.119,hbeam);
          }
          for(const k of [-.54,0,.54]) {
            const v0=side*1.905;
            beam(Q(s+k,v0,height(v0)),Q(s+k,v0,height(v0)-.36),.021,seams,5);
            beam(Q(s+k,v0,height(v0)-.371),Q(s+k,side*.035,crown-.164),.214,0xcbcecb,10);
          }
          beam(Q(s-.698,side*1.905,height(1.905)-.513),Q(s+.698,side*1.905,height(1.905)-.513),.027,trim,6);
        }
      }
    }
    const c=f.at(31),d=f.at(end);
    const frame9=frame([[c.x,c.z],f.points[1],[d.x,d.z]],true);
    for(const {s,end,centre} of line9Banks)
      bases.push({p:f.at((s+end)/2,centre),r:9.322,depth:4.112});
    for(const side of [-1,1])bases.push({p:f.at(67.7,side*12.92),r:2.9});
    const stone=deckStone(frame9,924,width,y,lamps,bases,4.165);
    K.slab(frame9.poly(-width,width),y,{mat:stone,under:'concrete',holes:line9Holes,edgeMat:0x666d6d,thick:.28});
  }

  function platform(f,y,line,opts={}) {
    const width=opts.width||14.8,edge=platformEdge,roofH=line===9?3.28:3.18;
    const platformCeiling=roofH;
    const openings=opts.openings||[];
    const roofHoles=opts.roofHoles||[];
    const near9=(s,pad=0)=>line===9&&(Math.abs(s-67.7)<1.42+pad||line9Banks.some(({lo,hi})=>s>lo-pad&&s<hi+pad));
    const directionBg=line===9?'#d8d2c4':'#2f3336',directionFg=line===9?'#3d3f8f':'#ffffff';
    const clearOfDoors=(s,v,pad=2)=>{
      const p=f.at(s,v);
      return openings.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>o.w/2+pad);
    };
    if(line===7)K.texture('station-cut-pier',512,512,(g,w,h)=>mineralCut(g,w,h,7),[4.064,2.275]);
    if(line===7)K.texture('station-734-walls',512,512,(g,w,h)=>{
      const r=K.rand(734);g.fillStyle='#968d7c';g.fillRect(0,0,w,h);
      for(let j=0;j<6;j++)for(let i=0;i<3;i++){
        const x=i*w/3,z=j*h/6;
        g.fillStyle=j===5?'#49423c':j===0?'#acaa91':'#dad4c9';
        g.fillRect(x+1,z+1,w/3-1.7,h/6-1.63);
        g.fillStyle='rgba(250,230,210,'+r()*.143+')';g.fillRect(x+1,z+1,w/3-1.7,h/6-1.63);
        for(let i=0;i<46;i++){
          const xx=x+r()*w/3,zz=z+r()*h/6;
          g.strokeStyle='#5e513821';g.lineWidth=r()+.33;g.beginPath();g.moveTo(xx,zz);
          g.lineTo(xx+11,zz-4);g.lineTo(xx+15+r()*8,zz-6+r()*9);g.stroke();
        }
      }
    },[3.6,3.10]);
    if(line===9)K.texture('station-923-panels',512,512,(g,w,h)=>{
      g.fillStyle='#5e6464';g.fillRect(0,0,w,h);
      for(let j=0;j<5;j++)for(let i=0;i<3;i++){
        const x=i*w/3,z=j*h/5;
        g.fillStyle=j===4?'#908b85':'#d8d4cb';g.fillRect(x+1,z+1,w/3-2,h/5-2);
        g.fillStyle='#ebe7dd';g.fillRect(x+1,z+1,w/3-2,1.26);
      }
    },[3.3,3.2]);
    const deck=platformServices(f,line,width,y,platformCeiling,roofHoles);
    for(const side of [-1,1]){
      const plan=formation(f,line,side);
      const platformFloor=[...plan.screen.points,...f.edge(side*width).reverse()];
      cutSlab(platformFloor,y,opts.holes||[],{mat:deck});
      lineWall(f,side*width,y,roofH,openings,line===3?'station-339-bands':line===7?'station-734-walls':'station-923-panels');
      platformScreens(plan,y,line,side);
      const hasName=s=>!near9(s,3.87)&&clearOfDoors(s,side*(width-.15),4);
      const equipment=s=>line===9?({74:71.03,160:161.87,203:195.33}[s]??s):s;
      const hasFacilities=s=>!near9(s,1.59)&&clearOfDoors(s,side*(width-1),3)&&(line!==7||lowerCores.every(c=>c.side!==side||Math.abs(s-c.s-coreRun/2)>11));
      // Wall campaign panels stay clear of the station-name boards and the safety cabinets.
      const wallTaken=a=>{
        for(let s=14;s<f.length-6;s+=31)if(Math.abs(a-s)<5.3&&hasName(s))return true;
        for(let s=31;s<f.length+1;s+=43){
          const u=equipment(s);
          if(Math.abs(a-(u+.7))<3.1&&hasFacilities(u))return true;
        }
        // The navy exit guide board (built further down at s=line board+10 on the west/negative wall).
        if(line===9&&maps923.some(s=>Math.abs(a-s)<5))return true;
        if(line!==9&&side===-1&&Math.abs(a-({3:115,7:108})[line])<4.5)return true;
        return false;
      };
      for(let s=14;s<f.length-6;s+=31){
        const p=f.at(s,side*(width-.15));
        if(hasName(s))sign([`${{3:'339',7:'734',9:'923'}[line]}   고속터미널`,({3:'잠원  ←   3호선   →  교대',7:'반포  ←   7호선   →  내방',9:side>0?'신반포  ←   9호선   →  사평':'사평  ←   9호선   →  신반포'})[line]],p.x,y+2.08,p.z,7,1.05,f.at(s).rot+side*Math.PI/2,line===9?directionBg:CSS[line],directionFg);
        // The arrival display in _207 must not be covered by a nearer banner.
        const directionS=line===9&&side===1&&s===45?s+14:s+6;
        const signTop=line===9?3.02:2.82;
        if(!near9(directionS,1.1))for(const v of [side*9-1.08,side*9+1.08]){
          const to=platformCeiling-.074;
          localBox(f,directionS,v,y+signTop,.021,to-signTop,.021,inox);
        }
        if(!near9(directionS,1.1))localSign(f,directionS,side*9,y+(line===9?2.85:2.65),line+'호선  '+(side<0?({3:'잠원 방면',7:'반포 방면',9:'사평 방면'})[line]:({3:'교대 방면',7:'내방 방면',9:'신반포 방면'})[line]),line===9?3.2:5,.34,false,directionBg,directionFg);
        // _24 shows safety equipment here; retain the bench at the _16 oval bay.
        const benchS=line===3&&side===1&&Math.abs(s+5-112)<1?s+19:s+5;
        if(!near9(benchS,2.4)&&clearOfDoors(benchS,side*(width-1.1))&&(line!==7||lowerCores.every(c=>c.side!==side||Math.abs(benchS-c.s-coreRun/2)>10)))bench(f,benchS,side*(width-1.1),y);
      }
      for(let s=20;s<f.length-10;s+=43){
        const p=f.at(s,side*(line===9?12.6:8.7));if(!near9(s,1.55))person(p.x,y,p.z,{shirt:side<0?0x405775:0xb39c7b});
        const q=f.at(s+3.2,side*(line===9?11.6:10.3));if(!near9(s+3.2,2.09))person(q.x,y,q.z,{shirt:0x363942});
        const post=equipment(s+11);
        if(hasFacilities(post))facilities(f,post,side*(width-1),y);
      }
      if(line===3){
        // Photo 15: touching diamond corners plus inset dark tile intersections.
        for(let s=2;s<f.length-2;s+=1.07){
          const p=f.at(s,side*9.4);
          box({x:p.x,z:p.z,y:y+.003,w:.75,h:.004,d:.76,rotY:p.rot+Math.PI/4,mat:{color:0x414849,gloss:.5}});
        }
        for(let s=2.4;s<f.length-2;s+=2.4)for(let v=7.2;v<=14;v+=2.4){
          if(insideVoid(f,s,side*v,opts.roofHoles||[],.4))continue;
          const p=f.at(s,side*v);
          box({x:p.x,z:p.z,y:y+.004,w:.34,h:.003,d:.45,rotY:p.rot+Math.PI/4,mat:{color:0x2f3336,gloss:.5}});
        }
      }
      // Keep each advertising case at the centre of a fixed bay. A clashing
      // poster must never occupy the line from a carriage door to the stairs.
      const standBy = [];
      for(let i=1;i<plan.doors.length;i+=5){
        const s=(plan.doors[i-1].s+plan.doors[i].s)/2;
        const r=plan.screen,p=r.at(s,side*3.61);
        if(!openings.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>o.w/2+4))continue;
        if(insideVoid(r,s,side*3.61,roofHoles,3))continue;
        if(line===7&&Math.abs(s-(l7.length-8*19.75)/2-51.4)<3)continue;
        if(Math.abs(s-({3:98,7:116,9:100})[line])<5.1)continue;
        if(line===7&&lowerCores.some(c=>c.side===side&&Math.abs(s-c.s-coreRun/2)<10))continue;
        if(line===9&&piers923.some(u=>Math.abs(u-s)<2.23))continue;
        standBy.push(s);
        adPier(r,s,side*3.61,y,line);
      }
      for(let s=12;s<f.length-5;s+=9.2){
        // The station oval and TV occupy the west-wall bay at z=-138.
        // Move its campaign panel to the clear adjacent bay, never over the oval.
        const adS=line===3&&side===1?(Math.abs(s-85.6)<.2?80.8:Math.abs(s-113.2)<.2?131:s):s;
        if(line!==9&&clearOfDoors(adS,side*(width-.2),3)&&!wallTaken(adS))adPanel(f,adS,side*(width-.2),y,{wide:true,face:side,theme:Math.round(s/9.2)});
      }
      if(line===9)for(const [i,s] of angled923.entries())angled9(f,s,side,y,(i+(side>0?1:4))%5);
      train(f,y,line,plan,side);
      const platformLife=()=>{
        const r=plan.screen;
        // Stable by platform and door, including across streaming reloads.
        // Leave the middle of each door free for alighting passengers.
        const waiting=[];
        for(let i=0;i<plan.doors.length;i++){
          const {s}=plan.doors[i];
          if(insideVoid(r,s,side*2,roofHoles,1.25))continue;
          const seed=73499+line*4401+i*637+side*983,random=K.rand(seed);
          const busy=Math.abs(i-plan.doors.length*.5)<5;
          const occupied=random();
          const volume=busy?[1,1,2,2,3,4]:[0,0,0,1,1,2,2,3];
          const n=volume[Math.floor(occupied*volume.length)];
          const first=random()>.5?1:-1;
          for(let j=0;j<n;j++){
            const flank=(j%2?1:-1)*first,ds=flank*(.917+random()*.194);
            const depth=1.428+Math.floor(j/2)*.846+random()*.27;
            if(standBy.some(t=>Math.abs(t-s-ds)<1.06&&depth>2.1))continue;
            const p=r.at(s+ds,side*depth);
            if(waiting.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.63))continue;
            const luggage=j===0&&random()<.26;
            const rot=p.rot+side*Math.PI/2+(random()-.5)*.429-flank*side*.071;
            traveler(p.x,y,p.z,seed+j,{queue:true,luggage,bagDirection:-side*flank,rotY:rot,
              h:1.582+random()*.223,shirt:[0xe0d9c8,0x303b49,0x697064,0xa38a73,0x435772][(seed+j)%5]});
            waiting.push(p);
          }
        }
        for(let s=line===9?54:42;s<f.length-10;s+=line===9?38.4:64){
          if(near9(s,1.14))continue;
          const p=f.at(s,side*9.5);
          for(const v of [side*9.5-1,side*9.5+1])localBox(f,s,v,y+2.898,.025,platformCeiling-2.965,.025,inox);
          const observed=line===9&&side===1&&s===54;
          if(observed){
            localBox(f,s,side*9.5,y+2.02,4.5,1.02,.13,0x172227);
            const a=f.at(s,side*9.5-1.0),b=f.at(s,side*9.5+1.32);
            sign(['개화 행','일반열차 (9103)가'],a.x,y+2.75,a.z,2.35,.4,p.rot,'#111719','#ffbb3e');
            sign('전역을 출발하였습니다',a.x,y+2.35,a.z,2.35,.27,p.rot,'#111719','#67d15d');
            sign(['일반  개화  출발','급행  중앙보훈병원','일반  중앙보훈병원'],b.x,y+2.53,b.z,1.65,.66,p.rot,'#111719','#e3e8e4');
          }else sign(line===9?['이번 열차  급행',side>0?'김포공항 방면':'중앙보훈병원 방면']:['열차 도착 안내','안전선 안쪽에서 기다려 주세요'],p.x,y+2.68,p.z,line===9?2.6:3.7,.48,p.rot,'#141c20','#ffc45a');
        }
      };
      const q=f.at(f.length/2);later(q.x,y,q.z,platformLife);
    }
    // Track beds, sleepers, running rails and a restrained central cable trough.
    K.slab(f.poly(-5.05,5.05),y-1.2,{mat:0x353e43,under:0x34393d});
    for(let s=.4;s<f.length;s+=.72){localBox(f,s,0,y-1.1,8.8,.14,.22,0x737c7c);}
    for(const v of [-3.45,-1.95,1.95,3.45])for(let i=0;i<f.points.length-1;i++){
      const a=f.at(f.lengths[i],v),b=f.at(f.lengths[i+1]-.005,v);
      beam([a.x,y-.9,a.z],[b.x,y-.9,b.z],.065,0x9eaaac,6);
    }
    // Photos 12 (Line 3)/14: flat white panel ceilings; the curved ceiling is
    // limited to the branching transfer hall (13), never a 12 m station vault.
    const roof={mat:'concrete',under:'station-grid',thick:.08,walk:false};
    if(opts.soffitCuts)K.slab(f.poly(-width,width),y+roofH,{...roof,holes:opts.soffitCuts});
    else cutSlab(f.poly(-width,width),y+roofH,roofHoles,roof);
    // At either end a cross-platform bridge precedes the dark tunnel mouths.
    for(const s of [-4,f.length+4]){
      localSlab(f,s-4,s+4,-width,width,y);
      const end=s+(s<0?-4:4),a=f.at(end,-width),b=f.at(end,width);
      K.wall(a.x,a.z,b.x,b.z,y,y+roofH,{mat:'station-ceramic',thick:.2});
      // Glass guard at the edge of the cross passage.
      {const g=s<0?0:f.length,ga=f.at(g,-edge),gb=f.at(g,edge);K.wall(ga.x,ga.z,gb.x,gb.z,y,y+1.2,{mat:'glass',thick:.04});}
      for(const v of [-width,width]){
        const a=f.at(s-4,v),b=f.at(s+4,v),L=Math.hypot(b.x-a.x,b.z-a.z),ops=[];
        for(const o of opts.endOpenings||[]){const t=((o.x-a.x)*(b.x-a.x)+(o.z-a.z)*(b.z-a.z))/(L*L),d=Math.hypot(a.x+t*(b.x-a.x)-o.x,a.z+t*(b.z-a.z)-o.z);if(t>=0&&t<=1&&d<1.5)ops.push({at:t*L,w:o.w,y0:y,y1:y+3.2});}
        K.wall(a.x,a.z,b.x,b.z,y,y+roofH,{mat:'station-ceramic',thick:.2,openings:ops});
      }
      for(const side of [-1,1]){
        const p=f.at(s+ (s<0?-1:1)*4,side*2.7);
        localBox(f,s+(s<0?-1:1)*4.05,side*2.7,y-1.2,4.4,4.6,.18,0x131e25,true);
        sign('선로 출입금지',p.x,y+1.2,p.z,3.2,.5,f.at(s).rot,'#442b28');
      }
      const poly=[f.at(s-4,-width),f.at(s+4,-width),f.at(s+4,width),f.at(s-4,width)].map(p=>[p.x,p.z]);
      K.slab(poly,y+roofH,{walk:false,mat:'concrete',under:'station-grid',thick:.08});
      // The roofed end bay is part of the platform room (night room light reads zones).
      K.zone({name:'고속터미널역 '+line+'호선 승강장',floor:{3:'B2',7:'B3',9:'B5'}[line],poly,y0:y,y1:y+4.7,priority:3});
      localSign(f,s,0,y+(line===9?2.75:2.5),'타는 곳  ←    →  반대편 타는 곳',11,.45,false,directionBg,directionFg);
    }
    K.zone({name:'고속터미널역 '+line+'호선 승강장',floor:{3:'B2',7:'B3',9:'B5'}[line],sub:({3:'339 · 잠원 ↔ 교대 · 10량',7:'734 · 반포 ↔ 내방 · 곡선 승강장',9:'923 · 신반포 ↔ 사평 · 일반·급행'})[line],poly:f.poly(-width,width),y0:y,y1:y+4.7,priority:3});
  }

  // Both banks sit on the straight west segment. The previous perpendicular
  // flights crossed the train envelope, intercepted two door pairs and served
  // only one side. Existing hall, lift and surface anchors stay in place.
  const coreRun=12.8;
  const lowerCores=[{s:150.8,side:-1,dest:'반포 방면'},{s:168,side:1,dest:'내방 방면'}];
  const coreCuts=lowerCores.map(({s,side})=>
    [[0,8.49],[coreRun+.26,8.49],[coreRun+.26,14.25],[0,14.25]].map(([ds,v])=>{
      const p=l7.at(s+ds,side*v);
      return [p.x,p.z];
    }));
  const lowerCoreVoids=coreCuts.map(poly=>K.polyBBox(poly));
  const well3=WELLS.find(w=>w.id==='W3'),well9=WELLS.find(w=>w.id==='W9');
  const concourse3Voids=[[-103,-66.2,-94.6,-47.8],[-86,-64,-80,-47.8]];
  K.texture('station-339-bands',512,512,(g,w,h)=>{
    const r=K.rand(339);
    for(let row=0;row<8;row++)for(let col=0;col<3;col++){
      const x=col*w/3,z=row*64;
      g.fillStyle=['#ce7b46','#998379','#e4d7bc','#e8dcc3','#957464','#e4d5ba','#a88d76','#877566'][row];
      g.fillRect(x,z,w/3+.4,64.1);
      g.fillStyle='rgba(246,236,214,'+(r()*.123)+')';g.fillRect(x+1,z+1,w/3-2,62);
      g.fillStyle='#382c2b62';g.fillRect(x,z,w/3,1.1);g.fillRect(x,z,.79,64);
      g.fillStyle='#f8f3e055';g.fillRect(x,z+1,w/3,1.05);
      for(let i=0;i<94;i++){g.fillStyle=i%3?'#2c24201a':'#ffffef36';g.fillRect(x+r()*w/3,z+r()*63,1.1+r()*7,r()+.25);}
    }
  },[3.18,3.10]);
  // Seoul Metro's 2D station plans place the two Line 3 platforms on B3,
  // under the separate B2 ticket hall. s is metres along the track centre
  // from its north end. Positive v is the west (Gyodae-bound) platform.
  const plan3=(...points)=>points.map(([s,v])=>{
    const p=l3.at(s,v);return [p.x,p.z];
  });
  const bay3=(a,b,c,d)=>plan3([a,c],[b,c],[b,d],[a,d]);
  const wall3=(a,b,y,h,mat,openings=[],thick=.13)=>{
    const [p,q]=plan3(a,b);K.wall(...p,...q,y,y+h,{mat,thick,openings});
  };
  const banks3=[],upperBanks3=[];
  function escalatorBank3(list,side,lo,hi,dir) {
    const centre=side*9.2;
    list.push({side,lo,hi,s:dir>0?lo:hi,end:dir>0?hi:lo,centre,dir,
      opening:bay3(lo,hi,centre-2.49,centre+2.49)});
  }
  for(const side of [-1,1]){
    // Alternating landings face one another in pairs on the intermediate level.
    for(const [lo,hi,dir] of [[46.66,56.78,-1],[66.52,76.64,1],[134.89,145.01,-1],[154.74,164.86,1]])
      escalatorBank3(banks3,side,lo,hi,dir);
    // Stagger the eastern pair together, keeping a full landing outside
    // the fare machines and the return wall of the ENTER6 building.
    const offset=side<0?-8.6:0;
    escalatorBank3(upperBanks3,side,89.62+offset,98.78+offset,1);
    escalatorBank3(upperBanks3,side,112.71+offset,121.87+offset,-1);
  }
  const service3=side=>side>0?'교대 · 수서 · 오금 방면':'잠원 · 압구정 · 대화 방면';
  const name3='고속터미널역 3호선';
  function zone3(poly,floor,name,sub,priority=5){
    const y0=K.LEVELS[floor];K.zone({name:name3+' '+name,floor,sub,poly,y0,y1:y0+4.95,priority});
  }
  const start3=10.81,end3=201.38,edge3=3.565;
  const landing3=side=>[[start3,edge3],[start3,7.46],[13.31,7.46],[13.31,9.04],
    [41.52,9.04],[41.52,11.94],[170,11.94],[170,9.08],[199.78,9.08],
    [199.78,7.6],[end3,7.6],[end3,edge3]].map(([s,v])=>[s,side*v]);
  function tracks3() {
    const f=frame(plan3([start3,0],[end3,0]),true);
    const holes=banks3.map(b=>b.opening);
    const platform=plan3(...landing3(1),...landing3(-1).reverse());
    // The two short end walls stop at the actual tunnel mouths. There is
    // no walkable bridge over live rails at either end.
    K.slab(platform,B3+3.18,{mat:'concrete',under:'station-grid',thick:.08,walk:false,holes});
    const lamps=[],bases=[];
    for(const b of banks3)bases.push({p:l3.at((b.lo+b.hi)/2,b.centre),r:7,depth:4.2});
    for(const side of [-1,1]){
      for(let i=0;i<37;i++){
        const s=14.15+i*5.068;
        for(const v of [4.75,7.79,10.77]){
          if(v>10&&(s<43||s>168))continue;
          if(v>6&&(banks3.some(b=>s>b.lo-1.54&&s<b.hi+1.54)||Math.abs(s-149.68)<2.9))continue;
          light(l3,s,v*side,B3+3.002,2.77);
          lamps.push({p:l3.at(s,v*side),length:2.77});
        }
      }
    }
    const stone=deckStone(f,3,12,B3,lamps,bases,3);
    for(const side of [-1,1]){
      const outline=landing3(side),poly=plan3(...outline);
      zone3(poly,'B3','승강장',service3(side));
      K.slab(poly,B3,{mat:stone});
      for(let i=1;i<outline.length;i++)wall3(outline[i-1],outline[i],B3,3.18,'station-339-bands');
      const plan=formation(f,3,side);
      platformScreens(plan,B3,3,side);
      train(f,B3,3,plan,side);
      platformFit3(plan,side);
    }
    K.slab(bay3(start3,end3,-edge3,edge3),B3-1.2,{mat:0x353e43});
    for(let s=start3+.31;s<end3;s+=.72)localBox(l3,s,0,B3-1.1,6.42,.14,.22,0x717771);
    for(const v of [-2.548,-1.112,1.112,2.548]){
      const [a,b]=plan3([start3,v],[end3,v]);
      beam([a[0],B3-.9,a[1]],[b[0],B3-.9,b[1]],.06,0x9eaaac,6);
    }
    for(const s of [start3,end3])wall3([s,-edge3],[s,edge3],B3-1.21,4.4,0x242827);
  }
  function stairs3(){
    for(const b of banks3)pairedEscalators(l3,b,B2,B3,'B2','B3','station-339-bands',
      '3호선 승강장 연결 계단',service3(b.side),true);
    for(const side of [-1,1]){
      const p=l3.at(149.68,10.38*side);
      lift(p.x,p.z,p.rot+side*Math.PI/2,[
        {label:'B2',y:B2,name:'3호선 환승 대합실'},
        {label:'B3',y:B3,name:service3(side)}],'3호선 '+(side>0?'교대':'잠원')+' 방면 승강기',false,true);
    }
  }
  function platformFit3(plan,side){
    const y=B3,heart=side*8.4;
    const endV=s=>side*(s<41.52?9.04:s<170?11.94:9.08);
    const wallSign=(s,v,h,w,d,key)=>{
      const p=l3.at(s,v),rot=p.rot+side*Math.PI/2;
      const Q=(u,a)=>[p.x+Math.cos(rot)*u,y+h+a,p.z-Math.sin(rot)*u];
      K.quad(key,[Q(-w/2,-d/2),Q(w/2,-d/2),Q(w/2,d/2),Q(-w/2,d/2)],[Math.sin(rot),0,Math.cos(rot)],[[0,0],[1,0],[1,1],[0,1]]);
    };
    // Facing the train from the two opposite sides requires reversing the
    // longitudinal order of the neighbouring stations.
    for(const s of [28.18,62.83,91.2,115.81,180.6]){
      const v=endV(s)-side*.105;
      localBox(l3,s,v,y+1.504,.062,1.235,5.746,inox);
      wallSign(s,v-side*.035,2.12,5.7,1.188,'station-name-oval-'+side);
    }
    for(const s of [21.3,86.6,119.4,189.12])bench(l3,s,endV(s)-side*.63,y);
    for(const s of [33.71,109.01,171.87])facilities(l3,s,endV(s)-side*.327,y);
    for(const [i,s] of [15.93,38,82.18,99.12,128.1,194.48].entries())
      adPanel(l3,s,endV(s)-side*.156,y,{wide:i>0,face:side,theme:i+Number(side>0)});
    for(const s of [88.94,125.41])adPier(l3,s,side*9.28,y,3);
    for(const s of [44.02,79.65,96.78,113.61,131.92,167.63])column(l3,s,heart,y,3,3.1);
    for(const s of [90.15,114.82]){
      localBox(l3,s,9.54*side,y+3.036,4.57,.056,8.18,0xc9ad87);
      for(let i=-3;i<=3;i++)localBox(l3,s+i*1.123,9.54*side,y+3.027,4.57,.012,.021,0x877966);
    }
    for(const s of [20,36.4,61.15,84.17,108.9,128.18,150,176.67,194.1])
      ceilingVent(l3,s,side*5.99,y+.307);
    for(const [i,s] of [26,43.27,80.43,104.61,131.39,167.72,187.88].entries()){
      const v=5.855*side;
      localBox(l3,s,v,y+2.27,3.154,.489,.125,0x323639);
      for(const k of [-1,1]) {
        const p=l3.at(s+.064*k,v);
        const exit=i===1?k<0:i===2?k>0:i===4?k<0:i===5?k>0:false;
        sign(exit?'↑  나가는 곳  ·  환승':'③  '+service3(side),p.x,y+2.512,p.z,3.07,.392,p.rot+(k<0?Math.PI:0),
          '#272b2e',exit?'#f6d650':'#fafafa');
        localBox(l3,s,v+k*1.08,y+2.755,.037,.343,.022,inox);
      }
    }
    // The platform guide connects the warned lower landings to a quiet
    // walking strip behind the waiting passengers.
    for(const b of banks3.filter(b=>b.side===side)){
      const s=b.end+b.dir*1.445;
      guideCourse([l3.at(s,side*6.12),l3.at(s,b.centre)],y);
    }
    guideCourse([l3.at(149.68,side*6.12),l3.at(149.68,side*8.61)],y);
    detailRooms[11].jobs.push(()=>waiting3(plan,side));
  }
  // Gate lines sit between the facing groups of stairs. The bank pitch
  // gives a clear 96 cm between the readers and an open centre lane.
  const piers3=[39.71,49.44,57.97,78.03,88.4,104.52,121.33,130.01,157.19,168.22,178.77];
  function gates3() {
    const f=l3,y=B2;
    for(const s of [66.55,140.42])bank(f,s,y,10,3,false,1.4);
    for(const side of [-1,1]){
      for(const s of piers3)column(f,s,side*3.5,y,3,3.1);
      for(const s of [38.5,61.74,105.61,126.7,172.86])ceilingVent(f,s,side*1.42,y+.283);
      for(const s of [side<0?120.9:110.1,side<0?182.31:168.94])facilities(f,s,side*11.91,y);
      const machine=f.at(side>0?126.58:97.18,side*11.58);
      fareKiosks(machine.x,machine.z,y,machine.rot+side*Math.PI/2,4);
      for(const s of [45.45,92,117,160.22])adPier(f,s,side*3.5,y,3);
    }
    room(f,83.26,10.76,y,'고객안전실 · 역무실');
    for(const [s,v] of [[104.17,11.7],[174.03,11.66],[44.18,-11.55]])bench(f,s,v,y);
    for(const [i,[s,v]] of [[41.55,12.16],[60.45,-12.16],[105.58,12.16],[174.66,-12.16],[175.24,12.16]].entries())
      adPanel(f,s,v,y,{wide:true,face:Math.sign(v),theme:i+3});
    const t=[[0,'타는 곳','Tracks','3']],to9=[[0,'갈아타는 곳','Transfer','9']],to7=[[0,'갈아타는 곳','Transfer','7']];
    const x=[[0,'나가는 곳','Exit','exit']];
    const stairs=[[-1,'교대 방면','Gyodae','3'],[1,'잠원 방면','Jamwon','3']];
    const reverse=[[-1,'잠원 방면','Jamwon','3'],[1,'교대 방면','Gyodae','3']];
    directions({at:l3.at,height:3.18},y+.053,'339-fare',[
      [36.12,t,to9,0,5.61],[59.5,reverse,stairs,0,6.37],
      [66.55,x,t,0,6.4],[89.2,x,t,0,5.14],[115.73,t,x,0,5.14],
      [140.42,t,x,0,6.4],[151.6,reverse,stairs,0,6.37],[172.24,to7,t,0,5.61]
    ]);
    const guide=[34.19,61.78,85.54,93.67,100.84,110.09,125.19,149.68,178.12];
    for(const [a,b] of [[34.19,65.47],[67.63,139.34],[141.5,178.12]]){
      const path=[a,...guide.filter(s=>s>a&&s<b),b];
      guideCourse(path.map(s=>f.at(s,0)),y);
    }
    // At each pair, separate the warnings at the foot of the flight
    // from the long direction strips. Leave room for the lift frontage.
    for(const side of [-1,1]){
      const course=(...stops)=>guideCourse(stops.map(([s,v])=>f.at(s,side*v)),y);
      course([61.78,.38],[61.78,9.2],[65.36,9.2]);
      course([61.39,9.2],[57.92,9.2]);
      course([149.68,.38],[149.68,7.76],[149.68,8.61]);
      course([149.29,7.76],[146.25,7.76],[146.25,9.2]);
      course([150.07,7.76],[153.53,7.76],[153.53,9.2]);
      const east=side<0,a=east?93.67:100.84,b=east?100.84:110.09;
      const pair=upperBanks3.filter(bank=>bank.side===side);
      course([a,.38],[a,9.2],[pair[0].end+1.123,9.2]);
      course([b,.38],[b,9.2],[pair[1].end-1.123,9.2]);
      if(east)course([a+.39,9.2],[97.18,9.2],[97.18,10.27]);
      else{
        course([85.54,.38],[85.54,8.51]);
        course([125.19,.38],[125.19,10.27]);
      }
    }
  }
  function beltDetail3(a,b,v,dir) {
    const L=b-a,m=(a+b)/2,finish={tex:'metal',color:0xcdd0cc,gloss:.53};
    for(const sign of [-1,1]){
      const edge=v+sign*.645;
      const member=(offset,h,w,t,mat)=>localBox(l3,m,edge+offset*sign,B2+h,w,t,L,mat);
      member(0,.009,.161,.158,finish);
      member(-.03,.143,.088,.057,0x4b4e50);
      member(.008,.181,.026,.714,{tex:'glass',color:0xc1d4d6});
      member(0,.864,.083,.049,0xbabbbc);
      member(0,.936,.09,.07,0x292b2c);
      const n=Math.ceil(L/2.35);
      for(let j=0;j<=n;j++)localBox(l3,a+j*L/n,edge,B2+.14,.053,.73,.044,finish);
      for(const end of [a,b]){
        localBox(l3,end,edge,B2+.012,.165,1.013,.23,satin);
        localBox(l3,end,edge,B2+.887,.176,.081,.249,paint((end===a)===(dir>0)?0x70dfac:0xff8170));
      }
    }
    for(const x of [a+.113,b-.113]){
      localBox(l3,x,v,B2+.035,1.15,.009,.221,finish);
      localBox(l3,x,v,B2+.049,1.15,.012,.043,0xf9bc3b);
    }
    for(let s=a+2.49;s<b-1;s+=6.11){
      const mark=(u,t)=>{const p=l3.at(s+u*dir,v+t);return [p.x,B2+.05,p.z];};
      for(const k of [-1,1])K.quad(0xd0d4cf,[mark(.097,0),mark(-.062,.176*k),mark(-.128,.176*k),mark(.022,0)],[0,1,0]);
    }
  }
  function transfer3(){
    // Openings, belt flanks and warning tiles come from the same plan.
    // The centre aisle stays clear in both directions.
    for(const [a,b,v,dir] of [[49.51,98.89,14.27,-1],[111.57,161.28,14.27,-1],
        [49.51,111.57,18.02,1],[119.47,161.28,18.02,1]]){
      const p=l3.at(dir>0?a:b,v),q=l3.at(dir>0?b:a,v);
      K.ramp(p.x,p.z,q.x,q.z,{ya:B2+.031,yb:B2+.031,w:1.29,mat:0x454e53,move:.65,rails:true});
      beltDetail3(a,b,v,dir);
      for(const x of [a,b])localBox(l3,x+(x===a?-.49:.49),v,B2+.01,1.28,.01,.56,'station-tactile');
    }
    guideCourse([l3.at(32.52,16.09),l3.at(178.76,16.09)],B2);
  }

  function transferDetails3(){
    const y=B2,f=l3;
    const to7=[[0,'갈아타는 곳','Transfer','7']],to9=[[0,'갈아타는 곳','Transfer','9']];
    directions({at:f.at,height:3.18},y,'339-west',[
      [45.19,to7,to9,16.08,5.55],[78.94,to7,to9,16.08,4.8],
      [114.36,to7,to9,16.08,4.92],[151.93,to7,to9,16.08,4.62],
      [176.77,[[0,'7호선','Line 7','7'],[-1,'타는 곳','Tracks','3']],to9,16.08,5.73]
    ]);
    for(const side of [-1,1]){
      const v=side<0?12.91:19.28;
      for(const [i,s] of [54.62,83.24,98.2,128.53,154.51].entries()){
        adPanel(f,s,v,y,{wide:true,face:side,theme:i+1+Number(side<0)});
      }
      for(const h of [.21,.329,2.62,2.812]){
        const v0=side>0?19.376:12.81;
        localBox(f,104.665,v0,y+h,.038,h===2.62?.102:.039,123.34,h===2.62?(side>0?0x636440:0xb09865):satin);
      }
    }
    // A static message and signal housing. No real-time service claims.
    for(const [s,k,line] of [[64.29,-1,7],[146.04,1,9]]){
      for(const v of [15.08,17.1])localBox(f,s,v,y+2.82,.026,.28,.03,inox);
      localBox(f,s,16.09,y+2.16,3.164,.695,.161,0x333735);
      const p=f.at(s+k*.093,16.09);
      sign(line===7?['⑦   열차 이용 안내','오른쪽으로 걸어가세요']:['⑨   열차 이용 안내','일반  ·  급행   승강장 확인'],
        p.x,y+2.515,p.z,3.08,.585,p.rot+(k<0?Math.PI:0),'#151d1e','#ffd76b');
    }
    const a=l3.at(193.61,6.84),passage=frame([[a.x,a.z],opening7],true);
    directions({...passage,height:2.9},y-.05,'339-south',[
      [3.31,to7,[[0,'3·9호선','Transfer','39']],0,5.16],[passage.length-2.61,to7,[[0,'갈아타는 곳','Transfer','39']],0,5.16]
    ]);
    for(const side of [-1,1])for(let i=0;i<3;i++){
      adPanel(passage,5.48+i*6.08,side*2.646,y,{wide:true,face:side,theme:i+2*side+3});
    }
  }
  function concourse3(){
    // Mezzanine, main gates and the parallel paid Line 7–9 transfer way
    // share a continuous slab. Two openings connect the transfer way at
    // either end, clear of all four pairs of landings.
    const poly=bay3(29,186,-12.36,19.46);
    const bases=[],lamps=[];
    for(const s of piers3)for(const side of [-1,1])bases.push({p:l3.at(s,side*3.5),r:1.86});
    for(const b of [...banks3,...upperBanks3])bases.push({p:l3.at((b.lo+b.hi)/2,b.centre),r:7.44,depth:4.1});
    for(let s=31.38,i=0;s<185;s+=4.655,i++) {
      for(const v of [-10.13,-6.07,-2.323,2.323,6.07,10.13,14.21,17.62]){
        if(Math.abs(v)===10.13&&([...banks3,...upperBanks3].some(b=>s>b.lo-1.61&&s<b.hi+1.61)||Math.abs(s-149.68)<3.26))continue;
        if(v===10.13&&s>180.5)continue;
        light(l3,s,v,B2+3,2.56);
        lamps.push({p:l3.at(s,v),length:2.56});
      }
    }
    const deck=deckStone(l3,332,20,B2,lamps,bases,3);
    K.slab(poly,B2,{mat:deck,holes:banks3.map(b=>b.opening),thick:.28,edgeMat:0x84898a});
    K.slab(poly,B2+3.18,{mat:'concrete',under:'station-grid',walk:false,thick:.08,holes:upperBanks3.map(b=>b.opening)});
    zone3(poly,'B2','환승 대합실','승강장 · 7·9호선 환승');
    zone3(bay3(42,170,12.72,19.46),'B2','7·9호선 연결통로','7호선 방면 · 9호선 방면',6);
    const close=(a,b)=>wall3(a,b,B2,3.18,'station-panels');
    close([29,-12.36],[32,-12.36]);close([39,-12.36],[186,-12.36]);
    close([29,-12.36],[29,9]);close([29,16],[29,19.46]);
    close([29,19.46],[186,19.46]);
    close([42.98,12.72],[166.35,12.72]);
    close([186,-12.36],[186,-1.36]);
  }
  const eight3=[[-39.102497736,-88.43092065],[-41.72465022,-87.448924545]];
  function linkEight3(){
    // Shared sill spans u=-52.7..-49.9, v=21.75 in the mall frame.
    // Fit both end chords exactly and flare outward towards the 3 concourse.
    const [a,b]=eight3,[c,d]=plan3([3.42,.02],[3.42,4.57]);
    const poly=[a,c,d,b],mid=(p,q)=>p.map((n,i)=>(n+q[i])*.5);
    const pass=frame([mid(a,b),mid(c,d)],true);
    K.slab(poly,B1,{mat:'station-granite'});
    K.slab(poly,B1+3.04,{under:'station-grid',mat:'concrete',thick:.08,walk:false});
    for(const [l,r] of [[a,c],[b,d]]){
      K.wall(...l,...r,B1,B1+3.04,{mat:'station-panels',thick:.137});
      K.wall(...l,...r,B1,B1+.168,{mat:0x3b4248,thick:.184,solid:false});
    }
    K.wall(...a,...b,B1+2.75,B1+3.04,{mat:'station-panels',thick:.089});
    K.wall(...c,...d,B1+2.96,B1+3.18,{mat:'station-panels',thick:.089});
    for(const s of [2.08,6.28])light(pass,s,0,B1+2.847,2.295);
    guideCourse([pass.at(0),pass.at(pass.length),l3.at(8.23,0)],B1);
    directions({...pass,height:3.04},B1,'339-eight',[
      [3.77,[[0,'타는 곳','Tracks','3']],[[0,'8번 출구','Exit 8','exit']],0,2.71]
    ]);
    zone3(poly,'B1','8번 출구 연결통로','지하상가 · 신세계 · 3호선');
  }
  // The B1 cross-passage between Sweet Park and the terminal remains the
  // sole floor at their handoff. Join both new halls to its actual cut edges.
  function upperHall3(north,south){
    const f=l3,y=B1,h=3.18;
    const upperLight=(s,v,len=2.46)=>{
      light(f,s,v,y+h-.174,len);return {p:f.at(s,v),length:len};
    };
    for(const b of upperBanks3)pairedEscalators(f,b,B1,B2,'B1','B2','station-panels',
      '3호선 대합실 연결 계단','지하 1층 경부선 · 지하 2층 개찰구',true);
    const trunk=plan3([3.42,-5.18],[76.93,-5.18],[76.93,-21.28],[115.82,-21.28],
      [115.82,-12.77],[115.82,5.39],[124.8,5.39],[124.8,9.81]);
    const back=plan3([124.8,20.36],[76.93,20.36],[76.93,5.36],[3.42,5.36]);
    const northPoly=[...trunk,...north,...back];
    const east=plan3([139.82,9.66],[169,9.66],[169,6.67],[185.5,6.67],[185.5,22.78],[169,22.78],[169,20.31],[139.82,20.31]);
    const southPoly=[south[0],...east,south[1]];
    const bases=[],lamps=[];
    for(const b of upperBanks3)bases.push({p:f.at((b.s+b.end)/2,b.centre),r:6.8,depth:4.11});
    for(let s=5.74;s<184.81;s+=4.64){
      if(s>125&&s<139.82)continue;
      if(s<115.12)for(const v of [-3.43,0,3.47])lamps.push(upperLight(s,v));
      if(s>=115.12)for(const v of [11.57,15,18.47]){
        if(s>181&&v<13)continue;
        lamps.push(upperLight(s,v));
      }
      if(s>78.8&&s<115.12&&upperBanks3.every(b=>s<b.lo-1.5||s>b.hi+1.5))
        for(const v of [-9.22,9.22])lamps.push(upperLight(s,v));
      if(s>78.8&&s<115.12)for(const v of [-14.03,-18.94,14.03,18.13])lamps.push(upperLight(s,v));
    }
    const deck=deckStone(l3,331,23,y,lamps,bases,h-.17);
    const surfaces=(poly,holes,name)=>{
      K.slab(poly,y,{mat:deck,holes,thick:.28,edgeMat:0x748187});
      K.slab(poly,y+h,{under:'station-grid',mat:'concrete',walk:false,thick:.08});
      zone3(poly,'B1',name,'지하 2층 개찰구 · 경부선 · 시코르');
    };
    surfaces(northPoly,upperBanks3.map(b=>b.opening),'상부 대합실');
    surfaces(southPoly,[],'남쪽 통로');
    for(const [poly,skip] of [[northPoly,trunk.length],[southPoly,southPoly.length-1]]){
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length];
        if(poly===northPoly&&i===poly.length-1){
          wall3([3.42,-5.18],[3.42,.02],y,h,'station-panels');
          wall3([3.42,4.57],[3.42,5.36],y,h,'station-panels');
        }else if(i===skip)K.wall(...a,...b,y+2.96,y+h,{mat:'station-panels',thick:.104});
        else K.wall(...a,...b,y,y+h,{mat:'station-panels',thick:.15});
      }
    }
    linkEight3();
    // Local accessible connection to the south end of the transfer way.
    const cabin=f.at(183.23,10.92);
    lift(cabin.x,cabin.z,cabin.rot-Math.PI/2,[
      {label:'B1',y:B1,name:'터미널 · 신세계 연결통로'},
      {label:'B2',y:B2,name:'3호선 대합실 · 7호선 연결'}],
      '3호선 남쪽 연결통로 승강기',false,true);
    upperFit3(f,y);
    const c=f.at(106.82);
    K.spawn({name:'B1 · 3호선 중앙 계단',x:c.x,y,z:c.z,yaw:Math.atan2(-c.ux,-c.uz)});
  }
  // At a positive stationing, +v is on the passenger's right.
  function upperFit3(f,y){
    const q=(s,v=0)=>f.at(s,v);
    const guide=(...path)=>guideCourse(path.map(([s,v])=>q(s,v)),y);
    guide([8.23],[78.62],[86.47],[104.86],[104.86,15],[123.91,15],[128.86,15]);
    guide([138.53,15],[183.23,15],[183.23,13.52]);
    guide([78.62,-.337],[78.62,-9.2],[79.9,-9.2]);
    guide([86.47,.337],[86.47,9.2],[88.5,9.2]);
    guide([123.91,14.664],[123.91,9.2],[123.04,9.2]);
    guide([105.19],[114.72],[114.72,-9.2],[114.38,-9.2]);
    guideCourse([q(183.23,13.5),q(183.23,16.09)],B2);
    const trains=[[0,'타는 곳','Tracks','3']],out=[[0,'8번 출구 · 지하상가','Exit 8 · Goto Mall','exit']];
    const bus=[0,'경부선 · 영동선','Gyeongbu · Yeongdong','bus'];
    const south=[[0,'엘리베이터','Elevator','3']];
    const stops=[[-1,'경부선 · 영동선','Gyeongbu · Yeongdong','bus'],[1,'신세계백화점','Shinsegae','exit']];
    const reverse=[[-1,'신세계백화점','Shinsegae','exit'],[1,'경부선 · 영동선','Gyeongbu · Yeongdong','bus']];
    directions({at:f.at,height:3.18},y,'339-upper',[
      [15.02,[...trains,bus],out,0,6.14],[54.46,[...trains,bus],out,0,6.14],
      [74.91,[[-1,'타는 곳','Tracks','3'],[0,'경부선','Gyeongbu','bus']],out,0,6.15],
      [83.15,[[1,'타는 곳','Tracks','3'],[0,'경부선','Gyeongbu','bus']],out,0,6.15],
      [98.19,[[0,'타는 곳','Tracks','3'],[1,...bus.slice(1)]],out,0,6.08],
      [78.82,trains,[[0,'나가는 곳','Exit','exit']],-9.2,4.41],
      [87.23,trains,[[0,'나가는 곳','Exit','exit']],9.2,4.41],
      [113.79,[[0,'나가는 곳','Exit','exit']],trains,-9.2,4.29],
      [122.93,[[0,'나가는 곳','Exit','exit']],trains,9.2,4.29],
      [116.78,[[-1,'타는 곳','Tracks','3'],bus],[[1,'8번 출구','Exit 8','exit']],15,6.07],
      [126.47,stops,[[1,'타는 곳','Tracks','3'],[0,'8번 출구','Exit 8','exit']],15,6.59],
      [141.81,south,reverse,15,6.49],
      [167.66,south,reverse,15,6.49]
    ]);
    const west=frame(plan3([104.86,2.1],[104.86,19.91]),true);
    directions({...west,height:3.18},y,'339-corner',[
      [9.04,[[1,...bus.slice(1)]],[[1,'8번 출구','Exit 8','exit'],[0,'타는 곳','Tracks','3']],0,5.37]
    ]);
    // Long panels end at the openings. Return walls retain a stone plinth.
    for(const [a,b,v] of [[3.42,76.93,-5.18],[3.42,76.93,5.36],[76.93,124.8,20.36],
        [139.82,169,9.66],[139.82,169,20.31],[169,185.5,6.67],[169,185.5,22.78]]){
      const side=v>0&&v!==9.66&&v!==6.67?1:-1;
      for(const [k,h,m] of [[0,.161,0x45494a],[.171,.016,inox],[2.541,.083,0xb28662],[2.648,.022,inox],[2.952,.12,0x99978c]])
        localBox(f,(a+b)/2,v-side*.088,y+k,.048,h,b-a-.055,m);
    }
    for(const s of [13.6,23.2,32.8,42.4,52,61.6,71.2,79.97,91.18,100.49,110.24,144,154,164.6,174,180.61]){
      const offset=s>135?15:0;
      for(const flank of [-1,1]){
        const v=offset+flank*3.18;
        column(f,s,v,y,3,3.104);
        ceilingVent(f,s-2.4,offset+flank*1.72,y+.288);
      }
    }
    for(const v of [-13.62,13.62])for(const s of [79.97,91.18,100.49,110.24])column(f,s,v,y,3,3.104);
    for(const side of [-1,1]){
      for(const [i,s] of [10.58,26.5,45.35,67.6,148.89,160.12].entries()){
        const v=(side===1?5.36:-5.18)+(s>135?14.92:0);
        adPanel(f,s,v-side*.149,y,{wide:true,face:side,theme:i+side+1});
      }
    }
    for(const [s,v] of [[19.63,-4.58],[36.94,4.76],[58.27,-4.58],[87,19.78],[116.74,19.78],[155.18,19.73],[178.38,22.18]])bench(f,s,v,y);
    for(const [s,v] of [[31.28,-4.71],[61.36,4.89],[81.73,19.89],[150.3,19.84],[173.62,7.15]])facilities(f,s,v,y);
    for(const [s,v] of [[40.12,4.78],[105.8,19.75],[107.01,19.75],[174.81,22.21]])vending(f,s,v,y);
    upperBays3(f,y);
  }
  // Seven small units appear on the east side in the B1 plan. The tenants
  // and internal fittings here are interpretations, not a current directory.
  function upperBays3(f,y){
    const specs=[
      ['물품보관함','LOCKERS',0x375566,0xc1cace],
      ['문고','BOOKS',0x693d37,0xe8c998],
      ['꽃집','FLOWERS',0x294638,0xcabda5],
      ['커피','COFFEE',0x2e3330,0xaa8055],
      ['제과점','BAKERY',0x773528,0xeec889],
      ['편의점','CONVENIENCE',0x00696c,0xefeee4],
      ['교통카드','TICKETS',0x253953,0xc4c7c8]
    ];
    const start=80.87,pitch=4.887;
    for(let i=0;i<=specs.length;i++){
      const s=start+i*pitch;
      localBox(f,s,-19.66,y,3.053,3.103,.136,'station-panels',true);
      localBox(f,s,-18.112,y,.162,3.101,.177,satin);
      if(!i)continue;
      const mid=s-pitch/2,v=-18.19;
      const {b,plate}=fixtureFace(f.at(mid,v),y,-1);
      const [title,roman,dark,wood]=specs[i-1];
      b(0,-2.86,0,pitch-.143,.11,2.782,wood,true);
      b(0,-1.43,2.743,pitch-.14,3.17,.28,0xd3ccbd);
      b(0,.021,2.8,pitch-.13,.349,.33,0x817d75);
      b(0,.056,2.28,pitch-.14,.362,.547,dark);
      b(0,.076,2.262,pitch-.16,.344,.028,inox);
      b(0,-.317,2.687,pitch-.35,.123,.078,paint(0xfff3db));
      b(0,-1.62,2.684,pitch-.51,.148,.072,paint(0xfff7e8));
      plate(-.407,.237,2.55,1.834,.337,title,null,'#fff5dd');
      plate(1.073,.237,2.51,1.044,.149,roman,null,'#fff5df');
      for(const flank of [-1,1]){
        b(flank*2.243,-.23,.004,.124,.672,2.284,dark,true);
        b(flank*2.243,.116,.056,.106,.036,2.17,wood);
      }
      // The counter and rails remain solid even while the loose stock sleeps.
      if(i===7){
        const machine=f.at(mid,-19.56);
        fareKiosks(machine.x,machine.z,y,machine.rot-Math.PI/2,3);
        continue;
      }
      if(i===1){
        b(0,-.481,.013,4.37,1.16,2.24,0x333f4a,true);
      }else{
        b(0,-2.48,0,4.542,.585,2.04,dark,true);
        for(const d of [-1,1]){
          const w=d>0?.971:2.431;
          const a=d*(2.16-w*.5);
          b(a,-.123,.03,w,.743,.749,wood,true);
          b(a,-.123,.042,w,.758,.079,0x343531);
          b(a,-.123,.778,w+.039,.82,.06,d===1?inox:dark);
        }
      }
      detailRooms[13].jobs.push(()=>stock3(f.at(mid,v),y,i,dark,wood));
    }
  }

  function stock3(p,y,i,dark,wood){
    const {b,plate,face,drum,rod}=fixtureFace(p,y,-1);
    const ink=0x343431,ivory=0xf5eed9;
    if(i===1){
      for(let col=0;col<9;col++){
        const a=(col-4)*.465;
        if(col===4){
          b(0,.121,.075,.447,.085,2.071,dark);
          b(0,.167,.864,.378,.074,.513,ink);
          b(0,.21,1.044,.301,.023,.275,paint(0xb3d8ed));
          plate(0,.232,1.191,.276,.076,'보관  ·  찾기',null,'#1b3e62');
          b(.063,.221,.951,.165,.063,.028,satin);
        }else for(let row=0;row<4;row++){
          const h=.093+row*.517;
          b(a,.12,h,.454,.078,.508,row===3?0x9aadb3:wood);
          b(a-.139,.173,h+.271,.063,.04,.093,ink);
          b(a-.139,.193,h+.34,.036,.009,.012,paint(0x60ac8c));
          b(a+.124,.16,h+.351,.096,.014,.048,ivory);
          for(let j=0;j<3;j++)b(a,.16,h+.084+j*.014,.093,.009,.007,ink);
        }
      }
      return;
    }
    // Reader, register, receipt slot and a card stand at the short counter.
    b(1.689,-.129,.844,.485,.292,.069,ink);
    b(1.689,-.128,.908,.072,.042,.268,satin);
    b(1.689,-.126,1.083,.538,.075,.362,ink);
    b(1.689,-.081,1.111,.488,.031,.311,0x374444);
    b(1.349,.063,.84,.146,.204,.158,dark);
    b(1.349,.067,.999,.093,.058,.018,ivory);
    b(1.909,.119,.836,.141,.178,.083,0x303640);
    b(1.909,.119,.92,.108,.092,.01,0x717c84);
    const labels=['','소지품','신간 · 잡지','오늘의 꽃','에스프레소','오늘 구운 빵','음료 · 과자'];
    plate(1.689,-.055,1.267,.426,.108,labels[i],null,'#fff6dc');
    const random=K.rand(32100+i*84);
    const colour=(...palette)=>palette[Math.floor(random()*palette.length)];
    const cover=()=>colour(0x812f27,0x545643,0xd4a251,0xdcc6a4,0xc4c5c7,0x52606f,0x5b9287,0xd7e2d2);
    for(let row=0;row<4;row++){
      const h=.196+row*.47;
      b(0,-2.124,h,4.447,.323,.041,wood);
      b(0,-1.957,h,4.328,.017,.024,inox);
      b(0,-2.1,h+.424,4.203,.087,.012,paint(0xf8f3da));
      for(let j=0;j<12;j++){
        const a=(j-5.5)*.353;
        if(i===2){
          const height=.217+random()*.134,w=.162+random()*.08;
          b(a,-2.141,h+.041,w,.108,height,cover());
          b(a,-2.08,h+height*.68,w*.69,.014,.023,ivory);
          b(a,-2.078,h+height*.53,w*.49,.014,.007,ink);
        }else if(i===3){
          if(row>=2||j%2===0)continue;
          drum(a,-2.094,h+.042,.099,.131,ivory);
          for(let k=0;k<4;k++)rod(a,-2.09,h+.167,a+(k-1.52)*.056,-2.11,h+.278+random()*.136,.047,colour(0x587649,0x648557,0x455d36),6);
        }else if(i===4){
          if(row===0)continue;
          drum(a,-2.123,h+.041,.074,.157,colour(0xa17756,0xc6a787,ivory));
          drum(a,-2.123,h+.199,.083,.026,ink);
        }else if(i===5){
          b(a,-2.137,h+.041,.338,.207,.038,0xb78349);
          for(let k=0;k<2;k++)drum(a+k*.134-.067,-2.126,h+.082,.064,.109,colour(0xe2bb77,0xc7894b,0xc17926),8);
        }else{
          drum(a,-2.124,h+.041,.071,.178,cover(),8);
          drum(a,-2.124,h+.219,.07,.03,ivory,8);
        }
      }
    }
    if(i===2){
      for(const r of [0,1])for(let j=0;j<8;j++){
        const a=-1.944+.29*j,h=.849+r*.23,d=-r*.325;
        b(a,d,h,.246,.173,.063,ivory);
        b(a,d,h+.063,.246,.183,.02,cover());
        b(a,d-.059,h+.085,.143,.051,.011,ivory);
      }
      b(-.936,-.304,.839,2.34,.238,.215,wood);
    }else if(i===3){
      for(let j=0;j<5;j++){
        const a=-1.91+.486*j,d=-.076-(j%2)*.147;
        drum(a,d,.844,.142,.243,j%2===0?0xdcc7ac:satin);
        drum(a,d,1.081,.157,.043,dark);
        for(let k=0;k<8;k++){
          const x=a+(random()-.5)*.413,z=d+(random()-.5)*.33,h=1.368+random()*.286;
          rod(a,d,1.1,x,z,h,.02,colour(0x356542,0x5c8451),6);
          rod((a+x)/2,(d+z)/2,(h+1.1)/2,x+(k%2?-.06:.06),z,h-.081,.044,0x6a8446,6);
          drum(x,z,h-.041,.062,.107,colour(0xfaf0db,0xd48286,0xe48759,0xebcd7a,0xf2b6ab),7);
        }
      }
    }else if(i===4){
      b(-.859,-2.081,.89,2.164,.052,1.12,ink);
      for(const [j,t] of ['ESPRESSO','아메리카노     3.0','카페라테        3.5','플랫 화이트    3.5','콜드브루        4.0'].entries())
        plate(-.859,-2.046,1.812-.186*j,1.88,.123,t,null,'#fff1ce');
      b(-1.353,-.164,.88,1.013,.478,.502,inox);
      for(const h of [.844,1.413])b(-1.353,-.164,h,1.069,.519,.046,ink);
      for(let j=0;j<6;j++)drum(-1.751+.161*j,-.123,1.461,.072,.127,ivory,9);
      for(let j=0;j<3;j++){
        const a=-.521+.269*j;
        for(let k=0;k<4+j;k++)drum(a,-.051,.841+.062*k,.089,.127,k%2===0?ivory:0xd2bca5,10);
      }
    }else if(i===5){
      for(const h of [.849,1.121,1.393]){
        b(-.932,-.122,h,2.367,.686,.028,wood);
        for(let j=0;j<8;j++)for(const d of [-.264,.061]){
          const a=-1.917+j*.28;
          drum(a,d,h+.034,.114,.106,colour(0xd59044,0xcc955d,0xa95128),10);
          drum(a,d,h+.139,.091,.019,0xe4b679,10);
        }
      }
      for(const a of [-2.113,.24])b(a,.208,.837,.027,.025,.632,inox);
      b(-.933,.209,.843,2.348,.012,.567,{tex:'glass',color:0xd5e9e4});
    }else{
      for(let j=0;j<9;j++){
        const a=-1.94+j*.253;
        b(a,-.202,.842,.19,.237,.283,cover());
        b(a,-.071,.997,.143,.012,.044,ivory);
        drum(a,.121,.841,.061,.156,cover(),9);
        drum(a,.121,.998,.061,.009,inox,9);
      }
    }
  }
  // Terminate on the actual inner wall of the Line 7 bend. An offset point
  // on its centreline would leave a narrow diagonal slot in the landing.
  const north7=l7.edge(14.8);
  const at7=d=>{
    const [x,z]=north7[1],dx=x-north7[0][0],dz=z-north7[0][1];
    return [x+dx*d/Math.hypot(dx,dz),z+dz*d/Math.hypot(dx,dz)];
  };
  const opening7=at7(-6.14);
  function connectSeven3(){
    const p=plan3([186,-1.36],[193.61,-1.36],[193.61,3.74]);
    const q=plan3([193.61,9.94],[193.61,19.46],[186,19.46]);
    const poly=[...p,at7(-9.24),at7(-3.04),...q];
    const lamps=[];
    const turn=l3.at(193.61,6.84),walk=frame([[turn.x,turn.z],opening7],true);
    for(const v of [1.3,6.83,11.85,16.32]){
      light(l3,189.8,v,B2+2.748,2.24);
      lamps.push({p:l3.at(189.8,v),length:2.24});
    }
    for(let s=1.4;s<walk.length-1;s+=4.06){
      light(walk,s,0,B2+2.748,2.24);
      lamps.push({p:walk.at(s),length:2.24});
    }
    zone3(poly,'B2','남쪽 환승통로','7호선 대합실 · 3·9호선 환승');
    K.slab(poly,B2,{mat:deckStone(l3,337,21,B2,lamps,[],2.75)});
    K.slab(poly,B2+2.9,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
    for(let i=1;i<poly.length;i++)if(i!==4)K.wall(...poly[i-1],...poly[i],B2,B2+2.9,{mat:'station-panels',thick:.16});
    wall3([186,-1.36],[186,19.46],B2+2.82,.37,'station-panels');
    guideCourse([l3.at(179.04,16.09),l3.at(189.81,16.09),l3.at(189.81,6.84),turn,
      {x:opening7[0],z:opening7[1]}],B2);
  }
  tracks3();
  stairs3();
  concourse3();
  transfer3();
  connectSeven3();
  gates3();
  // 3호선 lower hall: what the old platform box provided under the B1 concourse (x -107..-73, z -104..-40) - W3 landing, the
  // concourse escalator foot and the doors to the east. It is no longer a platform, so it has no tracks or trains.
  const lowerHall3=hall([[-90,-104],[-90,-40]],34,B2,{deck:4,h:3.18,floor:'B2',name:'고속터미널역 3호선 하부 대합실',sub:'3호선 개찰구 · 승강장 연결통로',label:'3호선 타는 곳  ↑',roofHoles:[well3.rect,...concourse3Voids],openings:[{x:-73,z:-50,w:18},{x:-73,z:-85,w:12},{x:-73,z:-96,w:7}]});
  // end walls: the old platform box ran on to z=-225 / -25 and was open there; the hall now ends at z=-104 (below the W3 collar) and z=-40
  for(const z of [-104,-40])K.wall(-107,z,-73,z,B2,B2+3.18,{mat:'station-panels',thick:.18});
  for(let ss=26;ss<58;ss+=12.5)for(const v of [-11.6,11.6]){const q=lowerHall3.at(ss,v);if(!concourse3Voids.some(r=>q.x>r[0]-2&&q.x<r[2]+2&&q.z>r[1]-2&&q.z<r[3]+2))column(lowerHall3,ss,v,B2,3,3.09);}
  // The older W3 descent and food-floor entrance remain at their public
  // junctions. Route the connector around, never through, the B4 incline.
  const northLink3=hall([[-73,-96],[-32,-96],...plan3([20,-30],[35.5,-22.15],[35.5,-12.36])],
    7,B2,{floor:'B2',exactStart:true,deck:333,h:3.18,tactile:false,mat:'station-marble',
      name:'고속터미널역 3호선 북쪽 연결통로',sub:'3호선 타는 곳 · 지하상가 · 9호선',
      label:'3호선 타는 곳  ↑',signStations:[13,49],wallMat:'station-panels'});
  guideCourse(northLink3.points.map(([x,z])=>({x,z})),B2);
  // st-01: opaque shaft upstands close the 1.82 m slot above the platform
  // roof. End walls stop at the upper floor, leaving its landing walkable.
  for(const r of concourse3Voids)K.polyWalls(rect(...r),B2+3.18,B1,{mat:'station-panels',inner:'station-panels',thick:.12});
  platform(l7,B3,7,{width:14.8,openings:[],roofHoles:lowerCoreVoids,soffitCuts:coreCuts});
  // Same upstand round the 7호선 stair voids, between the platform roof and the B2 concourse floor.
  for(const poly of coreCuts)K.polyWalls(poly,B3+3.18,B2,{mat:'station-panels',inner:'station-panels',thick:.12});
  platform(l9,B5,9,{width:14.8,roofHoles:line9Voids,soffitCuts:line9Holes});
  lowerConcourse9(l9,B4,14.8);

  // Line 7's actual B2 concourse sits over its tracks with two distributed cores.
  const b2Holes=lowerCoreVoids;
  const gate7=100;
  const liftStation=(l7.length-8*19.75)/2+2*19.75+9.6+2.3;
  const steelPiers=[[117,-2.6,.5],[119.2,-3.1,.5]];
  for(const v of [-5.5,5.2])for(let s=104;s<=142.5;s+=5.5){
    if(v===5.2&&(s>120.5||s===109.5))continue;
    if(!insideVoid(l7,s,v,[...b2Holes,...b1Voids],.8))steelPiers.push([s,v,.45]);
  }
  const concourse7=hall(l7.points,29.6,B2,{wallMat:lowerLining,waymarks:true,deck:2,floor:'B2',name:'고속터미널역 7호선 대합실',sub:'734 · 승차권 발매 · 역무실 · 화장실 · 3·9호선 환승',label:'7호선 타는 곳  ↓     3·9호선 환승  →',ads:true,clearBays:[[1,103,5.65],[1,121,4.2],[1,148,5.65]],tactile:false,gateStations:[gate7],holes:b2Holes,floorCuts:coreCuts,roofHoles:[...b1Voids,atrium7.bounds],openings:[{x:20,z:157,w:16,full:true},{x:opening7[0],z:opening7[1],w:6.2,full:true}]}); // no west opening: nothing lies beyond the hall's west wall near the Exit 4 lift
  for(const s of [0,concourse7.length]){
    const a=concourse7.at(s,-14.8),b=concourse7.at(s,14.8);
    K.wall(a.x,a.z,b.x,b.z,B2,B2+4.7,{mat:'station-ceramic'});
  }
  // The hotel's B2 reception/lockers overlap s40–90. Keep its furniture out of
  // the gate approach by moving the row beyond the hotel's western boundary.
  // Shared cores stay fixed; basement ownership is recorded in the research.
  gates(concourse7,gate7,B2,8,7,false,'');ticketBank(concourse7,119,14.17,B2);
  room(concourse7,103,12.4,B2,'역무실 · 고객안내');room(concourse7,148,12.4,B2,'화장실 · 수유실');
  for(let s=14;s<concourse7.length-12;s+=7.5)for(const v of [s<84?-12.74:-11,11]){
    if((v>0&&(s>24&&s<90||[103,121,148].some(c=>Math.abs(c-s)<4.12)))||Math.abs(s-liftStation)<2.0)continue;
    if(!insideVoid(concourse7,s,v,[...b2Holes,...b1Voids],2)){
      if(s<30) {const p=concourse7.at(s,v);K.cyl({x:p.x,z:p.z,y:B2,r:.48,h:2.88,mat:'station-granite',seg:24});}
      else column(concourse7,s,v,B2,Math.abs(s-gate7)<13?0:7,2.88,Math.abs(s-gate7)<13);
    }
  }
  for(const [s0,s1,v] of [[20,50,9],[40,70,-9],[84,140,-9],[84,140,9]]){
    const ss=[s0,...concourse7.lengths.filter(s=>s>s0&&s<s1),s1];
    for(let i=0;i<ss.length-1;i++){
      const a=concourse7.at(ss[i],v),b=concourse7.at(ss[i+1],v);
      const entrances=[[v>0?119:96,v>0?7:6]];
      if(s0===20)entrances.push([31.54,18.14]);
      if(s0===84)entrances.push([liftStation,1.85]);
      if(v>0&&s0===84)entrances.push([103,8.38]);
      const openings=entrances.filter(([centre,width])=>centre>ss[i]-width/2&&centre<ss[i+1]+width/2)
        .map(([centre,width])=>({at:centre-ss[i],w:width,y0:B2,y1:B2+2.9}));
      K.wall(a.x,a.z,b.x,b.z,B2,B2+2.9,{mat:'station-ceramic',openings});
    }
    // New public-facing partitions carry the same close-set lightboxes as the
    // perimeter walls, with gaps at the dogleg, ticket bank and safety cabinets.
    for(let s=s0+2.6;s<s1-2;s+=s0===84?9.2:4.6){
      if(s0===20&&s<42.65)continue;
      if((s0===84&&Math.abs(s-liftStation)<3.5)||Math.abs(s-(v>0?119:96))<5||(v>0&&(Math.abs(s-103)<5.8||[110,132].some(q=>Math.abs(s-q)<3))))continue;
      const outsideAisle=s0===40,side=outsideAisle?1:Math.sign(v);
      if(s0===84&&v===-9&&Math.abs(s-123.4)<.01){
        // _77: the nearest left-wall bay is a white notice board, not an ad.
        const p=concourse7.at(s,-8.79);
        sign(['고속터미널역','이용 안내'],p.x,B2+1.42,p.z,1.2,1.8,p.rot-Math.PI/2,'#ecebe7','#46545a');
        continue;
      }
      adPanel(concourse7,s,v+(outsideAisle?-.17:-Math.sign(v)*.17),B2,{wide:true,face:side,theme:Math.floor(s/4.6)});
    }
  }
  // Corner retail opposite the east stair. Open the unused strip between
  // the lined wall and its outer shell. The service side stays closed.
  eastGallery(concourse7);
  function eastGallery(f){
    const y=B2,back=13.546;
    const charcoal=0x242227,aluminium=0xb7b9ba,walnut=0x6b4d35,brass=0xcfad78;
    const ivory=0xe4dfd5,bulb=paint(0xffe3ad),linen=0xf2e9d5,granite='station-street-granite';
    // View-dependent glare in a single pane. Most of the centre is
    // transmissive. Glazing bars, the steel drums and overhead lights
    // appear as soft verticals and narrow white strips at oblique angles.
    const glazing='station-7-shop-window';
    const pane=new K.THREE.MeshPhongMaterial({
      color:0x435557,shininess:52,specular:0x364647,transparent:true,
      opacity:.18,depthWrite:false,side:K.THREE.DoubleSide
    });
    pane.customProgramCacheKey=()=>glazing;
    pane.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eyeDir=normalize(vViewPosition);
        vec3 view=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
        float grazing=1.-abs(dot(eyeDir,normal));
        float phase=atan(view.x,view.z)*1.72;
        float band=abs(fract(phase+.36)-.5);
        float pier=1.-smoothstep(.02,.155,band);
        float bars=1.-smoothstep(.009,.046,abs(fract(phase*3.15+.45)-.5));
        float stripe=abs(fract((view.y+.04)*4.)-.5);
        float tube=(1.-smoothstep(.006,.089,stripe))*(1.-smoothstep(.218,.3,band));
        tube*=smoothstep(.01,.19,view.y);
        float haze=.029+.063*pier+.013*bars;
        outgoingLight=vec3(.034,.052,.058)+vec3(.89,.953,1.)*haze+vec3(.95,.92,.8)*tube;
        diffuseColor.a=min(.63,.118+.29*grazing*grazing+.12*pier+.13*tube);
      #include <opaque_fragment>
      `);
    };
    K.material(glazing,pane);
    const atlas='station-7-retail-finishes';
    K.texture(atlas,768,1024,(g,w,h)=>{
      const r=K.rand(7367);
      const fill=(x,z,w,h,c)=>{g.fillStyle=c;g.fillRect(x,z,w,h);};
      const wash=(u,d,s,t,c)=>{
        g.save();g.translate(u,d);g.scale(s,t);
        const fade=g.createRadialGradient(0,0,0,0,0,1);
        fade.addColorStop(0,c);fade.addColorStop(1,'rgba(0,0,0,0)');
        fill(-1,-1,2,2,fade);g.restore();
      };
      // Quarter-sawn boards run from the public threshold to the till.
      fill(0,0,w,512,'#34281e');
      for(let i=0;i<32;i++){
        const x=i*24;
        let z=-Math.floor(140*r());
        for(let j=0;j<5;j++){
          const H=172+Math.floor(r()*39);
          const tone=Math.floor(r()*34);
          fill(x+.4,z,23.1,Math.min(H-1,512-z),'rgb('+(143+tone)+','+(103+tone)+','+(69+tone)+')');
          for(let k=0;k<36;k++){
            fill(x+1+r()*21,z+.5+r()*37,.3+r(),r()*(H-39),k%2?'#ffffff18':'#381c112a');
          }
          z+=H;if(z>=512)break;
        }
      }
      for(const x of [111,657]){
        wash(x,443,139,104,'#170e08ea');wash(x,291,111,212,'#1c1004d3');
        wash(x,344,170,52,'#ffdf9ce3');
      }
      wash(384,79,381,66,'#160d06e8');
      for(const z of [51,192,338])for(const x of [212,556])wash(x,z,151,105,'#ffe1a189');
      wash(384,492,231,198,'#f5edde81');
      // Tall oak display wall with a spot on each side of the logo.
      fill(0,512,w,256,'#8f765e');
      for(let i=0;i<96;i++){
        const x=i*8;
        fill(x,512,6.4,256,i%2?'#e0c49eb3':'#ebd7b387');
        for(let j=0;j<6;j++)fill(x+r()*6,512,.48,256,'#301d081e');
      }
      wash(398,671,265,160,'#ffe5b6cf');
      for(const x of [128,384,640])wash(x,544,138,180,'#fff3c5dc');
      wash(384,756,431,99,'#291b0fe9');
      // Grey shutter blades under the five spots of a single fascia.
      const grad=g.createLinearGradient(0,768,0,1024);
      for(const [t,c] of [[0,'#80817e'],[.12,'#dfdfdb'],[.39,'#e1e1df'],[.76,'#c3c4c6'],[1,'#afb0ad']])
        grad.addColorStop(t,c);
      fill(0,768,w,256,grad);
      for(let j=0;j<5;j++)wash(71+j*157,799,137,102,'#fffffff1');
      for(let j=0;j<31;j++){
        fill(0,771+8*j,w,1.7,'#60646880');
        fill(0,773+8*j,w,1,'#f4f2ec');
      }
      for(const x of [0,767])wash(x,903,47,229,'#0d142391');
    },[1,1],{repeat:false});
    const uv=(a,b)=>[[.003,1-b],[.997,1-b],[.997,1-a],[.003,1-a]];
    const bays=[[25.38,5.82],[30.49,4.4],[36.65,7.92]];
    for(const s of [22.47,28.29,32.69,40.61]){
      const p=f.at(s,9.063);
      localBox(f,s,(back+9)/2,y,back-9,2.82,.19,granite,true);
      localBox(f,s,9.05,y,.34,2.29,.303,granite,true);
      for(const [h,w,r,m] of [[0,.125,.214,charcoal],[.13,.056,.214,inox],[2.185,.234,.367,pierMetal],
        [2.41,.04,.387,charcoal],[2.451,.235,.505,pierMetal],[2.686,.109,.538,inox]]){
        K.cyl({x:p.x,z:p.z,y:y+h,r,h:w,mat:m,seg:18,solid:false});
      }
    }
    localBox(f,31.54,back,y,.103,2.82,18.19,0x766f66,true);
    for(let i=0;i<bays.length;i++){
      const [s,width]=bays[i],kit=fixtureFace(f.at(s,9),y);
      const {b,P,rod,drum,face,plate,rot}=kit;
      const half=width/2-.12;
      const glass=(u,d,w)=>{
        const [x,h,z]=P(u,d,.068);
        box({x,y:h,z,w,d:.039,h:2.101,rotY:rot,mat:aluminium,solid:true,
          skip:['n','s','e','w','top','bottom']});
        face(u,d,.068,w,2.101,glazing);

        for(const h of [.05,2.095])b(u,d,h,w,.088,.105,aluminium);
        for(const side of [-1,1])b(u+side*(w*.5-.017),d,.065,.035,.094,2.061,aluminium);
        b(u,d+.032,.994,w-.071,.011,.021,i===2?0xafa69b:brass);
        b(u,d+.031,1.027,w-.071,.011,.008,ivory);
      };
      b(0,.029,2.174,width-.1,.421,.472,i===2?charcoal:0xb7b5b1);
      b(0,.025,2.638,width-.112,.434,.148,pierMetal);
      b(0,.216,2.636,width-.55,.064,.046,inox);
      b(0,.232,2.728,width-.96,.068,.047,paint(0xfff3d8));
      b(0,.185,2.165,width-.123,.125,.046,0x46403b);
      b(0,-2.31,.002,width-.224,4.32,.036,i===0?0x937156:0xa09f99);
      b(0,-.131,.015,width-.241,.251,.022,inox);
      if(i===0){
        const point=(u,d)=>P(u,d,.041);
        K.quad(atlas,[point(-half,-.179),point(half,-.179),point(half,-4.463),point(-half,-4.463)],
          [0,1,0],uv(.003,.498));
        face(0,-4.435,1.006,2*half,1.604,atlas,uv(.504,.748));
      }
      b(0,-2.23,2.595,width-.197,4.474,.196,i===0?0x4f4338:0x504d49);
      b(0,-4.463,0,width-.223,.039,2.61,i===2?0x625c55:0xc5b79e);
      if(i===0){
        // Open centre aisle between glass display cases, lit from below.
        for(const dir of [-1,1]){
          const u=dir*1.911;
          glass(u,-.195,1.724);
          b(u,-.719,.043,1.715,.991,.184,walnut,true);
          b(dir*2.434,-2.808,.035,.61,2.757,1.93,walnut,true);
          b(dir*1.719,-3.946,.035,1.029,.773,.991,walnut,true);
          b(dir*1.067,-.12,.026,.046,.094,2.137,brass);
          b(dir*1.067,-.041,.808,.026,.052,.55,0x4d4034);
        }
        b(0,-4.017,0,2.237,.774,.984,0x87705a,true);
        plate(0,.244,2.397,2.42,.248,'ACCESSORIES',null,'#2f2925');
        detailRooms[5].jobs.push(()=>boutique(kit));
      }else if(i===1){
        // Rolled white shutter, guide channels, sill, lock and a low grille.
        b(0,-.106,0,width-.241,.102,2.18,0xe2e0dc,true);
        b(0,-.032,.017,width-.279,.081,.113,0xa5a5a3);
        for(const side of [-1,1])b((half-.086)*side,-.055,.04,.12,.164,2.22,0x757779);
        face(0,-.044,.111,width-.428,2.058,atlas,uv(.754,.998));
        b(0,.016,.17,.23,.043,.067,0x727272);
        b(0,.041,.178,.151,.021,.039,0x2d3031);
        plate(0,.246,2.401,2.51,.304,'A–LOUNGE',null,'#171821');
      }else{
        // Shop windows either side of a solid central pier.
        b(0,-.214,0,.468,.847,2.224,charcoal,true);
        for(const side of [-1,1]){
          const pitch=(half-.266)/5;
          for(let k=0;k<5;k++){
            const u=side*(.245+pitch*(k+.5));
            glass(u,-.186,pitch-.008);
            if(k===2||k===3)rod(u+side*(k===2?.241:-.241),-.061,.862,u+side*(k===2?.241:-.241),-.061,1.336,.021,inox,8);
          }
          b(side*1.98,-.808,.042,3.193,.872,.122,0x4a4741);
        }
        plate(-2.044,.244,2.409,1.463,.354,'JUNO',null,'#f9f8ef',{pxPerM:321});
        plate(-1.347,.244,2.375,.33,.213,'N.B',null,'#c93d36');
        plate(2.044,.244,2.406,1.297,.256,['every day','new style'],null,'#d04f45');
        detailRooms[5].jobs.push(()=>apparel(kit));
      }
      if(i!==1)detailRooms[5].jobs.push(()=>{
        for(const x of [-1.62,1.62]){
          for(const d of [-.764,-2.806]){
            b(x,d,2.51,.054,1.86,.081,charcoal);
            for(const z of [-.544,.543]){
              drum(x,d+z,2.398,.085,.142,charcoal,10);
              drum(x,d+z,2.388,.066,.014,i===0?bulb:paint(0xfff5e6),10);
            }
          }
        }
      });
      for(let n=-2;n<=2;n++){
        const u=n*(width-.92)/4;
        rod(u,.268,2.612,u,.411,2.61,.011,charcoal,6);
        rod(u,.43,2.619,u,.387,2.537,.034,charcoal,8);
        rod(u,.387,2.537,u,.381,2.526,.027,bulb,8);
      }
    }
    function samples(kit,shape,points,height,scale=1){
      const positions=points.map(a=>kit.P(...a));
      const [x,,z]=positions[0];
      displayGoods(K,{name:'7호선 계단 앞 진열 · '+shape,shape,positions,angle:kit.rot,
        ground:relief(x,z),floor:'B2',floorY:y,height,scale:[scale,scale,scale],bothSides:true});
    }
    function boutique(kit){
      const {P,b,rod,drum,plate}=kit;
      for(const side of [-1,1]){
        const x=side*1.923;
        b(x,-.412,.217,1.699,.087,.023,bulb);
        for(const d of [-.53,-1.08])for(const u of [-.745,.745])
          rod(x+u,d,.22,x+u,d,1.477,.012,brass,6);
        for(const h of [.525,.994,1.434]){
          b(x,-.803,h,1.522,.604,.023,{tex:'glass',color:0xbdbfb3});
          b(x,-.496,h,1.539,.023,.023,brass);
          for(let j=-1;j<=1;j++){
            const u=x+j*.42;
            b(u,-.757,h+.026,.324,.313,.044,j===0?charcoal:linen);
            b(u,-.551,h+.027,.151,.042,.071,linen);
            b(u,-.528,h+.067,.095,.007,.013,walnut);
          }
        }
        for(const d of [-1.62,-2.19,-2.82,-3.533]){
          b(side*2.12,d,.431,.04,.488,1.34,linen);
          for(const h of [.469,.871,1.288,1.708]){
            b(side*2.035,d,h,.243,.494,.042,brass);
            b(side*2.061,d,h-.018,.144,.425,.013,bulb);
            for(const offset of [-.089,.102]){
              const stone=offset>0?0x3c6a5e:0x853d2c;
              drum(side*2.034,d+offset,h+.044,.06,.088,stone);
              drum(side*2.034,d+offset,h+.131,.033,.042,brass);
            }
          }
        }
        for(let j=-2;j<=2;j++){
          const u=x+j*.31,drop=.366+(j%2)*.123;
          rod(u,-.798,2.501,u,-.798,2.501-drop,.006,walnut,6);
          drum(u,-.798,2.409-drop,.043,.097,brass);
          drum(u,-.798,2.325-drop,.064,.085,bulb);
        }
        const line=(h)=>[-1,0,1].map(k=>[x+k*.42,-.764,h+.071]);
        samples(kit,'handbag',line(.525),.3);
        samples(kit,'hat',line(.994),.145,1.16);
        samples(kit,'wallet',line(1.434),.11,1.12);
      }
      b(0,-4.022,1.001,4.367,.89,.058,linen);
      b(0,-3.562,.071,4.091,.019,.864,0xa4845c);
      b(0,-3.539,.719,4.116,.029,.033,bulb);
      b(-.787,-4.029,1.063,.278,.173,.074,0x443d3b);
      b(-.787,-4.026,1.136,.078,.069,.235,0x443d3b);
      b(-.787,-4.011,1.264,.446,.062,.278,charcoal);
      b(0,-4.404,1.739,2.226,.046,.364,0x5e493a);
      plate(0,-4.372,1.923,1.756,.179,'ACCESSORIES',null,'#fff1ce');
      samples(kit,'birkinplant',[[1.441,-4.14,1.06]],.41,1.52);
      samples(kit,'handbag',[[.247,-3.835,1.06],[.634,-3.835,1.06]],.33,1.14);
    }
    function apparel(kit){
      const {P,b,rod,drum,face,sn,cs}=kit;
      const bolts=[0x735947,0xf5d3ad,0xb35236,0x342325,0x202838,0x4e6e66,0x8a475e,0x88a3b2];
      function hangingDress(u,d,h,shade,length,width=.226){
        const row=(t,x)=>P(u+x*width*(t===0?.39:t<.27?1.05:.87+t*.38),
          d+Math.sin(11*x+.4)*(.013+t*.027)+Math.sin(t*3)*.047,
          h-t*length+(t>.99?.023*Math.cos(7*x):0));
        const levels=[0,.125,.258,.604,1];
        for(let j=0;j<4;j++)for(let k=0;k<8;k++){
          const a=k/4-1,e=a+.25,t=levels[j],z=levels[j+1],q=Math.cos(11*a+.37)*.52;
          const inv=1/Math.sqrt(1+q*q);
          K.quad(shade,[row(t,a),row(t,e),row(z,e),row(z,a)],
            [(sn+q*cs)*inv,0,(cs-q*sn)*inv]);
        }
        const belt=length>1.12?brass:walnut;
        for(const side of [-1,1]){
          const shoulder=row(.118,side),wrist=P(u+side*.225,d+.145,h-.57);
          beam(shoulder,wrist,.051,shade,7);
          beam(wrist,P(u+side*.225,d+.145,h-.607),.053,belt,7);
        }
        rod(u,d,h+.17,u,d,h+.03,.009,inox,5);
        for(const side of [-1,1]){
          rod(u,d,h+.033,u+side*width,d,h-.114,.014,walnut,6);
          rod(u+side*.082,d+.006,h,u,d+.044,h-.094,.014,linen,6);
        }
      }
      for(const side of [-1,1]){
        const x=side*1.976;
        b(x,-.517,.167,3.129,.021,.015,bulb);
        b(x,-.772,2.306,3.141,.061,.018,bulb);
        for(const d of [-.891,-3.281]){
          rod(x-1.485,d,1.82,x+1.485,d,1.82,.031,brass,8);
          for(const k of [-1,1]){
            const left=x+k*1.465;
            rod(left,d,.166,left,d,1.828,.024,brass,6);
            b(left,d,.16,.061,.558,.063,brass);
          }
          for(let j=-2;j<=2;j++){
            const colour=bolts[(j+2+(side<0?3:0)+(d<-1?2:0))%8];
            hangingDress(x+.553*j,d,1.682,colour,1.059+((j+3)%3)*.097);
          }
        }
        b(x,-4.221,1.948,3.519,.317,.062,walnut);
        b(x,-4.118,2.026,3.219,.076,.024,bulb);
        for(let j=-4;j<=4;j++){
          const x0=x+j*.363;
          b(x0,-4.205,2.031,.339,.231,.126,bolts[(j+4)%8]);
          b(x0,-4.205,2.163,.347,.233,.152,bolts[(j+6)%8]);
        }
        samples(kit,'shoe',[[x-.825,-.558,.164],[x,-.558,.164],[x+.825,-.558,.164]],.12,1.1);
      }
    }
  }
  for(const s of [91,107])for(const v of [-8.2,8.2])column(concourse7,s,v,B2,0,2.88,true);
  // st-08: steel columns define the photographed hall; retain the older
  // stone piers outside this row and the doorway clearance at s=119.
  for(const [s,v,r] of steelPiers){
    const p=concourse7.at(s,v);
    stainlessPier(p,B2,r,2.83,32);
    if(s===117)detailRooms[5].jobs.push(()=>{
      localBox(concourse7,s-.51,v,B2+1.05,.76,1.28,.025,'glass');
      localSign(concourse7,s-.54,v,B2+1.7,['환승 안내','③ · ⑨ →'],.7,.46,false,'#eef2ee','#334a59');
    });
  }
  for(const [s,theme] of [[112,4],[114,0],[126,2]])adPanel(concourse7,s,8.65,B2,{portrait:true,led:true,theme,face:1});
  K.hpoly('station-diagonal',[concourse7.at(94,-8),concourse7.at(106,-8),concourse7.at(106,8),concourse7.at(94,8)].map(p=>[p.x,p.z]),B2+.022);
  // Pass south of the fixed B1 stair core; its skirts block the original
  // straight B2 aisle. A narrow enclosed return stays outside the hotel wall.
  const bypassA=concourse7.at(28,-10),bypassB=concourse7.at(40,-10);
  const sidePassage=hall([[bypassA.x,bypassA.z],[25,150],[25,163.4],[16.4,163.4],[16.4,154],[bypassB.x,bypassB.z]],2.4,B2,{waymarks:true,tactile:false,roofHoles:[b1Voids[0]],mat:concourse7.floorMat,floor:'B2',name:'고속터미널역 7호선 계단 옆 통로',label:'7호선 타는 곳  ↑',wallMat:lowerLining,openings:[{x:bypassA.x,z:bypassA.z,w:5,full:true},{x:bypassB.x,z:bypassB.z,w:5,full:true}]});
  // Close the slit between the concourse's south-wall jamb and this passage's east wall (no floor behind it).
  K.wall(27.45,153.81,26.1,154.26,B2,B2+2.9,{mat:'station-ceramic',thick:.18});
  // West twin: the gap between the concourse's south-wall jamb and the passage's west wall.
  K.wall(12.1,158.97,15.29,157.9,B2,B2+2.9,{mat:'station-ceramic',thick:.18});
  // Turn back to the centreline before the s=84 partition and the B3 lift
  // shaft at v=-10 (the old run went under both).
  // The new south connector meets the north face of Line 7.
  // Follow the old aisle beyond the stair between the two tracks.
  const t7=(s,v=0)=>concourse7.at(s,v);
  const route7=[
    {x:opening7[0],z:opening7[1]},{x:40,z:145.42},t7(16,-10),bypassA,{x:25,z:150},{x:25,z:163.4},{x:16.4,z:163.4},
    {x:16.4,z:154},bypassB,t7(concourse7.lengths[2],-10.48),t7(concourse7.lengths[3],-10.48),
    t7(80,-10),t7(80),t7(concourse7.lengths[4]),t7(concourse7.lengths[5]),t7(187),
    {x:-114,z:234.79},{x:-124,z:234.79},{x:-124,z:235.825}
  ];
  guideCourse(route7,B2);
  // The main line passes behind the stair. The two front spurs take
  // passengers to the tactile landing and meet the other line at a stud.
  const lowerBranch=[
    {x:16.4,z:153.694},{x:16.4,z:146.26},{x:19,z:146.26},
    {x:bypassA.x,z:146.26},{x:bypassA.x,z:bypassA.z-.297}
  ];
  guideCourse(lowerBranch,B2);
  guideCourse([{x:19,z:146.58},{x:19,z:147.807}],B2);
  detailRooms[5].jobs.push(()=>{
    // A paired set of arrow-shaped waymarks on either side of the
    // tactile path. Set the text from the direction of travel.
    const key='station-stone-arrows';
    K.texture(key,768,512,(g,w,h)=>{
      const rand=K.rand(7225);
      for(const i of [0,1]){
        g.save();g.translate(192+i*384,0);
        const arrow=(c,margin)=>{
          g.fillStyle=c;g.beginPath();
          g.moveTo(0,7+margin);
          g.lineTo(184-1.6*margin,209-margin);
          g.lineTo(119-margin,209-margin);g.lineTo(119-margin,503-margin);
          g.lineTo(-119+margin,503-margin);g.lineTo(-119+margin,209-margin);
          g.lineTo(-184+1.6*margin,209-margin);
          g.closePath();g.fill();
        };
        arrow('#534332',0);arrow('#f6be38',7);
        g.textAlign='center';g.textBaseline='middle';
        const type=(s,x,y,h,c,max=192)=>{
          g.font='800 '+h+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
          g.fillStyle=c;g.fillText(s,x,y,max);
        };
        const dot=(x,n)=>{
          g.fillStyle='#fffff6';g.beginPath();g.arc(x,194,50,0,Math.PI*2);g.fill();
          type(n,x,196,76,n===3?'#d36b29':n===9?'#97703b':'#637128',54);
        };
        if(i===0){dot(-55,3);dot(55,9);}else dot(0,7);
        type('호선',0,282,47,'#423624');
        type(i===0?'갈아타는 곳':'타는 곳',0,351,52,'#2c2927');
        type(i===0?'Transfer':'Platforms',0,412,31,'#453727');
        for(let n=0;n<4300;n++){
          g.fillStyle=rand()>.5?'#ffffff20':'#35333322';
          g.fillRect(rand()*192-96,142+rand()*344,1+rand()*2,2);
        }
        g.restore();
      }
    },[1,1],{transparent:true,repeat:false});
    K.material(key,new K.THREE.MeshLambertMaterial({map:K.T.custom(key).tex,alphaTest:.48}));
    for(const [x,z,az,i] of [[21.34,145.113,1.57,0],[17.516,145.143,-1.57,1],
      [29.156,146.602,1.246,0],[14.579,148.263,-1.944,1]]){
      const sn=Math.sin(az),cs=Math.cos(az);
      const at=(u,v)=>[x+u*cs+v*sn,B2+.022,z+u*sn-v*cs];
      K.quad(key,[at(-.592,-.784),at(.592,-.784),at(.592,.784),at(-.592,.784)],[0,1,0],
        [[i*.5+.001,0],[i*.5+.499,0],[i*.5+.499,1],[i*.5+.001,1]]);
    }
  });
  localBox(concourse7,94,0,B2+.027,16,.018,.6,'station-tactile');
  facilities(concourse7,109,8.4,B2);vending(concourse7,132,8.4,B2);
  detailRooms[5].jobs.push(()=>{
    const tracks=[0,'타는 곳','Tracks','7'],transfer=[0,'갈아타는 곳','Transfer','39'];
    const east=[0,'출구 2·3·7','Exit','exit'],west=[0,'출구 4·5·6','Exit','exit'];
    const banpo=[-1,'반포 방면','Banpo','7'],naebang=[0,'내방 방면','Naebang','7'];
    // Follow each bend in the narrow, four-sided return. The two line
    // symbols are kept on the narrow signs and the full names at the exits.
    directions(sidePassage,B2,'return',[
      [sidePassage.lengths[2]-2.14,[[1,'타는 곳','Tracks','7']],[[0,'환승','Transfer','39']],0,2.18],
      [sidePassage.lengths[3]+1.95,[[0,'타는 곳','Tracks','7']],[[-1,'환승','Transfer','39']],0,2.18]
    ]);
    directions(concourse7,B2,'lower',[
      [24,[tracks],[transfer],-10.28,3.52],
      [54,[tracks],[transfer],-10.925,3.19],
      [77,[[1,'타는 곳','Tracks','7']],[transfer],-10.56,3.76],
      [87,[tracks,west],[[-1,'갈아타는 곳','Transfer','39'],east]],
      [100,[tracks,[1,'고객안전실','Station Office']],[transfer,east],0,8.85],
      [113.35,[tracks,[1,'승차권 발매','Tickets']],[[0,'나가는 곳','Exit','exit'],transfer]],
      [136,[tracks,[0,'화장실','Restrooms']],[transfer,east]],
      [147,[banpo,naebang,[1,'화장실','Restrooms']],[[-1,'화장실','Restrooms'],transfer,east]],
      [164,[west,[1,'내방 방면','Naebang','7']],[[0,'반포 방면','Banpo','7'],transfer]],
      [184,[west],[tracks,transfer]],
      [199,[[1,'출구 4·5·6','Exit','exit']],[tracks,transfer],.5,5.36]
    ]);
  });
  // The east group sits to either side of the accessible paths. Leave
  // each fare lane and the landing clear of people waiting with luggage.
  for(let i=3;i<8;i++){
    const p=concourse7.at(12+i*12,(i%2?1:-1)*5);
    traveler(p.x,B2,p.z,i+320,{rotY:p.rot+(i%2?0:Math.PI)});
  }
  detailRooms[5].jobs.push(()=>{
    const groups=[
      [14.59,145.516,2.43,1],[15.153,144.507,-.666,0],
      [21.992,141.895,-1.432,0],[21.028,141.964,1.763,2],
      [27.192,138.952,.076,1],[28.06,139.237,-1.769,0],
      [25.466,144.157,2.664,0],[34.182,143.29,-.853,2],
      [35.172,142.464,-.925,0],[30.67,140.227,2.022,0],
      [10.94,142.089,3.415,0],[32.346,137.102,-.691,2],
      [17.19,140.289,.595,0],[9.136,147.06,-.661,1],
      [32.221,149.327,.688,0],[18.076,142.933,1.814,0]
    ];
    groups.forEach(([x,z,rotY,kind],i)=>traveler(x,B2,z,300+i,{
      rotY,luggage:kind===1,backpack:kind===2,h:[1.66,1.74,1.613,1.705,1.809][i%5]
    }));
  });

  // Every core has both walking stairs and powered escalators with open voids.
  const down=(ax,az,bx,bz,ya,yb,w=1.25)=>K.escalator(bx,bz,ax,az,{ya:yb,yb:ya,w,dir:'down'});
  const up=(ax,az,bx,bz,ya,yb,w=1.25)=>K.escalator(bx,bz,ax,az,{ya:yb,yb:ya,w,dir:'up'});
  function core(x,z,top,bottom) {
    K.stairs(x,z,x,z-13,{ya:top,yb:bottom,w:2.2,mat:'station-granite',nosing:0xdac587});
    down(x+2,z,x+2,z-13,top,bottom);up(x+3.65,z,x+3.65,z-13,top,bottom);
    // Both landings and the intermediate heights must belong to the
    // underground area when a passenger pauses on a moving stair.
    K.zone({name:'7호선 대합실 연결계단',floor:'B2',sub:'대합실 · 지하 1층 출구',
      rect:[x-1.32,z-15.27,x+4.68,z+.03],y0:bottom,y1:top+.04,priority:3});
    K.zone({name:'고속터미널역 연결 대합실',floor:'B1',sub:'7호선 대합실 · 에스컬레이터',
      rect:[x-1.45,z-.03,x+5.66,z+3.93],y0:top,y1:top+2.82,priority:4});
    const cx=x+1.72;
    for(const dx of [-1.726,1.726])box({x:cx+dx,z:z+.4,y:top+2.62,w:.037,d:.041,h:.195,mat:inox});
    box({x:cx,z:z+.4,y:top+2.156,w:5.273,d:.18,h:.486,mat:0x192227});
    K.sign('⑦',{x:cx-2.296,y:top+2.4,z:z+.4,w:.494,h:.435,rotY:0,offset:.096,bg:'#727d23',fg:'#ffffff'});
    K.sign('7호선  대합실  ↓',{x:cx+.271,y:top+2.4,z:z+.4,w:4.592,h:.435,rotY:0,offset:.096,bg:'#252e32',fg:'#ffffff'});
    K.sign(x<0?'나가는 곳   4 · 5 · 6  →':'나가는 곳   2 · 3 · 7  →',
      {x:cx,y:top+2.4,z:z+.4,w:5.153,h:.435,rotY:Math.PI,offset:.096,bg:'#f4c63b',fg:'#1b2a2c'});
    for(const [delta,w] of [[0,2.04],[2,1.22],[3.65,1.22]]){
      for(const [zz,yy] of [[z+.794,top],[z-13.925,bottom]])
        box({x:x+delta,z:zz,y:yy+.018,w,d:.57,h:.024,mat:'station-tactile'});
    }
    // In the stairwell a downstand screens the two false ceilings.
    // Retain clear views across their lower half towards the landing.
    for(const xx of [x-1.2,x+4.6]){
      if(x>0){
        // The fixed landing barrier is farther out. Continue the inclined
        // parapet on the flight, avoiding a six-metre pane across the void.
        K.phys.addWall(xx,z,xx,z-13,bottom,top+.95,.06,'station');
        const p=(t,h)=>[xx,top-5*t+h,z-t*13];
        const strip=(a,b,q,r,m)=>{
          for(const sign of [-1,1])
            K.quad(m,[p(a,q),p(a,r),p(b,r),p(b,q)],[sign,0,0],[[0,0],[0,1],[1,1],[1,0]]);
        };
        for(let i=0;i<10;i++){
          const a=(i+.01)/10,b=(i+.99)/10;
          for(const sign of [-1,1])K.quad('station-street-granite',[
            p(a,-5+5*a-.14),p(b,-5+5*b-.14),p(b,-.069),p(a,-.069)
          ],[sign,0,0],[[0,0],[1,0],[1,5-5*b],[0,5-5*a]]);
          strip(a,b,.018,.845,{tex:'glass',color:0x9caeb0});
          beam(p(a,-.101),p(a,.945),.03,inox,8);
        }
        beam(p(0,.937),p(1,.937),.038,inox,10);
        beam(p(0,-.061),p(1,-.061),.061,inox,10);
        continue;
      }
      K.wall(xx,z,xx,z-13,bottom,top+.95,{mat:'glass',thick:.03});
      box({x:xx,z:z-6.5,y:top-.274,w:.067,h:.173,d:13,mat:inox});
      box({x:xx,z:z-6.5,y:top-.103,w:.054,h:.096,d:13,mat:0x2b3436});
      box({x:xx,z:z-6.5,y:top+.921,w:.051,h:.029,d:13,mat:0x566262});
      beam([xx,top+.983,z],[xx,top+.983,z-13],.038,inox,10);
      for(let i=0;i<=10;i++){
        const zz=z-i*1.292-.023;
        box({x:xx,z:zz,y:top-.259,w:.065,h:1.245,d:.046,mat:inox});
      }
    }
    // Brackets join the otherwise unsupported handrail to each tread.
    for(let i=0;i<=8;i++){
      const t=(i+.18)/8.36,zz=z-t*13,h=top-5*t;
      for(const side of [-1,1]){
        const xx=x+side*1.098;
        beam([xx,h-.12,zz],[xx,h+.985,zz],.019,inox,8);
        beam([xx,h+.985,zz],[xx-side*.08,h+.985,zz],.017,inox,6);
      }
    }
    if(x>0)return;
    const rear=z-13.37;
    box({x:cx,z:rear,y:bottom+2.53,w:5.34,h:.106,d:.099,mat:inox});
    box({x:cx,z:rear,y:bottom+2.519,w:5.12,h:.013,d:.073,mat:paint(0xe8f2ee)});
    for(const dx of [-2.014,2.014])box({x:cx+dx,z:rear,y:bottom+2.636,w:.032,h:.191,d:.039,mat:inox});
    const lower=[1,2,3].map(i=>x-1.063+i*1.293);
    for(const xx of lower)box({x:xx,z:rear,y:bottom+2.531,w:.034,h:.12,d:.112,mat:0x505756});
  }
  K.slab(rect(17.5,162,24.5,166),B1,{mat:'station-granite'});
  K.slab(rect(-126,250,-118,254),B1,{mat:'station-granite'});
  hall([[-120,252],[-115,240]],6,B1,{floor:'B1',label:'7호선 대합실 ↓',tactile:false,holes:b1Voids,openings:[{x:-120,z:246,w:22,full:true}]});
  core(19,162,B1,B2);core(-124,250,B1,B2);
  // The east stair and the hall share one continuous air volume. Only
  // the west stair keeps the old short throat over its landing.
  K.polyWalls(rect(...b1Voids[1]),B2+2.9,B1,{mat:'station-panels',inner:'station-panels',thick:.12});
  buildAtrium7();
  function buildAtrium7(){
    const {outline,piers}=atrium7;
    const [A,U,V,W,C,D,E,F,G,H]=outline,B=[17,136.79];
    const p0=B2+2.82,p1=B1+2.82;
    const metal=0x505254,brushed=0x959791,trim=0x605447,edge=0xb7a38c;
    const stone='station-street-granite',white={tex:'emit',color:0xfff7e8};
    // Make the exact two wedges left over after cutting out the
    // rectangular ceiling cells. The rest of the ceiling remains low.
    for(const polygon of [[[17,132.65],C,B,A],[E,[34.03,147.49],F]]){
      K.slab(polygon,B2+2.9,{mat:'concrete',under:'station-grid',thick:.08,walk:false});
    }
    K.slab(outline,B1+2.9,{mat:'concrete',under:'station-grid',thick:.08,walk:false});
    // The sloping belts and upper landing are part of Central City.
    // Step down only beneath those elements, not over the stair itself.
    K.slab([A,B,C,W,V,U],B1-.09,{mat:'concrete',under:'station-grid',thick:.092,walk:false});
    for(const [x,z] of atrium7.lowerLights){
      const lightFrame=frame([[x,z-1.1],[x,z+1.1]]);
      light(lightFrame,1.1,0,B1-.284,2.12);
    }
    // Leave the view through the ends of the flights unobstructed.
    for(const [x,z] of [[17,H[1]],[25,G[1]]]){
      K.wall(x,z,x,163,p0,B1,{mat:stone,thick:.104});
      for(const [y,d,m] of [[p0,.16,inox],[B1-.24,.145,trim],[B1-.1,.099,brushed]])
        K.wall(x,z,x,163,y,y+d,{mat:m,thick:.133,solid:false});
    }
    // The opening is a void rather than an extra floor. The dark
    // service recesses sit behind true glazed parapets at mezzanine level.
    const lower=[A,B,C,D,E,F,G,H],upper=outline;
    for(const [ring,start,end,side] of [[lower,p0,B1-.168,0],[upper,B1-.18,p1,1]]){
      for(let i=0;i<ring.length;i++){
        if(ring[i]===G)continue;
        parapet(ring[i],ring[(i+1)%ring.length],start,end,side);
      }
    }
    function parapet(a,b,start,end,upperLevel){
      const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
      const ux=dx/L,uz=dz/L,rotY=Math.atan2(ux,uz);
      const nx=-uz,nz=ux;
      const at=(u,v,h)=>[a[0]+ux*u+nx*v,h,a[1]+uz*u+nz*v];
      const part=(u,v,y,w,t,h,m)=>{
        const [x,,z]=at(u,v,0);
        box({x,z,y,w:t,h,d:w,rotY,mat:m});
      };
      const line=(v,y,d,h,m)=>part(L/2,v,y,L+.016,d,h,m);
      K.wall(...a,...b,start,end,{mat:stone,thick:.078,solid:false});
      const depth=a===F||a===H||a===U||a===V?.328:.538;
      const bays=Math.max(1,Math.ceil(L/1.53)),span=L/bays;
      if(!upperLevel){
        lowerWall();
        return;
      }
      line(depth/2,B1-.205,depth,.042,inox);
      line(depth/2,B1-.165,depth,.125,trim);
      line(depth-.06,B1-.12,.11,.071,white);
      line(depth-.03,B1-.052,.21,.092,metal);
      line(depth-.02,B1+.046,.102,.119,inox);
      for(let k=0;k<bays;k++){
        const u=span*(k+.5);
        // Cream cladding, fine metal reveals and the dark glazing in
        // the upper storey. Set the glass clear of the metal backing.
        part(u,.056,B1+.066,span-.022,.043,2.57,k%3===1?0x303d3d:0x344347);
        part(u,.081,B1+.092,span-.076,.034,1.851,0x415351);
        part(u,.103,B1+1.752,span-.04,.021,.026,0x88a6a3);
        part(u,.132,B1+1.905,span-.048,.078,.095,brushed);
        part(u,.161,B1+2.336,span-.24,.089,.051,white);
        part(u+span*.5,.151,B1,.079,.171,2.8,inox);
        part(u,depth-.104,B1+.151,span-.037,.019,.847,{tex:'glass',color:0x539997});
        part(u,depth-.119,B1+.181,span-.057,.022,.747,0x4f7470);
        part(k*span,depth-.088,B1+.066,.043,.103,1.043,inox);
        for(const h of [.22,.777])part(u,depth-.083,B1+h,span-.035,.043,.019,0x93aba8);
      }
      for(const h of [1.01,1.122])beam(at(0,depth-.054,B1+h),at(L,depth-.054,B1+h),h===1.01?.021:.042,inox,8);
      line(.213,p1-.268,.41,.278,0x827b72);
      line(.363,p1-.29,.142,.091,metal);
      for(const u of [.033,L-.033]){
        const [x,,z]=at(u,.085,0);
        K.cyl({x,z,y:B1-.18,h:2.995,r:.109,mat:inox,seg:10,solid:false});
      }
      function lowerWall(){
        line(depth/2,p0-.017,depth,.196,0x53504b);
        line(depth/2,p0-.027,depth-.1,.063,0x737572);
        line(depth-.048,p0-.052,.063,.058,white);
        line(depth-.058,p0+.109,.191,.067,inox);
        line(depth-.11,p0+.184,.092,1.808,0xc2ad95);
        line(depth-.055,p0+.311,.035,.035,trim);
        line(depth-.055,p0+1.278,.041,.024,0x8e7764);
        line(depth-.06,B1-.292,.168,.127,0xaa9180);
        for(let k=0;k<bays;k++)
          part(k*span,depth-.056,p0+.19,.018,.027,1.757,0x927c66);
        // Corner cover above the ceiling, clear of the finished face below.
        const [x,,z]=at(.067,.067,0);
        K.cyl({x,z,y:p0+.025,h:B1-p0-.189,r:depth*.91,mat:0xac9986,seg:8,solid:false});
        if(a===F){
          for(const [start,h,w,m] of [[-.072,.116,.497,metal],[.042,.121,.453,inox],[.163,.068,.424,brushed]])
            K.cyl({x,z,y:p0+start,h,r:w,mat:m,seg:18,solid:false});
        }
      }
    }
    for(const [x,z,r,short] of piers){
      const height=short?4.797:7.636;
      stainlessPier({x,z},B2,r,height,32);
      for(const [y,h,d,m] of [[2.33,.031,.024,metal],[2.412,.181,.177,inox],[2.591,.096,.201,white],
         [2.681,.113,.196,inox],[2.802,.074,.16,brushed],[height-.851,.083,.1,inox],[height-.766,.064,.103,metal],
         [height-.688,.282,.175,brushed],[height-.399,.428,.219,metal]]){
        K.cyl({x,z,y:B2+y,h,r:r+d,mat:m,seg:32,solid:false});
      }
      for(const h of short?[3.297,3.317]:[3.297,3.317,4.392,6.266])
        K.cyl({x,z,y:B2+h,h:.016,r:r+.016,mat:0x4d4d4b,seg:32,solid:false,caps:false});
    }
    function wrapPiers(){
      // Separate documents share one atlas. Each sheet follows its own
      // drum radius at close range rather than floating on a tangent.
      const sheet='station-7-column-print',pw=352,ph=512;
      K.texture(sheet,pw*3,ph,(g,w,h)=>{
        const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
        const ink='#23323c',blue='#154f89',yellow='#ffda31',paper='#faf9f4';
        const type=(s,y,h,colour=ink,x=pw/2,max=pw-40,weight=700)=>{
          g.font=weight+' '+h+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
          g.fillStyle=colour;g.fillText(s,x,y,max);
        };
        const roundel=(x,y,r,line)=>{
          g.fillStyle=CSS[line];g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
          type(line,y+1,r*1.34,'white',x);
        };
        const arrow=(x,y,angle,c)=>{
          g.save();g.translate(x,y);g.rotate(angle);
          g.strokeStyle=c;g.lineWidth=17;g.lineCap='square';g.lineJoin='round';
          g.beginPath();g.moveTo(0,49);g.lineTo(0,-51);g.moveTo(-46,-5);g.lineTo(0,-52);g.lineTo(46,-5);g.stroke();
          g.restore();
        };
        g.textAlign='center';g.textBaseline='middle';
        for(let i=0;i<3;i++){
          g.save();g.translate(i*pw,0);
          rect(0,0,pw,ph,'#393b3e');rect(3,3,pw-6,ph-6,'#b4b5b5');
          rect(6,6,pw-12,ph-12,i===0?yellow:paper);
          if(i===0){
            rect(6,6,pw-12,59,ink);
            type('고속터미널역',36,28,'white');
            type('나가는 곳',119,55);type('Exit',166,24);
            for(let n=0;n<3;n++){
              const x=81+n*95;
              rect(x-39,207,78,78,ink);type([2,3,7][n],248,59,yellow,x);
            }
            arrow(176,391,Math.PI*.5,ink);
          }else if(i===1){
            rect(6,6,pw-12,186,ink);
            roundel(124,61,38,3);roundel(228,61,38,9);
            type('갈아타는 곳',133,44,paper);type('Transfer',173,19,paper);
            arrow(176,291,Math.PI*.5,ink);
            type('3호선 · 9호선',405,35);
            type('연결통로 이용',450,24,blue);
          }else{
            rect(6,6,pw-12,77,blue);type('이용 안내',45,38,paper);
            roundel(62,137,31,7);type('고속터미널',130,37,ink,207,193);
            type('Express Bus Terminal',163,16,ink,207,192);
            rect(8,202,pw-16,17,CSS[7]);
            for(let j=0;j<3;j++){
              const x=56+j*120;
              g.fillStyle=ink;g.beginPath();g.arc(x,210,15,0,2*Math.PI);g.fill();
              g.fillStyle=paper;g.beginPath();g.arc(x,210,9,0,2*Math.PI);g.fill();
              type(['내방','고속터미널','반포'][j],249,21,ink,x,105);
            }
            for(const [j,t] of ['타는 곳은 지하 3층에 있습니다','교통카드를 미리 준비해 주세요','안전선 안에서 기다려 주세요'].entries()){
              const y=297+j*53;rect(27,y,300,2,'#a8b3bd');
              type(t,y+28,21,ink,176,289,600);
            }
            type('서울교통공사',477,18,blue);
          }
          g.restore();
        }
      },[1,1],{repeat:false});
      const mount=(k,side,idx)=>{
        const [x,z,r]=piers[k],radius=r+.019,a=side*.5*Math.PI,half=.377/radius;
        const at=(t,h)=>[x+Math.sin(t)*radius,B2+h,z+Math.cos(t)*radius];
        for(let j=0;j<14;j++){
          const l=a+half*(j/7-1),u=l+half/7,v0=(idx+j/14)/3,v1=(idx+(j+1)/14)/3;
          K.quad(sheet,[at(l,.908),at(u,.908),at(u,2.005),at(l,2.005)],[Math.sin((l+u)/2),0,Math.cos((l+u)/2)],
            [[v0,.002],[v1,.002],[v1,.998],[v0,.998]]);
        }
      };
      for(const [i,s,f] of [[0,0,1],[0,1,2],[0,-1,0],[1,-1,0],[1,0,1],[2,0,1],[3,-1,0],[3,0,1],[3,1,2],[4,1,2]])mount(i,s,f);
    }
    wrapPiers();
    function roofTruss(){
      // Two offset chord grids with pyramidal diagonals. Keep diagonal
      // ends on the actual perimeter beams, including the inside corner.
      const low=p1-.973,high=p1-.24,pitch=1.963;
      const dark=0x464444,web=0x5f5b53;
      const edges=outline.map((a,i)=>[a,outline[(i+1)%outline.length]]);
      for(const [a,b] of edges){
        for(const y of [low,high])beam([a[0],y,a[1]],[b[0],y,b[1]],.054,metal,8);
      }
      const clip=(a,b,r,mat)=>{
        const dx=b[0]-a[0],dz=b[2]-a[2],ts=[0,1];
        for(const [c,d] of edges){
          const sx=d[0]-c[0],sz=d[1]-c[1],D=dx*sz-sx*dz;
          if(Math.abs(D)<1e-8)continue;
          const vx=c[0]-a[0],vz=c[1]-a[2];
          const t=(vx*sz-vz*sx)/D,s=(vx*dz-vz*dx)/D;
          if(t>0&&t<1&&s>=0&&s<=1)ts.push(t);
        }
        ts.sort((u,v)=>u-v);
        const at=t=>[a[0]+dx*t,a[1]+(b[1]-a[1])*t,a[2]+dz*t];
        for(let i=1;i<ts.length;i++){
          const t0=ts[i-1],t1=ts[i];
          if(t1-t0<.0005)continue;
          const [x,,z]=at((t0+t1)/2);
          if(K.pointInPoly(x,z,outline))beam(at(t0),at(t1),r,mat,6);
        }
      };
      for(let i=-1;i<12;i++){
        const x=17.79+i*pitch,z=133.345+i*pitch;
        for(const [s,y,r,m] of [[0,low,.035,dark],[pitch/2,high,.031,brushed]]){
          clip([x+s,y,131],[x+s,y,155],r,m);
          clip([16,y,z+s],[35,y,z+s],r,m);
        }
        for(let j=-1;j<10;j++){
          const xx=17.79+j*pitch;
          for(const u of [-1,1])for(const v of [-1,1])
            clip([xx,low,z],[xx+u*pitch/2,high,z+v*pitch/2],.021,web);
          if(!K.pointInPoly(xx,z,outline))continue;
          K.cyl({x:xx,z,y:low-.065,r:.086,h:.131,mat:metal,seg:8,solid:false});
          K.cyl({x:xx,z,y:low-.082,r:.051,h:.023,mat:brushed,seg:8,solid:false});
          if((i+3*j)%5===2){
            K.cyl({x:xx,z,y:low-.227,r:.047,h:.149,mat:metal,seg:8,solid:false});
            K.cyl({x:xx,z,y:low-.354,r:.142,h:.13,mat:0x343231,seg:10,solid:false});
            K.cyl({x:xx,z,y:low-.36,r:.113,h:.01,mat:white,seg:10,solid:false});
          }
        }
      }
      // Perforated cable trays straddle each paired fluorescent fitting.
      const mesh='station-mesh-l7';
      K.texture(mesh,64,128,(g,w,h)=>{
        g.fillStyle='#b4b0a6';g.fillRect(0,0,w,h);
        g.fillStyle='#514e4b';
        for(let i=0;i<16;i++)for(let j=0;j<8;j++){
          g.beginPath();g.arc(4+j*8,4+i*8,2.77,0,Math.PI*2);g.fill();
        }
      },[.18,.36]);
      for(const [x,z] of atrium7.lights){
        for(const dz of [-.875,.875]){
          for(const dx of [-.293,.293])
            beam([x+dx,low-.134,z+dz],[x+dx,p1,z+dz],.013,brushed,6);
          box({x,z:z+dz,y:low-.126,w:.67,h:.034,d:.057,mat:metal});
        }
        for(const dx of [-.25,.25]){
          box({x:x+dx,z,y:low-.183,w:.167,h:.047,d:2.16,mat:mesh});
          box({x:x+dx*1.36,z,y:low-.197,w:.016,h:.073,d:2.16,mat:brushed});
        }
        box({x,z,y:low-.226,w:.342,h:.086,d:2.16,mat:metal});
        const p=(u,v)=>[x+u,low-.228,z+v];
        K.quad(lampLens,[p(-.154,-1.055),p(.154,-1.055),p(.154,1.055),p(-.154,1.055)],
          [0,-1,0],[[0,0],[1,0],[1,1],[0,1]]);
      }
    }
    roofTruss();
  }
  // The west landing and its short hall sit south of the B1 hall: enclose them and roof the landing.
  for(const [ax,az,bx,bz] of [[-114.11,240.37,-112.23,241.15],[-112.23,241.15,-117.23,253.15],[-117.23,253.15,-118,254],[-118,254,-126,254],[-126,254,-126,246.1]])K.wall(ax,az,bx,bz,B1,B1+2.9,{mat:'station-ceramic',thick:.18});
  cutSlab(rect(-126,246,-117,254.2),B1+2.9,[],{mat:'concrete',under:'station-grid',thick:.08,walk:false});
  // The wedge of the stair void between the B1 hall's south wall, the short hall and the landing roof.
  cutSlab([[-126,246.2],[-126,245.9],[-119.3,242.7],[-120.5,246.2]],B1+2.9,[],{mat:'concrete',under:'station-grid',thick:.08,walk:false});
  function landingGuard(ax,az,bx,bz){
    const len=Math.hypot(bx-ax,bz-az);
    if(len<.015)return;
    const ux=(bx-ax)/len,uz=(bz-az)/len,rotY=Math.atan2(ux,uz);
    const P=(s,t,v=0)=>[ax+ux*s-uz*v,B1+t,az+uz*s+ux*v];
    const part=(s,h,d,w,t,mat)=>{
      const [x,y,z]=P(s,h);
      box({x,y,z,w,h:t,d,rotY,mat});
    };
    // Independent structural shoe and narrow sight stripe; the physical
    // rail has the same axis and width as the original opening.
    K.wall(ax,az,bx,bz,B1,B1+1.1,{mat:'glass',thick:.04});
    part(len/2,.011,len,.119,.066,0x32383b);
    part(len/2,.077,len,.098,.112,inox);
    part(len/2,.19,len,.063,.008,0x5b6368);
    part(len/2,.873,len,.052,.029,0xc6d4cf);
    part(len/2,1.047,len,.052,.043,0x535c5d);
    beam(P(0,1.098),P(len,1.098),.037,inox,10);
    const n=Math.ceil(len/1.486);
    if(len<.23)return;
    for(let j=0;j<=n;j++){
      const s=.031+(len-.062)*j/n;
      part(s,.046,.047,.094,1.045,inox);
      part(s,.059,.141,.133,.066,satin);
      for(const h of [.24,.93])part(s,h,.087,.101,.032,0x70787b);
    }
  }
  // Glass guard round the west B1 stair void; the stair mouth at z=250 stays open.
  for(const [ax,az,bx,bz] of [[-126,235,-118,235],[-126,235,-126,250],[-118,235,-118,250],[-126,250,-125.2,250],[-119.4,250,-118,250]])landingGuard(ax,az,bx,bz);
  // Same guard beside the east core: the strips outside its glass sides, from the landing to the hall's north wall.
  for(const [ax,az,bx,bz] of [[17.8,162,17.5,162],[17.5,162,17.5,163],[17.5,163,17,163],[17,163,17,153.66],[23.6,162,24.5,162],[24.5,162,24.5,163],[24.5,163,25,163],[25,163,25,150.46],[25,150.46,26.01,150.06]])landingGuard(ax,az,bx,bz);
  // This section is below Exit 4, with no B1 passage on the far side.
  // Close the old view to the exterior sky below the rising stair. The
  // last 1.9 m of the soffit drops to clear the escalator overhead.
  {
    const A=[-127.37,246.779],B=[-138.235,252.021];
    const at=t=>A.map((a,i)=>a+t*(B[i]-a));
    const C=at(.84);
    K.wall(...A,...C,B1,B1+2.87,{mat:'station-panels',thick:.179});
    K.wall(...C,...B,B1,B1+2.24,{mat:'station-panels',thick:.179});
    const P=(p,h,k=0)=>[p[0]-.4347*k,B1+h,p[1]-.9006*k];
    K.quad(0x75736b,[P(C,2.239,.09),P(B,2.239,.09),P(B,2.87,.09),P(C,2.87,.09)],[-.4347,0,-.9006]);
    K.quad(0xb6b3a7,[P(C,2.86,.09),P(B,2.24,.09),P(B,2.86,.81),P(C,2.86,.81)],[0,-1,0]);
    const line=frame([A,B]);
    for(const [s,theme] of [[2.12,1],[6.3,3]])adPanel(line,s,.169,B1,{wide:true,theme,face:-1});
    localBox(line,5,.123,B1,.069,.159,9.96,0x554f49);
  }
  const coreFlights=[[9.67,1.95,'stairs'],[11.575,1.25,'down'],[13.26,1.25,'up']];
  for(const {s,side,dest} of lowerCores){
    const point=(ds,v)=>l7.at(s+ds,side*v);
    const rail=(a,u,b,v)=>{
      const p=point(a,u),q=point(b,v);
      K.wall(p.x,p.z,q.x,q.z,B2,B2+1.075,{mat:'glass',thick:.043});
      beam([p.x,B2+1.092,p.z],[q.x,B2+1.092,q.z],.036,inox,8);
      const n=Math.ceil(Math.hypot(p.x-q.x,p.z-q.z)/1.48);
      for(let i=0;i<n;i++){
        const m=point(a+(b-a)*i/n,u+(v-u)*i/n);
        box({x:m.x,z:m.z,y:B2,w:.045,d:.058,h:1.07,rotY:m.rot,mat:inox});
      }
    };
    const end=coreRun+.26;
    for(const v of [8.49,14.25])rail(0,v,end,v);
    rail(end,8.49,end,14.25);
    // Close the backs and concealed spaces below the solid inclines. There
    // is a clear 3.3 m walking lane along the platform-facing side.
    const low=point(.01,8.48),high=point(.01,14.27);
    K.wall(low.x,low.z,high.x,high.z,B3,B2,{mat:'station-panels',thick:.058});
    for(const v of [8.48,14.27]){
      const a=point(0,v),b=point(coreRun-.22,v);
      K.wall(a.x,a.z,b.x,b.z,B3,B3+1.077,{mat:'station-panels',thick:.07});
      beam([a.x,B3+1.08,a.z],[b.x,B3+1.08,b.z],.036,inox,8);
    }
    for(const [v,w,kind] of coreFlights){
      const a=point(0,v),b=point(coreRun,v);
      if(kind==='stairs') K.stairs(a.x,a.z,b.x,b.z,{ya:B2,yb:B3,w,mat:'darkstone',nosing:0xdbbd6a});
      else (kind==='down'?down:up)(a.x,a.z,b.x,b.z,B2,B3,w);
      for(const [from,y] of [[-.9,B2],[coreRun+.83,B3]]){
        localBox(l7,s+from,side*v,y+.012,w,.013,.54,'station-tactile');
      }
    }
    const heading=(ds,height,text,arriving)=>{
      const p=point(ds,11.37),rot=p.rot+(arriving?Math.PI:0);
      for(const v of [9.66,13.08])localBox(l7,s+ds,side*v,height+2.57,.03,.41,.03,inox);
      sign(text,p.x,height+2.382,p.z,4.75,.414,rot,'#293237',arriving?'#ffffff':'#facf49');
    };
    heading(-.62,B2,'⑦  '+dest+'  타는 곳  ↓',true);
    heading(coreRun+.83,B3,'↑  나가는 곳    ③ ⑨  갈아타는 곳',false);
    K.zone({name:'7호선 '+dest+' 연결계단',floor:'B3',sub:'대합실 · 승강장',poly:coreCuts[lowerCores.findIndex(c=>c.s===s)],y0:B3,y1:B2+.14,priority:5});
  }
  // Both stair feet sit entirely on the continuous B2 hall slab. Separate
  // rectangular landings used to flicker here and extend beyond the west wall.

  // Shared mall wells. The collar is outside the open well at its entry side.
  K.slab(rect(-84,-108,-74,-104),B1,{mat:'station-granite'});
  K.hpoly('station-granite',rect(-84,-108,-74,-104),B1+.02);
  K.stairs(-77.2,-104,-77.2,-90,{ya:B1,yb:B2,w:1.8,mat:'darkstone'});
  // Clad the flight's open east side: the B2 passage beside it saw the bare step profile.
  K.wall(-76.18,-104,-76.18,-90,B2,B1,{mat:'station-panels',thick:.12});
  // West and north sides have no flight beside them: close only the band between the lower hall's roof and the mall floor.
  K.wall(-82,-90,-82,-104,B2+3.18,B1,{mat:'station-panels',thick:.12});K.wall(-82,-104,-76,-104,B2+3.18,B1,{mat:'station-panels',thick:.12});
  down(-80.55,-104,-80.55,-90,B1,B2,1.3);up(-79,-104,-79,-90,B1,B2,1.3);
  K.slab(rect(-83,-90,-73,-86),B2,{mat:'station-granite'});
  K.hpoly('station-marble',rect(-83,-90,-74,-83.4),B2+.05);
  for(let c=0;c<10;c++)for(let r=0;r<7;r++)if((c+r)%2===0)
    box({x:-82.55+c*.9,z:-89.55+r*.9,y:B2+.052,w:.89,h:.009,d:.89,mat:{color:0x292d2d,gloss:.7}});
  // Marble jambs and exit-number panels at the shared W3 access, outside its
  // six-metre opening. The yellow 3 in photos 01/06 denotes EXIT 3.
  for(const x of [-84.25,-72.75]){
    box({x,z:-88.8,y:B2,w:2.5,h:3.18,d:.7,mat:'station-marble',solid:true});
    detailRooms[3].jobs.push(()=>{
    box({x:x-.25,y:B2+1.69,z:-88.36,w:1.14,h:1.04,d:.07,mat:{color:0x202627,gloss:.3}});
    K.sign('3',{x:x-.56,y:B2+2.34,z:-88.28,w:.43,h:.59,rotY:0,bg:'#e7c625',fg:'#252a2b',bold:false});
    K.sign('출구',{x:x-.56,y:B2+2.05,z:-88.27,w:.32,h:.11,bg:null,fg:'#252a2b',bold:false});
    K.sign(['경부선','호남선','신세계','파미에'],{x:x+.01,y:B2+2.22,z:-88.27,w:.48,h:.81,bg:null,fg:'#f4f2e7',bold:false});
    K.sign('←',{x:x-.55,y:B2+1.84,z:-88.27,w:.46,h:.19,bg:null,fg:'#ffffff',bold:false});
    box({x:x+.02,z:-88.32,y:B2+.43,w:.51,h:1.02,d:.075,mat:{tex:'metal',gloss:.7}});
    box({x:x+.64,z:-88.32,y:B2+.99,w:.3,h:.48,d:.065,mat:{tex:'metal',gloss:.5}});
    box({x:x+.63,z:-88.31,y:B2+2.13,w:.58,h:.67,d:.15,mat:{color:0xe6e6de,gloss:.3}});
    for(let i=0;i<5;i++)box({x:x+.64,z:-88.198,y:B2+.96+i*.034,w:.25,h:.012,d:.012,mat:0x6f7877});
    box({x:x+.56,z:-88.195,y:B2+.7,w:.04,h:.08,d:.015,mat:0x454f51});
    K.sign('전기',{x:x+.63,y:B2+2.27,z:-88.19,w:.22,h:.11,bg:null,fg:'#637170'});
    for(const xx of [x-.19,x+.64]){
      box({x:xx,y:B2+1.13,z:-88.269,w:.04,h:.16,d:.02,mat:0x58605f});
      for(let i=0;i<4;i++)box({x:xx+.11,y:B2+1.29+i*.028,z:-88.268,w:.16,h:.009,d:.01,mat:0x606963});
    }
    // Large stone panels, black plinth and fine vertical steel corner trims.
    for(const yy of [.75,1.5,2.25])box({x,y:B2+yy,z:-88.443,w:2.5,h:.005,d:.012,mat:0x999a92});
    for(const dx of [-1.21,-.61,0,.61,1.21])box({x:x+dx,y:B2,z:-88.438,w:.005,h:3.18,d:.014,mat:0x999a92});
    box({x,y:B2,z:-88.43,w:2.5,h:.08,d:.04,mat:{color:0x292d2b,gloss:.5}});
    });
  }
  detailRooms[3].jobs.push(()=>{
    box({x:-85.56,z:-89.5,y:B2+.94,w:.08,h:.5,d:.38,mat:0xa92a24});
    sign('소화전',-85.49,B2+1.21,-89.5,.34,.2,Math.PI/2,'#a92a24');
    sign('나가는 곳',-72.6,B2+2.84,-88.35,2.4,.36,0,'#f3c52d','#20292b');
  });
  box({x:-78.5,z:-88.8,y:B2+2.6,w:9,h:.58,d:.45,mat:'station-panels'});
  for(let x=-82.925,i=0;x<-74;x+=.15,i++)box({x,z:-88.56,y:B2+2.6,w:.15,h:.1,d:.025,mat:i%2?0x222222:0xf2c324});
  sign('호남선 · 경부선 · 영동선 · 사평로  ↑',-78.5,B2+2.94,-88.53,8.5,.3,0,'#f2f2ee','#2f3336');
  // Photo 01: the visible glass-block return is RIGHT of the east sign pier.
  // Retain the west strip as well; bevel highlights make the individual glass
  // blocks readable without an invented glowing wall behind them.
  detailRooms[3].jobs.push(()=>{
    for(const start of [-85.3,-71.38])for(let r=0;r<13;r++)for(let c=0;c<5;c++){
      const x=start+c*.2,yy=B2+.1+r*.2;
      box({x,y:yy,z:-88.42,w:.188,h:.188,d:.1,mat:'glass'});
      box({x,y:yy,z:-88.351,w:.2,h:.012,d:.023,mat:0xc5cfca});
      box({x:x-.094,y:yy,z:-88.349,w:.012,h:.2,d:.023,mat:0xc5cfca});
      box({x,y:yy+.027,z:-88.338,w:.132,h:.012,d:.012,mat:0xdbe3dd});
      box({x:x+.062,y:yy+.025,z:-88.338,w:.009,h:.13,d:.012,mat:0xc1d1cd});
    }
    for(const x of [-82.5,-75.85]){
      box({x,y:B2,z:-89.2,w:.22,h:1.04,d:.32,mat:{tex:'metal',gloss:.5}});
      box({x,y:B2+1.04,z:-89.2,w:.22,h:.055,d:.3,mat:0x314950});
      box({x,y:B2+.73,z:-89.025,w:.11,h:.08,d:.02,mat:paint(0x78b555)});
    }
    // Adjacent wall carries the rose stone band, fire call box and notices.
    box({x:-71.92,y:B2+.84,z:-86.9,w:.055,h:.18,d:2.7,mat:{color:0xb09682,gloss:.5}});
    box({x:-71.9,y:B2+1.05,z:-86.8,w:.08,h:.45,d:.24,mat:{color:0xad302a,gloss:.3}});
    for(const z of [-87.7,-86.05])sign(['고속터미널역','안전 이용 안내'], -71.86,B2+1.87,z,.62,.89,-Math.PI/2,'#efeee5','#315361');
  });
  if(!mallHere)sign('3  고속터미널  |  타는 곳 ↓',-79,B1+2.75,-104.7,5.8,.65,0,CSS[3]);
  K.slab(rect(-5,-138,0,-126),B1,{mat:'station-granite'});
  K.hpoly('station-granite',rect(-5,-138,0,-126),B1+.02);
  // Full-height inclined enclosure. At the upper end the balustrades
  // belong to the mall. Stop the shaft lining at the underside of its
  // floor, so the incline does not project a wedge into the B1 concourse.
  line9Incline();
  function line9Incline(){
    const y=x=>B1-x*.5,len=30,z0=-136,z1=-128;
    const lo=B4+4.52,clear=lo-B4,lip=10.1;
    const seam=0x5b5e60,trim=0xa8aca8,black=0x232b2f;
    const granite='station-step-salt',white=paint(0xf5f4eb);
    const P=(x,z,h)=>[x,y(x)+h,z];
    const mat=(u,v)=>[[0,0],[u,0],[u,v],[0,v]];
    const grade=(x0,x1,a,b,h,m,normal,uv)=>{
      K.quad(m,[P(x0,a,h),P(x1,a,h),P(x1,b,h),P(x0,b,h)],normal,
        uv??mat((x1-x0)*1.118,b-a));
    };
    const fascia=(x0,x1,z,h,t,m,sign)=>{
      K.quad(m,[P(x0,z,h),P(x1,z,h),P(x1,z,h+t),P(x0,z,h+t)],
        [0,0,sign],mat((x1-x0)*1.118,t));
    };
    const pitchUp=[.447214,.894427,0],pitchDown=[-.447214,-.894427,0];
    const ceiling=(x0,x1,a,b,h)=>{
      const start=y(x0)+h,end=y(x1)+h;
      K.phys.addCeiling(rect(x0,a,x1,b),start,{heights:[start,end,end]});
    };
    // Same endpoints as the B1 gates and the B4 ticket hall. Both
    // belts use the open steel casings so the space beneath stays usable.
    for(const [z,dir] of [[-134.4,'down'],[-132.3,'up']])
      K.escalator(len,z,0,z,{ya:B4,yb:B1,w:1.4,dir,openTruss:true,sideMat:trim,truss:seam});
    // Individual granite risers and nonslip nosings, carried on a sloping
    // stringer instead of a solid wedge through the lower concourse.
    const stair=-129.3,a=stair-.9,b=stair+.9,n=90;
    K.phys.addRamp(0,stair,len,stair,.9,B1,B4,{tag:'station'});
    for(let j=0;j<n;j++){
      const x0=j*len/n,x1=(j+1)*len/n,top=y(x0),bottom=y(x1);
      const tread=(u,v,h,m)=>K.quad(m,[[u,h,a],[v,h,a],[v,h,b],[u,h,b]],[0,1,0],mat((v-u)/.58,3));
      tread(x0,x1,top,granite);
      tread(x1-.058,x1-.019,top+.002,j<2||j>=n-2?0xd5ad49:0x595c59);
      tread(x1-.013,x1-.002,top+.003,trim);
      K.quad({tex:granite,color:0xb3b1a9},[[x1,bottom,a],[x1,bottom,b],[x1,top,b],[x1,top,a]],
        [1,0,0],mat(3,.28));
      for(const [z,side] of [[a,-1],[b,1]])
        K.triangle(granite,[[x0,top,z],[x1,top,z],[x1,bottom,z]],[0,0,side],[[0,0],[.56,0],[.56,.28]]);
    }
    for(const [z,side] of [[a,-1],[b,1]]){
      K.phys.addWall(0,z,len,z,B1-.79,B1+1.006,.049,'station',B4-B1);
      fascia(0,len,z,-.929,.929,seam,side);
      beam(P(0,z,.953),P(len,z,.953),.039,inox,10);
      beam(P(0,z,.589),P(len,z,.589),.018,inox,8);
      beam(P(0,z,.179),P(len,z,.179),.048,seam,8);
      for(let i=0;i<=25;i++){
        const x=.079+(len-.158)*i/25;
        beam(P(x,z,.04),P(x,z,.955),.025,inox,8);
      }
    }
    // Lateral service channels: continuous skins and a matching support
    // behind each return. The player cannot drop between the three runs.
    for(const [l,r] of [[z0,-135.1],[-133.7,-133],[-131.6,a],[b,z1]]){
      K.phys.addRamp(0,(l+r)/2,len,(l+r)/2,(r-l)/2+1e-7,B1-.012,B4-.012,{tag:'station'});
      grade(0,len,l,r,-.015,'station-ribbed',pitchUp);
      for(const z of [l+.046,r-.046]){
        fascia(0,len,z,-.028,.173,trim,z<(l+r)*.5?-1:1);
        grade(0,len,z-.047,z+.047,.145,inox,pitchUp);
      }
      for(let x=1.5;x<len;x+=1.5)grade(x-.017,x+.017,l+.094,r-.094,-.011,seam,pitchUp);
      for(const [x,level,dir] of [[.018,B1,-1],[29.982,B4,1]]){
        const width=r-l-.093,z=(r+l)/2;
        K.wall(x,l+.045,x,r-.045,level-.039,level+.926,{mat:'glass',thick:.03});
        beam([x,level+.922,l+.035],[x,level+.922,r-.035],.037,inox,8);
        box({x,z,y:level+.012,w:.102,h:.175,d:width,mat:seam});
        for(const side of [-1,1]){
          box({x,z:z+side*(width/2-.033),y:level+.088,w:.058,h:.842,d:.051,mat:inox});
        }
        if(r-l<.63)continue;
        const open=(x<1&&l===z0)||(x>1&&l===-133.7);
        box({x,z,y:level+.601,w:.083,h:.205,d:.262,mat:black});
        box({x:x+dir*.045,z,y:level+.692,w:.012,h:.036,d:.168,mat:paint(open?0x70dd81:0xee463e)});
        if(open)for(const side of [-1,1])
          beam([x+dir*.052,level+.708,z+dir*.081],[x+dir*.052,level+.705+side*.066,z+dir*.016],.017,paint(0x70dd81),6);
      }
    }
    // Brushed underside is visible from the east end of the high hall.
    // Guard the low end where headroom falls under two metres.
    const lowerEnd=24.02;
    grade(0,lowerEnd,z0,z1,-.938,'station-grid',pitchDown);
    ceiling(0,lowerEnd,z0,z1,-.938);
    for(const z of [z0,z1]){
      const side=z===z0?-1:1;
      fascia(0,len,z,-.941,.938,trim,side);
      K.phys.addWall(0,z,len,z,B1-.936,B1+1.05,.05,'station',B4-B1);
    }
    for(const z of [z0,z1]){
      const side=z===z0?-1:1;
      K.triangle('station-panels',[[lowerEnd,B4,z],[lowerEnd,y(lowerEnd)-.921,z],[28.158,B4,z]],
        [0,0,side],[[0,0],[0,2.069],[4.138,0]]);
      K.phys.addWall(lowerEnd,z,28.17,z,B4,B4+2.08,.047,'station');
    }
    K.wall(lowerEnd,z0,lowerEnd,z1,B4,y(lowerEnd)-.938,{mat:lowerLining,thick:.101});
    // Close the returns below the upper edge and above the pitched ceiling.
    const channel=y(lip)+clear;
    const cap=B1-.304;
    for(const [z,side] of [[z0,1],[z1,-1]]){
      const edge=z+side*.013;
      const p0=[.003,y(.003)-.009,edge],p1=[lip,y(lip)-.009,edge];
      const p2=[lip,B1-.003,edge],p3=[.003,B1-.003,edge];
      K.quad(lowerLining,[p0,p1,p2,p3],[0,0,side],[[0,0],[2.8056,1.742],[2.8056,.184],[0,0]]);
      fascia(lip,len,edge,-.016,clear+.02,lowerLining,side);
      fascia(lip,len,z,-.015,clear+.019,'station-923-panels',-side);
      K.phys.addWall(0,edge,len,edge,B1-.09,B1+clear,.041,'station',B4-B1);
      // The outside face is continuous from the B4 vault to the underside
      // of the mall. Make no tall partitions above the B1 walking surface.
      K.quad('station-panels',[[lip,channel,z],[len,lo,z],[len,cap,z],[lip,cap,z]],[0,0,-side]);
      K.triangle('station-panels',[[0,B1,z],[lip,channel,z],[lip,B1,z]],[0,0,-side],[[0,0],[1,1],[1,0]]);
    }
    grade(lip,len,z0,z1,clear,'station-grid',pitchDown);
    ceiling(lip,len,z0,z1,clear);
    K.quad('station-panels',[[lip,channel,z0],[lip,channel,z1],[lip,cap,z1],[lip,cap,z0]],[-1,0,0]);
    // The unwalkable, sealed strip over the descending shaft is behind
    // the mall rail. Its top stops below the B1 granite nosing.
    K.slab(rect(lip,z0,30,z1),cap,{mat:'station-ribbed',under:seam,thick:.11,walk:false,ceil:false});
    for(let x=lip+.23;x<len-.295;x+=.544){
      box({x,z:-132,y:cap+.011,w:.362,h:.083,d:7.79,mat:0x737776});
      box({x:x-.122,z:-132,y:cap+.084,w:.034,h:.013,d:7.779,mat:trim});
    }
    for(const z of [-135.85,-132,-128.15]){
      box({x:(lip+30)/2,z,y:cap+.09,w:30-lip,h:.078,d:.12,mat:seam});
      box({x:(lip+30)/2,z,y:cap+.162,w:30-lip,h:.023,d:.067,mat:inox});
    }
    for(const [x,yy] of [[-.691,B1],[30.691,B4]])for(const z of [-134.4,-132.3,-129.3])
      box({x,y:yy+.027,z,w:.614,h:.017,d:z===stair?1.762:1.303,mat:'station-tactile'});
    // Signage sits on the flat B4 landing. Both board faces point away
    // from the old hanging position that intersected the rising staircase.
    const concourse=frame([[30,-132],[39,-132]]);
    concourse.height=3.94;
    directions(concourse,B4+.6,'9-East',[[2.41,
      [[-1,'개화 · 김포공항','Gaehwa · Gimpo Int’l Airport','9'],[1,'중앙보훈병원','VHS Medical Center','9']],
      [[0,'나가는 곳','Exit','exit'],[0,'고속터미널','Express Bus Terminal','9']],0,7.256]]);
    // Diffusers and brushed metal returns down the inclined tunnel.
    for(let j=0;j<=16;j++){
      const x=lip+j*(len-lip)/16;
      grade(x-.018,x+.018,z0+.012,z1-.012,clear-.011,seam,pitchDown);
    }
    for(const z of [-135.357,-133.414,-131.523,-129.14,-128.53])
      grade(lip,len,z-.022,z+.022,clear-.021,trim,pitchDown);
    for(let i=0;i<8;i++){
      const x=lip+(i+.5)*(len-lip)/8;
      for(const z of [-134.194,-130.035]){
        const a=z-.151,b=z+.151,r=.871;
        grade(x-r-.06,x+r+.06,a-.048,b+.048,clear-.07,seam,pitchDown);
        grade(x-r-.019,x+r+.019,a-.028,b+.028,clear-.08,trim,pitchDown);
        K.quad(lampLens,[P(x-r,a,clear-.089),P(x-r,b,clear-.089),
          P(x+r,b,clear-.089),P(x+r,a,clear-.089)],pitchDown,
          [[0,0],[1,0],[1,1],[0,1]]);
      }
      if(i%2===1){
        grade(x-.316,x+.316,-132.38,-131.62,clear-.052,trim,pitchDown);
        for(let k=-6;k<=6;k++)
          grade(x-.246,x+.246,-132+k*.049,-131.978+k*.049,clear-.059,seam,pitchDown);
      }
    }
    for(const [wall,side] of [[z0,1],[z1,-1]]){
      const nz=wall+side*.026;
      for(const [h,t,m] of [[-.004,.177,seam],[.17,.075,inox],[.253,.017,black],[.929,.054,trim]]){
        fascia(.636,len,nz,h,t,m,side);
      }
      for(const h of [1.322,2.64,3.963]){
        fascia((h+.28)*2,len,nz,h,.02,seam,side);
        fascia((h+.28)*2,len,nz,h+.021,.012,trim,side);
      }
      for(let i=1;i<21;i++){
        const x=i*1.432,h=Math.min(x*.5-.32,clear-.048);
        box({x,z:nz,y:y(x)+.234,w:.025,h:h-.234,d:.027,mat:trim});
        if(i<6||i%3!==0)continue;
        const yy=y(x)+1.65;
        box({x,z:nz+side*.027,y:yy-.334,w:.716,h:.674,d:.051,mat:seam});
        box({x,z:nz+side*.057,y:yy-.324,w:.704,h:.652,d:.018,mat:0x50483d});
        K.sign(['⑨','타는 곳   '+(side>0?'→':'←')],{
          x,z:nz+side*.074,y:yy,w:.644,h:.583,rotY:side>0?0:Math.PI,bg:'#5a5145',fg:'#fffaec',pxPerM:219
        });
      }
      for(let i=1;i<=19;i++){
        const x=i*1.505;
        beam(P(x-.414,nz+side*.009,.439),P(x+.414,nz+side*.009,.439),.032,seam,6);
        beam(P(x-.395,nz+side*.021,.429),P(x+.395,nz+side*.021,.429),.019,white,6);
      }
    }
    // Brackets, cuffs and lighting on the stepped divider next to the up belt.
    for(const [z,width] of [[-135.54,.47],[-133.35,.344],[-130.879,.992]]){
      const edge=width/2;
      grade(.026,29.969,z-edge,z+edge,.158,trim,pitchUp);
      for(const side of [1,-1]){
        fascia(.026,29.969,z+side*edge,-.008,.166,seam,side);
        grade(.026,29.969,z+edge*side-.011,z+edge*side+.011,.164,inox,pitchUp);
      }
      for(let i=0;i<23;i++){
        const x=i*1.345+.213;
        grade(x-.036,x+.036,z-edge,z+edge,.169,black,pitchUp);
        if(i%5===2)grade(x-.053,x+.053,z-edge*.66,z+edge*.66,.178,white,pitchUp);
      }
    }
    // The bronze lintel ends at the upper edge of the well.
    for(const [x,t,m] of [[lip-.019,.102,trim],[lip-.084,.065,seam],[lip-.092,.036,white]]){
      box({x,z:-132,y:channel-.035,w:t,h:.222,d:7.919,mat:m});
    }
    // Clamber guards at both ends of the channel between the belts.
    for(const x of [.59,29.41]){
      const h=y(x),z=-133.35;
      box({x,z,y:h+.181,w:.228,h:.427,d:.23,mat:0x5d6465});
      box({x,z,y:h+.611,w:.244,h:.044,d:.236,mat:0xe6c43e});
      box({x,z,y:h+.658,w:.214,h:.034,d:.196,mat:0x4b5252});
    }
  }
  // 2026 concourse photo: white bilingual Track lettering on charcoal.
  // The old cream panel was clipped by the integrated mall soffit.
  if(!mallHere)sign('9호선  고속터미널     |     타는 곳  Track  ↓',-1.1,B1+2.35,-132,7.3,.37,-Math.PI/2,'#292c31','#eef1ff');
  // The public flight is between registered halls. Keep each band of the
  // incline in the station page without adding intermediate stops to the map.
  for(const [x0,x1,level] of [[0,5,'B1'],[5,15,'B2'],[15,25,'B3'],[25,30,'B4']]){
    K.phys.withHeightOffset(x=>-x*.5,()=>K.phys.addZone({name:'9호선 연결 에스컬레이터',sub:'지하상가 · 9호선 환승홀',place:'station',
      floor:level,poly:rect(x0,-136,x1,-128),y0:B1-.12,y1:B1+1,priority:9}));
  }
  // Mall-side B1 galleries end at the wells; their small footprint avoids
  // duplicating the neighbouring module's entire shopping mall slab.
  // When 고투몰 (built earlier in PLACES order) already owns this B1 floor, its own fare-gate halls
  // stand here, so the station adds no walls/ceilings of its own inside the mall.
  if(!mallHere){
    // Standalone station view: photos 01–06/08–09. In the whole world the
    // surrounding B1 floors, shop fronts and gates remain gotomall's scope.
    const central=hall([[-88,-113],[-65,-113]],16,B1,{floor:'B1',name:'고속터미널역 중앙 대합실',sub:'3호선 개찰구 · 아트박스 · 네이처리퍼블릭 · 고투몰',label:'나가는 곳  ↑   3 · 7 · 9호선',mat:'station-marble',wallMat:'station-marble',gatePoints:[{x:-79,z:-107.6}],openings:[{x:-79,z:-105,w:8},{x:-70,z:-105,w:8}]});
    // Place storefronts against the northern wall, immediately beside gates.
    const retail=frame([[-65,-113],[-88,-113]]);
    storefront(retail,3,5.8,B1,'아트박스','stock');
    storefront(retail,9,5.8,B1,'네이처리퍼블릭','stock');
    // Round 20: the detailed planted ENTER6 bay now stands at the photographed
    // terminal-west hall, in all load orders (rather than only this fallback).
    for(const s of [4,12,20])ceilingVent(central,s,-1,B1);
    // Standalone bank faces the W3 landing with a full run-up on both sides.
    // Integrated gates/railings are owned by gotomall; W3 itself cannot move here.
    const gateFrame=frame([[-79,-111.2],[-79,-104]]);
    gates(gateFrame,3.6,B1,7,3);
    for(const x of [-85.4,-72.4]){
      box({x,y:B1,z:-108,w:.78,h:2.82,d:.78,mat:'station-marble',solid:true});
      sign(['3번 출구','경부선 · 호남선','신세계 · 파미에'],x,B1+1.72,-107.58,.73,1.05,0,'#3b4041','#f4d04c');
    }
    // The photographed violet screen is beyond the gate, beside the descent.
    sign(['통증을 피하는','유형별 반응'], -84.4,B1+1.53,-105.7,4.5,2.38,0,'#7951ce');
    detailRooms[1].jobs.push(()=>{
      // Near-camera planted pier makes the gate/shop adjacency visible in 02.
      const planted=frame([[-73.9,-111],[-73.9,-105]]);
      for(let i=0;i<120;i++){
        const p=planted.at(.5+(i%12)*.18,.02+Math.sin(i)*.06);
        box({x:p.x,y:B1+.1+Math.floor(i/12)*.25,z:p.z,w:.12,h:.2,d:.15,mat:[0x345b32,0x567342,0x70864b][i%3]});
      }
      sign('ENTER6',-74.02,B1+1.77,-109.4,1,.35,-Math.PI/2,'#443d29','#f1e8ce');
      wayfinding(gateFrame,1.7,B1,7.8);
      for(let i=0;i<8;i++)person(-86.5+i*1.5,B1,-116+(i%3)*1.1,{shirt:[0x373a43,0xbeb5a5,0x6e7879][i%3]});
    });
    for(let i=0;i<6;i++)person(-87+i*3.4,B1,-112.1+(i%2)*2,{shirt:[0x282c31,0x7c7066,0xc4b6a4][i%3]});
    hall([[-65,-113],[-5,-113],[-5,-132]],5,B1,{floor:'B1',name:'고속터미널역 3·9호선 연결부',sub:'고투몰 · 1·8·8-1·8-2번 출구',label:'1·8·8-1·8-2 출구 → 고투몰',jointFinish:true,ads:true,openings:[{x:-5,z:-132,w:8},{x:-5,z:-121,w:8}]});
    const upper9=hall([[-7,-132],[34,-132]],24,B1,{floor:'B1',name:'고속터미널역 9호선 상층 대합실',sub:'1·8번 출구 · 타원 중층 가장자리 · 긴 에스컬레이터',label:'나가는 곳  ←  8 · 8-1 · 8-2',line:9,mat:'station-granite',h:4.9,holes:[well9.rect],noRoof:true,openings:[{x:-5,z:-120,w:8},{x:34,z:-120,w:7}]});
    for(const [s,v] of [[5,8],[20,9],[34,8],[10,-9],[33,-9]]){
      column(upper9,s,v,B1,0,2.82);localSign(upper9,s,v-.42,B1+1.8,'1 · 8 출구',.7,.45,true,'#e3ba33');
    }
    vending(upper9,35,10.7,B1);
    tactile(upper9,0,39,8,B1);
    localBox(upper9,6,3,B1+.025,10,.02,.6,'station-tactile');
    adPier(upper9,26,9.2,B1,9);
    const farGate=frame([[17,-144],[17,-139]]);
    gates(farGate,3.5,B1,7,9);
    // Service frontage beside the vending bank: a real doorway and wall bays.
    K.wall(24,-120.15,33,-120.15,B1,B1+2.9,{mat:'station-panels',openings:[{at:7,w:1.35,y0:B1,y1:B1+2.2}]});
    detailRooms[2].jobs.push(()=>{
      for(const x of [3,12,21,30]){
        box({x,y:B1+.026,z:-124.8,w:.22,h:.012,d:6.5,mat:0x363c3e});
        person(x+.8,B1,-123.1,{shirt:[0x45525d,0xd0c9b9,0x4c5053][Math.abs(x)%3]});
      }
      box({x:25,y:B1,z:-120.75,w:.88,h:.7,d:.48,mat:0xdba92e});
      box({x:25,y:B1+.7,z:-120.75,w:.9,h:.08,d:.5,mat:0xf2be34});
      box({x:25,y:B1+.72,z:-120.82,w:.53,h:.06,d:.17,mat:0x343d3e});
      sign('화장실',31,B1+2.35,-120.28,1.5,.28,Math.PI,'#303b43');
      for(const x of [6,14,22,30]){
        box({x,y:B1+.35,z:-143.78,w:7.9,h:.5,d:.03,mat:'station-granite'});
        box({x,y:B1+.85,z:-143.75,w:7.9,h:.025,d:.035,mat:0x616b6c});
      }
      sign('← 8  신세계백화점     나가는 곳  8·8-1·8-2 →',10,B1+2.4,-123.3,6.2,.43,0,'#303844','#f4cf4a');
    });
  }
  if(!mallHere){
    const rim=rect(-7,-144,34,-120);
    const hole=line9Mezzanine(K,(u,v)=>[14+u,-132+v],B1,0,rim,'station-grid');
    K.slab(rim,B1+3.95,{mat:'concrete',thick:.15,holes:[hole],walk:false,under:false});
  }
  K.zone({name:'고속터미널역 9호선 타원 대합실',floor:'B1',sub:'타원 중층 가장자리 · 9호선 타는 곳',rect:[-7,-144,34,-120],y0:B1,y1:B1+4.9,priority:5});
  K.spawn({name:'B1 · 9호선 타원 대합실',x:4.16,y:B1,z:-138.29,yaw:-2.084});
  sign('9호선 열차 안내  |  일반 · 급행',-26,B1+2.38,-113,7,.43,0,'#d8d2c4','#3d3f8f');

  // 3↔7: a continuous paid passage around the east side of the main complex.
  // Round 13 moves the east/west leg from z=-27 to -54, north of Shinsegae's
  // basement. Its 119 + 205 = 324 m centreline is a fitted model dimension,
  // not a claim to reproduce the cited 314 m walking-distance measurement.
  // Old transfer hall start: the stub from the 3호선 lower hall to the 3<->9 gates / bypass stays; its far end is capped.
  hall([[-79,-54],[-52,-54]],7,B2,{floor:'B2',name:'고속터미널역 환승통로',sub:'3호선 대합실 · 9호선 별도 통로',label:'9호선 갈아타는 곳  ↓',mat:'station-granite',ads:true,openings:[{x:-79,z:-54,w:9},{x:-68,z:-54,w:11,full:true}]});
  // Join the old W9 doorway to the west aisle with a skewed landing.
  {
    const poly=[[-52,-57.5],...plan3([29,9],[29,16]),[-52,-50.5]];
    K.slab(poly,B2,{mat:'station-granite'});
    K.slab(poly,B2+2.9,{mat:'concrete',under:'station-grid',thick:.08,walk:false});
    wall3([29,9],[29,16],B2+2.82,.36,'station-panels');
    for(const i of [0,2])K.wall(...poly[i],...poly[i+1],B2,B2+2.9,{mat:'station-panels',thick:.15});
    zone3(poly,'B2','북쪽 환승통로','3호선 타는 곳 · 7·9호선 환승');
    const far=l3.at(29,12.5),axis=frame([[-52,-54],[far.x,far.z]],true);
    for(let u=1.9;u<axis.length-1;u+=3.81)light(axis,u,0,B2+2.721,2.45);
    directions({...axis,height:2.9},B2,'339-to9',[
      [4.27,[[0,'타는 곳','Tracks','3'],[0,'환승','Transfer','7']],[[0,'갈아타는 곳','Transfer','9']],0,4.63]
    ]);
    guideCourse([{x:-52,z:-54},l3.at(29,12.5),l3.at(32.23,16.09)],B2);
  }
  // The entire 3↔9 flight is outside the south platform wall. Previously its
  // solid step skirts rose through the platform aisle at the B4 spawn.
  hall([[-76,-85],[-65,-85]],7,B2,{floor:'B2',name:'고속터미널역 3·9호선 환승통로',label:'9호선 환승  ↓',openings:[{x:-76,z:-85,w:9},{x:-65,z:-82,w:7,full:true}]});
  K.wall(-71,-81.5,-67,-81.5,B2,B2+4.2,{mat:'station-ceramic',openings:[{at:2,w:4,y0:B2,y1:B2+3.2}]});
  K.wall(-71,-88.5,-67,-88.5,B2,B2+4.2,{mat:'station-ceramic'});
  const t39top=rect(-67,-88.5,-63,-77.5);K.slab(t39top,B2,{mat:'station-granite'});
  K.slab(t39top,B2+4.2,{mat:'concrete',under:'ceiling',walk:false});
  // The moving-walk landing opens into this hall; its former solid return
  // hid the hall and looked like a three-metre corridor in frame _157.
  K.wall(-67,-88.5,-67,-85.5,B2,B2+4.2,{mat:'station-panels'});
  K.wall(-67,-88.5,-63,-88.5,B2,B2+4.2,{mat:'station-ceramic'});
  // Close the lips outside the 8m incline enclosure without narrowing its runs.
  K.wall(-63,-88.5,-63,-86,B2,B2+4.2,{mat:'station-ceramic'});
  K.wall(-63,-78,-63,-77.5,B2,B2+4.2,{mat:'station-ceramic'});
  // st-06: photographed shaft is a 30-degree pair. The existing emergency
  // stair stays accessible in a separate, opaque enclosure to its south.
  const flight9End=-63+10/Math.tan(Math.PI/6);
  // Match both the ceiling and the location query to each of the two
  // inclines. Their footprints cross the other line's platform two floors
  // higher, so a single tall rectangular trigger would claim that platform.
  for(const [end,a,b] of [[flight9End,-86,-80.95],[-33,-80.95,-78.05]]){
    const rise=x=>(B4-B2)*(x+63)/(end+63);
    K.phys.addCeiling(rect(-63,a,end,b),B2+3.9,{heights:[B2+3.9,B4+3.9,B4+3.9]});
    for(const [u,v,floor] of [[0,.25,'B2'],[.25,.75,'B3'],[.75,1,'B4']]){
      const x=t=>-63+t*(end+63);
      K.phys.withHeightOffset(rise,()=>K.phys.addZone({
        name:'고속터미널역 3·9호선 환승통로',floor,place:'station',sub:'9호선 환승 대합실 · 3·7호선 갈아타는 곳',
        poly:rect(x(u),a,x(v),b),y0:B2-.16,y1:B2+.85,priority:8
      }));
    }
  }
  K.zone({name:'고속터미널역 9호선 환승통로',sub:'3 · 7호선 갈아타는 곳',floor:'B4',
    poly:[[flight9End,-87],[-25,-87],[-25,-77],[-34,-77],[-34,-80.95],[flight9End,-80.95]],
    y0:B4,y1:B4+4.5,priority:4});
  K.stairs(-63,-79.5,-33,-79.5,{ya:B2,yb:B4,w:2.0,mat:'darkstone'});
  down(-63,-84.4,flight9End,-84.4,B2,B4,1.5);up(-63,-82.2,flight9End,-82.2,B2,B4,1.5);
  // The 3호선 platform (OSM alignment) now passes over this flight east of x=-48.7: keep the stone wall full height only west of
  // the platform's west wall, and stop it under the platform floor (B2-0.4) from there on.
  K.wall(-65,-80.95,-48.7,-80.95,B4,B2+3.9,{mat:{tex:'station-descent-stone',gloss:.5},thick:.12});
  K.wall(-48.7,-80.95,-32,-80.95,B4,B2-.4,{mat:{tex:'station-descent-stone',gloss:.5},thick:.12});
  // Same enclosure on the stair's north side, and the 1 m slot left beside the landing.
  // Under the B2 transfer hall (x -63..-59.5) it stops at the hall floor so the glass balustrade still overlooks the stair.
  K.wall(-63,-78.05,-59.5,-78.05,B4,B2,{mat:{tex:'station-descent-stone',gloss:.5},thick:.12});
  K.wall(-59.5,-78.05,-48.7,-78.05,B4,B2+3.9,{mat:{tex:'station-descent-stone',gloss:.5},thick:.12});
  K.wall(-48.7,-78.05,-34,-78.05,B4,B2-.4,{mat:{tex:'station-descent-stone',gloss:.5},thick:.12});
  K.wall(-34,-78.05,-34,-77,B4,B4+4.5,{mat:'station-ceramic'});
  K.slab(rect(flight9End,-87,-25,-77),B4,{mat:'station-granite'});
  K.slab(rect(flight9End,-87,-34,-80.95),B4+4.5,{mat:'concrete',under:0xf2f2f0,walk:false});
  K.slab(rect(-34,-87,-25,-77),B4+4.5,{mat:'concrete',under:0xf2f2f0,walk:false});
  K.wall(-34,-77,-25,-77,B4,B4+4.5,{mat:'station-ceramic'});
  K.wall(-33,-87,-33,-86,B4,B4+4.4,{mat:'station-panels',thick:.18}); // gap between the escalator shaft's south wall and the passage west wall
  K.wall(-25,-87,-25,-77,B4,B4+4.5,{mat:'station-ceramic'});
  for(const z of [-86,-81.02])K.quad({tex:'station-descent-stone',gloss:.5},[[-63,B2,z],[flight9End,B4,z],[flight9End,B4+3.9,z],[-63,B2+3.9,z]],[0,0,z<-82?1:-1],[[0,0],[14.43,0],[14.43,1.625],[0,1.625]]);
  K.quad(0xf2f2f0,[[-63,B2+3.9,-86],[flight9End,B4+3.9,-86],[flight9End,B4+3.9,-81],[ -63,B2+3.9,-81]],[0,-1,0]);
  // The old stair retains its own enclosed soffit.
  K.quad('ceiling',[[-63,B2+3.9,-80.9],[-33,B4+3.9,-80.9],[-33,B4+3.9,-78],[-63,B2+3.9,-78]],[0,-1,0]);
  for(let i=1;i<17;i+=2.4)box({x:-63+i,y:B2-i*Math.tan(Math.PI/6)+3.5,z:-83.5,w:.12,h:.045,d:4.5,mat:paint(0xffffff)});
  K.wall(flight9End,-86,-25,-86,B4,B4+4.4,{mat:0xf2f2f0,openings:[{at:-29-flight9End,w:7.8,y0:B4,y1:B4+3.5}]});
  K.wall(flight9End+3,-85.8,flight9End+3,-83.9,B4,B4+1.05,{mat:'glass',thick:.035});
  sign('⑨  일반 · 급행  ↓',-64,B2+2.75,-82,7.5,.6,-Math.PI/2,'#d8d2c4','#3d3f8f');
  sign('3호선 환승  ↑',-31.8,B4+2.7,-82,6,.6,Math.PI/2,CSS[3]);

  // ---- Round 13 layout: independent upper Line 3 hall and paid 7↔9 bypass.
  // Stay west of Shinsegae's J1 shell (x=-79), south of the mall envelope,
  // and north of the department store. These are fitted, not surveyed bounds.
  // The existing W3/W9/J7 routes and the older photographed halls stay intact.
  const mallSouth=x=>-43.45-.397969*(x+178.53);
  const c3=frame([[-90,-44],[-90,-82]]),c3poly=[[-104,mallSouth(-104)],[-80,mallSouth(-80)],[-80,-44],[-104,-44]];
  cutSlab(c3poly,B1,concourse3Voids,{mat:{tex:'station-c3-floor',gloss:.5}});
  // st-20: the old coplanar platform roof hid this floor's granite finish.
  // This non-colliding 0.02 m finish remains below the blue discs and arrows.
  K.hpoly({tex:'station-c3-floor',gloss:.35},rect(-93,-58,-87,-52),B1+.02);
  // The photographed retail coffer moved with ENTER6; close its former roof
  // opening while retaining all fare gates, platform stairs and lift geometry.
  K.slab(c3poly,B1+2.95,{mat:'concrete',under:'station-grid',thick:.08,walk:false});
  // Stop at the surveyed OSM mall edge. The station-side portal is ready;
  // gotomall's matching wall opening is outside this module's edit ownership.
  K.polyWalls(c3poly,B1,B1+2.95,{mat:'station-concourse-bands',inner:'station-concourse-bands',thick:.15,openings:[{x:-84,z:mallSouth(-84),w:7.75,y0:B1,y1:B1+2.7}]});
  // In station-only previews, an opaque neutral boundary prevents a new
  // underground sky leak. The neighbour currently closes this same seam.
  if(!mallHere)K.wall(-87.6,mallSouth(-87.6),-80.4,mallSouth(-80.4),B1,B1+2.7,{mat:'station-panels',thick:.08});
  K.zone({name:'고속터미널역 3호선 대합실',floor:'B1',sub:'3호선 개찰구 · 7·9호선 환승',poly:c3poly,y0:B1,y1:B1+4.8,priority:6});
  K.spawn({name:'B1 · 3호선 개찰구 대합실',x:-90,y:B1,z:-58,yaw:0});
  // West bank: platform → one floor up. East bank: concourse → lower hall.
  K.stairs(-96.1,-66,-96.1,-48,{ya:B2,yb:B1,w:2.1,mat:'darkstone'});
  up(-98.2,-48,-98.2,-66,B1,B2,1.35);
  down(-100.5,-48,-100.5,-66,B1,B2,1.35);
  // st-04: low sloping enclosure, with the stair left and down belt right
  // from the rider facing south. Soffit is 2.6 m above the tread line.
  K.quad(0xecebe8,[[-102,-8.4,-66],[-102,-3.4,-48],[-95,-3.4,-48],[-95,-8.4,-66]],[0,-1,5/18]);
  detailRooms[9].jobs.push(()=>{
    for(let z=-65;z<-48;z+=2){const yy=B2+5*(z+66)/18;
      box({x:-98.2,z,y:yy+2.53,w:5.7,h:.04,d:.12,mat:paint(0xfbfbf4)});
      for(const x of [-97.2,-95])beam([x,yy,z],[x,yy+1,z],.024,'metal',6);
    }
    for(const x of [-97.2,-95])beam([x,B2+1,-66],[x,B1+1,-48],.035,'metal',8);
    for(let z=-66,i=0;z<-48;z+=.25,i++)box({x:-101.84,z,y:B2+5*(z+66)/18+2.24,w:.11,h:.25,d:.25,mat:i%2?0x1c1c1c:0xf2c200});
  });
  K.stairs(-84.6,-64,-84.6,-48,{ya:B1,yb:B2,w:1.6,mat:'darkstone'});
  down(-82.1,-64,-82.1,-48,B1,B2,1.35);
  // Guard the upper floor edges; leave the west bank's south landing and
  // the east bank's north landing open. Inclined handrails alone sit too low
  // to guard the upstairs sides of a five-metre well.
  for(const [ax,az,bx,bz] of [[-94.6,-66.2,-94.6,-48],[-95.05,-48,-94.6,-48],[-103,-66.2,-94.6,-66.2],[-86,-64,-86,-47.8],[-86,-64,-85.4,-64],[-86,-47.8,-80,-47.8],[-103,-66.2,-103,-48],[-103,-48,-101.2,-48],[-81.4,-64,-80,-64],[-99.83,-48,-98.88,-48],[-83.8,-64,-82.78,-64]]){
    if(ax===-94.6){
      // _88: perforated steel guard beside the rescue cabinet.
      K.wall(ax,az,bx,bz,B1,B1+1.02,{mat:'station-mesh-guard',thick:.035});
    }else K.wall(ax,az,bx,bz,B1,B1+1.02,{mat:'glass',thick:.035});
    beam([ax,B1+1.05,az],[bx,B1+1.05,bz],.035,'metal',6);
  }
  // A landing outside each shaft joins the existing Line 3 platform aisle.
  K.slab(rect(-103,-69,-94.6,-66),B2,{mat:'station-granite'});
  K.slab(rect(-103,-48,-94.6,-44),B1,{mat:'station-granite'});
  hall([[-83,-46],[-68,-46]],6,B2,{floor:'B2',name:'고속터미널역 3호선 대합실 하부 연결',label:'7·9호선 갈아타는 곳 →',openings:[{x:-83,z:-48,w:9,full:true},{x:-68,z:-46,w:10,full:true},{x:-77,z:-49,w:10,full:true}]});
  // Parallel to Line 3, never crossing its tracks or entering its platform.
  const bypass39=hall([[-68,-46],[-68,-85]],8,B2,{floor:'B2',name:'고속터미널역 7·9호선 별도 환승통로',sub:'환승 게이트 · 무빙워크 · 중간 홀 · 9호선 하행',label:'9호선 갈아타는 곳 ↑',wallMat:'station-panels',mat:'station-granite',crossLights:true,gateStations:[10],openings:[{x:-68,z:-54,w:11,full:true},{x:-64,z:-80,w:11,full:true},{x:-68,z:-82,w:10,full:true},{x:-68,z:-46,w:10,full:true}]});
  // st-02: east return and end cap close the street-visible blind corner;
  // the real east-west passage remains open at z=-57.5..-50.5.
  K.wall(-64,-50.5,-64,-46,B2,B2+2.9,{mat:'station-panels',openings:[{at:2.4,w:2.4,y0:B2,y1:B2+2.3}]});
  K.wall(-68,-46,-64,-46,B2,B2+2.9,{mat:'station-panels'});
  // Close the bypass/transfer east openings beyond the floored passage strip (no floor east of x=-64 there).
  for(const [ax,az,bx,bz] of [[-64,-59.5,-64,-57.5],[-64,-57.5,-62.5,-57.5],[-64,-50.5,-62.5,-50.5]])K.wall(ax,az,bx,bz,B2,B2+2.9,{mat:'station-panels'});
  // Close the south-east corner of the link hall: nothing lies beyond z=-43 east of the lower hall.
  K.wall(-73,-43,-68,-43,B2,B2+2.9,{mat:'station-panels'});
  K.wall(-68,-43,-68,-46,B2,B2+2.9,{mat:'station-panels'});
  K.wall(-73,-43,-73,-41,B2,B2+3.18,{mat:'station-panels',thick:.18}); // the lower hall's east opening reaches z=-41, 2 m past the link hall
  // st-02: visible orange doorway with a closed, 2.4 m deep white return.
  // Its continuation is not surveyed: the retained Line 3 route still runs west.
  const return3=rect(-64,-49.3,-61.6,-46.9);
  K.slab(return3,B2,{mat:'station-granite'});
  K.slab(return3,B2+2.3,{mat:'concrete',under:0xe9e9e6,walk:false,thick:.08});
  K.wall(-64,-49.3,-61.6,-49.3,B2,B2+2.3,{mat:'station-panels'});
  K.wall(-61.6,-49.3,-61.6,-46.9,B2,B2+2.3,{mat:'station-panels'});
  K.wall(-61.6,-46.9,-64,-46.9,B2,B2+2.3,{mat:'station-panels'});
  box({x:-64.11,z:-48.1,y:B2+2.3,w:.035,h:.1,d:2.6,mat:0xe8892b});
  for(const z of [-49.27,-46.93])box({x:-62.8,z,y:B2+2.2,w:2.4,h:.1,d:.035,mat:0xe8892b});
  box({x:-64.09,z:-54,y:B2+2.3,w:.04,h:.18,d:7,mat:0xe8892b});
  const transferLanding=rect(-72,-85,-59.5,-74.5),transferFlight=[[-63,-86,-33,-78]];
  cutSlab(transferLanding,B2,transferFlight,{mat:'station-granite'});
  cutSlab(transferLanding,B2+2.9,transferFlight,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
  // Floor the 1 m seam to the lower hall (its slab ends at x=-73) and close the part with no doorway behind it.
  K.slab(rect(-73.1,-82,-71.9,-74.4),B2,{mat:'station-granite'});
  K.slab(rect(-73.1,-82,-71.9,-74.4),B2+2.9,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
  K.wall(-72,-79,-72,-74.5,B2,B2+2.9,{mat:'station-panels'});
  // The seam is also open beside the transfer passage, where both halls' openings are wider than it: floor those two
  // strips and cap the 1 m slot between the halls' walls at both ends so nobody steps into it.
  for(const r of [rect(-73.1,-59.5,-71.9,-57.5),rect(-73.1,-50.5,-71.9,-49)])K.slab(r,B2,{mat:'station-granite'});
  K.wall(-73,-74.4,-72,-74.4,B2,B2+2.9,{mat:'station-panels',thick:.18});
  K.wall(-73,-59.5,-72,-59.5,B2,B2+3.18,{mat:'station-panels',thick:.18});
  K.wall(-64,-74.5,-59.5,-74.5,B2,B2+2.9,{mat:'station-panels'});
  K.wall(-59.5,-74.5,-59.5,-78,B2,B2+2.9,{mat:'station-panels'});
  K.wall(-63,-78,-59.5,-78,B2,B2+1.05,{mat:'glass',thick:.03});
  K.zone({name:'고속터미널역 9호선 환승 중간 홀',floor:'B2',sub:'무빙워크 · 하행 에스컬레이터',poly:transferLanding,y0:B2,y1:B2+2.9,priority:5});
  for(const [x,z] of [[-70.5,-81],[-60.5,-76]]){
    K.cyl({x,z,y:B2,r:x<-70?.6:.48,h:2.85,mat:x<-70?{color:0xeeece6,gloss:.3}:'station-granite',seg:24});
    K.cyl({x,z,y:B2,r:x<-70?.61:.49,h:.12,mat:'metal',seg:24,solid:false});
    if(x<-70)sign('⑨  환승 →',x,B2+2.3,z+.61,.9,.3,0,'#2c5aa8');
  }
  for(const v of [-.2,2]){
    const a=bypass39.at(14,v),b=bypass39.at(29,v);
    K.ramp(a.x,a.z,b.x,b.z,{ya:B2+.025,yb:B2+.025,w:1.35,mat:'station-ribbed',move:v>0?.65:-.65,rails:true});
  }
  // The bypass's western lane stays open beside the transfer-gate row.
  const gate39=frame([[-66,-52],[-66,-60]]);
  gates(gate39,4,B2,4,9,true);
  K.spawn({name:'B2 · 9호선 무빙워크 환승통로',x:-70.5,y:B2,z:-60,yaw:0});
  sign(['⑨ 갈아타는 곳 ↑','③ 대합실 ↖'], -70.8,B2+2.25,-51,2,.65,0,'#303538');
  sign('4번 출구 · 7호선 ↓',-82.1,B1+2.73,-65.5,3.1,.36,0,'#37503b','#f4e7a5');
  sign('3호선 대합실 ↑',-98.2,B2+2.42,-67.8,6,.45,0,'#343a37','#f5d24e');

  // Finish the walk's spaces only after the landings and connections exist.
  gates(c3,18,B1,6,3,true,'');
  // st-05: E cabinets are north of the wall sign; passage is east-west.
  const gateE=frame([[-85.45,-68.75],[-80,-68.75]]);
  gates(gateE,2.1,B1,3,3,true,'');
  for(const [x,z] of [[-93.8,-58],[-88.3,-55],[-88,-49]]){
    if(z<-64){
      K.cyl({x,z,y:B1,r:.4,h:2.88,mat:{color:0xeeeee8,gloss:.3},seg:24});
      K.cyl({x,z,y:B1,r:.42,h:.14,mat:'metal',seg:24,solid:false});
    }else{
      box({x,z,y:B1,w:.8,h:2.88,d:.8,mat:'station-flamed-pier',solid:true});
      box({x,z,y:B1,w:.84,h:.09,d:.84,mat:0x353c3b});
      if(z<-50)box({x:x+.405,z,y:B1+.12,w:.018,h:2.64,d:.06,mat:paint(0x2f6fe0)});
    }
  }
  for(const [x,z] of [[-94,-66.5],[-88.4,-67.1]]){
    box({x,z,y:B1,w:.9,h:2.92,d:.9,mat:{tex:'station-c3-marble',gloss:.3},solid:true});
    box({x,z,y:B1,w:.92,h:.12,d:.92,mat:'metal'});
  }
  box({x:-94.1,z:-66.05,y:B1,w:1.05,h:2.92,d:.25,mat:0xc9b9a0,solid:true});
  for(let x=-94.6;x<=-93.6;x+=.1)box({x,z:-65.915,y:B1,w:.05,h:2.92,d:.035,mat:0xb4a48c});
  detailRooms[9].jobs.push(()=>{
    for(let z=-45;z>-70;z-=1.9)for(const x of [-101.5,-98.5,-95.5,-92.5,-89.5,-86.5,-83.5]){
      if(concourse3Voids.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]))continue;
      box({x,z,y:B1+2.78,w:.15,h:.05,d:1.28,mat:0xb7bdbd});
      box({x,z,y:B1+2.765,w:.12,h:.02,d:1.2,mat:paint(0xfbfbf4)});
    }
    for(const [label,x,z] of [['A',-94,-61.3],['B',-86.1,-61.3],['E',-81,-64.5]])
      sign(label,x,B1+2.03,z,.48,.52,0,'#edece6','#bd713c');
    K.quad('station-panels',[[-80.19,B1,-64.1],[-80.19,B1,-60.4],[-80.19,B1+2.9,-60.4],[-80.19,B1+2.9,-64.1]],[-1,0,0],[[0,0],[3,0],[3,1],[0,1]]);
    box({x:-80.21,z:-62.25,y:B1+1.08,w:.025,h:.085,d:3.7,mat:C[3]});
    // st-23: only this confirmed white-panel bay gets the olive finish.
    // _232 requires the adjacent E/notice/fire-cabinet bay to stay striped.
    box({x:-80.21,z:-62.25,y:B1+2.42,w:.025,h:.16,d:3.7,mat:0x7a8a3a});
    sign('출구 안내',-80.24,B1+2.64,-62.5,1.3,.22,-Math.PI/2,'#eeeee6','#283d35');
    sign(['안전 이용 안내','출입 금지'], -80.24,B1+1.58,-63.35,.48,.72,-Math.PI/2,'#efeee7','#535a58');
    // _88: full-height glass rescue cabinet at the west stair corner. The
    // descent is on the left of its front view, without mirroring either core.
    const cx=-94.1,cz=-65.65;
    box({x:cx,z:cz,y:B1,w:.94,h:2.02,d:.45,mat:0xdce0dd,solid:true});
    box({x:cx+.1,z:cz+.235,y:B1+.56,w:.68,h:1.32,d:.02,mat:0x58686b});
    for(let row=0;row<3;row++)for(let col=0;col<4;col++){
      box({x:cx-.15+col*.155,z:cz+.27,y:B1+.68+row*.38,w:.105,h:.23,d:.08,mat:row%2?0xbfcbd0:0xe3e4dc});
      box({x:cx-.15+col*.155,z:cz+.31,y:B1+.74+row*.38,w:.08,h:.06,d:.01,mat:0xe9ddca});
    }
    box({x:cx+.1,z:cz+.33,y:B1+.57,w:.7,h:1.32,d:.015,mat:'glass'});
    box({x:cx,z:cz+.25,y:B1+.05,w:.88,h:.48,d:.025,mat:0x2f6fb3});
    sign('구호용품 보관함',cx+.04,B1+.36,cz+.29,.8,.17,0,'#2f6fb3');
    sign(['구','호','용','품','보','관','함'],cx-.37,B1+1.27,cz+.3,.19,1.38,0,'#f2f0e7','#b3162a');
    sign('A',cx-.6,B1+2.2,cz+.29,.38,.38,0,'#eeece6','#b87649');
    // _232: a narrow notice, then separate maroon cabinets on striped stone.
    box({x:-80.24,z:-65.6,y:B1+.55,w:.055,h:1.5,d:.7,mat:0x2a2d30});
    sign(['이용 안내','안전한 환승','질서를 지켜 주세요'],-80.3,B1+1.35,-65.6,.58,.8,-Math.PI/2,'#2a2d30');
    for(const z of [-64.9,-64.35]){
      box({x:-80.3,z,y:B1+1.05,w:.09,h:.47,d:.4,mat:0xa93e36});
      sign('소화전',-80.38,B1+1.3,z,.38,.17,-Math.PI/2,'#a93e36');
    }
    sign('E',-80.4,B1+2.18,-66.1,.38,.4,-Math.PI/2,'#edece6','#b87649');
    const exits=[['1','경부·영동선 터미널'],['2','경부·영동선 터미널'],['3','사평대로 · 파미에스테이션'],['4','서울성모병원'],['5','국립중앙도서관'],['6','래미안퍼스티지'],['7','센트럴시티 호남선'],['8','호남선 · 신세계백화점'],['8-1','반포한강공원'],['8-2','서울반원초등학교']];
    sign('나가는 곳',-86.15,B1+2.18,-58.6,1.35,.27,-Math.PI/2,'#303538');
    exits.forEach(([n,d],i)=>sign(n+'  '+d,-86.15,B1+1.93-i*.17,-58.6,1.35,.16,-Math.PI/2,i%2?'#25292b':'#b99b39',i%2?'#f6d158':'#24292a'));
    for(const [z,w,h,tex] of [[-60,1.15,1.8,'station-local-map'],[-57.2,1.2,1.9,'station-violet-screen']]){
      box({x:-86.15,z,y:B1+.27,w:.1,h:h+.1,d:w+.09,mat:0x262e33});
      K.quad(tex,[[-86.22,B1+.32,z-w/2],[-86.22,B1+.32,z+w/2],[-86.22,B1+.32+h,z+w/2],[-86.22,B1+.32+h,z-w/2]],[-1,0,0],[[0,0],[1,0],[1,1],[0,1]]);
    }
    for(const z of [-60.55,-56.6])box({x:-86.31,z,y:B1,w:.045,h:2.31,d:.045,mat:'metal'});
    for(const z of [-55,-52,-49]){
      K.cyl({x:-90,z,y:B1+.024,r:.315,h:.006,mat:0xe7e9ec,seg:32,solid:false});
      K.cyl({x:-90,z,y:B1+.026,r:.3,h:.006,mat:0x526bb0,seg:32,solid:false});
      K.floorText('↖',{x:-90,y:B1+.04,z,w:.43,h:.43,fg:'#f0efe9'});
    }
    // Only the lower cylinder is visible in _252; waste-bin identity/height
    // remain an explicit reconstruction assumption in the research ledger.
    K.cyl({x:-90.9,z:-56.2,y:B1,r:.3,h:.9,mat:0x8f9092,seg:24,solid:false});
    K.cyl({x:-90.9,z:-56.2,y:B1+.12,r:.305,h:.2,mat:0xa78b6c,seg:24,solid:false});
    K.cyl({x:-90.9,z:-56.2,y:B1+.88,r:.23,h:.025,mat:0x292e30,seg:24,solid:false});
    K.floorText('↑',{x:-89,y:B1+.035,z:-65,w:.5,h:.8,rotY:Math.PI,fg:'#e58b3b'});
    for(const [x,z] of [[-92,-55],[-87,-60.2],[-92,-68],[-95.5,-67],[-87.3,-52],[-91,-46]])person(x,B1,z,{shirt:0x444c56,pants:0x292e34});
  });

  // Round 20 / gbb1 ST-L1: the user's #73–78 establish this B1 room
  // immediately beyond the terminal west door. Work in the terminal's exact
  // basis so the common seam is u=0; do not approximate it by x=32. The room's
  // own v below (vestibule 82..90) is shifted by GV so the vestibule meets the
  // terminal's 8 m opening at its v 84..92 (gyeongbu.js west=W(0,88)).
  const gbRot=Math.atan2(.3552,.9348),GV=2;
  const gbP=(u,v)=>({x:2.3+.9348*u+.3552*(v+GV),z:-59.24-.3552*u+.9348*(v+GV)});
  const gbPoly=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>{const p=gbP(u,v);return[p.x,p.z];});
  const gbBox=(u,v,y,w,h,d,mat,solid=false,rot=0)=>box({...gbP(u,v),y,w,h,d,rotY:gbRot+rot,mat,solid});
  const gbWall=(u0,v0,u1,v1,y0,y1,o={})=>{const a=gbP(u0,v0),b=gbP(u1,v1);K.wall(a.x,a.z,b.x,b.z,y0,y1,o);};
  const gbSign=(text,u,v,y,w,h,rot=0,bg='#242725',fg='#ffffff')=>{const p=gbP(u,v);sign(text,p.x,y,p.z,w,h,gbRot+rot,bg,fg);};
  const gbBeam=(a,b,r,mat,seg=6)=>{const p=gbP(a[0],a[2]),q=gbP(b[0],b[2]);beam([p.x,a[1],p.z],[q.x,b[1],q.z],r,mat,seg);};
  // Private photos remain references only: all surface art is procedural.
  for(const [key,heavy,scale] of [['station-enter6-floor',false,[.6,1.2]],['station-enter6-arabescato',true,[1.2,2.4]]])K.texture(key,512,512,(g,w,h)=>{
    g.fillStyle='#ebe9e5';g.fillRect(0,0,w,h);const rnd=K.rand(heavy?2077:2075);
    for(let i=0;i<(heavy?32:28);i++){
      let x=rnd()*w,z=rnd()*h;const pts=[[x,z]];
      for(let j=0;j<9;j++){x+=(rnd()-.28)*48;z+=(rnd()-.5)*55;pts.push([x,z]);}
      for(const [lw,col] of (heavy?[[9,'#8b8b8780'],[3,'#4a4d4ac0'],[.8,'#353934']]:[[7,'#bdbcb780'],[2.1,'#959592'],[.8,'#737873']])){
        g.strokeStyle=col;g.lineWidth=lw;g.beginPath();pts.forEach(([xx,zz],j)=>j?g.lineTo(xx,zz):g.moveTo(xx,zz));g.stroke();
      }
      for(let j=2;j<8;j+=2){const [xx,zz]=pts[j];g.strokeStyle=heavy?'#6e726daa':'#9b9b9888';g.lineWidth=.7;g.beginPath();g.moveTo(xx,zz);g.lineTo(xx-18,zz+14);g.lineTo(xx-43,zz+19);g.stroke();}
    }
    g.strokeStyle='#b4b3ae';g.lineWidth=1;g.strokeRect(0,0,w,h);
  },scale);
  K.texture('station-enter6-whitebrick',512,256,(g,w,h)=>{
    g.fillStyle='#bcbeb9';g.fillRect(0,0,w,h);
    for(let r=0;r<8;r++)for(let c=-1;c<6;c++){g.fillStyle=['#eeeae2','#e1dfd9','#f1eee8'][(r+c+6)%3];g.fillRect(c*102+(r%2)*51+1,r*32+1,100,30);}
  },[2.4,1.2]);
  K.texture('station-enter6-tactile',128,128,(g,w,h)=>{
    g.fillStyle='#d6aa3a';g.fillRect(0,0,w,h);
    for(let x=10;x<w;x+=24){g.fillStyle='#a88631';g.fillRect(x,0,5,h);g.fillStyle='#ebcd78';g.fillRect(x+5,0,5,h);}
  },[.3,.3]);
  const hallFloor={tex:'station-enter6-floor',gloss:.5},shopMarble={tex:'station-enter6-arabescato',gloss:.5};
  // Round 20 polish, solved from #74–#77 together (floor contacts, sign and
  // pillar bearings): the terminal door opens onto a 3.3 m granite vestibule
  // (u 0..-3.3, v 82..90) with folded panelled leaves and a yellow line where
  // the marble starts. The hall is 22.5 m wide (v 78..100.5): ENTER6 along the
  // north side, the hexagonal pillars on its centre line v≈90.3, Case holic and
  // ARTBOX facing north at v 95.5, and two crossing tactile lines. #74/#75 see
  // well past u=-22. The west edge now joins the walk from CHICOR.
  const HW=-28,VE=-3.3,VS=100.5;
  const hallPoly=gbPoly(HW,78,VE,VS),vestPoly=gbPoly(VE,82,0,90);
  const entryPoly=[[HW,78],[VE,78],[VE,82],[0,82],[0,90],[VE,90],[VE,VS],[HW,VS]].map(([u,v])=>{const p=gbP(u,v);return[p.x,p.z];});
  const CU=-16.45,CV=90.4; // coffer between pillars B and C (#75, #77)
  const coffer=gbP(CU,CV),cofferUV=[[-2.6,-1.2],[-1.9,-2],[1.9,-2],[2.6,-1.2],[2.6,1.2],[1.9,2],[-1.9,2],[-2.6,1.2]];
  const cofferPoly=cofferUV.map(([u,v])=>{const p=gbP(CU+u,CV+v);return[p.x,p.z];});
  K.slab(hallPoly,B1,{mat:hallFloor});
  K.slab(vestPoly,B1,{mat:'station-granite'});
  K.slab(gbPoly(0,82,.35,90),B1+.005,{mat:'station-granite',thick:.12}); // 5 mm proud of the terminal's floor under it
  K.slab(hallPoly,B1+3.04,{under:0xeeeDE7,mat:'concrete',holes:[cofferPoly],thick:.08,walk:false});
  K.slab(cofferPoly,B1+3.37,{under:paint(0xf1ecd5),mat:'concrete',thick:.08,walk:false});
  K.slab(vestPoly,B1+3.04,{under:0xeeeDE7,mat:'concrete',thick:.08,walk:false});
  for(const e of [[HW,78,VE,78],[HW,VS,VE,VS],[HW,78,HW,90],[HW,95,HW,VS],[VE,78,VE,82],[VE,90,VE,VS]])gbWall(...e,B1,B1+2.96,{mat:0xe8e5de,thick:.16});
  // User walk: the CHICOR exit opens into the subway / ENTER6 concourse.
  // Join the two plan contours exactly. The relief-free 22 m fit is inferred.
  {
    const [a,b]=[1078,1116].map(u=>sweetParkPoint(u,266));
    const [c,d]=[90,95].map(v=>{const {x,z}=gbP(HW,v);return [x,z];});
    const poly=[a,b,d,c];
    const interp=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
    const point=(u,v)=>interp(interp(a,c,u),interp(b,d,u),v);
    const heading=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1]);
    let northCut,southCut;
    K.withSharedShell('centralcity',()=>{
      K.slab(poly,B1,{mat:hallFloor,under:false,ceil:false,edge:false});
      K.slab(poly,B1+3.04,{under:0xeeeDE7,thick:.08,walk:false});
      const joins=[];
      for(const [p,q] of [[a,c],[b,d]]){
        const lo=interp(p,q,.28),hi=interp(p,q,.71);
        gbPassageWall(p,lo);
        gbPassageWall(hi,q);
        joins.push([hi,lo]);
      }
      [northCut,southCut]=joins;
      function gbPassageWall(p,q){
        K.wall(...p,...q,B1,B1+2.96,{thick:.14,mat:'station-panels'});
        for(const [y,h,mat] of [[0,.15,0x393736],[2.71,.075,0x73685d],[2.805,.055,paint(0xffefce)]]){
          K.wall(...p,...q,B1+y,B1+y+h,{thick:.19,mat,solid:false});
        }
      }
      const track=[point(0,.79),point(0,.85),point(1,.93),point(1,.87)];
      K.quad('station-enter6-tactile',track.map(([x,z])=>[x,B1+.026,z]),[0,1,0],[[0,0],[1,0],[1,74],[0,74]]);
      for(let i=0;i<8;i++){
        const l=point((i+.5)/8,.18),r=point((i+.5)/8,.82);
        K.wall(...l,...r,B1+2.90,B1+2.96,{mat:paint(0xfff9ef),thick:.24,solid:false});
      }
      for(const [u,dir,text] of [[.17,1,'스위트 파크   ·   신세계백화점  ↑'],[.85,-1,'↑  엔터식스   ·   경부선  /  영동선'],[.85,1,'↑  시코르   ·   스위트 파크']]){
        const [x,z]=point(u+dir*.002,.5);
        K.sign(text,{x,z,y:B1+2.65,w:3.55,h:.42,rotY:heading(a,c)+(dir<0?Math.PI:0),bg:'#21292b',fg:'#fff9ec',pxPerM:134,box:.05});
      }
    });
    K.zone({name:'엔터식스 연결통로',floor:'B1',sub:'고속터미널역 · 시코르 · 스위트 파크',poly,y0:B1,y1:B1+2.96,priority:8});
    upperHall3(northCut,southCut);
  }
  // #78: white plaster reveals with a black skirting either side of the vestibule.
  for(const v of [82,90]){
    gbWall(VE,v,0,v,B1,B1+2.96,{mat:0xeceae4,thick:.16});
    gbBox(VE/2,v<86?v+.095:v-.095,B1,-VE,.12,.025,0x1d1f1f);
  }
  // Both sides of the threshold remain eight metres wide. The terminal owns
  // its own wall opening; the shared-junction operator can use these endpoints.
  // Registered as J_GB_ST_WEST in _junctions.js: station W(-2.5,88), terminal
  // W(1.5,88) in the terminal's frame, width 8, y=B1.
  K.zone({name:'고속터미널역 3호선 대합실',floor:'B1',sub:'엔터식스 · ARTBOX · 경부선 지하 연결문',poly:entryPoly,y0:B1,y1:B1+3.04,priority:8});
  K.spawn({name:'B1 · 경부선 서문과 엔터식스',x:30.2,y:B1,z:22.7,yaw:125*Math.PI/180});
  // Pillar row on the hall's centre line, about 6.3 m apart; the fourth stands
  // a little north, where #74, #75 and #76 all see a far pillar.
  const hallPillars=[[-7,90.2],[-13.3,90.4],[-19.6,90.4],[-25.5,88]];
  for(const [u,v] of hallPillars){
    const p=gbP(u,v);stainlessPier(p,B1,.52,2.96,6);
  }
  // The detailed boutique keeps its racks, garments, mannequins, counter and
  // lights, rescaled to the photographed frontage: from the vestibule's end to
  // the garland arch (#76: west pilaster at u≈-14).
  const boutiqueWest=-14.3,boutiqueWidth=10.3,bs=boutiqueWidth/12.91,boutiqueFace=gbRot;
  const shopP=(u,d)=>gbP(boutiqueWest+u,84-d);
  const shopBox=(u,d,y,w,h,depth,mat,solid=false)=>box({...shopP(u,d),y,w,h,d:depth,rotY:boutiqueFace,mat,solid});
  for(const u of [0,boutiqueWidth]){const a=shopP(u,0),b=shopP(u,2.75);K.wall(a.x,a.z,b.x,b.z,B1,B1+2.8,{mat:shopMarble,thick:.13});}
  {const a=shopP(0,2.75),b=shopP(boutiqueWidth,2.75);K.wall(a.x,a.z,b.x,b.z,B1,B1+2.8,{mat:shopMarble,thick:.12});}
  gbWall(boutiqueWest+boutiqueWidth,81.25,VE,81.25,B1,B1+2.96,{mat:0xe8e5de,thick:.12}); // close the slot behind the boutique
  gbWall(boutiqueWest,78,boutiqueWest,81.25,B1,B1+2.96,{mat:0xe8e5de,thick:.16});
  for(const [a,b] of [[0,4*bs],[8.8*bs,boutiqueWidth]]){const p=shopP(a,0),q=shopP(b,0);K.wall(p.x,p.z,q.x,q.z,B1+1.95,B1+2.45,{mat:'glass',thick:.025});}
  // The former standalone planted frontage is also moved as a complete bay.
  const plantA=gbP(-16.8,83),plantB=gbP(-21.5,83),plantFrame=frame([[plantA.x,plantA.z],[plantB.x,plantB.z]]);
  storefront(plantFrame,2.35,0,B1,'ENTER6','plant',true);
  // Close the strip between the bay's back and the hall's north wall, like the slot behind the boutique.
  gbWall(-21.45,78,-21.45,81.5,B1,B1+2.96,{mat:0xe8e5de,thick:.16});
  gbWall(-16.85,81.5,boutiqueWest,81.25,B1,B1+2.96,{mat:0xe8e5de,thick:.12});
  // South-side stores face north at v 95.5 (#74/#75 floor contacts): Case
  // holic first, ARTBOX west of it. Depths behind the fronts are inferred.
  const SV=95.5,southShops=[[-12.6,-5,'Case holic'],[-23.5,-12.95,'ARTBOX']];
  for(const [u0,u1,name] of southShops){
    for(const u of [u0,u1])gbBox(u,SV+2.4,B1,.35,2.96,5,shopMarble,true);
    gbBox((u0+u1)/2,SV+4.6,B1,u1-u0,2.9,.15,paint(0xf1ede4),true); // brightly lit interiors (#74/#75/#77)
    gbBox((u0+u1)/2,SV,B1+2.35,u1-u0,.55,.25,name==='ARTBOX'?'station-enter6-whitebrick':shopMarble);
  }
  // Closed returns either side of the two shops.
  gbBox((-4.825+VE)/2,SV+2.5,B1,VE+4.825,2.96,5,shopMarble,true);
  gbBox((HW-23.675)/2,SV+2.5,B1,-23.675-HW,2.96,5,0xe8e5de,true);
  detailRooms[10].jobs.push(()=>{
    // Preserve the former boutique furniture in its new coordinate frame. Its
    // old 'ENTER6' fascia lettering is dropped: #74/#76 show a plain marble band.
    for(const d of [.8,2])for(const u of [2*bs,10.8*bs]){
      for(const du of [-.8,.8]){const q=shopP(u+du,d);beam([q.x,B1+.15,q.z],[q.x,B1+1.62,q.z],.022,'metal',6);}
      const a=shopP(u-.86,d),b=shopP(u+.86,d);beam([a.x,B1+1.62,a.z],[b.x,B1+1.62,b.z],.025,'metal',6);
      for(let i=0;i<12;i++){
        const t=u-.77+i*.14,aa=shopP(t-.08,d),bb=shopP(t,d),cc=shopP(t+.08,d);
        beam([aa.x,B1+1.47,aa.z],[bb.x,B1+1.59,bb.z],.008,'metal',4);
        beam([bb.x,B1+1.59,bb.z],[cc.x,B1+1.47,cc.z],.008,'metal',4);
        shopBox(t,d,B1+.58,.13,.88+(i%3)*.04,.38,[0xe2d6c1,0x383b39,0xb3aaa0,0xc4b190,0x77766e][i%5]);
      }
    }
    for(const [u,col] of [[1*bs,0xd5ccb9],[11.8*bs,0x353a37]]){
      const p=shopP(u,.45);K.cyl({...p,y:B1+.04,r:.24,h:.04,mat:'metal',seg:16,solid:false});
      K.person(p.x,B1+.08,p.z,{shirt:col,pants:0xc9b89d,h:1.66,rotY:boutiqueFace});
    }
    // Keep the cashier inside the back wall and clear of the clothing rail.
    const register=6.4*bs;
    shopBox(register,1.419,B1,1.622,.851,.554,0xd2b997,true);
    shopBox(register,1.418,B1+.851,1.68,.055,.593,shopMarble);
    shopBox(register,1.13,B1+.05,1.638,.064,.027,0x907357);
    for(let j=-7;j<=7;j++)shopBox(register+j*.102,1.134,B1+.12,.009,.693,.016,0xa18a6d);
    shopBox(register+.36,1.44,B1+.908,.2,.134,.127,0x373636);
    shopBox(register+.36,1.403,B1+1.014,.403,.249,.036,0x302f30);
    shopBox(register+.36,1.424,B1+1.032,.374,.216,.009,0xadcbcb);
    shopBox(register-.38,1.284,B1+.908,.124,.059,.173,0x414340);
    {const p=shopP(register,2.174);person(p.x,B1,p.z,{shirt:0x373b39,pants:0x343435,rotY:boutiqueFace});}
    for(const u of [1.8,4.8,7.8,10.8])shopBox(u*bs,1.4,B1+2.72,.4,.04,1.8,paint(0xf9f4e8));

    // #76: filled wheeled sale bins, shoe tables and four-tier shoe shelving.
    for(const [u,v] of [[-5.2,84.5],[-7.3,84.5],[-11.1,83.8]]){
      gbBox(u,v,B1+.1,1.8,.78,.9,0x1f201d);
      gbBox(u,v,B1+.86,1.84,.04,.94,0xb9b8b0);
      for(const du of [-.76,.76])for(const dv of [-.33,.33]){const p=gbP(u+du,v+dv);K.cyl({...p,y:B1+.02,r:.07,h:.09,mat:0x282d2b,seg:8,solid:false});}
      for(let i=0;i<15;i++)gbBox(u-.7+(i%5)*.32,v-.28+Math.floor(i/5)*.23,B1+.9+(i%3)*.025,.37,.1,.32,[0x515c48,0x797a69,0xc6b59c,0x393c37,0xd2b48f][i%5]);
      gbSign(['Party ENTER-6','FASHION MALL'],u,v+.46,B1+.45,1.2,.34,0,'#1f201d','#ead9a0');
    }
    for(const [u,v,rows] of [[-4.4,85.7,1],[-9.6,83.9,4]]){
      for(let r=0;r<rows;r++){
        gbBox(u,v,B1+.3+r*.38,1.6,.07,.72,0xe9e6dc);
        for(let i=0;i<6;i++)for(const dv of [-.15,.14]){
          gbBox(u-.65+i*.26,v+dv,B1+.34+r*.38,.18,.09,.26,[0x3b3027,0xbbb7aa,0x454b46,0x9d7d59,0xddd9cb,0x252727][i]);
          gbBox(u-.65+i*.26,v+dv-.04,B1+.43+r*.38,.14,.06,.15,[0x3b3027,0xbbb7aa,0x454b46,0x9d7d59,0xddd9cb,0x252727][i]);
        }
      }
      for(const du of [-.77,.77])gbBox(u+du,v,B1,.025,.4+(rows-1)*.38,.66,'metal');
    }
    // #76: banners hang just inside the open front; the west one pairs the
    // blue price panel with a white SECOND STORAGE panel.
    for(const u of [-5.6,-8.4,-12.15])gbSign(['균일가','10,000원'],u,83.55,B1+2.05,1,.48,0,'#233d80','#fff0a5');
    gbSign(['SECOND','STORAGE'],-11.15,83.55,B1+2.05,.9,.48,0,'#eef0ec','#303d43');
    // Marble transom on a stainless lintel, with the glass clerestory above it
    // up to the ceiling (#76), over the open clothing frontage.
    gbBox(boutiqueWest+boutiqueWidth/2,84,B1+2.4,boutiqueWidth,.27,.22,shopMarble);
    gbBox(boutiqueWest+boutiqueWidth/2,84.02,B1+2.34,boutiqueWidth,.06,.25,'station-brushed');
    gbBox(boutiqueWest+boutiqueWidth/2,84,B1+2.67,boutiqueWidth,.35,.03,'glass');
    for(let u=boutiqueWest;u<=boutiqueWest+boutiqueWidth+.01;u+=boutiqueWidth/6)gbBox(u,84,B1+2.67,.045,.35,.06,'station-brushed');
    for(const u of [-14.3,-10.9,-7.4,-4])gbBox(u,84,B1+2.1,.035,.84,.05,'station-brushed');
    // Strings of garland with warm fairy lights along the transom.
    for(const u0 of [-13.9,-8.2])for(let i=0;i<110;i++){
      const t=i/109,u=u0+t*3.8,v=83.7+.15*Math.sin(i*2.4),yy=B1+2.75-(i%7)*.055;
      gbBox(u,v,yy,.09,.16,.11,[0x374b2d,0x657046,0x8a8b5b][i%3]);
      if(i%3===0)gbBox(u,v+.07,yy-.035,.025,.025,.025,paint(0xffe5a0));
    }
    // #76: a lush fern-and-lights arch at the boutique's west pilaster frames
    // the walk on towards the planted frontage; a second garland hangs beyond.
    {
      const rnd=K.rand(7613),leaf=[0x30452d,0x4c6236,0x65724a,0x7d8a4f];
      for(const v of [84.35,87.05])for(let j=0;j<52;j++){
        const u=-14.65+(rnd()-.5)*.7,vv=v+(rnd()-.5)*.7,yy=B1+.05+(j>>1)*.11;
        gbBox(u,vv,yy,.24+rnd()*.22,.2+rnd()*.14,.24+rnd()*.22,leaf[j%4]);
        gbBox(u+(rnd()-.5)*.45,vv+(rnd()-.5)*.45,yy+.1,.03,.03,.03,paint(0xffe1a0));
      }
      for(let i=0;i<90;i++){
        const t=i/89,v=84.35+t*2.7,yy=B1+2.45+.42*Math.sin(Math.PI*t)-(i%5)*.05,u=-14.65+(rnd()-.5)*.8;
        gbBox(u,v,yy,.22,.22+rnd()*.25,.22,leaf[i%4]);
        if(i%2===0)gbBox(u,v,yy-.06,.03,.03,.03,paint(0xffe1a0));
      }
      // Hanging fronds under the arch head.
      for(let i=0;i<24;i++){const v=84.6+i*.1,u=-14.65+(rnd()-.5)*.7;gbBox(u,v,B1+2.05+rnd()*.25,.05,.45,.16,leaf[(i+1)%4]);}
      for(let i=0;i<60;i++){
        const t=i/59,v=84.3+t*2.3,yy=B1+2.6+.18*Math.sin(Math.PI*t*2)-(i%4)*.05;
        gbBox(-18.7,v,yy,.2,.2,.2,leaf[i%4]);
        if(i%3===0)gbBox(-18.62,v,yy-.05,.03,.03,.03,paint(0xffe1a0));
      }
      // White '2+1' sandwich board under the arch.
      const sb=gbP(-15.6,85.6);
      gbBox(-15.6,85.6,B1,.04,1.05,.55,0x2a2c2b,false,0);
      gbSign(['2+1','1개 10,000원','3개 20,000원'],-15.57,85.6,B1+1.15,.55,.75,Math.PI/2,'#f4f2ec','#b03a2e');
      K.cyl({x:sb.x,z:sb.z,y:B1,r:.18,h:.03,mat:0x2a2c2b,seg:12,solid:false});
    }
    const tree=gbP(-16.8,84.15);
    K.cyl({...tree,y:B1,r:.24,h:.3,mat:0x574a32,seg:12,solid:false});
    for(let j=0;j<9;j++)for(let i=0;i<16;i++){
      const a=i*Math.PI/8+j*.35,r=.58-j*.055,u=-16.8+Math.cos(a)*r,v=84.15+Math.sin(a)*r;
      gbBox(u,v,B1+.3+j*.23,.17,.23,.17,[0x30452d,0x53623d,0x65724a][(i+j)%3]);
      if((i+j)%4===0)gbBox(u,v,B1+.42+j*.23,.035,.04,.035,paint(0xffdea2));
    }
    // Keep the old small display/counter's detail, now within Case holic.
    for(const [u0,u1,name] of southShops){
      const mid=(u0+u1)/2,art=name==='ARTBOX';
      // #75: the Case holic lettering sits towards the shop's west end.
      gbSign(name,art?mid:-10.6,SV-.17,B1+2.62,art?6:3.6,.35,Math.PI,art?'#e4e2db':'#707773',art?'#ff3b30':'#ffffff');
      for(let u=u0+.6;u<u1-.3;u+=1.05){
        gbBox(u,SV+4.1,B1+.1,.91,2.05,.27,0xc9c9bd);
        for(let r=0;r<5;r++)for(let c=0;c<4;c++){
          const uu=u-.34+c*.22;
          gbBox(uu,SV+3.91,B1+.27+r*.34,.17,.27,.075,[0xd2b99d,0x829e9d,0xebd9d4,0xededde,0xa795a0][(r+c)%5]);
          gbBox(uu,SV+3.86,B1+.3+r*.34,.12,.16,.018,art?0xd4c5a1:0x4b5356);
        }
      }
      gbBox(mid+.7,SV+.9,B1,1.3,.9,.7,0xe7dfce);
      gbSign(art?'ARTBOX':'Case holic',mid+.7,SV+.53,B1+.65,1,.2,Math.PI,'#e7dfce','#35382f');
      for(let r=0;r<3;r++){
        gbBox(u0+.9,SV+1,B1+.4+r*.46,1.5,.055,.5,0xb3ac98);
        for(let c=0;c<7;c++)gbBox(u0+.3+c*.2,SV+1,B1+.46+r*.46,.14,.24,.19,[0xe5bec8,0xc7cf9e,0x739b8a,0xe9dfbb][(c+r)%4]);
      }
      for(let u=u0+.7;u<u1;u+=1.9)gbBox(u,SV+2.4,B1+2.87,.12,.035,1.5,paint(0xffefc9));
    }
    // Retain the old small red/yellow display bay and stocked counter inside
    // the shop, away from the photo-proven public circulation.
    gbBox(-19.3,SV+3.3,B1,1.3,2.45,.08,0xeee7d9);
    for(const u of [-19.96,-18.64])gbBox(u,SV+3.05,B1,.06,2.5,.5,0xd9d6cc);
    gbBox(-19.3,SV+2.79,B1+2.16,1.3,.36,.07,paint(0xd8262c));
    gbBox(-19.79,SV+2.78,B1+1.45,.27,.68,.04,paint(0xf6c21c));
    gbBox(-19.2,SV+3.05,B1+.15,.9,.75,.4,0xd62d29);
    gbBox(-19.2,SV+3.05,B1+.9,.94,.04,.42,0xe8debd);
    for(let i=0;i<4;i++)gbBox(-19.5+i*.2,SV+3.04,B1+.95,.12,.17,.12,[0xf6c21c,0xd89949,0xebe4cf,0xc8733c][i]);
    gbBox(-19.3,SV+2.83,B1+.9,1.22,1.22,.025,'glass');
    gbBox(-19.3,SV+3.03,B1+2.08,1.18,.035,.32,paint(0xffefc6));
    gbBox(-21.3,83.6,B1+.18,.16,2.22,1.3,0x171b1e);
    gbSign(['매장 안내','의류 · 잡화'],-21.2,83.6,B1+1.8,1.15,.64,Math.PI/2,'#eac841','#252a2d');
    gbSign('엔터식스',-21.2,83.6,B1+.85,1.15,.38,Math.PI/2,'#202426');
    gbSign(['SALE','시즌 할인'],-14.2,84.1,B1+1.72,.45,.67,0,'#f0ebe2','#b55935');
    // Broad veins frame the shops; white plaster has small round downlights
    // and four-way circular cassettes, not the terminal's acoustic tile grid.
    for(let u=-26.5;u<-4;u+=3.6)for(const v of [80,85.8,93.6]){
      const p=gbP(u,v);K.cyl({...p,y:B1+2.91,r:.065,h:.025,mat:paint(0xfff4df),seg:12,solid:false});
    }
    for(const [u,v] of [[-1.4,84.2],[-1.4,87.8]]){const p=gbP(u,v);K.cyl({...p,y:B1+2.91,r:.06,h:.025,mat:paint(0xfff4df),seg:12,solid:false});}
    // Cassettes: one just inside the vestibule end (#75 overhead, #74 centre),
    // one before the coffer (#74/#75), the others as before.
    for(const [u,v] of [[-5.1,87.5],[-9.7,89.3],[-18,86],[-17,94],[-23.5,90.4]]){
      gbBox(u,v,B1+2.88,1.04,.07,1.04,0xe5e4dd);
      const p=gbP(u,v);K.cyl({...p,y:B1+2.865,r:.46,h:.025,mat:0x3a3e39,seg:32,solid:false});
      K.cyl({...p,y:B1+2.85,r:.385,h:.025,mat:0xe8e8df,seg:32,solid:false});
      for(let a=-.24;a<=.24;a+=.065)for(let b=-.24;b<=.24;b+=.065)if(a*a+b*b<.074)gbBox(u+a,v+b,B1+2.842,.019,.009,.019,0x85897e);
    }
    // Steel facets have inset panel borders and a low stainless plinth.
    for(const [u,v] of hallPillars){
      const p=gbP(u,v);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3,b=(i+1)*Math.PI/3;
        const p0=[p.x+Math.cos(a)*.522,p.z+Math.sin(a)*.522],p1=[p.x+Math.cos(b)*.522,p.z+Math.sin(b)*.522];
        for(const t of [.08,.92]){const x=p0[0]+(p1[0]-p0[0])*t,z=p0[1]+(p1[1]-p0[1])*t;beam([x,B1+.3,z],[x,B1+2.65,z],.012,0x77817c,4);}
        for(const y of [B1+.3,B1+2.65])beam([p0[0],y,p0[1]],[p1[0],y,p1[1]],.013,0x8d9792,4);
      }
    }
    // #74/#77: black A-frame poster stand with an orange notice beside pillar B.
    {
      const fu=-12.3,fv=90.6;
      for(const dv of [-.32,.32]){gbBeam([fu,B1,fv+dv],[fu,B1+1.75,fv+dv],.014,0x191b1a,4);gbBeam([fu-.35,B1,fv+dv],[fu,B1+1.75,fv+dv],.012,0x191b1a,4);}
      gbBeam([fu,B1+1.75,fv-.32],[fu,B1+1.75,fv+.32],.014,0x191b1a,4);
      gbBeam([fu-.35,B1+.02,fv-.36],[fu+.12,B1+.02,fv-.36],.014,0x191b1a,4);
      gbBeam([fu-.35,B1+.02,fv+.36],[fu+.12,B1+.02,fv+.36],.014,0x191b1a,4);
      // Poster copy is unreadable in the photos: abstract bands only.
      gbBox(fu+.02,fv,B1+.25,.015,1.42,.58,0xc8743a);
      gbBox(fu+.03,fv,B1+1.38,.012,.14,.22,0xfbefe1);
      for(let i=0;i<4;i++)gbBox(fu+.03,fv,B1+1.02+i*.07,.012,.025,.42-i*.06,0xf1d2b6);
      gbBox(fu+.03,fv,B1+.32,.012,.55,.5,0x2a2725);
    }
    // Relocated octagonal coffer: stepped grey rim and curly iron loops.
    for(let step=0;step<3;step++){
      const outer=cofferUV.map(([u,v])=>{const p=gbP(CU+u*(1.07-step*.055),CV+v*(1.07-step*.055));return[p.x,p.z];});
      const inner=cofferUV.map(([u,v])=>{const p=gbP(CU+u*(1.01-step*.055),CV+v*(1.01-step*.055));return[p.x,p.z];});
      K.hpoly(0xb7b4ad,outer,B1+2.88+step*.055,false,[inner]);
    }
    for(let i=0;i<8;i++){
      const a=cofferPoly[i],b=cofferPoly[(i+1)%8];
      K.quad(0xb7b4ad,[[a[0],B1+2.96,a[1]],[b[0],B1+2.96,b[1]],[b[0],B1+3.29,b[1]],[a[0],B1+3.29,a[1]]],[coffer.x-(a[0]+b[0])/2,0,coffer.z-(a[1]+b[1])/2]);
      beam([a[0],B1+3.24,a[1]],[b[0],B1+3.24,b[1]],.023,0x222b28,6);
    }
    for(const [du,dv,rx,rz] of [[-1.3,-.75,.95,.63],[1.3,-.75,.95,.63],[-1.3,.75,.95,.63],[1.3,.75,.95,.63]])for(let i=0;i<28;i++){
      const a=i*Math.PI*2/28,b=(i+1)*Math.PI*2/28,u=CU+du,v=CV+dv;
      gbBeam([u+rx*Math.cos(a),B1+3.23,v+rz*Math.sin(a)],[u+rx*Math.cos(b),B1+3.23,v+rz*Math.sin(b)],.023,0x252c27,5);
    }
    for(const dv of [-1,1])gbBeam([CU-2.4,B1+3.23,CV+dv],[CU+2.4,B1+3.23,CV+dv],.021,0x252c27);
    for(const du of [-1.5,1.5])gbBeam([CU+du,B1+3.23,CV-1.9],[CU+du,B1+3.23,CV+1.9],.021,0x252c27);
    // Tactile lines as photographed: none runs down the middle (#74). One
    // crosses the hall north-south at u≈-8.9 from the boutique's shoe table
    // (#75 right, #76 foreground) and turns west along the south shops (#75).
    // Explicit quads avoid a rotated rectangle's width/depth swap; texture UVs
    // turn the ribs along each line.
    K.quad('station-enter6-tactile',gbPoly(-9.05,84.4,-8.75,94.65).map(([x,z])=>[x,B1+.026,z]),[0,1,0],[[0,0],[1,0],[1,10.25/.3],[0,10.25/.3]]);
    K.quad('station-enter6-tactile',gbPoly(HW,94.35,-9.05,94.65).map(([x,z])=>[x,B1+.026,z]),[0,1,0],[[0,0],[0,18.95/.3],[1,18.95/.3],[1,0]]);
    // Yellow line where the vestibule granite meets the hall marble (#73/#74).
    K.hpoly('station-tactile',gbPoly(VE-.3,82,VE,90),B1+.018);
    // Door leaves stand folded open against the vestibule reveals at its west
    // end (#78: pale grey-green panelled leaf, stainless frame, the boundary
    // strip near its free east edge; #73: the same strip on the left leaf).
    for(const v of [89.88,82.12]){
      const face=v>86?v-.04:v+.04,rot=v>86?Math.PI:0;
      gbBox(-2.3,v,B1,1.9,2.3,.06,0xc3cbc4);
      for(const u of [-3.22,-1.38])gbBox(u,face,B1+.04,.04,2.22,.02,'station-brushed');
      for(const y of [.06,2.22])gbBox(-2.3,face,B1+y,1.88,.03,.02,'station-brushed');
      for(const [y0,y1] of [[.2,.86],[1.02,2.06]]){
        for(const y of [y0,y1])gbBox(-2.3,face,B1+y,1.5,.025,.018,0xd7dbd6);
        for(const u of [-3.05,-1.55])gbBox(u,face,B1+y0,.025,y1-y0,.018,0xd7dbd6);
      }
      if(v<86)continue;
      // Flat decals (no sign backing box) on the leaf face.
      for(const [text,u,bg] of [['서울고속버스터미널 관리구간 ←',-1.63,'#c2386a'],['서울교통공사 관리구간 →',-1.9,'#23628f']]){
        const p=gbP(u,face);K.sign(text.replaceAll(' ','').split(''),{x:p.x,y:B1+1.6,z:p.z,w:.26,h:1.3,rotY:gbRot+rot,bg,fg:'#ffffff',offset:.012});
      }
      {const p=gbP(-1.76,face);K.sign('시설물 경계',{x:p.x,y:B1+.86,z:p.z,w:.54,h:.16,rotY:gbRot+rot,bg:'#4f5756',fg:'#ffffff',offset:.012});}
      // #78: small wall speaker on the reveal beyond the leaf.
      gbBox(-.75,89.9,B1+1.95,.24,.3,.08,0xe9e7e0);
      // The boundary stripe also runs along the top of this reveal.
      gbBox(VE/2,89.912,B1+2.86,-VE,.08,.012,paint(0xc2386a));
      gbBox(VE/2,89.912,B1+2.79,-VE,.07,.012,paint(0x23628f));
    }
    // Door header at the terminal seam: stainless face, and the boundary
    // colours on its soffit, magenta (terminal) east of blue (Seoul Metro) (#74).
    for(const v of [82,90])gbBox(0,v,B1,.23,2.35,.16,'station-brushed');
    gbBox(-.25,86,B1+2.35,.5,.61,8,'station-brushed');
    gbBox(-.13,86,B1+2.343,.24,.006,8,paint(0xc2386a));
    gbBox(-.37,86,B1+2.343,.2,.006,8,paint(0x23628f));
    // Exact multilingual copy is retained only where the photographed sign
    // has it. The ENTER-6 board hangs over the vestibule end, about 3 m wide
    // (#73/#74); the 타는 곳 board 4 m further, about 3.3 m wide (#74/#75).
    gbBox(-2.8,86.75,B1+2.29,3.1,.52,.1,0x181d18,false,Math.PI/2);
    // Read south to north as in #74: logo, framed arrow and brands, hours.
    gbSign(['ENTER-6','FASHION MALL'],-2.73,87.88,B1+2.55,.66,.3,Math.PI/2,'#181d18','#f0c050');
    gbSign('↑',-2.73,87.28,B1+2.55,.26,.3,Math.PI/2,'#181d18','#f0c050');
    gbSign('ABC-MART  |  ARTBOX  |  OLIVE YOUNG',-2.73,86.45,B1+2.55,1.22,.2,Math.PI/2,'#181d18','#f0c050');
    gbSign(['365일 연중무휴','OPEN AM 10:30','CLOSE PM 10:00'],-2.73,85.58,B1+2.55,.55,.36,Math.PI/2,'#181d18','#f0c050');
    for(const y of [2.38,2.72])gbBox(-2.735,86.62,B1+y,.012,.014,1.76,0xd8a93e);
    for(const v of [85.74,87.5,87.06])gbBox(-2.735,v,B1+2.38,.012,.35,.014,0xd8a93e);
    for(const v of [85.6,87.9])gbBox(-2.8,v,B1+2.81,.025,.15,.025,0x252a26);
    gbBox(-6.9,85.95,B1+2.3,3.3,.42,.1,0x1f2427,false,Math.PI/2);
    gbSign(['타는 곳  Tracks','乘车  のりば  ↑'],-6.83,87.02,B1+2.51,1.05,.36,Math.PI/2,'#1f2427','#f1eee7');
    [['⑨','#c99b5e',['개화','중앙보훈병원']],['⑦','#8b9a4a',['장암','석남']],['③','#e8731a',['대화','오금']]].forEach(([n,color,dest],k)=>{
      const s=86.45-k*.72;
      gbSign(dest,-6.83,s-.19,B1+2.51,.38,.3,Math.PI/2,'#1f2427','#f1eee7');
      gbSign(n,-6.83,s-.55,B1+2.51,.26,.26,Math.PI/2,color);
    });
    for(const v of [84.7,87.2])gbBox(-6.9,v,B1+2.72,.025,.32,.025,0x252a26);
    gbSign(['고속터미널역','3 · 7 · 9호선'],HW+.12,85.5,B1+1.62,2.2,1.8,Math.PI/2,'#d8e6e2','#344d57');
    for(const [i,u,v] of [[0,-5,91.5],[1,-9.5,86.3],[2,-14.5,88.4],[3,-18,85.5],[4,-16,92.7],[5,-12,93.6],[6,-6,83.2],[7,-18,93.8],[8,-4.4,92],[9,-20,87],[10,-21.5,92.5],[11,-15,93.2],[12,-11.6,86.9],[13,-24,92],[14,-26.2,84.8],[15,-23,86.2]]){const p=gbP(u,v);traveler(p.x,B1,p.z,310+i,{rotY:gbRot+(i%2?Math.PI/2:0)});}
  });
  // The old fare-gate room keeps its independent wayfinding and circulation.
  detailRooms[9].jobs.push(()=>{
    for(const z of [-62,-65.2]){
      sign('나가는 곳',-90,B1+2.45,z,1.65,.36,0,'#f3c933','#2f3336');
      sign('← 호남선 · 신세계',-92.7,B1+2.45,z,3.65,.36,0,'#245a9c');
      sign('1 경부선·영동선 →',-87.1,B1+2.45,z,4,.36,0,'#245a9c');
    }
  });
  detailRooms[4].jobs.push(()=>{
    for(const v of [-.2,2]){
      const a=bypass39.at(14,v),b=bypass39.at(29,v);
      steelEscalator(a.x,a.z,b.x,b.z,B2+.025,B2+.025,1.35,false,true);
    }
    // _132: pale pink wrap, large white copy shapes and pale text panels.
    // The source is too small to transcribe campaign copy faithfully.
    box({x:-64.12,z:-67.5,y:B2+.2,w:.04,h:2.35,d:14,mat:paint(0xeac3d6)});
    for(const [z,copy] of [[-72.7,'당신의 하루'],[-68.4,'오늘의 설렘'],[-64.1,'함께하는 시간']]){
      box({x:-64.15,z,y:B2+.4,w:.025,h:1.05,d:3.7,mat:0xf6d1de});
      for(let i=0;i<6;i++)box({x:-64.17,z:z+(i%2?.1:0),y:B2+.57+i*.12,w:.015,h:.025,d:2.4-(i%3)*.24,mat:0xc494a7});
      // Placeholder Korean copy: the original campaign is too blurred to read.
      K.sign(copy,{x:-64.17,z,y:B2+1.94,w:2,h:.6,rotY:-Math.PI/2,bg:null,fg:'#ffffff',offset:.025});
    }
    // _30: local panel return at the split; arrows follow this fitted layout.
    box({x:-64.5,z:-51.6,y:B2,w:.2,h:2.85,d:1.25,mat:'station-panels'});
    box({x:-64.63,z:-51.6,y:B2+1.08,w:.025,h:.08,d:1.25,mat:C[3]});
    sign(['⑨ ↑','9호선 방향','③ ↖','3호선 방향'],-64.65,B2+1.5,-51.6,.6,1.62,-Math.PI/2,'#2b2f33');
    for(const [x,z] of [[-61.5,-75.8],[-65.8,-76.1]]){
      box({x,z,y:B2+2.7,w:1.8,h:.06,d:.38,mat:paint(0xf3f5f0)});
    }
    // Preserve the censored _212 campaign walls; add only its visible plain
    // service-door stretch at the end of the local view.
    for(const z of [79,81.6]){
      box({x:43.37,z,y:B2,w:.04,h:2.65,d:2.35,mat:'station-panels'});
      box({x:43.32,z,y:B2+.1,w:.04,h:2.14,d:.82,mat:0xe5e7e2});
      box({x:43.27,z:z-.28,y:B2+1,w:.035,h:.12,d:.035,mat:'metal'});
    }
    // st-09: the masked frame controls the frontal corner wall only. Other
    // ad walls and the earlier service-door bays are retained.
    box({x:40,z:-57.12,y:B2,w:6.8,h:2.7,d:.035,mat:'station-panels'});
    box({x:38.4,z:-57.08,y:B2+.03,w:1,h:2.1,d:.025,mat:0xf0f0ed});
    box({x:38.78,z:-57.055,y:B2+.98,w:.035,h:.12,d:.04,mat:'metal'});
    K.cyl({x:38.4,z:-56.4,y:B2+.026,r:.3,h:.008,mat:0xf2c200,seg:32,solid:false});
    K.floorText('출입 금지',{x:38.4,y:B2+.04,z:-56.4,w:.48,h:.14,fg:'#363830'});
    for(const [i,x,z] of [[0,39.1,-53.2],[1,40.1,-53.6],[2,41.4,-53.4],[3,37.4,-54.8],[4,39,-55],[5,40.7,-55.4],[6,41.8,-55.1],[7,42.6,-54.4]])
      traveler(x,B2,z,230+i,{rotY:Math.PI,backpack:[0,3,6].includes(i),shirt:[0x34383d,0x4f545b,0xbbb4a8][i%3]});
    // st-07/st-25: rope is on the approach side of the relocated cream pier.
    for(const z of [-77.8,-78.95,-80.1,-81.25,-82.4]){
      K.cyl({x:-69.35,z,y:B2,r:.12,h:.06,mat:'metal',seg:12,solid:false});
      K.cyl({x:-69.35,z,y:B2+.06,r:.025,h:.92,mat:'metal',seg:8,solid:false});
    }
    beam([-69.35,B2+.87,-77.8],[-69.35,B2+.87,-82.4],.035,0xb3353a,8);
    sign(['환승 안내','⑨ 타는 곳 →'],-70.3,B2+1.2,-78.6,1.15,.75,0,'#eeeae1','#405666');
    for(const [x,z,col] of [[-70,-78,'#3989ba'],[-68.2,-80,'#e99e50']])K.floorText('↑',{x,y:B2+.035,z,w:.8,h:1.1,fg:col});
    for(const [x,z] of [[-69,-62],[-66,-69],[-70.2,-74],[-68.9,-79],[-65.5,-83]])person(x,B2,z,{shirt:0x4f5863});
  });

  // The street lift has a glazed headhouse. Its landing at B2 uses the same
  // established lift interaction as the separate platform lifts.
  function lift(x,z,rot,floors,name,streetPavilion=false,onDeck=false) {
    const w=2.6,d=2.5,c=Math.cos(rot),s=Math.sin(rot);
    const P=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
    const poly=[P(-w/2,-d/2),P(w/2,-d/2),P(w/2,d/2),P(-w/2,d/2)];
    const ordered=[...floors].sort((a,b)=>a.y-b.y),bottom=ordered[0].y,top=ordered.at(-1).y+3.2;
    const part=(lx,lz,y,ww,h,dd,mat)=>{const p=P(lx,lz);box({x:p[0],z:p[1],y,w:ww,h,d:dd,rotY:rot,mat});};
    // The kit's generic multi-floor front overlaps its vertically stacked
    // openings. Keep its interaction, but build one open doorway per storey.
    K.elevator({name,x,z,rotY:rot,w,d,floors,shaft:false});
    for(const [a,b] of [[0,1],[1,2],[3,0]]) {
      K.wall(...poly[a],...poly[b],bottom,streetPavilion?0:top,{mat:'station-ribbed',thick:.15});
      if(streetPavilion)K.wall(...poly[a],...poly[b],0,3.78,{mat:{tex:'glass',color:0xbad3cf},thick:.025});
    }
    for(let i=0;i<ordered.length;i++){
      const f=ordered[i],next=ordered[i+1]?.y??top;
      // The street landing must stay north of Exit 4's adjacent open stairwell.
      const half=f.y===0?1.35:2.6;
      const lobby=[P(-half,-1.35),P(half,-1.35),P(half,3.4),P(-half,3.4)];
      if(!onDeck&&!f.onDeck)K.slab(streetPavilion&&f.y===0?besideFour(lobby):lobby,f.y,{mat:'station-granite'});
      if(onDeck||f.onDeck)K.hpoly('metal',poly,f.y+.018);
      else K.slab(poly,f.y,{mat:'metal',thick:.05,edge:false,ceil:false});
      if(streetPavilion && f.label==='1F') {
        K.wall(...poly[2],...poly[3],0,3.78,{mat:{tex:'glass',color:0xbad3cf},thick:.025,
          openings:[{at:w/2,w:1.47,y0:0,y1:2.49}]});
        part(0,2.12,.016,1.54,.018,.54,'station-tactile');
        continue;
      }
      K.wall(...poly[2],...poly[3],f.y,next,{mat:'station-ribbed',thick:.15,openings:[{at:w/2,w:1.4,y0:f.y,y1:f.y+2.25}]});
      for(const lx of [-.75,.75])part(lx,d/2+.09,f.y,.09,2.33,.1,0x384f5b);
      part(0,d/2+.09,f.y+2.25,1.59,.09,.1,0x384f5b);
      part(0,d/2+.09,f.y+2.34,1.4,.045,.12,paint(0xe5efda));
      part(0,2.3,f.y+.016,1.8,.018,.6,'station-tactile');
      const indicator=P(0,d/2+.15),panel=P(1.048,d/2+.1),back=P(0,-d/2+.11);
      const label=f.label==='1F'?'지상':`지하 ${f.label.slice(1)}층`;
      sign(f.landingSign??(label+' · 엘리베이터'),indicator[0],f.y+2.66,indicator[1],2.55,.34,rot,'#193640','#f0db8d');
      sign([label,f.name],back[0],f.y+1.65,back[1],2.15,.62,rot,'#e8e6dc');
      part(1.048,d/2+.07,f.y+.83,.26,.58,.1,0x52666f);
      sign('호출',panel[0],f.y+1.3,panel[1],.42,.18,rot,'#193640');
      part(1.048,d/2+.15,f.y+1.01,.1,.1,.04,paint(0xf0dca0));
    }
    if(!streetPavilion)K.slab(poly,top,{mat:'metal',under:'ceiling',walk:false});
  }
  lift(-76,-82,0,[{label:'B1',y:B1,name:'고투몰 연결'},{label:'B2',y:B2,name:'3호선 하부 대합실'},{label:'B4',y:B4,name:'9호선 연결',onDeck:true}],'3·9호선 환승 엘리베이터');
  // The neighbour's J1 wall cannot be opened by this module. A local lift gives
  // the added concourse accessible access without crossing that property seam.
  lift(-101,-70,0,[{label:'B1',y:B1,name:'3호선 개찰구 대합실'},{label:'B2',y:B2,name:'3호선 하부 대합실'}],'3호선 대합실 엘리베이터');
  // B1 lift landing reaches the W3 gallery; B4 landing reaches Line 9's south side.
  if(!mallHere)hall([[-79,-79],[-70,-79],[-70,-106],[-79,-106]],5,B1,{label:'3·9호선 엘리베이터',openings:[{x:-76,z:-80.75,w:3},{x:-79,z:-106,w:10}]});
  // The mouth is cut only north of the platform's skew south wall; the east wall runs on to meet that wall.
  if(!mallHere)K.wall(-79,-81.5,-79,-76.5,B1,B1+4.7,{mat:'station-ceramic'});
  lift(36,-124,0,[{label:'B1',y:B1,name:'고투몰 연결'},{label:'B4',y:B4,name:'9호선 대합실'}],'9호선 엘리베이터');
  // B4 landing lies outside the hall's skew south wall: enclose it as a lift lobby as high as the wall opening.
  for(const [ax,az,bx,bz] of [[33.4,-122.9,33.4,-120.6],[33.4,-120.6,38.6,-120.6],[38.6,-120.6,38.6,-124.87]])K.wall(ax,az,bx,bz,B4,B4+3.2,{mat:'station-ceramic',thick:.18});
  for(const p of [rect(33.4,-122.75,38.6,-120.6),[[33.4,-122.9],[34.7,-123.39],[34.7,-122.75],[33.4,-122.75]],[[37.3,-124.38],[38.6,-124.87],[38.6,-122.75],[37.3,-122.75]]])K.slab(p,B4+3.2,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
  if(mallHere){
    // With the mall built, the B1 landing is an enclosed lift lobby. Its only doorway is the 1.3 m gap between
    // the west wall and the shaft (x 33.4..34.7), which faces the mall's south envelope (it runs through (33.4,-125.33) and (34.7,-125.81)).
    const y=B1,o={mat:'station-panels'};
    K.wall(33.36,-125.4,33.36,-120.6,y,y+2.9,{...o,thick:.08});
    K.wall(33.36,-120.6,38.6,-120.6,y,y+2.9,o);
    K.wall(38.6,-120.6,38.6,-125.3,y,y+2.9,o);
    K.wall(38.6,-125.3,37.3,-125.3,y,y+2.9,o);
    K.wall(34.7,-125.25,34.7,-125.85,y,y+2.9,{...o,thick:.08});
    K.slab([[33.4,-125.35],[34.7,-125.35],[34.7,-125.87],[33.4,-125.39]],y,{mat:'station-granite'});
    K.slab(rect(33.4,-122.75,38.6,-120.6),y+2.9,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
    K.slab([[33.4,-125.35],[34.7,-125.83],[34.7,-122.75],[33.4,-122.75]],y+2.9,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
    K.slab(rect(37.3,-125.3,38.6,-122.75),y+2.9,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
  }
  if(!mallHere){
    // The upper hall itself is the lift approach. A second enclosed corridor
    // through it used to hide the oval and the vending frontage behind a wall.
    const apron=rect(31,-123.5,39,-118.5);
    K.slab(apron,B1,{mat:'station-granite'});
    K.slab(apron,B1+2.9,{mat:'concrete',under:'station-grid',walk:false,thick:.08});
    K.wall(39,-123.5,39,-118.5,B1,B1+2.9,{mat:'station-panels'});
    K.wall(31,-118.5,39,-118.5,B1,B1+2.9,{mat:'station-panels'});
    sign('엘리베이터 →',32,B1+2.35,-121.5,3.4,.35,0,'#303844');
  }
  // Seoul Metro's September 2026 inventory lists #3 from street to B2.
  // Inside the concourse, two separate cars serve the two Line 7 platforms.
  lift(-136,248,Math.PI/2,[{label:'1F',y:0,name:'4번 출구'},{label:'B2',y:B2,name:'7호선 대합실'}],
    '4번 출구 · 7호선 엘리베이터',true);
  placeExitFourPavilion(K,-136,248,Math.PI/2);
  hall([[-136,248],[-130,248]],5,B2,{label:'7호선 대합실',openings:[{x:-123,z:248,w:10}]});
  // Both signed boarding positions align in the third car of the west-to-east
  // geometry. Numbering reverses on the opposite platform (6-2 towards Naebang).
  for(const [side,nearby,direction] of [[-1,'3-3','반포'],[1,'6-2','내방']]) {
    const p=l7.at(liftStation,side*10.1);
    const angle=Math.atan2(-side*p.nx,-side*p.nz);
    lift(p.x,p.z,angle,[{label:'B2',y:B2,name:'7호선 대합실',landingSign:direction+' 방면 승강기 ↓'},
      {label:'B3',y:B3,name:direction+' 방면 · '+nearby}],'7호선 '+direction+' 방면 엘리베이터');
  }
  K.zone({name:'4번 출구 엘리베이터',floor:'1F',sub:'7호선 대합실 · 지상 경사로',
    poly:besideFour(rect(-137.4,245,-126.6,249.35)),y0:-.12,y1:4.4,priority:18});
  // Seoul's 2026-01-09 article confirms an exterior ramp, but gives no survey
  // dimensions. Keep the existing street/lift levels: this shallow paving
  // relief is a flat-world approximation, not a real slope claim. Its surface
  // clears both the station's .025 m and Central City's .06 m paving finishes.
  // Approach north of the open Exit 4 stairwell, then turn south onto the
  // existing east-facing lift landing. No new indoor room or building link.
  K.ramp(-126.8,246.1,-127.8,246.1,{ya:.025,yb:.08,w:2.2,mat:'station-granite',rails:false});
  K.ramp(-127.8,246.1,-133.2,246.1,{ya:.08,yb:.065,w:2.2,mat:'station-granite',rails:true});
  K.ramp(-133.2,246.1,-133.9,246.1,{ya:.065,yb:.025,w:2.2,mat:'station-granite',rails:false});
  K.slab(besideFour(rect(-134.6,245,-133.2,248.8)),.025,{mat:'station-granite',thick:.08});
  for(const z of [245,247.2])for(const x of [-127.8,-130.5,-133.2]){
    const y=.08+.015*(x+127.8)/5.4;
    K.cyl({x,y,z,r:.035,h:.95,mat:'metal',seg:8});
  }
  sign('⑦ 엘리베이터 ←',-127.6,1.4,245,2.5,.32,Math.PI/2,'#747f00');

  // Network diagrams and local orientation boards, with researched names only.
  for(const [f,s,v,y,line] of [[l7,98,-14.5,B3,7]]){
    localSign(f,s,v,y+2.2,[line+'호선 노선 안내',({3:'잠원 ━ 고속터미널 ━ 교대',7:'반포 ━ 고속터미널 ━ 내방',9:'신반포 ━ 고속터미널 ━ 사평'})[line]],7.5,1.1,true,'#e9e8df');
    localSign(f,s+10,v,y+1.8,['출구 안내','고투몰 · 경부선터미널','센트럴시티 · 신세계백화점','파미에스테이션 · JW메리어트'],5,1.7,true,'#2b404e');
  }

  function waiting3(plan,side) {
    // A pair at one leaf, an individual at another. Keep the aisle behind
    // them and the centre of every screened door open, including at lifts.
    const standing=[],r=plan.screen;
    for(const [i,door] of plan.doors.entries()){
      const seed=150337+i*191+side*4201,random=K.rand(seed);
      const limit=i>12&&i<28?.73:.43;
      const first=random()<.5?1:-1;
      for(const flank of [first,-first]){
        if(random()>limit)continue;
        const p=r.at(door.s+flank*(.903+random()*.158),side*(1.36+.317*random()));
        if(standing.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<.81))continue;
        standing.push(p);
        traveler(p.x,B3,p.z,seed+(flank>0?23:3),{queue:true,luggage:random()<.164,bagDirection:-side*flank,
          rotY:p.rot+side*Math.PI/2+(random()-.5)*.55,h:1.563+random()*.251});
      }
    }
    for(const [i,s] of [17.73,26.4,39.37,60.71,82.06,93.67,101.32,107.31,120.65,130.28,182.61,191.9].entries()){
      const p=l3.at(s,(s>41&&s<170?8.16+Math.sin(i*3.79)*.93:7.21)*side);
      traveler(p.x,B3,p.z,i+3291+side*130,{luggage:i%4===0,rotY:p.rot+[.39,1.53,3.02,4.51,2.77][i%5]});
    }
  }
  detailRooms[4].jobs.push(()=>{
    transferDetails3();
    const people=[];
    function place(s,v,yaw,i,bag){
      const p=l3.at(s,v);
      if(people.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<1.04))return;
      traveler(p.x,B2,p.z,i+810,{rotY:p.rot+yaw,luggage:bag,backpack:i%7===1});
      people.push(p);
    }
    // Keep a step clear of each moving belt and its centre tactile strip.
    for(const [i,[s,v,angle]] of [
      [34.32,-3.4,-.73],[39.8,5.98,1.1],[40.8,6.32,-1.67],[42.46,-1.81,.5],
      [51.9,2.11,.292],[53.89,-4.78,3.6],[56.89,4.21,0],[62.86,-3.28,1.82],
      [63.95,2.81,.14],[68.76,-2.77,3.26],[69.97,-1.51,2.89],[72.11,3.57,.07],
      [76.64,1.7,2.71],[96.12,-9.92,1.62],[98.02,-9.77,1.47],[95.55,-8.45,1.99],
      [84.27,8.08,-1.41],[82.6,7.65,-1.78],[80.05,3.62,2.97],[93.41,-1.56,3.37],
      [97.8,1.2,.59],[99.08,1.79,3.64],[102.6,-3.41,-.25],[108.8,4.7,.32],
      [119.66,2.22,.16],[118.46,-5.04,2.55],[127.45,10.39,-1.64],[124.85,9.77,-1.27],
      [124.35,-8.2,.53],[131.24,-4.72,1.84],[137.22,1.61,-.26],[137.25,-4.19,.11],
      [142.41,-2.83,3.45],[143.73,-2.73,3.06],[148.4,-7.44,1.24],[155.52,1.67,.1],
      [161.18,-1.93,3.12],[168.37,-4.96,.097],[171.74,3.1,-.1],[174.53,-9.59,1.99],
      [181.19,11.6,2.062],[179.35,13.66,1.24],[180.31,12.7,3.66],[184.61,17.77,2.94],
      [186.8,2.88,0],[189.29,9.44,1.74],[194.82,4.94,1.05],[197.17,6.28,4.1],
      [37.45,14.48,.32],[42.33,17.87,2.51],[46.4,13.65,.32],[100.04,13.69,2.88],
      [114.87,18.31,.11],[164.78,17.75,2.07],[161.22,13.47,3.21]
    ].entries())place(s,v,angle,i,i%8===6||i===39);
  });
  detailRooms[13].jobs.push(()=>{
    // A row of shopkeepers, people waiting by the lockers, and a few pairs
    // in conversation at the lift. Leave the raised route and landings clear.
    for(const [i,[s,v,a]] of [
      [9.14,-1.66,.16],[11.04,1.42,2.94],[17.12,-.92,.23],[18.6,-1.82,-.913],
      [24.41,1.21,2.92],[27.98,-1.31,.03],[29.06,-1.62,-.52],[35.18,1.68,2.53],
      [40.36,3.81,-1.76],[48.35,-1.12,.34],[53.74,1.28,2.793],[54.23,2.33,3.45],
      [60.78,-1.14,.411],[66.19,-1.86,-.31],[68.45,1.25,3.21],[73.21,-1.48,.32],
      [79.62,1.75,3.63],[81.41,-2.33,.07],[82.84,6.22,-.72],[84.43,6.63,2.94],
      [83.47,-16.98,1.65],[82.33,-17.22,1.43],[88.61,-16.82,1.23],[92.04,-15.12,.1],
      [97.81,-17.02,1.693],[98.04,-15.97,1.81],[99.42,-15.38,1.34],[103.09,-17.04,1.63],
      [109.85,-16.32,-.63],[112.11,-17.34,1.51],[88.37,-13.19,2.28],[95.92,-3.51,3.35],
      [94.81,2.31,.12],[102.47,-8.77,1.89],[102.34,2.73,-.52],[108.69,-1.41,1.36],
      [101.91,14.61,4.02],[103.13,16.71,.98],[106.72,18.68,-1.97],[110.17,16.91,3.74],
      [120.39,13.01,-.25],[121.81,16.66,.24],[125.28,17.41,3.26],[138.8,12.26,-.7],
      [140.5,13.62,.29],[152.18,13.41,.12],[158.64,16.56,3.19],[159.22,17.61,3.42],
      [167.19,16.56,3.36],[172.13,12.59,.06],[178.47,16.09,2.72],[182.52,13.81,1.4]
    ].entries()){
      const p=l3.at(s,v);
      traveler(p.x,B1,p.z,4821+i,{rotY:p.rot+a,backpack:i%7===1,luggage:i%6===3});
    }
    for(let j=1;j<=5;j++){
      const p=l3.at(80.87+4.887*(j+.5)+1.29,-19.32);
      traveler(p.x,B1,p.z,591+j,{rotY:p.rot-1.302,shirt:[0x543b32,0x445747,0x202327,0xf5ecdc,0x375669][j-1]});
    }
  });
  detailRooms[6].jobs.push(()=>{
    // Four safety decals follow the handrail of the up flight.
    const {s,side}=lowerCores[0];
    const at=(d,v)=>l7.at(s+d,side*v);
    const treads=coreFlights[2][0];
    for(let i=0;i<4;i++){
      const d=8.5+i*.25;
      const P=(u,v)=>{
        const q=at(d+u,treads+.705+v);
        return [q.x,B2-5*(d+u)/coreRun+1.065,q.z];
      };
      const p=at(d,treads);
      K.quad('station-safety-disc',[P(-.12,-.12),P(.12,-.12),P(.12,.12),P(-.12,.12)],[5*p.ux/coreRun,1,5*p.uz/coreRun],[[0,0],[1,0],[1,1],[0,1]]);
    }
    for(const [i,d] of [[0,8.8],[1,6.5],[2,4.2],[3,2],[4,7.8]]){
      const ascending=i!==4;
      const p=at(d,ascending?treads:coreFlights[1][0]);
      traveler(p.x,B2-5*d/coreRun+.001,p.z,30+i,{rotY:p.rot+(ascending?Math.PI:0),shirt:[0x303a44,0x8f9aa8,0x454950,0x9da5a4,0x303a44][i]});
    }
  });
  // Round 15 crowds follow the photographed paths. All figures/accessories
  // belong to lazy room groups, and positions are checked against the final
  // floor/obstacles before adding them. Shared circulation stays unobstructed.
  detailRooms[9].jobs.push(()=>{
    steelEscalator(-98.2,-66,-98.2,-48,B2,B1,1.35,true);
    steelEscalator(-100.5,-66,-100.5,-48,B2,B1,1.35);
    for(const [i,z] of [[0,-60.1],[1,-56.2],[2,-51.5]])traveler(-98.2,B2+5*(z+66)/18+.001,z,i+12,{rotY:Math.PI,shirt:i===0?0xa6a9aa:0x4a535c,pants:i===0?0xd5ccba:0x313a43});
    const positions=[[-92.5,-50],[-90.6,-48.7],[-88.2,-47],[-91.2,-52.8],[-89.2,-54],[-92,-57.6],[-90.6,-56.5],[-85.5,-55.5],[-93.5,-61],[-87.5,-69.45],[-92,-66.1],[-96,-65.2],[-85.7,-68.45],[-81.35,-69.6],[-85.4,-70.7],[-86.8,-69.7],[-83.1,-71],[-81.7,-68.6],[-86.4,-65.5],[-90.7,-67.9],[-97.5,-67.7]];
    positions.forEach(([x,z],i)=>{
      const id=i>=12?i+1:i; // deletion must not change the other walkers' clothes/headings
      if(i===9)traveler(x,B1,z,id,{rotY:Math.PI,shirt:0xc0392b});
      else if(x===-86.4&&z===-65.5)traveler(x,B1,z,13,{rotY:-Math.PI/2,shirt:0xb4a28b,pants:0x34353a});
      else traveler(x,B1,z,id,{luggage:i===1||i===6||i===11,rotY:x===-90.6&&z===-56.5?Math.PI:[0,Math.PI,Math.PI/2,-.4][id%4]});
    });
    // Small observed yellow gate-side notice, no guessed campaign brand.
    sign('교통카드를 미리 준비해 주세요',-86.5,B1+1.45,-61.65,2.7,.38,0,'#f5cf43','#303938');
  });
  detailRooms[4].jobs.push(()=>{
    // Walking and standing passengers on both belts, some carrying bags.
    for(let i=0;i<8;i++){
      const p=bypass39.at(15+i*1.7,i%3===0?-.2:2);
      traveler(p.x,B2+.025,p.z,i+80,{rotY:Math.PI,shirt:i===1?0x86a9ba:undefined});
    }
    const hallPeople=[[-69.2,-76.3],[-68.4,-76.6],[-66.7,-75.8],[-63.1,-76.8],[-61.3,-77],[-69.2,-80.8],[-70.3,-82],[-67.3,-79.6]];
    hallPeople.forEach(([x,z],i)=>traveler(x,B2,z,i+90,{shirt:i===0?0x3a4148:i===1?0x7fa0b4:undefined,rotY:i<2?Math.PI/2:.4}));
    // Short flight opens onto a bright flat landing; its original B4 link
    // remains open around the concealed staircase's lower end.
    steelEscalator(-63,-84.4,flight9End,-84.4,B2,B4,1.5,false,true);
    steelEscalator(-63,-82.2,flight9End,-82.2,B2,B4,1.5,false,true);
    for(const x of [flight9End+2,flight9End+6,flight9End+10,-28.5])
      box({x,y:B4+3.85,z:-83.3,w:2.4,h:.08,d:3.6,mat:paint(0xffffff)});
    for(const [i,z] of [[0,-84.5],[1,-82.4]])traveler(flight9End+2.5,B4,z,220+i,{rotY:Math.PI/2});

  });
  detailRooms[5].jobs.push(()=>{
    for(let s=98,i=0;s<concourse7.length-10;s+=3.1,i++){
      const p=concourse7.at(s,[-4.6,-1.7,2.1,6.5][i%4]);traveler(p.x,B2,p.z,i+110,{rotY:p.rot+(i%4===0?Math.PI:0)});
    }
    for(let i=0;i<14;i++){
      const p=concourse7.at(108+i*1.45,[-1.2,2.7,6.7][i%3]);traveler(p.x,B2,p.z,i+160,{rotY:p.rot+(i%3===0?Math.PI:0)});
    }
  });
  K.spawn({name:'3번 출구 · 파미에스테이션 방면',x:52.1,y:0,z:185.5,yaw:0});
  K.spawn({name:'4번 출구 · 엘리베이터',aliases:['7호선 4번 출구 엘리베이터'],place:'station',
    floor:'1F',arrivalFloor:'1F',mapDestination:true,x:-129,y:.06,z:246.1,yaw:111*Math.PI/180});
  const p1=b1.at(66,0);K.spawn({name:'B1 · 센트럴시티 연결 대합실',x:p1.x,y:B1,z:p1.z,yaw:1.95});
  K.spawn({name:'B1 · 고투몰 3호선 입구',x:-79.625,y:B1,z:-109.3,yaw:Math.PI});
  for(const [s,v,y,level,name] of [[99,-6.5,B3,'B3','3호선 승강장'],[44,0,B2,'B2','3호선 대합실']]){
    const p=l3.at(s,v);K.spawn({name:level+' · '+name,x:p.x,y,z:p.z,yaw:Math.atan2(-p.ux,-p.uz)});
  }
  const p2=concourse7.at(105,-4);K.spawn({name:'B2 · 7호선 대합실',x:p2.x,y:B2,z:p2.z,yaw:2.1});
  const p3=l7.at(116,9);K.spawn({name:'B3 · 7호선 곡선 승강장',x:p3.x,y:B3,z:p3.z,yaw:2.34});
  const p4=l9.at(116,-10.87);K.spawn({name:'B5 · 9호선 승강장',aliases:['B4 · 9호선 승강장'],x:p4.x,y:B5,z:p4.z,yaw:1.934});
  const p5=l9.at(128,10.98);K.spawn({name:'B5 · 9호선 신반포 방면',x:p5.x,y:B5,z:p5.z,yaw:-1.215});
  const p90=l9.at(62,1.2);K.spawn({name:'B4 · 9호선 중앙 대합실',x:p90.x,y:B4,z:p90.z,yaw:1.934});
  const p9=l9.at(22,3);K.spawn({name:'B4 · 9호선 환승 분기홀',x:p9.x,y:B4,z:p9.z,yaw:1.934});
  K.spawn({name:'B2 · 대리석 출구 안내와 계단',x:-80.1,y:B2,z:-84.5,yaw:0});
  // st-21: frame _110 belongs to the terminal connection, not the c3 hall.
  // J2's shell/floor are gyeongbu-owned. Only add reversible display detail
  // once that floor exists; never invent a disconnected station-only hall.
  K.detail({floor:'B1',name:'경부선·영동선 연결 안내',rect:[116,-153,124,-140],y0:B1,y1:B1+3.6},()=>{
    if(Math.abs(K.phys.support(120,-147,B1+.3).y-B1)>.1)return;
    furnishing=true;
    try {
      box({x:120,z:-147,y:B1+2.55,w:4.5,h:.7,d:.09,mat:paint(0x3b3f44)});
      K.sign('1  경부선·영동선',{x:120.35,z:-147.06,y:B1+2.94,w:3.45,h:.39,rotY:Math.PI,bg:null,fg:'#ffffff',offset:.02});
      K.sign('고속버스터미널',{x:120.35,z:-147.06,y:B1+2.66,w:2.8,h:.12,rotY:Math.PI,bg:null,fg:'#ffffff',offset:.02});
      // White bus roundel at the viewer's right. No unverified service logo.
      K.texture('station-terminal-bus',128,128,(g,w,h)=>{
        g.fillStyle='#3b3f44';g.fillRect(0,0,w,h);g.fillStyle='#ffffff';g.beginPath();g.arc(64,64,58,0,Math.PI*2);g.fill();
        g.fillStyle='#3b3f44';g.fillRect(36,27,56,69);g.fillRect(40,94,12,11);g.fillRect(76,94,12,11);
        g.fillStyle='#ffffff';g.fillRect(43,35,42,30);for(const x of [47,80]){g.beginPath();g.arc(x,82,5,0,Math.PI*2);g.fill();}
      },[.48,.48]);
      K.quad({tex:'station-terminal-bus',color:0xffffff},[[118.65,B1+2.66,-147.065],[118.17,B1+2.66,-147.065],[118.17,B1+3.14,-147.065],[118.65,B1+3.14,-147.065]],[0,0,-1],[[0,0],[1,0],[1,1],[0,1]]);
      for(const x of [118.3,121.7])box({x,z:-147,y:B1+3.25,w:.025,h:.3,d:.025,mat:'metal'});
      for(const side of [-1,1])for(const z of [-144.7,-141.2]){
        const x=120+side*3.87;
        box({x,z,y:B1+.15,w:.035,h:2.15,d:3.1,mat:0x384443});
        for(const zz of [z-1.52,z,z+1.52])box({x:x-side*.03,z:zz,y:B1+.1,w:.045,h:2.3,d:.035,mat:0xbcc5c3});
        for(const yy of [.1,.8,2.35])box({x:x-side*.05,z,y:B1+yy,w:.04,h:.045,d:3.1,mat:yy===2.35?paint(0xf8efdb):0xd7d8d1});
        for(let i=0;i<6;i++)box({x:x-side*.06,z:z-1.2+i*.45,y:B1+.82,w:.05,h:.28+(i%3)*.1,d:.24,mat:[0xaeb1a0,0xe4d6c3,0x7e7164][i%3]});
        box({x:x-side*.09,z,y:B1+.15,w:.025,h:2.15,d:3.1,mat:'glass'});
      }
      for(const [i,x,z] of [[0,121.6,-149],[1,118.5,-148.2],[2,120,-147.8],[3,122,-146.3],[4,117.4,-145.5],[5,119.3,-145.4],[6,121,-144.7],[7,122.5,-143.7],[8,118.1,-143.5],[9,120.1,-142.7],[10,121.8,-142.1],[11,117.6,-142]])
        traveler(x,B1,z,260+i,{rotY:i%3?0:Math.PI,backpack:i%4===0,shirt:i===0?0x252d33:undefined});
    } finally { furnishing=false; }
  });
  for(const {jobs,...room} of detailRooms)K.detail(room,()=>{
    furnishing=true;
    try { for(const job of jobs)job(); } finally { furnishing=false; }
  });
}
