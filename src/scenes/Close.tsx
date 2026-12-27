import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { mono, serif } from "../lib/fonts";
import { AMBER, BONE, hit, mix, ramp, Rgb, rnd, springAt, TAU } from "../lib/math";
import { Hero, Particles, Shockwave, Stage } from "../lib/Stage";

const N = 8000;

export const Close: React.FC = () => {
  const frame = useCurrentFrame();
  const seeds = useMemo(
    () =>
      new Array(N).fill(0).map((_, i) => {
        const u = Math.sqrt(Math.abs(rnd(`zu${i}`)));
        return {
          r: 0.25 + u * 3.2,
          a: (i % 3) * (TAU / 3) + u * 4.2 + rnd(`za${i}`) * 0.55,
          y: rnd(`zy${i}`) * 0.3 * (1.3 - u),
          late: Math.abs(rnd(`zl${i}`)),
          u,
        };
      }),
    [],
  );
  return (
    <AbsoluteFill name="Close">
      <Stage camZ={9 + 1.6 * springAt(frame, 0, 18, 60) - 1.4 * springAt(frame, 30, 14, 80)} dust={1 - 0.5 * ramp(frame, 20, 34)}>
        <Particles
          count={N}
          update={(i, p) => {
            const s = seeds[i];
            // Everything spirals inward and lands on local 30 (frame 870).
            const t = ramp(frame, s.late * 8, 30, Easing.in(Easing.cubic));
            const r = s.r * (1 - t);
            const a = s.a + frame * 0.03 + t * 3.4;
            const x = Math.cos(a) * r;
            const d = Math.sin(a) * r;
            p.x = x;
            p.y = s.y * (1 - t) + d * 0.62;
            p.z = -d * 0.75;
            p.size = 0.03;
            p.a = frame >= 30 ? 0 : 0.5 * (1.1 - s.u * 0.6) * (1 - 0.6 * t);
            const k = Math.max(t, 1 - s.u);
            p.c = [0, 1, 2].map((j) => mix(BONE[j], AMBER[j], k)) as Rgb;
          }}
        />
        <Hero size={0.8 + 0.5 * ramp(frame, 20, 30) + 1.1 * hit(frame, 30, 7)} />
        <Shockwave at={30} radius={3.4} power={1.2} life={28} />
      </Stage>
      <div style={{ position: "absolute", left: 90, top: 1290, width: 940, height: 165, overflow: "hidden" }}>
        <Interactive.Div
          name="Same lock"
          style={{
            fontFamily: serif,
            fontSize: 150,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            color: "#F2EBDD",
            translate: interpolate(frame, [0, 10], ["0px 165px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          Same lock.
        </Interactive.Div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 1435, width: 940, height: 185, overflow: "hidden" }}>
        <Interactive.Div
          name="Different night"
          style={{
            fontFamily: serif,
            fontSize: 150,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            color: "#FFA51F",
            translate: interpolate(frame, [8, 18], ["0px 185px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          Different night.
        </Interactive.Div>
      </div>
      <Interactive.Div
        name="Variables"
        style={{
          position: "absolute",
          left: 96,
          top: 1650,
          fontFamily: mono,
          fontSize: 50,
          color: "#B9B1A2",
          opacity: interpolate(frame, [15, 21], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        DOSE · METHOD · PERSON
      </Interactive.Div>
    </AbsoluteFill>
  );
};
