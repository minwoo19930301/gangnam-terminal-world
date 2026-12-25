import {FA,FB,upperPoint as P} from './_familleUpperPlan.js';
import {familleY} from './famille_grade.js';
import {bayFrame,finishes,bronze,brushed,gold,opal,galleryGlazing} from './_familleCraft.js';

// One opening shared by the 1F paving and the two B1 ceiling finishes.
// Do not rotate, widen or move the registered station end of the flight.
const top=24.6,foot=39.6,centre=16.7,width=2.7,half=width/2;
export const crossing=[32.7,35.35];
const span=(a,b)=>[P(a,centre-half),P(b,centre-half),P(b,centre+half),P(a,centre+half)];
export const familleSubwayWell=span(top,foot);

const side=[-1,1],pi=Math.PI,R=Math.atan2(FB,FA);
const iron={color:0x2c302e,gloss:.43},matte=0x48433d;
const cove={tex:'emit',color:0xfff9e9},ink={color:0x272e2a,gloss:.23};
const bright={color:0xcaab72,gloss:.44},enamel={color:0x476122,gloss:.28};
function granite(K){
  let seed=4412;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tex=K.texture('famStreetGranite',512,256,(g,w,h)=>{
    g.fillStyle='#b1a99b';g.fillRect(0,0,w,h);
    for(let j=0;j<18321;j++){
      const x=w*rand(),y=h*rand(),size=1+rand()**4*3;
      g.fillStyle=j%3===0?'rgba(52,47,37,.23)':'rgba(255,251,232,.34)';
      g.fillRect(x,y,size,size*.47+.28);
    }
    g.fillStyle='#847e74';g.fillRect(0,0,1.84,h);g.fillRect(256,0,1.58,h);
    g.fillStyle='#d7d0c7';g.fillRect(2,0,1.23,h);g.fillRect(258,0,.93,h);
  },[1.35,.47]);
  return {tex,gloss:.175};
}
const stepEdge={color:0x484138,gloss:.173};
const white=0xf2ecdc;
const xyz=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z];};

// Low stone curb, clear pane, wrought iron oval balusters and stepped caps.
// The opening above the stair remains visible between the gallery and bridge.
function guard(K,rod,a,b,stone){
  const [x,z]=P(...a),[u,v]=P(...b);
  const L=Math.hypot(u-x,v-z);
  const count=Math.round(L/.57),centres=L/count;
  const f=bayFrame(K,(x+u)/2,(z+v)/2,0,Math.atan2(z-v,u-x));
  f.box(0,0,.007,L,.151,.103,stone,true);
  f.box(0,0,.102,L,.153,.028,bronze);
  f.box(0,0,.133,L,.027,.86,galleryGlazing(K),true);
  f.box(0,0,.133,L,.068,.05,iron);
  f.box(0,0,.964,L,.066,.053,iron);
  f.box(0,0,1.007,L,.099,.043,bronze);
  f.box(0,0,1.05,L+.04,.128,.061,ink);
  for(let j=0;j<=count;j++){
    const t=-L/2+centres*j;
    const pier=j===0||j===count||j%3===0;
    f.box(t,0,.078,pier?.071:.024,pier?.075:.035,1.008,iron);
    if(pier){
      f.box(t,0,.095,.091,.11,.157,iron);
      f.box(t,0,.231,.095,.108,.028,gold);
      f.box(t,0,.876,.104,.106,.089,iron);
      f.box(t,0,.91,.111,.118,.025,bright);
    }
  }
  const p=(t,y)=>f.xyz(t,0,y);
  for(let j=0;j<count;j++){
    const t=-L/2+centres*(j+.5),r=centres*.377;
    for(const m of side)f.box(t+m*r,0,.389,.019,.023,.368,iron);
    for(const m of side)for(let i=0;i<6;i++){
      const pt=j=>p(t+r*Math.cos(pi*j/6),m>0?.758+.197*Math.sin(pi*j/6):.389-.197*Math.sin(pi*j/6));
      rod(pt(i),pt(i+1),.021,iron);
    }
  }
}

function tactile(K){
  const warn=K.texture('famille-stair-dots',128,128,(g,w,h)=>{
    g.fillStyle='#d6aa3d';g.fillRect(0,0,w,h);
    g.fillStyle='#f7d178';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);
    g.fillStyle='#a07525';g.fillRect(0,h-1,w,1);g.fillRect(w-1,0,1,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      for(const [d,r,c] of [[1.38,9.82,'#996f25'],[0,9.62,'#e5b943'],[-1.6,7.39,'#fcd26b'],[-3.8,3.12,'#ffe19b']]){
        g.fillStyle=c;g.beginPath();g.arc(16+32*i+d,16+32*j+d,r,0,2*Math.PI);g.fill();
      }
    }
  },[.3,.3]);
  return (u,h)=>{
    const f=bayFrame(K,...P(u,centre),h,R);
    f.box(0,0,.005,.316,2.406,.014,warn);
    for(const n of side)f.box(.175*n,0,.005,.019,2.42,.016,brushed);
  };
}

function threshold(K,u,base,lower){
  const f=bayFrame(K,...P(u,centre),base,R+pi/2);
  const other=bayFrame(K,...P(u,centre),base,R-pi/2);
  const {limestone}=finishes(K);
  const y=lower?2.261:2.387;
  // Piers sit astride the well, outside the original 2.70 m clear ribbon.
  for(const m of side){
    f.box(m*1.446,0,.012,.176,.289,y+.419,lower?bronze:limestone);
    f.box(m*1.446,0,.012,.184,.351,.201,matte);
    f.box(m*1.446,0,.213,.188,.377,.038,gold);
    f.box(m*1.446,.142,.231,.118,.091,y-.168,iron);
    f.box(m*1.446,.193,.51,.054,.033,y-.691,cove);
    f.box(m*1.446,0,y-.073,.243,.373,.122,bronze);
    f.box(m*1.446,0,y+.279,.249,.402,.189,iron);
    f.box(m*1.446,0,y+.436,.278,.433,.077,gold);
    f.box(m*1.446,0,y+.508,.319,.489,.102,iron);
    if(!lower){
      f.box(m*1.446,0,y+.608,.148,.274,3.698-y-.602,limestone);
      f.box(m*1.446,0,3.504,.274,.371,.2,white);
    }
  }
  f.box(0,0,y-.035,2.921,.293,.602,iron);
  f.box(0,0,y+.531,3.112,.344,.073,bronze);
  f.box(0,0,y+.592,3.18,.363,.033,gold);
  f.box(0,0,y-.043,2.942,.297,.026,bronze);
  f.box(0,0,y-.064,2.626,.128,.022,cove);
  for(const [which,front] of [[f,true],[other,false]]){
    const reverse=!front;
    which.box(0,.152,y+.014,2.729,.048,.476,front?enamel:0x2e4740);
    which.box(0,.182,y+.016,2.742,.031,.023,gold);
    which.box(0,.183,y+.473,2.739,.025,.024,gold);
    const h=y+.265;
    if(reverse)which.sign(lower?'↑  파미에스테이션 1층':'↑  파미에스테이션',0,.196,h,2.501,.207);
    else{
      which.sign(lower?'7호선 타는 곳  →':'고속터미널역  7호선  ↓',-.018,.197,h,2.478,.209);
    }
  }
}

export function buildFamilleSubway(K,rod) {
  const B1=K.LEVELS.B1-familleY,stone=granite(K);
  const {limestone}=finishes(K);
  const box=(u,v,y,w,d,h,mat,solid=false)=>{
    const [x,z]=P(u,v);
    K.box({x,z,y,w,d,h,rotY:R,mat,solid});
  };
  K.groundHole(familleSubwayWell);
  const a=31.781,b=33.231,mid=B1*15/27;
  // 15 + 12 equal rises, with a real 1.45 m landing. The crosswalk
  // underside sits 2.37 m above the landing, including the stone trim.
  const flights=[[top,a,0,mid],[b,foot,mid,B1]];
  for(const [u0,u1,y0,y1]of flights){
    K.stairs(...P(u0,centre),...P(u1,centre),{
      ya:y0,yb:y1,w:width,mat:stone,sideMat:stepEdge,nosing:stepEdge,rails:false
    });
  }
  K.slab(span(a,b),mid,{mat:stone,under:stepEdge,thick:.154});
  const course=[[top,0],[a,mid],[b,mid],[foot,B1]];
  const lift=u=>u<=a?mid*(u-top)/(a-top):u<=b?mid:mid+(u-b)*(B1-mid)/(foot-b);
  for(const m of side){
    const v=centre+m*(half+.075);
    // The walking boundary is always the stone wall or the above-floor guard.
    K.wall(...P(top,v),...P(foot,v),B1,-.001,{mat:limestone,thick:.161});
    for(const [lo,hi] of [[top,crossing[0]],[crossing[1],foot]])
      guard(K,rod,[lo,v],[hi,v],stone);
    const edge=centre+m*(half-.034),hand=edge-m*.143;
    for(let j=0;j<course.length-1;j++){
      const [x,y]=course[j],[next,h]=course[j+1];
      const run=(off,centreV,r,mat)=>rod(xyz(x,centreV,y+off),xyz(next,centreV,h+off),r,mat);
      run(.28,edge,.093,stepEdge);
      run(.339,edge,.025,gold);
      run(.938,hand,.063,iron);
      run(.964,hand,.024,brushed);
      run(.665,hand,.041,bronze);
    }
    // Handrail turning down into each end plate and support brackets at
    // intervals. The light wells follow the pitch of the nearest flight.
    for(const [u,y]of [course[0],course.at(-1)]){
      box(u,hand,y+.126,.067,.067,.811,iron);
      box(u,hand,y+.157,.093,.089,.146,bronze);
      box(u,hand,y+.011,.165,.154,.124,brushed);
      box(u,hand,y+.917,.087,.086,.062,gold);
    }
    for(let i=1;i<12;i++){
      const x=top+i*(foot-top)/12,y=lift(x);
      box(x,(hand+edge)/2,y+.623,.047,.176,.052,bronze);
      box(x,hand,y+.615,.033,.041,.304,iron);
      box(x,edge,y+.541,.123,.102,.221,brushed);
      if(i%2===0){
        const v0=centre+m*(half-.019);
        box(x,v0,y+1.359,.814,.092,.144,bronze);
        box(x,v0-.058*m,y+1.388,.739,.033,.091,cove);
        box(x,v0-.062*m,y+1.464,.815,.055,.042,gold);
      }
    }
  }
  K.wall(...P(top-.08,centre-half),...P(top-.08,centre+half),B1,-.004,{mat:limestone,thick:.16});
  K.wall(...P(foot,centre-half),...P(foot,centre+half),B1+2.847,-.003,{mat:limestone,thick:.169});
  guard(K,rod,[foot,centre-half-.073],[foot,centre+half+.073],stone);
  // The bridge has its own deck. Remove duplicate slab finish and leave a
  // continuous level strip between the two commercial galleries.
  K.slab(span(...crossing),0,{mat:limestone,under:white,thick:.184});
  for(const u of crossing){
    guard(K,rod,[u,centre-half-.073],[u,centre+half+.073],stone);
    box(u,centre,-.207,.143,width,.043,bronze);
    box(u,centre,-.22,.068,width-.224,.021,cove);
  }
  for(const v of [centre-1.144,centre+1.144])box((crossing[0]+crossing[1])/2,v,-.203,2.577,.061,.021,opal);
  for(const m of side){
    const u=34.025+m*1.063;
    box(u,centre,.009,.059,width,.011,bronze);
    box(u-m*.053,centre,.009,.017,width,.011,gold);
  }
  threshold(K,top+.064,0,false);
  threshold(K,foot+.019,B1,true);
  const warn=tactile(K);
  warn(top-.472,0);warn(foot+.451,B1);
  warn(a+.28,mid);warn(b-.284,mid);
  K.zone({name:'파미에스테이션',floor:'1F',sub:'지하철 7호선 연결 계단',
    poly:span(22,foot),y0:B1/2+.3,y1:1.1,priority:21,streetAccess:false});
  K.zone({name:'파미에스테이션',floor:'1F',sub:'청담미역 방면 연결통로',
    poly:span(...crossing),y0:0,y1:3.7,priority:22,streetAccess:false});
}
