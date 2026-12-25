// Scoped to one caller. The shared engine, all other K.detail calls, and the
// store's GLB sources retain their original visibility and distance rules.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';

function viewedThrough(K,name,front,t,throughWindow){
  const [x0,z0]=P(front,t),c=Math.cos(R),s=Math.sin(R);
  let original;
  const visibleFrom=(x,y,z)=>{
    if(original?.(x,y,z))return true;
    if(y<5.18||y>8.18)return false;
    const u=(x-x0)*c-(z-z0)*s,d=-(x-x0)*s-(z-z0)*c;
    return throughWindow(u,d,y-5);
  };
  const kit=Object.create(K);
  kit.detail=(opts,install)=>{
    if(opts.name!==name||typeof opts.visibleFrom!=='function')return K.detail(opts,install);
    original=opts.visibleFrom;
    return K.detail({...opts,visibleFrom},install);
  };
  return {kit,visibleFrom};
}

export function coffeeWindow(K,front,t){
  return viewedThrough(K,'하프커피 FP212',front,t,(u,d)=>{
    // Looking in through the glazed side from the far end of the long table,
    // or obliquely through the smaller opposite entrance. Keep excluding
    // observers facing the solid rear of the service bar.
    return d>-.24&&d<10.12&&((u>5.833&&u<22.31)||(u< -5.87&&u> -17.831));
  });
}

export function teaWindow(K,front,t){
  return viewedThrough(K,'담꽃',front,t,(u,d,h)=>{
    // FP204's clear opening is 4.86 m long behind the tea counter. The
    // projection widens toward the long table and the west lounge.
    const beyond=d-3.4,spread=Math.min(6.1,Math.max(0,beyond)*.84);
    return beyond>-.065&&beyond<12.64&&h>1.02&&h<2.915&&
      u> -3.32-spread&&u<1.625+spread;
  });
}

