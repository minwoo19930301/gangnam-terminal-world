// Adapted from GTA-Times-Square by Patrick Sun (MIT)
import * as THREE from 'three';
import { fitFemaleBase, widthTaper, depthTaper } from './female-fit.js';
import { fitShoes } from './footwear.js';
import { hook } from './hero-mat.js';
import { shortSleeves } from './fabrics.js';
import { BONE_INDEX as joints } from './rig.js';
import { usesJacket, fullLength } from '../shopping/wardrobe.js';

const bell = t => Math.exp(-t*t);
const smooth = THREE.MathUtils.smoothstep;
const tileAt = (uv,i) => Math.floor(uv.getX(i)*4) + 4*Math.floor((1-uv.getY(i))*3);
const denim = tile => tile === 1 || tile === 11;
const armBones = new Set([joints.forearmL,joints.forearmR,joints.upperarmL,joints.upperarmR]);

// The sewn, continuous jacket body also forms the foundation for shirts.
// The zip, pocket welts and leather collar are separate islands. Weld only
// for connectivity, leaving the original UV seams and normals untouched.
function panels(geo) {
  const p = geo.attributes.position, ref = new Map(), parent = [];
  const root = i => parent[i] === i ? i : (parent[i] = root(parent[i]));
  for (let i=0; i<p.count; i++) {
    const point = p.getX(i)+'/'+p.getY(i)+'/'+p.getZ(i);
    if (!ref.has(point)) ref.set(point,i);
    parent.push(ref.get(point));
  }
  const indices = geo.index.array;
  for (let f=0; f<indices.length; f+=3) {
    const a = root(indices[f]);
    parent[root(indices[f+1])] = parent[root(indices[f+2])] = a;
  }
  const counts = new Map();
  for (const i of indices) counts.set(root(i),(counts.get(root(i)) ?? 0)+1);
  const shell = [...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a))[0];
  return parent.map((_,i)=>root(i) === shell);
}

function skirtHem(shape) {
  return shape==='hanbok' ? .18 : shape==='dress' ? .42 : .235;
}
function thighBlend(x,y) {
  return [1-smooth(y,.78,.965),smooth(x,-.05,.05)];
}
// Form the limbs from the same weighted rings as the original sleeves
// and jeans. Keep their bone weights, including the elbow and knee blends.
function tailor(base,look,panel) {
  const geo = base.clone(), {position:p, uv, skinIndex, skinWeight} = geo.attributes;
  const top = look.jacketShape, bottom = look.bottomShape;
  const short = shortSleeves(top), shorts = bottom === 'bermudas';
  const skirt = bottom === 'skirt' || fullLength(top);
  // The jacket pattern has an inset jersey under a V-shaped opening.
  // Close the insert on the pullovers, matching the surrounding weave.
  const closed=look.female && panel && !['jacket','coat','cardigan'].includes(top);
  const retained = [], tri = geo.index.array;
  for (let f=0; f<tri.length; f+=3) {
    const i = tri[f], tile = tileAt(uv,i);
    if (denim(tile)) {
      if ((shorts || skirt || bottom==='trousers') && tile===11) continue;
      // Remove hidden leg rings above the hem. Otherwise the shins
      // can show through the pleats on the trailing foot in a sprint.
      if (skirt && Math.min(p.getY(i),p.getY(tri[f+1]),p.getY(tri[f+2]))>skirtHem(top)+.095) continue;
    } else if (panel && !panel[i]) continue;
    retained.push(i,tri[f+1],tri[f+2]);
  }
  geo.setIndex(retained);
  for (let i=0; i<p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sign = Math.sign(x);
    if (denim(tileAt(uv,i))) {
      if (skirt || (shorts && y<.57)) {
        const cx = .102-.015*Math.min(1,y/.845)-.020*bell((y-.945)/.097);
        const cz = -.005-.013*bell((y-.875)/.072)-.018*bell((y-.32)/.18)+.01*bell((y-.755)/.08);
        const r = .026+.022*bell((y-.354)/.103)+.015*smooth(y,.394,.53)+.018*smooth(y,.52,.81);
        const a = Math.atan2((x*sign-cx)*1.22,z-cz);
        // Tuck the ankle inside the sock without changing the knee pivot.
        const ankle = 1-smooth(y,.148,.21);
        const scale = r*(1-.24*ankle);
        p.setXYZ(i,sign*(cx+scale*Math.sin(a)),y,cz-.006*ankle+1.18*scale*Math.cos(a));
      } else if (shorts && y<.819) {
        // The bermuda sample has two roomy, straight hems at knee height.
        const width=1+.24*(1-smooth(y,.584,.819));
        p.setXYZ(i,(x-.092*sign)*width+.092*sign,y,z*width);
      } else if (bottom==='trousers' && y<.817) {
        // Recut the denim rings into a pressed, uninterrupted trouser leg.
        // Recover the old angle around each knee, keeping animation weights.
        const cx=.102-.015*y/.845-.020*bell((y-.945)/.097);
        const cz=-.005-.013*bell((y-.875)/.072)-.018*bell((y-.32)/.18)+.01*bell((y-.755)/.08);
        const a=Math.atan2((Math.abs(x)-cx)*1.22,z-cz);
        const waist=smooth(y,.65,.817), leg=smooth(y,.114,.772);
        const centre=.1-.012*leg, width=.093-.011*leg;
        const fold=.006*Math.pow(Math.abs(Math.cos(a)),18);
        const px=sign*(centre+width*Math.sin(a));
        const pz=-.012+.01*leg+(.081+.014*leg+fold)*Math.cos(a);
        p.setXYZ(i,px+(x-px)*waist,y,pz+(z-pz)*waist);
      } else if (look.shoesShape === 'ankleboot' && y < .28) {
        const taper = 1-smooth(y,.186,.28);
        p.setXYZ(i,x-.35*taper*(x-.101*sign),y,z-.31*taper*(z+.012));
      } else if (top === 'coat' && y > .60) {
        const tuck=smooth(y,.60,.85);
        p.setXYZ(i,x*(1-.14*tuck),y,z*(1-.1*tuck));
      }
      continue;
    }
    if (closed && panel[i]) {
      if (tileAt(uv,i)===3) uv.setX(i,uv.getX(i)-.75);
      if (Math.abs(x)<.0001 && z>.05 && y>1.16) {
        const drop=.016*Math.pow((y-1.159)/.33,.42)*(1-smooth(y,1.46,1.49));
        p.setZ(i,z+drop);
      }
    }
    let arm = 0;
    for (let j=0; j<4; j++) {
      if (armBones.has(skinIndex.getComponent(i,j))) arm += skinWeight.getComponent(i,j);
    }
    // Tuck the waist into the skirt yoke. The coat falls outside it.
    if (skirt && top!=='coat' && arm<.3 && y<1.1) {
      const tuck=1-.17*(1-smooth(y,1.02,1.10));
      p.setXYZ(i,x*tuck,y,z*tuck);
    } else if (short && y<1.24 && arm>.7) {
      const t = (y-.895)/.55;
      const cx = .228-.027*t+.005*Math.sin(t*Math.PI);
      const cz = -.026*Math.sin(t*2.16)-.005*bell((y-1.152)/.048);
      const a = Math.atan2((x*sign-cx)*1.18,z-cz);
      const r = (.021+.018*smooth(y,.91,1.075)-.004*bell((y-1.153)/.04)+.005*smooth(y,1.17,1.21))
        * (look.female ? .94 : 1);
      p.setXYZ(i,sign*(cx+r*Math.sin(a)),y,cz+1.21*r*Math.cos(a));
    } else if (top==='vest' && z>.04 && y>1.28) {
      const neck=bell(x/.05)*smooth(y,1.29,1.382);
      p.setY(i,y-.049*neck);
    } else if (top==='blouse' && arm>.7) {
      const fullness=.34*bell((y-1.086)/.10);
      p.setXYZ(i,x+fullness*(x-sign*.223),y,z+fullness*(z+.024));
    } else if (top === 'puffer') {
      const puff = (.012+.017*Math.sin((y+.017*Math.cos(x*13))*Math.PI*12)**2)
        * smooth(y,.935,1.006)*(1-smooth(y,1.385,1.5));
      const mid = arm>.7 ? sign*.219 : 0;
      p.setXYZ(i,x+puff*(x-mid)/(arm>.7 ? .066 : .19),y,z+puff*z/(arm>.7 ? .075 : .124));
    } else if (top === 'coat' && arm < .3) {
      const hem = 1-smooth(y,.939,1.159);
      const height=y-.285*hem;
      const width=1+hem*(look.female ? (skirt ? .32 : .22) : (skirt ? .49 : .33));
      p.setXYZ(i,x*width,height,z*(1+(skirt ? .68 : .30)*hem));
      if (height<.955) {
        const [leg,left]=thighBlend(x*width,height);
        skinIndex.setXYZW(i,joints.hips,joints.thighL,joints.thighR,0);
        skinWeight.setXYZW(i,1-leg,left*leg,(1-left)*leg,0);
      }
    }
  }
  geo.computeVertexNormals();
  if (closed) {
    const points=new Map(), n=geo.attributes.normal, sum=new THREE.Vector3();
    for (let i=0;i<p.count;i++) {
      if (!panel[i] || p.getY(i)<1.158 || Math.abs(p.getX(i))>.065 || p.getZ(i)<.05) continue;
      const key=p.getX(i)+'/'+p.getY(i)+'/'+p.getZ(i);
      if (!points.has(key)) points.set(key,[]);
      points.get(key).push(i);
    }
    for (const group of points.values()) {
      sum.set(0,0,0);
      for (const i of group) sum.add(new THREE.Vector3().fromBufferAttribute(n,i));
      sum.normalize();
      for (const i of group) n.setXYZ(i,sum.x,sum.y,sum.z);
    }
  }
  return geo;
}

// Horizontal cross-sections in bind space. Weights along the flared hem
// transfer gradually to the nearest leg so it follows the stride.
function drape(shape, look, segments) {
  const hood = shape==='hoodie', long = shape==='hanbok', pleated = shape==='skirt';
  const wide = look.female ? .199 : .181;
  const hem = skirtHem(shape);
  const flare = long ? .161 : pleated ? .114 : .084;
  const base = new THREE.Color(pleated ? look.bottomColor : look.jacketColor);
  const trim = new THREE.Color(pleated ? look.bottomTrim : look.jacketTrim);
  const rings = hood ? [
    [1.497,.100,.067,-.056], [1.521,.119,.083,-.077],
    [1.47,.142,.081,-.090], [1.408,.145,.052,-.123],
    [1.357,.118,.044,-.137], [1.314,.06,.024,-.149], [1.304,.005,.003,-.141],
  ] : [
    [long ? 1.22 : 1.049,long ? .169 : wide-.015,.127,-.006],
    [long ? 1.177 : 1.012,long ? .172 : wide-.01,long ? .13 : .141,-.006],
    [long ? 1.159 : 1.007,long ? .176 : wide,long ? .134 : .143,-.008],
    [.948,wide+.003,.149,-.011],
    [.882,wide+.006,.161,-.011], [.848,wide+.009,.166,-.009], [.775,wide+.012,.174,-.009],
    [.656,wide+.23*flare,.182,-.005],
    [.556,wide+.42*flare,.19,-.003],
    [.495,wide+.56*flare,.197,0],
    [.453,wide+.67*flare,.207,0],
    [(.453+hem)/2,wide+.82*flare,.22,0],
    [hem+.016,wide+flare,.234,0],
    [hem,wide+flare,.234,0],
  ];
  // Bring the waist seam in to meet the tucked top. Blend into the
  // original hip and hem rings without narrowing the leg opening.
  if (look.female && !hood && !long) {
    const ease = look.jacketShape==='puffer' ? .018 : usesJacket(look) ? .006 : 0;
    rings[0]=[1.049,.147+ease,.108+ease,-.006];
    rings[1]=[1.012,.166+ease,.121+ease,-.006];
    rings[2]=[1.007,.171+ease,.126+ease,-.008];
  }
  if (pleated && look.jacketShape==='coat') {
    // Cut the hidden part above the hips and tuck the rest under the coat.
    rings.splice(0,7,[.798,.13,.076,0],[.731,.151,.109,0]);
  }
  const fitted = look.female && !hood;
  const pos=[], colours=[], bones=[], weights=[], idx=[];
  rings.forEach(([y,w,d,cz],j) => {
    const width = fitted ? w*(1-widthTaper(y)) : w;
    const depth = fitted ? d*(1-depthTaper(y)) : d;
    for (let i=0;i<segments;i++) {
      const a=2*Math.PI*i/segments, side=Math.sin(a);
      const t=1-smooth(y,hem,1.029), ripple=Math.cos(a*(pleated ? 16 : 12)+.38*t);
      // The fitted waistband stays smooth above the first row of pleats.
      const fold=hood ? .003*Math.cos(a*5) : fitted && j<2 ? 0 :
        (pleated ? .003+.018*t : t*.014)*ripple;
      pos.push((width+fold)*side,y,cz+(depth+fold)*Math.cos(a));
      const shade = j===rings.length-1 || (long && j<2) ? .66 : .95+(pleated ? .18 : .06)*ripple;
      const c = pleated && y>1.01 ? trim : base;
      const seam = shape==='dress' && j>=2 && j<rings.length-1 &&
        Math.cos(a)>0 && (Math.abs(side-.5)<.024 || Math.abs(side+.5)<.024 ||
        Math.abs(Math.abs(side)-.204)<.024);
      const dye = seam ? base.clone().lerp(trim,.18) : c;
      colours.push(shade*dye.r,shade*dye.g,shade*dye.b);
      if (hood) {
        bones.push(joints.spine3,joints.neck,0,0);
        weights.push(.94,.06,0,0);
      } else {
        const [leg,left]=thighBlend(w*side,y);
        // Ease the hem across both knees. Copying every degree of the
        // rear shin's bend kicks the centre pleats up when sprinting.
        if (y<.54) {
          const shin=.79*(1-smooth(y,.26,.54));
          bones.push(joints.thighL,joints.thighR,joints.shinL,joints.shinR);
          weights.push(left*(1-shin),(1-left)*(1-shin),left*shin,(1-left)*shin);
        } else {
          bones.push(joints.hips,joints.thighL,joints.thighR,0);
          weights.push(1-leg,left*leg,(1-left)*leg,0);
        }
      }
      if (!j) continue;
      const k=j*segments+i, next=j*segments+(i+1)%segments;
      idx.push(k,next,k-segments,next,next-segments,k-segments);
    }
  });
  const geo=new THREE.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(bones,4));
  geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  geo.computeVertexNormals();
  return geo;
}

export function fitClothes(levels,skeleton,fade,breath) {
  const shoes=fitShoes(levels,skeleton,fade,breath);
  const parts=levels.map(({g,meshes:{cloth}})=>({g,cloth,base:cloth.geometry}));
  const fabric = hook(new THREE.MeshStandardMaterial({
    side:THREE.DoubleSide, roughness:.83, vertexColors:true,
  }),'cloth',{key:'drape',fade,breath,surface:`
    // Vertical fabric folds continue to the hem without trouser knee creases.
    diffuseColor.rgb *= 1.+.08*grain(vFigureRest.xy*260.);
  `});
  let last;
  return look => {
    if (look.female && last===undefined) {
      for (const {meshes:{body,cloth}} of levels) {
        fitFemaleBase(body.geometry,false);
        fitFemaleBase(cloth.geometry,usesJacket(look));
      }
    }
    shoes(look);
    const top=look.jacketShape, bottom=look.bottomShape;
    const skirt=fullLength(top) ? top : bottom==='skirt' ? bottom : null;
    const shapes=[skirt,top==='hoodie' ? top : null].filter(Boolean);
    const plain=usesJacket(look) && top;
    const boots=look.shoesShape==='ankleboot';
    const changed=plain || skirt || boots || top==='vest' || ['bermudas','trousers'].includes(bottom);
    const key=[top,bottom,boots,look.jacketColor,look.bottomColor,look.bottomTrim].join('/');
    if (last===key) return;
    last=key;
    for (const [li,part] of parts.entries()) {
      const {g,cloth,base}=part;
      if (cloth.geometry!==base) cloth.geometry.dispose();
      if (plain) part.panels ??= panels(base);
      cloth.geometry=changed ? tailor(base,look,plain ? part.panels : null) : base;
      for (const mesh of part.layers ?? []) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
      }
      part.layers=shapes.map(shape=>{
        const geo=drape(shape,look,[96,64,48][li]);
        const mesh=new THREE.SkinnedMesh(geo,fabric);
        mesh.name='hero_'+shape;
        mesh.bind(skeleton,new THREE.Matrix4());
        mesh.frustumCulled=false;
        mesh.castShadow=mesh.receiveShadow=true;
        g.add(mesh);
        return mesh;
      });
    }
  };
}
