// Low-poly luggage in the rest frame of the 22-bone Seoul pedestrians.
// The colour is supplied by each person's palette. UV.x carries linear
// fabric shading, so straps and the bag share the existing skinned draw.
const BACKPACK = 8, SHOPPING_BAG = 9;
const types = { shirt: BACKPACK, knit: BACKPACK, stripe: BACKPACK,
  cardigan: SHOPPING_BAG, blouse: SHOPPING_BAG, suit: SHOPPING_BAG };

export const carryType = model => types[model.style];

// For a shopping bag only. The crowd rig bakes all the fingers into handR.
// Curl the digits around the cord in bind space before following the wrist.
export const gripAdjustment = `
  if (skinIndex.x == 17.0 && position.y < .872) {
    float grip = smoothstep(0., .045, .846 - position.y);
    float angle = clamp((.81 - position.y) * 55., -.55, 4.3);
    float radius = .021 - clamp((position.x + .218 - (.80-position.y)*.20)*.40, -.007, .007);
    vec3 curled = vec3(-.202 - radius*cos(angle), .788 - radius*sin(angle), position.z*.85);
    float thumb = smoothstep(.042, .068, position.z);
    vec3 pinch = vec3(-.192, .81, .032);
    vec3 fingers = mix(position, curled, grip);
    fingers = mix(fingers, mix(position, pinch, .81), thumb*smoothstep(0., .025, .872-position.y));
    transformed += limbRotation * (fingers-position);
  }
`;

export function addCarry(THREE, geometry, model, far) {
  const role = carryType(model);
  if (!role) return geometry;
  const extra = { position: [], normal: [], uv: [], role: [], skinIndex: [], skinWeight: [] };
  const indices = [];
  const start = geometry.attributes.position.count;
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const origin = new THREE.Vector3(), normal = new THREE.Vector3();

  function face(points, light) {
    origin.fromArray(points[0]);
    a.fromArray(points[1]).sub(origin);
    b.fromArray(points[2]).sub(origin);
    normal.crossVectors(a, b).normalize().multiplyScalar(127).round();
    const first = start + extra.role.length;
    for (const p of points) {
      extra.position.push(...p);
      extra.normal.push(normal.x, normal.y, normal.z);
      extra.uv.push(Math.round(32767 * light), 0);
      extra.role.push(role);
      if (role === SHOPPING_BAG) {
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

function shoppingBag(face, far) {
  // The upper cord is centred in the right palm. The pivot used in crowd.js
  // damps the wrist rotation so the paper hangs down through the stride.
  const x = -.252, y = .644, z = .012;
  const depth = .126;
  function rim(level, width, fold) {
    return [[-width,-depth],[0,-depth+fold],[width,-depth],[width,depth],
      [0,depth-fold],[-width,depth]].map(([dx,dz]) => [x+dx,level,z+dz]);
  }
  const base = rim(.365,.045,0), lip = rim(y,.043,.023);
  face([base[0],base[2],base[3],base[5]], .58);
  const shade = [.60,.84,1,.64,.80,1];
  for (let i = 0; i < lip.length; i++) {
    const j = (i + 1) % lip.length;
    const wall = [base[i],lip[i],lip[j],base[j]];
    face(wall, shade[i]);
    face(wall.reverse(), .44);
  }
  for (const side of [-1,1]) {
    const edge = x + side*.046;
    if (!far) {
      const lipBand = [[edge,y-.025,z-depth],[edge,y,z-depth],[edge,y,z+depth],[edge,y-.025,z+depth]];
      face(side > 0 ? lipBand : lipBand.reverse(), .84);
    }
    const grip = -.202 + side*.006;
    const handle = [[edge,y-.018,z-.062],[grip,.785,z-.036],[grip,.785,z+.036],[edge,y-.018,z+.062]];
    for (let i = 1; i < handle.length; i++) {
      const [ax,ay,az] = handle[i-1], [bx,by,bz] = handle[i];
      const across = i === 2 ? .005 : 0, along = i === 2 ? 0 : .005;
      const strip = [[ax,ay-across,az-along],[bx,by-across,bz-along],
        [bx,by+across,bz+along],[ax,ay+across,az+along]];
      face(strip,.13);
      face(strip.reverse(),.13);
      if (!far) {
        const edgeOn = [[ax-.005,ay,az],[bx-.005,by,bz],[bx+.005,by,bz],[ax+.005,ay,az]];
        face(edgeOn,.18);
        face(edgeOn.reverse(),.18);
      }
    }
  }
}
