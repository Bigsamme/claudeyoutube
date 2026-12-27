import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { sans, serif } from "../../../templates/remotion/fonts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, ramp, springAt } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";

// Textbook figure on paper: depth axis 0-12 km, granite block, the expected basalt boundary at 7 km that the drill passes straight through.
const PAPER = "#F2ECDF";
const INK = "#1E1B17";
const RED = "#C0352B";
const AX = 170;
const Y0 = 300;
const PXKM = 72;
const yKm = (km: number) => Y0 + km * PXKM;
const BL = 230;
const BR = 960;
const DX = 600;

export const Layer: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tBasalt = cue("layer", "basalt");
  const t7 = cue("layer", "seven kilometres");
  const tExp = cue("layer", "everyone expected");
  const tNever = cue("layer", "never did");
  const tGranite = cue("layer", "just more granite");
  const tWrong = cue("layer", "wrong");

  const fig = ramp(f, 0, 18);
  const expected = ramp(f, tBasalt - 4, tBasalt + 10);
  const line7 = ramp(f, t7 - 2, t7 + 14);
  // drill: to just above 7 km by "never", through it on "never did", on to 12.262 km
  const depth = f < tNever ? 6.8 * ramp(f, tExp - 10, tNever) : 6.8 + (12.262 - 6.8) * ramp(f, tNever, tNever + 90, (t) => 1 - (1 - t) ** 2);
  const passed = ramp(f, tNever + 4, tNever + 14);
  const fade = ramp(f, tNever + 20, tNever + 50);
  const stamp = springAt(f, tWrong - 3, 10, 260);
  const thud = hit(f, tWrong - 3, 5);

  const dots = useMemo(
    () => Array.from({ length: 520 }, (_, i) => ({ x: BL + 10 + random(`lx${i}`) * (BR - BL - 20), y: Y0 + 8 + random(`ly${i}`) * (yKm(12.6) - Y0 - 16), k: random(`lk${i}`) })),
    [],
  );
  const theme = makeTheme({ bg: PAPER, accent: RED, ink: INK });

  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, #FAF6EC, ${PAPER} 60%, #E3DACA)`, translate: `${thud * 6}px ${thud * 4}px` }}>
        <div style={{ position: "absolute", left: AX, top: 170, fontFamily: serif, fontStyle: "italic", fontSize: 44, color: INK, opacity: fig }}>Fig. 4 — The crust beneath Kola</div>
        <Svg opacity={fig}>
          <defs>
            <pattern id="hatch" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1={0} y1={0} x2={0} y2={18} stroke={INK} strokeWidth={3} />
            </pattern>
          </defs>
          {/* granite block */}
          <rect x={BL} y={Y0} width={BR - BL} height={yKm(12.6) - Y0} fill="#E6DDCD" stroke={INK} strokeWidth={4} />
          {dots.map((d, i) =>
            d.k > 0.7 ? (
              <path key={i} d={`M${d.x - 5} ${d.y} h10 M${d.x} ${d.y - 5} v10`} stroke={INK} strokeWidth={2} opacity={0.45} />
            ) : (
              <circle key={i} cx={d.x} cy={d.y} r={2 + d.k * 2} fill={INK} opacity={0.3} />
            ),
          )}
          {/* expected basalt below 7 km */}
          <rect x={BL} y={yKm(7)} width={BR - BL} height={yKm(12.6) - yKm(7)} fill="url(#hatch)" opacity={0.28 * expected * (1 - fade)} />
          <line x1={BL - 20} y1={yKm(7)} x2={BL - 20 + (BR - BL + 40) * line7} y2={yKm(7)} stroke={INK} strokeWidth={5} strokeDasharray="22 14" opacity={1 - 0.65 * fade} />
          {/* strike-through */}
          <line x1={BL - 20} y1={yKm(7) + 2} x2={BL - 20 + (BR - BL + 40) * passed} y2={yKm(7) - 2} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          {/* axis */}
          <line x1={AX} y1={Y0} x2={AX} y2={yKm(12)} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 13 }, (_, k) => (
            <line key={k} x1={AX - (k % 2 ? 12 : 22)} y1={yKm(k)} x2={AX} y2={yKm(k)} stroke={INK} strokeWidth={3} />
          ))}
          {/* surface + rig */}
          <line x1={BL - 30} y1={Y0} x2={BR + 30} y2={Y0} stroke={INK} strokeWidth={5} />
          <path d={`M ${DX - 34} ${Y0} L ${DX} ${Y0 - 80} L ${DX + 34} ${Y0} M ${DX - 22} ${Y0 - 30} L ${DX + 22} ${Y0 - 30}`} fill="none" stroke={INK} strokeWidth={4} />
          {/* drill */}
          <line x1={DX} y1={Y0} x2={DX} y2={yKm(depth)} stroke={INK} strokeWidth={10} />
          <path d={`M ${DX - 12} ${yKm(depth) - 6} L ${DX} ${yKm(depth) + 16} L ${DX + 12} ${yKm(depth) - 6} Z`} fill={RED} opacity={depth > 0.05 ? 1 : 0} />
          <circle cx={DX} cy={yKm(7)} r={20 + 90 * (1 - hit(f, tNever + 6, 10))} fill="none" stroke={RED} strokeWidth={4} opacity={hit(f, tNever + 6, 10)} />
        </Svg>
        {Array.from({ length: 7 }, (_, k) => (
          <div key={k} style={{ position: "absolute", left: AX - 140, width: 108, textAlign: "right", top: yKm(k * 2) - 18, fontFamily: sans, fontWeight: 600, fontSize: 28, color: INK, opacity: fig }}>
            {k * 2}
          </div>
        ))}
        <div style={{ position: "absolute", left: AX - 140, width: 108, textAlign: "right", top: yKm(12) + 16, fontFamily: sans, fontWeight: 600, fontSize: 22, letterSpacing: "0.1em", color: INK, opacity: fig }}>KM</div>
        <Tag text="GRANITE" top={yKm(1.4)} left={BL + 40} at={8} size={36} color={INK} />
        <Tag text="EXPECTED: BASALT" top={yKm(7) + 22} left={DX + 40} at={tBasalt} size={34} />
        <Tag text="7 KM" top={yKm(7) - 52} left={BL + 30} at={t7 + 4} size={30} color={INK} />
        <Tag text="STILL GRANITE" top={yKm(9.4)} left={BL + 30} at={tGranite} size={36} color={INK} />
        <Tag text="12.3 KM" top={yKm(12.262) - 18} left={DX + 40} at={tNever + 80} size={30} color={INK} />
      </AbsoluteFill>
      {/* stamp */}
      {f >= tWrong - 3 && (
        <div
          style={{
            position: "absolute", left: 90, right: 90, top: 560, padding: "26px 0", textAlign: "center",
            border: `10px solid ${RED}`, borderRadius: 18, color: RED, fontFamily: sans, fontWeight: 600, fontSize: 74, lineHeight: 1.08, letterSpacing: "0.04em",
            background: "rgba(242,236,223,0.82)", rotate: "-7deg", scale: `${2.2 - 1.2 * stamp}`, opacity: Math.min(1, stamp * 1.6),
          }}
        >
          THE TEXTBOOKS
          <br />
          WERE WRONG
        </div>
      )}
    </ThemeContext.Provider>
  );
};
