import {overhead,roofShift} from './_familleGardenRoof.js';

// Rear car park, above OSM 414891732. Sections are in the shared
// garden survey frame. Concrete is permanent. Markings, vehicle rows,
// rails, services and fittings load independently by floor.
import {bayFrame,blackened,brushed} from './_familleCraft.js';
import {parkingOpening,parkingFlight} from './_familleDeckStair.js';
import {parkingEquipment} from './_familleGarageBays.js';
import {westServices} from './_familleGarageWest.js';
import {exposedServices} from './_familleGarageLights.js';

const pi=Math.PI,both=[-1,1];
const level=[0,5,9],clear=[4.68,3,3.36];
const outside={tex:'concrete',color:0xc9c8bf,scale:[2.671,1.776]};
const ribs={tex:'concrete',color:0x9c998c,scale:[1.872,2.821]};
const wallWhite={tex:'concrete',color:0xe7e4db,scale:[1.426,1.402]};
const barrier={color:0x465052,gloss:.317};

// Stagger marks down the floor under worn coatings with a few
// trowel sweeps. No single tire mark repeats at the bay pitch.
function garageFinish(K){
  const epoxy=K.texture('famParkingEpoxy',768,544,(g,w,h)=>{
    const rnd=K.rand(492514);
    g.fillStyle='#acaca6';g.fillRect(0,0,w,h);
    for(let i=0;i<6300;i++){
      g.fillStyle=i%3?'#282c2a0f':'#dfdbcc24';
      g.fillRect(rnd()*w,rnd()*h,.6+rnd()*7,.79+rnd()*4);
    }
    for(let i=0;i<643;i++){
      const x=rnd()*w,y=rnd()*h;
      g.strokeStyle=i%7?'#3839330f':'#faf7e91f';g.lineWidth=.773+rnd()*1.27;
      g.beginPath();g.arc(x,y,31+rnd()*129,rnd()*5,1.17,!!(i%2));g.stroke();
    }
    for(let j=0;j<2;j++){
      const x=22+rnd()*751,y=40+rnd()*442;
      for(let z=0;z<4;z++){
        g.strokeStyle='#3d413c1c';g.lineWidth=.637+rnd()*.35;
        g.beginPath();g.arc(x,y,297+z*2.17,-.119,.456);g.stroke();
      }
    }
    for(let j=0;j<=1;j++){
      g.fillStyle='#676a6224';g.fillRect(0,j*h/2,w,1.366);g.fillRect(j*w/2,0,1.523,h);
      g.fillStyle='#e6e4e329';g.fillRect(0,j*h/2+1.453,w,.942);
    }
  },[12.983,9.064]);
  const floor={tex:epoxy,color:0xd5d6d3,gloss:.234},lane={tex:epoxy,color:0x51946e,gloss:.309};
  return {floor,lane,epoxy};
}

function garageKit(deck,poly){
  const {K,P,R}=deck;
  const frame=(x,z,y,ang=R)=>bayFrame(K,...P(x,z),y,ang);
  const wall=(a,b,c,d,y,t,mat,width=.134,options={})=>K.wall(...P(a,b),...P(c,d),y,t,
    {mat,thick:width,...options});
  const box=(s,v,y,w,d,h,mat,solid=false)=>{
    const [x,z]=P(s,v);
    return K.box({x,z,y,w,d,h,rotY:R,mat,solid});
  };
  const detail=(i,name,draw,visualOnly=false,area=poly)=>{
    const y=level[i];
    K.detail({floor:(i+1)+'F',name,poly:area,y0:y-.061,y1:y+clear[i]+.121,visualOnly},draw);
  };
  const north=Array.from({length:13},(_,i)=>3+i*8);
  const middle=[[11.4,'A1'],[26.7,'A2'],[33.4,'A3']];
  for(let s=42,n=5;s<104;s+=8,n++)middle.push([s,'A'+n]);
  return {...deck,frame,box,wall,detail,level,clear,north,middle,ribs,wallWhite,outside,...garageFinish(K)};
}

// Square reinforced piers with a cast capital and a recessed kicker.
// All three storeys now carry load through the same centre lines.
function support(k,s,v,i,side){
  const h=level[i],top=clear[i]+(i===2?roofShift(k,s,v):0),f=k.frame(s,v,h),a=side?.534:.641;
  const colour=side?outside:wallWhite;
  f.box(0,0,.003,a,a,top-.012,colour,true);
  f.box(0,0,.014,a+.058,a+.063,.173,ribs);
  f.box(0,0,top-.366,a+.196,a+.201,.064,ribs);
  f.box(0,0,top-.312,a+.301,a+.337,.183,outside);
  f.box(0,0,top-.147,a+.51,a+.578,.148,ribs);
}

function edgeFrame(k,i){
  const {wall,box}=k,y=level[i],h=clear[i];
  const c=y+h;
  // The western 3F road approach occupies stations 0..7, offsets
  // 6.3..12.9. Only the ends carry guards, never the driving lane.
  if(i===2){
    wall(0,0,0,6.2,y,y+1.05,'glass',.054);
    wall(0,11.1,0,13.05,y-.15,y+1.05,'glass',.054);
    wall(104.86,-1.4,104.86,.22,y,y+1.05,'glass',.054);
    k.K.phys.addWall(...k.P(104.85,-1.4),...k.P(196.75,-1.4),y,y+3.36,.06,'famille');
  }else{
    wall(0,0,0,2.5,y,c,0x414547,.22);
    wall(0,6.4,0,11.1,y,c,0x414547,.22);
    const top=y+Math.min(3.233,h-.143);
    wall(104.8,0,104.8,17.1,y,c,outside,.239,{openings:[{at:9,w:7,y0:y,y1:top}]});
    if(i===1)wall(104.8,-1.4,104.8,0,y,8.692,outside,.24);
    for(const v of [5.386,12.616]){
      box(104.798,v,y+.026,.307,.162,top-y-.032,blackened);
      for(let j=0;j<6;j++)box(104.798,v,y+.214+j*.227,.327,.167,.089,0xe6a632);
    }
    box(104.797,9,top-.038,.344,7.173,.081,blackened);
    box(0,4.45,y+2.367,.247,4.078,h-2.369,barrier);
  }
  const mat=i===2?'glass':wallWhite;
  wall(0,11.1,6.6,11.1,y,y+1.05,mat,.153);
  wall(6.6,11.1,6.6,16.8,y,y+1.05,mat,.153);
  wall(.292,.219,104.802,.219,y,y+1.045,'glass',.042);
  overhead(k,i,()=>{
    for(const v of [.237,16.51]){
      const s0=v<1?.103:6.631;
      const cuts=i===2?[s0,7.692,18,34,54,80,96,104.86]:[s0,104.86];
      for(let n=1;n<cuts.length;n++){
        const a=cuts[n-1],b=cuts[n];
        box((a+b)*.5,v,c-.342,b-a,.518,.346,ribs);
        box((a+b)*.5,v,c-.388,b-a,.563,.056,outside);
      }
    }
    box(3.368,10.786,c-.34,6.672,.44,.352,ribs);
    box(3.38,10.786,c-.381,6.653,.487,.056,outside);
  });
  for(const s of k.north){
    support(k,s,.602,i,true);
    if(i!==2||s>6.7)support(k,s,s<7?10.696:16.312,i,true);
    // Leave all openings clear to the finished stair enclosure.
    const gap=i===0&&s>47&&s<63||i===2&&s>66&&s<79?[2.887,5.61]:
      i===1&&s>33&&s<44?[.729,3.506]:null;
    const end=s<7?11.05:16.786;
    for(const [v0,v1] of gap?[[.02,gap[0]],[gap[1],end]]:[[.02,end]]){
      overhead(k,i,()=>{
        const cuts=i===2&&v0<11.402&&v1>11.402?[v0,11.402,v1]:[v0,v1];
        for(let n=1;n<cuts.length;n++){
          const a=cuts[n-1],b=cuts[n];
          box(s,(a+b)*.5,c-.279,.425,b-a,.281,ribs);
          box(s,(a+b)*.5,c-.295,.469,b-a,.033,outside);
        }
      });
    }
  }
  for(const [s] of k.middle)support(k,s,8.8,i,false);
  box(56.5,8.8,c-.304,91.907,.448,.31,ribs);
}

function facade(k,i,a,b){
  const {frame,beam}=k;
  const f=frame(0,.219,level[i]);
  const lo=Math.max(.174,a),hi=Math.min(104.84,b),mid=(lo+hi)*.5;
  for(const h of [.102,.579,1.01])f.box(mid,0,h,hi-lo,.071,.048,barrier);
  f.box(mid,0,1.046,hi-lo,.092,.033,brushed);
  f.box(mid,0,.012,hi-lo,.131,.095,ribs);
  for(let j=0;j<=59;j++){
    const x=.256+j*104.538/59;
    if(x<a||x>=b)continue;
    f.box(x,0,.058,.057,.073,.989,barrier);
    f.box(x,0,.031,.137,.132,.152,blackened);
    for(const y of [.209,.886])f.box(x,.061,y,.063,.041,.074,brushed);
  }
  for(let j=0;j<12;j++){
    const x=3+j*8,h=clear[i];
    if(x<a||x>=b)continue;
    if(!(i===1&&(x===35||x===43))){
      // Diagonal knees stop high enough to keep the long public rail walk clear.
      beam(f.xyz(x+.252,.332,h-1.015),f.xyz(x+1.186,.332,h-.229),.158,outside);
      f.box(x+.289,.324,h-1.074,.153,.266,.201,ribs);
    }
    f.box(x+4,.179,h-.46,4.882,.177,.147,blackened);
    f.box(x+4,.184,h-.482,4.753,.151,.037,{tex:'emit',color:0xecebdc});
  }
  for(const [s,label] of k.middle){
    if(s<a||s>=b)continue;
    const face=frame(s,8.8,level[i]);
    const guard=label==='A1'?0x353b40:0x346ea2;
    const body=label==='A1'?0x3a4041:wallWhite;
    const text=label==='A1'?'#fffdf4':'#2b669a';
    face.box(0,0,.143,.659,.659,2.419,body);
    for(const m of both){
      face.box(0,m*.329,.177,.665,.048,2.403,guard);
      face.box(0,m*.351,.227,.669,.042,.081,0xd4dee4);
      const sign=frame(s,8.8,level[i],k.R+(m>0?0:pi));
      sign.sign((i+1)+'층',0,.383,1.307,.478,.386,'#eeefe8');
      const side=frame(s,8.8,level[i],k.R+pi/2*m);
      side.sign(['A',label.slice(1)],0,.342,1.641,.577,1.363,text,{pxPerM:174});
      for(const n of both){
        const x=m*.296,z=n*.308;
        face.box(x,z,.097,.137,.128,.983,blackened);
        for(let j=0;j<4;j++)face.box(x,z,.161+j*.224,.147,.141,.098,0xe7b833);
        face.box(x,z,1.046,.158,.139,.079,brushed);
      }
    }
    const way=frame(s,8.8,level[i],k.R+pi/2);
    way.box(0,.344,.692,.644,.052,.213,0x424648);
    way.sign(i===2?'주차장  ↑':'파미에스테이션 ↑',0,.374,.793,.591,.138,undefined,{pxPerM:231});
  }
}


// Tie the narrower garage to the east wing underneath the overhead
// vehicle ramp. The north frontage from s104.85 to 196.75 is drawn by
// streets. Its measured columns supply the bay spacing on this side.
function extensionFrame(k){
  const {box,wall,P}=k;
  const pitch=(196.75-104.85)/13;
  for(let i=0;i<3;i++){
    const y=level[i];
    const top=[4.76,8.76,12.286][i];
    for(let j=0;j<=13;j++){
      const x=104.85+pitch*j;
      if(j===13)continue;
      const v=x<156?16.364:16.311+.6*(x-156);
      if(j){
        const q=k.frame(x,v,y),cap=top+(i===2?roofShift(k,x,v):0);
        q.box(0,0,0,.591,.598,cap-y,outside,true);
        q.box(0,0,.026,.651,.657,.179,ribs);
        q.box(0,0,cap-y-.429,.862,.881,.427,ribs);
        q.box(0,-.319,.181,.571,.056,1.417,[0xc38448,0x527f9b,0x6d8179][i]);
        q.box(0,-.369,.491,.586,.051,.079,barrier);
      }
      overhead(k,i,()=>{
        const cuts=i===2?[.563,9,Math.min(16,v-.1),v]:[.563,v];
        for(let n=1;n<cuts.length;n++){
          const lo=cuts[n-1],hi=cuts[n];
          box(x+.065,(lo+hi)*.5,top-.284,.511,hi-lo+.016,.286,ribs);
          box(x+.065,(lo+hi)*.5,top-.296,.578,hi-lo+.016,.042,outside);
        }
        const b=x+pitch;
        const next=b<156?16.364:16.311+.6*(b-156);
        k.beam([P(x,v)[0],top-.141,P(x,v)[1]],[P(b,next)[0],top-.141,P(b,next)[1]],.31,ribs);
      },true);
    }
    if(i===1)wall(104.85,.198,104.85,.626,y,y+1.115,outside);
  }
}

// Inside face of the Sapyeong-daero retaining wall. The soffit steps
// with the road, but the three parking decks are horizontal. A single
// projection with the roof datum would move the ground sill as well.


const steel={color:0x757d7d,gloss:.293},casework={color:0xb9bcb6,gloss:.338};
const cleat={color:0x8c9089,gloss:.224};
const skirt={tex:'concrete',color:0x686960,scale:[2.074,1.317]};
const rails=[0xb17242,0x537e90,0x627c70];
const light={tex:'emit',color:0xe3e7da};

// One sheet of plywood is 0.91 m by 1.82 m. The tie cones pick up
// a dark inner rim, streaking below, and a shallow pale lower lip.
function shutter(K){
  const tex=K.texture('famShutterWall',1024,512,(g,w,h)=>{
    const r=K.rand(312607);
    const tone=['#d4d1c6','#d6d3c8','#d8d7cd','#d5d2c8','#d7d4ca','#d3d0c6'];
    g.fillStyle='#9b9a90';g.fillRect(0,0,w,h);
    for(let col=0;col<6;col++)for(let row=0;row<3;row++){
      const u=col*w/6,v=row*h/3;
      g.fillStyle=tone[Math.floor(r()*6)];
      g.fillRect(u+1,v+.88,w/6-1.46,h/3-1.113);
      g.fillStyle='#fffdf25a';
      g.fillRect(u+1,v+1,w/6-2,1.073);
      g.fillRect(u+1,v+1,.916,h/3-2);
      for(let n=0;n<75;n++){
        g.fillStyle=n%3?'#514c4407':'#fbfae710';
        g.fillRect(u+1+r()*w/6,v+r()*35,.516+r()*2.647,20+r()*103);
      }
    }
    for(let i=0;i<28667;i++){
      const x=r()*w,y=r()*h,d=.37+r()**3*2.421;
      g.fillStyle=i%3?'#453e2d12':'#fffff52b';
      g.fillRect(x,y,d*.719,d);
    }
    for(let j=0;j<48;j++){
      g.fillStyle=j%2?'#37312d0a':'#ffffff0b';
      g.beginPath();g.ellipse(r()*w,r()*h,4+r()*21,4+r()*51,r(),0,pi*2);g.fill();
    }
    for(let i=0;i<12;i++)for(let j=0;j<6;j++){
      const x=(i+.5)*w/12,z=(j+.5)*h/6;
      if((i+j*7)%5===3){
        for(let n=0;n<5;n++){
          g.fillStyle='#4a46370e';g.fillRect(x-2+r()*5,z+2,.627+r()*.91,6+r()*22);
        }
      }
      for(const [q,t] of [[3.386,'#94938b'],[2.318,'#f2efdc'],[1.669,'#979484']]){
        g.fillStyle=t;g.beginPath();g.arc(x,z+(q===2.318?.608:0),q,0,pi*2);g.fill();
      }
    }
  },[5.46,2.73]);
  return {tex,color:0xd8d7d1,scale:[5.46,2.73]};
}

// Stamped louvres set back behind an extruded rim. The solid wall
// continues behind these shallow service fittings.
function grille(f,a,h,w,t){
  f.box(a,.107,h,w,.037,t,blackened);
  for(const m of both){
    f.box(a+m*(w*.5-.022),.137,h,.048,.074,t,steel);
    f.box(a,.144,h+(m>0?t-.035:0),w,.096,.035,cleat);
  }
  const count=Math.max(3,Math.round((t-.074)/.092));
  for(let j=0;j<count;j++){
    const u=h+.051+j*(t-.074)/count;
    f.box(a,.128,u,w-.088,.051,.054,steel);
    f.box(a,.161,u,w-.083,.031,.018,brushed);
  }
  if(w>1.4)f.box(a,.159,h+.031,.035,.064,t-.063,steel);
}

// Flush steel access panels with aligned recessed handles and vents.
// Do not add destination markers to inferred equipment.
function cabinet(f,a,w,h){
  f.box(a,.103,.238,w+.091,.032,h+.091,blackened);
  for(const m of both){
    const x=a+w*.251*m;
    f.box(x,.119,.273,w*.493,.059,h,casework);
    f.box(x,.151,.292,w*.48,.021,.036,cleat);
    for(const v of [.467,h+.063])f.box(a+m*(w*.5-.036),.161,v,.054,.031,.111,brushed);
    f.box(a+m*.069,.164,h*.5+.197,.059,.027,.186,blackened);
    f.box(a+m*.078,.182,h*.5+.218,.024,.026,.118,brushed);
    for(let j=0;j<4;j++)f.box(x,.161,.391+j*.043,w*.317,.018,.025,steel);
    f.box(x,.17,h+.063,.147,.018,.082,brushed);
  }
  f.box(a,.111,h+.263,w+.139,.166,.052,steel);
}

function loop(k,f,x,u,v){
  if(v<=u+.23)return;
  for(const m of both){
    const a=x+.044*m;
    k.beam(f.xyz(a,.168,u),f.xyz(a,.168,v),.037,m>0?steel:brushed);
  }
  for(const h of [u+.143,(u+v)*.5,v-.156]){
    f.box(x,.159,h,.157,.061,.046,steel);
    f.box(x,.201,h+.014,.149,.024,.027,cleat);
  }
}


// Formwork starts and finishes at fixed floor levels. Only the top
// interval has a varying crown. Use the physical height under the road
// at its two ends, independently of the concrete finish at the base.
function wallStrip(k,skin,s,v,t,w,u,width,start,end){
  const {K,P}=k,A=P(s,v),B=P(t,w),len=Math.hypot(t-s,w-v);
  const ns=(w-v)/len,nv=(s-t)/len;
  const n=[ns*Math.cos(k.R)+nv*Math.sin(k.R),0,-ns*Math.sin(k.R)+nv*Math.cos(k.R)];
  const cap=(a,b)=>12.39+roofShift(k,a,b);
  const hi=Math.max(cap(s,v),cap(t,w));
  K.phys.addWall(...A,...B,-.074,hi,.5*width,'famille');
  const blocks=[];
  for(const m of both){
    const d=m*width*.5;
    const corner=(x,z,[ds,dv])=>{
      const c=x+ds*d,r=z+dv*d,[xx,zz]=P(c,r);
      return {point:y=>[xx,y,zz],top:cap(c,r)};
    };
    const a=corner(s,v,start),b=corner(t,w,end);
    const normal=n.map(q=>m*q);
    const corners=[-.074,.181,4.728,5.017,8.641,9.031,11.521];
    const U=[u/5.46,(u+len)/5.46],rows=corners.map(y=>[y,y]);
    rows.push([a.top,b.top]);
    for(let j=1;j<rows.length;j++){
      const [a0,b0]=rows[j-1],[a1,b1]=rows[j];
      const mat=j===1||j===3||j===5||j===7?skirt:skin;
      const V=y=>(y+.068)/2.73;
      K.quad(mat,[a.point(a0),b.point(b0),b.point(b1),a.point(a1)],normal,
        [[U[0],V(a0)],[U[1],V(b0)],[U[1],V(b1)],[U[0],V(a1)]]);
    }
    blocks.push([a,b]);
  }
  // End faces are shared by adjacent strips. Close only the two
  // exposed returns, not every construction joint.
  if(s===6.6||t===196){
    const q=s===6.6?0:1,a=blocks[0][q],b=blocks[1][q];
    const m=s===6.6?-1:1;
    K.quad(skirt,[a.point(-.074),b.point(-.074),b.point(b.top),a.point(a.top)],
      [m*(B[0]-A[0])/len,0,m*(B[1]-A[1])/len]);
  }
  return len;
}

// Cast plinth, enamel band and galvanised edge. The bays follow the
// actual supporting grid of the garage including the bend in the east.
function fittings(k,i,m,a,b,v,w){
  const len=Math.hypot(b-a,w-v),h=k.level[i],t=(a+b)*.5,z=(v+w)*.5;
  const f=k.frame(t,z,h,k.R+pi-Math.atan2(w-v,b-a));
  const {box}=f;
  const U=len-.061;
  box(0,.101,.019,U,.094,.161,skirt);
  box(0,.146,.169,U,.041,.044,cleat);
  box(0,.106,.793,U,.021,.197,rails[i]);
  box(0,.108,.998,U,.023,.051,0xd1cbbd);
  box(0,.117,1.071,U,.074,.038,steel);
  if(U<2.276)return;
  for(const n of both){
    const x=n*(len*.5-.515);
    box(x,.106,.182,.052,.052,2.173,cleat);
    box(x,.138,1.766,.096,.035,.061,brushed);
    box(x,.139,.379,.09,.034,.043,brushed);
  }
  const top=i===0?3.473:2.376;
  const id=(m+i*3)%6;
  if(id===0||id===2||id===5){
    grille(f,0,top-.627,Math.min(U-1.811,id===5?1.709:2.346),.539);
    if(id===2&&i===0)grille(f,0,top-1.267,2.251,.537);
  }
  if((id===1||id===3)&&len>4.733){
    cabinet(f,-.897,1.206,1.501);
    loop(k,f,-1.567,1.777,top+.136);
    box(-1.379,.151,1.871,.417,.116,.193,steel);
    if(id===3)grille(f,1.144,1.376,1.627,.623);
  }
  if((m+i)%3===1){
    const x=id===3?-.392:len*.207;
    box(x,.164,top+.111,1.317,.186,.076,blackened);
    box(x,.223,top+.064,1.277,.119,.066,steel);
    box(x,.264,top+.056,1.193,.064,.055,light);
    box(x,.289,top+.051,1.147,.048,.013,light);
  }
  if(m%4===1){
    const x=len*.5-.938;
    loop(k,f,x,.213,top+.294);
    box(x,.176,1.49,.211,.142,.229,steel);
    box(x,.254,1.522,.173,.029,.157,casework);
  }
}


function westFace(k,i){
  const f=k.frame(11,2.887,k.level[i],k.R-pi/2),{box}=f;
  box(0,.082,.038,4.643,.128,.211,skirt);
  box(0,.099,.248,4.656,.092,.037,brushed);
  box(0,.086,2.332,4.648,.126,.076,steel);
  for(let n=-2;n<=2;n++){
    box(n*.912,.084,.251,.032,.028,2.078,0x858b87);
    box(n*.912,.092,2.417,.038,.034,.273,steel);
  }
  if(i===0){
    cabinet(f,-.692,1.701,1.718);
    loop(k,f,.371,.286,2.335);
    for(let j=0;j<2;j++)grille(f,1.171,.676+.726*j,1.228,.572);
    box(-.707,.158,2.019,1.674,.087,.093,cleat);
  }else{
    box(0,.116,.846,4.497,.044,.143,rails[i]);
    grille(f,-.925,1.227,1.659,.894);
    grille(f,.925,1.227,1.659,.894);
    loop(k,f,1.928,.285,2.337);
    box(1.931,.177,.764,.228,.15,.416,steel);
  }
  box(0,.131,2.447,2.937,.207,.077,blackened);
  box(0,.227,2.417,2.842,.156,.058,light);
}

// East infill belongs to the street deck. Fit the inner face only,
// with no duplicate wall, walk surface or fictitious service opening.
// Vertical bumpers are recessed behind the collision clearance.
function impactPosts(k,i,f,x,h){
  const {box}=f;
  box(x,.063,.044,.397,.116,h-.046,ribs);
  box(x,.097,.045,.493,.181,.231,barrier);
  for(const s of both)box(x+s*.185,.132,.335,.034,.046,h-.502,steel);
  box(x,.157,.316,.337,.113,1.318,blackened);
  for(let j=0;j<4;j++){
    const y=.359+.301*j,m=0xe8b33f;
    const path=[[-.164,y],[.164,y+.148],[.164,y+.276],[-.164,y+.128]];
    k.K.quad(m,path.map(([u,v])=>f.xyz(x+u,.218,v)),[-Math.cos(k.R),0,Math.sin(k.R)]);
  }
  box(x,.144,1.698,.317,.061,.088,brushed);
  box(x,.151,1.799,.136,.043,.034,light);
}

// Impact beam with a corrugated section and a bolted web. The cones
// of fluorescent paint point along the exit of the new return arc.
function returnEdge(k,i,j,a,b){
  const mid=(a+b)/2,w=b-a-.513,z=k.level[i],h=k.clear[i]-.124;
  const f=k.frame(195.991,mid,z,k.R-pi/2),{box}=f;
  const normal=[-Math.cos(k.R),0,Math.sin(k.R)];
  impactPosts(k,i,f,a-mid,h);
  if(j===6)impactPosts(k,i,f,b-mid,h);
  box(0,.073,.049,w,.134,.121,barrier);
  box(0,.143,.176,w,.029,.046,cleat);
  box(0,.042,.801,w,.059,.226,rails[i]);
  box(0,.052,1.041,w,.073,.048,0xdfdccc);
  for(const off of both){
    const x=off*(w*.5-.218);
    box(x,.071,.232,.065,.104,2.225,steel);
    box(x,.124,1.591,.091,.038,.088,brushed);
  }
  if(j===0||j===5){
    cabinet(f,j===0?.741:-.471,1.794,1.675);
    loop(k,f,j===0?-.818:1.13,.253,2.447);
    box(j===0?-.818:1.13,.198,1.328,.308,.12,.316,steel);
    box(j===0?-.818:1.13,.258,1.389,.146,.029,.074,cleat);
    if(j===0)grille(f,-1.727,1.301,1.131,.673);
  }else{
    box(0,.134,.379,w-.103,.088,.254,steel);
    for(const y of [.379,.569])box(0,.189,y,w-.083,.061,.066,cleat);
    for(const n of [-1,0,1]){
      const x=n*w*.391;
      box(x,.097,.232,.119,.154,.533,barrier);
      box(x,.186,.494,.271,.039,.033,brushed);
    }
    if(j===2||j===3||j===4){
      // Six individual reflectors mounted on a dark steel backing.
      const N=6,step=.661,bw=N*step+.162;
      box(0,.119,1.288,bw+.138,.094,.896,cleat);
      box(0,.176,1.332,bw+.047,.056,.806,blackened);
      for(let a=0;a<N;a++){
        const x=step*(a-(N-1)*.5);
        for(const m of both){
          const path=[[-.229,0],[.035,0],[.268,.332*m],[.004,.332*m]];
          k.K.quad({tex:'emit',color:0xe6ac31},path.map(([u,v])=>f.xyz(x+u,.216,1.743+v)),normal);
        }
      }
      for(const m of both)box(m*(bw*.5-.061),.223,1.418,.037,.02,.644,light);
    }else{
      grille(f,0,1.389,j===1?2.206:2.744,.749);
      if(j===6)loop(k,f,1.916,.298,h-.091);
    }
  }
  for(const m of both)box(m*1.184,.098,2.401,.057,.177,.136,steel);
  box(0,.177,2.369,2.891,.179,.103,blackened);
  box(0,.249,2.366,2.786,.066,.069,light);
  if(i===0){
    box(0,.079,3.424,w-.043,.131,.128,barrier);
    if(j%2)grille(f,0,2.743,2.411,.485);
  }
}

function retainingWall(k){
  const skin=shutter(k.K);
  const west=[6.6,...k.north.filter(s=>s>6.6),104.86];
  const east=Array.from({length:12},(_,i)=>104.85+(i+1)*(196.75-104.85)/13);
  const spans=[],outline=[];
  let u=0;
  const segment=(a,v,b,w,face=true)=>{
    const d=Math.hypot(b-a,w-v);
    // The south face clips the raised kerb 18 cm before station 196.
    // Sample that break independently of the much wider column grid.
    const normal=[(w-v)/d,(a-b)/d];
    if(b===196){
      let x=a,z=v;
      for(const u of [195.52,195.823,195.946,196]){
        const t=v+(w-v)*(u-a)/(b-a);
        outline.push({edge:[x,z,u,t],normal});
        x=u;z=t;
      }
    }else outline.push({edge:[a,v,b,w],normal});
    if(face)spans.push([a,b,v,w]);
  };
  const row=(arr,fn)=>{
    for(let n=1;n<arr.length;n++){
      const a=arr[n-1],b=arr[n];
      segment(a,fn(a),b,fn(b));
    }
  };
  row(west,()=>16.8);
  segment(104.86,16.8,104.86,17,false);
  row([104.86,...east.filter(s=>s<156),156],()=>17);
  row([156,...east.filter(s=>s>156),196],s=>17+(s-156)*.6);
  // Intersect the two offset faces at each change of direction.
  // The 20 cm return at the deck joint needs both mitred corners.
  const joint=(a,b)=>{
    if(!a||!b)return (a||b).normal;
    const [x,z]=a.normal,[v,w]=b.normal,d=1+x*v+z*w;
    return [(x+v)/d,(z+w)/d];
  };
  for(const [j,e] of outline.entries()){
    u+=wallStrip(k,skin,...e.edge,u,.19,joint(outline[j-1],e),joint(e,outline[j+1]));
  }
  for(let i=0;i<3;i++){
    for(let a=0;a<spans.length;a+=4){
      const last=Math.min(a+3,spans.length-1),[s,,v]=spans[a],[,t,,w]=spans[last];
      k.detail(i,'파미에 '+(i+1)+'층 남측 옹벽 '+(a/4+1),()=>{
        for(let j=a;j<=last;j++)fittings(k,i,j,...spans[j]);
      },true,k.rect(s-.263,v-.743,t+.263,w+.143));
    }
    const returns=[-1.069,5.021,10.944,16.794,22.674,28.588,34.291,40.158];
    for(const [start,end] of [[0,3],[3,7]]){
      k.detail(i,'파미에 '+(i+1)+'층 회차 끝단 '+(start?2:1),()=>{
        for(let j=start;j<end;j++)returnEdge(k,i,j,returns[j],returns[j+1]);
      },true,k.rect(195.513,returns[start]-.268,196,returns[end]+.261));
    }
    if(i!==2)k.detail(i,'파미에 '+(i+1)+'층 서측 설비',()=>westFace(k,i),true,k.rect(10.48,.423,11.14,5.42));
  }
}

export function garageDecks(deck,poly){
  const k=garageKit(deck,poly),{K,level,clear,floor}=k;
  K.slab(poly,0,{mat:floor,under:ribs,thick:.18});
  K.slab(poly,5,{mat:floor,under:ribs,thick:.32,holes:[parkingOpening(deck,0)]});
  K.slab(poly,9,{mat:floor,under:ribs,thick:1,holes:[parkingOpening(deck,1)]});
  parkingFlight(deck,0);
  parkingFlight(deck,1);
  // Short occlusion volumes end at the stair stringers. Preserve all
  // openings when looking diagonally through the open north edge.
  for(const [i,h] of [[0,5],[1,9],[2,12.6]]){
    const holes=[parkingOpening(deck,i)];
    K.occludingSlab({poly,holes,wholePlaceOnly:true,y:h,eyeMin:level[i]+.333,eyeMax:level[i]+clear[i]-.097});
  }
  for(let i=0;i<3;i++){
    edgeFrame(k,i);
    for(let n=0;n<3;n++){
      const a=n*35,b=n===2?104.989:a+35;
      k.detail(i,'파미에 '+(i+1)+'층 북측 보와 기둥 '+(n+1),()=>facade(k,i,a,b),true,k.rect(a,-.136,b,9.236));
    }
  }
  extensionFrame(k);
  retainingWall(k);
  westServices(k);
  parkingEquipment(k);
  exposedServices(k);
  return k;
}

