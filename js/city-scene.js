import { paintQuad, registerRoadPaint } from './street-materials.js';
import {drawStreamBridge} from '../assets/models/banpo-stream-bridge/model.js';
import { REACT_R, STUN, reactCar, relaxCar } from './traffic-react.js';
import { throughTraffic, replaceLaneStandIns } from './traffic-lanes.js';
import {streamDeckIds,streamWalk,streamWaterBase} from './banpo_stream_profile.js';
import { applyRoadEdits } from './blender-roads.js';
import { drawHardware } from '../assets/models/street-and-lift/draw.js';
import { streetPlacement } from './street-layout.js';
import { drawBlenderBuilding } from './blender-buildings.js';
import { addStreetLamps } from './streetscape.js';
import { withJamwonInlet } from './river-water.js';
import { height as perstigeHeight, panels as perstigePanels } from '../assets/models/perstige/panels.js';
import { fleetInstances, vehicleContacts, vehicleSize, vehicleShadows, isCarBody, plateColor, seoulPaint, CAR_FAR_LEVEL, CAR_FAR2_LEVEL, CAR_BODY_LOD, CAR_FAR2_LOD, hideWhenEmpty } from './fleet.js';
import { CAR_SPECS, banpoTrafficBody, banpoParkedBody } from './cars/specs.js';
// Generic city layer from OpenStreetMap: everything not claimed by a detailed place module.
import { pointInPoly, polyBBox, polyArea } from './physics.js';
import { maxReliefInBounds, relief } from './banpo_relief.js';
import { wheelContacts } from './vehicle_ground.js';
import { cutSurface } from './ground.js';

const CAR = new Set(['motorway', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'residential', 'unclassified', 'service', 'busway', 'living_street', 'construction']);
const MAJOR = new Set(['trunk', 'primary', 'secondary', 'motorway']);
const SIGNAL_ROADS = new Set(['primary', 'secondary', 'tertiary']);
const PAINT = { white: 0xf4f1e6, yellow: 0xf2c329, blue: 0x238bd2, pink: 0xe477a1, mint: 0x50cbb1 };
const LAYER_H = 7.5;

function overlaps(a, b) {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

// Map search still uses the full OSM dataset. A building's scene only needs
// road furniture and road topology around its doors and windows. Keep complete
// ways crossing the buffer and large water surfaces visible from higher floors.
function streetsOutsideBuilding(osm, bounds) {
  const inside = (x,z) => x >= bounds[0] && x <= bounds[2] && z >= bounds[1] && z <= bounds[3];
  return {...osm,
    roads: osm.roads.filter(r => overlaps(polyBBox(r.pts),bounds)),
    areas: osm.areas.filter(a => a.kind === 'natural:water' || overlaps(polyBBox(a.poly),bounds)),
    trees: osm.trees.filter(p => inside(p[0],p[1])),
    pois: osm.pois.filter(p => inside(p.x,p.z)),
    nodes: osm.nodes.filter(p => inside(p.x,p.z)),
  };
}

export function buildCityWithCover(K, osm, parcelCover, { claimedBuildings = new Set(), claimedRoads = new Set(), claimedAreas = new Set(), log = () => {}, inspectStreetPlacement, streetPlacementEdits, shellBounds, streetBounds } = {}) {
  applyRoadEdits(osm);
  if (streetBounds) osm = streetsOutsideBuilding(osm,streetBounds);
  const { THREE } = K;
  const rnd = K.rand(42);
  // East rim of the map export (x = bbox[2]). The drawn ground stops on that line, but physics has ground at
  // y 0 everywhere, so a visitor walked off the modelled world. Collision only, nothing drawn, one wall.
  // It starts at z -2060: north of that the 잠원 module closes its own stretch, and its park lies east of the line.
  if (osm.bbox) K.phys.addWall?.(osm.bbox[2] + 0.2, -2060, osm.bbox[2] + 0.2, osm.bbox[3], -10, 60, 0.12, 'rim');
  // The south and west rims likewise, over their whole length, and the north rim from the west corner to x -198.1:
  // east of that the river and the 잠원 park carry on north of the line.
  if (osm.bbox && K.phys.addWall) {
    const [x0, z0, x1, z1] = osm.bbox, rim = (ax, az, bx, bz) => K.phys.addWall(ax, az, bx, bz, -10, 60, 0.12, 'rim');
    rim(x1 + 0.2, z1 + 0.2, x0 - 0.2, z1 + 0.2); rim(x0 - 0.2, z1 + 0.2, x0 - 0.2, z0 - 0.2); rim(x0 - 0.2, z0 - 0.2, -198.1, z0 - 0.2);
  }
  const streetLamps = [];
  const streetscape = streetPlacement(K, streetLamps, inspectStreetPlacement, streetPlacementEdits);
  // ---------- building index (for tree/POI placement tests) ----------
  const bGrid = new Map(); const CELL = 40;
  const bkey = (i, j) => i * 10007 + j;
  for (const b of osm.buildings) {
    const bb = polyBBox(b.poly); b._bb = bb;
    for (let i = Math.floor(bb[0] / CELL); i <= Math.floor(bb[2] / CELL); i++) for (let j = Math.floor(bb[1] / CELL); j <= Math.floor(bb[3] / CELL); j++) {
      const k = bkey(i, j); if (!bGrid.has(k)) bGrid.set(k, []); bGrid.get(k).push(b);
    }
  }
  const buildingAt = (x, z, pad = 0) => {
    for (const b of bGrid.get(bkey(Math.floor(x / CELL), Math.floor(z / CELL))) || []) {
      if (x < b._bb[0] - pad || x > b._bb[2] + pad || z < b._bb[1] - pad || z > b._bb[3] + pad) continue;
      if (pointInPoly(x, z, b.poly)) return b;
      if (pad > 0) for (let i = 0; i < b.poly.length; i++) { const a = b.poly[i], c = b.poly[(i + 1) % b.poly.length]; if (segDist(x, z, a, c) < pad) return b; }
    }
    return null;
  };
  // ---------- road index ----------
  const roads = osm.roads.filter(r => !claimedRoads.has(r.id));
  const rGrid = new Map(); const RC = 30;
  for (const r of roads) {
    if (r.tunnel) continue;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i], b = r.pts[i + 1];
      const x0 = Math.min(a[0], b[0]) - r.width, x1 = Math.max(a[0], b[0]) + r.width, z0 = Math.min(a[1], b[1]) - r.width, z1 = Math.max(a[1], b[1]) + r.width;
      for (let gi = Math.floor(x0 / RC); gi <= Math.floor(x1 / RC); gi++) for (let gj = Math.floor(z0 / RC); gj <= Math.floor(z1 / RC); gj++) {
        const k = bkey(gi, gj); if (!rGrid.has(k)) rGrid.set(k, []); rGrid.get(k).push({ r, a, b });
      }
    }
  }
  const onRoad = (x, z, carOnly = true, pad = 0.5) => {
    for (const s of rGrid.get(bkey(Math.floor(x / RC), Math.floor(z / RC))) || []) {
      if (carOnly && !CAR.has(s.r.hw)) continue;
      if (segDist(x, z, s.a, s.b) < s.r.width / 2 + pad) return s;
    }
    return null;
  };

  // Include claimed roads in topology/clearance, but never paint their approaches.
  const layout = roadLayout(osm, claimedRoads, K._.separateCarriageways);
  const roadStats = { junctions: layout.junctions.length, signalised: layout.junctions.filter(j => j.signal).length,
    renderedSignalised: 0, approaches: 0, crosswalks: 0, reusedCrosswalks: 0, signalAssemblies: 0,
    signalHeads: 0, pedestrianSignals: 0, missingPedestrianSignals: 0, guidePaths: 0,
    approachArrows: 0, dualCarriagewayWays: 0, quads: 0 };
  const countRoadDetail = fn => { const before = K._.stats.quads; fn(); roadStats.quads += K._.stats.quads - before; };
  const poleSites = [], crossingSites = [];
  // The ground-road index includes claimed ways and excludes flyovers; an
  // elevated carriageway's map footprint is not a lane at a sidewalk landing.
  const clearFurniture = (x, z, pad = 0.45) => !layout.allCarAt(x, z, pad) && !buildingAt(x, z, pad);
  registerRoadPaint(K);
  K.texture('city-tactile', 64, 64, (g, w, h) => {
    g.fillStyle = '#d4ae32'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6ce52';
    for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
  }, [0.4, 0.4]);

  // ---------- elevation for bridges / flyovers ----------
  // Bridge limits are survey points on the approaches. Connect adjoining
  // raised ways at one shared datum, even across a split between OSM layers.
  const elevatedWay = r => !r.tunnel && (r.bridge || r.layer > 0);
  const bridgeEnds = new Map(), endKey = p => p.join(',');
  for (const r of osm.roads.filter(elevatedWay)) {
    for (const p of [r.pts[0], r.pts.at(-1)]) {
      const key = endKey(p);
      const connected = bridgeEnds.get(key) || { count: 0, layer: Infinity };
      connected.count++;
      connected.layer = Math.min(connected.layer, Math.max(1, r.layer || 1));
      bridgeEnds.set(key, connected);
    }
  }
  const bridgeMid = new Map(), deckLinks = new Set();
  for (const r of osm.roads) if (elevatedWay(r) && CAR.has(r.hw)) for (const p of r.pts.slice(1, -1)) if (!bridgeMid.has(endKey(p))) bridgeMid.set(endKey(p), r);
  // A car link that leaves a raised way at one of that way's interior nodes joins its deck there. Neither deck's
  // side rail may run across the other: joins maps the link to that way, carried maps the way to its links.
  const joins = new Map(), carried = new Map();
  for (const r of osm.roads) {
    if (!elevatedWay(r) || !CAR.has(r.hw) || claimedRoads.has(r.id)) continue;
    const tops = [r.pts[0], r.pts.at(-1)].filter(p => bridgeEnds.get(endKey(p)).count === 1 && bridgeMid.has(endKey(p)));
    if (tops.length !== 1) continue;
    const join = { link: r, on: bridgeMid.get(endKey(tops[0])), top: tops[0] };
    joins.set(r.id, join); carried.set(join.on.id, [...(carried.get(join.on.id) || []), join]);
  }
  const nearWay = (x, z, q, d) => q.pts.some((c, j) => j && segDist(x, z, q.pts[j - 1], c) < d);
  const atJoin = (x, z, { top }) => Math.hypot(x - top[0], z - top[1]) < 100;
  // Is (x,z) on the deck the link joins? A place module's deck is found by its collision, so ask before the
  // link's own collision exists.
  function onHostDeck(join) {
    const { on, top } = join;
    if (!claimedRoads.has(on.id)) return (x, z) => atJoin(x, z, join) && nearWay(x, z, on, on.width / 2 - 0.1);
    // Collision heights are measured from the local ground, so compare at the deck's own (level) height.
    const deck = K.phys.support(top[0], top[1], 60).y, level = relief(...top) + deck;
    return (x, z) => deck > 3 && atJoin(x, z, join) && Math.abs(K.phys.support(x, z, level - relief(x, z) + 1).y - (level - relief(x, z))) < 0.3;
  }
  function bridgeEndHeight(p, host = false) {
    const node = bridgeEnds.get(endKey(p));
    const [x0,z0,x1,z1] = osm.bbox;
    const clipped = p[0] <= x0+.05 || p[0] >= x1-.05 || p[1] <= z0+.05 || p[1] >= z1-.05;
    if (node.count === 1 && !clipped && !host) {
      // A link that leaves another raised way at one of that way's interior nodes starts on its deck, not on the
      // ground below it: the deck a place module built there, or the same straight profile the city gives the way.
      const on = bridgeMid.get(endKey(p));
      if (on) deckLinks.add(endKey(p));
      if (on && claimedRoads.has(on.id)) {
        const deck = K.phys.support(p[0], p[1], 60).y;
        return relief(...p) + (deck > 3 ? deck : Math.max(1, on.layer || 1) * LAYER_H);
      }
      if (on) {
        const d = [0]; for (let i = 1; i < on.pts.length; i++) d.push(d[i - 1] + Math.hypot(on.pts[i][0] - on.pts[i - 1][0], on.pts[i][1] - on.pts[i - 1][1]));
        const a = bridgeEndHeight(on.pts[0], true), b = bridgeEndHeight(on.pts.at(-1), true);
        return a + (b - a) * d[on.pts.findIndex(q => endKey(q) === endKey(p))] / (d.at(-1) || 1);
      }
    }
    return relief(...p) + (node.count > 1 || clipped ? node.layer * LAYER_H : 0);
  }
  // A footbridge that lands on nothing but OSM steps (the 신반포로 overpass) would otherwise sit at road
  // level as a waist-high wall across the lanes. Lift its deck to clear traffic and turn the steps into stairs.
  const FOOT_DECK = 6.6, FOOT_DEPTH = 0.8; // deck top above the street; 0.8 m girder leaves 5.8 m clearance
  // The 신반포로 overpass and the 사평대로 one (1064676098, two OSM steps ways at each end) get this treatment.
  const FOOT_OVERPASS = new Set([248405786, 1064676098]), FOOT_STAIR_W = 1.8;
  const footBridges = new Set(), footSteps = new Map(), footEnds = new Map();
  const footStairs = []; // the flights built by footStair, for their night lamps
  // How far past a bridge end (outward along the bridge) the landing must start so it clears the carriageway.
  const carClear = (p, o) => {
    for (let ext = 0; ext < 5; ext += 0.25) {
      const x = p[0] + o[0] * ext, z = p[1] + o[1] * ext;
      const hit = roads.some(c => CAR.has(c.hw) && !elevatedWay(c) && !c.tunnel && c.width >= 6 && c.pts.some((a, i) => {
        const b = c.pts[i + 1]; if (!b) return false;
        const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
        return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < c.width / 2 + 0.4;
      }));
      if (!hit) return ext;
    }
    return 5;
  };
  for (const r of roads) {
    if (!FOOT_OVERPASS.has(r.id) || !elevatedWay(r)) continue;
    const ends = [r.pts[0], r.pts.at(-1)];
    if (ends.some(p => bridgeEnds.get(endKey(p)).count > 1)) continue;
    const steps = ends.map(p => roads.filter(s => s.hw === 'steps' && !elevatedWay(s) &&
      [s.pts[0], s.pts.at(-1)].some(q => endKey(q) === endKey(p))));
    if (steps.some(list => !list.length)) continue;
    footBridges.add(r.id);
    ends.forEach((p, k) => {
      const q = k ? r.pts.at(-2) : r.pts[1], o = norm(p[0] - q[0], p[1] - q[1]);
      footEnds.set(endKey(p), { o, ext: carClear(p, o) });
    });
    steps.forEach((list, k) => list.forEach(s => footSteps.set(s.id, { top: ends[k], bridge: r })));
  }
  function bridgeProfile(r, datum) {
    if (footBridges.has(r.id)) return r.pts.map(p => relief(...p) + FOOT_DECK - datum);
    const distances = [0], pts = r.pts;
    for (let i=1;i<pts.length;i++)
      distances.push(distances[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const start = bridgeEndHeight(pts[0]), end = bridgeEndHeight(pts.at(-1));
    const run = distances.at(-1) || 1;
    const hs = distances.map(s => start + (end-start)*s/run);
    // A link that comes down from another deck stays at deck height as far as its last node that has a ground
    // path or cycleway beside it, and only then descends: a straight line from deck to ground would lay the
    // low end of the ramp over that path as a wedge.
    const up = deckLinks.has(endKey(pts[0])), down = deckLinks.has(endKey(pts.at(-1)));
    if (up !== down) {
      const order = pts.map((_, i) => up ? i : pts.length - 1 - i), top = order[0], foot = order.at(-1);
      const beside = p => osm.roads.some(q => q !== r && !CAR.has(q.hw) && !q.tunnel && !elevatedWay(q) && !claimedRoads.has(q.id)
        && q.pts.some((c, j) => j && segDist(p[0], p[1], q.pts[j - 1], c) < (r.width + q.width) / 2));
      let hold = order.slice(1, -1).reverse().find(i => beside(pts[i]));
      const rise = hs[top] - relief(...pts[top]);
      if (hold !== undefined && !(rise < 8 && rise / Math.abs(distances[foot] - distances[hold]) <= 0.15)) hold = undefined;
      // It also stays level across the deck it leaves, as far as its first node whose full width is clear of that
      // deck: descending sooner would take it under the deck slab and up through the carriageway.
      const join = joins.get(r.id), on = join && onHostDeck(join), far = i => Math.abs(distances[i] - distances[top]);
      const touches = i => {
        const [dx, dz] = norm(pts[Math.min(pts.length - 1, i + 1)][0] - pts[Math.max(0, i - 1)][0], pts[Math.min(pts.length - 1, i + 1)][1] - pts[Math.max(0, i - 1)][1]);
        return [-1, 0, 1].some(s => on(pts[i][0] - dz * s * r.width / 2, pts[i][1] + dx * s * r.width / 2));
      };
      let clear = 0; while (on && clear < order.length - 2 && touches(order[clear])) clear++;
      if (clear && !(hold !== undefined && far(hold) > far(order[clear]))) hold = order[clear];
      if (hold !== undefined) {
        // A place module's deck is level across the join whatever the ground below does; the city's own follows the ground.
        const flat = clear && claimedRoads.has(join.on.id), drop = flat ? hs[top] - relief(...pts[hold]) : rise;
        for (const i of order.slice(1, -1)) {
          const g = relief(...pts[i]);
          hs[i] = far(i) <= far(hold) ? (flat ? hs[top] : g + rise)
            : g + drop * Math.abs(distances[foot] - distances[i]) / Math.abs(distances[foot] - distances[hold]);
        }
      }
    }
    return hs.map(h => h - datum);
  }

  // ---------- areas ----------
  const areaMat = {
    'leisure:park': 'grass', 'landuse:grass': 'grass', 'leisure:garden': 'grass', 'natural:grassland': 'grass', 'landuse:forest': { tex: 'grass', color: 0xb0d0a0 },
    'natural:wood': { tex: 'grass', color: 0xa8c898 }, 'leisure:pitch': { tex: 'grass', color: 0xcfe8b0 }, 'leisure:playground': { tex: 'sidewalk', color: 0xe8d8c0 },
    'amenity:parking': { tex: 'asphalt', color: 0xdddddd }, 'leisure:track': { tex: 'concrete', color: 0xd88870 }, 'place:islet': { tex: 'grass', color: 0xd8e0b0 },
    'man_made:pier': 'wood', 'leisure:schoolyard': { tex: 'concrete', color: 0xe0c8a8 }, 'leisure:sports_centre': { tex: 'concrete', color: 0xd0d0c8 },
    'highway:pedestrian': 'sidewalk', 'leisure:fitness_station': 'sidewalk', 'landuse:construction': { tex: 'concrete', color: 0xc8b090 },
  };
  const areaY = { 'amenity:parking': 0.018, 'leisure:pitch': 0.016, 'leisure:track': 0.017, 'leisure:playground': 0.017, 'man_made:pier': 0.25 };
  const precinctY = -.014;
  const precinctMat = {
    'landuse:residential': { tex: 'concrete', color: 0xb6b5ae },
    'amenity:school': { tex: 'concrete', color: 0xd0c8b6 },
    'landuse:commercial': { tex: 'sidewalk', color: 0xd0c9bd },
    'place:square': 'sidewalk',
  };
  const plantedKinds = new Set(['leisure:park', 'landuse:grass', 'leisure:garden',
    'natural:grassland', 'landuse:forest', 'natural:wood']);
  const waterOutline = a => a.id === 152336 && claimedAreas.has(981963451) ? withJamwonInlet(a.poly) : a.poly;
  const channelCuts = osm.areas.filter(a => a.kind === 'natural:water' && !claimedAreas.has(a.id))
    .map(a => ({poly: waterOutline(a), inner: a.holes}));
  const cuts = [...K._.groundHoles, ...channelCuts].map(c => ({...c, bounds: polyBBox(c.poly)}));
  const placeCuts = cuts.slice(0, K._.groundHoles.length); // openings place modules made themselves
  // Stair and escalator wells that place modules open in the street. A road, cycleway or sidewalk ribbon
  // drawn here must not lie over them like a lid; plazas and river banks are larger and keep their own paving.
  const wells = K._.groundHoles.filter(h => polyArea(h.poly) < 220).map(c => ({...c, bounds: polyBBox(c.poly)}));
  function wellsAt(poly) {
    const [x0,z0,x1,z1] = polyBBox(poly);
    return wells.filter(({bounds: b}) => b[0] <= x1 && b[2] >= x0 && b[1] <= z1 && b[3] >= z0);
  }
  const inWell = (x, z) => wells.some(({bounds: b, poly}) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3] && pointInPoly(x, z, poly));
  // A larger opening of a place (an open underpass cut) that a road only overhangs with its margin, its centre
  // line staying on the ground beside the cut: lane paint out there hung in mid-air over the ramp below. Where the
  // centre line itself crosses the opening the road is the lid of what lies under it and keeps its paint.
  const bigCuts = placeCuts.filter(c => polyArea(c.poly) >= 220);
  const inCut = (x, z, {bounds: b, poly, inner}) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3] && pointInPoly(x, z, poly) && !(inner || []).some(h => pointInPoly(x, z, h));
  function rimCuts(e) { // e: one straight stretch of a road; lid: where along it the centre line is over the cut
    const x0 = Math.min(e.a[0], e.b[0]), x1 = Math.max(e.a[0], e.b[0]), z0 = Math.min(e.a[1], e.b[1]), z1 = Math.max(e.a[1], e.b[1]), m = e.r.width / 2;
    return bigCuts.filter(c => c.bounds[0] <= x1 + m && c.bounds[2] >= x0 - m && c.bounds[1] <= z1 + m && c.bounds[3] >= z0 - m).map(c => {
      const lid = [];
      for (let s = 0; s <= e.L; s += 0.5) if (inCut(e.a[0] + e.dx * s, e.a[1] + e.dz * s, c)) lid.push(s);
      return { c, lid, reach: 2 * e.r.width };
    });
  }
  function cutsAt(poly) {
    const [x0,z0,x1,z1] = polyBBox(poly);
    return cuts.filter(({bounds: b}) => b[0] <= x1 && b[2] >= x0 && b[1] <= z1 && b[3] >= z0);
  }
  function inOpening(x, z, nearby) {
    return nearby.some(c => pointInPoly(x,z,c.poly) && !(c.inner || []).some(r => pointInPoly(x,z,r)));
  }
  function groundCover(material, poly, y, inner, nearby) {
    if (!nearby.length) return K.hpoly(material,poly,y,true,inner);
    const holes = [...nearby, ...(inner || []).map(r => ({poly:r}))];
    cutSurface(poly, holes, piece => K.hpoly(material,piece,y));
  }
  const pierDecks = []; // jetties drawn here: their open edges get the same guard
  const bankGuards = []; // bank wall pieces, raised into a guard once every floor that may cross them exists
  for (const a of osm.areas) {
    if (claimedAreas.has(a.id)) continue;
    if (a.kind === 'natural:water') {
      const han = a.id === 152336;
      const outline = waterOutline(a);
      const wy = polyArea(outline) > 20000 ? -1.4 : -0.5;
      K.groundHole(outline, a.holes);
      const stream = a.id === 248405787; // Banpocheon's banks descend along the channel.
      const datum = relief(...outline[0]);
      const level = stream ? wy : wy + Math.min(...outline.map(p => relief(...p))) - datum;
      const streamBase=(x,z)=>streamWaterBase(x,z,relief(x,z));
      function waterMesh() {
        K.hpoly(han ? 'hanRiver' : 'water', outline, level, true, a.holes);
        K.phys.addSurface(outline, level - 0.7, { holes: a.holes, slow: 0.7, tag: 'water' });
        const ns = K.orient(outline);
        // The bank stops a wader: without it they walk under the lawn and drop out of the world. Collision only,
        // from the bed to the bank top and no higher, so decks and bridges above stay open. A stretch that opens
        // onto water (the river itself, or a place module's own water floor) is not a bank and stays open.
        const wet = (x, z) => pointInPoly(x, z, outline) && !(a.holes || []).some(h => pointInPoly(x, z, h));
        // A page that loads one area needs this only for the banks its visitor can reach before the next area loads.
        const onPage = (x, z) => !shellBounds || x >= shellBounds[0] && x <= shellBounds[2] && z >= shellBounds[1] && z <= shellBounds[3];
        // The stream's water follows its own bank profile, so its bank tops are measured from that, not from one datum.
        const base = stream ? streamBase : () => datum;
        const bankWall = (p, q) => {
          const len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(len / 8);
          for (let j = 0; j < n; j++) {
            const at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
            const [x, z] = at(j / n), [xx, zz] = at((j + 1) / n), mx = (x + xx) / 2, mz = (z + zz) / 2;
            if (!onPage(mx, mz)) continue;
            const ox = (q[1] - p[1]) / len * 0.8, oz = (p[0] - q[0]) / len * 0.8, s = wet(mx + ox, mz + oz) ? -1 : 1;
            const lx = mx + ox * s, lz = mz + oz * s;
            // A place module's cut counts as water only where it laid a floor at bed level (the 잠원 seam and inlet);
            // a cut with nothing down there, like the poplar lawn band, is still a bank.
            // Where the place keeps a sunken lawn across the shoreline instead, the wall ends at that lawn so people
            // on it walk on while a wader below still stops.
            const bed = level - 0.7 + base(lx, lz) - relief(lx, lz);
            const cut = !wet(lx, lz) && placeCuts.some(({bounds: b, poly}) => lx >= b[0] && lx <= b[2] && lz >= b[1] && lz <= b[3] && pointInPoly(lx, lz, poly));
            if (wet(lx, lz) || cut && Math.abs(K.phys.support(lx, lz, bed + 0.5).y - bed) < 0.5) continue;
            const sunk = cut ? K.phys.support(lx, lz, 0.5).y : 0;
            const top = relief(x, z) - base(x, z) + (sunk < 0 && sunk > -Infinity ? sunk : 0), rise = relief(xx, zz) - base(xx, zz) - relief(x, z) + base(x, z);
            const wall = K.phys.addWall(x, z, xx, zz, level - 1 - Math.abs(rise), top, 0.12, 'water', rise);
            bankGuards.push({wall, x, z, xx, zz, top, rise, ox: -ox * s / 0.8, oz: -oz * s / 0.8, land: sunk < 0 && sunk > -Infinity ? sunk : 0, anchor: outline[0], base: stream ? streamBase : null});
          }
        };
        for (let i = 0; i < outline.length; i++) {
          const p = outline[i], q = outline[(i + 1) % outline.length];
          if(stream){
            const near=Math.min(p[0],q[0])<-675 && Math.max(p[0],q[0])>-775 && Math.min(p[1],q[1])<625 && Math.max(p[1],q[1])>525;
            const n=near?Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/3):1;
            for(let j=0;j<n;j++){
              const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
              const [x,z]=at(j/n),[xx,zz]=at((j+1)/n);
              K.quad({tex:'concrete',color:0x9a9890},[[x,level-1,z],[xx,level-1,zz],
                [xx,relief(xx,zz)-streamBase(xx,zz)+.01,zz],[x,relief(x,z)-streamBase(x,z)+.01,z]],[-ns[i][0],0,-ns[i][1]]);
            }
            bankWall(p, q);
          }else{
            K.quad({tex:'concrete',color:0x9a9890},[[p[0],level-1,p[1]],[q[0],level-1,q[1]],
              [q[0],relief(...q)-datum+.01,q[1]],[p[0],relief(...p)-datum+.01,p[1]]],[-ns[i][0],0,-ns[i][1]]);
            bankWall(p, q);
          }
        }
        if (!stream) for (const h of a.holes || []) h.forEach((p, i) => bankWall(p, h[(i + 1) % h.length]));
      }
      if (stream) K.withTerrainSurface(streamBase,waterMesh);
      else K.withTerrainAnchor(...outline[0], waterMesh);
      for (const h of a.holes || []) K.hpoly({ tex: 'grass', color: 0xd8e0b0 }, h, 0.0, true);
      continue;
    }
    if (a.kind === 'amenity:parking' &&
        (a.layer || a.parking === 'underground' || a.parking === 'multi-storey')) continue;
    const precinct = precinctMat[a.kind];
    const material = precinct || areaMat[a.kind];
    if (!material) continue;
    const y = precinct ? precinctY : (areaY[a.kind] ?? .012);
    const nearby = cutsAt(a.poly);
    if (a.kind === 'man_made:pier') {
      K.hpoly(material, a.poly, y, true, a.holes);
      K.phys.addSurface(a.poly, y, {});
      pierDecks.push({poly: a.poly, y});
    } else {
      groundCover(material, a.poly, y, a.holes, nearby);
    }
    const cover = parcelCover[a.id];
    if (cover) {
      for (const [outer,...inner] of cover.green) {
        groundCover({tex:'grass',color:0xb7c89e},outer,.003,inner,cutsAt(outer));
      }
      for (const [x,z,height] of cover.trees) {
        if (!inOpening(x,z,nearby)) streetscape.tree(x,z,{h:height,kind:'zelkova'});
      }
    }
    if (a.kind === 'amenity:parking' && polyArea(a.poly) > 300) parkingLines(a, nearby);
    if (plantedKinds.has(a.kind)) fillTrees(a.poly, a.holes, nearby,
      a.kind === 'landuse:forest' || a.kind === 'natural:wood' ? 90 : 260);
  }
  function parkingLines(a, nearby) {
    // stall lines along the longest edge direction
    let best = 0, dir = [1, 0];
    for (let i = 0; i < a.poly.length; i++) { const p = a.poly[i], q = a.poly[(i + 1) % a.poly.length]; const L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > best) { best = L; dir = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; } }
    const bb = polyBBox(a.poly); const cx = (bb[0] + bb[2]) / 2, cz = (bb[1] + bb[3]) / 2; const R = Math.hypot(bb[2] - bb[0], bb[3] - bb[1]) / 2;
    const nx = -dir[1], nz = dir[0];
    const free = (x,z) => pointInPoly(x,z,a.poly) && !(a.holes || []).some(h => pointInPoly(x,z,h))
      && !inOpening(x,z,nearby) && !buildingAt(x,z) && !onRoad(x,z,false,.15);
    // A stall on a bank steeper than a parking grade keeps its lines but no car: there it would lean into its neighbours.
    const steep = (x, z) => Math.hypot(relief(x + nx * 2, z + nz * 2) - relief(x - nx * 2, z - nz * 2), relief(x + dir[0] * 2, z + dir[1] * 2) - relief(x - dir[0] * 2, z - dir[1] * 2)) > 0.6;
    for (let row = -R; row < R; row += 11) for (let t = -R; t < R; t += 2.5) {
      const x = cx + dir[0] * t + nx * row, z = cz + dir[1] * t + nz * row;
      if (![0,2.5,5].every(d => free(x+nx*d,z+nz*d))) continue;
      paintQuad(K, 0xf2f2f2, [[x, 0.022, z], [x + nx * 5, 0.022, z + nz * 5], [x + nx * 5 + dir[0] * 0.12, 0.022, z + nz * 5 + dir[1] * 0.12], [x + dir[0] * 0.12, 0.022, z + dir[1] * 0.12]]);
      if (rnd() < 0.55 && [0,2.5,5].every(d => free(x+nx*d+dir[0]*2.4,z+nz*d+dir[1]*2.4))) {
        const kind = rnd() < 0.15 ? 'van' : 'car', px = x + nx * 2.5 + dir[0] * 1.25, pz = z + nz * 2.5 + dir[1] * 1.25;
        if (!steep(px, pz)) K.vehicle({ y: areaY['amenity:parking'], x: px, z: pz, rotY: Math.atan2(nx, nz), kind, solid: true });
      }
    }
  }
  // The surface courts beside Mido 306/307 have perpendicular parking on the
  // photographed apartment-facing aprons. Use the surveyed OSM service ways
  // to orient the rows and leave every cross aisle and mapped opening clear.
  const mido = osm.areas.find(a => a.id === 414891728 && !claimedAreas.has(a.id));
  if (mido) {
    const rows = [[913880499,1,4], [913880501,7,15], [913880498,0,3]];
    const plantings = parcelCover[mido.id]?.green || [];
    const nearby = cutsAt(mido.poly);
    const randomCar = K.rand(306307), randomBody = K.rand(602301);
    const occupied = [];
    function clearApron(x,z) {
      return pointInPoly(x,z,mido.poly) && !inOpening(x,z,nearby) &&
        !buildingAt(x,z,.5) && !onRoad(x,z,false,.15) &&
        !plantings.some(([outer,...inner]) => pointInPoly(x,z,outer) && !inner.some(h => pointInPoly(x,z,h)));
    }
    for (const [id,first,last] of rows) {
      const way = roads.find(r => r.id === id);
      if (!way || way.pts.length <= last) continue;
      for (let i=first; i<last; i++) {
        const [ax,az] = way.pts[i], [bx,bz] = way.pts[i+1];
        const length = Math.hypot(bx-ax,bz-az);
        const dx=(bx-ax)/length, dz=(bz-az)/length;
        for (const side of [-1,1]) {
          const nx=-dz*side, nz=dx*side;
          for (let s=1.5; s+2.7<length; s+=2.7) {
            const pos=(u,v)=>[ax+dx*(s+u)+nx*(way.width/2+.6+v), az+dz*(s+u)+nz*(way.width/2+.6+v)];
            const sample=[pos(0,0),pos(0,4.8),pos(2.55,4.8),pos(2.55,0),pos(1.275,2.4)];
            if (!sample.every(p=>clearApron(...p))) continue;
            const [x,z]=sample[4];
            if (occupied.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<2.6)) continue;
            occupied.push([x,z]);
            K.hpoly(0xe4e0d6,[pos(0,4.71),pos(0,4.8),pos(2.55,4.8),pos(2.55,4.71)],.016);
            K.hpoly(0xe4e0d6,[pos(0,0),pos(0,4.8),pos(.09,4.8),pos(.09,0)],.016);
            if (randomCar()<.66) K.vehicle({x,z,y:precinctY,rotY:Math.atan2(nx,nz)+(randomCar()<.5?Math.PI:0),kind:'car',body:banpoParkedBody(randomBody()),solid:true});
          }
        }
      }
    }
  }
  function fillTrees(poly, holes, nearby, perTree) {
    const n = Math.min(400, Math.floor(polyArea(poly) / perTree)); const bb = polyBBox(poly); let k = 0, g = 0;
    while (k < n && g++ < n * 8) {
      const x = bb[0] + rnd() * (bb[2] - bb[0]), z = bb[1] + rnd() * (bb[3] - bb[1]);
      if (!pointInPoly(x, z, poly) || inOpening(x,z,nearby) || (holes && holes.some(h => pointInPoly(x, z, h))) || buildingAt(x, z, 2) || onRoad(x, z, false, 1)) continue;
      streetscape.tree(x, z, { kind: rnd() < 0.2 ? 'pine' : rnd() < 0.5 ? 'cherry' : 'zelkova', h: 6 + rnd() * 6 }); k++;
    }
  }

  // ---------- roads ----------
  // Where a bridge takes off, the ground carriageway a place module claimed stops square under the deck.
  // An unclaimed link that merges into it at that node is cut along the same line, not past it at its own angle.
  const takeoffEnds = new Map();
  for (const c of osm.roads) {
    if (!claimedRoads.has(c.id) || !CAR.has(c.hw) || c.tunnel || elevatedWay(c) || c.pts.length < 2) continue;
    for (const [p, q] of [[c.pts[0], c.pts[1]], [c.pts.at(-1), c.pts.at(-2)]]) {
      const key = endKey(p), old = takeoffEnds.get(key);
      if (bridgeEnds.has(key) && !(old && old.width >= c.width)) takeoffEnds.set(key, { width: c.width, line: norm(p[1] - q[1], q[0] - p[0]) });
    }
  }
  const endLine = (r, p) => { const c = takeoffEnds.get(endKey(p)); return c && c.width > r.width ? c.line : null; };
  const hasStreamBridge=drawStreamBridge(K,roads);
  const roadMat = { tex: 'asphalt' };
  const busMat = { tex: 'asphalt', color: 0xd88870 };
  for (const r of roads) {
    if (r.tunnel || r.pts.length < 2 || (hasStreamBridge && streamDeckIds.has(r.id))) continue;
    if (r.hw === 'corridor' || (r.level && r.level.startsWith('-'))) continue;
    const car = CAR.has(r.hw);
    const elevated = elevatedWay(r);
    let mat, y0;
    if (car) { mat = r.hw === 'busway' ? busMat : roadMat; y0 = r.hw === 'service' ? 0.02 : 0.03; }
    else if (r.hw === 'cycleway') { mat = { tex: 'concrete', color: 0xc07060 }; y0 = 0.045; }
    else if (r.hw === 'steps') { mat = 'darkstone'; y0 = 0.05; }
    else if (r.footway === 'crossing') { mat = null; y0 = 0.05; }
    else { mat = 'sidewalk'; y0 = 0.05; }
    const w = r.footway === 'crossing' ? 0 : (car ? r.width : Math.max(1.5, r.width));
    if (footSteps.has(r.id)) { footStair(r, footSteps.get(r.id), FOOT_STAIR_W); continue; }
    const depth = footBridges.has(r.id) ? FOOT_DEPTH : 1.2;
    // 원베일리's park ramp head lies under the first metre of this cycleway, and the ribbon's square end showed on
    // the ramp floor as a red triangle behind the raised paving. The ribbon starts 0.9 m in, under that paving.
    const [s0, s1] = r.pts, lead = r.id === 1481658415 ? 0.9 / Math.hypot(s1[0] - s0[0], s1[1] - s0[1]) : 0;
    const pts = lead ? [[s0[0] + (s1[0] - s0[0]) * lead, s0[1] + (s1[1] - s0[1]) * lead], ...r.pts.slice(1)] : r.pts;
    function drawRoad(hs, datum) {
      if (mat && w > 0) ribbon(pts, hs, w, mat, y0, elevated,r.id===streamWalk,depth,footBridges.has(r.id),
        car && !elevated && takeoffEnds.size ? [endLine(r, r.pts[0]), endLine(r, r.pts.at(-1))] : null, elevated ? joinHidden(r) : null);
      if (footBridges.has(r.id)) footPiers(r, hs, w, datum);
      else if (elevated) elevatedExtras(r, hs, w || r.width, datum);
      // A deck cut off by the map's rim ends in mid-air there: collision across that end, nothing drawn.
      if (elevated && osm.bbox) for (const i of [0, r.pts.length - 1]) {
        const p = r.pts[i], q = r.pts[i ? i - 1 : 1], [x0, z0, x1, z1] = osm.bbox;
        if (!(p[0] <= x0 + .05 || p[0] >= x1 - .05 || p[1] <= z0 + .05 || p[1] >= z1 - .05)) continue;
        const [dx, dz] = norm(p[0] - q[0], p[1] - q[1]), h = (w || r.width) / 2;
        K.phys.addWall(p[0] - dz * h, p[1] + dx * h, p[0] + dz * h, p[1] - dx * h, hs[i] - 0.2, hs[i] + 1.6, 0.1, 'rim');
      }
      if (r.footway === 'crossing') countRoadDetail(() => zebra(r.pts, hs));
    }
    if (elevated) {
      const [x,z] = r.pts[0], datum = relief(x,z);
      K.withTerrainAnchor(x,z,() => drawRoad(bridgeProfile(r,datum),datum));
    } else {
      drawRoad(new Array(r.pts.length).fill(0),0);
      if (car && layout.byRoad.has(r.id) && r.width >= 6) countRoadDetail(() => markings(r,y0+.012));
      if (MAJOR.has(r.hw)) streetside(r);
    }
  }
  // Stairs from the sidewalk up to a footbridge end. OSM draws them to the bridge's centre line at the curb.
  // The flight is moved back by half the deck width and outward past the curb, so it sits on the sidewalk
  // and lands on the side of the end landing (footPiers), never on the lanes. Rails on both sides.
  function footStair(r, { top: end, bridge }, w) {
    const far = endKey(r.pts[0]) === endKey(end) ? r.pts.at(-1) : r.pts[0];
    const L = Math.hypot(end[0] - far[0], end[1] - far[1]), ux = (end[0] - far[0]) / L, uz = (end[1] - far[1]) / L;
    const { o, ext } = footEnds.get(endKey(end));
    const back = bridge.width / 2, side = ext + w / 2 + 0.05;
    const move = p => [p[0] - ux * back + o[0] * side, p[1] - uz * back + o[1] * side];
    const bottom = move(far), top = move(end);
    const datum = relief(...bottom), yb = relief(...end) + FOOT_DECK + 0.05 - datum;
    K.withTerrainAnchor(bottom[0], bottom[1], () => {
      K.stairs(bottom[0], bottom[1], top[0], top[1], { w, ya: 0.05, yb, mat: 'darkstone', rails: false });
      for (const s of [-1, 1]) {
        const nx = -uz * s, nz = ux * s;
        const ax = bottom[0] + nx * (w / 2 + 0.05), az = bottom[1] + nz * (w / 2 + 0.05), bx = ax + ux * L, bz = az + uz * L;
        K.quad(0x6c7076, [[ax, 0.05, az], [bx, yb, bz], [bx, yb + 1.05, bz], [ax, 1.1, az]], [nx, 0, nz]);
        K.quad(0x6c7076, [[bx, yb, bz], [ax, 0.05, az], [ax, 1.1, az], [bx, yb + 1.05, bz]], [-nx, 0, -nz]);
        K.phys.addWall(ax, az, bx, bz, -0.2, 1.1, 0.1, 'rail', yb - 0.05);
      }
    });
    footStairs.push({ x: (bottom[0] + top[0]) / 2, z: (bottom[1] + top[1]) / 2, ux, uz, w, out: -uz * o[0] + ux * o[1] < 0 ? -1 : 1 });
  }
  // A parapet wall seen from both sides, with a cap and a physics rail.
  function parapet(a, b, ya, yb, h = 1.0) {
    const [dx, dz] = norm(b[0] - a[0], b[1] - a[1]), nx = -dz, nz = dx, t = 0.08;
    const A = [a[0] + nx * t, a[1] + nz * t], B = [b[0] + nx * t, b[1] + nz * t], C = [a[0] - nx * t, a[1] - nz * t], D = [b[0] - nx * t, b[1] - nz * t];
    const mat = { tex: 'concrete', color: 0xc8c4bc };
    K.quad(mat, [[A[0], ya, A[1]], [B[0], yb, B[1]], [B[0], yb + h, B[1]], [A[0], ya + h, A[1]]], [nx, 0, nz]);
    K.quad(mat, [[D[0], yb, D[1]], [C[0], ya, C[1]], [C[0], ya + h, C[1]], [D[0], yb + h, D[1]]], [-nx, 0, -nz]);
    K.quad(0xb0aca4, [[A[0], ya + h, A[1]], [B[0], yb + h, B[1]], [D[0], yb + h, D[1]], [C[0], ya + h, C[1]]], [0, 1, 0]);
    K.phys.addWall(a[0], a[1], b[0], b[1], ya - 0.2, ya + h, 0.1, 'rail', yb - ya);
  }
  // Each footbridge end gets a landing that runs out past the curb onto the sidewalk; the stairs land on its
  // two sides. Columns stand under the landing, behind the curb, clear of the lanes.
  function footPiers(r, hs, w, datum) {
    const pts = r.pts, n = pts.length - 1, conc = { tex: 'concrete', color: 0xc8c4bc };
    for (const i of [0, n]) {
      const { o, ext } = footEnds.get(endKey(pts[i])), E = ext + FOOT_STAIR_W + 0.1, hw = w / 2;
      const [cx, cz] = pts[i], ax = -o[1], az = o[0], y = hs[i] + 0.05;
      const P = (s, l) => [cx + o[0] * s + ax * l, cz + o[1] * s + az * l];
      K.slab([P(0, -hw), P(E, -hw), P(E, hw), P(0, hw)], y, { mat: 'sidewalk', thick: FOOT_DEPTH, under: 0x8f8c86, edgeMat: conc });
      parapet(P(E, -hw), P(E, hw), y, y);
      for (const l of [-hw, hw]) {
        parapet(P(0, l), P(ext + 0.05, l), y, y);
        const [x, z] = P((ext + E) / 2, l * 0.8), ground = relief(x, z) - datum;
        K.cyl({ x, z, y: ground - 0.5, r: 0.35, h: y - FOOT_DEPTH - ground + 0.5, mat: conc, seg: 10 });
      }
    }
  }
  // Where a link deck and the deck it leaves lie on each other: the part of this way's side that is on the other deck.
  function joinHidden(r) {
    const join = joins.get(r.id), links = carried.get(r.id);
    if (join) return onHostDeck(join);
    return links ? (x, z) => links.some(j => atJoin(x, z, j) && nearWay(x, z, j.link, j.link.width / 2 - 0.1)) : null;
  }
  // The stretches [t0,t1] of the line a-b that are not hidden, sampled every 0.25 m.
  function openRuns(a, b, hidden) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4)), out = [];
    for (let k = 0, from = -1; k <= n; k++) {
      const t = (k + 0.5) / n, open = k < n && !hidden(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
      if (open && from < 0) from = k;
      if (!open && from >= 0) { out.push([from / n, k / n]); from = -1; }
    }
    return out;
  }
  // Place openings that a deck outline really overlaps, found on a 0.5 m grid (a strip can cross a strip with
  // no corner inside the other, and bounding boxes alone also catch near misses).
  function lidCuts(outline) {
    const [x0, z0, x1, z1] = polyBBox(outline);
    return placeCuts.filter(c => {
      if (c.bounds[0] > x1 || c.bounds[2] < x0 || c.bounds[1] > z1 || c.bounds[3] < z0) return false;
      for (let x = Math.max(x0, c.bounds[0]); x <= Math.min(x1, c.bounds[2]); x += 0.5)
        for (let z = Math.max(z0, c.bounds[1]); z <= Math.min(z1, c.bounds[3]); z += 0.5)
          if (inCut(x, z, c) && pointInPoly(x, z, outline)) return true;
      return false;
    });
  }
  function ribbon(pts, hs, w, mat, y0, elevated,streamPath=false,depth=1.2,footDeck=false,endLines=null,hidden=null) {
    const n = pts.length; const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i]; const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      let nx = -dz, nz = dx; let scale = 1;
      if (i > 0 && i < n - 1) { // miter
        const d1 = norm(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]), d2 = norm(pts[i + 1][0] - p[0], pts[i + 1][1] - p[1]);
        const m = norm(-(d1[1] + d2[1]), d1[0] + d2[0]); const dot = m[0] * -d1[1] + m[1] * d1[0]; if (dot > 0.3) { nx = m[0]; nz = m[1]; scale = 1 / dot; }
      } else if (endLines && endLines[i ? 1 : 0]) { // end cut along a neighbouring carriageway's end line
        const m = endLines[i ? 1 : 0], dot = m[0] * nx + m[1] * nz;
        if (Math.abs(dot) > 0.5) { nx = m[0] * Math.sign(dot); nz = m[1] * Math.sign(dot); scale = 1 / Math.abs(dot); }
      }
      L.push([p[0] + nx * w / 2 * scale, p[1] + nz * w / 2 * scale]); R.push([p[0] - nx * w / 2 * scale, p[1] - nz * w / 2 * scale]);
    }
    // The paving texture is drawn 2.4 m wide like the sidewalks beside it; stretched over 6 m its blocks came out 2.5 times too big.
    let u = 0; const uv = mat === 'sidewalk' ? 2.4 : 6;
    // A deck join: the side rails stop at the other deck's edge, and a stretch lying wholly on the other deck is
    // not drawn. Worked out before this way's own collision is added.
    const runs = hidden && [L, R].map(A => A.slice(1).map((q, i) => openRuns(A[i], q, hidden)));
    const within = hidden && pts.map((_, i) => hidden(...L[i]) && hidden(...R[i]));
    for (let i = 0; i < n - 1; i++) {
      const seg = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      if (within && within[i] && within[i + 1]) { u += seg; continue; }
      const ya = hs[i] + y0, yb = hs[i + 1] + y0;
      const outline = [L[i], L[i + 1], R[i + 1], R[i]];
      // A flat deck at grade that a place opening rises through (원베일리's park ramp and stair under the
      // 올림픽대로 piece OSM 1550129320): deck, collision and rails stop at the opening as the ground does.
      // Raised or sloping decks stay whole.
      const lid = elevated && !runs && Math.max(ya, yb) < 1 && Math.abs(yb - ya) < 0.05 ? lidCuts(outline) : [];
      const lidRuns = lid.length ? [L, R].map(A => openRuns(A[i], A[i + 1], (x, z) => lid.some(c => inCut(x, z, c)))) : null;
      const open = elevated ? lid : wellsAt(outline);
      if (open.length) cutSurface(outline, open, piece => K.hpoly(mat, piece, ya));
      else K.quad(mat, [[L[i][0], ya, L[i][1]], [L[i + 1][0], yb, L[i + 1][1]], [R[i + 1][0], yb, R[i + 1][1]], [R[i][0], ya, R[i][1]]], [0, 1, 0], [[u / uv, 0], [(u + seg) / uv, 0], [(u + seg) / uv, w / uv], [u / uv, w / uv]]);
      if(streamPath && Math.min(pts[i][0],pts[i+1][0])<-675 && Math.max(pts[i][0],pts[i+1][0])>-775 &&
          Math.min(pts[i][1],pts[i+1][1])<625 && Math.max(pts[i][1],pts[i+1][1])>525){
        K.phys.addSurface([L[i],L[i+1],R[i+1],R[i]],y0,{tag:'stream-greenway'});
      }
      if (elevated) {
        if (lid.length) cutSurface(outline, lid, piece => K.hpoly(0x8f8c86, piece, ya - depth, false));
        else K.quad(0x8f8c86, [[R[i][0], ya - depth, R[i][1]], [R[i + 1][0], yb - depth, R[i + 1][1]], [L[i + 1][0], yb - depth, L[i + 1][1]], [L[i][0], ya - depth, L[i][1]]], [0, -1, 0]);
        if (!runs && !lidRuns) for (const [A, B, s] of [[L, L, 1], [R, R, -1]]) {
          K.quad({ tex: 'concrete', color: 0xc8c4bc }, [[A[i][0], ya - depth, A[i][1]], [B[i + 1][0], yb - depth, B[i + 1][1]], [B[i + 1][0], yb + 0.9, B[i + 1][1]], [A[i][0], ya + 0.9, A[i][1]]], [s * -(pts[i + 1][1] - pts[i][1]), 0, s * (pts[i + 1][0] - pts[i][0])]);
        }
        if (lid.length) K.phys.addSurface(outline, ya, { tag: 'road', holes: lid.map(c => c.poly) });
        else K.phys.addRamp(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w / 2, ya, yb, { tag: 'road' });
        if (i > 0) { // the two collision strips meeting at a bend leave a wedge open on its outer side, inside the mitred rail
          const p = pts[i], d1 = norm(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]), d2 = norm(pts[i + 1][0] - p[0], pts[i + 1][1] - p[1]);
          const turn = d1[0] * d2[1] - d1[1] * d2[0], h = (turn > 0 ? -1 : 1) * w / 2;
          if (Math.abs(turn) > 1e-3) K.phys.addSurface([p, [p[0] - d1[1] * h, p[1] + d1[0] * h], (h > 0 ? L : R)[i], [p[0] - d2[1] * h, p[1] + d2[0] * h]], ya, { tag: 'road' });
        }
        if (runs || lidRuns) for (const [k, A, s] of [[0, L, 1], [1, R, -1]]) for (const [t0, t1] of lidRuns ? lidRuns[k] : runs[k][i]) {
          const at = t => [A[i][0] + (A[i + 1][0] - A[i][0]) * t, ya + (yb - ya) * t, A[i][1] + (A[i + 1][1] - A[i][1]) * t], a = at(t0), b = at(t1);
          K.quad({ tex: 'concrete', color: 0xc8c4bc }, [[a[0], a[1] - depth, a[2]], [b[0], b[1] - depth, b[2]], [b[0], b[1] + 0.9, b[2]], [a[0], a[1] + 0.9, a[2]]], [s * -(pts[i + 1][1] - pts[i][1]), 0, s * (pts[i + 1][0] - pts[i][0])]);
          K.phys.addWall(a[0], a[2], b[0], b[2], a[1] - 0.2, a[1] + 0.9, 0.1, 'rail', b[1] - a[1]);
        }
        else if (footDeck) for (const A of [L, R]) parapet(A[i], A[i + 1], ya, yb, 0.9);
        else for (const A of [L, R]) K.phys.addWall(A[i][0], A[i][1], A[i + 1][0], A[i + 1][1], ya - 0.2, ya + 0.9, 0.1, 'rail', yb - ya);
      }
      u += seg;
    }
  }
  function elevatedExtras(r, hs, w, datum) {
    let acc = 0;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i], b = r.pts[i + 1]; const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = (30 - acc % 30); t < seg; t += 30) {
        const h = hs[i] + (hs[i + 1] - hs[i]) * t / seg;
        const x = a[0] + (b[0] - a[0]) * t / seg, z = a[1] + (b[1] - a[1]) * t / seg;
        const ground = relief(x,z)-datum;
        if (h-ground < 3 || buildingAt(x, z)) continue;
        // A link lifted onto another deck crosses roads and paths it used to lie beside: no column in their way.
        if ((deckLinks.has(endKey(r.pts[0])) || deckLinks.has(endKey(r.pts.at(-1)))) && osm.roads.some(q => q !== r && !q.tunnel && q.pts.some((c, j) => {
          const d = q.pts[j + 1]; if (!d) return false;
          const ex = d[0] - c[0], ez = d[1] - c[1], u = Math.max(0, Math.min(1, ((x - c[0]) * ex + (z - c[1]) * ez) / (ex * ex + ez * ez || 1)));
          return Math.hypot(x - c[0] - ex * u, z - c[1] - ez * u) < q.width / 2 + Math.min(1.4, w / 8) + 0.3;
        }))) continue;
        K.cyl({ x, z, y: ground-1.5, r: Math.min(1.4, w / 8), h: h-1.2-(ground-1.5), mat: { tex: 'concrete', color: 0xc8c4bc }, seg: 10 });
      }
      acc += seg;
    }
  }
  function markings(r, y) {
    const lanes = laneCount(r), w = r.width, lw = w / lanes;
    const centre = -w / 2 + Math.floor(lanes / 2) * lw;
    const edges = layout.byRoad.get(r.id);
    if (edges.some(e => e.medianSide)) roadStats.dualCarriagewayWays++;
    for (const e of edges) {
      if (!r.oneway) for (const delta of [-0.15, 0.15]) paintRange(e, 0, e.L, centre + delta, 0.15, PAINT.yellow, y);
      else if (e.medianSide) for (const inset of [0.22, 0.52]) paintRange(e, 0, e.L, e.medianSide * (w / 2 - inset), 0.15, PAINT.yellow, y);
      for (const side of [-1, 1]) {
        if (r.oneway && side === e.medianSide) continue;
        if (r.hw === 'busway') {
          const nearStop = osm.pois.some(p => (p.kind === 'platform' || p.kind === 'stop') && segDist(p.x, p.z, e.a, e.b) < 12);
          for (const inset of nearStop ? [0.22, 0.52] : [0.22]) {
            if (nearStop) paintRange(e, 0, e.L, side * (w / 2 - inset), 0.15, PAINT.blue, y);
            else dashed(e, side * (w / 2 - inset), PAINT.blue, y);
          }
        } else paintRange(e, 0, e.L, side * (w / 2 - 0.18), 0.15, PAINT.white, y);
      }
      for (let k = 1; k < lanes; k++) {
        const off = -w / 2 + k * lw;
        if (!r.oneway && k === Math.floor(lanes / 2)) continue;
        dashed(e, off, PAINT.white, y);
      }
      if (r.hw === 'busway') for (let s = 35 - e.start % 90; s + 3 < e.L; s += 90) {
        if (e.cuts.some(([a, b]) => s + 3 > a && s - 3 < b)) continue;
        K.floorText(['버스', '전용'], { x: e.a[0] + e.dx * s, z: e.a[1] + e.dz * s, y: y + 0.005,
          w: 2, h: 5, rotY: Math.atan2(-e.dx, -e.dz), fg: '#f4f1e6' });
      }
    }
  }
  function laneCount(r) {
    return r.lanes || (r.oneway ? Math.max(1, Math.round(r.width / 3.3)) : Math.max(2, Math.round(r.width / 6.6) * 2));
  }
  function subtractRanges(a, b, cuts) {
    let spans = [[a, b]];
    for (const [lo, hi] of cuts) spans = spans.flatMap(([s, t]) => hi <= s || lo >= t ? [[s, t]] : [[s, Math.min(t, lo)], [Math.max(s, hi), t]].filter(([u, v]) => v - u > 0.02));
    return spans;
  }
  function paintRange(e, a, b, off, width, color, y, extraCuts = []) {
    if (e.claimed || b - a < 0.02) return;
    // Offset lines must also stay outside the circle, including on acute corners.
    const cuts = [...e.cuts, ...extraCuts], x = e.a[0] - e.dz * off, z = e.a[1] + e.dx * off;
    for (const j of e.nearJunctions || (e.nearJunctions = layout.junctions.filter(j => segDist(j.x, j.z, e.a, e.b) < j.radius + e.r.width))) {
      const along = (j.x - x) * e.dx + (j.z - z) * e.dz, across = (j.x - x) * -e.dz + (j.z - z) * e.dx;
      const r = j.radius + width / 2;
      if (Math.abs(across) < r) { const d = Math.sqrt(r * r - across * across); cuts.push([along - d, along + d]); }
    }
    // ... nor over the rim of an open cut, unless a floor (a tunnel roof) lies there at the paint's height
    const rim = e.rimCuts || (e.rimCuts = bigCuts.length ? rimCuts(e) : []);
    const overRim = (px, pz, s) => rim.some(({c, lid, reach}) => inCut(px, pz, c) && !lid.some(t => Math.abs(t - s) < reach))
      && K.phys.support(px, pz, y + 0.3).y < y - 0.1;
    if (wells.length || rim.length) { // no lane paint across an open stair well
      const near = wellsAt([[x + e.dx * a, z + e.dz * a], [x + e.dx * b, z + e.dz * b]]);
      if (near.length || rim.length) for (let s = a, from = null; s <= b + 0.25; s += 0.25) {
        const inside = s <= b && (inWell(x + e.dx * s, z + e.dz * s) || overRim(x + e.dx * s, z + e.dz * s, s));
        if (inside && from === null) from = s - 0.25; else if (!inside && from !== null) { cuts.push([from, s]); from = null; }
      }
    }
    for (const [s, t] of subtractRanges(a, b, cuts)) strip(x + e.dx * s, z + e.dz * s, e.dx, e.dz, 0, 0, t - s, width, color, y);
  }
  function dashed(e, off, color, y) {
    // Continuous 3 m / 5 m phase over every vertex of an OSM way.
    for (let s = -e.start % 8; s < e.L; s += 8) paintRange(e, Math.max(0, s), Math.min(e.L, s + 3), off, 0.15, color, y, e.solid);
    for (const [a, b] of mergeRanges(e.solid)) paintRange(e, Math.max(0, a), Math.min(e.L, b), off, 0.15, color, y);
  }
  function mergeRanges(ranges) {
    const merged = [];
    for (const [a, b] of [...ranges].sort((a, b) => a[0] - b[0])) {
      const last = merged[merged.length - 1];
      if (last && a <= last[1]) last[1] = Math.max(last[1], b); else merged.push([a, b]);
    }
    return merged;
  }
  function strip(x, z, dx, dz, ox, oz, len, wd, col, y) {
    const nx = -dz * wd / 2, nz = dx * wd / 2; const sx = x + ox, sz = z + oz;
    paintQuad(K, col, [[sx + nx, y, sz + nz], [sx + dx * len + nx, y, sz + dz * len + nz], [sx + dx * len - nx, y, sz + dz * len - nz], [sx - nx, y, sz - nz]]);
  }
  function zebra(pts, hs) {
    // A surveyed crossing can have several vertices; its two landings belong
    // to the whole crossing, not to each tiny OSM segment in the carriageway.
    const first = pts[0], last = pts[pts.length - 1], [ux, uz] = norm(last[0] - first[0], last[1] - first[1]);
    roadStats.crosswalks++;
    crossingSites.push({ x: (first[0] + last[0]) / 2, z: (first[1] + last[1]) / 2, dx: -uz, dz: ux,
      width: Math.hypot(last[0] - first[0], last[1] - first[1]), y: hs[0] || 0 });
    walk(pts, (x, z, dx, dz, segL, i) => {
      const nx = -dz, nz = dx;
      for (let s = 0.3; s < segL - 0.2; s += 0.9) {
        const cx = x + dx * s, cz = z + dz * s, y = (hs[i] || 0) + 0.05;
        if (inWell(cx, cz)) continue;
        paintQuad(K, 0xf6f6f6, [[cx + nx * 2.2, y, cz + nz * 2.2], [cx + nx * 2.2 + dx * 0.45, y, cz + nz * 2.2 + dz * 0.45], [cx - nx * 2.2 + dx * 0.45, y, cz - nz * 2.2 + dz * 0.45], [cx - nx * 2.2, y, cz - nz * 2.2]]);
      }
    });
  }
  function streetside(r) {
    walk(r.pts, (x, z, dx, dz, segL) => {
      const nx = -dz, nz = dx; const off = r.width / 2 + 2.2;
      for (let s = 4; s < segL; s += 10) for (const sg of [1, -1]) {
        const tx = x + dx * s + nx * off * sg, tz = z + dz * s + nz * off * sg;
        if (buildingAt(tx, tz, 1.5) || onRoad(tx, tz, true, 0.6)) continue;
        if (inWell(tx, tz)) { rnd(); continue; } // keep the random sequence of the remaining trees
        streetscape.tree(tx, tz, { kind: r.hw === 'primary' ? 'ginkgo' : 'zelkova', h: 7 + rnd() * 3 });
        if (Math.round(s) % 30 < 10) { // street lamp
          const lx = tx + dx * 5, lz = tz + dz * 5;
          if (!buildingAt(lx, lz, 1) && !inWell(lx, lz)) {
            streetscape.lamp(lx, lz, Math.atan2(-nx * sg, -nz * sg));
          }
        }
      }
    });
  }
  function walk(pts, fn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.1) continue;
      fn(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L, i);
    }
  }

  // ---------- junction approaches / signals ----------
  countRoadDetail(() => {
    for (const j of layout.junctions) {
      if (!j.signal) continue;
      const arms = j.arms.filter(a => !a.claimed && SIGNAL_ROADS.has(a.r.hw));
      if (!arms.length) continue;
      roadStats.renderedSignalised++;
      for (const a of arms) {
        if (a.crosswalk !== false) junctionCrossing(j, a);
        if (!a.incoming || a.length < a.stopS + 0.5) continue;
        roadStats.approaches++;
        const p = a.at(a.stopS), band = incomingBand(a);
        strip(p.x, p.z, -p.dz, p.dx, -p.dz * band[0], p.dx * band[0], band[1] - band[0], 0.45, PAINT.white, 0.061);
        approachMarkings(a);
        const n = Math.max(1, Math.round((band[1] - band[0]) / (a.r.width / laneCount(a.r))));
        const destinations = j.arms.filter(b => b !== a && (!b.r.oneway || !b.incoming));
        const hasLeft = destinations.some(b => { const q = b.at(0); return p.dx * q.dz - p.dz * q.dx > 0.45; });
        const hasRight = destinations.some(b => { const q = b.at(0); return p.dx * q.dz - p.dz * q.dx < -0.45; });
        for (const back of [8, 25]) for (let k = 0; k < n; k++) {
          if (a.stopS + back + 3 > a.length) continue;
          const arrowS = a.stopS + back;
          if (a.legs.some(leg => [...leg.edge.traceCuts, ...leg.edge.crossingCuts].some(([lo, hi]) => {
            const dir = Math.sign(leg.to - leg.from), s = leg.start + dir * (lo - leg.from), t = leg.start + dir * (hi - leg.from);
            return Math.max(leg.start, Math.min(s, t)) < arrowS + 2.7 && Math.min(leg.start + leg.length, Math.max(s, t)) > arrowS - 2.7;
          }))) continue;
          const q = a.at(a.stopS + back), off = band[0] + (k + 0.5) * (band[1] - band[0]) / n;
          if (layout.junctions.some(other => other !== j && other.signal && Math.hypot(q.x - other.x, q.z - other.z) < other.radius + 3)) continue;
          const kind = k === n - 1 && n > 1 && hasLeft ? 'left' : k === 0 && hasRight ? (n > 2 ? 'right' : 'straightRight') : 'straight';
          roadArrow(q.x - q.dz * off, q.z + q.dx * off, -q.dx, -q.dz, kind);
        }
        mastSignal(j, a);
      }
      guideLines(j);
    }
    crossingNodes();
    for (const p of crossingSites) crossingSignals(p);
  });
  function approachMarkings(a) {
    // Small driveway junction masks must not erase the last 30 m of an
    // approach. Retain only real zebra strips and other signalised boxes.
    for (const leg of a.legs) {
      const lo = Math.max(a.stopS, leg.start), hi = Math.min(a.stopS + 30, leg.start + leg.length);
      if (hi <= lo || leg.edge.claimed) continue;
      const e = leg.edge, dir = Math.sign(leg.to - leg.from), r = e.r, lanes = laneCount(r), lw = r.width / lanes;
      const from = leg.from + dir * (lo - leg.start), to = leg.from + dir * (hi - leg.start);
      const spans = subtractRanges(Math.min(from, to), Math.max(from, to), [...e.traceCuts, ...e.crossingCuts]);
      const line = (off, color) => {
        for (const [s, t] of spans) strip(e.a[0] + e.dx * s - e.dz * off, e.a[1] + e.dz * s + e.dx * off, e.dx, e.dz, 0, 0, t - s, 0.15, color, 0.062);
      };
      const centre = -r.width / 2 + Math.floor(lanes / 2) * lw;
      if (!r.oneway) for (const d of [-0.15, 0.15]) line(centre + d, PAINT.yellow);
      else if (e.medianSide) for (const inset of [0.22, 0.52]) line(e.medianSide * (r.width / 2 - inset), PAINT.yellow);
      for (let k = 1; k < lanes; k++) {
        const off = -r.width / 2 + k * lw;
        if (!r.oneway && (dir > 0 ? off >= centre : off <= centre)) continue;
        line(off, PAINT.white);
      }
    }
  }
  function incomingBand(a) {
    const lanes = laneCount(a.r), w = a.r.width;
    return [-w / 2 + 0.2, a.r.oneway ? w / 2 - 0.2 : (-w / 2 + Math.floor(lanes / 2) * w / lanes) * a.dir - 0.22];
  }
  function roadArrow(x, z, dx, dz, kind) {
    roadStats.approachArrows++;
    // Arrow polygons, not fonts: readable at grazing roadview angles.
    const nx = -dz, nz = dx, P = (u, v) => [x + nx * u + dx * v, 0.064, z + nz * u + dz * v];
    const quad = ps => paintQuad(K, PAINT.white, ps.map(([u, v]) => P(u, v)));
    quad([[-0.13, -2.5], [0.13, -2.5], [0.13, 0.6], [-0.13, 0.6]]);
    if (kind.startsWith('straight')) {
      quad([[-0.13, 0.6], [0.13, 0.6], [0.13, 1.45], [-0.13, 1.45]]);
      quad([[-0.65, 1.2], [0, 2.65], [0.65, 1.2], [0, 1.45]]);
    }
    if (kind !== 'straight') {
      const side = kind === 'left' ? -1 : 1;
      quad([[0, 0.35], [side * 0.9, 0.35], [side * 0.9, 0.65], [0, 0.65]]);
      quad([[side * 0.65, -0.02], [side * 1.35, 0.5], [side * 0.65, 1.02], [side * 0.8, 0.5]]);
    }
  }
  function junctionCrossing(j, a) {
    if (!a.crossing && a.length < a.crossS + 2.5) return;
    const p = a.at(a.crossS);
    if (a.crossing) roadStats.reusedCrosswalks++;
    else {
      roadStats.crosswalks++;
      for (let off = -a.r.width / 2 + 0.2; off + 0.48 < a.r.width / 2 - 0.1; off += 0.96)
        strip(p.x - p.dx * 2.5, p.z - p.dz * 2.5, p.dx, p.dz, -p.dz * (off + 0.24), p.dx * (off + 0.24), 5, 0.48, PAINT.white, 0.06);
    }
    const existing = a.crossing && crossingSites.find(q => Math.hypot(q.x - p.x, q.z - p.z) < a.r.width / 2 + 3 && Math.abs(q.dx * p.dx + q.dz * p.dz) > 0.8);
    const site = existing || { x: p.x, z: p.z, dx: p.dx, dz: p.dz, width: a.r.width };
    site.green = !signalGreen(j, a);
    if (!existing) crossingSites.push(site);
    for (const side of [-1, 1]) {
      const tx = p.x - p.dz * side * (a.r.width / 2 + 0.8), tz = p.z + p.dx * side * (a.r.width / 2 + 0.8);
      if ([-2.5, 2.5].every(t => clearFurniture(tx + p.dx * t, tz + p.dz * t, 0.1))) {
        K.box({ x: tx, z: tz, y: 0, w: 1.1, h: 0.15, d: 5.3, rotY: Math.atan2(p.dx, p.dz), mat: 0xb6b4ab, solid: false });
        const P = (u, v) => [tx + p.dx * u - p.dz * v, 0.157, tz + p.dz * u + p.dx * v];
        K.quad('city-tactile', [P(-2.35, -0.275), P(2.35, -0.275), P(2.35, 0.275), P(-2.35, 0.275)], [0, 1, 0], [[0, 0], [11.75, 0], [11.75, 1.375], [0, 1.375]]);
        for (const end of [-3, 3]) {
          const x = tx + p.dx * end, z = tz + p.dz * end;
          if (!clearFurniture(x, z)) continue;
          K.cyl({ x, z, y: 0.15, r: 0.07, h: 0.85, seg: 6, mat: 0x626b70, solid: false });
          K.cyl({ x, z, y: 0.77, r: 0.074, h: 0.12, seg: 6, mat: PAINT.yellow, solid: false });
        }
      }
    }
  }
  function crossingSignals(p) {
    // Mapped crossing ways and node-only zebras need the same two signals as
    // generated junction crossings. Search beyond overlapping road envelopes
    // to reach a real curb, leaving the full crossing landing unobstructed.
    p.pedestrianSites = [];
    const backs = [];
    for (let back = 3.2; back <= 10.2; back += 0.5) backs.push(back, -back);
    for (const side of [-1, 1]) {
      let site;
      landing: for (let inset = 0.9; inset <= 32; inset += 0.5) for (const back of backs) {
        const x = p.x - p.dz * side * (p.width / 2 + inset) + p.dx * back;
        const z = p.z + p.dx * side * (p.width / 2 + inset) + p.dz * back;
        if (!clearFurniture(x, z) || poleSites.some(q => Math.hypot(q.x - x, q.z - z) < 0.6)) continue;
        site = { x, z }; break landing;
      }
      if (!site) { roadStats.missingPedestrianSignals++; continue; }
      pedestrianSignal(site.x, site.z, p.dz * side, -p.dx * side, !!p.green);
      p.pedestrianSites.push(site);
    }
  }
  function signalGreen(j, a) {
    const main = j.arms.find(b => SIGNAL_ROADS.has(b.r.hw)) || a, p = main.at(0), q = a.at(0);
    return Math.abs(p.dx * q.dx + p.dz * q.dz) > 0.72;
  }
  function mastSignal(j, a) {
    const p = a.at(0), nx = -p.dz, nz = p.dx, band = incomingBand(a);
    // Anchor the head over the actual far-side receiving carriageway first.
    // A radial corner estimate alone can leave heads hanging above a verge.
    const far = j.arms.filter(b => b !== a && (!b.r.oneway || !b.incoming) && b.length > 2)
      .map(b => ({ b, dot: b.dx * p.dx + b.dz * p.dz })).filter(v => v.dot < -0.65).sort((a, b) => a.dot - b.dot)[0]?.b;
    const targets = [];
    if (far) for (const s of [j.midblock ? 4 : 1, 3, -1, 5, 8, 11, 14, 17]) for (const offset of far.r.oneway ? [0, 0.25, -0.25] : [0.25, 0.38, 0.12]) {
      const q = far.at(s), off = far.r.width * offset;
      targets.push({ x: q.x - q.dz * off, z: q.z + q.dx * off });
    }
    // A T junction has no opposite arm. Its far-side signal spans the box.
    for (const distance of [j.radius, j.radius - 3, j.radius - 6, 3].filter(v => v > 0)) for (const off of [(band[0] + band[1]) / 2, band[0] + 1, band[1] - 1])
      targets.push({ x: j.x - p.dx * distance + nx * off, z: j.z - p.dz * distance + nz * off });
    let pole;
    search: for (const target of targets) {
      if (!layout.allCarAt(target.x, target.z, -0.6)) continue;
      for (const angle of [0, 0.25, 0.5, 0.75, 1]) for (const side of [-1, 1]) for (const reach of [6, 7.5, 9, 10.5, 12]) {
        // Skewed/T junctions need a diagonal cantilever from the far curb;
        // head facing remains independent of the steel arm's bearing.
        const ux = -nx * side * Math.cos(angle) + p.dx * Math.sin(angle), uz = -nz * side * Math.cos(angle) + p.dz * Math.sin(angle);
        const x = target.x - ux * (reach - 0.65), z = target.z - uz * (reach - 0.65);
        if (!clearFurniture(x, z, 0.7) || poleSites.some(q => Math.hypot(q.x - x, q.z - z) < 0.8)) continue;
        pole = { x, z, ux, uz, reach }; break search;
      }
    }
    if (!pole) return;
    a.signalPole = { x: pole.x, z: pole.z };
    poleSites.push({ x: pole.x, z: pole.z, kind: 'mast' });
    roadStats.signalAssemblies++;
    K.withTerrainAnchor(pole.x, pole.z, () => {
      const { ux, uz } = pole;
      const reach = pole.reach;
      K.cyl({ x: pole.x, z: pole.z, r: 0.14, h: 6.6, seg: 8, mat: 0x929ca3, solid: false });
      K.box({ x: pole.x + ux * reach / 2, z: pole.z + uz * reach / 2, y: 6.3, w: 0.16, h: 0.2, d: reach,
        rotY: Math.atan2(ux, uz), mat: 0x929ca3, solid: false });
      const green = signalGreen(j, a), rotY = Math.atan2(p.dx, p.dz);
      const headAt = reach - 0.65;
      for (const t of a.r.width >= 12 ? [headAt, Math.max(1.1, headAt - 3)] : [headAt]) {
        const x = pole.x + ux * t, z = pole.z + uz * t;
        if (!layout.allCarAt(x, z, -0.6)) continue;
        roadStats.signalHeads++;
        // The lens centre is 5.8 m above the lanes. The projecting backplate
        // separates the silhouette from the sky; each lamp has its own hood.
        const cy = 5.8;
        drawHardware(K,'TrafficHousing',x,cy,z,rotY);
        for (let k = 0; k < 4; k++) {
          const off = (k - 1.5) * 0.3, hx = x + p.dz * off + p.dx * 0.16, hz = z - p.dx * off + p.dz * 0.16;
          const color = k === 0 ? (green ? 0x421e1b : 0xff4135) : k === 1 ? 0x493b16 : k === 2 ? 0x163c2a : (green ? 0x39e88a : 0x163c2a);
          if (k === 2) K.sign('←', { x: hx, z: hz, y: cy, w: 0.23, h: 0.23, rotY, bg: '#101a17', fg: '#265b3d' });
          else lens(hx, cy, hz, p.dx, p.dz, 0.115, { tex: 'emit', color });

        }
      }
      if (a.r.name) K.sign(a.r.name, { x: pole.x + ux * 1.5, z: pole.z + uz * 1.5, y: 5.82, w: 2.6, h: 0.48,
        rotY, bg: '#175f9a', fg: '#fff', box: 0.08 });
    });
  }
  function lens(x, y, z, dx, dz, radius, mat) {
    // Eight-sided lens, two triangles per quad; all heads share the emit bucket.
    for (let k = 0; k < 4; k++) {
      const ps = [k * Math.PI / 2, (k * 2 + 1) * Math.PI / 4, (k + 1) * Math.PI / 2].map(a => [x + dz * Math.cos(a) * radius, y + Math.sin(a) * radius, z - dx * Math.cos(a) * radius]);
      K.quad(mat, [[x, y, z], ...ps], [dx, 0, dz]);
    }
  }
  function pedestrianSignal(x, z, dx, dz, green) {
    roadStats.pedestrianSignals++; poleSites.push({ x, z, kind: 'pedestrian' });
    const rotY = Math.atan2(dx, dz);
    K.cyl({ x, z, r: 0.065, h: 3.1, seg: 6, mat: 0x737e85, solid: false });
    drawHardware(K,'WalkHousing',x,2.61,z,rotY);
    for (const [walking, cy, lit] of [[false, 2.78, !green], [true, 2.44, green]]) {
      const mat = { tex: 'emit', color: lit ? (walking ? 0x42ed96 : 0xff4439) : 0x17322b };
      const P = (u, v) => [x + dx * 0.257 + dz * u * 1.15, cy + v * 1.15, z + dz * 0.257 - dx * u * 1.15];
      lens(x + dx * 0.253, cy, z + dz * 0.253, dx, dz, 0.139, 0x0c1619);
      lens(...P(0, 0.078), dx, dz, 0.037, mat);
      K.box({ x: x + dx * 0.34, z: z + dz * 0.34, y: cy + 0.145,
        w: 0.3, h: 0.025, d: 0.2, rotY, mat: 0x141a1d, solid: false });
      for (const side of [-1, 1]) K.box({ x: x + dx * 0.34 + dz * side * 0.14,
        z: z + dz * 0.34 - dx * side * 0.14, y: cy - 0.135,
        w: 0.02, h: 0.28, d: 0.2, rotY, mat: 0x141a1d, solid: false });
      const limb = (u, v, a, b, width = 0.025) => {
        const L = Math.hypot(a - u, b - v), ox = -(b - v) / L * width / 2, oy = (a - u) / L * width / 2;
        K.quad(mat, [P(u + ox, v + oy), P(a + ox, b + oy), P(a - ox, b - oy), P(u - ox, v - oy)], [dx, 0, dz]);
      };
      limb(0, 0.035, 0, -0.035, 0.045);
      limb(0, 0.02, walking ? -0.075 : -0.045, walking ? -0.015 : -0.045);
      limb(0, 0.02, walking ? 0.075 : 0.045, walking ? 0.045 : -0.045);
      limb(-0.012, -0.03, walking ? -0.06 : -0.025, -0.105);
      limb(0.012, -0.03, walking ? 0.075 : 0.025, -0.105);
    }
  }
  function guideLines(j) {
    // A wide/skewed box may need one left-turn guide and one right/bent-through
    // guide. Never mirror every movement across the box or guide claimed roads.
    const arms = j.arms.filter(a => ['primary', 'secondary'].includes(a.r.hw));
    const directions = [];
    for (const a of arms) if (!directions.some(b => a.dx * b.dx + a.dz * b.dz > 0.88)) directions.push(a);
    if (j.midblock || directions.length < 3 || j.radius < 12) return;
    const candidates = [];
    for (const a of arms.filter(a => !a.claimed && a.incoming && a.length > a.stopS + 3)) {
      const p = a.at(a.stopS - 0.3), band = incomingBand(a), lw = a.r.width / laneCount(a.r);
      if (band[1] - band[0] < lw * 1.6) continue;
      for (const b of arms.filter(b => b !== a && !b.claimed && (!b.r.oneway || !b.incoming) && b.length > b.stopS + 3)) {
        const q = b.at(b.stopS - 0.3), dot = p.dx * q.dx + p.dz * q.dz, cross = p.dx * q.dz - p.dz * q.dx;
        const turn = cross > 0.55 ? 'left' : cross < -0.55 ? 'right' : dot < -0.8 ? 'through' : null;
        if (!turn) continue;
        const outLanes = laneCount(b.r), outWidth = b.r.width / outLanes;
        const outLo = b.r.oneway ? -b.r.width / 2 : (-b.r.width / 2 + Math.floor(outLanes / 2) * outWidth) * b.dir;
        // Use the dividing edge of the innermost left-turn / outermost right
        // lane, rather than connecting two arbitrary points at lane centres.
        const inOff = turn === 'left' ? band[1] + 0.22 - lw : -a.r.width / 2 + lw;
        const outOff = turn === 'left' ? outLo + outWidth : b.r.width / 2 - outWidth;
        const A = [p.x - p.dz * inOff, p.z + p.dx * inOff], D = [q.x - q.dz * outOff, q.z + q.dx * outOff];
        const distance = Math.hypot(D[0] - A[0], D[1] - A[1]);
        const lateral = Math.abs((D[0] - A[0]) * -p.dz + (D[1] - A[1]) * p.dx);
        // A straight, aligned lane is already clear; do not paint a diagonal
        // merely because the junction has four arms.
        if (turn === 'through' && dot < -0.98 && lateral < lw) continue;
        if (turn !== 'through' && j.radius < 16 && Math.abs(dot) < 0.2) continue;
        if (distance < 20) continue;
        let h0 = distance * 0.38, h1 = h0;
        if (turn !== 'through') {
          const den = -cross, vx = D[0] - A[0], vz = D[1] - A[1];
          const t = (vx * q.dz - vz * q.dx) / den;
          const u = (-p.dx * vz + p.dz * vx) / den;
          if (t <= 0 || u <= 0) continue;
          h0 = t * 0.5523; h1 = u * 0.5523;
        }
        const B = [A[0] - p.dx * h0, A[1] - p.dz * h0], C = [D[0] - q.dx * h1, D[1] - q.dz * h1];
        const points = [], sections = [], steps = Math.max(24, Math.ceil(distance / 1.2));
        for (let k = 0; k <= steps; k++) {
          const t = k / steps, u = 1 - t;
          const P = [0, 1].map(i => u ** 3 * A[i] + 3 * u * u * t * B[i] + 3 * u * t * t * C[i] + t ** 3 * D[i]);
          const tangent = [0, 1].map(i => 3 * u * u * (B[i] - A[i]) + 6 * u * t * (C[i] - B[i]) + 3 * t * t * (D[i] - C[i]));
          const [dx, dz] = norm(...tangent);
          points.push(P); sections.push([[P[0] - dz * 0.225, 0.049, P[1] + dx * 0.225], [P[0] + dz * 0.225, 0.049, P[1] - dx * 0.225]]);
        }
        if (sections.some(pair => pair.some(P => !layout.allCarAt(P[0], P[2], 0)))) continue;
        candidates.push({ a, b, turn, points, sections, score: a.r.width + b.r.width + (turn === 'left' ? 100 : 0) + Math.abs(cross) });
      }
    }
    const selected = [], used = new Set();
    const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (const candidate of candidates.sort((a, b) => b.score - a.score)) {
      const color = candidate.turn === 'left' ? PAINT.pink : PAINT.mint;
      if (used.has(color)) continue;
      // Also reject intersecting guidance from different incoming arms.
      if (selected.some(path => path.points.slice(1).some((b, i) => candidate.points.slice(1).some((d, k) => {
        const a = path.points[i], c = candidate.points[k];
        return cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
      })))) continue;
      for (let k = 1; k < candidate.sections.length; k++) {
        const prev = candidate.sections[k - 1], next = candidate.sections[k];
        paintQuad(K, color, [prev[0], next[0], next[1], prev[1]]);
      }
      selected.push(candidate); used.add(color); roadStats.guidePaths++;
    }
    j.guides = selected.map(({ a, b, turn, points }) => ({ from: a.r.id, to: b.r.id, turn, points }));
  }
  function crossingNodes() {
    // OSM often records a crossing node without a footway. Use the road normal,
    // never a diagonal zebra through the junction box.
    for (const nd of osm.nodes.filter(n => n.k === 'crossing')) {
      if (layout.crossings.some(r => r.pts.slice(1).some((b, i) => segDist(nd.x, nd.z, r.pts[i], b) < 7))) continue;
      if (crossingSites.some(p => Math.hypot(nd.x - p.x, nd.z - p.z) < 10)) continue;
      let e, dist = 3;
      for (const candidate of layout.edges) { const d = segDist(nd.x, nd.z, candidate.a, candidate.b); if (d < dist) { e = candidate; dist = d; } }
      if (!e || e.claimed || layout.junctions.some(j => Math.hypot(nd.x - j.x, nd.z - j.z) < j.radius)) continue;
      const s = Math.max(0, Math.min(e.L, (nd.x - e.a[0]) * e.dx + (nd.z - e.a[1]) * e.dz));
      const x = e.a[0] + e.dx * s, z = e.a[1] + e.dz * s;
      zebra([[x + e.dz * e.r.width / 2, z - e.dx * e.r.width / 2], [x - e.dz * e.r.width / 2, z + e.dx * e.r.width / 2]], [0, 0]);
    }
  }

  // ---------- bus stops (existing shelters retained) ----------
  const stopNames = new Map();
  for (const p of osm.pois) if ((p.kind === 'platform' || p.kind === 'stop') && p.ref && /^\d{5}$/.test(p.ref)) stopNames.set(Math.round(p.x / 3) + ',' + Math.round(p.z / 3), p);
  for (const p of stopNames.values()) {
    if (buildingAt(p.x, p.z)) continue;
    const s = onRoad(p.x, p.z, true, 8); let ang = 0; if (s) ang = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]) + Math.PI / 2;
    K.withTerrainAnchor(p.x, p.z, () => {
      const c = Math.cos(ang), sn = Math.sin(ang);
      K.box({ x: p.x, y: 2.6, z: p.z, w: 4.2, h: 0.12, d: 1.8, rotY: ang, mat: 0x404850, solid: false });
      K.box({ x: p.x - sn * 0.8, y: 0, z: p.z - c * 0.8, w: 4.2, h: 2.5, d: 0.06, rotY: ang, mat: 'glass', solid: true });
      const datum = relief(p.x, p.z);
      for (const lx of [-2, 2]) {
        const x = p.x + c * lx, z = p.z - sn * lx, foot = relief(x, z) - datum;
        K.box({ x, y: foot, z, w: 0.1, h: 2.6-foot, d: 0.1, rotY: ang, mat: 0x404850, solid: false });
      }
      K.box({ x: p.x - sn * 0.55, y: 0.45, z: p.z - c * 0.55, w: 2.6, h: 0.08, d: 0.4, rotY: ang, mat: 0x9a7a55, solid: false });
      K.sign([p.name, p.ref], { x: p.x + c * 2.4, y: 2.2, z: p.z - sn * 2.4, w: 1.1, h: 0.8, rotY: ang, bg: '#1a4d8f', fg: '#fff', twoSided: true });
    });
  }

  // ---------- buildings ----------
  let nb = 0;
  const STREET_ANCHOR = new Map([[1177226165, 2]]); // 원베일리 스퀘어: the outline edge that fronts 신반포로
  for (const b of osm.buildings) {
    if (claimedBuildings.has(b.id) || b.layer < 0 || b.type === 'no' || b.type === 'roof') continue;
    const [x0,z0,x1,z1] = b._bb;
    const cx=(x0+x1)/2, cz=(z0+z1)/2;
    if (shellBounds && !overlaps(b._bb,shellBounds)) {
      // The next district loads the native facade on approach. Keep the
      // distant silhouette, including roof holes and the original footprint.
      K.withTerrainAnchor(cx,cz,() => K.prism(b.poly,b.minHeight,b.height,{
        mat:{tex:facadeFor(b),color:0xe8e4df},top:'roofgravel',bottom:false,holes:b.holes,
      }));
    } else if (STREET_ANCHOR.has(b.id)) {
      // The bounding-box centre of this long block lies on the estate pad metres below the street it fronts, so its
      // shopfronts were buried in the sidewalk. Stand it on the typical (median) pavement level of its street edge:
      // most of the frontage then meets the sidewalk, and the plinth fills the lower estate side.
      const e = STREET_ANCHOR.get(b.id), a = b.poly[e], c = b.poly[(e + 1) % b.poly.length], n = Math.max(1, Math.ceil(Math.hypot(a[0] - c[0], a[1] - c[1]) / 10));
      const along = Array.from({ length: n + 1 }, (_, j) => [a[0] + (c[0] - a[0]) * j / n, a[1] + (c[1] - a[1]) * j / n]).sort((p, q) => relief(...p) - relief(...q));
      const top = along[along.length >> 1];
      b._anchor = top;
      K.withTerrainAnchor(...top, () => buildBlock(b, relief(...top)));
    } else K.withTerrainAnchor(cx,cz,() => buildBlock(b,relief(cx,cz)));
    nb++;
  }
  function buildBlock(b,datum) {
    // Carry the base below the lowest adjacent sidewalk. The numbered
    // storeys and the parapet remain level as the street rises past them.
    if (!b.minHeight) {
      let low=0;
      for(let i=0;i<b.poly.length;i++) {
        const a=b.poly[i], c=b.poly[(i+1)%b.poly.length];
        const n=Math.max(1,Math.ceil(Math.hypot(a[0]-c[0],a[1]-c[1])/10));
        for(let j=0;j<n;j++) low=Math.min(low,relief(a[0]+(c[0]-a[0])*j/n,a[1]+(c[1]-a[1])*j/n)-datum);
      }
      if (low < -.03) {
        const base = low - .12;
        K.prism(b.poly, base, 0, { mat: 'concrete', top: false, bottom: false, holes: b.holes, solid: false });
        for (const ring of [b.poly, ...(b.holes || [])]) K.phys.addPolyWalls(ring, base, 0, .02, 'city');
      }
    }
    if (b.id === 412970176) {
      K.prism(b.poly, 0, perstigeHeight, { mat: 0x797681, top: 'roofgravel', bottom: false });
      for (const [x,z,y,w,h,d,rotY,mat] of perstigePanels)
        K.box({ x,z,y,w,h,d,rotY,mat,solid:false });
      // Lettering is legible in Naver's January 2026 view of the public north corner.
      const [a, edgeEnd] = [b.poly[6], b.poly[7]];
      const length = Math.hypot(edgeEnd[0]-a[0], edgeEnd[1]-a[1]);
      const ux = (edgeEnd[0]-a[0])/length, uz = (edgeEnd[1]-a[1])/length;
      const nx = -uz, nz = ux, rotY = Math.atan2(nx,nz);
      const fascia = (text, along, y, w, h, bg, fg) => K.sign(text, {
        x:a[0]+ux*along+nx*.28, z:a[1]+uz*along+nz*.28, y, w, h, rotY, bg, fg, bold:true,
      });
      fascia('래미안 퍼스티지 중심상가',4.3,18.75,7.7,.53,null,'#ede6cc');
      fascia('비앤씨 3F 치과',13.9,9.23,5.4,.72,'#41768c','#f4f6ef');
      fascia('하나은행',13.9,7.19,5.5,.46,'#23766b','#f3f6ee');
      return;
    }
    const facade = facadeFor(b);
    const lv = b.levels || Math.max(1, Math.round(b.height / 3.3));
    const floorH = Math.max(2.6, (b.height - b.minHeight) / lv);
    const tint = b.type === 'apartments' ? [0xf4f2ec, 0xeceae2, 0xf0ece4, 0xe6e6e0][b.id % 4] : [0xffffff, 0xf0ece6, 0xe8e4dc, 0xf6f0e8, 0xe0e4e8][b.id % 5];
    const authored = drawBlenderBuilding(K,b,tint);
    K.prism(b.poly, b.minHeight, b.height, { mat: { tex: facade, color: tint }, side: authored ? false : undefined,
      top: authored ? false : { tex: 'roofgravel' }, bottom: false, floorH, holes: b.holes });
    // parapet
    if (!authored && b.height > 8) for (let i = 0; i < b.poly.length; i++) { const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length]; K.wall(p[0], p[1], q[0], q[1], b.height, b.height + 0.9, { thick: 0.25, mat: 0xd8d6d0, solid: false }); }
    if (b.type === 'apartments' && b.height > 20) apartmentExtras(b, floorH);
  }
  function facadeFor(b) {
    const n = b.name || '';
    if (b.type === 'apartments' || b.type === 'residential') return 'apt';
    if (b.type === 'hotel') return 'hotel';
    if (b.type === 'school' || b.type === 'university' || b.type === 'kindergarten') return 'school';
    if (/상가|쇼핑|빌딩|센터|프라자|아케이드/.test(n) && b.height < 30) return 'oldshop';
    if (b.height >= 30) return 'office';
    return b.id % 3 === 0 ? 'oldshop' : 'shop';
  }
  function apartmentExtras(b, floorH) {
    // rooftop machine room + giant 동 number near the top of the longest wall (both faces)
    let best = 0, bi = 0; for (let i = 0; i < b.poly.length; i++) { const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length]; const L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > best) { best = L; bi = i; } }
    const ns = K.orient(b.poly);
    const cx = b.poly.reduce((s, p) => s + p[0], 0) / b.poly.length, cz = b.poly.reduce((s, p) => s + p[1], 0) / b.poly.length;
    K.box({ x: cx, y: b.height, z: cz, w: 6, h: 4, d: 5, rotY: Math.atan2(ns[bi][0], ns[bi][1]), mat: 0xe4e2dc, solid: false });
    const label = (b.name || '').match(/\d+\s*동?|[A-Z]동?/);
    if (label && best > 15) {
      const txt = /동$/.test(label[0]) ? label[0] : label[0] + '동';
      for (let i = 0; i < b.poly.length; i++) {
        const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length]; const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (L < best * 0.7 && L < 14) continue;
        const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
        K.sign(txt, { x: mx, y: b.height - floorH * 1.3, z: mz, w: Math.min(9, L * 0.4), h: 3.2, rotY: Math.atan2(ns[i][0], ns[i][1]), bg: null, fg: '#3e4a5c', offset: 0.08 });
      }
    }
  }
  // ---------- POI storefront signs on unclaimed buildings ----------
  const signColors = { restaurant: ['#b8322a', '#fff'], cafe: ['#2d5a3d', '#fff'], hairdresser: ['#222', '#f2d7b0'], beauty: ['#f2d0d8', '#6a2a3a'], bank: ['#1f4e9c', '#fff'], convenience: ['#ffffff', '#1f6f3f'], supermarket: ['#e04030', '#fff'], fast_food: ['#e8a020', '#222'], doctors: ['#ffffff', '#1a6a9a'], dentist: ['#ffffff', '#1a6a9a'], prep_school: ['#ffd84a', '#222'], bar: ['#3a2a4a', '#ffd'] };
  const byBuilding = new Map();
  for (const p of osm.pois) {
    if (!signColors[p.kind] && !['pub', 'pastry', 'bakery', 'fitness_centre', 'optician', 'pharmacy', 'florist', 'clothes', 'furniture', 'variety_store', 'electronics', 'health_food', 'theatre', 'cinema', 'sauna', 'post_office'].includes(p.kind)) continue;
    const b = buildingAt(p.x, p.z, 6); if (!b || claimedBuildings.has(b.id)) continue;
    if (!byBuilding.has(b)) byBuilding.set(b, []); byBuilding.get(b).push(p);
  }
  for (const [b, list] of byBuilding) {
    const [x0,z0,x1,z1]=b._bb;
    K.withTerrainAnchor(...(b._anchor || [(x0+x1)/2,(z0+z1)/2]),()=>storefrontSigns(b,list));
  }
  function storefrontSigns(b,list) {
    const ns = K.orient(b.poly);
    const lv = b.levels || Math.max(1, Math.round(b.height / 3.3)); const fh = Math.max(3, (b.height - b.minHeight) / lv);
    list.forEach((p, k) => {
      // nearest edge
      let bi = 0, bd = Infinity, bt = 0.5;
      for (let i = 0; i < b.poly.length; i++) { const a = b.poly[i], c = b.poly[(i + 1) % b.poly.length]; const dx = c[0] - a[0], dz = c[1] - a[1], L2 = dx * dx + dz * dz || 1; let t = ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / L2; t = Math.max(0.1, Math.min(0.9, t)); const d = Math.hypot(a[0] + dx * t - p.x, a[1] + dz * t - p.z); if (d < bd) { bd = d; bi = i; bt = t; } }
      const a = b.poly[bi], c = b.poly[(bi + 1) % b.poly.length]; const L = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const floor = Math.min(lv - 1, Math.floor(k / Math.max(1, Math.floor(L / 5))));
      const slot = k % Math.max(1, Math.floor(L / 5));
      const t = Math.max(0.08, Math.min(0.92, (slot + 0.5) * 5 / L));
      const x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t;
      const [bg, fg] = signColors[p.kind] || ['#333', '#fff'];
      K.sign(p.name.replace(/\(.*?\)/g, '').trim().slice(0, 18), { x, y: b.minHeight + floor * fh + (floor === 0 ? 3.0 : fh * 0.5), z, w: Math.min(4.6, L * 0.85), h: 0.75, rotY: Math.atan2(ns[bi][0], ns[bi][1]), bg, fg, offset: 0.12 });
    });
  }
  // Night: a footbridge stair that no street lamp reaches is a black block whose steps cannot be seen. Such a
  // flight gets one street lamp on the pavement beside its middle, the head over the steps. (The lamps of the
  // streets module are not known here, so only the city's own roadside lamps can spare a flight its lamp.)
  const roadside = streetLamps.slice();
  for (const { x, z, ux, uz, w, out } of footStairs) {
    if (roadside.some(([px, pz, yaw]) => Math.hypot(px + 1.97 * Math.sin(yaw) - x, pz + 1.97 * Math.cos(yaw) - z) < 16)) continue;
    for (const s of [out, -out]) { // the side away from the lanes first
      const nx = -uz * s, nz = ux * s, lx = x + nx * (w / 2 + 1.2), lz = z + nz * (w / 2 + 1.2);
      if (buildingAt(lx, lz, 1) || onRoad(lx, lz, true, 0.3) || inWell(lx, lz)) continue;
      // the pole stands clear of the parapet on level pavement with no deck overhead, and never on the narrow walk
      // between a flight and a stream: the walk must run on for 4 m beyond it without water or a sunken channel
      if (K.phys.support(lx, lz, 12).y > 0.6 || [0, 0.8, 1.5, 2.5, 4].some(d => { const t = K.phys.support(lx + nx * d, lz + nz * d, 0.6); return !t.s || t.s.tag === 'water' || Math.abs(t.y) > 0.4 || inWell(lx + nx * d, lz + nz * d); })) continue;
      streetscape.lamp(lx, lz, Math.atan2(-nx, -nz)); break;
    }
  }
  if (streetLamps.length) {
    const lens = new THREE.MeshLambertMaterial({color:0xb9c1c1,emissive:0xffddaa,emissiveIntensity:0});
    lens.name = '가로등 발광렌즈';
    K.onNight?.(night => { lens.emissiveIntensity = night ? 1.35 : 0; });
    addStreetLamps(K, streetLamps, lens);
  }
  // People do not wade into the river: the bank collision rises 1.6 m above the floor beside it (a jump clears
  // 0.75 m, a step 0.5 m), nothing drawn. Where a place module's paving overhangs the shoreline the guard follows
  // that paving's edge instead. It stays open wherever a floor at about bank level carries on over the water
  // (a bridge, a dock, a gangway, a deck), found from the physics now that all of it exists.
  const GUARD = 1.6, REACH = 6;
  let guardEnd = null; // where the previous piece's guard stopped, to join an overhang guard across two pieces
  for (const g of bankGuards) {
    const len = Math.hypot(g.xx - g.x, g.zz - g.z), n = Math.max(1, Math.ceil(len / 0.25));
    // The river bed never counts as floor (beside a sunken lawn it lies within reach of the bank level), and neither
    // does bare terrain right across the line: beside a sharp outline corner that is the bank past the next edge.
    const floorY = (x, z, d, top = g.land + GUARD - 0.5) => { const s = K.phys.support(x + g.ox * d, z + g.oz * d, top); return s.s && (s.s.tag === 'water' || d < 0.5 && s.s.kind === 'ground') ? -Infinity : s.y; };
    // A place module's deck that starts within a stride or two of the bank (a bridge end that is not flush with
    // its island) is hopped onto today; a guard in that slot would only trip the hop, so it stays as it was.
    const deckY = (x, z, d) => { const s = K.phys.support(x + g.ox * d, z + g.oz * d, g.land + GUARD - 0.5); return s.s && s.s.kind !== 'ground' && !(g.base && s.s.tag === 'water') ? s.y : -Infinity; }; // the stream's water lies at bank level by its bridge
    // most of the shore has nothing on it. The looks below reach 1.2 m out over the water and 0.4 m inland: with no
    // floor of any kind that close to the piece they would all find bare bank, so one box test settles it. Otherwise
    // a look every 0.75 m settles the remaining bare pieces.
    const pad = 1.3;
    if (!guardEnd?.off && !K.phys.surfaceNear(Math.min(g.x, g.xx) - pad, Math.min(g.z, g.zz) - pad, Math.max(g.x, g.xx) + pad, Math.max(g.z, g.zz) + pad, s => s.tag !== 'water')) {
      g.wall.y1 += GUARD; guardEnd = {x: g.xx, z: g.zz, at: [g.xx, g.zz]}; continue;
    }
    const plain = Math.ceil(len / 0.75);
    let bare = true;
    for (let i = 0; bare && i <= plain; i++) {
      const t = Math.min(Math.max(i / plain, 0.05 / len), 1 - 0.05 / len), x = g.x + (g.xx - g.x) * t, z = g.z + (g.zz - g.z) * t;
      bare = !(floorY(x, z, 0.4) > g.land - 0.6) && !(deckY(x, z, 0.8) > g.land - 0.6) && !(deckY(x, z, 1.2) > g.land - 0.6) && !(K.phys.support(x - g.ox * 0.4, z - g.oz * 0.4, 0.9).y > g.land + 0.02);
    }
    if (bare && !guardEnd?.off) { g.wall.y1 += GUARD; guardEnd = {x: g.xx, z: g.zz, at: [g.xx, g.zz]}; continue; }
    const out = [], high = []; // per sample: how far bank-level floor runs out over the water (REACH = it crosses), and its height
    for (let i = 0; i <= n; i++) {
      // probed a little inside the piece's ends: an outline corner on the map's edge would otherwise look out past the water
      const t = Math.min(Math.max(i / n, 0.05 / len), 1 - 0.05 / len), x = g.x + (g.xx - g.x) * t, z = g.z + (g.zz - g.z) * t;
      let d = 0, h = Math.max(g.land, K.phys.support(x - g.ox * 0.4, z - g.oz * 0.4, 0.9).y), y = floorY(x, z, 0.4), near = 0.4;
      if (!(y > g.land - 0.6)) y = deckY(x, z, near = 0.8);
      if (!(y > g.land - 0.6)) y = deckY(x, z, near = 1.2);
      if (y > g.land - 0.6) for (d = near + 0.25; d < REACH; d += 0.25) {
        // the stream's bridges arch up from the bank: there the look follows the deck as it climbs
        h = Math.max(h, y); y = floorY(x, z, d, g.base ? Math.max(g.land + GUARD - 0.5, y + 0.6) : undefined);
        if (!(y > g.land - 1.6)) break;
      }
      out.push(d); high.push(h - g.land);
    }
    const at = i => [g.x + (g.xx - g.x) * i / n + g.ox * out[i], g.z + (g.zz - g.z) * i / n + g.oz * out[i]];
    const from = guardEnd && Math.hypot(guardEnd.x - g.x, guardEnd.z - g.z) < 1e-6 && out[0] < REACH &&
      Math.hypot(guardEnd.at[0] - at(0)[0], guardEnd.at[1] - at(0)[1]) > 0.01 ? guardEnd.at : null;
    guardEnd = out[n] < REACH ? {x: g.xx, z: g.zz, at: at(n), off: out[n] > 0} : null;
    if (!from && out.every(d => d === 0) && high.every(h => h < 0.02)) { g.wall.y1 += GUARD; continue; }
    (g.base ? f => K.withTerrainSurface(g.base, f) : f => K.withTerrainAnchor(...g.anchor, f))(() => {
      const wall = (a, b, i, j) => K.phys.addWall(a[0], a[1], b[0], b[1], g.top + g.rise * i / n - 0.2,
        g.top + g.rise * i / n + Math.max(high[i], high[j]) + GUARD, 0.12, 'water', g.rise * (j - i) / n);
      if (from) wall(from, at(0), 0, 0);
      for (let i = 0; i < n; i++) {
        // the guard ends at the last sample that has no crossing floor (within 0.25 m of the deck's edge): a wider
        // margin left a slot beside decks that have no side rail at the bank
        const open = k => k >= 0 && k <= n && out[k] >= REACH;
        if (open(i) || open(i + 1)) {
          // Beside a crossing deck the guard turns out along that deck's side for 2 m (to where its own rail
          // starts), following the deck's real edge found from the physics, so it never runs across floor.
          if (open(i) !== open(i + 1)) {
            const c = open(i) ? i + 1 : i, s = open(i) ? -1 : 1, ux = (g.xx - g.x) / len * s, uz = (g.zz - g.z) / len * s;
            const bx = g.x + (g.xx - g.x) * c / n, bz = g.z + (g.zz - g.z) * c / n, fl = (e, d) => floorY(bx + ux * e, bz + uz * e, d) > g.land - 0.6;
            let pe = 0, pd = out[c];
            for (let k = 0; k <= 8; k++) {
              const d = out[c] + (k ? k * 0.25 : 0.05); let e = 0;
              if (fl(0, d)) { while (e > -0.75 && fl(e - 0.05, d)) e -= 0.05; if (e <= -0.75) break; }
              else { while (e <= 0.75 && !fl(e, d)) e += 0.05; if (e > 0.75) break; }
              if (fl((pe + e) / 2 - 0.2, (pd + d) / 2)) break;
              wall([bx + ux * pe + g.ox * pd, bz + uz * pe + g.oz * pd], [bx + ux * e + g.ox * d, bz + uz * e + g.oz * d], c, c);
              pe = e; pd = d;
            }
          }
          continue;
        }
        let j = i + 1; if (!out[i] && !out[j] && high[i] === high[j]) while (j < n && !out[j + 1] && high[j + 1] === high[i]) j++;
        wall(at(i), at(j), i, j); i = j - 1;
      }
    });
  }
  for (const {poly, y} of pierDecks) poly.forEach((p, k) => {
    const q = poly[(k + 1) % poly.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(len / 0.25));
    if (!len) return;
    let ox = (q[1] - p[1]) / len * 0.4, oz = (p[0] - q[0]) / len * 0.4;
    if (pointInPoly((p[0] + q[0]) / 2 + ox, (p[1] + q[1]) / 2 + oz, poly)) { ox = -ox; oz = -oz; }
    const at = i => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n];
    const open = i => { const [x, z] = at(i); return K.phys.support(x + ox, z + oz, y + GUARD - 0.5).y > y - 0.6; };
    for (let i = 0; i <= n; i++) {
      if (open(i)) continue;
      let j = i; while (j < n && !open(j + 1)) j++;
      if (j > i) K.phys.addWall(...at(i), ...at(j), y - 0.2, y + GUARD, 0.12, 'water');
      i = j;
    }
  });
  // OSM trees
  for (const [x, z] of osm.trees) streetscape.tree(x, z, { kind: 'zelkova' });
  log(`city: ${nb} buildings, ${roads.length} roads; ${roadStats.junctions} junctions, ${roadStats.signalised} signalised (${roadStats.renderedSignalised} unclaimed), ${roadStats.quads} road-detail quads`);
  return { buildingAt, onRoad, roads, trafficRoads: osm.roads, roadStats, junctions: layout.junctions, poleSites, crossingSites };
}

function norm(x, z) { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
function segDist(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9;
  let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
}

// moving traffic on major ground roads (instanced)
export function createTraffic(K, roadsInfo, n = 160, areaBox = null) {
  const { THREE } = K, rnd = K.rand(7);
  n = Math.max(0, Math.floor(n));
  if (!n) return null;
  // Only give traffic to streets on this page, including the lanes drawn by
  // place modules. Leave a margin inside areas.js's 220 m outdoor apron.
  const margin = K._?.deckVisibility ? 30 : 190;
  const bounds = areaBox?.map((v,i) => v + (i<2 ? -margin : margin));
  const inside = (x,z) => !bounds || (x>=bounds[0] && z>=bounds[1] && x<=bounds[2] && z<=bounds[3]);
  const major = r => MAJOR.has(r.hw) && !r.tunnel && !r.bridge && !r.layer && !K._?.separateCarriageways?.has(r.id);
  const lanes = r => r.lanes || (r.oneway ? Math.min(4, Math.max(1, Math.round(r.width / 3.4))) : Math.min(6, Math.max(2, Math.round(r.width / 6.8) * 2)));
  const cars = [];
  const counts = { cars: 0, taxis: 0, cityBuses: 0, villageBuses: 0, junctions: 0, junctionVehicles: 0, moving: 0, visibleMoving: 0 };
  function path(pts) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, cum, L: cum[cum.length - 1] };
  }
  function lanePoint(a, s, outbound, lane) {
    const p = a.at(s), r = p.r || a.r, count = lanes(r), laneW = r.width / count;
    const available = r.oneway ? count : Math.floor(count / 2);
    const off = (outbound ? 1 : -1) * (r.width / 2 - (Math.min(lane, available - 1) + 0.5) * laneW);
    return [p.x - p.dz * off, p.z + p.dx * off];
  }
  function junctionRoute(a, b, lane) {
    const pts = [], approach = Math.min(80, a.length), departure = Math.min(80, b.length);
    for (let s = approach; s > 0; s -= 2) pts.push(lanePoint(a, s, false, lane));
    const A = lanePoint(a, 0, false, lane), D = lanePoint(b, 0, true, lane), p = a.at(0), q = b.at(0);
    pts.push(A);
    const entry = path(pts).L, handle = Math.hypot(D[0] - A[0], D[1] - A[1]) / 3;
    const B = [A[0] - p.dx * handle, A[1] - p.dz * handle], C = [D[0] - q.dx * handle, D[1] - q.dz * handle];
    for (let k = 1; k <= 24; k++) {
      const t = k / 24, u = 1 - t;
      pts.push([0, 1].map(i => u * u * u * A[i] + 3 * u * u * t * B[i] + 3 * u * t * t * C[i] + t * t * t * D[i]));
    }
    const exit = path(pts).L;
    for (let s = 2; s <= departure; s += 2) pts.push(lanePoint(b, s, true, lane));
    return { ...path(pts), entry, exit };
  }
  // Seoul street mix (js/cars/specs.js): saloons, SUVs and a few hatchbacks in white, black, grey and silver;
  // taxis are the orange company cab or, more often, the white private cab. body: the fleet kind drawn.
  const look = K.rand(4111);
  const countKey = kind => kind === 'bus' ? 'cityBuses' : kind === 'minibus' ? 'villageBuses' : kind === 'taxi' ? 'taxis' : 'cars';
  function add(route, t, speed, kind, junction = false) {
    if (cars.length >= n) return;
    const body = kind === 'bus' ? 'cityBus' : kind === 'minibus' ? 'minibus' : kind === 'taxi' ? (look() < 0.4 ? 'taxi' : 'taxiPrivate') : route.streamDeck ? 'car' : banpoTrafficBody(look());
    const color = kind === 'bus' ? 0x146dc0 : kind === 'minibus' ? 0x65b82e : kind === 'taxi' ? CAR_SPECS[body === 'taxi' ? 'taxi' : 'taxiPrivate'].fixedColor : seoulPaint(look());
    // Use the drawn bounds before seeding the red-light queues, not only during physics.
    const [width, , length] = vehicleSize(body), hw = width / 2, hl = length / 2;
    const at = typeof t === 'function' ? t(hl) : t;
    if (at === null) return null;
    const car = { route, t: at, speed, v: speed, cruise: speed, kind, body, color, junction, hl, hw, lat: 0, latT: 0, stun: 0, wait: 0, plateSeed: cars.length + 1 };
    cars.push(car);
    counts[countKey(kind)]++;
    if (junction) counts.junctionVehicles++;
    return car;
  }
  // Module-owned asphalt still carries city traffic. Trace the actual approach
  // legs across OSM way splits, then join the corresponding receiving lane.
  const junctions = (roadsInfo.junctions || []).filter(j => j.signal && !j.midblock && inside(j.x,j.z) && j.arms.filter(a => major(a.r)).length >= 3)
    .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  for (const j of junctions) {
    const arms = j.arms.filter(a => major(a.r) && a.length >= 25), main = j.arms.find(a => SIGNAL_ROADS.has(a.r.hw));
    if (!main) continue;
    let seeded = 0;
    for (const a of arms.filter(a => a.incoming)) {
      const b = arms.filter(b => b !== a && (!b.r.oneway || !b.incoming))
        .map(b => ({ b, dot: a.dx * b.dx + a.dz * b.dz })).filter(v => v.dot < -0.75)
        .sort((u, v) => u.dot - v.dot)[0]?.b;
      if (!b || cars.length >= Math.floor(n * 0.2)) continue;
      const green = Math.abs(main.dx * a.dx + main.dz * a.dz) > 0.72;
      const route = junctionRoute(a, b, 0);
      const kind = seeded === 0 ? 'bus' : seeded === 1 ? 'taxi' : seeded === 2 ? 'minibus' : 'car';
      const stopAt = hl => Math.max(0, route.entry - a.stopS - hl - 1.5);
      const lead = add(route, green ? route.entry + (route.exit - route.entry) * 0.48 : stopAt, green ? 7 : 0, kind, true);
      // Seed a second car only if both bumpers and a gap fit on the approach.
      if (lead) add(route, hl => {
        const room = lead.t - lead.hl - hl - 2;
        return room < 1 ? null : Math.min(room, Math.max(1, green ? stopAt(lead.hl) - 19 : lead.t - lead.hl - 7));
      }, green ? 7 : 0, 'car', true);
      seeded++;
    }
    if (seeded) counts.junctions++;
  }
  // One ordinary car follows the local crossing and its connected street.
  const streamWays=[230071181,604527964,1569146467,604527965].map(id=>roadsInfo.roads.find(r=>r.id===id));
  if(streamWays.every(Boolean) && inside(...streamWays[1].pts[0]) && cars.length<n){
    const axis=streamWays.flatMap((r,i)=>i?r.pts.slice(1):r.pts);
    const lane=axis.map(([x,z],i)=>{
      const a=axis[Math.max(0,i-1)],b=axis[Math.min(axis.length-1,i+1)],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      return [x-2*(b[1]-a[1])/length,z+2*(b[0]-a[0])/length];
    });
    const route=path(lane);route.streamDeck=true;
    add(route,route.cum[1]+4,5.5,'car');
  }
  const ways = (roadsInfo.trafficRoads || roadsInfo.roads).filter(r => major(r) && r.pts.length >= 2);
  throughTraffic(ways, lanes, path, bounds, n-cars.length, rnd, add);
  if (!cars.length) return null;
  replaceLaneStandIns(K._?.parked || [], [...new Set(cars.map(c => c.route))]);

  const fleets = [], deck = K._?.deckVisibility;
  for (const model of [...new Set(cars.map(c => c.body))]) {
    const list = cars.filter(c => c.body === model); if (!list.length) continue;
    const [halfTrack, halfWheelbase] = vehicleContacts(model);
    const meshes = fleetInstances(THREE, model, list.length, {separateWheels:true});
    const [width,height,length] = vehicleSize(model);
    const radius = Math.hypot(width/2,height,length/2) + .75;
    // Body/trim tilt with the suspension. Each wheel rotates around its own
    // road contact; a sphere about that contact includes both wheel LODs.
    let body, wheelRadius;
    if (deck) {
      for (const mesh of meshes.slice(0,2)) if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      body = meshes[0].geometry.boundingBox.clone().union(meshes[1].geometry.boundingBox);
      wheelRadius = Math.max(...meshes[2].userData.lod.map(geometry => {
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        return geometry.boundingSphere.center.length() + geometry.boundingSphere.radius;
      }));
    }
    const farWheels = new THREE.InstancedMesh(meshes[2].userData.lod[1],meshes[2].material,list.length*4);
    farWheels.name = 'traffic-' + model + '-distant-wheels';
    if (isCarBody(model)) hideWhenEmpty(farWheels);
    meshes.push(farWheels);
    // the car bodies have a body of their own level of detail beyond CAR_BODY_LOD (js/cars/body.js level 0)
    if (isCarBody(model)) {
      const [farPaint, farTrim] = fleetInstances(THREE, model, list.length, {separateWheels:true, level:CAR_FAR_LEVEL});
      farPaint.name = 'traffic-' + model + '-distant-paint'; farTrim.name = 'traffic-' + model + '-distant-trim';
      // and beyond CAR_FAR2_LOD a welded body with its wheels in it
      const [far2Paint, far2Trim] = fleetInstances(THREE, model, list.length, {level:CAR_FAR2_LEVEL});
      far2Paint.name = 'traffic-' + model + '-far-paint'; far2Trim.name = 'traffic-' + model + '-far-trim';
      meshes.push(farPaint, farTrim, far2Paint, far2Trim);
    }
    list.forEach((c, i) => {
      c.fleet = meshes; c.halfWheelbase = halfWheelbase; c.halfTrack = halfTrack; c.hl = length / 2; c.hw = width / 2;
      c.radius = radius; c.paint = new THREE.Color(c.color);
      c.plate = plateColor(model,c.plateSeed,new THREE.Color());
      c.bodyBounds = body; c.wheelRadius = wheelRadius; c.wheelLod = meshes[2].userData.lodDistance ?? 65;
    });
    meshes.forEach((mesh, i) => {
      if (i === 2) mesh.name = 'traffic-' + model + '-wheels';
      mesh.userData.dynamic = true; // Lazy detail loads must keep the live instance matrices.
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      K.scene.add(mesh);
    });
    fleets.push(meshes);
  }
  const shadows = vehicleShadows(THREE,cars.length);
  shadows.userData.dynamic = true;
  shadows.frustumCulled = false;
  shadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  K.scene.add(shadows);
  const shadowSize = new THREE.Vector3();
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), yaw = new THREE.Quaternion();
  const V = new THREE.Vector3(), up = new THREE.Vector3(0,1,0), S = new THREE.Vector3(1,1,1);
  const leftWheel = new THREE.Quaternion(), flipWheel = new THREE.Quaternion().setFromAxisAngle(up, Math.PI);
  const asphalt = (x,z) => relief(x,z) + .03;
  function streamAsphalt(x,z){
    const ground=relief(x,z);
    const hit=K.phys.support(x,z,8-ground,s=>s.tag==='stream-road');
    return hit.s?.tag==='stream-road'?ground+hit.y:ground+.03;
  }
  const road = s => s.tag==='stream-road' || s.kind === 'ramp' && (s.tag === 'road' || s.tag === 'streets') && !s.move;
  const contacts = [], frustum = new THREE.Frustum(), projection = new THREE.Matrix4(), box = new THREE.Box3();
  const bodyInWorld = new THREE.Box3();
  // All four road contacts stay within .45 m of the surveyed asphalt. Full
  // survey bounds allow the early test to cover both a slope and a level deck.
  const gradeLimit = maxReliefInBounds(-Infinity,-Infinity,Infinity,Infinity) + .5;
  // near: { x, z, boxes } the player's position and the boxes city cars must not drive into (js/traffic-react.js)
  let nearBoxes = [], lastNear = [];
  const allNear = [];   // the player's boxes and last frame's city cars near the player (reused every frame)
  // within REACT_R of the player, or of one of the player's cars (a car left in a lane while the player walks off)
  const nearAny = (n, x, z, R2) => {
    if ((x - n.x) ** 2 + (z - n.z) ** 2 < R2) return true;
    for (const o of n.boxes || []) if (o.ref !== 'walker' && (x - o.x) ** 2 + (z - o.z) ** 2 < R2) return true;
    return false;
  };
  // Only boxes in interaction range need a boarding pose. These use storey
  // height, as in the drive world, even on the crossing over the stream.
  function nearby(player, visit) {
    for (const box of lastNear) {
      const {x,z,sh,ch,hl,hw,ref:c} = box;
      if (Math.abs(x-player.x)>hl+4 || Math.abs(z-player.z)>hl+4) continue;
      const target = box.boarding ??= { trafficCar:c, kind:c.body, color:c.color, plateSeed:c.plateSeed,
        spec:{L:hl*2,W:hw*2}, pos:{x,y:0,z} };
      target.pos.x=x; target.pos.z=z;
      target.pos.y=c.route.streamDeck ? streamAsphalt(x,z)-relief(x,z) : .03;
      target.heading=Math.atan2(sh,ch);
      visit(target);
    }
  }
  // Drop the collider immediately, before the first driven physics step.
  // update() compacts the shared paint, trim, wheel and shadow batches.
  function takeCar(c) {
    const i = cars.indexOf(c);
    if (i < 0) return false;
    cars.splice(i,1);
    const j = lastNear.indexOf(c.box);
    if (j >= 0) lastNear.splice(j,1);
    counts[countKey(c.kind)]--;
    if (c.junction) counts.junctionVehicles--;
    return true;
  }
  const api = { update, counts, onHonk: null, get near() { return lastNear; }, cars, nearby, takeCar };
  function update(dt, camera, near) {
    deck?.update(camera);
    counts.moving = counts.visibleMoving = 0;
    shadows.count = 0;
    const react = near && Number.isFinite(near.x), R2 = REACT_R * REACT_R;
    let boxes = null;
    if (react) { boxes = allNear; boxes.length = 0; for (const o of near.boxes || []) boxes.push(o); for (const o of lastNear) boxes.push(o); }
    nearBoxes.length = 0;
    if (camera) {
      camera.updateWorldMatrix(true,false);
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    }
    for (const meshes of fleets) for (const mesh of meshes) mesh.count = 0;
    for (const c of cars) {
      const r = c.route; c.t = (c.t + c.v * dt) % r.L;
      let k = 1; while (k < r.cum.length - 1 && r.cum[k] < c.t) k++;
      const a = r.pts[k - 1], b = r.pts[k], length = r.cum[k] - r.cum[k - 1] || 1, t = (c.t - r.cum[k - 1]) / length;
      let x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      if (c.lat) { x += (b[1] - a[1]) / length * c.lat; z -= (b[0] - a[0]) / length * c.lat; }
      // near the player: look ahead and brake, wait, go round (before culling: a car behind the camera stops too)
      if (react && nearAny(near, x, z, R2)) {
        const box = c.box ??= { ref: c, x: 0, z: 0, sh: 0, ch: 1, hl: c.hl, hw: c.hw, speed: 0 };
        box.x = x; box.z = z; box.sh = (b[0] - a[0]) / length; box.ch = (b[1] - a[1]) / length; box.speed = c.v;
        nearBoxes.push(box);
        if (reactCar(c, boxes, dt) === 'honk') api.onHonk?.(x, z, c);
      } else if (c.v !== c.cruise || c.lat) relaxCar(c, dt);
      if (c.v>.1) counts.moving++;
      if (camera) {
        box.min.set(x-c.radius,-gradeLimit-c.radius,z-c.radius);
        box.max.set(x+c.radius,gradeLimit+c.radius,z+c.radius);
        if (!frustum.intersectsBox(box) || (deck?.active && deck.hides(box))) continue;
      }
      const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length;
      const fx = dx * c.halfWheelbase, fz = dz * c.halfWheelbase;
      const rx = dz * c.halfTrack, rz = -dx * c.halfTrack;
      wheelContacts(K.phys,x,z,dx,dz,c.halfTrack,c.halfWheelbase,r.streamDeck?streamAsphalt:asphalt,contacts,road);
      const {forward,right,height} = contacts;
      if (camera) {
        // The survey limits above were deliberately conservative. Now the
        // measured height can reject cars below a bridge or raised view.
        box.min.y = height-c.radius;
        box.max.y = height+c.radius;
        if (!frustum.intersectsBox(box)) continue;
      }
      Q.setFromUnitVectors(up,V.set(-forward*dx-right*dz,1,-forward*dz+right*dx).normalize());
      Q.multiply(yaw.setFromAxisAngle(up,Math.atan2(dx,dz)));
      M.compose(V.set(x,height,z),Q,S);
      if (deck?.active) {
        bodyInWorld.copy(c.bodyBounds).applyMatrix4(M);
        box.min.y = Math.min(bodyInWorld.min.y,Math.min(...contacts)-c.wheelRadius);
        box.max.y = Math.max(bodyInWorld.max.y,Math.max(...contacts)+c.wheelRadius);
        if (deck.hides(box)) continue;
      }
      if (c.v>.1) counts.visibleMoving++;
      const [nearPaint,nearTrim,nearWheels,farWheels,farPaint,farTrim,far2Paint,far2Trim] = c.fleet;
      const eye = camera?.matrixWorld.elements, d2 = eye ? (x-eye[12])**2 + (z-eye[14])**2 : 0;
      // (a little hysteresis, so a car pacing the player at a step does not flip between levels every frame)
      const was = c.lod ?? 0, near1 = CAR_BODY_LOD*(was === 0 ? 1.08 : .92), near2 = CAR_FAR2_LOD*(was <= 1 ? 1.05 : .95);
      const lod = c.lod = !farPaint || !eye || d2 <= near1**2 ? 0 : d2 <= near2**2 ? 1 : 2;
      const paint = lod === 0 ? nearPaint : lod === 1 ? farPaint : far2Paint, trim = lod === 0 ? nearTrim : lod === 1 ? farTrim : far2Trim;
      paint.setColorAt(paint.count,c.paint);
      c.plate.b = c.v < .1 || c.v < c.cruise - .5 ? 1 : 0;
      trim.setColorAt(trim.count,c.plate);
      paint.setMatrixAt(paint.count++,M); trim.setMatrixAt(trim.count++,M);
      if (d2<110**2) shadows.setMatrixAt(shadows.count++,M.scale(shadowSize.set(2*c.hw,1,2*c.hl)));
      if (lod === 2) continue;   // (the far body carries its own wheels)
      const distant = farPaint ? lod > 0 : d2 > c.wheelLod**2;
      const wheels = distant ? farWheels : nearWheels;
      leftWheel.copy(Q).multiply(flipWheel);
      for (let i=0; i<4; i++) {
        const side = i%2 ? 1 : -1, end = i<2 ? -1 : 1;
        M.compose(V.set(x + side*rx + end*fx, contacts[i], z + side*rz + end*fz), side < 0 ? leftWheel : Q, S);
        wheels.setMatrixAt(wheels.count++, M);
      }
    }
    if (shadows.count) {
      shadows.instanceMatrix.clearUpdateRanges();
      shadows.instanceMatrix.addUpdateRange(0,16*shadows.count);
      shadows.instanceMatrix.needsUpdate = true;
    }
    for (const meshes of fleets) for (const mesh of meshes) {
      if (!mesh.count) continue;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.instanceMatrix.needsUpdate = true;
    }
    const swap = lastNear; lastNear = nearBoxes; nearBoxes = swap;
  }
  update(0);
  for (const meshes of fleets) for (const mesh of meshes) mesh.instanceColor?.setUsage(THREE.DynamicDrawUsage);
  // the player's car ran into city car c: it stops where it is for a few seconds and honks
  api.hit = c => { if (!c || c.stun > 0) return; c.stun = STUN; c.honked = false; c.v = Math.min(c.v, 0.5); };
  return api;
}

// Geometry-only road graph. Claimed ways participate in topology/clearance, but
// the caller owns rendering and must only draw unclaimed edges and approaches.
function roadLayout(osm, claimedRoads, separateCarriageways) {
  const SIGNAL = new Set(['primary', 'secondary', 'tertiary']);
  const surface = r => !r.tunnel && !r.bridge && !(r.layer > 0) && !separateCarriageways?.has(r.id) && !(r.level && String(r.level).startsWith('-'));
  const crossings = osm.roads.filter(r => surface(r) && r.footway === 'crossing');
  const edges = [], byRoad = new Map(), vertices = [], vertexGrid = new Map(), edgeGrid = new Map();
  const cell = 32, key = (x, z) => x + ',' + z;
  function vertex(p, layer) {
    const ix = Math.floor(p[0] * 2), iz = Math.floor(p[1] * 2);
    for (let x = ix - 1; x <= ix + 1; x++) for (let z = iz - 1; z <= iz + 1; z++) {
      for (const v of vertexGrid.get(key(x, z)) || []) if (v.layer === layer && Math.hypot(v.x - p[0], v.z - p[1]) <= 0.5) return v;
    }
    const v = { x: p[0], z: p[1], layer, roads: new Set(), out: [] };
    vertices.push(v); const k = key(ix, iz);
    if (!vertexGrid.has(k)) vertexGrid.set(k, []); vertexGrid.get(k).push(v);
    return v;
  }
  for (const r of osm.roads) {
    if (!CAR.has(r.hw) || !surface(r)) continue;
    const list = []; let start = 0;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i], b = r.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.01) { start += L; continue; }
      const av = vertex(a, r.layer || 0), bv = vertex(b, r.layer || 0);
      const e = { r, i, a, b, L, dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L, start,
        claimed: claimedRoads.has(r.id), cuts: [], traceCuts: [], crossingCuts: [], solid: [], medianSide: 0, av, bv };
      edges.push(e); list.push(e); start += L;
      av.roads.add(r); bv.roads.add(r); av.out.push({ edge: e, dir: 1 }); bv.out.push({ edge: e, dir: -1 });
      const pad = r.width / 2 + 1;
      for (let x = Math.floor((Math.min(a[0], b[0]) - pad) / cell); x <= Math.floor((Math.max(a[0], b[0]) + pad) / cell); x++) {
        for (let z = Math.floor((Math.min(a[1], b[1]) - pad) / cell); z <= Math.floor((Math.max(a[1], b[1]) + pad) / cell); z++) {
          const k = key(x, z); if (!edgeGrid.has(k)) edgeGrid.set(k, []); edgeGrid.get(k).push(e);
        }
      }
    }
    byRoad.set(r.id, list);
  }
  function nearby(x, z, radius = 0) {
    const found = new Set();
    for (let i = Math.floor((x - radius) / cell); i <= Math.floor((x + radius) / cell); i++) {
      for (let j = Math.floor((z - radius) / cell); j <= Math.floor((z + radius) / cell); j++) {
        for (const e of edgeGrid.get(key(i, j)) || []) found.add(e);
      }
    }
    return found;
  }
  function project(e, x, z) { return Math.max(0, Math.min(e.L, (x - e.a[0]) * e.dx + (z - e.a[1]) * e.dz)); }
  function allCarAt(x, z, pad = 0.5) {
    for (const e of nearby(x, z, Math.max(0, pad))) if (segDist(x, z, e.a, e.b) < e.r.width / 2 + pad) return e;
    return null;
  }
  function merged(ranges) {
    const result = [];
    for (const v of ranges.sort((a, b) => a[0] - b[0])) {
      if (v[1] - v[0] < 0.001) continue;
      const last = result[result.length - 1];
      if (last && v[0] <= last[1] + 0.02) last[1] = Math.max(last[1], v[1]); else result.push(v.slice());
    }
    return result;
  }
  // A way split is not a physical junction. Count distinct outward bearings,
  // including interior vertices, instead of simply counting OSM way IDs.
  const seeds = [];
  for (const v of vertices) {
    if (v.roads.size < 2) continue;
    const dirs = [];
    for (const o of v.out) {
      const d = [o.edge.dx * o.dir, o.edge.dz * o.dir];
      if (!dirs.some(q => q[0] * d[0] + q[1] * d[1] > 0.985)) dirs.push(d);
    }
    if (dirs.length < 3) continue;
    seeds.push({ x: v.x, z: v.z, layer: v.layer, width: Math.max(...[...v.roads].map(r => r.width)), roads: v.roads });
  }
  // Opposite carriageways have separate OSM intersections. Join short,
  // connected clusters, with a diameter cap to avoid swallowing whole blocks.
  const groups = [];
  for (const s of seeds.sort((a, b) => b.width - a.width)) {
    const g = groups.find(g => g.layer === s.layer && g.seeds.every(q => Math.hypot(s.x - q.x, s.z - q.z) <= 25)
      && g.seeds.some(q => Math.hypot(s.x - q.x, s.z - q.z) <= Math.min(25, (s.width + q.width) / 2 + 3)
        && [...s.roads].some(r => q.roads.has(r))));
    if (g) g.seeds.push(s); else groups.push({ layer: s.layer, seeds: [s] });
  }
  const junctions = groups.map(g => {
    const x = g.seeds.reduce((sum, s) => sum + s.x, 0) / g.seeds.length;
    const z = g.seeds.reduce((sum, s) => sum + s.z, 0) / g.seeds.length;
    return { x, z, layer: g.layer, radius: Math.max(...g.seeds.map(s => Math.hypot(s.x - x, s.z - z) + s.width / 2 + 2.5)),
      signal: false, midblock: false, arms: [], eligible: g.seeds.some(s => [...s.roads].some(r => SIGNAL.has(r.hw))) };
  });
  const cross2 = (ax, az, bx, bz) => ax * bz - az * bx;
  function crossingNear(x, z, dx, dz, wanted = 3.5, reach = 10) {
    let best = null, score = Infinity;
    for (const r of crossings) for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i], cx = b[0] - a[0], cz = b[1] - a[1], L = Math.hypot(cx, cz);
      if (L < 0.1 || Math.abs((cx * dx + cz * dz) / L) > 0.55) continue;
      const den = cross2(dx, dz, cx, cz), px = a[0] - x, pz = a[1] - z;
      const s = cross2(px, pz, cx, cz) / den, u = cross2(px, pz, dx, dz) / den;
      if (u < -0.12 || u > 1.12 || Math.abs(s - wanted) > reach) continue;
      const d = Math.abs(s - wanted); if (d < score) { score = d; best = { r, s, x: x + dx * s, z: z + dz * s }; }
    }
    return best;
  }
  const signalNodes = osm.nodes.filter(nd => nd.k === 'traffic_signals' || (nd.k === 'crossing' && nd.crossing === 'traffic_signals'))
    .sort((a, b) => Number(b.k === 'traffic_signals') - Number(a.k === 'traffic_signals'));
  for (const nd of signalNodes) {
    // Crossing nodes at the outer edge of a wide box describe the same signal
    // installation as the carriageway nodes already associated with that box.
    if (nd.k === 'crossing' && junctions.some(j => j.signal && !j.midblock
      && Math.hypot(nd.x - j.x, nd.z - j.z) <= j.radius + 14)) continue;
    let nearest = null, distance = 25;
    for (const j of junctions) if (j.eligible && !j.midblock) {
      const d = Math.hypot(nd.x - j.x, nd.z - j.z); if (d < distance) { distance = d; nearest = j; }
    }
    if (nearest) { nearest.signal = true; continue; }
    let road = null, at = 0; distance = 25;
    for (const e of nearby(nd.x, nd.z, 25)) {
      if (!SIGNAL.has(e.r.hw)) continue;
      const t = project(e, nd.x, nd.z), d = Math.hypot(e.a[0] + e.dx * t - nd.x, e.a[1] + e.dz * t - nd.z);
      if (d < distance) { distance = d; road = e; at = t; }
    }
    if (!road || distance > road.r.width / 2 + 3) continue;
    let x = road.a[0] + road.dx * at, z = road.a[1] + road.dz * at;
    const cross = crossingNear(x, z, road.dx, road.dz, 0, 12);
    if (cross) { x = cross.x; z = cross.z; }
    const mouthOwner = cross && junctions.filter(j => !j.midblock && j.eligible
      && Math.hypot(x - j.x, z - j.z) <= j.radius + 14
      && (byRoad.get(road.r.id) || []).some(e => segDist(j.x, j.z, e.a, e.b) < j.radius + 0.5))
      .sort((a, b) => Math.hypot(x - a.x, z - a.z) - a.radius - (Math.hypot(x - b.x, z - b.z) - b.radius))[0];
    if (mouthOwner) { mouthOwner.signal = true; continue; }
    if (junctions.some(j => j.midblock && Math.hypot(j.x - x, j.z - z) < 20
      && Math.abs((j.x - x) * -road.dz + (j.z - z) * road.dx) < 1)) continue;
    junctions.push({ x, z, layer: road.r.layer || 0, radius: 0, signal: true, midblock: true, eligible: true, crossing: cross?.r, arms: [] });
  }
  // Circle intersections clip every road through a junction, including short
  // connector ways. Boundary crossings, not individual OSM nodes, define arms.
  for (const j of junctions) {
    const mouths = [];
    for (const e of nearby(j.x, j.z, j.radius + 1)) {
      if ((e.r.layer || 0) !== j.layer) continue;
      const along = (j.x - e.a[0]) * e.dx + (j.z - e.a[1]) * e.dz;
      const side = (j.x - e.a[0]) * -e.dz + (j.z - e.a[1]) * e.dx;
      if (j.midblock) {
        if (Math.abs(side) > 0.5 || along < -0.02 || along > e.L + 0.02) continue;
        const t = Math.max(0, Math.min(e.L, along));
        if (t > 0.02) mouths.push({ edge: e, from: t, dir: -1 });
        if (t < e.L - 0.02) mouths.push({ edge: e, from: t, dir: 1 });
        continue;
      }
      if (Math.abs(side) >= j.radius) continue;
      const half = Math.sqrt(j.radius * j.radius - side * side), lo = along - half, hi = along + half;
      if (hi < 0 || lo > e.L) continue;
      const interval = [Math.max(0, lo), Math.min(e.L, hi)];
      e.cuts.push(interval); if (j.signal) e.traceCuts.push(interval.slice());
      if (lo > 0.02 && lo <= e.L + 0.02) mouths.push({ edge: e, from: Math.min(e.L, lo), dir: -1 });
      if (hi >= -0.02 && hi < e.L - 0.02) mouths.push({ edge: e, from: Math.max(0, hi), dir: 1 });
    }
    mouths.sort((a, b) => Number(b.edge.claimed) - Number(a.edge.claimed) || b.edge.r.width - a.edge.r.width);
    for (const m of mouths) {
      const e = m.edge, x = e.a[0] + e.dx * m.from, z = e.a[1] + e.dz * m.from;
      if (j.arms.some(a => Math.hypot(a.x - x, a.z - z) < 1 && a.dx * e.dx * m.dir + a.dz * e.dz * m.dir > 0.985)) continue;
      j.arms.push({ r: e.r, claimed: e.claimed, dir: m.dir, incoming: !e.r.oneway || m.dir < 0,
        x, z, dx: e.dx * m.dir, dz: e.dz * m.dir, first: m, legs: [], length: 0,
        crossS: j.midblock ? 0 : 3.5, stopS: j.midblock ? 5 : 8.5, crosswalk: true });
    }
  }
  for (const e of edges) { e.cuts = merged(e.cuts); e.traceCuts = merged(e.traceCuts); }
  function trace(arm) {
    let { edge: e, from, dir } = arm.first; const seen = new Set();
    while (e && arm.length < 85 && !seen.has(e)) {
      seen.add(e); let to = dir > 0 ? e.L : 0;
      // Minor access junctions still clip paint, but do not truncate the whole
      // approach route. The renderer can reject arrows in their clipped areas.
      for (const cut of e.traceCuts) {
        if (dir > 0 && cut[1] > from + 0.05 && cut[0] < to) to = Math.max(from, cut[0]);
        if (dir < 0 && cut[0] < from - 0.05 && cut[1] > to) to = Math.min(from, cut[1]);
      }
      const available = Math.abs(to - from), length = Math.min(available, 85 - arm.length);
      if (length > 0.01) {
        arm.legs.push({ edge: e, from, to: from + dir * length, start: arm.length, length }); arm.length += length;
      }
      if (length < available - 0.01 || (dir > 0 ? to < e.L - 0.02 : to > 0.02)) break;
      const v = dir > 0 ? e.bv : e.av, old = e, dx = e.dx * dir, dz = e.dz * dir;
      let next = null, score = -Infinity;
      for (const o of v.out) {
        const q = o.edge; if (seen.has(q) || q.claimed !== arm.claimed || q.r.oneway !== arm.r.oneway) continue;
        if (q.r.oneway && (o.dir < 0) !== arm.incoming) continue;
        const dot = dx * q.dx * o.dir + dz * q.dz * o.dir;
        if (dot < 0.65 || Math.abs(q.r.width - old.r.width) > 4) continue;
        const sameWay = q.r.id === old.r.id, sameName = q.r.name && q.r.name === old.r.name;
        if (!sameWay && !sameName && q.r.hw !== old.r.hw) continue;
        const value = dot + (sameWay ? 3 : sameName ? 1 : 0);
        if (value > score) { score = value; next = o; }
      }
      if (!next) break;
      e = next.edge; dir = next.dir; from = dir > 0 ? 0 : e.L;
    }
    arm.at = s => {
      const leg = arm.legs.find(l => s <= l.start + l.length + 0.001) || arm.legs[arm.legs.length - 1];
      if (!leg) return { x: arm.x, z: arm.z, dx: arm.dx, dz: arm.dz, r: arm.r };
      const dir = Math.sign(leg.to - leg.from), t = leg.from + dir * (Math.min(arm.length, s) - leg.start), e = leg.edge;
      return { x: e.a[0] + e.dx * t, z: e.a[1] + e.dz * t, dx: e.dx * dir, dz: e.dz * dir, r: e.r };
    };
    delete arm.first;
  }
  for (const j of junctions) for (const a of j.arms) trace(a);
  function onLegs(arm, from, to, field) {
    for (const leg of arm.legs) {
      const lo = Math.max(from, leg.start), hi = Math.min(to, leg.start + leg.length); if (hi <= lo) continue;
      const dir = Math.sign(leg.to - leg.from), x = leg.from + dir * (lo - leg.start), y = leg.from + dir * (hi - leg.start);
      leg.edge[field].push([Math.min(x, y), Math.max(x, y)]);
    }
  }
  for (const j of junctions) {
    if (!j.signal) continue;
    let crossingOwner = false;
    for (const a of j.arms) {
      if (!SIGNAL.has(a.r.hw)) continue;
      const cross = j.midblock ? null : crossingNear(a.x, a.z, a.dx, a.dz);
      if (j.crossing) a.crossing = j.crossing;
      else if (cross && cross.s >= -1) { a.crossing = cross.r; a.crossS = Math.max(0, cross.s); a.stopS = a.crossS + 5; }
      if (j.midblock && !a.claimed) { a.crosswalk = !crossingOwner; crossingOwner = true; }
      onLegs(a, 0, a.stopS, 'cuts');
      if (a.crosswalk !== false) onLegs(a, Math.max(0, a.crossS - 2.5), a.crossS + 2.5, 'crossingCuts');
      if (a.incoming) onLegs(a, a.stopS, a.stopS + 30, 'solid');
    }
  }
  // A paired carriageway's median lies toward its opposite-direction partner.
  // Exclude embedded busways and same-lane overlaps from the pairing search.
  for (const e of edges) {
    if (!e.r.oneway || e.r.hw === 'busway') continue;
    const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2; let best = 25;
    for (const q of nearby(x, z, 25)) {
      if (q.r.id === e.r.id || !q.r.oneway || q.r.hw === 'busway' || (q.r.layer || 0) !== (e.r.layer || 0)) continue;
      if (e.dx * q.dx + e.dz * q.dz > -0.9 || (e.r.name && q.r.name && e.r.name !== q.r.name)) continue;
      const t = (x - q.a[0]) * q.dx + (z - q.a[1]) * q.dz; if (t < 0 || t > q.L) continue;
      const px = q.a[0] + q.dx * t - x, pz = q.a[1] + q.dz * t - z, d = Math.hypot(px, pz);
      const side = px * -e.dz + pz * e.dx;
      if (d < Math.max(3, (e.r.width + q.r.width) * 0.35) || d >= best || Math.abs(side) < d * 0.9) continue;
      best = d; e.medianSide = Math.sign(side);
    }
  }
  // Keep centre/lane/edge paint clear of mapped zebras even at unsignalised
  // crossings. Do this after tracing so a crossing does not sever an approach.
  for (const r of crossings) for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.1) continue;
    for (const e of nearby((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L / 2 + 3)) {
      if (Math.abs((dx * e.dx + dz * e.dz) / L) > 0.55) continue;
      const den = cross2(e.dx, e.dz, dx, dz), px = a[0] - e.a[0], pz = a[1] - e.a[1];
      const s = cross2(px, pz, dx, dz) / den, u = cross2(px, pz, e.dx, e.dz) / den;
      if (u < 0 || u > 1 || s < -2.5 || s > e.L + 2.5) continue;
      e.cuts.push([Math.max(0, s - 2.5), Math.min(e.L, s + 2.5)]);
      e.crossingCuts.push([Math.max(0, s - 2.5), Math.min(e.L, s + 2.5)]);
    }
  }
  for (const nd of osm.nodes) {
    if (nd.k !== 'crossing') continue;
    const candidates = [...nearby(nd.x, nd.z, 3)]; let nearest = null, distance = 3;
    for (const e of candidates) {
      const d = segDist(nd.x, nd.z, e.a, e.b); if (d <= distance) { distance = d; nearest = e; }
    }
    if (!nearest) continue;
    for (const e of candidates) {
      if (Math.abs(e.dx * nearest.dx + e.dz * nearest.dz) < 0.9 || segDist(nd.x, nd.z, e.a, e.b) > distance + 0.1) continue;
      const s = (nd.x - e.a[0]) * e.dx + (nd.z - e.a[1]) * e.dz;
      if (s >= -2.5 && s <= e.L + 2.5) {
        const cut = [Math.max(0, s - 2.5), Math.min(e.L, s + 2.5)];
        e.cuts.push(cut); e.crossingCuts.push(cut);
      }
    }
  }
  for (const e of edges) { e.cuts = merged(e.cuts); e.solid = merged(e.solid); }
  return { edges, byRoad, junctions, crossings, allCarAt };
}
