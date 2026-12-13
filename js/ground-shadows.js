// One transparent draw for a batch of soft shadows in world coordinates.
// The pavement shader adds relief at each vertex. Here we add just the
// slope of the ramp and the local height offset of anchored floors.
// One soft span per limb, projected onto the same local support as the feet.
// The head is the last point, lifted from the neck pivot to the skull centre.
export const silhouetteBones = ['footL','footR','shinL','shinR','thighL','thighR',
  'handL','handR','forearmL','forearmR','upperarmL','upperarmR','hips','neck','head'];
const spans = [
  [0,2,.095],[1,3,.095],[2,4,.12],[3,5,.12],
  [6,8,.085],[7,9,.085],[8,10,.10],[9,11,.10],
  [12,13,.24],[10,11,.14],[13,14,.135]
];
export const figureCapacity = 3 + spans.length;
export function groundShadows(THREE, capacity, name) {
  const ring = Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6;
    return [Math.cos(angle), Math.sin(angle)];
  });
  const stride = ring.length + 1;
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(capacity * stride * 3), 3);
  const color = new THREE.BufferAttribute(new Uint8Array(capacity * stride * 4), 4, true);
  const indices = [];
  for (let n = 0; n < capacity; n++) {
    const start = n * stride;
    for (let j = 0; j < ring.length; j++) indices.push(start, start + 1 + (j + 1) % ring.length, start + 1 + j);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('position', position.setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color', color.setUsage(THREE.DynamicDrawUsage));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }));
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  let count = 0;
  // x, y, z is the point of support, before terrain lift. Offsets let the
  // shoes use the same supporting plane as the body during a stride.
  function add(x, y, z, surface, yaw, opacity, width = .42, length = .54, ox = 0, oz = 0) {
    const start = count++ * stride, c = Math.cos(yaw), t = Math.sin(yaw);
    const slope = surface?.kind === 'ramp' ? (surface.yb - surface.ya) / surface.L : 0;
    const base = surface?.heightOffset?.(x, z) ?? 0;
    color.setW(start, opacity);
    for (let j = 0; j < stride; j++) {
      const side = j ? ring[j - 1][0] * width : 0, along = j ? ring[j - 1][1] * length : 0;
      const dx = ox + c * side + t * along, dz = oz + c * along - t * side;
      const rise = slope ? (surface.ux * dx + surface.uz * dz) * slope : 0;
      const offset = surface?.heightOffset ? surface.heightOffset(x + dx, z + dz) - base : 0;
      position.setXYZ(start + j, x + dx, y + .008 + rise + offset, z + dz);
    }
  }
  function silhouette(x, y, z, surface, sun, joints, fade = 1) {
    // Joints are scratch vectors relative to the support point, in world axes.
    // Solve distance along the ray on a ramp instead of projecting to y = 0.
    const slope = surface.kind === 'ramp' ? (surface.yb - surface.ya) / surface.L : 0;
    const sx = slope * (surface.ux || 0), sz = slope * (surface.uz || 0);
    const scale = 1 / Math.max(.65, 1 + sx * sun.dx + sz * sun.dz);
    for (const p of joints) {
      const height = Math.max(0, (p.y - sx*p.x - sz*p.z) * scale);
      p.x += height * sun.dx;
      p.z += height * sun.dz;
    }
    const strength = .29 * sun.strength * fade / Math.max(1, Math.hypot(sun.dx, sun.dz) * .52);
    for (const [i, j, width] of spans) {
      const a = joints[i], b = joints[j];
      const dx = b.x-a.x, dz = b.z-a.z;
      add(x, y, z, surface, Math.atan2(dx, dz), strength, width * 1.34,
          Math.hypot(dx, dz) * .69 + width, (a.x+b.x) * .5, (a.z+b.z) * .5);
    }
  }
  function draw() {
    mesh.visible = count > 0;
    geometry.setDrawRange(0, count * ring.length * 3);
    if (count) for (const attr of [position, color]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, count * stride * attr.itemSize);
      attr.needsUpdate = true;
    }
    count = 0;
  }
  return { mesh, add, draw, silhouette };
}
