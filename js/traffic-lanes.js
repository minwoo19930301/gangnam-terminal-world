// Centre lines for through traffic. Ways are split at OSM junctions. Join
// continuing lanes before distributing vehicles so they don't disappear at
// each stop line. All distances and the loaded district box are in metres.
function joinWays(roads, lanes) {
  const ways = roads.map(r => ({r, pts:r.pts.slice(), n:lanes(r)}));
  for (const way of ways) {
    if (!way.pts || !way.r.name) continue;
    for (;;) {
      const [x,z] = way.pts.at(-1);
      const next = ways.find(o => o !== way && o.pts && o.r.name === way.r.name &&
        o.r.oneway === way.r.oneway && way.n === o.n && Math.abs(way.r.width - o.r.width) < 1 &&
        Math.hypot(o.pts[0][0] - x, o.pts[0][1] - z) < .05);
      if (!next) break;
      way.pts.push(...next.pts.slice(1));
      next.pts = null;
    }
  }
  return ways.filter(w => w.pts);
}

// A motorway can cross a district with both endpoints outside it. Clip its
// individual segments and keep separate runs when a road leaves and re-enters.
function clip(pts, bounds) {
  if (!bounds) return [pts];
  const runs = [];
  let run;
  for (let i=1; i<pts.length; i++) {
    const a = pts[i-1], b = pts[i];
    let lo = 0, hi = 1;
    for (let j=0; j<2; j++) {
      const d = b[j]-a[j];
      if (!d) {
        if (a[j]<bounds[j] || a[j]>bounds[j+2]) hi = -1;
        continue;
      }
      const u = (bounds[j]-a[j])/d, v = (bounds[j+2]-a[j])/d;
      lo = Math.max(lo,Math.min(u,v));
      hi = Math.min(hi,Math.max(u,v));
    }
    if (hi <= lo) { run = null; continue; }
    const at = t => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
    if (!run || lo>0) runs.push(run = [at(lo)]);
    run.push(at(hi));
    if (hi<1) run = null;
  }
  return runs;
}

export function throughTraffic(roads, lanes, path, bounds, count, rnd, add) {
  const flows = [];
  for (const {r, pts, n} of joinWays(roads,lanes)) {
    const motorway = r.hw === 'motorway' || r.hw === 'trunk';
    const terminal = r.name === '신반포로';
    for (let lane=0; lane<n; lane++) {
      // Keep the bus median, taxi rank and stop bays free on Sinbanpo-ro.
      if (terminal && r.oneway && n>=4 && (lane===0 || lane===n-1)) continue;
      const off = ((lane+.5)/n-.5)*r.width;
      const points = pts.map(([x,z],i) => {
        const a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)];
        const scale=off/(Math.hypot(b[0]-a[0],b[1]-a[1]) || 1);
        return [x-(b[1]-a[1])*scale, z+(b[0]-a[0])*scale];
      });
      if (!r.oneway && lane < Math.floor(n/2)) points.reverse();
      for (const run of clip(points,bounds)) {
        const route=path(run);
        if (route.L<60) continue;
        flows.push({route, speed:(motorway ? 16 : 9)+rnd()*4, weight:route.L*(terminal ? 3 : 1)});
      }
    }
  }
  // One pace per lane keeps the gaps between vehicles even outside the
  // reaction radius. An independent phase avoids rows of identical queues.
  const weight = flows.reduce((sum,f)=>sum+f.weight,0);
  let pending = 0, seeded = 0;
  for (const {route,speed,weight:w} of flows) {
    pending += count*w/weight;
    // Some indoor pages see only a short stretch of road through a window.
    // Leave room for a five-metre car plus a gap on those stretches.
    const n = Math.min(Math.floor(route.L/8),Math.round(pending)-seeded);
    if (!n) continue;
    const spacing = route.L/n, phase = rnd();
    for (let i=0;i<n;i++) {
      const t = (i+phase)*spacing;
      add(route,t,speed,++seeded%9===0 ? 'taxi' : 'car');
    }
  }
}

// Only the street module's static queue stand-ins, never cars in a parking
// bay. Compare an actual lane segment and direction, including at bends.
export function replaceLaneStandIns(parked, routes) {
  for (const car of parked) {
    if (!car.lamps || car.place !== 'streets' || Math.abs(car.pos.y) > .5) continue;
    const sh=Math.sin(car.heading), ch=Math.cos(car.heading);
    const used = routes.some(({pts}) => {
      for (let i=1;i<pts.length;i++) {
        const [x,z]=pts[i-1], dx=pts[i][0]-x, dz=pts[i][1]-z, length=Math.hypot(dx,dz);
        if (!length || sh*dx+ch*dz<length*.95) continue;
        const u=car.x-x, v=car.z-z, along=u*dx+v*dz;
        if (along>=0 && along<=length*length && Math.abs(u*dz-v*dx)<1.7*length) return true;
      }
      return false;
    });
    if (used) car.setPromoted(true);
  }
}
