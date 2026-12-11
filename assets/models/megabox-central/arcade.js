import {sweetParkCoffeeThreshold} from '../sweetpark-threshold/model.js';
import {gangnamMatchaStation} from '../osulloc-matcha/model.js';
import {saltHouseGangnam} from '../salt-house-gangnam/model.js';
import {nespressoDisplay} from '../nespresso-gangnam/model.js';
import {gangnamCoffeebar} from '../intelligentsia-gangnam/model.js';
import {plan} from '../cinema-rotary/layout.js';
import {point,transverseGuide,transverseNorth,lushOutline,lushPoint,lushYaw,lushWidth} from './layout.js';

// Public transverse aisle and customer-facing shop thresholds, traced on the
// November 25 B1 guide in its 1823 × 1367 display coordinates.
const aisles=[[[724,777],[820,777],[820,798],[735,798],[735,808],[724,808]],
  transverseGuide];
const northFront=transverseNorth-1;
const storefronts=[
  ['와인하우스',[906,northFront],[968,northFront],-1,0x6b5544],
  ['네스프레소',[968,798],[1032,798],1,0x514940],
];
export function eastShoppingArcade(K,y){
  const height=4.45,top=y+height;
  const material=0xd9d1c3;
  function wall(a,b,lo=0,hi=height,mat=material,solid=true){
    K.wall(...plan(...a),...plan(...b),y+lo,y+hi,{mat,thick:.12,solid});
  }
  function cover(outline,floor='megabox_plaza_stone'){
    const poly=outline.map(v=>plan(...v));
    K.hpoly(floor,poly,y+.009,true);K.phys.addSurface(poly,y);
    K.hpoly('ssg_ceil',poly,top+.005,false);K.phys.addCeiling(poly,top+.005,{});
    K.occludingSlab({poly,y:top+.005,eyeMin:y+.08,eyeMax:top-.08,eyeMargin:28,wholePlaceOnly:true});
    K.occludingSlab({poly,y:y+.008,eyeMin:y+.08,eyeMax:top-.08,eyeMargin:28,wholePlaceOnly:true});
    return poly;
  }
  for(const outline of aisles){
    const poly=cover(outline);
    K.zone({name:'신세계 식품관 카페 통로',sub:'신세계 강남점 · 마켓과 영화관 방면',floor:'B1',poly,y0:y-.25,y1:top,priority:4});
  }
  // BO&MIE and the market continue from their existing enclosed frontages to
  // the cross-aisle. Maintain the guide's open west and east turns at 777–798.
  wall([819,727],[819,776]);wall([841,727],[841,northFront]);
  wall([724,777],[777,777]);wall([777,777],[819,777]);
  wall([841,northFront],[906,northFront]);wall([724,777],[724,808]);
  wall([724,808],[735,808]);wall([735,808],[735,798]);
  // Each facing bay has a real opening and a shallow return into its tenant
  // area. Only the public threshold depth is represented on this cross-aisle.
  for(const [name,a,b,side,finish] of storefronts){
    const back=side<0 ? 764 : 810,left=[a[0],back],right=[b[0],back];
    const poly=cover([a,b,right,left],0xc9c2b5);
    wall(a,left);wall(left,right,0,height,finish);wall(right,b);
    wall(a,b,3.22,height);const x=(a[0]+b[0])/2;
    const centre=plan(x,a[1]-side*.67),front=plan(x,a[1]-side*2);
    if(name==='네스프레소')nespressoDisplay(K,y);
    else K.sign(name,{x:centre[0],z:centre[1],y:y+3.62,w:2.45,h:.4,bg:'#ded8cd',fg:'#3b3731',
      rotY:Math.atan2(front[0]-centre[0],front[1]-centre[1])});
    K.zone({name,sub:'신세계 강남점 · 지하1층',floor:'B1',poly,y0:y-.2,y1:top,priority:5});
  }
  saltHouseGangnam(K,y);
  gangnamCoffeebar(K,y);
  gangnamMatchaStation(K,y);
  sweetParkCoffeeThreshold(K,y);
  // The signed public entrance is between O’Sulloc and Nespresso. The island
  // counter inside Sweet Park is a different stop on the same visitor map.
  const [entryX,entryZ]=plan(973,787.5),[lookX,lookZ]=plan(1025,787.5);
  const arrival={x:entryX,z:entryZ,y,yaw:Math.atan2(entryX-lookX,entryZ-lookZ)};
  K.spawn({name:'스위트 파크 입구',place:'shinsegae',floor:'B1',destinationId:'sweet-park',
    aliases:['신세계 스위트파크','Sweet Park','오설록 네스프레소 사이'],mapDestination:true,...arrival});
  K.zone({name:'스위트 파크 카페 통로',place:'shinsegae',floor:'B1',sub:'오설록 · 네스프레소',
    poly:[[969,transverseNorth],[1032,transverseNorth],[1032,798],[969,798]].map(p=>plan(...p)),
    y0:y-.1,y1:top,priority:5,mapArrival:arrival});
  // Retain the black south boundary of the unlabelled bay east of Osulloc.
  wall([1019,northFront],[1032,northFront]);
  // The NW edge follows the clipped display corners of Koryodang and Lush.
  // End the opposite return at the existing cinema arches, never across them.
  for(const [a,b] of [[[735,798],[820,798]],[[820,798],[820,816]],
    [[820,816],[759,874]],[[744,889],[678,950]],
    [[841,799],[841,837]],[[841,837],[803,873]],[[803,873],[778,896]]])wall(a,b);
  // Official B1 guide (2026-12-10) and Lush's branch photo: a black
  // arched glazed frame, white lettering, timber cases and colourful bath bombs.
  // Rebuild the storefront at the wall opening; the photograph is not bundled.
  const lx=lushWidth*.5, opening=lushWidth*.72, frame=0x292623;
  const lin=(u,v,w,d,base,h,mat,solid=false)=>{
    const [x,z]=lushPoint(u,v);K.box({x,z,w,d,y:y+base,h,mat,rotY:lushYaw,solid});
  };
  K.hpoly({tex:'tile',color:0x555656},lushOutline,y+.013,true);
  K.phys.addSurface(lushOutline,y);
  K.hpoly('ssg_ceil',lushOutline,top,false);
  K.phys.addCeiling(lushOutline,top,{});
  for(const [a,b,mat] of [[0,1,0x4a3025],[1,2,0x675447],[3,0,0x675447]])
    K.wall(...lushOutline[a],...lushOutline[b],y,top,{mat,thick:.10});
  K.wall(...lushPoint(-lx,0),...lushPoint(lx,0),y,y+2.70,{mat:0xd9d1c3,thick:.10,
    openings:[{at:lx,w:opening,y0:y,y1:y+2.68}]});
  lin(0,.032,lushWidth,.10,2.60,.10,frame);
  for(const side of [-1,1]){
    lin(side*opening*.5,.033,.08,.10,0,2.66,frame);
    lin(side*(lx-.13),.036,.08,.12,0,2.66,frame);
    lin(side*(lx+opening*.5)*.5,.038,lx-opening*.5,.026,0,2.62,'glass');
    for(const h of [.84,1.74])lin(side*(lx+opening*.5)*.5,.048,lx-opening*.5,.065,h,.043,frame);
  }
  // Glass fanlight over the open front: its curve sits proud of the wall.
  const arch=(a)=>[Math.cos(a)*lx,2.70+.88*Math.sin(a)];
  const front=(u,h,d)=>{const [x,z]=lushPoint(u,d);return [x,y+h,z];};
  const n=[Math.sin(lushYaw),0,Math.cos(lushYaw)];
  for(let i=0;i<20;i++){
    const [u0,h0]=arch(i*Math.PI/20),[u1,h1]=arch((i+1)*Math.PI/20);
    K.quad(0xd9d1c3,[front(u1,h1,.03),front(u0,h0,.03),front(u0,height,.03),front(u1,height,.03)],n);
    K.quad('glass',[front(u1,2.69,.048),front(u0,2.69,.048),front(u0,h0,.048),front(u1,h1,.048)],n);
    const [x0,z0]=lushPoint(u0,.076),[x1,z1]=lushPoint(u1,.076);
    K.wall(x0,z0,x1,z1,y+Math.min(h0,h1)-.034,y+Math.max(h0,h1)+.034,
      {mat:frame,thick:.055,solid:false});
  }
  const [sx,sz]=lushPoint(0,.116);
  K.sign('LUSH',{x:sx,z:sz,y:y+2.97,w:Math.min(1.87,opening),h:.44,rotY:lushYaw,
    fg:'#fffef7',bg:null,bold:true,pxPerM:208});
  const [ax,az]=lushPoint(0,2.65);
  const lushArrival={x:ax,z:az,y,yaw:lushYaw,pitchDeg:0};
  K.spawn({name:'러쉬',aliases:['LUSH','러쉬 신세계백화점 강남점'],destinationId:'lush-gangnam',
    place:'shinsegae',floor:'B1',mapDestination:true,...lushArrival});
  K.zone({name:'러쉬',sub:'파미에스트리트 · 메가박스 가는 길',floor:'B1',
    poly:[...lushOutline.slice(0,3),lushPoint(-lx,2.9),lushPoint(lx,2.9),lushOutline[3]],
    y0:y-.18,y1:top,priority:8,mapArrival:lushArrival});
  K.detail({name:'LUSH · 입구와 배스밤 진열',poly:lushOutline,floor:'B1',y0:y,y1:top},()=>{
    for(const d of [-1.15,-2.5])lin(0,d,1.35,.065,3.25,.045,{tex:'emit',color:0xfff3dd});
    lin(0,-2.05,.74,.64,0,.79,0x8b603c,true);
    lin(0,-2.05,.79,.68,.77,.06,0xb08a5b);
    const pastel=[0xffc63c,0x70cee4,0xeb7caf,0xf0e4cf,0x9cc55f,0xc99cdf];
    for(let i=0;i<24;i++){
      const [x,z]=lushPoint(((i%6)-2.5)*.116,-2.29+Math.floor(i/6)*.152);
      K.dome({x,z,y:y+.842+(i%3)*.016,rx:.052,ry:.047,rz:.052,mat:pastel[i%pastel.length]});
    }
    const shelfU=-.58,shelfD=-3.23;
    const [rearX,rearZ]=lushPoint(shelfU,shelfD);
    if(K.pointInPoly(rearX,rearZ,lushOutline)){
      lin(shelfU,shelfD,1.30,.23,0,2.10,0x4a3529);
      for(let row=0;row<4;row++){
        lin(shelfU,shelfD+.14,1.25,.29,.40+row*.41,.049,0xa77950);
        for(let i=0;i<8;i++){
          const [x,z]=lushPoint(shelfU-.51+i*.145,shelfD+.20);
          if(!K.pointInPoly(x,z,lushOutline))continue;
          K.cyl({x,z,y:y+.45+row*.41,r:.049,h:.15+(i%3)*.02,seg:8,mat:[0x303128,0x5c6552,0x8a683d][i%3],solid:false});
        }
      }
    }
  });
  K.wall(...plan(778,896),...point(-6.08,0),y,top,{mat:material,thick:.12});
  K.wall(...point(6.08,0),...plan(696,971),y,top,{mat:material,thick:.12});
  // The circulation ceiling is independent of the narrower rendered floor.
  // Its returns meet neighboring shop partitions above eye level.
  for(const outline of [[[816,727],[845,727],[845,817],[816,818]],
    [[816,813],[845,834],[697,973],[676,949]]])K.hpoly('ssg_ceil',outline.map(v=>plan(...v)),top+.018,false);
  // Recessed linear fixtures in the visiting path; surrounding casework uses
  // the same plaster and pale stone as the department's adjoining public area.
  for(const [a,b] of [[[825,730],[825,770]],[[845,transverseNorth+6],[1026,transverseNorth+6]],
    [[825,800],[825,814]],[[823,825],[681,958]]]){
    wall(a,b,height-.07,height-.035,{tex:'emit',color:0xfff1da},false);
  }
}
