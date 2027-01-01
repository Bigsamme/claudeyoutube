import React from "react";
import { AbsoluteFill } from "remotion";
import { Facets } from "../../../templates/remotion/shorts/crystal";
import { Clock } from "./Quake";
import { Chip, clamp01, cueX, Esb, Foam, hit, in2, mix, out3, Pic, poly, type Pt, ramp, random, SeaFront, Shot, Sky, Spray, springAt, T, useF } from "./kit";
import { len } from "./film";
const R = (s: string) => random(s);
const CL: Pt[] = [[1200, 60], [900, 110], [770, 260], [690, 290], [610, 470], [560, 700], [480, 860], [440, 1080], [350, 1250], [300, 1500], [1200, 1500]];
const SLAB: Pt[] = [[900, 110], [770, 260], [690, 290], [610, 470], [560, 700], [700, 900], [830, 830], [930, 640], [1010, 420], [990, 200]];
const Stop: React.FC<{ x: number; y: number; r: number; s: number }> = ({ x, y, r, s }) => <g transform={`translate(${x} ${y})`}><rect x={-22} y={-r * 1.42} width={44} height={50} rx={10} fill="#C9A24A" stroke="#5A3A12" strokeWidth={7} /><circle r={r * 1.1} fill="#C9A24A" stroke="#5A3A12" strokeWidth={8} /><circle r={r * 0.92} fill="#FFF9EA" />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M0 ${-r * 0.82}V${-r * 0.68}`} stroke="#2B2230" strokeWidth={7} />)}<path d={`M0 0L0 ${-r * 0.8}A${r * 0.8} ${r * 0.8} 0 ${(s / 300) % 1 > 0.5 ? 1 : 0} 1 ${r * 0.8 * Math.sin((s / 300) * 6.283)} ${-r * 0.8 * Math.cos((s / 300) * 6.283)}Z`} fill="#FF8A1E" opacity={0.35} /><path transform={`rotate(${(s / 60) * 360})`} d={`M0 ${r * 0.16}V${-r * 0.76}`} stroke="#C2371F" strokeWidth={10} strokeLinecap="round" /><circle r={13} fill="#2B2230" /></g>;
void Clock;
export const Rock: React.FC = () => {
  const f = useF(), { c, e } = cueX("rock"), go = c("a deafening"), hitw = c("ninety") - 4, esb = c("that's like");
  const s = Math.round(150 * ramp(f, 2, e("minutes") - 1)), fall = clamp01((f - go) / (hitw - go)), t = f - hitw, slide = fall * fall, sh = 5 * (f < go ? 1 : 1.6) + 26 * hit(f, go, 9) + 40 * hit(f, hitw, 16);
  const mt = Math.round(90 * ramp(f, c("ninety") - 2, e("million") - 1, out3)), n = Math.round(250 * ramp(f, c("like"), e("fifty") - 1)), jx = Math.sin(f * 2.3) * sh * 0.6, jy = Math.cos(f * 2.9) * sh * 0.6;
  const sx = -310 * slide, sy = 1050 * slide;
  return <AbsoluteFill>
    <Pic><g transform={`translate(${jx} ${jy}) translate(540 900) scale(${mix(1.03, 1.12, ramp(f, 0, len("rock")))}) translate(-540 -900)`}><Sky id="rks" c={["#1E2C55", "#51689A", "#D39A95", "#F7B27A"]} h={1500} />
      <path d="M-80 1000L60 640L170 800L330 520L520 860L700 760V1500H-80Z" fill="#4F648C" /><path d="M330 520L256 650L312 616L340 690L396 640Z M60 640L10 760L66 716L112 740Z" fill="#DCE8F6" />
      <clipPath id="rkc"><path d={poly(CL)} /></clipPath><clipPath id="rkb"><path d={poly(SLAB)} /></clipPath>
      <g clipPath="url(#rkc)"><Facets x={260} y={40} w={960} h={1480} nx={7} ny={11} seed="cl" cols={["#6E7389", "#5A5F78", "#4A4E67", "#7F8396", "#3E4259"]} edge="#101428" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M260 ${330 + i * 135}L1200 ${120 + i * 135}`} stroke="#C98A4B" strokeOpacity={0.4} strokeWidth={9 + (i % 3) * 6} />)}</g>
      {f >= go - 6 ? <path d={poly(SLAB)} fill="#F0A25E" /> : null}{f >= go ? <g clipPath="url(#rkb)"><Facets x={500} y={90} w={560} h={840} nx={4} ny={6} seed="sc" cols={["#D99A66", "#C7834F", "#B26F42", "#E5B07C"]} edge="#3A1A0E" /></g> : null}
      {/* the slab */}
      {slide < 1 ? <g transform={`translate(${sx} ${sy}) rotate(${-24 * slide} 760 520)`}>{[0, 1, 2, 3, 4, 5].map((k) => { const col = k % 2, r = Math.floor(k / 2), sp = slide * 60; return <g key={k} transform={`translate(${(col ? 1 : -1) * sp} ${(r - 1) * sp * 1.4}) rotate(${(k - 2.5) * 5 * slide} ${680 + col * 170} ${230 + r * 260})`}><clipPath id={`rk${k}`}><rect x={col ? 775 : 400} y={r === 0 ? -100 : 80 + r * 270} width={375} height={r === 0 ? 450 : 270 + (r === 2 ? 300 : 0)} /></clipPath><g clipPath={`url(#rk${k})`}><g clipPath="url(#rkb)"><Facets x={260} y={40} w={960} h={1480} nx={7} ny={11} seed="cl" cols={["#6E7389", "#5A5F78", "#4A4E67", "#7F8396", "#3E4259"]} edge="#101428" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M260 ${330 + i * 135}L1200 ${120 + i * 135}`} stroke="#C98A4B" strokeOpacity={0.4} strokeWidth={9 + (i % 3) * 6} />)}</g></g></g>; })}</g> : null}
      {f > 6 && f < go + 4 ? <path d={poly(SLAB)} fill="none" stroke="#FF8A1E" strokeWidth={12} pathLength={1} strokeDasharray={`${ramp(f, 6, go)} 2`} strokeLinejoin="round" /> : null}
      {f > go ? <Foam c={["#5E4A44", "#8E7264", "#C2A58C"]} o={0.92 * (1 - ramp(f, hitw + 10, hitw + 40))} f={f} p={Array.from({ length: 34 }, (_, i) => { const u = R(`du${i}`), g = clamp01(slide * 1.2 - u * 0.35); return [mix(760, 380, g) + (R(`dx${i}`) - 0.3) * 420, mix(480, 1330, g) + (R(`dy${i}`) - 0.5) * 420, (24 + 60 * R(`dr${i}`)) * Math.min(1, slide * 3)] as [number, number, number]; })} /> : null}
      {f < hitw ? Array.from({ length: 16 }, (_, i) => { const q = (f * 1.0 + i * 7) % 44; return <path key={i} transform={`translate(${600 - q * 5 + (i * 53) % 180} ${500 + (i * 97) % 500 + q * q * 0.5}) rotate(${q * 16})`} d="M-16 -10L8 -17L18 4L3 16L-15 10Z" fill="#8E8FA3" stroke="#20243A" strokeWidth={4} />; }) : null}
      <SeaFront f={f} y={1420} id="rko" c={["#4F86A8", "#17496F", "#0A2442"]} amp={14 + 20 * hit(f, hitw, 40)} />
      {t > 0 && f < esb + 12 ? (() => { const k = out3(clamp01(t / 26)) * (1 - 0.75 * ramp(f, hitw + 40, hitw + 100)); const J = [-62, -44, -27, -11, 6, 23, 41, 60].map((an, i) => ({ a: (an * Math.PI) / 180, l: [560, 800, 940, 1060, 1010, 1090, 840, 600][i] * k, w: [70, 90, 105, 120, 125, 110, 95, 70][i] })), at = (j: { a: number; l: number }, u: number): Pt => [370 + Math.sin(j.a) * j.l * (0.55 * u + 0.35 * u * u), 1450 - Math.cos(j.a) * j.l * u + 90 * u * u];
        const jet = (w0: number, ex: number) => J.map((j) => poly([...[0, 0.25, 0.5, 0.75, 1].map((u) => { const q = at(j, u * ex); return [q[0] - j.w * w0 * (1.15 - u), q[1]] as Pt; }), ...[1, 0.75, 0.5, 0.25, 0].map((u) => { const q = at(j, u * ex); return [q[0] + j.w * w0 * (1.15 - u), q[1]] as Pt; })])).join("");
        return <><path d={jet(1.15, 1.05)} fill="#7FC0D8" /><path d={jet(0.72, 1)} fill="#C9EAF4" /><path d={jet(0.32, 0.9)} fill="#FFFFFF" />
        <Foam f={f} p={J.flatMap((j, i) => Array.from({ length: 11 }, (_, m) => { const u = 0.15 + 0.85 * (m / 10), q = at(j, u); return [q[0] + (R(`jx${i}${m}`) - 0.5) * j.w * 1.1, q[1] + (R(`jy${i}${m}`) - 0.5) * 60, (18 + 34 * R(`jr${i}${m}`) + 14 * u) * Math.min(1, k * 1.6)] as [number, number, number]; }))} /><Foam f={f} p={Array.from({ length: 22 }, (_, i) => [90 + i * 28, 1445 + 12 * Math.sin(i * 2), (26 + 26 * R(`jb${i}`)) * Math.min(1, k * 2)] as [number, number, number])} /><Spray f={f} n={90} s="rsp" from={(u) => [120 + u * 640, 1400 - 760 * k]} vy={20} vx={12} r={11} /></>; })() : null}
      {/* the falling skyscrapers */}
      {f > esb - 4 ? Array.from({ length: 44 }, (_, i) => { const d = f - esb - (i * 97) % 78, x = 60 + ((i * 367) % 960), y0 = -80 + d * (22 + (i % 5) * 3) + d * d * 0.5, y = y0, big = 300 + (i % 4) * 90; return d < 0 || y > 1880 ? null : <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 7 - 3) * 6 + d * ((i % 3) - 1) * 0.6})`}><Esb H={big} flat={big < 360} /></g>; }) : null}
      <path d={"M-60 1475" + Array.from({ length: 28 }, (_, i) => `L${-60 + i * 45} ${(1475 + 12 * Math.sin(i * 1.4 + f / 4)).toFixed(1)}`).join("") + "L1200 2000H-60Z"} fill="#0E3458" />
      {f > esb ? <Foam f={f} p={Array.from({ length: 46 }, (_, i) => [R(`eb${i}`) * 1100 - 10, 1462 - R(`ec${i}`) * 44, (10 + 40 * R(`ed${i}`)) * ramp(f, esb + 10, esb + 40)] as [number, number, number])} /> : null}
    </g></Pic>
    {f < go + 4 ? <><Pic><Stop x={250} y={480} r={150 * springAt(f, -4, 16, 150)} s={s} /></Pic><T x={330} y={230} size={190} at={1} out={go - 4} color="#FFD25E" edge="#1A1E3A">{`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}</T></> : null}
    <T x={540} y={220} size={150} at={c("ninety")} out={esb - 6} color="#FFD25E" edge="#2A1420">{`${mt} MILLION`}</T><T x={540} y={375} size={120} at={c("tons")} out={esb - 6} edge="#2A1420">TONS OF ROCK</T>
    <T x={540} y={235} size={250} at={c("two", 1) - 2} color="#FFD25E" edge="#2A1420">{String(n)}</T><Chip x={540} y={420} text="EMPIRE STATE BUILDINGS" at={c("empire")} size={66} bg="#7A3A14" />
  </AbsoluteFill>;
};
void Shot; void in2;
