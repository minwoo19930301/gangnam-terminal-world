// The indoor running gallery is visible throughout the double-height
// pool. At the inner guardrail the centreline is an 85 m rounded circuit.
// Its position and equipment count are fitted to the game's floor plate.
import {service} from './jwmarriott-service.js';
import {bays} from './jwmarriott-lounge.js';

const pi=Math.PI,cream=0xe2d6c0,warm=0xd6bd9e,oak=0x86674c;
const coal=0x242426,black=0x16181a,frame=0x4b4b48,silver=0x747470;
const steel={tex:'metal',color:0xc4c4bc},metal={tex:'metal',color:0x83827d};
const glow={tex:'emit',color:0xffebcc},white=0xf5f2e8,navy=0x25354a;
const walnut='jwWalnut',track=0x494742,glass={tex:'glass',color:0xcddde3};
const red=0xaa4a37,brown=0x6e5235;

const graphite=0x3c3d3d;
const brassTone={tex:'metal',color:0xb59770};
const bronzeTint={tex:'metal',color:0xc5a783};
const rubberTint=0x45413f;
const woodTint=0xbb936c;

export function runningLine(offset=0,steps=10){
  const a=8.9,b=13.9,r=(4*(a+b)-85)/(8-2*pi);
  const points=[];
  for(const [x,z,start] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
    for(let i=0;i<=steps;i++){
      const angle=(start+i/steps)*pi*.5;
      points.push([-20.5+x*(a-r)+(r+offset)*Math.cos(angle),
        -37.5+z*(b-r)+(r+offset)*Math.sin(angle)]);
    }
  }
  return points;
}

function materials(K){
  // Rubber with ground cork flecks. Neutral tones keep the tread and
  // polished wood distinct in the lower-light basement collection.
  K.texture('jwTrack',256,256,(g,w,h)=>{
    const rand=K.rand(73085);
    g.fillStyle='#443f39';g.fillRect(0,0,w,h);
    for(let i=0;i<9707;i++){
      g.fillStyle=['#544e45','#534e47','#3a3735','#625b57','#4d4741'][i%5];
      g.fillRect(rand()*w,rand()*h,.492+rand()*1.526,.573+rand());
    }
  },[1.81,1.81],{lazy:true});
  K.texture('jwCardio',256,128,(g,w,h)=>{
    g.fillStyle='#151f2c';g.fillRect(0,0,w,h);
    g.fillStyle='#3e7087';g.fillRect(0,0,w,9);
    g.fillStyle='#deded3';g.font='bold 19px sans-serif';
    g.fillText('5.8',17,34);g.fillText('2.36',103,34);g.fillText('116',205,34);
    for(let j=0;j<22;j++){
      const v=17+24*Math.abs(Math.cos(j*.19))*Math.abs(Math.sin(j*.41));
      g.fillStyle=j===15?'#c77d54':'#579079';
      g.fillRect(17+j*10.19,94-v,7.031,v);
    }
    for(let j=0;j<7;j++){
      g.fillStyle=j===3?'#e27848':'#52565b';
      g.fillRect(14+j*33,108,27,13);
    }
  },[.368,.21],{lazy:true});
}

function kit(K,A){
  materials(K);
  const f=service(K,A);
  const {box,solidBox,profile,round,rod,person,vertex,patch,place,wheel}=f;
  function fixture(x,z,r){
    const at=place(x,z,r);
    const piece=(a,b,h,w,d,t,m,solid=false)=>(solid?solidBox:box)(...at(a,b),h,w,d,t,m,r);
    const p=(a,b,h)=>{const [u,v]=at(a,b);return [u,h,v];};
    const tube=(a,b,t,m,n=7)=>rod(p(...a),p(...b),t,m,n);
    const point=(a,b,h)=>vertex(...p(a,b,h));
    return {at,piece,p,tube,point};
  }
  function display(x,z,r,h=1.267,s=1){
    const {at,piece,tube,point}=fixture(x,z,r);
      piece(0,0,h,.592*s,.104*s,.262*s,coal);
    piece(0,-.046*s,h+.044*s,.537*s,.034*s,.26*s,black);
    piece(0,-.051*s,h+.289*s,.497*s,.064*s,.033*s,frame);
    piece(0,-.007*s,h-.122*s,.464*s,.142*s,.163*s,frame);
    piece(0,-.049*s,h-.051*s,.521*s,.113*s,.046*s,coal);
    const screen=(a,b)=>point(a*s,-.068*s-(1-b)*.066*s,h+.058*s+b*.211*s);
    patch('jwCardio',[screen(-.206,0),screen(.206,0),screen(.206,1),screen(-.206,1)],-Math.sin(r),.31,-Math.cos(r),
      [[0,0],[1,0],[1,1],[0,1]]);
    piece(0,-.118*s,h-.067*s,.086*s,.051*s,.032*s,red);
    for(const k of [-1,1]){
      piece(.118*k*s,-.108*s,h-.067*s,.097*s,.043*s,.029*s,k>0?0x6e9955:0xd2c085);
      tube([.197*s*k,0,h+.059*s],[.298*s*k,0,h-.071*s],.029*s,black);
    }
  }
  function cardio(x,z,r,i=0,low=false){
    const {at,piece,tube,point}=fixture(x,z,r);
    const bike=i%5>=3,step=i%5===4;
    if(!bike){
      piece(0,0,.054,.867,1.899,.122,0x383737,true);
      piece(0,-.13,.173,.641,1.536,.029,black);
      for(const k of [-1,1]){
        piece(.376*k,-.128,.166,.103,1.588,.059,frame);
        piece(.376*k,-.109,.212,.044,1.522,.013,silver);
        piece(.37*k,-.906,.054,.131,.129,.154,coal);
        tube([.383*k,.553,.177],[.383*k,.289,1.124],.069,metal,8);
        tube([.383*k,.281,1.106],[.361*k,-.289,1.011],.044,coal,7);
        tube([.383*k,.28,1.11],[.32*k,.314,1.261],.044,coal);
        if(!low){
          piece(.188*k,.306,1.079,.092,.181,.027,inkShade(i));
          round(...at(.291*k,.303),1.109,.049,.043,black,8);
        }
      }
      profile(...at(0,.699),.158,[[0,.853,.421],[.112,.852,.383],[.167,.643,.301]],frame,{r,n:8});
      piece(0,.304,1.024,.774,.203,.086,coal);
      piece(0,.337,1.12,.144,.144,.211,frame);
      display(...at(0,.309),r,1.27,.916);
      if(i%4===0&&!low){
        piece(.361,-.119,.985,.172,.312,.065,0xe9e3dd);
        piece(.463,-.117,.786,.034,.312,.237,0xede7df);
      }
    }else{
      piece(0,0,.066,.417,1.348,.152,frame,true);
      for(const k of [-1,1]){
        piece(0,k*.61,.071,.701,.104,.093,coal);
        for(const s of [-1,1])round(...at(s*.271,k*.61),.029,.043,.052,black,7);
      }
      const axis=Math.abs(Math.cos(r))>.7?'x':'z';
      wheel(...at(0,-.334),.354,.306,.133,frame,metal,axis,11);
      wheel(...at(0,-.334),.354,.191,.145,coal,frame,axis,10);
      tube([0,.424,.134],[0,.296,1.277],.044,metal,8);
      tube([0,.519,.109],[0,-.293,.343],.042,coal,7);
      for(const k of [-1,1]){
        tube([.177*k,-.33,.34],[.177*k,-.303+k*.176,.337],.019,steel);
        piece(.186*k,-.301+k*.171,.312,.162,step?.497:.219,.051,black);
        tube([.038*k,.341,1.081],[.247*k,.268,1.173],.027,coal,6);
        tube([.247*k,.268,1.173],[.276*k,.163,step?1.457:.952],.027,black,6);
        if(step){
          tube([.267*k,.197,1.092],[.211*k,.293,.283],.029,metal);
          tube([.211*k,.293,.286],[.191*k,-.164,.291],.027,metal);
        }
      }
      if(!step){
        tube([0,-.336,.433],[0,-.368,.928],.036,steel);
        profile(...at(0,-.349),.868,[[0,.261,.292],[.042,.316,.323],[.083,.263,.302]],black,{n:8,r});
      }
      display(...at(0,.303),r,1.25,.699);
    }
  }
  function inkShade(i){return i%5?0x3e4342:0x515152;}
  function overhead(x,z,r,i){
    const {piece,point}=fixture(x,z,r);
    piece(0,0,2.383,.919,.086,.547,coal);
    piece(0,0,2.916,.054,.038,.466,steel);
    // Abstract split colours and bars, silent and free of broadcast logos.
    piece(0,-.051,2.414,.838,.017,.466,[0x3f5f78,0x466959,0x6f5753][i%3]);
    piece(.173,-.065,2.441,.388,.012,.488,[0x708ca6,0x838763,0xab805e][i%3]);
    piece(0,-.074,2.463,.823,.009,.068,navy);
    piece(-.327,-.083,2.467,.133,.008,.052,red);
  }
  return {...f,fixture,cardio,overhead,display};
}

// Shared shell details seen through both storeys, streamed with the pool.
export function gallery(K,A){
  const {box,round,rod,person,sign,vertex,patch,cardio,overhead,profile}=kit(K,A);
  const {lights,landscape}=bays(K,A);
  const band=(delta0,delta1,h,mat,up=1)=>{
    const a=runningLine(delta0),b=runningLine(delta1);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length,p=(v)=>vertex(v[0],h,v[1]);
      patch(mat,[p(a[i]),p(a[j]),p(b[j]),p(b[i])],0,up,0);
    }
  };
  const skirting=(offset,y0,y1,mat,dir=-1)=>{
    const a=runningLine(offset);
    for(let i=0;i<a.length;i++){
      const [x,z]=a[i],[u,v]=a[(i+1)%a.length];
      patch(mat,[vertex(x,y0,z),vertex(u,y0,v),vertex(u,y1,v),vertex(x,y1,z)],dir*(v-z),0,dir*(x-u));
    }
  };
  // Track and stainless cap follow the same points as the floor cut and
  // its physical rail. Keep the complete centreline clear at running speed.
  band(-.642,.642,.023,'jwTrack');
  for(const k of [-1,1]){
    band(k*.603,k*.627,.026,0xcdb992);
    band(k*.566,k*.577,.026,0x806848);
  }
  skirting(-.861,-1.507,-.042,0xcab69e);
  skirting(-.889,-.098,.016,0x9f8268);
  skirting(-.867,-1.522,-1.479,0xb6926c);
  skirting(-.907,-1.583,-1.527,glow);
  band(-.889,-.052,-1.557,0xcbbfae,-1);
  skirting(-.801,.009,.123,brassTone);
  skirting(-.801,1.108,3.398,glass);
  band(-.846,-.735,.124,0xd9c6aa);
  const guard=runningLine(-.831);
  for(let i=0;i<guard.length;i++){
    const [x,z]=guard[i],[u,v]=guard[(i+1)%guard.length];
    // Keep the centre of the long views between two uprights.
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/1.914))|1;
    for(let j=0;j<n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      if(j>0||i%4===0){
        round(a,b,.119,.019,.959,steel,6);
        round(a,b,1.079,.007,2.232,silver,5);
        round(a,b,1.082,.049,.035,metal,7);
      }
    }
    rod([x,1.104,z],[u,1.104,v],.032,steel,7);
  }
  // The outer room fitting stops at the curved slab cut. Slim ceiling
  // panels are modelled above the actual machines rather than over water.
  lights(-33.018,-28.698,-59.773,-14.334,3.493,2,16,0xc0b5a7);
  lights(-12.277,-4.889,-59.79,-14.332,3.493,3,16,0xc5bbab);
  lights(-28.694,-12.272,-59.732,-50.661,3.493,6,3,0xc5bbad);
  lights(-28.702,-12.288,-24.318,-13.312,3.493,6,4,0xc4b9a8);
  lights(-32.967,-4.783,-13.31,-6.198,3.462,10,2,0xb9a892);
  lights(-32.903,-30.139,-6.294,7.9,3.192,1,5,0xc1aa95);
  for(let j=0;j<14;j++){
    const z=-47.239+j*1.519;
    cardio(-31.076,z,pi/2,j,true);
    cardio(-9.348,z,-pi/2,j+2,true);
    if(j%2===0){
      overhead(-29.977,z,pi/2,j);
      overhead(-10.969,z,-pi/2,j+1);
    }
  }
  for(let i=0;i<8;i++){
    const x=-25.853+i*1.529;
    cardio(x,-53.567,0,i+1,true);
    cardio(x,-21.384,pi,i+2,true);
    if(i%2===0){
      overhead(x,-52.045,0,i);
      overhead(x,-22.728,pi,i+1);
    }
  }
  for(const k of [0,1]){
    const x=k?-4.937:-33.049;
    box(x,-34.019,.047,.089,47.624,3.462,0xa29789);
    for(let i=0;i<19;i++){
      const z=-56.608+i*2.447;
      box(x+(k?-.047:.047),z,.16,.114,2.41,3.168,i%6===4?walnut:0x937456);
      box(x+(k?-.108:.108),z,.293,.024,2.359,2.811,i%6===4?0xb4936e:0xb6b3aa);
      box(x+(k?-.182:.182),z+1.184,.183,.121,.032,3.089,frame);
    }
  }
  // Resting room and access lane along the west edge of the spa.
  box(-18.833,-6.179,.071,24.978,.086,3.361,walnut);
  sign('MARQUIS   ·   FITNESS',-19.803,-6.244,1.891,4.222,.633,'N',null);
  box(-32.831,1.023,.056,.16,13.515,3.067,walnut);
  for(let j=0;j<5;j++){
    const z=-4.756+j*2.876;
    box(-32.719,z,.329,.059,2.467,2.316,0xa58566);
    box(-30.141,z,.297,.036,2.578,2.416,0xcebdab);
    if(j%2===0)landscape(-30.182,z,-pi/2,.843,2.211,1.263,j%3);
  }
  sign('85 m   ·   TRACK',-31.537,7.842,2.92,2.291,.373,'N',null);
  sign('피트니스 갤러리   ·   조깅 트랙',-31.533,8.149,2.938,2.866,.346,'S');
  for(let j=0;j<7;j++){
    const x=-27.495+j*3.226;
    box(x,-59.877,.084,3.189,.157,3.299,walnut);
    box(x,-59.776,.276,3.091,.058,2.971,0x987e66);
    if(j%3===0)landscape(x,-59.634,0,.581,2.658,1.775,j%3);
  }
  for(const [x,z,r,n]of [[-28.763,-14.976,-.921,1],[-20.861,-18.038,-2.617,2],
    [-12.613,-18.439,2.788,3],[-7.582,-31.86,-1.449,4],[-7.828,-39.912,-1.009,5],
    [-24.076,-57.109,.169,6],[-25.204,-56.664,1.923,7],[-17.642,-54.818,.044,8]]){
    person(x,z,r,n%2?0x676c6f:0x3c4149,n%3?'shirt':'knit',1.621+.0243*n);
  }
}

// Physical courts and their accessories stay in the established B4 bays.
// Court markings are thin polygon strips, with no raised obstacles.
export function courts(K,A){
  const f=kit(K,A);
  const {box,solidBox,round,rod,vertex,patch,person,sign,shade}=f;
  const {lights}=bays(K,A);
  const color=0xf8efe0;
  const line=(x,z,w,d,y=.023,c=color)=>box(x,z,y,w,d,.004,c);
  const ring=(x,z,r,s,t,width=.059,h=.032,c=color,n=36)=>{
    const p=(a,b)=>vertex(x+b*Math.cos(a),h,z+b*Math.sin(a));
    for(let j=0;j<n;j++){
      const a=s+(t-s)*j/n,b=s+(t-s)*(j+1)/n;
      patch(c,[p(a,r),p(b,r),p(b,r-width),p(a,r-width)],0,1,0);
    }
  };
  // Clear 4 m+ headroom under the shallower therapy pool. Wide
  // diffusion strips and maple-coloured boards soften the rear wall.
  lights(1.122,12.267,-60.047,-43.196,3.863,4,6,0xd1c5b4);
  lights(12.272,33.008,-60.049,-43.192,4.196,7,6,0xd7cdb9);
  for(let i=0;i<12;i++){
    const x=2.564+i*2.528;
    box(x,-60.07,.063,2.487,.23,3.86,0xa38a6a);
    for(let j=0;j<8;j++)box(x+(j-3.5)*.301,-59.893,.465,.219,.174,3.403,0xd1ae7f);
    box(x,-59.789,.212,2.488,.054,1.406,navy);
    box(x,-59.753,3.468,2.489,.041,.104,glow);
  }
  for(const x of [1.243,32.971]){
    for(let i=0;i<9;i++){
      const z=-58.725+i*1.858;
      box(x,z,.094,.196,1.811,2.314,navy);
      box(x,z,2.326,.197,1.803,1.563,i%3?0xc0a07c:0x996b4f);
    }
  }
  line(17,-57.971,30,.056);
  line(17,-43.028,30,.056);
  line(17,-50.5,.051,15);
  ring(17,-50.5,1.829,0,2*pi);
  ring(17,-50.5,1.436,0,2*pi,.028,.034,0xc9c0a5);
  line(17,-50.5,.61,.056,.042);
  line(17,-50.5,.056,.612,.044);
  function ball(x,z,y=.144){
    const [a,b]=A.P(x,z);
    K.dome({x:a,z:b,y:A.y+y,rx:.123,ry:.123,rz:.123,mat:0xb6562f,hemi:false,seg:12,rings:6});
    for(let k=0;k<3;k++)for(let j=0;j<14;j++){
      const p=t=>{
        const u=.122*Math.cos(t*pi/7),v=.122*Math.sin(t*pi/7);
        return [x+(k===1?0:u),y+(k===0?0:k===2?v:u),z+(k===2?0:v)];
      };
      rod(p(j),p(j+1),.004,0x482f24,4);
    }
    shade(x,z,.214,.217,0,.029);
  }
  for(const s of [-1,1]){
    const end=17+s*14.969,arc=17+s*13.382,key=17+s*9.152,aim=s<0?0:pi;
    line(end,-50.5,.061,14.913);
    line(17+s*12.053,-50.5,5.778,4.9,.018,0x466379);
    line(key,-50.5,.061,4.921);
    ring(key,-50.5,1.831,0,pi*2);
    ring(arc,-50.5,6.746,aim-1.342,aim+1.342,.063,.036,color,42);
    ring(arc,-50.5,1.298,aim-pi*.5,aim+pi*.5);
    for(const k of [-1,1]){
      line(17+s*12.063,-50.5+k*2.434,5.802,.067);
      line(17+s*13.398,-50.5+k*6.538,3.169,.067,.035);
      for(let j=0;j<5;j++)line(17+s*(10.12+.822*j),-50.5+k*2.571,.057,.239);
      line(17+s*8.892,-50.54+k*7.391,.056,.224);
    }
    const rimX=17+s*13.456,post=17+s*15.289,glassX=rimX+s*.429;
    solidBox(post,-50.5,.042,.239,.322,3.49,graphite);
    box(post-s*.074,-50.5,.081,.338,.437,1.886,navy);
    for(const t of [-1,1]){
      rod([post,2.392,-50.5],[glassX,3.336,-50.5+t*.584],.038,steel);
      rod([post,3.382,-50.5],[glassX,3.483,-50.5+t*.568],.046,metal);
      box(glassX,-50.5+t*.887,2.889,.067,.048,1.076,white);
      box(glassX,-50.5,3.411+t*.512,.064,1.832,.044,white);
      box(glassX-s*.038,-50.5+t*.291,3.047,.021,.023,.458,white);
      box(glassX-s*.046,-50.5,3.26+t*.217,.021,.592,.024,white);
    }
    box(glassX,-50.5,2.891,.056,1.795,1.047,glass);
    box(glassX-s*.111,-50.5,3.023,.227,.129,.071,red);
    for(let i=0;i<18;i++){
      const p=(a,r,h)=>[rimX+r*Math.cos(a*pi/9),h,-50.5+r*Math.sin(a*pi/9)];
      rod(p(i,.229,3.05),p(i+1,.229,3.05),.014,red,6);
      for(const k of [-1,1])rod(p(i,.221,3.034),p(i+k*1.826,.121,2.649),.005,white,4);
      rod(p(i,.128,2.657),p(i+1,.128,2.657),.006,white,4);
    }
  }
  for(let i=0;i<2;i++){
    const z=-58.57+i*.498;
    for(let j=0;j<4;j++)ball(20.277+j*.31,z,.568);
    for(let k=0;k<2;k++)rod([20.064,.482,z-.086+k*.172],[21.451,.482,z-.086+k*.172],.013,steel);
    for(const x of [20.103,21.416])round(x,z,.032,.023,.696,metal,6);
  }
  ball(12.11,-48.18);ball(24.703,-51.67);
  for(const [i,[x,z,r]] of [[11.429,-48.454,1.416],[13.274,-49.076,-1.21],[27.314,-51.927,-1.074]].entries()){
    person(x,z,r,i%2?0x8a4530:0x294867,'shirt',1.791+.037*i,{pants:0x41454c});
  }
  for(const x of [7.12,25.511])for(const k of [-1,1]){
    const a=x+k*2.307;
    solidBox(a,-58.834,.389,3.314,.461,.083,0x614934);
    for(const t of [-1,1])box(a+t*1.35,-58.834,.032,.089,.338,.379,metal);
  }
}


// A quiet practice fairway drawn from layered contours, tee, flag,
// distance ticks and a panel per bay. All screen art is procedural.
function rangeArt(K){
  K.texture('jwCourse',512,320,(g,w,h)=>{
    const rand=K.rand(1843);
    const sky=g.createLinearGradient(0,0,0,179);
    sky.addColorStop(0,'#4c7eaf');sky.addColorStop(1,'#c4dbde');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      g.beginPath();g.moveTo(0,326);
      for(let x=0;x<518;x+=5){
        const y=87+Math.cos(x*.023+i*2)*16+Math.cos(x*.042-i)*7+rand()*4+i*22;
        g.lineTo(x,y);
      }
      g.lineTo(515,327);g.closePath();
      g.fillStyle=['#77a0a1','#578379','#385e51','#27483d'][i];g.fill();
    }
    g.fillStyle='#597435';g.fillRect(0,157,512,163);
    for(let i=0;i<12;i++){
      const x=256+Math.cos(.63*i)*34,t=156+1.139*i*i;
      const a=36+.886*i*i;
      g.fillStyle=i%2?'#8eaf54':'#82a348';
      g.beginPath();g.moveTo(x-a,t);g.lineTo(x+a,t);
      g.lineTo(x+a+54,t+46);g.lineTo(x-a-54,t+46);g.closePath();g.fill();
    }
    for(let i=0;i<216;i++){
      const s=i%2?1:-1;
      const h=4+rand()*36;
      const x=256+s*(91+rand()*188),y=159+h*.537+rand()*12;
      g.fillStyle=['#315445','#446332','#4d7143','#274938'][i%4];
      g.fillRect(x,y-h,h*.244,h);
      g.fillRect(x-h*.066,y-h*.752,h*.376,h*.704);
    }
    g.fillStyle='#f1edde';g.fillRect(264,115,2,56);
    g.fillStyle='#c04736';g.fillRect(265,115,17,9);
    g.fillStyle='rgba(20,32,39,.8)';g.fillRect(0,0,w,27);g.fillRect(0,0,75,h);
    g.fillStyle='#d5d8cf';g.font='bold 14px sans-serif';
    g.fillText('PRACTICE      ·      MARQUIS',141,19);
    g.font='12px sans-serif';
    for(const [j,s]of ['CARRY','LANDING','SPEED','SPIN','ANGLE'].entries()){
      g.fillStyle='#b7c4c5';g.fillText(s,8,47+j*44);
      g.fillStyle='#e8e6d7';g.fillText(['140 m','153 m','41.9','3,251','16.2°'][j],9,64+j*44);
    }
  },[4.281,2.674],{lazy:true});
}

export function practice(K,A){
  rangeArt(K);
  const f=kit(K,A);
  const {box,solidBox,rod,round,vertex,patch,sign,person,profile}=f;
  const {lights}=bays(K,A);
  lights(1.233,33.083,-42.965,-40.092,3.279,11,1,0xc5b79e);
  lights(1.243,33.077,-29.804,-26.21,3.297,11,1,0xc5b79e);
  // Two glass-backed squash courts with service boxes, short and high
  // service lines and two diagonal out lines. Existing doors stay clear.
  const mark=0xac5039;
  for(const x of [2,9]){
    lights(x+.1,x+6.319,-39.904,-30.064,4.178,3,4,0xf2eee4);
    for(const z of [-35.876,-33.244]){
      box(x+3.201,z,.017,6.253,.056,.011,mark);
    }
    box(x+3.202,-32.918,.02,.049,5.817,.009,mark);
    for(const s of [-1,1]){
      box(x+3.205+2.178*s,-35.064,.022,.056,1.674,.007,mark);
      box(x+3.207+2.674*s,-34.233,.018,.947,.056,.013,mark);
      const u=x+(s>0?6.292:.114);
      rod([u,4.123,-39.892],[u,2.184,-30.122],.024,mark,5);
      box(u,-35.119,.043,.017,9.604,.094,0x6f634e);
    }
    for(const [h,a]of [[.463,.051],[1.787,.057],[4.122,.049]])box(x+3.189,-39.888,h,6.224,.032,a,mark);
    box(x+3.207,-39.877,.047,6.227,.035,.414,0xa8a397);
    for(let i=0;i<20;i++)box(x+.266+i*.304,-39.864,.068,.011,.038,.312,0x615f5d);
    box(x+3.211,-30.006,2.986,6.407,.093,.095,metal);
    for(const a of [1.183,2.352,3.531,4.969,5.841])round(x+a,-30.049,.037,.014,2.972,steel,6);
    box(x+5.401,-29.988,2.195,.888,.106,.065,steel);
    sign('0'+(x===2?1:2),x+3.158,-29.902,2.442,.532,.296,'S',null,'#a2533f');
    const [u,z]=A.P(x+4.402,-34.683);
    K.dome({x:u,z,y:A.y+.044,rx:.024,ry:.024,rz:.024,mat:graphite,hemi:false,seg:8,rings:4});
  }
  // The shared wall occupies the old 60 cm slot between the two boxes.
  box(8.7,-30.007,.018,.621,.205,4.168,walnut);
  person(5.678,-33.139,-2.734,0x4f6570,'shirt',1.739);
  person(11.351,-35.946,2.868,0xb8b1a1,'shirt',1.703);
  for(let i=0;i<3;i++){
    const x=19.499+5*i;
    lights(x-2.373,x+2.397,-39.838,-30.012,3.511,2,4,0x413f3d);
    box(x,-39.806,.318,4.606,.124,2.838,black);
    const screen=(u,v)=>vertex(x+u*2.133,.439+v*2.599,-39.721);
    patch('jwCourse',[screen(-1,0),screen(1,0),screen(1,1),screen(-1,1)],0,0,1,
      [[0,0],[1,0],[1,1],[0,1]]);
    for(const s of [-1,1]){
      box(x+s*2.307,-39.716,.215,.139,.161,2.903,coal);
      box(x+s*2.279,-35.476,.015,.197,8.971,.161,graphite);
      for(let j=0;j<7;j++)box(x+s*2.381,-39.061+j*1.326,.163,.139,1.302,2.947,j%2?0x333436:0x393838);
    }
    box(x,-34.453,.023,3.712,2.76,.076,0x4f6c43);
    box(x-.401,-34.446,.099,1.906,2.367,.026,0x3e673e);
    box(x+.538,-34.412,.101,.349,2.177,.041,0x85a24e);
    round(x+.593,-34.391,.14,.012,.041,white,7);
    const [u,v]=A.P(x+.593,-34.391);
    K.dome({x:u,z:v,y:A.y+.192,rx:.024,ry:.024,rz:.024,mat:white,seg:8,rings:4,hemi:false});
    box(x,-33.404,3.177,.566,.381,.203,0x807b71);
    box(x-.142,-33.607,3.212,.136,.057,.114,coal);
    round(x,-33.404,3.361,.031,.153,steel,7);
    solidBox(x+1.827,-32.972,.119,.403,.406,.977,black);
    box(x+1.822,-33.052,1.058,.51,.152,.361,frame);
    box(x+1.831,-32.972,1.106,.462,.038,.304,navy);
    for(let j=0;j<4;j++)box(x+1.801,-32.947,1.145+j*.063,.315-.027*j,.011,.013,0x99b0b1);
    profile(x-1.814,-31.114,.028,[[0,.379,.412],[.068,.408,.439],[.763,.361,.386],
      [.809,.399,.414]],i%2?0x68513d:navy,{n:12,rounded:false});
    for(let j=0;j<7;j++){
      const a=x-1.749+.142*Math.cos(j*2),b=-31.132+.139*Math.sin(j*2),h=1.126+.037*(j%4);
      rod([x-1.819,.666,-31.134],[a,h,b],.011,steel,5);
      box(a,b,h,.037,.103,.052,metal,.788*j);
    }
    if(i!==1)person(x-.658,-34.043,-2.74,0x6d7678,'shirt',1.789);
  }
}

function stations(K,A){
  const f=kit(K,A);
  const {box,solidBox,round,rod,vertex,patch,profile,shade,wheel}=f;
  const rubber=0x373637,seat=0x715447,ivory=0xe5ddd1;
  const paint=[0x494846,0x3d4348,0x5c5f5f,0x393a37];
  const plates=[0x37393d,0x5d4b45,0x974930,0x534743];
  const wood=0xa47b59;
  function weight(x,z,h,size,rack=false){
    rod([x-size*.96,h,z],[x+size*.96,h,z],.016,steel);
    for(const k of [-1,1]){
      wheel(x+k*size*.735,z,h,size*.518,size*.222,rubber,frame,'x',8);
      wheel(x+k*size*.994,z,h,size*.227,.011,coal,metal,'x',7);
      if(!rack)wheel(x+k*size*.521,z,h,size*.297,.019,metal,silver,'x',8);
    }
  }
  function bar(x,z,h,i){
    rod([x-1.111,h,z],[x+1.111,h,z],.022,steel,8);
    for(const s of [-1,1]){
      rod([x+s*.321,h,z],[x+s*.518,h,z],.027,frame,8);
      rod([x+s*.732,h,z],[x+s*1.126,h,z],.037,metal,8);
      for(let j=0;j<1+i%3;j++){
        wheel(x+s*(.812+j*.082),z,h,.226-j*.029,.039,plates[(i+j)%4],j===0?frame:plates[(i+j)%4],'x',13);
        wheel(x+s*(.859+j*.082),z,h,.071,.009,metal,steel,'x',8);
      }
    }
  }
  function bench(x,z,j=0){
    const tint=j%3===1?0x3f3c39:seat;
    shade(x,z,.851,1.686,0,.027);
    solidBox(x,z,.081,.312,1.637,.196,frame);
    for(const k of [-1,1]){
      box(x,z+k*.686,.042,.664,.136,.084,frame);
      for(const t of [-1,1])box(x+t*.294,z+.686*k,.033,.106,.173,.097,coal);
      rod([x,.144,z+k*.352],[x,.391,z+k*.566],.037,metal);
    }
    profile(x,z+.527,.342,[[0,.307,.461],[.049,.381,.542],[.126,.372,.524],[.152,.327,.462]],tint);
    const lift=j%3?.376:.007;
    const p=(s,d,h)=>vertex(x+s*.184,.354+h+(1-d)*lift,z-.857+d*1.087);
    for(const k of [-1,1]){
      patch(tint,[p(k,0,0),p(k,0,.127),p(k,1,.127),p(k,1,0)],k,0,0);
      const t=k<0?0:1;
      patch(tint,[p(-1,t,0),p(-1,t,.127),p(1,t,.127),p(1,t,0)],0,0,k);
      rod([x+k*.126,.262,z-.497],[x+k*.124,.427+lift,z-.704],.013,metal,6);
    }
    patch(tint,[p(-1,0,.129),p(-1,1,.129),p(1,1,.129),p(1,0,.129)],0,1,lift);
    if(j%3===0)weight(x+.544,z+.4,.116,.152);
  }
  function rack(x,z,i){
    const mat=paint[i%4];
    box(x,z,.018,2.708,2.991,.033,{tex:'wood',color:0xb68858});
    shade(x,z,2.083,2.412,0,.056);
    for(const u of [-1,1]){
      solidBox(x+u*.681,z,.042,.121,1.892,.131,mat);
      for(const v of [-1,1]){
        const a=x+.684*u,b=z+v*.719;
        solidBox(a,b,.079,.101,.09,2.328,mat);
        box(a,b,.159,.118,.109,.106,black);
        for(let j=0;j<15;j++)box(a,b+.046,.387+j*.122,.022,.017,.039,black);
        rod([a,2.063,b],[a,2.354,z+v*.378],.034,mat,6);
        rod([a,1.32,b],[a,1.304,b+.166],.024,steel);
      }
      box(x+.68*u,z,2.331,.081,1.546,.106,mat);
      box(x+.664*u,z,.716,.092,1.48,.069,0x80634f);
      rod([x+.674*u,.518,z-.747],[x+1.087*u,.518,z-.744],.034,metal);
      for(let j=0;j<3;j++)wheel(x+u*(.834+.074*j),z-.744,.518,.224-j*.018,.036,frame,plates[(j+i)%4],'x',10);
      for(const t of [-1,1]){
        rod([x+u*.68,2.281,z+.647*t],[x+u*.257,2.373,z+.646*t],.021,steel);
        rod([x+u*.551,2.317,z+.658*t],[x+u*.315,2.36,z+.658*t],.031,rubber);
      }
    }
    box(x,z-.721,2.271,1.352,.086,.171,frame);
    box(x,z-.678,2.291,.456,.023,.106,bronzeTint);
    bar(x,z+.846,1.355,i);
    if(i%2===0)bench(x,z+.027,i);
  }
  function cable(x,z,i){
    const mat=paint[i%4];
    shade(x,z,1.733,2.295,0,.023);
    solidBox(x,z-.677,.083,1.219,.367,1.978,mat);
    box(x,z-.491,.165,.931,.061,1.744,black);
    box(x,z-.453,1.396,.842,.048,.447,0x535456);
    for(let j=0;j<11;j++){
      box(x,z-.433,.211+.084*j,.653,.086,.071,frame);
      box(x-.261,z-.383,.234+.084*j,.033,.026,.023,ivory);
      box(x+.201,z-.385,.236+.084*j,.124,.026,.021,0x838387);
    }
    box(x,z-.357,.439,.047,.173,.026,red);
    for(const s of [-1,1]){
      box(x+s*.382,z,.058,.093,1.998,.091,mat);
      round(x+.376*s,z-.417,.151,.021,1.821,steel,7);
      rod([x+.183*s,1.917,z-.401],[x+.183*s,2.196,z-.216],.057,mat);
      rod([x+.183*s,2.196,z-.216],[x+.183*s,2.213,z+.461],.049,mat);
      wheel(x+.183*s,z+.467,2.136,.127,.034,coal,metal,'x',10);
      rod([x+.176*s,2.181,z+.571],[x+.184*s,1.643,z+.622],.008,black);
      rod([x+.196*s,1.634,z+.626],[x+.536*s,1.544,z+.665],.023,metal,7);
      rod([x+.407*s,1.578,z+.649],[x+.641*s,1.508,z+.659],.031,rubber,7);
      rod([x+.386*s,.128,z-.311],[x+.189*s,.417,z+.401],.041,mat);
      wheel(x+.316*s,z+.233,.662,.096,.109,coal,rubber,'x',9);
    }
    solidBox(x,z+.412,.093,.212,.246,.327,metal);
    profile(x,z+.403,.416,[[0,.441,.397],[.071,.474,.396],[.117,.418,.371]],i%2?seat:coal);
    profile(x,z+.061,.513,[[0,.357,.154],[.524,.417,.167,0,-.158],[.664,.339,.152,0,-.184]],i%2?seat:coal);
  }
  function reformer(x,z,i){
    const tint=i%3?0x6b5144:0xbdac94;
    shade(x,z,1.015,2.717,0,.028);
    for(const k of [-1,1]){
      solidBox(x+.368*k,z,.217,.083,2.327,.161,wood);
      box(x,z+1.124*k,.217,.755,.081,.151,wood);
      for(const s of [-1,1])box(x+s*.351,z+k*1.099,.043,.112,.097,.218,wood);
      box(x+.311*k,z,.359,.037,2.246,.042,steel);
      round(x+.314*k,z-1.068,.359,.017,.689,metal,7);
      wheel(x+.314*k,z-1.068,1.046,.054,.027,metal,black,'x',8);
      rod([x+.314*k,1.047,z-1.061],[x+.267*k,.563,z-.248],.009,black,5);
      rod([x+.361*k,.369,z+.797],[x+.361*k,.841,z+.982],.019,metal,6);
      round(x+.213*k,z-.724,.473,.079,.119,tint,8);
    }
    solidBox(x,z-.217,.372,.661,1.473,.121,tint);
    box(x,z-.955,.485,.32,.294,.067,tint);
    rod([x-.362,.845,z+.98],[x+.361,.845,z+.98],.034,coal,8);
    for(let j=-2;j<=2;j++)rod([x+.088*j,.297,z+.377],[x+.088*j,.303,z+1.084],.012,
      [0x95996a,red,steel,0x4c6974,red][j+2],6);
  }
  function mat(x,z,i){
    const c=[0x746373,0x526768,0x997569,0x686269][i%4];
    box(x,z,.019,.747,1.974,.022,c);
    box(x,z+.766,.041,.693,.035,.007,0xc0b6a4);
    box(x,z-.756,.042,.451,.204,.047,0xe6e1d6);
    if(i%3===0){
      box(x+.561,z+.731,.038,.139,.221,.08,0xba9f78);
      box(x+.559,z+.731,.114,.134,.211,.086,0xa78657);
    }
  }
  function glasswall(x,z0,z1,s){
    const n=Math.ceil((z1-z0)/2.36),d=(z1-z0)/n;
    for(let j=0;j<n;j++){
      const z=z0+d*(j+.5);
      box(x,z,.062,.121,d-.025,3.209,j%5?0x99958b:walnut);
      box(x+s*.074,z,.321,.053,d-.089,2.651,0xb4b5ac);
      box(x+s*.093,z,1.132,.028,d-.111,1.726,0xc3c3ba);
      box(x+s*.112,z,.194,.149,d-.167,.122,frame);
      box(x+s*.134,z,2.863,.061,d-.097,.074,glow);
      if(j%2===0)round(x+s*.206,z,.421,.008,1.837,steel,5);
    }
  }
  return {...f,bench,bar,rack,weight,cable,reformer,glasswall,mat};
}

export function weights(K,A){
  const {box,solidBox,round,rod,person,visitor,sign,rack,bench,weight,glasswall}=stations(K,A);
  const {lights}=bays(K,A);
  lights(16.19,33.014,-3.878,23.852,3.368,7,9,0xc0b5a6);
  glasswall(32.909,-3.758,22.139,-1);
  for(let j=0;j<4;j++)rack(19.713+j*3.15,1.589,j);
  for(let j=0;j<3;j++)rack(19.847+j*3.773,11.438,j+4);
  for(let j=0;j<4;j++)bench(19.717+j*3.343,6.387,1+j);
  for(let j=0;j<4;j++)bench(19.817+j*3.333,16.053,4+j);
  // Paired bells rest on tilted arms. One collision per free-standing
  // rack lets visitors step around either side without snagging a shaft.
  for(const x of [20.141,24.087,28.069]){
    solidBox(x,19.606,.176,3.282,.689,.593,frame);
    for(const k of [-1,1]){
      box(x+k*1.51,19.606,.021,.071,.963,.916,metal);
      box(x+k*1.51,19.606,.037,.127,1.114,.097,frame);
    }
    for(let tier=0;tier<2;tier++){
      const z=19.302+.427*tier,h=.496+tier*.343;
      box(x,z,h-.027,3.34,.306,.036,coal);
      for(let j=-3;j<=3;j++)weight(x+j*.448,z,h+.096,.179+.0063*j,true);
    }
  }
  for(const [i,[x,z,r]]of [[25.227,7.226,1.931],[31.217,13.304,1.734],
    [21.787,2.606,-1.341],[28.238,18.238,.851],[18.187,13.639,.581]].entries()){
    person(x,z,r,[0x6d3f34,0x374359,0x595451][i%3],'shirt',1.715+.03*i);
  }
  sign(['FREE WEIGHTS','프리웨이트 존'],32.742,9.582,2.697,3.493,.433,'W','#363536');
}

export function exercise(K,A){
  const {cardio,cable,box,solidBox,round,person,sign,glasswall,overhead}=stations(K,A);
  const {lights}=bays(K,A);
  lights(-33.017,4.884,.061,21.952,3.413,12,7,0xc7bcaf);
  lights(4.89,16.214,-4.527,19.236,3.416,4,8,0xc4baa8);
  glasswall(-32.91,.478,21.766,1);
  for(let i=0;i<10;i++){
    const x=-29.372+3.287*i;
    for(let k=0;k<2;k++)cardio(x,2.377+k*4.453,pi,i+k*2);
    if(i%2===0)overhead(x,.939,pi,i);
  }
  for(let i=0;i<8;i++){
    const x=-29.866+i*4.011;
    cable(x,11.197,i);
    cable(x,17.111,i+2);
  }
  for(let i=0;i<4;i++){
    for(let j=0;j<4;j++){
      const x=6.279+i*2.414,z=-1.347+5.421*j;
      cardio(x,z,pi,j===3?3+i%2:i+j);
      if(i%2===0)overhead(x,z-1.378,pi,i+j);
    }
  }
  for(const [x,z,r,n]of [[-29.248,4.511,1.817,1],[-26.351,13.413,-.29,2],[-18.997,14.274,-.939,3],
    [-9.616,15.101,1.175,4],[-4.936,5.023,2.379,5],[-4.149,19.937,1.284,6],
    [7.302,11.371,.55,7],[11.931,2.013,-1.957,8],[12.927,16.988,-2.946,9]]){
    person(x,z,r,n%3?0x747675:0x655449,n%2?'shirt':'knit',1.738+.052*Math.cos(n*2.197));
  }
  for(const k of [-1,1]){
    const x=k>0?15.133:4.506;
    solidBox(x,12.528,.044,.739,.602,1.346,0xaaaba3);
    box(x,12.205,.691,.488,.077,.387,black);
    box(x,12.124,.734,.417,.183,.063,steel);
    round(x,12.53,1.393,.261,.409,glass,12);
    round(x,12.53,1.801,.268,.042,white,12);
    for(const s of [-1,1])box(x+.078*s,12.203,.979,.051,.109,.111,s<0?red:navy);
  }
  sign('CARDIO  ·  유산소',-15.505,21.902,2.81,4.21,.507,'N');
}

export function training(K,A){
  const {box,solidBox,round,rod,profile,sign,person,mat,glasswall,reformer}=stations(K,A);
  const {lights}=bays(K,A);
  // Separate the mats and reformers with a ribbed timber return and
  // sightline through glass. There is room to pass at either end.
  lights(17.174,32.963,-25.861,-4.178,3.233,6,7,0xd8cbb5);
  glasswall(32.823,-25.651,-4.348,-1);
  for(let i=0;i<6;i++){
    const x=20.12+i*2.022;
    for(let j=0;j<3;j++)mat(x,-13.732+j*2.926,i+2*j);
    reformer(x,-19.128,i);
    reformer(x,-23.201,i+2);
  }
  box(25.317,-16.311,1.128,11.482,.069,2.021,glass);
  solidBox(25.317,-16.316,.064,11.482,.147,1.116,walnut);
  for(let i=0;i<6;i++){
    const x=19.652+i*2.254;
    box(x,-16.334,1.172,.056,.129,2.092,woodTint);
    for(let j=0;j<8;j++)box(x+.138*j,-16.225,.074,.043,.088,1.128,0x9a7351);
  }
  for(const x of [17.586,32.221]){
    for(let k=0;k<6;k++){
      const z=-18.473-1.134*k;
      round(x,z,.02,.153,1.198,[0x775e51,0x697986,0xb69e80][k%3],9);
      round(x,z,1.215,.121,.019,0x53483f,9);
    }
  }
  sign('P I L A T E S',24.588,-25.811,2.119,3.563,.394,'S',null,'#725949');
  box(24.596,-25.849,2.411,4.969,.062,.087,glow);
  person(18.367,-20.632,1.461,0x70645e,'shirt',1.747);
  person(29.543,-10.132,1.163,0x746051,'knit',1.621);
  person(19.074,-8.084,-1.349,0x71616d,'shirt',1.727);
  // Functional lane, two padded boxes and a steel suspension frame.
  lights(-4.764,16.894,-26.191,-4.547,3.427,7,7,0xc1b59e);
  // Rotation, balance and stretching bays share a timber-backed
  // equipment wall. It also absorbs the unbroken return of GX.
  for(let i=0;i<9;i++){
    const z=-24.526+i*2.361;
    box(16.85,z,.029,.066,2.347,3.228,walnut);
    box(16.79,z,.235,.071,2.262,2.638,i%3===0?0xa98961:0xc0a37e);
    box(16.745,z,2.833,.05,2.241,.064,glow);
    if(i!==1&&i!==4&&i!==7){
      for(let j=0;j<9;j++)box(16.717,z-.892+.22*j,.217,.103,.077,2.546,oak);
      continue;
    }
    // Keep the 24 cm recovery balls and both uprights flush against
    // the wall, beyond the full width of the aisle to the courts.
    for(let j=0;j<3;j++){
      const h=.316+j*.692;
      box(16.637,z,h,.251,1.907,.037,coal);
      rod([16.526,h+.091,z-.92],[16.526,h+.091,z+.92],.013,metal);
      for(let k=-1;k<=1;k++){
        const [x,t]=A.P(16.643,z+.61*k),r=.115-.009*j;
        const mat=[0x8a6350,0x575954,0x5c6f73][(k+1+i+j)%3];
        K.dome({x,z:t,y:A.y+h+r+.036,rx:r,ry:r,rz:r,mat,seg:10,rings:5,hemi:false});
      }
    }
    for(const k of [-1,1])solidBox(16.638,z+.943*k,.039,.241,.041,2.258,frame);
    sign('RECOVERY',16.748,z,2.519,1.448,.198,'W',null,'#383838');
  }
  for(let i=0;i<6;i++){
    const z=-20.464-i*.975;
    box(1.094,z,.041,.124,.955,3.563,walnut);
    box(1.157,z,.262,.035,.842,2.962,0x967552);
    for(let j=0;j<7;j++)box(1.206,z-.362+j*.119,.267,.052,.051,2.952,0x815a40);
  }
  box(-1.666,-19.869,.03,5.471,.057,3.448,walnut);
  box(-1.618,-19.782,.037,5.274,.121,2.498,0x545253);
  box(-1.612,-19.688,2.638,5.262,.052,.067,glow);
  for(let i=0;i<8;i++){
    const x=-4.091+.692*i;
    box(x,-19.687,.047,.065,.091,2.517,frame);
    for(const s of [-1,1]){
      const r=.058;
      rod([x+.173*s,.436,-19.608],[x+.173*s,2.075,-19.608],r,[0x816051,0x4c6467,0xa88966][i%3],8);
      round(x+.173*s,-19.608,2.013,.061,.135,coal,8);
    }
  }
  sign('FUNCTIONAL  TRAINING',-1.429,-19.816,3.045,3.939,.317,'S',null);
  for(const k of [-1,1]){
    box(5.978,-17.234+k*1.634,.02,19.834,.045,.011,0xe2dec2);
    for(let i=0;i<20;i++){
      const x=-3.541+i;
      box(x,-17.234+1.511*k,.021,.038,i%5?.197:.458,.009,0xe2dec2);
    }
  }
  for(let i=0;i<3;i++){
    const u=2.731+i*4.381,z=-17.014,h=.439+i*.112;
    solidBox(u,z,.024,.978,.714,h,0x453e37);
    box(u,z,.027,.994,.719,.041,0x756354);
    box(u,z,h-.013,.994,.721,.047,0x7a6853);
    for(const k of [-1,1]){
      box(u,z+.357*k,h*.66,.299,.032,.078,black);
      box(u,z+.379*k,h*.644,.231,.01,.039,frame);
    }
    sign(String(Math.round(h*100))+' cm',u,z-.369,h*.328,.317,.137,'N',null);
  }
  for(let i=0;i<9;i++)for(let j=0;j<2;j++)mat(-2.334+i*2.026,-12.284+j*3.177,i+j);
  for(let i=0;i<5;i++){
    const x=-3.419+3.766*i;
    solidBox(x,-6.253,.027,.101,.072,2.734,frame);
    box(x,-6.263,.031,.309,.28,.061,metal);
    if(i<4){
      const u=x+1.854;
      for(const k of [-1,1]){
        rod([u+.283*k,2.597,-6.236],[u+.374*k,1.631,-6.104],.018,0xa68d58);
        rod([u+.374*k,1.647,-6.104],[u+.268*k,1.468,-6.008],.013,coal);
        rod([u+.374*k,1.647,-6.104],[u+.512*k,1.468,-6.008],.013,coal);
        rod([u+.268*k,1.468,-6.008],[u+.512*k,1.468,-6.008],.024,frame);
      }
      rod([u-1.687,2.549,-6.141],[u+1.687,2.549,-6.141],.024,metal);
    }
  }
  box(4.111,-6.253,2.693,15.141,.119,.127,frame);
  sign('STRETCH  ·  RECOVERY',4.007,-6.177,2.775,2.846,.232,'S');
  for(let j=0;j<8;j++){
    const x=-3.225+j*.726,z=-14.423;
    profile(x,z,.027,[[0,.183,.183],[.059,.229,.229],[.181,.193,.193],[.217,.114,.114]],
      [0x4f5c62,0x4d4438,0x3e3e42][j%3],{n:9,rounded:false});
    for(const k of [-1,1])rod([x+k*.076,.188,z],[x+k*.076,.304,z],.019,frame);
    rod([x-.076,.302,z],[x+.076,.302,z],.02,metal);
  }
  person(8.603,-17.412,1.387,0x4a4a49,'shirt',1.785);
  person(3.74,-11.478,-.417,0x7f6267,'shirt',1.673);
  // The main 85 m running track is now over the swimming pool. This
  // low warm-up strip and exercise area are retained for the B4 floor.
  lights(-33.056,-4.771,-19.896,.057,3.363,9,6,0xd5c9b4);
  glasswall(-32.917,-18.726,-.082,1);
  for(const k of [-1,1]){
    box(-18,-8.749+k*7.507,.022,24.261,.037,.007,cream);
    box(-18+k*12.115,-8.757,.022,.036,14.986,.009,cream);
    for(let i=0;i<13;i++){
      const x=-29.731+i*1.924;
      box(x,-8.741+k*7.506,.022,.036,.204,.008,cream);
    }
  }
  for(let i=0;i<6;i++){
    const x=-26.821+i*3.497;
    for(let j=0;j<2;j++)mat(x,-12.528+j*7.292,i+2*j);
    if(i!==3){
      const [a,b]=A.P(x,-8.865);
      K.dome({x:a,z:b,y:A.y+.397,rx:.379,ry:.379,rz:.379,mat:i%2?0x62767b:0x9a8271,seg:14,rings:7,hemi:false});
      round(x,-8.865,.027,.278,.084,rubberTint,10);
    }
  }
  for(const z of [-8.193,-12.449,-16.136]){
    box(-29.918,z,.019,.081,.392,.017,glow,.63);
    box(-30.218,z,.019,.081,.392,.017,glow,-.63);
  }
  for(let i=0;i<8;i++){
    const x=-31.524+i*3.568;
    box(x,-19.818,.019,3.511,.119,3.287,walnut);
    box(x,-19.719,.181,3.269,.081,2.916,i%3===0?0xa88661:0xc1a78b);
    if(i===4||i===5)continue;
    box(x,-19.66,.331,2.026,.082,2.767,0x6f503e);
    for(let j=0;j<9;j++)rod([x-.817,.438+.291*j,-19.521],[x+.817,.438+.291*j,-19.521],.029,0xb99875);
    for(const k of [-1,1])box(x+k*.834,-19.557,.326,.064,.147,2.761,0xbd9268);
  }
  sign('수영장 기계실',-16.12,-19.613,2.579,2.169,.394,'S');
  person(-15.316,-7.947,-1.421,0x60504a,'shirt',1.737);
  person(-24.232,-12.63,1.291,0x8d8b7f,'knit',1.794);
}

export function fitnessWelcome(K,A){
  const {box,solidBox,round,sign,person,profile}=stations(K,A);
  const {lights,flower,landscape,sofa,guest}=bays(K,A);
  lights(4.924,16.131,19.224,24.119,3.417,4,2,0xc9bba6);
  lights(4.974,8.781,24.121,37.971,3.147,2,4,0xdbc9b1);
  box(6.941,30.932,.019,3.687,13.685,.017,'jwBasalt');
  for(let j=0;j<7;j++){
    const z=25.104+j*1.943;
    box(5.021,z,.019,.125,1.914,3.133,walnut);
    box(5.109,z,.147,.099,1.824,2.781,0x8c674a);
    if(j%2===0)landscape(5.198,z,pi/2,.731,1.584,1.571,j%3);
  }
  box(6.934,25.318,2.361,2.86,.168,.598,0x493629);
  for(const x of [5.634,8.285])round(x,25.322,2.924,.022,.221,metal,6);
  sign(['MARQUIS   ·   FITNESS','웨이트   ↑     GX  스튜디오   ↗'],6.935,25.415,2.659,2.735,.492,'S',null);
  sign('엘리베이터   ·   계단   ↑',6.937,25.219,2.658,2.682,.354,'N',null);
  for(let j=0;j<5;j++){
    const x=10.221+j*1.117;
    box(x,24.019,.017,1.099,.139,3.421,walnut);
    box(x,23.936,.139,1.031,.027,3.191,j%2?0x4e4034:0x5e473b);
  }
  solidBox(12.804,21.184,.167,5.091,.906,1.017,'jwBasalt');
  box(12.795,21.168,1.135,5.133,.944,.064,0x333033);
  box(12.804,21.197,.074,5.006,.784,.138,0x4a3826);
  box(12.801,20.787,.067,4.927,.038,.04,glow);
  box(12.81,21.183,2.516,5.151,.071,.054,steel);
  box(12.81,21.182,2.492,4.966,.074,.041,glow);
  for(const x of [10.596,15.122])round(x,21.188,2.565,.009,.847,metal,6);
  sign('FITNESS   ·   MARQUIS',12.574,23.904,1.976,3.924,.473,'N',null);
  sign('피트니스  데스크',12.771,20.715,.863,1.374,.191,'N',null);
  person(12.05,22.111,pi-.146,0x3a3434,'suit',1.727);
  person(12.651,20.074,.108,0x676257,'knit',1.689);
  flower(10.664,21.217,1.202,.704);
  box(12.114,21.337,1.209,.181,.197,.216,coal);
  box(12.115,21.349,1.342,.442,.064,.267,black);
  solidBox(14.835,23.209,.011,1.143,.669,2.683,walnut);
  for(let h=0;h<4;h++){
    const y=.347+h*.517;
    box(14.845,22.763,y,1.192,.291,.061,0x816547);
    for(let i=0;i<2;i++)for(let k=0;k<3;k++){
      profile(14.621+i*.507,22.779,y+.068+.097*k,[[0,.404,.374],[.046,.456,.401],[.093,.401,.38]],white,{n:8});
    }
  }
  // Timber bench at the end of the strength-training aisle.
  sofa(1.781,21.28,pi,3.054,0x966a4e);
  guest(1.446,21.227,pi-.102,3);
}
