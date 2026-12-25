// JW Marriott Seoul upper floors. The gallery establishes caramel leather
// headboards, white duvet folds, long window seats, veined bath stone and
// the upper suites' dark timber / cream contrast. Dimensions and loose
// furnishings are inferred to fit the surveyed shell and the play routes.
import {hall} from './jwmarriott-foyer.js';
import {service} from './jwmarriott-service.js';

const pi=Math.PI,cream=0xf4efe5,linen=0xe3dcd1,snow=0xfffaf4,quiet=0x9d9082;
const walnut='jwWalnut',stone='jwHoney',slate='jwDarkMarble',darkwood=0x49352b;
const bronze={tex:'metal',color:0x947148},gold={tex:'metal',color:0xe3c48c},steel={tex:'metal',color:0xbebbb6};
const leather=0x9b6444,piping=0x855236,sand=0xb69776,black=0x262427;
const soft={tex:'emit',color:0xffdfac},pearl={tex:'emit',color:0xffefe0};
const glass={tex:'glass',color:0xc6d6d5};

function finishes(K){
  K.texture('jwSilkRunner',256,384,(g,w,h)=>{
    const random=K.rand(11819);
    g.fillStyle='#6b655e';g.fillRect(0,0,w,h);
    for(let i=-14;i<37;i++){
      g.strokeStyle=i%3===0?'#cac2ad':i%5===0?'#40382f':'#ada093';
      g.globalAlpha=i%3===0?.24:.3;g.lineWidth=i%4?1.56:3.28;
      g.beginPath();
      for(let x=0;x<=w;x+=2){
        const t=x/w*2*pi,y=i*16+37*Math.cos(t*2+.34*i)*Math.sin(t*.5);
        if(x)g.lineTo(x,y);else g.moveTo(x,y);
      }
      g.stroke();
    }
    for(let j=0;j<10040;j++){
      g.globalAlpha=.054+random()*.31;
      g.fillStyle=j%2?'#211a14':'#e2cfa5';
      g.fillRect(random()*w,random()*h,.838,1.76+random()*3);
    }
    g.globalAlpha=1;
  },[2.28,3.41],{lazy:true});
  K.texture('jwCognac',256,256,(g,w,h)=>{
    const random=K.rand(38235);
    g.fillStyle='#9d6945';g.fillRect(0,0,w,h);
    for(let i=0;i<9000;i++){
      g.fillStyle=i%2?'#492616':'#eac69d';
      g.globalAlpha=.079+random()*.126;
      g.fillRect(random()*w,random()*h,.7+random()*.9,.5+random()*.71);
    }
    g.globalAlpha=1;
  },[.461,.461],{lazy:true});
  K.texture('jwVeinedBath',384,384,(g,w,h)=>{
    const random=K.rand(6251);
    g.fillStyle='#96735a';g.fillRect(0,0,w,h);
    for(let k=0;k<216;k++){
      let x=random()*w,y=random()*h;
      const theta=random()*pi*2,r=random()*2.686+1.501;
      g.lineWidth=(k%4===1?3.2:.6)+random()*2.8;
      g.strokeStyle=k%3?'#e9d4b4':'#402519';g.globalAlpha=k%9===0?.537:.19;
      g.beginPath();g.moveTo(x,y);
      for(let j=0;j<49;j++){
        x+=r*Math.cos(theta)+(random()-.5)*6.76;
        y+=r*Math.sin(theta)+(random()-.5)*6.76;
        g.lineTo(x,y);
      }
      g.stroke();
    }
    g.globalAlpha=1;
    for(let j=0;j<7500;j++){
      g.fillStyle=j%2?'rgba(245,229,212,.16)':'rgba(38,22,11,.12)';
      g.fillRect(random()*w,random()*h,random()*2.147,.73);
    }
    g.fillStyle='#6e543f';g.fillRect(0,0,2,h);g.fillRect(0,0,w,2);
  },[1.482,1.482],{lazy:true});
}

export function corridor(K,A,floor,west,east){
  finishes(K);
  const f=hall(K,A);
  const {box,round,sign,lamp,person,landscape}=f;
  const tint=[0x9c7762,0xac8573,0x917664][floor%3];
  box(4.102,31.981,.011,2.041,51.476,.008,'jwSilkRunner');
  box(4.102,31.981,2.721,2.108,51.475,.131,0xe3d6c4);
  for(const s of [-1,1]){
    box(4.098+s*.971,31.981,.018,.065,51.443,.007,sand);
    box(4.098+s*.901,31.981,.018,.027,51.442,.008,0x51463c);
    box(4.098+s*.879,31.981,2.591,.328,51.461,.132,0x7b5941);
    box(4.098+s*.716,31.981,2.585,.036,51.452,.041,soft);
  }
  for(let j=0;j<18;j++){
    const z=7.469+j*2.876;
    round(4.1,z,2.664,.083,.059,bronze,9);
    round(4.1,z,2.657,.053,.023,pearl,9);
  }
  for(const [x,s,rooms]of [[3.117,1,west],[5.084,-1,east]]){
    for(const [a,b,no,suite]of rooms){
      const z=b-(suite?1.4:.8),w=suite?1.216:.983;
      const opened=floor===20&&(no===6||no===14);
      const num=String(floor)+String(no).padStart(2,'0');
      const point=(offset,delta,h,d,t,l,c)=>box(x+s*offset,z+delta,h,d,t,l,c);
      for(const k of [-1,1]){
        point(.017,k*(w*.5+.057),.033,.138,.107,2.334,darkwood);
        point(.096,k*(w*.5+.06),.087,.024,.023,2.185,bronze);
      }
      point(.011,0,2.292,.165,w+.228,.117,darkwood);
      point(.077,0,2.223,.043,w+.094,.038,bronze);
      if(!opened){
        point(-.028,0,.032,.072,w,2.248,walnut);
        point(.018,0,.149,.027,w-.154,1.998,0x725037);
        point(.039,0,1.453,.026,.031,.033,brassTint);
        point(.048,w*.329,.963,.044,.126,.289,black);
        point(.078,w*.329,1.163,.019,.071,.039,brassTint);
        point(.123,w*.272,1.011,.114,.156,.035,brassTint);
        point(.047,0,.049,.031,w-.071,.061,bronze);
      }
      const offset=suite?-1.073:-.903;
      point(.017,offset,.027,.133,.508,2.511,walnut);
      point(.088,offset,.211,.048,.414,2.046,tint);
      point(.119,offset,1.262,.054,.409,.443,darkwood);
      point(.146,offset,1.705,.069,.403,.026,soft);
      sign(num,x+s*.16,z+offset,1.503,.376,.186,s>0?'E':'W',null,'#fff1c2',{pxPerM:372});
      const start=a+.058,end=z+offset-.311;
      if(end>start){
        const mid=(start+end)/2;
        box(x-s*.018,mid,.019,.089,end-start,.142,walnut);
        box(x-s*.014,mid,.189,.058,end-start,2.321,0xd7c5af);
        box(x+s*.037,mid,2.447,.031,end-start,.016,0xb0886a);
      }
    }
  }
  for(const [z,r]of [[6.728,0],[57.292,pi]]){
    box(4.1,z,.027,2.052,.144,2.681,walnut);
    landscape(4.103,z,r,.584,1.515,1.526,(floor+(r?0:1))%3);
  }
  // The inset floor plaque occupies the gap between rooms 05 and 06.
  box(3.151,31.982,.02,.158,2.101,2.673,walnut);
  box(3.247,31.989,.181,.059,1.965,2.369,0x684c3c);
  box(3.283,31.99,2.401,.028,1.861,.027,soft);
  sign(floor+'F',3.293,31.991,1.866,1.489,.791,'E',null,'#f3d497',{font:'Georgia, serif'});
  sign(floor+'01 – '+floor+'11    /    '+floor+'12 – '+floor+'19',3.295,31.991,1.237,1.883,.217,'E',null,'#f2e5d2');
  box(3.365,32,.833,.263,1.594,.051,stone);
  round(3.366,32.539,.882,.067,.221,bronze,9);
  round(3.366,32.537,1.048,.073,.183,0xab9c79,9);

  box(6.915,31.857,.011,3.553,15.042,.009,stone);
  box(6.915,31.857,2.899,3.59,15.074,.138,0xe9dfcf);
  for(const z of [25.431,28.722,31.948,35.185,38.365]){
    for(const x of [5.744,8.037]){
      round(x,z,2.841,.077,.063,brassTint,9);
      round(x,z,2.834,.049,.021,soft,9);
    }
  }
  for(const [z,r]of [[24.354,0],[39.358,pi]]){
    box(7.011,z,.091,3.443,.091,2.721,walnut);
    landscape(7.016,z,r,.467,2.516,1.913,floor%3);
  }
  if(floor%3===0){
    service(K,A).cart(7.453,27.083,floor%4);
    person(6.645,27.524,2.087,0x5e6a73,'shirt',1.638);
  }else if(floor%4===1){
    f.caseAt(6.541,37.761,.214,0x754940);
    person(7.186,37.682,2.987,0x374458,'coat',1.764);
  }else{
    lamp(6.973,24.859,.811,.477);
    box(6.983,24.864,.092,1.172,.517,.713,0x816048);
    box(6.983,24.864,.784,1.248,.601,.046,stone);
  }
}
const brassTint=0xcfaa73;

function bedding(K,A){
  finishes(K);
  const f=hall(K,A);
  const {box,solidBox,profile,vertex,patch,place,rod,round,shade}=f;
  // Pillow, bolsters and folded throw: elliptical section with a pulled-in
  // seam around the midpoint and puckered corners at both short ends.
  function cushion(x,z,b,w,d,h,r,mat=snow){
    const at=place(x,z,r);
    const point=(u,v,t)=>{
      const [a,c]=at(u*w*.5,v*d*.5);
      const f=1-Math.abs(u)**3,g=1-Math.abs(v)**3;
      return vertex(a,b+h*(.449+t*(.054+.456*f*g)+.063*Math.cos(v*6+u)),c);
    };
    const c=Math.cos(r),s=Math.sin(r);
    const steps=8;
    for(let i=0;i<steps;i++)for(let j=0;j<steps;j++){
      const u=2*i/steps-1,v=2*j/steps-1,m=u+2/steps,n=v+2/steps;
      const U=.5*(u+m),V=.5*(v+n);
      for(const t of [-1,1]){
        const nx=2.591*U*Math.abs(U)*(1-Math.abs(V)**3)*h/w;
        const nz=2.591*V*Math.abs(V)*(1-Math.abs(U)**3)*h/d;
        patch(mat,[point(u,v,t),point(m,v,t),point(m,n,t),point(u,n,t)],nx*c+nz*s,t,-nx*s+nz*c);
      }
      if(i===0||i===steps-1){
        const a=i?m:u;
        patch(linen,[point(a,v,-1),point(a,n,-1),point(a,n,1),point(a,v,1)],a*c,0,-a*s);
      }
      if(j===0||j===steps-1){
        const a=j?n:v;
        patch(linen,[point(m,a,1),point(u,a,1),point(u,a,-1),point(m,a,-1)],a*s,0,a*c);
      }
    }
  }
  function duvet(x,z,w,d,b,r){
    const at=place(x,z,r);
    const c=Math.cos(r),s=Math.sin(r);
    const width=24,length=19;
    function cloth(i,j){
      const u=2*i/width-1,v=j/length,a=Math.abs(u);
      const dx=Math.max(0,(a-.804)/.196),dn=Math.max(0,(v-.872)/.128);
      const wave=.009*Math.sin(v*17.74+u*2.61)+.006*Math.sin(u*15.92+v*6.52);
      const h=b+wave-.267*dx**3-.29*dn**3+.254*(dx*dn)**2;
      const x=u*w*.5-Math.sign(u)*dx*dx*.073+.034*Math.sin(16*u+v)*dn;
      const z=(v-.5)*d-.084*dn**2+.014*Math.sin(v*17.29)*dx;
      const [px,pz]=at(x,z);
      return vertex(px,h,pz);
    }
    for(let i=0;i<width;i++)for(let j=0;j<length;j++){
      const a=cloth(i,j),b=cloth(i+1,j),p=cloth(i+1,j+1),d=cloth(i,j+1);
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
      const nx=uz*vy-uy*vz,ny=ux*vz-uz*vx,nz=uy*vx-ux*vy,l=Math.hypot(nx,ny,nz)||1;
      K.quad(snow,[a,b,p,d],[nx/l,ny/l,nz/l]);
      if(j===0)patch(cream,[a,b,[b[0],b[1]-.116,b[2]],[a[0],a[1]-.116,a[2]]],-s,0,-c);
    }
    profile(...at(0,-d*.5+.119),b-.028,[[0,w-.147,.291],[.047,w-.196,.306],[.057,w-.235,.254]],
      0xfffdf8,{n:20,r});
    for(const side of [-1,1]){
      const at0=at(w*.388*side,-d*.5+.094);
      box(...at0,b+.024,.036,.217,.017,0xf2e9da,r);
    }
  }
  function bed(x,z,w,r=0,pent=false){
    const at=place(x,z,r),part=(a,v,b,w,d,h,c)=>box(...at(a,v),b,w,d,h,c,r);
    const twin=w<1.68,top=pent?0x594539:leather;
    shade(x,z,w*.739,1.446,r,.033);
    solidBox(x,z,.087,w*.916,1.91,.297,darkwood,r);
    profile(x,z,.154,[[0,w-.058,1.966],[.047,w+.024,2.047],[.247,w+.012,2.051],[.283,w-.036,2.017]],
      top,{r,n:20});
    profile(x,z,.394,[[0,w-.082,1.976],[.057,w,2.051],[.231,w,2.049],[.268,w-.119,1.962]],
      cream,{r,n:20});
    duvet(...at(0,.299),w+.189,1.706,.734,r);
    const hw=w+(pent?.677:.386),colour=pent?0x7f7168:'jwCognac';
    profile(...at(0,-1.107),.076,[[0,hw-.034,.21],[.48,hw,.217],[1.226,hw,.277],
      [1.371,hw-.064,.271],[1.426,hw-.192,.232],[1.443,hw-.298,.146]],colour,{n:20,r});
    for(const side of [-1,1]){
      const pt=(a,b,h)=>{const [u,v]=at(a*side,b);return[u,h,v];};
      rod(pt(hw*.5-.033,-1.024,.477),pt(hw*.5-.032,-1.012,1.297),.009,piping,5);
      rod(pt(hw*.5-.032,-1.012,1.297),pt(hw*.5-.089,-1.001,1.417),.01,piping,5);
    }
    part(0,-1.005,1.453,hw-.196,.028,.019,piping);
    const positions=twin?[0]:[-w*.218,w*.218];
    for(const [i,a]of positions.entries()){
      const n=twin?.844:w*.409;
      cushion(...at(a,-.784),.654,n,.406,.38,r+.036*(i?1:-1),0xf5eee4);
      cushion(...at(a,-.622),.724,n*.971,.351,.357,r+(i?-.062:.049),snow);
    }
    if(pent)cushion(...at(0,-.452),.729,1.236,.247,.239,r+.03,0xb79e88);
    for(const u of [-.307,.307])part(u,-1.041,.931,.025,.024,.422,piping);
  }
  function nightstand(x,z,r){
    const at=place(x,z,r);
    solidBox(x,z,.049,.476,.483,.421,walnut,r);
    box(x,z,.46,.499,.491,.039,slate,r);
    box(...at(0,.244),.202,.387,.031,.228,0x795744,r);
    box(...at(0,.263),.308,.128,.019,.019,gold,r);
    for(const s of [-1,1])round(...at(.111*s,-.079),.501,.027,.373,bronze,7);
    profile(...at(0,-.079),.839,[[0,.383,.281],[.219,.253,.236]],0x563b30,{r,n:12});
    round(...at(0,-.079),.831,.144,.012,soft,9);
    box(...at(.077,.118),.501,.166,.123,.074,black,r);
    box(...at(.076,.184),.519,.125,.027,.031,0x5f726f,r);
  }
  return {...f,cushion,duvet,bed,nightstand};
}

// Bathroom fittings in metres. No actual reflections are assumed;
// opal panels show the warm tint of the nearby stone and cove light.
export function bathrooms(K,A,f){
  finishes(K);
  const {box,solidBox,profile,round,place,rod,patch,vertex}=f;
  const tile={tex:'jwVeinedBath',gloss:.53};
  const hidden=['top','bottom','n','s','w','e'];
  const body=(x,z,w,d,h,r=0)=>A.B({u:x,v:z,y:A.y+.061,w,d,h,r,mat:0,solid:true,skip:hidden});
  function tap(x,z,b,r){
    const at=place(x,z,r);
    const p=(u,v,t)=>{const [a,c]=at(u,v);return [a,b+t,c];};
    for(const s of [-1,1]){
      round(...at(.123*s,0),b,.027,.031,steel,8);
      round(...at(.123*s,0),b+.029,.021,.039,steel,8);
      rod(p(s*.121,0,.061),p(s*.168,0,.061),.011,steel);
    }
    round(x,z,b,.023,.116,steel,8);
    for(let i=0;i<11;i++){
      const a=i*pi/11,t=(i+1)*pi/11;
      rod(p(0,.102*(1-Math.cos(a)),.113+.102*Math.sin(a)),p(0,.102*(1-Math.cos(t)),.113+.102*Math.sin(t)),.012,steel,6);
    }
    round(...at(0,.205),b+.074,.017,.046,steel,8);
  }
  function tub(x,z,w,d,r,bright=false){
    const at=place(x,z,r);
    body(x,z,w-.061,d-.06,.531,r);
    box(x,z,.017,w+.023,d+.023,.548,bright?stone:tile,r);
    profile(x,z,.533,[[0,w-.012,d-.013],[.041,w-.016,d-.037],[.074,w-.115,d-.157],
      [.078,w-.213,d-.226],[.061,w-.282,d-.293],[.009,w-.314,d-.321]],snow,{r,n:20});
    profile(x,z,.602,[[0,w-.303,d-.301],[.017,w-.363,d-.365]],0xb9d2cf,{r,n:20});
    tap(...at(w*.306,-d*.356),.584,r);
    box(...at(-.14,d*.442),.609,.457,.188,.038,cream,r);
    box(...at(-.14,d*.512),.322,.449,.027,.314,0xece6df,r);
    box(...at(-.14,d*.531),.351,.443,.011,.023,linen,r);
  }
  function vanity(x,z,w,r,multiple=false,bright=false){
    const at=place(x,z,r),part=(a,v,b,w,d,h,m)=>box(...at(a,v),b,w,d,h,m,r);
    solidBox(x,z,.154,w,.573,.612,bright?0x302f30:0x664b3a,r);
    part(0,0,.731,w+.014,.641,.077,bright?stone:tile);
    part(0,-.302,.804,w+.022,.044,.184,bright?stone:tile);
    part(0,-.291,1.008,w,.083,1.267,black);
    part(0,-.233,1.071,w-.08,.049,1.163,0xb5b4ad);
    part(0,-.201,1.164,w-.123,.021,.907,0xc8c9bf);
    for(const side of [-1,1]){
      part(side*(w*.5-.059),-.157,1.089,.046,.044,1.102,pearl);
      part(side*w*.411,.277,.228,w*.155,.038,.463,0x332f30);
      for(let j=0;j<3;j++)part(side*w*.411,.236,.263+j*.129,w*.143,.157,.117,cream);
    }
    for(const t of (multiple?[-1,1]:[0])){
      const u=t*w*.243;
      profile(...at(u,.059),.803,[[0,.446,.249],[.041,.566,.362],[.067,.554,.348],[.064,.474,.291],[.009,.388,.211]],
        snow,{n:16,r});
      tap(...at(u,-.181),.813,r);
      part(u,.315,.534,.489,.076,.031,steel);
      part(u,.356,.273,.331,.037,.304,snow);
      part(u,.379,.298,.317,.007,.017,linen);
      round(...at(u,.061),.819,.021,.011,steel,8);
    }
    const u=multiple?0:w*.324;
    part(u,.108,.803,.349,.218,.027,0x735347);
    for(let j=0;j<4;j++){
      const a=u+(j-1.5)*.073,t=.059+.018*(j%3);
      round(...at(a,.048),.832,.028,t,j%2?0x5b3420:0x74422f,8);
      round(...at(a,.048),.832+t,.018,.035,brassTint,8);
      round(...at(a,.048),.854,.029,.029,0xccbc9a,8);
    }
    part(0,.023,2.173,w+.02,.524,.054,walnut);
    part(0,.196,2.151,w-.247,.051,.024,soft);
  }
  function wc(x,z,r){
    const at=place(x,z,r);
    profile(x,z,.021,[[0,.28,.487],[.169,.274,.42],[.324,.427,.642],[.39,.432,.651],[.423,.391,.613]],snow,{r,n:14});
    profile(x,z,.432,[[0,.425,.621],[.041,.4,.585]],cream,{r,n:16});
    box(...at(0,-.293),.343,.378,.178,.369,snow,r);
    round(...at(0,-.288),.708,.031,.01,steel,9);
  }
  function shower(x,z,w,d,r){
    const at=place(x,z,r),point=(a,t,b)=>{const [x,z]=at(a,t);return [x,b,z];};
    box(x,z,.014,w,d,.047,0xcdc7bf,r);
    box(...at(0,-d*.437),.054,w*.752,.086,.014,steel,r);
    for(let i=-8;i<=8;i++)box(...at(i*.041,-d*.437),.067,.011,.066,.004,black,r);
    box(...at(-w*.472,0),.088,.033,d,2.077,glass,r);
    box(...at(-w*.472,0),2.141,.044,d,.033,steel,r);
    box(...at(-w*.472,d*.492),.089,.034,.021,2.077,steel,r);
    rod(point(0,-d*.393,.669),point(0,-d*.393,2.076),.019,steel,8);
    rod(point(0,-d*.393,2.076),point(0,-.016,2.076),.019,steel,8);
    round(...at(0,-.016),2.026,.134,.051,steel,12);
    for(let i=0;i<12;i++)round(...at(.094*Math.cos(i*pi/6),.094*Math.sin(i*pi/6)-.016),2.021,.01,.009,black,5);
    box(...at(0,-d*.413),.833,.312,.073,.062,steel,r);
    box(...at(.202,-d*.391),1.127,.239,.137,.028,steel,r);
    for(let i=0;i<3;i++)round(...at(.126+.076*i,-d*.391),1.154,.026,.114,i===0?cream:0x60321b,8);
  }
  return {vanity,tub,wc,shower,tile};
}

function curtaining(f,x,z,w,r,h,open=.57){
  const {vertex,patch,place,box}=f,at=place(x,z,r);
  box(x,z,h-.108,w,.373,.107,0x715746,r);
  for(const side of [-1,1])for(let j=0;j<2;j++){
    const width=(j?w*(1-open)/2:w*.094),count=j?19:14;
    const pt=(i,b)=>{
      const a=(w*.5-width*i/count)*side*(1-.032*(1-b));
      const v=(j?.021:.136)+.073*Math.cos(i*pi*.48)+.021*Math.sin(i*.273+b*2.89);
      const [u,t]=at(a,v);return vertex(u,.044+(h-.117)*b,t);
    };
    for(let i=0;i<count;i++){
      const a=r+Math.atan(.741*Math.cos((i+.5)*pi*.48))*(side<0?-1:1);
      patch(j?0xe9ded0:i%3?0x655349:0x53443c,[pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)],Math.sin(a),.04,Math.cos(a));
    }
  }
}

function interior(K,A,f){
  const {box,solidBox,profile,round,rod,place,patch,vertex,barrel,cushion,shade,caseAt,sign}=f;
  const {tub,vanity,wc,shower,tile}=bathrooms(K,A,f);
  function cornice(x,z,w,d,h){
    box(x,z,h,w,d,.089,0xe6e0d7);
    for(const k of [-1,1]){
      box(x,z+k*(d*.5-.137),h-.168,w,.271,.173,0xe9e2d7);
      box(x,z+k*(d*.5-.272),h-.141,w-.512,.033,.033,soft);
      box(x+k*(w*.5-.181),z,h-.166,.295,d-.468,.168,0xe2d7c8);
      for(let j=-1;j<=1;j++){
        const u=x+j*(w*.5-.686),v=z+k*(d*.5-.713);
        round(u,v,h-.029,.069,.031,0x6f665a,8);
        round(u,v,h-.032,.041,.009,pearl,8);
      }
    }
  }
  function television(x,z,w,r,b=.983){
    const at=place(x,z,r),part=(u,v,h,w,d,t,c)=>box(...at(u,v),h,w,d,t,c,r);
    part(0,0,b,w,.068,w*.556,black);
    part(0,.044,b+.027,w-.063,.028,w*.556-.059,0x252b32);
    part(0,.069,b+.046,w-.087,.013,w*.556-.097,0x293137);
    part(.14,.079,b+.019,.037,.019,.009,0xb5574b);
    part(0,.112,b-.067,w*.491,.066,.031,0x333435);
  }
  function media(x,z,w){
    box(x,z,.116,w,.069,2.47,walnut);
    for(let j=0;j<5;j++)box(x+w*((j+.5)/5-.5),z-.04,.173,w/5-.017,.041,2.288,0x826044);
    television(x,z-.109,1.657,pi,1.016);
    solidBox(x,z-.144,.146,w-.043,.311,.241,walnut);
    box(x,z-.168,.372,w-.017,.34,.041,slate);
    for(const k of [-1,1])box(x+.731*k,z-.266,.416,.204,.071,.027,k>0?0xe4c9a9:0x524238);
  }
  function wardrobe(x,z,w){
    solidBox(x,z,.064,w,.257,2.329,walnut);
    const n=Math.floor(w/.512);
    for(let i=0;i<n;i++){
      const a=x+w*((i+.5)/n-.5);
      box(a,z-.132,.141,w/n-.027,.055,2.192,i===0?0x94938c:0x76533b);
      box(a+.176,z-.186,.997,.021,.049,.487,gold);
    }
    box(x,z-.137,2.347,w,.139,.043,soft);
  }
  function minibar(x,z,r){
    const at=place(x,z,r),part=(a,d,b,w,v,h,c)=>box(...at(a,d),b,w,v,h,c,r);
    solidBox(x,z,.074,1.421,.447,.823,walnut,r);
    part(0,0,.887,1.44,.481,.056,slate);
    part(0,-.218,.922,1.41,.054,1.354,0x5f4534);
    part(0,.001,2.193,1.413,.449,.062,walnut);
    part(0,.188,2.182,1.386,.041,.022,soft);
    part(-.319,.229,.159,.685,.036,.608,black);
    part(.299,.242,.244,.51,.031,.053,brassTint);
    part(.299,.244,.599,.51,.031,.047,brassTint);
    profile(...at(-.416,.017),.948,[[0,.257,.337],[.084,.288,.356],[.323,.253,.343],[.364,.191,.261]],
      0x302b29,{r,n:9});
    part(-.412,.183,1.123,.248,.021,.109,steel);
    for(let j=0;j<2;j++){
      const a=.419+j*.151;
      round(...at(a,-.009),.949,.058,.207,glass,9);
      round(...at(a,-.009),1.057,.059,.068,cream,9);
      round(...at(a,-.009),1.149,.026,.051,0x6c7778,8);
      round(...at(.013+j*.161,.087),.946,.072,.014,snow,9);
      round(...at(.013+j*.161,.087),.96,.047,.068,snow,9);
    }
    part(0,-.043,1.547,1.382,.327,.043,walnut);
    for(let j=0;j<5;j++)round(...at(-.417+j*.203,.059),1.591,.037,.104,glass,8);
  }
  function writing(x,z,s){
    const r=s>0?pi/2:-pi/2;
    shade(x,z,.801,.849);
    round(x,z,.039,.327,.025,black,14);
    round(x,z,.067,.042,.656,black,9);
    round(x,z,.694,.478,.057,0xad7458,22,true);
    box(x,z,.754,.321,.235,.024,0x795554,r+.361);
    box(x,z,.776,.317,.229,.006,cream,r+.361);
    box(x-.107*s,z,.781,.157,.009,.008,black,r+.161);
    round(x+.103*s,z+.277,.752,.06,.112,0xe6ddca,9);
    round(x+.103*s,z+.277,.856,.052,.014,0x7c4c32,9);
    const u=x+.582*s;
    round(u,z,.036,.173,.044,black);
    round(u,z,.083,.018,1.418,black,8);
    rod([u,1.492,z],[x+.103*s,1.679,z-.071],.014,bronze);
    profile(x+.087*s,z-.074,1.532,[[0,.162,.172],[.091,.169,.142],[.148,.043,.034]],black,{rounded:false});
    round(x+.087*s,z-.074,1.526,.077,.014,soft,9);
  }
  function chaise(x,z,w,r){
    const at=place(x,z,r),part=(a,d,b,w,v,h,c)=>box(...at(a,d),b,w,v,h,c,r);
    shade(x,z,w*.619,.721,r);
    solidBox(x,z,.058,w,.786,.306,0xa98d74,r);
    profile(x,z,.347,[[0,w-.021,.789],[.077,w+.016,.793],[.16,w-.072,.709]],0xb79b81,{n:16,r});
    part(0,-.329,.433,w,.157,.378,0xa58a74);
    part(w*.448,-.026,.477,.176,.687,.226,0xac917d);
    cushion(...at(w*.269,.047),.513,.487,.399,.238,r+.272,0xe6d5c2);
    cushion(...at(w*.001,-.029),.506,.451,.416,.219,r-.137,0xb89b7c);
  }
  function door(x,z,r){
    const at=place(x,z,r),part=(a,v,h,w,d,t,c)=>box(...at(a,v),h,w,d,t,c,r);
    part(0,0,.056,.937,.061,2.184,walnut);
    part(0,-.045,.032,.872,.041,2.123,0x74523a);
    part(.31,-.073,.939,.113,.021,.309,bronze);
    part(.267,-.113,1.019,.206,.121,.029,steel);
    part(0,-.073,1.463,.036,.019,.036,bronze);
    part(0,-.079,1.974,.472,.016,.247,cream);
    for(let i=0;i<6;i++)part(0,-.089,2.013+i*.027,.309+(i%2)*.1,.009,.009,0x6f6960);
  }
  return {...f,cornice,television,media,wardrobe,minibar,writing,chaise,door,tub,vanity,wc,shower,tile};
}

export function guestRooms(K,A){
  const f=bedding(K,A);
  const {box,round,profile,solidBox,person,cushion,caseAt,bed,nightstand,barrel,cornice,wardrobe,minibar,
    media,writing,chaise,door,vanity,tub,shower,wc,tile}=interior(K,A,f);
  const a=30.776,b=35.22;
  // Deluxe King 2006. The original door and the usable route beside
  // the bathroom remain where the 20F plan placed them.
  cornice(-4.329,32.993,6.793,4.291,2.777);
  box(-3.857,32.873,.016,4.177,3.766,.011,'jwLoungeRug');
  box(-3.857,32.529,.029,3.416,3.094,.009,'jwSilkRunner');
  bed(-3.853,32.12,2.02);
  for(const x of [-5.421,-2.292])nightstand(x,31.352,0);
  media(-3.716,b-.15,3.581);
  minibar(-1.146,31.824,-pi/2);
  box(-1.587,31.39,1.416,.048,.326,.179,black);
  wardrobe(.596,35.002,2.57);
  door(2.438,35.053,0);
  curtaining(f,-7.686,33.01,4.073,pi/2,2.722,.608);
  chaise(-7.067,32.096,2.01,pi/2);
  writing(-6.663,34.112,-1);
  barrel(-7.18,34.667,pi-.718,0xa18974,{size:.799,back:.843});
  cornice(1.071,34.419,3.662,1.427,2.419);
  cornice(1.067,32.192,3.651,2.691,2.448);
  box(1.105,a+.147,.013,3.591,.118,2.381,tile);
  box(2.861,32.202,.015,.081,2.666,2.373,tile);
  box(-.677,32.204,.029,.111,2.693,2.363,tile);
  tub(.467,31.453,1.886,.882,0);
  shower(-.002,32.733,1.188,1.236,0);
  vanity(2.495,31.822,1.43,-pi/2);
  wc(2.45,33.052,-pi/2);
  // Deluxe Twin 2014. Original window and entry face the opposite way.
  cornice(12.441,42.49,6.666,5.705,2.921);
  box(12.204,41.967,.016,5.853,3.964,.013,'jwSilkRunner');
  for(const x of [10.86,13.43])bed(x,40.989,1.327);
  for(const x of [9.704,12.157,14.512])nightstand(x,40.121,0);
  media(12.097,45.335,3.871);
  wardrobe(7.745,45.278,2.391);
  door(5.784,45.317,0);
  curtaining(f,15.665,42.458,5.316,-pi/2,2.852,.712);
  writing(14.938,42.591,1);
  chaise(15.05,44.261,1.631,-pi/2);
  caseAt(9.574,42.371,-.187,0x744235);
  cornice(7.107,44.691,3.655,1.457,2.501);
  cornice(7.107,41.761,3.65,4.149,2.514);
  box(7.091,39.691,.012,3.681,.084,2.419,tile);
  box(5.371,41.828,.03,.091,4.026,2.344,tile);
  box(8.852,41.824,.03,.112,4.026,2.344,tile);
  shower(5.997,40.59,1.118,1.442,0);
  vanity(7.746,40.086,1.771,0);
  wc(8.209,42.009,-pi/2);
  box(6.059,42.777,.224,1.105,.933,.401,walnut);
  box(6.059,42.777,.618,1.164,.973,.036,stone);
  for(let i=0;i<3;i++)profile(6.13,42.771,.659+i*.081,[[0,.683,.451],[.079,.639,.443]],i%2?snow:linen);
}

// A double-height room, an enclosed kitchen and an upper suite by the
// windows. The private north suite retains its separate, closed entrance.
export function duplex(K,A,{second=false,upper=false}={}){
  const f=interior(K,A,bedding(K,A));
  const {box,solidBox,round,rod,profile,vertex,patch,place,person,sign,shade,barrel,sofa,cushion,bed,nightstand,
    lamp,caseAt,landscape,cornice,wardrobe,minibar,television,writing,chaise,tub,vanity,shower,wc}=f;
  const delta=second?-33.64:0;
  const v=t=>t+delta;
  const warmWood=second?0x71533d:0x493b36;
  // Each stone pot contains crossing splayed stems, then broad pointed leaves.
  function fern(x,z,b,s=1){
    const random=K.rand(2566+Math.floor(180*x));
    profile(x,z,b,[[0,.25*s,.25*s],[.026*s,.287*s,.299*s],[.378*s,.384*s,.384*s],[.429*s,.373*s,.373*s]],
      0xb5a487,{n:12,rounded:false});
    round(x,z,b+.429*s,.164*s,.01*s,darkwood,12);
    for(let i=0;i<23;i++){
      const a=i*2.399,r=.159+.396*random(),d=Math.sin(a),t=Math.cos(a);
      const point=(k,h,w=0)=>vertex(x+s*(r*d*k+t*w),b+h*s,z+s*(r*t*k-d*w));
      const high=.599+random()*.561;
      const base=point(.12,.383),end=point(1,high-.04),ridge=point(.734,high+.031);
      rod([x,b+.394*s,z],[x+.33*s*d*r,b+s*high*.707,z+.33*t*s*r],.0047*s,0x5c7046,4);
      for(const sign of [-1,1]){
        const spread=sign*(.026+.067*random());
        patch(sign===1?0x52643b:0x75824a,[base,point(.531,high*.862,spread),end,ridge],
          d*.464+sign*.427*t,.69,t*.464-sign*.427*d);
      }
    }
  }
  function globe(x,z,h,r,m){
    const [u,t]=A.P(x,z);
    K.dome({x:u,z:t,y:A.y+h,rx:r,ry:r,rz:r,seg:10,rings:4,hemi:false,mat:m});
  }
  function dining(x,z,width){
    const top=second?walnut:0x393230;
    box(x,z,.017,width+2.253,5.099,.014,'jwLoungeRug');
    shade(x,z,3.847,1.689,0,.043);
    solidBox(x,z,.697,width,1.647,.087,top);
    for(const k of [-1,1]){
      box(x+k*width*.317,z,.033,.133,1.263,.68,0x302824);
      box(x+k*width*.317,z,.044,.176,1.302,.078,bronze);
      for(let i=-2;i<=2;i++){
        const a=x+i*width*.191;
        barrel(a,z+k*1.222,k>0?pi:0,second?0xc1aa91:0xd3c2a9,{size:.982,back:.957});
        round(a,z+k*.548,.788,.166,.019,cream,12);
        round(a,z+k*.548,.807,.119,.015,snow,11);
        box(a,z+k*.56,.829,.141,.182,.013,0xc4ab81);
        box(a-.223,z+k*.543,.795,.013,.217,.016,steel);
        box(a+.216,z+k*.557,.795,.014,.249,.016,steel);
        round(a+.157,z+k*.353,.786,.041,.016,glass,9);
        round(a+.157,z+k*.353,.798,.007,.116,glass,7);
        profile(a+.157,z+k*.353,.908,[[0,.035,.035],[.045,.089,.089],[.106,.099,.099]],
          glass,{n:8,rounded:false});
      }
    }
    fern(x,z,.793,.771);
    // Branching suspension fixture seen over the dark dining table.
    for(const side of [-1,1]){
      round(x+side*1.021,z,2.951,.013,3.531,black,6);
      rod([x+side*1.021,2.997,z],[x+side*1.566,2.608,z],.021,bronze);
      rod([x+side*1.571,2.608,z],[x+side*2.057,2.608,z],.019,bronze);
      for(const s of [-1,1]){
        rod([x+side*1.566,2.608,z],[x+side*1.566,2.273,z+s*.391],.018,bronze);
        globe(x+side*1.566,z+s*.391,2.222,.117,pearl);
        rod([x+side*.409,2.875,z],[x+side*.409,2.367,z+s*.403],.021,bronze);
        globe(x+side*.409,z+s*.409,2.309,.138,soft);
      }
      globe(x+side*2.121,z,2.608,.119,pearl);
    }
    rod([x-1.121,2.894,z],[x+1.121,2.894,z],.023,black);
  }
  function sitting(x,z){
    const tint=second?0xd8c2aa:0xd8cbbc;
    const rug=second?'jwSilkRunner':{tex:'jwLoungeRug',color:0xe9d8c4};
    box(x,z,.024,8.516,6.368,.023,rug);
    for(const s of [-1,1])box(x+s*4.117,z,.047,.034,6.066,.006,sand);
    // A cream L-shaped lounge with receding piping and a chaise long enough
    // to span two modules. Overlap only at the seam between the cushions.
    const a=x-1.754;
    for(let i=0;i<4;i++){
      const u=a+i*1.136,d=i===0?2.194:1.12,v=z-1.909+d*.5;
      shade(u,v,.884,d*.7,0,.066);
      solidBox(u,v,.082,1.092,d-.071,.243,0xa29384);
      profile(u,v,.307,[[0,1.093,d-.063],[.131,1.139,d-.012],[.204,1.081,d-.091]],tint,{n:12});
      profile(u,z-1.797,.338,[[0,1.138,.322],[.403,1.154,.288,0,-.072],[.513,1.061,.253,0,-.094]],
        tint,{n:12});
      const q=(i%2?.121:-.131);
      profile(u+.046,z-1.431,.49,[[0,.928,.298],[.156,.973,.317,0,-.07],[.396,.831,.177,0,-.168],
        [.483,.682,.139,0,-.225]],i%3?cream:0xbaa089,{n:12,r:q});
    }
    for(const s of [-1,1]){
      profile(x+2.239*s,z-1.374,.369,[[0,.287,1.128],[.339,.309,1.13],[.378,.273,1.021]],tint,{n:10});
      barrel(x+s*.726,z+1.653,pi+s*.237,0xb7aa99,{size:1.237,back:.844});
      profile(x+s*2.781,z-.849,.061,[[0,.469,.468],[.043,.531,.531],[.218,.397,.397],
        [.278,.311,.311],[.373,.41,.41],[.506,.467,.467]],warmWood,{rounded:false,n:14});
    }
    solidBox(x+.372,z+.113,.243,2.422,1.094,.139,slate);
    box(x+.372,z+.113,.054,2.017,.873,.208,warmWood);
    for(let i=0;i<4;i++){
      box(x+.989,z+.193,.387+i*.024,.366,.271,.022,i%2?sand:0x693f34,.113*i);
    }
    fern(x+.087,z+.137,.394,.737);
  }
  function island(x,z){
    const top=second?stone:slate;
    solidBox(x,z,.176,4.063,1.018,.726,warmWood);
    box(x,z,.891,4.201,1.228,.094,top);
    for(let i=-2;i<=2;i++){
      const u=x+i*.801;
      box(u,z+.528,.213,.776,.043,.632,second?0x836047:0x594a43);
      box(u,z+.561,.752,.234,.032,.021,bronze);
    }
    for(let i=-1;i<=1;i++){
      barrel(x+i*1.193,z+1.069,pi,0x9c826e,{size:.937});
      round(x+i*1.193,z+.284,.996,.13,.011,cream,11);
      round(x+i*1.193,z+.284,1.009,.071,.077,linen,9);
    }
    fern(x+1.634,z-.129,.995,.649);
    for(const k of [-1,1]){
      const u=x+k*1.216;
      round(u,z,2.188,.016,1.064,bronze,6);
      profile(u,z,1.859,[[0,.383,.383],[.118,.366,.366],[.311,.068,.068]],brassTint,{rounded:false,n:12});
      round(u,z,1.849,.155,.024,pearl,10);
    }
  }
  function trimWindows(lo,hi,side){
    for(let i=0;i<9;i++){
      const z=lo+(hi-lo)*i/8;
      const x=side<0?-7.739:15.765;
      box(x,z,.018,.131,.084,upper?3.16:6.641,0x27282b);
    }
    const x=side<0?-7.651:15.666;
    box(x,(lo+hi)/2,.019,.27,hi-lo,.316,0x353032);
  }
  if(upper){
    cornice(10.88,v(48.764),9.591,17.896,3.071);
    box(10.863,v(50.142),.022,8.268,7.401,.019,'jwLoungeRug');
    const bedX=11.273;
    bed(bedX,v(50.988),2.204,pi,true);
    for(const k of [-1,1]){
      nightstand(bedX+k*1.681,v(51.789),pi);
      box(bedX+2.159*k,v(52.314),.131,.191,.131,2.727,brassTint);
    }
    box(bedX,v(52.408),.078,4.841,.166,2.861,0x624e42);
    for(let j=-10;j<=10;j++)box(bedX+.196*j,v(52.305),.132,.038,.073,2.626,j%3?0x93745c:0xbdaa8e);
    box(bedX,v(52.237),2.722,4.791,.094,.067,soft);
    wardrobe(11.362,v(57.389),6.084);
    caseAt(13.164,v(56.667),.731,0x744337);
    caseAt(13.731,v(56.447),.342,0x574945,.637);
    // A shallow chest and an artwork soften the back of the bed in the
    // dressing aisle. Keep a continuous path between the two sides.
    landscape(11.243,v(52.552),0,1.193,3.489,1.298,second?0:2);
    solidBox(11.273,v(52.809),.179,4.297,.421,.567,warmWood);
    box(11.273,v(52.814),.738,4.329,.472,.066,stone);
    for(let i=-2;i<=2;i++){
      const x=11.273+i*.859;
      box(x,v(53.024),.206,.841,.031,.508,0x7f6250);
      box(x,v(53.059),.617,.231,.049,.022,bronze);
    }
    fern(12.671,v(52.842),.807,.618);
    lamp(9.837,v(52.814),.805,.642);
    box(11.241,v(46.351),.108,3.837,.174,2.791,warmWood);
    television(11.242,v(46.469),1.931,0,1.101);
    solidBox(11.268,v(46.647),.121,3.56,.472,.421,0x453831);
    box(11.268,v(46.646),.521,3.681,.591,.062,slate);
    fern(9.869,v(46.613),.601,.592);
    chaise(15.086,v(50.173),3.68,-pi/2);
    writing(14.796,v(53.939),1);
    barrel(14.836,v(54.784),pi-.06,0x837064);
    // White rectangular tub looks out through the tower's real window
    // bands. Adjacent dark cabinet and double vanity match the architect's
    // wide upper-room photo; no arbitrary mirror portal or extra floor.
    box(12.619,v(42.947),.026,6.296,6.138,.023,slate);
    box(12.214,v(40.029),.056,6.408,.126,2.921,stone);
    tub(15.016,v(43.066),2.673,1.095,-pi/2,true);
    vanity(12.173,v(40.496),3.576,0,true,true);
    shower(9.713,v(41.547),1.331,2.531,0);
    wc(10.409,v(45.48),pi);
    box(9.512,v(44.138),.074,.056,3.595,2.737,glass);
    box(9.512,v(44.104),2.752,.083,3.667,.061,black);
    fern(14.86,v(45.327),.067,.862);
    sofa(7.281,v(42.718),pi/2,3.021,0x9a8876);
    lamp(8.114,v(41.251),.632);
    round(8.114,v(41.251),.053,.217,.587,slate,11);
    for(const x of [6.064,6.13]){
      box(x,v(47.602),1.108,.033,15.662,.043,bronze);
    }
    return;
  }
  cornice(-.942,v(48.764),13.463,17.91,6.564);
  cornice(10.979,v(48.76),9.566,17.876,3.169);
  trimWindows(v(39.911),v(57.51),-1);
  trimWindows(v(39.911),v(57.51),1);
  const endZ=v(second?39.868:57.622);
  for(let j=0;j<12;j++)box(-7.637+j*2.113,endZ,.017,.077,.129,6.594,black);
  box(4.039,endZ,.017,23.428,.162,.271,0x352f2e);
  box(6.028,v(47.59),3.291,.172,15.836,.374,0x4b3b32);
  box(5.929,v(47.617),3.391,.038,15.833,.048,soft);
  // Kitchen wall and a white stone pier separating the salon from dining.
  solidBox(-4.421,v(47.835),.021,.71,.693,6.554,stone);
  box(-4.418,v(47.843),6.391,.762,.753,.058,soft);
  for(let j=0;j<7;j++){
    const z=v(41.991+j*2.315);
    solidBox(15.236,z,.078,.786,2.292,2.828,warmWood);
    box(14.792,z,.198,.117,2.223,2.608,j%2?0x614d42:0x463932);
    box(14.711,z,.844,.05,.099,.41,bronze);
  }
  minibar(14.48,v(47.012),-pi/2);
  island(10.258,v(44.586));
  for(const [i,z]of [49.023,52.714].entries()){
    sofa(6.547,v(z),pi/2,2.971,i?0x756458:0x9b8071);
    round(8.939,v(z),.039,.156,.401,bronze,9);
    round(8.939,v(z),.414,.394,.054,slate,14);
    lamp(8.939,v(z),.469,.482);
  }
  box(10.236,v(50.899),.024,6.391,7.203,.016,'jwSilkRunner');
  solidBox(10.499,v(50.943),.307,1.528,2.097,.079,stone);
  box(10.499,v(50.943),.057,1.073,1.542,.251,warmWood);
  for(let i=0;i<5;i++)box(10.146,v(50.458),.389+i*.027,.361,.251,.026,i%2?cream:bronze,.161*i);
  fern(10.499,v(51.511),.388,.71);
  barrel(12.037,v(49.546),-1.129,0xb39f87,{size:1.172});
  barrel(12.931,v(52.742),-1.663,0xc6af93,{size:1.17});
  fern(14.074,v(54.362),.069,1.359);
  dining(-1.989,v(43.987),5.438);
  sitting(-2.861,v(51.946));
  fern(-6.65,v(47.811),.094,1.414);
  fern(-6.661,v(54.682),.081,1.638);
  caseAt(5.567,v(44.74),-.386,0x61514a);
  caseAt(5.281,v(44.163),-.161,0x564d48,.596);
  if(!second){
    box(.216,39.674,.038,5.591,.213,6.402,warmWood);
    landscape(.181,39.856,0,1.058,4.829,2.395,2);
    for(const k of [-1,1]){
      const x=4.152+k*.887;
      box(x,39.544,.046,.119,.416,2.603,warmWood);
      box(x,39.817,.047,.053,.074,2.541,gold);
    }
    box(4.145,39.639,2.515,1.907,.368,.153,warmWood);
    box(-2.329,39.925,.073,4.319,.341,.851,walnut);
    fern(-3.683,39.956,.926,.88);
  }
  // Finish the existing stair cheek in oak, with a thin bronze nosing.
  for(const s of [-1,1]){
    const z=v(56.6)+.751*s;
    for(let i=0;i<24;i++){
      const x=-1.991+i*.3327,u=x+.331;
      const h=a=>(a+2)*3.6/8;
      const pt=(a,t)=>vertex(a,t,z);
      patch(i%3===0?0x675347:0x705748,[pt(x,.014),pt(u,.014),pt(u,h(u)),pt(x,h(x))],0,0,s);
      rod([x,h(x),z],[u,h(u),z],.023,brassTint,5);
    }
  }
  if(!second){
    // Dead side of the arrival hall. Leave the closed B entrance and the
    // door to A unaltered, with an uninterrupted approach from the lift.
    cornice(5.951,31.849,5.579,14.848,3.25);
    box(5.931,31.843,.017,5.517,14.828,.014,stone);
    for(let j=0;j<8;j++){
      const z=25.296+j*1.858;
      box(3.111,z,.029,.089,1.833,3.149,walnut);
      box(3.179,z,.277,.058,1.681,2.476,0x8c704f);
      box(3.242,z,.468,.036,1.562,2.1,0xb79875);
    }
    landscape(3.283,31.861,pi/2,.733,2.897,1.619,1);
    solidBox(3.483,31.906,.156,.412,3.362,.584,warmWood);
    box(3.483,31.911,.716,.414,3.422,.058,stone);
    lamp(3.494,32.925,.793,.694);
    fern(3.512,30.967,.787,.661);
    sign('P E N T H O U S E',3.316,35.871,1.645,1.401,.293,'E',null,'#eddfb6');
    for(const z of [24.444,39.266]){
      for(const x of [5.536,6.816,8.075]){
        box(x,z,.016,1.262,.116,3.121,walnut);
        box(x,z,.189,1.16,.16,2.746,warmWood);
      }
    }
  }
}
