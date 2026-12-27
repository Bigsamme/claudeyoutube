import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { CaptionShade, Plate } from "../../../../templates/remotion/Film";
import { cue } from "../film";
import { Bottle, BOT, Bubbles, Cam, camAt, Cliff, clamp01, curve, Full, lerpC, mix, MORNING, P2, Puff, ramp, random, rnd, Section, springAt, SURF } from "./common";

const c = (p: string) => cue("pipes", p);
const lin = (t: number) => t;
export const Pipes: React.FC = () => {
  const f = useCurrentFrame();
  const run = c("pipes run"), bottom = c("bottom"), let_ = c("let the"), gas = c("gas out"), plate = c("at a"), so = c("so hopefully"), end = 352;
  const cam = camAt(f, [[0, 1.05, 540, 880], [run, 1.05, 540, 880], [bottom, 1.12, 540, 980], [let_, 1.12, 540, 980], [gas + 6, 1, 540, 760], [plate + 10, 1.02, 540, 730]]);
  const pipe = mix(SURF - 20, BOT - 34, ramp(f, run - 4, bottom + 3, (t) => t * t * (3 - 2 * t))), jet = springAt(f, gas - 3, 15, 60), gasTop = mix(790, 960, ramp(f, gas, plate + 14, lin)), bob = Math.sin(f * 0.12) * 4, sway = (y: number) => 540 + Math.sin(f * 0.09 + y * 0.006) * 9 * (1 - ramp(f, bottom, bottom + 20)) * clamp01((y - SURF) / 300);
  const seg = new Array(12).fill(0).map((_, i): P2 => { const y = mix(SURF - 20, pipe, i / 11); return [sway(y), y]; });
  const foam = jet > 0 ? new Array(120).fill(0).map((_, i): [number, number, number] => { const age = (f * 0.032 * (0.8 + 0.4 * random(`jv${i}`)) + random(`jo${i}`)) % 1, k = rnd(`jk${i}`), h = 520 * jet * (0.72 + 0.28 * random(`jh${i}`)); return [540 + k * (8 + 170 * age * age), SURF - 50 - h * (1 - (2 * age - 1) ** 2) * (age < 0.5 ? 1 : 1) - (age > 0.5 ? 0 : 0), (10 + 21 * age) * Math.min(1, jet * 1.2)]; }).filter((p) => p[1] < SURF + 10) : [];
  const calm = ramp(f, so - 12, so + 10), bs = springAt(f, so + 4, 17, 90), bo = ramp(f, end - 26, end - 8, (t) => t * t), rb = ramp(f, plate + 26, plate + 52);
  return (
    <AbsoluteFill style={{ background: "#5FB4EA" }}>
      {f < plate + 6 ? <Full><Cam c={cam}>
        <Section id="pi" look={MORNING} t={f + 200} gasTop={gasTop} gasColor={lerpC("#F0A06A", "#F4F3C9", ramp(f, gas, plate + 14, lin))} heat={0.8}
          under={<Bubbles n={20} seed="pipe" y0={2200} y1={1150} path={(p, k) => 540 + k * mix(80, 130, p)} r={[7, 15]} rise={0.008} t={f} color="#F7FBE0" />}
          water={<>
            <Bubbles n={22} seed="wt" y0={1180} y1={gasTop + 10} path={(_, k) => 540 + k * 190} r={[5, 11]} rise={0.012} t={f} />
            <path d={curve(seg)} stroke="#10304E" strokeWidth={62} fill="none" /><path d={curve(seg)} stroke="#F4F7FA" strokeWidth={48} fill="none" /><path d={curve(seg)} stroke="#BFD0DE" strokeWidth={34} strokeDasharray="3 40" fill="none" />
            {f > let_ - 6 ? <><path d={curve(seg)} stroke="#2F93C9" strokeWidth={26} fill="none" opacity={ramp(f, let_ - 6, let_)} /><Bubbles n={34} seed="pb" y0={1150} y1={mix(1100, SURF - 10, ramp(f, let_ - 6, gas))} path={(_, k) => 540 + k * 8} r={[7, 11]} rise={0.06} t={f} grow={0.4} /></> : null}
            <ellipse cx={sway(pipe)} cy={pipe} rx={31} ry={9} fill="#10304E" />
          </>}
          over={<><Cliff look={MORNING} t={f} slide={1} />
            {foam.length ? <><Puff pts={foam} mid="#E8F5FC" lo="#9CC6E4" /><path d={`M 528 ${SURF - 40} L ${534} ${SURF - 40 - 400 * jet} L 546 ${SURF - 40 - 400 * jet} L 552 ${SURF - 40} Z`} fill="#fff" opacity={0.9} />
              {new Array(30).fill(0).map((_, i) => { const a = (f * 0.03 + random(`ja${i}`)) % 1, k = rnd(`jb${i}`); return <circle key={i} cx={540 + k * 300 * a} cy={SURF - 40 - 560 * jet * (1 - (1.7 * a - 0.8) ** 2 * 1.4)} r={5 + 6 * random(`jr${i}`)} fill="#fff" opacity={0.9} />; })}</> : null}
            <g transform={`translate(540 ${SURF + bob})`}>
              <path d="M -170 -4 Q -160 34 -120 34 H 120 Q 160 34 170 -4 Z" fill="#7C2F1C" /><rect x={-178} y={-34} width={356} height={36} rx={8} fill="#D9763A" /><rect x={-178} y={-34} width={356} height={11} rx={5} fill="#FFB072" />
              {[-140, -84, 84, 140].map((x) => <rect key={x} x={x - 20} y={0} width={40} height={36} rx={12} fill="#F2C53A" stroke="#9A7414" strokeWidth={4} />)}
              <path d="M -110 -34 L -40 -150 M 110 -34 L 40 -150 M -46 -146 H 46" stroke="#44525F" strokeWidth={13} strokeLinecap="round" fill="none" /><rect x={-30} y={-84} width={60} height={60} rx={8} fill="#F4F7FA" stroke="#10304E" strokeWidth={6} />
            </g></>}
        />
      </Cam></Full> : null}
      {f >= plate - 4 && f < so + 10 ? <AbsoluteFill style={{ opacity: ramp(f, plate - 4, plate + 6), scale: `${1.05 - 0.05 * ramp(f, plate - 4, plate + 30)}` }}>
        <Sequence from={plate - 4} layout="none"><Plate name="fountain" fallback="linear-gradient(#5FB4EA, #BFE4F4 45%, #1D86BE 60%, #2F7030)" /></Sequence>
        <Full>{["#FF5A4A", "#FFA53C", "#FFE75A", "#6BDD6A", "#4DB4FF", "#9A7BFF"].map((q, i) => <path key={i} d={`M ${540 - 610 + i * 24} 1300 A ${610 - i * 24} ${820 - i * 24} 0 0 1 ${540 + 610 - i * 24} 1300`} stroke={q} strokeWidth={24} fill="none" pathLength={1} strokeDasharray={`${rb} 2`} opacity={0.3} />)}</Full>
        <CaptionShade strength={0.35} color="6,40,60" />
      </AbsoluteFill> : null}
      {f >= so - 12 ? <AbsoluteFill style={{ opacity: calm }}>
        <Sequence from={so - 12} layout="none"><Plate name="calm" fallback="linear-gradient(#10264a, #37659a 45%, #0a1c38)" /></Sequence><CaptionShade strength={0.35} color="4,14,34" />
        <Full><g transform={`translate(${(1 - bs) * 560} ${bo * 1500})`}>
          <Bottle id="pb" x={800} y={1530} s={0.92} t={f} valve={0.5} fizz={0.12} level={30} />
          {new Array(16).fill(0).map((_, i) => { const p = (f * 0.022 + i / 16) % 1; return <circle key={i} cx={870 + 120 * p + rnd(`hz${i}`) * 34 * p} cy={768 - 190 * p + Math.sin(f * 0.1 + i) * 8} r={6 + 20 * p} fill="#EAF6FF" opacity={0.75 * (1 - p)} />; })}
        </g></Full>
      </AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
