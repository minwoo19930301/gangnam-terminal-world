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

export function createPatrol({ scene, player, phys, relief, osm, traffic, parked, camera, driveSys, onContact, canStrike }) {
  const group = new THREE.Group();
  group.name = '현장 출동';
  group.visible = false;
  scene.add(group);
  let state = 'idle', age = 0, lost = 0, incident, lane, car, officer, shadows;
  let box = null, person = null;
  const sample = {}, focus = new THREE.Vector3(), probe = {};
  const sys = driveSys ?? createDriveWorld(phys);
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
    for (const o of cars) {
      if (Math.abs(x-o.x)>o.hl+o.hw+r+.12 || Math.abs(z-o.z)>o.hl+o.hw+r+.12) continue;
      if (Math.abs(y-(o.ref?.pos?.y ?? 0))<2 && boxDist(x,z,o)<=r+.12) return false;
    }
    return true;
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
        // The vehicle's physics and disposal stay with the driving scene.
        // Only its presentation and motion belong to the incident until F.
        car = createDriveCar({ THREE, scene, phys, relief, sys, x:sample.x, z:sample.z, color:0xffffff });
        group.add(car.group);
        markCar(car);
      }
      car.driven = true;
      car.group.visible = true;
      box = {ref:car, hw:car.spec.W/2, hl:car.spec.L/2, fwd:1};
      renderCar(0,11);
      return true;
    }
    return false;
  }
  function foot(x,z,y,pad=0) {
    if (box && boxDist(x,z,box)<.4+pad) return null;
    const ground = phys.support(x,z,y+.32);
    if (Math.abs(ground.y-y)>.35 || ground.s?.move || !clear(x,z,ground.y,.31+pad)) return null;
    return {x,z,y:ground.y,surface:ground.s};
  }
  function sendOfficer() {
    if (box) {
      // Prefer a clear door on the side facing the player's current position.
      const side = Math.sign((player.x-box.x)*box.ch-(player.z-box.z)*box.sh) || 1;
      for (const [k,t] of [[side,.25],[-side,.25],[side,-1],[-side,-1],[0,-3.2],[0,3.2]]) {
        const p = foot(box.x+box.ch*k*1.54+box.sh*t,box.z-box.sh*k*1.54+box.ch*t,car.pos.y);
        if (p && distance(p,player)>.8) { person=p; break; }
      }
    }
    if (!person) {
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
    person.yaw = Math.atan2(player.x-person.x,player.z-person.z);
    person.speed = person.phase = person.retry = 0;
    Object.assign(person, {path:[], alive:true, height:1.8, hp:100, down:0, fall:0, swing:0, readyAt:age+.5});
    return true;
  }
  // Probe the whole step, including the middle of diagonal grid edges.
  // A thin wall or a missing section of floor must block the same shortcut
  // that would be blocked for the walker.
  // Leave a small margin in the plan so the shorter animation steps don't
  // catch a corner that lay between two probes.
  function trace(from,to,limit=Infinity,pad=.06) {
    const range = distance(from,to), length = Math.min(limit,range);
    const n = Math.ceil(length/.32);
    let point = from;
    for (let i=1; i<=n; i++) {
      const t = length/range*i/n;
      point = foot(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t,point.y,pad);
      if (!point) return null;
    }
    return point;
  }

  // Only plan when a direct step is blocked. The search is local and split
  // across frames, as each edge probes the live collision and support grids.
  function* detour(start,target) {
    const root = {x:start.x,y:start.y,z:start.z,i:0,j:0,cost:0,score:0};
    const open = [root], visited = new Set([0]);
    const radius = Math.max(1.35,distance(root,target)-3);
    for (let count=0; open.length && count<240; count++) {
      if (count && count%20===0) yield;
      let best = 0;
      for (let k=1; k<open.length; k++) if (open[k].score < open[best].score) best = k;
      const [node] = open.splice(best,1);
      if (distance(node,target)<=radius) {
        const path = [];
        for (let n=node; n.parent; n=n.parent) path.push(n);
        return path.reverse();
      }
      for (let u=-1; u<=1; u++) for (let v=-1; v<=1; v++) {
        const i=node.i+u, j=node.j+v, key=i*1024+j;
        if (visited.has(key)) continue;
        const next = trace(node,{x:root.x+i*.62,z:root.z+j*.62});
        if (!next) continue;
        visited.add(key);
        const cost = node.cost + distance(node,next);
        open.push({...next,i,j,cost,parent:node,score:cost+1.5*distance(next,target)});
      }
    }
    return [];
  }

  function waypoint(p,remaining) {
    if (remaining<=.01) { p.search = null; p.path.length = 0; return null; }
    if (p.target && distance(p.target,player)>3) {
      p.search = null; p.path.length = 0; p.retry = 0;
    }
    while (p.path.length && distance(p,p.path[0])<.05) p.path.shift();
    if (!p.path.length) {
      if (trace(p,player,Math.min(remaining,1.35))) {
        p.search = null;
        return player;
      }
      if (age < p.retry) return null;
      if (!p.search) {
        p.target = {x:player.x,z:player.z};
        p.search = detour(p,p.target);
      }
      const result = p.search.next();
      if (!result.done) return null;
      p.search = null;
      p.path = result.value;
      if (!p.path.length) { p.retry = age+.55; return null; }
    }
    // Smooth the grid turns without cutting through a corner.
    for (let i=Math.min(4,p.path.length-1); i>0; i--) {
      if (trace(p,p.path[i])) { p.path.splice(0,i); break; }
    }
    return p.path[0];
  }

  function react(amount) {
    if (!person?.alive || person.down || !(amount>0)) return;
    person.hp = Math.max(0,person.hp-amount);
    if (person.hp) return;
    Object.assign(person,{down:3,alive:false,speed:0,swing:0});
    state = 'down';
  }

  // Check the floor and intervening walls again at contact. Stepping
  // away during the animation, or entering a car, cancels the hit.
  function encounter(p,dt,occupied) {
    if (!onContact || occupied || (canStrike && !canStrike())) { p.swing=0; return; }
    const close = () => distance(p,player)<1.65 && Math.abs(p.y-player.y)<.52 &&
      Math.cos(Math.atan2(player.x-p.x,player.z-p.z)-p.yaw)>.65 && !!trace(p,player,Infinity,0);
    if (!p.swing && (age<p.readyAt || !close())) return;
    const phase = p.swing + dt/.82;
    if (p.swing<.6 && phase>=.6 && close()) onContact();
    p.swing = phase>=1 ? 0 : phase;
    if (!p.swing) p.readyAt = age+.64;
  }
  function pursue(dt) {
    const p = person, range = distance(player,p);
    if (p.down) {
      p.down = Math.max(0,p.down-dt);
      p.fall = Math.min(1,p.fall+dt/.54);
      officer.draw(p,relief(p.x,p.z),0);
      if (!p.down) reset();
      return;
    }
    // Once the player boards, stop outside the body instead of trying to
    // route to a point inside the cabin.
    const occupied = cars.find(o=>o.ref?.driven && boxDist(player.x,player.z,o)<.01);
    const remaining = occupied ? boxDist(p.x,p.z,occupied)-.75 : range-1.35;
    const goal = waypoint(p,remaining), face = goal ?? player;
    const yaw = Math.atan2(face.x-p.x,face.z-p.z), delta = yaw-p.yaw;
    const turn = Math.atan2(Math.sin(delta),Math.cos(delta));
    p.yaw += THREE.MathUtils.clamp(turn,-dt*7,dt*7);
    const speed = goal ? Math.min(5.6,Math.sqrt(16*remaining))*Math.max(0,Math.cos(turn)) : 0;
    p.speed += THREE.MathUtils.clamp(speed-p.speed,-dt*9,dt*6);
    let travel = 0;
    if (goal && dt>0 && Math.abs(turn)<1.25) {
      const step = Math.min(p.speed*dt,goal===player ? remaining : distance(p,goal));
      const next = trace(p,goal,step,0);
      if (next) {
        travel = distance(p,next);
        Object.assign(p,next);
      } else {
        // A moving car may have closed a gap since the path was planned.
        p.path.length = 0;
        p.speed = 0;
      }
    }
    encounter(p,dt,occupied);
    const rise = relief(p.x,p.z);
    officer.draw(p,rise,travel);
    shadows.add(p.x,p.y,p.z,p.surface,p.yaw,.38);
    focus.set(p.x,p.y+rise,p.z);
  }

  function availableCar() { return box ? car : null; }
  function takeCar(v) {
    if (!v || availableCar()!==v) return false;
    if (lane) {
      v.ph.vx = v.speed = box.speed;
      v.vel.x = box.sh * box.speed;
      v.vel.z = box.ch * box.speed;
      lane = null;
      if (sendOfficer()) state = 'pursuing';
    }
    v.patrolLights(age,camera,false);
    scene.add(v.group);
    car = box = null;
    if (!person) reset();
    return true;
  }

  function reset() {
    state = 'idle'; group.visible = false;
    box = lane = person = null;
    if (officer) officer.mesh.visible = false;
    if (car) car.group.visible = false;
  }
  function notify() {
    lost = 0;
    if (state !== 'idle') return;
    incident = {x:player.x,y:player.y,z:player.z,yaw:player.yaw};
    age = 0; obstacles();
    if (!sendCar() && !sendOfficer()) return;
    if (!shadows) { shadows = groundShadows(THREE,2,'출동 그림자'); group.add(shadows.mesh); }
    state = lane ? 'approaching' : 'pursuing'; group.visible = true;
    update(0);
  }
  function update(dt) {
    if (state === 'idle') return;
    age += dt;
    const origin = person ?? incident;
    lost = Math.abs(origin.y-player.y)>3 || distance(origin,player)>85 ? lost+dt : 0;
    if (lost>5) return reset();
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
          lane = null; box.speed = 0;
          car.controls.brake = 1;
          car.render();
          if (!sendOfficer()) return reset();
          state = 'pursuing';
        }
      }
      shadows.add(box.x,car.pos.y,box.z,null,car.heading,.65,1.3,2.95);
      car.patrolLights(age,camera,!person);
    }
    if (person) pursue(dt);
    shadows.draw();
  }
  return {
    notify, update, reset, takeCar, react,
    get state(){ return state; },
    get car(){ return box; },
    get availableCar(){ return availableCar(); },
    get officer(){ return person; },
    get position(){ return state==='idle' ? null : focus; },
  };
}
