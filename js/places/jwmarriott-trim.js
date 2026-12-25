// A small local-coordinate drawing set for the hotel. The shell can be fitted
// independently. Use with the identity frame for finishes of a known size.
const smooth=v=>Math.sign(v)*Math.abs(v)**.51;

export function finish(K,A){
  const {P,y,R,B,CY,ROD,MAN,SG}=A;
  const solidBox=(x,z,b,w,d,h,color,r=0)=>B({u:x,v:z,y:y+b,w,d,h,mat:color,r,solid:true});
  const box=(x,z,b,w,d,h,color,r=0)=>B({u:x,v:z,y:y+b,w,d,h,mat:color,r,solid:false});
  const round=(x,z,b,r,h,color,n=12,solid=false)=>CY(x,z,y+b,r,h,color,{seg:n,solid});
  const rod=(a,b,t,c,n=6)=>ROD([a[0],a[1]+y,a[2]],[b[0],b[1]+y,b[2]],t,c,n);
  const place=(x,z,r=0)=>{
    const c=Math.cos(r),s=Math.sin(r);
    return (u,v)=>[x+u*c+v*s,z-u*s+v*c];
  };
  const vertex=(x,h,z)=>{const [a,b]=P(x,z);return [a,y+h,b];};
  function patch(mat,points,nx,ny,nz,uv){
    const [a,b]=P(0,0),[c,d]=P(nx,nz),len=Math.hypot(nx,ny,nz)||1;
    K.quad(mat,points,[(c-a)/len,ny/len,(d-b)/len],uv);
  }
  // A finite sequence of rolled or fluted cross sections. Widths/depths
  // are full diameters. The cap shares the final profile edge with the lip.
  function profile(x,z,b,rows,mat,opts={}){
    const {r=0,n=12,rounded=true,cap=true}=opts;
    const at=place(x,z,r);
    let prev;
    for(const [h,w,d,dx=0,dz=0,colour=mat] of rows){
      const ring=[];
      for(let k=0;k<n;k++){
        const t=k*Math.PI*2/n,u=Math.cos(t),v=Math.sin(t);
        const [a,q]=at(dx+(rounded?smooth(u):u)*w*.5,dz+(rounded?smooth(v):v)*d*.5);
        ring.push([a,q,vertex(a,b+h,q)]);
      }
      if(prev){
        for(let k=0;k<n;k++){
          const j=(k+1)%n;
          const [x1,z1,p]=prev[k],[x2,z2,q]=prev[j],[x3,z3,e]=ring[k];
          const ux=x2-x1,uz=z2-z1,vy=e[1]-p[1];
          patch(colour,[p,q,ring[j][2],e],uz*vy,ux*(z3-z1)-uz*(x3-x1),-ux*vy);
        }
      }
      prev=ring;
    }
    if(cap){
      const row=rows[rows.length-1];
      K.hpoly(row[5]??mat,prev.map(([, ,p])=>[p[0],p[2]]),y+b+row[0]);
    }
  }
  function person(x,z,r,shirt,outfit='suit',h=1.723,options={}){
    MAN(x,z,y+.018,{rotY:R+r,shirt,pants:0x343031,outfit,h,...options});
  }
  function sign(text,x,z,h,w,d,f,bg='#3c322c',fg='#e7decf',extra={}){
    SG(text,{u:x,v:z,y:y+h,w,h:d,f,bg,fg,pxPerM:285,bold:false,...extra});
  }
  return {box,solidBox,round,rod,place,vertex,patch,profile,person,sign};
}
