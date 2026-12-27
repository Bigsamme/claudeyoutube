import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { sans, serif } from "../../../templates/remotion/fonts";
import { mix, ramp, rnd, springAt } from "../../../templates/remotion/math";
import { cue } from "../cues";

const INK = "#2A1D12";
const RED = "#A8321A";

/** Old book page: engraving of a traveller entering a crater, then the name is inked in and translated. */
export const Name: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tA = cue("name", "audax");
  const tV = cue("name", "viator");
  const tBold = cue("name", "bold");
  const tTr = cue("name", "traveler");
  const open = springAt(f, 0, 18, 110);
  const write = ramp(f, tA - 12, tV + 6, (t) => t);
  const walk = ramp(f, 0, 143, (t) => t);
  const [wx, wy] = [mix(330, 520, walk), mix(560, 650, walk)];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%,#8A5A34,#5B371C 70%,#3B2210)" }}>
      <div style={{ position: "absolute", left: 65, top: 226, width: 950, height: 1300, background: "linear-gradient(90deg,#E2CFA6,#F6EACB 9%,#F9F0D8 60%,#EBDAB2)", borderRadius: 10, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", translate: `0px ${(1 - open) * 900}px`, rotate: `${(1 - open) * 6}deg` }}>
        <svg width={950} height={1300} style={{ position: "absolute" }}>
          <rect x={34} y={34} width={882} height={1232} fill="none" stroke={INK} strokeWidth={3} />
          <rect x={46} y={46} width={858} height={1208} fill="none" stroke={INK} strokeWidth={1.5} />
          <defs><clipPath id="eng"><rect x={90} y={90} width={770} height={600} /></clipPath></defs>
          <g clipPath="url(#eng)" stroke={INK} fill="none">
            <rect x={90} y={90} width={770} height={600} fill="#EBD9B0" stroke="none" />
            {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M 90 ${104 + i * 13} H ${860}`} strokeWidth={1.6} opacity={0.3} />)}
            <path d="M 90 520 L 220 330 L 300 400 L 420 220 L 520 330 L 610 260 L 760 430 L 860 350 V 690 H 90 Z" fill="#CDB585" strokeWidth={4} />
            {Array.from({ length: 60 }, (_, i) => { const x = 100 + i * 13; const y = 470 + Math.abs(rnd(`e${i}`)) * 60; return <line key={i} x1={x} y1={y} x2={x - 46} y2={y + 130} strokeWidth={2.4} opacity={0.6} />; })}
            <path d="M 420 690 C 440 560 560 520 660 540 C 760 556 820 620 830 690 Z" fill={INK} strokeWidth={4} />
            {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M ${470 + i * 16} 690 C ${480 + i * 16} ${600 + i * 8} ${570 + i * 6} ${566 + i * 10} ${660} ${576 + i * 13} C ${730 - i * 4} ${584 + i * 12} ${780 - i * 12} ${630 + i * 6} ${790 - i * 14} 690`} stroke="#E8963A" strokeWidth={3} opacity={0.25 + i * 0.1} />)}
          </g>
          <rect x={90} y={90} width={770} height={600} fill="none" stroke={INK} strokeWidth={4} />
          <g transform={`translate(${wx - 65} ${wy - 90 + Math.abs(Math.sin(f * 0.35)) * -6})`} stroke="#F9F0D8" strokeWidth={3} fill={INK} strokeLinejoin="round">
            <path d="M -14 -66 Q 0 -80 14 -66 L 18 -14 L 12 42 H 2 L 0 0 L -4 42 H -14 L -18 -14 Z" /><circle cy={-86} r={14} /><path d="M -24 -92 H 24 L 12 -98 Q 0 -114 -12 -98 Z" /><rect x={-34} y={-62} width={18} height={36} rx={6} />
          </g>
          <g transform={`translate(${wx - 35} ${wy - 120})`}><circle r={26 + Math.sin(f * 0.5) * 3} fill="#F4A93C" opacity={0.45} /><circle r={9} fill="#FFF3C4" stroke={INK} strokeWidth={3} /></g>
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 716, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 32, color: INK, opacity: ramp(f, 8, 18) }}>Latin, from a Jules Verne novel</div>
        <div style={{ position: "absolute", left: 90, width: 770, top: 780, textAlign: "center", fontFamily: serif, fontSize: 158, lineHeight: 1.1, color: INK, whiteSpace: "nowrap", clipPath: `inset(-10% ${(1 - write) * 100}% -10% 0)`, opacity: f >= tA - 12 ? 1 : 0 }}>Audax Viator</div>
        <svg width={950} height={1300} style={{ position: "absolute" }}>
          <path d="M 130 978 Q 300 958 480 974 T 820 966" fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, tV + 4, tV + 16)} opacity={f > tV + 4 ? 1 : 0} />
        </svg>
        {f >= tBold - 8 && <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", fontFamily: serif, fontSize: 104, lineHeight: 1.1, color: RED, scale: `${0.8 + 0.2 * springAt(f, tBold - 8, 14, 200)}` }}>“bold traveler”</div>}
        {f >= tTr - 2 && <div style={{ position: "absolute", left: 0, right: 0, top: 1156, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 32, color: INK, opacity: ramp(f, tTr - 2, tTr + 6) }}>Journey to the Center of the Earth</div>}
      </div>
    </AbsoluteFill>
  );
};
