// Garden shops and parking decks in the rear-frontage survey frame.
// Station increases eastward, offset towards the public terrace.
import {gardenPoint as P} from './_gardenGrade.js';
import {bayFrame,brushed,opal,blackened,contact,finishes,galleryGlazing,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const R=Math.atan2(.4448,.89563),Y=12.6;
const rect=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];

export function deckKit(K,rod){
  const frame=(s,v,h=0,angle=R)=>bayFrame(K,...P(s,v),Y+h,angle);
  const beam=(a,b,d,m)=>rod(K,a,b,d,m);
  const detail=(name,area,draw,visualOnly=false,y0=Y-.13,y1=Y+4.82,floor='4F')=>{
    K.detail({name,poly:rect(...area),floor,y0,y1,visualOnly},draw);
  };
  const person=(s,v,y,angle,shirt,outfit,sit=true)=>{
    const [x,z]=P(s,v);
    K.person(x,Y+y+.016,z,{rotY:R+angle,shirt,pants:0x3c3b33,outfit,sit});
  };
  return {K,P,R,Y,rect,frame,beam,detail,person,glass:galleryGlazing(K),...finishes(K)};
}

// Mullions, setbacks, a narrow bronze sill and a single layer of glass.
// Physical closure is independent of the distance-culling detail group.
export function gardenWindow(k,f,left,right,z,lo,hi,count,tint=blackened){
  const width=right-left,x=(left+right)/2,dx=width/count;
  f.box(x,z,lo,width,.128,.071,tint);
  f.box(x,z+.054,lo+.068,width,.063,.018,brushed);
  f.box(x,z,hi-.074,width,.132,.074,tint);
  for(let i=0;i<=count;i++)f.box(left+dx*i,z,lo+.045,.056,.136,hi-lo-.09,tint);
  for(let i=0;i<count;i++){
    const p=left+dx*(i+.5);
    f.face(k.glass,p,z+.006,lo+.073,dx-.049,hi-lo-.144);
    f.box(p,z+.019,lo+.081,dx-.053,.055,.014,brushed);
  }
  {
    const a=f.at(left,z),b=f.at(right,z),y=f.xyz(0,0,0)[1];
    k.K.phys.addWall(a.x,a.z,b.x,b.z,y+lo,y+hi,.06,'famille');
  }
}

export function downlight(f,x,z,h,d=.103){
  f.disk(x,z,h-.017,d,.02,blackened,10);
  f.disk(x,z,h-.028,d*.75,.022,opal,10);
}

// A water glass with a thick rim and a filled latte cup, seen from above.
const rim=[[.74,0],[.76,.13],[.99,.88],[1,.99],[.89,1],[.839,.72]];
export function deckCup(k,f,x,z,h,tea=false){
  f.disk(x,z,h,.086,.012,tea?0x364438:0xe5dfd2);
  vessel(k.K,f,x,z,h+.01,.055,.081,rim,tea?0x739283:0xf1e9d6,11);
  f.disk(x,z,h+.077,.045,.005,tea?0x899849:0x8f5736,10);
  f.disk(x,z,h+.082,.032,.002,tea?0x91a55b:0xe9c59c,10);
  for(const [dx,dh,a,b] of [[.044,.022,.076,.027],[.076,.027,.077,.074],[.077,.074,.043,.076]])
    k.beam(f.xyz(x+dx,z,h+dh),f.xyz(x+a,z,h+b),.009,tea?0x638475:0xf6edde);
}

export function deckPlant(k,f,x,z,h,r,mat){
  vessel(k.K,f,x,z,h,r,r*1.68,[[.67,0],[.77,.08],[.94,.78],[1,.93],[1,1],[.89,1],[.88,.89]],mat);
  f.disk(x,z,h+r*1.48,r*.9,r*.092,0x392e24,11);
  leafSpray(k.K,f,k.beam,x,z,h+1.478*r,r*3.84);
  contact(k.K,f,x,z,r*3.81,r*3.4,h+.014);
}

// Stone step caps close the two narrow gaps between the walking ramp and
// its surroundings. The central support stays solid up to the stair edge.
export function deckRail(k,a,b,level,mat,cap,truss=false){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(len<.143)return;
  const angle=k.R-Math.atan2(b[1]-a[1],b[0]-a[0]);
  const f=k.frame((a[0]+b[0])/2,(a[1]+b[1])/2,level,angle);
  k.K.phys.addWall(...P(...a),...P(...b),Y+level,Y+level+1.123,.063,'famille');
  f.box(0,0,.01,len,.14,.093,mat);
  f.box(0,0,1.035,len,.096,.069,mat);
  f.box(0,0,1.1,len,.109,.033,cap);
  const n=Math.ceil(len/1.36);
  for(let i=0;i<=n;i++){
    const x=len*(i/n-.5);
    f.box(x,0,.084,.049,.058,.955,mat);
    f.box(x,0,.06,.111,.097,.172,mat);
    if(i===n)continue;
    const t=x+len/n;
    if(truss){
      for(const side of [0,1]){
        const l=side?.946:.197,h=side?.197:.946;
        k.beam(f.xyz(x+.027,0,l),f.xyz(t-.027,0,h),.027,mat);
      }
    }else{
      f.face(k.glass,(x+t)/2,0,.119,t-x-.076,.908);
      for(const dz of [.246,.923])for(const ds of [.067,t-x-.067])f.box(x+ds,0,dz,.048,.066,.046,brushed);
    }
  }
}


// Narrow light wash for an under-shelf fixture. Paint only a contribution
// on the receiving wall so exterior light volumes stay at street strength.
export function wallWash(K){
  K.texture('famDeckWash',128,128,(g,w,h)=>{
    for(let j=0;j<h;j++){
      const t=j/h,power=(1-t)**2.48,radius=.41+.51*t;
      for(let i=0;i<w;i++){
        const a=(2*i/w-1)/radius;
        if(Math.abs(a)>1)continue;
        g.fillStyle='rgba(255,228,162,'+(power*(1-a*a)**2*.42)+')';
        g.fillRect(i,j,1,1);
      }
    }
  });
  return K.material('famDeckWashPaint',new K.THREE.MeshBasicMaterial({
    map:K.T.surface('famDeckWash').tex,opacity:.51,transparent:true,depthWrite:false,
    blending:K.THREE.AdditiveBlending,side:K.THREE.DoubleSide
  }));
}

