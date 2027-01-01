import React from "react";
import { AbsoluteFill, Chip, clamp01, cueX, Flame, Gas, Glow, hit, Hole, in2, LG, Man, mix, out3, Pic, type Pit, pitPath, POSE, poly, ramp, random, Rocks, Shot, Sky, springAt, Sun, T, useF, H, W } from "./all";
import { len } from "./film";
const { c, e } = cueX("story");
const P: Pit = { g: 900, x0: 170, x1: 910, d: 330 };
/** Paper edge and page tint, so every picture of the legend looks like a page of an old book. */
const Page: React.FC = () => <Pic><path fillRule="evenodd" d={`M 0 0 H ${W} V ${H} H 0 Z M 34 40 Q 540 26 1046 40 Q 1058 960 1046 1884 Q 540 1896 34 1884 Q 22 960 34 40 Z`} fill="#F1DDB4" /><path d="M 34 40 Q 540 26 1046 40 Q 1058 960 1046 1884 Q 540 1896 34 1884 Q 22 960 34 40 Z" fill="none" stroke="#8A5A2C" strokeWidth={6} /><rect width={W} height={H} fill="#E8B768" opacity={0.1} /></Pic>;
const Derrick: React.FC<{ h?: number; spin: number }> = ({ h = 450, spin }) => { const x = (u: number) => mix(120, 26, u); return (
  <g strokeLinecap="round" fill="none">
    {[["#4A2C1C", 24], ["#C2492A", 14]].map(([col, w]) => <g key={col as string} stroke={col as string} strokeWidth={w as number}><path d={`M -120 0 L -26 ${-h} H 26 L 120 0`} />{[0, 1, 2, 3, 4].map((i) => { const u = i / 5, v = (i + 1) / 5; return <path key={i} d={`M ${-x(u)} ${-h * u} L ${x(v)} ${-h * v} H ${-x(v)} L ${x(u)} ${-h * u}`} strokeWidth={(w as number) * 0.62} />; })}</g>)}
    <rect x={-46} y={-h - 42} width={92} height={44} rx={8} fill="#E8B23A" stroke="#4A2C1C" strokeWidth={8} /><path d={`M 0 ${-h} V -60`} stroke="#4A2C1C" strokeWidth={8} /><rect x={-22} y={-h * 0.5 + Math.sin(spin / 9) * 50} width={44} height={62} rx={8} fill="#E8B23A" stroke="#4A2C1C" strokeWidth={8} />
    <rect x={-160} y={-26} width={320} height={34} rx={6} fill="#8A5A3A" stroke="#4A2C1C" strokeWidth={8} /><rect x={-34} y={-60 - 4} width={68} height={38} rx={6} fill="#5F6B78" stroke="#4A2C1C" strokeWidth={7} />
  </g>); };
const Truck: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => <g transform={`translate(${x} ${y}) rotate(${r})`} stroke="#33261C" strokeWidth={7}><rect x={-110} y={-92} width={130} height={66} rx={8} fill="#6D7F4C" /><path d="M 24 -26 V -106 H 72 L 100 -66 H 116 V -26 Z" fill="#7F9458" /><path d="M 40 -92 H 66 L 82 -66 H 40 Z" fill="#CFE7EE" />{[-74, -20, 76].map((w) => <g key={w}><circle cx={w} cy={-18} r={22} fill="#33261C" /><circle cx={w} cy={-18} r={8} fill="#C9BFA8" stroke="none" /></g>)}</g>;
const Tent: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => <g transform={`translate(${x} ${y}) skewX(${k})`} stroke="#4A2C1C" strokeWidth={7} strokeLinejoin="round"><path d="M -90 0 L 0 -120 L 90 0 Z" fill="#EADFC2" /><path d="M -22 0 L 0 -120 L 22 0 Z" fill="#7A4B2C" /></g>;

/** All of the legend in one stage: drill, collapse, gas, fire. */
const Stage: React.FC<{ f: number }> = ({ f }) => {
  const drill = ramp(f, c("in nineteen") + 4, e("gas"), (t) => t), fall0 = c("ground") + 2, gone = c("rig"), t = f - fall0, crack = ramp(f, e("gas") - 8, fall0 + 4), dig = c("swallows") - 2;
  const lit = c("on fire") + 2, fire = f < lit ? 0 : 0.25 + 0.75 * springAt(f, lit, 11, 130), sh = 13 * (hit(f, fall0, 12) + hit(f, dig, 14) + 0.7 * hit(f, lit, 8)), drop = t > 0, sink = ramp(f, dig - 6, gone + 8, in2);
  const cam = 1 + 0.05 * ramp(f, 40, 130) + 0.03 * ramp(f, lit, lit + 60), gas = ramp(f, c("gas pours") - 6, c("gas pours") + 14) * (1 - ramp(f, lit, lit + 14)), blow = ramp(f, c("gas pours"), c("gas pours") + 20) * Math.sin(f / 2) * 8;
  const blocks = Array.from({ length: 15 }, (_, i) => ({ x: P.x0 + 30 + (i % 5) * 170 - (i > 9 ? 40 : 0), y: P.g + 50 + Math.floor(i / 5) * 105, d: random(`bd${i}`) * 12, r: (random(`br${i}`) - 0.5) * 5 }));
  return (
    <Pic><g transform={`translate(${540 + Math.sin(f * 2.3) * sh} ${900 + Math.cos(f * 2.9) * sh}) scale(${cam}) translate(-540 -900)`}>
      <Sky id="stk" c={["#7FC4CF", "#BFE0CF", "#FBE6B4"]} h={920} /><Sun x={880} y={500} r={66} f={f} />
      <path d="M -60 860 Q 160 760 380 830 T 760 800 T 1180 840 V 960 H -60 Z" fill="#E3B26A" /><path d="M -60 890 Q 260 830 560 880 T 1180 870 V 960 H -60 Z" fill="#D59C54" />
      {lit < f ? <Glow id="stg" x={540} y={900} rx={680} ry={520} o={0.55} /> : null}
      <Rocks g={P.g} id="strk" />
      {/* the gas cave */}
      {!drop || f < dig + 26 ? <g opacity={1 - ramp(f, dig + 6, dig + 26)}><path d={`M 190 1330 C 210 1230 400 1190 560 1206 C 760 1196 900 1250 890 1340 C 900 1440 720 1476 540 1466 C 330 1474 180 1430 190 1330 Z`} fill="#241A33" stroke="#1C0E18" strokeWidth={12} /><Gas f={f} n={34} s="cv" a={(i) => [230 + random(`cx${i}`) * 620, 1290 + random(`cy${i}`) * 130]} b={(i) => [260 + random(`cz${i}`) * 560, 1270 + random(`cw${i}`) * 140]} r={17} o={0.75} /></g> : null}
      {/* open pit */}
      {drop ? <><Hole p={{ ...P, d: P.d * ramp(f, fall0, dig + 12, out3) + 4 }} f={f} fire={fire} id="sth" back={["#C28D5A", "#7C4630", "#3B2128"]} n={22}>
        <g transform={`translate(${520 + sink * 40} ${P.g + sink * 470}) rotate(${mix(ramp(f, fall0, dig) * 13, 64, sink)})`} opacity={1 - ramp(f, lit, lit + 12)}><Derrick spin={0} /></g></Hole>
        {blocks.map((b, i) => { const q = Math.max(0, t - b.d), y = b.y + q * q * 0.95; return y > P.g + P.d + 60 ? null : <g key={i} transform={`translate(${b.x} ${y}) rotate(${b.r * q})`}><path d="M -84 -48 L 78 -52 L 86 44 L -76 52 Z" fill={["#D9A566", "#B9713F", "#8E4A2E"][Math.floor(i / 5)]} stroke="#4A2417" strokeWidth={7} strokeLinejoin="round" /></g>; })}
        <path d={poly(pitPath(P), false)} fill="none" stroke="#2A1014" strokeWidth={6} opacity={ramp(f, dig, dig + 10)} /></> : null}
      {/* drill string */}
      {!drop ? <><rect x={531} y={P.g} width={18} height={mix(20, 1225 - P.g, drill)} fill="#5F6B78" stroke="#22252E" strokeWidth={4} />{Array.from({ length: 12 }, (_, i) => { const y = P.g + ((i * 40 + f * 5) % 480); return y < P.g + mix(20, 320, drill) ? <path key={i} d={`M 531 ${y} l 18 14`} stroke="#E9EEF3" strokeWidth={5} /> : null; })}<path d={`M 512 ${P.g + mix(16, 318, drill)} h 56 l -14 34 l -14 14 l -14 -14 Z`} fill="#E8B23A" stroke="#22252E" strokeWidth={6} />
        {crack > 0 ? <path d="M 540 1200 L 500 1120 L 540 1050 L 470 980 L 500 905 M 540 1200 L 640 1130 L 620 1040 L 700 970 L 690 905 M 500 1120 L 380 1090 L 330 990 L 300 905" stroke="#1C0E18" strokeWidth={13} fill="none" pathLength={1} strokeDasharray={`${crack} 2`} strokeLinejoin="round" /> : null}
        <g transform={`translate(540 ${P.g})`}><Derrick spin={f} /></g></> : null}
      {gas > 0 ? <g opacity={gas}><Gas f={f} n={60} s="up" a={(i) => [240 + random(`ua${i}`) * 600, P.g + P.d - 30]} b={(i) => [100 + random(`ub${i}`) * 880, 120 + random(`uc${i}`) * 260]} r={30} o={0.7} sp={34} c="#D4F7EC" /></g> : null}
      <Tent x={50} y={P.g + 4} k={blow} /><Truck x={985} y={P.g + 4} r={blow * 0.3} />
      {f < dig ? <><Man x={210} y={P.g + 2} h={190} p={drop ? POSE.up : POSE.point} flip={drop} hat="#D8432B" jacket="#3E7C8C" t={f} /><Man x={860} y={P.g + 2} h={186} p={drop ? POSE.up : POSE.stand} flip hat="#E8B23A" jacket="#7A5BA0" t={f + 20} /></> : <Man x={122} y={P.g + 2} h={186} p={f < lit ? POSE.point : POSE.up} hat="#D8432B" jacket="#3E7C8C" t={f} />}
      {/* the flare that lights it */}
      {f > c("so they") && f < lit + 2 ? (() => { const u = clamp01((f - c("so they")) / (lit - c("so they"))), x = mix(150, 540, u), y = P.g - 170 - Math.sin(Math.PI * u) * 330 + u * 330; return <g>{[1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={x - i * 16} cy={y + i * 9 * (u - 0.4) * 3} r={20 - i * 2.4} fill="#FF7A1A" opacity={0.6 - i * 0.08} />)}<circle cx={x} cy={y} r={26} fill="#FFF1A8" stroke="#E33E0C" strokeWidth={8} /></g>; })() : null}
      {f >= lit && f < lit + 16 ? <circle cx={540} cy={1080} r={(f - lit) * 62} fill="none" stroke="#FFE28A" strokeWidth={60 * (1 - (f - lit) / 16)} /> : null}
    </g></Pic>
  );
};
const Leaf: React.FC<{ k: number; big: string; small: string }> = ({ k, big, small }) => <div style={{ position: "absolute", left: 250, top: 150, width: 580, height: 500, borderRadius: 26, background: "#FFFDF4", boxShadow: "0 18px 40px rgba(60,20,0,0.4)", border: "7px solid #4A2417", boxSizing: "border-box", transformOrigin: "20% 0%", transform: `translate(${k * -500}px, ${-k * 260 + k * k * 1100}px) rotate(${-k * 70}deg)`, opacity: k > 0.92 ? 0 : 1, overflow: "hidden" }}><div style={{ height: 118, background: "#C2371F" }} /><div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 72, color: "#fff", letterSpacing: "0.12em" }}>{small}</div><div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 250, lineHeight: 1.1, color: "#33201A", fontVariantNumeric: "tabular-nums" }}>{big}</div></div>;
const Calendar: React.FC<{ f: number }> = ({ f }) => {
  const a = c("and expect"), s = springAt(f, a - 2, 15, 160), few = c("few"), t1 = c("burn out"), t2 = c("in a"), steps = [t1, t2, few, few + 8], fast = few + 12;
  let i = steps.filter((q) => f >= q).length, wk = i + 1, k = 0; const last = i ? steps[i - 1] : -99; k = clamp01((f - last) / 8);
  if (f >= fast) { const q = f - fast; wk = Math.min(1000, Math.round(5 + 995 * ramp(q, 0, e("weeks") - fast + 12, in2))); k = (q % 3) / 3; }
  return <div data-qa="stamp" style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - s) * -760}px)` }}><Leaf k={0} big={wk.toLocaleString("en-US")} small="WEEK" />{k < 1 && f >= t1 ? <div data-qa="stamp" style={{ position: "absolute", inset: 0 }}><Leaf k={k} big={f >= fast ? "" : String(wk - 1)} small="WEEK" /></div> : null}<Pic>{[380, 700].map((x) => <g key={x}><rect x={x - 14} y={112} width={28} height={78} rx={14} fill="#8C97A3" stroke="#33201A" strokeWidth={6} /></g>)}</Pic></div>;
};
const Cover: React.FC<{ f: number }> = ({ f }) => {
  const o = ramp(f, c("goes") - 3, c("this") + 8, in2);
  return <AbsoluteFill style={{ transform: `perspective(2600px) rotateY(${-100 * o}deg)`, transformOrigin: "0% 50%", opacity: o >= 0.99 ? 0 : 1 }}>
    <Pic><defs><LG id="cov" c={["#8E2B1E", "#6A1B1A", "#481018"]} /></defs><rect width={W} height={H} fill="url(#cov)" />
      {[[44, 10], [78, 5]].map(([q, w]) => <rect key={q} x={q} y={q} width={W - 2 * q} height={H - 2 * q} rx={30} fill="none" stroke="#E9B94E" strokeWidth={w} />)}
      {[[150, 150, 0], [930, 150, 90], [930, 1770, 180], [150, 1770, 270]].map(([x, y, r]) => <path key={r} transform={`translate(${x} ${y}) rotate(${r})`} d="M -40 120 Q -40 -40 120 -40 M -10 90 Q -10 -10 90 -10 M 20 20 l 60 60" stroke="#E9B94E" strokeWidth={9} fill="none" strokeLinecap="round" />)}
      <Glow id="cg" x={540} y={1010} rx={430} o={0.6 + 0.1 * Math.sin(f / 4)} /><ellipse cx={540} cy={1130} rx={330} ry={104} fill="#2A0A10" stroke="#E9B94E" strokeWidth={14} />{[-230, -150, -70, 10, 90, 170, 235].map((x, i) => <Flame key={x} x={540 + x} y={1150 + (i % 2) * 26} h={[190, 300, 400, 470, 380, 280, 170][i]} f={f} s={`cv${i}`} />)}
      <rect width={26} height={H} fill="#000" opacity={0.3} />
    </Pic>
    <T x={540} y={330} size={104} color="#FFE3A0" edge="#3A0A0E">THE FAMOUS</T><T x={540} y={480} size={190} color="#FFE3A0" edge="#3A0A0E">STORY</T>
  </AbsoluteFill>;
};
export const Story: React.FC = () => {
  const f = useF(), y = c("in nineteen");
  return <AbsoluteFill><Shot a={0} b={len("story") + 30}>{() => <><Stage f={f} /><Page />
    <T x={540} y={215} size={220} at={e("seventy-one") - 14} out={c("the ground") - 6} color="#FFFFFF" edge="#6A2A12">1971</T>
    <Chip x={540} y={245} text="GAS LEAK" at={c("pours")} out={c("so they") + 4} size={104} bg="#1F6E66" />
    {f >= c("and expect") - 3 ? <Calendar f={f} /> : null}{f < y + 14 ? <Cover f={f} /> : null}</>}</Shot></AbsoluteFill>;
};
