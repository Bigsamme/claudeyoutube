import { Easing, interpolate, random, spring } from "remotion";

export const TAU = Math.PI * 2;
export const BEAT = 15; // 120 BPM at 30fps
export const ANCHOR_Y = 820; // screen y of the world origin, where the particle sits on every cut
const FOCAL = 960 / Math.tan((20 * Math.PI) / 180); // 40deg vertical fov at 1920px

export type Vec3 = [number, number, number];
export type Rgb = [number, number, number];

export const AMBER: Rgb = [1, 0.647, 0.122];
export const BONE: Rgb = [0.949, 0.922, 0.867];

/** Seeded value in [-1, 1]. */
export const rnd = (seed: string) => random(seed) * 2 - 1;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Eased 0..1 ramp between two frames. */
export const ramp = (
  frame: number,
  from: number,
  to: number,
  easing: (t: number) => number = Easing.inOut(Easing.cubic),
) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** 0 before `at`, then springs to 1. */
export const springAt = (frame: number, at: number, damping = 16, stiffness = 110) =>
  frame < at ? 0 : spring({ frame: frame - at, fps: 30, config: { damping, stiffness, mass: 0.8 } });

/** 1 on the hit, decaying after it. */
export const hit = (frame: number, at: number, decay = 6) =>
  frame < at ? 0 : Math.exp(-(frame - at) / decay);

/** Pulse on every beat. All scenes start on a downbeat, so local frames stay on the grid. */
export const beat = (frame: number) => Math.exp(-(frame % BEAT) / 5);

export const rotateY = ([x, y, z]: Vec3, a: number): Vec3 => [
  x * Math.cos(a) + z * Math.sin(a),
  y,
  -x * Math.sin(a) + z * Math.cos(a),
];

/** World point to screen pixels, for a camera at distance `camZ`. */
export const project = ([x, y, z]: Vec3, camZ: number) => ({
  x: 540 + (x * FOCAL) / (camZ - z),
  y: ANCHOR_Y - (y * FOCAL) / (camZ - z),
});

export const POINT_SCALE = FOCAL;
