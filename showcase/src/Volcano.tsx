import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { serif } from "../../templates/remotion/fonts";
import { Grain } from "../../templates/remotion/Grain";
import { Svg } from "../../templates/remotion/Hud";
import { rnd } from "../../templates/remotion/math";
import { makeTheme, ThemeContext } from "../../templates/remotion/theme";
import { Line, Tag } from "../../templates/remotion/Type";

/** Midpoint-displaced lightning, with branches. */
const bolt = (id: string, a: number[], b: number[], rough: number): number[][] => {
  let p = [a, b];
  for (let k = 0; k < 6; k++) {
    p = p.flatMap((q, i) => (i === p.length - 1 ? [q] : [q, [(q[0] + p[i + 1][0]) / 2 + rnd(`${id}x${k}-${i}`) * rough, (q[1] + p[i + 1][1]) / 2 + rnd(`${id}y${k}-${i}`) * rough * 0.5]]));
    rough *= 0.52;
  }
  return p;
};
const main = bolt("m", [560, 150], [236, 760], 120);
const BOLTS = [{ p: main, w: 7 }, { p: bolt("b1", main[22], [150, 470], 55), w: 3.5 }, { p: bolt("b2", main[36], [430, 690], 45), w: 3 }, { p: bolt("b3", main[46], [110, 700], 35), w: 2.5 }];
const LETTERS: [string, number][] = [["L", 40], ["A", 226], ["V", 590], ["A", 806]];

export const Volcano: React.FC = () => (
  <ThemeContext.Provider value={makeTheme({ bg: "#1A0E22", accent: "#FF8A3C", ink: "#FFEBD6" })}>
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, #15163F 0%, #35256B 22%, #7C3585 42%, #D94F76 60%, #FF8E5A 74%, #FFC27A 86%)" }}>
      <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 8% 78%, rgba(255,214,140,0.75), rgba(255,160,90,0) 70%)" }} />
      <Svg>
        {new Array(260).fill(0).map((_, i) => { const y = random(`sy${i}`) ** 1.6 * 900; return <circle key={i} cx={random(`sx${i}`) * 1080} cy={y} r={0.7 + 1.9 * random(`sr${i}`) ** 3} fill="#FFF4E4" opacity={(1 - y / 900) * (0.35 + 0.65 * random(`so${i}`))} />; })}
      </Svg>
      <div style={{ position: "absolute", left: 0, top: 590, fontFamily: serif, fontSize: 470, lineHeight: 1, color: "#FFE9CF" }}>
        {LETTERS.map(([ch, x], i) => <span key={i} style={{ position: "absolute", left: x, top: 0 }}>{ch}</span>)}
      </div>
      <Img src={staticFile("volcano.png")} style={{ position: "absolute" }} />
      <Svg>
        <defs><filter id="g1" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="26" /></filter><filter id="g2" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="7" /></filter></defs>
        {BOLTS.map(({ p, w }, i) => {
          const d = p.map((q) => q.join(",")).join(" ");
          return (
            <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ mixBlendMode: "screen" }}>
              <polyline points={d} stroke="#8F6BFF" strokeWidth={w * 9} filter="url(#g1)" opacity={0.75} />
              <polyline points={d} stroke="#BFA8FF" strokeWidth={w * 2.4} filter="url(#g2)" />
              <polyline points={d} stroke="#FFFFFF" strokeWidth={w} />
            </g>
          );
        })}
        {new Array(170).fill(0).map((_, i) => {
          const [a, r] = [random(`ea${i}`) * Math.PI * 2, 120 + 620 * random(`er${i}`) ** 0.7];
          const near = random(`en${i}`) ** 7;
          return <circle key={i} cx={520 + Math.cos(a) * r} cy={980 + Math.sin(a) * r * 0.95} r={1.4 + 1.8 * random(`es${i}`) + near * 11} fill={random(`ec${i}`) > 0.5 ? "#FFB45A" : "#FF6A2A"} opacity={near > 0.25 ? 0.4 : 0.95} filter={near > 0.25 ? "url(#g2)" : undefined} />;
        })}
      </Svg>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(16,8,24,0) 82%, rgba(16,8,24,0.82) 89%, rgba(16,8,24,0.92) 100%)" }} />
      <Line text="It leaves the vent" top={1672} size={92} at={-60} left={66} />
      <Line text="at 1,100 °C." top={1764} size={92} at={-60} left={66} color="#FFA45C" />
      <Tag text={"BASALT\nERUPTION"} top={1786} right={66} size={28} at={-60} color="#FFEBD6" />
      <Grain />
    </AbsoluteFill>
  </ThemeContext.Provider>
);
