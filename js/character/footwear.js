// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Skeleton conventions from rig.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
// Match the rest pose, bend lines and leather atlas in tools/minjun_limbs.py.
// The shoes are one skinned draw per pair, including the socks or boot shafts.
import * as THREE from 'three';
import { BONE_INDEX } from './rig.js';
import { hook, soleDetail } from './hero-mat.js';

// Keep one trainer last per lead. The three other shapes share the same
// profiles across outfits and previews. Each avatar keeps its own dye.
const cache = new Map();
const rubber = 0, welt = 3, quarter = 4, leather = 5, sock = 7;

// Use the laced Blender upper for trainers with a broader, thicker midsole.
function trainer(original) {
  const g = original.clone(), p = g.attributes.position;
  for (let i=0; i<p.count; ++i) {
    const x = p.getX(i), y = p.getY(i), mid = Math.sign(x) * .102;
    const edge = 1 - THREE.MathUtils.smoothstep(y,.018,.058);
    p.setX(i, x + (x-mid)*.075*edge);
    p.setY(i, y + Math.min(.006,y*.32)*edge);
  }
  g.computeVertexNormals();
  return g;
}

// Longitudinal sections, in mm. Each row is [distance forward, half width,
// height of upper]. Raise the waist of the sole behind the ball of the foot
// so a boot or loafer has a separate heel. The toe curls clear of the ground.
const last = [
  [-80,  1,57],[-76,21,67],[-65,35,75],[-49,40,73],[-21,41,72],
  [-12,41,73],[ -6,41,74],[ 22,42,86],[ 48,43,91],[ 71,45,83],
  [ 93,49,71],[112,52,59],[137,52,52],[159,47,47],[178,37,45],
  [189,24,43],[194,10,39],[195, 1,36],
];

function tailored(shape, lod) {
  const boot = shape === 'ankleboot', clog = shape === 'clog';
  const pos=[], uv=[], joints=[], weights=[], indices=[];
  const steps = [12,6,4][lod];
  const sideSections = [20,10,6][lod];
  const far = lod===2;
  const {cos,sin,PI} = Math;
  for (const sign of [-1,1]) {
    const side = sign > 0 ? 'L':'R';
    const [foot, toe, shin] = ['foot','toe','shin'].map(part=>BONE_INDEX[part+side]);
    // Vary UV continuously within one leather swatch. Duplicate the seam
    // where the material changes, keeping the bone weights identical.
    function patch(tile, cols, rows, point) {
      const start = pos.length/3;
      for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
        const u=i/cols, v=j/rows;
        const [x,y,z]=point(u,v,j,i);
        pos.push(sign*(100+x)*.001,y*.001,z*.001);
        uv.push((tile%4)*.25+.015+.22*u, .985-(tile>>2)*.5-.47*v);
        const front = THREE.MathUtils.clamp((z-91)/48,0,1);
        const leg = THREE.MathUtils.clamp((y-84)/39,0,1);
        joints.push(foot,toe,shin,0);
        weights.push(1-front-leg,front,leg,0);
        if (!i || !j) continue;
        const d=start+j*(cols+1)+i, a=d-cols-2, b=a+1, c=d-1;
        if (sign>0) indices.push(a,c,b, b,c,d);
        else indices.push(a,b,c, b,d,c);
      }
    }
    const sections = last.filter((_,i)=>!lod || (far ?
      [0,2,7,9,12,15,17].includes(i) : ![1,3,4,8,10,13,16].includes(i)));
    const rows=sections.length-1;
    const loft=sections.map(([z,w,h])=>{
      const shift=z>135 ? 5-(z-135)*.19 : Math.max(0,z*.04);
      const arch = z < -10 || z > 90 ? 0 : Math.min(1,(90-z)/60);
      const ground = Math.max(0,z-143)*.22 + (clog ? 0 : arch*(boot ? 17 : 9));
      const base = ground + (clog ? 28 : boot ? 19 : 13);
      const high = clog ? (z<25 ? 45 : h+12) : h + (boot ? 9 : 0);
      return {z,w:w*(clog?1.12:1),shift,ground,base,high};
    });
    function upper(row, a, lift=0) {
      const {z,w,shift,base,high} = row;
      return [shift+w*.94*sin(a),base+(high-base)*Math.max(0,cos(a))**.75+lift,z];
    }
    // The sole perimeter traverses one side forward, the other in reverse.
    const rim=[...loft,...loft.slice().reverse(),loft[0]];
    function edging(tile,profile) {
      patch(tile,rim.length-1,profile.length-1,(_,v,j,i)=>{
        const {z,w,shift,ground,base}=rim[i], [r,t]=profile[j];
        const outer = i<=rows || i===rim.length-1;
        return [shift+(outer?1:-1)*w*r,ground+(base-ground)*t,z];
      });
    }
    patch(rubber,1,rows,(u,v,j)=>{
      const {z,w,shift,ground}=loft[j];
      return [shift+w*.95*(1-2*u),ground,z];
    });
    if (far) {
      edging(rubber,[[.95,0],[.94,1]]);
    } else {
      edging(rubber,lod ? [[.95,0],[1,.7]] : [[.95,0],[1,.16],[1,.7]]);
      edging(clog ? quarter : welt,lod ? [[1,.7],[.94,1]] : [[1,.7],[1,1],[.94,1]]);
    }
    patch(leather,steps,rows,(u,v,j)=>upper(loft[j],(u-.5)*PI));
    // Seal the narrow ends of the last.
    for(const j of [0,rows]){
      patch(leather,steps,1,(u,v)=>{
        const pt=upper(loft[j],(u-.5)*PI);
        if ((j===0 && !v) || (j===rows && v)) pt[1]=loft[j].base;
        return pt;
      });
    }
    function shaft(tile, rings, from=0, sweep=2*PI, count=sideSections) {
      patch(tile,count,rings.length-1,(u,v,j)=>{
        const [y,w,d,scale=1]=rings[j], a=from+(u-.5)*sweep*scale+sweep/2;
        return [2+w*cos(a),y,-14+d*sin(a)];
      });
    }
    if(boot) {
      shaft(leather,lod ? [[48,40,64],[115,45,60],[187,50,66]] :
        [[44,40,65],[83,43,63],[95,45,61],[106,43,60],[120,46,61],[181,50,66],[187,50,66]]);
      shaft(quarter,lod ? [[187,50,66],[184,42,58]] : [[187,50,66],[190,49,65],[190,45,61],[153,44,59]]);
      if(!lod) {
        // Raised double leather seam over a separate, curved toe cap.
        patch(quarter,16,3,(u,v,j)=>{
          const p=upper(loft[12],(u-.5)*3,1.1+2.3*sin(PI*v));
          const dz=[-7,-5,0,2][j]+2.7*sin(PI*u);
          p[1]-=dz*.21;
          p[2]+=dz;
          return p;
        });
        // Ribbed elastic gore and the pull tab at the back of the shaft.
        for (const a of [0,PI]) {
          shaft(quarter,[[76,43,62,.3],[86,46,64,.8],[104,45,62,.92],[180,51,67]],a-.46,.92,8);
          shaft(sock,[[80,45,64,.28],[88,46,65,.76],[104,46,63,.92],[179,52,68]],a-.39,.78,8);
        }
        shaft(quarter,[[156,50,67],[198,50,70],[198,50,63],[184,50,61]],-PI*.5-.18,.36,3);
      }
    } else {
      shaft(sock,lod ? [[35,29,34],[157,33,39]] :
        [[clog?35:58,29,34],[106,31,36],[153,34,40],[157,34,40],[157,25,30]]);
      if(!lod) shaft(quarter,[[clog?38:59,34,49],[clog?51:78,38,50],[clog?54:81,34,45],[clog?47:72,30,40]]);
    }
    if(lod) continue;
    if(clog) {
      // Dark recesses follow the curved toe box.
      for(const j of [10,11,12,13,14]) for(const a of [-.55,0,.55]){
        const {w}=loft[j];
        const slope=(loft[j+1].high-loft[j-1].high)/(loft[j+1].z-loft[j-1].z);
        patch(sock,10,1,(u,v)=>{
          const r=v?6:.1, dz=sin(u*2*PI)*r;
          const p=upper(loft[j],a+cos(u*2*PI)*r/w,1.4+dz*slope*cos(a)**.75);
          p[2]+=dz;
          return p;
        });
      }
      shaft(quarter,[[46,38,54],[50,41,56],[67,40,56],[69,37,53],[49,36,51]],PI-.85,PI+1.7);
      for (const s of [-1,1]) {
        patch(rubber,12,1,(u,v)=>[2+s*(35-4*v),59+v*5*cos(u*2*PI),20+v*5*sin(u*2*PI)]);
      }
    } else if(!boot) {
      // Raised apron seam and a folded penny strap spanning the instep.
      for(const s of [-1,1]) patch(quarter,2,7,(u,v,j)=>upper(loft[j+9],s*(.82+u*.09),2+sin(u*PI)));
      patch(quarter,12,1,(u,v)=>{
        const p=upper(loft[16],(u-.5)*1.8,2);
        p[2]+=v*2;
        return p;
      });
      patch(quarter,16,2,(u,v,j)=>upper(loft[j+8],(u-.5)*2.8,3+1.5*sin(v*PI)));
      // Edge binding turns down on both sides of the raised strap.
      for (const j of [8,10]) {
        patch(welt,16,1,(u,v)=>upper(loft[j],(u-.5)*2.8,.18+3.2*v));
      }
      patch(sock,10,1,(u,v)=>{
        const p=upper(loft[9],(u-.5)*.61,6.1);
        const dz=(v-.5)*(3+3*Math.abs(u-.5));
        p[2]+=dz; p[1]-=dz*.43;
        return p;
      });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(joints,4));
  g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  g.computeVertexNormals();
  return g;
}

export function fitShoes(levels, skeleton, fade, breath) {
  const pairs = levels.map(({meshes})=>meshes.shoes).filter(Boolean);
  const originals = pairs.map(({geometry,material})=>({geometry,material}));
  const dye = {value:new THREE.Color()}, sole = {value:new THREE.Color()};
  let material;
  return look => {
    const shape = look.shoesShape;
    if (!pairs.length || look.shoes === false || !['shoe','loafer','ankleboot','clog'].includes(shape)) {
      if (material) pairs.forEach((pair,i)=>Object.assign(pair,originals[i]));
      return;
    }
    // Remove the beige/brown tint of the source leather and outsole in
    // linear space. Preserve the atlas grain and leave sock and laces alone.
    material ??= hook(originals[0].material.clone(),'footwear',{
      fade, breath, env:.25, surface:soleDetail, uniforms:{uShoeDye:dye,uSole:sole}, fragPars:'uniform vec3 uShoeDye, uSole;',
      fragMap:`{
        float swatch = floor(vMapUv.x*4.) + 4.*floor((1.-vMapUv.y)*2.);
        float luma = dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        if (swatch==0.) diffuseColor.rgb = uSole * (luma/.046);
        if (swatch==1.) diffuseColor.rgb = uSole * (luma/.604);
        if (swatch>=4. && swatch<7.) diffuseColor.rgb = uShoeDye *
          (luma/(swatch==4. ? .568 : swatch==5. ? .759 : .686));
        if (swatch==4.) {
          vec2 st=(fract(vMapUv*vec2(4.,2.))-.5)/vec2(.88,.94);
          float edge=max(abs(st.x),abs(st.y));
          float fade=1.-smoothstep(.0018,.004,length(fwidth(vFigureRest)));
          float perimeter=abs(edge-.395);
          float stitches=(1.-smoothstep(.022,.066,perimeter))*(1.-smoothstep(.45,.51,edge));
          float spacing=(vFigureRest.z+vFigureRest.x+.4*vFigureRest.y)*165.;
          float thread=.45+.55*smoothstep(-.37,.5,cos(spacing*6.283));
          diffuseColor.rgb*=.755-.25*smoothstep(.38,.50,edge);
          diffuseColor.rgb+=fade*thread*stitches*(.22*diffuseColor.rgb+vec3(.014,.008,.004));
        }
      }`,
    });
    dye.value.setHex(look.shoesColor ?? 0x403a38);
    sole.value.setHex(look.shoesTrim ?? 0x34282a);
    material.roughness = shape==='loafer' ? .74 : shape==='clog' ? 1.35 : 1;
    pairs.forEach((pair,i)=>{
      const key = shape+i+(shape==='shoe' && look.female ? '-f' : '');
      if (!cache.has(key)) {
        const g = shape==='shoe' ? trainer(originals[i].geometry) : tailored(shape,i);
        cache.set(key,g);
      }
      pair.geometry = cache.get(key);
      pair.material = material;
    });
  };
}
