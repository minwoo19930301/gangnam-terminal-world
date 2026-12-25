
// Photo positions 233–237. The face of the service pocket and the blue
// directions are documented. Its interior and the lower-level cabinets
// are an interpretation constrained to the old walls.
import {brushed,blackened,bronze,opal,contact} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';
const pi=Math.PI,both=[-1,1];
const white=0xebe7dd,navy=0x255282,blue=0x2b65a0,red=0xab2721;
const enamel={color:0xe0e1d7,gloss:.282},resin={color:0x677779,gloss:.476};
const ceramic={color:0xf1f1e9,gloss:.649},dark=0x333534;
const cold={tex:'emit',color:0xe8f4ef},gold=0xe0b741;
const concrete={tex:'concrete',color:0xd7d6d1,scale:[.889,.864]};
const floor={tex:'tile',color:0xbebeb3,scale:[.96,.96],gloss:.224};
const tile={tex:'tile',color:0xe5e5df,scale:[1.99,1.199]};

// Double pocketed leaves, open on the original centre line. Keep the 1F
// opening independent from the signed 2F arcade.
function entrance(k,i){
  const y=k.level[i],f=k.frame(0,4.45,y,k.R+pi/2);
  f.box(0,.993,.009,3.528,2.132,.018,0x3a3e40);
  for(let j=-9;j<=9;j++)f.box(0,.962+j*.097,.024,3.478,.022,.012,0x60615a);
  for(const m of both){
    const u=1.845*m;
    f.box(u,.037,.012,.211,.271,2.317,blackened,true);
    f.box(u,.179,.021,.186,.039,2.258,brushed);
    f.box(u,.152,.085,.204,.105,.193,bronze);
    // Pocketed against the existing dark wall at the edge of the lobby.
    const v=m*2.342;
    f.box(v,.172,.029,.931,.047,2.306,k.glass);
    for(const h of [.175,.934,2.213])f.box(v,.206,h,1.043,.062,.082,brushed);
    for(const t of [1.848,2.824])f.box(t*m,.215,.101,.052,.089,2.211,blackened);
    f.box(1.944*m,.264,.718,.043,.057,.691,brushed);
    f.box(1.944*m,.25,1.061,.063,.085,.087,blackened);
  }
  f.box(0,.082,2.261,3.917,.351,.136,brushed);
  f.box(0,.137,2.381,4.187,.472,.536,blackened);
  f.box(0,.393,2.413,4.141,.037,.431,0x272b2d);
  f.box(0,.257,2.335,3.714,.151,.049,cold);
  f.box(0,.399,2.843,4.184,.049,.038,bronze);
  f.sign('FAMILLE  STATION',0,.417,2.639,3.114,.309,'#e9e8dd',{font:'Georgia',pxPerM:154});
  const edge=1.601;
  for(let j=-7;j<=7;j++)f.box(j*.213,2.125,.029,.126,.129,.019,gold);
  for(const x of [-edge,edge]){
    f.disk(x,2.358,.017,.114,.085,blackened,10);
    f.disk(x,2.358,.084,.068,.788,brushed,10,true);
    for(const h of [.468,.647,.763])f.disk(x,2.358,h,.073,.079,h>.611?gold:dark,10);
  }
  if(i===1){
    f.box(-4.039,.117,.654,3.61,.163,1.32,0x272d32);
    for(const h of [.694,1.926])f.box(-4.039,.205,h,3.521,.05,.032,brushed);
    f.sign('파미에스테이션',-4.037,.223,1.548,3.027,.313);
    f.sign('신세계아카데미  〉〉',-4.037,.227,1.082,3.237,.266);
  }
}

function serviceShell(k,i){
  const y=k.level[i],h=k.clear[i];
  const {wall}=k,f=k.frame(0,0,y);
  const mat=i?tile:concrete;
  wall(11,5.25,22,5.25,y,y+2.842,mat,.158,{openings:[{at:5,w:2.126,y0:y,y1:y+2.349}]});
  wall(11,.524,11,5.25,y,y+2.843,mat,.151);
  wall(22,.524,22,5.25,y,y+2.843,mat,.151);
  wall(11,.524,22,.524,y,y+2.843,mat,.151);
  k.K.slab(k.rect(10.925,.45,22.081,5.313),y+2.891,
    {mat:k.ribs,under:enamel,thick:.227});
  k.K.hpoly(i?floor:k.floor,k.rect(11.071,.594,21.932,5.201),y+.014,true,null,k.R);
  for(const [a,b] of [[10.979,14.95],[17.053,22.041]]){
    f.box((a+b)*.5,5.331,.016,b-a,.092,.174,0x535e62);
    f.box((a+b)*.5,5.324,2.39,b-a,.102,.091,brushed);
  }
  f.box(16,5.356,2.313,2.314,.217,.097,blackened);
  for(const x of [14.921,17.083]){
    f.box(x,5.291,.013,.093,.198,2.351,brushed,true);
    f.box(x,5.316,.021,.121,.214,.147,0x4b5250);
  }
  for(const x of [12.384,15.981,19.116,20.893])for(const v of [1.616,3.976]){
    f.box(x,v,2.551,1.221,.281,.14,brushed);
    f.box(x,v,2.517,1.159,.222,.036,cold);
  }
}

function basin(k,f,u,v){
  f.box(u,v,.033,.706,.479,.682,enamel,true);
  f.box(u,v,.701,.831,.574,.123,0x939791,true);
  // Oval vessel and drain, with a two-leg mixer.
  vessel(k.K,f,u,v+.059,.819,.227,.115,
    [[.754,0],[.878,.18],[1,.83],[.987,.999],[.903,.989],[.811,.613],[.493,.109],[.131,.092]],
    ceramic,16);
  f.disk(u,v+.056,.831,.031,.013,brushed,9);
  f.disk(u,v-.177,.824,.026,.251,brushed,9);
  f.box(u,v-.091,1.046,.055,.214,.053,brushed);
  f.disk(u,v+.014,1.008,.026,.051,brushed,9);
  f.box(u,v-.241,1.111,.764,.079,1.036,brushed);
  f.box(u,v-.197,1.149,.686,.035,.953,{color:0x8a9ea3,gloss:.721});
  f.box(u,v-.163,2.068,.711,.059,.041,cold);
}

function restroom(k){
  const y=5,f=k.frame(0,0,y);
  const sign=k.frame(16,5.371,y);
  for(const [x,w,a,label] of [[-3.038,3.654,-1,'여자 화장실'],[3.101,3.639,1,'남자 화장실']]){
    sign.box(x,.034,1.167,w,.131,.698,blue);
    sign.box(x,.071,1.156,w+.034,.059,.046,navy);
    sign.box(x,.092,1.818,w+.038,.083,.069,brushed);
    sign.sign(label,x-a*.316,.121,1.553,2.218,.327);
    sign.sign(a<0?'〈〈':'〉〉',x+a*1.151,.122,1.531,.756,.312);
  }
  sign.box(0,0,2.439,2.117,.168,.193,blue);
  sign.sign('화장실',0,.1,2.544,1.054,.182);
  // The two entrances turn away from the main door. A frosted central
  // screen prevents sightlines from the parking lane into the stalls.
  f.box(16,3.338,.015,2.846,.123,2.388,tile,true);
  f.box(16,3.396,.113,2.821,.062,.301,resin);
  f.box(16,3.414,1.137,2.751,.047,.746,navy);
  f.sign('여자  ←      →  남자',16,3.457,1.523,2.444,.332);
  f.box(16,1.948,.01,.113,2.737,2.515,tile,true);
  for(const m of both){
    const x=m<0?11.427:21.556,wall=k.frame(x,2.763,y,k.R-m*pi/2);
    for(const u of [-.489,.489])basin(k,wall,u,0);
    const q=m<0?12.427:19.098;
    for(const u of [q,q+1.041]){
      const v=2.153;
      f.box(u,v,.139,.973,.059,1.931,resin,true);
      for(const t of [.373,1.062,1.716])f.box(u-.418,v+.027,t,.049,.076,.097,brushed);
      f.box(u+.332,v+.044,1.014,.169,.061,.044,brushed);
      f.disk(u+.34,v+.036,1.086,.018,.087,brushed,8);
      f.box(u,v,.103,.891,.084,.157,0x464f50);
      f.box(u,1.149,.011,.397,.498,.419,ceramic,true);
      f.disk(u,1.31,.331,.224,.08,ceramic,11);
      f.box(u,.841,.418,.421,.251,.409,ceramic);
    }
    for(const z of [-.523,.519,1.562]){
      f.box(q+z,1.394,.014,.066,1.637,2.153,resin,true);
      f.box(q+z,2.155,.012,.092,.145,2.168,brushed);
    }
    f.box(q+.526,2.171,2.039,2.19,.122,.167,brushed);
  }
}

function storage(k){
  const f=k.frame(16,.733,0);
  f.box(0,0,.031,7.959,.244,2.309,resin,true);
  for(let i=0;i<8;i++){
    const x=i-3.506;
    f.box(x,.136,.086,.939,.099,2.177,0xabab9e);
    f.box(x,.197,1.016,.146,.072,.221,blackened);
    f.box(x,.239,1.093,.116,.059,.063,brushed);
    for(let t=0;t<6;t++)f.box(x,.198,.188+t*.068,.649,.041,.023,dark);
  }
  for(const x of [-4.316,5.398]){
    const a=k.frame(16+x,2.807,0);
    a.box(0,0,.021,.764,3.352,.693,dark,true);
    a.box(0,0,.678,.823,3.351,.161,concrete);
    for(let n=-2;n<=2;n++)a.box(0,.519*n,.852,.518,.416,.382,n%2?resin:enamel);
  }
}


// Red machine at the photographed prepayment pocket. The open queue
// lane and the curb line remain clear. The display is scenery only.
function machine(k){
  const f=k.frame(31.038,14.797,5,k.R+pi);
  contact(k.K,f,0,0,1.744,1.246,.016);
  f.box(0,0,.015,.962,.781,.151,blackened,true);
  f.box(0,-.037,.119,.814,.661,1.844,red,true);
  f.box(0,.038,1.943,.957,.737,.16,0x8d1f1b);
  f.box(0,.233,1.927,.871,.404,.067,brushed);
  f.box(0,.304,.179,.662,.054,.667,0x8e2724);
  f.box(0,.327,.217,.587,.046,.531,0xbd4440);
  for(let n=0;n<4;n++)f.box(.111,.357,.338+n*.036,.231,.033,.014,dark);
  f.box(0,.308,.811,.679,.087,.91,blackened);
  f.box(-.094,.361,1.168,.396,.037,.415,0x586e6a);
  f.box(-.094,.382,1.392,.377,.027,.148,0x273842);
  f.sign('차량번호',-.094,.405,1.463,.331,.118,'#f5f3e9',{pxPerM:223,bold:false});
  for(let i=-1;i<=1;i++)for(let n=0;n<3;n++)f.box(-.092+i*.107,.39,1.188+n*.066,.096,.029,.052,enamel);
  f.box(.186,.378,1.193,.151,.043,.337,0x383e40);
  f.box(.186,.402,1.402,.124,.027,.028,opal);
  f.box(.186,.417,1.257,.101,.055,.046,brushed);
  f.box(-.128,.374,.847,.296,.109,.187,brushed);
  f.box(-.127,.435,.932,.231,.028,.036,blackened);
  f.box(.274,.392,.937,.039,.038,.116,cold);
  f.sign('사전정산',0,.311,1.818,.712,.167);
  for(const m of both){
    const s=m*.961;
    f.disk(s,0,.019,.153,.081,blackened,10);
    f.disk(s,0,.079,.069,.836,red,10,true);
    for(const h of [.53,.707])f.disk(s,0,h,.079,.073,enamel,10);
    f.disk(s,0,.871,.081,.084,brushed,10);
  }
  f.box(0,-.427,.031,2.836,.196,1.042,concrete,true);
  f.box(0,-.427,1.051,2.915,.229,.092,brushed);
}

function callBox(k,f,x,h){
  f.box(x,0,h,.577,.258,.84,red);
  f.box(x,.14,h+.081,.492,.062,.619,0x8a2523);
  f.box(x,.182,h+.114,.417,.016,.439,k.glass);
  f.disk(x,.127,h+.128,.103,.418,0x99261b,11);
  f.disk(x,.135,h+.184,.108,.139,white,11);
  f.disk(x,.132,h+.504,.059,.073,blackened,9);
  f.box(x,.126,h+.514,.207,.04,.032,blackened);
  f.sign('소화기',x,.159,h+.754,.459,.141);
  f.box(x+.217,.182,h+.259,.047,.027,.183,brushed);
}

export function westServices(k){
  const {detail,rect,level}=k;
  for(let i=0;i<2;i++){
    const y=level[i];
    entrance(k,i);
    serviceShell(k,i);
    detail(i,i===1?'주차장 2층 · 화장실 진입과 세면대':'주차장 1층 · 서편 설비함',()=>{
      if(i===1)restroom(k);else storage(k);
      callBox(k,k.frame(0,5.362,y),21.366,.602);
    },false,rect(10.737,.328,22.277,5.774));
    const [x,z]=i?k.P(29.429,14.274):k.P(20.447,6.039);
    k.K.person(x,y+.012,z,{rotY:k.R+(i?1.024:pi-.206),shirt:i?0x425968:0x856854,
      pants:0x323a40,outfit:i?'cardigan':'shirt'});
  }
  detail(1,'주차장 2층 · 정산기',()=>machine(k),false,rect(29.139,13.734,32.733,16.83));
}

