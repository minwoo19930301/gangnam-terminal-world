// Chairs, banquettes and dining service are sized in metres *after* the
// historic podium fit. A cafe on a narrow plan must not scale the width of
// its guests, plates or chairs. All variants share the same batches.
const KICK={tex:'metal',color:0x6c5942};
const PIPE=0xc6a07c;
const VELVET=0xa27053;
const shades=[0x9a654b,0xb77f5c,0xa8765f,0x8e6555,0xac8464,0x8c5040];
const empty=['top','bottom','n','s','e','w'];
const lighting=new WeakSet();

// The kit's alpha-tested cutout material is right for leaves but produces
// hard discs under furniture. Blend the two soft light fields without
// writing depth, using two tiny maps shared across all occupied floors.
function shadeMaterials(K){
  if(lighting.has(K))return;
  const T=K.THREE;
  for(const [name,color,edge]of [
    ['jwSeatAO',0x27170b,(u,v)=>.54*Math.max(0,1-u*u-v*v)**2],
    ['jwPanelWarm',0xffb662,(u,v)=>.43*Math.max(0,1-u*u)**2*Math.exp(-4.1*(v-.912)**2)*Math.min(1,(1-v)*14)]
  ]){
    const w=64,bytes=new Uint8Array(w*w*4);
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){
      const n=(j*w+i)*4;
      bytes[n]=bytes[n+1]=bytes[n+2]=255;
      bytes[n+3]=Math.round(255*edge(i/(w-1)*2-1,j/(w-1)*2-1));
    }
    const map=new T.DataTexture(bytes,w,w,T.RGBAFormat);
    map.minFilter=map.magFilter=T.LinearFilter;
    map.needsUpdate=true;
    K.material(name,new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false}));
  }
  lighting.add(K);
}

function chairFrame(K,P,x,z,r,y){
  const c=Math.cos(r),s=Math.sin(r);
  const at=(a,d)=>[x+a*c+d*s,z-a*s+d*c];
  const [X,Z]=P(x,z);
  const point=(u,v,h)=>{
    const [a,b]=P(...at(u,v));return [a,y+h,b];
  };
  const wall=(m,a,b,c,d,n)=>{
    const [nx,nz]=P(...at(n[0],n[1])),h=n[2]||0,len=Math.hypot(nx-X,nz-Z,h)||1;
    K.quad(m,[a,b,c,d],[(nx-X)/len,h/len,(nz-Z)/len]);
  };
  return {at,point,wall};
}

export function diningFurniture(K,A){
  const {P,y,R,B,CY,ROD,MAN,PLACESETTING,ROUND}=A;
  const box=(u,v,h,w,d,t,mat,r=0,solid=false)=>B({u,v,y:y+h,w,d,h:t,mat,r,solid});
  const dot=(x,z,h,r,t,c,seg=8)=>CY(x,z,y+h,r,t,c,{solid:false,seg});
  // Precise contact shadow on the floor under each seat. The quad does
  // not affect physics, and opacity falls away before its square boundary.
  shadeMaterials(K);
  function shade(x,z,a,b,angle=0,raise=.031){
    const c=Math.cos(angle),s=Math.sin(angle);
    const pts=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>{
      const p=P(x+u*c+v*s,z-u*s+v*c);
      return [p[0],y+raise,p[1]];
    });
    K.quad('jwSeatAO',pts,[0,1,0]);
  }

  function barrel(x,z,r,mat=VELVET,options={}){
    const {at,point,wall}=chairFrame(K,P,x,z,r,y);
    const {size=1,leg=0x382921,back=.906,solid=true}=options;
    const a=.315*size,d=.271*size,segments=12;
    shade(x,z,.503*size,.471*size,r);
    dot(x,z,.357,.285*size,.093,mat,14);
    dot(x,z,.442,.273*size,.019,0xc09470,14);
    dot(x,z,.327,.251*size,.036,leg,12);
    // Vary heights continuously from the low armrest up to the back,
    // returning a thin welt over the rolled top edge.
    const pointAt=(i)=>{
      const t=-.30+i*(Math.PI+.6)/segments;
      const u=Math.cos(t),v=-Math.sin(t),height=.675+(back-.675)*Math.max(0,-v);
      const p=(width,depth,h,tilt=0)=>point(u*width,v*depth-tilt,h);
      return {
        shell:p(a*.96,d*.965,.363),crown:p(a,d,height-.015,.03),
        turn:p(a-.016,d-.008,height+.003,.03),seam:p(a-.046,d-.041,height-.004,.03),
        rim:p(a-.065,d-.063,height-.028,.029),inside:p(a-.077,d-.072,.452),u,v
      };
    };
    let prev=pointAt(0);
    for(let i=1;i<=segments;i++){
      const q=pointAt(i),a=(q.u+prev.u)*.5,d=(q.v+prev.v)*.5;
      wall(mat,prev.shell,q.shell,q.crown,prev.crown,[a,d,-.084]);
      wall(PIPE,prev.crown,q.crown,q.turn,prev.turn,[a,d,.99]);
      wall(mat,prev.turn,q.turn,q.seam,prev.seam,[0,0,1]);
      wall(mat,prev.seam,q.seam,q.rim,prev.rim,[-a,-d,.67]);
      wall(mat,prev.rim,q.rim,q.inside,prev.inside,[-a,-d,.13]);
      if(i===1||i===segments){
        const p=i===1?prev:q;
        wall(mat,p.shell,p.crown,p.seam,p.inside,[0,1,0]);
      }
      prev=q;
    }
    for(const i of [-1,1])for(const j of [-1,1]){
      const [a,b]=at(i*.221*size,j*.197*size),[u,v]=at(i*.166*size,j*.159*size);
      ROD([a,y+.061,b],[u,y+.369,v],.022,leg,5);
      dot(a,b,.026,.022,.052,KICK,5);
    }
    if(solid)B({u:x,v:z,y:y+.16,w:.49*size,d:.48*size,h:.53,r,mat:0,solid:true,skip:empty});
  }
  function visitor(x,z,r,style,h,shirt){
    MAN(x,z,y+.018,{sit:true,outfit:style,rotY:R+r,h,shirt,pants:0x352e2b});
  }

  function place(x,z,dir,r=.839){
    const a=Math.sin(dir),b=Math.cos(dir);
    PLACESETTING(x,z,y+.748,a,b);
    return [x+a*r,z+b*r,dir+Math.PI];
  }
  function rose(x,z){
    dot(x,z,.754,.057,.127,0x593131);
    dot(x,z,.856,.059,.036,KICK);
    for(let i=0;i<5;i++){
      const a=i*2.399,b=.037*(i%3);
      const [px,pz]=P(x+b*Math.cos(a),z+b*Math.sin(a));
      K.dome({x:px,z:pz,y:y+.921+(i%2)*.035,rx:.047,ry:.039,rz:.046,seg:6,rings:3,hemi:false,
        mat:i%3===0?0x734448:i%2?0x9e3538:0x5f7040});
    }
  }
  // The cover is offset from the visitor's chest by their actual reach.
  function round(x,z,i,options={}){
    const {two=false,spin=0,guest=[],color=shades[i%shades.length],top='jwDarkMarble'}=options;
    const radius=two?.452:.532;
    ROUND(x,z,y+.016,radius,.732,top);
    shade(x,z,.79,.76,spin);
    dot(x,z,.674,radius+.003,.018,KICK,16);
    const dirs=two?[spin,spin+Math.PI]:[spin,spin+.5*Math.PI,spin+Math.PI,spin+1.5*Math.PI];
    for(const [j,a]of dirs.entries()){
      const [u,v,r]=place(x,z,a,two?.761:.873);
      const angle=r+Math.sin(19*i+j*7)*.052;
      barrel(u,v,angle,color,{size:two?.963:1});
      const who=guest[j];
      if(who)visitor(u,v,angle+(j%2?.07:-.032),...who);
    }
    if(i%2===0)rose(x,z);
    else{
      box(x,z,.754,.118,.039,.152,0x6c4c35,.22);
      box(x,z+.015,.775,.087,.038,.107,0xe5d8c2,.22);
      for(const side of [-1,1])dot(x+.121*side,z,.756,.022,.072,side===1?0x40392e:0xe8e2d7);
    }
  }
  function sofa(x,z,r,width,color=0xb49574){
    const {at}=chairFrame(K,P,x,z,r,y);
    const B=(dx,dz,h,w,d,t,mat,solid=false,turn=0)=>{
      const [a,b]=at(dx,dz);
      box(a,b,h,w,d,t,mat,r+turn,solid);
    };
    const count=Math.max(1,Math.round(width/.906)),span=(width-.04)/count;
    B(0,-.079,.031,width-.082,.561,.308,0x493328,true);
    B(0,-.074,.29,width-.044,.581,.051,KICK);
    B(0,-.324,.135,width,.125,.94,0x724933);
    for(let i=0;i<count;i++){
      const offset=(i-(count-1)/2)*span;
      B(offset,.018,.344,span-.009,.571,.113,color);
      B(offset,-.22,.466,span-.013,.149,.504,color);
      B(offset,-.25,.966,span-.008,.18,.068,color);
      B(offset,.302,.434,span-.008,.012,.017,PIPE);
      B(offset,-.143,.931,span-.018,.013,.012,PIPE);
    }
    for(const side of [-1,1])B((width-.065)*.5*side,-.016,.348,.103,.506,.375,color);
  }
  function rectTable(x,z,r,w=1.056,d=.792,pale=false){
    const {at}=chairFrame(K,P,x,z,r,y);
    shade(x,z,w*.811,d*.903,r);
    box(x,z,.696,w,d,.055,pale?0xdbceba:'jwDarkMarble',r);
    box(x,z,.679,w-.011,d-.011,.022,KICK,r);
    for(const i of [-1,1])for(const j of [-1,1]){
      const [u,v]=at(i*(w*.5-.091),j*(d*.5-.09));
      box(u,v,.023,.041,.041,.668,0x322821,r);
      box(u,v,.028,.042,.042,.106,KICK,r);
    }
    B({u:x,v:z,y:y+.037,w:w-.052,d:d-.07,h:.673,r,mat:0,solid:true,skip:empty});
    for(const dir of [r,r+Math.PI])place(x,z,dir);
    const [a,b]=at(.286,0);
    rose(a,b);
  }
  function service(x,z,r){
    const {at}=chairFrame(K,P,x,z,r,y);
    shade(x,z,.602,.396,r);
    box(x,z,.068,.953,.518,.769,'jwWalnut',r,true);
    box(x,z,.832,1.001,.563,.056,'jwDarkMarble',r);
    for(const i of [-1,1]){
      const [a,b]=at(i*.252,.261);
      box(a,b,.511,.417,.019,.247,0x7b5843,r);
      box(a,b,.628,.172,.042,.023,KICK,r);
      for(let j=-1;j<=1;j++){
        const [c,d]=at(i*.302,j*.113);
        dot(c,d,.902,.042,.116,0xfee9ce);
      }
    }
  }
  return {barrel,sofa,round,rectTable,shade,service,rose,visitor};
}
