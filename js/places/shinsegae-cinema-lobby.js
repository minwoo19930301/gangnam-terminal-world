// Public ticket hall. Keep the original GLB's arches, attendants, service
// bar, illuminated menu, beverage case, notices and kiosk screens clear.
// Printed matter uses generic information and a floor chart, without
// freezing a programme of films or prices in the room.
import {point as p,angle} from '../../assets/models/megabox-central/layout.js';
import {halls} from './shinsegae-cinema-plan.js';

const pi=Math.PI,ink=0x2b2c2b,lead=0x474843,walnut=0x68472f,trim=0xa28a5c;
const milk=0xeddec4,gilt={tex:'emit',color:0xffe8b4};
function paper(K){
  K.texture('ssg-cinema-information',1024,768,(g,w,h)=>{
    g.fillStyle='#1b242a';g.fillRect(0,0,w,h);
    g.fillStyle='#232e37';g.fillRect(18,18,w-36,h-36);
    g.strokeStyle='#b09669';g.lineWidth=2;g.strokeRect(23,23,w-46,h-46);
    const lines=(text,x,y,font,paint='#efe2c5',align='left')=>{
      g.fillStyle=paint;g.font=font+' sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillText(text,x,y);
    };
    lines('THE BOUTIQUE',64,70,'bold 33px','#cfac73');
    lines('MEGABOX     CENTRAL',953,70,'21px','#cfac73','right');
    lines('상영관 좌석 안내',63,144,'bold 47px');
    lines('SEATING GUIDE',950,149,'24px','#c6c1b3','right');
    g.fillStyle='#957b55';g.fillRect(64,200,890,2);
    for(let n=0;n<halls.length;n++){
      const hall=halls[n],cx=150+n*180;
      lines(String(hall.number),cx,259,'bold 35px', '#ece2cd','center');
      lines('SCREEN',cx,314,'14px','#b8c9cd','center');
      g.fillStyle='#b8c9cd';g.fillRect(cx-58,332,116,5);
      for(const r of hall.layout.rows){
        for(const seat of r.seats){
          g.fillStyle=r.index%2?'#d7b979':'#bb995d';
          const x=cx+(seat.x/hall.w-.5)*148;
          g.fillRect(x-3.5,358+14*r.index,7.1,9.6);
        }
      }
      const total=hall.layout.rows.reduce((n,r)=>n+r.seats.length,0);
      lines(total+'석',cx,615,'23px','#eadab7','center');
    }
    g.fillStyle='#957b55';g.fillRect(64,662,890,2);
    lines('입장 전 티켓에 표시된 상영관과 좌석 번호를 확인해 주세요.',59,703,'24px');
  });
  K.texture('ssg-cinema-guide-leaflets',384,512,(g,w,h)=>{
    g.fillStyle='#fbefd9';g.fillRect(0,0,w,h);
    g.fillStyle='#624235';g.fillRect(15,15,w-30,h-30);
    g.fillStyle='#f4deae';g.textAlign='center';g.textBaseline='middle';
    g.font='bold 34px serif';g.fillText('THE BOUTIQUE',192,63);
    for(let i=0;i<8;i++){
      g.beginPath();g.arc(192,278,135-10*i,pi,pi*2);
      g.lineTo(327-i*10,366);g.moveTo(57+i*10,278);g.lineTo(57+i*10,366);
      g.lineWidth=i%2===0?4:2;g.strokeStyle=i%2===0?'#b79365':'#e9cf9c';g.stroke();
    }
    g.fillStyle='#eddec1';g.fillRect(138,302,108,64);
    g.fillStyle='#f0dcaa';g.font='bold 26px sans-serif';g.fillText('CENTRAL',192,427);
    g.font='18px sans-serif';g.fillText('관람 안내',192,461);
  });
}

function details(K,F){
  paper(K);
  const box=(a,b,y,w,d,h,mat,r=0)=>{
    const [x,z]=p(a,b);
    K.box({x,z,y:F+y,w,d,h,mat,solid:false,rotY:angle+r});
  };
  const print=(mat,a,b,y,w,h,side)=>{
    const edge=(v,t)=>{const [x,z]=p(a,b+v);return [x,F+y+t,z];};
    K.quad(mat,[edge(w*side/2,0),edge(-w*side/2,0),edge(-w*side/2,h),edge(w*side/2,h)],
      [side*Math.cos(angle),0,-side*Math.sin(angle)]);
  };
  const sign=(txt,a,b,y,w,h,r,fg='#f9e6b9',bg=null)=>{
    const [x,z]=p(a,b);
    K.sign(txt,{x,z,y:F+y,w,h,rotY:angle+r,fg,bg,offset:.004,pxPerM:214});
  };
  // Folded patterned door leaves return behind each upright. Keep the
  // physically open threshold at x = ±1.86 clear along its whole width.
  for(const side of [-1,1]){
    const x=side*1.908;
    box(x,-.462,.039,.096,.705,2.309,ink);
    for(const offset of [-.323,.323])box(x,-.462+offset,.039,.117,.041,2.276,lead);
    for(const y of [.061,2.265])box(x,-.462,y,.122,.681,.046,lead);
    // Paired chevrons on the folded leaves viewed obliquely from the mall.
    for(let j=0;j<6;j++)for(const s of [-1,1]){
      const z=-.462+.159*s,y=.095+j*.359,low=y+(s===1?.237:0),high=y+(s===1?0:.237);
      const point=(a,b)=>{const [X,Z]=p(side*1.846,a);return [X,F+b,Z];};
      K.quad(j%2?0x64523b:0x554633,[point(z-.145,low),point(z+.145,high),
        point(z+.145,high+.034),point(z-.145,low+.034)],[-side*Math.cos(angle),0,side*Math.sin(angle)]);
    }
  }
  // The door leaves occupy less than the architrave, with an inset mat.
  box(0,-.291,.022,3.562,.474,.004,0x3a3734);
  for(let i=-5;i<=5;i++)box(0,-.283+.038*i,.026,3.519,.012,.003,0x605852);
  box(0,.089,.025,3.674,.047,.008,trim);
  for(const y of [4.15,4.269]){
    box(0,.194,y,12.022,.134,.029,lead);
    box(0,.263,y+.004,11.998,.021,.024,gilt);
  }
  // Admission information and a waiting bench at the blind end of the
  // side lobby. The display is drawn from the same numbered row data.
  box(-5.957,-2.361,.019,.12,4.516,4.242,ink);
  for(let j=0;j<37;j++)box(-5.872,-.239-j*.119,.051,.045,.036,4.193,j%4?0x4c3d33:walnut);
  for(const z of [-.228,-1.109,-3.613,-4.482]){
    box(-5.833,z,.063,.076,.051,4.191,trim);
    box(-5.79,z,1.142,.051,.096,.851,ink);
    box(-5.759,z,1.209,.039,.074,.71,gilt);
  }
  box(-5.81,-2.361,.833,.147,1.964,1.527,ink);
  box(-5.728,-2.361,.871,.022,1.893,1.422,trim);
  print('ssg-cinema-information',-5.711,-2.361,.892,1.838,1.378,1);
  for(const z of [-.641,-2.361,-4.13]){
    box(-5.597,z,.064,.428,1.397,.307,0x4f3b2c);
    box(-5.641,z,.359,.542,1.406,.112,0x715244);
    box(-5.853,z,.469,.114,1.401,.294,0x6b4f43);
    box(-5.316,z,.379,.012,1.373,.014,trim);
  }
  // Brochure carousel beside the order kiosks. All racks are tucked to
  // the right of the lobby's standing path and the entrance to the gallery.
  box(5.890,-2.56,.017,.224,1.761,1.743,0xd1c8b7);
  for(let i=0;i<3;i++){
    const z=-2.012-i*.548;
    box(5.737,z,.237,.081,.48,1.275,0x584d42);
    for(let j=0;j<3;j++){
      const y=.247+j*.418;
      box(5.617,z,y,.217,.491,.033,0xc6b394);
      box(5.524,z,y+.031,.026,.484,.076,0xd4c8ab);
      for(const off of [-.108,.108]){
        const v=z+off;
        box(5.630,v,y+.035,.128,.193,.313,milk);
        print('ssg-cinema-guide-leaflets',5.561,v,y+.042,.191,.303,-1);
      }
    }
  }
  sign('관람 안내',5.771,-2.56,1.624,.569,.123,-pi/2,'#473c30');
  // Timber acoustic battens, cable trays and small air returns between
  // the existing surface-mounted black pendant lights.
  for(let i=0;i<39;i++){
    const x=-5.833+i*.304;
    box(x,-2.396,4.218,.051,4.354,.127,i%3?0x342d29:0x483a32);
  }
  for(const x of [-4.624,-2.069,.786,3.932]){
    box(x,-2.278,4.164,.825,.446,.087,0x211e1d);
    for(let i=-3;i<=3;i++)box(x,-2.278+.056*i,4.149,.798,.021,.016,lead);
  }
  box(-.437,-3.807,2.553,7.721,.573,.101,ink);
  box(-.437,-3.535,2.511,7.668,.033,.031,gilt);
  for(const x of [-3.982,-2.217,-.396,1.411,3.006])box(x,-3.946,2.512,.026,.591,.024,trim);
  // The public GLB already includes the attendant. Leave room for the
  // aisle, both screens and sight lines from the central entrance.
  for(const [x,z,r,style,tall,sit]of [[-4.458,-2.457,2.646,'cardigan',1.626],
    [-3.848,-2.578,-2.994,'suit',1.763],[2.866,-2.264,2.797,'knit',1.664],
    [-5.559,-1.074,1.336,'shirt',1.673,true]]){
    const [u,v]=p(x,z);
    K.person(u,F+.024,v,{rotY:angle+r,outfit:style,h:tall,sit,browse:!sit});
  }
}

export function ticketDetails(K,F){
  K.phys.addWall(...p(-5.63,-.167),...p(-5.63,-4.792),F,F+.744,.279,'shinsegae');
  K.phys.addWall(...p(5.746,-1.677),...p(5.746,-3.444),F,F+1.744,.225,'shinsegae');
  const poly=[p(-6.08,-5),p(6.08,-5),p(6.08,.638),p(-6.08,.638)];
  K.detail({name:'메가박스 · 입장 안내와 대기석',floor:'B1',poly,y0:F,y1:F+4.44,sharedWith:'centralcity'},
    ()=>K.withSharedShell('centralcity',()=>details(K,F)));
}
