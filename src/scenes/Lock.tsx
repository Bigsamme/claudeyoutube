import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { mono, serif } from "../lib/fonts";
import { AMBER, BONE, hit, mix, ramp, Rgb, rnd, rotateY, springAt, TAU, Vec3 } from "../lib/math";
import { Hero, Particles, Shockwave, Stage } from "../lib/Stage";

const HELIX = 6300; // seven transmembrane helices, 900 points each
const LIPID = 3600;

export const Lock: React.FC = () => {
  const frame = useCurrentFrame();
  const points = useMemo(() => {
    const out: { p: Vec3; from: Vec3; helix: boolean; depth: number; delay: number }[] = [];
    for (let i = 0; i < HELIX + LIPID; i++) {
      let p: Vec3;
      let depth = 0;
      if (i < HELIX) {
        const h = i % 7;
        const t = Math.floor(i / 7) / (HELIX / 7);
        const a = (h / 7) * TAU + 0.25;
        const coil = t * TAU * 6.5 + h;
        const R = 0.8 + 0.1 * Math.sin(t * 3 + h);
        const r = 0.17;
        p = [
          Math.cos(a) * R + Math.cos(coil) * r + rnd(`hx${i}`) * 0.022,
          0.95 + 0.14 * Math.sin(h * 2.3) - t * 1.95 + rnd(`hy${i}`) * 0.022,
          Math.sin(a) * R + Math.sin(coil) * r + rnd(`hz${i}`) * 0.022,
        ];
        depth = Math.abs(p[1]);
      } else {
        let x = rnd(`lx${i}`) * 3.6;
        let z = rnd(`lz${i}`) * 2.2;
        const d = Math.hypot(x, z);
        if (d < 1.2) {
          const k = (1.2 + Math.abs(rnd(`lk${i}`)) * 0.5) / Math.max(0.05, d);
          x *= k;
          z *= k;
        }
        const top = i % 2 === 0;
        const tail = i % 6 < 2 ? 0 : Math.abs(rnd(`lt${i}`)) * 0.55;
        p = [x, top ? 0.42 - tail : -0.85 + tail, z];
        depth = tail;
      }
      out.push({
        p,
        from: [rnd(`fx${i}`) * 4, rnd(`fy${i}`) * 5, rnd(`fz${i}`) * 3],
        helix: i < HELIX,
        depth,
        delay: Math.abs(rnd(`fd${i}`)) * 14,
      });
    }
    return out;
  }, []);

  // The particle lifts out of the way, hangs for a beat, then drops into the pocket at local 60 (frame 180).
  const lift = ramp(frame, 8, 34, Easing.inOut(Easing.cubic));
  const drop = ramp(frame, 48, 60, Easing.in(Easing.cubic));
  const heroY = 1.95 * lift * (1 - drop);
  const spin = -0.5 + frame * 0.008;
  const wave = Math.max(0, frame - 60) * 0.085;

  return (
    <AbsoluteFill name="Lock">
      <Stage camZ={11.6 - 1.5 * springAt(frame, 0, 18, 80) - 1.5 * springAt(frame, 60, 13, 100)}>
        <Particles
          count={points.length}
          update={(i, p) => {
            const s = points[i];
            const t = ramp(frame, s.delay, s.delay + 26, Easing.out(Easing.cubic));
            const jolt = s.helix ? 1 + 0.1 * hit(frame, 60, 7) : 1;
            const q = rotateY([s.p[0] * jolt, s.p[1], s.p[2] * jolt], spin);
            const bob = s.helix ? 0 : 0.035 * Math.sin(frame * 0.09 + s.p[0] * 2.5 + s.p[2]);
            p.x = mix(s.from[0], q[0], t);
            p.y = mix(s.from[1], q[1] + bob, t);
            p.z = mix(s.from[2], q[2], t);
            const front = 0.35 + 0.65 * Math.max(0, Math.min(1, (q[2] + 1) / 2));
            const lit = s.helix && s.depth < wave ? 1 : 0;
            p.size = s.helix ? 0.038 : s.depth === 0 ? 0.05 : 0.02;
            p.a = (s.helix ? 0.55 : s.depth === 0 ? 0.3 : 0.13) * front * (0.3 + 0.7 * t) * (1 + lit * 0.9);
            p.c = (lit ? AMBER : BONE) as Rgb;
          }}
        />
        <Hero position={[0, heroY, 0]} size={1.15 + 0.7 * hit(frame, 60, 8)} />
        <Shockwave at={60} radius={3.6} power={1.2} />
        <Shockwave at={66} radius={2.4} power={0.6} />
      </Stage>
      <Interactive.Div
        name="CB1 receptor"
        style={{
          position: "absolute",
          left: 98,
          top: 1255,
          fontFamily: mono,
          fontSize: 48,
          letterSpacing: "0.04em",
          color: "#FFA51F",
          opacity: interpolate(frame, [30, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        CB1 RECEPTOR
      </Interactive.Div>
      <div style={{ position: "absolute", left: 90, top: 1335, width: 920, height: 150, overflow: "hidden" }}>
        <Interactive.Div
          name="Mimics"
          style={{
            fontFamily: serif,
            fontSize: 122,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            color: "#F2EBDD",
            translate: interpolate(frame, [2, 14], ["0px 150px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
          }}
        >
          It mimics anandamide,
        </Interactive.Div>
      </div>
      <Interactive.Div
        name="You make it"
        style={{
          position: "absolute",
          left: 94,
          top: 1495,
          width: 800,
          fontFamily: serif,
          fontSize: 88,
          lineHeight: 1.05,
          letterSpacing: "-0.01em",
          color: "#B9B1A2",
          opacity: interpolate(frame, [30, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        a molecule you make yourself.
      </Interactive.Div>
    </AbsoluteFill>
  );
};
