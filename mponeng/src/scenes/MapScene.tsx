import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Panel, PanelText } from "../../../templates/remotion/Callouts";
import { sans } from "../../../templates/remotion/fonts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp, springAt } from "../../../templates/remotion/math";
import { cue } from "../cues";

// Cream paper map. Hand-traced outlines [lon, lat]; good for a picture, not for navigation.
const AFRICA: [number, number][] = [[-6, 35.8], [-2, 35.1], [3, 36.9], [8, 37], [10.5, 37.2], [10, 34], [13, 32.8], [15.5, 32.2], [19, 30.3], [20.5, 32.6], [25, 31.7], [29, 30.9], [32.3, 31.2], [32.6, 29.8], [35.5, 24], [37.2, 21], [37.5, 18.5], [39.5, 15.5], [43.2, 12.2], [43.3, 11.4], [47, 11.1], [51.2, 11.9], [50.8, 9.5], [48, 5], [44, 1.5], [41, -1.8], [39.3, -4.5], [38.8, -6.5], [39.5, -9], [40.6, -11], [40.6, -15], [37, -17.8], [34.8, -19.8], [35.4, -22.2], [35.4, -24], [32.8, -25.8], [32.8, -27.5], [31.2, -29.8], [29.5, -31.6], [27.9, -33.1], [25.8, -33.9], [22.5, -34.1], [20, -34.8], [18.4, -34.2], [18.2, -32.2], [16.8, -29.2], [15.2, -26.8], [14.4, -22.8], [12, -18], [13.6, -12.6], [12.4, -6.2], [9, -1], [9.6, 3.8], [8.5, 4.6], [6, 4.3], [4.2, 6.3], [-2, 4.8], [-7.6, 4.4], [-11.5, 6.8], [-13.3, 9], [-15, 11], [-16.8, 12.8], [-17.4, 14.7], [-16.3, 19], [-17, 21], [-14.8, 25.7], [-12, 28], [-9.7, 30], [-9.2, 32.5], [-6.8, 34.2]];
const MADAG: [number, number][] = [[49.3, -12], [50.4, -15.6], [47.2, -24.9], [44.8, -25.5], [43.3, -22], [44.4, -19.8], [44, -17], [47, -15.2]];
const SA: [number, number][] = [[16.8, -28.6], [17.4, -28.8], [19, -28.9], [20, -28.4], [20, -24.8], [20.7, -26.8], [22.6, -26], [23.3, -25.3], [25.4, -25.7], [26.5, -24.5], [27.2, -23.5], [29.3, -22.2], [31.2, -22.3], [31.9, -24.3], [32, -25.9], [31.3, -26], [30.9, -27], [31.9, -27.3], [32.8, -26.9], [32.8, -27.5], [31.2, -29.8], [29.5, -31.6], [27.9, -33.1], [25.8, -33.9], [22.5, -34.1], [20, -34.8], [18.4, -34.2], [18.2, -32.2]];
const PIN: [number, number] = [27.42, -26.42];
const INK = "#2A2119";
const RED = "#B8472A";

const Headframe: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M -34 0 L -14 -120 L 14 -120 L 34 0 M -28 -36 H 28 M -22 -72 H 22 M -28 -36 L 22 -72 M 28 -36 L -22 -72 M -22 -72 L 14 -120 M 22 -72 L -14 -120 M 14 -112 L 92 0" />
    <circle cx={0} cy={-132} r={20} fill="#F6EEDC" />
    <path d="M -20 -132 H 20 M 0 -152 V -112" strokeWidth={3} />
    <path d="M -58 0 H 104" />
  </g>
);

const BARS = [
  { name: "Grand Canyon", v: 1.8, x: 220, c: "#C98A4B", txt: "1.8 km" },
  { name: "TauTona mine", v: 3.9, x: 540, c: "#8A7462", txt: "3.9 km" },
  { name: "Mponeng", v: 4.0, x: 860, c: RED, txt: "4 km" },
];

export const MapScene: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tPin = cue("map", "mponeng");
  const tSA = cue("map", "south");
  const tDeep = cue("map", "deepest");
  const tNo = cue("map", "no one");
  const tEver = cue("map", "ever");
  const tDeeper = cue("map", "deeper");
  const k = mix(11.5, 39, springAt(f, 6, 24, 34));
  const cy = mix(700, 800, ramp(f, 6, 50));
  const lon0 = mix(18, PIN[0], ramp(f, 4, 34));
  const lat0 = mix(2, PIN[1], ramp(f, 4, 34));
  const P = ([lo, la]: [number, number]) => [540 + (lo - lon0) * k * 0.92, cy - (la - lat0) * k];
  const path = (p: [number, number][]) => p.map((q, i) => `${i ? "L" : "M"}${P(q).map((v) => v.toFixed(1)).join(" ")}`).join(" ") + "Z";
  const [px, py] = P(PIN);
  const drop = springAt(f, tPin - 6, 12, 190);
  const sa = ramp(f, tSA - 14, tSA - 2);
  const swap = ramp(f, tNo - 12, tNo - 2);
  const S = 460; // ground line in the bar chart
  const K = 232; // px per km

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%,#F9F3E4,#EBDFC6 75%,#DCCBA8)" }}>
      {swap < 1 && (
        <AbsoluteFill style={{ opacity: 1 - swap }}>
          <Svg>
            {Array.from({ length: 15 }, (_, i) => -60 + i * 10).map((q) => <g key={q} stroke="#BBA98A" strokeOpacity={0.45} strokeWidth={2}><line x1={0} x2={1080} y1={P([0, q])[1]} y2={P([0, q])[1]} /><line y1={0} y2={1920} x1={P([q, 0])[0]} x2={P([q, 0])[0]} /></g>)}
            {[AFRICA, MADAG].map((p, i) => <g key={i}><path d={path(p)} transform="translate(8 12)" fill="#8C7550" opacity={0.25} /><path d={path(p)} fill="#D9C08F" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>)}
            <path d={path(SA)} fill={RED} fillOpacity={0.85 * sa} stroke={INK} strokeWidth={4 * sa} strokeLinejoin="round" />
            <g opacity={Math.min(1, drop * 2)} transform={`translate(0 ${(1 - drop) * -260})`}>
              <circle cx={px} cy={py} r={92} fill="#F6EEDC" stroke={INK} strokeWidth={6} />
              <Headframe x={px - 12} y={py + 52} s={0.66} />
            </g>
            <circle cx={px} cy={py} r={92 + 200 * (1 - hit(f, tPin, 12))} fill="none" stroke={INK} strokeWidth={5} opacity={hit(f, tPin, 12)} />
          </Svg>
          <Panel at={tPin - 6} light left={140} top={240} width={800} height={250} accent={INK}>
            <PanelText top={22} size={112}>MPONENG</PanelText>
            {f >= tSA - 10 && <PanelText top={164} size={46} track="0.1em" color={RED}>SOUTH AFRICA</PanelText>}
          </Panel>
          <Panel at={tDeep - 8} light left={140} top={1310} width={800} height={190} accent={RED}>
            <PanelText top={30} size={58} color={RED}>DEEPEST GOLD MINE</PanelText>
            <PanelText top={106} size={44} track="0.12em">ON EARTH</PanelText>
          </Panel>
        </AbsoluteFill>
      )}
      {swap > 0 && (
        <AbsoluteFill style={{ opacity: swap }}>
          <Svg>
            <rect x={0} y={S} width={1080} height={1460} fill="#CDB68A" />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={0} y={S + 70 + i * 160} width={1080} height={60} fill="#B99F70" opacity={0.35} />)}
            {[1, 2, 3, 4].map((q) => <g key={q}><line x1={65} x2={1015} y1={S + q * K} y2={S + q * K} stroke={INK} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="10 10" /></g>)}
            {BARS.map((b, i) => {
              const g = ramp(f, tNo - 6 + i * 10, (i === 2 ? tDeeper : tEver + 4 + i * 6), (t) => 1 - (1 - t) ** 3);
              return <rect key={b.name} x={b.x - 62} y={S} width={124} height={b.v * K * g} fill={b.c} stroke={INK} strokeWidth={4} />;
            })}
            <line x1={0} x2={1080} y1={S} y2={S} stroke={INK} strokeWidth={6} />
            <Headframe x={852} y={S - 3} s={0.8} />
          </Svg>
          {BARS.map((b, i) => (
            <React.Fragment key={b.name}>
              {f >= tNo - 4 + i * 6 && <div style={{ position: "absolute", left: b.x - 150, width: 300, top: i === 2 ? 266 : 380, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 36, color: INK }}>{b.name}</div>}
              {f >= (i === 2 ? tDeeper - 4 : tEver + 6 + i * 6) && <div style={{ position: "absolute", left: b.x - 150, width: 300, top: i === 0 ? S + b.v * K + 14 : S + b.v * K - 78, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: i === 2 ? 40 : 36, color: i === 0 ? INK : "#FFFFFF" }}>{b.txt}</div>}
            </React.Fragment>
          ))}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
