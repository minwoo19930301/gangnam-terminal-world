import {bronze,gold,opal,brushed,walnut,leafSpray} from './_familleCraft.js';
import {shopSign} from './famille_signs.js';
import {frontage,ceiling,reception} from './_familleRearRooms.js';
import {vessel} from './_familleShowcase.js';
import {fixtureLight,diningTable,plateStudy} from './_familleRearTables.js';

const sides=[-1,1];
const leaf=0x295339,bronzed=0x704430,sea=0x2b4241,fire=0x7c2524;
const linen=0xe9dfcf,ivory=0xf9f0e1,beige=0xdac5a1;
const dark={tex:'wood',color:0x5a3a29,scale:[1.5,1.5]},oak={tex:'wood',color:0xb28858,scale:[.91,1.7]};
const iron={color:0x353331,gloss:.536},cream={color:0xf5efe6,gloss:.56};
const lit={tex:'emit',color:0xfff3cc},cool={tex:'emit',color:0xfffefa};
const celadon={color:0x789187,gloss:.611},cerulean={color:0x2e565c,gloss:.442};
const copper={color:0xc5874b,gloss:.544},rim={color:0xb4926d,gloss:.43};
const bowl=[[.486,0],[.578,.112],[.912,.717],[1,.945],[1,1],[.857,1],[.495,.445],[0,.427]];
const bottle=[[.55,0],[.598,.072],[.965,.241],[1,.612],[.659,.816],[.383,.886],[.415,1],[.315,1]];
function cabinet(k,f,u,w,y=1.238,height=1.603,paint=dark){
  f.box(u,.042,y,w,.176,height,paint);
  f.box(u,.128,y+.068,w-.095,.116,height-.13,k.reeds);
  for(const m of sides)f.box(u+(w*.5-.053)*m,.159,y,.093,.359,height,paint);
  for(const h of [y,y+height-.081]){
    f.box(u,.145,h,w+.067,.392,.093,paint);
    f.box(u,.341,h+.043,w+.07,.059,.04,rim);
  }
  f.box(u,.251,y+height-.126,w-.122,.083,.049,lit);
  return y+.101;
}

function sideWall(k,f,w,colour,variant=0){
  const paint=variant===0?oak:dark;
  f.box(0,0,.025,w,.093,3.39,colour);
  f.box(0,.053,.022,w,.122,1.015,k.reeds);
  f.box(0,.091,.074,w,.153,.112,bronze);
  f.box(0,.112,1.021,w,.137,.073,paint);
  f.box(0,.124,1.117,w,.062,.041,gold);
  f.box(0,.12,3.085,w,.281,.177,paint);
  f.box(0,.19,3.041,w-.094,.129,.065,opal);
  for(const m of sides)f.box(m*(w*.5-.038),.072,.122,.081,.217,3.041,paint);
}

function joinery(k,f,x,w,spring,top,paint,step=.143){
  const span=w/2,h=top-spring;
  for(const m of sides)f.box(x+m*(span-.056),.122,spring,.109,.092,h,paint);
  for(const y of [spring,spring+.122,top-.2,top-.068])f.box(x,.134,y,w,.107,.064,paint);
  const count=Math.round(w/step);
  for(let i=1;i<count;i++){
    const u=x-span+i*w/count;
    f.box(u,.119,spring+.173,.033,.063,h-.352,paint);
    if(i%3===0)for(const y of [spring+.297,top-.418])
      f.box(u,.164,y,w/count,.036,.047,copper);
  }
}

function noodleBar(k){
  const {frame,N,E,W,K,client}=k,u=44.7;
  // This bay already has a lit transom on the public gallery and a
  // second sign there would conceal the modelled lintel.
  const face=frontage(k,u,11.574,'-v',5.188,null,dark,2.486,{base:.679});
  for(const n of sides){
    joinery(k,face,n*1.918,1.299,.692,2.418,dark,.275);
    face.box(n*1.899,.106,.146,1.179,.114,.373,k.reeds);
  }
  for(let j=-10;j<=10;j++)face.box(j*.207,.176,2.596,.044,.086,.527,k.reeds);
  face.box(0,.181,2.571,4.813,.148,.062,bronze);
  k.detail('오장동 함흥냉면 · 놋그릇장과 면요리 주방',42.071,11.617,47.323,14.55,()=>{
    const room=frame(u,13.136,N);
    ceiling(k,room,4.916,2.719,copper,true);
    room.box(0,0,.011,4.997,2.733,.012,k.limestone);
    const back=frame(u,14.447,N);
    back.box(0,0,.027,4.983,.121,3.365,0xa7805d);
    back.box(0,.053,.092,4.786,.139,3.146,k.reeds);
    back.box(0,.128,1.784,3.13,.127,1.002,bronze);
    back.box(0,.202,1.837,3.016,.122,.876,0x48291f);
    back.sign('회냉면   ·   물냉면   ·   비빔냉면',0,.274,2.277,2.826,.214);
    back.box(0,.196,2.775,3.273,.206,.094,copper);
    back.box(0,.247,2.741,3.149,.107,.035,lit);
    for(const n of sides){
      const end=frame(u+n*2.523,13.14,n>0?E:W);
      sideWall(k,end,2.717,beige,2);
      for(const m of sides){
        const q=m*.594;
        end.box(q,.089,1.399,1.049,.148,1.394,dark);
        end.box(q,.175,1.458,.939,.082,1.272,ivory);
        plateStudy(k,end,6,q,.231,2.097,.852);
      }
      const x=n*1.998,y=cabinet(k,back,x,.797,1.064,1.987);
      for(let i=0;i<4;i++){
        const h=y+.447*i;
        if(i)back.box(x,.222,h-.042,.703,.283,.042,copper);
        for(const s of sides)for(let j=0;j<3;j++)
          vessel(K,back,x+s*.151,.25,h+.056*j,.13,.108,bowl,i%2?cream:rim,10);
      }
    }
    const desk=frame(u,13.62,N);
    reception(k,desk,4.058,.637,dark,1.001,cream,-1.923);
    desk.box(0,.362,.154,3.868,.064,.659,k.reeds);
    desk.box(0,.397,.228,3.761,.044,.465,bronzed);
    for(let j=-10;j<=10;j++)desk.box(j*.169,.423,.216,.042,.053,.502,walnut);
    desk.box(0,.419,.684,3.754,.092,.076,copper);
    for(const x of [1.31,1.616]){
      vessel(K,desk,x,-.028,1.004,.128,.146,bowl,copper);
      desk.disk(x,-.028,1.149,.121,.019,cream,12);
    }
    desk.box(-.421,.046,1.007,.232,.273,.452,bronze);
    plateStudy(k,desk,6,-.421,.186,1.267,.211);
    for(const x of [-1.434,0,1.434]){
      fixtureLight(k,room,x,.196,2.343,.261,copper,2,3.362);
      room.disk(x,.196,2.428,.263,.028,gold,16);
    }
    client(45.412,14.104,N-.135,0x754d39,'shirt');
  });
}

function hanuri(k){
  const {K,N,S,E,W,frame,detail}=k,u=57.611;
  for(const [v,face]of[[11.534,'-v'],[19.988,'v']]){
    const q=frontage(k,u,v,face,7.337,face==='v'?'한우리':null,dark,2.361,{base:.278,letterW:5.036});
    if(face==='-v'){
      q.box(0,.271,2.587,5.244,.518,.926,dark);
      q.box(0,.483,2.642,5.281,.161,.813,bronze);
      shopSign(K,'한우리',u,v-.579,3.056,5.122,.751,'-v');
      q.box(0,.507,2.601,5.327,.247,.077,rim);
      q.box(0,.497,3.422,5.31,.269,.078,rim);
      q.box(0,.538,3.374,5.234,.161,.053,lit);
    }
    for(const m of sides){
      joinery(k,q,m*2.433,2.385,.328,2.461,dark,.162);
      q.box(m*2.414,.172,1.782,2.29,.056,.044,copper);
    }
  }
  detail('한우리 · 샤브샤브 식당과 계산대',53.898,11.526,61.26,19.949,()=>{
    const room=frame(u,15.743,S);
    ceiling(k,room,7.133,8.193,dark,true);
    // Thin edge strips and brass expansion joints turn through the exits.
    for(const m of sides){
      room.box(m*1.038,0,.015,.072,8.209,.011,bronze);
      room.box(m*1.087,0,.015,.027,8.209,.012,gold);
      room.box(m*1.46,0,3.288,.175,8.041,.16,dark);
      room.box(m*1.371,0,3.306,.052,7.811,.058,opal);
    }
    room.box(0,0,.008,1.917,8.233,.016,k.limestone);
    for(const x of [-.961,.961])room.box(x,0,.022,.046,8.242,.011,rim);
    for(const v of [13.417,15.784,18.196]){
      room.box(0,v-15.743,3.194,7.197,.156,.126,dark);
      room.box(0,v-15.743,3.165,2.714,.278,.077,copper);
      room.box(0,v-15.743,3.134,2.398,.168,.063,lit);
    }
    const samples=[0x85573e,0x796d44,0x683e32,0x694441,0x866040];
    // Each bank has a framed panel, porcelain screens and a service edge.
    for(const m of sides){
      const g=frame(57.579+m*3.547,15.744,m>0?E:W);
      sideWall(k,g,8.133,beige,2);
      for(let i=-1;i<=1;i++){
        const a=2.461*i;
        g.box(a,.124,1.269,2.282,.123,1.536,dark);
        g.box(a,.204,1.329,2.147,.071,1.409,k.limestone);
        g.box(a,.271,1.452,1.911,.073,1.185,k.reeds);
        for(let j=-3;j<=3;j++){
          const x=a+j*.227,r=(j+3+.3*i)*.614;
          const height=.556+.381*Math.cos(r+.664*m)**2;
          g.box(x,.326,1.978-height*.5,.167,.045,height,samples[(j+3+2*i+5)%5]);
          g.box(x,.354,1.961-height*.5,.066,.035,height,copper);
        }
      }
      for(const x of [-3.78,-1.238,1.238,3.78]){
        g.box(x,.117,.018,.123,.317,3.301,dark);
        g.box(x,.224,1.426,.183,.186,1.181,bronze);
        g.box(x,.341,1.562,.131,.116,.878,lit);
        for(const z of [1.532,2.411])g.box(x,.315,z,.196,.193,.072,gold);
      }
    }
    for(const [i,[x,v]] of [[55.416,13.387],[55.441,18.611],[59.931,13.345],[59.967,15.782],[59.931,18.183]].entries()){
      const table=frame(x,v,S);
      diningTable(k,table,{food:4,colour:i%2?0x634237:0x835640,occupied:[1,-1,0,1,-1][i],four:true});
      fixtureLight(k,table,0,0,2.152,.359,cerulean,3,3.216);
      for(const d of [-.46,.46])fixtureLight(k,table,d,0,2.234,.082,lit,1,3.216);
    }
    for(const v of [14.567,16.991]){
      const q=frame(59.982,v,S);
      q.box(0,0,.027,1.97,.123,.51,dark);
      q.box(0,0,.514,1.972,.084,.639,k.reeds);
      q.box(0,0,1.165,2.019,.141,.057,copper);
      for(const n of sides)q.box(n*.972,0,.119,.072,.163,1.177,dark);
    }
    const d=frame(55.64,16.376,N);
    reception(k,d,2.647,.727,dark,1.001,k.limestone,.287);
    d.box(0,.431,.161,2.476,.092,.693,k.reeds);
    d.box(0,.493,.337,1.101,.065,.339,bronze);
    d.sign('한우리',0,.534,.519,.973,.145);
    d.box(0,.477,.823,2.536,.067,.047,gold);
    for(const x of [-1.03,-.798]){
      vessel(K,d,x,.029,1.003,.097,.193,bottle,x<-.83?celadon:cream);
      d.disk(x,.029,1.201,.052,.019,gold,12);
    }
    for(const x of [-.811,.811])fixtureLight(k,d,x,0,2.355,.179,copper,1);
    k.client(55.284,17.221,N-.161,0x503a2c,'suit');
  });
}


// A hanging bank of bright menu panels. Product images are modelled as
// bowls, with no prices or opening hours inferred for a particular shop.
function saladPanels(k,f){
  for(let i=-1;i<=1;i++){
    const x=1.11*i;
    f.box(x,0,2.157,1.084,.129,.774,iron);
    f.box(x,.066,2.181,1.034,.046,.72,cool);
    f.box(x,.089,2.686,.999,.027,.166,leaf);
    f.sign(['연어 포케','샐러드','슈퍼볼'][i+1],x,.112,2.767,.917,.129);
    for(const d of [-1,0,1])plateStudy(k,f,[0,1,7][(i+d+3)%3],x+d*.329,.098,2.462,.291);
    f.box(x,.112,2.221,.961,.013,.024,0x65937a);
  }
  for(const m of sides)f.box(m*1.354,0,2.926,.04,.045,.557,bronze);
}

function saladCounter(k,u){
  const {K,N,frame}=k;
  const d=frame(u,27.721,N),wall=frame(u,29.143,N);
  wall.box(0,0,.029,6.936,.186,3.351,oak);
  wall.box(0,.091,.564,4.341,.169,2.688,brushed);
  wall.box(0,.136,.122,3.983,.337,.791,nickelBack);
  wall.box(0,.178,.885,4.329,.49,.073,cream);
  for(const m of sides){
    const c=m*2.622,y=cabinet(k,wall,c,1.586,.756,2.249,oak);
    for(let i=0;i<3;i++){
      const h=y+.637*i;
      if(i)wall.box(c,.261,h-.038,1.478,.26,.045,oak);
      for(let j=-3;j<=3;j++){
        const x=c+j*.186;
        if(i===2){
          wall.disk(x,.252,h,.077,.145,j%2?bronze:cream,10);
          leafSpray(K,wall,k.rod,x,.259,h+.127,.304);
        }else{
          const green=[0x668e4d,0x6e9337,0x445832,0xad9c45],orange=[0xede4ca,0xda984a,0xd69b34,0xb59c2e];
          wall.disk(x,.241,h,.068,.223,(i?green:orange)[(j+3)%4],10);
          wall.disk(x,.241,h+.084,.07,.084,ivory,10);
          wall.disk(x,.241,h+.219,.044,.04,brushed,8);
          wall.disk(x,.241,h+.25,.038,.046,iron,8);
        }
      }
    }
  }
  // Stainless mixing machine and chilled pass at the rear counter.
  wall.box(-1.19,.25,.944,1.066,.477,.814,iron);
  wall.box(-1.19,.456,1.087,.963,.198,.547,brushed);
  for(const x of [-1.409,-1.158,-.912]){
    vessel(K,wall,x,.524,.951,.107,.283,bowl,cream,10);
    wall.disk(x,.524,1.352,.036,.113,iron,8);
  }
  for(let i=0;i<3;i++){
    const x=.756+.379*i;
    wall.disk(x,.276,.959,.158,.527,brushed,12);
    wall.disk(x,.276,1.442,.164,.045,iron,12);
    wall.disk(x,.276,1.482,.11,.135,0x6f9365,12);
  }
  saladPanels(k,frame(u+.208,27.934,N));
  reception(k,d,4.458,.755,leaf,1.001,k.limestone,.277);
  const green=[0x367555,0x347553,0x287354,0x286c4f,0x36674d,0x2d6e4a];
  for(let j=0;j<5;j++)for(let i=-7;i<=7;i++){
    const x=i*.284+.053*(j%2-.5);
    d.box(x,.433,.166+j*.132,.279,.067,.128,green[(i*2+36+j*5)%6]);
  }
  // Angled glass pass and six removable ingredient pans. The sample
  // bowl remains in its own click/space interaction at x = -0.51.
  const left=-1.491;
  d.box(left,.082,1.012,1.219,.57,.117,brushed);
  for(let i=0;i<3;i++){
    const x=left+(i-1)*.376;
    for(const m of sides){
      const z=.058+m*.12;
      d.box(x,z,1.111,.361,.227,.035,iron);
      d.box(x,z,1.143,.339,.218,.032,ivory);
      const paints=[0x698b45,0xd29854,0xa9b851,0x54834e,0xdb8563,0xe6c659];
      for(let j=0;j<12;j++){
        const a=x+(j%4-1.5)*.073,v=z+(Math.floor(j/4)-1)*.065;
        d.disk(a,v,1.153,.042,.034+.042*(j%3===0),paints[i+(m>0?3:0)],6);
      }
    }
  }
  d.box(left,.371,1.071,1.228,.017,.521,k.glass);
  d.box(left,.111,1.582,1.243,.529,.019,k.glass);
  for(const n of sides){
    d.box(left+n*.603,.117,1.121,.024,.51,.481,k.glass);
    d.box(left+n*.615,.368,1.04,.039,.043,.572,brushed);
    d.box(left+n*.622,.111,1.537,.031,.528,.076,brushed);
  }
  d.box(left,.376,1.524,1.26,.041,.071,brushed);
  d.box(left,.308,1.516,1.137,.053,.042,cool);
  k.client(u+.286,28.552,N-.1,0x557655,'shirt');
}
const nickelBack={color:0x858a80,gloss:.55};

function freshRoom(k,u){
  const {K,N,S,E,W,frame}=k;
  const q=frontage(k,u,23.724,'-v',7.368,'크리스피프레시',leaf,2.298,{base:.396,letterW:5.529});
  for(const m of sides)q.box(m*2.428,.132,.419,2.461,.071,.042,0x7c9e78);
  k.detail('크리스피프레시 · 오픈 키친과 채소 진열대',u-3.66,23.785,u+3.658,29.299,()=>{
    const f=frame(u,26.534,N);
    ceiling(k,f,7.078,5.314,brushed);
    f.box(0,0,.011,7.212,5.425,.012,k.limestone);
    for(const m of sides){
      const h=frame(u+m*3.512,26.539,m===-1?W:E);
      sideWall(k,h,5.328,0xc1caa6);
      const base=cabinet(k,h,0,4.825,1.49,1.361,oak);
      for(let j=-7;j<=7;j++){
        const x=j*.294;
        h.disk(x,.233,base,.121,.197,j%2?0x977858:cream,12);
        leafSpray(K,h,k.rod,x,.23,base+.176,.513+.133*Math.abs(Math.sin(x)));
      }
      for(let j=-4;j<=4;j++){
        const x=j*.525;
        h.box(x,.121,2.937,.149,.188,.375,0x587646);
        h.box(x-.128,.179,3.027,.197,.194,.273,0x68824f);
      }
      const planter=frame(u+m*2.416,24.001,N);
      planter.box(0,0,.146,2.298,.311,.477,k.reeds,true);
      planter.box(0,0,.552,2.318,.354,.081,brassLine);
      planter.box(0,0,.612,2.206,.317,.021,0x4c392c);
      for(let j=-4;j<=4;j++)leafSpray(K,planter,k.rod,j*.249,0,.629,.484);
      const table=frame(u+m*2.163,25.619,S);
      diningTable(k,table,{colour:0x7d965d,food:0,occupied:m<0?-1:1,four:true});
      const lx=m*2.197;
      for(const n of sides)f.disk(lx+n*.238,.887,2.487,.013,.842,iron,8);
      f.disk(lx,.887,2.424,.507,.072,brushed,24);
      f.disk(lx,.887,2.403,.493,.032,cool,24);
      f.disk(lx,.887,2.387,.425,.026,linen,24);
    }
    for(const x of [-.711,.724]){
      f.box(x,.022,3.207,.081,4.656,.122,iron);
      for(const offset of [-1.49,0,1.331]){
        f.disk(x,offset,3.018,.066,.211,brushed,10);
        f.disk(x,offset,3.001,.062,.03,cool,10);
      }
    }
    const self=frame(u+2.954,27.991,E);
    self.box(0,0,.016,1.85,.444,.785,oak,true);
    self.box(0,0,.792,1.903,.516,.088,k.limestone);
    for(const x of [-.618,-.317,0])for(let i=0;i<6;i++)self.disk(x,0,.884+i*.046,.114,.051,cupPaint,12);
    self.box(.547,0,.873,.513,.356,.736,brushed);
    self.box(.547,.211,1.001,.403,.11,.437,iron);
    self.box(.547,.278,1.354,.096,.167,.065,brushed);
    self.box(.547,.273,1.249,.077,.068,.135,brushed);
    saladCounter(k,u);
  });
}
const brassLine={color:0xae936a,gloss:.427},cupPaint=0xe6e0d6;


function seaweedRoom(k,u){
  const {K,N,S,E,W,frame,detail}=k;
  const q=frontage(k,u,23.72,'-v',7.357,'청담미역',sea,2.308,{base:.342,letterW:5.211});
  for(const n of sides){
    joinery(k,q,n*3.071,1.055,.373,2.449,dark,.097);
    q.box(n*1.77,.136,.886,1.118,.076,.066,bronze);
  }
  detail('청담미역 · 옹기장과 미역국 식탁',u-3.66,23.736,u+3.66,29.296,()=>{
    const f=frame(u,26.541,N),back=frame(u,29.144,N);
    ceiling(k,f,7.103,5.289,sea,true);
    f.box(0,0,.012,7.191,5.362,.013,{tex:'tile',color:0xc8b39b,scale:[.952,.952]});
    back.box(0,0,.019,7.071,.146,3.39,sea);
    back.box(0,.03,.183,4.269,.159,3.091,k.reeds);
    back.box(0,.13,1.773,3.357,.14,1.013,bronze);
    back.box(0,.242,1.842,3.188,.096,.884,0x224145);
    back.sign('가자미 미역국',0,.297,2.301,2.305,.28);
    for(const m of sides){
      for(let j=0;j<3;j++){
        const base=m*(1.202+j*.101);
        for(let i=0;i<7;i++){
          const p=t=>back.xyz(base+.045*Math.sin(.86*t+2.44*j),.309,2.037+t*.083);
          k.rod(p(i),p(i+1),.03,0x89b599);
        }
      }
      back.box(m*1.964,.128,.117,.128,.298,3.223,walnut);
      back.box(m*1.956,.266,.513,.063,.093,2.391,lit);
      const c=m*2.663,h=cabinet(k,back,c,1.46,.419,2.701,dark);
      for(let j=0;j<4;j++){
        const y=h+.603*j;
        if(j)back.box(c,.217,y-.057,1.297,.357,.056,walnut);
        for(let i=-1;i<=1;i++){
          const x=c+.387*i,material=[cream,celadon,0x482e20][(i+j+2)%3];
          if(j===1){
            for(let b=0;b<4;b++)
              vessel(K,back,x,.235,y+b*.046,.157,.087,bowl,cream,10);
          }else{
            const height=j===2?.413:.321;
            vessel(K,back,x,.24,y,.172,height,bottle,material,12);
            back.disk(x,.24,y+height,.088,.028,bronze,10);
          }
        }
      }
      const a=frame(u+3.509*m,26.53,m<0?W:E);
      sideWall(k,a,5.33,0xabbcb1,1);
      for(const j of [-1,0,1]){
        const x=j*1.482;
        a.box(x,.124,1.316,1.267,.129,1.524,bronze);
        a.box(x,.179,1.384,1.131,.113,1.387,k.limestone);
        const angle=a.at(0).rotY;
        for(let t=-2;t<=2;t++){
          const blade=(i,d)=>{
            const r=i/16,offset=t*.183*r+.033*Math.sin(2*j+7.7*r)+.058*Math.sin(4.1*t+8.8*r);
            const y=1.503+r*(1.036-.078*Math.abs(t)+.114*Math.sin(j+3*t));
            const w=.012+.066*Math.sin(r*Math.PI)**.7;
            return a.xyz(x+offset+w*d,.261+.008*t,y);
          };
          for(let i=0;i<16;i++){
            K.quad(t%2?0x416455:0x63806c,[blade(i,-1),blade(i,1),blade(i+1,1),blade(i+1,-1)],
              [Math.sin(angle),0,Math.cos(angle)]);
            k.rod(blade(i,0),blade(i+1,0),.014,t%2?0x9eb393:0x88986f);
          }
        }
        a.box(x+.369,.281,1.539,.084,.045,.083,0xa45645);
      }
      const meal=frame(u+m*2.291,25.548,S);
      diningTable(k,meal,{food:2,colour:0x436663,occupied:m===1?-1:0,four:true});
      fixtureLight(k,meal,0,0,2.183,.233,lit,1,3.362);
      fixtureLight(k,meal,.588,0,2.399,.133,cerulean,2,3.362);
      for(let i=0;i<2;i++){
        const x=m*2.607+(i-.5)*.436;
        vessel(K,f,x,-.997,.036,.176,.466,bottle,i?0x835b3d:0x443328);
        leafSpray(K,f,k.rod,x,-.997,.482,.537);
      }
    }
    const d=frame(u,27.72,N);
    reception(k,d,3.517,.746,sea,1.001,cream,.575);
    d.box(0,.436,.226,3.338,.083,.551,k.reeds);
    d.box(0,.483,.267,3.232,.063,.472,cerulean);
    d.box(0,.49,.792,3.354,.042,.053,rim);
    for(let x=-1.417;x<=1.419;x+=.144)d.box(x,.538,.258,.042,.042,.475,walnut);
    for(const x of [-1.412,-1.096])for(let j=0;j<3;j++)
      vessel(K,d,x,-.061,1.003+j*.056,.127,.093,bowl,x< -1.28?celadon:cream,12);
    for(const x of [-1.01,0,1.01])fixtureLight(k,d,x,0,2.432,.146,cream,2,3.37);
    k.client(u+.271,28.574,N-.169,0x557471,'knit');
  });
}

function malaChiller(k,u){
  // A person collects a basket and chooses individually wrapped items
  // from the cold case. Label colours distinguish the packs.
  const f=k.frame(u+2.874,26.704,k.E),w=3.986;
  f.box(0,0,.013,w,.661,.468,iron,true);
  f.box(0,-.283,.461,w,.097,1.662,brushed,true);
  f.box(0,.341,.069,w-.035,.114,.303,fire);
  f.box(0,.399,.221,w-.042,.027,.054,gold);
  f.box(0,.054,2.084,w,.646,.586,fire);
  f.box(0,.353,2.14,w-.192,.057,.451,0x5d1415);
  f.sign('재료 선택     ›     계산     ›     마라탕',0,.397,2.369,w-.326,.203);
  f.box(0,.326,2.046,w-.14,.104,.047,cool);
  for(const n of [-1,0,1]){
    f.box(n*(w/2-.027),0,.373,.068,.668,1.715,brushed,true);
    f.box(n*(w/2-.092),.275,.401,.044,.052,1.621,cool);
  }
  for(const n of sides){
    f.box(n*w/4,.347,.461,w*.483,.018,1.594,k.glass);
    f.box(n*.109,.374,.954,.041,.094,.71,brushed);
  }
  const colors=[0x678c39,0x8caf51,0xd46342,0xf0dfa8,0xd19e66,0xc78b84,0xefddc0,0xc9c583,0xebe2ac];
  for(let i=0;i<5;i++){
    const h=.447+i*.318;
    f.box(0,.021,h,w-.065,.544,.051,brushed);
    f.box(0,.299,h,w-.028,.052,.051,iron);
    if(i===4)break;
    for(let j=0;j<14;j++){
      const x=(j-6.5)*.267;
      const type=(2*i+Math.floor(j/3))%colors.length;
      const tint=colors[type];
      f.box(x,.036,h+.053,.227,.266,.173,ivory);
      for(let b=-2;b<=2;b++){
        f.box(x+b*.04,.141,h+.079,.044,.136,.151+.033*Math.cos(i+j+b),tint);
      }
      f.box(x,.164,h+.066,.226,.124,.19,k.glass);
      f.box(x,.234,h+.124,.133,.019,.082,type<4?ivory:type===8?0xdb9539:0x943d2e);
      f.box(x,.248,h+.144,.089,.012,.016,iron);
    }
  }
  const basket=k.frame(u+2.753,24.306,k.N);
  basket.box(0,0,.037,.886,.478,.592,dark,true);
  for(let i=0;i<6;i++){
    const y=.637+i*.061,paint=i%2?0x8c2c23:0x892721;
    basket.box(0,0,y,.573,.361,.087,paint);
    for(const n of sides)basket.box(0,.181*n,y+.065,.615,.042,.045,gold);
  }
  for(const n of sides)basket.box(.273*n,0,1.015,.045,.359,.061,iron);
}

function malaRoom(k,u){
  const {K,N,S,W,frame}=k;
  const face=frontage(k,u,23.722,'-v',7.356,'마르르',fire,2.288,{base:.374,letterW:5.036});
  for(const m of sides)face.box(m*2.406,.122,1.932,2.413,.038,.029,gold);
  k.detail('마르르 · 마라탕 조리대와 마주 보는 좌석',u-3.656,23.742,u+3.658,29.272,()=>{
    const room=frame(u,26.534,N);
    ceiling(k,room,7.114,5.308,fire);
    room.box(0,0,.01,7.215,5.438,.012,{tex:'tile',color:0xdbc9b3,scale:[.47,.47]});
    const h=frame(u-3.527,26.552,W);
    sideWall(k,h,5.305,0xbe8764,2);
    for(let i=-2;i<=2;i++){
      const x=.964*i;
      h.box(x,.103,1.292,.844,.187,1.589,fire);
      h.box(x,.197,1.355,.711,.089,1.461,ivory);
      h.box(x,.251,1.422,.611,.065,1.327,0x72332c);
      // Slim, continuous bamboo canes. Each leaf tapers from a real
      // node. The dark ground is recessed behind the coloured relief.
      const angle=h.at(0).rotY;
      for(const m of sides){
        const point=t=>x+m*(.053+.019*t)+.032*Math.sin(i+t*.774);
        for(let j=0;j<5;j++){
          const z=.313+.018*m;
          const y=1.48+j*.229;
          k.rod(h.xyz(point(j),z,y),h.xyz(point(j+1),z,y+.23),.027,m>0?0x6c9253:0xb8975c);
          h.box(point(j),z,y-.008,.041,.043,.018,0xe6c795);
          if((j+i)%2===0)continue;
          for(const d of sides){
            const from=point(j),to=x+d*.283,high=y+.103+.074*m;
            const mid=(from+to)*.5;
            K.quad(d>0?0xc9ab61:0x849253,[
              h.xyz(from,z+.02,y),h.xyz(mid,z+.023,(y+high)/2-.021),
              h.xyz(to,z+.024,high),h.xyz(mid,z+.027,(y+high)/2+.04)
            ],[Math.sin(angle),0,Math.cos(angle)]);
          }
        }
      }
    }
    const back=frame(u-.346,29.132,N);
    back.box(0,.011,.013,5.891,.174,3.334,k.reeds);
    back.box(-.24,.096,.439,4.42,.153,2.651,fire);
    back.box(-.196,.177,.194,4.331,.219,.726,dark);
    back.box(-.191,.177,.914,4.39,.313,.064,brushed);
    back.box(-.041,.183,1.758,3.779,.114,1.044,brassLine);
    back.box(-.04,.24,1.819,3.689,.083,.901,0x6a1113);
    plateStudy(k,back,3,-1.261,.286,2.272,.677);
    back.sign('마라탕   ·   마라샹궈',.387,.307,2.316,2.287,.238);
    back.box(.412,.301,2.051,2.202,.045,.021,gold);
    back.box(-.099,.206,2.808,4.175,.263,.052,lit);
    for(const m of sides){
      const slot=m*2.289;
      const base=cabinet(k,back,slot,.743,1.078,2.024,dark);
      for(let i=0;i<5;i++){
        const y=base+i*.363;
        if(i)back.box(slot,.227,y-.046,.655,.23,.052,walnut);
        for(const dx of [-.147,.147]){
          vessel(K,back,slot+dx,.243,y,.121,.229,bottle,i%2?0x432724:0xa96042,10);
          back.disk(slot+dx,.243,y+.222,.056,.033,copper,10);
        }
      }
    }
    for(const [v,who] of [[25.047,-1],[27.711,1]]){
      const table=frame(u-2.434,v,S);
      diningTable(k,table,{colour:0x95503e,food:3,occupied:who});
      fixtureLight(k,table,0,0,2.092,.216,0xff7050,2);
    }
    const d=frame(u,27.72,N);
    reception(k,d,3.173,.728,fire,1.001,k.limestone,.387);
    d.box(0,.402,.183,2.973,.068,.61,dark);
    for(let j=-10;j<=10;j++)d.box(j*.135,.477,.181,.053,.075,.596,bronzed);
    for(const x of [-1.242,-.966])for(let j=0;j<4;j++)
      vessel(K,d,x,-.092,1.003+j*.049,.128,.083,bowl,cerulean,10);
    for(const x of [-1.622,-.851,0,.851,1.622]){
      const a=frame(u+x,24.382,S);
      fixtureLight(k,a,0,0,2.114+.142*(x===0),.194,{tex:'emit',color:0xff6439},2);
    }
    k.client(u+.274,28.431,N-.112,0x814237,'shirt');
  });
  k.detail('마르르 · 소포장 식재료 냉장장',u+2.198,23.898,u+3.628,28.929,()=>malaChiller(k,u));
}

export function rearDining(k){
  noodleBar(k);
  hanuri(k);
  freshRoom(k,27.7);
  seaweedRoom(k,35.1);
  malaRoom(k,42.5);
}

