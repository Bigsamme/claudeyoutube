import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { mix, ramp } from "../../../templates/remotion/math";
import { Layer, Rig, useCam } from "../../../templates/remotion/Rig";
import { Level, Marks, Ruler } from "../../../templates/remotion/Scale";
import { lerpC } from "../../../templates/remotion/shorts/scene";
import type { World } from "../../../templates/remotion/storyboard";
import { AMBER, cx, Label, lin, Miner, RigDraw, stand, WHO } from "./kit";

// The crater in cross-section, metres, y down, surface at 0: 61 m (200 ft) deep, the canal comes in from the left, the mine's shaft stands on the right shore.
const DEEP = 61, FT = 0.3048;
export const CRATER = { lake_shore: { x: -84, y: 4, z: 22 }, tall_waterfall: { x: -47, y: 24, z: 14.5 }, popped_barges: { x: -14, y: 6, z: 15.2 }, mine_crew: { x: 122.6, y: -8.6, z: 88 }, old_lake_line: { x: 6, y: 8, z: 17 }, deep_lake: { x: 2, y: 25, z: 17.6 }, sinking_rig: { x: 0, y: 25.4, z: 20 } } satisfies World;
const WALL_L = "-74 -3.5L-73.4 -9L-72 -14L-71.6 -22L-70.2 -30L-70 -41L-69 -52L-69 -61".replace(/ -/g, " "), WALL_R = "68 61L69 50L69.4 41L70.6 32L71 22L73 11L76 -1";

const Land: React.FC = () => {
  const bits = useMemo(() => Array.from({ length: 900 }, (_, i) => { const l = random(`q${i}`) > 0.5, x = l ? -74 - 90 * random(`x${i}`) ** 1.4 : 76 + 110 * random(`x${i}`) ** 1.3, y = 6 + 90 * random(`y${i}`), s = 0.3 + 1.1 * random(`s${i}`) ** 2; return { k: i % 3, d: `M${x.toFixed(1)} ${y.toFixed(1)}l${s.toFixed(2)} ${(0.3 * s).toFixed(2)}l${(-0.6 * s).toFixed(2)} ${(0.5 * s).toFixed(2)}Z` }; }), []);
  const bed = `M-400 3.5H-74L${WALL_L}H68L${WALL_R}L84 -2.2L400 -3.4V400H-400Z`, lay = [5.5, 11, 18, 26, 35, 45, 57, 70];
  return <>
    <defs><linearGradient id="bw" x1="0" y1="0" x2="0" y2="61" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8F6A44" /><stop offset="0.5" stopColor="#5B4230" /><stop offset="1" stopColor="#2E241F" /></linearGradient><linearGradient id="cg" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8A6238" /><stop offset="0.25" stopColor="#6A4C34" /><stop offset="0.6" stopColor="#4C4A50" /><stop offset="1" stopColor="#2C3340" /></linearGradient><clipPath id="cc"><path d={bed} /></clipPath></defs>
    <path d={`M-74 2.5Q-20 -.6 76 -1L${WALL_R.split("L").reverse().join("L")}H-69L${WALL_L.split("L").reverse().join("L")}Z`} fill="url(#bw)" />{Array.from({ length: 46 }, (_, i) => { const x = -71 + i * 3.1, y = 3 + 7 * random(`gy${i}`); return <path key={i} d={`M${x} ${y}q${2 * random(`ga${i}`) - 1} ${20 + 20 * random(`gb${i}`)} ${3 * random(`gc${i}`) - 1.5} ${44 + 12 * random(`gd${i}`)}`} stroke={i % 3 ? "#2B1D14" : "#9A7248"} strokeWidth={0.35 + 1.1 * random(`ge${i}`)} opacity={0.45} fill="none" strokeLinecap="round" />; })}{[9, 17, 27, 39].map((y, i) => <path key={y} d={`M-72 ${y}Q0 ${y - 5 + i} 74 ${y - 2}`} stroke={["#A37A48", "#3A291D", "#7E6444", "#2A211C"][i]} strokeWidth={1.3} opacity={0.5} fill="none" />)}
    <path d={bed} fill="url(#cg)" /><g clipPath="url(#cc)">{lay.map((y, i) => <path key={y} d={`M-400 ${y}Q-160 ${y + 4} -60 ${y + 1}T90 ${y - 2}T400 ${y + 3}v${2 + (i % 3) * 1.6}Q150 ${y + 7} 60 ${y + 3}T-400 ${y + 5}Z`} fill={["#A37A48", "#4E3B2C", "#8A7556", "#3B3A40"][i % 4]} opacity={0.55} />)}{[0, 1, 2].map((k) => <path key={k} d={bits.filter((b) => b.k === k).map((b) => b.d).join("")} fill={["#C9A97A", "#241D1A", "#8E8579"][k]} opacity={0.55} />)}</g>
    <path d={`M-74 3.5L${WALL_L}H68L${WALL_R}`} fill="none" stroke="#2A1D14" strokeWidth={0.5} /><path d="M-400 3.5H-74" stroke="#2A1D14" strokeWidth={0.3} /><path d="M77 -1.2L84 -2.4Q200 -2.8 400 -3.6" stroke="#6F7F3C" strokeWidth={0.9} fill="none" strokeLinecap="round" />{Array.from({ length: 260 }, (_, i) => <path key={i} d={`M${(80 + i * 0.42).toFixed(2)} -2.3l${(random(`gr${i}`) - 0.5).toFixed(2)} ${(-0.25 - 0.5 * random(`gs${i}`)).toFixed(2)}`} stroke={i % 2 ? "#8C9A48" : "#5B6B30"} strokeWidth={0.09} />)}
  </>;
};
const Tree: React.FC<{ x: number; h: number; s: string; y?: number }> = ({ x, h, s, y = -2.6 }) => <g transform={`translate(${x} ${y})`}><path d={`M-.8 .6Q-.3 -1 -.25 ${-h * 0.5}H.25Q.3 -1 .8 .6Z`} fill="#4E3A2A" />{Array.from({ length: 12 }, (_, i) => { const u = i / 11, w = (1 - u) ** 0.7 * h * 0.24 + 0.8; return <ellipse key={i} cx={(random(`${s}a${i}`) - 0.5) * w * 1.5} cy={-h * (0.36 + 0.62 * u)} rx={w * 0.72} ry={w * 0.42} fill={["#4E6332", "#63713A", "#8A6A30", "#3D5230"][(i + Math.floor(random(s) * 4)) % 4]} />; })}</g>;
/** the canal pours over the edge: water that bends over the lip, falls in streaks and bursts into mist */
const Pour: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const P = (u: number, k: number): [number, number] => [-74 + 2 + (5 + 8 * k) * Math.sqrt(u) + 1.5 * u, 0.4 + 2.6 * (1 - k) + (50.5 - 0.4 - 2.6 * (1 - k)) * u], line = (k: number, a: number, b: number) => Array.from({ length: 9 }, (_, i) => { const [x, y] = P(Math.max(0, Math.min(1, a + ((b - a) * i) / 8)), k); return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`; }).join("");
  return <g opacity={o}>
    <path d={`M-400 3.6V${0.1 + 0.1 * Math.sin(f / 4)}H-73Q-71.5 .1 -70 .9L-71 3.6Z`} fill="#5F8792" /><path d="M-400 .1H-73" stroke="#E8F1EE" strokeWidth={0.28} />{Array.from({ length: 50 }, (_, i) => { const x = -130 + ((random(`hx${i}`) * 56 + f * 0.55) % 56); return <path key={i} d={`M${x.toFixed(2)} ${(0.6 + 2.5 * random(`hy${i}`)).toFixed(2)}h${(1 + 2 * random(`hl${i}`)).toFixed(2)}`} stroke="#DDECEC" strokeWidth={0.2} opacity={0.7} strokeLinecap="round" />; })}
    <path d={`${line(0, 0, 1)}${line(1, 0, 1).replace(/[ML]/g, "~").split("~").filter(Boolean).reverse().map((q) => `L${q}`).join("")}Z`} fill="#7FA4AC" opacity={0.94} />
    {Array.from({ length: 150 }, (_, i) => { const k = random(`pk${i}`), u = (random(`pu${i}`) + f / (38 + 16 * random(`pv${i}`))) % 1, a = u * u, b = Math.min(1, (u + 0.1 + 0.12 * random(`pl${i}`)) ** 2); return <path key={i} d={line(k, a, b)} stroke={["#FFFFFF", "#D5E6E8", "#4F7680"][i % 3]} strokeWidth={0.25 + 0.55 * random(`pw${i}`)} opacity={0.7} fill="none" strokeLinecap="round" />; })}
    <path d={`M-71 61V50.6${Array.from({ length: 72 }, (_, i) => `L${-71 + i * 2} ${(50.6 + (0.25 + 1.6 * Math.exp(-i / 7)) * Math.sin(i * 1.1 - f / 2.6)).toFixed(2)}`).join("")}L72 61Z`} fill="#58706A" stroke="#DCE9E4" strokeWidth={0.28} />
    {Array.from({ length: 46 }, (_, i) => { const u = (random(`mu${i}`) + f / 46) % 1, x = -62 + (random(`mx${i}`) - 0.45) * 24 * (0.5 + u); return <circle key={i} cx={x} cy={51 - 15 * u * random(`my${i}`)} r={1 + 3.2 * u} fill="#F2F7F6" opacity={0.34 * Math.sin(u * 3.14)} />; })}
  </g>;
};
const Barge: React.FC<{ k: number }> = ({ k }) => <g><path d="M-4.4 -2.4H4.4L3.9 .6Q0 1.1 -3.9 .6Z" fill={["#B4502C", "#2F5A96", "#3A4048"][k % 3]} stroke="#1A1512" strokeWidth={0.16} /><rect x={-4.6} y={-2.8} width={9.2} height={0.55} fill="#F2EFE6" /><path d="M-3.6 -2.8V-4.5H3.6V-2.8Z" fill={["#CDBE9C", "#F0B02A", "#9AA3AC"][k % 3]} stroke="#1A1512" strokeWidth={0.12} /><path d="M-1.2 -4.5V-2.8M1.2 -4.5V-2.8" stroke="#1A1512" strokeWidth={0.1} opacity={0.5} /></g>;
const SX = 122;
const Headframe: React.FC<{ f: number; open: number }> = ({ f, open }) => <g transform={`translate(${SX} -2.6)`}>
  <path d="M9 0L2.4 -27M-5 0L-2.4 -27M-4.6 -4H8M-4 -10H6.5M-3.3 -17H4.8M-4.6 -4L6.5 -10L-3.3 -17L2.4 -27M8 -4L-4 -10L4.8 -17L-2.4 -27" stroke="#3C434D" strokeWidth={0.55} fill="none" strokeLinecap="round" /><rect x={-3.2} y={-28} width={6.4} height={1.2} fill="#F0B02A" /><g transform="translate(0 -29.6)"><circle r={2.2} fill="none" stroke="#2C323A" strokeWidth={0.5} />{[0, 60, 120].map((a) => <path key={a} d="M-2.2 0H2.2" transform={`rotate(${a + f * 3})`} stroke="#2C323A" strokeWidth={0.3} />)}</g>
  <rect x={-2.6} y={-5.4} width={5.2} height={5.4} fill="#2A2E36" /><rect x={-2.2} y={-5} width={4.4} height={5} fill="#FFDB8E" /><rect x={-2.2} y={-5} width={2.2 * (1 - open)} height={5} fill="#7C8692" /><rect x={2.2 * open} y={-5} width={2.2 * (1 - open)} height={5} fill="#7C8692" /><path d="M0 -5.4V-27" stroke="#20252C" strokeWidth={0.14} />
</g>;

const Scene: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("crater"), fill = ramp(f, c("days") - 6, c("nine") + 2), pop = c("popped") - 9, salty = ramp(f, c("never"), c("salty") + 8), lev = mix(50.5, 0, fill), who = c("every");
  const top = lerpC("#A9783F", "#3E9C9A", salty), low = lerpC("#4A2F1B", "#0B3A4A", salty);
  return <>
    {fill > 0 ? <>
      <defs><linearGradient id="cw" x1="0" y1={lev} x2="0" y2="62" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient><clipPath id="bowl"><path d={`M-400 -1H78L76 -1L${WALL_R.split("L").reverse().join("L")}H-69L${WALL_L.split("L").reverse().join("L")}V3.5H-400Z`} /></clipPath></defs>
      <g clipPath="url(#bowl)"><path d={`M-400 90V${Math.max(0.0, lev - 0.4)}${Array.from({ length: 150 }, (_, i) => { const x = -110 + i * 1.28; return `L${x.toFixed(1)} ${(lev + (0.22 + 1.1 * fill * (1 - ramp(f, pop + 30, pop + 80))) * Math.sin(x * 0.5 + f / 5) * 0.6).toFixed(2)}`; }).join("")}L90 ${lev}V90Z`} fill="url(#cw)" opacity={0.97} />
        {Array.from({ length: 80 }, (_, i) => { const x = -66 + 132 * random(`wx${i}`), y = 4 + 55 * random(`wy${i}`), u = (random(`wu${i}`) + f / 70) % 1; return y < lev + 2 ? null : <circle key={i} cx={x + Math.sin(f / 20 + i)} cy={y - 6 * u} r={0.16 + 0.35 * random(`wr${i}`)} fill="#E9F3EE" opacity={0.35 * Math.sin(u * 3.14)} />; })}
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-60 + i * 20} -1l${9} 0l${-16} 62h-9Z`} fill="#FFFFFF" opacity={0.05 * fill} />)}</g>
      {[-52, 40].map((x, i) => <g key={x} opacity={fill * 0.85} transform={`translate(${x} ${DEEP - 1.2}) rotate(${i ? -24 : 160})`}><Barge k={i + 2} /></g>)}
      {Array.from({ length: 9 }, (_, i) => { const t0 = pop - 22 + [0, 5, 2, 9, 4, 12, 7, 15, 10][i], t = (f - t0) / 30, x0 = -44.5 + i * 7.7, x = x0 + Math.sign(i - 4.2) * 46 * ramp(f, c("turned"), c("two hundred")), rise = 1.28; if (t < 0) return null; const y = t < rise ? mix(57, 0, (t / rise) ** 2) : -Math.max(0, 7.5 * Math.sin(Math.min(Math.PI, (t - rise) * 4.6))) * (t - rise < 0.683 ? 1 : 0) + 0.45 * Math.sin(t * 5 + i) * Math.exp(-Math.max(0, t - rise - 0.75)) + 0.2 * Math.sin(f / 9 + i); const a = (random(`ba${i}`) - 0.5) * 60 * Math.exp(-Math.max(0, t - rise) * 2.2) + 3 * Math.sin(f / 11 + i);
        return <g key={i}>{t > rise && t < rise + 0.9 ? Array.from({ length: 12 }, (_, j) => { const u = t - rise, vx = (random(`sp${i},${j}`) - 0.5) * 22, vy = 9 + 13 * random(`sq${i},${j}`); return <circle key={j} cx={x + vx * u} cy={-vy * u + 17 * u * u} r={0.3 + 0.5 * random(`sr${i},${j}`)} fill="#F3E4C8" opacity={1 - u / 0.9} />; }) : null}{t < rise ? Array.from({ length: 6 }, (_, j) => <circle key={j} cx={x + (random(`bu${i},${j}`) - 0.5) * 6} cy={y + 4 + j * 2.4} r={0.5 + 0.4 * random(`bv${i},${j}`)} fill="#F3E4C8" opacity={0.6} />) : null}<g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)}) scale(.8)`}><Barge k={i} /></g></g>; })}
      <path d={`M-400 ${lev}H-76`} stroke="#F3DDB4" strokeWidth={0.2} opacity={fill} />
    </> : null}
    {/* the shore with the mine */}
    {[86, 94, 101, 141, 149, 158, 168, 177].map((x, i) => <Tree key={x} x={x} h={15 + 7 * random(`th${i}`)} s={`t${i}`} />)}<Headframe f={f} open={ramp(f, c("people") - 4, c("mine") + 4)} />
    {Array.from({ length: 13 }, (_, i) => { const t0 = c("people") + 2 + i * 2.2, u = ramp(f, t0, t0 + 20), x1 = SX + (i - 6) * 0.92 + 0.2 * Math.sin(i * 5), x = mix(SX, x1, u), cheer = ramp(f, who - 2 + (i % 4) * 2, who + 9 + (i % 4) * 2); return u <= 0 ? null : <Miner key={i} who={WHO[(i * 2) % 3]} pose={{ ...stand(x, -2.6 + (i % 2) * 0.35, i < 6 ? -1 : 1, 0), ...(cheer > 0 ? { hands: [[x - 0.34, mix(-3.45, -4.55 - 0.1 * Math.sin(f / 3 + i), cheer)], [x + 0.34, mix(-3.45, -4.6 + 0.1 * Math.sin(f / 3 + i), cheer)]], elbows: [-1, 1] as [number, number] } : {}) }} lamp={0} blink={(f + i * 11) % 60 > 56} />; })}
  </>;
};
const Sky: React.FC = () => <><defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="-120" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#F7D49A" /><stop offset="0.2" stopColor="#EBB98C" /><stop offset="0.5" stopColor="#9DB0C4" /><stop offset="1" stopColor="#4C7AA6" /></linearGradient></defs><rect x={-700} y={-400} width={1400} height={420} fill="url(#csky)" /></>;
const Back: React.FC = () => <>{Array.from({ length: 11 }, (_, i) => <ellipse key={i} cx={-220 + 52 * i} cy={-36 - 22 * random(`cl${i}`)} rx={20 + 18 * random(`cm${i}`)} ry={2.2 + 2 * random(`cn${i}`)} fill="#FFF1D8" opacity={0.55} />)}{[0, 1].map((k) => <path key={k} d={`M-330 9${Array.from({ length: 300 }, (_, i) => { const h = 2.2 + 3.6 * random(`fr${k}${i}`), x = -330 + i * 2.2; return `L${x.toFixed(1)} ${(-h * 0.5 - k * -1.4 - 1.5).toFixed(1)}q1.1 ${(-h * 0.9).toFixed(1)} 2.2 0`; }).join("")}L340 9Z`} fill={["#93A08C", "#6E7F5F"][k]} />)}</>;
/** Niagara as a pale ghost: a rock edge with its curtain of water */
const Falls: React.FC<{ h: number; f: number }> = ({ h, f }) => <g><path d={`M${-h * 0.43} 0V${-h * 0.95}Q${-h * 0.2} ${-h * 1.03} 0 ${-h}T${h * 0.43} ${-h * 0.96}V0Z`} fill="#6F93A8" stroke="#F4EFE4" strokeWidth={5} />
  {Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${h * (-0.41 + i * 0.0119)} ${-h * 0.965}q${h * 0.006} ${h * 0.45} 0 ${h * 0.95}`} stroke={["#A9C8D6", "#DDEBF1", "#527689"][i % 3]} strokeWidth={h * (0.003 + 0.006 * random(`ng${i}`))} fill="none" />)}
  {Array.from({ length: 60 }, (_, i) => { const u = (random(`nu${i}`) + f / 50) % 1; return <path key={i} d={`M${h * (-0.4 + 0.8 * random(`nx${i}`))} ${-h * 0.96 + h * 0.85 * u * u}v${h * (0.03 + 0.1 * u)}`} stroke="#FFFFFF" strokeWidth={h * 0.006} strokeLinecap="round" opacity={0.85} />; })}
  {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={h * (-0.42 + i * 0.056)} cy={-h * 0.02 - 6 * Math.sin(f / 12 + i)} r={h * (0.045 + 0.04 * random(`nm${i}`))} fill="#F4F8F9" opacity={0.6} />)}</g>;
const Over: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("crater"), w = c("waterfall"), n = c("niagara"), out = 1 - ramp(f, c("days") - 8, c("days") + 2), old = ramp(f, c("but the lake"), c("normal")) , d = c("now it's"), sink = ramp(f, c("so it") - 30, c("swallow") + 10), foot = cam.at([-32, 51]), lip = cam.at([-57, 51]), side = cam.at([-22, 0]), g = ramp(f, d - 6, c("hundred") + 8);
  return <><Marks>
    {out > 0 ? <g opacity={out}>{(() => { const k = ramp(f, c("almost") - 8, n + 2), h = 51 * foot.s; return k <= 0 ? null : <g transform={`translate(${foot.x} ${foot.y})`}><clipPath id="ngr"><rect x={-h} y={-h * 1.06 * k} width={2 * h} height={h * 1.06 * k + 60} /></clipPath><g clipPath="url(#ngr)" opacity={0.9}><Falls h={h} f={f} /></g>{k < 1 ? <path d={`M${-h * 0.44} ${-h * 1.05 * k}H${h * 0.44}`} stroke={AMBER} strokeWidth={6} /> : null}</g>; })()}<Ruler at={lip} len={50} step={60} parts={12} t={ramp(f, w - 8, c("almost"))} color="#FFFFFF" show={() => ""} /></g> : null}
    {old > 0 ? <Level at={cam.at([-66, 10 * FT])} t={old} /> : null}
    {g > 0 ? <Ruler at={side} len={DEEP} step={50 * FT} parts={5} t={g} down show={(v) => `${Math.round(v / FT)}`} size={46} color="#FFFFFF" /> : null}
    {sink > 0 ? (() => { const y = mix(-40, DEEP - 6.2, sink), p = cam.at([4, y]); return <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.s.toFixed(3)}) rotate(${(9 * Math.sin(sink * 3.14) - 7 * sink).toFixed(2)})`}><RigDraw /></g>; })() : null}
  </Marks>
    <Label on="crater-1" x={290} y={290} size={80} at={w} color="#FFFFFF" /><Label on="crater-1" i={1} x={770} y={290} size={80} at={n - 4} color={AMBER} /><Label on="crater-2" x={540} y={330} size={100} at={c("nine") + 2} color={AMBER} /><Label on="crater-3" x={540} y={330} size={100} at={c("every") - 2} color={AMBER} /><Label on="crater-6" x={540} y={185} size={120} at={c("two hundred") - 4} color={AMBER} /></>;
};
export const Crater: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("crater"), out = 1 - ramp(f, c("days") - 4, c("days") + 12, lin);
  return <Rig world={CRATER}><Layer dz={2.5}><Sky /></Layer><Layer dz={0.7}><Back /></Layer><Layer><Land /></Layer>{out > 0 ? <Layer><Pour f={f} o={out} /></Layer> : null}<Layer><Scene /></Layer><Over /></Rig>;
};
