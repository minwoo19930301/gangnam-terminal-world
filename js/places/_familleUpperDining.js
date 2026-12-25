// D4 / D5. The gallery opens north into two separate kitchens, with
// the south sidewalk under the red cotton awnings. All points in metres.
import {bayFrame,bronze,gold,brushed,opal,blackened,walnut,leafSpray,contact} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';
import {fixtureLight,brothPot,plateStudy} from './_familleRearTables.js';
import {placeKervanCase,placeKervanLamp,placeKervanMeal,placeKervanWindow} from '../../assets/models/kervan/model.js';

const m2=[-1,1],pi=Math.PI,red=0xb53830,paint=0xf3eadd;
const ink={color:0x232222,gloss:.219},timber={tex:'wood',color:0x5c3424,scale:[1.13,1.69]};
const brass={color:0xb99b62,gloss:.589},steel={color:0x737271,gloss:.571};
const clay={color:0xab5a38,gloss:.221},pine={color:0x416553,gloss:.185};
const lacquer={color:0x296561,gloss:.416},teal={color:0x358c8b,gloss:.394};
const milk={color:0xefede3,gloss:.52},toffee={tex:'wood',color:0xa06a3d,scale:[1.232,1.39]};
const white={tex:'emit',color:0xfff8e2},amber={tex:'emit',color:0xffcc90};
const potProfile=[[.686,0],[.688,.109],[.881,.33],[.948,.888],[1,.91],[1,.99],[.896,1],[.86,.843]];
const glassProfile=[[.492,0],[.795,.044],[.899,.168],[.972,.512],[1,.963],[.951,.994],[.854,.994],[.798,.461],[.674,.097]];
const bottleProfile=[[.791,0],[.984,.045],[.977,.57],[.853,.714],[.399,.785],[.302,.926],[.41,.948],[.409,1]];

// Place a worker and a matching storefront action at a single point.
// Only the storefront name is shown. The existing games catalog supplies
// the selectable meals and owns the product models.
function service(k,title,u,v,rot,shirt,r=1.84){
  const [x,z]=k.P(u,v);
  k.K.interact({x,y:5,z,r,shop:title,floor:'2F',label:title+' 직원에게 메뉴 문의'});
  k.detail(title+' · 식당가 안내대',u-.62,v-.566,u+.62,v+.577,
    ()=>k.client(u,v,rot,shirt,'shirt'),{visualOnly:true});
}
function shop(k,title,points,description){
  k.K.zone({name:title,floor:'2F',priority:22,sub:description,poly:k.rect(...points),y0:4.92,y1:9.42});
}

function planter(k,f,x,z,y,r,h,green=clay,s=1){
  vessel(k.K,f,x,z,y,r,h,potProfile,green,14);
  f.disk(x,z,y+h*.83,r*.901,.034,0x413326);
  leafSpray(k.K,f,k.rod,x,z,y+h*.864,s);
}
function tumbler(f,x,z,y,h=.106){
  f.disk(x,z,y,.036,h,steel,10);
  f.disk(x,z,y+h,.038,.007,brushed,10);
  f.disk(x,z,y+h+.006,.031,.003,ink,10);
}
function setup(f,x,z,y,side=1){
  tumbler(f,x,z,y);
  f.box(x+.083*side,z,y+.001,.101,.163,.009,paint);
  for(const dx of [.079,.096])f.box(x+dx*side,z,y+.008,.009,.224,.011,timber);
}

function bowlSeasoning(f,x,z,y){
  f.box(x,z,y,.259,.137,.023,timber);
  f.box(x,z,y+.021,.247,.119,.018,walnut);
  for(const i of [-1,0,1]){
    const u=x+.076*i;
    f.disk(u,z,y+.037,.033,.079,[0x8d4b2a,0xbd833b,0xc44a2b][i+1],8);
    f.disk(u,z,y+.108,.038,.012,brushed,8);
    f.disk(u,z,y+.12,.027,.015,steel,8);
    f.disk(u,z,y+.135,.008,.017,ink,7);
  }
}

// Wood chairs face across the table. The same orientation sets both
// the sling back and the seated visitor instead of mirroring only one.
function chair(k,f,x,z,r,painted,shirt,outfit='knit',open=false){
  const p=f.at(x,z);
  const s=bayFrame(k.K,p.x,p.z,5,r);
  contact(k.K,s,0,0,.678,.692,.023);
  for(const m of m2){
    for(const n of m2)k.rod(s.xyz(m*.183,n*.172,.022),s.xyz(m*.138,n*.137,.439),.034,painted);
    k.rod(s.xyz(m*.158,-.148,.431),s.xyz(m*.176,-.198,.872),.044,painted);
  }
  s.box(0,0,.401,.393,.392,.053,painted);
  s.box(0,.019,.449,.372,.344,.049,open?0xcaa37b:0x844938);
  if(open){
    for(let i=-2;i<=2;i++)s.box(i*.065,-.19,.601,.017,.029,.225,painted);
    for(const h of [.58,.817])s.box(0,-.195,h,.39,.044,.047,painted);
  }else{
    s.box(0,-.186,.642,.357,.051,.143,painted);
    s.box(0,-.183,.782,.377,.068,.039,brass);
  }
  if(shirt)k.K.person(p.x,5.022,p.z,{rotY:r,shirt,pants:0x373735,sit:true,outfit});
}

function tablet(f,x,z,y){
  f.box(x,z,y,.126,.091,.017,steel);
  f.box(x,z,y+.019,.054,.057,.1,blackened);
  f.box(x,z,y+.073,.162,.026,.116,ink);
  f.box(x,z+.015,y+.083,.148,.006,.093,0xffe3ac);
  f.box(x-.039,z+.02,y+.095,.046,.006,.068,0xa66332);
  for(let i=0;i<3;i++)f.box(x+.029,z+.02,y+.104+i*.018,.069,.008,.007,0x484035);
  f.box(x,z-.015,y+.105,.053,.009,.047,brushed);
}

function floralCloth(k){
  // Block-print textile, a staggered repeat rather than a row of identical placemats.
  return k.K.texture('famSoiFloral',256,256,(g,w,h)=>{
    const dot=(x,y,a,b,t,c)=>{
      g.beginPath();g.ellipse(x,y,a,b,t,0,2*pi);g.fillStyle=c;g.fill();
    };
    g.fillStyle='#ece4c9';g.fillRect(0,0,w,h);
    for(let j=0;j<16;j++){
      const y=8+j*16;
      g.fillStyle='#c9ac8866';g.fillRect(0,y,w,.81);g.fillRect(y,0,.81,h);
    }
    for(let r=-1;r<5;r++)for(let c=-1;c<5;c++){
      const x=c*64+24+r%2*32,y=r*64+29;
      for(const m of m2){
        dot(x+13*m,y-11*m,17,5.5,-.655,'#64846b');
        dot(x+7*m,y+8*m,12,5.8,.73,'#476957');
      }
      for(let j=0;j<5;j++){
        const a=j*pi*.4+r*.18;
        dot(x+8*Math.cos(a),y+8*Math.sin(a),8.6,6.5,a,(r+c)%2?'#c3654e':'#b44736');
      }
      dot(x,y,5.03,5.03,0,'#e7ab49');
      dot(x+28,y+19,3,3,0,'#8c4734');
    }
  },[.574,.574]);
}

function soiSeating(k){
  const {frame,S,E,W}=k;
  const fabric=floralCloth(k);
  const seats=[-13.576,-11.981,-10.388,-7.923,-6.353];
  for(const [r,v]of [13.199,14.535].entries())for(const [i,u]of seats.entries()){
    const f=frame(u,v),j=r*5+i;
    contact(k.K,f,0,0,1.062,1.008,.023);
    f.box(0,0,.023,.478,.461,.044,ink);
    f.disk(0,0,.064,.061,.644,blackened,8);
    f.box(0,0,.689,.592,.739,.069,timber,true);
    f.box(0,0,.75,.611,.75,.031,fabric);
    for(const m of m2){
      f.box(0,.367*m,.661,.606,.025,.102,fabric);
      f.box(.296*m,0,.658,.025,.733,.104,fabric);
    }
    bowlSeasoning(f,0,-.274,.781);
    tablet(f,.012,.28,.781);
    const left=[0x555354,null,0x9c5842,null,0xa29a7c,0x53363a,null,0x5d7277,0x7c7769,null][j];
    const right=[0x8a5d4d,null,0x485359,0x417563,0x625549,0x868770,null,0x754753,null,null][j];
    for(const s of m2){
      const shirt=s===1?right:left;
      const dir=s<0?E:W;
      chair(k,f,s*.55,0,dir,0x45342c,shirt,s<0?'knit':'blouse');
      if(shirt)brothPot(k,f,s*.146,0,.781,(j+s)%3?5:3,.739);
      tumbler(f,s*.213,-.25,.781,.117);
    }
    if(r===0)fixtureLight(k,f,0,0,2.351,.232,i%2?teal:0x982d24,3,i===0?3.273:4.174);
  }
}

function bottleShelf(k,f){
  // Every bottle and cap is a short batched cylinder. Only the front row
  // at eye level uses a separate neck, labels and shoulder silhouette.
  for(const y of [1.19,1.603]){
    f.box(0,.186,y,8.599,.354,.076,timber);
    f.box(0,.361,y+.021,8.62,.031,.05,brass);
    const lid=y+(.075);
    for(let j=0;j<36;j++){
      if(j%6===5)continue;
      const x=-4.061+j*.232;
      const col=[0x395438,0x466a47,0x3a6045,0x195440,0x735944][j%5];
      const h=.247+.027*(j%3);
      f.disk(x,.24,lid,.048,h*.678,col,7);
      f.disk(x,.24,lid+h*.674,.025,h*.32,col,7);
      f.disk(x,.24,lid+h*.968,.027,.016,j%2?brass:paint,7);
      f.disk(x,.24,lid+.037,.05,.094,j%3?0xead6b2:0xd29467,7);
    }
  }
  for(let i=0;i<7;i++){
    const x=-4.187+1.396*i;
    f.box(x,.121,.904,.054,.214,1.141,ink);
    for(const y of [1.197,1.609])k.rod(f.xyz(x,.142,y-.217),f.xyz(x,.318,y),.027,ink);
  }
}

function soiMenu(k){
  const f=k.frame(-10.067,11.934),w=8.669;
  f.box(0,0,.001,w,.128,1.018,k.reeds);
  f.box(0,.164,.966,w,.491,.084,brass);
  f.box(0,.174,1.029,w+.015,.539,.057,k.limestone);
  bottleShelf(k,f);
  const names=['소이연남','소고기 국수','똠얌 쌀국수','쏨땀','뽀삐아','소고기 국수','쏨땀','소이연남'];
  for(const [i,n]of names.entries()){
    const x=(i-3.5)*1.047;
    f.box(x,.051,2.087,.976,.134,.988,timber);
    f.box(x,.129,2.119,.917,.067,.928,brass);
    f.box(x,.164,2.143,.873,.042,.879,[lacquer,clay,0x6d7a48,0xa24042][i%4]);
    if(i!==0&&i!==7){
      plateStudy(k,f,[0,5,3,1,6,5,1][i],x,.203,2.689,.565);
      f.sign(n,x,.212,2.271,.758,.133,'#fff2d8',{pxPerM:296});
    }else{
      f.sign(['S O I','Y E O N N A M'],x,.206,2.712,.776,.346,'#ffe7b9',{pxPerM:321});
      f.sign(n,x,.211,2.357,.729,.222,'#f5db9f',{pxPerM:328});
    }
  }
  f.box(0,.303,3.063,w,.629,.151,timber);
  f.box(0,.527,3.027,w-.224,.111,.048,opal);
  f.box(0,.605,2.996,w,.076,.078,gold);
  for(const x of [-3.856,-1.363,1.132,3.745])planter(k,f,x,.321,3.206,.156,.199,paint,.63);
}


function soiBar(k,at,w,stoolSet){
  const f=k.frame(at,15.965);
  contact(k.K,f,0,0,w+.875,1.666);
  f.box(0,0,.035,w-.14,.64,.929,k.reeds,true);
  f.box(0,.028,.051,w,.664,.145,timber);
  f.box(0,.339,.161,w,.048,.084,brass);
  f.box(0,-.004,.896,w+.036,.689,.111,timber);
  f.box(0,0,.981,w+.119,.782,.075,0x39332b);
  f.box(0,.196,1.046,w+.064,.395,.019,walnut);
  for(const m of m2)f.box(m*(w*.5-.037),.307,.047,.072,.164,.857,bronze);
  f.box(0,.523,.31,w-.04,.041,.043,brushed);
  for(const m of m2)k.rod(f.xyz(m*w*.396,.314,.187),f.xyz(m*w*.396,.523,.31),.032,brushed);
  for(const [j,x] of stoolSet.entries()){
    contact(k.K,f,x,.719,.732,.696);
    f.disk(x,.714,.021,.235,.041,ink,12);
    f.disk(x,.714,.061,.047,.657,blackened,9);
    f.disk(x,.714,.694,.193,.07,timber,12);
    f.disk(x,.714,.75,.204,.055,pine,12);
    for(const m of m2)k.rod(f.xyz(x+m*.129,.857,.697),f.xyz(x+m*.167,.948,1.017),.022,ink);
    f.box(x,.925,.943,.355,.063,.102,timber);
    if(j%3===0)brothPot(k,f,x,.188,1.064,5,.853);
    setup(f,x-.239,.214,1.064,-1);
  }
  if(w>2){
    bowlSeasoning(f,-.449,-.221,1.061);
    bowlSeasoning(f,.664,-.221,1.061);
    tablet(f,1.172,-.172,1.059);
    tablet(f,-1.39,-.175,1.059);
    const u=stoolSet[0];
    const p=f.at(u,.717);
    k.K.person(p.x,5.321,p.z,{sit:true,rotY:k.N,outfit:'stripe',shirt:0x83705b,pants:0x403936,h:1.692});
  }else tablet(f,.243,-.202,1.053);
}

function soiFlags(k){
  const f=k.frame(-10.96,17.704);
  f.box(0,0,3.38,3.237,.134,.648,0x423631);
  f.box(0,.041,3.421,3.134,.112,.587,0x262524);
  f.box(0,.114,3.417,3.116,.042,.036,bronze);
  f.sign('소 이 연 남',0,.116,3.726,2.682,.452,'#ff92bb',{pxPerM:262});
  f.box(0,.019,3.249,4.537,.051,.082,gold);
  const labels=['S O I','소','이','연','남','SOI'];
  for (const [i,title]of labels.entries()){
    const u=(i-2.5)*.623;
    for(const m of m2)f.box(u+m*.191,.024,3.144,.062,.037,.162,0xe9cf91);
    f.sign(title,u,.057,2.901,.578,.561,'#262923',{pxPerM:265,
      box:.016,boxMat:blackened,bg:['#e1aa57','#f5e08a','#ca839d','#77c0b5','#ccb46e','#a3ae67'][i]});
    f.box(u,.031,2.599,.57,.029,.027,walnut);
  }
  for(const m of m2)f.box(m*1.372,0,3.959,.034,.047,.359,bronze);
}

function lockers(k){
  const f=k.frame(-5.783,15.689,k.E);
  f.box(0,0,.041,1.996,.359,1.172,ink,true);
  f.box(0,.004,1.206,2.026,.407,.057,k.limestone);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=(i-1.5)*.489,y=.107+.539*j;
    f.box(x,.18,y,.464,.047,.512,(i+j)%2?0xe6dcc3:0x44423e);
    f.box(x-.157,.217,y+.25,.034,.052,.146,brushed);
    f.box(x+.132,.216,y+.378,.116,.031,.077,bronze);
    for(let s=0;s<3;s++)f.box(x,.211,y+.066+s*.027,.143,.012,.015,ink);
  }
  for (const x of [-.649,.692])planter(k,f,x,0,1.249,.138,.186,teal,.609);
  for(let i=0;i<3;i++)f.box(-.266,.034,1.258+.067*i,.395,.261,.059,i%2?0xa46140:0xe5d2ae);
  f.box(.236,0,1.255,.135,.16,.328,blackened);
  f.box(.233,.098,1.398,.076,.018,.113,brushed);
}

export function soi(k){
  // The map pin belongs at the photographed D4 entrance, facing the
  // opening in the iron rail on the restaurant side of the gallery.
  const [x,z]=k.P(-8.394,18.868),[tx,tz]=k.P(-9.847,16.16);
  k.K.spawn({name:'소이연남 파미에스테이션점 입구',place:'famille',floor:'2F',
    mapDestination:true,poiIds:[12079247767],x,y:5,z,yaw:Math.atan2(x-tx,z-tz)});
  shop(k,'소이연남',[-14.579,11.891,-5.582,17.837],'파미에스테이션 · 태국 요리');
  service(k,'소이연남',-11.12,15.276,k.S,0x4a5147,1.934);
  k.detail('소이연남 · 식탁보와 테이블 주문',-14.576,11.92,-5.53,15.308,()=>soiSeating(k));
  k.detail('소이연남 · 녹색 병 진열 선반과 메뉴',-14.44,11.83,-5.49,12.803,()=>soiMenu(k),{visualOnly:true});
  k.detail('소이연남 · 바 좌석과 사물함',-14.555,14.622,-5.536,17.905,()=>{
    soiBar(k,-11.219,3.154,[-1.14,-.303,.572,1.207]);
    soiBar(k,-6.834,1.092,[.189]);
    lockers(k);soiFlags(k);
  });
}

function kilim(k){
  return k.K.texture('famWovenKilim',192,192,(g,w,h)=>{
    const diamond=(x,y,r,col)=>{
      g.fillStyle=col;g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y-r);
      g.lineTo(x+r,y);g.lineTo(x,y+r);g.closePath();g.fill();
    };
    g.fillStyle='#477975';g.fillRect(0,0,w,h);
    for(let i=0;i<=2;i++)for(let j=0;j<=2;j++){
      const x=i*96,y=j*96;
      for (const [r,c]of [[45,'#efe4ce'],[39,'#ba7940'],[28,'#762e20'],[19,'#dfbc7a'],[9,'#334859']])
        diamond(x,y,r,c);
      for (const [r,c]of [[39,'#efe4ce'],[34,'#426173'],[22,'#3b857c'],[14,'#e9cc92'],[8,'#834635']])
        diamond(x+48,y+48,r,c);
    }
  },[.644,.644]);
}

function tea(k,f,x,z,y){
  f.disk(x,z,y,.069,.012,0xe6dcc5);
  vessel(k.K,f,x,z,y+.012,.035,.077,glassProfile,0x8c3717,9);
  f.disk(x,z,y+.079,.034,.019,0x4f1d11,9);
  f.disk(x,z,y+.095,.039,.003,brass,9);
  f.box(x+.044,z,y+.013,.008,.111,.012,brushed);
}

function flatbread(k,f,x,z,y,sz=1){
  f.disk(x,z,y,.17*sz,.013,0xddd2ba);
  f.disk(x,z,y+.011,.143*sz,.021,0xba6930,14);
  f.disk(x,z,y+.03,.139*sz,.009,0xe7bb6b,14);
  for(let i=0;i<11;i++){
    const n=i*2.4,r=.013*(10-i*.69);
    f.disk(x+Math.cos(n)*r*sz,z+Math.sin(n)*r*sz,y+.036,.018*sz,.006,[0x985723,0xae692f,0xc98647][i%3],6);
  }
}

function kervanTables(k,cloth){
  const {K,S,N,frame}=k;
  const shirts=[0x48414e,0x8a6e57,0x6d7d77,0xb68a62,0x675543];
  for(const [row,v]of [13.377,14.998].entries())for(const [col,u]of [-4.531,-2.429,-.26,2.233].entries()){
    // North table tongues stop in front of the oven's 35 cm sill.
    // The west side leaves an aisle into the glazed lookout.
    const f=frame(u,v);
    contact(K,f,0,.003,1.447,1.274);
    f.box(0,0,.013,.665,.482,.062,ink);
    f.disk(0,0,.075,.069,.651,bronze,10);
    f.box(0,0,.683,1.043,.614,.069,timber,true);
    f.box(0,0,.747,1.088,.644,.033,toffee);
    f.box(0,0,.778,.521,.645,.005,cloth);
    for(const m of m2)f.box(0,.322*m,.748,.52,.009,.034,cloth);
    if(row===1&&col===2){
      placeKervanMeal(K,f.xyz(0,0,.786),N);
    }else{
      tea(k,f,-.263,-.173,.782);
      if((row+col)%2===0)flatbread(k,f,.048,.022,.782,.974);
      if(col===1)brothPot(k,f,.072,.018,.782,3,.718);
      setup(f,.379,-.116,.782,-1);
      f.box(.367,.156,.782,.184,.111,.078,timber);
      f.box(.367,.156,.833,.136,.038,.084,paint);
    }
    const left=shirts[(row*3+col)%5],right=shirts[(row*2+col+3)%5];
    // Adjacent chairs share only 53 cm between their centers. Alternate
    // occupied sides of the shared row instead of overlapping shoulders.
    const seatA=row===0?col!==1:col%2===1;
    const seatB=row===0?col%2===0:col!==0;
    chair(k,f,0,-.546,S,0x53473b,seatA?left:null,col%2?'blouse':'stripe');
    chair(k,f,0,.546,N,0x53473b,seatB?right:null,row?'shirt':'cardigan');
    fixtureLight(k,f,0,0,2.344,.143,[teal,red,brass][(row+col)%3],2,4.081);
  }
}


function ovenBay(k,tiles){
  const {K,frame,N}=k;
  const f=frame(-.9,12.3);
  placeKervanWindow(K,f.xyz(0,0,.003),N);
  // Keep the full Blender opening, window band and oven visible. Tile
  // reveals to each side start outside the 4.2 m kitchen model.
  for(const m of m2){
    const x=m*3.149;
    f.box(x,-.275,.023,2.041,.153,2.878,k.reeds);
    f.box(x,-.143,.181,1.884,.108,2.616,brass);
    f.box(x,-.073,.213,1.788,.117,2.539,tiles);
    f.box(x,-.013,.414,1.491,.06,2.111,0xe5cba2);
    f.box(x,.024,.441,1.434,.061,2.049,lacquer);
    for(const y of [.83,1.597,2.358]){
      f.box(x,.129,y,1.559,.307,.051,timber);
      f.box(x,.277,y,.041+1.52,.028,.071,brass);
      f.box(x,.161,y-.034,1.332,.086,.031,opal);
      if(y<2)for (let i=-2;i<=2;i++){
        const tall=i%2===0,shade=i===0?brass:i%2?milk:clay;
        vessel(K,f,x+.266*i,.159,y+.055,.096,tall?.303:.209,
          [[.61,0],[.592,.079],[.972,.446],[.96,.704],[.577,.844],[.436,1]],shade,9);
        if(tall)f.disk(x+.266*i,.159,y+.342,.05,.049,brass,8);
      }
    }
    f.box(2.14*m,-.157,.017,.143,.45,3.021,timber);
  }
  f.box(0,-.247,2.714,4.203,.311,.299,tiles);
  f.box(0,-.112,2.674,4.247,.095,.058,brass);
  f.box(0,-.122,3.026,8.777,.616,.181,0x4f3227);
  f.box(0,.17,3.163,8.773,.063,.039,brass);
  f.box(0,.12,2.979,8.521,.121,.062,opal);
  f.box(0,-.056,3.22,8.713,.39,.905,tiles);
  for(let i=-5;i<=5;i++){
    f.box(i*.8,.089,3.234,.049,.204,.949,timber);
    f.box(i*.8,.172,3.868,.077,.098,.163,gold);
  }
}

function confectionery(k){
  const {K,N,E,frame,rod}=k,f=frame(-3.7,16.25);
  placeKervanCase(K,f.xyz(0,0,0),N);
  contact(K,f,0,0,4.106,1.729);
  const footprint=k.rect(-5.45,15.725,-1.95,16.775);
  K.phys.addPolyWalls(footprint,5,5.95,.02,'famille');
  f.sign('PİŞMANİYE',1.33,.367,.936,.53,.066,'#ebce8c',{pxPerM:450});
  for(const [x,v,title]of [[1.49,.37,'PİŞMANİYE'],[.98,.37,'LOKUM'],[.45,.40,'BAKLAVA']]){
    f.sign(title,x,-v+.01,.966,.27,.051,'#2e5847',{pxPerM:800});
  }
  // Hang every existing lantern from the black street truss. The braided
  // cable above the sculpted chain extends only to the underside.
  for(const [i,u] of [-4.8,-3.7,-2.6].entries()){
    const z=15.733,y=i===1?2.587:2.82;
    const p=frame(u,z);
    placeKervanLamp(K,p.xyz(0,0,y),N+i*.28);
    p.box(0,0,y+.536,.016,.016,4.146-y-.536,bronze);
    p.disk(0,0,4.057,.119,.119,ink,10);
  }
  f.box(0,-.517,4.149,3.455,.25,.179,timber);
  f.box(0,-.511,4.13,3.331,.27,.019,brass);
  const placard=frame(-3.117,17.192,E);
  placard.box(0,0,2.609,1.142,.133,.838,bronze);
  placard.box(0,0,2.655,1.067,.157,.739,0x483322);
  placard.sign('KERVAN',0,.088,3.076,.893,.168,'#f7e4b8',{pxPerM:300});
  const q=frame(-3.117,17.192,k.W);
  q.sign('KERVAN',0,.088,3.076,.893,.168,'#f7e4b8',{pxPerM:300});
  for(const m of m2){
    placard.box(.401*m,0,3.446,.023,.022,.125,bronze);
    rod(placard.xyz(.401*m,0,3.555),placard.xyz(-.31,0,3.648),.033,bronze);
    placard.box(0,.075,3.012+m*.298,.94,.031,.021,brass);
  }
  rod(f.xyz(-1.798,.969,3.544),f.xyz(1.81,.969,3.544),.055,gold);
  for(const x of [-1.72,-.628,.652,1.722]){
    f.box(x,.968,3.544,.032,.031,.619,bronze);
  }
}

function kervanHost(k,tiles){
  const f=k.frame(-1.015,16.593);
  contact(k.K,f,0,0,2.01,1.451);
  f.box(0,0,.035,1.384,.587,.965,k.reeds,true);
  f.box(0,.291,.165,1.207,.037,.689,tiles);
  f.box(0,.314,.287,.939,.046,.425,0x473325);
  f.sign('K E R V A N',0,.342,.515,.821,.139,'#f4ca8d',{pxPerM:365});
  for(const h of [.071,.847])f.box(0,.018,h,1.463,.641,.048,brass);
  f.box(0,0,.976,1.494,.711,.084,k.limestone);
  tablet(f,.315,-.028,1.062);
  for(let i=0;i<4;i++)f.box(-.117,.093,1.06+i*.022,.217,.324,.02,i%2?0x3c554b:0xb68447);
  planter(k,f,-.493,-.026,1.06,.098,.144,teal,.41);
}

export function kervan(k){
  const tiles=kilim(k);
  shop(k,'케르반 레스토랑',[-5.483,11.859,4.073,17.843],'파미에스테이션 · 튀르키예 요리');
  service(k,'케르반 레스토랑',-1.138,15.964,k.S,0x355050,1.894);
  k.detail('케르반 · 주방 타일과 램프',-5.446,11.797,3.594,12.711,()=>ovenBay(k,tiles),{visualOnly:true});
  k.detail('케르반 · 여덟 상과 터키식 홍차',-5.34,12.596,3.237,15.782,()=>kervanTables(k,tiles));
  k.detail('케르반 · 제과 진열대와 카운터',-5.45,15.536,-.17,17.896,()=>{
    confectionery(k);kervanHost(k,tiles);
  });
}


function streetTruss(k,a,b,v){
  const length=b-a,n=Math.ceil(length/1.367),pitch=length/n;
  const f=k.frame((a+b)*.5,v,k.N);
  const lower=3.6,higher=4.175;
  for(const h of [lower,higher]){
    f.box(0,0,h,length,.205,.091,ink);
    f.box(0,0,h-.025,length,.221,.041,blackened);
    if(h===lower)f.box(0,0,h-.055,length-.152,.042,.036,bronze);
  }
  for(let i=0;i<n;i++){
    const x=-length*.5+pitch*i;
    for(const d of [-.083,.083]){
      const p=f.xyz(x,d,i%2?lower:higher),q=f.xyz(x+pitch,d,i%2?higher:lower);
      k.rod(p,q,.065,ink);
    }
    f.box(x,0,lower,.051,.166,higher-lower,blackened);
    f.box(x,0,higher,.066,.105,.256,ink);
    if(i%2===0)f.box(x,0,lower-.082,.183,.266,.186,0x27231f);
  }
  f.box(length*.5,0,lower,.079,.226,higher-lower+.065,blackened);
}

function diningSoffit(k){
  // Tie both main chords to the actual covered passage. The longitudinal
  // truss at the restaurant edge and the shorter return stop at the bolt
  // pockets. Black battens continue across the shop aisles behind them.
  streetTruss(k,-13.966,7.986,17.503);
  streetTruss(k,-13.777,11.788,23.402);
  for(const [u0,v0,u1,v1] of [[-13.938,11.953,4.143,17.409],
    [4.161,13.002,8.432,17.409],[-13.959,17.554,8.448,21.312],
    [-13.926,21.347,-.44,24.978],[8.565,20.138,14.22,21.279]]){
    const n=Math.ceil((u1-u0)/.291),width=(u1-u0)/n,depth=v1-v0;
    const f=k.frame((u1+u0)*.5,(v0+v1)*.5,k.N);
    for(let j=0;j<n;j++){
      f.box((j-n*.5+.5)*width,0,4.231,.052,depth-.028,.166,j%5?0x32302e:0x443832);
    }
  }
  for(let j=0;j<8;j++){
    const u=-12.989+j*3.003;
    const f=k.frame(u,19.488);
    f.box(0,0,4.044,2.272,.22,.271,blackened);
    f.box(0,0,4.016,2.224,.186,.058,brushed);
    f.box(0,0,3.983,2.113,.144,.059,white);
    if(u<7.986){
      f.box(0,0,4.172,.073,3.617,.156,timber);
      f.box(0,2.35,4.164,.078,3.143,.181,blackened);
    }
  }
  for(const u of [-13.556,-8.416,-6.121,-4.494,-1.884,.742,3.266,5.958,7.336]){
    const f=k.frame(u,17.503);
    f.disk(0,0,3.087,.013,.48,bronze,8);
    f.disk(0,0,3.035,.046,.077,bronze,9);
    f.disk(0,0,3.003,.098,.05,gold,10);
    vessel(k.K,f,0,0,2.846,.072,.184,[[0,0],[.77,.14],[1,.49],[.933,.723],[.44,1]],opal,9);
    if(u<6&&u>-13.2){
      f.box(0,-.228,3.604,1.126,.282,.194,timber);
      planter(k,f,0,-.211,3.697,.182,.16,bronze,.508);
      leafSpray(k.K,f,k.rod,.358,-.207,3.698,.483);
      leafSpray(k.K,f,k.rod,-.318,-.144,3.698,.451);
    }
  }
}

function waitingWall(k){
  const {K,N,frame,client}=k;
  const long=frame(-7.298,25.044,N);
  long.box(0,0,.012,12.967,.161,1.127,k.reeds);
  long.box(0,.067,1.068,12.954,.166,.12,timber);
  long.box(0,.108,1.153,12.984,.175,.047,brass);
  long.box(0,.043,3.412,12.93,.196,.127,darkBrass);
  long.box(0,.12,3.357,12.746,.112,.056,opal);
  long.box(0,.136,.063,12.904,.104,.149,blackened);
  for(let i=0;i<3;i++){
    const u=-11.65+4.299*i;
    const f=frame(u,24.829,N);
    contact(K,f,0,.338,3.966,1.213,.027);
    f.box(0,.325,.047,2.867,.543,.355,timber,true);
    f.box(0,.023,.447,2.88,.167,.528,0x676e58);
    f.box(0,.322,.413,2.851,.586,.088,0x71785e);
    f.box(0,.573,.346,2.905,.075,.063,brass);
    for(let j=-4;j<=4;j++)f.box(j*.3,.116,.544,.017,.037,.361,0x515a48);
    for(const m of m2){
      f.box(1.38*m,.337,.209,.086,.618,.379,timber);
      f.box(1.38*m,.34,.574,.087,.593,.069,brass);
      f.box(1.457*m,0,1.258,.081,.094,2.113,bronze);
    }
    // Engraved botanical leaves alternate with copper plates. These
    // decorative panels are not additional unsupported storefronts.
    f.box(0,-.024,1.42,2.638,.138,1.745,timber);
    f.box(0,.052,1.462,2.516,.081,1.639,brass);
    f.box(0,.111,1.489,2.438,.072,1.588,[0x354735,0x763b2b,0x294643][i]);
    for(let j=-2;j<=2;j++){
      const x=j*.388,z=.169;
      for(const sign of m2){
        const start=f.xyz(x,z,1.741),peak=f.xyz(x+.245*sign,z,2.294+.221*(j%2===0));
        const tip=f.xyz(x,z,2.84+.088*Math.cos(j*2.1));
        k.rod(start,peak,.016,gold);k.rod(peak,tip,.016,gold);
        for(let l=0;l<4;l++)k.rod(f.xyz(x,z,1.84+l*.173),
          f.xyz(x+(.098+.032*l)*sign,z,2.043+l*.165),.014,brass);
      }
      f.box(x,z,1.664,.012,.018,1.156,brass);
    }
    for(const sign of m2)fixtureLight(k,f,.833*sign,.293,3.019,.173,brass,0,4.154);
    if(i<2){
      const u2=u+2.161;
      const q=frame(u2,24.46,N);
      contact(K,q,0,0,1.348,1.352);
      q.disk(0,0,.017,.402,.604,blackened,12,true);
      planter(k,q,0,0,.041,.472,.765,0xd7c2a2,1.579);
    }
    if(i!==1)client(u+.568,24.466,N-.162,i?0xbb9562:0x526d6f,i?'cardigan':'suit',true);
  }
  client(-7.994,24.477,N+.236,0xa26a5e,'knit',true);
  client(-7.044,24.476,N-.161,0x69785e,'blouse',true);
}
const darkBrass={color:0x725640,gloss:.351};

// Interpret the two blank returns as a pair of shallow marquetry panels.
// The one by the bridge shows the pavilion dome, the other the trussed
// gallery. Both leave the full passage and the projection signs legible.
function stationFrieze(k,f,width,dome){
  const w=width,H=1.849,r=H*.279;
  const now=dome?0x385244:0x803d2b;
  f.box(0,-.05,.021,w+.192,.139,.783,k.reeds);
  f.box(0,.04,.014,w+.249,.141,.128,blackened);
  f.box(0,.034,.774,w+.238,.176,.061,brass);
  f.box(0,.014,.836,w+.18,.213,.094,timber);
  f.box(0,-.018,.914,w+.194,.143,H+.312,timber);
  f.box(0,.058,.968,w+.074,.058,H+.215,brass);
  f.box(0,.101,1.012,w,.069,H+.121,blackened);
  f.box(0,.143,1.039,w-.074,.039,H+.063,now);
  const rule=(a,b,h,t,d=.013,mat=gold,z=.179)=>k.rod(f.xyz(a,z,h),f.xyz(b,z,t),d,mat);
  function arch(x,y,r,depth=.021,paint=brass,h=r){
    for(let i=0;i<18;i++){
      const a=pi*i/18,b=pi*(i+1)/18;
      rule(x+r*Math.cos(a),x+r*Math.cos(b),y+h*Math.sin(a),y+h*Math.sin(b),depth,paint);
    }
  }
  // Brass outline, setback fluted jambs and pilasters.
  const a=w*.468,top=2.805;
  for(const m of m2){
    const x=(w+.302)*m*.5;
    f.box(x,0,.093,.159,.147,3.486,timber);
    f.box(x,.047,.207,.119,.115,3.068,brass);
    for(let j=-1;j<=1;j++)f.box(x+j*.032,.104,.296,.014,.022,2.84,bronze);
    for(const h of [.107,3.258])f.box(x,.082,h,.183,.188,.105,bronze);
    rule(a*m,a*m,1.177,top,.017);
  }
  for(const y of [1.177,1.361,1.425,top])rule(-a,a,y,y,.017);
  if(dome){
    const c=.59;
    for(const q of [1,.732,.37]) arch(0,2.028,c*q,.016,gold,c);
    for(let j=-6;j<=6;j++)rule(j*.094,j*.094,1.434,2.022,.017);
    for(const m of m2){
      const span=a-c-.09,x=(c+span*.5+.04)*m;
      for(const l of [1.957,2.013,2.125])rule((c+.034)*m,(a-.044)*m,l,l,.013);
      for(let j=0;j<4;j++){
        const u=x+span*.25*(j-1.5);
        arch(u,1.794,.102,.013,gold,.124);
        for(const d of [-.104,.104])rule(u+d,u+d,1.436,1.8,.012);
      }
    }
    for(const [d,y]of [[1.35,1.975],[1.35,2.03],[1.02,2.279],[.79,2.436],[.23,2.619],[.143,2.708]])rule(-d*.5,d*.5,y,y,.019);
    rule(0,0,2.6,2.733,.016);
  }else{
    const pitch=a*.593;
    for(let j=-1;j<2;j++){
      const c=pitch*j;
      for(const q of [.816,1])arch(c,2.149,pitch*.47*q,.017,gold,.479*q);
      for(let m=1;m<10;m++)rule(c,c+.46*pitch*Math.cos(m*pi*.1),2.142,2.14+.479*Math.sin(m*pi*.1),.011);
      for(const d of m2){
        const x=c+d*pitch*.465;
        rule(x,x,1.483,2.156,.032);
        for(const h of [2.116,2.172,1.517])rule(x-.059,x+.059,h,h,.027);
      }
      for(let i=-2;i<3;i++)rule(c+i*pitch*.143,c+i*pitch*.143,1.448,2.149,.014);
    }
    for(const h of [1.43,1.934,2.15])rule(-a+.074,a-.074,h,h,.018);
  }
  f.box(0,.084,3.066,w+.389,.253,.103,bronze);
  f.box(0,.187,3.022,w+.243,.086,.046,opal);
  f.box(0,.079,3.17,w+.471,.264,.069,brass);
  for(let j=-5;j<=5;j++)f.box(j*w*.095,.033,3.243,.081,.158,.115,timber);
  f.box(0,.081,3.352,w+.489,.234,.074,timber);
  for(const m of m2)fixtureLight(k,f,m*w*.345,.49,3.401,.152,brass,0,4.189);
}

export function diningStreet(k){
  k.detail('2층 식당가 · 황동 상감 아치',-13.997,21.241,-13.284,24.56,
    ()=>stationFrieze(k,k.frame(-13.861,22.901,k.W),2.727,false),{visualOnly:true});
  k.detail('2층 에스컬레이터 · 황동 상감 원형관',8.951,24.221,14.267,25.17,
    ()=>stationFrieze(k,k.frame(11.58,25.054,k.N),4.674,true),{visualOnly:true});
  k.detail('2층 식당가 · 검정 트러스와 조명',-14.14,11.875,14.176,25.17,()=>diningSoffit(k),{visualOnly:true});
  k.detail('2층 식당가 · 긴 대기석과 동판 장식',-13.999,23.146,-.687,25.17,()=>waitingWall(k));
}


function pizzaIllustrations(k){
  // Three pies on the ochre wall cards. No scanned menu text or external
  // media is baked in. The alternating toppings echo the menu models.
  return k.K.texture('famUpperPizzaCard',384,512,(g,w,h)=>{
    const rnd=k.K.rand(3924);
    const circle=(x,y,r,c,a=0,q=1)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*q,a,0,pi*2);g.fill();
    };
    g.fillStyle='#e1ae48';g.fillRect(0,0,w,h);
    for(let j=0;j<1643;j++)circle(rnd()*w,rnd()*h,rnd()*1.9,'rgba(255,238,148,.21)');
    for(const [i,[x,y,r]]of [[105,111,88],[263,232,103],[122,393,92]].entries()){
      circle(x+8,y+14,r+6,'#965f2c67');
      circle(x,y,r+7,'#ebe1ba');
      circle(x,y,r+2,'#b19e76');
      circle(x,y,r,'#8a4823');
      for(let j=0;j<36;j++){
        const a=j*pi/18;
        circle(x+Math.cos(a)*r*.858,y+Math.sin(a)*r*.858,r*(.114+rnd()*.081),
          ['#c98238','#dd9242','#bd692d','#e7a358'][j%4]);
      }
      circle(x,y,r*.825,i===1?'#e8b865':'#ab3924');
      for(let j=0;j<95;j++){
        const a=2.4*j,R=.718*r*Math.sqrt(rnd());
        const col=['#e6b55a','#cc7128','#f1cc76','#f1cc76','#fbe4b4'][j%5];
        circle(x+Math.cos(a)*R,y+Math.sin(a)*R,3+rnd()*14,col,a,.74);
      }
      for(let j=0;j<18;j++){
        const a=j*2.4,R=.698*r*Math.sqrt((j+1)/18);
        const col=i===1?(j%2?'#fff7ba':'#fccf74'):j%2?'#a33426':'#c4593c';
        circle(x+Math.cos(a)*R,y+Math.sin(a)*R,r*.135,col,a,i===1?.397:.772);
        circle(x+Math.sin(a)*R,y-Math.cos(a)*R,r*.082,j%2?'#4c633d':'#6e873e',a*.387,.57);
      }
      for(let j=0;j<41;j++){
        const a=j*2.4,R=.937*r*Math.sqrt((j+1)/41);
        circle(x+Math.cos(a)*R,y+Math.sin(a)*R,.89+rnd()*2.18,'#884427');
      }
    }
  });
}

function pizzaPlate(k,f,x,z,y,apple=false){
  const plate=milk;
  f.disk(x,z,y,.212,.014,plate,19);
  f.disk(x,z,y+.015,.183,.033,0xbb622d,18);
  f.disk(x,z,y+.045,.168,.014,0xe9b05d,18);
  f.disk(x,z,y+.054,.154,.016,apple?0xffdea5:0xbd4e32,18);
  for(let i=0;i<16;i++){
    const a=i*2.4,r=.133*Math.sqrt((i+1)/16);
    const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
    f.disk(px,pz,y+.071,.029,.01,apple?(i%2?paint:0xdc9e4d):i%2?0xffde9a:0x9c3527,7);
    f.box(px+.012,pz-.022,y+.078,.017,.024,.007,i%2?0x3e7a3c:0x709249);
  }
}

function awnings(k,f){
  const D=[.294,1.211,2.513],H=[3.075,2.858,2.573];
  const w=9.219,step=w/28;
  const sy=Math.sin(k.N),cy=Math.cos(k.N);
  for(let i=0;i<28;i++){
    const x0=i*step-w*.5,x1=x0+step,m=(i%2?paint:red);
    for(let s=0;s<2;s++){
      const d=D[s],h=H[s],end=D[s+1],drop=H[s+1];
      const slope=(drop-h)/(end-d);
      const norm=Math.hypot(1,slope);
      for(const n of m2){
        const A=(x,t,y)=>f.xyz(x,t,y+.008*n);
        k.K.quad(m,[A(x0,d,h),A(x0,end,drop),A(x1,end,drop),A(x1,d,h)],
          [-sy*slope*n/norm,n/norm,-cy*slope*n/norm]);
      }
    }
    // Six facets per scallop keep the edge soft at head height.
    for(let j=0;j<6;j++){
      const p=j*pi/6,q=p+pi/6;
      const h=a=>2.454-.091*Math.sin(a);
      const x=a=>x0+step*a/pi;
      for(const n of m2){
        const pt=(t,y)=>f.xyz(x(t),2.506+n*.012,y);
        k.K.quad(m,[pt(p,h(p)),pt(q,h(q)),pt(q,2.578),pt(p,2.578)],[sy*n,0,cy*n]);
      }
      k.rod(f.xyz(x(p),2.507,h(p)),f.xyz(x(q),2.507,h(q)),.013,0xe7c998);
    }
  }
  for(const x of [-4.56,-2.435,0,2.435,4.56]){
    k.rod(f.xyz(x,.25,2.469),f.xyz(x,2.447,2.484),.048,blackened);
    k.rod(f.xyz(x,.302,2.992),f.xyz(x,2.49,2.518),.054,brass);
    k.rod(f.xyz(x,.352,2.025),f.xyz(x,.981,2.477),.046,bronze);
  }
  f.box(0,2.461,2.464,9.134,.067,.058,bronze);
  f.box(0,2.458,2.432,8.998,.056,.039,opal);
  f.box(0,.228,3.018,w+.117,.236,.118,timber);
}

function ebtFascia(k,f){
  const poster=pizzaIllustrations(k);
  f.box(0,0,0,9.343,.155,3.924,0xe7d9be);
  f.box(0,.065,3.012,9.341,.207,.902,0xb33729);
  f.box(0,.238,3.036,9.383,.198,.084,brass);
  f.box(0,.191,3.178,9.363,.111,.621,0x90281f);
  f.box(0,.184,3.867,9.483,.219,.114,brass);
  f.box(0,.261,3.824,9.414,.186,.081,paint);
  for(const m of m2){
    f.box(m*2.821,.263,3.423,2.816,.063,.027,brass);
    f.box(m*2.821,.263,3.496,2.722,.064,.017,brass);
    f.box(m*4.336,.251,3.448,.186,.091,.05,paint);
    f.box(m*4.336,.252,3.39,.048,.092,.162,paint);
  }
  f.sign('ebt PIZZA',0,.264,3.474,2.633,.498,'#ffefdb',{pxPerM:291});
  for(const m of m2){
    const x=m*3.596;
    f.box(x,.164,.057,1.828,.152,2.894,0xd6c8aa);
    f.box(x,.231,.081,1.677,.123,2.747,0x493b32);
    f.box(x,.313,.25,1.521,.078,2.407,0x536961);
    f.box(x,.35,1.208,1.47,.032,.045,brass);
    f.box(x,.348,1.724,1.47,.035,.017,blackened);
    for(const n of m2)f.box(x+.38*n,.352,.27,.034,.029,2.363,0xac935b);
    f.box(x,.379,.273,1.476,.011,2.366,k.glass);
    f.box(x,.396,.707,1.102,.061,1.341,brass);
    f.box(x,.433,.748,1.023,.027,1.264,paint);
    f.face(poster,x,.45,.797,.934,1.163);
    f.box(x,.511,.622,1.779,.465,.105,0xede4cf);
    f.box(x,.387,.403,1.722,.224,.218,k.reeds);
    f.box(x,.539,2.117,1.181,.264,.083,blackened);
    f.box(x,.569,2.089,1.026,.123,.029,opal);
    f.box(m*4.56,.249,.032,.221,.447,3.024,0x8f3730);
    f.box(m*4.554,.454,.078,.148,.063,2.945,0xc3402e);
    for(const h of [.056,.292,2.301,2.557])f.box(m*4.56,.247,h,.3,.594,.077,gold);
  }
  for(const x of [-2.442,2.442]){
    f.box(x,.266,.03,.257,.376,2.998,0xaf3327);
    f.box(x,.43,.076,.154,.117,2.856,0xd95542);
    f.box(x,.481,.157,.081,.061,2.363,brass);
    for(const h of [.062,.213,2.411])f.box(x,.269,h,.329,.473,.088,brass);
  }
}


function serviceWindow(k,f){
  // Three small recessed bays. Keep the counter open front to back at
  // each side so a player can actually get to the server.
  const ceramic=k.K.texture('famTerracottaTile',192,128,(g,w,h)=>{
    g.fillStyle='#a99580';g.fillRect(0,0,w,h);
    for(let j=0;j<4;j++)for(let i=-1;i<3;i++){
      const x=i*64+j%2*32,y=j*32;
      g.fillStyle=['#fcf3d8','#f4ebd2','#eee3cb','#f9eccf'][(i+4+j*2)%4];
      g.fillRect(x+1,y+1,62,30);
      g.fillStyle='#fff3db';g.fillRect(x+2,y+2,59,1);
    }
  },[.783,.526]);
  f.box(0,.107,.059,4.595,.153,2.849,ceramic);
  f.box(0,.217,.023,4.549,.381,.864,k.reeds,true);
  f.box(0,.287,.842,4.573,.593,.093,k.limestone);
  f.box(0,.154,2.287,4.601,.178,.606,0xe8cca1);
  f.box(0,.348,2.462,4.606,.342,.272,0x89362a);
  for(const x of [-1.55,0,1.55]){
    f.box(x,.196,1.012,1.386,.122,1.324,timber);
    f.box(x,.226,1.062,1.329,.126,1.254,0x404943);
    f.box(x,.318,2.289,1.35,.181,.083,brass);
    f.box(x,.377,2.261,1.227,.096,.041,opal);
    if(x===0){
      f.box(0,.325,.943,1.357,.202,.413,bronze);
      f.box(0,.346,1.355,1.373,.131,.601,0x973821);
      f.box(0,.457,1.262,1.234,.106,.433,0x352f28);
      f.box(0,.449,1.212,1.393,.275,.063,k.limestone);
      f.box(0,.382,1.896,1.424,.249,.19,0xb44a37);
      f.box(0,.425,2.061,1.321,.142,.137,brushed);
      for(let i=0;i<11;i++){
        const t=pi*i/10;
        k.rod(f.xyz(.623*Math.cos(t),.481,1.53+.278*Math.sin(t)),
              f.xyz(.719*Math.cos(t),.481,1.53+.364*Math.sin(t)),.142,0xb9794a);
      }
      f.box(0,.512,1.296,1.158,.037,.049,amber);
      for(const x0 of [-.419,-.263,.238,.392,.454]){
        f.disk(x0,.514,1.331,.047,.078+.027*Math.cos(11*x0),0xee742e,8);
      }
      continue;
    }
    for(const y of [1.061,1.624]){
      f.box(x,.418,y,1.379,.306,.05,timber);
      f.box(x,.559,y+.014,1.397,.05,.042,brass);
      if((y<1.2)===(x>0)){
        for(let i=-2;i<=2;i++){
          const u=x+i*.233;
          vessel(k.K,f,u,.423,y+.056,.066,.317,bottleProfile,i%2?pine:0x75432d,8);
          f.disk(u,.423,y+.096,.068,.081,milk,8);
          f.disk(u,.423,y+.367,.031,.048,red,8);
        }
      }else{
        for(const u of [x-.389,x,x+.389])for(let j=0;j<7;j++)f.disk(u,.426,y+.055+j*.023,.134,.018,milk,10);
      }
    }
    planter(k,f,x,.431,2.357,.111,.169,0xa05039,.436);
  }
  f.box(0,.438,.005,4.614,1.191,.014,ceramic);
  f.box(0,1.234,.033,2.218,.573,.982,timber,true);
  f.box(0,1.459,.089,2.166,.184,.827,k.reeds);
  f.box(0,1.521,.062,2.286,.075,.121,gold);
  f.box(0,1.579,.246,1.517,.071,.542,red);
  f.box(0,1.613,.292,1.411,.044,.462,0xb93825);
  f.sign('ebt PIZZA',0,1.648,.549,1.189,.229,'#f7eddb',{pxPerM:362});
  f.box(0,1.25,.947,2.322,.755,.124,k.limestone);
  for(const m of m2)f.box(m*1.105,1.497,.021,.061,.137,.953,brass);
  tablet(f,-.481,1.377,1.073);
  pizzaPlate(k,f,.505,1.342,1.073);
  f.box(-.802,1.279,1.078,.223,.178,.153,0x2d302d);
  f.box(-.802,1.279,1.227,.174,.031,.042,paint);
}

function coffeeTable(k,f,x,z,idx){
  const q=f.at(x,z),r=bayFrame(k.K,q.x,q.z,5,k.N);
  contact(k.K,r,0,0,1.434,1.451,.033);
  r.disk(0,0,.024,.255,.043,ink,15);
  r.disk(0,0,.067,.052,.613,blackened,10);
  r.disk(0,0,.673,.196,.069,gold,12);
  r.disk(0,0,.705,.459,.054,brass,24,true);
  r.disk(0,0,.755,.452,.041,milk,24);
  const guest=idx===0?[0x765f53,0xc2936f]:[0x4a6767,null];
  for(const m of m2){
    chair(k,r,.713*m,0,m<0?k.W:k.E,paint,guest[m<0?0:1],m===1?'shirt':'knit',true);
    tumbler(r,.136*m,.316,.798);
  }
  pizzaPlate(k,r,0,.027,.797,idx===0);
  for(let i=0;i<3;i++)r.box(0,-.293,.799+i*.021,.198,.157,.018,i%2?0xe2b355:0xb95637);
  for(const m of m2)r.box(m*.368,-.037,.802,.014,.186,.009,brushed);
}

export function ebt(k){
  shop(k,'이비티 피자',[-.941,22.046,8.336,25.15],'파미에스테이션 · 이탈리안 피자');
  service(k,'이비티 피자',3.659,24.414,k.N,0x74352b,1.986);
  const f=k.frame(3.661,25.019,k.N);
  k.detail('이비티 피자 · 붉은 천 차양과 거리 창',-.967,22.415,8.353,25.139,()=>{
    ebtFascia(k,f);awnings(k,f);
  },{visualOnly:true});
  k.detail('이비티 피자 · 화덕과 서비스 카운터',1.305,23.41,6.016,25.123,()=>{
    serviceWindow(k,f);
  });
  k.detail('이비티 피자 · 흰 의자와 테라스 좌석',-.94,21.683,8.317,24.849,()=>{
    for(const [i,m] of m2.entries()){
      coffeeTable(k,f,m*2.964,1.799,i);
      const x=4.209*m;
      contact(k.K,f,x,1.388,1.089,1.123);
      f.disk(x,1.388,.036,.25,.548,red,11,true);
      planter(k,f,x,1.388,.055,.331,.64,paint,1.168);
      f.disk(x,1.388,.274,.262,.03,brass);
      for(const u of [4.198*m,1.811*m]){
        f.disk(u,2.907,.012,.156,.044,steel,12);
        f.disk(u,2.907,.044,.026,.889,brushed,8);
        f.disk(u,2.907,.929,.039,.058,gold,9);
      }
      f.box(m*3.003,2.907,.848,2.346,.023,.075,red);
    }
  });
  k.detail('식당가 · 거울빛 격자천장과 매입 전구',-.561,21.178,14.278,25.169,()=>{
    // The mirror look is approximated by warm and cool reflective panels
    // in separate cells. No second render pass on mobile GPUs.
    const mirrors=[0x8b8275,0x807465,0x9d917d,0x8c8276,0x806d5d];
    for(let i=0;i<14;i++)for(let j=0;j<4;j++){
      const x=-3.576+i*1.055,z=.536+j*.955;
      const panel={color:mirrors[(i*7+j*2)%mirrors.length],gloss:.765};
      f.box(x,z,4.17,1.023,.922,.087,panel);
      f.box(x,z,4.136,.979,.871,.044,panel);
      f.box(x+.514,z,4.079,.039,.953,.129,0x433932);
      f.box(x,z+.469,4.079,1.059,.039,.129,0x433932);
      if((i+j)%2===1){
        f.disk(x,z,4.077,.096,.075,brass,8);
        f.disk(x,z,4.022,.047,.074,blackened,8);
        vessel(k.K,f,x,z,3.895,.061,.142,[[0,0],[.778,.136],[1,.538],[.58,1]],opal,8);
      }
    }
  },{visualOnly:true});
}

