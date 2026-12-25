// Ground-level trees in the kit are rooted at the terrain. These small plants
// are instead built from actual pot or bed heights in the two sunken courts.
const tau=Math.PI*2;
const leafColor=[0x364e36,0x4e6939,0x749150,0x95ab64,0x536e42,0x8b9859,0x5a7d4a];
export function planting(K,seed){
  const rnd=K.rand(seed),pick=a=>a[Math.floor(rnd()*a.length)];
  const norm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];};
  function rod(a,b,r0,r1,color,seg=5){
    const [x,y,z]=a,[u,v,w]=b;
    const d=norm(u-x,v-y,w-z);
    const n=Math.abs(d[1])<.883?norm(-d[2],0,d[0]):norm(0,-d[2],d[1]);
    const m=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]];
    const pt=(p,r,q)=>p.map((v,i)=>v+r*q[i]);
    const axis=i=>n.map((v,j)=>v*Math.cos(i*tau/seg)+m[j]*Math.sin(i*tau/seg));
    let c=axis(0);
    for(let i=0;i<seg;i++){
      const e=axis(i+1);
      K.quad(color,[pt(a,r0,c),pt(a,r0,e),pt(b,r1,e),pt(b,r1,c)],axis(i+.5));
      c=e;
    }
  }
  // A narrow lanceolate leaf is widest before its mid-point. Tilt the blade
  // to the sun and bend it down at the tip. It remains visible from below.
  function leaf(p,theta,length,rise,width,color,tip=.025){
    const co=Math.cos(theta),si=Math.sin(theta),[x,y,z]=p;
    const at=(a,h,w)=>[x+co*length*a-si*width*w,y+h,z+si*length*a+co*width*w];
    const outer=at(.388,rise*.49+tip,1),end=at(1,rise,0),inner=at(.494,rise*.462+tip*.32,-.916);
    const normal=norm(-co*rise-.13*si,length,-si*rise+.13*co);
    const points=[p,outer,end,inner];
    K.quad(color,points,normal);
    K.quad(color,points,normal.map(c=>-c));
  }
  function grass(x,y,z,r,n=13){
    const start=rnd()*tau;
    for(let j=0;j<n;j++){
      const a=start+j*2.417,len=r*(.43+rnd()*.68),rise=r*(.354+rnd()*1.013);
      const p=[x+Math.sin(a)*r*.188,y,z+Math.cos(a)*r*.201];
      leaf(p,a,len,rise,r*(.051+rnd()*.073),pick(leafColor),r*.256);
    }
  }
  function crown(x,y,z,r,palette=leafColor,count=51){
    const middle=palette[Math.min(1,palette.length-1)];
    K.dome({x,y:y-.04,z,rx:r*.81,ry:r*.428,rz:r*.677,hemi:false,mat:middle,rings:4,seg:9});
    for(let j=0;j<count;j++){
      const a=2.397*j,rho=Math.sqrt(rnd()),e=(rnd()-.5)*.896*Math.sqrt(1-rho*rho);
      const p=[x+Math.cos(a)*r*.708*rho,y+e*r,z+Math.sin(a)*r*.662*rho];
      leaf(p,a+.788*rnd()-.399,(.221+rnd()*.289)*r,(rnd()-.27)*r*.29,r*(.054+rnd()*.08),pick(palette),r*.079);
    }
  }
  function maple(x,y,z,height=3.47){
    const g=height/3.47,root=[x,y,z],fork=[x-.17*g,y+.938*g,z+.08*g],crotch=[x+.017*g,y+1.489*g,z-.052*g];
    rod(root,fork,.116*g,.077*g,0x5c5043,7);
    rod(fork,crotch,.08*g,.053*g,0x6a5848,7);
    for(let i=0;i<7;i++){
      const a=2.39*i+.32,bend=i<2?fork:crotch;
      const reach=g*(1.15-.115*i),rise=g*(2.086+i*.159);
      const out=[x+Math.cos(a)*reach,y+rise,z+Math.sin(a)*reach];
      const elbow=[out[0]*.612+bend[0]*.388,out[1]-.647*g,out[2]*.629+bend[2]*.371];
      rod(bend,elbow,.047*g,.037*g,0x6b5c50);
      rod(elbow,out,.038*g,.022*g,0x685649);
      for(let j=0;j<3;j++){
        const t=a+j*2.093,r=g*(.31+.162*rnd());
        const p=[out[0]+Math.cos(t)*r,out[1]+(.136+rnd()*.178)*g,out[2]+Math.sin(t)*r];
        rod(out,p,.015*g,.007*g,0x645846,4);
        crown(...p,g*(.481+rnd()*.302),i<3?leafColor.slice(0,5):leafColor.slice(2),48);
      }
    }
    for(let i=0;i<6;i++){
      const a=i*1.047;
      rod([x,y+.294*g,z],[x+Math.cos(a)*.259*g,y-.035,z+Math.sin(a)*.257*g],.05*g,.071*g,0x5e5145,5);
    }
  }
  function bamboo(x,y,z,h){
    const r=.024+rnd()*.016,stem=pick([0x5b6d40,0x757f43,0x4a5f39,0x5c6837]);
    const dx=(rnd()-.5)*.654,dz=(rnd()-.5)*.646;
    const at=t=>[x+dx*t,y+t*h,z+dz*t];
    rod(at(0),at(1),r,r*.583,stem,6);
    for(let t=.25/h;t<1;t+=.435/h){
      const collar=r*(1.22-t*.423);
      rod(at(t),at(t+.017/h),collar,collar*.963,0x909555,5);
    }
    const offset=rnd()*tau;
    for(let i=0;i<8;i++){
      const t=.372+i*.081,a=i*2.421+offset,len=(1-t)*.873+.218+rnd()*.394,p=at(t);
      const tip=[p[0]+Math.cos(a)*len,p[1]+.307,p[2]+Math.sin(a)*len];
      rod(p,tip,r*.324,r*.113,stem,3);
      if(i>=3)for(const side of [-1,1]){
        const next=a+side*.732,reach=.209+rnd()*.236;
        const out=[tip[0]+Math.cos(next)*reach,tip[1]+.126,tip[2]+Math.sin(next)*reach];
        rod(tip,out,r*.106,r*.039,stem,3);
        for(let j=0;j<5;j++){
          const seed=tip.map((v,k)=>v+(out[k]-v)*(.267+.18*j));
          leaf(seed,next+(j-2)*.434,.208+rnd()*.188,-.174+rnd()*.189,.038+rnd()*.022,pick(leafColor),.045);
        }
      }
      for(let j=0;j<8;j++){
        const x=tip.map((u,k)=>p[k]+(u-p[k])*(.194+j*.114));
        const angle=a+(j%2?1:-1)*(.29+rnd()*.896);
        leaf(x,angle,.187+rnd()*.206,(rnd()-.66)*.329,.029+rnd()*.029,pick(leafColor),.048);
      }
    }
  }
  return {grass,bamboo,maple,rod,crown,rnd};
}
