import React from "react";
import { AbsoluteFill, Clip, Chip, cueX, Dim, Doors, Glow, Hole, in2, LG, mix, out3, Pic, type Pit, poly, type Pt, ramp, random, Rocks, Shot, Sky, springAt, StarsS, T, useF, H, W } from "./all";
import { len } from "./film";
const { c, e } = cueX("size");
export const TKM: Pt[] = [[52.5, 41.78], [52.94, 42.12], [54.08, 42.32], [54.76, 42.04], [55.46, 41.26], [57.1, 41.32], [56.93, 41.83], [57.79, 42.17], [58.63, 42.75], [59.98, 42.22], [60.08, 41.43], [60.47, 41.22], [61.55, 41.27], [61.88, 41.08], [62.37, 40.05], [63.52, 39.36], [64.17, 38.89], [65.22, 38.4], [66.55, 37.97], [66.52, 37.36], [66.22, 37.39], [65.75, 37.66], [65.59, 37.31], [64.75, 37.11], [64.55, 36.31], [63.98, 36.01], [63.19, 35.86], [62.98, 35.4], [62.23, 35.27], [61.21, 35.65], [61.12, 36.49], [60.38, 36.53], [59.23, 37.41], [58.44, 37.52], [57.33, 38.03], [56.62, 38.12], [56.18, 37.94], [55.51, 37.96], [54.8, 37.39], [53.92, 37.2], [53.74, 37.91], [53.88, 38.95], [53.1, 39.29], [53.36, 39.98], [52.69, 40.03], [52.92, 40.88], [53.86, 40.63], [54.74, 40.95], [54.01, 41.55], [53.72, 42.12], [52.92, 41.87], [52.81, 41.14]];
const CASP: Pt[] = [[49.11, 41.28], [49.62, 40.57], [50.39, 40.26], [49.57, 40.18], [49.4, 39.4], [48.86, 38.32], [49.2, 37.58], [50.15, 37.37], [50.84, 36.87], [52.26, 36.7], [53.83, 36.97], [53.74, 37.91], [53.88, 38.95], [53.1, 39.29], [53.36, 39.98], [52.69, 40.03], [52.92, 40.88], [53.86, 40.63], [54.74, 40.95], [54.01, 41.55], [53.72, 42.12], [52.92, 41.87], [52.81, 41.14], [52.5, 41.78], [52.45, 42.03], [52.69, 42.44], [52.5, 42.79], [51.34, 43.13], [50.89, 44.03], [50.34, 44.28], [50.31, 44.61], [51.28, 44.51], [51.32, 45.25], [52.17, 45.41], [53.04, 45.26], [53.22, 46.23], [53.04, 46.85], [52.04, 46.8], [51.19, 47.05], [50.03, 46.61], [49.1, 46.4], [48.59, 46.56], [47.68, 45.64], [46.68, 44.61], [47.59, 43.66], [47.49, 42.99], [48.58, 41.81]];
const C0: Pt = [58.44, 40.25];
const Map: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = mix(74, 118, ramp(f, 0, 66)), cy = 830, pr = ([lo, la]: Pt): Pt => [540 + (lo - C0[0]) * k * 0.763, cy - (la - C0[1]) * k], p = springAt(f, at - 5, 12, 170), dr = (1 - p) * -500;
  return (
    <Pic><defs><LG id="mbg" c={["#D9B27C", "#E9CB96", "#CFA06A"]} /><LG id="mtk" c={["#F7D58F", "#EDB35E", "#DE9244"]} /></defs>
      <rect width={W} height={H} fill="url(#mbg)" />
      {Array.from({ length: 40 }, (_, i) => { const q = pr([48 + random(`mx${i}`) * 22, 31 + random(`my${i}`) * 18]); return <path key={i} d={`M ${q[0] - 60} ${q[1]} q 30 -24 60 0 t 60 0`} stroke="#B98850" strokeOpacity={0.45} strokeWidth={6} fill="none" strokeLinecap="round" />; })}
      <path d={poly(CASP.map(pr))} fill="#2E8FB8" stroke="#FFF3D6" strokeWidth={7} strokeLinejoin="round" />
      <path d={poly(TKM.map(pr))} fill="#6E3A1C" opacity={0.35} transform="translate(10 16)" strokeLinejoin="round" /><path d={poly(TKM.map(pr))} fill="url(#mtk)" stroke="#FFF7E0" strokeWidth={10} strokeLinejoin="round" />
      {Array.from({ length: 30 }, (_, i) => { const q = pr([55 + random(`dx${i}`) * 7.6, 38.5 + random(`dy${i}`) * 2.3]); return <path key={i} d={`M ${q[0] - 34} ${q[1]} q 34 -30 68 0`} stroke="#B96A28" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />; })}
      {[0, 1].map((i) => { const r = ((f * 4 + i * 80) % 160); return f > at ? <circle key={i} cx={540} cy={cy} r={r} fill="none" stroke="#E8380F" strokeWidth={10} opacity={1 - r / 160} /> : null; })}
      {p > 0 ? <g transform={`translate(540 ${cy + dr})`}><path d="M 0 0 C -30 -70 -84 -110 -84 -172 A 84 84 0 0 1 84 -172 C 84 -110 30 -70 0 0 Z" fill="#E8380F" stroke="#FFF7E0" strokeWidth={11} /><path d="M -34 -136 C -54 -176 -20 -190 -22 -226 C 6 -208 4 -190 8 -178 C 20 -190 22 -206 18 -218 C 58 -184 54 -150 34 -132 Q 0 -118 -34 -136 Z" fill="#FFD84E" /></g> : null}
    </Pic>
  );
};
const P: Pit = { g: 850, x0: 90, x1: 990, d: 386 }; // 12.86 px per metre
const Jet: React.FC<{ x: number; y: number }> = ({ x, y }) => ( // 70 m long at the pit's scale
  <g transform={`translate(${x} ${y})`}>
    <path d="M -448 -10 C -436 -48 -380 -66 -330 -70 C -296 -92 -220 -92 -190 -70 L 300 -66 L 396 -178 L 442 -178 L 412 -58 L 452 -46 L 404 -20 C 300 12 120 30 -330 30 C -410 28 -452 12 -448 -10 Z" fill="#F4F7FA" stroke="#23304A" strokeWidth={7} strokeLinejoin="round" />
    <path d="M -446 -6 C -300 6 100 6 420 -30 C 300 12 120 30 -330 30 C -410 28 -448 12 -446 -6 Z" fill="#2F6FB4" /><path d="M 312 -70 L 396 -178 L 442 -178 L 414 -66 Z" fill="#2F6FB4" />
    {Array.from({ length: 25 }, (_, i) => <rect key={i} x={-330 + i * 25} y={-42} width={12} height={15} rx={5} fill="#23304A" />)}<path d="M -424 -36 l 44 -14 v 18 h -52 z" fill="#23304A" />
    <path d="M -80 0 L 120 96 L 178 96 L 90 -8 Z" fill="#C9D4DF" stroke="#23304A" strokeWidth={7} strokeLinejoin="round" />{[[-70, 34], [20, 74]].map(([a, b]) => <rect key={a} x={a} y={b} width={92} height={34} rx={16} fill="#E9EEF3" stroke="#23304A" strokeWidth={6} />)}
  </g>
);
export const Size: React.FC = () => {
  const f = useF(), wide = c("it's about"), deep = c("and thirty"), door = c("locals"), n70 = Math.round(70 * ramp(f, wide, e("seventy") - 1, out3)), n30 = Math.round(30 * ramp(f, deep, e("thirty") - 1, out3)), jet = springAt(f, c("seventy") - 6, 15, 120), bl = springAt(f, c("thirty") - 7, 15, 130);
  const shift = ramp(f, deep - 3, deep + 10), open = ramp(f, c("door") - 6, c("hell") + 6);
  return (
    <AbsoluteFill>
      <Shot a={0} b={wide + 6}>{(q) => <><Map f={q} at={c("darvaza")} /><T x={540} y={215} size={104} at={3} out={c("darvaza") - 3} edge="#5A2A10">TURKMENISTAN</T><T x={540} y={215} size={158} at={c("darvaza")} edge="#7A1D06">DARVAZA</T><Chip x={540} y={970} text="KARAKUM DESERT" at={c("darvaza") + 6} size={54} bg="#7A3A14" /></>}</Shot>
      <Shot a={wide - 5} b={door + 6} enter="iris" oy={830}>{() => <>
        <Pic><Sky id="dsk" c={["#1D1B4C", "#5B3578", "#D9626A", "#FFB36B"]} h={900} /><StarsS f={f} h={420} n={50} />
          <Glow id="upg" x={540} y={850} rx={620} ry={420} o={0.75} />
          <Rocks g={P.g} id="szr" />
          <Hole p={P} f={f} fire={1} id="szh" />
          <Gas0 f={f} />
          {shift < 1 ? <g opacity={1}><Jet x={540} y={mix(-260, 742, jet) - shift * 1100} /></g> : null}
          {bl > 0 ? <g transform={`translate(0 ${mix(-1000, 0, bl)})`}>
            <rect x={600} y={P.g} width={230} height={P.d} fill="#E9E2D6" stroke="#23304A" strokeWidth={8} />{Array.from({ length: 10 }, (_, r) => <g key={r}>{[0, 1, 2, 3].map((k) => <rect key={k} x={620 + k * 50} y={P.g + 10 + r * 38} width={36} height={22} rx={3} fill={random(`w${r}${k}`) > 0.4 ? "#FFC94A" : "#4C6A8E"} />)}</g>)}<rect x={588} y={P.g - 14} width={254} height={18} fill="#B4482C" stroke="#23304A" strokeWidth={6} /></g> : null}
          <Dim a={[P.x0 + 4, 560]} b={[P.x1 - 4, 560]} t={ramp(f, wide - 2, c("seventy") + 6, out3) * (1 - shift)} w={12} bar={44} />
          <Dim a={[430, P.g]} b={[430, P.g + P.d]} t={ramp(f, deep, c("thirty") + 8, out3)} w={12} bar={44} />
        </Pic>
        <T x={540} y={400} size={230} at={wide} out={deep - 4} edge="#2A1240">{`${n70} m`}</T><Chip x={540} y={210} text="JUMBO JET" at={c("seventy") + 6} out={deep - 4} size={62} bg="#2F5F9E" />
        <T x={540} y={400} size={230} at={deep} edge="#2A1240">{`${n30} m`}</T><Chip x={540} y={600} text="10 FLOORS DEEP" at={c("thirty") + 7} size={62} bg="#A03A20" />
      </>}</Shot>
      <Shot a={door - 3} b={len("size") + 30} enter="down" n={9}>{() => <><AbsoluteFill style={{ transform: `scale(${mix(1.1, 1.3, ramp(f, door, len("size"), in2))})` }}><Clip name="crater" offset={60} /></AbsoluteFill><Doors open={0.04 + 0.92 * open} />
        <T x={540} y={905} size={136} at={c("the door")} edge="#3A0D10">DOOR TO</T><T x={540} y={1110} size={250} at={c("hell")} color="#FFD84E" edge="#3A0D10">HELL</T></>}</Shot>
    </AbsoluteFill>
  );
};
const Gas0: React.FC<{ f: number }> = ({ f }) => <g>{Array.from({ length: 46 }, (_, i) => { const p = (random(`sg${i}`) + f / 90) % 1, x0 = random(`sx${i}`) * 1080; return <circle key={i} cx={mix(x0, 540 + (x0 - 540) * 0.6, p) + 12 * Math.sin(p * 9 + i)} cy={mix(1900, 1262, p)} r={7 + 8 * random(`sr${i}`)} fill="#BFF0E4" opacity={0.7 * Math.min(1, p * 5, (1 - p) * 5)} />; })}</g>;
