import {eastCap,eastGardenDatum} from './_familleGarageCap.js';
import {relief} from '../banpo_relief.js';
import { parkingRoof, eastParkingSecond, eastParkingThird } from './_gardenGrade.js';
// The outdoor aisle is at terminal grade. Its roof-level neighbour is the
// restaurant garden. Naver's January 2026 drive follows the north frontage.
export function buildRearParking(K) {
  const U=.89563, V=.4448, rot=Math.atan2(V,U);
  const P=(s,v)=>[71.26+U*s+V*v,143.25-V*s+U*v];
  const rect=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
  function box(s,v,y,w,d,h,mat,solid=false) {
    const [x,z]=P(s,v);
    K.box({x,z,y,w,d,h,mat,solid,rotY:rot});
  }
  // Each concrete knee runs down into its own column. Keep its section
  // through the depth of the bay; a flat diagonal disappears on approach.
  function brace(s,v,bottom,top,mat) {
    const end=s+2.1, y0=bottom+.12, y1=top-.22;
    const face=offset=>[[s-.15,y0],[s+.15,y0],[end+.16,y1],[end-.16,y1]].map(([u,y])=>{
      const [x,z]=P(u,v+offset); return [x,y,z];
    });
    const a=face(-.14), b=face(.14);
    K.quad(mat,a,[-V,0,-U]); K.quad(mat,b,[V,0,U]);
    for(const i of [1,3]){
      const j=(i+1)%4, n=new K.THREE.Triangle(...[a[i],a[j],b[j]].map(p=>new K.THREE.Vector3(...p))).getNormal(new K.THREE.Vector3());
      K.quad(mat,[a[i],a[j],b[j],b[i]],n.toArray());
    }
  }

  // Linked panorama centres projected onto the parking building's long axis.
  // The bend by the police pavilion clears its mapped south corner.
  const stations=[[13.6,-43.8],[22.6,-37.1],[33.3,-34],[45,-30],[55.7,-31.2],
    [67.3,-35],[78.5,-37.2],[89.7,-37.3],[112.5,-36],[134.8,-33.8],
    [156.8,-30.7],[167.5,-25.4],[176.9,-19.6],[188.1,-17.4],[210.5,-17.5],
    [232.4,-16.6],[255.6,-16.2],[278,-14.1],[300.4,-14.1],[334.8,-13.8],
    [357.6,-14.7],[380,-14.8],[402.8,-13.5]];
  for(let i=1;i<stations.length;i++){
    const [s,v]=stations[i-1], [t,w]=stations[i];
    const inner=s<43?-6.3:-2;
    // Stay 0.2 m outside the south wall of the terminal annex (stations 104..157)
    // and outside the police pavilion's south wall (stations 45 and 55.7).
    const north=x=>x>40&&x<60?1:x>88&&x<113?1.7:x>130&&x<140?2.1:x>150&&x<160?3.35:3.65;
    K.slab([P(s,v-north(s)),P(t,w-north(t)),P(t,inner),P(s,inner)],.025,
      {mat:'asphalt',thick:.045,ceil:false});
    // Along the eastern bus fence the route has a single yellow edge stripe.
    if(s>=188){
      K.hpoly(0xd8bb54,[P(s,v+2.95),P(t,w+2.95),P(t,w+3.04),P(s,v+3.04)],.039);
    }
  }
  // The apron opens out west of the flyover. Marked bays sit between the
  // active vehicle aisle and the building, with turning space at each end.
  const cars=[0xe4e6e4,0x353d45,0xd5d4ce,0x262e38,0x999b98];
  for(const [a,b,v] of [[54,96,-16],[105,151,-16],[160,176,-7],
    [186,196,-6],[209,217,-6],[231,261,-6],[268,287,-6]]){
    for(let s=a, i=0;s<b;s+=2.62,i++){
      K.hpoly(0xddd9cd,rect(s,v-2.4,s+.085,v+2.4),.044);
      if(i%4===1 && s+2.62<b){
        const [x,z]=P(s+1.31,v);
        K.vehicle({x,z,y:.035,rotY:rot,kind:'car',color:cars[(i+a)%cars.length]});
      }
    }
  }

  // The street-facing parking decks continue between the two OSM buildings.
  // The strip at s196 reaches the south face of the transverse service block
  // at s197. East of the block the parking floors face the open aisle.
  const runs=[[104.85,160,1,1],[160,196,1,26],[196,196.75,26,26],[207.5,270,17,17]];
  const front=-1.4, floor={tex:'concrete',color:0x999a96};
  for(const [a,b,va,vb] of runs){
    const footprint=[P(a,front),P(b,front),P(b,vb),P(a,va)];
    for(const level of [0,5,9]){
      K.slab(footprint,level,{mat:floor,under:0x46494b,thick:.32});
    }
    if(b<=197){
      const start=a===104.85?104.86:a;
      eastCap(K,[[start,front],[b,front],[b,vb],[start,va]],0x626564,.3);
    }
  }
  // Two rows of parked cars can be seen through the openings from the
  // bridge. Leave the stair approaches and the inside circulation aisle free.
  for(const [level,occupied] of [[0,[0,3,7,12,14,18]],[5,[1,5,9,13,17]]]){
    for(let i=0;i<20;i++){
      const s=209.2+i*2.92;
      if(s>217&&s<225) continue;
      K.hpoly(0xd7d6cb,rect(s-.05,.45,s+.05,5.55),level+.02);
      if(occupied.includes(i)){
        const [x,z]=P(s+1.46,3.1);
        K.vehicle({x,z,y:level+.025,rotY:i%3===0?rot:rot+Math.PI,kind:'car',color:cars[(i+level)%cars.length]});
      }
    }
  }
  // Merge the upper decks down to the east wing's actual slab heights.
  for(const [y0,y1] of [[0,0],[5,eastParkingSecond],[9,eastParkingThird]]){
    K.ramp(...P(270,7.8),...P(291.72,7.8),{ya:y0,yb:y1,w:18.4,mat:floor,rails:false});
  }
  // Return a steel guard around the open parking roof above the bus
  // aisle. Follow the fall into the short east landing, not a flat 12.6.
  K.withTerrainSurface(eastGardenDatum,()=>{
    const guard=(s,v,t,w)=>{
      const a=P(s,v),b=P(t,w),L=Math.hypot(s-t,w-v);
      const n=Math.ceil(L/1.46),turn=rot-Math.atan2(w-v,t-s);
      for(let j=0;j<=n;j++){
        const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
        K.box({x,z,rotY:turn,y:12.62,w:.068,d:.073,h:1.056,mat:0x373932,solid:false});
      }
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      for(const h of [.049,.382,.712,1.051])K.box({x,z,y:12.6+h,w:L+.062,d:.095,h:.061,
        mat:h>1?0xaaa599:0x373932,rotY:turn,solid:false});
      K.phys.addWall(...a,...b,12.56,13.72,.064,'streets');
    };
    guard(104.88,front+.082,104.88,.095);
    guard(104.88,front+.082,188.93,front+.082);
    guard(188.93,front+.082,196.38,front+.082);
  });
  const crest=s=>s>197?parkingRoof(s):12.6+eastGardenDatum(...P(s,front))-relief(...P(s,front));
  const pale=0xd5d7d4;
  for(const [a,b] of [[104.85,196.75],[207.5,291.7]]){
    const count=Math.ceil((b-a)/7.5);
    for(let i=0;i<=count;i++){
      const s=a+(b-a)*i/count;
      box(s,front+.12,0,.35,.42,crest(s)-.15,pale,true);
      if(i===count) continue;
      const pitch=(b-a)/count, mid=s+pitch/2, blend=Math.min(1,Math.max(0,(mid-270)/21.72));
      const second=5+(eastParkingSecond-5)*blend, third=9+(eastParkingThird-9)*blend;
      // January street view, also visible in famille_back/20 and 21 at
      // night: orange bases on the first deck, blue above, pale diagonal
      // struts, and strip lighting behind the shadowed edge of each slab.
      for(const [lo,hi,color] of [[0,second,0xc88a42],[second,third,0x4b83a8]]){
        brace(s+.19,front+.49,lo,hi,pale);
        box(s+.38,.52,lo,.41,.4,Math.min(2.32,hi-lo-.5),color);
        box(s+.38,.52,lo+.26,.425,.42,.12,0x464642);
        box(mid,-.72,hi-.47,pitch*.63,.18,.07,0x788181);
        box(mid,-.72,hi-.5,pitch*.61,.115,.029,{tex:'emit',color:0xecebd6});
      }
      box(mid,front,second-.35,pitch,.47,.35,pale);
      // Upper stair landings open into the parking deck on the west side of the tower.
      const strips=[];
      if(s<219) strips.push([s,Math.min(s+pitch,219)]);
      if(s+pitch>220.6) strips.push([Math.max(s,220.6),s+pitch]);
      for(const [left,right] of strips){
        const c=(left+right)/2, width=right-left;
        for(const h of [.28,.62,.98]) box(c,front,second+h,width,.06,.048,0x565f61);
        K.phys.addWall(...P(left,front),...P(right,front),second,second+1.05,.04,'streets');
        box(c,front,third,width,.14,Math.min(crest(left),crest(right))-.24-third,0x909a9e);
        const glassH=Math.min(1.55,parkingRoof(c)-.24-third-.28);
        box(c,front-.10,third+.28,Math.max(.1,width-.22),.07,glassH,0x50696d);
        for(const j of [1,2,3]) box(left+width*j/4,front-.15,third+.28,.065,.07,glassH,pale);
        box(c,front-.155,third+.28+glassH*.37,width-.1,.085,.045,0x87979a);
      }
      box(mid,front,third-.33,pitch,.47,.33,pale);
      const crown=()=>box(mid,front,parkingRoof(mid)-.23,pitch,.46,.22,pale);
      if(a<197)K.withTerrainSurface(eastGardenDatum,crown);else crown();
    }
  }
  // Glazed pedestrian stair tower in the January panorama near station 222.
  for(const s of [219,223.2])for(const v of [-4.8,-1.5])box(s,v,0,.14,.14,15,0x768596);
  const stairRoof = parkingRoof(219.8);
  for(const [lo,hi] of [[0,5],[5,9],[9,stairRoof]]){
    const mid=(lo+hi)/2;
    K.stairs(...P(219.8,-3.92),...P(222.4,-3.92),{ya:lo,yb:mid,w:1,mat:'metal',rails:false});
    K.slab(rect(222.4,-4.6,223.2,-1.5),mid,{mat:'metal',thick:.12});
    K.stairs(...P(222.4,-2.15),...P(219.8,-2.15),{ya:mid,yb:hi,w:1,mat:'metal',rails:false});
    K.slab(rect(219,-4.8,219.82,-1.32),hi,{mat:'metal',thick:.12});
    for(const level of [mid,hi])box(221.1,-4.8,level-.12,4.36,.14,.13,0x758395);
  }
  box(221.1,-3.15,15,4.36,3.42,.13,0x758395);
  // Guard the open well at the top: the landing's east edge and the garden
  // edge beside the top flight. The landing mouth (219..219.82) stays open.
  for(const h of [.28,.62,.98]){
    box(219.82,-3.725,stairRoof+h,.06,2.15,.048,0x565f61);
    box(221.51,-1.5,11.7+h,3.38,.06,.048,0x565f61);
  }
  K.phys.addWall(...P(219.82,-4.8),...P(219.82,-2.65),stairRoof,stairRoof+1.05,.04,'streets');
  K.phys.addWall(...P(219.82,-1.5),...P(223.2,-1.5),11.4,12.75,.04,'streets');
  for(const s of [219,223.2])box(s,-3.15,0,.045,3.3,15,'glass',true);
  K.wall(...P(219,-4.8),...P(223.2,-4.8),0,15,{mat:'glass',thick:.045,
    openings:[{at:.8,w:1.3,y0:0,y1:2.2}]});
  // The entrance occupies the west half of the ground-level glass. The
  // photo shows a separate parking panel on the stair core above the door.
  for(const s of [219.08,221.1,223.12]){
    box(s,-4.84,0,.095,.1,15,0x75828c);
  }
  for(let level=2.5;level<15;level+=2.5){
    box(221.1,-4.84,level,4.24,.09,.085,0x7a8790);
    for(const s of [219,223.2])box(s,-3.15,level,.09,3.35,.085,0x7a8790);
  }
  box(222.23,-4.86,.04,1.92,.11,.51,0xbdbfbc);
  const [signX,signZ]=P(221.1,-4.93);
  K.sign(['P   ↑','반포천 공영주차장'],{x:signX,z:signZ,y:4.68,w:2.88,h:1.44,
    rotY:rot+Math.PI,box:.07,bg:'#294452',fg:'#f1f3eb',pxPerM:116});

  // The striped flex-post row is on the parking side of the low aisle.
  // Leave the stair doorway, turning connections and marked bays accessible.
  for(const [a,b,v] of [[131,153,-12.7],[160,174,-10.4],[186,196,-9.05],[231,261,-9.05],[268,287,-9.05]]){
    for(let s=a+.25;s<b;s+=5.24){
      const [x,z]=P(s,v);
      for(const [y,r,h,color] of [[.025,.15,.055,0x484641],[.08,.069,.74,0xc55d36],[.48,.072,.065,0xe4d9bc],[.64,.072,.065,0xe4d9bc]]){
        K.cyl({x,z,y,r,h,seg:8,mat:color,solid:false});
      }
    }
  }
}
