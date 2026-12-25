// Open roof of the west garage. The shop doors stay level. The exposed
// ends fall to the independently surveyed garden and hotel pavements.
// The granite, beds and furniture are an inferred public-realm finish.
import {relief} from '../banpo_relief.js';
import {brushed,blackened} from './_familleCraft.js';
import {deckRail} from './_familleDeck.js';

import {eastGardenDatum,westGardenDatum,edge,landing,west,dock,roofTexture} from './_familleGarageCap.js';
export {eastGardenDatum,westGardenDatum} from './_familleGarageCap.js';

export function westGardenRoof(k,concrete,opening){
  const {K,Y,R,rect}=k,mat=roofTexture(K);
  const opts={mat,under:concrete,thick:.24,edge:false,uvRot:R};
  // Three floors occupy the mapped L. The top spans the notch as a
  // bridge. Its north, west and east bearings all touch the old frame.
  K.slab(rect(west,0,dock,landing),Y,{...opts,holes:[opening]});
  K.withTerrainSurface(westGardenDatum,()=>{
    for(const [s,t] of [[0,3.845],[3.845,west]])for(const [v,w] of [[0,6.17],[6.17,landing]]){
      K.slab(rect(s,v,t,w),Y,opts);
    }
    const cuts=[0,3.845,west];
    for(let s=12;s<dock-1;s+=4)cuts.push(s);
    cuts.push(dock);
    for(let i=1;i<cuts.length;i++)K.slab(rect(cuts[i-1],landing,cuts[i],edge),Y,opts);
    // Return a visible sill to the plinth, without a glass barrier
    // across the footpath. Full guards remain along the actual drop.
    const f=k.frame(0,0);
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i];
      f.box((a+b)/2,.008,-.235,b-a,.113,.226,concrete);
      f.box((a+b)/2,.002,-.063,b-a,.138,.064,brushed);
    }
    deckRail(k,[.036,.088],[west,.088],0,blackened,brushed);
    deckRail(k,[west,.088],[104.84,.088],0,blackened,brushed);
    deckRail(k,[104.834,.084],[104.834,1.05],0,blackened,brushed);
    K.zone({name:'파미에가든',floor:'4F',sub:'주차장 상부 · 텍사스데브라질 · 데블스도어 방면',
      poly:rect(0,0,dock,edge),y0:Y-.12,y1:Y+4,priority:12}).roofLimit=Y-.12;
  });
}


// Shorten columns at their heads. Suspending the entire pier from the
// sloping soffit would move its base into the level vehicle deck.
export function roofShift(k,s,v){
  const p=k.P(s,v);
  return (s>dock?eastGardenDatum:westGardenDatum)(...p)-relief(...p);
}
export function overhead(k,i,draw,east=false){
  if(i===2)return k.K.withTerrainSurface(east?eastGardenDatum:westGardenDatum,draw);
  return draw();
}
