import React from "react";
import { random, Sequence, useCurrentFrame } from "remotion";
import { EarthCut, EARTH_HOT } from "../../../../templates/remotion/EarthCut";
import { Plate } from "../../../../templates/remotion/Film";
import { clamp01, hit, mix, ramp, rnd, springAt, TAU } from "../../../../templates/remotion/math";
import { EXPLORER, Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Arrow, blend, Car, Chip, Cloud, fmt, H, hasPlate, Iris, Pic, rad, serif, T, W } from "./E-kit";

const NAVY = "#1F2C4A", X = 960, Y = 560;
const Soft: React.FC<{ f: number; id: string; y?: number }> = ({ f, id, y = Y }) => (
  <g>
    <defs><radialGradient id={`${id}s`} gradientUnits="userSpaceOnUse" cx={X} cy={y} r={1150}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.4" stopColor="#FFF8EA" /><stop offset="1" stopColor="#EBD3B4" /></radialGradient></defs>
    <rect width={W} height={H} fill={`url(#${id}s)`} />
    {new Array(9).fill(0).map((_, i) => { const p = 1 - ((f / 260 + i / 9) % 1); return <circle key={i} cx={X} cy={y} r={40 + 1150 * p} fill="none" stroke="#D9A868" strokeWidth={2 + 10 * p} opacity={0.32 * Math.sin(Math.PI * p)} />; })}
    {new Array(40).fill(0).map((_, i) => <circle key={i} cx={(random(`sx${i}`) * W + 18 * Math.sin(f / 40 + i))} cy={random(`sy${i}`) * H + 18 * Math.cos(f / 47 + i * 2)} r={3 + 6 * random(`sr${i}`)} fill="#FFFFFF" opacity={0.8} />)}
  </g>
);
const Arrive: React.FC<{ f: number }> = ({ f }) => {
  const p = ramp(f, 0, cue("center", "we're"), (t) => 1 - (1 - t) ** 2), off = -1500 * (1 - p), flash = springAt(f, cue("center", "we're") - 1, 18, 90), go = 420 * (1 - p);
  return (
    <Pic>
      <defs><radialGradient id="arb" gradientUnits="userSpaceOnUse" cx={X} cy={Y} r={1200}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.25" stopColor="#FFE9A8" /><stop offset="0.6" stopColor="#F7A53A" /><stop offset="1" stopColor="#A8420E" /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#arb)" />
      {new Array(54).fill(0).map((_, i) => { const a = (i / 54) * TAU + 0.05 * rnd(`aa${i}`), k = (random(`ak${i}`) + f / 40) % 1, r0 = 90 + 1200 * k * k, l = 140 + 520 * k; return <path key={i} transform={`translate(${X} ${Y}) rotate(${(a * 180) / Math.PI})`} d={`M ${r0} 0 L ${r0 + l * 0.4} ${-10 - 46 * k} L ${r0 + l} 0 L ${r0 + l * 0.4} ${10 + 46 * k} Z`} fill={i % 3 ? "#FFF6D8" : "#E07A1A"} opacity={0.6 * Math.sin(Math.PI * k)} />; })}
      <g transform={`translate(0 ${-off})`}><rect x={X - 46} y={-3200} width={92} height={3200 + Y} rx={46} fill="#3A0F03" opacity={0.75} /><rect x={X - 24} y={-3180} width={48} height={3180 + Y - 20} rx={24} fill="#FFF3CF" />{new Array(60).fill(0).map((_, i) => <line key={i} x1={X - 24} x2={X + (i % 5 ? 4 : 24)} y1={Y - 40 - i * 60} y2={Y - 40 - i * 60} stroke="#7A2A06" strokeWidth={6} />)}
        <circle cx={X} cy={Y} r={64 + 8 * Math.sin(f / 3)} fill="#3A0F03" /><circle cx={X} cy={Y} r={44} fill="#FFFFFF" /></g>
      <path d={`M ${X - 40} ${Y} l -74 -46 v 92 z`} fill="#FFFFFF" stroke="#3A0F03" strokeWidth={8} strokeLinejoin="round" />
      <g opacity={1 - clamp01(flash * 2)}><rect x={300} y={Y - 80} width={510} height={160} rx={80} fill="#3A0F03" opacity={0.9} /><T x={555} y={Y + 32} size={92} fill="#FFF3CF" font={serif}>{`${fmt(go)} km to go`}</T></g>
      <circle cx={X} cy={Y} r={1500 * flash} fill="#FFFAEE" opacity={0.96} />
    </Pic>
  );
};
const Count: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("center", "six"), n = 6371 * ramp(f, a - 8, cueEnd("center", "seventy-one"), (t) => 1 - (1 - t) ** 2.4), sec = springAt(f, cue("center", "center") - 12, 17, 60), num = springAt(f, a - 8, 15, 120), s = springAt(f, cue("center", "we're") + 6, 15, 120), out = 1 - ramp(f, 158, 168), cy = mix(Y, 490, clamp01(sec)), land = hit(f, cueEnd("center", "seventy-one"), 8), lab = springAt(f, cue("center", "center") + 4);
  return (
    <Pic>
      <Soft f={f} id="ct" y={cy} />
      {new Array(72).fill(0).map((_, i) => { const on = i / 72 <= n / 6371; return <line key={i} transform={`translate(${X} ${cy}) rotate(${i * 5})`} y1={-250 - 30 * land} y2={-250 - (i % 6 ? 26 : 50) - 30 * land} stroke={on ? "#D9601C" : "#C9AE8C"} strokeWidth={i % 6 ? 6 : 10} strokeLinecap="round" opacity={out * s} />; })}
      {sec > 0 ? <g><circle cx={X} cy={cy + 20} r={400 * sec} fill="#8A5A30" opacity={0.25} /><EarthCut cx={X} cy={cy} r={400 * sec} id="ctc" crustPx={8} glow={0.7} /></g> : null}
      <circle cx={X} cy={cy} r={(60 + 12 * Math.sin(f / 6)) * (sec > 0 ? 0.75 : 1)} fill="#FF7A1E" opacity={0.3} /><circle cx={X} cy={cy} r={sec > 0 ? 17 : 26} fill="#D9341C" stroke="#FFFFFF" strokeWidth={7} />
      {out > 0 ? <g opacity={out}><T x={X} y={246} size={196} fill={NAVY} font={serif} o={clamp01(num)} s={mix(0.7, 1, num) + 0.05 * land}>{`${fmt(n)} km`}</T></g> : null}
      {lab > 0 ? <g opacity={clamp01(lab)}><path d={`M ${X + 22} ${cy - 10} L 1240 240 H 1440`} fill="none" stroke="#FFFFFF" strokeWidth={12} /><path d={`M ${X + 22} ${cy - 10} L 1240 240 H 1440`} fill="none" stroke={NAVY} strokeWidth={6} /><Chip x={1600} y={240} size={58} bg={NAVY} w={350}>CENTER</Chip></g> : null}
    </Pic>
  );
};
const Room: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const bob = (i: number, k = 16) => `translate(${k * Math.sin(f / 26 + i)} ${k * Math.cos(f / 31 + i * 2)})`, lift = springAt(f, cue("center", "float", 0) - 30, 20, 20);
  if (hasPlate("room")) return <Sequence from={a} layout="none"><Plate name="room" /></Sequence>;
  return (
    <Pic>
      <defs><radialGradient id="rmw" cx="0.42" cy="0.36" r="0.75"><stop offset="0" stopColor="#FFFDF6" /><stop offset="0.6" stopColor="#FBE8CB" /><stop offset="1" stopColor="#D8AE7E" /></radialGradient></defs>
      <rect width={W} height={H} fill="#C98F5A" /><circle cx={960} cy={490} r={880} fill="#E9C79C" /><circle cx={960} cy={480} r={800} fill="url(#rmw)" />
      {[620, 440].map((r) => <circle key={r} cx={960} cy={480} r={r} fill="none" stroke="#D8AE7E" strokeWidth={4} opacity={0.5} />)}{new Array(12).fill(0).map((_, i) => <line key={i} transform={`rotate(${i * 30} 960 480)`} x1={960} x2={960} y1={-140} y2={-300} stroke="#D8AE7E" strokeWidth={5} opacity={0.6} />)}
      <circle cx={420} cy={330} r={150} fill="#8FC9DE" stroke="#FFFFFF" strokeWidth={22} /><path d="M 420 180 V 480 M 270 330 H 570" stroke="#FFFFFF" strokeWidth={12} />
      <g transform={`${bob(1)} translate(1430 610) rotate(${mix(0, 26, lift) + 5 * Math.sin(f / 30)})`}><rect x={-150} y={-190} width={300} height={230} rx={50} fill="#2F7F86" /><rect x={-190} y={-40} width={80} height={150} rx={36} fill="#25686E" /><rect x={110} y={-40} width={80} height={150} rx={36} fill="#25686E" /><rect x={-120} y={-20} width={240} height={90} rx={30} fill="#46A3AB" /><rect x={-130} y={62} width={260} height={56} rx={16} fill="#25686E" /><rect x={-120} y={118} width={20} height={46} fill="#6B3F20" /><rect x={100} y={118} width={20} height={46} fill="#6B3F20" /></g>
      <g transform={`${bob(3)} translate(1470 260) rotate(${mix(0, 118, lift)})`}><path d="M 0 -20 V 210" stroke="#6B3F20" strokeWidth={13} /><path d="M -66 0 L -36 -100 H 36 L 66 0 Z" fill="#F2A32B" /><ellipse cx={0} cy={2} rx={66} ry={13} fill="#FFF3B8" /><ellipse cx={0} cy={212} rx={56} ry={12} fill="#6B3F20" /></g>
      <g transform={`${bob(5, 24)} translate(620 660) rotate(${-34 + 20 * Math.sin(f / 40)})`}><path d="M -44 -50 H 44 V 34 q 0 20 -20 20 H -24 q -20 0 -20 -20 Z" fill="#D8483C" /><path d="M 44 -30 q 40 0 34 30 q -4 26 -34 26" fill="none" stroke="#D8483C" strokeWidth={14} /></g>
      <g transform={bob(6, 26)}><circle cx={680 + 3 * Math.sin(f / 4)} cy={540} r={44 + 3 * Math.sin(f / 5)} fill="#A65A1C" /><circle cx={666} cy={524} r={12} fill="#FFE3B8" /></g>
      {[[1130, 210, 20, "#3B62A8"], [330, 660, -28, "#D8483C"], [1190, 800, 50, "#5B9C5A"]].map(([x, y, r, c], i) => <g key={i} transform={`${bob(i + 7, 22)} translate(${x} ${y}) rotate(${(r as number) + f * 0.2})`}><rect x={-66} y={-46} width={132} height={92} rx={8} fill={c as string} /><rect x={-56} y={34} width={122} height={12} fill="#FFF8E8" /><rect x={-54} y={-34} width={10} height={64} fill="#fff" opacity={0.4} /></g>)}
      <g transform={`${bob(9, 20)} rotate(${(f - a) * 0.9 - 20} 900 480)`}><Person x={900} y={650} h={350} pose="float" t={f} /></g>
    </Pic>
  );
};
const Pull: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("center", "there's") - 8, ev = cue("center", "you", 4), c = springAt(f, cue("center", "cancels") - 4, 14, 90), up = cue("center", "every", 1) - 6, U = springAt(f, up + 2, 14, 110), wob = 10 * Math.sin(f / 3) * (1 - c), grow = springAt(f, cue("center", "planet") - 6, 13, 100), spin = f > up ? (f - up) * 4.6 : 0, R = 560 * mix(0.7, 1, springAt(f, a, 18, 60));
  void ev;
  return (
    <Pic>
      <Soft f={f} id="pl" y={480} />
      <g opacity={1 - 0.75 * clamp01(U)}>{(["crust", "upper", "lower", "outer"] as const).map((k, i) => <circle key={k} cx={X} cy={480} r={R - i * 36} fill="none" stroke={EARTH_HOT[k]} strokeWidth={38} opacity={0.88} />)}
        {new Array(8).fill(0).map((_, i) => <line key={i} transform={`rotate(${i * 45 + 22.5} ${X} 480)`} x1={X} x2={X} y1={480 - R - 24} y2={480 - R + 130} stroke="#FFF8EA" strokeWidth={12} />)}</g>
      {new Array(8).fill(0).map((_, i) => {
        const q = i * 45, s1 = springAt(f, cue("center", "pulling") - 4 + ((i * 3) % 8) * 4, 12, 130) * grow, len = 270 * s1 * (1 - c), un = U;
        return <g key={i} transform={`rotate(${q} ${X} 480)`}>{len > 4 ? <Arrow x1={X} y1={480 - 130} x2={X} y2={480 - 130 - len - wob} w={44} fill="#D9481C" /> : null}{un > 0.02 ? <Arrow x1={X} y1={480 - 175} x2={X} y2={480 - 175 - 130 * un} w={36} fill="#2E6FB5" /> : null}</g>;
      })}
      {U > 0.05 ? new Array(8).fill(0).map((_, i) => { const q = rad(i * 45 - 90), d = 306 + 56; return <Chip key={i} x={X + d * 1.0 * Math.cos(q) * (i % 4 === 2 ? 1.06 : i % 2 ? 1.04 : 1)} y={480 + d * Math.sin(q)} size={44} s={springAt(f, up + 4 + i * 2, 13, 160)} bg={NAVY} w={124}>UP</Chip>; }) : null}
      {c > 0 && U < 0.5 ? <g opacity={clamp01(c) * (1 - clamp01(U * 2))}><circle cx={X} cy={480} r={176 + 10 * Math.sin(f / 7)} fill="none" stroke="#2E6FB5" strokeWidth={9} strokeDasharray="26 18" strokeDashoffset={-f} /><Chip x={X} y={765} size={78} s={c} bg={NAVY} ink="#FFFFFF" w={390}>pull = 0</Chip></g> : null}
      <g transform={`rotate(${spin + 5 * Math.sin(f / 12)} ${X} 480) translate(${wob * 0.6} 0)`}><Person x={X} y={480 + 112} h={236} pose="float" t={f} /></g>
    </Pic>
  );
};
export const Center: React.FC = () => {
  const f = useCurrentFrame(), a = cue("center", "we're") + 4, fl = 209, p = cue("center", "there's") - 10, ez = (t: number) => t * t;
  return (
    <>
      {f < a + 9 ? <Arrive f={f} /> : null}
      {f >= a && f < fl + 20 ? <div style={{ opacity: ramp(f, a - 1, a + 8) }}><Count f={f} /></div> : null}
      {f >= fl && f < p + 18 ? <Iris x={960} y={490} r={ramp(f, fl, fl + 18, ez) * 1300}><div style={{ position: "absolute", inset: 0, transform: `scale(${mix(1.12, 1, ramp(f, fl, p))})` }}><Room f={f} a={fl} /></div></Iris> : null}
      {f >= p ? <Iris x={900} y={480} r={ramp(f, p, p + 16, ez) * 1400}><Pull f={f} /></Iris> : null}
    </>
  );
};

// ---------------- tunnel ----------------
const R = 380, OTHER = { ...EXPLORER, jacket: "#2E9C8E", hat: "", hair: "#3A2418", pants: "#5B3A6E" };
const key = (f: number, k: [number, number][]) => { for (let i = 1; i < k.length; i++) if (f < k[i][0]) return mix(k[i - 1][1], k[i][1], ramp(f, k[i - 1][0], k[i][0])); return k[k.length - 1][1]; };
const Sky: React.FC<{ f: number; id: string }> = ({ f, id }) => <g><defs><linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4FAEE3" /><stop offset="0.6" stopColor="#A9DDF3" /><stop offset="1" stopColor="#E6F6FB" /></linearGradient></defs><rect width={W} height={H} fill={`url(#${id}k)`} /><Cloud x={240 + f * 0.35} y={190} s={1.2} /><Cloud x={1640 - f * 0.2} y={150} s={0.9} /><Cloud x={1560 + f * 0.25} y={820} s={1.3} /><Cloud x={130 + f * 0.2} y={790} s={1} /></g>;
const Tree: React.FC<{ a: number; s?: number; r?: number }> = ({ a, s = 1, r = R }) => <g transform={`rotate(${a}) translate(0 ${-r}) scale(${s})`}><rect x={-4} y={-26} width={8} height={30} fill="#7A4E2A" /><circle cx={0} cy={-40} r={21} fill="#4E9A47" /><circle cx={-7} cy={-46} r={10} fill="#7CC266" /></g>;
const House: React.FC<{ a: number }> = ({ a }) => <g transform={`rotate(${a}) translate(0 ${-R})`}><rect x={-24} y={-36} width={48} height={40} fill="#FFF3DC" /><path d="M -32 -34 L 0 -62 L 32 -34 Z" fill="#D8483C" /><rect x={-6} y={-18} width={13} height={22} fill="#7A4E2A" /></g>;

const Drop: React.FC<{ f: number }> = ({ f }) => {
  const c = (s: string, n = 0) => cue("tunnel", s, n), e = (s: string) => cueEnd("tunnel", s), drill = ramp(f, c("one"), e("about"), (t) => t), open = ramp(f, c("tunnel") - 2, e("through")), cold = ramp(f, c("heat") - 14, e("heat"));
  const j = c("jumped") + 2, mid = c("center"), pop = e("pop") + 4, watch = c("whole") - 8;
  const phi = f < watch ? key(f, [[j, 0], [j + 1, 0]]) + (f < j ? 0 : f < mid ? 84 * ((f - j) / (mid - j)) ** 1.05 : f < 424 ? mix(84, 96, (f - mid) / (424 - mid)) : 96 + 84 * ramp(f, 424, pop, (t) => 1 - (1 - t) ** 1.5)) : 180 * ramp(f, watch + 14, e("minutes") - 14, (t) => t);
  const back = ramp(f, watch - 4, watch + 16), hop = f < watch ? 60 * Math.sin(Math.PI * clamp01((f - pop) / 22)) : 0, jy = -R * Math.cos(rad(phi)) + hop, turn = f < watch ? 180 * ramp(f, pop - 6, pop + 16) : 0, land = ramp(f, pop, pop + 20);
  const follow = ramp(f, mid - 40, mid), zoomOut = ramp(f, 422, 462);
  const z = f < watch ? mix(mix(0.9, 2.3, follow), 1.75, zoomOut) : mix(1.75, 0.92, back), fy = f < watch ? mix(mix(0, jy, follow), R + 10, zoomOut) : mix(R + 10, 0, back);
  const sx = f < watch ? mix(mix(960, 640, ramp(f, 198, 226)), 960, zoomOut) : mix(960, 540, back), sy = f < watch ? mix(mix(492, 480, follow), 540, zoomOut) : mix(540, 480, back);
  const speed = 28000 * (f < 424 ? ramp(f, j, e("thousand"), (t) => t ** 0.85) : 1 - ramp(f, c("slow") - 14, pop)), dial = springAt(f, j - 4, 16, 110) * (1 - ramp(f, 470, 484)), tw = 62 * open;
  const colors = { crust: blend("#6B5140", "#6E7F8F", cold), upper: blend("#D9713A", "#A9CDE0", cold), zone: blend("#C55E30", "#97C0D8", cold), lower: blend("#B94A2C", "#86B3D0", cold), outer: blend("#F2A32B", "#C6DDEE", cold), inner: blend("#FFF3CF", "#F4FAFF", cold) };
  const fast = clamp01((Math.sin(rad(phi)) - 0.3) * 1.5), sw = springAt(f, watch + 2, 15, 110), mins = 38 * ramp(f, c("whole") - 2, e("thirty-eight"), (t) => t);
  return (
    <Pic>
      <Sky f={f} id="dr" />
      <g transform={`translate(${sx} ${sy}) scale(${z}) translate(0 ${-fy})`}>
        <circle r={R + 46} fill="#FFFFFF" opacity={0.3} /><circle cx={8} cy={14} r={R + 6} fill="#2B5C7A" opacity={0.25} />
        <circle r={R + 7} fill="#5FA552" /><EarthCut cx={0} cy={0} r={R} colors={colors} crustPx={10} glow={0.75 * (1 - cold)} id="drc" />
        <House a={-14} /><Tree a={-22} /><Tree a={-27} s={0.8} /><Tree a={24} s={1.1} /><Tree a={33} s={0.8} /><Tree a={158} /><Tree a={203} s={1.1} /><Tree a={212} s={0.8} /><House a={150} /><Tree a={95} /><Tree a={270} s={0.9} />
        {drill > 0 && open < 1 ? <line x1={0} x2={0} y1={-R - 60} y2={-R - 60 + (2 * R + 120) * drill} stroke="#14203A" strokeWidth={8} strokeDasharray="20 14" /> : null}{drill > 0 && drill < 1 ? <path d={`M -16 ${-R - 60 + (2 * R + 120) * drill} h 32 l -16 34 z`} fill="#14203A" /> : null}
        {open > 0 ? <g><rect x={-tw / 2 - 5} y={-R - 7} width={tw + 10} height={2 * R + 14} fill="#14203A" opacity={0.55} /><rect x={-tw / 2} y={-R - 9} width={tw} height={2 * R + 18} fill={blend("#FFE9B8", "#EAF7FD", cold)} /><rect x={-tw / 2} y={-R - 9} width={7} height={2 * R + 18} fill="#14203A" opacity={0.16} />{new Array(25).fill(0).map((_, i) => <line key={i} x1={-tw / 2} x2={tw / 2} y1={-R + (i + 0.5) * (2 * R / 25)} y2={-R + (i + 0.5) * (2 * R / 25)} stroke="#14203A" strokeWidth={2} opacity={0.14} />)}</g> : null}
        <g transform="rotate(180)"><Person x={78} y={-R - 4} h={92} pose={f > pop - 20 ? "fall" : "stand"} t={f * 2.2} outfit={OTHER} lamp={false} flip /></g>
        {f > j && f < pop ? <g>{[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={-24 + i * 8} x2={-24 + i * 8} y1={jy - 40 - 30 * random(`tl${i}`)} y2={jy - 40 - (60 + 200 * random(`tm${i}`)) * fast} stroke={i % 2 ? "#F26B2A" : "#2E6FB5"} strokeWidth={3} strokeLinecap="round" opacity={0.7 * fast} />)}</g> : null}
        {f < watch ? <g transform={`translate(${f < j ? mix(-70, 0, ramp(f, j - 12, j)) : 66 * land} ${f < j ? -R - 6 - 50 * Math.sin(Math.PI * ramp(f, j - 12, j)) : jy + 34 * (1 - land) + (f < j + 12 ? mix(-40, 0, (f - j) / 12) : 0)}) rotate(${turn})`}><Person x={0} y={0} h={f < j ? 92 : mix(74, 92, land)} pose={f < j ? (f > c("if") - 4 ? "lookdown" : "stand") : land >= 1 ? "stand" : "fall"} t={f} /></g>
          : <Person x={0} y={jy + 34} h={78} pose="fall" t={f} />}
      </g>
      <Chip x={1600} y={330} size={62} s={springAt(f, c("no") - 2, 12, 150) * (1 - ramp(f, 208, 216))} bg="#14203A" w={360}>NO AIR</Chip><Chip x={1600} y={470} size={62} s={springAt(f, c("no", 1) - 2, 12, 150) * (1 - ramp(f, 208, 216))} bg="#14203A" ink="#9FD8FF" w={360}>NO HEAT</Chip>
      {dial > 0.01 ? <g transform={`translate(1390 440) scale(${dial})`} opacity={clamp01(dial)}><circle cx={6} cy={14} r={318} fill="#14203A" opacity={0.25} /><circle r={310} fill="#14203A" /><circle r={286} fill="#FFFFFF" />
        {new Array(29).fill(0).map((_, i) => <line key={i} transform={`rotate(${-120 + (i / 28) * 240})`} y1={-270} y2={i % 7 === 0 ? -222 : -246} stroke={i > 23 ? "#D8342B" : "#14203A"} strokeWidth={i % 7 === 0 ? 9 : 5} />)}
        <g transform={`rotate(${-120 + (speed / 28000) * 232 + (speed > 20000 ? 1.5 * Math.sin(f * 1.7) : 0)})`}><path d="M -11 34 L 0 -232 L 11 34 Z" fill="#D8342B" /></g><circle r={26} fill="#14203A" />
        <rect x={-270} y={96} width={540} height={128} rx={30} fill="#14203A" /><T x={0} y={184} size={70} fill="#FFFFFF">{f >= e("thousand") && f < 440 ? "28,000+ km/h" : `${fmt(Math.round(speed / 100) * 100)} km/h`}</T></g> : null}
      {sw > 0 ? <g transform={`translate(1340 500) scale(${sw})`} opacity={clamp01(sw)}><circle cx={8} cy={16} r={330} fill="#14203A" opacity={0.25} /><rect x={-34} y={-402} width={68} height={90} rx={14} fill="#C98A1C" /><rect x={-60} y={-424} width={120} height={44} rx={16} fill="#F2B632" /><circle r={322} fill="#F2B632" /><circle r={286} fill="#FFFDF4" />
        <path d={`M 0 0 L 0 -262 A 262 262 0 ${mins > 30 ? 1 : 0} 1 ${262 * Math.sin((mins / 60) * TAU)} ${-262 * Math.cos((mins / 60) * TAU)} Z`} fill="#F26B2A" opacity={0.3} />
        {new Array(60).fill(0).map((_, i) => <line key={i} transform={`rotate(${i * 6})`} y1={-272} y2={i % 5 ? -254 : -230} stroke="#14203A" strokeWidth={i % 5 ? 4 : 9} />)}
        <g transform={`rotate(${mins * 6})`}><path d="M -10 40 L 0 -246 L 10 40 Z" fill="#D8342B" /></g><circle r={22} fill="#14203A" /><rect x={-190} y={58} width={380} height={130} rx={34} fill="#14203A" /><T x={0} y={152} size={88} fill="#FFFFFF">{`${Math.round(mins)} min`}</T></g> : null}
    </Pic>
  );
};
const Jam: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const s = springAt(f, a, 17, 80), t = f - a;
  return (
    <>
      <Pic><Sky f={f} id="jm" /><path d="M -20 700 Q 480 610 1100 700 V 1100 H -20 Z" fill="#5FA552" /><path d="M -20 742 Q 480 652 1100 742 V 1100 H -20 Z" fill="#7A5138" /><ellipse cx={330} cy={690} rx={96} ry={24} fill="#14203A" />
        <g transform="translate(560 700)"><Person x={0} y={0 - 40 * Math.abs(Math.sin(t / 6))} h={300} pose="fall" t={f * 2} /></g><g transform="translate(760 704)"><Person x={0} y={-30 * Math.abs(Math.sin(t / 6 + 1))} h={280} pose="fall" t={f * 2 + 9} outfit={OTHER} lamp={false} flip /></g>
        <Chip x={450} y={210} size={96} s={springAt(f, a + 4, 13, 140)} bg="#14203A" w={420}>38 min</Chip></Pic>
      <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${1000 + 1000 * (1 - s)}px 0, 1920px 0, 1920px 1080px, ${860 + 1160 * (1 - s)}px 1080px)` }}>
        <Pic>
          <defs><linearGradient id="jms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9784A" /><stop offset="0.6" stopColor="#FBD9A0" /></linearGradient></defs><rect width={W} height={H} fill="url(#jms)" /><circle cx={1700} cy={360} r={90} fill="#FFF3C8" />
          {new Array(11).fill(0).map((_, i) => <g key={i}><rect x={860 + i * 104} y={300 + 160 * random(`bd${i}`)} width={92} height={500} fill={i % 2 ? "#8E5A66" : "#A8707A"} />{[0, 1, 2, 3].map((k) => <rect key={k} x={878 + i * 104} y={480 + k * 50} width={52} height={24} fill="#FFE7A8" opacity={(i + k) % 3 ? 0.75 : 0.2} />)}</g>)}
          <rect x={800} y={600} width={1200} height={500} fill="#4A4F5C" /><path d="M 800 726 H 1960" stroke="#F4EFE0" strokeWidth={9} strokeDasharray="70 50" />
          {[0, 1, 2, 3].map((i) => <g key={i} opacity={0.95}><Car x={960 + i * 280} y={690} h={96} color={["#F4F1E8", "#3B9C74", "#2F7FC1", "#D8342B"][i]} /></g>)}{[0, 1, 2].map((i) => <g key={i}><Car x={1050 + i * 400 + 3 * Math.sin(f / 2 + i)} y={890} h={150} color={["#F2B632", "#D8342B", "#2F7FC1"][i]} /><circle cx={846 + i * 400} cy={824} r={30} fill="#FF3B2B" opacity={0.35 + 0.25 * Math.sin(f / 5 + i)} />{[0, 1].map((k) => { const q = (t / 30 + k / 2 + i * 0.3) % 1; return <circle key={k} cx={842 + i * 400 - 50 * q} cy={868 - 46 * q} r={8 + 22 * q} fill="#E8E0D8" opacity={0.6 * (1 - q)} />; })}</g>)}
          <g transform={`translate(1450 210)`}><Chip x={0} y={0} size={96} s={springAt(f, a + 12, 13, 140)} bg="#8E1713" ink="#FFFFFF" w={420}>{`${Math.min(52, 38 + Math.floor(Math.max(0, t - 18) / 4))} min`}</Chip></g>
        </Pic>
      </div>
      <Pic><line x1={1000 + 1000 * (1 - s)} y1={0} x2={860 + 1160 * (1 - s)} y2={1080} stroke="#FFFFFF" strokeWidth={16} /></Pic>
    </>
  );
};
export const Tunnel: React.FC = () => { const f = useCurrentFrame(), a = cue("tunnel", "that's") - 7; return <>{f < a + 24 ? <Drop f={f} /> : null}{f >= a ? <Iris x={1340} y={500} r={ramp(f, a, a + 14, (t) => t * t) * 1600}><Jam f={f} a={a} /></Iris> : null}</>; };
