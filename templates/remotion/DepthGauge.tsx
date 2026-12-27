import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { sans } from "./fonts";
import { ramp } from "./math";

type Key = { f: number; v: number };
type Skin = { f: number; light?: boolean; accent: string };
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * Slim gauge strip across the top safe area (y 96-200) that lasts the whole film: label left, live value right, ticked bar under them.
 * keys: value `v` reached at film frame `f` (straight line between keys). skins: from frame `f` use a light or dark strip and this accent,
 * so it stays readable on any scene. unknownAt: frame the value turns into "?". label/unit: words around the number. max: end of the bar.
 */
export const DepthGauge: React.FC<{ keys: Key[]; skins: Skin[]; max: number; label?: string; unit?: string; ticks?: string[]; unknownAt?: number }> = ({
  keys, skins, max, label = "DEPTH", unit = "m", ticks = [], unknownAt = Infinity,
}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, keys.map((k) => k.f), keys.map((k) => k.v), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const skin = [...skins].reverse().find((s) => f >= s.f) ?? skins[0];
  const ink = skin.light ? "#15181C" : "#FFFFFF";
  const p = Math.min(1, v / max);
  return (
    <div style={{ position: "absolute", left: 65, top: 92, width: 950, height: 108, borderRadius: 22, background: skin.light ? "rgba(255,255,255,0.82)" : "rgba(10,12,16,0.72)", boxShadow: skin.light ? "0 4px 24px rgba(0,0,0,0.10)" : "0 4px 24px rgba(0,0,0,0.35)", opacity: ramp(f, 0, 8), fontFamily: sans, fontWeight: 600, color: ink }}>
      <div style={{ position: "absolute", left: 28, top: 18, fontSize: 28, lineHeight: 1.2, letterSpacing: "0.14em" }}>{label}</div>
      <div style={{ position: "absolute", right: 28, top: 10, fontSize: 40, lineHeight: 1.2, fontVariantNumeric: "tabular-nums" }}>{f >= unknownAt ? "?" : `${fmt(v)} ${unit}`}</div>
      <div style={{ position: "absolute", left: 28, right: 28, bottom: 20, height: 12, borderRadius: 6, background: skin.light ? "rgba(0,0,0,0.14)" : "rgba(255,255,255,0.22)" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 6, background: skin.accent }} />
        {ticks.map((_, i) => <div key={i} style={{ position: "absolute", left: `${(i / (ticks.length - 1)) * 100}%`, top: -4, width: 3, height: 20, marginLeft: -1.5, background: ink, opacity: 0.45 }} />)}
        <div style={{ position: "absolute", left: `${p * 100}%`, top: -7, width: 26, height: 26, marginLeft: -13, borderRadius: 13, background: skin.accent, border: `4px solid ${skin.light ? "#FFFFFF" : "#0A0C10"}`, boxSizing: "border-box" }} />
      </div>
    </div>
  );
};
