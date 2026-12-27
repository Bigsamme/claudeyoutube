import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Person } from "../../../../templates/remotion/Person";
import { sans } from "../../../../templates/remotion/fonts";
import { cue, cueEnd } from "../film";
import { AfricaMap, PIN } from "./AfricaMap";
import { Big, Bottle, Bubbles, Cam, camAt, Chip, Cliff, clamp01, curve, DAY, Full, lerpC, mix, P2, poly, ramp, random, rnd, Section, springAt, toScreen, Tree, wallX } from "./common";

const c = (p: string) => cue("lake", p), e = (p: string) => cueEnd("lake", p);
export const LAKE_END: [number, number, number] = [1.08, 540, 900];
export const GAS_END = 800, GAS_RED = "#F0705A";

/** The hills and the round lake from the air, before the ground opens. */
const Aerial: React.FC<{ f: number }> = ({ f }) => {
  const shore = (k: number): P2[] => new Array(24).fill(0).map((_, i) => { const a = (i / 24) * Math.PI * 2, r = 1 + 0.05 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5); return [540 + Math.cos(a) * 418 * r * k, 760 + Math.sin(a) * 196 * r * k]; });
  return (
    <g>
      <defs>
        <linearGradient id="aeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6FB24C" /><stop offset="0.5" stopColor="#4F9A3A" /><stop offset="1" stopColor="#2F7030" /></linearGradient>
        <linearGradient id="aew" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8EDCF0" /><stop offset="0.5" stopColor="#2F9ACB" /><stop offset="1" stopColor="#125C96" /></linearGradient>
      </defs>
      <path d="M -300 520 C 60 420 240 500 540 470 C 840 440 1000 430 1400 520 L 1400 2300 L -300 2300 Z" fill="url(#aeg)" />
      {new Array(16).fill(0).map((_, i) => { const y = 1010 + i * 62, a = 40 + 30 * random(`ae${i}`); return <path key={i} d={`M -300 ${y} C 100 ${y - a} 300 ${y + a} 560 ${y} C 800 ${y - a} 1000 ${y + a * 0.6} 1400 ${y - 20}`} stroke={i % 2 ? "#A9D164" : "#235F2A"} strokeOpacity={0.28} strokeWidth={16 + 12 * random(`aw${i}`)} fill="none" />; })}
      <path d={curve(shore(1.16), true)} fill="#3C7F33" /><path d={curve(shore(1.075), true)} fill="#B5532E" /><path d={curve(shore(1.03), true)} fill="#E0A06A" />
      <path d={curve(shore(1), true)} fill="url(#aew)" />
      {new Array(18).fill(0).map((_, i) => { const y = 610 + i * 17, w = 70 + 120 * random(`al${i}`), x = 540 + rnd(`ax${i}`) * 250 + Math.sin(f * 0.07 + i) * 24; return <rect key={i} x={x - w / 2} y={y} width={w} height={5} rx={2.5} fill="#fff" opacity={0.4} />; })}
      {new Array(26).fill(0).map((_, i) => { const a = (i / 26) * Math.PI * 2 + 0.1, r = 1.2 + 0.32 * random(`at${i}`), x = 540 + Math.cos(a) * 418 * r, y = 760 + Math.sin(a) * 205 * r; return { x, y, i }; }).sort((p, q) => p.y - q.y).map(({ x, y, i }) => <Tree key={i} x={x} y={y} s={0.55 + (y - 500) / 900} sway={Math.sin(f * 0.06 + i) * 1.5} />)}
      {new Array(12).fill(0).map((_, i) => <Tree key={`f${i}`} x={40 + ((i * 397) % 1040)} y={1150 + i * 66} s={1.15 + i * 0.09} sway={Math.sin(f * 0.06 + i) * 1.2} />)}
    </g>
  );
};

const Can: React.FC<{ f: number; pop: number; x: number; y: number }> = ({ f, pop, x, y }) => {
  const o = springAt(f, pop, 12, 220), sp = f - pop;
  return (
    <g transform={`translate(${x + (f < pop ? Math.sin(f * 2.2) * 4 : 0)} ${y})`}>
      <defs><linearGradient id="can" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#7A1220" /><stop offset="0.2" stopColor="#F0445A" /><stop offset="0.42" stopColor="#D3223B" /><stop offset="0.8" stopColor="#B0162C" /><stop offset="1" stopColor="#5E0B18" /></linearGradient><linearGradient id="canm" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#8C97A3" /><stop offset="0.25" stopColor="#F6FAFD" /><stop offset="0.6" stopColor="#B9C4CF" /><stop offset="1" stopColor="#6B7682" /></linearGradient></defs>
      <ellipse cx={20} cy={4} rx={200} ry={30} fill="#000" opacity={0.3} />
      {sp >= 0 ? new Array(46).fill(0).map((_, i) => { const t = ((sp + i * 1.7) % 26) / 26, a = rnd(`ca${i}`) * 0.75; return sp > i * 0.25 ? <circle key={i} cx={-20 + Math.sin(a) * 420 * t} cy={-640 - 420 * t * (0.6 + 0.6 * random(`cv${i}`)) + 420 * t * t} r={(7 + 13 * random(`cr${i}`)) * (1 - 0.5 * t)} fill="#fff" stroke="#E9B8C0" strokeWidth={2} opacity={1 - t * 0.7} /> : null; }) : null}
      <path d="M -160 -590 Q -160 -634 -128 -650 L 128 -650 Q 160 -634 160 -590 L 160 -46 Q 160 -14 128 0 Q 0 22 -128 0 Q -160 -14 -160 -46 Z" fill="url(#can)" />
      <path d="M -160 -590 Q -160 -634 -128 -650 L 128 -650 Q 160 -634 160 -590 Q 0 -556 -160 -590 Z" fill="url(#canm)" /><path d="M -160 -46 Q 0 -10 160 -46 Q 160 -14 128 0 Q 0 22 -128 0 Q -160 -14 -160 -46 Z" fill="url(#canm)" />
      <ellipse cx={0} cy={-650} rx={128} ry={24} fill="#D8E0E8" stroke="#7C8792" strokeWidth={5} />
      <ellipse cx={-14} cy={-645} rx={44 * o} ry={11 * o} fill="#2A0A10" />
      <g transform={`translate(18 -654) rotate(${-46 * o} -20 0)`}><rect x={-34} y={-9} width={74} height={16} rx={8} fill="#9CA8B4" stroke="#66727E" strokeWidth={4} /></g>
      <path d="M -160 -250 Q 0 -190 160 -330 L 160 -200 Q 0 -80 -160 -140 Z" fill="#fff" opacity={0.92} />
      <text x={0} y={-350} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={92} fill="#fff" letterSpacing="-2">SODA</text>
      <Bubbles n={14} seed="cb" y0={-40} y1={-560} path={(_, k) => k * 130} r={[6, 14]} rise={0.02} t={f} opacity={0.75} />
      <rect x={-134} y={-560} width={24} height={480} rx={12} fill="#fff" opacity={0.35} />
      {sp >= 0 ? <g>{[[-60, -662, 34], [-20, -674, 42], [26, -664, 32], [-86, -648, 22]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r * Math.min(1, sp / 8)} fill="#fff" stroke="#F3C9CF" strokeWidth={4} />)}</g> : null}
    </g>
  );
};

export const Lake: React.FC = () => {
  const f = useCurrentFrame();
  const open = [c("it sits") - 5, c("it sits") + 9], split = c("crater");
  const deep = c("and deep"), co2 = c("carbon dioxide"), leaks = c("leaks up"), wat = c("into the water"), soda = c("it's the same");
  const weight = c("the weight"), trap = c("trapped"), cap = c("cap on"), years = c("and for years"), end = 543;
  const cam = camAt(f, [[0, 1.12, 540, 960], [split, 1.12, 540, 960], [split + 28, 1, 540, 960], [deep, 1, 540, 980], [deep + 24, 1.12, 540, 1980], [co2 + 14, 1.12, 540, 1900], [wat + 4, 1.12, 540, 1180], [soda - 4, 1.12, 540, 1130], [soda + 16, 0.98, 540, 1010], [weight, 0.98, 540, 1010], [weight + 14, 0.98, 575, 985], [years, 0.98, 575, 985], [years + 24, ...LAKE_END], [end, ...LAKE_END]]);
  const milk = ramp(f, wat - 4, wat + 14), press = springAt(f, trap - 3, 14, 140), grow = ramp(f, years + 4, end - 8, (t) => t);
  const gasTop = f < years ? mix(mix(1178, 1060, milk), 1100, press) : mix(1100, GAS_END, grow);
  const gasColor = lerpC("#F4F3C9", GAS_RED, grow);
  const s1 = springAt(f, split - 2, 20, 60), circ = ramp(f, open[0], open[1], (t) => t * t) * 1500;
  const crack: P2[] = [[540, 560], [520, 700], [566, 820], [512, 960], [560, 1100], [520, 1260], [572, 1420], [530, 1600], [556, 1800], [540, 2300]];
  const slab = (i: number) => { const ys = [612, 760, 905, 1050], y0 = ys[i], y1 = ys[i + 1] - 10, [a, b] = wallX(y0), [p, q] = wallX(y1); return { d: poly([[a, y0], [b, y0], [q, y1], [p, y1]]), y: (y0 + y1) / 2 }; };
  const canS = springAt(f, soda + 1, 16, 120), canOut = ramp(f, weight - 6, weight + 6, (t) => t * t), lens = springAt(f, c("same gas") - 2, 14, 160) * (1 - canOut);
  const bS = springAt(f, c("just like") - 4, 16, 130), bOut = ramp(f, years - 4, years + 10, (t) => t * t), capDrop = 1 - springAt(f, cap - 5, 14, 230);
  const [lx, ly] = toScreen(cam, 420, 1140), yr = Math.min(1986, 1960 + Math.floor(26.99 * ramp(f, years, e("builds up") - 14, (t) => t))), flip = clamp01((26.99 * ramp(f, years, e("builds up") - 14, (t) => t)) % 1);
  return (
    <AbsoluteFill style={{ background: "#1F7FB4" }}>
      {f < open[1] ? <AfricaMap f={f} zoom={[6, 48]} pin={c("nyos")} lit={c("cameroon")} /> : null}
      <Chip x={540} y={330} text="LAKE NYOS" at={c("nyos") - 2} out={open[0] + 3} size={104} bg="#0C3C66" />
      <Chip x={540} y={1010} text="CAMEROON" at={c("cameroon") - 1} out={open[0] + 3} size={64} bg="#FFFFFF" fg="#8A2A0C" />
      {f >= open[0] ? (
        <Full>
          <defs><clipPath id="lkopen"><circle cx={PIN[0]} cy={PIN[1] - 40} r={circ + 40} /></clipPath>
            <clipPath id="lkL"><path d={`M -400 -700 L 540 -700 L ${crack.map((p) => p.join(" ")).join(" L ")} L -400 2400 Z`} /></clipPath><clipPath id="lkR"><path d={`M 1500 -700 L 540 -700 L ${crack.map((p) => p.join(" ")).join(" L ")} L 1500 2400 Z`} /></clipPath></defs>
          <g clipPath={f < open[1] ? "url(#lkopen)" : undefined}>
            <Cam c={cam}>
              <Section id="lk" look={DAY} t={f} gasTop={gasTop} gasColor={gasColor} milk={milk} heat={0.7 + 0.3 * Math.sin(f * 0.08) * 0.4}
                under={f > deep ? <><Bubbles n={34} seed="pipe" y0={2200} y1={1150} path={(p, k) => 540 + k * mix(80, 130, p)} r={[7, 17]} rise={0.011} t={f} opacity={ramp(f, co2 - 12, co2 + 6)} color="#F7FBE0" /></> : null}
                water={<>
                  {f > leaks ? <Bubbles n={30} seed="wt" y0={1180} y1={gasTop - 10} path={(p, k) => 540 + k * 180} r={[5, 12]} rise={0.016} t={f} opacity={milk} color="#FFFFFF" /> : null}
                  {f >= weight && f < years + 20 ? [2, 1, 0].map((i) => { const s = springAt(f, c("weight") + (2 - i) * 7, 15, 150), q = slab(i), o = 1 - ramp(f, years, years + 14); return s > 0 ? <g key={i} opacity={o} transform={`translate(0 ${-(1 - s) * 620 + (gasTop > 1060 && i === 2 ? (gasTop - 1060) * 0.6 : 0)})`}><path d={q.d} fill="#0B4C8C" fillOpacity={0.55 + i * 0.1} stroke="#BFEBFA" strokeWidth={7} strokeLinejoin="round" />{[-1, 0, 1].map((k) => <path key={k} transform={`translate(${520 + k * (200 - i * 26)} ${q.y + 6 * Math.sin(f * 0.35 - i)})`} d="M -15 -46 H 15 V 4 H 40 L 0 48 L -40 4 H -15 Z" fill="#fff" opacity={0.95} />)}</g> : null; }) : null}
                </>}
                over={<><Cliff look={DAY} t={f} />{f > split - 6 && f < soda + 20 ? <Person x={64} y={492} h={96} pose="lookdown" t={f} /> : null}</>}
              />
              {s1 < 0.995 ? [-1, 1].map((d) => <g key={d} clipPath={undefined} transform={`translate(${d * s1 * 900} ${s1 * 90}) rotate(${d * s1 * 7} 540 1400)`}><g clipPath={`url(#lk${d < 0 ? "L" : "R"})`}><Aerial f={f} /></g>{f > split - 6 ? <path d={poly(crack, false)} stroke="#4A2016" strokeWidth={8 + 30 * Math.min(1, s1 * 5)} fill="none" strokeLinejoin="round" /> : null}</g>) : null}
              {f > split && f < split + 34 ? new Array(26).fill(0).map((_, i) => { const t = (f - split) / 34; return <circle key={i} cx={540 + rnd(`du${i}`) * (120 + 760 * t)} cy={700 + random(`dv${i}`) * 1000 - 60 * t} r={(20 + 50 * random(`dr${i}`)) * (0.5 + t)} fill="#D9A878" opacity={0.6 * (1 - t)} />; }) : null}
            </Cam>
            {canS > 0 && canOut < 1 ? <g transform={`translate(0 ${(1 - canS) * 1000 + canOut * 1100})`}><Can f={f} pop={c("soda") + 2} x={760} y={1535} /></g> : null}
            {lens > 0.01 ? <g>
              <path d={`M ${lx} ${ly} L 262 1250 M 650 1210 L 262 1250`} stroke="#fff" strokeWidth={9} strokeDasharray="4 20" strokeLinecap="round" opacity={lens} />
              <circle cx={lx} cy={ly} r={34} fill="none" stroke="#fff" strokeWidth={8} opacity={lens} />
              <g transform={`translate(262 1260) scale(${lens})`}><circle r={192} fill="#fff" /><circle r={176} fill="#1D86BE" /><clipPath id="lens"><circle r={176} /></clipPath><g clipPath="url(#lens)"><Bubbles n={26} seed="ln" y0={200} y1={-200} path={(_, k) => k * 165} r={[14, 34]} rise={0.016} t={f} /></g></g>
            </g> : null}
            {bS > 0 && bOut < 1 ? <g transform={`translate(${(1 - bS) * 520 + bOut * 560} 0)`}><Bottle id="bt" x={846} y={1540} s={0.86} t={f} cap={capDrop * 420} capRot={capDrop * 50} showCap={f > cap - 6} fizz={0.32} level={20} />
              {f > cap + 1 && f < cap + 14 ? [-1, 1].map((d) => <path key={d} d={`M ${846 + d * 80} 862 l ${d * 50} -26 M ${846 + d * 80} 892 l ${d * 60} 0`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={1 - (f - cap) / 14} />) : null}</g> : null}
          </g>
        </Full>
      ) : null}
      <Chip x={540} y={1330} text="OLD VOLCANO" at={c("volcano") - 1} out={deep + 4} size={62} bg="#3A1712" fg="#FFD9A0" />
      <Big x={540} y={mix(820, 640, ramp(f, leaks, wat + 10))} text="CO₂" at={co2} out={soda - 6} size={200} edge="#3A1712" />
      {lens > 0.6 ? <Big x={262} y={1200} text="CO₂" at={c("same gas") + 2} out={weight - 8} size={120} edge="#0C3C66" /> : null}
      {f > years - 2 ? (
        <div style={{ position: "absolute", left: 330, top: 190, width: 420, height: 300, scale: `${springAt(f, years - 2, 15, 170)}` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "#fff", boxShadow: "0 18px 50px rgba(0,0,0,.4)", overflow: "hidden" }}><div style={{ height: 74, background: "#D8412F" }} /></div>
          {[90, 310].map((x) => <div key={x} style={{ position: "absolute", left: x, top: -24, width: 22, height: 60, borderRadius: 11, background: "#3A4552" }} />)}
          <div style={{ position: "absolute", left: 0, right: 0, top: 104, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 158, lineHeight: 1, letterSpacing: "-0.03em", color: "#1B2430", fontVariantNumeric: "tabular-nums" }}>{yr}</div>
          {yr < 1986 ? <div style={{ position: "absolute", left: 0, right: 0, top: 74, height: 226 * (1 - flip) * 0.45, background: "linear-gradient(#fff,#DCE3EA)", borderBottom: "3px solid #B9C4CF" }} /> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
