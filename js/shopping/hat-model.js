import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Use the crown centre of shopping-goods/hat.glb as the fitting anchor.
// The exported model is centred on the whole cap, including the peak.
export const HAT_CENTRE = -.03256;
const variants = new Map();

// Metres, +Z towards the customer. Both the shop and the player reuse
// these cuts and the two fabric materials of the six-panel cap.
function cut(shape,parts) {
  const visor = shape === 'sunvisor';
  function profile(...rings) {
    return new THREE.LatheGeometry(rings.map(([r,h])=>new THREE.Vector2(r,h)),56)
      .scale(1,1,.91).translate(0,0,HAT_CENTRE);
  }
  function seam(r,y) {
    return new THREE.TorusGeometry(r,.00095,6,56)
      .rotateX(Math.PI/2).scale(1,1,.91).translate(0,y,HAT_CENTRE);
  }
  const fabric = [], trim = [];
  if (shape==='hat') {
    // Keep the Blender crown, peak and button. Bring the seams that
    // were embedded under the crown to the outside of the six panels.
    const cap=parts.find(part=>part.material.name==='navy').geometry.clone();
    const p=cap.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), d=p.getZ(i)-HAT_CENTRE;
      if(y>.017 || Math.abs(y-.005)<.0001)continue;
      p.setY(i,.012 + (y-.008)*.55 - 1.37*x*x - .12*(d-.08));
    }
    cap.computeVertexNormals();
    const rings=[[.095,.005],[.096,.030],[.087,.064],[.063,.086],[.019,.099],[.002,.101]];
    for(let i=0;i<6;i++) {
      const a=Math.PI*i/3;
      const line=new THREE.CurvePath();
      const points=rings.map(([r,h])=>new THREE.Vector3(r*Math.cos(a),h,HAT_CENTRE+.91*r*Math.sin(a)));
      for(let j=1;j<points.length;j++)line.add(new THREE.LineCurve3(points[j-1],points[j]));
      trim.push(new THREE.TubeGeometry(line,32,.0009,5));
    }
    trim.push(seam(.0952,.009));
    return {navy:cap,denim:mergeGeometries(trim)};
  }
  if (visor) {
    // Open above and below the sweatband. Bend both faces of the peak.
    fabric.push(profile([.092,.005],[.096,.005],[.096,.009],[.095,.036],
      [.094,.039],[.091,.039],[.092,.006],[.092,.005]));
    trim.push(seam(.096,.011),seam(.095,.035));
    const peak = new THREE.SphereGeometry(1,48,14).scale(.084,.0037,.066);
    const p = peak.attributes.position;
    for(let i=0; i<p.count; i++) {
      const x=p.getX(i), z=p.getZ(i);
      p.setY(i,p.getY(i)-1.28*x*x-.09*z);
    }
    peak.computeVertexNormals();
    fabric.push(peak.translate(0,.014,.055));
  } else {
    // Flat crown, ribbon and an all-around downturned brim.
    fabric.push(profile([.15,-.018],[.148,-.014],[.123,-.002],[.098,.005],
      [.096,.008],[.089,.081],[.087,.087],[.082,.091],[.068,.094],[0,.095]));
    trim.push(profile([.097,.011],[.096,.025]), seam(.136,-.008),seam(.144,-.012));
  }
  return {navy:mergeGeometries(fabric),denim:mergeGeometries(trim)};
}

export function fitHatParts(parts, shape = 'hat') {
  if (!variants.has(shape)) variants.set(shape,cut(shape,parts));
  const geometry = variants.get(shape);
  for (const part of parts) part.geometry=geometry[part.material.name];
}

export function fitHatVariant(model, shape) {
  const parts=[];
  model.traverse(part=>{ if (part.isMesh) parts.push(part); });
  fitHatParts(parts,shape);
  return model;
}
