// Adapter for the game hit callbacks in Patrick Sun's GTA-Times-Square (MIT).
// LICENSES/GTA-Times-Square-MIT.txt. Distances and positions are in the rendered scene.
import * as THREE from 'three';
import { boxDist } from '../traffic-react.js';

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
    for (const p of response?.officers ?? []) consider(p);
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
  // Sample the occupied car's footprint along its actual travel. This also
  // covers reversing and the wider sweep of a bus corner during a turn.
  const previous = {}, footprint = {};
  function vehicleContacts(vehicle,react) {
    if (!vehicle) { previous.vehicle = null; return 0; }
    const {pos,spec,heading,speed} = vehicle;
    const start = previous.vehicle===vehicle ? previous : null;
    const dx = start ? pos.x-start.x : 0, dz = start ? pos.z-start.z : 0;
    const travel = Math.hypot(dx,dz);
    const turn = start ? Math.atan2(Math.sin(heading-start.heading),Math.cos(heading-start.heading)) : 0;
    Object.assign(previous,pos,{vehicle,heading});
    // Ignore boarding, idling and instant changes of map position.
    if (Math.abs(speed)<2 || travel<.001 || travel>12) return 0;
    const hl = footprint.hl = spec.L/2, hw = footprint.hw = spec.W/2;
    const radius = Math.hypot(hw,hl)+travel+.25;
    const samples = Math.ceil((travel+Math.abs(turn)*hl)/.48);
    let hits = 0;
    function check(w) {
      if (!w.alive || w.down || Math.abs(w.y-pos.y)>1.4 ||
          Math.abs(w.x-pos.x)>radius || Math.abs(w.z-pos.z)>radius) return;
      for (let i=0;i<samples;i++) {
        const t = i/samples, a = heading-turn*t;
        footprint.x = pos.x-dx*t;
        footprint.z = pos.z-dz*t;
        footprint.sh = Math.sin(a);
        footprint.ch = Math.cos(a);
        if (boxDist(w.x,w.z,footprint)>.21) continue;
        react(w,100);
        hits++;
        break;
      }
    }
    for (const w of pedestrians?.walkers ?? []) check(w);
    for (const p of response?.officers ?? []) check(p);
    pedestrians?.visitStationary?.(check,pos,null,radius);
    return hits;
  }
  return { cast, vehicleContacts };
}
