// Check a display volume against the same floor slabs as the renderer.
// Unlike a full-floor cut, every line through the stair well remains open.
// Coordinates use the building axes so a rotated cabinet keeps its tight
// bounds. The outdoor terrain pass uses non-planar surfaces and its own
// clipping rules, so these local plane tests are only for interiors.
import {exteriorReliefEnabled} from '../banpo_relief.js';

const margin=1.556; // covers all axes over a 1.5 m detail-layer refresh
const minAt=(a,b,lo,hi)=>a+(b-a)*(b<a?hi:lo);
const maxAt=(a,b,lo,hi)=>a+(b-a)*(b>a?hi:lo);

export function displaySight(L,opening) {
  const {P,C,S,W,D,floors,K,footprint}=L;
  if(exteriorReliefEnabled())return ()=>undefined;
  // Inscribed in the slightly skewed four-sided OSM outline.
  const lower=.225,upper=W-.044,front=.045,rear=D-.045;
  if(footprint.length!==4||!L.rect(lower,front,upper,rear).every(([x,z])=>K.pointInPoly(x,z,footprint)))
    return ()=>undefined;
  const [left,north,right,south]=opening;
  const [x0,z0]=P(0,0);
  const u=(x,z)=>(x-x0)*C-(z-z0)*S;
  const v=(x,z)=>(x-x0)*S+(z-z0)*C;
  const planes=floors.map(f=>f.y);
  return function test(fi,poly,pad=.16){
    const a=poly.map(pt=>u(...pt)),b=poly.map(pt=>v(...pt));
    const u0=Math.min(...a)-pad,u1=Math.max(...a)+pad;
    const v0=Math.min(...b)-pad,v1=Math.max(...b)+pad;
    // Verified against each stock mesh including instanced flowers.
    // The lowest finish can touch the floor. Lighting and signs finish
    // at least .24 m below the next level.
    const y0=planes[fi]-.026,y1=(planes[fi+1]??38)-.154;

    function covered(x,z,lo,hi){
      const l=minAt(x-margin,u0,lo,hi),r=maxAt(x+margin,u1,lo,hi);
      if(l<lower||r>upper)return false;
      const n=minAt(z-margin,v0,lo,hi),s=maxAt(z+margin,v1,lo,hi);
      if(n<front||s>rear)return false;
      return r<left-.03||l>right+.03||s<north-.03||n>south+.03;
    }

    return (x,y,z)=>{
      const minY=y-margin,maxY=y+margin;
      // Both projection extrema occur at corners of the two vertical
      // intervals. Use the opaque lower face when looking up and the
      // upper face while looking down. Leave uncertain cases visible.
      if(minY>y1){
        for(let j=fi+1;j<planes.length&&planes[j]<minY-.008;j++){
          const t=planes[j];
          if(covered(u(x,z),v(x,z),(minY-t)/(minY-y0),(maxY-t)/(maxY-y1)))return false;
        }
      }else if(maxY<y0){
        for(let j=fi;j>0&&planes[j]-.28>maxY+.008;j--){
          const t=planes[j]-.28;
          if(covered(u(x,z),v(x,z),(t-maxY)/(y1-maxY),(t-minY)/(y0-minY)))return false;
        }
      }
      return true;
    };
  };
}
