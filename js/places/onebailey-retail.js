// Local fit-out for the B1 retail arcade. Fixture coordinates in an individual
// shop are in metres. u runs along its shopfront, t goes into the shop from
// the public aisle. Use the same room frames for signs, people and colliders.
import {buildRetailSquare} from '../../assets/models/onebailey/square.js';
import {units,passages,plan,rect,rotation,scale,withArcade} from './onebailey-plan.js';
import {shopView,wall as partition} from './onebailey-sight.js';
import {buildCourt} from './onebailey-court.js';
import {fitShop,displayWindow,originalShop} from './onebailey-shops.js';

const k=scale,ink=0x282e2d,slate=0x474d4d,steel=0x9c9c8e,brass=0xb69a67,plaster=0xe4dfd2;
const glow={tex:'emit',color:0xfff4d8},white={tex:'emit',color:0xf4f6f0},glass='glass';
const walnut={tex:'wood',color:0x8d6350},oak={tex:'wood',color:0xc8a683},metal={tex:'metal',color:0x999b93,gloss:.42};
const floor={tex:'tile',color:0xe0dad1,gloss:.24};
const palette={
 nail:[0x926f66,0xdeccc4,0xf2e6e0], cafe:[0x57594c,0xc2a784,0xe1d6c1],
 beauty:[0xcab486,0x584c38,0xd0ccc5],salon:[0x353738,0xc0a583,0xc3bab0],
 laundry:[0x415c68,0x9eb8bb,0xd3dbdb],rolls:[0x444637,0xb69c63,0xe4d9cd],
 pizza:[0xad4f2f,0x402e29,0xcebeaf],rice:[0x78473e,0x998964,0xd5d5bd],
 salad:[0x3d6848,0x99ae78,0xd7d6c7], deli:[0x334c45,0xb37e55,0xd9d0c1],
 bakery:[0x694d3e,0xddba7c,0xd4c1a7],wine:[0x503333,0x745346,0xab9280],
 dining:[0x4a3029,0x996b45,0xb59781],original:[0x554f47,0x95745c,0xdcd5c9],
};
const muted=[
 [0x5c6960,0x8b7666,0xe5ddd2],[0x4a5058,0x999999,0xceccc9],
 [0x8b7666,0xb89363,0xe0d6c8],[0x393533,0x936e57,0xd3cbbb],
 [0x625d56,0x918e75,0xc4beb4],[0x565057,0xb9a899,0xcbbeb3]
];

function frame(K,b,i){
  const base=K.LEVELS.B1,{P,angle}=b;
  const B=(u,t,h,w,d,height,mat,solid=false)=>{
    const [x,z]=P(u,t);return K.box({x,z,y:base+h,w,d,h:height,rotY:angle,mat,solid});
  };
  const T=(u,t,h,r,height,mat,seg=9)=>{
    const [x,z]=P(u,t);return K.cyl({x,z,y:base+h,r,h:height,seg,mat,solid:false});
  };
  const D=(u,t,h,rx,ry,rz,mat,seg=10,full=false)=>{
    const [x,z]=P(u,t);K.dome({x,z,y:base+h,rx,ry,rz,mat,seg,rings:4,hemi:!full});
  };
  const S=(text,u,t,h,w,height,fg='#fffaec',bg=null,offset=0,options={})=>{
    const [x,z]=P(u,t);
    K.sign(text,{x,z,y:base+h,w,h:height,rotY:angle+offset,fg,bg,padding:.04,...options});
  };
  const person=(u,t,a,o={})=>{
    const [x,z]=P(u,t);K.person(x,base+.009,z,{rotY:angle+a,...o});
  };
  const [tone,accent,lining]=palette[b.type]??muted[(7*i+Math.floor(i*.366))%muted.length];
  return {K,b,B,T,D,S,P,person,angle,base,i,tone,accent,lining,w:b.w,d:b.d};
}

function storefront(F){
  const {b,B,base,w,d,K,lining,tone,i}=F;
  const half=w/2,fit=!!b.type,panel=b.id==='B112–115'?2.694:Math.min(w-.471,1.65);
  const span=fit?panel:0;
  // All leased units assigned a room retain their labelled sales boundary.
  // Unidentified lots have a recessed display backed by a closed door.
  K.slab(b.poly,base,{mat:{tex:fit?'tile':'ob-granite',color:lining},edge:false});
  K.slab(b.poly,base+3.6,{under:0xe7e5df,thick:.20,walk:false,edge:false});
  B(0,d-partition.back,0,w,.119,partition.top,lining,true);
  for(const s of [-1,1])B(s*(half-partition.side),d*.5,0,.101,d-partition.shorten,3.409,lining,true);
  if(fit){
    K.zone({name:b.title,sub:b.id+'호 · 원베일리 스퀘어',floor:'B1',poly:b.poly,y0:base-.06,y1:base+3.43,priority:8});
    for(const s of [-1,1]){
      const len=(w-span)*.5;
      B(s*(half-len*.5),.071,.007,len,.042,2.476,glass,true);
    }
  }else{
    B(0,.069,.009,w-.071,.049,2.512,glass,true);
    B(0,Math.min(d-.208,1.651),.021,w-.094,.111,2.622,i%3===0?oak:lining,true);
  }
  B(0,.086,2.491,w,.216,.891,tone,true);
  return span;
}

function reveals(F,span){
  const {b,B,T,S,w,d,i,accent,tone,lining}=F;
  const fit=!!b.type,half=w*.5;
  B(0,-.066,2.512,w-.026,.077,.074,ink);
  B(0,-.094,2.583,w-.065,.031,.021,glow);
  B(0,-.049,3.296,w-.056,.167,.036,accent);
  B(0,-.014,3.357,w-.009,.149,.032,metal);
  for(const s of [-1,1]){
    B(s*(half-.069),.039,.018,.134,.194,3.319,metal);
    B(s*(half-.12),-.073,.011,.027,.031,3.301,accent);
    const spanSide=(w-span)*.5,m=s*(half-spanSide*.5);
    B(m,.075,.014,spanSide,.193,.113,slate);
    B(m,.048,2.437,spanSide,.132,.093,slate);
    const panes=Math.max(1,Math.ceil(spanSide/1.821));
    for(let j=0;j<panes;j++)B(s*(span*.5+j*spanSide/panes),.073,.089,.044,.082,2.349,ink);
    if(fit){
      const a=s*(span*.5+.054);
      B(a,.057,.012,.081,.158,2.493,tone);
      B(a,.132,1.106,.128,.113,.432,brass);
      B(a,.121,.083,.128,.122,.115,metal);
    }
    for(let j=0;j<panes;j++){
      const x=s*(half-(j+.5)*spanSide/panes);
      B(x,.049,1.168,spanSide/panes-.117,.017,.037,steel);
    }
  }
  B(0,.039,.005,Math.max(span,.218),.212,.015,brass);
  const label=b.title??b.id,width=Math.min(w-.386,Math.max(1.117,label.length*(fit?.361:.217)));
  S(label,0,-.089,2.961,width,fit?.343:.221,b.type==='beauty'?'#372c25':'#fcf7e8');
  if(fit){
    const edge=-half+.229;
    B(edge,.013,1.329,.364,.137,.28,slate);
    S(b.id,edge,-.074,1.472,.322,.117);
  }
  const count=Math.max(1,Math.round(w/1.692));
  for(let j=0;j<count;j++){
    const a=(j+.5)*w/count-half;
    B(a,.229,2.492,.232,.286,.137,ink);
    T(a,.311,2.437,.091,.073,metal,9);
    T(a,.311,2.434,.077,.009,glow,9);
  }
  if(!fit){displayWindow(F);return;}
  for(const side of [-1,1]){
    const u=(half-.201)*side;
    B(u,d*.5,.015,.14,d-.201,.109,tone);
    B(u,d*.5,3.177,.232,d-.236,.126,accent);
    B(u,d*.5,3.166,.073,d-.26,.021,glow);
  }
  const tracks=Math.max(1,Math.ceil(w/4.938)),rows=Math.max(2,Math.round(d/1.823));
  for(let j=0;j<tracks;j++){
    const x=(j+.5)*w/tracks-half;
    B(x,d*.5,3.302,.052,d-.663,.094,ink);
    for(let r=0;r<rows;r++){
      const z=d*(r+.5)/rows;
      T(x,z,3.156,.085,.176,slate,8);
      T(x,z,3.136,.077,.022,glow,8);
    }
  }
  B(0,d-.147,2.892,w-.193,.13,.19,tone);
  B(0,d-.193,2.886,w-.218,.079,.027,white);
  B(0,d-.137,.046,w-.162,.143,.107,tone);
  fitShop(F);
}

function shared(K){
  const base=K.LEVELS.B1;
  const B=(u,v,h,w,d,height,mat,solid=false)=>{
    const [x,z]=plan(u,v);K.box({x,z,y:base+h,rotY:rotation,w,d,h:height,mat,solid});
  };
  const S=(text,u,v,h,w,height,r=0,fg='#fff8ec',bg=null)=>{
    const [x,z]=plan(u,v);K.sign(text,{x,z,y:base+h,rotY:rotation+r,w,h:height,fg,bg,padding:.027});
  };
  function wall(a,b,mat=plaster){
    K.wall(...plan(...a),...plan(...b),base,base+3.4,{thick:.148,mat});
  }
  for(const [a,b,c,d] of passages){
    const p=rect(a,b,c,d);
    K.slab(p,base,{mat:floor,edge:false});
    K.slab(p,base+3.6,{thick:.2,walk:false,edge:false,under:0xe6e3da});
    K.zone({name:'원베일리 스퀘어 공용 복도',sub:'B1 상가',floor:'B1',poly:p,y0:base-.15,y1:base+3.7,priority:4});
  }
  for(const [a,b,c,d]of [[350,350,350,375],[350,318,388,318],[350,318,350,320],
      [267,175,267,194],[267,175,348,175],[308,194,350,194],[350,194,350,228],[350,228,388,228],
      [1052,175,1052,178],[735,175,883,175],[718,350,746,350],
      [687,194,858,194],[687,194,687,224],[858,194,858,224]])wall([a,b],[c,d]);
  // Plan sheet indicates service cores here. No invented ride destination
  // or closed staircase that can strand a player on an unmodelled floor.
  for(const [x,v,size,r] of [[806,175,8.127,0],[732,350,2.771,0],[369,318,3.116,0],[369,228,3.574,Math.PI],[308,175,6.74,0]]){
    const s=r===0?1:-1;
    B(x,v+s*.966,.042,size,.158,3.252,steel);
    for(const side of [-1,1]){
      B(x+side*4.76,v+s*1.841,.082,1.039,.041,2.317,metal);
      B(x+side*9.449,v+s*1.891,.116,.073,.156,2.411,ink);
      B(x+side*6.479,v+s*2.172,1.079,.048,.063,.423,brass);
    }
    B(x,v+s*1.891,2.392,2.188,.135,.106,slate);
    B(x,v+s*1.795,2.596,2.316,.101,.376,ink);
    S('B1',x,v+s*2.373,2.789,.937,.216,r);
  }
  // A translucent grille closes the side of the planned escalator bank.
  // The actual route to ground level remains through the public plaza.
  B(772.5,193.042,.064,19,.091,2.963,slate);
  B(772.5,192.301,.471,18.765,.078,1.693,walnut);
  for(let j=0;j<71;j++)B(689.244+j*2.346,191.841,.455,.059,.087,1.732,oak);
  B(772.5,192.18,2.204,18.953,.104,.092,brass);
  S('원베일리 스퀘어',773,192.012,2.574,3.483,.327,Math.PI);
  for(const [a,c,b,d]of [[350,1068,350,375],[267,1052,175,194],[687,1028,259,282]]){
    const z=(b+d)*.5,length=(c-a)*k;
    const poly=rect(a,b,c,d);
    K.detail({name:'상가 복도 · '+b,floor:'B1',poly,y0:base,y1:base+3.4},()=>{
      for(const side of [-1,1]){
        const v=z+side*((d-b)*.5-1.136);
        B((a+c)*.5,v,3.163,length,.196,.217,plaster);
        B((a+c)*.5,v,3.14,length,.064,.031,glow);
        B((a+c)*.5,v,.003,length,.044,.012,brass);
      }
      const n=Math.round(length/3.271);
      for(let j=0;j<n;j++){
        const x=a+(j+.5)*(c-a)/n;
        B(x,z,3.32,.071,(d-b)*k-.019,.057,steel);
        if(b===175||x<686){
          B(x,z,3.258,2.251,.207,.137,plaster);
          B(x,z,3.235,2.197,.14,.025,white);
        }
        if(j%3===1){
          B(x+10.971,z,3.325,.596,.523,.076,steel);
          for(let i=-2;i<=2;i++)B(x+10.971,z+i*.694,3.313,.499,.022,.018,ink);
        }
        B(x,z,.004,.011,(d-b)*k-.201,.006,steel);
      }
    });
  }
  // Short transverse passages and orientation blades at the junctions.
  for(const [x,b,d]of [[672,194,350],[872,194,350],[955,202,350],[1040,179,350]]){
    B(x,(b+d)*.5,3.352,.073,(d-b)*k,.039,slate);
    for(let z=b+11;z<d;z+=26){
      B(x,z,3.234,.385,1.147,.134,metal);
      B(x,z,3.211,.326,1.086,.029,white);
    }
  }
  for(const [u,v]of [[473,362],[654,362],[864,362],[982,362],[896,270],[681,270],[527,184],[810,184]]){
    const wide=v===184?1.702:2.128;
    B(u,v,2.611,.124,wide,.421,0x394741);
    for(const s of [-1,1])B(u,v+s*wide*.346/k,3.019,.017,.014,.347,metal);
    S('선큰광장  ·  회전문  ↑',u-.679,v,2.824,wide-.124,.194,-Math.PI/2);
    S('원베일리 스퀘어  B1',u+.679,v,2.824,wide-.119,.204,Math.PI/2);
  }
}

export function buildArcade(K){
  withArcade(K,buildRetailSquare);
  shared(K);
  buildCourt(K);
  units.forEach((b,i)=>{
    const F=frame(K,b,i),span=b.original?null:storefront(F);
    K.detail({name:b.id+' · '+(b.title??'진열실'),floor:'B1',poly:b.poly,y0:F.base,y1:F.base+3.4,visibleFrom:shopView(b,F.base)},()=>{
      if(b.original)originalShop(F);else reveals(F,span);
    });
  });
}
