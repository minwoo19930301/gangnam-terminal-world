// The city streams new parked instances in batches. Index each once, keeping
// the shared meshes intact until the player actually boards an instance.
export function parkingIndex(parked, taken) {
  const cells = new Map(), cell = n => Math.floor(n / 16);
  let indexed = 0;
  function sync() {
    while (indexed < parked.length) {
      const v = parked[indexed++];
      if (taken.has(v.id)) { v.setPromoted(true); continue; }
      const key = cell(v.pos.x) + ':' + cell(v.pos.z);
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(v);
    }
  }
  function nearby(player, visit) {
    sync();
    const x = cell(player.x), z = cell(player.z);
    for (let i = x-1; i <= x+1; i++) for (let j = z-1; j <= z+1; j++) {
      const row = cells.get(i + ':' + j);
      if (row) for (const v of row) if (!v.promoted) visit(v);
    }
  }
  sync();
  return { nearby, sync };
}

export function gap(v, p) {
  const dx = p.x-v.pos.x, dz = p.z-v.pos.z, sh = Math.sin(v.heading), ch = Math.cos(v.heading);
  return Math.hypot(Math.max(0,Math.abs(dx*sh+dz*ch)-v.spec.L/2),
    Math.max(0,Math.abs(dx*ch-dz*sh)-v.spec.W/2));
}
