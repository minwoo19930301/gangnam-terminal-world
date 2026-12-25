import {bayFrame,bronze,brushed,opal,cafeCup,brickArch,bagel,contact,leafSpray} from './_familleCraft.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
const walnut = 0x634431;
const oak = 0xb98451;
const porcelain = 0xf5efe5;
const iron = 0x302e2b;
const metal = 0xabaead;

// These are the existing case, countertop and pickup heights used by buildFourb.
export function registerFourbCounter(K,s,angle,ground,floorY) {
  const cz=s.d*.77;
  const onSurface=(x,z,y)=>{
    const [wx,wz]=s.point(x,z);
    return [wx,floorY+y,wz];
  };
  for(const [label,shape,xs] of [
    ['플레인 베이글','bagel',[-2.53,-2.32]],
    ['잠봉뵈르 베이글 샌드위치','bagelsandwich',[-1.91,-1.67]],
    ['광화문 라떼','coffee',[.93]],
  ]) {
    displayGoods(K,{name:'포비 · '+label,shape,angle,ground,floorY,
      positions:xs.map(x=>onSurface(x,cz-.39,1.068))});
  }
  // The barista stands behind the machine. The player speaks from the open aisle.
  const [x,z]=s.point(1.02,cz-1.03);
  K.interact({place:'famille',shop:'포비',floor:'1F',x,y:floorY,z,r:1.8,label:'포비 · 직원에게 상품 문의'});
  // Keep the arrival within speaking distance as the counter moves.
  const [ax,az] = s.point(1.02,cz-1.6);
  return { x:ax, y:floorY, z:az, yaw:Math.atan2(ax-x,az-z) };
}

// A white oak bar set into the shallow red voussoir arch in the operator's
// FOURB photograph. The counter, dish pass and central café table deliberately
// keep their registered coordinates for speech, delivery and wayfinding.
export function buildFourb(K,s,{floorY,yaw,beam,finish}) {
  const cz=s.d*.77, counterX=-.52, counterW=s.w*.70,front=cz-.51;
  const f=bayFrame(K,...s.point(0,cz),floorY,yaw);
  const arch=bayFrame(K,...s.point(counterX,front),floorY,yaw);
  const {box,disk,sign}=f;
  const counterWood={tex:'wood',color:0xb58660};
  const span=counterW+.14, back=-1.72;
  const plaster=0xefe6d8;
  brickArch(K,arch,{span,spring:2.3,crown:3.38,top:4.05,depth:.53,pier:.32});
  arch.box(0,0,4.12,span+.68,.55,.16,bronze);
  arch.box(0,.178,4.29,span+.71,.38,.095,finish.reeds);
  arch.box(0,.356,4.122,span+.63,.059,.022,opal);
  // Three pale painted casings enclose the coffee prep. The eastern return
  // stops short of the back wall to leave the existing staff entrance open.
  box(counterX,back-.04,0,counterW+.48,.2,4.19,plaster,true);
  const left=counterX-span/2-.15,right=counterX+span/2+.15;
  box(left,-.59,0,.284,2.18,4.19,plaster,true);
  box(right,.082,0,.264,.629,4.18,plaster,true);
  box(right,-1.57,0,.261,.28,4.18,plaster,true);
  box(right,-.835,2.165,.26,1.22,2.02,plaster);
  box(counterX,-.574,4.159,counterW+1.21,2.534,.16,plaster);
  // Standing-height counter and a recessed foot rail.
  box(counterX,0,0,counterW-.087,.872,.134,iron,true);
  box(counterX,0,.134,counterW,.96,.876,finish.reeds,true);
  box(counterX,0,1.01,counterW+.065,1.01,.058,finish.limestone);
  box(counterX,.467,.988,counterW-.028,.049,.021,opal);
  box(counterX,-1.39,0,counterW,.5,.892,counterWood,true);
  box(counterX,-1.39,.893,counterW+.019,.54,.063,finish.limestone);
  for(const y of [1.51,1.905,2.334]){
    box(counterX,-1.511,y,4.94,.252,.055,walnut);
    box(counterX,-1.416,y-.012,4.798,.034,.017,opal);
    for(const x of [-2.69,-.95,1.15])box(x,-1.55,y-.08,.049,.126,.085,bronze);
  }
  for(let row=0;row<3;row++)for(let i=0;i<12;i++){
    const x=-2.635+.357*i,y=[1.565,1.96,2.389][row];
    if(i===6||i===9)continue;
    if(row===1){
      disk(x,-1.468,y,.065,.19,porcelain,8);
      disk(x,-1.468,y+.19,.068,.025,bronze,8);
    }else{
      const finish=[0xb99071,0xd7c1aa,0x754036,0xc59771,0xeaddc4][(i+row*3)%5];
      box(x,-1.486,y,.16,.11,.208,finish);
      box(x,-1.486,y+.204,.16,.05,.048,finish);
      box(x,-1.424,y+.063,.111,.008,.085,porcelain);
    }
  }
  const pierX=s.w*.39;
  box(pierX,.514,0,1.42,.526,4.23,finish.limestone,true);
  box(pierX,.511,4.211,1.471,.575,.1,bronze);
  const icon=K.texture('fourbArch',192,256,(g,w,h)=>{
    g.fillStyle='#e6ded1';g.fillRect(0,0,w,h);
    g.fillStyle='#ad7048';g.fillRect(11,110,170,146);
    g.fillStyle='#bc3430';g.beginPath();g.moveTo(11,184);g.lineTo(11,91);
    g.arc(96,91,85,Math.PI,Math.PI*2);g.lineTo(181,184);
    g.quadraticCurveTo(96,128,11,184);g.fill();
  });
  f.face(icon,pierX,.785,.085,1.363,1.848);
  sign('FOURB',pierX,.795,1.267,1.07,.27);
  sign('강남점',pierX,.795,.415,.741,.132);
  // Suspension rods and individually backlit lettering.
  for(const dx of [-1.033,1.033])arch.box(dx,.11,2.941,.014,.014,.32,brushed);
  arch.box(0,.132,2.952,2.519,.046,.034,brushed);
  for(let i=0;i<5;i++){
    const u=(i-2)*.472;
    arch.sign('FOURB'[i],u,.156,2.753,.44,.497,'#694c34',{pxPerM:210});
    arch.sign('FOURB'[i],u,.181,2.77,.437,.495,'#fff8ef',{pxPerM:210});
  }
  // A narrow penumbra along the track and lowered task lamps.
  box(counterX,-.725,3.99,5.11,.079,.089,iron);
  for(const x of [-2.61,-1.45,-.159,1.085]){
    disk(x,-.72,3.66,.018,.388,iron,8);
    disk(x,-.72,3.48,.108,.209,porcelain);
    disk(x,-.72,3.463,.09,.019,opal);
  }
  // Equipment and display are sized to the existing GLB shopping goods.
  box(-.472,-.04,1.068,.828,.48,.074,iron);
  box(-.472,-.137,1.14,.83,.287,.317,metal);
  box(-.472,-.049,1.397,.848,.492,.089,brushed);
  for(const x of [-.732,-.469,-.204]){
    disk(x,.089,1.326,.054,.073,iron);
    cafeCup(f,x,.119,1.144);
    disk(x,-.07,1.48,.048,.14,porcelain);
  }
  for(const x of [.267,.544]){
    disk(x,-.101,1.068,.086,.218,0x41403b);
    disk(x,-.101,1.286,.105,.162,0x684734);
    disk(x,-.101,1.448,.112,.025,iron);
  }
  const cx=-1.942;
  box(cx,-.054,1.068,1.828,.652,.028,walnut);
  for(const x of [cx-.901,cx+.901])for(const v of [-.366,.26])
    box(x,v,1.085,.024,.023,.573,brushed);
  for(const h of [1.363,1.637]){
    box(cx,-.052,h,1.823,.646,.018,'glass');
    box(cx,.232,h-.031,1.795,.023,.027,opal);
  }
  f.face('glass',cx,.262,1.091,1.80,.546);
  for(let k=0;k<10;k++){
    const u=cx-.688+(k%5)*.344,h=k>4?1.384:1.096;
    box(u,-.103,h,.271,.285,.016,k%2?0xd7b68d:0xd2c1a1);
    bagel(K,f,u,-.093,h+.016,.098,[0xc6854a,0x9d5927,0xbb884b][k%3]);
    box(u,.101,h,.194,.029,.101,porcelain);
    if(k<5)sign(k%2?'크랜베리':'플레인',u,.124,h+.064,.171,.042,'#563727',{pxPerM:280});
  }
  // A two-sided register with a small order screen and a cable recess.
  box(1.537,0,1.068,.364,.331,.056,iron);
  box(1.537,-.04,1.123,.059,.08,.165,brushed);
  box(1.537,.022,1.234,.423,.098,.252,iron);
  sign('주문',1.537,.08,1.367,.316,.119);
  s.person(1.00,cz+.831,-1,{outfit:'shirt',shirt:0x414c46});
  // Communal table, hand-thrown vase and a loose spray of leaves.
  const r=Math.min(s.w*.15,s.d*.16,1.30),tz=s.d*.4,v=cz-tz;
  disk(0,v,0,r*.258,.073,bronze,20);
  disk(0,v,.072,r*.179,.665,walnut,20);
  disk(0,v,.72,r,.075,counterWood,28);
  disk(0,v,.795,.101,.31,0xd5cdb6);
  disk(0,v,1.097,.075,.024,porcelain);
  leafSpray(K,f,beam,0,v,1.101,.815);
  contact(K,f,0,v,3.407,3.054);
  contact(K,f,counterX,.24,6.18,1.24);
  for(const u of [-2.694,2.694])contact(K,f,u,v,1.519,2.028);
  for(const dir of [-1,1])s.seat(0,tz+dir*(r+.26),-dir,oak);
  for(const side of [-1,1]){
    const x=side*s.w*.36;
    s.table(x,tz,.78,.64,oak);
    s.seat(x,tz-.52,1,oak);s.seat(x,tz+.52,-1,oak);
    cafeCup(f,x+.18,v+.079,.775);
    cafeCup(f,.38*side,v+.76*side,.795,true);
  }
}
