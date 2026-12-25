// Shop partitions are axis-aligned in the plan frame. Project the entire
// furnishing envelope onto an opaque partition, from the observer's eye.
// No ray sampling, range cut-off or change to glazing, signs or collision.
import {scale,sheet,units} from './onebailey-plan.js';

// Coordinates in metres from the same box dimensions as storefront().
// The overlap at the back corners closes the seams between lined booths.
export const wall={back:.063,side:.053,shorten:.006,top:3.402};
const ends=.053/scale,margin=.627/scale;
const pixels=m=>m/scale;
// Group visibility is refreshed after 1.5 m of eye travel. Shrink the
// shadow by that amount so a walking customer cannot round a partition
// and see missing merchandise between two visibility checks.
const motion=pixels(1.522);

function partitions(){
  const spans=[];
  for(const b of units){
    if(b.original)continue; // no assumptions about the GLB rooms
    const {a,front,back,turned}=b;
    const dir=back>front?1:-1;
    spans.push({along:!turned,line:back-dir*pixels(wall.back),start:a,end:b.b});
    for(const line of [a+pixels(wall.side),b.b-pixels(wall.side)]){
      spans.push({along:!!turned,line,start:Math.min(front,back)+pixels(wall.shorten*.5),
        end:Math.max(front,back)-pixels(wall.shorten*.5)});
    }
  }
  // Keep gaps where the ends stop short, even by a few millimetres.
  spans.sort((a,b)=>a.along-b.along||a.line-b.line||a.start-b.start);
  const result=[];
  for(const p of spans){
    const q=result.at(-1);
    if(q&&q.along===p.along&&q.line===p.line&&q.end>=p.start)q.end=Math.max(q.end,p.end);
    else result.push({...p});
  }
  return result;
}
const solids=partitions();

function gates(across,u0,u1,v0,v1){
  const list=[];
  for(const p of solids){
    if(p.along!==across)continue;
    const {line}=p,lo=p.start+ends,hi=p.end-ends;
    const dir=line<v0?1:line>v1?-1:0;
    if(!dir||hi<=lo)continue;
    const near=dir>0?v0-line:line-v1;
    if(near<.4)continue;
    const far=near+v1-v0;
    // On the plane of the wall the rays to all four corners must land
    // between lo and hi. Solve these inequalities for the eye coordinate.
    const lower=(lo-u0)/(lo>u0?near:far);
    const upper=(hi-u1)/(hi>u1?far:near);
    const safeLo=lo+motion*Math.hypot(1,lower);
    const safeHi=hi-motion*Math.hypot(1,upper);
    list.push({lo:safeLo,hi:safeHi,dir,line,near,lower,upper});
  }
  return list;
}

function hidden(list,u,v,headroom){
  for(let j=0;j<list.length;j++){
    const p=list[j],gap=(p.line-v)*p.dir;
    if(gap<motion+.9)continue;
    // The light tracks extend a few mm above the lining. Include them in
    // the upper bound, even though most of that lip is in the soffit.
    if(p.near*headroom<.01*(gap+motion))continue;
    if(u>=p.lo+p.lower*gap&&u<=p.hi+p.upper*gap)return true;
  }
  return false;
}

export function shopView(b,F){
  if(b.original)return undefined;
  const low=Math.min(b.front,b.back),high=Math.max(b.front,b.back);
  const x0=(b.turned?low:b.a)-margin,x1=(b.turned?high:b.b)+margin;
  const z0=(b.turned?b.a:low)-margin,z1=(b.turned?b.b:high)+margin;
  const x=gates(true,x0,x1,z0,z1),z=gates(false,z0,z1,x0,x1);
  const close=8.5/scale;
  return (px,y,pz)=>{
    if(y<F+.15||y>F+3.16)return true;
    const [u,v]=sheet(px,pz);
    // Neighbouring interiors must load before a turn, also for collision.
    if(u>=x0-close&&u<=x1+close&&v>=z0-close&&v<=z1+close)return true;
    const room=F+wall.top-y;
    return !hidden(x,u,v,room)&&!hidden(z,v,u,room);
  };
}
