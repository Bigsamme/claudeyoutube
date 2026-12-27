import React from "react";
import { useCurrentFrame } from "remotion";
import { sans } from "./fonts";
import { Svg } from "./Hud";
import { hit, ramp, springAt } from "./math";

/** Card that pops in with its own background, so text on it reads over any picture. Place with left/top/width/height (px). light: pale card. out: frame it leaves. */
export const Panel: React.FC<{ at: number; out?: number; left: number; top: number; width: number; height: number; light?: boolean; accent?: string; children?: React.ReactNode }> = ({
  at, out, left, top, width, height, light, accent, children,
}) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = springAt(f, at, 17, 190);
  return (
    <div style={{ position: "absolute", left, top, width, height, boxSizing: "border-box", borderRadius: 26, background: light ? "rgba(255,255,255,0.94)" : "rgba(10,13,17,0.84)", border: accent ? `3px solid ${accent}` : undefined, boxShadow: "0 14px 50px rgba(0,0,0,0.35)", color: light ? "#15181C" : "#FFFFFF", fontFamily: sans, fontWeight: 600, scale: `${0.8 + 0.2 * s}`, translate: `0px ${(1 - s) * 40}px`, opacity: Math.min(1, s * 1.6) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6)) }}>
      {children}
    </div>
  );
};

/** One line of card text. top in px inside the Panel; centred unless `left` is given. */
export const PanelText: React.FC<{ top: number; size: number; left?: number; color?: string; track?: string; children: React.ReactNode }> = ({ top, size, left, color, track = "0", children }) => (
  <div style={{ position: "absolute", top, left: left ?? 0, right: left === undefined ? 0 : undefined, textAlign: left === undefined ? "center" : "left", fontSize: size, lineHeight: 1.15, letterSpacing: track, color, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{children}</div>
);

/** Target brackets [ ] that snap shut round a subject. x, y: centre; w, h: size; at: frame they lock on; out: frame they leave. */
export const Brackets: React.FC<{ x: number; y: number; w: number; h: number; at: number; out?: number; color?: string }> = ({ x, y, w, h, at, out, color = "#FFFFFF" }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 6)) return null;
  const s = springAt(f, at, 15, 170);
  const k = 1 + (1 - s) * 0.6 + 0.04 * hit(f, at + 9, 5);
  const [a, b, c] = [(w / 2) * k, (h / 2) * k, Math.min(w, h) * 0.18];
  const o = Math.min(1, s * 1.5) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6));
  return (
    <Svg opacity={o}>
      {[-1, 1].map((d) => <path key={d} d={`M ${x + d * (a - c)} ${y - b} H ${x + d * a} V ${y + b} H ${x + d * (a - c)}`} fill="none" stroke="#000000" strokeOpacity={0.35} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />)}
      {[-1, 1].map((d) => <path key={d} d={`M ${x + d * (a - c)} ${y - b} H ${x + d * a} V ${y + b} H ${x + d * (a - c)}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />)}
    </Svg>
  );
};
