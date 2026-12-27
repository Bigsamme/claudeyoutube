/** Solar geometry (declination by Spencer's series). All angles in degrees, times in local solar hours. */
const D = Math.PI / 180;
export const declination = (day: number) => {
  const g = (2 * Math.PI * day) / 365;
  return (0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)) / D;
};
export const altitude = (lat: number, dec: number, hour: number) =>
  Math.asin(Math.sin(lat * D) * Math.sin(dec * D) + Math.cos(lat * D) * Math.cos(dec * D) * Math.cos((hour - 12) * 15 * D)) / D;
/** Hours between sunrise and sunset, with the usual 0.833 degree refraction and disc correction. */
export const dayLength = (lat: number, day: number) => {
  const dec = declination(day) * D;
  const c = (Math.sin(-0.833 * D) - Math.sin(lat * D) * Math.sin(dec)) / (Math.cos(lat * D) * Math.cos(dec));
  return c <= -1 ? 24 : c >= 1 ? 0 : (2 * Math.acos(c)) / D / 15;
};
export const hm = (h: number) => {
  const m = Math.round(h * 60);
  return [Math.floor(m / 60), String(m % 60).padStart(2, "0")] as const;
};
