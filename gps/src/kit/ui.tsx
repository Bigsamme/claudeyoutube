import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolateColors, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../../templates/remotion/fonts";
import { clamp01, hit, ramp, springAt } from "../../../templates/remotion/math";
import { ThemeContext } from "../../../templates/remotion/theme";
import { Palette, SLATE } from "./palettes";

export { sans, serif };
export const W = 1920;
export const H = 1080;
export const M = 110; // page margin

const PalContext = createContext<Palette>(SLATE);
export const usePal = () => useContext(PalContext);

/** Backdrop for a palette: soft light from the upper left, fine paper fibre on PAPER, stars on ORBIT. */
export const Backdrop: React.FC<{ pal: Palette; kind?: "plain" | "paper" | "stars" | "grid" }> = ({ pal, kind = "plain" }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(130% 120% at 32% 18%, ${pal.bg} 38%, ${pal.bg2} 100%)` }}>
      <svg width={W} height={H}>
        {kind === "stars" ? new Array(150).fill(0).map((_, i) => (
          <circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * H} r={0.8 + 1.5 * random(`sr${i}`) ** 3} fill="#fff" opacity={(0.3 + 0.5 * random(`so${i}`)) * (0.85 + 0.15 * Math.sin(frame / 22 + i))} />
        )) : null}
        {kind === "paper" ? new Array(260).fill(0).map((_, i) => {
          const [x, y, a] = [random(`px${i}`) * W, random(`py${i}`) * H, random(`pa${i}`) * 6.3];
          return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * 13} y2={y + Math.sin(a) * 13} stroke={pal.ink} strokeWidth={1} opacity={0.05} />;
        }) : null}
        {kind === "grid" ? (
          <g stroke={pal.line} strokeWidth={1} opacity={0.35}>
            {new Array(24).fill(0).map((_, i) => <line key={i} x1={i * 80 + 40} y1={0} x2={i * 80 + 40} y2={H} />)}
            {new Array(14).fill(0).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 80 + 20} x2={W} y2={i * 80 + 20} />)}
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * One scene on the chapter's clock: children mount for [from - fade, to + fade), fade over the previous scene, and see the CHAPTER frame (no offset).
 * Give each scene its palette; Text, Label, icons and the templates' components pick up its colours. backdrop={null}: draw your own (e.g. a Plate).
 * Scenes are opaque and stack in order, so a scene only needs to fade IN over the one before it.
 */
export const Scene: React.FC<{ from: number; to: number; pal: Palette; backdrop?: "plain" | "paper" | "stars" | "grid" | null; fade?: number; children: React.ReactNode }> = ({ from, to, pal, backdrop = "plain", fade = 10, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - fade || frame >= to + 2) return null;
  return (
    <PalContext.Provider value={pal}>
      <ThemeContext.Provider value={pal.theme}>
        <AbsoluteFill style={{ opacity: from <= 0 ? 1 : ramp(frame, from - fade, from, (t) => t) }}>
          {backdrop ? <Backdrop pal={pal} kind={backdrop} /> : null}
          {children}
        </AbsoluteFill>
      </ThemeContext.Provider>
    </PalContext.Provider>
  );
};

/** Blender footage. at: chapter frame where source frame `start` shows. src: "gps/shot_a.mp4". Slow push with `zoom` (1.04 = 4% over `frames`). */
export const Plate: React.FC<{ src: string; at: number; start?: number; frames: number }> = ({ src, at, start = 0, frames }) => (
  <Sequence from={at} durationInFrames={frames} layout="none">
    <AbsoluteFill><OffthreadVideo src={staticFile(src)} trimBefore={start} muted style={{ width: W, height: H, objectFit: "cover" }} /></AbsoluteFill>
  </Sequence>
);

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>
);

/** Fade + short rise in at `at`, fade out at `out`. Spread the result into style. */
export const useInOut = (at: number, out = Infinity, rise = 18) => {
  const frame = useCurrentFrame();
  const a = ramp(frame, at, at + 12, Easing.out(Easing.cubic));
  const b = out === Infinity ? 0 : ramp(frame, out, out + 9, (t) => t);
  return { opacity: a * (1 - b), translate: `0px ${(1 - a) * rise}px` };
};

type TextProps = { children: React.ReactNode; x?: number; y: number; at: number; out?: number; size?: number; color?: string; align?: "left" | "center" | "right"; width?: number; style?: React.CSSProperties };
const place = (x: number, align: "left" | "center" | "right", width?: number): React.CSSProperties => ({
  left: align === "left" ? x : align === "center" ? x - (width ?? 1600) / 2 : undefined,
  right: align === "right" ? W - x : undefined,
  width: width ?? (align === "center" ? 1600 : undefined),
  textAlign: align,
  whiteSpace: width ? "normal" : "pre",
});
/** Serif display text (headlines, big numbers). x is the left edge, centre or right edge, by `align`. y is the top. */
export const Text: React.FC<TextProps> = ({ children, x = M, y, at, out, size = 84, color, align = "left", width, style }) => {
  const pal = usePal();
  const io = useInOut(at, out);
  return <div style={{ position: "absolute", top: y, fontFamily: serif, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.015em", fontVariantNumeric: "tabular-nums", color: color ?? pal.ink, ...place(x, align, width), ...io, ...style }}>{children}</div>;
};
/** Sans label. Sentence case, 30 px or larger so it survives a phone screen. */
export const Label: React.FC<TextProps> = ({ children, x = M, y, at, out, size = 34, color, align = "left", width, style }) => {
  const pal = usePal();
  const io = useInOut(at, out, 10);
  return <div style={{ position: "absolute", top: y, fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.3, fontVariantNumeric: "tabular-nums", color: color ?? pal.muted, ...place(x, align, width), ...io, ...style }}>{children}</div>;
};

/** Chapter opener over a scene: number in a ring drawn round the blue dot, then the title. Clears by the time the voice starts (frame 99) unless `out` says otherwise. */
export const ChapterTitle: React.FC<{ n: number; title: string; out?: number }> = ({ n, title, out = 92 }) => {
  const frame = useCurrentFrame();
  const pal = usePal();
  if (frame > out + 14) return null;
  const gone = ramp(frame, out, out + 12);
  const words = title.split(" ");
  return (
    <AbsoluteFill style={{ opacity: 1 - gone }}>
      <Svg>
        <circle cx={M + 62} cy={H / 2 - 128} r={54} fill="none" stroke={pal.ink} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(frame, 14, 40)} transform={`rotate(-90 ${M + 62} ${H / 2 - 128})`} />
        <text x={M + 62} y={H / 2 - 108} textAnchor="middle" fontFamily={serif} fontSize={62} fill={pal.ink} opacity={ramp(frame, 20, 30)}>{n}</text>
      </Svg>
      <div style={{ position: "absolute", left: M, top: H / 2 - 44, width: W - 2 * M, fontFamily: serif, fontSize: 138, lineHeight: 1.04, letterSpacing: "-0.02em", color: pal.ink }}>
        {words.map((w, i) => (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: 14 }}>
              <span style={{ display: "inline-block", translate: `0px ${(1 - springAt(frame, 18 + i * 3, 17, 130)) * 170}px` }}>{w}</span>
            </span>{" "}
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** The motif. A blue location dot with a white ring; `pulse` lists frames that send a ring out. */
export const BlueDot: React.FC<{ x: number; y: number; r?: number; at?: number; pulse?: number[]; accuracy?: number }> = ({ x, y, r = 20, at = 0, pulse = [], accuracy = 0 }) => {
  const frame = useCurrentFrame();
  const s = springAt(frame, at, 13, 150);
  return (
    <Svg>
      {accuracy > 0 ? <circle cx={x} cy={y} r={accuracy} fill="#2F86FF" opacity={0.18 * s} /> : null}
      {pulse.filter((p) => frame >= p && frame < p + 40).map((p) => <circle key={p} cx={x} cy={y} r={r + (frame - p) * 2.6} fill="none" stroke="#2F86FF" strokeWidth={4} opacity={0.8 * (1 - (frame - p) / 40)} />)}
      <circle cx={x} cy={y + r * 0.14} r={r * 1.36 * s} fill="#0a1a30" opacity={0.18} />
      <circle cx={x} cy={y} r={r * 1.32 * s} fill="#fff" />
      <circle cx={x} cy={y} r={r * s * (1 + 0.12 * pulse.reduce((m, p) => Math.max(m, hit(frame, p)), 0))} fill="#1673FF" />
    </Svg>
  );
};

/** GPS satellite seen side on, inside an <svg>. size: full width across the panels in px. */
export const Sat: React.FC<{ x: number; y: number; size?: number; rot?: number; opacity?: number }> = ({ x, y, size = 120, rot = 0, opacity = 1 }) => {
  const pal = usePal();
  const k = size / 120;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} opacity={opacity} strokeLinejoin="round" stroke={pal.ink} strokeWidth={2 / Math.max(0.6, k ** 0.5)}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <line x1={s * 12} y1={0} x2={s * 20} y2={0} />
          <rect x={s > 0 ? 20 : -60} y={-11} width={40} height={22} fill="#2A62B8" />
          <path d={[1, 2, 3].map((i) => `M${(s > 0 ? 20 : -60) + i * 10} -11V11`).join("") + `M${s > 0 ? 20 : -60} 0h40`} stroke="#BFD6F7" strokeWidth={1} />
        </g>
      ))}
      <rect x={-13} y={-15} width={26} height={27} rx={2} fill="#E3A63E" />
      <rect x={-13} y={-15} width={26} height={8} fill="#F6D48A" />
      <path d="M-9 12h18l-3 7h-12z" fill="#EDEFF2" />
      {[-5, 0, 5].map((d) => <line key={d} x1={d} y1={19} x2={d} y2={25} />)}
    </g>
  );
};

/** Phone body with your own screen content. Content is a 100% x 100% box clipped to the screen. */
export const Phone: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; children?: React.ReactNode; screen?: string; style?: React.CSSProperties }> = ({ x, y, w = 400, h = 820, rot = 0, children, screen = "#EAF1F6", style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: w * 0.15, background: "linear-gradient(140deg, #56616E, #1C232C 45%, #39434F)", boxShadow: "0 40px 70px rgba(16,34,60,0.28), inset 0 0 0 2px rgba(255,255,255,0.25)", rotate: `${rot}deg`, ...style }}>
    <div style={{ position: "absolute", inset: w * 0.032, borderRadius: w * 0.12, overflow: "hidden", background: screen }}>{children}</div>
    <div style={{ position: "absolute", top: w * 0.062, left: "50%", width: w * 0.24, height: w * 0.058, marginLeft: -w * 0.12, borderRadius: 99, background: "#10151B" }} />
  </div>
);

/** Clock dial inside an <svg>. turn: revolutions of the hand. sweep: draws the arc between two hand positions (e.g. the error). */
export const Dial: React.FC<{ x: number; y: number; r?: number; turn: number; sweep?: [number, number]; sweepColor?: string; face?: string; ticks?: number }> = ({ x, y, r = 90, turn, sweep, sweepColor, face, ticks = 60 }) => {
  const pal = usePal();
  const at = (t: number, k: number) => [x + Math.sin(t * 2 * Math.PI) * r * k, y - Math.cos(t * 2 * Math.PI) * r * k];
  const arc = () => {
    const [a, b] = sweep!;
    const [p, q] = [at(a, 0.7), at(b, 0.7)];
    return `M${x} ${y}L${p.join(" ")}A${r * 0.7} ${r * 0.7} 0 ${Math.abs(b - a) > 0.5 ? 1 : 0} ${b > a ? 1 : 0} ${q.join(" ")}Z`;
  };
  const [hx, hy] = at(turn, 0.78);
  const [tx, ty] = at(turn + 0.5, 0.16);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={face ?? pal.panel} stroke={pal.ink} strokeWidth={r * 0.045} />
      {sweep && Math.abs(sweep[1] - sweep[0]) > 0.0005 ? <path d={arc()} fill={sweepColor ?? pal.amber} opacity={0.4} /> : null}
      {new Array(ticks).fill(0).map((_, i) => {
        const major = i % (ticks / 12) === 0;
        const [a, b] = [at(i / ticks, 0.92), at(i / ticks, major ? 0.8 : 0.87)];
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={pal.ink} strokeWidth={r * (major ? 0.03 : 0.013)} />;
      })}
      <line x1={tx} y1={ty} x2={hx} y2={hy} stroke={pal.red} strokeWidth={r * 0.045} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.07} fill={pal.ink} />
    </g>
  );
};

/** Line chart that draws on. data: [x, y][] in data units; t: 0..1 drawn. Returns only the marks, for use inside an <svg>; label it yourself. */
export const Plot: React.FC<{ box: [number, number, number, number]; xr: [number, number]; yr: [number, number]; data: [number, number][]; t?: number; color?: string; width?: number; axes?: boolean; dash?: string }> = ({ box: [bx, by, bw, bh], xr, yr, data, t = 1, color, width = 6, axes = true, dash }) => {
  const pal = usePal();
  const X = (v: number) => bx + ((v - xr[0]) / (xr[1] - xr[0])) * bw;
  const Y = (v: number) => by + bh - ((v - yr[0]) / (yr[1] - yr[0])) * bh;
  const end = clamp01(t) * (data.length - 1);
  const pts = data.slice(0, Math.floor(end) + 1);
  const i = Math.floor(end);
  if (i < data.length - 1) pts.push([data[i][0] + (data[i + 1][0] - data[i][0]) * (end - i), data[i][1] + (data[i + 1][1] - data[i][1]) * (end - i)]);
  const tip = pts[pts.length - 1];
  return (
    <g fill="none">
      {axes ? <path d={`M${bx} ${by}V${by + bh}H${bx + bw}`} stroke={pal.ink} strokeWidth={3} /> : null}
      <polyline points={pts.map((p) => `${X(p[0])},${Y(p[1])}`).join(" ")} stroke={color ?? pal.blue} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />
      {t > 0 ? <circle cx={X(tip[0])} cy={Y(tip[1])} r={width * 1.5} fill={color ?? pal.blue} /> : null}
    </g>
  );
};

export const mixColor = (t: number, a: string, b: string) => interpolateColors(clamp01(t), [0, 1], [a, b]);
