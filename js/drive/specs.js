// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/vehicles/specs.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Handling numbers for the drivable car. Only the saloon's handling is carried over. The body it drives is the
// procedural car of js/cars/ (the source's lofted bodies) drawn through js/fleet.js; size and axle spacing come
// from that body (vehicleSize, vehicleContacts), so the physics, its collision circles and the picture describe
// the same car: L, W, H in metres, wb = wheelbase, wr = wheel radius, mass in kg.
import { vehicleContacts, vehicleSize } from '../fleet.js';

const SEDAN = { style: 'sedan', mass: 1550, wr: 0.335 };
// Yaw inertia as tuned in phase 1 (a 4.7 x 1.85 m saloon). L below is the length over the bumpers of the body
// drawn now, for the collision circles; its bulging bumpers and the padding that centres them on the axles add
// no mass, and the inertia of that length would make the car turn in slower and kill the handbrake slide
// (body slip 24° -> 9° in tests/drive.mjs).
const IZZ = SEDAN.mass * (4.7 * 4.7 + 1.85 * 1.85) / 12 * 1.05;

// kind: a fleet kind of js/fleet.js ('car', 'suv', 'hatch', 'taxi', ...)
export function driveSpec(kind = 'car') {
  const [W, H, L] = vehicleSize(kind), [halfTrack, halfWheelbase] = vehicleContacts(kind);
  return { ...SEDAN, izz: L > 6 ? IZZ * (L / 4.7) ** 2 : IZZ, type: kind, L, W, H, wb: 2 * halfWheelbase, track: 2 * halfTrack };
}
