import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { mono, serif } from "../lib/fonts";
import { AMBER, hit, ramp, rnd, springAt } from "../lib/math";
import { MoleculeModel } from "../lib/MoleculeModel";
import { Hero, Particles, Shockwave, Stage } from "../lib/Stage";

export const Molecule: React.FC = () => {
  const frame = useCurrentFrame();
  const out = springAt(frame, 0, 13, 120);
  const back = ramp(frame, 51, 59, Easing.in(Easing.cubic));
  const open = out * (1 - back);
  const sparks = useMemo(
    () => new Array(900).fill(0).map((_, i) => [rnd(`mx${i}`), rnd(`my${i}`), rnd(`mz${i}`), Math.abs(rnd(`ms${i}`))]),
    [],
  );
  const snap = [springAt(frame, 0, 12, 170), springAt(frame, 15, 12, 170), springAt(frame, 30, 12, 170)];
  return (
    <AbsoluteFill name="Molecule">
      <Stage camZ={12.5 - 2.6 * springAt(frame, 0, 18, 80) - 0.7 * springAt(frame, 30, 16, 90)}>
        <Particles
          count={sparks.length}
          update={(i, p) => {
            const [x, y, z, s] = sparks[i];
            const len = Math.hypot(x, y, z) || 1;
            const r = (0.4 + s * 3.4) * (1 - Math.exp(-frame / 9)) * (1 - back);
            p.x = (x / len) * r;
            p.y = (y / len) * r;
            p.z = (z / len) * r * 0.7;
            p.size = 0.03;
            p.a = 0.9 * Math.exp(-frame / 20) + 0.12;
            p.c = AMBER;
          }}
        />
        <MoleculeModel
          scale={0.43}
          rotation={[0.25 + frame * 0.004, -0.75 + frame * 0.021, -1.0]}
          open={Math.max(0.001, open)}
          bond={(g) => snap[g]}
          glow={0.9 * Math.max(hit(frame, 0), hit(frame, 15), hit(frame, 30))}
        />
        <Hero size={1.25 - 0.55 * out + 0.55 * back} power={Math.max(0.12, 1 - out * 0.85 + back)} />
        <Shockwave at={0} radius={3} />
      </Stage>
      <div style={{ position: "absolute", left: 90, top: 1330, width: 900, height: 300, overflow: "hidden" }}>
        <Interactive.Div
          name="THC"
          style={{
            fontFamily: serif,
            fontSize: 330,
            lineHeight: 0.9,
            letterSpacing: "-0.03em",
            color: "#F2EBDD",
            translate: interpolate(frame, [0, 12], ["0px 310px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          THC
        </Interactive.Div>
      </div>
      <Interactive.Div
        name="Formula"
        style={{
          position: "absolute",
          left: 98,
          top: 1650,
          fontFamily: mono,
          fontSize: 60,
          color: "#FFA51F",
          opacity: interpolate(frame, [14, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        C₂₁H₃₀O₂
      </Interactive.Div>
    </AbsoluteFill>
  );
};
