import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, Chip, clamp01, cueX, Dim, edge, Foam, Glow, in2, LG, Man, mix, Mountain, out3, Pic, poly, POSE, type Pt, ramp, random, Shot, smooth, Spray, springAt, T, useF, WL } from "./kit";
import { len } from "./film";
const R = (s: string) => random(s);
/** Glass tank with the bay in cross-section: launcher and ramp left, water in the middle, steep far shore right. Scale 1.31 px per real metre: 122 m deep water, line at 524 m. */
const FL = 1340, SF = 1180, LN = 494;
const RAMP: Pt[] = [[190, 690], [505, FL]], FAR = (y: number) => mix(640, 985, (FL - y) / (FL - LN)); // x of the far shore at height y
const Tank: React.FC<{ f: number; go: number; hitF: number; air: number; up: number; hot?: boolean }> = ({ f, go, hitF, air, up }) => {
  const s = clamp01((f - go) / (hitF - go)), run = s * s * 0.72 + ramp(f, hitF, hitF + 40, out3) * 0.42, push = ramp(f, hitF, hitF + 30, out3), pt = (u: number): Pt => [mix(RAMP[0][0], RAMP[1][0], u), mix(RAMP[0][1], RAMP[1][1], u)];
  const surfX0 = mix(RAMP[0][0], RAMP[1][0], (SF - RAMP[0][1]) / (FL - RAMP[0][1]));
  const hump = push * 74 * (1 - 0.4 * up), top: Pt[] = Array.from({ length: 21 }, (_, i) => { const x = mix(surfX0, FAR(SF), i / 20), u = i / 20; return [x, SF - hump * Math.sin(Math.PI * clamp01((u - 0.2) / 0.8)) * 1.3 - (f > hitF ? 5 * Math.sin(i + f / 3) : 3 * Math.sin(i * 1.2 + f / 8)) + air * 0]; });
  const yTop = mix(SF - 10, LN, up);
  return <g><defs><LG id="tkw" c={["#7FD6EE", "#2F9CCB", "#1B6FA6"]} /><LG id="tkr" c={["#B9A58E", "#8C7666"]} /></defs>
    <rect x={60} y={400} width={960} height={FL - 370} rx={18} fill="#FFFFFF" opacity={0.45} />
    <path d={`M60 690H190L505 ${FL}V${FL + 30}H60Z`} fill="url(#tkr)" /><path d={`M640 ${FL}L${FAR(LN - 80)} ${LN - 80}H1020V${FL + 30}H640Z`} fill="url(#tkr)" /><rect x={60} y={FL} width={960} height={34} fill="#7A6658" />
    {/* model trees on the far shore */}
    {Array.from({ length: 11 }, (_, i) => { const y = LN - 66 + i * 60, gone = up > 0 && y > yTop && y > LN; return gone ? null : <path key={i} transform={`translate(${FAR(y) + 5} ${y})`} d="M4 -46l17 44h-34z" fill="#2F7A55" stroke="#174A36" strokeWidth={3} />; })}
    {up > 0.02 ? <><path d={poly([[FAR(SF + 60), SF + 60], [FAR(yTop), yTop], [FAR(yTop) - 14, yTop - 14], [FAR(mix(SF, yTop, 0.6)) - 24, mix(SF, yTop, 0.6)], [FAR(mix(SF, yTop, 0.25)) - 52, mix(SF, yTop, 0.25)], [FAR(SF) - 130, SF - 50], [FAR(SF) - 190, SF + 60]])} fill="#5CC0E2" /><path d={poly([[FAR(SF), SF], [FAR(yTop + 20), yTop + 20], [FAR(mix(SF, yTop, 0.5)) - 24, mix(SF, yTop, 0.5)], [FAR(SF) - 90, SF]])} fill="#D7F3FB" /><Foam f={f} p={Array.from({ length: 24 }, (_, i) => { const u = i / 23, y = mix(SF - 20, yTop, u); return [FAR(y) - 12 - 60 * (1 - u) * R(`uf${i}`), y, 12 + 18 * R(`ug${i}`)] as [number, number, number]; })} /><Spray f={f} n={34} s="tks" from={() => [FAR(yTop) - 10, yTop]} vx={5} vy={9} r={6} life={26} /></> : null}
    <path d={poly([...top, [640, FL], [505, FL]])} fill="url(#tkw)" opacity={0.93} /><path d={poly(top, false)} stroke="#F2FCFF" strokeWidth={8} fill="none" strokeLinejoin="round" />
    {/* air pocket torn open behind the rock */}
    {air > 0.02 ? (() => { const a = air, p: Pt[] = [[surfX0 - 6, SF - 26], [surfX0 + 60 * a, SF - 34 * a - 6], [surfX0 + 128 * a, SF - 4], [surfX0 + 150 * a, SF + 52 * a], [surfX0 + 128 * a, SF + 104 * a], [surfX0 + 70 * a, SF + 118 * a], [surfX0 + 36 * a, SF + 66 * a]]; return <g><Glow id="tka" x={surfX0 + 70} y={SF + 40} r={190 * a} c="#FFD25E" o={0.75} /><path d={smooth(p, true)} fill="#FFF1C4" stroke="#FF9A2E" strokeWidth={8} /><path d={smooth(p.map(([x, y]) => [mix(surfX0 + 76, x, 0.62), mix(SF + 36, y, 0.62)] as Pt), true)} fill="#FFFFFF" opacity={0.75} /></g>; })() : null}
    {Array.from({ length: 46 }, (_, i) => { const lag = R(`ql${i}`) * 0.24, u = Math.max(0.02, Math.min(0.985 - R(`qe${i}`) * 0.1, run - lag + 0.24 * (s === 0 ? R(`q0${i}`) : 1) * (s === 0 ? 1 : 0.5))), [x, y] = pt(u), h = 10 + 62 * R(`qh${i}`), r = 12 + 15 * R(`qr${i}`); return <path key={i} transform={`translate(${x + h * 0.9} ${y - h * 0.45}) rotate(${i * 50 + run * 500}) scale(${r / 12})`} d="M-12 -6L-2 -13L11 -7L12 5L1 12L-11 7Z" fill={["#6E7389", "#4A4E67", "#D08C52"][i % 3]} stroke="#20243A" strokeWidth={2.5} />; })}
    {f > hitF ? <><Spray f={f} n={40} s="tkh" from={(u) => [surfX0 + u * 110, SF - 20]} vx={7} vy={12} r={8} life={28} o={1 - ramp(f, hitF + 50, hitF + 90)} /></> : null}
    {/* launcher */}
    <g transform={`rotate(64 190 640)`}><rect x={30} y={570} width={150} height={92} rx={12} fill="#D8432B" stroke="#23304A" strokeWidth={8} /><rect x={170 + 70 * ramp(f, go - 2, go + 5) * (1 - ramp(f, go + 14, go + 40))} y={582} width={22} height={68} rx={6} fill="#E9EEF3" stroke="#23304A" strokeWidth={6} /><path d="M50 594H150M50 616H150M50 638H150" stroke="#8E2412" strokeWidth={7} /></g>
    <rect x={60} y={400} width={960} height={FL - 366} rx={18} fill="none" stroke="#5F88A6" strokeWidth={13} /><path d="M92 440V900M120 440V640" stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" opacity={0.8} />
    <path d={`M700 ${LN}H1010`} stroke="#E3281E" strokeWidth={11} strokeDasharray="30 16" />
  </g>;
};
export const Lab: React.FC = () => {
  const f = useF(), { c, e } = cueX("lab"), how = c("how could"), so = c("so researchers"), fire = c("fired"), hitF = c("hit"), thr = c("rock and air"), up = ramp(f, c("threw"), e("way") + 2, out3), air = ramp(f, c("punched") - 3, c("giant") + 6, out3), L = len("lab");
  // camera over the tank: whole lab, launcher, close on the water, back out
  const K: [number, number, number, number][] = [[so, 0.74, 440, 960], [fire - 8, 0.8, 470, 960], [fire + 10, 1.25, 440, 950], [hitF - 2, 1.45, 440, 1080], [c("punched") + 4, 2.0, 470, 1190], [thr - 2, 2.1, 480, 1190], [c("together") + 4, 1.04, 540, 900], [L, 1.12, 580, 880]];
  let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++; const [a, b] = [K[i], K[i + 1]], u = ramp(f, a[0], b[0]), [z, x, y] = [1, 2, 3].map((q) => mix(a[q], b[q], u));
  const st = springAt(f, c("didn't") - 3, 13, 190);
  return <AbsoluteFill style={{ background: "#DDEBF2" }}>
    <Shot a={0} b={how + 6}>{() => <Pic><defs><LG id="dk" c={["#8A5A3A", "#6B4029"]} /></defs><rect width={1080} height={1920} fill="url(#dk)" />{[180, 520, 900, 1280, 1640].map((q) => <path key={q} d={`M0 ${q}Q540 ${q + 30} 1080 ${q - 10}`} stroke="#54301D" strokeWidth={9} fill="none" />)}
      <g transform={`translate(540 860) rotate(${mix(-5, -2, ramp(f, 0, how))}) scale(${mix(1, 1.07, ramp(f, 0, how))})`}><rect x={-420} y={-610} width={860} height={1250} rx={14} fill="#2A160C" opacity={0.4} /><rect x={-440} y={-640} width={860} height={1250} rx={14} fill="#FFF8E6" />{Array.from({ length: 14 }, (_, k) => <path key={k} d={`M-400 ${-560 + k * 84}H380`} stroke="#A9CBE0" strokeWidth={4} />)}<path d="M-350 -640V610" stroke="#E58A7A" strokeWidth={5} />
        <g fill="none" stroke="#2B3A55" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round"><path d="M-300 380L-120 40L-30 120L110 -330L210 -130L370 380Z" fill="#E4ECDD" /><path d="M-320 380Q-280 350 -240 380T-160 380T-80 380T0 380T80 380T160 380T240 380T320 380T390 380" stroke="#2F7FB0" strokeWidth={13} />{[[-190, 260], [-120, 180], [-40, 250], [250, 230], [300, 330], [200, 320]].map(([p, q]) => <path key={p} d={`M${p} ${q}l-22 44h44zM${p} ${q + 44}v16`} strokeWidth={7} />)}</g>
        <path d="M-60 -210H330" stroke="#E3281E" strokeWidth={13} strokeLinecap="round" strokeDasharray="34 24" /><path d="M-210 360V-190M-250 -140L-210 -200L-170 -140" stroke="#E3281E" strokeWidth={13} fill="none" strokeLinecap="round" />
        <g transform="translate(300 520) rotate(38)"><rect x={-24} y={-260} width={48} height={260} rx={8} fill="#FFC22E" stroke="#2B2230" strokeWidth={6} /><path d="M-24 0L0 60L24 0Z" fill="#F2D3A4" stroke="#2B2230" strokeWidth={6} /></g></g></Pic>}</Shot>
    {f < how + 3 ? <><T x={420} y={510} size={118} at={2} color="#E3281E" edge="#FFF8E6" rot={-3}>1,720 ft?</T><div style={{ position: "absolute", left: 540, top: 1160, transform: `translate(-50%,-50%) rotate(-11deg) scale(${mix(2.2, 1, st)})`, opacity: Math.min(1, st * 2), border: "13px solid #B3200F", borderRadius: 22, padding: "10px 44px", fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 132, color: "#B3200F", background: "#FFF1DC", letterSpacing: "0.04em" }}>DOUBTED</div></> : null}
    <Shot a={how - 4} b={so + 8} enter="left">{() => { const w = 100 * 0.3048 * ((WL - 430) / 524); return <><Pic><Mountain f={f} lv={0} max={0} id="lbm" /><path d={`M-60 ${WL + 30}H90Q200 ${WL + 20} 250 ${WL - w * 0.7}Q270 ${WL - w * 1.15} 220 ${WL - w * 1.05}Q330 ${WL - w * 1.4} 370 ${WL - w * 0.5}Q400 ${WL} 500 ${WL + 8}Q200 ${WL + 26} -60 ${WL + 30}Z`} fill="#D7F3FB" stroke="#2F7FB0" strokeWidth={5} transform={`translate(${-120 + 200 * ramp(f, how - 4, so)} 0)`} />
      <path d={`M260 ${edge(600, 1)}H960`} stroke="#0B2A44" strokeWidth={22} strokeLinecap="round" /><path d={`M260 ${edge(600, 1)}H960`} stroke="#FFD25E" strokeWidth={11} strokeLinecap="round" /><Arrow a={[610, WL - 60]} b={[610, edge(600, 1) + 20]} w={74} t={ramp(f, c("climb") - 4, c("high") + 4)} c="#FF7A1E" edge="#0B2A44" /></Pic>
      <T x={540} y={300} size={170} at={how} color="#FFD25E" edge="#0B2A44">1,720 ft</T><Chip x={265} y={1330} text="100 ft WAVE" at={c("water")} size={54} /><T x={820} y={960} size={190} at={c("that") - 2} edge="#0B2A44">17×</T></>; }}</Shot>
    <Shot a={so - 3} b={L + 20} enter="up">{() => <><Pic><defs><LG id="lbw" c={["#C7DDE8", "#EAF4F8", "#D5E6EE"]} /><LG id="lbt" c={["#A97B52", "#7A5232"]} /></defs><rect width={1080} height={1920} fill="url(#lbw)" />
      <g transform={`translate(540 860) scale(${z}) translate(${-x} ${-y})`}>
        {[-560, -160, 240, 640, 1040, 1440].map((q) => <path key={q} d={`M${q} -400V1500`} stroke="#B5CEDB" strokeWidth={6} />)}{[-140, 260].map((q) => <path key={q} d={`M-900 ${q}H2000`} stroke="#B5CEDB" strokeWidth={6} />)}
        <g transform="translate(-140 110)"><rect width={360} height={230} rx={12} fill="#FFFFFF" stroke="#7FA0B4" strokeWidth={9} /><path d="M30 180Q90 180 120 60T190 150T260 120T330 130" stroke="#E3281E" strokeWidth={9} fill="none" /></g><g transform="translate(560 60)">{[0, 1, 2].map((k) => <g key={k}><rect x={k * 150} y={0} width={110} height={230} rx={8} fill={["#2F6FB4", "#E8A51E", "#3E8C6A"][k]} stroke="#23304A" strokeWidth={8} /><rect x={k * 150 + 22} y={36} width={66} height={40} fill="#FFF8E6" /></g>)}<path d="M-30 236H480" stroke="#7A5232" strokeWidth={20} /></g>
        <rect x={-900} y={FL + 34} width={3000} height={1900} fill="url(#lbt)" /><rect x={-900} y={FL + 34} width={3000} height={22} fill="#C79A6C" />
        <Man x={-120} y={FL + 60} h={760} p={f > fire - 8 ? POSE.point : POSE.stand} coat glasses jacket="#F4F8FA" t={f} />
        <Tank f={f} go={fire - 2} hitF={hitF} air={air * (1 - 0.55 * up)} up={up} />
        <Dim a={[905, SF]} b={[905, LN]} t={up > 0.9 ? 0 : 0} />
      </g></Pic>
      <Chip x={540} y={200} text="SCALE MODEL 1 : 675" at={c("rebuilt")} out={fire - 2} size={70} bg="#1F5FA0" />
      <T x={540} y={215} size={150} at={c("air")} out={thr + 6} color="#C2560A" edge="#FFFFFF">AIR POCKET</T>
      <T x={450} y={215} size={170} at={c("all the way") + 4} color="#C21A10" edge="#FFFFFF">1,720 ft</T><Chip x={450} y={350} text="SAME HEIGHT" at={c("way") + 3} size={64} bg="#8E2412" /></>}</Shot>
  </AbsoluteFill>;
};
void in2;
