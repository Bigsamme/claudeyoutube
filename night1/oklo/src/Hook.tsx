import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { cue, cueEnd } from "./film";
import { Bg, Clip, Defs, Glow, Layers, Pic, T, fmt, hit, lin, mix, out3, poly, ramp, random, springAt, type Pt } from "./kit";

const c = (p: string) => cue("hook", p), e = (p: string) => cueEnd("hook", p);
const K = { bil: e("two billion"), earth: c("the earth"), itself: e("itself"), ran: c("it ran"), hund: e("hundreds"), thou: e("thousands"), and: c("and nobody"), about: c("about it"), n72: e("seventy-two"), n19: c("nineteen") };

/** Line that traces itself: pathLength trick. */
const Trace: React.FC<{ d: string; t: number; w?: number; c?: string; dash?: boolean }> = ({ d, t, w = 7, c: col = "#E6FBFF" }) => t <= 0 ? null : <><path d={d} fill="none" stroke="#062A5E" strokeOpacity={0.75} strokeWidth={w + 9} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - t} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={col} strokeWidth={w} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - t} strokeLinecap="round" strokeLinejoin="round" /></>;

const Blueprint: React.FC<{ f: number }> = ({ f }) => {
  const s = K.earth - 4, q = (a: number, n = 16) => ramp(f, s + a, s + a + n, out3), o = 1 - ramp(f, K.and - 14, K.and - 2);
  const pulse = 0.75 + 0.25 * Math.sin(f / 5);
  return (
    <g opacity={o * pulse}>
      {/* vessel, rods, pipes */}
      <Trace t={q(0, 24)} w={9} d="M250 1010V1290Q250 1410 390 1420H706Q846 1410 846 1290V1010Q846 850 548 838Q250 850 250 1010Z" />
      <Trace t={q(8)} d="M296 1010V1284Q300 1368 400 1376H696Q796 1368 800 1284V1010" w={5} />
      {[368, 440, 512, 584, 656, 728].map((x, i) => <Trace key={x} t={q(12 + i * 3, 12)} d={`M${x} 770V${1010 + (i % 2) * 40}M${x - 16} 770H${x + 16}`} w={6} />)}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Trace key={i} t={q(18 + i * 2, 12)} d={`M${344 + i * 68} 1060V1300`} w={5} c="#9FE4FF" />)}
      <Trace t={q(16, 18)} d="M846 1040H980V1230H900M980 1230V1360H846M960 1080H1000M960 1110H1000" />
      <Trace t={q(16, 18)} d="M250 1040H116V1230H196M116 1230V1360H250" />
      <Trace t={q(26, 14)} d="M250 1470H846M250 1452V1488M846 1452V1488" w={5} c="#9FE4FF" />
    </g>
  );
};

const COLS = ["#7A3B22", "#A65A32", "#8A6A3A", "#C98B52", "#8E4A2C", "#B7743F", "#6B3A2A", "#9E6438"];
const Buried: React.FC<{ f: number }> = ({ f }) => {
  const g = f - K.and, hs = [150, 170, 160, 190, 180, 200, 190, 260], n = hs.length;
  const land = (i: number) => (n - 1 - i) * 4.2 + 6; // deepest layer lands first
  const top = springAt(g, 34, 15, 150), st = springAt(f, K.n19 + 4, 13, 260), cen = f >= K.n19 + 4 ? st : 0, shake = 9 * hit(f, K.n19 + 9, 5) * Math.sin(f * 2.9);
  return (
    <g transform={`translate(${shake} ${-shake})`}>
      <g opacity={ramp(g, 26, 36)}><rect x={-20} y={-20} width={1120} height={520} fill="#7CC8F0" /><circle cx={850} cy={170} r={86} fill="#FFE48A" /><circle cx={850} cy={170} r={130} fill="#FFE48A" opacity={0.3} />{[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 430 + f * 1.4) % 1300) - 100} cy={130 + i * 66} rx={120} ry={26} fill="#FFFFFF" opacity={0.85} />)}</g>
      <Layers y={440} cols={COLS} hs={hs} seed="hk" drop={(i) => { const t = Math.max(0, 1 - (g + 8 - land(i)) / 9); return -1750 * t * t; }} />
      {/* what is left of the glow */}
      <g opacity={ramp(g, 30, 44)}><Glow x={548} y={1200} r={190} o={0.95 + 0.05 * Math.sin(f / 5)} /></g>
      {/* jungle on top */}
      <g transform={`translate(0 ${(1 - top) * -700})`}>
        <path d={poly([...Array.from({ length: 28 }, (_, i): Pt => [-20 + i * 42, 452 - 16 * Math.sin(i * 1.3)]), [1100, 500], [-20, 500]])} fill="#3E8E35" />
        {Array.from({ length: 17 }, (_, i) => { const x = i * 68 + 10, q = 0.8 + 0.6 * random(`tr${i}`), sw = 3 * Math.sin(f / 9 + i); return <g key={i} transform={`translate(${x} 456) scale(${q}) rotate(${sw})`}><path d="M-6 0L-3 -70H4L8 0Z" fill="#5A3A20" /><circle cx={0} cy={-96} r={44} fill={i % 2 ? "#2F7A33" : "#4CA03E"} /><circle cx={-28} cy={-76} r={30} fill={i % 2 ? "#2A6C2F" : "#3F9037"} /><circle cx={28} cy={-78} r={32} fill={i % 2 ? "#3C8C3A" : "#5DB348"} /></g>; })}
      </g>
      {cen > 0 ? <g transform={`translate(540 850) rotate(-7) scale(${2.1 - 1.1 * Math.min(1.04, cen)})`} opacity={Math.min(1, cen * 2)}><rect x={-430} y={-185} width={860} height={370} rx={34} fill="#FFF4DC" stroke="#C4261B" strokeWidth={26} /><rect x={-396} y={-151} width={792} height={302} rx={18} fill="none" stroke="#C4261B" strokeWidth={8} /></g> : null}
    </g>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(ramp(f, 6, K.bil - 1, lin) * 200) * 1e7;
  const run = Math.round(mix(1, 100000, ramp(f, K.ran, K.thou - 4, (t) => t ** 2.2)));
  const covered = f > K.and + 50;
  return (
    <AbsoluteFill>
      <Bg c="#5A2A1E" />
      {covered ? null : <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * hit(f, 0, 5) + 0.02 * hit(f, K.itself, 6)})`, transformOrigin: "548px 1125px" }}><Sequence><Clip name="land" offset={70} /></Sequence></AbsoluteFill>}
      <Pic><Defs />
        {f >= K.earth - 4 && f < K.and + 6 ? <Blueprint f={f} /> : null}
        {f >= K.and - 8 ? <Buried f={f} /> : null}
      </Pic>
      {f < K.earth ? <><T x={540} y={150} size={104} at={2} out={K.earth - 8} edge="#5A1F2A">{n < 1e9 ? `${fmt(n / 1e6)} MILLION` : `${(n / 1e9).toFixed(n >= 2e9 ? 0 : 1)} BILLION`}</T><T x={540} y={262} size={84} at={4} out={K.earth - 8} color="#FFE3A8" edge="#5A1F2A">YEARS AGO</T></> : null}
      <T x={540} y={190} size={80} at={cue("hook", "built one")} out={K.ran - 8} color="#DDF6FF" edge="#0A2C66">NATURAL REACTOR</T>
      {f >= K.ran ? <T x={540} y={150} size={124} at={K.ran + 1} out={K.and - 6} edge="#0A2C66">{run >= 100000 ? "100,000s" : fmt(run)}</T> : null}
      {f >= K.ran ? <T x={540} y={275} size={88} at={K.ran + 3} out={K.and - 6} color="#9FE4FF" edge="#0A2C66">OF YEARS</T> : null}
      {f >= K.n19 + 4 ? <T x={540} y={852} size={310} at={K.n19 + 4} color="#C4261B" edge="#FFF4DC" w={10} rot={-7}>1972</T> : null}
      {f >= K.and + 30 && f < K.n19 ? <T x={548} y={1200} size={200} at={K.and + 32} out={K.n19 - 8} color="#DDF6FF" edge="#0A2C66">?</T> : null}
    </AbsoluteFill>
  );
};
