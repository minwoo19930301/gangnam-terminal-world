// A3 is a white steel stair in the parking photographs. A gray steel
// flight near A8 leads to the west entrance of the steakhouse. A common
// datum drives the stair opening, physical ramp, stringers and handrail.
import {brushed,opal,blackened,bronze} from './_familleCraft.js';
import {deckRail} from './_familleDeck.js';

const steel={color:0xe7e6dc,gloss:.34},green={color:0x31483d,gloss:.349};
const copper={color:0x997856,gloss:.391},ink=0x262d2e,blue=0x2a6495;
const concrete={tex:'concrete',color:0xcac8bf};
const antiSlip={tex:'metal',color:0xf2d077,scale:[.51,.22]};
const side=[-1,1],pi=Math.PI;
const flight=[
  {s:48,t:62,v:4.25,a:0,b:5,w:1.9,lip:.26},
  {s:34.1,t:43.7,v:2.1,a:5,b:9,w:1.8,lip:.36},
  {s:66.53,t:78.03,v:4.25,a:9,b:12.6,w:1.9,lip:.26},
];
export function parkingOpening(k,i){
  const {s,t,v,w,lip}=flight[i],r=w*.5+lip,d=Math.sign(t-s);
  const x=s-.212*d;
  return k.rect(Math.min(t,x),v-r,Math.max(t,x),v+r);
}

function curb(k,i){
  const {s,t,v,w,b,lip}=flight[i],r=w*.5+lip,d=Math.sign(t-s);
  const x=s-.212*d,top=b-k.Y;
  const rim=i===2?0x676e6e:steel,hand=i===2?copper:brushed;
  deckRail(k,[x,v-r],[x,v+r],top,rim,hand,i===1);
  for(const m of side){
    deckRail(k,[x,v+r*m],[t,v+r*m],top,rim,hand,i===1);
    k.frame((t+x)/2,v+m*(r-lip*.5),top).box(0,0,-.127,Math.abs(t-x),lip+.033,.128,rim);
    // Solid curb returns to the top step. Only the step width is open.
    const f=k.frame(t,v,top);
    f.box(0,m*(w*.5+lip*.5),.018,.096,lip,.991,rim,true);
    f.box(0,m*(w*.5+lip*.5),1,.115,lip+.094,.109,hand);
    f.box(0,m*(w*.5+.029),.114,.107,.094,.73,ink);
  }
}

function signAt(k,s,v,y,d,label,w=1.88){
  const f=k.frame(s,v,y-k.Y,k.R+d*pi/2);
  const trim=y>13?green:blue;
  f.box(0,0,0,w,.164,.443,trim);
  f.box(0,.079,.372,w,.027,.033,brushed);
  f.box(0,.078,-.018,w+.06,.12,.037,ink);
  f.box(0,.113,-.022,w-.066,.059,.026,opal);
  f.sign(label,0,.091,.202,w-.186,.218);
}

function flightSign(k,i){
  const {s,t,v,a,b}=flight[i],dir=Math.sign(t-s);
  const finish=i===2?0x676e6e:steel;
  const s0=s-dir*.244;
  const f=k.frame(s0,v,a-k.Y);
  const bottom=i===1?2.296:2.358;
  signAt(k,s0,v,a+bottom,-dir,['2층  파미에스테이션','3층  주차장','4층  파미에가든'][i],2.219);
  signAt(k,s0+dir*.176,v,a+bottom,dir,['1층  주차장','2층  파미에스테이션','3층  주차장'][i],2.219);
  for(const m of side){
    f.box(0,m*1.054,.015,.097,.097,bottom,finish,true);
    f.box(0,m*1.054,.021,.163,.166,.204,blackened);
    for(let n=0;n<5;n++)f.box(0,m*1.054,.203+n*.127,.104,.104,.127,n%2?ink:0xeec341);
  }
  if(i!==2){
    const top=k.frame(t,v,b-k.Y);
    for(const m of side)top.box(.042*dir,m*1.018,1.1,.074,.074,1.333,steel);
    signAt(k,t+dir*.04,v,b+2.358,dir,i===1?'2층  파미에스테이션':'1층  주차장',2.196);
    signAt(k,t-dir*.134,v,b+2.358,-dir,i===1?'4층 계단  A8  ↑':'2층  주차장',2.196);
  }
}

export function parkingFlight(k,i){
  const {s,t,v,a,b,w}=flight[i],run=Math.abs(t-s),dir=Math.sign(t-s);
  const {P,K,beam,Y}=k,h=b-a,steps=Math.round(h/.17);
  const cap=i===2?0x596767:brushed,web=i===2?0x787e7c:steel;
  K.stairs(...P(s,v),...P(t,v),{ya:a,yb:b,w,mat:i===1?0xdadcd5:concrete,
    nosing:antiSlip,sideMat:i===1?steel:0x989c98,rails:false});
  K.phys.addWall(...P(t,v-w*.5),...P(t,v+w*.5),a-.026,b-.087,.062,'famille');
  const f=k.frame(s,v,a-Y);
  for(const m of side){
    const z=m*w*.5;
    const tip=(x,r,over=0)=>f.xyz(x*dir,z+over*m,x/run*h+r);
    for(const [dy,r,c,depth] of [[.067,.167,web,.012],[.168,.076,ink,.033],
      [.265,.029,cap,.027],[.776,.033,brushed,.021],[.96,.059,cap,.024],[1.034,.079,web,.022]])
      beam(tip(0,dy,depth),tip(run,dy,depth),r,c);
    for(let n=0;n<steps;n++){
      const x=n*run/steps,q=(n+1)*run/steps,r=(n+1)*h/steps;
      // A side rail that only follows the slope lets a walker enter the
      // mass at the upper end. Close the whole wedge down to floor level.
      K.phys.addWall(...P(s+dir*x,v+z),...P(s+dir*q,v+z),a-.024,a+r+1.071,.058,'famille');
      for(const d of [.057,.092,.127])f.box((x+d)*dir,m*w*.246,r+.004,.014,w*.41,.004,0x605e54);
      if(n%3===0){
        f.box(dir*(x+.148),z-.128*m,r+.005,.126,.071,.012,ink);
        f.box(dir*(x+.148),z-.128*m,r+.017,.086,.036,.007,opal);
      }
    }
    const divisions=Math.ceil(run/1.293);
    for(let j=0;j<=divisions;j++){
      const x=run*j/divisions;
      beam(tip(x,.123),tip(x,1.066),.063,web);
      f.box(x*dir,z,h*x/run+.139,.117,.126,.061,cap);
      if(j===divisions)continue;
      const q=run*(j+1)/divisions;
      for(const a of [.25,.5,.75]){
        const u=x+(q-x)*a;
        beam(tip(u,.235),tip(u,.968),.027,web);
      }
      if(j%2===0){
        const u=x*.801+q*.199;
        beam(tip(u,.125,.089),tip(q-.186,.125,.089),.029,opal);
      }
    }
    // A sequence of closed stringer panels, with solid toe and inspection
    // hatches on the service side at the tall end.
    for(let n=1;n<divisions;n++){
      const x=run*n/divisions,y=h*n/divisions;
      f.box(x*dir,z+.022*m,.016,.057,.061,Math.max(.121,y-.018),web);
      if(y>2.385){
        const h0=y*.444;
        const l=k.frame(s+(x-.524)*dir,v+z+.013*m,a-Y,m===1?k.R:k.R+pi);
        l.box(0,.022,h0-.501,.761,.061,1.121,web);
        l.box(0,.067,h0-.452,.674,.031,1.017,0x818988);
        for(let louver=0;louver<7;louver++)l.box(0,.092,h0+.087+louver*.056,.571,.089,.021,brushed);
        l.box(.218,.107,h0-.136,.033,.048,.185,ink);
      }
    }
    f.box(dir*run*.5,z+.029*m,.013,run-.039,.075,.122,web);
  }
  curb(k,i);
  flightSign(k,i);
}


export function gardenStairCover(k){
  const {K,beam}=k;
  const {s,t,v}=flight[2],left=s-.511,right=t+.339,h=2.771,w=1.406;
  const f=k.frame(0,v),n=8,bays=8;
  K.coveredLightWell(k.rect(left+.14,v-1.138,right-.337,v+1.138),k.Y-.23,k.Y+h+.091);
  const pt=(s,i,extra=0)=>{
    const r=i*2/n-1;
    return f.xyz(s,w*r,h+.495*(1-r*r)+extra);
  };
  const panes=[0xaccbc7,0x7eb5be].map((color,i)=>K.material('famLiftRoof'+i,
    new K.THREE.MeshLambertMaterial({color,transparent:true,opacity:.257+i*.059,
      side:K.THREE.DoubleSide,depthWrite:false})));
  for(let j=0;j<=bays;j++){
    const s=left+(right-left)*j/bays;
    for(const m of side){
      const z=m*1.244;
      f.box(s,z,.005,.097,.11,2.847,green,true);
      f.box(s,z,.029,.168,.172,.289,ink);
      f.box(s,z,.279,.189,.191,.053,copper);
      f.box(s,z,h-.178,.164,.168,.171,green);
      beam(f.xyz(s,z,h-.509),f.xyz(s,m*.81,h+.168),.057,green);
      if(j%2===0){
        f.box(s,z-m*.086,2.252,.134,.109,.419,ink);
        f.box(s,z-m*.147,2.289,.118,.043,.332,opal);
      }
      if(j===bays)continue;
      const t=left+(right-left)*(j+1)/bays;
      const normal=[m*Math.sin(k.R),0,m*Math.cos(k.R)];
      const q=(u,y)=>f.xyz(u,z,y);
      K.quad(panes[0],[q(s,1.179),q(t,1.179),q(t,h-.049),q(s,h-.049)],normal);
    }
    for(let i=0;i<n;i++){
      beam(pt(s,i),pt(s,i+1),.071,green);
      if(j===bays)continue;
      const t=left+(right-left)*(j+1)/bays;
      const normal=(2*(i+.5)/n-1)*.705;
      K.quad(panes[(i+j)%2],[pt(s,i,.027),pt(t,i,.027),pt(t,i+1,.027),pt(s,i+1,.027)],
        [Math.sin(k.R)*normal,1,Math.cos(k.R)*normal].map(c=>c/Math.hypot(1,normal)));
    }
    if(j%2===0){
      f.box(s,0,h-.035,.081,2.524,.094,green);
      f.box(s,0,h-.059,.099,1.114,.046,opal);
    }
  }
  for(let i=0;i<=n;i++){
    const a=pt(left,i,.045),b=pt(right,i,.045);
    beam(a,b,.042,brushed);
  }
  for(const m of side){
    f.box((left+right)*.5,m*(w-.052),h-.055,right-left+.174,.207,.139,green);
    f.box((left+right)*.5,m*(w+.063),h+.009,right-left+.186,.046,.098,copper);
    f.box((left+right)*.5,m*1.244,1.684,right-left,.091,.053,bronze);
    f.box((left+right)*.5,m*1.244,2.546,right-left,.092,.077,green);
    const end=k.frame(right+.024*m,v,0,k.R+m*pi*.5);
    end.box(0,0,2.251,2.375,.069,.5,green);
    end.sign(m===1?'3층  주차장   ↓':'파미에가든',0,.059,2.501,2.003,.243);
    f.disk(left+.113,m*1.365,.011,.061,2.791,brushed,10);
  }
  // The west screen protects the void and cannot be entered.
  f.box(left+.188,0,1.164,.03,2.358,1.533,panes[0]);
  f.box(left+.159,0,1.688,.089,2.441,.048,green);
  f.box(left+.159,0,2.574,.089,2.441,.048,green);
  f.box(left+.159,0,1.157,.089,.069,1.612,green);
}

