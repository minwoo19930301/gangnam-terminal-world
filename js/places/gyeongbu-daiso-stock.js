// The aisle sequence is from the terminal's hanging plan (refs/interior/daiso/212).
// The packages and illustrations are original, not a claim about individual SKUs.
// One shared atlas. No downloads, per-item meshes, lights or per-frame work.
const atlas='gb_daiso_labels';
const goods=[
  ['감자칩','ORIGINAL','#c93430'],['감자칩','ONION','#378455'],['감자칩','CHEESE','#e07d19'],
  ['초코칩','COOKIE','#73432d'],['버터쿠키','BUTTER','#be762d'],['초코칩','DOUBLE','#216186'],
  ['과일젤리','PEACH','#d95779'],['과일젤리','GRAPE','#634596'],['과일젤리','APPLE','#438c50'],
  ['초콜릿','MILK','#774034'],['초콜릿','DARK','#392539'],['초콜릿','ALMOND','#215580'],
  ['생수','WATER','#1d89b2'],['생수','WATER','#385a99'],['생수','WATER','#168980'],
  ['색연필','COLOR PENCIL','#356f89'],['볼펜','GEL PEN','#303a53'],['수첩','NOTEBOOK','#ac645f'],
  ['블록','MINI BLOCK','#d54c35'],['블록','MINI BLOCK','#2b7aac'],['블록','MINI BLOCK','#1c9272'],
  ['선물포장','RIBBON','#bc6684'],['선물포장','GIFT SET','#2f766e'],['선물포장','GIFT SET','#af8436'],
  ['여행파우치','TRAVEL','#3d6783'],['수면안대','SLEEP','#605a88'],['목베개','TRAVEL','#448f8a'],
  ['헤어롤','BEAUTY','#c37a87'],['화장솜','COTTON','#50848c'],['퍼프','MAKE UP','#ad7262'],
];
function paint(g){
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function oval(x,y,w,h,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill();}
  function text(s,x,y,px,c,limit=118){
    g.font='900 '+px+'px sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(s,x,y,limit);
  }
  goods.forEach(([name,sub,bg],i)=>{
    g.save();g.translate((i%8)*128,Math.floor(i/8)*256);
    const type=Math.floor(i/3),white='#fffaf0';
    rect(0,0,128,256,bg);
    oval(64,151,94,73,'#ffffff18');
    rect(36,28,56,4,'#ffd495');
    text(sub,64,49,14,'#fff4c8');
    text(name,64,86,31,'#26172680');
    text(name,64,83,31,white);
    if(type===0){
      for(let n=0;n<4;n++){
        const x=42+n*14,y=123+(n%2)*19+n*7;
        oval(x,y+5,33,18,'#be681f',n*.6-.7);
        oval(x,y,33,18,n%2?'#ffcf55':'#ffe18b',n*.6-.7);
        for(let k=0;k<6;k++)oval(x+14*Math.sin(k*5),y+7*Math.cos(k*7),1.5,2,'#b2852d');
      }
    }else if(type===1){
      for(const [x,y] of [[45,132],[76,166]]){
        oval(x,y+6,34,32,'#9c501f');oval(x,y,34,32,'#ebb568');
        for(let n=0;n<13;n++)oval(x+Math.cos(n*2.4)*Math.sqrt(n)*7,y+Math.sin(n*2.4)*Math.sqrt(n)*7,4,4,i===4?'#b2793e':'#532d20');
      }
    }else if(type===2){
      for(let n=0;n<7;n++){
        const x=34+(n*23)%75,y=124+(n*33)%62,c=['#f6c92b','#eb5d3c','#aadc48'][n%3];
        oval(x,y+4,18,16,'#48192d80');oval(x,y,18,16,c);oval(x-6,y-6,5,3,'#fffae3',-.55);
      }
    }else if(type===3){
      g.save();g.translate(64,148);g.rotate(-.34);
      rect(-43,-42,86,90,'#442018');
      for(let k=0;k<6;k++){const x=-40+(k%2)*41,y=-39+Math.floor(k/2)*29;rect(x,y,37,25,'#bc805a');rect(x+3,y+3,34,23,'#703920');}
      g.restore();
    }else if(type===4){
      oval(64,140,37,37,white);oval(64,146,29,25,'#70cbe2');oval(57,138,7,4,white);
    }else if(type===5){
      rect(15,104,98,90,white);
      if(i===17){for(let j=0;j<6;j++)rect(28,113+j*13,72,2,bg);}
      else for(let j=0;j<6;j++)rect(23+j*14,119,9,62,goods[i===15?j:16][2]);
    }else if(type===6){
      for(let j=0;j<5;j++){
        const x=12+(j*47)%73,y=110+(j*23)%70;
        rect(x,y,34,22,'#41243a');rect(x,y-3,34,22,['#fae052','#ee6655','#8cd9d6'][j%3]);
        for(let k=0;k<2;k++)rect(x+5+k*17,y-8,8,5,white);
      }
    }else if(type===7){
      rect(24,131,80,58,white);rect(17,118,94,17,'#f5d187');rect(58,119,12,70,'#d34d52');
      for(const d of [-1,1])oval(64+d*14,109,19,9,'#f5d187',d*-.45);
    }else if(type===8){
      if(i===24){rect(16,124,96,57,white);rect(24,137,80,3,bg);rect(75,138,6,13,bg);}
      else if(i===25){for(const d of [-1,1])oval(64+d*22,151,28,21,white,d*-.23);}
      else{oval(64,146,43,43,white);oval(64,152,20,24,bg);rect(55,153,18,37,bg);}
    }else{
      for(let k=0;k<3;k++){oval(36+28*k,150,21,34,'#d8d4df');oval(35+28*k,143,21,34,white);}
    }
    text(type<4?'SNACK TIME':sub,64,220,12,white);
    for(const x of [3,9,15,111,117,123])rect(x,0,3,256,'#ffffff14');
    for(const y of [8,240])for(let k=0;k<128;k+=5)rect(k,y,3,9,'#170e252f');
    g.restore();
  });
  for(const [i,t] of [[30,'1,000'],[31,'2,000']]){
    const x=(i%8)*128;
    rect(x,768,128,256,'#fffdf2');rect(x,773,128,15,'#d64346');
    text(t,x+64,883,42,'#302c2a');for(let k=0;k<26;k++)rect(x+11+4*k,914,1+k%3,75,'#423d39');
  }
}
function face(K,F,u,v,y,side,w,h,i,bulge=0){
  const {W,B}=F,normal=[side*B[0],0,side*B[1]];
  const x0=(128*(i%8)+3)/1024,x1=x0+122/1024,base=1-(Math.floor(i/8)*256+253)/1024;
  function edge(t){
    const f=bulge&&t>0&&t<1?1:0,du=side*w*(.5-f*.042),vv=v+side*f*bulge;
    const p=d=>{const [x,z]=W(u+d,vv);return [x,y+h*t,z];};
    return [p(-du),p(du),base+t*250/1024];
  }
  let [l,r,bottom]=edge(0);
  for(const t of bulge?[.18,.77,1]:[1]){
    const [a,b,top]=edge(t);
    K.quad(atlas,[l,r,b,a],normal,[[x0,bottom],[x1,bottom],[x1,top],[x0,top]]);
    l=a;r=b;bottom=top;
  }
}
export const snacks=[0,2,3,1,0];
export const treats=[4,3,2,1,2];
export function merchandise(K,F,u,v,y,side,width,types,heading){
  K.texture(atlas,1024,1024,paint);
  const {box,sign,W}=F,bottles=[],space=(width-.08)/3;
  const panel=(x,z,h,w,d,ht,c,skip)=>box(x,z,h,w,d,ht,c,{solid:false,skip});
  panel(u,v,y,width,.56,.12,0xe2e2df);
  panel(u,v-side*.24,y+.12,width,.045,1.79,0xd4d7d5);
  for(const d of [-1,1])panel(u+d*(width/2-.018),v,y+.12,.036,.56,1.79,0xebedec);
  if(heading){
    panel(u,v,y+1.91,width,.56,.23,0x389e9f);
    sign(heading,u,v+side*.288,y+2.025,width-.15,.16,side>0?'+v':'-v',{bg:null,fg:'#fff',padding:0,pxPerM:210});
  }
  for(const [row,type] of types.entries()){
    const h=y+.155+row*.346;
    panel(u,v,h-.042,width,.56,.042,0xfcfcf9);
    panel(u,v+side*.29,h-.046,width,.02,.065,0xeeafc4);
    for(let bay=0;bay<3;bay++){
      const center=u+(bay-1)*space,i=type*3+(bay+row)%3;
      const water=type===4,bag=type===0||type===2;
      const count=Math.max(2,Math.floor(space/(water?.114:bag?.185:.155)));
      const w=space/count-.012,ht=water?.27:bag?.288:.245+(i%3)*.021;
      const color=Number('0x'+goods[i][2].slice(1));
      for(let j=0;j<count;j++){
        const x=center+space*((j+.5)/count-.5);
        if(water){
          const [xx,z]=W(x,v+side*.181);
          bottles.push([xx,h,z,.052,.216,0xbfdeeb],[xx,h+.216,z,.033,.03,0xcfe5ef],[xx,h+.246,z,.026,.022,color]);
          face(K,F,x,v+side*.235,h+.051,side,.085,.115,i);
        }else{
          panel(x,v,h,w-.018,.392,ht-.003,color,['bottom']);
          face(K,F,x,v+side*.202,h,side,w,ht,i,bag?.057:0);
        }
      }
      face(K,F,center,v+side*.303,h-.046,side,.155,.066,water||type===8?31:30);
    }
  }
  if(bottles.length)K.stockCylinders('다이소 생수',bottles);
  panel(u,v,y+1.87,width,.56,.04,0xf8f8f8);
}
