import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { Grain } from "../../templates/remotion/Grain";
import { Line, Tag } from "../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../templates/remotion/theme";
import { TAU, ramp, rnd, springAt } from "../../templates/remotion/math";

// 30 s, 1080x1920, 30 fps. Scenes: hook 0-150, colours 150-330, scattering 330-540, every direction 540-720, sunset 720-900.
export const SKY_FRAMES = 900;
const W = 1080;
const H = 1920;
const RAINBOW = ["#E5484D", "#F2994A", "#F2C94C", "#4CB782", "#2F80ED", "#5B4CDB", "#8E4EC6"];

/** Sky gradient that turns from midday blue to sunset over frames 720-800. */
const Sky: React.FC = () => {
  const f = useCurrentFrame();
  const k = ramp(f, 720, 800);
  const top = interpolateColors(k, [0, 1], ["#2E7CD6", "#2B2F6B"]);
  const mid = interpolateColors(k, [0, 1], ["#6FB2EE", "#E06A4E"]);
  const low = interpolateColors(k, [0, 1], ["#CFE7FA", "#F7B267"]);
  return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${low} 100%)` }} />;
};

/** Sun disc with a soft glow. y slides down for the sunset. */
const Sun: React.FC<{ x: number; y: number; r: number; color?: string }> = ({ x, y, r, color = "#FFF6D8" }) => (
  <div style={{ position: "absolute", left: x - r * 3, top: y - r * 3, width: r * 6, height: r * 6, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color} 16%, rgba(255,240,200,0.35) 24%, rgba(255,240,200,0) 50%)` }} />
);

/** A wave drawn as an SVG path from (x0,y0) toward angle a, over length len, wavelength wl. t = 0..1 drawn. */
const wavePath = (x0: number, y0: number, a: number, len: number, wl: number, amp: number, t: number, phase: number) => {
  const pts: string[] = [];
  const n = Math.max(2, Math.floor(len * t / 4));
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * len * t;
    const off = Math.sin((s / wl) * TAU - phase) * amp;
    const x = x0 + Math.cos(a) * s - Math.sin(a) * off;
    const y = y0 + Math.sin(a) * s + Math.cos(a) * off;
    pts.push(`${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
};

/** Scene 1: the question over a clear sky. */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#4F98E2", accent: "#FFF2C2", ink: "#FFFFFF" })}>
      <Sun x={760} y={520 - ramp(f, 0, 150) * 40} r={70} />
      <Tag text="EVERYDAY PHYSICS" top={1060} at={12} left={90} />
      <Line text="Why is" top={1120} size={150} at={20} />
      <Line text="the sky blue?" top={1290} size={150} at={[30, 38, 46]} />
    </ThemeContext.Provider>
  );
};

/** Scene 2: one white beam fans out into every colour. */
const Colours: React.FC = () => {
  const f = useCurrentFrame();
  const beam = ramp(f, 0, 30);
  const fan = ramp(f, 30, 80);
  const out = ramp(f, 165, 180);
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#6FB2EE", accent: "#FFF2C2", ink: "#FFFFFF" })}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 1 - out }}>
        <line x1={-20} y1={560} x2={-20 + 560 * beam} y2={560} stroke="#FFFDF2" strokeWidth={26} strokeLinecap="round" />
        {RAINBOW.map((c, i) => {
          const a = ((i - 3) * 0.075) * fan;
          const len = 620 * fan;
          return <line key={c} x1={540} y1={560} x2={540 + Math.cos(a) * len} y2={560 + Math.sin(a) * len} stroke={c} strokeWidth={22} strokeLinecap="round" opacity={fan} />;
        })}
        <polygon points="540,470 470,640 610,640" fill="rgba(255,255,255,0.35)" stroke="#FFFFFF" strokeWidth={4} opacity={beam} />
      </svg>
      <Line text="Sunlight carries" top={1080} size={120} at={20} out={160} />
      <Line text="every colour." top={1220} size={120} at={[34, 42]} out={160} />
      <Tag text="RED  ORANGE  YELLOW  GREEN  BLUE  VIOLET" top={1420} at={70} out={160} size={28} left={90} />
    </ThemeContext.Provider>
  );
};

/** Scene 3: air molecules. Short blue waves bounce off in all directions, long red waves pass straight through. */
const Scatter: React.FC = () => {
  const f = useCurrentFrame();
  const out = ramp(f, 195, 210);
  const mols = Array.from({ length: 9 }, (_, i) => ({ x: 300 + (i % 3) * 240 + (i === 4 ? 0 : rnd(`mx${i}`) * 40), y: 380 + Math.floor(i / 3) * 200 + (i === 4 ? 0 : rnd(`my${i}`) * 40) }));
  const red = ramp(f, 10, 70);
  const blue = ramp(f, 50, 100);
  const bounce = ramp(f, 95, 150);
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#6FB2EE", accent: "#123A73", ink: "#FFFFFF" })}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 1 - out }}>
        <path d={wavePath(-40, 470, 0, 1180, 150, 26, red, f * 0.25)} stroke="#E5484D" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={wavePath(-40, 580, 0, 580 * blue, 55, 22, 1, f * 0.4)} stroke="#2F80ED" strokeWidth={10} fill="none" strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * TAU + 0.3;
          return <path key={i} d={wavePath(540, 580, a, 420, 55, 16, bounce, f * 0.4)} stroke="#2F80ED" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />;
        })}
        {mols.map((m, i) => {
          const s = springAt(f, i * 3, 14, 140);
          return <circle key={i} cx={m.x} cy={m.y} r={22 * s} fill="#FFFFFF" opacity={0.9} />;
        })}
      </svg>
      <Tag text="LONG RED WAVES PASS THROUGH" top={300} at={40} out={190} size={30} left={90} color="#FFFFFF" />
      <Tag text="SHORT BLUE WAVES BOUNCE" top={1130} at={100} out={190} size={30} left={90} color="#FFFFFF" />
      <Line text="Air scatters blue" top={1250} size={112} at={110} out={190} />
      <Line text="about 5x more" top={1385} size={112} at={[124, 130, 136]} out={190} />
      <Line text="than red." top={1520} size={112} at={[142, 148]} out={190} />
    </ThemeContext.Provider>
  );
};

/** Scene 4: scattered blue arrives at the viewer from every part of the sky. */
const Everywhere: React.FC = () => {
  const f = useCurrentFrame();
  const out = ramp(f, 165, 180);
  const ex = 540;
  const ey = 1050;
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#6FB2EE", accent: "#123A73", ink: "#FFFFFF" })}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 1 - out }}>
        {Array.from({ length: 14 }, (_, i) => {
          const sx = 60 + i * 74 + rnd(`ex${i}`) * 20;
          const sy = 120 + Math.abs(rnd(`ey${i}`)) * 360;
          const a = Math.atan2(ey - sy, ex - sx);
          const len = Math.hypot(ex - sx, ey - sy) - 70;
          const t = ramp(f, 10 + i * 3, 60 + i * 3);
          return (
            <g key={i}>
              <circle cx={sx} cy={sy} r={10} fill="#FFFFFF" opacity={t > 0 ? 0.9 : 0} />
              <path d={wavePath(sx, sy, a, len, 45, 10, t, f * 0.4)} stroke="#1F5FBF" strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        <ellipse cx={ex} cy={ey} rx={64} ry={40} fill="#FFFFFF" />
        <circle cx={ex} cy={ey} r={26} fill="#1F5FBF" />
        <circle cx={ex} cy={ey} r={11} fill="#0B1E3A" />
      </svg>
      <Line text="So blue reaches" top={1250} size={118} at={60} out={160} />
      <Line text="you from" top={1390} size={118} at={[70, 76]} out={160} />
      <Line text="everywhere." top={1530} size={118} at={84} out={160} />
    </ThemeContext.Provider>
  );
};

/** Scene 5: sunset. Light crosses far more air, blue is scattered away, reds are left. */
const Sunset: React.FC = () => {
  const f = useCurrentFrame();
  const path = ramp(f, 40, 100);
  return (
    <ThemeContext.Provider value={makeTheme({ bg: "#3A2347", accent: "#FFC58A", ink: "#FFFFFF" })}>
      <Sun x={540} y={760 + ramp(f, 0, 80) * 180} r={90} color="#FFD08A" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={`M 0 980 Q 540 900 1080 980 L 1080 1920 L 0 1920 Z`} fill="#3A2347" opacity={ramp(f, 0, 40)} />
        <path d={wavePath(1080, 920, Math.PI, 1080, 150, 18, path, f * 0.25)} stroke="#FFB38A" strokeWidth={9} fill="none" strokeLinecap="round" />
      </svg>
      <Tag text="LONGER PATH THROUGH THE AIR" top={1060} at={60} size={30} left={90} />
      <Line text="At sunset, the" top={1180} size={112} at={80} />
      <Line text="blue is scattered" top={1315} size={112} at={[92, 98, 104]} />
      <Line text="away first." top={1450} size={112} at={[110, 116]} />
    </ThemeContext.Provider>
  );
};

export const SkyBlue: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2E7CD6" }}>
    <Sky />
    <Sequence durationInFrames={150}><Hook /></Sequence>
    <Sequence from={150} durationInFrames={180}><Colours /></Sequence>
    <Sequence from={330} durationInFrames={210}><Scatter /></Sequence>
    <Sequence from={540} durationInFrames={180}><Everywhere /></Sequence>
    <Sequence from={720} durationInFrames={180}><Sunset /></Sequence>
    <Grain />
    <Audio src={staticFile("bed.wav")} />
  </AbsoluteFill>
);
