// A single response to an incident. The vehicle stays on a mapped lane. In an
// interior, on another floor or far from the road, use the floor itself instead.
import * as THREE from 'three';
import { routeAt, boxDist } from '../traffic-react.js';
import { createDriveWorld } from '../drive/world.js';
import { createDriveCar } from '../drive/vehicle.js';
import { groundShadows } from '../ground-shadows.js';
import { markCar, createOfficer } from './patrol-models.js';

const STREETS = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'service', 'living_street']);
const distance = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);

// Fit each candidate to an actual lane centre, respecting one-way traffic.
// A short way ending just before the closest point can be a better approach
// than the way starting there. Score the stopping point, not the road axis.
function approaches(roads, at) {
  const options = [], ways = [];
  const ends = new Map();
  for (const r of roads) {
    if (!STREETS.has(r.hw) || r.layer || r.bridge || r.tunnel || r.width < 3) continue;
    if (!r.pts.some(([x,z],i) => {
      if (!i) return false;
      const [ax,az] = r.pts[i-1];
      return at.x >= Math.min(ax,x)-40 && at.x <= Math.max(ax,x)+40 &&
        at.z >= Math.min(az,z)-40 && at.z <= Math.max(az,z)+40;
    })) continue;
    for (const dir of r.oneway ? [1] : [1,-1]) {
      const axis = dir > 0 ? r.pts : r.pts.slice().reverse();
      const lanes = r.lanes || Math.max(r.oneway ? 1 : 2, Math.round(r.width/3.4));
      const off = (r.width/2) * (1-1/lanes);
      const pts = axis.map(([x,z],i) => {
        const a = axis[Math.max(i-1,0)], b = axis[Math.min(i+1,axis.length-1)];
        const dx = b[0]-a[0], dz = b[1]-a[1], k = off/(Math.hypot(dx,dz) || 1);
        return [x-dz*k,z+dx*k];
      });
      const cum = [0];
      let nearest = Infinity, along = 0;
      for (let i=1; i<pts.length; i++) {
        const [x,z] = pts[i-1], dx = pts[i][0]-x, dz = pts[i][1]-z, len = Math.hypot(dx,dz);
        const t = THREE.MathUtils.clamp(((at.x-x)*dx+(at.z-z)*dz)/(len*len||1),0,1);
        const d = Math.hypot(at.x-x-t*dx,at.z-z-t*dz);
        if (d < nearest) { nearest = d; along = cum[i-1]+t*len; }
        cum.push(cum[i-1]+len);
      }
      const way = {r,axis,pts,cum,along,nearest};
      ways.push(way);
      const key = String(axis.at(-1));
      if (!ends.has(key)) ends.set(key,[]);
      ends.get(key).push(way);
    }
  }
  for (const way of ways) {
    if (way.nearest > 23) continue;
    let {r,pts,cum,along} = way;
    // OSM splits even continuous lanes at crossroads. Join the previous
    // segment if the two outer lanes meet without a jump across the road.
    if (along < 42) {
      const prev = ends.get(String(way.axis[0]))?.find(p => p.r !== r && p.r.hw === r.hw &&
        Math.hypot(p.pts.at(-1)[0]-pts[0][0],p.pts.at(-1)[1]-pts[0][1]) < 1.5);
      if (prev) {
        const before = prev.pts.at(-2);
        const extra = prev.cum.at(-2) + Math.hypot(before[0]-pts[0][0],before[1]-pts[0][1]);
        pts = [...prev.pts.slice(0,-1),...pts];
        cum = [...prev.cum.slice(0,-1),...cum.map(v=>v+extra)];
        along += extra;
      }
    }
    if (along < 17) continue;
    const route = {pts,cum,L:cum.at(-1)};
    const stop = along-5.5, start = Math.max(.01,stop-36);
    const end = routeAt(route,stop,0,{});
    const d = distance(end,at);
    const behind = ((end.x-at.x)*Math.sin(at.yaw) + (end.z-at.z)*Math.cos(at.yaw))/(d||1);
    const score = d + 7*behind + (r.hw === 'service' ? 8 : 0);
    options.push({route,start,stop,score});
  }
  return options.sort((a,b) => a.score-b.score);
}

export function createPatrol({ scene, player, phys, relief, osm, traffic, parked, camera }) {
  const group = new THREE.Group();
  group.name = '현장 출동';
  group.visible = false;
  scene.add(group);
  let state = 'idle', age = 0, quiet = 0, incident, lane, car, officer, shadows;
  let box = null, person = null, lights;
  const sample = {}, focus = new THREE.Vector3(), probe = {};
  const sys = createDriveWorld(phys);
  const cars = [];
  function obstacles() {
    cars.length = 0;
    for (const list of [traffic?.near, parked?.()]) if (list) {
      for (const o of list) if (o !== box) cars.push(o);
    }
  }
  function clear(x,z,y,r) {
    probe.x = x; probe.z = z;
    phys.resolve(probe,r,y,y+1.8,.28);
    if (Math.hypot(x-probe.x,z-probe.z) > .03 || phys.ceilingAbove(x,z,y+.2,y+1.85) < Infinity) return false;
    return Math.abs(y) > 2 || cars.every(o => boxDist(x,z,o) > r+.12);
  }
  function laneAt(path,t) {
    const p = routeAt(path.route,t,0,sample);
    const floor = sys.floorAt(p.x,p.z,0);
    if (!floor) return false;
    p.y = Math.max(.03,floor.y);
    for (const s of [-1.65,0,1.65]) {
      const x = p.x+p.dx*s, z = p.z+p.dz*s;
      if (!sys.floorAt(x,z,p.y) || !clear(x,z,p.y,1)) return false;
      if (Math.abs(player.y-p.y)<2 && Math.hypot(x-player.x,z-player.z)<1.6) return false;
    }
    return true;
  }
  function renderCar(travel, speed) {
    const {x,y,z,dx,dz} = sample;
    car.heading = Math.atan2(dx,dz);
    car.ph.spin += travel/car.spec.wr;
    car.controls.brake = speed < 9 ? 1 : 0;
    Object.assign(car.pos,{x,y,z});
    Object.assign(box,{x,z,sh:dx,ch:dz,speed});
    car.render();
    focus.copy(car.group.position);
  }
  function sendCar() {
    if (Math.abs(incident.y) > 1 || phys.ceilingAbove(incident.x,incident.z,incident.y+.2,incident.y+14)<Infinity) return false;
    for (const path of approaches(osm.roads,incident)) {
      // Don't create a car on top of another one, or just behind a queue.
      if (![9,6,3,0].every(d => laneAt(path,path.start+d))) continue;
      lane = path;
      lane.t = lane.start;
      if (!car) {
        car = createDriveCar({ THREE, scene:group, phys, relief, sys, x:sample.x, z:sample.z, color:0xffffff });
        car.driven = true;
        lights = markCar(car);
      }
      car.group.visible = true;
      box = {ref:car, hw:car.spec.W/2, hl:car.spec.L/2, fwd:1};
      renderCar(0,11);
      return true;
    }
    return false;
  }
  function foot(x,z,y) {
    const ground = phys.support(x,z,y+.32);
    if (Math.abs(ground.y-y)>.35 || ground.s?.move || !clear(x,z,ground.y,.31)) return null;
    return {x,z,y:ground.y,surface:ground.s};
  }
  function sendOfficer() {
    if (box) {
      // Pick a clear door on the side facing the incident.
      const side = Math.sign((incident.x-box.x)*box.ch-(incident.z-box.z)*box.sh) || 1;
      for (const k of [side,-side]) {
        person = foot(box.x+box.ch*k*1.45,box.z-box.sh*k*1.45,car.pos.y);
        if (person) break;
      }
    } else {
      // Trace back from the incident to guarantee a clear corridor on this storey.
      for (let i=0; i<24; i++) {
        const a = incident.yaw+Math.ceil(i/2)*(i%2 ? 1 : -1)*Math.PI/12;
        let current = incident;
        for (let d=.4; d<=11; d+=.4) {
          const next = foot(incident.x-d*Math.sin(a),incident.z-d*Math.cos(a),current.y);
          if (!next) break;
          current = next;
        }
        if (!person || distance(incident,current)>distance(incident,person)) person = current;
        if (distance(person,incident)>9) break;
      }
      if (distance(person,incident)<1.6) person = null;
    }
    if (!person) return false;
    officer ??= createOfficer(group);
    person.yaw = Math.atan2(incident.x-person.x,incident.z-person.z);
    person.walked = 0;
    return true;
  }
  function walk(dt) {
    const remaining = distance(incident,person)-2.1;
    const step = Math.min(2.15*dt,remaining);
    let moving = false, yaw = Math.atan2(player.x-person.x,player.z-person.z);
    if (step>.0001) {
      const goal = Math.atan2(incident.x-person.x,incident.z-person.z);
      // Step around poles and the nose of the car. Every candidate must
      // still move closer and stay on the same supported floor.
      for (const angle of [0,.54,-.54,1,-1,1.48,-1.48]) {
        const a = goal+angle;
        const x = person.x+Math.sin(a)*step, z = person.z+Math.cos(a)*step;
        const next = foot(x,z,person.y);
        if (!next || (box && boxDist(x,z,box)<.36) || distance(next,player)<.95) continue;
        Object.assign(person,next);
        person.walked += step;
        moving = true; yaw = a;
        break;
      }
    }
    if (!box && dt>0 && (remaining<.01 || age>5)) state = 'arrived';
    person.yaw += Math.atan2(Math.sin(yaw-person.yaw),Math.cos(yaw-person.yaw))*Math.min(1,dt*8);
    officer.draw(person,relief(person.x,person.z),moving);
    shadows.add(person.x,person.y,person.z,person.surface,person.yaw,.38);
    if (!box) focus.set(person.x,person.y+relief(person.x,person.z),person.z);
  }
  function reset() {
    state = 'idle'; group.visible = false;
    box = lane = person = null;
    if (officer) officer.mesh.visible = false;
    if (car) car.group.visible = false;
  }
  function notify() {
    quiet = 0;
    if (state !== 'idle') return;
    incident = {x:player.x,y:player.y,z:player.z,yaw:player.yaw};
    age = 0; obstacles();
    if (!sendCar() && !sendOfficer()) return;
    if (!shadows) { shadows = groundShadows(THREE,2,'출동 그림자'); group.add(shadows.mesh); }
    state = 'approaching'; group.visible = true;
    update(0);
  }
  function update(dt) {
    if (state === 'idle') return;
    age += dt; quiet += dt;
    if (quiet>22 || distance(incident,player)>95) return reset();
    obstacles();
    if (box) {
      if (lane && dt>0) {
        const remain = lane.stop-lane.t;
        const speed = Math.min(11,Math.sqrt(12*Math.max(0,remain)));
        const travel = Math.min(remain,speed*dt);
        if (laneAt(lane,lane.t+travel)) {
          lane.t += travel;
          renderCar(travel,speed);
        } else lane.stop = lane.t;
        if (lane.t >= lane.stop) {
          state = 'arrived'; lane = null; box.speed = 0;
          sendOfficer();
        }
      }
      shadows.add(box.x,car.pos.y,box.z,null,car.heading,.65,1.3,2.95);
      lights(age,camera,!person);
    }
    if (person) walk(dt);
    shadows.draw();
  }
  return { notify, update, reset, get state(){return state;}, get car(){return box;},
    get position(){return state==='idle'?null:focus;} };
}
