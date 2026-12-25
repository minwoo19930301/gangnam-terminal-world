// Seventeen original scenes fill the unfinished stretches between the seven
// existing paintings. No photographs or traced exhibition artwork are used.
// The sequence follows a day in Seoul. The shortened walk compresses panel
// widths and keeps existing paintings at their prior coordinates.
const scenes=[
  [1,'한밤의 다리','#171d41','#183570','#c6578c','#5fb7cc','#ffd271'],
  [2,'별빛과 궤도','#242455','#205ea5','#d95184','#78bfbd','#ffe485'],
  [3,'마지막 택시','#24223b','#3c3975','#ba4375','#66b4d2','#ef9f48'],
  [4,'일찍 여는 제과점','#42243b','#884440','#d37555','#6ea098','#ffdb97'],
  [5,'잠수교 물안개','#2d546c','#517798','#e39999','#81beae','#fddbb1'],
  [6,'첫 버스','#492f4e','#7768a6','#efaa83','#42a3a1','#ffd994'],
  [7,'강변 자전거','#203745','#387d96','#ee8979','#5fbaa3','#f3df8c'],
  [8,'등굣길','#333d58','#87a6bf','#ee7d6f','#367b81','#f4d373'],
  [9,'오전의 책장','#392d40','#a55b46','#d98664','#7ba596','#f2d692'],
  [12,'따뜻한 한 그릇','#27465c','#5b949a','#e45745','#60834f','#f4ce76'],
  [13,'공원에 모인 사람들','#21574e','#77a564','#e48160','#4d9392','#f0ca71'],
  [14,'어느 골목의 정원','#263f45','#537957','#d85867','#8fb252','#eecd75'],
  [15,'늦은 오후의 카페','#42394b','#997155','#d97869','#578783','#eeca87'],
  [16,'소나기','#233f5b','#457497','#e66b6d','#76b0bc','#f3cc73'],
  [17,'함께 걷는 길','#323851','#6091a1','#d56753','#669560','#edbf6b'],
  [18,'반포의 노을','#3b2c50','#945174','#e7785d','#75b3b3','#ffe594'],
  [20,'야시장','#212640','#4c457c','#e25555','#60b6ac','#f7c15e'],
];
const hours=[
 '새해의 불꽃','한밤의 다리','별빛과 궤도','마지막 택시','일찍 여는 제과점','잠수교 물안개',
 '첫 버스','강변 자전거','등굣길','오전의 책장','오전의 기록','햇살',
 '따뜻한 한 그릇','공원에 모인 사람들','어느 골목의 정원','늦은 오후의 카페','소나기','함께 걷는 길',
 '반포의 노을','하루의 끝','야시장','귀가','작업실','밤의 풍경'
];
const old=[[0,1,13],[10,117,129],[11,133,145],[19,219,231],[21,238,250],[22,251,277],[23,-13,-1]];
const powder='#faebd6';
function draw(g,data,random){
  const [hour,,ink,mid,rose,jade,gold]=data;
  const night=hour<5||hour>=19;
  const dawn=[5,6,18].includes(hour);
  const sun=dawn||night?gold:powder;
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const disc=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  const line=(points,color,w)=>{
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  const poly=(points,color)=>{
    g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
  };
  const egg=(x,y,a,b,r,c)=>{
    g.save();g.translate(x,y);g.rotate(r);g.scale(a,b);disc(0,0,1,c);g.restore();
  };
  const arc=(x,y,r,a,b,c,w)=>{
    g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(x,y,r,a,b);g.stroke();
  };
  const text=(t,x,y,w,h,c)=>{
    g.fillStyle=c;g.font='900 '+h+'px Arial, sans-serif';g.fillText(t,x,y,w);
  };
  g.lineCap='round';g.lineJoin='round';
  const grad=g.createLinearGradient(0,0,0,354);
  grad.addColorStop(0,night?ink:mid);
  grad.addColorStop(.58,dawn?rose:night?mid:'#d7d5bc');
  grad.addColorStop(1,dawn?gold:night?jade:powder);
  rect(0,0,1024,360,grad);
  if(night)for(let i=0;i<103;i++){
    const x=random()*1024,y=random()*179,r=random()*2;
    disc(x,y,r,i%4===1?rose:sun);
    if(i%11===0){
      line([[x-r*3,y],[x+r*3,y]],sun,1.3);
      line([[x,y-r*4],[x,y+r*4]],sun,1.3);
    }
  }
  const sunX=hour%3===0?248:hour%3===1?729:517;
  disc(sunX,dawn?154:100,dawn?92:53,sun);
  if(night)disc(sunX-24,83,49,ink);
  function ridge(y,range,step,c){
    const row=[[-24,355]];
    let h=y;
    for(let x=-24;x<=1048;x+=step){
      h=Math.min(y+range,Math.max(y-range,h+(random()-.5)*range));
      row.push([x,h]);
    }
    poly([...row,[1050,355]],c);
  }
  ridge(171,54,53,mid);
  ridge(226,47,37,jade);
  function skyline(y,scale){
    for(let x=-19;x<1037;){
      const w=scale*(16+35*random()),h=scale*(28+108*random()),top=y-h;
      const c=random()>.5?ink:mid;
      rect(x,top,w,h,c);
      rect(x+2,top-5,w*.53,5,c);
      if(random()>.66)rect(x+w*.27,top-14,2,13,c);
      for(let r=0;r<h-15;r+=11)for(let u=0;u<w-6;u+=9)
        if(random()>.43)rect(x+3+u,top+7+r,4.8,3,random()>.72?gold:jade);
      x+=w+1+random()*9;
    }
  }
  function tree(x,y,r,tone){
    line([[x,y],[x,y-r*1.78]],ink,Math.max(3,r*.193));
    for(let j=0;j<8;j++){
      const a=j*2.402,h=j*r*.066;
      disc(x+Math.cos(a)*h,y-r*1.57+Math.sin(a)*h,r*(.516-j*.021),j%2?tone:jade);
    }
    line([[x,y-.76*r],[x-r*.302,y-1.351*r]],ink,3.8);
    line([[x,y-.63*r],[x+r*.387,y-1.283*r]],ink,3.8);
  }
  function person(x,y,s,c,lean=0,arm=1){
    g.save();g.translate(x,y);g.scale(s,s);
    line([[-4,-31],[-8,-14],[-17,-2],[-11,-1]],ink,7);
    line([[3,-31],[14,-21],[13,-4],[20,-4]],ink,7);
    g.rotate(lean);
    poly([[-9,-56],[5,-56],[13,-31],[-11,-27]],c);
    disc(1,-64,9,powder);
    arc(-1,-64,7,2.71,6.13,ink,6);
    disc(7,-64,1.34,ink);
    line([[-6,-52],[-17,-38],[-21,-41]],c,6);
    line([[6,-49],[18,-41],[26,-42-arm*8]],c,6);
    disc(27,-42-arm*8,3,powder);
    g.restore();
  }
  function van(x,y,s,bus,c){
    g.save();g.translate(x,y);g.scale(s,s);
    const w=bus?362:209;
    if(bus){
      rect(0,-106,w,87,c);rect(4,-99,w-8,46,ink);
      for(let j=0;j<9;j++)rect(8+39*j,-95,34,37,j%2?jade:mid);
      rect(27,-54,33,37,ink);rect(291,-54,27,37,ink);
      text('서울',113,-23,119,28,powder);
    }else{
      poly([[0,-21],[9,-51],[53,-55],[85,-86],[137,-86],[170,-51],[207,-41],[209,-17]],c);
      poly([[68,-56],[92,-80],[116,-80],[116,-56]],ink);
      poly([[123,-80],[136,-80],[161,-56],[123,-56]],ink);
      rect(90,-95,28,10,sun);
      text('택시',80,-26,72,25,ink);
    }
    rect(w-11,-37,14,9,sun);rect(0,-38,12,8,rose);
    rect(0,-20,w,10,ink);
    for(const v of [38,w-38]){disc(v,-17,19,ink);disc(v,-17,10,powder);disc(v,-17,4,mid);}
    g.restore();
  }
  function bridge(y,upper){
    rect(0,y,1024,350-y,mid);
    for(let i=0;i<98;i++)rect(random()*1024,y+random()*(346-y),random()*49+8,1+random()*4,[jade,gold,rose,powder][i%4]);
    for(let x=45;x<1024;x+=119){
      rect(x-7,upper,14,y-upper+13,ink);
      line([[x-27,upper+5],[x,upper+28],[x+28,upper+5]],ink,11);
      rect(x-14,y+9,29,8,ink);
      rect(x-1,upper-46,3,44,ink);
      line([[x,upper-41],[x+13,upper-41]],gold,5);
    }
    rect(0,upper-5,1024,13,ink);
    rect(0,upper-9,1024,4,powder);
  }
  function bicycle(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    for(const a of [-79,79]){
      disc(a,-52,55,ink);disc(a,-52,47,cream);
      for(let k=0;k<14;k++)line([[a,-52],[a+47*Math.sin(k*.4488),-52+47*Math.cos(k*.4488)]],jade,1.7);
    }
    line([[-79,-52],[-32,-123],[0,-52],[-79,-52]],rose,7);
    line([[-32,-119],[59,-119],[0,-52]],rose,7);
    line([[79,-52],[52,-142],[77,-146]],ink,6);
    disc(0,-52,13,ink);
    line([[-28,-122],[13,-105],[-13,-67]],ink,16);
    line([[-33,-126],[-18,-162],[28,-186]],gold,28);
    line([[16,-180],[39,-157],[69,-145]],rose,12);
    disc(42,-201,18,powder);
    arc(37,-203,17,2.71,6.07,ink,11);
    disc(53,-199,2.5,ink);
    g.restore();
  }
  const cream=powder;
  if([1,5,18].includes(hour)){
    skyline(237,.763);bridge(238,187);
    if(hour===5){
      for(let j=0;j<8;j++)egg(random()*1087,142+j*11,178,12,0,'rgba(255,246,223,.42)');
      van(138,174,.418,false,jade);van(683,174,.401,false,rose);
    }else if(hour===1){
      for(let j=0;j<26;j++)arc(0,374,343+j*7,4.95,6.18,[jade,gold,rose][j%3],2.3);
      van(447,175,.543,true,rose);
    }else{
      van(337,175,.422,true,jade);
      for(let j=0;j<6;j++){
        const x=214+j*89,y=62+24*Math.sin(j);
        line([[x-11,y-5],[x,y],[x+11,y-5]],ink,3);
      }
      poly([[814,293],[858,207],[858,289]],powder);poly([[860,293],[865,246],[888,293]],gold);
      poly([[804,296],[907,296],[891,315],[819,315]],ink);
    }
  }else if(hour===2){
    skyline(344,.716);
    for(let j=0;j<8;j++){
      g.save();g.translate(503,154);g.rotate((j-4)*.113);
      g.scale(1,.181+j*.021);arc(0,0,313+j*20,0,Math.PI*2,[rose,gold,jade][j%3],5);g.restore();
    }
    for(let j=0;j<10;j++){
      const x=62+93*j,y=108+76*Math.sin(j*1.041),r=11+random()*28;
      disc(x,y,r,ink);disc(x+4,y-r*.239,r*.797,[rose,jade,gold][j%3]);
      egg(x,y,r*1.26,r*.113,-.189,powder);
    }
  }else if(hour===3||hour===6){
    skyline(267,1.281);
    rect(0,253,1024,96,ink);
    for(let j=0;j<13;j++)rect(j*87,315,41,5,gold);
    if(hour===3){
      van(42,285,.817,false,rose);van(487,303,1.474,false,gold);
      rect(420,116,6,137,ink);disc(421,102,18,powder);
    }else{
      van(421,289,1.251,true,jade);
      rect(268,105,6,174,ink);rect(237,108,66,38,rose);text('버스',245,133,53,22,powder);
      person(174,277,1.557,rose,.087);person(218,279,1.784,jade,-.063);
    }
  }else if(hour===7){
    skyline(216,.619);bridge(211,174);rect(0,288,1024,57,ink);
    for(let j=0;j<12;j++)rect(84*j,328,29,3,gold);
    bicycle(178,304,.744);bicycle(591,305,1.224);bicycle(853,302,.623);
  }else if(hour===8||hour===16){
    skyline(235,.936);rect(0,247,1024,102,ink);
    for(let j=0;j<13;j++){
      const x=j*71;
      poly([[x+85,248],[x+117,248],[x+78,342],[x+21,342]],powder);
    }
    for(let j=0;j<8;j++){
      const x=103+j*109,y=271+Math.sin(j*3.431)*29,s=1.636+j*.039;
      const c=[rose,jade,gold,mid][j%4];
      person(x,y,s,c,.086);
      if(hour===8)rect(x-27,y-87,16,31,gold);
      else{
        rect(x+29,y-172,5,89,ink);arc(x+26,y-146,46,pi,pi*2,c,12);rect(x-23,y-161,99,15,c);
      }
    }
    if(hour===16)for(let j=0;j<237;j++){
      const x=random()*1024,y=random()*311;line([[x,y],[x-7,y+16]],'rgba(255,251,243,.56)',2);
    }
  }else if(hour===9||hour===4||hour===20){
    rect(0,0,1024,345,ink);
    if(hour===9){
      for(let j=0;j<4;j++){
        const y=81+j*79;
        rect(0,y,1024,8,mid);
        for(let k=0;k<35;k++){
          const x=k*32-11,h=21+random()*43;
          rect(x,y-h,22+random()*6,h,[jade,gold,powder,rose][Math.floor(random()*4)]);
          rect(x+3,y-10,14,4,mid);
        }
      }
      egg(525,176,249,191,0,cream);
      poly([[317,115],[481,134],[519,285],[364,250]],rose);
      poly([[491,134],[697,72],[653,244],[524,285]],jade);
      for(let i=0;i<9;i++)line([[515+i*1.8,153+i*12],[659-i*3,103+i*13]],ink,2.3);
    }else{
      for(let j=0;j<4;j++){
        const x=j*261;
        rect(x+11,29,218,247,j%2?mid:jade);rect(x+26,41,194,221,ink);
        for(let r=0;r<3;r++){
          rect(x+27,104+r*67,191,8,cream);
          for(let k=0;k<4;k++){
            const a=x+52+k*45,b=93+r*67;
            if(hour===4){
              egg(a,b,21,12,-.236,k%2?gold:rose);
              for(let q=-1;q<=1;q++)line([[a+q*8-5,b],[a+q*8,b-9]],cream,2);
            }else{
              disc(a,b,16,k%2?gold:rose);egg(a+4,b-19,8,4,-.267,jade);
            }
          }
        }
        for(let k=0;k<9;k++)rect(x+12+24*k,3,24,42,k%2?cream:rose);
        rect(x+2,266,243,56,mid);
        if(hour===20)person(x+137,322,2.109,gold,-.221);
      }
    }
  }else if(hour===12||hour===15){
    rect(0,0,1024,345,mid);
    for(let j=0;j<9;j++)rect(0,j*43,1024,2,ink);
    if(hour===12){
      for(let j=0;j<3;j++){
        const x=163+333*j;
        disc(x,178,144,cream);disc(x,178,129,ink);disc(x,178,118,j?gold:rose);
        for(let k=0;k<27;k++){
          const a=k*2.496,r=27+random()*72;
          egg(x+r*Math.cos(a),178+r*Math.sin(a),17,7,a,j===0?jade:[rose,cream,mid][k%3]);
        }
        disc(x-21,166,48,cream);disc(x-20,169,25,gold);
        line([[x+86,64],[x+104,279]],ink,7);
        line([[x+98,61],[x+119,278]],ink,7);
      }
    }else{
      for(let k=0;k<3;k++){
        const x=169+k*331;
        disc(x,173,127,ink);disc(x+5,168,124,cream);disc(x+4,166,104,jade);
        line([[x+86,150],[x+136,152],[x+132,207],[x+72,211]],cream,14);
        disc(x,174,83,cream);disc(x,174,74,ink);
        for(let j=0;j<8;j++){
          egg(x-26,136+j*11,8,19-j*.836,-1.035,cream);
          egg(x+24,136+j*11,8,19-j*.836,1.035,cream);
        }
        line([[x,131],[x,242]],cream,5);
      }
    }
  }else{
    ridge(253,28,64,jade);
    for(let j=0;j<9;j++)tree(87+j*123,226+random()*33,36+random()*51,j%2?mid:rose);
    if(hour===14){
      for(let j=0;j<17;j++){
        const x=25+j*61,y=90+random()*183;
        line([[x,349],[x+14,286],[x,y]],ink,6);
        for(let t=0;t<8;t++){
          const a=t*pi/4;egg(x+18*Math.cos(a),y+18*Math.sin(a),21,9,a,j%2?cream:rose);
        }
        disc(x,y,11,gold);
      }
    }else{
      if(hour===13)poly([[85,305],[273,245],[691,251],[766,331]],cream);
      for(let j=0;j<6;j++)person(146+j*141,299+Math.sin(j)*28,1.15+(j%3)*.381,[rose,gold,jade][j%3],.064);
      if(hour===17)for(let j=0;j<4;j++){
        const x=213+j*229,y=279+18*Math.sin(j+1);
        egg(x,y,27,11,0,cream);disc(x+25,y-13,12,cream);
        for(const m of [-1,1])line([[x+13*m,y+4],[x+17*m,y+20]],cream,6);
        line([[x-21,y],[x-35,y-22]],cream,7);
      }
    }
  }
  // Painted block texture and a narrow coloured plinth. A single UV seam
  // follows the hour marker, so no visible repeats on long flat views.
  rect(0,323,1024,37,ink);
  rect(0,322,1024,2,gold);
  g.fillStyle='rgba(255,255,251,.091)';
  for(let i=0;i<5e3;i++)g.fillRect(random()*1024,random()*360,1+random()*1.7,1.4);
  g.lineWidth=1.19;
  g.strokeStyle='rgba(51,56,51,.183)';
  for(let j=0;j<14;j++)for(let i=-1;i<12;i++)g.strokeRect(i*104+(j%2)*52,j*28,104,28);
}
const pi=Math.PI;

export function fillGallery(K,{F,C,P,R,V,ROT,sign}){
  const marks=[...old];
  for(const row of scenes){
    const n=row[0],start=n<=9?13+(n-1)*104/9:n<=18?145+(n-12)*74/7:231;
    const end=n<=9?13+n*104/9:n<=18?145+(n-11)*74/7:238;
    const span=end-start,key='ob-passage-clock-'+n;
    marks.push([n,start,end]);
    K.detail({name:'서울의 하루 · '+row[1],floor:'B1',poly:R(start,-7,end,-3),y0:F,y1:C},()=>{
      K.texture(key,1024,360,(g)=>draw(g,row,K.rand(n*555+14)),[span,3.68]);
      const a=P(start,-6.838),b=P(end,-6.838);
      K.quad(key,[[a[0],F+.061,a[1]],[b[0],F+.061,b[1]],[b[0],C-.062,b[1]],[a[0],C-.062,a[1]]],
        [V[0],0,V[1]],[[1,0],[0,0],[0,1],[1,1]]);
    });
  }
  for(const [n,a,b]of marks){
    const x=(a+b)*.5,time=String(n).padStart(2,'0')+':00';
    const bg=n<6?'#172442':n<12?'#315b83':n<18?'#176561':'#493650';
    K.detail({name:'보행로 시각띠 '+time,floor:'B1',poly:R(a,-7,b,-3),y0:F,y1:C},()=>{
      sign(time,a+.727,-6.797,F+.207,1.414,.307,ROT+pi/2,{bg,fg:'#fef5d5',font:'monospace'});
      sign(hours[n],x,-6.794,F+.205,Math.min(3.252,b-a-3.179),.271,ROT+pi/2,{bg,fg:'#fffbec'});
    });
  }
}
