import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, random, staticFile, useCurrentFrame } from "remotion";
import { serif } from "../../templates/remotion/fonts";
import { Grain } from "../../templates/remotion/Grain";
import { Svg } from "../../templates/remotion/Hud";
import { ramp, rnd, springAt } from "../../templates/remotion/math";
import { makeTheme, ThemeContext } from "../../templates/remotion/theme";
import { Line, Tag } from "../../templates/remotion/Type";
import strikes from "./strikes.json";

/** Midpoint-displaced lightning. */
const bolt = (id: string, a: number[], b: number[], rough: number): number[][] => {
  let p = [a, b];
  for (let k = 0; k < 6; k++) {
    p = p.flatMap((q, i) => (i === p.length - 1 ? [q] : [q, [(q[0] + p[i + 1][0]) / 2 + rnd(`${id}x${k}-${i}`) * rough, (q[1] + p[i + 1][1]) / 2 + rnd(`${id}y${k}-${i}`) * rough * 0.5]]));
    rough *= 0.52;
  }
  return p;
};
const tree = (id: string, a: number[], b: number[], ends: number[][]) => {
  const main = bolt(id, a, b, 120);
  return [{ p: main, w: 7 }, ...ends.map((e, i) => ({ p: bolt(id + i, main[[22, 36, 46][i]], e, 50 - i * 8), w: 3.5 - i * 0.5 }))];
};
const BOLTS = [
  tree("m", [560, 150], [236, 760], [[150, 470], [430, 690], [110, 700]]),
  tree("r", [700, 190], [985, 720], [[1010, 420], [830, 640], [1040, 640]]),
  tree("k", [430, 60], [150, 600], [[90, 300], [330, 520], [60, 520]]),
];
const LETTERS: [string, number][] = [["L", 40], ["A", 226], ["V", 590], ["A", 806]];
export const RISE_AT = 262;

export const VolcanoFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const live = strikes.map((s) => ({ ...s, age: frame - s.f })).filter((s) => s.age >= 0 && s.age < 13);
  const flash = live.reduce((m, s) => Math.max(m, s.g * Math.exp(-s.age / 3.5)), 0);
  const base = ramp(frame, 400, 440);
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#1A0E22", accent: "#FF8A3C", ink: "#FFEBD6" })}>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, #15163F 0%, #35256B 22%, #7C3585 42%, #D94F76 60%, #FF8E5A 74%, #FFC27A 86%)" }}>
        <Audio src={staticFile("films/05.wav")} />
        <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 8% 78%, rgba(255,214,140,0.75), rgba(255,160,90,0) 70%)" }} />
        <Svg>
          {new Array(260).fill(0).map((_, i) => { const y = random(`sy${i}`) ** 1.6 * 900; return <circle key={i} cx={random(`sx${i}`) * 1080} cy={y} r={0.7 + 1.9 * random(`sr${i}`) ** 3} fill="#FFF4E4" opacity={(1 - y / 900) * (0.35 + 0.65 * random(`so${i}`)) * (0.75 + 0.25 * Math.sin(frame * 0.12 + i))} />; })}
        </Svg>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 25%, #B9A2FF, #6A4BD8 60%, transparent)", opacity: 0.45 * flash }} />
        <div style={{ position: "absolute", left: 0, top: 590, fontFamily: serif, fontSize: 470, lineHeight: 1, color: "#FFE9CF" }}>
          {LETTERS.map(([ch, x], i) => {
            const g = springAt(frame, RISE_AT + i * 7, 17, 60);
            return <span key={i} style={{ position: "absolute", left: x, top: 0, translate: `0px ${(1 - g) * 900}px`, opacity: frame < RISE_AT ? 0 : 1 }}>{ch}</span>;
          })}
        </div>
        <OffthreadVideo src={staticFile("films/05-plate.mov")} transparent muted style={{ position: "absolute" }} />
        <Svg>
          <defs><filter id="g1" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="26" /></filter><filter id="g2" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="7" /></filter></defs>
          {live.map((s) => {
            const flick = s.age === 3 ? 0.35 : Math.min(1, 1.25 * Math.exp(-Math.max(0, s.age - 5) / 3.2));
            const grown = Math.min(1, (s.age + 1) / 2); // strikes downward over two frames
            return (
              <g key={s.f} opacity={flick} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ mixBlendMode: "screen" }}>
                {BOLTS[s.bolt].filter((_, i) => i === 0 || s.age > 0).map(({ p, w }, i) => {
                  const d = p.slice(0, Math.ceil(p.length * grown)).map((q) => q.join(",")).join(" ");
                  return <g key={i}><polyline points={d} stroke="#8F6BFF" strokeWidth={w * 9} filter="url(#g1)" opacity={0.75} /><polyline points={d} stroke="#BFA8FF" strokeWidth={w * 2.4} filter="url(#g2)" /><polyline points={d} stroke="#FFFFFF" strokeWidth={w} /></g>;
                })}
              </g>
            );
          })}
          {new Array(170).fill(0).map((_, i) => {
            const life = 90 + 120 * random(`el${i}`);
            const u = ((frame + random(`eo${i}`) * life) % life) / life;
            const a = random(`ea${i}`) * Math.PI * 2;
            const r = 80 + 640 * random(`er${i}`) ** 0.7;
            const near = random(`en${i}`) ** 7;
            const x = 520 + Math.cos(a) * r * (0.55 + 0.6 * u) + 26 * Math.sin(frame * 0.05 + i) + 90 * u;
            const y = 1060 + Math.sin(a) * r * 0.8 - 420 * u * (1 + near);
            return <circle key={i} cx={x} cy={y} r={1.4 + 1.8 * random(`es${i}`) + near * 11} fill={random(`ec${i}`) > 0.5 ? "#FFB45A" : "#FF6A2A"} opacity={Math.min(1, u * 8, (1 - u) * 3) * (near > 0.25 ? 0.4 : 0.95)} filter={near > 0.25 ? "url(#g2)" : undefined} />;
          })}
        </Svg>
        <AbsoluteFill style={{ opacity: base, background: "linear-gradient(to bottom, rgba(16,8,24,0) 82%, rgba(16,8,24,0.82) 89%, rgba(16,8,24,0.92) 100%)" }} />
        <Line text="It leaves the vent" top={1672} size={92} at={424} left={66} />
        <Line text="at 1,100 °C." top={1764} size={92} at={440} left={66} color="#FFA45C" />
        <Tag text={"BASALT\nERUPTION"} top={1786} right={66} size={28} at={456} color="#FFEBD6" />
        <Grain />
        <AbsoluteFill style={{ background: "#0B0716", opacity: 1 - ramp(frame, 0, 10, Easing.out(Easing.quad)) }} />
      </AbsoluteFill>
    </ThemeContext.Provider>
  );
};
