import {
  bayFrame,bronze,gold,blackened,opal,walnut,cafeCup,bagel,contact,galleryGlazing,finishes
} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const maple={tex:'wood',color:0xcaa377,scale:[1.35,1.35]};
const light=0xf0ebdd,steel={color:0xa2a29a,gloss:.6};
const spice=0x7d4734,teal=0x234c45,sides=[-1,1];
const vase=[[.52,0],[.64,.07],[.99,.36],[1,.55],[.88,.693],[.35,.806],[.336,1],[.241,1]];
const brassBowl=[[.37,0],[.36,.12],[.812,.41],[1,.898],[1,1],[.912,1],[.62,.51],[.28,.311],[0,.311]];

// Each store is a complete room with its own ceiling. The two attendants
// remain in the reach zones of the existing cups, sample dishes and menus.
export function brickHallRooms(K,{P,R,B,rect,rod}){
  const {reeds,limestone}=finishes(K);
  for(const [name,mid,start,end,mat] of [
    ['JAJU',7.2,3.8,10.7,light],['아그라',14.2,10.7,17.6,0x3d332a]
  ]){
    const agra=name==='아그라',room=rect(-.925,start+.086,4.08,end-.086);
    K.slab(room,3.595,{walk:false,thick:.14,under:mat,mat:0xded2b7});
    B(3.989,mid,3.212,.266,5.883,.381,blackened);
    B(4.158,mid,3.244,.206,5.916,.055,agra?gold:steel);
    B(4.148,mid,4.037,.201,5.887,.182,blackened);
    for(const side of sides)B(4.076,mid+side*2.832,0,.289,.124,3.422,agra?light:0x191c1d);
    if(agra){
      B(1.505,14.19,.007,4.93,6.662,.013,{tex:'wood',color:0x936347,scale:[1.76,1.53],gloss:.28});
      B(1.491,14.134,.021,4.86,1.196,.008,0x653528);
      for(const side of sides)B(1.499,14.134+side*.53,.028,4.86,.055,.006,0xc39d68);
    }
    const poly=rect(-.977,start,4.58,end);
    K.detail({name:name+' · 천장과 실내 입면',floor:'1F',poly,y0:0,y1:3.94,visualOnly:true},()=>{
      const f=bayFrame(K,...P(-.746,mid),0,R-Math.PI/2);
      B(1.5,mid,3.244,4.77,6.675,.175,agra?walnut:light);
      for(const side of sides){
        const v=mid+side*2.961;
        B(1.521,v,3.084,4.78,.714,.178,agra?walnut:limestone);
        B(1.513,v-side*.325,3.195,4.722,.049,.042,opal);
        B(1.52,v-side*.175,3.071,4.715,.052,.019,agra?bronze:maple);
        B(1.54,mid+side*3.274,.026,4.82,.109,3.159,agra?teal:light);
        B(1.4,mid+side*3.214,.028,4.73,.067,.17,agra?bronze:maple);
      }
      for(let i=0;i<4;i++){
        const u=-.25+1.221*i;
        B(u,mid,3.135,.092,5.215,.14,agra?bronze:light);
        B(u,mid,3.115,.058,4.936,.021,agra?0x63422d:opal);
        for(const z of [-2.81,2.81]){
          const [x,p]=P(u,mid+z);
          K.cyl({x,z:p,y:3.032,r:.091,h:.059,mat:agra?bronze:steel,seg:10,solid:false});
          K.cyl({x,z:p,y:3.022,r:.078,h:.01,mat:opal,seg:10,solid:false});
        }
      }
      if(agra)agraRoom(K,f,{P,R,rod,reeds});
      else homeware(K,f,{P,R,rod,limestone,reeds});
    });
  }
}

function homeware(K,f,{P,R,rod,limestone,reeds}){
  f.box(0,-.037,2.426,6.356,.241,.741,limestone);
  for(let i=0;i<6;i++){
    const q=(i-2.5)*1.04;
    f.box(q,.505,2.492,1.016,.063,.269,maple);
    f.sign(['패브릭','홈웨어','수납','생활용품','타월','선물'][i],q,.552,2.621,.713,.103,'#382e27',{pxPerM:236});
  }
  for(const s of sides){
    const q=bayFrame(K,...P(2.127,7.2+s*3.147),0,R+(s>0?Math.PI:0));
    q.box(0,.044,.08,3.287,.126,2.837,reeds);
    q.box(0,.129,.08,3.193,.067,2.791,0xe5e2d9);
    q.box(0,.23,.072,3.41,.612,.594,maple);
    q.box(0,.25,.675,3.362,.614,.055,light);
    for(const p of [-1,0,1]){
      q.box(p*1.042,.541,.12,.996,.034,.484,0xbb905f);
      q.box(p*1.042,.565,.516,.233,.031,.036,bronze);
    }
    if(s<0){
      for(const x of [-1.02,0,1.02])q.box(x,.276,.676,.045,.411,1.822,maple);
      const items=[0xf3e9d2,0x7d9087,0xac764c,0x626b60];
      for(const [i,y] of [.752,1.307,1.881,2.501].entries()){
        q.box(0,.221,y,3.233,.406,.047,light);
        if(i===3)continue;
        for(let j=-4;j<=4;j++){
          const x=j*.337;
          if(j%3===0)vessel(K,q,x,.262,y+.053,.119,.369,vase,items[(i+j+8)%4],10);
          else for(let k=0;k<=i;k++)vessel(K,q,x,.275,y+.054+.051*k,.135,.088,brassBowl,
            items[(k+j+8)%4],10);
        }
      }
    }else{
      for(const x of [-1.403,1.403])q.box(x,.346,.732,.04,.049,1.622,steel);
      q.box(0,.339,2.296,2.876,.051,.041,steel);
      for(let i=-4;i<=4;i++){
        const a=i*.293,h=2.294;
        q.box(a,.335,2.133,.016,.022,.172,bronze);
        for(const m of sides)rod(q.xyz(a,.333,h-.12),q.xyz(a+m*.136,.336,h-.222),.024,maple);
        const fabric=[0x939f87,0xf6e5c6,0xcdad85,0xa4b4b1][(i+4)%4];
        q.box(a,.342,1.004,.243,.11,1.061,fabric);
        q.box(a-.043,.403,1.004,.045,.032,1.048,fabric);
        q.box(a,.411,1.669,.263,.028,.11,light);
      }
    }
  }
  for(const [u,v] of [[1.5,7.2],[.54,5.3],[.54,9.7]]){
    const q=bayFrame(K,...P(u,v),0,R);
    contact(K,q,0,0,1.821,1.821,.019);
  }
}

function agraRoom(K,f,{P,R,rod,reeds}){
  f.box(0,-.082,1.1,6.478,.089,2.176,teal);
  f.box(0,-.071,.024,6.372,.142,1.087,reeds);
  f.box(0,.052,1.022,6.377,.192,.08,gold);
  // Three arched niches of fluted clear glass with offset brass reveals.
  for(let j=-1;j<=1;j++){
    const x=j*1.998;
    const pt=(a,r,v)=>f.xyz(x+r*Math.cos(a),v,2.084+r*.953*Math.sin(a));
    f.box(x,.044,1.134,1.554,.108,.961,0x201f1b);
    for(const s of sides)f.box(x+s*.821,.102,1.102,.082,.117,1.014,walnut);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/18,b=a+Math.PI/18;
      for(const [r,t,m]of[[.817,.065,walnut],[.76,.041,gold]])
        rod(pt(a,r,.123),pt(b,r,.123),t,m);
      const angle=f.at(0).rotY;
      K.quad(0x36291f,[pt(a,.76,.06),pt(b,.76,.06),pt(0,0,.06),pt(0,0,.06)],[Math.sin(angle),0,Math.cos(angle)]);
      if(i%2===0)rod(pt(a,.228,.132),pt(a,.701,.131),.022,gold);
    }
    for(let k=-2;k<=2;k++){
      const u=x+k*.283;
      f.box(u,.122,1.194,.018,.032,.866,gold);
      for(const m of sides)for(let n=0;n<3;n++){
        rod(f.xyz(u,.127,1.246+n*.18),f.xyz(u+m*.111,.136,1.425+n*.18),.026,gold);
      }
    }
    f.box(x,.151,1.143,1.689,.119,.047,opal);
    f.face(galleryGlazing(K),x,.177,1.14,1.46,1.021);
  }
  for(const s of sides){
    const q=bayFrame(K,...P(1.693,14.2+s*3.164),0,R+(s>0?Math.PI:0));
    q.box(0,.123,.018,4.335,.167,1.108,reeds);
    q.box(0,.172,1.114,4.377,.176,.051,gold);
    for(const x of [-1.494,0,1.494]){
      q.box(x,.096,1.258,1.373,.072,1.586,bronze);
      q.box(x,.156,1.306,1.261,.032,1.479,spice);
      const count=x===0?12:x<0?8:6;
      for(let k=0;k<count;k++){
        const point=(r,a,v)=>q.xyz(x+r*Math.cos(a),v,2.056+r*Math.sin(a));
        const a=k*Math.PI*2/count,b=a+Math.PI/count;
        rod(point(.172,a,.198),point(.559,b,.198),.022,gold);
        rod(point(.559,b,.198),point(.172,b+Math.PI/count,.198),.022,gold);
      }
    }
  }
}

export function agraPendant(K,{P,R,rod},u,v){
  const f=bayFrame(K,...P(u,v),0,R);
  contact(K,f,0,0,1.426,1.992,.034);
  f.disk(0,0,2.54,.012,.683,bronze,8);
  f.disk(0,0,2.49,.087,.082,gold,12);
  f.disk(0,0,2.097,.113,.399,{tex:'emit',color:0xffbb73});
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    const p=(r,h)=>f.xyz(r*Math.cos(a),r*Math.sin(a),h);
    rod(p(.071,2.052),p(.169,2.21),.019,bronze);
    rod(p(.169,2.21),p(.169,2.388),.021,bronze);
    rod(p(.169,2.388),p(.082,2.52),.019,gold);
  }
  f.disk(0,0,2.043,.087,.043,gold,12);
  f.disk(0,0,1.974,.032,.083,bronze,10);
}

// Shallow waffle counter. The movable goods on top use the shared product
// meshes; pastry stock behind the glass is part of the shop, not another
// copy of the items with purchase interactions.
export function waffleFixtures(K,P,R){
  const f=bayFrame(K,...P(25.2,0),0,R);
  const glass=galleryGlazing(K);
  const stain={tex:'wood',color:0x714f38};
  const mint=0xb6d5c8;
  // Keep the operator's mint counter, gingham panel, small lettering and
  // row of glazed illustrations on the seat wall.
  f.box(-2.268,.061,.032,.586,.114,3.013,stain);
  f.box(-2.264,.128,1.01,.479,.038,.867,0xf2d4ac);
  f.sign(['와플','아이스크림','카페라떼'],-2.264,.156,1.473,.437,.563,'#633628',{pxPerM:290,bold:false});
  f.box(-1.17,-.121,.014,2.223,.094,.947,mint);
  f.box(-1.17,-.063,.061,2.221,.082,.064,bronze);
  for(let j=0;j<25;j++)f.box(-2.211+.087*j,-.063,.125,.046,.062,.819,0x9fc7ba);
  f.box(-1.128,-.411,.942,2.379,.819,.065,0xf6ede0);
  f.box(-1.128,.014,.952,2.293,.046,.023,gold);
  const x=-1.795;
  f.box(x,-.351,1.011,.773,.535,.044,enamel);
  for(const side of sides){
    f.box(x+side*.369,-.321,1.052,.022,.528,.453,steel);
    f.box(x,-.32+side*.255,1.504,.769,.021,.023,mint);
  }
  f.face(glass,x,-.062,1.054,.736,.462);
  for(const z of [1.054,1.269]){
    if(z>1.2)f.box(x,-.303,z-.02,.745,.488,.02,light);
    for(const i of [-1,0,1]){
      if(z>1.2){
        f.disk(x+i*.222,-.299,z,.078,.062,0xc58a4a,10);
        f.disk(x+i*.222,-.299,z+.061,.078,.026,0xf9d7ad,10);
        f.disk(x+i*.222,-.299,z+.084,.035,.032,spice,8);
      }else bagel(K,f,x+i*.211,-.256,z,.082);
    }
  }
  f.box(-.569,-2.284,1.586,3.772,.101,1.094,stain);
  for(let i=0;i<3;i++){
    const p=-1.707+i*1.157;
    f.box(p,-2.201,1.692,1.074,.055,.894,0xf2e7d3);
    f.sign([['와플','아이스크림 와플'],['커피','아이스 카페라떼'],['WAFILLE','와플과 커피']][i],
      p,-2.149,2.155,.942,.537,'#513528',{bold:false,pxPerM:204});
    f.box(p,-2.159,2.618,1.055,.184,.039,bronze);
    f.box(p,-2.132,2.589,.996,.066,.028,opal);
  }
  for(const v of [-.03,-1.32]){
    contact(K,f,1.7,v,1.263,1.251,.038);
    cafeCup(f,1.628,v-.021,.742);
    f.disk(1.881,v+.069,.744,.126,.016,light);
    f.box(1.881,v+.069,.76,.153,.157,.049,0xd4913d);
    for(let k=-2;k<=2;k++){
      f.box(1.881+k*.029,v+.069,.809,.006,.142,.006,0xf7d699);
      f.box(1.881,v+.069+k*.029,.809,.141,.006,.006,0xf7d699);
    }
  }
}
const enamel=0xf8e8ce;


export function counterService(K,{P,R,u,sushi,back,counterU,counterV}){
  const frame=(a,b)=>bayFrame(K,...P(a,b),0,R);
  const f=frame(u,back);
  // Inset wooden shutters frame the worktop; keep the cook and the view
  // through the open doors clear. No unverified prices or trading hours.
  const wood=sushi?maple:walnut,colours=sushi?[0x412920,0x81251a]:[0x8c4132,0x713128];
  const copy=sushi?['참다랑어','가리비','회전초밥','중뱃살','초밥']:['한우떡갈비','수제비','달가마','한우국밥','한식'];
  f.box(0,.116,1.42,6.366,.14,1.834,wood);
  f.box(0,.205,3.102,6.321,.146,.05,opal);
  for(let j=-2;j<=2;j++){
    const y=2.173+(j===0?.104:0),x=j*1.165;
    f.box(x,.235,y-.151,1.043,.111,.94,0x523527);
    f.box(x,.316,y-.106,.964,.07,.848,sushi?0xf4e9d1:colours[Math.abs(j)%2]);
    f.sign(copy[j+2],x,.368,y+.391,.845,.206,sushi?'#613228':'#fff3d4',{pxPerM:206});
    for(const s of sides)f.box(x,.361,y+.347+s*.278,.802,.032,.014,sushi?0x9a3424:gold);
    f.box(x,.294,y+.795,1.074,.201,.056,bronze);
    f.box(x,.334,y+.749,.936,.124,.046,opal);
  }
  const z=frame(counterU,counterV);
  contact(K,z,0,.315,6.183,1.106,.046);
  // A raised food guard and service rail. The items on the tray surface
  // use exactly the same points as the modelled dishes and order prompt.
  z.box(0,.371,.082,4.925,.072,.7,wood);
  for(let i=0;i<29;i++)z.box(-2.363+i*.168,.41,.079,.043,.054,.724,bronze);
  z.box(0,.4,.815,4.931,.083,.028,opal);
  for(const s of sides){
    z.box(s*2.421,.277,.951,.047,.179,.431,bronze);
    z.box(s*2.422,.237,1.363,.063,.372,.033,bronze);
  }
  z.face(galleryGlazing(K),0,.363,.952,4.83,.422);
  z.box(0,.385,1.336,4.897,.028,.034,steel);
  z.box(0,.236,1.356,4.859,.273,.028,galleryGlazing(K));
  if(sushi){
    z.box(0,.362,.958,4.783,.025,.01,bronze);
    for(const j of [-3,-2,0,2,3]){
      for(const i of sides){
        z.box(.62*j+i*.049,.126,1.001,.083,.144,.039,0xf6e9ca);
        z.box(.62*j+i*.05,.122,1.04,.089,.165,.036,[0xc24432,0xe6c297,0xe28851][(j+3)%3]);
        for(let k=-1;k<=1;k++)z.box(.62*j+i*.05,.132+k*.042,1.077,.079,.006,.003,0xf4cfa5);
      }
    }
    // Compact tea service left and right of the conveyor.
    for(const side of sides){
      const x=side*2.498;
      f.box(x,.083,.04,1.041,.374,.904,wood);
      f.box(x,.169,.947,1.053,.391,.052,light);
      for(let i=-1;i<=1;i++){
        f.disk(x+.253*i,.207,1.012,.068,.268,teal,8);
        f.disk(x+.253*i,.207,1.273,.036,.114,blackened,8);
        f.disk(x+.253*i,.207,1.389,.038,.037,bronze,8);
        f.box(x+.253*i,.278,1.064,.112,.012,.147,light);
      }
    }
  }else{
    for(let j=0;j<5;j++){
      const x=1.938-j*.188;
      for(const m of [0,1])vessel(K,z,x,.161,1.01+m*.046,.083,.088,brassBowl,j%2?gold:light,9);
    }
    // Three fluted ceramics on the service shelf to the left of the cook.
    f.box(-2.011,.185,1.302,1.619,.414,.061,wood);
    for(let j=-1;j<=1;j++){
      const x=-2.031+.386*j;
      vessel(K,f,x,.302,1.363,.162,.37,vase,j===0?light:teal,11);
      f.disk(x,.302,1.716,.083,.043,bronze,9);
    }
    z.box(-1.7,.134,.961,.74,.329,.031,walnut);
    z.box(-1.7,.134,.997,.531,.25,.012,light);
    for(let j=-1;j<=1;j++){
      const q=-1.71+.165*j;
      z.disk(q,.136,1.013,.066,.042,0x665750,10);
      z.disk(q,.136,1.055,.053,.012,[0xc16735,0x93a458,0xeeba72][j+1],10);
    }
  }
}
