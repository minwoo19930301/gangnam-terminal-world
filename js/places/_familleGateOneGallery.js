// The previous blind rooms stood beside two real openings in the
// 2F gallery. The existing tenant map assigns both shops to the east
// wing. These are unlabelled public seats and a lightwell, not shops.
import {bayFrame,bronze,gold,brushed,blackened,walnut,opal,finishes,contact,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI, sides=[-1,1], brick='ccFamBuffBrick';
const cream=0xf9ead5,stone=0xe3d5b8;
const teal={color:0x45665e,gloss:.25}, leather={color:0x926142,gloss:.27};
const stain={tex:'wood',color:0x72543c,scale:[2.03,1.84]};
const pale={tex:'emit',color:0xfff2d2};
const smoke={color:0x384440,gloss:.33};

function luggage(k,f,x,z,mat){
  const {box,disk}=f;
  contact(k.K,f,x,z,.664,.511,.034);
  for(const m of sides){
    disk(x+m*.146,z,.048,.041,.081,blackened,9);
    box(x+m*.082,z,.618,.023,.028,.429,brushed);
  }
  box(x,z,1.003,.217,.056,.039,smoke);
  box(x,z,.099,.373,.225,.556,mat,true);
  box(x,z,.261,.378,.228,.039,bronze);
  box(x,z,.522,.378,.228,.039,bronze);
  for(let i=-2;i<3;i++)box(x+i*.065,z+.116,.143,.037,.019,.457,mat);
}

function cushion(k,f,w,coat,guests=[]){
  const {box}=f;
  contact(k.K,f,0,.135,w+.219,.939,.041);
  const n=guests.length||Math.max(2,Math.round(w/.78));
  box(0,0,.063,w-.162,.527,.278,stain,true);
  box(0,.013,.296,w-.033,.604,.112,walnut,true);
  box(0,-.245,.402,w,.103,.492,walnut,true);
  box(0,-.262,.881,w+.037,.152,.062,bronze);
  for(const x of [-w/2+.054,w/2-.054]){
    box(x,.017,.194,.065,.431,.434,bronze,true);
    box(x,0,.623,.081,.535,.052,stain);
  }
  const pitch=(w-.193)/n;
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*pitch;
    box(x,.051,.377,pitch-.011,.487,.103,coat);
    box(x,-.167,.456,pitch-.012,.11,.383,coat);
    box(x,-.11,.759,pitch-.045,.022,.029,coat===teal?0x6b8a78:0xb37a52);
    if(guests[i]){
      const p=f.at(x,.054);
      k.K.person(p.x,.028,p.z,{sit:true,rotY:p.rotY+(i%2?.141:-.117),shirt:guests[i],pants:0x393536});
    }
  }
}

function planter(k,f,x,z,scale){
  const r=.354*scale;
  contact(k.K,f,x,z,1.115*scale,1.073*scale,.038);
  vessel(k.K,f,x,z,.046,r,.576*scale,[[.779,0],[.822,.075],[.912,.741],[1,.829],[.958,1],[.889,1]],k.limestone,15);
  f.disk(x,z,.052,r*.778,.494*scale,stone,12,true);
  f.disk(x,z,.049+.549*scale,.306*scale,.02,0x615044,15);
  f.disk(x,z,.041+.48*scale,r,.032,bronze,15);
  leafSpray(k.K,f,k.rod,x,z,.045+.558*scale,1.239*scale);
}

function pendant(k,f,x,z,base,r,stem){
  const {disk,xyz}=f;
  // Folded opaque reflector and the smaller suspended satin-glass cone.
  const shape=[[1,.006],[.997,.116],[.391,.624],[.157,.927],[.15,1]];
  const h=r*.654;
  disk(x,z,stem-.082,.094,.116,smoke,11);
  disk(x,z,base+h,.013,stem-base-h,bronze,8);
  vessel(k.K,f,x,z,base,r,h,shape,smoke,16);
  disk(x,z,base+h-.077,.069,.145,bronze,10);
  disk(x,z,base-.023,r*1.004,.039,gold,16);
  vessel(k.K,f,x,z,base-.204,r*.84,.214,[[.08,0],[.471,.137],[.762,.394],[1,1]],pale,16);
  for(const m of sides){
    k.rod(xyz(x+r*.774*m,z,base+.121),xyz(x,z,base+h+.071),.012,gold);
  }
}

function lightCourt(k){
  const {P,frame,detail}=k;
  const f=frame(197.171,20.146);
  // The 2F slab ends at s=193 and 201.9, t=18.6 and 21.8.
  // All hanging pieces pass through the free rectangle, never a slab.
  for(const [j,dx] of [-.692,.074,.858].entries()){
    const z=-1.367+j*1.602;
    const y=[4.418,5.413,4.038][j];
    pendant(k,f,dx,z,y,j===1?.593:.477,9.943);
  }
  for(const x of [-1.505,1.586]){
    f.box(x,.172,5.814,.128,8.932,.173,cream);
    f.box(x,.172,5.819,.157,8.906,.049,bronze);
  }
  detail('동관 쪽 빛마당 · 앉음턱',192.69,17.18,200.84,21.647,()=>{
    const q=frame(197.309,19.479,pi);
    const {box}=q;
    box(0,0,.047,3.253,.593,.633,stain,true);
    box(0,0,.669,3.303,.654,.091,k.limestone,true);
    box(0,0,.761,3.135,.488,.027,0x4d4536);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.481;
      leafSpray(k.K,q,k.rod,x,.047*Math.sin(i),.788,.718+.314*Math.sin(i)**2);
    }
    cushion(k,frame(196.678,19.64,pi),2.761,teal,[0x567377,0,0xb89c86]);
    cushion(k,frame(197.947,19.692),2.582,teal,[0x70503d,0,0]);
    planter(k,q,-1.89,.255,.76);
    planter(k,q,1.841,.245,.694);
    luggage(k,q,1.594,.961,0x79564c);
    const floor={tex:'tile',color:0xdecfbc,scale:[.726,.726]};
    box(0,0,.012,4.32,3.41,.013,floor);
    for(const s of sides){
      box(2.115*s,0,.026,.024,3.361,.003,brushed);
      box(0,s*1.648,.026,4.19,.019,.003,brushed);
    }
  });
  const q=frame(193.698,27.715);
  pendant(k,q,0,-.352,5.298,.343,9.956);
  pendant(k,q,.172,.765,3.884,.371,9.956);
}

function corner(k){
  const {frame,detail}=k;
  // At the frame joint, the return from the adjacent wing already
  // occupies s=196.13 and t=34.02..37.18. Turn the seats around it.
  const f=frame(196.129,35.204);
  f.box(0,0,.032,2.472,.317,5.929,brick);
  f.box(0,0,.042,2.477,.364,.372,stone);
  f.box(0,0,5.657,2.537,.44,.256,cream);
  f.box(-1.234,0,.031,.235,.435,5.939,k.limestone,true);
  detail('후면 회랑 · 이음벽 양옆',192.82,28.671,200.27,36.734,()=>{
    for(const m of sides){
      const q=frame(196.129+m*.523,35.149,m===1?0:pi);
      cushion(k,q,1.928,m===1?teal:leather,m===1?[0,0x918476]:[0x444e59,0]);
      for(let i=0;i<11;i++){
        q.box((i-5)*.163,-.326,.939,.049,.071,1.486,k.reeds);
      }
      q.box(0,-.294,2.395,1.996,.184,.083,bronze);
      q.box(0,-.253,2.372,1.741,.131,.023,opal);
      q.box(0,-.268,1.755,1.917,.098,.092,k.limestone);
    }
    planter(k,frame(194.626,33.683),0,0,.865);
    planter(k,frame(197.424,33.681),0,0,.894);
    luggage(k,frame(195.283,36.325,-pi/2),0,0,0x7b6f51);
    const bar=frame(195.812,30.895,pi/2);
    bar.box(0,0,.037,3.174,.083,2.093,bronze,true);
    bar.box(0,0,.041,3.093,.224,.561,k.limestone,true);
    bar.box(0,0,.604,2.994,.191,1.393,smoke);
    for(let i=0;i<15;i++){
      const x=(i-7)*.194;
      bar.box(x,0,.61,.108,.225,1.454,walnut);
      if(i%3===0)bar.box(x,0,.995,.059,.234,.563,gold);
    }
    bar.box(0,0,2.028,3.181,.269,.115,bronze);
    cushion(k,frame(195.797,30.398,-pi*.5),2.723,leather,[0,0x645342,0x9b796b]);
    cushion(k,frame(195.796,31.392,pi*.5),2.715,teal,[0,0,0x626e75]);
  });
}


function wallPanel(k,s,t,angle,n){
  const f=k.frame(s,t,angle),{box,xyz}=f;
  const arch=(r,z,a)=>xyz(r*Math.cos(a),z,3.597+1.529*r*Math.sin(a));
  const norm=a=>[Math.sin(f.at(0).rotY+a),0,Math.cos(f.at(0).rotY+a)];
  const inner=1.021,outer=1.158;
  // The back wall has no openings here. Make a continuous masonry
  // base and blind relief arches, not false glass looking outdoors.
  box(0,0,.026,2.478,.117,5.86,brick);
  box(0,.047,.029,2.511,.226,.74,k.limestone);
  box(0,.114,.729,2.53,.154,.097,cream);
  box(0,.121,.807,2.523,.129,.054,bronze);
  box(0,.133,5.593,2.552,.295,.161,stone);
  box(0,.126,5.535,2.428,.189,.079,bronze);
  box(0,.155,5.502,2.299,.121,.038,pale);
  k.detail('아트리움 막힌 아치와 석재 띠',s-.689,t-1.564,s+.347,t+1.566,()=>{
    for(const m of sides){
      const x=(inner+outer)*.5*m;
      box(x,.132,.834,.161,.213,2.764,stone);
      box(x,.136,3.452,.257,.247,.145,cream);
      box(x,.147,3.419,.214,.201,.039,bronze);
      box(m*.955,.107,.91,.035,.083,2.657,bronze);
      box(m*.944,.096,1.213,.031,.14,1.839,pale);
    }
    for(let i=0;i<17;i++){
      const a=pi*i/17,b=pi*(i+1)/17;
      const shade=[0xe7d7bc,0xd8c4a4,0xf0dfc1,0xe5cfad][i%4];
      k.K.quad(shade,[arch(inner,.212,a),arch(outer,.212,a),arch(outer,.212,b),arch(inner,.212,b)],norm(0));
      for(const [r,m]of [[inner,-1],[outer,1]]){
        const m0=(a+b)*.5,l=Math.hypot(Math.cos(m0)*1.529,Math.sin(m0));
        const u=norm(pi*.5),c=m*Math.cos(m0)*1.529/l;
        k.K.quad(shade,[arch(r,.085,a),arch(r,.212,a),arch(r,.212,b),arch(r,.085,b)],
          [u[0]*c,m*Math.sin(m0)/l,u[2]*c]);
      }
      k.rod(arch(.954,.136,a),arch(.954,.136,b),.039,bronze);
    }
    // Fluted ceramic panels and narrow strips of soft reflected light.
    for(let i=-6;i<=6;i++){
      const x=i*.134;
      const h=3.59+1.28*Math.sqrt(1-(x/.904)**2);
      box(x,.079,.936,.119,.058,h-.936,i%3===0?0xb69a74:0xbfa580);
      if((n+i)%4===0)box(x,.121,1.457+.138*Math.cos(i),.043,.068,1.316,bronze);
    }
  });
}

export function gateGallery(K,{P,R,RECT,rod,sE9}){
  const frame=(s,t,a=0)=>bayFrame(K,...P(s,t),0,R+a);
  const detail=(name,s0,t0,s1,t1,draw)=>K.detail({name,floor:'1F',poly:RECT(s0,t0,s1,t1),y0:0,y1:5.99},draw);
  const k={K,frame,P,detail,rod,...finishes(K)};
  lightCourt(k);
  corner(k);
  const r=pi-Math.atan(sE9(1)-sE9(0));
  for(let i=0;i<8;i++){
    const t=17.609+i*2.489;
    wallPanel(k,sE9(t)-.379,t,r,i);
  }
}

