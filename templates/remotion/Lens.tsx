import React, { createContext, useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import grade from "../grade.json";
import type { Media } from "./storyboard";

/**
 * One lens for the whole film, over Blender shots, drawn worlds and real photos alike, so that a change of medium looks like a change of focus and not like another program.
 * The numbers live in templates/grade.json, which templates/grade.py uses too, for clips that never go through Remotion.
 * kelvin: the film's one colour temperature (6500 neutral, lower = warmer). white: the brightest value left (highlights roll off softly towards it). vignette, grain: strength. lock: how far shadows lean to slate and highlights to amber.
 */
export type LensLook = { kelvin?: number; white?: number; vignette?: number; grain?: number; lock?: number };
export const LENS: Required<LensLook> = { kelvin: grade.kelvin, white: grade.white, vignette: grade.vignette, grain: grade.grain, lock: grade.lock };
/** What each medium needs to meet the others: drawings are too clean and too colourful, renders a little flat. [saturation, gain, black level] */
const TRIM = grade.trim as unknown as Record<Media, [number, number, number]>;
/** True inside a film with a lens: pieces with their own grain and vignette (Evidence) then leave them out. */
export const LensContext = createContext(false);

const KNEE = grade.knee;
const table = (gain: number, black: number, white: number, tone: number) => Array.from({ length: 33 }, (_, i) => {
  const v = Math.min(1, (i / 32) * gain), room = white - KNEE, k = (1 - KNEE) / room; // straight up to the knee, then a shoulder that ends at `white`
  const q = Math.min(white, v <= KNEE ? v : KNEE + (room * (1 - Math.exp(-(v - KNEE) / room))) / (1 - Math.exp(-k))), y = Math.max(0, q + tone * 4 * q * (1 - q) * (2 * q - 1) * 1.6); return (black + (1 - black) * Math.min(white, y)).toFixed(4);
}).join(" ");

/** The grades, once per film. Use them through `graded(media)`. */
export const LensDefs: React.FC<{ look?: LensLook }> = ({ look }) => {
  const { kelvin, white, lock } = { ...LENS, ...look }, w = (6500 - kelvin) / 1000, [r, b] = [1 + 0.022 * w, 1 - 0.05 * w];
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      {(Object.keys(TRIM) as Media[]).map((m) => {
        const [s, gain, black] = TRIM[m], [lr, lg, lb] = [0.2126, 0.7152, 0.0722], row = (k: number, on: number) => [lr, lg, lb].map((l, i) => (k * (l * (1 - s) + (i === on ? s : 0))).toFixed(4)).join(" ") + " 0 0", [tr, t, tb] = [lock, 0, -lock].map((q) => table(gain, black, white, q));
        return <filter key={m} id={`lens-${m}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${row(r, 0)} ${row(1, 1)} ${row(b, 2)} 0 0 0 1 0`} /><feComponentTransfer><feFuncR type="table" tableValues={tr} /><feFuncG type="table" tableValues={t} /><feFuncB type="table" tableValues={tb} /></feComponentTransfer></filter>;
      })}
    </svg>
  );
};
export const graded = (m: Media): React.CSSProperties => ({ filter: `url(#lens-${m})` });

const TILE = 360;
/** Vignette and micro-grain, once over all pictures and under the captions. */
export const LensGlass: React.FC<{ look?: LensLook }> = ({ look }) => {
  const { vignette, grain } = { ...LENS, ...look }, f = useCurrentFrame();
  const tile = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = TILE; const x = c.getContext("2d")!, d = x.createImageData(TILE, TILE);
    for (let i = 0; i < TILE * TILE; i++) { const v = random(`lens-${i}`) < 0.5 ? 0 : 255; d.data.set([v, v, v, Math.round(255 * grain * 1.6 * random(`lens-a${i}`))], i * 4); } // light and dark specks in equal parts, so the picture keeps its brightness
    x.putImageData(d, 0, 0); return c.toDataURL("image/png");
  }, [grain]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 74% 70% at 50% 47%, rgba(8,10,14,0) 52%, rgba(8,10,14,${vignette * 0.45}) 80%, rgba(8,10,14,${vignette * 1.35}) 118%)` }} />
      <AbsoluteFill style={{ backgroundImage: `url(${tile})`, backgroundPosition: `${-Math.floor(random(`lens-x${f}`) * TILE)}px ${-Math.floor(random(`lens-y${f}`) * TILE)}px` }} />
    </AbsoluteFill>
  );
};
