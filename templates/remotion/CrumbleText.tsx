import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { serif, serifReady } from "./fonts";
import { rnd } from "./math";
import { useTheme } from "./theme";

type L = { text: string; x: number; y: number; at: number };
type G = { x: number; y: number; line: number; delay: number; ox: number; oy: number };

/** Serif words crumble into particles that are pulled into a point. lines: baseline x/y and the frame each breaks. target: where they go. Keep `lines` a module constant. */
export const CrumbleText: React.FC<{ lines: L[]; target: [number, number]; size?: number }> = ({ lines, target, size = 236 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const theme = useTheme();
  const ref = useRef<HTMLCanvasElement>(null);
  const [grains, setGrains] = useState<G[] | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Sampling text into particles"));
  useEffect(() => {
    serifReady().then(() => {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.font = `${size}px ${serif}`;
      const out: G[] = [];
      lines.forEach((l, line) => {
        ctx.clearRect(0, 0, width, height);
        ctx.fillText(l.text, l.x, l.y);
        const w = ctx.measureText(l.text).width;
        const data = ctx.getImageData(0, 0, width, height).data;
        for (let y = Math.max(0, Math.round(l.y - size)); y < Math.min(height, l.y + size * 0.3); y += 4) {
          for (let x = 0; x < width; x += 4) {
            if (data[(y * width + x) * 4 + 3] < 120) continue;
            const id = `${line}-${x}-${y}`;
            out.push({ x, y, line, delay: ((x - l.x) / w) * 7 + Math.abs(rnd(`d${id}`)) * 3, ox: rnd(`x${id}`), oy: rnd(`y${id}`) });
          }
        }
      });
      setGrains(out);
    });
  }, [lines, size, width, height]);
  useLayoutEffect(() => {
    if (!grains) return;
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${size}px ${serif}`;
    ctx.fillStyle = theme.ink;
    lines.forEach((l) => frame < l.at && ctx.fillText(l.text, l.x, l.y));
    for (const g of grains) {
      const t0 = frame - lines[g.line].at;
      const t = Math.max(0, t0 - g.delay) / 17;
      if (t0 < 0 || t >= 1) continue;
      const pull = t ** 3; // drift apart, then fall inward
      const loose = Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5);
      const x = g.x + (g.ox * 80 + 24) * loose;
      const y = g.y + (g.oy * 80 - 34) * loose;
      const s = 4.5 - 1.9 * Math.min(1, t * 1.6);
      ctx.globalAlpha = 1 - pull * 0.7;
      ctx.fillStyle = t > 0.12 ? theme.accent : theme.ink;
      ctx.fillRect(x + (target[0] - x) * pull, y + (target[1] - y) * pull, s, s);
    }
    ctx.globalAlpha = 1;
    continueRender(handle);
  }, [frame, grains, handle, continueRender, lines, size, target, theme, width, height]);
  return <AbsoluteFill><canvas ref={ref} width={width} height={height} /></AbsoluteFill>;
};
