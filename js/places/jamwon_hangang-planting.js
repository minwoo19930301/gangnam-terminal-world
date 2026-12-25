// Planting for 잠원한강공원. Trees are the kit's instanced street trees (K.tree: real trunk, forks and
// leaf sprays, with a far level). Shrubs, hedges, reeds and beds are built here from alpha leaf cards on a
// low mound, all merged into the static tiles. Species and positions are reconstruction, not a survey.
export function planting(K,J){
  const {tau,frame,mix,len,rod,disc,C}=J;
  const rnd=K.rand(77102);
  // One spray of leaves on a transparent card; tinted per plant through the vertex colour.
  K.texture('jamwon_leafcard',128,128,(g,w,h)=>{
    g.clearRect(0,0,w,h);const r=K.rand(4411);
    for(let i=0;i<150;i++){const x=10+r()*(w-20),y=10+r()*(h-20),d=Math.hypot(x-w/2,y-h/2)/(w/2);if(d>.95)continue;
      const a=r()*Math.PI,l=5+r()*6,t=150+Math.floor(r()*95);g.fillStyle=`rgb(${t-28},${t},${t-52})`;
      g.beginPath();g.ellipse(x,y,l,l*.42,a,0,tau);g.fill();}
  },[1,1],{transparent:true,doubleSide:true});
  // Dense small leaves for mounds and clipped hedges (opaque).
  K.texture('jamwon_hedge',128,128,(g,w,h)=>{
    g.fillStyle='#5d7446';g.fillRect(0,0,w,h);const r=K.rand(915);
    for(let i=0;i<900;i++){const t=95+Math.floor(r()*120);g.fillStyle=`rgb(${t-30},${t},${Math.max(0,t-62)})`;g.beginPath();g.ellipse(r()*w,r()*h,2+r()*3.4,1.2+r()*1.8,r()*Math.PI,0,tau);g.fill();}
    for(let i=0;i<160;i++){g.fillStyle='rgba(24,38,22,.55)';g.fillRect(r()*w,r()*h,2+r()*3,2+r()*3);}
  },[1.1,1.1]);
  // Reed / silver grass: stems fan out from the foot of the card, plumes on top.
  K.texture('jamwon_reed',128,256,(g,w,h)=>{
    g.clearRect(0,0,w,h);const r=K.rand(260);
    for(let i=0;i<46;i++){const x0=w/2+(r()-.5)*44,lean=(r()-.5)*70,top=18+r()*120,t=r();
      g.strokeStyle=t<.5?`rgb(${178+r()*40|0},${160+r()*34|0},${96+r()*30|0})`:`rgb(${112+r()*40|0},${132+r()*36|0},${72+r()*20|0})`;
      g.lineWidth=1.4+r()*1.5;g.beginPath();g.moveTo(x0,h);g.quadraticCurveTo(x0+lean*.25,h*.55,x0+lean,top);g.stroke();
      if(i%2===0){g.fillStyle=`rgb(${214+r()*30|0},${200+r()*28|0},${160+r()*30|0})`;g.beginPath();g.ellipse(x0+lean+2,top+9,3.2+r()*2,11+r()*8,lean/90,0,tau);g.fill();}}
  },[1,1],{transparent:true,doubleSide:true});
  // Low meadow tuft at lawn edges, kerbs and path fringes.
  K.texture('jamwon_tuft',128,64,(g,w,h)=>{
    g.clearRect(0,0,w,h);const r=K.rand(81);
    for(let i=0;i<70;i++){const x0=8+r()*(w-16),lean=(r()-.5)*26,top=6+r()*40;g.strokeStyle=`rgb(${92+r()*56|0},${122+r()*50|0},${58+r()*26|0})`;g.lineWidth=1.3+r();g.beginPath();g.moveTo(x0,h);g.quadraticCurveTo(x0+lean*.3,h*.5,x0+lean,top);g.stroke();}
  },[1,1],{transparent:true,doubleSide:true});
  K.texture('jamwon_flowers',128,128,(g,w,h)=>{
    g.fillStyle='#55713f';g.fillRect(0,0,w,h);const r=K.rand(3301),cols=['#f3f0e2','#f0c23e','#e58aa4','#d9532f','#b889c9'];
    for(let i=0;i<500;i++){g.fillStyle=`rgb(${60+r()*50|0},${96+r()*60|0},${40+r()*30|0})`;g.fillRect(r()*w,r()*h,2+r()*4,2+r()*4);}
    for(let i=0;i<70;i++){g.fillStyle=cols[(i*3)%5];g.beginPath();g.arc(r()*w,r()*h,1+r()*1.2,0,tau);g.fill();}
  },[1.4,1.4]);
  K.texture('jamwon_mulch',128,128,(g,w,h)=>{g.fillStyle='#6a5847';g.fillRect(0,0,w,h);const r=K.rand(52);for(let i=0;i<900;i++){g.fillStyle=['#544434','#7c6955','#8d7a63','#463a2e'][i%4];g.fillRect(r()*w,r()*h,2+r()*5,1+r()*2);}},[1.5,1.5]);

  const GREENS=[0x7c9a5c,0x6b8a4e,0x8aa663,0x5f7f49,0x93a86a];
  const tint=(i=Math.floor(rnd()*GREENS.length))=>GREENS[((i%GREENS.length)+GREENS.length)%GREENS.length];
  // Upright alpha card through (x,z), w wide and h tall, turned to angle a.
  function card(tex,color,x,y,z,w,h,a,lean=0){
    const c=Math.cos(a)*w/2,s=Math.sin(a)*w/2,lx=-Math.sin(a)*lean,lz=Math.cos(a)*lean;
    K.quad({tex,color},[[x-c,y,z-s],[x+c,y,z+s],[x+c+lx,y+h,z+s+lz],[x-c+lx,y+h,z-s+lz]],[-Math.sin(a),0,Math.cos(a)]);
  }
  // Rounded shrub: a faceted mound carrying the leaf texture, with sprays breaking its outline.
  function shrub(x,z,r=1,h=1.1,y=0,col){
    col=col??tint();const a0=rnd()*tau,sx=.85+rnd()*.3;
    K.dome({x,y:y-.05,z,rx:r*sx,ry:h,rz:r*(1.7-sx)*1.05,mat:{tex:'jamwon_hedge',color:col},seg:7,rings:3});
    for(let i=0;i<4;i++){const a=a0+i*tau/4,d=r*.42;card('jamwon_leafcard',tint(i+1),x+Math.cos(a)*d,y+h*.42,z+Math.sin(a)*d,r*1.05,h*.78,a+1.2,(rnd()-.5)*.2);}
  }
  // Clipped hedge along a line: box of leaf texture, slightly uneven top sprays.
  function hedge(a,b,w=.7,h=.8,y=0,col=0x6e8a50){
    const L=len(a,b);if(L<.3)return;const rot=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),m=mix(a,b,.5);
    K.box({x:m[0],y,z:m[1],w:L,h,d:w,rotY:rot,mat:{tex:'jamwon_hedge',color:col},solid:false});
    K.phys.addWall(a[0],a[1],b[0],b[1],y,y+h,w/2,'jamwon_hangang');
    const n=Math.floor(L/1.4);for(let i=0;i<n;i++){const p=mix(a,b,(i+.5)/n);card('jamwon_leafcard',tint(i),p[0],y+h-.18,p[1],1.2,.5,-rot+(i%2?.5:-.4));}
  }
  // Reed clump: crossed cards. s scales height (1 = about 1.9 m).
  function reeds(x,z,y=0,s=1,n=3){const a0=rnd()*Math.PI;for(let i=0;i<n;i++){const a=a0+i*Math.PI/n+(rnd()-.5)*.3,h=(1.55+rnd()*.7)*s;card('jamwon_reed',[0xffffff,0xe9e2c6,0xd8dcc0][i%3],x+(rnd()-.5)*.5,y-.06,z+(rnd()-.5)*.5,(1.25+rnd()*.5)*s,h,a,(rnd()-.5)*.25);}}
  function tuft(x,z,y=0,s=1){const a0=rnd()*Math.PI;for(let i=0;i<2;i++)card('jamwon_tuft',[0xcfd9a8,0xb7c98f,0xe3dcae][Math.floor(rnd()*3)],x,y-.03,z,(.9+rnd()*.5)*s,(.34+rnd()*.25)*s,a0+i*1.5);}
  // Planting bed with a low granite kerb, mulch, and shrubs or flowers set inside it.
  function bed(poly,y=0,kind='shrub'){
    K.hpoly(kind==='flower'?'jamwon_flowers':'jamwon_mulch',poly,y+.09);
    for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],L=len(a,b),m=mix(a,b,.5);K.box({x:m[0],y,z:m[1],w:L+.12,h:.14,d:.13,rotY:Math.atan2(-(b[1]-a[1]),b[0]-a[0]),mat:C.granite,solid:false});}
    const bb=K.polyBBox(poly),area=Math.abs(K.polyArea(poly)),n=Math.round(area/(kind==='flower'?5.5:2.6));
    for(let i=0,g=0;i<n&&g<n*12;g++){const x=bb[0]+rnd()*(bb[2]-bb[0]),z=bb[1]+rnd()*(bb[3]-bb[1]);if(!K.pointInPoly(x,z,poly))continue;i++;
      if(kind==='flower')tuft(x,z,y+.09,.8);else shrub(x,z,.55+rnd()*.35,.55+rnd()*.5,y+.08);}
  }
  // Lombardy-type poplar of the riverside row (photo 17): straight trunk, a narrow spindle crown that starts low,
  // upright sprays breaking its outline. The kit has no poplar mesh, so this one is built into the static tiles.
  const POP=[0x8aa55e,0x7d9a55,0x93ab63,0x86a05a];
  function poplar(x,z,h=15,y=0){
    const r=h*.075+.45,col=POP[Math.floor(rnd()*POP.length)],lx=(rnd()-.5)*.3,lz=(rnd()-.5)*.3;
    rod([x,y-.1,z],[x+lx*.4,y+h*.5,z+lz*.4],.2+h*.004,.09,0x6d6858,6);
    K.dome({x:x+lx*.6,y:y+h*.57,z:z+lz*.6,rx:r*.72,ry:h*.42,rz:r*.72,mat:{tex:'jamwon_hedge',color:col},seg:7,rings:5,hemi:false});
    const a0=rnd()*Math.PI;
    for(let i=0;i<11;i++){const t=.17+i*.076,w=2.1*r*Math.sin(Math.PI*Math.min(1,(t-.1)/.92))**.6,a=a0+i*1.9;
      card('jamwon_leafcard',POP[(i+Math.floor(a0*5))%POP.length],x+lx*t+(rnd()-.5)*.3,y+h*(t-.06),z+lz*t+(rnd()-.5)*.3,Math.max(1.1,w*1.25),h*.19,a,(rnd()-.5)*.3);}
    card('jamwon_leafcard',col,x+lx,y+h*.9,z+lz,1.3,h*.13,a0,0);
  }
  // Mixed grove round a centre: tall canopy trees with an understorey of shrubs and tufts.
  function grove(cx,cz,r,n,kinds=['zelkova','zelkova','plane','maple'],ok=()=>true,y=0){
    const out=[];for(let i=0,g=0;i<n&&g<n*14;g++){const a=rnd()*tau,d=Math.sqrt(rnd())*r,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
      if(!ok(x,z)||out.some(p=>Math.hypot(p[0]-x,p[1]-z)<4.2))continue;out.push([x,z]);K.tree(x,z,{y,h:7.5+rnd()*4.5,kind:kinds[i%kinds.length]});i++;}
    return out;
  }
  return {card,shrub,hedge,reeds,tuft,bed,poplar,grove,tint};
}
