import { readBag, watchBag, placeItem, overlapsPlacement, takeItem, collectCoins, WALK_METRES, WALK_COINS } from './wallet.js';

let active;
export function placeFromBag(item) {
  if (!active) throw new Error('지도를 불러오는 중이에요.');
  return active.place(item);
}

export function placementLabel(entry) {
  const name = entry.location || '거리';
  return active ? active.label(entry,name) : name;
}

// Shop previews normalize every GLB to one viewport. Restore usable sizes on
// the floor, keeping even a tiny collectible large enough to find again.
const sizes = {
  bed:2, sofa:1.9, mattress:2, piano:1.326, fridge:1.8, armchair:.95, stroller:1,
  massagesofa:1.3, sideboard:1.4, chair:.92, bicycle:1.7, scooter:1.2, picnicrug:1.5,
  lamp:.8, minifir:.85, frostfir:1.35, pottedorchid:.64, bouquet:.52, flowerbasket:.56,
  jacket:.82, coat:1, cardigan:.76, dress:1.05, shirt:.72, puffer:.75, luggage:.65,
  handbag:.4, backpack:.48, jewelry:.28, compact:.2, lipstick:.2, coffee:.23, bagel:.21,
};
const load = async item => (await import('./product-view.js')).productModel(item);

export function createPlacements({ THREE, scene, phys, player, relief, notice, area, areaName, onFoot }) {
  const visible = new Map();
  const root = new THREE.Group();
  root.name = '거리의 내 물건';
  scene.add(root);
  let entries = [], elapsed = 0, distance = 0, lastX, lastZ, earning = false;
  const height = (x,z,y) => phys.support(x,z,y+.4).y;
  function unobstructed(x,z,r,y,h) {
    const pos = {x,z};
    phys.resolve(pos,r,y,y+h,.015);
    return Math.hypot(x-pos.x,z-pos.z) < .01;
  }
  function positionOf(size) {
    if (!onFoot() || player.fly || !player.grounded || player.surface?.move)
      throw new Error('평평한 바닥에 두 발을 디딘 뒤 놓을 수 있어요.');
    const {yaw} = player, c = Math.cos(yaw), s = Math.sin(yaw);
    const radius = Math.hypot(size.x,size.z)/2 + .03;
    // Tile the rotated footprint with small circles. A single disc as wide
    // as a piano would reject otherwise usable space in narrow aisles.
    const nx = Math.max(1,Math.ceil(size.x/.32)), nz = Math.max(1,Math.ceil(size.z/.32));
    const cellW = size.x/nx, cellD = size.z/nz;
    const r = Math.hypot(cellW,cellD)/2 + .01;
    const halfX = (c*cellW+s*cellD)/2, halfZ = (-s*cellW+c*cellD)/2;
    function fits(x,y,z) {
      const head = y+size.y+.02;
      for (let i=0; i<=nx; i++) for (let j=0; j<=nz; j++) {
        const u = size.x*(i/nx-.5), v = size.z*(j/nz-.5);
        const px = x+c*u+s*v, pz = z-s*u+c*v;
        const floor = phys.support(px,pz,y+.4);
        if (!floor.s || floor.s.move || Math.abs(floor.y-y)>.09 ||
            phys.ceilingAbove(px,pz,y+.01,head) < Infinity) return false;
        if (i<nx && j<nz && !unobstructed(px+halfX,pz+halfZ,r,y,size.y)) return false;
      }
      return true;
    }
    // Search within pickup reach, always on the player's side of walls.
    const ahead = Math.max(1.2,size.z/2+.7);
    for (const d of [ahead, Math.max(.8,ahead-.4), 1.8]) {
      for (const side of [0,.45,-.45,.9,-.9,1.5,-1.5]) {
        const dx = c*side-s*d, dz = -s*side-c*d;
        const distance = Math.hypot(dx,dz);
        if (distance>2.2 || d<size.z/2+.4) continue;
        const x = player.x+dx, z = player.z+dz;
        const {y,s:floor} = phys.support(x,z,player.y+.4);
        if (!floor || floor.move || Math.abs(y-player.y)>.38 ||
            overlapsPlacement(entries,{x,y,z,radius,area})) continue;
        let blocked = false;
        for (let t=.2/distance; t<1; t+=.2/distance) {
          if (!unobstructed(player.x+dx*t,player.z+dz*t,.12,y,Math.max(1,size.y))) { blocked=true; break; }
        }
        if (blocked || !fits(x,y,z)) continue;
        const zone = phys.zoneAt(x,y+.1,z);
        const location = [zone?.name || areaName, zone?.floor].filter(Boolean).join(' · ');
        return {x,y,z,yaw,radius,area,location};
      }
    }
    throw new Error('앞이 좁거나 바닥에 단차가 있어요. 조금 더 넓은 곳에서 놓아 주세요.');
  }
  function remove(id) {
    const holder = visible.get(id);
    root.remove(holder);
    visible.delete(id);
  }
  async function show(entry) {
    const {x,y,z,yaw,id,item,radius} = entry;
    const holder = new THREE.Group();
    holder.name = item.name;
    visible.set(id,holder);
    try {
      const {model,bounds,longest} = await load(item);
      if (visible.get(id) !== holder) return;
      const scale = (sizes[item.shape] ?? .36) / longest;
      // Keep furniture rigid even on hills. The centre and normal include
      // the same terrain offset the shader would otherwise apply per vertex.
      const surface = (u,v) => height(u,v,y) + relief(u,v);
      const slope = (u,v) => {
        const dy = surface(x+u,z+v)-surface(x-u,z-v);
        return Number.isFinite(dy) ? Math.max(-.25, Math.min(.25, dy/(radius*2))) : 0;
      };
      holder.position.set(x,y+relief(x,z)+.012,z);
      holder.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),
        new THREE.Vector3(-slope(radius,0),1,-slope(0,radius)).normalize());
      holder.rotateY(yaw);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.sub(center.setY(bounds.min.y));
      holder.scale.setScalar(scale);
      holder.add(model);
      root.add(holder);
    } catch {
      // Keep the saved entry recoverable even if the network is offline.
      if (visible.get(id) === holder) notice(item.name+' 모형을 불러오지 못했어요. 인벤토리에서 회수할 수 있어요.');
    }
  }
  function refresh() {
    const nearby = entries.filter(e => Math.hypot(e.x-player.x,e.z-player.z)<45 && Math.abs(e.y-player.y)<20);
    for (const id of visible.keys()) if (!nearby.some(p=>p.id===id)) remove(id);
    for (const entry of nearby) if (!visible.has(entry.id)) show(entry);
  }
  watchBag(bag => {
    entries = bag.placed.filter(e => (e.area ?? 'out') === area);
    refresh();
  });
  readBag().catch(() => {}); // the inventory displays storage failures
  async function place(item) {
    // Load before transferring ownership so a failed request leaves the bag intact.
    const {bounds,longest} = await load(item);
    const size = bounds.getSize(new THREE.Vector3()).multiplyScalar((sizes[item.shape] ?? .36)/longest);
    return placeItem(item,positionOf(size));
  }
  async function collect(id) {
    try {
      const {result} = await takeItem(id);
      notice('다시 주웠어요 · '+result.name);
    } catch (error) { notice(error.message); }
  }
  function nearest() {
    if (!onFoot() || player.fly || !entries.length) return null;
    let target, score = Infinity;
    const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    for (const e of entries) {
      const dx = e.x-player.x, dz = e.z-player.z, dist = Math.hypot(dx,dz);
      if (dist >= 2.3 || Math.abs(e.y-player.y)>.65) continue;
      // Facing away gives nearby shop counters and doors their controls back.
      const forward = dx*fx+dz*fz;
      if (forward<-.25) continue;
      const rank = dist + (dist-forward);
      if (rank<score) { score=rank; target=e; }
    }
    if (!target) return null;
    const {id,x,y,z,item} = target;
    return { placedItem:true, id,x,y,z, label:item.name+' 줍기' };
  }
  async function reward() {
    earning = true;
    try {
      const {bag} = await collectCoins(WALK_COINS);
      distance -= WALK_METRES;
      notice(WALK_METRES+'m 걸었어요 · +'+WALK_COINS+' 코인 · 보유 '+bag.coins.toLocaleString('ko-KR')+' 코인');
    } catch {
      distance = 0;
      notice('걷기 보상을 저장할 수 없어요. 사이트 저장 권한을 확인해 주세요.');
    } finally { earning = false; }
  }
  function update(dt) {
    if (entries.length || visible.size) {
      elapsed += dt;
      if (elapsed > .4) { elapsed = 0; refresh(); }
    }
    // Ignore jumps, flights, conveyors and position changes from the map.
    if (player.fly || !player.grounded || player.surface?.move) { lastX = lastZ = undefined; return; }
    const step = Math.hypot(player.x-lastX,player.z-lastZ);
    lastX = player.x; lastZ = player.z;
    if (!(step > 0 && step <= Math.min(dt,.2)*(player.run+.5))) return;
    distance += step;
    if (distance >= WALK_METRES && !earning) reward();
  }
  function label(entry,name) {
    if ((entry.area ?? 'out') !== area) return name;
    const distance = Math.hypot(entry.x-player.x,entry.y-player.y,entry.z-player.z);
    return name+' · '+(distance<10 ? distance.toFixed(1) : Math.round(distance))+'m';
  }
  active = {update,nearest,collect,place,label};
  return active;
}
