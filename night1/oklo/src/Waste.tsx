import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cue, cueEnd } from "./film";
import { Ball, Boulder, Burst, Core, Cross, Defs, Glow, INK, Layers, LG, Lens, Man, POSE, Pic, Shadow, Shot, T, clamp01, hit, in2, mix, out3, poly, ramp, random, springAt, type Pt } from "./kit";

const c = (p: string, n = 0) => cue("waste", p, n), e = (p: string, n = 0) => cueEnd("waste", p, n);
const K = { useful: c("useful"), waste: c("waste"), at: c("at oklo"), plut: c("plutonium"), hardly: c("hardly"), made: e("was made"), intwo: c("in two"), years: e("billion years"), withno: c("with no concrete"), conc: c("concrete"), steel: c("steel"), just: c("just rock"), now: c("now scientists"), learn: c("learn"), our: c("our own"), end: 493 };
const CALM = ["#C9B27A", "#9DB38A", "#D9C08C", "#7FA08C", "#C39A5E", "#8FAE8E", "#6E8E7C"];

const Drum: React.FC<{ x: number; y: number; s: number; col?: string; dk?: string }> = ({ x, y, s, col = "#F2BF27", dk = "#A87204" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-150 -400V0A150 34 0 0 0 150 0V-400Z" fill={col} /><path d="M60 -400H150V0A150 34 0 0 1 60 30Z" fill={dk} opacity={0.45} /><path d="M-120 -390V10" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={20} />{[-270, -130].map((q) => <path key={q} d={`M-154 ${q}A154 34 0 0 0 154 ${q}`} stroke={dk} strokeWidth={18} fill="none" />)}<ellipse cx={0} cy={-400} rx={150} ry={34} fill={dk} /><ellipse cx={0} cy={-404} rx={136} ry={27} fill={col} /></g>
);
const BarrelShot: React.FC<{ f: number }> = ({ f }) => {
  const lx = mix(1300, 790, ramp(f, K.useful - 10, K.useful + 10, out3)) + 20 * Math.sin(f / 13), ly = 640 + 14 * Math.cos(f / 11), sw = 5 * Math.sin(f / 9);
  return (
    <Pic><Defs /><defs><LG id="ws-b" c={["#DDEFD9", "#A9CFAE"]} /></defs><rect width={1080} height={1920} fill="url(#ws-b)" /><Layers y={-40} cols={["#BFD6AE", "#D6CFA0", "#A9C6A4"]} hs={[330, 260, 300]} seed="wb" />
      <path d="M90 1500V560Q540 60 990 560V1500Z" fill="#F2F0D6" /><path d="M90 1500V560Q540 60 990 560V1500" stroke="#7FA08C" strokeWidth={30} fill="none" />
      <path d="M540 330V420" stroke={INK} strokeWidth={10} /><path d="M450 480Q460 410 540 410T630 480Z" fill="#E8743B" /><path d="M470 486L300 1480H780L610 486Z" fill="#FFF6C0" opacity={0.6} />
      <path d="M-20 1470H1100V1960H-20Z" fill="#8FAE8E" /><path d="M-20 1470H1100" stroke="#6E8E7C" strokeWidth={12} /><Shadow x={420} y={1500} rx={330} ry={50} />
      <Drum x={420} y={1480} s={1.62} />
      <g transform="translate(420 1120)"><circle r={104} fill={INK} />{[0, 120, 240].map((a) => <path key={a} d="M-15 -26L-46 -80A92 92 0 0 1 46 -80L15 -26A30 30 0 0 0 -15 -26Z" fill="#F2BF27" transform={`rotate(${a})`} />)}<circle r={17} fill="#F2BF27" /></g>
      <g transform={`translate(640 850) rotate(${sw})`}><path d="M0 0Q30 40 20 90" stroke="#8A4A1C" strokeWidth={9} fill="none" /><path d="M-60 90L20 60L100 90V320H-60Z" fill="#FFFDF4" stroke="#8A4A1C" strokeWidth={9} strokeLinejoin="round" /><circle cx={20} cy={96} r={12} fill="#8A4A1C" />{[150, 190, 230].map((y, i) => <path key={y} d={`M-34 ${y}H${72 - i * 22}`} stroke="#7FA08C" strokeWidth={12} strokeLinecap="round" />)}<path d="M20 262l16 26l30 -44" stroke="#23A08F" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(-20 0)" /></g>
      {lx < 1250 ? <Lens id="ws-l" x={lx} y={ly} r={190} a={50} bg="#FFFBEA"><g transform={`translate(${lx} ${ly})`}>{Array.from({ length: 16 }, (_, i) => { const a = i * 2.4 + f / 50, q = 160 * Math.sqrt((i + 0.4) / 16); return <Ball key={i} x={Math.cos(a) * q} y={Math.sin(a) * q} r={30} k={(["pu", "gn", "vi", "tl"] as const)[i % 4]} />; })}</g></Lens> : null}
      {f >= K.waste ? <Burst x={lx} y={ly} f={f} at={K.waste} r={300} c="#FFFFFF" /> : null}
    </Pic>
  );
};

// ---- the dot that does not move, with the world going by above
const DOT: Pt = [540, 1110];
const Strip: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  const run = Math.max(0, f - K.intwo + 8) ** 1.25 * 26 * k, W4 = 1400;
  return <g>{[0, 1, 2, 3, 4, 5].map((n) => { const x = n * W4 - (run % (W4 * 4)), kind = n % 4; if (x > 1100 || x < -W4 - 20) return null; return (
    <g key={n} transform={`translate(${x} 0)`}>
      <rect x={0} y={-20} width={W4 + 4} height={620} fill={["#8FD3F2", "#D9ECF7", "#FFD9A0", "#A9E0F5"][kind]} />
      {kind === 0 ? <><path d="M0 560V420L160 330L300 400L520 260L760 420L1000 320L1200 420L1400 420V560Z" fill="#C9764A" /><path d="M0 560V480Q400 420 800 480T1400 480V560Z" fill="#A8553A" /></> : null}
      {kind === 1 ? <><path d="M0 560V380L180 250L320 330L480 180L700 340L900 220L1100 350L1400 300V560Z" fill="#FFFFFF" /><path d="M180 250L240 420L140 560M480 180L560 380L470 560M900 220L960 400L880 560" stroke="#9CCBE0" strokeWidth={12} fill="none" /><path d="M0 470Q700 420 1400 480V560H0Z" fill="#CFE6F2" /></> : null}
      {kind === 2 ? <><rect x={0} y={430} width={W4 + 4} height={160} fill="#2E9CC8" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${i * 200} ${460 + (i % 2) * 40}q50 -26 100 0t100 0`} stroke="#DFF6FF" strokeWidth={10} fill="none" />)}<path d="M500 440Q640 330 800 380T1080 440Z" fill="#D9B25E" /></> : null}
      {kind === 3 ? <><path d="M0 560V440Q700 380 1400 440V560Z" fill="#4F9446" />{Array.from({ length: 13 }, (_, i) => <g key={i} transform={`translate(${50 + i * 108} 470)`}><rect x={-8} y={-110} width={16} height={120} fill="#5A3A20" /><circle cy={-150} r={66} fill={i % 2 ? "#2F7A33" : "#4CA03E"} /><circle cx={-20} cy={-176} r={34} fill={i % 2 ? "#4CA03E" : "#74BF58"} /></g>)}</> : null}
    </g>); })}</g>;
};
const DotShot: React.FC<{ f: number }> = ({ f }) => {
  const s = springAt(f, K.plut - 8, 13, 170), mv = 26 * ramp(f, K.hardly, K.made), dm = ramp(f, K.hardly - 2, K.hardly + 12), pan = ramp(f, K.intwo - 4, K.intwo + 10), yr = Math.min(2, 2 * ramp(f, K.intwo, K.years - 6, (t) => t));
  return (
    <>
      <Pic><Defs /><g transform={`translate(0 ${mix(-420, 0, pan)})`}>{pan > 0 ? <Strip f={f} k={1} /> : null}</g>
        <Layers y={mix(-40, 540, pan)} cols={CALM} hs={pan > 0 ? [mix(420, 240, pan), 200, 210, 230, 220, 230, 700] : [420, 200, 210, 230, 220, 230, 700]} seed="ws" />
        <ellipse cx={DOT[0]} cy={DOT[1]} rx={390} ry={190} fill="#4E5E58" opacity={0.75} /><ellipse cx={DOT[0]} cy={DOT[1]} rx={390} ry={190} fill="none" stroke="#2F7D6B" strokeWidth={12} />
        {Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + 1) / 31); return <Ball key={i} x={DOT[0] + Math.cos(a) * q * 345} y={DOT[1] + Math.sin(a) * q * 150} r={17} k={i % 5 ? "u8" : "gn"} o={0.85} />; })}
        <circle cx={DOT[0]} cy={DOT[1]} r={94} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="20 15" opacity={dm} />
        <Glow x={DOT[0] + mv} y={DOT[1]} r={210 * s} o={0.75} warm /><Core x={DOT[0] + mv} y={DOT[1]} r={80 * s + 8 * hit(f, K.plut, 7)} k="pu" k2="ye" n={34} seed="pu" f={f} />
        {f < K.intwo ? <g opacity={dm}><path d={`M210 1380H870${Array.from({ length: 11 }, (_, i) => `M${210 + i * 66} ${1380 - (i % 5 ? 18 : 34)}V${1380 + (i % 5 ? 18 : 34)}`).join("")}`} stroke="#2F5B4C" strokeWidth={22} strokeLinecap="round" /><path d={`M210 1380H870${Array.from({ length: 11 }, (_, i) => `M${210 + i * 66} ${1380 - (i % 5 ? 18 : 34)}V${1380 + (i % 5 ? 18 : 34)}`).join("")}`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" /><path d={`M540 1380h${mv}`} stroke="#FF7A2E" strokeWidth={26} strokeLinecap="round" /><path d={`M${540 + mv} 1362l-26 -44h52Z`} fill="#FF7A2E" stroke="#FFFFFF" strokeWidth={5} /></g> : null}
      </Pic>
      {f < K.intwo ? <><T x={540} y={DOT[1] - 290} size={124} at={K.plut} edge="#8E2A00">PLUTONIUM</T><T x={540} y={1488} size={90} at={K.hardly} out={K.intwo - 7} edge="#2F5B4C">HARDLY MOVED</T></> : null}
      {pan > 0.6 ? <><T x={540} y={150} size={118} at={K.intwo} color="#FFFFFF" edge="#2F5B4C">{yr >= 1.98 ? "2 BILLION" : `${yr.toFixed(1)} BILLION`}</T><T x={540} y={272} size={92} at={K.intwo + 2} edge="#2F5B4C">YEARS</T></> : null}
    </>
  );
};

const NoNeed: React.FC<{ f: number }> = ({ f }) => {
  const a = Math.min(1, springAt(f, K.withno - 8, 16, 190)), b = Math.min(1, springAt(f, K.withno, 16, 190)), out = ramp(f, K.just - 4, K.just + 5, in2);
  return (
    <>
      <Pic><Defs /><defs><LG id="ws-n" c={["#E6F2DC", "#B9D8B4"]} /></defs><rect width={1080} height={1920} fill="url(#ws-n)" /><Layers y={1480} cols={["#9DB38A", "#C9B27A"]} hs={[160, 400]} seed="nn" /><rect x={-20} y={742} width={1120} height={46} fill="#7FA08C" /><rect x={-20} y={788} width={1120} height={20} fill="#5E7F6C" />
        <g transform={`translate(${-1200 * out} ${(1 - a) * -900})`}><Shadow x={540} y={744} rx={420} /><path d="M160 300L260 220H920V640L820 742H160Z" fill="#8B97A3" /><path d="M160 300H820V742H160Z" fill="#C3CBD2" /><path d="M160 300L260 220H920L820 300Z" fill="#E1E6EA" />{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={190 + 600 * random(`cc${i}`)} cy={330 + 380 * random(`cd${i}`)} r={5 + 9 * random(`ce${i}`)} fill={i % 2 ? "#98A3AD" : "#DDE3E8"} />)}{[300, 490, 680].map((x) => <path key={x} d={`M${x} 262V200`} stroke="#8A4A1C" strokeWidth={16} strokeLinecap="round" />)}</g>
        <g transform={`translate(${1200 * out} ${(1 - b) * -1700})`}><Shadow x={540} y={1496} rx={330} ry={44} /><Drum x={540} y={1480} s={1.2} col="#B9C6D2" dk="#5E7183" /></g>
        {out < 1 ? <g opacity={1 - out}><Cross x={530} y={480} r={230} f={f} at={K.conc - 3} w={66} n={5} /><Cross x={540} y={1210} r={225} f={f} at={K.steel - 3} w={66} n={5} /></g> : null}
      </Pic>
      <T x={540} y={126} size={92} at={K.conc} out={K.just - 2} edge="#3E4A56">CONCRETE</T><T x={540} y={880} size={84} at={K.steel} out={K.just - 2} edge="#3E4A56">STEEL</T>
    </>
  );
};
const JustRock: React.FC<{ f: number }> = ({ f }) => {
  const L = K.just + 6, p = clamp01((f - L + 9) / 9), sh = 16 * hit(f, L, 5) * Math.sin(f * 2.8);
  return (
    <>
      <Pic><Defs /><defs><LG id="ws-j" c={["#BDE4F2", "#F6F0D0"]} /></defs><rect width={1080} height={1920} fill="url(#ws-j)" /><path d="M-20 1300L240 1120L470 1240L760 1080L1100 1260V1960H-20Z" fill="#9DBF9E" /><g transform={`translate(0 ${sh})`}><Layers y={1390} cols={["#7FA08C", "#C39A5E", "#6E8E7C"]} hs={[180, 180, 400]} seed="jr" /><Shadow x={540} y={1420} rx={520} ry={56} o={p} />
        <Boulder x={540} y={mix(-700, 900, p * p)} s={480} ry={1.08} tone="brown" seed="big" />
        {f > L ? Array.from({ length: 18 }, (_, i) => { const q = f - L, d = i % 2 ? 1 : -1, v = 12 + 14 * random(`jd${i}`); return <circle key={i} cx={540 + d * (380 + v * q * Math.exp(-q / 26))} cy={1410 - 7 * q * random(`je${i}`)} r={(34 + 40 * random(`jf${i}`)) * (0.5 + q / 20)} fill="#EADFBE" opacity={Math.max(0, 0.85 - q / 30)} />; }) : null}</g>
      </Pic>
      <T x={540} y={200} size={150} at={K.just + 2} edge="#4E3626">JUST ROCK</T>
    </>
  );
};
const Ours: React.FC<{ f: number }> = ({ f }) => {
  const dig = ramp(f, K.now + 14, K.learn + 6), side = [0, 1, 2].map((i) => ramp(f, K.learn - 4 + i * 6, K.our - 6 + i * 3)), y0 = 500;
  return (
    <>
      <Pic><Defs /><rect width={1080} height={1920} fill="#A9DDF2" /><circle cx={540} cy={150} r={60} fill="#FFF1A8" />
        <Layers y={y0} cols={CALM} hs={[170, 200, 210, 210, 230, 220, 400]} seed="wo" />
        {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${30 + i * 88} ${y0 + 12})`}><rect x={-6} y={-60} width={12} height={64} fill="#5A3A20" /><circle cy={-86} r={42} fill={i % 2 ? "#2F7A33" : "#4CA03E"} /><circle cx={-12} cy={-102} r={22} fill="#74BF58" /></g>)}
        <Glow x={262} y={1130} r={330} o={0.55 + 0.1 * Math.sin(f / 6)} /><path d={poly(Array.from({ length: 16 }, (_, i): Pt => { const a = (i / 16) * Math.PI * 2, q = 0.86 + 0.24 * random(`ol${i}`); return [262 + Math.cos(a) * 185 * q, 1130 + Math.sin(a) * 120 * q]; }))} fill="#32454E" stroke="#2F97FF" strokeWidth={10} strokeLinejoin="round" />{Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 13); return <Ball key={i} x={262 + Math.cos(a) * q * 135} y={1130 + Math.sin(a) * q * 76} r={20} k={(["pu", "u8", "gn"] as const)[i % 3]} />; })}
        {/* our tunnel */}
        <rect x={690} y={y0 - 130} width={250} height={140} rx={10} fill="#FFFDF4" stroke={INK} strokeWidth={9} /><path d={`M670 ${y0 - 130}L815 ${y0 - 220}L960 ${y0 - 130}Z`} fill="#E8743B" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <rect x={775} y={y0} width={80} height={840 * dig} fill="#F6EFD8" stroke="#4E5E58" strokeWidth={10} />
        {[930, 1130, 1330].map((y, i) => side[i] > 0 && 500 + 840 * dig > y ? <g key={y}><rect x={815 - 200 * side[i]} y={y - 62} width={400 * side[i]} height={112} rx={24} fill="#F6EFD8" stroke="#4E5E58" strokeWidth={10} /><rect x={778} y={y - 57} width={74} height={102} fill="#F6EFD8" />{[-150, -80, 80, 150].map((q, k) => { const s = springAt(f, K.our - 18 + i * 4 + k * 2, 13, 220); return s > 0 && Math.abs(q) + 30 < 200 * side[i] ? <g key={q} transform={`translate(${815 + q} ${y + 40}) scale(${s})`}><rect x={-22} y={-76} width={44} height={74} rx={12} fill="#F2BF27" stroke="#A87204" strokeWidth={6} /><circle cx={0} cy={-39} r={10} fill={INK} /></g> : null; })}</g> : null)}
        <Man x={640} y={y0 + 8} h={170} t={f} flip hat="#FFC53A" p={POSE.point} />
      </Pic>
      <T x={262} y={890} size={100} at={K.now} edge="#0B3FA8">OKLO</T><T x={604} y={800} size={92} at={K.our - 4} edge="#A8340A">OURS</T>
    </>
  );
};

export const Waste: React.FC = () => {
  useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shot a={0} b={K.at + 6}>{(f) => <BarrelShot f={f} />}</Shot>
      <Shot a={K.at - 5} b={K.withno + 6} enter="up">{(f) => <DotShot f={f} />}</Shot>
      <Shot a={K.withno - 1} b={K.just + 6} enter="left">{(f) => <NoNeed f={f} />}</Shot>
      <Shot a={K.just - 2} b={K.now + 6} enter="fade" n={5}>{(f) => <JustRock f={f} />}</Shot>
      <Shot a={K.now - 5} b={K.end + 9} enter="up">{(f) => <Ours f={f} />}</Shot>
    </AbsoluteFill>
  );
};
