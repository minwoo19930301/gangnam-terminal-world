// Roof access shared by the west dining hall and the Honam balcony.
// The two upper doors and both cuts must stay put: the roof parking plan
// and the night grid are laid out against their outer structural faces.
import {terminalRotation as R,terminalPoint as P} from './sweet-park-plan.js';
import {bronze,gold,brushed,blackened,opal,walnut} from './_familleCraft.js';

const both=[-1,1],S=R,N=R+Math.PI,W=R-Math.PI/2,E=R+Math.PI/2;
const rectangle=(s,t,a,b)=>[P(s,t),P(a,t),P(a,b),P(s,b)];
const run=6.7,up=4,rise=up/24,step=run/24;
const paint=0xe7e3d8;
const concrete={tex:'concrete',color:0xc5c2ba,scale:[2.61,2.61]};
const panel={color:0x806f56,gloss:.33},dark={color:0x353936,gloss:.46};
const foot={color:0x766854,gloss:.43},steel={color:0xb4b1a6,gloss:.6};
const mustard=0xd6ac62;
const tint={tex:'glass',color:0x98b6ad};
const accent=c=>c.west?0x405951:0x2e455b;
const brick=c=>c.west?'ccFamBuffBrick':c.k.limestone;
const metal=c=>c.west?bronze:brushed;
const railing=c=>c.west?walnut:dark;

function stairBody(c){
  const {k,s,t}=c,{K,Y,xyz,beam}=k;
  K.stairs(...P(s,t),...P(s+run,t),{w:2.2,ya:Y,yb:Y+up,
    mat:k.marble,nosing:foot,sideMat:concrete,rails:false});
  // The profiled treads rest on a solid masonry spandrel.
  // Keep the cheek closed to lateral entry under the flight.
  for(const m of both){
    const z=t+m*1.115;
    for(let j=0;j<12;j++){
      const a=s+j*step*2,b=s+(j+1)*step*2;
      K.phys.addWall(...P(a,z),...P(b,z),Y,Y+(j+1)*rise*2+1.08,.048,'centralcity');
    }
    const slab=0.049;
    const plane=(x,h)=>xyz(s+x,z+m*slab,h);
    const n=[m*Math.cos(R),0,-m*Math.sin(R)];
    const u=[0,0],v=[run*.594,0],w=[run*.594,(up+.178)*.594],q=[0,.178*.594];
    K.quad(brick(c),[plane(0,0),plane(run,0),plane(run,up+.178),plane(0,.178)],n,[u,v,w,q]);
    const line=(a,b,y,d,mat,off=0)=>beam(xyz(s+a,z+m*off,y+a*up/run),
      xyz(s+b,z+m*off,y+b*up/run),d,mat);
    line(0,run,.192,.131,metal(c));
    line(0,run,.146,.065,gold,.065);
    line(.008,run,.986,.074,railing(c),-.078);
    line(.009,run,.911,.027,metal(c),-.078);
    for(let j=0;j<=8;j++){
      const u=j*run/8,h=j*up/8;
      const post=k.frame(s+u,z-m*.043);
      post.box(0,0,.158+h,.058,.055,.819,metal(c));
      post.box(-m*.03,0,.874+h,.105,.077,.063,steel);
      post.box(0,0,.164+h,.092,.104,.129,foot);
      if(j===8)continue;
      // Glass between posts follows the slope and leaves a cleaning gap.
      const a=u+.033,b=u+run/8-.033;
      const pane=(x,y)=>xyz(s+x,z-m*.043,x*up/run+y);
      for(const side of both)K.quad(tint,[pane(a,.264),pane(b,.264),pane(b,.85),pane(a,.85)],n.map(x=>x*side));
    }
    const b=k.frame(s,z-m*.122);
    b.box(0,-.165,.96,.074,.338,.071,railing(c));
    b.box(0,-.294,.761,.074,.066,.214,railing(c));
    b.box(0,run+.135,up+.96,.074,.356,.071,railing(c));
    b.box(0,run+.276,up+.769,.074,.06,.222,railing(c));
  }
  // Real upper plate cut in centralcity.js. Keep its lower lip visible
  // from the flight and shield each free edge from the roof landing.
  for(const m of both){
    k.box(s+3.25,t+1.186*m,3.602,6.91,.066,.387,paint);
    k.box(s+3.234,t+1.17*m,3.607,6.825,.061,.048,dark);
  }
  k.box(s-.186,t,3.609,.075,2.305,.385,paint);
  k.box(s-.177,t,3.597,.062,2.312,.05,dark);
  const fence=(s0,t0,rot,length,count)=>{
    const f=k.frame(s0,t0,rot,up);
    f.box(0,0,0,length,.119,.108,foot,true);
    f.box(0,0,1.028,length,.092,.068,railing(c));
    for(let j=0;j<=count;j++){
      const x=(j/count-.5)*length;
      f.box(x,0,0,.063,.061,1.033,metal(c));
      f.box(x,0,.098,.078,.077,.087,foot);
      if(j===count)continue;
      f.box(x+length/count*.5,0,.108,length/count-.026,.029,.921,tint,true);
    }
  };
  for(const m of both)fence(s+3.247,t+1.229*m,E,6.896,7);
  fence(s-.199,t,S,2.46,3);
}

function lowerDetail(c){
  const {k,s,t}=c;
  // The exposed triangular cheek reads as a stepped masonry plinth.
  for(const m of both){
    const f=k.frame(s,t+m*1.168,m>0?E:W);
    f.box(-m*run/2,.024,0,run,.07,.111,foot);
    for(let j=1;j<8;j++){
      f.box(-m*j*run/8,.007,.108,.019,.028,.5*j-.067,brushed);
    }
    for(const j of [4,10,16,22]){
      const x=-m*(j+.5)*step;
      f.box(x,.025,.222,.248,.078,.137,metal(c));
      f.box(x,.069,.251,.172,.031,.058,opal);
    }
    f.box(-m*4.832,.034,1.133,2.711,.114,.683,metal(c));
    f.box(-m*4.832,.103,1.166,2.649,.04,.617,accent(c));
    f.sign((m===1?'←  ':'')+'옥상 주차장'+(m===-1?'  →':''),-m*4.832,.135,1.589,2.46,.253);
    f.sign('R   /   PARKING',-m*4.832,.135,1.304,1.991,.158,'#e9d8b1');
    // Cove light and low-level stripe on the walking face.
    const a=k.xyz(s,t+m*1.013,.146),b=k.xyz(s+run,t+m*1.013,up+.146);
    k.beam(a,b,.036,opal);
  }
  for(let i=0;i<24;i++){
    const f=k.frame(s+(i+.5)*step,t);
    f.box(0,-.054,rise*(i+1)+.004,2.011,.016,.0025,foot);
    if(i%4===0){
      for(const m of both){
        f.box(m*.836,-step/2-.006,rise*i+.042,.153,.023,.072,dark);
        f.box(m*.836,-step/2-.021,rise*i+.061,.107,.015,.031,opal);
      }
    }
  }
  const f=k.frame(s-.205,t,N);
  f.box(0,.727,3.398,3.208,1.695,.16,paint);
  f.box(0,.383,3.33,2.74,.129,.082,metal(c));
  f.box(0,.389,3.314,2.611,.085,.042,opal);
  for(const m of both){
    f.box(m*1.333,.086,0,.255,.241,3.417,brick(c));
    f.box(m*1.333,.086,0,.281,.282,.196,foot);
    f.box(m*1.333,.22,.895,.146,.062,1.199,metal(c));
    f.box(m*1.333,.259,.928,.075,.032,1.125,opal);
  }
  f.box(0,.076,2.689,2.897,.167,.48,accent(c));
  f.box(0,.079,2.697,2.911,.198,.032,metal(c));
  f.sign('R     옥상 주차장   ↑',0,.171,2.933,2.54,.269);
}


function cover(c){
  const {k,K,z0,z1,a,b,entry,th}=c;
  const D=b-a,L=z1-z0,sc=(a+b)/2,tc=(z0+z1)/2;
  const wall=(s,t,s1,t1,mat,gap,thick=.5)=>{
    K.wall(...P(s,t),...P(s1,t1),9,12,{thick,mat,mat2:paint,
      openings:gap?[{at:gap,w:2.4,y0:9,y1:11.4}]:[]});
  };
  // Four independent jambs preserve the deep roof-entry reveal.
  wall(a,z0+th/2,b,z0+th/2,concrete,0,th);
  wall(b,z1-th/2,a,z1-th/2,concrete,0,th);
  wall(a+.25,z1-th,a+.25,z0+th,concrete,0);
  wall(b-.25,z0+th,b-.25,z1-th,concrete,entry-z0-th);
  const top=k.frame(sc,tc,S,4);
  top.box(0,0,3,L+.288,D+.316,.263,concrete);
  top.box(0,0,3.221,L+.331,D+.365,.11,foot);
  top.box(0,0,3.306,L+.144,D+.152,.105,steel);
  top.box(0,0,3.397,L-.377,D-.368,.02,dark);
  K.phys.addCeiling(rectangle(a+.347,z0+.284,b-.347,z1-.284),12,{});
  for(const m of both){
    // A narrow parapet conceals the waterproof membrane from road level.
    top.box(m*(L*.5-.101),0,3.387,.186,D-.121,.263,foot);
    top.box(m*(L*.5-.101),0,3.621,.219,D-.057,.062,steel);
    top.box(0,m*(D*.5-.101),3.387,L-.333,.181,.263,foot);
    top.box(0,m*(D*.5-.101),3.621,L-.293,.211,.062,steel);
  }
  // Enclose, but do not fill, the floor opening.
  const floor=rectangle(a+.494,z0+th-.008,b-.499,z1-th+.008);
  K.hpoly(k.limestone,floor,9.014,true,[rectangle(c.s-.201,c.t-1.201,c.s+run,c.t+1.201)],R);
}

function roofCladding(c){
  const {k,z0,z1,a,b,entry,west}=c,D=b-a,L=z1-z0,sc=(a+b)/2,tc=(z0+z1)/2;
  const facing=(f,w,n,gap=null)=>{
    const pitch=(w-.035)/n;
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*pitch;
      if(gap!==null&&Math.abs(x-gap)<1.201+pitch*.5)continue;
      f.box(x,.036,.174,pitch-.019,.08,2.782,concrete);
      f.box(x,.067,.072,pitch-.011,.107,.145,foot);
      f.box(x,.071,2.757,pitch-.015,.091,.114,foot);
    }
    f.box(0,.033,2.909,w+.184,.19,.113,metal(c));
  };
  if(west)facing(k.frame(sc,z1,E,4),D,10);
  facing(k.frame(sc,z0,W,4),D,10);
  facing(k.frame(a,tc,N,4),L,7);
  facing(k.frame(b,tc,S,4),L,8,entry-tc);
  // Honam's east face adjoins the podium. Keep that side within the
  // demising wall instead of opening up a new exterior walk.
  for(const m of both){
    if(!west&&m===1)continue;
    const f=k.frame(sc,m===1?z1:z0,m===1?E:W,4);
    for(const x of [-3.047,.046,3.129]){
      f.box(x,.106,.859,1.967,.157,1.288,dark);
      f.box(x,.216,.806,2.066,.29,.085,steel);
      for(let j=0;j<12;j++)f.box(x,.199,.933+.097*j,1.862,.137,.042,brushed);
      for(const sign of both)f.box(x+sign*.954,.21,.888,.063,.094,1.239,metal(c));
    }
    for(const sign of both){
      f.disk(sign*(D*.5-.334),.19,.072,.061,3.083,steel,8);
      for(const y of [.15,1.7,2.83])f.disk(sign*(D*.5-.334),.19,y,.075,.053,foot,8);
    }
  }
}

function portal(c){
  const {k,b,entry,west}=c,f=k.frame(b,entry,S,4);
  const g=k.frame(b-.507,entry,N,4);
  const ht=2.382;
  for(const side of both){
    f.box(side*1.287,0,0,.186,.569,ht,metal(c));
    f.box(side*1.225,.302,.029,.082,.093,ht,dark);
    f.box(side*1.348,.302,.148,.037,.091,ht-.129,gold);
    f.box(side*1.294,.361,.89,.118,.113,.197,blackened);
    f.box(side*1.294,.426,.911,.062,.027,.113,opal);
    f.box(side*1.164,-.207,0,.072,.107,ht,steel);
    f.box(side*1.279,.299,0,.261,.237,.148,dark);
    f.box(side*1.329,.197,2.476,.107,1.642,.083,metal(c));
    f.box(side*1.304,.931,2.456,.198,.153,.167,metal(c));
    f.box(side*1.304,.931,2.412,.117,.099,.072,opal);
  }
  f.box(0,-.197,2.325,2.412,.321,.132,metal(c));
  f.box(0,.687,2.557,3.569,1.47,.093,metal(c));
  for(let q=-7;q<=7;q++)f.box(q*.217,.729,2.501,.091,1.298,.064,panel);
  f.box(0,1.419,2.429,3.611,.143,.383,accent(c));
  f.box(0,1.421,2.409,3.63,.16,.036,metal(c));
  f.sign(west?'2F   파미에스테이션   ↓':'2F   호남선 터미널   ↓',0,1.505,2.626,3.291,.254);
  f.box(0,-.057,.014,2.196,1.097,.014,dark);
  for(let i=-9;i<=9;i++)f.box(0,-.057+i*.051,.027,2.152,.016,.005,steel);
  g.box(0,.082,2.371,2.87,.23,.387,accent(c));
  g.sign('옥상 주차장   ↑',0,.21,2.565,2.513,.247);
  const side=entry+1.951;
  const p=k.frame(b,side,S,4);
  p.box(0,.127,.774,.844,.182,1.219,accent(c));
  p.sign('R',0,.238,1.542,.711,.591);
  p.sign('PARKING',0,.237,1.068,.738,.153);
  const v=k.frame(b-.5,side,N,4);
  v.box(0,.097,.778,.851,.137,1.381,metal(c));
  v.box(0,.168,.807,.803,.043,1.317,paint);
  v.sign(west?'파미에스테이션':'호남선 터미널',0,.202,1.868,.729,.151,'#2b3635');
  v.sign('R',0,.202,1.382,.619,.516,'#334435');
  v.box(0,.201,1.019,.686,.023,.026,metal(c));
}

function landing(c){
  const {k,z0,z1,a,b,entry,th,t,s}=c,sc=(a+b)/2,tc=(z0+z1)/2;
  const front=k.frame(sc,z1-th-.035,W,4),rear=k.frame(sc,z0+th+.033,E,4);
  // Continuous guide rail interrupted at the stair door. Recessed signs
  // use a separate mount, readable looking back toward the car deck.
  for(const f of [front,rear]){
    f.box(0,.019,0,b-a-.995,.043,.147,foot);
    f.box(0,.011,.746,b-a-.996,.065,.113,metal(c));
    f.box(0,.02,.821,b-a-.994,.083,.071,accent(c));
    f.box(0,.037,.872,b-a-.994,.11,.029,gold);
    f.box(0,.02,2.756,b-a-.994,.096,.145,metal(c));
    f.box(0,.054,2.747,b-a-.994,.154,.047,opal);
    const n=6,p=(b-a-.989)/n;
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*p;
      f.box(x,.031,.168,p-.014,.072,.544,k.reeds);
      f.box(x,.023,1.046,p-.037,.051,1.503,k.limestone);
    }
  }
  const f=k.frame(sc,tc,S,4);
  f.box(0,0,2.917,z1-z0-2*th-.064,b-a-1,.091,paint);
  for(let j=-3;j<=3;j++){
    f.box(0,j*1.411,2.885,z1-z0-2*th-.063,.033,.063,steel);
  }
  for(const m of both){
    f.box(m*1.563,0,2.753,.216,b-a-1,.167,metal(c));
    f.box(m*1.563,0,2.746,.161,b-a-1.038,.027,opal);
  }
  for(let j=-2;j<=2;j++){
    f.box(0,j*1.411,2.807,1.638,.276,.099,panel);
    f.box(0,j*1.411,2.779,1.553,.211,.082,opal);
  }
  const back=k.frame(a+.5,tc,S,4);
  back.box(0,.022,.016,z1-z0-th*2,.068,.141,foot);
  back.box(0,.029,1.094,z1-z0-th*2,.123,.116,accent(c));
  back.box(0,.039,1.246,z1-z0-th*2,.151,.044,gold);
  for(let m=-3;m<=3;m++){
    back.box(.784*m,.078,1.343,.765,.147,1.529,k.reeds);
  }
  back.box(t-tc,.232,1.527,2.143,.23,.957,accent(c));
  back.sign('2F   ↓',t-tc,.36,2.151,1.664,.382);
  back.sign(c.west?'파미에스테이션':'호남선 터미널',t-tc,.36,1.778,1.649,.206);
  // Ribbed paving occupies the two flat landings.
  for(const [s0,y] of [[s-.551,.017],[s+run+.448,4.025]]){
    const area=k.frame(s0,t,S,y);
    for(let i=-2;i<=2;i++){
      area.box(i*.333,0,0,.331,.323,.012,mustard);
      for(let q=-2;q<=2;q++)area.box(i*.333+q*.064,0,.011,.026,.282,.009,0xc79041);
    }
  }
}

function build(k,west){
  const c=west?
    {west,s:173,t:-94.6,a:170.7,b:182.3,z0:-97.5,z1:-89.3,th:.5,entry:-93.4}:
    {west,s:142.2,t:32.5,a:140.5,b:151.5,z0:30.7,z1:38.3,th:.4,entry:32.7};
  Object.assign(c,{k,K:k.K});
  const {K,s,t,a,b,z0,z1}=c;
  const name=west?'파미에스테이션':'호남선 터미널';
  stairBody(c);
  cover(c);
  const lift=rectangle(s-1.482,t-1.462,s+7.476,t+1.462);
  K.zone({place:west?'famille':'centralcity',name:name+' · 옥상 연결계단',floor:'2F',sub:'옥상 주차장',
    poly:lift,y0:4.85,y1:8.83,priority:8});
  const landingPoly=rectangle(a,z0,b,z1);
  K.zone({name:name+' · 옥상 계단실',floor:'R',sub:'옥상 주차장',poly:landingPoly,y0:8.83,y1:12.3,priority:7});
  K.detail({name:name+' · 2층 계단 디딤판과 벽등',floor:'2F',y0:5,y1:9.11,poly:lift,visualOnly:true},
    ()=>lowerDetail(c));
  K.detail({name:name+' · 옥상 출입구와 외벽',floor:'R',y0:9,y1:12.83,poly:landingPoly,visualOnly:true},
    ()=>{roofCladding(c);portal(c);landing(c);});
}

export function buildRoofFlights(k){
  build(k,true);
  build(k,false);
}

