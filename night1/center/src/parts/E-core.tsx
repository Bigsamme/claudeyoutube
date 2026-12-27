import React, { useMemo } from "react";
import { random, Sequence, useCurrentFrame } from "remotion";
import { CaptionShade, Plate } from "../../../../templates/remotion/Film";
import { clamp01, hit, mix, ramp, rnd, springAt, TAU } from "../../../../templates/remotion/math";
import { cue, cueEnd } from "../film";
import { Arrow, blend, Car, Chip, fmt, hasPlate, H, IronBall, Iris, Melt, Moon, Pic, rad, serif, Stars, T, W } from "./E-kit";

const CREAM = "#FFF6DC", INK = "#1B2438";
const Flakes: React.FC<{ f: number; n?: number; r: number; o?: number }> = ({ f, n = 70, r, o = 1 }) => (
  <g opacity={o}>{new Array(n).fill(0).map((_, i) => {
    const p = (f / (70 + 40 * random(`fs${i}`)) + random(`fp${i}`)) % 1, a = random(`fa${i}`) * TAU + 0.5 * p, d = mix(r + 620, r + 4, p ** 0.8), z = 8 + 15 * random(`fz${i}`);
    return <g key={i} transform={`translate(${960 + d * Math.cos(a)} ${470 + d * Math.sin(a)}) rotate(${f * 3 * rnd(`fr${i}`) + i * 40})`} opacity={clamp01(p * 6)}><path d={`M 0 ${-z} L ${z * 0.45} 0 L 0 ${z} L ${-z * 0.45} 0 Z`} fill="#FFFFFF" stroke="#FFE4A0" strokeWidth={2} /><path d={`M 0 ${-z} L ${z * 0.45} 0 L 0 ${z} Z`} fill="#FFD27A" /></g>;
  })}</g>
);

export const Inner: React.FC = () => {
  const f = useCurrentFrame(), real = hasPlate("ironball"), km = mix(4600, 5150, ramp(f, 0, cueEnd("inner", "kilometers"), (t) => t));
  const r = mix(120, 330, ramp(f, 0, 140)), part = ramp(f, 0, 96), sur = cue("inner", "surprise"), s = springAt(f, 6, 15, 130);
  return (
    <>
      {real ? <Plate name="ironball" offset={0} /> : <Pic><Melt f={f} id="in" /><IronBall cx={960} cy={470} r={r} t={f} id="inb" /><rect width={W} height={H} fill="#F0801F" opacity={0.45 * (1 - ramp(f, 0, 110))} /></Pic>}
      <Pic>
        <defs><linearGradient id="cur"><stop offset="0" stopColor="#8E2A08" /><stop offset="0.6" stopColor="#E8701A" /><stop offset="1" stopColor="#FFD67A" /></linearGradient></defs>
        {[-1, 1].map((d) => <g key={d} transform={`translate(960 0) scale(${d} 1) translate(${-260 - 900 * part} 0)`} opacity={0.92}>{[0, 1, 2].map((i) => <path key={i} d={`M -1100 -20 H ${120 - i * 90} ${new Array(6).fill(0).map((_, k) => `q ${60 * Math.sin(f / 10 + k * 1.4 + i)} 92 0 184`).join(" ")} H -1100 Z`} fill="url(#cur)" opacity={0.35 + 0.25 * i} />)}</g>)}
        {[0, 1, 2].map((i) => { const p = clamp01((f - sur - i * 9) / 34); return p > 0 && p < 1 ? <circle key={i} cx={960} cy={470} r={335 + 420 * p} fill="none" stroke="#FFFFFF" strokeWidth={14 * (1 - p)} opacity={0.8 * (1 - p)} /> : null; })}
        <g transform={`translate(${-60 * (1 - s)} 0)`} opacity={s}><rect x={115} y={122} width={580} height={176} rx={30} fill="#3A0F03" opacity={0.86} /><T x={405} y={252} size={136} fill={CREAM} font={serif}>{`${fmt(km)} km`}</T></g>
      </Pic>
      <CaptionShade strength={0.35} color="60,15,0" />
    </>
  );
};

// ---------------- 1936 ----------------
const Desk: React.FC = () => {
  const g = useMemo(() => new Array(34).fill(0).map((_, i) => `M -20 ${i * 34} q 480 ${26 * rnd(`dg${i}`)} 960 0 t 980 ${20 * rnd(`dh${i}`)}`), []);
  return (
    <g>
      <defs><linearGradient id="dsk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8A5427" /><stop offset="0.5" stopColor="#6E3D1A" /><stop offset="1" stopColor="#3C1E0C" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#dsk)" />{g.map((d, i) => <path key={i} d={d} fill="none" stroke={i % 3 ? "#3C1E0C" : "#B57A42"} strokeWidth={2 + 5 * random(`dw${i}`)} opacity={0.3} />)}{[270, 610, 930].map((y) => <rect key={y} y={y} width={W} height={5} fill="#2A1306" opacity={0.6} />)}
    </g>
  );
};
const Lamp: React.FC = () => (
  <g>
    <defs><linearGradient id="lmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F6B45" /><stop offset="0.35" stopColor="#4FC98A" /><stop offset="1" stopColor="#0C3F28" /></linearGradient><linearGradient id="lmb"><stop offset="0" stopColor="#7A5312" /><stop offset="0.4" stopColor="#FFE39A" /><stop offset="1" stopColor="#7A5312" /></linearGradient></defs>
    <ellipse cx={300} cy={560} rx={150} ry={34} fill="#1A0A02" opacity={0.5} /><ellipse cx={290} cy={545} rx={130} ry={32} fill="url(#lmb)" /><rect x={278} y={210} width={24} height={330} fill="url(#lmb)" />
    <path d="M 150 246 h 290 l 14 24 h -318 z" fill="#FFF6C8" /><path d="M 196 110 h 198 q 30 0 44 34 l 40 96 q 8 22 -20 22 H 132 q -28 0 -20 -22 l 40 -96 q 14 -34 44 -34 z" fill="url(#lmg)" /><path d="M 190 128 h 170 q -80 14 -120 100 h -92 q 14 -90 42 -100 z" fill="#CFFFE4" opacity={0.3} /><circle cx={290} cy={100} r={16} fill="url(#lmb)" /><path d="M 402 262 v 62" stroke="#FFE39A" strokeWidth={4} /><circle cx={402} cy={330} r={8} fill="#FFE39A" />
  </g>
);
const PenHand: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o} strokeLinecap="round" fill="none">
    <path d="M 30 40 Q 200 190 420 460" stroke="#1A0A02" strokeWidth={130} opacity={0.22} transform="translate(-14 26)" />
    <path d="M 180 150 Q 300 280 470 520" stroke="#3E5C7A" strokeWidth={150} /><path d="M 178 148 L 206 180" stroke="#F4EFE2" strokeWidth={126} strokeLinecap="butt" />
    <path d="M 84 74 L 168 140" stroke="#EDBE9C" strokeWidth={104} /><path d="M 60 96 Q 40 74 34 48" stroke="#D9A27E" strokeWidth={34} /><path d="M 92 118 Q 62 110 52 84" stroke="#CC9471" strokeWidth={32} />
    <path d="M 4 4 L 170 -150" stroke="#1C1F27" strokeWidth={20} /><path d="M 0 8 L 26 -16" stroke="#E6C25A" strokeWidth={13} /><path d="M 60 -48 L 72 -60" stroke="#E6C25A" strokeWidth={22} strokeLinecap="butt" />
    <path d="M 104 34 Q 70 -4 36 -4" stroke="#EDBE9C" strokeWidth={36} /><path d="M 120 100 Q 60 66 44 22" stroke="#EDBE9C" strokeWidth={34} />
  </g>
);
const PX = 560, PY = 84, PW = 1200, PH = 800;
const Sheet: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <g>
    <defs><pattern id={`${id}p`} width={150} height={150} patternUnits="userSpaceOnUse" x={PX} y={PY}><path d="M 30 0 V 150 M 60 0 V 150 M 90 0 V 150 M 120 0 V 150 M 0 30 H 150 M 0 60 H 150 M 0 90 H 150 M 0 120 H 150" stroke="#8FB7A0" strokeWidth={1.4} opacity={0.6} /><path d="M 0 0 H 150 V 150" fill="none" stroke="#6FA088" strokeWidth={3} opacity={0.65} /></pattern></defs>
    <rect x={PX + 16} y={PY + 22} width={PW} height={PH} fill="#1A0A02" opacity={0.4} /><rect x={PX} y={PY} width={PW} height={PH} fill="#FBF3DC" /><rect x={PX} y={PY} width={PW} height={PH} fill={`url(#${id}p)`} />{children}
  </g>
);
const ROWS = [260, 372, 500, 628, 780];
const wave = (row: number, x: number, bump: number) => {
  const pk = [120, 250, -1, -1, 700][row], n = 3.5 * Math.sin(x * 0.21 + row) + 2.5 * Math.sin(x * 0.47 + row * 3), b = (c: number, a: number, w: number) => (x < c ? 0 : a * Math.exp(-(x - c) / w) * Math.sin((x - c) * 0.21));
  return n + (pk >= 0 ? b(pk, 58, 90) + b(pk + 230, 36, 110) : 0) + (row === 2 ? b(560, 46 * bump, 60) : 0);
};
export const Lehmann: React.FC = () => {
  const f = useCurrentFrame(), draw = ramp(f, cue("lehmann", "studying") - 18, cue("lehmann", "some"), (t) => t), bump = springAt(f, cue("lehmann", "showing") - 5, 9, 130), ring = ramp(f, cue("lehmann", "shouldn't") - 4, cueEnd("lehmann", "be") - 4);
  const name = springAt(f, cue("lehmann", "inge") - 10, 15, 130), yr = springAt(f, cue("lehmann", "thirty-six") - 14, 16, 120), fl = ramp(f, 222, 246), cam = mix(1.05, 1, ramp(f, 0, 90));
  const L = 1060, x0 = PX + 80, xp = draw * L, penY = ROWS[2] + wave(2, xp, 0);
  const c = [1160, 480], R = 360, rc = R * 0.546, ri = R * 0.192, P = (x: number, y: number): [number, number] => [c[0] + x * R, c[1] + y * R];
  const ray: [number, number][] = [P(0, -1), P(0.165, -0.52), P(0.137, -0.12), P(0.53, 0.13), P(0.906, 0.423)], seg = ray.slice(1).map((p, i) => Math.hypot(p[0] - ray[i][0], p[1] - ray[i][1])), tot = seg.reduce((a, b) => a + b, 0);
  const tHit = cue("lehmann", "something") + 4, share = (seg[0] + seg[1]) / tot, go = f < tHit ? share * ramp(f, 238, tHit, (t) => t) : mix(share, 1, ramp(f, tHit, cueEnd("lehmann", "middle") - 4, (t) => t));
  let left = go * tot; const pts = [ray[0]]; for (let i = 0; i < seg.length && left > 0; i++) { const t = Math.min(1, left / seg[i]); pts.push([mix(ray[i][0], ray[i + 1][0], t), mix(ray[i][1], ray[i + 1][1], t)]); left -= seg[i]; }
  const tip = pts[pts.length - 1], solid = springAt(f, cue("lehmann", "solid") + 2, 10, 170), liq = springAt(f, cue("lehmann", "inside"), 15, 130), arrive = f > cueEnd("lehmann", "middle") - 4 ? 1 : 0;
  return (
    <Pic>
      <g transform={`translate(960 480) scale(${cam}) translate(-960 -480)`}>
        <Desk />
        <Sheet id="sb">
          <g fill="none" stroke={INK} strokeWidth={6}><circle cx={c[0]} cy={c[1]} r={R} fill="#E9B489" fillOpacity={0.4} /><circle cx={c[0]} cy={c[1]} r={R - 12} strokeWidth={2} /><circle cx={c[0]} cy={c[1]} r={rc} fill="#F7A93B" fillOpacity={0.55} /></g>
          {new Array(9).fill(0).map((_, i) => { const y = c[1] - rc + 24 + i * ((2 * rc - 48) / 8), w = Math.sqrt(Math.max(0, rc * rc - (y - c[1]) ** 2)) - 14; return <path key={i} d={`M ${c[0] - w} ${y} q ${w / 4} ${10 * Math.sin(f / 9 + i)} ${w / 2} 0 t ${w / 2} 0 t ${w / 2} 0 t ${w / 2} 0`} fill="none" stroke="#B4580E" strokeWidth={4} opacity={0.6} />; })}
          <circle cx={c[0]} cy={c[1]} r={ri} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 10" opacity={f > tHit - 3 ? 0.4 : 0} />
          {solid > 0 ? <g transform={`translate(${c[0]} ${c[1]}) scale(${solid * (1 + 0.25 * hit(f, cue("lehmann", "ball"), 7))})`}><circle r={ri + 6} fill={INK} /><circle r={ri} fill="#F2F4F6" />{new Array(9).fill(0).map((_, i) => { const y = -ri + (i + 0.6) * (ri / 4.6), w = Math.sqrt(Math.max(0, ri * ri - y * y)); return <line key={i} transform="rotate(-40)" x1={-w} x2={w} y1={y} y2={y} stroke={INK} strokeWidth={4} opacity={0.65} />; })}</g> : null}
          <path d={`M ${P(0, -1).join(" ")} m 0 -44 l 11 28 l 29 -8 l -17 25 l 23 20 l -30 2 l -4 30 l -17 -25 l -26 16 l 8 -29 l -28 -10 l 28 -12 l -8 -28 l 22 14 z`} fill="#D8342B" transform={`rotate(${3 * Math.sin(f / 2)} ${P(0, -1).join(" ")})`} />
          <path d={`M${pts.map((p) => p.join(" ")).join("L")}`} fill="none" stroke="#D8342B" strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" /><circle cx={tip[0]} cy={tip[1]} r={14} fill="#D8342B" />
          {f > tHit ? <circle cx={ray[2][0]} cy={ray[2][1]} r={20 + 90 * (1 - hit(f, tHit, 9))} fill="none" stroke="#D8342B" strokeWidth={9} opacity={hit(f, tHit, 12)} /> : null}
          <g transform={`translate(${ray[4][0]} ${ray[4][1]}) rotate(115) scale(${1 + 0.3 * hit(f, cueEnd("lehmann", "middle") - 4, 7)})`}><path d="M -34 0 L 0 -62 L 34 0 Z" fill={arrive ? "#D8342B" : INK} /><circle cy={-22} r={9} fill="#FBF3DC" /></g>
          {solid > 0 ? <g opacity={clamp01(solid)}><path d={`M ${c[0] - 30} ${c[1] + 40} L 850 780 H 790`} fill="none" stroke={INK} strokeWidth={5} /><T x={780} y={796} size={60} fill={INK} anchor="end" font={serif}>SOLID</T></g> : null}
          {liq > 0 ? <g opacity={clamp01(liq)}><path d={`M ${c[0] - 130} ${c[1] - 60} L 850 260 H 800`} fill="none" stroke="#8E3E06" strokeWidth={5} /><T x={786} y={278} size={60} fill="#8E3E06" anchor="end" font={serif}>LIQUID</T></g> : null}
        </Sheet>
        {fl < 1 ? <g transform={`translate(${fl * 900} ${-fl * 1250}) rotate(${fl * 24} 1160 480)`}>
          <Sheet id="sa">
            <rect x={PX} y={436} width={PW} height={258} fill="#17294F" opacity={0.16} /><path d={`M ${PX} 436 H ${PX + PW} M ${PX} 694 H ${PX + PW}`} stroke={INK} strokeWidth={4} strokeDasharray="18 12" />
            <T x={PX + 70} y={188} size={118} fill={INK} anchor="start" font={serif} o={clamp01(yr)}>1936</T>
            <T x={PX + PW - 50} y={676} size={38} fill="#17294F" anchor="end" track={3}>SHADOW ZONE</T>
            {ROWS.map((y, r) => <path key={y} d={`M ${new Array(Math.max(2, Math.floor(xp / 5))).fill(0).map((_, i) => `${x0 + i * 5} ${(y + wave(r, i * 5, bump)).toFixed(1)}`).join("L")}`} fill="none" stroke={r === 2 && bump > 0.02 ? "#B8281F" : INK} strokeWidth={5} strokeLinejoin="round" />)}
            <path d={`M ${x0 + 470} 520 C ${x0 + 470} 420 ${x0 + 760} 420 ${x0 + 764} 506 C ${x0 + 766} 596 ${x0 + 480} 596 ${x0 + 466} 494`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} fill="none" stroke="#D8342B" strokeWidth={12} strokeLinecap="round" opacity={ring > 0 ? 1 : 0} />
          </Sheet>
        </g> : null}
        <Lamp />
        {/* tea */}
        <g transform="translate(1850 200)"><circle cx={8} cy={12} r={104} fill="#1A0A02" opacity={0.35} /><circle r={100} fill="#F2EEE4" /><circle r={70} fill="#DAD3C4" /><circle r={58} fill="#7A3E12" /><path d="M -30 -22 q 20 -20 46 -8" stroke="#D89A5A" strokeWidth={7} fill="none" strokeLinecap="round" /></g>
        <g transform={`translate(315 ${mix(690, 760, name)}) rotate(${mix(-10, -4, name)}) scale(${mix(1.25, 1, name)})`} opacity={clamp01(name * 2)}><rect x={-206} y={-78} width={430} height={184} rx={6} fill="#1A0A02" opacity={0.45} /><rect x={-215} y={-90} width={430} height={184} rx={6} fill="#FFFBF0" /><rect x={-199} y={-74} width={398} height={152} fill="none" stroke="#B08A3E" strokeWidth={4} /><T x={0} y={22} size={56} fill={INK} font={serif}>Inge Lehmann</T></g>
        {f < 246 ? <PenHand x={(ring > 0 ? x0 + 615 + 150 * Math.cos(ring * TAU + 2.9) : x0 + xp) + fl * 900} y={(ring > 0 ? 506 + 74 * Math.sin(ring * TAU + 2.9) : penY) + fl * 500} /> : null}
      </g>
      <defs><radialGradient id="pool" gradientUnits="userSpaceOnUse" cx={620} cy={380} r={1350}><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.2} /><stop offset="0.5" stopColor="#FFD27A" stopOpacity={0.02} /><stop offset="1" stopColor="#120602" stopOpacity={0.62} /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#pool)" />
    </Pic>
  );
};

// ---------------- the ball ----------------
const Thermo: React.FC<{ x: number; v: number; color: string; o?: number; tick?: boolean }> = ({ x, v, color, o = 1, tick }) => {
  const [t, b] = [170, 780], y = (d: number) => b - ((b - t) * d) / 6000;
  return (
    <g opacity={o}>
      <rect x={x - 46} y={t - 40} width={92} height={b - t + 60} rx={46} fill="#0E1C33" opacity={0.88} /><circle cx={x} cy={b + 40} r={76} fill="#0E1C33" opacity={0.95} />
      <rect x={x - 26} y={t - 20} width={52} height={b - t + 40} rx={26} fill="#F2F7FA" opacity={0.22} /><path d={`M ${x - 26} ${b + 30} V ${y(v)} a 26 26 0 0 1 52 0 V ${b + 30} Z`} fill={color} /><circle cx={x} cy={b + 40} r={56} fill={color} /><circle cx={x - 18} cy={b + 22} r={14} fill="#fff" opacity={0.6} />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => <line key={k} x1={x + 32} x2={x + (k === 5 && tick ? 90 : 46)} y1={y(k * 1000)} y2={y(k * 1000)} stroke="#FFFFFF" strokeWidth={k === 5 && tick ? 7 : 4} />)}
    </g>
  );
};
const Cool: React.FC<{ id: string; f: number }> = ({ id, f }) => (
  <g>
    <defs><radialGradient id={`${id}b`} cx="0.5" cy="0.44" r="0.8"><stop offset="0" stopColor="#4F86A8" /><stop offset="0.55" stopColor="#24506F" /><stop offset="1" stopColor="#0E2439" /></radialGradient></defs>
    <rect width={W} height={H} fill={`url(#${id}b)`} />{new Array(17).fill(0).map((_, i) => <path key={i} d={`M ${i * 120} 0 V ${H} M 0 ${i * 120 - ((f * 0.3) % 120)} H ${W}`} stroke="#A9D9F0" strokeWidth={2} opacity={0.13} />)}
  </g>
);

const Compare: React.FC<{ f: number }> = ({ f }) => {
  const mo = springAt(f, cue("ball", "about") - 8, 16, 60), rM = 350, rC = rM * 0.703, mx = mix(2500, 1310, mo), go = ramp(f, cue("ball", "about") - 14, cue("ball", "about") + 16), bx = mix(960, 560, go), br = mix(330, rC, go), pc = 70 * ramp(f, cue("ball", "seventy") - 4, cueEnd("ball", "percent")), bar = ramp(f, cue("ball", "seventy") - 8, cueEnd("ball", "percent")), bar2 = ramp(f, cue("ball", "wide"), cue("ball", "moon"));
  return (
    <Pic>
      <defs><linearGradient id="cpb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#A83A0A" /><stop offset="0.45" stopColor="#4A2140" /><stop offset="1" stopColor="#0D1838" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#cpb)" /><Stars f={f} n={120} seed="cp" dx={f} />
      <Moon cx={mx} cy={440} r={rM} id="cpm" /><IronBall cx={bx} cy={440} r={br} t={f + 150} id="cpi" glow={0.85} />
      {[["Fe", -mix(470, 90, go), -60 - 270 * go, "iron"], ["Ni", mix(470, 90, go), -60 - 270 * go, "nickel"]].map(([s, dx, dy, w]) => { const q = springAt(f, cue("ball", w as string) - 3, 12, 170) * (1 - ramp(f, cue("ball", "seventy") - 6, cue("ball", "seventy") + 2)); return q > 0 ? <g key={s as string} transform={`translate(${bx + (dx as number)} ${440 + (dy as number) + 60}) scale(${q})`}><rect x={-72} y={-72} width={144} height={144} rx={20} fill="#0D1838" stroke="#FFD27A" strokeWidth={6} /><T x={0} y={30} size={84} fill={CREAM}>{s as string}</T></g> : null; })}
      {bar > 0 ? <g><rect x={bx - rC} y={840} width={2 * rC * bar} height={30} rx={15} fill="#FFC24A" /><path d={`M ${bx - rC} ${440 + 60} V 826 M ${bx + rC} ${440 + 60} V 826`} stroke="#FFC24A" strokeWidth={4} strokeDasharray="12 12" opacity={bar} /><Chip x={bx} y={780} size={80} s={springAt(f, cue("ball", "seventy") - 6)} bg="#0D1838" ink="#FFD27A" w={260}>{`${Math.round(pc)}%`}</Chip></g> : null}
      {bar2 > 0 ? <g><rect x={1310 - rM} y={840} width={2 * rM * bar2} height={30} rx={15} fill="#E6E4DC" /><Chip x={1310} y={780} size={62} s={springAt(f, cue("ball", "wide"))} bg="#0D1838" ink="#FFFFFF" w={260}>Moon</Chip></g> : null}
    </Pic>
  );
};
const Heat: React.FC<{ f: number }> = ({ f }) => {
  const deg = f < cueEnd("ball", "thousand") ? 5000 * ramp(f, cue("ball", "it's", 1) - 4, cueEnd("ball", "thousand"), (t) => t) : mix(5000, 5200, ramp(f, cue("ball", "degrees"), cue("ball", "celsius") + 14)), sun = springAt(f, cue("ball", "that's") - 4, 16, 55), sd = 5500 * ramp(f, cue("ball", "surface") - 28, cueEnd("ball", "sun") - 4), ice = springAt(f, cue("ball", "so") - 5, 15, 90);
  const q = springAt(f, cue("ball", "melted") - 6, 9, 140), away = ice, sx = mix(2700, 2020, sun) + 900 * away, m = ramp(f, cue("ball", "why"), cue("ball", "pressure") + 4, (t) => t), press = ramp(f, cue("ball", "pressure") - 12, cue("ball", "pressure") + 1), bx = mix(mix(400, 500, away), 960, press), br = mix(mix(230, 290, away), 300, press);
  const sq = hit(f, cue("ball", "pressure") + 3, 6), jaw = ramp(f, cue("ball", "pressure") - 7, cue("ball", "pressure") + 3, (t) => t * t);
  return (
    <Pic>
      <Cool id="ht" f={f} />
      <defs><radialGradient id="sun"><stop offset="0.6" stopColor="#FFF6B8" /><stop offset="0.66" stopColor="#FFD23A" /><stop offset="0.72" stopColor="#FF9A1E" stopOpacity={0.55} /><stop offset="1" stopColor="#FF9A1E" stopOpacity={0} /></radialGradient><linearGradient id="icg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#9FD6F0" /></linearGradient><linearGradient id="stl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6B7686" /><stop offset="0.5" stopColor="#E4EAF1" /><stop offset="1" stopColor="#59636F" /></linearGradient></defs>
      {sun > 0 && sx < 2900 ? <g><circle cx={sx} cy={470} r={900} fill="url(#sun)" />{new Array(26).fill(0).map((_, i) => { const a = Math.PI * (0.6 + 0.8 * random(`sa${i}`)), d = 540 * Math.sqrt(random(`sb${i}`)); return <ellipse key={i} cx={sx + d * Math.cos(a)} cy={470 + d * Math.sin(a) * 0.95} rx={30 + 20 * Math.sin(f / 8 + i)} ry={18} fill={i % 3 ? "#FFE36B" : "#FFB52E"} opacity={0.6} />; })}</g> : null}
      {press > 0 || ice > 0 ? <rect y={mix(1100, 770, ice) + 400 * press} width={W} height={320} fill="#0B1C2E" opacity={0.75} /> : null}
      <IronBall cx={bx} cy={470 + 10 * ice * (1 - press)} r={br * (1 - 0.05 * sq)} t={f + 150} id="htb" glow={0.95} />
      <g opacity={1 - clamp01(ice * 1.4)}>
        <Thermo x={790} v={deg} color="#FFB02E" tick />
        {sun > 0 ? <Thermo x={1190} v={sd} color="#FFE14A" o={clamp01(sun)} /> : null}
        <Chip x={sun > 0 ? mix(1290, 790, clamp01(sun)) : 1290} y={sun > 0 ? mix(300, 92, clamp01(sun)) : 300} size={mix(138, 64, clamp01(sun))} bg="#0E1C33" ink="#FFC24A" w={mix(700, 330, clamp01(sun))}>{`${fmt(deg)} °C`}</Chip>
        {sun > 0 ? <Chip x={1190} y={92} size={64} s={clamp01((sun - 0.6) * 2.5)} bg="#0E1C33" ink="#FFE97A" w={330}>{`${fmt(sd)} °C`}</Chip> : null}
        {sun > 0.6 ? <g><Chip x={400} y={800} size={44} s={clamp01(sun)} bg="#0E1C33">inner core</Chip><Chip x={1610} y={800} size={44} s={clamp01(sun)} bg="#0E1C33">sun's surface</Chip></g> : null}
      </g>
      {ice > 0 && press < 1 ? <g transform={`translate(${mix(2200, 1330, ice) + 1100 * press} 800)`}>
        <ellipse cx={0} cy={4} rx={150 + 230 * m} ry={18 + 28 * m} fill="#8FD0EE" opacity={0.8} /><ellipse cx={-60} cy={-2} rx={60 + 100 * m} ry={7} fill="#fff" opacity={0.6} />
        <g transform={`scale(${1 + 0.12 * m} ${1 - 0.72 * m})`}><path d={`M -150 0 Q ${-160 - 14 * m} -150 -140 -290 Q -130 ${-316 + 20 * m} 0 ${-310 + 20 * m} Q 130 ${-316 + 20 * m} 142 -290 Q ${162 + 10 * m} -150 150 0 Z`} fill="url(#icg)" opacity={0.92} /><path d="M -110 -270 Q -126 -160 -112 -40 M 40 -270 L 96 -210 M -20 -120 L 60 -60" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.9} /></g>
        {[0, 1, 2, 3].map((i) => { const k = (f / 14 + i / 4) % 1; return <ellipse key={i} cx={-130 + i * 86} cy={-260 * (1 - 0.7 * m) * (1 - k)} rx={8} ry={13} fill="#C4EAFA" />; })}</g> : null}
      {q > 0 && press < 0.4 ? <T x={930} y={560} size={330} fill={CREAM} font={serif} s={q} o={1 - press * 2.4}>?</T> : null}
      {jaw > 0 ? [0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`translate(960 470) rotate(${a}) translate(${mix(1300, 292, jaw) + 12 * sq} 0)`}><rect x={0} y={-104} width={64} height={208} rx={14} fill="url(#stl)" stroke="#2A3340" strokeWidth={5} /><path d="M 64 -66 L 170 -40 V 40 L 64 66 Z" fill="#8F9BAA" stroke="#2A3340" strokeWidth={5} /><rect x={170} y={-36} width={1200} height={72} fill="url(#stl)" stroke="#2A3340" strokeWidth={5} />{new Array(12).fill(0).map((_, i) => <line key={i} x1={200 + i * 56} x2={222 + i * 56} y1={-36} y2={36} stroke="#2A3340" strokeWidth={7} opacity={0.55} />)}</g>) : null}
      {sq > 0.03 && f > cue("ball", "pressure") ? <circle cx={960} cy={470} r={310 + 700 * (1 - sq)} fill="none" stroke="#FFFFFF" strokeWidth={26 * sq} opacity={sq} /> : null}
    </Pic>
  );
};
const CARS = ["#D8342B", "#F2B632", "#2F7FC1", "#F4F1E8", "#3B9C74", "#E9742B"];
const Tower: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("ball", "being"), first = springAt(f, a - 4, 12, 160), z = ramp(f, a + 14, cue("ball", "million") + 6), end = cueEnd("ball", "million"), k = mix(1, 0.24, z), n = Math.round(2300 ** ramp(f, a + 10, end, (t) => t)), run = clamp01(ramp(f, a + 12, end, (t) => t));
  const h = 170 * k, tip = 700 + 60 * z, air = 3e6 * ramp(f, cue("ball", "three") - 14, end, (t) => t * t), vis = Math.min(n, Math.ceil((tip + 80) / h) + 1), sky = ramp(f, a + 30, end + 40), sway = (i: number) => 5 * k * Math.sin(f / 5 + i * 0.35) * Math.min(1, i / 8), lab = springAt(f, cue("ball", "pressure", 1) - 6), hid = cue("ball", "around");
  return (
    <Pic>
      <defs><linearGradient id="tsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={blend("#5E9CC4", "#17325A", sky)} /><stop offset="1" stopColor="#CFE4EC" /></linearGradient><linearGradient id="fin"><stop offset="0" stopColor="#C98964" /><stop offset="0.4" stopColor="#F3C6A4" /><stop offset="1" stopColor="#B97350" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#tsk)" />
      {new Array(16).fill(0).map((_, i) => { const y = ((i * 170 + (f - a) * 26 * run) % 1500) - 200; return <path key={i} d={`M ${(i * 397) % 1900} ${y} v ${60 + 160 * run}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.4 * run * (1 - ramp(f, end, end + 20))} />; })}
      <g transform={`translate(960 ${tip})`}>
        <g transform={`scale(${mix(1, 0.52, z)})`}><path d="M -190 900 V 130 Q -186 0 0 0 Q 186 0 190 130 V 900 Z" fill="url(#fin)" /><path d="M -120 900 V 176 Q -118 66 0 66 Q 118 66 120 176 V 330 Q 0 386 -120 330 Z" fill="#FFE9DA" stroke="#D09A7C" strokeWidth={5} opacity={0.95} /><path d="M -90 180 Q -84 100 -20 92" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" /></g>
        {new Array(vis).fill(0).map((_, i) => <Car key={i} x={sway(i)} y={i === 0 ? -900 * (1 - first) : -i * h * 0.985 - (i === vis - 1 && n < 30 ? 30 * (1 - ((f / 3) % 1)) : 0)} h={h} color={CARS[i % 6]} flip={i % 2 === 1} />)}
      </g>
      <g opacity={clamp01(first)}><Chip x={1400} y={760} size={62} bg="#14203A" ink="#FFE27A" w={430}>{n === 1 ? "1 car" : `${fmt(n)} cars`}</Chip></g>
      {f > cue("ball", "more") - 8 ? <g transform={`scale(1)`}><rect x={115} y={250} width={550} height={270} rx={34} fill="#14203A" /><T x={390} y={378} size={108} fill="#FFFFFF" font={serif}>{`${fmt(Math.floor(air / 1000) * 1000)}×`}</T><T x={390} y={466} size={50} fill="#9FD8FF">air pressure</T></g> : null}
      {lab > 0 && f > hid - 40 ? <g opacity={clamp01(lab)}><path d={`M ${960 + 110} ${tip + 60} L 1200 880 H 1236`} fill="none" stroke="#14203A" strokeWidth={6} /><T x={1250} y={898} size={44} fill="#14203A" anchor="start">on one fingertip</T></g> : null}
    </Pic>
  );
};
const Atoms: React.FC<{ f: number }> = ({ f }) => {
  const a = cue("ball", "atoms") - 16, sq = ramp(f, cue("ball", "packed") - 16, cueEnd("ball", "tightly") + 4), lock = springAt(f, cue("ball", "can't") - 2, 14, 120), sol = ramp(f, cue("ball", "stays") - 4, cue("ball", "solid", 0) + 6), NX = 13, NY = 7, R = 50;
  const A = useMemo(() => new Array(NX * NY).fill(0).map((_, i) => { const r = Math.floor(i / NX), c = i % NX; return { hx: 960 + (c - 6) * 92 + (r % 2 ? 23 : -23), hy: 470 + (r - 3) * 80, lx: 960 + (c - 6) * 142 + 60 * rnd(`ax${i}`), ly: 470 + (r - 3) * 132 + 54 * rnd(`ay${i}`), p: random(`ap${i}`) * TAU }; }), []);
  const jx = mix(1010, 660, sq), jy = mix(560, 306, sq), amp = mix(46, 3.5, sq), sp = mix(9, 1.6, sq);
  const pos = A.map((q) => [mix(q.lx, q.hx, sq) + amp * Math.sin(f / sp + q.p) , mix(q.ly, q.hy, sq) + amp * Math.cos(f / (sp * 1.13) + q.p * 2)]);
  return (
    <Pic>
      <Cool id="at" f={f} />
      <defs><radialGradient id="atm" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.35" stopColor={blend("#FFB04A", "#FFE9B8", lock)} /><stop offset="1" stopColor={blend("#C2410C", "#D98A22", lock)} /></radialGradient><linearGradient id="jaw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E4EAF1" /><stop offset="1" stopColor="#7C8796" /></linearGradient></defs>
      <rect x={960 - jx} y={470 - jy} width={2 * jx} height={2 * jy} fill={blend("#3E1A10", "#6B3208", lock)} opacity={0.75} />
      {lock > 0 ? <g stroke="#FFF1C2" strokeWidth={9} opacity={clamp01(lock)}>{pos.map((p, i) => <React.Fragment key={i}>{i % NX < NX - 1 ? <line x1={p[0]} y1={p[1]} x2={pos[i + 1][0]} y2={pos[i + 1][1]} /> : null}{i + NX < pos.length ? <line x1={p[0]} y1={p[1]} x2={pos[i + NX][0]} y2={pos[i + NX][1]} /> : null}</React.Fragment>)}</g> : null}
      {pos.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={mix(R - 6, R - 5, sq)} fill="url(#atm)" stroke="#7A2A06" strokeWidth={3} />)}
      {[-1, 1].map((d) => <g key={d}><rect x={d < 0 ? 960 - jx - 420 : 960 + jx} y={470 - jy - 10} width={420} height={2 * jy + 20} fill="url(#jaw)" stroke="#2A3340" strokeWidth={6} /></g>)}
      {[-1, 1].map((d) => <g key={d}><rect x={960 - jx - 420} y={d < 0 ? 470 - jy - 420 : 470 + jy} width={2 * jx + 840} height={420} fill="url(#jaw)" stroke="#2A3340" strokeWidth={6} />
        {[-300, 0, 300].map((o) => <Arrow key={o} x1={960 + o} y1={470 + d * (jy + 130 - 12 * Math.sin(f / 4))} x2={960 + o} y2={470 + d * (jy + 26 - 12 * Math.sin(f / 4))} w={36} fill="#C2410C" />)}<Arrow x1={960 + d * (jx + 210)} y1={470} x2={960 + d * (jx + 50)} y2={470} w={48} fill="#C2410C" /></g>)}
      {sol > 0 ? <g clipPath="url(#swc)"><clipPath id="swc"><rect x={960 - jx} y={470 - jy} width={2 * jx} height={2 * jy} /></clipPath><path d={`M ${mix(100, 1900, sol) - 120} 100 h 150 l -200 760 h -150 z`} fill="#FFFFFF" opacity={0.5 * (1 - sol * 0.7)} /></g> : null}
      {f >= a && sol > 0 ? <Chip x={960} y={470} size={110} s={springAt(f, cue("ball", "solid") - 5, 12, 150)} bg="#14203A" ink="#FFE9B8" w={480}>SOLID</Chip> : null}
    </Pic>
  );
};
const Grow: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const real = hasPlate("ironball"), g = cue("ball", "growing"), r = 330 + 18 * ramp(f, g, 880), cool = ramp(f, cue("ball", "cools") - 20, cueEnd("ball", "cools") + 20);
  return (
    <>
      {real ? <Sequence from={a - 2} layout="none"><Plate name="ironball" offset={296} /></Sequence> : <Pic><Melt f={f} id="gw" cool={cool * 0.25} /><IronBall cx={960} cy={470} r={r} t={f + 150} id="gwb" /><Flakes f={f} r={r} o={ramp(f, 740, 790)} /></Pic>}
      <Pic>
        {[0, 1, 2].map((i) => { const p = clamp01((f - g + 4 - i * 12) / 40); return p > 0 && p < 1 ? <circle key={i} cx={960} cy={470} r={r + 220 * p} fill="none" stroke="#FFFFFF" strokeWidth={16 * (1 - p)} opacity={1 - p} /> : null; })}
        {new Array(8).fill(0).map((_, i) => { const s = springAt(f, g - 2 + i, 12, 130) * (1 - ramp(f, 786, 798)), q = rad(i * 45 + 22.5), d = r + 26; return s > 0.02 ? <Arrow key={i} x1={960 + d * Math.cos(q)} y1={470 + d * Math.sin(q)} x2={960 + (d + 110 * s) * Math.cos(q)} y2={470 + (d + 110 * s) * Math.sin(q)} w={34} fill="#FFFDF0" stroke="#A83A0A" /> : null; })}
        {f > 806 ? new Array(26).fill(0).map((_, i) => { const q = random(`tw${i}`) * TAU, k = clamp01(Math.sin(f / 4 + i * 1.7)); return <path key={i} transform={`translate(${960 + r * Math.cos(q)} ${470 + r * Math.sin(q)}) scale(${k * 0.36})`} d="M 0 -100 Q 6 -6 100 0 Q 6 6 0 100 Q -6 6 -100 0 Q -6 -6 0 -100 Z" fill="#fff" />; }) : null}
      </Pic>
      <CaptionShade strength={0.35} color="60,15,0" />
    </>
  );
};
const Millimetre: React.FC<{ f: number }> = ({ f }) => {
  const p = ramp(f, cue("ball", "about", 1) - 2, cueEnd("ball", "millimeter")), PXM = 420, x0 = 560, x = x0 + PXM * p, mo = Math.min(11, Math.floor(12 * ramp(f, cue("ball", "one") - 4, cueEnd("ball", "year") - 4, (t) => t))), months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], yr = springAt(f, cue("ball", "every") - 2);
  const J = useMemo(() => new Array(16).fill(0).map((_, i) => ({ y: i * 62 - 60, d: 70 * random(`jy${i}`), m: 30 * rnd(`jm${i}`) })), []), front = (q: number, k: number) => `M -40 -40 L ${q} -40 ${J.map((j) => `L ${q - 40 + j.d * k} ${j.y + 31 + j.m} L ${q - 60} ${j.y + 62}`).join(" ")} L ${q - 60} 1120 H -40 Z`;
  return (
    <Pic>
      <Melt f={f} id="mm" />
      <defs><linearGradient id="mmc" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#FFE3A0" /><stop offset="0.6" stopColor="#FFF9E4" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient><linearGradient id="rul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4F7FA" /><stop offset="1" stopColor="#B9C3CE" /></linearGradient></defs>
      <path d={front(x + 30, 1.5)} fill="#FFFFFF" opacity={0.35} /><path d={front(x + 26, 1.2)} fill="#FFF3C8" stroke="#FFFFFF" strokeWidth={8} strokeLinejoin="round" /><path d={front(x0 + 10, 1.2)} fill="url(#mmc)" stroke="#F0A63A" strokeWidth={5} strokeLinejoin="round" />
      {J.map((j, i) => <path key={i} d={`M ${-20 + 40 * (i % 3)} ${j.y + 40} L ${x0 - 70} ${j.y + 31 + j.m} L ${x0 - 120} ${j.y + 66}`} fill={i % 2 ? "#FFD98A" : "#FFFFFF"} opacity={0.55} />)}
      {new Array(30).fill(0).map((_, i) => { const k = (f / 46 + random(`q${i}`)) % 1, y = 40 + 620 * random(`qy${i}`), q = mix(1950, x + 20, k); return <path key={i} transform={`translate(${q} ${y}) rotate(${f * 4 + i * 50})`} d="M 0 -20 L 9 0 L 0 20 L -9 0 Z" fill="#FFFDF0" opacity={0.9} />; })}
      <rect x={-40} y={716} width={2000} height={400} fill="#1A0A02" opacity={0.35} /><rect x={-40} y={700} width={2000} height={400} fill="url(#rul)" />
      {new Array(50).fill(0).map((_, i) => { const xx = x0 + (i - 14) * (PXM / 10); return <line key={i} x1={xx} x2={xx} y1={700} y2={(i - 14) % 10 === 0 ? 810 : (i - 14) % 5 === 0 ? 770 : 744} stroke="#1B2438" strokeWidth={(i - 14) % 10 === 0 ? 9 : 5} />; })}
      {[0, 1, 2, 3].map((i) => <T key={i} x={x0 + i * PXM} y={880} size={62} fill="#1B2438">{String(i)}</T>)}
      <g><path d={`M ${x0} 640 H ${x}`} stroke="#1B2438" strokeWidth={9} /><path d={`M ${x0} 600 V 690 M ${x} 600 V 690`} stroke="#1B2438" strokeWidth={9} /><Chip x={x0 + PXM / 2} y={540} size={104} s={springAt(f, cue("ball", "one") + 2, 13, 150)} bg="#1B2438" ink="#FFE27A" w={360}>1 mm</Chip></g>
      <g transform="translate(1520 330)"><rect x={-164} y={-176} width={350} height={380} rx={24} fill="#1A0A02" opacity={0.35} /><rect x={-175} y={-190} width={350} height={380} rx={24} fill="#FFFDF4" /><path d="M -175 -92 V -166 q 0 -24 24 -24 h 302 q 24 0 24 24 V -92 Z" fill="#D8342B" />{[-90, 90].map((q) => <rect key={q} x={q - 9} y={-222} width={18} height={64} rx={9} fill="#3A4250" />)}
        <T x={0} y={74} size={122} fill="#1B2438">{yr > 0.5 && mo === 11 ? "1 yr" : months[mo]}</T><g fill="#C9CED6">{new Array(7).fill(0).map((_, i) => <circle key={i} cx={-120 + i * 40} cy={136} r={10} fill={i <= (f * 0.9) % 7 ? "#D8342B" : "#C9CED6"} />)}</g></g>
    </Pic>
  );
};

export const Ball: React.FC = () => {
  const f = useCurrentFrame(), real = hasPlate("ironball"), b = 46, c = cue("ball", "and") + 0, ez = (t: number) => t * t;
  const h = cue("ball", "it's", 1) - 10, tw = cue("ball", "it's", 2) - 3, at = cue("ball", "atoms") - 16, gr = 709, mm = cue("ball", "about", 1) - 12, lab = springAt(f, cue("ball", "inner") - 4, 14, 150);
  void c;
  return (
    <>
      {f < b + 4 ? <>{real ? <Plate name="ironball" offset={150} /> : <Pic><Melt f={f + 150} id="b1" /><IronBall cx={960} cy={470} r={330} t={f + 150} id="b1b" /></Pic>}<Pic><Chip x={960} y={850} size={76} s={lab * (1 - ramp(f, 40, 46))} bg="#3A0F03" ink={CREAM} w={800}>THE INNER CORE</Chip></Pic><CaptionShade strength={0.35} color="60,15,0" /></> : null}
      {f >= b - 6 && f < h + 16 ? <div style={{ opacity: ramp(f, b - 6, b + 2) }}><Compare f={f} /></div> : null}
      {f >= h && f < tw + 14 ? <Iris x={560} y={440} r={ramp(f, h, h + 14, ez) * 1700}><Heat f={f} /></Iris> : null}
      {f >= tw && f < at + 16 ? <Iris x={960} y={470} r={ramp(f, tw, tw + 12, ez) * 1300}><Tower f={f} /></Iris> : null}
      {f >= at && f < gr + 14 ? <Iris x={960} y={760} r={ramp(f, at, at + 14, ez) * 1500}><Atoms f={f} /></Iris> : null}
      {f >= gr - 2 && f < mm + 14 ? <Iris x={960} y={470} r={ramp(f, gr - 2, gr + 12, ez) * 1300}><Grow f={f} a={gr} /></Iris> : null}
      {f >= mm ? <Iris x={1290} y={470} r={ramp(f, mm, mm + 14, ez) * 1700}><Millimetre f={f} /></Iris> : null}
    </>
  );
};
