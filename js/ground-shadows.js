// One transparent draw for a batch of soft shadows in world coordinates.
// The pavement shader adds relief at each vertex. Here we add just the
// slope of the ramp and the local height offset of anchored floors.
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
  function draw() {
    mesh.visible = count > 0;
    geometry.setDrawRange(0, count * ring.length * 3);
    position.needsUpdate = color.needsUpdate = true;
    count = 0;
  }
  return { mesh, add, draw };
}
