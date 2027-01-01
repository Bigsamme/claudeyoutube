import { cross, crossSpheres, crossThree, lonLat, satAt, unit, V3 } from "../../kit/geo";
import { PAPER } from "../../kit/palettes";

/** The one trilateration set-up used all through the film: phone in New York, four satellites, true GPS orbit and ranges (km). */
export const LON = -74;
export const LAT = 40.7;
export const PHONE = lonLat(LON, LAT);
export const RANGE = [21000, 23000, 22000, 24000];
export const AZ = [265, 40, 150, 225];
export const SATS = AZ.map((a, i) => satAt(PHONE, a, RANGE[i]));
/** One colour per satellite, its line and its sphere. The fourth is plum, which reads 6:1 on PAPER. */
export const COL = [PAPER.blue, PAPER.amber, PAPER.green, "#7A3A86"];

export const UP = unit(PHONE);
export const EAST = unit(cross([0, 0, 1], UP));
export const NORTH = cross(UP, EAST);
export const CIRCLE = crossSpheres(SATS[0], RANGE[0], SATS[1], RANGE[1])!;
/** The far crossing point of spheres 1, 2 and 3, out in space. The near one is PHONE. */
export const FAR: V3 = crossThree([0, 1, 2].map((i): [V3, number] => [SATS[i], RANGE[i]]) as [V3, number][])![1];
