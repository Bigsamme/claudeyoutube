import React from "react";
import { AbsoluteFill, Chip, clamp01, cueX, Dim, Flame, Glow, hit, in2, lerpC, LG, mix, out3, Pic, type Pt, ramp, random, Shot, springAt, StarsS, T, useF, H, W } from "./all";
import { len } from "./film";
const { c, e } = cueX("clue");
const Sat: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke="#1A2338" strokeWidth={6} strokeLinejoin="round">
  {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`}><path d="M 60 0 H 104" strokeWidth={14} /><path d="M 104 -74 L 344 -92 V 58 L 104 74 Z" fill="#2B5FA8" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${152 + i * 48} ${-78 - i * 3.6} V ${70 - i * 3}`} strokeWidth={4} stroke="#A7D0F2" />)}<path d="M 104 0 L 344 -16" strokeWidth={4} stroke="#A7D0F2" /></g>)}
  <path d="M -60 -96 H 60 L 74 60 H -74 Z" fill="#E3B24A" /><path d="M -60 -96 H -20 L -26 60 H -74 Z" fill="#FFE39A" stroke="none" /><rect x={-88} y={56} width={176} height={44} rx={10} fill="#C9D3DC" /><circle cx={0} cy={116} r={30} fill="#20304E" /><circle cx={-6} cy={112} r={11} fill="#7FE0FF" stroke="none" /><path d="M 0 -96 V -140" strokeWidth={10} /><circle cx={0} cy={-148} r={13} fill="#FF5A3C" />
</g>;
const NX = 15, NY = 27, PX = 72, CX = 7, CY = 11;
/** The satellite's picture: one square is about as wide as the whole hole. heat 0..1 colours it as a heat map. fire 0..1 lights the crater square. */
const Pixels: React.FC<{ seed: string; heat?: number; fire?: number; f: number; tone?: number }> = ({ seed, heat = 0, fire = 0, f, tone = 0 }) => <g>{Array.from({ length: NX * NY }, (_, i) => {
  const x = i % NX, y = Math.floor(i / NX), v = 0.5 + 0.28 * Math.sin(x * 0.7 + y * 0.35 + 1) + 0.12 * Math.sin(y * 0.9 - x * 0.3) + 0.2 * (random(`${seed}${i}`) - 0.5), pit = x === CX && y === CY, near = Math.abs(x - CX) + Math.abs(y - CY) === 1;
  let col = lerpC("#A9825C", "#EED2A0", v); if (near) col = lerpC(col, "#8A6444", 0.45); if (pit) col = "#2B1A1C"; if (tone) col = lerpC(col, "#C98F62", tone * 0.3);
  if (heat) { let h = lerpC("#10204F", "#2F63A8", v); if (near) h = lerpC(h, "#FF7A1A", fire * 0.75); if (pit) h = lerpC("#0A1433", "#FFF3B0", fire); col = lerpC(col, h, heat); }
  return <rect key={i} x={x * PX} y={y * PX} width={PX + 1} height={PX + 1} fill={col} />; })}{f < 0 ? null : null}</g>;
const X0 = CX * PX + PX / 2, Y0 = CY * PX + PX / 2;
const Target: React.FC<{ t: number; c?: string; r?: number }> = ({ t, c: col = "#FFFFFF", r = 74 }) => { const q = mix(330, r, t); return t <= 0 ? null : <g transform={`translate(${X0} ${Y0})`} fill="none" strokeLinecap="round">{[["#14182A", 24], [col, 12]].map(([k, w]) => <path key={k as string} stroke={k as string} strokeWidth={w as number} d={[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `M ${a * q} ${b * (q - 40)} V ${b * q} H ${a * (q - 40)}`).join(" ")} />)}</g>; };
const Orbit: React.FC<{ f: number }> = ({ f }) => {
  const sx = mix(200, 700, ramp(f, 0, c("that story") + 10, (t) => t)), sy = 420 + Math.sin(f / 20) * 14, beam = ramp(f, c("checked") - 4, c("checked") + 8), sweep = ((f * 9) % 520), card = springAt(f, c("that story") - 3, 15, 140), no = c("didn't");
  return <><Pic><defs><LG id="spc" c={["#050A22", "#0C1C4A", "#14356E"]} /><LG id="lnd" c={["#F0CD93", "#D49E60", "#9A5F3A"]} /><LG id="bm" c={[[0, "rgba(127,224,255,0.75)"], [1, "rgba(127,224,255,0.12)"]]} /></defs><rect width={W} height={H} fill="url(#spc)" /><StarsS f={f} n={90} h={1000} />
    <circle cx={540} cy={2260} r={1330} fill="#6FD0FF" opacity={0.28} /><circle cx={540} cy={2260} r={1290} fill="#A5E4FF" opacity={0.5} /><g transform={`rotate(${-f * 0.03} 540 2260)`}><circle cx={540} cy={2260} r={1256} fill="url(#lnd)" />{Array.from({ length: 46 }, (_, i) => { const a = -0.55 + random(`oa${i}`) * 1.1, r = 1230 - random(`or${i}`) * 800; return <path key={i} transform={`translate(${540 + Math.sin(a) * r} ${2260 - Math.cos(a) * r}) rotate(${(a * 180) / Math.PI})`} d="M -70 0 q 35 -22 70 0 t 70 0" stroke="#A8683A" strokeWidth={8} opacity={0.5} fill="none" strokeLinecap="round" />; })}
      <ellipse cx={590} cy={1260} rx={84} ry={32} fill="#2A1620" stroke="#7A4327" strokeWidth={12} /><ellipse cx={590} cy={1270} rx={60} ry={17} fill="#5A2A22" /></g>
    {beam > 0 ? <><path d={`M ${sx} ${sy + 150} L ${mix(sx, 330, beam)} ${mix(sy + 150, 1300, beam)} L ${mix(sx, 850, beam)} ${mix(sy + 150, 1300, beam)} Z`} fill="url(#bm)" /><path d={`M ${330 + sweep} 1300 L ${sx} ${sy + 150}`} stroke="#D6F6FF" strokeWidth={7} opacity={0.8 * beam} /></> : null}
    <Sat x={sx} y={sy} s={1.12} r={-10 + Math.sin(f / 24) * 4} /></Pic>
    {card > 0 ? <div style={{ position: "absolute", left: 190, top: 640, width: 700, height: 640, transform: `translateX(${(1 - card) * 1100}px) rotate(${mix(9, -4, card) + Math.sin(f * 2) * 5 * hit(f, no, 7)}deg)`, background: "#F1DDB4", border: "8px solid #8A5A2C", borderRadius: 18, boxSizing: "border-box", boxShadow: "0 24px 60px rgba(0,0,0,0.55)" }}>
      <svg width={684} height={624} style={{ position: "absolute" }}><rect x={30} y={170} width={624} height={424} fill="#BFE0CF" /><path d="M 30 400 H 654 V 594 H 30 Z" fill="#C98A4E" /><path d="M 130 400 L 170 560 H 520 L 560 400 Z" fill="#7E2C1C" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <Flame key={i} x={190 + i * 52} y={560} h={[120, 190, 250, 290, 240, 180, 120][i]} f={f} s={`cd${i}`} />)}</svg></div> : null}
    {card > 0.5 ? <T x={540} y={735} size={118} at={c("that story") + 3} color="#FFFFFF" edge="#7A2412" rot={-4}>1971: FIRE</T> : null}
    <div data-qa="stamp"><T x={540} y={1040} size={420} at={no} color="#FF3B22" edge="#FFFFFF" w={34} rot={8}>?</T></div></>;
};
const Archive: React.FC<{ f: number }> = ({ f }) => {
  const a = c("and the official"), o = ramp(f, a + 4, c("records") + 10, out3), m = c("missing"), s = c("secret"), fold = springAt(f, m - 4, 14, 150), sec = springAt(f, s - 6, 13, 170);
  return <><Pic><defs><LG id="cab" c={["#3C5A60", "#2C444C", "#1B2B35"]} /><LG id="drw" c={["#7FA39F", "#58807F"]} /></defs><rect width={W} height={H} fill="url(#cab)" />
      {[0, 1].flatMap((x) => [0, 1, 2, 3, 4].map((y) => [x, y])).map(([x, y]) => <g key={`${x}${y}`} transform={`translate(${24 + x * 522} ${-60 + y * 400})`}><rect width={510} height={386} rx={14} fill="url(#drw)" stroke="#16242C" strokeWidth={9} /><path d="M 12 374 V 12 H 498" stroke="#B9D3CC" strokeWidth={6} fill="none" opacity={0.6} /><rect x={150} y={80} width={210} height={74} rx={8} fill="#F1E6C8" stroke="#16242C" strokeWidth={6} /><path d={`M 180 ${108} H 330 M 180 128 H 290`} stroke="#8A7B58" strokeWidth={7} /><rect x={165} y={230} width={180} height={34} rx={17} fill="#D5B25C" stroke="#16242C" strokeWidth={7} /></g>)}
      <rect width={W} height={H} fill="#0A161C" opacity={0.45 * o} />
      <g transform={`translate(540 ${mix(900, 1000, o)}) scale(${mix(0.55, 1, o)})`}>
        <path d="M -430 -330 H 430 L 490 60 H -490 Z" fill="#101A20" stroke="#0A1216" strokeWidth={10} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${-420 - i * 16} ${-270 + i * 80} H ${420 + i * 16} L ${430 + i * 16} 60 H ${-430 - i * 16} Z`} fill={["#A98A4C", "#BC9A56", "#CFAD66"][i]} stroke="#5E4820" strokeWidth={7} opacity={0.55} />)}
        <g transform={`translate(-215 ${mix(60, -300, fold)}) rotate(${-4 * fold})`}><path d="M -200 -190 H -60 L -30 -230 H 130 L 160 -190 H 200 V 340 H -200 Z" fill="#EFD08A" stroke="#6E5424" strokeWidth={9} strokeLinejoin="round" /><rect x={-150} y={-140} width={300} height={240} rx={6} fill="none" stroke="#A9854A" strokeWidth={8} strokeDasharray="22 18" /></g>
        <g transform={`translate(225 ${mix(60, -210, sec)}) rotate(${5 * sec})`}><path d="M -200 -190 H -160 L -130 -230 H 30 L 60 -190 H 200 V 340 H -200 Z" fill="#E3BD70" stroke="#6E5424" strokeWidth={9} strokeLinejoin="round" /><rect x={-150} y={-130} width={300} height={200} rx={6} fill="#FFFDF2" stroke="#A9854A" strokeWidth={6} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-126} y={-104 + i * 42} width={[250, 210, 240, 150][i]} height={24} fill="#14181E" />)}</g>
        <path d="M -500 56 H 500 L 520 470 H -520 Z" fill="#8FB2AB" stroke="#16242C" strokeWidth={11} /><path d="M -488 72 H 488" stroke="#D5E8E0" strokeWidth={8} /><rect x={-150} y={130} width={300} height={100} rx={10} fill="#F1E6C8" stroke="#16242C" strokeWidth={8} /><rect x={-130} y={310} width={260} height={48} rx={24} fill="#D5B25C" stroke="#16242C" strokeWidth={9} />
      </g></Pic>
    {o > 0.95 ? <T x={540} y={1181} size={58} at={a} color="#2A2418" edge="#F1E6C8" w={2}>DARVAZA</T> : null}
    <div data-qa="stamp"><T x={325} y={660} size={92} at={m} color="#C22A18" edge="#FFFDF2" rot={-10}>MISSING</T><T x={765} y={760} size={104} at={s} color="#C22A18" edge="#FFFDF2" rot={8}>SECRET</T></div></>;
};
export const Clue: React.FC = () => {
  const f = useF(), a = c("in nineteen"), ht = c("but there's"), run = c("the flames"), arc = c("and the official"), on = c("eighty-seven") + 4, yr = f < run ? 1972 : Math.min(1987, Math.floor(1972 + 15.2 * ramp(f, run + 2, on, (t) => t))), heat = ramp(f, ht - 2, ht + 14), fire = f < on ? 0 : springAt(f, on, 9, 160), z = 1 + 0.35 * ramp(f, a, a + 60) + 0.1 * ramp(f, ht, run) + 0.3 * ramp(f, on - 20, on + 30), scan = mix(-80, 1990, ramp(f, ht - 4, ht + 16, (t) => t)), spin = f >= run && f < on;
  return <AbsoluteFill style={{ background: "#0C1C4A" }}>
    <Shot a={0} b={a + 6}>{(q) => <Orbit f={q} />}</Shot>
    <Shot a={a - 4} b={arc + 14} enter="zoom" ox={590} oy={1200}>{() => <><Pic><g transform={`translate(540 800) scale(${z}) translate(${-X0} ${-Y0})`}><g><Pixels seed={spin ? `y${yr}` : f >= on ? "y1987" : "a"} heat={heat} fire={fire * (0.92 + 0.08 * Math.sin(f / 2))} f={f} />{fire > 0 ? <Glow id="px" x={X0} y={Y0} rx={300 * fire} o={0.9} c="#FF8A1E" /> : null}
          <rect x={-900} y={-900} width={900} height={4000} fill="#0C1C4A" /><rect x={1080} y={-900} width={900} height={4000} fill="#0C1C4A" /></g><Target t={ramp(f, c("the crater") - 4, c("already"), out3)} c={fire > 0 ? "#FFD84E" : heat > 0.5 ? "#7FE0FF" : "#FFFFFF"} /></g>
          {f > ht - 5 && f < ht + 18 ? <><rect y={scan - 16} width={W} height={32} fill="#D6F6FF" /><rect y={scan - 100} width={W} height={90} fill="#7FE0FF" opacity={0.35} /></> : null}
          <rect width={W} height={330} fill="#0A1230" opacity={0.72} /><rect y={330} width={W} height={8} fill="#7FE0FF" />
          {Array.from({ length: 16 }, (_, i) => <g key={i}><rect x={76 + i * 59} y={268} width={46} height={26} rx={6} fill={1972 + i === 1987 && fire > 0 ? "#FF7A1A" : 1972 + i <= yr ? "#7FE0FF" : "#33406E"} /></g>)}</Pic>
      <T x={540} y={165} size={170} at={e("seventy-two") - 16} color={fire > 0 ? "#FFD84E" : "#FFFFFF"} edge="#0A1230">{String(yr)}</T>
      <Chip x={540} y={1010} text="THE CRATER" at={c("already")} out={ht - 4} size={76} bg="#7A3A14" />
      <Chip x={540} y={1010} text="NO FIRE" at={c("no sign")} out={run - 2} size={96} bg="#16408A" />
      <Chip x={540} y={1090} text="FIRE" at={on + 1} size={120} bg="#8E1A04" /></>}</Shot>
    <Shot a={arc + 3} b={len("clue") + 30} enter="up">{() => <Archive f={f} />}</Shot>
  </AbsoluteFill>;
};
void clamp01; void Dim; void in2; type _P = Pt; export type { _P };
