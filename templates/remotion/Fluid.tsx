import React, { useLayoutEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { clamp01, mix } from "./math";
import { useCam } from "./Rig";

/** src/sims/NAME.json, written by night1/pipeline/sim.mjs. */
export type Sim = { file: string; kind: string; size: number; frames: number; count: number; box: number[]; fast: number; solid: { shape: number[][]; from?: number; to?: number }[] };
type RGB = [number, number, number];
export type FluidLook = { deep: RGB; shallow: RGB; edge: RGB; foam: RGB; /** share of the fastest speed at which it turns to foam (water) or glows (lava) */ from: number; alpha: number };
export const WATER: FluidLook = { deep: [10, 52, 78], shallow: [44, 128, 160], edge: [196, 236, 245], foam: [232, 246, 250], from: 0.3, alpha: 0.94 };
export const LAVA: FluidLook = { deep: [120, 22, 8], shallow: [255, 120, 24], edge: [255, 226, 130], foam: [255, 236, 170], from: 0.4, alpha: 1 };
export const SAND: FluidLook = { deep: [104, 82, 58], shallow: [190, 158, 112], edge: [226, 200, 156], foam: [214, 188, 146], from: 0.5, alpha: 1 };
const LOOKS: Record<string, FluidLook> = { water: WATER, lava: LAVA, sand: SAND };
const files = new Map<string, Promise<Uint16Array>>();
const load = (file: string) => { let p = files.get(file); if (!p) { p = fetch(staticFile(file)).then((r) => { if (!r.ok) throw new Error(`${file} is missing: node night1/pipeline/sim.mjs`); return r.arrayBuffer(); }).then((b) => new Uint16Array(b)); files.set(file, p); } return p; };

/**
 * A computed liquid or heap of grains in a drawn world: real motion, drawn as one smooth body with a lit surface, foam or glow. Inside a Rig whose unit is a metre (scale: world units per metre otherwise).
 * sim: src/sims/NAME.json. at: where the simulation's (0, 0) lies in the world; its y points UP, the world's down. start: scene frame of its first picture (before it: that picture; after its last: that one). rate: speed. look: other colours (WATER, LAVA, SAND).
 * Draw the rock around it from the same `solid` shapes (solidPath), then nothing can leak through a wall.
 */
export const Fluid: React.FC<{ sim: Sim; at?: [number, number]; scale?: number; start?: number; rate?: number; look?: Partial<FluidLook>; res?: number }> = ({ sim, at = [0, 0], scale = 1, start = 0, rate = 1, look, res = 0.5 }) => {
  const cam = useCam(), f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [data, setData] = useState<Uint16Array | null>(null), [wait] = useState(() => delayRender(`simulation ${sim.file}`));
  useLayoutEffect(() => { load(sim.file).then((d) => { setData(d); }).catch(cancelRender); }, [sim.file]);
  const o = cam.at(at), s = o.s * scale, W = Math.round(cam.W * res), H = Math.round(cam.H * res), t = Math.max(0, Math.min(sim.frames - 1.001, (f - start) * rate));
  useLayoutEffect(() => {
    if (!data || !ref.current) return;
    const L = { ...LOOKS[sim.kind], ...look }, i0 = Math.floor(t), u = t - i0, n = sim.count, [X0, Y0, X1, Y1] = sim.box, k = s * res, grain = sim.kind === "sand", rad = Math.max(2.2, sim.size * k * (grain ? 0.72 : 1.35)), cx = o.x * res, cy = o.y * res;
    const F = new Float32Array(W * H), V = new Float32Array(W * H), a = (i0 * n) * 3, b = Math.min(sim.frames - 1, i0 + 1) * n * 3, R = Math.ceil(rad), r2 = rad * rad;
    for (let i = 0; i < n; i++) {
      const p = a + i * 3, q = b + i * 3; if (data[p] === 65535) continue; const gone = data[q] === 65535, at2 = (j: number, lo: number, hi: number) => lo + ((gone ? data[p + j] : mix(data[p + j], data[q + j], u)) / 65000) * (hi - lo);
      const x = cx + at2(0, X0, X1) * k, y = cy - at2(1, Y0, Y1) * k, v = data[p + 2] / 65000; if (x < -R || y < -R || x > W + R || y > H + R) continue;
      const x0 = Math.max(0, Math.ceil(x - R)), x1 = Math.min(W - 1, Math.floor(x + R)), y0 = Math.max(0, Math.ceil(y - R)), y1 = Math.min(H - 1, Math.floor(y + R));
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const d = 1 - ((xx - x) ** 2 + (yy - y) ** 2) / r2; if (d > 0) { const w = d * d; F[yy * W + xx] += w; V[yy * W + xx] += w * v; } }
    }
    const ctx = ref.current.getContext("2d")!, img = ctx.createImageData(W, H), D = img.data, cut = grain ? 0.34 : 0.5, full = grain ? 1.3 : 2.6, depth = new Float32Array(W); // depth: how far under its own surface, column by column
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, v = F[i]; if (v < cut * 0.7) { depth[x] = 0; continue; } depth[x] += 1 / Math.max(1, k * sim.size);
      const body = clamp01((v - cut * 0.7) / (cut * 0.6)), m = V[i] / v, gx = x > 0 && x < W - 1 ? F[i + 1] - F[i - 1] : 0, gy = y > 0 && y < H - 1 ? F[i + W] - F[i - W] : 0, rim = clamp01(1 - (v - cut) / (full - cut)), lit = clamp01(gy * 0.9 + gx * 0.35) * rim, sink = clamp01(depth[x] / 26), hot = clamp01((m - L.from) / Math.max(0.08, 0.6 - L.from)), top = clamp01(1 - depth[x] / 1.6);
      const sp = grain ? 0.82 + 0.36 * (((Math.imul(x * 73856093 ^ y * 19349663, 1274126177) >>> 16) & 255) / 255) : 1;
      for (let c = 0; c < 3; c++) { let z = mix(L.shallow[c], L.deep[c], sink); z = mix(z, L.foam[c], hot * (sim.kind === "water" ? 0.8 : 0.7)); z = mix(z, L.edge[c], Math.max(lit * 0.75, top * (grain ? 0.25 : 0.6))); D[i * 4 + c] = z * sp; }
      D[i * 4 + 3] = 255 * body * L.alpha;
    }
    ctx.putImageData(img, 0, 0); continueRender(wait);
  }, [data, t, s, o.x, o.y, W, H, look, res, sim, wait]);
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: cam.W, height: cam.H, transform: cam.view.r ? `rotate(${cam.view.r}deg)` : undefined }} />;
};

/** The solid shapes of a simulation that stand at a moment (seconds of the simulation), as one svg path in world units for a Layer. */
export const solidPath = (sim: Sim, t = 0, at: [number, number] = [0, 0], scale = 1) => sim.solid.filter((q) => t >= (q.from ?? -1e9) && t < (q.to ?? 1e9)).map((q) => (q.shape.reduce((a, [x, y], i) => { const [u, v] = q.shape[(i + 1) % q.shape.length]; return a + x * v - u * y; }, 0) < 0 ? [...q.shape].reverse() : q.shape).map(([x, y], i) => `${i ? "L" : "M"}${at[0] + x * scale} ${at[1] - y * scale}`).join("") + "Z").join("");
