import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "./theme";

/** Slow drifting smoke so flat backdrops have texture: lifts dark scenes, softly shades light ones. strength: about 0.5-1.5. */
export const Smoke: React.FC<{ strength?: number }> = ({ strength = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { dark } = useTheme();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const [w, h] = [170, 260];
    const s = (t: number) => t * t * (3 - 2 * t);
    const grid = (n: string, step: number) => (x: number, y: number) => {
      const [x0, y0] = [Math.floor(x / step), Math.floor(y / step)];
      const [u, v] = [s(x / step - x0), s(y / step - y0)];
      const r = (a: number, b: number) => random(`${n}-${a}-${b}`);
      const top = r(x0, y0) * (1 - u) + r(x0 + 1, y0) * u;
      return top * (1 - v) + (r(x0, y0 + 1) * (1 - u) + r(x0 + 1, y0 + 1) * u) * v;
    };
    const layers: [ReturnType<typeof grid>, number][] = [[grid("a", 54), 0.5], [grid("b", 24), 0.28], [grid("c", 10), 0.15], [grid("d", 4), 0.07]];
    const ctx = ref.current!.getContext("2d")!;
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = Math.max(0, layers.reduce((a, [f, k]) => a + f(x + y * 0.35, y) * k, 0) - 0.3) * 62 * strength;
        const p = dark ? [v * 1.02, v * 0.93, v * 0.9] : [255 - v, 255 - v, 255 - v];
        img.data.set([...p, 255], (y * w + x) * 4);
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [dark, strength]);
  return (
    <AbsoluteFill style={{ mixBlendMode: dark ? "screen" : "multiply", overflow: "hidden" }}>
      <canvas ref={ref} width={170} height={260} style={{ position: "absolute", left: -100, top: -120, width: width + 240, height: height + 280, translate: `${70 * Math.sin(frame * 0.004)}px ${-(frame * 0.09) % 150}px` }} />
    </AbsoluteFill>
  );
};
