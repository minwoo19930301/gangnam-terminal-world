// This is Wine House on the B1 public cafe aisle. The Wine Cellar at House
// of Shinsegae is a different venue. Keep the native arcade shell, sign,
// storefront and shopping zone. Furniture is attached to its fixed rear
// edge (764), so editing the aisle lip in Blender still moves the opening.
import {plan} from '../../assets/models/cinema-rotary/layout.js';
import {transverseNorth} from '../../assets/models/megabox-central/layout.js';
import {vessel} from './shinsegae-vessels.js';

const vintage=[
  ['ROUGE',0x32291d,0x7c2025,'#ebe0c8','#8b4534'],
  ['BLANC',0x746831,0x80653a,'#eee9dc','#5b6b4d'],
  ['ROSÉ',0xb66539,0x562730,'#f7dfd5','#9d6149'],
  ['BRUT',0x27352c,0xdec087,'#342d27','#d6b574']
];

function print(K){
  const name=K.texture('ssg_wine_labels',512,512,(g,w,h)=>{
    g.fillStyle='#fff';g.fillRect(0,0,w,h);
    for(const [i,[title,,,paper,ink]]of vintage.entries()){
      g.save();g.translate(12+i%2*246,12+Math.floor(i/2)*246);
      g.fillStyle=paper;g.fillRect(0,0,242,242);
      g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(8,8,226,226);
      g.textAlign='center';g.fillStyle=ink;g.font='bold 27px Georgia,serif';
      g.fillText(title,121,168);g.font='15px Georgia,serif';g.fillText('V I N',121,201);
      g.beginPath();g.ellipse(121,84,43,49,0,0,Math.PI*2);g.stroke();
      for(let k=0;k<4;k++)for(let j=0;j<4-k;j++){
        g.beginPath();g.arc(121+(j-1.5+k/2)*12,74+k*11,5.1,0,Math.PI*2);g.fill();
      }
      g.beginPath();g.moveTo(121,70);g.quadraticCurveTo(127,53,143,58);
      g.quadraticCurveTo(141,68,121,70);g.fill();g.fillRect(119,53,3,16);
      g.restore();
    }
  });
  return new K.THREE.MeshPhongMaterial({map:K.T.surface(name).tex,vertexColors:true,
    shininess:63,specular:0x50473e});
}

export function wineHouse(K,y){
  const [ax,az]=plan(906,764),[bx,bz]=plan(968,764);
  const width=Math.hypot(bx-ax,bz-az),angle=Math.atan2(az-bz,bx-ax);
  const du=Math.cos(angle),dv=Math.sin(angle);
  const p=(u,v)=>[ax+u*du+v*dv,az-u*dv+v*du];
  const d=transverseNorth-1,back=[ax,az];
  const poly=[back,[bx,bz],plan(968,d),plan(906,d)];
  // Clearance is measured from the rear, independent of the movable aisle.
  K.phys.addWall(...p(.403,.258),...p(width-.572,.258),y,y+2.59,.218,'shinsegae');
  K.detail({name:'와인하우스 · 카페 통로 진열장',floor:'B1',poly,y0:y,y1:y+4.44},()=>{
    const oak={tex:'wood',color:0x875e3e},boxwood={tex:'wood',color:0xc69e71};
    const brass={tex:'metal',color:0xb89a63,gloss:.68},dark=0x2a211d;
    const light={tex:'emit',color:0xffdfaa};
    function box(u,v,a,w,t,h,mat){
      const [x,z]=p(u,v);
      K.box({x,z,y:y+a,w,d:t,h,mat,solid:false,rotY:angle});
    }
    function sign(text,u,v,h,w,t,color='#f6e5ba'){
      const [x,z]=p(u,v);
      K.sign(text,{x,z,y:y+h,w,h:t,rotY:angle,bg:null,fg:color,
        font:'Georgia,serif',bold:false,pxPerM:t>.13?215:420,offset:.004});
    }
    const coating=K.texture('ssg_wine_amber',128,128,(g,w,h)=>{
      const fade=g.createLinearGradient(0,0,0,h);
      for(const [at,color]of [[0,'#76543b'],[.13,'#f5cd84'],[.39,'#e2b978'],[.73,'#ac7a52'],[1,'#5b392a']])fade.addColorStop(at,color);
      g.fillStyle=fade;g.fillRect(0,0,w,h);
    });
    const start=.239,end=width-.423,L=end-start,mid=(start+end)/2,step=L/7;
    box(mid,.129,.023,L,.096,3.21,oak);
    box(mid,.293,.027,L,.362,.415,dark);
    box(mid,.274,.356,L,.405,.045,brass);
    box(mid,.271,2.271,L,.415,.518,dark);
    box(mid,.273,2.749,L,.421,.039,brass);
    box(mid,.292,2.841,L,.379,.322,oak);
    box(mid,.485,3.08,L,.041,.066,dark);
    box(mid,.464,2.814,L,.056,.036,light);
    const rnd=K.rand(909),all=vintage.map(()=>[]),glasses=[];
    const categories=['ROUGE','BLANC','ROSÉ','GLASSWARE','BRUT','ROUGE','BLANC'];
    for(let i=0;i<=7;i++){
      const u=start+step*i;
      box(u,.303,.029,.057,.441,3.127,dark);
      box(u,.529,.107,.018,.019,2.952,brass);
      if(i===7)break;
      const x=u+step/2;
      sign(categories[i],x,.486,2.523,step-.123,.123);
      box(x,.483,.097,step-.098,.017,.241,oak);
      box(x,.498,.268,.188,.021,.018,brass);
      const rows=i===3?3:4;
      for(let j=0;j<rows;j++){
        const dh=1.864/rows,h=.442+dh*j;
        box(x,.303,h-.047,step-.048,.361,.047,dark);
        box(x,.479,h-.037,step-.048,.019,.017,brass);
        box(x,.391,h+dh-.071,step-.061,.061,.022,light);
        const at=(s,t)=>{const [X,Z]=p(x+s,.182);return [X,y+h+t,Z];};
        const w=step/2-.029;
        K.quad(coating,[at(-w,0),at(w,0),at(w,dh-.048),at(-w,dh-.048)],[dv,0,du]);
        if(i===3){
          for(let k=0;k<5;k++){
            const [X,Z]=p(x+(k-2)*.198,.37);
            glasses.push({x:X,z:Z,y:y+h,r:1.21-.122*j,h:1.174-.097*j});
          }
          box(x,.475,h-.043,.27,.019,.039,0xefe5c9);
          continue;
        }
        if(j===0&&i%2===0){
          for(let k=0;k<3;k++){
            const a=x+(k-1)*.357;
            box(a,.321,h,.323,.234,.313,boxwood);
            box(a,.331,h+.296,.339,.243,.053,0xc4a57c);
            box(a,.449,h+.087,.167,.01,.112,0x705438);
            sign('VIN',a,.457,h+.141,.111,.068);
          }
          continue;
        }
        const type=vintage.findIndex(q=>q[0]===categories[i]);
        const slots=(i+j)%3===0?7:8;
        for(let k=0;k<slots;k++){
          if((k+i+4*j)%17===0)continue;
          const a=x+(k-(slots-1)*.5)*(step-.124)/slots;
          const [X,Z]=p(a,.339+rnd()*.026);
          all[type].push({x:X,y:y+h,z:Z,yaw:angle+(rnd()-.5)*.19,r:.947+rnd()*.14,
            h:.953+rnd()*.119,tint:.882+rnd()*.117});
        }
        for(const s of [-1,1]){
          box(x+.279*s,.496,h-.041,.183,.009,.036,0xe7d6b5);
          box(x+.302*s,.502,h-.026,.073,.004,.009,0x815736);
        }
      }
    }
    const T=K.THREE,paint=print(K);
    for(const [i,[name,g,c]]of vintage.entries()){
      const body=i===3?.054:.047,throat=i===0?.228:.201;
      vessel(K,{name:'와인하우스 · '+name,paint,instances:all[i],sides:8,
        label:{row:3,u:(18+246*(i%2))/512,v:1-(248+246*Math.floor(i/2))/512,w:.435,h:.434},
        rows:[[0,body*.891,g],[.008,body,g],[.049,body,g],[.153,body,g],[throat,body,g],
          [throat+.031,body*.763,g],[.266,.017,g],[.286,.017,g],[.291,.018,c],
          [.336,.018,c],[.337,.021,c],[.352,.021,c],[.357,.016,c]]});
    }
    const crystal=new T.MeshPhongMaterial({color:0xe4ece8,specular:0xe6dcb9,vertexColors:true,
      shininess:122,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide});
    const pale=0xfdf9eb,silver=0xcacfc5;
    vessel(K,{name:'와인하우스 · 테이스팅 잔',paint:crystal,instances:glasses,sides:12,
      rows:[[0,.044,pale],[.004,.044,pale],[.012,.007,silver],[.117,.005,silver],
        [.127,.011,pale],[.141,.038,pale],[.173,.056,pale],[.219,.051,silver],
        [.252,.044,pale],[.254,.043,pale]]});
  });
}
