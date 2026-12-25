// Moored buildings of 잠원한강공원, rebuilt 2026-12-26 (second round):
//   서울웨이브아트센터 (스타벅스 · 마레보 인 웨이브): new pontoon, mooring dolphins, entrance canopy, roof plant, furniture and
//     cafe fit-out on the earlier floor plan (floors, stairs, lift, wave facade of the 2020 building and zones are kept);
//   서울로얄마리나 (3F MONARCH BISTRO) and 세븐일레븐 한강르네상스잠원1호점 (2F 땅땅치킨): new barge hull, frame, curtain wall,
//     entrances, signage and interiors, on the same slabs, stairs, lifts and zones; the marina berths and boats;
//   the two OSM gangways as steel truss gangways with timber decks.
// Research gives the tenant names, the two gangways, the address pins and the photographed looks (wave ribbons, white
// vessel-like 잠원1호 shop with its roof signs, the glazed marina house). Hull form, structure, room layouts and all
// furniture are estimates.
const TAU=Math.PI*2;
// Furniture drawn with the K passed in (서울웨이브 passes its rotated kit). y is the floor level.
function furniture(K){
  const B=(x,y,z,w,h,d,mat,rotY=0,solid=false)=>K.box({x,y,z,w,h,d,mat,rotY,solid});
  const fr=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return(u,v)=>[x+u*c+v*s,z-u*s+v*c];};
  const dark=0x2b2f2e;
  function chair(x,y,z,a=0,col=0xb9a98a,leg=dark){const F=fr(x,z,a);B(x,y+.44,z,.44,.05,.44,col,a);const b=F(0,.21);B(b[0],y+.56,b[1],.44,.34,.04,col,a);
    for(const u of[-.19,.19]){const p=F(u,.21);B(p[0],y,p[1],.03,.9,.03,leg,a);const q=F(u,-.19);B(q[0],y,q[1],.03,.44,.03,leg,a);}}
  function stool(x,y,z,col=0x8a6a4a){K.cyl({x,y:y+.7,z,r:.17,h:.05,mat:col,seg:10});K.cyl({x,y,z,r:.025,h:.7,mat:dark,seg:6});K.cyl({x,y,z,r:.17,h:.02,mat:dark,seg:10});K.cyl({x,y:y+.28,z,r:.13,h:.015,mat:dark,seg:8});}
  function tableRound(x,y,z,r=.4,top=0xd9c7a8,solid=true){K.cyl({x,y:y+.71,z,r,h:.04,mat:top,seg:14});K.cyl({x,y:y+.02,z,r:.04,h:.69,mat:dark,seg:6});K.cyl({x,y,z,r:.24,h:.025,mat:dark,seg:10});void solid;}
  function tableRect(x,y,z,w=1.1,d=.7,a=0,top={tex:'wood',color:0xc9b08a}){B(x,y+.7,z,w,.045,d,top,a,true);const F=fr(x,z,a);for(const u of[-w/2+.12,w/2-.12]){const p=F(u,0);B(p[0],y+.03,p[1],.05,.67,.05,dark,a);B(p[0],y,p[1],.06,.03,d*.75,dark,a);}}
  function sofa(x,y,z,w=1.8,a=0,col=0x6f7f78){const F=fr(x,z,a);B(x,y+.12,z,w,.3,.78,col,a,true);const b=F(0,.31);B(b[0],y+.12,b[1],w,.7,.17,col,a);for(const u of[-w/2+.08,w/2-.08]){const p=F(u,0);B(p[0],y+.12,p[1],.16,.5,.78,col,a);}B(x,y,z,w-.1,.12,.7,dark,a);
    for(let u=-w/2+.5;u<w/2-.3;u+=.62){const p=F(u,.17);B(p[0],y+.45,p[1],.48,.3,.12,0xd9d2c0,a);}}
  function counter(x,y,z,w,d,a=0,front={tex:'wood',color:0x9b7d59},top={color:0xdad8cc,gloss:.5},h=1.05){B(x,y+.08,z,w,h-.08,d,front,a,true);B(x,y,z,w-.06,.08,d-.08,dark,a);B(x,y+h,z,w+.08,.05,d+.1,top,a);}
  function pendant(x,yc,z,drop=1.2,col=0x2b2f2e,r=.2){B(x,yc-drop,z,.012,drop,.012,dark);K.dome({x,y:yc-drop-.02,z,rx:r,ry:r*.8,rz:r,mat:col,seg:8,rings:3});K.cyl({x,y:yc-drop-.03,z,r:r*.7,h:.012,mat:{tex:'emit',color:0xffe2b0},seg:8});}
  function plant(x,y,z,h=1.4){K.cyl({x,y,z,r:.22,h:.42,mat:0xd6d1c2,seg:10});for(let i=0;i<4;i++){const a=i*1.7;K.dome({x:x+Math.cos(a)*.14,y:y+.5+i*(h-.6)/4,z:z+Math.sin(a)*.14,rx:.3,ry:.34,rz:.28,mat:[0x4f7d4a,0x5d8a52,0x466f44][i%3],seg:7,rings:3,hemi:false});}}
  function shelf(x,y,z,w,h,a,rows=4,cols=[0x9daf61,0xdd8b66,0xdfbd67,0x6f9fc0,0xe9e4d2],d=.42,frame=0xd6d0bb){const F=fr(x,z,a);B(x,y,z,w,h,d*.5,frame,a,true);
    for(let r=0;r<rows;r++){const yy=y+.14+r*(h-.2)/rows;for(const sd of[-1,1]){const p=F(0,sd*d*.36);B(p[0],yy,p[1],w,.025,d*.3,0xf1eee3,a);const n=Math.floor(w/.26);for(let i=0;i<n;i++){const q=F(-w/2+.13+i*.26,sd*d*.36);B(q[0],yy+.025,q[1],.2,.16+((i*7+r*3)%4)*.03,d*.24,cols[(i+r*2+(sd>0?1:0))%cols.length],a);}}}}
  function bench(x,z,a=0,y=0){const F=fr(x,z,a);for(let i=0;i<4;i++){const p=F(0,(i-1.5)*.13);B(p[0],y+.42,p[1],1.9,.05,.11,{tex:'wood',color:0xb9936b},a);}const p=F(0,.27);B(p[0],y+.55,p[1],1.9,.36,.05,{tex:'wood',color:0xb9936b},a);for(const u of[-.75,.75]){const q=F(u,.02);B(q[0],y,q[1],.06,.44,.5,dark,a);const r=F(u,.27);B(r[0],y+.44,r[1],.05,.5,.05,dark,a);}}
  return {B,fr,chair,stool,tableRound,tableRect,sofa,counter,pendant,plant,shelf,bench};
}
// Steel truss gangway on an OSM gangway line: the walking strip and side rails (collision) are as before; chords,
// cross girders, pile bents over the water, abutment and hinge plates are new.
export function gangway(K,J,a,b,w,y,o={}){
  const {strip,rail,band,mix,len,beam,rod,box,C}=J,L=len(a,b),col=o.color??0xe2e6e2,p=band(a,b,w);
  strip(a,b,w,y,o.deck??{tex:'wood',color:0xb9a98f});rail(p[0],p[3],y);rail(p[1],p[2],y);
  const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,n=Math.max(2,Math.round(L/2.4));
  for(const[e,f]of[[p[0],p[3]],[p[1],p[2]]]){
    beam([e[0],y-.16,e[1]],[f[0],y-.16,f[1]],.09,0x6f7d80);beam([e[0],y+1.2,e[1]],[f[0],y+1.2,f[1]],.04,col);
    for(let i=0;i<n;i++){const s=mix(e,f,i/n),t=mix(e,f,(i+1)/n),up=i%2===0;beam([s[0],y+(up?.14:1.16),s[1]],[t[0],y+(up?1.16:.14),t[1]],.022,col);}
    // Warm strip light under the handrail, as on the 서울웨이브 gangway at dusk.
    if(o.lit)beam([e[0],y+1.06,e[1]],[f[0],y+1.06,f[1]],.012,{tex:'emit',color:0xf7d6a0});
  }
  for(let i=0;i<=n;i+=2){const c=mix(p[0],p[3],i/n),d=mix(p[1],p[2],i/n);beam([c[0],y-.12,c[1]],[d[0],y-.12,d[1]],.05,0x6f7d80);}
  // Pile bents where the span is over water (from o.wet metres along), abutment block at the bank end.
  for(let s=o.wetFrom??1e9;s<=(o.wetTo??0);s+=9){const c=mix(a,b,s/L);for(const sd of[-1,1]){const x=c[0]-uz*sd*(w/2+.1),z=c[1]+ux*sd*(w/2+.1);rod([x,-2.6,z],[x,y+.1,z],.11,.11,0x7a868a,6);K.cyl({x,y:-1.75,z,r:.16,h:.5,mat:0x55604f,seg:8});}
    const e=[c[0]-uz*(w/2+.1),c[1]+ux*(w/2+.1)],f=[c[0]+uz*(w/2+.1),c[1]-ux*(w/2+.1)];beam([e[0],y-.3,e[1]],[f[0],y-.3,f[1]],.08,0x7a868a);}
  const ab=o.bankEnd==='a'?a:b,rot=Math.atan2(-uz,ux);K.box({x:ab[0],y:y-.5,z:ab[1],w:.9,h:.5,d:w+.8,rotY:rot,mat:{tex:'concrete',color:0xc9c6ba},solid:false});
  const hv=o.bankEnd==='a'?b:a;K.box({x:hv[0],y:y-.02,z:hv[1],w:.7,h:.03,d:w,rotY:rot,mat:0x8f9896,solid:false});
  void C;void box;
}
export function seoulWaveVessel(worldK,J){
  const K=worldK;
  const {C,rect,box,sign,slab,zone,spawn,frame,dist,mix,band,strip,elbow,paint,beam,rail,bench,lamp,chair,table,cone,bicycle,cutouts,subtract,park,paths,reserved,lit,posts,LAWN,road,area}=J;
  seoulWave(worldK);
  function seoulWave(worldK=K){
    // The documented rainy corridor changes the shared weather state. The
    // environment retains ownership of the actual sky, fog and time-of-day lights.
    const weather = new URLSearchParams(globalThis.location?.search || '').get('jamwonWeather') || 'auto';
    const {THREE} = worldK;
    let night = false;
    worldK.onNight(on => { night = on; });
    worldK.onFrame((dt,t,player) => {
      const near = player.x>65 && player.x<380 && player.z<-1220 && player.z>-1610;
      const wet = !night && (weather === 'rain' || (weather === 'auto' && near));
      const state = worldK.scene.userData;
      const target = wet ? 1 : 0;
      const previous = state.riverCloudiness ?? 0;
      state.riverCloudiness = previous + (target-previous)*Math.min(1, dt*2);
    });
    // R19: retain the 45-degree orientation and bring the vessel 6 m shoreward.
    // A rigid transform also moves collision, detail bounds, stairs and cameras;
    // it does not stretch people/furniture or disconnect any floor.
    const turn=Math.PI/4,cs=Math.cos(turn),sn=Math.sin(turn),anchor=[188.22,-1515.03];
    const wp=(x,z)=>[anchor[0]+4.6+(x-anchor[0])*cs+(z-anchor[1])*sn,anchor[1]+3.9-(x-anchor[0])*sn+(z-anchor[1])*cs];
    const poly=p=>p.map(q=>wp(...q)),xyz=p=>{const q=wp(p[0],p[2]);return[q[0],p[1],q[1]];};
    const opt=o=>{const p=wp(o.x,o.z);return{...o,x:p[0],z:p[1],rotY:(o.rotY||0)+turn};};
    const region=o=>({...o,rect:undefined,poly:poly(o.poly||rect(...o.rect))});
    const K={...worldK,
      box:o=>worldK.box(opt(o)),cyl:o=>worldK.cyl(opt(o)),
      dome:o=>{
        const {x,y,z,rx,ry,rz=rx,seg=24,rings=10}=o,t0=o.hemi===false?-Math.PI/2:0;
        const P=(a,b)=>[x+Math.cos(a)*Math.cos(b)*rx,y+Math.sin(a)*ry,z+Math.cos(a)*Math.sin(b)*rz];
        for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){
          const a=t0+(Math.PI/2-t0)*j/rings,b=t0+(Math.PI/2-t0)*(j+1)/rings,c=i/seg*2*Math.PI,d=(i+1)/seg*2*Math.PI;
          K.quad(o.mat,[P(a,c),P(a,d),P(b,d),P(b,c)],[Math.cos((a+b)/2)*Math.cos((c+d)/2),Math.sin((a+b)/2),Math.cos((a+b)/2)*Math.sin((c+d)/2)]);
        }
      },
      prism:(p,a,b,o={})=>worldK.prism(poly(p),a,b,{...o,holes:o.holes?.map(poly)}),
      slab:(p,y,o={})=>worldK.slab(poly(p),y,{...o,holes:o.holes?.map(poly)}),
      hpoly:(m,p,y,up=true,holes)=>worldK.hpoly(m,poly(p),y,up,holes?.map(poly)),
      quad:(m,p,n,uv)=>worldK.quad(m,p.map(xyz),n?[n[0]*cs+n[2]*sn,n[1],-n[0]*sn+n[2]*cs]:n,uv),
      wall:(ax,az,bx,bz,a,b,o)=>worldK.wall(...wp(ax,az),...wp(bx,bz),a,b,o),
      polyWalls:(p,a,b,o={})=>worldK.polyWalls(poly(p),a,b,{...o,openings:o.openings?.map(opt)}),
      ramp:(ax,az,bx,bz,o)=>worldK.ramp(...wp(ax,az),...wp(bx,bz),o),
      stairs:(ax,az,bx,bz,o)=>worldK.stairs(...wp(ax,az),...wp(bx,bz),o),
      sign:(t,o)=>worldK.sign(t,opt(o)),floorText:(t,o)=>worldK.floorText(t,opt(o)),
      person:(x,y,z,o={})=>worldK.person(wp(x,z)[0],y,wp(x,z)[1],{...o,rotY:(o.rotY||0)+turn}),
      zone:o=>worldK.zone(region(o)),detail:(o,fn)=>worldK.detail(region(o),()=>fn(K)),
      spawn:o=>worldK.spawn({...opt(o),yaw:(o.yaw||0)+turn}),elevator:o=>worldK.elevator(opt(o)),
    };
    const box=(x,y,z,w,h,d,mat,solid=false,rotY=0)=>K.box({x,y,z,w,h,d,mat,solid,rotY});
    const sign=(t,x,y,z,w=4,h=.65,rotY=0,bg='#214a45',fg='#ffffff')=>K.sign(t,{x,y,z,w,h,rotY,bg,fg,twoSided:true});
    const slab=(p,y=0,mat='sidewalk',holes)=>K.slab(p,y,{mat,holes,thick:.16,ceil:false});
    const spawn=(name,x,y,z,yawDeg=0)=>K.spawn({name,x,y,z,yaw:yawDeg*Math.PI/180});
    function strip(a,b,w,y,mat,yb=y){if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)K.ramp(...a.slice(0,2),...b.slice(0,2),{w,ya:y,yb,mat,rails:false});}
    function beam(a,b,r=.065,mat=C.steel){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1;let nx=-dz,nz=dx,nl=Math.hypot(nx,nz);if(nl<.001){nx=1;nz=0;nl=1;}nx=nx/nl*r;nz=nz/nl*r;const v=[-dy*nz/L,(dx*nz-dz*nx)/L,dy*nx/L],p=(q,s,t)=>[q[0]+s*nx+t*v[0],q[1]+t*v[1],q[2]+s*nz+t*v[2]];for(const s of[-1,1]){K.quad(mat,[p(a,s,-1),p(b,s,-1),p(b,s,1),p(a,s,1)],[s*nx,0,s*nz]);K.quad(mat,[p(a,-1,s),p(a,1,s),p(b,1,s),p(b,-1,s)],v.map(n=>n*s));}}
    function rail(a,b,y=0,truss=false){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/2.4);K.wall(...a,...b,y,y+1.15,{thick:.06,mat:C.steel,openings:[{at:L/2,w:L,y0:y+.12,y1:y+1.04}]});for(let i=0;i<=n;i++){const p=mix(a,b,i/n);box(p[0],y,p[1],.07,1.2,.07,C.steel);}beam([a[0],y+.5,a[1]],[b[0],y+.5,b[1]],.025);if(truss)for(let i=0;i<n;i++){const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n);beam([p[0],y+.17,p[1]],[q[0],y+1.02,q[1]],.03);beam([p[0],y+1.02,p[1]],[q[0],y+.17,q[1]],.03);}}
    // Furniture of this round (the cafe, halls and terrace use these through the rotated kit).
    const FN=furniture(K);
    function bench(x,z,a=0,y=0){FN.bench(x,z,a,y);}
    function chair(x,y,z,a=0,col=0xb9a98a){FN.chair(x,y,z,a,col);}
    function table(x,y,z){FN.tableRect(x,y,z,1.1,.8,0);}
    const name='서울웨이브아트센터',ys=[.12,6.92,11.32,15.72],inner=rect(138,-1549,192,-1518),stairHole=rect(156.2,-1545.4,159.4,-1522.6);
    const hull=[[137,-1553],[193,-1553],[196,-1550],[196,-1517],[193,-1514],[137,-1514],[134,-1517],[134,-1550]];
    const roofLight=rect(166,-1548,191,-1524),white=0xeeeede,bronze=0x9c7b42,black=0x242722;
    const marble={tex:'marble',color:0xf1f0e6,gloss:.7},gold={color:0xb5944c,gloss:.5};
    K.texture('wave_terrazzo',512,512,(g,w,h)=>{
      const r=K.rand(1310360);g.fillStyle='#8d8a84';g.fillRect(0,0,w,h);
      for(let i=0;i<16500;i++){const x=r()*w,z=r()*h,s=1.1+r()*3.2;g.fillStyle=['#eeeeda','#ffffff','#b7b7b1','#242826'][i%4];g.beginPath();g.moveTo(x,z);g.lineTo(x+s,z+.5);g.lineTo(x+s*.4,z+s);g.closePath();g.fill();}
    },[1.25,1.25]);
    K.texture('wave_exposed_soffit',512,256,(g,w,h)=>{
      g.fillStyle='#d5d2c7';g.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=64){g.fillStyle='#b9bcb6';g.fillRect(x,0,3,h);g.fillStyle='#e8e5da';g.fillRect(x+4,0,5,h);}
      g.strokeStyle='#bebfb7';g.lineWidth=2;g.beginPath();g.moveTo(0,128);g.lineTo(w,128);g.stroke();
    },[4,5]);
    const terrazzo={tex:'wave_terrazzo',gloss:.6};
    K.texture('wave_grey_deck',256,256,(g,w,h)=>{
      const r=K.rand(19500);g.fillStyle='#85847f';g.fillRect(0,0,w,h);
      for(let i=0;i<1100;i++){g.fillStyle=i%2?'#b1b0aa28':'#4a4c4a23';g.fillRect(r()*w,r()*h,.5+r(),3+r()*19);}
      for(let x=0;x<w;x+=32){g.fillStyle='#585c58';g.fillRect(x,0,1.6,h);g.fillStyle='#a5a49d';g.fillRect(x+2,0,.8,h);}
      for(let i=0;i<8;i++){const z=(i%3)*83;g.fillStyle='#646761';g.fillRect(i*32,z,32,1);}
    },[1.6,3.6]);
    K.texture('wave_light_wood',256,256,(g,w,h)=>{
      const r=K.rand(19360);g.fillStyle='#c8b89a';g.fillRect(0,0,w,h);
      for(let i=0;i<350;i++){g.fillStyle=i%2?'#eadcc128':'#96876f18';g.fillRect(r()*w,r()*h,.5+r(),5+r()*90);}
      for(let x=0;x<w;x+=64){g.fillStyle='#a6957e';g.fillRect(x,0,1,h);}
    },[1.6,3.6]);
    const doorFrame=K.material('wave_folding_frame',new THREE.MeshBasicMaterial({color:0x0c0c0c,fog:false}));
    const doorGlass=K.material('wave_folding_glass',new THREE.MeshPhongMaterial({color:0x9aa6a8,transparent:true,opacity:.28,specular:0xe2e6e4,shininess:95,side:THREE.DoubleSide,depthWrite:false}));
    const ductMat=K.material('wave_silver_duct',new THREE.MeshPhongMaterial({color:0xc4c9cb,specular:0x8a969a,shininess:45,side:THREE.DoubleSide}));
    // Pontoon: steel barge with a boot-top band, rubbing strake and deck coaming; the deck slab is as before.
    K.prism(hull,-2.1,-.55,{mat:0x2b4347,solid:false});K.prism(hull.map(p=>[165+(p[0]-165)*1.004,-1533.5+(p[1]+1533.5)*1.006]),-1.55,-1.25,{mat:0x7a2f2a,solid:false});
    K.prism(hull,-.55,.12,{mat:0xa3aba5,top:false,solid:false});K.prism(hull.map(p=>[165+(p[0]-165)*1.006,-1533.5+(p[1]+1533.5)*1.01]),-.2,.0,{mat:0x23292a,solid:false});
    slab(hull,.12,{tex:'wave_grey_deck',gloss:.3},[inner]);
    reserved.push(poly(rect(131,-1556,199,-1510)));
    // Mooring: four dolphin piles in steel collars, tyre fenders along both long sides, bitts and lines.
    for(const [x,z]of[[132.9,-1546],[132.9,-1520],[197.1,-1546],[197.1,-1522]]){
      K.cyl({x,y:-2.6,z,r:.34,h:6.4,mat:0x7f8a86,seg:12});K.cyl({x,y:3.8,z,r:.4,h:.22,mat:0xe2b83a,seg:12});K.cyl({x,y:-1.75,z,r:.37,h:.55,mat:0x545c4c,seg:12});
      const sx=x<165?1:-1;box(x+sx*.62,.02,z,.9,.2,1.5,0x6f7a78);box(x+sx*.62,.22,z,.5,.5,.18,0x6f7a78);
      for(const dz of[-.55,.55])beam([x+sx*.2,.45,z+dz],[x+sx*1.2,.45,z+dz],.06,0x545f5c);}
    for(let x=141;x<=190;x+=7)for(const z of[-1553.25,-1513.75]){K.cyl({x,y:-.95,z,r:.42,h:.24,mat:0x1e2223,seg:10});beam([x,.1,z],[x,-.5,z],.012,0x8d8a78);}
    for(const x of[140,164,188])for(const z of[-1552.2,-1514.8]){box(x-.18,.12,z,.14,.28,.14,0x3b4443);box(x+.18,.12,z,.14,.28,.14,0x3b4443);box(x,.32,z,.6,.07,.1,0x3b4443);}
    for(const[x0,z0,x1,z1]of[[140,-1552.2,133.1,-1546.4],[188,-1552.2,196.9,-1546.4],[140,-1514.8,133.1,-1520.2],[188,-1514.8,196.9,-1521.8]])beam([x0,.36,z0],[x1,1.6,z1],.03,0xb9a777);
    // White tubular deck guard has four horizontal pipes; entry stays open.
    function deckRail(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);
      for(let i=0;i<=n;i++){const p=mix(a,b,i/n);beam([p[0],.12,p[1]],[p[0],1.32,p[1]],.025,0xe6e7e3);}
      for(const y of[.28,.58,.94,1.3])beam([a[0],y,a[1]],[b[0],y,b[1]],.022,0xe6e7e3);
      K.wall(...a,...b,.12,1.32,{thick:.035,mat:'glass',openings:[{at:Math.hypot(b[0]-a[0],b[1]-a[1])/2,w:100,y0:.14,y1:1.30}]});
    }
    for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];if(a[1]===-1514&&b[1]===-1514){deckRail([137,-1514],[181.8,-1514]);continue;}deckRail(a,b);}
    // HF_500: a secured white tender on the outer deck, outside cafe circulation.
    K.detail({name:'서울웨이브 외부 갑판',floor:'1F',rect:[134,-1549,138,-1518],y0:0,y1:4},()=>{
      // Closed rescue capsule lies lengthwise beside the rail, on two U stands.
      const tender=[[134.55,-1540.1],[135.5,-1540.1],[135.8,-1540.8],[135.8,-1544],[135.5,-1544.8],[135.05,-1545.2],[134.6,-1544.8],[134.3,-1544],[134.3,-1540.8]];
      K.prism(tender,.42,.76,{mat:0xe7e9e3,top:0xf1f2ed,solid:false});
      K.dome({x:135.05,y:.76,z:-1542.5,rx:.72,ry:.22,rz:2.45,mat:{color:0xe6e9e2,gloss:.3},seg:16,rings:5});
      for(const z of[-1540.8,-1544.1]){
        for(const x of[134.15,136])beam([x,.12,z],[x,1.08,z],.035,0xe6e7e3);
        beam([134.15,1.08,z],[136,1.08,z],.035,0xe6e7e3);beam([134.15,.37,z],[136,.37,z],.035,0xe6e7e3);
        for(let k=0;k<15;k++){const xx=134+k*.085,yy=.78-.24*Math.sin(k/14*Math.PI);for(let j=0;j<6;j++){const a=j*Math.PI/3,b=(j+1)*Math.PI/3;beam([xx+.045*Math.cos(a),yy+.032*Math.sin(a),z],[xx+.045*Math.cos(b),yy+.032*Math.sin(b),z],.008,0x454b48);}}
      }
    });
    // Entry boards lie just above the grey deck and stop on the glass line; a wedge carries them to the 4 m door.
    strip([188.22,-1515.03],[186.44,-1516.28],4.2,.135,'wood');K.hpoly('wood',[[185.23,-1514.56],[187.65,-1518],[182,-1518]],.135);
    for(let f=0;f<3;f++){
      const y=ys[f],top=ys[f+1],h=top-y;
      K.slab(inner,y,{mat:f===0?{tex:'concrete',color:0xd6d0c4,gloss:.5}:f===1?{tex:'darkstone',color:0x4b4b43,gloss:.5}:marble,under:f===1?'wave_exposed_soffit':'ceiling',holes:f?[stairHole]:[],thick:.18});
      K.polyWalls(inner,y,top,{mat:{tex:'glass',color:0xd8e5db},thick:.08,openings:f?[]:[{x:184,z:-1518,w:4,y0:y,y1:y+3.3},{x:138,z:-1533.5,w:31,y0:y,y1:3.55}]});
      // Closely spaced fins and varying opaque spandrels, not a generic glass box.
      for(let edge=0;edge<4;edge++){
        const a=inner[edge],b=inner[(edge+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.82),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;
        const P=(t,yy)=>[a[0]+(b[0]-a[0])*t+nx*.18,yy,a[1]+(b[1]-a[1])*t+nz*.18];
        // The bank elevation has the 22 m waves below, replacing this older
        // one-wave-per-face spandrel while keeping its glazing and entry.
        if(edge===2)continue;
        if(f===0&&edge===3){
          // River elevation: flat, vertical folding glazing, not slanted fins.
          const count=Math.ceil(L/1.05);
          for(let i=0;i<=count;i++)beam(P(i/count,y),P(i/count,3.55),.045,doorFrame);
          for(const h of[y+.045,3.48])beam(P(0,h),P(1,h),.045,doorFrame);
          for(let i=0;i<count;i++){
            const t=(i+.05)/count,u=(i+.95)/count,p=P((i+.5)/count,1.2);
            K.quad(doorGlass,[P(t,y+.09),P(u,y+.09),P(u,3.43),P(t,3.43)],[nx,0,nz]);
            box(p[0]-.03,1.12,p[2],.055,.23,.025,doorFrame);
          }
          K.quad(white,[P(0,3.55),P(1,3.55),P(1,top),P(0,top)],[nx,0,nz]);
          box(137.15,3.65,-1533.5,1.85,.14,31,0xeeeeda);
          for(let z=-1548;z<-1518;z+=3)box(137.15,3.49,z,1.85,.16,.13,0xeeeeda);
          continue;
        }
        for(let i=0;i<n;i++){
          const t=i/n,u=(i+1)/n,p=P(t,y),q=P(u,y),middle=(p[0]+q[0])/2,door=f===0&&edge===2&&middle>181.8&&middle<186.2;
          const wave=t=>Math.sin(t*Math.PI*2+(edge%2)*.7+f*.75),lo=t=>y+.32+(f===0?.65:.25)*(wave(t)+1),hi=t=>top-.65-(wave(t)+1)*.65;
          if(!door)K.quad(white,[P(t,y),P(u,y),P(u,lo(u)),P(t,lo(t))],[nx,0,nz]);
          K.quad(white,[P(t,Math.max(hi(t),door?y+3.35:y)),P(u,Math.max(hi(u),door?y+3.35:y)),P(u,top),P(t,top)],[nx,0,nz]);
          if(!door){
            if(f===0&&(edge===1||edge===3)){beam(P(t,y+.12),P(t,3.4),.027,0x303936);beam(P(t,3.4),P(t,top),.048,white);}
            else beam(P(t,y+.12),P(t,top),.048,white);
          }
          beam(P(t,hi(t)),P(u,hi(u)),.035,0xd6d9d0);
        }
        beam(P(0,top-.04),P(1,top-.04),.07,white);
      }
      // West stair/service aisle leaves a clear landing at BOTH ends of each flight.
      if(f===0){
        // HF_360 shows an open upper gallery inside the cafe volume. Its height
        // and return to the existing stair core are reconstructed, not a 2F cafe.
        K.stairs(157.8,-1523,157.8,-1533.4,{w:2.6,ya:y,yb:3.92,mat:'concrete',rails:true});
        K.slab(rect(156.2,-1535.8,166.3,-1533.4),3.92,{mat:'tile',thick:.16});
        rail([156.2,-1535.8],[156.2,-1533.4],3.92);rail([159.1,-1533.4],[161,-1533.4],3.92);rail([159.1,-1535.8],[161,-1535.8],3.92);
        K.stairs(157.8,-1535.8,157.8,-1545,{w:2.6,ya:3.92,yb:top,mat:'concrete',rails:true});
      }else{K.stairs(157.8,-1523,157.8,-1545,{w:2.6,ya:y,yb:top,mat:{tex:'concrete',color:0xc7c8bb},rails:true});rail([159.4,-1545],[159.4,-1522.6],y);rail([156.2,-1545],[156.2,-1522.6],y);}
      K.slab(rect(156.2,-1523,160,-1520),y,{mat:marble,thick:.16});
      // On the roof the head landing lies in the deck plane: give it the deck finish so the two faces cannot flicker.
      K.slab(rect(156.2,-1547,161,-1545),top,{mat:f===2?{tex:'wood',color:0xbaa58a}:marble,thick:.16});
      K.wall(161,-1546,161,-1525,y,top-.2,{mat:0xd6d6cb,thick:.12,openings:f?[]:[{at:11.4,w:2.4,y0:3.92,y1:6.72}]});
      K.wall(166,-1523,191,-1523,y,top-.2,{mat:f===0?'glass':f===1?0x393b32:0xe7e5da,thick:.12,openings:[{at:12,w:4.4,y0:y,y1:y+3.2},{at:1.8,w:2,y0:y,y1:y+2.6}]});
      const floor=(f+1)+'F',sub=f===0?'스타벅스 · 전시공간':f===1?'마레보 인 웨이브 · 벨라홀':'마레보 인 웨이브 · 루체홀';
      K.zone({name,floor,sub,poly:inner,y0:y,y1:top,priority:5});
      K.zone({name:f===0?'스타벅스 서울웨이브아트센터점':'마레보 인 웨이브',floor,sub:f===0?'카페 · 강변 좌석':f===1?'벨라홀':'루체홀',rect:[166,-1548,191,-1523],y0:y,y1:top,priority:6});
      if(f===0)K.zone({name:'서울웨이브아트센터',floor:'1F',sub:'전시공간',rect:[161.2,-1548,169.2,-1535],y0:y,y1:top,priority:7});
      if(f)sign(f===1?'마레보 인 웨이브 · 벨라홀':'마레보 인 웨이브 · 루체홀',179,y+2.8,-1522.91,9,.55,0,f===1?'#292c26':'#ede9dc',f===1?'#e2cc9b':'#554b35');
      sign('계단 · 승강기',162.5,y+2.1,-1521.5,2.4,.45,0,'#e4e3d6','#4b5346');
    }
    // HF_245/265/305: sculpted white ribbons have two crests over the long face.
    // These are non-collision facade fins; surveyed walking floors remain flat.
    const waveWhite=0xeef0ee,waveAt=x=>1.5*Math.sin((x-141.2)*Math.PI*2/22);
    const bands=[5.9,10.3,14.7],front=-1517.2,back=-1517.9;
    for(let i=0;i<108;i++){
      const x=138+i*.5,xx=x+.5,w0=waveAt(x),w1=waveAt(xx);
      // Ground plinth follows the first undulation without covering the doorway.
      if(xx<=182||x>=186){
        const h0=Math.max(.18,1.2+w0*.55),h1=Math.max(.18,1.2+w1*.55);
        K.quad(waveWhite,[[x,.12,front],[xx,.12,front],[xx,h1,front],[x,h0,front]],[0,0,1]);
        K.quad(waveWhite,[[x,h0,back],[xx,h1,back],[xx,h1,front],[x,h0,front]],[0,1,0]);
      }
      for(const y of bands){
        const low0=y+w0-.7,low1=y+w1-.7,high0=y+w0+.7,high1=y+w1+.7;
        K.quad(waveWhite,[[x,low0,front],[xx,low1,front],[xx,high1,front],[x,high0,front]],[0,0,1]);
        K.quad(waveWhite,[[x,high0,back],[xx,high1,back],[xx,high1,front],[x,high0,front]],[0,1,0]);
        K.quad(waveWhite,[[x,low0,front],[xx,low1,front],[xx,low1,back],[x,low0,back]],[0,-1,0]);
        K.quad(waveWhite,[[xx,low1,back],[x,low0,back],[x,high0,back],[xx,high1,back]],[0,0,-1]);
      }
      // Deep thin fins fill only the clear glazed openings between ribbons.
      const levels=[[Math.max(.18,1.2+w0*.55),bands[0]+w0-.7],[bands[0]+w0+.7,bands[1]+w0-.7],[bands[1]+w0+.7,bands[2]+w0-.7]];
      for(let f=0;f<levels.length;f++){
        const [lo,hi]=levels[f];if(f===0&&x>181.9&&x<186.1)continue;
        box(x,lo,-1517.55,.075,hi-lo,.7,waveWhite);
      }
    }
    K.slab(inner,ys[3],{mat:{tex:'wood',color:0xbaa58a},holes:[stairHole,roofLight],thick:.18});
    // The exhibition partition belongs beneath the west gallery. Its previous
    // full-height position inside the cafe concealed the observed left mezzanine.
    K.wall(166.15,-1548,166.15,-1534,ys[0],3.74,{mat:0xe1ddcf,thick:.16,openings:[{at:10,w:2,y0:ys[0],y1:3.74}]});
    K.wall(166.3,-1537,185.4,-1537,ys[0],3.74,{mat:'wave_light_wood',thick:.16});
    const gallery=[[161.2,-1548],[191,-1548],[191,-1537],[173,-1537],[173,-1526.2],[166,-1526.2],[166,-1519.35],[161.2,-1519.35]];
    K.slab(gallery,3.92,{mat:terrazzo,under:0xe5e7e2,thick:.16});
    rail([173,-1537],[191,-1537],3.92);rail([173,-1537],[173,-1526.2],3.92);
    rail([173,-1526.2],[166,-1526.2],3.92);rail([166,-1526.2],[166,-1523],3.92);
    rail([166,-1523],[166,-1519.35],3.92);rail([166,-1519.35],[161.2,-1519.35],3.92);rail([161.2,-1519.35],[161.2,-1525],3.92);
    rail([161.2,-1546],[161.2,-1548],3.92);rail([161.2,-1548],[191,-1548],3.92);rail([191,-1548],[191,-1537],3.92);
    for(const [a,b]of[[[173,-1537],[173,-1526.2]],[[173,-1526.2],[166,-1526.2]]])K.wall(...a,...b,4.02,4.94,{mat:'glass',thick:.025,solid:false});
    K.zone({name:'스타벅스 서울웨이브아트센터점',floor:'1M',sub:'카페 중층 좌석',poly:gallery,y0:3.92,y1:6.74,priority:10});
    for(let i=0;i<inner.length;i++)rail(inner[i],inner[(i+1)%4],ys[3]);
    // The terrace is around, rather than across, Luce's shallow glazed roof.
    for(let i=0;i<roofLight.length;i++)rail(roofLight[i],roofLight[(i+1)%4],ys[3]);
    rail([156.2,-1545],[156.2,-1522.6],ys[3]);rail([156.2,-1522.6],[159.4,-1522.6],ys[3]);rail([159.4,-1522.6],[159.4,-1545],ys[3]);
    for(let iz=0;iz<6;iz++)for(const side of[-1,1]){
      const z0=-1548+iz*4,z1=z0+4,x0=178.5,x1=178.5+side*12.4;
      K.quad({tex:'glass',color:0xb9cfc8},[[x0,ys[3]-.24,z0],[x1,ys[3]-.96,z0],[x1,ys[3]-.96,z1],[x0,ys[3]-.24,z1]],[0,1,0]);
      beam([x0,ys[3]-.22,z0],[x1,ys[3]-.94,z0],.07,bronze);
    }
    const waveFloors=ys.map((y,i)=>({label:i<3?(i+1)+'F':'옥상',y,name:['스타벅스 · 전시공간','마레보 인 웨이브 · 벨라홀','마레보 인 웨이브 · 루체홀','옥상 테라스'][i]}));
    waveFloors.splice(1,0,{label:'1M',y:3.92,name:'스타벅스 중층 좌석'});
    // The old exposed lift looked like the nonexistent 2×3m grey standee in
    // the entrance frame. Keep accessible service in the rear gallery aisle.
    K.elevator({name:'서울웨이브아트센터 승강기',x:164,z:-1540.4,w:2.2,d:2.2,rotY:Math.PI,floors:waveFloors});
    K.zone({name,floor:'옥상',sub:'한강 전망 테라스',poly:inner,y0:ys[3],y1:ys[3]+4,priority:5});
    sign('MAREVO IN WAVE',182.1,14.7+waveAt(182.1),-1517.14,15.5,1.05,0,null,'#246572');
    sign('서울웨이브아트센터',182.1,14.07+waveAt(182.1),-1517.12,5,.35,0,null,'#246572');
    sign('STARBUCKS',178,3.92,-1517.65,8,.72,0,'#eeeede','#205e48');
    // Text-only round brand marker at the observed middle white spandrel.
    const brandX=151.5,brandY=5.9+waveAt(brandX);
    for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;K.quad(0x26634c,[[brandX,brandY,-1517.13],[brandX+Math.cos(a)*.75,brandY+Math.sin(a)*.75,-1517.13],[brandX+Math.cos(b)*.75,brandY+Math.sin(b)*.75,-1517.13],[brandX,brandY,-1517.13]],[0,0,1]);}
    sign('스타벅스',brandX,brandY,-1517.1,1.2,.28,0,null,'#f0eee1');
    worldK.sign(['서울웨이브아트센터','스타벅스 · 마레보 인 웨이브'],{x:235,y:1.8,z:-1473.5,w:4.8,h:.85,rotY:.7,bg:'#214a45',fg:'#ffffff',twoSided:true});
    // 2025 entrance frame: pale slatted timber fascia, dark shop glazing, then
    // speckled cafe paving beyond the light tiled public vestibule.
    K.hpoly(terrazzo,rect(166.3,-1548.8,191.8,-1523.1),.126);
    box(178.5,3.43,-1522.91,25,1.22,.13,{tex:'wood',color:0xc9a781});
    for(let x=166.2;x<191;x+=.22)box(x,3.43,-1522.82,.035,1.22,.035,0xb59978);
    sign('STARBUCKS',178,4.04,-1522.75,8,.67,0,null,'#f6f4e9');
    for(const x of[166,169.1,172,175.7,180.3,184,188,191])box(x,.12,-1523,.07,3.3,.10,0x252c2b);
    box(178.5,3.33,-1523,25,.09,.1,0x252c2b);
    for(let z=-1541;z<=-1525;z+=1.5){box(191.93,.12,z,.1,4.48,.065,0x2c3331);box(191.85,1.1,z+.045,.06,.24,.03,0x313b37);}
    for(const y of[.2,3.9,4.57])box(191.93,y,-1533,.1,.09,17,0x2c3331);
    // White walls, arched display recesses and varied window tables follow wave_04.
    K.detail({name:'서울웨이브 1F 스타벅스와 전시',floor:'1F',poly:inner,y0:ys[0],y1:ys[1]},()=>{
      const y=ys[0];
      // The round merchandise island stays east of the through aisle x=178.
      K.cyl({x:182,y,z:-1528.2,r:1.35,h:.78,mat:{tex:'wood',color:0xa17d54},seg:24});
      K.cyl({x:182,y:y+.035,z:-1528.2,r:1.38,h:.06,mat:{tex:'emit',color:0xffe7b2},seg:24});
      K.cyl({x:182,y:y+.78,z:-1528.2,r:1.4,h:.06,mat:0xd3b693,seg:24});
      for(let i=0;i<16;i++){const a=i*Math.PI/8,xx=182+Math.cos(a)*.9,zz=-1528.2+Math.sin(a)*.9;box(xx,y+.84,zz,.28,.2+(i%3)*.16,.23,[0xc4bfaf,0xa8b9ba,0xddd1b5,0x605e6a][i%4]);}
      // Tiered seasonal boxes and taller tumbler shelves behind the round table.
      for(let row=0;row<3;row++)for(let col=0;col<6;col++)box(181.15+col*.33,y+.86+row*.22,-1528.8-row*.1,.29,.19,.34,[0xb5a1bb,0xd9b9cb,0xe7c962,0xdfd5bc][(row+col)%4]);
      for(const x of[184.3,185.5]){box(x,y,-1529.6,1.04,1.7,.5,0x3d4039);for(let row=0;row<4;row++){box(x,y+.27+row*.38,-1529.28,1,.045,.5,'wood');for(let col=0;col<4;col++)K.cyl({x:x-.36+col*.24,y:y+.3+row*.38,z:-1529.25,r:.075,h:.24+(col%2)*.06,mat:[0xd7ccad,0xa1b2ad,0xd9c4d4][col%3],seg:8});}}
      // Near seating wall and the photographed whale relief close the first
      // room at twelve metres; a 6m east aisle still reaches the retained cafe.
      for(const x of[169.5,174,179.5,183]){
        box(x,y,-1536.42,3.1,.44,.62,{tex:'wood',color:0x8f795c});box(x,y+.44,-1536.65,3.1,.58,.12,0x82715c);
        table(x,y,-1535.35);chair(x,y,-1534.45,Math.PI,0x6d6c53);
      }
      K.dome({x:179,y:2.12,z:-1536.85,rx:1.3,ry:.52,rz:.12,mat:0x414f4b,seg:18,rings:7,hemi:false});
      K.quad(0x414f4b,[[177.9,2.25,-1536.7],[177.25,2.88,-1536.7],[177.18,2.18,-1536.7],[177.9,2.05,-1536.7]],[0,0,1]);
      K.quad(0x414f4b,[[177.9,2.25,-1536.7],[177.18,1.8,-1536.7],[177.25,2.4,-1536.7],[177.9,2.05,-1536.7]],[0,0,1]);
      // Dense exposed white I-beams and round ducts match the white ceiling.
      for(let z=-1536;z<-1523;z+=3){
        for(const yy of[6.39,6.69])box(178,yy,z,25,.06,.24,0xe9eae6);
        box(178,6.45,z,25,.24,.07,0xe9eae6);
      }
      for(const x of[170,176,182,188]){
        for(const yy of[6.24,6.54])box(x,yy,-1530,.24,.055,13,0xe9eae6);
        box(x,6.29,-1530,.07,.25,13,0xe9eae6);
      }
      for(const x of[173.25,174.6,186.5])for(let i=0;i<16;i++){
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        K.quad(ductMat,[[x+.24*Math.cos(a),5.8+.24*Math.sin(a),-1537],[x+.24*Math.cos(a),5.8+.24*Math.sin(a),-1523.5],[x+.24*Math.cos(b),5.8+.24*Math.sin(b),-1523.5],[x+.24*Math.cos(b),5.8+.24*Math.sin(b),-1537]],[Math.cos(a),Math.sin(a),0]);
      }
      // Four round downlights per bay hang just below the white beam underside.
      for(let z=-1536;z<-1523;z+=3)for(const x of[170.8,176.8,182.8,188.8]){
        K.cyl({x,y:6.29,z,r:.095,h:.1,mat:0x737d79,seg:12});
        K.cyl({x,y:6.275,z,r:.06,h:.02,mat:{tex:'emit',color:0xffefd9},seg:12});
      }
      // HF_360: pale wood and small warm branching wall lights, dark whale retained.
      for(const x of[168.2,172.4,176.3,183.8]){
        beam([x,1.6,-1536.89],[x,2.85,-1536.89],.012,0xc7aa78);
        for(let j=0;j<5;j++){
          const xx=x+(j%2?-.22:.24),yy=1.85+j*.22;
          beam([x,yy-.12,-1536.87],[xx,yy+.12,-1536.87],.012,0xc7aa78);
          K.dome({x:xx,y:yy+.12,z:-1536.84,rx:.075,ry:.075,rz:.045,mat:{tex:'emit',color:0xffd39a},seg:8,rings:4,hemi:false});
        }
      }
      for(const x of[171,179,187]){box(x,6.49,-1533,.14,.14,18,0xe1e5e0);for(const z of[-1539,-1533,-1527]){box(x,6.46,z,.22,.055,.22,0x636d68);box(x,6.44,z,.14,.025,.14,'emit');}}
      for(const z of[-1540,-1534,-1527]){box(178,6.38,z,25,.28,.18,0xb9c9c7);beam([166,6.28,z+.3],[191,6.28,z+.3],.055,0xd4dcd6);}
      for(const x of[170.2,173.8,181.3,187.5]){beam([x,6.48,-1541],[x,6.48,-1524],.07,0xb6c3bd);for(const z of[-1537,-1530]){beam([x,6.45,z],[x,6.12,z],.016,0x525c56);K.cyl({x,y:6.02,z,r:.11,h:.14,mat:0x7f8172,seg:10});box(x,6.005,z,.16,.025,.16,{tex:'emit',color:0xffdda3});}}
      for(const x of[173,180]){box(x,y,-1541.05,3.6,.45,.65,{tex:'wood',color:0x9b7954});box(x,y+.45,-1541.3,3.6,.65,.12,0x846b50);}
      for(let i=0;i<3;i++){box(161.4,y+.7,-1545+i*3.2,.12,1.8,2.1,0xd5d0bf);box(161.48,y+.8,-1545+i*3.2,.06,1.6,1.8,[0x879f9d,0xc6ac8e,0x8f927c][i]);}
      sign('전시공간',164,y+3.25,-1535.3,3,.5,0,'#eeede3','#4c6259');
      box(187,y,-1544.5,6.7,1.05,1.3,{tex:'wood',color:0x9b7d59},true);box(187,y+1.05,-1544.5,6.8,.09,1.4,{color:0xd9d7c9,gloss:.5});
      for(let i=0;i<2;i++){box(185+i*2.1,y+1.14,-1544.5,1.2,.55,.65,0x313d39);for(const dx of[-.35,.35])K.cyl({x:185+i*2.1+dx,y:y+1.1,z:-1543.8,r:.09,h:.18,mat:C.white,seg:10});}
      sign('주문 · 픽업',187,y+2.4,-1545.3,4.2,.55,0,'#254d3e','#f3eedb');
      for(const [x,z]of[[173,-1544],[175,-1538],[183,-1538],[189,-1532],[172,-1530]]){table(x,y,z);chair(x-1,y,z,Math.PI/2,0xb8b399);chair(x+1,y,z,-Math.PI/2,0x34534a);}
      // River-facing timber bar and arched white wall frames.
      box(176,y+.98,-1548.2,9,.1,.5,'wood');for(let x=172;x<=180;x+=2)chair(x,y+.18,-1547.2,Math.PI,0xa98e61);
      for(const z of[-1537,-1531]){
        for(const dz of[-1.05,1.05])beam([191.65,y,z+dz],[191.65,y+2.5,z+dz],.065,C.white);
        for(let j=0;j<18;j++){const a=j*Math.PI/18,b=(j+1)*Math.PI/18;beam([191.65,y+2.5+Math.sin(a),z+Math.cos(a)],[191.65,y+2.5+Math.sin(b),z+Math.cos(b)],.065,C.white);}
      }
      for(const x of[169,177,185])for(const z of[-1543,-1535,-1527])box(x,6.61,z,1.3,.045,.3,{tex:'emit',color:0xffefd2});
      K.person(186,.12,-1545.8,{shirt:0x244c39,pants:0x353c33});K.person(174.1,.12,-1538,{sit:true,shirt:0xc2bca3,pants:0x4d5147});
      for(const[x,z,a,sit,col]of[[188.5,-1545.7,.2,false,0x315e46],[185.7,-1542.3,3.1,false,0xe0d2bd],[186.3,-1540.9,3,false,0x8c7464],[181,-1526.8,2,false,0xc1a5a2],[183.9,-1527.6,1.2,false,0x657b79],[174,-1544,1.5,true,0xd8cdb7],[182,-1538,4.7,true,0x717b8b],[188,-1532,1.5,true,0xafa585],[173,-1530,4.7,true,0xd3ba9f],[176,-1547.1,3.1,true,0x7e8e85],[178.2,-1547.1,3.1,true,0xafa0a4],[180,-1534.8,.7,false,0xada38e]]){
        K.person(x,y,z,{rotY:a,sit,shirt:col,pants:0x3e4443});if(!sit&&x<186)box(x+.24,y+.55,z,.19,.3,.1,0xc8b18b,false,a);
      }
      for(const x of[175.7,176.25]){
        box(x,.12,-1522.7,.33,.035,.4,0xe7bb2a);beam([x-.16,.16,-1522.9],[x-.16,.68,-1522.7],.028,0xe7bb2a);beam([x+.16,.16,-1522.9],[x+.16,.68,-1522.7],.028,0xe7bb2a);
        sign(['주의','미끄럼'],x,.45,-1522.65,.33,.35,0,'#edc43b','#34352d');
      }
      sign('←',175.8,1.35,-1522.93,.22,.19,0,'#307b58','#ffffff');
      for(const[x,z,a,col]of[[171,-1530,1.57,0xbca891],[183.9,-1536.3,0,0x6b7a73]])K.person(x,y,z,{rotY:a,sit:true,shirt:col,pants:0x404843});
      const standYaw=Math.atan2(7.6,1.7),stand=frame(175.2,-1522,standYaw);
      box(175.2,.12,-1522,.6,1.7,.055,0xf0f1ec,false,standYaw);
      const sf=stand(0,.034);sign(['스타벅스','매장 안내'],sf[0],.86,sf[1],.5,.4,standYaw,'#f0f1ec','#266447');
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,b=(i+1)*Math.PI/12,p=stand(.175*Math.cos(a),.036),q=stand(.175*Math.cos(b),.036);
        K.quad(0x266447,[[sf[0],1.4,sf[1]],[p[0],1.4+.175*Math.sin(a),p[1]],[q[0],1.4+.175*Math.sin(b),q[1]],[sf[0],1.4,sf[1]]],[Math.sin(standYaw),0,Math.cos(standYaw)]);
      }
    });
    K.detail({name:'스타벅스 중층 좌석',floor:'1M',poly:gallery,y0:3.92,y1:6.74},()=>{
      for(const x of[172,178,184,189]){table(x,3.92,-1546.25);chair(x-.95,3.92,-1546.25,Math.PI/2,0x968166);chair(x+.95,3.92,-1546.25,-Math.PI/2,0x968166);}
      for(const[x,a,col]of[[171.05,1.57,0xb7a38c],[178.95,4.71,0xa8aaa1],[183.05,1.57,0x7b8c89],[189.95,4.71,0xd0b8a3]])K.person(x,3.92,-1546.25,{rotY:a,sit:true,shirt:col,pants:0x434a45});
    });
    function floral(x,y,z,tall=false){
      if(tall){box(x,y,z,.75,.8,.75,{color:0xe3e1d5,gloss:.5});for(const dx of[-.18,.18])beam([x+dx,y+.75,z],[x+dx*.8,y+2.3,z],.035,0x899379);}
      for(let j=0;j<(tall?15:8);j++){const a=j*2.4,rr=tall?.7:.48,yy=y+(tall?1.3:.22)+(j%5)*.18;K.dome({x:x+Math.cos(a)*rr*(.5+(j%3)*.23),y:yy,z:z+Math.sin(a)*rr,rx:tall?.38:.25,ry:.25,rz:.28,mat:j%6===0?0xd7a99d:j%3===0?0x71845b:0xf1eee0,seg:6,rings:3,hemi:false});}
    }
    function weddingChair(x,y,z,bella){
      box(x,y+.43,z,.58,.08,.56,0xeee9db);for(const dx of[-.23,.23])for(const dz of[-.2,.2])beam([x+dx,y,z+dz],[x+dx,y+.46,z+dz],.027,bronze);
      for(let j=0;j<12;j++){const a=j*Math.PI/6,b=(j+1)*Math.PI/6;beam([x+Math.cos(a)*.28,y+.85+Math.sin(a)*.34,z+.25],[x+Math.cos(b)*.28,y+.85+Math.sin(b)*.34,z+.25],.026,bronze);}
      if(bella)K.dome({x,y:y+.85,z:z+.25,rx:.255,ry:.31,rz:.045,mat:0xeae5d4,seg:10,rings:5,hemi:false});
      else for(const dx of[-.1,.1])beam([x,y+.58,z+.25],[x+dx,y+1.09,z+.25],.018,bronze);
    }
    function crystal(x,y,z,r=.8,drop=1){
      for(let j=0;j<12;j++){const a=j*Math.PI/6,b=(j+1)*Math.PI/6,xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;beam([xx,y,zz],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],.018,gold);beam([xx,y,zz],[xx,y-drop*(.5+(j%4)*.12),zz],.008,0xd8d8bd);for(let k=1;k<=3;k++)K.dome({x:xx,y:y-k*drop/4,z:zz,rx:.035,ry:.09,rz:.035,mat:{tex:'emit',color:0xfff3cf},seg:4,rings:2,hemi:false});}
    }
    for(let f=1;f<=2;f++)K.detail({name:f===1?'마레보 벨라홀':'마레보 루체홀',floor:(f+1)+'F',poly:inner,y0:ys[f],y1:ys[f+1]},()=>{
      const y=ys[f],top=ys[f+1],bella=f===1,aisle=rect(176.3,-1544,179.7,-1524);
      K.hpoly(bella?{tex:'carpet',color:0x38392e}:{tex:'carpet',color:0x33413f},rect(166.1,-1548,191.8,-1523.1),y+.012);
      K.slab(aisle,y+.18,{mat:marble,thick:.18,ceil:false});box(178,y,-1545.3,9,.18,2.2,marble);
      // Rounded aisle toe and narrow brass edging, as photographed in Bella.
      if(bella){K.cyl({x:178,y,z:-1524,r:1.7,h:.18,mat:marble,seg:32});for(let j=0;j<20;j++){const a=j*Math.PI/20,b=(j+1)*Math.PI/20;beam([178+Math.cos(a)*1.7,y+.14,-1524+Math.sin(a)*1.7],[178+Math.cos(b)*1.7,y+.14,-1524+Math.sin(b)*1.7],.025,bronze);}}
      for(let row=0;row<8;row++)for(const x of[168,169.6,171.2,172.8,183.2,184.8,186.4,188])weddingChair(x,y,-1526.5-row*2.1,bella);
      for(const x of[175.4,180.6])for(let j=0;j<10;j++)floral(x,y,-1525.5-j*1.9,j===0||j===5);
      for(const x of[174.1,181.9])floral(x,y,-1545.6,true);
      box(178,y+.18,-1545.5,1.15,.93,.65,{color:0xe7dfca,gloss:.5});floral(178,y+1.05,-1545.5);
      if(bella){
        K.hpoly(black,rect(166,-1548,191,-1523),top-.22,false);
        // Scalloped dark ceiling and a long cascading crystal spine.
        for(const x of[169,187])for(let j=0;j<32;j++){const a=j*Math.PI/16,b=(j+1)*Math.PI/16;beam([x+Math.cos(a)*3.1,top-.48,-1535.5+Math.sin(a)*12],[x+Math.cos(b)*3.1,top-.48,-1535.5+Math.sin(b)*12],.04,{tex:'emit',color:0xdfded8});}
        for(let j=0;j<9;j++){const zz=-1526-j*2;crystal(178,top-.4,zz,.85,1.15+(j%3)*.18);}
        K.wall(166.2,-1547.8,191,-1547.8,y,top-.3,{thick:.08,mat:0xe5e4dc,solid:false});
        for(let x=167;x<191;x+=1)beam([x,y+.25,-1547.65],[x,y+4.5,-1547.65],.012,0xc1c4b9);
      }else{
        // Bright shallow roof, bronze grid and hanging chandeliers from Luce photo.
        for(let iz=0;iz<6;iz++)for(const side of[-1,1]){
          const z0=-1548+iz*4,z1=z0+4,x0=178.5,x1=178.5+side*12.4;
          K.quad({tex:'emit',color:0xf2f0e3},[[x0,top-.28,z0],[x1,top-1,z0],[x1,top-1,z1],[x0,top-.28,z1]],[0,-1,0]);
          beam([x0,top-.32,z0],[x1,top-1.04,z0],.09,bronze);
          for(let j=1;j<5;j++){const xx=x0+(x1-x0)*j/5,hh=top-.32-.72*j/5;beam([xx,hh,z0],[xx,hh,z1],.055,bronze);}
        }
        beam([178.5,top-.32,-1548],[178.5,top-.32,-1524],.12,bronze);
        for(const x of[169,174,183,188])for(const z of[-1528,-1536,-1543])crystal(x,top-.95,z,.7,.65);
        for(const x of[166.3,191.6])for(let j=0;j<6;j++){const z=-1545.5+j*3.7;box(x,y+.3,z,.07,3.3,3.2,0x486040);for(const dz of[-1.6,1.6])beam([x,y+.2,z+dz],[x,y+3.7,z+dz],.04,bronze);beam([x,y+2,z-1.6],[x,y+2,z+1.6],.04,bronze);}
        for(const dx of[-1.5,1.5])beam([178+dx,y+.2,-1547.1],[178+dx,y+3.1,-1547.1],.065,bronze);
        beam([176.5,y+3.1,-1547.1],[178,y+4.2,-1547.1],.065,bronze);beam([178,y+4.2,-1547.1],[179.5,y+3.1,-1547.1],.065,bronze);
      }
      for(const x of[172.5,187])box(x,y,-1522.5,2.4,.83,.6,{color:0xd2c6a9,gloss:.5},true);
      K.person(171,y,-1521.3,{shirt:bella?0xa8b8bb:0xd3b5a5,pants:0x37433d});
    });
    K.detail({name:'서울웨이브 옥상 전망 테라스',floor:'옥상',poly:inner,y0:ys[3],y1:ys[3]+4},()=>{
      for(const x of[171,178,186]){table(x,ys[3],-1520.6);chair(x-1,ys[3],-1520.6,Math.PI/2,0xc9c9ab);chair(x+1,ys[3],-1520.6,-Math.PI/2,0xc9c9ab);}
      for(const z of[-1530,-1538]){bench(163,z,Math.PI/2,ys[3]);box(163,ys[3],z-2,1,.55,1,0xc4c5ae,true);K.dome({x:163,y:ys[3]+.5,z:z-2,rx:.7,ry:.6,rz:.7,mat:0x718551,seg:8,rings:4});}
      sign('한강 전망 테라스',180,ys[3]+1.5,-1518.2,5,.55,0,'#e8e2cf','#4d6254');
    });
    spawn('서울웨이브 · 스타벅스',184,.12,-1520,0);
    spawn('스타벅스 · 중층 좌석',174,3.92,-1543,180);
    spawn('마레보 인 웨이브 · 벨라홀',178,6.92,-1521.4,0);
    spawn('마레보 인 웨이브 · 루체홀',178,11.32,-1521.4,0);
    spawn('서울웨이브 · 옥상 전망',165,15.72,-1526,0);
    // ---- second-round fit-out ----
    // Entrance: glazed canopy on a steel frame over the 4 m door, door frames, mat well, a menu stand.
    for(const x of[181.6,186.4]){box(x,.12,-1515.6,.12,3.25,.12,0x2c3331,true);beam([x,3.35,-1515.6],[x,3.5,-1517.85],.05,0x2c3331);}
    beam([181.6,3.36,-1515.6],[186.4,3.36,-1515.6],.05,0x2c3331);
    K.quad({tex:'glass',color:0xb9cfc8},[[181.4,3.42,-1515.4],[186.6,3.42,-1515.4],[186.6,3.56,-1517.9],[181.4,3.56,-1517.9]],[0,1,0]);
    for(const x of[182,184,186]){box(x,.12,-1517.95,.07,3.25,.1,0x252c2b);}box(184,3.3,-1517.95,4.1,.09,.1,0x252c2b);
    box(184,.125,-1516.9,3.2,.012,1.3,0x3a3f3d);sign(['서울웨이브아트센터','1F 스타벅스 · 전시 / 2F·3F 마레보 인 웨이브'],184,2.9,-1515.52,3.6,.42,0,'#2c3331','#f1eee3');
    // Roof plant behind a louvred screen at the west end (solid, clear of the terrace seats and the stair).
    for(const z of[-1546,-1542.2,-1538.4]){box(143,ys[3],z,2.4,1.5,2.6,0xb9c0bd,true);box(143,ys[3]+1.5,z,2.5,.08,2.7,0x8d9693);K.cyl({x:143,y:ys[3]+1.58,z,r:.8,h:.12,mat:0x5c6664,seg:12});}
    for(let z=-1548;z<-1536.5;z+=.5)box(146.2,ys[3]+.2+((z*2)%2?0:0),z+.25,.06,1.8,.42,0xd9dcd6);
    box(146.2,ys[3],-1542.3,.1,.2,11.6,0x8d9693);K.phys.addWall?.(...wp(146.2,-1548),...wp(146.2,-1536.6),ys[3],ys[3]+2,.06,'jamwon_hangang');
    K.detail({name:'서울웨이브 1F 카페 집기',floor:'1F',poly:inner,y0:ys[0],y1:ys[1]},()=>{
      const y=ys[0];
      // Back bar: espresso machines, grinders, menu boards over the bar, pastry case, hand-off plane.
      box(187,y,-1547.3,7.4,.95,.6,{tex:'wood',color:0x8a6d4c},true);box(187,y+.95,-1547.3,7.5,.04,.66,{color:0x2f3331,gloss:.5});
      for(const x of[184.6,186.3]){box(x,y+.99,-1547.3,.8,.5,.5,0xc9cdc9);box(x,y+1.49,-1547.3,.7,.08,.4,0x2b2f2e);}
      for(const x of[188.2,188.8,189.4])K.cyl({x,y:y+.99,z:-1547.3,r:.1,h:.42,mat:0x3a3f3d,seg:8});
      for(let i=0;i<3;i++)sign([['에스프레소','아메리카노 · 라떼'],['브루드 · 티','콜드 브루'],['푸드 · 케이크','샌드위치']][i],184.7+i*2.3,y+2.75,-1547.86,2.1,.7,0,'#1f2a25','#f3eedb');
      box(183,y,-1543.6,1.5,.95,.75,{tex:'wood',color:0x9b7d59},true);K.quad({tex:'glass',color:0xd8e5db},[[182.25,y+.95,-1543.2],[183.75,y+.95,-1543.2],[183.75,y+1.45,-1543.3],[182.25,y+1.45,-1543.3]],[0,0,1]);
      for(let i=0;i<5;i++)box(182.45+i*.27,y+.97,-1543.6,.2,.1+(i%2)*.05,.3,[0xd9b27a,0xb9794f,0xead9b8,0x8a5a3a,0xe6c9a0][i]);
      box(190.4,y,-1541.2,.6,.95,1.6,{tex:'wood',color:0x9b7d59},true);for(const dz of[-.5,0,.5])K.cyl({x:190.4,y:y+.95,z:-1541.2+dz,r:.07,h:.2,mat:0xd9dcd6,seg:8});sign('컨디먼트 바',190.05,y+1.5,-1541.2,1.1,.2,-Math.PI/2,'#f1eee3','#2c3331');
      for(const x of[185.2,187,188.8])FN.pendant(x,6.2,-1544.2,1.6,0x2c3331,.24);
      for(const[x,z]of[[181,-1528.2],[183,-1528.2],[182,-1527.2],[182,-1529.2]])FN.pendant(x,6.2,z,2.2,0xb5944c,.16);
      for(const[x,z]of[[166.9,-1524],[190.9,-1524.2],[166.9,-1536.2],[190.6,-1547.4]])FN.plant(x,y,z,1.7);
      // Soft seats by the river glazing and a long communal table.
      FN.sofa(169.2,y,-1529.5,2.2,Math.PI/2,0x5f6f68);FN.sofa(169.2,y,-1526,2.2,Math.PI/2,0x8a7b63);FN.tableRound(171,y,-1527.8,.45);
      FN.tableRect(178.5,y,-1531.5,3.2,.9,0,{tex:'wood',color:0xb99b72});for(const dx of[-1.1,0,1.1]){FN.stool(178.5+dx,y,-1530.6);FN.stool(178.5+dx,y,-1532.4);}
      for(const[x,z]of[[188.6,-1527],[188.6,-1529.6]]){FN.tableRound(x,y,z,.36);FN.chair(x-.7,y,z,-Math.PI/2,0x34534a);FN.chair(x+.7,y,z,Math.PI/2,0xb8b399);}
      // Queue rope at the order point.
      for(const x of[183.4,185.2,187]){K.cyl({x,y,z:-1542,r:.16,h:.02,mat:0x2b2f2e,seg:8});K.cyl({x,y,z:-1542,r:.02,h:.95,mat:0xb5944c,seg:6});}
      beam([183.4,y+.9,-1542],[187,y+.9,-1542],.015,0x6a2f2f);
    });
    K.detail({name:'서울웨이브 홀 연단과 포토월',floor:'2F',poly:inner,y0:ys[1],y1:ys[3]},()=>{
      for(const f of[1,2]){const y=ys[f];
        // Reception desk and photo wall in the foyer strip north of the hall wall; ceremony dais with a lectern in the hall.
        FN.counter(184,y,-1520.6,2.6,.6,0,{color:f===1?0x2c2c28:0xece6d6,gloss:.5},{color:0xb5944c,gloss:.5},1);sign(f===1?'벨라홀 접수':'루체홀 접수',184,y+1.25,-1520.28,1.4,.22,0,'#b5944c','#1f1f1c');
        box(170.5,y,-1519.2,3.6,2.4,.12,f===1?0x23241f:0xe9e4d6,true);sign(['MAREVO IN WAVE',f===1?'BELLA HALL':'LUCE HALL'],170.5,y+1.45,-1519.26,3,.8,Math.PI,f===1?'#23241f':'#e9e4d6',f===1?'#d9c08a':'#6a5a35');
        FN.plant(173.2,y,-1519.6,1.8);FN.plant(167.8,y,-1519.6,1.8);
        box(178,y+.18,-1546.6,5.2,.16,1.6,{tex:'marble',color:0xf1f0e6,gloss:.7});box(180.2,y+.34,-1546.6,.5,1.05,.4,{tex:'wood',color:0x8a6d4c});box(180.2,y+1.39,-1546.6,.6,.04,.5,{tex:'wood',color:0x8a6d4c});
        for(const x of[166.9,190.9])for(const z of[-1527,-1541])FN.plant(x,y,z,1.9);
      }
    });
    // HF_400: the downriver south-bank point and lattice pylon are visible
    // left of centre. This landmark is reconstructed here, not in city.js.
    const point=[[-271,-1014],[-258,-1055],[-242,-1090],[-218,-1097],[-197,-1085],[-210,-1060],[-244,-1023]];
    // Unlit silhouettes: darken them at night with the rest of the park.
    const hazeNight=[[0x5f6663,0x1c2022],[0x5d6b4c,0x060906],[0x53654a,0x050805],[0x636b57,0x0a0b09]].map(([day,night])=>[new THREE.MeshBasicMaterial({color:day,fog:false}),day,night]);
    const pylonHaze=worldK.material('wave_pylon_haze',hazeNight[0][0]);
    const pointHaze=worldK.material('wave_point_haze',hazeNight[1][0]);
    const poplarHaze=worldK.material('wave_poplar_haze',hazeNight[2][0]);
    const trunkHaze=worldK.material('wave_point_trunk_haze',hazeNight[3][0]);
    worldK.onNight(on=>{for(const[m,day,night]of hazeNight)m.color.setHex(on?night:day);});
    worldK.prism(point,-1.5,.08,{mat:pointHaze,solid:false});
    function strut(a,b,r=.065){
      const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const n=new THREE.Vector3(-v.z,0,v.x);if(n.lengthSq()<.001)n.set(1,0,0);n.normalize().multiplyScalar(r);
      const m=new THREE.Vector3().crossVectors(v,n).normalize().multiplyScalar(r);
      const p=(q,s,t)=>[q[0]+s*n.x+t*m.x,q[1]+s*n.y+t*m.y,q[2]+s*n.z+t*m.z];
      for(const s of[-1,1]){worldK.quad(pylonHaze,[p(a,s,-1),p(b,s,-1),p(b,s,1),p(a,s,1)],[n.x*s,n.y*s,n.z*s]);worldK.quad(pylonHaze,[p(a,-1,s),p(a,1,s),p(b,1,s),p(b,-1,s)],[m.x*s,m.y*s,m.z*s]);}
    }
    const px=-229,pz=-1080,P=(h,u,v)=>[px+u*(4.3-h*.059),h,pz+v*(4.3-h*.059)];
    for(let j=0;j<10;j++){const h=j*6.5,hh=(j+1)*6.5;
      for(const u of[-1,1])for(const v of[-1,1])strut(P(h,u,v),P(hh,u,v),.15);
      for(const side of[-1,1])for(const axis of[0,1]){
        const a=axis?P(h,side,-1):P(h,-1,side),b=axis?P(h,side,1):P(h,1,side),c=axis?P(hh,side,-1):P(hh,-1,side),d=axis?P(hh,side,1):P(hh,1,side);
        strut(a,d,.06);strut(b,c,.06);strut(a,b,.06);
      }
    }
    for(const h of[41,49,57]){strut([px-7,h,pz],[px+7,h,pz],.12);strut([px-7,h,pz],[px,h+3,pz],.06);strut([px+7,h,pz],[px,h+3,pz],.06);}
    for(const[x,z,h]of[[-242,-1054,19],[-233,-1058,22],[-222,-1053,21],[-215,-1050,18],[-251,-1043,15]]){
      worldK.cyl({x,y:.08,z,r:.22,h,mat:trunkHaze,seg:8});
      for(let j=0;j<4;j++)worldK.dome({x:x+Math.sin(j*2+x)*.7,y:h*.45+j*2.1,z:z+Math.cos(j*3)*.7,rx:1.7,ry:3.2,rz:1.65,mat:poplarHaze,seg:10,rings:6,hemi:false});
    }
  }
}
export function marina(K,J){
  const {C,rect,box,sign,slab,zone,spawn,frame,mix,band,strip,paint,beam,rod,rail,reserved,len}=J;
  // Cross pontoon and five finger berths (positions as before). Decks, rails and the berth-side guard are kept;
  // floats, piles, cleats, pedestals and the boats are rebuilt.
  const pier=rect(215,-1621,274,-1617),deck={tex:'wood',color:0xbfb096,scale:[2,2]};slab(pier,.12,deck);
  strip([257.93,-1582.5],[251,-1619],3.2,.12,deck);
  rail([215,-1617],[249.4,-1617],.12);rail([252.6,-1617],[274,-1617],.12);
  // The bed is 2.1 m down with no way back up: rail both pontoon ends, and give the berth side (north edge and the
  // finger berths, left open for boarding) a collision-only guard round its outline; the finger mouths stay open.
  rail([274,-1617],[274,-1621],.12);rail([215,-1621],[215,-1617],.12);
  {const g=[[215,-1621]];for(let i=0;i<5;i++){const fx=220+i*10;g.push([fx-.85,-1621],[fx-.85,-1641],[fx+.85,-1641],[fx+.85,-1621]);}g.push([274,-1621]);
    for(let i=1;i<g.length;i++)K.phys.addWall(...g[i-1],...g[i],.12,1.3,.04,'jamwon_hangang');}
  zone('잠원 마리나 계류장',pier,0,'1F','요트 계류 데크');
  // Floats under the decks and guide piles with rings.
  box(244.5,-.75,-1619,59,.82,3.6,0x3d5357);
  for(const x of[215.6,244,273.4]){K.cyl({x,y:-2.6,z:-1616.6,r:.2,h:5,mat:0x7f8a86,seg:8});K.cyl({x,y:2.4,z:-1616.6,r:.24,h:.12,mat:0xe2b83a,seg:8});}
  {const a=[257.93,-1582.5],b=[251,-1619],p=band(a,b,3.2);rail(p[0],p[3],.12);rail(p[1],p[2],.12);for(const t of[.25,.6,.9]){const m=mix(a,b,t);box(m[0],-.75,m[1],2.8,.8,2.4,0x3d5357,false,.19);}}
  // Boat: lofted hull sections (bow at -z), deck, cabin with raked screen, hardtop, rails. kind 0 cruiser, 1 sport boat, 2 sailing yacht.
  function boat(x,z,kind,tone){
    const L=kind===2?10.4:kind===1?8.2:11,Wd=kind===2?3:kind===1?2.7:3.3,st=[[.5,.86,.0],[.3,1,.0],[0,1,.03],[-.25,.86,.12],[-.42,.5,.3],[-.5,.04,.55]],H=kind===2?.95:1.05,wl=-1.4;
    const sec=k=>{const[t,wf,sh]=st[k],hw=Wd/2*wf,zz=z+t*L,top=wl+H+sh;return[[x-hw,top,zz],[x-hw*.82,wl+.05,zz],[x-hw*.3,wl-.38,zz],[x+hw*.3,wl-.38,zz],[x+hw*.82,wl+.05,zz],[x+hw,top,zz]];};
    for(let k=1;k<st.length;k++){const a=sec(k-1),b=sec(k);for(let j=1;j<6;j++){const below=j===2||j===3||j===4;K.quad(j===1||j===5?tone:below?0x2f4a5a:tone,[a[j-1],a[j],b[j],b[j-1]],[j<3?-1:j>3?1:0,j===3?-1:-.2,0]);}
      K.quad(0xe9e6da,[a[0],a[5],b[5],b[0]],[0,1,0]);
      // Boot-top stripe.
      for(const j of[0,5])K.quad(0xc9482f,[[a[j][0],wl+.32,a[j][2]],[b[j][0],wl+.32,b[j][2]],[b[j][0],wl+.42,b[j][2]],[a[j][0],wl+.42,a[j][2]]],[j?1:-1,0,0]);}
    {const a=sec(0);K.quad(tone,[a[0],a[1],a[4],a[5]],[0,0,1]);K.quad(0x2f4a5a,[a[1],a[2],a[3],a[4]],[0,0,1]);}
    const dk=wl+H;
    if(kind===2){rod([x,dk,z-.6],[x,dk+12.5,z-.6],.07,.04,0xdfe3e0,6);rod([x,dk+1.1,z-.5],[x,dk+1.2,z+3.6],.05,.05,0xdfe3e0,5);K.box({x,y:dk+.95,z:z+1.5,w:.34,h:.3,d:3.8,mat:0x3f6f96,solid:false});
      K.box({x,y:dk,z:z-.4,w:Wd*.62,h:.42,d:3.8,mat:0xf1eee3,solid:false});for(const s of[-1,1])K.box({x:x+s*Wd*.31,y:dk+.12,z:z-.4,w:.02,h:.16,d:2.6,mat:0x23323a,solid:false});
      rod([x,dk+12.3,z-.6],[x,dk+.3,z-L*.48],.012,.012,0xb9c0bd,4);rod([x,dk+12.3,z-.6],[x,dk+.2,z+L*.47],.012,.012,0xb9c0bd,4);K.cyl({x,y:dk+.35,z:z+3.2,r:.38,h:.04,mat:0xcfd4d0,seg:10});}
    else{const cl=kind===1?2.6:4.2,cz=z+(kind===1?.2:.4);K.box({x,y:dk,z:cz,w:Wd*.7,h:kind===1?.55:.95,d:cl,mat:0xf4f3ec,solid:false});
      K.quad({color:0x1f3340,gloss:.5},[[x-Wd*.33,dk+.1,cz-cl/2-.02],[x+Wd*.33,dk+.1,cz-cl/2-.02],[x+Wd*.27,dk+(kind===1?.95:1.5),cz-cl/2+.75],[x-Wd*.27,dk+(kind===1?.95:1.5),cz-cl/2+.75]],[0,.5,-1]);
      for(const s of[-1,1])K.box({x:x+s*Wd*.352,y:dk+(kind===1?.2:.4),z:cz+.2,w:.02,h:kind===1?.26:.4,d:cl*.7,mat:{color:0x1f3340,gloss:.5},solid:false});
      if(kind===0){K.box({x,y:dk+1.5,z:cz+.5,w:Wd*.72,h:.09,d:cl*.8,mat:0xf8f6ee,solid:false});for(const s of[-1,1])for(const dz of[-.9,1.9])rod([x+s*Wd*.3,dk+.95,cz+dz],[x+s*Wd*.3,dk+1.5,cz+dz],.03,.03,0xdfe3e0,4);
        rod([x+.5,dk+1.59,cz+1],[x+.5,dk+3.1,cz+1.3],.02,.012,0xf1eee3,4);K.box({x,y:dk+1.6,z:cz+1.5,w:.9,h:.14,d:.3,mat:0xf1eee3,solid:false});}
      else{rod([x-Wd*.3,dk+.55,cz+.6],[x-Wd*.3,dk+1.35,cz+1.1],.025,.025,0xdfe3e0,4);rod([x+Wd*.3,dk+.55,cz+.6],[x+Wd*.3,dk+1.35,cz+1.1],.025,.025,0xdfe3e0,4);rod([x-Wd*.3,dk+1.35,cz+1.1],[x+Wd*.3,dk+1.35,cz+1.1],.025,.025,0xdfe3e0,4);}
      // Cockpit seats and outboard or stern platform.
      K.box({x,y:dk,z:z+L*.36,w:Wd*.6,h:.38,d:.5,mat:0xd9d2c0,solid:false});K.box({x,y:wl+.25,z:z+L*.5+.3,w:kind===1?.5:Wd*.7,h:kind===1?.95:.08,d:kind===1?.45:.6,mat:kind===1?0x23292a:0xb99b72,solid:false});}
    // Bow rail and stanchions.
    for(const s of[-1,1]){rod([x+s*Wd*.47,dk+.55,z-L*.05],[x+s*Wd*.2,dk+.75,z-L*.4],.014,.014,0xdfe3e0,4);rod([x+s*Wd*.2,dk+.75,z-L*.4],[x,dk+.85,z-L*.49],.014,.014,0xdfe3e0,4);for(const t of[-.05,-.22,-.4])rod([x+s*Wd*(t<-.3?.2:.47-(t+.05)*-.6),dk+.3,z+L*t],[x+s*Wd*(t<-.3?.2:.47-(t+.05)*-.6),dk+.72,z+L*t],.012,.012,0xdfe3e0,4);}
  }
  const tones=[0xf6f4e9,0xe7e9e2,0x26384a,0xf1eee3,0xd9e2e3];
  for(let i=0;i<5;i++){
    const fx=220+i*10;slab(rect(fx-.85,-1641,fx+.85,-1618),.12,deck);box(fx,-.75,-1630,1.5,.82,21,0x3d5357);
    K.cyl({x:fx,y:-2.6,z:-1641.4,r:.18,h:4.6,mat:0x7f8a86,seg:8});K.cyl({x:fx,y:2,z:-1641.4,r:.22,h:.12,mat:0xe2b83a,seg:8});
    // Shore-power pedestal with a lamp, and a hose reel, on each finger.
    box(fx,.12,-1622.4,.24,1.05,.24,0xe9ece8);box(fx,1.17,-1622.4,.28,.1,.28,{tex:'emit',color:0xcfe4f2});box(fx+.5,.12,-1640,.3,.34,.3,0x2f6f96);
    for(const side of[-1,1]){
      const x=fx+side*3.2,z=-1628-(i%2)*2,kind=(i*2+(side>0?1:0))%3;boat(x,z+.5,kind,tones[(i+(side>0?2:0))%5]);
      for(const dz of[3.4,-2.6]){box(fx+side*.72,.12,z+dz,.13,.12,.42,C.dark);beam([fx+side*.72,.24,z+dz],[x-side*1.3,-.3,z+dz+(dz>0?.9:-.9)],.016,0x9c9275);}
      for(const dz of[-3,0,3])K.dome({x:x-side*1.72,y:-.95,z:z+dz,rx:.13,ry:.36,rz:.13,mat:0xf0f0e6,seg:7,rings:3,hemi:false});
    }
  }
  sign(['서울로얄마리나 계류장','승선 전 구명조끼 착용 · 관계자 안내에 따라 주세요'],252.6,1.5,-1616.6,3,.7,Math.PI,'#234c52','#ffffff');box(254.2,.12,-1616.7,.07,1.4,.07,C.dark);box(251,.12,-1616.7,.07,1.4,.07,C.dark);
  void reserved;void spawn;void frame;void paint;void len;
}
export function floatingHouse(K,J,o){
  const {C,rect,box,sign,slab,zone,spawn,frame,mix,band,strip,paint,beam,rod,rail,guard,reserved,len,bins}=J,FN=furniture(K);
  const {x,z,w,d,levels,style,name,tenant,door}=o,y0=.12,floorH=3.8,seven=style==='seven';
  const hull=[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2+3,z],[x+w/2,z-d/2],[x-w/2,z-d/2],[x-w/2-3,z]];
  const grow=k=>hull.map(p=>[x+(p[0]-x)*k,z+(p[1]-z)*k]),HC=seven?0x23292a:0x24424a,FR=seven?0xf1eee3:0x3f7479,FR2=seven?0xe4e0d3:0x2d6167;
  // Barge hull: bottom plating, boot top, rubbing strake, coaming under the deck planks; tyre fenders and corner bitts.
  K.prism(hull,-2,-.5,{mat:HC,solid:false});K.prism(grow(1.004),-1.5,-1.24,{mat:seven?0x8a2f2a:0xb9482f,solid:false});
  K.prism(hull,-.5,y0,{mat:seven?0xe9e6da:0xdfe6e3,top:false,solid:false});K.prism(grow(1.012),-.22,-.02,{mat:0x1e2223,solid:false});
  const inner=rect(x-w/2+2,z-d/2+2,x+w/2-2,z+d/2-3),roofY=y0+levels*floorH;
  K.texture('jamwon_decking',128,128,(g,W,H)=>{g.fillStyle='#a98f6f';g.fillRect(0,0,W,H);for(let i=0;i<8;i++){g.fillStyle=['#b39877','#a48a6a','#bb9f7d','#9d8364'][i%4];g.fillRect(i*16+1,0,14,H);g.fillStyle='#5d4a37';g.fillRect(i*16,0,1,H);}},[1.2,1.2]);
  slab(hull,y0,'jamwon_decking',[inner]);reserved.push(rect(x-w/2-5,z-d/2-5,x+w/2+5,z+d/2+5));
  for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length],n=Math.round(len(a,b)/5);for(let k=0;k<n;k++){const m=mix(a,b,(k+.5)/n),ox=(m[0]-x)*.012,oz=(m[1]-z)*.02;K.cyl({x:m[0]+ox,y:-1,z:m[1]+oz,r:.4,h:.22,mat:0x1e2223,seg:8});}
    box(a[0]+(x-a[0])*.04,y0,a[1]+(z-a[1])*.06,.2,.3,.2,0x3b4443);}
  // Guide piles in collars at the two beam ends.
  for(const sx of[-1,1]){const px=x+sx*(w/2+3.5);K.cyl({x:px,y:-2.6,z,r:.3,h:6,mat:0x7f8a86,seg:10});K.cyl({x:px,y:3.4,z,r:.36,h:.2,mat:0xe2b83a,seg:10});box(px-sx*.55,-.1,z,.8,.22,1.2,0x6f7a78);}
  if(!seven){
    // Deck-edge guard all round (the earlier deck was open to the water); the gangway mouth on the bank side stays open.
    for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];if(i===0){guard(a,[x+w/2-4.4,z+d/2],y0,0xe2e6e2);guard([x+w/2-.4,z+d/2],b,y0,0xe2e6e2);}else guard(a,b,y0,0xe2e6e2);}
  }
  // A long clear staircase is inside the envelope along the west wall.
  const sx=x-w/2+4,sz=z-d/2+4,ez=sz+10,stairsHole=rect(sx-1.5,sz+.15,sx+1.5,ez+.3);
  const X0=x-w/2+2,X1=x+w/2-2,Z0=z-d/2+2,Z1=z+d/2-3;
  for(let f=0;f<levels;f++){
    const y=y0+f*floorH,holes=f?[stairsHole]:[];
    K.slab(inner,y,{mat:f?(seven?{tex:'tile',color:0xe9e4d6}:{tex:'wood',color:0xb99b72}):(seven?'tile':{tex:'tile',color:0xdfe3e0}),holes,thick:.18});
    K.polyWalls(inner,y,y+floorH,{mat:'glass',inner:'glass',thick:.18,openings:[...(f===0||seven?[{x:x+w/2-2,z:z+3,w:3,y0:y,y1:y+2.9}]:[]),...(f===0?[{x:x+4,z:z+d/2-3,w:4,y0:y,y1:y+2.9}]:[])]});
    // Frame: columns on a 4 m grid, floor-edge fascia, sill rail and head transom; mullions between.
    const Dn=f===0?[x+2,x+6]:null,De=f===0||seven?[z+1.5,z+4.5]:null;
    for(const[zz,front]of[[Z0,false],[Z1,true]]){const off=front?.1:-.1;
      for(let u=X0;u<=X1+.01;u+=(X1-X0)/Math.round((X1-X0)/4.2))box(u,y,zz+off,.24,floorH,.26,FR);
      for(let u=X0+1.05;u<X1;u+=1.05){if(front&&Dn&&u>Dn[0]-.2&&u<Dn[1]+.2)continue;box(u,y+.1,zz+off,.05,floorH-.5,.1,FR2);}
      box(x,y+floorH-.42,zz+off,X1-X0+.3,.42,.3,FR2);if(!(front&&f===0)){box(x,y,zz+off,X1-X0,.12,.2,FR2);box(x,y+1,zz+off,X1-X0,.05,.12,FR2);}
      else for(const[u0,u1]of[[X0,Dn[0]],[Dn[1],X1]]){box((u0+u1)/2,y,zz+off,u1-u0,.12,.2,FR2);box((u0+u1)/2,y+1,zz+off,u1-u0,.05,.12,FR2);}}
    for(const[xx,east]of[[X0,false],[X1,true]]){const off=east?.1:-.1;
      for(let v=Z0;v<=Z1+.01;v+=(Z1-Z0)/Math.round((Z1-Z0)/4.2))box(xx+off,y,v,.26,floorH,.24,FR);
      for(let v=Z0+1.05;v<Z1;v+=1.05){if(east&&De&&v>De[0]-.2&&v<De[1]+.2)continue;box(xx+off,y+.1,v,.1,floorH-.5,.05,FR2);}
      box(xx+off,y+floorH-.42,z-.5,.3,.42,Z1-Z0+.3,FR2);
      if(!(east&&De)){box(xx+off,y,z-.5,.2,.12,Z1-Z0,FR2);box(xx+off,y+1,z-.5,.12,.05,Z1-Z0,FR2);}}
    if(!seven||f<levels-1)K.stairs(sx,ez,sx,sz,{ya:y,yb:y+floorH,w:2.4,mat:{tex:'concrete',color:0xd3d0c5},rails:true});
    const floorLabel=(f+1)+'F',sub=seven?(f===0?'편의점 · 라면 조리대':'땅땅치킨'):f===0?'선상 카페':style==='wave'?'웨딩홀 · 연회장':f===2?'모나크 비스트로':'강변 라운지';
    zone(name,inner,y,floorLabel,sub,floorH-.05);
    // Door frames and an entrance mat at deck level.
    if(f===0){for(const u of[x+2,x+4,x+6])box(u,y,Z1+.1,.08,2.95,.12,0x2b3230);box(x+4,y+2.9,Z1+.1,4.1,.1,.14,0x2b3230);box(x+4,y+.005,Z1+.8,3.2,.012,1.1,0x3a3f3d);}
    if(De){for(const v of[z+1.5,z+4.5])box(X1+.1,y,v,.12,2.95,.08,0x2b3230);box(X1+.1,y+2.9,z+3,.14,.1,3.1,0x2b3230);}
    K.detail({name:name+' '+floorLabel,floor:floorLabel,poly:inner,y0:y,y1:y+floorH},()=>{
      const T=y+floorH-.2;
      for(let u=X0+3;u<X1-1;u+=4.2)for(const v of[z-3.2,z+2.2])box(u,T-.02,v,1.2,.04,.3,'emit');
      if(seven&&f===0){
        // 편의점: counter with till and hot case by the east door, walk-in coolers on the north wall, three gondolas, ramen bar on the river glazing.
        FN.counter(X1-3.4,y,Z0+3.2,1,3,0,0xe9e6da,{color:0x2f7a4f,gloss:.3},1);box(X1-3.4,y+1.05,Z0+2.4,.5,.34,.4,0x2b2f2e);box(X1-3.4,y+1.05,Z0+4,.7,.5,.6,{color:0xd9dcd6,gloss:.5});
        sign('계산대',X1-3.95,y+2.5,Z0+3.2,1.6,.32,-Math.PI/2,'#2f7a4f','#ffffff');box(X1-1,y,Z0+3.2,.6,2.3,3.2,0xd9d2c0,true);for(let r=0;r<5;r++)for(let i=0;i<6;i++)box(X1-1.32,y+.3+r*.4,Z0+1.95+i*.5,.06,.3,.4,[0xb9482f,0x2f6f96,0xe9c24a,0x4f7d4a,0xf1eee3][(i+r)%5]);
        for(let i=0;i<6;i++){const u=X0+5.2+i*1.6;box(u,y,Z0+.6,1.5,2.2,.8,0xe9ece8,true);K.quad({tex:'glass',color:0xcfe4ea},[[u-.7,y+.2,Z0+1.02],[u+.7,y+.2,Z0+1.02],[u+.7,y+2.05,Z0+1.02],[u-.7,y+2.05,Z0+1.02]],[0,0,1]);
          for(let r=0;r<4;r++)for(let k=0;k<5;k++)K.cyl({x:u-.52+k*.26,y:y+.3+r*.44,z:Z0+.85,r:.05,h:.24,mat:[0x4f9f6a,0xd9523f,0x2f6f96,0xe9b53a,0xf1eee3][(k+r+i)%5],seg:6});}
        sign('음료 · 유제품 · 도시락',x+2,y+2.6,Z0+1.06,5,.34,0,'#f1eee3','#2f7a4f');
        for(const u of[x-4,x-.6,x+2.8])FN.shelf(u,y,z-.4,4,1.5,Math.PI/2,4,undefined,.9);
        FN.counter(x-2.5,y,Z1-.6,7,.55,0,0xe9e6da,{tex:'wood',color:0xc9b08a},.95);for(let i=0;i<6;i++)FN.stool(x-5.5+i*1.2,y,Z1-1.25);
        for(let i=0;i<3;i++){box(X1-3.8+i*.9,y,Z1-.6,.7,1.1,.6,0x2b2f2e,true);box(X1-3.8+i*.9,y+1.1,Z1-.6,.6,.3,.5,0xc9cdc9);}sign(['즉석라면 조리기','뜨거운 물 주의'],X1-2.9,y+2.1,Z1-.95,2.4,.5,Math.PI,'#d9523f','#ffffff');
        box(X0+4.6,y,z,.6,1.6,.8,0x2f5d86,true);sign('ATM',X0+4.92,y+1.75,z,.7,.2,Math.PI/2,'#ffffff','#2f5d86');
        K.person(X1-2.6,y,Z0+3.2,{rotY:-Math.PI/2,shirt:0x1f7a4a,pants:0x2e3432});K.person(x-1.9,y,Z1-1.25,{sit:true,rotY:Math.PI,outfit:'knit'});K.person(x+1.2,y,z+1.2,{rotY:1,outfit:'cardigan'});
      }else if(seven){
        // 땅땅치킨: order counter and pass on the north side, booths on the river glazing, four-tops in the middle.
        FN.counter(x+3,y,Z0+2.6,6.5,.7,0,0xd9895f,{color:0xf1eee3,gloss:.5},1.05);box(x+3,y,Z0+.7,6.6,2.3,1.1,0xd9dcd6,true);box(x+3,y+1.2,Z0+1.3,5.6,.7,.06,0x3a3f3d);
        sign(['땅땅치킨','후라이드 · 양념 · 간장 · 반반'],x+3,y+2.9,Z0+1.32,5.6,.62,0,'#24517e','#fff6dc');sign('주문 · 포장',x+3,y+2.3,Z0+2.25,1.6,.26,0,'#d9895f','#ffffff');
        for(let i=0;i<4;i++){const u=X0+7+i*3.6;FN.tableRect(u,y,Z1-1.4,1.2,.75,0);FN.sofa(u-1.05,y,Z1-1.4,1.3,-Math.PI/2,0xb9482f);FN.sofa(u+1.05,y,Z1-1.4,1.3,Math.PI/2,0xb9482f);}
        for(const[u,v]of[[x-2.5,z],[x+1.2,z+.4],[x+4.6,z-.2],[x-2.5,z+3.2],[x+1.2,z+3.4]]){FN.tableRect(u,y,v,.8,.8,0);for(const[du,dv,a]of[[0,-.75,Math.PI],[0,.75,0],[-.75,0,-Math.PI/2],[.75,0,Math.PI/2]])FN.chair(u+du,y,v+dv,a,0xe9c24a);}
        for(const u of[x-2.5,x+1.2,x+4.6])FN.pendant(u,T,z,.9,0xe9c24a,.22);
        K.person(x+3,y,Z0+2,{rotY:0,shirt:0x24517e,pants:0x2e3432});K.person(x-2.5,y,z-.75,{sit:true,rotY:0,outfit:'stripe'});K.person(x+1.2,y,z+1.15,{sit:true,rotY:Math.PI,outfit:'knit'});
      }else if(f===0){
        // 선상 카페 and marina reception: desk by the door, espresso bar on the east wall, cafe tables on the river side, a model yacht.
        FN.counter(x+1,y,z+2.4,3.2,.7,0,{tex:'wood',color:0x8a6d4c},{color:0xf1eee3,gloss:.5},1.05);sign(['서울로얄마리나','요트 투어 · 계류 접수'],x+1,y+2.5,z+2.05,3,.55,0,'#234c52','#f3efdb');
        FN.counter(X1-3.2,y,z-5,.8,4.4,0,{tex:'wood',color:0x9b7d59},{color:0x2f3331,gloss:.5},1);box(X1-3.2,y+1.05,z-6,.6,.5,.8,0xc9cdc9);for(const dz of[-.2,.3,.8])K.cyl({x:X1-3.2,y:y+1.05,z:z-4.6+dz,r:.08,h:.3,mat:0x3a3f3d,seg:8});
        box(X1-.9,y,z-5,.5,2.4,4.4,0x2c3331,true);sign(['커피','에이드 · 티','케이크'],X1-1.18,y+1.9,z-5,2.6,.9,-Math.PI/2,'#2c3331','#f3efdb');
        for(const[u,v]of[[x-1,z-5.5],[x+2.2,z-5.2],[x-1,z-2.6],[x+2.4,z-2.4],[x-4.4,z-.6],[x-4.4,z+3.6]]){FN.tableRound(u,y,v,.38);FN.chair(u-.72,y,v,-Math.PI/2,0xdfe6e3);FN.chair(u+.72,y,v,Math.PI/2,0xdfe6e3);}
        box(x-1,y,z+4.6,2,.9,.7,0xf1eee3,true);K.quad({tex:'glass',color:0xd8e5db},[[x-2,y+.9,z+4.96],[x,y+.9,z+4.96],[x,y+1.9,z+4.96],[x-2,y+1.9,z+4.96]],[0,0,1]);
        {const mx=x-1,my=y+1.05,mz=z+4.6;K.dome({x:mx,y:my,z:mz,rx:.7,ry:.14,rz:.16,mat:0xf1eee3,seg:10,rings:3,hemi:false});rod([mx,my+.1,mz],[mx,my+.8,mz],.012,.008,0xdfe3e0,4);K.quad(0xf8f6ee,[[mx,my+.15,mz],[mx+.5,my+.15,mz],[mx,my+.78,mz],[mx,my+.78,mz]],[0,0,1]);}
        for(const[u,v]of[[X1-.8,z+5.8],[X0+.8,Z1-.8],[x+7.6,Z1-.7]])FN.plant(u,y,v,1.6);
        for(const u of[x-1,x+2.3])FN.pendant(u,T,z-4,1,0x3f7479,.22);
        K.person(x+1,y,z+1.7,{rotY:0,outfit:'suit'});K.person(x+1.5,y,z-5.2,{sit:true,rotY:Math.PI/2,outfit:'knit'});
      }else if(f===1){
        // 강변 라운지: sofa groups on a rug, a bar on the north wall, magazine shelf.
        K.quad({tex:'carpet',color:0x4f6f73},[[x-2,y+.012,z-5.5],[x+7.5,y+.012,z-5.5],[x+7.5,y+.012,z+4],[x-2,y+.012,z+4]],[0,1,0]);
        for(const[u,v]of[[x,z-3.4],[x+4.2,z-3.4],[x,z+2],[x+4.2,z+2]]){FN.sofa(u,y,v-1.25,2,Math.PI,0x8a7b63);FN.sofa(u,y,v+1.25,2,0,0x5f6f68);FN.tableRect(u,y-.28,v,1.1,.6,0,{tex:'wood',color:0x7a5f44});}
        FN.counter(x+3,y,Z0+1,7,.7,0,{tex:'wood',color:0x6f563c},{color:0x2f3331,gloss:.7},1.1);for(let i=0;i<5;i++)FN.stool(x+.4+i*1.3,y,Z0+1.9,0x2c3331);
        box(x+3,y+1.25,Z0+.3,6.6,1.6,.3,0x2c3331);for(let r=0;r<3;r++)for(let i=0;i<14;i++)K.cyl({x:x+.1+i*.44,y:y+1.35+r*.5,z:Z0+.42,r:.045,h:.3,mat:[0x4f7d4a,0xb9794f,0xdfe3e0,0x7a2f2a][(i+r)%4],seg:6});
        FN.shelf(X1-.9,y,z+4.6,2.4,1.9,Math.PI/2,4,[0xe9e4d2,0x4f6f73,0xb9482f,0x2c3331],.5,0x6f563c);for(const[u,v]of[[X1-.8,Z0+.8],[X0+.8,Z1-.8]])FN.plant(u,y,v,1.8);
        for(const u of[x,x+4.2])for(const v of[z-3.4,z+2])FN.pendant(u,T,v,.8,0xb5944c,.26);
        K.person(x,y,z-2.15,{sit:true,rotY:0,outfit:'cardigan'});K.person(x+4.2,y,z+.75,{sit:true,rotY:Math.PI,outfit:'suit'});
      }else{
        // 3F MONARCH BISTRO: host stand at the stair head, clothed tables, wine wall and an open pass on the north side.
        FN.counter(sx+3.2,y,z+3,.9,.6,Math.PI/2,{tex:'wood',color:0x3f2f24},{color:0xb5944c,gloss:.5},1.15);sign('MONARCH BISTRO',sx+3.56,y+1.5,z+3,1.5,.24,Math.PI/2,'#3f2f24','#d9c08a');
        for(let i=0;i<3;i++)for(let j=0;j<3;j++){const u=x-1.5+i*3,v=z-4.6+j*3.4;box(u,y,v,.9,.74,.9,0xf4f2ea,true);box(u,y+.74,v,1.05,.02,1.05,0xfaf8f0);K.cyl({x:u,y:y+.76,z:v,r:.05,h:.2,mat:0x4f7d4a,seg:6});
          for(const[du,dv,a]of[[0,-.8,Math.PI],[0,.8,0]])FN.chair(u+du,y,v+dv,a,0x3f2f24,0xb5944c);FN.pendant(u,T,v,1.1,0x3f2f24,.16);}
        box(x+3,y,Z0+.5,8,2.5,.5,0x3f2f24,true);for(let r=0;r<5;r++)for(let i=0;i<20;i++)K.cyl({x:x-.8+i*.4,y:y+.3+r*.42,z:Z0+.72,r:.04,h:.3,mat:[0x4a1f24,0x2f3a2c,0x6a2a2a][(i+r)%3],seg:6});
        FN.counter(X1-3.6,y,z-3,.8,4,0,{color:0xd9dcd6,gloss:.5},{color:0x2f3331,gloss:.5},1.1);box(X1-1,y,z-3,.5,2.6,4.4,0xe9e6da,true);K.box({x:X1-1.28,y:y+1.3,z:z-3,w:.04,h:.8,d:3.4,mat:{tex:'emit',color:0xffe2b0},solid:false});
        K.person(sx+3.2,y,z+3.9,{rotY:Math.PI,outfit:'suit'});K.person(x-1.5,y,z-5.4,{sit:true,rotY:0,outfit:'blouse'});K.person(x-1.5,y,z-3.8,{sit:true,rotY:Math.PI,outfit:'suit'});
      }
    });
  }
  K.slab(inner,roofY,{mat:seven?'roofgravel':{tex:'wood',color:0xb39877},holes:seven?[]:[stairsHole],thick:.2,walk:!seven});
  // Roof edge: fascia and coping all round.
  for(const[zz,o2]of[[Z0,-.1],[Z1,.1]])box(x,roofY-.02,zz+o2,X1-X0+.5,.34,.34,FR);for(const[xx,o2]of[[X0,-.1],[X1,.1]])box(xx+o2,roofY-.02,z-.5,.34,.34,Z1-Z0+.5,FR);
  // Elevator is a reconstructed accessibility connection, explicitly documented.
  const elx=x+w/2-4.2,elz=z+1;
  K.elevator({name:name+' 승강기',x:elx,z:elz,w:2.1,d:2.1,rotY:-Math.PI/2,floors:Array.from({length:seven?levels:levels+1},(_,i)=>({label:(i+1)+'F',y:y0+i*floorH,name:i===levels?'옥상 테라스':i===0?(seven?'편의점':'카페 · 안내'):seven?'땅땅치킨':i===2?'모나크 비스트로':'강변 라운지'}))});
  if(!seven){
    for(let i=0;i<inner.length;i++)rail(inner[i],inner[(i+1)%inner.length],roofY);
    rail([sx-1.5,sz+.15],[sx-1.5,ez+.3],roofY);rail([sx-1.5,ez+.3],[sx+1.5,ez+.3],roofY);rail([sx+1.5,ez+.3],[sx+1.5,sz+.15],roofY);
    zone(name,inner,roofY,(levels+1)+'F','옥상 테라스 · 한강 전망',4);
    K.detail({name:name+' 옥상',floor:(levels+1)+'F',poly:inner,y0:roofY,y1:roofY+4},()=>{
      // Terrace: tables under a pergola of string lights, planters at the rail, flag mast.
      for(let u=x-w/2+10;u<x+w/2-6;u+=4)for(let v=z-d/2+5;v<z+d/2-4;v+=4){FN.tableRound(u,roofY,v,.42,0xe9e6da);FN.chair(u-.8,roofY,v,-Math.PI/2,0xf1eee3);FN.chair(u+.8,roofY,v,Math.PI/2,0xf1eee3);}
      for(let u=x-w/2+9;u<x+w/2-4;u+=5){box(u,roofY,Z0+1,.08,3,.08,0xf1eee3);box(u,roofY,Z1-1,.08,3,.08,0xf1eee3);beam([u,roofY+3,Z0+1],[u,roofY+2.75,z-.5],.012,C.dark);beam([u,roofY+2.75,z-.5],[u,roofY+3,Z1-1],.012,C.dark);for(let v=Z0+2;v<Z1-1;v+=1.6)K.dome({x:u,y:roofY+2.7,z:v,rx:.07,ry:.1,rz:.07,mat:{tex:'emit',color:0xffd993},seg:6,rings:3,hemi:false});}
      for(const u of[X0+7,x,X1-2])FN.plant(u,roofY,Z1-.7,1.2);
      rod([X1-1,roofY,Z0+1],[X1-1,roofY+6,Z0+1],.05,.03,0xf1eee3,6);K.quad(0x234c52,[[X1-1,roofY+5.9,Z0+1],[X1+.4,roofY+5.9,Z0+1],[X1+.4,roofY+5,Z0+1],[X1-1,roofY+5,Z0+1]],[0,0,1]);K.quad(0x234c52,[[X1+.4,roofY+5.9,Z0+1],[X1-1,roofY+5.9,Z0+1],[X1-1,roofY+5,Z0+1],[X1+.4,roofY+5,Z0+1]],[0,0,-1]);
    });
    // Lift overrun and roof plant.
    box(elx,roofY+3.1,elz,2.6,.9,2.6,0xd9dcd6);
  }else{
    for(const[u,v]of[[x-6,z-2],[x-2.5,z-2],[x+1,z-2]]){box(u,roofY+.2,v,2.4,1.1,1.6,0xb9c0bd);K.cyl({x:u,y:roofY+1.3,z:v,r:.6,h:.1,mat:0x5c6664,seg:10});}
  }
  if(seven){
    const front=z+d/2-2.7;
    // Photo 12: white vessel-like shop, tricolour band, dark skirt at deck level, 7-ELEVEN and 땅땅치킨 잠원1호 roof signs.
    for(const[col,yy]of[[0xe15d39,2.86],[0xf4a547,2.72],[0x24834c,2.58]])box(x,y0+yy,front+.08,w-4,.12,.06,col);
    // The dark vessel-like skirt rises above deck level, with an open doorway.
    K.wall(x-w/2+2,front,x+w/2-2,front,y0,y0+1.3,{thick:.18,mat:0x29302e,openings:[{at:w/2+2,w:4,y0:y0,y1:y0+1.3}]});
    K.wall(x+w/2-1.85,z-d/2+2,x+w/2-1.85,z+d/2-3,y0,y0+1.3,{thick:.18,mat:0x29302e,openings:[{at:d/2+1,w:3,y0:y0,y1:y0+1.3}]});
    // Roof sign frames on raking struts.
    for(let u=-w/2+3;u<w/2-1;u+=3.2){beam([x+u,roofY+.1,front-.9],[x+u,roofY+2.3,front],.03,0x6f7a78);beam([x+u,roofY+.1,front],[x+u,roofY+2.35,front],.035,0x6f7a78);}
    sign(['땅땅치킨','잠원1호'],x,roofY+1.15,front+.06,w-5,1.15,0,'#24517e','#fff6dc');
    sign('7-ELEVEN',x+w/2-1.64,roofY+1.12,z-2.3,6.7,1.25,Math.PI/2,'#f6f2e5','#0a793b');
    for(const[col,h]of[[0xf26b35,.08],[0xf4a02f,.21],[0x258a52,.34]])box(x+w/2-1.6,roofY+h,z-2.3,.1,.1,6.7,col);
    sign('7-ELEVEN',x-3,y0+3.28,front+.2,8,.5,0,'#f8f7ed','#176843');
    sign(['땅땅치킨','치킨 · 커피 · 라면'],x,y0+floorH+2.9,front+.2,w-8,.7,0,'#dd9b83','#fff6df');
    // Entrance canopy over the 4 m door.
    box(x+4,y0+3.05,front+1,4.6,.1,2,0xf1eee3);for(const u of[x+1.9,x+6.1])rod([u,y0,front+1.9],[u,y0+3.05,front+1.9],.04,.04,0xdfe3e0,5);
    // Cylindrical sign and picnic parasols stay outside the entrance corridor.
    slab(rect(x-w/2-3,z+d/2,x+w/2+4,z+d/2+6),.03,{tex:'concrete',color:0xc5c5b9});
    const ax=x+w/2+1.8,az=z+d/2+1.3;K.cyl({x:ax,y:y0,z:az,r:.4,h:3.25,mat:0x315348,seg:16});
    K.dome({x:ax,y:y0+3.25,z:az,rx:.4,ry:.32,rz:.4,mat:C.white,seg:16,rings:5});
    sign(['담 배','도시락','커 피'],ax,y0+1.65,az+.405,.65,1.7,0,'#315348');sign('7-ELEVEN',ax,y0+2.95,az+.405,.7,.4,0,'#f4f1e7','#177641');
    K.detail({name:name+' 외부 피크닉 테이블',floor:'1F',rect:[x-w/2-3,z+d/2-2,x+w/2+4,z+d/2+7],y0:0,y1:4},()=>{
      for(let i=0;i<5;i++){
        const tx=x-w/2+2+i*3.4,tz=z+d/2+2.4,wood={tex:'wood',color:0xa9865e};
        box(tx,.75,tz,1.9,.06,.78,wood,true);for(const side of[-1,1]){box(tx,.45,tz+side*.72,1.9,.05,.28,wood);for(const dx of[-.75,.75])beam([tx+dx,.03,tz+side*.8],[tx+dx,.75,tz+side*.22],.04,0x6f563c);}
        K.cyl({x:tx,y:.03,z:tz,r:.035,h:2.75,mat:C.steel,seg:8});K.cyl({x:tx,y:.03,z:tz,r:.24,h:.07,mat:0x8f948f,seg:10});
        for(let j=0;j<8;j++){const t=j*Math.PI/4,u=(j+1)*Math.PI/4,A=[tx+1.6*Math.cos(t),2.4,tz+1.6*Math.sin(t)],B=[tx+1.6*Math.cos(u),2.4,tz+1.6*Math.sin(u)];K.quad(j%2?0x2f7a4f:0xf1eee3,[[tx,2.85,tz],A,B,[tx,2.85,tz]],[0,1,0]);K.quad(0xd9d6cb,[[tx,2.84,tz],B,A,[tx,2.84,tz]],[0,-1,0]);}
      }
      bins(x-w/2-1.6,z+d/2+2.6,Math.PI/2,.03);
    });
    // White exterior steps add the photo's visible side access; existing
    // internal stairs and lift remain the accessible route between all floors.
    K.stairs(x+w/2+.8,z+d/2-1,x+w/2+.8,z-3,{ya:y0,yb:y0+floorH,w:1.45,mat:0xdedfd6,rails:true});
    slab(rect(x+w/2-2,z-4,x+w/2+1.6,z-2),y0+floorH,'concrete');
    slab(rect(x+w/2-2,z-4,x+w/2-.25,z+4.5),y0+floorH,'concrete');
    rail([x+w/2-.25,z-1.8],[x+w/2-.25,z+4.5],y0+floorH);
    // The outside landing and the balcony end are 3.8 m above the deck; the stair mouth on the landing's south edge stays open.
    rail([x+w/2-2,z-4],[x+w/2+1.6,z-4],y0+floorH);rail([x+w/2+1.6,z-4],[x+w/2+1.6,z-2],y0+floorH);rail([x+w/2-2,z+4.5],[x+w/2-.25,z+4.5],y0+floorH);
    // 2F stair well: guard its long open side up to the south wall, leaving the arrival at the north end open.
    rail([sx+1.5,sz+.15],[sx+1.5,z+d/2-3],y0+floorH);
  }else{
    // 서울로얄마리나: name fascia on the bank and east sides, 3F MONARCH BISTRO band, entrance canopy, brass plate.
    sign('SEOUL ROYAL MARINA',x,roofY+.62,Z1+.3,w-8,.8,0,'#234c52','#d9cc9c');box(x,roofY+.55,Z1+.24,w-7.4,.95,.08,0x234c52);
    sign('MONARCH BISTRO',X1+.3,y0+2*floorH+2.2,z-2,8.5,.6,Math.PI/2,'#284a4c','#f3efdb');sign('MONARCH BISTRO',x-3,y0+2*floorH+2.2,Z1+.3,8,.6,0,'#284a4c','#f3efdb');
    sign('서울로얄마리나',X1+.3,2.15,z-4.5,6,.8,Math.PI/2,'#d5ded9','#315d69');
    box(x+4,y0+3.05,Z1+1.1,5,.12,2.2,0x234c52);for(const u of[x+1.7,x+6.3])rod([u,y0,Z1+2.1],[u,y0+3.05,Z1+2.1],.045,.045,0xd9cc9c,5);sign('ROYAL MARINA',x+4,y0+3.2,Z1+2.2,3.4,.3,0,'#234c52','#d9cc9c');
    sign(['1F 카페 · 요트 접수','2F 라운지','3F MONARCH BISTRO'],x+7.4,y0+1.5,Z1+.28,1.2,.9,0,'#6f5a3a','#f0e2b8');
    for(const u of[x-8,x-5]){box(u,y0,Z1+1.4,.7,.5,.7,0xd6d1c2,true);K.dome({x:u,y:y0+.5,z:Z1+1.4,rx:.5,ry:.6,rz:.5,mat:0x55793f,seg:7,rings:3});}
  }
  // Open deck entry joins the gangway without an enclosing rail at the end.
  strip(door,[x+4,z+d/2-2.8],3.6,.12,'jamwon_decking');
  if(style==='wave')spawn('서울웨이브 · 선상 카페',x+4,.12,z+7,180);
  void tenant;void paint;void band;void frame;
}
