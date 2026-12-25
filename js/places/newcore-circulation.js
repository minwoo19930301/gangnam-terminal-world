// Vertical circulation uses the kit's interactive lift and the surveyed
// floor list. Only the removable finishes, handrail returns and signs are here.
import { contact, counterSign, lightingTrack } from './newcore-shopfit.js';
const clear={solid:false};
const cap={solid:false,skip:['bottom']};
const dark=0x363735,iron=0x65676a,silver=0xb1ada3,brass=0xb18d5d;
const warm={tex:'emit',color:0xffecd1};
const brushed={tex:'metal',color:0xb8ad9c};
const stone='nc-travertine';

export function liftLobby(F,origin,floor,levels,number) {
  const {K,angle,Q,B,S}=F,[u,v]=origin,y=floor.y;
  const open=floor.label==='옥상',garage=number===0;
  const trim=garage?0x555f62:dark;
  const finish=open||garage?0xd7d8d6:stone;
  const top=garage?2.78:open?3.12:2.93;
  K.detail({name:(number?number+'관':'주차동')+' 승강기 '+floor.label,floor:floor.label,
    poly:Q(u-4,v-5,u+3,v+1.52),y0:y,y1:y+top+.09},()=>{
    // Front hardware, arrow panel and LED floor marker are separate, shared
    // kit assets. Their panel is at du=-.795, v-1.406.
    for(const side of [-1,1]){
      const a=u+side;
      B(a,y+.017,v-1.346,.607,top-.021,.055,finish,clear);
      B(a+side*.178,y+.142,v-1.388,.036,top-.302,.041,brass,clear);
      B(a+side*.301,y+.042,v-1.253,.074,top-.058,.33,trim,clear);
      B(a+side*.325,y+.054,v,.056,top-.055,2.49,finish,clear);
      B(a+side*.342,y+.033,v,.043,.147,2.55,trim,clear);
      B(a,y+.03,v-1.391,.623,.116,.04,trim,clear);
      B(a-side*.295,y+.008,v-1.389,.036,2.267,.057,brushed,clear);
      B(a-side*.334,y+.111,v-1.434,.018,2.137,.016,warm,clear);
      for(const yy of [.944,1.847,2.684])if(yy<top-.137)
        B(a,y+yy,v-1.385,.583,.019,.021,iron,clear);
      // Interior wall panels go no farther into the cabin than the handrail.
      const x=a+side*.153;
      B(x,y+.046,v,.028,2.289,2.197,brushed,clear);
      B(x-side*.026,y+.208,v,.021,1.832,1.948,side<0?stone:0xb8b4ac,clear);
      B(x-side*.109,y+.863,v,.053,.046,1.93,silver,clear);
      for(const s of [-1,1]) {
        B(x-side*.071,y+.851,v+s*.851,.122,.044,.048,iron,clear);
        B(x-side*.041,y+.164,v+s*.98,.02,2.127,.037,brass,clear);
      }
    }
    B(u,y+2.277,v-1.35,1.406,top-2.277,.059,trim,clear);
    B(u,y+top-.118,v-1.414,2.676,.103,.241,silver,clear);
    B(u,y+top-.129,v-1.419,2.535,.022,.288,warm,clear);
    B(u,y+2.311,v-1.414,1.414,.031,.069,brushed,clear);
    B(u,y+.001,v-1.587,1.345,.013,.195,brushed,clear);
    for(const d of [-1.651,-1.587,-1.522])B(u,y+.014,v+d,1.296,.009,.017,trim,clear);
    // Mirror, rear oak kick panel and luminous ceiling tray.
    B(u,y+.057,v+1.153,2.269,2.183,.067,0x706455,clear);
    B(u,y+.92,v+1.096,1.934,1.21,.066,{tex:'glass',color:0x797b72},clear);
    B(u,y+.124,v+1.078,1.958,.719,.036,0xd0be9f,clear);
    B(u,y+.903,v+1.036,1.992,.036,.049,silver,clear);
    B(u,y+2.311,v,2.322,.096,2.366,iron,clear);
    B(u,y+2.297,v,1.989,.028,1.927,warm,clear);
    for(const x of [-.688,0,.688])B(u+x,y+2.288,v,.034,.016,1.992,silver,clear);
    const board=u+.988;
    B(board,y+1.237,v-1.407,.246,.513,.038,trim,clear);
    for(const [j,l] of levels.entries()){
      const x=board+(j%2?.05:-.05),h=y+1.326+Math.floor(j/2)*.141;
      B(x,h-.036,v-1.436,.078,.078,.018,l===floor?0xe3cda1:0xc0b9ac,clear);
      S(l.label,x,h,v-1.44,.064,.047,null,{fg:'#2d3136',padding:.018,pxPerM:215});
    }
    const signW=garage?2.022:2.371;
    B(u,y+2.697,v-1.414,signW,.181,.039,trim,clear);
    S(floor.name,u,y+2.789,v-1.444,signW-.126,.139,null,{fg:'#f1e9dc',padding:.014});
    if(!open) {
      contact(F,u,y+.026,v-1.938,3.872,1.763);
      for(const side of [-1,1]) {
        const x=u+side*.634;
        B(x,y+.029,v-2.252,.434,.014,.421,0xbba56f,clear);
        for(let i=0;i<5;i++)B(x+(i-2)*.074,y+.043,v-2.259,.025,.007,.35,0xd5bd84,clear);
      }
    }
    if(!open&&!garage)
      counterSign(F,'엘리베이터',u,y+2.097,v+1.331,1.377,.19,{bg:'#3d3937'});
    if(number&&floor.y===0)
      F.person(u-1.627,y+.019,v-2.993,{h:1.582+number*.034,rotY:angle+.637});
  });
}

function flightTrim(F,y,lo,w,lane,a,b,n) {
  const {B,P,K,angle}=F;
  // Fine anti-slip inserts on the leading edge of each tread. Every insert
  // sits above the tread made by the unmodified stairs helper.
  const dx=(b-a)/n;
  for(let j=0;j<n;j++){
    const x=a+(j+.133)*dx;
    B(x,y+(j+1)*lo/n+.003,lane,.049,.009,w-.102,0x979285,clear);
  }
  // Flat metal return along the sloping flight. No new floor or collision.
  for(const side of [-1,1]) {
    const p=(u,h,v)=>{
      const [x,z]=P(u,lane+side*(w/2-.014)+v);
      return [x,y+h,z];
    };
    const length=Math.abs(b-a),rise=lo/length;
    const line=(z0,z1,h0,h1)=>[p(a,h0,z0),p(b,h0+lo,z0),p(b,h1+lo,z1),p(a,h1,z1)];
    const normal=(x,y,z)=>{
      const r=Math.hypot(x,y,z),s=Math.sin(angle),c=Math.cos(angle);
      return [(x*c+z*s)/r,y/r,(z*c-x*s)/r];
    };
    K.quad(brass,line(-.037,.037,1.091,1.091),normal(-rise*Math.sign(dx),1,0));
    for(const k of [-1,1])K.quad(iron,line(k*.037,k*.037,1.001,1.091),normal(0,0,k));
    for(let j=0;j<=5;j++){
      const t=Math.min(.963,.035+j*.19);
      B(a+(b-a)*t,y+t*lo+.128,lane+side*(w/2-.014),.039,.924,.046,iron,clear);
    }
  }
}

export function stairTrim(F,floor,next,core) {
  if(!next)return;
  const {K,Q,B}=F,{a,b,v0,v1}=core,legs=next.y-floor.y>6?4:2;
  const h=(next.y-floor.y)/legs;
  K.detail({name:'계단 논슬립과 난간 '+floor.label,floor:floor.label,
    poly:Q(a-.5,v0-1.5,b+3.1,v1+1.5),y0:floor.y,y1:next.y+1.13},()=>{
    for(let k=0;k<legs;k++){
      const y=floor.y+k*h,n=Math.max(1,Math.round(h/.17));
      const ua=legs===4&&k>0&&k<legs-1?a+2.5:a,out=k%2===0;
      flightTrim(F,y,h,2.4,out?v0:v1,out?ua:b,out?b:ua,n);
    }
    if(floor.y>=0) {
      for(const v of [v0-1.419,v1+1.419]){
        B((a+b)/2+1.391,floor.y+1.024,v,b-a+3.254,.078,.118,iron,clear);
        for(let i=0;i<8;i++)B(a+i*1.455,floor.y+.069,v,.061,.96,.06,silver,clear);
      }
    }
    if(next.label!=='옥상')
      lightingTrack(F,(a+b)*.5,next.y-.663,v0-1.732,b-a,4,iron,warm);
  });
}
