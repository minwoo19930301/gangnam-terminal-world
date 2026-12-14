// Adapter for the game hit callbacks in Patrick Sun's GTA-Times-Square (MIT).
// LICENSES/GTA-Times-Square-MIT.txt. Distances and positions are in the rendered scene.
import * as THREE from 'three';

export function createActionWorld({ sweep, relief, pedestrians, traffic, parked, response }) {
  const ray = new THREE.Ray(), box = new THREE.Box3(), point = new THREE.Vector3();
  const side = new THREE.Vector3(), local = new THREE.Ray();
  const base = o => (o.ref?.pos?.y || 0) + relief(o.x, o.z);
  function carIntersection(o) {
    // The traffic and drive engines share this oriented box convention.
    side.set(o.ch,0,-o.sh);
    const dx = ray.origin.x-o.x, dz = ray.origin.z-o.z;
    local.origin.set(dx*o.ch-dz*o.sh,ray.origin.y-base(o),dx*o.sh+dz*o.ch);
    const d = ray.direction;
    local.direction.set(d.dot(side),d.y,d.x*o.sh+d.z*o.ch);
    box.min.set(-o.hw, .08, -o.hl);
    box.max.set(o.hw, o.hl > 4 ? 3.1 : 1.55, o.hl);
    return local.intersectBox(box,point) ? point.distanceTo(local.origin) : Infinity;
  }
  function cast(from, dir, maxDist) {
    let dist = maxDist, walker = null;
    ray.set(from,dir);
    function consider(w) {
      if (!w.alive || w.down > 0) return;
      const y = w.y + relief(w.x,w.z);
      box.min.set(w.x-.25,y,w.z-.25);
      box.max.set(w.x+.25,y+w.height,w.z+.25);
      if (!ray.intersectBox(box,point)) return;
      const d = point.distanceTo(from);
      if (d < dist) { dist = d; walker = w; }
    }
    for (const w of pedestrians?.walkers ?? []) consider(w);
    if (response?.officer) consider(response.officer);
    pedestrians?.visitStationary?.(consider, from, dir, dist);
    for (const cars of [traffic?.near, parked()]) {
      if (!cars) continue;
      for (const o of cars) {
        const d = carIntersection(o);
        if (d < dist) { dist = d; walker = null; }
      }
    }
    const stop = sweep(from,dir,dist);
    if (stop < dist) { walker = null; dist = stop; }
    return { dist, walker, hit: dist < maxDist, point: ray.at(dist,new THREE.Vector3()) };
  }
  return { cast };
}
