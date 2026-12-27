import React from "react";
import { useCurrentFrame } from "remotion";
import { hit, mix, ramp, springAt } from "../../../../templates/remotion/math";
import { SLATE } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { Label, Sat, Svg, Text, W } from "../../kit/ui";
import { CODE, N } from "./Code";

const { cue } = cues("ch1");
const PER = 4; // samples per chip
const LEN = N * PER;
const REPS = 1000; // one second of a real GPS code
const A = 0.11; // signal height when the noise's standard deviation is 1: about 19 dB down, as on a real phone
const chip = (i: number) => (CODE[Math.floor(i / PER)] ? 1 : -1);
/** Running totals of seeded Gaussian noise over 1,000 repeats, built once. SUM[r][i]: noise added up over the first r repeats. */
let SUM: Float32Array[] | null = null;
const sums = () => {
  if (SUM) return SUM;
  let s = 20260;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [new Float32Array(LEN)];
  for (let r = 1; r <= REPS; r++) {
    const row = new Float32Array(LEN);
    for (let i = 0; i < LEN; i++) row[i] = out[r - 1][i] + Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
    out.push(row);
  }
  SUM = out;
  return out;
};

const BX = 150, BW = 1620, MID = 610, SIG = 56; // px per standard deviation
export const Faint: React.FC = () => {
  const f = useCurrentFrame();
  const from = cue("And it does") - 10;
  const zoom = ramp(f, cue("reaches you, it's") + 4, cue("weaker than") + 4);
  const bulb = springAt(f, cue("roughly the") - 4, 15, 120);
  const lit = ramp(f, cue("light bulb") - 3, cue("light bulb") + 6);
  const [sx, sy] = [1330, 250 + Math.sin(f / 40) * 6];
  const [px, py] = [470, 836];
  const [ox, oy] = [sx, sy + 150];
  const reach = Math.hypot(px - ox, py - 100 - oy);
  // chart
  const lift = ramp(f, cue("The pattern is") - 2, cue("pick it") + 6, (t) => t);
  const n = Math.max(1, Math.round((REPS * 0.6) ** lift + REPS * 0.4 * ramp(f, cue("pick it") + 6, 3183, (t) => t)));
  const live = 1 + (Math.floor((f - from) / 3) % 60);
  const S = zoom > 0 ? sums() : null;
  const root = Math.sqrt(n);
  const trace = S ? new Array(LEN).fill(0).map((_, i) => (lift > 0 ? S[n][i] / root : S[live][i] - S[live - 1][i]) + A * chip(i) * root) : [];
  const xs = (i: number) => BX + ((i + 0.5) / LEN) * BW;
  const pat = (h: number) => `M${CODE.map((v, c) => `${BX + (c / N) * BW} ${MID - (v ? 1 : -1) * h}H${BX + ((c + 1) / N) * BW}`).join("L")}`;
  const h = A * root * SIG;
  return (
    <>
      <Svg>
        <defs><radialGradient id="fb-glow"><stop offset="0" stopColor="#FFC547" stopOpacity={0.75} /><stop offset="1" stopColor="#FFC547" stopOpacity={0} /></radialGradient></defs>
        <g opacity={1 - ramp(zoom, 0.1, 0.7)}>
          {/* wavefronts that thin out as they spread */}
          <g fill="none" stroke={SLATE.blue}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => { const t = (((f - from) / 130 + i / 7) % 1); const r = 110 + t * reach; return <path key={i} d={`M${ox - r * 0.985} ${oy + r * 0.17}A${r} ${r} 0 0 0 ${ox - r * 0.34} ${oy + r * 0.94}`} strokeWidth={mix(12, 2, t)} opacity={0.85 * (1 - t) ** 1.2 + 0.08} strokeLinecap="round" />; })}
          </g>
          <circle cx={960} cy={3020} r={2200} fill="#9DC3A5" stroke={SLATE.ink} strokeWidth={5} />
          <circle cx={960} cy={3020} r={2170} fill="#8DB797" />
          {lit > 0 ? <circle cx={sx} cy={sy + 170} r={250} fill="url(#fb-glow)" opacity={lit * (0.92 + 0.08 * Math.sin(f / 3))} /> : null}
          <Sat x={sx} y={sy} size={520} />
          {bulb > 0 ? <g transform={`translate(${sx} ${sy + 100}) scale(${bulb})`} stroke={SLATE.ink} strokeWidth={5} strokeLinejoin="round">
            <path d="M-26 42C-26 62 -62 76 -62 122A62 62 0 0 0 62 122C62 76 26 62 26 42Z" fill={lit > 0.5 ? "#FFE08A" : "#F6FAFD"} />
            <path d="M-14 46L-24 96L-12 122L0 98L12 122L24 96L14 46" fill="none" stroke={lit > 0.5 ? "#C46A00" : SLATE.muted} />
            <rect x={-28} y={2} width={56} height={42} rx={6} fill="#A9B7C5" /><path d="M-28 16h56M-28 30h56" strokeWidth={4} />
          </g> : null}
          <rect x={px - 52} y={py - 100} width={104} height={200} rx={20} fill={SLATE.ink} /><rect x={px - 44} y={py - 92} width={88} height={184} rx={14} fill={SLATE.panel} /><circle cx={px} cy={py} r={17} fill="#1673FF" />
        </g>
        {S ? <g opacity={ramp(zoom, 0, 0.3)} transform={`translate(${mix(px, 0, zoom)} ${mix(py, 0, zoom)}) scale(${mix(0.05, 1, zoom)})`}>
          <rect x={BX - 40} y={270} width={BW + 80} height={680} rx={28} fill={SLATE.panel} stroke={SLATE.line} strokeWidth={4} />
          <rect x={BX} y={MID - 2 * SIG} width={BW} height={4 * SIG} fill="#C9D4DF" opacity={0.7} />
          <polyline points={trace.map((v, i) => `${xs(i).toFixed(1)},${(MID - Math.max(-5.9, Math.min(5.9, v)) * SIG).toFixed(1)}`).join(" ")} fill="none" stroke="#5A6F87" strokeWidth={4} strokeLinejoin="round" />
          <path d={pat(h)} fill="none" stroke={SLATE.blue} strokeWidth={6 + 3 * hit(f, cue("pick it") + 6, 9)} strokeLinejoin="round" />
        </g> : null}
      </Svg>
      <Text y={250} at={cue("incredibly") - 4} out={cue("roughly the") - 10} size={110}>Incredibly faint</Text>
      <Text y={220} at={cue("power of") - 4} out={cue("reaches you, it's") - 6} size={150} color={SLATE.amber}>About 50 W</Text>
      <Label y={398} at={cue("light bulb") - 4} out={cue("reaches you, it's") - 6} size={42} color={SLATE.ink}>One light bulb, 20,200 km away</Label>
      <Label x={BX} y={100} at={cue("weaker than") + 2} out={cue("The pattern is") - 4} size={44} color={SLATE.blue}>Signal at its real strength</Label>
      <Label x={BX} y={100} at={cue("The pattern is") + 4} size={44} color={SLATE.blue}>The satellite's pattern</Label>
      <Label x={BX} y={972} at={cue("The pattern is") + 4} size={32}>Scaled so the noise keeps the same height</Label>
      <Label x={W - 110} y={70} at={from + 14} out={cue("reaches you, it's")} size={30} align="right" color={SLATE.ink}>Not to scale</Label>
      <Label x={BX} y={170} at={cue("noise") - 4} size={44} color={SLATE.muted}>Background noise</Label>
      <Text x={W - BX} y={84} at={cue("The pattern is") - 2} size={96} align="right">{n.toLocaleString("en-US")}</Text>
      <Label x={W - BX} y={192} at={cue("The pattern is") - 2} size={38} align="right">{n === 1 ? "repeat added up" : "repeats added up"}</Label>
    </>
  );
};
