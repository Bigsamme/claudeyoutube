import React from "react";
import { AbsoluteFill } from "remotion";
import { BADGER, BayMap, Boat, Chip, cueX, EDRIE, Glow, hit, mix, Pic, Pin, ramp, SeaFront, Shot, Sky, SUNMORE, T, TAU, useF, type Pt } from "./kit";
import { len } from "./film";

/** brass ship's clock. min: minutes after 12 */
export const Clock: React.FC<{ x: number; y: number; r: number; min: number }> = ({ x, y, r, min }) => <g transform={`translate(${x} ${y})`}><circle r={r * 1.14} fill="#8A5A1E" /><circle r={r * 1.08} fill="#E3B04B" /><circle r={r * 0.92} fill="#FFF9EA" stroke="#5A3A12" strokeWidth={r * 0.04} />
  {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M0 ${-r * 0.82}V${-r * (i % 3 ? 0.72 : 0.62)}`} stroke="#2B2230" strokeWidth={r * (i % 3 ? 0.035 : 0.07)} strokeLinecap="round" />)}
  <path transform={`rotate(${min / 2})`} d={`M0 ${r * 0.1}V${-r * 0.46}`} stroke="#2B2230" strokeWidth={r * 0.1} strokeLinecap="round" /><path transform={`rotate(${min * 6})`} d={`M0 ${r * 0.14}V${-r * 0.7}`} stroke="#2B2230" strokeWidth={r * 0.065} strokeLinecap="round" /><circle r={r * 0.09} fill="#C2371F" /></g>;

const Calm: React.FC<{ f: number; sh: number; at: number; ten: number }> = ({ f, sh, at, ten }) => {
  const j = (a: number, k: number) => (Math.sin(f * k) * a * sh).toFixed(1);
  return <Pic><g transform={`translate(${j(20, 2.4)} ${j(13, 3.1)}) rotate(${j(0.8, 2.1)} 540 900)`}><Sky id="cq" c={["#1B2F63", "#4C6BA6", "#D49BA8", "#FFC08A"]} h={1050} />
    <path d="M-80 960L90 560L210 720L400 420L560 700L740 520L930 380L1180 800V1150H-80Z" fill="#4A6390" /><path d="M400 420L322 556L382 520L414 600L470 540L496 588ZM930 380L838 456L880 446L920 520L968 470L1040 560ZM90 560L44 668L92 632L140 660Z" fill="#DCE8F6" />
    <path d="M-80 1010Q160 870 420 960T860 930T1180 960V1150H-80Z" fill="#1B4650" /><path d={Array.from({ length: 48 }, (_, i) => { const x = i * 25 - 40, y = 985 - 46 * Math.sin(i / 5) + 10 * Math.sin(i * 2.7); return `M${x} ${y - 62}l17 74h-34z`; }).join("")} fill="#0F323C" />
    {/* rocks shaken loose */}
    {sh > 0 ? Array.from({ length: 26 }, (_, i) => { const t = (f - at + i * 5) % 40, x = 60 + (i * 173) % 1000, y = 640 + (i * 67) % 160 + t * t * 0.28; return f - at < (i % 8) ? null : <path key={i} transform={`translate(${x + t * (i % 2 ? 3 : -3)} ${y}) rotate(${t * 14})`} d="M-14 -9L6 -15L16 3L3 14L-13 9Z" fill={i % 3 ? "#2A3A55" : "#7E93B4"} opacity={y > 1000 ? 0 : 1} />; }) : null}
    <SeaFront f={f * (1 + sh)} y={1060} id="cqs" c={["#6F90B4", "#23527E", "#0A2747"]} amp={8 + 22 * sh} />
    <Glow id="cqg" x={540} y={1220} r={470} ry={190} c="#FFC56B" o={0.5} />
    <Boat x={540} y={1240 + 6 * Math.sin(f / 9)} s={2.15} rot={2 * Math.sin(f / 13) + 7 * sh * Math.sin(f / 2.1)} lit={1} />
    <path d={`M${900} 1130Q${960 + 10 * sh * Math.sin(f)} 1300 1010 1500`} stroke="#E3D3B0" strokeWidth={8} fill="none" strokeDasharray="14 8" />
    <path d={"M-60 1310" + Array.from({ length: 28 }, (_, i) => `L${-60 + i * 45} ${(1310 + (7 + 20 * sh) * Math.sin(i * 1.3 + f / 5)).toFixed(1)}`).join("") + "L1200 2000H-60Z"} fill="#123A60" opacity={0.94} />
    {sh > 0 ? [0, 1, 2].map((k) => { const r = ((f - at) * 11 + k * 150) % 450; return <ellipse key={k} cx={540} cy={1330} rx={240 + r} ry={26 + r * 0.16} fill="none" stroke="#CFEAF5" strokeWidth={9} opacity={0.7 * (1 - r / 450)} />; }) : null}
    <Clock x={250} y={330} r={130} min={ramp(f, ten - 10, at) * 15 + 600} /></g>
  </Pic>;
};
export const Quake: React.FC = () => {
  const f = useF(), { c, e } = cueX("quake"), three = c("three"), just = c("just after"), sk = c("everything"), flt = c("a huge fault"), rip = c("ripped");
  const z = mix(1.02, 1.5, ramp(f, three - 6, three + 16)), cy = mix(900, 1130, ramp(f, three - 6, three + 16));
  const cam = (k: number, y: number, x = 540) => `translate(540 830) scale(${k}) translate(${-x} ${-y})`;
  const sl = 62 * ramp(f, rip, rip + 9), q: Pt = [Math.sin(f * 2.3) * 15 * hit(f, rip, 16), Math.cos(f * 2.8) * 15 * hit(f, rip, 16)];
  return <AbsoluteFill style={{ background: "#1C4C80" }}>
    <Shot a={0} b={just + 10}>{() => <><Pic><g transform={cam(z, cy)}><BayMap f={f} id="qm" night={0.35} /><Pin p={EDRIE} f={f} at={three + 8} c="#FF6A1E" s={0.95} /><Pin p={BADGER} f={f} at={c("fishing")} c="#2F7FD0" s={0.95} /><Pin p={SUNMORE} f={f} at={c("boats")} c="#8A55C0" s={0.95} /></g></Pic>
      <T x={540} y={200} size={150} at={2} out={three - 4} edge="#0B2A44">JULY 9</T><T x={540} y={370} size={200} at={e("nineteen") - 6} out={three - 4} color="#FFD25E" edge="#0B2A44">1958</T>
      <T x={540} y={220} size={140} at={three + 2} edge="#0B2A44">3 BOATS</T><Chip x={540} y={1120} text="LITUYA BAY" at={6} out={three - 4} size={54} /></>}</Shot>
    <Shot a={just - 3} b={flt + 8} enter="up">{() => <><Calm f={f} sh={ramp(f, sk - 2, sk + 6)} at={sk} ten={just} /><T x={700} y={330} size={170} at={just + 3} color="#FFD25E" edge="#0B2A44">10:15</T></>}</Shot>
    <Shot a={flt - 3} b={len("quake") + 20} enter="zoom">{() => <><Pic><g transform={`translate(${q[0]} ${q[1]}) ${cam(mix(1.25, 1.42, ramp(f, flt, len("quake"))), 560)}`}><BayMap f={f} id="qf" night={0.35} crack={ramp(f, flt, rip + 2)} slip={sl} />
      {f > rip ? Array.from({ length: 30 }, (_, i) => { const t = f - rip, x = 150 + i * 27; return <circle key={i} cx={x + Math.sin(i * 4) * t * 2.4} cy={392 - t * (2 + (i % 5)) + t * t * 0.09} r={Math.max(0, 15 - t * 0.35 + (i % 4) * 3)} fill={i % 2 ? "#C9A27A" : "#8C6A54"} />; }) : null}</g>
      </Pic><Arrows f={f} at={rip} /><Chip x={540} y={215} text="FAIRWEATHER FAULT" at={c("fault") - 2} size={76} bg="#8E2412" /><T x={540} y={1330} size={120} at={rip + 2} color="#FFD25E" edge="#3A0F12">MAGNITUDE 7.8</T></>}</Shot>
  </AbsoluteFill>;
};
const Arrows: React.FC<{ f: number; at: number }> = ({ f, at }) => { const k = ramp(f, at, at + 9); return k <= 0 ? null : <Pic>{[[1, 430], [-1, 760]].map(([d, y]) => <g key={y} transform={`translate(${540 + d * (k * 90 - 60)} ${y}) scale(${d} 1)`}><path d="M-170 -34H60V-84L190 0L60 84V34H-170Z" fill="#FFF7E0" stroke="#3A0F12" strokeWidth={14} strokeLinejoin="round" /></g>)}</Pic>; };
void TAU;
