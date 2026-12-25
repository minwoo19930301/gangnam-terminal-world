import {clinicRow,carrier} from './lebon-upholstery.js';
// 2F · 헬릭스동물메디컬센터 서초 본원. The observed imaging gantry,
// laboratory, grey fitted units and tiled lighting are from the 2015 visit
// to this branch. Room positions and furnishings are reconstructions.
const loose={solid:false},plaster=0xe9e8e3,tile='lb-mute-stone',blue=0x385662,teal=0x37787e;
const brass=0xb6a682,frame=0x919899,ink=0x29343b,control=0x23292c,red=0xa04954;
const wood={tex:'wood',color:0xab8866},trim=0xb9b4a9,ceramic={color:0xf4f3ee,gloss:.36};
const inox={tex:'metal',color:0xaeb4b0,gloss:.52},linen=0xe1dcd0,slate=0x525c65;
const glass='glass',lit={tex:'emit',color:0xe8f5fc},ice=0xafc7c9,lightBlue=0x7596a6;
const pi=Math.PI;

function room(L){
  const {P,K,box,cyl,sign,R,at,beam,S,C}=L,y=L.floors[2].y;
  const B=(u,v,h,w,d,t,m)=>box(u,v,y+h,w,d,t,m,loose);
  const solid=(u,v,h,w,d,t,m)=>box(u,v,y+h,w,d,t,m);
  const T=(u,v,h,r,t,m,n=10)=>cyl(u,v,y+h,r,t,m,{seg:n,solid:false});
  const dome=(u,v,h,a,b,c,m,n=10,rings=6)=>{
    const [x,z]=P(u,v);
    K.dome({x,z,y:y+h,rx:a,ry:b,rz:c,mat:m,seg:n,rings,hemi:false});
  };
  const rod=(a,b,d,m)=>beam([a[0],a[1],a[2]+y],[b[0],b[1],b[2]+y],d,m);
  const visitor=(x,z,r,o={},h=.015)=>K.person(P(x,z)[0],y+h,P(x,z)[1],{rotY:R+r,...o});
  const plate=(text,u,v,h,w,t,face='N',fg='#234f61',bg=null)=>sign(text,u,v,y+h,w,t,face,{fg,bg,padding:.034});
  return {L,B,solid,T,dome,rod,visitor,plate,at:(x,z,h)=>at(x,z,y+h),S,C};
}

function workstation(F,u,v,h,head=false){
  const {B,rod}=F;
  B(u,v,h,.322,.226,.032,ink);
  B(u,v+.031,h+.031,.064,.071,.193,frame);
  B(u,v,h+.157,.538,.067,.347,head?plaster:ink);
  B(u,v-.037,h+.179,.487,.017,.298,head?control:0x8ca2a9);
  for(let j=0;j<4;j++){
    const c=j%2?ice:0x608091;
    B(u-.06+.023*j,v-.054,h+.391-j*.047,.317-.053*j,.012,.016,c);
  }
  B(u-.036,v-.209,h,.41,.151,.026,head?plaster:slate);
  B(u+.237,v-.193,h,.067,.098,.041,ink);
  if(head){
    rod([u+.225,v,h+.074],[u+.306,v+.058,h+.181],.032,frame);
    B(u+.337,v+.061,h+.156,.179,.225,.065,control);
  }
}
function chair(F,u,v,c=slate){
  const {B,T,rod}=F;
  T(u,v,.063,.041,.391,ink,8);
  for(let i=0;i<5;i++){
    const a=i*2*pi/5,x=u+.278*Math.cos(a),z=v+.278*Math.sin(a);
    rod([u,v,.147],[x,z,.084],.052,ink);
    B(x,z,.029,.063,.075,.069,control);
  }
  B(u,v,.417,.491,.462,.098,c);
  B(u,v-.218,.451,.075,.04,.351,ink);
  B(u,v-.22,.628,.487,.087,.447,c);
  for(const k of [-1,1]){
    B(u+k*.248,v-.028,.474,.033,.063,.223,ink);
    B(u+k*.248,v+.014,.67,.062,.249,.043,ink);
  }
}

function fittedUnits(F,u,v,width,n,light=false){
  const {B,solid}=F;
  const f=width/n;
  solid(u,v,0,width,.557,.921,light?0x748385:slate);
  B(u,v,.919,width+.077,.678,.071,ceramic);
  B(u,v+.289,.069,width-.047,.041,.073,ink);
  for(let i=0;i<n;i++){
    const a=u+(i-(n-1)*.5)*f;
    B(a,v+.282,.154,f-.014,.059,.706,light?0x869291:0x5e6770);
    B(a,v+.326,.786,.193,.03,.023,inox);
    if(i%4===1){
      B(a,v-.041,1.521,f-.017,.324,1.502,0xc4c8c5);
      B(a,v+.138,1.524,f-.017,.03,1.504,glass);
      for(let j=0;j<3;j++){
        B(a,v+.173,1.528+j*.455,f-.019,.073,.035,ceramic);
        for(let t=0;t<3;t++){
          const x=a+f*(t-1)*.247,h=1.566+j*.455;
          B(x,v+.085,h,f*.163,.129,.16+((j+t)%3)*.056,(t+i)%2?plaster:ice);
          B(x,v+.152,h+.068,f*.16,.016,.04,j===1?blue:trim);
        }
      }
    }else{
      B(a,v+.033,1.544,f-.012,.417,1.475,ceramic);
      B(a+.16*f,v+.247,1.596,.087,.028,.037,silver);
    }
  }
  // Rear splash panel and metal cleats carry the wall-mounted cupboards.
  B(u,v-.279,.926,width-.021,.163,2.086,light?0xd6e2e0:ceramic);
  B(u,v+.078,1.491,width,.307,.052,frame);
  B(u,v+.126,1.478,width-.112,.039,.018,lit);
}
const silver=0xb1b7b5;

function companion(F,u,v,scale=1){
  const {dome,T,rod}=F;
  const draw=(x,z,h,w,t,d,c,n=10)=>dome(u+x*scale,v+z*scale,h*scale,w*scale,t*scale,d*scale,c,n);
  const white=0xe8dfce,gold=0xc09562,coffee=0x704a37;
  draw(0,0,.293,.146,.178,.268,gold);
  draw(.016,-.149,.439,.119,.145,.124,white);
  draw(.042,-.18,.562,.157,.141,.128,gold,12);
  draw(.075,-.294,.524,.101,.063,.069,white);
  draw(.082,-.351,.548,.037,.028,.026,ink,8);
  for(let k of [-1,1]){
    draw(.042+k*.078,-.281,.595,.023,.024,.019,ink,8);
    draw(.051+k*.141,-.153,.543,.059,.118,.077,coffee);
    for(const t of [-1,1]){
      const x=k*.094,z=t*.148;
      T(u+x*scale,v+z*scale,.035*scale,.038*scale,.205*scale,gold,8);
      draw(x,z-.024,.048,.053,.036,.077,white,8);
    }
  }
  rod([u,v+.177*scale,.273*scale],[u+.116*scale,v+.347*scale,.47*scale],scale*.066,gold);
  draw(.124,.361,.492,.047,.053,.053,white,8);
  T(u+.023*scale,v-.167*scale,.457*scale,.128*scale,.038*scale,0x955351,12);
}
function intake(F){
  const {B,T,solid,visitor,plate,rod}=F;
  const x=16,v=10.294;
  // Reception with a rounded counter and a raised transaction ledge.
  solid(x,v,0,6.941,1.105,1.039,0xb3bfbe);
  B(x,v,1.031,6.982,1.185,.082,ceramic);
  for(const k of [-1,1]){
    const a=x+k*3.468;
    F.L.cyl(a,v,5.5,.549,1.036,0xb3bfbe,{seg:18});
    T(a,v,1.032,.592,.082,ceramic,18);
    B(x+k*2.097,v-.117,1.109,2.047,.311,.061,ice);
    workstation(F,x+k*1.991,v+.318,1.119);
    visitor(x+k*2.046,v+1.125,pi+k*.169,{outfit:'shirt',shirt:k<0?0x427073:0xeeeae1,pants:ink,h:k<0?1.637:1.699});
  }
  B(x,v-.576,.876,6.19,.069,.066,inox);
  B(x,v-.588,.247,6.406,.072,.032,lit);
  plate('접수 · 안내',x,v-.623,.571,2.303,.287);
  B(x,12.438,.013,8.945,.203,3.445,ceramic);
  B(x,12.421,3.41,9.131,.239,.087,teal);
  B(x,12.426,3.493,9.022,.223,1.066,glass);
  plate('헬릭스동물메디컬센터',x,12.291,2.629,6.687,.626);
  B(x,12.303,2.136,6.216,.023,.033,teal);
  plate('HELIX ANIMAL MEDICAL CENTER',x,12.275,1.952,5.321,.179,'N','#3b747b');
  for(let j=0;j<6;j++)B(x-2.791+j*1.141,12.316,.087,.831,.034,.879,0x9caead);
  // Arcaded entrance plaque, under the original portico.
  for(const a of [16,30.3]){
    for(const k of [-1,1])B(a+k*1.304,.077,.013,.119,.213,3.107,ink);
    B(a,.04,2.924,2.814,.337,.29,ink);
    plate('출입문',a,.237,3.068,1.087,.167,'S','#ffffff');
  }
  B(F.L.U,.023,3.694,10.782,.224,.178,frame);
  B(F.L.U,.027,2.977,3.798,.158,.441,teal);
  for(const s of [-1,1])B(F.L.U+s*1.722,.027,3.414,.033,.033,.367,ink);
  plate('24시 동물응급센터',F.L.U,-.089,3.194,3.49,.278,'N','#f4f7ed');
  plate('2F    나가는 곳',F.L.U,.117,3.194,3.168,.271,'S','#f4f7ed');
  // Waiting rows. Fixed-width bench leaves a central crossing and a
  // through path along the west wall.
  clinicRow(F,6.958,14.23,8,-1);
  clinicRow(F,15.879,14.149,8,1);
  clinicRow(F,6.926,10.638,8,-1);
  visitor(5.921,14.203,pi+.189,{sit:true,h:1.644,outfit:'cardigan',shirt:0x996475});
  visitor(8.695,14.179,pi-.293,{sit:true,h:1.637,outfit:'knit',shirt:0x384b55});
  visitor(14.137,14.208,-.211,{sit:true,h:1.729,outfit:'shirt',shirt:0x829698});
  visitor(7.286,10.601,pi-.082,{sit:true,h:1.673,outfit:'coat',shirt:0x756350});
  visitor(19.561,8.779,3.987,{outfit:'shirt',shirt:0x9b866d,browse:true});
  carrier(F,7.311,14.188,.466,0x50656c);
  carrier(F,16.214,14.164,.465,0x776b64);
  companion(F,18.995,8.894,.957);
  companion(F,5.231,13.597,.827);
  rod([19.03,8.746,.471],[19.427,8.633,.76],.016,0x76382e);
  // Dark surround of the waiting-room information display.
  B(1.148,11.99,.011,.337,6.994,3.38,tile);
  B(1.34,11.99,1.239,.129,3.283,1.511,ink);
  plate(['HELIX','접수  ·  진료  ·  수납'],1.427,11.99,1.984,2.952,1.234,'E','#e6f7f6','#295268');
  B(1.535,11.99,.161,.492,6.921,.517,wood);
}

// Revolved through-bore with recessed liners. Keep the centre genuinely open
// to the rear wall, with bevels on both sides of the silver outer band.
function gantry(F,u,v,length=.776){
  const {L,B,T,solid,plate,rod,S,C,at,dome}=F,h=1.356;
  const section=[[-length,.473,frame],[-length,.704,ceramic],[-length,1.174,slate],
    [-length+.092,1.236,frame],[-length+.197,1.286,trim],[-.211,1.286,ceramic],
    [-.078,1.241,plaster],[-.014,1.148,inox],[.018,1.081,ceramic],[.08,.936,ceramic],
    [.118,.721,ceramic],[.067,.589,plaster],[-.053,.511,frame],[-.224,.473,0xccd2d2],[-length,.473,ceramic]];
  const rings=44;
  function point(profile,t){
    const [x,r]=section[profile];
    return at(u+x,v+r*Math.cos(t),h+r*Math.sin(t));
  }
  for(let j=1;j<section.length;j++){
    const [a,b,col]=section[j-1],[x,r]=section[j];
    const l=Math.hypot(x-a,r-b),nu=(b-r)/l,nr=(x-a)/l;
    for(let i=0;i<rings;i++){
      const t=2*pi*i/rings,t2=t+2*pi/rings,m=.5*(t+t2),nz=nr*Math.cos(m);
      L.K.quad(col,[point(j-1,t),point(j,t),point(j,t2),point(j-1,t2)],
        [nu*C+nz*S,nr*Math.sin(m),nz*C-nu*S]);
    }
  }
  // A narrow base is the only collision volume below the opening.
  solid(u-length*.5,v,0,length*.966,1.824,.397,frame);
  for(const side of [-1,1]){
    const z=v+side*.872;
    solid(u-length*.5,z,0,length+.081,.31,.826,ceramic);
    B(u-length*.5,z,.083,length+.124,.36,.076,slate);
    B(u+.023,z,.417,.025,.191,.128,0x9599a1);
  }
  B(u+.122,v,2.181,.114,.51,.213,control);
  B(u+.183,v,2.215,.021,.42,.111,0x374f63);
  for(let i=0;i<4;i++)B(u+.201,v-.156+i*.104,2.239,.014,.043,.043,lit);
  // Cantilevered scan bed and rail carriage, modelled below the bore.
  solid(u+1.987,v,.017,3.114,.746,.197,frame);
  B(u+2.046,v,.183,2.963,.721,.125,plaster);
  solid(u+2.301,v,.221,1.827,.563,.636,ceramic);
  B(u+2.396,v,.801,2.77,.679,.169,plaster);
  B(u+1.487,v,.944,4.342,.676,.104,frame);
  B(u+1.472,v,1.037,4.278,.688,.103,ceramic);
  B(u+1.926,v,1.139,2.949,.589,.047,linen);
  for(const side of [-1,1]){
    const z=v+side*.321;
    B(u+1.506,z,.913,4.311,.058,.068,inox);
    B(u+3.716,z,.829,.042,.051,.231,ink);
    rod([u+1.42,z,1.187],[u+1.646,z,1.145],.016,trim);
  }
  B(u+3.718,v,.803,.055,.694,.317,ceramic);
  B(u+3.751,v,.898,.032,.276,.108,frame);
  B(u+3.483,v,1.141,.224,.498,.096,ceramic);
  T(u+3.241,v+.161,.046,.077,.054,inox);
  // Equipment cart and an intermittent line on the display.
  const x=u+3.122,z=v+1.173;
  solid(x,z,.119,.628,.547,.653,ceramic);
  B(x,z,.773,.689,.567,.079,inox);
  B(x,z,.852,.141,.114,.232,frame);
  B(x,z,1.063,.137,.659,.454,ceramic);
  B(x+.078,z,1.102,.02,.542,.352,control);
  for(let i=0;i<8;i++)B(x+.098,z-.209+i*.061,1.169+Math.sin(i*4.583)*.057,.017,.059,.024,ice);
  for(const k of [-1,1])for(const side of [-1,1]){
    const a=x+k*.224,b=z+side*.176;
    T(a,b,.064,.031,.093,frame,6);
    dome(a,b,.061,.06,.06,.039,ink,8,4);
  }
  for(let k=0;k<3;k++){
    const h=.175+k*.197;
    B(x+.317,z,h,.038,.502,.177,plaster);
    B(x+.345,z,h+.078,.029,.157,.022,metal);
  }
  B(x-.332,z+.191,.227,.224,.057,.072,frame);
  B(x-.332,z+.191,.672,.224,.057,.072,frame);
  T(x-.424,z+.191,.014,.019,1.994,inox,8);
  B(x-.414,z+.191,1.996,.336,.037,.036,metal);
}
const metal=0xa3aaa5;

function workbench(F){
  const {B,T,solid,visitor,dome,rod,plate}=F;
  const x=9.188,z=21.788;
  // Grey base, white overhang and projecting semi-circular end, like the
  // visible island in the historical lab view.
  solid(x,z,.034,5.783,.911,.893,slate);
  B(x,z,.915,5.812,1.087,.073,ceramic);
  F.L.cyl(x+2.863,z,5.534,.453,.878,frame,{seg:18});
  T(x+2.875,z,.915,.543,.073,ceramic,18);
  B(x,z-.476,.116,5.642,.025,.053,frame);
  for(let j=0;j<5;j++){
    const a=x-2.371+j*1.157;
    B(a,z-.467,.164,1.117,.039,.653,0x68717b);
    B(a,z-.501,.738,.462,.035,.025,inox);
  }
  workstation(F,x+.227,z+.063,.991,true);
  // Small scope, protective hood and paper tray are decorative fixtures.
  const a=x+1.697;
  B(a,z,.99,.301,.214,.039,plaster);
  B(a,z+.057,1.018,.097,.076,.267,frame);
  rod([a,z+.057,1.23],[a-.074,z-.094,1.346],.085,plaster);
  B(a-.06,z-.076,1.193,.129,.095,.032,ink);
  for(const side of [-1,1]){
    rod([a+side*.041,z-.091,1.337],[a+side*.051,z-.171,1.399],.042,control);
    T(a+side*.023,z-.021,1.133,.024,.094,ink,6);
  }
  for(let h=0;h<4;h++)B(x+2.513,z+.09,.988+h*.011,.328,.235,.012,h%2?ice:ceramic);
  for(let k=-3;k<=2;k++){
    const a=x-1.813+.183*k;
    T(a,z+.086,.989,.051,.151+(k%2)*.048,ceramic,8);
    T(a,z+.086,1.138+(k%2)*.048,.042,.026,k%3?teal:frame,8);
  }
  for(const s of [-1,1]){
    B(x+s*1.968,z+.266,.998,.046,.113,1.227,frame);
    B(x+s*1.968,z+.267,2.188,.044,.133,1.694,frame);
  }
  B(x,z+.268,2.043,4.144,.302,.051,plaster);
  B(x,z+.228,1.998,3.909,.211,.044,lit);
  visitor(x+.789,z-.978,.131,{outfit:'shirt',h:1.717,shirt:0x394e60,pants:0x394353});
  visitor(x-2.107,z+.967,pi-.21,{outfit:'shirt',shirt:0x255476,pants:0x354961});
  chair(F,7.719,20.944,slate);
  fittedUnits(F,9.082,19.236,11.964,12);
  B(15.344,19.591,1.341,.159,.135,.226,glass);
  // Glazed display fridge and adjacent closed cabinets.
  for(const u of [3.41,4.699]){
    solid(u,24.413,.014,1.222,.79,2.527,plaster);
    B(u,24.005,.565,1.102,.041,1.765,slate);
    for(let r=0;r<5;r++){
      B(u,23.979,.652+r*.338,1.079,.019,.04,frame);
      for(let k=0;k<3;k++){
        B(u-.339+.311*k,23.964,.695+r*.338,.242,.029,.172,(r+k)%3===0?ice:linen);
      }
    }
    B(u,23.945,.542,1.09,.012,1.836,glass);
    B(u,23.929,2.257,.677,.02,.024,lit);
  }
  // Cabinet at the end of the room.
  solid(1.364,21.422,0,.884,1.969,2.414,plaster);
  B(1.823,21.434,1.122,.09,1.733,.961,control);
  B(1.857,21.428,1.168,.063,1.556,.812,glass);
}

function imaging(F){
  const {B,solid,plate,visitor}=F;
  // The west-facing imaging and lab windows keep equipment visible from
  // the hall. Access is provided through the openings, without new portals.
  const pane=(x,z,w,d)=>{
    solid(x,z,.014,w,d,1.026,plaster);
    solid(x,z,1.036,w,d,1.563,glass);
    B(x,z,2.587,w+.061,d+.034,.073,inox);
    solid(x,z,2.659,w,d,1.282,plaster);
    B(x,z,.116,w+.06,d+.06,.093,slate);
  };
  pane(10.007,18.773,19.544,.111);
  pane(10.007,25.052,19.544,.111);
  for(const [z,d]of [[19.597,1.612],[23.811,2.489],[26.635,3.107],[32.865,2.042]]){
    pane(19.769,z,.111,d);
  }
  for(const h of [21.515,30.017]){
    const span=h>22?3.655:2.219;
    B(19.77,h,2.743,.122,span,.419,teal);
    plate(h>22?'영상진단':'검사실',19.877,h,2.948,span*.738,.274,'E','#fffaf2');
    solid(19.771,h,3.163,.123,span,.785,plaster);
  }
  for(const u of [1.773,4.696,7.664,10.618,13.43,16.122,19.004]){
    for(const z of [18.758,25.046])B(u,z,1.008,.046,.154,1.639,inox);
  }
  workbench(F);
  gantry(F,4.341,27.961,1.172);
  solid(14.823,26.064,.008,6.028,.674,.91,slate);
  B(14.823,26.066,.912,6.143,.753,.065,ceramic);
  workstation(F,14.669,26.112,.979,true);
  visitor(15.631,26.976,3.738,{outfit:'shirt',shirt:0x384963,pants:slate});
  for(const [x,z]of [[15.899,26.691],[17.882,26.582]])chair(F,x,z,0x606665);
  for(const z of [26.659,29.561]){
    B(1.716,z,2.672,2.331,.044,.107,frame);
    B(1.669,z,2.655,2.277,.039,.026,lit);
  }
  // Small secured preparation rooms face the longitudinal service corridor.
  for(let i=0;i<3;i++){
    const a=3.694+i*6.397;
    solid(a,33.129,.017,6.383,.177,3.444,plaster);
    solid(a,32.982,.037,2.937,.123,2.466,frame);
    for(const side of [-1,1]){
      B(a+.726*side,32.894,.044,1.402,.062,2.381,0x93a4a5);
      B(a+.709*side,32.848,1.192,.621,.044,.559,ink);
      B(a+.111*side,32.848,.824,.047,.048,.391,inox);
    }
    plate('수술실  '+(i+1),a,32.978,2.813,2.151,.277,'N');
  }
}

// Sleeve of the examination arm, instrument strip and folded pressure
// cuff are kept above the table. No decorative objects intrude on the aisle.
function consultTools(F,x0,x1,v,north,index){
  const {B,T,rod}=F;
  const u=x0+.119,x=x1-.129,side=north?-1:1;
  B(u,v,.982,.086,1.296,1.057,0xccd9d7);
  B(u+.067,v,1.943,.057,1.298,.049,frame);
  B(u+.087,v+.308,1.422,.111,.434,.376,ceramic);
  B(u+.143,v+.308,1.547,.016,.374,.217,control);
  for(let i=0;i<4;i++)B(u+.164,v+.165+i*.093,1.617+Math.cos(i*3.442)*.031,.011,.077,.016,ice);
  B(u+.092,v-.278,1.344,.119,.492,.114,frame);
  for(let i=0;i<3;i++){
    const z=v-.439+.134*i;
    T(u+.155,z,1.381,.033,.211,ink,6);
    T(u+.155,z,1.575,.049,.061,inox,8);
    rod([u+.154,z,1.38],[u+.194,z+.034,1.147],.011,slate);
  }
  B(x,v-side*.45,.995,.112,1.197,.083,ceramic);
  for(let i=0;i<4;i++){
    const z=v-side*.817+side*.217*i,a=x1-1.027;
    B(x,z,1.136,.054,.168,.131,plaster);
    B(x-.03,z,1.179,.014,.061,.059,frame);
    const h=.068+.028*((i+index)%3);
    T(a,z,1.001,.037,h,i%2?0x87614a:ceramic,8);
    T(a,z,1.01+h*.252,.039,h*.473,ice,8);
    T(a,z,.994+h,.029,.037,i%2?plaster:blue,8);
  }
  // Several charts face the examination area from the opposite wall.
  B(x,v+.838*side,1.204,.071,.784,.998,frame);
  B(x-.041,v+.838*side,1.242,.022,.722,.927,plaster);
  B(x-.058,v+.838*side,2.024,.019,.679,.116,teal);
  for(let i=0;i<6;i++){
    B(x-.061,v+.781*side,1.378+i*.099,.015,.411+.062*Math.sin(i),.026,slate);
    B(x-.061,v+1.117*side,1.373+i*.099,.015,.047,.052,i%2?blue:trim);
  }
}

function consultWing(F){
  const {B,solid,T,plate,visitor}=F;
  function roomSet(index,x0,x1,north){
    const center=(x0+x1)*.5,w=x1-x0,z=north?11.972:15.834;
    const side=north?-1:1;
    const left=center-.841,right=center+.841;
    const d=north?4.94:3.113,wallColor=index%2?0xe0e5df:0xe9e8df;
    if(index!==1&&index!==5){
      solid(x0,z+side*d*.5,.009,.098,d,3.863,plaster);
      B(x0,z-side*.01,.066,.163,.157,2.779,frame);
    }
    for(const [a,b]of [[x0,left],[right,x1]]){
      const x=(a+b)*.5;
      solid(x,z,.018,b-a,.112,1.028,wallColor);
      solid(x,z,1.047,b-a,.061,1.174,glass);
      B(x,z,1.024,b-a,.148,.093,frame);
      B(x,z-side*.049,1.516,b-a,.029,.142,0x9bb2b0);
      solid(x,z,2.224,b-a,.139,.367,wallColor);
    }
    for(const a of [left,right])B(a,z,.057,.086,.152,2.644,teal);
    solid(center,z,2.588,w,.109,1.317,wallColor);
    B(center,z-side*.079,2.593,1.882,.131,.413,blue);
    plate('진료실  '+String(index).padStart(2,'0'),center,z-side*.171,2.806,1.561,.266,
      north?'S':'N','#fffef6');
    const h=north?9.64:17.541;
    const u=x0+.926;
    solid(u,h,.089,.921,.547,.814,0x7c898e);
    B(u,h,.891,1.381,.741,.105,inox);
    B(u,h,.989,1.319,.685,.038,0xaebfbb);
    B(u,h,.041,1.149,.633,.121,frame);
    const rx=x1-.769;
    solid(rx,z+side*1.597,.017,.697,1.971,.897,slate);
    B(rx,z+side*1.597,.903,.816,2.057,.077,ceramic);
    B(rx-.419,z+side*1.597,.744,.072,1.923,.034,frame);
    B(rx,z+side*1.516,.972,.232,.322,.067,ink);
    B(rx+.022,z+side*1.516,1.047,.064,.063,.206,frame);
    B(rx+.021,z+side*1.516,1.157,.083,.579,.397,ink);
    B(rx-.024,z+side*1.516,1.181,.02,.464,.346,0x68889c);
    const x=rx-.883,facing=north?1.44:1.642;
    if(index===2||index===7){
      visitor(x,z+side*1.321,facing,{outfit:'shirt',shirt:plaster,pants:blue,h:index===2?1.721:1.633});
    }
    if(index===4)carrier(F,center+.211,z+side*3.255,.023,lightBlue);
    if(north){
      fittedUnits(F,center,7.457,w-.183,4,true);
      chair(F,center+.39,8.923,0x586a69);
    }
    consultTools(F,x0,x1,h,north,index);
    // Examination lamp with support against the side partition.
    B(x0+.152,h,2.172,.221,.114,.483,inox);
    B(x0+.614,h,2.544,.994,.081,.091,frame);
    T(x0+1.003,h,2.297,.033,.312,ink);
    T(x0+1.003,h,2.16,.213,.148,ceramic,12);
    T(x0+1.003,h,2.148,.189,.033,lit,12);
  }
  const north=[27.05,31.278,35.633,39.727,44.661],south=[27.05,32.11,38.647,44.661];
  for(let i=0;i<4;i++)roomSet(i+1,north[i],north[i+1],true);
  for(let i=0;i<3;i++)roomSet(i+5,south[i],south[i+1],false);
  // The photographed plan does not localise exam numbers. These numbers
  // simply distinguish the seven reconstructed consult bays in-game.
  plate('진료실',26.869,13.994,2.996,2.149,.401,'W','#fffdf0','#3f6771');
  plate('처치실',26.869,23.959,2.997,2.113,.401,'W','#fffdf0','#3f6771');
  for(const v of [14,24])for(const s of [-1,1])B(26.926,v+s*1.113,.027,.161,.073,2.729,frame);
  plate('영상진단    ←      ·      ↑    진료실',23.273,16.39,2.953,4.116,.418,'N','#f6ffff','#315d6a');
  for(const s of [-1,1])B(23.273+s*1.661,16.41,3.151,.031,.028,.831,frame);
  visitor(28.437,13.269,-1.4,{outfit:'shirt',shirt:0x607889,pants:0x354654,h:1.662});
}

function treatment(F){
  const {B,solid,T,plate,visitor,rod}=F;
  fittedUnits(F,36.271,19.44,14.391,12);
  // Stainless registration, treatment and equipment. Keep the full
  // west-to-east stair mouth clear at floor level.
  solid(30.483,26.771,.057,1.047,.673,.942,inox);
  B(30.483,26.771,.963,1.986,.854,.153,ceramic);
  B(30.483,26.771,1.109,1.902,.768,.036,ice);
  B(30.483,26.771,.019,1.387,.721,.093,slate);
  for(const s of [-1,1]){
    T(30.483+s*.638,26.771,2.547,.056,1.207,frame,9);
    T(30.483+s*.638,26.771,2.465,.334,.095,plaster,14);
    T(30.483+s*.638,26.771,2.45,.272,.022,lit,14);
    B(30.483+s*.748,26.771,3.743,1.584,.287,.113,inox);
  }
  visitor(31.718,27.214,-2.124,{outfit:'shirt',shirt:teal,pants:0x39506b,h:1.694});
  // Fold-out monitoring arm and equipment rail above the table.
  B(27.166,26.668,.943,.097,1.996,1.347,ice);
  B(27.219,26.668,2.136,.086,2.019,.091,frame);
  B(27.322,26.668,1.701,.157,.203,.217,slate);
  rod([27.375,26.668,1.765],[27.931,26.429,1.847],.091,inox);
  rod([27.887,26.456,1.847],[28.207,26.671,1.636],.082,frame);
  B(28.186,26.671,1.359,.137,.938,.611,ceramic);
  B(28.261,26.671,1.398,.031,.871,.492,control);
  for(let i=0;i<20;i++){
    const z=26.296+.037*i;
    B(28.286,z,1.598+Math.sin(i*.771)*.083,.021,.041,.028,ice);
    B(28.286,z,1.508+Math.sin(i*.532)*.036,.021,.041,.019,0xc4c27e);
  }
  for(const z of [26.098,27.067]){
    B(27.217,z,1.267,.137,.736,.223,ceramic);
    for(const n of [-1,0,1]){
      B(27.298,z+.228*n,1.332,.029,.103,.091,slate);
      T(27.388,z+.228*n,1.191,.038,.201,frame,8);
    }
    B(27.346,z,1.336,.053,.672,.064,frame);
  }
  // Boxed-in supply rail next to recovery, clear of the stair opening.
  B(34.462,27.861,.125,.123,4.829,1.145,0xc1d1d1);
  B(34.372,27.861,1.257,.097,4.829,.062,teal);
  B(34.414,27.857,1.664,.23,4.53,.973,0x8d999b);
  for(let i=0;i<6;i++){
    const z=26.005+.737*i;
    B(34.291,z,1.691,.061,.706,.917,ceramic);
    B(34.246,z+(i%2?.273:-.273),1.744,.051,.042,.193,frame);
  }
  B(34.363,27.861,1.614,.32,4.528,.076,inox);
  B(34.329,27.861,1.587,.143,4.328,.031,lit);
  // Rear recovery side, no simulated procedure.
  for(let i=0;i<4;i++){
    const u=28.257+i*1.493;
    solid(u,30.443,.019,1.363,.846,2.077,frame);
    B(u,30.449,2.087,1.423,1.019,.081,ceramic);
    B(u,30.029,2.229,1.287,.057,.257,teal);
    B(u,30.337,2.235,.061,.722,.212,teal);
    B(u,30.659,2.14,.067,.081,.142,teal);
    plate('회복실    '+String(i+1).padStart(2,'0'),u,29.989,2.359,.998,.164,'N','#f4ffff');
    for(let j=0;j<2;j++){
      const h=.179+j*.891;
      B(u,30.016,h,1.225,.065,.81,slate);
      B(u,29.977,h+.052,1.134,.053,.664,glass);
      B(u,29.941,h+.034,1.089,.055,.063,linen);
      B(u-.526,29.939,h+.327,.103,.056,.046,metal);
      for(let k=0;k<7;k++)B(u-.456+k*.153,29.941,h+.641,.083,.044,.021,frame);
      B(u+.451,29.94,h+.167,.073,.037,.073,j?ice:teal);
    }
  }
  for(let i=0;i<3;i++){
    const a=36.11+i*2.618;
    solid(a,22.338,.018,1.492,.471,.889,slate);
    B(a,22.339,.906,1.561,.547,.075,plaster);
    workstation(F,a,22.306,.985,true);
  }
  visitor(39.314,21.598,-.132,{outfit:'shirt',shirt:0xe1e7df,h:1.695});
  // Quiet seminar room in the southern bay.
  solid(19.927,35.078,.017,.137,5.857,3.913,plaster);
  for(const [a,w]of [[21.048,2.183],[29.113,10.379]]){
    solid(a,32.098,.02,w,.136,1.189,plaster);
    solid(a,32.098,1.208,w,.057,1.331,glass);
    solid(a,32.098,2.529,w,.141,1.359,plaster);
  }
  B(23.085,32.067,2.674,1.979,.156,.342,blue);
  plate('세미나실',23.085,31.96,2.851,1.523,.232,'N','#fff8e7');
  B(34.159,34.953,.777,.147,3.773,2.039,slate);
  B(34.071,34.953,.912,.036,3.534,1.783,ceramic);
  for(let j=0;j<8;j++){
    const x=21.164+j*1.265;
    for(let k=0;k<5;k++){
      const z=33.273+k*.895;
      B(x,z,.374,.51,.533,.094,blue);
      B(x-.232,z,.409,.094,.523,.491,blue);
      for(const n of [-1,1])B(x+n*.181,z,.014,.051,.464,.372,frame);
    }
    solid(x,35.067,.091,.461,4.157,.553,blue);
  }
}

export function clinicFloor(L){
  const F=room(L);
  const regions=[
    ['입구 · 접수와 대기실',[.65,-.34,30.96,16.34],intake],
    ['진료실',[21.15,7.19,44.65,24.79],consultWing],
    ['검사실 · 영상진단',[.31,18.63,19.96,37.51],imaging],
    ['처치실 · 세미나실',[19.77,19.11,44.93,37.78],treatment],
    ['천장과 조명',[.2,.15,46.21,38.17],ceiling],
  ];
  for(const [name,area,build]of regions)L.K.detail({
    floor:'2F',name:'헬릭스 · '+name,poly:L.rect(...area),y0:5.5,y1:10.4,visibleFrom:L.displaySight(2,L.rect(...area),.86),
  },()=>build(F));
}
function ceiling(F){
  const {B}=F;
  // Drop ceiling leaves the open stair well and shaft ceiling intact.
  for(const [u,v,w,d]of [[29.33,11.438,33.246,22.521],[17.248,30.508,34.097,15.119],
    [6.462,13.713,12.417,17.812],[2.847,2.354,5.358,4.097]]){
    B(u,v,3.911,w,d,.118,'lb-ceiling-grid');
  }
  for(let i=0;i<10;i++)for(let j=0;j<9;j++){
    const u=2.829+i*4.445,v=2.314+j*4.307;
    if(u>34&&v>22.47||u<12.8&&v<4.76)continue;
    B(u,v,3.863,1.403,1.056,.052,frame);
    B(u,v,3.849,1.327,.982,.022,lit);
    if((7*i+j)%4===0){
      B(u+.907,v+1.17,3.852,.492,.506,.067,plaster);
      for(let k=0;k<5;k++)B(u+.913,v+.999+.081*k,3.847,.404,.028,.017,edgeGrey);
    }
  }
}
const edgeGrey=0xa8aaa4;
