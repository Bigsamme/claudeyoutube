import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { cue, cueEnd } from "./film";
import { Boulder, Burst, Clip, Defs, Gauge, Glow, Layers, LG, Pic, Shadow, Shot, T, clamp01, hit, lin, mix, ramp, random, springAt } from "./kit";

const c = (p: string, n = 0) => cue("late", p, n), e = (p: string, n = 0) => cueEnd("late", p, n);
const K = { could: c("could"), again: c("again"), no: c("no there"), isnt: c("isn't"), left: e("left"), but: c("but it"), sw: c("switched"), our: c("our first"), y42: e("forty-two"), y19: c("nineteen"), werent: c("we weren't"), two: c("two billion"), were: c("we were"), late: e("years late"), end: 436 };

const Again: React.FC<{ f: number }> = ({ f }) => {
  const tr = Math.max(0, f - 6), v = 0.72 + (f < K.again + 14 ? 0.75 * Math.abs(Math.sin(tr / 7.5)) * Math.exp(-tr / 34) : 0), no = springAt(f, K.no - 2, 11, 230), sh = 14 * hit(f, K.no, 5) * Math.sin(f * 2.6), red = ramp(f, K.no - 3, K.no + 4);
  return (
    <>
      <Pic><Defs /><rect width={1080} height={1920} fill="#D5EDE0" /><rect width={1080} height={1920} fill="#FF7A66" opacity={red} />{Array.from({ length: 14 }, (_, i) => <path key={i} d="M540 800L430 -900H650Z" fill="#FFFFFF" opacity={0.2} transform={`rotate(${i * 25.7 + f * 0.4} 540 800)`} />)}
        <g transform={`translate(${sh} 0)`}><Gauge x={300} y={1490} h={1120} v={v} f={f} w={230} /><Shadow x={770} y={1500} rx={250} /><Boulder x={770} y={1340} s={200} seed="rx" g={0.35 * (1 - red) * (v - 0.6)} tone="red" /></g>
        {no > 0 ? <circle cx={740} cy={640} r={330 * no} fill="#FFFFFF" opacity={0.35} /> : null}<Burst x={740} y={640} f={f} at={K.no + 1} r={420} c="#FFFFFF" n={20} />
      </Pic>
      <T x={690} y={1080} size={128} at={8} color="#0B5BD6" edge="#FFFFFF">0.7%</T>
      {f >= K.no - 2 ? <T x={745 + sh} y={640} size={330} at={K.no - 2} color="#E3281E" edge="#FFFFFF" rot={-6}>NO</T> : null}
    </>
  );
};

/** Chicago, 2 December 1942: a pile of graphite blocks in a squash court under the stand. Black and white, no likenesses. */
const G = ["#F2F2F0", "#C9C9C6", "#8F8F8C", "#5A5A58", "#2C2C2B"];
const Pile: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, K.but - 4, K.sw + 4, lin) * 13, on = ramp(f, K.sw, K.our + 6), bl = ramp(f, K.werent - 4, K.werent + 14), sc = 1 + 0.0006 * f;
  const man = (x: number, y: number, h: number, k: number) => <g key={k} transform={`translate(${x} ${y}) scale(${h / 200})`}><path d="M-30 0L-24 -96Q-34 -150 0 -154Q34 -150 24 -96L30 0Z" fill={G[4]} /><circle cy={-176} r={23} fill={G[4]} /><path d="M-34 -184H34L22 -192Q18 -214 0 -214T-22 -192Z" fill={k % 2 ? G[3] : G[4]} /></g>;
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "540px 900px" }}><Pic><Defs /><defs><LG id="lt-w" c={["#DADAD6", "#F4F4F0", "#BEBEBA"]} /><LG id="lt-f" c={["#A9A9A4", "#6E6E6A"]} /></defs>
        <rect width={1080} height={1920} fill="url(#lt-w)" />
        {/* underside of the stand: steps going up to the right */}
        <path d="M-20 -20H1100V40L960 60V130L800 140V210L640 220V290L480 300V360L320 366V420L160 426V470L-20 476Z" fill={G[3]} /><path d="M1100 40L960 60V130L800 140V210L640 220V290L480 300V360L320 366V420L160 426V470L-20 476" fill="none" stroke={G[4]} strokeWidth={12} />
        <path d="M60 476V1360M1020 60V1360" stroke={G[2]} strokeWidth={26} /><path d="M60 760H1020" stroke={G[2]} strokeWidth={8} />
        {/* balcony with people */}
        <rect x={-20} y={690} width={330} height={26} fill={G[3]} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${20 + i * 54} 690V600`} stroke={G[3]} strokeWidth={8} />)}{man(70, 690, 210, 1)}{man(160, 690, 200, 2)}{man(250, 690, 214, 3)}<path d="M-20 600H310" stroke={G[3]} strokeWidth={12} />
        <path d="M-20 1360H1100V1960H-20Z" fill="url(#lt-f)" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M540 1200L${-700 + i * 500} 1960`} stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={8} />)}
        <Glow x={640} y={1440} r={760} o={0.9 * bl} />
        <Shadow x={640} y={1448} rx={430} ry={60} />
        {/* graphite courses */}
        {Array.from({ length: 13 }, (_, r) => { const p = clamp01(t - r), n = 8 - Math.floor(Math.max(0, r - 6) / 1.6), w = 92, x0 = 640 - (n * w) / 2, y = 1440 - r * 64; return p <= 0 ? null : <g key={r} transform={`translate(0 ${(1 - p) * -260})`} opacity={Math.min(1, p * 3)}>{Array.from({ length: n }, (_, k) => <g key={k}><rect x={x0 + k * w} y={y - 62} width={w - 4} height={60} fill={[G[3], "#4A4A48", "#6A6A67"][(k + r * 2) % 3]} stroke={G[4]} strokeWidth={4} /><rect x={x0 + k * w + 6} y={y - 56} width={w - 18} height={7} fill="#FFFFFF" opacity={0.28} />{(r + k) % 2 ? <circle cx={x0 + k * w + 44} cy={y - 30} r={13} fill={on > 0 ? "#FFFFFF" : G[4]} opacity={on > 0 ? 0.35 + 0.65 * on * (0.7 + 0.3 * Math.sin(f / 4 + k)) : 1} /> : null}</g>)}</g>; })}
        {on > 0 ? <circle cx={640} cy={1060} r={520} fill="#FFFFFF" opacity={0.14 * on * (0.8 + 0.2 * Math.sin(f / 4))} /> : null}
        {/* control rod and rope */}
        <path d={`M640 ${290}V${mix(590, 520, on)}`} stroke={G[4]} strokeWidth={8} /><rect x={626} y={mix(590, 520, on)} width={28} height={150} fill={G[1]} stroke={G[4]} strokeWidth={6} />
        {man(130, 1500, 420, 4)}
        <path d={`M178 1240L${290} 1200`} stroke={G[4]} strokeWidth={28} strokeLinecap="round" />
      </Pic></AbsoluteFill>
      <Pic><rect width={1080} height={1920} fill="#1467FF" opacity={0.14 * bl} />{Array.from({ length: 5 }, (_, i) => { const x = 1080 * random(`fs${i}${Math.floor(f / 5)}`); return <path key={i} d={`M${x} 0V1920`} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={3} />; })}<rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#1A1A18" strokeOpacity={0.35} strokeWidth={60} /></Pic>
      <T x={540} y={118} size={80} at={K.our} edge="#1A1A18">CHICAGO</T><T x={540} y={258} size={186} at={K.y19 + 5} edge="#1A1A18">1942</T>
    </>
  );
};

/** The line back to the very first one; ends on the film's first picture. */
const PL = K.end - 70;
const Back: React.FC<{ f: number }> = ({ f }) => {
  const g = ramp(f, K.were - 2, K.two + 20), x1 = mix(960, 120, g), gl = springAt(f, K.two + 14, 13, 150), ir = ramp(f, PL - 4, PL + 12, (t) => t * t), y = 800;
  return (
    <AbsoluteFill style={{ background: "#F6E7C8" }}>
      <Pic><Defs /><defs><LG id="lt-t" c={["#8CCBEF", "#CDE9F5", "#FFF1CF"]} /></defs><rect width={1080} height={1920} fill="url(#lt-t)" /><path d="M-20 700L180 520L360 640L600 440L820 620L1100 500V1000H-20Z" fill="#C98A78" opacity={0.6} /><Layers y={640} cols={["#8A9A5A", "#C4714A", "#9A4A32", "#D08F5E", "#7E8A58", "#A8553A", "#6E3626"]} hs={[90, 210, 190, 200, 190, 230, 400]} seed="lb" />
        <g transform="translate(940 676)">{[0, 1, 2, 3, 4].map((r) => Array.from({ length: 6 - r }, (_, k) => <rect key={`${r}${k}`} x={(k - (6 - r) / 2) * 24} y={-r * 24 - 24} width={22} height={22} fill={(r + k) % 2 ? "#4A4A48" : "#77777A"} stroke="#2C2C2B" strokeWidth={3} />))}</g>
        {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${120 + i * 33.6} ${y - (i % 5 ? 26 : 56)}V${y + (i % 5 ? 26 : 56)}`} stroke="#FFFFFF" strokeOpacity={120 + i * 33.6 >= x1 ? 0.8 : 0.2} strokeWidth={i % 5 ? 6 : 11} strokeLinecap="round" />)}
        {g > 0 && g < 1 ? Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${x1 + 60 + 90 * random(`sl${i}`)} ${y - 260 + i * 64}h${200 + 200 * random(`sm${i}`)}`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={8} strokeLinecap="round" />) : null}
        <path d={`M960 ${y}H${x1}`} stroke="#0A2C66" strokeWidth={42} strokeLinecap="round" /><path d={`M960 ${y}H${x1}`} stroke="#FFD84A" strokeWidth={24} strokeLinecap="round" />
        <path d={`M960 ${y - 110}V${y + 110}`} stroke="#E3281E" strokeWidth={20} strokeLinecap="round" />
        <Glow x={150} y={y} r={430 * gl + 30 * Math.sin(f / 4) * gl} o={1} />{gl > 0 ? <Boulder x={160} y={y} s={120 * gl} g={1.2} seed="rx" /> : null}
      </Pic>
      <T x={888} y={y + 190} size={92} edge="#8E1408">1942</T>
      {f >= PL - 4 ? <AbsoluteFill style={{ clipPath: ir < 1 ? `circle(${40 + 1900 * ir}px at 160px ${y}px)` : undefined }}><AbsoluteFill style={{ transform: `scale(${1 + 0.06 * ramp(f, K.end - 16, K.end - 1, (t) => t * t)})`, transformOrigin: "548px 1125px" }}><Sequence from={PL}><Clip name="land" /></Sequence></AbsoluteFill></AbsoluteFill> : null}
      <T x={540} y={1370} size={104} at={K.two} out={K.end - 26} edge="#0A2C66">2 BILLION YEARS</T><T x={540} y={1495} size={116} at={c("late") - 2} out={K.end - 26} color="#FFD84A" edge="#0A2C66">LATE</T>
    </AbsoluteFill>
  );
};

export const Late: React.FC = () => {
  useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shot a={0} b={K.but + 6}>{(f) => <Again f={f} />}</Shot>
      <Shot a={K.but - 4} b={K.were + 6} enter="iris" ox={640} oy={900}>{(f) => <Pile f={f} />}</Shot>
      <Shot a={K.were - 6} b={K.end + 2} enter="left">{(f) => <Back f={f} />}</Shot>
    </AbsoluteFill>
  );
};
