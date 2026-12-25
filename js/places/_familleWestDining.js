// West wing restaurants use the operator's existing four footprint cells.
// x runs along each sales counter, d into the room. Place the sill, front,
// food, guests and merchant near the same physical counter.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {bayFrame,gold,bronze,brushed,opal,blackened,walnut,contact,leafSpray,cafeCup} from './_familleCraft.js';
import {fixtureLight,brothPot} from './_familleRearTables.js';
import {vessel} from './_familleShowcase.js';

const both=[-1,1],pi=Math.PI;
const milk=0xede3d0,bone=0xfff2d9,brick='ccFamBuffBrick';
const charcoal={color:0x292925,gloss:.214},steel={color:0x656262,gloss:.398};
const soft={tex:'emit',color:0xffedd3},ivory={tex:'emit',color:0xffebbf};
const blue={color:0x4a6362,gloss:.291},grey=0xbeb6a5;
const ginger={tex:'wood',color:0xb38459,scale:[1.12,1.12]};
const blackOak={tex:'wood',color:0x48352d,scale:[1.13,1.743]};
const deep={tex:'wood',color:0x342c2b,scale:[1.38,1.28]};
const paper=0xede2cc,bamboo={tex:'wood',color:0xd2b483,scale:[.843,1.45]};
const kitchen=0x182526,warmGreen={color:0x38513d,gloss:.35};
const potProfile=[[.533,0],[.818,.133],[.976,.411],[1,.929],[.964,1],[.912,.914],[.837,.419]];
const jarProfile=[[.487,0],[.886,.156],[1,.515],[.746,.887],[.435,.927],[.422,1]];

function inkPainting(k){
  // Warm paper, outlined ridge layers, conifers, and cranes in flight.
  // The drawing is made here; none of the reference photographs are used
  // as textures. Folds and battens are rendered by the display case.
  return k.K.texture('famKatsuScreen',1024,348,(g,w,h)=>{
    const rnd=k.K.rand(19421);
    const haze=g.createLinearGradient(0,0,0,h);
    haze.addColorStop(0,'#c5ad85');haze.addColorStop(.51,'#efdfbd');haze.addColorStop(1,'#c6a977');
    g.fillStyle=haze;g.fillRect(0,0,w,h);
    function circle(x,y,r,col,q=1){
      g.beginPath();g.ellipse(x,y,r,r*q,0,0,pi*2);g.fillStyle=col;g.fill();
    }
    function line(x,y,u,v,d,col){
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=d;g.strokeStyle=col;g.stroke();
    }
    circle(687,91,53,'#c86950');
    for(let i=0;i<4;i++){
      let detail=0;
      const col=['#c8976c','#ab8d72','#877968','#605742'][i];
      g.beginPath();g.moveTo(0,h);
      for(let u=-2;u<w+3;u+=2){
        const y=148+54*i+41*Math.sin(u*.011+i*.84)+21*Math.cos(u*.035-i*.17);
        detail=.847*detail+(rnd()-.51)*13;
        g.lineTo(u,y+detail);
      }
      g.lineTo(w,h);g.closePath();g.fillStyle=col;g.fill();
      for(let j=0;j<44;j++)circle(w*rnd(),172+49*i+rnd()*23,rnd()*54,'#eedcbc33',.115);
    }
    // Two windswept branches lean into the frame from different edges.
    function pine(x,y,a,l,r){
      const tx=x+l*Math.cos(a),ty=y+l*Math.sin(a);
      line(x,y,tx,ty,r*1.98,'#3e3629');
      line(x+.43*r,y,tx+.38*r,ty,r*.37,'#82735a');
      if(r<2.6){
        for(let j=0;j<18;j++){
          const q=tx+rnd()*33-16;
          circle(q,ty-.81*j+4*rnd(),3.61+5*rnd(),j%2?'#414538':'#4b4b39',.693);
        }
        return;
      }
      pine(tx,ty,a+.498-.652*rnd(),l*.758,r*.635);
      pine(tx,ty,a-.768+.356*rnd(),l*.651,r*.581);
      if(r>5.6)pine(tx,ty,a+1.1,l*.733,r*.472);
    }
    pine(-19,336,-.838,100,12.8);pine(1052,339,-2.514,122,12.2);
    for(let j=0;j<7;j++){
      const x=319+j*47.8,y=124-76*Math.sin(j*.562)+rnd()*26;
      const q=j%3?.74:1,d=j%2?1:-1;
      circle(x,y,10*q,'#f6eac9',.41);
      line(x+6*q,y-1,x+26*q,y-3,1.6,'#30312e');
      line(x-4*q,y,x-16*q,y+3,1.3,'#292921');
      circle(x+17*q,y-3.84,1.49,'#a33028');
      for(const m of both){
        const a=x+7*d*m,b=y-q*(m===1?16:8);
        line(x,y,a,b,q*6.4,'#f6efde');
        line(a,b,a+8*q*d*m,b-7,q*4.5,'#f6efde');
        for(let i=0;i<4;i++)line(a+6*q*d*m-i,b-6,a+(12+i)*q*d*m,b-10+i,1.47,'#282a29');
      }
    }
    for(let j=0;j<24936;j++){
      g.fillStyle=j%2?'rgba(255,236,182,.17)':'rgba(52,32,17,.113)';
      g.fillRect(w*rnd(),h*rnd(),.81+1.35*rnd(),.93+1.48*rnd());
    }
    for(let j=1;j<8;j++)line(j*w/8,0,j*w/8,h,1.5,'#4430233f');
  });
}

function restaurant(k,{s0,s1,t0,t1,name,front}){
  const mid=(t0+t1)/2,rot=R+(front==='S'?0:pi),at=front==='S'?s1:s0;
  const f=k.frame(at,mid,rot),d=s1-s0,w=t1-t0;
  const frame=(x,z,a=0)=>{const p=f.at(x,-z);return bayFrame(k.K,p.x,p.z,k.Y,p.rotY+a);};
  const detail=(label,x,z,u,v,draw,visualOnly=false)=>{
    const poly=[f.at(x,-z),f.at(u,-z),f.at(u,-v),f.at(x,-v)].map(q=>[q.x,q.z]);
    k.K.detail({name:name+' · '+label,floor:'2F',poly,y0:k.Y,y1:8.6,visualOnly},draw);
  };
  const client=(x,z,a,c,outfit='knit',sit=false)=>{
    const p=f.at(x,-z);
    k.K.person(p.x,k.Y+.023,p.z,{rotY:p.rotY+a,sit,shirt:c,pants:0x393939,outfit});
  };
  const counter=(x,z,c,r)=>{
    const p=f.at(x,-z);
    k.K.interact({x:p.x,y:k.Y,z:p.z,r,shop:name,floor:'2F',label:name+' 직원에게 메뉴 문의'});
    detail('직원',x-.553,z-.482,x+.52,z+.482,()=>client(x,z,0,c,'shirt'),true);
  };
  k.K.zone({name,place:'famille',floor:'2F',sub:'파미에스테이션',
    poly:[P(s0,t0),P(s0,t1),P(s1,t1),P(s1,t0)],y0:4.962,y1:8.498,priority:17});
  return {...k,d,w,f,frame,client,detail,counter};
}

function room(k,back,sides,ceiling,floor){
  const {f,w,d}=k;
  f.box(0,-d,0,w,.128,3.578,back,true);
  for(const m of both)f.box(w*.5*m,-d*.5,0,.142,d,3.578,sides,true);
  f.box(0,-d*.5,.002,w-.14,d-.074,.019,floor);
  f.box(0,-d*.5,3.487,w-.149,d-.061,.095,ceiling);
  for(const m of both){
    f.box(m*(w*.5-.086),-d*.5,.031,.095,d-.098,.164,blackened);
    f.box(m*(w*.5-.121),-d*.5,3.247,.158,d-.085,.251,blackened);
    f.box(m*(w*.5-.197),-d*.5,3.219,.091,d-.189,.044,opal);
  }
}

function tablet(f,x,z,y,col=0x9a6048){
  f.box(x,z,y,.208,.101,.022,steel);
  f.box(x,z,y+.017,.051,.042,.109,bronze);
  f.box(x,z,y+.078,.269,.032,.173,blackened);
  f.box(x,z+.017,y+.092,.244,.011,.141,col);
  f.box(x-.057,z+.024,y+.103,.114,.009,.109,paper);
  for(let j=0;j<4;j++)f.box(x+.063,z+.024,y+.114+j*.025,.088,.009,.011,paper);
}

function cup(f,x,z,y){
  f.disk(x,z,y,.038,.089,steel,9);
  f.disk(x,z,y+.089,.037,.011,grey,9);
  f.disk(x,z,y+.1,.032,.004,charcoal,9);
}

function counter(k,x,z,w,mat,deskMat,sign){
  const f=k.frame(x,z);
  contact(k.K,f,0,0,w*1.403,1.093,.028);
  f.box(0,0,.032,w,.611,.932,mat,true);
  f.box(0,0,.058,w+.013,.632,.126,bronze);
  f.box(0,0,.921,w+.069,.701,.087,deskMat);
  f.box(0,.324,.854,w-.021,.039,.057,ivory);
  f.box(0,.317,.295,w-.06,.059,.49,blackened);
  f.sign(sign,0,.353,.572,w-.301,.181,'#f9e7bd');
  tablet(f,0,.093,1.007);
  for(let i=0;i<3;i++){
    const cx=.286+i*.087;
    f.box(cx,-.121,1.012,.041,.205,.254,[paper,blue,bronze][i]);
    f.box(cx,.001,1.025,.029,.014,.071,paper);
  }
  f.box(-.46,-.116,1.009,.323,.161,.037,bronze);
  for(let j=0;j<2;j++)cup(f,-.53+j*.127,-.11,1.047);
}

function flower(k,f,x,z,y,r,c){
  vessel(k.K,f,x,z,y,r,r*2.17,jarProfile,c,12);
  leafSpray(k.K,f,k.beam,x,z,y+r*2.084,r*3.771);
}

function galleryChair(k,f,x,z,angle,paint,shirt){
  const p=f.at(x,z),rot=p.rotY+angle;
  const q=bayFrame(k.K,p.x,p.z,k.Y+.015,rot);
  contact(k.K,q,0,0,.664,.758,.017);
  for(const m of both){
    q.box(.18*m,.169,.01,.04,.041,.412,blackOak);
    q.box(.18*m,-.172,.01,.042,.043,.78,blackOak);
    q.box(0,.171*m,.343,.387,.036,.055,blackOak);
  }
  q.box(0,0,.398,.466,.449,.077,paint,true);
  q.box(0,-.184,.619,.438,.081,.169,paint);
  q.box(0,-.183,.785,.469,.078,.059,walnut);
  if(shirt)k.K.person(p.x,k.Y+.013,p.z,{rotY:rot,sit:true,shirt,pants:0x333635,outfit:'knit'});
}

function bench(k,f,width,col,occupied){
  contact(k.K,f,0,0,width+.472,1.134,.03);
  f.box(0,0,.041,width,.612,.331,blackOak,true);
  f.box(0,-.261,.291,width,.102,.709,walnut);
  f.box(0,-.204,.992,width,.144,.05,gold);
  const n=Math.max(2,Math.round(width/.669));
  const dx=width/n;
  for(let i=0;i<n;i++){
    const x=(i+.5)*dx-width*.5;
    f.box(x,.027,.373,dx-.013,.535,.109,col);
    f.box(x,-.212,.455,dx-.014,.105,.534,col);
    f.box(x,-.213,.888,dx-.012,.119,.081,col);
    if(occupied&(1<<i)){
      const p=f.at(x,.024);
      k.K.person(p.x,k.Y+.023,p.z,{sit:true,rotY:p.rotY,shirt:[0x5c665f,0x665648,0xb48b58,0x984e48,0x61454e][i%5],
        pants:0x383838,outfit:i%2?'cardigan':'shirt'});
    }
  }
}

function banchan(f,x,z,h,r,c,col=milk){
  f.disk(x,z,h,r*.897,.024,col,9);
  f.disk(x,z,h+.023,r,.014,col,9);
  f.disk(x,z,h+.037,r*.782,.006,c,9);
}

function serving(k,f,flavour){
  const tray=flavour==='maeu'?charcoal:flavour==='katsu'?blackOak:walnut;
  const y=.817;
  f.box(0,0,.795,.538,.401,.022,tray);
  for(const m of both){
    f.box(0,.192*m,.811,.535,.012,.011,bronze);
    f.box(.266*m,0,.811,.013,.393,.011,bronze);
    f.box(.223+.017*m,-.014,.821,.008,.284,.008,paper);
  }
  for(let i=0;i<3;i++)banchan(f,-.19+i*.131,-.121,y,.054,[0xaf4e22,0x536136,0xd39e4e][i],milk);
  if(flavour==='katsu'){
    banchan(f,-.068,.051,y,.123,0x454039,steel);
    for(let j=-2;j<=2;j++){
      const x=-.064+j*.032;
      f.box(x,.053,.866,.03,.107,.038,0xc57b24);
      f.box(x,.052,.902,.017,.079,.009,0xffddad);
    }
    for(let j=0;j<4;j++)f.box(-.157,.044+j*.013,.866,.023,.019,.024,j%2?0xacb672:0xd6d994);
    banchan(f,.128,.055,y,.064,0xf6f2e2,blackened);
  }else if(flavour==='soy'){
    vessel(k.K,f,-.045,.054,y,.115,.087,potProfile,0x4b5552,12);
    f.disk(-.045,.054,.898,.098,.016,bone,12);
    for(let i=0;i<5;i++){
      const a=i*pi*.4,p=f.at(-.045+.059*Math.cos(a),.054+.057*Math.sin(a));
      const q=bayFrame(k.K,p.x,p.z,k.Y,p.rotY-a);
      q.box(0,0,.914,.074,.033,.013,0xc38649);
      q.box(.033,-.008,.917,.026,.039,.015,0x99572e);
    }
    banchan(f,.119,.031,y,.065,0x3a4e33);
  }else{
    banchan(f,.024,.038,y,.113,0x7b422a);
    for(let j=0;j<6;j++)f.box(-.042+j*.022,.052,.863,.017,.102,.035,j%2?0x724636:0xa25526);
    banchan(f,-.185,.042,y,.066,0xf8efd8);
  }
}

function galbi(k,f,idx){
  // Table burner, raised pan grips, rice covered with gim, steamed egg.
  f.box(0,0,.796,.445,.353,.083,blackened);
  f.box(.204,0,.871,.055,.347,.037,brushed);
  brothPot(k,f,-.027,0,.882,4,.862);
  for(let j=-2;j<=2;j++){
    f.box(-.027+j*.033,0,1.036,.042,.051,.018,0x813725);
    f.box(-.017+j*.035,.064,1.036,.013,.055,.021,0xeadac4);
  }
  f.disk(-.02,-.051,1.055,.032,.009,0x537347,9);
  for(const m of both){
    const x=m*.343;
    const fct=idx===0?milk:0xa3c0ab;
    banchan(f,x,-.016,.792,.098,m>0?0xedc25c:0xe4d3b1,m>0?blackened:fct);
    for(let j=0;j<13;j++)f.box(x+.051*Math.cos(j*2.4),-.014+.038*Math.sin(j*2.4),.837,.011,.014,.008,m>0?0x54883f:0x293c33);
    banchan(f,x,.194,.797,.063,m>0?0xae4726:0x689960);
    cup(f,x,-.235,.796);
    for(const a of [.104,.124])f.box(x+m*a,0,.796,.009,.218,.01,brushed);
  }
}

function table(k,f,flavour,guests,closeToBench=false,wide=false){
  const cutlet=flavour==='katsu',spicy=flavour==='maeu',w=wide?1.286:1.026;
  const seat=k.material(cutlet?0x423d3a:spicy?0xbb9771:0x4e6354);
  contact(k.K,f,0,0,1.548,1.377,.029);
  f.box(0,0,.026,.58,.506,.067,blackened);
  f.box(0,0,.088,.145,.146,.631,steel);
  f.box(0,0,.69,w*.821,.641,.053,blackOak);
  f.box(0,0,.733,w,.854,.064,cutlet?deep:walnut,true);
  if(spicy)galbi(k,f,guests%2);
  for(const q of both){
    if(q<0&&closeToBench)continue;
    for(const a of (wide?[-.318,.319]:[0])){
      const shirt=(guests&(q>0?(a>0?8:1):(a>0?4:2)))?(cutlet?0x51636c:spicy?0x9d7550:0x5b7c76):0;
      galleryChair(k,f,a,.791*q,q>0?pi:0,seat,shirt);
    }
  }
  if(!spicy){
    const p=f.at(-.119,.094);
    serving(k,bayFrame(k.K,p.x,p.z,k.Y,p.rotY),flavour);
    cup(f,.238,.21,.798);
    const pos=wide?.486:.352;
    f.box(pos,-.041,.796,.164,.289,.021,blackened);
    for(let i=0;i<2;i++){
      f.disk(pos,-.101+i*.109,.815,.043,.102,i?milk:0x67392b,9);
      f.disk(pos,-.101+i*.109,.91,.041,.018,steel,9);
    }
    if(!cutlet)tablet(f,-.122,-.292,.799,0x527169);
    if(cutlet)f.box(-.289,-.244,.796,.139,.069,.165,0x85725d);
  }
}

function riceSign(k,f,w,d,label,sub){
  f.box(0,0,.036,w*.892,.492,.076,steel,true);
  for(const m of both)f.box(m*.276,-.02,.11,.058,.172,1.156,steel);
  f.box(0,0,.807,w,.114,1.013,blackened);
  f.box(0,.063,.848,w-.082,.025,.938,milk);
  f.box(0,.079,1.551,w-.122,.012,.198,d);
  f.sign(label,0,.097,1.651,w-.197,.126,'#fff4e1');
  for(let i=0;i<2;i++){
    const x=w*(i-.5)*.415;
    f.box(x,.085,1.074,w*.362,.027,.405,d);
    f.box(x,.112,1.095,w*.318,.029,.357,i?0xa29062:0x884629);
    for(let j=0;j<3;j++)f.box(x,.132,1.162+j*.084,w*.17,.021,.042,i?0xe9b768:0xd9c0a1);
    f.sign(sub[i],x,.098,.976,w*.379,.097,'#36362e');
  }
}

function katsuBack(k,screen){
  const {w,d}=k;
  for(const m of both){
    const x=6.476*m,f=k.frame(x,d-.134);
    f.box(0,0,.037,8.983,.132,1.133,charcoal);
    f.box(0,.109,.982,8.944,.061,.113,brushed);
    f.box(0,.069,1.114,8.87,.163,2.055,blackOak);
    f.box(0,.159,1.173,8.703,.117,1.948,gold);
    f.face(screen,0,.227,1.208,8.594,1.861);
    for(let j=-4;j<=4;j++)f.box(j*1.074,.235,1.196,.026,.047,1.921,charcoal);
    f.box(0,.199,3.107,8.976,.291,.137,deep);
    f.box(0,.317,3.104,8.76,.113,.061,soft);
    f.box(0,.222,1.159,8.897,.197,.067,bronze);
    bench(k,k.frame(x,d-.537),8.618,k.material(0x393836),m>0?73:462);
    for(let j=-2;j<=2;j++){
      const u=x+j*1.672;
      table(k,k.frame(u,d-1.33),'katsu',j===-1||j===2?1:0,true);
      fixtureLight(k,k.frame(u,d-1.383),0,0,2.544,.203,blackened,0,3.393);
    }
  }
  const b=k.frame(0,d-.189);
  b.box(0,0,.042,3.875,.187,3.311,blackened);
  b.box(0,.122,1.158,3.186,.223,1.375,deep);
  b.box(0,.231,1.311,3.028,.05,1.078,steel);
  b.box(0,.292,2.249,3.048,.272,.093,opal);
  for(let j=0;j<3;j++)b.box(0,.293,1.316+j*.341,2.933,.177,.061,bamboo);
  for(let j=0;j<2;j++)for(let i=-6;i<=6;i++){
    const x=i*.191;
    b.disk(x,.346,1.38+j*.336,.057,.153,i%2?0x755842:0xebdbb9,8);
    b.disk(x,.346,1.495+j*.336,.061,.023,blackened,8);
  }
  b.box(0,.554,0,3.537,.657,.964,deep,true);
  b.box(0,.561,.944,3.592,.669,.086,k.limestone);
  b.sign('KATSU  8',0,.113,2.757,2.284,.306);
  k.client(.71,d-1.43,pi,0xe1d7c4,'shirt');
}

function katsuTakeout(k){
  const f=k.frame(-2.773,3.326),span=3.216;
  f.box(0,-.031,.021,span,.198,3.412,deep,true);
  for(let i=-12;i<=12;i++)f.box(i*.123,.069,.047,.033,.044,3.329,0x34312c);
  f.box(0,.107,1.824,3.053,.099,.964,0x1c2427);
  f.sign('KATSU  8',0,.172,2.517,2.317,.349,'#fff0d4');
  f.sign('Take out    ·    Delivery',0,.175,2.086,2.071,.165,'#d8c5a7');
  for(const m of both){
    f.box(1.401*m,.547,.013,.393,1.166,2.061,blackened,true);
    f.box(1.401*m,1.146,1.117,.324,.088,.819,steel);
    for(let i=0;i<4;i++)f.box(1.401*m,1.229,1.258+i*.168,.279,.074,.025,brushed);
  }
  counter(k,-2.773,1.978,2.632,deep,k.limestone,'카츠8');
  for(let j=-1;j<=1;j++)fixtureLight(k,f,j*.814,1.346,2.779,.163,bronze,0,3.38);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)
    f.disk(.819+j*.137,1.447,1.013+i*.042,.058,.052,paper,9);
  f.box(-.86,1.478,1.007,.593,.058,.403,charcoal);
  f.sign('등심카츠반상',-.86,1.517,1.252,.481,.081);
  f.sign('소바반상',-.86,1.517,1.117,.432,.077);
}

function katsu(k){
  const {d,w,f}=k;
  const screen=inkPainting(k);
  room(k,charcoal,brick,blackened,{tex:'tile',color:0x554c45});
  k.counter(-2.816,2.639,0xe6e1d4,1.964);
  f.box(0,-.065,2.788,w,.249,.785,blackened);
  f.box(0,.03,2.786,w,.187,.127,bronze);
  f.box(0,.047,2.753,w-.221,.096,.052,soft);
  f.sign('KATSU  8',0,.091,3.166,3.426,.373,'#fceece');
  for(const m of both){
    const clear=1.379;
    for(let i=0;i<5;i++){
      const p=(w/2-clear)/5,x=(clear+p*(i+.5))*m;
      f.box(x,0,.021,p-.026,.08,.572,deep,true);
      f.box(x,0,.556,p,.188,.112,bamboo);
      f.box(x,-.012,.646,p,.093,1.843,k.glass,true);
      f.box(x,0,2.481,p,.148,.076,bronze);
      f.box(x+p*.5*m,0,.014,.053,.112,2.79,steel);
    }
    f.box(clear*m,0,0,.186,.196,2.783,blackened,true);
    f.box(clear*m,.101,.067,.097,.058,2.694,gold);
  }
  k.detail('한지 소나무와 학 · 검정 소파',-w*.5,d-2.788,w*.5,d,()=>katsuBack(k,screen));
  k.detail('포장 창구와 접수 단말기',-4.827,1.024,-1.24,3.56,()=>katsuTakeout(k));
  k.detail('반상 · 창가 테이블',-w*.5,0,w*.5,4.418,()=>{
    for(const x of [-9.52,-7.724,-5.941,3.496,5.393,7.29,9.192]){
      const f=k.frame(x,2.251);
      table(k,f,'katsu',x>4?1:6,false,true);
      fixtureLight(k,f,0,0,2.372,.255,blackened,0,3.395);
    }
    riceSign(k,k.frame(1.928,.655),.884,blackened,'카츠8',['등심카츠','소바반상']);
    for(const m of both){
      const a=k.frame(m*10.739,3.346);
      a.disk(0,0,.021,.32,.626,blackened,13,true);
      flower(k,a,0,0,.648,.261,0x84563d);
    }
  });
  k.detail('원목 격자 · 매입등',-w*.5,0,w*.5,d,()=>{
    for(let j=0;j<11;j++){
      const z=-.271-(d-.544)*j/10;
      f.box(0,z,3.372,w-.239,.124,.144,deep);
      if(j%3===1)f.box(0,z,3.354,w-.28,.055,.035,soft);
    }
    for(let j=-7;j<=7;j++)f.box(j*1.539,-d*.5,3.381,.061,d-.195,.139,bronze);
  },true);
}

function greenNeon(K,f){
  K.texture('famMuwolLetter',768,192,(g,w,h)=>{
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.font='italic bold 88px Georgia, serif';
    for(const [weight,colour,glow] of [[10,'#328366',37],[7,'#2cec97',18],[3,'#b7ffdb',8]]){
      g.lineWidth=weight;g.strokeStyle=colour;
      g.shadowColor='#24e98d';g.shadowBlur=glow;
      g.strokeText('Muwol Table',w/2,h*.48,w*.872);
    }
    g.shadowBlur=0;g.fillStyle='#ebfff3';g.fillText('Muwol Table',w/2,h*.48,w*.872);
  });
  K.material('famMuwolNeon',new K.THREE.MeshBasicMaterial({
    map:K.T.surface('famMuwolLetter').tex,transparent:true,depthWrite:false
  }));
  f.face('famMuwolNeon',0,.113,2.437,3.018,.747);
}

function banja(k,sign){
  const {d}=k;
  const g=k.frame(0,d-.151);
  // A compact sideboard and stacked stoneware. It stands free of both
  // end booths and the central customer aisle.
  g.box(0,.184,.026,1.34,.513,.893,blackOak,true);
  g.box(0,.203,.917,1.407,.578,.086,k.limestone);
  g.box(0,.048,1.102,1.295,.221,1.886,k.reeds);
  for(const m of both)g.box(.621*m,.138,1.17,.068,.162,1.776,bronze);
  for(let i=0;i<3;i++){
    const h=1.138+.406*i;
    g.box(0,.217,h,1.297,.256,.058,walnut);
    for(let j=-2;j<=2;j++){
      const x=j*.214;
      if(i!==2)for(let n=0;n<3;n++){
        const y=h+.058+n*.042;
        g.disk(x,.232,y,.064,.039,i?milk:grey,10);
        g.disk(x,.232,y+.031,.079,.012,i?bone:steel,10);
      }else vessel(k.K,g,x,.242,h+.061,.08,.187,jarProfile,j%2?0x3d4e3c:0xe8d5bb,10);
    }
  }
  g.box(0,.203,2.343,1.264,.098,.413,blackened);
  g.sign(sign,0,.294,2.568,1.027,.201);
  g.box(0,.269,2.838,1.46,.341,.039,opal);
}

function frames(k,f,count,span,tint){
  for(let j=0;j<count;j++){
    const x=span*((j+.5)/count-.5),w=.886*span/count;
    f.box(x,0,1.341,w,.13,1.382,blackened);
    f.box(x,.068,1.403,w-.101,.059,1.249,bamboo);
    f.box(x,.111,1.487,w-.227,.051,1.113,j%3?tint:0xf1e0ba);
    f.box(x,.163,2.497,.196,.042,.089,steel);
    for(let i=0;i<9;i++){
      const y=1.63+Math.sin(j+i*.373)*.086,len=.242+.527*Math.cos(j*.711+i*.302)**2;
      f.box(x+(i-4)*(w-.345)/9,.162,y,.041,.018,len,j%3?paper:warmGreen);
    }
    f.box(x,.052,2.746,w-.023,.224,.056,bronze);
    f.box(x,.149,2.728,w-.122,.119,.032,ivory);
  }
}

function muwol(k){
  const {f,w,d}=k;
  room(k,brick,blackOak,blackened,{tex:'wood',color:0xa07650,scale:[1.812,1.239]});
  k.counter(2.284,2.143,0x303434,1.892);
  for(const m of both){
    f.box(m*3.713,0,0,.323,.542,3.586,brick,true);
    f.box(m*3.716,0,.014,.366,.553,.278,steel);
    f.box(m*3.711,0,2.949,.388,.562,.096,bronze);
    f.box(m*3.423,0,.023,.117,.171,3.44,blackened,true);
    f.box(m*2.296,-.021,.027,2.239,.095,.673,blackOak,true);
    f.box(m*2.293,.018,.083,2.194,.063,.562,k.reeds);
    f.box(m*2.297,.033,.713,2.277,.187,.062,blackened);
    for(let j=0;j<6;j++)f.box(m*(1.226+j*.421),0,.671,.044,.046,.364,steel);
    f.box(m*2.304,0,1.018,2.312,.099,.049,bronze);
  }
  f.box(0,0,3.122,w-.447,.196,.477,charcoal);
  f.box(0,-.031,2.471,3.152,.158,.721,kitchen);
  f.box(0,.017,2.413,3.267,.209,.089,bronze);
  greenNeon(k.K,f);
  for(const m of both){
    f.box(2.547*m,.068,3.118,1.832,.112,.086,steel);
    for(let j=0;j<4;j++)f.box(m*(1.79+j*.47),.075,2.733,.024,.033,.38,blackened);
    for(let j=0;j<4;j++)f.disk(m*(1.79+j*.47),.075,2.684,.067,.112,ivory,8);
  }
  k.detail('간장새우덮밥 · 반상',-3.861,1.151,3.865,d,()=>{
    banja(k,'무월식탁');
    for(const m of both){
      const rear=k.frame(m*2.273,d-.494);
      bench(k,rear,2.829,k.material(0x496448),m>0?9:4);
      frames(k,k.frame(m*2.265,d-.158),3,2.742,warmGreen);
      for(let i=0;i<2;i++){
        const x=m*(1.595+i*1.422);
        const f=k.frame(x,d-1.278);
        table(k,f,i?'soy':'ribs',i?1:0,true);
        fixtureLight(k,f,0,.011,2.351,.119,ivory,2,3.324);
      }
    }
    for(const x of [-2.817,-1.484]){
      const g=k.frame(x,1.848);
      table(k,g,'soy',x< -2?1:2);
      fixtureLight(k,g,0,.033,2.336,.131,ivory,2,3.294);
    }
  });
  k.detail('철제 메뉴대와 계산대',-3.862,-.261,3.865,2.609,()=>{
    counter(k,2.284,1.55,1.956,blackOak,walnut,'무월식탁');
    riceSign(k,k.frame(1.735,-.073),.824,warmGreen,'무월식탁',['간장새우','LA 갈비']);
    riceSign(k,k.frame(-1.837,-.059),.799,warmGreen,'한식 반상',['덮밥','한상']);
    flower(k,f,-2.845,-.034,.792,.183,0x8d6350);
    flower(k,f,3.08,-.043,.785,.17,0x577257);
    for(const m of both){
      const a=k.frame(m*3.628,2.613,-m*pi/2);
      a.box(0,0,.031,4.295,.161,.929,k.reeds);
      a.box(0,.097,.938,4.302,.121,.061,walnut);
      frames(k,a,4,3.511,0xb56741);
    }
  });
  k.detail('노출 천장과 황동 소켓',-w/2,0,w/2,d,()=>{
    for(let j=0;j<5;j++)f.box((j-2)*1.477,-d/2,3.271,.092,d-.078,.239,blackened);
    for(let j=0;j<4;j++)f.box(0,-.494-j*1.41,3.239,w-.194,.113,.114,blackened);
    for(const m of both)for(let j=0;j<3;j++)fixtureLight(k,f,m*.614,-.921-j*1.263,2.755+.088*(j%2),.089,ivory,2,3.318);
  },true);
}

function flowerRoundel(k,f,x,z,y,r){
  // A warm floral relief. Shape, spacing and colors are an interpretation,
  // retained from the earlier west-room study.
  const {K}=k;
  for(let i=0;i<14;i++){
    const a=i*pi/7;
    const p=f.at(x+r*.718*Math.cos(a),z);
    K.dome({x:p.x,z:p.z,y:k.Y+y+r*.718*Math.sin(a),rx:r*.191,rz:r*.191,
      ry:r*.228,mat:i%2?0xd5a13a:0xe2bb51,seg:9,rings:4,hemi:false});
  }
  const p=f.at(x,z+.015);
  K.dome({x:p.x,z:p.z,y:k.Y+y,rx:r*.477,rz:r*.477,ry:r*.477,
    mat:0x664432,seg:12,rings:5,hemi:false});
}

function maewoo(k){
  const {f,w,d}=k;
  room(k,brick,bamboo,0x6a5747,{tex:'tile',color:0xcfba91});
  k.counter(2.318,2.573,0x454639,1.808);
  for(const m of both){
    f.box(m*(w*.5-.173),0,.014,.328,.451,3.541,brick,true);
    f.box(m*1.503,0,.013,.154,.242,2.842,blackOak,true);
    f.box(m*1.503,.125,.054,.064,.107,2.718,bronze);
    f.box(m*3.445,.022,.04,3.823,.123,.884,walnut,true);
    f.box(m*3.451,.118,.139,3.678,.091,.711,k.reeds);
    f.box(m*3.449,.086,.926,3.883,.251,.078,bamboo);
    for(let j=0;j<13;j++){
      const x=m*(1.714+j*.275);
      f.box(x,.142,.161,.061,.118,.694,bamboo);
    }
    f.box(m*3.46,0,2.82,3.918,.166,.569,ginger);
  }
  f.box(0,0,3.273,w-.344,.282,.309,blackOak);
  f.box(0,.015,2.749,3.082,.243,.655,blackOak);
  f.box(0,.135,2.768,2.917,.091,.58,0x77392e);
  f.sign('매 우 매 오',0,.198,3.092,2.012,.363,'#ffeab7');
  for(const m of both){
    f.box(3.436*m,.043,2.719,3.886,.226,.112,walnut);
    f.box(3.442*m,.085,2.671,3.848,.139,.057,soft);
  }
  k.detail('소갈비찜과 곁들임 · 화구',-w/2,3.337,w/2,d,()=>{
    banja(k,'매우매오');
    for(const m of both){
      bench(k,k.frame(3.179*m,d-.579),4.12,k.material(0xb67e51),m>0?0b100010:0b110010);
      const q=k.frame(m*3.113,d-.152);
      q.box(0,0,1.419,3.673,.143,1.723,bamboo);
      q.box(0,.089,1.488,3.509,.091,1.558,0xe9c99b);
      flowerRoundel(k,q,0,.196,2.306,.692);
      for(const n of both)q.box(n*1.289,.124,1.715,.088,.092,.965,opal);
      for(const x of [2.201,4.187]){
        const g=k.frame(x*m,d-1.361);
        table(k,g,'maeu',x<3?9:0,true,true);
        fixtureLight(k,g,0,0,2.364,.223,0x7e4633,3,3.349);
      }
    }
  });
  k.detail('나무 칸막이와 계산대',-w/2,-.171,w/2,5.094,()=>{
    for(const x of [-4.224,-2.206,4.237]){
      const g=k.frame(x,2.484);
      table(k,g,'maeu',x>0?4:1,false,true);
      fixtureLight(k,g,0,.025,2.397,.223,0x8e4937,3,3.333);
    }
    counter(k,2.311,1.975,1.601,ginger,k.limestone,'매우매오');
    riceSign(k,k.frame(-2.204,-.085),.942,0x863d2d,'갈비찜',['크림소갈비찜','치즈볶음밥']);
    for(const m of both){
      const g=k.frame(m*3.447,4.399);
      g.box(0,0,.041,3.821,.241,.875,ginger,true);
      g.box(0,0,.882,3.881,.335,.092,bamboo);
      for(let j=0;j<4;j++)flower(k,g,-1.404+j*.931,.026,.97,.111,j%2?0x83573c:milk);
      for(const n of both){
        const x=n*1.862;
        g.box(x,0,.921,.126,.211,2.418,blackOak);
        g.box(x,.115,1.389,.084,.048,1.104,opal);
      }
      const q=k.frame(m*(w*.5-.169),3.787,-m*pi/2);
      frames(k,q,5,5.928,0xb15c34);
    }
  });
  k.detail('태운 나무 천장 · 갓등',-w/2,0,w/2,d,()=>{
    for(let i=0;i<15;i++)f.box(0,-.269-i*.527,3.299,w-.155,.161,.203,ginger);
    for(const m of both){
      f.box(m*1.26,-d*.5,3.225,.172,d-.194,.167,blackOak);
      f.box(m*1.25,-d*.5,3.198,.068,d-.236,.055,ivory);
    }
    for(let j=0;j<3;j++)fixtureLight(k,f,0,-1.526-j*2.265,2.624,.172,0xab6f43,0,3.294);
  },true);
}

export function westRestaurant(kit,cell){
  const k=restaurant(kit,cell);
  if(cell.id===2)katsu(k);
  else if(cell.id===3)maewoo(k);
  else if(cell.id===6)muwol(k);
}

// Keep the FP212 close-range Blender models and their authored contact
// silhouettes. The opening at d 3.87..5.53 on the left remains clear.
export function coffeeService(k,s1,t0,t1,visibleFrom){
  const t=(t0+t1)/2,front=s1-1.34,f=k.frame(front,t);
  const [x,z]=P(front-5.932,t-.573);
  k.K.interact({x,y:5,z,r:2.46,shop:'하프커피',floor:'2F',label:'하프커피 직원에게 메뉴 문의'});
  // The close-range room deliberately vanishes when the camera crosses
  // its back. Form the corridor side of the same two contact walls here.
  // Keep the Blender model's d=3.87..5.53 side entrance unobstructed.
  f.box(0,-7.282,.014,11.982,.046,3.689,brick);
  for(const [lo,hi]of [[.112,3.87],[5.53,7.281]]){
    const d=-(lo+hi)/2,w=hi-lo;
    f.box(-5.994,d,.023,.042,w,3.681,brick);
    f.box(-6.028,d,.023,.05,w,.153,steel);
    f.box(-6.034,d,2.855,.067,w,.102,deep);
  }
  f.box(-5.987,-4.7,2.866,.066,1.66,.844,brick);
  f.box(-6.023,-4.7,2.761,.082,1.761,.121,deep);
  f.box(-6.032,-4.7,2.747,.075,1.663,.021,soft);
  for(const d of [3.8,5.6])f.box(-6.021,-d,.024,.071,.123,2.764,steel);
  f.box(5.918,-3.659,3.301,.072,7.181,.411,deep);
  f.box(0,-.082,3.426,11.923,.127,.286,deep);
  // The west-service side of the Blender bar closes on a solid wall.
  // Its occupants need the same sightline rule as its seats and machines.
  const poly=[P(front-7.115,t-5.992),P(front+1.725,t-5.992),
    P(front+1.725,t+5.911),P(front-7.115,t+5.911)];
  k.K.detail({name:'하프커피 · 바리스타와 좌석',poly,floor:'2F',y0:5,y1:8.61,
    visualOnly:true,visibleFrom},()=>{
    for(const [a,d,az,colour] of [[-.573,5.932,.07,0xe5dfd0],[2.178,5.846,.124,0x413e3c],[-3.453,6.035,-.232,0xe2dcd0]]){
      k.visitor(front-d,t+a,R+az,colour,false,'shirt');
    }
    for(const [a,d,az,colour]of [
      [-2.897,2.094,-1.756,0x9b7752],[3.117,2.868,1.232,0x69543e],
      [5.538,3.267,-1.523,0x915c53],[5.531,5.764,-1.401,0x52604f],
      [-.581,-1.421,2.205,0x898a6d],[2.147,-.316,.146,0x647476]
    ])k.visitor(front-d,t+a,R+az,colour,true,'cardigan');
    // Keep low shadow pools below, not across, the Blender stool tops.
    for(const [a,d]of [[-.57,-1.43],[1.2,-1.42],[3.08,-1.4],[4.53,-1.4],
      [3.52,1.78],[3.12,2.88],[3.83,6],[-3.85,2.6],[-2.9,2.09]]){
      contact(k.K,f,a,-d,.828,.832,.043);
    }
    for(const [a,d]of [[-3.42,5.27],[-.57,4.98],[2.72,4.86]])
      contact(k.K,f,a,-d,3.844,2.032,.037);
    for(const j of [-1,0,1])for(let i=0;i<3;i++){
      const a=j*3.42+i*.111-.131;
      for(let y=0;y<3;y++){
        const h=1.012+.064*y;
        f.disk(a,-6.717,h,.042,.073,milk,10);
        f.disk(a,-6.717,h+.071,.048,.012,paper,10);
      }
    }
    for(const m of both){
      const a=5.143*m;
      f.box(a,-1.459,3.255,.037,2.39,.146,bronze);
      f.box(a,-1.459,3.221,.052,2.376,.039,soft);
    }
  });
  k.detail('하프커피 · 조명 격자',[front-7.239,t-5.993,front+.036,t+5.947],()=>{
    for(let i=-5;i<=5;i++)f.box(i*1.023,-3.544,3.296,.037,6.883,.126,steel);
    for(let j=0;j<7;j++)f.box(0,-.572-j*1.009,3.291,11.643,.041,.116,steel);
    for(const m of both)for(let i=0;i<3;i++){
      const x=(1.537+i*1.027)*m;
      const z=1.138;
      f.disk(x,-z,3.275,.063,.151,steel,8);
      f.disk(x,-z,2.928,.014,.355,steel,7);
      f.disk(x,-z,2.903,.048,.086,bronze,9);
      vessel(k.K,f,x,-z,2.759,.081,.151,[[.02,0],[.858,.103],[1,.437],[.781,.709],[.369,1]],ivory,11);
    }
  },true);
}
