import { relief } from '../banpo_relief.js';
import { waterHeight } from '../banpo_dem.js';
import { C } from './hangang-kit.js';
// Seoul's published operating calendar. Each show lasts twenty minutes in KST.
export function fountainScheduled(epochMs) {
  const local = new Date(epochMs + 9*3600000);
  const month = local.getUTCMonth()+1, day=local.getUTCDate();
  if(month<3 || (month===3 && day<15) || month>10)return false;
  const minutes = local.getUTCHours()*60 + local.getUTCMinutes();
  if(minutes>=720 && minutes<740)return true;
  const lastStart=month>=6 && month<=9 ? 1290 : 1260;
  return minutes>=1170 && minutes<lastStart+20 && (minutes-1170)%30<20;
}


export function buildBridges(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  const {accessA,accessB,bankDeckY,accessL,accessU,accessN,accessPoint}=H;
  // Main bridge frame, at the real centerline between the two one-way OSM carriageways.
  const bridge=[[-521.6,-441.74,0],[-552.5,-557.4,15],[-577.9,-624.7,15],[-651.2,-813.2,15],[-779.1,-1140.6,15],[-920.5,-1500.5,15],[-944.5,-1586.4,15],[-1003.65,-1959.55,0]];
  // Seoul Future Heritage describes the nozzle as about 20m above the water
  // and the low Jamsu deck as 2.7m above it. This is a reconstructed profile;
  // a land contour beneath a pier is not a measurement of its road surface.
  const spanDatum = waterHeight + 20 - 14.6;
  const lowSpanDatum = waterHeight + 2.7 - 1.6;
  const chainPosition = (x,z,a,b) =>
    ((x-a[0])*(b[0]-a[0]) + (z-a[1])*(b[1]-a[1])) / Math.hypot(b[0]-a[0],b[1]-a[1]);
  function endTie(x,z,road,endOfRamp) {
    const length = Math.hypot(endOfRamp[0]-road[0],endOfRamp[1]-road[1]);
    const s = Math.max(0,chainPosition(x,z,road,endOfRamp));
    if (s >= length) return spanDatum;
    const t = s/length;
    const roadDatum = relief(road[0],road[1]) + .06;
    // Within the last 40m of the land road, match its full transverse grade.
    // Elsewhere the span is independent of the park, rail yard and floodplain.
    const edge = Math.max(0,1-s/40) * (relief(x,z)+.06-roadDatum);
    const linear = roadDatum + t*(spanDatum-roadDatum) + edge;
    return Math.max(linear,relief(x,z)+.06 - 15*t);
  }
  const south = bridge[0], southSpan = bridge[1];
  const north = bridge.at(-1), northSpan = bridge.at(-2);
  const southTie = (x,z) => endTie(x,z,south,southSpan);
  const northTie = (x,z) => endTie(x,z,north,northSpan);
  function lowDatum(x,z) {
    const southDistance = chainPosition(x,z,accessA,accessB);
    const northDistance = chainPosition(x,z,[-931.69,-1540.58],[-912.02,-1486.06]);
    const blend = Math.min(1,Math.max(0,(southDistance-120)/70),Math.max(0,northDistance/50));
    return blend === 1 ? lowSpanDatum : (1-blend)*relief(x,z) + blend*lowSpanDatum;
  }
  // The two 강변북로 link ramps (drawn by the city layer) join the deck at the north bank. Where a ramp lies on the
  // deck edge its own outer rail guards the drop, so the deck has no rail, post, lamp or raised kerb strip there.
  const deckLinks=[1494606035,622707267].map(id=>K.osm.roads.find(r=>r.id===id)).filter(Boolean);
  const onDeckLink=(x,z)=>deckLinks.some(r=>r.pts.some((p,i)=>{
    const q=r.pts[i+1];if(!q)return false;
    const ex=q[0]-p[0],ez=q[1]-p[1],t=((x-p[0])*ex+(z-p[1])*ez)/(ex*ex+ez*ez);
    if((t<0&&i===0)||(t>1&&i===r.pts.length-2))return false; // not past the ramp's square ends
    const c=Math.max(0,Math.min(1,t));return Math.hypot(x-p[0]-ex*c,z-p[1]-ez*c)<r.width/2-.15;
  }));
  // Concrete upstand with a two-rail steel barrier. Collision follows the deck in short spans (as before).
  function parapet(a,b,ya,yb,side){
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return;
    const nx=-(b[1]-a[1])/L*side,nz=(b[0]-a[0])/L*side;
    for(let s=0;s<L;s+=2){const t=s/L,u=Math.min(1,(s+2)/L),y0=ya+(yb-ya)*t,y1=ya+(yb-ya)*u;K.phys.addWall(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.min(y0,y1),Math.max(y0,y1)+1.16,.04,'hangang');}
    for(let s=0;s<L;s+=12){
      const e=Math.min(L,s+12),y0=ya+(yb-ya)*s/L,y1=ya+(yb-ya)*e/L,P=(q,off,y)=>[a[0]+(b[0]-a[0])*q/L+nx*off,y,a[1]+(b[1]-a[1])*q/L+nz*off],u=(e-s)/3;
      K.quad('hg_pier',[P(s,.11,y0),P(e,.11,y1),P(e,.11,y1+.6),P(s,.11,y0+.6)],[nx,0,nz],[[0,0],[u,0],[u,.1],[0,.1]]);
      K.quad('hg_pier',[P(s,-.11,y0),P(e,-.11,y1),P(e,-.11,y1+.6),P(s,-.11,y0+.6)],[-nx,0,-nz],[[0,0],[u,0],[u,.1],[0,.1]]);
      K.quad(0xc9c6bc,[P(s,-.11,y0+.6),P(e,-.11,y1+.6),P(e,.11,y1+.6),P(s,.11,y0+.6)],[0,1,0]);
      for(const h of[.86,1.16])F.rod(P(s,0,y0+h),P(e,0,y1+h),h>1?.045:.03,C.galv,5);
    }
  }
  // Road lamp: tapered column, outreach arm over the carriageway and a flat LED head. (dx,dz) points to the road.
  function roadLamp(x,z,y,dx,dz){
    K.cyl({x,y,z,r:.16,h:.9,mat:C.steelDark,seg:8,solid:false});
    K.cyl({x,y:y+.9,z,r:.09,h:6.3,mat:C.galv,seg:8,solid:false});
    F.rod([x,y+7.2,z],[x+dx*.5,y+7.62,z+dz*.5],.06,C.galv,6);F.rod([x+dx*.5,y+7.62,z+dz*.5],[x+dx*1.5,y+7.7,z+dz*1.5],.05,C.galv,6);
    const rot=Math.atan2(dx,dz);
    box(x+dx*1.75,y+7.62,z+dz*1.75,.34,.1,.9,C.steelDark,false,rot);box(x+dx*1.75,y+7.59,z+dz*1.75,.26,.03,.74,{tex:'emit',color:0xffe9b3},false,rot);
  }
  const deckLampAt=[]; // the top deck's lamp heads, so the lower deck's luminaires can sit halfway between them
  function bridgeSection(a,b,surface) {
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,rot=Math.atan2(ux,uz);
    K.ramp(...a.slice(0,2),...b.slice(0,2),{w:25,ya:a[2],yb:b[2],mat:'hg_asphalt',under:'hg_soffit_conc',rails:false});
    const near=deckLinks.some(r=>r.pts.some(p=>distSeg(p[0],p[1],a,b)<16)),at=(s,off)=>[a[0]+ux*s+nx*off,a[1]+uz*s+nz*off],yAt=s=>a[2]+(b[2]-a[2])*s/L;
    // The stretches of this edge that no link ramp lies on (the whole section anywhere else), sampled every 0.25 m.
    const clear=(side,offs)=>{
      if(!near)return[[0,L]];
      const n=Math.ceil(L*4),out=[];
      for(let k=0,from=-1;k<=n;k++){
        const free=k<n&&!offs.some(o=>onDeckLink(...at(L*(k+.5)/n,side*o)));
        if(free&&from<0)from=k;
        if(!free&&from>=0){out.push([L*from/n,L*k/n]);from=-1;}
      }
      return out;
    };
    for(const side of [-1,1]) {
      const rail=clear(side,[12.5]),kerb=clear(side,[12.5,10.4]),on=(runs,s)=>runs.some(([s0,s1])=>s>=s0&&s<=s1);
      for(const [s0,s1] of kerb)strip(at(s0,side*11.4),at(s1,side*11.4),2.05,yAt(s0)+.13,'hg_promenade',yAt(s1)+.13);
      // Guardrail webs follow the ramp heights; collision comes from the slope rails.
      for(const [s0,s1] of rail)parapet(at(s0,side*12.5),at(s1,side*12.5),yAt(s0)+.13,yAt(s1)+.13,side);
      for(let s=0;s<L;s+=2.5) {if(!on(rail,s))continue;const t=s/L,x=a[0]+ux*s+nx*side*12.5,z=a[1]+uz*s+nz*side*12.5,y=a[2]+(b[2]-a[2])*t;box(x,y+.6,z,.09,.62,.07,C.galv,false,rot);}
      // The south ramp gets one more lamp pair halfway between the pairs, over its whole length. The night tiles
      // light the ramp with its upper lamps only above the lowest deck lamp floor near the tile, and with 34 m
      // between pairs the deck below that floor stayed black in square wedges.
      for(let s=12;s<L;s+=surface===southTie?17:34){
        if(!on(kerb,s))continue;
        const [x,z]=at(s,side*11.9),y=yAt(s);roadLamp(x,z,y,-nx*side,-nz*side);if((s-12)%34===0)deckLampAt.push([x,z]);
        // The deck is built on `surface`, not on the terrain that K.streetLight adds. The light leaves the road
        // end of the head, and one lamp per 34 m of a 25 m deck needs twice a street lamp's strength.
        K.streetLight?.(x-nx*side*.35,y+7.42+(typeof surface==='number'?surface:surface(x,z))-relief(x,z),z-nz*side*.35,2);
      }
    }
    // Paint: double yellow centre line, white lane dashes (3 m on, 5 m off) and solid white edge lines.
    const paint=(off,w,s0,s1,col)=>{const p=at(s0,off),q=at(s1,off);F.ribbon(col,p,q,w,yAt(s0)+.012,yAt(s1)+.012);};
    for(let s=0;s<L;s+=8){
      const e=Math.min(L,s+8);
      for(const off of[-.14,.14])paint(off,.12,s,e,0xe2b53f);
      for(const off of[-9.9,9.9])paint(off,.15,s,e,0xe8e8e0);
      if(s+3<L)for(const off of[-6.6,-3.3,3.3,6.6])paint(off,.12,s,s+3,0xe8e8e0);
    }
    // Finger expansion joints with steel edge angles across the carriageway.
    const across=(s,half,lift,col)=>{const P=(d,off)=>{const q=at(s+d,off);return[q[0],yAt(s+d)+lift,q[1]];};K.quad(col,[P(-half,-10.3),P(-half,10.3),P(half,10.3),P(half,-10.3)],[0,1,0]);};
    for(let s=17;s<L;s+=68){across(s,.16,.014,C.steelDark);across(s-.2,.03,.016,C.galv);across(s+.2,.03,.016,C.galv);}
    // Four plate girders (web, bottom flange) with cross frames every 8.5 m, painted steel.
    const steel=0x93a1a4,web=(off,face)=>{
      const ax=a[0]+nx*off,az=a[1]+nz*off,bx=b[0]+nx*off,bz=b[1]+nz*off;
      K.quad(steel,[[ax,a[2]-.3,az],[bx,b[2]-.3,bz],[bx,b[2]-1.3,bz],[ax,a[2]-1.3,az]],[nx*face,0,nz*face]);
    };
    for(const off of [-9,-3,3,9]) {
      for(const face of[-1,1])web(off-.02*face,-face);
      const p0=at(0,off-.33),p1=at(L,off-.33),p2=at(L,off+.33),p3=at(0,off+.33);
      K.quad(0x86949a,[[p0[0],a[2]-1.3,p0[1]],[p1[0],b[2]-1.3,p1[1]],[p2[0],b[2]-1.3,p2[1]],[p3[0],a[2]-1.3,p3[1]]],[0,-1,0]);
      K.quad(0x86949a,[[p0[0],a[2]-1.26,p0[1]],[p1[0],b[2]-1.26,p1[1]],[p2[0],b[2]-1.26,p2[1]],[p3[0],a[2]-1.26,p3[1]]],[0,1,0]);
    }
    for(let s=4.25;s<L;s+=8.5)for(const [o0,o1] of[[-9,-3],[-3,3],[3,9]]){
      const y=yAt(s),p=at(s,o0),q=at(s,o1),m=at(s,(o0+o1)/2);
      for(const [u,v,yu,yv] of[[p,q,y-.42,y-.42],[p,q,y-1.2,y-1.2],[p,m,y-1.2,y-.42],[m,q,y-.42,y-1.2]])F.rod([u[0],yu,u[1]],[v[0],yv,v[1]],.045,0x7f8d92,4);
    }
    // Overhanging deck edge: fascia girder and a drip line.
    for(const side of[-1,1]){const p=at(0,side*12.5),q=at(L,side*12.5);K.quad('hg_pier',[[p[0],a[2]-.75,p[1]],[q[0],b[2]-.75,q[1]],[q[0],b[2]+.13,q[1]],[p[0],a[2]+.13,p[1]]],[nx*side,0,nz*side],[[0,0],[L/3,0],[L/3,.15],[0,.15]]);}
    // Portal supports are placed once below, on the lower deck axis. The old
    // cylinders at +/-5.6m wrongly stood inside the walking/cycle lanes.
    for(let s=45;s<L;s+=110){const t=s/L;K.vehicle({x:a[0]+ux*s+nx*4.8,y:a[2]+(b[2]-a[2])*t,z:a[1]+uz*s+nz*4.8,rotY:rot,kind:'car',solid:true});}
  }
  // A park lamp on the paving between the lawn and the road beside the bridge's south ramp. The tall street lamp
  // there reaches above the ramp floor, so the night tiles give its light to the deck and not to this paving.
  // Its low head also lets the ramp's own lamps light the deck in the tiles around it.
  lamp(-567.6,-541.5);
  for(let i=1;i<bridge.length;i++) {
    const surface = i===1 ? southTie : i===bridge.length-1 ? northTie : spanDatum;
    K.withTerrainSurface(surface,() => bridgeSection(bridge[i-1],bridge[i],surface));
  }
  // The rectangular sections part on the outside of each centreline bend:
  // fill that wedge with deck, footway and guardrail.
  for(let i=1;i<bridge.length-1;i++) {
    const P=bridge[i],unit=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/L,(b[1]-a[1])/L];};
    const u0=unit(bridge[i-1],P),u1=unit(P,bridge[i+1]);
    for(const side of [-1,1]) {
      const at=(u,off)=>[P[0]-u[1]*side*off,P[1]+u[0]*side*off],A=at(u0,12.5),B=at(u1,12.5);
      if((B[0]-A[0])*u0[0]+(B[1]-A[1])*u0[1]<=0)continue;
      K.withTerrainSurface(spanDatum,() => {
        K.slab([[P[0],P[1]],A,B],P[2],{mat:'hg_asphalt',under:'hg_soffit_conc',edge:false});
        K.slab([at(u0,10.375),at(u0,12.425),at(u1,12.425),at(u1,10.375)],P[2]+.13,{mat:'concrete',thick:.13,under:false,ceil:false});
        slopeRail(A,B,P[2]+.13,P[2]+.13);
      });
    }
  }
  // Jamsu Bridge: no cars after 2026-10-26; preserve a pedestrian and cycle route.
  // Keep the river deck/spawn at +1.6m, but provide 3.35m of headroom over
  // both OSM park crossways. Rails and deck fascia never extend to the lawn.
  const lower=[[-590.01,-647.54,0],[...accessA,bankDeckY],[...accessPoint(120),bankDeckY],[...accessB,1.6],[-762.57,-1098.77,1.6],[-800,-1196,5.3],[-831,-1277,5.3],[-866,-1367,1.6],[-912.02,-1486.06,1.6],[-931.69,-1540.58,0]];
  const lowerLengths=lower.slice(1).map((p,i)=>Math.hypot(p[0]-lower[i][0],p[1]-lower[i][1]));
  const lowerStarts=[0];for(const L of lowerLengths)lowerStarts.push(lowerStarts.at(-1)+L);
  function lowerAt(s,off=0) {
    let i=0;while(i<lowerLengths.length-1&&s>lowerStarts[i+1])i++;
    const a=lower[i],b=lower[i+1],L=lowerLengths[i],t=(s-lowerStarts[i])/L,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
    return {x:a[0]+(b[0]-a[0])*t-uz*off,z:a[1]+(b[1]-a[1])*t+ux*off,y:a[2]+(b[2]-a[2])*t,ux,uz,nx:-uz,nz:ux};
  }
  const point2=p=>[p.x,p.z];
  // These 22 orange bays visualize the published proposal. Construction fences
  // and dated boards keep the planned widened deck distinct from the open lane.
  const viewingBays=proposal?Array.from({length:11},(_,j)=>({s:280+j*48,half:8})):[];
  const glassRanges=proposal?[[lowerStarts[5]+16,lowerStarts[5]+30],[lowerStarts[5]+54,lowerStarts[5]+68]]:[];
  const concrete={tex:'hg_pier',color:0xf2efe8},deckMat='hg_asphalt_old';
  K.texture('hangang_work_barrier',256,128,(g,w,h)=>{g.fillStyle='#ece8d6';g.fillRect(0,0,w,h);g.fillStyle='#d36b35';for(let i=-3;i<8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+34,0);g.lineTo(i*64+98,h);g.lineTo(i*64+64,h);g.fill();}},[2.5,1]);
  function barrier(a,b,y,mesh=false) {
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    K.wall(...a,...b,y+.08,y+1.15,{thick:.06,mat:mesh?{tex:'glass',color:0xc6cac4}:'hangang_work_barrier'});
    for(let s=0;s<=L;s+=2.4){const t=s/L,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;box(x,y,z,.07,1.25,.07,0xa8ada7);box(x,y,z,.38,.08,.48,0x656a63);}
    if(mesh)for(const h of [.2,.5,.8,1.1])K.wall(...a,...b,y+h,y+h+.018,{mat:0xa4afa9,thick:.025,solid:false});
  }
  K.withTerrainSurface(lowDatum,buildLowerDeck);
  function buildLowerDeck() {
  // The rectangular deck pieces part on the outside of each bend: fill that wedge with deck and its lane finish.
  for(let i=1;i<lower.length-1;i++) {
    const P=lower[i],u0=[(P[0]-lower[i-1][0])/lowerLengths[i-1],(P[1]-lower[i-1][1])/lowerLengths[i-1]],u1=[(lower[i+1][0]-P[0])/lowerLengths[i],(lower[i+1][1]-P[1])/lowerLengths[i]];
    for(const side of [-1,1]) {
      const at=(u,off)=>[P[0]-u[1]*side*off,P[1]+u[0]*side*off],A=at(u0,9),B=at(u1,9);
      if((B[0]-A[0])*u0[0]+(B[1]-A[1])*u0[1]<.01)continue;
      K.slab([[P[0],P[1]],A,B],P[2],{mat:deckMat,under:'hg_soffit_conc',edge:false});
      if(side>0)K.hpoly('hg_cycle',[at(u0,4.25),at(u0,7.75),at(u1,7.75),at(u1,4.25)],P[2]+.015);
      else if(lowerStarts[i]>180)K.hpoly('hg_block',[at(u0,4.375),at(u0,8.725),at(u1,8.725),at(u1,4.375)],P[2]+.014);
    }
  }
  for(let i=1;i<lower.length;i++) {
    const a=lower[i-1],b=lower[i],L=lowerLengths[i-1],start=lowerStarts[i-1],nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
    const point=(s,off=0)=>[a[0]+(b[0]-a[0])*s/L+nx*off,a[1]+(b[1]-a[1])*s/L+nz*off];
    const height=s=>a[2]+(b[2]-a[2])*s/L;
    const cuts=[0,L,...glassRanges.flat().map(s=>s-start).filter(s=>s>0&&s<L)].sort((x,y)=>x-y);
    for(let k=1;k<cuts.length;k++) {
      const s=cuts[k-1],t=cuts[k],glass=glassRanges.some(([u,v])=>start+(s+t)/2>u&&start+(s+t)/2<v);
      if(glass) {
        const poly=[point(s,-9),point(t,-9),point(t,9),point(s,9)];
        K.slab(poly,height(s),{mat:{tex:'glass',color:0x87c6ce},under:'glass',edge:0x788e90,thick:.12});
        // Open water is visible between the slender steel grid. No opaque ramp
        // or cycle ribbon remains beneath either transparent floor patch.
        for(let u=s;u<t+.01;u+=2)K.wall(...point(u,-9),...point(u,9),height(u)-.16,height(u)-.06,{mat:0x607678,thick:.08,solid:false});
        for(const off of[-9,-6,-3,0,3,6,9])K.wall(...point(s,off),...point(t,off),height(s)-.16,height(s)-.06,{mat:0x607678,thick:.06,solid:false});
      } else {
        K.ramp(...point(s),...point(t),{w:18,ya:height(s),yb:height(t),mat:deckMat,under:'hg_soffit_conc',rails:false});
        strip(point(s,6),point(t,6),3.5,height(s)+.015,'hg_cycle',height(t)+.015);
        if(start+s>180) {
          strip(point(s,-6.55),point(t,-6.55),4.35,height(s)+.014,'hg_block',height(t)+.014);
          const middle=(s+t)/2, p=point(middle,-6.55);
          if(t-s>35)K.floorText('보행로',{x:p[0],y:height(middle)+.032,z:p[1],w:1.7,h:.7,rotY:Math.atan2(b[0]-a[0],b[1]-a[1]),fg:'#e9e3d5'});
        }
      }
    }
    for(const side of[-1,1]) {
      const omissions=viewingBays.map(q=>[q.s-q.half-start,q.s+q.half-start]).filter(([s,t])=>t>0&&s<L);
      if(start<189.5)omissions.push([0,Math.min(L,189.5-start)]); // rails begin where the deck leaves the bank (bank line at 190)
      const edges=[0,L,...omissions.flat().filter(s=>s>0&&s<L)].sort((x,y)=>x-y);
      for(let k=1;k<edges.length;k++) {
        const s=edges[k-1],t=edges[k];if(omissions.some(([u,v])=>(s+t)/2>u&&(s+t)/2<v))continue;
        slopeRail(point(s,side*9),point(t,side*9),height(s),height(t),0x7d8285);
        const topA=point(s,side*9-.1),topB=point(t,side*9-.1),topC=point(t,side*9+.1),topD=point(s,side*9+.1);
        K.quad(0x7d8285,[[topA[0],height(s)+1.14,topA[1]],[topB[0],height(t)+1.14,topB[1]],[topC[0],height(t)+1.14,topC[1]],[topD[0],height(s)+1.14,topD[1]]],[0,1,0]);
        for(let u=s;u<t;u+=2){const p=point(u,side*9);box(p[0],height(u),p[1],.095,1.16,.095,0xaaa9a3);}
        const railEnds=[point(s,side*9),point(t,side*9)];
        K.detail({name:'잠수교 물결 난간 '+i+' '+side+' '+k,floor:'하층',y0:Math.min(height(s),height(t)),y1:Math.max(height(s),height(t))+2,rect:[Math.min(...railEnds.map(p=>p[0]))-1,Math.min(...railEnds.map(p=>p[1]))-1,Math.max(...railEnds.map(p=>p[0]))+1,Math.max(...railEnds.map(p=>p[1]))+1]},K=>{
        for(let u=s;u<t;u+=.15) {
          const p=point(u,side*9);
          if(start+u<65||start+u>880)box(p[0],height(u)+.12,p[1],.045,.91,.045,0x7d8285);
          else {
            // The old railing's sinuous vertical rods are prominent in the
            // fountain photo spot. Four bent strips share the deck's slope.
            for(let j=0;j<8;j++) {
              const h0=.13+j*.1125,h1=h0+.1125,d0=Math.sin(j/8*Math.PI*2)*.16,d1=Math.sin((j+1)/8*Math.PI*2)*.16;
              const q=point(u+d0,side*9),r=point(u+d1,side*9),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
              for(const face of[-1,1])K.quad(0x7d8285,[[q[0]-ux*.022+nx*.014*face,height(u)+h0,q[1]-uz*.022+nz*.014*face],[q[0]+ux*.022+nx*.014*face,height(u)+h0,q[1]+uz*.022+nz*.014*face],[r[0]+ux*.022+nx*.014*face,height(u)+h1,r[1]+uz*.022+nz*.014*face],[r[0]-ux*.022+nx*.014*face,height(u)+h1,r[1]-uz*.022+nz*.014*face]],[nx*face,0,nz*face]);
            }
          }
        }
        });
      }
      const aa=point(0,side*9),bb=point(L,side*9);
      K.quad('hg_pier',[[aa[0],a[2]-.9,aa[1]],[bb[0],b[2]-.9,bb[1]],[bb[0],b[2],bb[1]],[aa[0],a[2],aa[1]]],[nx*side,0,nz*side],[[0,0],[L/3,0],[L/3,.15],[0,.15]]);
      if(a[2]===b[2])K.phys.addCeiling([a.slice(0,2),b.slice(0,2),bb,aa],a[2]-.25);
    }
    // Retained lane edge, low separators and orange bollards match the closure
    // photographs; the middle stays open to walkers for the whole map extent.
    if(start+L>180) {
      const begin=Math.max(0,180-start);
      // The filmed inner walkway edge is a rounded low concrete kerb, not a yellow stripe.
      for(const off of[-4.1,4.1]){
        const a=point(begin,off),b=point(L,off);
        K.ramp(...a,...b,{w:.42,ya:height(begin)+.23,yb:height(L)+.23,mat:0xa9a8a3,rails:false});
        rod3([a[0],height(begin)+.23,a[1]],[b[0],height(L)+.23,b[1]],.1,0xa9a8a3);
      }
    }
    for(let s=9;s<L;s+=2){const p=point(s,4.1),y=height(s);box(p[0],y,p[1],.13,.72,.13,0xdc653e);box(p[0],y+.39,p[1],.15,.14,.15,0xe8e9e2);}
  }
  }
  // Deck dressing of 잠수교: expansion joints every 25 m, scuppers with run-off stains, the worn centre line of
  // the former carriageway, wall piers under the deck, and benches and bins on the walking side.
  // Joint and pier spacing are estimates (the research gives no count).
  K.withTerrainSurface(lowDatum,() => {
    const total=lowerStarts.at(-1),pt=q=>[q.x,q.z];
    for(let s=200;s<total-45;s+=25){
      const a=lowerAt(s,-8.9),b=lowerAt(s,8.9);
      F.ribbon(C.graphite,pt(a),pt(b),.11,a.y+.031,b.y+.031);
      for(const d of[-.1,.1]){const e=lowerAt(s+d,-8.9),f=lowerAt(s+d,8.9);F.ribbon(0x9aa0a0,pt(e),pt(f),.045,e.y+.033,f.y+.033);}
    }
    for(let s=206;s<total-45;s+=12.5)for(const side of[-1,1]){
      const g=lowerAt(s,side*8.62),rot=Math.atan2(g.ux,g.uz);
      box(g.x,g.y+.016,g.z,.3,.012,.5,C.steelDark,false,rot);
      const a=lowerAt(s-.45,side*8.4),b=lowerAt(s+.45,side*8.4),c=lowerAt(s+.45,side*6.9),d=lowerAt(s-.45,side*6.9);
      K.quad('hg_stain',[a,b,c,d].map(q=>[q.x,q.y+.034,q.z]),[0,1,0]);
      const e=lowerAt(s-.4,side*9.012),f=lowerAt(s+.4,side*9.012);
      K.quad('hg_stain',[[e.x,e.y-.05,e.z],[f.x,f.y-.05,f.z],[f.x,f.y-.9,f.z],[e.x,e.y-.9,e.z]],[g.nx*side,0,g.nz*side]);
    }
    for(let s=204;s<total-45;s+=9){const a=lowerAt(s,0),b=lowerAt(s+3,0);F.ribbon(0xb3b2a8,pt(a),pt(b),.12,a.y+.012,b.y+.012);}
    for(let s=207;s<total-50;s+=17){
      const p=lowerAt(s),rot=Math.atan2(p.ux,p.uz),top=p.y-.9;
      box(p.x,-2.7,p.z,16.4,top+2.7,1.1,'hg_pier',false,rot);
      for(const side of[-1,1]){const q=lowerAt(s,side*8.2);K.cyl({x:q.x,y:-2.7,z:q.z,r:.55,h:top+2.7,seg:10,mat:'hg_pier',solid:false});}
      box(p.x,-1.32,p.z,18,.5,1.16,0x5b604d,false,rot); // wet band at the water
    }
    for(let s=236,i=0;s<total-90;s+=58,i++){
      if([258,835].some(w=>Math.abs(s-w-6)<16))continue;
      const p=lowerAt(s,-8.15),rot=Math.atan2(-p.nx,-p.nz);
      F.bench(p.x,p.z,rot,{y:p.y+.014,back:false,len:2.2});
      if(i%2===0){const q=lowerAt(s+2.6,-8.3);F.bins(q.x,q.z,rot,q.y+.014);}
    }
  });
  // Rectangular concrete portals at the margins frame the actual lower-level
  // vista in the city photos. Circular waterline footings remain below them.
  K.withTerrainSurface(spanDatum,() => {
  for(let s=85;s<lowerStarts.at(-1)-45;s+=34) {
    const p=lowerAt(s),rot=Math.atan2(p.ux,p.uz);
    box(p.x,12.1,p.z,25,1.6,2.15,concrete,true,rot);
    for(const side of[-1,1]) {
      const q=lowerAt(s,side*10.15),h=q.y+lowDatum(q.x,q.z)-spanDatum-.2;
      const foot = Math.min(h-.3, relief(q.x,q.z)-spanDatum-2.2,waterHeight-spanDatum-1);
      K.cyl({x:q.x,y:foot,z:q.z,r:1.55,h:h-foot,seg:20,mat:{tex:'hg_pier',color:0xd3d6c8}});
      if(foot<-5.6)K.cyl({x:q.x,y:-5.52,z:q.z,r:1.575,h:.62,seg:20,mat:0x5b604d,solid:false}); // waterline stain
      const bankPier=s===85||s===119;
      box(q.x,h,q.z,bankPier?3.5:1.55,12.1-h,bankPier?2.5:2.1,concrete,true,rot);
      const a=lowerAt(s,side*9.38),b=lowerAt(s,side*7.65);
      for(const dz of[-1.075,1.075])K.quad(concrete,[[a.x+p.ux*dz,10.45,a.z+p.uz*dz],[b.x+p.ux*dz,12.1,b.z+p.uz*dz],[b.x+p.ux*dz,12.45,b.z+p.uz*dz],[a.x+p.ux*dz,12.45,a.z+p.uz*dz]],[p.ux,0,p.uz]);
      const light=lowerAt(s,side*9.2);box(light.x,11.85,light.z,.45,.12,.45,{tex:'emit',color:0xffcf75});
    }
    // Web stiffeners and bolt plates under the top deck make the repeating
    // structure readable without inventing a separate elevated pedestrian deck.
    for(const off of[-9,-3,3,9]){const q=lowerAt(s,off);box(q.x,13.35,q.z,.23,1.35,2.2,0x99968e,false,rot);}
    // Night light for the lower deck: ONE registered luminaire per portal bay, on the centreline under the top
    // deck in the bay after the portal. The night tiles keep the four lamps nearest each 10 m cell, so it hangs where it is farthest from the
    // top deck's lamp pairs (halfway between two of them): there it never pushes a top-deck lamp out of a cell.
    // It hangs about 14 m above the lower deck, so it needs twice a street lamp's strength (more fails the
    // riverbank ratio of tests/daylight.mjs).
    let best=0,far=-1;
    for(let d=0;d<34;d++){const q=lowerAt(s+d),m=Math.min(...deckLampAt.map(([x,z])=>Math.hypot(x-q.x,z-q.z)));if(m>far){far=m;best=d;}}
    const hang=lowerAt(s+best);
    box(hang.x,11.98,hang.z,.9,.12,.45,{tex:'emit',color:0xffcf75},false,rot);
    if(best)K.cyl({x:hang.x,y:12.04,z:hang.z,r:.04,h:2.6,mat:0x777c78,seg:6,solid:false});
    K.streetLight?.(hang.x,11.98+spanDatum-relief(hang.x,hang.z),hang.z,2);
  }
  // The last bay hangs its luminaire about 40 m short of the north landing, which stayed black at night:
  // one more luminaire of the same kind over the landing.
  {
    const p=lowerAt(lowerStarts.at(-1)-12),rot=Math.atan2(p.ux,p.uz);
    box(p.x,11.98,p.z,.9,.12,.45,{tex:'emit',color:0xffcf75},false,rot);
    K.cyl({x:p.x,y:12.04,z:p.z,r:.04,h:2.6,mat:0x777c78,seg:6,solid:false});
    K.streetLight?.(p.x,11.98+spanDatum-relief(p.x,p.z),p.z,2);
  }
  });
  K.withTerrainSurface(lowDatum,() => {
  for(const [j,bay] of viewingBays.entries())for(const side of[-1,1]) {
    const s=bay.s,t=s-bay.half,u=s+bay.half,a=lowerAt(t,side*10.6),b=lowerAt(u,side*10.6);
    K.ramp(a.x,a.z,b.x,b.z,{w:3.6,ya:a.y,yb:b.y,mat:0xd18c53,under:0x6c7772,rails:false});
    const outerA=lowerAt(t,side*12.4),outerB=lowerAt(u,side*12.4);
    slopeRail(point2(outerA),point2(outerB),a.y,b.y);
    for(const d of[t,u]){const p=lowerAt(d,side*9),q=lowerAt(d,side*12.4);rail(point2(p),point2(q),p.y);}
    // Every third bay remains fenced off; the others are accessible study
    // representations of the planned orange viewing surface and blue seats.
    if(j%3===0){const p=lowerAt(t,side*8.95),q=lowerAt(u,side*8.95);barrier(point2(p),point2(q),Math.min(a.y,b.y));}
    else for(const offset of[-4,1,5]){const p=lowerAt(s+offset,side*11.1);K.dome({x:p.x,y:p.y,z:p.z,rx:.55,ry:.5,rz:.7,mat:[0x8caec1,0x8597b4,0x9cbcbc][j%3],seg:10,rings:5});}
    const p=lowerAt(s,side*12.32);
    for(let n=t;n<u;n+=.65){const q=lowerAt(n,side*12.4);box(q.x,q.y+.1,q.z,.045,1.02,.045,0xe5a36a);}
    if(j===1&&side===1)sign(['전망쉼터 조성 계획','보행전용교 공사 중'],p.x,p.y+1.65,p.z,4.8,.95,Math.atan2(p.nx,p.nz),'#965b32');
  }
  // Local work zones leave more than 7m of clear width at the road closure.
  for(const s of[34,258,835]) {
    const a=lowerAt(s,-7.1),b=lowerAt(s+12,-7.1);barrier(point2(a),point2(b),Math.min(a.y,b.y),true);
    const p=lowerAt(s+5,-7.8);H.signPost(['차량 통행 금지','2026.10.26부터 · 보행·자전거 통행'],p.x,p.y+1.65,p.z,5.2,1.1,Math.atan2(-p.ux,-p.uz),'#3e493c','#f6d48b',p.y);
  }
  });
  // The south access is crossed at grade. Its lateral apron is the traced
  // plaza above; the old 100 × 82 m rectangle also overlaid the planting.
  // Black fence follows the shore; leave the bridge and mapped east/west path open.
  for(const [a,b] of [[[-705,-791],[-666,-817]],[[-634,-834],[-602,-849]]]){
    rail(a,b,.075,false,0x2b2d2e);
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let t=0;t<L;t+=.18)box(a[0]+(b[0]-a[0])*t/L,.13,a[1]+(b[1]-a[1])*t/L,.025,.94,.025,0x2b2d2e);
  }
  // Paved, lit ground passages follow the actual OSM paths between solid piers.
  const crossways=[
    [[-632.25,-712.99],[-587.76,-721.05]],
    [[-670.45,-786.08],[-647.53,-784.24],[-637.46,-786.19],[-589.48,-798.22]],
  ];
  for(const path of crossways) {
    for(let j=1;j<path.length;j++)strip(path[j-1],path[j],5,.085,{tex:'sidewalk',color:0xc2c5bf});
    const mid=path.length===2?[-616.7,-715.8]:[-642,-785.3];
    for(const off of [-7,0,7]) {
      const x=mid[0]+accessN[0]*off,z=mid[1]+accessN[1]*off;
      box(x,3.22,z,.9,.08,.24,0x263a40);
      box(x,3.19,z,.76,.035,.18,{tex:'emit',color:0xffe4ad});
    }
  }
  H.signPost(['교각 사이 보행통로','세빛섬 · 달빛광장'], -596,2.1,-715,4.8,.9,Math.PI/2);
  H.signPost(['잠수교 · 차량 통행 금지','보행전용교 조성 공사 · 보행·자전거 통행'], -600,2.6,-672,7,1.4,.37);
  H.signPost(['보행전용교 조성 계획','전망쉼터 22곳 · 투명 바닥 2곳 · 2027년 하반기 개장 예정'],-607,1.6,-706,7,1.2,.37,'#96613e');
  H.signPost(['잠원한강공원 · 서울웨이브 →','강변 산책로'], -579,2,-800,5.6,1.0,Math.PI/2);
  K.withTerrainSurface(spanDatum,() => {
    sign(['반포대교','용산 · 녹사평 방면'], -621,19,-737,9,1.8,.37,'#18734c');
    // the sign hangs on a portal gantry across the deck (columns on the footways)
    {const ux=Math.cos(.37),uz=-Math.sin(.37),c=[-621,-737],e=s=>[c[0]+ux*s,c[1]+uz*s];
      for(const s of[-11.6,11.6]){const q=e(s);K.cyl({x:q[0],y:15.13,z:q[1],r:.16,h:5.9,mat:C.galv,seg:10,solid:false});}
      for(const y of[20.1,20.95]){const a=e(-11.6),b=e(11.6);F.rod([a[0],y,a[1]],[b[0],y,b[1]],.08,C.galv,6);}
      for(let s=-11.6;s<11.5;s+=1.93){const a=e(s),b=e(s+1.93);F.rod([a[0],20.1,a[1]],[b[0],20.95,b[1]],.035,C.galv,4);}
      box(c[0],18.06,c[1],9.2,1.9,.06,0x2c3236,false,.37);}
  });
  // The deck comes down to the land roads at both ends: measure the zone from the deck itself,
  // so the ground under the approaches is no longer called the upper deck.
  const tieShare=(x,z,road,end)=>Math.min(1,Math.max(0,chainPosition(x,z,road,end))/Math.hypot(end[0]-road[0],end[1]-road[1]));
  const deckTop=(x,z)=>{
    const tn=tieShare(x,z,north,northSpan);if(tn<1)return northTie(x,z)+15*tn;
    const ts=tieShare(x,z,south,southSpan);return ts<1?southTie(x,z)+15*ts:spanDatum+15;
  };
  K.withTerrainSurface(deckTop,()=>K.zone({name:'반포대교',floor:'상층',sub:'달빛무지개분수 · 용산 방면',poly:area(1085504592).poly,y0:0,y1:10,priority:3}));
  K.withTerrainSurface(lowDatum,() => {
  K.floorText('보행로',{x:-700,y:1.64,z:-924,w:2.5,h:3.5,rotY:-.37,fg:'#fff4d7'});
  K.zone({name:'잠수교',floor:'하층',sub:'보행전용교 공사 중 · 보행·자전거 통행',poly:area(1091571021).poly,y0:0,y1:7,priority:4});
  K.detail({name:'잠수교 산책객',floor:'하층',y0:0,y1:6,rect:[-940,-1548,-578,-640]},K=>{
  for(let i=1;i<lower.length;i++) {
    const a=lower[i-1],b=lower[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
    for(let s=15;s<L;s+=32){const t=s/L;visitor(a[0]+(b[0]-a[0])*t+nx*2.6,a[2]+(b[2]-a[2])*t,a[1]+(b[1]-a[1])*t+nz*2.6,i+Math.floor(s/32),i%2?.37:3.51);}
    for(let s=35;s<L;s+=90)for(let n=0;n<2;n++){
      const p=lowerAt(lowerStarts[i-1]+s+n*.5,-7.1+n*.7);visitor(p.x,p.y,p.z,i+n,.37+n*2.5);
    }
  }
  // cyclists on the cycle lane: the instanced city bicycle with a rider
  for(const [s,off,k] of[[125,5.5,3],[310,6.2,1],[520,5.3,4]]){
    const c=lowerAt(s,off),lift=lowDatum(c.x,c.z)-relief(c.x,c.z);
    F.bike(c.x,c.y+lift,c.z,Math.atan2(-c.uz,c.ux),[0x526d77,0xb8483c,0x2f3336][k%3]);
    visitor(c.x,c.y+.43,c.z,k,Math.atan2(c.ux,c.uz),true);
  }
  F.flush();
  });
  // HG-L2/T1: permanent crossings, cycle markings, signals and pier numbers.
  K.detail({name:'잠수교 상시 도로 시설',floor:'하층',y0:0,y1:7,rect:[-780,-1070,-590,-700]},K=>{
    const redA=lowerAt(114),redB=lowerAt(119);
    strip(point2(redA),point2(redB),8,redA.y+.025,'hg_cycle',redB.y+.025);
    K.texture('hangang_yellow_kerb',256,64,(g,w,h)=>{g.fillStyle='#e0b020';g.fillRect(0,0,w,h);g.fillStyle='#292c2c';for(let x=-64;x<w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+72,h);g.lineTo(x+40,h);g.closePath();g.fill();}},[2,.25]);
    for(const s of[90,96,102,108]){const a=lowerAt(s,-8.1),b=lowerAt(s+4,-8.1);K.wall(...point2(a),...point2(b),a.y+.02,a.y+.17,{thick:.18,mat:'hangang_yellow_kerb',solid:false});}
    for(let off=-7.2;off<=7.2;off+=1){
      const a=lowerAt(146,off),b=lowerAt(150,off);strip(point2(a),point2(b),.5,a.y+.04,0xf2f2f2,b.y+.04);
    }
    for(const side of [-1,1])for(const s of [141,156]){
      const p=lowerAt(s,side*7.6);K.cyl({x:p.x,y:p.y,z:p.z,r:.14,h:.75,seg:10,mat:0xe0b020,solid:false});
      box(p.x,p.y+.43,p.z,.29,.14,.29,0x252827);
    }
    const speed=lowerAt(143,-8.4);box(speed.x,speed.y,speed.z,.08,4.4,.08,0x5f6d6a);
    sign('40',speed.x,speed.y+3.8,speed.z,.7,.7,Math.atan2(-speed.ux,-speed.uz),'#f4eee4','#a1473b');
    for(let s=84;s<228;s+=12){
      const red=lowerAt(s,-6.5),redEnd=lowerAt(s+12,-6.5);
      strip(point2(red),point2(redEnd),2.8,red.y+.025,'hg_cycle',redEnd.y+.025);
      const a=lowerAt(s,-4.2),b=lowerAt(s+12,-4.2);
      strip(point2(a),point2(b),1.6,a.y+.035,0x3f8f6a,b.y+.035);
    }
    const signal=lowerAt(154,8.2),signalEnd=lowerAt(154,-2);
    box(signal.x,signal.y,signal.z,.14,4.4,.14,0x4a4d50);
    rod3([signal.x,signal.y+4.2,signal.z],[signalEnd.x,signalEnd.y+4.2,signalEnd.z],.065,0x4a4d50);
    box(signalEnd.x,signalEnd.y+3.9,signalEnd.z,.65,.25,.28,0x303534,false,Math.atan2(signal.ux,signal.uz));
    for(const [s,label] of [[357,'23'],[425,'16']]){const p=lowerAt(s,9.28);sign(label,p.x,p.y+4,p.z,.8,.9,Math.atan2(-p.nx,-p.nz),null,'#292c2c');}
    K.texture('hangang_bicycle_mark',256,384,(g,w,h)=>{
      g.clearRect(0,0,w,h);g.strokeStyle='#f2f2ed';g.lineWidth=10;
      for(const y of [94,278]){g.beginPath();g.ellipse(128,y,48,50,0,0,Math.PI*2);g.stroke();}
      g.beginPath();g.moveTo(128,94);g.lineTo(103,186);g.lineTo(153,225);g.lineTo(128,278);g.moveTo(103,186);g.lineTo(153,161);g.lineTo(153,225);g.moveTo(153,161);g.lineTo(169,147);g.moveTo(82,185);g.lineTo(123,185);g.stroke();
    },[1.3,2.2],{transparent:true});
    for(const s of [104,130,178,210]){const a=lowerAt(s-1.1,-4.85),b=lowerAt(s-1.1,-3.55),c=lowerAt(s+1.1,-3.55),d=lowerAt(s+1.1,-4.85);K.quad('hangang_bicycle_mark',[a,b,c,d].map(q=>[q.x,q.y+.045,q.z]),[0,1,0]);}
  });
  // The June walk is an event, not the ordinary November scene. Operators can
  // inspect its temporary furniture with ?festival=1 without engine changes.
  if(festival){
    K.detail({name:'잠수교 뚜벅뚜벅축제',floor:'하층',y0:0,y1:7,rect:[-800,-1100,-600,-700]},K=>{
    for(let s=242;s<420;s+=18){
      const a=lowerAt(s,6.5),b=lowerAt(s+13,6.5);
      strip(point2(a),point2(b),3,a.y+.035,0x72a653,b.y+.035);
      for(const off of [4.5,7]){
        const p=lowerAt(s+5,off);K.dome({x:p.x,y:p.y+.05,z:p.z,rx:.6,ry:.45,rz:.75,mat:[0xe2ca7f,0x8cafab,0xc2b291][Math.floor(s/18)%3],seg:10,rings:5});
        K.person(p.x,p.y+.1,p.z,{sit:true,shirt:0xbbbba7});
      }
    }
    for(let j=0;j<8;j++){
      const s=270+j*24,p=lowerAt(s,-6.8),rot=Math.atan2(p.ux,p.uz);
      K.vehicle({x:p.x,y:p.y,z:p.z,kind:'truck',rotY:rot,color:[0xe3cf9e,0x688c86,0xd29c79][j%3],solid:false,decorate(){
        sign('먹거리',p.x,p.y+3.2,p.z,2.4,.5,rot+Math.PI/2,'#42413a','#ffe6a6');
        box(p.x+p.nx*1.1,p.y+1.15,p.z+p.nz*1.1,.16,1.15,3.7,0xe7d5aa,false,rot);
      }});
      for(let n=0;n<4;n++){
        const q=lowerAt(s-1+n*.9,-4.7+n%2*.35);visitor(q.x,q.y,q.z,j+n,Math.atan2(-p.nx,-p.nz));
      }
      visitor(p.x,p.y,p.z,j,Math.atan2(p.nx,p.nz));
    }
    for(let s=220;s<430;s+=7)for(const side of [-1,1]){
      const p=lowerAt(s,side*3.8);
      box(p.x,p.y,p.z,.35,.06,.35,0x464b48);
      K.cyl({x:p.x,y:p.y+.06,z:p.z,r:.11,h:.72,mat:0xe58e48,seg:6,solid:false});
      box(p.x,p.y+.45,p.z,.15,.12,.15,0xf1e9d6);
    }
    for(let j=0;j<160;j++){
      const group=Math.floor(j/3),s=100+(group%18)*18+(j%3)*.8,off=-2.7+(group%4)*1.6+(j%3)*.32,p=lowerAt(s,off);
      visitor(p.x,p.y+.04,p.z,j,j%3===0?3.5:.25+(j%4)*.4);
    }
    for(let j=0;j<52;j++){const p=lowerAt(139+(j%13)*1.25,-5.7+Math.floor(j/13)*3.1);visitor(p.x,p.y+.04,p.z,j,(j%4)*1.57);}
    for(let j=0;j<9;j++){const a=j/8*Math.PI,p=lowerAt(157+Math.cos(a)*1.5,7.2);K.dome({x:p.x,y:p.y+.6+Math.sin(a)*2.4,z:p.z,rx:.38,ry:.4,rz:.38,mat:j%2?0xe29dbd:0xc9739b,seg:10,rings:5});}

    const tent=lowerAt(102,-13.5);
    for(const dx of[-1.8,1.8])for(const dz of[-1.8,1.8])box(tent.x+dx,tent.y,tent.z+dz,.06,2.5,.06,0xc6c9c5);
    for(const side of[-1,1])K.quad(0xf4f4ee,[[tent.x-2,tent.y+2.5,tent.z+side*2],[tent.x+2,tent.y+2.5,tent.z+side*2],[tent.x+2,tent.y+3.5,tent.z],[tent.x-2,tent.y+3.5,tent.z]],[0,1,side]);
    const fp=lowerAt(92,0);sign(['차 없는 잠수교','뚜벅뚜벅축제'],fp.x,fp.y+3,fp.z,6,1,Math.atan2(-fp.ux,-fp.uz),'#2b6854','#fff4c8');
    });
  }

  });
  Object.assign(H,{lowerAt,lowDatum,spanDatum,lowerStarts});
}

export function buildFountain(K,H) {
  const { THREE } = K;
  const {rnd,sceneOptions,festival,proposal,area,building,rect,metal,dark,warm,box,sign,inside,distSeg,strip,rail,rod3,cableRail,slopeRail,bench,lamp,visitor,planter,chair,table,shelf,buffet,lift,nearestEdge,F} = H;
  const {gSkin,cp,ledMats,solWindowGlow,lowerAt,spanDatum}=H;
  // 380 fountain nozzles: 190 per side over 570m. Single dynamic ribbon geometry,
  // reused buffers: coherent gravity arcs, slight fan motion, no per-frame allocations.
  const nozzleCount=380,steps=24,verts=nozzleCount*steps*6;
  const positions=new Float32Array(verts*3),colors=new Float32Array(verts*3);
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));fg.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const fm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.32,depthWrite:false});
  fm.defines = { BANPO_RIGID: 1 };
  const fountain=K.addMesh(new THREE.Mesh(fg,fm));fountain.frustumCulled=false;
  fountain.position.y = spanDatum;
  fountain.name='달빛무지개분수';
  const fux=-.3636,fuz=-.93155,fnx=.93155,fnz=-.3636,fc=new THREE.Color();
  function fountainColors(night) {
    for(let i=0;i<nozzleCount;i++) {
      if(night)fc.setHSL((i%190)/190*.8,.12,.88);else fc.setHex(0xe3edf0);
      for(let j=0;j<steps*6;j++){const k=(i*steps*6+j)*3;colors[k]=fc.r;colors[k+1]=fc.g;colors[k+2]=fc.b;}
    }
    fg.attributes.color.needsUpdate=true;
  }
  function animateWater(t) {
    let k=0;
    const fall = 14.6 + spanDatum + 3 - waterHeight;
    for(let i=0;i<nozzleCount;i++) {
      const side=i<190?-1:1,q=i%190,s=24+q*570/189;
      const ox=-651+fux*s+fnx*side*12.7,oz=-813+fuz*s+fnz*side*12.7;
      const reach=16.5+Math.sin(t*.9+q*.09)*1.2;
      for(let j=0;j<steps;j++) {
        const u=j/steps,v=(j+1)/steps;
        const au=u*reach,av=v*reach,ay=14.6+3*u-fall*u*u,by=14.6+3*v-fall*v*v;
        const ax=ox+fnx*side*au,az=oz+fnz*side*au,bx=ox+fnx*side*av,bz=oz+fnz*side*av;
        const w=.025+u*u*.045+Math.max(0,u-.6)/.4*.08,wx=fux*w,wz=fuz*w;
        positions[k++]=ax-wx;positions[k++]=ay;positions[k++]=az-wz;
        positions[k++]=ax+wx;positions[k++]=ay;positions[k++]=az+wz;
        positions[k++]=bx+wx;positions[k++]=by;positions[k++]=bz+wz;
        positions[k++]=ax-wx;positions[k++]=ay;positions[k++]=az-wz;
        positions[k++]=bx+wx;positions[k++]=by;positions[k++]=bz+wz;
        positions[k++]=bx-wx;positions[k++]=by;positions[k++]=bz-wz;
      }
    }
    fg.attributes.position.needsUpdate=true;
  }
  K.withTerrainSurface(spanDatum,() => {
  for(let i=0;i<190;i++)for(const side of [-1,1]) {
    const s=24+i*570/189,x=-651+fux*s+fnx*side*12.7,z=-813+fuz*s+fnz*side*12.7;
    box(x,14.4,z,.22,.17,.4,metal);box(x,14.25,z,.18,.1,.22,{tex:'emit',color:[0xe579a3,0x8bb1ef,0xb7dcba][Math.floor(i/20)%3]});
  }
  // The supply main under each row of nozzles, on brackets off the deck edge (diameter estimated).
  for(const side of[-1,1]){
    const at=(s,off,y)=>[-651+fux*s+fnx*side*off,y,-813+fuz*s+fnz*side*off];
    for(let s=22;s<596;s+=41)F.rod(at(s,12.78,14.3),at(Math.min(596,s+41),12.78,14.3),.11,0x6f8a86,8);
    for(let s=24;s<596;s+=6){F.rod(at(s,12.5,14.55),at(s,12.78,14.3),.03,C.steelDark,4);F.rod(at(s,12.5,14.05),at(s,12.78,14.3),.03,C.steelDark,4);}
  }
  });
  // HG-L1: the falling mist follows the landing fan, only north of s=24.
  const mistPixels=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const i=(y*64+x)*4,edge=Math.sin(Math.PI*x/63),fade=Math.sin(Math.PI*y/63);
    mistPixels[i]=226;mistPixels[i+1]=234;mistPixels[i+2]=235;
    mistPixels[i+3]=Math.round(200*edge*fade*(.7+.3*Math.sin(x*2.31+y*.59)**2));
  }
  const mistTex=new THREE.DataTexture(mistPixels,64,64,THREE.RGBAFormat);mistTex.needsUpdate=true;
  const mistMat=new THREE.MeshBasicMaterial({map:mistTex,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide});
  mistMat.defines = { BANPO_RIGID: 1 };
  const sprayMist=[];
  for(const side of[-1,1])for(let s=24;s<594;s+=30){
    const p=(u,y,off)=>new THREE.Vector3(-651+fux*u+fnx*side*off,y,-813+fuz*u+fnz*side*off);
    const a=p(s,waterHeight+.05,30),b=p(Math.min(594,s+34),waterHeight+.05,30),c=p(Math.min(594,s+34),spanDatum+9,24),d=p(s,spanDatum+9,24);
    const g=new THREE.BufferGeometry().setFromPoints([a,b,c,a,c,d]);g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
    const mesh=K.addMesh(new THREE.Mesh(g,mistMat));sprayMist.push(mesh);
  }
  // Warm interior glow and a few actual deck lamps; avoid point lights at pier feet.
  const nightObjects=[],nightLamps=[];
  const warmGlass=new THREE.MeshBasicMaterial({color:0xffcf75,transparent:true,opacity:.6,depthWrite:false}); // front side only: faces out, so it never hangs in front of the glass seen from inside
  for(const poly of[gSkin,cp]){
    const normals=K.orient(poly);
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],n=normals[i],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const vx=-671-x,vz=-808-z;
      if((n[0]*vx+n[1]*vz)/Math.hypot(vx,vz)<.12)continue;
      for(const y of[3,8,13]){
        const pane=K.addMesh(new THREE.Mesh(new THREE.PlaneGeometry(Math.max(.3,L-.12),2.8),warmGlass));
        pane.position.set(x-n[0]*.12,y,z-n[1]*.12);pane.rotation.y=Math.atan2(n[0],n[1]);nightObjects.push(pane);
      }
    }
  }
  for(const [x,z] of[[-854,-754],[-775,-814],[-875,-828]]){
    const light=new THREE.PointLight(0xffcf75,0,26,2);light.position.set(x,5,z);K.addMesh(light);nightLamps.push(light);
  }
  for(const s of[100,168,236]){
    const p=lowerAt(s,-8);const light=new THREE.PointLight(0xffcf75,0,22,2);light.position.set(p.x,11.7,p.z);K.withTerrainSurface(spanDatum,() => K.addMesh(light));nightLamps.push(light);
  }
  const reflectMat=new THREE.MeshBasicMaterial({map:mistTex,color:0xffc66a,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
  for(const [x,z] of[[-844,-758],[-762,-814],[-869,-828]])for(let i=0;i<4;i++){
    const dx=-671-x,dz=-808-z,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,nx=-uz,nz=ux,L=30+i*10,off=(i-1.5)*2.8,w=1.5+i*.5;
    const p=(s,o)=>[x+ux*s+nx*(off+o),-1.36+i*.001,z+uz*s+nz*(off+o)];
    const a=p(0,-w/2),b=p(L,-w/2),c=p(L,w/2),e=p(0,w/2);
    const g=new THREE.BufferGeometry().setFromPoints([a,b,c,a,c,e].map(v=>new THREE.Vector3(...v)));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,1,1,1,0,0,1,1,1,0],2));
    nightObjects.push(K.addMesh(new THREE.Mesh(g,reflectMat)));
  }
  const ledDayColors=ledMats.map(m=>m.color.clone());
  fountainColors(false);animateWater(0);
  const forceFountain=sceneOptions.get('fountain')==='1';
  let lastMinute=-1;
  function refreshFountain(){
    const time=K.scene.userData.solarTime ?? Date.now(), minute=Math.floor(time/60000);
    if(minute===lastMinute)return;
    lastMinute=minute;
    fountain.visible=forceFountain || fountainScheduled(time);
    for(const mist of sprayMist)mist.visible=fountain.visible;
  }
  refreshFountain();
  function setNight(on){
    fm.opacity=on?.45:.32;fountainColors(on);
    for(let i=0;i<ledMats.length;i++){const m=ledMats[i];m.opacity=on?(m===solWindowGlow?.6:.45):.12;if(on)m.color.setHex(0xffcf75);else m.color.copy(ledDayColors[i]);}
    for(const mesh of nightObjects)mesh.visible=on;
    for(const light of nightLamps)light.intensity=on?85:0;
  }
  if(typeof K.onNight==='function')K.onNight(setNight);
  else setNight(sceneOptions.get('night')==='1');
  let lastUpdate=-1;
  K.onFrame((dt,t)=>{
    refreshFountain();
    if(fountain.visible && t-lastUpdate>1/30){animateWater(t);lastUpdate=t;}
  });
}
