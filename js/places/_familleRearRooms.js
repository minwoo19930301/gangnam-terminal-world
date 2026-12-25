import {bronze,gold,blackened,brushed,contact,leafSpray} from './_familleCraft.js';
import {shopSign} from './famille_signs.js';
import {vessel} from './_familleShowcase.js';

const side=[-1,1],plum=0x654153,sage=0x435c54;
const stone=0xe4dccd,pale=0xf6f1e5,ice=0xdde8e3,ivory=0xf6eee1;
const trim={color:0xc29e66,gloss:.55},silver={color:0xbcbbb6,gloss:.64};
const brass={color:0x987451,gloss:.45},oak={tex:'wood',color:0xb18a61,scale:[1.25,1.7]};
const cove={tex:'emit',color:0xfff6db},lit={tex:'emit',color:0xfffdf2};
const iron={color:0x2b302f,gloss:.315},tile={tex:'tile',color:0xe1dbcf,scale:[.77,.77]};
const porcelain={color:0xf3f4e9,gloss:.53},slate={tex:'darkstone',color:0x47433e,gloss:.26};
const profile=[[.496,0],[.533,.04],[.77,.189],[1,.425],[.966,.68],[.652,.834],[.61,1],[.504,1],[.512,.868]];
const bowl=[[.534,0],[.859,.244],[.957,.619],[1,1],[.934,1],[.805,.596],[.41,.29],[0,.297]];

// The glass plane carries the physical barrier. All metal and hardware is
// drawn from the same plane. No wall crosses the door opening.
function frontage(k,u,v,face,w,name,accent,door,{frost=false,base=.175,letterW=4.8,privateWall=false}={}){
  const {K,frame}=k;
  const rot=face==='u'?k.W:face==='v'?k.S:k.N;
  const fx=face==='u'?1:0,fv=face==='v'?1:face==='-v'?-1:0;
  const f=frame(u,v,rot);
  const top=2.551,span=(w-door)*.5;
  f.box(0,0,top,w,.159,3.699-top,accent);
  f.box(0,.103,top+.059,w-.072,.104,.562,accent);
  f.box(0,.061,top-.037,w+.067,.247,.066,brass);
  f.box(0,.071,top+.621,w,.229,.074,brass);
  f.box(0,.159,top+.587,w-.063,.081,.039,lit);
  f.box(0,.018,top+.713,w-.044,.181,.382,k.reeds);
  if(name==='화장실')f.sign('화장실',0,.167,top+.318,w-.326,.292);
  else if(name)shopSign(K,name,u+fx*.165,v+fv*.165,top+.307,Math.min(letterW,w-.143),.561,face);
  for(const m of side){
    const x=m*(w+door)/4;
    f.box(x,0,.008,span-.052,.069,top,privateWall?k.limestone:k.glass,true);
    f.box(x,.036,.012,span,.134,base,accent);
    f.box(x,.093,base-.006,span,.052,.043,trim);
    if(frost){
      f.box(x,.043,.616,span-.091,.031,.646,ice);
      f.box(x,.063,.712,span-.134,.028,.126,accent);
      for(const h of [.539,1.314,1.41])f.box(x,.046,h,span-.131,.023,.029,ice);
    }
    for(const y of [.164,2.234,2.438])f.box(x,.015,y,span,.153,.047,accent);
    for(const p of [door*.5+.021,w*.5-.048]){
      const a=m*p;
      f.box(a,0,0,.081,.167,top,accent);
      f.box(a,.078,.123,.037,.043,top-.188,brass);
      f.box(a,0,.071,.122,.199,.178,brushed);
    }
    if(span>1.811)f.box(x,0,.146,.046,.105,top-.146,accent);
    if(!privateWall){
      // Recessed sliding leaves and pull bars clear the approach width.
      const pivot=m*(door/2+.182);
      f.box(pivot,-.084,.169,.123,.062,2.114,accent);
      f.box(pivot,.176,.721,.036,.035,.873,brass);
      for(const y of [.739,1.562])f.box(pivot,.081,y,.038,.21,.042,silver);
    }
  }
  f.box(0,-.053,.004,door,.273,.015,slate);
  f.box(0,.079,.013,door,.027,.011,brass);
  f.box(0,-.071,2.444,door-.162,.122,.099,lit);
  return f;
}

// Shallow grilles with detachable diffusers and paired downlights in the
// clinic and service rooms. All beam points remain below the 3.70 m roof.
function ceiling(k,f,w,d,edge=brass,slat=false){
  const h=3.491;
  f.box(0,0,h,w,d,.146,slat?oak:ivory);
  for(const m of side){
    f.box(m*(w/2-.071),0,h-.131,.145,d,.213,edge);
    f.box(0,m*(d/2-.07),h-.139,w,.139,.216,edge);
    f.box(m*(w/2-.189),0,h-.073,.093,d-.274,.086,cove);
    f.box(0,m*(d/2-.189),h-.061,w-.462,.093,.072,cove);
  }
  if(slat)for(let u=-w*.5+.339;u<w/2-.312;u+=.16)
    f.box(u,0,h-.089,.067,d-.522,.101,k.reeds);
  const cols=Math.max(2,Math.floor(w/1.127));
  for(let j=0;j<cols;j++)for(const m of side){
    const x=w*((j+.5)/cols-.5);
    f.disk(x,d*.251*m,3.339,.144,.159,edge,12);
    f.disk(x,d*.251*m,3.327,.101,.027,lit,12);
  }
  f.box(0,0,h-.089,Math.min(2.411,w*.55),.251,.141,iron);
  for(let i=-2;i<=2;i++)f.box(0,.047*i,h-.113,Math.min(2.26,w*.517),.028,.073,brushed);
}

function register(f,x,v,y){
  f.box(x,v,y,.322,.203,.036,iron);
  f.box(x,v-.012,y+.033,.116,.095,.223,brushed);
  f.box(x,v,y+.126,.373,.091,.258,iron);
  f.box(x,v+.049,y+.157,.341,.036,.193,0x829197);
  f.box(x,v+.071,y+.279,.296,.017,.037,0xb0cac7);
  f.box(x,v-.143,y+.251,.462,.071,.31,blackened);
  f.box(x,v-.196,y+.283,.394,.022,.254,0x62808a);
  f.box(x+.347,v+.031,y+.022,.173,.204,.13,iron);
  f.box(x+.347,v+.031,y+.151,.133,.14,.018,brushed);
}

function armchair(k,f,x,z,colour,occupied=false){
  const {K}=k;
  contact(K,f,x,z,1.235,1.096,.024);
  for(const m of side){
    f.box(x+.244*m,z,.061,.044,.549,.058,silver);
    f.box(x+.244*m,z,.108,.047,.091,.319,brass);
    f.box(x+.315*m,z,.403,.084,.557,.213,colour);
  }
  f.box(x,z,.36,.665,.598,.092,iron,true);
  f.box(x,z+.023,.44,.604,.596,.119,colour);
  f.box(x,z-.263,.487,.687,.136,.442,colour);
  f.box(x,z-.241,.912,.683,.142,.074,colour);
  if(occupied){
    const p=f.at(x,z+.023);
    K.person(p.x,.037,p.z,{rotY:p.rotY,sit:true,shirt:0x824e45,pants:0x393939,outfit:'blouse'});
  }
}

function reception(k,f,w,depth,face,top,surface,offset=0){
  contact(k.K,f,0,0,w*1.222,depth*1.935,.022);
  f.box(0,0,.017,w-.129,depth-.072,.196,bronze,true);
  f.box(0,0,.139,w,depth,top-.211,face,true);
  f.box(0,0,top-.077,w+.143,depth+.115,.071,surface);
  f.box(0,depth*.5+.034,top-.118,w-.077,.046,.029,cove);
  for(const x of side){
    f.box(x*(w/2-.074),depth*.5+.021,.159,.037,.036,top-.273,brass);
    f.box(x*(w/2-.042),0,top-.112,.043,depth+.073,.036,gold);
  }
  register(f,w*.17+offset,-depth*.038,top-.004);
}

function clinics(k){
  const {K,frame,W,N,S,E,detail,client}=k;
  const d=frontage(k,-4.401,10.25,'u',4.788,'센트럴연세치과',0x346368,2,{frost:true});
  const m=frontage(k,44.075,20,'v',8.923,'미앤미의원',plum,1.92,{frost:true,letterW:5.12});
  // A backlit band reads through the frosted window at sitting eye-height.
  for(const n of side){
    d.box(n*1.704,.102,1.37,.97,.094,.041,silver);
    m.box(n*2.675,.122,1.37,2.887,.069,.044,gold);
  }
  detail('센트럴연세치과 · 접수창과 대기석',-8.972,7.882,-4.393,12.621,()=>{
    const f=frame(-6.664,10.25,W),desk=frame(-6.972,9.631,W);
    ceiling(k,f,4.489,4.367,silver);
    f.box(0,0,.005,4.588,4.423,.011,tile);
    const back=frame(-8.793,10.244,W);
    back.box(0,0,0,4.589,.162,3.458,k.limestone);
    back.box(-.446,.166,.077,3.631,.183,2.886,0x395961);
    back.box(-.446,.266,1.151,3.526,.151,1.516,ice);
    back.box(-.446,.352,1.216,3.436,.065,1.381,0xe5eee5);
    back.sign('센트럴연세치과',-.446,.396,1.985,2.946,.279,'#264f51');
    for(const y of [1.094,2.687]){
      back.box(-.441,.316,y,3.633,.287,.088,silver);
      back.box(-.441,.456,y+.061,3.49,.104,.035,cove);
    }
    back.box(1.771,.236,.018,.789,.234,2.623,0x36555c,true);
    back.box(1.758,.358,.185,.729,.094,2.341,0x8da09e);
    back.box(1.526,.439,.824,.044,.083,.533,silver);
    reception(k,desk,2.487,.812,0x81aba8,1.005,porcelain,-.728);
    desk.box(0,.451,.37,1.886,.033,.33,0xe4efe7);
    desk.sign('접수',0,.481,.529,1.473,.184,'#306064');
    for(let i=0;i<3;i++)desk.box(.811+i*.028,.026,1.008+i*.046,.472,.242,.042,i===2?0xc8dede:ivory);
    client(-7.801,9.824,W-.248,0xbfdacd,'blouse');
    const seats=frame(-5.943,12.057,N);
    for(const x of [-.755,0,.755])armchair(k,seats,x,0,0x608995,x===-.755);
    seats.box(0,-.394,1.158,2.573,.116,.956,0x42656d);
    seats.box(0,-.319,1.211,2.46,.091,.835,pale);
    seats.sign('센트럴연세치과',0,-.244,1.619,2.09,.201,'#315b61',{bold:false});
    vessel(K,desk,-.943,0,1.006,.114,.193,profile,0x8e8273);
    leafSpray(K,desk,k.rod,-.943,0,1.19,.323);
    const niche=frame(-6.737,8.056,S);
    niche.box(0,0,.088,4.192,.129,.964,ice);
    niche.box(0,.024,1.046,4.12,.147,.054,silver);
    for(const x of [-1.457,-.348,.752]){
      niche.box(x,.053,1.438,.966,.173,1.158,0x42656d);
      niche.box(x,.142,1.479,.881,.086,1.064,pale);
      for(let i=0;i<5;i++){
        const h=.528-.226*Math.abs(Math.cos(i*1.514+x));
        niche.box(x+(i-2)*.128,.191,1.968-h*.5,.102,.044,h,i%2?0x87a8a0:0x4f777c);
      }
    }
  });
  detail('미앤미의원 · 리셉션과 양쪽 대기실',39.688,14.661,48.534,19.96,()=>{
    const f=frame(44.07,17.316,S);
    ceiling(k,f,8.584,5.106,brass);
    f.box(0,0,.005,8.711,5.198,.012,k.limestone);
    const back=frame(44.075,14.882,S);
    back.box(0,0,.015,8.645,.224,3.396,k.reeds);
    back.box(0,.121,.132,4.712,.231,3.208,porcelain);
    back.box(0,.286,.327,4.415,.178,2.897,k.limestone);
    back.box(0,.409,1.543,3.628,.166,.912,plum);
    shopSign(K,'미앤미의원',44.075,15.398,1.999,3.539,.646,'v');
    back.box(0,.38,.279,4.734,.42,.097,plum);
    for(const n of side){
      back.box(n*2.276,.348,.232,.119,.143,2.84,brass);
      back.box(n*2.276,.446,.264,.057,.054,2.712,lit);
      back.box(n*3.446,.156,.011,1.383,.268,2.679,plum,true);
      back.box(n*3.427,.352,.031,1.259,.151,2.524,0x8c6663);
      back.box(n*3.162,.447,1.024,.042,.119,.534,trim);
      const q=frame(44.075+n*3.86,17.398,n===1?E:W);
      for(let j=-1;j<=1;j++)armchair(k,q,.816*j,0,n===1?0xba9d8c:0xb29988,j===0&&n===1);
      q.box(0,-.387,1.337,3.076,.143,1.291,brass);
      q.box(0,-.281,1.409,2.93,.123,1.154,0xecd6bf);
      for(let j=-3;j<=3;j++){
        const x=.368*j;
        q.disk(x,-.182,1.704,.115,.586,j%2===0?plum:trim,12);
        q.disk(x,-.189,2.269,.062,.202,0xb79975,10);
      }
      for(const a of [-1,1]){
        const p=frame(44.075+n*3.063,17.465+a*1.374,S);
        p.disk(0,0,.018,.255,.431,k.limestone,14,true);
        p.disk(0,0,.446,.262,.041,brass);
        p.disk(0,0,.485,.189,.025,0x584636);
        leafSpray(K,p,k.rod,0,0,.498,.67);
      }
    }
    const desk=frame(44.078,16.95,S);
    reception(k,desk,3.569,.792,k.reeds,1.048,porcelain,-1.473);
    desk.box(0,.428,.219,3.344,.135,.612,0xeee3da);
    desk.box(0,.514,.249,3.203,.089,.547,k.limestone);
    desk.sign('접수  ·  안내',0,.592,.54,2.422,.178,'#6f474b');
    client(43.641,16.064,S-.195,0x63545d,'suit');
    const grille=frame(44.056,16.892,S);
    grille.box(0,0,3.296,4.789,.785,.149,brass);
    for(let j=-2;j<=2;j++){
      const x=.822*j,y=2.514+.241*(j%2);
      grille.disk(x,0,y,.019,3.318-y,iron,10);
      grille.disk(x,0,y-.117,.106,.161,trim,12);
      grille.disk(x,0,y-.226,.147,.117,cove,14);
    }
  });
}

// One strip atlas, eight unbranded pack designs. Labels have their own
// UVs so the glass, lids and cartons can be batched by the kit.
const packPaint=[0x93372d,0xf1e4c2,0x38614d,0xcc8729,0x83a4b0,0x325d8b,0xdfdbbd,0x693424];
export function packaging(K){
  return K.texture('famStationCartons',512,256,(g,w,h)=>{
    const names=['라면','우유','녹차','감귤','생수','탄산수','두유','커피'];
    const paper=['#ffce55','#376598','#edd4a6','#fcf7df','#f2fafb','#c8ebef','#548261','#f7e0c2'];
    for(let i=0;i<names.length;i++){
      g.save();
      g.translate((i%4)*128,Math.floor(i/4)*128);
      g.fillStyle='#'+packPaint[i].toString(16);g.fillRect(0,0,128,128);
      g.fillStyle=paper[i];g.fillRect(5,8,118,3);g.fillRect(6,116,116,4);
      g.font='bold '+(i===5?36:48)+'px "Apple SD Gothic Neo",sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(names[i],64,56,117);
      g.fillStyle=paper[i];g.beginPath();g.arc(43,97,7,0,2*Math.PI);g.fill();
      g.fillRect(59,90,36,3);g.fillRect(59,99,29,3);
      g.restore();
    }
  },[1,1]);
}

export function drinks(k,f,labels,cold=false,start=0){
  const a=f.at(0).rotY,n=[Math.sin(a),0,Math.cos(a)];
  const label=(type,x,z,h,w,d)=>{
    const x0=type%4*.25+.009,y0=type>=4?.009:.509;
    k.K.quad(labels,[f.xyz(x-w/2,z,h),f.xyz(x+w/2,z,h),
      f.xyz(x+w/2,z,h+d),f.xyz(x-w/2,z,h+d)],n,
      [[x0,y0],[x0+.232,y0],[x0+.232,y0+.482],[x0,y0+.482]]);
  };
  const rows=cold?5:4,count=cold?7:21,dx=(cold?.14:.171);
  for(let i=0;i<rows;i++){
    const y=.331+i*.362;
    for(let j=0;j<count;j++){
      const x=dx*(j-(count-1)*.5),z=.023+.006*((i+j+start)%3);
      const clr=(Math.floor(j/(cold?4:5))+start+2*i)%(cold?6:8)+(cold?1:0);
      const h=.182+.034*(clr%3);
      if(cold&&clr>1&&clr!==6){
        const r=.048+.004*(clr%2);
        f.disk(x,z,y,r,h,packPaint[clr],8);
        f.disk(x,z,y+h,.032,.045,clr===4?0xf4f5e6:packPaint[clr],8);
        f.disk(x,z,y+h+.039,.024,.032,clr%2?0xf0ece1:0x294b70,8);
        label(clr,x,z+r+.002,y+.046,.092,.088);
      }else{
        const w=cold?.113:.157,height=h+(i%2)*.032;
        f.box(x,z,y,w,.151,height,packPaint[clr]);
        label(clr,x,z+.078,y+.015,w*.967,height-.022);
        if(clr===6||clr===1){
          f.box(x,z,y+height,w-.011,.106,.019,pale);
          f.box(x,z,y+height+.017,w-.014,.038,.028,ice);
        }else if(clr===0||clr===7){
          f.box(x,z,y+height,w+.01,.164,.024,0xdbb883);
        }
      }
    }
  }
}

function groceries(k){
  const {K,frame,W,S,N,detail}=k,yellow=0xf4b720;
  const entrance=frontage(k,-4.401,16.325,'u',7.334,'emart24',iron,2,{letterW:4.84});
  for(const y of [2.531,3.137])entrance.box(0,.189,y,7.212,.048,.048,yellow);
  for(const x of side)entrance.box(x*2.358,.084,.71,2.528,.029,.036,yellow);
  detail('이마트24 · 커피 코너와 냉장 진열대',-8.947,12.689,-4.395,19.962,()=>{
    const f=frame(-6.71,16.325,W);
    ceiling(k,f,7.073,4.334,brushed);
    f.box(0,0,.007,7.154,4.394,.012,tile);
    const desk=frame(-6.66,16.605,W);
    reception(k,desk,2.37,.68,iron,1.003,porcelain,.369);
    k.client(-7.474,16.695,W-.121,0x4a4845,'shirt');
    desk.box(0,.366,.254,2.223,.048,.448,blackened);
    desk.box(0,.389,.641,2.231,.033,.072,yellow);
    desk.sign('계산대',0,.419,.454,1.966,.195);
    // The hand-off bay is on the far left of the register. The coffee
    // sample is rendered by the existing interactive merchandise system.
    desk.box(-.879,0,1.002,.483,.431,.715,iron);
    desk.box(-.879,.203,1.168,.432,.077,.418,brushed);
    desk.box(-.879,.244,1.428,.376,.059,.134,0x302624);
    desk.box(-.879,.061,1.715,.412,.294,.179,0x765c42);
    desk.box(-.879,.012,1.893,.423,.406,.046,iron);
    for(const m of side)desk.disk(-.876+.099*m,.25,1.044,.066,.154,ivory,12);
    for(const m of side){
      const q=frame(-6.648,16.325+m*3.252,m===1?N:S);
      q.box(0,-.143,.009,3.896,.167,2.109,iron,true);
      q.box(0,.019,.025,3.887,.448,.259,iron,true);
      q.box(0,-.051,1.826,3.87,.347,.412,iron);
      q.box(0,.127,1.9,3.77,.058,.239,m===1?0x436048:0x7d3826);
      q.sign(m===1?'과자  ·  유음료':'커피  ·  간편식',0,.164,2.019,3.427,.174);
      for(const n of side)q.box(n*1.903,.011,.079,.067,.411,2.112,brushed);
      for(let i=0;i<5;i++){
        const y=.26+i*.362;
        q.box(0,.018,y,3.828,.396,.07,0xe6dfd1);
        q.box(0,.225,y+.022,3.823,.029,.047,0xcdbb91);
        q.box(0,.17,y-.025,3.713,.051,.03,lit);
        for(let j=0;j<6;j++)q.box((j-2.5)*.608,.243,y+.019,.233,.016,.048,pale);
      }
    }
    for(let j=-2;j<3;j++){
      const col=frame(-8.567,16.325+j*1.131,W);
      col.box(0,-.188,.063,1.119,.276,2.608,blackened,true);
      col.box(0,.015,.033,1.11,.471,.227,iron,true);
      col.box(0,.032,2.081,1.12,.436,.492,brushed);
      col.box(0,.264,2.185,1.055,.065,.336,iron);
      col.box(0,.303,2.441,1.051,.044,.045,yellow);
      col.box(0,.203,.246,1.074,.02,1.862,k.glass);
      col.box(.411,.253,.92,.034,.079,.835,brushed);
      for(const m of side){
        col.box(m*.544,.071,.232,.043,.309,1.886,brushed);
        col.box(m*.503,.121,.312,.031,.053,1.701,lit);
      }
      for(const y of [.151,2.141])col.box(0,.297,y,1.065,.044,.039,brushed);
      for(let n=0;n<6;n++){
        col.box(0,.046,.273+n*.362,1.017,.271,.052,ivory);
        col.box(0,.176,.263+n*.362,1.059,.049,.066,brushed);
      }
    }
    for(const m of side){
      const q=frame(-6.834,16.326+1.664*m,W);
      q.box(0,0,3.093,2.787,.311,.15,iron);
      for(const a of side)q.box(0,a*.07,3.069,2.678,.092,.041,lit);
    }
  });
  detail('이마트24 · 냉장 음료와 포장 식품',-8.816,12.819,-4.64,19.85,()=>{
    const labels=packaging(K);
    for(let j=-2;j<=2;j++)drinks(k,frame(-8.567,16.325+j*1.131,W),labels,true,j+2);
    drinks(k,frame(-6.648,13.073,S),labels);
    drinks(k,frame(-6.648,19.577,N),labels,false,2);
  },true);
}


// Loose-cut flowers stand on individual stems. Each head is tilted away
// from the vase centre, with a visible calyx and overlapping bent petals.
export function arrangement(k,f,x,z,h,colour,size=.65,seed=0){
  const point=(u,v,y)=>f.xyz(x+u*size,z+v*size,h+y*size);
  const rot=f.at(0).rotY;
  const petals=[0xf2ece2,0xfdc5b5,0xce5746,0xdda250,0xc56786,0xf2d15e,0xed9385];
  for(let i=0;i<17;i++){
    const a=i*2.4+seed*.537;
    const rad=.026+.453*Math.sqrt(i/17),dx=Math.cos(a)*rad,dz=Math.sin(a)*rad;
    const t=.91-rad*.51+Math.cos(a*3)*.103;
    const q=point(dx,dz,t);
    k.rod(point(.17*dx,.17*dz,-.063),q,.011*size,i%2?0x486445:0x667535);
    const head=petals[(colour+(i%4===0?1:0))%petals.length];
    const diameter=.094+.031*Math.cos(a*3.1)**2;
    for(let j=0;j<6;j++){
      const b=j*Math.PI/3+a;
      const p=(angle,r,y)=>{
        const u=Math.cos(angle)*r*diameter,v=Math.sin(angle)*r*diameter;
        return point(dx+u,dz+v,t+y*diameter-(u*dx+v*dz)*2.23);
      };
      const coords=[q,p(b-.58,.667,.357),p(b,1.03,.607),p(b+.58,.701,.227)];
      const c=1/Math.sqrt(1+rad*rad);
      k.K.quad(head,coords,[c*Math.cos(a-rot)*rad,c,c*Math.sin(a-rot)*rad]);
      k.K.quad(j%3?head:0xb37977,coords,[-c*Math.cos(a-rot)*rad,-c,-c*Math.sin(a-rot)*rad]);
    }
    f.disk(x+dx*size,z+dz*size,h+t*size,.035*size,.048*size,i%3?0xb78343:0xeeb547,6);
  }
}

function florist(k){
  const {K,frame,N,detail}=k;
  const front=frontage(k,20,23.72,'-v',4.789,'M플라워샵',0x3e3434,1.92);
  for(const n of side)front.box(n*1.682,-.104,2.04,1.334,.033,.027,brass);
  const groups=[];
  for(const n of side)for(let j=0;j<3;j++)
    groups.push([20+1.739*n,24.211+.787*j,j+n*3+3,.132+.149*((2*j+(n===1?1:0))%3)]);
  detail('M플라워샵 · 포장대와 쇼윈도 화기',17.648,23.719,22.344,26.846,()=>{
    const f=frame(20,25.311,N),back=frame(20,26.681,N);
    ceiling(k,f,4.458,2.899,brass,true);
    f.box(0,0,.011,4.583,2.967,.011,k.limestone);
    const counter=frame(20,25.641,N);
    reception(k,counter,2.388,.526,k.reeds,1.006,porcelain,.328);
    k.client(20.283,26.223,N-.166,0x9e796a,'blouse');
    counter.box(0,.311,.124,2.279,.071,.093,trim);
    for(const x of [-.995,-.765,-.535]){
      counter.disk(x,0,1.014,.084,.159,x<-.81?0xa35441:0xb89b7f);
      counter.disk(x,0,1.147,.089,.045,brass);
      for(const n of side)k.rod(counter.xyz(x,0,1.15),counter.xyz(x+.061*n,.033*n,1.342),.024,iron);
    }
    for(const n of side){
      const sidewall=frame(20+2.221*n,25.262,n===-1?k.W:k.E);
      sidewall.box(0,0,.037,2.771,.137,3.331,k.reeds);
      sidewall.box(0,.077,.119,2.658,.128,3.154,0x445345);
      for(const x of [-.824,0,.824]){
        sidewall.box(x,.146,1.323,.717,.08,1.509,trim);
        sidewall.box(x,.194,1.369,.639,.04,1.422,pale);
        vessel(K,sidewall,x,.248,1.378,.119,.466,profile,x>0?0x976c5d:0x61756b,10);
        leafSpray(K,sidewall,k.rod,x,.261,1.814,.771);
        sidewall.box(x,.221,1.338,.576,.269,.052,brass);
      }
      sidewall.box(0,.198,2.954,2.67,.183,.095,brass);
      sidewall.box(0,.222,2.929,2.404,.099,.032,cove);
    }
    // Paper rolls on open bronze saddles replace the solid brown back.
    back.box(0,0,.012,4.448,.154,3.355,k.reeds);
    back.box(0,.091,1.543,3.027,.135,.958,0x433630);
    back.box(0,.162,1.617,2.911,.111,.807,stone);
    shopSign(K,'M플라워샵',20,26.451,2.028,2.815,.741,'-v');
    for(const n of side){
      const x=n*1.813;
      for(const off of side)back.box(x+off*.29,.123,.201,.038,.253,2.836,brass);
      for(let j=0;j<7;j++){
        const y=.984+.274*j;
        back.box(x,.128,y,.609,.25,.036,trim);
        k.rod(back.xyz(x-.253,.148,y+.122),back.xyz(x+.253,.148,y+.122),.133,
          [0xf5ebda,0xe8cfc5,0xd1978b,0xf2e4bd,0xe9c6a6,0xc0ccd4,0xa2ac89][(j+(n<0?0:4))%7]);
      }
      const p=frame(20+.819*n,25.189,N);
      p.disk(0,0,2.36,.015,1.03,brass,10);
      vessel(K,p,0,0,2.262,.212,.212,[[1,0],[.855,.18],[.26,.84],[.203,1]],brass);
      p.disk(0,0,2.228,.152,.073,lit);
    }
    for(const [u,v,i,base] of groups){
      const g=frame(u,v,N);
      contact(K,g,0,0,1.29,1.069);
      g.disk(0,0,.024,.299,base,brass,18,true);
      g.disk(0,0,.021+base,.321,.061,k.limestone,18);
      vessel(K,g,0,0,base+.081,.244,.432,profile,[sage,porcelain,0x6d6062][i%3],16);
      g.disk(0,0,base+.489,.133,.026,0x493e31,12);
      g.disk(0,0,base+.446,.159,.026,gold,16);
      leafSpray(K,g,k.rod,0,0,base+.492,.657);
    }
  });
  detail('M플라워샵 · 생화 진열',17.674,23.768,22.356,26.36,()=>{
    for(const [u,v,i,base] of groups)arrangement(k,frame(u,v,N),0,0,base+.506,i,.769,i);
    const hanging=frame(20,24.071,N);
    for(const n of side){
      const x=n*1.689;
      vessel(K,hanging,x,0,1.842,.154,.201,bowl,0xc49a70);
      leafSpray(K,hanging,k.rod,x,0,2.011,.416);
      for(const m of side)
        k.rod(hanging.xyz(x,0,2.642),hanging.xyz(x+.131*m,.019*m,1.958),.012,trim);
    }
  },true);
}

function washrooms(k){
  const {K,frame,W,detail}=k;
  frontage(k,-4.401,5.61,'u',4.468,'화장실',0x434b49,2,{privateWall:true});
  detail('파미에스테이션 · 화장실 앞 세면대',-8.91,3.439,-4.421,7.783,()=>{
    const room=frame(-6.713,5.61,W),wall=frame(-6.462,5.61,W);
    ceiling(k,room,4.158,4.314,silver);
    room.box(0,0,.008,4.253,4.399,.009,tile);
    wall.box(0,0,.011,1.951,.217,3.449,k.limestone,true);
    wall.box(0,.091,.04,1.967,.148,.17,slate);
    wall.box(0,.11,1.275,1.932,.218,.701,0x505650);
    wall.box(0,.179,1.914,1.893,.132,.04,lit);
    for(const m of side){
      wall.box(m*.924,.12,.158,.067,.174,3.216,silver);
      wall.sign(m===-1?'←  여자':'남자  →',m*.465,.231,1.609,.755,.191);
    }
    wall.box(0,.218,1.412,.021,.028,.383,brushed);
    const wash=frame(-8.576,5.612,W);
    wash.box(0,-.208,.012,4.19,.201,3.427,ice);
    wash.box(0,.047,.278,3.967,.527,.51,slate,true);
    wash.box(0,.071,.767,4.053,.59,.079,porcelain);
    wash.box(0,-.068,1.266,3.96,.103,1.137,silver);
    for(const x of [-1.434,-.478,.478,1.434]){
      wash.box(x,.012,1.328,.865,.067,.993,0x98a9a5);
      wash.box(x,.029,2.319,.866,.098,.051,lit);
      wash.box(x,-.121,.81,.072,.081,.274,silver);
      wash.box(x,0,1.048,.068,.28,.058,brushed);
      vessel(K,wash,x,.121,.851,.236,.132,bowl,porcelain);
    }
  });
}

export function buildRearRooms(k){
  clinics(k);
  groceries(k);
  florist(k);
  washrooms(k);
}

export {frontage,ceiling,register,reception};

