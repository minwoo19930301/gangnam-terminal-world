// Dining room fittings. Bowl studies for the menu boards share one 2:1
// swatch. No photographic pixels or remote resources are used at runtime.
import {bayFrame,bronze,gold,brushed,walnut,opal,contact} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const sides=[-1,1],pi=Math.PI;
const iron={color:0x34322d,gloss:.44},dark={tex:'wood',color:0x5f402d,scale:[1.3,1.8]};
const cup={color:0xf7f1e2,gloss:.66},nickel={color:0xaaa49c,gloss:.63};
const porcelain={color:0xe7e4d7,gloss:.59},jade={color:0x496863,gloss:.52};
const foods=[
  ['연어 포케','#6c8445','#e08664','#cfe171','#f2e5a9','#c48639','#3d5b29'],
  ['샐러드','#778447','#8aab54','#dc6a37','#e1cb6b','#b7d670','#daaf65'],
  ['가자미 미역국','#383526','#3b4527','#506334','#685d3c','#dec898','#a39168'],
  ['마라탕','#9e3817','#e6b584','#c0762f','#658135','#cc4931','#e5c784'],
  ['등심 샤브샤브','#79653b','#a65b4c','#b45a45','#679936','#ded293','#887042'],
  ['로스편채','#977647','#c97e71','#ad4d3b','#94aa53','#e2b896','#834c48'],
  ['회냉면','#6a3521','#c63f25','#89643a','#d1a652','#7d9343','#dfc084'],
  ['슈퍼볼','#839347','#f1d288','#a7523f','#cc9141','#5c8c5b','#9c7349']
];

function foodAtlas(K){
  return K.texture('famBackDishPlates',1024,512,(g,w,h)=>{
    let seed=4817;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function oval(x,y,r,ry,colour,a=0){
      g.beginPath();g.ellipse(x,y,r,ry,a,0,2*pi);g.fillStyle=colour;g.fill();
    }
    for(let j=0;j<8;j++){
      const colours=foods[j],broth=[2,3,4].includes(j);
      g.save();g.translate(128+j%4*256,128+Math.floor(j/4)*256);
      g.fillStyle=broth?'#e0cba8':'#e6eede';g.fillRect(-128,-128,256,256);
      oval(5,7,111,109,'rgba(58,42,27,.27)');
      const plate=g.createRadialGradient(1,1,87,1,1,114);
      plate.addColorStop(0,'#d3ccbf');plate.addColorStop(.42,'#fffdf4');
      plate.addColorStop(.84,broth?'#68665a':'#eee3ce');plate.addColorStop(1,'#726d5f');
      oval(0,0,111,111,plate);
      oval(0,0,91,91,colours[1]);
      for(let k=0;k<172;k++){
        const a=random()*2*pi,r=80*Math.sqrt(random()),x=r*Math.cos(a),y=r*Math.sin(a);
        const tint=broth?Math.floor(random()*5):Math.floor(a*5/(2*pi));
        const c=colours[2+tint],b=a+random()*1.278;
        const l=5+random()*9,d=2.3+random()*7;
        oval(x+1,y+2,l*1.11,d*1.22,'rgba(55,23,10,.35)',b);
        oval(x,y,l,d,c,b);
        oval(x-1,y-2,l*.88,d*.25,'rgba(255,255,243,.31)',b);
      }
      if(j===3||j===6)for(let k=0;k<37;k++){
        const a=k*2.399,r=48*random(),x=r*Math.cos(a),y=r*Math.sin(a);
        g.beginPath();g.moveTo(x-21,y+11);
        g.bezierCurveTo(x+15,y-33,x-12,y+36,x+22,y-9);
        g.lineWidth=1.57;g.strokeStyle=k%2?'#d88b4e':'#843a18';g.stroke();
      }
      if([0,1,6,7].includes(j)){
        oval(30,-23,25,19,'#feeec2',-.56);
        oval(31,-23,16,14,'#feae25',-.55);
        oval(28,-26,8,6,'#ffd341',-.53);
      }
      for(let k=0;k<81;k++){
        const a=k*2.4,r=63*Math.sqrt(random());
        oval(Math.cos(a)*r,Math.sin(a)*r,1+random()*2,.8+random(),k%4?'#eee2b5':'#34451e',k*.345);
      }
      g.restore();
    }
  },[1,1]);
}

export function plateStudy(k,f,idx,x,z,center,w,h=w){
  const key=foodAtlas(k.K),a=f.at(x,z).rotY,l=idx%4*.25+.001,b=idx>3?.002:.502;
  const point=(dx,dy)=>f.xyz(x+dx*w/2,z,center+dy*h/2);
  k.K.quad(key,[point(-1,-1),point(1,-1),point(1,1),point(-1,1)],
    [Math.sin(a),0,Math.cos(a)],[[l,b],[l+.248,b],[l+.248,b+.496],[l,b+.496]]);
}

// Copper collars, threaded cable and tapered outer shades share a ceiling
// datum. The diffuser remains visible both across the room and below it.
export function fixtureLight(k,f,x,z,bottom,r,paint=gold,mode=0,top=3.458){
  const profile=[
    [[1,0],[.991,.13],[.787,.623],[.29,.91],[.14,1]],
    [[.92,0],[1,.17],[.986,.84],[.92,1]],
    [[.52,0],[.831,.26],[1,.57],[.878,.86],[.31,1]],
    [[1,0],[1,.11],[.32,.863],[.26,1]]
  ][mode];
  const h=r*[.872,1.634,1.256,.837][mode];
  f.disk(x,z,top-.072,.097,.093,iron,10);
  f.disk(x,z,bottom+h,.012,top-bottom-h,iron,8);
  f.disk(x,z,bottom+h-.047,.053,.092,bronze,10);
  vessel(k.K,f,x,z,bottom,r,h,profile,paint,16);
  f.disk(x,z,bottom-.026,r*profile[0][0]*.97,.028,bronze,14);
  f.disk(x,z,bottom-.038,r*profile[0][0]*.906,.038,opal,14);
  if(mode===1||mode===2)for(const y of [.114,.882])f.disk(x,z,bottom+h*y,r*.996,.017,trimPaint(paint),14);
}
const trimPaint=paint=>paint===gold?bronze:gold;

const soupShape=[[.5,0],[.614,.096],[.864,.355],[1,1],[.891,1],[.768,.409],[.28,.241],[0,.242]];
const trivet=[[.654,0],[.654,.25],[1,1],[.826,1],[.481,.54],[0,.491]];
const ceramic=0xe7e0cd;
function chair(k,f,off,front,mat,customer){
  const p=f.at(off,.731*front),angle=p.rotY+(front>0?pi:0);
  const q=bayFrame(k.K,p.x,p.z,0,angle);
  contact(k.K,q,0,0,.839,.821,.035);
  const point=(h,r,a)=>q.xyz(r*Math.sin(a),-r*Math.cos(a),h);
  for(const n of sides){
    for(const m of sides)k.rod(q.xyz(n*.199,m*.201,.035),q.xyz(n*.164,m*.161,.443),.042,dark);
    k.rod(q.xyz(n*.164,-.149,.433),q.xyz(n*.163,-.201,.864),.053,walnut);
  }
  q.disk(0,0,.405,.248,.04,dark,12);
  q.disk(0,0,.439,.251,.068,mat,12);
  for(let j=-3;j<3;j++){
    const a=j*.318,b=(j+1)*.318,u=angle-(a+b)*.5;
    for(const [n,r,m] of [[1,.224,mat],[-1,.258,walnut]])
      k.K.quad(m,[point(.644,r,a),point(.644,r,b),point(.928,r,b),point(.928,r,a)],
        [Math.sin(u)*n,0,Math.cos(u)*n]);
    k.K.quad(dark,[point(.928,.224,a),point(.928,.258,a),point(.928,.258,b),point(.928,.224,b)],[0,1,0]);
  }
  if(customer){
    k.K.person(p.x,.038,p.z,{sit:true,rotY:angle,shirt:customer,pants:0x363433,
      outfit:front<0?'shirt':'knit',h:front<0?1.695:1.621});
  }
}

export function brothPot(k,f,x,z,y,kind=2,size=1){
  const r=.189*size,t=.122*size,cook=kind===4;
  if(cook){
    f.disk(x,z,y,r*1.23,.028,iron,14);
    f.disk(x,z,y+.027,r*1.084,.018,0x8c4031,14);
    y+=.046;
    for(const m of sides)f.box(x+r*m,z,y+.077,r*.43,.116,.034,brushed);
  }
  vessel(k.K,f,x,z,y,r,t,soupShape,cook?nickel:kind===2?0x353636:ceramic,14);
  f.disk(x,z,y+t*.749,r*.826,.015,[0xd2b883,0x6c773d,0x314339,0x8d3d20,0xaf784c,0xb17754,0xae411f,0x7d9453][kind],12);
  for(let i=0;i<12;i++){
    const a=i*2.4,rr=r*(.16+.49*(i%4)/3);
    const u=x+Math.sin(a)*rr,v=z+Math.cos(a)*rr;
    const tint=parseInt(foods[kind][i%5+2].slice(1),16);
    f.box(u,v,y+t*.843+.009*(i%2),.037*size,.054*size,.021*size,tint);
  }
}

export function diningTable(k,f,{colour=jade,food=2,occupied=0,four=false}={}){
  const w=four?1.375:.851,surface=food===4?dark:food===0?k.limestone:walnut;
  contact(k.K,f,0,0,w*1.643,1.331,.03);
  f.box(0,0,.031,w-.28,.52,.056,iron,true);
  for(const n of sides){
    f.box(n*w*.298,0,.071,.061,.429,.642,bronze);
    f.box(n*w*.298,0,.579,.09,.683,.134,dark);
  }
  f.box(0,0,.669,w-.136,.684,.061,dark);
  f.box(0,0,.71,w,.84,.071,surface,true);
  f.box(0,0,.775,w-.042,.811,.015,food===4?walnut:surface);
  const cols=four?[-.332,.332]:[0];
  for(const offset of cols)for(const m of sides){
    const who=m===occupied&&offset<=0?[0x886254,0x50625b,0x41525b,0x7b594b,0x5b5861][food%5]:0;
    chair(k,f,offset,m,colour,who);
    f.box(offset,m*.247,.791,.531,.291,.007,food===0?0x82916b:0xd9c7a7);
    f.disk(offset-.048*m,.247*m,.799,.114,.02,cup,12);
    f.disk(offset-.048*m,.247*m,.813,.097,.011,0xd2c29f,12);
    f.disk(offset+.21*m,.13*m,.794,.039,.112,kindOfCup(food),8);
    for(const n of sides)f.box(offset+.149*m+.016*n,m*.241,.803,.008,.234,.008,brushed);
  }
  if(food===4){
    brothPot(k,f,0,0,.791,4,1.074);
    vessel(k.K,f,-.463,.041,.796,.129,.045,trivet,cup,10);
    f.disk(-.463,.041,.826,.098,.019,0xc47865,10);
    vessel(k.K,f,.47,0,.793,.133,.065,trivet,cup,10);
    f.disk(.47,0,.835,.097,.045,0x799658,10);
  }else if(food!==-1){
    for(const x of cols)brothPot(k,f,x,0,.794,food,four?.774:.876);
  }
}
const kindOfCup=food=>food===4?brushed:food===2?nickel:porcelain;


// A shallow glazed display, read across the aisle. Two trays of model
// food are visible at eye level, each under its own brass hood.
export function dishWindow(k,f,width,name,idx){
  const colors=[0x42614d,0x5d6b4a,0x375259,0x863325,0x533a32,0x572d26,0x662a1e,0x405844];
  const paint=colors[idx],sp=width*.277;
  f.box(0,0,.071,width,.161,2.923,dark);
  f.box(0,.088,.186,width-.113,.115,2.672,k.reeds);
  f.box(0,.167,.356,width-.328,.064,2.371,k.limestone);
  f.box(0,.161,.258,width-.179,.112,.081,gold);
  f.box(0,.098,2.83,width+.108,.358,.129,brushed);
  f.box(0,.239,2.756,width-.35,.093,.081,opal);
  f.box(0,.232,2.231,width-.361,.143,.484,paint);
  f.sign(name,0,.314,2.464,width-.467,.236);
  const center=idx===4?1.243:1.087;
  f.box(0,.227,.991,center+.096,.131,center+.119,bronze);
  f.box(0,.286,1.029,center+.052,.074,center+.044,porcelain);
  plateStudy(k,f,idx,0,.335,1.046+center*.5,center);
  for(const n of sides){
    f.box(n*(width/2-.104),.15,.149,.088,.295,2.709,gold);
    const x=sp*n;
    f.box(x,.193,.419,.611,.137,1.691,k.reeds);
    f.box(x,.261,.442,.573,.079,1.616,dark);
    for(let i=0;i<3;i++){
      const y=.484+i*.511;
      f.box(x,.373,y,.586,.421,.054,bronze);
      f.box(x,.509,y+.044,.524,.146,.015,opal);
      brothPot(k,f,x,.426,y+.057,i===0?idx:idx===4?5:idx,.736);
    }
    f.box(x,.583,.467,.577,.012,1.611,k.glass);
  }
  f.box(0,.24,.417,1.511,.123,.384,paint);
  f.sign(foods[idx][0],0,.315,.614,1.35,.187);
}

// Agra's perimeter wall is narrow. Slim menu cards fit the brick piers
// without narrowing the standing area along the service-shop entrances.
export function aisleCard(k,q,i){
  const idx=[0,3,2,6][i],colour=[0x2f5446,0x71332b,0x234449,0x542822][i];
  const brand=['크리스피프레시','마르르','청담미역','오장동 함흥냉면'][i];
  q.box(0,.062,.471,2.206,.109,2.224,bronze);
  q.box(0,.124,.514,2.123,.122,2.141,porcelain);
  q.box(0,.194,.581,1.969,.046,1.988,colour);
  q.box(0,.223,.922,1.296,.049,1.296,gold);
  plateStudy(k,q,idx,0,.253,1.569,1.25);
  q.sign(brand,0,.229,2.388,1.738,.18);
  q.sign(foods[idx][0],0,.229,.744,1.461,.163);
  for(const n of sides){
    q.box(n*.825,.216,.725,.026,.047,1.723,gold);
    q.box(n*.787,.224,.937,.031,.039,1.274,opal);
  }
  q.box(0,.194,2.717,2.323,.231,.074,bronze);
  q.box(0,.214,2.681,2.132,.143,.05,opal);
}

