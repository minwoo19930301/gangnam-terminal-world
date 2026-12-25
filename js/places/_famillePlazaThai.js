// Orange-red arches and tropical bistro furniture in the high bay,
// then the much shallower coral-fronted hotpot room on the north walk.
import {bronze,gold,brushed,blackened,walnut,opal,contact,brickArch,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';
import {plateStudy,brothPot,diningTable,fixtureLight} from './_familleRearTables.js';
import {pi,sides,iron,cafeDark,chalk,cool,roundSeal,bottleRow,fittedCounter,cupboard,tuckedChair} from './_famillePlazaFittings.js';

function thaiPattern(K){
  return K.texture('famThaiRaisedWeave',512,512,(g,w,h)=>{
    g.fillStyle='#333431';g.fillRect(0,0,w,h);
    for(let v=0;v<=8;v++)for(let x=-1;x<=4;x++){
      const a=x*128+(v%2)*64,b=v*64;
      for(let j=0;j<3;j++){
        const r=58-13*j;
        g.beginPath();g.moveTo(a,b-r);
        g.bezierCurveTo(a+7,b-18,a+r,b-12,a,b+r);
        g.bezierCurveTo(a-r,b-12,a-7,b-18,a,b-r);
        g.lineWidth=1.8;g.strokeStyle=['#816841','#584c38','#a18556'][j];g.stroke();
      }
      g.fillStyle='#ab8955';g.beginPath();g.arc(a,b,4,0,2*pi);g.fill();
    }
    let seed=713;
    const ran=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<10000;i++){
      g.fillStyle='rgba(17,14,12,.21)';g.fillRect(w*ran(),h*ran(),1,6*ran());
    }
  },[1.89,1.89]);
}

function ficus(k,x,z,scale=1){
  const {K,f,rod}=k;
  const pot={color:0x524d44,gloss:.21};
  const y=.028,r=.336*scale,h=.628*scale;
  contact(K,f,x,z,r*3,r*3,y+.006);
  f.disk(x,z,y,.884*r,h*.865,pot,16,true);
  vessel(K,f,x,z,y,r,h,[[.772,0],[.798,.06],[.924,.65],[1,.92],[.985,1],[.87,1]],pot,18);
  f.disk(x,z,y+h*.966,r*.9,h*.02,0x4d3c2b,16);
  f.disk(x,z,y+h*.919,r*1.013,h*.022,bronze,16);
  const stem=f.xyz(x+.032,z-.065,y+h+.905*scale);
  rod(f.xyz(x,z,y+h*.933),stem,.069*scale,cafeDark);
  for(let i=0;i<5;i++){
    const u=x+.32*scale*Math.sin(i*2.41),v=z+.31*scale*Math.cos(i*2.41);
    const top=y+h+(.741+i*.146)*scale;
    rod(f.xyz(x,z,y+h+.37*scale),f.xyz(u,v,top),.035*scale,cafeDark);
    leafSpray(K,f,rod,u,v,top,.71*scale);
  }
}

function bistro(k,x,z,turn,n){
  const {K}=k,f=k.orient(x,z,turn);
  contact(K,f,0,0,1.21,1.02,.034);
  f.disk(0,0,.037,.277,.036,iron,14);
  f.disk(0,0,.073,.048,.613,iron,10);
  f.disk(0,0,.673,.219,.046,iron,14);
  f.disk(0,0,.711,.398,.055,iron,20,true);
  f.disk(0,0,.764,.384,.012,0x655745,20);
  for(const m of sides){
    const u=x+m*.685*Math.cos(turn),v=z-m*.685*Math.sin(turn);
    tuckedChair(k,u,v,turn-m*pi/2,iron,n===m?0x988674:null);
    f.disk(m*.14,.06,.778,.043,.132,0xc2bfac,10);
  }
  f.disk(0,-.147,.777,.059,.146,0x9e5740,10);
  leafSpray(K,f,k.rod,0,-.147,.921,.153);
}

export function buddhaBelly(k){
  const {K,f,W,D,H,orient,staff,sale}=k;
  const {box,sign,disk}=f;
  const blue={color:0x2a4761,gloss:.22};
  const linen=0xe1ccaa;
  sale(.051,-2.974,[['팟 타이 꿍','noodles',-.441,-3.848],['카오 팟 푸','friedrice',.244,-3.87]]);
  // Engaged brick piers continue above the stone belt as a full arch.
  // Keep the fanlight inside the cutout rim at S191.80 on the gallery floor.
  for(const m of sides){
    box(m*(W/2-.201),.019,.023,.402,.321,3.352,'ccFamBrick',true);
    box(m*(W/2-.201),.036,.024,.456,.342,.186,iron);
    box(m*(W/2-.201),.08,2.524,.473,.35,.106,linen);
  }
  box(0,.025,3.352,W+.07,.399,.19,linen);
  box(0,.039,3.53,W+.172,.449,.092,0xeddab5);
  box(0,.051,3.621,W+.19,.459,.054,bronze);
  brickArch(K,orient(0,.018,0,3.674),{
    span:W-.831,spring:.857,crown:2.536,top:2.896,depth:.354,
    rim:.216,pier:.415,brick:'ccFamBrick'
  });
  const r=(W-.831)/2,cap=1.679;
  const spoke=(t,z)=>f.xyz(r*Math.cos(t),z,4.531+cap*Math.sin(t));
  const nx=Math.sin(k.angle),nz=Math.cos(k.angle);
  for(let j=0;j<24;j++){
    const a=j*pi/24,b=a+pi/24;
    K.quad(k.glass,[spoke(a,.026),spoke(b,.026),f.xyz(r*Math.cos(b),.026,4.524),
      f.xyz(r*Math.cos(a),.026,4.524)],[nx,0,nz]);
    if(j%3===0)k.rod(f.xyz(0,.056,4.528),spoke(a,.056),.047,blackened);
  }
  box(0,.021,3.812,r*2,.031,.718,k.glass);
  box(0,.047,4.488,r*2,.1,.085,iron);
  for(let i=-2;i<=2;i++)box(.83*i,.058,3.768,.047,.061,.723,iron);
  box(0,.063,2.637,W-.71,.202,.639,blue);
  box(0,.176,2.656,W-.77,.039,.022,gold);
  box(0,.169,3.243,W-.77,.039,.026,opal);
  sign("BUDDHA'S BELLY",0,.191,2.969,W-1.07,.441,'#f4fcff',{font:'Georgia'});
  K.detail({name:'부다스벨리 · 천장과 식탁',floor:'1F',y0:0,y1:3.496,
    poly:[[-W/2,-D],[W/2,-D],[W/2,1.04],[-W/2,1.04]].map(([u,v])=>{const p=f.at(u,v);return [p.x,p.z]})},()=>{
    box(0,-D+.147,.124,W-.28,.045,3.07,{tex:thaiPattern(K),scale:[1.58,1.58]});
    for(let i=0;i<9;i++)box(-2.27+i*.57,-D+.181,.068,.029,.054,H-.1,bronze);
    for(let i=0;i<17;i++)box(-2.144+i*.268,-D/2,H-.028,.233,D-.424,.037,i%4===0?walnut:cafeDark);
    const counterZ=-3.94;
    fittedCounter(k,{x:.033,z:counterZ,w:3.235,top:walnut,front:k.reeds,terminal:1});
    for(const m of sides){
      const x=m*1.394;
      for(const h of [1.213,1.772,2.321]){
        box(x,-D+.319,h,1.322,.254,.045,cafeDark);
        box(x,-D+.391,h-.021,1.282,.033,.021,opal);
        bottleRow(k,f,x,-D+.369,h+.045,8,.143,m>0?1:0);
      }
    }
    roundSeal(k,f,0,-D+.252,2.065,.573,iron);
    sign(['THAI','CUISINE'],0,-D+.275,2.058,.784,.433,'#ecd4a7');
    staff(-.406,-4.603,0x253b3a,.07);
    staff(.647,-4.615,0xf0e7df,-.21);
    for(const m of sides){
      diningTable(k,orient(m*1.687,-1.919),{food:m>0?6:7,colour:blue,occupied:m});
      fixtureLight(k,f,m*1.689,-1.916,2.168,.279,gold,0,H-.04);
      fixtureLight(k,f,m*.922,-3.693,2.29,.176,iron,2,H-.04);
      const side=orient(m*(W/2-.154),-2.265,-m*pi/2);
      side.box(0,0,.142,3.886,.043,2.843,{tex:thaiPattern(K),scale:[1.87,1.87]});
      for(const h of [.36,1.008,2.966])side.box(0,.031,h,3.91,.036,.047,bronze);
      for(let i=-2;i<=2;i++){
        side.box(i*.873,.021,1.041,.021,.039,1.927,bronze);
        side.disk(i*.873,.154,1.663,.08,.281,opal,10);
        for(const h of [1.626,1.943])side.box(i*.873,.086,h,.182,.331,.039,bronze);
      }
    }
    const badge=-1.594;
    roundSeal(k,f,badge,.018,1.716,.428,iron,bronze);
    sign(['THAI','CUISINE'],badge,.049,1.716,.56,.314,'#fff1cf');
    ficus(k,-2.121,.689,.902);
    box(1.795,.429,.033,.447,.394,.036,blackened,true);
    box(1.795,.429,.045,.048,.048,.954,iron);
    box(1.795,.415,.872,.735,.059,.96,iron,true);
    box(1.795,.453,.891,.687,.018,.918,linen);
    for(const [i,n] of [[0,'팟 타이 꿍'],[1,'카오 팟 푸']]){
      plateStudy(k,f,i===0?6:7,1.637,.478,1.207+i*.34,.287);
      sign(n,1.935,.477,1.211+i*.34,.286,.078,'#4c3430');
    }
    sign('BUDDHA’S BELLY',1.795,.479,.99,.56,.071,'#263d4e');
  });
  const terrace=[[-2.67,3.667],[2.6,3.667],[2.6,6.43],[-2.67,6.43]].map(([u,v])=>{
    const p=f.at(u,v);return [p.x,p.z];
  });
  K.detail({name:'부다스벨리 앞 · 실내 테라스',poly:terrace,floor:'1F',y0:0,y1:3.4},()=>{
    for(const x of [-1.172,1.126])bistro(k,x,5.157,.051,x>0?1:0);
    ficus(k,-2.162,4.084,1.06);
    for(const x of [-1.562,1.657]){
      disk(x,3.978,.027,.161,.037,brushed,14,true);
      disk(x,3.978,.062,.032,.946,brushed,10);
      disk(x,3.978,.941,.057,.134,iron,10);
    }
    box(.047,3.978,.973,3.225,.011,.058,0x60342d);
  });
}


function pondLeaf(k,x,z,h,r,a,m){
  const {f,K}=k;
  const edge=(u,v)=>f.xyz(x+Math.cos(u)*r*v,z+Math.sin(u)*r*v,
    h+(.031+.009*Math.cos(u*5))*v+.021*Math.sin(a-u)*v);
  const colours=[0x669154,0x819c5c,0x728f47,0x4e8145];
  const start=a+.126;
  for(let i=0;i<14;i++){
    const p=start+i*.43,t=p+.43;
    K.quad(colours[m%4],[edge(p,0),edge(t,0),edge(t,1),edge(p,1)],[0,1,0]);
    if(i%2===0)k.rod(edge(p,.05),edge(p,.961),.0045,0xb0c083);
  }
  k.rod(f.xyz(x+.054,z+.065,.727),edge(a,0),.011,0x66854d);
}

function teaGarden(k){
  const {f,K}=k;
  const {box,disk}=f;
  const clay=0xe3c8a8,wood={tex:'wood',color:0xbd9167},soft=0xf1e2c9;
  box(0,-3.614,.026,1.482,2.33,.648,wood,true);
  box(0,-3.614,.687,.817,2.288,.051,{tex:'water',color:0x59837e,gloss:.56});
  for(const m of sides){
    box(m*.627,-3.614,.676,.529,2.362,.082,wood,true);
    box(m*.399,-3.614,.713,.048,2.324,.052,clay);
    box(m*.841,-3.614,.614,.032,2.256,.026,opal);
    for(const z of [-2.975,-4.073]){
      const q=k.orient(m*.623,z,-m*pi/2);
      q.disk(0,0,.759,.184,.028,blackened,16);
      if(z<-4)brothPot(k,q,0,0,.787,4,.735);
      else if(m<0)brothPot(k,q,0,0,.787,4,.695);
      q.disk(.314,-.041,.759,.061,.074,soft,10);
      q.disk(.314,-.041,.831,.054,.004,0x675642,10);
      for(let i=0;i<2;i++)q.box(-.311+i*.022,.028,.761,.009,.257,.01,bronze);
      tuckedChair(k,m*1.262,z,-m*pi/2,soft,z<-4?(m>0?0x78899a:0xbd7e58):null);
    }
  }
  for(let i=0;i<11;i++){
    const x=.209*Math.sin(i*1.631),z=-2.571-i*.202;
    if(i===0||i%3===1){
      const pt=f.at(-x,z);
      K.dome({x:pt.x,y:.735,z:pt.z,rx:.134,ry:.08+(i%2)*.054,rz:.113,
        hemi:true,mat:i%2?0xa5a18e:0x80877c,seg:9,rings:4});
    }
    pondLeaf(k,x,z,.792+.113*(.5+.5*Math.sin(i*1.35)),.107+.029*(i%3),i*1.57,i);
  }
  box(0,-2.454,.601,1.524,.077,.164,wood);
  box(0,-2.41,.13,1.472,.04,.531,k.reeds);
  box(0,-2.386,.578,1.448,.035,.029,opal);
  // Reeded rear wall with a floating timber screen, tall indoor trees,
  // and a soft reflection from the concealed cove behind the branches.
  box(0,-4.887,.07,3.727,.094,2.969,soft);
  for(const x of [-1.321,1.321]){
    const q=k.orient(x,-4.762);
    q.box(0,0,.548,.969,.209,1.882,wood);
    q.box(0,.113,.624,.86,.031,1.738,soft);
    for(let i=0;i<6;i++)q.box(-.349+i*.141,.154,.619,.024,.035,1.746,wood);
    for(let i=0;i<8;i++)q.box(0,.144,.737+i*.209,.861,.029,.021,wood);
    q.disk(0,.147,.216,.166,.421,clay,14);
    leafSpray(K,q,k.rod,0,.162,.544,.974);
  }
  roundSeal(k,f,0,-4.794,1.587,.663,wood,soft);
  roundSeal(k,f,0,-4.743,1.587,.558,soft,clay);
  f.sign('일상정원',0,-4.697,1.596,.845,.222,'#805943');
}

export function dailyGarden(k){
  const {K,W,D,H,f,orient,staff,sale}=k;
  const {box,sign}=f;
  sale(.307,-1.663,[['구름 스키야키','hotpot',.623,-2.975,.788]]);
  const clay=0xeabca5,wood={tex:'wood',color:0xc57852,scale:[1.13,1.92]};
  box(0,.025,2.571,W,.138,.911,clay);
  box(0,.071,2.641,W-.131,.126,.757,iron);
  sign('일상정원',.311,.142,3.015,2.013,.481,'#fffcec');
  for(const m of sides){
    box(m*(W/2-.183),.006,.023,.366,.181,2.571,clay,true);
    box(m*.858,.015,.022,.093,.185,2.531,wood);
  }
  K.detail({name:'일상정원 · 연잎 수로와 천장 간접등',floor:'1F',y0:0,y1:H+.106,
    poly:[[-W/2,-D],[W/2,-D],[W/2,.168],[-W/2,.168]].map(([x,z])=>{
      const p=f.at(x,z);return [p.x,p.z];
    })},()=>{
    roundSeal(k,f,-.912,.167,3.018,.264,chalk,chalk);
    for(const x of [-1.006,-.936,-.866,-.796]){
      const top=3.037+.121*Math.sin((x+1.042)*11.8);
      box(x,.186,2.91,.027,.022,top-2.91,iron);
    }
    for(const m of sides){
      const u=m*(W/2-.183);
      for(let j=1;j<5;j++)box(u,.103,.52*j,.36,.011,.013,0xb2907e);
      for(let j=0;j<5;j++)box(m*(1.006+.126*j),-.017,.045,.022,.033,2.416,wood);
    }
    box(-1.302,.032,.774,.781,.116,1.364,iron);
    box(-1.302,.104,.806,.714,.03,1.3,0xefe6d2);
    plateStudy(k,f,4,-1.302,.13,1.533,.679,.681);
    sign('구름 스키야키',-1.302,.138,1.051,.627,.112,'#593e31');
    sign('일상정원',-1.302,.136,1.986,.445,.086,'#775747');
    for(const m of sides){
      const u=m*(W/2-.313);
      box(u,-D/2,H-.254,.37,D-.31,.131,0xf0e6d4);
      box(u,-D/2,H-.124,.202,D-.364,.099,cool);
      box(m*(W/2-.522),-D/2,H-.267,.05,D-.441,.07,cool);
      const side=orient(m*(W/2-.158),-2.522,-m*pi/2);
      side.box(0,0,.088,4.37,.057,.655,k.reeds);
      side.box(0,.038,.73,4.427,.081,.06,wood);
      for(let i=-2;i<=2;i++){
        side.box(i*.823,.026,.836,.035,.063,1.906,wood);
        side.box(i*.823-.18,.027,2.31,.027,.055,.437,wood);
      }
      side.box(0,.035,2.273,4.306,.046,.036,wood);
    }
    for(const z of [-.937,-2.766,-4.246]){
      box(0,z,H-.055,2.978,.069,.081,cool);
      for(const m of sides)fixtureLight(k,f,m*.981,z,2.257,.167,0xe3c5a4,2,H);
    }
    teaGarden(k);
    staff(-1.389,-1.657,0x635045,.986);
    box(-1.059,-1.021,.043,.574,.359,.904,wood,true);
    box(-1.059,-1.021,.942,.617,.404,.041,chalk);
    box(-1.059,-1.021,.98,.212,.151,.153,iron);
    box(-1.059,-.942,1.017,.174,.011,.082,0x98bac0);
  });
}

