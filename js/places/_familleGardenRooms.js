// Rooms beside the garden stair. Preserve the two entrances and their
// priority over the shared landing. Compact furnishings are an estimate,
// not a claim that the real branch consists of only these two rooms.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {bayFrame,bronze,brushed,gold,opal,walnut,leafSpray,contact,
  cafeCup} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';
const pi=Math.PI,N=R+pi,S=R,E=R+pi/2,W=R-pi/2,both=[-1,1];
const FRONT=202.52,BACK=195.85,D=FRONT-BACK;
const pine={tex:'wood',color:0xd1ac7f,scale:[1.262,1.262]};
const elm={tex:'wood',color:0xb68c5a,scale:[1.166,1.166]};
const oak={tex:'wood',color:0x704c35,scale:[1.132,1.731]};
const pewter={color:0x2d3433,gloss:.263},steel={color:0x666767,gloss:.49};
const brass={color:0xbf9d69,gloss:.492};
const stone=0xe9dfce,milk=0xfff5df,dove=0xc8bea8,taupe=0x847966;
const mint=0x62897e,sage=0x829661,clay=0xa34b3c,mustard=0xcc9d56;
const ivory={tex:'emit',color:0xfff7e4},lamp={tex:'emit',color:0xffe7c7};
const ink={color:0x3f5356,gloss:.337},sageCard=0x40584a;
const palette=[0xe8bd73,0x688c7e,0xc9825e,0x87a3ac,0x8b6881,0x61776a,0xd8a195,0x6383a0,0xced29d,0xdaa981];
const boxOutline=(lo,hi)=>[P(BACK,lo),P(FRONT,lo),P(FRONT,hi),P(BACK,hi)];

function finishes(K){
  const cork=K.texture('famGardenCork',256,256,(g,w,h)=>{
    const rand=K.rand(3181);
    g.fillStyle='#dfbe90';g.fillRect(0,0,w,h);
    for(let j=0;j<15538;j++){
      g.fillStyle=j%2?'rgba(111,63,31,.198)':'rgba(254,226,174,.295)';
      g.fillRect(rand()*w,rand()*h,rand()**3*3.1+.6,rand()**3*2.2+.6);
    }
    for(let j=0;j<3;j++){
      g.fillStyle='#78532d44';g.fillRect(w*j/3,0,1,h);
    }
    g.fillRect(0,0,w,1.5);
  },[1.81,1.81]);
  const fabric=K.texture('famGardenAcoustic',256,256,(g,w,h)=>{
    g.fillStyle='#dfdcd4';g.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      g.beginPath();g.arc(16+i*32,16+j*32,4.3,0,2*pi);g.fillStyle='#887b6b';g.fill();
      g.fillStyle='#b2a595';g.fillRect(7+i*32,8+j*32,2,2);
    }
    g.strokeStyle='#b7a996';g.lineWidth=3;g.strokeRect(0,0,w,h);
  },[.606,.606]);
  const mural=K.texture('famGardenMeadow',768,261,(g,w,h)=>{
    const rnd=K.rand(8018);
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#cbdad5');sky.addColorStop(1,'#fbefd8');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    const disc=(x,y,r,c)=>{
      g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill();
    };
    disc(164,63,39,'#f3c170');
    for(let j=0;j<4;j++){
      const x=279+j*127,y=rnd()*77+31;
      for(let a=0;a<5;a++)disc(x+9*a,y+Math.cos(a)*5,7+a,'#fff6e4');
    }
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(-10,h);
      for(let i=-1;i<w+5;i+=2){
        const y=147+j*25+Math.cos(i*.016+j*4)*21+Math.sin(i*.026+j*2)*11;
        g.lineTo(i,y);
      }
      g.lineTo(w,h);g.closePath();g.fillStyle=['#9bbbad','#bfcb88','#859f73','#689582'][j];g.fill();
      const left=78+171*j;
      for(let i=0;i<3;i++){
        const x=left+33*i,y=184+22*j-17*rnd();
        g.fillStyle='#775740';g.fillRect(x-2,y-44,4,54);
        disc(x,y-39,10+rnd()*14,i%2?'#526d52':'#3e6251');
      }
    }
    for(let j=0;j<8300;j++){
      g.fillStyle=j%2?'#fffde61c':'#86654515';g.fillRect(w*rnd(),h*rnd(),1,1.6);
    }
  });
  return {cork,fabric,mural};
}

function envelope(k,room){
  const {name,t,t0,t1,w,child}=room;
  const f=k.frame(FRONT,t),tint=child?mint:oak,edge=child?pine:bronze;
  const opening=.864,span=w/2-opening;
  const frame=child?0xebe5d3:0xf0ebdf;
  f.box(0,-D,.012,w,.133,3.572,frame,true);
  for(const m of both){
    f.box(m*w/2,-D/2,.009,.128,D,3.576,frame,true);
    f.box(m*(w/2-.066),-D/2,.024,.068,D,.142,edge);
    f.box(m*(w/2-.102),-D/2,3.17,.202,D,.287,frame);
    f.box(m*(w/2-.184),-D/2,3.146,.055,D-.17,.081,ivory);
    const mid=m*(opening+span*.5);
    // Recess the glass leaf and park the second leaf behind its side light.
    f.box(mid,0,.021,span,.052,2.571,k.glass,true);
    f.box(mid,-.073,.085,span-.11,.037,2.277,k.glass);
    f.box(mid,-.061,.057,span-.112,.079,.076,pewter);
    f.box(mid,.024,.022,span,.126,.102,tint);
    f.box(mid,.019,.987,span,.074,.052,edge);
    f.box(mid,.036,.908,span,.056,.026,stone);
    f.box(m*opening,.014,.049,.067,.156,2.582,tint);
    f.box(m*(opening+.103),.111,.801,.038,.061,.527,brushed);
    for(const y of [.826,1.265])f.box(m*(opening+.103),.042,y,.043,.126,.042,steel);
    f.box(m*(w/2-.073),.021,.02,.166,.183,3.491,pewter);
    f.box(m*(w/2-.079),.122,.03,.094,.077,3.483,edge);
    f.box(m*(w/2-.077),.154,.459,.066,.073,1.87,lamp);
    f.box(mid,0,2.433,span,.126,.087,tint);
  }
  f.box(0,-D/2,3.351,w-.11,D-.112,.223,frame);
  f.box(0,.019,2.493,w,.176,.974,child?sageCard:pewter);
  f.box(0,.051,2.579,w-.182,.144,.774,tint);
  f.box(0,.091,2.481,w-.138,.232,.099,bronze);
  f.box(0,.166,2.423,w-.163,.194,.078,edge);
  f.box(0,.18,2.414,w-.368,.092,.026,ivory);
  f.box(0,.153,3.317,w-.092,.163,.079,edge);
  f.box(0,.122,3.413,w-.099,.202,.134,child?pewter:oak);
  f.sign(name,0,.141,3.003,child?3.651:2.619,child?.296:.33,'#fff6dc',
    {font:child?'sans-serif':'serif',pxPerM:199});
  f.box(0,.026,.015,1.758,.378,.016,bronze);
  f.box(0,-.206,.019,1.668,.334,.013,child?mint:dove);
  f.box(0,-D/2,.006,w-.123,D-.125,.019,child?k.cork:k.limestone);
  k.K.zone({place:'famille',name,floor:'2F',poly:boxOutline(t0,t1),y0:k.Y-.03,y1:8.5,priority:14});
}

function tablet(f,x,z,h){
  f.box(x,z,h,.342,.241,.027,steel);
  f.box(x,z-.033,h+.022,.056,.086,.218,bronze);
  f.box(x,z,h+.133,.309,.079,.246,pewter);
  f.box(x,z+.041,h+.148,.263,.009,.203,0x87aebb);
  f.box(x,z+.047,h+.273,.18,.006,.023,ivory);
  for(let i=0;i<3;i++)f.box(x,z+.047,h+.19+i*.021,.167-.023*i,.006,.01,whitePaper);
  f.box(x,z+.053,h+.322,.009,.017,.008,steel);
}
const whitePaper=0xefebd9;

function book(f,x,z,h,i,wide=false){
  const w=wide?.164+.054*(i%2):.038+.011*(i%4),height=.171+.031*(i%4);
  const m=palette[i%palette.length];
  f.box(x,z,h,w,.146,height,m);
  f.box(x,z,h+height-.014,w-.013,.114,.012,milk);
  f.box(x,z+.078,h+height*.724,w*.682,.009,.016,milk);
  if(wide){
    f.box(x,z+.078,h+.049,w*.631,.008,.069,whitePaper);
    f.box(x,z+.086,h+.059,w*.37,.009,.028,ink);
  }
}

function bookWall(k,room){
  const f=k.frame(BACK+.128,room.t);
  f.box(0,.028,.031,3.611,.174,.949,elm);
  f.box(0,.157,.052,3.743,.326,.083,pine);
  f.box(0,.153,.108,3.754,.306,.715,ink,true);
  for(let j=0;j<5;j++){
    const x=(j-2)*.737;
    for(let v=0;v<2;v++){
      const y=.119+.382*v;
      f.box(x,.169,y,.709,.411,.343,v?sage:palette[(j+2)%10]);
      f.box(x,.242,y+.012,.631,.292,.31,v?elm:pine);
      f.box(x,.303,y+.017,.672,.276,.054,pine);
      f.box(x,.417,y+.327,.669,.053,.033,pine);
      f.box(x,.438,y+.073,.68,.033,.037,pine);
      if(j%2||v)for(let i=0;i<5;i++)book(f,x-.227+.113*i,.322,y+.062,5*j+i+v,i===1&&j%2===0);
      else{
        f.box(x,.391,y+.076,.546,.135,.16,mint);
        f.box(x,.458,y+.158,.123,.026,.036,milk);
      }
    }
  }
  f.box(0,.177,.853,3.861,.492,.073,pine);
  f.box(0,.116,.927,3.817,.248,.16,elm);
  for(let i=0;i<10;i++)book(f,(i-4.5)*.343,.201,.933,3*i+1,true);
  f.box(0,.039,1.266,3.879,.175,1.503,milk);
  f.box(0,.133,1.293,3.806,.064,1.454,elm);
  f.face(k.mural,0,.166,1.339,3.717,1.272);
  f.box(0,.074,2.803,3.826,.213,.062,pine);
  f.box(0,.161,2.79,3.574,.093,.026,ivory);
}


function cubbies(k,room){
  const {t0,t1,t}=room;
  const l=k.frame(201.194,t0+.135,E);
  // Shoe storage and low bench. Each pair rests on a shelf rather than
  // intersecting the cork floor. Keep the main approach clear to the rug.
  l.box(0,.031,.042,2.156,.117,1.687,oak);
  for(let i=0;i<5;i++)l.box((i-2)*.524,.212,.038,.041,.387,1.73,pine);
  for(let j=0;j<=4;j++){
    const h=.269+j*.347;
    l.box(0,.191,h,2.158,.41,.037,pine);
    if(j===4)continue;
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.524;
      if((j+2*i)%3===0)continue;
      for(const m of both){
        const cx=x+.078*m;
        l.box(cx,.253,h+.037,.114,.234,.026,milk);
        l.box(cx,.249,h+.062,.118,.209,.059,palette[(i+3*j)%10]);
        l.box(cx,.211,h+.108,.106,.132,.046,palette[(i+3*j)%10]);
        l.box(cx,.287,h+.12,.081,.042,.026,milk);
      }
    }
  }
  l.box(0,.226,.024,2.184,.412,.208,elm,true);
  l.box(0,.331,.222,2.232,.69,.047,pine,true);
  l.box(0,.501,.279,2.138,.319,.116,k.material(0x879470));
  l.box(0,.034,1.934,1.802,.156,.737,sage);
  for(const i of [-1,0,1]){
    l.box(i*.539,.146,2.018,.457,.073,.56,milk);
    l.box(i*.539,.186,2.441,.39,.033,.039,mint);
    for(let j=0;j<6;j++)l.box(i*.539,.18,2.111+j*.044,.33-j%3*.057,.022,.013,taupe);
  }
  const p=k.frame(FRONT,t);
  p.box(-1.46,-.218,.052,1.183,.279,2.296,sage);
  p.box(-1.459,-.061,1.604,1.044,.061,.482,whitePaper);
  p.sign('서초구가족센터',-1.459,-.022,1.915,.967,.127,'#324440',{pxPerM:261});
  p.sign('SEOCHO FAMILY CENTER',-1.459,-.022,1.744,.874,.069,'#324440',{pxPerM:261});
  for(let j=0;j<4;j++){
    const x=-1.799+j*.222;
    p.disk(x,-.07,1.245+.141*Math.sin(j),.094,.106,palette[j],10);
  }
  const f=k.frame(FRONT-.812,t1-.722);
  f.box(0,0,.047,1.067,.676,.706,pine,true);
  f.box(0,.119,.139,.913,.491,.498,mint);
  f.box(0,0,.746,1.164,.736,.091,elm);
  f.box(0,0,.827,1.139,.722,.044,stone);
  tablet(f,.081,.168,.874);
  f.box(-.301,.227,.879,.212,.151,.069,whitePaper);
  f.box(-.303,.226,.947,.198,.142,.017,sage);
  f.box(-.307,.224,.963,.151,.016,.009,milk);
  f.disk(.398,-.144,.873,.054,.106,clay,8);
  for(const m of both)f.disk(.398+.02*m,-.136,.929,.009,.126,ink,6);
  k.visitor(FRONT-1.675,t1-.694,S+.017,0x728171,false,'cardigan');
}

function rings(f,x,z,y){
  f.disk(x,z,y,.122,.051,elm,12);
  f.disk(x,z,y+.021,.027,.421,pine,9);
  for(let i=0;i<5;i++)f.disk(x,z,y+.047+i*.062,.121-i*.013,.059,palette[i],15);
  f.disk(x,z,y+.347,.041,.063,clay,10);
}
function blocks(k,f,offset,h){
  const p=palette;
  for(const [x,z,base,paint,w,d,t]of [
    [-.228,.025,0,p[2],.149,.163,.183],[.142,.01,0,p[1],.182,.176,.192],
    [-.041,.025,.179,p[0],.588,.143,.077],[-.161,.022,.254,p[3],.122,.113,.116],
    [.109,.041,.254,p[5],.14,.154,.137],[.331,-.102,0,p[4],.125,.143,.149]
  ])f.box(x+offset,z,h+base,w,d,t,paint);
  for(let j=0;j<4;j++)f.disk(offset-.32+j*.23,.317,h,.057,.067,p[j+1],11);
}

function playroom(k,room){
  const {t,w,t0,t1}=room;
  cubbies(k,room);
  bookWall(k,room);
  const f=k.frame(198.412,t,S);
  const pad=[0xe7dfcd,0xe9dac4,0xd4d5c0,0xeae3d2].map(c=>k.material(c));
  contact(k.K,f,0,.053,3.829,3.746,.036);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=(i-1.5)*.797,z=(j-1.5)*.79;
    f.box(x,z,.031,.787,.781,.055,pad[(i*7+j*5)%4]);
    f.box(x,z,.084,.759,.743,.009,pad[(i*7+j*5)%4]);
  }
  // Soft tunnel, play blocks and wooden stacking toys taken as a group.
  const p=k.frame(198.663,t0+.246,E);
  p.box(0,0,.043,3.048,.27,.447,k.material(0xe6c889),true);
  p.box(-.023,.179,.436,2.87,.17,.394,k.material(0x82a99f));
  p.box(0,.023,.785,2.994,.168,.132,elm);
  for(let j=0;j<5;j++){
    const x=(j-2)*.532;
    p.box(x,.086,1.143,.393,.113,.452,palette[j]);
    p.box(x,.145,1.163,.358,.021,.387,milk);
    p.box(x,.171,1.246,.207,.019,.167,palette[(j+3)%10]);
    p.box(x+.043,.184,1.273,.078,.023,.043,mustard);
  }
  const x=-1.157,z=-.24,y=.091;
  for(let j=0;j<4;j++){
    const mid=z+(j-1.5)*.196;
    const c=k.material([0x9bbaa5,0xe7bf77,0xbf886b,0x94adc3][j]);
    for(let i=0;i<13;i++){
      const a=pi*i/13,b=pi*(i+1)/13;
      const arc=(t,r,d)=>f.xyz(x+r*Math.cos(t),mid+d,y+r*Math.sin(t));
      const s=f.at(0).rotY;
      for(const m of both){
        const depth=m*.091;
        k.K.quad(c,[arc(a,.288,depth),arc(b,.288,depth),arc(b,.396,depth),arc(a,.396,depth)],
          [m*Math.sin(s),0,m*Math.cos(s)]);
        const radius=m===1?.396:.288,angle=(a+b)*.5;
        k.K.quad(c,[arc(a,radius,-.092),arc(b,radius,-.092),arc(b,radius,.092),arc(a,radius,.092)],
          [m*Math.cos(s)*Math.cos(angle),m*Math.sin(angle),-m*Math.sin(s)*Math.cos(angle)]);
      }
    }
  }
  for(const m of both)f.box(x+m*.342,z,.074,.108,.792,.068,mint,true);
  const play=k.frame(199.052,t1-.984,N);
  play.disk(0,0,.094,.437,.293,elm,15,true);
  play.disk(0,0,.381,.483,.041,milk,17);
  blocks(k,play,0,.428);
  rings(f,1.008,-.415,.103);
  f.disk(1.349,-.809,.103,.146,.12,palette[8],15);
  for(const [sx,b,s1,h,c]of [[-.76,.983,.26,.241,palette[5]],[-.98,1.103,.286,.284,palette[0]],[1.294,1.137,.341,.253,palette[2]]]){
    f.box(sx,b,.091,s1,s1,h,k.material(c));
    f.box(sx,b,.084+h,s1*.891,s1*.881,.021,k.material(c));
  }
  // Rounded low window seat along the side of the play area.
  const g=k.frame(197.257,t1-.273,W);
  g.box(0,0,.056,1.348,.487,.306,pine,true);
  g.box(0,.033,.311,1.41,.542,.148,k.material(sage));
  g.box(0,-.16,.376,1.391,.139,.469,k.material(0x978561));
  k.visitor(197.412,t1-.336,W+.118,0x845d58,true,'knit');
  for(const m of both){
    f.box(1.19*m,.783,3.274,.167,6.33,.093,elm);
    f.box(1.19*m,.783,3.255,.072,6.084,.036,ivory);
    for(let i=0;i<3;i++){
      const col=i===2?stone:pine;
      f.disk(.722*m,-1.441+i*1.927,3.181,.317,.186,col,17);
      f.disk(.722*m,-1.441+i*1.927,3.158,.282,.041,ivory,19);
    }
  }
}


function academySeat(k,s,t,closer){
  const f=k.frame(s,t,S);
  const mat=k.material(closer?0x826756:0x595c52);
  contact(k.K,f,0,.192,1.361,1.508,.049);
  f.box(0,0,.703,1.033,.536,.08,oak,true);
  f.box(0,0,.766,1.077,.559,.029,pine);
  for(const m of both){
    const x=.429*m;
    f.box(x,0,.074,.052,.078,.649,steel);
    f.box(x,0,.037,.076,.546,.059,pewter);
    f.box(x,.192,.598,.066,.166,.119,steel);
    f.box(.203*m,.575,.103,.034,.319,.466,pewter);
    f.box(.203*m,.609,.049,.042,.473,.069,steel);
    k.beam(f.xyz(.203*m,.693,.424),f.xyz(.203*m,.816,.914),.032,bronze);
  }
  f.box(0,-.218,.438,.923,.052,.218,oak);
  f.box(0,.046,.584,.854,.312,.034,pewter);
  f.box(0,.575,.418,.478,.429,.056,steel,true);
  f.box(0,.575,.459,.47,.419,.056,mat);
  f.box(0,.818,.622,.442,.08,.263,mat);
  f.box(0,.834,.872,.445,.063,.036,brownRail);
  f.box(-.037,.055,.797,.392,.282,.009,ink);
  for(const m of both){
    f.box(-.037+m*.094,.056,.804,.184,.266,.014,milk);
    for(let i=0;i<5;i++)f.box(-.037+m*.094,.095-.023*i,.821,.128-i%2*.029,.006,.007,taupe);
  }
  k.beam(f.xyz(.208,.134,.813),f.xyz(.37,.08,.809),.012,ink);
  if(!closer)cafeCup(f,-.37,-.045,.801,true);
}
const brownRail={tex:'wood',color:0x664836,scale:[.97,1.4]};

function seminar(k,room){
  const {t,t0,t1,w}=room;
  const f=k.frame(BACK+.111,t);
  const whiteboard={color:0xe2e6e0,gloss:.482};
  for(const m of both){
    f.box((w/2-.223)*m,2.227,.047,.217,4.347,2.951,m<0?clay:k.fabric);
    f.box((w/2-.401)*m,2.076,2.954,.519,4.181,.236,stone);
    f.box((w/2-.595)*m,2.076,2.918,.127,4.063,.062,ivory);
  }
  f.box(0,.019,.102,4.227,.127,2.816,k.fabric);
  f.box(0,.124,.201,3.631,.263,.67,brownRail);
  f.box(0,.21,.85,3.731,.277,.069,elm);
  f.box(0,.102,.944,3.648,.187,1.613,bronze);
  f.box(0,.188,.973,3.57,.078,1.542,steel);
  f.box(0,.237,1.021,3.492,.071,1.446,whiteboard);
  f.box(0,.285,1.027,3.519,.118,.061,brushed);
  for(const i of [-1,0,1]){
    f.box(-.663+.174*i,.312,1.089,.152,.023,.018,[clay,ink,mint][i+1]);
    f.box(i*1.214,.29,1.032,.063,.104,.032,pewter);
  }
  f.box(.579,.319,1.085,.178,.058,.056,ink);
  // Keep the board ready for class. Magnets and a roll screen identify it.
  for(const m of both){
    f.box(m*1.563,.269,2.151,.237,.018,.248,m<0?0xd5b476:0x78a49a);
    f.box(m*1.562,.297,2.324,.049,.034,.054,m<0?clay:ink);
  }
  f.box(0,.126,2.694,3.672,.284,.163,pewter);
  f.box(0,.201,2.678,3.563,.149,.098,brushed);
  f.box(0,.126,2.881,3.794,.242,.029,ivory);
  for(const m of both){
    f.box(m*1.41,3.914,.062,.891,.379,.079,bronze);
    f.box(m*1.41,3.929,.126,.911,.169,.89,elm);
    f.box(m*1.41,3.951,1.008,1.132,.301,.072,pine);
    f.box(m*1.97,3.891,.028,.054,.124,3.169,oak);
    f.box(m*.837,3.891,.038,.07,.147,3.123,oak);
    f.box(m*1.4,3.89,1.091,1.103,.056,1.702,k.glass);
    for(let j=0;j<3;j++)f.box(m*1.399,3.944,1.137+j*.08,1.114,.027,.029,milk);
    f.box(m*1.394,3.902,2.784,1.211,.165,.416,elm);
    f.box(m*1.405,3.835,2.743,1.174,.205,.049,bronze);
    f.box(m*1.404,3.946,2.752,1.043,.037,.027,ivory);
    f.box(m*1.36,3.92,.102,1.018,.168,.991,oak,true);
  }
  f.box(0,3.912,2.785,1.739,.171,.417,brownRail);
  f.box(0,3.876,2.736,1.738,.204,.075,bronze);
  f.box(0,3.936,2.709,1.622,.059,.037,ivory);
  for(const s of [197.581,199.124])for(const m of both)academySeat(k,s,t+m*1.177,s>198);
  k.visitor(198.164,t-1.162,N+.079,0x947664,true,'blouse');
  k.visitor(199.691,t+1.158,N-.095,0x404f51,true,'cardigan');
  k.visitor(196.93,t+1.343,S-.165,0x485e52,false,'shirt');
  const side=k.frame(198.216,t0+.405,E);
  side.box(0,0,1.465,2.333,.063,.837,oak);
  side.box(0,.043,1.511,2.234,.044,.736,milk);
  for(let j=0;j<5;j++){
    const x=(j-2)*.414;
    side.box(x,.081,1.591,.35,.044,.564,palette[2*j]);
    side.box(x,.102,1.624,.273,.041,.478,whitePaper);
    side.box(x,.135,1.697,.182,.041,.217,palette[(2*j+2)%10]);
  }
  f.box(0,1.986,3.209,3.917,3.787,.162,k.fabric);
  for(let i=0;i<3;i++){
    const z=.691+i*1.202;
    f.box(0,z,3.143,3.331,.201,.118,steel);
    f.box(0,z,3.123,3.162,.156,.049,ivory);
  }
  f.box(0,3.008,2.916,.412,.391,.2,steel);
  f.box(0,2.799,2.951,.092,.074,.103,ink);
  f.box(.144,2.843,2.942,.087,.119,.079,bronze);
}

function memberLounge(k,room){
  const {t,t0,t1,w}=room;
  const f=k.frame(201.19,t1-.438,W);
  const silk=k.material(0xe2c9a1);
  f.box(0,-.201,.051,1.926,.111,2.743,oak);
  f.box(0,-.106,.434,1.861,.193,1.712,taupe);
  f.box(0,-.019,1.338,1.667,.061,.704,pine);
  f.box(0,.014,1.404,1.576,.056,.537,ink);
  f.sign('SHINSEGAE',0,.058,1.774,1.176,.157,'#f6deb2',{font:'serif',pxPerM:221});
  f.sign('ACADEMY',0,.059,1.56,.774,.123,'#f6deb2',{font:'serif',pxPerM:241});
  f.box(0,.022,.061,1.87,.647,.387,oak,true);
  for(const m of both){
    f.box(.441*m,.092,.413,.858,.518,.098,silk);
    f.box(.442*m,-.162,.462,.851,.211,.541,silk);
    f.box(.944*m,.051,.121,.124,.637,.487,pine);
  }
  f.box(0,.372,.097,1.749,.064,.027,opal);
  contact(k.K,f,0,.35,2.04,1.333,.042);
  f.disk(.187,.891,.043,.243,.051,bronze,13);
  f.disk(.187,.891,.093,.077,.398,bronze,9);
  f.disk(.187,.891,.446,.341,.061,oak,16,true);
  f.disk(.187,.891,.503,.314,.021,k.limestone,16);
  cafeCup(f,.318,.863,.528);
  k.visitor(200.735,t1-.511,W-.32,0x566271,true,'knit');
  const q=k.frame(201.174,t0+.231,E);
  q.box(0,.066,.068,1.788,.155,2.629,oak);
  q.box(0,.198,.146,1.854,.471,.738,brownRail,true);
  q.box(0,.227,.836,1.978,.577,.082,pine);
  q.box(0,.147,1.092,1.708,.091,1.468,brass);
  q.box(0,.203,1.142,1.621,.047,1.353,stone);
  q.sign('신세계아카데미',0,.24,2.27,1.369,.218,'#4e3621',{font:'serif',pxPerM:208});
  q.sign('강남점',0,.241,2.004,.657,.149,'#4e3621',{font:'serif',pxPerM:224});
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.367;
    q.box(x,.286,1.249,.276,.076,.456,palette[1+2*i]);
    q.box(x,.351,1.344,.211,.059,.186,milk);
    q.box(x,.376,1.596,.099,.042,.016,milk);
    q.box(x,.309,.916,.323,.292,.043,palette[(i*2+5)%10]);
    q.box(x,.328,.954,.316,.216,.036,milk);
  }
  q.box(0,.084,2.589,1.911,.264,.135,elm);
  q.box(0,.173,2.563,1.721,.073,.032,ivory);
  const g=k.frame(FRONT,t);
  for(let i=-9;i<=9;i++){
    const x=i*.21;
    g.box(x,-1.322,3.114,.084,2.526,.24,elm);
    g.box(x,-1.322,3.092,.046,2.526,.037,oak);
    if(i%4===1||i%4===-3)g.box(x+.104,-1.328,3.116,.066,2.27,.206,ivory);
  }
  for(const m of both){
    const x=m*1.289;
    g.disk(x,-.985,2.758,.014,.459,bronze,7);
    g.disk(x,-.985,2.709,.077,.108,pewter,9);
    vessel(k.K,g,x,-.985,2.427,.147,.303,[[.94,0],[1,.237],[.761,.661],[.331,1]],milk,15);
    g.disk(x,-.985,2.419,.138,.041,ivory,13);
  }
}

export function gardenRooms(base){
  const k={...base,...finishes(base.K)};
  for(const [name,t0,t1,child] of [
    ['서초구 열린육아나눔터 키움',24.70,29.10,true],
    ['신세계아카데미',29.35,33.90,false]
  ]){
    const room={name,t0,t1,child,w:t1-t0,t:(t0+t1)/2};
    envelope(k,room);
    k.detail(name+' · 실내와 가구',[195.812,t0-.06,202.57,t1+.06],()=>{
      if(child)playroom(k,room);else{
        memberLounge(k,room);
        seminar(k,room);
      }
    });
  }
}

