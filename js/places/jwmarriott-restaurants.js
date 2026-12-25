// Dining room furniture uses a second local frame after the shell is fitted.
// The kitchen aisles and egress openings are independent of the table grid.
import {diningFurniture} from './jwmarriott-seating.js';
import {furniture as tamayuraSeats} from '../../assets/models/tamayura/layout.js';

const bronze={tex:'metal',color:0x9f784a},aged=0x6f5541;
const champagne={tex:'metal',color:0xceac71};
const glow={tex:'emit',color:0xffe4b2},charcoal=0x312623;
const cream=0xe9deca,walnut='jwWalnut';
const guest=[
  ['suit',1.731,0x42545d],['cardigan',1.659,0xb97a60],['knit',1.686,0x735248],
  ['stripe',1.708,0x4f6873],['shirt',1.685,0xaca89c],['coat',1.774,0x594443],
  ['suit',1.689,0x373847],['cardigan',1.703,0x7a7755],['knit',1.593,0xd8b9a4],
  ['shirt',1.763,0x526476],['stripe',1.674,0x7c4845],['shirt',1.728,0xc5cbd5]
];

function room(K,A){
  const {B,CY,MAN,R,y,P}=A;
  const seats=diningFurniture(K,A);
  const box=(u,v,h,w,d,t,mat,r=0,solid=false)=>B({u,v,y:y+h,w,d,h:t,r,mat,solid});
  const pot=(x,z,h,r,t,mat,seg=10)=>CY(x,z,y+h,r,t,mat,{seg,solid:false});
  const staff=(x,z,r,t=0)=>MAN(x,z,y+.014,{rotY:R+r,shirt:t?0x514339:0xece6d9,
    h:t?1.673:1.762,outfit:t?'suit':'shirt',pants:0x302b2e});
  function lantern(x,z,h,top=5.1){
    pot(x,z,h+.37,.021,top-.37-h,aged,6);
    pot(x,z,h+.346,.109,.051,bronze);
    pot(x,z,h,.184,.361,0xeecb96,12);
    pot(x,z,h-.009,.149,.011,glow,12);
    for(const th of [0,.331])pot(x,z,h+th,.188,.031,bronze,12);
    for(let k=0;k<6;k++)pot(x+.184*Math.sin(1.0472*k),z+.184*Math.cos(1.0472*k),h,.008,.336,champagne,4);
  }
  // A warm falloff on the wall reveals real panel depths at grazing angles.
  function panels(x,z,count,width,r,pale=false,lo=0,top=5.12){
    const s=Math.sin(r),c=Math.cos(r);
    const panel=(offset,d,h,w,l,t,m)=>box(x+offset*c+d*s,z-offset*s+d*c,h,w,l,t,m,r);
    for(let j=0;j<count;j++){
      const mid=(j-(count-1)/2)*width;
      panel(mid,0,lo,width-.014,.059,top-lo,pale?0xd7c5ac:walnut);
      panel(mid-width*.5,.037,lo,.021,.081,top-lo,bronze);
      panel(mid,.031,lo+.521,width-.18,.042,top-lo-.943,pale?0xe8d8c4:0x48342c);
      for(const sgn of [-1,1])panel(mid+(width*.5-.123)*sgn,.061,lo+.558,.011,.015,top-lo-1.014,champagne);
      const pts=[[-1,top-.391],[1,top-.391],[1,lo+.734],[-1,lo+.734]].map(([a,h])=>{
        const offset=mid+a*(width*.5-.09);
        const [px,pz]=P(x+offset*c+s*.073,z-offset*s+c*.073);
        return [px,y+h,pz];
      });
      const [nx,nz]=P(x+s,z+c),[a,b]=P(x,z);
      K.quad('jwPanelWarm',pts,[nx-a,0,nz-b],[[0,1],[1,1],[1,0],[0,0]]);
    }
    panel(0,.034,top-.36,width*count,.173,.16,bronze);
    panel(0,.093,top-.39,width*count,.079,.038,glow);
    panel(0,.058,.136+lo,width*count,.114,.052,aged);
  }
  function ceiling(x,z,w,d,offset=4.744){
    box(x,z,offset,w,d,.193,0xe2d9c9);
    box(x,z,offset-.112,w-.621,d-.621,.135,0x6e5542);
    box(x,z,offset-.156,w-.811,d-.811,.105,0xefdfce);
    for(const s of [-1,1]){
      box(x+s*(w*.5-.402),z,offset-.17,.023,d-.861,.047,glow);
      box(x,z+s*(d*.5-.432),offset-.17,w-.782,.027,.047,glow);
    }
    const n=Math.floor(w/2.767),m=Math.floor(d/2.926);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=x+w*((i+.5)/n-.5),b=z+d*((j+.5)/m-.5);
      pot(a,b,offset-.188,.089,.041,charcoal,7);
      pot(a,b,offset-.193,.049,.016,glow,7);
    }
  }
  return {...seats,box,pot,staff,lantern,panels,ceiling};
}

export function flavors(K,A){
  const {visitor,barrel,sofa,round,rectTable,service,staff,lantern,panels,box,pot}=room(K,A);
  const pi=Math.PI;
  // North-facing screen and a banquette with individually laid tables. Leave
  // the main east/west centre line and the return around the pier unobstructed.
  for(const [index,x] of [-28.421,-20.479].entries()){
    sofa(x,12.706,0,7.117,index?0x825243:0x8c6150);
    for(let i=0;i<4;i++){
      const a=x+(i-1.5)*1.691;
      rectTable(a,13.482,0,1.053,.829);
      barrel(a,14.238,pi+.067*Math.sin(a),0xaf7956);
      if(i===index+1){
        visitor(a,14.238,pi,...guest[1+4*index]);
        visitor(a,12.767,.015,...guest[4*index]);
      }
    }
    for(const a of [-2.489,0,2.489])lantern(x+a,13.482,2.18+.105*Math.abs(a));
  }
  // Warm the ceiling bulkhead instead of letting the exterior show
  // through the west-facing slats. Shallow trims sit between the blades.
  box(-33.022,19.468,.016,.073,14.323,5.116,0x593931);
  for(const z of [14.027,16.704,19.381,22.058,24.735]){
    box(-32.816,z,.062,.059,2.313,4.924,0x442f29);
    box(-32.764,z,.477,.096,1.828,3.761,0x754733);
    box(-32.711,z,.566,.042,1.677,3.572,0x583329);
    for(const dir of [-1,1])box(-32.668,z+.76*dir,.653,.042,.023,3.374,champagne);
    for(const h of [.631,4.037])box(-32.667,z,h,.041,1.542,.027,champagne);
    box(-32.628,z,3.959,.083,1.446,.037,glow);
  }
  panels(-15.635,23.255,4,1.692,-pi*.5);
  panels(-20.971,41.539,6,1.712,pi);
  panels(-15.635,37.672,4,1.817,-pi*.5);
  const parties={1:[guest[8],guest[9]],4:[null,null,guest[2]],6:[null,guest[0],null,guest[7]],
    8:[guest[5],null,guest[3]],10:[null,guest[10]],13:[guest[11],null,guest[1]],
    15:[guest[4],guest[7]],17:[null,guest[8],null,guest[0]],20:[guest[3],guest[2]],23:[guest[6]],26:[null,guest[1]]};
  let i=0;
  for(const z of [16.483,21.322,24.213]){
    for(const x of [-31.714,-28.587,-25.482,-22.573,-18.266]){
      if(z===21.322&&x===-22.573)continue; // structural pier
      const byBuffet=x===-31.714&&z>18, two=z===16.483||byBuffet;
      round(x,z,i,{two,spin:byBuffet?0:two?pi/2:.066*Math.sin(13*i),guest:parties[i]});
      i++;
    }
  }
  service(-22.822,19.894,pi);
  service(-16.201,25.87,-pi*.5);
  staff(-21.891,19.881,.74,1);
  // A straight route through the screens to the wine cabinet and the
  // entrance at v=32. The retained stemware service occupies the rear west wall.
  for(const z of [28.108,31.012,33.956,37.537,40.047]){
    for(const x of [-25.209,-22.492,-18.412]){
      if(x===-18.412&&z===31.012)continue;
      const two=z>37;
      round(x,z,i,{two,spin:two?pi/2:.143*Math.cos(2*i),guest:parties[i],color:i%2?0x9d6950:0x865140});
      if((z===28.108||z===37.537)&&x!==-22.492)lantern(x,z,2.373,4.91);
      i++;
    }
  }
  for(const v of [23.307,29.401]){
    const x=v===29.401?-20.318:-28.16;
    for(const sign of [-1,1])box(x+sign*.63,v,4.996,.022,3.53,.08,bronze);
  }
  // The 5-tier cabinet used to overlap the second opening at v=32.
  // Keep all 100 bottles on the solid stretch ending just before the jamb.
  const cabinet=-15.811,mid=28.266;
  box(cabinet,mid,.012,.345,3.768,2.564,walnut,0,true);
  box(cabinet-.187,mid,.095,.011,3.641,2.282,0x302525);
  for(let row=0;row<5;row++){
    const h=.223+row*.439;
    box(cabinet-.275,mid,h-.033,.197,3.614,.038,champagne);
    box(cabinet-.271,mid,h-.045,.149,3.599,.013,glow);
    for(let i=0;i<20;i++){
      const a=cabinet-.269,z=mid+(i-9.5)*.178,colour=(row+i)%3===0?0x522e2b:0x324234;
      pot(a,z,h,.047,.174,colour,7);
      pot(a,z,h+.176,.046,.099,(row+i)%4?0xe2d1ad:0x905a55,7);
      pot(a,z,h+.274,.042,.028,colour,7);
      pot(a,z,h+.296,.021,.072,colour,6);
      pot(a,z,h+.367,.022,.024,bronze,6);
    }
  }
  for(let j=-2;j<=2;j++)box(cabinet-.385,mid+j*.904,.104,.031,.026,2.259,bronze);
  box(cabinet-.387,mid,.119,.012,3.604,2.198,{tex:'glass',color:0xccbda1});
  staff(-17.156,31.237,-1.893,1);
}

export function cafe(K,A){
  const {visitor,barrel,sofa,round,rectTable,service,staff,lantern,panels,box,pot,ceiling}=room(K,A);
  ceiling(-25.013,6.042,15.765,11.684);
  panels(-24.482,.139,8,1.807,0,true);
  panels(-23.994,11.807,7,1.876,Math.PI);
  panels(-32.952,5.92,5,2.046,Math.PI/2);
  // Baristas, bread case and a banquette in the guest seating bay.
  for(const side of [-1,1]){
    const z=6+side*5.114,r=side===1?Math.PI:0;
    sofa(-23.758,z,r,10.568,side===1?0x785148:0x936348);
    for(let i=-2;i<=2;i++){
      const x=-23.758+i*2.091;
      rectTable(x,z-.804*side,r,.977,.823,true);
      barrel(x,z-1.612*side,r+Math.PI,0xb99074);
      if(i===side){
        visitor(x,z-.033*side,r,...guest[side+2]);
        visitor(x,z-1.612*side,r+Math.PI,...guest[side+6]);
      }
      if(i%2===0)lantern(x,z-side*.804,2.447);
    }
  }
  for(const z of [4.188,7.868])for(const [i,x] of [-27.712,-24.303,-20.68].entries()){
    round(x,z,i,{two:true,spin:Math.PI/2,top:'jwDarkMarble',guest:i===1&&z<5?[guest[8],guest[9]]:[]});
  }
  for(const s of [-1,1])service(-30.154,6+s*4.748,Math.PI/2);
  staff(-32.381,5.603,Math.PI/2);
  staff(-32.352,8.252,1.471,1);
  for(let i=-2;i<=2;i++){
    const z=6+i*1.339;
    lantern(-31.571,z,2.095);
    box(-31.538,z,1.049,.644,1.17,.023,0xcab892);
    for(let row=-1;row<=1;row++)for(let j=-2;j<=2;j++){
      const x=-31.552+row*.158,q=z+j*.186;
      const [px,pz]=A.P(x,q);
      K.dome({x:px,z:pz,y:A.y+1.081,rx:.071,ry:.058,rz:.079,hemi:true,seg:10,rings:4,
        mat:i===-1?0xb58150:i===2?0x864429:0xde9e5d});
      box(x,q,1.132,.011,.067,.008,cream,.79);
    }
    box(-31.156,z,.821,.029,.471,.121,aged);
    for(const sign of [-1,1])pot(-31.061,z+.531*sign,1.05,.013,.468,bronze,6);
  }
}

export function patisserie(K,A){
  const {visitor,barrel,sofa,round,rectTable,staff,lantern,panels,box,pot,ceiling}=room(K,A);
  ceiling(-5.954,14.74,15.855,22.266,5.049);
  const r=-Math.PI/2;
  panels(.907,14.716,9,2.319,r,true,2.42);
  panels(-5.918,25.846,8,1.927,Math.PI,true);
  panels(-4.884,3.676,6,1.741,0,true,3.583);
  panels(-12.051,3.661,2,1.808,0,true);
  for(const x of [-4.955,-2.996,-1.034]){
    box(x,6.335,.161,1.911,.126,.769,walnut);
    box(x,6.402,.835,1.831,.027,.042,champagne);
    box(x,6.402,.247,1.831,.027,.029,bronze);
    for(const s of [-1,1])box(x+s*.912,6.401,.223,.022,.018,.639,bronze);
  }
  for(const s of [-1,1])box(-2.971+s*2.067,5.887,3.05,.025,.025,1.966,bronze);
  for(let i=0;i<5;i++){
    const z=9.556+i*3.314;
    round(-5.979,z,i,{two:true,guest:i===1?[guest[0],guest[10]]:i===3?[guest[4]]:[],color:0x965649});
    lantern(-5.979,z,2.317);
    sofa(-.191,z,r,2.849,0xbb9785);
    for(const s of [-1,1]){
      const v=z+s*.687;
      rectTable(-.969,v,r,.973,.822,true);
      barrel(-1.754,v,-r,0x936551);
      if((i===2||i===4)&&s===1){
        visitor(-.181,v,r,...guest[i]);visitor(-1.754,v,-r,...guest[i+3]);
      }
    }
  }
  // The gallery shows a lowered rectangle of slender wood baffles
  // above the main pastry case, with a recessed amber border.
  box(-10.234,17.947,4.623,5.873,12.041,.427,cream);
  for(const side of [-1,1]){
    box(-10.234+side*2.614,17.947,4.592,.076,11.714,.051,glow);
    box(-10.234,17.947+side*5.821,4.592,5.273,.085,.051,glow);
  }
  for(let i=-26;i<=26;i++){
    box(-10.234,17.947+i*.211,4.473,4.913,.117,.154,walnut);
    box(-10.234,17.947+i*.211,4.456,4.868,.107,.022,aged);
  }
  for(let i=0;i<3;i++){
    const z=14.75+3.516*i;
    for(const h of [.099,.884]){
      box(-10.514,z,h,.029,2.778,.041,bronze);
      box(-10.531,z,h+.04,.018,2.762,.014,glow);
    }
    for(const sign of [-1,1])box(-10.534,z+sign*1.349,.109,.036,.034,.801,champagne);
  }
  A.SG('PÂTISSERIE',{u:-10.533,v:14.737,y:A.y+.545,w:1.866,h:.294,f:'W',bg:null,fg:'#ead69b',
    bold:false,font:'Georgia, serif',pxPerM:261});
  // Tea service with a continuous bronze rail and ribbed confectionery boxes.
  box(-3.017,5.962,2.994,5.905,.401,.136,bronze);
  box(-3.017,5.962,2.975,5.851,.345,.041,glow);
  for(let i=-3;i<=3;i++){
    const x=-2.967+i*.738;
    for(let k=0;k<4;k++)pot(x,5.994,1.063+k*.068,.072,.062,k%2?cream:0x918674);
    pot(x+.234,5.998,1.066,.067,.315,aged);
    pot(x+.234,5.998,1.383,.069,.022,champagne);
  }
  for(let i=0;i<24;i++)for(let h=0;h<3;h++){
    const z=4.581+i*.869;
    box(.83,z,.945+h*.5,.187,.644,.262,(i+h)%3===1?0x805d5c:cream);
    box(.719,z,.941+h*.5,.061,.085,.266,champagne);
  }
  // Walnut strips filter the existing north window behind the tea bar.
  for(let k=0;k<41;k++)box(-6.122+k*.153,3.921,.129,.041,.087,3.118,walnut,.219);
  for(const h of [.163,.699,2.861,3.243])box(-3.08,3.976,h,6.19,.134,.072,bronze);
  for(const h of [1.236,1.683,2.122]){
    box(-3.151,4.081,h,5.713,.362,.054,walnut);
    box(-3.11,4.231,h-.021,5.553,.041,.026,glow);
    for(let j=0;j<20;j++){
      const a=-5.642+j*.264;
      pot(a,4.117,h+.061,.079,.236,j%4===0?0x87615b:j%3?0xab987d:0xe5dccc);
      pot(a,4.117,h+.294,.081,.028,bronze);
    }
  }
  staff(-3.147,5.038,.04);
  staff(-9.169,17.782,-1.486,1);
}

export function tamayura(K,A){
  const {barrel,visitor,rectTable,lantern,box,panels,staff}=room(K,A);
  // Occupy the original stools at the installed counter positions. The
  // tableware, brass hood and plate models keep their own near/far swaps.
  const occupants={sushi:[null,3,0,null,null,4,5,null],teppan:[8,9,null,null,null,6],tea:[null,1,2,null,null,7]};
  for(const seat of tamayuraSeats){
    if(seat.key!=='teaChair'&&seat.key!=='chair')continue;
    const occupant=occupants[seat.bar].shift();
    if(occupant==null)continue;
    const {u,v,turn}=seat;
    visitor(u-31,v,turn+.047*Math.cos(v),...guest[occupant]);
  }
  staff(-10.817,52.969,Math.PI+.142);
  potChef(-10.817,52.969);
  function potChef(x,z){
    // A short folded headcloth at the open kitchen, aligned to the fixed
    // cooking pose, clear of the guest seat and plate models.
    A.CY(x,z,A.y+1.704,.112,.054,0xeeece6,{seg:13,solid:false});
    A.CY(x,z,A.y+1.749,.101,.054,0xfaf7ed,{seg:13,solid:false});
  }
  staff(-6.01,45.077,-1.386);
  // Seven enclosed rooms, the private spaces adapted to the retained
  // doors. The central table is offset towards the back of each alcove.
  for(let i=0;i<7;i++){
    const side=i<3,turn=side?Math.PI/2:0;
    const x=side?-.252:[-11.803,-7.805,-3.807,.143][i-3];
    const z=side?[45.353,49.442,53.496][i]:58.158;
    const wide=side?3.724:3.635,ox=side?-3.5:x,oz=side?z:55.5;
    const local=(u,v)=>[x+Math.cos(turn)*u+Math.sin(turn)*v,z-Math.sin(turn)*u+Math.cos(turn)*v];
    const piece=(u,v,b,w,d,h,mat)=>box(...local(u,v),b,w,d,h,mat,turn);
    const along=side?5.252:4.721;
    const center=side?-.454:-.203;
    piece(0,center,3.021,wide+.284,along+.304,.143,0x604837);
    piece(0,center,2.946,wide-.159,along-.207,.099,0xcdb598);
    for(const sign of [-1,1]){
      piece(sign*(wide*.5-.094),center,2.921,.041,along-.248,.032,glow);
      piece(0,center+sign*(along*.5-.152),2.921,wide-.159,.038,.032,glow);
      // The dark cased lintels project slightly beyond the light partitions.
      box(ox+sign*.727*Math.cos(turn),oz-sign*.727*Math.sin(turn),0,.065,.297,2.637,aged,turn);
    }
    box(ox,oz,2.592,1.527,.316,.061,aged,turn);
    panels(...local(0,2.087),3,wide/3,turn+Math.PI,true,.041,2.901);
    for(const d of [-.453,.453]){
      rectTable(...local(d,0),turn,.892,.846);
      for(const s of [-1,1]){
        const [u,v]=local(d,s*.828),r=turn+(s===1?Math.PI:0);
        barrel(u,v,r,0xc9b59b,{size:.95,back:.865});
        if(i===1||i===4&&d<0)visitor(u,v,r,...guest[i+2*s+(d<0?4:6)]);
      }
    }
    lantern(x,z,2.087,2.973);
  }
}
