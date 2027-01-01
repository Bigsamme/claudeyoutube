import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { sans } from "./fonts";
import { springAt } from "./math";
import { CaptionBand } from "./SafeZone";

/** by: the speaker, only for another voice than the narrator */
export type Word = { t: string; s: number; e: number; by?: string };
/** highlight colour of another voice's words; Evidence.tsx uses it for the name plate */
export const OTHER = "#8FE3FF";
type Chunk = { words: Word[]; s: number; e: number };
const chunk = (WORDS: Word[]): Chunk[] => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
    cur = [];
  };
  WORDS.forEach((w, i) => {
    cur.push(w);
    const chars = cur.reduce((n, q) => n + q.t.length + 1, 0);
    const next = WORDS[i + 1];
    if (/[.,:;!?]["'”’)]*$/.test(w.t) || cur.length >= 3 || chars > 16 || (next && (next.s - w.e > 9 || next.by !== w.by))) flush();
  });
  flush();
  return out;
};

/** Shorts captions, 1-3 words at a time, spoken word highlighted (another voice's words in OTHER). words: {t: text, s/e: start/end film frame}. Sits in the reserved caption band (SafeZone.tsx) unless `top` (px) overrides it; `box` {left, width} (px) then keeps it inside a platform safe area. */
export const Captions: React.FC<{ words: Word[]; top?: number; size?: number; accent?: string; box?: { left: number; width: number } }> = ({ words, top, size = 92, accent = "#FFD43B", box = { left: 60, width: 960 } }) => {
  const f = useCurrentFrame();
  const CHUNKS = useMemo(() => chunk(words), [words]);
  const c = CHUNKS.find((k, i) => f >= k.s - 2 && f < Math.max(k.e + 6, (CHUNKS[i + 1]?.s ?? Infinity) - 2) && f < k.e + 20);
  if (!c) return null;
  const pop = springAt(f, c.s - 2, 14, 220);
  const body = (
    <div style={{ textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.05, letterSpacing: "-0.01em", textTransform: "uppercase", scale: `${0.86 + 0.14 * pop}` }}>
      {c.words.map((w, i) => {
        const on = f >= w.s - 1;
        const now = on && (i === c.words.length - 1 || f < c.words[i + 1].s - 1);
        return (
          <span key={i} style={{ color: now ? (w.by ? OTHER : accent) : "#FFFFFF", opacity: on ? 1 : 0.55, WebkitTextStroke: "14px #0B0B10", paintOrder: "stroke fill", textShadow: "0 8px 24px rgba(0,0,0,0.45)", marginRight: "0.28em", display: "inline-block" }}>
            {w.t.replace(/[,:;]$/, "")}
          </span>
        );
      })}
    </div>
  );
  return top === undefined ? <CaptionBand>{body}</CaptionBand> : <div data-qa="caption" style={{ position: "absolute", ...box, top }}>{body}</div>;
};
