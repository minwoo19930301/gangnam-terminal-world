
// Occupancy is illustrative. Bay centres use the photographed floor and
// the existing seven measured 2F bodies. The long row at the back runs
// between column axes, not through a continuous wall.
import {brushed,blackened} from './_familleCraft.js';
const pi=Math.PI,both=[-1,1];
const yellow=0xe5b343,white=0xe6e4d8,blue=0x306793,ink=0x343732;
const paints=[0xe6e9e7,0x333638,0x969a9b,0x222b35,0xebede9,0x979285,0x444f58,0xd6dadd];
const row=[
  ['executive',0x1d2a44],['sportback',0x862524],['grandSuv',0xabb4bb],
  ['cityEv',0xb0bbad],['squareSuv',0x44473e],['familyMpv',0xeceae1],['touring',0x445e72]
];

function stripe(k,y,a,b,c,d,thick,mat){
  const len=Math.hypot(c-a,d-b);
  if(len<.005)return;
  const vx=(d-b)/len*thick*.5,vz=(a-c)/len*thick*.5;
  k.K.hpoly(mat,[[a+vx,b+vz],[c+vx,d+vz],[c-vx,d-vz],[a-vx,b-vz]].map(p=>k.P(...p)),y,true,null,k.R);
}
function arrow(k,y,s,v,a,span=1,colour=white){
  const f=k.frame(s,v,y,k.R+a);
  const poly=[[-.143,-1.31],[.143,-1.31],[.143,.204],[.533,.204],[0,1.206],[-.533,.204],[-.143,.204]];
  k.K.hpoly(colour,poly.map(([x,z])=>{const p=f.at(x*span,z*span);return [p.x,p.z];}),y,true);
}

function stopBlock(f,x,z){
  f.box(x,z,.021,1.368,.191,.092,ink);
  f.box(x,z,.107,1.273,.148,.064,blackened);
  for(const m of both){
    f.box(x+m*.44,z,.062,.231,.217,.075,yellow);
    f.box(x+m*.44,z,.133,.211,.161,.036,yellow);
    f.disk(x+m*.592,z,.168,.031,.023,brushed,8);
  }
}

function park(k,s,v,y,angle,index,body){
  const [x,z]=k.P(s,v);
  const color=body?.[1]??paints[index%paints.length];
  k.K.vehicle({x,z,y,rotY:k.R+angle,kind:'car',color,...(body?{body:body[0]}:{})});
}

function access(k,y){
  const f=k.frame(0,0,y);
  for(const x of [25.177,28.61,32.034]){
    for(const m of both){
      stripe(k,y+.029,x+m*1.566,.96,x+m*1.566,6.981,.104,white);
      stripe(k,y+.029,x+m*1.433,.964,x+m*1.433,6.981,.059,blue);
    }
    stopBlock(f,x,1.376);
    k.K.hpoly(blue,k.rect(x-1.406,1.577,x+1.404,6.913),y+.022,true);
    const [xx,z]=k.P(x,5.188);
    k.K.floorText('♿',{x:xx,z,y:y+.038,w:1.462,h:1.481,rotY:k.R,fg:'#fdfdf3'});
    for(const m of both)f.box(x+m*.686,1.865,.022,.09,.351,.102,blue);
  }
  for(let x=24.031;x<33.324;x+=.551)stripe(k,y+.038,x,7.104,x-.36,7.457,.114,white);
  stripe(k,y+.026,23.606,.991,33.489,.991,.105,white);
}

function stall(k,x,v,y,idx,{occupied=true,body=null,east=false,heading=0,open=false}={}){
  const f=k.frame(x,v,y,heading+k.R);
  const w=east?2.869:2.8;
  const line=(a,b,c,d,thickness=.088,mat=yellow)=>{
    const p=(u,v)=>{const {x,z}=f.at(u,v);return [x,z];};
    const len=Math.hypot(c-a,d-b),dx=(d-b)*thickness/(2*len),dz=(a-c)*thickness/(2*len);
    k.K.hpoly(mat,[p(a+dx,b+dz),p(c+dx,d+dz),p(c-dx,d-dz),p(a-dx,b-dz)],y+.029,true);
  };
  // Wheel stops sit on the raised ends of the bays. They have no
  // collision above ankle height.
  for(const m of both){
    line(m*w*.5,-2.772,m*w*.5,2.895,.097,east?white:yellow);
    line(m*w*.5,2.884,m*(w*.5-.275),2.884,.097,east?white:yellow);
  }
  line(-w*.5,-2.776,w*.5,-2.776,.095,white);
  if(open)return;
  stopBlock(f,0,-2.102);
  if(!occupied)return;
  const reverse=!body&&idx%5===2?pi:0;
  park(k,x,v,y,heading+reverse,idx,body);
}

// The approach turns from the descending hotel road to a single
// aisle on 3F. Stations 6.6 and 11.4 pass opposite sides of two
// immovable bearings. Keep the centre of the lane off both.
export function westLaneV(s){
  if(s<=4.35)return 9.004+.01607*(4.35-s)**2;
  const u=Math.min(1,(s-4.35)/8.96);
  return 9.004+2.294*u*u*(3-2*u);
}
function approach(k,i,y,patch){
  const stations=[.112,1.612,3.112,4.35,5.616,6.56,6.876,7.813,8.921,9.892,
    10.623,11.412,12.772,13.31,15.617,17.209];
  // Wall end S6.6/V11.1 and column A1 S11.4/V8.8 alternate sides.
  // Trim the paint at both inside radii. Lower floors start behind the
  // entrance mat, where a walking strip crosses the end of the aisle.
  const lines=i===2?stations.map(s=>{
    const v=westLaneV(s), south=Math.min(v+1.979,10.932+.973*Math.max(0,s-6.586));
    const north=Math.max(v-1.979,9.311-.671*Math.max(0,10.969-s));
    const half=Math.min(v-north,south-v);
    return [s,v-half,v+half];
  }):[[2.12,3.957,7.413],[4.414,4.537,8.035],[6.63,5.596,9.778],
    [8.414,7.132,11.117],[9.541,8.557,12.429],[10.709,9.301,12.952],
    [12.708,9.319,13.277],[17.209,9.319,13.277]];
  for(let j=1;j<lines.length;j++){
    const [a,v,w]=lines[j-1],[b,t,u]=lines[j];
    patch([[a,v],[a,w],[b,u],[b,t]]);
    stripe(k,y+.014,a,v,b,t,.096,yellow);
    stripe(k,y+.014,a,w,b,u,.096,yellow);
  }
  if(i===2){
    for(const s of [2.387,8.752,15.122]){
      const tangent=Math.atan2(westLaneV(s+.16)-westLaneV(s-.16),.32);
      arrow(k,y+.028,s,westLaneV(s),pi*.5-tangent,.736);
    }
    for(let j=0;j<6;j++){
      const a=8.489+j*.359;
      stripe(k,y+.027,a,7.389,a+.369,8.124+j*.169,.121,yellow);
    }
    stripe(k,y+.022,8.144,7.277,11.73,7.277,.083,yellow);
    stripe(k,y+.021,8.144,7.277,7.72,7.647,.085,yellow);
  }else{
    // Preserve the diagonal striped path through the pedestrian entrance.
    for(let x=2.569;x<8.798;x+=.642)stripe(k,y+.026,x,5.401,x-.397,8.004,.209,white);
    for(let x=10.222;x<22.642;x+=.622)stripe(k,y+.025,x,7.484,x+.351,8.133,.139,white);
    for(let x=27.191;x<34.35;x+=.678)stripe(k,y+.024,x,9.193,x+.15,13.317,.218,white);
  }
}

function paintedAisle(k,i){
  const y=k.level[i]+.014,{K,P}=k;
  const patch=pts=>K.hpoly(k.lane,pts.map(q=>P(...q)),y,true,null,k.R);
  approach(k,i,y,patch);
  patch([[17.209,9.319],[96,9.319],[104.725,7.006],[104.725,11.174],[96,13.277],[17.209,13.277]]);
  for(const [v,q] of [[9.326,7.029],[13.268,11.141]]){
    stripe(k,y+.014,17.209,v,96,v,.109,yellow);
    stripe(k,y+.014,96,v,104.725,q,.117,yellow);
  }
  for(const s of [20.667,41.274,61.382,80.996,95.157])arrow(k,y+.031,s,11.258,pi/2,1.091);
  for(const s of [35.668,53.716,79.434])for(let j=0;j<7;j++)
    stripe(k,y+.029,s,9.409+j*.54,s-.262,9.831+j*.54,.197,white);
}

function backRow(k,i){
  const y=k.level[i];
  // One 6.5 m parallel bay in each 8 m structural module. Half-height
  // white end walls leave every vehicle and the payment station accessible.
  for(const [j,x] of [15,23,31,39,47,55,63,71,79,87,95].entries()){
    const f=k.frame(x,15.184,y);
    const kiosk=x===31&&i===1;
    for(const m of both){
      const side=x+m*3.288;
      stripe(k,y+.029,side,13.918,side,16.479,.093,white);
      stripe(k,y+.028,side,13.918,side-.288*m,13.918,.094,white);
    }
    if(!kiosk){
      stripe(k,y+.03,x-3.282,16.493,x+3.285,16.493,.074,white);
      if((j*7+i)%6!==1)park(k,x,15.186,y,j%3?pi/2:-pi/2,j*5+i);
    }
    const block=k.frame(x-4,13.904,y);
    block.box(0,0,.016,.774,.264,.921,k.wallWhite,true);
    block.box(0,0,.918,.793,.302,.079,k.ribs);
    for(const n of both)block.box(.354*n,0,.074,.096,.319,.648,0xb47454);
    block.box(0,-.151,.592,.571,.067,.326,blue);
    const front=k.frame(x-4,13.904,y,k.R+pi);
    front.sign('B'+(j+1),0,.19,.748,.497,.215,undefined,{pxPerM:196});
    if(kiosk){
      for(let a=-3;a<3;a+=.621)stripe(k,y+.029,x+a,13.968,x+a-.349,16.419,.154,yellow);
      continue;
    }
    for(const n of both){
      f.box(n*2.727,0,.023,.127,1.479,.118,blackened);
      for(const a of both)f.box(n*2.727,a*.521,.029,.157,.172,.132,yellow);
    }
  }
}


function northRow(k,i,start,end){
  const y=k.level[i];
  for(let n=start;n<=end;n++){
    const x=26.25+n*2.8;
    if(i===0&&x>44.6&&x<64.35)continue;
    if(i===1&&x<66.78)continue;
    if(i===2&&x>29.926&&x<81.2)continue;
    const body=i===1?row[n-16]:null;
    const occupied=!!body||(n+i*2)%7!==3;
    stall(k,x,3.647,y,n*3+i,{body,occupied});
  }
}

function extension(k,i,start,end){
  const y=k.level[i]+(i===0?.034:0);
  for(let n=start;n<end;n++){
    const x=107.833+2.869*n;
    stall(k,x,3.711,y,i+n+5,{occupied:(n+2*i)%4!==2,east:true});
    if(n===0||n%3===1)continue;
    stall(k,x,13.378,y,i+n+4,{heading:pi,occupied:(n*2+3*i)%7!==5,east:true});
  }
}

// The parking decks meet a solid service block at station 196.
// A return arc clears the last pier, follows the existing slab across
// the road seam and rejoins the narrow approach at a shallow angle.
// This is an inferred paint layout, not a surveyed traffic direction.
function curve(k,i){
  const {K,P}=k,y=k.level[i]+(i===0?.034:0),h=y+.019;
  const r=6.466,t=2.08,grade=.5912,ang=Math.atan(grade),beta=pi/2+ang;
  const sy=9.098+r,ax=162.556,ay=11.174;
  const sx=ax+(sy+r*Math.cos(ang)-ay)/grade+r*Math.sin(ang);
  const point=(q,d=0)=>[sx+(r+d)*Math.cos(q),sy+(r+d)*Math.sin(q)];
  const arc=d=>Array.from({length:39},(_,j)=>point(-pi/2+(pi+ang)*j/38,d));
  const onRamp=(u,d)=>{
    const a=ay-9.098,b=ax-155;
    const v=9.098+a*(3*u*u-2*u*u*u)+b*grade*(u*u*u-u*u);
    const n=Math.atan(a*(6*u-6*u*u)/b+(3*u*u-2*u)*grade);
    return [155+b*u-Math.sin(n)*d,v+Math.cos(n)*d];
  };
  const wedge=d=>{
    const [x,v]=point(beta,-d),prev=9.098+d;
    return [[x+(prev-v)/grade,prev],...arc(-d)];
  };
  function contour(d){
    return [[104.98,9.098-d],...arc(d),...Array.from({length:12},(_,j)=>onRamp(1-j/11,d)),[104.98,9.098+d]];
  }
  const world=p=>p.map(a=>P(...a));
  K.hpoly(k.lane,world(contour(t)),h,true,[world(wedge(t))],k.R);
  // One continuous open band across the tangent points avoids the
  // jagged corners and overlapping coplanar edges of short box strips.
  K.hpoly(yellow,world([...contour(t+.046),...contour(t-.046).reverse()]),h+.019,true,null,k.R);
  K.hpoly(yellow,world(wedge(t-.046)),h+.019,true,[world(wedge(t+.046))],k.R);
  const tip=wedge(t)[0][0];
  for(let s=tip+2.861;s<sx+2.421;s+=1.336){
    const x=s-1.058,v=Math.min(sy+(r-t)*Math.cos(ang),11.178+(x-tip)*grade);
    stripe(k,h+.021,s,11.537,x,v-.287,.138,yellow);
  }
  // One common aisle before the two paths separate.
  for(const [s,v,heading] of [[109.054,9.098,0],[127.353,9.098,0],[146.395,9.098,0],
    [164.812,ay+(164.812-ax)*grade,ang],[177.161,ay+(177.161-ax)*grade,ang],
    [178.329,9.098,pi],[166.097,9.098,pi]]){
    arrow(k,h+.044,s,v,pi/2-heading,.966);
  }
  for(const q of [1.073,.041,-1.002])arrow(k,h+.044,...point(q),pi-q,.956);
}

export function parkingEquipment(k){
  for(let i=0;i<3;i++){
    k.detail(i,'파미에 '+(i+1)+'층 녹색 차로와 보행선',()=>paintedAisle(k,i),true);
    k.detail(i,'파미에 '+(i+1)+'층 남측 평행 주차면',()=>backRow(k,i),false,k.rect(9.678,13.422,98.855,16.994));
    if(i===1)k.detail(i,'A2와 A3의 접근 가능한 주차면',()=>access(k,5),true,k.rect(22.998,.531,33.94,7.811));
    else k.detail(i,'파미에 '+(i+1)+'층 북측 서쪽 주차면',()=>northRow(k,i,0,14),false,k.rect(24.35,.659,67.16,7.211));
    k.detail(i,i===1?'파미에 주차장 설비와 주차칸':'파미에 '+(i+1)+'층 북측 동쪽 주차면',
      ()=>northRow(k,i,15,27),false,k.rect(66.625,.68,103.449,7.104));
    for(let j=0;j<2;j++){
      const a=106.133+j*22.949;
      k.detail(i,'파미에 '+(i+1)+'층 동관 주차면 '+(j+1),()=>extension(k,i,8*j,8*j+8),
        false,k.rect(a,.293,a+23.999,16.823));
    }
    k.detail(i,'파미에 '+(i+1)+'층 동관 회차로',()=>curve(k,i),true,k.rect(104.814,6.88,191.523,24.339));
  }
}

