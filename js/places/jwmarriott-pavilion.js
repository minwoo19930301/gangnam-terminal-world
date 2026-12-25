// Pavilion and promenade. Keep the existing cellar, bar, window glazing,
// grill, place settings and banquettes in their precisely registered frame.
import {finish} from './jwmarriott-trim.js';
import {diningFurniture} from './jwmarriott-seating.js';

const pi=Math.PI;
const bronze={tex:'metal',color:0xa07d50},brass={tex:'metal',color:0xceaa73};
const iron=0x343033,coal=0x252524,graphite=0x41403b,mahogany=0x714b38;
const ash=0xb48862,oak={tex:'wood',color:0xc2926c},stone='jwGreyStone',walnut='jwWalnut';
const silk=0xe9e1d1,pearl={tex:'emit',color:0xfff2d8},amber={tex:'emit',color:0xffdea3};
const hues=[0x6f564c,0x262933,0xa99a81,0xb6a09a,0x535347,0x435561,0x967260,0xb69b83,0x65494e];
const clothes=['shirt','suit','suit','cardigan','stripe','coat','shirt','knit','shirt'];
const glass={tex:'glass',color:0xd5dad6};
const water={tex:'glass',color:0x7ba7bb};
const pebble={tex:'darkstone',color:0xb7b2a8};
const jade=[0x66804a,0x506d3d,0x687944,0x7b8a4b,0x455a39,0x637245];
const reed=[0xbe9861,0xa19452,0x92724c,0x998862,0xb39272];
const frame=[0x708143,0x819259,0x8a9560,0x57603d];

function pavilion(K,A){
  const s=diningFurniture(K,A),f=finish(K,A);
  const {box,solidBox,round,rod,person,profile}=f;
  function guest(x,z,r,index,raise=0){
    const i=index%9,h=1.631+((index*17)%13)*.011;
    if(raise)A.MAN(x,z,A.y+raise,{sit:true,h,shirt:hues[i],outfit:clothes[i],rotY:A.R+r,pants:0x342b2a});
    else s.visitor(x,z,r,clothes[i],h,hues[i]);
  }
  function lantern(x,z,b,s=1){
    round(x,z,b,.119*s,.039*s,bronze,11);
    round(x,z,b+.038*s,.083*s,.248*s,amber,11);
    round(x,z,b+.281*s,.094*s,.031*s,brass,11);
    round(x,z,b+.304*s,.037*s,.027*s,bronze,9);
    for(let i=0;i<5;i++){
      const a=i*pi*.4;
      round(x+.086*s*Math.cos(a),z+.086*s*Math.sin(a),b+.029*s,.006*s,.249*s,bronze,5);
    }
  }
  function drink(x,z,h,id){
    round(x,z,h,.073,.009,mahogany,8);
    round(x,z,h+.01,.042,.013,glass,8);
    round(x,z,h+.018,.008,.072,glass,6);
    profile(x,z,h+.079,[[0,.032,.032],[.032,.087,.087],[.074,.118,.118],[.084,.127,.127]],
      id%2?0x943d34:0xc98f41,{n:8,rounded:false});
    round(x,z,h+.157,.064,.016,glass,8);
  }
  function pendant(x,z,h,drop,scale=1){
    const b=h-drop;
    round(x,z,h-.078,.098*scale,.079,coal,9);
    round(x,z,b+.035,.012*scale,drop-.095,bronze,6);
    round(x,z,b-.54*scale,.073*scale,.612*scale,amber,9);
    for(let i=0;i<9;i++){
      const a=i*2*pi/9;
      round(x+.104*scale*Math.sin(a),z+.104*scale*Math.cos(a),b-.568*scale,.009,.651*scale,i%3?glass:brass,5);
    }
    round(x,z,b+.07*scale,.118*scale,.055,bronze,10);
    round(x,z,b-.575*scale,.099*scale,.019,pearl,10);
  }
  return {...s,...f,guest,lantern,drink,pendant};
}

function lounge(K,A,barSeats){
  const f=pavilion(K,A);
  const {box,solidBox,round,shade,sofa,person,guest,barrel,lantern,drink,sign}=f;
  // Dark narrow ceiling modules, black reveals and discrete warm pin-spots.
  // The GLB contains all the blinds behind the bar, and the wall of herbs.
  box(3.956,14.036,4.284,23.719,15.786,.09,0x302726);
  for(let i=0;i<12;i++){
    const x=-6.997+1.996*i;
    box(x,14.038,4.18,.069,15.755,.124,coal);
    for(let j=0;j<5;j++){
      const z=7.703+j*3.16;
      box(x+.983,z,4.253,1.872,3.126,.049,i%2?0x453129:0x3c2d28);
      if((i+j)%2===0&&i<10)for(const d of [-1,1]){
        round(x+.246,z+.119*d,4.118,.103,.149,iron,8);
        round(x+.246,z+.119*d,4.109,.067,.022,pearl,8);
      }
    }
  }
  for(const z of [6.143,21.826])box(3.941,z,4.121,23.796,.167,.144,coal);
  for(const x of [-7.854,-5.841,-3.822,-1.808,.204,2.236,5.786,7.809,9.842,11.851,13.873,15.854]){
    box(x,6.099,.031,.107,.153,4.199,iron);
    box(x,6.097,.218,.116,.166,.081,bronze);
  }
  for(const h of [2.771,3.981])box(4,6.102,h,23.87,.138,.092,iron);
  for(const z of [6.69,8.691,10.677,12.672,14.69,16.71,18.707,21.348]){
    box(-7.869,z,.045,.182,.079,4.158,iron);
  }
  for(const h of [2.791,3.979])box(-7.848,14.108,h,.161,15.713,.081,iron);
  for(const [i,z]of [9.006,13.632,17.773].entries()){
    const x=-4.716;
    shade(-6.366,z,.882,1.756,0,.068);
    sofa(-6.359,z,pi/2,i===2?2.393:3.052,i%2?0x865039:0x975d43);
    solidBox(x,z,.429,1.188,.808,.054,0xb79b84);
    box(x,z,.02,.069,.067,.439,coal);
    box(x,z,.044,.542,.516,.037,bronze);
    shade(x,z,.878,.786,0,.06);
    lantern(x,z,.484,.678);
    drink(x-.356,z-.052,.486,i);
    drink(x+.284,z+.149,.486,i+5);
    for(let s of [-1,1])barrel(-3.592,z+s*.493,-pi/2+.321*s,0x6e4735,{back:.798});
    guest(-6.323,z+.399,pi*.56,i+3,.055);
    if(i===0)guest(-6.276,z-.534,pi*.45,i+6,.055);
    if(i!==1)guest(-3.602,z+.484,-1.249,7-i,.055);
  }
  for(const [i,x]of barSeats.entries()){
    const z=14.25-x;
    // The saddle seats sit 31 cm above the lounge cushions. Keep the
    // guests' shoes at the height of the welded stool rail.
    if([0,2,3,5].includes(i))guest(11.003,z,pi/2+(i%2?-.137:.035),i+3,.342);
    if(i%2===0)drink(11.617,z-.184,1.089,i);
  }
  for(const [i,z]of [11.207,16.694].entries())person(13.359,z,-pi/2+(i?.336:-.098),0x363537,'shirt',1.702+i*.066);
  // Keep the principal axis at x=4 and the sightline to the glazed entrance open.
  for(const [j,z]of [10.649,16.711].entries()){
    const x=1.179;
    box(x,z,.059,2.878,3.452,.014,{tex:'jwLoungeRug',color:0x8d7762});
    sofa(x,z+1.209,pi,2.341,j?0x754235:0x84533b);
    for(const k of [-1,1])barrel(x+k*.613,z-1.249,k*-.263,0x92583f,{back:.846});
    solidBox(x,z,.437,1.649,.794,.06,0x764c37);
    for(const k of [-1,1])box(x+.648*k,z,.05,.053,.663,.39,iron);
    lantern(x,z,.499,.832);
    drink(x-.503,z-.159,.499,j);
    drink(x+.461,z+.135,.499,j+1);
    if(j)guest(x-.327,z+1.15,pi-.08,6,.055);
    guest(x+.592,z-1.267,-.226,j+2,.056);
  }
  // A framed sideboard beside the entry. Herbs behind it stay visible.
  box(4.037,21.846,2.999,4.961,.107,1.435,0x3c2b24);
  box(4.037,21.766,3.161,4.793,.097,.862,0x563d31);
  sign('MOBO  BAR',4.037,21.698,3.605,3.774,.618,'N',null,'#ead3ae',{font:'Georgia, serif'});
  for(const h of [.205,2.879])box(10.115,21.872,h,10.351,.065,.043,brass);
  person(5.219,18.739,1.639,0x56433c,'suit',1.791);
  person(6.181,19.062,-2.118,0x704b42,'knit',1.641);
}

function foyer(K,A){
  const {box,round,sign,pendant,lantern,person,barrel,guest}=pavilion(K,A);
  box(4.002,31,3.975,23.593,17.834,.138,0x5a4034);
  for(let j=0;j<10;j++){
    const z=22.777+j*1.826;
    box(4.029,z,3.851,23.533,.069,.129,0x372a24);
    if(j%2===0)for(const x of [1.092,4.115,7.231]){
      round(x,z,3.821,.107,.053,brass,8);
      round(x,z,3.812,.081,.018,amber,8);
    }
  }
  // Two routes from the cellar stay open either side of the host's lectern.
  for(const z of [23.368,28.373,33.629,38.524])pendant(4.575,z,3.943,.705,1.193);
  for(const z of [24.016,26.013,28.031,30.049,31.95,33.972,35.987,37.989]){
    box(-.908,z,.032,.082,.079,3.856,iron);
    box(-.835,z,.113,.031,.046,3.421,bronze);
  }
  box(-.92,31,3.391,.126,14.078,.543,walnut);
  box(-.843,31,2.637,.087,3.173,.646,coal);
  sign('W I N E    C E L L A R',-.776,31,2.971,2.918,.384,'E',null,'#e4cc9f');
  for(const z of [24.094,37.916])box(-4.376,z,3.389,6.907,.147,.514,walnut);
  for(const k of [-1,1]){
    box(4.507,31+.707*k,.117,.818,.071,1.068,bronze);
    box(4.088,31+.577*k,.151,.037,.055,.921,brass);
    box(4.507,31+.606*k,1.139,.914,.182,.059,0x9a7756);
  }
  box(4.513,31,1.155,.915,1.524,.039,0x72513c);
  lantern(4.479,30.555,1.204,.718);
  box(4.344,31.172,1.201,.471,.416,.024,0x46312a);
  box(4.344,31.172,1.221,.414,.377,.013,0xffefdb);
  for(let j=0;j<9;j++)box(4.197+j*.036,31.164,1.235,.008,.286,.003,0x795c43);
  for(const [i,z]of [25.993,36.041].entries()){
    for(const s of [-1,1])barrel(7.57,z+.544*s,-pi/2+s*.219,i?0x837452:0x664b3a);
    guest(7.574,z+.532,-1.305,i+1);
    round(6.713,z,.023,.146,.376,bronze,12);
    round(6.713,z,.369,.303,.052,stone,14);
    lantern(6.713,z,.429,.621);
  }
  person(3.365,31.118,1.631,0x9a876c,'suit',1.792);
  person(-3.306,29.374,.954,0x392f29,'suit',1.718);
}

function grill(K,A){
  const {box,round,lantern,shade,guest,person,barrel,sign,rod,pendant}=pavilion(K,A);
  // Blender's garden window and striped wall lamps still own their trim
  // and the table settings. Only guest silhouettes and light wells are new.
  for(const [j,z]of [43.5,47.5,51.5,55.5].entries()){
    barrel(-4.64,z,-pi/2,0x66523e,{size:.934,back:.793});
    if(j===0||j===2)guest(-4.64,z,-pi/2+.051,j+5);
    if(j!==1)guest(-6.448,z+.252,pi/2+.148,j+1);
    shade(-5.514,z,.892,.774);
    lantern(-5.507,z+.269,.741,.527);
    for(const [i,x]of [-1.5,2.5,6.5].entries()){
      const n=j*3+i;
      shade(x,z,.897,.899);
      if(n%3===1||n===3||n===8){
        guest(x+.88,z,-pi/2+.051,n+2);
        guest(x-.88,z,pi/2+.141,n+4);
        if(n===4)guest(x,z-.888,.111,6);
      }
    }
  }
  for(let i=0;i<8;i++){
    const x=-6.48+i*2.828;
    box(x,48.964,4.299,.069,17.651,.201,0x423934);
    for(let j=0;j<6;j++){
      const z=41.232+j*2.964;
      if((j+i)%2===0){round(x,z,4.252,.089,.052,0x58483e,9);round(x,z,4.244,.052,.016,amber,9);}
    }
  }
  // Restaurant kitchen. Retain the authored wood-fired grill model and
  // sightline above the central pass. Offset the chefs from the worktop.
  box(11.587,49,1,1.286,14.036,.054,'jwDarkMarble');
  for(let i=0;i<50;i++)box(10.949,42.208+i*.278,.158,.094,.067,.746,i%4?0x7a5235:0x4c3526);
  box(10.871,49,.869,.042,13.751,.023,amber);
  box(10.87,49,.101,.074,13.778,.037,bronze);
  for(const z of [42.789,45.928,52.793,55.127]){
    lantern(11.27,z,1.067,.917);
    for(let j=0;j<6;j++)round(11.771,z+.169,1.055+.022*j,.171,.021,silk,12);
    box(11.521,z-.409,1.056,.437,.311,.071,mahogany);
    for(let k=0;k<6;k++)round(11.413+(k%3)*.104,z-.443+.097*Math.floor(k/3),1.124,.057,.037,k%2?0x829152:0xb36745,7);
    pendant(11.384,z,4.45,1.364,1.031);
  }
  for(const [i,z]of [43.478,46.269,50.658,54.407].entries()){
    // Idle head motion is continuous. Static hats are not anchored to
    // the visitors' skeletons, so use their actual hair silhouettes.
    const h=[1.769,1.712,1.622,1.807][i];
    const x=12.946+i%2*.09;
    person(x,z,-pi/2+(i%2?.376:-.273),0xe8e3d8,'shirt',h);

  }
  for(const x of [10.972,11.764])rod([x,2.557,42.783],[x,2.557,55.078],.018,bronze);
  box(3.568,40.236,3.083,7.271,.069,1.196,0x392e27);
  sign('THE   MARGAUX   GRILL',3.568,40.31,3.705,6.426,.595,'S',null,'#ddc398',{font:'Georgia, serif'});
}

export function pavilionInteriors(K,A,barSeats){
  lounge(K,A,barSeats);
  foyer(K,A);
  grill(K,A);
}

// Slender orchard rows, a grey gravel strip and inset cream stepping
// stones, as seen in the garden and rooftop photographs. The lawn edges
// remain the original physical border. Finish each planter from within it.
function planting(K,A,f,lawns){
  const {vertex,patch,box,rod}=f;
  const rnd=K.rand(413245);
  const blossom=(x,z,h,s,m)=>{
    const [a,b]=A.P(x,z);
    K.dome({x:a,z:b,y:A.y+h,rx:s,rz:s*.882,ry:s*(.739+.231*rnd()),seg:6,rings:2,hemi:true,mat:m});
  };
  const leaf=(u,v,h,w,t,dx,dz,c)=>{
    const l=Math.hypot(dx,dz)||1,a=dz/l*w,b=-dx/l*w;
    const root=vertex(u-a*.457,h,v-b*.457),tip=vertex(u+dx,h+t,v+dz);
    const ridge=vertex(u+dx*.451+a*.106,h+t*.612,v+dz*.451+b*.106);
    for(const s of [-1,1]){
      const elbow=vertex(u+dx*.443+a*s,h+t*.48,v+dz*.443+b*s);
      patch(c,[root,elbow,tip,ridge],s*a*t-dx*.11,w*l*.56,s*b*t-dz*.11);
    }
  };
  const grass=(x,z,h,s,colour,n)=>{
    for(let j=0;j<n;j++){
      const a=2.399*j+x*3.675+z,t=s*(.402+.746*rnd()),r=s*(.249+.644*rnd());
      leaf(x,z,h,s*(j%2?.081:.159),t,r*Math.cos(a),r*Math.sin(a),colour[j%colour.length]);
    }
  };
  for(const [i,[a,b,c,d]]of lawns.entries()){
    const h=.55,w=c-a;
    // A dark gravel face with a concrete edge. Fill the former empty
    // planter from within, so every tree has a visible root bed.
    box((a+c)*.5,(b+d)*.5,h-.056,w-.227,d-b-.228,.063,0x443e34);
    for(let j=0;j<12;j++){
      const z=b+(j+.5)*4;
      box((a+c)*.5,z,h,w-.73,3.902,.015,j%4===2?0x73673c:0x465132);
      const u=(a+c)*.5+(i===2?.917:0);
      const palette=j%5===2?reed:j%3===1?frame:jade;
      for(const s of [-1,1]){
        for(let m=0;m<7;m++){
          const x=(s<0?a:c)-s*(.856+.423*rnd()),v=z+(m-3)*.497+.181*rnd();
          blossom(x,v,h+.019,.423+.251*rnd(),palette[(m+2*j)%palette.length]);
          if(m%2)grass(x,v,h+.249,.42+rnd()*.306,palette,7);
          for(let k=0;k<6;k++){
            const alpha=m*3.579+k*2.396;
            const dx=Math.cos(alpha),dz=Math.sin(alpha);
            const u=x+dx*.388,v0=v+dz*.332;
            leaf(u,v0,h+.167,.117,.169+rnd()*.184,dx*.328,dz*.322,palette[(m+k)%palette.length]);
          }
          if((m+j*3)%6===0){
            for(let k=0;k<4;k++){
              const x0=x+.186*Math.cos(k*2.399),v0=v+.186*Math.sin(k*2.399);
              const tip=h+.555+.246*rnd();
              rod([x,h+.181,v],[x0,tip,v0],.008,0x577045,4);
              blossom(x0,v0,tip,.098,k===0?0xae766b:0xd5bea3);
            }
          }
        }
      }
      for(let k=0;k<(i===2?11:6);k++){
        const x=a+1.494+(w-2.988)*rnd(),v=z+3.2*(rnd()-.5);
        blossom(x,v,h,.547+.313*rnd(),palette[(k+5)%palette.length]);
      }
      if((i+j)%3===0)grass(u,z,h+.389,.745,reed,12);
    }
    for(const s of [-1,1]){
      const x=s<0?a:c;
      box(x,b+24,.478,.524,48,.079,0x5a5449);
      box(x+.253*s,b+24,.115,.024,48,.098,0x443d34);
      for(let j=0;j<16;j++)box(x,b+1.5+j*3,.552,.526,2.978,.034,j%3?0x8c8372:0x7f796c);
    }
  }
}

function courtyard(K,A,f){
  const {box,sign,rod,shade,round,person,guest,solidBox}=f;
  const jet=0xb3d4dc,cap=0x7596a0;
  for(const [i,[z0,z1,count]]of [[5.756,22.277,16],[39.724,56.282,16]].entries()){
    const d=(z1-z0)/count;
    box(-20.5,(z0+z1)/2,.041,2.634,z1-z0,.008,0x484740);
    for(let j=0;j<count;j++){
      const z=z0+(j+.5)*d;
      box(-20.5,z,.05,2.263,d-.069,.009,j%3?0xc3bfb5:0xd4d0c7);
      if((j+i)%5===0)for(const s of [-1,1]){
        box(-20.5+1.232*s,z,.049,.132,.411,.024,bronze);
        box(-20.5+1.232*s,z,.071,.061,.327,.014,amber);
      }
    }
  }
  for(const x of [-22.948,-18.056]){
    for(let j=0;j<34;j++)box(x,6.401+j*1.474,.036,1.61,1.459,.011,j%3?0x8c8580:0x978f87);
  }
  // Flush copings and ripples rather than luminous cylindrical markers.
  for(const x of [-22.009,-18.991])for(let j=0;j<10;j++){
    const z=23.352+j*1.699;
    box(x,z,.131,.123,1.689,.424,j%3?0x595248:0x685e51);
    box(x,z,.552,.276,1.689,.041,0xa49b8a);
  }
  for(const z of [22.74,39.26]){
    box(-20.5,z,.057,3.102,.531,.481,0x575047);
    box(-20.5,z,.552,3.116,.482,.041,0xb0a994);
  }
  for(let i=0;i<6;i++){
    const x=-21.3+(i%3)*.8,z=27+Math.floor(i/3)*8;
    const h=i%3===1?.773:.446;
    round(x,z,.573,.067,.041,bronze,9);
    for(let j=0;j<5;j++){
      const a=j*2.399,r=i%3===1?.261:.174;
      const pt=t=>[x+Math.cos(a)*r*t,.589+4*h*t*(1-t),z+Math.sin(a)*r*t];
      for(let k=0;k<5;k++)rod(pt(k*.2),pt((k+1)*.2),k<2?.015:.011,k===0?cap:jet,4);
    }
    for(let j=0;j<12;j++){
      const pt=t=>[x+Math.cos(t)*.317,.584,z+Math.sin(t)*.316];
      rod(pt(pi*j/6),pt(pi*(j+1)/6),.005,water,4);
    }
  }
  // Oak plaque in a powder-coated frame to one side of the garden path.
  // No suspended text across the skyline or at a guest's head.
  const x=-18.13,z=8.1;
  for(let s of [-1,1]){
    box(x+s*.633,z,.047,.067,.082,1.573,iron);
    box(x+s*.633,z,.027,.162,.169,.064,coal);
  }
  box(x,z,1.583,1.331,.087,.072,iron);
  box(x,z,.689,1.208,.048,.806,walnut);
  box(x,z-.031,.734,1.134,.041,.726,0xbe8860);
  sign(['JW','garden'],x,z-.061,1.102,.914,.569,'N',null,'#352719',{font:'Georgia, serif'});
  sign('JW  GARDEN',x,z+.04,1.076,1.007,.372,'S',null,'#ffe0ae');
  for(const [i,[x,z,d]]of [[-23.3,46,1],[-17.7,46,-1],[-23.3,18,1],[-17.7,18,-1],[-9.3,30,-1],[17.4,30,1]].entries()){
    shade(x,z,.627,1.298,0,.061);
    solidBox(x,z,.368,.576,2.039,.077,mahogany);
    for(const s of [-1,1]){
      box(x,z+.822*s,.029,.534,.068,.361,iron);
      box(x-.264*d,z+.833*s,.412,.044,.051,.389,iron);
    }
    for(let j=0;j<6;j++)box(x+(j-2.5)*.093,z,.442,.079,2.071,.027,j%2?0x9b6849:0xad7756);
    for(let j=0;j<3;j++)box(x-.275*d,z,.55+j*.104,.061,2.016,.087,0xa36c47);
    if(i%3!==0)guest(x,z+.176,pi/2*d,i+4,.044);
  }
  for(const [i,[x,z,r]]of [[-18.831,12.337,-.633],[-19.293,13.073,2.662],
    [-21.884,19.85,2.947],[-22.526,35.52,1.538],[-18.391,44.624,2.543],[-9.741,10.166,-1.341],
    [-10.227,10.845,2.256],[17.472,20.347,.627]].entries())person(x,z,r,hues[i],clothes[i],1.628+.023*i);
}

function umbrellas(K,A,f){
  const {box,round,rod,vertex,patch,person}=f,s=diningFurniture(K,{...A,y:A.y+.033});
  const bench=[[ -5,2.8],[0,2.5],[9,2.5],[14,2.8]];
  for(const [i,[x,z]]of bench.entries()){
    A.ROUND(x,z,A.y+.039,.534,.736,0xb58d68);
    f.shade(x,z,.861,.786,0,.056);
    for(let j=0;j<4;j++){
      const a=pi*(.25+j*.5),u=x+.871*Math.sin(a),v=z+.871*Math.cos(a);
      s.barrel(u,v,a+pi,0x887960,{size:.921});
      A.PLACESETTING(x,z,A.y+.78,Math.sin(a),Math.cos(a));
      if(j===0||j===2&&i!==1)f.guest(u,v,a+pi,i+j+3,.053);
    }
    round(x,z,.783,.034,1.976,bronze,8);
    round(x,z,2.763,.067,.144,bronze,9);
    const pt=(a,r,h)=>vertex(x+Math.sin(a)*r,h,z+Math.cos(a)*r);
    for(let k=0;k<10;k++){
      const a=k*pi*.2,b=(k+1)*pi*.2,m=(a+b)*.5;
      const t=pt(a,.039,2.732),u=pt(b,.039,2.732),end=pt(b,1.427,2.252),start=pt(a,1.427,2.252);
      const nx=Math.sin(m)*.344,nz=Math.cos(m)*.344;
      patch(k%3?silk:0xf4e8d8,[t,u,end,start],nx,1,nz);
      patch(k%3?0xcec1aa:0xe2d0bb,[t,u,end,start],-nx,-1,-nz);
      patch(0xd9c9b2,[start,end,pt(b,1.428,2.167),pt(a,1.428,2.167)],Math.sin(m),0,Math.cos(m));
      rod([x,2.69,z],[x+1.414*Math.sin(a),2.218,z+1.414*Math.cos(a)],.011,bronze,5);
      if(k%2===0)rod([x,2.233,z],[x+.643*Math.sin(a),2.478,z+.643*Math.cos(a)],.018,bronze,5);
    }
  }
  for(const z of [.698,5.479]){
    box(4.036,z,2.658,23.128,.119,.281,0x40332b);
    box(4.036,z,2.936,23.128,.197,.101,0x4b4034);
  }
  const rnd=K.rand(3137);
  for(let k=0;k<45;k++){
    const x=-7.437+k*.512;
    box(x,3.114,3.094,.134,5.37,.12,k%2?0x5b4234:0x674e3b);
    if(x>2.2&&x<5.8)continue;
    for(let j=0;j<4;j++){
      const z=.645+rnd()*4.892;
      const [u,v]=A.P(x,z);
      K.dome({x:u,z:v,y:A.y+3.19,rx:.436,rz:.669,ry:.247+rnd()*.163,mat:jade[k%6],seg:5,rings:2,hemi:false});
      if(j){
        const d=z<3?.715:5.374,l=.117+rnd()*.613;
        rod([x,3.118,d],[x+.074,3.118-l,d],.017,0x584531,5);
        for(let k=1;k<=5;k++){
          const [u,v]=A.P(x+.047+Math.sin(k*3.79)*.047,d);
          K.dome({x:u,z:v,y:A.y+3.115-k*l*.197,rx:.076,rz:.056,ry:.099,mat:jade[k%6],seg:5,rings:2,hemi:false});
        }
      }
    }
  }
  person(5.751,3.874,1.768,0x4f5148,'coat',1.714);
  person(6.439,3.661,-.959,0xa98064,'knit',1.638);
}

export function pavilionGarden(K,A,lawns){
  const f=pavilion(K,A);
  planting(K,A,f,lawns);
  courtyard(K,A,f);
  umbrellas(K,A,f);
}
