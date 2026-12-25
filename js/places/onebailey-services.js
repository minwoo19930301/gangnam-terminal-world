// The first vaulted bay and the murals show the white beams, exposed main
// and tray in press photographs. Repeat the construction logic along the
// walk, allowing the gallery ceiling to change over to plain plaster at 280.
export function passageMaterials(K){
  K.texture('ob-hall-stone',512,512,(g,w,h)=>{
    const r=K.rand(198446);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*128,y=j*128,q=Math.floor(r()*12);
      g.fillStyle='rgb('+(170+q)+','+(169+q)+','+(160+q)+')';
      g.fillRect(x,y,128,128);
      for(let n=0;n<84;n++){
        const d=r()*23,b=r()*13;
        g.fillStyle=r()<.5?'rgba(70,63,52,.035)':'rgba(252,252,238,.042)';
        g.beginPath();
        g.ellipse(x+r()*128,y+r()*128,d,b,r(),0,Math.PI*2);
        g.fill();
      }
    }
    for(let i=0;i<49500;i++){
      g.fillStyle=r()<.47?'rgba(90,77,59,.21)':'rgba(252,250,242,.32)';
      g.fillRect(r()*w,r()*h,r()*2+.53,r()*1.81+.39);
    }
    for(let i=0;i<512;i+=128){
      g.fillStyle='#7c7b72';
      g.fillRect(i,0,1.9,h);g.fillRect(0,i,w,1.9);
      g.fillStyle='#ded9cc';
      g.fillRect(i+1.8,0,1,h);g.fillRect(0,i+1.8,w,1);
    }
  },[3.6,3.6]);
  K.texture('ob-hall-porcelain',384,256,(g,w,h)=>{
    const r=K.rand(757);
    for(let i=0;i<w;i+=192)for(let j=0;j<h;j+=64){
      const v=188+Math.round(r()*9);
      g.fillStyle='rgb('+v+','+(v+2)+','+(v-3)+')';
      g.fillRect(i,j,192,64);
      g.fillStyle='#efebe2';g.fillRect(i,j,192,1.8);g.fillRect(i,j,1.8,64);
      g.fillStyle='#919995';g.fillRect(i,j+63,192,1.5);g.fillRect(i+191,j,1.5,64);
    }
    for(let i=0;i<5430;i++){
      g.fillStyle=r()<.3?'rgba(195,181,163,.28)':'rgba(237,234,221,.22)';
      g.fillRect(r()*w,r()*h,2.1,1.8);
    }
  },[2.7,1.8]);
  K.texture('ob-hall-tray',64,64,(g,w,h)=>{
    g.fillStyle='#6d7371';g.fillRect(0,0,w,h);
    for(let i=2;i<w;i+=6){
      g.fillStyle=i===2?'#5a5c5c':'#b2b5b3';g.fillRect(i,0,2,h);
      g.fillStyle='#828485';g.fillRect(i,0,1,h);
    }
  },[.28,.36]);
  K.texture('ob-hall-metal',96,128,(g,w,h)=>{
    g.fillStyle='#6c787b';g.fillRect(0,0,w,h);
    for(let i=2;i<h;i+=8){
      g.fillStyle='#9da7a7';g.fillRect(0,i,w,2);
      g.fillStyle='#3a4648';g.fillRect(0,i+2,w,3);
    }
  },[1.12,.65]);
}

// +s towards Banpo, -v towards the paintings. Every emitting strip has a
// housing and a physical suspension. The fire cabinets stand against the
// tiled wall only, never in front of the public doors or bamboo courtyard.
export function buildHall(K,{P,R,ROT,F,C,L,box,sign,pipe,detail}){
  const pi=Math.PI,front=ROT-pi/2;
  const blue=0x263e65,red=0xa82d3b,steel=0x8b959a,nickel=0xc6c9c9;
  const lower=0x535e62,strip={tex:'emit',color:0xf6fbff};
  const tube=(s,e,v,h,r,mat,n=8)=>pipe(P(s,v),P(e,v),C+h,r,mat,n);
  function sleeve(s,v,r,h){
    tube(s-.049,s+.049,v,h,r+.022,nickel,10);
    tube(s-.016,s+.016,v,h,r+.025,steel,10);
    box(s,v,C+h+r,.038,-h-r,.036,steel);
  }
  function carrier(s,e){
    const m=(s+e)/2,d=e-s;
    for(const v of [-.57,.14]){
      box(m,v,C-.836,.218,.028,d,'ob-hall-tray');
      for(const side of [-.116,.116])box(m,v+side,C-.908,.024,.103,d,0x8f989e);
      for(let q=s+.108;q<e;q+=.344)box(q,v,C-.906,.221,.024,.042,nickel);
    }
    for(const v of [-4.95,.46])box(m,v,C-.905,.067,.055,d,steel);
    for(let q=s+1.92;q<e;q+=5){
      box(q,-.22,C-.933,1.13,.028,.034,steel);
      for(const v of [-.72,.29])box(q,v,C-.905,.016,.872,.018,steel);
      for(const v of [-4.95,.46]){
        box(q,v,C-.96,.131,.055,2.52,nickel);
        box(q,v,C-.976,.086,.017,2.36,strip);
        for(const ds of [-.843,.843])box(q+ds,v,C-.902,.012,.601,.013,steel);
      }
      if(s>1)for(const [v,r]of [[-.22,.169],[-5.12,.159],[-5.73,.107]])sleeve(q-.671,v,r,-.62);
    }
    // Side-mounted square duct with lapped inspection access panels.
    box(m,4.957,C-.47,.745,.419,d,0xc2c5c3);
    box(m,4.957,C-.491,.759,.023,d,0xa8b1b2);
    for(let a=s+.727;a<e;a+=3.24){
      box(a,4.957,C-.521,.808,.478,.03,steel);
      for(const v of [4.54,5.374])box(a,v,C-.527,.019,.526,.02,steel);
      if(a+.622<e){
        box(a+.361,4.954,C-.51,.43,.02,.44,lower);
        for(let j=0;j<6;j++)box(a+.194+.066*j,4.954,C-.534,.396,.025,.036,nickel);
      }
    }
  }
  function damper(s){
    box(s,-3.41,C-.853,1.668,.212,.293,0xd1d2d0);
    box(s,-3.41,C-.86,1.577,.172,.315,0x6f797e);
    for(let i=0;i<22;i++)box(s,-4.114+i*.067,C-.834,.026,.119,.324,0xb9bfbf);
    for(const v of [-4.137,-2.719])box(s,v,C-.672,.021,.671,.018,steel);
  }
  function fire(s){
    box(s,6.785,F+.44,.256,1.561,.937,lower);
    box(s,6.653,F+.493,.057,1.466,.856,nickel);
    box(s,6.627,F+.525,.037,1.179,.788,0xa7b1b4);
    for(const ds of [-.18,.18])box(s+ds,6.589,F+.659,.026,.826,.024,steel);
    box(s+.313,6.585,F+1.014,.052,.14,.029,0x394749);
    box(s,6.58,F+1.819,.071,.067,.173,{tex:'emit',color:0xe43b38});
    sign('소화전',s,6.585,F+1.439,.515,.206,front,{bg:'#a22e39',fg:'#fff8eb'});
    sign('옥내소화전',s,6.578,F+1.656,.617,.097,front,{bg:null,fg:'#842929'});
  }
  function utility(s){
    box(s,6.837,F,.074,2.436,2.259,lower);
    box(s,6.781,F+.035,.043,2.337,2.144,0x9ba6a7);
    for(const side of [-1,1]){
      box(s+side*.532,6.75,F+.076,.043,2.25,1.036,0xaeb7b8);
      box(s+side*.534,6.713,F+.217,.035,.56,.793,'ob-hall-metal');
      box(s+side*.107,6.677,F+.911,.065,.262,.027,0x424c50);
      box(s+side*.14,6.654,F+1.097,.053,.023,.1,0xbfcbc9);
      for(const h of [.14,1.06,2.12])box(s+side*1.041,6.716,F+h,.064,.138,.035,steel);
    }
    sign('관계자 외 출입금지',s+.525,6.718,F+1.68,.781,.127,front,{bg:'#e7e8dd',fg:'#505553'});
    box(s+1.322,6.751,F+.949,.071,.273,.157,0x40454a);
    box(s+1.322,6.703,F+1.167,.034,.016,.111,0x8bc79e);
  }
  function hanging(s){
    const h=F+2.547;
    box(s,0,h-.209,3.863,.426,.127,0x2c3944);
    for(const v of [-1.44,1.44]){
      box(s,v,h+.193,.024,C-h-.21,.027,steel);
      box(s,v,h+.197,.124,.037,.117,steel);
    }
    sign('반포한강공원 ↑',s-.07,0,h,3.774,.367);
    sign('고투몰 G2 ↑',s+.07,0,h,3.774,.367,ROT);
  }
  for(let a=0;a<L;a+=45){
    const b=Math.min(a+45,L);
    detail('배관 · 조명 '+a,a,-7,b,7,()=>{
      K.hpoly('ob-tactile',R(a,-.18,b,.18),F+.012,true,null,ROT);
      for(const side of [-1,1])K.hpoly(0x877550,R(a,side*.186-.0065,b,side*.186+.0065),F+.009);
      const u=Math.max(a,.4),v=Math.min(b,280);
      if(u<v){
        carrier(u,v);
        if(a)for(const [off,r,c]of [[-.22,.169,red],[-5.12,.159,red],[-5.73,.107,blue]])tube(a,v,off,-.62,r,c,12);
        if(!a)for(const [start,end,r,c]of [[-.22,-.22,.169,red],[-5.24,-5.12,.159,red],[-5.85,-5.73,.107,blue]]){
          pipe(P(u,start),P(v,end),C-.62,r,c,12);
          for(let i=2.9;i<v;i+=3.1)sleeve(i,start+(end-start)*(i-u)/(v-u),r,-.62);
        }
        if(a>0)damper(a+Math.min(9,v-a-1.34));
        if(!a){damper(8.1);damper(21.7);}
      }
      if(b>280){
        const w=Math.max(a,280),m=(b+w)/2;
        tube(w,b,-6.462,-.261,.109,red,10);
        box(m,-4.357,C-.336,.053,.063,b-w,steel);
        for(let i=w+1.423;i<b;i+=4){
          sleeve(i,-6.462,.109,-.261);
          pipe(P(i,-6.682),P(i,6.831),C-.315,.027,steel,6);
          for(const off of [-4.746,1.427,5.952])box(i,off,C-.31,.023,.309,.023,steel);
        }
        box(m,0,C-.117,.084,.1,b-w,0x5b6365);
        box(m,0,C-.128,.059,.011,b-w,strip);
      }
      for(let s=a+2;s<b;s+=5){
        if(s<280){
          box(s,0,C-.384,14,.383,.567,0xd9dad6);
          for(const off of [-2.856,2.353]){
            box(s,off,C-.404,.938,.02,.239,steel);
            box(s,off,C-.418,.811,.015,.18,strip);
          }
        }else box(s,0,C-.029,2.62,.028,2.192,{tex:'emit',color:0xf0f7e9});
      }
      if(!(a%90))hanging(a+9);
      for(const s of [17,67,107,151.4,222.2,261.3])if(s>=a&&s<b)fire(s);
      for(const s of [9.1,75.3,126.2,212,239.5])if(s>=a&&s<b)utility(s);
    });
  }
  for(const [a,b]of [[.365,31],[39,52],[56,88],[92,155],[155,162],[175,182],[210,280]]){
    const m=(a+b)/2;
    box(m,6.868,F,.083,.165,b-a,0x575d5e);
    box(m,6.851,F+.163,.086,.024,b-a,nickel);
    box(m,6.868,C-.149,.113,.149,b-a,0xbbc0be);
    for(let j=a+.72;j<b-.2;j+=4.12)box(j,6.868,F+.172,.071,3.501,.02,0x878f8e);
  }
  // Existing mural panels have narrow non-illustrated joints in three bays.
  // Keep the midnight seam open around the pre-existing square support.
  for(const [a,b]of [[-1,1],[129,133],[250,251],[277,279.991]]){
    const m=(a+b)/2;
    box(m,-6.868,F,.138,3.793,b-a,0x334658);
    for(let s=a+.07;s<b;s+=.154)box(s,-6.785,F+.039,.032,3.707,.066,0x526373);
    if(b-a>=2.5){
      sign('서울의 24시간',m,-6.751,F+1.868,2.292,.329,ROT+pi/2,{bg:null,fg:'#f2ece1'});
      sign('한밤부터 해 질 녘까지',m,-6.742,F+1.598,2.097,.149,ROT+pi/2,{bg:null,fg:'#d4c19d'});
    }
  }
}
