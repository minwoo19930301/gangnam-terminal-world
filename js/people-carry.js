// Low-poly luggage in the rest frame of the 22-bone Seoul pedestrians.
// The colour is supplied by each person's palette. UV.x carries linear
// fabric shading, so straps and the bag share the existing skinned draw.
const BACKPACK = 8, SHOPPING_BAG = 9;
const types = { shirt: BACKPACK, knit: BACKPACK, stripe: BACKPACK,
  cardigan: SHOPPING_BAG, blouse: SHOPPING_BAG, suit: SHOPPING_BAG };

export const carryType = model => types[model.style];

// For a shopping bag only. The crowd rig bakes all the fingers into handR.
// Curl the digits around the cord in bind space before following the wrist.
// Rotate finger normals with the wrapping arc. Thumb travel comes from
// the joint by the palm and does not use the same radial coordinate.
export const gripNormal = `
  if (peopleRole==1 && skinIndex.x==17. && position.y<.855) {
    float edge=smoothstep(.006,.043,abs(position.z+.003));
    float angle=clamp((.819-position.y+.002*edge)*74.,-1.06,4.12);
    vec3 n=normal;
    float x=n.x*1.56,y=n.y-.395*n.x;
    n.xy=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*vec2(x,y);
    float thumb=smoothstep(.027,.042,position.z)*smoothstep(.799,.82,position.y);
    float fold=smoothstep(.0,.034,.855-position.y)*(1.-thumb);
    objectNormal=normalize(mix(objectNormal,limbRotation*normalize(n),.78*fold));
  }
`;
export const gripAdjustment = `
  if (skinIndex.x == 17.0 && position.y < .896) {
    float grip = smoothstep(0., .034, .855-position.y);
    float edge = smoothstep(.006,.043,abs(position.z+.003));
    float angle = clamp((.819-position.y+.002*edge)*74.,-1.06,4.12);
    float radius = .0139-clamp((position.x+.213-(.8-position.y)*.395)*.48,-.005,.005);
    vec3 curled = vec3(-.203-radius*cos(angle),.788-radius*sin(angle),position.z*.865);
    float thumb = smoothstep(.027,.042,position.z)*smoothstep(.799,.82,position.y);
    // Actual bases of the three sculpted thumbs vary by 29 mm.
    #ifdef TERMINAL_FORMS
    float end=garment==1?.835:(garment==3?.851:.822);
    float base=garment==1?.198:(garment==3?.196:.205);
    float dz=garment==1?.056:(garment==3?.057:.061);
    #else
    float end=.835,base=.198,dz=.056;
    #endif
    vec3 pinch=vec3(-.191+.72*(position.x+base),.797+(position.y-end)*1.191,.027+.81*(position.z-dz));
    vec3 fingers = mix(position,curled,grip);
    fingers=mix(fingers,pinch,thumb*smoothstep(.0,.038,.896-position.y));
    transformed += limbRotation*(fingers-position);
  }
`;

export function addCarry(THREE, geometry, model, far) {
  let role = carryType(model);
  if (!role) return geometry;
  const extra = { position: [], normal: [], uv: [], role: [], skinIndex: [], skinWeight: [] };
  const indices = [];
  const start = geometry.attributes.position.count;
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const origin = new THREE.Vector3(), normal = new THREE.Vector3();

  function face(points, light, trim = 0) {
    origin.fromArray(points[0]);
    a.fromArray(points[1]).sub(origin);
    b.fromArray(points[2]).sub(origin);
    normal.crossVectors(a, b).normalize().multiplyScalar(127).round();
    const first = start + extra.role.length;
    for (const p of points) {
      extra.position.push(...p);
      extra.normal.push(normal.x, normal.y, normal.z);
      extra.uv.push(Math.round(32767 * light), trim * 8192);
      extra.role.push(role);
      if (role === 13) {
        apronBone(THREE,p,extra.skinIndex,extra.skinWeight);
      } else if (role === SHOPPING_BAG) {
        extra.skinIndex.push(17, 0, 0, 0); // handR
        extra.skinWeight.push(255, 0, 0, 0);
      } else {
        // Let the belt end of the pack follow spine2 as the shoulders turn.
        const shoulder = Math.round(255 * THREE.MathUtils.smoothstep(p[1], 1.10, 1.36));
        extra.skinIndex.push(3, 2, 0, 0);
        extra.skinWeight.push(shoulder, 255 - shoulder, 0, 0);
      }
    }
    for (let k = 2; k < points.length; k++) indices.push(first, first + k - 1, first + k);
  }

  if (role === BACKPACK) backpack(face, model.style, far);
  else shoppingBag(face, far);
  if (apronStyle(model.style)) {
    geometry.userData.apronStart=geometry.index.count+indices.length;
    role=13;
    apron(face,model.style,far);
  }
  for (const [key, addition] of Object.entries(extra)) {
    const attr = geometry.getAttribute(key);
    const combined = new attr.array.constructor(attr.array.length + addition.length);
    combined.set(attr.array);
    combined.set(addition, attr.array.length);
    geometry.setAttribute(key, new THREE.BufferAttribute(combined, attr.itemSize, attr.normalized));
  }
  const old = geometry.index.array;
  const joined = new old.constructor(old.length + indices.length);
  joined.set(old);
  joined.set(indices, old.length);
  geometry.setIndex(new THREE.BufferAttribute(joined, 1));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius = Math.max(geometry.boundingSphere.radius, 1.1);
  return geometry;
}

function backpack(face, style, far) {
  // The collared shirt sits higher on the shoulders than the two knits.
  const shirt = style === 'shirt', stripe = style === 'stripe';
  const top = shirt ? 1.432 : 1.413;
  const back = shirt ? -.292 : -.275;
  const radius = stripe ? .133 : .145;
  function ring(y, w, z, end) {
    const corners = far
      ? [[-w,z],[w,z],[w,end],[-w,end]]
      : [[-w+.026,z],[w-.026,z],[w,z+.022],[w,end-.022],
         [w-.026,end],[-w+.026,end],[-w,end-.022],[-w,z+.022]];
    return corners.map(([x,depth]) => [x,y,depth]);
  }
  function shell(rows) {
    face(rows[0], .54);
    for (let r = 1; r < rows.length; r++) {
      const lo = rows[r-1], hi = rows[r];
      for (let i = 0; i < lo.length; i++) {
        const j = (i + 1) % lo.length;
        face([lo[i],hi[i],hi[j],lo[j]], i === 0 ? 1 : .81);
      }
    }
    face(rows.at(-1).slice().reverse(), .94);
  }
  const body = [ring(1.01, radius-.01, back+.015, -.108),
    ring(1.32, radius, back, -.121),
    ring(top, radius-.042, back+.046, -.118)];
  if (!far) body.splice(1, 0, ring(1.047, radius, back, -.11));
  shell(body);
  if (!far) {
    shell([ring(1.052, radius-.021, back-.042, back+.012),
      ring(1.203, radius-.014, back-.042, back+.012)]);
    // Pocket zip and short leather pull, both on the outside panel.
    const z = back-.043, x = radius-.04;
    face([[-x,1.18,z],[-x,1.188,z],[x,1.188,z],[x,1.18,z]], .22);
    face([[.052,1.147,z-.007],[.073,1.19,z-.002],[.084,1.19,z-.002],[.062,1.147,z-.007]], 1.85);
  }
  // Each shoulder loop follows the upper back, neck opening and chest,
  // narrowing into webbing at the adjustment buckle and returning behind the arm.
  const path = [
    [.08,top-.043,-.199,.045], [.097,top+.02,shirt ? -.146 : -.128,.052],
    [.109,shirt ? 1.524 : stripe ? 1.484 : 1.497,-.058,.052],
    [.115,shirt ? 1.527 : stripe ? 1.496 : 1.506,.002,.051],
    [.119,stripe ? 1.45 : 1.465,shirt ? .076 : stripe ? .063 : .074,.052],
    [.121,1.364,shirt ? .113 : .096,.052],
    [.136,1.295,shirt ? .116 : .088,.049],
    [.145,1.268,shirt ? .109 : .084,.047],
    [.16,1.236,.066,.023], [.184,1.181,-.028,.023],
    [.118,1.075,-.162,.023],
  ];
  for (const sign of [-1,1]) {
    const samples = far ? [0,2,3,5,6,8,9,10].map(i => path[i]) : path;
    const sections = samples.map(([x,y,z,w], i) => {
      const prev = samples[Math.max(i-1,0)], next = samples[Math.min(i+1,samples.length-1)];
      const dy = next[1]-prev[1], dz = next[2]-prev[2];
      const thickness = (w > .03 ? .018 : .009) / Math.hypot(dy,dz);
      const slope = !shirt && y > 1.45 ? .010 * sign : 0;
      return [[x*sign-w/2,y+slope,z],[x*sign+w/2,y-slope,z],[x*sign,y-dz*thickness,z+dy*thickness]];
    });
    for (let i = 1; i < sections.length; i++) {
      const [a,b,c] = sections[i-1], [d,e,f] = sections[i];
      face([a,d,e,b], !far && i === 7 ? .28 : .77);
      if (!far) {
        face([b,e,f,c], .54);
        face([c,f,d,a], .54);
      }
    }
  }
}

function shoppingBag(face,far){
  // All coordinates are local to handR in the rest pose. The mouth
  // narrows where the two cords lift it. On the short edges the centre
  // pleat turns inward and meets the diagonal base folds.
  const x=-.252, z=.012, baseY=.365, lipY=.644;
  const p=(dx,y,dz)=>[x+dx,y,z+dz];
  const gusset=(y,width,d,fold,pinch,rise)=>{
    const end=width+pinch;
    const points=[p(-end,y,-d),p(0,y+rise*.6,-d+fold),p(end,y,-d),
      p(width-pinch*.43,y+rise+.003,.008),p(end,y,d),
      p(0,y+rise*.6,d-fold),p(-end,y,d),p(-width+pinch*.43,y+rise+.001,-.003)];
    return far?[0,1,2,4,5,6].map(j=>points[j]):points;
  };
  const base=gusset(baseY,.054,.122,.002,0,.001);
  const lip=gusset(lipY,.032,.127,.036,.013,.008);
  const bend=gusset(.418,.054,.126,.023,.002,.003);
  const shelf=gusset(.581,.026,.107,.031,.005,.001);
  const hem=gusset(.624,.033,.127,.036,.013,.008);
  const inner=gusset(lipY-.004,.029,.124,.036,.013,.008);
  // The front and back pairs use slightly different light values, so
  // the physical fold is visible even in the soft indoor illumination.
  function join(a,b,shade,tag=0,reverse=false){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      const paper=[a[i],b[i],b[j],a[j]];
      face(reverse?paper.reverse():paper,Array.isArray(shade)?shade[i]:shade,tag);
    }
  }
  const front=far?[.58,.812,1,.731,.5,.953]:
    [.53,.77,.966,.873,.726,.492,1,.959];
  if(far){
    join(base,lip,front);
    join(shelf,lip,.346,3,true);
  }else{
    join(base,bend,[.599,.727,.894,.841,.645,.526,.926,.887]);
    join(bend,hem,front);
    join(hem,lip,front.map(v=>v*.891));
    join(lip,inner,.94,3);
    join(shelf,inner,.43,3,true);
  }
  // Concave ends call for a separate polygon on each half of the floor,
  // not a triangle fan across the lips of the gusset.
  for(const i of [-1,1]){
    const a=p(0,baseY,-.119),b=p(i*.054,baseY,-.122);
    const c=p(i*.054,baseY,.122),d=p(0,baseY,.119);
    const bottom=[a,b,c,d];
    face(i>0?bottom:bottom.reverse(),.491,3);
    const top=[p(0,.581,-.076),p(i*.031,.581,-.107),p(i*.031,.581,.107),p(0,.581,.076)];
    face(i<0?top:top.reverse(),.187,3);
  }
  if(!far){
    // A folded tissue layer below the cords. Both top surfaces end
    // inside the paper lip, leaving the opening and dark lining visible.
    const pleats=[[-.087,.622],[-.041,.649],[.023,.663],[.053,.627],[.091,.639]];
    for(let i=0;i<pleats.length-1;i++){
      const [u,b]=pleats[i],[v,h]=pleats[i+1];
      face([p(-.022,b,u),p(-.024,h,v),p(.017,h-.008,v-.003),p(.024,b-.01,u+.003)],
        .765+i%2*.14,4);
    }
  }
  for(const k of [-1,1]){
    const edge=far?k*.044:k*.036,grip=-.203+k*.0036;
    // The central 76 mm pass through curled fingers. The reinforced
    // tabs at the lower end are fixed to the paper on both LODs.
    const path=[
      p(edge,.624,-.062),p(edge-.004*k,.651,-.062),
      [grip,.788,-.036],[grip,.788,.04],
      p(edge-.004*k,.651,.062),p(edge,.624,.062)];
    if(!far) for(const d of [-1,1]){
      const u=edge+k*.001;
      const a=(dx,dy)=>p(u,.625+dy,d*.062+dx);
      const tab=[a(-.009,-.006),a(-.009,.007),a(.009,.007),a(.009,-.006)];
      face(k>0?tab:tab.reverse(),.44,1);
    }
    // The cord has three sides so its thickness survives edge-on views.
    // At a bend the normal bisects the two adjacent segments.
    const knots=far?[0,2,3,5].map(i=>path[i]):path;
    let prev;
    for(let j=0;j<knots.length;j++){
      const a=knots[Math.max(0,j-1)],b=knots[Math.min(j+1,knots.length-1)];
      const u=b[1]-a[1],v=b[2]-a[2],r=far?.007:.006,t=r*.866/Math.hypot(u,v);
      const [x,y,z]=knots[j];
      const next=[[x-r,y,z],[x+r*.5,y+v*t,z-u*t],[x+r*.5,y-v*t,z+u*t]];
      if(prev)join(prev,next,[.32,.231,.197],2);
      prev=next;
    }
  }
}

// Optional bib for the two shirt silhouettes. The waist band and shoulder
// ties wrap both sides. Two skirt panels follow the thighs separately.
// Panel dimensions below use the same metre datum as the source vertices.
export const apronStyle=style=>style==='shirt'||style==='stripe';
function apronBone(THREE,[x,y],joints,weights){
  const ramp=(a,b)=>THREE.MathUtils.smoothstep(y,a,b);
  if(y<.977){
    const f=Math.abs(x)<.006?0:Math.round((1-ramp(.818,.965))*224);
    joints.push(0,x>0?10:18,0,0);
    weights.push(255-f,f,0,0);
  }else{
    const a=Math.round(ramp(.973,1.122)*255);
    const b=Math.round(ramp(1.113,1.254)*255);
    const c=Math.round(ramp(1.239,1.387)*255);
    joints.push(0,1,2,3);
    weights.push(255-a,a-b,b-c,c);
  }
}

function apron(face,style,far){
  const f=style==='stripe';
  function strip(prev,next,shade,trim=0){
    for(let j=1;j<prev.length;j++){
      const i=j-1;
      face([prev[i],prev[j],next[j],next[i]],shade,trim);
    }
  }
  for(const sign of [-1,1]){
    const p=(x,y,z)=>[sign*x,y,z];
    const panel=(a,b,t=0)=>strip(sign<0?a.slice().reverse():a,sign<0?b.slice().reverse():b,1,t);
    const hem=f?.756:.774;
    const lower=(y,a,b,c)=>[p(0,y,a),p(.091,y-.006,b),p(.164,y,c)];
    const bottom=lower(hem,.138,.143,.077);
    const knee=lower(.892,.145,.143,.082);
    const hip=lower(.968,.151,.134,.076);
    const waist=[p(0,1.067,.136),p(.086,1.067,.118),p(.153,1.067,.063)];
    if(far)panel(bottom,hip);
    else{panel(bottom,knee);panel(knee,hip);}
    panel(hip,waist);
    const bib=(y,w,a,b,c)=>[p(0,y,a),p(w*.62,y,b),p(w,y,c)];
    const middle=bib(1.146,.114,f?.112:.119,f?.103:.106,f?.079:.083);
    const chest=bib(1.295,.105,.145,.137,f?.109:.113);
    const top=bib(f?1.355:1.38,.098,f?.133:.123,f?.128:.122,f?.109:.101);
    if(far)panel(waist,chest);
    else{panel(waist,middle);panel(middle,chest);}
    panel(chest,top);
    const belt=y=>[p(0,y,.146),p(.088,y,.128),p(f?.151:.156,y,.076),p(f?.166:.177,y,-.005),
      p(f?.131:.139,y,-.107),p(.062,y,-.145),p(0,y,-.151)];
    panel(belt(1.037),belt(1.077),1);

    // Through the shoulder towards the centre of the waist.
    const strap=(x,y,z)=>[p(x-.011,y,z),p(x+.011,y,z)];
    const strapPath=[strap(.076,top[2][1]-.03,f?.139:.136),
      strap(.078,f?1.37:1.39,f?.108:.106),strap(.081,1.428,f?.071:.08),
      strap(.083,1.466,.035),strap(.084,far?1.490:1.485,-.002),strap(.086,1.487,-.047),
      strap(.087,1.474,-.083),strap(.086,1.438,-.111),strap(.084,1.392,f?-.122:-.127),
      strap(.079,1.294,-.149),strap(.047,1.178,-.147),strap(.003,1.07,-.151)];
    const loop=far?[0,2,4,6,8,9,11].map(k=>strapPath[k]):strapPath;
    for(let j=1;j<loop.length;j++)panel(loop[j-1],loop[j],1);
    if(!far){
      const snap=(x,y,z,half,spread,color)=>panel([p(x-half,y-spread,z),p(x+half,y-spread,z)],
        [p(x-half,y+spread,z),p(x+half,y+spread,z)],color);
      snap(.076,top[2][1]-.017,f?.134:.130,.005,.005,3);
      const pocket=(y,z)=>[p(.016,y,z-.001),p(.085,y,z-.014),p(.122,y,z-.04)];
      panel(pocket(.955,.152),pocket(1.024,.153),2);
      panel(pocket(1.024,.153),pocket(1.032,.154),1);
      panel(pocket(1.032,.154),pocket(1.032,.136),2);
      const tie=[p(.004,1.07,-.153),p(.058,1.077,-.163),p(.059,1.038,-.163),p(.004,1.05,-.153)];
      face(sign<0?tie.reverse():tie,.82,1);
    }
  }
}
