import { relief } from '../banpo_relief.js';
import { waterHeight } from '../banpo_dem.js';
import { C, PATHS, ISLETS, PIERS, LAWNS, SEORAE_PATHS } from './hangang-kit.js';
import { chavitCrown } from '../../assets/models/hangang/chavit-crown.js';
export function buildIslands(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  // OSM island/deck outlines and simple connecting footbridges (도교).
  // The source does not establish whether each connecting bridge floats or is fixed.
  const pierPolys=PIERS.map(id=>area(id).poly);
  for(const id of ISLETS) {
    const p=area(id).poly;
    const bp={305677067:414267182,270550732:320797228,305677071:320797229}[id];
    K.prism(p,-1.2,0,{mat:0x9fa5a2,top:false,solid:true});
    // city.js paints grass over every river hole even when the islet is claimed.
    // A 45mm visual finish covers it; collision and connecting piers remain at y=0.
    K.hpoly('hg_boards',p,.045,true,bp?[building(bp).poly]:[]);
    const normals=K.orient(p);let edgeRun=6,edgeCount=0;
    for(let i=0;i<p.length;i++) {
      const a=p[i],b=p[(i+1)%p.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      if(!pierPolys.some(q=>q.some((v,j)=>distSeg(...m,v,q[(j+1)%q.length])<5))){
        // 예빛섬: both bank piers land on the ends of this long edge, far from its midpoint. Leave their mouths open.
        const L=Math.hypot(b[0]-a[0],b[1]-a[1]),at=t=>[a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L];
        const mouths=id!==305692221?[]:pierPolys.map(q=>q.filter(v=>distSeg(...v,a,b)<.6).map(v=>((v[0]-a[0])*(b[0]-a[0])+(v[1]-a[1])*(b[1]-a[1]))/L)).filter(t=>t.length>1).map(t=>[Math.min(...t),Math.max(...t)]).sort((c,d)=>c[0]-d[0]);
        let t0=0;
        for(const [lo,hi] of mouths){rail(at(t0),at(lo),0,true);t0=hi;}
        rail(at(t0),b,0,true);
      }
      if(i%3===0)box(m[0]+normals[i][0]*.08,-.5,m[1]+normals[i][1]*.08,.25,.16,.25,{tex:'emit',color:0xffd7a2});
      // deck bollard lights about every 12 m and a life ring on a post about every 45 m, inside the rail
      const EL=Math.hypot(b[0]-a[0],b[1]-a[1]);
      edgeRun+=EL;
      if(edgeRun>12&&EL>1.5){edgeRun=0;edgeCount++;const q=[m[0]-normals[i][0]*.7,m[1]-normals[i][1]*.7];
        if(!(bp&&K.pointInPoly(q[0],q[1],building(bp).poly))){
          if(edgeCount%4===0){K.cyl({x:q[0],y:.045,z:q[1],r:.035,h:1.25,mat:C.galv,seg:6,solid:false});K.cyl({x:q[0],y:.95,z:q[1],r:.3,h:.07,mat:0xd9502f,seg:14,solid:false});K.cyl({x:q[0],y:.94,z:q[1],r:.19,h:.09,mat:0xf2efe6,seg:14,solid:false});}
          else F.bollardLight(q[0],q[1],.045);
        }}
    }
  }
  for(let pi=0;pi<pierPolys.length;pi++) {
    const p=pierPolys[pi],id=PIERS[pi];
    if(id===850389028){
      // The operator specifies 6 m overall, with two 1.5 m side bands.
      const a=[-827.27,-669.485],b=[-855.25,-724.8],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]];
      const at=(t,o)=>[a[0]+u[0]*t+n[0]*o,a[1]+u[1]*t+n[1]*o];
      K.ramp(...a,...b,{w:6,ya:0,yb:0,mat:0xb48677,rails:false});
      strip(at(0,-2.15),at(L,-2.15),1.3,.014,0xc99664);
      // The rounded envelope's entrance is behind the old bridge endpoint.
      K.ramp(...b,-861,-729,{w:6,ya:0,yb:0,mat:0xb48677,rails:false});
      // Retain only the real branching landing west of the main span.
      K.slab([[-853.01,-708.97],[-854.72,-704.33],[-864.43,-697.86],[-861.24,-692.81],[-851.41,-699.51],[-847.67,-698.39]],0,{mat:0xb48677,thick:.35});
      K.slab([at(35,-3),at(46.85,-3),at(46.85,-5.2),at(35,-5.2)],0,{mat:0xb48677,thick:.35});
      // East of the landing the deck stopped short of the building: open water between rail end and glass.
      const skinEnd=[-854.6,-731.0];
      K.slab([at(L,3),skinEnd,[-856.73,-725.96],b],0,{mat:0xb48677,thick:.35});
      rail(at(L,3),skinEnd,0,false,0x9da6a4);
      for(let t=0,G=Math.hypot(skinEnd[0]-at(L,3)[0],skinEnd[1]-at(L,3)[1]);t<G;t+=.16)box(at(L,3)[0]+(skinEnd[0]-at(L,3)[0])*t/G,.15,at(L,3)[1]+(skinEnd[1]-at(L,3)[1])*t/G,.028,.86,.028,0x9da6a4);
      for(const side of[-1,1]){
        const spans=side===-1?[[0,35],[46.85,L]]:[[0,L]];
        for(const [lo,hi] of spans){
          rail(at(lo,side*3),at(hi,side*3),0,false,0x9da6a4);
          for(let t=lo;t<hi;t+=.16){const p=at(t,side*3);box(p[0],.15,p[1],.028,.86,.028,0x9da6a4);}
        }
      }
      continue;
    }

    if(id===850389026){
      // hTk_1500: narrow tan deck, dark joints, stainless bars and a chain.
      const a=[-880.2,-779.2],b=[-890.4,-813.1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
      const at=(s,o=0)=>[a[0]+ux*s+nx*o,a[1]+uz*s+nz*o];
      strip(a,b,4.3,0,0xc9b597);
      // Land to the right of the shell, then turn on the islet to the retained
      // south drum opening. Keep the occupied interior and its original door.
      strip(b,[-890,-819],4.3,0,0xc9b597);
      // The two square-ended strips part on the west of the bend: a sliver of open water in the bridge mouth.
      K.slab([b,at(L,-2.15),[-892.55,-813.25]],0,{mat:0xc9b597,thick:.2});
      for(const off of[-.72,.72])strip(at(0,off),at(L,off),.10,.012,0x5b5851);
      for(const side of[-1,1]){
        const end=side===-1?L-1.8:L; // opening toward the drum-entry landing
        rail(at(0,side*2.15),at(end,side*2.15),0,false,0x8b9090);
        for(let s=.16;s<end;s+=.18){const q=at(s,side*2.15);box(q[0],.13,q[1],.025,.9,.025,0x8b9090);}
      }
      K.detail({name:'솔빛 도교 쇠사슬',floor:'수변',y0:0,y1:3,rect:[-893,-820,-875,-777]},K=>{
        for(const side of[-1,1])for(let s=0;s<(side===-1?L-1.8:L);s+=2.3){
          const q=at(s,side*2.21);box(q[0],0,q[1],.065,1.14,.065,0x919594);
          const end=Math.min(side===-1?L-1.8:L,s+2.3);
          for(let j=0;j<10;j++){
            const t=j/10,u=(j+1)/10,r=at(s+(end-s)*t,side*2.21),v=at(s+(end-s)*u,side*2.21);
            rod3([r[0],1.1-.30*Math.sin(t*Math.PI),r[1]],[v[0],1.1-.30*Math.sin(u*Math.PI),v[1]],.018,0x828789);
          }
        }
      });
      continue;
    }
    if(id===850389025){
      const a=[-868.1,-833.8], b=[-824,-827.1], length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const nx=-(b[1]-a[1])/length,nz=(b[0]-a[0])/length;
      strip(a,b,4.3,0,'hg_boards');
      for(const side of[-1,1])cableRail([a[0]+side*2.15*nx,a[1]+side*2.15*nz],[b[0]+side*2.15*nx,b[1]+side*2.15*nz],0);
      // The square deck end stopped short of the oblique bank: carry deck and south rail on to the bank line.
      const bankEnd=[-821.85,-828.95];
      K.slab([[b[0]+2.15*nx,b[1]+2.15*nz],[b[0]-2.15*nx,b[1]-2.15*nz],bankEnd],0,{mat:'hg_boards',thick:.2});
      cableRail([b[0]-2.15*nx,b[1]-2.15*nz],bankEnd,0);
      // The west end too parts from the oblique island bank in a wedge of water: deck it over.
      K.slab([[-867.9,-833.6],[-868.3,-835.7],[a[0]-2.15*nx,a[1]-2.15*nz]],0,{mat:'hg_boards',thick:.2});
      continue;
    }
    K.slab(p,0,{mat:'hg_boards',thick:.45,under:0x777c78});
    // The bank's edge guard stops a metre short of this pier's railed west corner: close that slot to the water.
    if(id===850389024)K.phys.addWall(-709.3,-788.9,p[16][0],p[16][1],-.2,1.6,.04,'hangang');
    // The same pier's east corner left a hand-wide sliver of water against the bank at the rail end; deck it over.
    if(id===850389024)K.slab([p[17],[-702.5,-794.9],[-700.6,-795.5]],0,{mat:'hg_boards',thick:.2});
    // A hand-wide crack of open water ran between this pier's landing edge and the islet; deck it over and tie the rail end to the islet's edge guard.
    if(id===850389027){K.slab([p[6],p[0],[-821.7,-791.5]],0,{mat:'hg_boards',thick:.2});K.phys.addWall(p[0][0],p[0][1],-821.7,-791.42,-.2,1.6,.04,'hangang');}
    // The same landing's east end parted from the islet bank in a hand-wide wedge of water up to the rail end; deck it over.
    if(id===850389027)K.slab([p[5],p[4],[-807.95,-789.72]],0,{mat:'hg_boards',thick:.2});
    for(let i=0;i<p.length;i++){
      const a=p[i], b=p[(i+1)%p.length], length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const opening=id===850389024 && (i===0||i===16);
      if(!opening && length>(id===850389024?1:9))cableRail(a,b);
    }
  }
  // hTkViN9S1vg_1340: the main Gavit approach has white stay-cable pylons.
  // Axis/width come from pier 850389028; post height and cable spacing are estimates.
  const ga=[-827.27,-669.485],gb=[-855.25,-724.8],gl=Math.hypot(gb[0]-ga[0],gb[1]-ga[1]);
  const gu=[(gb[0]-ga[0])/gl,(gb[1]-ga[1])/gl],gn=[-gu[1],gu[0]],gat=(s,o)=>[ga[0]+gu[0]*s+gn[0]*o,ga[1]+gu[1]*s+gn[1]*o];
  strip([-819,-654],ga,7,.065,'hg_granite_warm',0);
  // HG-C3/D3: shore-side camera, ochre apron and dark waterfront mesh.
  K.slab([[-817,-663],[-824,-656],[-832,-651],[-839,-655],[-836,-659],[-827,-672],[-819,-675]],.09,{mat:'hg_granite_warm',thick:.12,ceil:false});
  const shoreA=[-836,-659],shoreB=[-828.5,-667.5];
  rail(shoreA,shoreB,.09,false,0x5c5f56);
  for(let t=0;t<1;t+=.025)box(shoreA[0]+(shoreB[0]-shoreA[0])*t,.2,shoreA[1]+(shoreB[1]-shoreA[1])*t,.025,.9,.025,0x5c5f56);
  for(const h of[.28,.56,.84])K.wall(...shoreA,...shoreB,h,h+.018,{mat:0x5c5f56,thick:.018,solid:false});
  const lightPole=gat(29,3.4);
  K.cyl({x:lightPole[0],y:0,z:lightPole[1],r:.15,h:18,seg:12,mat:0xe8ece9,solid:false});
  // White C-shaped sculpture in the shore-end arrival, clear of the deck centre.
  const sc=gat(2,3.8);
  for(let j=0;j<20;j++){const a=(.28+j/20*1.44)*Math.PI,b=(.28+(j+1)/20*1.44)*Math.PI;rod3([sc[0]+Math.cos(a)*.7,1.4+Math.sin(a)*1.2,sc[1]],[sc[0]+Math.cos(b)*.7,1.4+Math.sin(b)*1.2,sc[1]],.16,0xe8e9e3);}
  for(const side of [-1,1]){
    const p=gat(24,side*2.92);
    K.cyl({x:p[0],y:0,z:p[1],r:.22,h:4.6,seg:12,mat:0xeef0f2,solid:false});
    for(const s of [6,12,18,34,41,48]){
      const q=gat(s,side*2.92);rod3([p[0],4.35,p[1]],[q[0],.75,q[1]],.055,0xdde2dd);
    }
  }
  // F9MdeqY0Rro_21: flags and small white duck boats beside the approach.
  // The edited frame establishes the relationship, not their surveyed berth.
  for(let i=0;i<4;i++){
    const t=i/3,p=[shoreA[0]+(shoreB[0]-shoreA[0])*t+1.2,shoreA[1]+(shoreB[1]-shoreA[1])*t+1.1];
    box(p[0],.09,p[1],.065,4,.065,0xb5bdb8);
    K.sign(['세빛섬','한강의 빛'],{x:p[0],y:2.65,z:p[1],w:.8,h:2.4,rotY:.7,bg:'#f2f0e8',fg:'#425e57',twoSided:true,box:false});
  }
  const dockA=[-846,-683],dockB=[-856,-713];
  K.wall(...dockA,...dockB,-.65,-.36,{thick:1.1,mat:{tex:'wood',color:0xaaa69a},solid:false});
  for(let row=0;row<3;row++)for(let i=0;i<8;i++){
    const x=-855-row*3.6-i*.6,z=-681-i*2.55,rot=-.48;
    K.dome({x,y:-1.0,z,rx:.7,ry:.3,rz:1,mat:0xeeeae1,seg:16,rings:6});
    box(x,-.7,z,1,.18,.95,0xc67b70,false,rot);
    for(const dx of [-.27,.27])box(x+dx,-.52,z+.15,.4,.2,.52,0xd4c7ab,false,rot);
    K.cyl({x:x-.32,y:-.62,z:z-.64,r:.12,h:.82,seg:10,mat:0xf1ede4,solid:false});
    K.dome({x:x-.32,y:.14,z:z-.76,rx:.22,ry:.24,rz:.26,mat:0xf1ede4,seg:12,rings:6});
    box(x-.32,.15,z-.99,.16,.10,.23,0xda9a43,false,rot);
    for(const side of [-1,1])box(x-.32+side*.18,.29,z-.82,.028,.045,.05,0x263c40);
  }
  K.detail({name:'세빛섬 도교 방문객',floor:'수변',y0:0,y1:5,rect:[-868,-729,-820,-659]},K=>{
    for(let j=0;j<9;j++){
      const s=[4,5.3,19,20.4,35,36.2,44,46,51][j],p=gat(s,j%3===0?1.55:-1.25);
      visitor(p[0],0,p[1],j,j%2?.45:3.5);
    }
  });
  Object.assign(H,{pierPolys});
}

export function buildSebit(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign:plainSign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  const ledMats=[];
  // Interior finishes of the three halls: polished terrazzo, white steel soffit trays on radial ribs,
  // recessed downlights. Signs inside hang from the ceiling on rods and carry a fascia (no free-floating panels).
  const FLOOR={tex:'hg_terrazzo',gloss:.4},SOFFIT='hg_soffit',signPost=H.signPost;
  const halls=[]; // {poly, floors:[y...], top}
  const ceilingOver=(x,z,y)=>{
    for(const hall of halls){
      if(!K.pointInPoly(x,z,hall.poly))continue;
      const next=[...hall.floors,hall.top].find(f=>f>y+.6);
      return next===undefined||next===hall.open?null:next-.28;
    }
    return null;
  };
  const sign=(text,x,y,z,w=4,h=.65,rotY=0,bg='#183f4c',fg='#ffffff')=>{
      plainSign(text,x,y,z,w,h,rotY,bg,fg);
      const c=ceilingOver(x,z,y),gap=c===null?0:c-(y+h/2);
      if(gap<.08||gap>7)return;
      const ux=Math.cos(rotY),uz=-Math.sin(rotY);
      box(x,y-h/2-.04,z,w+.1,h+.08,.03,0x23292c,false,rotY);
      for(const s of[-1,1])F.rod([x+ux*s*(w/2-.18),y+h/2,z+uz*s*(w/2-.18)],[x+ux*s*(w/2-.18),c,z+uz*s*(w/2-.18)],.012,0x8f9aa0,4);
  };
  // White painted steel ribs under a ceiling: radial beams from the core zone to the glass and one ring beam.
  function ribs(poly,slabY,centre,avoid=()=>false,count=22){
    const y=slabY-.28-.34,per=[];let total=0;
    poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length];per.push(total);total+=Math.hypot(b[0]-a[0],b[1]-a[1]);});
    const onEdge=s=>{let i=per.length-1;while(per[i]>s)i--;const a=poly[i],b=poly[(i+1)%poly.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=(s-per[i])/L;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
    const beam=(p,q,w,h)=>{
      const n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/2.5));
      for(let k=0;k<n;k++){
        const u=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n],v=[p[0]+(q[0]-p[0])*(k+1)/n,p[1]+(q[1]-p[1])*(k+1)/n],m=[(u[0]+v[0])/2,(u[1]+v[1])/2];
        if(avoid(m[0],m[1])||!K.pointInPoly(m[0],m[1],poly))continue;
        box(m[0],y,m[1],Math.hypot(v[0]-u[0],v[1]-u[1])+.02,h,w,0xeef0ec,false,Math.atan2(-(v[1]-u[1]),v[0]-u[0]));
      }
    };
    const ends=[];
    for(let k=0;k<count;k++){
      const e=onEdge(total*k/count),d=Math.hypot(e[0]-centre[0],e[1]-centre[1]),out=[e[0]+(centre[0]-e[0])*.5/d,e[1]+(centre[1]-e[1])*.5/d],inn=[centre[0]+(e[0]-centre[0])*.22,centre[1]+(e[1]-centre[1])*.22];
      beam(inn,out,.14,.34);ends.push([e[0]+(centre[0]-e[0])*2.2/d,e[1]+(centre[1]-e[1])*2.2/d]);
    }
    ends.forEach((e,k)=>beam(e,ends[(k+1)%count],.1,.22));
  }

  function shell(poly,heights,top,name,entry,ledColor) {
    const door=nearestEdge(poly,...entry);
    const doors=name==='솔빛섬'?[door,nearestEdge(poly,-890,-817.1)]:[door];
    const glazing=name==='채빛섬' ? K.material('hangang_chavit_glazing',
      new THREE.MeshPhongMaterial({color:0x77969a,specular:0xc8d1ce,shininess:85,transparent:true,opacity:.58,depthWrite:false,side:THREE.DoubleSide}))
      : {tex:'glass',color:name==='가빛섬'?0x6aa996:0x87b5c9};
    K.polyWalls(poly,0,top,{mat:glazing,thick:.035,openings:doors.map(d=>({edge:d.edge,at:d.at,w:Math.min(5.8,Math.hypot(poly[(d.edge+1)%poly.length][0]-poly[d.edge][0],poly[(d.edge+1)%poly.length][1]-poly[d.edge][1])-.3),y0:0,y1:3.5}))});
    const glow=new THREE.MeshBasicMaterial({color:ledColor,transparent:true,opacity:.12,depthWrite:false});
    const ledKey=K.material('hangang-led-'+name,glow);ledMats.push(glow);
    const ns=K.orient(poly);
    poly.forEach((a,i)=>{
      const b=poly[(i+1)%poly.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.ceil(L/2.35);
      for(let j=0;j<N;j++) {
        const t=j/N,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        if(doors.some(d=>i===d.edge&&Math.abs(t*L-d.at)<3))continue;
        box(x,0,z,.13,top,.13,metal);
        box(x+ns[i][0]*.1,.15,z+ns[i][1]*.1,.045,top-.2,.045,ledKey);
      }
      for(const y of [...heights,top])K.wall(...a,...b,y+.02,y+.19,{mat:metal,thick:.19,solid:false});
      for(const y of [...heights.slice(1),top])K.wall(...a,...b,y-.6,y+.02,{mat:0x8fa3a0,thick:.07,solid:false}); // spandrel band below each slab
      heights.forEach((y,q)=>{const m=(y+(heights[q+1]??top))/2+.4;if(!(q===0&&doors.some(d=>d.edge===i)))rod3([a[0],m,a[1]],[b[0],m,b[1]],.035,metal);}); // transom
    });
    doors.forEach((d,q)=>{const e=poly[d.edge],f=poly[(d.edge+1)%poly.length];Fu.entrance(d.x,d.z,d.rot,{w:Math.min(5.8,Math.hypot(f[0]-e[0],f[1]-e[1])-.3)-.25,h:3.35,name:q?null:name,clear:2.8,bg:'#274956'});Fu.claim(d.x,d.z,3.2,0);});
    return door;
  }
  function core(cx,cz,ys,names,poly,topFloor='hg_oak') {
    // Two parallel flights and a full-width far landing. Holes include head clearance.
    const hole=rect(cx-4.1,cz-10,cx+4.1,cz+10);
    for(let i=0;i<ys.length;i++) {
      K.slab(poly,ys[i],{mat:i===ys.length-1?topFloor:FLOOR,under:SOFFIT,holes:i?[hole]:[],thick:.28});
      if(i===0)K.hpoly(FLOOR,poly,.045); // cover city river-hole grass without changing floor datum
      if(i) {
        // close the near landing, keeping both flight ends open to the corridor
        K.slab(rect(cx-4.1,cz+7.5,cx+4.1,cz+10),ys[i],{mat:FLOOR,under:SOFFIT,thick:.18});
        rail([cx-4.1,cz-10],[cx-4.1,cz+7.4],ys[i],true);
        rail([cx+4.1,cz-10],[cx+4.1,cz+7.4],ys[i],true);
        // far end of the well, and on the top floor the half with no flight going up
        rail([cx-4.1,cz-10],[cx+4.1,cz-10],ys[i],true);
        if(i===ys.length-1)rail([cx-4.1,cz+7.5],[cx,cz+7.5],ys[i],true);
      }
      if(i<ys.length-1) {
        const a=ys[i],b=ys[i+1],m=(a+b)/2;
        K.stairs(cx-2,cz+7.5,cx-2,cz-7.5,{w:3.6,ya:a,yb:m,mat:{tex:'hg_terrazzo',color:0xc9c4ba}});
        for(const dx of[-3.78,-.22])Fu.balustrade([cx+dx,cz+7.5],[cx+dx,cz-7.5],a,m);
        K.slab(rect(cx-4,cz-10,cx+4,cz-7.5),m,{mat:FLOOR,under:SOFFIT,thick:.2,ceil:false}); // no ceiling: keeps the night light column of the well whole
        // guard the three free sides of the mid landing; the flights meet it on the fourth
        rail([cx-4,cz-10],[cx+4,cz-10],m,true);rail([cx-4,cz-10],[cx-4,cz-7.5],m,true);rail([cx+4,cz-10],[cx+4,cz-7.5],m,true);
        K.stairs(cx+2,cz-7.5,cx+2,cz+7.5,{w:3.6,ya:m,yb:b,mat:{tex:'hg_terrazzo',color:0xc9c4ba}});
        for(const dx of[.22,3.78])Fu.balustrade([cx+dx,cz-7.5],[cx+dx,cz+7.5],m,b);
      }
      sign(['계단 · 승강기',names[i]],cx,ys[i]+2.2,cz+10.7,5,.8);
      // the roof copy has no ceiling to hang from: stand it on two posts
      if(i===ys.length-1)for(const s of[-2.55,2.55])K.cyl({x:cx+s,y:ys[i],z:cz+10.7,r:.05,h:2.6,seg:8,mat:metal,solid:false});
    }
    const ex=cx+7.1,ez=cz+4;
    lift({name:'세빛섬 '+names[0]+' 승강기',x:ex,z:ez,w:2.6,d:2.6,floors:ys.map((y,i)=>({label:(i+1)+'층',y,name:names[i]})),mat:0xaebbc1});
    return {hole,avoid:(x,z)=> (x>cx-5&&x<cx+9&&z>cz-11&&z<cz+12)||(x>cx-3&&x<cx+16&&z>cz+7&&z<cz+21)};
  }
  // Recessed downlights on a grid in the soffit (y is the height the old light bars hung at, just under the slab).
  function roomLights(poly,y,spacing=7,avoid=()=>false) {
    const b=K.polyBBox(poly),step=spacing/2;
    for(let x=b[0]+2.5;x<b[2]-2;x+=step)for(let z=b[1]+2.5;z<b[3]-2;z+=step)if(inside([x,z],poly,1.3)&&!avoid(x,z)){
      K.cyl({x,y:y+.045,z,r:.16,h:.022,seg:10,mat:0xd9d9d4,solid:false});K.cyl({x,y:y+.035,z,r:.115,h:.03,seg:10,mat:{tex:'emit',color:0xffeed2},solid:false});
    }
  }
  // Round steel columns, painted white, with a base ring.
  function columns(poly,ys,excluded) {
    const b=K.polyBBox(poly);
    for(let x=b[0]+7;x<b[2]-4;x+=10)for(let z=b[1]+7;z<b[3]-4;z+=11)if(inside([x,z],poly,2)&&!excluded(x,z)){
      K.cyl({x,y:0,z,r:.24,h:ys[ys.length-1],mat:0xecece8,seg:14});
      for(const y of ys.slice(0,-1))K.cyl({x,y,z,r:.31,h:.12,mat:0x9aa3a6,seg:14,solid:false});
    }
  }
  // Furniture comes from hangang-furniture.js (instanced, modelled); these keep the first model's call shapes.
  const Fu=H.Fu;
  function furnishGrid(poly,y,avoid,kind,spacing=4.7) { Fu.fill(poly,y,spacing,1.6,(x,z)=>!avoid(x,z),(x,z,n)=>Fu.diningSet(x,y,z,{seats:4,round:n%2===0})); }
  const sofa=(x,y,z,w=3,rot=0)=>Fu.sofaAt(x,y,z,w,rot+Math.PI,[0x51696b,0x6a5f52,0x4f6072][Math.abs(Math.round(x+z))%3]);
  const coffeeTable=(x,y,z,w=1.4)=>Fu.coffeeAt(x,y,z,w);
  // Booth: two leather benches facing each other across a set table.
  function booth(x,y,z,rot=0) {
    const c=Math.cos(rot),s=Math.sin(rot);
    for(const side of [-1,1])Fu.put('sofa',x+c*side*1.2,y,z-s*side*1.2,Math.atan2(-side*c,side*s),0x6a4a3a,[1.05,1,1]);
    Fu.put('tableSquare',x,y,z,rot,0x7a5a3f,[1.3,1,2.2]);
    for(const side of [-1,1])for(const d of[-.5,.5])Fu.put('setting',x+c*side*.28+s*d,y+.756,z-s*side*.28+c*d,Math.atan2(side*c,-side*s));
    Fu.claim(x,z,2.3,y);Fu.block(x,z,3.2,2,rot,y,.7);
  }
  function artPanel(x,y,z,w,h,rot=0,index=0) {
    box(x,y,z,w,h,.12,0xeee9df,true,rot);
    const sin=Math.sin(rot),cos=Math.cos(rot);
    for(let i=0;i<5;i++) {
      const dx=(i-2)*w*.14;
      box(x+cos*dx+sin*.075,y+h*.22,z-sin*dx+cos*.075,w*.1,h*(.28+(i+index)%3*.12),.025,[0x376a80,0xd1ac6d,0x86a8a0][(i+index)%3],false,rot);
    }
  }

  const gp=building(414267182).poly,gy=[0,5,18,23];
  const gc=core(-873,-746,gy,['가빛섬 · 이솔라 · 카페돌체','FIC 컨벤션홀','비스타 레스토랑','비스타 루프탑'],gp,'hg_boards');
  halls.push({poly:gp,floors:gy,top:27,open:27});
  // HG-L3: the OSM outline has staircase-like vertices, while the filmed
  // envelope has rounded ends and glazing rolling inward into its crown.
  // Keep the existing floor/core polygons and all furnishings behind this skin.
  const hullPoints=gp.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const hullHalf=points=>{const h=[];for(const p of points){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p);}return h;};
  const hullA=hullHalf(hullPoints),hullB=hullHalf(hullPoints.slice().reverse());
  const hull=hullA.slice(0,-1).concat(hullB.slice(0,-1));
  const gCenter=[-880.5,-736],gCurve=new THREE.CatmullRomCurve3(hull.map(p=>new THREE.Vector3(gCenter[0]+(p[0]-gCenter[0])*1.018,0,gCenter[1]+(p[1]-gCenter[1])*1.018)),true,'centripetal');
  const gSkin=Array.from({length:112},(_,i)=>{const p=gCurve.getPoint(i/112);return[p.x,p.z];});
  const gNormals=K.orient(gSkin),gDoor=nearestEdge(gSkin,-855.25,-724.8);
  const gGlass=K.material('hangang_gavit_clear',new THREE.MeshLambertMaterial({color:0x80b5ac,transparent:true,opacity:.23,side:THREE.DoubleSide,depthWrite:false}));
  const gGlow=new THREE.MeshBasicMaterial({color:0xffcf75,transparent:true,opacity:.12,depthWrite:false});
  const gLed=K.material('hangang-led-가빛섬',gGlow);ledMats.push(gGlow);
  const gShoulder=17.55,gTop=27;
  const crown=(p,t)=>{const a=t*Math.PI/2,scale=.6+.4*Math.cos(a);return[gCenter[0]+(p[0]-gCenter[0])*scale,gShoulder+(gTop-gShoulder)*Math.sin(a),gCenter[1]+(p[1]-gCenter[1])*scale];};
  K.slab(gSkin,0,{mat:0xb4b8b2,thick:.18});
  K.hpoly(FLOOR,gSkin,.05); // marble finish out to the glass, above the island deck layer
  // 2F floor runs out to the glass skin, 5mm under the gp slab, so the concave corners leave no slit
  K.slab(gSkin,4.995,{mat:FLOOR,under:SOFFIT,thick:.28,holes:[gc.hole]});
  for(let i=0;i<gSkin.length;i++){
    const a=gSkin[i],b=gSkin[(i+1)%gSkin.length],n=gNormals[i],door=Math.hypot((a[0]+b[0])/2-gDoor.x,(a[1]+b[1])/2-gDoor.z)<3.6;
    K.wall(...a,...b,door?3.6:0,gShoulder,{mat:gGlass,thick:.025});
    if(!door)rod3([a[0],0,a[1]],[a[0],gShoulder,a[1]],.045,0x9eafad);
    for(const y of[5,10.6,16.3,gShoulder])rod3([a[0],y,a[1]],[b[0],y,b[1]],.045,0xa5b5b3);
    if(i%4===0&&!door)box(a[0]-n[0]*.06,.35,a[1]-n[1]*.06,.035,gShoulder-.35,.035,gLed);
    // The upper 35% rolls inward to 60% of the plan radius. The retained
    // upper floors/terrace can project outside this glazed crown.
    for(let j=0;j<10;j++){
      const t=j/10,u=(j+1)/10,a0=crown(a,t),a1=crown(a,u),b0=crown(b,t),b1=crown(b,u);
      // no pane between the roof deck (23m) and head height: people walk between the ribs there
      if(j<4||j>5)K.quad(gGlass,[a0,b0,b1,a1],[n[0],t,n[1]]);
      if(j<4||j>5)rod3(a0,a1,.045,0xa5b5b3);
      // instead of slanted ribs through the walking height, every fourth bay gets a straight post under the j=5 ring
      if(j===5&&i%4===0){const c=crown(a,u);if(K.pointInPoly(c[0],c[2],gp))K.cyl({x:c[0],y:23,z:c[2],r:.06,h:c[1]-23,seg:8,mat:0xa5b5b3});}
      if(j%2===1)rod3(a1,b1,.045,0xa5b5b3);
    }
  }
  Fu.entrance(gDoor.x,gDoor.z,gDoor.rot,{w:6.6,h:3.45,name:'가빛섬',clear:3.6,bg:'#274956'});Fu.claim(gDoor.x,gDoor.z,3.6,0);
  // opaque spandrel bands at the 2F slab and under the shoulder, so the skin reads as storeys and not one flat sheet
  for(let i=0;i<gSkin.length;i++){const a=gSkin[i],b=gSkin[(i+1)%gSkin.length];for(const [y0,y1] of[[4.35,5.12],[16.85,17.5]])K.wall(...a,...b,y0,y1,{mat:0x8fa3a0,thick:.07,solid:false});
    if(i%2===0){const n=gNormals[i];box(a[0]+n[0]*.09,0,a[1]+n[1]*.09,.07,gShoulder,.16,0xdfe4e2,false,Math.atan2(n[0],n[1]));}}
  const arch=t=>[-858-7*Math.sin(t*Math.PI),17.9+10.1*Math.sin(t*Math.PI),-769+44*t];
  for(let i=0;i<36;i++)rod3(arch(i/36),arch((i+1)/36),.30,0xeef0f2);
  // The arch leans up through 3F and the roof deck: block the stretch that is lower than a head, so nobody walks through the beam.
  for(const [t0,t1,y]of [[0,.06,18],[.94,1,18],[.168,.24,23],[.76,.832,23]]){const a=arch(t0),b=arch(t1);K.phys.addWall(a[0],a[2],b[0],b[2],y,y+1.9,.3,'hangang');}
  // Where the arch comes up through the roof deck, a low concrete planter seats its foot and shows the blocked stretch.
  for(const [t0,t1]of [[.168,.24],[.76,.832]]){const a=arch(t0),b=arch(t1),dx=b[0]-a[0],dz=b[2]-a[2];box((a[0]+b[0])/2,23,(a[2]+b[2])/2,1.3,.45,Math.hypot(dx,dz)+.9,0xbdb8ae,true,Math.atan2(dx,dz));}
  // The rotated hall fits the broad southwest wing and leaves the existing core accessible.
  const hr=-.30,hc=Math.cos(hr),hs=Math.sin(hr);
  const hp=(x,z)=>[-888+x*hc+z*hs,-746-x*hs+z*hc];
  const hallPoly=[hp(-10,0),hp(10,0),hp(10,41),hp(-10,41)];
  const hallAt=(x,z,pad=0)=>{const dx=x+888,dz=z+746,u=dx*hc-dz*hs,v=dx*hs+dz*hc;return Math.abs(u)<10+pad&&v>-pad&&v<41+pad;};
  const hb=(x,y,z,w,h,d,mat,solid=false)=>{const p=hp(x,z);box(p[0],y,p[1],w,h,d,mat,solid,hr);};
  const hsign=(text,x,y,z,w,h,bg='#20343e',fg='#f6e7cb')=>{const p=hp(x,z);sign(text,p[0],y,p[1],w,h,hr,bg,fg);};
  columns(gp,gy,(x,z)=>gc.avoid(x,z)||hallAt(x,z,1));
  for(const y of[5,18,23])ribs(gp,y,gCenter,(x,z)=>K.pointInPoly(x,z,gc.hole)||(y===18&&hallAt(x,z,.4)));
  for(let i=0;i<4;i++)K.zone({name:'가빛섬',floor:(i+1)+'층',sub:['이솔라 · 카페돌체 · 튜브스터 접수 · 편의점','FIC 컨벤션홀 · 기업연회','비스타 레스토랑','비스타 루프탑 · 한강 전망'][i],poly:i<2?gSkin:gp,y0:gy[i],y1:i<3?gy[i+1]-.15:28,priority:6}).roofLimit=i<3?26.5:undefined; // night light: the stairwell reaches the canopy; 1F/2F reach out to the glass skin so the cells along the glazing stay lit

  // 1F: cafe service, bakery display, lounge clusters and a marina reception.
  roomLights(gp,4.65,8,gc.avoid);
  Fu.partition(-900,-722,-883,-722,0,3.6,{mat:{tex:'hg_soffit_wood',color:0xe6d9c0},thick:.18,doors:[{at:13,w:3,leaf:false}],doorH:3,sign:[{text:'CAFE DOLCE',at:6.5,y:3.1,w:4.4,h:.42,side:-1,fg:'#57756c'}]});
  sign('카페돌체',-894,2.8,-721.8,7,.85,0,'#57756c');
  Fu.counter(-895,0,-718,8,0,{front:{tex:'hg_soffit_wood',color:0xcdb892},equipment:['case','espresso','pos','menu','espresso','sink']});
  Fu.backBar(-893,0,-721.55,7,0,{h:2.3,wood:0x6b5440,back:0x57756c});visitor(-896,0,-719.6,0,0);visitor(-892.5,0,-719.6,3,0);
  for(const x of[-898,-895,-892])Fu.pendant(x,4.72,-717.6,1.9,0x57756c,.24);
  sign(['카페돌체','커피 · 음료 · 디저트'], -895,2.65,-722.1,5,1);
  for(const [x,z]of [[-900,-710],[-893,-709],[-901,-726],[-889,-728],[-891,-737]]) {
    sofa(x,0,z,3);coffeeTable(x,0,z-1.5);K.person(x,0,z,{sit:true});
  }
  for(const [x,z]of [[-897,-733],[-889,-716],[-884,-724]])table(x,0,z);
  Fu.counter(-859,0,-744,7,-Math.PI/2,{equipment:['pos','menu','pos','menu'],front:{tex:'hg_soffit_wood',color:0x9cc0c8}});visitor(-858,0,-743,1,-Math.PI/2);visitor(-858,0,-746,4,-Math.PI/2);
  sign(['튜브스터 접수','골든블루마리나 · 수상레저 안내'], -858.3,2.6,-744,7,1.1,Math.PI/2);
  for(let i=0;i<5;i++){box(-857.8,.25,-749+i*1.1,.6,1,.12,0xe59949);box(-857.8,.5,-749+i*1.1,.2,.5,.16,0x263b44);}
  sign('GS25',-894,2.6,-704,4,.8,0,'#0873b7');shelf(-901,0,-704,3.2);shelf(-897.4,0,-700.9,2.2);
  Fu.counter(-894.6,0,-705.6,2.4,0,{front:0x0873b7,equipment:['pos','menu']});Fu.backBar(-901.8,0,-707.3,3,0,{h:2.1,goods:true,wood:0xe8e6e0,back:0xd9dde0,top:0xc9ccce});visitor(-894.6,0,-706.6,5,0);
  for(const [x,z]of [[-898,-741],[-860,-756]])planter(x,z,0,1.5);
  // Current operator guide lists Isola on 1F. Preserve existing cafe/marina
  // furnishings; this ground-floor dining corner is an inferred partition.
  sign('이솔라',-870,2.8,-763,5,.85,0,'#d9c4a2','#3d423a');
  table(-879,0,-764);
  table(-867,0,-764,'dining',false);
  // The operator illustrates pizza on Isola's menu. Set an original example
  // on one existing table; furnishings, exact plate and service layout are inferred.
  {
    const x=-867,z=-764,Q=(a,b)=>[x+a,z+b];
    const disk=(a,b,y,r,h,seg,mat)=>{const [px,pz]=Q(a,b);K.cyl({x:px,z:pz,y,r,h,seg,mat,solid:false});};
    disk(0,0,.823,.220,.021,20,0xe4dfd3);
    disk(0,0,.844,.175,.031,20,0xb97d3d);
    disk(0,0,.875,.151,.004,20,0xd08c4f);
    for(let j=0;j<22;j++){
      const a=j*Math.PI*2/22,r=.164+(j%4-1.5)*.004;
      const [cx,cz]=Q(Math.cos(a)*r,Math.sin(a)*r);
      K.dome({x:cx,z:cz,y:.872,rx:.022,ry:.016+(j%3)*.004,rz:.022,seg:6,rings:3,
        mat:[0xbb8249,0xcb9050,0xa76a3c,0xa47442][j%4]});
    }
    for(let j=0;j<14;j++){
      const a=j*2.39996,r=.123*Math.sqrt((j+1)/14),u=Math.cos(a)*r,v=Math.sin(a)*r;
      disk(u,v,.879,.018+(j%4)*.004,.005,7,[0xc14c34,0xe8cca1,0xd86c3e][j%3]);
      if(j%2===0){
        const [px,pz]=Q(u+.012,v-.008);
        K.quad(j%4===0?0x678047:0x4e693d,
          [[px-.009,.886,pz],[px+.002,.894,pz-.014],[px+.014,.886,pz+.004],[px+.002,.888,pz+.012]],[0,1,0]);
      }
    }
  }

  // 2F: 28 rows × (8 + 9 + 8) = 700 theatre seats; cross and longitudinal aisles.
  K.slab(hallPoly,5.012,{mat:{tex:'carpet',color:0x637780},thick:.008,ceil:false});
  K.polyWalls(hallPoly,5,8.3,{mat:{tex:'hg_soffit_wood',color:0xdccdb2},inner:{tex:'hg_carpet',color:0xe6d9c6},thick:.16,openings:[
    {edge:1,at:15,w:2.6,y0:5,y1:8.2},{edge:1,at:39,w:3,y0:5,y1:8.2},
    {edge:2,at:10,w:3,y0:5,y1:8.2},
  ]});
  // Hall wall dressing: skirting and cap, door frames with open timber leaves, and the hall name on the lobby side.
  hallPoly.forEach((a,i)=>{
    const b=hallPoly[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,rot=Math.atan2(-uz,ux);
    const doors=[[1,15,2.6],[1,39,3],[2,10,3]].filter(d=>d[0]===i),cuts=[0,...doors.flatMap(d=>[d[1]-d[2]/2,d[1]+d[2]/2]),L];
    for(let k=0;k<cuts.length;k+=2){const m=(cuts[k]+cuts[k+1])/2;box(a[0]+ux*m,5.01,a[1]+uz*m,cuts[k+1]-cuts[k],.12,.2,0x2f3133,false,rot);}
    box((a[0]+b[0])/2,8.3,(a[1]+b[1])/2,L,.05,.22,0x8f9aa0,false,rot);
    for(const [,at,w] of doors)Fu.doorway(a[0]+ux*at,a[1]+uz*at,ux,uz,5.01,w,3.1,{leaf:'wood',swing:-1});
  });
  {const q=hp(10.1,27),r=Math.atan2(hc,-hs);K.sign('FIC CONVENTION HALL',{x:q[0],y:7.35,z:q[1],w:8,h:.5,rotY:r,bg:null,fg:'#3d3428',bold:true,offset:.005});K.sign('FIC 컨벤션홀',{x:q[0],y:6.7,z:q[1],w:3,h:.3,rotY:r,bg:null,fg:'#3d3428',offset:.005});}
  // seat rows stop a walker (the seats themselves are instanced and carry no collision)
  for(let row=0;row<28;row++){const z=8+row*1.04+(row>=14?1.4:0);for(const [x0,x1] of[[-8.3,-3.9],[-2.5,2.5],[3.9,8.3]]){const a=hp(x0,z),b=hp(x1,z);K.phys.addWall(a[0],a[1],b[0],b[1],5.02,5.9,.22,'hangang');}}
  // A low enclosed hall wall and clear clerestory preserve the room without
  // the former 13m-high beige block obscuring the horizontal floor plates.
  K.polyWalls(hallPoly,8.3,17.7,{mat:gGlass,thick:.04});
  hallPoly.forEach((a,i)=>{const b=hallPoly[(i+1)%hallPoly.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<L;s+=3.5){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;box(x,8.3,z,.06,9.4,.06,0xa7afac);}});
  hb(0,5,3.2,16,.45,4.8,0x76604c,true);
  const sa=hp(8.3,7.2),sb=hp(8.3,2.7);
  K.ramp(...sa,...sb,{w:1.8,ya:5,yb:5.45,mat:'wood',rails:false});
  for(const side of [-1,1])for(let i=0;i<12;i++)hb(side*(7.1+i*.22),5.45,.5,.16,9.4,.4,i%2?0x253c4e:0x344c60);
  hb(0,8,.6,12.8,4.9,.25,0x152a3d);
  hsign(['FIC 컨벤션홀','세빛섬 · 한강 위의 만남'],0,10.4,.77,11.5,3.8,'#15394c','#f7e9ce');
  hb(-5.5,5.45,4.1,.9,1.12,.65,0xd1c1a7,true);
  hb(-5.5,6.57,4.1,1.05,.08,.75,dark);
  for(const x of [-7.2,7.2])hb(x,5.45,2.4,.8,1.7,.7,0x27313b);
  const seatXs=[...Array.from({length:8},(_,i)=>-8.05+i*.56),...Array.from({length:9},(_,i)=>-2.24+i*.56),...Array.from({length:8},(_,i)=>4.13+i*.56)];
  for(let row=0;row<28;row++) {
    const z=8+row*1.04+(row>=14?1.4:0);
    for(let seat=0;seat<25;seat++) {
      const x=seatXs[seat],p=hp(x,z);
      // Linked upholstered seats use a shared support, keeping 700 chairs within budget.
      Fu.put('seat',p[0],5.02,p[1],hr+Math.PI,(row+seat)%7===0?0x47687c:0x3f6072);
      if(row%5===0&&seat%6===1)K.person(p[0],5.05,p[1],{sit:true,rotY:hr});
    }
    hsign((row+1)+'열',-9.4,5.95,z,.55,.3);
  }
  for(const x of [-3.16,3.16]) {
    hb(x,5.025,23.2,1.25,.012,33,0xa99470);
    for(let z=8;z<39;z+=3)hb(x,5.04,z,.07,.02,.28,{tex:'emit',color:0xe5c891});
  }
  for(const z of [9,19,29,38]) {
    hb(0,16.5,z,19,.18,.3,metal);
    for(const x of [-7,-3,3,7])hb(x,16.25,z,1.9,.06,.6,{tex:'emit',color:0xf5deaf});
    for(const side of [-1,1])hb(side*9.8,7,z,.18,7,.8,0xa18b6c);
  }
  hsign('FIC 컨벤션홀 · 기업연회',0,8.7,40.85,11,1.1);
  K.zone({name:'FIC 컨벤션홀',floor:'가빛섬 2층',sub:'무대 · 중앙통로 · 연회 로비',poly:hallPoly,y0:5,y1:17.85,priority:8});
  roomLights(gp,17.65,8,(x,z)=>gc.avoid(x,z)||hallAt(x,z));
  Fu.counter(-861,5,-740,4.4,-Math.PI/2,{equipment:['pos','menu','pos'],front:{tex:'hg_soffit_wood',color:0xd9c4a6}});sign('FIC 컨벤션홀 · 접수',-861,7.7,-740,6,.75,-Math.PI/2);visitor(-860.1,5,-740.5,2,-Math.PI/2);
  for(const z of [-758,-752]){sofa(-857,5,z,3,Math.PI/2);coffeeTable(-859,5,z);}
  const entry=hp(10.15,15);sign('FIC 컨벤션홀',entry[0],8,entry[1],5,.8,hr+Math.PI/2);

  // 3F: Vista restaurant, a long bar and lounge. Existing furniture is retained.
  roomLights(gp,22.6,9,gc.avoid);
  K.slab([[-895,-747],[-879,-741],[-887,-713],[-907,-721]],18.012,{mat:'hg_oak',thick:.008,ceil:false});
  Fu.partition(-882,-759,-854,-759,18,4.6,{mat:{tex:'hg_soffit_wood',color:0xe2d2b6},doors:[{at:23,w:3,leaf:'glass'}],doorH:3,sign:[{text:'VISTA',at:8,y:3.2,w:4,h:.7,side:1,fg:'#3d423a'},{text:'비스타 레스토랑',at:8,y:2.6,w:3,h:.3,side:1,fg:'#3d423a'}]});Fu.claim(-859,-759,1.9,18);
  sign('비스타 레스토랑',-863,20.8,-758.8,6,.85,0,'#d9c4a2','#3d423a');
  for(const [x,z]of [[-863,-765],[-874,-765],[-859,-753]])table(x,18,z);
  booth(-884,18,-753,.3);booth(-894,18,-741,.3);
  Fu.counter(-889,18,-731,9,0,{h:1.08,d:.9,front:{tex:'hg_soffit_wood',color:0x8a7a62},top:0x253c3c,equipment:['taps','bottles','pos','sink','bottles','menu','bottles']});
  Fu.partition(-895.5,-734.3,-882.5,-734.3,18,4.3,{mat:0x52605a,thick:.18});
  Fu.backBar(-889,18,-733.9,9,0,{h:3,sign:'비스타',signBg:'#374a46',signFg:'#e7d6a9'});Fu.stoolRow(-893,-729.75,-885,-729.75,18,8,0x937d5e);
  visitor(-890,18,-732.6,1,0);visitor(-886.5,18,-732.6,4,0);
  for(const [x,z]of [[-901,-724],[-897,-714],[-902,-706],[-884,-719]]){sofa(x,18,z,3.5);coffeeTable(x,18,z-1.5,1.8);}
  for(const [x,z]of [[-900,-733],[-889,-707],[-856,-743]])table(x,18,z);
  for(const [x,z]of [[-901,-719],[-889,-745],[-857,-736]])planter(x,z,18,1.6);
  for(const [x,z]of [[-892,-722],[-884,-739],[-898,-711]]) {
    K.slab(rect(x-2.8,z-2.5,x+2.8,z+2),18.025,{mat:{tex:'carpet',color:0x7e8f86},thick:.01,ceil:false});
    sofa(x-1.9,18,z,3,Math.PI/2);sofa(x+1.9,18,z,3,-Math.PI/2);coffeeTable(x,18,z,1.7);
    K.person(x-1.9,18,z,{sit:true});
  }
  for(const [x,z]of [[-881,-726],[-898,-726],[-892,-714]]) {
    K.cyl({x,y:18,z,r:.08,h:1.02,mat:dark,seg:6,solid:false});
    K.cyl({x,y:19.02,z,r:.62,h:.08,mat:0xb28d5c,seg:12,solid:false});
    for(const dx of [-1,1])chair(x+dx,18,z,dx*Math.PI/2,0x937d5e);
  }
  for(const [x,z]of [[-899,-716],[-887,-724],[-887,-740]])planter(x,z,18,1.1);
  // Slatted ceiling islands and warm pendants make the pub read as a separate room.
  for(let i=0;i<11;i++)box(-889+i*.8,22.15,-726,.1,.24,15,0xb69b74);
  for(const x of [-893,-889,-885]){K.cyl({x,y:20.9,z:-731,r:.022,h:1.4,seg:6,mat:dark,solid:false});K.dome({x,y:20.6,z:-731,rx:.4,ry:.3,rz:.4,mat:0xc1a378,seg:20,rings:7});box(x,20.59,-731,.35,.03,.35,'emit');}
  K.zone({name:'비스타',floor:'가빛섬 3층',sub:'펍 · 창가 라운지',poly:[[-904,-742],[-878,-732],[-887,-702],[-911,-710]],y0:18,y1:22.85,priority:7});

  // Rooftop viewing terrace and retained petal canopies, silhouette to 27m.
  gp.forEach((a,i)=>rail(a,gp[(i+1)%gp.length],23,true));
  // 3F: the skin wall stops at the shoulder below this floor and the crown glazing has no collision
  gp.forEach((a,i)=>rail(a,gp[(i+1)%gp.length],18,true));
  furnishGrid(gp,23,(x,z)=>gc.avoid(x,z)||x>-884||z<-751,'dining',7.5);
  for(const [x,z]of [[-899,-740],[-884,-714],[-861,-761]])planter(x,z,23,2.6);
  for(const [x,z,rx,rz]of [[-897,-747,7,14],[-887,-720,7,9],[-859,-758,5,9]])K.dome({x,y:25.4,z,rx,ry:1.6,rz,mat:{tex:'glass',color:0xc3d9df},seg:24,rings:6}); // rims overhead, not across the deck at eye height
  sign('4층 비스타 루프탑 · 한강 전망',-884,25,-727,10,.8);
  for(const s of[-5.06,5.06])K.cyl({x:-884+s,y:23,z:-727,r:.06,h:2.4,seg:8,mat:metal,solid:false});
  // P018-3: a glazed canopy over the stair arrival closes the well. The night
  // room light needs a ceiling over each storey of the stairwell to reach it.
  K.slab(rect(-877.1,-756,-868.9,-736),26,{mat:{tex:'glass',color:0xc3d9df},under:{tex:'glass',color:0xc3d9df},thick:.12});
  for(const [x,z]of [[-877.1,-756],[-868.9,-756],[-877.1,-736],[-868.9,-736]])K.cyl({x,y:23,z,r:.06,h:2.88,seg:8,mat:metal,solid:false});
  signPost('튜브스터',-857,2.1,-704,4.8,.8);signPost('골든블루마리나',-917,2.2,-718,6,.8,Math.PI/2);
  for(let i=0;i<5;i++) {
    const x=-913-i*3,z=-686-i*2;
    K.cyl({x,y:-.85,z,r:1.55,h:.43,seg:24,mat:[0xecc957,0xd87654,0xf0ede0][i%3],solid:false});
    K.cyl({x,y:-.4,z,r:.7,h:.1,seg:16,mat:0xb38b61,solid:false});
    K.cyl({x,y:-.3,z,r:.04,h:2,seg:6,mat:metal,solid:false});
    K.dome({x,y:1.5,z,rx:1.4,ry:.45,rz:1.4,mat:0xf2e7cc,seg:12,rings:3});
  }

  // 2024 Seoul report: 채빛 1F 비어가든, 2F 채빛퀴진. The retained third-floor
  // banquet partitions, stage, furnishings and terrace seating positions are estimates.
  const cp=building(320797228).poly,cy=[0,7,14];
  const cc=core(-793,-819,cy,['애니버셔리 · 비어가든','채빛퀴진 · 뷔페','채빛 PDR · 연회실'],cp);
  halls.push({poly:cp,floors:cy,top:19});
  shell(cp,cy,19,'채빛섬',[-777,-804],0x599ee8);columns(cp,[0,19],cc.avoid);
  K.slab(cp,19,{mat:'roofgravel',under:SOFFIT,thick:.3});
  {const c=cp.reduce((m,q)=>[m[0]+q[0]/cp.length,m[1]+q[1]/cp.length],[0,0]);for(const y of[7,14,19])ribs(cp,y,c,(x,z)=>K.pointInPoly(x,z,cc.hole));}
  for(let i=0;i<3;i++) {
    K.zone({name:'채빛섬',floor:(i+1)+'층',sub:['애니버셔리 · 비어가든','채빛퀴진 · 뷔페 다이닝','채빛 PDR · 연회실'][i],poly:cp,y0:cy[i],y1:i===2?19:cy[i+1]-.1,priority:6}).roofLimit=19.5; // night light: the stairwell reaches the roof slab
    roomLights(cp,cy[i]+(i===2?4.65:6.65),8,cc.avoid);
  }
  sign(['비어가든','맥주 · 한강 테라스'], -779,2.9,-813,6,1.1,0,'#405a45','#f1e2bc');
  Fu.counter(-779,0,-813.2,4.6,0,{h:1.08,front:{tex:'hg_soffit_wood',color:0xb9c4a8},top:0x3a3f3a,equipment:['taps','pos','taps','menu']});
  Fu.backBar(-779,0,-815.3,4.6,0,{h:2.5});Fu.stoolRow(-781,-811.95,-777,-811.95,0,5,0x405a45);visitor(-779.6,0,-814.3,2,0);
  sign('채빛퀴진 · 2층 ↑',-784,2.5,-808,4,.6);
  for(const [x,z]of [[-806,-815],[-804,-807],[-803,-829]]){sofa(x,0,z,3);coffeeTable(x,0,z-1.5);}
  box(-776,0,-831,9,.35,5,'wood',true);box(-776,.35,-832,2.2,.85,1.8,0x202c32);box(-776,1.2,-831.2,2.2,.08,.4,0xe7e2d7);
  K.slab(rect(-781.5,-828,-770.5,-819),.06,{mat:{tex:'carpet',color:0x8f9b87},thick:.01,ceil:false});
  for(const z of [-826.5,-825.2,-823.9,-822.6])for(const x of [-779.5,-778.3,-777.1,-775.3,-774.1,-772.9])chair(x,0,z,0,0xa98965);
  box(-776,.35,-834,9,3.2,.2,0x64756a);
  for(let i=0;i<7;i++)box(-780+i*1.3,4.8,-828,.12,.22,11,0xaa9775);
  sign(['애니버셔리','대관 · 팝업'],-776,3,-833,6,.8);
  buffet(-774,7,-831,7);buffet(-775,7,-821,7);
  sign('채빛퀴진',-774,10,-831,6,1,0,'#6a5741');
  for(const [x,z,t]of [[-774,-831,'따뜻한 요리'],[-775,-821,'샐러드 · 디저트']])sign(t,x,9,z,4,.55);
  for(const [x,z]of [[-806,-816],[-803,-808],[-787,-804],[-803,-826],[-783,-832],[-773,-814],[-776,-807],[-780,-820],[-775,-837]])if(!cc.avoid(x,z))table(x,7,z);
  booth(-780,7,-812,.2);
  for(const [x,z]of [[-780,-825],[-778,-816]])planter(x,z,7,1.1);
  box(-775,12.7,-826,9,.18,14,0xc7b68f);
  for(const z of [-831,-826,-821])box(-775,12.65,z,7,.04,.35,{tex:'emit',color:0xffe3ac});
  Fu.partition(-782,-838,-782,-815,14,4.7,{mat:{tex:'hg_soffit_wood',color:0xe6d6bc},doors:[{at:18,w:2.6,leaf:'wood',swing:-1}],doorH:2.6,sign:[{text:'채빛 PDR',at:12,y:2.9,w:3,h:.45,side:-1,fg:'#4a3a2e'},{text:'연회실',at:21,y:2.2,w:1,h:.24,side:-1,fg:'#4a3a2e'}]});
  Fu.partition(-782,-824,-769,-824,14,4.7,{mat:{tex:'hg_soffit_wood',color:0xe6d6bc},doors:[{at:3,w:2.2,leaf:'wood'}],doorH:2.6});
  Fu.claim(-782,-820,1.7,14);Fu.claim(-779,-824,1.6,14);
  for(const [x,z]of [[-775,-831],[-776,-818],[-805,-817],[-802,-807]])table(x,14,z,'banquet');
  sign('채빛 PDR · 연회실',-779,16.8,-815,6,.8);
  for(const [x,z]of [[-774,-835],[-777,-826]])artPanel(x,15,z,3,1.8);
  for(let i=0;i<8;i++)box(-780+i*1.3,18.45,-831,.12,.18,11,0xb89c78);
  // The operator photo shows a glass drum with a raised steel lattice around
  // its upper return and one curved end. Overall Chavit height is listed as 21 m.
  for(const [key,part] of Object.entries(chavitCrown)){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(part.p,3));
    geometry.setIndex(part.i);
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:key==='ribs'?0x849198:0xc8cecd,side:THREE.DoubleSide}));
    mesh.name='채빛섬 '+(key==='ribs'?'외피 교차 트러스':'지붕 테두리');
    mesh.position.set(-790,0,-820);
    K.addMesh(mesh);
  }
  for(let i=0;i<7;i++)bench(-821+i*4,-798,0,0);
  // Open-air beer tables occupy the existing river-facing islet deck, clear of its
  // entrance and connecting footbridges. Their exact arrangement is not documented.
  for(const [x,z]of [[-762,-833],[-762,-841],[-773,-847]]) {
    table(x,0,z);
    for(const dx of [-.32,.32]) {
      K.cyl({x:x+dx,y:.83,z,r:.075,h:.2,seg:10,mat:0xcfa34c,solid:false});
      K.cyl({x:x+dx,y:1.03,z,r:.076,h:.035,seg:10,mat:0xf0e8d5,solid:false});
    }
  }
  signPost(['비어가든','한강 테라스'],-762,1.9,-828,3.6,.9,Math.PI/2,'#405a45','#f1e2bc');

  // 2024 Seoul report: 솔빛섬 무드서울 wine dining; weekly live music on 2F.
  // Keep the existing shell/core and decorative artwork; bar and stage layouts are estimates.
  const sp=building(320797229).poly,sy=[0,6],sh=rect(-902.6,-835,-899.4,-821.4);
  const SDARK={tex:'hg_terrazzo',color:0x8d8a84,gloss:.5};halls.push({poly:sp,floors:sy,top:11});
  K.slab(sp,0,{mat:SDARK});K.hpoly(SDARK,sp,.045);K.slab(sp,6,{mat:'hg_oak',under:'hg_soffit_wood',holes:[sh]});
  K.stairs(-901,-822,-901,-833,{w:2.8,ya:0,yb:6,mat:{tex:'hg_terrazzo',color:0xc9c4ba}});
  for(const dx of[-1.36,1.36])Fu.balustrade([-901+dx,-822],[-901+dx,-833],0,6);
  K.slab(rect(-903,-836,-899,-833),6,{mat:'hg_oak',under:'hg_soffit_wood',thick:.2});
  rail([-899.4,-832.8],[-899.4,-821.4],6,true);
  // west side and south end of the stair well; the top landing (z<-833) stays open
  rail([-902.6,-833],[-902.6,-821.4],6,true);rail([-902.6,-821.4],[-899.4,-821.4],6,true);
  lift({name:'솔빛섬 승강기',x:-897,z:-834,w:2.2,d:2.2,floors:[{label:'1층',y:0,name:'무드서울 · 와인 다이닝'},{label:'2층',y:6,name:'무드서울 · 라이브 공연'}]});
  shell(sp,sy,11,'솔빛섬',[-877,-828],0x72db9e);K.slab(sp,11,{mat:'roofgravel',under:'hg_soffit_wood'});
  // HG-L4 / hTk_1500: an oblate bronze shell above a concrete drum. The
  // photographed ~1.5 width/height proportion is fitted around the existing
  // 33m OSM body; a literal 20m shell would cut through its occupied floors.
  // Both floors, restaurant entrance, lift, stairs and furniture are retained.
  const solProfile=[[2.6,1],[6.6,1.03],[10.6,1.03],[15,.97],[20,.78],[24,.45],[26.3,.13],[26.6,.01]];
  const solRadius=y=>{let j=1;while(j<solProfile.length-1&&y>solProfile[j][0])j++;const a=solProfile[j-1],b=solProfile[j];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);};
  const solPoint=(a,y)=>[-890+17.7*solRadius(y)*Math.cos(a),y,-828+13.2*solRadius(y)*Math.sin(a)];
  for(let i=0;i<64;i++){
    const a=i/64*Math.PI*2,b=(i+1)/64*Math.PI*2;
    // East restaurant door and the south bridge-side entry stay open.
    if(i<3||i>60||i>=14&&i<=17)continue;
    K.quad(0x9a9892,[[-890+17.7*Math.cos(a),-1.1,-828+13.2*Math.sin(a)],[-890+17.7*Math.cos(b),-1.1,-828+13.2*Math.sin(b)],solPoint(b,2.6),solPoint(a,2.6)],[Math.cos(a),0,Math.sin(a)]);
    rod3(solPoint(a,2.6),solPoint(b,2.6),.08,0xafada5);
  }
  box(-912,0,-835,.7,18,10,0xb8bab7);
  const solWindowGlow=new THREE.MeshBasicMaterial({color:0xffcf75,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide});
  const solWindow=K.material('hangang_solbit_window',solWindowGlow);ledMats.push(solWindowGlow);
  for(let j=0;j<42;j++)for(let i=0;i<64;i++){
    const a=i/64*Math.PI*2,b=(i+1)/64*Math.PI*2,y=2.6+j*24/42,y1=2.6+(j+1)*24/42;
    if(y<3.6&&(i<3||i>60))continue; // open east entrance to the retained restaurant
    const windowBay=(i>=15&&i<=16&&y<5.5)||((i<=3||i>=62)&&y<14.8);
    K.quad(windowBay?solWindow:0x514a3b,[solPoint(a,y),solPoint(b,y),solPoint(b,y1),solPoint(a,y1)],[Math.cos(a),.2,Math.sin(a)]);
    rod3(solPoint(a,y1),solPoint(b,y1),.062,j%3===0?0xb39865:0x967b4d);
    if(i%2===0)rod3(solPoint(a,y),solPoint(a,y1),.075,0x876d43);
    if(i%4===0)rod3(solPoint(a,y),solPoint(b,y1),.025,0xbca477);
  }
  for(let i=0;i<2;i++)K.zone({name:'솔빛섬',floor:(i+1)+'층',sub:i?'무드서울 · 라이브 공연':'무드서울 · 와인 다이닝',poly:sp,y0:sy[i],y1:i?11:5.9,priority:6});
  Fu.hostStand(-880,0,-832,Math.PI/2,'무드서울',{});
  Fu.backBar(-886,0,-838.3,6.4,0,{h:3.2,sign:['무드서울','와인 · 한강 다이닝'],signBg:'#392d33',signFg:'#e5cba2'});
  function wineBottle(x,y,z,i=0) {
    K.cyl({x,y,z,r:.065,h:.25,seg:8,mat:i%2?0x653e39:0x344c3d,solid:false});
    K.cyl({x,y:y+.25,z,r:.028,h:.12,seg:6,mat:0x344c3d,solid:false});
    box(x,y+.09,z+.065,.085,.11,.012,0xe0d1b1);
  }
  function wineGlass(x,y,z) {
    K.cyl({x,y,z,r:.06,h:.012,seg:10,mat:0xbfcac8,solid:false});
    K.cyl({x,y:y+.012,z,r:.011,h:.12,seg:6,mat:0xbfcac8,solid:false});
    K.dome({x,y:y+.13,z,rx:.065,ry:.09,rz:.065,seg:10,rings:4,mat:{tex:'glass',color:0xd5c5bb}});
  }

  for(const [x,z,rot,i]of [[-892,-824,0,0],[-886,-832,0,1],[-884,-823,Math.PI/2,2]]){artPanel(x,.3,z,4,2.5,rot,i);Fu.claim(x,z,2.3,0);}
  for(const [x,z]of [[-894,-829],[-881,-828]]) {
    box(x,0,z,1.6,.65,1.6,0xb9c6c2,true);
    K.dome({x,y:.65,z,rx:.6,ry:1.1,rz:.6,seg:12,rings:6,mat:0xa4c6c1});
  }
  for(const [x,z]of [[-889.5,-828],[-882,-835.5]]) {
    K.cyl({x,y:0,z,r:.07,h:.73,seg:6,mat:dark,solid:false});
    K.cyl({x,y:.73,z,r:.55,h:.08,seg:12,mat:0xa4774e,solid:false});
    wineBottle(x,.81,z);
    for(const dx of [-.3,.3]){wineGlass(x+dx,.81,z);chair(x+dx/ .3,0,z,dx<0?-Math.PI/2:Math.PI/2,0x665347);}
  }
  for(const x of [-892,-885]){box(x,4.8,-829,.08,.08,14,dark);for(const z of [-834,-828,-822])box(x,4.55,z,.3,.2,.4,'emit');}
  sign(['무드서울','라이브 공연'],-887,8.6,-836,8,1.1,0,'#392d33','#e5cba2');
  Fu.counter(-887,6,-835,6,0,{h:1.08,front:{tex:'hg_soffit_wood',color:0x8a6a5a},top:0x2b2d2f,equipment:['bottles','sink','pos','bottles','menu']});
  Fu.backBar(-887,6,-838.2,6,0,{h:2.4});Fu.stoolRow(-889.6,-833.75,-884.4,-833.75,6,6,0x4a2f35);
  visitor(-887.5,6,-836.6,3,0);
  for(const [x,z]of [[-891,-822],[-883,-826]]){sofa(x,6,z,3.5);coffeeTable(x,6,z-1.5);}
  // A compact stage, keyboard and microphone face the retained lounge seating.
  box(-885.7,6,-822.8,5.6,.3,2.4,'wood',true);
  box(-887,6.3,-823,1.7,.68,.65,dark);box(-887,6.98,-822.65,1.7,.06,.25,0xeee9de);
  for(let i=0;i<10;i++)box(-887.7+i*.15,7.04,-822.72,.055,.045,.12,0x283238);
  K.cyl({x:-884.8,y:6.3,z:-822.9,r:.035,h:1.35,seg:6,mat:metal,solid:false});
  box(-884.8,7.62,-822.82,.1,.08,.25,dark);
  for(const x of [-888,-883.4])box(x,6.3,-823.5,.45,.75,.4,dark);
  roomLights(sp,10.65,7,(x,z)=>x<-896);
  bench(-894,-828,0,6);planter(-880,-831,6,1.4);
  // 예빛: original 33×24m pontoon, 23×12m screen facing the riverbank audience.
  const ep=area(305692221).poly;
  K.zone({name:'예빛섬',floor:'수상무대',sub:'미디어아트 · 야외공연',poly:ep,y0:0,y1:13,priority:5});
  const er=-.66,ex=-924,ez=-635;
  box(ex,0,ez,24,.5,3,0x384956,true,er);
  for(const dx of [-11.5,11.5])box(ex+dx*Math.cos(er),.5,ez-dx*Math.sin(er),.5,11.5,.65,metal);
  K.texture('hangang-screen',768,384,(g,w,h)=>{
    g.fillStyle='#102e49';g.fillRect(0,0,w,h);
    for(let i=0;i<9;i++){g.strokeStyle=['#588fb6','#78c3ca','#bbd6be'][i%3];g.lineWidth=3;g.beginPath();for(let x=0;x<w;x+=4){const y=h*.6+Math.sin(x/110+i*.44)*55+i*9;x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
    g.fillStyle='#f1ead3';g.font='bold 64px "Noto Sans KR", sans-serif';g.textAlign='center';g.fillText('세빛섬',w/2,125);g.font='28px "Noto Sans KR", sans-serif';g.fillText('한강 위에 피어난 빛',w/2,182);
  },[23,12]);
  box(ex,0,ez,23,12,.25,'hangang-screen',false,er);
  signPost('예빛섬 수상무대',-910,1.7,-618.6,8,.85,er);
  // audience benches on the bank lawn: three arcs facing the screen, left open where a path crosses
  {const mid=Math.atan2(-898-ex,-588-ez);let rows=0;
    for(let R=40;R<72&&rows<4;R+=3.6){const step=2.7/R,spots=[];
      for(let k=-6;k<=6;k++){const a=mid+k*step,x=ex+Math.sin(a)*R,z=ez+Math.cos(a)*R;
        if(inside([x,z],H.park,1.5)&&!H.onPublicPaving(x,z)&&!H.parkPaths.some(([p,q,w])=>distSeg(x,z,p,q)<w/2+1.1))spots.push([x,z,a]);}
      if(spots.length<5)continue;
      for(const [x,z,a] of spots)F.bench(x,z,a+Math.PI,{len:2.2,back:rows>0});rows++;}}
  // The pontoon is a lit stage at night: a lamp near each corner of the deck, 2.5 m in from the rail.
  {
    const cx=ep.reduce((m,p)=>m+p[0],0)/ep.length,cz=ep.reduce((m,p)=>m+p[1],0)/ep.length;
    for(const [x,z] of ep){const L=Math.hypot(cx-x,cz-z);if(L>5)lamp(x+(cx-x)/L*2.5,z+(cz-z)/L*2.5);}
  }
  // ---------- generated layouts: every floor is furnished as the venue the research names ----------
  // Positions come from a staggered grid that keeps clear of the stair cores, doors, counters and the
  // hand-placed pieces above. Seat counts and arrangements are estimates.
  {
    const near=(x,z,px,pz,r)=>Math.hypot(x-px,z-pz)<r,pend=(x,y,z,n,ceil,col)=>{if(n%2===0)Fu.pendant(x,ceil-.62,z,ceil-.62-(y+2.25),col,.2);};
    for(const [x,y,z] of[[-882,0,-723],[-881,23,-731],[-775,7,-816],[-883,0,-828]])Fu.claim(x,z,2.4,y);
    // 가빛섬 1F: 카페돌체 (south-west), 이솔라 (north end), lounge around the core
    const g1=(x,z)=>!gc.avoid(x,z)&&!(Math.abs(z+725.5)<2.8&&x>-886&&x<-851)&&!(x>-906&&x<-884&&z>-723.6&&z<-715.6)&&!(x>-863&&x<-855&&z>-750&&z<-738)&&!(x<-889&&z>-708);
    Fu.fill(gp,0,6.2,2.5,(x,z)=>g1(x,z)&&x<-883&&z<-725&&z>-750,(x,z,n)=>Fu.loungeSet(x,0,z,[.3,2.1,-1.2,3.4][n%4],{tint:[0x51696b,0x7a6a58,0x5d6f5a][n%3]}));
    Fu.fill(gp,0,3.5,1.55,(x,z)=>g1(x,z)&&z<-757.5,(x,z,n)=>{Fu.diningSet(x,0,z,{seats:n%3?4:2,round:n%2===1,top:0x7a5a3f,chairs:0x8a4a3c,people:.3});pend(x,0,z,n,4.72,0x8a4a3c);});
    Fu.fill(gp,0,3.1,1.3,g1,(x,z,n)=>Fu.diningSet(x,0,z,{seats:n%4===0?4:2,round:true,r:n%4===0?.95:.72,kind:'cafe',top:0xd9d4c8,chairs:[0x9a7b5a,0x6f7f78][n%2],people:.3}));
    // 가빛섬 2F: FIC 컨벤션홀 lobby with lounge groups and cocktail tables
    const g2=(x,z)=>!gc.avoid(x,z)&&!hallAt(x,z,2.2)&&!near(x,z,-861,-740,3.4);
    Fu.fill(gp,5,6.4,2.5,g2,(x,z,n)=>n%2?Fu.loungeSet(x,5,z,n*1.3,{tint:0x3f5466,accent:0xc9b99a}):Fu.highTable(x,5,z,{stools:0,top:0xf1eee6}));
    Fu.fill(gp,5,3.2,1.1,g2,(x,z,n)=>Fu.highTable(x,5,z,{stools:n%3?0:3,top:0xf1eee6}));
    // 가빛섬 3F: 비스타 레스토랑 with clothed tables
    const g3=(x,z)=>!gc.avoid(x,z)&&!(x>-896&&x<-882&&z>-736&&z<-727.5)&&!(Math.abs(z+759)<1.3&&x>-883&&x<-853);
    Fu.fill(gp,18,3.6,1.6,g3,(x,z,n)=>{Fu.diningSet(x,18,z,{seats:n%4===3?6:n%4===1?2:4,round:n%2===0,cloth:n%2===0,top:0x5a4636,chairs:0x3f4a55,people:.28});pend(x,18,z,n,22.72,0xb39865);});
    // 가빛섬 4F: 비스타 루프탑 바 with parasol tables and outdoor lounges
    const g4=(x,z)=>!gc.avoid(x,z)&&!near(x,z,-862.1,-760.2,2.6)&&!near(x,z,-862.1,-733.8,2.6)&&!near(x,z,-884,-727,3);
    Fu.fill(gp,23,7,2.6,g4,(x,z,n)=>n%2?Fu.loungeSet(x,23,z,n*.9,{tint:0x8a8f8a,accent:0x8a8f8a,rug:0xb9b3a6,people:.4}):(Fu.highTable(x,23,z,{stools:4,top:0x6b6f6e}),Fu.put('parasol',x+.9,23,z+.9,n,0xe9e4d6)));
    Fu.fill(gp,23,3.8,1.5,g4,(x,z,n)=>{Fu.diningSet(x,23,z,{seats:4,round:true,r:.9,kind:'beer',top:0x6b6f6e,chairs:0x4a4f4d,people:.25});if(n%3===0)Fu.put('parasol',x+.75,23,z+.75,n,[0xe9e4d6,0xd9c9a8][n%2]);});
    // 채빛섬 1F: 비어가든 hall tables; 2F: 채빛퀴진 buffet seating; 3F: 연회실 rounds
    const c0=(x,z)=>!cc.avoid(x,z);
    Fu.hostStand(-783.6,0,-806.4,Math.PI/2,'비어가든',{bg:'#405a45',fg:'#f1e2bc'});planter(-790,-800.9,0,2);planter(-794.5,-801.6,0,2);
    Fu.fill(cp,0,3.6,1.55,(x,z)=>c0(x,z)&&!(x>-783&&x<-769&&z>-836&&z<-817)&&!(x>-783&&x<-775&&z>-817&&z<-810),(x,z,n)=>n%4===3?Fu.highTable(x,0,z,{kind:'beer',stools:4}):Fu.beerSet(x,0,z,n%2?Math.PI/2:0,{people:.35}));
    Fu.fill(cp,7,3.5,1.6,c0,(x,z,n)=>Fu.diningSet(x,7,z,{seats:n%3===0?6:4,round:n%2===0,top:0xb39468,chairs:0x6f7f78,people:.32}));
    Fu.fill(cp,14,4.1,1.95,(x,z)=>c0(x,z)&&Math.abs(x+782)>2.4&&!(x>-782&&Math.abs(z+824)<2.4),(x,z)=>Fu.diningSet(x,14,z,{seats:8,cloth:true,r:1.8,chairs:0xd8cdb8,people:.2}));
    // 솔빛섬 1F: 무드서울 wine dining; 2F: live lounge
    const s0=(x,z)=>!(x<-895.2&&z<-819.5)&&!near(x,z,-880,-832,1.8);
    Fu.fill(sp,0,3,1.25,(x,z)=>s0(x,z)&&!(z<-836.6&&x>-890&&x<-882),(x,z,n)=>{Fu.diningSet(x,0,z,{seats:n%3===0?4:2,round:true,cloth:true,r:n%3===0?.95:.75,chairs:0x5a3f3a,people:.35});pend(x,0,z,n,5.72,0x392d33);});
    const s1=(x,z)=>s0(x,z)&&!(x>-889.4&&x<-882.2&&z>-825&&z<-820.6)&&!(z<-832.6&&x>-891.5&&x<-882.5);
    Fu.fill(sp,6,5.4,2.4,s1,(x,z,n)=>Fu.loungeSet(x,6,z,Math.atan2(-885.7-x,-822.8-z),{tint:0x4a2f35,accent:0x8a6a4a,rug:0x9a8f86}));
    Fu.fill(sp,6,2.8,1.05,s1,(x,z,n)=>Fu.highTable(x,6,z,{stools:n%2?2:3,seat:0x4a2f35}));
  }
  Object.assign(H,{gSkin,cp,ledMats,solWindowGlow});
}
