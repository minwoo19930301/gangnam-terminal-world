import {FA,FB,upperPoint} from './_familleUpperPlan.js';

// Fascias drawn from the operator's storefronts at shinsegaecentral.com/famille
// (GATTENSUSHI, DALGAMA, KoreanNodle, Agra and the 1F directory photos).
// One strip per face, including the light spill on the backboard. Reuse the
// same material for the little wall plaques and the perpendicular returns.
const width=896, pitch=120, key='famille-lettering';
const ready=new WeakSet();
const angle=Math.atan2(FB,FA);
const korean='"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';

function ink(g,colour,path,weight=0){
  const p=new Path2D(path);
  if(weight){g.lineWidth=weight;g.strokeStyle=colour;g.stroke(p);}
  else {g.fillStyle=colour;g.fill(p,'evenodd');}
}
function text(g,colour,font,str,x,y){
  g.fillStyle=colour;g.font=font;g.textAlign='center';g.fillText(str,x,y);
}
function dot(g,colour,x,y,r){
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=colour;g.fill();
}
function glow(g,colour,blur=8){
  g.shadowColor=colour;g.shadowBlur=blur;
}
function panel(g,top,bottom){
  const grad=g.createLinearGradient(0,0,0,100);
  grad.addColorStop(0,top);grad.addColorStop(.58,bottom);grad.addColorStop(1,top);
  g.fillStyle=grad;g.fillRect(-width/2,-10,width,120);
  g.fillStyle='#fff2ce33';g.fillRect(-width/2,3,width,1.3);
  g.fillStyle='#0007';g.fillRect(-width/2,95,width,3);
}

function dalgama(g){
  panel(g,'#cab696','#fff6df');
  // The stepped border on the paper, the lid spanning the three blocks
  // and the three circular vowel strokes on the operator's menu.
  for(let i=0;i<8;i++){
    g.save();
    g.translate((i<4?-1:1)*(166+72*(i%4)),50);
    for(let j=0;j<5;j++){
      const r=29-5*j;
      g.beginPath();
      if(i%2)g.arc(0,0,r,0,Math.PI*2);
      else g.rect(-r,-r,r*2,r*2);
      g.strokeStyle='#825e323b';g.lineWidth=1.6;g.stroke();
    }
    g.restore();
  }
  g.translate(-80,6);
  const black='#291f1c';
  g.lineJoin='round';g.lineCap='round';
  ink(g,black,'M3 24 Q80 4 157 24 M80 14 V7',5.9);
  g.lineCap='square';
  ink(g,black,'M32 38 H6 V51 H32 M42 38 V51 M6 59 H42 V68 H6 V77 H42 M59 38 H83 V70 M95 38 V77 M115 38 H139 V70 H115 Z M151 38 V77',5.7);
  for(const x of [50,103,159])dot(g,black,x,44,3.1);
}
function sushi(g){
  panel(g,'#110f12','#211d22');
  g.translate(-161,8);
  const red='#fa263e',cream='#fff9ec',blue='#21334a';
  // Small illuminated crest. A fish and breaking waves sit within the rim.
  glow(g,'#4d80ff',10);
  dot(g,cream,35,42,34);dot(g,blue,35,42,31);
  glow(g,'transparent',0);
  ink(g,cream,'M8 36 Q26 13 48 34 L60 26 L56 36 L60 46 L48 40 Q29 55 8 36');
  ink(g,red,'M22 28 Q32 24 43 32 L35 33 Z M16 21 L33 13 L52 19 Q32 17 16 21');
  dot(g,blue,19,35,2.8);
  ink(g,cream,'M13 51 Q20 57 30 51 T49 51 T56 51 M20 58 Q24 62 34 58 T49 58',3);
  // Rounded, flared brush ends and a red first syllable.
  g.lineJoin='round';g.lineCap='round';
  glow(g,'#d50927',5);
  ink(g,red,'M80 25 L102 17 Q102 30 84 41 M116 15 L116 41 M118 29 L128 25 M106 44 Q104 56 85 66 M105 51 L124 68',12);
  glow(g,'#4683ff',8);
  ink(g,cream,'M155 17 L141 18 L141 42 L155 41 M170 16 V45 M185 15 V46 M170 29 H161 M146 55 V67 L185 66',9.5);
  ink(g,cream,'M224 19 Q222 32 199 49 M219 32 L244 47 M197 65 L246 63 M275 22 Q273 37 254 54 M271 36 L289 51 M304 15 L303 68',11.5);
}
function jaju(g){
  panel(g,'#151317','#372f2d');
  g.translate(-107,19);
  glow(g,'#80a9ff',10);
  for(const x of [0,106]){
    g.save();g.translate(x,0);
    ink(g,'#fff','M17 0 H36 V38 Q36 65 1 62 L0 46 Q17 48 17 35 Z');
    g.restore();
  }
  ink(g,'#fff','M38 62 L63 0 H81 L105 62 H84 L72 27 L59 62 Z M151 0 H170 V35 C170 51 190 51 190 35 V0 H209 V37 C209 72 151 72 151 37 Z');
}
function agra(g){
  panel(g,'#14151b','#272934');
  // Ochre sun medallion and the curved crossbar on the capital A.
  g.save();g.translate(0,22);g.scale(.86,.86);
  for(let i=0;i<24;i++){
    g.rotate(Math.PI/12);
    ink(g,'#e0ae68','M-2 16 L0 21 L2 16',1);
  }
  dot(g,'#f8c883',0,0,16);dot(g,'#38291c',0,0,14);
  ink(g,'#f8c883','M-11 -4 Q-6 -11 0 -4 Q5 -10 11 -4 M-8 5 Q0 12 8 5 M0 -4 L3 3 H-1',1.65);
  for(const x of [-6,6])dot(g,'#f8c883',x,-2,1.7);
  g.restore();
  g.translate(-104,10);g.scale(1,.70);glow(g,'#6ca3d9',8);
  ink(g,'#d4eeff',
    'M0 54 Q7 65 24 58 Q25 15 68 19 V79 L56 83 V64 Q46 55 35 60 L36 80 L23 83 V66 Q1 72 0 54 Z M36 50 Q44 46 56 51 V27 Q40 27 36 50 Z '+
    'M83 45 H116 L115 76 Q114 100 80 96 L83 92 Q100 89 102 79 C70 64 76 48 83 45 Z M90 51 Q88 62 104 71 V51 Z '+
    'M127 47 L137 44 V49 C145 40 160 45 152 56 C148 61 144 58 145 52 Q136 53 138 82 L126 86 Z '+
    'M169 58 Q149 44 175 45 H186 Q197 45 195 64 Q194 88 207 79 Q203 91 188 84 Q184 82 180 85 C157 93 151 72 166 63 L184 51 H170 Z M183 60 C154 77 184 86 183 74 Z');
}
function emart(g){
  panel(g,'#201f23','#353438');
  g.translate(-171,14);
  const yellow='#ffbd19',blue='#92c6ff';
  glow(g,'#ffae003d',6);
  ink(g,yellow,'M39 17 A26 26 0 1 0 46 57 L37 48 C23 59 12 50 12 43 H54 Q55 24 39 17 Z M12 33 Q27 13 42 33 Z');
  g.lineJoin='round';g.lineCap='round';
  glow(g,'#4d85d5',5);
  ink(g,blue,
    'M65 60 V22 M65 34 C65 15 93 12 93 32 V60 M93 34 C93 15 121 12 121 32 V60 '+
    'M174 22 V61 M174 40 C174 11 135 11 135 40 C135 69 174 69 174 40 '+
    'M188 61 V22 M188 39 Q189 18 205 20 '+
    'M226 9 V49 Q226 65 241 59 M218 21 H240',10.8);
  glow(g,'#ffb718',4);
  ink(g,yellow,'M256 18 C263 -4 304 8 282 34 L256 61 H291 M332 61 V9 L301 46 H341',11.2);
}
function ojang(g){
  panel(g,'#211e1c','#393030');
  g.translate(-280,14);
  g.lineCap='round';g.lineJoin='round';
  const c='#d8f5ff';
  glow(g,'#3b98ff',10);
  // Narrow neon tubes, long spaces between the seven syllables.
  ink(g,c,
    'M5 10 H26 A15 15 0 1 1 25.9 10 M26 48 V62 M4 63 H48 '+
    'M70 11 H102 Q100 23 69 40 M86 29 L103 39 M112 9 V41 M112 22 H120 M105 56 A12 10 0 1 1 104.9 56 '+
    'M180 9 H143 V27 H180 M162 29 V37 M139 38 H185 M175 56 A13 10 0 1 1 174.9 56 '+
    'M223 8 H238 M213 17 H248 M241 30 A10 7 0 1 1 240.9 30 M257 10 V44 M258 23 H266 M222 48 V63 H257 V48 Z '+
    'M298 8 H317 M288 16 H327 M316 28 A9 6 0 1 1 315.9 28 M284 41 H331 M320 57 A13 9 0 1 1 319.9 57 '+
    'M356 11 V35 H378 M386 10 V40 M399 10 V40 M386 24 H399 M390 56 A13 10 0 1 1 389.9 56 '+
    'M427 11 H450 V36 H427 Z M458 16 H470 M458 28 H470 M470 9 V44 M434 48 V63 H470',5.3);
  glow(g,'transparent',0);
  text(g,'#e2cfae','500 20px Arial,sans-serif','since 1953',534,64);
}
function waraku(g){
  panel(g,'#110e12','#241b1c');
  // Above the recessed, separately modelled brush sign / cabinet in room.js.
  // Repeat the light brushwork, red seal and right-hand name on the high lintel.
  g.translate(-239,8);
  const white='#fffaff',red='#e33e4b';
  glow(g,'#6277ed',7);
  ink(g,white,
    'M34 5 Q50 0 53 9 L47 20 Q53 22 49 27 Q43 29 41 44 L50 40 L56 44 L42 51 L42 58 C75 52 76 71 94 73 L101 78 C73 85 65 66 42 67 L41 82 L33 80 L32 67 Q20 70 10 80 L6 76 Q14 61 31 57 L31 53 L17 57 L16 52 L31 44 Q37 32 32 25 Z '+
    'M11 16 L17 11 L22 17 L13 20 Z M6 30 Q13 22 22 26 L6 38 Z M58 8 L75 14 L74 20 L60 22 Z');
  glow(g,'transparent',0);
  ink(g,red,'M161 13 L228 15 L227 76 L159 77 Z');
  ink(g,'#241b1c','M164 20 Q183 21 171 38 Q171 63 191 31 L195 34 Q181 44 183 68 Q214 56 193 49 L211 45 M194 47 L214 67 M204 57 Q222 39 220 54',3);
  dot(g,'#241b1c',211,28,2.8);
  glow(g,'#8198ea',6);
  text(g,white,'600 23px '+korean,'와라쿠',271,65);
  for(const x of [314,400]){
    g.save();g.translate(x,3);
    ink(g,white,'M32 15 Q41 10 42 23 Q36 35 26 40 Q54 47 49 59 Q40 64 35 53 Q30 42 22 43 Q14 57 2 62 L0 57 Q25 40 32 15 Z M58 19 L66 26 L64 43 Q87 29 82 42 L66 47 L66 50 Q82 45 79 54 L67 54 L66 65 L58 64 Z');
    g.restore();
  }
}
function wafille(g){
  panel(g,'#1a1515','#352c2a');
  glow(g,'#299cff',12);
  text(g,'#a2d9ff','bold 77px Georgia,serif','Wafille',0,74);
  glow(g,'#88d4ff',4);
  text(g,'#d3f2ff','bold 77px Georgia,serif','Wafille',0,74);
  glow(g,'transparent',0);
  text(g,'#ddd1c2','500 15px '+korean,'와필레',377,81);
}
function flower(g){
  panel(g,'#24201d','#433a34');
  const cream='#fff4df';
  g.shadowOffsetY=2;glow(g,'#0a0705',4);
  // Swash capital and the long pen descender at the end of "shop".
  g.translate(-36,12);g.scale(.81,.78);
  ink(g,cream,'M-208 40 Q-195 22 -177 25 Q-178 52 -171 63 L-143 24 L-131 22 L-146 67 Q-148 79 -133 64 L-136 73 Q-164 88 -155 60 L-146 36 L-174 76 H-179 L-184 37 Q-195 83 -214 76 Q-221 74 -217 67 Q-211 73 -202 65 Q-193 57 -190 33 L-211 47 Z');
  text(g,cream,'italic bold 67px "Apple Chancery","URW Chancery L",Georgia,serif','Flower shop',82,72);
  ink(g,cream,'M205 84 Q230 72 248 80 T306 73 Q289 88 253 84 T205 84');
}
function beans(g){
  panel(g,'#191c1a','#2d302e');
  const white='#fffefa';
  // Bb monogram as on beanbrothers.co.kr, with the long name on the bar.
  g.translate(-296,16);
  ink(g,white,
    'M0 0 H14 C36 0 37 26 23 30 C44 36 38 65 16 65 H0 Z M7 6 H14 C29 6 28 27 15 27 H7 Z M7 34 H16 C34 34 33 59 16 59 H7 Z '+
    'M44 0 H51 V29 C65 13 88 23 88 44 C88 66 65 74 51 59 V65 H44 Z M51 44 C51 66 81 66 81 44 C81 22 51 22 51 44 Z');
  g.fillStyle='#c5c8b1';g.fillRect(117,9,1,49);
  g.letterSpacing='4px';
  text(g,white,'600 47px Arial,sans-serif','BEAN BROTHERS',382,52);
}
function dental(g){
  panel(g,'#15151c','#232430');
  glow(g,'#7993e4',7);
  ink(g,'#f3f8ff','M-298 33 C-305 10 -284 19 -274 22 C-260 16 -244 14 -248 32 C-250 54 -257 83 -264 81 C-271 79 -264 48 -273 48 C-283 48 -276 79 -282 81 C-291 84 -292 54 -298 33 Z');
  text(g,'#fbfdff','700 50px '+korean,'센 트 럴 연 세 치 과',-14,68);
  glow(g,'transparent',0);
  text(g,'#d4b28f','500 26px '+korean,'의 원',239,67);
}
function clinic(g){
  panel(g,'#322731','#543944');
  text(g,'#fff','500 65px Arial,sans-serif','Mi',-194,74);
  text(g,'#ffe3cf','italic 57px Georgia,serif','&',-138,69);
  text(g,'#fff','500 65px Arial,sans-serif','Mi',-79,74);
  g.fillStyle='#fedcd899';g.fillRect(-8,28,1,47);
  text(g,'#ffe7dc','500 36px '+korean,'미 앤 미 의 원',142,65);
}

function crispy(g){
  panel(g,'#c9dbb1','#eef5cc');
  const green='#135a35';
  ink(g,green,'M-238 53 Q-249 19 -286 19 Q-287 58 -238 53 M-232 58 Q-227 28 -197 29 Q-194 63 -232 58');
  ink(g,green,'M-265 40 Q-227 47 -234 79',4);
  text(g,green,'900 63px "Arial Rounded MT Bold",Arial,sans-serif','crispy fresh',36,70);
}
function seaweed(g){
  panel(g,'#122528','#224044');
  const mint='#90ccaf',white='#fff5df';
  for(let i=0;i<3;i++){
    g.save();g.translate(-222+i*13,0);
    ink(g,mint,'M0 75 Q-20 64 -7 46 Q3 35 -1 21 Q18 37 5 53 Q-3 61 0 75');
    g.restore();
  }
  glow(g,'#f9d3af66',5);
  text(g,white,'700 58px "AppleMyungjo","Batang",serif','청 담 미 역',0,70);
  g.fillStyle='#b34831';g.fillRect(170,31,38,38);
  text(g,white,'700 24px '+korean,'海',189,59);
}
function marrr(g){
  panel(g,'#54040c','#800d12');
  const cream='#fff6e5';
  // Stacked ma/rrr lettering, the handle of the pan and three bubbles.
  g.save();g.translate(-97,0);
  text(g,cream,'italic 700 44px Georgia,serif','ma',-6,43);
  ink(g,cream,'M-43 30 Q-44 53 -24 53 H14 Q31 53 32 30 H66',3);
  for(const x of [-23,-4,15])text(g,cream,'italic bold 47px Georgia,serif','r',x,81);
  for(const [x,y,r] of [[-41,13,4],[-35,22,2.7],[-48,23,2]])dot(g,cream,x,y,r);
  g.restore();
  text(g,cream,'700 45px '+korean,'마 르 르',83,67);
}
function hanwoori(g){
  panel(g,'#493323','#705541');
  g.translate(-146,50);
  ink(g,'#f1dec3','M-41 0 L0 -41 L41 0 L0 41 Z');
  ink(g,'#af3974','M-38 0 L0 -38 L38 0 L0 38 Z');
  ink(g,'#fff9e9','M-26 -1 L-20 -14 L-15 -9 L7 -9 L11 -17 L16 -14 L24 -17 L21 -9 L27 -5 L24 2 L13 1 L10 16 H5 V5 H-10 L-14 16 H-19 V1 Z');
  glow(g,'#ffe2be',6);
  text(g,'#fff5da','900 61px '+korean,'한 우 리',176,23);
}
const art={
  '갓덴스시':sushi,'달가마':dalgama,'오장동 함흥냉면':ojang,'와라쿠샤샤':waraku,
  'JAJU':jaju,'Agra':agra,'와필레':wafille,'emart24':emart,'M플라워샵':flower,
  'BEAN BROTHERS':beans,'센트럴연세치과':dental,'미앤미의원':clinic,
  '크리스피프레시':crispy,'청담미역':seaweed,'마르르':marrr,'한우리':hanwoori,
};
const names=Object.keys(art);
function drawAtlas(g){
  if(typeof Path2D==='undefined')return; // headless physics builds
  names.forEach((name,i)=>{
    g.save();
    g.translate(width/2,i*pitch+10);
    g.beginPath();g.rect(-width/2,-10,width,pitch);g.clip();
    art[name](g);
    g.restore();
  });
}

// u,v are the hall's coordinates. Crop the centre of a strip when mounted
// across a short return, preserving the width of a pen stroke on both faces.
export function shopSign(K,name,u,v,y,w,h,face='v'){
  if(!ready.has(K)){
    const {tex}=K.T.custom(key,width,pitch*names.length,drawAtlas,[1,1],{repeat:false});
    K.material(key,new K.THREE.MeshBasicMaterial({map:tex}));
    ready.add(K);
  }
  const row=names.indexOf(name);
  if(row<0)throw new Error('Unknown Famille sign '+name);
  const rot=angle+({'v':0,'-v':Math.PI,'u':-Math.PI/2,'-u':Math.PI/2})[face];
  const [x,z]=upperPoint(u,v),c=Math.cos(rot),s=Math.sin(rot);
  const point=(a,b)=>[x+c*a,y+b,z-s*a];
  const pad=Math.max(.003,(1-w/h*100/width)/2);
  const top=1-(row*pitch+10)/(names.length*pitch),bottom=top-100/(names.length*pitch);
  K.quad(key,[point(-w/2,-h/2),point(w/2,-h/2),point(w/2,h/2),point(-w/2,h/2)],
    [s,0,c],[[pad,bottom],[1-pad,bottom],[1-pad,top],[pad,top]]);
}
