// Shared drawing helpers and the registers every helper module of 잠원한강공원 writes to
// (paths, lawn cutouts, reserved footprints, lamp runs). One object J is passed round.
import { drawFurniture } from '../../assets/models/riverside-furniture/draw.js';
import { relief } from '../banpo_relief.js';

export function tools(K){
  const C={steel:0x71828a,dark:0x293f43,white:0xf1eee3,red:0xa96054,green:0x507c6a,yellow:0xf1cb43,
    granite:0xb9b6ac,timber:0x8a6a4a,post:0x4b5a57,court:0x2f6f8f};
  const tau=Math.PI*2;
  // Shared see-through meshes (fences, nets): drawn here once so every helper can use them.
  K.texture('jamwon_chainlink',64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#c9d0cc';g.lineWidth=2.2;for(let i=-64;i<=128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.stroke();g.beginPath();g.moveTo(i+64,0);g.lineTo(i,64);g.stroke();}},[1,1],{transparent:true,doubleSide:true});
  const area=id=>K.osm.areas.find(a=>a.id===id),road=id=>K.osm.roads.filter(r=>r.id===id);
  const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  const box=(x,y,z,w,h,d,mat,solid=false,rotY=0)=>K.box({x,y,z,w,h,d,mat,solid,rotY});
  const sign=(t,x,y,z,w=4,h=.65,rotY=0,bg='#214a45',fg='#ffffff')=>K.sign(t,{x,y,z,w,h,rotY,bg,fg,twoSided:true});
  const slab=(p,y=0,mat='sidewalk',holes)=>K.slab(p,y,{mat,holes,thick:.16,ceil:false});
  const zone=(name,p,y=0,floor='1F',sub='',height=4)=>K.zone({name,poly:p,y0:y-.15,y1:y+height,floor,sub,priority:4});
  const spawn=(name,x,y,z,yawDeg=0)=>K.spawn({name,x,y,z,yaw:yawDeg*Math.PI/180});
  // Local frame: u runs along the heading a (rotY convention), v to its right-hand side.
  const frame=(x,z,a=0)=>{const c=Math.cos(a),s=Math.sin(a);return(u,v)=>[x+u*c+v*s,z-u*s+v*c];};
  const dist=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  function band(a,b,w,off=0){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,P=(p,k)=>[p[0]+nx*(off+k*w/2),p[1]+nz*(off+k*w/2)];return[P(a,-1),P(a,1),P(b,1),P(b,-1)];}
  function strip(a,b,w,y,mat,yb=y){if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)K.ramp(...a.slice(0,2),...b.slice(0,2),{w,ya:y,yb,mat,rails:false});}
  // Two straight path pieces leave a lawn notch on the outside of a bend: pave that triangle.
  function elbow(a,v,c,w,y,mat){const n=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/L*w/2,(q[0]-p[0])/L*w/2];},m=n(a,v),k=n(v,c),x=m[0]*k[1]-m[1]*k[0],s=x>0?-1:1;
    if(Math.abs(x)>1e-4)K.hpoly(mat,[[v[0],v[1]],[v[0]+s*m[0],v[1]+s*m[1]],[v[0]+s*k[0],v[1]+s*k[1]]],y);}
  function paint(a,b,w=.1,y=.085,mat=0xf2eee0){if(len(a,b)>.01)K.hpoly(mat,band(a,b,w),y);}
  // Painted circle arc (a0..a1 radians, measured from +x toward +z) as short straight pieces.
  function arc(cx,cz,r,a0,a1,w,y,mat=0xf2eee0,n){n=n||Math.max(6,Math.ceil(Math.abs(a1-a0)*r/.45));
    for(let i=0;i<n;i++){const t=a0+(a1-a0)*i/n,u=a0+(a1-a0)*(i+1)/n,ro=r+w/2,ri=r-w/2;
      K.hpoly(mat,[[cx+Math.cos(t)*ri,cz+Math.sin(t)*ri],[cx+Math.cos(t)*ro,cz+Math.sin(t)*ro],[cx+Math.cos(u)*ro,cz+Math.sin(u)*ro],[cx+Math.cos(u)*ri,cz+Math.sin(u)*ri]],y);}}
  const disc=(cx,cz,r,n=16,sx=1)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i*tau/n)*r*sx,cz+Math.sin(i*tau/n)*r]);
  function beam(a,b,r=.065,mat=C.steel){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1;let nx=-dz,nz=dx,nl=Math.hypot(nx,nz);if(nl<.001){nx=1;nz=0;nl=1;}nx=nx/nl*r;nz=nz/nl*r;const v=[-dy*nz/L,(dx*nz-dz*nx)/L,dy*nx/L],p=(q,s,t)=>[q[0]+s*nx+t*v[0],q[1]+t*v[1],q[2]+s*nz+t*v[2]];for(const s of[-1,1]){K.quad(mat,[p(a,s,-1),p(b,s,-1),p(b,s,1),p(a,s,1)],[s*nx,0,s*nz]);K.quad(mat,[p(a,-1,s),p(a,1,s),p(b,1,s),p(b,-1,s)],v.map(n=>n*s));}}
  // Round tapered rod between two 3D points (trunks, poles, pipes).
  function rod(a,b,r0,r1=r0,mat=C.steel,seg=6){
    const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1;d[0]/=L;d[1]/=L;d[2]/=L;
    let n=Math.abs(d[1])<.9?[-d[2],0,d[0]]:[1,0,0];const nl=Math.hypot(...n);n=n.map(v=>v/nl);
    const m=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]];
    const ax=i=>{const t=i*tau/seg;return n.map((v,j)=>v*Math.cos(t)+m[j]*Math.sin(t));};
    let c=ax(0);for(let i=0;i<seg;i++){const e=ax(i+1),mid=ax(i+.5);
      K.quad(mat,[a.map((v,j)=>v+c[j]*r0),a.map((v,j)=>v+e[j]*r0),b.map((v,j)=>v+e[j]*r1),b.map((v,j)=>v+c[j]*r1)],mid);c=e;}
  }
  function rail(a,b,y=0,truss=false){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/2.4);K.wall(...a,...b,y,y+1.15,{thick:.06,mat:C.steel,openings:[{at:L/2,w:L,y0:y+.12,y1:y+1.04}]});for(let i=0;i<=n;i++){const p=mix(a,b,i/n);box(p[0],y,p[1],.07,1.2,.07,C.steel);}beam([a[0],y+.5,a[1]],[b[0],y+.5,b[1]],.025);if(truss)for(let i=0;i<n;i++){const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n);beam([p[0],y+.17,p[1]],[q[0],y+1.02,q[1]],.03);beam([p[0],y+1.02,p[1]],[q[0],y+.17,q[1]],.03);}}
  // Riverside guard: dark steel posts, top bar and two rails, with a thin collision wall.
  function guard(a,b,y=0,col=0x2c3b3a){const L=len(a,b);if(L<.05)return;const n=Math.max(1,Math.round(L/2));
    K.phys.addWall(a[0],a[1],b[0],b[1],y,y+1.2,.05,'jamwon_hangang');
    for(let i=0;i<=n;i++){const p=mix(a,b,i/n);box(p[0],y,p[1],.06,1.16,.06,col);}
    beam([a[0],y+1.16,a[1]],[b[0],y+1.16,b[1]],.035,col);for(const h of[.22,.66])beam([a[0],y+h,a[1]],[b[0],y+h,b[1]],.02,col);}
  function bench(x,z,a=0,y=0){drawFurniture(K,'bench',x,y,z,a);}
  // Night: a drawn lamp head lights nothing until it is registered (K.streetLight). The light table is made once after the build,
  // so a lamp inside a lazy K.detail passes light 0 and is registered at build time beside its detail instead.
  const posts=[],lit=[];
  function lamp(x,z,banner=false,y=0,light=.45,h=4.8){const t=y+h-4.8;
    K.cyl({x,y,z,r:.11,h:.5,mat:0x303c3b,seg:8});K.cyl({x,y:y+.5,z,r:.065,h:h-.5,mat:C.dark,seg:6});
    // Short arm, shallow shade and lens: the plain slab head of the old posts read as a table top.
    box(x+.32,t+4.72,z,.75,.05,.07,C.dark);box(x+.55,t+4.66,z,.62,.1,.3,0xd9dbd2);box(x+.55,t+4.63,z,.5,.03,.22,'emit');
    if(light){K.streetLight?.(x+.55,t+4.62,z,light);posts.push([x,z]);}
    if(banner){box(x-.02,y+2.6,z+.42,.03,.03,.8,C.dark);box(x-.02,y+4.05,z+.42,.03,.03,.8,C.dark);sign(['잠원','한강공원'],x-.02,y+2.68,z+.45,.72,1.34,Math.PI/2,'#2d5f8a','#f6eecb');}}
  function chair(x,y,z,a=0,col=C.yellow){const P=frame(x,z,a);box(x,y+.43,z,.46,.07,.46,col,false,a);const q=P(0,.22);box(q[0],y+.5,q[1],.46,.42,.05,col,false,a);for(const u of[-.18,.18])for(const v of[-.18,.18]){const p=P(u,v);box(p[0],y,p[1],.035,.43,.035,col);}}
  function table(x,y,z){box(x,y+.71,z,1.1,.07,.8,'wood',true);for(const dx of[-.43,.43])for(const dz of[-.28,.28])box(x+dx,y,z+dz,.045,.71,.045,C.dark);}
  function cone(x,z,y=0){box(x,y,z,.42,.06,.42,0x373c3d);box(x,y+.06,z,.24,.51,.24,0xed6e36);box(x,y+.34,z,.25,.12,.25,C.white);}
  function bicycle(x,z,a=0,y=0,col=0x478b77){const P=frame(x,z,a),p=(u,v,h)=>{const q=P(u,v);return[q[0],y+h,q[1]];};for(const u of[-.57,.57])for(let j=0;j<12;j++){const t=j*Math.PI/6,t2=(j+1)*Math.PI/6;beam(p(u+.31*Math.cos(t),0,.35+.31*Math.sin(t)),p(u+.31*Math.cos(t2),0,.35+.31*Math.sin(t2)),.027,0x30383a);if(j%3===0)beam(p(u,0,.35),p(u+.31*Math.cos(t),0,.35+.31*Math.sin(t)),.008,C.steel);}for(const[a1,b1]of[[[-.57,.35],[-.18,.84]],[[-.18,.84],[.1,.35]],[[.1,.35],[-.57,.35]],[[.1,.35],[.45,.85]],[[.45,.85],[-.18,.84]],[[.45,.85],[.57,.35]]])beam(p(a1[0],0,a1[1]),p(b1[0],0,b1[1]),.025,col);beam(p(.45,0,.85),p(.45,0,1.07),.025,C.steel);beam(p(.45,-.25,1.07),p(.45,.25,1.07),.025,C.dark);const q=P(-.18,0);box(q[0],y+.85,q[1],.28,.065,.16,C.dark,false,a);}
  // Litter and recycling pair as stood along the Han river parks (green general, blue recycling).
  function bins(x,z,a=0,y=0){const P=frame(x,z,a);for(const[u,col,t]of[[-.36,0x4d7a5d,'일반'],[.36,0x3f6f96,'재활용']]){const p=P(u,0);box(p[0],y,p[1],.58,.92,.5,col,true,a);box(p[0],y+.92,p[1],.62,.06,.54,0x2e3836,false,a);const q=P(u,.26);K.sign(t,{x:q[0],y:y+.52,z:q[1],w:.44,h:.18,rotY:a,bg:'#eef0e6',fg:'#2b3a35'});}}
  // U-shaped steel bicycle stands.
  function bikeStands(x,z,a,n,y=0,gap=.8){const P=frame(x,z,a);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*gap;for(const v of[-.4,.4]){const p=P(u,v);rod([p[0],y,p[1]],[p[0],y+.78,p[1]],.022,.022,0xb9c0bd,5);}const p=P(u,-.4),q=P(u,.4);rod([p[0],y+.78,p[1]],[q[0],y+.78,q[1]],.022,.022,0xb9c0bd,5);}}
  // Convex subtraction handles approach cutouts which straddle park boundaries.
  const cutouts=[];
  function subtract(poly,h){let rem=poly,out=[];const ar=h.reduce((s,p,i)=>{const q=h[(i+1)%h.length];return s+p[0]*q[1]-q[0]*p[1];},0),sg=ar>=0?1:-1;function clip(p,a,b,side){const d=q=>sg*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]));let r=[];for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],du=d(u),dv=d(v),iu=du*side>=-1e-7,iv=dv*side>=-1e-7;if(iu)r.push(u);if(iu!==iv)r.push(mix(u,v,du/(du-dv)));}return r;}for(let i=0;i<h.length&&rem.length>2;i++){const a=h[i],b=h[(i+1)%h.length],p=clip(rem,a,b,-1);if(p.length>2)out.push(p);rem=clip(rem,a,b,1);}return out;}
  function ground(poly,y,mat){let ps=[poly];for(const h of cutouts)ps=ps.flatMap(p=>subtract(p,h));for(const p of ps)K.hpoly(mat,p,y);}
  const park=area(981963451).poly,paths=[],reserved=[];
  // The lawn is the same grass as the Banpo park next door (hangang.js) and the city verges, so no straight colour seam shows on the shared boundary.
  const LAWN={tex:'grass',color:0xb4c59b};
  // Clearance test used by every scatter: inside the park, off paths, facilities and cut ground.
  const clear=(x,z,pad=1.2)=>K.pointInPoly(x,z,park)&&!paths.some(([a,b,w])=>dist(x,z,a,b)<w/2+pad)&&!cutouts.some(p=>K.pointInPoly(x,z,p))&&!reserved.some(p=>K.pointInPoly(x,z,p));
  return {C,tau,area,road,rect,box,sign,slab,zone,spawn,frame,dist,mix,len,band,strip,elbow,paint,arc,disc,beam,rod,rail,guard,bench,lamp,chair,table,cone,bicycle,bins,bikeStands,
    cutouts,subtract,ground,park,paths,reserved,lit,posts,LAWN,clear,relief,rnd:K.rand(1082026)};
}
