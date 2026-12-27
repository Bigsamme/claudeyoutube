import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Dial, PushUp } from "./bits";
import { FarInner } from "./Far";
import { cue, cueEnd, len } from "./film";
import { clamp01, Globe, H, hit, KRAK, mix, orb, out3, Pt, ramp, S, serif, springAt, Stars, T, W } from "./kit";

const c = (p: string) => cue("world", p), e = (p: string) => cueEnd("world", p);
const HEAR = c("hear"), STOP = e("stop"), WS = c("Weather stations"), WENT = c("It went"), THREE = e("three"), D = Math.PI / 180;
const STATIONS: { n: string; p: Pt; side: number }[] = [{ n: "CALCUTTA", p: [88.4, 22.6], side: 1 }, { n: "LONDON", p: [0, 51.5], side: 1 }, { n: "NEW YORK", p: [-74, 40.7], side: -1 }];
const dist = (a: Pt, b: Pt) => Math.acos(Math.sin(a[1] * D) * Math.sin(b[1] * D) + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.cos((a[0] - b[0]) * D)) / D;
const A0 = WS + 16, A1 = e("pressure") + 2;
/** Angle (deg from Krakatoa) of the wave while the barometers jump. */
const front = (f: number) => 18 + 142 * ramp(f, A0, A1, (t) => t);

const Ear: React.FC<{ x: number; y: number; h: number; k: number; off: number }> = ({ x, y, h, k, off }) => (
  <g transform={`translate(${x} ${y}) scale(${(h / 300) * (1 + 0.035 * k)}) translate(-95 -150)`}>
    <defs><linearGradient id="earg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD9B8" /><stop offset="0.6" stopColor="#E79A6E" /><stop offset="1" stopColor="#A85A3E" /></linearGradient></defs>
    <path d="M 58 292 C 14 286 30 224 25 184 C -8 122 6 10 100 4 C 194 0 208 94 182 152 C 166 192 142 202 136 238 C 130 288 96 304 58 292 Z" fill="#04143C" opacity={0.4} transform="translate(8 12)" />
    <path d="M 58 292 C 14 286 30 224 25 184 C -8 122 6 10 100 4 C 194 0 208 94 182 152 C 166 192 142 202 136 238 C 130 288 96 304 58 292 Z" fill="url(#earg)" />
    <path d="M 40 150 C 22 74 62 34 108 36 C 160 40 168 98 148 142 C 134 172 116 186 110 222" fill="none" stroke="#A85A3E" strokeWidth={13} strokeLinecap="round" /><path d="M 66 122 C 66 86 96 72 116 90 C 136 110 116 146 98 164 C 84 178 94 196 80 216 C 62 214 58 186 66 160 Z" fill="#B9694A" /><path d="M 70 140 C 72 116 92 108 102 118 C 110 132 96 146 86 162 C 76 172 72 160 70 140 Z" fill="#4A1F18" /><path d="M 44 40 C 64 14 120 6 156 34" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={9} strokeLinecap="round" />
    <path d="M 58 292 C 14 286 30 224 25 184 C -8 122 6 10 100 4 C 194 0 208 94 182 152 C 166 192 142 202 136 238 C 130 288 96 304 58 292 Z" fill="#27549C" opacity={0.62 * off} />
  </g>
);

/** The wave gets weaker, slips under the hearing limit and keeps going. */
const Fading: React.FC<{ f: number }> = ({ f }) => {
  const LIM = 800, X = (t: number) => 40 + t * 1080, t1 = f < HEAR ? mix(0.12, 0.56, ramp(f, -6, HEAR, (t) => t)) : mix(0.56, 1.02, ramp(f, HEAR, STOP - 4, (t) => t)), off = ramp(f, HEAR + 2, HEAR + 14);
  const mid = (t: number) => mix(330, 1130, t ** 1.15), amp = (t: number) => mix(190, 26, clamp01(t * 1.25) ** 0.7);
  const pts = Array.from({ length: 300 }, (_, i) => (i / 299) * t1).map((t): Pt => [X(t), mid(t) + amp(t) * Math.sin(t * 74 - f * 0.55)]);
  const path = `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}`, hx = X(t1), hy = mid(t1);
  return (
    <>
      <S style={{ overflow: "visible" }}>
        <defs><clipPath id="fup"><rect width={W} height={LIM} /></clipPath><clipPath id="fdn"><rect y={LIM} width={W} height={H} /></clipPath></defs>
        <rect y={LIM} width={W} height={3400} fill="#031A4A" opacity={0.4 * (1 - ramp(f, STOP - 4, STOP + 5))} />
        {f < HEAR + 8 ? [0, 1, 2].map((i) => { const a = ((f + i * 7) % 21) / 21; return <path key={i} d={`M ${mix(560, 720, a)} ${330 - 40 - 60 * a} q ${26 + 20 * a} ${40 + 60 * a} 0 ${80 + 120 * a}`} fill="none" stroke="#FFD98A" strokeWidth={12} strokeLinecap="round" opacity={(1 - a) * (1 - off) * 0.9} />; }) : null}
        <Ear x={850} y={370} h={440} k={Math.sin(f / 1.6) * (1 - off)} off={off} />
        <path d={path} fill="none" stroke="#FFC24A" strokeOpacity={0.4} strokeWidth={34} strokeLinejoin="round" clipPath="url(#fup)" /><path d={path} fill="none" stroke="#FFF3CF" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" clipPath="url(#fup)" />
        <path d={path} fill="none" stroke="#38C0FF" strokeOpacity={0.45} strokeWidth={36} strokeLinejoin="round" clipPath="url(#fdn)" /><path d={path} fill="none" stroke="#D9F6FF" strokeWidth={12} strokeLinejoin="round" clipPath="url(#fdn)" />
        <line x1={0} x2={W} y1={LIM} y2={LIM} stroke="#FFFFFF" strokeWidth={8} strokeDasharray="34 22" />
        <circle cx={hx} cy={hy} r={26 + 8 * Math.sin(f / 2)} fill={hy < LIM ? "#FFC24A" : "#7FE0FF"} opacity={0.5} /><circle cx={hx} cy={hy} r={15} fill="#fff" />
        {off > 0 ? <g transform="translate(850 370)" opacity={off}><path d="M -170 -190 L 170 190" stroke="#FF5A3A" strokeWidth={24} strokeLinecap="round" strokeDasharray={510} strokeDashoffset={510 * (1 - off)} /></g> : null}
      </S>
      <T x={65} y={LIM + 62} size={64} align="l" at={6} color="#FFFFFF" edge="#0B2A6B" w={9}>HEARING LIMIT</T>
    </>
  );
};

const Inner: React.FC = () => {
  const f = useCurrentFrame(), up = ramp(f, STOP - 2, WS + 13), gy = mix(1990, 800, up), gr = mix(830, 455, up);
  const yaw = f < WENT ? mix(112, -38, ramp(f, WS + 8, WENT - 4, (t) => t * 0.4 + 0.6 * t * t * (3 - 2 * t))) : mix(-38, -38 - 372, ramp(f, WENT - 4, THREE + 6, (t) => t * (1.6 - 0.6 * t))) - Math.max(0, f - THREE) * 0.7, pitch = mix(4, 14, up);
  const lap = 3 * ramp(f, WENT, THREE - 2, (t) => t) + (f > THREE - 2 ? (f - THREE + 2) * 0.03 : 0), pr = orb(yaw, pitch);
  const fold = (a: number) => { const q = ((a % 360) + 360) % 360; return q > 180 ? 360 - q : q; };
  const rings: [number, number][] = f < A0 ? [] : f < WENT ? [[front(f), 1], [Math.max(2, front(f) - 14), 0.4], [Math.max(2, front(f) - 28), 0.18]] : [0, 1, 2, 3].map((i): [number, number] => [Math.max(2, Math.min(178, fold(160 + lap * 360 - i * 13))), 1 - i * 0.26]);
  const n = f < c("around") ? 0 : f < WENT + 28 ? 1 : f < c("three") - 3 ? 2 : 3, pop = Math.max(hit(f, WENT + 28, 5), hit(f, c("three") - 3, 8));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#06184A, #0E3C92 45%, #2F86D6)", overflow: "hidden" }}>
      <S><Stars f={f} />
        {[1.32, 1.6, 1.95].map((k, i) => <circle key={k} cx={540} cy={gy} r={gr * k} fill="#7FD4FF" opacity={0.09 - i * 0.022} />)}
        <Globe x={540} y={gy} r={gr} yaw={yaw} pitch={pitch} id="wg" rings={rings} clouds={f * 0.15} /></S>
      {up < 1 ? <AbsoluteFill style={{ translate: `0px ${-1300 * up}px` }}><Fading f={f} /></AbsoluteFill> : null}
      {f > WS + 4 && f < WENT + 8 ? STATIONS.map(({ n: name, p, side }) => {
        const [x, y, z] = pr(p), arr = A0 + ((dist(p, KRAK) - 18) / 142) * (A1 - A0), a = springAt(f, arr - 8, 13, 170) * (z > 0.05 ? 1 : clamp01(1 + z * 6)) * (1 - ramp(f, WENT - 4, WENT + 4)); if (a <= 0.02) return null;
        const j = springAt(f, arr, 5, 330), px = 540 + x * gr, py = gy + y * gr, bx = Math.max(190, Math.min(890, px + side * 30)), by = py - 190;
        return <AbsoluteFill key={name} style={{ transformOrigin: `${px}px ${py}px`, scale: `${a}`, opacity: Math.min(1, a * 1.4) }}>
          <S><path d={`M ${px} ${py} L ${bx} ${by + 90}`} stroke="#FFF3CF" strokeWidth={10} strokeLinecap="round" /><circle cx={px} cy={py} r={15} fill="#E8341C" stroke="#fff" strokeWidth={6} /><circle cx={bx} cy={by} r={122 + 50 * hit(f, arr, 9)} fill="none" stroke="#FFD98A" strokeWidth={10} opacity={hit(f, arr, 9)} /><Dial x={bx} y={by} r={114} id={`st${name[0]}`} ang={mix(-34, 62, j) - 40 * ramp(f, arr + 14, arr + 30)} marks={20} /></S>
          <T x={bx} y={by - 152} size={62} color="#FFFFFF" edge="#0B2A6B" w={13}>{name}</T>
        </AbsoluteFill>;
      }) : null}
      {n > 0 ? <AbsoluteFill style={{ scale: `${1 + 0.16 * pop}`, transformOrigin: "540px 1390px", opacity: 1 - ramp(f, len("world") - 6, len("world") - 1) }}><T x={540} y={1375} size={290} at={c("around")} color="#FFFFFF" edge="#0B2A6B" w={20} font={serif}>{n}{n === 3 ? "+" : ""}</T></AbsoluteFill> : null}
      <T x={540} y={175} size={82} at={c("around")} out={len("world") - 7} color="#FFE3A0" edge="#0B2A6B" w={13}>AROUND THE PLANET</T>
    </AbsoluteFill>
  );
};
export const World: React.FC = () => <PushUp from={FarInner} last={len("far") - 1}><Inner /></PushUp>;
export const WorldInner = Inner;
void out3;
