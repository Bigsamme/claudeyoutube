import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CaptionShade, Plate } from "../../../../templates/remotion/Film";
import { cue, cueEnd } from "../film";
import { Big, clamp01, curve, Full, Hut, lerpC, Mist, mix, NightSky, P2, Puff, ramp, random, rnd, Tree } from "./common";

const c = (p: string) => cue("night", p), e = (p: string) => cueEnd("night", p);
const BANDS = [0, 1, 2, 3, 4, 5, 6];
const bandY = (k: number, x: number) => 800 + k * 158 + (k % 2 ? 1 : -1) * (x - 540) * (0.10 + k * 0.012) + Math.sin(x * 0.007 + k * 2.1) * (16 + k * 5);
/** [band, x] of every house. */
const HOUSES: [number, number][] = [[0, 380], [0, 560], [0, 470], [1, 700], [1, 610], [1, 260], [2, 330], [2, 460], [2, 800], [2, 180], [3, 640], [3, 800], [3, 250], [4, 220], [4, 430], [4, 860], [5, 600], [5, 850], [5, 150]];

/** Moonlit valley of villages. dark(k): 0..1 how far the gas has filled band k; the lights there go out with it. */
export const Valley: React.FC<{ f: number; dark: (k: number) => number }> = ({ f, dark }) => (
  <g>
    <NightSky id="nv" f={f} moon={[210, 640]} r={56} />
    <path d="M -60 860 L 120 720 L 300 690 L 430 610 C 470 660 520 674 560 672 C 610 670 640 650 690 580 L 860 700 L 980 660 L 1140 780 L 1140 1000 L -60 1000 Z" fill="#2B4F78" />
    <path d="M 430 610 L 300 690 L 360 720 Z M 690 580 L 860 700 L 720 690 Z" fill="#3E6A96" />
    <Mist id="nvm0" pts={new Array(14).fill(0).map((_, i): [number, number, number, number] => { const p = (random(`nr${i}`) + f * 0.012) % 1; return [mix(555, 500 + rnd(`nx${i}`) * 90, p), mix(650, 830, p), 50 + 50 * p, 0.95 * Math.min(1, p * 6)]; })} />
    {BANDS.map((k) => {
      const s = 0.34 + k * 0.2, d = dark(k), top = new Array(13).fill(0).map((_, i): P2 => [-60 + i * 100, bandY(k, -60 + i * 100)]);
      return (
        <g key={k}>
          <path d={`${curve(top)} L 1140 2100 L -60 2100 Z`} fill={lerpC("#2C5878", "#0B2036", k / 6)} />
          <path d={curve(top)} stroke={lerpC("#6FA0BE", "#2F5C80", k / 6)} strokeWidth={4 + k} fill="none" />
          {new Array(9).fill(0).map((_, i) => { const x = 60 + ((i * 263 + k * 151) % 1020); return HOUSES.some(([b, h]) => b === k && Math.abs(h - x) < 85 * s + 34) ? null : <Tree key={i} x={x} y={bandY(k, x) + 8 + 26 * s * random(`vt${k}${i}`)} s={s * (0.8 + 0.4 * random(`vs${k}${i}`))} a={lerpC("#1F4A55", "#0A2430", k / 6)} b={lerpC("#3F7383", "#1E4458", k / 6)} sway={Math.sin(f * 0.05 + i) * 1.5} />; })}
          {HOUSES.map(([b, x], i) => (b === k ? <Hut key={i} x={x} y={bandY(k, x) + 10 * s} s={s * 0.95} lit={1 - clamp01((d * 1.6 - random(`hd${i}`) * 0.6) * 3)} wall={lerpC("#55586E", "#2F3448", k / 6)} roof={lerpC("#4B5A6E", "#27374C", k / 6)} /> : null))}
          <Mist id={`nvm${k + 1}`} pts={new Array(11).fill(0).map((_, i): [number, number, number, number] => { const x = ((i * 131 + f * (2 + k * 0.6) * (k % 2 ? -1 : 1) + 4000) % 1320) - 120; return [x, bandY(k, x) + 20 * s, 110 + 95 * s, 0.8 * clamp01(d * 1.5 - random(`md${k}${i}`) * 0.5)]; })} flat={0.42} />
        </g>
      );
    })}
  </g>
);

const WAVE = "M -80 1990 L -80 1130 C 90 1060 190 760 380 560 C 560 380 850 360 950 600 C 1000 740 930 850 810 860 C 850 770 800 660 690 670 C 545 690 480 870 520 1050 C 570 1270 800 1390 1160 1400 L 1160 1990 Z";
const Flood: React.FC<{ f: number; at: number; x1: number; x2: number; out: number }> = ({ f, at, x1, x2, out }) => {
  const s = ramp(f, at, at + 9, (t) => 1 - (1 - t) ** 3), t = f - at, a = ramp(f, x1, x1 + 5, (q) => q), b = ramp(f, x2, x2 + 5, (q) => q), hit = f >= x2 + 4 ? Math.exp(-(f - x2 - 4) / 5) : 0, go = ramp(f, out, out + 12, (q) => q * q);
  const X = (d: string, p: number) => p > 0 ? <g><path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke="#FFFFFF" strokeWidth={118} strokeLinecap="round" fill="none" /><path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke="#DB2B27" strokeWidth={84} strokeLinecap="round" fill="none" /></g> : null;
  return (
    <Full>
      <g transform={`translate(${rnd(`j${f}`) * 14 * hit} ${(1 - s) * 1960}) rotate(${(1 - s) * 5} 540 960) translate(540 960) scale(${1 + 0.03 * hit}) translate(-540 -960)`}>
        <rect x={-80} y={-80} width={1240} height={2100} fill="#F4E9CF" />
        {new Array(26).fill(0).map((_, i) => <path key={i} d={`M -80 ${i * 78} q 300 ${rnd(`pp${i}`) * 26} 620 0 t 620 0`} stroke="#D9C79C" strokeOpacity={0.45} strokeWidth={3} fill="none" />)}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M ${640 + i * 66} ${150 + (i % 3) * 60} l -40 130`} stroke="#6E93B4" strokeWidth={8} strokeLinecap="round" opacity={0.6} />)}
        <Hut x={760} y={1370} s={2} wall="#C98A5C" roof="#8A6A3C" /><Tree x={960} y={1390} s={1.9} sway={8} />
        <g transform={`translate(${Math.sin(t * 0.12) * 14 + t * 0.7} ${Math.cos(t * 0.12) * 8})`}>
          <path d={WAVE} fill="#1F7FB4" stroke="#0C3C66" strokeWidth={14} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-60 + i * 30} ${1330 + i * 150} C ${130 + i * 46} ${1230 + i * 130} ${210 + i * 40} ${900 + i * 70} ${370 + i * 34} ${740 + i * 40}`} stroke={i % 2 ? "#8FD6EE" : "#125C96"} strokeWidth={24} strokeLinecap="round" fill="none" />)}
          <path d="M 420 1560 C 640 1620 860 1600 1100 1540 M 180 1690 C 480 1760 800 1740 1120 1680" stroke="#8FD6EE" strokeWidth={20} strokeLinecap="round" fill="none" />
          <Puff pts={([[330, 610, 60], [420, 520, 74], [530, 446, 82], [650, 404, 86], [770, 410, 84], [870, 470, 80], [935, 560, 74], [965, 670, 66], [945, 780, 60], [880, 850, 50], [812, 868, 36]] as [number, number, number][]).map(([x, y, r], i) => [x, y + Math.sin(t * 0.3 + i) * 6, r])} mid="#E8F5FB" lo="#7FB9D8" />
          {new Array(16).fill(0).map((_, i) => { const p = ((i * 0.37 + t * 0.03) % 1); return <circle key={i} cx={860 + rnd(`fx${i}`) * 170} cy={880 + p * 420} r={8 + 12 * random(`fr${i}`)} fill="#fff" stroke="#7FB9D8" strokeWidth={4} opacity={1 - p} />; })}
        </g>
        {X("M 170 470 L 910 1330", a)}{X("M 910 470 L 170 1330", b)}
      </g>
      {go > 0 ? <circle cx={330} cy={1100} r={go * 1500} fill="#2F93C2" stroke="#E8F5FB" strokeWidth={46 * Math.min(1, go * 5)} /> : null}
    </Full>
  );
};

export const Night: React.FC = () => {
  const f = useCurrentFrame();
  const lake = c("a lake"), killed = c("killed"), num = e("seventeen hundred"), flood = c("and it"), up = ramp(f, lake - 5, lake + 9), n = Math.round(1746 * ramp(f, killed, num - 3, (t) => 1 - (1 - t) ** 2));
  const dark = (k: number) => ramp(f, killed + k * 10 - 4, killed + k * 10 + 18, (t) => t);
  return (
    <AbsoluteFill style={{ background: "#0A1C38" }}>
      {f < lake + 10 ? <><Plate name="burst" fallback="linear-gradient(#10264a 0%, #37659a 38%, #cfe2f7 44%, #274d7c 56%, #0a1c38 100%)" style={{ translate: `0 ${-up * 700}px`, filter: "brightness(1.12) contrast(1.12)" }} /><CaptionShade strength={0.35} color="4,14,34" /></> : null}
      {f > lake - 6 && f < flood + 12 ? <><Full><g transform={`translate(0 ${(1 - up) * 1960}) translate(540 1900) scale(${1 + 0.0007 * (f - lake)}) translate(-540 -1900)`}><Valley f={f} dark={dark} /></g>{up < 1 ? <Mist id="seam" pts={new Array(22).fill(0).map((_, i): [number, number, number, number] => [((i * 197) % 1200) - 60, (1 - up) * 1960 - 310 + rnd(`se${i}`) * 90, 330, 1])} flat={0.75} color="#C9DAF0" /> : null}</Full><CaptionShade strength={0.5} color="4,14,34" /></> : null}
      {f >= killed ? <><Big y={190} text={n.toLocaleString("en-US")} at={killed} out={flood + 8} size={230} /><Big y={430} text="PEOPLE" at={killed + 4} out={flood + 8} size={96} /></> : null}
      {f >= flood - 3 ? <Flood f={f} at={flood - 1} x1={c("wasn't") + 1} x2={c("flood") + 1} out={220} /> : null}
    </AbsoluteFill>
  );
};
