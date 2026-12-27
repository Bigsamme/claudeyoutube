import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Ash, FlyIn, Mount, Palm, SeaLines } from "./bits";
import { cue, cueEnd, len } from "./film";
import { clamp01, H, Man, mix, num, out3, POSE, ramp, S, serif, springAt, T, W } from "./kit";
import { WorldInner } from "./World";

const c = (p: string) => cue("waves", p), e = (p: string) => cueEnd("waves", p);
const SOUND = c("the sound"), DEAD = c("wasn't"), UP = c("The eruption threw"), TALL = c("as tall"), TEN = e("ten-story"), MORE = c("More than"), CUT = c("More than") + 6, N36 = c("thirty-six"), DIED = c("people died"), END = len("waves");

/** Storm coast. First the sea draws back, then it returns as a wall as high as a ten-storey building. */
const Coast: React.FC<{ f: number }> = ({ f }) => {
  const back = ramp(f, DEAD - 4, UP - 6), rise = ramp(f, UP - 2, TEN, (t) => t * t * (3 - 2 * t)), wash = ramp(f, MORE - 1, CUT + 1, (t) => t * t), HZ = 640, G = 1490;
  const shore = mix(1330, 800, back) + 6 * Math.sin(f / 10), b = springAt(f, c("waves as") - 2, 15, 90), top = mix(G - 40, G - 1000, rise), cx = mix(150, 330, rise) + wash * 1500, FL = 100;
  const lit = Math.min(10, Math.floor(10 * rise + 0.3));
  const foam = (y: number, k: number) => `M ${cx - 700} ${y} C ${cx - 300} ${y + 40 * k} ${cx - 40} ${y + 30} ${cx + 120 * k} ${y + 160}`;
  return (
    <AbsoluteFill style={{ translate: `${Math.sin(f * 1.9) * 5 * rise * (1 - rise) * 3}px ${Math.cos(f * 2.3) * 5 * rise * (1 - rise) * 3}px` }}><S>
      <defs>
        <linearGradient id="wvs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3C302C" /><stop offset="0.6" stopColor="#7E6448" /><stop offset="1" stopColor="#C9A871" /></linearGradient>
        <linearGradient id="wvw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6E8F78" /><stop offset="0.35" stopColor="#2F6B5E" /><stop offset="1" stopColor="#174840" /></linearGradient>
        <linearGradient id="wvb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A7452" /><stop offset="1" stopColor="#5A4934" /></linearGradient>
        <linearGradient id="wvc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#123F3A" /><stop offset="0.6" stopColor="#1F6B5E" /><stop offset="1" stopColor="#4FA48C" /></linearGradient>
        <linearGradient id="wvh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E9EEF2" /><stop offset="1" stopColor="#A9B6C2" /></linearGradient>
        <clipPath id="wvk"><rect y={-50} width={W} height={HZ + 50} /></clipPath>
      </defs>
      <rect x={-20} y={-20} width={W + 40} height={HZ + 40} fill="url(#wvs)" />
      <Ash x={730} y={555} w={330} h={560} f={f} n={40} dark="#40353A" light="#7C6C68" seed="wv" />
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={random(`hx${i}`) * 1200 - 60 + f * 0.7} cy={40 + i * 48} rx={300} ry={44} fill="#2F2624" opacity={0.3} />)}
      <Mount x={730} y={HZ + 2} w={230} h={96} f={f} id="wvm" a="#6B5048" b="#2A2024" />
      <g clipPath="url(#wvk)">{[0, 1, 2, 3].map((i) => { const a = clamp01((f + 14 - i * 9) / 46), o = (1 - a) * (1 - ramp(f, SOUND, DEAD + 16)); return <circle key={i} cx={730} cy={550} r={40 + a * 900} fill="none" stroke="#FFF3CF" strokeWidth={10 + a * 22} opacity={o} />; })}</g>
      {/* sea floor laid bare */}
      <rect x={-20} y={HZ} width={W + 40} height={H - HZ + 20} fill="url(#wvb)" />
      {Array.from({ length: 60 }, (_, i) => { const t = random(`dy${i}`) ** 1.3, y = mix(820, 1500, t), s = mix(0.3, 1.2, t); return i % 3 ? <path key={i} d={`M ${random(`dx${i}`) * W} ${y} q ${40 * s} ${-9 * s} ${90 * s} 0`} fill="none" stroke="#C8B48C" strokeOpacity={0.5} strokeWidth={5 * s} strokeLinecap="round" /> : <g key={i} transform={`translate(${random(`dx${i}`) * W} ${y}) scale(${s})`}><ellipse cx={4} cy={6} rx={42} ry={12} fill="#2F2418" opacity={0.5} /><path d="M -34 4 Q -30 -26 0 -28 Q 34 -24 38 6 Z" fill="#6B5B4C" /><path d="M -34 4 Q -30 -26 0 -28 Q -14 -10 -8 5 Z" fill="#94826C" /></g>; })}
      {[[210, 960, 0.6], [620, 1130, 1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y + 14 * (1 - back) - (1 - back) * 20}) scale(${s}) rotate(${(i ? 14 : -12) * back})`}><path d="M -150 -30 Q 0 30 160 -44 L 118 30 Q 0 52 -110 28 Z" fill="#5A3420" /><path d="M -154 -32 Q 0 28 164 -46" fill="none" stroke="#D9A066" strokeWidth={9} /><rect x={-6} y={-210} width={11} height={210} fill="#3E2616" /><path d="M 6 -204 Q 96 -120 100 -34 L 6 -26 Z" fill="#C9B48A" /></g>)}
      {/* sea */}
      <path d={`M -20 ${HZ} H ${W + 20} V ${shore - 14} Q ${W * 0.75} ${shore + 34} ${W * 0.5} ${shore} T -20 ${shore + 10} Z`} fill="url(#wvw)" /><path d={`M ${W + 20} ${shore - 14} Q ${W * 0.75} ${shore + 34} ${W * 0.5} ${shore} T -20 ${shore + 10}`} fill="none" stroke="#EAF2E4" strokeWidth={mix(20, 9, back)} strokeLinecap="round" />
      <clipPath id="wvq"><rect y={HZ} width={W} height={Math.max(1, shore - HZ - 14)} /></clipPath><g clipPath="url(#wvq)"><SeaLines y0={HZ + 4} y1={1300} f={-f * (1 + 3 * back)} n={80} color="#E4F2E2" op={0.45} /></g>
      {/* beach and ten storeys */}
      <path d={`M -20 1450 Q 300 1398 620 1430 T ${W + 20} 1400 V ${H + 20} H -20 Z`} fill="#3E4A2C" /><path d={`M -20 1520 Q 300 1470 620 1492 T ${W + 20} 1480 V ${H + 20} H -20 Z`} fill="#2A3420" />
      <Palm x={90} y={1500} h={390} f={f * 1.6} leaf="#24482C" leaf2="#3F6B3A" dark="#3E2C1E" />
      {b > 0 ? <g transform={`translate(0 ${(1 - b) * 1100})`}><rect x={650} y={G - 1000} width={320} height={1000} fill="url(#wvh)" /><rect x={930} y={G - 1000} width={40} height={1000} fill="#7E8C99" />
        {Array.from({ length: 10 }, (_, i) => <g key={i}><rect x={650} y={G - (i + 1) * FL} width={320} height={9} fill="#6C7A88" />{[0, 1, 2, 3].map((q) => <rect key={q} x={676 + q * 64} y={G - (i + 1) * FL + 26} width={42} height={52} rx={4} fill={i < lit ? "#FFD23A" : "#4E6072"} />)}</g>)}
        <rect x={636} y={G - 1014} width={348} height={20} fill="#5A6876" /></g> : null}
      {/* the wall of water */}
      {rise > 0 ? <g>
        <path d={`M -900 ${H + 20} V ${top + 120} C ${cx - 560} ${top + 70} ${cx - 260} ${top - 14} ${cx - 40} ${top} C ${cx + 120} ${top + 4} ${cx + 236} ${top + 72 * rise} ${cx + 262} ${top + 210 * rise} C ${cx + 196} ${top + 120 * rise} ${cx + 90} ${top + 150 * rise} ${cx + 60} ${top + 300 * rise} C ${cx + 30} ${mix(top, G, 0.55)} ${cx + 110} ${mix(top, G, 0.85)} ${cx + 230} ${G + 40} Q ${cx + 420} ${G + 66} ${W + 1700} ${G + 60} V ${H + 20} Z`} fill="url(#wvc)" />
        {Array.from({ length: 13 }, (_, i) => { const y = top + 110 + i * 105 - ((f * 5) % 105), k = clamp01((y - top) / 1000); return y > top + 60 && y < G + 260 ? <path key={i} d={foam(y, 0.5 + k * 0.5)} fill="none" stroke="#BFE6D2" strokeOpacity={0.35} strokeWidth={8} strokeLinecap="round" clipPath="url(#wvz)" /> : null; })}
        <clipPath id="wvz"><path d={`M -900 ${H} V ${top + 120} C ${cx - 560} ${top + 70} ${cx - 260} ${top} ${cx - 40} ${top + 20} L ${cx + 40} ${top + 300 * rise} L ${cx + 70} ${H} Z`} /></clipPath>
        <path d={`M ${cx - 420} ${top + 48} C ${cx - 220} ${top - 8} ${cx - 120} ${top - 6} ${cx - 40} ${top} C ${cx + 120} ${top + 4} ${cx + 236} ${top + 72 * rise} ${cx + 262} ${top + 210 * rise}`} fill="none" stroke="#F4FAF2" strokeWidth={30} strokeLinecap="round" />
        {Array.from({ length: 34 }, (_, i) => { const q = random(`fq${i}`), a = (f * 0.03 + random(`fa${i}`)) % 1, x = cx - 260 + q * 540, y = top + (q > 0.55 ? (q - 0.55) * 420 * rise : 20 * (0.55 - q)); return <circle key={i} cx={x + a * 50} cy={y - 26 + a * 110} r={(8 + 20 * random(`fr${i}`)) * (1 - a * 0.7)} fill="#F4FAF2" opacity={0.9 * (1 - a)} />; })}
        <ellipse cx={cx + 190} cy={G + 40} rx={260} ry={34} fill="#EAF5EC" opacity={0.75} />
      </g> : null}
      {f > TALL - 6 && f < MORE ? (() => { const s = springAt(f, TALL - 6, 16, 120), y0 = G - 4, y1 = mix(y0 - 60, G - 1000, Math.min(rise, 1)); return <g opacity={s} stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round"><path d={`M 606 ${y0} V ${y1} M 584 ${y0} H 628 M 584 ${y1} H 628`} strokeWidth={11} fill="none" stroke="#0E2B28" opacity={0.6} transform="translate(3 4)" /><path d={`M 606 ${y0} V ${y1} M 584 ${y0} H 628 M 584 ${y1} H 628`} strokeWidth={9} fill="none" /></g>; })() : null}
      <rect x={-20} y={-20} width={W + 40} height={H + 40} fill="#123F3A" opacity={ramp(f, CUT - 4, CUT + 1)} />
    </S>
      {f < MORE ? <><T x={330} y={1010} size={190} at={TALL} color="#FFFFFF" edge="#0E2B28" w={18} font={serif}>{num(30 * ramp(f, UP, TEN))} m</T><T x={810} y={430} size={76} at={c("ten-story") - 2} color="#FFFFFF" edge="#2A2024" w={12}>10 STORIES</T></> : null}
    </AbsoluteFill>
  );
};

const HOMES = Array.from({ length: 36 }, (_, i) => { const row = i < 7 ? 0 : i < 16 ? 1 : i < 26 ? 2 : 3, k = [i, i - 7, i - 16, i - 26][row], n = [7, 9, 10, 10][row]; return { row, x: 70 + ((k + 0.5) / n) * 940 + (random(`vx${i}`) - 0.5) * 34, y: [800, 905, 1025, 1165][row] + (random(`vy${i}`) - 0.5) * 34, s: [0.55, 0.7, 0.88, 1.08][row] }; });
const ORDER = HOMES.map((_, i) => i).sort((a, b) => random(`vo${a}`) - random(`vo${b}`));
/** Evening village on the coast. One lamp for every thousand people; they go out one by one. */
const Lights: React.FC<{ f: number }> = ({ f }) => {
  const T0 = N36 - 4, T1 = e("died") - 2, show = ramp(f, CUT + 2, N36 + 9);
  return (
    <AbsoluteFill><S>
      <defs><linearGradient id="lts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B2A3E" /><stop offset="0.55" stopColor="#4A5666" /><stop offset="1" stopColor="#A08672" /></linearGradient><linearGradient id="ltw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4C6470" /><stop offset="1" stopColor="#12262F" /></linearGradient><radialGradient id="ltg"><stop offset="0" stopColor="#FFD98A" stopOpacity={0.85} /><stop offset="0.35" stopColor="#FFB04A" stopOpacity={0.35} /><stop offset="1" stopColor="#FFB04A" stopOpacity={0} /></radialGradient></defs>
      <rect width={W} height={900} fill="url(#lts)" />
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={random(`lx${i}`) * W + f * 0.3} cy={470 + i * 42} rx={360} ry={18} fill="#C7A890" opacity={0.14} />)}
      <path d="M 0 720 Q 160 590 330 660 Q 470 560 640 650 Q 820 540 1080 680 V 1000 H 0 Z" fill="#46525C" /><path d="M 0 790 Q 220 690 430 760 Q 700 670 1080 770 V 1100 H 0 Z" fill="#37444C" /><path d="M 0 880 Q 300 800 600 860 T 1080 850 V 1200 H 0 Z" fill="#2C3A40" /><path d="M 0 1000 Q 260 920 560 980 T 1080 960 V 1330 H 0 Z" fill="#233035" /><path d="M 0 1130 Q 300 1060 600 1110 T 1080 1100 V 1330 H 0 Z" fill="#1A262A" />
      <path d="M 0 1290 Q 270 1252 540 1276 T 1080 1262 V 1920 H 0 Z" fill="url(#ltw)" /><SeaLines y0={1290} y1={1920} f={f * 0.5} n={60} color="#C9DDE2" op={0.25} />
      {[[24, 1240, 330], [1050, 1240, 400], [500, 1090, 170], [880, 1010, 150]].map(([x, y, h]) => <Palm key={x} x={x} y={y} h={h} f={f * 0.6} flip={x > 600} dark="#141D20" leaf="#141D20" leaf2="#1C282B" />)}
      {HOMES.map((h, i) => {
        const at = mix(T0, T1, ORDER.indexOf(i) / 35), on = 1 - ramp(f, at - 4, at + 5), fl = 0.92 + 0.08 * Math.sin(f / 4 + i * 2);
        return <g key={i}><g transform={`translate(${h.x} ${h.y}) scale(${h.s})`}><path d="M -40 -30 L 0 -66 L 40 -30 Z" fill="#11191C" /><rect x={-29} y={-32} width={58} height={36} fill="#182225" /><path d="M -29 4 V 20 M 29 4 V 20 M 0 4 V 20" stroke="#11191C" strokeWidth={5} /><rect x={-11} y={-25} width={22} height={24} rx={2} fill="#FFD98A" opacity={on} /><rect x={-11} y={-25} width={22} height={24} rx={2} fill="#2A363A" opacity={1 - on} />{on > 0.01 ? <circle cy={-13} r={86} fill="url(#ltg)" opacity={on * fl} /> : null}</g>
          {h.row === 3 && on > 0.01 ? [0, 1, 2, 3].map((q) => <ellipse key={q} cx={h.x + Math.sin(f / 7 + q + i) * 5} cy={1310 + q * 38} rx={26 - q * 5} ry={5} fill="#FFC76A" opacity={on * 0.5 * (1 - q / 4)} />) : null}</g>;
      })}
      <rect width={W} height={H} fill="#0C151C" opacity={0.22 * ramp(f, T0, T1)} /><rect width={W} height={H} fill="#123F3A" opacity={1 - ramp(f, CUT, CUT + 5)} />
    </S>
      <div style={{ opacity: show, position: "absolute", inset: 0, translate: `0px ${(1 - show) * 16}px` }}><T x={540} y={290} size={200} color="#FFFFFF" font={serif}>36,000+</T><T x={540} y={425} size={62} color="#F4E3C8" track="0.06em">people</T></div>
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#123F3A", overflow: "hidden" }}>{f < CUT + 1 ? <Coast f={f} /> : <Lights f={f} />}</AbsoluteFill>;
};
export const Waves: React.FC = () => <FlyIn from={WorldInner} last={len("world") - 1} x={540} y={800}><Inner /></FlyIn>;
export const WavesInner = Inner;
void out3; void Man; void POSE; void DIED; void END;
