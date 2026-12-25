// BP4-5A/B. The garden entrance is next to the A8 stair. A high iron
// vault, a central cold buffet and a glass-partitioned room at the right
// follow branch photographs. The rear preparation spaces are compressed.
import {blackened,opal,brushed,bronze,gold,walnut,contact,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';
import {arrangement} from './_familleRearRooms.js';
import {fixtureLight} from './_familleRearTables.js';
import {gardenWindow,deckPlant} from './_familleDeck.js';
import {hallFrame} from './_familleGardenSheds.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';

const both=[-1,1],pi=Math.PI;
// The west parapet of OSM flyover 356129692 reaches s=111.405 at v=6.643.
// Leave a 2.3 m strip between the last masonry bay and the fixed ramp.
const span=[80.677,1.381,108.943,8.849];
const brown={tex:'wood',color:0x613d2a,scale:[1.28,1.57]};
const oak={tex:'wood',color:0xb6865d,scale:[1.88,1.57]};
const pewter={color:0xa2998c,gloss:.482},wine=0x692e22,iron=0x292524,cream=0xe5daca;
const black={tex:'darkstone',color:0x433931,gloss:.3};
const openFlame={tex:'emit',color:0xe67b28},claret={tex:'emit',color:0xdd4935};
const china={color:0xe6e3da,gloss:.61},blue={color:0x275c9c,gloss:.679};
const tableStone={tex:'darkstone',color:0x8c8574,gloss:.46};

function stoneBlocks(K){
  const rand=K.rand(847501);
  return K.texture('famTexasCoursedStone',768,512,(g,w,h)=>{
    g.fillStyle='#655449';g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
      const x=j*192+96*(i%2),y=i*64,n=121+Math.floor(34*rand());
      g.fillStyle='rgb('+n+','+(n-19)+','+(n-36)+')';
      g.fillRect(x+2,y+1,189,62);
      for(let j=0;j<62;j++){
        const z=x+8+rand()*160,t=y+5+rand()*55;
        g.fillStyle=j%3?'#fff6cd25':'#4539282b';
        g.fillRect(z,t,rand()*28,.735+rand()*2.074);
      }
      g.fillStyle='#eee0bc75';g.fillRect(x+1,y+1,188,1.622);
      g.fillStyle='#463b3469';g.fillRect(x+1,y+61.5,188,1.444);
    }
    for(let i=0;i<18600;i++){
      g.fillStyle=i%2?'#f9e5ca27':'#25180b31';
      g.fillRect(rand()*w,rand()*h,.54+rand()*2.62,.31+rand()*1.56);
    }
  },[2.254,1.502]);
}

function openDoor(k,f,half,lintel,depth){
  const top=2.796;
  f.box(0,0,top,half*2,.213,lintel-top,iron);
  f.box(0,.133,top+.096,half*2+.19,.124,.068,bronze);
  f.box(0,.126,top+.864,half*2+.383,.053,.069,bronze);
  for(const m of both){
    f.box(m*half,0,0,.134,.25,top,brown,true);
    f.box(m*half,.125,.232,.035,.044,top-.297,bronze);
    // A pair of doors parked inside the reveal, plus their real edge walls.
    for(const h of [.041,2.637])f.box(m*(half-.118),-.538,h,.109,1.113,.141,brown);
    f.box(m*(half-.118),-.528,1.124,.087,1.093,.077,bronze);
    for(const x of [-1.032,-.037])f.box(m*(half-.118),x,.06,.094,.107,2.651,brown,true);
    f.box(m*(half-.118),-.538,.174,.021,.94,2.449,k.glass);
    f.box(m*(half-.192),-.91,.822,.039,.057,.774,brushed);
    const a=f.at(m*(half-.118),-.09),b=f.at(m*(half-.118),-1.038);
    k.K.phys.addWall(a.x,a.z,b.x,b.z,k.Y,k.Y+2.744,.043,'famille');
  }
  f.box(0,.051,.018,half*2-.14,depth,.025,black);
  for(let j=-5;j<=5;j++)f.box(0,.068+j*depth/12,.042,half*2-.229,.022,.008,0x53473d);
}

function mainEntrance(k,room,x){
  const f=k.frame(x,room.front);
  openDoor(k,f,1.297,room.spring,1.449);
  f.box(0,.218,2.976,5.397,.327,1.296,0x2e2320);
  f.box(0,.389,3.051,5.202,.046,1.129,0x42211c);
  for(const y of [3.063,4.122])f.box(0,.414,y,5.221,.061,.041,claret);
  for(const m of both)f.box(2.573*m,.414,3.094,.058,.051,1.044,claret);
  f.sign('TEXAS de BRAZIL',0,.431,3.822,4.752,.572,'#ff6350',{font:'Georgia'});
  f.sign('C H U R R A S C A R I A',0,1.525,2.887,2.756,.173,'#ffe9c0');
  f.box(0,.696,2.845,3.977,1.476,.126,iron);
  f.box(0,1.422,2.754,4.123,.184,.268,0x43322a);
  for(const m of both){
    k.beam(f.xyz(m*1.862,.081,3.738),f.xyz(m*1.862,1.371,2.981),.044,blackened);
    f.box(m*.878,.814,2.808,1.044,.164,.043,opal);
    const a=m*1.45;
    f.box(a,.234,.117,.253,.346,2.644,black);
    f.box(a,.334,.262,.313,.413,.055,bronze);
    f.box(a,.352,1.779,.227,.226,.413,opal);
    for(const i of [-1,1])f.box(a,.364,1.973+.238*i,.348,.302,.081,bronze);
    f.box(a,.504,1.746,.032,.045,.488,iron);
  }
}

function envelope(k,room,stone){
  const {left,right,front,rear,len,d,spring,pitch,count}=room;
  const f=k.frame(left,front);
  k.K.hpoly({tex:'famille-plank',color:0x845c42,gloss:.254},k.rect(...span),k.Y+.013,true,undefined,k.R);
  for(let i=0;i<=count;i++){
    const a=i*pitch;
    f.box(a,0,0,.521,.491,spring-.05,stone,true);
    f.box(a,.007,.03,.618,.572,.391,black);
    f.box(a,.007,spring-.325,.686,.613,.212,black);
    f.box(a,.259,3.693,.426,.066,.068,bronze);
    if(i===count)continue;
    const mid=a+pitch*.5,clear=pitch-.524;
    if(!i){
      mainEntrance(k,room,left+mid);
      for(const m of both)f.box(mid+m*(1.287+clear*.5)*.5,.012,0,clear*.5-1.281,.309,3.987,stone,true);
      continue;
    }
    f.box(mid,.006,.013,clear,.311,.427,stone,true);
    f.box(mid,.068,.438,clear,.389,.093,black);
    gardenWindow(k,f,a+.246,a+pitch-.246,0,.512,spring-.31,3,iron);
    for(const h of [2.636,spring-.834])f.box(mid,0,h,clear,.149,.074,iron);
    f.box(mid,.113,3.868,clear,.202,.196,iron);
    if(i%3===1){
      f.box(mid,.286,3.115,2.438,.176,.456,0x3e291f);
      f.sign('텍사스데브라질',mid,.389,3.344,2.119,.244,'#e9c996');
    }
  }
  f.box(len*.5,0,3.983,len,.51,.191,iron);
  for(const m of both){
    const x=m===1?right:left;
    const q=k.frame(x,4.25,0,k.R+m*pi/2);
    if(m<0){
      openDoor(k,q,1.114,spring,1.041);
      q.box(0,.154,3.247,2.476,.077,.053,claret);
      q.sign('텍사스데브라질',0,.179,3.58,2.011,.312);
      for(const [a,b] of [[rear,3.151],[5.345,front]])
        k.frame(x,(a+b)/2).box(0,0,0,.254,b-a,spring,stone,true);
    }else q.box(4.25-room.v,0,.01,d,.233,spring,stone,true);
  }
  for(let i=0;i<count;i++){
    const s=left+(i+.5)*pitch;
    const wall=k.frame(s,rear);
    if(i<4||i>=count-2)wall.box(0,0,0,pitch+.011,.21,spring,stone,true);
    else{
      wall.box(0,0,.003,pitch,.176,1.154,brown,true);
      gardenWindow(k,wall,-pitch/2,pitch/2,0,1.142,spring-.096,4,iron);
      wall.box(0,0,3.073,pitch,.172,.072,iron);
    }
  }
  // Open glazing onto the private room. The aperture carries no door
  // leaf across the shared center line.
  const partition=k.frame(104.854,4.758,0,k.R-pi/2);
  for(const [a,b] of [[rear-4.758,-1.174],[1.174,front-4.758]]){
    partition.box((a+b)/2,0,.013,b-a,.162,.887,brown,true);
    gardenWindow(k,partition,a,b,0,.878,3.076,3,bronze);
    partition.box((a+b)/2,0,2.467,b-a,.151,.061,brown);
  }
  partition.box(room.v-4.758,0,3.064,d,.219,.233,brown);
  for(const n of both)partition.box(n*1.153,0,.009,.137,.14,3.116,bronze,true);
}


function platter(k,f,x,z,h,item){
  f.disk(x,z,h,.157,.019,china,14);
  f.disk(x,z,h+.014,.133,.01,0xcdc9b8,14);
  f.disk(x,z,h+.021,.125,.008,china,13);
  if(!item)return;
  for(let j=0;j<4;j++){
    f.box(x-.064+j*.039,z-.024,h+.028,.041,.133,.027,0x6d2f1d);
    f.box(x-.064+j*.039,z-.024,h+.053,.035,.116,.006,j%2?0xa65838:0x914025);
  }
  for(const m of both)for(const y of [0,.05])
    f.disk(x+m*(.072-y),z+.058+y*.5,h+.029,.03,.041,m===1?0x65823d:0xc76231,7);
}

function place(k,f,x,z,served,flipped){
  const h=.793,side=Math.sign(x);
  platter(k,f,x,z,h,served);
  f.box(x,z+.193,h,.192,.031,.017,brushed);
  f.box(x,z-.182,h,.172,.024,.017,pewter);
  const u=x-side*.197;
  f.disk(u,z+.117,h,.046,.014,blue,9);
  f.disk(u,z+.117,h+.016,.011,.062,blue,7);
  vessel(k.K,f,u,z+.117,h+.066,.057,.108,
    [[.274,0],[.844,.371],[1,.81],[.943,1],[.846,.978],[.734,.451]],blue,9);
  f.disk(u,z-.121,h+.004,.045,.013,flipped?0xb03829:0x29794c,10);
  if(served)return;
  // A folded ivory napkin rises off each empty plate.
  const a=f.xyz(x-.066,z-.043,h+.034),b=f.xyz(x+.071,z-.044,h+.034);
  const c=f.xyz(x+.014,z+.043,h+.218),d=f.xyz(x+.018,z+.087,h+.041);
  const r=f.at(0).rotY;
  k.K.triangle(cream,[a,b,c],[-Math.sin(r),.37,-Math.cos(r)],[[0,0],[1,0],[.5,1]]);
  k.K.triangle(0xf1e8d4,[a,c,d],[-Math.cos(r),.46,Math.sin(r)],[[0,0],[1,0],[.5,1]]);
  k.K.triangle(0xd3c7b2,[d,c,b],[Math.cos(r),.391,-Math.sin(r)],[[0,0],[1,0],[.5,1]]);
}

function chair(k,s,v,m,shade){
  const f=k.frame(s,v,0,k.R-m*pi/2);
  contact(k.K,f,0,0,.77,.706,.026);
  for(const i of both){
    for(const j of both)k.beam(f.xyz(.214*i,.214*j,.019),f.xyz(.178*i,.168*j,.434),.042,brown);
    k.beam(f.xyz(.193*i,-.157,.407),f.xyz(.192*i,-.253,.921),.057,brown);
  }
  f.box(0,0,.389,.489,.49,.067,brown,true);
  f.box(0,0,.451,.486,.486,.055,shade);
  f.box(0,-.209,.642,.381,.052,.245,shade);
  for(const y of [.628,.866])f.box(0,-.23,y,.465,.062,.061,brown);
  f.box(0,-.249,.891,.498,.094,.062,bronze);
}

function group(k,s,v,index,profile){
  const {frame,K,person}=k,f=frame(s,v);
  const p=profile===2?[-.34,.34]:[0];
  const width=1.163,depth=p.length===2?1.316:.793;
  contact(K,f,0,0,width+1.503,depth+.497,.028);
  for(const m of both){
    f.box(m*.459,0,.015,.12,depth-.17,.698,brown,true);
    f.box(m*.464,0,.011,.166,depth-.14,.106,bronze);
  }
  f.box(0,0,.68,width-.08,depth-.086,.065,bronze);
  f.box(0,0,.736,width,depth,.055,brown);
  const occupied=[1,2,5,8,11,12].includes(index);
  for(const [j,z] of p.entries())for(const m of both){
    const sx=s+.859*m,served=occupied&&(m<0||index%2===1||j===0);
    chair(k,sx,v+z,m,index%3?wine:0x3e453e);
    place(k,f,.341*m,z,served,index%4===0||m>0);
    if(!served)continue;
    const fabric=[0x833c36,0x455856,0xab7c49,0x554963,0x37414f,0x8c8478,0x6a5041];
    const id=(index*7+j*3+(m<0?3:6)+Math.floor(s))%fabric.length;
    person(sx,v+z,0,-m*pi/2+.074*Math.cos(index-j),fabric[id],['blouse','shirt','knit','suit','cardigan'][id%5]);
  }
  const z=depth/2-.122;
  f.box(0,z,.792,.172,.157,.042,oak);
  for(const m of both)f.disk(.044*m,z,.841,.031,.078,m<0?blackened:china,8);
}

function seating(k){
  const tables=[
    [85.134,7.694],[88.157,7.694],[91.167,7.694],[94.324,7.915],[97.32,7.894],
    [100.361,7.906],[103.392,7.893],
    [92.821,2.211],[95.894,2.213],[99.322,2.188],[102.498,2.209],
    [106.762,2.71],[106.997,7.684]
  ];
  for(const [i,[s,v]] of tables.entries())group(k,s,v,i,i>=3&&i<=10||i===1?1:2);
  const f=k.frame(0,0);
  for(const [s,v] of [[86.558,8.296],[104.105,1.979],[108.304,6.18],[108.317,3.587]])
    deckPlant(k,f,s,v,.022,.312,0x7f5943);
}

function salad(k,f,x,z,y,i){
  const r=.202+i%3*.012;
  vessel(k.K,f,x,z,y,r,.139,[[.613,0],[.856,.511],[1,1],[.903,.987],[.721,.481],[.451,.182],[0,.182]],china,13);
  const family=[[0x767a3c,0xabb349,0x356234],[0xad3f28,0xd94e29,0xc87034],
    [0xf7d5a3,0xeec785,0xe0a852],[0x5e8655,0xb9c471,0xd9eee0],
    [0xe8bfb0,0xd88673,0xe29277]][i%5];
  f.disk(x,z,y+.093,r*.831,.029,family[0],13);
  for(let j=0;j<16;j++){
    const a=2.4*j,b=.146*Math.sqrt((j+.15)/16),h=.067-.039*b/.146;
    const u=x+b*Math.cos(a),v=z+b*Math.sin(a);
    f.disk(u,v,y+.107,.033+.011*(j%2),h,family[(j+i)%3],6);
  }
  k.beam(f.xyz(x+.04,z,y+.131),f.xyz(x+.207,z+.084,y+.266),.016,brushed);
}

function bouquet(k,f,x,z,y){
  vessel(k.K,f,x,z,y,.421,.79,[[.756,0],[.81,.081],[.638,.218],[.671,.574],[.998,.969],[.993,1],[.891,1]],bronze,18);
  f.disk(x,z,y+.713,.421,.059,gold);
  for(let i=0;i<4;i++){
    const a=i*pi*.5;
    arrangement({...k,rod:k.beam},f,x+.298*Math.cos(a),z+.161*Math.sin(a),y+.729,i*2,.977+i*.124,i+19);
  }
  leafSpray(k.K,f,k.beam,x-.221,z,y+.706,1.226);
  leafSpray(k.K,f,k.beam,x+.208,z,y+.726,1.091);
}

function buffet(k){
  const f=k.frame(98.461,4.996);
  const len=7.47;
  contact(k.K,f,0,0,len+1.17,2.755,.027);
  f.box(0,0,.018,len-.28,.929,.921,brown,true);
  f.box(0,0,.049,len-.102,1.461,.179,black);
  f.box(0,0,.848,len+.049,1.594,.049,copperEdge);
  f.box(0,0,.894,len+.136,1.634,.109,tableStone,true);
  f.box(0,0,1.005,len-.061,1.527,.041,brushed);
  f.box(0,0,1.044,len-.158,1.412,.045,0xb2bdba);
  for(const m of both){
    f.box(0,m*.691,.799,len-.22,.076,.052,opal);
    f.box(0,m*.633,.352,len-.285,.348,.075,bronze);
    for(let j=-4;j<=4;j++){
      const x=j*.783;
      for(let i=0;i<6;i++)f.disk(x,m*.637,.43+i*.032,.128,.026,china,10);
      f.box(x+.391,m*.689,.241,.065,.142,.62,brown);
    }
    for(let i=-6;i<=6;i++){
      if(!i)continue;
      salad(k,f,i*.55,m*.397,1.061,i+8+(m>0?2:1));
    }
    for(const x of [-2.94,-.617,.617,2.94]){
      f.disk(x,m*.331,1.021,.027,.461,brushed,9);
      f.disk(x,m*.331,1.426,.054,.042,bronze,8);
    }
    for(const x of [-1.96,1.96]){
      f.box(x,m*.392,1.477,3.101,.669,.03,k.glass);
      f.box(x,m*.731,1.481,3.107,.061,.059,bronze);
      f.box(x,m*.674,1.454,3.042,.037,.026,opal);
    }
    f.box(m*3.71,0,.21,.30,1.462,.641,black);
    k.frame(98.461+m*3.872,4.996,0,k.R+m*pi/2).sign('TEXAS de BRAZIL',0,0,.592,1.311,.212);
  }
  f.disk(0,0,1.082,.481,.311,black,16);
  bouquet(k,f,0,0,1.392);
}
const copperEdge={color:0xa77a51,gloss:.354};



// Grilling rods hold folded rump caps at slightly different angles.
// Each cut is a succession of irregular rings around the steel, with a
// fat seam and a browned, cross-scored surface on the outside.
function roastSurface(K){
  return K.texture('famTexasPicanha',192,96,(g,w,h)=>{
    const rand=K.rand(379591);
    g.fillStyle='#924524';g.fillRect(0,0,w,h);
    for(let i=0;i<4370;i++){
      g.fillStyle=['#feb5724a','#5a241b79','#521d1683','#d78d5461'][i%4];
      g.fillRect(rand()*w,rand()*h,.24+rand()*3.73,.14+rand()*2.95);
    }
    for(let i=-2;i<8;i++){
      for(const dir of [1,-1]){
        g.fillStyle=dir>0?'#310d067b':'#3d120746';
        for(let y=-1;y<h;y+=1.342)
          g.fillRect(w*(i/6)+dir*.505*y+rand()*2.14,y,1.93+rand()*2.82,2.133);
      }
    }
    for(let j=0;j<47;j++){
      g.fillStyle='#ffdeaaa2';g.fillRect(rand()*w,rand()*h,1.387,1.008);
    }
  },[.34,.164]);
}

function skewer(k,f,x,z,y,offset,skin){
  const p=(u,d,t)=>f.xyz(x+u,z+d,y+t);
  const cant=.197+.064*Math.cos(offset);
  const shaft=t=>p(cant*t,.044*t,t);
  const items=offset%3?4:3,pitch=.63/items,top=.76-.084*Math.cos(3.277*offset);
  k.beam(shaft(-.023),shaft(top+.067),.021,brushed);
  k.beam(shaft(top),shaft(top+.047),.058,bronze);
  k.beam(shaft(top+.041),shaft(top+.221),.043,brown);
  k.beam(shaft(top+.215),shaft(top+.251),.051,copperEdge);
  const angle=f.at(0).rotY,steps=9;
  for(let i=0;i<items;i++){
    const seed=Math.cos(i*7.01+offset*2.017);
    const u=(i+.527)*pitch,cut=i*3+offset*7.17;
    const radius=.112+.011*seed+.01*(4-items);
    const boundary=[[-.471,.462],[-.338,.927],[.149,1],[.339,.913],[.42,.466]];
    const point=(n,j)=>{
      const [dy,b]=boundary[j],a=n*pi*2/steps;
      const r=radius*b*(1+.063*Math.cos(cut+a*3)+.029*Math.cos(a*5-j));
      const h=u+(dy+.084*Math.cos(cut+a*2))*pitch;
      return p(cant*h+Math.cos(a)*r,.044*h+Math.sin(a)*r*(.754+.086*seed),h);
    };
    const q=(n,j)=>[n/steps,j/4];
    for(let n=0;n<steps;n++){
      const a=(n+.5)*pi*2/steps;
      for(let j=0;j<4;j++){
        const side=[Math.cos(a-angle),[-.51,-.11,.14,.76][j],Math.sin(a-angle)];
        const mat=(j===3&&Math.cos(a+cut)>.028)?[0xc77c4a,0xd99856,0xa45f2f][i%3]:skin;
        k.K.quad(mat,[point(n,j),point(n+1,j),point(n+1,j+1),point(n,j+1)],side,
          [q(n,j),q(n+1,j),q(n+1,j+1),q(n,j+1)]);
      }
      for(const side of both){
        const j=side<0?0:4;
        k.K.triangle(offset%2?0x773218:0x5b2b1c,[shaft(u+pitch*side*.445),point(n,j),point(n+1,j)],
          [0,side,0],[[0,0],[1,0],[1,1]]);
      }
    }
  }
}

function roomFinish(k){
  const f=k.frame(108.779,4.986,0,k.R-pi/2);
  // A shallow relief with a backlit brass frame and two bronze sconces.
  // An abstract insert avoids inventing a real work of art or a logo.
  f.box(0,0,1.039,2.744,.116,1.583,brown);
  f.box(0,.068,1.091,2.639,.039,1.477,copperEdge);
  f.box(0,.093,1.147,2.538,.034,1.369,0x59342a);
  const tones=[0x833521,0x75462a,0xaa5930,0xb99864,0x632d24,0x91643f,0x562b24];
  for(let i=-8;i<=8;i++){
    const x=i*.143,z=.115+.031*Math.cos(i*5),v=.344+.242*Math.cos(i*.57);
    f.box(x,z,1.183,.139,.071,.536+v,tones[(i+11)%7]);
    f.box(x,z,1.746+v,.139,.07,.71-v,tones[(i+17)%7]);
  }
  f.box(0,.105,2.576,2.832,.299,.052,bronze);
  f.box(0,.231,2.558,2.347,.039,.021,opal);
  for(const side of both){
    const x=side*1.902;
    f.box(x,.039,1.616,.246,.197,.691,blackened);
    f.box(x,.179,1.694,.139,.167,.517,opal);
    for(const y of [1.637,2.188])f.box(x,.126,y,.269,.303,.073,bronze);
  }
}

function grill(k){
  const f=k.frame(87.488,1.944),skin=roastSurface(k.K);
  f.box(0,0,.019,6.657,.876,.837,brown,true);
  f.box(0,.019,.842,6.852,1.031,.144,black);
  f.box(0,-.319,1.012,5.912,.13,1.141,0x46382c);
  f.box(0,-.337,1.149,4.014,.173,.44,0x392318);
  for(const m of both){
    f.box(m*2.133,-.135,.973,.23,.716,1.14,brushed);
    f.box(m*1.314,.124,1.042,1.839,.423,.078,iron);
    f.box(m*1.314,.219,1.122,1.801,.133,.039,openFlame);
  }
  for(let j=-5;j<=5;j++){
    const q=j*.347;
    for(let i=0;i<4;i++)f.box(q-.101+.066*i,.164,1.16,.031,.539,.024,0x4c4444);
    skewer(k,f,q,.101,1.168,j+8,skin);
  }
  f.box(0,-.008,2.117,5.238,.967,.314,blackened);
  f.box(0,-.21,2.417,4.957,.513,1.118,zincTrim);
  f.box(0,.168,2.077,5.294,.233,.06,opal);
  for(let i=-8;i<=8;i++){
    const x=i*.274;
    f.box(x,.487,2.181,.206,.049,.196,brushed);
    for(let j=0;j<4;j++)f.box(x,.521,2.213+j*.037,.164,.056,.021,iron);
  }
  // A glazed balustrade at the kitchen and a pass above the serving rail.
  f.face(k.glass,0,.581,.976,6.707,.823);
  for(const m of both)f.box(m*3.308,.584,.978,.051,.051,.843,bronze);
  f.box(0,.58,1.783,6.701,.053,.046,bronze);
  k.person(86.723,3.183,0,pi-.162,0xebe8e0,'shirt',false);
  k.person(90.118,3.111,0,pi+.456,0x313731,'shirt',false);
  k.person(105.619,5.894,0,1.217,0x382e27,'shirt',false);
  const q=k.frame(106.405,6.098);
  q.box(0,0,.018,.571,.484,.847,brown,true);
  q.box(0,.015,.831,.623,.56,.093,black);
  q.disk(0,.013,.919,.205,.042,bronze);
  skewer(k,q,-.113,0,.967,2,skin);
}
const zincTrim={color:0x91897f,gloss:.421};

function desk(k){
  const f=k.frame(81.793,6.147,0,k.R+pi/2);
  f.box(0,0,.019,1.661,.513,.959,brown,true);
  f.box(0,0,.943,1.767,.636,.134,black);
  f.box(0,.299,.126,1.551,.025,.73,bronze);
  f.box(0,.331,.15,1.494,.047,.68,0x412922);
  f.sign('TEXAS de BRAZIL',0,.363,.516,1.342,.193);
  f.box(-.526,.009,1.079,.239,.216,.052,brushed);
  f.box(-.526,.044,1.118,.055,.101,.247,brushed);
  f.box(-.526,.031,1.267,.427,.067,.307,blackened);
  f.box(-.526,.081,1.297,.389,.037,.252,0x98ad9b);
  f.sign('예약 안내',-.526,.111,1.436,.349,.119,'#24352e',{pxPerM:272,bold:false});
  const pos=f.at(.343,.034);
  displayGoods(k.K,{name:'텍사스데브라질 · 슈하스코',shape:'steak',angle:k.R+pi/2,ground:relief(pos.x,pos.z),
    floor:'4F',floorY:k.Y,positions:[[pos.x,k.Y+1.081,pos.z]]});
  k.person(81.2,5.904,0,pi/2-.089,0x342523,'suit',false);
  const [x,z]=k.P(81.2,5.904);
  k.K.interact({x,y:k.Y,z,r:1.616,shop:'텍사스데브라질',floor:'4F',label:'텍사스데브라질 직원에게 메뉴 문의'});
  deckPlant(k,k.frame(81.457,7.793),0,0,.026,.341,black);
}

function chandeliers(k,room){
  const f=k.frame(0,room.v);
  for(const j of [1,3,4.5,6.5]){
    const s=room.left+j*room.pitch;
    const y=j===4.5?3.561:3.044,top=room.spring-.27;
    f.disk(s,0,y,.054,top-y,bronze,11);
    f.disk(s,0,top-.063,.129,.071,iron);
    f.disk(s,0,y-.137,.151,.279,copperEdge);
    for(let n=0;n<10;n++){
      const pos=tau=>[s+.682*Math.sin(tau),.682*Math.cos(tau)];
      const [x,z]=pos(n*pi/5),[a,b]=pos((n+1)*pi/5);
      k.beam(f.xyz(x,z,y),f.xyz(a,b,y),.044,bronze);
      k.beam(f.xyz(x,z,y-.109),f.xyz(a,b,y-.109),.034,bronze);
      if(n%2===0)k.beam(f.xyz(x,z,y+.035),f.xyz(s,0,top-.013),.022,copperEdge);
      f.disk(x,z,y-.127,.033,.18,gold,9);
      f.disk(x,z,y-.309,.077,.196,opal,11);
      f.disk(x,z,y-.322,.086,.022,bronze,11);
    }
  }
  for(const s of [85.219,88.158,91.237,94.3,97.326,100.375,103.392,106.996])
    fixtureLight(k,f,s,2.573,2.312,.208,copperEdge,0,room.spring-.298);
}

function planting(k){
  const rand=k.K.rand(807324);
  for(const [a,b] of [[85.27,91.146],[93.938,100.362],[102.993,108.012]]){
    const f=k.frame(a,9.294),len=b-a;
    f.box(len*.5,0,.021,len,.504,.383,black,true);
    f.box(len*.5,0,.4,len+.074,.592,.081,bronze);
    for(let n=.24;n<len-.081;n+=.398){
      const p=f.at(n,.014);
      k.K.dome({...p,y:k.Y+.553,rx:.29,ry:.252+rand()*.113,rz:.283,hemi:false,seg:8,rings:4,
        mat:[0x506342,0x455c3e,0x6a7647][Math.floor(rand()*3)]});
    }
  }
}

export function texas(k){
  const room=hallFrame(k,span,7);
  envelope(k,room,stoneBlocks(k.K));
  desk(k);
  k.K.zone({name:'텍사스데브라질',floor:'4F',sub:'파미에가든 · 슈하스코',poly:k.rect(...span),
    y0:k.Y-.061,y1:k.Y+room.top,priority:60});
  k.detail('텍사스데브라질 · 식탁, 주방과 샐러드바',span,()=>{
    roomFinish(k);
    grill(k);
    buffet(k);
    seating(k);
    chandeliers(k,room);
  },false,k.Y-.079,k.Y+room.top);
  planting(k);
}

