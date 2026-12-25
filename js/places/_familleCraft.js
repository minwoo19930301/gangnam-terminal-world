// Shopfront coordinates. Local positive Z points out of a shop, X follows
// its counter and Y is measured up from the finished floor.
export function bayFrame(K,x,z,base,rotY=0) {
  const c=Math.cos(rotY),s=Math.sin(rotY);
  const at=(u,v=0)=>({x:x+c*u+s*v,z:z-s*u+c*v,rotY});
  function xyz(u,v,h){
    const p=at(u,v);
    return [p.x,base+h,p.z];
  }
  const box=(u,v,h,w,d,t,mat,solid=false)=>K.box({...at(u,v),y:base+h,w,d,h:t,mat,solid});
  const disk=(u,v,h,r,t,mat,seg=14,solid=false)=>K.cyl({...at(u,v),y:base+h,r,h:t,mat,seg,solid});
  function face(mat,u,v,h,w,t){
    const l=u-w/2,r=u+w/2;
    K.quad(mat,[xyz(l,v,h),xyz(r,v,h),xyz(r,v,h+t),xyz(l,v,h+t)],[s,0,c]);
  }
  function sign(str,u,v,h,w,t,fg='#f9f4dd',opts={}){
    K.sign(str,{...at(u,v),y:base+h,w,h:t,bg:null,offset:.005,fg,pxPerM:148,...opts});
  }
  return {at,xyz,box,disk,face,sign};
}

export const bronze={color:0x695038,gloss:.45}, gold={color:0xbf9759,gloss:.45};
export const blackened={color:0x373932,gloss:.35},opal={tex:'emit',color:0xffe7bf};
export const walnut={tex:'wood',color:0x906943,scale:[1.9,1.9]};
export const brushed={color:0xada89c,gloss:.52};

export function finishes(K){
  let seed=919;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Four pale honed slabs with fine aggregate, resin veins and a cut joint.
  const marble=K.texture('famHonedLime',512,512,(g,w,h)=>{
    for(let i=0;i<4;i++){
      const x=(i%2)*w/2,y=(i>>1)*h/2;
      g.fillStyle=['#ede7da','#e8e1d2','#ede8de','#efe7dc'][i];g.fillRect(x,y,w/2,h/2);
      for(let k=0;k<85;k++){
        const a=x+random()*256,b=y+random()*256;
        g.beginPath();g.moveTo(a,b);
        g.bezierCurveTo(a+12,b-7,a+35,b+4,a+56,b-9);
        g.lineWidth=.3+random()*2;g.strokeStyle=k%3?'rgba(255,255,240,.16)':'rgba(110,96,65,.06)';g.stroke();
      }
    }
    for(let j=0;j<18500;j++){
      const r=random()**5;
      g.fillStyle=j%2?'rgba(76,69,53,.105)':'rgba(255,255,255,.52)';
      g.fillRect(random()*w,random()*h,1+3*r,.8+1.2*r);
    }
    for(const k of [0,256]){
      g.fillStyle='#bdb49f';g.fillRect(k,0,1,h);g.fillRect(0,k,w,1);
      g.fillStyle='#f9f4e7';g.fillRect(k+1,1,1,h);g.fillRect(1,k+1,w,1);
    }
  },[1.8,1.8]);
  const reeds=K.texture('famWalnutReeds',256,512,(g,w,h)=>{
    for(let i=0;i<w;i+=16){
      const base=115+Math.floor(random()*33);
      g.fillStyle='rgb('+base+','+(base-41)+','+(base-69)+')';g.fillRect(i,0,16,h);
      g.fillStyle='#493424';g.fillRect(i,0,2,h);g.fillStyle='#cca070';g.fillRect(i+2,0,1,h);
    }
    for(let i=0;i<1700;i++){
      g.fillStyle=i%2?'rgba(244,206,140,.14)':'rgba(62,31,18,.15)';
      g.fillRect(random()*w,random()*h,1,random()*27+4);
    }
  },[.75,1.5]);
  const limestone={tex:marble,scale:[2.25,1.5],gloss:.21};
  return {marble,limestone,reeds};
}

// Annular surface, fitted to a true opening. Smaller inner radius makes a
// recessed light reveal. No collision surfaces are created by this trim.
export function annulus(K,x,z,y,r0,r1,mat,up=true,n=44){
  const point=(r,a)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)];
  for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
    K.quad(mat,[point(r0,a),point(r1,a),point(r1,b),point(r0,b)],[0,up?1:-1,0]);
  }
}


// Raised soldier course. Each block has its own face, recessed mortar joint
// and reveal across the soffit. Work in frontage coordinates to reuse the
// same construction on the oblique coffee counter and on the straight bays.
export function brickArch(K,frame,{span,spring,crown,top,depth=.36,rim=.23,pier=.37,brick='ccHallBrick',solid=true,ashlar=false}){
  const {box,xyz}=frame;
  const r=span/2,h=crown-spring;
  const normal=(v)=>[Math.sin(frame.at(0).rotY)*v,0,Math.cos(frame.at(0).rotY)*v];
  const edge=(angle,offset,v)=>xyz((r+offset)*Math.cos(angle),v,spring+(h+offset)*Math.sin(angle));
  const colours=ashlar?[0xe6d5b6,0xe4d3b9,0xf2e3cb,0xf9ebd0,0xe2d0ad,0xe1c8a4]:[0x9a583a,0xa76142,0x904832,0xad7052,0x9e6248,0x7e4938];
  const count=Math.ceil(span*6.4);
  for(const sign of [-1,1]){
    box(sign*(r+pier*.5),0,0,pier,depth,top,brick,solid);
    box(sign*(r+pier*.5),0,0,pier+.025,depth+.047,.179,bronze);
    box(sign*(r+pier*.5),0,spring-.042,pier+.033,depth+.044,.074,0xb08969);
  }
  const splice=(a,b)=>surf=>[[a[0]/2,a[1]],[b[0]/2,b[1]],[b[0]/2,surf],[a[0]/2,surf]];
  for(let i=0;i<count;i++){
    const dt=Math.PI/count,a=i*dt,b=a+dt;
    const shade=colours[(i*13+Math.floor(i/3))%colours.length];
    for(const side of [-1,1]){
      const v=side*depth/2, block=v+side*.019;
      const p=edge(a,0,v),q=edge(b,0,v);
      const topAt=angle=>xyz(r*Math.cos(angle),v,top);
      const ua=r*Math.cos(a),ub=r*Math.cos(b);
      K.quad(brick,[p,q,topAt(b),topAt(a)],normal(side),
        splice([ua,spring+h*Math.sin(a)],[ub,spring+h*Math.sin(b)])(top));
      const gap=.025*dt;
      K.quad(shade,[edge(a+gap,0,block),edge(b-gap,0,block),edge(b-gap,rim,block),edge(a+gap,rim,block)],normal(side));
    }
    const a0=(a+b)*.5;
    const n=normal(1),nx=-Math.cos(a0)*h,nv=-Math.sin(a0)*r,len=Math.hypot(nx,nv);
    K.quad(shade,[edge(a,0,-depth/2-.019),edge(b,0,-depth/2-.019),edge(b,0,depth/2+.019),edge(a,0,depth/2+.019)],
      [n[2]*nx/len,nv/len,-n[0]*nx/len]);
  }
  box(0,0,top-.042,span+2*pier+.012,depth+.088,.098,0xc5a77c);
  box(0,0,top+.049,span+2*pier+.024,depth+.108,.039,bronze);
}

export function cafeCup(f,u,v,h,takeaway=false) {
  f.disk(u,v,h,.079,.009,0xe8dec9,12);
  f.disk(u,v,h+.008,.05,takeaway ? .116 : .066,0xfaf3eb,10);
  if(takeaway){
    f.disk(u,v,h+.046,.052,.048,0xa88254,10);
    f.disk(u,v,h+.124,.054,.015,0x47423d,10);
  }else{
    f.disk(u,v,h+.074,.043,.004,0x65331e,10);
    f.box(u+.053,v,h+.032,.035,.012,.028,0xe7e3d8);
  }
}

// Small toroidal crust. Leaving the centre open keeps the silhouette and
// shadow correct even in the front row of a low glass case.
export function bagel(K,f,u,v,h,r=.083,mat=0xc57a38){
  const theta=f.at(0).rotY;
  const point=(a,b)=>{
    const ring=r*(.64+.36*Math.cos(b))*(1+.03*Math.sin(3*a));
    return f.xyz(u+ring*Math.cos(a),v+ring*Math.sin(a),h+.031+.031*Math.sin(b));
  };
  for(let j=0;j<10;j++)for(let k=0;k<5;k++){
    const da=Math.PI/5,db=Math.PI*2/5,a=j*da,b=k*db,m=a+da/2-theta,p=b+db/2;
    K.quad(k===0?0xe6a352:mat,[point(a,b),point(a+da,b),point(a+da,b+db),point(a,b+db)],
      [Math.cos(m)*Math.cos(p),Math.sin(p),Math.sin(m)*Math.cos(p)]);
  }
}


// Keep the kit-local materials independent of which of the two buildings
// loads first. The transfer corridor can load without the Honam main hall.
const prepared=new WeakSet();
export function galleryGlazing(K) {
  if(!prepared.has(K.T)){
    prepared.add(K.T);
    K.texture('famFloorFalloff',128,128,(g,w,h)=>{
      const shade=g.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5);
      for(const [u,a] of [[0,.7],[.37,.58],[.64,.31],[.84,.1],[1,0]])
        shade.addColorStop(u,'rgba(36,26,21,'+a+')');
      g.fillStyle=shade;g.fillRect(0,0,w,h);
    });
    K.material('famFloorShade',new K.THREE.MeshBasicMaterial({
      map:K.T.surface('famFloorFalloff').tex,opacity:.61,transparent:true,depthWrite:false
    }));
    K.material('famDisplayGlass',new K.THREE.MeshLambertMaterial({
      color:0xbad6da,transparent:true,depthWrite:false,opacity:.135,side:K.THREE.DoubleSide
    }));
  }
  return 'famDisplayGlass';
}

export function contact(K,f,u,v,w,d,h=.028) {
  galleryGlazing(K);
  K.quad('famFloorShade',[f.xyz(u-w/2,v-d/2,h),f.xyz(u+w/2,v-d/2,h),
    f.xyz(u+w/2,v+d/2,h),f.xyz(u-w/2,v+d/2,h)],[0,1,0]);
}

export function leafSpray(K,f,beam,u,v,h,size=1) {
  const p=(x,z,y)=>f.xyz(u+x*size,v+z*size,h+y*size);
  for(let i=0;i<9;i++){
    const a=2.4*i,dx=Math.sin(a)*.392,dz=Math.cos(a)*.38;
    const top=.43+.46*Math.sin(i+.6)**2;
    beam(p(0,0,0),p(dx,dz,top),.012*size,0x7f623e);
    for(let k=0;k<5;k++){
      const offset=(k%2?1:-1),t=.52+k*.118,ax=dx*t,az=dz*t,ay=t*top;
      const angle=a+offset*(1.13-.15*k),vx=Math.sin(angle)*.178,vz=Math.cos(angle)*.178;
      const b=p(ax+vx,az+vz,ay+.059),a0=p(ax,az,ay);
      const sides=[p(ax+vx*.49+vz*.294,az+vz*.49-vx*.294,ay+.055),
        p(ax+vx*.55-vz*.256,az+vz*.55+vx*.256,ay+.036)];
      for(const n of [-1,1])K.quad([0x65743d,0x4a653b,0x879958,0x405732][(i+k)%4],
        [a0,sides[0],b,sides[1]],[0,n,0]);
    }
  }
}

export function planter(K,x,z,y,beam,scale=1,mat=0x9e8363) {
  const f=bayFrame(K,x,z,y);
  contact(K,f,0,0,1.16*scale,1.088*scale);
  for(const [r,h,t,m] of [[.246,0,.074,bronze],[.273,.074,.205,mat],[.295,.278,.145,mat],
     [.318,.422,.062,mat],[.295,.483,.004,0x3f3522],[.042,.486,.55,0x786143]]){
    f.disk(0,0,h*scale,r*scale,t*scale,m,14);
  }
  leafSpray(K,f,beam,0,0,.96*scale,scale);
}

// Inner and outer faces of an upholstered armchair wrap a swept rail over
// four tapered feet. The seating axis matches the visitor's actual yaw.
export function cafeSetting(K,{x,z,y,rot=0,cushion=0x704838,occupant,stain=walnut,turn=1,round=true}){
  const f=bayFrame(K,x,z,y,rot);
  contact(K,f,0,0,2.56,1.52);
  f.disk(0,0,0,.241,.035,blackened);
  f.disk(0,0,.035,.055,.675,bronze,10);
  if(round)f.disk(0,0,.71,.475,.058,stain,22);
  else f.box(0,0,.71,1.02,.705,.058,stain);
  cafeCup(f,.214,-.078,.769);
  if(occupant)cafeCup(f,-.19,.048,.769,true);
  for(const side of [-1,1]){
    const p=f.at(.815*side);
    const chair=bayFrame(K,p.x,p.z,y,rot-side*Math.PI/2);
    contact(K,chair,0,0,.837,.788);
    for(const dx of [-1,1])for(const dz of [-1,1])
      chair.box(.164*dx,.164*dz,0,.043,.044,.454,stain);
    chair.disk(0,0,.43,.263,.051,stain,12);
    chair.disk(0,0,.475,.253,.05,cushion,12);
    for(let i=-3;i<3;i++){
      const point=(j,h,r)=>chair.xyz(r*Math.sin(j*.4),-r*Math.cos(j*.4),h-.017*Math.abs(j));
      const a=rot-side*Math.PI/2-(i+.5)*.4;
      for(const [dir,r,m] of [[1,.216,cushion],[-1,.252,stain]])
        K.quad(m,[point(i,.505,r),point(i+1,.505,r),point(i+1,.882,r),point(i,.882,r)],
          [dir*Math.sin(a),0,dir*Math.cos(a)]);
      K.quad(stain,[point(i,.882,.216),point(i,.882,.252),point(i+1,.882,.252),point(i+1,.882,.216)],[0,1,0]);
    }
    if(occupant&&side===turn)
      K.person(p.x,y+.029,p.z,{sit:true,rotY:rot-side*Math.PI/2,shirt:occupant});
  }
}

