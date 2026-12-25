// Sweep a rounded cushion from its hidden, flattened rear face to a
// crowned front. The back panel uses the same form, tilted about the
// local U axis. A single contrast band follows the actual welt.
function pad(F,x,z,h,w,d,t,fabric,welt,facing=0,tilt=.109){
  const {K,C,S,at}=F.L;
  const y=(F.y??F.L.floors[2].y)+h;
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const frame=(a,b,q)=>facing?[a,facing*(q*c-b*s),b*c+q*s]:[a,b,q];
  function point(a,b,q){
    const [u,v,height]=frame(a,b,q);
    return at(x+u,z+v,y+height);
  }
  function normal(a,b,q){
    const [u,v,ny]=frame(a,b,q),n=Math.hypot(u,v,ny);
    return [(C*u+S*v)/n,ny/n,(C*v-S*u)/n];
  }
  const r=Math.min(w*.163,d*.175,t*.49);
  const profile=[[-.5,.66],[-.318,.095],[-.132,0],[-.064,0],[.213,.021],[.412,.291],[.5,.875]];
  // Sample both tangent points and the arc midpoint. Long flat
  // stretches receive the same stable surface normal along their edge.
  let first,last;
  for(let row=0;row<profile.length;row++){
    const [lift,tuck]=profile[row],ring=[];
    for(let j=0;j<4;j++){
      const u=(j===0||j===3?1:-1)*(w/2-r),v=(j<2?1:-1)*(d/2-r);
      for(let k=0;k<=2;k++){
        const a=(2*j+k)*Math.PI/4;
        ring.push(point(u+Math.cos(a)*r*(1-tuck),v+Math.sin(a)*r*(1-tuck),lift*t));
      }
    }
    if(last){
      const [a,b]=profile[row-1],slope=r*(tuck-b)/(t*(lift-a));
      for(let i=0;i<12;i++){
        const j=(i+1)%12;
        const angle=(Math.floor(i/3)*2+[.5,1.5,2][i%3])*Math.PI/4;
        K.quad(row===3?welt:fabric,[last[i],last[j],ring[j],ring[i]],
          normal(Math.cos(angle),Math.sin(angle),slope));
      }
    }else first=ring;
    last=ring;
  }
  for(const side of [-1,1]){
    const ring=side<0?first:last,centre=point(0,0,side*t/2),n=normal(0,0,side);
    for(let i=0;i<12;i++)K.triangle(fabric,[centre,ring[i],ring[(i+1)%12]],n,[[.5,.5],[1,0],[0,1]]);
  }
}

// Match the flat tread of the old seat while rounding the visible edge.
// The seat is a low walkable surface, not a new vertical collision wall.
function seatTop(F,x,z,h,w,d){
  const {K,rect}=F.L;
  K.phys.addSurface(rect(x-w/2,z-d/2,x+w/2,z+d/2),(F.y??F.L.floors[2].y)+h,{tag:'lebon'});
}

const steel={tex:'metal',color:0xacafaa,gloss:.51};
const dark=0x28373a;
export function clinicRow(F,x,z,count,face){
  const {B,solid,rod}=F;
  const w=count*.686;
  // Slender cantilever frames and the ends retain the same rail collision.
  for(const s of [-1,1]){
    B(x,z+s*.181,.188,w-.062,.064,.078,dark);
    const end=x+s*(w-.126)/2;
    solid(end,z,.015,.063,.548,.579,0x8a9292);
    pad(F,end,z,.607,.087,.573,.052,0x4d6263,dark);
  }
  for(let j=0;j<count;j++){
    const u=x+(j-(count-1)/2)*.686;
    const tint=[0x879f9b,0x708e91,0x68868b,0x708e91][j%4];
    seatTop(F,u,z,.462,.656,.581);
    B(u,z,.274,.617,.509,.059,0x566064);
    B(u,z+face*.045,.306,.628,.467,.027,steel);
    pad(F,u,z,.3925,.656,.581,.139,tint,0x536e72);
    pad(F,u,z-face*.295,.709,.656,.565,.143,tint,0x536e72,face);
    // Rounded clip under each backrest and a narrow rear cover.
    B(u,z-face*.379,.576,.107,.032,.188,steel);
    rod([u,z-face*.229,.268],[u,z-face*.381,.606],.048,0x686f6d);
    if(j%3===1){
      B(u,z,.018,.093,.507,.045,dark);
      B(u,z,.041,.063,.347,.17,steel);
    }
  }
}

export function carrier(F,u,v,h,color){
  const {B,rod}=F;
  pad(F,u,v,h+.068,.521,.408,.136,color,dark);
  pad(F,u,v,h+.251,.503,.387,.315,0xe5e4dc,0x737d76);
  pad(F,u,v,h+.410,.474,.363,.076,color,0xc5c5b8);
  // Recessed grille, perimeter lip and latch. The side slots do not
  // run through the lid when the carrier is seen from a high angle.
  B(u,v-.193,h+.085,.355,.014,.283,dark);
  for(let j=-4;j<=4;j++)B(u+j*.038,v-.209,h+.099,.009,.012,.252,steel);
  for(const s of [-1,1]){
    B(u+s*.181,v-.208,h+.083,.026,.032,.279,color);
    B(u,v-.207,h+.214+s*.141,.378,.026,.024,color);
    for(let i=-3;i<=3;i++)B(u+s*.251,v+i*.033,h+.255,.006,.016,.065,dark);
    rod([u+s*.107,v,h+.446],[u+s*.079,v,h+.516],.024,color);
  }
  B(u,v-.218,h+.221,.347,.012,.011,0x8e9899);
  B(u+.151,v-.222,h+.183,.034,.023,.064,0xd3ab72);
  B(u,v,h+.509,.186,.026,.024,color);
}

export function officeSofa(F,x,index){
  const {B,fi}=F,z=37.15,bronze=fi===7;
  const body=bronze?0x845f4a:0x50595c,welt=bronze?0x614738:0x414c50;
  const cover=bronze?[0xa47c60,0x9b735a]:[0x768286,0x707c7d];
  seatTop(F,x,z,.452,3.546,.886);
  for(const s of [-1,0,1]){
    B(x+s*1.584,z,.045,.054,.701,.081,steel);
    for(const k of [-1,1])B(x+s*1.584,z+k*.308,.015,.065,.068,.041,dark);
  }
  pad(F,x,z,.223,3.532,.876,.222,body,welt);
  const count=index===2?5:4,step=3.239/count;
  for(let j=0;j<count;j++){
    const u=x+(j-(count-1)/2)*step,tone=cover[(j+index)%2];
    pad(F,u,z-.049,.378,step-.011,.778,.148,tone,welt);
    pad(F,u,z+.320,.744,step-.013,.648,.184,tone,welt,-1,.118);
    // Two shallow pulls per back panel.
    for(const s of [-1,1])B(u+s*step*.223,z+.224,.711,.022,.012,.024,body);
  }
  for(const s of [-1,1])pad(F,x+s*1.691,z,.439,.155,.854,.415,body,welt);
}

export function readingTable(F,x,j){
  const {B,T}=F;
  const z=35.671,colors=[0x515f5e,0xac7868,0xe7dec8,0x72858d,0xbc9c78];
  for(let i=0;i<3;i++){
    const u=x-.421+i*.046,v=z-i*.024,h=.466+i*.019,c=colors[j+i];
    B(u,v,h,.302,.382,.018,c);
    B(u+.003,v,h+.003,.299,.385,.011,0xe4ddd0);
    B(u,v,h+.018,.302,.382,.002,c);
    if(i===2){
      const ink=j===0?dark:0xebe2cf;
      B(u-.034,v+.123,h+.020,.171,.034,.002,ink);
      for(let n=0;n<4;n++)B(u-.06,v-.033-n*.028,h+.020,.114-n*.011,.007,.002,ink);
      B(u+.067,v-.021,h+.020,.087,.151,.002,ink);
    }
  }
  // A recessed tray on the centre table. Keep the printed piles clear.
  if(j!==1)return;
  B(x+.323,z,.466,.537,.309,.014,0x695446);
  for(const s of [-1,1]){
    const u=x+.321+s*.121,v=z-s*.017;
    T(u,v,.480,.092,.009,0xdbd4c4,14);
    T(u,v,.489,.055,.082,0xf0eae0,14);
    T(u,v,.571,.046,.002,0x633d2a,14);
    B(u+s*.074,v,.522,.012,.021,.034,0xf0eae0);
    for(const h of [.514,.553])B(u+s*.064,v,h,.031,.021,.009,0xf0eae0);
  }
}
