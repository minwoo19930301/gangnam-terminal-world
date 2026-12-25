// West upper walk, on the terminal rather than the pavilion grid.
// This wing had a second set of fronts for businesses already on D3–D5.
// Keep the doors and the footprints; no unconfirmed tenant occupies them.
import {terminalRotation as R,terminalPoint as P} from './sweet-park-plan.js';
import {bayFrame,brickArch,bronze,gold,brushed,blackened,opal,walnut,
  contact,finishes,galleryGlazing,leafSpray,cafeCup} from './_familleCraft.js';
import {lowerKit,seatBank,suitcase} from './_familleSouthHall.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI,both=[-1,1],S=R,N=R+pi,W=R-pi/2,E=R+pi/2;
const plaster=0xeee5d3,ash={tex:'wood',color:0xc19b73,scale:[1.6,1.6]};
const rail={tex:'wood',color:0x644333,scale:[1.12,1.82]};
const brick='ccFamBuffBrick',light={tex:'emit',color:0xfff5d8};
const metal={color:0x66594a,gloss:.52},sage={color:0x526560,gloss:.16};
const grey={color:0xb0a58c,gloss:.342},textile=0x233a3c,ox=0x7e4236;
const edging={color:0xb79861,gloss:.53};
const top=3.59;
const rect=(s,t,a,b)=>[P(s,t),P(a,t),P(a,b),P(s,b)];

function finish(k){
  // Hand-combed tiles interlock around the open center of the rosette.
  // Use one repeating strip texture instead of thousands of tile meshes.
  k.ceramic=k.K.texture('famWestRosette',512,256,(g,w,h)=>{
    g.fillStyle='#bdad93';g.fillRect(0,0,w,h);
    const rnd=k.K.rand(3132);
    const square=(x,y,c,size)=>{
      g.fillStyle=c;g.fillRect(x-size/2,y-size/2,size,size);
    };
    const star=(x,y,r,a,c)=>{
      g.beginPath();
      for(let j=0;j<16;j++){
        const angle=a+j*pi/8;
        const d=j%2?r*.576:r;
        g[j?'lineTo':'moveTo'](x+Math.cos(angle)*d,y+Math.sin(angle)*d);
      }
      g.fillStyle=c;g.closePath();g.fill();
    };
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const x=(2*i+1)*64,y=(2*j+1)*64;
      const fg=(i+j)%2?'#60362d':'#375351';
      square(x,y,'#f0dec0',126);
      star(x,y,64,0,fg);star(x,y,57,0,'#dcba84');
      star(x,y,49,0,fg);star(x,y,34,pi/8,'#f2deb2');star(x,y,23,pi/8,fg);
      for(const m of both)for(const n of both){
        const u=x+m*47,v=y+n*47;
        g.beginPath();g.arc(u,v,9,0,2*pi);g.fillStyle=fg;g.fill();
      }
    }
    for(let i=0;i<12063;i++){
      g.fillStyle=i%2?'rgba(255,227,172,.095)':'rgba(100,81,43,.1)';
      g.fillRect(rnd()*w,rnd()*h,2,2);
    }
  },[.792,.396]);
  k.silk=k.K.texture('famWestTwill',128,128,(g,w,h)=>{
    g.fillStyle='#eadfd7';g.fillRect(0,0,w,h);
    const rnd=k.K.rand(411);
    for(let i=-128;i<w;i+=4){
      g.strokeStyle=i%3?'#c7c6bc':'#d3ccc5';g.lineWidth=1+rnd();
      g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();
    }
    for(let j=0;j<h;j+=3){
      g.fillStyle=j%2?'#f3eacd75':'#9e97905f';g.fillRect(0,j,w,1);
    }
  },[.163,.163]);
  k.glass=galleryGlazing(k.K);
}

export function westGalleryKit(K){
  const k=lowerKit(K,5,finishes(K));
  finish(k);
  k.detail=(name,bounds,draw,visualOnly=false)=>K.detail({
    name,floor:'2F',y0:5,y1:8.61,poly:rect(...bounds),visualOnly
  },draw);
  k.material=c=>({tex:k.silk,color:c});
  return k;
}

function ceiling(f,w,d,material=plaster){
  f.box(0,0,3.553,w,d,.047,material);
  for(const z of both){
    f.box(0,z*(d*.5-.091),3.414,w,.182,.162,ash);
    f.box(0,z*(d*.5-.192),3.451,w,.038,.067,opal);
    f.box(z*(w*.5-.094),0,3.447,.176,d-.382,.116,ash);
  }
}

function hanging(k,f,x,z,y,r=.183,mat=opal){
  const p=3.514;
  f.disk(x,z,p-.071,.122,.071,bronze,11);
  f.disk(x,z,y+r*1.32,.012,p-y-r*1.32,metal,6);
  f.disk(x,z,y+r,.071,.082,brushed,9);
  vessel(k.K,f,x,z,y-r,r,r*2,[[0,0],[.577,.086],[.914,.304],[1,.5],[.93,.7],[.44,.949],[.26,1]],mat,12);
  f.disk(x,z,y-r,.048,.028,bronze,10);
  f.disk(x,z,y-.018,r+.009,.034,edging,12);
}

function gardenPot(k,f,x,z,r,h,colour){
  contact(k.K,f,x,z,3*r,3*r);
  f.disk(x,z,.014,.844*r,.096,bronze,12,true);
  vessel(k.K,f,x,z,.092,r,h,[[.57,0],[.77,.066],[.95,.484],[1,.794],[.921,.947],[.918,1],[.83,.993]],colour,15);
  f.disk(x,z,h+.045,r*.919,.037,brushed,15);
  f.disk(x,z,h+.072,r*.826,.019,0x554437,12);
  youngPalm(k,f,x,z,h+.079,3.471*r,Math.round((x+z)*39));
}

function plaque(k,f,x,z,w=2.98){
  f.box(x,z,1.248,w,.093,1.849,rail);
  f.box(x,z+.064,1.299,w-.108,.051,1.736,edging);
  f.box(x,z+.105,1.369,w-.235,.034,1.582,sage);
  const r=(w-.402)/2;
  f.box(x,z+.138,1.664,r*2,.029,.048,gold);
  const edge=(q,b)=>f.xyz(x+r*Math.cos(q)*b,z+.154,1.688+.918*Math.sin(q)*b);
  for(let j=0;j<22;j++){
    const a=j*pi/22,b=(j+1)*pi/22;
    for(const u of [1,.322])k.beam(edge(a,u),edge(b,u),.022,edging);
    if(j%2===0)k.beam(edge(a,.322),edge(a,1),.017,gold);
  }
  for(const m of both){
    f.box(x+m*(w*.5+.162),z,1.27,.172,.143,1.716,rail);
    f.box(x+m*(w*.5+.162),z+.088,1.452,.123,.104,1.351,opal);
    for(const h of [1.349,1.73,2.645,2.83])
      f.box(x+m*(w*.5+.162),z+.089,h,.201,.139,.041,bronze);
  }
}

function windowWall(k,f,w,base=.168,h=2.829,pitch=1.36){
  const n=Math.max(2,Math.round(w/pitch));
  f.box(0,0,.002,w,.157,base,brick);
  f.box(0,0,base,w,.13,.064,bronze);
  f.box(0,0,h,w,.15,3.591-h,plaster);
  f.box(0,0,base+.041,w,.027,h-base-.041,k.glass,true);
  for(let i=0;i<=n;i++)f.box(w*(i/n-.5),0,base,.06,.129,h-base,metal);
  for(const y of [1.062,2.322,h-.054])f.box(0,0,y,w,.12,.048,metal);
  f.box(0,.052,1.113,w,.186,.046,walnut);
}

// The original enclosed cells 12 and 13 formed a dead end. Four arches
// share their existing back wall and keep both door centres unobstructed.
function westernArcade(k){
  const ends=[-91.86,-86.68,-80.202,-74.927,-68.786];
  const back=168.839,front=172.1,d=front-back;
  k.box(back,(ends.at(-1)+ends[0])/2,.014,.147,ends.at(-1)-ends[0],3.578,brick,true);
  for(const i of [0,4])k.box((front+back)/2,ends[i],0,d,.133,3.585,brick,true);
  for(let i=0;i<4;i++){
    const t=(ends[i]+ends[i+1])/2,w=ends[i+1]-ends[i];
    const f=k.frame(front-.171,t,S);
    // Solid springers are in the base scene. The arches and fittings
    // remain visible when coming down the passage and turning at the core.
    brickArch(k.K,f,{span:w-.995,spring:2.168,crown:3.27,top:3.473,
      pier:.496,depth:.347,brick,ashlar:true});
    k.detail('서쪽 회랑 · 아치와 유리 구등 '+(i+1),[back,ends[i],front+.48,ends[i+1]],()=>{
      const g=k.frame(back+.109,t,S);
      g.box(0,1.48,.004,w-.115,d-.231,.016,k.limestone);
      g.box(0,.009,.031,w-.106,.095,1.122,k.reeds);
      g.box(0,.048,1.156,w-.106,.119,.065,rail);
      g.box(0,.112,.033,w-.118,.047,.079,metal);
      ceiling(k.frame((front+back)*.5,t,S),w-.051,d-.019);
      plaque(k,g,0,.026,2.851+i%2*.151);
      const upholstery=[0x41575b,0x995b4d,0x495948,0x7d5843][i];
      seatBank(k,back+.562,t,S,k.material(upholstery),[4,9,18,0][i]);
      for(const m of both){
        hanging(k,g,m*1.333,1.645,2.819,.157);
        f.box(m*(w/2-.247),.176,.268,.322,.093,1.467,k.limestone);
        f.box(m*(w/2-.247),.202,1.792,.372,.138,.172,rail);
        f.box(m*(w/2-.247),.213,2.15,.423,.153,.079,brushed);
        f.box(m*(w/2-.247),.21,.179,.39,.123,.089,plaster);
      }
      if(i%2===1)gardenPot(k,g,-2.259,.661,.328,.514,0xb0916e);
      if(i===2)suitcase(k,back+1.005,t-1.114,S+.312,0x6a4345);
      if(i===3)k.visitor(front-.402,t+1.514,N+.268,0x6e624f,false,'cardigan');
    });
  }
}

function chair(k,f,x,z,angle,c,guest){
  const p=f.at(x,z),a=p.rotY+angle;
  const q=bayFrame(k.K,p.x,p.z,k.Y+.016,a);
  contact(k.K,q,0,0,.854,.828,.012);
  for(const m of both){
    q.box(.194*m,-.184,.01,.049,.054,.846,walnut);
    q.box(.194*m,.189,.01,.049,.054,.422,walnut);
    q.box(.191*m,.005,.368,.053,.416,.062,walnut);
  }
  q.box(0,.021,.42,.473,.477,.078,k.material(c),true);
  q.box(0,-.198,.614,.476,.082,.228,k.material(c));
  q.box(0,-.193,.844,.485,.087,.032,walnut);
  if(guest)k.K.person(p.x,k.Y+.027,p.z,{sit:true,rotY:a,shirt:guest,pants:0x4d4944,outfit:'blouse'});
}

function books(k,f,x,z,h,count,seed){
  const rnd=k.K.rand(seed);
  const colours=[0xb48663,0x8c443b,0xcfbc89,0x2d4947,0xdbceb9,0x354f72,0x754645,0x849687];
  let u=x;
  for(let i=0;i<count;i++){
    const width=.034+rnd()*.04,height=.189+rnd()*.094,offset=rnd()*.032;
    f.box(u+width/2,z+offset,h,width,.182,height,colours[(rnd()*8)|0]);
    f.box(u+width/2,z+.092+offset,h+height*.81,width*.92,.004,.017,0xd7c2a4);
    if(i%3===1)f.box(u+width/2,z+.092+offset,h+.047,width*.92,.004,.009,edging);
    u+=width+.004;
  }
}

function bookcase(k,f,w){
  f.box(0,-.188,.039,w,.37,1.045,rail,true);
  for(let i=0;i<2;i++){
    const y=.168+i*.381;
    f.box(0,.017,y,w-.21,.073,.317,0x32271d);
    f.box(0,.12,y-.035,w-.172,.242,.048,ash);
    for(const m of [-1,0,1])f.box(m*(w*.5-.083),.086,y,.096,.302,.338,walnut);
    books(k,f,-w*.5+.193,.099,y+.016,14+(i%2)*2,462+i);
    books(k,f,.123,.097,y+.016,17-i*4,515+i);
  }
  f.box(0,.086,.895,w+.03,.337,.076,walnut);
  f.box(0,-.015,1.052,w+.021,.641,.073,walnut);
}

function openFolio(f,x,z,y){
  f.box(x,z,y,.46,.315,.017,0x725947);
  for(const m of both){
    f.box(x+.112*m,z,y+.017,.214,.299,.026,0xefdebe);
    f.box(x+.112*m,z-.08,y+.044,.151,.072,.007,m>0?sage:ox);
    for(let i=0;i<5;i++)f.box(x+.113*m,z+.017+i*.023,y+.044,.119+i*.008,.006,.004,0x91856c);
  }
}

function deskLamp(f,x,z,h){
  f.disk(x,z,h,.098,.028,metal,12);
  f.disk(x,z,h+.028,.013,.351,edging,7);
  f.disk(x,z,h+.279,.122,.161,opal,13);
  f.disk(x,z,h+.445,.125,.017,edging,13);
  f.disk(x,z,h+.273,.125,.017,edging,13);
}

function readingRoom(k){
  const front=177.2,back=183.6,t=-70.25,w=11.26,d=back-front;
  const f=k.frame(front,t,N);
  for(const m of both)f.box(m*w/2,-d/2,.007,.154,d,3.58,brick,true);
  // Light passes from the double-height lower street through the rear
  // casements. Keep the 1.2 m return outside the window entirely free.
  windowWall(k,k.frame(back,t,N),w,.76,2.934,1.576);
  const door=2.944,side=(w-door)/2;
  for(const m of both){
    const x=m*(door+side)/2;
    const a=k.frame(front,t-x,N);
    windowWall(k,a,side,.855,2.755,1.42);
  }
  f.box(0,.02,2.752,door+.16,.318,.825,brick);
  k.detail('서쪽 대기실 · 서가와 창가',[front-.401,t-w/2,back+.163,t+w/2],()=>{
    for(const m of both)endPanel(k,k.frame((front+back)*.5,t+m*(w*.5-.076),m<0?E:W),false);
    f.box(0,-d*.5,.001,w-.172,d-.126,.018,ash);
    ceiling(k.frame((front+back)/2,t),w-.168,d-.151);
    for(const m of both){
      const x=m*3.334;
      const face=k.frame(front-.012,t-x,N);
      face.box(0,.076,.124,3.812,.074,.732,k.reeds);
      face.box(0,.146,.231,3.273,.081,.402,k.ceramic);
      face.box(0,.154,.779,3.891,.182,.079,edging);
      const table=bayFrame(k.K,...P(front+3.21,t-x),k.Y,N);
      contact(k.K,table,0,0,3.411,1.723);
      for(const q of both){
        table.box(q*1.076,0,.023,.137,.532,.733,bronze);
        table.box(q*1.076,0,.021,.232,.758,.048,edging);
      }
      table.box(0,0,.734,2.882,.852,.063,walnut,true);
      table.box(0,0,.796,2.843,.822,.029,k.limestone);
      for(let i=-1;i<2;i++)for(const q of both){
        const occupied=i===(q>0?1:-1)&&m*q>0 || i===0&&m<0&&q>0;
        chair(k,table,i*.886,q*.821,q>0?pi:0,m>0?0x566967:0xac744f,
          occupied?(q>0?0x947253:0x3e4955):0);
      }
      deskLamp(table,.481,0,.826);
      openFolio(table,.898*m,-.179*m,.826);
      cafeCup(table,-.571,.201,.829,true);
      for(const shift of [-.867,.869])hanging(k,table,shift,0,2.547,.182);
      const end=k.frame(front+5.61,t-x,N);
      bookcase(k,end,2.939);
      gardenPot(k,k.frame(back-.673,t-1.159*m),0,0,.274,.462,0x80715d);
      // Leaves frame the mouth without intruding on the centre aisle.
      f.box(m*1.536,.03,.033,.161,.263,2.751,rail);
      f.box(m*1.536,.177,.074,.073,.042,2.654,edging);
      f.box(m*1.536,.222,1.836,.121,.141,.443,opal);
      f.box(m*1.536,.222,2.269,.151,.152,.084,bronze);
      seatBank(k,front+.516,t-x,S,k.material(m>0?0x7f5145:0x516463),m>0?1:12);
    }
    f.box(0,.088,2.739,w+.147,.242,.118,rail);
    f.box(0,.206,2.844,w+.066,.133,.055,brushed);
    f.box(0,.068,3.411,w+.108,.231,.142,ash);
    f.box(0,.158,3.397,w,.069,.047,opal);
  });
}

// Two low planted islands. The seat and plinth follow chords of the same
// radius, so the seated shoulders and the room's turn are not mirrored.
function roundBench(k,s,t,start,seatTint,guest){
  const mt=k.material(seatTint),parts=12,delta=pi*2/parts;
  const f=k.frame(s,t);
  contact(k.K,f,0,0,3.629,3.629,.031);
  f.disk(0,0,.022,1.185,.366,rail,parts,true);
  f.disk(0,0,.351,1.221,.052,edging,parts);
  f.disk(0,0,.391,.781,.356,ash,parts);
  f.disk(0,0,.747,.8,.07,bronze,parts);
  f.disk(0,0,.812,.723,.036,0x4a3625,parts);
  for(let j=0;j<parts;j++){
    const angle=delta*j+start,a=f.at(.979*Math.sin(angle),.979*Math.cos(angle));
    const q=bayFrame(k.K,a.x,a.z,k.Y,a.rotY+angle);
    q.box(0,0,.404,.514,.512,.091,mt);
    q.box(0,-.22,.465,.414,.116,.278,mt);
    if(j===guest||j===guest+5){
      const p=q.at(0,.035);
      k.K.person(p.x,k.Y+.018,p.z,{sit:true,rotY:angle+S,
        shirt:j===guest?0x735143:0x6e7c72,pants:0x393737,outfit:'knit'});
    }
    if(j%2)leafSpray(k.K,f,k.beam,.491*Math.sin(angle),.491*Math.cos(angle),.842,.514+.34*(j%3));
  }
  youngPalm(k,f,0,0,.854,1.65,guest*83);
}

function plantedBay(k){
  const front=178.4,back=184,t=-51.85,w=9.46,d=back-front;
  const f=k.frame(front,t,N);
  for(const m of both)f.box(m*w/2,-d/2,0,.137,d,3.59,brick,true);
  f.box(0,-d,.008,w,.133,3.585,plaster,true);
  // Three open arches let a person move straight through the old door.
  const pitch=w/3;
  for(let j=-1;j<=1;j++){
    const a=k.frame(front+.143,t+j*pitch,N);
    brickArch(k.K,a,{span:pitch-.464,spring:2.169,crown:3.191,top:3.479,
      pier:.227,depth:.289,brick,ashlar:true});
  }
  k.detail('서쪽 실내 화단 · 원목 원형 벤치',[front-.177,t-w/2,back,t+w/2],()=>{
    for(const m of both)endPanel(k,k.frame((front+back)*.5,t+m*(w*.5-.069),m<0?E:W),true);
    f.box(0,-d*.5,.009,w-.133,d-.139,.013,k.limestone);
    ceiling(k.frame((front+back)/2,t),w-.156,d-.183,0xebe7da);
    const g=k.frame(back-.117,t,N);
    g.box(0,0,.061,w-.17,.126,1.06,ash);
    g.box(0,.079,.094,w-.183,.021,.843,k.reeds);
    g.box(0,.102,.887,w-.156,.106,.06,rail);
    g.box(0,.089,.988,w-.183,.081,.044,gold);
    g.box(0,.073,1.042,w-.17,.182,.092,rail);
    for(let i=-6;i<7;i++){
      const x=i*.651;
      g.box(x,0,1.315,.531,.125,1.843,metal);
      g.box(x,.083,1.396,.473,.06,1.685,edging);
      g.box(x,.139,1.469,.39,.076,1.538,k.ceramic);
      g.box(x,.185,2.954,.342,.119,.041,opal);
      if(i%2===1||i%2===-1){
        const colour=[0xb86844,0x64847a,0x9a7252][(i+5)%3];
        vessel(k.K,g,x,.189,1.127,.143,.332,[[.411,0],[1,.426],[.874,.728],[.485,.91],[.42,1]],colour,12);
        leafSpray(k.K,g,k.beam,x,.203,1.44,.434);
      }
    }
    for(const m of both){
      const c=t+2.407*m;
      roundBench(k,181.414,c,m*.22,m>0?0x9f6b48:0x526769,m>0?2:5);
      const q=k.frame(181.423,c);
      for(let j=0;j<5;j++){
        const a=j*2*pi/5;
        hanging(k,q,.953*Math.cos(a),.953*Math.sin(a),2.769+(j%3)*.128,.134);
      }
    }
    hanging(k,f,0,-1.416,2.82,.198);
    hanging(k,f,0,-4.313,2.82,.198);
  });
}

function overlook(k){
  const front=181.3,back=187.4,t=-35.25,w=7.26,d=back-front;
  const f=k.frame(front,t,N),g=k.frame(back-.109,t,N);
  const door=2.679,wing=(w-door)*.5;
  for(const m of both){
    f.box(m*w/2,-d/2,0,.141,d,3.59,brick,true);
    windowWall(k,k.frame(front,t-m*(door+wing)*.5,N),wing,.19,2.872,.98);
  }
  windowWall(k,g,w,.257,2.985,1.375);
  f.box(0,0,2.86,door,.139,.734,plaster);
  k.detail('2층 보이드 · 창가 좌석과 스툴',[front-.381,t-w/2,back,t+w/2],()=>{
    ceiling(k.frame((front+back)*.5,t),w-.09,d-.159);
    f.box(0,-d*.5,.009,w-.169,d-.116,.013,k.reeds);
    f.box(0,-d*.5,.014,2.168,d-.024,.018,k.limestone);
    for(const m of both){
      f.box(m*1.091,-d*.5,.017,.024,d-.05,.016,brushed);
      f.box(m*1.422,.011,0,.155,.312,2.925,bronze);
      f.box(m*1.415,.147,.122,.094,.135,2.714,ash);
      const a=k.frame(front+d*.496,t+3.443*m,m<0?E:W);
      // Inward-facing wall seats, pendant lamps and shallow ceramic strips.
      a.box(0,.036,.055,5.694,.139,1.203,k.reeds);
      a.box(0,.138,1.225,5.701,.166,.064,bronze);
      a.box(0,.01,1.655,3.81,.211,.83,rail);
      a.box(0,.124,1.711,3.746,.116,.711,plaster);
      a.box(0,.182,1.777,3.683,.053,.582,k.ceramic);
      const s=front+2.711;
      seatBank(k,s,t+3.025*m,m<0?E:W,k.material(m>0?0xb47a59:0x657678),m<0?2:8);
      hanging(k,f,1.95*m,-2.76,2.741,.224);
      gardenPot(k,f,m*2.951,-.81,.299,.424,0xa6a389);
    }
    g.box(0,.398,.742,5.021,.679,.079,rail,true);
    g.box(0,.403,.815,5.06,.71,.057,k.limestone);
    for(const x of [-2.2,0,2.2])g.box(x,.371,.041,.069,.45,.703,bronze);
    for(let j=0;j<5;j++){
      const x=j*1.073-2.146;
      chair(k,g,x,1.172,pi,0xb98147,j===1?0x7e645a:0);
      hanging(k,g,x,.492,2.583,.159);
    }
    deskLamp(g,.581,.389,.875);deskLamp(g,-.582,.394,.875);
    openFolio(g,-1.088,.406,.875);cafeCup(g,-1.513,.51,.879,true);
    f.box(0,.042,2.854,w+.075,.231,.212,ash);
    f.box(0,.086,2.82,w+.066,.091,.058,opal);
    for(let i=-7;i<=7;i++)f.box(i*.467,.053,3.069,.031,.221,.451,metal);
    f.box(0,.059,3.511,w,.18,.084,bronze);
  });
}

export function westRecesses(k,clockFace){
  outerReturns(k,clockFace);
  westernArcade(k);
  readingRoom(k);
  plantedBay(k);
  overlook(k);
  westSpine(k);
  k.detail('승강기 홀 · 사선 벽 목공과 벽등',[151.606,-20.137,168.587,.418],()=>diagonalLanding(k),true);
}

function header(k,s,t,normal,w,face,back){
  const f=k.frame(s,t,normal);
  f.box(0,0,2.416,w,.116,.426,metal);
  for(const m of both){
    f.box(m*w*.338,0,2.831,.042,.06,.516,bronze);
    f.box(m*w*.338,0,3.283,.151,.164,.138,metal);
    const q=m>0?f:k.frame(s,t,normal+pi);
    q.box(0,.068,2.455,w-.093,.054,.346,sage);
    q.box(0,.093,2.449,w-.125,.034,.021,edging);
    q.sign(m>0?face:back,0,.127,2.634,w-.22,.239,'#fff5df');
  }
}

// Follow the public aisle continuously at both doglegs. The same section
// normal and width are used on the two adjoining faces at each bend.
const path=[
  [174.486,-92.43,3.877,2.741],
  [174.486,-68.528,3.703,2.741],
  [174.486,-52.704,2.691,2.222],
  [177.142,-48.14,1.943,1.694],
  [177.142,-16,1.943,1.694]
];
function section(i){
  const [s,t,floor,cover]=path[i];
  const normal=j=>{
    const ds=path[j+1][0]-path[j][0],dt=path[j+1][1]-path[j][1];
    const d=Math.hypot(ds,dt);
    return [-dt/d,ds/d];
  };
  const a=normal(Math.max(0,i-1)),b=normal(Math.min(i,path.length-2));
  const r=1/(1+a[0]*b[0]+a[1]*b[1]);
  const at=offset=>P(s+offset*(a[0]+b[0])*r,t+offset*(a[1]+b[1])*r);
  return {s,t,floor,cover,at};
}

function run(k,index){
  const a=section(index),b=section(index+1),K=k.K;
  const d=Math.hypot(b.s-a.s,b.t-a.t);
  const f=k.frame((a.s+b.s)/2,(a.t+b.t)/2,R+Math.atan2(b.t-a.t,b.s-a.s));
  const n=Math.max(1,Math.round(d/3.802)),pitch=d/n;
  // The panels, paving and metal edging taper about the shared center.
  const lerp=(p,q,t)=>p.map((u,i)=>u+(q[i]-u)*t);
  const band=(start,end,y,mat,h=0,j0=0,j1=1)=>{
    const u=a.at(start(a)),v=b.at(start(b)),w=b.at(end(b)),x=a.at(end(a));
    const poly=[lerp(u,v,j0),lerp(u,v,j1),lerp(x,w,j1),lerp(x,w,j0)];
    K.hpoly(mat,poly,k.Y+y,!h,null,R);
    if(!h)return;
    for(let i=0;i<4;i++){
      // Do not cap adjoining extrusions with two coincident faces.
      if((i===1&&j1===1&&index<path.length-2)||(i===3&&j0===0&&index>0))continue;
      const [x0,z0]=poly[i],[x1,z1]=poly[(i+1)%4];
      const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);
      K.quad(mat,[[x0,k.Y+y,z0],[x1,k.Y+y,z1],[x1,k.Y+y+h,z1],[x0,k.Y+y+h,z0]],
        [-dz/L,0,dx/L],[[0,0],[L,0],[L,h],[0,h]]);
    }
  };
  band(q=>-q.floor/2,q=>q.floor/2,.014,k.limestone);
  band(q=>-q.cover/2-.141,q=>q.cover/2+.141,3.523,rail,.062);
  for(const m of both){
    const edge=(field,c,w,y,mat,h)=>{
      const mid=q=>m*(q[field]/2+c);
      band(q=>mid(q)-w/2,q=>mid(q)+w/2,y,mat,h);
    };
    edge('floor',-.116,.119,.018,0x9e7950);
    edge('floor',-.016,.032,.016,edging);
    edge('cover',.042,.151,3.296,rail,.23);
    edge('cover',.042,.156,3.264,edging,.042);
    edge('cover',-.089,.123,3.332,opal,.112);
    edge('cover',-.229,.024,3.427,edging,.044);
  }
  for(let j=0;j<n;j++){
    const u=-d*.5+(j+.5)*pitch;
    const panel=(inset,y,h,begin,end,mat)=>band(q=>-q.cover/2+inset,q=>q.cover/2-inset,y,mat,h,
      j/n+begin/d,j/n+end/d);
    panel(.136,3.451,.094,.161,pitch-.002,plaster);
    panel(.049,3.339,.195,.009,.126,bronze);
    panel(.049,3.317,.049,.022,.103,edging);
    // A stepped drum lens between each pair of rails.
    f.disk(0,u,3.361,.339,.102,bronze,13);
    f.disk(0,u,3.337,.305,.037,edging,13);
    f.disk(0,u,3.271,.248,.083,light,13);
    f.disk(0,u,3.255,.273,.032,bronze,13);
    f.disk(0,u,3.224,.22,.047,opal,13);
  }
}

function lobby(k){
  const f=k.frame(162,-1.038,W);
  // Lighting in front of the service door stays clear of both the
  // inclined stair flights and lifts. Continue the recessed L on the
  // lobby side only. The remaining solid service wall is intentional.
  f.box(0,0,3.434,12.822,2.241,.116,plaster);
  for(const z of [-.757,.756]){
    f.box(0,z,3.279,12.634,.218,.202,rail);
    f.box(0,z,3.262,12.518,.133,.071,light);
  }
  for(let i=-3;i<4;i++){
    f.box(i*1.778,0,3.421,.034,2.147,.077,brushed);
    f.box(i*1.778,0,3.3,.236,.237,.162,bronze);
    f.box(i*1.778,0,3.281,.167,.163,.047,opal);
  }
  const door=k.frame(162,.132,W);
  door.box(0,.011,2.214,1.399,.178,.186,bronze);
  door.box(0,.098,2.192,1.311,.108,.036,opal);
  for(const m of both){
    door.box(.622*m,0,0,.121,.122,2.249,brushed);
    door.box(m*3.551,0,.014,5.718,.143,.766,k.reeds);
    door.box(3.556*m,.074,.209,5.673,.048,.399,k.ceramic);
    door.box(3.551*m,.113,.767,5.746,.106,.077,rail);
    door.box(3.551*m,.08,.021,5.746,.136,.096,bronze);
    for(let j=0;j<3;j++){
      const x=m*(1.387+j*2.11);
      door.box(x,.036,1.159,.147,.142,1.096,bronze);
      door.box(x,.132,1.318,.129,.11,.765,opal);
      for(const y of [1.277,2.047])door.box(x,.161,y,.185,.151,.072,edging);
    }
  }
  // A cased landing, avoiding the physical jamb and call panels
  // created by K.elevator.
  const q=k.frame(161.154,-6,S);
  q.box(0,.127,2.72,2.688,.295,.531,k.reeds);
  q.box(0,.282,2.805,2.519,.076,.364,metal);
  q.sign('승강기    B1   1F   2F   R',0,.333,2.997,2.156,.181);
  q.box(0,.249,2.667,2.611,.291,.066,opal);
  for(const m of both){
    q.box(1.186*m,.02,.027,.199,.327,2.706,k.limestone);
    q.box(1.177*m,.181,.068,.109,.051,2.601,bronze);
    q.box(m*1.184,.199,.972,.096,.081,1.446,opal);
    q.box(m*1.178,.058,.021,.239,.401,.168,metal);
  }
  q.box(0,1.018,.006,2.536,1.741,.017,k.limestone);
  q.box(0,1.45,.027,1.314,.393,.011,edging);
  for(let i=-8;i<=8;i++)for(const d of [-1,0,1])
    q.disk(i*.069,1.454+d*.111,.036,.018,.009,brushed,6);
}

function lanternHall(k){
  const c=k.frame(168.657,-56.137,S),length=24.147;
  c.box(0,0,0,length,.14,1.112,rail);
  c.box(0,.114,.138,length-.1,.134,.932,k.reeds);
  c.box(0,.114,.036,length,.241,.147,bronze);
  c.box(0,.117,1.077,length,.239,.082,ash);
  c.box(0,.064,3.257,length,.311,.211,ash);
  c.box(0,.196,3.208,length-.119,.091,.065,opal);
  const paints=[0x643d32,0x344947,0x6c5636,0x30585a,0x754438];
  for(let j=0;j<5;j++){
    const t=-65.72+j*4.763,x=t+56.137;
    c.box(x,.032,1.326,3.561,.174,1.507,bronze);
    c.box(x,.146,1.366,3.447,.125,1.427,0xe1cba8);
    c.box(x,.212,1.406,3.366,.086,1.313,paints[j]);
    // Overlap two shallow brass arcs to bring the vault profile into
    // the pockets. These are geometric wall finishes with no logos.
    for(const r of [0,.124,.238,.357]){
      let prev;
      for(let i=0;i<=22;i++){
        const a=i*pi/22,px=(1.48-r)*Math.cos(a),y=1.566+(.959-r)*Math.sin(a);
        const b=c.xyz(px+x,.274,y);
        if(prev)k.beam(prev,b,.022,edging);
        prev=b;
      }
    }
    for(const m of both){
      c.box(x+2.077*m,.053,.039,.163,.153,3.201,bronze);
      c.box(x+2.077*m,.071,1.467,.128,.257,1.284,opal);
      for(const h of [1.414,2.107,2.684])c.box(x+2.077*m,.087,h,.178,.257,.077,metal);
    }
    if(j%2)seatBank(k,169.304,t,S,k.material(j===1?0x617579:0x8f6c4c),j===1?1:12);
    else {
      gardenPot(k,c,x,.981,.383,.515,0xb29a72);
      for(const m of both)gardenPot(k,c,x+.748*m,.626,.261,.397,0x607065);
    }
  }
  const g=k.frame(170.684,-56.137,S);
  ceiling(g,length,3.979);
  for(let j=-3;j<=3;j++)hanging(k,g,j*3.381,.118,2.827,.225);
}

function westSpine(k){
  k.detail('서쪽 주차장 입구 · 대기실 앞 회랑',[171.9,-92.782,177.37,-68.371],()=>{
    run(k,0);
    header(k,174.486,-89.972,W,3.468,'↑   파미에스테이션   ·   식당가','주차장   ↑');
  },true);
  k.detail('서쪽 나무 천장과 벽등',[168.507,-68.58,176.871,-43.806],()=>{
    lanternHall(k);
    run(k,1);
    run(k,2);
    header(k,174.486,-56.409,W,3.399,'↑   카츠8   ·   무월식탁','주차장   ↑');
  });
  k.detail('카츠8 앞 · 상가 대리석 띠',[175.537,-48.073,178.93,-15.824],()=>{
    run(k,3);
    header(k,177.142,-24.76,W,2.117,'중층   →','↑   주차장');
  },true);
  k.detail('파미에스테이션 승강기 · 계단실과 앞마당',[155.526,-7.8,168.494,.259],()=>lobby(k),true);
}

export function waitingArcade(k,s0,t0,s1,t1){
  const middle=(t0+t1)/2,d=s1-s0,w=t1-t0;
  const f=k.frame(s0,middle,N);
  f.box(0,-d,0,w,.149,3.596,brick,true);
  for(const m of both)f.box(m*w/2,-d/2,0,.134,d,3.586,brick,true);
  for(let i=0;i<4;i++){
    const t=t0+(i+.5)*w/4;
    const g=k.frame(s0+.143,t,N);
    brickArch(k.K,g,{span:w*.25-.363,spring:2.205,crown:3.19,top:3.499,
      depth:.291,pier:.18,ashlar:true,brick});
  }
  k.detail('하프커피 건너편 · 창가 대기석',[s0-.2,t0,s1+.142,t1],()=>{
    f.box(0,-d/2,.003,w-.141,d-.128,.017,k.limestone);
    ceiling(k.frame((s0+s1)/2,middle,N),w-.141,d-.16,plaster);
    const wall=k.frame(s1-.094,middle,N);
    wall.box(0,0,.031,w-.147,.114,1.24,k.reeds);
    wall.box(0,.091,1.184,w-.228,.14,.067,brushed);
    wall.box(0,.082,.043,w-.186,.121,.11,bronze);
    for(let i=0;i<4;i++){
      const t=t0+(i+.5)*w/4;
      const g=k.frame(s1-.221,t,N);
      seatBank(k,s1-.588,t,N,k.material(i%2?0x4e706c:0x457266),[1,10,0,12][i]);
      const col=[0x935239,0x586e5d,0x8d6841,0x456465][i];
      g.box(0,0,1.371,2.958,.105,1.524,walnut);
      g.box(0,.076,1.413,2.846,.114,1.424,gold);
      g.box(0,.141,1.448,2.74,.069,1.355,col);
      // Inlaid wheel arch motifs align to the four actual bays opposite.
      for(const m of both)for(let j=0;j<3;j++){
        const x=m*(.183+.35*j),y=2.18;
        for(let l=0;l<4;l++){
          const ax=x+.213*Math.sin(pi*l/2),ay=y+.449*Math.cos(pi*l/2);
          const bx=x+.213*Math.sin(pi*(l+1)/2),by=y+.449*Math.cos(pi*(l+1)/2);
          k.beam(g.xyz(ax,.194,ay),g.xyz(bx,.194,by),.018,gold);
        }
      }
      hanging(k,g,0,1.723,2.616,.163);
      for(const m of both){
        const x=1.214*m;
        contact(k.K,g,x,1.183,.953,.947,.031);
        g.disk(x,1.183,.024,.211,.063,bronze,13);
        g.disk(x,1.183,.084,.042,.543,gold,8);
        g.disk(x,1.183,.591,.344,.071,rail,16,true);
        g.disk(x,1.183,.661,.323,.032,k.limestone,16);
        if(m<0&&i!==2)cafeCup(g,x,1.183,.694,i===1);
      }
    }
  });
}

// Ridged leaves for the near islands. A node and two opposing leaf
// planes share a midrib. Each tip curves toward the light at a different
// elevation to avoid the silhouette of a row of flat cards.
function youngPalm(k,f,x,z,y,size,seed){
  const rnd=k.K.rand(seed);
  const p=(a,b,h)=>f.xyz(x+a*size,z+b*size,y+h*size);
  const greens=[0x486341,0x536e41,0x58804d,0x637a3e,0x678253];
  const shadows=[0x39553f,0x355139,0x436040,0x476637,0x415937];
  for(let i=0;i<17;i++){
    const a=i*2.399+seed*.017,l=.381+.317*rnd();
    const c=Math.cos(a),s=Math.sin(a);
    const rise=.281+.477*rnd()+.248*(.687-l);
    const wave=.101+rnd()*.21;
    const at=(u,v,down)=>p(c*u*l-s*v,s*u*l+c*v,
      rise*u+Math.sin(u*pi)*wave-down);
    k.beam(p(0,0,.002),at(.344,0,0),.009*size,0x5b7139);
    const root=at(.307,0,0),joint=at(.702,0,0),tip=at(1,0,-.018);
    const w=.088+rnd()*.056;
    for(const sign of both){
      const px=sign*w;
      const shoulder=at(.485,px*.661,.024),outer=at(.735,px,.067),taper=at(.883,px*.511,.047);
      const paint=sign>0?greens[i%5]:shadows[i%5];
      for(const up of both){
        const normal=[-s*sign*.46*up,up*.884,c*sign*.46*up];
        k.K.quad(paint,[root,shoulder,outer,joint],normal);
        k.K.quad(paint,[joint,outer,taper,tip],normal);
      }
    }
    if(i%3===1)k.beam(root,joint,.005*size,0x95a269);
  }
}

function wallLamps(k,f,x){
  f.box(x,0,1.043,.157,.214,1.584,metal);
  f.box(x,.117,1.171,.105,.118,1.321,opal);
  for(const y of [1.112,1.572,2.164,2.459])
    f.box(x,.087,y,.167,.221,.049,bronze);
}

function endPanel(k,f,mode){
  f.box(0,.073,.022,5.289,.092,1.031,k.reeds);
  f.box(0,.133,.968,5.301,.131,.089,rail);
  f.box(0,.146,.041,5.274,.069,.12,bronze);
  f.box(0,.104,1.228,4.336,.143,1.812,walnut);
  f.box(0,.198,1.286,4.214,.066,1.702,edging);
  f.box(0,.242,1.342,4.114,.061,1.581,mode?0x654d3f:0x3e5854);
  for(const m of both)wallLamps(k,f,m*2.383);
  // Backlit copper ribbons representing roof arcs seen on the lower level.
  if(mode){
    for(let i=-3;i<=3;i++){
      const x=.527*i;
      f.box(x,.294,1.649,.498,.085,.918,gold);
      f.box(x,.345,1.671,.436,.037,.867,k.ceramic);
    }
  }else for(let j=-1;j<=1;j++){
    const x=1.217*j;
    for(let n=0;n<4;n++){
      const r=.568-.073*n;
      for(let i=0;i<14;i++){
        const node=q=>f.xyz(x+r*Math.cos(pi*q/14),.308,1.859+r*Math.sin(pi*q/14));
        k.beam(node(i),node(i+1),.018,edging);
      }
      for(const m of both)f.box(x+r*m,.304,1.596,.017,.033,.278,edging);
    }
  }
  f.box(0,.222,3.093,4.343,.23,.111,blackened);
  f.box(0,.316,3.067,4.193,.072,.049,opal);
}

function diagonalLanding(k){
  // Edge 6 slopes from (151.31,+0.10) to (168.50,-20.12). Use its own
  // frame rather than a cardinal wall. The pilasters align to the joints.
  const phi=Math.atan2(17.19,20.22),length=Math.hypot(17.19,20.22);
  const f=k.frame(159.906,-10.01,R+phi);
  const pitch=length/7;
  f.box(0,.168,.02,length-.224,.115,.978,k.reeds);
  f.box(0,.252,.052,length-.246,.108,.132,metal);
  f.box(0,.207,.998,length-.191,.171,.084,walnut);
  f.box(0,.163,1.089,length-.199,.076,2.389,k.limestone);
  f.box(0,.22,3.291,length-.211,.164,.183,bronze);
  f.box(0,.292,3.26,length-.242,.073,.054,softIvory);
  for(let i=0;i<7;i++){
    const x=(i-3)*pitch;
    f.box(x,.183,1.326,3.011,.131,1.697,ash);
    f.box(x,.269,1.399,2.902,.117,1.559,metal);
    const colour=[0x5c5242,0x495559,0x845748][i%3];
    f.box(x,.343,1.472,2.774,.087,1.417,colour);
    if(i===1||i===5){
      const y=i===1?'아웃백 · 딤딤섬':'호남선 대합실';
      f.sign(y,x,.405,2.431,2.414,.276,'#ffe7bd');
      f.sign(i===1?'←   중층 식당가':'←   승강기',x,.405,1.974,1.939,.218,'#e8dbbf');
    }else{
      f.box(x,.421,1.826,2.453,.065,.812,k.ceramic);
      for(const m of both)f.box(x,.434,2.217+m*.476,2.448,.056,.032,edging);
    }
    for(const m of both){
      const x0=x+pitch*.469*m;
      f.box(x0,.232,.07,.125,.158,3.187,bronze);
      f.box(x0,.284,.196,.043,.086,3.021,edging);
    }
    if(i!==6)wallLamps(k,{box:(u,v,...r)=>f.box(u,.233+v,...r)},x+.5*pitch);
  }
  // The car sill remains exactly 2.2 m, both accessible routes around
  // the stair remain open. Side liners are part of the shaft image only.
  for(const m of both){
    const g=k.frame(160,-6+m*1.179,m<0?W:E);
    g.box(0,0,.014,2.247,.121,3.546,k.limestone);
    g.box(0,.086,.013,2.196,.058,.233,bronze);
    g.box(0,.099,2.744,2.174,.061,.712,k.reeds);
    g.box(0,.103,1.359,1.533,.113,.883,metal);
    g.sign('승강기',0,.18,1.962,1.032,.259);
    g.sign('B1   1F   2F   R',0,.181,1.609,1.306,.135,'#ffe8c4');
  }
}
const softIvory={tex:'emit',color:0xffedcf};

// Cap the exposed masonry returns. The lower-storey clock callback already
// owns the Seoul-time texture so it can also drive this smaller concourse
// face without attaching another per-frame callback.
function outerReturns(k,clockFace){
  const relief=(f,width,mode,clock=false)=>{
    const band=width-.118;
    f.box(0,.02,.056,band,.1,.122,metal);
    f.box(0,.018,.179,band,.079,.727,k.reeds);
    f.box(0,.042,.892,band+.017,.113,.063,ash);
    f.box(0,.048,.943,band+.029,.133,.04,bronze);
    f.box(0,.027,3.226,band+.116,.172,.181,bronze);
    f.box(0,.098,3.212,band-.147,.117,.043,opal);
    const w=band-1.086;
    f.box(0,.067,1.188,w,.067,1.806,rail);
    f.box(0,.115,1.226,w-.093,.047,1.724,edging);
    f.box(0,.145,1.262,w-.199,.047,1.633,mode===1?0x344b4b:mode===2?0x753f36:0x564b3c);
    for(const m of both){
      const x=m*(w/2+.242);
      f.box(x,.081,.977,.157,.123,2.145,metal);
      f.box(x,.146,1.273,.127,.101,1.576,opal);
      for(let i=0;i<4;i++)f.box(x,.169,1.245+i*.529,.188,.101,.063,bronze);
      f.box(x,.13,.171,.071,.179,.707,ash);
    }
    const pad=clock?.804:.184;
    if(clock){
      f.box(0,.172,1.374,1.383,.113,1.382,bronze);
      f.box(0,.227,1.426,1.295,.074,1.292,edging);
      f.face(clockFace,0,.269,1.448,1.245,1.246);
    }
    // Gold-leaf fan relief, with the smaller steps angled toward the dial.
    const n=13;
    for(const m of both){
      const start=f.xyz(m*pad,.174,2.08);
      for(let i=0;i<=n;i++){
        const a=pi*(i/n-.5),x=m*(pad+Math.cos(a)*(w/2-.27-pad));
        const v=f.xyz(x,.184,2.08+Math.sin(a)*.682);
        k.beam(start,v,i%3?.018:.033,i%3?edging:gold);
      }
      for(let b=0;b<2;b++){
        let prev;
        for(let i=0;i<=24;i++){
          const a=pi*(i/24-.5),x=m*(pad+Math.cos(a)*(w/2-.27-pad)*(.73+b*.27));
          const v=f.xyz(x,.202,2.08+Math.sin(a)*.682*(.73+b*.27));
          if(prev)k.beam(prev,v,.024,gold);
          prev=v;
        }
      }
    }
    if(!clock)f.box(0,.224,1.385,.327,.073,1.393,k.ceramic);
  };
  k.detail('회랑 끝 · 황동 부채꼴 시계',[176.892,-76.245,183.783,-64.219],()=>{
    relief(k.frame(180.4,-75.957,W),6.4,1,true);
    relief(k.frame(180.4,-64.543,E),6.4,2);
  },true);
  k.detail('카츠8 측벽 · 목재 띠와 벽등',[168.526,-43.886,176.016,-43.086],()=>{
    const t=-47+34*8/79+.12-.071;
    relief(k.frame(172.289,t,W),7.393,0,true);
  },true);
  k.detail('카츠8 맞은편 · 식재실 바깥 벽등',[178.348,-56.981,184.188,-56.363],()=>{
    relief(k.frame(181.2,-56.652,W),5.6,1);
  },true);
}

