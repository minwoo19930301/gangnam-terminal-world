// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Player skeleton conventions from ./rig.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The product previews include display stands, cases and pairs of loose
// pieces. Fit just the wearable parts to the player, in millimetres in
// the rest frame (+X left, +Y up, +Z forward). One mesh per occupied slot.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hat, tuckHair } from './headwear.js';
import { REST } from './rig.js';
import { frontSampler } from './facings.js';
import { hook } from './hero-mat.js';
import { usesJacket } from '../shopping/wardrobe.js';

const tau = 2 * Math.PI;
const pearl = 0xfff6e4, diamond = 0xdff8ff, ink = 0x182538;
const vector = p => new THREE.Vector3(...p);
function tube(points, r, closed = false, steps = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map(vector), closed);
  return new THREE.TubeGeometry(curve, steps, r, 5, closed);
}
const bead = (r, x, y, z) => new THREE.SphereGeometry(r, 9, 6).translate(x,y,z);
const hoop = (r, thickness) => new THREE.TorusGeometry(r, thickness, 6, 24);
const stone = (r, x, y, z) => new THREE.IcosahedronGeometry(r).translate(x,y,z);

// Scan the fitted neckline, including lapels and pockets. The pendant
// and the short links beside it share a plane tangent to the garment.
function necklace(add,color,shape,female,jacket,trim,pattern,cloth) {
  const sample=frontSampler(cloth);
  const depth=(x,y)=>1000*(sample(x*.001,y*.001)?.z??0)+8;
  const front=Math.max(depth(0,1350),depth(0,1330),depth(-7,1337),depth(7,1337));
  const collar=jacket ? 77 : 67;
  const arc=s=>{
    const points=[[12,1357,front-3],[24,1367,front-9],[37,1384,front-13],
      [48,1404,front-22],[56,1427,front-31],[60,1449,front-51],
      [62,1466,front-57],[63,1481,front-66],[65,1494,front-81]];
    return points.map(([x,y,z])=>[x*s,y,Math.max(z,depth(x*s,y))]).concat([
      [collar*s,jacket?1505:1497,40],[collar*s,jacket?1514:1507,-12],
      [(collar-9)*s,1514,-64],[33*s,1508,-91]]);
  };
  const points=[[0,1350,front],...arc(1),[0,1506,-99],...arc(-1).reverse()];
  add(tube(points,1.38,true,82),color);
  add(hoop(3.3,1.1).translate(0,1347,front+1),color);
  if (shape==='ballpendant') {
    add(bead(8,0,1337,front+5),color);
  } else {
    add(hoop(8.1,1.7).scale(1,1.2,1).translate(0,1334,front+3),color);
    add(stone(8,0,0,0).scale(1,1.2,1).translate(0,1334,front+4),0x45cfbf);
  }
}

function earrings(add, color, shape, female) {
  for (const sign of [-1,1]) {
    const x = sign * (female ? 70 : 68), y = 1621, z = female ? -7 : -16;
    add(bead(3.8,x,y,z),color);
    if (shape === 'piercingstuds') {
      for (let i=0; i<5; i++) {
        const a = tau*i/5;
        add(stone(2.3,x+4*Math.cos(a),y+4*Math.sin(a),z+1),pearl);
      }
    } else {
      add(hoop(2.7,1).translate(x,y-5,z),color);
      add(hoop(7.1,1.3).rotateY(sign*.4).translate(x,y-14,z),color);
      add(bead(4.6,x,y-14,z),pearl);
    }
  }
}

function glasses(add, color, shape, female) {
  const z = female ? 102 : 97;
  const shades = shape === 'sunglasses';
  for (const s of [-1,1]) {
    const rim = [[8,1666,z],[19,1674,z],[44,1674,z-2],[61,1669,z-6],
      [59,1649,z-6],[48,1638,z-4],[26,1637,z-2],[13,1646,z]];
    add(tube(rim.map(([x,y,z])=>[s*x,y,z]),shades ? 2.9 : 1.75,true,30),color);
    if (shades) {
      // Follow the exact curvature of the rim. Reverse winding on one side
      // so both smoked lenses face forward.
      const outline = new THREE.CatmullRomCurve3(rim.map(vector),true);
      const lens = new THREE.CircleGeometry(1,30), pos = lens.attributes.position;
      const tint = [], top = new THREE.Color(0x111b27), bottom = new THREE.Color(0x4e6466);
      for (let i=0;i<pos.count;i++) {
        const t = (i-1)/30;
        const p = i ? outline.getPointAt(s>0 ? 1-t : t) : new THREE.Vector3(35,1656,z);
        pos.setXYZ(i,s*p.x,p.y,p.z);
        bottom.clone().lerp(top,THREE.MathUtils.smoothstep(p.y,1636,1673)).toArray(tint,3*i);
      }
      lens.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
      lens.computeVertexNormals();
      add(lens);
    }
    add(tube([[s*61,1666,z-6],[s*68,1666,z-9],[s*70,1666,26],
      [s*70,1667,-20],[s*70,1661,-45],[s*67,1643,-61]],1.95),color);
    add(bead(2,s*64,1666,z-4),0xcfa669);
  }
  add(tube([[-8,1664,z],[0,1668,z+2],[8,1664,z]],1.65),color);
}

function ring(add, color, shape) {
  const x=226.5, y=778, z=-11.4;
  add(hoop(10,shape === 'ring' ? 2.45 : 1.75).rotateX(Math.PI/2).translate(x,y,z),color);
  if (shape === 'ring') return;
  if (shape === 'crownring') {
    for (let i=0; i<8; i++) {
      const a = tau*i/8;
      const point = (angle,h) => [x+10.6*Math.cos(angle),y+h,z+10.6*Math.sin(angle)];
      add(tube([point(a-.36,0),point(a,5),point(a+.36,0)],.85,false,5),color);
      add(bead(1.2,...point(a,5)),color);
    }
  } else if (shape === 'fivestonering') {
    for(let i=-2;i<=2;i++) add(stone(2.5,x+12-.72*i*i,y,z+3.85*i),diamond);
  } else if (shape === 'fishring') {
    add(bead(2.4,0,0,0).scale(1,1,2.5).translate(x+11,y,z),color);
    add(new THREE.ConeGeometry(3,4,4).rotateX(Math.PI/2).translate(x+10,y,z-6),color);
    add(bead(.78,x+13,y,z+3),ink);
  } else {
    add(stone(4.8,x+13,y,z),diamond);
  }
}

// The watch and bracelet sit on opposite arms. A wider loop rides over a cuff.
function wrist(female,jacket) {
  if (!jacket) return [226,22,27.5];
  return female ? [231.5,31,37.5] : [227.5,33.5,41.5];
}
function bracelet(add, color, shape, female, jacket) {
  const [x,rx,rz] = wrist(female,jacket);
  const p = a => [-x+rx*Math.cos(a),916+1.2*Math.cos(3*a),-2+rz*Math.sin(a)];
  add(tube(Array.from({length:16},(_,i)=>p(tau*i/16)),1.6,true,32),color);
  const count = jacket ? 36 : 28;
  for(let i=0;i<count;i++) {
    const point = p(tau*i/count);
    if (shape === 'tennisbracelet') add(stone(3.2,...point),diamond);
    else add(bead(2.9,...point),i%4 ? pearl : color);
  }
}

function watch(add, color, shape, female, jacket) {
  const sport = shape === 'runningwatch';
  const [x,rx,rz] = wrist(female,jacket);
  const y=915, z=-2;
  const strap = new THREE.CylinderGeometry(1,1,19,28,true).scale(rx,1,rz).translate(x,y,z);
  add(strap,sport ? ink : color);
  if (!sport) {
    const steel = new THREE.Color(color).multiplyScalar(.58);
    for (let i=0; i<24; i++) {
      const a = tau*i/24;
      add(new THREE.BoxGeometry(1.2,18,.65).rotateY(-a)
        .translate(x+rx*Math.cos(a), y, z+rz*Math.sin(a)),steel);
    }
  }
  for (const edge of [-9,9]) {
    add(hoop(rx,1.3).rotateX(Math.PI/2).scale(1,1,rz/rx).translate(x,y+edge,z),color);
  }
  const dial = x+rx;
  const disc = (r,depth,off) => new THREE.CylinderGeometry(r,r,depth,28).rotateZ(Math.PI/2).translate(dial+off,y,z);
  add(disc(22,8,2),color);
  add(disc(19,1,6),ink);
  add(hoop(19,1).rotateY(Math.PI/2).translate(dial+6,y,z),color);
  if (sport) {
    for (let i=0; i<3; i++) add(new THREE.BoxGeometry(1,3,23-4*i).translate(dial+7,y+6-i*6,z+2*i),[pearl,0xff993d,0x45cfbf][i]);
  } else {
    for (let i=0; i<12; i++) {
      const a = tau*i/12;
      add(new THREE.BoxGeometry(1.1,3.4,1.4).rotateX(a).translate(dial+7,y+15.5*Math.cos(a),z+15.5*Math.sin(a)),pearl);
    }
    add(tube([[dial+7,y+6,z+8],[dial+7,y,z],[dial+7,y+11,z-11]],1.15,false,6),color);
  }
}

function hairclip(add,color,shape,female) {
  // A curved double ribbon on the left temple, under the cap brim.
  const x = female ? 95 : 75, y = 1681, z = -35;
  const trim = new THREE.Color(color).multiplyScalar(.62);
  for (const sign of [-1,1]) {
    for (const layer of [0,1]) {
      const piece = new THREE.SphereGeometry(1,12,8).scale(4,7-layer,14-layer*3);
      const pos = piece.attributes.position;
      for (let i=0; i<pos.count; i++) {
        const t = pos.getZ(i)+14-layer*3;
        pos.setXYZ(i, x+5*layer+pos.getX(i)-.006*t*t,
          y+pos.getY(i)*(.5+.022*t)-sign*.12*t, z+sign*t);
      }
      piece.computeVertexNormals();
      add(piece,layer ? color : trim);
    }
  }
  add(new THREE.BoxGeometry(7,13,7).translate(x+6,y,z),color);
  add(bead(4,x+10,y,z),pearl);
}

function scarf(add,color,shape,female,jacket) {
  // A folded neck wrap. Each row runs from the back to the front and
  // around again. Sag at the front puts the lowest fold over the collar.
  const rows = [[62,1520],[75,1515],[80,1517],[81,1522],[78,1528],[79,1534],
    [84,1539],[85,1543],[84,1546],[81,1550],[76,1553],[75,1557],[79,1562],
    [78,1566],[74,1569],[69,1569],[68,1570],[63,1570],[56,1562],[49,1556],[44,1525]];
  const positions=[], colors=[], indices=[], steps=64;
  const base=new THREE.Color(color), stitch=new THREE.Color(0xf3dcc2);
  for(let j=0;j<rows.length;j++) {
    const [r,h]=rows[j];
    for(let i=0;i<steps;i++) {
      const a = tau*i/steps, sin = Math.sin(a), cos = Math.cos(a);
      const drop = ((1-cos)/2)**2;
      const spread = Math.max(0,1-j/17);
      const radius = r + 2*Math.sin(a*3 + j*.24) + (jacket ? 7 : 0)*spread;
      const back = jacket ? 0 : 12*spread*Math.max(0,cos);
      positions.push(radius*sin, h-(jacket ? 55 : 62)*drop - back + (5-j*.6)*sin + 3*Math.sin(2*a),
        -14 - cos*(radius+6+(jacket ? 64 : 32)*drop*spread));
      const line = j===7 || j===16 || i%16===2;
      const check = (i%16<8) === (j<8);
      const tint = base.clone().multiplyScalar(check ? .83 : 1.12).lerp(stitch,line ? .40 : 0);
      colors.push(tint.r,tint.g,tint.b);
      if(j>0) {
        const k=j*steps+i, n=j*steps+(i+1)%steps;
        indices.push(k-steps,k,n-steps,n-steps,k,n);
      }
    }
  }
  const wrap = new THREE.BufferGeometry();
  wrap.setIndex(indices);
  wrap.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  wrap.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  wrap.computeVertexNormals();
  add(wrap);
}

const fittings = {
  hairclip:['head',hairclip], scarf:['spine3',scarf],
  necklace:['spine3',necklace], earrings:['head',earrings], glasses:['head',glasses], hat:['head',hat],
  bracelet:['forearmR',bracelet], watch:['forearmL',watch], ring:['fL20',ring],
};

export function accessories(bones, fade) {
  const cache = new Map();
  return (look,levels,pattern) => {
    tuckHair(levels,look.hat && pattern ? look.hatShape : null,look.female);
    const jacket = usesJacket(look);
    for (const [slot,[joint,build]] of Object.entries(fittings)) {
      let mesh = cache.get(slot);
      if (!look[slot] || (slot==='hat' && !pattern)) {
        if (mesh) mesh.visible = false;
        continue;
      }
      const shape = look[slot+'Shape'], color = look[slot+'Color'] ?? 0xf5ce85;
      const outer = jacket && (joint === 'spine3' || joint.startsWith('forearm'));
      const trim=look[slot+'Trim'];
      const cut=slot==='necklace' ? look.jacketShape : null;
      const signature = [shape,color,trim,look.female,outer,cut].join('/');
      if (mesh) {
        mesh.visible = true;
        if (mesh.userData.signature === signature) continue;
      }
      const parts = [];
      build((g,tint) => {
        if (!g.index) g.setIndex(Array.from({length:g.attributes.position.count}, (_,i)=>i));
        if (tint !== undefined) {
          const rgb = new THREE.Color(tint), colors = new Float32Array(g.attributes.position.count*3);
          for (let i=0; i<colors.length; i+=3) rgb.toArray(colors,i);
          g.setAttribute('color',new THREE.BufferAttribute(colors,3));
        }
        parts.push(g);
      }, color, shape, look.female, outer, trim, pattern, levels[0].meshes.cloth.geometry);
      const origin = REST[joint];
      const geometry = mergeGeometries(parts).scale(.001,.001,.001).translate(-origin.x,-origin.y,-origin.z);
      if (!mesh) {
        const fabric = slot === 'hat' || slot === 'scarf';
        const material = hook(new THREE.MeshStandardMaterial({
          vertexColors:true, roughness:fabric ? .82 : .25, metalness:fabric ? 0 : .46,
          side:fabric ? THREE.DoubleSide : THREE.FrontSide,
        }), 'accessory', {fade, env:.85});
        mesh = new THREE.Mesh(geometry, material);
        mesh.name = slot === 'necklace' ? 'pendant' : slot;
        cache.set(slot,mesh);
        bones[joint].add(mesh);
      } else {
        mesh.geometry.dispose();
        mesh.geometry = geometry;
      }
      mesh.userData.signature = signature;
    }
  };
}
