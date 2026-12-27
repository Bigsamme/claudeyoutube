import { Easing, interpolate, random, spring } from "remotion";

export const TAU = Math.PI * 2;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Seeded value in [-1, 1]. */
export const rnd = (seed: string) => random(seed) * 2 - 1;
/** Eased 0..1 ramp between two frames. */
export const ramp = (frame: number, from: number, to: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
/** 0 before `at`, then springs to 1. */
export const springAt = (frame: number, at: number, damping = 16, stiffness = 110) =>
  frame < at ? 0 : spring({ frame: frame - at, fps: 30, config: { damping, stiffness, mass: 0.8 } });
/** 1 on the hit, decaying after it. */
export const hit = (frame: number, at: number, decay = 6) => (frame < at ? 0 : Math.exp(-(frame - at) / decay));
/** Strongest `hit` over a list of event frames. */
export const hits = (frame: number, events: number[], decay = 6) => events.reduce((m, e) => Math.max(m, hit(frame, e, decay)), 0);
