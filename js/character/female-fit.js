// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Rest-frame conventions from ./rig.js. Original terminal avatar fitting.
// The four avatar bases have separate bind meshes but use the same skeleton.
// Work in metres, before skinning, so seams on the skin and fabric move
// together. The neck, wrists and hips stay in the original animation space.
import * as THREE from 'three';

const smooth=(low,high,x)=>THREE.MathUtils.smoothstep(x,low,high);
const bell=t=>Math.exp(-t*t);

function shoulder(x,y) {
  const reach=smooth(1.19,1.36,y)*(1-smooth(1.46,1.52,y));
  return x*(1-.041*reach*smooth(.063,.163,Math.abs(x)));
}

// Move the high centre fold of the starter top down and toward the sides.
// The jacket has a deeper inset under the old zip, handled separately.
function front(x,y,z,sleeved) {
  const side=Math.abs(x);
  const weight=smooth(.045,.083,z)*(1-smooth(.094,.139,side))
    *smooth(1.175,1.245,y)*(1-smooth(1.366,1.438,y));
  if (!weight) return z;
  const profile=bell((y-1.323)/.077);
  const centre=bell(side/.042);
  const outside=bell((side-.077)/.043);
  const lower=bell((y-1.278)/.046);
  const reduce=bell((y-1.373)/.057);
  const shift=sleeved
    ? .005*centre*profile+.004*outside*lower-.008*reduce
    : .005*outside*profile+.003*lower-.014*centre*profile-.004*reduce;
  return z+weight*shift;
}

// Once per female base, shared by subsequent clothing changes. The local
// inverse transpose keeps the authored normals, including those at UV seams
// and eyelids. Recomputing normals on the full body would discard them.
export function fitFemaleBase(geometry,sleeved) {
  const {position:p,normal:n}=geometry.attributes;
  const e=.0002;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<=1.175 || y>=1.52) continue;
    const dx=shoulder(x,y),dz=front(x,y,z,sleeved);
    if(dx===x && dz===z) continue;
    const xx=(shoulder(x+e,y)-dx)/e, xy=(shoulder(x,y+e)-dx)/e;
    const zx=(front(x+e,y,z,sleeved)-dz)/e, zy=(front(x,y+e,z,sleeved)-dz)/e;
    const zz=(front(x,y,z+e,sleeved)-dz)/e;
    const nz=n.getZ(i)/zz, nx=(n.getX(i)-zx*nz)/xx;
    const ny=n.getY(i)-xy*nx-zy*nz;
    const length=Math.hypot(nx,ny,nz)||1;
    n.setXYZ(i,nx/length,ny/length,nz/length);
    p.setXYZ(i,dx,y,dz);
  }
}
