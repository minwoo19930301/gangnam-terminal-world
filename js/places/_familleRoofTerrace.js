// The south walk is kept entirely clear between v=15.9 and v=19.8.
// Loose furniture, planting and stone choices are interpretations, not
// a claim that the current roof fits these exact benches or planting bays.
import {westGardenDatum,eastGardenDatum} from './_familleGarageCap.js';
import {relief} from '../banpo_relief.js';
import {brushed,blackened,opal,walnut,contact} from './_familleCraft.js';

const pair=[-1,1],tau=2*Math.PI;
const bronze={color:0x786344,gloss:.32},iron={color:0x383b37,gloss:.42};
const coping={tex:'darkstone',color:0x77756d,scale:[1.88,1.12],gloss:.22};
const granite={tex:'famWalkGranite',color:0xfaf9ee,scale:[1.44,.78]};
const timber={tex:'wood',color:0xa87547,scale:[1.77,.47],gloss:.27};
const barkMulch={tex:'grass',color:0x413725,scale:[.79,1.83]};
const brushedSteel={color:0xb7b7b2,gloss:.69};

function textures(K){
  K.texture('famWalkGranite',384,192,(g,w,h)=>{
    const r=K.rand(8156);
    const units=['#bba99a','#b29f92','#b4a497','#b3a292'];
    g.fillStyle='#837971';g.fillRect(0,0,w,h);
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      g.fillStyle=units[i+j*2];g.fillRect(i*192+1,j*96+1,190,94);
      g.fillStyle='#e3d5c5a8';g.fillRect(i*192+1,j*96+1,190,.88);
    }
    for(let j=0;j<14100;j++){
      const d=.46+r()**1.62*2;
      g.fillStyle=j%3===0?'rgba(88,60,45,.18)':j%2?'rgba(242,234,211,.42)':'rgba(100,96,88,.214)';
      g.fillRect(r()*w,r()*h,d,d*.76);
    }
  },[1.44,.78]);
  K.texture('famTrenchDrain',256,64,(g,w,h)=>{
    g.fillStyle='#575653';g.fillRect(0,0,w,h);
    for(let j=0;j<2;j++){
      g.fillStyle='#908f85';g.fillRect(0,59*j,w,5);
      g.fillStyle='#dad7c8';g.fillRect(0,59*j,w,1);
    }
    for(let q=0;q<16;q++){
      const i=q*16;
      g.fillStyle='#86877f';g.fillRect(i,7,16,50);
      g.fillStyle='#2b2d2b';g.fillRect(i+3,9,8,46);
      g.fillStyle='#1a1f20';g.fillRect(i+3,9,2,46);
      g.fillStyle='#bfbeb8';g.fillRect(i+11,9,2,46);
    }
    g.fillStyle='#646662';g.fillRect(0,0,2,h);
  },[.815,.173]);
}

function trim(k,start,end,rise){
  const {K,P,Y}=k;
  const band=(a,b,z,d,h,m,period=1)=>{
    const pts=[[a,z],[b,z],[b,z+d],[a,z+d]];
    K.quad(m,pts.map(([x,v])=>{const p=P(x,v);return [p[0],Y+h,p[1]];}),
      [0,1,0],[[a/period,0],[b/period,0],[b/period,1],[a/period,1]]);
  };
  K.withTerrainSurface(rise,()=>{
    for(let a=start;a<end-.01;a+=4){
      const b=Math.min(end,a+4);
      // A slot drain, two matching grain bands and short brass pins in
      // the paving replace the bright red checkerboard at the shopfronts.
      band(a,b,15.498,.194,.011,blackened);
      band(a,b,15.509,.173,.017,'famTrenchDrain',.815);
      band(a,b,15.357,.134,.011,coping,2.3);
      band(a,b,9.668,.047,.011,blackened);
      band(a,b,9.721,.171,.011,granite,1.7);
      band(a,b,9.895,.028,.014,bronze);
      if(b-a>3.36){
        const x=a+.617;
        const f=k.frame(x,9.826);
        f.disk(0,0,.013,.043,.009,brushedSteel,9);
      }
    }
  });
}

function outline(w,d,c){
  const x=w*.5,z=d*.5,m=Math.min(c,z*.823);
  return [[-x,-z+m],[-x+m,-z],[x-m,-z],[x,-z+m],[x,z-m],[x-m,z],[-x+m,z],[-x,z-m]];
}

function stoneBed(k,s,v,w,d,h,seed,short){
  const {K,Y,P,R}=k,poly=(b=0)=>outline(w+b,d+b,.287).map(([x,z])=>P(s+x,v+z));
  const wall=(b,lo,hi,m)=>{
    const pts=poly(b);
    for(let i=0;i<8;i++){
      const [x,z]=pts[i],[u,t]=pts[(i+1)%8],a=u-x,c=t-z,l=Math.hypot(a,c);
      K.quad(m,[[x,Y+lo,z],[u,Y+lo,t],[u,Y+hi,t],[x,Y+hi,z]],
        [c/l,0,-a/l],[[0,0],[l/1.46,0],[l/1.46,(hi-lo)/.746],[0,(hi-lo)/.746]]);
    }
  };
  K.phys.addPolyWalls(poly(.045),Y-.022,Y+Math.max(.56,h),.037,'famille');
  const f=k.frame(s,v);
  contact(K,f,0,0,w+2.3,d+1.92,.021);
  wall(-.092,.004,.083,iron);
  wall(-.047,.08,.126,coping);
  wall(0,.122,h-.093,short?coping:granite);
  wall(-.018,h-.095,h-.071,blackened);
  wall(.07,h-.072,h,short?granite:coping);
  K.hpoly(short?granite:coping,poly(.07),Y+h,true,[poly(-.224)],R);
  wall(-.224,h-.081,h,iron);
  K.hpoly(barkMulch,poly(-.215),Y+h-.077,true,null,R);
  for(const side of pair){
    f.box(side*(w*.5-.334),0,h-.19,.017,d+.006,.085,iron);
    for(let j=1;j<w/1.691;j++){
      const dx=side*((w*.5-.346)-j*1.416);
      if(dx*side<0)break;
      f.box(dx,side*(d*.5+.003),.126,.013,.01,h-.215,0x746960);
    }
  }
  // Low slatted bronze beacon at the end of the bed. Dark slots break
  // up the opal part so the aperture reads by day as well as at night.
  const side=seed%2?1:-1,x=(w*.5-.346)*side;
  f.box(x,0,h-.102,.161,.161,.639,iron);
  f.box(x,0,h+.524,.153,.153,.164,opal);
  for(const dy of [.529,.574,.619,.664])f.box(x,0,h+dy,.17,.17,.017,bronze);
  f.box(x,0,h+.681,.182,.182,.034,blackened);
  const [px,pz]=P(s+x,v);
  if(v>10||seed%2){
    const datum=s>104.86?eastGardenDatum:westGardenDatum;
    K.streetLight?.(px,Y+h+.604+datum(px,pz)-relief(px,pz),pz,.027);
  }
  return f;
}


// Line the benches with dense low sprays and upright amber sedges. One
// section is split into two leaf faces to catch a narrow highlight.
function sedge(k,f,x,z,y,rnd,h){
  const green=[0x495e40,0x7b8c50,0x7d8151,0x687b43,0x9a995a];
  for(let j=0;j<23;j++){
    const a=j*2.397+rnd()*.325,dx=Math.sin(a),dz=Math.cos(a);
    const lean=h*(.283+.473*rnd()),H=h*(.741+.448*rnd()),w=.011+rnd()*.023;
    const leaf=(offset,q,t)=>f.xyz(x+dz*offset*w+q*lean*dx,z-dx*offset*w+q*lean*dz,y+t*H);
    const m=green[Math.floor(rnd()*green.length)];
    for(const sign of pair){
      k.K.quad(m,[leaf(-1,.117,0),leaf(1,.117,0),leaf(.67,.372,.686),leaf(-.67,.372,.686)],[sign*dx,.263,sign*dz]);
      k.K.quad(m,[leaf(-.67,.372,.686),leaf(.67,.372,.686),leaf(.031,1,1),leaf(-.031,1,1)],[sign*dx,.638,sign*dz]);
    }
    if(j%7===0){
      k.beam(leaf(0,.127,.01),leaf(0,.614,1.31),.008,0xb4a46b);
      k.beam(leaf(0,.614,1.31),leaf(0,.731,1.55),.022,0xc8b888);
    }
  }
}

function boxwood(k,f,x,z,y,rnd,scale){
  const {K}=k;
  for(let i=0;i<5;i++){
    const r=scale*(.78+.237*rnd()),a=i*2.41;
    const u=x+Math.cos(a)*scale*.603,v=z+Math.sin(a)*scale*.603;
    const c=i?0x4a6235:0x5b763f;
    K.dome({...f.at(u,v),y:k.Y+y+r*.535,rx:r*1.08,ry:r*.775,rz:r*.908,
      seg:8,rings:4,hemi:false,mat:{tex:'grass',color:c,scale:[.721,.789]}});
    for(let j=0;j<7;j++){
      const az=j*2.742+1.286*i,du=Math.cos(az),dv=Math.sin(az);
      const b=y+r*(.974+rnd()*.312),span=r*(.447+rnd()*.355);
      const p=(q,t,h)=>f.xyz(u+span*du+t*du+q*dv,v+span*dv+t*dv-q*du,b+h);
      K.quad([0x687e41,0x446545,0x627c4e,0x52723d][(i+j)%4],[p(0,-.083,-.116),p(.063,0,0),p(.013,.092,.045),p(-.059,0,-.015)],
          [du*.627,.755,dv*.627]);
    }
  }
}

function foliage(k,f,w,d,h,seed){
  const rnd=k.K.rand(seed+71863),n=Math.max(2,Math.round((w-.85)/.583));
  for(let i=0;i<n;i++){
    const x=(w-1.218)*(i/(n-1)-.5);
    const z=(i%2?1:-1)*(d*.5-.421)*(.73+.21*rnd());
    if(i%3===0)sedge(k,f,x,z,h-.075,rnd,.284+rnd()*.275);
    else boxwood(k,f,x,z,h-.073,rnd,.259+.084*rnd());
    if(d>1.62){
      const v=-z+.051;
      if(i%3===2)sedge(k,f,x+.028,v,h-.075,rnd,.323+rnd()*.212);
      else boxwood(k,f,x,v,h-.073,rnd,.256+.1*rnd());
    }
  }
}

function bench(k,s,v,w,side,people){
  const {K,Y,R}=k;
  const f=k.frame(s,v,0,R+(side>0?0:Math.PI)),c=w*.5-.21;
  const pts=[[-w/2,-.219],[w/2,-.219],[w/2,.246],[-w/2,.246]].map(([x,z])=>{
    const p=f.at(x,z);return [p.x,p.z];
  });
  K.phys.addPolyWalls(pts,Y,Y+.463,.024,'famille');
  contact(K,f,0,0,w+1.18,1.257,.023);
  for(const d of pair){
    f.box(c*d,0,.018,.11,.434,.063,blackened);
    for(const z of [-.168,.172])f.box(c*d,z,.061,.073,.081,.332,iron);
    f.box(c*d,0,.331,.089,.485,.074,iron);
    for(const z of [-.143,.152])f.disk(c*d,z,.449,.011,.005,brushed,7);
  }
  f.box(0,0,.309,w-.263,.059,.074,blackened);
  for(let j=0;j<6;j++){
    const z=(j-2.5)*.082;
    f.box(0,z,.399,w,.072,.049,j%3===0?walnut:timber);
    f.box(0,z+.032,.447,w-.006,.009,.004,0xc1996a);
  }
  for(const [x,yaw,shirt,outfit] of people){
    const p=f.at(x,-.009);
    K.person(p.x,Y+.012,p.z,{rotY:p.rotY+yaw,sit:true,shirt,pants:0x3b4244,outfit});
  }
}

export function roofTerrace(k){
  const {K,P,Y}=k;
  textures(K);
  trim(k,.137,95.7,westGardenDatum);
  trim(k,120.662,158.74,eastGardenDatum);
  const groups=[
    // S, V, width, depth, height, tree, bench faces, visitors
    [11.47,3.466,5.083,2.286,.537,'zelkova',1,[[-1.12,.117,0x6f7a85,'shirt'],[-.134,-.27,0xb98765,'blouse']]],
    [18.16,7.743,3.86,1.775,.427,'pine',0,[]],
    [26.284,3.674,6.528,2.211,.572,'zelkova',1,[[1.661,-.463,0x586957,'cardigan']]],
    [33.581,7.287,3.679,1.693,.406,null,-1,[[.623,-.143,0x72504c,'suit']]],
    [39.214,3.742,5.711,2.227,.571,'pine',1,[]],
    [18.036,13.877,3.637,1.452,.391,'pine',0,[]],
    [27.537,14.366,3.567,1.497,.375,null,0,[]],
    [35.425,13.404,2.71,1.337,.358,'zelkova',0,[]],
    [44.551,14.371,2.98,1.339,.376,'pine',0,[]],
    [58.826,14.164,2.847,1.224,.412,null,0,[]],
    [67.641,13.942,4.115,1.678,.388,'zelkova',0,[]],
    [88.417,14.442,3.608,1.356,.401,null,0,[]],
    [126.562,13.966,3.154,1.354,.419,'pine',0,[]],
    [145.31,14.263,3.548,1.254,.366,null,0,[]],
  ];
  groups.forEach(([s,v,w,d,h,kind,seat,people],index)=>{
    const datum=s>104.86?eastGardenDatum:westGardenDatum;
    K.withTerrainSurface(datum,()=>{
      const f=stoneBed(k,s,v,w,d,h,index,v>10);
      if(kind){
        const [x,z]=P(s+(index%2?.15:-.13)*w,v);
        K.tree(x,z,{h:3.97+Math.sin(index+3)*.598,y:Y+h-.065,kind});
      }
      if(seat)bench(k,s,v+seat*(.339+d*.5),w-.721,seat,people);
      k.detail('파미에가든 돌화단 '+(index+1),[s-w*.5-.6,v-d*.5-.4,s+w*.5+.6,v+d*.5+.4],
        ()=>foliage(k,f,w,d,h,index),true,Y-.54,Y+3.3);
    });
  });
}
