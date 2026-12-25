// BP4-2. The stair returns beside the stone counter. The short lower
// seating row looks at a moss wall; most of the chairs overlook the walk
// from the upper room. Heights and course widths are fitted, not surveyed.
import {blackened,brushed,bronze,gold,opal,walnut,contact} from './_familleCraft.js';
import {deckCup,deckPlant,deckRail,downlight,gardenWindow,wallWash} from './_familleDeck.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI,base=3.24,ceiling=6.35;
const iron={color:0x292824,gloss:.34},cream={tex:'concrete',color:0xefe7d5};
const teak={tex:'wood',color:0x79593e,scale:[1.54,1.54]};
const linen={tex:'concrete',color:0xc7b6a0};
const flank=50.9,end=58.96,back=.736,door=7.093;
const mid=(flank+end)/2,breadth=end-flank,depth=door-back;
const flight=[51.034,.888,53.676,5.205],turn=2.529;
const topS=51.696,lowS=53.014,split=52.355;
const frameDark={color:0x272521,gloss:.276};

// Staggered tuff with light and dark vesicles. The fascia and sill use a
// coarse cut, while a smaller, polished aggregate is used on the counter.
function finish(K){
  const rand=K.rand(678354);
  const lava=K.texture('famCafeOreum',576,384,(g,w,h)=>{
    g.fillStyle='#30322f';g.fillRect(0,0,w,h);
    for(let j=0;j<6;j++)for(let i=-1;i<3;i++){
      const x=i*192+j%2*96,y=j*64,v=74+Math.round(rand()*36);
      g.fillStyle='rgb('+v+','+(v-2)+','+(v-7)+')';
      g.fillRect(x+1,y+2,190,61);
      g.fillStyle='#d1c9bf55';g.fillRect(x+2,y+2,188,1.3);
      for(let n=0;n<361;n++){
        const a=x+rand()*189,b=y+rand()*60,r=.27+rand()**6*3.31;
        g.beginPath();g.arc(a,b+.83,r,0,pi*2);g.fillStyle='#dfd4c357';g.fill();
        g.beginPath();g.arc(a,b,r,0,pi*2);g.fillStyle='#1518139c';g.fill();
      }
    }
    for(let i=0;i<9850;i++){
      g.fillStyle=i%2?'#f3e2d13c':'#15141444';g.fillRect(rand()*w,rand()*h,rand()*1.56,rand()*1.73);
    }
  },[1.916,1.278]);
  const granite=K.texture('famCafeGranite',384,384,(g,w,h)=>{
    g.fillStyle='#a6a39a';g.fillRect(0,0,w,h);
    for(let i=0;i<44185;i++){
      g.fillStyle=['#585851ab','#efe5d98f','#f6f0e9d7','#303332a1','#34363265'][i%5];
      const r=.24+rand()**2*3;
      g.fillRect(rand()*w,rand()*h,r,r*.77);
    }
  },[.764,.764]);
  const moss=K.texture('famCafeMoss',384,384,(g,w,h)=>{
    g.fillStyle='#40502c';g.fillRect(0,0,w,h);
    for(let i=0;i<15400;i++){
      const x=rand()*w,y=rand()*h,c=Math.sin(x*.054+.43*Math.cos(y*.12))+Math.sin(y*.038-x*.02);
      const palette=c>.107?['#798044','#747940','#60643b','#97a04f']:['#415d36','#304527','#3e5832','#5d6e39'];
      g.fillStyle=palette[i%4];g.fillRect(x,y,.75+rand()*4.36,1.06+rand()*7.02);
      g.fillStyle='#aab570';g.fillRect(x,y,.39+rand(),.44+rand());
    }
  },[1.17,1.17]);
  return {lava:{tex:lava},granite:{tex:granite,gloss:.33},moss:{tex:moss}};
}

function stair(k,materials){
  const {K,P,Y,frame,rect}=k,[s0,v0,s1,v1]=flight;
  const finish={tex:'famille-plank',color:0x93795c,gloss:.22};
  const common={mat:finish,sideMat:materials.lava,nosing:bronze,w:1.24,railMat:iron,rails:true};
  K.stairs(...P(lowS,v1),...P(lowS,turn),{...common,ya:Y,yb:Y+base*.5});
  K.slab(rect(s0,v0,s1,turn),Y+base*.5,{mat:finish,under:cream,thick:.153});
  K.stairs(...P(topS,turn),...P(topS,v1),{...common,ya:Y+base*.5,yb:Y+base});
  const edge=frame(0,0);
  const half=base*.5,run=v1-turn;
  for(let i=0;i<10;i++){
    const t=i/10,v=turn+run*t,rise=half*(1+t);
    edge.box(split,v+run*.05,.007,.059,run*.1+.002,rise+.193,iron,true);
    edge.box(split,v+.091,rise+.146,.054,.041,.879,bronze);
  }
  k.beam(edge.xyz(split,turn,half+1.041),edge.xyz(split,v1,base+1.041),.096,teak);
  k.beam(edge.xyz(split,turn,half+.221),edge.xyz(split,v1,base+.221),.074,teak);
  edge.box(split,turn,.004,.081,.083,half+1.068,iron,true);
  edge.box(s1,(v1+v0)/2,0,.14,v1-v0,base-.104,cream,true);
  edge.box(topS,v1-.132,.007,1.25,.208,base-.082,materials.lava,true);
  edge.box((s0+s1)/2,turn-.062,.005,s1-s0,.108,base*.5-.034,iron,true);
  edge.box(topS,v1+.012,2.168,1.32,.082,.039,opal);
  edge.box(topS,v1+.065,2.576,1.31,.162,.293,iron);
  edge.sign('위층 좌석  ↗',topS,v1+.157,2.734,1.033,.164);
  deckRail(k,[split,v1],[s1,v1],base,iron,teak);
  deckRail(k,[s1,v1],[s1,v0],base,iron,teak);
  for(let j=0;j<3;j++)for(const [s,v,y] of [[s1-.081,v1-.252-.994*j,.368+.581*j],[s0+.011,turn+.441+.842*j,2.032+.506*j]]){
    edge.box(s,v,y,.041,.338,.073,blackened);
    edge.box(s+(s>52?-.022:.023),v,y+.019,.012,.272,.028,opal);
  }
}

function frontage(k,{lava}){
  const f=k.frame(0,door);
  const left=54.231,right=56.455;
  for(const [a,b,n] of [[flank+.162,left,3],[right,end-.158,2]]){
    f.box((a+b)/2,.017,.007,b-a,.207,.34,lava,true);
    gardenWindow(k,f,a,b,0,.321,2.536,n,frameDark);
    f.box((a+b)/2,.061,.337,b-a,.231,.053,bronze);
    for(let i=0;i<n;i++)f.box(a+(i+.5)*(b-a)/n,.027,1.167,(b-a)/n-.019,.039,.021,brushed);
  }
  f.box(mid,0,2.521,breadth,.43,.759,frameDark);
  f.box(mid,.144,2.53,breadth+.049,.38,.075,bronze);
  f.box(mid,.197,3.199,breadth+.065,.22,.128,iron);
  f.box(mid,.1,3.26,breadth+.02,.316,.201,lava);
  f.sign('RENDÉJA-VOUS',mid,.235,2.904,3.698,.396,'#f1e9d8',{font:'Georgia',weight:400});
  f.box(mid,.312,3.304,breadth+.187,.867,.071,iron);
  f.box(mid,.713,3.36,breadth+.192,.081,.118,brushed);
  f.box(mid,.671,3.277,breadth-.037,.077,.032,opal);
  f.box(mid,.001,3.444,breadth-.026,.195,.395,lava);
  gardenWindow(k,f,flank+.157,end-.157,0,3.779,6.254,6,frameDark);
  f.box(mid,0,5.842,breadth-.242,.109,.053,frameDark);
  for(const s of [flank+.071,end-.071]){
    f.box(s,0,.004,.264,.282,6.36,lava,true);
    f.box(s,.025,3.586,.299,.401,.217,iron);
  }
  for(const [s,m] of [[left,-1],[right,1]]){
    f.box(s,.042,0,.144,.235,2.559,iron,true);
    f.box(s+m*.423,.135,.014,.788,.04,2.464,k.glass);
    for(const a of [.075,.777])f.box(s+m*a,.139,.002,.058,.068,2.456,iron);
    for(const h of [.025,2.376])f.box(s+m*.429,.14,h,.794,.084,.089,iron);
    f.box(s+m*.19,.21,.739,.028,.046,.711,brushed);
  }
  f.box(mid,0,6.216,breadth+.2,.383,.246,frameDark);
  f.box(mid,0,6.461,breadth+.31,.449,.076,brushed);
  f.box(55.344,-.187,.019,2.026,.711,.014,iron);
  for(let i=0;i<12;i++)f.box(55.345,-.472+i*.051,.033,1.958,.019,.008,0x4a4640);
}


function bar(k,{granite,lava}){
  const f=k.frame(55.17,4.962),shelf=k.frame(55.361,1.283);
  contact(k.K,f,0,0,3.15,1.17,.029);
  f.box(0,0,.025,2.245,.536,.882,iron,true);
  for(let i=0;i<4;i++)f.box(-.884+i*.589,.239,.111,.584,.174,.744,granite);
  for(const x of [-1.158,1.158])f.box(x,0,.106,.095,.621,.784,granite);
  f.box(0,0,.867,2.433,.708,.076,granite);
  f.box(0,.294,.848,2.297,.031,.021,opal);
  f.box(0,.317,.422,1.91,.051,.22,iron);
  f.sign('RENDÉJA-VOUS',0,.349,.531,1.549,.154,'#f6efde');
  // Two goods models are supplied by the shop system. The right-hand end
  // of the counter remains available for the card reader and ticket press.
  f.box(.83,.063,.945,.245,.239,.037,blackened);
  f.box(.83,.063,.971,.053,.054,.147,brushed);
  f.box(.83,.066,1.071,.359,.083,.225,blackened);
  f.box(.83,.11,1.098,.319,.008,.172,0x96b4ac);
  f.sign('주문',.83,.118,1.19,.182,.077,'#203942');
  for(const [dx,dz] of [[.387,.063],[.526,.004]]){
    f.disk(dx,dz,.945,.063,.085,0xdfd4bd);
    for(let i=1;i<=8;i++)f.disk(dx,dz,.951+i*.013,.064,.008,0xe8e0d3,10);
    f.disk(dx,dz,1.052,.056,.007,0xc4b9a6);
  }
  f.box(-.964,-.013,.945,.289,.331,.115,walnut);
  for(let j=0;j<9;j++)f.box(-1.04+j*.022,.049,1.056,.013,.143,.095,j%2?0xefe8d8:0xe1dac8);

  shelf.box(0,0,.025,3.112,.72,.85,teak,true);
  shelf.box(0,.008,.853,3.22,.787,.068,granite);
  for(let j=-2;j<=2;j++){
    shelf.box(j*.606,.368,.092,.596,.044,.703,walnut);
    shelf.box(j*.606,.391,.744,.283,.043,.021,bronze);
  }
  for(const y of [1.65,2.101]){
    shelf.box(0,-.226,y,3.146,.321,.049,teak);
    shelf.box(0,-.089,y-.021,3.094,.034,.021,opal);
    for(let i=0;i<12;i++){
      const x=-1.381+i*.234,r=i%4?.077:.095;
      shelf.disk(x,-.16,y+.052,r,i%4?.171:.235,i%3===1?brushed:0xb69768,10);
      shelf.disk(x,-.16,y+(i%4?.222:.286),r+.003,.029,iron,10);
    }
  }
  // A two-group espresso machine. A separate hopper feeds the grinder.
  shelf.box(.478,.033,.925,1.054,.441,.068,blackened);
  shelf.box(.478,-.051,.979,1.054,.174,.371,brushed);
  shelf.box(.478,.001,1.275,1.061,.379,.164,brushed);
  for(const dx of [.239,.744]){
    shelf.disk(dx,.148,1.236,.073,.046,blackened,10);
    shelf.box(dx+.086,.152,1.239,.174,.043,.031,teak);
    shelf.box(dx,.208,1.372,.062,.023,.038,opal);
    deckCup(k,shelf,dx,.164,.996);
  }
  shelf.disk(-.42,.016,.927,.139,.313,iron,12);
  vessel(k.K,shelf,-.42,.016,1.239,.152,.204,[[.57,0],[.581,.21],[1,.623],[1,1]],0x704832);
  shelf.disk(-.42,.016,1.433,.156,.027,blackened);
  shelf.box(-1.19,-.009,.92,.533,.356,.424,lava);
  shelf.box(-1.19,.171,1.013,.452,.015,.251,blackened);
  shelf.sign(['제주 비자림 라떼','크림치즈 스콘'],-1.19,.187,1.131,.413,.172,'#f9ebc9');
}

function chair(k,s,v,h,angle,colour){
  const f=k.frame(s,v,h,k.R+angle);
  for(const m of [-1,1]){
    for(const n of [-1,1])k.beam(f.xyz(.201*m,.214*n,.021),f.xyz(.176*m,.158*n,.423),.038,teak);
    f.box(.201*m,-.193,.392,.044,.047,.419,teak);
  }
  f.box(0,0,.391,.452,.438,.074,colour,true);
  f.box(0,-.194,.712,.492,.062,.154,teak);
  contact(k.K,f,0,0,.83,.782,.026);
}
function cafeTable(k,s,v,h,tea=false){
  const f=k.frame(s,v,h);
  contact(k.K,f,0,0,.9,.92,.026);
  f.disk(0,0,.022,.219,.025,iron,12);
  f.disk(0,0,.037,.044,.636,bronze,10);
  f.disk(0,0,.672,.338,.058,teak,18,true);
  f.disk(0,0,.718,.344,.021,walnut,18);
  deckCup(k,f,-.119,.082,.741,tea);
  deckCup(k,f,.109,-.055,.741);
}

function wallMoss(k,f,x,z,h,w,height,moss){
  f.box(x,z,h,w,.066,height,iron);
  f.box(x,z+.047,h+.054,w-.107,.091,height-.109,moss);
  f.box(x,z+.119,h+height-.045,w+.031,.211,.061,teak);
  f.box(x,z+.154,h+height-.061,w-.124,.045,.018,opal);
  const rand=k.K.rand(1345);
  for(let i=0;i<134;i++){
    const a=x+(w-.279)*(rand()-.5),b=h+.169+rand()*(height-.338);
    const size=.043+rand()*.093;
    const p=f.at(a,z+.076);
    k.K.dome({...p,y:f.xyz(a,z,b)[1],rx:size,ry:size*.768,rz:size*.682,hemi:false,
      mat:{tex:moss.tex,color:i%3?0xb6ccb0:0xd2dfb0},seg:6,rings:4});
  }
}

function swingLights(k,y0,y1,s,v,r=.204){
  const f=k.frame(s,v);
  f.disk(0,0,y1-.035,.103,.035,iron,10);
  f.disk(0,0,y0+r*.576,.011,y1-y0-.017-r*.576,blackened,7);
  f.disk(0,0,y0+r*.429,.073,r*.327,bronze,9);
  vessel(k.K,f,0,0,y0,r,r*.62,[[.997,0],[1,.123],[.472,.742],[.323,1],[.223,.957]],teak);
  f.disk(0,0,y0-.016,r*.943,.047,opal);
}

function furnish(k,materials){
  const {frame,K,R}=k;
  bar(k,materials);
  artWalls(k,materials);
  // A restrained low bench and two small coffee tables at entry level.
  const f=frame(0,0);
  wallMoss(k,frame(58.794,3.91,0,R-pi/2),0,0,.759,5.519,2.033,materials.moss);
  f.box(58.293,3.813,.017,.576,4.463,.392,teak,true);
  f.box(58.294,3.813,.416,.613,4.47,.07,linen);
  f.box(58.503,3.813,.478,.131,4.47,.418,linen);
  for(const v of [2.409,4.363]){
    cafeTable(k,57.573,v,0,v>3);
    swingLights(k,1.97,base-.195,57.553,v);
  }
  k.person(58.245,2.436,0,-1.46,0x5f6b62,'cardigan');
  deckPlant(k,f,58.171,6.378,.022,.246,materials.granite);
  for(const s of [53.091,55.347,56.745])for(const v of [3.181,5.963])
    if(v>5.2||s>53.71)downlight(f,s,v,base-.183);
  for(const s of [54.656,55.606])swingLights(k,2.051,base-.176,s,4.924,.158);
  f.box(55.122,3.987,base-.231,2.83,.136,.053,bronze);
  // Window-facing benches and a continuous stone trough with live plants.
  const g=frame(0,0,base);
  for(const [z,m,tables] of [[1.458,1,[54.884,56.622,57.996]],[6.669,-1,[54.668,56.141,57.774]]]){
    const col=m>0?linen:0x8b6448;
    g.box(56.31,z,.011,4.48,.55,.379,teak,true);
    g.box(56.31,z,.388,4.546,.557,.085,col);
    g.box(56.31,z-.186*m,.433,4.547,.128,.433,col);
    for(const s of tables){
      cafeTable(k,s,z+m*.697,base,s<55);
      swingLights(k,base+2.066,ceiling-.092,s,z+m*.697,.18);
      if(m===1)chair(k,s,z+m*1.353,base,pi-.058,linen);
    }
  }
  k.person(54.829,1.517,base,-.026,0x8d6551,'knit');
  k.person(54.867,2.856,base,pi-.076,0x525851,'blouse');
  k.person(57.816,6.647,base,pi+.045,0x6e5b56,'shirt');
  k.person(56.126,6.623,base,pi-.233,0x354438,'cardigan');
  const trough=frame(58.593,4.12,base,R-pi/2);
  trough.box(0,0,.01,2.807,.414,.316,materials.lava,true);
  for(const [x,r,c] of [[-1.063,.15,0x936044],[-.609,.184,0x575847],[-.21,.13,0xccb692],[.31,.221,0x68412b],[.915,.162,0x867967],[1.26,.112,0xad8360]])
    deckPlant(k,trough,x,.014,.318,r,c);
  const wall=frame(56.34,back+.168,base);
  wallMoss(k,wall,0,0,.915,4.417,1.729,materials.moss);
  wall.box(0,.208,1.606,2.752,.089,.404,iron);
  wall.sign('Hommage to Jeju',0,.264,1.809,2.414,.273,'#eddfc6',{font:'Georgia',weight:400});
  for(const s of [52.142,54.533,57.225]){
    g.box(s,3.888,2.918,.119,5.793,.093,teak);
    for(const v of [2.026,4.114,6.147])downlight(g,s,v,2.922,.071);
  }
  for(const s of [53.612,55.213,56.816,58.396])g.box(s,4.027,2.959,.052,5.932,.062,walnut);
}


export function rendeja(k){
  const {frame,K,rect,Y,detail}=k;
  const mat=finish(K),area=[flank,back,end,door],foot=rect(...area);
  const f=frame(0,0);
  f.box(mid,back,0,breadth,.181,ceiling,cream,true);
  for(const s of [flank,end]){
    f.box(s,(back+door)/2,0,.183,depth,ceiling,cream,true);
    for(const h of [.063,base+.064])f.box(s,(back+door)/2,h,.224,depth,.093,teak);
    f.box(s,(back+door)/2,3.107,.211,depth,.141,mat.lava);
  }
  K.hpoly({tex:'famille-plank',color:0xc5ad92},foot,Y+.013,true,undefined,k.R);
  K.slab(foot,Y+base,{mat:{tex:'famille-plank',color:0xbd9f7d},under:cream,thick:.18,holes:[rect(...flight)]});
  K.slab(foot,Y+ceiling+.109,{mat:iron,under:cream,thick:.198});
  f.box(mid,back,ceiling,breadth+.14,.372,.143,frameDark);
  for(const s of [flank,end])f.box(s,(back+door)/2,ceiling,.258,depth,.147,frameDark);
  stair(k,mat);
  frontage(k,mat);
  // The upper room sits above the first slab encountered by the 4F
  // ambient probe. Limit its second volume to the actual ceiling.
  K.coveredLightWell(foot,Y+base-.062,Y+ceiling-.089);
  // This is a split level internal to the café. There is one sale counter
  // and one entrance from the public 4F walk.
  K.zone({name:'랑데자뷰',sub:'파미에가든 · 카페',floor:'4F',poly:foot,
    y0:Y-.063,y1:Y+ceiling-.043,priority:60});
  detail('랑데자뷰 · 화강암 주문대와 위층 창가 좌석',area,()=>furnish(k,mat),false,Y-.13,Y+ceiling);
}


// An interpretive view of a shore on Jeju, drawn in two related prints.
// Neither artwork nor the arrangement of the frames is a photographic copy.
function coastStudy(K,n){
  const random=K.rand(61855+n*1823);
  return K.texture('famRendejaCoast'+n,896,448,(g,w,h)=>{
    const bg=g.createLinearGradient(0,0,0,h);
    const ramp=n?['#d8b392','#f6e2b4','#d9bbc0','#879393','#657779']:['#a7bcc0','#ebe2c6','#f4d6b8','#8ba89f','#558284'];
    for(const [i,t] of [0,.414,.542,.544,1].entries())bg.addColorStop(t,ramp[i]);
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    const sun=n?664:247;
    g.beginPath();g.arc(sun,136,n?49:65,0,pi*2);g.fillStyle=n?'#f3dcc5':'#dc9274';g.fill();
    for(let i=0;i<88;i++){
      const a=random()*w,z=random()*211;
      g.fillStyle=i%3?'#fff5db24':'#ead7bd21';
      g.fillRect(a,z,random()*174,random()*9);
    }
    const crest=n?224:602;
    for(let i=0;i<6;i++){
      g.fillStyle=['#a1a595','#85928c','#758883','#657c6e','#4d645d','#374b44'][i];
      g.beginPath();g.moveTo(0,h*.544);
      const r=306-39*i,c=crest+(i%2?12:-31)*i;
      let noise=0;
      for(let x=0;x<=w;x+=2){
        noise=noise*.77+random()*2.4-1.2;
        const slope=(83-i*11)*Math.exp(-(((x-c)/r)**2));
        const tip=(34-i*4)*Math.exp(-(((x-c)/51)**4));
        g.lineTo(x,h*.546-slope-tip+noise+8*Math.cos(.017*x+i)+3*Math.sin(.052*x+i));
      }
      g.lineTo(w,h*.563);g.lineTo(0,h*.563);g.closePath();g.fill();
    }
    for(let i=0;i<1889;i++){
      const x=random()*w,z=h*(.562+random()*.437);
      g.fillStyle=['#316a7251','#fbefcf79','#fff7df6e','#9caea44d'][i%4];
      g.fillRect(x,z,.67+random()*32,.45+random()*1.7);
    }
    for(const m of [-1,1])for(let i=0;i<100;i++){
      const x=random()**2*w*.44,z=h-.0016*(x-w*.256)**2+random()*35;
      g.beginPath();g.ellipse(m>0?x:w-x,z,18+random()*56,11+random()*34,.13*m,0,pi*2);
      g.fillStyle=['#383f37','#53594b','#253f3a','#606555'][i%4];g.fill();
    }
    for(let i=0;i<39198;i++){
      g.fillStyle=i%2?'#5946271f':'#f8edd032';g.fillRect(random()*w,random()*h,.43+random()*1.5,.63+random()*2);
    }
  });
}

function artWalls(k,materials){
  const {K,R,frame}=k,wash=wallWash(K);
  function art(f,name,w,h,c){
    f.box(0,.018,c-h/2-.06,w+.125,.071,h+.12,teak);
    f.box(0,.057,c-h/2-.042,w+.084,.012,h+.084,0xeee5cc);
    f.face(name,0,.066,c-h/2,w,h);
    f.box(0,.1,c+h/2+.1,w*.676,.149,.048,bronze);
    f.box(0,.135,c+h/2+.084,w*.591,.057,.023,opal);
    f.face(wash,0,.074,c-h/2,w,h+.093);
  }
  const turnWall=frame(52.361,back+.094);
  turnWall.box(0,.031,1.632,2.717,.046,.699,materials.lava);
  turnWall.box(0,.075,2.26,2.652,.136,.079,teak);
  art(turnWall,coastStudy(K,0),2.197,1.119,3.115);
  const seats=frame(58.848,4.113,base,R-pi/2);
  art(seats,coastStudy(K,1),2.598,1.213,1.77);
  const wall=frame(flank+.101,3.957,base,R+pi/2);
  wall.box(0,.005,.011,5.699,.061,.837,materials.lava);
  wall.box(0,.049,.822,5.674,.124,.069,teak);
  for(let i=-3;i<=3;i++){
    wall.box(i*.718,.021,1.031,.664,.063,1.544,materials.granite);
    wall.box(i*.718,.059,1.073,.575,.038,1.449,materials.lava);
    wall.box(i*.718,.123,2.569,.596,.211,.041,bronze);
    wall.box(i*.718,.157,2.55,.371,.061,.022,opal);
    wall.face(wash,i*.718,.082,1.099,.553,1.421);
  }
  const panel=frame(53.749,2.819,0,R+pi/2);
  panel.box(0,.018,.078,3.796,.041,.733,materials.lava);
  panel.box(0,.048,.799,3.808,.083,.055,teak);
  panel.box(0,.025,1,3.289,.071,1.523,{tex:k.reeds,color:0xdcc5ab});
  panel.box(0,.071,1.303,1.671,.063,.911,teak);
  panel.sign(['제주 비자림 라떼','크림치즈 스콘'],0,.115,1.76,1.443,.582);
  for(let i=-1;i<=1;i++)panel.face(wash,i,.125,1.095,1.31,1.429);
}
