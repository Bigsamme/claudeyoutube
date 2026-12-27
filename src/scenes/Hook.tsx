import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { serif } from "../lib/fonts";
import { AMBER, BONE, hit, mix, ramp, rnd, springAt, TAU } from "../lib/math";
import { Hero, Particles, Shockwave, Stage } from "../lib/Stage";

// Keyhole outline: a circle that opens into a flared slot.
const keyhole = (t: number): [number, number] => {
  const r = 0.62;
  const gap = 0.42; // half-angle of the slot opening at the bottom
  const arc = (TAU - gap * 2) * r;
  const side = 1.0;
  const base = 0.92;
  const d = t * (arc + side * 2 + base);
  const jx = Math.sin(gap) * r;
  const jy = -Math.cos(gap) * r;
  if (d < arc) {
    const a = -Math.PI / 2 + gap + d / r;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }
  if (d < arc + side) {
    const k = (d - arc) / side;
    return [mix(-jx, -base / 2, k), mix(jy, jy - 0.95, k)];
  }
  if (d < arc + side + base) return [mix(-base / 2, base / 2, (d - arc - side) / base), jy - 0.95];
  const k = (d - arc - side - base) / side;
  return [mix(base / 2, jx, k), mix(jy - 0.95, jy, k)];
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const n = 5200;
  const seeds = useMemo(
    () =>
      new Array(n).fill(0).map((_, i) => {
        const [x, y] = keyhole(i / n);
        const layer = Math.pow(Math.abs(rnd(`hook-l-${i}`)), 2.2);
        const len = Math.hypot(x, y + 0.4) || 1;
        return {
          x: x + (x / len) * layer * 0.9 + rnd(`hook-x-${i}`) * 0.015,
          y: y + ((y + 0.4) / len) * layer * 0.9 + rnd(`hook-y-${i}`) * 0.015,
          z: -layer * 2.2 + rnd(`hook-z-${i}`) * 0.06,
          layer,
        };
      }),
    [],
  );
  const zoom = springAt(frame, 30, 13, 90);
  return (
    <AbsoluteFill name="Hook">
      <Stage camZ={12.4 - 0.012 * frame - 2.5 * zoom}>
        <Particles
          count={n}
          update={(i, p) => {
            const s = seeds[i];
            const shimmer = Math.max(0, Math.sin((i / n) * TAU * 2 - frame * 0.14));
            p.x = s.x;
            p.y = s.y;
            p.z = s.z;
            p.size = 0.022 + s.layer * 0.02;
            p.a = (1 - s.layer * 0.85) * (0.28 + 0.6 * shimmer + 0.6 * hit(frame, 30));
            p.c = s.layer < 0.12 ? AMBER : BONE;
          }}
        />
        <Hero size={1.15 + 0.2 * ramp(frame, 30, 45)} />
        <Shockwave at={30} radius={2.6} />
      </Stage>
      <div style={{ position: "absolute", left: 90, top: 1370, width: 900 }}>
        <Interactive.Div
          name="Hook line"
          style={{
            fontFamily: serif,
            fontSize: 138,
            lineHeight: 1.0,
            letterSpacing: "-0.02em",
            color: "#F2EBDD",
            scale: interpolate(frame, [0, 60], [1, 1.03], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.quad),
              output: "perceptual-scale",
            }),
            transformOrigin: "0% 50%",
          }}
        >
          Your brain already has a lock for this.
        </Interactive.Div>
      </div>
    </AbsoluteFill>
  );
};
