// Ambient pedestrians around the player, in the manner of an open-world game:
// a fixed pool walks the floor the player is on, turns at walls, kerbs and
// drops, keeps off the carriageway outdoors, and is recycled ahead of the
// player once it falls far behind. The people are those of js/crowd.js (Seoul in December, js/seoul-wardrobe.js):
// within FAR_LOD metres of the camera the full skinned mesh, beyond it the simplified one (the source's near and
// far crowd, with its 46 / 41 m hysteresis); two instanced draws per person model, packed every frame with the
// walkers in view only.
// A car the player drives or left in their way: they step aside or stop (carThreat below).
import { crowdBatch, crowdModels, lookOf, FAR_LOD } from './crowd.js';
import { visitorScale } from './visitors.js';
import { heightFor } from './people-look.js';
import { streetLook } from './seoul-wardrobe.js';

const CAR = new Set(['motorway','trunk','trunk_link','primary','primary_link','secondary','secondary_link',
  'tertiary','tertiary_link','residential','unclassified','service','busway','living_street']);
const CELL = 20, NEAR = 10, FAR = 48, LOSE = 62, RADIUS = .3;

// Carriageway centre lines with their half widths, in 20 m cells.
function carriageways(osm) {
  const cells = new Map();
  for (const r of osm?.roads || []) {
    if (!CAR.has(r.hw) || r.bridge || r.tunnel || (r.layer ?? 0) !== 0) continue;
    const half = (r.width || (r.lanes || 2) * 3.2) / 2;
    for (let i = 1; i < r.pts.length; i++) {
      const [ax,az] = r.pts[i-1], [bx,bz] = r.pts[i], seg = [ax,az,bx,bz,half];
      for (let cx = Math.floor((Math.min(ax,bx)-half)/CELL); cx <= Math.floor((Math.max(ax,bx)+half)/CELL); cx++)
        for (let cz = Math.floor((Math.min(az,bz)-half)/CELL); cz <= Math.floor((Math.max(az,bz)+half)/CELL); cz++) {
          const k = cx*100003+cz; (cells.get(k) || cells.set(k,[]).get(k)).push(seg);
        }
    }
  }
  return (x, z) => {
    for (const [ax,az,bx,bz,half] of cells.get(Math.floor(x/CELL)*100003+Math.floor(z/CELL)) || []) {
      const dx = bx-ax, dz = bz-az, l = dx*dx+dz*dz;
      const t = l ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)) : 0;
      const ex = x-ax-t*dx, ez = z-az-t*dz;
      if (ex*ex+ez*ez < half*half) return true;
    }
    return false;
  };
}

export function createPedestrians({ THREE, scene, phys, osm, count = 120, relief = () => 0 }) {
  const onRoad = carriageways(osm);
  const per = Math.ceil(count/crowdModels.length);
  // per model: a near and a far batch, each filled from slot 0 with the walkers in view at that level
  const batches = crowdModels.map((m, i) => [false, true].map(far => {
    const b = crowdBatch(THREE, i, per, { far, street: true });
    b.mesh.name = 'Pedestrians ' + m.name + (far ? ' far' : '');
    b.mesh.frustumCulled = false; b.mesh.count = 0;
    scene.add(b.mesh);
    return b;
  }));
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0);
  const point = new THREE.Vector3(), scale = new THREE.Vector3();
  const forward = new THREE.Vector3(), frustum = new THREE.Frustum(), viewProj = new THREE.Matrix4(), sphere = new THREE.Sphere(new THREE.Vector3(), 1.2);
  const walkers = [];
  crowdModels.forEach((model, mi) => { for (let j = 0; j < per; j++)
    walkers.push({ mi, model, alive: false, wait: Math.random()*2, far: false, anim: [0, 0, 0, 0], look: 0, top: [0, 0, 0], bottom: [0, 0, 0], m: new Float32Array(16) }); });
  // the clip a walker plays: as js/crowd.js play(), kept on the walker until it is packed into a batch
  function play(w, clip, phase, pace = 1) {
    const c = w.model.clips[clip]; w.anim[0] = c.start * 100 + c.frames; w.anim[2] = phase; w.anim[3] = pace / c.duration;
  }
  const color = new THREE.Color();
  function dress(w, hash) {
    const { row, look: original } = lookOf(w.mi, hash), look = streetLook(w.model.name, row, original); w.look = row;
    color.setHex(look.top); w.top[0] = color.r; w.top[1] = color.g; w.top[2] = color.b;
    color.setHex(look.legs); w.bottom[0] = color.r; w.bottom[1] = color.g; w.bottom[2] = color.b;
    w.lookInfo = look;
  }
  const stat = { near: 0, far: 0, out: 0 };
  // every walker in view into its level's batch, from slot 0
  function pack(camera) {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const cx = camera.position.x, cz = camera.position.z;
    for (const pair of batches) for (const b of pair) b.mesh.count = 0;
    stat.near = stat.far = stat.out = 0;
    for (const w of walkers) {
      if (!w.alive) continue;
      const d = Math.hypot(w.x - cx, w.z - cz);
      // the source's hysteresis: far beyond FAR_LOD + 1 m, near again inside FAR_LOD - 4 m
      if (!w.far && d > FAR_LOD + 1) w.far = true; else if (w.far && d < FAR_LOD - 4) w.far = false;
      sphere.center.set(w.x, w.y + relief(w.x, w.z) + .9, w.z);
      if (d > 3 && !frustum.intersectsSphere(sphere)) { stat.out++; continue; }
      const b = batches[w.mi][w.far ? 1 : 0], k = b.mesh.count++;
      b.mesh.instanceMatrix.array.set(w.m, k * 16);
      b.anim.array.set(w.anim, k * 4); b.look.array[k] = w.look;
      b.tints[0].array.set(w.top, k * 3); b.tints[1].array.set(w.bottom, k * 3);
      w.far ? stat.far++ : stat.near++;
    }
    for (const pair of batches) for (const b of pair) {
      b.mesh.visible = b.mesh.count > 0;   // (an empty instanced mesh still costs a draw call's set-up)
      if (!b.mesh.count) continue;
      b.mesh.instanceMatrix.needsUpdate = b.anim.needsUpdate = b.look.needsUpdate = b.tints[0].needsUpdate = b.tints[1].needsUpdate = true;
    }
  }
  function place(w) {
    matrix.compose(point.set(w.x, w.y, w.z), rotation.setFromAxisAngle(up, w.facing), visitorScale(w.hash, w.height, scale, w.model.height));
    matrix.toArray(w.m);
  }
  const probe = { x: 0, z: 0 };
  function clear(x, y, z) {
    probe.x = x; probe.z = z;
    phys.resolve(probe, RADIUS, y + .3, y + 1.7, .3);
    return Math.abs(probe.x - x) + Math.abs(probe.z - z) < .02;
  }
  // A walkable spot on the same storey as `level`, off the carriageway.
  function ground(x, z, level) {
    const s = phys.support(x, z, level + .45);
    if (s.y === -Infinity || Math.abs(s.y - level) > .4) return null;
    if (s.s?.move) return null; // escalator treads
    if (s.y < 1 && s.y > -1 && onRoad(x, z)) return null;
    return s.y;
  }
  function spawn(w, player, camera) {
    camera.getWorldDirection(forward);
    for (let tries = 0; tries < 8; tries++) {
      const angle = Math.random()*Math.PI*2, r = NEAR + Math.random()*(FAR-NEAR);
      const x = player.x + Math.cos(angle)*r, z = player.z + Math.sin(angle)*r;
      // Close by, people appear only out of sight, as they would round a corner.
      if (r < 26 && (x-player.x)*forward.x + (z-player.z)*forward.z > 0) continue;
      const y = ground(x, z, player.y);
      if (y === null || !clear(x, y, z)) continue;
      const hash = (Math.random()*4294967296) >>> 0;
      // A city stroll, 1.0 to 1.3 m/s: the clip is baked at the model's speed; pace and height scale it, so the feet stay planted.
      const pace = .8 + Math.random()*.2, height = heightFor(w.model, hash);
      Object.assign(w, { alive: true, x, y, z, heading: Math.random()*Math.PI*2, far: false,
        speed: w.model.speed*pace*height/w.model.height, height, hash, wander: 2 + Math.random()*5 });
      w.facing = w.heading;
      dress(w, hash);
      play(w, 'walk', Math.random(), pace); w.pace = pace; w.clip = 'walk';
      return true;
    }
    return false;
  }
  // A car coming at a walker (cars: [{ x, z, sh, ch, hl, hw, speed }], the player's car): in its path ahead the
  // walker steps aside, away from the car's centre line; beside it, or with the car close and slow, they stop and
  // wait. Only walkers within 14 m of a car are tested.
  const DODGE = 2.4;
  function carThreat(w, cars) {
    for (const o of cars) {
      const ex = w.x - o.x, ez = w.z - o.z;
      if (ex * ex + ez * ez > 14 * 14) continue;
      const along = ex * o.sh + ez * o.ch, across = ex * o.ch - ez * o.sh, sp = o.speed;
      if (sp < 0.3) { if (Math.abs(along) < o.hl + .6 && Math.abs(across) < o.hw + .6) return { o, side: Math.sign(across) || 1, dodge: true }; continue; }
      const dir = o.fwd ?? 1, ahead = along * dir;   // (a car reversing comes at the walkers behind it)
      if (ahead > -o.hl - .5 && ahead < o.hl + 2 + sp * 1.4 && Math.abs(across) < o.hw + 1.3) return { o, side: Math.sign(across) || (w.hash & 1 ? 1 : -1), dodge: true };
      if (ahead > -o.hl && ahead < o.hl + 4 + sp * 2 && Math.abs(across) < o.hw + 3.5) return { o, dodge: false };
    }
    return null;
  }
  function update(dt, player, camera, cars = null) {
    dt = Math.min(dt, .1);
    let spawned = 0;
    for (const w of walkers) {
      if (!w.alive) {
        if ((w.wait -= dt) > 0 || spawned > 3) continue;
        spawned++;
        if (!spawn(w, player, camera)) { w.wait = .5; continue; }
      } else if (Math.hypot(w.x-player.x, w.z-player.z) > LOSE || Math.abs(w.y-player.y) > 3) {
        w.alive = false; w.wait = Math.random(); continue;
      }
      const threat = cars?.length ? carThreat(w, cars) : null;
      if (threat?.dodge) {
        // a quick step to the side, away from the car's centre line, facing the way they step
        const o = threat.o, dx = o.ch * threat.side, dz = -o.sh * threat.side;
        const nx = w.x + dx*DODGE*dt, nz = w.z + dz*DODGE*dt, y = ground(nx, nz, w.y);
        if (y !== null && clear(nx, y, nz)) { w.x = nx; w.z = nz; w.y += (y - w.y)*Math.min(1, dt*12); }
        else { const bx = w.x - (o.sh*(o.fwd ?? 1))*DODGE*dt, bz = w.z - (o.ch*(o.fwd ?? 1))*DODGE*dt, by = ground(bx, bz, w.y); if (by !== null && clear(bx, by, bz)) { w.x = bx; w.z = bz; } }
        w.heading = Math.atan2(dx, dz); w.dodged = (w.dodged || 0) + dt; w.waitCar = .8;
        if (w.clip !== 'dodge') { play(w, 'walk', Math.random(), 1.35); w.clip = 'dodge'; }
      } else if (threat || (w.waitCar ??= 0) > 0) {
        w.waitCar = threat ? .8 : w.waitCar - dt;   // stand and let it pass
        if (threat) w.stopped = (w.stopped || 0) + dt;
        if (w.clip !== 'idle') { play(w, 'idle', Math.random(), 1); w.clip = 'idle'; }
      }
      if (threat || w.waitCar > 0) {
        let d = w.heading - w.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); w.facing += d*Math.min(1, dt*8);
        place(w);
        continue;
      }
      if (w.clip !== 'walk') { play(w, 'walk', Math.random(), w.pace || .9); w.clip = 'walk'; }
      if ((w.wander -= dt) < 0) { w.heading += (Math.random()-.5)*1.2; w.wander = 3 + Math.random()*6; }
      const sx = Math.sin(w.heading), sz = Math.cos(w.heading);
      const ahead = ground(w.x + sx*.7, w.z + sz*.7, w.y);
      let moved = false;
      if (ahead !== null && Math.hypot(w.x+sx*.7-player.x, w.z+sz*.7-player.z) > .9) {
        const nx = w.x + sx*w.speed*dt, nz = w.z + sz*w.speed*dt;
        const y = ground(nx, nz, w.y);
        if (y !== null && clear(nx, y, nz)) { w.x = nx; w.z = nz; w.y += (y - w.y)*Math.min(1, dt*12); moved = true; }
      }
      if (!moved) w.heading += (Math.random() < .5 ? -1 : 1)*(.9 + Math.random()*1.8);
      // Ease the body round instead of snapping to the new heading.
      let d = w.heading - w.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
      w.facing += d*Math.min(1, dt*5);
      place(w);
    }
    pack(camera);
  }
  return { update, walkers, batches, stats: () => ({ ...stat, alive: walkers.filter(w => w.alive).length }) };
}
