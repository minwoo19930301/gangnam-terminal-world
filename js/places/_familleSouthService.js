// Infill for the existing unprogrammed end of B1. The structure and furniture
// here are a visual interpretation. Retain the original open passage, give no
// names or destinations to the ancillary bays, and keep them out of search.
import {terminalRotation as R} from './sweet-park-plan.js';
import {lowerKit,lantern,mapCase,seatBank,bonsai,suitcase} from './_familleSouthHall.js';
import {contact,blackened,gold,opal,brushed,bronze} from './_familleCraft.js';

const S=R,N=R+Math.PI,E=R+Math.PI/2,W=R-Math.PI/2;
const side=[-1,1],soffit=3.82;
const warm={tex:'emit',color:0xfff1d2},bright={tex:'emit',color:0xfffbee};
const pearl=0xe7dfcf,felt={color:0x385749,gloss:.23};
const satin={color:0x87775e,gloss:.43},line={tex:'darkstone',color:0x635349,gloss:.26};
const silver={color:0x97968c,gloss:.39},coated={color:0x526361,gloss:.32};
const tint={color:0x404942,gloss:.47},ebony={color:0x322d25,gloss:.32};
const trackA=173.399,trackB=182.61,post=177.83,ret=186.46;
const t0=-23.353,bayWidth=8.934;
const edge=n=>t0-n*bayWidth;
const bay=n=>edge(n+.5);

// Four colours of glazed tile. Position along the long wall fixes the
// ridge line, so that cloud and slope continue from course to course.
function landscape(K,n){
  return K.texture('famSouthMountain'+n,768,256,(g,w,h)=>{
    let seed=917268+n;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rgb=(c,j=0)=>'rgb('+c.map(x=>Math.round(x+j)).join(',')+')';
    const sky=[[225,214,178],[162,193,202],[234,183,136],[69,94,116]];
    const layers=[
      [[178,161,136],[125,139,125],[80,110,106],[50,81,76]],
      [[195,213,196],[126,163,139],[110,131,88],[73,107,73]],
      [[201,140,79],[172,99,63],[136,69,49],[92,57,43]],
      [[183,199,189],[103,133,152],[69,98,111],[41,64,73]]
    ][n];
    g.fillStyle='#645c55';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=6){
      const u=(x/w-n),ch=.053*Math.sin(12*u);
      const ridge=[
        .33+.26*Math.sin(3.67*u-.267)-.13*Math.cos(5.83*u)+ch,
        .46+.21*Math.cos(5.76*u-.187)-.1*Math.sin(u*6.01)+ch,
        .68+.19*Math.sin(2.68*u+.31)-.062*Math.sin(u*9.34)+ch,
        .83+.08*Math.cos(4.71*u+.74)-.12*Math.cos(3.05*u)-ch
      ];
      for(let z=0;z<h;z+=6){
        let c=sky[n%4];
        const solarX=[.63,.186,.79,.479][n],solarY=[.295,.234,.357,.206][n];
        const dx=x-w*solarX,dz=z-h*solarY;
        if(dx*dx+dz*dz<[37,25,46,23][n]**2)c=n%2?[250,234,186]:[222,134,65];
        if(n===3&&random()<.011)c=[235,225,211];
        for(let i=0;i<ridge.length;i++)if(z/h>ridge[i]+random()*.025)c=layers[i];
        if(n===1||n===3){
          const water=n===1?.719:.608;
          if(z/h>water){
            const beneath=z/h-water;
            const ripple=Math.sin(z*.34+x*.029)*3+Math.cos(x*.033-z*.258)*5;
            c=n===1?[108+ripple,148+ripple,139+ripple]:[43+ripple,69+ripple,89+ripple];
            if(Math.abs(dx+ripple*3)<w*(.012+random()*.084)&&Math.cos(z*5.29)>.21)
              c=n===1?[191,203,167]:[180,181,153];
            if(beneath>.134&&x<w*(beneath-.131))c=layers[3];
          }
        }
        g.fillStyle=rgb(c,random()*21-9);
        g.fillRect(x+.14,z+.14,5.73,5.69);
        if(random()<.36){
          g.fillStyle='rgba(255,236,192,.28)';g.fillRect(x+.56,z+.44,4.54,.82);
        }
      }
    }
  },[6.978,2.373]);
}

// Thin brass reveals on alternate honed limestone and timber bays. The
// ceramic reliefs are deliberately unlabelled, with a backlit stone lintel.
function tiledBay(k,i,t){
  const {K}=k,f=k.frame(168.943,t,S),isScreen=i%2===1;
  const w=7.798;
  f.box(0,-.345,0,w,.93,soffit,k.stone,true);
  f.box(0,.166,.012,w,.135,.177,bronze);
  f.box(0,.164,3.251,w,.151,.463,k.wire);
  f.box(0,.283,3.213,w,.112,.063,satin);
  f.box(0,.336,3.224,w-.103,.045,.029,warm);
  if(isScreen){
    f.box(0,.237,.251,w-.162,.291,2.95,k.reeds);
    f.box(0,.384,.411,7.297,.155,2.615,bronze);
    f.box(0,.466,.461,7.119,.078,2.507,gold);
    f.face(landscape(K,(i-1)/2),0,.51,.525,6.978,2.373);
    for(const y of [.338,3.048]){
      f.box(0,.484,y,w-.081,.189,.077,bronze);
      f.box(0,.546,y+.066,w-.119,.085,.046,opal);
    }
  }else{
    f.box(0,.276,.225,w-.09,.29,2.995,k.limestone);
    for(let j=-2;j<=2;j++){
      f.box(1.486*j,.428,.225,.026,.024,2.968,brushed);
      f.box(1.486*j,.47,1.327,.078,.091,.947,satin);
      f.box(1.486*j,.53,1.389,.046,.055,.822,warm);
    }
    seatBank(k,170.094,t,S,[0x755245,0x575e56,0x735945,0x736555][i/2],i===2?18:i===0?4:0);
    if(i===0||i===2)suitcase(k,170.784,t+1.218,S,i?0x845544:0x69766f);
    for(const m of side)bonsai(k,170.02,t+2.66*m,.825);
  }
  for(const m of side){
    f.box(m*(w/2-.06),.321,.213,.116,.624,3.01,satin);
    f.box(m*(w/2-.06),.665,.551,.042,.093,2.299,opal);
  }
  contact(K,f,0,.013,w*1.26,2.577,.029);
}

function column(k,s,t,publicSide){
  const {box}=k;
  box(s,t,0,.808,.806,soffit,publicSide?k.stone:0xaea89b,true);
  box(s,t,.021,.91,.914,.188,publicSide?bronze:coated);
  box(s,t,3.272,1.117,1.12,.286,publicSide?pearl:silver);
  if(!publicSide)return;
  box(s,t,.227,.884,.889,.036,satin);
  box(s,t,3.31,1.146,1.142,.047,satin);
  box(s,t,3.519,1.208,1.203,.053,satin);
  box(s,t,3.569,1.318,1.32,.047,warm);
  box(s,t,3.611,1.448,1.446,.194,pearl);
  k.detail('남측 지하 회랑 · 기둥 모서리 세로등',[s-.87,t-.81,s+.87,t+.81],()=>{
    const f=k.frame(s,t);
    contact(k.K,f,0,0,1.914,1.914,.023);
    for(const m of side)for(const r of side){
      f.box(m*.381,r*.394,.271,.091,.086,3.016,satin);
      f.box(m*.389,r*.436,.413,.031,.018,2.585,gold);
    }
    if(s===post)for(const m of side){
      f.box(0,.442*m,.729,.228,.104,2.029,bronze);
      f.box(0,.512*m,.825,.13,.099,1.842,warm);
      for(const h of [.738,2.628])f.box(0,.522*m,h,.209,.152,.123,satin);
    }
  },true);
}

// A rolled metal soffit with planar webs above the curved bottom flange.
// Ends land on the half-width of each adjacent pier. No trim projects into
// the clear height required by the walking controller.
function soffitArch(k,s0,s1,t){
  const {K}=k,centre=(s1+s0)*.5,hs=(s1-s0)*.5-.289;
  const f=k.frame(centre,t,W),h=a=>2.733+.778*Math.sin(a);
  const p=(a,v,offset)=>f.xyz(-hs*Math.cos(a),v,h(a)+offset);
  const top=(a,v)=>f.xyz(-hs*Math.cos(a),v,3.72);
  const normal=n=>[Math.sin(W)*n,0,Math.cos(W)*n];
  k.detail('남측 지하 회랑 · 금속 아치보',[s0,t-.73,s1,t+.73],()=>{
    for(let i=0;i<14;i++){
      const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
      K.quad(satin,[p(a,-.214,0),p(b,-.214,0),p(b,.214,0),p(a,.214,0)],[0,-1,0]);
      K.quad(warm,[p(a,-.092,-.021),p(b,-.092,-.021),p(b,.092,-.021),p(a,.092,-.021)],[0,-1,0]);
      for(const n of side){
        const v=n*.213;
        K.quad(pearl,[p(a,v,0),p(b,v,0),top(b,v),top(a,v)],normal(n));
        K.quad(bronze,[p(a,v*1.066,0),p(b,v*1.066,0),p(b,v*1.066,.092),p(a,v*1.066,.092)],normal(n));
        K.quad(gold,[p(a,v*1.077,.078),p(b,v*1.077,.078),p(b,v*1.077,.103),p(a,v*1.077,.103)],normal(n));
      }
    }
    for(const m of side){
      f.box(m*(hs-.026),0,2.694,.445,.584,.109,satin);
      f.box(m*(hs-.026),0,2.694,.286,.619,.043,gold);
    }
  },true);
}

function serviceBay(k,i,t){
  const {K,beam}=k,f=k.frame(ret,t,N),w=bayWidth-.81;
  const window=i===1||i===3||i===6||i===7;
  const passage=i===0||i===5;
  const span=passage?3.382:window?5.725:2.452;
  const height=passage?2.935:window?2.614:2.724;
  for(const m of side){
    const x=m*(w+span)/4;
    f.box(x,0,0,(w-span)/2,.373,soffit,k.stone,true);
    f.box(x,.186,.026,(w-span)/2,.109,.165,satin);
    f.box(m*(span/2+.054),0,.02,.106,.509,height,satin);
    f.box(m*(span/2+.072),.259,.312,.049,.039,height-.522,warm);
  }
  f.box(0,0,height,span+.056,.371,soffit-height,k.stone);
  f.box(0,0,height-.027,span+.339,.556,.115,satin);
  f.box(0,.231,height+.077,span+.381,.252,.041,warm);
  f.box(0,.21,3.248,w,.189,.382,k.wire);
  if(window){
    f.box(0,0,0,span,.357,.752,k.limestone);
    f.box(0,-.08,.504,span,.125,1.968,k.glass,true);
    f.box(0,0,.706,span+.278,.637,.129,satin);
    for(const u of [-.25,0,.25])f.box(u*span,.077,.832,.067,.153,height-.832,bronze);
    for(const y of [1.17,1.242,2.261])f.box(0,.067,y,span,.107,.036,brushed);
  }else if(!passage){
    f.box(0,-.089,.017,span,.16,height-.023,coated,true);
    k.detail('남측 회랑 · 금속문 세부',[ret-.5,t-2.5,ret+.5,t+2.5],()=>{
      for(const m of side){
        const u=span*.25*m;
        f.box(u,.012,.041,span*.5-.031,.093,height-.077,silver);
        f.box(u,.068,.118,span*.5-.065,.089,.298,brushed);
        f.box(u,.055,1.358,.391,.096,.698,ebony);
        f.box(u,.108,1.399,.334,.041,.615,coated);
        for(const y of [.777,1.49])f.box(m*.182,.177,y,.048,.201,.059,blackened);
        f.box(m*.182,.263,.783,.065,.066,.736,satin);
      }
      f.box(0,.091,height-.104,span,.136,.092,tint);
    },true);
  }else{
    f.box(0,0,.015,span,.401,.016,silver);
    for(const m of side)f.box(m*span*.49,0,.023,.058,.424,height-.023,brushed);
  }
  if(!window&&!passage)return;
  // Behind the opening, three-dimensional steel frames and return ducts.
  k.detail('남측 회랑 · 보관 선반과 카트',[187,t-4.45,202.6,t+4.45],()=>{
    const palette=[0x987450,0xb88b60,0xb3a58b,0xb39572,0x928263];
    const count=passage?1:2;
    for(let rack=0;rack<count;rack++){
      const u=passage?-2.745:(rack?1:-1)*1.772;
      const shelf=k.frame(192.21,t+u,N);
      const width=passage?2.001:3.177;
      const half=width/2;
      shelf.box(0,0,0,width,.881,.139,coated,true);
      shelf.box(0,-.421,.157,width,.067,2.475,k.wire,true);
      for(const x of [-half,half])for(const v of [-.446,.446]){
        shelf.box(x,v,.016,.094,.09,2.66,coated);
        shelf.box(x,v,.015,.168,.164,.087,brushed);
      }
      for(const y of [.167,.986,1.798,2.608]){
        shelf.box(0,0,y,width,.86,.056,silver,y===.986);
        for(const m of side)shelf.box(0,.434*m,y-.029,width,.093,.09,0xc18048);
      }
      for(let j=0;j<3;j++){
        const number=passage?3:4+(j+i)%2,step=(width-.192)/number;
        for(let p=0;p<number;p++){
          if((p+i+rack+j)%6===0)continue;
          const x=(p-(number-1)/2)*step,height=.38+.302*Math.abs(Math.sin(p*36+i*48+j));
          const w=step-.069,h=[.23,1.046,1.862][j],d=.741-.038*(p%4);
          shelf.box(x,.026,h,w,d,height,palette[(p+i+rack+j)%palette.length]);
          shelf.box(x,.026,h+height,.077,d,.007,0xd1b892);
          shelf.box(x,d/2+.031,h+.14,w*.435,.012,.125,0xeee8dc);
        }
      }
      for(const m of side)beam(shelf.xyz(m*half,-.458,.155),shelf.xyz(-m*half,-.458,2.522),.052,brushed);
      contact(K,shelf,0,0,width*1.416,2.145,.026);
    }
    cart(k,189.293,t+(passage?2.461:i%2?-.39:1.639),N+(i%2?.49:-.388),i%2===1);
    if(i===7||i===1||passage)
      k.visitor(189.445,t+(passage?3.242:i%2?.419:.819),N+.35,0x566367,false,'shirt');
  });
}

function cart(k,s,t,rotation,loaded){
  const f=k.frame(s,t,rotation);
  contact(k.K,f,0,0,1.928,1.313,.025);
  f.box(0,0,.119,1.087,.691,.132,coated,true);
  f.box(0,0,.143,1.142,.706,.063,blackened);
  for(const m of side)for(const r of side){
    f.box(.438*m,r*.238,.02,.123,.078,.117,blackened);
    f.box(.438*m,r*.244,.107,.086,.121,.06,silver);
  }
  for(const m of side){
    f.box(-.464,m*.251,.221,.037,.037,.771,brushed);
    f.box(-.464,m*.251,.951,.128,.037,.052,brushed);
  }
  f.box(-.507,0,.959,.047,.546,.055,blackened);
  if(loaded){
    f.box(.035,0,.251,.851,.576,.268,0x92704d);
    f.box(.08,.037,.519,.705,.477,.291,0xb68960);
    f.box(.08,.037,.809,.086,.487,.008,0xdfb37e);
  }
}

function plantRoom(k,i,t){
  const {K,box,frame}=k;
  const y=3.192;
  for(const [s,h,ds] of [[188.063,3.392,.865],[193.5,3.455,.445],[197.14,3.472,1.325],[201.486,3.368,.714]]){
    box(s,t,h,ds,bayWidth,.27,silver);
    box(s,t-bayWidth*.25,h-.039,ds+.081,.091,.335,tint);
    box(s,t+bayWidth*.25,h-.039,ds+.081,.091,.335,tint);
  }
  for(const s of [190.153,195.884,200.233]){
    box(s,t,3.478,.158,bayWidth,.328,coated);
    box(s,t,y+.222,.274,bayWidth-.617,.094,brushed);
    box(s,t,y+.156,.211,bayWidth-.68,.084,bright);
  }
  if(i===0)return;
  const detail='남측 지하 회랑 · 설비대와 배관';
  k.detail(detail,[187.91,t-4.46,202.86,t+4.46],()=>{
    const f=frame(201.716,t,N);
    f.box(0,0,.057,6.753,1.446,.281,silver,true);
    f.box(0,0,.182,6.823,1.521,.092,tint);
    if(i%2===1){
      // Pipe headers, isolation wheels and two pressure vessels.
      for(const [j,u] of [-1.502,1.502].entries()){
        f.disk(u,0,.339,.597,.154,coated,18,true);
        f.disk(u,0,.492,.657,1.768,j?silver:brushed,20,true);
        f.disk(u,0,2.233,.591,.159,silver,20);
        f.disk(u,0,2.379,.461,.096,coated,18);
        for(const h of [.571,1.923,2.229])f.disk(u,0,h,.661,.049,tint,20);
        for(const h of [.832,1.024])f.box(u,.681,h,.306,.094,.093,blackened);
        f.disk(u,0,2.46,.087,.734,brushed,10);
        f.disk(u,0,2.637,.147,.087,0x9d5543,12);
        for(const m of side){
          f.disk(u+m*.797,0,.319,.055,2.649,0x6c817f,10);
          for(const h of [.693,1.607,2.552])f.disk(u+m*.797,0,h,.086,.049,brushed,10);
        }
      }
      f.box(0,0,3.05,5.263,.163,.149,silver);
      f.box(0,.382,2.872,5.625,.081,.078,coated);
    }else{
      f.box(0,0,.336,6.443,1.264,2.247,coated,true);
      for(let j=-2;j<=2;j++){
        const x=j*1.238;
        f.box(x,.654,.391,1.198,.121,2.138,silver);
        f.box(x,.737,.487,1.029,.065,.552,k.wire);
        f.box(x,.73,1.588,.505,.089,.299,blackened);
        f.box(x,.783,1.682,.35,.016,.137,j===-1?0xb99765:felt);
        f.box(x-.482,.755,1.181,.066,.146,.313,brushed);
        f.box(x,.718,2.132,1.034,.065,.244,k.wire);
        f.box(x,.182,2.56,.251,.297,.977,tint);
      }
    }
    contact(K,f,0,0,8.14,3.415,.028);
    if(i===4)cart(k,199.416,t+1.282,E+.244,true);
  });
}

function sittingSpine(k,i,t){
  const f=k.frame(post,t,N);
  const map=i===2||i===6;
  if(map){
    mapCase(k,f,3.77);
    f.box(0,-.324,.392,3.564,.087,2.001,k.reeds);
    f.box(0,-.369,.394,3.741,.094,.081,satin);
    f.box(0,-.408,2.401,3.839,.127,.074,warm);
    const back=k.frame(post+.458,t,S);
    back.box(0,0,1.036,3.412,.087,.698,felt);
    back.sign('고속터미널역   →',0,.066,1.394,2.956,.318);
  }else{
    const people=i===1?4:i===4?1:0;
    seatBank(k,post-.402,t,N,0x606f5d,people);
    seatBank(k,post+.387,t,S,0x826250);
    if(people)suitcase(k,post-1.237,t+.659,N);
  }
  for(const m of side)bonsai(k,post,t+m*2.686,map?.886:.917);
}

function marker(k,s,t){
  const f=k.frame(s,t,N);
  f.box(0,0,2.435,5.044,.182,.496,tint);
  for(const m of side){
    f.box(0,m*.079,2.47,4.927,.061,.424,felt);
    f.box(0,m*.107,2.445,5.004,.032,.037,gold);
    f.box(m*1.874,0,2.927,.043,.038,.89,bronze);
  }
  f.sign('←  지하철 7호선   ·   승강기',0,.121,2.681,4.742,.276);
  k.frame(s,t,S).sign('승강기   ·   지하철 7호선  →',0,.121,2.681,4.742,.276);
}

function junction(k){
  const {box,frame,detail,visitor}=k;
  for(const [s,t] of [[176.621,-11.639],[post,-19.857],[ret,-11.639],[ret,-19.857]])column(k,s,t,true);
  for(const s of [trackA,trackB]){
    lantern(k,s,-15.774,4.42,5.134,.248);
    lantern(k,s,-10.188,3.686,2.182,.196);
    lantern(k,s,-21.56,3.738,2.071,.234);
    for(const m of side)box(s+3.568*m,-15.837,.011,.071,14.219,.013,satin);
  }
  for(const p of [-15.672,-21.524,-27.519])lantern(k,190.734,p,3.69,2.418,.179);
  lantern(k,197.467,-27.522,3.488,2.322,.187);
  marker(k,post,bay(0));
  // Both spandrels of the taper have an oblique back wall. Orient the
  // return joinery to it and leave the entire sightline to the lift clear.
  detail('남측 연결통로 · 승강기 양쪽의 사선 마감',[158.115,-22.89,192.176,-8.618],()=>{
    const a=frame(164.274,-13.896,S+Math.atan(.858));
    const b=frame(193.176,-14.733,N+Math.atan(.5875));
    const c=frame(197.943,-22.708,N+Math.atan(.6125));
    for(const [f,w]of[[a,11.501],[b,8.771],[c,8.104]]){
      f.box(0,-.382,.019,w,1.002,3.788,k.stone,true);
      f.box(0,.128,.019,w,.179,.204,satin);
      f.box(0,.144,3.218,w,.236,.541,k.wire);
      f.box(0,.292,3.153,w,.106,.071,bronze);
      f.box(0,.347,3.207,w,.056,.043,warm);
      for(const m of side)for(const n of [.396,.251]){
        f.box(w*m*n,.201,.224,.197,.388,2.936,k.reeds);
        f.box(w*m*n,.406,.542,.068,.057,2.361,opal);
      }
    }

    const centre=frame(164.471,-13.727,S+Math.atan(.858));
    mapCase(k,centre,3.835);
    for(const [s,t,rotation] of [[192.324,-15.233,N+Math.atan(.5875)],[197.009,-23.28,N+Math.atan(.6125)]]){
      seatBank(k,s,t,rotation,0x6f7165,s>195?0:2);
      bonsai(k,s+1.416,t-2.405,.888);
      bonsai(k,s-1.416,t+2.405,.899);
    }
    seatBank(k,187.69,-11.638,E,0x635143,9);
    suitcase(k,188.14,-10.82,E,0x865039);
    bonsai(k,189.711,-11.526,.82);
    visitor(185.229,-17.736,E+.248,0x485355,false,'suit');
    visitor(171.128,-21.632,E+.333,0x976a54,false,'knit');
    visitor(170.531,-20.891,W-.61,0x65726d,false,'cardigan');
  });
}

function westEnd(k){
  const {frame,detail}=k;
  detail('남측 지하 회랑 · 끝벽 방향 전환부',[168.81,-98.02,202.967,-95.196],()=>{
    for(const [j,s] of [173.49,182.51,190.847,198.785].entries()){
      const f=frame(s,-97.82,E),w=j<2?8.832:7.837;
      f.box(0,-.267,0,w,.809,3.817,j<2?k.stone:silver,true);
      f.box(0,.177,.019,w,.164,.209,satin);
      f.box(0,.177,3.21,w,.184,.519,k.wire);
      f.box(0,.312,3.168,w,.221,.062,brushed);
      f.box(0,.421,3.222,w-.13,.039,.04,opal);
      if(j>=2)continue;
      f.box(0,.205,.369,5.831,.105,2.666,k.reeds);
      f.box(0,.337,1.266,4.836,.217,.849,felt);
      f.box(0,.447,1.304,4.704,.044,.764,tint);
      f.sign('돌아가는 길  ·  지하철 7호선',0,.484,1.699,4.126,.315);
      for(const m of side){
        f.box(m*2.833,.314,.533,.131,.118,2.37,bronze);
        f.box(m*2.833,.388,.607,.059,.068,2.218,warm);
      }
    }
  });
  for(const s of [trackA,trackB,190.317,198.784])lantern(k,s,-96.23,4.862,1.536,.171);
}

export function southService(K,{Y,mat}){
  const k=lowerKit(K,Y,mat),{box,detail}=k;
  junction(k);
  westEnd(k);
  const left=169.181;
  for(let i=0;i<=8;i++){
    const t=edge(i);
    for(const s of [left,post,ret,194.89,202.398])column(k,s,t,s<190);
    box(186.148,t,3.566,33.289,.444,.243,pearl);
    for(const n of side)box(177.91,t+n*.245,3.518,16.95,.073,.084,satin);
    soffitArch(k,left,post,t);
    soffitArch(k,post,ret,t);
  }
  for(let i=0;i<8;i++){
    const t=bay(i);
    for(const s of [left,post,ret])box(s,t,3.533,.408,bayWidth-.814,.272,pearl);
    for(const s of [trackA,trackB]){
      lantern(k,s,t,4.556,5.032,i%2?.247:.255);
      for(const n of side){
        box(s+n*3.581,t,.012,.128,bayWidth,.011,line);
        box(s+n*3.45,t,.019,.037,bayWidth,.011,satin);
        box(s+n*3.026,t,3.667,.331,bayWidth-.981,.136,k.wire);
        box(s+n*2.863,t,3.651,.055,bayWidth-1.017,.074,warm);
      }
    }
    // Four open crossings between the two parallel walking lines.
    detail('남측 지하 회랑 · 타일과 좌석 '+(i+1),[168.437,t-4.497,179.817,t+4.497],()=>{
      tiledBay(k,i,t);
      if([1,2,4,6].includes(i))sittingSpine(k,i,t);
    });
    serviceBay(k,i,t);
    plantRoom(k,i,t);
  }
}
