import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { serif } from "../lib/fonts";
import { clamp01, mix, ramp, springAt, TAU, Vec3 } from "../lib/math";
import { Hero, Shockwave, Stage } from "../lib/Stage";

const tick = (i: number, stretch: number): { p: Vec3; a: number } => {
  const u = i / 60;
  const ringAngle = u * TAU;
  const spiralAngle = Math.pow(u, 1.2) * TAU * 2.1;
  const a = Math.PI / 2 - mix(ringAngle, spiralAngle, stretch);
  const r = mix(1.5, 0.75 + 1.05 * u, stretch);
  return { p: [Math.cos(a) * r, Math.sin(a) * r, mix(0, -9 + 9.2 * u, stretch)], a };
};

export const Time: React.FC = () => {
  const frame = useCurrentFrame();
  const stretch = ramp(frame, 30, 88, Easing.inOut(Easing.cubic));
  // The hand sweeps half a minute in one second, then each tick takes longer and longer.
  const hand = frame < 30 ? ramp(frame, 6, 30, Easing.linear) * 30 : 30 + 28 * ramp(frame, 30, 104, Easing.out(Easing.quad));
  const enter = springAt(frame, 0, 14, 120);
  const leave = ramp(frame, 0, 6) * (1 - ramp(frame, 106, 118, Easing.inOut(Easing.cubic)));
  const h = tick(hand, stretch).p;
  return (
    <AbsoluteFill name="Time">
      <Stage camZ={12 - 1.8 * springAt(frame, 0, 18, 80) - 1 * springAt(frame, 60, 20, 50)} roll={0.12 * stretch}>
        {new Array(60).fill(0).map((_, i) => {
          const { p, a } = tick(i, stretch);
          const major = i % 5 === 0;
          const passed = clamp01(hand - i + 1);
          const now = passed * Math.exp(-Math.max(0, hand - i) / 5);
          const fog = clamp01(1 + p[2] / 13);
          const k = (0.32 + 0.68 * passed) * fog;
          const c = [mix(0.62, 1, passed) * k, mix(0.6, 0.62 + 0.25 * now, passed) * k, mix(0.56, 0.1 + 0.5 * now, passed) * k];
          return (
            <mesh
              key={i}
              position={[p[0] * enter, p[1] * enter, p[2]]}
              rotation={[0, 0, a]}
              scale={[(major ? 0.34 : 0.19) * (1 + 0.5 * now + 0.5 * stretch), major ? 0.034 : 0.022, 0.02]}
            >
              <boxGeometry />
              <shaderMaterial
                vertexShader="void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
                fragmentShader="uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.0);}"
                uniforms={{ uC: { value: c } }}
                uniforms-uC-value={c}
              />
            </mesh>
          );
        })}
        {[0, 15, 30, 45, 60, 75, 90, 105].map((at) => (
          <Shockwave key={at} at={at} radius={1.25} power={0.55} life={15} />
        ))}
        <Hero position={[h[0] * leave, h[1] * leave, h[2] * leave]} size={1.1 - 0.35 * leave} />
      </Stage>
      <div style={{ position: "absolute", left: 90, top: 1400, width: 920, height: 145, overflow: "hidden" }}>
        <Interactive.Div
          name="A minute"
          style={{
            fontFamily: serif,
            fontSize: 122,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            color: "#F2EBDD",
            translate: interpolate(frame, [2, 14], ["0px 145px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          A minute can feel
        </Interactive.Div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 1530, width: 960, height: 150, overflow: "hidden" }}>
        <Interactive.Div
          name="Longer"
          style={{
            fontFamily: serif,
            fontSize: 122,
            lineHeight: 1.1,
            letterSpacing: interpolate(frame, [30, 100], ["-0.03em", "0.005em"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.inOut(Easing.cubic),
            }),
            whiteSpace: "nowrap",
            color: "#FFA51F",
            translate: interpolate(frame, [15, 29], ["0px 150px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          longer than a minute.
        </Interactive.Div>
      </div>
    </AbsoluteFill>
  );
};
