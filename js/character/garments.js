// Adapted from GTA-Times-Square by Patrick Sun (MIT)
import * as THREE from 'three';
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

function thighBlend(x,y) {
  return [1-smooth(y,.78,.965),smooth(x,-.05,.05)];
}
// Form the limbs from the same weighted rings as the original sleeves
// and jeans. Keep their bone weights, including the elbow and knee blends.
function tailor(base,look,plain,panel) {
  const geo = base.clone(), {position:p, uv, skinIndex, skinWeight} = geo.attributes;
  const top = look.jacketShape, bottom = look.bottomShape;
  const short = shortSleeves(top), shorts = bottom === 'bermudas';
  const skirt = bottom === 'skirt' || fullLength(top);
  const retained = [], tri = geo.index.array;
  for (let f=0; f<tri.length; f+=3) {
    const i = tri[f], tile = tileAt(uv,i);
    if (denim(tile)) {
      if ((shorts || skirt) && tile===11) continue;
    } else if (plain && !panel[i]) continue;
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
      } else if (look.shoesShape === 'ankleboot' && y < .28) {
        const taper = 1-smooth(y,.186,.28);
        p.setXYZ(i,x-.35*taper*(x-.101*sign),y,z-.31*taper*(z+.012));
      } else if (top === 'coat' && y > .60) {
        const tuck=smooth(y,.60,.85);
        p.setXYZ(i,x*(1-.14*tuck),y,z*(1-.1*tuck));
      } else if (bottom === 'trousers' && y < .78) {
        p.setX(i,x+(x-.097*sign)*.14*(1-smooth(y,.3,.78)));
      }
      continue;
    }
    let arm = 0;
    for (let j=0; j<4; j++) {
      if (armBones.has(skinIndex.getComponent(i,j))) arm += skinWeight.getComponent(i,j);
    }
    if (short && y<1.24 && arm>.7) {
      const t = (y-.895)/.55;
      const cx = .228-.027*t+.005*Math.sin(t*Math.PI);
      const cz = -.026*Math.sin(t*2.16)-.005*bell((y-1.152)/.048);
      const a = Math.atan2((x*sign-cx)*1.18,z-cz);
      const r = (.021+.018*smooth(y,.91,1.075)-.004*bell((y-1.153)/.04)+.005*smooth(y,1.17,1.21))
        * (look.female ? .94 : 1);
      p.setXYZ(i,sign*(cx+r*Math.sin(a)),y,cz+1.21*r*Math.cos(a));
    } else if (top === 'puffer') {
      const puff = (.011+.012*Math.sin((y+.026*Math.cos(x*13))*Math.PI*10)**2)
        * smooth(y,.935,1.006)*(1-smooth(y,1.385,1.5));
      const mid = arm>.7 ? sign*.219 : 0;
      p.setXYZ(i,x+puff*(x-mid)/(arm>.7 ? .066 : .19),y,z+puff*z/(arm>.7 ? .075 : .124));
    } else if (top === 'coat' && arm < .3) {
      const hem = 1-smooth(y,.939,1.159);
      const height=y-.285*hem;
      p.setXYZ(i,x*(1+.33*hem),height,z*(1+.30*hem));
      if (height<.955) {
        const [leg,left]=thighBlend(x,height);
        skinIndex.setXYZW(i,joints.hips,joints.thighL,joints.thighR,0);
        skinWeight.setXYZW(i,1-leg,left*leg,(1-left)*leg,0);
      }
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// Horizontal cross-sections in bind space. Weights along the flared hem
// transfer gradually to the nearest leg so it follows the stride.
function drape(shape, female, segments) {
  const hood = shape==='hoodie', long = shape==='hanbok';
  const wide = female ? .216 : .191;
  const hem = long ? .18 : shape==='dress' ? .462 : .578;
  const rings = hood ? [
    [1.497,.100,.067,-.056], [1.521,.119,.083,-.077],
    [1.47,.142,.081,-.090], [1.408,.145,.052,-.123],
    [1.357,.118,.044,-.137], [1.314,.06,.024,-.149], [1.304,.005,.003,-.141],
  ] : [
    [long ? 1.22 : 1.029,.147,.103,0],
    [long ? 1.177 : .988,long ? .172 : wide-.01,long ? .13 : .141,-.006],
    [long ? 1.159 : .956,long ? .176 : wide,long ? .134 : .145,-.008],
    [.882,wide+.006,.161,-.011], [.848,wide+.009,.166,-.009], [.775,wide+.012,.174,-.009],
    [(hem+.775)/2,wide+(long ? .078 : .025),long ? .228 : .184,0],
    [hem+.014,wide+(long ? .153 : .048),long ? .247 : .183,0],
    [hem,wide+(long ? .155 : .049),long ? .249 : .185,0],
  ];
  const pos=[], colours=[], bones=[], weights=[], idx=[];
  rings.forEach(([y,w,d,cz],j) => {
    for (let i=0;i<segments;i++) {
      const a=2*Math.PI*i/segments, side=Math.sin(a);
      const t=1-smooth(y,hem,.96), ripple=Math.cos(a*12+.38*t);
      const fold=hood ? .003*Math.cos(a*5) : t*.015*ripple;
      pos.push((w+fold)*side,y,cz+(d+fold)*Math.cos(a));
      const shade = j===rings.length-1 || (long && j<2) ? .58 : .94+.06*ripple;
      colours.push(shade,shade,shade);
      if (hood) {
        bones.push(joints.spine3,joints.neck,0,0);
        weights.push(.94,.06,0,0);
      } else {
        const [leg,left]=thighBlend(w*side,y);
        // A long hem reaches below the knees. Follow both shins as they bend.
        if (y<.5) {
          const shin=1-smooth(y,.30,.50);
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
  }),'cloth',{key:'drape',fade,breath,surface:'fabricDetail(diffuseColor.rgb,normal);'});
  let last;
  return look => {
    shoes(look);
    const top=look.jacketShape, bottom=look.bottomShape;
    const skirt=fullLength(top) ? top : bottom==='skirt' ? bottom : null;
    const shapes=[skirt,top==='hoodie' ? top : null].filter(Boolean);
    const plain=usesJacket(look) && top && !['jacket','coat','puffer'].includes(top);
    const boots=look.shoesShape==='ankleboot';
    const changed=plain || skirt || boots || ['coat','puffer'].includes(top) || ['bermudas','trousers'].includes(bottom);
    const key=[top,bottom,boots,look.jacketColor,look.bottomColor].join('/');
    if (last===key) return;
    last=key;
    for (const [li,part] of parts.entries()) {
      const {g,cloth,base}=part;
      if (cloth.geometry!==base) cloth.geometry.dispose();
      if (plain) part.panels ??= panels(base);
      cloth.geometry=changed ? tailor(base,look,plain,part.panels) : base;
      for (const mesh of part.layers ?? []) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
      }
      part.layers=shapes.map(shape=>{
        const geo=drape(shape,look.female,[72,48,24][li]);
        const tint=new THREE.Color(shape==='skirt' ? look.bottomColor : look.jacketColor);
        const col=geo.attributes.color;
        for(let i=0;i<col.count;i++) {
          const v=col.getX(i);
          col.setXYZ(i,tint.r*v,tint.g*v,tint.b*v);
        }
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
