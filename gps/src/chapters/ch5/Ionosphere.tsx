import React from "react";
import { random, useCurrentFrame } from "remotion";
import { mix, ramp } from "../../../../templates/remotion/math";
import { ORBIT } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { BlueDot, H, Label, Svg, Text, W } from "../../kit/ui";

const { cue } = cues("ch5");
// True scale: 0.56 px per km for the Earth's curve and the layer from 60 to 1,000 km.
const K = 0.56;
const [EX, SURF] = [960, 930];
const EY = SURF + 6371 * K;
const rad = (km: number) => (6371 + km) * K;
const yAt = (x: number, km: number) => EY - Math.sqrt(rad(km) ** 2 - (x - EX) ** 2);
const PX = 1290;
const PY = yAt(PX, 0);
const TOP = 1690;
const line = (t: number): [number, number] => [mix(TOP, PX, t), mix(-60, PY, t)];
const [IN, OUT] = [0.46, 0.96]; // where the ray is inside the layer
const ray = (t: number, amp: number): [number, number] => {
  const [x, y] = line(t);
  const u = Math.max(0, Math.min(1, (t - IN) / (OUT - IN)));
  return [x + amp * Math.sin(Math.PI * u) ** 1.4, y - amp * 0.12 * Math.sin(Math.PI * u)];
};
const path = (amp: number, to = 1) => new Array(61).fill(0).map((_, i) => ray((i / 60) * to, amp).map((v) => v.toFixed(1)).join(",")).join(" ");
/** Position along the ray after `n` frames, slower by `slow` inside the layer. */
const travel = (n: number, slow: number) => {
  const v = 1 / 46;
  const t1 = IN / v;
  const t2 = t1 + (OUT - IN) / (v * slow);
  return n < t1 ? n * v : n < t2 ? IN + (n - t1) * v * slow : OUT + (n - t2) * v;
};
const ELECTRONS = new Array(210).fill(0).map((_, i) => {
  const g = (random(`ea${i}`) + random(`eb${i}`) + random(`ec${i}`)) / 3;
  return { x: random(`ex${i}`) * 2040 - 60, km: 70 + 900 * g ** 1.25, r: 3 + 4 * random(`er${i}`), p: random(`ep${i}`) * 6.3 };
}).filter((e) => { const y = yAt(e.x, e.km); return !(e.x < 560 && y > 570 && y < 745); });
const L5 = (1575.42 / 1176.45) ** 2; // delay grows with 1 / frequency squared: 1.79 times

export const Ionosphere: React.FC = () => {
  const f = useCurrentFrame();
  const [cross, high, charged, delay, several, more, two, diff, compare, reveal, cancel] = [cue("cross the atmosphere"), cue("High up"), cue("charged"), cue("delay it"), cue("several meters"), cue("a lot more"), cue("two frequencies"), cue("Each one"), cue("comparing them"), cue("reveals"), cue("cancels")];
  const layer = 0.25 + 0.75 * ramp(f, high - 4, charged + 14);
  const bend = 46 * ramp(f, delay - 4, delay + 26);
  const split = ramp(f, two - 4, two + 26);
  const veil = Math.max(ramp(f, several - 16, several + 8), 0);
  const solo = f < two - 4;
  const start = 246;
  const n = (f - start) % 92;
  const slow = mix(1, 0.62, ramp(f, delay - 8, delay));
  const pulse = (amp: number, slowness: number, col: string) => {
    const t = travel(n, slowness);
    if (t > 1.02 || f < start) return null;
    const [x, y] = ray(Math.min(1, t), amp);
    return <g><circle cx={x} cy={y} r={24} fill={col} opacity={0.3} /><circle cx={x} cy={y} r={13} fill={col} stroke="#fff" strokeWidth={4} /></g>;
  };
  const extra = f < more - 4 ? 5 * ramp(f, several - 6, several + 20) : mix(5, 30, ramp(f, more - 6, more + 20));
  // two bars: measured distance on each frequency. 36 px per metre of delay.
  const grow = ramp(f, diff, diff + 40);
  const fix = 1 - 0.93 * ramp(f, cancel - 2, cancel + 26);
  const BX = 470;
  const bars = [{ y: 210, col: ORBIT.blue, name: "L1  1575 MHz", m: 5 }, { y: 370, col: ORBIT.amber, name: "L5  1176 MHz", m: 5 * L5 }];
  return (
    <>
      <Svg>
        <defs>
          <linearGradient id="sky5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1B45" /><stop offset="0.45" stopColor="#153A85" /><stop offset="0.8" stopColor="#3A7CCB" /><stop offset="0.88" stopColor="#9CD0F5" /></linearGradient>
          <radialGradient id="iono" gradientUnits="userSpaceOnUse" cx={EX} cy={EY} r={rad(1050)}>
            {([[0, 0], [60, 0], [130, 0.22], [300, 0.55], [480, 0.34], [800, 0.13], [1000, 0.07], [1050, 0]] as const).map(([km, o]) => <stop key={km} offset={rad(km) / rad(1050)} stopColor="#7E8CFF" stopOpacity={o} />)}
          </radialGradient>
          <linearGradient id="veil5" x1="0" x2="1"><stop offset="0" stopColor="#0B1E4A" stopOpacity={0.93} /><stop offset="0.55" stopColor="#0B1E4A" stopOpacity={0.86} /><stop offset="1" stopColor="#0B1E4A" stopOpacity={0} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sky5)" />
        {new Array(60).fill(0).map((_, i) => <circle key={i} cx={random(`qx${i}`) * W} cy={random(`qy${i}`) * 340} r={0.9 + random(`qr${i}`)} fill="#fff" opacity={0.6 * (1 - random(`qy${i}`))} />)}
        <circle cx={EX} cy={EY} r={rad(1050)} fill="url(#iono)" opacity={layer} />
        <g opacity={ramp(f, charged - 6, charged + 16)}>
          {ELECTRONS.map((e, i) => {
            const x = e.x + 12 * Math.sin(f / 26 + e.p) + (f - 300) * 0.08;
            const y = yAt(x, e.km) + 9 * Math.cos(f / 21 + e.p * 2);
            return <circle key={i} cx={x} cy={y} r={e.r} fill={i % 3 ? "#C7CCFF" : "#FFD48A"} opacity={0.5 + 0.4 * Math.sin(f / 9 + e.p * 3)} />;
          })}
        </g>
        {[60, 1000].map((km) => <circle key={km} cx={EX} cy={EY} r={rad(km)} fill="none" stroke="#DCE4FF" strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" opacity={0.85 * ramp(f, high - 2, high + 14)} />)}
        <circle cx={EX} cy={EY} r={rad(0)} fill="#4E8A5B" stroke="#CFEAD0" strokeWidth={5} />
        <circle cx={EX} cy={EY} r={rad(-30)} fill="#3C7550" />
        <rect width={1290} height={H} fill="url(#veil5)" opacity={veil} />
        {/* the straight path it would take, then the real one(s) */}
        <polyline points={path(0, ramp(f, start - 6, cross + 10))} fill="none" stroke="#fff" strokeWidth={solo && bend < 1 ? 5 : 3} strokeDasharray={bend < 1 ? undefined : "3 13"} strokeLinecap="round" opacity={bend < 1 ? 0.95 : 0.75} />
        {bend >= 1 ? <polyline points={path(bend)} fill="none" stroke={ORBIT.blue} strokeWidth={7} strokeLinecap="round" /> : null}
        {split > 0 ? <polyline points={path(mix(bend, bend * L5, split))} fill="none" stroke={ORBIT.amber} strokeWidth={7} strokeLinecap="round" opacity={split} /> : null}
        {bend >= 1 && solo ? pulse(0, 1, "#8FA7DA") : null}
        {pulse(bend, slow, bend < 1 ? "#fff" : ORBIT.blue)}
        {split > 0.5 ? pulse(bend * L5, 1 - (1 - slow) * 1.35, ORBIT.amber) : null}
      </Svg>
      <BlueDot x={PX} y={PY - 6} r={24} at={228} pulse={[start + 46, start + 154, start + 246, start + 338, start + 430, start + 522]} />

      <Label x={110} y={yAt(330, 1000) - 62} at={high} out={several - 18} color={ORBIT.ink}>1,000 km up</Label>
      <Label x={110} y={yAt(330, 60) - 58} at={high + 6} out={several - 18} color="#0B1E4A">60 km up</Label>
      <Text x={110} y={600} at={cue("ionosphere") - 3} out={several - 18} size={100}>Ionosphere</Text>

      <Text x={110} y={230} at={several - 6} out={two - 14} size={170}>+{Math.round(extra)} m</Text>
      <Label x={116} y={430} at={several} out={two - 14} size={38} color={ORBIT.ink}>{f < more - 4 ? "extra distance measured" : "when the sun is active"}</Label>
      <Label x={1600} align="right" y={1010} at={delay + 14} size={30} color="#F4FBF4">bend and delay exaggerated</Label>

      {f >= two - 6 && f < 800 ? (
        <>
          <Svg>
            {bars.map((b, i) => {
              const on = ramp(f, two + i * 10, two + 16 + i * 10);
              const w = b.m * 36 * grow * fix;
              return (
                <g key={i} opacity={on}>
                  <rect x={110} y={b.y + 56} width={(BX - 110) * on} height={44} fill="#5C78B4" />
                  <path d={`M${250} ${b.y + 50}l-12 56M${266} ${b.y + 50}l-12 56`} stroke="#0B1E4A" strokeWidth={7} />
                  <rect x={BX} y={b.y + 56} width={w} height={44} fill={b.col} />
                </g>
              );
            })}
            <line x1={BX} x2={BX} y1={210} y2={500} stroke="#fff" strokeWidth={3} strokeDasharray="4 10" strokeLinecap="round" opacity={ramp(f, diff, diff + 12)} />
            <g opacity={ramp(f, compare - 2, compare + 10) * (1 - ramp(f, cancel - 6, cancel + 4))} stroke="#fff" strokeWidth={4} fill="none">
              <path d={`M${BX + 180} 316V545M${BX + 5 * L5 * 36} 476V545M${BX + 180} 530H${BX + 5 * L5 * 36}`} />
            </g>
          </Svg>
          {bars.map((b, i) => (
            <React.Fragment key={i}>
              <Label x={110} y={b.y} at={two + i * 10} size={36} color={b.col} style={{ whiteSpace: "pre" }}>{b.name}</Label>
              <Text x={BX + b.m * 36 * grow * fix + 20} y={b.y + 42} at={diff + 14} size={64}>+{(b.m * grow * fix) < 1 ? (b.m * grow * fix).toFixed(1) : Math.round(b.m * grow * fix)} m</Text>
            </React.Fragment>
          ))}
          <Label x={BX} y={556} at={compare} out={cancel - 6} size={36} color={ORBIT.ink}>{f < reveal - 2 ? "The gap between them" : "The gap gives away the error"}</Label>
          <Label x={BX} y={510} at={cancel + 20} size={36} color={ORBIT.ink}>true distance</Label>
        </>
      ) : null}
    </>
  );
};
