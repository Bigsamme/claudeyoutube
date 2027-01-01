import React, { useContext } from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { OTHER, type Word } from "./Captions";
import { sans } from "./fonts";
import { Grain } from "./Grain";
import { LensContext } from "./Lens";
import { mix, ramp, springAt } from "./math";

/** One entry of a film's real.json, written by scripts/fetch_archival_media.py --use. */
export type RealFile = { file: string; badge: string; size: number[]; kind: string };
/** The point of the picture (0..1 across and down) in the middle of the window, and how close: z 1 = the picture just fills the window. */
export type Look = { x: number; y: number; z?: number };
/** A RealFile straight from an entry of out/assets/archival/SLUG/credits.json (import the json), so the badge can only say what the archive says. file: where the picture lies in the film's public folder. */
export const credited = (credits: { filename: string; "creator/agency": string; date?: string; kind: string; size: number[] }[], filename: string, file: string): RealFile => {
  const c = credits.find((x) => x.filename === filename); if (!c) throw new Error(`credits.json has no ${filename}: a picture without its credit is never shown`);
  const year = (c.date ?? "").match(/\d{4}/)?.[0]; return { file, badge: [c["creator/agency"], year].filter(Boolean).join(", "), size: c.size, kind: c.kind };
};
type Box = { x: number; y: number; w: number; h: number };
export const SLATE = "#181B22";
const RIM = 14, AMBER = "#F2B33D", FACE = `${sans}, "Segoe UI", "Helvetica Neue", Arial, sans-serif`; // the fallbacks are for names in other alphabets

const Picture: React.FC<{ m: RealFile; style: React.CSSProperties; start: number; rate: number }> = ({ m, style, start, rate }) => {
  const s: React.CSSProperties = { position: "absolute", left: 0, top: 0, maxWidth: "none", ...style };
  return m.kind === "clip" ? <OffthreadVideo src={staticFile(m.file)} trimBefore={start} playbackRate={rate} muted style={s} /> : <Img src={staticFile(m.file)} style={s} />;
};

/**
 * The StrataCurious container for real photos and clips: a dark-slate frame (#181B22) over a dimmed copy of the picture, light film grain and vignette, a slow Ken Burns zoom and a source badge in the corner.
 * m: entry of real.json. label: what it is and from when ("REAL PHOTO, 1929"; only real pictures ever get it). note: a second line (what differs, how far, how big). The source line comes from real.json.
 * n: frames of the move. from/to: where it looks and how close; without them it drifts from 100% to 108%. moveAt: frame the move begins. start: first frame of the clip, rate: its speed.
 * In a film with a lens (Lens.tsx) grain and vignette come from there, so a photo looks shot through the same glass as the scenes around it. Its badge is a source line, not a second text layer.
 * box: the window inside the frame, instead of the usual one above the captions (vertical and 16:9). corner: where the badge sits ("tl", or "bl" when the subject is at the top). Mount it with frame 0 = the moment it appears.
 */
export const Evidence: React.FC<{ m: RealFile; label: string; note?: string; n: number; from?: Look; to?: Look; moveAt?: number; box?: Box; start?: number; rate?: number; corner?: "tl" | "bl" }> = ({ m, label, note, n, from = { x: 0.5, y: 0.5 }, to = { ...from, z: (from.z ?? 1) * 1.08 }, moveAt = 0, box, start = 0, rate = 1, corner = "tl" }) => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, f = useCurrentFrame(), lens = useContext(LensContext);
  const b = box ?? (tall ? { x: 54, y: 176, w: 972, h: 1340 } : { x: 110, y: 64, w: 1700, h: 850 });
  const t = ramp(f, moveAt, moveAt + n), k = Math.max(b.w / m.size[0], b.h / m.size[1]), z = mix(from.z ?? 1, to.z ?? 1, t), w = m.size[0] * k, h = m.size[1] * k;
  const at = (p: number, full: number, win: number) => Math.max(win - full, Math.min(0, win / 2 - p * full)), x0 = at(mix(from.x, to.x, t), w * z, b.w), y0 = at(mix(from.y, to.y, t), h * z, b.h), inn = springAt(f, -3, 20, 170);
  const text = { fontFamily: FACE, whiteSpace: "nowrap", lineHeight: 1.14 } as const, u = tall ? 1 : 0.9;
  return (
    <AbsoluteFill style={{ background: SLATE, overflow: "hidden" }}>
      <Picture m={m} start={start} rate={rate} style={{ width: W, height: H, objectFit: "cover", filter: "blur(38px) saturate(0.55)", transform: "scale(1.12)" }} />
      <AbsoluteFill style={{ background: "rgba(24,27,34,0.84)" }} />
      <div style={{ position: "absolute", left: b.x - RIM, top: b.y - RIM, width: b.w + 2 * RIM, height: b.h + 2 * RIM, borderRadius: 14, background: SLATE, boxShadow: "0 0 0 1.5px rgba(255,255,255,0.13), 0 26px 70px rgba(0,0,0,0.5)", transform: `scale(${0.965 + 0.035 * inn})` }}>
        <div style={{ position: "absolute", left: RIM, top: RIM, width: b.w, height: b.h, borderRadius: 4, overflow: "hidden" }}>
          <Picture m={m} start={start} rate={rate} style={{ width: w, height: h, transformOrigin: "0 0", transform: `translate(${x0.toFixed(2)}px, ${y0.toFixed(2)}px) scale(${z.toFixed(5)})` }} />
          {lens ? null : <><AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 78% at 50% 50%, rgba(12,14,19,0) 58%, rgba(12,14,19,0.46) 100%)" }} /><Grain /></>}
          <div data-qa="credit" style={{ position: "absolute", left: 0, ...(corner === "tl" ? { top: 0, borderBottomRightRadius: 14 } : { bottom: 0, borderTopRightRadius: 14 }), background: SLATE, display: "flex", alignItems: "center", gap: 22 * u, padding: `${16 * u}px ${30 * u}px ${18 * u}px ${20 * u}px`, opacity: ramp(f, 0, 5) }}>
            <svg width={62 * u} height={50 * u} viewBox="0 0 64 52" style={{ flex: "none" }}><path d="M6 12H17L23 3H41L47 12H58Q63 12 63 17V46Q63 51 58 51H6Q1 51 1 46V17Q1 12 6 12Z" fill={AMBER} /><circle cx={32} cy={30} r={14} fill={SLATE} /><circle cx={32} cy={30} r={8} fill={AMBER} /></svg>
            <div>
              <div style={{ ...text, fontWeight: 700, fontSize: 50 * u, color: "#FFFFFF" }}>{label}</div>
              {note ? <div style={{ ...text, fontWeight: 600, fontSize: 36 * u, color: "#E8EBEF" }}>{note}</div> : null}
              <div style={{ ...text, fontWeight: 500, fontSize: 28 * u, color: "#B4BDC8", marginTop: 4 * u }}>{`${m.kind === "clip" ? "Video" : "Photo"}: ${m.badge}`}</div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Name plate for another voice than the narrator: `who` is the name from video.json, note says how far away or when, and that the voice is made. The bars move while `by` speaks (words with that name in timing.json). start: film frame of the scene it stands in. Give the Evidence behind it a `box` that ends above `y`. */
export const QuoteTag: React.FC<{ words: Word[]; by: string; who: string; note: string; start: number; y?: number; at?: number; out?: number; color?: string }> = ({ words, by, who, note, start, y, at = 0, out, color = OTHER }) => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(); if (f < at || (out !== undefined && f >= out + 6)) return null;
  const inn = springAt(f, at - 2, 18, 170) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6)), g = f + start, live = Math.max(0.12, ...words.filter((w) => w.by === by).map((w) => Math.min(ramp(g, w.s - 3, w.s), 1 - ramp(g, w.e, w.e + 4))));
  const line = { position: "absolute", left: 168, fontFamily: sans, fontWeight: 600, whiteSpace: "nowrap", lineHeight: 1.1 } as const;
  return (
    <div data-qa="credit" style={{ position: "absolute", left: H > W ? 65 : 96, top: y ?? Math.round(H * (H > W ? 0.729 : 0.72)), width: 885, height: 150, transform: `translateX(${(1 - inn) * -1000}px)`, background: SLATE, borderRadius: 14, boxSizing: "border-box", boxShadow: "0 0 0 1.5px rgba(255,255,255,0.13), 0 12px 36px rgba(0,0,0,0.45)" }}>
      <svg width={120} height={150} style={{ position: "absolute", left: 26, top: 0 }}>{[0, 1, 2, 3, 4, 5].map((i) => { const h = 12 + 84 * live * (0.35 + 0.65 * Math.abs(Math.sin(f * (0.41 + 0.07 * (i % 3)) + i * 1.9))); return <rect key={i} x={i * 20} y={75 - h / 2} width={11} height={h} rx={5.5} fill={color} />; })}</svg>
      <div style={{ ...line, top: 24, color: "#FFFFFF", fontSize: 52 }}>{who}</div>
      <div style={{ ...line, top: 91, color, fontSize: 34 }}>{note}</div>
    </div>
  );
};
