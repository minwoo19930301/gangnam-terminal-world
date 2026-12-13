// Rasterise both faces for each hanging sign. Blender packs the atlas into its native source.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const directory=process.argv[2];
if (!directory) throw new Error('Pass an output directory for the three PNG atlases.');
const browser=await chromium.launch({channel:'chromium',headless:true});
try {
  const page=await browser.newPage();
  for (const gate of [1,2,3]) {
    const png=await page.evaluate(gate=>{
      const width=1400, height=410;
      const canvas=document.createElement('canvas');
      canvas.width=width; canvas.height=height*2+48;
      const g=canvas.getContext('2d');
      const ink='#23272a', red='#a81623', green='#176349', paper='#f6f6f3';
      const fonts='"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif';
      function text(value,x,y,size,weight=650,color=ink,align='left') {
        g.fillStyle=color; g.font=weight+' '+size+'px '+fonts; g.textAlign=align;
        g.fillText(value,x,y);
      }
      function circle(x,y,r,color) {
        g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle=color; g.fill();
      }
      function line(points,color=ink,thickness=3) {
        g.beginPath(); g.moveTo(...points[0]);
        points.slice(1).forEach(p=>g.lineTo(...p));
        g.strokeStyle=color; g.lineWidth=thickness; g.stroke();
      }
      function stop(label,x,y,options={}) {
        circle(x,y,options.checkout?15:7,options.checkout?green:options.exit?red:ink);
        if(options.checkout) text('₩',x,y+8,21,750,'white','center');
        if(label) {
          g.save(); g.translate(x+3,y-17); g.rotate(-.94);
          text(label,0,0,24,670); g.restore();
        }
      }
      function destination(near,left,y) {
        const x=left?65:width-65, side=left?'left':'right';
        const tx=left?x+57:x-57;
        circle(x,y,40,red);
        const d=near?-1:1;
        line([[x,y-23*d],[x,y+24*d],[x-16,y+7*d]],paper,7);
        line([[x,y+24*d],[x+16,y+7*d]],paper,7);
        text(left?'고투몰방면':'경부선방면',tx,y-2,34,760,ink,side);
        text(left?'뉴코아백화점 방면':'고속터미널역 ③⑦⑨',tx,y+27,22,650,ink,side);
      }
      function face(reverse) {
        g.fillStyle=paper; g.fillRect(0,0,width,height);
        const fork=386, upper=150, row=197, lower=248;
        const main=['화장품','패션','스포츠','원예','반려동물용품','인테리어','GATE2','식품','파티','선물 · 포장','완구','문구','계산하는 곳','GATE1 출구'];
        const mainX=main.map((_,i)=>430+i*65.7);
        const kitchen=['밀폐 · 찬통','일회용품','조리도구','내추럴용품','도자기','와인용품'];
        line([[60,upper],[fork,upper],[fork,360]]);
        line([[100,lower],[fork,lower]]);
        line([[fork,row],[mainX.at(-1),row]]);
        kitchen.forEach((label,i)=>stop(label,60+i*61,upper));
        ['수납','청소·세탁','욕실','홈데코'].forEach((label,i)=>{
          const x=99+i*88;
          circle(x,lower,7,ink);
          g.save();g.translate(x-4,lower+12);g.rotate(-.94);
          text(label,0,0,23,650,ink,'right');g.restore();
        });
        text('GATE3',fork-13,row+7,24,740,ink,'right');
        stop('',fork,row,{exit:true});
        main.forEach((label,i)=>stop(label,mainX[i],row,{checkout:i===12,exit:i===6||i===13}));
        for(const [y,label,checkout] of [[282,'디즈니',false],[322,'계산하는 곳',true],[360,'GATE4 출구',false]]) {
          stop('',fork,y,{checkout,exit:y===360});
          text(label,fork+23,y+9,25,690);
        }
        const at=gate===1?mainX.at(-1):gate===2?mainX[6]:fork;
        circle(at,row,13,red);circle(at,row,9,paper);circle(at,row,6,red);
        text('현위치',gate===3?at+21:at,gate===3?row+33:row+45,24,750,red,gate===3?'left':'center');
        destination(!reverse,true,358);destination(reverse,false,358);
      }
      face(false); g.save();g.translate(0,height);face(true);g.restore();
      // Swatches used by the editable frame and hangers.
      [red,'#9ba2a0','#d4d8d3','#e4e5e0'].forEach((color,i)=>{
        g.fillStyle=color;g.fillRect(i*width/4,height*2,width/4,48);
      });
      return canvas.toDataURL('image/png').split(',')[1];
    },gate);
    await writeFile(join(directory,'gate-'+gate+'.png'),Buffer.from(png,'base64'));
  }
} finally { await browser.close(); }
