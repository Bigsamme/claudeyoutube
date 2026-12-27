import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Easing, Interactive, useCurrentFrame, useDelayRender } from "remotion";
import { serif, serifReady } from "../lib/fonts";
import { ANCHOR_Y, hit, ramp, rnd, springAt } from "../lib/math";
import { Hero, Shockwave, Stage } from "../lib/Stage";

const SIZE = 236;
// Each line crumbles on its own beat, first words first.
const LINES = [
  { text: "What was", x: 84, y: 1160, at: 15 },
  { text: "I just", x: 84, y: 1370, at: 30 },
  { text: "saying?", x: 84, y: 1580, at: 45 },
];
type Grain = { x: number; y: number; line: number; delay: number; ox: number; oy: number };

const sample = (): Grain[] => {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const out: Grain[] = [];
  LINES.forEach((l, line) => {
    ctx.clearRect(0, 0, 1080, 1920);
    ctx.font = `${SIZE}px ${serif}`;
    ctx.fillStyle = "#fff";
    ctx.fillText(l.text, l.x, l.y);
    const w = ctx.measureText(l.text).width;
    const data = ctx.getImageData(0, 0, 1080, 1920).data;
    for (let y = l.y - 220; y < l.y + 70; y += 4) {
      for (let x = 0; x < 1080; x += 4) {
        if (data[(y * 1080 + x) * 4 + 3] < 120) continue;
        const id = `${line}-${x}-${y}`;
        out.push({
          x,
          y,
          line,
          delay: ((x - l.x) / w) * 7 + Math.abs(rnd(`d${id}`)) * 3,
          ox: rnd(`x${id}`),
          oy: rnd(`y${id}`),
        });
      }
    }
  });
  return out;
};

export const Memory: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [grains, setGrains] = useState<Grain[] | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Sampling text into particles"));
  useEffect(() => {
    serifReady().then(() => setGrains(sample()));
  }, []);

  useLayoutEffect(() => {
    if (!grains) return;
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, 1080, 1920);
    ctx.font = `${SIZE}px ${serif}`;
    ctx.fillStyle = "#F2EBDD";
    LINES.forEach((l) => {
      if (frame < l.at) ctx.fillText(l.text, l.x, l.y);
    });
    for (const g of grains) {
      const t0 = frame - LINES[g.line].at;
      if (t0 < 0) continue;
      const t = Math.max(0, t0 - g.delay) / 17;
      if (t >= 1) continue;
      // Drift apart, then fall inward to the particle that swallows them.
      const pull = t * t * t;
      const loose = Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5);
      const x = g.x + (g.ox * 80 + 24) * loose;
      const y = g.y + (g.oy * 80 - 34) * loose;
      const amber = t > 0.12;
      ctx.globalAlpha = 1 - pull * 0.7;
      ctx.fillStyle = amber ? "#FFA51F" : "#F2EBDD";
      const s = 4.5 - 1.9 * Math.min(1, t * 1.6);
      ctx.fillRect(x + (540 - x) * pull, y + (ANCHOR_Y - y) * pull, s, s);
    }
    ctx.globalAlpha = 1;
    continueRender(handle);
  }, [frame, grains, handle, continueRender]);

  const fed = 0.3 * (ramp(frame, 24, 34) + ramp(frame, 39, 49) + ramp(frame, 52, 59, Easing.linear));
  return (
    <AbsoluteFill name="Memory">
      <Stage camZ={11.4 - 1.6 * springAt(frame, 0, 18, 80) + 0.6 * springAt(frame, 45, 18, 80)}>
        <Hero size={1.0 + fed} power={1 + 0.4 * hit(frame, 45, 10)} />
        <Shockwave at={15} radius={1.6} power={0.6} />
        <Shockwave at={30} radius={2} power={0.7} />
        <Shockwave at={45} radius={2.6} power={0.9} />
      </Stage>
      <Interactive.Div name="Crumbling words" style={{ position: "absolute", left: 0, top: 0 }}>
        <canvas ref={ref} width={1080} height={1920} />
      </Interactive.Div>
    </AbsoluteFill>
  );
};
