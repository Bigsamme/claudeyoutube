import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../templates/remotion/Hud";
import { clamp01, ramp, springAt } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";
import { Plate } from "../Plate";

// Over the Blender shaft: a magnified granite panel; grains crack, water beads out of the grain boundaries and pools under a lid of solid rock.
const L = 110;
const R = 970;
const T = 330;
const B = 1150;
const LID = 470; // bottom of the lid band
const CYAN = "#5FE3FF";
const COLS = 8;
const ROWS = 11;

const crackY = (x: number) => 820 + Math.sin(x * 0.012) * 60 + Math.sin(x * 0.047) * 18;

export const Water: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tWater = cue("water", "water");
  const tCrack = cue("water", "cracked");
  const tSqueeze = cue("water", "squeezed");
  const tLid = cue("water", "lid");
  const panel = springAt(f, tWater - 6, 18, 120);
  const crack = ramp(f, tCrack - 4, tCrack + 22);
  const lid = ramp(f, tLid - 4, tLid + 12);

  // jittered grid -> grain polygons
  const grid = useMemo(() => {
    const gw = (R - L) / COLS;
    const gh = (B - T) / ROWS;
    return Array.from({ length: ROWS + 1 }, (_, j) =>
      Array.from({ length: COLS + 1 }, (_, i) => {
        const edge = i === 0 || i === COLS || j === 0 || j === ROWS;
        return [L + i * gw + (edge ? 0 : (random(`gx${i}-${j}`) - 0.5) * gw * 0.6), T + j * gh + (edge ? 0 : (random(`gy${i}-${j}`) - 0.5) * gh * 0.6)];
      }),
    );
  }, []);
  const grains = useMemo(() => {
    const out: { pts: number[][]; c: [number, number]; tone: number }[] = [];
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        const c: [number, number] = [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4];
        out.push({ pts: q.map(([x, y]) => [c[0] + (x - c[0]) * 0.9, c[1] + (y - c[1]) * 0.9]), c, tone: random(`t${i}-${j}`) });
      }
    return out;
  }, [grid]);
  const drops = useMemo(
    () => grains.flatMap((g, k) => [0, 1].map((n) => ({ x: g.c[0] + (random(`dx${k}${n}`) - 0.5) * 50, y: g.c[1] + (random(`dy${k}${n}`) - 0.5) * 40, delay: random(`dd${k}${n}`) * 60, speed: 0.6 + random(`ds${k}${n}`) * 1.2, r: 6 + random(`dr${k}${n}`) * 7 }))).filter((d) => d.y > LID + 24),
    [grains],
  );
  const crackPts = Array.from({ length: 87 }, (_, i) => L + i * 10).map((x, i) => `${x},${crackY(x) + (random(`cj${i}`) - 0.5) * 14}`);
  const crackLen = Math.max(2, Math.round(crackPts.length * crack));
  const theme = makeTheme({ bg: "#1E2328", accent: CYAN });

  return (
    <ThemeContext.Provider value={theme}>
      <Plate name="shaft" offset={592} fallback="linear-gradient(#2A2F36,#0E1114)" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(8,14,20,0.35), rgba(5,8,12,0.65))" }} />
      <Svg opacity={panel}>
        <defs>
          <clipPath id="panel">
            <rect x={L} y={T} width={R - L} height={B - T} rx={26} />
          </clipPath>
        </defs>
        <rect x={L} y={T} width={R - L} height={B - T} rx={26} fill="#2B3036" opacity={0.82} />
        <g clipPath="url(#panel)" transform={`translate(0 ${(1 - panel) * 40})`}>
          {grains.map((g, k) => (
            <polygon key={k} points={g.pts.map((p) => p.join(",")).join(" ")} fill={g.tone > 0.66 ? "#D8D0C6" : g.tone > 0.33 ? "#A9A39C" : "#6F6A66"} opacity={0.55} stroke="#E7E2DA" strokeWidth={2} strokeOpacity={0.6} />
          ))}
          {/* crack */}
          <polyline points={crackPts.slice(0, crackLen).join(" ")} fill="none" stroke="#0B0F12" strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" opacity={crack > 0 ? 1 : 0} />
          <polyline points={crackPts.slice(0, crackLen).join(" ")} fill="none" stroke={CYAN} strokeWidth={4} strokeLinejoin="round" opacity={ramp(f, tCrack + 30, tCrack + 60) * 0.9} />
          {/* water beads out of grains, rises, pools under the lid */}
          {drops.map((d, k) => {
            const age = f - tSqueeze - d.delay;
            if (age < 0) return null;
            const grow = clamp01(age / 12);
            const y = Math.max(LID + d.r + 4 + (k % 5) * 3, d.y - Math.max(0, age - 12) * d.speed * 2.2);
            const x = d.x + Math.sin((age + k * 7) * 0.08) * 6;
            return <circle key={k} cx={x} cy={y} r={d.r * grow} fill={CYAN} opacity={0.85} stroke="#E6FBFF" strokeWidth={1.5} />;
          })}
          {/* pooled sheet under lid */}
          <rect x={L} y={LID} width={R - L} height={22 * ramp(f, tSqueeze + 60, tLid + 30)} fill={CYAN} opacity={0.55} />
          {/* lid */}
          <g opacity={lid} transform={`translate(0 ${(1 - lid) * -60})`}>
            <rect x={L} y={T} width={R - L} height={LID - T} fill="#4C4A48" />
            {Array.from({ length: 28 }, (_, i) => (
              <line key={i} x1={L + i * 36 - 40} y1={LID} x2={L + i * 36 + 60} y2={T} stroke="#7E7A75" strokeWidth={3} />
            ))}
            <line x1={L} y1={LID} x2={R} y2={LID} stroke="#E7E2DA" strokeWidth={4} />
          </g>
        </g>
        <rect x={L} y={T} width={R - L} height={B - T} rx={26} fill="none" stroke="#C9D3DB" strokeWidth={3} opacity={0.8} />
      </Svg>
      <Tag text="WATER FROM THE ROCK ITSELF" top={200} center={540} at={tSqueeze + 4} size={42} />
      <Tag text="SOLID ROCK LID" top={T + 48} center={540} at={tLid + 8} size={40} color="#FFFFFF" />
      <Tag text="GRANITE GRAINS, MAGNIFIED" top={B + 26} center={540} at={tWater + 6} size={26} color="#C9D3DB" />
    </ThemeContext.Provider>
  );
};
