// BP4-6, the white brick portal and dining-car booths in garden photos
// 15–17. Room limits are fitted to the surveyed parking roof. The aisle,
// not an independent floor slab, runs all the way through this room.
import {bronze,brushed,opal,contact,brickArch} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';
import {fixtureLight} from './_familleRearTables.js';
import {deckCup,deckPlant,gardenWindow} from './_familleDeck.js';
import {hallFrame} from './_familleGardenSheds.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';

const pi=Math.PI,both=[-1,1];
const bounds=[121.58,1.395,156.42,8.779];
const slate={tex:'darkstone',color:0x5f5d58,scale:[1.58,1.12],gloss:.253};
const iron={color:0x272729,gloss:.433},waln={tex:'wood',color:0x884836,scale:[1.14,1.644]};
const oak={tex:'wood',color:0xb57e48,scale:[1.603,1.486]};
const navy={color:0x24384b,gloss:.396},carriage={color:0x183548,gloss:.415};
const brass={color:0xc09757,gloss:.553},wood={tex:'wood',color:0x662e22};
const copper={color:0xb56e44,gloss:.629},jade={color:0x78a293,gloss:.467};
const red={color:0xa54436,gloss:.31},wine=0x74382c,linen=0xe7e3cf,black=0x161b1d;
const glow={tex:'emit',color:0xffcc87},amber={tex:'emit',color:0xffe2ab};
const china={color:0xe8e4d7,gloss:.593};

function wallBrick(K){
  return K.texture('famNulangLimewash',768,512,(g,w,h)=>{
    const rand=K.rand(336991);
    g.fillStyle='#a89f91';g.fillRect(0,0,w,h);
    for(let row=0;row<16;row++)for(let col=-1;col<8;col++){
      const x=96*col+48*(row%2),y=32*row,base=208+Math.floor(rand()*31);
      g.fillStyle='rgb('+base+','+(base-6)+','+(base-18)+')';
      g.fillRect(x+.86,y+1,94.3,30.5);
      for(let i=0;i<26;i++){
        g.fillStyle=i%3?'#fdf9e61f':'#8e755923';
        g.fillRect(x+rand()*84,y+rand()*26,.89+rand()*9,.75+rand()*4);
      }
      g.fillStyle='#fdf9e671';g.fillRect(x+2,y+1,91,1.41);
      g.fillStyle='#78645348';g.fillRect(x+1,y+29,94,1.41);
    }
    for(let i=0;i<29789;i++){
      g.fillStyle=i%2?'#65564727':'#faf1e23d';
      g.fillRect(rand()*w,rand()*h,.511+rand()*2.11,rand()*1.83);
    }
  },[1.781,1.202]);
}


// A decorative river panorama, drawn once. Each carriage bay gets its own
// part of the same picture. This is an imagined painting, not a survey.
function skyline(K){
  return K.texture('famNulangCabinPanel',1024,176,(g,w,h)=>{
    const rnd=K.rand(454127);
    const sky=g.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#273839'],[.407,'#709288'],[.677,'#e2b971'],[1,'#547d78']])sky.addColorStop(t,c);
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#f4d29a';g.beginPath();g.arc(574,58,31,0,pi*2);g.fill();
    for(let n=0;n<45;n++){
      g.fillStyle=n%2?'#e8ca8f36':'#39565126';
      g.fillRect(rnd()*w,34+rnd()*48,27+61*rnd(),.9+rnd()*1.63);
    }
    for(let r=0;r<3;r++){
      let x=-26;
      while(x<w){
        const a=14+rnd()*(14+r*8),y=116-15-rnd()*(56-r*14);
        g.fillStyle=['#759181','#3f6967','#253e41'][r];
        g.fillRect(x,y,a,120-y);
        g.fillStyle='#27393983';g.fillRect(x,y,a,2.3);
        if(r&&rnd()<.761){
          g.fillStyle=r===2?'#284341':'#3a625a';
          g.fillRect(x+a*.131,y-8,a*.687,8.7);
          g.fillRect(x+a*.292,y-18,a*.343,11);
          g.fillRect(x+a*.462,y-31,1.4,14);
        }
        for(let col=x+3;col<x+a-2;col+=4.9){
          for(let row=y+4;row<115;row+=6.1){
            g.fillStyle=rnd()>.71?'#e8b96d':'#a4af8f71';
            g.fillRect(col,row,1.4+rnd()*1.1,2+rnd()*1.53);
          }
        }
        x+=a+1.8;
      }
    }
    g.fillStyle='#253b3c';g.fillRect(0,114,w,6);
    g.fillStyle='#a58e59';g.fillRect(0,116,w,1.944);
    for(let i=0;i<1541;i++){
      const x=rnd()*w,y=121+rnd()*59;
      g.fillStyle=i%4===0||Math.abs(x-574)<23?'#fbe0aaa2':'#20353341';
      g.fillRect(x,y,2.4+rnd()*18,.66+rnd()*1.65);
    }
    for (const a of [233,436,867]){
      g.fillStyle='#243a33';g.beginPath();g.moveTo(a-24,134);g.lineTo(a+23,133);g.lineTo(a+13,139);g.lineTo(a-16,139);g.fill();
      g.fillRect(a-6,107,1,29);
      g.fillStyle='#b35234';g.beginPath();g.moveTo(a-5,107);g.lineTo(a+9,130);g.lineTo(a-5,131);g.fill();
    }
    for(let n=0;n<7211;n++){
      g.fillStyle=n%2?'#47625929':'#e6d39632';
      g.fillRect(rnd()*w,rnd()*h,.75+rnd()*2.347,.89+rnd());
    }
  },[1,1]);
}

function slateFloor(K){
  return K.texture('famNulangFlagstones',704,528,(g,w,h)=>{
    const rnd=K.rand(342492);
    g.fillStyle='#202323';g.fillRect(0,0,w,h);
    for(let j=0;j<6;j++)for(let i=-1;i<=4;i++){
      const v=54+Math.floor(rnd()*13),x=i*176+(j%2)*88,y=j*88;
      g.fillStyle='rgb('+(v+2)+','+v+','+(v-3)+')';g.fillRect(x+.739,y+.822,174.457,86.736);
      g.fillStyle='#e6e5de43';g.fillRect(x+.631,y+.86,172.678,.757);
      for(let n=0;n<113;n++){
        g.fillStyle=n%3?'#534f5117':'#aaa69612';
        g.fillRect(x+2+rnd()*151,y+1+rnd()*82,2+rnd()*20,.386+rnd()*1.7);
      }
    }
    for(let n=0;n<8626;n++){
      g.fillStyle=n%2?'#ccc6c337':'#1818163c';
      g.fillRect(rnd()*w,rnd()*h,.361+rnd()*1.54,.414+rnd());
    }
  },[3.648,2.736]);
}

// The end wall faces the aisle directly. Concentric ironwork, brass
// knuckles and a ring of warm bulbs mark the end of the carriage.
function endPanel(k){
  const f=k.frame(121.743,5.563,0,k.R+pi/2);
  f.box(0,.015,.013,2.045,.079,2.629,waln);
  f.box(0,.046,.113,1.979,.092,2.481,carriage);
  f.box(0,.087,.984,1.709,.07,1.489,0x214447);
  for(const m of both){
    for(const dx of [.781,.914])f.box(m*dx,.124,.167,.024,.029,2.223,brass);
    f.box(m*.931,.083,.096,.117,.173,2.331,wood);
    f.box(m*.908,.178,.122,.069,.081,2.125,waln);
    f.box(m*.907,.179,2.241,.13,.122,.122,bronze);
    globe(k,f,m*.907,.197,2.427,.106);
  }
  for(const y of [.098,.902,.974,2.51,2.639])f.box(0,.137,y,2.088,.144,.053,brass);
  for(let n=-5;n<=5;n++)f.box(n*.144,.121,.261,.063,.075,.499,waln);
  const ring=(angle,r,z=.193)=>f.xyz(r*Math.sin(angle),z,1.743+r*Math.cos(angle));
  for(let n=0;n<36;n++){
    const a=pi*n/18,b=pi*(n+1)/18;
    for(const r of [.318,.591,.683])k.beam(ring(a,r),ring(b,r),r===.683?.041:.023,r===.591?bronze:brass);
    k.beam(ring(a,.321),ring((a+b)/2,.564),n%2?.019:.032,n%2?bronze:copper);
    if(n%3===0)globe(k,f,.639*Math.sin(a),.18,1.743+.639*Math.cos(a),.027);
  }
  f.sign('M  N',0,.203,1.746,.521,.179,'#e8d09f',{font:'Georgia',pxPerM:235});
}


function globe(k,f,s,z,y,r){
  const q=f.at(s,z);
  k.K.dome({...q,y:f.xyz(s,z,y)[1],rx:r,ry:r,rz:r,mat:amber,hemi:false,seg:10,rings:6});
}

function halfRound(k,f,rad,base,rise,archDepth){
  const rim=t=>[rad*Math.cos(t),base+rise*Math.sin(t)];
  const v=(t,z=archDepth)=>{const [x,y]=rim(t);return f.xyz(x,z,y)};
  const orient=f.at(0).rotY;
  for(let n=0;n<22;n++){
    const a=n*pi/22,b=(n+1)*pi/22;
    k.beam(v(a),v(b),.067,navy);
    const p=f.xyz(0,archDepth-.023,base);
    k.K.triangle(k.glass,[p,v(a,archDepth-.023),v(b,archDepth-.023)],
      [Math.sin(orient),0,Math.cos(orient)],[[.5,0],[1,1],[0,1]]);
  }
  for(const t of [pi/6,pi/3,pi/2,2*pi/3,5*pi/6])
    k.beam(f.xyz(0,archDepth,base),v(t),.027,brass);
}


function menuScreen(K){
  const key=K.texture('famNulangPaperScreen',384,672,(g,w,h)=>{
    const rand=K.rand(950007);
    const disk=(x,y,r,s,fill,angle=0)=>{
      g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r,s,angle,0,2*pi);g.fill();
    };
    const print=(str,y,px,col='#ece3c4',font='Georgia')=>{
      g.fillStyle=col;g.font='bold '+px+'px '+font;g.textAlign='center';g.textBaseline='middle';
      g.fillText(str,w/2,y,w-62);
    };
    g.fillStyle='#19313b';g.fillRect(0,0,w,h);
    g.fillStyle='#d6c7a9';g.fillRect(14,14,w-28,4);g.fillRect(14,h-18,w-28,4);
    g.fillStyle='#d3b488';g.fillRect(14,12,4,h-24);g.fillRect(w-18,12,4,h-24);
    print('MODERN  NÜLANG',68,33);
    print('모던눌랑',118,27,'#e4caa1','"Apple SD Gothic Neo",sans-serif');
    disk(192,334,152,148,'#122126');
    disk(192,323,153,149,'#c8bdaa');
    disk(192,319,149,144,'#ede5d4');
    disk(192,318,137,134,'#afbfc2');
    disk(192,318,133,130,'#efebe1');
    disk(192,320,108,105,'#743922');
    for(let j=0;j<47;j++){
      const a=j*2.407,b=96*Math.sqrt((j+.033)/47);
      const x=192+b*Math.sin(a),y=318+b*Math.cos(a);
      const base=['#7a3e24','#864328','#a2462a','#4b642f','#b37336','#672d21'][j%6];
      disk(x,y+4,20,17,'#422417',a);
      disk(x,y,20,18,base,a);
      disk(x-4,y-6,12,6,j%3?'#b86933':'#d48c56',a);
      for(let p=0;p<9;p++)disk(x+rand()*23-12,y+rand()*25-13,1.3+rand()*2,.7+rand()*3,p%2?'#351d15':'#da956755',a);
    }
    for(let i=0;i<9;i++){
      const a=2.41*i,b=26*Math.sqrt(i+.36);
      disk(192+b*Math.sin(a),310+b*Math.cos(a),7,24,i%3?'#73933e':'#a1af58',a);
    }
    print('블랙페퍼 안심 스테이크',543,32,'#f2ddbb','"Apple SD Gothic Neo",sans-serif');
    print('XO소스 게살볶음밥',594,31,'#f2ddbb','"Apple SD Gothic Neo",sans-serif');
  });
  return K.material('famNulangWindowDisplay',new K.THREE.MeshBasicMaterial({
    map:K.T.surface(key).tex,toneMapped:false
  }));
}


function entry(k,room,brick){
  const f=k.frame(139,room.front);
  brickArch(k.K,f,{span:3.038,spring:2.398,crown:3.527,top:4.059,
    depth:.421,rim:.229,pier:.323,brick,ashlar:true});
  halfRound(k,f,1.452,2.433,1.027,.103);
  f.box(0,.105,2.331,3.031,.189,.136,navy);
  f.box(0,.209,2.334,2.999,.032,.052,brass);
  f.box(0,.192,3.838,4.133,.287,.664,navy);
  f.box(0,.362,3.897,4.051,.041,.533,0x1e3441);
  for(const y of [3.866,4.394])f.box(0,.362,y,4.017,.079,.026,brass);
  f.sign('MODERN  NÜLANG',0,.396,4.181,3.43,.338,'#efdab2',{font:'Georgia'});
  f.sign('모던눌랑',0,.398,3.978,1.171,.121,'#fff1d8');
  f.box(0,.416,.017,3.339,1.913,.031,slate);
  for(let j=0;j<4;j++)f.box(0,j*.392-.127,.046,3.212,.031,.012,0xb5aca0);
  for(const m of both){
    const a=m*1.439;
    f.box(a,.009,.021,.156,.224,2.311,wood,true);
    f.box(a,.147,.021,.044,.081,2.273,brass);
    f.box(a,-.642,.029,.122,1.269,.352,navy,true);
    f.box(a,-.642,.322,.05,1.236,1.892,k.glass);
    for(const dz of [-1.228,-.096])f.box(a,dz,.217,.137,.136,2.031,wood,true);
    for(const y of [.482,1.652,2.074,2.211])f.box(a,-.646,y,.094,1.236,.066,wood);
    f.box(a-.091*m,-1.126,.831,.069,.046,.596,brass);
    // A double lantern on the masonry at both spring points.
    f.box(m*1.716,.269,1.982,.197,.186,.392,iron);
    f.box(m*1.716,.406,2.235,.093,.514,.084,bronze);
    f.disk(m*1.716,.636,2.086,.071,.189,iron,8);
    globe(k,f,m*1.716,.636,1.976,.142);
    f.disk(m*1.716,.636,1.806,.072,.073,bronze,8);
  }
  const board=k.frame(136.622,9.487,0,k.R-.306);
  board.box(0,0,.017,.733,.523,.127,iron,true);
  board.box(0,0,.124,.603,.233,.641,navy,true);
  board.box(0,0,.56,.701,.209,1.239,iron,true);
  board.box(0,.109,.631,.624,.039,1.108,0xe6dcc4);
  board.face(menuScreen(k.K),0,.138,.632,.618,1.104);
}

function shell(k,room,brick){
  const {left,right,rear,front,spring,pitch,count,len,d,v}=room;
  const f=k.frame(left,front);
  k.K.hpoly({tex:slateFloor(k.K),gloss:.171},k.rect(...bounds),k.Y+.016,true,undefined,k.R);
  for(let i=0;i<=count;i++){
    const s=i*pitch;
    f.box(s,0,.014,.273,.316,spring,brick,true);
    f.box(s,0,.013,.391,.442,.492,slate);
    f.box(s,0,3.374,.39,.419,.194,brick);
    f.box(s,0,3.548,.433,.499,.094,brass);
    if(i===count)continue;
    const a=s+.131,b=s+pitch-.131,c=(a+b)*.5;
    if(i!==4){
      const sill=i>=6?1.034:.725;
      f.box(c,.001,.012,b-a,.281,sill,brick,true);
      f.box(c,.036,sill,b-a+.033,.394,.089,slate);
      gardenWindow(k,f,a,b,0,sill+.072,3.492,4,iron);
      f.box(c,.019,2.318,b-a,.144,.074,iron);
      f.box(c,.042,3.467,b-a,.271,.21,brick);
      gardenWindow(k,f,a,b,.037,3.651,spring-.111,6,navy);
    }
    if(i===4)f.box(c,.049,4.179,b-a,.25,spring-4.189,brick);
    if(i<4||i===8){
      f.box(c,-d,.022,pitch+.014,.168,spring-.038,brick,true);
    }else{
      f.box(c,-d,.002,pitch,.137,1.138,brick,true);
      gardenWindow(k,f,s,s+pitch,-d,1.114,spring-.069,4,iron);
      f.box(c,-d,2.661,pitch,.168,.068,iron);
      f.box(c,-d,3.864,pitch,.168,.042,iron);
    }
  }
  f.box(len/2,.119,4.522,len+.146,.304,.191,brick);
  f.box(len/2,.191,4.692,len+.194,.49,.092,navy);
  for(const s of [left,right]){
    k.frame(s,v).box(0,0,.014,.238,d,spring-.027,brick,true);
    k.frame(s,v).box(0,0,.021,.258,d,.357,slate);
  }
  entry(k,room,brick);
}


function dinner(k,f,x,z,hot=false){
  const y=.793;
  f.disk(x,z,y,.137,.015,china,16);
  f.disk(x,z,y+.014,.127,.006,jade,16);
  f.disk(x,z,y+.018,.12,.012,china,16);
  if(hot){
    for(let j=0;j<8;j++){
      const a=j*2.403,b=.091*Math.sqrt((j+.167)/8);
      f.disk(x+Math.sin(a)*b,z+Math.cos(a)*b,y+.028,.041,.022+.01*(j%3),[0x753619,0xca823f,0x687242][j%3],7);
    }
  }else{
    f.box(x,z,y+.033,.149,.124,.033,linen);
    f.box(x,z+.042,y+.067,.151,.025,.011,red);
  }
  for(const s of [-.009,.009])f.box(x,z+.172+s,y+.023,.181,.01,.014,wood);
  f.box(x,z+.172,y+.011,.035,.062,.014,brass);
  deckCup(k,f,x*.48,z-.151,.794,true);
}

function table(k,s,v,four,index,booth=false){
  const f=k.frame(s,v),depth=four?1.267:.786;
  const dbl=four?[-.316,.316]:[0];
  contact(k.K,f,0,0,1.979,depth+.47,.027);
  for(const x of [-.41,.41])for(const m of both){
    f.box(x,(depth*.5-.114)*m,.019,.076,.074,.72,iron);
    f.box(x,(depth*.5-.114)*m,.031,.087,.086,.159,brass);
  }
  f.box(0,0,.696,1.065,depth-.079,.076,wood,true);
  f.box(0,0,.749,1.113,depth,.043,oak);
  for(const [n,z] of dbl.entries())for(const m of both){
    const occupied=booth?index!==1:index%3===1||index%4===0&&m>0;
    dinner(k,f,m*.311,z,occupied);
    const dx=booth?.911:.826,chair=k.frame(s+m*dx,v+z,0,k.R-m*pi/2);
    if(!booth){
      chair.box(0,0,.393,.443,.437,.081,black,true);
      for(const u of both){
        k.beam(chair.xyz(u*.194,-.177,.014),chair.xyz(u*.187,-.211,.916),.044,black);
        k.beam(chair.xyz(u*.194,.181,.016),chair.xyz(u*.186,.169,.425),.043,black);
        chair.box(u*.178,-.179,.016,.06,.058,.098,brass);
      }
      chair.box(0,-.191,.708,.382,.061,.156,waln);
      chair.box(0,-.203,.856,.469,.077,.067,black);
      contact(k.K,chair,0,0,.689,.763,.029);
    }
    if(occupied){
      const number=(index+n*2+(m>0?5:0))%8;
      const colours=[0x5d6365,0x638c89,0x85523d,0x424754,0x8b505d,0x534944,0xa8915c,0x534a49];
      const cut=['cardigan','blouse','suit','knit','shirt','suit','knit','blouse'];
      k.person(s+m*dx,v+z,0,-m*pi/2+.067*Math.sin(index*2+n),colours[number],cut[number]);
    }
  }
  if(four){
    const f0=.792;
    for(let i=0;i<3;i++){
      f.disk(0,0,f0+i*.065,.125,.052,oak,12);
      f.disk(0,0,f0+.041+i*.065,.129,.019,0xd6ad73,12);
    }
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      f.disk(.071*Math.cos(a),.071*Math.sin(a),.985,.044,.06,0xead2aa,8);
    }
  }
}

function wagon(k){
  const {K,beam,R}=k;
  const a=122.145,b=135.172,len=b-a,z=3.075,half=1.348;
  const f=k.frame(a,z);
  const pitch=len/3,picture=skyline(K);
  for(const n of both){
    f.box(len*.5,half*n,2.226,len,.127,.384,navy);
    f.box(len*.5,half*n,2.259,len,.166,.036,brass);
    f.box(len*.5,half*n,2.578,len,.171,.044,brass);
  }
  for(let i=0;i<10;i++){
    const phi=u=>pi*u/10;
    const point=(x,u,dy=0)=>f.xyz(x,half*Math.cos(phi(u)),2.594+.405*Math.sin(phi(u))+dy);
    const u=phi(i+.5),cos=Math.cos(u),sin=Math.sin(u);
    const N=[Math.sin(R)*cos,sin,Math.cos(R)*cos];
    K.quad(navy,[point(0,i),point(len,i),point(len,i+1),point(0,i+1)],N);
    K.quad(0xe7d8b7,[point(0,i,-.069),point(len,i,-.069),point(len,i+1,-.069),point(0,i+1,-.069)],N.map(v=>-v));
    beam(point(0,i,.025),point(len,i,.025),.038,i===5?bronze:iron);
    for(let j=0;j<=6;j++){
      const x=len*j/6;
      beam(point(x,i,.049),point(x,i+1,.049),.054,j%2?iron:brass);
      if(j>0&&j<6)beam(point(x,i,-.081),point(x,i+1,-.081),.064,wood);
      else{
        const q=(j===0?-1:1);
        K.quad(carriage,[point(x,i),point(x,i+1),f.xyz(x,half*Math.cos(phi(i+1)),2.51),
          f.xyz(x,half*Math.cos(phi(i)),2.51)],[Math.cos(R)*q,0,-Math.sin(R)*q]);
      }
    }
  }
  const w=1.155;
  for(let i=0;i<3;i++){
    const x=pitch*(i+.5),s=a+x;
    f.box(x,-half,.016,pitch,.116,2.383,wood,true);
    f.box(x,-half+.065,.829,pitch-.324,.047,1.207,bronze);
    f.box(x,-half+.104,.883,pitch-.461,.054,1.111,0x314438);
    f.box(x,-half+.146,1.094,2.044,.074,.662,waln);
    f.box(x,-half+.199,1.149,1.929,.047,.539,jade);
    {
      const a=i/3+.001,b=(i+1)/3-.001;
      const v=(dx,h)=>f.xyz(x+dx,-half+.233,h);
      K.quad(picture,[v(-.916,1.173),v(.916,1.173),v(.916,1.659),v(-.916,1.659)],
        [Math.sin(R),0,Math.cos(R)],[[a,.019],[b,.019],[b,.982],[a,.982]]);
      for(const t of both){
        f.box(x+t*.945,-half+.238,1.141,.036,.057,.561,brass);
        f.box(x,-half+.243,1.397+t*.268,1.936,.071,.026,brass);
      }
    }
    f.box(x,half+.069,2.336,1.076,.044,.211,bronze);
    f.sign('0'+(i+1),x,half+.106,2.438,.519,.153);
    for(const m of both){
      const l=m<0?x-pitch/2+.061:x+w*.5,r=m<0?x-w*.5:x+pitch/2-.061;
      f.box((l+r)/2,half,.011,r-l,.16,.804,navy,true);
      f.box((l+r)/2,half,.786,r-l,.214,.087,waln);
      f.box((l+r)/2,half,.077,r-l,.185,.047,bronze);
      f.box((l+r)/2,half,.318,r-l,.189,.033,brass);
      gardenWindow(k,f,l,r,half,.864,2.254,2,wood);
      f.box((l+r)/2,half,1.754,r-l,.126,.043,bronze);
      f.box(x+m*(w*.5+.053),half,.017,.151,.169,2.244,waln,true);
      for(let j=0;j<5;j++)f.box(x+m*(w*.5+.289+j*.244),half+.089,.378,.044,.041,.357,carriage);
      // Three loose leather seat cushions into each upholstered bench.
      const p=x+m*.929;
      f.box(p,-.198,.012,.586,1.576,.389,wood,true);
      f.box(p,-.159,.384,.606,1.681,.093,wine);
      f.box(p+m*.247,-.173,.415,.164,1.658,.799,wine);
      f.box(p+m*.257,-.167,1.186,.161,1.698,.099,waln);
      for(let j=-3;j<=3;j++)f.box(p+m*.141,-.172+j*.229,.491,.062,.198,.652,0x8e4332);
      f.box(p,.631,.013,.632,.079,.539,wood,true);
      globe(k,f,p,.671,.698,.083);
    }
    table(k,s,z-.146,true,i,true);
    fixtureLight(k,f,x,-.199,1.796,.214,copper,2,2.908);
  }
  for(let i=0;i<=3;i++){
    const x=pitch*i;
    f.box(x,0,.016,.147,2*half,1.076,waln,true);
    f.box(x,0,1.051,.112,2*half,1.542,i===0||i===3?carriage:wood,true);
    f.box(x,half,.01,.166,.188,2.574,brass);
    if(i>0&&i<3)f.box(x,half+.053,2.617,.213,.223,.251,bronze);
  }
  const end=k.frame(b+.069,z,0,k.R+pi/2);
  end.box(0,.007,.103,2.512,.047,.923,wood);
  end.box(0,.016,1.079,2.536,.057,1.203,carriage);
  end.box(0,.074,1.423,1.963,.053,.417,brass);
  end.box(0,.106,1.461,1.889,.031,.327,navy);
  end.sign('MODERN  NÜLANG',0,.129,1.617,1.669,.211,'#f1d4a3',{font:'Georgia'});
  for(const y of [.782,1.114,2.146,2.467])end.box(0,.091,y,2.593,.067,.051,brass);
  for(const s of both){
    const q=1.146*s;
    end.box(q,.082,.226,.066,.112,2.007,waln);
    end.box(q,.128,1.891,.193,.106,.281,brass);
    end.box(q,.189,1.961,.131,.05,.134,red);
  }
  // Small brass handwheels are decorative and do not narrow the aisle.
  for(const x of [.351,len-.344]){
    f.disk(x,half+.086,.084,.079,.093,iron,8);
    f.box(x,half+.164,.182,.044,.065,.381,brass);
  }
}


// Celadon porcelain. A separate lip, foot and two narrow painted bands
// keep each silhouette legible in front of the warm shelf back.
function pot(k,f,x,z,y,r,h,colour,index){
  const profile=[
    [[.562,0],[.709,.087],[.989,.36],[1,.63],[.738,.811],[.433,.871],[.431,1],[.317,1],[.327,.939]],
    [[.552,0],[.621,.071],[.727,.447],[.913,.716],[.992,.769],[.993,.817],[.657,.969],[.464,1]],
    [[.568,0],[.631,.082],[.707,.35],[.878,.641],[.969,.819],[.969,.956],[1,1],[.836,.969],[.491,.657]]
  ][index%3];
  vessel(k.K,f,x,z,y,r,h,profile,colour,12);
  f.disk(x,z,y+.003,r*.649,h*.048,brass,12);
  for(const n of [2,4]){
    const [rad,dp]=profile[n];
    f.disk(x,z,y+dp*h,r*(rad+.036),.012,index%2?navy:brass,12);
  }
  if(index%3===1){
    f.disk(x,z,y+h*.988,r*.511,h*.063,colour,12);
    f.disk(x,z,y+h*1.041,r*.162,.032,brass,8);
  }
}

function cabinet(k){
  const f=k.frame(155.936,5.12,0,k.R-pi/2);
  const green={color:0x79a89b,gloss:.465},deep={color:0x365a52,gloss:.392};
  f.box(0,-.199,.021,5.176,.069,3.621,deep,true);
  f.box(0,0,.018,5.231,.434,.618,green,true);
  for(let j=-3;j<=3;j++){
    const x=j*.738;
    if(j<3)for(const z of [-.251,.251]){
      f.box(x+.369,z,.011,.077,.064,3.728,green);
      f.box(x+.369,z,.006,.094,.09,.217,bronze);
      f.box(x+.369,z,3.632,.114,.132,.141,brass);
    }
    f.box(x,.226,.097,.667,.061,.513,deep);
    f.box(x,.261,.148,.599,.033,.391,green);
    f.box(x,.294,.44,.159,.046,.027,brass);
  }
  const levels=[.639,1.22,1.792,2.35,3.053,3.667];
  for(const [i,y] of levels.entries()){
    f.box(0,.013,y,5.248,.554,.059,green);
    f.box(0,.304,y-.003,5.296,.037,.031,brass);
    if(i>0)f.box(0,.212,y-.013,5.081,.044,.021,opal);
    if(i===levels.length-1)continue;
    const h=levels[i+1]-y-.09;
    for(let j=-3;j<3;j++){
      const x=(j+.5)*.738,idx=4*i+j+3,z=.089;
      if(i<2&&idx%2===1){
        for(const m of both)for(let a=0;a<5;a++){
          const b=x+.155*m;
          f.disk(b,z,y+.061+a*.061,.114,.054,china,11);
          f.disk(b,z,y+.105+a*.061,.129,.012,a===4?jade:linen,11);
        }
      }else if(i===2&&j===0||idx%5===1){
        for(let n=-1;n<=1;n++){
          const u=x+n*.192;
          f.disk(u,z,y+.061,.065,h*.583,0x6c4333,9);
          f.disk(u,z,y+.067+h*.583,.027,h*.214,0x463625,9);
          f.disk(u,z,y+.051+h*.822,.032,.041,wine,9);
          f.disk(u,z,y+.153,.069,h*.207,linen,9);
        }
      }else{
        const height=h*(.63+.124*Math.cos(idx)+Math.abs(j)*.035);
        pot(k,f,x,z,y+.058,.172,height,[china,jade,brass,red,china][idx%5],idx);
      }
    }
  }
  for(const m of both){
    f.box(m*2.597,.007,.059,.067,.529,3.709,green);
    f.box(m*2.594,.276,.059,.043,.039,3.734,brass);
    deckPlant(k,f,m*2.96,.561,.018,.242,deep);
  }
}

function credenza(k){
  const f=k.frame(138.492,1.942);
  f.box(0,-.126,.016,4.713,.491,.764,waln,true);
  f.box(0,.052,.021,4.69,.211,.093,bronze);
  f.box(0,.008,.765,4.87,.848,.109,wood);
  f.box(0,.032,.861,4.858,.784,.061,slate,true);
  for(let j=-3;j<=3;j++){
    const a=j*.654;
    f.box(a,.154,.124,.611,.07,.603,red);
    f.box(a,.177,.178,.522,.059,.493,waln);
    f.box(a,.242,.512,.185,.054,.041,brass);
  }
  // The tall central grille stands off the glazed wall. Its circular
  // opening has its own brass return and an emerald centre.
  f.box(0,-.16,.911,2.73,.121,2.112,wood);
  f.box(0,-.083,.974,2.594,.073,1.982,0x214439);
  for(const m of both){
    f.box(m*1.263,-.021,.965,.037,.091,1.977,brass);
    for(let i=0;i<6;i++){
      const n=.804+i*.078;
      f.box(m*n,-.005,1.022,.029,.061,1.913,i%3?bronze:copper);
    }
    pot(k,f,m*1.667,.107,.919,.231,.643,jade,3);
    pot(k,f,m*2.144,.21,.919,.138,.281,china,1);
  }
  for(let i=0;i<32;i++){
    const u=i*pi/16;
    const a=(q,r,z)=>f.xyz(r*Math.cos(q),z,1.976+r*Math.sin(q));
    for(const radius of [.544,.716])k.beam(a(u,radius,.091),a(u+pi/16,radius,.091),.034,brass);
    if(i%2===1)k.beam(a(u,.57,.067),a(u-.13,.714,.067),.027,bronze);
  }
  f.sign('M  N',0,.036,1.976,.844,.325,'#f4d995',{font:'Georgia'});
  f.box(0,.019,3.026,2.788,.299,.053,wood);
  f.box(0,.176,3.088,2.869,.239,.122,bronze);
  f.box(0,.197,3.001,2.449,.063,.027,glow);
}

function podium(k){
  const f=k.frame(139.462,5.851,0,k.R-pi/2);
  contact(k.K,f,0,0,2.081,.971,.027);
  f.box(0,0,.041,1.647,.544,.917,waln,true);
  f.box(0,.038,.016,1.711,.577,.133,bronze);
  f.box(0,.284,.154,1.574,.071,.722,carriage);
  f.box(0,.302,.212,1.467,.097,.611,wood);
  for(let j=-13;j<=13;j++)f.box(.053*j,.359,.243,.028,.031,.522,waln);
  f.box(0,.387,.349,1.477,.071,.317,navy);
  f.sign('MODERN  NÜLANG',0,.427,.502,1.29,.161,'#ecd8b6',{font:'Georgia'});
  f.box(0,.021,.862,1.704,.682,.108,brass);
  f.box(0,.034,.942,1.747,.733,.073,slate);
  f.box(-.56,-.027,1.019,.236,.251,.031,brushed);
  f.box(-.56,-.011,1.042,.069,.068,.264,brushed);
  f.box(-.56,-.054,1.221,.372,.059,.232,iron);
  f.box(-.56,-.098,1.247,.327,.043,.186,0x698785);
  for(const [name,shape,s] of [['블랙페퍼 안심 스테이크','steak',-.061],['XO소스 게살볶음밥','friedrice',.414]]){
    const {x,z}=f.at(s,.149);
    displayGoods(k.K,{name:'모던눌랑 · '+name,shape,angle:k.R-pi/2,ground:relief(x,z),
      floor:'4F',floorY:k.Y,positions:[[x,k.Y+1.018,z]]});
  }
  k.person(140.126,5.793,0,-pi/2-.061,0x53383b,'suit',false);
  const [x,z]=k.P(140.126,5.793);
  k.K.interact({x,y:k.Y,z,r:1.694,shop:'모던눌랑',floor:'4F',label:'모던눌랑 직원에게 메뉴 문의'});
}


function cart(k){
  const f=k.frame(135.817,4.167,0,k.R+.154);
  contact(k.K,f,0,0,1.518,.891,.028);
  for(const h of [.223,.794]){
    f.box(0,0,h,.923,.502,.058,wood,true);
    for(const m of both)f.box(0,m*.241,h+.049,.937,.029,.064,brass);
  }
  for(const m of both)for(const n of both){
    const x=.379*m,z=.185*n;
    f.disk(x,z,.19,.026,.734,brass,8);
    f.disk(x,z,.893,.038,.058,brass,8);
    const t=a=>f.xyz(x+.098*Math.cos(a),z,.121+.098*Math.sin(a));
    for(let i=0;i<8;i++){
      k.beam(t(i*pi/4),t((i+1)*pi/4),.039,black);
      if(i%2===0)k.beam(t(i*pi/4),f.xyz(x,z,.121),.02,brushed);
    }
  }
  for(let j=0;j<3;j++){
    for(let i=0;i<5;i++){
      f.disk(-.274+j*.275,0,.283+i*.042,.114,.028,china,11);
      f.disk(-.274+j*.275,0,.303+i*.042,.129,.013,j===2?jade:linen,11);
    }
  }
  for(let j=0;j<3;j++)pot(k,f,-.259+j*.264,.017,.854,.112,.281-.023*j,[jade,linen,red][j],1);
}

function meals(k,room){
  const tableRow=(v,list,start,groups)=>{
    for(const [i,s] of list.entries()){
      table(k,s,v,groups.includes(i),i+start);
      const f=k.frame(s,v);
      f.box(0,0,3.986,.073,.077,.518,bronze);
      fixtureLight(k,f,0,0,2.173+.111*(i%2),.287,copper,3,4.061);
    }
  };
  // Pair a rail with each run of pendants. Both tie into the wall trusses.
  const f=k.frame(0,room.v);
  for(const [v,a,b] of [[7.463,122.024,136.932],[7.463,141.153,155.018],[2.843,141.153,155.018]]){
    f.box((a+b)*.5,v-room.v,4.466,b-a,.106,.109,iron);
    for(let i=0;i<room.count;i++){
      const s=room.left+i*room.pitch;
      if(s>=a&&s<=b)f.box(s,v-room.v,4.521,.071,.07,.327,bronze);
    }
  }
  tableRow(7.463,[123.674,126.79,129.983,133.213,136.112],3,[1,2,4]);
  tableRow(7.463,[142.239,145.234,148.26,151.246,154.143],8,[0,2,3]);
  tableRow(2.843,[142.447,145.398,148.633,151.384,154.217],13,[0,1,4]);
  // Lamps down the centre of the tall glass nave.
  for(let j=1;j<room.count;j++){
    const x=room.left+j*room.pitch;
    f.disk(x,0,3.183,.019,1.352,iron,8);
    f.disk(x,0,3.528,.138,.047,brass,9);
    f.disk(x,0,3.172,.162,.061,bronze,10);
    globe(k,f,x,0,2.973,.231);
    f.disk(x,0,2.741,.081,.071,bronze,9);
  }
  deckPlant(k,f,136.584,-1.913,.019,.333,carriage);
  deckPlant(k,f,141.029,3.124,.021,.248,carriage);
  deckPlant(k,f,122.137,.969,.023,.254,carriage);
}

export function nulang(k){
  const room=hallFrame(k,bounds,9,1);
  shell(k,room,wallBrick(k.K));
  podium(k);
  k.K.zone({name:'모던눌랑',floor:'4F',sub:'파미에가든 · 중식',poly:k.rect(...bounds),
    y0:k.Y-.061,y1:k.Y+room.top,priority:60});
  k.detail('모던눌랑 · 열차형 객실, 찬장과 식탁',bounds,()=>{
    wagon(k);
    endPanel(k);
    cabinet(k);
    credenza(k);
    cart(k);
    meals(k,room);
  },false,k.Y-.077,k.Y+room.top);
}

