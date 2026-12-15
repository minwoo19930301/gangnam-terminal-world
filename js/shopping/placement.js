import { readBag, watchBag, placeItem, takeItem, collectCoins, WALK_METRES, WALK_COINS } from './wallet.js';

let active;
export function placeOutside(item) {
  if (!active) throw new Error('거리를 불러오는 중이에요.');
  return active.place(item);
}

// Shop previews normalize every GLB to one viewport. Restore usable sizes on
// the pavement, keeping even a tiny collectible large enough to find again.
const sizes = {
  bed:2, sofa:1.9, mattress:2, piano:1.5, fridge:1.8, armchair:.95, stroller:1,
  massagesofa:1.3, sideboard:1.4, chair:.92, bicycle:1.7, scooter:1.2, picnicrug:1.5,
  lamp:.8, minifir:.85, frostfir:1.35, pottedorchid:.64, bouquet:.52, flowerbasket:.56,
  jacket:.82, coat:1, cardigan:.76, dress:1.05, shirt:.72, puffer:.75, luggage:.65,
  handbag:.4, backpack:.48, jewelry:.28, compact:.2, lipstick:.2, coffee:.23, bagel:.21,
};
const load = async item => (await import('./product-view.js')).productModel(item);

export function createPlacements({ THREE, scene, phys, player, relief, notice, isOutside }) {
  const visible = new Map();
  const root = new THREE.Group();
  root.name = '거리의 내 물건';
  scene.add(root);
  let entries = [], elapsed = 0, distance = 0, lastX, lastZ, earning = false;
  const height = (x,z,y) => phys.support(x,z,y+.4).y;
  const positionOf = length => {
    if (!isOutside() || player.fly || !player.grounded) throw new Error('실외에서 땅에 발을 디딘 뒤 놓을 수 있어요.');
    const radius = length/2 + .07, d = Math.max(1.2, radius + .7);
    const clear = (x,y,z,dx,dz) => {
      if (!Number.isFinite(y) || Math.abs(y-player.y) > .38) return false;
      for (let i = 1; i <= 6; i++) {
        const pos = {x:player.x+dx*d*i/6,z:player.z+dz*d*i/6};
        const px=pos.x, pz=pos.z;
        phys.resolve(pos,i===6 ? radius : .16,y,y+length,.03);
        if (Math.hypot(px-pos.x,pz-pos.z) > .01) return false;
      }
      for (const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]) {
        if (Math.abs(height(x+radius*u,z+radius*v,y)-y) > .09) return false;
      }
      return phys.ceilingAbove(x,z,y+.01,y+length) === Infinity;
    };
    // Search the same side of the street when an object would straddle
    // the kerb. Never jump an obstacle or place behind the character.
    const {yaw} = player;
    for (const offset of [0,.3,-.3,.6,-.6]) {
      const dx = -Math.sin(yaw+offset), dz = -Math.cos(yaw+offset);
      const x = player.x+dx*d, z = player.z+dz*d, y = height(x,z,player.y);
      if (clear(x,y,z,dx,dz) && !entries.some(e => Math.abs(e.y-y)<.8 && Math.hypot(e.x-x,e.z-z)<e.radius+radius))
        return { x,y,z,yaw,radius };
    }
    throw new Error('앞이 좁거나 바닥에 단차가 있어요. 조금 더 넓은 곳에서 놓아 주세요.');
  };
  function remove(id) {
    const holder = visible.get(id);
    root.remove(holder);
    visible.delete(id);
    // Geometry and source materials remain owned by the product cache.
    for (const mat of holder.userData.materials ?? []) mat.dispose();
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
      const cache = new Map();
      function rigid(material) {
        if (!cache.has(material)) {
          const clone = material.clone();
          clone.defines = {...clone.defines, BANPO_RIGID:1};
          cache.set(material,clone);
        }
        return cache.get(material);
      }
      model.traverse(node => {
        if (node.material) node.material = Array.isArray(node.material) ? node.material.map(rigid) : rigid(node.material);
      });
      holder.userData.materials = [...cache.values()];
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
    entries = bag.placed;
    if (isOutside()) refresh();
  });
  readBag().catch(() => {}); // the inventory displays storage failures
  async function place(item) {
    const location = positionOf(sizes[item.shape] ?? .36);
    await load(item); // A failed asset request must not remove an owned item.
    return placeItem(item,location);
  }
  async function collect(id) {
    try {
      const {result} = await takeItem(id);
      notice('다시 주웠어요 · '+result.name);
    } catch (error) { notice(error.message); }
  }
  function nearest() {
    if (!isOutside() || player.fly || !entries.length) return null;
    let target, reach = 2.3;
    for (const e of entries) {
      const dist = Math.hypot(e.x-player.x,e.z-player.z);
      if (dist >= reach || Math.abs(e.y-player.y)>.65) continue;
      reach = dist; target = e;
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
      if (elapsed > .4 && isOutside()) { elapsed = 0; refresh(); }
    }
    // Ignore jumps, flights, conveyors and position changes from the map.
    if (player.fly || !player.grounded || player.surface?.move) { lastX = lastZ = undefined; return; }
    const step = Math.hypot(player.x-lastX,player.z-lastZ);
    lastX = player.x; lastZ = player.z;
    if (!(step > 0 && step <= Math.min(dt,.2)*(player.run+.5))) return;
    distance += step;
    if (distance >= WALK_METRES && !earning) reward();
  }
  active = {update,nearest,collect,place};
  return active;
}
