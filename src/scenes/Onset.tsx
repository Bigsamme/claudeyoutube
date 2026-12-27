import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { serif } from "../lib/fonts";
import { AMBER, BONE, hit, mix, ramp, Rgb, rnd, springAt } from "../lib/math";
import { Hero, Particles, Shockwave, Stage } from "../lib/Stage";

// Effect over time, both on one time axis (u = 0..1). Schematic, not to scale.
const inhaled = (u: number) => (u < 0.25 ? Math.pow(Math.sin((u / 0.25) * Math.PI * 0.5), 1.6) : Math.exp(-Math.pow((u - 0.25) / 0.3, 1.5)));
const edible = (u: number) => (u < 0.75 ? Math.pow(Math.sin((u / 0.75) * Math.PI * 0.5), 5) : Math.exp(-Math.pow((u - 0.75) / 0.55, 2)));
const LANES = [
  { curve: inhaled, base: 0.34, height: 1.0, peak: 30 },
  { curve: edible, base: -2.7, height: 1.05, peak: 90 },
];
const PER = 5200;
const X0 = -1.7;
const X1 = 1.7;

export const Onset: React.FC = () => {
  const frame = useCurrentFrame();
  const seeds = useMemo(
    () =>
      new Array(PER * 2).fill(0).map((_, i) => ({
        u: Math.abs(rnd(`ou${i}`)),
        v: i % 3 === 0 ? 1 - Math.pow(Math.abs(rnd(`ov${i}`)), 3) * 0.12 : Math.abs(rnd(`ov${i}`)),
        z: rnd(`oz${i}`) * 0.35,
        w: rnd(`ow${i}`),
      })),
    [],
  );
  const u = frame / 120; // shared playhead: inhaled peaks at 30, edibles at 90
  const split = ramp(frame, 0, 9, Easing.out(Easing.cubic));
  const join = ramp(frame, 109, 119, Easing.inOut(Easing.cubic));
  const camZ = 11.4 - 1.2 * springAt(frame, 0, 18, 80);
  return (
    <AbsoluteFill name="Onset">
      <Stage camZ={camZ} dust={0.6}>
        <Particles
          count={PER * 2}
          update={(i, p) => {
            const s = seeds[i];
            const lane = LANES[i < PER ? 0 : 1];
            const age = (u - s.u) * 120;
            if (age < 0) {
              p.a = 0;
              p.x = p.y = p.z = 0;
              return;
            }
            const settle = 1 - Math.exp(-age / 5);
            const h = lane.curve(s.u) * lane.height;
            const crest = s.v > 0.88;
            p.x = mix(X0, X1, s.u) + s.w * 0.02;
            p.y = lane.base + h * mix(1, s.v, settle) + Math.sin(frame * 0.08 + s.u * 14 + s.w * 3) * 0.018;
            p.z = s.z * settle;
            const fresh = Math.exp(-age / 6);
            p.size = 0.024 + 0.02 * fresh;
            p.a = ((crest ? 0.6 : 0.08 + 0.26 * s.v) + 0.9 * fresh + 0.6 * hit(frame, lane.peak, 9) * s.v) * (1 - join);
            const k = Math.max(fresh, s.v * lane.curve(s.u));
            p.c = [0, 1, 2].map((j) => mix(BONE[j], AMBER[j], k)) as Rgb;
          }}
        />
        {LANES.map((l) => {
          const at = split * (1 - join);
          const y = l.base + l.curve(u) * l.height;
          return (
            <React.Fragment key={l.peak}>
              <Hero position={[mix(X0, X1, u) * at, y * at, 0]} size={0.7 + 0.5 * hit(frame, l.peak, 8)} power={0.8} />
              <Shockwave at={l.peak} position={[mix(X0, X1, l.peak / 120), l.base + l.height, 0]} radius={0.7} />
            </React.Fragment>
          );
        })}
      </Stage>
      <div style={{ position: "absolute", left: 90, top: 215, width: 940, height: 150, overflow: "hidden" }}>
        <Interactive.Div
          name="Inhaled"
          style={{
            fontFamily: serif,
            fontSize: 124,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            color: "#F2EBDD",
            translate: interpolate(frame, [0, 12], ["0px 150px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          Inhaled: minutes.
        </Interactive.Div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 930, width: 940, height: 135, overflow: "hidden" }}>
        <Interactive.Div
          name="Edibles"
          style={{
            fontFamily: serif,
            fontSize: 124,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            color: "#F2EBDD",
            translate: interpolate(frame, [15, 27], ["0px 140px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          Edibles:
        </Interactive.Div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 1050, width: 940, height: 150, overflow: "hidden" }}>
        <Interactive.Div
          name="Edibles time"
          style={{
            fontFamily: serif,
            fontSize: 124,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            color: "#F2EBDD",
            translate: interpolate(frame, [18, 30], ["0px 150px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          30 min–2 hrs.
        </Interactive.Div>
      </div>
    </AbsoluteFill>
  );
};
