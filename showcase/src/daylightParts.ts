/** Paper, ink, months, and the colour of the sky for a sun altitude in degrees. */
export const PAPER = "#F7ECD8";
export const INK = "#1A2350";
const STOPS: [number, number[]][] = [[-24, [23, 31, 78]], [-18, [30, 41, 98]], [-12, [58, 62, 138]], [-6, [138, 84, 158]], [-1.2, [236, 98, 104]], [1, [255, 146, 82]], [9, [255, 188, 84]], [24, [255, 217, 112]], [50, [255, 240, 176]], [90, [255, 250, 226]]];
export const sky = (a: number) => {
  let i = 0;
  while (i < STOPS.length - 2 && a > STOPS[i + 1][0]) i++;
  const [[a0, c0], [a1, c1]] = [STOPS[i], STOPS[i + 1]];
  const t = Math.max(0, Math.min(1, (a - a0) / (a1 - a0)));
  return c0.map((v, k) => v + (c1[k] - v) * t);
};
export const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
export const STARTS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
