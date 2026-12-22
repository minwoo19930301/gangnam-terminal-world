// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Rest-frame conventions from ./rig.js. Original terminal avatar fitting.
// The four avatar bases have separate bind meshes but use the same skeleton.
// Work in metres, before skinning, so seams on the skin and fabric move
// together. Joint positions and skin weights stay in animation space.
import * as THREE from 'three';
import { BONE_INDEX as joints } from './rig.js';

const smooth=(low,high,x)=>THREE.MathUtils.smoothstep(x,low,high);
const bell=t=>Math.exp(-t*t);

// Work in the bind pose. Sleeves can be closer to the centre than the
// side seam, so use the rig to leave the arms and their swing alone.
const arms = new Set([joints.upperarmL,joints.upperarmR,joints.forearmL,joints.forearmR]);
const pelvis = new Set([joints.hips,joints.spine1,joints.thighL,joints.thighR]);
function torsoWeight(indices,weights,i) {
  let arm = 0;
  for(let j=0;j<4;j++) {
    if (arms.has(indices.getComponent(i,j))) arm+=weights.getComponent(i,j);
  }
  return 1-smooth(.20,.93,arm);
}

// Carry the hip taper up into the waistband and down into the thighs.
// Use the same contour on the separate skirt, dress and hanbok panels.
export function widthTaper(y) {
  const hip=.068*smooth(.67,.865,y)*(1-smooth(.93,1.09,y));
  const waist=smooth(.99,1.11,y);
  const ribs=smooth(1.145,1.32,y);
  return hip+waist*(.125-.037*ribs)*(1-smooth(1.345,1.47,y));
}

export function depthTaper(y) {
  return .062*smooth(.99,1.11,y)*(1-smooth(1.15,1.30,y));
}

function lateral(x,y,z,torso) {
  const reach=smooth(1.19,1.36,y)*(1-smooth(1.46,1.52,y));
  const side=Math.abs(x);
  // Round the front panels out toward the armholes. Fade to zero at the
  // centre seam, the back and the sleeves, keeping the ribcage narrow.
  const curve=torso*smooth(.012,.078,z)*smooth(1.215,1.305,y)
    *(1-smooth(1.315,1.41,y))*(1-smooth(.104,.17,side));
  return x*(1-.041*reach*smooth(.063,.163,side)-torso*widthTaper(y)+.165*curve);
}

// Move the high centre fold of the starter top down and toward the sides.
// The jacket has a deeper inset under the old zip, handled separately.
function front(x,y,z,sleeved,torso) {
  // Take most of the depth from the midriff, preserving the curve of
  // the bust and the position of the necklace on the sternum.
  z-=(z+.006)*depthTaper(y)*torso;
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
  // Ease the forward peak back as its volume moves toward either side.
  return z+weight*(shift-.0045*torso*profile*bell((side-.054)/.039));
}

// Once per female base, shared by subsequent clothing changes. The local
// inverse transpose keeps the authored normals, including those at UV seams
// and eyelids. Recomputing normals on the full body would discard them.
export function fitFemaleBase(geometry,sleeved) {
  const {position:p,normal:n,skinIndex,skinWeight}=geometry.attributes;
  const e=.0002;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<=.67 || y>=1.52) continue;
    // Hands and cuffs hang at the same height as the pelvis.
    if(y<1.09 && !pelvis.has(skinIndex.getX(i))) continue;
    const torso=torsoWeight(skinIndex,skinWeight,i);
    const dx=lateral(x,y,z,torso),dz=front(x,y,z,sleeved,torso);
    if(dx===x && dz===z) continue;
    const xx=(lateral(x+e,y,z,torso)-dx)/e, xy=(lateral(x,y+e,z,torso)-dx)/e;
    const xz=(lateral(x,y,z+e,torso)-dx)/e;
    const zx=(front(x+e,y,z,sleeved,torso)-dz)/e, zy=(front(x,y+e,z,sleeved,torso)-dz)/e;
    const zz=(front(x,y,z+e,sleeved,torso)-dz)/e;
    // Lateral movement depends on depth, so solve both axes together.
    const det=xx*zz-xz*zx;
    const nx=(zz*n.getX(i)-zx*n.getZ(i))/det;
    const nz=(xx*n.getZ(i)-xz*n.getX(i))/det;
    const ny=n.getY(i)-xy*nx-zy*nz;
    const length=Math.hypot(nx,ny,nz)||1;
    n.setXYZ(i,nx/length,ny/length,nz/length);
    p.setXYZ(i,dx,y,dz);
  }
}
