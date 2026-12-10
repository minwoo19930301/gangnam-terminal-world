// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/vehicles/specs.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Handling numbers for the drivable car. Only the saloon type is carried over; the body shape fields of
// the source (its procedural car bodies) are not needed, because the car is drawn with this repo's own
// Blender fleet meshes (js/fleet.js). Size and axle spacing come from that mesh, so the physics and the
// picture describe the same car: L, W, H in metres, wb = wheelbase, wr = wheel radius, mass in kg.
import { vehicleContacts, vehicleSize } from '../fleet.js';

const SEDAN = { style: 'sedan', mass: 1550, wr: 0.335 };

// kind: a key of assets/models/fleet/meshes.js ('car', 'taxi', ...)
export function driveSpec(kind = 'car') {
  const [W, H, L] = vehicleSize(kind), [halfTrack, halfWheelbase] = vehicleContacts(kind);
  return { ...SEDAN, type: kind, L, W, H, wb: 2 * halfWheelbase, track: 2 * halfTrack };
}
