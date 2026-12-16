// One incident owns the roadside vehicles, squad, and shared recovery clock.
// Every arriving officer must consume a seat from a real vehicle in this scene.
import * as THREE from 'three';
import { routeAt, boxDist } from '../traffic-react.js';
import { createDriveWorld } from '../drive/world.js';
import { createDriveCar } from '../drive/vehicle.js';
import { groundShadows } from '../ground-shadows.js';
import { markCar, createOfficer } from './patrol-models.js';

const MAX_OFFICERS = 4, MAX_CARS = 4;
const MIN_APPROACH = 5, EXIT_DELAY = .45, MAX_STOP_DISTANCE = 34;
const STREETS = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'service', 'living_street']);
const distance = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);

// Fit each candidate to an actual lane centre, respecting one-way traffic.
// A short way ending just before the closest point can be a better approach
// than the way starting there. Score the stopping point, not the road axis.
function approaches(roads, at, units) {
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
    if (way.nearest > 36) continue;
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
    if (along < 13) continue;
    const route = {pts,cum,L:cum.at(-1)};
    // Prefer another clear approach. On a single street leave enough
    // space between cars to walk between their bumpers.
    let stop = along-5.5;
    const end = routeAt(route,stop,0,{});
    let queue = 0;
    while (stop>=7 && units.some(u=>distance(u,end)<7)) {
      stop -= 7.5;
      queue++;
      routeAt(route,stop,0,end);
    }
    if (stop<7) continue;
    const start = Math.max(.01,stop-36);
    const d = distance(end,at);
    if (d > MAX_STOP_DISTANCE) continue;
    const behind = ((end.x-at.x)*Math.sin(at.yaw) + (end.z-at.z)*Math.cos(at.yaw))/(d||1);
    // Prefer a stopping point in front of the player over a car hidden
    // behind them. Keep the same lane if no other approach is clear.
    const score = d + 7*behind + (behind>0 ? 7 : 0) + 8*queue + (r.hw === 'service' ? 8 : 0);
    options.push({route,start,stop,score});
  }
  return options.sort((a,b) => a.score-b.score);
}

export function createPatrol({ scene, player, phys, relief, osm, traffic, parked, camera, driveSys, onContact, canStrike, isInterior = false }) {
  const group = new THREE.Group();
  group.name = '현장 출동';
  group.visible = false;
  scene.add(group);
  let state = 'idle', age = 0, incident, incoming = null, shadows;
  let nextArrival, target, nextEscalation, nextContact;
  // Each vehicle has its own collision box and a finite list of occupied
  // seats. Never refill a parked unit, even if its crew leaves the scene.
  const units = [], pool = [];
  let fatigue, nextWithdrawal, lastX, lastZ;
  const people = [], models = [];
  const lead = () => people.find(p=>p.alive) ?? people[0] ?? null;
  const strength = () => people.reduce((n,p)=>n+Number(p.alive),0);
  const sample = {}, focus = new THREE.Vector3(), probe = {};
  const sys = driveSys ?? createDriveWorld(phys);
  const cars = [];
  function obstacles() {
    cars.length = 0;
    for (const list of [traffic?.near, parked?.()]) if (list) {
      for (const o of list) if (!units.includes(o)) cars.push(o);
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
  function laneAt(path,t,level) {
    const p = routeAt(path.route,t,0,sample);
    const floor = sys.floorAt(p.x,p.z,level);
    if (!floor) return false;
    p.y = floor.y + .03;
    for (const u of units) {
      if (u !== incoming && distance(u,p)<6.25 && Math.abs(u.ref.pos.y-p.y)<2) return false;
    }
    for (const s of [-1.65,0,1.65]) {
      const x = p.x+p.dx*s, z = p.z+p.dz*s;
      if (!sys.floorAt(x,z,p.y) || !clear(x,z,p.y,1)) return false;
      if (Math.abs(player.y-p.y)<2 && Math.hypot(x-player.x,z-player.z)<1.6) return false;
      if (people.some(w=>Math.abs(w.y-p.y)<2 && Math.hypot(x-w.x,z-w.z)<1.5)) return false;
    }
    return true;
  }
  function renderCar(box, travel, speed) {
    const car = box.ref;
    const {x,y,z,dx,dz} = sample;
    car.heading = Math.atan2(dx,dz);
    car.ph.spin += travel/car.spec.wr;
    car.controls.brake = speed < 9 ? 1 : 0;
    Object.assign(car.pos,{x,y,z});
    Object.assign(box,{x,z,sh:dx,ch:dz,speed});
    car.render();
    focus.copy(car.group.position);
  }
  function parkOffScene(u) {
    u.ref.group.visible = false;
    pool.push(u.ref);
    units.splice(units.indexOf(u),1);
  }
  function sendCar(paths = approaches(osm.roads,player,units)) {
    // Probe the actual storey under the player, even during a jump. A shelter
    // or an elevated roadway is still a road, while a basement has no lane.
    const level = phys.support(player.x,player.z,player.y+.15,sys.accept).y;
    if (!Number.isFinite(level)) return false;
    for (const path of paths) {
      // In a traffic queue, move to a shorter clear stretch of the same
      // lane. Never skip the patrol car and materialize a walker instead.
      while (path.stop-path.start>=7 && ![6,3,0].every(d=>laneAt(path,path.start+d,level))) path.start+=3;
      if (path.stop-path.start<7) continue;
      // Long incidents may outlast several crews. Retire an empty vehicle
      // away from the player before borrowing its model for another run.
      if (units.length>=MAX_CARS) {
        const old = units.find(u=>!u.seats.length && boxDist(player.x,player.z,u)>6);
        if (!old) return false;
        parkOffScene(old);
      }
      let car = pool.shift();
      if (!car) {
        car = createDriveCar({ THREE, scene, phys, relief, sys, x:sample.x, z:sample.z, color:0xffffff });
        group.add(car.group);
        markCar(car);
      }
      car.driven = true;
      car.group.visible = true;
      path.t = path.start;
      incoming = {ref:car, hw:car.spec.W/2, hl:car.spec.L/2, fwd:1, lane:path, seats:[1,-1], start:age};
      units.push(incoming);
      renderCar(incoming,0,11);
      return true;
    }
    return false;
  }
  function foot(x,z,y,pad=0) {
    for (const u of units) if (Math.abs(u.ref.pos.y-y)<2 && boxDist(x,z,u)<.4+pad) return null;
    const ground = phys.support(x,z,y+.32);
    if (Math.abs(ground.y-y)>.35 || ground.s?.move || !clear(x,z,ground.y,.31+pad)) return null;
    return {x,z,y:ground.y,surface:ground.s};
  }
  function sendOfficer(box) {
    if (people.length>=MAX_OFFICERS || !units.includes(box) || box === incoming ||
        !group.visible || !box.ref.group.visible || box.ref.group.parent !== group) return false;
    const free = p => p && distance(p,player)>.85 && people.every(w=>distance(w,p)>.8);
    let person;
    // Consume one front seat, and only if that side's door is clear.
    for (const side of box.seats) {
      for (const t of [.25,-1]) {
        const p = foot(box.x+box.ch*side*1.54+box.sh*t, box.z-box.sh*side*1.54+box.ch*t, box.ref.pos.y);
        if (free(p)) { person=p; break; }
      }
      if (person) {
        box.seats.splice(box.seats.indexOf(side),1);
        break;
      }
    }
    if (!person) return false;
    let model = models.find(m=>!m.mesh.visible);
    if (!model) {
      model = createOfficer(group,models.length);
      models.push(model);
    }
    person.yaw = Math.atan2(player.x-person.x,player.z-person.z);
    person.speed = person.phase = person.retry = 0;
    Object.assign(person, {model, opacity:1, path:[], alive:true, height:1.8, hp:100, down:0, fall:0, swing:0, readyAt:age+.5});
    people.push(person);
    model.draw(person,relief(person.x,person.z));
    state = 'pursuing';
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

  function react(amount,p=lead()) {
    if (!p?.alive || !people.includes(p) || !(amount>0)) return;
    p.hp = Math.max(0,p.hp-amount);
    if (p.hp) return;
    Object.assign(p,{down:3,alive:false,speed:0,swing:0});
    if (!strength()) state = 'down';
    // Replace the lost member and call in additional support, in stages.
    target = Math.min(MAX_OFFICERS,target+1);
    nextArrival = age+1.15;
    fatigue = 0;
  }

  // Check the floor and intervening walls again at contact. Stepping
  // away during the animation, or entering a car, cancels the hit.
  function encounter(p,dt,occupied) {
    if (!onContact || occupied || (canStrike && !canStrike())) { p.swing=0; return; }
    const close = () => distance(p,player)<1.65 && Math.abs(p.y-player.y)<.52 &&
      Math.cos(Math.atan2(player.x-p.x,player.z-p.z)-p.yaw)>.65 && !!trace(p,player,Infinity,0);
    if (!p.swing && (age<Math.max(p.readyAt,nextContact) || !close())) return;
    const phase = p.swing + dt/.82;
    if (p.swing<.6 && phase>=.6 && age>=nextContact && close()) {
      nextContact = age+.74;
      onContact();
    }
    p.swing = phase>=1 ? 0 : phase;
    if (!p.swing) p.readyAt = age+.64;
  }
  // Try a short step around another member instead of stacking rigs in
  // the same place. Each alternative still has to pass the wall/floor test.
  function stepAround(p,goal,step) {
    const open = point => people.every(w=>w===p || !w.alive || distance(w,point)>.68);
    const next = trace(p,goal,step,0);
    if (!next || open(next)) return next;
    const dx = next.x-p.x, dz = next.z-p.z;
    for (const angle of [.85,-.85,1.55,-1.55]) {
      const c = Math.cos(angle), s = Math.sin(angle);
      const to = {x:p.x+dx*c+dz*s, z:p.z+dz*c-dx*s};
      if (open(to) && distance(to,player)>1.1) return trace(p,to,step,0);
    }
    return p;
  }

  function pursue(p,dt,occupied) {
    const range = distance(player,p);
    if (!p.alive) {
      p.down = Math.max(0,p.down-dt);
      p.fall = Math.min(1,p.fall+dt/.54);
      p.opacity = Math.min(1,p.down/.45);
      p.model.draw(p,relief(p.x,p.z),0);
      return;
    }
    const remaining = occupied ? boxDist(p.x,p.z,occupied)-.75 : range-1.35;
    const goal = waypoint(p,remaining), face = goal ?? player;
    const yaw = Math.atan2(face.x-p.x,face.z-p.z), delta = yaw-p.yaw;
    const turn = Math.atan2(Math.sin(delta),Math.cos(delta));
    p.yaw += THREE.MathUtils.clamp(turn,-dt*7,dt*7);
    // The player sprints at 7 m/s. Sustained separation slows the squad.
    const limit = 5.2 - 2.9*THREE.MathUtils.smoothstep(fatigue,2,9);
    const speed = goal ? Math.min(limit,Math.sqrt(16*remaining))*Math.max(0,Math.cos(turn)) : 0;
    p.speed += THREE.MathUtils.clamp(speed-p.speed,-dt*9,dt*6);
    let travel = 0;
    if (goal && dt>0 && Math.abs(turn)<1.25) {
      const step = Math.min(p.speed*dt,goal===player ? remaining : distance(p,goal));
      const next = stepAround(p,goal,step);
      if (next) {
        travel = distance(p,next);
        if (travel) Object.assign(p,next);
      } else {
        // A moving car may have closed a gap since the path was planned.
        p.path.length = 0;
        p.speed = 0;
      }
    }
    encounter(p,dt,occupied);
    p.model.draw(p,relief(p.x,p.z),travel);
    shadows.add(p.x,p.y,p.z,p.surface,p.yaw,.38*p.opacity);
  }

  function nearestCar() {
    let best = null, gap = Infinity;
    for (const u of units) {
      const d = boxDist(player.x,player.z,u);
      if (d < gap) { gap = d; best = u; }
    }
    return best;
  }
  function takeCar(v) {
    const box = units.find(u=>u.ref===v);
    if (!box) return false;
    if (incoming===box) {
      v.ph.vx = v.speed = box.speed;
      v.vel.x = box.sh * box.speed;
      v.vel.z = box.ch * box.speed;
      incoming = null;
    }
    // Only actual occupants can step out when the car is taken.
    const aboard = box.seats.length;
    for (let i=0; i<aboard; i++) if (!sendOfficer(box)) break;
    target = Math.max(target,strength());
    v.patrolLights(age,camera,false);
    scene.add(v.group);
    units.splice(units.indexOf(box),1);
    if (!people.length && !units.length) reset();
    return true;
  }

  function reset() {
    state = 'idle'; group.visible = false;
    incoming = null;
    people.length = 0;
    for (const model of models) model.mesh.visible = false;
    while (units.length) parkOffScene(units[0]);
  }

  function notify() {
    if (isInterior || player.y < -1) return;
    fatigue = 0;
    if (state !== 'idle') {
      nextWithdrawal = 0;
      return;
    }
    const paths = approaches(osm?.roads ?? [],player,units);
    if (!paths.length) return;
    incident = {x:player.x,y:player.y,z:player.z};
    lastX = player.x; lastZ = player.z;
    age = nextContact = nextWithdrawal = 0;
    target = 1;
    nextEscalation = 8;
    nextArrival = 0;
    obstacles();
    state = 'approaching';
    if (!sendCar(paths)) nextArrival = .75;
    if (!shadows) { shadows = groundShadows(THREE,MAX_OFFICERS+MAX_CARS,'출동 그림자'); group.add(shadows.mesh); }
    group.visible = true;
    update(0);
  }

  function remove(p) {
    p.model.mesh.visible = false;
    people.splice(people.indexOf(p),1);
  }

  function updateSquad(dt) {
    const speed = dt ? Math.hypot(player.x-lastX,player.z-lastZ)/dt : 0;
    lastX = player.x; lastZ = player.z;
    let nearest = Infinity, furthest = null;
    for (const p of people) {
      p.opacity = 1;
      if (!p.alive) continue;
      if (!furthest || distance(player,p)>distance(player,furthest)) furthest = p;
      if (Math.abs(player.y-p.y)<=3) nearest = Math.min(nearest,distance(player,p));
    }
    if (!furthest) nearest = Math.abs(player.y-incident.y)>3 ? Infinity : distance(player,incident);
    // Running out of reach builds fatigue. Brief stops don't immediately
    // reset it. Losing a whole storey or a city block ends the chase faster.
    const lost = nearest>85;
    const escaping = nearest>23 || (nearest>4 && speed>5.6);
    fatigue = Math.max(0,fatigue + dt*(lost ? 2.4 : escaping ? 1 : -2));
    if (!fatigue) nextWithdrawal = 0;
    if (furthest) {
      const timeLeft = Math.max((9-fatigue)/(lost ? 2.4 : 1),nextWithdrawal-age);
      furthest.opacity = THREE.MathUtils.smoothstep(timeLeft,0,.55);
    }
    if (fatigue>=9 && age>=nextWithdrawal) {
      if (!furthest) return reset();
      remove(furthest);
      target = strength();
      if (!target) return reset();
      nextWithdrawal = age + (lost ? .55 : 2.5);
    }
    if (incoming || fatigue>1) return;
    if (age>=nextEscalation) {
      target = Math.min(MAX_OFFICERS,target+1);
      nextEscalation = age+7;
    }
    if (strength()>=target || age<nextArrival) return;
    const unit = units.find(u=>u.seats.length);
    if (!unit) {
      if (!sendCar() && !people.length && age>5) return reset();
      nextArrival = age+.75;
    } else if (sendOfficer(unit)) {
      nextArrival = age+1.25;
      unit.blockedSince = null;
    } else {
      unit.blockedSince ??= age;
      if (age-unit.blockedSince>2) unit.seats.length = 0;
      nextArrival = age+.5;
    }
  }

  function update(dt) {
    if (state === 'idle') return;
    age += dt;
    obstacles();
    updateSquad(dt);
    if (state==='idle') return;
    if (incoming && dt>0) {
      const box = incoming, {lane,ref:car} = box;
      const remain = lane.stop-lane.t;
      const speed = Math.min(11,Math.sqrt(12*Math.max(0,remain)));
      const travel = Math.min(remain,speed*dt);
      if (laneAt(lane,lane.t+travel,car.pos.y)) {
        lane.t += travel;
        box.blockedSince = null;
        renderCar(box,travel,speed);
      } else if (lane.t-lane.start < MIN_APPROACH || distance(player,box)>MAX_STOP_DISTANCE) {
        // A lane can close right after dispatch. Hold the occupants in the
        // car until traffic moves, or cancel rather than opening the doors
        // immediately at the spawn point.
        box.speed = 0;
        car.controls.brake = 1;
        car.render();
        box.blockedSince ??= age;
        if (age-box.blockedSince>2) {
          incoming = null;
          parkOffScene(box);
          nextArrival = age+.75;
        }
      } else lane.stop = lane.t;
      if (lane.t >= lane.stop) {
        incoming = null; box.speed = 0;
        car.controls.brake = 1;
        car.render();
        nextArrival = age+EXIT_DELAY;
      }
    }
    for (const box of units) {
      const car = box.ref;
      shadows.add(box.x,car.pos.y,box.z,null,car.heading,.65,1.3,2.95);
      car.patrolLights(age-box.start,camera,box.seats.includes(1),box.seats.includes(-1));
    }
    // Boarded players remain inside the vehicle's collision box.
    const occupied = cars.find(o=>o.ref?.driven && boxDist(player.x,player.z,o)<.01);
    for (let i=people.length-1; i>=0; i--) {
      const p = people[i];
      pursue(p,dt,occupied);
      if (!p.alive && !p.down) remove(p);
    }
    const front = lead();
    if (front) focus.set(front.x,front.y+relief(front.x,front.z),front.z);
    shadows.draw();
  }
  return {
    notify, update, reset, takeCar, react,
    get state(){ return state; },
    get cars(){ return units; },
    get incoming(){ return incoming; },
    get car(){ return nearestCar(); },
    get availableCar(){ return nearestCar()?.ref ?? null; },
    get officer(){ return lead(); },
    get officers(){ return people; },
    get count(){ return strength(); },
    get tired(){ return fatigue>=5; },
    get position(){ return units.length || people.length ? focus : null; },
  };
}
