// Mezzanine from the lift-side bridge to the dining wing. Reuses the
// existing branch-specific Blender reception, DimDimSum dining furniture
// and meals. The old generic, fully enclosed restaurant is removed.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {bronze,blackened,brushed,opal,walnut,gold,contact,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI,S=R,N=R+pi,E=R+pi/2,W=R-pi/2;
const side=[-1,1];
const steel={color:0x292c2c,gloss:.48}, iron={color:0x454543,gloss:.35};
const cove={tex:'emit',color:0xffebbd},lamp={tex:'emit',color:0xffd593};
const bark={tex:'wood',color:0x654634,scale:[1.427,1.21]};
const boards={tex:'wood',color:0x98684c,scale:[2.467,2.117]};
const ash={tex:'wood',color:0xbd8e58,scale:[1.173,1.438]};
const oxblood=0x884837,porcelain=0xece8d9,bone=0xe6d9be;
const colors=[0x695345,0x788475,0x604951,0x444c5b,0xa48260,0xb2b1aa,0x616452,0x70635e];
const outfits=['knit','shirt','cardigan','blouse','suit'];
const poly=(s,t,a,b)=>[P(s,t),P(a,t),P(a,b),P(s,b)];
const span=43,bar=-26.5,middle=197.5;
const top=3.54;
const jar=[[.81,0],[1,.079],[.95,.57],[.761,.72],[.441,.792],[.357,.985],[.44,1]];
const coupe=[[.47,0],[.492,.19],[.831,.56],[1,.967],[.974,1]];
const tableT=(m,i)=>bar+m*(7.056+i*3.042);
function kit(k){
  const detail=(name,bounds,fn,visualOnly=false)=>k.K.detail({
    name,poly:poly(...bounds),floor:'1M',y0:5,y1:8.6,visualOnly},fn);
  return {...k,detail};
}
function customer(k,f,x,z,angle,i,sit=true){
  const {x:px,z:pz}=f.at(x,z);
  k.K.person(px,5.024,pz,{rotY:f.at(x,z).rotY+angle,sit,
    shirt:colors[i%colors.length],pants:i%3===1?0x4e4841:0x37383b,outfit:outfits[(i*3)%outfits.length]});
}
function order(k,name,s,t,r){
  const [x,z]=P(s,t);
  k.K.interact({x,y:5,z,r,shop:name,floor:'1M',label:name+' 직원에게 메뉴 문의'});
}
function plate(f,x,z,y,r,c=porcelain){
  f.disk(x,z,y,r*.75,.014,c,12);
  f.disk(x,z,y+.012,r,.018,c,15);
}
function napkin(f,x,z,y,m=1){
  f.box(x,z,y,.192,.091,.009,bone);
  for(const n of side){
    f.box(x+.016*m,z+n*.017,y+.009,.157,.008,.005,brushed);
    f.box(x-.071*m,z+n*.017,y+.011,.039,.017,.006,brushed);
  }
}
function tumbler(f,x,z,y,c){
  f.disk(x,z,y,.049,.113,0x9b8971,10);
  f.disk(x,z,y+.11,.041,.009,c,10);
  f.box(x+.02,z+.009,y+.099,.009,.009,.079,porcelain);
  f.disk(x-.009,z+.021,y+.116,.019,.01,0xe6c875,7);
}

// Half-round vault above the central aisle, with a short horizontal
// continuation over the upholstered booths on each side.
function loft(k){
  const {K,box,xyz,beam}=k;
  const z0=bar-span/2,z1=bar+span/2;
  const base=2.56,over=3.443,rad=3.938;
  const n=12;
  function point(j,t,dy=0){
    const a=pi*j/n;
    return xyz(middle-rad*Math.cos(a),t,base+(over-base)*Math.sin(a)+dy);
  }
  for(let j=0;j<n;j++){
    const a=(j+.5)*pi/n,radial=(over-base)*Math.cos(a),down=-rad*Math.sin(a);
    const magnitude=Math.hypot(radial,down);
    K.quad(j%2?0x493f38:0x52453d,[point(j,z0),point(j,z1),point(j+1,z1),point(j+1,z0)],
      [Math.sin(R)*radial/magnitude,down/magnitude,Math.cos(R)*radial/magnitude],
      [[0,0],[span,0],[span,1],[0,1]]);
  }
  // A paired row of track-mounted pins alternating with short star
  // clusters. Their warm cores face the tables and the walking surface.
  for(const m of side){
    box(middle+m*4.212,bar,base-.079,.57,span,.202,steel);
    box(middle+m*3.805,bar,base-.068,.302,span,.212,iron);
    box(middle+m*3.73,bar,base-.101,.072,span,.057,lamp);
    box(middle+m*1.441,bar,3.202,.082,span,.132,steel);
  }
  const cuts=side.flatMap(m=>[3.164,8.577,11.619,14.661,17.703,21.169].map(d=>bar+m*d));
  for(const t of cuts){
    for(let j=0;j<n;j++)beam(point(j,t,-.065),point(j+1,t,-.065),.124,steel);
    for(const m of side){
      box(middle+m*4.013,t,.05,.154,.157,base-.027,steel,true);
      box(middle+m*4.013,t,.027,.197,.209,.198,iron);
      box(middle+m*4.013,t,base-.57,.191,.198,.571,iron);
      box(middle+m*4.013,t,base-.572,.207,.203,.024,gold);
      const f=k.frame(middle+1.467*m,t);
      for(const j of side){
        f.disk(.209*j,0,2.981,.09,.238,steel,10);
        f.disk(.209*j,0,2.962,.071,.032,cove,10);
      }
    }
  }
  // Repeat one small constellation at each end of the tunnel so the point
  // lights read from the approach and from the dining room.
  for(const center of [-40.93,-32.972,-20.169,-12.131]){
    for(let i=0;i<17;i++){
      const t=center+Math.sin(i*2.39)*2.48,s=middle+.946*Math.cos(i*3.97);
      const f=k.frame(s,t),h=2.868+.178*Math.sin(i*2.73);
      f.disk(0,0,h,.011,3.452-h,steel,5);
      f.disk(0,0,h-.052,.042,.091,bronze,6);
      f.disk(0,0,h-.109,i%3?.042:.064,.082,i%3?cove:lamp,9);
    }
  }
  for(let i=0;i<17;i++){
    const a=pi/8*i;
    const d=.51+Math.sin(i*2.113)*.486;
    const f=k.frame(middle+Math.sin(a)*d,bar+Math.cos(a)*d);
    const h=3.064+.146*Math.sin(i*.822);
    f.disk(0,0,h,.009,3.371-h,iron,5);
    f.disk(0,0,h-.041,.043,.076,i%3?lamp:cove,7);
  }
}
function walls(k){
  // The railing and the M1 balcony floor belong to the main hall. The
  // restaurant opens onto that balcony along its full run.
  const {box,frame}=k;
  box(201.939,bar,0,.12,span,top,boards,true);
  for(const m of side)box(middle,bar+m*21.432,0,9,.133,top,bark,true);
  box(middle,bar,.004,8.88,span-.158,.018,boards);
  box(middle,bar,3.442,8.954,span-.143,.116,iron);
  box(193.142,bar,.005,.281,span-.137,.008,bronze);
  for(let j=0;j<10;j++){
    const f=frame(201.825,-45.852+j*4.29,N);
    f.box(0,0,.073,4.282,.21,2.619,bark);
    f.box(0,.112,.942,4.291,.061,.082,steel);
    f.box(0,.123,1.022,4.291,.082,.041,gold);
    for(let n=0;n<12;n++){
      f.box((n-5.5)*.354,.124,1.069,.341,.082,1.472,n%3?boards:walnut);
    }
    f.box(0,.159,2.343,4.294,.104,.168,steel);
    f.box(0,.209,2.318,4.291,.042,.052,lamp);
  }
  for(const m of side){
    const f=frame(middle,bar+m*21.349,m>0?W:E);
    f.box(0,.067,.024,8.578,.182,.178,blackened);
    f.box(0,.091,.884,8.551,.16,.082,bronze);
    for(let j=-5;j<=5;j++){
      f.box(j*.701,.103,.966,.652,.161,1.471,j%3===1?bark:boards);
    }
    f.box(0,.175,.967,4.243,.12,1.565,iron);
    f.box(0,.239,.997,4.13,.072,1.438,0x55372c);
    // A low relief of ridges, made from adjacent pieces of cut timber.
    for(let i=0;i<49;i++){
      const x=(i-24)*.082;
      const h=.083+.421*(1.002+Math.sin(i*.137+.143))+.17*Math.abs(Math.sin(i*.431));
      f.box(x,.289,1.041,.079,.071,h,ash);
      f.box(x,.323,1.041,.078,.077,h*.495,0x874c36);
      if(i%4===2)f.box(x,.331,1.055+h,.031,.027,.029,cove);
    }
    for(const n of side){
      const x=n*2.513;
      f.box(x,.113,1.286,.22,.318,.818,steel);
      f.box(x,.287,1.311,.147,.126,.764,opal);
    }
  }
}
function overhead(k,f,i){
  const h=2.109+(i%3)*.066;
  f.box(0,0,h+.182,.024,.024,.924,steel);
  f.disk(0,0,h+.133,.064,.129,metalFor(i),9);
  f.disk(0,0,h+.082,.139,.081,iron,13);
  f.disk(0,0,h+.037,.218,.063,steel,13);
  f.disk(0,0,h,.289,.054,metalFor(i),14);
  f.disk(0,0,h-.012,.251,.043,cove,13);
}
const metalFor=i=>i%3?steel:bronze;
function booth(k,f,m,i,occupied){
  const pos=m*.839;
  const seat=k.material(i%2?0x874633:0x6e3b31);
  f.box(pos,0,.034,.553,1.411,.365,bark,true);
  f.box(pos-m*.213,0,.056,.126,1.45,.087,steel);
  f.box(pos,0,.382,.563,1.422,.103,seat);
  f.box(pos+m*.211,0,.409,.146,1.409,.592,seat);
  f.box(pos+m*.216,0,.958,.168,1.43,.061,bark);
  for(let j=-3;j<=3;j++){
    f.box(pos+m*.123,j*.197,.505,.053,.183,.436,seat);
  }
  for(const q of side){
    if(occupied&(q>0?1:2))customer(k,f,pos-.034*m,q*.323,-m*pi/2+.097*q,i+(q>0?5:1));
  }
}

function meal(k,f,i){
  const y=.813;
  const steak=i%3!==1;
  const x=.057,z=-.179;
  if(steak){
    f.box(x,z,y,.427,.473,.028,0x764327);
    plate(f,x,z,y+.029,.211,iron);
    f.box(x-.019,z-.044,y+.055,.218,.143,.056,0x804324);
    for(let j=-2;j<=2;j++)f.box(x-.018+.043*j,z-.047,y+.109,.008,.147,.004,0x512714);
    for(let j=0;j<11;j++){
      const dx=.041*Math.sin(j*2.41),dz=.038*Math.cos(j*2.41);
      f.disk(x-.029+dx,z+.095+dz,y+.062+Math.floor(j/5)*.021,.032,.021,
        j%4===1?0xc77238:0x718447,6);
    }
    f.disk(x+.113,z+.084,y+.063,.046,.046,0x7e3930,10);
  }else{
    vessel(k.K,f,x,z,y,.207,.083,coupe,porcelain,14);
    f.disk(x,z,y+.073,.184,.024,0xe2ba73,13);
    for(let j=0;j<13;j++){
      const px=x+.122*Math.cos(j*2.463),pz=z+.103*Math.sin(j*2.463);
      f.box(px,pz,y+.094,.041,.022,.013,j%3?0xe2c785:0x789353);
    }
  }
  const a=-.118;
  plate(f,a,.287,y,.141,porcelain);
  f.box(a,.28,y+.028,.189,.107,.069,0x6c402d);
  f.box(a-.071,.281,y+.096,.037,.104,.018,0x976035);
  f.disk(a+.172,.367,y+.019,.061,.036,0xd2b889,8);
  for(const m of side){
    napkin(f,m*.301,.229,y,m);
    tumbler(f,m*.274,-.459,y,i%3?0x994d27:0x713e2b);
  }
}

function setTable(k,s,t,i){
  const f=k.frame(s,t);
  const guests=[3,1,4,0,13,0,1,12,7,4,6,0,5,2,9,3,4,0,6,11][i];
  contact(k.K,f,0,0,2.58,1.804,.027);
  f.box(0,0,.032,.537,.919,.061,steel);
  for(const m of side)f.box(0,.287*m,.069,.092,.123,.683,iron);
  f.box(0,0,.699,.598,1.274,.061,bark);
  f.box(0,0,.748,.863,1.484,.066,boards,true);
  for(const m of side)booth(k,f,m,i+(m===1?4:0),guests>>(m===1?2:0));
  if(guests)meal(k,f,i);
  else for(const m of side)napkin(f,.271*m,.311*m,.815,m);
  f.box(.074,.563,.814,.214,.091,.02,steel);
  f.box(.074,.562,.834,.163,.053,.172,oxblood);
  for(let j=0;j<3;j++)f.box(.074,.529,.888+j*.029,.089+j*.015,.011,.01,porcelain);
  overhead(k,f,i);
}


function barShell(k){
  // The reception GLB includes low side returns, kiosk and timber screen.
  // The original footprint covered only the front desk and two benches.
  // Keep the rear aisle clear and anchor the service face independently
  // of whether the optional customer-facing detail has finished loading.
  const hidden=(s,t,d,w,h)=>k.K.prism(poly(s-d/2,t-w/2,s+d/2,t+w/2),5,5+h,
    {side:false,top:false,bottom:false,walkTop:false});
  hidden(197.12,bar,.351,5.057,2.557);
  for(const m of side)hidden(196.408,bar+2.479*m,.847,.427,1.097);
  hidden(195.061,bar+2.083,.413,.468,.91);
  const f=k.frame(197.341,bar,S);
  f.box(0,0,.044,5.133,.072,2.508,bark);
  f.box(0,.044,.019,5.151,.161,.142,steel);
  f.box(0,.071,.942,5.172,.163,.083,ash);
  for(let i=-3;i<=3;i++){
    const x=i*.693;
    f.box(x,.067,.187,.652,.091,.717,boards);
    f.box(x,.124,.716,.163,.037,.028,brushed);
  }
  f.box(0,.058,2.384,5.216,.118,.184,steel);
  f.box(0,.099,2.361,5.094,.143,.045,cove);
  for(const m of side){
    f.box(2.553*m,0,.043,.083,.133,2.671,steel);
    f.box(2.537*m,.117,1.172,.043,.061,.918,bronze);
    f.box(1.651*m,.098,1.204,1.449,.14,.875,bronze);
    f.box(1.651*m,.183,1.268,1.345,.071,.726,0x333334);
    const text=m<0?'STEAK':'PASTA';
    f.sign(text,1.651*m,.232,1.781,1.113,.152,'#ead3a9');
    for(let j=-2;j<=2;j++){
      const w=.08+.015*Math.abs(j);
      f.box(1.651*m+j*.199,.234,1.382,w,.02,.206,j%2?ash:gold);
    }
  }
  f.box(0,.117,1.201,1.372,.113,.937,steel);
  f.box(0,.188,1.253,1.261,.043,.822,k.reeds);
  f.sign('OUTBACK',0,.237,1.723,1.102,.173,'#eddec6');
  f.sign('STEAKHOUSE',0,.231,1.523,.932,.087,'#efc4a6');
}
function outerScreen(k){
  const f=k.frame(middle,-48.008,W);
  f.box(0,.061,.038,8.991,.166,.141,steel);
  f.box(0,.062,2.951,8.992,.194,.351,steel);
  f.box(0,.128,2.939,8.761,.116,.042,lamp);
  for(let j=-12;j<=12;j++)f.box(j*.352,.068,.184,.079,.153,2.771,ash);
  f.box(0,.131,.947,5.741,.121,1.601,iron);
  f.box(0,.214,.993,5.618,.116,1.503,bark);
  f.sign('OUTBACK',0,.288,1.904,4.773,.569,'#efe5d8');
  f.sign('STEAKHOUSE',0,.288,1.303,3.782,.241,'#d4ad86');
  for(const side of [-1,1]){
    f.box(3.452*side,.133,.031,.166,.196,3.19,iron);
    f.box(3.452*side,.231,1.089,.125,.101,1.551,opal);
  }
}


function barService(k){
  // The front bar, logo and pair of entrance benches are existing GLBs.
  // Their proxies end at s=196.035. Leave the full rear staff aisle free.
  const wall=k.frame(201.55,bar,N);
  const back=k.frame(199.543,bar,N);
  for(const m of side){
    wall.box(m*3.008,0,.031,.168,.298,2.418,steel);
    wall.box(m*2.993,.113,1.246,.071,.126,.962,lamp);
  }
  wall.box(0,.109,.014,5.917,.237,2.671,bark);
  wall.box(0,.309,.044,5.809,.523,.904,boards,true);
  wall.box(0,.337,.923,5.947,.674,.107,iron);
  for(let j=-3;j<=3;j++){
    const x=j*.808;
    wall.box(x,.614,.126,.758,.053,.718,bark);
    wall.box(x+.233,.666,.637,.028,.029,.134,gold);
    wall.box(x+.349,.316,1.023,.027,.107,1.535,iron);
  }
  const seed=k.K.rand(111);
  for(let r=0;r<3;r++){
    const y=1.113+.491*r;
    wall.box(0,.363,y,5.781,.257,.067,steel);
    wall.box(0,.346,y-.024,5.712,.149,.031,cove);
    for(let i=0;i<21;i++){
      if(seed()<.24)continue;
      const x=(i-10)*.258,h=.177+seed()*.174;
      const c=[0x6e3927,0x364b3a,0x993a26,0x27372a][Math.floor(seed()*4)];
      vessel(k.K,wall,x,.351,y+.067,.047,h,jar,c,7);
      wall.box(x,.391,y+.113,.071,.019,.076,i%3?bone:0x9d6a38);
    }
  }
  back.box(0,0,.033,4.785,.718,.873,iron,true);
  back.box(0,0,.917,4.96,.825,.087,ash,true);
  for(let i=-6;i<=6;i++){
    back.box(i*.358,.363,.116,.337,.029,.796,bark);
    back.box(i*.358,.371,.112,.298,.055,.049,bronze);
  }
  for(const m of side){
    const x=1.822*m;
    back.box(x,-.1,1.011,.607,.473,.098,iron);
    back.box(x,-.109,1.112,.618,.257,.328,brushed);
    back.box(x,.011,1.174,.445,.039,.169,steel);
    for(let i=0;i<4;i++)plate(back,x,.194,1.017+i*.033,.118);
    back.disk(x+.419*m,.019,1.014,.117,.316,steel,9);
  }
  for(let j=-2;j<=2;j++)tumbler(back,j*.196,.081,1.016,j%2?0xd78045:0x8d422b);
  customer(k,back,-.768,-.899,.156,0,false);
  customer(k,back,.924,-.883,-.293,3,false);
  k.visitor(196.494,bar+.742,N-.138,0x393533,false,'shirt');
  k.visitor(196.573,bar-1.681,N+.328,0x433633,false,'shirt');
  for(const [s,t,d] of [[193.617,bar+3.176,-.113],[194.528,bar+2.137,.227]]){
    k.visitor(s,t,N+d,0xa08a74,true,'knit');
  }
}

function longRestaurant(k){
  walls(k);
  barShell(k);
  k.detail('아웃백 · 모퉁이 입면',[192.95,-48.391,202,-47.89],()=>outerScreen(k),true);
  order(k,'아웃백',196.45,bar+.327,2.218);
  k.detail('아웃백 · 금속 아치와 별 조명',[193,-48,202,-5],()=>loft(k));
  k.detail('아웃백 · 후면 조리대와 환영 바',[193,-30.73,202,-22.37],()=>barService(k));
  let id=0;
  for(const m of side)for(let j=0;j<5;j++){
    const t=tableT(m,j),i=id++;
    k.detail('아웃백 · 테라스와 안쪽 부스 '+(i+1),[193,t-1.553,202,t+1.553],()=>{
      setTable(k,194.889,t,i);
      setTable(k,200.274,t,i+10);
      const h=k.frame(193.504,t,N);
      h.box(0,-.031,.043,2.908,.412,.718,bark,true);
      h.box(0,.176,.812,2.916,.045,.071,bronze);
      h.box(0,-.043,.758,2.919,.476,.092,ash);
      for(const s of side){
        h.box(1.321*s,.199,.084,.057,.058,.694,iron);
        h.box(1.317*s,-.052,.737,.045,.057,.597,steel);
      }
      h.box(0,-.056,1.329,2.727,.129,.058,iron);
      for(let n=0;n<6;n++)h.box((n-2.5)*.424,.179,.18,.396,.066,.476,boards);
      if((i+1)%3){
        h.box(0,-.067,.836,2.567,.314,.137,blackened);
        for(let q=-2;q<=2;q++)leafSpray(k.K,h,k.beam,q*.487,-.051,.953,.381+(q%2)*.027);
      }else{
        h.box(0,-.051,.933,2.496,.042,.397,0x744337);
        h.sign('OUTBACK',0,-.021,1.12,1.416,.171,'#f3ddbf');
      }
    });
  }
}

// A pair of service doors occupies the gap between the two restaurants.
// The public recess is for waiting, without a third tenant or a new exit.
function recess(k){
  const mid=-1.5;
  k.box(201.938,mid,0,.132,6.921,3.561,k.limestone,true);
  k.detail('중층 식당가 · 벽감 대기석',[192.949,-5,202,2],()=>{
    k.box(197.484,mid,.005,8.986,6.847,.014,k.limestone);
    k.box(197.491,mid,3.483,8.96,6.849,.081,0xdcd6c6);
    const f=k.frame(201.785,mid,N);
    f.box(0,.026,.047,6.843,.154,.145,footColour);
    f.box(0,.081,2.449,6.837,.203,.113,steel);
    f.box(0,.123,2.421,6.823,.127,.06,cove);
    for(const m of side){
      const p=k.frame(197.377,mid+3.361*m,m>0?W:E);
      p.box(0,.054,0,8.736,.13,3.443,k.limestone);
      p.box(0,.123,.174,8.721,.088,.611,k.reeds);
      p.box(0,.159,.752,8.72,.117,.058,ash);
      p.box(0,.062,3.211,8.717,.246,.143,steel);
      p.box(0,.128,3.194,8.449,.184,.034,cove);
      f.box(.754*m,.057,.063,1.472,.146,2.206,steel);
      f.box(.754*m,.143,.112,1.361,.039,2.128,iron);
      f.box(.219*m,.186,.924,.052,.109,.467,brushed);
      for(let j=0;j<3;j++)f.box(.757*m,.164,.216+.045*j,.731,.051,.029,blackened);
      for(const x of [-2.456,0,2.456]){
        p.box(x,.528,.061,2.082,.696,.359,boards,true);
        p.box(x,.552,.396,2.071,.683,.087,k.material(m<0?0x7a4c3b:0x525956));
        p.box(x,.288,.478,2.056,.149,.429,k.material(m<0?0x694437:0x4b514f));
        for(const z of side)p.box(x+.976*z,.533,.471,.067,.643,.186,ash);
        p.box(x,.168,1.337,1.54,.123,1.148,steel);
        p.box(x,.252,1.381,1.455,.067,1.058,bone);
        p.box(x,.311,1.478,1.25,.067,.882,m<0?0x754738:0x59685c);
        for(let q=-6;q<7;q++){
          const h=.052+.484*Math.pow(Math.cos(q*.286+x),2);
          p.box(x+.081*q,.352,1.607,.046,.021,h,q%3?gold:porcelain);
        }
      }
      for(let j=0;j<3;j++){
        const a=(j-1)*2.512;
        p.box(a,1.741,3.322,.172,3.172,.187,steel);
        p.box(a,1.736,3.311,.116,2.63,.053,opal);
      }
      f.box(2.031*m,.109,.845,.268,.178,1.134,bronze);
      f.box(2.031*m,.201,.908,.196,.11,.993,opal);
      customer(k,p,m*.411,.593,.184*m,m===1?1:4);
      if(m===1)customer(k,p,m*-.208,.583,-.133,7);
    }
    k.visitor(194.148,-4.211,E-.062,0x7b644e,true,'shirt');
  });
}
const footColour=0x6c6153;


function dumplingEntry(k){
  const f=k.frame(193,10,N);
  for(const m of side){
    f.box(m*7.774,-.6,0,.323,1.231,3.44,0x5e4031,true);
    f.box(m*7.774,.037,.075,.347,.173,.163,iron);
    f.box(m*7.774,.088,.661,.188,.089,1.527,0x957151);
    f.box(m*7.774,.148,.722,.068,.056,1.395,cove);
  }
  f.box(0,-.598,3.194,15.54,1.244,.162,steel);
  f.box(0,-.595,3.376,15.53,1.216,.196,iron);
  for(let i=-24;i<=24;i++)f.box(i*.306,-.541,3.13,.119,.947,.084,i%3?bark:boards);
  for(const j of [-6.411,-3.156,2.976,5.565]){
    f.disk(j,-.462,3.07,.158,.093,iron,11);
    f.disk(j,-.462,3.059,.117,.041,opal,11);
  }
  for(let i=0;i<5;i++){
    f.box(0,-1.366+i*.038,.028,2.143,.023,.012,bronze);
  }
  // Leave the existing black stand, high chairs and brass lettering intact.
  const right=k.frame(193.789,17.722,W);
  right.box(0,0,0,1.513,.063,2.958,bark);
  right.box(0,.096,.527,1.196,.083,1.839,oxblood);
  right.sign(['點','心'],0,.154,1.576,.784,.799,'#ffedd0');
  right.sign('DIM SUM',0,.157,.842,.887,.172,'#eed4ac');
  k.visitor(193.78,4.591,N+.191,0x34302f,false,'shirt');
  k.visitor(193.649,15.81,N+.141,0xa37366,true,'blouse');
  k.visitor(193.646,14.961,N-.123,0x515552,true,'cardigan');
}

function cupboard(k){
  // The original open kitchen spans t=4.17..14.64. A separate tea
  // return occupies only the short remaining wall to its east.
  const f=k.frame(201.812,16.291,N);
  f.box(0,0,.023,2.94,.198,3.286,iron,true);
  f.box(0,.089,.241,2.811,.159,2.724,boards);
  f.box(0,.334,.026,2.838,.537,.912,bark,true);
  f.box(0,.351,.923,2.9,.649,.076,porcelain);
  for(let n=0;n<4;n++){
    const x=(n-1.5)*.692;
    f.box(x,.613,.096,.674,.037,.748,boards);
    f.box(x,.646,.713,.291,.048,.038,gold);
    for(let i=0;i<n+2;i++)plate(f,x,.419,1.006+i*.032,.149);
  }
  const clays=[0xac6752,0xa58852,0x557063,0x635858,0x814b34];
  for(let j=0;j<3;j++){
    const h=1.313+j*.563;
    f.box(0,.263,h,2.706,.337,.079,steel);
    f.box(0,.316,h-.018,2.603,.182,.034,lamp);
    for(let q=-3;q<=3;q++){
      const x=q*.347;
      const tone=clays[(j+q+4)%5];
      vessel(k.K,f,x,.296,h+.081,.114,.217,jar,tone,10);
      f.disk(x,.296,h+.286,.064,.032,bronze,9);
      f.box(x,.401,h+.113,.087,.024,.081,bone);
    }
  }
  // The branch model supplies the opposing brick and red panels.
  // This matching timber screen wraps the previously bare return.
  const screen=k.frame(198.235,17.839,W);
  screen.box(0,0,.039,7.163,.131,3.342,bark);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.759;
    screen.box(x,.087,.466,1.698,.047,2.212,0x873626);
    screen.box(x,.122,.524,1.545,.061,2.089,0x58352d);
    for(const q of side){
      screen.box(x+q*.746,.147,.572,.036,.083,2.013,bronze);
      screen.box(x,.154,1.552+q*.943,1.476,.087,.042,gold);
    }
    for(let n=-5;n<=5;n++){
      const h=.43+.825*Math.cos(n*.31+j*.428)**2;
      screen.box(x+n*.113,.164,1.591-h*.5,.078,.099,h,n%3?oxblood:0xad795e);
    }
  }
  screen.box(0,.091,2.89,7.13,.147,.128,steel);
  screen.box(0,.201,2.867,6.944,.086,.046,cove);
  const wing=k.frame(201.873,3.047,N);
  wing.box(0,.16,0,1.843,.358,3.059,boards,true);
  wing.box(0,.234,1.219,1.577,.321,.908,oxblood);
  wing.sign('茶',0,.421,1.688,.785,.686,'#edcf96');
}

function diningGuests(k){
  // Opposite the banquettes are close pairs of chairs. Occupy only one
  // chair of a pair and offset each diner toward their own place setting.
  const rows=[2.62,4.38,6.14],centers=[.95,-6.12,5.55];
  let j=0;
  for(const x of centers)for(const d of rows){
    const m=x<0?-1:1;
    const f=k.frame(193+d,10+x,S);
    const wanted=[3,1,0,2,0,3,0,2,3][j];
    if(wanted&1)customer(k,f,.902*m,-.028,-pi/2*m+.071,j+3);
    if(wanted&2)customer(k,f,-.883*m,j%2?.226:-.213,pi/2*m-.095,j+8);
    if(![0,1,5,8].includes(j)){
      const z=.053;
      plate(f,.119,z,.791,.129);
      for(let i=0;i<4;i++){
        f.disk(.127,z,.825+i*.054,.113,.054,i%2?ash:0xbe955b,11);
        f.disk(.127,z,.869+i*.054,.118,.012,0x8f6735,11);
      }
      f.disk(.127,z,1.031,.036,.038,bark,9);
      f.box(-.214,-.103,.792,.16,.094,.155,oxblood);
      for(const q of side){
        napkin(f,q*.321,.241,.791,q);
        f.disk(q*.407,-.123,.793,.058,.092,bone,10);
        f.disk(q*.407,-.123,.884,.045,.012,0x976d35,10);
      }
    }
    j++;
  }
}

function dimsum(k){
  order(k,'딤딤섬',193.346,6.907,1.63);
  k.detail('딤딤섬 · 대기실과 문설주',[192.987,2,194.302,18],()=>dumplingEntry(k));
  k.detail('딤딤섬 · 차와 그릇을 놓는 장',[194.271,2,202,18],()=>cupboard(k));
  k.detail('딤딤섬 · 손님과 찻상',[194.441,2.172,200.821,17.638],()=>diningGuests(k),true);
}

function balcony(k){
  // The bridge and the lower void follow the built parapet. Plates over
  // the openings stay open; a single path connects to the garden landing.
  for(const [t0,t1,n] of [[-50,-27,7],[-27,-5,7],[-5,18.89,8]]){
    k.detail('중층 난간 옆 복도 '+(t0+50),[190.841,t0,193.14,t1],()=>{
      const s=192.031,t=(t0+t1)/2,l=t1-t0;
      const f=k.frame(s,t,S);
      f.box(0,0,.004,l,1.846,.016,k.limestone);
      f.box(0,.824,.015,l,.064,.009,bronze);
      f.box(0,-.776,.017,l,.081,.009,bronze);
      f.box(0,-.832,.017,l,.019,.008,gold);
      f.box(0,0,3.297,l,2.121,.24,iron);
      for(const side of [-1,1]){
        f.box(0,.912*side,3.109,l,.213,.201,bark);
        f.box(0,.873*side,3.071,l,.101,.052,cove);
        f.box(0,1.009*side,3.103,l,.089,.092,bronze);
      }
      const pitch=l/n;
      for(let i=0;i<n;i++){
        const x=pitch*(i+.5-n/2);
        f.box(x,0,3.223,pitch-.042,1.633,.103,0xe6ded1);
        f.box(x-pitch*.5+.031,0,3.111,.074,1.62,.197,steel);
        f.box(x,0,3.154,.393,.386,.072,bronze);
        f.disk(x,0,3.121,.157,.074,opal,12);
      }
    },true);
  }
  for(const t of [-38.641,1.171]){
    const s=192.075;
    for(const m of side){
      const head=k.frame(s,t,m>0?E:W);
      const name=t<0?(m>0?'식당가   ↑':'아웃백   ↑'):(m>0?'아웃백   ↑':'딤딤섬   ↑');
      head.box(0,.046,2.533,1.601,.083,.323,steel);
      head.sign(name,0,.096,2.694,1.382,.203);
      head.box(.625*m,.003,2.828,.045,.061,.496,bronze);
    }
  }
}

export function buildDiningAnnex(base){
  const k=kit(base);
  longRestaurant(k);
  recess(k);
  dimsum(k);
  balcony(k);
}

