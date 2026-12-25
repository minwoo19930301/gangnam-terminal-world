// The two garden restaurants share an exposed iron frame, not a flat
// shop ceiling. Each truss is fitted to its own roof section. The vaulted
// steakhouse has a continuous lantern, the dining-car room a folded one.
import {bronze,brushed} from './_familleCraft.js';

const both=[-1,1],pi=Math.PI;
const steel={color:0x323536,gloss:.41},iron={color:0x232728,gloss:.34};
const zinc={color:0x7f8580,gloss:.369},copper={color:0x93663f,gloss:.438};
const cream={tex:'concrete',color:0xe6ddd2};
const lamp={tex:'emit',color:0xfff0c8};

function ironDuct(k,f,a,b,v,h,r){
  const end=(s,t,size=r)=>f.xyz(s,v+Math.cos(t)*size,h+Math.sin(t)*size);
  for(let i=0;i<12;i++){
    const l=i*pi/6,q=(i+1)*pi/6,u=(l+q)/2;
    k.K.quad(i%3===0?zinc:0x989c98,[end(a,l),end(b,l),end(b,q),end(a,q)],
      [Math.sin(k.R)*Math.cos(u),Math.sin(u),Math.cos(k.R)*Math.cos(u)]);
    for(const x of [a+.12,b-.12]){
      k.K.quad(steel,[end(x-.038,l,r+.026),end(x+.038,l,r+.026),
        end(x+.038,q,r+.026),end(x-.038,q,r+.026)],
        [Math.sin(k.R)*Math.cos(u),Math.sin(u),Math.cos(k.R)*Math.cos(u)]);
    }
  }
  const l=(a+b)*.5;
  f.box(l,v,h-r-.063,1.171,r*1.6,.134,iron);
  for(let i=0;i<12;i++)f.box(l+(i-5.5)*.091,v,h-r-.079,.041,r*1.53,.031,brushed);
}

function crossFrame(k,f,kind,span,v,h){
  f.box(0,v,h-.083,span,.144,.167,steel);
  f.box(0,v,h-.091,span,.197,.021,zinc);
  f.box(0,v,h+.077,span,.197,.022,zinc);
  for(let j=-2;j<=2;j++){
    const a=span*(j-.5)/5,b=span*(j+.5)/5;
    if(kind)k.beam(f.xyz(a,v,h+.083),f.xyz(b,v,h+.402),.032,steel);
    else for(const side of both)f.box(j*span/5+side*span*.061,v,h+.098,.046,.063,.228,steel);
  }
  f.box(0,v,h+(kind?.402:.329),span,.096,.077,kind?steel:copper);
}

export function hallFrame(k,span,count,kind=0){
  const [left,rear,right,front]=span,len=right-left,d=front-rear;
  const pitch=len/count,v=(front+rear)/2,r=d/2;
  const spring=kind?4.729:4.157,rise=kind?1.812:2.371;
  const f=k.frame(0,v),top=spring+rise;
  const {K,P,R,Y}=k;
  const tints=(kind?[0xb1ced0,0x9fc1bf]:[0xabc6c4,0x93afb1]).map((color,i)=>{
    const key='famFoodLantern'+kind+'-'+i;
    return K.material(key,new K.THREE.MeshLambertMaterial({color,opacity:.324+.136*i,
      transparent:true,depthWrite:false,side:K.THREE.DoubleSide}));
  });
  // K.phys.addRamp supports a sloped pane from above. It is not a
  // room ceiling. Close the volume at the eaves with a taller, narrower
  // strip below the lantern so the walking strip outside remains dark.
  const half=kind?1.713:2.126;
  K.coveredLightWell(k.rect(left+.107,rear+.124,right-.107,front-.124),Y-.081,Y+spring-.101);
  K.coveredLightWell(k.rect(left+.174,v-half,right-.174,v+half),Y+spring-.269,Y+top-.207);
  const section=[];
  if(kind){
    for(const m of [-1,-.76,-.58,-.48,-.47,-.26,0,.26,.47,.48,.58,.76,1]){
      const height=Math.abs(m)>.475?.728*(1-Math.abs(m)):1.812-.929*Math.abs(m);
      section.push([r*m,spring+height]);
    }
  }else{
    const b=(r*r+rise*rise)/(2*rise),half=Math.asin(r/b);
    for(let j=-7;j<=7;j++){
      const t=j*half/7;
      section.push([Math.sin(t)*b,spring+rise-b+Math.cos(t)*b]);
    }
  }
  const up=(i,s,dy=0)=>f.xyz(s,section[i][0],section[i][1]+dy);
  const end=section.length-1;
  for(let i=1;i<=end;i++){
    const [a,u]=section[i-1],[b,w]=section[i];
    const length=Math.hypot(w-u,b-a),z=Math.sin(R)*(u-w)/length;
    const n=[z,(b-a)/length,Math.cos(R)*(u-w)/length];
    const sky=kind?Math.abs((a+b)/(2*r))<.481:i>=5&&i<=end-4;
    const anchor=(left+right)/2;
    K.phys.addRamp(...P(anchor,v+a),...P(anchor,v+b),len*.5,Y+u,Y+w,{tag:'famille'});
    for(let j=0;j<count;j++){
      const x=left+j*pitch;
      if(sky){
        for(let p=0;p<3;p++){
          const lo=x+p*pitch/3,hi=x+(p+1)*pitch/3;
          K.quad(tints[(i+j+p*3)%2],[up(i-1,lo),up(i-1,hi),up(i,hi),up(i,lo)],n);
          if(p)k.beam(up(i-1,lo),up(i,lo),.034,steel);
        }
      }else{
        K.quad(zinc,[up(i-1,x),up(i-1,x+pitch),up(i,x+pitch),up(i,x)],n);
        K.quad(kind?cream:0x807e73,[up(i-1,x,-.077),up(i-1,x+pitch,-.077),
          up(i,x+pitch,-.077),up(i,x,-.077)],n.map(x=>-x));
      }
    }
    k.beam(up(i,left,.009),up(i,right,.009),.051,steel);
    for(const m of both){
      const s=m<0?left:right;
      const a0=f.xyz(s,a,spring-.119),b0=f.xyz(s,b,spring-.119);
      K.quad(kind?tints[0]:tints[1],[a0,b0,up(i,s),up(i-1,s)],
        [m*Math.cos(R),0,-m*Math.sin(R)]);
      k.beam(a0,up(i-1,s),.064,steel);
    }
  }
  for(let j=0;j<=count;j++){
    const s=left+j*pitch;
    for(const m of both){
      const z=m*(r-.121);
      f.box(s,z,.043,.198,.176,spring,steel,true);
      f.box(s,z,.061,.374,.32,.662,kind?bronze:iron);
      f.box(s,z,.718,.418,.331,.084,kind?copper:zinc);
      f.box(s,z,spring-.286,.357,.34,.482,steel);
      k.beam(f.xyz(s,z,spring-.94),f.xyz(s,m*(r-.76),spring+.069),.112,steel);
      for(const a of both)f.box(s+a*.093,z,.084,.029,.279,spring-.14,steel);
    }
    for(let i=1;i<=end;i++){
      k.beam(up(i-1,s,.051),up(i,s,.051),.11,iron);
      k.beam(up(i-1,s,-.216),up(i,s,-.216),.137,steel);
      k.beam(up(i-1,s,.046),up(i,s,-.23),.038,steel);
      k.beam(up(i-1,s,-.051),up(i-1,s,-.247),.063,steel);
    }
    if(kind||j%2===1||j===0||j===count)
      crossFrame(k,k.frame(s,v,0,R+pi/2),kind,d,0,spring-.197);
  }
  for(const m of both){
    f.box(left+len*.5,m*r,spring-.198,len+.167,.251,.22,iron);
    f.box(left+len*.5,m*(r+.014),spring-.039,len+.3,.368,.098,kind?zinc:copper);
  }
  k.detail(kind?'모던눌랑 · 박공지붕 철골 부속':'텍사스데브라질 · 리벳과 노출 덕트',span,()=>{
    for(let j=0;j<count;j++){
      const s=left+j*pitch;
      ironDuct(k,f,s,s+pitch,-r+.713,spring-.619,kind?.172:.21);
      for(const m of both){
        f.box(s+pitch*.5,m*(r-.39),spring-.396,pitch,.114,.085,steel);
        for(let i=-1;i<=1;i++)f.disk(s+pitch*.5+i*pitch*.281,m*(r-.387),spring-.477,.061,.077,lamp,8);
        for(const z of [r-.401,r-.527])f.box(s+pitch*.5,m*z,spring-.331,pitch,.042,.045,copper);
      }
    }
    for(let j=0;j<=count;j++){
      const s=left+j*pitch;
      for(const m of both){
        const z=m*(r-.121);
        for(const y of [1.11,2.485,3.495]){
          f.box(s,z,y,.238,.298,.143,iron);
          for(const x of both)for(const q of both)f.box(s+x*.057,z+q*.152,y+.056,.037,.029,.043,zinc);
        }
        for(const q of both)f.box(s+q*.177,z,.039,.092,.472,.122,iron);
      }
    }
  },true,Y-.112,Y+top);
  return {left,rear,right,front,len,d,pitch,count,spring,r,top,v,f};
}

