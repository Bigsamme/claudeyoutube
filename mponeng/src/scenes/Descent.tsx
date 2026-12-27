import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Brackets, Panel, PanelText } from "../../../templates/remotion/Callouts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, ramp, TAU } from "../../../templates/remotion/math";
import { QUARTZ, Rock } from "../../../templates/remotion/Strata";
import { cue } from "../cues";
import { Plate } from "../Plate";

const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export const Trefoil: React.FC<{ x: number; y: number; r: number; color: string; spin?: number }> = ({ x, y, r, color, spin = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${spin})`} fill={color}>
    <circle r={r * 0.17} />
    {[0, 120, 240].map((a) => {
      const p = (deg: number, q: number) => `${Math.sin((deg * TAU) / 360) * r * q} ${-Math.cos((deg * TAU) / 360) * r * q}`;
      return <path key={a} d={`M ${p(a - 30, 0.27)} L ${p(a - 30, 1)} A ${r} ${r} 0 0 1 ${p(a + 30, 1)} L ${p(a + 30, 0.27)} A ${r * 0.27} ${r * 0.27} 0 0 0 ${p(a - 30, 0.27)} Z`} />;
    })}
  </g>
);

export const Hook: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const end = cue("hook", "down") - 2;
  return (
    <AbsoluteFill>
      <Plate name="cage" fallback="linear-gradient(#8A5A2B,#2A1A10)" />
      <Panel at={6} left={190} top={1240} width={700} height={270} accent="#FFB347">
        <PanelText top={26} size={36} track="0.12em" color="#FFCB85">STRAIGHT DOWN</PanelText>
        <PanelText top={78} size={150}>{fmt(4000 * ramp(f, 0, end, (t) => t))} m</PanelText>
      </Panel>
    </AbsoluteFill>
  );
};

export const Ride: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const t = ramp(f, 14, cue("ride", "ninety") + 2, (q) => q);
  const [cx, cy, r] = [540, 1190, 210];
  const a = t * TAU * 0.9999;
  return (
    <AbsoluteFill>
      <Plate name="cage" offset={150} fallback="linear-gradient(#2A1A10,#8A5A2B)" />
      <Panel at={8} left={270} top={920} width={540} height={560} accent="#FFB347">
        <PanelText top={26} size={34} track="0.1em" color="#FFCB85">TIME TO THE BOTTOM</PanelText>
        <PanelText top={208} size={130}>{Math.round(90 * t)}</PanelText>
        <PanelText top={352} size={40} track="0.08em">MINUTES</PanelText>
      </Panel>
      <Svg opacity={ramp(f, 10, 18)}>
        {Array.from({ length: 18 }, (_, i) => {
          const q = (i / 18) * TAU;
          const on = i / 18 <= t;
          return <line key={i} x1={cx + Math.sin(q) * (r - 34)} y1={cy + 20 - Math.cos(q) * (r - 34)} x2={cx + Math.sin(q) * (r - 20)} y2={cy + 20 - Math.cos(q) * (r - 20)} stroke={on ? "#FFB347" : "#FFFFFF"} strokeOpacity={on ? 1 : 0.35} strokeWidth={6} />;
        })}
        <circle cx={cx} cy={cy + 20} r={r} fill="none" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={18} />
        <path d={`M ${cx} ${cy + 20 - r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${cx + Math.sin(a) * r} ${cy + 20 - Math.cos(a) * r}`} fill="none" stroke="#FFB347" strokeWidth={18} strokeLinecap="round" />
      </Svg>
    </AbsoluteFill>
  );
};

/** Where the bacterium sits on screen in the teaser part of the microbe plate. */
export const Alive: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const ta = cue("alive", "alive");
  const tr = cue("alive", "radiation");
  const lx = 540 + 330 * Math.sin(f / 9 - 1.4);
  const ly = 780 + 190 * Math.sin(f / 13);
  return (
    <AbsoluteFill>
      <Plate name="microbe" fallback="radial-gradient(circle at 50% 40%,#0F6B46,#04130D)" />
      {f < ta + 4 && (
        // headlamp searching the dark rock until the microbe lights up
        <AbsoluteFill style={{ opacity: ramp(f, 0, 8) * (1 - ramp(f, ta - 8, ta + 4)), maskImage: `radial-gradient(circle 430px at ${lx}px ${ly}px, #000 0%, rgba(0,0,0,0.55) 45%, transparent 100%)` }}>
          <Rock palette={QUARTZ} seed={12} band={150} style={{ filter: "brightness(2.6) sepia(0.35)" }} />
        </AbsoluteFill>
      )}
      <Brackets x={540} y={800} w={950} h={620} at={ta} color="#7CF29A" />
      <Panel at={ta + 4} left={290} top={1135} width={500} height={110} accent="#7CF29A">
        <PanelText top={28} size={42} track="0.1em" color="#A9FFC0">IT’S ALIVE</PanelText>
      </Panel>
      <Panel at={tr - 12} left={190} top={1270} width={700} height={210} accent="#FFB020">
        <PanelText top={42} left={230} size={34} track="0.1em" color="#FFD084">POWERED BY</PanelText>
        <PanelText top={88} left={230} size={68}>RADIATION</PanelText>
      </Panel>
      {f >= tr - 12 && (
        <Svg opacity={ramp(f, tr - 12, tr - 6)}>
          <circle cx={310} cy={1375} r={76 + 10 * hit(f, tr, 10)} fill="#FFB020" />
          <Trefoil x={310} y={1375} r={58} color="#1A1206" spin={(f - tr) * 0.8} />
        </Svg>
      )}
    </AbsoluteFill>
  );
};
