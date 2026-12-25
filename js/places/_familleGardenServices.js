// Shops on the return walk opposite the mezzanine. The operator plan gives
// a sequence of small bays. The salon millwork and lighting are a visual
// reconstruction and do not represent surveyed fixtures or a price list.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {contact,bronze,gold,opal,brushed,blackened,walnut,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const S=R,N=R+Math.PI,E=R+Math.PI/2,W=R-Math.PI/2,pi=Math.PI;
const sides=[-1,1],front=184.75,back=181.35,D=front-back;
const stone=0xe9e4d8,matte={color:0x39423e,gloss:.28},cream=0xe4dbc6;
const pearl={tex:'emit',color:0xfff8e5},double={tex:'emit',color:0xffeacb};
const steel={color:0x847c70,gloss:.63},ash={tex:'wood',color:0xbc9971,scale:[1.02,1.02]};
const rose=0xb87864,olive=0x577069,tan=0xc18d6b;
const door=1.871;
const caps=[[.83,0],[.97,.031],[1,.77],[.962,.875],[.539,.931],[.384,.947],[.378,1]];
const cup=[[.526,0],[.621,.079],[.87,.426],[1,1]];
const hues=[0x753f38,0x983f46,0xc37a6d,0xdba79d,0xeecfc2,0xe4dfce,0x8f9374,0x608283,0x564454];
const shades=[0x5d493b,0xa18359,0xc0af8f,0x3d5554,0x625164];
const metal={color:0x5e5c55,gloss:.635};

function stationMaterials(k){
  const mirror=k.K.texture('famGdnSatin',192,320,(g,w,h)=>{
    const d=g.createLinearGradient(0,0,w,h);
    for(const [u,c] of [[0,'#d2cebe'],[.19,'#ded6c5'],[.31,'#b3b6b1'],[.63,'#899592'],[1,'#cacab8']])d.addColorStop(u,c);
    g.fillStyle=d;g.fillRect(0,0,w,h);
    const r=k.K.rand(51561);
    for(let i=0;i<16;i++){
      const x=r()*w;
      g.fillStyle='rgba(253,246,219,'+(.033+r()*.218)+')';
      g.fillRect(x,0,1+r()*5,h*.627);
    }
    for(const z of [102,125,224,276]){
      g.fillStyle='#676a6430';g.fillRect(0,z,w,4);
      g.fillStyle='#fff7dc3c';g.fillRect(0,z+5,w,3);
    }
    g.fillStyle='#fff6eb41';g.beginPath();g.moveTo(0,117);g.lineTo(w,59);g.lineTo(w,127);g.lineTo(0,175);g.fill();
  });
  const silk=k.K.texture('famGdnVenetian',160,256,(g,w,h)=>{
    g.fillStyle='#d2bca6';g.fillRect(0,0,w,h);
    const r=k.K.rand(6198);
    for(let i=-w;i<w*2;i+=8){
      const c=g.createLinearGradient(i,0,i+8,0);
      c.addColorStop(0,'#826d5f');c.addColorStop(.26,'#c5bcb2');c.addColorStop(.81,'#fff4dc');c.addColorStop(1,'#a09283');
      g.fillStyle=c;g.fillRect(i,0,8,h);
    }
    for(let i=0;i<1300;i++){
      g.fillStyle=i%2?'#fff7dd32':'#706d5b28';g.fillRect(r()*w,r()*h,1,1+r()*7);
    }
  },[1.129,1.912]);
  return {mirror,silk};
}

function flask(k,f,x,z,y,r,h,c,pump=false){
  f.disk(x,z,y,r,h*.78,c,8);
  f.disk(x,z,y+h*.779,r*.6,h*.07,c,8);
  f.disk(x,z,y+h*.84,r*.56,h*.16,pump?steel:bronze,7);
  f.box(x,z+r*.91,y+h*.24,1.12*r,.008,h*.294,cream);
  if(pump)f.box(x+r*.379,z,y+h-.005,r*1.517,.023,.014,blackened);
}

// Vertical half-round panel. UV runs continuously from sill to crown.
function mirror(k,f,w,base,h,arched){
  const r=w/2,spring=base+h-(arched?r:0),m=k.mirror;
  const n=[Math.sin(f.at(0,0).rotY),0,Math.cos(f.at(0,0).rotY)];
  const tile=(x,w,mat,y)=>{
    const mask=(px,py)=>f.xyz(x+px,y,py);
    const v=(spring-base)/h;
    k.K.quad(mat,[mask(-w,base),mask(w,base),mask(w,spring),mask(-w,spring)],n,
      [[0,0],[1,0],[1,v],[0,v]]);
    if(!arched)return;
    for(let j=0;j<20;j++){
      const a=pi*j/20,b=pi*(j+1)/20;
      const q=t=>mask(w*Math.cos(t),spring+w*Math.sin(t));
      const uv=t=>[(1+Math.cos(t))*.5,v+(1-v)*Math.sin(t)];
      k.K.quad(mat,[mask(0,spring),q(a),q((a+b)/2),q(b)],n,[[.5,v],uv(a),uv((a+b)/2),uv(b)]);
    }
  };
  tile(0,r+.101,metal,.041);
  tile(0,r+.063,opal,.049);
  tile(0,r+.031,gold,.062);
  tile(0,r,m,.074);
  for(const q of sides){
    f.box(q*(r+.04),.079,base,.038,.041,spring-base,steel);
    if(!arched)f.box(q*(r+.125),.039,base,.054,.064,h,pearl);
  }
  if(!arched)f.box(0,.071,spring,2*r+.134,.046,.04,steel);
}
function salonChair(k,f,tone){
  const seat=k.material(tone);
  contact(k.K,f,0,0,1.02,1.09,.03);
  f.disk(0,0,.033,.341,.047,steel,15);
  f.disk(0,0,.078,.157,.064,blackened,10);
  f.disk(0,0,.115,.083,.272,brushed,10);
  f.box(0,0,.371,.54,.483,.067,blackened);
  f.box(0,0,.411,.548,.524,.086,seat,true);
  f.box(0,-.222,.472,.534,.118,.409,seat);
  f.box(0,-.23,.866,.483,.124,.073,seat);
  f.box(0,-.28,.658,.141,.042,.172,brushed);
  for(const m of sides){
    f.box(m*.277,.009,.422,.058,.461,.193,steel);
    f.box(m*.266,.018,.574,.087,.481,.07,seat);
    f.box(m*.189,.297,.242,.031,.341,.043,brushed);
    f.box(m*.189,.424,.233,.031,.037,.182,brushed);
  }
  f.box(0,.415,.188,.492,.166,.037,steel);
  for(let j=-3;j<=3;j++)f.box(j*.06,.416,.224,.038,.128,.009,blackened);
}
function trolley(k,f,x,z){
  f.box(x,z,.126,.321,.43,.672,steel,true);
  for(let j=0;j<4;j++){
    f.box(x,z+.037,.165+j*.115,.303,.393,.098,matte);
    f.box(x,z+.244,.21+j*.115,.147,.042,.013,brushed);
  }
  f.box(x,z,.763,.364,.443,.059,ironGrey);
  for(const m of sides){
    f.disk(x+m*.117,z,.023,.037,.111,blackened,7);
    flask(k,f,x+m*.071,z+.127,.825,.049,.159,m>0?tan:steel);
  }
  f.disk(x,z-.081,.822,.07,.104,blackened,9);
  for(let j=-2;j<=2;j++){
    const p=f.xyz(x+.014*j,z-.079,.885),q=f.xyz(x+.048*j,z-.070,.991+.022*Math.abs(j));
    k.beam(p,q,.008,steel);
  }
}
const ironGrey=0x4c4b46;
function styling(k,spec){
  const {t,w,c,ru}=spec,rack=ru?ash:bronze;
  for(const m of sides){
    const f=k.frame(front-1.841,t+m*(w/2-.1),m>0?W:E);
    mirror(k,f,1.147,1.017,1.479,ru);
    f.box(0,.162,.817,1.681,.371,.107,rack,true);
    f.box(0,.182,.922,1.748,.418,.053,stone);
    f.box(0,.145,.772,1.566,.243,.059,metal);
    f.box(0,.274,.912,1.568,.039,.021,double);
    for(let i=0;i<3;i++)flask(k,f,-.569+.096*i,.222,.979,.041,.14+.023*i,
      shades[(m+2+i)%5],i%2===0);
    f.disk(.551,.186,.982,.056,.101,steel,10);
    for(let n=-2;n<=2;n++)f.box(.553+.019*n,.184,1.04,.013,.016,.14+.026*Math.abs(n),n%2?blackened:brushed);
    const joint=k.frame(front-1.818,t+m*(w/2-1.019),m>0?E:W);
    salonChair(k,joint,ru?0x694b38:0x344541);
    if(m===(ru?1:-1)){
      k.visitor(front-1.819,t+m*(w/2-1.019),m>0?E:W,ru?0x79827f:0x937453,true,ru?'blouse':'knit');
      k.visitor(front-1.298,t+m*.732,(m>0?E:W)+m*.489,ru?0x50463d:0x4c5054,false,'shirt');
    }
    const frame=k.frame(front,t,S);
    trolley(k,frame,m*(w/2-.473),-2.732);
  }
  const g=k.frame(back+.11,t,S);
  g.box(0,.016,.122,w-.303,.166,.859,rack,true);
  g.box(0,.057,.928,w-.237,.252,.064,stone);
  g.box(0,.046,1.043,w-.217,.12,1.62,ru?0xb6987d:0xd9d4c4);
  for(let j=-3;j<=3;j++){
    const x=j*(w-.367)/7;
    g.box(x,.125,.199,(w-.367)/7-.022,.035,.642,ru?walnut:matte);
    g.box(x,.161,.716,.172,.047,.021,steel);
  }
  const mark=ru?'루경':'빗경';
  g.box(0,.101,1.191,1.351,.111,1.353,c);
  g.sign(mark,0,.194,1.839,1.143,.362,ru?'#fffade':'#fff0d2',{font:'serif'});
  for(const m of sides){
    for(let j=0;j<3;j++){
      const h=1.153+j*.454,x=m*1.369;
      g.box(x,.207,h,1.107,.263,.051,rack);
      g.box(x,.196,h-.014,.953,.166,.022,pearl);
      for(let n=0;n<6;n++)flask(k,g,x+(n-2.5)*.131,.226,h+.052,.049,.185+.036*((n+j)%3),
        ru?shades[(n+j)%5]:hues[(n+1+j)%9],n%3===0);
    }
    g.box(m*1.99,.143,1.143,.101,.109,1.367,steel);
    g.box(m*1.99,.196,1.202,.058,.055,1.264,double);
  }
}


function nailChair(k,s,t,rot,beautician=false){
  const f=k.frame(s,t,rot);
  const padding=k.material(beautician?0x866659:0xc79180);
  contact(k.K,f,0,0,.707,.717,.028);
  f.disk(0,0,.033,.241,.047,steel,11);
  f.disk(0,0,.072,.054,.321,brushed,9);
  f.disk(0,0,.372,.208,.049,gold,11);
  f.disk(0,0,.402,.227,.072,padding,12,true);
  if(!beautician){
    f.box(0,-.207,.429,.397,.091,.31,padding);
    f.box(0,-.209,.727,.431,.098,.081,padding);
    for(const m of sides)f.box(m*.22,.019,.457,.053,.338,.124,padding);
  }
}
function manicure(k,spec){
  const {t,w}=spec,tableS=front-1.778;
  for(const m of sides){
    const x=t+m*1.101;
    const f=k.frame(tableS,x);
    contact(k.K,f,0,0,1.307,.879,.024);
    f.box(0,0,.724,.942,.574,.063,walnut,true);
    f.box(0,0,.784,.984,.622,.024,stone);
    for(const q of sides){
      f.box(q*.436,0,.038,.057,.531,.711,steel);
      f.box(q*.438,0,.063,.079,.567,.076,gold);
      f.box(q*.436,0,.721,.064,.551,.057,gold);
    }
    // Hand rest, curing tunnel, small file block and brushes.
    f.box(-.166,.051,.819,.33,.176,.081,k.material(0xf0d2bd));
    for(const q of sides)f.box(.249+q*.102,.082,.813,.031,.207,.095,cream);
    f.box(.249,.082,.892,.243,.209,.041,porcelain);
    f.box(.249,.087,.881,.191,.188,.017,pearl);
    f.box(.254,-.176,.814,.167,.091,.043,rose);
    for(let j=0;j<5;j++)flask(k,f,-.228+j*.053,-.181,.811,.02,.073,hues[2*j]);
    const q=f.xyz(.407,-.189,.809),joint=f.xyz(.399,-.179,1.206);
    const head=f.xyz(.05,-.079,1.275);
    f.disk(.408,-.193,.807,.073,.049,brushed,9);
    k.beam(q,joint,.021,metal);k.beam(joint,head,.028,metal);
    f.disk(.049,-.079,1.214,.112,.068,steel,10);
    f.disk(.049,-.079,1.21,.089,.023,pearl,10);
    nailChair(k,tableS+.638,x,N);
    nailChair(k,tableS-.616,x,S,true);
    if(m<0){
      k.visitor(tableS+.64,x,N+.07,0x7c6e7b,true,'blouse');
      k.visitor(tableS-.613,x,S-.126,0x424046,true,'cardigan');
    }
  }
  const f=k.frame(back+.12,t);
  f.box(0,.024,.047,w-.268,.224,1.066,0x9c7b69,true);
  f.box(0,.062,1.091,w-.173,.287,.079,stone);
  for(let i=-3;i<=3;i++){
    f.box(.53*i,.157,.127,.509,.076,.881,cream);
    f.box(.53*i,.212,.82,.183,.054,.031,gold);
  }
  f.box(0,.073,1.201,w-.381,.093,1.492,0xdeccbb);
  // Small repeated colour samples are painted in the kit rather than
  // loaded as separate product or package models.
  for(let j=0;j<4;j++){
    const y=1.235+j*.338;
    f.box(0,.189,y,w-.466,.187,.037,metal);
    f.box(0,.176,y-.016,w-.626,.094,.038,double);
    for(let i=-11;i<=11;i++){
      const x=.143*i;
      const idx=(Math.floor((i+11)/3)+j)%hues.length;
      f.box(x,.193,y+.043,.059,.062,.083,hues[idx]);
      f.disk(x,.191,y+.122,.024,.074,ironGrey,7);
      if(j===0)f.box(x,.193,1.047,.096,.034,.073,hues[idx]);
    }
  }
  for(const m of sides)f.box(m*1.776,.189,1.235,.054,.151,1.361,metal);
  for(const m of sides){
    const p=k.frame(front-1.863,t+(w/2-.088)*m,m===1?W:E);
    p.box(0,.006,.177,3.067,.055,2.473,0xbda294);
    mirror(k,p,.981,1.091,1.303,true);
    for(const x of [-1.142,-.937,.931,1.137])p.box(x,.109,.438,.048,.071,1.993,bronze);
  }
}
const porcelain=0xf2ede3;
function doorPair(k,spec){
  const {t,w,c,nail,ru,name}=spec;
  const face=k.frame(front,t,S);
  const upper=nail?0xd3b8a9:ru?0xc7b59f:0x525c5a;
  const body=nail?0xede3d9:ru?0xe6d9c8:0xbcbdb2;
  const half=door/2,leaf=(w-door)/2;
  face.box(0,-D,.009,w,.137,3.565,body,true);
  for(const m of sides){
    const mid=m*(half+leaf*.5);
    face.box(m*w/2,-D/2,.009,.123,D,3.565,body,true);
    face.box(mid,0,.055,leaf-.011,.048,2.567,k.glass,true);
    face.box(mid,0,.017,leaf,.13,.112,metal);
    face.box(mid,.034,.982,leaf,.084,.046,bronze);
    face.box(mid,.042,1.044,leaf,.047,.023,bronze);
    face.box(m*(w/2-.066),-.029,.018,.132,.187,3.569,c);
    face.box(m*(w/2-.071),.129,.024,.081,.112,3.367,metal);
    face.box(m*(w/2-.063),.201,.496,.038,.061,1.921,ru?double:pearl);
    face.box(m*half,.063,.022,.081,.221,2.597,c);
    face.box(m*(half+.019),.17,.031,.036,.091,2.593,bronze);
    face.box(mid,0,2.549,leaf,.262,.097,matte);
    // A sliding leaf parked at either side of the open central bay.
    face.box(mid,-.067,.178,leaf-.076,.046,2.351,k.glass);
    face.box(mid,-.06,.161,leaf-.044,.093,.082,steel);
    face.box(m*(half+.088),-.057,.174,.051,.078,2.355,steel);
    face.box(m*(half+.122),.013,.875,.031,.082,.463,brushed);
  }
  face.box(0,.014,2.611,w,.113,.954,upper);
  face.box(0,.076,2.621,w-.178,.103,.727,c);
  for(let i=0;i<Math.floor((w/2-1.014)/.113);i++){
    const x=w/2-.123-.113*i;
    for(const m of sides)face.box(x*m,.171,2.658,.042,.094,.682,ru?ash:brushed);
  }
  const type=nail?.262:.356;
  face.box(0,.103,2.646,2.217,.079,.655,c);
  face.sign(name,0,.159,2.994,nail?1.93:1.35,type,'#fff4df',{font:ru?'serif':'sans-serif',pxPerM:236});
  face.box(0,.201,2.518,w-.029,.432,.123,metal);
  face.box(0,.268,2.508,w-.216,.127,.029,pearl);
  face.box(0,.068,3.368,w,.144,.159,bronze);
  face.box(0,.104,3.522,w,.149,.043,ironGrey);
  face.box(0,-D/2,.007,w-.093,D-.096,.015,nail?k.limestone:ru?ash:k.marble);
  face.box(0,.036,.013,door-.042,.314,.017,bronze);
  face.box(0,-D/2,3.383,w-.102,D-.096,.177,body);
  face.box(0,-.523,3.252,w-.112,.087,.171,matte);
  face.box(0,-.523,3.222,w-.36,.059,.049,pearl);
  for(let j=0;j<11;j++){
    const x=(j-5)*(w-.417)/11;
    face.box(x,-D/2,3.316,.041,D-.14,.103,ru?ash:matte);
  }
  for(const m of sides){
    const x=m*1.104;
    face.box(x,-1.665,3.251,.095,2.766,.101,matte);
    for(let j=0;j<3;j++){
      const z=-.93-.794*j;
      face.disk(x,z,3.092,.084,.181,steel,9);
      face.disk(x,z,3.076,.066,.031,ru?double:pearl,9);
    }
  }
  const outside=k.frame(back-.09,t,N);
  outside.box(0,.062,.092,w-.032,.119,.941,k.silk);
  outside.box(0,.094,1.013,w-.069,.143,.065,ash);
  outside.box(0,.122,3.064,w-.062,.181,.137,bronze);
  outside.box(0,.159,3.031,w-.133,.101,.049,opal);
  for(let i=-2;i<=2;i++){
    const x=(w-.236)*i/5,span=(w-.296)/5;
    outside.box(x,.103,1.32,span,.163,1.433,bronze);
    outside.box(x,.154,1.378,span-.087,.123,1.322,stone);
    outside.box(x,.186,1.447,span-.198,.162,1.186,c);
    outside.box(x,.254,1.488,span-.266,.062,1.067,i%2?brushed:k.ceramic);
  }
}

function teaCounter(k,visibleFrom){
  // Retain the FP204 fixtures and its working view through the back.
  const t=19.925;
  const [x,z]=P(181.992,t+1.093);
  k.K.interact({x,y:5,z,r:1.958,shop:'담꽃',floor:'2F',label:'담꽃 직원에게 메뉴 문의'});
  const poly=[P(181.24,16.463),P(184.927,16.463),P(184.927,23.434),P(181.24,23.434)];
  k.K.detail({name:'담꽃 · 주문대와 다기 선반',poly,floor:'2F',y0:5,y1:8.514,visibleFrom,visualOnly:true},()=>{
    const f=k.frame(front,t);
    k.visitor(181.992,t+1.093,S+.027,0x56453f,false,'cardigan');
    k.visitor(182.012,t-1.48,S+.132,0x906c62,true,'blouse');
    k.visitor(182.926,t+.028,S-.173,0x42584f,true,'knit');
    for(const j of [-2,-1,0,1,2]){
      const q=j*1.167;
      f.box(q,-1.652,3.094,.053,3.041,.108,brushed);
      for(const z of [-.475,-2.63]){
        f.disk(q,z,2.911,.071,.173,blackened,10);
        f.disk(q,z,2.897,.057,.038,opal,10);
      }
    }
    const q=k.frame(183.039,t+3.263,W);
    q.box(0,.021,.142,3.302,.108,2.796,0x665342);
    q.box(0,.088,1.16,2.964,.08,1.383,0x342e29);
    q.box(0,.138,1.225,2.824,.07,1.264,0xb09972);
    q.box(0,.182,1.267,2.764,.042,1.167,0x40473f);
    q.sign('밤대추 팥빙수',0,.233,1.983,2.172,.236,'#ffeec7',{font:'serif'});
    q.sign('담장옆에국화꽃',0,.231,1.652,1.431,.116,'#fff5d5',{font:'serif'});
    for(const j of [-1,1]){
      const x=1.137*j;
      const rim=a=>q.xyz(x+.119*Math.cos(a),.241,1.771+.119*Math.sin(a));
      for(let n=0;n<12;n++){
        const a=pi*n/6;
        k.beam(rim(a),q.xyz(x+.174*Math.cos(a+.247),.242,1.771+.174*Math.sin(a+.247)),.016,gold);
      }
    }
    // Back cabinetry and ceramic vessels face the server.
    const g=k.frame(back+.136,t+2.51,S);
    g.box(0,.019,1.031,1.35,.139,1.604,0x604c41);
    for(let j=0;j<3;j++){
      const h=1.108+j*.449;
      g.box(0,.137,h,1.377,.273,.056,ash);
      g.box(0,.117,h-.016,1.174,.162,.029,opal);
      for(let i=-2;i<=2;i++){
        const x=i*.238;
        vessel(k.K,g,x,.121,h+.061,.083,.165+.027*((i+j+2)%3),caps,[0xebe3cc,0x7c8e76,0x69543e][(j+i+2)%3],10);
        g.disk(x,.121,h+.255,.047,.027,bronze,8);
      }
    }
    for(let j=0;j<5;j++)f.box(2.946,-.709-.097*j,.954,.212,.071,.069,hues[j+3]);
    // The smaller oval table has no food in the archived GLB.
    const p=k.frame(182.58,t-1.48);
    for(const m of sides){
      const x=.066*m,z=m*.119;
      p.disk(x,z,.764,.085,.014,0x916c46,10);
      vessel(k.K,p,x,z,.779,.041,.04,cup,porcelain,10);
      p.disk(x,z,.819,.037,.004,0x738045,10);
    }
  });
}

export function buildPersonalServices(base,visibleFrom){
  const k={...base,...stationMaterials(base)};
  for(const [name,t0,t1,c,nail,ru] of [
    ['위치네일스',-12.90,-8.75,0x875549,true,false],
    ['루경',-8.58,-3.80,0x544334,false,true],
    ['빗경',11.86,16.40,0x415654,false,false]
  ]){
    const w=t1-t0,t=(t0+t1)/2,spec={name,t,w,c,nail,ru};
    doorPair(k,spec);
    k.K.zone({name,place:'famille',floor:'2F',poly:[P(back,t0),P(front,t0),P(front,t1),P(back,t1)],
      y0:4.96,y1:8.51,priority:13});
    k.detail(name+' · 시술석과 제품장',[181.249,t0-.123,184.911,t1+.117],()=>{
      if(nail)manicure(k,spec);else styling(k,spec);
    });
  }
  teaCounter(k,visibleFrom);
}

