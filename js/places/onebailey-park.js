// The underpass follows the existing graded seam under Olympic-daero.
// All bent trims and gate lintels reference the same ramp and deck profile.
import {openWell} from './onebailey-wells.js';
import {riverArt} from './onebailey-river-art.js';
import {planting} from './onebailey-planting.js';
const pi=Math.PI,theta=Math.atan(.1719),factor=Math.hypot(1,.1719);
const steel=0x5c6769,metal=0x7a8789,bright=0xcbd1ce,shadow=0x3d494c,seal=0x546166;
const oak={tex:'wood',color:0xa4896d},glow={tex:'emit',color:0xfff7df},cool={tex:'emit',color:0xf6fbff};
const clothes=[0x455569,0xa47369,0x639085,0xb8aa96,0x393e41,0x858648];
function fittings(K,{F,p,pt,Y0,YM,rot,d,n,len,strip}){
  const box=(at,y,w,l,h,mat,turn=0)=>{
    const [x,z]=at;
    K.box({x,z,y,w,h,d:l,mat,rotY:rot+turn,solid:false});
  };
  const B=(s,v,y,w,l,h,mat,turn)=>box(p(s,v),y,w,l,h,mat,turn);
  const D=(o,v,y,w,l,h,mat)=>box(pt(o,v),y,w*factor,l,h,mat,theta);
  const S=(text,s,v,y,w,h,face,style={})=>{
    const [x,z]=p(s,v);
    K.sign(text,{x,z,y,w,h,rotY:rot+face,fg:'#eef5f1',bg:null,pxPerM:160,...style});
  };
  const q=(a,b,y)=>{const z=p(a,b);return[z[0],y,z[1]];};
  const face=(sx,sy,sz)=>[sx*d[0]+sz*n[0],sy,sx*d[1]+sz*n[1]];
  const person=(s,v,y,r,j,browse=false)=>{
    const [x,z]=p(s,v);
    K.person(x,y,z,{rotY:rot+r,shirt:clothes[j%6],pants:0x454345,browse});
  };
  return {K,F,p,pt,Y0,YM,rot,d,n,len,strip,box,B,D,S,q,face,person};
}
function materials(K){
  K.texture('ob-slit-shine',512,96,(g,w,h)=>{
    const rnd=K.rand(7971);
    const a=g.createLinearGradient(0,0,w,0);
    for(const u of [0,1]){
      const side=u===0?1:-1;
      for(const [d,c]of [[0,'#119caf'],[.062,'#49d1e4'],[.084,'#dfe8f9'],[.115,'#7564d0'],[.237,'#41399e']])a.addColorStop(u+side*d,c);
    }
    a.addColorStop(.49,'#4e3495');
    g.fillStyle=a;g.fillRect(0,0,w,h);
    for(let i=0;i<3123;i++){
      g.fillStyle=rnd()>.5?'rgba(219,243,255,.29)':'rgba(195,132,218,.34)';
      g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1.6);
    }
    for(let i=0;i<337;i++){
      g.fillStyle=rnd()>.32?'#d0d7f0':'#f4f6ff';
      g.fillRect(rnd()*w,rnd()*h,2+rnd()*2,2+rnd()*2);
    }
    const b=g.createLinearGradient(0,0,0,h);
    b.addColorStop(0,'rgba(249,248,240,.76)');b.addColorStop(.292,'rgba(212,222,237,.11)');
    b.addColorStop(.857,'rgba(162,190,219,.2)');b.addColorStop(1,'rgba(235,234,250,.74)');
    g.fillStyle=b;g.fillRect(0,0,w,h);
  },[5,.284]);
  K.texture('ob-narrow-floor',384,384,(g,w,h)=>{
    const r=K.rand(11199);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const u=122+Math.floor(r()*19);
      g.fillStyle='rgb('+u+','+(u-3)+','+(u-5)+')';g.fillRect(i*64,j*64,64,64);
      g.fillStyle='#676764';g.fillRect(i*64,j*64,64,1.25);g.fillRect(i*64,j*64,1.15,64);
    }
    for(let j=0;j<16534;j++){
      g.fillStyle=r()<.53?'rgba(230,229,224,.17)':'rgba(49,49,45,.21)';
      g.fillRect(r()*w,r()*h,.661+r()*1.311,.83+r());
    }
  },[3.6,3.6]);
  K.texture('ob-sand-plaster',128,128,(g,w,h)=>{
    const r=K.rand(1395);g.fillStyle='#dddcd7';g.fillRect(0,0,w,h);
    for(let i=0;i<2343;i++){
      g.fillStyle=r()<.619?'rgba(195,203,197,.276)':'rgba(155,171,161,.21)';
      g.fillRect(r()*w,r()*h,1+.87*r(),1.1);
    }
    g.fillStyle='#868c89';g.fillRect(0,0,1.6,128);
    g.fillStyle='#fff9e7';g.fillRect(1.6,0,1,128);
  },[1.314,1.314]);
}

// The oblique wing walls end behind the light frame. The geometry is local
// to this bay and the 4.08 m clear opening is unchanged at the straight.
function galleryReturn({K,p,F,B,rot,S}){
  const beta=Math.atan(.3375),s=61.193;
  for(const side of [-1,1]){
    const a=side*beta;
    const shifted=(distance,along=0)=>[
      s+along*Math.cos(a)-Math.sin(beta)*distance,
      side*(3.45-.3375*(s-60))-side*distance*Math.cos(a)-Math.sin(a)*along
    ];
    B(...shifted(.067),F+.009,.061,2.443,3.394,side<0?0x4c555d:0xebebe3,a);
    B(...shifted(.092),F+.044,.039,2.442,.133,side<0?0x3d454a:metal,a);
    B(...shifted(.088),F+2.746,.071,2.436,.054,metal,a);
    B(...shifted(.128),F+2.757,.031,2.436,.033,glow,a);
    B(...shifted(.096,.928),F+.536,.043,.214,1.806,side<0?0x283951:0x527881,a);
    for(let j=0;j<7;j++)B(...shifted(.129,.929),F+.626+.232*j,.034,.149,.172,
      [0x5f8e93,0x7d6684,0xb2675f,0xe09671,0xecc470,0xf2d092,0x796387][j],a);
    const wallText=(t,y,w,h,along=0)=>S(t,...shifted(.107,along),F+y,w,h,side*pi/2+a,
      {fg:side<0?'#edece6':'#3a5865',pxPerM:180});
    if(side<0){
      wallText('←   고투몰  G2',1.931,1.357,.235,-.201);
      wallText('←  관광안내센터',1.527,1.629,.219,-.178);
      wallText('원베일리 공공보행통로',1.246,1.412,.125,-.06);
    }else{
      wallText('반포한강공원  ←',1.886,1.657,.237,-.192);
      wallText('세빛섬  ·  잠수교',1.501,1.538,.198,-.212);
    }
    for(const t of [60.411,61.721]){
      B(t,side*2.434,F+3.153,.24,.353,.302,0x485356);
      B(t,side*2.434,F+3.125,.199,.246,.052,'ob-hall-metal');
    }
  }
  B(61.306,0,F+3.347,5.726,.117,.104,0xa6a8a1);
  for(const v of [-1.774,-1.474,1.474,1.774]){
    B(61.208,v,F+3.223,.074,2.411,.126,0x959e9d);
    B(61.446,v,F+3.156,.048,.273,.063,steel);
  }
}

function arch({q,B,F,face,K},s,normal){
  // A measured game shoulder has r=.49 m and opens at 4.08 metres.
  // Keep the lower strip outside the previous clear width. The portal
  // lighting is static. No animation, animated brightness or scrolling.
  const lining=normal<0?1.621:.217;
  const path=r=>{
    const points=[[-(1.55+r),.041]];
    for(let i=0;i<=12;i++){
      const a=pi*.5*i/12;points.push([-1.55-r*Math.cos(a),2.35+r*Math.sin(a)]);
    }
    for(let i=12;i>=0;i--){
      const a=pi*.5*i/12;points.push([1.55+r*Math.cos(a),2.35+r*Math.sin(a)]);
    }
    points.push([1.55+r,.041]);
    return points;
  };
  for(const [r0,r1,offset,mat]of [
    [.483,.524,0,bright],[.524,.864,.014,'ob-slit-shine'],[.864,.934,0,0xe4e7e1],
    [.935,1.008,0,metal],[.492,.498,.019,cool]]){
    const inner=path(r0),outer=path(r1);
    const length=2*(2.35-.041)+3.1+pi*r0;
    let t=0;
    for(let j=1;j<inner.length;j++){
      const [v0,y0]=inner[j-1],[v1,y1]=inner[j],[w0,h0]=outer[j-1],[w1,h1]=outer[j];
      const k=t+Math.hypot(v1-v0,y1-y0)/length,u=s+normal*offset;
      K.quad(mat,[q(u,v0,F+y0),q(u,v1,F+y1),q(u,w1,F+h1),q(u,w0,F+h0)],
        face(normal,0,0),[[t,0],[k,0],[k,1],[t,1]]);
      if(r0===.483){
        const angle=Math.atan2(h1-h0,w1-w0);
        K.quad(bright,[q(s,v0,F+y0),q(s,v1,F+y1),
          q(s-normal*lining,v1,F+y1),q(s-normal*lining,v0,F+y0)],
          face(0,-Math.cos(angle),Math.sin(angle)));
      }
      t=k;
    }
  }
  for(const side of [-1,1]){
    B(s-normal*.031,side*2.34,F+.062,.568,.056,.119,metal);
    if(normal>0)B(s-normal*.114,side*2.759,F+.061,.548,.156,3.257,0xc4c8c6);
    else B(s-normal*.083,side*2.579,F+.026,.093,.162,3.321,0xc7cbc8);
    B(s-normal*lining*.513,side*2.049,F+.126,.019,lining,1.965,bright);
    for(let i=0;i<5;i++)B(s-normal*lining*.519,side*2.032,F+.56+.326*i,.019,.171,.029,metal);
  }
  B(s-normal*.057,0,F+3.327,normal<0?5.272:6.407,.187,.107,0xcdcec8);
}
function paintingHall(scene){
  const {K,p,n,rot,B,F,strip,S,person}=scene;
  K.detail({name:'한강의 낮과 밤 · 통로',floor:'B1',poly:strip(p(0),p(61.986),7.5),y0:F,y1:F+3.58},()=>{
    riverArt(K,{F,p,n});
    for(const side of [-1,1]){
      const v=side*3.42;
      B(30.047,v,F+.057,.064,59.918,.19,0x677479);
      B(30.047,v,F+.247,.072,59.918,.079,0xcd8842);
      B(30.047,v,F+.326,.074,59.918,.057,0xeeae59);
      B(30.047,v,F+3.103,.131,59.918,.121,bright);
      B(30.047,side*3.331,F+3.093,.056,59.918,.04,cool);
      for(let j=0;j<4;j++){
        const s=1.79+j*14.435;
        for(const u of [s-.057,s+12.324])B(u,side*3.407,F+.541,.119,.11,2.364,0x869091);
        for(const h of [.568,2.822])B(s+6.134,side*3.405,F+h,.115,12.383,.041,bright);
        B(s+6.134,side*3.349,F+.537,.115,12.383,.043,metal);
        for(const t of [2.051,6.157,10.263]){
          B(s+t,side*2.952,F+3.278,.366,.231,.173,seal);
          B(s+t,side*2.952,F+3.269,.307,.196,.014,glow);
        }
      }
      for(const s of [1,15.241,29.686,44.14,58.63]){
        B(s,side*3.361,F+.322,.171,.634,2.743,'ob-sand-plaster');
        B(s,side*3.25,F+.673,.057,.176,1.564,shadow);
        B(s,side*3.216,F+.738,.016,.082,1.454,glow);
      }
      B(30.196,side*3.027,F+.009,.082,59.591,.005,0x7e7b6b);
      B(30.196,side*2.941,F+.009,.023,59.591,.006,0x988e70);
    }
    for(let k=0;k<10;k++){
      const s=2.843+k*5.993;
      B(s,0,F+3.366,5.732,.261,.086,0xb6beba);
      B(s,0,F+3.316,4.708,.164,.091,bright);
      B(s,0,F+3.288,4.491,.093,.031,cool);
      for(const v of [-2.413,2.413])B(s+1.511,v,F+3.417,.331,1.218,.032,'ob-hall-metal');
      if(k%2===1)B(s+2.987,0,F+3.393,6.903,.083,.064,0x858c8b);
    }
    for(const s of [6.354,38.235]){
      B(s,0,F+2.648,2.96,.124,.399,0x293f48);
      for(const v of [-1.14,1.14])B(s,v,F+3.041,.022,.024,.409,0x505c61);
      S('반포한강공원  ↑',s-.068,0,F+2.852,2.784,.293,pi);
      S('고투몰 G2  ↑',s+.068,0,F+2.852,2.748,.286,0);
    }
    for(const [s,v,h,i,b]of [[8.321,1.417,-.233,5],[16.642,-1.423,pi+.17,1],
      [28.631,-2.217,pi*.5,2,true],[30.242,-2.24,pi*.5,3,true],
      [47.242,1.441,.14,4],[52.297,-1.257,pi+.23,0]]){
      person(s,v,F,h,i,b);
    }
  });
}
function narrowArch(scene){
  const {K,p,strip,F,rot,B,S,len}=scene;
  K.detail({name:'보행터널 · 아치와 간접조명',floor:'B1',poly:strip(p(59),p(len-39),7.57),y0:F,y1:F+3.642},()=>{
    galleryReturn(scene);
    arch(scene,62.399,-1);
    arch(scene,len-39.808,1);
    K.hpoly('ob-narrow-floor',strip(p(60),p(len-40),4.067),F+.011,true,null,rot);
    for(const side of [-1,1]){
      B(82.577,side*1.955,F+.017,.149,37.089,.119,seal);
      B(82.577,side*1.983,F+.129,.122,37.089,.023,0xb8b59f);
      B(82.577,side*1.87,F+.016,.093,37.089,.009,0x565856);
      B(82.577,side*1.603,F+2.709,.094,37.077,.071,0xdadbcf);
      for(let j=0;j<9;j++){
        const s=65.811+4.169*j;
        B(s,side*2.016,F+.189,.034,.023,2.159,0x838d91);
        B(s,side*1.569,F+2.743,.078,.432,.057,metal);
      }
      for(const s of [67,73,79,85,91,97])B(s,side*2.027,F+.196,.047,.142,1.846,0x6c7678);
    }
    for(const s of [65.065,69.281,73.497,77.713,81.929,86.145,90.361,94.577,98.793]){
      B(s,0,F+2.801,3.044,.031,.039,0xb6bcb8);
      B(s,0,F+2.779,.816,.127,.051,0xd5d8d4);
      B(s,0,F+2.749,.762,.069,.034,glow);
    }
    for(const v of [-.651,.651])B(72.5,v,F+2.772,.029,.023,.092,metal);
    B(72.5,0,F+2.386,1.963,.075,.381,0xd3dbd3);
    S('반포한강공원  ·  세빛섬  ↑',72.455,0,F+2.584,1.867,.276,pi,{fg:'#44575a',bg:'#f3f3ed'});
    S('고투몰  ·  터미널  ↑',72.544,0,F+2.584,1.827,.271,0,{fg:'#44575a',bg:'#f3f3ed'});
  });
}

function exitSlope({K,p,F,pt,len,Y0,D,B,q,face,person}){
  const first=len-36;
  const level=s=>F+(Y0-F)*Math.max(0,Math.min(1,(s-first)/(137-first)));
  K.detail({name:'공원 진입 경사로 · 벽과 설비',floor:'B1',poly:[p(len-40,-3.79),pt(0,-3.79),pt(0,3.79),p(len-40,3.79)],y0:F,y1:-1.2},()=>{
    for(const side of [-1,1]){
      for(const [height,h,mat]of [[.019,.113,0x636967],[.136,.033,0x9da4a1],[.893,.054,0x557d90],[.946,.016,0xf3c15a]]){
        for(const [a,b]of [[len-40,first],[first,137]]){
          const v=side*3.429,s0=level(a)+height,s1=level(b)+height;
          K.quad(mat,[q(a,v,s0),q(b,v,s1),q(b,v,s1+h),q(a,v,s0+h)],face(0,0,-side));
        }
      }
      for(let i=0;i<6;i++){
        const s=102.933+i*5.91,y=level(s);
        B(s,side*3.391,y+.211,.136,.413,-1.549-y,'ob-sand-plaster');
        B(s,side*3.305,y+1.195,.078,.127,.582,0x48595f);
        B(s,side*3.256,y+1.244,.023,.06,.482,glow);
      }
      B(118.741,side*2.789,-1.377,.096,34.919,.077,metal);
      B(118.741,side*2.477,-1.388,.123,34.919,.091,bright);
    }
    const upper=len-40;
    B(upper+.119,0,F+3.505,6.796,.122,.211,0x4e5e61);
    B(upper+.197,0,F+3.552,6.713,.071,.071,glow);
    for(let s=len-38;s<137;s+=6){
      B(s,0,-1.343,3.029,.217,.043,metal);
      B(s+1.074,1.912,-1.343,.932,.41,.036,'ob-hall-metal');
    }
    // The original solid jambs are on the skew line of the levee. These
    // fillets and pressure bars use the same skew, including at v=±3.3.
    for(const o of [-.45,-1.45]){
      for(const v of [-3.3,3.3]){
        D(o,v,Y0+.014,.316,.327,.199,shadow);
        D(o,v,Y0+2.009,.329,.342,.184,seal);
        for(const h of [.311,.987,1.693])D(o,v,Y0+h,.296,.299,.076,bright);
      }
      for(const z of [-1,1]){
        D(o+.128*z,0,Y0+2.184,6.717,.021,.086,bright);
        D(o+.148*z,0,Y0+2.269,6.724,.024,.022,0xaa9859);
      }
    }
    person(112.694,-1.388,level(112.694),-.061,3);
    person(125.198,1.293,level(125.198),pi-.184,2);
  });
}
// These two boards face the ramp head. Each drawing is a schematic using
// the same destinations as the original board. No tile service or photo.
function drawMap(K,s,walk,q,n){
  const mat=walk?'ob-walk-guide':'ob-park-guide';
  K.texture(mat,640,560,(g,w,h)=>{
    const green='#22564e',blue='#2d4860',pink='#bf5961';
    const rectangle=(x,y,w,h,ink)=>{g.fillStyle=ink;g.fillRect(x,y,w,h);};
    const text=(name,x,y,sz,ink=blue,align='left')=>{
      g.fillStyle=ink;g.font='700 '+sz+'px sans-serif';g.textAlign=align;g.fillText(name,x,y);
    };
    const track=(points,c,t)=>{
      g.strokeStyle=c;g.lineWidth=t;g.beginPath();
      for(const [i,[x,y]]of points.entries())i?g.lineTo(x,y):g.moveTo(x,y);
      g.stroke();
    };
    const pin=(x,y,c,r=11)=>{
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
      g.fillStyle='#f8f8f5';g.beginPath();g.arc(x,y,r*.37,0,2*pi);g.fill();
    };
    rectangle(0,0,w,h,'#ecebe6');rectangle(0,0,w,83,walk?green:blue);
    text(walk?'보행로 안내':'주변지역 안내',32,54,39,'#f5f4ef');
    text('반포한강공원',595,51,20,'#d7e6df','right');
    rectangle(19,100,602,361,'#d7e5d9');
    if(walk){
      const route=[[81,145],[81,383],[116,421],[498,421],[553,390],[553,141]];
      track(route,'#f9f9f4',33);track(route,green,9);
      for(const [i,x,y,name]of [[0,81,145,'공원 출입구'],[1,81,258,'피카소 벽화길'],[2,81,367,'고터·세빛 관광안내센터'],
        [3,370,421,'서울의 24시간'],[4,553,255,'공개공지'],[5,553,141,'고투몰 G2']]){
        pin(x,y,i===0?pink:green,16);
        text(name,x+(i>2?-26:26),y+8,22,blue,i>2?'right':'left');
      }
      rectangle(263,172,96,81,'#abc4bd');rectangle(273,183,77,58,'#f8f7f3');
      text('스퀘어',311,219,18,green,'center');
      track([[370,410],[370,209],[360,209]],'#9b8a59',5);
      text('현위치',112,190,19,pink);
    }else{
      track([[19,191],[619,161]],'#89b3c8',112);
      track([[19,285],[621,321]],'#ede7d7',22);
      track([[19,348],[621,369]],'#fffdf5',15);
      for(const [i,x]of [90,158,225].entries()){
        g.fillStyle=green;g.beginPath();g.ellipse(x,198-i*9,33,19,-.18,0,2*pi);g.fill();
        track([[x,196-i*9],[x+28,248]],'#fff',5);
      }
      pin(249,274,green,14);text('세빛섬',175,277,20,green);
      text('한강',353,189,29,'#e8f5fb','center');
      for(const [r,m]of [[11,blue],[6,'#e9edf1']])track([[473,100],[490,458]],m,r);
      track([[527,100],[549,456]],blue,5);
      text('잠수교',559,242,18,blue);text('반포대교',451,337,19,blue,'right');
      track([[316,457],[316,309],[289,283]],green,9);
      text('반포한강공원',337,279,19,green);
      pin(316,321,pink,17);text('현위치',294,329,21,pink,'right');
      text('원베일리 공공보행통로',336,408,20,green);
    }
    rectangle(30,488,566,2,'#9eaaa4');
    text('원베일리 공공보행통로',34,531,24,blue);
    text('위치 안내도',598,531,19,'#606e6a','right');
  },[2.05,1.8]);
  const v=-2.977;
  K.quad(mat,[q(s-1.025,v,.8),q(s+1.025,v,.8),q(s+1.025,v,2.6),q(s-1.025,v,2.6)],
    [n[0],0,n[1]],[[0,0],[1,0],[1,1],[0,1]]);
}

function gateway({K,p,pt,q,n,len,Y0,YM,B,D,S,person}){
  const {rod}=planting(K,749900);
  const point=([x,z],h)=>[x,h,z];
  const line=(a,b,h,t,c,r)=>rod(point(a,h),point(b,t),r,r,c,7);
  openWell(K,{name:'공원 진입마당 · 차양과 길 안내',floor:'1F',poly:[pt(0,-7),p(len+9,-7),p(len+9,4.5),pt(0,4.5)],y0:Y0,y1:3.586},()=>{
    const m=(142.45+len+8.35)/2,l=len+8.35-142.45;
    for(const v of [-3.381,3.614]){
      B(m,v,3.036,.248,l,.176,shadow);
      B(m,v,3.027,.083,l,.019,cool);
    }
    for(const s of [142.61,len+7.916]){
      B(s,.014,3.006,7.643,.248,.262,seal);
      B(s,.014,3.266,7.719,.257,.149,0x737c7d);
    }
    for(let i=0;i<37;i++){
      const s=142.572+i*(l-.257)/36;
      B(s,0,3.113,7.296,.12,.086,oak);
      if(i%7===2){
        B(s,0,3.044,5.76,.123,.094,metal);
        B(s,0,3.032,5.722,.079,.017,glow);
      }
    }
    for(const [s,v,h]of [[142.45,3.72,1.1],[len+7.95,3.72,.07]]){
      B(s,v,h,.172,.165,3.153-h,0x7d8688);
      B(s,v,h,.245,.226,.352,shadow);
      B(s,v,2.862,.466,.423,.227,steel);
    }
    B(len+7.986,.25,2.569,3.149,.132,.677,0x205b4f);
    S('고투몰 G2  ·  원베일리',len+8.065,.251,2.895,2.916,.414,0);
    B(142.391,.25,Y0+1.574,2.793,.087,.761,0x435f69);
    for(let j=0;j<24;j++)B(142.348,-3.139+j*.284,Y0+.121,.034,.069,1.078,0xaeb6b3);
    for(const v of [-3.3,3.757]){
      B(142.34,v,Y0+.04,.253,.092,3.663,0x8f9d98);
      B(142.284,v,Y0+.221,.083,.026,2.482,glow);
    }
    // The existing rails run at 0.95 m on the 2.8 m flight. Join only
    // the unrailed return, keeping the first three treads open at right.
    for(const v of [-6.4,-3.6]){
      line(p(142.5,v),p(144,v),YM+.95,YM+.95,metal,.037);
      if(v<-5)line(p(139.205,v),p(140.1,v),Y0+.95,Y0+.95+3*(YM-Y0)/11,metal,.037);
      for(const [s,t,y,yy]of [[139.2,142.5,Y0,YM],[142.5,144,YM,YM],[144,147.3,YM,.07]]){
        for(let j=0;j<4;j++){
          const u=(j+.28)/4,a=s+u*(t-s),h=y+u*(yy-y);
          if(v>-5&&a<140.1)continue;
          if(v<-5||a>=142.5){
            const arm=v<-5?-.245:.103;
            B(a,v+arm*.5,h+.861,Math.abs(arm)+.063,.048,.045,metal);
            B(a,v,h+.865,.046,.043,.091,metal);
          }else{
            B(a,v,Y0+.197,.033,.034,h+.764-Y0,metal);
          }
        }
      }
    }
    for(const s of [140.967,144.91,146.318]){
      const y=s<143?YM-.227:YM+(s-144)*.56+1.174;
      B(s,-6.574,y,.072,.287,.148,metal);
      B(s,-6.533,y+.033,.014,.179,.056,glow);
    }
    for(const s of [143.75,146.1]){
      B(s,-3.0225,.749,.069,2.148,1.891,0x9a988f);
      for(const h of [.673,2.677])B(s,-3.004,h,.174,2.209,.078,metal);
      B(s,-2.891,2.641,.074,2.178,.035,glow);
      drawMap(K,s,s>145,q,n);
    }
    // Forecourt edges are shared. The last open reach remains untouched.
    for(const side of [-1,1])B(m,side*2.416,.079,.046,l-.29,.016,0x596765);
    person(144.743,-1.641,.07,pi*.531,1,true);
  });
  openWell(K,{name:'공원 출입구 · 경사로 손스침과 조명',floor:'1F',poly:[pt(0,3.68),pt(5.607,3.68),pt(5.607,23.277),pt(0,23.277)],y0:Y0,y1:1.444},()=>{
    // Both flights are skew to the deck edge. Use the perpendicular
    // of the actual ramp direction to meet all four existing bands.
    for(const [centre,v0,ya]of [[1.6,3.8,Y0],[4.2,4.1,.07]]){
      for(const dir of [-1,1]){
        const o=centre+dir*1.2*factor,shift=-dir*1.2*.1719/factor;
        const a=v0+shift,b=21.4+shift,yb=YM;
        for(const [h,r,c] of [[.994,.028,metal],[.362,.023,bright],[.083,.031,seal]]){
          line(pt(o,a),pt(o,b),ya+h,yb+h,c,r);
        }
        for(let j=0;j<=12;j++){
          const t=j/12,v=a+(b-a)*t,s=ya+(yb-ya)*t;
          D(o,v,s+.033,.044,.039,.954,metal);
          if(j%3===2&&(centre<2)===(dir<0)){
            const wall=dir<0?.121:5.392;
            D(wall,v,s+1.091,.49,.103,.184,0x6c7c7e);
            D(wall-dir*.067,v,s+1.141,.39,.034,.08,glow);
          }
        }
      }
    }
    for(const o of [.15,5.5]){
      const y=o<1?.932:1.107;
      D(o,o<1?8.259:13.55,y, o<1?29.871:19.261,.239,.047,seal);
      D(o,12.983,.047,17.882,.219,.211,bright);
      for(let v=4.105;v<23.312;v+=2.35)D(o,v,.216,.048,.203,y-.221,metal);
    }
    D(2.761,23.192,1.076,5.602,.231,.093,seal);
    for(const o of [.542,1.658,2.774,3.89,5.006]){
      D(o,23.081,-1.561,.093,.113,2.601,bright);
      D(o,23.019,-1.357,.086,.067,1.578,glow);
    }
  });
}
export function parkFit(K,opts){
  materials(K);
  const scene=fittings(K,opts);
  paintingHall(scene);
  narrowArch(scene);
  exitSlope(scene);
  gateway(scene);
}
