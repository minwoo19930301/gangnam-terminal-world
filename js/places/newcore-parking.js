// The retail operator lists the three shopping halls. The garage and the
// green roofs can be seen on the old Seoul Institute aerial, but individual
// decks, stalls, service rooms and lighting are fitted to the game envelope.
import { contact } from './newcore-shopfit.js';

const clear={solid:false},panel='nc-pale-panel';
const white=0xf5f3e5,edge=0xc5bfb1,ash=0x626663,coal=0x303533;
const metal={color:0x888d8e,gloss:.42},sand={color:0xd2c5b1,tex:'concrete'};
const sign=0x533e34,gold=0xe8b045,mark=0xf5efd9;
const light={tex:'emit',color:0xfff2d5},aqua=0x437875;
const swatch=[0xdfe0da,0x414a54,0x988474,0x384956,0xe9e7e3,0xd4dbdc,0x798084];

function stripe(F,u,y,v,w,d,shade=mark) {
  F.B(u,y+.013,v,w,.009,d,shade,clear);
}
function curb(F,u,y,v,across=false){
  const piece=(t,h,w,k,d,color)=>F.B(across?u+t:u,y+h,across?v:v+t,across?w:d,k,across?d:w,color,clear);
  piece(0,.025,1.764,.096,.169,coal);
  piece(0,.121,1.708,.027,.132,coal);
  for(const s of [-1,1]){
    piece(s*.473,.147,.279,.009,.144,gold);
    piece(s*.475,.069,.272,.079,.176,gold);
  }
}
function placeCar(F,u,y,v,angle,body,color) {
  const [x,z]=F.P(u,v);
  F.K.vehicle({x,y,z,rotY:F.angle+angle,body,color});
  contact(F,u,y+.029,v,angle?5.403:2.364,angle?2.47:5.328);
}
function booth(F,u,y,v) {
  const {B,S}=F;
  B(u,y,v,2.043,.097,3.32,ash);
  B(u,y+.093,v,1.926,.821,3.211,0xbeb2a3);
  B(u,y+.901,v,1.934,1.307,3.19,0x445e64);
  B(u,y+2.193,v,2.213,.206,3.533,sign);
  B(u,y+2.389,v,2.324,.092,3.58,metal,clear);
  B(u,y+2.193,v-1.811,2.041,.187,.091,white,clear);
  S('주차 안내',u,y+2.284,v-1.873,1.128,.145,null,{fg:'#473b32'});
  B(u,y+.864,v-1.64,2.088,.066,.211,metal,clear);
  for(const s of [-1,0,1]){
    B(u+s*.899,y+.935,v-1.619,.072,1.279,.084,coal,clear);
    if(s!==0)for(let k=-2;k<=2;k++)
      B(u+s*.969,y+.914,v+k*.757,.056,1.263,.067,coal,clear);
  }
  B(u,y+1.88,v,2.029,.068,3.301,coal,clear);
  B(u,y+.309,v-1.651,1.108,.319,.047,sign,clear);
  S('P',u,y+.474,v-1.692,.273,.26);
}

export function garageFacade(F,floors){
  const {B,S,L,W}=F,half=L*.5;
  for(const f of floors){
    const y=f.y;
    for(const a of [-half+.61,-8.197,-4.361,4.361,8.197,half-.61])
      for(const v of [.436,W-.448])B(a,y,v,.613,3.169,.557,sand);
    for(const x of [-half+.24,half-.24]){
      for(let z=4.96;z<W-2.51;z+=5.136)B(x,y,z,.396,3.12,.358,edge,clear);
      B(x,y+.948,W*.5,.613,.143,W-.05,ash,clear);
      B(x,y+2.956,W*.5,.542,.223,W,edge,clear);
      B(x,y+1.257,W*.5,.064,.062,W,metal,clear);
    }
    // The old central column would have been inside the driveway. Keep the
    // entire 8 m street opening and the approach from the public sidewalk.
    const sections=y>0?[[-half,half]]:[[-half,-4],[4,half]];
    for(const [a,b]of sections){
      const x=(a+b)*.5,w=b-a;
      B(x,y+.056,-.114,w,.892,.157,panel,clear);
      B(x,y+.133,-.233,w,.639,.147,sign,clear);
      B(x,y+.751,-.201,w,.079,.209,edge,clear);
      B(x,y+.843,-.232,w,.092,.202,white,clear);
      B(x,y+.969,-.141,w,.107,.273,ash,clear);
      for(let k=a+.361;k<b;k+=1.088)
        B(k,y+.153,-.314,.019,.558,.018,0x8f7160,clear);
      for(let k=a+.185;k<b;k+=.905)B(k,y+.976,.014,.041,.494,.042,metal,clear);
      B(x,y+1.417,.014,w,.059,.067,metal,clear);
    }
    B(0,y+2.689,-.121,L,.417,.292,0xd2cfc5,clear);
    B(0,y+3.094,-.164,L+.053,.094,.439,ash,clear);
    for(const x of [-half+.131,half-.13]){
      B(x,y,-.211,.266,3.221,.209,metal,clear);
    }
    for(const x of [-6.323,6.323]){
      B(x,y+1.747,-.047,3.687,.873,.091,0x41403c,clear);
      for(let j=0;j<7;j++)B(x,y+1.765+j*.127,-.144,3.637,.048,.119,ash,clear);
    }
  }
  const p=-half+1.921;
  B(p,0,-.147,3.64,13.655,.702,sign,clear);
  for(let j=0;j<17;j++)B(p,.398+j*.747,-.513,3.636,.033,.024,0x775746,clear);
  B(p,13.633,-.119,3.747,.113,.834,ash,clear);
  S('P',p,11.692,-.557,2.059,2.297,null,{font:'Arial, sans-serif',padding:.031});
  S('주차장',p,9.897,-.558,2.747,.437);
  for(let i=0;i<3;i++){
    B(p+(i-1)*1.182,8.848,-.607,.144,.094,.254,coal,clear);
    B(p+(i-1)*1.182,8.932,-.663,.124,.025,.121,light,clear);
  }
  // Shallow projecting gate frame, depth kept off the pedestrian frontage.
  B(0,2.618,-.512,9.163,.818,1.397,0x423334,clear);
  B(0,3.396,-.503,9.271,.094,1.551,metal,clear);
  B(0,2.583,-1.191,9.031,.037,.112,light,clear);
  S('NEWCORE   |   주차장',0,3.046,-1.225,5.558,.414);
  for(const s of [-1,1]){
    B(4.31*s,.027,-.426,.443,2.596,.934,sign,clear);
    B(4.31*s,.043,-.912,.433,.478,.069,ash,clear);
    B(4.31*s,.601,-.913,.192,1.533,.041,metal,clear);
    B(2.207*s,2.219,-.553,2.313,.384,.126,coal,clear);
    S(s===1?'출차':'입차',2.207*s,2.419,-.632,.975,.232,null,{fg:s===1?'#ffd7ac':'#9aebbc'});
  }
  for(let i=0;i<5;i++)B(0,4.622+i*1.599,-.166,.083,.627,.119,coal,clear);
  // Only the four existing public deck levels are navigable. The top cap
  // is a roof, with its own guard and surface, without a fictitious landing.
  B(0,12.789,W*.5,L-.187,.039,W-.184,0x477c69,clear);
  for(const z of [.47,W-.48]){
    B(0,12.827,z,L-.2,.446,.232,edge,clear);
    B(0,13.251,z,L-.111,.093,.273,ash,clear);
  }
  for(const s of [-1,1])B(s*(half-.347),12.838,W*.5,.179,.446,W-.611,edge,clear);
}

export function garageDeck(F,f,index) {
  const {B,S,L,W,K}=F,y=f.y,half=L*.5;
  K.detail({name:'뉴코아 주차동 '+f.label,floor:f.label,poly:F.p,y0:y,y1:y+3.19},()=>{
    const color=[0x426b71,0x8b5949,0x536b59,0x565774][index];
    for(const s of [-1,1]){
      const side=s>0?12:9;
      for(let j=0;j<=side;j++)stripe(F,s*(half-4.096),y,4+8*j/3,5.371,.081);
      for(let j=0;j<side;j++)curb(F,s*(half-2.282),y,4+8*(j+.5)/3);
      stripe(F,s*6.682,y,4+4*side/3,.085,8*side/3);
      stripe(F,s*4.57,y,15.928,.072,23.741,gold);
      for(let j=0;j<6;j++)stripe(F,s*.052,y,5+j*3.612,.063,1.619,white);
      for(let j=0;j<3;j++){
        const v=5.656+j*8.012,u=s*4.944;
        B(u,y,v,.471,2.914,.462,0xc9c7b9);
        B(u,y+.112,v,.518,.655,.518,0x2c2f31,clear);
        for(let k=0;k<3;k++)B(u,y+.184+k*.211,v,.526,.104,.53,gold,clear);
        B(u,y+1.025,v,.492,1.128,.496,color,clear);
        for(const d of [-1,1])
          S(f.label,u,y+1.564,v+d*.26,.42,.238,null,{rotY:F.angle+(d<0?Math.PI:0)});
      }
    }
    // The three original bays on each level keep their exact centres.
    for(const [i,v]of [8,16,24].entries())
      placeCar(F,half-4.2,y,v,Math.PI/2,undefined,swatch[(i+index*3)%swatch.length]);
    for(const i of (index%2?[1,6]:[3,5,7]))
      placeCar(F,-half+4.063,y,4+8*(i+.5)/3,-Math.PI/2,i%2?'hatch':'suv',swatch[(i+index)%swatch.length]);
    for(const v of [4.937,10.566,16.191,21.814,27.097]){
      B(0,y+2.69,v,L-.19,.243,.263,sand,clear);
      for(const t of [-1,1]){
        B(t*2.611,y+2.593,v,2.242,.106,.207,metal,clear);
        B(t*2.611,y+2.581,v,2.071,.031,.151,light,clear);
      }
      B(0,y+2.677,v,2.133,.036,.225,color,clear);
    }
    for(const d of [-1,1]){
      B(d*3.461,y+2.507,14.397,.094,.089,27.544,0x935f4f,clear);
      B(d*3.321,y+2.508,14.397,.057,.057,27.544,edge,clear);
      for(const v of [4.937,10.566,16.191,21.814,27.097])
        B(d*3.39,y+2.494,v+.222,.269,.212,.051,metal,clear);
    }
    B(0,y+2.212,24.398,4.764,.491,.117,color,clear);
    S(f.label+'     계단  ←    ↑    엘리베이터  →',0,y+2.448,24.331,4.379,.241);
    for(const k of [-1,1])B(k*1.981,y+2.695,24.398,.031,.23,.042,coal,clear);
    if(index===0){
      booth(F,7.126,y,2.049);
      for(const s of [-1,1]){
        // Keep the payment posts behind the jambs. A pole just inside
        // the threshold otherwise divides a straight, open walking line.
        const u=s*4.361;
        B(u,y,1.579,.347,1.034,.361,gold);
        B(u,y+.978,1.579,.356,.178,.374,coal,clear);
        B(u,y+1.04,1.386,.285,.044,.036,s>0?light:0x87d9ab,clear);
        B(u,y+1.097,1.658,.065,1.349,.082,white,clear);
        for(let j=0;j<5;j++)B(u,y+1.184+j*.243,1.647,.068,.107,.091,0xaa5347,clear);
      }
    }
    stripe(F,1.992,y,28.061,7.866,1.313,aqua);
    for(let j=0;j<12;j++)stripe(F,-1.22+.581*j,y+.006,28.061,.256,1.09,white);
    for(let j=0;j<4;j++)stripe(F,5.931,y,29.33+j*.651,1.412,.266,white);
  });
}

export function terraceParking(F,y) {
  const {K,B,L,W}=F;
  K.detail({name:'3관 옥상 주차장',floor:'옥상',poly:F.p,y0:y,y1:y+4.69},()=>{
    B(0,y+.003,W*.5,L-.27,.012,W-.311,{color:0x4d7c6e,tex:'concrete'},clear);
    for(let i=0;i<=11;i++){
      const u=-3+i*2.6;
      stripe(F,u,y+.008,20,.088,5.38);
      if(i!==11)curb(F,u+1.3,y,22.016,true);
    }
    for(const k of [-1,1])stripe(F,11.31,y+.012,20+k*2.67,28.649,.082);
    for(const i of [1,2,5,8])placeCar(F,-1.7+i*2.6,y,20,0,i===1?'hatch':undefined,swatch[i%7]);
    // Historical equipment in the corners of the roof. Leave the entire
    // return path between lift, stairs, and parking bays clear.
    for(let i=0;i<2;i++){
      const a=-19.798+i*5.188,v=5.886;
      B(a,y+.017,v,4.92,.318,4.132,ash);
      // Walkable raised plinth. The vessel itself must stop the player.
      const [x,z]=F.P(a,v);
      K.cyl({x,y:y+.349,z,r:1.809,h:1.897,mat:metal,seg:24});
      for(const h of [.361,1.041,1.792,2.246])F.cyl(a,y+h,v,1.852,.057,ash,24);
      F.cyl(a,y+2.31,v,1.568,.43,edge,24);
      F.cyl(a,y+2.75,v,1.614,.047,coal,24);
      for(let j=-5;j<=5;j++)
        B(a+j*.284,y+2.811,v,.041,.036,Math.sqrt(1.562**2-(j*.284)**2)*2,ash,clear);
      for(let j=0;j<12;j++){
        const theta=(j+.5)*Math.PI/6,dx=Math.cos(theta),dz=Math.sin(theta);
        B(a+dx*1.795,y+.384,v+dz*1.795,.063,1.857,.048,edge,{...clear,rotY:F.angle-theta});
        B(a+dx*1.894,y+.346,v+dz*1.894,.169,.054,.097,ash,{...clear,rotY:F.angle-theta});
        F.cyl(a+dx*1.931,y+.386,v+dz*1.931,.029,.053,coal,6);
      }
      // Service ladder, capillary pipe, paired flanges and inspection panel.
      for(const side of [-1,1]){
        F.cyl(a+side*.272,y+.342,v+1.953,.032,2.701,coal,8);
        for(const h of [.481,1.289,2.116])B(a+side*.272,y+h,v+1.811,.048,.063,.286,ash,clear);
      }
      for(let r=0;r<9;r++)B(a,y+.493+r*.263,v+1.953,.541,.035,.065,edge,clear);
      const out=i?1:-1;
      F.cyl(a+out*1.992,y+.317,v+.435,.079,2.211,0x90aaaa,10);
      for(const h of [.453,.879,2.279])F.cyl(a+out*1.992,y+h,v+.435,.119,.055,ash,10);
      B(a+out*1.73,y+2.394,v+.435,.666,.135,.143,0x90aaaa,clear);
      B(a+out*1.154,y+1.19,v+1.438,.415,.469,.161,ash,clear);
      B(a+out*1.154,y+1.236,v+1.538,.362,.387,.073,edge,clear);
      B(a+out*1.154,y+1.437,v+1.583,.264,.099,.023,coal,clear);
      B(a+out*1.239,y+1.304,v+1.581,.06,.047,.019,0x417c56,clear);
      B(a+out*1.154,y+.36,v+1.476,.044,.831,.048,metal,clear);
    }
    for(const s of [-1,1]){
      const v=s<0?2.314:28.496;
      for(let i=0;i<8;i++){
        const a=1.319+i*3.317;
        B(a,y+.021,v,.142,.861,.143,metal,clear);
        B(a,y+.826,v,.214,.094,.201,white,clear);
      }
      B(12.937,y+.634,v,23.343,.092,.132,edge,clear);
    }
    for(const u of [-24.778,-5.975,25.818]){
      const v=16.245;
      F.cyl(u,y+.017,v,.068,3.241,metal,8);
      F.cyl(u,y+.028,v,.161,.339,ash,8);
      B(u,y+3.182,v,1.433,.086,.147,ash,clear);
      B(u,y+3.166,v,1.337,.02,.101,light,clear);
    }
    B(0,y+1.629,23.526,3.215,.737,.097,0x335f62,clear);
    F.S('← 계단   ·   엘리베이터',0,y+1.982,23.466,2.968,.238);
    for(const s of [-1,1])B(s*1.353,y+.02,23.526,.063,1.643,.064,ash,clear);
  });
}
