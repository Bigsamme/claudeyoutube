import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, ramp, springAt } from "../../../templates/remotion/math";
import { Counter, Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";

// Three beats: hole vs dinner plate (same scale), depth chart (Everest up, ocean trench and Kola down), 15 flipped towers inside the hole.
const SKY = "#D9E8F0";
const ROCK = "#4A3C33";
const RED = "#D2312A";
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** Generic tapered supertall tower, base centred at 0,0, pointing up (negative y). */
const tower = (H: number, wf = 0.17) => {
  const W = H * wf;
  const half: [number, number][] = [[W / 2, 0], [W * 0.42, -H * 0.28], [W * 0.3, -H * 0.5], [W * 0.2, -H * 0.68], [W * 0.1, -H * 0.82], [W * 0.03, -H * 0.9], [0, -H]];
  const pts = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y] as [number, number])];
  return pts.map((p) => p.join(",")).join(" ");
};

const Strata: React.FC<{ top: number }> = ({ top }) => (
  <AbsoluteFill style={{ top, background: `repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0 46px, rgba(0,0,0,0.06) 46px 120px), linear-gradient(#6E5A4B, ${ROCK} 40%, #2C231E)` }} />
);

export const Scale: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const t23 = cue("scale", "twenty-three");
  const tPlate = cue("scale", "dinner plate");
  const t12 = cue("scale", "twelve thousand");
  const tEv = cue("scale", "mount everest");
  const tOc = cue("scale", "deepest point");
  const tFlip = cue("scale", "flip");
  const tUp = cue("scale", "upside down");
  const tStack = cue("scale", "stack");
  const t15 = cue("scale", "fifteen");

  const aOut = ramp(f, t12 - 16, t12 - 4);
  const bIn = aOut;
  const cIn = ramp(f, tFlip - 10, tFlip + 2);

  const light = makeTheme({ bg: "#D3BFA0", accent: "#9E1F18" });
  const sky = makeTheme({ bg: SKY, accent: RED });
  const rock = makeTheme({ bg: ROCK, accent: "#FFB347" });

  // ---------- A: plate vs hole ----------
  const MM = 2.3; // px per mm
  const rHole = 115 * MM;
  const rPlate = 135 * MM;
  const cx = 540;
  const cy = 650;
  const holeIn = springAt(f, t23 - 4, 14, 120);
  const plateIn = springAt(f, tPlate - 4, 15, 110);
  const dim = ramp(f, t23 + 4, t23 + 18);

  // ---------- B: depth chart ----------
  const K = 0.0497; // px per metre
  const S = 150 + 8849 * K; // surface
  const yOf = (m: number) => S + m * K;
  const drill = ramp(f, t12, t12 + 95, (t) => 1 - (1 - t) ** 2);
  const ev = ramp(f, tEv - 4, tEv + 14);
  const oc = ramp(f, tOc - 4, tOc + 14);

  // ---------- C: towers ----------
  const top = 210;
  const bottom = 1200;
  const KC = (bottom - top) / 12262;
  const hT = 828 * KC;
  const flip = ramp(f, tUp - 6, tUp + 10);
  const slotX = 790;
  const n = 15;

  return (
    <>
      {/* A */}
      {aOut < 1 && (
        <ThemeContext.Provider value={light}>
          <AbsoluteFill style={{ opacity: 1 - aOut, background: "radial-gradient(circle at 50% 35%, #E3D3B9, #D3BFA0 55%, #B39A78)" }}>
            <Svg>
              <defs>
                <radialGradient id="holeG">
                  <stop offset="0" stopColor="#020203" />
                  <stop offset="0.75" stopColor="#15110E" />
                  <stop offset="1" stopColor="#4A3C33" />
                </radialGradient>
              </defs>
              <g transform={`translate(${cx} ${cy}) scale(${plateIn})`} opacity={plateIn}>
                <circle r={rPlate + 6} fill="#000" opacity={0.12} cy={10} />
                <circle r={rPlate} fill="#FFFFFF" stroke="#C9C2B6" strokeWidth={3} />
                <circle r={rPlate * 0.7} fill="none" stroke="#DDD6CA" strokeWidth={4} />
              </g>
              <g transform={`translate(${cx} ${cy}) scale(${holeIn})`}>
                <circle r={rHole} fill="url(#holeG)" stroke="#6E5A4B" strokeWidth={6} opacity={plateIn > 0.05 ? 0.92 : 1} />
              </g>
              <g opacity={dim}>
                <line x1={cx - rHole} y1={cy} x2={cx - rHole + 2 * rHole * dim} y2={cy} stroke="#FFD43B" strokeWidth={5} />
                <line x1={cx - rHole} y1={cy - 24} x2={cx - rHole} y2={cy + 24} stroke="#FFD43B" strokeWidth={5} />
                <line x1={cx + rHole} y1={cy - 24} x2={cx + rHole} y2={cy + 24} stroke="#FFD43B" strokeWidth={5} opacity={dim > 0.95 ? 1 : 0} />
              </g>
            </Svg>
            <Tag text="23 CM" top={cy - 78} center={cx} at={t23 + 10} size={56} color="#FFD43B" />
            <Tag text="THE HOLE" top={cy - rPlate - 90} center={cx} at={t23 + 6} size={36} color="#15181C" />
            <Tag text="DINNER PLATE  ~27 CM" top={cy + rPlate + 40} center={cx} at={tPlate + 4} size={36} />
            <Tag text="DRAWN TO SCALE" top={1640} center={cx} at={tPlate + 14} size={26} color="#3A2E22" />
          </AbsoluteFill>
        </ThemeContext.Provider>
      )}

      {/* B */}
      {bIn > 0 && cIn < 1 && (
        <AbsoluteFill style={{ opacity: bIn * (1 - cIn) }}>
          <AbsoluteFill style={{ background: `linear-gradient(#B9D6E6, ${SKY} ${S}px, ${SKY})` }} />
          <Strata top={S} />
          <Svg>
            {/* ocean + trench */}
            <g opacity={oc}>
              <path d={`M 400 ${S} L 720 ${S} L 720 ${yOf(4000)} L 600 ${yOf(5200)} L 575 ${yOf(10935)} L 548 ${yOf(10935)} L 520 ${yOf(5000)} L 400 ${yOf(3800)} Z`} fill="#1F5F86" stroke="#7FB7D6" strokeWidth={3} />
              <line x1={520} y1={yOf(10935)} x2={760} y2={yOf(10935)} stroke="#9FD3F0" strokeWidth={3} strokeDasharray="10 8" />
            </g>
            {/* Everest */}
            <g opacity={ev}>
              <path d={`M 110 ${S} L 200 ${S - 260} L 235 ${S - 330} L 270 ${150} L 300 ${S - 360} L 330 ${S - 280} L 420 ${S} Z`} fill="#8C8F96" stroke="#3E434B" strokeWidth={3} />
              <path d={`M 238 ${S - 330} L 270 150 L 300 ${S - 360} L 288 ${S - 320} L 270 ${S - 345} L 252 ${S - 315} Z`} fill="#FFFFFF" />
              <line x1={270} y1={150} x2={1000} y2={150} stroke="#3E434B" strokeWidth={2} strokeDasharray="8 8" opacity={0.6} />
            </g>
            {/* surface */}
            <line x1={0} y1={S} x2={1080} y2={S} stroke="#2C231E" strokeWidth={4} />
            {/* Kola hole */}
            <rect x={834} y={S} width={12} height={(yOf(12262) - S) * drill} fill="#0A0807" />
            <line x1={840} y1={S} x2={840} y2={S + (yOf(12262) - S) * drill} stroke="#FFB347" strokeWidth={3} />
            <circle cx={840} cy={S + (yOf(12262) - S) * drill} r={9} fill="#FFB347" opacity={drill > 0 ? 1 : 0} />
            <rect x={812} y={S - 70} width={56} height={70} fill="none" stroke="#2C231E" strokeWidth={4} />
            <path d={`M 812 ${S - 70} L 840 ${S - 120} L 868 ${S - 70}`} fill="none" stroke="#2C231E" strokeWidth={4} />
          </Svg>
          <ThemeContext.Provider value={sky}>
            <Tag text={"EVEREST\n8,849 M UP"} top={190} left={330} at={tEv + 2} size={38} color="#1D2A33" />
            <Tag text="KOLA" top={S - 170} center={840} at={t12} size={38} />
          </ThemeContext.Provider>
          <ThemeContext.Provider value={rock}>
            <Tag text={"CHALLENGER DEEP\n10,935 M"} top={yOf(10935) - 150} left={90} at={tOc + 4} size={34} color="#9FD3F0" />
            <Counter value={`${fmt(12262 * drill)} m`} top={1600} left={90} size={150} at={t12} color="#FFFFFF" />
          </ThemeContext.Provider>
        </AbsoluteFill>
      )}

      {/* C */}
      {cIn > 0 && (
        <AbsoluteFill style={{ opacity: cIn }}>
          <AbsoluteFill style={{ background: `linear-gradient(#B9D6E6, ${SKY} ${top}px, ${SKY})` }} />
          <Strata top={top} />
          <Svg>
            <defs>
              <clipPath id="slot">
                <rect x={slotX - 34} y={top} width={68} height={bottom - top} />
              </clipPath>
            </defs>
            <line x1={0} y1={top} x2={1080} y2={top} stroke="#2C231E" strokeWidth={4} />
            <rect x={slotX - 34} y={top} width={68} height={bottom - top} fill="#0A0807" stroke="#8A7462" strokeWidth={3} />
            {/* big tower flipping */}
            <g transform={`translate(270 ${top + 330}) rotate(${180 * flip}) translate(0 280)`}>
              <polygon points={tower(560)} fill="#C9D3DB" stroke="#E9EEF2" strokeWidth={3} />
              {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-30 + i * 2} y1={-40 - i * 40} x2={30 - i * 2} y2={-40 - i * 40} stroke="#7E8C99" strokeWidth={2} />)}
            </g>
            {/* stacked towers */}
            <g clipPath="url(#slot)">
              {Array.from({ length: n }, (_, i) => {
                const at = tStack + i * 4;
                const s = springAt(f, at, 13, 170);
                const yTop = top + i * hT;
                const fall = (1 - s) * -(yTop + 80);
                return (
                  <g key={i} opacity={f >= at ? 1 : 0} transform={`translate(${slotX} ${yTop + fall}) rotate(180)`}>
                    <polygon points={tower(hT - 3, 0.8)} fill={i % 2 ? "#C9D3DB" : "#E4EAEF"} stroke="#5D6B77" strokeWidth={1.5} />
                  </g>
                );
              })}
            </g>
            {Array.from({ length: 13 }, (_, i) => (
              <g key={i}>
                <line x1={slotX + 44} y1={top + i * 1000 * KC} x2={slotX + 60} y2={top + i * 1000 * KC} stroke="#E8DCCD" strokeWidth={2} opacity={0.7} />
              </g>
            ))}
            <circle cx={slotX} cy={bottom} r={20 + 70 * (1 - hit(f, t15, 10))} fill="none" stroke="#FFB347" strokeWidth={3} opacity={hit(f, t15, 10)} />
          </Svg>
          <ThemeContext.Provider value={rock}>
            <Tag text="828 M" top={top + 640} center={270} at={tFlip + 4} size={40} />
            <Tag text="TALLEST BUILDING" top={top + 700} center={270} at={tFlip + 8} size={28} color="#E8DCCD" />
            <Counter value="×15" top={950} left={110} size={180} at={t15} color="#FFFFFF" />
            <Tag text="0 KM" top={top + 14} left={slotX + 70} at={tFlip} size={26} color="#E8DCCD" />
            <Tag text="12.3 KM" top={bottom - 40} left={slotX + 70} at={tFlip} size={26} color="#E8DCCD" />
          </ThemeContext.Provider>
        </AbsoluteFill>
      )}
    </>
  );
};
