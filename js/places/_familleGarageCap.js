// A common survey datum for the seam between the west parking garage
// and the public walk. Kept free of indoor shop modules on street pages.
import {relief} from '../banpo_relief.js';
import {gardenStation,gardenSurface,gardenPoint} from './_gardenGrade.js';

export const edge=16.765,landing=11.402,west=7.692,dock=104.86;
const offset=(x,z)=>.4448*(x-71.26)+.89563*(z-143.25);
const sat=t=>Math.max(0,Math.min(1,t));
export function westGardenDatum(x,z){
  const s=gardenStation(x,z),v=offset(x,z);
  const apron=sat((v-landing)/(edge-landing));
  const slope=1-sat(s/west)*(1-apron);
  return relief(x,z)+slope*(gardenSurface(s,v)-12.6);
}

// The through aisle on the east garage is already at grade at the
// southern edge. Fade between the two matching cross-sections over 7 m.
export function eastGardenDatum(x,z){
  const s=gardenStation(x,z),v=offset(x,z),t=sat((s-dock)/7);
  const westCross=sat((v-landing)/(edge-landing));
  const eastCross=Math.max(sat((v-9)/(edge-9)),sat((s-188.93)/7.07));
  const drop=gardenSurface(s,v)-12.6;
  return relief(x,z)+westCross*(1-t)*drop+t*eastCross*drop;
}

export function roofTexture(K){
  K.texture('famCourtStone',512,512,(g,w,h)=>{
    const r=K.rand(244813),pale=['#c8c2b6','#d0cabe','#c1bcaf','#c6c0b6','#ccc7bc'];
    g.fillStyle='#8e887f';g.fillRect(0,0,w,h);
    const a=w/4,b=h/8;
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=(i+(j%2)*.5)*a,y=j*b;
      g.fillStyle='#dad7cf';g.fillRect(x+.5,y+.5,a-1.23,b-1.13);
      g.fillStyle=pale[Math.floor(r()*5)];g.fillRect(x+1.36,y+1.24,a-2.09,b-2.04);
      for(let n=0;n<12;n++){
        g.fillStyle=n%2?'rgba(74,67,50,.026)':'rgba(245,235,215,.065)';
        const d=r()*11;
        g.beginPath();g.ellipse(x+r()*a,y+r()*b,d,d*.44,r()*3,0,Math.PI*2);g.fill();
      }
    }
    for(let j=0;j<27800;j++){
      g.fillStyle=j%2?'rgba(255,255,247,.25)':'rgba(65,61,55,.11)';
      const d=.38+r()**2*1.171;g.fillRect(r()*w,r()*h,d,d*.85);
    }
  },[3.24,3.24]);
  // Flamed exterior granite is matte. The shared polished finish
  // contains a warm indoor ceiling reflection even at minimum gloss.
  return {tex:'famCourtStone',scale:[3.24,3.24]};
}


// Clip the north return and south wedge on the same survey grid. Only
// the soffit passes below the road. The driving surface is authored by
// streets and ends exactly on v=16.76, turning north at s=196.
function cut(poly,axis,limit,side){
  const out=[];
  const keep=p=>(p[axis]-limit)*side;
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=keep(a),v=keep(b);
    if(u>=0)out.push(a);
    if(u*v<0)out.push([a[0]+(b[0]-a[0])*u/(u-v),a[1]+(b[1]-a[1])*u/(u-v)]);
  }
  return out;
}
export function eastCap(K,outline,under,thick=.24){
  const mat=roofTexture(K),rot=Math.atan2(.4448,.89563);
  const lo=Math.min(...outline.map(p=>p[0])),hi=Math.max(...outline.map(p=>p[0]));
  const seams=[104.86,108.4,111.86,116,124,132,140,148,156,160,164,168,172,176,180,184,188.93,192,196];
  const slices=[lo,...seams.filter(t=>t>lo+.001&&t<hi-.001),hi];
  const bands=[-1.4,1,9,landing,edge,26,34,41];
  K.withTerrainSurface(eastGardenDatum,()=>{
    for(let i=1;i<slices.length;i++){
      const a=slices[i-1],b=slices[i];
      const span=cut(cut(outline,0,a,1),0,b,-1);
      for(let j=1;j<bands.length;j++){
        const v=bands[j-1],w=bands[j];
        const corners=cut(cut(span,1,v,1),1,w,-1);
        if(corners.length<3)continue;
        const poly=corners.map(([x,z])=>gardenPoint(x,z));
        if(v<edge&&a<196){
          K.slab(poly,12.6,{mat,uvRot:rot,edge:false,under,thick});
        }else{
          K.hpoly(under,poly,12.6-thick,false);
          K.phys.addCeiling(poly,12.6-thick);
        }
      }
    }
  });
}
