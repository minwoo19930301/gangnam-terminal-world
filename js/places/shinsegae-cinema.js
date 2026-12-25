// Retain the public arches, branded fixtures and their original lazy GLB.
// The public model ended at a continuous wall behind the counter. Open only
// the last bay between the order stations and the lounge return, including
// its matching visibility rectangle. All neighbouring openings stay intact.
import {point as lobby} from '../../assets/models/megabox-central/layout.js';
import {halls,apron,height,point,angle,door,entryHead,ceiling} from './shinsegae-cinema-plan.js';
import {chairLibrary} from './shinsegae-cinema-seats.js';
import {auditorium} from './shinsegae-cinema-room.js';
import {exteriorArcade} from './shinsegae-cinema-arcade.js';
import {ticketDetails} from './shinsegae-cinema-lobby.js';
import {concourse} from './shinsegae-cinema-foyer.js';

function connect(K,F,boutiqueLobby){
  const kit=Object.create(K);
  const a=lobby(-6.08,-5),b=lobby(6.08,-5),left=lobby(door[0],-5),right=lobby(door[1],-5);
  const match=(x,z,u,v)=>Math.abs(x-a[0])+Math.abs(z-a[1])+Math.abs(u-b[0])+Math.abs(v-b[1])<.00001;
  kit.wall=(x,z,u,v,y0,y1,o)=>{
    if(!match(x,z,u,v)||y0!==F||o?.mat!==0x55504b)return K.wall(x,z,u,v,y0,y1,o);
    const opening={at:6.08+(door[0]+door[1])/2,w:door[1]-door[0],y0:F,y1:F+entryHead};
    return K.wall(x,z,u,v,y0,y1,{...o,openings:[opening]});
  };
  kit.occludingWall=o=>{
    if(!match(...o.a,...o.b))return K.occludingWall(o);
    K.occludingWall({...o,b:left});
    K.occludingWall({...o,a:right});
    K.occludingWall({...o,a:left,b:right,y0:F+2.341});
  };
  boutiqueLobby(kit,F);
}

function materials(K){
  K.texture('ssg-cinema-carpet',384,384,(g,w,h)=>{
    const r=K.rand(40771);
    g.fillStyle='#292728';g.fillRect(0,0,w,h);
    for(let a=-1;a<5;a++)for(let b=-1;b<5;b++){
      g.save();g.translate(a*96+48,b*96+48);
      for(const [span,ink,stroke]of [[46,'#5c574c',3],[36,'#79705e',3],[24,'#4d4942',7],[10,'#5d5548',4]]){
        g.beginPath();g.moveTo(0,-span);g.lineTo(span,0);g.lineTo(0,span);g.lineTo(-span,0);g.closePath();
        g.strokeStyle=ink;g.lineWidth=stroke;g.stroke();
      }
      g.restore();
    }
    for(let i=0;i<14675;i++){
      g.fillStyle=r()<.51?'rgba(252,236,219,.151)':'rgba(13,12,11,.226)';
      g.fillRect(w*r(),h*r(),.441+1.86*r(),.9+1.021*r());
    }
  },[1.059,1.297]);
  K.texture('ssg-cinema-acoustic',192,192,(g,w,h)=>{
    const r=K.rand(4701);
    g.fillStyle='#373736';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=4)for(let y=0;y<h;y+=4){
      g.fillStyle=r()<.5?'#282828':'#202020';
      g.fillRect(x,y,2.5,2.5);
      g.fillStyle='#474545';g.fillRect(x,y+2.5,3,1);
    }
    g.fillStyle='#494948';g.fillRect(0,1,w,1);
    g.fillStyle='#20201f';g.fillRect(0,0,w,1.4);
  },[1.37,1.069]);
  K.texture('ssg-cinema-oak',512,512,(g,w,h)=>{
    const rand=K.rand(15124);
    g.fillStyle='#564335';g.fillRect(0,0,w,h);
    g.translate(256,256);g.rotate(Math.PI*.25);
    const t=Math.SQRT2*16;
    for(let i=-12;i<12;i++)for(let j=-5;j<6;j++)for(let s=0;s<2;s++){
      const x=i*t+j*5*t,y=-i*t+j*5*t;
      g.save();g.translate(x+s*6*t,y);g.rotate(s*Math.PI/2);
      const k=rand()*18;
      g.fillStyle='rgb('+(132+k)+','+(98+k)+','+(71+k)+')';g.fillRect(1,1,5*t-1,t-1);
      for(let n=0;n<22;n++){
        g.fillStyle=n%2?'rgba(74,41,24,.128)':'rgba(247,227,192,.114)';
        g.fillRect(2+rand()*47,2+rand()*(t-3),17+rand()*44,.66);
      }
      g.restore();
    }
  },[2.92,2.92]);
}

function foyerShell(K,F){
  const poly=apron.map(a=>point(...a));
  K.hpoly('ssg-cinema-oak',poly,F+.023,true,null,angle);
  K.phys.addSurface(poly,F+.017);
  K.hpoly(0x272627,poly,F+height,false);K.phys.addCeiling(poly,F+height);
  K.occludingSlab({poly:ceiling,y:F+height,eyeMargin:1.941,eyeMin:F+.09,eyeMax:F+height-.083,wholePlaceOnly:true});
  K.zone({name:'메가박스 센트럴',sub:'더 부티크 · 상영관 입구',floor:'B1',poly,
    y0:F-.17,y1:F+height,priority:9});
  // The other walls are continuous room boundaries except for their marked
  // doors. Seal the public envelope precisely at the joint with the lobby.
  for(const i of [1,2,3,4,6,7,12,13]){
    const a=poly[i],b=poly[(i+1)%poly.length];
    K.wall(...a,...b,F,F+height,{thick:.156,mat:0x4e4944});
  }
}

export function cinemaRooms(K,F,boutiqueLobby){
  connect(K,F,boutiqueLobby);
  ticketDetails(K,F);
  exteriorArcade(K,F);
  const chairs=chairLibrary(K.THREE);
  materials(K);
  // Central City's B1 boundary bisects the guide area. The crossing may
  // first stream from either page, so the enclosed shell is shared.
  K.withSharedShell('centralcity',()=>{
    foyerShell(K,F);
    for(const h of halls)auditorium(K,F,h,chairs);
    concourse(K,F);
  });
}
