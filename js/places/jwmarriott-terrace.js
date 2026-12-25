import {diningFurniture} from './jwmarriott-seating.js';
// HAEAHN's roof photograph (project 3123, fifth view) shows the planted
// garden reaching the bowed drop-off. The hotel model already has a terrace
// north of MOBO and a walk to the west. Extend both over the existing high
// arrival soffit, without moving the older dining rooms or lift.
const y=30.5, entryU=1.4;
const metal={tex:'metal',color:0x554a3b},rail=0x383337;
const glass={tex:'glass',color:0x9bb3b5},wood={tex:'wood',color:0xae7b50};
const lamp={tex:'emit',color:0xffe4a5};
const paving={tex:'darkstone',color:0xb1aba2,gloss:.21};
const gates=[-9.414,17.511];

export function gardenGates(P){
  return gates.map(u=>{const [x,z]=P(u,60.5);return {x,z,w:2.48,y0:y-.05,y1:y+1.49};});
}

function roofLine(P,back){
  const arc=[];
  for(let k=0;k<=12;k++){
    const x=6-k;
    arc.push([entryU+x,back+.177+.86*(1-(x/6)**2)]);
  }
  const path=[[27.125,60.5],[27.125,back-.091],[13.96,back-.091],[13.96,back+.177],...arc,[-11.116,back+.177],[-11.116,60.5]];
  return {arc,path,world:path.map(a=>P(...a))};
}

// One continuous walkway on a load-bearing slab with a continuous perimeter
// guard. Openings are only in the two old parapets on the shared v=60.5 edge.
export function garden(K,{P,B,CY,WL,ROD,TREE,MAN,SG,ZN,DETAIL,DEC,ROUND,PLACESETTING,R,back}){
  const {arc,path,world}=roofLine(P,back);
  const seats=()=>diningFurniture(K,{P,y:y+.027,R,B,CY,ROD,MAN,PLACESETTING,ROUND,SG});
  const pt=(x,h,z)=>{const [x0,z0]=P(x,z);return [x0,y+h,z0];};
  const box=(x,z,h,w,d,t,mat,solid=false,r=0)=>B({u:x,v:z,y:y+h,w,d,h:t,r,mat,solid});
  const post=(x,z,r,h,mat,b=.03)=>CY(x,z,y+b,r,h,mat,{solid:false,seg:8});
  const lights=(x,z,h,power)=>{const [px,pz]=P(x,z); K.streetLight?.(px,y+h,pz,power);};
  K.slab(world,y,{mat:paving,thick:.24,under:0x403a35});
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[x1,z1]=path[i];
    WL(x,z,x1,z1,y-.19,y+.458,{mat:0xb09b89,mat2:0x696254,thick:.175});
    WL(x,z,x1,z1,y+.457,y+1.242,{mat:glass,thick:.036});
    WL(x,z,x1,z1,y+1.211,y+1.255,{mat:rail,thick:.052,solid:false});
    const count=Math.ceil(Math.hypot(x-x1,z-z1)/1.388);
    for(let j=0;j<count;j++)box(x+(x1-x)*j/count,z+(z1-z)*j/count,.449,.039,.039,.815,rail);
  }
  // The roof must have a return above the existing east service wing.
  WL(27.15,60.5,27.15,back-.08,25.20,y-.19,{mat:'jwBands',solid:false});
  WL(13.842,back-.072,27.183,back-.072,25.17,y-.19,{mat:'jwPodium',floorH:4.6,solid:false});
  // Finish the upper course of the existing bowed Blender glazing at its
  // actual 1m module. Retain the arch and all the lower glass mullions.
  for(let i=1;i<arc.length;i++){
    const [x,z]=arc[i-1],[x1,z1]=arc[i];
    const n0=P(.152*(x-entryU),1),zero=P(0,0);
    const nx=n0[0]-zero[0],nz=n0[1]-zero[1],length=Math.hypot(nx,nz);
    const n=[nx/length,0,nz/length];
    K.quad(0x48626e,[pt(x,-2.762,z),pt(x1,-2.762,z1),pt(x1,-.19,z1),pt(x,-.19,z)],n);
    ROD([x,y-2.766,z],[x,y-.112,z],.023,metal,6);
    for(const [dy,size] of [[-2.696,.05],[-.269,.071]])
      ROD([x,y+dy,z],[x1,y+dy,z1],size,0xc4b9ad,6);
  }
  ZN('JW 가든 남측 테라스','7F','유리 온실 · 허브 정원 · 현관 상부',world,y-.04,y+4.98,2);
  for(const u of gates){
    for(const s of [-1,1]){
      const x=u+s*1.222;
      box(x,60.53,.008,.084,.121,1.317,rail);
      box(x,60.507,.292,.059,.169,.807,lamp);
    }
    box(u,60.48,.006,2.406,.264,.021,metal);
    box(u,60.945,.007,2.388,.6,.024,0xd0cbbe);
  }
  // Cross-aisles use a continuous pale edge. No extra collision or
  // raised slab breaks the walk from the lift to either side.
  for(const z of [61.597,63.065,69.532,70.951]){
    box(5.735,z,.008,27.078,.054,.011,0xd1c1a8);
    box(5.735,z+.056,.007,27.078,.042,.009,0x4b5047);
  }
  function gable(name,x,z,w,d,entrance,side){
    const lo=x-w*.5,hi=x+w*.5,front=z-d*.5,rear=z+d*.5,H=2.963,top=H+1.069,door=1.97;
    const beam=(a,b,c,e,thick,hgt,tint)=>WL(a,b,c,e,y+hgt,y+hgt+thick,{mat:tint,thick,solid:false});
    const ridge=(q,section)=>pt(q,section===0?top:H,z+section*d*.5);
    for(const e of [-1,1]){
      const u=x+e*w*.5;
      const v=z+e*d*.5;
      const along=entrance==='north'&&e<0;
      const across=entrance==='west'&&e<0;
      const gaps=dim=>[{at:dim/2,w:door,y0:y-.02,y1:y+2.521}];
      WL(lo,v,hi,v,y,y+H,{mat:glass,thick:.05,openings:along?gaps(w):[]});
      WL(u,front,u,rear,y,y+H,{mat:glass,thick:.05,openings:across?gaps(d):[]});
      beam(lo,v,hi,v,.113,H-.092,rail);beam(u,front,u,rear,.113,H-.092,rail);
      if(along){
        beam(lo,v,x-door*.5,v,.092,.026,rail);beam(x+door*.5,v,hi,v,.092,.026,rail);
        beam(x-door*.5,v,x+door*.5,v,.066,2.5,rail);
        for(const s of [-1,1])box(x+s*door*.5,v,.01,.098,.128,H,rail);
      }else beam(lo,v,hi,v,.092,.026,rail);
      if(across){
        beam(u,front,u,z-door*.5,.092,.026,rail);beam(u,z+door*.5,u,rear,.092,.026,rail);
        beam(u,z-door*.5,u,z+door*.5,.066,2.5,rail);
        for(const s of [-1,1])box(u,z+s*door*.5,.01,.128,.098,H,rail);
      }else beam(u,front,u,rear,.092,.026,rail);
      for(let j=1,n=Math.ceil(d/1.1);j<n;j++){
        const p=front+d*j/n;
        if(across&&Math.abs(p-z)<door*.5+.04)continue;
        box(u,p,.022,.099,.062,H-.01,metal);
      }
      // Two roof planes share a ridge and expose the inside of the roof.
      const L=Math.hypot(d*.5,top-H),slope=(top-H)*e/L;
      const n=[slope*Math.sin(R),d*.5/L,slope*Math.cos(R)];
      const pane=[ridge(lo,e),ridge(hi,e),ridge(hi,0),ridge(lo,0)];
      K.quad(glass,pane,n);K.quad(glass,[...pane].reverse(),n.map(q=>-q));
      const X=P(e,0),O=P(0,0);
      const gablePane=[ridge(u,-1),ridge(u,1),ridge(u,0),ridge(u,0)];
      K.quad(glass,gablePane,[X[0]-O[0],0,X[1]-O[1]]);
      for(let j=0,n=Math.ceil(w/1.06);j<=n;j++){
        const a=lo+w*j/n;
        ROD([a,y+H,v],[a,y+top,z],.051,rail,5);
        if(!along||Math.abs(a-x)>door/2+.074)box(a,v,.013,.071,.116,H,rail);
      }
      for(const t of [.34,.706]){
        const dv=v+(z-v)*t,height=H+(top-H)*t;
        box(x,dv,height-.018,w,.042,.041,rail);
      }
    }
    box(x,z,top-.046,w+.123,.176,.134,rail);
    box(x,z,top-.126,w-.095,.083,.068,lamp);
    box(x,z,.007,w-.048,d-.039,.032,{tex:'wood',color:0xbb926f,gloss:.21});
    const poly=[lo,front,hi,rear];
    // These are reconstructed seating bays, not new tenants or purchase spots.
    ZN(name,'7F','JW 가든 · 정원 좌석',poly,y-.021,y+top,3);
    for(const dir of [-1,1]){
      const px=x+dir*w*.28;
      lights(px,z,2.78,.18);
      post(px,z,.012,.983,rail,2.922);
      post(px,z,.176,.258,metal,2.711);
      post(px,z,.143,.109,lamp,2.617);
    }
    DETAIL('7F',poly,name+' · 테이블과 식기',()=>DEC(()=>{
      const {barrel,rose}=seats();
      const tables=side?[[1.782,0,2]]:[[-3.751,0,3],[-1.80,.802,2],[1.80,.802,2],[3.751,0,3]];
      for(const [a,b,n] of tables){
        const tx=x+a,tz=z+b,dir=Math.sign(a);
        ROUND(tx,tz,y+.028,.488,.732,'jwDarkMarble');
        for(const s of [-1,1]){
          barrel(tx,tz+s*.861,s>0?Math.PI:0,0x93704e);
          PLACESETTING(tx,tz,y+.762,0,s);
        }
        rose(tx,tz);
        if(n===3){
          barrel(tx+dir*.839,tz,-dir*Math.PI/2,0x907152);
          PLACESETTING(tx,tz,y+.762,dir,0);
        }
      }
      if(!side){
        MAN(x-3.751,z+.861,y+.024,{sit:true,outfit:'cardigan',h:1.69,rotY:R+Math.PI+.088});
        MAN(x-3.751,z-.861,y+.024,{sit:true,outfit:'knit',h:1.635,rotY:R-.117});
        MAN(x+1.80,z+1.663,y+.024,{sit:true,outfit:'shirt',rotY:R+3.32,h:1.735});
      }
    }));
  }
  gable('JW 가든 유리 온실',-1.467,66.424,10.931,5.61,'north',false);
  gable('JW 가든 동측 온실',22.40,64.694,6.329,5.094,'west',true);

  // Planted beds are actual soil volumes. The tall trees use the shared
  // low-detail stream. Thin blooms are restricted to the visited roof.
  const beds=[
    [-10.071,67.315,1.654,7.579],[-4.574,71.83,10.285,1.208],
    [7.268,71.786,10.901,1.238],[19.976,71.742,12.214,1.013],
    [26.469,66.227,.978,9.36],[9.751,60.951,8.835,.639],
    [10.361,67.832,8.988,1.743],[10.376,64.348,8.96,1.674],
  ];
  const random=K.rand(7963);
  for(const [x,z,w,d]of beds){
    // Keep planting above step height. The west return begins after
    // the gate aisle, including the radius of a turning player.
    box(x,z,.007,w,d,.522,0x575345,true);
    box(x,z,.532,w-.109,d-.109,.047,0x49382d);
    const long=w>d, count=Math.ceil(Math.max(w,d)/.559);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count-.5;
      const a=long?x+w*t:x,b=long?z:z+d*t,[px,pz]=P(a,b);
      const rx=long?.472:Math.min(.734,w*.395),rz=long?Math.min(.646,d*.419):.468;
      K.dome({x:px,z:pz,y:y+.572,rx,rz,ry:.239+random()*.353,seg:6,rings:2,
        mat:[0x6e7835,0x466232,0x667d43,0x6e823d,0x526b35][i%5]});
    }
  }
  for(const [x,z,h]of [[-10.041,64.165,4.822],[-10.083,69.473,3.935],[-6.472,71.915,4.476],[-3.165,71.855,3.91],
    [3.563,71.756,3.901],[7.664,71.711,4.17],[17.074,71.678,4.335],[25.013,71.649,3.912],[26.501,67.167,4.372]])
    TREE(x,z,y+.543,{h,kind:x>3.8?'zelkova':'cherry'});
  for(const x of [6.27,10.33,14.42])for(const z of [64.33,67.841]){
    box(x,z,.283,.123,.123,2.896,rail);
    post(x,z,.067,.296,lamp,2.522);
  }
  for(let k=0;k<21;k++)box(5.99+k*.433,66.1,3.164,.113,4.758,.114,wood);
  for(const z of [64.36,67.812])box(10.31,z,3.056,8.901,.139,.134,rail);
  for(const x of [-9.479,4.722,16.642,23.94])for(const z of [62.011,69.61])lights(x,z,2.86,.126);
  DETAIL('7F',[-11.12,60.49,27.16,73.78],'JW 가든 남측 테라스 · 목재 의자와 자생화',()=>{
    for(const [x,z,w,d]of beds){
      const long=w>d;
      for(let i=0,n=Math.ceil(Math.max(w,d)*4.2);i<n;i++){
        const a=x+(long?(i/n-.48)*w:(random()-.5)*w*.71);
        const b=z+(!long?(i/n-.48)*d:(random()-.5)*d*.71);
        const [px,pz]=P(a,b),h=.896+random()*.19;
        K.dome({x:px,z:pz,y:y+h,rx:.065,rz:.07,ry:.081,mat:i%5?0x8a4860:0xce8579,seg:5,rings:2,hemi:false});
      }
    }
    for(const x of [-4.659,1.418]){
      box(x,70.924,.053,2.203,.469,.302,0x42362a,true);
      for(let i=-2;i<=2;i++)box(x,70.924+i*.092,.362,2.489,.078,.072,wood);
      box(x,71.147,.45,2.37,.039,.312,wood);
    }
    MAN(-5.014,70.826,y+.017,{sit:true,h:1.659,outfit:'shirt',rotY:R+Math.PI-.165});
    MAN(-4.329,70.815,y+.017,{sit:true,h:1.677,outfit:'stripe',rotY:R+Math.PI+.231});
    DEC(()=>{
      const {barrel}=seats();
      for(const x of [20.47,23.75]){
      box(x,69.083,.738,1.759,.725,.057,wood,true);
      for(const i of [-1,1]){
        for(const j of [-1,1])box(x+i*.738,69.083+j*.28,.047,.068,.076,.691,metal);
        barrel(x+i*.419,68.321,0,0x99816b);
        barrel(x+i*.419,69.84,Math.PI,0x9b8069);
        PLACESETTING(x+i*.419,69.083,y+.797,0,-1);
        PLACESETTING(x+i*.419,69.083,y+.797,0,1);
      }
      }
    });
    for(const x of gates)
      SG('JW 가든  ·  남측 테라스',{u:x-1.723,v:60.239,y:y+.812,w:.938,h:.141,f:'N',bg:'#382819',fg:'#f7deb5',box:.03,pxPerM:285});
  });
}
