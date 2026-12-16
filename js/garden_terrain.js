// Outdoor vertical reference for the already stacked terminal geometry.
// The city DEM includes upper street/deck returns. Authored parking storeys
// have their own height above 1F, so they need the lower frame underneath.
// All survey heights below refer to Seoul OA-22241 N3P_F002 (2023/2025).
import { terminalSurveyHeight } from './banpo_dem.js';
export { terminalSurveyHeight };
import { gardenForkProfile } from './garden_fork.js';

const clamp = n => Math.max(0,Math.min(1,n));
const mix = (a,b,t) => a+(b-a)*t;
function blend(start,end,x) {
  const t=clamp((x-start)/(end-start));
  return t*t*(3-2*t);
}
// Constant main grade, with a parabolic transition to level at each end.
function gradedRise(t,shoulder) {
  const rise=t<shoulder?t*t/(2*shoulder):
    t>1-shoulder?1-shoulder-(1-t)*(1-t)/(2*shoulder):t-shoulder/2;
  return rise/(1-shoulder);
}

// Nine short granite risers in the rear walk photos. Keep the top landing
// and the last pair of 5 m terrain rows tied to the same estimate.
export const familleWalkRise = 9 * .17;
export function gardenReference(x,z,ground) {
  const s=.89563*(x-71.26)-.4448*(z-143.25);
  const v=.4448*(x-71.26)+.89563*(z-143.25);
  // Keep the public arterial on its survey surface. The upper collector
  // turns around the end of the garage; its parallel slip rejoins the street.
  const outside=mix(52.5,27,blend(372,415,s));
  const northEdge=mix(-153,-119,blend(20,115,s));
  // At the western T beside the Starbucks dome, the collector, the hotel
  // ramp foot and the street beyond share the uncovered survey surface.
  // Keep the lower 1F reference under the occupied building and bus aisle.
  const westStreet=(1-blend(-89,-65,s))*blend(37,46,v);
  const weight=blend(-139,-95,s)*(1-blend(425,454,s))*
    blend(northEdge,northEdge+19,v)*(1-blend(outside,outside+6.5,v))*(1-westStreet);

  // Model height of the upper finished surface above authored 1F. This
  // locates the bases of separately modelled buildings, not the DEM itself.
  const hotelBase=19.08-11.5;
  const westGarageBase=19.55-12.6;
  const eastGarageBase=19.09-9.3;
  const west=mix(hotelBase,westGarageBase,blend(-28,30,s));
  const garageBase=mix(west,eastGarageBase,clamp((s-207.5)/(291.6-207.5)));
  // On the uncovered bus side, use nearby low spots (10.93 and 10.40).
  // The 18.22 m point above that aisle belongs to the blue-girder bridge.
  const low=mix(10.93,10.40,blend(20,285,s));
  const northFoot=mix(-39,-14,blend(-22,25,s));
  const originalEdge=blend(northFoot,northFoot+13,v);
  // The marked bays, the parallel through-aisle and the garage threshold
  // share the same 1F apron in street view. A 13 m interpolation across
  // these bays pitched parked cars into the facade. The 10.40 m F002 spot
  // is in the open bus yard at (s286.5,v-110.9), not beside the garage.
  // Carry the garage floor through the parking row and distribute the tie
  // to the survey across the yard. Ease out before the western survey spots
  // and the eastern junction; the upper street still uses its own datum.
  const westernTie=gradedRise(clamp((s-20)/138),.12);
  const apron=westernTie*(1-blend(288,321,s));
  const foundation=mix(low,garageBase,mix(originalEdge,blend(-107,-40,v),apron));
  let reference=mix(ground,foundation-terminalSurveyHeight,weight);

  // Exits 2 and 7 open onto a shared forecourt. The generic garage
  // transition used to fold both wells across the full bus yard difference.
  // Absorb the remainder up the yard. The single 115–120 grid cell sits
  // *under* the landing and flight, not on the pavement between exits.
  if (x>5 && x<115 && z>60 && z<155) {
    const side=blend(5,30,x)*(1-blend(65,115,x));
    const landing=hotelBase+familleWalkRise*(1-blend(115,120,z));
    const level=mix(low,landing,blend(60,115,z));
    reference=mix(reference,level-terminalSurveyHeight,side*(1-blend(140,155,z)));
  }

  // The roof and approach road sit above Famille's covered street. The two
  // public halls meet on the east hall datum. Keep that lower reference inside
  // the building footprint so the separate street and cycleway retain theirs.
  if (x>=-170 && x<=34 && z>=126 && z<=240) {
    const norm=Math.hypot(.3639,.9315), ax=.3639/norm, az=.9315/norm;
    const along=(x+135.7)*ax+(z-9.9)*az, across=(x+135.7)*az-(z-9.9)*ax;
    // Taper the corners at the two exterior service lanes. The long shop
    // fronts and their fittings share the same base as the pedestrian aisle.
    const wide=blend(-96,-81,across)*(1-blend(18,34,across));
    // The west wall stands at across -98.6 and is drawn plumb on the floor datum.
    // A 5 m node is lowered only when every triangle around it lies inside that
    // wall, so the surveyed pavement meets the wall in one line instead of
    // leaning a faceted bank on it. The gallery keeps its level floor out to
    // the west door (along 187..195), where the lowered nodes reach the wall.
    // Past along 197 the cycleway nodes outside the south-west corner stay on
    // the survey above the roof deck, so the two corner nodes keep the earlier
    // 5 m taper there; lifting them would lay more ground over the roof corner.
    const corner=along>197;
    const westLimit=corner?-102+8*blend(196,204,along):
      -92.5-4.5*blend(186,187,along)*(1-blend(195,196,along));
    const wing=blend(161,165,along)*(1-blend(197+11*wide,200+15*wide,along))*
      blend(westLimit,westLimit+(corner?5:.5),across)*(1-blend(75,85,across));
    const entrance=blend(133,148,along)*(1-blend(190,200,along))*
      blend(6,16,across)*(1-blend(28,38,across));
    // The round atrium and its short glazed link are part of the same 1F.
    const curve=blend(214,219,along)*(1-blend(223,226,along));
    // The 16.8 m pavilion rim needs level nodes out to 22.03 m. Stop there, so
    // the lot and footway 1481658411 beside it keep their surveyed grade.
    // The north-east side (exterior stair and brick retaining wall) keeps the
    // earlier 22..25 m taper, which those are built on.
    const stairSide=across>20&&along<214;
    const atrium=(1-blend(stairSide?22:22.1,stairSide?25:22.4,Math.hypot(x+47.05,z-214.45)))*
      (1-blend(26+3*curve,29+1.2*curve,across));
    const link=blend(188,196,along)*(1-blend(221,228,along))*
      blend(0,6,across)*(1-blend(20,26,across));
    // The survey records the 2F garden deck (along 202.6..210.25, across
    // 19..38.45) as ground. Its lane below stays on the same 1F datum. Stop
    // before the nodes of service road 593858532, which keep their grade.
    const gallery=blend(198,202.6,along)*(1-blend(210.25,212.5,along))*
      blend(19,23,across)*(1-blend(38.45,41.5,across));
    reference=mix(reference,hotelBase-terminalSurveyHeight,Math.max(wing,entrance,atrium,link,gallery));
    // Pavement kept inside the west wall stays under the roof deck (9 m above 1F).
    if (across>-99.5 && across<-80 && along>169 && along<204.2)
      reference=Math.min(reference,hotelBase-terminalSurveyHeight+8.6);
  }
  if (x<394 || x>495 || z< -82 || z>65) return reference;

  // The same cell can contain the hotel lane and the outer slip to the
  // arterial. Give both ribbons a continuous bed below their finished
  // surfaces, including the refuge. Otherwise a raw city DEM triangle
  // cuts diagonally up through the asphalt and zebra at the split.
  const fork=gardenForkProfile(x,z);
  const publicSide=fork.offset<0;
  const feather=1-blend(publicSide?12:9,22,fork.distance);
  const weightAtRoad=feather*blend(1,18,fork.station);

  // The upper tip merges flush into the public road. Adopt its ground
  // instead of extending the recessed island across that road.
  const clearance=mix(.55,.045,blend(16.6,17.67,fork.height));
  const bed=fork.height-terminalSurveyHeight-clearance;
  // Keep the low garage side below both rising lanes. Bring the island
  // to the outer kerb datum and feather into the uncovered public side.
  const finished=publicSide ? Math.min(ground,bed) : mix(Math.min(bed,reference),bed,
    1-blend(3,11,fork.distance));
  const island=mix(reference,finished,weightAtRoad);

  // Jamwon-ro, OSM 218681382, shares the low junction before it climbs
  // to the arterial. The centreline and markings need the same grade
  // across the carriageway. Join the existing surveyed road at its crest.
  const dx=20.04,dz=58.05,length=Math.hypot(dx,dz);
  const along=((x-452.44)*dx+(z+45.81)*dz)/length;
  const across=((x-452.44)*dz-(z+45.81)*dx)/length;
  const streetWeight=blend(-22,-8,along)*(1-blend(length-5,length+8,along))*
    (1-blend(7.6,15.5,Math.abs(across)));
  if (!streetWeight) return island;
  const street=mix(10.16,16.64,gradedRise(clamp((along-4)/(length-4)),.09))-terminalSurveyHeight;
  return mix(island,street,streetWeight);
}
