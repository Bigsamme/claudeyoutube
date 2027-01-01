import React from "react";
import { AbsoluteFill } from "remotion";
import { Chip, cueX, Dim, edge, Esb, Foam, Glow, in2, mix, Mountain, out3, Pic, PXM, ramp, SeaFront, Shot, shakeT, Sky, springAt, T, useF, WL } from "./kit";
import { len } from "./film";

export const Hook: React.FC = () => {
  const f = useF(), { c, e } = cueX("hook"), end = e("feet"), a = c("a wave");
  const lv = 0.5 + 0.1 * ramp(f, 0, a, (t) => t) + 0.4 * ramp(f, a, end, out3), ft = Math.round((1720 * lv) / 10) * 10;
  const z = mix(1.12, 1, ramp(f, 0, end));
  return <AbsoluteFill style={{ background: "#24407A" }}>
    <Pic><g transform={`${shakeT(f, 0, 12, 40)} translate(540 1000) scale(${z}) translate(-540 -1000)`}><Mountain f={f + 20} lv={lv} max={lv} id="hk" />
      <Dim a={[930, WL]} b={[930, edge(600, lv)]} t={ramp(f, a, a + 8)} c="#FFD25E" w={12} bar={40} /></g></Pic>
    <T x={540} y={190} size={136} at={-99} out={a - 5} edge="#0B2A44">LITUYA BAY</T><T x={540} y={318} size={84} at={-99} out={a - 5} color="#FFD25E" edge="#0B2A44">ALASKA</T>
    <T x={540} y={205} size={210} at={a} color="#FFD25E" edge="#0B2A44">{`${ft.toLocaleString("en-US")} ft`}</T>
    <Chip x={540} y={352} text="524 meters" at={end - 4} size={58} />
  </AbsoluteFill>;
};

const Bunk: React.FC<{ x: number; y: number; w: number; hair: string; c: string; f: number; k: number }> = ({ x, y, w, hair, c, f, k }) => { const b = 5 * Math.sin(f / 13 + k); return <g transform={`translate(${x} ${y})`}><rect x={-10} y={0} width={w + 20} height={26} rx={8} fill="#7A4B2C" stroke="#3A2A22" strokeWidth={5} /><rect x={0} y={-26} width={w} height={30} rx={12} fill="#EFE6D2" /><rect x={4} y={-58} width={74} height={38} rx={16} fill="#FFFFFF" /><circle cx={56} cy={-60} r={29} fill="#E2A37C" /><path d="M28 -66Q30 -96 62 -90Q88 -84 82 -64Q58 -78 28 -66Z" fill={hair} /><path d="M58 -56q7 5 13 0" stroke="#3A2A22" strokeWidth={4} fill="none" strokeLinecap="round" /><path d={`M82 -20Q84 ${-66 - b} 140 ${-68 - b}Q${w * 0.7} ${-60 - b} ${w - 4} -40Q${w + 2} -20 ${w - 2} -4H84Z`} fill={c} stroke="#23304A" strokeWidth={5} /></g>; };
const Asleep: React.FC<{ f: number }> = ({ f }) => { const r = 1.3 * Math.sin(f / 15); return <Pic><Sky id="asl" c={["#1D3468", "#4A6EA8", "#C9A9B8", "#F7B98A"]} h={1050} />
  <path d="M-60 900L120 560L250 700L420 470L600 760L760 620L940 480L1180 860V1100H-60Z" fill="#46638F" /><path d="M420 470L350 590L410 560L440 620L500 590ZM940 480L860 580L930 560L960 620L1030 590ZM120 560L70 660L122 620L170 640Z" fill="#DCE8F6" /><path d="M-60 1010Q200 900 520 980T1180 930V1100H-60Z" fill="#17404A" />
  <SeaFront f={f} y={1040} id="ass" c={["#5C86AE", "#1E4C78", "#0A2747"]} amp={7} /><Glow id="asg" x={540} y={1160} r={620} ry={330} o={0.5} />
  <g transform={`translate(520 1110) rotate(${r}) scale(0.9)`} strokeLinejoin="round"><path d="M-150 -240V-700M-150 -260L-330 -640M-150 -260L-10 -660" stroke="#3A2A22" strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M-150 -690L470 -220M-150 -690L-440 -160" stroke="#3A2A22" strokeWidth={4} /><circle cx={-150} cy={-706} r={17} fill="#FFE9A0" /><Glow id="asm" x={-150} y={-706} r={120} o={0.8} />
    <path d="M-80 -440H200L228 -170H-80Z" fill="#F7F3EA" stroke="#23304A" strokeWidth={11} /><path d="M-110 -476H232L216 -430H-104Z" fill="#1F5FA0" stroke="#23304A" strokeWidth={11} />{[-54, 40, 130].map((x) => <rect key={x} x={x} y={-400} width={66} height={92} rx={9} fill="#FFD76A" stroke="#23304A" strokeWidth={9} />)}
    <path d="M-490 -170L270 -186Q420 -200 530 -270Q500 40 400 250H-400Q-480 170 -490 -170Z" fill="#FBF8F1" stroke="#23304A" strokeWidth={13} /><path d="M-488 -140Q40 -110 512 -206L502 -150Q40 -50 -486 -84Z" fill="#1F5FA0" /><path d="M-470 100Q-450 210 -400 250H400Q440 160 462 90Q0 150 -470 100Z" fill="#B23A2A" />
    <rect x={-400} y={-60} width={740} height={250} rx={36} fill="#8A5530" stroke="#23304A" strokeWidth={12} /><rect x={-386} y={-46} width={712} height={222} rx={28} fill="#F0B25E" /><path d="M-386 40H326M-386 -4H326M-386 84H326M-386 128H326" stroke="#D08C3C" strokeWidth={5} />
    <g transform="translate(-30 -46)"><path d="M0 0V26" stroke="#3A2A22" strokeWidth={6} /><circle cy={38} r={15} fill="#FFF7C2" stroke="#3A2A22" strokeWidth={5} /></g><Glow id="asi" x={-30} y={0} r={200} c="#FFF3B0" o={0.8} />
    <Bunk x={-360} y={136} w={300} hair="#4A2C1C" c="#2F6F8F" f={f} k={0} /><Bunk x={44} y={136} w={230} hair="#8A5A2C" c="#D8532C" f={f} k={2} /></g>
  <path d={"M-60 1300" + Array.from({ length: 28 }, (_, i) => `L${-60 + i * 45} ${1300 + 8 * Math.sin(i + f / 8)}`).join("") + "L1200 2000H-60Z"} fill="#123A60" opacity={0.93} /><path d={Array.from({ length: 22 }, (_, i) => `M${(i * 197) % 1080} ${1345 + i * 22}q40 -12 80 0`).join("")} stroke="#8FB8D6" strokeOpacity={0.4} strokeWidth={6} fill="none" strokeLinecap="round" transform={`translate(${14 * Math.sin(f / 16)} 0)`} />
</Pic>; };

export const Size: React.FC = () => {
  const f = useF(), { c } = cueX("size"), drop = springAt(f, c("higher") - 6, 16, 130), tore = c("it tore"), dad = c("and a father"), dr = ramp(f, tore - 1, c("bare") + 4, in2), b = c("empire");
  return <AbsoluteFill>
    <Shot a={0} b={dad + 8}>{() => <><Pic><g transform={`translate(540 1000) scale(${mix(1, 1.06, ramp(f, tore, dad, (t) => t))}) translate(-540 -1000)`}><Mountain f={f + 223} lv={mix(1, 0.0, dr)} max={1} id="sz" rising={f < tore - 1} />
      {f < tore + 10 ? <g transform={`translate(${250 - 520 * ramp(f, tore - 3, tore + 9, in2)} ${mix(-300, WL + 8, drop)})`}><g opacity={0.35} transform="translate(16 0)"><path d="M-130 0L-100 -180L-60 -240L-60 -600L0 -880L60 -600V0Z" fill="#0B2A44" /></g><Esb H={443 * PXM} />{f > c("higher") + 2 ? <Foam p={[[-150, 0, 34], [-90, 10, 44], [-20, 14, 48], [60, 12, 44], [130, 4, 36]]} f={f} /> : null}</g> : null}
      {f < tore - 4 && f > b ? <><path d={`M250 ${WL - 443 * PXM}H470`} stroke="#0B2A44" strokeWidth={16} strokeLinecap="round" strokeDasharray="4 26" /><path d={`M250 ${WL - 443 * PXM}H470`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeDasharray="4 26" /></> : null}</g></Pic>
      <Dimmed f={f} at={3} out={tore - 5} />
      <Chip x={540} y={1395} text="EMPIRE STATE BUILDING" at={b - 2} out={tore - 5} size={58} bg="#7A3A14" /><Chip x={250} y={530} text="1,454 ft" at={c("building")} out={tore - 5} size={56} />
      <T x={540} y={205} size={128} at={c("bare")} edge="#4A2412">BARE ROCK</T></>}</Shot>
    <Shot a={dad - 3} b={len("size") + 20} enter="down" n={10}>{(q) => <><AbsoluteFill style={{ transform: `scale(${mix(1, 1.12, ramp(q, dad, len("size"), (t) => t))})`, transformOrigin: "50% 60%" }}><Asleep f={q} /></AbsoluteFill><Chip x={250} y={250} text="FATHER" at={c("father") - 1} size={76} bg="#1F5FA0" /><Chip x={720} y={250} text="SON, AGE 7" at={c("seven-year-old")} size={76} bg="#B23A2A" /></>}</Shot>
  </AbsoluteFill>;
};
const Dimmed: React.FC<{ f: number; at: number; out: number }> = ({ at, out }) => <T x={650} y={330} size={120} at={at} out={out} color="#FFD25E" edge="#0B2A44">1,720 ft</T>;
