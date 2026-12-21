// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Character rest-frame conventions from ./rig.js. Original terminal hat fittings.
import * as THREE from 'three';
import {HAT_CENTRE, fitHatVariant} from '../shopping/hat-model.js';

// Only download the cap when it is used. Keep an unmodified source to fit
// the two avatars independently of shop previews or subsequent purchases.
let pattern;
export function loadHat() {
  return pattern ??= import('../shopping/product-view.js')
    .then(({productModel}) => productModel({shape:'hat'}))
    .then(({model}) => model)
    .catch(error => {
      pattern = null;
      console.warn('[character] hat',error);
      return null;
    });
}

// The skull sits farther back under the long hairstyle. Measurements in
// bind space, with the sweatband just above the eyebrows.
function fit(female) {
  return female
    ? {y:1.69,z:-.018,rx:.094,rz:.115,h:1.04}
    : {y:1.692,z:-.009,rx:.082,rz:.099,h:.99};
}

export function hat(add, color, shape, female, _outer, trim, pattern) {
  const {rx,rz,h,y,z}=fit(female);
  const model=fitHatVariant(pattern.clone(),shape);
  model.traverse(part=>{
    if(!part.isMesh)return;
    const geo=part.geometry.clone();
    geo.deleteAttribute('uv');
    geo.translate(0,0,-HAT_CENTRE).scale(rx/.096,h,rz/.08736);
    geo.rotateX(shape==='bucket'?-.09:female?-.054:.005).translate(0,y,z).scale(1000,1000,1000);
    add(geo,(part.material.name==='denim'?trim:color) ?? part.material.color);
  });
}

const hairstyles = new WeakMap();
const smooth = THREE.MathUtils.smoothstep;
// Tuck just the hair under the crown in bind space. The lengths below
// the ears and all skin weights stay intact. Recover untouched positions
// when taking the hat off, even after switching jackets or detail levels.
export function tuckHair(levels, shape, female) {
  const {y,z,rx,rz}=fit(female);
  for(const {meshes:{hair}} of levels) {
    if(!hair) continue;
    const geo=hair.geometry, p=geo.attributes.position;
    let saved=hairstyles.get(geo);
    if(!saved) {
      if(!shape) continue;
      saved={source:p.clone()};
      hairstyles.set(geo,saved);
    }
    if(saved.shape===shape) continue;
    saved.shape=shape;
    const src=saved.source;
    p.copyArray(src.array);
    if(shape) for(let i=0;i<p.count;i++) {
      const v=src.getY(i)-y;
      if(v<-.047)continue;
      const tuck=smooth(v,-.047,0);
      const squash=shape==='sunvisor'?0:tuck*smooth(v,.008,.11);
      const band=shape==='sunvisor'?tuck*(1-smooth(v,.045,.08)):tuck;
      const r=Math.hypot(src.getX(i)/rx,(src.getZ(i)-z)/rz);
      const scale=1-band*Math.max(.045,1-.963/r)-.215*squash;
      p.setXYZ(i,src.getX(i)*scale,src.getY(i)-.028*squash,z+(src.getZ(i)-z)*scale);
    }
    p.needsUpdate=true;
  }
}
