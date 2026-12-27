import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../../templates/remotion/Hud";
import { Person } from "../../../../templates/remotion/Person";
import { Rock } from "../../../../templates/remotion/Strata";
import { cue, cueEnd } from "../film";
import { HOT } from "./A-dig";
import { fmt, hit, jag, keysAt, Label, line, mix, out3, ramp, shake, springAt, TAU, Thermo } from "./A-kit";

const DARK = ["#5A2E22", "#71382A", "#40221C", "#83432C", "#5F2F26", "#351B18"];
/** Everest: base centre at 0,0, h px tall. */
const Everest: React.FC<{ x: number; y: number; h: number; w?: number; o?: number }> = ({ x, y, h, w = 0.78, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${(h * w) / 100} ${h / 100})`} opacity={o}>
    <path d="M -50 0 L -41 -16 L -36 -15 L -26 -39 L -21 -37 L -11 -72 L -7 -70 L 0 -100 L 6 -82 L 10 -84 L 19 -55 L 24 -56 L 33 -29 L 38 -30 L 50 0 z" fill="#8C9BB0" />
    <path d="M 0 -100 L 6 -82 L 10 -84 L 19 -55 L 24 -56 L 33 -29 L 38 -30 L 50 0 L 14 0 L 6 -28 L 12 -44 L -1 -70 z" fill="#4E5C74" />
    <path d="M -11 -72 L -7 -70 L 0 -100 L 6 -82 L 10 -84 L 16 -64 L 9 -69 L 6 -56 L 0 -67 L -5 -53 L -9 -62 L -17 -50 z" fill="#FFFFFF" /><path d="M 0 -100 L 6 -82 L 10 -84 L 16 -64 L 9 -69 L 4 -74 z" fill="#CBDCF0" />
    <path d="M -36 -15 L -26 -39 L -24 -26 L -30 -8 z M -17 -34 L -12 -50 L -9 -30 L -15 -10 z" fill="#C5D0DE" opacity={0.7} />
  </g>
);

export const Trench: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string) => cue("trench", p), e = (p: string) => cueEnd("trench", p);
  const S = 112, K = 68.8, B = S + 10.9 * K, el = e("eleven kilometers"), ev = c("drop"), land = c("in there"), two = c("two kilometers");
  const slide = (1 - ramp(f, -14, 12, out3)) * 1500, d = mix(4, 10.9, ramp(f, -2, el - 4, Easing.inOut(Easing.quad)));
  const sub = S + d * K - 30, fall = keysAt(f, [[ev - 2, -40], [ev + 14, S + 330], [land + 6, B + 8]], Easing.in(Easing.quad)), hitW = ev + 9;
  const [hx, hy] = shake(f, land + 6, 16), away = ramp(f, c("trench") + 8, ev + 4, Easing.in(Easing.quad));
  const bub = useMemo(() => new Array(60).fill(0).map((_, i) => ({ x: random("ub" + i), y: random("uy" + i), r: 3 + random("ur" + i) * 12, v: 0.4 + random("uv" + i) })), []);
  const wave = (y: number, a: number, k: number) => `M 300 ${y} ${new Array(20).fill(0).map((_, i) => `q 22 ${(i % 2 ? 1 : -1) * a} 45 0 t 45 0`).join(" ")} V ${y + k} H 300 z`;
  const floor = `M 330 ${S - 14} L 352 ${S + 70} L 420 ${S + 250} L 520 ${S + 330} L 600 ${S + 372} L 668 ${S + 520} L 710 ${S + 600} L 748 ${B} L 1262 ${B} L 1300 ${S + 612} L 1352 ${S + 520} L 1420 ${S + 380} L 1530 ${S + 330} L 1700 ${S + 350} L 1940 ${S + 320}`;
  return (
    <AbsoluteFill style={{ background: "#7E2A10", overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${hx}px ${hy}px` }}>
        <Rock width={1960} height={1100} palette={HOT} seed={31} band={130} contrast={0.8} style={{ left: -20 }} />
        <Svg>
          <defs>
            <linearGradient id="tr-w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4FD0EA" /><stop offset="0.16" stopColor="#1C93CC" /><stop offset="0.45" stopColor="#0F4E96" /><stop offset="0.8" stopColor="#0A2560" /><stop offset="1" stopColor="#07153E" /></linearGradient>
            <linearGradient id="tr-r" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.4} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
            <linearGradient id="tr-f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#A88A5E" /><stop offset="0.35" stopColor="#6B5A60" /><stop offset="1" stopColor="#2B2744" /></linearGradient>
            <clipPath id="tr-c"><rect x={330} y={-40} width={1700} height={1200} /></clipPath><radialGradient id="tr-l"><stop offset="0" stopColor="#FFF7C8" stopOpacity={0.9} /><stop offset="1" stopColor="#FFF7C8" stopOpacity={0} /></radialGradient>
            <linearGradient id="tr-sk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7CC8F2" /><stop offset="1" stopColor="#E6F7FF" /></linearGradient>
          </defs>
          {/* our own shaft in the rock */}
          <rect x={-20} y={0} width={400} height={1100} fill="#2A0E06" opacity={0.25} />
          <path d={`${line(jag(112, -10, 112, sub + 80, 16, 8, "ts"))} Q 180 ${sub + 104} 248 ${sub + 80} ${line(jag(248, sub + 80, 248, -10, 16, 8, "tt"), "L")} z`} fill="#1C0C07" stroke="#FF9A48" strokeOpacity={0.4} strokeWidth={4} />
          <circle cx={180} cy={sub} r={190} fill="url(#tr-l)" opacity={0.55} /><path d={`M 180 -10 V ${sub - 60}`} stroke="#F4E3C0" strokeWidth={5} />
          <Person x={180} y={sub + 70} h={150} t={f} pose={f < el ? "lookdown" : "point"} />
          <g transform={`translate(${slide} 0)`} clipPath="url(#tr-c)">
            <path d={`M 330 -20 H 1960 V ${S + 6} H 330 z`} fill="url(#tr-sk)" />
            <path d={wave(S, 9, 1000)} transform={`translate(${-44 + ((f * 0.9) % 90) - 45} 0)`} fill="url(#tr-w)" />
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${470 + i * 250 + 24 * Math.sin(f / 30 + i)} ${S} h ${60 + (i % 3) * 34} l ${-120 - 24 * Math.sin(f / 26 + i)} 560 h -150 z`} fill="url(#tr-r)" opacity={0.55 + 0.2 * Math.sin(f / 13 + i * 2)} />)}
            {bub.slice(0, 34).map((q, i) => <circle key={i} cx={360 + q.x * 1560} cy={S + 20 + ((q.y * 900 - f * q.v + 9000) % 900)} r={q.r * 0.35} fill="#D8F4FF" opacity={0.4} />)}
            {/* fish, whale, boat */}
            {new Array(16).fill(0).map((_, i) => { const x = 560 + ((i * 41 + f * 1.6) % 1000), y = S + 105 + (i % 5) * 24 + 7 * Math.sin(f / 6 + i); return <path key={i} d={`M ${x} ${y} q -16 -11 -32 0 l -11 -8 v 16 l 11 -8 q 16 11 32 0`} fill={i % 2 ? "#FFC53A" : "#FF8A5A"} />; })}
            <g transform={`translate(${1560 - f * 0.8} ${S + 215 + 8 * Math.sin(f / 18)})`}><path d="M -150 0 Q -120 -56 0 -54 Q 90 -50 140 -8 L 190 -40 L 184 0 L 200 34 L 140 8 Q 60 44 -40 40 Q -140 36 -150 0 z" fill="#2B4E7C" /><path d="M -146 10 Q -60 26 60 26 Q -40 50 -110 30 z" fill="#BFD6EA" /><circle cx={-108} cy={-8} r={6} fill="#0B1A30" /><path d="M -40 34 q 6 44 46 50 q -4 -34 -10 -52 z" fill="#1E3B62" /></g>
            <g transform={`translate(${1420} ${S + 4 * Math.sin(f / 9)}) rotate(${2 * Math.sin(f / 13)})`}><path d="M -110 -16 H 110 L 84 22 H -84 z" fill="#D9482F" /><rect x={-40} y={-52} width={70} height={38} fill="#FFFFFF" /><rect x={-28} y={-44} width={18} height={16} fill="#2F8FCB" /><rect x={2} y={-44} width={18} height={16} fill="#2F8FCB" /></g>
            <path d={`${floor} V 1100 H 330 z`} fill="url(#tr-f)" /><path d={floor} fill="none" stroke="#D9C48E" strokeWidth={9} strokeLinejoin="round" opacity={0.7} />
            <path d={`M 748 ${B} H 1262 L 1290 ${B + 70} L 1000 ${B + 40} L 720 ${B + 70} z`} fill="#1A1838" opacity={0.6} />
            {[[430, 420, 60], [560, 560, 90], [600, 800, 100], [1420, 610, 80], [1650, 560, 110], [1500, 800, 120], [1800, 760, 90]].map(([x, y, r], i) => <path key={i} d={`M ${x - r} ${y} L ${x} ${y - r * 0.4} L ${x + r} ${y + r * 0.1} L ${x + r * 0.2} ${y + r * 0.5} z`} fill={i % 2 ? "#FFFFFF" : "#000000"} opacity={0.09} />)}
            {/* scale */}
            <g stroke="#FFFFFF" strokeLinecap="round" opacity={1 - ramp(f, ev, ev + 8)}><path d={`M 800 ${S} V ${S + d * K}`} strokeWidth={7} />{new Array(12).fill(0).map((_, i) => (i <= d ? <path key={i} d={`M 800 ${S + i * K} h ${i % 5 ? 22 : 42}`} strokeWidth={5} /> : null))}</g>
            {f > el + 6 && f < ev + 8 ? <path d={`M 250 ${B} H ${mix(250, 1250, ramp(f, c("pass"), c("deepest"), out3))}`} stroke="#FFC53A" strokeWidth={8} strokeDasharray="26 16" /> : null}
            <g transform={`translate(${1000 + away * 1300} ${Math.min(B - 58, sub) - away * 160}) rotate(${4 * Math.sin(f / 10) - away * 12})`}>
              <path d="M 80 10 L 420 130 L 420 -70 z" fill="#FFF7C8" opacity={0.24} /><ellipse rx={104} ry={52} fill="#FFC53A" /><path d="M -104 0 A 104 52 0 0 0 104 0 Q 0 30 -104 0 z" fill="#C2801A" /><rect x={-30} y={-84} width={58} height={42} rx={8} fill="#F2A32B" /><circle cx={44} cy={-4} r={25} fill="#BFEFFF" stroke="#7A4A10" strokeWidth={7} /><circle cx={-22} cy={-4} r={15} fill="#BFEFFF" stroke="#7A4A10" strokeWidth={6} /><g transform={`translate(-114 0) scale(1 ${Math.cos(f * 0.9)})`}><path d="M 0 -34 L -16 -30 L -4 0 L -16 30 L 0 34 z" fill="#7A4A10" /></g>
            </g>
            {bub.slice(0, 14).map((q, i) => { const u = (q.y + f * 0.03 * q.v) % 1; return <circle key={i} cx={900 + away * 1300 - q.x * 60} cy={Math.min(B, sub + 30) - u * 260} r={q.r * (0.5 + u * 0.5)} fill="none" stroke="#D8F4FF" strokeWidth={3} opacity={0.7 * (1 - u)} />; })}
            {f > ev - 3 ? <g><Everest x={1000} y={fall} h={8.85 * K} w={0.76} />
              {f > hitW && f < hitW + 34 ? new Array(30).fill(0).map((_, i) => { const u = f - hitW, a = -1.57 + (random("sp" + i) - 0.5) * 2.4, v = 7 + 13 * random("sv" + i); return <ellipse key={i} cx={1000 + (random("sx" + i) - 0.5) * 380 + Math.cos(a) * v * u} cy={S + Math.sin(a) * v * u + 0.7 * u * u} rx={12 * (1 - u / 40)} ry={17 * (1 - u / 40)} fill="#E8FAFF" />; }) : null}
              {f > hitW ? bub.map((q, i) => { const u = (f - hitW - i * 0.4) / (30 + 30 * q.v); return u < 0 || u > 1 ? null : <circle key={i} cx={1000 + (q.x - 0.5) * 520 + 10 * Math.sin(f / 4 + i)} cy={mix(Math.min(B, fall), S + 20, u)} r={q.r * 1.2} fill="#D8F4FF" opacity={0.55 * (1 - u)} />; }) : null}
              {f > land + 5 ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const u = ramp(f, land + 5, land + 50, out3); return <ellipse key={i} cx={1000 + (i - 3.5) * 74 * (1 + u * 0.35)} cy={B - 12 - u * 34} rx={60 + 50 * u} ry={26 + 22 * u} fill="#8E86A8" opacity={0.7 * (1 - u)} />; }) : null}</g> : null}
            {f > two - 6 ? (() => { const t = ramp(f, two - 6, two + 5, out3), a = S + 8, b = S + 2.05 * K; return <g stroke="#FFC53A" strokeWidth={9} strokeLinecap="round" fill="none"><path d={`M 1000 ${b - 4} V ${mix(b, a, t)}`} /><path d={`M 962 ${b - 4} h 76 M 962 ${mix(b, a, t)} h 76`} /></g>; })() : null}
          </g>
        </Svg>
        <Label x={1170 + slide} y={Math.min(B - 40, sub - 10)} text={`${d.toFixed(1)} km`} size={100} at={-20} out={c("trench") + 5} bg="#FFFFFF" ink="#0A2560" anchor="left" />
        <Label x={1010} y={330} text="MARIANA TRENCH" size={96} at={c("mariana") - 2} out={ev} bg="#07153E" border="#4FD0EA" />
        <Label x={1330} y={660} text="8.8 km" size={74} at={land + 6} bg="#FFFFFF" ink="#2B3A55" /><Label x={1064} y={S + 74} text="2 km" size={92} at={two} bg="#FFC53A" ink="#1B1508" anchor="left" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Derrick: React.FC<{ x: number; y: number; h: number; t: number; f: number }> = ({ x, y, h, t, f }) => {
  const n = 9, k = h / 620, w = (i: number) => mix(118, 34, i / n);
  return <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinecap="round">
    {[[-330, 150, 120, 0.05], [170, 210, 90, 0.12], [-190, 90, 170, 0.2]].map(([a, b, q, s], i) => { const u = springAt(t * 60, s * 60, 13, 160); return <g key={i} transform={`translate(${a} 0) scale(1 ${u})`}><rect y={-q} width={b} height={q} fill={["#7C8C98", "#8E5A44", "#5F6F7C"][i]} /><rect x={b * 0.6} y={-q} width={b * 0.4} height={q} fill="#000" opacity={0.18} /><path d={`M -10 ${-q} h ${b + 20} l -14 -22 h ${-b + 8} z`} fill="#F4F9FC" />{[0, 1, 2].map((j) => (j * 46 + 60 < b ? <rect key={j} x={18 + j * 46} y={-q + 24} width={26} height={24} fill="#FFD36B" opacity={0.8 + 0.2 * Math.sin(f / 5 + j + i)} /> : null))}</g>; })}
    {new Array(n).fill(0).map((_, i) => { const u = springAt(t * 60, 8 + i * 4, 13, 200); if (u <= 0) return null; const [a, b] = [w(i), w(i + 1)], y0 = -i * 66, y1 = -(i + 1) * 66; return <g key={i} transform={`translate(0 ${(1 - u) * -240})`} opacity={Math.min(1, u * 2)} fill="none"><path d={`M ${-a} ${y0} L ${b} ${y1} M ${a} ${y0} L ${-b} ${y1}`} stroke="#8A97A2" strokeWidth={8} /><path d={`M ${-a} ${y0} L ${-b} ${y1} M ${a} ${y0} L ${b} ${y1} M ${-b} ${y1} H ${b}`} stroke="#33414D" strokeWidth={15} /></g>; })}
    {t > 0.85 ? <><rect x={-50} y={-634} width={100} height={42} fill="#C2401A" /><circle cx={0} cy={-650} r={10} fill="#FF4A2E" opacity={0.6 + 0.4 * Math.sin(f / 3)} /><path d={`M 0 -600 V 0`} stroke="#C9D3DA" strokeWidth={9} /><rect x={-24} y={-330 + 90 * Math.sin(f / 12)} width={48} height={76} fill="#FFC53A" /></> : null}
  </g>;
};
const Snow: React.FC<{ f: number; n?: number }> = ({ f, n = 90 }) => <g>{new Array(n).fill(0).map((_, i) => { const v = 0.6 + random("fv" + i); return <circle key={i} cx={(random("fx" + i) * 2100 - f * 3.2 * v + 21000) % 2100 - 90} cy={(random("fy" + i) * 1140 + f * 4 * v) % 1140 - 30} r={2 + 5 * random("fr" + i) ** 2} fill="#FFFFFF" opacity={0.85} />; })}</g>;
const Sky: React.FC = () => <><rect x={-400} y={-900} width={2720} height={2000} fill="url(#ko-sk)" /><path d="M -400 780 L -40 660 L 260 730 L 620 610 L 960 720 L 1300 640 L 1660 730 L 2320 650 V 1000 H -400 z" fill="#8FA3B2" opacity={0.7} /></>;
export const Defs: React.FC = () => <defs><linearGradient id="ko-sk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5E7485" /><stop offset="0.6" stopColor="#9CB0BD" /><stop offset="1" stopColor="#DCE6EB" /></linearGradient><linearGradient id="ko-h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#101820" stopOpacity={0.55} /><stop offset="0.5" stopColor="#1A0B06" stopOpacity={0.2} /><stop offset="1" stopColor="#FF5A14" stopOpacity={0.6} /></linearGradient><radialGradient id="ko-g"><stop offset="0" stopColor="#FFD36B" stopOpacity={0.95} /><stop offset="1" stopColor="#FF6A1E" stopOpacity={0} /></radialGradient><linearGradient id="ko-r" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#D08A5A" /><stop offset="0.5" stopColor="#9A4E2A" /><stop offset="1" stopColor="#5E2A16" /></linearGradient></defs>;
const Bit: React.FC<{ x: number; y: number; s?: number; f: number; hot?: number; sag?: number }> = ({ x, y, s = 1, f, hot = 0, sag = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sag * 16}) skewX(${sag * -14})`}>
    {hot > 0 ? <circle cy={-24} r={150} fill="url(#ko-g)" opacity={hot} /> : null}
    <path d={`M -20 -110 H 20 L 34 -66 L 40 -30 Q 26 ${2 + sag * 26} 0 ${sag * 40} Q -26 ${2 + sag * 26} -40 -30 L -34 -66 z`} fill="#7B8792" stroke="#20262C" strokeWidth={5} />
    {[-1, 0, 1].map((i) => { const q = Math.sin(f * 0.6 + i * 2.1); return <ellipse key={i} cx={q * 24} cy={-26} rx={13} ry={20} fill={q > -0.4 ? "#C9D3DA" : "#59636C"} stroke="#20262C" strokeWidth={4} />; })}
    <path d={`M -20 -110 H 20 L 34 -66 L 40 -30 Q 26 ${2 + sag * 26} 0 ${sag * 40} Q -26 ${2 + sag * 26} -40 -30 L -34 -66 z`} fill="#FF5A14" opacity={hot * 0.75} />
  </g>
);
/** The rusty cap in the snow. t: 0 lid in the air, 1 down. bolt: 0..1 screwed in. */
export const Lid: React.FC<{ f: number; t: number; bolt: number }> = ({ f, t, bolt }) => {
  const y = mix(-560, 0, t);
  return <g>
    <Defs /><Sky /><path d="M -400 700 Q 200 640 860 690 T 2320 680 V 1200 H -400 z" fill="#EDF4F8" /><path d="M -400 860 Q 300 800 900 850 T 2320 830 V 1200 H -400 z" fill="#CBDAE4" />
    <Derrick x={1480} y={690} h={330} t={1} f={f} />
    <g transform="translate(800 700)"><ellipse cx={14} cy={44} rx={470} ry={150} fill="#8FA5B4" opacity={0.7} /><path d="M -440 0 A 440 138 0 0 0 440 0 v 46 A 440 138 0 0 1 -440 46 z" fill="#7C7F82" /><ellipse rx={440} ry={138} fill="#B4B8BA" /><ellipse rx={330} ry={102} fill="#8D9194" /><ellipse rx={250} ry={76} fill="#0C0806" />
      <g transform={`translate(0 ${y}) rotate(${(1 - t) * -9})`}><path d="M -310 -22 A 310 96 0 0 0 310 -22 v 38 A 310 96 0 0 1 -310 16 z" fill="#5E2A16" /><ellipse cy={-22} rx={310} ry={96} fill="url(#ko-r)" />
        {new Array(16).fill(0).map((_, i) => { const a = random("ra" + i) * TAU, q = random("rq" + i) ** 0.5; return <ellipse key={i} cx={Math.cos(a) * q * 250} cy={-22 + Math.sin(a) * q * 72} rx={16 + 34 * random("rr" + i)} ry={6 + 10 * random("rr" + i)} fill={i % 2 ? "#E0A070" : "#5A2814"} opacity={0.4} />; })}
        <ellipse cy={-22} rx={180} ry={54} fill="none" stroke="#5E2A16" strokeWidth={9} opacity={0.7} /><path d="M -50 -26 v -34 q 0 -22 22 -22 h 56 q 22 0 22 22 v 34" fill="none" stroke="#5E2A16" strokeWidth={17} /></g>
      {new Array(12).fill(0).map((_, i) => { const a = (i / 12) * TAU + 0.26, b = Math.max(0, Math.min(1, bolt * 5 - (i % 4))), x = Math.cos(a) * 266, yy = -22 + Math.sin(a) * 80; return b > 0 ? <g key={i} transform={`translate(${x} ${mix(yy - 130, yy, b)})`}><ellipse cy={6} rx={25} ry={12} fill="#3A1A0E" /><path d={`M -21 -6 L -11 -16 H 11 L 21 -6 V 4 L 11 11 H -11 L -21 4 z`} fill="#A9643C" stroke="#3A1A0E" strokeWidth={4} /><path d={`M ${-11 + 6 * Math.sin(b * 20)} -14 V 9`} stroke="#E0A070" strokeWidth={5} /></g> : null; })}
    </g>
  </g>;
};

export const Kola: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string) => cue("kola", p), e = (p: string) => cueEnd("kola", p);
  const tw = e("twelve kilometers"), end = c("end of the line"), ko = c("kola"), so = c("the soviets"), wide = c("wide"), pl = c("dinner"), exp = c("they expected"), hun = e("a hundred degrees"), was = c("it was"), eig = e("hundred and eighty"), stop = c("so they had"), st = c("stop");
  if (f < ko - 3) {
    const S = 130, K = 60, d = mix(3, 12.262, ramp(f, -6, tw - 3, Easing.inOut(Easing.quad))), y = S + d * K, up = ramp(f, ko - 13, ko - 2, Easing.in(Easing.cubic)), [hx, hy] = shake(f, tw - 2, 16);
    const [h2x, h2y] = shake(f, end + 2, 12);
    return <AbsoluteFill style={{ background: "#B9C9D3", overflow: "hidden" }}><AbsoluteFill style={{ translate: `${hx + h2x}px ${hy + h2y + up * 1150}px` }}>
      <Rock width={1960} height={1100} palette={DARK} seed={41} band={120} contrast={0.85} style={{ left: -20 }} />
      <Svg><Defs /><rect x={-20} width={1960} height={1100} fill="url(#ko-h)" /><path d={`M -20 -1200 H 1940 V ${S} H -20 z`} fill="#B9C9D3" /><path d={`M -20 ${S - 26} Q 500 ${S - 46} 960 ${S - 20} T 1940 ${S - 30} V ${S + 14} Q 1500 ${S + 26} 900 ${S + 10} T -20 ${S + 16} z`} fill="#F4F9FC" />
        <Derrick x={800} y={S - 14} h={150} t={1} f={f} />
        <path d={`M 90 ${S} h 520 L 350 ${S} z`} fill="none" />
        {(() => { const on = d > 8.85; return <g><path d={`M 130 ${S + 8.85 * K} H 610`} stroke={on ? "#FFC53A" : "#FFFFFF"} strokeWidth={5} strokeDasharray="18 12" /><Everest x={370} y={S + 8.85 * K} h={8.85 * K} w={0.7} o={0.95} /></g>; })()}
        <path d={`M 990 ${S + 6} L 1030 ${S + 260} L 1110 ${S + 330} L 1190 ${S + 10.9 * K} H 1290 L 1360 ${S + 340} L 1450 ${S + 270} L 1500 ${S + 6} z`} fill="#175A9E" stroke="#9ADBEA" strokeWidth={5} /><path d={`M 990 ${S + 6} L 1012 ${S + 150} H 1478 L 1500 ${S + 6} z`} fill="#3FB0DC" /><path d={`M 1010 ${S + 10.9 * K} H 1480`} stroke={d > 10.9 ? "#FFC53A" : "#FFFFFF"} strokeWidth={5} strokeDasharray="18 12" />
        <rect x={776} y={S - 10} width={48} height={y - S - 20} fill="#120805" /><rect x={789} y={S - 60} width={22} height={y - S - 40} fill="#A9B5BE" /><rect x={804} y={S - 60} width={7} height={y - S - 40} fill="#59636C" />
        {new Array(13).fill(0).map((_, i) => { const q = S + ((i * 60 + f * (d < 12.2 ? 31 : 0)) % 780); return q < y - 110 ? <rect key={i} x={784} y={q} width={32} height={13} fill="#59636C" /> : null; })}
        <Bit x={800} y={y} f={d < 12.25 ? f : 0} hot={0.35 + 0.6 * hit(f, end + 2, 12)} />
        {f > tw - 2 ? new Array(24).fill(0).map((_, i) => { const u = (f - tw + 2 + i * 2) % 22, a = -Math.PI * random("sa" + i), v = 6 + 12 * random("sb" + i); return f - tw < 26 || (f > end && f < end + 26) ? <path key={i} d={`M ${800 + Math.cos(a) * v * u} ${y + Math.sin(a) * v * u + 0.5 * u * u} l ${Math.cos(a) * 18} ${Math.sin(a) * 18}`} stroke="#FFD968" strokeWidth={5} strokeLinecap="round" opacity={1 - u / 22} /> : null; }) : null}
        {f > end - 3 ? <path d={`M ${800 - 640 * springAt(f, end - 3, 14, 200)} ${y + 12} H ${800 + 640 * springAt(f, end - 3, 14, 200)}`} stroke="#E8412C" strokeWidth={16} strokeLinecap="round" /> : null}
      </Svg>
      <Label x={370} y={S + 8.85 * K + 50} text="EVEREST" size={50} out={ko - 16} bg="#FFFFFF" ink="#2B3A55" /><Label x={1245} y={86} text="MARIANA TRENCH" size={46} bg="#07153E" out={ko - 16} />
      <Label x={870} y={y - 60} text={`${d.toFixed(1)} km`} size={92} at={-20} out={ko - 16} bg="#FFC53A" ink="#1B1508" anchor="left" />
    </AbsoluteFill></AbsoluteFill>;
  }
  if (f < so) {
    const t = ramp(f, ko - 6, e("superdeep") + 6, (q) => q), inn = 1 - ramp(f, ko - 4, ko + 8, out3), z = 1 + 0.0007 * (f - ko);
    return <AbsoluteFill style={{ background: "#9CB0BD", overflow: "hidden" }}><Svg><Defs /><g transform={`translate(960 ${540 - inn * 700}) scale(${z}) translate(-960 -540)`}>
      <Sky /><path d="M -400 780 Q 300 720 1000 770 T 2320 750 V 1200 H -400 z" fill="#F1F6F9" /><path d="M -400 900 Q 300 850 1000 890 T 2320 870 V 1200 H -400 z" fill="#D3E0E8" />
      <Derrick x={1230} y={780} h={650} t={t} f={f} /><Person x={890} y={850} h={190} pose="lookup" t={f} />
      </g><Snow f={f} /></Svg>
      <Label x={115} y={222} text="KOLA SUPERDEEP" size={84} at={ko} bg="#1D2B36" anchor="left" /><Label x={115} y={358} text="BOREHOLE" size={84} at={c("borehole") - 2} bg="#1D2B36" anchor="left" />
      <Label x={115} y={534} text={`${fmt(12262 * ramp(f, c("superdeep"), e("borehole") - 5, out3))} m`} size={132} at={c("superdeep")} bg="#FFC53A" ink="#1B1508" anchor="left" />
    </AbsoluteFill>;
  }
  if (f < exp) {
    const y = ramp(f, so + 4, e("twenty years"), (q) => q), yr = Math.round(1970 + 19 * y), iris = ramp(f, c("only"), c("only") + 12, Easing.in(Easing.cubic)), depth = 580 * (y ** 0.72), p = springAt(f, pl - 5, 14, 130);
    return <AbsoluteFill style={{ background: "#3A1A12", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "1000px 300px", scale: `${1 + iris * 6}` }}><Rock width={1960} height={1100} palette={DARK} seed={43} band={120} contrast={0.85} style={{ left: -20 }} />
        <Svg><Defs /><rect x={-20} y={300} width={1960} height={800} fill="url(#ko-h)" /><defs><clipPath id="ko-c"><rect x={-20} y={-20} width={1960} height={326} /></clipPath></defs><g clipPath="url(#ko-c)"><g transform="translate(0 -480)"><Sky /></g></g><path d="M -20 292 Q 500 262 1000 294 T 1940 280 V 316 Q 1500 326 900 312 T -20 320 z" fill="#F4F9FC" /><Derrick x={1000} y={300} h={250} t={1} f={f * 2} /><Snow f={f} n={40} />
          <rect x={976} y={302} width={48} height={depth} fill="#120805" /><rect x={990} y={290} width={20} height={Math.max(0, depth - 40)} fill="#A9B5BE" /><Bit x={1000} y={302 + depth} f={f} hot={0.5} />
          {new Array(6).fill(0).map((_, i) => { const u = ((f + i * 6) % 30) / 30; return <circle key={i} cx={1000 + (i % 2 ? 34 : -34) * (1 + u)} cy={290 + depth - u * 90} r={9 * (1 - u) + 2} fill="#C98F6A" opacity={1 - u} />; })}
        </Svg>
        <Label x={500} y={560} text={`${yr}`} size={210} at={so} bg="#F4F9FC" ink="#1D2B36" out={c("only")} /><Label x={1080} y={300 + Math.max(90, depth) - 50} text={`${fmt(12262 * (depth / 580))} m`} size={78} at={so + 6} bg="#FFC53A" ink="#1B1508" anchor="left" out={c("only")} />
      </AbsoluteFill>
      {iris > 0.4 ? <AbsoluteFill style={{ background: "#B9C4CB", opacity: ramp(f, c("only") + 5, c("only") + 11), overflow: "hidden" }}><Svg>
        {new Array(8).fill(0).map((_, i) => <g key={i}><rect x={(i % 4) * 500 - 40} y={i < 4 ? -20 : 520} width={492} height={532} fill={i % 3 ? "#A6B2BA" : "#98A5AE"} />{[0, 1, 2, 3].map((j) => <circle key={j} cx={(i % 4) * 500 - 14 + (j % 2) * 440} cy={(i < 4 ? 10 : 550) + (j > 1 ? 470 : 0)} r={9} fill="#6A7780" />)}</g>)}
        {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={[60, 380, 1820, 1500, 200, 1780][i]} cy={[80, 30, 120, 60, 1010, 940][i]} rx={250} ry={80} fill="#F6FAFC" opacity={0.9} />)}
        <circle cx={800} cy={480} r={330} fill="#4A3228" /><circle cx={800} cy={480} r={306} fill="#7A4A34" /><circle cx={800} cy={480} r={272} fill="#0A0504" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={800} cy={480} r={((240 - i * 60 + f * 0.8) % 260)} fill="none" stroke="#5A2416" strokeWidth={5} opacity={0.6} />)}<circle cx={800} cy={480} r={40} fill="#FF7A2E" opacity={0.5 + 0.2 * Math.sin(f / 4)} />
        {p > 0 ? <g transform={`translate(800 480) scale(${mix(2.6, 1, p)}) rotate(${(1 - p) * 60})`} opacity={Math.min(1, p * 2)}><circle cx={14} cy={20} r={272} fill="#000" opacity={0.25} /><circle r={272} fill="#FFFFFF" /><circle r={272} fill="none" stroke="#2F6FB0" strokeWidth={13} /><circle r={244} fill="none" stroke="#2F6FB0" strokeWidth={4} /><circle r={176} fill="#EEF3F6" stroke="#D3DDE4" strokeWidth={6} />{new Array(16).fill(0).map((_, i) => <path key={i} transform={`rotate(${i * 22.5}) translate(0 -211)`} d="M 0 -16 Q 13 0 0 16 Q -13 0 0 -16 z" fill="#2F6FB0" />)}<path d="M -110 -90 Q -50 -150 40 -146" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" /></g> : null}
        {(() => { const a = springAt(f, pl - 1, 14, 130), b = springAt(f, pl + 3, 14, 130); return <><g transform={`translate(${mix(-200, 400, a)} 480)`}><path d="M -9 -30 h 18 l 6 260 q -15 22 -30 0 z" fill="#DDE5EA" stroke="#5F6C78" strokeWidth={5} /><path d="M -38 -250 v 150 q 0 60 30 74 h 16 q 30 -14 30 -74 v -150 h -14 v 130 h -14 v -130 h -20 v 130 h -14 v -130 z" fill="#DDE5EA" stroke="#5F6C78" strokeWidth={5} /></g><g transform={`translate(${mix(1900, 1200, b)} 480)`}><path d="M -14 20 h 28 l 4 210 q -18 22 -36 0 z" fill="#8A5A2E" stroke="#4A2E16" strokeWidth={5} /><path d="M -14 20 V -250 Q 40 -210 34 -60 L 14 20 z" fill="#EEF3F6" stroke="#5F6C78" strokeWidth={5} /></g></>; })()}
        {f > wide - 4 ? <g stroke="#1D2B36" strokeWidth={9} strokeLinecap="round">{[-1, 1].map((d) => <path key={d} d={`M 800 850 H ${800 + d * 272 * ramp(f, wide - 4, wide + 8, out3)} m 0 -28 v 56`} />)}</g> : null}
      </Svg><Label x={800} y={852} text="23 cm" size={100} at={wide} bg="#FFC53A" ink="#1B1508" /></AbsoluteFill> : null}
    </AbsoluteFill>;
  }
  if (f < stop + 1) {
    const a = 0.55 * ramp(f, exp + 6, hun - 2, Easing.inOut(Easing.quad)), hot = springAt(f, was + 2, 13, 60) * (f >= was ? 1 : 0), b = Math.min(0.99, 0.99 * ramp(f, was - 1, eig - 5, out3)), [hx, hy] = f > was ? [9 * Math.sin(f * 2.7) * (1 - ramp(f, eig - 8, eig + 8)), 9 * Math.cos(f * 3.3) * (1 - ramp(f, eig - 8, eig + 8))] : [0, 0], sag = ramp(f, was + 8, eig + 6);
    return <AbsoluteFill style={{ background: "#3A1A12", overflow: "hidden" }}><AbsoluteFill style={{ scale: "1.03", translate: `${hx}px ${hy}px` }}>
      <Rock width={1960} height={1100} palette={DARK} seed={47} band={120} contrast={0.9} style={{ left: -20 }} />
      <Svg><Defs /><rect x={-20} width={1960} height={1100} fill="url(#ko-h)" /><rect x={-20} width={1960} height={1100} fill="#FF4A10" opacity={0.42 * hot} /><circle cx={800} cy={720} r={620} fill="url(#ko-g)" opacity={0.2 + 0.55 * hot} />
        <path d={`${line(jag(712, -10, 712, 770, 14, 8, "kh"))} Q 800 830 888 770 ${line(jag(888, 770, 888, -10, 14, 8, "ki"), "L")} z`} fill="#140906" stroke="#FF8A3A" strokeOpacity={0.3 + 0.6 * hot} strokeWidth={7} />
        <rect x={764} y={-10} width={72} height={540} fill="#A9B5BE" /><rect x={812} y={-10} width={24} height={540} fill="#59636C" />{[70, 250, 430].map((q) => <rect key={q} x={752} y={q} width={96} height={34} fill="#59636C" />)}<rect x={764} y={300} width={72} height={230} fill="#FF5A14" opacity={0.6 * hot} />
        <Bit x={800} y={745} s={2} f={f < was ? f : 0} hot={hot} sag={sag} />{sag > 0.2 ? [0, 1].map((i) => <path key={i} transform={`translate(${770 + i * 66} ${780 + ((f * 2 + i * 30) % 60)})`} d="M 0 -16 C 4 -8 11 -2 11 6 A 11 11 0 0 1 -11 6 C -11 -2 -4 -8 0 -16 z" fill="#FFB03A" />) : null}
        <Thermo x={420} y={790} h={500} w={74} t={Math.max(0.05, a)} color="#3E8FD6" /><Thermo x={1200} y={790} h={500} w={74} t={Math.max(0.05, b)} color="#E8412C" />
        {new Array(16).fill(0).map((_, i) => { const u = (random("he" + i) + f * 0.012) % 1; return <path key={i} d={`M ${random("hf" + i) * 1900} ${1050 - u * 900} q 26 -36 0 -72 t 0 -72`} fill="none" stroke="#FFB868" strokeWidth={6} strokeLinecap="round" opacity={(0.15 + 0.35 * hot) * Math.sin(u * Math.PI)} />; })}
      </Svg>
      <Label x={420} y={130} text={`${Math.round((a / 0.55) * 100)} °C`} size={116} at={exp + 4} bg="#E3F1FC" ink="#1B4F86" /><Label x={420} y={890} text="EXPECTED" size={52} at={exp + 1} bg="#1B4F86" />
      <Label x={1200} y={130} text={`${Math.round((b / 0.99) * 180)} °C`} size={136} at={was - 1} bg="#FFF3CF" ink="#B5280C" /><Label x={1200} y={890} text="REAL" size={52} at={was - 1} bg="#B5280C" />
    </AbsoluteFill></AbsoluteFill>;
  }
  const t = ramp(f, st - 13, st + 1, Easing.in(Easing.quad)), [hx, hy] = shake(f, st + 1, 18, 7);
  return <AbsoluteFill style={{ background: "#9CB0BD", overflow: "hidden" }}><Svg><g transform={`translate(${hx} ${hy})`}><Lid f={f} t={Math.max(0.12, t)} bolt={ramp(f, st + 6, st + 36, (q) => q)} />
    {f > st ? new Array(14).fill(0).map((_, i) => { const u = ramp(f, st, st + 24, out3), a = (i / 14) * TAU; return <ellipse key={i} cx={800 + Math.cos(a) * (330 + 240 * u)} cy={710 + Math.sin(a) * (110 + 90 * u) - 30 * u} rx={60 + 40 * u} ry={26 + 20 * u} fill="#FFFFFF" opacity={0.85 * (1 - u)} />; }) : null}
  </g><Snow f={f} /></Svg></AbsoluteFill>;
};
