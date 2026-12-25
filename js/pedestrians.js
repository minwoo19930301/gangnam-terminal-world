// Ambient pedestrians around the player, in the manner of an open-world game:
// a fixed pool walks the floor the player is on, turns at walls, kerbs and
// drops, keeps off the carriageway outdoors, and is recycled ahead of the
// player once it falls far behind. The people are those of js/crowd.js (Seoul in spring and autumn, js/seoul-wardrobe.js):
// within WALKER_FAR_LOD metres of the camera the full skinned mesh, beyond it the simplified one (the source's near and
// far crowd, with its 25 / 20 m hysteresis); two instanced draws per person model, packed every frame with the
// walkers in view only.
// A car the player drives or left in their way: they step aside or stop (carThreat below).
import { crowdBatch, streetModels, LOOKS, lookOf, prepareCrowdRun, footContacts } from './crowd.js';
import { placedVisitors } from './visitor-view.js';
import { visitorScale } from './visitors.js';
import { heightFor } from './people-look.js';
import { groundShadows, figureCapacity, silhouetteBones } from './ground-shadows.js';

const CAR = new Set(['motorway','trunk','trunk_link','primary','primary_link','secondary','secondary_link',
  'tertiary','tertiary_link','residential','unclassified','service','busway','living_street']);
export const WALKER_FAR_LOD = 24; // detailed pedestrians only near the camera
const CELL = 20, NEAR = 10, FAR = 48, LOSE = 62, RADIUS = .3;
const HEARING = 32, GUESTS_PER_MODEL = 12;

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

export function createPedestrians({ THREE, scene, phys, osm, sun, onDown, count = 120, relief = () => 0 }) {
  const onRoad = carriageways(osm);
  const per = Math.ceil(count/streetModels.length);
  // per model: a near and a far batch, each filled from slot 0 with the walkers in view at that level
  const batches = streetModels.map((m, i) => [false, true].map(far => {
    const b = crowdBatch(THREE, i, per + GUESTS_PER_MODEL, { far, street: true });
    b.mesh.name = 'Pedestrians ' + m.name + (far ? ' far' : '');
    b.mesh.frustumCulled = false; b.mesh.count = 0;
    scene.add(b.mesh);
    return b;
  }));
  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0);
  const point = new THREE.Vector3(), scale = new THREE.Vector3();
  const forward = new THREE.Vector3(), frustum = new THREE.Frustum(), viewProj = new THREE.Matrix4(), sphere = new THREE.Sphere(new THREE.Vector3(), 1.2);
  const walkers = [], guests = new Uint8Array(streetModels.length);
  let runClip, preparingRun;
  streetModels.forEach((model, mi) => { for (let j = 0; j < per; j++)
    walkers.push({ mi, model, alive: false, wait: Math.random()*2, far: false, anim: [0, 0, 0, 0], look: 0, top: [0, 0, 0], bottom: [0, 0, 0], m: new Float32Array(16) }); });
  const poolSize = walkers.length;
  // Advance the captured gait by distance covered, including short steps in
  // turns and fast steps out of a car's path. Only idle uses the shared clock.
  function gait(w, distance, clip = 'walk') {
    const c = clip === 'run' && runClip ? runClip : w.model.clips.walk;
    w.phase = (w.phase + distance / (c.stride ? c.stride * w.depth : w.stride)) % 1;
    w.anim[0] = c.start * 100 + c.frames;
    w.anim[2] = w.phase;
    w.anim[3] = 0;
    w.clip = clip;
  }
  function idle(w) {
    if (w.clip === 'idle') return;
    const c = w.model.clips.idle;
    w.anim[0] = c.start * 100 + c.frames;
    w.anim[2] = Math.random();
    w.anim[3] = 1 / c.duration;
    w.clip = 'idle';
  }
  const color = new THREE.Color();
  function dress(w, hash) {
    const { row, look } = lookOf(w.mi, hash, { street: true }); w.look = row;
    color.setHex(look.top); w.top[0] = color.r; w.top[1] = color.g; w.top[2] = color.b;
    color.setHex(look.legs); w.bottom[0] = color.r; w.bottom[1] = color.g; w.bottom[2] = color.b;
    w.lookInfo = look;
  }
  const stat = { near: 0, far: 0, out: 0 };
  let shadows;
  const joints = silhouetteBones.map(() => new THREE.Vector3());
  const feet = [new THREE.Vector3(), new THREE.Vector3()];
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
      // far beyond 25 m, near again inside 20 m
      if (!w.far && d > WALKER_FAR_LOD + 1) w.far = true; else if (w.far && d < WALKER_FAR_LOD - 4) w.far = false;
      sphere.center.set(w.x, w.y + relief(w.x, w.z) + .9, w.z);
      if (d > 3 && !frustum.intersectsSphere(sphere)) { stat.out++; continue; }
      if (d < WALKER_FAR_LOD) {
        const floor = phys.support(w.x, w.z, w.y + .2);
        if (Math.abs(floor.y - w.y) < .2) {
          if (!shadows) {
            shadows = groundShadows(THREE, (sun ? figureCapacity : 3) * (per + GUESTS_PER_MODEL) * streetModels.length, 'Walker ground shadows');
            scene.add(shadows.mesh);
          }
          shadows.add(w.x, floor.y, w.z, floor.s, w.facing, .32 * Math.min(1, (WALKER_FAR_LOD - d) / 8));
          if (d < 13 && !w.down && w.model.style) {
            const cast = sun?.strength && floor.y >= -2 && floor.s &&
              phys.ceilingAbove(w.x, w.z, floor.y+.5, floor.y+80) === Infinity;
            footContacts(THREE, w.anim, feet[0], feet[1], cast ? joints : null);
            const m = w.m;
            if (cast) {
              for (const p of joints) {
                p.set(m[0]*p.x+m[8]*p.z, m[5]*p.y+m[13]-floor.y, m[2]*p.x+m[10]*p.z);
              }
              shadows.silhouette(w.x, floor.y, w.z, floor.s, sun, joints, Math.min(1,(13-d)/4));
            }
            for (const foot of feet) {
              const height = Math.max(0, m[13] + foot.y*m[5] - floor.y);
              const opacity = .58 * Math.max(0, 1-height/.17) * Math.min(1,(13-d)/4);
              if (opacity > .01) shadows.add(w.x, floor.y, w.z, floor.s, w.facing, opacity,
                .12 + height*.4, .205, m[0]*foot.x+m[8]*foot.z, m[2]*foot.x+m[10]*foot.z);
            }
          }
        }
      }
      const b = batches[w.mi][w.far ? 1 : 0], k = b.mesh.count++;
      if(w.look>=2*LOOKS)b.showAprons();
      b.mesh.instanceMatrix.array.set(w.m, k * 16);
      b.anim.array.set(w.anim, k * 4); b.look.array[k] = w.look;
      b.tints[0].array.set(w.top, k * 3); b.tints[1].array.set(w.bottom, k * 3);
      w.far ? stat.far++ : stat.near++;
    }
    shadows?.draw();
    for (const pair of batches) for (const b of pair) {
      b.mesh.visible = b.mesh.count > 0;   // (an empty instanced mesh still costs a draw call's set-up)
      if (!b.mesh.count) continue;
      b.mesh.instanceMatrix.needsUpdate = b.anim.needsUpdate = b.look.needsUpdate = b.tints[0].needsUpdate = b.tints[1].needsUpdate = true;
    }
  }
  function place(w) {
    visitorScale(w.hash, w.height, scale, w.model.height);
    // The fitted soles sit about 2 cm below the walk rig, 7 mm at rest.
    const sole = (w.clip === 'idle' ? .007 : .020) * scale.y;
    matrix.compose(point.set(w.x, w.y + sole, w.z), rotation.setFromAxisAngle(up, w.facing), scale);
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
  // Look half a step ahead as well as checking the next footfall. Skip a
  // neighbour we're already moving away from, e.g. after a car dodge.
  function neighbour(w, x, y, z, dx = 0, dz = 0) {
    const gap = 2 * RADIUS;
    for (const other of walkers) {
      if (!other.alive || other === w) continue;
      const ex = other.x - x, ez = other.z - z;
      if (Math.abs(ex) > 1.25 || Math.abs(ez) > 1.25 || Math.abs(other.y - y) > 1) continue;
      const ahead = Math.min(.65, ex * dx + ez * dz);
      if (ahead < 0) continue;
      const ax = ex - ahead * dx, az = ez - ahead * dz;
      if (ax * ax + az * az < gap * gap) return other;
    }
    return null;
  }
  function spawn(w, player, camera, initial = false) {
    camera.getWorldDirection(forward);
    for (let tries = 0; tries < 8; tries++) {
      const angle = initial ? Math.atan2(forward.z, forward.x) + (Math.random() - .5) * 1.5 : Math.random()*Math.PI*2;
      const r = NEAR + Math.random() * ((initial ? WALKER_FAR_LOD - 4 : FAR) - NEAR);
      const x = player.x + Math.cos(angle)*r, z = player.z + Math.sin(angle)*r;
      // After the first frame, only recycle walkers nearby out of sight.
      if (!initial && r < 26 && (x-player.x)*forward.x + (z-player.z)*forward.z > 0) continue;
      const y = ground(x, z, player.y);
      if (y === null || !clear(x, y, z) || neighbour(w, x, y, z)) continue;
      const hash = (Math.random()*4294967296) >>> 0;
      // The captured stride runs down local Z. Scale its length with the model's depth.
      const pace = .8 + Math.random()*.2, height = heightFor(w.model, hash);
      visitorScale(hash, height, scale, w.model.height);
      const stride = w.model.speed * scale.z * w.model.clips.walk.duration;
      Object.assign(w, { alive: true, hp: 100, down: 0, flee: 0, x, y, z, heading: Math.random()*Math.PI*2, far: false,
        speed: w.model.speed * scale.z * pace, height, hash, stride, depth: scale.z, phase: Math.random(),
        waitCar: 0, dodged: 0, stopped: 0, passing: 0, wander: 2 + Math.random()*5 });
      w.facing = w.heading;
      dress(w, hash);
      gait(w, 0);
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
  let firstFrame = true;
  // Keep the authored instance as the visitor's identity, including when its
  // draw slot changes. Index each new batch once as interiors stream in.
  const cells = new Map(), affected = new Set();
  let indexed = 0;
  function indexVisitors() {
    const rows = placedVisitors(scene);
    while (indexed < rows.length) {
      const row = rows[indexed++], { mesh, matrices, anim } = row;
      const mi = mesh.userData.visitorModel;
      for (let i = 0; i < mesh.userData.visitorIds.length; i++) {
        const j = 16*i, x = matrices[j+12], y = matrices[j+13], z = matrices[j+14];
        const seated = anim[i*4] === mesh.userData.seatedClip;
        // The baked seated rig lowers the hips from .98 to .56 m.
        const height = (streetModels[mi].height - (seated ? .42 : 0)) * matrices[j+5];
        const key = Math.floor(x/CELL)*100003 + Math.floor(z/CELL);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push({ row, i, mi, x, y, z, seated, height, alive: true, hp: 100, down: 0 });
      }
    }
  }
  function visitStationary(visit, from, dir, length) {
    indexVisitors();
    const local = from && Number.isFinite(length);
    const dx = local && dir ? dir.x*length : 0, dz = local && dir ? dir.z*length : 0;
    const len2 = dx*dx + dz*dz, radius = dir ? .6 : length;
    function scan(cell) {
      if (!cell) return;
      for (const w of cell) {
        if (!w.alive || w.down || w.row.away.has(w.i)) continue;
        const mesh = w.row.mesh;
        if (!mesh.parent || !mesh.visible) continue;
        if (local) {
          const x = w.x-from.x, z = w.z-from.z;
          const t = len2 ? Math.max(0, Math.min(1, (x*dx + z*dz)/len2)) : 0;
          if ((x-t*dx)**2 + (z-t*dz)**2 > radius*radius) continue;
        }
        visit(w);
      }
    }
    if (!local) { for (const cell of cells.values()) scan(cell); return; }
    const x0 = Math.floor((from.x+Math.min(0,dx)-radius)/CELL), x1 = Math.floor((from.x+Math.max(0,dx)+radius)/CELL);
    const z0 = Math.floor((from.z+Math.min(0,dz)-radius)/CELL), z1 = Math.floor((from.z+Math.max(0,dz)+radius)/CELL);
    for (let x=x0; x<=x1; x++) for (let z=z0; z<=z1; z++) scan(cells.get(x*100003 + z));
  }

  // Only a successful escape needs a moving slot. Visitors blocked by a booth,
  // or in a full batch, can still react in their original pose.
  function leaveDisplays(from) {
    visitStationary(visitor => {
      const { row, i, mi, x, y, z } = visitor;
      if (guests[mi] >= GUESTS_PER_MODEL || Math.abs(y-from.y) > 2) return;
      const floor = ground(x, z, y);
      if (floor === null || !clear(x, floor, z)) return;
      restorePose(visitor);
      affected.delete(visitor);
      const model = streetModels[mi], j = 16*i, { matrices, mesh } = row;
      const hash = mesh.userData.visitorIds[i] * 2654435761 >>> 0, height = matrices[j+5] * model.height;
      const depth = Math.hypot(matrices[j+8], matrices[j+10]);
      const facing = Math.atan2(matrices[j+8], matrices[j+10]);
      const w = { mi, model, hash, height, depth, facing, heading: facing, x, y: floor, z,
        alive: true, hp: visitor.hp, down: 0, flee: 0, far: false, phase: Math.random(),
        speed: model.speed * depth, stride: model.speed * depth * model.clips.walk.duration,
        waitCar: 0, stopped: 0, dodged: 0, anim: [0, 0, 0, 0], m: new Float32Array(16),
        look: row.look[i], top: row.top.subarray(3*i, 3*i+3), bottom: row.bottom.subarray(3*i, 3*i+3),
        home: visitor };
      idle(w);
      row.setAway(i, true);
      guests[mi]++;
      walkers.push(w);
    }, from, null, HEARING);
  }
  function returnVisitors(player) {
    for (let i = walkers.length - 1; i >= poolSize; i--) {
      const w = walkers[i], h = w.home;
      // Never pop a shopper back beside the player after they run out of sight.
      if (Math.abs(h.y-player.y) < 3 && (Math.hypot(h.x-player.x, h.z-player.z) < LOSE ||
          (w.alive && Math.hypot(w.x-player.x, w.z-player.z) < LOSE))) continue;
      h.hp = 100;
      h.row.setAway(h.i, false);
      guests[w.mi]--;
      walkers.splice(i, 1);
    }
  }
  let recent = 0;
  const source = { x: 0, y: 0, z: 0 };
  function startFlee(w) {
    if (Math.abs(w.y-source.y) > 2) return Infinity;
    const dist = Math.hypot(w.x-source.x, w.z-source.z);
    if (dist > HEARING) return Infinity;
    if (!w.flee) {
      w.replan = 0;
      w.runSpeed = (3.7 + (w.hash % 103) / 103) * w.depth;
      w.passing = w.waitCar = 0;
    }
    w.awayX = source.x; w.awayZ = source.z;
    w.wander = w.flee = Math.max(w.flee, 6 + Math.random()*3);
    return dist;
  }
  // Adapted from Patrick Sun's src/game/peds.js. Keep a snapshot of the
  // disturbance. A burst extends the escape, without resetting turns or
  // interrupting a detour around a corner.
  function scatter(from) {
    preparingRun ??= prepareCrowdRun(THREE).then(clip => { runClip = clip; });
    leaveDisplays(from);
    source.x = from.x; source.y = from.y; source.z = from.z;
    recent = 3;
    let count = 0, nearest = Infinity;
    for (const w of walkers) {
      if (!w.alive || w.down) continue;
      const dist = startFlee(w);
      if (!Number.isFinite(dist)) continue;
      nearest = Math.min(nearest, dist);
      count++;
    }
    return { count, nearest };
  }
  // Try the outward direction first, then fan out along the corridor.
  // Prefer the current side at a dead end to avoid oscillating at the wall.
  function escapeHeading(w) {
    const away = Math.atan2(w.x - w.awayX, w.z - w.awayZ);
    const side = Math.sign(Math.sin(w.facing-away)) || (w.hash & 1 ? 1 : -1);
    for (const angle of [0, .55, -.55, 1.05, -1.05, 1.57, -1.57, 2.1, -2.1, 2.65, -2.65, Math.PI]) {
      const dir = away + angle * side, dx = Math.sin(dir), dz = Math.cos(dir);
      if (neighbour(w, w.x, w.y, w.z, dx, dz)) continue;
      const x = w.x + dx * .94, z = w.z + dz * .94;
      const y = ground(x, z, w.y);
      if (y !== null && clear(x, y, z)) return dir;
    }
    return w.facing;
  }
  function react(w, amount) {
    if (!w.alive || w.down > 0 || w.row?.away.has(w.i)) return;
    if (w.row) {
      affected.add(w);
      w.original ??= w.row.matrices.slice(w.i*16,w.i*16+16);
      w.flinch = .32;
    }
    if ((w.hp -= amount) <= 0) {
      w.down = 3;
      if (!w.row) idle(w);
      onDown?.(w);
    }
  }
  const tip = new THREE.Quaternion(), right = new THREE.Vector3(1,0,0);
  const tilt = new THREE.Matrix4();
  function restorePose(w) {
    if (w.original) w.row.pose(w.i,w.original);
    w.original = null;
    w.flinch = 0;
  }
  function updateStationary(dt, player) {
    for (const w of affected) {
      // Leave the slot empty until the player has left the area. Don't
      // immediately respawn a distant visitor still visible to the camera.
      if (!w.down && (Math.hypot(w.x-player.x,w.z-player.z) > LOSE || Math.abs(w.y-player.y) > 3)) {
        sphere.center.set(w.x,w.y + relief(w.x,w.z) + .9,w.z);
        if (!frustum.intersectsSphere(sphere)) {
          restorePose(w);
          w.row.setAway(w.i,false);
          w.alive = true; w.hp = 100;
          affected.delete(w);
          continue;
        }
      }
      if (!w.original) continue;
      let angle;
      if (w.down) {
        w.down = Math.max(0, w.down-dt);
        if (!w.down) {
          w.alive = false;
          w.row.setAway(w.i,true);
          restorePose(w);
          continue;
        }
        angle = Math.min(1,(3-w.down)/.4)*Math.PI/2;
      } else {
        w.flinch = Math.max(0, w.flinch-dt);
        if (!w.flinch) { restorePose(w); continue; }
        angle = .15*Math.sin(Math.PI*w.flinch/.32);
      }
      // Roll sideways so the seated pose keeps its knees above the floor.
      matrix.fromArray(w.original).multiply(tilt.makeRotationZ(angle));
      if (w.down) matrix.elements[13] += .2*Math.sin(angle);
      w.row.pose(w.i,matrix.elements);
    }
  }
  function update(dt, player, camera, cars = null) {
    dt = Math.min(dt, .1);
    // The normal 26 m respawn exclusion extends past the entire near LOD.
    // Populate a few walkers of each style before this view is first drawn.
    if (firstFrame) {
      firstFrame = false;
      const nearby = Math.ceil(per * .12);
      for (let i = 0; i < poolSize; i += per) {
        for (let j = 0; j < nearby; j++) spawn(walkers[i + j], player, camera, true);
      }
    }
    returnVisitors(player);
    recent = Math.max(0, recent - dt);
    let spawned = 0;
    for (const w of walkers) {
      if (!w.alive) {
        if (w.home) continue;
        if ((w.wait -= dt) > 0 || spawned > 3) continue;
        spawned++;
        if (!spawn(w, player, camera)) { w.wait = .5; continue; }
      } else if (Math.hypot(w.x-player.x, w.z-player.z) > LOSE || Math.abs(w.y-player.y) > 3) {
        w.alive = false; w.wait = Math.random(); continue;
      }
      if (w.down > 0) {
        w.down -= dt;
        if (w.down <= 0) { w.alive = false; w.wait = 2; continue; }
        const angle = Math.min(1,(3-w.down)/.4)*Math.PI/2;
        visitorScale(w.hash,w.height,scale,w.model.height);
        rotation.setFromAxisAngle(up,w.facing).multiply(tip.setFromAxisAngle(right,angle));
        matrix.compose(point.set(w.x,w.y+.19*Math.sin(angle),w.z),rotation,scale).toArray(w.m);
        continue;
      }
      // Walkers entering the area immediately afterwards react as well.
      if (recent && !w.flee) startFlee(w);
      w.flee = Math.max(0,w.flee-dt);
      const threat = cars?.length ? carThreat(w, cars) : null;
      if (threat?.dodge) {
        // a quick step to the side, away from the car's centre line, facing the way they step
        const o = threat.o, dir = o.fwd ?? 1, step = DODGE * dt;
        for (const [dx, dz] of [[o.ch * threat.side, -o.sh * threat.side], [-o.sh * dir, -o.ch * dir]]) {
          const nx = w.x + dx * step, nz = w.z + dz * step, y = ground(nx, nz, w.y);
          if (y === null || !clear(nx, y, nz)) continue;
          w.x = nx; w.z = nz; w.y += (y - w.y)*Math.min(1, dt*12);
          w.heading = Math.atan2(dx, dz);
          w.dodged += dt;
          gait(w, step, 'dodge');
          break;
        }
        w.waitCar = .8;
        w.passing = 0;
      } else if (threat || (w.waitCar ??= 0) > 0) {
        w.waitCar = threat ? .8 : w.waitCar - dt;   // stand and let it pass
        if (threat) w.stopped = (w.stopped || 0) + dt;
        // Settle to the pavement even if the last stride stopped mid-kerb.
        const floor = phys.support(w.x, w.z, w.y + .4);
        if (Math.abs(floor.y - w.y) < .4) w.y = floor.y;
        idle(w);
      }
      if (threat || w.waitCar > 0) {
        let d = w.heading - w.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); w.facing += d*Math.min(1, dt*8);
        place(w);
        continue;
      }
      if (w.flee > 0) {
        if ((w.replan -= dt) <= 0) {
          w.heading = escapeHeading(w);
          w.replan = .25 + (w.hash % 23) / 140;
        }
      } else if ((w.wander -= dt) < 0) { w.heading += (Math.random()-.5)*1.2; w.wander = 3 + Math.random()*6; }
      // Pivot before setting off in a new direction. Moving along the target
      // heading while the torso was still turning made people slide sideways.
      w.passing -= dt;
      const target = w.passing > 0 ? w.passHeading : w.heading;
      const turn = Math.atan2(Math.sin(target - w.facing), Math.cos(target - w.facing));
      const maxTurn = (w.flee > 0 ? 10 : 5) * dt;
      const delta = Math.max(-maxTurn, Math.min(maxTurn, turn));
      w.facing += delta;
      if (Math.abs(turn - delta) > .65) {
        if (w.flee > 0) gait(w, .27 * Math.abs(delta));
        place(w); continue;
      }
      const sx = Math.sin(w.facing), sz = Math.cos(w.facing);
      const other = neighbour(w, w.x, w.y, w.z, sx, sz);
      if (other) {
        // Both parties pass on the same relative side in a head-on meeting.
        // Keep that choice in a group so two neighbours cannot alternately
        // make this walker turn left and right on consecutive frames.
        if (w.passing <= 0) {
          const side = (other.x - w.x) * sz - (other.z - w.z) * sx;
          w.passTurn = side > .01 ? -.65 : .65;
        }
        w.passHeading = w.facing + w.passTurn;
        w.passing = .60;
        place(w);
        continue;
      }
      const ahead = ground(w.x + sx*.7, w.z + sz*.7, w.y);
      let moved = false;
      if (ahead !== null && Math.hypot(w.x+sx*.7-player.x, w.z+sz*.7-player.z) > .9) {
        const step = (w.flee > 0 ? w.runSpeed : w.speed) * dt * Math.cos(turn - delta);
        const nx = w.x + sx*step, nz = w.z + sz*step;
        const y = ground(nx, nz, w.y);
        if (y !== null && clear(nx, y, nz)) {
          w.x = nx; w.z = nz; w.y += (y - w.y)*Math.min(1, dt*12);
          gait(w, step, w.flee > 0 ? 'run' : 'walk');
          moved = true;
        }
      }
      if (!moved) {
        w.passing = 0;
        if (w.flee > 0) { w.replan = 0; idle(w); }
        else w.heading = w.facing + (w.hash & 1 ? 1 : -1) * (1.2 + Math.random() * 1.2);
      }
      place(w);
    }
    pack(camera);
    updateStationary(dt,player);
  }
  return { update, walkers, batches, react, scatter, visitStationary, stats: () => ({ ...stat,
    alive: walkers.filter(w => w.alive).length,
    fleeing: walkers.filter(w => w.alive && !w.down && w.flee > 0).length }) };
}
