import {boxSilhouette} from '../interior-architecture/box-silhouette.js';
import {placeSingleDetail} from '../interior-architecture/single-detail.js';
import {arc,bookEdge,bookFloor,bookOrigin,bookAngle,bookPoint,bookRear,cafeFloor,cafeFront,cafePoint,centre,court,plan,rotation,shoeFront,shoeRear,shoeThreshold,westApron,westSides} from './layout.js';

import {bookReadingBay} from '../ypbooks-rotary/reading.js';
import {bookBestseller} from '../ypbooks-rotary/bestseller.js';
import {camelWorkbar} from './camel-workbar.js';
import {sportsShoeEntry} from '../sports-shoe-rotary/model.js';

export function publicRotary(K,y){
  const top=y+4.45;
  const stone='megabox_plaza_stone', ceiling='ssg_ceil';
  for(const [poly,mat] of [[court,stone],[westApron,stone],[bookFloor,0x9b8f7b],[cafeFloor,0x353434],[shoeThreshold,0xb3afa8]]){
    K.hpoly(mat,poly,y+.008,true);
    K.phys.addSurface(poly,y);
    K.hpoly(ceiling,poly,top+.005,false);
    K.phys.addCeiling(poly,top+.005,{});
    K.occludingSlab({poly,y:top+.005,eyeMin:y+.08,eyeMax:top-.08,eyeMargin:28,wholePlaceOnly:true});
    K.occludingSlab({poly,y:y+.008,eyeMin:y+.08,eyeMax:top-.08,eyeMargin:28,wholePlaceOnly:true});
  }
  K.zone({name:'메가박스 앞 원형 광장',sub:'카멜커피 · 영풍문고 앞',floor:'B1',poly:court,y0:y-.25,y1:top,priority:7});
  // The concave arcade's automatic map point lies by the far outlet.
  // Arrive within the arcade looking towards the already modelled rotary shops.
  const [arrivalX,arrivalZ]=plan(570,1028);
  const mapArrival={x:arrivalX,z:arrivalZ,y,yaw:Math.atan2(arrivalX-cafeFront[0],arrivalZ-cafeFront[1])};
  K.zone({mapArrival,name:'원형 광장 옆 통로',sub:'신세계백화점 강남점 · 행사장 앞',floor:'B1',poly:westApron,y0:y-.25,y1:top,priority:4});
  K.zone({name:'카멜커피',sub:'신세계백화점 강남점',floor:'B1',poly:cafeFloor,y0:y-.25,y1:top,priority:8});
  const wall=(a,b,lo,hi,mat,solid=true)=>K.wall(...a,...b,y+lo,y+hi,{mat,thick:.1,solid});
  function edge(points,mat){
    for(let i=1;i<points.length;i++)wall(points[i-1],points[i],0,4.45,mat);
  }
  // The cinema wall and the bookstore front enclose the public side. Openings
  // on the customer guide remain open to the existing diagonal and the west.
  edge([[696,971],...arc(-32,13,8),[710,1028]].map(p=>plan(...p)),0xcac1b2);
  // Close the visible end of the B1 showroom with a recessed public bay.
  // The 2024 branch photograph shows gray masonry and bands of warm ceiling light.
  K.zone({name:'스포츠 슈 전문관',sub:'신세계 강남점 · 원형 광장 옆',floor:'B1',poly:shoeThreshold,y0:y-.25,y1:top,priority:6});
  edge([shoeFront[0],...shoeRear,shoeFront.at(-1)],0xa39d94);
  sportsShoeEntry(K,y);
  const bookArc=arc(61,130,11).map(p=>plan(...p));
  edge([plan(686,1063),...bookArc.slice(0,3)],0xc0b4a4);
  edge(bookArc.slice(7,11),0xc0b4a4);
  edge([bookEdge[0],...bookRear,bookEdge.at(-1)],0x9f8f74);
  const mid=bookOrigin,point=bookPoint;
  bookReadingBay(K,y);
  bookBestseller(K,y);
  // Match the square fixture corners. Capsule-shaped hulls on the two
  // display ends projected into the passage between the shelves.
  for(const [l,r,front,back,h] of [[-.69,.69,.36,.99,.8],[-2.47,-1.71,.30,1.01,1.28]]){
    const footprint=[[l,front],[r,front],[r,back],[l,back]].map(p=>point(...p));
    K.phys.addPolyWalls(footprint,y,y+h,.012);
  }
  const [bookX,bookZ]=point(-1.06,-.50);
  K.zone({name:'영풍문고 강남신세계점',sub:'원형 광장 쪽 매장 입구',mapArrival:{x:bookX,z:bookZ,y,yaw:bookAngle},floor:'B1',poly:bookFloor,y0:y-.25,y1:top,priority:8});
  const bookMaterial=new K.THREE.MeshLambertMaterial({vertexColors:true,side:K.THREE.DoubleSide});
  bookMaterial.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       totalEmissiveRadiance += smoothstep(.81,.95,vColor.g)*vColor.rgb*.46;`);
  };
  const bookFallback=boxSilhouette(K.THREE,[[0,3.04,0,5.10,1.40,.15,0x969997],
    [0,3.24,.18,3.70,.26,.09,0x282a2b],[0,0,-.67,1.36,.52,.59,0x98764e]]);
  placeSingleDetail(K,{name:'영풍문고 강남신세계점 · 원형 광장 입구',file:'../ypbooks-rotary/front.glb',
    at:[mid[0],y,mid[1]],angle:bookAngle,fallback:bookFallback,fallbackMaterial:bookMaterial,material:bookMaterial,
    range:18,exitRange:22,floorTolerance:3.5,eyeHeight:1.7,
    viewBounds:[new K.THREE.Box3(new K.THREE.Vector3(-2.57,0,-1.66),new K.THREE.Vector3(2.57,4.45,.34))]});

  edge([...arc(223,227,2),[623,950],[634,946],[646,944],[659,945],[669,948],[678,950]].map(p=>plan(...p)),0xcac4b7);
  for(const side of westSides)edge(side,0xd8d0c1);
  // Shinsegae B1 customer plan (12/10): just west of the rotary, the
  // larger locker alcove is on the north side of the subway approach.
  // A photographed glazed threshold is on the left of the open, curved
  // smaller-locker branch. Leave the glazed walking leaf open: do not put
  // a barrier across the parallel branch or infer a station connection
  // beyond the mapped end. See README: the G5 B1 seam is not modelled.
  const frameRun=(a,b,bottom,head)=>{
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
    const pt=s=>[a[0]+dx*s,a[1]+dz*s],rotY=Math.atan2(-dz,dx);
    const frame=0x263036, glass={tex:'glass',color:0xc9d5d7};
    function trim(s,h,w,d=.082){
      const [x,z]=pt(s);K.box({x,z,y:y+h[0],w,h:h[1]-h[0],d,rotY,mat:frame,solid:false});
    }
    for(const [u,v] of [[0,.27],[.73,1]]){
      wall(pt(len*u),pt(len*v),bottom+.08,head-.11,glass,true);
      trim(len*(u+v)*.5,[bottom+.42,bottom+.46],len*(v-u));
      for(const t of [u,(u+v)*.5,v])trim(t*len,[bottom,head],.055,.10);
    }
    trim(len*.5,[head-.1,head+.27],len,.17);
    const [x,z]=pt(len*.55);
    K.sign('대형 캐리어 보관함',{x,z,y:y+head+.05,w:Math.min(len-.3,2.95),h:.19,
      bg:'#222b32',fg:'#fff6e5',pxPerM:160,rotY,twoSided:true,offset:.092});
  };
  frameRun(plan(577,998.5),plan(577,1056.2),0,3.12);
  // Keep the final wall as the play-space boundary. The public plan proves the
  // opening toward G5 but does not include the independent arcade-side geometry.
  // No invisible collision edge and no route exposing an unsupported floor.
  wall(westSides[0].at(-1),westSides[1][0],0,4.45,0xd8d0c1);
  const lockStart=plan(475,998.8),lockEnd=plan(551,998.8);
  const w=Math.hypot(lockEnd[0]-lockStart[0],lockEnd[1]-lockStart[1]);
  const ux=(lockEnd[0]-lockStart[0])/w,uz=(lockEnd[1]-lockStart[1])/w,nx=-uz,nz=ux;
  // Select the cabinet's front normal using the mapped public corridor.
  const toward=plan(505,1018),face=Math.sign((toward[0]-lockStart[0])*nx+(toward[1]-lockStart[1])*nz);
  const cab=(s,t,h,width,depth,hei,mat,solid=false)=>{
    const x=lockStart[0]+ux*s+nx*t*face,z=lockStart[1]+uz*s+nz*t*face;
    return K.box({x,z,y:y+h,w:width,d:depth,h:hei,rotY:Math.atan2(-uz,ux),mat,solid});
  };
  const run=7*.77;
  cab(run*.5,.37,.08,run,.74,2.01,0x2c3134,true);
  for(let column=0;column<7;column++)for(let row=0;row<2;row++){
    const s=(column+.5)*.77,h=.13+row*.94;
    cab(s,.754,h,.738,.034,.912,(column+row)%3===0?0x646963:0x515754);
    cab(s+.196,.781,h+.455,.06,.028,.088,0x242a2c);
    cab(s+.227,.793,h+.600,.094,.020,.085,0xb5b5a9);
  }
  cab(run+.35,.33,.10,.66,.66,2.02,0x33383a,true);
  cab(run+.35,.683,1.24,.40,.035,.44,{tex:'emit',color:0x92a7b9});
  const [loX,loZ]=plan(501,1003);
  K.sign('무인 물품보관함',{x:loX,z:loZ,y:y+2.34,w:3.7,h:.29,rotY:Math.atan2(nx*face,nz*face),
    bg:'#353a3c',fg:'#fff6e3',sub:'대형 캐리어 전용',pxPerM:135});
  for(const side of [-1,1])wall(cafePoint(3.12*side,-.08),cafePoint(3.12*side,-2.23),0,4.45,0xbcb1a0);
  wall(cafePoint(-3.16,-2.23),cafePoint(3.16,-2.23),0,4.45,0xb49b7b);
  // Low counters and seats are contained on the cafe side of the court.
  K.phys.addWall(...cafePoint(-.39,-1.01),...cafePoint(2.53,-1.01),y,y+1.05,.73);
  K.phys.addWall(...cafePoint(-2.77,-1.34),...cafePoint(-.67,-1.34),y,y+.86,.72);
  for(const x of [-2.46,-1.02])K.phys.addWall(...cafePoint(x-.09,-.69),...cafePoint(x+.09,-.69),y,y+.48,.32);
  camelWorkbar(K,y);
  const border=arc(-30,110,24).map(p=>plan(...p));
  const inset=(p,amount)=>{
    const dx=centre[0]-p[0],dz=centre[1]-p[1],len=Math.hypot(dx,dz);
    return [p[0]+amount*dx/len,p[1]+amount*dz/len];
  };
  for(let i=1;i<border.length;i++){
    const a=border[i-1],b=border[i];
    K.hpoly(0x9a8d7c,[inset(a,.12),inset(b,.12),inset(b,.47),inset(a,.47)],y+.013,true);
    // Two narrow luminous lines follow the curved public soffit beside the shop.
    wall(inset(a,.48),inset(b,.48),4.03,4.41,0xc5c1b7,false);
    for(const h of [4.06,4.31])
      wall(inset(a,.545),inset(b,.545),h,h+.035,{tex:'emit',color:0xffedce},false);
  }
  const T=K.THREE,mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // Spot lighting on the photographed plywood lining, reusing the single draw.
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       float wood = smoothstep(.12,.26,vColor.r-vColor.b);
       totalEmissiveRadiance += wood*vColor.rgb*vec3(.57,.48,.34);
       float letter = smoothstep(.85,.97,vColor.r)*smoothstep(.79,.91,vColor.g);
       totalEmissiveRadiance += letter*vec3(.45,.36,.23);`);
  };
  const fallback=boxSilhouette(T,[[0,0,-2.11,6.28,3.0,.10,0xc49761],
    [0,2.92,-.08,6.26,1.48,.15,0xc0bdb2],[1.03,0,-1.01,2.95,1.04,.76,0x353331]]);
  placeSingleDetail(K,{name:'원형 광장 · 카멜커피 입면',file:'../cinema-rotary/front.glb',at:[cafeFront[0],y,cafeFront[1]],
    angle:rotation,fallback,fallbackMaterial:mat,material:mat,range:22,exitRange:26,floorTolerance:4,
    eyeHeight:1.9,viewBounds:[new T.Box3(new T.Vector3(-3.2,0,-2.3),new T.Vector3(3.2,4.45,.3))]});
  K.spawn({name:'B1 메가박스 원형 광장',x:centre[0],z:centre[1],y,yaw:Math.atan2(centre[0]-cafeFront[0],centre[1]-cafeFront[1])});
}
