import React from "react";
import { random, useCurrentFrame } from "remotion";
import { hit, mix, ramp, springAt } from "../../../../templates/remotion/math";
import { SLATE } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { ChapterTitle, H, Label, mixColor, Sat, Svg, Text, W } from "../../kit/ui";

const { cue } = cues("ch1");
const FLASH = cue("flash") + 1;
const KM = 90; // frames sound needs for 1 km (3 s)
const REPLAY = cue("covers");
const GAME = cue("GPS plays");
const RADIO = cue("radio");
// Ground seen from a low hill, in real perspective. The sound ring is drawn as a flat ellipse whose half-width is its true radius. Units are km, 1 km = 1000 px at the strike.
const SX = 1420;
const HOR = 770;
const Z0 = 2.6;
const ground = (x: number, z: number) => [SX + (x * 1000 * Z0) / z, HOR + (120 * Z0) / z];
const [LX, LY] = ground(-1, Z0);

const PUFFS = [[-300, 40, 96], [-190, -40, 128], [-40, -100, 158], [130, -70, 142], [260, 0, 116], [350, 60, 82], [-90, 50, 128], [90, 50, 134], [220, 66, 92], [-220, 66, 92]];
// Where each puff lands on the satellite (panels left and right, body in the middle)
const LAND_ON = [[-180, 0], [-130, 0], [-14, -20], [14, 20], [130, 0], [180, 0], [-14, 20], [14, -20], [80, 0], [-80, 0]];

const bolt = (seed: string, x0: number, y0: number, x1: number, y1: number, n: number, j: number) => new Array(n + 1).fill(0).map((_, i) => {
  const e = i === 0 || i === n ? 0 : 1;
  return [mix(x0, x1, i / n) + e * j * (random(`${seed}${i}`) * 2 - 1), mix(y0, y1, i / n) + e * 12 * (random(`${seed}y${i}`) - 0.5)];
});
const MAIN = bolt("m4", SX - 30, 400, SX, LY, 11, 48);
const BRANCH = [bolt("b1", MAIN[3][0], MAIN[3][1], MAIN[3][0] - 170, MAIN[3][1] + 190, 5, 22), bolt("b2", MAIN[5][0], MAIN[5][1], MAIN[5][0] + 150, MAIN[5][1] + 150, 5, 18)];
const pts = (p: number[][]) => p.map((q) => q.join(",")).join(" ");

const Person: React.FC<{ x: number; y: number; ears: number; phone: number }> = ({ x, y, ears, phone }) => (
  <g transform={`translate(${x} ${y})`} strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx={0} cy={2} rx={42} ry={7} fill="#14263C" opacity={0.22} />
    <path d="M-10 -40V-4M10 -40V-4" stroke="#24405E" strokeWidth={13} />
    <path d="M-16 -2h10M8 -2h12" stroke="#14263C" strokeWidth={9} />
    <path d="M-27 -36L-19 -104Q0 -120 19 -104L27 -36Z" fill="#F0B429" stroke="#14263C" strokeWidth={3} />
    <circle cx={0} cy={-128} r={21} fill="#E8B48C" stroke="#14263C" strokeWidth={3} />
    <path d="M-23 -124Q-24 -154 0 -154Q24 -154 23 -124Q12 -142 0 -142Q-12 -142 -23 -124Z" fill="#F0B429" stroke="#14263C" strokeWidth={3} />
    {[-1, 1].map((s) => {
      const hx = mix(mix(s * 34, s * 22, ears), s > 0 ? 46 : -34, phone);
      const hy = mix(mix(-58, -127, ears), s > 0 ? -98 : -58, phone);
      const ex = mix(s * 32, s * 46, ears);
      return <path key={s} d={`M${s * 17} -100Q${ex} ${mix(-82, -96, ears)} ${hx} ${hy}`} fill="none" stroke="#D99A14" strokeWidth={11} />;
    })}
    {phone > 0 ? <rect x={40} y={-124} width={18} height={32} rx={4} fill="#1673FF" stroke="#14263C" strokeWidth={3} opacity={phone} /> : null}
  </g>
);

export const Storm: React.FC = () => {
  const f = useCurrentFrame();
  const m = ramp(f, GAME, GAME + 36); // cloud becomes satellite
  const flash = Math.max(hit(f, FLASH, 5), 0.8 * hit(f, FLASH + 7, 5), 0.45 * hit(f, REPLAY, 5));
  const boltOn = f >= FLASH && f < FLASH + 20 ? (f - FLASH === 4 || f - FLASH === 5 ? 0.25 : 1 - ramp(f, FLASH + 12, FLASH + 20)) : f >= REPLAY && f < REPLAY + 12 ? 1 - ramp(f, REPLAY + 4, REPLAY + 12) : 0;
  const cx = SX + Math.sin(f / 60) * 10;
  const cy = 272 + Math.sin(f / 43) * 5;
  const second = Math.min(3, Math.floor((f - FLASH) / 30));
  const run = Math.max(0, Math.min(1, (f - REPLAY) / KM));
  const lineOut = 1 - ramp(f, GAME - 6, GAME + 8);
  const ears = springAt(f, FLASH + KM, 14, 200) * (1 - ramp(f, REPLAY - 10, REPLAY + 8));
  const wave = [0, 1, 2, 3, 4].map((i) => GAME + 34 + i * 20);
  const reach = Math.hypot(SX - LX, LY - 100 - cy);
  return (
    <>
      <Svg>
        <defs>
          <linearGradient id="st-sky" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={mixColor(m, "#D5E0EA", "#BBDCF8")} />
            <stop offset="0.55" stopColor={mixColor(m, "#BACADA", "#A9D2F6")} />
            <stop offset="1" stopColor={mixColor(m, "#93A9BF", "#DDEFFC")} />
          </linearGradient>
          <linearGradient id="st-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A3BC9B" /><stop offset="1" stopColor="#7F9F7B" /></linearGradient>
          <linearGradient id="st-puff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E6EDF4" /><stop offset="0.6" stopColor="#9FB1C4" /><stop offset="1" stopColor="#71869E" /></linearGradient>
          <clipPath id="st-ground"><rect x={0} y={HOR + 6} width={W} height={H - HOR} /></clipPath>
          <clipPath id="st-air"><rect x={0} y={0} width={W} height={LY} /></clipPath>
        </defs>
        <rect width={W} height={H} fill="url(#st-sky)" />
        {/* far cloud bank */}
        <g fill="#fff" opacity={0.28 * (1 - 0.5 * m)}>{new Array(12).fill(0).map((_, i) => <ellipse key={i} cx={i * 180 - 40 + f * 0.12} cy={HOR - 60 - 40 * random(`fb${i}`)} rx={170} ry={38 + 26 * random(`fr${i}`)} />)}</g>
        <path d={`M0 ${HOR - 22}Q260 ${HOR - 74} 560 ${HOR - 24}T1120 ${HOR - 34}T1920 ${HOR - 46}V${HOR + 40}H0Z`} fill="#8AA3AC" />
        <rect y={HOR} width={W} height={H - HOR} fill="url(#st-land)" />
        <g clipPath="url(#st-ground)" stroke="#5F8262" strokeWidth={2.5} opacity={0.5}>
          {[-6, -4.4, -3, -1.9, -0.9, 0.35, 1.2, 2.4].map((x) => { const [a, b] = [ground(x, 9), ground(x, 0.9)]; return <line key={x} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />; })}
          {[5.4, 3.6, 1.7, 1.25].map((z) => <line key={z} x1={0} x2={W} y1={ground(0, z)[1]} y2={ground(0, z)[1]} />)}
        </g>
        {[[620, 0.7], [700, 0.9], [1040, 0.6], [1730, 0.95], [1810, 0.75], [90, 0.8]].map(([x, k], i) => (
          <g key={i} transform={`translate(${x} ${HOR + 14}) scale(${k})`}><rect x={-4} y={-22} width={8} height={24} fill="#5B4A3A" /><circle cy={-42} r={26} fill="#4F7A5B" /><circle cx={-16} cy={-30} r={18} fill="#46704F" /></g>
        ))}

        {/* rain */}
        {f < GAME + 20 ? <g stroke="#5E7690" strokeWidth={3} strokeLinecap="round" opacity={0.42 * (1 - m)}>
          {new Array(60).fill(0).map((_, i) => {
            const y = (random(`ry${i}`) * 460 + f * 17) % 460;
            const x = cx - 330 + random(`rx${i}`) * 660 - y * 0.12;
            return <line key={i} x1={x} y1={330 + y} x2={x - 4} y2={364 + y} />;
          })}
        </g> : null}

        {/* sound: a true circle on the ground, a true half circle in the air */}
        {[FLASH, REPLAY].map((s) => {
          const r = (f - s) / KM;
          if (r <= 0 || r > 1.55 || f > GAME + 12) return null;
          const fade = (1 - ramp(r, 1, 1.5, (t) => t)) * lineOut;
          return (
            <g key={s} opacity={fade} fill="none">
              <circle cx={SX} cy={LY} r={r * 1000} stroke="#fff" strokeWidth={4} opacity={0.55} clipPath="url(#st-air)" />
              <g clipPath="url(#st-ground)">
                {[0, 0.045, 0.09].map((d, i) => (r > d ? <ellipse key={i} cx={SX} cy={LY} rx={(r - d) * 1000} ry={(r - d) * 48} stroke={i ? "#fff" : SLATE.ink} strokeWidth={i ? 5 - i : 8} opacity={i ? 0.8 - i * 0.2 : 0.9} /> : null))}
              </g>
            </g>
          );
        })}

        {/* lightning */}
        {boltOn > 0 ? <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={boltOn}>
          <ellipse cx={SX} cy={LY} rx={150} ry={20} fill="#FFF3C4" opacity={0.9} />
          {[MAIN, ...BRANCH].map((b, i) => (
            <g key={i}><polyline points={pts(b)} stroke="#FFE28A" strokeWidth={i ? 15 : 34} opacity={0.6} /><polyline points={pts(b)} stroke="#C98500" strokeWidth={i ? 9 : 19} /><polyline points={pts(b)} stroke="#fff" strokeWidth={i ? 5 : 12} /></g>
          ))}
        </g> : null}

        {/* cloud, then satellite */}
        {m < 1 ? PUFFS.map(([x, y, r], i) => {
          const [tx, ty] = LAND_ON[i];
          const breathe = 1 + 0.02 * Math.sin(f / 19 + i);
          return <circle key={i} cx={cx + mix(x, tx, m)} cy={cy + mix(y, ty, m)} r={mix(r * breathe, 30, m)} fill="url(#st-puff)" opacity={1 - ramp(m, 0.3, 0.7)} />;
        }) : null}
        {m > 0 && m < 1 ? PUFFS.map(([x, y, r], i) => <circle key={i} cx={cx + mix(x, LAND_ON[i][0], m)} cy={cy + mix(y, LAND_ON[i][1], m)} r={mix(r, 30, m)} fill={i === 2 || i === 3 || i === 6 || i === 7 ? "#E3A63E" : "#2A62B8"} opacity={ramp(m, 0.05, 0.7) * (1 - ramp(m, 0.85, 1))} />) : null}
        {flash > 0.02 ? <g opacity={flash * 0.7} fill="#fff">{PUFFS.slice(4).map(([x, y, r], i) => <circle key={i} cx={cx + x} cy={cy + y} r={r * 0.9} />)}</g> : null}
        {/* radio: same idea, new messenger */}
        <g fill="none" stroke={SLATE.blue} clipPath="url(#st-air)">
          {wave.map((w) => { const r = (f - w) * 24; return r > 0 && r < reach + 260 ? <circle key={w} cx={cx} cy={cy} r={r} strokeWidth={6} opacity={(0.85 - 0.45 * (r / reach)) * (1 - ramp(r, reach, reach + 260, (t) => t))} /> : null; })}
        </g>
        <Sat x={cx} y={cy} size={430 * (0.8 + 0.2 * ramp(m, 0.6, 1))} opacity={ramp(m, 0.72, 1)} rot={-8 * m} />
        {f > RADIO ? (() => {
          const t = ramp(f, RADIO, RADIO + 24);
          const [ax, ay, bx, by] = [cx - 120, cy + 76, LX + 64, LY - 128];
          return <g stroke={SLATE.ink} strokeWidth={5} strokeLinecap="round"><line x1={ax} y1={ay} x2={mix(ax, bx, t)} y2={mix(ay, by, t)} strokeDasharray="3 17" /></g>;
        })() : null}

        <Person x={LX} y={LY - 14 * hit(f, FLASH + KM, 4)} ears={Math.min(1, ears)} phone={ramp(f, GAME + 10, GAME + 30)} />
        {f >= FLASH + KM && f < FLASH + KM + 24 ? <g stroke={SLATE.red} strokeWidth={7} strokeLinecap="round" opacity={1 - ramp(f, FLASH + KM + 12, FLASH + KM + 24)}>
          {[-60, -25, 25, 60].map((a) => { const [c, s] = [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)]; const d = 60 + 5 * Math.min(6, f - FLASH - KM); return <line key={a} x1={LX + c * d} y1={LY - 128 + s * d} x2={LX + c * (d + 30)} y2={LY - 128 + s * (d + 30)} />; })}
        </g> : null}

        {/* the kilometre, measured in seconds */}
        {f > REPLAY && lineOut > 0 ? <g opacity={lineOut} strokeLinecap="round">
          <line x1={SX} y1={970} x2={SX - 1000 * run} y2={970} stroke={SLATE.ink} strokeWidth={8} />
          {[0, 1, 2, 3].map((i) => (run >= i / 3 - 0.001 ? <line key={i} x1={SX - (i * 1000) / 3} x2={SX - (i * 1000) / 3} y1={954} y2={986} stroke={SLATE.ink} strokeWidth={6} /> : null))}
        </g> : null}
        {flash > 0.02 ? <rect width={W} height={H} fill="#fff" opacity={flash * 0.5} /> : null}
      </Svg>
      {f >= FLASH && f < REPLAY + 4 ? <>
        <Text x={420} y={170} at={FLASH + 4} out={REPLAY - 8} size={300} align="center" width={500}>{Math.max(0, second)}</Text>
        <Label x={420} y={494} at={FLASH + 8} out={REPLAY - 8} size={44} align="center" width={500} color={SLATE.ink}>{second === 1 ? "second" : "seconds"}</Label>
      </> : null}
      <Text x={420} y={210} at={cue("kilometer every") - 3} out={GAME - 8} size={150} align="center" width={640}>1 km</Text>
      <Text x={420} y={380} at={cue("three seconds") - 3} out={GAME - 8} size={96} align="center" width={640} color="#7E3C00">in 3 seconds</Text>
      {[1, 2, 3].map((i) => <Label key={i} x={SX - ((i - 0.5) * 1000) / 3} y={982} at={REPLAY + i * 30 - 6} out={GAME - 6} size={34} align="center" width={200} color={SLATE.ink}>{`${i} s`}</Label>)}
      <Label x={W - 70} y={1000} at={GAME + 34} size={30} align="right" color={SLATE.ink}>Not to scale</Label>
      <ChapterTitle n={1} title="Distance from light" />
    </>
  );
};
