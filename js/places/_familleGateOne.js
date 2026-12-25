// Fresh drawing of the Honam side of Famille Station. The upper storey,
// escalators and spacing between the front and rear shops are unchanged.
// Local X is across a shop; negative Z is depth from its entrance.
import {bayFrame,bronze,gold,brushed,blackened,walnut,opal,finishes,galleryGlazing,contact} from './_familleCraft.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {familleY} from './famille_grade.js';
import {hoho,jinjung} from './_familleGateOneMeals.js';
import {keyCoffee,creamLabel,doubleHappiness} from './_familleGateOneDesserts.js';

const pi=Math.PI;
const chalk=0xf1ece2;
const soot={color:0x282727,gloss:.51};
const eggshell={color:0xf7efe3,gloss:.25};
const red={color:0x84372e,gloss:.34};
const ochre={tex:'tile',color:0xe3d6c2,scale:[.64,.64],gloss:.33};
const sand={tex:'tile',color:0xe3dcd2,scale:[.75,.75],gloss:.21};
const cream={tex:'tile',color:0xfff5df,scale:[.57,.57],gloss:.36};
const grey={tex:'tile',color:0xb9aea1,scale:[.7,.7],gloss:.44};
const timber={tex:'wood',color:0xc79767,scale:[2.37,1.19]};
const smoked={tex:'wood',color:0x614435,scale:[2.12,1.52]};
// width and centre of the door, headroom, customer floor, enclosure,
// soffit, joinery. The two short pastry bays open directly onto Gate 1.
const plans={
  19:[keyCoffee,1.93,.338,3.354,cream,chalk,eggshell,gold],
  21:[hoho,1.843,.07,3.654,sand,eggshell,0x756958,brushed],
  23:[creamLabel,4.962,0,3.74,cream,chalk,0xf5f3ef,0xbba68d],
  24:[jinjung,1.913,.035,3.481,ochre,0xf0dbc2,0x8f6f51,red],
  25:[doubleHappiness,1.978,.169,3.618,grey,0xede6de,0xefe6d5,soot]
};

function envelope(k){
  const {f,id,W,D,H,wall,roof,tile,join,left,right,middle,opening,glass}=k;
  const {box}=f;
  const open=id===23;
  box(0,-D/2,.012,W-.024,D-.008,.016,tile);
  box(0,-D/2,H,W-.018,D-.03,.129,roof);
  box(0,-D+.064,.023,W,.128,H+.108,wall,true);
  box(0,-D+.134,.025,W-.237,.053,.101,join);
  for(const m of [-1,1]){
    const p=m*(W*.5-.064);
    box(p,-D/2,.023,.128,D-.138,H+.108,wall,true);
    box(p-m*.072,-D/2,.026,.04,D-.259,.101,join);
    box(p,-.083,.018,.163,.251,id===19||id===24?6.032:3.863,wall,true);
  }
  const top=id===23?3.025:id===25?2.944:2.748;
  const transom=id===19||id===24;
  // Hoho and the two pastry shops sit under the high-window assembly
  // of the boarding hall. The rear units have their own upper wall.
  box(0,-.101,top,W-.126,.191,(transom?6.096:3.894)-top,wall);
  if(transom){
    box(0,.019,3.687,W,.187,.118,0xd3c6ac);
    box(0,-.002,3.791,W,.154,2.178,'ccFamBuffBrick');
    box(0,.032,5.941,W,.198,.177,0xe4d6bc);
    for(const m of [-1,1])box(m*(W*.5-.143),.023,3.8,.231,.208,2.127,'ccFamBuffBrick');
  }
  if(open)return;
  for(const [a,b] of [[-W/2+.124,left],[right,W/2-.124]]){
    const x=(a+b)/2,w=b-a;
    const pier=id===19&&x<0;
    box(x,-.089,.023,w,pier?.159:.034,top-.018,pier?k.limestone:glass,true);
    for(const y of [.024,top-.072])box(x,-.052,y,w,.114,.079,join);
    if(pier)continue;
    const n=Math.ceil(w/1.366);
    for(let j=1;j<n;j++)box(a+w*j/n,-.061,.123,.041,.076,top-.141,join);
    if(id===24)box(x,-.074,2.213,w,.093,.089,join);
    if(id===25)box(x,-.074,2.615,w,.097,.088,join);
  }
  for(const x of [left,right])box(x,-.074,.024,.071,.168,top-.024,join,true);
  box(middle,-.066,2.43,opening,.131,.108,join);
  box(middle,-.081,2.525,opening,.027,top-2.514,glass);
  box(middle,-.081,.029,opening+.057,.32,.018,join);
}

function track(k){
  const {K,f,id,W,H,D,join,left,right,glass}=k;
  const {box,disk}=f;
  if(id!==23)for(const m of [-1,1]){
    const a=m<0?left:right,x=a+m*.477;
    box(x,-.21,.122,.852,.026,2.26,glass);
    for(const u of [a+m*.034,a+m*.923])box(u,-.21,.034,.052,.058,2.398,join);
    for(const y of [.033,2.37])box(x,-.21,y,.929,.061,.062,join);
    for(const y of [1.003,1.336])box(a+m*.172,-.161,y,.028,.121,.027,join);
    box(a+m*.172,-.11,1.003,.035,.041,.362,id===19?bronze:join);
  }
  if(id===21)return; // Timber blades, not the coved retail ceiling.
  for(const m of [-1,1]){
    const x=m*(W/2-.227);
    box(x,-D/2,H-.17,.179,D-.246,.169,0xe8dcc8);
    box(x-m*.089,-D/2,H-.173,.046,D-.311,.035,opal);
  }
  for(let j=0;j<Math.ceil(W/2);j++){
    const x=W*((j+.5)/Math.ceil(W/2)-.5);
    for(let d=.813;d<D-.481;d+=1.73){
      disk(x,-d,H-.037,.091,.043,brushed,12);
      disk(x,-d,H-.048,.073,.023,id===23?{tex:'emit',color:0xf6f8fa}:opal,12);
    }
  }
  contact(K,f,k.middle,-.233,k.opening-.087,.861,.034);
}

export function gateOneShop(K,{P,R,RECT,beam,ground},{id,name,s0,s1,t0,t1,face}){
  const setup=plans[id];
  if(!setup)return false;
  const [furnish,opening,middle,H,tile,wall,roof,join]=setup;
  const W=t1-t0,D=s1-s0;
  const [x,z]=P(face==='N'?s0:s1,(t0+t1)/2);
  const angle=R+(face==='N'?pi:0);
  const f=bayFrame(K,x,z,0,angle),{at}=f;
  const poly=RECT(s0,t0,s1,t1),a=at(id===23?-.693:middle,-(id===23?.655:.751));
  K.zone({place:'famille',name,floor:'1F',sub:'파미에스테이션 1층 '+id+'번',poly,
    y0:0,y1:4.6,priority:10,mapArrival:{x:a.x,z:a.z,y:familleY,yaw:angle}});
  const detail=(label,draw)=>K.detail({name:name+' · '+label,poly,floor:'1F',y0:0,y1:H+.165},draw);
  const orient=(u,v,r=0,h=0)=>{
    const q=at(u,v);
    return bayFrame(K,q.x,q.z,h,angle+r);
  };
  const staff=(u,v,shirt,r=0,opts={})=>{
    const q=at(u,v);
    K.person(q.x,.029,q.z,{rotY:angle+r,shirt,pants:0x393431,...opts});
  };
  const sale=(u,v,samples)=>{
    const q=at(u,v);
    K.interact({shop:name,floor:'1F',x:q.x,y:.03,z:q.z,r:1.162,label:name+' 메뉴 보기'});
    for(const [label,shape,a,b,h,r=0] of samples){
      const p=at(a,b);
      displayGoods(K,{name:name+' · '+label,shape,productName:label,angle:angle+r,
        ground:ground(p.x,p.z),positions:[[p.x,h,p.z]],height:.364,bothSides:true});
    }
  };
  const k={K,f,id,W,D,H,wall,roof,join,tile,timber,smoked,red,soot,angle,
    left:middle-opening*.5,right:middle+opening*.5,middle,opening,
    glass:galleryGlazing(K),detail,orient,staff,sale,beam,rod:beam,...finishes(K)};
  envelope(k);
  detail('입구 레일과 천장',()=>track(k));
  furnish(k);
  return true;
}


// Keep the three authored Blender rooms and their existing occlusion
// tests. Only pass their own display and map information through this
// adapter. The kit, scene culling and shop floor are left untouched.
export function nativeGateOne(K,{P,R,zone,shop,id,s0,t0,s1,t1}){
  const s=(s0+s1)/2;
  // Arrival points are on the customer side of the real door or rail.
  const [enterS,enterT,yaw,payS,payT]={
    8:[s,t1-.804,R+pi*.5,s+3.653,t1-4.648],
    20:[s0+5.661,t1-.828,R+pi*.5,s0+2.367,t1-3.717],
    22:[s-.162,t0+.502,R-pi*.5,s+1.684,t0+.523]
  }[id];
  const [x,z]=P(enterS,enterT),[u,v]=P(payS,payT);
  const person=(a,b,angle,shirt,opts={})=>{
    const [x,z]=P(a,b);
    K.person(x,.046,z,{rotY:R+angle,shirt,pants:0x353433,...opts});
  };
  if(id===20)person(s0+.402,t1-4.178,.037,0xf0ece1);
  if(id===22){
    person(s+1.338,t0+3.114,-pi/2-.062,0x343536);
    person(s-1.652,t0+2.959,-pi/2+.148,0xded9c9);
  }
  if(id===8){
    person(s+5.087,t1-2.344,pi+.158,0x633732);
    for(const [a,d,shirt,yaw] of [[-5.414,2.34,0xbf9883,.113],
      [-3.428,2.34,0x627376,pi-.122],[-5.443,5.02,0x957865,.032],
      [-3.416,7.72,0xb6b1a4,pi+.11]])person(s+a,t1-d,yaw,shirt,{sit:true});
  }
  K.interact({shop,floor:'1F',x:u,y:.037,z:v,r:1.241,label:shop+(id===20?' 계산대':' 메뉴 보기')});
  return (a,b,c,d,opts)=>zone(a,b,c,d,{...opts,mapArrival:{x,z,y:familleY,yaw}});
}

