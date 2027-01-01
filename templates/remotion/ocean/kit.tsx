import React, { useLayoutEffect, useRef } from "react";
import { random } from "remotion";
import { clamp01, mix } from "../math";
import { useCam } from "../Rig";

// Bits for drawn worlds in a Rig, from night1/trieste: hill-shaded ground from above (Ground), drifting marine snow, small standing people (Fig, someone(i)), smooth paths.
export type Pt = [number, number];
export const AMBER = "#F2B33D", PALE = "#F4EFE4", EDGE = "#0E1318";
export const lin = (t: number) => t, out3 = (t: number) => 1 - (1 - t) ** 3;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const lerpC = (a: string, b: string, t: number) => { const p = hex(a), q = hex(b), k = clamp01(t); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join(",")})`; };
const n3 = (v: number) => Number(v.toFixed(3));
export const poly = (p: Pt[], close = true) => "M" + p.map(([x, y]) => `${n3(x)} ${n3(y)}`).join("L") + (close ? "Z" : "");
/** a soft line through all points */
export const smooth = (p: Pt[], close = false) => {
  const n = p.length, at = (i: number) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let s = `M${n3(p[0][0])} ${n3(p[0][1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; s += `C${n3(b[0] + (c[0] - a[0]) / 6)} ${n3(b[1] + (c[1] - a[1]) / 6)} ${n3(c[0] - (d[0] - b[0]) / 6)} ${n3(c[1] - (d[1] - b[1]) / 6)} ${n3(c[0])} ${n3(c[1])}`; }
  return s + (close ? "Z" : "");
};

/** Hill-shaded ground seen from above, painted once per tab. cols: dark to light. ridge 0..1: soft hills or sharp ridges. */
export type Relief = { w: number; h: number; seed: number; size: number; cols: string[]; ridge?: number; relief?: number };
const cache = new Map<string, HTMLCanvasElement>();
const paint = (o: Relief) => {
  const key = JSON.stringify(o), old = cache.get(key); if (old) return old;
  const { w, h, seed, size, ridge = 0, relief = 1 } = o, T = new Float32Array(65536); let s = seed * 9301 + 49297; for (let i = 0; i < T.length; i++) T[i] = (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const at = (x: number, y: number) => T[((x & 255) + (y & 255) * 256) & 65535];
  const noise = (x: number, y: number) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u ** 3 * (u * (u * 6 - 15) + 10); v = v ** 3 * (v * (v * 6 - 15) + 10); return mix(mix(at(a, b), at(a + 1, b), u), mix(at(a, b + 1), at(a + 1, b + 1), u), v); };
  const H = new Float32Array((w + 1) * (h + 1));
  for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) { let v = 0, a = 0.5, q = 1 / size; for (let k = 0; k < 5; k++) { const cs = Math.cos(k * 1.1 + 0.5), sn = Math.sin(k * 1.1 + 0.5), r = noise((x * cs - y * sn) * q + k * 17 + 90, (x * sn + y * cs) * q + k * 31 + 90); v += a * mix(r, 1 - Math.abs(2 * r - 1), ridge); a *= 0.44; q *= 2.05; } H[y * (w + 1) + x] = v; }
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d")!, im = c.createImageData(w, h), C = o.cols.map(hex);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * (w + 1) + x, v = H[i], lit = (v - H[i + 1] + (v - H[i + w + 1])) * -size * 0.55 * relief, t = clamp01((v - 0.2) / 0.62 + lit * 0.5) * (C.length - 1), k = Math.min(C.length - 2, Math.floor(t)), g = 1 + 0.55 * Math.max(-0.8, Math.min(1, lit)) + (at(x * 7, y * 5) - 0.5) * 0.05;
    for (let j = 0; j < 3; j++) im.data[(y * w + x) * 4 + j] = mix(C[k][j], C[k + 1][j], t - k) * g; im.data[(y * w + x) * 4 + 3] = 255;
  }
  c.putImageData(im, 0, 0); cache.set(key, cv); return cv;
};
/** That ground, lying in the world: x, y = its top left corner, ww = its width in world units. */
export const Ground: React.FC<{ look: Relief; x: number; y: number; ww: number; o?: number; dz?: number }> = ({ look, x, y, ww, o = 1, dz = 0 }) => {
  const ref = useRef<HTMLCanvasElement>(null), cam = useCam(), p = cam.at([x, y], dz);
  useLayoutEffect(() => { ref.current?.getContext("2d")!.drawImage(paint(look), 0, 0); }, [look]);
  return <canvas ref={ref} width={look.w} height={look.h} style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${p.x}px,${p.y}px) scale(${(p.s * ww) / look.w})`, opacity: o }} />;
};

/** Marine snow over the whole frame, in three depths; it drifts with the camera. up: pixels a frame the flakes rise (when we sink). k: about how many pixels a world unit is in this act. */
export const Snow: React.FC<{ f: number; n?: number; o?: number; up?: number; color?: string; seed?: string; k?: number }> = ({ f, n = 90, o = 0.6, up = -0.5, color = "#D6ECF5", seed = "sn", k = 1 }) => {
  const cam = useCam(), v = cam.view, wrap = (a: number, m: number) => ((a % m) + m) % m;
  if (o <= 0) return null;
  return <svg width={cam.W} height={cam.H} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>{Array.from({ length: n }, (_, i) => { const d = 0.35 + 0.65 * random(`${seed}d${i}`), z = k, X = wrap(random(`${seed}x${i}`) * 2100 + Math.sin(f / 60 + i) * 26 * d - v.x * d * 0.4 * z, 2100) - 90, Y = wrap(random(`${seed}y${i}`) * 1260 - up * f * d * 1.6 - v.y * d * 0.4 * z, 1260) - 90; return <circle key={i} cx={X.toFixed(1)} cy={Y.toFixed(1)} r={(0.9 + 2.9 * d * d).toFixed(2)} fill={color} opacity={(0.25 + 0.6 * d * random(`${seed}o${i}`)).toFixed(2)} />; })}</svg>;
};

/** Small standing people, 200 units tall like templates' Person, feet at 0,0. */
export type Look = { top: string; legs: string; skin: string; hair: string; long?: boolean; tall?: number; collar?: string };
export const WALSH: Look = { top: "#B79B68", legs: "#A98C5A", skin: "#E3AC86", hair: "#2A1D16", collar: "#8E7446" };
export const PICCARD: Look = { top: "#2C3850", legs: "#59606E", skin: "#E6B592", hair: "#4A3A2C", tall: 1.1, collar: "#E8E4DA" };
export const CAMERON: Look = { top: "#33708F", legs: "#2B5570", skin: "#E7B18D", hair: "#C9CCCE", collar: "#79D04A" };
const TOPS = ["#3F7FA8", "#C8553D", "#4F9A76", "#D59A3A", "#7D6BB0", "#5A6C86", "#B7486B", "#3D8D93"], SKINS = ["#E9B894", "#C98A62", "#8A5A3C", "#F0C6A6", "#B27650"], HAIRS = ["#2A1D16", "#6A4327", "#B98A4A", "#8F959A", "#1B1715"];
export const someone = (i: number): Look => ({ top: TOPS[Math.floor(random(`t${i}`) * 8)], legs: ["#2E3A55", "#3B3F48", "#54483C"][i % 3], skin: SKINS[Math.floor(random(`s${i}`) * 5)], hair: HAIRS[Math.floor(random(`h${i}`) * 5)], long: random(`l${i}`) > 0.72, tall: 0.94 + 0.13 * random(`ta${i}`) });
export const Fig: React.FC<{ x: number; y: number; h: number; look: Look; sway?: number; arm?: number; flip?: boolean }> = ({ x, y, h, look: L, sway = 0, arm = 0, flip }) => {
  const k = (h * (L.tall ?? 1)) / 200, a = 7 + sway * 3;
  const limb = (sx: number, r: number, r2: number) => <g transform={`translate(${sx} -142) rotate(${r})`} strokeLinecap="round" fill="none"><path d="M0 2V30" stroke={L.top} strokeWidth={13} /><g transform={`translate(0 30) rotate(${r2})`}><path d="M0 0V24" stroke={L.top} strokeWidth={11.5} /><circle cy={30} r={6} fill={L.skin} /></g></g>;
  return <g transform={`translate(${n3(x)} ${n3(y)}) scale(${n3(flip ? -k : k)} ${n3(k)})`}>
    <path d="M-14 -92L-13 -6H-2L0 -78L3 -6H14L15 -92Z" fill={L.legs} /><path d="M-15 -7H-2V0H-19Q-19 -6 -15 -7ZM3 -7H15Q21 -6 21 0H3Z" fill="#171B26" />
    {limb(17, -a - arm, -4 - arm * 0.5)}
    <path d="M-20 -143Q0 -155 20 -143L17 -86Q0 -80 -17 -86Z" fill={L.top} /><path d="M6 -150Q14 -148 20 -143L17 -86Q11 -83.5 5 -83Z" fill="#000" opacity={0.16} />{L.collar ? <path d="M-9 -149L0 -138L9 -149L6 -152H-6Z" fill={L.collar} /> : null}
    {limb(-17, a, 4)}
    <g transform={`rotate(${n3(sway * 2)} 0 -150)`}>{L.long ? <path d="M-17 -178Q-22 -148 -16 -140H16Q22 -148 17 -178Z" fill={L.hair} /> : null}<rect x={-5} y={-159} width={10} height={14} fill={L.skin} /><ellipse cy={-174} rx={15} ry={17.5} fill={L.skin} /><path d="M-16 -172Q-18 -195 1 -195Q19 -194 16 -172Q13 -182 6 -184Q-8 -183 -12 -181Q-14 -178 -16 -172Z" fill={L.hair} /><circle cx={-5} cy={-173} r={1.9} fill="#171B26" /><circle cx={6} cy={-173} r={1.9} fill="#171B26" /><path d="M-4 -164Q1 -161 6 -164" stroke="#171B26" strokeWidth={1.6} fill="none" strokeLinecap="round" /></g>
  </g>;
};

/** soft round light */
export const Glow: React.FC<{ id: string; x: number; y: number; r: number; c?: string; o?: number; ry?: number }> = ({ id, x, y, r, c = "#FFE2A0", o = 0.8, ry }) => o <= 0.005 ? null : <><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.4" stopColor={c} stopOpacity={o * 0.42} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient><ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} /></>;
export const Everest: React.FC<{ h: number; w?: number }> = ({ h, w = 0.56 }) => (
  <g transform={`scale(${(h * w) / 100} ${h / 100})`}>
    <path d="M -50 0 L -41 -16 L -36 -15 L -26 -39 L -21 -37 L -11 -72 L -7 -70 L 0 -100 L 6 -82 L 10 -84 L 19 -55 L 24 -56 L 33 -29 L 38 -30 L 50 0 z" fill="#7C8FA8" />
    <path d="M 0 -100 L 6 -82 L 10 -84 L 19 -55 L 24 -56 L 33 -29 L 38 -30 L 50 0 L 14 0 L 6 -28 L 12 -44 L -1 -70 z" fill="#4C5F7C" />
    <path d="M -11 -72 L -7 -70 L 0 -100 L 6 -82 L 10 -84 L 16 -64 L 9 -69 L 6 -56 L 0 -67 L -5 -53 L -9 -62 L -17 -50 z" fill="#FFFFFF" /><path d="M -36 -15 L -26 -39 L -24 -26 L -30 -8 z M -17 -34 L -12 -50 L -9 -30 L -15 -10 z" fill="#C5D0DE" opacity={0.7} />
  </g>
);
