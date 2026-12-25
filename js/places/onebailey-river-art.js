// Eight new paintings of the river. Colour, viewpoints and silhouettes
// are invented for the wall, without copying the public artwork.
const sky=[
 ['#466497','#ffdeab','#94a2b8','#64698b','#7495b0','#283c61','#ffc779'],
 ['#6090bc','#f8e8ba','#789ca3','#608584','#588dab','#304d66','#ecbc68'],
 ['#69b1cd','#d5eddd','#83aca2','#679686','#387f99','#204f66','#f6bc62'],
 ['#546ca7','#f1bfd2','#9e89b3','#736786','#486f93','#374376','#ffc09b'],
 ['#2e6387','#ebeee3','#769d9d','#406e79','#337193','#264f60','#da8a56'],
 ['#6189b7','#ffc692','#a0838a','#7e6979','#596e94','#3d4160','#eb955c'],
 ['#484577','#eaa1a0','#8e7491','#60587a','#364570','#302f52','#edc184'],
 ['#191e44','#565682','#454475','#2d3655','#21345d','#152341','#fac66b']
];
function draw(g,i,w,h,rnd){
  const [blue,peach,far,mid,water,ink,gold]=sky[i];
  const pi=Math.PI;
  const disc=(x,y,r,c,ry=r)=>{
    g.beginPath();g.fillStyle=c;g.ellipse(x,y,r,ry,0,0,2*pi);g.fill();
  };
  const line=(p,c,size)=>{
    g.beginPath();g.strokeStyle=c;g.lineWidth=size;
    for(const [x,y]of p)g.lineTo(x,y);
    g.stroke();
  };
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const poly=(p,c)=>{g.beginPath();g.fillStyle=c;for(const [x,y]of p)g.lineTo(x,y);g.closePath();g.fill();};
  const gradient=(start,end,a,b)=>{
    const t=g.createLinearGradient(0,start,0,end);t.addColorStop(0,a);t.addColorStop(1,b);return t;
  };
  rect(0,0,w,159,gradient(0,148,blue,peach));
  const x=(i%2?766:248)+rnd()*74;
  disc(x,65,31,i===7?'#fbf0db':gold);
  if(i<7)for(let k=0;k<9;k++){
    const a=rnd()*w,b=13+rnd()*77;
    for(let j=0;j<5;j++)disc(a+(j-2)*12,b-7*rnd(),21+rnd()*25,'rgba(251,242,227,.326)',3+rnd()*5);
  }else for(let j=0;j<220;j++)disc(rnd()*w,rnd()*128,.2+rnd()*1.1,'#fff3d3');
  for(let j=0;j<2;j++){
    const pts=[[-8,161]];
    for(let x=-8;x<=w+18;x+=15){
      const y=107+j*21+12*Math.sin(.031*x+i)+15*Math.cos(.0121*x+2*j)+5*rnd();
      pts.push([x,y]);
    }
    pts.push([w+14,161]);poly(pts,j?mid:far);
  }
  for(let k=0;k<71;k++){
    const x=k*14.7+3*rnd(),h=(20+35*rnd())*(.428+.726*Math.cos(.012*x+i)**2),width=10+9*rnd();
    const b=i===7?ink:k%2?mid:far;
    rect(x,153-h,width,h,b);
    rect(x,153-h,width*.29,h,'rgba(30,42,59,.244)');
    if(k%5===2)rect(x+4,150-h,7.7,4,b);
    for(let u=4;u<width-2;u+=4)for(let y=158-h;y<151;y+=5){
      if(rnd()>.36)rect(x+u,y,2.66,2.18,rnd()<.13?gold:'rgba(255,246,218,.427)');
    }
  }
  if(i===0||i===7){
    const x=552;
    rect(x-2,22,4,89,ink);rect(x-4,59,8,47,ink);
    rect(x-8,49,16,8,ink);rect(x-6,43,12,5,ink);
    disc(x,21,1.74,gold);
    for(let k=0;k<13;k++)disc(x-53+k*8,116+Math.sin(k*.429+1.353)*-14,12+rnd()*8,ink);
  }
  rect(0,151,w,105,gradient(151,256,water,ink));
  for(let j=0;j<558;j++){
    const k=146+rnd()*110;
    rect(rnd()*w,k,4+rnd()*21,rnd()*1.728,rnd()<.5?'rgba(242,240,209,.432)':'rgba(52,65,80,.418)');
  }
  for(let j=0;j<58;j++)rect(x-35+rnd()*73,154+rnd()*99,3+rnd()*14,2,'rgba(253,212,146,.482)');
  function bridge(top,rainbow){
    rect(0,top-3,w,11,ink);rect(0,top-4,w,1.6,gold);
    for(let n=0;n<13;n++){
      const x=n*87-18;
      rect(x-5,top+4,10,52,ink);
      poly([[x-18,top+8],[x+17,top+8],[x+5,top+18],[x-5,top+18]],ink);
      rect(x-9,top+51,19,5,ink);
      line([[x+7,top-3],[x+7,top-13],[x+12,top-14]],ink,1.3);disc(x+12,top-14,2.13,gold);
    }
    if(rainbow)for(let k=0;k<93;k++){
      const x=k*11.1;
      g.beginPath();g.strokeStyle=['#c7dcec','#abcbe1','#87c4d4','#cfaed5','#e2b5c3','#efcead'][Math.floor(k/11)%6];
      g.lineWidth=1.73;
      g.moveTo(x,top+3);g.quadraticCurveTo(x+18,top+2,x+27,top+56);g.stroke();
      disc(x+27,top+57,7.33,'rgba(244,248,255,.427)',2.61);
    }
  }
  function sail(x,y,s){
    poly([[x-44*s,y],[x+43*s,y],[x+22*s,y+11*s],[x-33*s,y+11*s]],i%2?'#873e33':'#d48950');
    rect(x,y-61*s,s*1.7,s*61,ink);
    poly([[x-2*s,y-58*s],[x-2*s,y-5*s],[x-30*s,y-5*s]],'#fff0d4');
    poly([[x+4*s,y-51*s],[x+4*s,y-7*s],[x+32*s,y-7*s]],gold);
  }
  if(i===1||i===6)bridge(129,i===6);
  if(i===2||i===4||i===5){
    for(let k=0;k<3;k++){
      const a=206+284*k,b=137+7*(k%2),height=[33,61,42][k];
      if(i===2){
        rect(a-82,b+28,174,8,ink);
        disc(a,b,85,ink,height);
        disc(a-5,b-4,78,i===7?'#908e9b':'#7fbbca',height-5);
        for(let j=-3;j<=3;j++){
          const x=a+j*21;
          line([[x,b-height*.72],[x-16,b+22]],ink,4);
        }
        for(let j=0;j<3;j++)rect(a-79,b+j*8,157,3,ink);
        rect(a-64,b+36,116,2,gold);
      }else if(i===4)sail(a,b+36,1.03+k*.456);
      else{
        const y=b+36;
        rect(a-116,y,232,4,ink);
        line([[a-103,y],[a-86,y-34],[a-67,y-52],[a-41,y-68],[a,y-74],[a+41,y-68],[a+67,y-52],[a+86,y-34],[a+103,y]],'#c06f49',8);
        for(let j=-4;j<=4;j++)rect(a+j*19,y-71+2.121*j*j,2.33,70-2.121*j*j,ink);
        rect(a-115,y+4,8,29,ink);
      }
    }
  }
  if(i===3){
    for(let x=-5;x<w;x+=91){
      line([[x,230],[x+8,129],[x+21,110]],'#61484b',7);
      for(let k=0;k<12;k++)disc(x+7+(rnd()-.5)*91,102+(rnd()-.5)*41,13+rnd()*18,['#e2a4af','#f0c2cb','#ecd2d8','#f2cdd2'][k%4]);
    }
    rect(0,213,w,48,ink);rect(0,217,w,12,'#af8f8a');
  }
  if(i===0||i===7)sail(748,201,1.39);
  if(i===7)bridge(135,false);
  if(i===0||i===3||i===5){
    for(let n=0;n<12;n++){
      const x=n*24+7,h=21+33*rnd();
      rect(x-1,261-h,3,h,ink);
      for(let j=0;j<3;j++)disc(x+(rnd()-.5)*18,253-h+9*rnd(),7+6*rnd(),ink);
    }
  }
  for(let n=0;n<2647;n++)rect(rnd()*w,rnd()*h,1.2,1.3,'rgba(249,248,231,.13)');
}
export function riverArt(K,{F,p,n}){
  for(let j=0;j<4;j++)for(const side of [-1,1]){
    const i=2*j+(side===1?1:0),key='ob-shore-'+i;
    const start=1.79+j*14.435,end=start+12.267;
    const a=p(start,side*3.403),b=p(end,side*3.403);
    K.texture(key,1024,256,(g,w,h)=>draw(g,i,w,h,K.rand(1472+i*211)),[12.267,2.193]);
    K.quad(key,[[a[0],F+.621,a[1]],[b[0],F+.621,b[1]],
      [b[0],F+2.814,b[1]],[a[0],F+2.814,a[1]]],[-side*n[0],0,-side*n[1]]);
  }
}
