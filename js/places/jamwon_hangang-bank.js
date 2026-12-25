// River bank of 잠원한강공원 along the OSM waterline (river relation 152336) and its continuation east of
// the map export. West curve: stepped concrete courses with a coping and a steel guard. From the 서울웨이브
// reach eastwards: riprap revetment, loose stone, reed belt and a low rope fence. The courses, the stone and
// the reeds are drawn only (they stand over the water outside the walkable bank); the guard lines add a
// collision wall on top of the city's own bank guard. Course sizes follow the 2026-12-25 review
// (4 courses, .35 m by 1.1 m); which reach is stepped and which is riprap is an estimate.
export function riverBank(K,J,G){
  const {C,mix,len,dist,band,beam,box,guard,park,cutouts,reserved}=J;
  const rnd=K.rand(60606);
  K.texture('jamwon_riprap',256,256,(g,w,h)=>{
    g.fillStyle='#5f6059';g.fillRect(0,0,w,h);const r=K.rand(1207);
    for(let i=0;i<150;i++){const x=r()*w,y=r()*h,rx=10+r()*17,ry=7+r()*11,t=118+Math.floor(r()*70);
      g.fillStyle=`rgb(${t+4},${t+2},${t-8})`;g.beginPath();g.ellipse(x,y,rx,ry,r()*Math.PI,0,Math.PI*2);g.fill();
      g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(x-rx*.2,y-ry*.25,rx*.55,ry*.4,0,0,Math.PI*2);g.fill();}
  },[3,3]);
  K.texture('jamwon_course',256,128,(g,w,h)=>{
    g.fillStyle='#b9b6aa';g.fillRect(0,0,w,h);const r=K.rand(318);
    for(let i=0;i<2600;i++){g.fillStyle=i%2?'#ffffff14':'#3d3d3518';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
    g.strokeStyle='#8d8a7f';g.lineWidth=2;g.strokeRect(0,0,w,h);
    for(let i=0;i<8;i++){g.fillStyle='rgba(70,78,60,.16)';g.fillRect(r()*w,0,3+r()*9,h);}
  },[2.4,1.1]);
  const riv=K.osm.areas.find(a=>a.id===152336).poly;
  const nearest=p=>riv.reduce((b,q,i)=>Math.hypot(q[0]-p[0],q[1]-p[1])<Math.hypot(riv[b][0]-p[0],riv[b][1]-p[1])?i:b,0);
  const i0=nearest([-65.13,-1156.58]),i1=nearest([775.9,-2100]);
  let shore=riv.slice(Math.min(i0,i1),Math.max(i0,i1)+1);if(i0>i1)shore=shore.reverse();
  // Gangways and the inlet kept open for the river-water viewpoint: nothing of the bank dressing stands there.
  const openLines=[[[234.12,-1476.21],[192.82,-1511.13]],[[283.48,-1546.43],[265.45,-1563.27]]];
  const leafYaw=77*Math.PI/180,leafP=(s,t)=>[203-Math.sin(leafYaw)*s+Math.cos(leafYaw)*t,-1447.8-Math.cos(leafYaw)*s-Math.sin(leafYaw)*t];
  const inlet=[leafP(1,-12),leafP(1,12),leafP(32,12),leafP(32,-12)];
  const open=(x,z)=>openLines.some(([a,b])=>dist(x,z,a,b)<3.6)||K.pointInPoly(x,z,inlet);
  // Offset of a polyline toward the river (right of the west-to-east direction), mitred at the vertices.
  function offset(pts,d){
    const n=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],L=len(a,b)||1;return[(b[1]-a[1])/L,-(b[0]-a[0])/L];});
    return pts.map((p,i)=>{let k=1;if(i>0&&i<pts.length-1){const a=pts[i-1],b=pts[i+1],u=[(p[0]-a[0])/len(a,p),(p[1]-a[1])/len(a,p)],v=[(b[0]-p[0])/len(p,b),(b[1]-p[1])/len(p,b)];k=1/Math.sqrt(Math.max(.3,(1+u[0]*v[0]+u[1]*v[1])/2));}
      return[p[0]+n[i][0]*d*k,p[1]+n[i][1]*d*k];});
  }
  // Break a polyline into pieces no longer than step so gaps (gangways) and scatter follow it closely.
  function pieces(pts,step=5){const out=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.max(1,Math.ceil(len(a,b)/step));for(let k=1;k<=n;k++)out.push(mix(a,b,k/n));}return out;}
  const P3=(p,y)=>[p[0],y,p[1]];
  function rock(x,y,z,s){
    const n=5+Math.floor(rnd()*2),a0=rnd()*6.28,poly=Array.from({length:n},(_,i)=>{const a=a0+i*6.283/n,r=s*(.62+rnd()*.5);return[x+Math.cos(a)*r,z+Math.sin(a)*r*(.7+rnd()*.4)];});
    const t=[0x8d8d86,0xa09e95,0x7b7c77,0x99917f,0xaeaba1,0x6f716c][Math.floor(rnd()*6)];
    K.prism(poly,y-s*.35,y+s*(.32+rnd()*.3),{mat:t,top:t+0x0d0d0c,solid:false});
  }
  // ---- stepped courses ----
  function stepped(line){
    const pts=pieces(line,6),H=.35,D=1.1,concrete={tex:'jamwon_course',color:0xd4d1c6},stain={tex:'jamwon_course',color:0x7d8068};
    const rows=[offset(pts,-.45),offset(pts,.25)];for(let k=1;k<=4;k++)rows.push(offset(pts,.25+k*D));
    const gl=offset(pts,-.2);
    for(let i=1;i<pts.length;i++){
      const mid=mix(pts[i-1],pts[i],.5);if(open(mid[0],mid[1]))continue;
      const nx=(pts[i][1]-pts[i-1][1])/len(pts[i-1],pts[i]),nz=-(pts[i][0]-pts[i-1][0])/len(pts[i-1],pts[i]);
      const q=(r,y)=>[P3(rows[r][i-1],y),P3(rows[r][i],y)];
      // Coping: a granite band a hand above the lawn.
      {const[a,b]=q(0,.12),[c,d]=q(1,.12);K.quad({tex:'jamwon_course',color:0xe2dfd4},[a,b,d,c],[0,1,0]);
        const[e,f]=q(0,0);K.quad(0xbfbcb1,[e,f,b,a],[-nx,0,-nz]);}
      for(let k=0;k<4;k++){
        const yt=k===0?.12:-(k)*H,yb=-(k+1)*H,[a,b]=q(k+1,yt),[c,d]=q(k+1,yb),[e,f]=q(k+2,yb),low=k===3;
        K.quad(low?stain:concrete,[c,d,b,a],[nx,0,nz]);
        K.quad(low?stain:concrete,[c,d,f,e],[0,1,0]);
      }
      // Toe: the last riser runs on below the water surface.
      {const[a,b]=q(5,-4*H),[c,d]=q(5,-2.2);K.quad(stain,[c,d,b,a],[nx,0,nz]);}
      guard(gl[i-1],gl[i],.12);
    }
    // Scattered toe stones and a few reeds where silt gathers on the lowest course.
    const toe=offset(pts,.25+4*D-.3);
    for(let i=1;i<pts.length;i++){const m=mix(toe[i-1],toe[i],rnd());if(open(m[0],m[1]))continue;if(rnd()<.55)rock(m[0],-1.4,m[1],.35+rnd()*.3);if(rnd()<.22)G.reeds(m[0],m[1],-1.4,.8,2);}
  }
  // ---- riprap revetment ----
  function riprap(line,o={}){
    const pts=pieces(line,5),W=3.6,face=offset(pts,W),top=offset(pts,-.15),fence=offset(pts,-1.3);
    for(let i=1;i<pts.length;i++){
      const mid=mix(pts[i-1],pts[i],.5);if(open(mid[0],mid[1]))continue;
      const L=len(pts[i-1],pts[i]),nx=(pts[i][1]-pts[i-1][1])/L,nz=-(pts[i][0]-pts[i-1][0])/L;
      // Sloping stone face from the lawn edge to under the water.
      K.quad('jamwon_riprap',[P3(top[i-1],.03),P3(top[i],.03),P3(face[i],-1.75),P3(face[i-1],-1.75)],[nx*.4,.9,nz*.4]);
      const n=Math.max(2,Math.round(L/(o.sparse?2.1:1.15)));
      for(let k=0;k<n;k++){const t=rnd(),u=rnd(),a=mix(pts[i-1],pts[i],t),d=.1+u*(W-.4),x=a[0]+nx*d,z=a[1]+nz*d,s=.28+rnd()*.42;rock(x,.03-1.78*(d+.15)/(W+.15)+s*.12,z,s);}
      // Reed belt at the waterline, thinner clumps on the top of the bank.
      const reedN=o.sparse?1:2;
      for(let k=0;k<reedN;k++)if(rnd()<.8){const a=mix(pts[i-1],pts[i],rnd()),d=W-.9+rnd()*1.3;G.reeds(a[0]+nx*d,a[1]+nz*d,-1.42,.9+rnd()*.35,3);}
      if(rnd()<.6){const a=mix(pts[i-1],pts[i],rnd()),d=-.4-rnd()*.6;G.tuft(a[0]+nx*d,a[1]+nz*d,.02,1.2);}
      if(rnd()<(o.sparse?.08:.16)){const a=mix(pts[i-1],pts[i],rnd());G.reeds(a[0]-nx*.6,a[1]-nz*.6,.02,.75,2);}
      if(o.fence!==false){
        // Low rope fence: timber posts every piece, two sagging ropes.
        const a=fence[i-1],b=fence[i];K.phys.addWall(a[0],a[1],b[0],b[1],0,.9,.05,'jamwon_hangang');
        box(a[0],0,a[1],.11,.78,.11,0x8a7458);box(a[0],.78,a[1],.14,.04,.14,0x6b5a45);
        const m=mix(a,b,.5);for(const h of[.68,.38]){beam([a[0],h,a[1]],[m[0],h-.07,m[1]],.014,0xd9d3bd);beam([m[0],h-.07,m[1]],[b[0],h,b[1]],.014,0xd9d3bd);}
        if(i===pts.length-1||open(...mix(pts[i],pts[Math.min(pts.length-1,i+1)],.5))){box(b[0],0,b[1],.11,.78,.11,0x8a7458);}
      }
    }
  }
  const split=shore.findIndex(p=>Math.abs(p[0]-146.34)<.6&&Math.abs(p[1]+1409.06)<.6);
  stepped(shore.slice(0,split+1));
  riprap(shore.slice(split));
  // A short flight of the courses returns into the riprap at the change of bank type.
  {const p=shore[split];for(let k=0;k<5;k++)rock(p[0]-2+rnd()*4,-.2-rnd()*.9,p[1]-3+rnd()*2,.6+rnd()*.4);}
  // East of the export seam the bank already has its concrete wall and railing: stone toe and reeds only.
  if(J.eastBank){const inl=J.sevenInlet,keep=J.eastBank.filter(p=>p[1]>inl[3][1]+2||p[1]<inl[0][1]-2);
    const south=J.eastBank.filter(p=>p[1]>=inl[3][1]),north=J.eastBank.filter(p=>p[1]<=inl[0][1]);
    riprap([...south,inl[3]],{sparse:true,fence:false});riprap([inl[0],...north],{sparse:true,fence:false});void keep;}
  // Information and warning boards at the water, one per reach.
  for(const[x,z,rot]of[[-18,-1290,1.45],[40,-1379.5,.25],[330,-1603,-.82],[520,-1815,-.85],[700,-2012,-.83]]){
    if(!K.pointInPoly(x,z,park))continue;
    box(x,0,z,.07,1.7,.07,0x4b5a57);K.sign(['수심이 깊습니다','물가 접근 금지'],{x,y:1.2,z,w:.9,h:.55,rotY:rot,bg:'#f4d23c',fg:'#272a25',twoSided:true});
    K.sign('위급 시 119 · 한강공원 안내 120',{x,y:.82,z,w:.9,h:.16,rotY:rot,bg:'#ffffff',fg:'#b4302a',twoSided:true});
  }
  // Life ring cabinets on the guard of the stepped reach.
  for(const t of[.12,.34,.58,.8]){const pts=shore.slice(0,split+1),tot=pts.slice(1).reduce((s,p,i)=>s+len(pts[i],p),0);let d=tot*t,i=1;while(i<pts.length-1&&d>len(pts[i-1],pts[i])){d-=len(pts[i-1],pts[i]);i++;}
    const a=pts[i-1],b=pts[i],L=len(a,b),p=mix(a,b,d/L),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,x=p[0]-nx*.8,z=p[1]-nz*.8,rot=Math.atan2(-nx,-nz);
    if(open(x,z))continue;box(x,0,z,.08,1.5,.08,0xc2452f);K.box({x,y:.75,z,w:.62,h:.75,d:.16,rotY:rot,mat:0xd9502f,solid:false});
    K.sign('인명구조함',{x:x-nx*.09,y:1.28,z:z-nz*.09,w:.56,h:.16,rotY:rot,bg:'#ffffff',fg:'#c2452f'});
    for(let j=0;j<12;j++){const u=j*Math.PI/6,v=(j+1)*Math.PI/6,tx=-nz,tz=nx,c=[x-nx*.09,1.0,z-nz*.09];beam([c[0]+tx*.2*Math.cos(u),c[1]+.2*Math.sin(u),c[2]+tz*.2*Math.cos(u)],[c[0]+tx*.2*Math.cos(v),c[1]+.2*Math.sin(v),c[2]+tz*.2*Math.cos(v)],.035,j%3?0xf1eee3:0xe2603a);}
  }
  return {shore,split,offset,pieces,open};
}
