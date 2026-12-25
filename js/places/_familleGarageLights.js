import {overhead} from './_familleGardenRoof.js';

// Services hang from the soffits, clear of each flight. Round sections
// are modelled across the entire span, with real collars and saddles.
import {brushed,blackened} from './_familleCraft.js';
const pi=Math.PI,both=[-1,1];
const conduit={color:0x86857d,gloss:.354},tray={color:0x525955,gloss:.298};
const cable={color:0x383733,gloss:.335};
const blue={color:0x26609c,gloss:.416},ochre={color:0xdd9f26,gloss:.327},red=0x9b3c33;
const white=0xd9dcd6,light={tex:'emit',color:0xecefdc},warm={tex:'emit',color:0xfff0cd};

function pipe(k,f,s,t,v,h,r,colour,n=8){
  const R=f.at(0).rotY,c=Math.cos(R),u=Math.sin(R);
  const p=(x,a)=>f.xyz(x,v+r*Math.cos(a),h+r*Math.sin(a));
  for(let j=0;j<n;j++){
    const a=j*2*pi/n,b=(j+1)*2*pi/n,m=(a+b)/2;
    k.K.quad(colour,[p(s,a),p(t,a),p(t,b),p(s,b)],
      [u*Math.cos(m),Math.sin(m),c*Math.cos(m)]);
  }
}

function fluorescent(f,s,v,h,length,cool=true,axis=0){
  const box=(x,z,y,w,d,t,m)=>axis?f.box(s+z,v+x,h+y,d,w,t,m):f.box(s+x,v+z,h+y,w,d,t,m);
  box(0,0,.084,length+.142,.342,.141,tray);
  box(0,0,.066,length+.176,.363,.031,white);
  for(const m of both){
    box(0,m*.081,.012,length,.068,.057,cool?light:warm);
    box(m*(length*.5+.015),0,0,.054,.293,.071,brushed);
    box(0,m*.151,.033,length+.07,.019,.047,brushed);
  }
}

function cradles(k,f,v,h,a,b,span){
  for(let j=0;j<=span;j++){
    const x=a+(b-a)*j/span;
    f.box(x,v,h-.213,.089,1.393,.068,blackened);
    f.box(x,v,h-.207,.063,1.427,.027,brushed);
    for(const m of both){
      f.box(x,v+m*.596,h-.219,.036,.039,.802,brushed);
      f.box(x,v+m*.596,h+.516,.112,.126,.098,tray);
      f.box(x,v+m*.596,h-.24,.073,.074,.045,brushed);
    }
    pipe(k,f,x-.071,x+.071,v-.086,h,.146,brushed,8);
    pipe(k,f,x-.042,x+.042,v-.086,h,.149,tray,8);
  }
}

function carrier(k,i,start,end){
  const level=k.level[i],top=k.clear[i],f=k.frame(0,0,level);
  const h=top-.652,v=6.047;
  const runs=[[v-.461,h+.069,.081,ochre],[v-.086,h,.136,blue],
    [v+.284,h+.062,.064,conduit],[v+.459,h+.069,.046,blackened]];
  for(const [z,y,r,m] of runs)pipe(k,f,start,end,z,y,r,m);
  pipe(k,f,start,end,12.846,h+.028,.084,red);
  pipe(k,f,start,end,13.103,h+.028,.047,conduit);
  const bays=Math.max(1,Math.round((end-start)/4));
  cradles(k,f,v,h,start+.477,end-.444,bays);
  for(let j=0;j<bays;j++){
    const x=start+(end-start)*(j+.5)/bays;
    f.box(x,12.943,h-.094,.074,.55,.045,blackened);
    for(const m of both)f.box(x,12.943+m*.228,h-.081,.027,.031,.716,brushed);
    if(j%2===0){
      f.disk(x+.531,12.846,h-.274,.031,.199,red,8);
      f.disk(x+.531,12.846,h-.305,.066,.049,brushed,8);
    }
  }
  const mid=(start+end)*.5,len=end-start;
  f.box(mid,10.684,top-.393,len,.633,.154,cable);
  for(const m of both)f.box(mid,10.684+m*.332,top-.411,len,.042,.185,conduit);
  for(let j=0;j<bays*4;j++){
    const x=start+(end-start)*(j+.5)/(bays*4);
    f.box(x,10.684,top-.434,.051,.706,.033,brushed);
  }
  for(let j=0;j<bays;j++){
    const x=start+(end-start)*(j+.5)/bays;
    for(const m of both){
      f.box(x,10.684+m*.519,top-.546,.039,.04,.547,brushed);
      f.box(x,10.684+m*.423,top-.546,.067,.327,.056,blackened);
    }
    fluorescent(f,x,10.68,top-.64,1.663,i!==0,1);
    if(x>7)fluorescent(f,x,14.897,top-.391,1.234,i!==0);
    const front=i===0?x<46.997||x>62.661:i===1?x<32.78||x>44.974:x<65.554||x>78.981;
    if(front)fluorescent(f,x,3.247,top-.37,1.387,true);
  }
}

function gateBoard(k,i,x,v,title,direction,colour=0x254f73){
  const y=k.level[i],high=i===0?3.464:2.213;
  const f=k.frame(x,v,y,k.R+direction*pi/2);
  const w=title.length>8?2.382:1.893;
  f.box(0,0,high,w,.133,.421,blackened);
  f.box(0,.079,high+.033,w-.059,.057,.352,colour);
  f.box(0,.081,high-.011,w+.093,.074,.046,brushed);
  f.box(0,.063,high-.027,w-.131,.029,.017,light);
  f.sign(title,0,.116,high+.211,w-.156,.26,'#fffcef',{pxPerM:166});
  for(const m of both)f.box(m*(w*.5-.232),0,high+.378,.037,.037,k.clear[i]-high-.369,brushed);
}

function extLight(k,i,a,b){
  const y=k.level[i],f=k.frame(0,0,y),upper=[4.742,3.747,3.248][i];
  // A conduit returns before the curved service aisle so the through
  // route retains the same clear height.
  const left=104.85+91.9*a/13,right=104.85+91.9*b/13;
  pipe(k,f,left,right,6.027,upper-.569,.07,ochre);
  pipe(k,f,left,right,6.338,upper-.524,.108,blue);
  for(let j=a;j<b;j++){
    const x=104.85+91.9*(j+.5)/13;
    const side=x<156?16.364:16.311+.6*(x-156);
    const v=x<156?9.239:Math.min(side-1.848,9.239+.605*(x-156));
    f.box(x,6.182,upper-.711,.073,.634,.067,blackened);
    for(const m of both)f.box(x,6.18+m*.286,upper-.677,.031,.036,.684,brushed);
    for(const z of [2.453,5.163,v,side-2.043]){
      fluorescent(f,x,z,upper-.458,2.472,i>0);
      for(const m of both)f.box(x+.873*m,z,upper-.338,.039,.055,.369,tray);
    }
    if(x>167)fluorescent(f,x,v-5.261,upper-.458,2.018);
  }
}

export function exposedServices(k){
  for(let i=0;i<3;i++){
    for(let j=0;j<4;j++){
      const left=.289+26.079*j,right=left+26.079;
      k.detail(i,'파미에 '+(i+1)+'층 배관과 조명 '+(j+1),()=>overhead(k,i,()=>{
        if(i===2&&j===0){
          carrier(k,i,left,7.692);
          carrier(k,i,7.692,right);
        }else carrier(k,i,left,right);
      }),
        true,k.rect(left,2.124,right,15.947));
    }
    k.detail(i,'파미에 '+(i+1)+'층 동측 차로 안내',()=>{
      if(i===1){
        gateBoard(k,i,39.918,10.171,'장애인 주차  ↗',1,0x285382);
        gateBoard(k,i,59.323,10.124,'주차장 2층',-1);
      }else if(i===0){
        gateBoard(k,i,43.416,9.153,'2층  계단  ↑',-1);
      }else{
        gateBoard(k,i,57.126,9.183,'↖  4층  파미에가든',-1);
      }
    },true,k.rect(38.493,7.155,60.014,12.678));
    for(let j=0;j<3;j++){
      const a=j*4,b=j===2?13:a+4;
      k.detail(i,'파미에 '+(i+1)+'층 동측 차로 설비 '+(j+1),()=>overhead(k,i,()=>extLight(k,i,a,b),true),
        true,k.rect(104.794+91.9*a/13,.291,104.966+91.9*b/13,j===2?40.741:17.873));
    }
  }
}

