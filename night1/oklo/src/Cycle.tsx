import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { cue, cueEnd } from "./film";
import { Ball, Boulder, Burst, Clip, Cross, Defs, Glow, INK, Layers, LG, Lens, Neutron, Pic, Shadow, Shot, Steam, T, TAU, U5, clamp01, lin, mix, poly, ramp, random, springAt, type Pt } from "./kit";

const c = (p: string, n = 0) => cue("cycle", p, n), e = (p: string, n = 0) => cueEnd("cycle", p, n);
const K = {
  genius: c("genius"), part: c("part"), it: c("it couldn't"), blow: c("blow up"), the: c("the reaction heated"), boiled: c("boiled"), no: c("no water"), stop: c("reaction stopped"), then: c("then the rock"), cooled: c("cooled"), seep: c("water seeped"), again: c("started again"), sci: c("scientists"), timing: c("timing"), gas: c("gas"), trap: c("trapped"), t30: c("thirty"), on: e("minutes on"), two: c("two and"), off: e("hours off"), over: c("over and"), gey: c("geyser"), end: 719,
};

const SwitchShot: React.FC<{ f: number }> = ({ f }) => {
  const seq = [K.genius - 2, K.part - 6], n = seq.filter((q) => f >= q).length, p = springAt(f, seq[Math.max(0, n - 1)], 12, 260), up = n === 0 ? 1 : n === 1 ? 1 - p : p, g = clamp01(up);
  return (
    <Pic><Defs /><defs><LG id="cy-s" c={["#FFE7B8", "#FFC98A", "#F2A05C"]} /></defs><rect width={1080} height={1920} fill="url(#cy-s)" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d="M540 800L440 -700H640Z" fill="#FFFFFF" opacity={0.18} transform={`rotate(${i * 25.7 + f * 0.6} 540 800)`} />)}
      <path d="M-20 1360Q540 1290 1100 1370V1960H-20Z" fill="#B5613A" /><Shadow x={540} y={1430} rx={520} ry={70} />
      <Boulder x={540} y={860} s={440} ry={1.14} g={0.12 + g * (0.95 + 0.12 * Math.sin(f / 3))} seed="sw3" />
      <g transform="translate(540 840)"><rect x={-172} y={-292} width={344} height={584} rx={64} fill="#0A1A2E" opacity={0.4} transform="translate(0 18)" /><rect x={-172} y={-292} width={344} height={584} rx={64} fill="#F4F7FA" stroke={INK} strokeWidth={14} />{[[-128, -248], [128, -248], [-128, 248], [128, 248]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={18} fill="#AEBAC5" /><path d={`M${x - 11} ${y - 6}L${x + 11} ${y + 6}`} stroke={INK} strokeWidth={5} /></g>)}
        <rect x={-74} y={-190} width={148} height={380} rx={74} fill={g > 0.5 ? U5 : "#8B97A3"} stroke={INK} strokeWidth={12} />
        <g transform={`translate(0 ${mix(104, -104, up)})`}><circle r={104} fill="#FFFFFF" stroke={INK} strokeWidth={12} /><circle r={74} fill={g > 0.5 ? "#D9F0FF" : "#DDE3E8"} /><path d="M-34 -40Q0 -70 34 -40" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" /></g></g>
      {seq.map((q) => <Burst key={q} x={540} y={840} f={f} at={q + 4} r={400} c="#FFFFFF" n={18} />)}
    </Pic>
  );
};

const star = (n: number, a: number, b: number, r0: number, seed: string): Pt[] => Array.from({ length: n * 2 }, (_, i) => { const q = (i / (n * 2)) * TAU + r0, r = i % 2 ? b : a * (0.82 + 0.3 * random(seed + i)); return [Math.cos(q) * r, Math.sin(q) * r]; });
const Boom: React.FC<{ f: number }> = ({ f }) => {
  const s = springAt(f, K.it + 1, 11, 190), j = 1 + 0.03 * Math.sin(f * 1.3), grey = ramp(f, K.blow + 2, K.blow + 12);
  return (
    <Pic><Defs /><rect width={1080} height={1920} fill="#FFD84A" />{Array.from({ length: 150 }, (_, i) => <circle key={i} cx={(i % 10) * 120 + (Math.floor(i / 10) % 2) * 60} cy={Math.floor(i / 10) * 132} r={26} fill="#FFC21A" />)}
      <g transform={`translate(540 800) scale(${s * j})`} opacity={1 - 0.35 * grey}><path d={poly(star(13, 560, 330, 0.1, "b1"))} fill="#E3281E" stroke={INK} strokeWidth={20} strokeLinejoin="round" /><path d={poly(star(12, 410, 240, 0.3, "b2"))} fill="#FF8A1F" /><path d={poly(star(11, 280, 160, 0.6, "b3"))} fill="#FFF3B0" /></g>
      {Array.from({ length: 12 }, (_, i) => { const a = i * 0.52 + 0.2, q = 380 * s + (f - K.it) * 2.2; return <path key={i} d="M-26 -18L20 -28L32 14L-10 28Z" fill="#8E5A3C" stroke={INK} strokeWidth={7} transform={`translate(${540 + Math.cos(a) * q} ${800 + Math.sin(a) * q * 1.1}) rotate(${f * 6 + i * 40})`} />; })}
      <Cross x={540} y={800} r={390} f={f} at={K.blow - 3} w={100} c="#1577A8" n={6} />
    </Pic>
  );
};

/** The chamber plate and what the neutrons do in it. */
const ORE: Pt = [540, 1240];
const Chamber: React.FC<{ f: number }> = ({ f }) => {
  const wet = f < K.boiled + 18, dry = ramp(f, K.no - 4, K.no + 6) * (1 - ramp(f, K.stop + 16, K.then)), back = ramp(f, K.again - 6, K.again + 8), kk = clamp01((wet ? 1 - ramp(f, K.boiled - 6, K.boiled + 18) : 0) + back);
  return (
    <AbsoluteFill>
      <Sequence from={K.the}><Clip name="chamber" /></Sequence>
      <Pic><Defs />
        {kk > 0 ? Array.from({ length: 7 }, (_, i) => { const p = (f / 34 + i / 7) % 1, a = -2.6 + i * 0.36, q = (n: number) => 38 * Math.sin(n * 2.7 + i * 3), seg = p * 4, s = Math.floor(seg), u = seg - s, X = (n: number) => 540 + Math.cos(a) * n * 78 + q(n), Y = (n: number) => 1130 + Math.sin(a) * n * 74 + q(n + 5) * 0.5; return <Neutron key={i} x={mix(X(s), X(s + 1), u)} y={mix(Y(s), Y(s + 1), u)} r={15} o={kk * Math.sin(Math.PI * p)} />; }) : null}
        {dry > 0 ? Array.from({ length: 9 }, (_, i) => { const p = ((f - K.no) / 13 + i / 9 + 9) % 1, a = -2.75 + (i * 0.62) % 2.4, dx = Math.cos(a), dy = Math.sin(a), q = 120 + p * 1150, y = ORE[1] - 60 + dy * q; return <Neutron key={i} x={ORE[0] + dx * q} y={y} r={20} dx={dx} dy={dy} tail={Math.min(q - 100, 250)} o={dry} />; }) : null}
      </Pic>
      <T x={540} y={170} size={116} at={K.boiled} out={K.no - 8} edge="#0A2C66">BOILS AWAY</T>
      <T x={540} y={170} size={116} at={K.stop + 8} out={K.then - 2} color="#FFD84A" edge="#4A1408">STOPPED</T>
      <T x={540} y={170} size={116} at={K.cooled - 1} out={K.seep - 6} edge="#2B3A4A">COOLS DOWN</T>
      <T x={540} y={170} size={98} at={K.seep} out={K.again - 8} color="#BDF0FF" edge="#0B4A7A">WATER RETURNS</T>
      <T x={540} y={170} size={116} at={K.again - 1} color="#FFFFFF" edge="#0A2C66">ON AGAIN</T>
    </AbsoluteFill>
  );
};

const Gas: React.FC<{ f: number }> = ({ f }) => {
  const z = ramp(f, K.timing - 14, K.gas - 2), R = mix(150, 440, z), y = mix(980, 800, z), s = R / 440, cl = springAt(f, K.trap, 13, 160);
  return (
    <>
      <Pic><Defs /><rect width={1080} height={1920} fill="#CFE8D8" /><Layers y={-30} cols={["#D9A878", "#B9754A", "#8FA37C", "#D3905C", "#A8613C", "#C98B5C", "#8E5236"]} hs={[260, 260, 240, 260, 260, 280, 440]} seed="gs" />
        <Glow x={540} y={900} r={760} o={0.25} />
        <Lens id="cy-l" x={540} y={y} r={R} a={52} bg="#F3E2C6"><g transform={`translate(540 ${y}) scale(${s})`}>
          {[["M-460 -420L-120 -460L-40 -230L-300 -120L-480 -200Z", "#E8B98A"], ["M-120 -460L330 -470L250 -240L-40 -230Z", "#F2D3A4"], ["M330 -470L480 -200L250 -240Z", "#D99C6C"], ["M-480 -200L-300 -120L-330 170L-480 260Z", "#C98456"], ["M480 -200L250 -240L300 150L480 230Z", "#E3AE7C"], ["M-330 170L-160 300L-220 480L-480 460L-480 260Z", "#EBC394"], ["M-160 300L190 310L240 480L-220 480Z", "#D0905F"], ["M190 310L300 150L480 230V480H240Z", "#F0CFA0"]].map(([q, col]) => <path key={q} d={q} fill={col} stroke="#8E5A3C" strokeWidth={12} strokeLinejoin="round" />)}
          <path d="M-300 -120L-40 -230L250 -240L300 150L190 310L-160 300L-330 170Z" fill="#BFE3D2" stroke="#3E7F6B" strokeWidth={16} strokeLinejoin="round" /><path d="M-300 -120L-120 0L-160 300M-40 -230L60 -60L250 -240M60 -60L190 310" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={9} fill="none" />
          <circle cx={0} cy={40} r={178 + 5 * Math.sin(f / 6)} fill="#F7F0FF" stroke="#7A3FD0" strokeWidth={14} />
          {Array.from({ length: 13 }, (_, i) => { const a = i * 2.4 + f * 0.012 * (i % 2 ? 1 : -1), q = 34 + 108 * Math.sqrt((i + 0.4) / 13); return <Ball key={i} x={Math.cos(a) * q + 8 * Math.sin(f / 4 + i * 2)} y={40 + Math.sin(a) * q + 8 * Math.cos(f / 5 + i * 3)} r={29} k="vi" />; })}
          <path d="M-116 -40Q-84 -104 -20 -114" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" fill="none" />
          {cl > 0 ? <circle cx={0} cy={40} r={mix(330, 206, cl)} fill="none" stroke="#FFD84A" strokeWidth={16} strokeDasharray="70 36" transform={`rotate(${f * 1.4} 0 40)`} opacity={Math.min(1, cl * 1.5)} /> : null}
        </g></Lens>
      </Pic>
      <T x={540} y={200} size={170} at={K.gas - 1} color="#FFFFFF" edge="#5522A0">XENON</T>
    </>
  );
};

const arc = (r: number, a0: number, a1: number) => { const p = (a: number) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`; return `M0 0L${p(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}Z`; };
const Dial: React.FC<{ f: number }> = ({ f }) => {
  const A = TAU / 6, a = ramp(f, K.t30 - 3, K.on - 8, lin) * A, b = ramp(f, K.two - 2, K.off - 8, lin) * (TAU - A - 0.001), h = a + b, on = h <= A + 0.001 && f > K.t30 - 3;
  return (
    <>
      <Pic><Defs /><defs><radialGradient id="cy-d" cx="0.5" cy="0.42" r="0.85"><stop offset="0" stopColor={on ? "#D9F1FF" : "#F1F3F5"} /><stop offset="1" stopColor={on ? "#6FBDF2" : "#B4BEC8"} /></radialGradient></defs><rect width={1080} height={1920} fill="url(#cy-d)" />
        <g transform="translate(540 850)"><circle r={452} fill="#0A1A2E" opacity={0.22} transform="translate(0 22)" /><circle r={452} fill="#FFFFFF" stroke={INK} strokeWidth={20} />
          {a > 0.01 ? <path d={arc(424, 0, a)} fill={U5} /> : null}{b > 0.01 ? <path d={arc(424, A, A + b)} fill="#8B97A3" /> : null}
          {Array.from({ length: 36 }, (_, i) => <rect key={i} x={-5} y={-438} width={10} height={i % 6 ? 26 : 58} fill={INK} transform={`rotate(${i * 10})`} />)}
          <g transform={`rotate(${(h * 360) / TAU})`}><path d="M0 0V-396" stroke="#FFFFFF" strokeWidth={24} strokeLinecap="round" /><path d="M0 0V-396" stroke="#E3281E" strokeWidth={14} strokeLinecap="round" /></g><circle r={212} fill="#FFFFFF" stroke={INK} strokeWidth={14} /></g>
        <Boulder x={540} y={850} s={138} g={on ? 1 + 0.15 * Math.sin(f / 3) : 0} seed="rx" />
      </Pic>
      <T x={540} y={180} size={150} at={K.t30} out={K.two} edge="#0B3FA8">30 min ON</T><T x={540} y={180} size={150} at={K.two + 6} edge="#3E4A56">2.5 h OFF</T>
    </>
  );
};

const Geyser: React.FC<{ f: number }> = ({ f }) => {
  const per = 25, g = f - K.over + 4, ph = ((g % per) + per) % per, h = ramp(ph, 0, 6) * (1 - ramp(ph, 12, per)), H = 900 * h;
  return (
    <Pic><Defs /><defs><LG id="cy-g" c={["#4FB0EA", "#A9DDF6", "#FFF0CC"]} /></defs><rect width={1080} height={1920} fill="url(#cy-g)" /><circle cx={880} cy={210} r={90} fill="#FFF1A8" /><circle cx={880} cy={210} r={150} fill="#FFF1A8" opacity={0.35} />
      <path d="M-20 1010L170 820L330 940L520 780L760 960L930 850L1100 980V1300H-20Z" fill="#7FA9B8" /><path d="M-20 1080Q300 1010 620 1070T1100 1050V1960H-20Z" fill="#8CBF6A" /><path d="M-20 1190Q400 1120 1100 1190V1960H-20Z" fill="#D9A05C" /><path d="M-20 1440Q500 1380 1100 1450V1960H-20Z" fill="#B9753F" />
      <ellipse cx={300} cy={1260} rx={250} ry={52} fill="#F4E3C0" /><ellipse cx={300} cy={1254} rx={170} ry={34} fill="#2FA8CC" /><path d="M190 1240Q220 1150 266 1140H334Q380 1150 410 1240Q300 1272 190 1240Z" fill="#EAD2A2" stroke="#B98E54" strokeWidth={8} /><ellipse cx={300} cy={1146} rx={38} ry={11} fill="#2C6C82" />
      <path d={`M272 1146Q280 ${1146 - H * 0.6} ${236 - 50 * h} ${1146 - H}Q300 ${1100 - H * 1.12} ${364 + 50 * h} ${1146 - H}Q320 ${1146 - H * 0.6} 328 1146Z`} fill="#E9FAFF" stroke="#8FD6EE" strokeWidth={8} /><path d={`M292 1146Q296 ${1146 - H * 0.6} 300 ${1146 - H * 0.92}Q304 ${1146 - H * 0.6} 308 1146Z`} fill="#6CC8E8" />
      {Array.from({ length: 30 }, (_, i) => { const q = (n: number) => random(`gy${i}${n}`), t = clamp01((ph - 3 - q(0) * 5) / 19), vx = (q(1) - 0.5) * 430; return t <= 0 || t >= 1 ? null : <circle key={i} cx={300 + vx * t} cy={1146 - 840 * (1 - (1 - Math.min(1, t * 2.6)) ** 2) + 980 * Math.max(0, t - 0.32) ** 1.7} r={12 + 22 * q(2)} fill={i % 3 ? "#FFFFFF" : "#8FD6EE"} opacity={1 - t * 0.7} />; })}
      <Steam f={f * 1.5} n={16} x0={180} x1={420} y0={1000} y1={150} r={86} o={0.5 * h + 0.12} />
      <Shadow x={775} y={1392} rx={270} ry={40} /><Boulder x={775} y={1190} s={228} g={0.06 + 1.15 * h} seed="rx" />
      <Burst x={775} y={1180} f={ph} at={2} r={300} c="#DFF6FF" d={14} />
    </Pic>
  );
};

export const Cycle: React.FC = () => {
  useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shot a={0} b={K.it + 6}>{(f) => <SwitchShot f={f} />}</Shot>
      <Shot a={K.it - 4} b={K.the + 12} enter="zoom">{(f) => <Boom f={f} />}</Shot>
      <Shot a={K.the} b={K.sci + 8} enter="iris" ox={540} oy={1150}>{(f) => <Chamber f={f} />}</Shot>
      <Shot a={K.sci - 5} b={K.t30 + 4} enter="left">{(f) => <Gas f={f} />}</Shot>
      <Shot a={K.t30 - 7} b={K.over + 6} enter="iris" ox={540} oy={850}>{(f) => <Dial f={f} />}</Shot>
      <Shot a={K.over - 4} b={K.end + 9} enter="up">{(f) => <Geyser f={f} />}</Shot>
    </AbsoluteFill>
  );
};
