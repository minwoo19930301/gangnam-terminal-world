// Terrace between the 2F family centre / academy and Starbucks. Preserve
// the common OSM vertices, both sills, and the vertical datums. Handrail,
// awning and stone profiles are fitted details.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {bayFrame,bronze,brushed,opal,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const side=[-1,1],pi=Math.PI,N=R+pi,S=R,E=R+pi/2,W=R-pi/2;
const dark={color:0x233a33,gloss:.373},green={color:0x315648,gloss:.43};
const oxide={color:0x54745f,gloss:.318};
const trim={color:0x83735c,gloss:.481},brass={color:0xaf935d,gloss:.532};
const brassDark={color:0x594839,gloss:.31};
const wood={tex:'wood',color:0x865335,scale:[1.51,1.51]};
const warm={tex:'emit',color:0xffe0a9},milk={tex:'emit',color:0xfff2d6};
const brick='ccFamBuffBrick';
const s0=206.55,s1=210.25,mid=208.4,heel=36.35,head=26.2,run=heel-head;
const top=9.6,level=5,rise=top-level,levels=Math.round(rise/.17);
const quad=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];

export function terraceFinish(K){
  const granite=K.texture('famGardenFlamed',768,512,(g,w,h)=>{
    const rand=K.rand(70141);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const x=i*256,z=j*256;
      g.fillStyle=['#cac2b5','#c8beb3','#c7beb0','#cbc1b0','#c8c1b7','#d1c7b7'][2*i+j];
      g.fillRect(x,z,256,256);
      for(let r=0;r<6376;r++){
        const a=x+rand()*256,b=z+rand()*256;
        g.fillStyle=r%2?'rgba(255,244,227,.32)':'rgba(82,79,70,.141)';
        g.fillRect(a,b,.49+rand()**2*3.71,.61+rand()**3*3.99);
      }
      for(let r=0;r<73;r++){
        const a=x+rand()*256,b=z+rand()*256;
        g.fillStyle='#8b796840';g.fillRect(a,b,1+14*rand(),.7);
      }
      g.fillStyle='#706659';g.fillRect(x,z,256,1.61);g.fillRect(x,z,1.61,256);
      g.fillStyle='#faf0d6';g.fillRect(x+1.61,z+1.61,254,1.3);g.fillRect(x+1.61,z+1.61,1.3,254);
    }
  },[2.201,1.467]);
  const clear=(id,colour,opacity)=>K.material(id,new K.THREE.MeshLambertMaterial({
    color:colour,transparent:true,opacity,depthWrite:false,side:K.THREE.DoubleSide}));
  clear('famCanopyA',0x8cbcac,.306);
  clear('famCanopyB',0xa2cdbd,.224);
  clear('famGardenFrit',0xb9cdca,.193);
  return {tex:granite,color:0xf8f7ef,gloss:.29};
}

export function gardenGuard(k,a,b,y){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(length<.051)return;
  const angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
  const f=bayFrame(k.K,(a[0]+b[0])/2,(a[1]+b[1])/2,y,angle);
  k.K.phys.addWall(...a,...b,y,y+1.11,.049,'centralcity');
  f.box(0,0,.013,length,.129,.129,dark);
  f.box(0,0,.128,length,.111,.044,trim);
  f.box(0,0,1.017,length,.083,.069,green);
  f.box(0,0,1.076,length,.107,.047,wood);
  f.box(0,0,.965,length,.046,.049,bronze);
  const count=Math.ceil(length/1.471),step=length/count;
  for(let j=0;j<=count;j++){
    const x=j*step-length/2;
    f.box(x,0,.045,.057,.087,.992,green);
    f.box(x,0,.049,.134,.161,.163,brassDark);
    f.box(x,0,.902,.099,.113,.123,trim);
    if(j===count)continue;
    const u=x+.5*step;
    f.box(u,0,.184,step-.094,.025,.769,'famGardenFrit');
    f.box(u,0,.326,step-.092,.041,.035,oxide);
    for(const m of side)for(const v of [.241,.822])
      f.box(x+step*.5+m*(step*.5-.079),0,v,.071,.073,.082,brushed);
  }
}

function stairSkins(k){
  const ps=P(1,0),p0=P(0,0);
  const sn=ps[0]-p0[0],cs=ps[1]-p0[1];
  const f=k.frame(mid,heel,W);
  const ht=v=>v/run*rise;
  for(const m of side){
    const s=mid+m*1.85;
    const at=(v,offset,d=.019)=>f.xyz(m*(1.85+d),v,ht(v)+offset);
    // Continuous running bond follows the wedge. Ground and stair
    // collision are aligned to both exterior faces from bottom to top.
    const face=(v,y)=>f.xyz(m*1.872,v,y);
    k.K.quad(brick,[face(0,-.018),face(run,-.018),face(run,rise+.111),face(0,.111)],
      [m*sn,0,m*cs],[[0,0],[run/1.04,0],[run/1.04,(rise+.111)/.52],[0,.111/.52]]);
    f.box(m*1.873,run/2,.031,.087,run,.116,trim);
    for(const [y,width,material,d]of [[.141,.149,green,.018],[.056,.027,warm,.089],
      [.223,.035,brass,.032],[1.011,.049,brassDark,.004],[1.073,.087,wood,.009],[.768,.034,oxide,.002]]){
      k.beam(at(0,y,d),at(run,y,d),width,material);
    }
    for(let i=0;i<levels;i++){
      const v=i*run/levels,end=(i+1)*run/levels,top=ht(end);
      k.K.phys.addWall(...P(s,heel-v),...P(s,heel-end),level-.017,level+top+1.077,.058,'centralcity');
      f.box(1.693*m,(v+end)/2,top+.002,.131,end-v-.016,.007,trim);
      f.box(.859*m,v+.068,top+.001,1.516,.019,.005,brassDark);
      if(i%3===0)f.box(1.762*m,(v+end)/2,top+.009,.081,.177,.021,milk);
    }
    for(let i=0;i<=9;i++){
      const v=run*i/9;
      k.beam(at(v,.206),at(v,1.07),.061,dark);
      f.box(m*1.869,v,ht(v)+.229,.105,.134,.08,brass);
      f.box(m*1.869,v,ht(v)+.915,.079,.083,.083,trim);
      if(i===9)continue;
      const next=run*(i+1)/9;
      for(let j=1;j<=6;j++){
        const edge=v+(next-v)*j/7;
        k.beam(at(edge,.221),at(edge,1.012),.021,green);
      }
      k.beam(at(v,.283),at(next,.283),.031,oxide);
    }
  }
  // The end face is closed beneath the landing but open along the upper sill.
  k.K.phys.addWall(...P(s0,head),...P(s1,head),level-.022,top-.07,.083,'centralcity');
  const b=k.frame(mid,26.147,W);
  b.box(0,0,.024,3.776,.088,4.437,brick);
  b.box(0,.073,.083,3.742,.119,.14,trim);
  b.box(0,.062,3.522,3.776,.172,.207,green);
  b.box(0,.107,3.491,3.661,.159,.043,milk);
  b.box(0,.089,4.218,3.776,.193,.199,brassDark);
  for(let i=-4;i<=4;i++){
    b.box(i*.383,.049,3.764,.143,.131,.362,oxide);
    b.box(i*.383,.076,3.799,.057,.148,.216,trim);
  }
  for(const m of side){
    const x=m*1.554;
    b.box(x,.076,.077,.233,.164,3.502,dark);
    b.box(x,.163,.14,.118,.105,3.311,oxide);
    b.box(x,.199,.99,.119,.109,1.477,opal);
    for(const y of [1.016,1.734,2.403])b.box(x,.272,y,.173,.084,.084,brass);
  }
  b.box(0,.082,1.264,2.427,.167,1.235,brassDark);
  b.box(0,.131,1.309,2.351,.112,1.153,brass);
  b.box(0,.174,1.346,2.273,.078,1.078,dark);
  b.sign('파미에스테이션',0,.222,2.139,1.96,.249,'#ffedc9');
  b.sign('2F    정원',0,.222,1.808,1.41,.223,'#faf4e8');
  b.sign('FAMILLE  STATION',0,.222,1.516,1.626,.116,'#d7c09e',{font:'serif'});
  b.box(0,.321,.068,2.471,.491,.583,green,true);
  b.box(0,.344,.106,2.498,.457,.07,brass);
  b.box(0,.353,.602,2.542,.526,.06,brass);
  b.box(0,.372,.659,2.411,.449,.071,0x574034);
  for(let i=-2;i<=2;i++)leafSpray(k.K,b,k.beam,i*.463,.353,.705,.537+.093*Math.sin(i));
}

export function gardenFlight(k,tile){
  k.K.stairs(...P(mid,heel),...P(mid,head),{ya:level,yb:top,w:s1-s0,
    mat:tile,rails:false,sideMat:0xa39480,nosing:0x8c6745});
  stairSkins(k);
}


// The roof is divided into four cold-bent panes across each bay. The end
// rafters, underslung ties, brackets, drainage pipe and continuous gutter
// carry the shallow glazed roof along the wall of the classrooms.
export function gardenCanopy(k){
  const K=k.K;
  const section=[[202.568,3.641],[203.171,3.747],[203.966,3.764],
    [205.036,3.648],[206.116,3.399]];
  const first=19.091,end=36.967,n=10,step=(end-first)/n;
  for(let i=0;i<section.length;i++){
    const [s,h]=section[i];
    k.beam(k.xyz(s,first,h),k.xyz(s,end,h),i===0||i===4?.108:.047,green);
    if(i===4)break;
    const [b,y]=section[i+1],slope=(h-y)/(b-s);
    const l=Math.hypot(1,slope);
    const normal=[Math.sin(R)*slope/l,1/l,Math.cos(R)*slope/l];
    K.phys.addCeiling(quad(s,first,b,end),level+h,{heights:[level+h,level+y,level+y,level+h]});
    for(let j=0;j<n;j++){
      const lo=first+j*step,hi=lo+step;
      K.quad((i+j)%3?'famCanopyA':'famCanopyB',
        [k.xyz(s,lo,h),k.xyz(b,lo,y),k.xyz(b,hi,y),k.xyz(s,hi,h)],normal);
      const rod=(t,size,mat,r=0)=>k.beam(k.xyz(s,t,h+r),k.xyz(b,t,y+r),size,mat);
      rod(lo,.093,green);
      rod(lo,.051,oxide,.052);
      rod(lo+step*.5,.036,oxide);
      if(j===n-1)rod(hi,.097,green);
    }
  }
  const centre=(first+end)/2,len=end-first;
  const crown=k.frame(202.631,centre,S);
  crown.box(0,.017,3.451,len,.234,.265,green);
  crown.box(0,.123,3.375,len,.209,.119,dark);
  crown.box(0,.134,3.349,len,.107,.039,brass);
  const gutter=k.frame(206.034,centre,S);
  gutter.box(0,0,3.138,len,.18,.263,green);
  gutter.box(0,.102,3.215,len,.075,.171,oxide);
  gutter.box(0,.13,3.312,len,.084,.096,trim);
  gutter.box(0,-.061,3.103,len,.133,.079,dark);
  gutter.box(0,-.073,3.081,len,.061,.042,opal);
  for(let j=0;j<n;j++){
    const t=first+(j+.5)*step,x=t-centre;
    crown.box(x,.17,3.357,step-.054,.146,.116,oxide);
    crown.box(x,.179,3.325,step-.183,.094,.058,milk);
    const c=k.frame(206.014,t,S);
    for(const m of side){
      c.box(.672*m,-.027,3.113,.109,.141,.422,trim);
      c.box(.652*m,-.091,3.201,.088,.109,.169,dark);
    }
    // Slender perforated cross tie, below the double-curved reflective line.
    if(j%2)continue;
    const a=t-step/2+.068;
    k.beam(k.xyz(202.686,a,3.433),k.xyz(206.012,a,3.198),.077,dark);
    for(let i=1;i<=4;i++){
      const [s,h]=section[i-1];
      const [s1,h1]=section[i];
      const cross=3.433-(s-202.686)*.069;
      k.beam(k.xyz(s,a,h-.035),k.xyz(s1,a,cross-.061),.039,green);
      k.beam(k.xyz(s,a,cross),k.xyz(s,a,h-.027),.038,oxide);
    }
  }
  for(const i of [0,5,10]){
    const t=first+step*i;
    const v=i===0?.062:i===10?-.064:0;
    const f=k.frame(206.003,t+v,S);
    f.box(0,0,.076,.116,.124,3.231,green,true);
    f.box(0,.018,.035,.237,.229,.321,dark);
    for(const x of [-1,1]){
      f.box(x*.061,.044,.188,.052,.063,2.557,oxide);
      f.box(x*.063,-.047,.275,.041,.063,2.611,dark);
      if(i===0&&x<0||i===10&&x>0)continue;
      k.beam(f.xyz(0,0,2.198),f.xyz(x*.794,0,3.145),.081,green);
      k.beam(f.xyz(0,0,2.726),f.xyz(x*.507,0,3.143),.059,oxide);
    }
    for(const h of [.304,.453,2.114,2.277,3.068]){
      const size=h===3.068?.221:.177;
      f.box(0,0,h,size,size,.065,trim);
    }
    f.box(0,-.105,.774,.057,.049,1.266,opal);
    k.beam(f.xyz(0,0,2.273),f.xyz(0,-.906,3.422),.071,green);
    k.beam(f.xyz(0,0,2.642),f.xyz(0,-.521,3.265),.069,oxide);
    if(i!==5){
      f.disk(0,.14,.065,.049,3.254,trim,9);
      for(let j=0;j<4;j++)f.box(0,.139,.193+j*.931,.126,.142,.054,dark);
    }
  }
  // The original deck has two load-bearing piers below the public path.
  for(const t of [19.1,37.65]){
    const f=k.frame(205.7,t,S,-4.96);
    f.box(0,0,0,.531,.532,4.78,0xab9e8e,true);
    f.box(0,0,4.151,.642,.654,.612,green);
    f.box(0,0,4.615,.779,.779,.176,oxide);
    for(const m of side)f.box(0,.267*m,.111,.271,.047,3.981,0x837566);
  }
}

function terraceLamp(k,f,u){
  f.box(u,.009,.088,.123,.143,2.48,green);
  f.box(u,.002,.024,.233,.218,.361,dark);
  f.box(u,0,2.186,.194,.219,.102,brass);
  f.disk(u,0,2.297,.166,.049,bronze,10);
  f.disk(u,0,2.338,.137,.358,warm,12);
  f.disk(u,0,2.694,.191,.049,dark,11);
  for(let j=0;j<5;j++){
    const a=j*2*pi/5;
    f.box(u+Math.sin(a)*.144,Math.cos(a)*.144,2.321,.031,.028,.386,green);
  }
  vessel(k.K,f,u,0,2.711,.21,.166,[[1,0],[.866,.376],[.343,.899],[.107,1]],oxide,11);
}

export function terraceDetails(k){
  const f=k.frame(206.406,28.316,N);
  // A narrow stair cheek, coffee room to the right when climbing.
  f.box(0,0,.166,3.841,.094,.191,trim);
  for(const j of [-1,0,1]){
    const x=j*1.193;
    const y=rise*(heel-(28.316-x))/run;
    f.box(x,0,.118,.163,.148,y-.137,green);
    f.box(x,.063,.257,.047,.1,y-.34,brass);
    f.box(x,.062,.18,.236,.154,.16,dark);
  }
  // Bronze letters on a shared green sign, clear of the descending top.
  const g=k.frame(206.359,28.264,N);
  g.box(0,.024,1.187,3.531,.111,.887,brass);
  g.box(0,.069,1.224,3.461,.097,.811,dark);
  g.box(0,.104,1.962,3.321,.114,.077,bronze);
  g.box(0,.124,1.941,3.175,.103,.032,opal);
  g.sign('스타벅스     3F',0,.131,1.743,2.947,.287,'#f1e3c2');
  g.sign('STARBUCKS',0,.129,1.444,1.633,.126,'#f2dec0',{font:'serif'});
  // Flush paving bands along the two edges of the covered walk.
  for(const m of side){
    const s=204.171+m*1.346;
    k.box(s,28.159,.006,.097,17.829,.021,k.ceramic);
    k.box(s-m*.098,28.175,.014,.041,17.798,.018,trim);
    for(let i=0;i<17;i++)k.box(s+m*.056,19.568+i*1.048,.012,.036,.976,.021,brassDark);
  }
  // Set the low garden beds against the two outside rails, away from the
  // public line up the flight. At least 2.7 m remains between them.
  const stairs=k.frame(mid,25.2,E,rise);
  for(const m of side){
    const p=k.frame(mid+1.632*m,23.283,E,rise);
    p.box(0,0,.037,.352,2.815,.374,green,true);
    p.box(0,0,.356,.392,2.878,.067,trim);
    p.box(0,0,.419,.351,2.733,.027,0x45372c);
    for(let i=0;i<6;i++){
      const dt=i*.421-1.066;
      leafSpray(k.K,p,k.beam,0,dt,.429,.541+.121*Math.sin(i+.32*m));
    }
    terraceLamp(k,stairs,1.728*m);
    for(let i=0;i<5;i++){
      const t=22.93+i*.565;
      k.box(mid+m*1.262,t,rise+.006,.076,.538,.018,bead);
      k.box(mid+m*1.177,t,rise+.016,.033,.539,.014,brass);
    }
  }
  const near=k.frame(mid,37.006,S);
  for(const m of side){
    near.box(0,.194*m,.009,3.213,.092,.027,trim);
    near.box(0,.274*m,.013,3.217,.023,.019,brassDark);
  }
  for(let i=-13;i<=13;i++)for(let j=-1;j<=1;j++){
    const x=i*.107,z=.096*j;
    near.disk(x,z,.012,.022,.012,brushed,7);
    stairs.disk(x,z+.414,.012,.022,.012,brushed,7);
  }
}
const bead={color:0x725d48,gloss:.344};

