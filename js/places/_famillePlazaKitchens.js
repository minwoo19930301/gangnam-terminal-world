import {bronze,gold,blackened,brushed,walnut,opal,contact,leafSpray,brickArch} from './_familleCraft.js';
import {fixtureLight,diningTable,plateStudy,brothPot} from './_familleRearTables.js';
import {vessel} from './_familleShowcase.js';
import {pi,sides,iron,cafeDark,chalk,roundSeal,bottleRow,fittedCounter,cupboard,tuckedChair} from './_famillePlazaFittings.js';

// The operator describes a mural opposite an open Italian kitchen. Build
// an original tiled landscape in successive washes beneath the relief trim.
function hillTown(K){
  return K.texture('famEttoreTown',1024,512,(g,w,h)=>{
    let seed=302;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const oval=(x,y,r,t,col)=>{
      g.beginPath();g.ellipse(x,y,r,t,0,0,2*pi);g.fillStyle=col;g.fill();
    };
    g.fillStyle='#f0ce92';g.fillRect(0,0,w,h);
    oval(674,134,79,79,'#de6b46');
    const hill=(u,y,r,t,paint)=>{
      g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=2)g.lineTo(x,y+r*Math.sin(x*.007+u)+t*Math.sin(.014*x-.3));
      g.lineTo(w,h);g.fillStyle=paint;g.fill();
    };
    hill(.2,214,57,11,'#9f9a77');
    hill(1.1,276,54,17,'#7c8863');
    for(let i=0;i<24;i++){
      const x=50+920*rnd(),y=245+36*Math.cos(x*.01)+54*rnd();
      if(i%4===1){oval(x,y-32,15,67,'#445d49');continue;}
      const t=24+54*rnd(),s=43+117*rnd();
      g.fillStyle=i%3===0?'#ecd8a4':'#d99664';g.fillRect(x-s/2,y-t,s,t);
      g.fillStyle='#a85034';
      g.beginPath();g.moveTo(x-s*.594,y-t);g.lineTo(x-s*.23,y-t-23);
      g.lineTo(x+s*.32,y-t-23);g.lineTo(x+s*.557,y-t);g.fill();
      g.fillStyle='#694536';
      for(let j=-1;j<=1;j++)g.fillRect(x+s*j*.286-4,y-t+7,8,14);
    }
    hill(2.82,338,35,-25,'#bf602d');
    hill(4.31,382,47,-6,'#df9c4e');
    for(let i=0;i<17;i++){
      const x=890*rnd()+26,y=370+29*Math.sin(.007*x);
      oval(x,y,9+rnd()*16,47+rnd()*41,'#3e6547');
    }
    hill(.03,447,51,11,'#536940');
    for(let i=0;i<14300;i++){
      g.fillStyle=i%2?'rgba(73,38,27,.085)':'rgba(242,226,193,.18)';
      g.fillRect(rnd()*w,rnd()*h,rnd()*9,1+rnd()*3);
    }
    g.fillStyle='rgba(54,42,28,.19)';
    for(let x=0;x<w;x+=64)g.fillRect(x,0,1.5,h);
    for(let y=0;y<h;y+=64)g.fillRect(0,y,w,1.5);
  });
}

function pastaRange(k){
  const {f,D}=k;
  const {box,disk}=f;
  const z=-D+.368;
  box(.763,z,.039,3.218,.456,.974,brushed,true);
  box(.763,z,1.012,3.318,.549,.073,iron);
  box(.763,z,1.086,3.285,.487,.013,brushed);
  box(.763,z,2.315,3.422,.612,.417,brushed);
  box(.763,z+.214,2.263,3.252,.075,.061,opal);
  box(.763,z,2.691,2.267,.351,.736,iron);
  for(let i=0;i<15;i++)box(-.728+.211*i,z+.318,2.423,.124,.014,.136,0x756f65);
  for(let i=0;i<5;i++){
    const x=-.46+i*.585;
    disk(x,z,1.088,.172,.036,iron,12);
    disk(x,z,1.125,.137,.018,0xa8472a,12);
    if(i%2===1){
      vessel(k.K,f,x,z,1.145,.147,.084,[[.681,0],[.857,.16],[1,1],[.97,1],[.839,.23],[0,.213]],iron);
      box(x+.197,z,1.194,.172,.053,.034,iron);
    }else{
      disk(x,z,1.146,.142,.24,brushed,12);
      disk(x,z,1.373,.149,.029,iron,12);
      disk(x,z,1.409,.042,.038,iron,10);
      for(const m of sides)box(x+m*.149,z,1.307,.089,.058,.04,iron);
    }
    box(x,z+.235,.132,.517,.047,.621,brushed);
    box(x,z+.264,.667,.409,.051,.035,iron);
    for(const m of sides)box(x+m*.147,z+.262,.867,.087,.034,.061,iron);
  }
}

export function ettore(k){
  const {K,W,D,H,f,orient,middle,staff,sale}=k;
  const {box,sign}=f;
  const terra=0xb86042,jade=0x426757,limestone=0xead2b0;
  sale(.913,-2.714,[['볼로네제 파스타','pasta',.576,-3.924],['버섯 리소토','risotto',1.229,-3.928]]);
  box(0,.087,2.572,W-.063,.207,.902,terra);
  box(middle,.194,2.674,1.932,.052,.723,limestone);
  sign('Ettore',middle,.225,3.025,1.715,.559,'#8b442a',{font:'Georgia'});
  for(const m of sides){
    box(middle+m*.892,.097,.019,.116,.206,2.723,jade);
    box(middle+m*.892,.097,.028,.158,.232,.198,bronze);
  }
  k.detail('회랑과 오픈 키친',()=>{
    const a=orient(-1.006,-.349);
    brickArch(K,a,{span:3.287,spring:1.593,crown:2.673,top:3.178,depth:.19,
      pier:.176,rim:.146,brick:'ccFamBuffBrick',ashlar:true});
    const range=orient(.957,-4.256);
    brickArch(K,range,{span:3.044,spring:1.935,crown:2.775,top:3.316,depth:.212,
      pier:.216,rim:.184,brick:'ccFamBuffBrick',ashlar:true});
    box(-1.721,-4.23,2.491,1.854,.151,.931,0xeccea0);
    box(-2.577,-4.23,.02,.196,.152,2.499,'ccFamBrick',true);
    for(const m of sides){
      box(m*(W/2-.153),-2.38,.022,.05,4.311,.748,jade);
      box(m*(W/2-.143),-2.38,.766,.071,4.398,.076,bronze);
    }
    const mural=orient(-W/2+.168,-2.397,pi/2);
    mural.box(0,.002,.948,3.302,.053,1.861,cafeDark);
    mural.face(hillTown(K),0,.036,1.015,3.154,1.712);
    mural.box(0,.153,2.808,3.42,.349,.086,jade);
    mural.box(0,.266,2.789,3.143,.033,.028,opal);
    for(const x of [-2.406,-1.354,-.258,.763,1.814,2.483]){
      box(x,-2.083,H-.134,.102,3.818,.158,walnut);
      box(x,-2.083,H-.141,.059,3.779,.016,bronze);
    }
    pastaRange(k);
    fittedCounter(k,{x:.866,z:-4.031,w:3.372,front:k.reeds,top:k.limestone,trim:gold});
    staff(.448,-4.757,0xf2efe6,-.041);
    staff(1.782,-4.838,0x855645,-.469);
    const left=orient(-1.751,-D+.319);
    left.box(0,0,.043,1.603,.296,.914,cafeDark,true);
    cupboard(k,left,1.608,0,1.438,{wood:walnut,n:5});
    bottleRow(k,left,0,.078,.961,9,.142);
    for(const x of [-1.801,-.476]){
      diningTable(k,orient(x,-1.941),{food:x< -1?1:5,colour:jade,occupied:x<-1?1:-1});
      fixtureLight(k,f,x,-1.913,2.137,.311,terra,0,H-.124);
    }
    for(const x of [.07,.989,1.889])fixtureLight(k,f,x,-3.573,2.148,.161,greenCopper,3,H-.122);
    const menu=orient(W/2-.167,-2.358,-pi/2);
    menu.box(0,.043,1.105,1.237,.059,.986,walnut);
    menu.box(0,.079,1.151,1.141,.029,.892,0xede0c9);
    menu.sign('Ettore',0,.105,1.907,.928,.182,'#813e31');
    for(const [i,u] of ['볼로네제 파스타','버섯 리소토'].entries()){
      const x=i*.526-.263;
      plateStudy(k,menu,i?7:5,x,.107,1.578,.423);
      menu.sign(u,x,.108,1.271,.449,.095,'#684537');
    }
    for(const x of [-2.359,2.436]){
      f.disk(x,-3.559,.031,.182,.369,terra,12,true);
      leafSpray(K,f,k.rod,x,-3.559,.394,.678);
    }
  });
}
const greenCopper={color:0x5a7b67,gloss:.37};


function calavera(K){
  return K.texture('famSugarWreath',512,512,(g,w,h)=>{
    const d=(x,y,r,s,col,roll=0)=>{
      g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,s,roll,0,2*pi);g.fill();
    };
    g.fillStyle='#285557';g.fillRect(0,0,w,h);
    for(let i=0;i<20;i++){
      const a=i*pi*.1;
      const x=256+221*Math.cos(a),y=256+221*Math.sin(a);
      d(x,y,27,37,i%2?'#d8533b':'#e29730',a);
      d(x,y,15,15,'#f9bd4b');
    }
    d(256,252,184,183,'#234247');
    d(256,212,127,118,'#f0d397');
    d(256,268,108,67,'#f0d397');
    d(256,323,69,64,'#f0d397');
    for(let j=0;j<9;j++)d(256+Math.sin(j*2*pi/9)*22,158+Math.cos(j*2*pi/9)*22,11,16,'#b5483a',-j*2*pi/9);
    d(256,158,13,13,'#f19736');
    for(const m of sides){
      const x=256+56*m;
      for(let j=0;j<13;j++)d(x+Math.sin(j*2*pi/13)*38,236+Math.cos(j*2*pi/13)*38,11,14,j%2?'#df7836':'#cb4f41',-j*2*pi/13);
      d(x,236,32,32,'#432e31');d(x,236,16,16,'#508588');d(x,236,7,7,'#ed9c38');
      d(256+m*9,282,9,19,'#743b39',.543*m);
      for(let i=0;i<5;i++)d(256+m*(10+i*11),330-i*4,3,11,'#743b39',m*.138);
      for(let i=0;i<4;i++)d(256+m*(63+i*12),164+i*8,4,4,'#267570');
    }
    g.lineWidth=4;g.strokeStyle='#743b39';g.beginPath();g.moveTo(198,310);
    g.quadraticCurveTo(256,345,313,310);g.stroke();
  });
}

// Rows of festive paper sway below the beams between the pass and the tables.
// Each paper flag has a notched bottom and a pale rosette.
function paperStreet(k,z,phase){
  const {f,W,H,K}=k;
  const colours=[0xe79924,0xa3415c,0x348488,0xe4b834,0x638454,0xb75838];
  const hang=t=>[t*(W-.285),z+.234*t,H-.546+.387*(2*t)**2];
  const norm=[Math.sin(k.angle),0,Math.cos(k.angle)];
  for(let n=0;n<11;n++){
    const a=hang(n/11-.5),b=hang((n+1)/11-.5);
    k.rod(f.xyz(...a),f.xyz(...b),.014,iron);
    const point=(u,v)=>f.xyz(a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])-.064*v,a[2]+u*(b[2]-a[2])-.293*v);
    const colour=colours[(phase+n)%6];
    for(let j=0;j<5;j++){
      const t=.045+j*.182;
      const v=j%2?.925:1;
      const q=[point(t,0),point(t+.183,0),point(t+.183,v),point(t,v)];
      K.quad(colour,q,norm);
      K.quad(colour,q,norm.map(n=>-n));
    }
    const centre=point(.5,.48);
    for(let j=0;j<7;j++){
      const t=2*pi*j/7;
      const p=point(.5+.24*Math.sin(t),.476+.212*Math.cos(t));
      const q=point(.5+.24*Math.sin(t+.71),.476+.212*Math.cos(t+.71));
      K.quad(0xfad48e,[p,q,centre,centre],norm);
    }
    if(n%2===0){
      f.disk(a[0],a[1],a[2]-.109,.028,.112,blackened,8);
      const p=f.at(a[0],a[1]);
      K.dome({x:p.x,z:p.z,y:a[2]-.137,rx:.043,ry:.057,rz:.043,hemi:false,seg:8,rings:5,mat:opal});
    }
  }
}

function agave(k,x,z){
  const {f,K}=k;
  const shape=[[.764,0],[1,.724],[.818,.875],[.928,1],[.756,1]];
  vessel(K,f,x,z,.034,.208,.412,shape,0xa75939,12);
  f.disk(x,z,.431,.153,.015,0x5a4932,12);
  f.disk(x,z,.039,.154,.344,0x9f5133,10,true);
  for(let i=0;i<18;i++){
    const a=i*2.4,len=.178+.134*(i%4)/3;
    const aim=(r,h,o)=>f.xyz(x+r*Math.sin(a)+o*Math.cos(a),z+r*Math.cos(a)-o*Math.sin(a),h);
    const stem=aim(.01,.436,0),l=aim(len*.578,.594,-.052),r=aim(len*.578,.594,.052);
    const tip=aim(len,.812+.439*Math.sin(1.42*i)**2,0);
    const n=[Math.sin(k.angle+a),.42,Math.cos(k.angle+a)];
    K.quad(i%2?0x63845d:0x7e9764,[stem,l,tip,r],n);
    K.quad(0x4d715b,[stem,l,tip,r],n.map(v=>-v));
  }
}

export function sugarSkull(k){
  const {W,D,H,K,f,orient,sale,staff}=k;
  const {box,sign}=f;
  const teal=0x286164,fire=0xb95834,mango=0xe3a344;
  sale(.079,-2.115,[['타코 플래터','taco',-.248,-3.619],['몰카헤테 화이타','steak',.433,-3.649]]);
  box(0,.046,2.603,W-.092,.163,.833,teal);
  box(0,.154,2.632,W-.143,.083,.042,mango);
  box(0,.148,3.35,W-.142,.074,.048,mango);
  sign('SUGAR SKULL',.282,.154,3.014,2.509,.393,'#ffe7b8');
  k.detail('종이 장식과 칸티나',()=>{
    const art=calavera(K);
    f.face(art,-1.246,.173,2.676,.686,.659);
    for(const m of sides){
      const x=(W/2-.187)*m;
      box(x,.017,.028,.305,.226,2.579,teal);
      for(let i=0;i<11;i++){
        const y=i*.217+.116;
        box(x,.137,y,.216,.019,.215,i%2===0?fire:mango);
        box(x,.158,y+.066,.079,.021,.068,teal);
      }
      const side=orient(m*(W/2-.163),-2.245,-m*pi/2);
      side.box(0,.019,.192,3.665,.058,.717,teal);
      for(const t of [-1.26,0,1.26]){
        side.box(t,.067,1.195,1.062,.059,1.176,mango);
        side.face(art,t,.104,1.271,.929,1.013);
      }
      side.box(0,.088,.879,3.677,.119,.089,cafeDark);
      agave(k,m*1.243,-.638);
    }
    for(const [j,z] of [-1.121,-2.516,-3.845].entries())paperStreet(k,z,j);
    fittedCounter(k,{x:0,z:-3.733,w:2.936,top:walnut,front:teal,terminal:-1});
    for(let i=0;i<14;i++){
      const x=-1.305+i*.199;
      box(x,-3.411,.258,.176,.037,.41,i%2?fire:mango);
      box(x,-3.387,.39,.094,.029,.124,i%2?teal:chalk);
    }
    staff(-.531,-4.441,0x476c64,.207);
    const back=orient(0,-D+.156);
    back.box(0,.021,.134,3.338,.05,2.948,teal);
    back.box(0,.085,1.269,1.363,.077,1.417,mango);
    back.face(art,0,.128,1.327,1.247,1.286);
    for(const m of sides)for(let i=0;i<4;i++){
      const x=m*1.171,y=1.044+i*.478;
      back.box(x,.117,y,.792,.194,.053,walnut);
      back.box(x,.178,y-.026,.746,.027,.03,opal);
      bottleRow(k,back,x,.159,y+.053,5,.138,(i+1)%3);
    }
    for(const m of sides){
      const x=m*1.251;
      f.box(x,-2.023,.117,.259,.258,.617,cafeDark);
      f.disk(x,-2.023,.706,.342,.074,mango,16,true);
      f.disk(x,-2.023,.778,.329,.009,0xb68a5d,16);
      for(const d of sides)tuckedChair(k,x,-2.023+d*.649,d>0?pi:0,m>0?teal:fire,d===m?0x674d4c:null);
      brothPot(k,f,x,-2.023,.79,7,.662);
      fixtureLight(k,f,x,-1.792,2.124,.178,m>0?fire:teal,1,H-.088);
    }
  });
}


function lantern(k,x,z,h,tint,r=.191){
  const {K,H,f}=k;
  const height=r*1.546;
  f.disk(x,z,h+height,.012,H-h-height,iron,8);
  f.disk(x,z,H-.066,.088,.068,bronze,10);
  const profile=[[.52,0],[.727,.067],[.929,.256],[1,.463],[.982,.61],[.876,.807],[.55,1]];
  vessel(K,f,x,z,h,r,height,profile,tint,16);
  f.disk(x,z,h-.028,.599*r,.034,gold,12);
  f.disk(x,z,h-.032,.491*r,.012,opal,12);
  for(const [u,radius] of [[.068,.74],[.254,.938],[.464,1.013],[.61,.99],[.807,.884]]){
    f.disk(x,z,h+u*height,radius*r,.011,bronze,16);
  }
  f.disk(x,z,h+height,.565*r,.046,gold,12);
}

function steamBasket(k,f,u,z,h,stack){
  const bamboo=0xd8a66b;
  for(let j=0;j<stack;j++){
    const y=h+j*.093;
    f.disk(u,z,y,.164,.092,bamboo,14);
    f.disk(u,z,y+.008,.166,.016,0x895d39,14);
    f.disk(u,z,y+.064,.166,.013,0xf2cf98,14);
  }
  const y=h+stack*.093;
  f.disk(u,z,y,.139,.008,0x968252,14);
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    const p=f.at(u+.073*Math.sin(a),z+.073*Math.cos(a));
    k.K.dome({x:p.x,z:p.z,y:y+.009,rx:.043,ry:.064,rz:.051,hemi:true,seg:8,rings:4,mat:0xf5e3ca});
  }
}

function latticeBay(k,f,w,h){
  f.box(0,0,.786,w,.047,h,0x573c31);
  for(const m of sides)f.box(m*(w/2-.04),.025,.775,.049,.058,h+.06,gold);
  const pitch=(w-.1)/4;
  for(let i=0;i<4;i++){
    const x=-w/2+.051+pitch*(i+.5);
    for(let j=0;j<6;j++){
      const y=.782+(j+.5)*h/6;
      f.box(x,.054,y,.174,.028,.231,i%2===j%2?0xc68c5a:0x875e46);
      f.box(x,.075,y+.018,.141,.026,.193,0x51382e);
      f.box(x,.095,y+.027,.104,.022,.169,0x916b49);
      f.box(x,.113,y+.049,.079,.023,.125,0x51382e);
    }
  }
}

export function chai(k){
  const {W,D,H,K,f,orient,sale,staff}=k;
  const {box,sign}=f;
  const oxblood=0x743530,red={tex:'emit',color:0xe17a39};
  sale(.195,-6.774,[['고기짬뽕','noodles',-.392,-7.683],['하가우','dumplings',.277,-7.669]]);
  box(0,.093,2.583,W-.122,.172,.826,cafeDark);
  box(0,.174,2.68,W-.282,.057,.631,blackened);
  sign('Chai797',-.174,.211,3.011,2.139,.469,'#f2e4c9');
  sign('PLUS',1.081,.211,2.925,.436,.133,'#c09c60');
  for(const m of sides){
    box(m*1.487,.046,.023,.376,.199,2.571,cafeDark);
    box(m*1.487,.15,.039,.068,.026,2.472,gold);
    box(m*.871,.046,.023,.074,.217,2.571,oxblood);
  }
  k.detail('딤섬과 홍등, 격자벽',()=>{
    for(const m of sides){
      const side=orient(m*(W/2-.147),-D/2,-m*pi/2);
      side.box(0,.02,.026,D-.35,.046,.71,cafeDark);
      side.box(0,.075,.726,D-.35,.066,.063,gold);
      side.box(0,.113,H-.449,D-.35,.252,.293,cafeDark);
      side.box(0,.184,H-.474,D-.413,.047,.034,opal);
      for(const z of [-1.664,-4.157,-6.45,-9.265]){
        const panel=orient(m*(W/2-.174),z,-m*pi/2);
        latticeBay(k,panel,1.623,1.934);
      }
    }
    for(const z of [-1.147,-3.698,-6.16,-8.689]){
      box(0,z,H-.22,W-.353,.128,.23,cafeDark);
      box(0,z,H-.233,W-.412,.044,.029,gold);
      for(const m of sides)lantern(k,m*.88,z,2.123+.132*m,m>0?red:opal);
    }
    for(const m of sides){
      // Slim row of two-tops with a 1.3 m central passage.
      for(const [i,z] of [-1.895,-4.468].entries()){
        const x=m*1.146;
        const paper=0xe9d5b2;
        f.disk(x,z,.046,.224,.06,bronze,12);
        f.disk(x,z,.106,.073,.556,iron,10);
        box(x,z,.664,.779,.812,.099,cafeDark,true);
        box(x,z,.76,.742,.778,.015,0x926740);
        for(const d of sides){
          const seated=d===m&&i===(m>0?1:0);
          tuckedChair(k,x,z+d*.683,d>0?pi:0,oxblood,seated?(m>0?0xcb8b73:0x4c535a):null);
          f.disk(x+.087*d,z+.267*d,.777,.106,.015,paper,12);
          f.disk(x+.264*d,z+.197*d,.776,.048,.089,chalk,10);
          for(const s of sides)box(x-.177*d+s*.012,z+.166*d,.786,.009,.314,.011,iron);
        }
        if(i===0)steamBasket(k,f,x,z,.789,m>0?2:1);
        else brothPot(k,f,x,z,.78,3,.783);
      }
    }
    fittedCounter(k,{z:-7.746,w:2.898,top:k.limestone,front:oxblood,terminal:1});
    staff(.198,-8.504,0x28312f,-.071);
    staff(-.583,-9.634,0xe5ded1,.74);
    for(const m of sides){
      const u=m*1.31;
      box(u,-9.561,.054,.654,2.734,.873,iron,true);
      box(u,-9.561,.921,.736,2.761,.064,brushed);
      box(u,-9.582,2.085,.796,2.723,.478,brushed);
      box(u-m*.404,-9.582,2.155,.021,2.689,.047,bronze);
      box(u,-9.582,2.063,.059,2.431,.03,opal);
      for(let i=0;i<5;i++)steamBasket(k,f,u,-8.559-i*.503,.988,(i*3+4+m)%5+1);
    }
    const back=orient(0,-D+.27);
    cupboard(k,back,1.846,.086,1.124,{n:6,wood:cafeDark,colour:chalk});
    for(const x of [-.97,.97])lantern(k,x,-7.753,2.133,opal,.142);
    for(const u of [-1.168,1.163]){
      box(u,-6.04,.064,.344,.344,.548,cafeDark,true);
      f.disk(u,-6.04,.597,.221,.251,0x5e7573,14);
      leafSpray(K,f,k.rod,u,-6.04,.832,.743);
    }
    for(const m of sides){
      box(m*1.191,.081,1.137,.37,.062,.831,0x5e342a);
      for(let j=0;j<6;j++){
        const x=m*1.191+(j-2.5)*.057;
        box(x,.119,1.187,.024,.041,.739,j%2===0?bronze:gold);
      }
    }
  });
}

