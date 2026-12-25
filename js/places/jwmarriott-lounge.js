// The two reception bays follow the lit recesses and pale stone facing
// visible in check-in photographs. Keep the lift, piano, bar, drapery,
// tea service, corner sofa and 8F–9F stair geometry at their old stations.
import {service} from './jwmarriott-service.js';
import {hall} from './jwmarriott-foyer.js';

const pi=Math.PI,slate='jwDarkMarble',stone='jwHoney',walnut='jwWalnut';
const ecru=0xeadaca,oak=0x77533d,ink=0x333238,cream=0xeddfc8,black=0x272529;
const brass={tex:'metal',color:0xb1875d},gold={tex:'metal',color:0xe5c994};
const soft={tex:'emit',color:0xffdeab},light={tex:'emit',color:0xffeed6};
const guestClothes=['shirt','cardigan','knit','suit','stripe','suit','shirt','coat'];
const guestTints=[0x6f6663,0x93736b,0x846f61,0x2e313b,0x9d9284,0x444954,0xa58976,0x814c44];
const blossoms=[0xe9dabb,0x9c5558,0xe8d2bf,0x8a5360,0xe4cea2];

export function bays(K,A){
  const f=hall(K,A);
  const {box,profile,round,rod,visitor,patch,vertex}=f;
  function guest(x,z,r,n){
    visitor(x,z,r,guestClothes[n%8],1.627+.022*((n*3)%7),guestTints[n%8]);
  }
  function flower(x,z,b,s=1,n=0){
    profile(x,z,b,[[0,.281*s,.281*s],[.063*s,.334*s,.334*s],[.301*s,.224*s,.224*s],[.327*s,.244*s,.244*s,0,0,gold]],
      n%2?0x503d3c:0xe2ceae,{rounded:false,n:10});
    for(let j=0;j<17;j++){
      const a=j*2.399+n,r=Math.sqrt((j+.5)/17)*s*.321;
      const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
      const h=b+s*(.769+.262*Math.cos(a*1.78)-.214*r);
      rod([x,b+.261*s,z],[u,h,v],.008*s,0x4b6038,4);
      const [px,pz]=A.P(u,v);
      K.dome({x:px,z:pz,y:A.y+h,rx:.087*s,rz:.091*s,ry:.065*s,seg:6,rings:3,
        mat:blossoms[(n+j)%5],hemi:false});
      for(let i=0;i<3;i++){
        const t=a+i*2*pi/3,w=.086*s,dx=Math.sin(t),dz=Math.cos(t);
        patch(0xf0e4d8,[vertex(u,h,v),vertex(u+w*dz*.641,h+w*.439,v-w*dx*.598),
          vertex(u+dx*w,h+w*.86,v+dz*w),vertex(u-w*dz*.611,h+w*.464,v+w*dx*.599)],dx,.71,dz);
      }
      const tip=vertex(u+.121*s*Math.sin(a),b+.538*s,v+.108*s*Math.cos(a));
      for(const k of [-1,1]){
        const p=vertex(x,b+.341*s,z),e=vertex(u,b+.543*s,v);
        const q=vertex(u+.089*s*k*Math.cos(a),b+.503*s,v-.089*s*k*Math.sin(a));
        patch(j%2?0x65713f:0x53673a,[p,q,tip,e],k*.441*Math.cos(a),1,-k*.451*Math.sin(a));
      }
    }
  }
  const paperback=(x,z,h,r,c)=>{
    box(x,z,h,.321,.233,.027,c,r);
    box(x,z,h+.021,.312,.221,.019,0xe7daca,r);
    box(x,z,h+.038,.321,.233,.009,c,r);
  };
  function lights(x0,x1,z0,z1,h,n,m,colour){
    box((x0+x1)/2,(z0+z1)/2,h,x1-x0,z1-z0,.092,colour);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=x0+(i+.5)*(x1-x0)/n,z=z0+(j+.5)*(z1-z0)/m;
      round(x,z,h-.028,.079,.034,black,9);
      round(x,z,h-.037,.049,.018,light,9);
    }
  }
  // Built-in casework, grouped books and a few celadon pieces. One
  // collision volume covers the full cupboard including its lower doors.
  function bookcase(x,z,w,r,index){
    const at=f.place(x,z,r);
    const part=(a,v,b,d,t,h,c)=>box(...at(a,v),b,d,t,h,c,r);
    f.solidBox(x,z,.056,w,.333,2.448,walnut,r);
    part(0,.191,.634,w-.104,.091,1.801,0x604630);
    part(0,.291,.102,w-.197,.165,.519,0x937054);
    const n=Math.floor(w/.912);
    for(let i=0;i<n;i++){
      const a=(i+.5)*w/n-w/2;
      part(a,.381,.596,.113,.021,.019,gold);
      if(i)part(a-w/(2*n),.272,.198,.033,.289,2.293,0x4b382a);
      for(let j=0;j<4;j++){
        const h=.656+.434*j;
        if((i+j+index)%3){
          const tint=[0xd8c4aa,0x6b4449,0x9a8465,0x535654,0xb9b49c,0x906951];
          const num=7+(j+i)%4;
          for(let k=0;k<num;k++){
            const u=a-w/(2*n)+.081+k*.067,l=.196+((k*7+j)%9)*.017;
            part(u,.327,h,.061,.197,l,tint[(k+j+index)%6]);
            part(u,.429,h+l*.73,.051,.011,.023,gold);
          }
        }else{
          for(const k of [-1,1]){
            const m=a+k*.153;
            profile(...at(m,.294),h,[[0,.104,.106],[.116,.147,.138],[.211,.064,.062],[.245,.052,.052]],
              k===1?0x90a099:0xd4be96,{r,n:8,rounded:false});
          }
        }
        part(a,.352,h+.383,w/n-.055,.033,.016,soft);
      }
    }
    for(let i=0;i<=4;i++){
      part(0,.287,.615+i*.434,w,.336,.044,0x876445);
      part(0,.463,.621+i*.434,w-.058,.019,.012,brass);
    }
  }
  return {...f,guest,flower,paperback,lights,bookcase};
}

function silkPanel(K,f,x,z,w,h){
  const {rod,patch,vertex,box}=f;
  // Original woven linework. Faint layered leaf shapes push through a
  // fine warp, as in the photographic backdrop. UVs span the whole panel.
  K.texture('jwReceptionSilk',512,512,(g,w,h)=>{
    const random=K.rand(4772),wash=g.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'#eadfcb');wash.addColorStop(.6,'#bdafa1');wash.addColorStop(1,'#ad9985');
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    const leaf=(x0,y0,a,r)=>{
      g.save();g.translate(x0,y0);g.rotate(a);
      g.beginPath();g.moveTo(0,r);g.bezierCurveTo(-r*.827,r*.56,-r*.861,0,0,-r);
      g.bezierCurveTo(r*.835,-r*.365,r*.931,r*.742,0,r);
      g.fillStyle='rgba(255,246,234,.49)';g.fill();g.clip();
      g.strokeStyle='rgba(170,147,104,.29)';g.lineWidth=.871;
      for(let i=-8;i<=8;i++){
        g.beginPath();g.moveTo(-r,i*r/8-r*.635);g.lineTo(0,i*r/8);g.lineTo(r,i*r/8-r*.624);g.stroke();
      }
      g.restore();
    };
    for(let i=0;i<5;i++)leaf(77+91*i,178+44*Math.cos(i*1.659),-.47+i*.232,78+random()*29);
    for(let i=0;i<251;i++){
      g.fillStyle=i%4?'rgba(94,70,54,.124)':'rgba(255,237,200,.39)';
      g.fillRect(i*2.048,0,.791,h);
    }
    for(let i=0;i<4800;i++){
      g.fillStyle=random()<.39?'rgba(71,51,44,.13)':'rgba(255,236,213,.17)';
      g.fillRect(random()*w,random()*h,.8,1.372+random()*2.218);
    }
    for(let k=0;k<23;k++){
      g.strokeStyle='rgba(255,231,189,'+(.57-k*.023)+')';g.lineWidth=1.05;
      g.strokeRect(k,k,w-2*k,h-2*k);
    }
  },[4,4],{lazy:true});
  const point=(dx,dy)=>vertex(x+w*dx,.129+h*dy,z);
  patch('jwReceptionSilk',[point(.5,0),point(-.5,0),point(-.5,1),point(.5,1)],0,0,-1);
  // Continuous rolled jambs and a rounded top cove. The rods wrap the
  // reveal a little forward of the woven surface and terminate at the base.
  const radius=.276,cap=.129+h;
  for(const side of [-1,1]){
    const u=x+side*(w*.5-radius);
    const pt=(t,b)=>[u+side*radius*Math.cos(t),cap-radius+radius*Math.sin(t),z-b];
    for(const [b,d,tint]of [[.039,.172,0x644733],[.139,.076,brass],[.211,.047,soft]]){
      for(let i=0;i<8;i++)rod(pt(i*pi/16,b),pt((i+1)*pi/16,b),d,tint,6);
      rod([u+side*radius,.102,z-b],pt(0,b),d,tint,6);
    }
  }
  for(const [d,tint]of [[.154,0x644733],[.073,brass],[.043,soft]])
    box(x,z-.251+d,cap-d,w-.515,.092,2*d,tint);
}

function reception(K,A,f){
  const {box,solidBox,round,guest,visitor,person,flower,caseAt,sofa,sign,shade,lights,profile,rod,paperback}=f;
  const x=10.946;
  // Behind the front desk the stair continues to 9F on the west side.
  // Keep both the 8F access to the lower tread and the upper well clear.
  lights(5.722,15.818,40.068,53.377,4.557,5,5,0x432e24);
  for(const n of [40.256,45.327,50.899]){
    box(10.74,n,4.271,10.008,.628,.306,0x322622);
    box(10.738,n-.316,4.278,9.896,.029,.012,0xcc975d);
    for(let i=0;i<7;i++){
      round(6.442+i*1.441,n,4.234,.064,.059,black,8);
      round(6.442+i*1.441,n,4.223,.036,.024,light,8);
    }
  }
  for(let j=0;j<11;j++)box(6.155+.92*j,44.682,.012,.908,8.912,.009,j%3===0?0x9c8873:0xb29e8a);
  box(x,51.141,.016,9.623,.184,4.632,walnut);
  for(const [i,u]of [6.242,10.984,15.627].entries()){
    box(u,50.656,.021,i===1?.715:.526,1.003,4.492,0x583827);
    box(u,50.121,.024,.473,.106,4.403,walnut);
    for(let j=0;j<10;j++){
      const width=.109*Math.sqrt(Math.max(0,1-((j-4.5)/5)**2));
      box(u,50.059,1.917+j*.116,width,.049,.118,soft);
    }
    box(u,50.594,.017,.593,1.161,.153,brass);
  }
  for(const [i,u]of [8.605,13.325].entries()){
    silkPanel(K,f,u,51.013,3.81,3.979);
    shade(u,48.215,2.539,1.129,0,.027);
    solidBox(u,48.214,.068,3.958,.821,.904,0xc7a982);
    box(u,48.219,.933,4.097,.965,.164,stone);
    box(u,47.718,.951,4.111,.068,.121,0xcfb29c);
    box(u,47.718,.916,3.944,.029,.036,soft);
    box(u,47.716,.134,3.944,.029,.022,soft);
    box(u,47.739,.157,4.001,.076,.053,brass);
    for(const k of [-1,0,1]){
      const a=u+k*1.331;
      box(a,47.768,.202,1.301,.082,.702,'jwTravertine');
      box(a,47.717,.216,1.272,.047,.032,0xbc9d80);
      for(let j=0;j<13;j++)box(a,47.722,.259+j*.047,1.259,.021,.011,j%2?0xe1d4bd:0xc5b092);
      box(a,47.769,1.103,.198,.167,.043,ink);
      box(a,47.762,1.147,.161,.123,.012,0x47484a);
      if(k!==0){
        box(a,48.587,1.103,.483,.248,.035,black);
        box(a,48.647,1.138,.428,.039,.198,ink);
        box(a,48.671,1.162,.396,.016,.154,0x72807f);
      }
    }
    flower(u+(i?1.703:-1.703),48.239,1.106,.924,i);
    paperback(u+.173,48.209,1.102,-.241,i?0x8b604c:0x4b4e50);
    person(u-.263,49.199,pi+(i?.164:-.063),i?0x5c4c43:0x353231,'suit',1.694+.063*i);
    const a=u-.361;
    sign('체크인  ·  체크아웃',a,47.686,.649,1.417,.219,'N','#534032','#ebdfcd');
    person(a,47.049,.067,guestTints[4+i],'shirt',i?1.747:1.672);
    if(i)person(a+.631,46.877,-.317,0xbca084,'cardigan',1.615);
    caseAt(a+(i?-.466:.466),46.991,i?.487:-.308,i?0x65473b:0x484847);
    caseAt(a-1.019,46.715,.149,i?0x977666:0x663b41,.519);
  }
  for(const [a,b,z]of [[6.222,8.602,43.131],[11.683,15.301,43.131],[7.991,11.046,45.574]]){
    for(const u of [a,b]){
      round(u,z,.032,.169,.032,brass,14);
      round(u,z,.056,.021,.828,brass,8);
      round(u,z,.829,.048,.106,ink,8);
    }
    box((a+b)*.5,z,.843,b-a,.028,.079,0x393543);
  }
  // A ribbed column, pink waiting sofa and small timber console with a
  // stone slab return; the public photo shows a single lit table sphere.
  box(5.533,49.577,.021,.502,1.793,4.448,0x9f9290);
  for(let i=0;i<9;i++)round(5.319+i*.051,48.665,.041,.047,4.351,0xc1af9f,8);
  for(let j=0;j<6;j++){
    box(3.248+j*.346,48.649,.038,.333,.143,4.429,j%2?0x8d6b55:0xa18168);
  }
  box(4.127,48.564,.271,1.897,.079,3.981,walnut);
  box(4.131,48.527,.491,1.706,.067,3.635,0x8f6851);
  sign(['EXECUTIVE','LOUNGE','9F   →'],4.143,48.476,1.994,1.184,1.159,'N',null,'#f3dcc0');
  box(4.131,48.456,3.578,1.846,.047,.038,soft);
  const left=-.746;
  // Follow the stair wedge rather than running a box through its landing.
  for(const side of [-1,1]){
    const x=4.1+side*.914;
    const h=z=>5.5*(56.2-z)/7.4;
    for(let i=0;i<22;i++){
      const z0=48.809+i*.331,z1=z0+.329;
      const p=(z,t)=>f.vertex(x,t,z);
      f.patch(i%2?0x815c42:0x75513a,[p(z0,.019),p(z1,.019),p(z1,h(z1)-.04),p(z0,h(z0)-.04)],side,0,0);
      if(i<20)rod([x+side*.021,h(z0)-.231,z0],[x+side*.021,h(z1)-.231,z1],.019,gold,5);
      if(i>5&&i<19&&i%3===0)box(x+side*.015,(z0+z1)*.5,.243,.037,.186,.054,soft);
    }
    box(x,52.394,.036,.05,7.169,.074,oak);
  }
  sofa(left+1.121,50.762,pi,2.89,0xc39b96);
  guest(left+1.01,50.648,pi-.046,3);
  caseAt(left+.132,50.088,.469,0x493838);
  solidBox(left+1.157,49.183,.113,2.119,.622,.594,0x936448);
  for(let i=0;i<27;i++)round(left+.162+i*.077,48.871,.136,.021,.573,0x6f4b38,5);
  box(left+1.157,49.183,.714,2.19,.709,.071,stone);
  const [px,pz]=A.P(left+1.945,49.107);
  K.dome({x:px,z:pz,y:A.y+.951,rx:.157,ry:.161,mat:light,seg:10,rings:5,hemi:false});
  flower(left+.356,49.14,.788,.64,1);
  paperback(left+1.114,49.251,.791,.123,0x745340);
}

export function checkIn(K,A){
  const f=bays(K,A);
  const {box,round,person,guest,shade,barrel,sofa,bookcase,lights,flower,paperback,landscape,lamp,sign,caseAt}=f;
  reception(K,A,f);
  // Fans and tub chairs use authored meshes. Place guests on the chair
  // centres only; the actual piano bench and map's listening spot stay free.
  for(const [i,[x,z,r]]of [[-6.36,33.571,1.429],[-6.311,35.873,1.672],[-3.229,31.392,.119],
    [-6.556,18.078,1.446],[3.591,20.477,-1.427],[-.656,25.701,1.474],
    [-.796,28.598,1.606],[1.387,28.61,-1.496],[.494,14.812,1.553]].entries()){
    guest(x,z,r,i+1);
    shade(x,z,.581,.683,r);
  }
  shade(-4.756,40.976,1.363,1.949);
  shade(-4.809,42.824,.749,.444);
  shade(-6.324,34.907,.796,4.281);
  shade(-3.557,31.419,3.601,.692);
  shade(-4.113,36.616,1.637,.751);
  for(const z of [16.767,19.421,22.074]){
    round(-6.464,z,.558,.095,.015,cream,8);
    round(-6.464,z,.572,.063,.085,0xe5d6be,9);
    round(-6.464,z,.658,.057,.012,0x624330,9);
  }
  // Slender casework and intimate seating in the unphotographed eastern
  // part of the floor. Leave the lift approach and window aisle continuous.
  lights(5.182,15.832,6.243,24.083,4.262,4,5,0x573e32);
  lights(-7.83,2.79,48.127,57.788,4.514,3,3,0x594333);
  box(10.342,15.492,.019,8.783,15.022,.009,'jwLoungeRug');
  for(const [i,z]of [9.411,15.119,20.41].entries()){
    bookcase(5.328,z,4.073,pi/2,i);
    sofa(14.418,z,-pi/2,3.508,i%2?0x896353:0xb6866b);
    guest(14.412,z+.559,-1.728,i+6);
    round(12.963,z,.083,.185,.348,brass,11);
    round(12.963,z,.416,.521,.061,slate,15);
    flower(12.957,z+.116,.478,.41,i);
    paperback(12.908,z-.174,.482,.021,0x955959);
    for(const k of [-1,1])barrel(11.502,z+k*.574,pi/2+.207*k,0x916858);
    if(i!==1)guest(11.501,z-.568,1.339,i+3);
  }
  for(const x of [6.191,10.201,14.416])for(const z of [7.023,23.424])round(x,z,4.054,.048,.209,brass,8);
  flower(6.851,22.041,.431,1.599,4);
  round(6.851,22.041,.021,.247,.419,slate,13);
  box(-3.971,53.116,.023,6.334,7.927,.009,'jwLoungeRug');
  sofa(-6.938,53.328,pi/2,3.911,0xb5997c);
  guest(-6.898,52.597,1.411,5);
  barrel(-4.028,53.251,-1.401,0xa57963);
  round(-5.487,53.29,.035,.269,.391,walnut,11);
  round(-5.487,53.29,.392,.531,.071,stone,15);
  paperback(-5.589,53.186,.467,-.522,0x686448);
  flower(-5.456,53.468,.476,.548,6);
  lamp(-5.522,53.018,.469);
  person(6.288,41.249,.627,0x78614a,'coat',1.719);
  person(6.728,42.063,-2.446,0x383741,'suit',1.771);
  caseAt(5.887,41.41,.368,0x4e4d50);
  for(const x of [5.293,8.657]){
    box(x,31.786,3.375,.139,15.201,.127,oak);
    box(x,31.786,3.368,.056,15.091,.048,soft);
  }
  for(const z of [25.813,29.164,32.117,35.089,38.271])for(const x of [5.973,7.641]){
    round(x,z,3.407,.089,.048,walnut,9);
    round(x,z,3.391,.05,.033,soft,9);
  }
}

// Preserve the photographed coffee wall, the 12 original table settings
// and all chair models. Every occupied chair is indexed to the source data.
export function executive(K,A,tables){
  const f=bays(K,A);
  const {box,solidBox,round,person,guest,shade,barrel,sofa,bookcase,lights,flower,paperback,
    landscape,lamp,sign,caseAt}=f;
  const {desk}=service(K,A);
  const visited=new Set([1,2,5,7]);
  for(const [i,[x,z]]of tables.entries()){
    shade(x,z,.998,.882);
    const dir=i%3?1:-1;
    if(!visited.has(i)&&i%5!==0)guest(x+dir*1.122,z,-pi*.5*dir+.073,i+4);
    if(i===6||i===9)guest(x,z-1.097,.121,i+2);
    if(i%3===0)flower(x-.109,z-.265,.751,.356,i);
    for(const k of [-1,1])shade(x+k*1.129,z,.578,.542);
  }
  for(const x of [-4.521,.296,10.84])shade(x,22.89,2.226,.621);
  guest(-4.312,22.794,pi+.291,4);
  guest(10.446,22.787,pi-.269,3);
  guest(11.781,22.795,pi+.545,5);
  paperback(13.459,19.657,.751,.402,0x78564c);
  person(12.805,7.782,pi+.132,0x82766d,'suit',1.743);
  person(10.935,7.837,pi-.169,0x3c3635,'knit',1.605);
  for(const [x,z]of [[8.007,8.091],[6.795,19.12],[-7.126,12.289]]){
    round(x,z,.042,.258,.729,walnut,10);
    flower(x,z,.774,1.135,3);
  }
  // Executive arrival includes a separate member service desk and a
  // dark bronze frame. Maintain the open way to the guest stair and lift.
  lights(-7.813,8.769,24.361,39.378,3.418,5,5,0xe6d9c9);
  for(const s of [-1,1]){
    box(5.699+s*1.387,24.403,.016,.362,.222,3.397,walnut);
    box(5.699+s*1.229,24.503,.089,.038,.051,2.511,gold);
    box(5.699+s*1.409,24.551,1.903,.073,.042,.523,soft);
  }
  box(5.699,24.421,2.651,2.614,.157,.669,0x5f4736);
  sign('EXECUTIVE   LOUNGE',5.699,24.524,2.946,2.333,.286,'S',null,'#ffe4b6');
  // Front and back seats are paired around the narrower individual desks.
  bookcase(-7.109,31.698,7.129,pi/2,1);
  box(-3.193,31.856,.02,6.834,13.591,.011,'jwLoungeRug');
  for(const [i,z]of [28.812,34.151].entries()){
    const x=-2.625;
    solidBox(x,z,.677,1.358,3.205,.079,slate);
    for(const k of [-1,1]){
      box(x,z+1.513*k,.032,1.321,.084,.681,black);
      barrel(x-1.057,z+k*.662,pi/2,0x533c30);
      barrel(x+1.057,z+k*.662,-pi/2,0xa68e72);
      lamp(x+.349,z+k*1.321,.761,.588);
      paperback(x+.393,z+k*.641,.761,.043*k,0x53473b);
      box(x-.079,z+k*.631,.766,.371,.452,.021,ink);
      box(x+.073,z+k*.631,.779,.031,.428,.284,black);
      box(x+.052,z+k*.631,.786,.018,.392,.232,0x658080);
    }
    guest(x-1.059,z-.661,pi/2,5);
    if(i===0)guest(x+1.049,z-.661,-pi/2,2);
    else guest(x-1.049,z+.663,pi/2,7);
  }
  landscape(-3.201,24.392,0,.613,4.781,2.317,2);
  landscape(1.504,24.392,0,.612,3.601,2.322,1);
  person(1.031,28.489,-1.314,0x9d8d7b,'coat',1.699);
  caseAt(1.458,28.444,.235,0x553739);
  // Business-centre work bays, a glazed return beside the conference
  // table and a smaller seating group beside the stair.
  for(const [i,z]of [42.093,46.242,50.287].entries()){
    desk(14.296,z,-pi/2,i+3,i!==2);
    lamp(14.475,z-.658,.762,.387);
    box(14.108,z+1.824,.032,3.315,.077,.931,0x887765);
    box(14.108,z+1.824,.959,3.319,.052,1.214,{tex:'glass',color:0xafbfc0});
    box(14.108,z+1.822,2.136,3.299,.101,.052,brass);
  }
  bookcase(9.048,40.031,5.997,0,3);
  box(10.184,55.247,.026,7.938,4.257,.016,'jwLoungeRug');
  solidBox(10.173,55.314,.699,5.538,1.438,.075,walnut);
  for(const k of [-1,1]){
    box(10.174+k*2.246,55.31,.023,.109,1.293,.689,oak);
    for(let j=-2;j<=2;j++){
      const x=10.193+1.037*j;
      barrel(x,55.314+k*1.146,k>0?pi:0,0xb49e8a);
      paperback(x,55.31+k*.46,.781,.168*k,j%2?0x6f4f3a:0x5d5545);
      round(x+.374,55.302+k*.427,.778,.043,.104,cream,9);
    }
    lamp(10.211+k*2.263,55.313,.778,.37);
  }
  flower(10.196,55.319,.781,.584,0);
  guest(9.151,54.171,.064,5);
  guest(10.173,56.417,pi-.142,1);
  person(6.938,54.693,1.286,0x3b3632,'suit',1.731);
  for(const [i,z]of [44.689,53.894].entries()){
    sofa(-6.415,z,pi/2,3.966,0x8e7258);
    guest(-6.367,z-.626,pi/2-.235,i+6);
    round(-4.369,z,.027,.264,.396,walnut,14);
    round(-4.369,z,.397,.618,.055,stone,14,true);
    flower(-4.411,z-.179,.459,.673,i);
    paperback(-4.376,z+.129,.466,.167,0x977363);
    for(const k of [-1,1])barrel(-2.688,z+k*.553,-pi/2+.278*k,0xb3997e);
    if(i)guest(-2.669,z+.559,-1.308,4);
    box(-4.871,z,.021,5.758,5.687,.009,'jwLoungeRug');
  }
}

// The lift guide identifies hotel offices on 10–11F. No tenant names
// or exact division of internal teams can be established from that guide.
export function offices(K,A,isUpper){
  const f=bays(K,A);
  const {box,solidBox,round,person,guest,shade,barrel,sofa,bookcase,lights,flower,paperback,
    landscape,lamp,sign}=f;
  const {desk}=service(K,A);
  function meeting(x,z,index){
    box(x,z,.014,6.479,5.119,.011,'jwLoungeRug');
    solidBox(x,z,.682,4.587,1.454,.081,walnut);
    for(const k of [-1,1]){
      box(x+1.649*k,z,.027,.121,1.213,.672,oak);
      for(let i=-1;i<=1;i++){
        const u=x+i*1.362;
        barrel(u,z+k*1.169,k>0?pi:0,0x746154,{size:.94});
        paperback(u,z+k*.489,.768,.163*k,0xa0836e);
        if((i+index+k)%2===0)guest(u,z+k*1.169,k>0?pi+.063:-.135,i+index+3);
      }
      lamp(x+1.863*k,z,.768,.317);
    }
    flower(x,z,.766,.613,index);
  }
  function pods(x,z,n){
    for(const s of [-1,1])for(let j=-1;j<=1;j++)desk(x+j*2.364,z+s*.569,s>0?0:pi,n+j+s+3,(n+j+s)%3===1);
    solidBox(x,z,.043,6.904,.108,1.117,isUpper?0x5d6b64:0x978875);
    box(x,z,1.146,6.915,.115,.035,brass);
  }
  for(const [i,z]of [15.113,48.754].entries()){
    lights(5.337,15.819,z-8.686,z+8.713,3.507,4,6,0xe2d8ca);
    lights(-7.804,2.967,z-8.799,z+8.953,3.467,4,5,0xe5e0d8);
    for(const s of [-1,1]){
      box(10.571,z+8.639*s,.017,10.103,.173,3.519,0xbca78d);
      box(-2.421,z+8.683*s,.017,10.653,.179,3.454,0xc6b49b);
      box(10.563,z+8.494*s,3.255,10.184,.068,.049,soft);
    }
    for(const t of [-1,1]){
      const x=t>0?10.577:-2.457;
      box(x,z,.011,10.213,16.959,.011,{tex:'jwLoungeRug',color:isUpper?0x9f9894:0xa9a49a});
      if(t>0){
        const v=i===0?8.2:41.7;
        for(const k of [-1,1])box(5.153,v+k*.758,.017,.139,.081,2.398,walnut);
        box(5.16,v,2.325,.145,1.595,.077,walnut);
        if(isUpper?i===0:i===1){
          pods(x,z-2.316,4+i);
          meeting(x,z+4.234,4+i);
        }else{
          pods(x,z-3.236,1+i);
          pods(x,z+3.031,2+i);
        }
      }else if(isUpper?i===1:i===0){
        pods(x,z-3.419,3+i);
        pods(x,z+2.812,7+i);
      }else{
        bookcase(x,z-7.986,6.183,0,i);
        meeting(x,z-2.661,i);
        sofa(x-2.773,z+4.017,pi/2,3.339,0x806554);
        barrel(x+.49,z+4.096,-pi/2,0x9f856c);
        guest(x-2.703,z+4.482,pi/2+.267,2+i);
        round(x-1.306,z+4.109,.019,.18,.423,brass,10);
        round(x-1.306,z+4.109,.426,.503,.045,slate,13);
        flower(x-1.302,z+4.116,.477,.491,2);
      }
    }
    for(const k of [-1,1])for(let j=0;j<13;j++){
      const x=k<0?-7.637:15.629,a=z-7.627+j*1.282;
      box(x,a,2.921,.091,1.273,.371,0xb9aa96);
      box(x,a,3.286,.179,1.281,.049,0x806950);
    }
  }
  lights(-7.789,8.717,24.136,39.648,3.393,5,5,0xd8cebf);
  for(const z of [15.21,48.738]){
    lights(2.867,5.185,z-8.927,z+8.946,3.338,1,6,0xb39377);
    for(const x of [3.051,4.957]){
      box(x,z,3.234,.097,17.696,.121,0x74503c);
      box(x,z,3.221,.047,17.699,.026,soft);
    }
  }
  for(const z of [23.637,40.207]){
    const r=z<32?0:pi;
    for(const x of [-5.592,-1.735,1.858]){
      const zz=z+(z<32?.262:-.262);
      landscape(x,zz,r,.778,2.746,1.561,(Math.floor(x)+6)%3);
    }
  }
  // Shared small lounge and reference cupboard opening to the lift landing.
  bookcase(-7.134,31.793,9.697,pi/2,isUpper?3:2);
  for(const [i,z]of [27.921,35.831].entries()){
    sofa(-4.018,z,pi/2,3.204,isUpper?0x59665b:0x7c574a);
    guest(-3.944,z+.216,pi/2+.161,4+i);
    barrel(-.667,z,-pi/2,0x9e8976);
    round(-2.364,z,.026,.157,.39,brass,10);
    round(-2.364,z,.411,.448,.044,stone,13);
    paperback(-2.369,z,.469,-.09,0x63584e);
  }
  for(const z of [14.103,50.69]){
    landscape(5.031,z,-pi/2,.661,3.472,1.821,isUpper?1:2);
    sign('OFFICE',5.013,z-2.816,1.511,.691,.193,'W');
  }
  person(2.624,29.932,-.421,0x524739,'suit',1.73);
  person(2.205,30.729,2.662,0x837666,'shirt',1.658);
}
