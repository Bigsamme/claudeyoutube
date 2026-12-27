import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";

const TILE = 384;

/** Film grain at about 6%, over everything. Put it last. No props. */
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const tile = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = TILE;
    c.height = TILE;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(TILE, TILE);
    for (let i = 0; i < TILE * TILE; i++) {
      const v = Math.floor(random(`grain-${i}`) * 256);
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v;
      img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 16; // 6% of 255
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }, []);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, width, height);
    const ox = Math.floor(random(`grain-x-${frame}`) * TILE);
    const oy = Math.floor(random(`grain-y-${frame}`) * TILE);
    for (let x = -ox; x < width; x += TILE) {
      for (let y = -oy; y < height; y += TILE) ctx.drawImage(tile, x, y);
    }
  }, [frame, tile, width, height]);
  return (
    <AbsoluteFill name="Film grain" style={{ pointerEvents: "none" }}>
      <canvas ref={ref} width={width} height={height} />
    </AbsoluteFill>
  );
};
