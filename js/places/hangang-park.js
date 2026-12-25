import { relief } from '../banpo_relief.js';
import { waterHeight } from '../banpo_dem.js';
import { PATHS, ISLETS, PIERS, LAWNS, SEORAE_PATHS } from './hangang-kit.js';
import { buildPlaza } from './hangang-plaza.js';
import { buildGreen } from './hangang-green.js';
export function buildPark(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  // Clip the grass at the open tunnel ramps too: groundHole affects physics and
  // the city ground, but cannot cut these module-owned decorative polygons.
  const cutA=[-213.15,-657.14],cutB=[-297.9343132274,-791.0994577995];
  const cutL=Math.hypot(cutB[0]-cutA[0],cutB[1]-cutA[1]),cutX=(cutB[0]-cutA[0])/cutL,cutZ=(cutB[1]-cutA[1])/cutL;
  const cutDistances=[p=>(p[0]-cutA[0])*cutX+(p[1]-cutA[1])*cutZ+2,p=>cutL+2-(p[0]-cutA[0])*cutX-(p[1]-cutA[1])*cutZ,p=>-(p[0]-cutA[0])*cutZ+(p[1]-cutA[1])*cutX+3.3,p=>3.3+(p[0]-cutA[0])*cutZ-(p[1]-cutA[1])*cutX];
  const facilityPolys=[320797969,560449164,1067146733].map(id=>building(id).poly);
  // Ground relief changes at the embankment. Long triangles would interpolate
  // across the planted islands and visibly cut through the adjacent paving.
  function drapedFinish(material,outline,height,holes=[],maxEdge=10) {
    const ring=p=>p.map(q=>new THREE.Vector2(...q));
    const rings=[outline,...holes],points=rings.flat();
    const triangles=THREE.ShapeUtils.triangulateShape(ring(outline),holes.map(ring)).map(face=>face.map(i=>points[i]));
    while(triangles.length) {
      const tri=triangles.pop();
      let edge=-1, length=maxEdge;
      for(let i=0;i<3;i++){
        const a=tri[i],b=tri[(i+1)%3],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(d>length){edge=i;length=d;}
      }
      if(edge<0){K.hpoly(material,tri,height);continue;}
      const a=tri[edge],b=tri[(edge+1)%3],c=tri[(edge+2)%3],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      triangles.push([a,mid,c],[mid,b,c]);
    }
  }
  function grassAroundTunnel(mat,poly,y,holes=[]) {
    const bounds=K.polyBBox(poly),cuts=[cutDistances];
    for(const p of facilityPolys) {
      const b=K.polyBBox(p);if(b[2]<bounds[0]||b[0]>bounds[2]||b[3]<bounds[1]||b[1]>bounds[3])continue;
      const normals=K.orient(p);cuts.push(p.map((a,i)=>q=>-((q[0]-a[0])*normals[i][0]+(q[1]-a[1])*normals[i][1])));
    }
    if(cuts.length===1&&(bounds[2]<-300||bounds[3]<-780)){drapedFinish(mat,poly,y,holes,24);return;}
    const verts=poly.map(p=>new THREE.Vector2(...p));
    const points=[poly,...holes].flat();
    let pieces=THREE.ShapeUtils.triangulateShape(verts,holes.map(r=>r.map(q=>new THREE.Vector2(...q)))).map(face=>face.map(i=>points[i]));
    for(const distances of cuts) {
      const next=[];
      for(let remainder of pieces)for(const distance of distances) {
        const inn=[],out=[];
        for(let i=0;i<remainder.length;i++) {
          const a=remainder[i],b=remainder[(i+1)%remainder.length],da=distance(a),db=distance(b);
          (da>=0?inn:out).push(a);
          if((da>=0)!==(db>=0)){const t=da/(da-db),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];inn.push(p);out.push(p);}
        }
        if(out.length>=3)next.push(out);
        remainder=inn;if(remainder.length<3)break;
      }
      pieces=next;
    }
    for(const p of pieces)drapedFinish(mat,p,y,[],24);
  }

  // Park ground and the finer OSM lawns, with the river intentionally owned by city.js.
  // The administrative polygon includes the carriageway verge. The public park
  // finish follows the outer shoulder visible in the November Naver aerial.
  const adminPark=area(418249072).poly;
  const publicSouth=[[-911.97,-411.33],[-874.07,-435.79],[-836.17,-454.6],[-803.01,-473.42],[-760.37,-501.64],[-711.1,-531.74],[-667.52,-559.03],[-622.99,-587.25],[-597.41,-607.95],[-570.88,-629.58],[-539.61,-644.64],[-510.24,-651.22],[-478.03,-670.04],[-436.34,-699.2],[-390.86,-732.13],[-352.96,-754.7],[-315.06,-779.16],[-286.64,-800.8],[-242.11,-830.9]];
  const wetMargin=[[-888.28,-610.77],[-859.85,-636.17],[-821.96,-662.51],[-803.01,-687.91],[-779.32,-711.43],[-749.95,-746.24],[-723.42,-774.46],[-695.0,-794.21],[-671.31,-809.27],[-633.41,-829.02],[-603.09,-842.19],[-570.88,-853.48],[-530.14,-865.71],[-492.24,-877.0],[-457.18,-889.23],[-418.34,-900.52],[-390.86,-907.1],[-360.54,-923.09]];
  const park=[...adminPark.slice(0,9),...publicSouth,...adminPark.slice(12,25),...wetMargin.slice().reverse(),...adminPark.slice(39)];
  const bankSection=adminPark.slice(25,39).reverse();
  const stoneBank=[...bankSection,...wetMargin.slice().reverse()];
  const plaza=[[-824.8,-660.63],[-690.26,-796.1],[-630.57,-828.08],[-518.77,-867.59],[-527.29,-845.95],[-542.45,-819.61],[-534.87,-803.62],[-500.76,-791.39],[-469.5,-778.22],[-460.02,-765.05],[-471.39,-742.47],[-496.03,-711.43],[-523.5,-683.21],[-552.88,-661.57],[-576.56,-654.04],[-589.83,-629.58],[-615.41,-621.12],[-652.36,-611.71],[-693.1,-607.95],[-742.37,-607.95],[-768.9,-612.65],[-794.48,-621.12],[-814.38,-630.52]];
  const gardens=[[[-762.27,-627.7],[-752.79,-649.34],[-737.63,-671.92],[-720.58,-690.73],[-697.84,-706.73],[-713.94,-686.97],[-723.42,-661.57],[-723.42,-638.05],[-717.73,-616.41],[-738.58,-615.47]],[[-713.94,-645.58],[-706.36,-670.98],[-693.1,-687.91],[-672.26,-700.14],[-683.63,-685.09],[-688.36,-666.27],[-687.42,-648.4],[-678.89,-631.47],[-666.57,-621.12],[-690.26,-619.24],[-708.26,-624.88]],[[-676.99,-665.33],[-670.36,-684.15],[-657.1,-696.38],[-642.88,-699.2],[-640.99,-677.56],[-631.52,-654.04],[-611.62,-636.17],[-630.57,-634.29],[-651.41,-636.17],[-667.52,-650.28]],[[-578.46,-788.57],[-552.88,-777.28],[-536.77,-761.29],[-532.98,-743.41],[-536.77,-724.6],[-546.24,-713.31],[-557.61,-704.84],[-550.98,-723.66],[-553.82,-740.59],[-569.93,-762.23]],[[-562.35,-793.27],[-531.08,-785.75],[-502.66,-773.52],[-486.55,-759.41],[-488.45,-744.36],[-496.97,-727.42],[-521.61,-701.08],[-514.98,-721.78],[-514.03,-741.53],[-520.66,-761.29],[-538.66,-778.22]],[[-532.98,-794.21],[-496.03,-785.75],[-471.39,-774.46],[-466.66,-762.23],[-470.45,-750.0],[-481.82,-738.71],[-478.03,-754.7],[-484.66,-769.76],[-503.61,-781.04]]];
  const riverStage=[[-821.96,-663.45],[-803.01,-685.09],[-779.32,-713.31],[-752.79,-741.53],[-725.31,-770.7],[-696.89,-794.21],[-684.57,-802.68],[-670.36,-810.21],[-649.52,-820.55],[-623.94,-829.96],[-598.35,-842.19],[-569.93,-852.54],[-546.24,-860.07],[-516.87,-867.59],[-527.29,-855.36],[-543.4,-842.19],[-559.51,-830.9],[-575.61,-822.44],[-597.41,-814.91],[-621.09,-811.15],[-642.88,-805.5],[-660.89,-797.98],[-671.31,-790.45],[-685.52,-777.28],[-694.05,-762.23],[-700.68,-741.53],[-713.94,-722.72],[-733.84,-713.31],[-749.95,-702.02],[-759.42,-687.91],[-764.16,-672.86],[-772.69,-660.63],[-785.0,-652.16],[-803.95,-643.7],[-817.22,-645.58]];
  const onPublicPaving=(x,z)=>K.pointInPoly(x,z,plaza)||K.pointInPoly(x,z,stoneBank);
  K.zone({name:'반포한강공원',floor:'수변',sub:'세빛섬 · 달빛광장 · 한강남자전거길',poly:park,y0:-2,y1:8});
  Object.assign(H,{drapedFinish,grassAroundTunnel,onPublicPaving,adminPark});
  const parkPaths=[];
  // Reserve the bridge approaches before planting. The park uses a flat datum,
  // so this bank profile and the two side approaches are modeling estimates.
  const accessA=[-614,-710],accessB=[-694.02,-920.79],bankDeckY=.1;
  const accessL=Math.hypot(accessB[0]-accessA[0],accessB[1]-accessA[1]);
  const accessU=[(accessB[0]-accessA[0])/accessL,(accessB[1]-accessA[1])/accessL],accessN=[-accessU[1],accessU[0]];
  const accessPoint=(s,off=0)=>[accessA[0]+accessU[0]*s+accessN[0]*off,accessA[1]+accessU[1]*s+accessN[1]*off];
  // At the fork each one-way lane starts from its own half of the 4.2 m path (1 m to its side of the fork node,
  // so the two inner edges part exactly at the node) and begins .6 m early, tucked under the end of that path.
  const forkN=[.6209,.7839]; // unit normal of the last segment of 815547954, pointing to the 919400909 side
  const lanePts=r=>{
    if(r.id!==919400909&&r.id!==919400910)return r.pts;
    const p=r.pts.slice(),s=r.id===919400909?1:-1,i=s>0?0:p.length-1,n=p[s>0?1:p.length-2];
    const q=[p[i][0]+s*forkN[0],p[i][1]+s*forkN[1]],L=Math.hypot(q[0]-n[0],q[1]-n[1]);
    p[i]=[q[0]+(q[0]-n[0])/L*.6,q[1]+(q[1]-n[1])/L*.6];return p;
  };
  // 697678481/480 leave 919400911 and 697678486/487/488 cross between the two red lanes: red like the lanes they join.
  const RED_LANES=[919400911,359930728,697678484,697678481,697678480,697678486,697678487,697678488];
  for(const id of PATHS) {
    const r=K.osm.roads.find(r=>r.id===id);if(!r)continue;
    const P=lanePts(r);let markRun=30;
    for(let i=1;i<P.length;i++) {
      let a=P[i-1],b=P[i];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      if(!K.pointInPoly(...m,park))continue; // island connections use their exact pier polygons below
      // The two one-way lanes are 2 m each, like their continuation in jamwon_hangang; the shared path is 4 m.
      const oneWay=id===919400909||id===919400910;
      // West of the fork at (-617.5,-620.6) 한강남자전거길 is two one-way lanes; this one and its links match its red twin.
      const redLane=RED_LANES.includes(id);
      const cycle=r.hw==='cycleway',w=cycle?(oneWay?2:redLane?Math.max(2,r.width||2):4.2):Math.max(3.2,r.width||3.2);
      // The paving crossing in front of 반포나들목 lies over the lane ends of both parks (dashes are at .077).
      if(id===802402467){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/L*1.3,(b[1]-a[1])/L*1.3];a=[a[0]-e[0],a[1]-e[1]];b=[b[0]+e[0],b[1]+e[1]];}
      // These short cross links join the two grey one-way lanes drawn by jamwon_hangang.
      const link=[697678235,697678237,697678238,697678239,697678240].includes(id);
      strip(a,b,link?2.5:w,link?.067:cycle?.071:id===697678251?.062:id===802402467?.083:.065,link?0x777c78:cycle?(redLane?'hg_cycle':{tex:'asphalt',color:0xaaa39d}):'sidewalk');parkPaths.push([a,b,w]);
      if(cycle&&!link) {
        // white edge lines, and a bicycle mark about every 45 m of each way
        const EL=Math.hypot(b[0]-a[0],b[1]-a[1]),en=[-(b[1]-a[1])/EL,(b[0]-a[0])/EL],eu=[(b[0]-a[0])/EL,(b[1]-a[1])/EL];
        for(const s of[-1,1]){const o=s*(w/2-.14);F.ribbon(0xeeeee6,[a[0]+en[0]*o,a[1]+en[1]*o],[b[0]+en[0]*o,b[1]+en[1]*o],.08,.0775);}
        markRun+=EL;
        if(markRun>45&&EL>7){markRun=0;const o=oneWay||redLane?0:w/4,c=[(a[0]+b[0])/2+en[0]*o,(a[1]+b[1])/2+en[1]*o],q=(u,v)=>[c[0]+eu[0]*u+en[0]*v,.079,c[1]+eu[1]*u+en[1]*v];
          K.quad('hg_bike_mark',[q(-.9,-.5),q(-.9,.5),q(.9,.5),q(.9,-.5)],[0,1,0],[[0,0],[1,0],[1,1],[0,1]]);}
      }
      if(cycle&&!link&&!redLane) {
        const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
        // The two one-way lanes leave the same node of 815547954 and overlap there: no dash on either yet.
        const lane=id===919400909||id===919400910,nearFork=s=>Math.hypot(a[0]+(b[0]-a[0])*(s+1)/L+456.19,a[1]+(b[1]-a[1])*(s+1)/L+729.8)<5;
        for(let s=0;s<L-2;s+=6)if(!(lane&&nearFork(s)))strip([a[0]+(b[0]-a[0])*s/L,a[1]+(b[1]-a[1])*s/L],[a[0]+(b[0]-a[0])*(s+2)/L,a[1]+(b[1]-a[1])*(s+2)/L],.1,.077,0xf5e5aa);
      }
    }
  }
  // 한강남자전거길 east of the fork (two grey one-way lanes drawn by jamwon_hangang) runs through this park
  // without a lamp: black at night. A lamp every 35 m on the outer side of the eastbound lane.
  {
    const r=K.osm.roads.find(r=>r.id===919393789),twin=K.osm.roads.find(r=>r.id===919393790);
    let run=17;
    for(let i=1;r&&twin&&i<r.pts.length;i++) {
      const a=r.pts[i-1],b=r.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(;run<L;run+=35) {
        const t=run/L,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        if(!inside([x,z],park,4))continue;
        let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
        const toTwin=(px,pz)=>Math.min(...twin.pts.slice(1).map((p,j)=>distSeg(px,pz,twin.pts[j],p)));
        if(toTwin(x+nx*3,z+nz*3)<toTwin(x-nx*3,z-nz*3)){nx=-nx;nz=-nz;} // n now points away from the twin lane
        const lx=x+nx*2.2,lz=z+nz*2.2;
        if(!parkPaths.some(([p,q,w])=>distSeg(lx,lz,p,q)<w/2+.8))lamp(lx,lz);
      }
      run-=L;
    }
  }
  // Each segment above is its own rectangle, so every bend leaves an open wedge on its outer side.
  // Fill it, also where another mapped way of the same kind carries on from an end node.
  {
    const links=[697678235,697678237,697678238,697678239,697678240];
    const ways=PATHS.filter(id=>!links.includes(id)).map(id=>K.osm.roads.find(r=>r.id===id)).filter(Boolean);
    const look=r=>{const cycle=r.hw==='cycleway',red=RED_LANES.includes(r.id);return{cycle,w:cycle?(r.id===919400909||r.id===919400910?2:red?Math.max(2,r.width||2):4.2):Math.max(3.2,r.width||3.2),y:cycle?.071:r.id===697678251?.062:.065,mat:cycle?(red?'hg_cycle':{tex:'asphalt',color:0xaaa39d}):'sidewalk'};};
    const drawn=(a,b)=>K.pointInPoly((a[0]+b[0])/2,(a[1]+b[1])/2,park);
    const sameNode=(p,q)=>Math.abs(p[0]-q[0])<.01&&Math.abs(p[1]-q[1])<.01;
    function bendWedge(a,b,c,w,y,mat) {
      const l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);
      if(!l1||!l2||!drawn(a,b)||!drawn(b,c))return;
      const d1=[(b[0]-a[0])/l1,(b[1]-a[1])/l1],d2=[(c[0]-b[0])/l2,(c[1]-b[1])/l2],turn=d1[0]*d2[1]-d1[1]*d2[0];
      if(Math.abs(turn)<.005||d1[0]*d2[0]+d1[1]*d2[1]<.2)return;
      const h=-Math.sign(turn)*w/2;
      K.hpoly(mat,[b,[b[0]-d1[1]*h,b[1]+d1[0]*h],[b[0]-d2[1]*h,b[1]+d2[0]*h]],y);
    }
    for(const r of ways) {
      const k=look(r),P=lanePts(r);
      for(let i=1;i+1<P.length;i++)bendWedge(P[i-1],P[i],P[i+1],k.w,k.y,k.mat);
      // Fork: taper the 4.2 m path end into the outer edge of each 2 m lane.
      if(P!==r.pts) {
        const s=r.id===919400909?1:-1,S=P[s>0?0:P.length-1],N=P[s>0?1:P.length-2],L=Math.hypot(N[0]-S[0],N[1]-S[1]);
        const d=[(N[0]-S[0])/L,(N[1]-S[1])/L],o=[-d[1]*s,d[0]*s];
        K.hpoly(k.mat,[[-456.19+s*2.1*forkN[0],-729.8+s*2.1*forkN[1]],[S[0]+o[0],S[1]+o[1]],[S[0]+d[0]*3.6+o[0],S[1]+d[1]*3.6+o[1]]],k.y);
      }
      for(const [b,a] of [[r.pts[0],r.pts[1]],[r.pts.at(-1),r.pts.at(-2)]])for(const o of ways) {
        if(o.id<=r.id||(o.hw==='cycleway')!==k.cycle)continue;
        const w=Math.min(k.w,look(o).w);
        if(sameNode(o.pts[0],b))bendWedge(a,b,o.pts[1],w,k.y,k.mat);
        if(sameNode(o.pts.at(-1),b))bendWedge(a,b,o.pts.at(-2),w,k.y,k.mat);
      }
    }
  }
  // The edited short does not establish the exact stair-to-river alignment.
  // Keep the shared west-tunnel landing and tie it into the mapped park paths,
  // via the existing service-access apron, rather than moving an island inland.
  const westArrival=[[-592,-625],[-605.62,-619.73],[-613.23,-614.19],[-617.45,-620.59]];
  for(let i=1;i<westArrival.length;i++){
    strip(westArrival[i-1],westArrival[i],3.2,.065,'sidewalk');
    parkPaths.push([westArrival[i-1],westArrival[i],3.2]);
  }
  H.signPost(['세빛섬 · 반포한강공원','강변 산책로 ←'],-611,2,-623,4.8,.9,.9);
  H.signPost(['원베일리 공공보행통로','고투몰 G2 방면 →'],-620,2,-623,4.8,.9,.9);
  Object.assign(H,{park,plaza,gardens,riverStage,stoneBank,bankSection,wetMargin,parkPaths,accessA,accessB,bankDeckY,accessL,accessU,accessN,accessPoint,facilityPolys});
  buildPlaza(K,H);
  buildGreen(K,H);
}

export function buildBankViewers(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  // MQ_2320: stepped stone bank, seated visitors and moored boats beside Gavit.
  // Preserve the river/ground datum and the mapped lower-deck approaches.
  K.slab([[-689,-811],[-666,-822],[-655,-800],[-678,-790]],.075,{mat:{tex:'concrete',color:0xc3c1b7},thick:.2,ceil:false});
  K.detail({name:'남단 분수 관람 수변',floor:'수변',y0:-1.4,y1:5,rect:[-880,-842,-650,-788]},K=>{
    for(let i=0;i<8;i++){const x=-680+(i%4)*2.2,z=-811+Math.floor(i/4)*2.1;visitor(x,.075,z,i,.3,i%3!==0);}
    for(let j=0;j<3;j++){
      const x=-830-j*17,z=-802-j*4.8,rot=-.37;
      box(x,-1.15,z,5.5,.7,2.6,0xe1e0d3,false,rot);box(x,-.45,z,3.2,1.3,2,0x666b66,false,rot);
      box(x,.85,z,3.4,.1,2.15,0xd2cbb8,false,rot);
      for(let k=0;k<4;k++)box(x-1.3+k*.85,-.13,z+1.03,.54,.6,.03,{tex:'emit',color:0xffcd75},false,rot);
    }
  });
}
