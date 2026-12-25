// The official gallery and guest views show the characteristic broad
// clerestory, radial fans, two-storey columns, terrazzo, mosaic lanes and
// daybeds. Nothing here relies on a JPEG, a skybox or a separate renderer.
import {bays} from './jwmarriott-lounge.js';
import {service} from './jwmarriott-service.js';

const pi=Math.PI,black=0x212329,graphite=0x353435,light=0xefdfc5;
const warm={tex:'emit',color:0xffe3b7},white=0xeeede3,ceramic=0xd6c4af;
const glow={tex:'emit',color:0xf9f7ee},bronze={tex:'metal',color:0x927856};
const steel={tex:'metal',color:0x9ca5a9},chrome={tex:'metal',color:0xd6d7cf};
const walnut='jwWalnut',wood=0x614334,navy=0x1d3668;
const tile='jwPoolStone',alabaster='jwHoney',sky='jwSpaWater';

const metalGrey={tex:'metal',color:0x757879};

export function poolMaterials(K){
  K.texture(tile,384,384,(g,w,h)=>{
    const rand=K.rand(721);
    g.fillStyle='#bfb3a1';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      g.fillStyle=['#cbc2b5','#cfc4b7','#c9c0b0','#d4cbbb'][Math.floor(rand()*4)];
      g.fillRect(96*i+1,96*j+1,95,95);
    }
    for(let i=0;i<21600;i++){
      g.fillStyle=['#9e9082','#e9dfd2','#947d6e','#fbfaf5'][i%4];
      g.globalAlpha=.081+rand()*.36;
      g.fillRect(rand()*w,rand()*h,1.319+.936*rand(),.51+.57*rand());
    }
  },[2.804,2.804],{lazy:true});
  K.texture('jwAqua',384,384,(g,w,h)=>{
    const rand=K.rand(2419);
    const shades=['#6295a1','#3d717f','#6c9ea8','#64898f','#7db1b5','#b7c7c8','#2d5775','#58acb2','#438195'];
    g.fillStyle='#97b8ba';g.fillRect(0,0,w,h);
    for(let i=0;i<32;i++)for(let j=0;j<32;j++){
      g.fillStyle=shades[Math.floor(rand()*shades.length)];
      g.fillRect(i*12+.5,j*12+.5,11.155,11.17);
      g.fillStyle='rgba(233,248,249,.17)';
      g.fillRect(i*12+1.1,j*12+.83,10,1.446);
    }
  },[1.916,1.916],{lazy:true});
  K.texture(sky,512,512,(g,w,h)=>{
    const rand=K.rand(2435);
    g.fillStyle='rgba(68,158,185,.441)';g.fillRect(0,0,w,h);
    for(let j=0;j<244;j++){
      const a=w*rand(),b=h*rand(),len=41+rand()*119;
      g.lineWidth=(j%4===1?2.183:1.034)+rand()*2.621;
      g.strokeStyle=j%6?'rgba(185,238,239,.142)':'rgba(235,242,241,.433)';
      g.beginPath();
      for(let i=0;i<=20;i++){
        const t=i/20,u=a+t*len,z=b+13.741*Math.sin(2.47*t+j)+4.056*Math.cos(8*t+2.627*j);
        if(i===0)g.moveTo(u,z);else g.lineTo(u,z);
      }
      g.stroke();
    }
    for(let i=0;i<678;i++){
      g.fillStyle=i%3?'rgba(229,237,224,.19)':'rgba(94,172,198,.21)';
      g.fillRect(w*rand(),h*rand(),1.217+rand()*10.412,.71+rand()*2.634);
    }
  },[3.546,3.546],{lazy:true,transparent:true,doubleSide:true});
}

function furniture(K,A){
  const f=bays(K,A),{wheel}=service(K,A);
  const {box,solidBox,profile,round,rod,vertex,patch,place,shade}=f;
  function chair(x,z,r,tone=white){
    const at=place(x,z,r),c=0x4f3e33;
    const pt=(u,v,h)=>vertex(at(u,v)[0],h,at(u,v)[1]);
    const mat=0x463832;
    shade(x,z,.99,1.923,r,.024);
    solidBox(x,z,.237,.789,1.992,.112,c,r);
    for(const d of [-1,1]){
      for(const k of [-1,1])box(...at(k*.342,d*.928),.021,.063,.057,.274,mat,r);
      box(...at(d*.39,-.471),.287,.039,.734,.202,mat,r);
      const link=(a,b)=>{const [x,z]=at(d*.359,a);return [x,b,z];};
      rod(link(-.987,.354),link(-.466,.732),.028,mat,5);
      rod(link(-.835,.827),link(-.47,.389),.027,mat,6);
    }
    profile(...at(0,.319),.314,[[0,.778,1.312],[.066,.802,1.403],[.137,.766,1.311]],tone,{r,n:12});
    // Adjustable back pad. Separate cloth roll at the head.
    function back(a,b,c,d,w,m){
      const ax=Math.sin(r),az=Math.cos(r);
      const v=(q,t,p)=>pt(q*w/2,a+(c-a)*t+p*.084,b+(d-b)*t+p*.056);
      for(const k of [0,1])patch(m,[v(-1,0,k),v(1,0,k),v(1,1,k),v(-1,1,k)],
        (k?1:-1)*ax*.9,(k?.606:-.606),(k?1:-1)*az*.9);
      for(const s of [-1,1])patch(m,[v(s,0,0),v(s,0,1),v(s,1,1),v(s,1,0)],az*s,0,-ax*s);
      patch(m,[v(-1,1,0),v(1,1,0),v(1,1,1),v(-1,1,1)],-ax,.789,-az);
    }
    back(-.393,.37,-.926,1.019,.777,tone);
    back(-.668,.869,-.796,1.024,.63,white);
    box(...at(.067,.714),.454,.432,.239,.049,0xefe7d5,r);
    box(...at(.063,.72),.497,.397,.23,.034,white,r);
  }
  function rail(x,z,b,s,rise=.733,height=.52){
    // Tubular return on the pool ladder, with a pair of stainless shoes.
    for(const d of [-1,1]){
      const u=x+d*.297;
      round(u,z+.263*s,b,.073,.045,chrome,10);
      rod([u,b,z+.263*s],[u,b+rise-.323,z+.263*s],.026,steel,8);
      rod([u,b+rise-.323,z-.383*s],[u,b-height,z-.383*s],.026,steel,8);
      for(let j=0;j<10;j++){
        const p=t=>[u,b+rise-.323+.323*Math.sin(t*pi/10),z+s*(.323*Math.cos(t*pi/10)-.06)];
        rod(p(j),p(j+1),.026,steel,7);
      }
    }
    for(let i=0;i<4;i++)box(x,z-.365*s,b+i*height*.256-height,.59,.109,.039,steel);
  }
  function fan(x,z,h,r){
    round(x,z,h,.12,8.604-h,metalGrey,10);
    round(x,z,h-.141,.328,.244,graphite,16);
    for(let i=0;i<10;i++){
      const a=i*pi/5,c=Math.cos(a),s=Math.sin(a);
      const p=(l,d,y)=>vertex(x+l*c+d*s,h+y,z+l*s-d*c);
      patch(0x3e4243,[p(.25,-.138,-.077),p(.25,.141,-.121),p(r,.103,-.077),p(r,-.067,-.021)],s*.17,-1,-c*.17);
      rod([x+.32*c,h-.068,z+.32*s],[x+r*c,h-.039,z+r*s],.034,graphite,6);
      patch(0x40454a,[p(r-.231,-.141,-.027),p(r-.231,.142,-.056),
        p(r+.092,.124,-.063),p(r+.092,-.09,-.187)],c,-.53,s);
    }
    round(x,z,h-.171,.193,.046,steel,10);
  }
  function platform(x,z,i){
    solidBox(x,z,.026,.574,.541,.098,0xc7c4bd);
    box(x,z-.067,.117,.306,.357,.327,0xdadad0);
    box(x,z+.128,.417,.701,.688,.066,0xe4e3de);
    box(x,z+.128,.482,.657,.649,.023,0x416281);
    for(const k of [-1,1])rod([x+.198*k,.346,z+.062],[x+.198*k,.351,z+.474],.019,steel,6);
    rod([x-.193,.351,z+.474],[x+.195,.351,z+.474],.019,steel,6);
    f.sign(''+(i+1),x,z-.258,.279,.143,.184,'N','#ced9dc','#253a51');
  }
  function cubicle(x,z,r){
    const at=place(x,z,r);
    box(x,z,.024,3.817,3.041,.011,0xcec0ac,r);
    box(...at(0,-1.456),.021,3.989,.088,3.311,0x593b2d,r);
    for(let i=0;i<39;i++)box(...at(0,-1.388),.153+i*.0782,3.961,.063,.041,i%4===0?0xad8251:0x946e41,r);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const u=s*1.747,v=t*1.224;
        box(...at(u,v),.026,.063,.066,2.841,bronze,r);
        // Pinched curtains flare above and below a woven tie.
        for(let i=0;i<6;i++){
          const dx=(i-2.5)*.117,dz=.074*Math.sin(i*2.59);
          const [a,b]=at(u+dx,v+dz);
          profile(a,b,.049,[[0,.163,.148],[1.138,.076,.068,-.711*dx,-.522*dz],
            [2.819,.179,.127,.133*dx,-.036*dz]],i%2?0xe4dac6:0xf4eee1,{r,n:6,rounded:false});
        }
        profile(...at(u,v),1.093,[[0,.336,.181],[.077,.314,.213]],0xb8a489,{r,n:8});
      }
      box(...at(1.749*s,0),2.835,.159,2.782,.123,white,r);
      box(...at(0,1.282*s),2.847,3.672,.187,.143,white,r);
    }
    // Paired linen daybed with edges and two back pillows.
    solidBox(...at(0,-.554),.048,2.778,1.218,.323,0xd8c7ae,r);
    box(...at(0,-1.137),.064,2.816,.194,.985,light,r);
    for(const s of [-1,1]){
      profile(...at(.671*s,-.537),.327,[[0,1.369,1.128],[.134,1.387,1.146],[.251,1.337,1.102]],0xe4d6bf,{n:12,r});
      profile(...at(.635*s,-.922),.562,[[0,1.115,.29],[.289,1.144,.267,0,-.023],[.476,1.033,.159,0,-.072]],
        s>0?0xa28871:0xb89a7f,{n:10,r});
    }
  }
  function clock(x,z,h,facing){
    const axis=Math.abs(facing)==2?'x':'z';
    const p=(a,t)=>[x+(axis==='z'?a:.072*Math.sign(facing)),h+t,z+(axis==='x'?a:.072*Math.sign(facing))];
    wheel(x,z,h,.282,.049,bronze,white,axis,16);
    rod(p(0,0),p(.043,.16),.013,black,6);
    rod(p(0,0),p(.161,-.066),.014,black,6);
  }
  return {...f,fan,chair,rail,platform,cubicle,clock};
}

function swimmer(K,A,f,x,z,d,i){
  const {patch,vertex,rod,round,profile}=f;
  const skin=[0xb47852,0xd9a788,0xc28c65,0xac704e][i%4];
  const suit=[0x374764,0x252a37,0x40484f][i%3],cap=[0xefeddf,navy,0x903b37,0xc29749][i%4];
  const hand=i%2?1:-1;
  const p=(a,b,t)=>[x+a*hand,-.146+t,z+b*d];
  const oval=(q,w,h,r,m,seg=8)=>{
    const [a,t,b]=q,[u,v]=A.P(a,b);
    K.dome({x:u,z:v,y:A.y+t,rx:w,ry:h,rz:r,hemi:false,seg,rings:5,mat:m});
  };
  const limb=(a,b,r,m)=>{
    rod(a,b,r,m,7);
    oval(b,r,r,r,m);
  };
  // Fingertips just under the water on the long arm. Opposite arm in
  // recovery. The torso and legs remain under the refractive surface.
  const head=p(-.012,.104,.042);
  oval(head,.097,.113,.121,skin,11);
  oval(p(.009,.104,.089),.103,.086,.127,cap,12);
  oval(p(-.094,.154,.057),.024,.023,.042,graphite,7);
  limb(p(-.084,.158,.059),p(-.063,.036,.078),.009,black);
  limb(p(-.092,.108,.049),p(-.103,.134,.034),.009,skin);
  oval(p(0,-.289,-.073),.183,.143,.337,suit,10);
  limb(p(-.151,-.119,-.013),p(-.222,-.218,.012),.066,suit);
  limb(p(-.216,-.215,.005),p(-.313,-.449,.197),.046,skin);
  limb(p(-.313,-.449,.197),p(-.365,-.178,.093),.033,skin);
  oval(p(-.381,-.13,.052),.036,.049,.076,skin);
  limb(p(.133,-.11,-.03),p(.167,.09,-.021),.062,suit);
  limb(p(.173,.083,-.027),p(.158,.227,-.039),.044,skin);
  limb(p(.158,.227,-.039),p(.128,.491,-.063),.036,skin);
  oval(p(.119,.538,-.063),.041,.024,.069,skin);
  oval(p(0,-.664,-.101),.151,.134,.24,suit,10);
  for(const s of [-1,1]){
    const t=s===1?-.151:-.083;
    limb(p(.081*s,-.749,-.091),p(.095*s,-1.068,t),.063,suit);
    limb(p(.095*s,-1.068,t),p(.105*s,-1.457,t*.462),.047,skin);
    oval(p(.111*s,-1.496,t*.29),.041,.054,.111,skin);
  }
  // Thin broken glints reveal the direction of motion, including as
  // seen from the track. A few pale drops ride immediately over the arm.
  const rand=K.rand(17475+i);
  for(let j=0;j<26;j++){
    const a=(j%2?1:-1)*(.164+rand()*.269);
    const start=.228-rand()*1.931;
    const t=.006+rand()*.009;
    const point=(u,v)=>vertex(...p(u,v,t));
    patch(j%2?0xc5e2dd:0x95c6c4,[point(a,start),point(a+.019,start-.088),point(a+.018,start-.183),point(a-.014,start-.071)],0,1,0);
    if(j%4===0)oval(p(a,start-.19,t),.013,.033,.017,0xcee0da,6);
  }
}

export function poolHall(K,A){
  const f=furniture(K,A);
  const {box,solidBox,round,rod,patch,vertex,profile,chair,fan,platform,person,sign,rail,cubicle,clock}=f;
  // The track slab's aperture leaves room for a luminous three-bay lid
  // and two silent ceiling fans. Center each beam over an actual column.
  box(-20.5,-37.501,8.489,16.622,27.128,.292,0xc8baa6);
  for(let i=0;i<3;i++){
    const z=-46.097+8.604*i;
    box(-20.497,z,8.412,15.641,8.057,.107,0xeddcc2);
    for(const k of [-1,1]){
      box(-20.499,z+k*3.914,8.376,15.162,.203,.096,warm);
      box(-20.499+k*7.621,z,8.371,.192,7.857,.097,warm);
    }
  }
  for(const x of [-28.411,-12.589]){
    box(x,-37.5,7.978,.561,24.419,.478,0xbeb3a4);
    box(x+(x< -20.5?.274:-.274),-37.5,8.129,.094,24.421,.113,warm);
    for(const z of [-41.794,-33.206]){
      solidBox(x,z,.021,.708,1.144,8.113,{tex:tile,color:0xf6ead1});
      box(x,z,.018,.741,1.193,.319,'jwAqua');
      box(x,z,7.912,.818,1.283,.246,0xb5a88e);
      const d=x< -20.5?1:-1;
      sign('1.6 m',x+d*.367,z,1.423,.538,.23,d>0?'E':'W','#e5deca','#394049');
    }
  }
  for(const z of [-50.541,-41.802,-33.19,-24.457]){
    box(-20.5,z,7.973,15.866,.452,.514,0xb7ad9e);
    box(-20.5,z,7.929,15.77,.323,.071,0x938d8b);
  }
  for(const x of [-25.427,-15.573]){
    for(const z of [-50.443,-24.557]){
      solidBox(x,z,.022,.719,.688,8.141,{tex:tile,color:0xeee0c3});
      box(x,z,.021,.803,.71,.244,'jwAqua');
    }
  }
  fan(-20.5,-37.5,7.272,3.61);
  clock(-20.5,-50.416,4.207,1);
  clock(-20.5,-24.584,4.207,-1);
  // Continuous timber shadow wall and built-in bench beyond the starts.
  for(const z of [-60.184,-8.207]){
    const s=z< -35?1:-1;
    for(let j=0;j<14;j++){
      const x=-31.977+j*1.966;
      box(x,z,.034,1.94,.166,3.409,0x6d5040);
      box(x,z+s*.089,.18,1.871,.078,3.063,j%3?walnut:0x846954);
      box(x+.802,z+.14*s,.089,.047,.073,3.266,bronze);
    }
  }
  sign('MARQUIS    ·    POOL',-20.5,-59.982,2.618,5.417,.652,'S',null,'#f2deb6');
  sign(['마르퀴스  수영장','25 m   |   SIX LANES'],-20.5,-8.427,2.373,4.731,.827,'N',null);
  for(let i=0;i<6;i++){
    const x=-26.75+i*2.5;
    platform(x,-50.591,i);
    for(const z of [-48.873,-26.127])box(x,z,-1.574,1.061,.176,.013,0x173547);
    box(x,-37.481,-1.575,.224,22.944,.011,0x17384e);
  }
  // Five segmented lane ropes, alternating centre floats and end spans.
  for(let k=0;k<5;k++){
    const x=-25.5+k*2.5;
    for(let j=0;j<115;j++){
      const a=-49.894+j*24.8/115,b=a+.208;
      const c=j<22||j>=93?0x813535:j%11===0?white:k===2?0x81594a:0x333e61;
      const h=-.131+.012*Math.cos(.708*j+k);
      rod([x,h,a],[x,h,b],.053,c,7);
    }
  }
  for(const z of [-45,-30]){
    rod([-28.488,2.739,z],[-12.519,2.739,z],.011,steel,5);
    for(let j=0;j<25;j++){
      const x=-27.952+j*.621;
      const a=vertex(x-.211,2.736,z),b=vertex(x+.211,2.736,z),t=vertex(x+.007,2.311,z+.022);
      patch(j%2?0x244272:white,[a,b,t,t],0,.051,1);
      patch(j%2?0x294375:white,[b,a,t,t],0,-.051,-1);
    }
  }
  // Perimeter drain wraps the lane ends but not the step cut at lane six.
  for(const z of [-50.104,-24.893]){
    box(-20.5,z,.013,15.253,.156,.017,0xebdfc8);
    for(let j=0;j<116;j++)box(-27.901+j*.129,z,.029,.027,.128,.007,0x68635d);
  }
  for(const x of [-28.105,-12.896]){
    box(x,-37.518,.013,.171,25.049,.019,0xe1dacb);
    box(x,-37.511,.029,.044,25.016,.004,0x77716c);
  }
  for(const [x,z,d,i]of [[-26.73,-34.163,1,0],[-21.634,-43.726,-1,1],
    [-19.183,-29.768,1,2],[-16.707,-39.413,-1,3]])swimmer(K,A,f,x,z,d,i);
  rail(-27.368,-25.023,.019,1,.767,1.419);
  rail(-13.697,-50.014,.031,-1,.803,1.436);
  // Sloping backrests point at the water. Keep the side aisles open.
  for(let i=0;i<10;i++){
    const z=-48.52+2.451*i;
    chair(-31.496,z,pi/2,i%4===2?0xd4bfa8:white);
    if(i%3===0){
      round(-31.321,z+.788,.041,.143,.314,graphite,10);
      round(-31.319,z+.788,.328,.29,.044,walnut,12);
    }
  }
  for(let i=0;i<5;i++)cubicle(-29.556+4.457*i,-58.461,0);
  for(let i=0;i<4;i++)cubicle(-29.531+4.416*i,-9.899,pi);
  // Slatted soffit and inset deck lights. Outside the track aperture the
  // underside of B2 remains intact, with an unobstructed 3.3 m clearance.
  // The two long edges share the pool opening with the upper gallery.
  // Explicit bounds avoid doubled faces at the eastward stair and spa.
  for(const [x0,x1,z0,z1,n,m]of [
    [-33,-28.58,-50.58,-24.41,2,10],[-33,8.89,-60.32,-50.58,15,3],
    [-33,8.89,-24.41,-8.06,15,5],[-12.42,8.89,-50.58,-24.41,7,9],
    [8.89,17.91,-60.32,-40,3,7],[8.89,33.01,-40,-8.06,8,11]]){
    f.lights(x0,x1,z0,z1,3.297,n,m,0xc8bbab);
  }
  // Stone backing and edge-lit timber reveals along the chaise longues.
  box(-32.974,-37.542,.023,.113,26.183,3.238,walnut);
  box(-32.883,-37.542,.023,.092,26.119,.221,'jwAqua');
  box(-32.876,-37.542,3.038,.074,26.154,.083,warm);
  for(let i=0;i<12;i++){
    const z=-49.476+i*2.166;
    box(-32.889,z,.279,.058,2.079,2.693,{tex:tile,color:i%3?0xf7ead4:0xe4ddce});
    box(-32.823,z-1.036,.243,.082,.058,2.844,bronze);
    if(i%3!==0)continue;
    for(let j=0;j<9;j++)box(-32.806,z-.817+.206*j,.241,.113,.107,2.741,0x8c6244);
    box(-32.711,z,1.131,.099,.327,1.082,bronze);
    box(-32.643,z,1.203,.056,.225,.943,warm);
  }
  for(const [x,z,r]of [[-9.429,-31.681,-1.236],[-18.913,-56.113,2.941],
    [-28.879,-20.167,.646],[-12.874,-16.145,1.178]]){
    person(x,z,r,0xe4e4dc,'shirt',1.748,{pants:0x263751});
  }
  for(const z of [-47.733,-42.83,-38.084,-32.416,-27.167]){
    round(-12.376,z,3.194,.081,.117,glow,8);
    round(-28.634,z,3.186,.076,.124,glow,8);
  }
}

export function bathDeck(K,A){
  const f=furniture(K,A);
  const {box,solidBox,round,rod,profile,sign,person,chair,rail,landscape,sofa,lights,flower,visitor}=f;
  // B3 arrival. Quiet threshold with dark stone skirt, two leather
  // benches, flanking plants and luminous lettering as in the guest shot.
  box(7.032,28.125,.021,3.499,7.624,.015,'jwBasalt');
  box(4.992,28.19,.034,.104,7.592,3.495,alabaster);
  for(let j=0;j<2;j++){
    const z=26.611+j*3.531;
    solidBox(5.591,z,.151,.636,2.306,.318,0x493226);
    box(5.598,z,.409,.661,2.168,.097,0x845739);
    for(const k of [-1,1]){
      box(5.593,z+1.062*k,.472,.677,.174,.183,0x79523b);
      box(5.588,z+.974*k,.029,.657,.112,.151,black);
    }
  }
  sign(['MARQUIS','SPA & FITNESS CLUB'],5.066,28.457,1.801,2.197,.672,'E','#554c42','#ebdfc3');
  box(5.061,30.86,.874,.056,.845,1.511,black);
  sign(['POOL','B3','25 m   ·   6 LANES'],5.099,30.86,1.628,.739,1.39,'E','#6986a1','#edf3fb');
  for(const z of [24.842,31.642]){
    round(5.541,z,.045,.236,.579,graphite,12);
    flower(5.541,z,.619,1.068);
  }
  lights(4.978,8.793,24.099,31.982,3.296,2,3,0xd9c6aa);
  lights(4.977,9.144,-8.035,24.098,3.157,2,12,0xd9c6aa);
  box(7.049,8.044,.013,4.138,32.039,.015,tile);
  for(const k of [-1,1]){
    const x=7.057+2.007*k;
    for(let i=0;i<13;i++){
      const z=-6.812+i*2.466;
      box(x,z,.018,.106,2.447,3.174,i%4?tile:walnut);
      box(x-k*.04,z,.047,.219,2.438,.14,0x5b4c42);
      if(i%4===0)landscape(x-k*.086,z,-k*pi/2,.756,1.636,1.82,i%3);
      else box(x-k*.069,z+1.109,.13,.048,.051,2.91,bronze);
    }
    box(x-k*.044,8.012,3.011,.331,31.938,.167,0x684838);
    box(x-k*.223,8.016,3.061,.049,31.948,.041,warm);
    box(x-k*.436,8.043,.029,.031,31.918,.009,bronze);
  }
  for(const z of [-5.122,9.068,21.713]){
    box(7.058,z,2.624,2.592,.127,.441,wood);
    sign(z<0?'←  수영장    ·    사우나  →':'수영장  ↑',7.057,z+.069,2.851,2.378,.326,'S',null);
    sign('엘리베이터  ·  리셉션  ↑',7.053,z-.074,2.846,2.362,.318,'N',null);
    for(const x of [6.114,7.917])round(x,z,3.038,.011,.134,steel,6);
  }
  person(8.362,14.383,3.077,0xa99886,'knit',1.697);
  // Quiet isolation bands mark the secondary pool edges. Every dry
  // search point and the central northbound access spine stay clear.
  for(const [x,z,w,d,col] of [[-4,-46,8,8,0xc6b18b],[-4,-24,8,8,0x536676],[8,-43.1,8,12.3,0x8a8f7e]]){
    for(const s of [-1,1]){
      box(x+(w*.5+.113)*s,z,.012,.211,d+.427,.027,col);
      box(x,z+(d*.5+.113)*s,.013,w,.211,.025,col);
      box(x+(w*.5+.104)*s,z,.038,.069,d+.26,.006,0xe8e2cf);
      box(x,z+(d*.5+.103)*s,.037,w+.112,.073,.007,0xe8e2cf);
    }
  }
  rail(-1.174,-42.025,.041,1,.713,.411);
  rail(-.97,-19.99,.043,1,.748,1.474);
  rail(4.844,-36.954,.044,1,.767,.646);
  // Latticework screens on the back of the children's / warm pool.
  for(let i=0;i<5;i++){
    const x=-6.905+i*4.205;
    solidBox(x,-50.823,.062,4.192,.157,3.173,0xbdb3a4);
    for(let j=-6;j<=6;j++){
      box(x+j*.286,-50.718,.284,.075,.089,2.802,0x693b2e);
      box(x,-50.685,1.696+j*.214,3.999,.079,.056,0x683c2f);
    }
    box(x+2.011,-50.669,.017,.259,.201,3.203,tile);
    box(x+2.011,-50.542,.172,.126,.054,2.972,bronze);
  }
  sign('키즈풀',-4,-50.56,2.192,2.621,.512,'S','#473832');
  sign(['테라피 풀','0.7 m'],8.112,-50.544,1.954,2.388,.836,'S');
  for(const [x,z,w]of [[-4,-19.432,3.387],[-4,-31.998,1.931],[7.637,-36.522,2.177]]){
    box(x,z,2.443,w,.064,.392,0x56473e);
    for(const k of [-1,1])round(x+k*w*.412,z,2.811,.009,.519,bronze,5);
    sign(z> -22?'스쿠버 다이빙 풀  │  3.5 m':z> -34?'자쿠지':'테라피 풀',x,z+.047,2.633,w-.233,.294,'S',null);
  }
  // Two steps and a lowered submerged seat, with a stainless return
  // opposite the entry. Its collision blocks coincide with the tile risers.
  for(const k of [-1,1]){
    solidBox(-4+2.587*k,-35,.018,.419,5.543,.486,tile);
    box(-4+2.587*k,-35,.506,.453,5.619,.048,0xe3d7be);
    box(-4+2.14*k,-35,.023,.509,4.696,.171,alabaster);
    solidBox(-4+1.539*k,-32.403,.022,1.732,.407,.482,tile);
    box(-4+1.539*k,-32.403,.506,1.748,.478,.047,0xe3d7be);
    for(let i=-2;i<=2;i++)round(-4+2.079*k,-35+i*.73,.421,.071,.012,0xe7e8df,9);
  }
  solidBox(-4,-37.587,.022,4.867,.407,.482,tile);
  box(-4,-37.587,.506,4.923,.441,.047,0xe3d7be);
  box(-4,-35,.031,4.763,4.824,.009,'jwAqua');
  solidBox(-4,-32.146,.011,1.295,.456,.153,tile);
  solidBox(-4,-32.548,.016,1.297,.35,.256,tile);
  rail(-5.916,-37.591,.557,-1,.626,.446);
  // Along the east side separate the therapy bay from the towel counter.
  for(let i=0;i<7;i++){
    const x=14.073+i*2.579;
    chair(x,-11.664,pi,i%2===0?0xcebea8:white);
    chair(x,-36.614,0,white);
  }
  for(let i=0;i<7;i++)chair(31.381,-31.643+i*2.77,-pi/2);
  // Clean towels below, hampers on the dry side. The short queue does
  // not mask the direction board, fire doors or change the search route.
  for(let i=0;i<6;i++){
    const z=-29.929+i*2.117;
    solidBox(24.677,z,.131,.974,2.028,.873,walnut);
    box(24.677,z,.971,1.027,2.081,.067,alabaster);
    box(24.173,z,.283,.041,1.938,.591,0x926649);
    if(i===0||i===5)flower(24.645,z,1.036,.714);
    else for(let k=0;k<4;k++){
      const a=z-.64+k*.438,h=3+(k+i)%4;
      for(let j=0;j<h;j++)profile(24.475,a,1.048+j*.084,[[0,.496,.353],[.041,.539,.373],[.089,.504,.344]],
        j%2?0xe4ddce:white,{n:8});
    }
  }
  box(24.682,-24.603,2.57,.128,6.321,.428,0x654837);
  sign('T O W E L S   ·   타월',24.593,-24.602,2.783,5.553,.328,'W',null);
  for(const z of [-27.296,-21.973])round(24.691,z,2.947,.017,.397,steel,6);
  person(25.771,-23.047,-pi/2,0xf0ede9,'shirt',1.811,{pants:0x2e3641});
  person(23.417,-22.651,1.132,0x517181,'knit',1.671);
  // The banks face each other across the dry resting lane.
  for(const x of [12.311,15.97]){
    for(const z of [-19.778,-25.337,-30.877])sofa(x,z,x<14?pi/2:-pi/2,3.616,0xab8c76);
  }
  visitor(12.422,-25.641,1.671,'shirt',1.706,0x3c4756);
  visitor(15.836,-30.291,-1.638,'knit',1.688,0xcfb387);
  person(1.895,-38.255,-.71,0xe1d3bd,'shirt',1.726);
  for(const z of [-15.024,-22.623,-29.974,-34.447]){
    solidBox(20.081,z,.072,.766,.881,3.097,tile);
    box(20.083,z,.021,.852,.934,.137,0x746459);
    box(20.083,z,3.128,.851,.931,.157,warm);
  }
}

export function baths(K,A){
  const f=furniture(K,A);
  const {box,solidBox,round,profile,rod,sign,lights}=f;
  for(const [z,kind,name]of [[-57,0,'건식 사우나'],[-51,1,'습식 사우나'],[-45,2,'냉탕 · 온탕']]){
    const finish=kind?tile:walnut;
    box(17.86,z,2.391,.159,3.038,.661,wood);
    sign(name,17.764,z,2.723,2.766,.432,'W',null);
    for(const d of [-1,1]){
      box(17.879,z+d*1.159,.018,.201,.164,2.467,wood);
      box(17.751,z+d*1.162,.041,.064,.079,2.392,bronze);
      rod([17.766,.926,z+d*1.143],[17.769,1.716,z+d*1.143],.019,steel);
    }
    lights(18.176,33.002,z-2.854,z+2.857,2.873,6,3,kind?0xc4b293:0x83553b);
    for(const k of [-1,1]){
      const v=z+k*2.746;
      box(25.532,v,.016,14.656,.154,2.799,finish);
      for(let j=0;j<8;j++){
        const x=19.122+j*1.811;
        box(x,v-k*.101,.129,1.722,.058,2.452,kind?0xb8aa99:0xac764e);
        box(x,v-k*.133,2.327,1.697,.091,.098,warm);
      }
      if(kind===2){
        const t=z+k*1.721;
        for(const a of [-1,1]){
          solidBox(25.447,t+.816*a,.026,10.732,.197,.429,alabaster);
          solidBox(25.447+5.272*a,t,.028,.188,1.486,.433,alabaster);
        }
        box(25.447,t,.031,10.343,1.431,.016,k>0?0x9e987b:0x688c9a);
        box(25.447,t,.348,10.361,1.427,.015,sky);
        sign(k>0?'온탕':'냉탕',25.466,v-k*.19,1.856,1.46,.307,k>0?'N':'S');
      }else{
        for(let j=0;j<2;j++){
          const t=v-k*(.524+j*.746),h=j===0?.823:.396;
          solidBox(25.439,t,.031,11.287,.768,h,finish);
          for(let n=0;n<5;n++)box(25.444,t-.298+n*.147,h+.034,11.283,.131,.061,
            kind?0xe8dbbf:0xc38e61);
          for(let n=0;n<9;n++)box(20.207+n*1.311,t-k*.369,.059,.061,.051,h,kind?0xc9c1af:wood);
        }
      }
    }
    box(32.911,z,.02,.077,5.571,2.843,kind?tile:walnut);
    if(kind===0){
      solidBox(31.753,z,.041,.852,.956,.974,graphite);
      for(let j=0;j<8;j++)box(31.751,z,.187+.098*j,.881,1.023,.048,metalGrey);
      for(let i=0;i<4;i++)for(let j=0;j<5;j++){
        const [x,v]=A.P(31.421+i*.207,z-.402+j*.192);
        K.dome({x,z:v,y:A.y+1.03+.011*i,rx:.147,ry:.102,rz:.104,hemi:false,seg:7,rings:3,
          mat:i*j%3===1?0x595650:0x473f36});
      }
    }
  }
}
