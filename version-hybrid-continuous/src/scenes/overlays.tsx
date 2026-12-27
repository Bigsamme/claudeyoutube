import React from "react";
import { useCurrentFrame } from "remotion";
import { clamp01, hit, ramp, TAU } from "../math";
import { at } from "../track";
import { Label, Line } from "../Kinetic";

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", opacity }}>
    {children}
  </svg>
);

/** Polyline that draws itself on. */
const Draw: React.FC<{ d: string; t: number; width?: number; color?: string }> = ({ d, t, width = 3, color = "#FFA51F" }) =>
  t <= 0 ? null : <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />;

export const HookType: React.FC = () => (
  <>
    <Line text="Your brain already" top={1350} size={138} at={-20} />
    <Line text="has a lock for this." top={1490} size={138} at={-20} />
  </>
);

export const MoleculeType: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Line text="THC" top={1290} size={330} at={0} tracking="-0.03em" />
      <Label text="C₂₁H₃₀O₂" top={1655} left={98} at={15} size={60} />
      <Svg opacity={1 - ramp(frame, 52, 57)}>
        {/* The rule extends as each group of bonds snaps in. */}
        {[0, 15, 30].map((b, i) => (
          <Draw key={b} d={`M ${98 + i * 154} 1640 H ${98 + (i + 1) * 154}`} t={ramp(frame, b, b + 6)} />
        ))}
      </Svg>
    </>
  );
};

export const LockType: React.FC = () => {
  const frame = useCurrentFrame();
  const [x, y] = at(frame + 120).hero;
  const lock = ramp(frame, 44, 60, (t) => t * t * t);
  return (
    <>
      <Svg opacity={1 - ramp(frame, 100, 106)}>
        {/* Docking arcs close around the pocket and meet on the hit. */}
        {[0, 1, 2].map((i) => {
          const r = 118 + i * 34 + 70 * (1 - lock);
          const sweep = (0.18 + 0.72 * lock) * TAU * 0.5;
          const a0 = i * 2.1 + frame * 0.03 * (i % 2 ? -1 : 1) * (1 - lock) + lock * i * 0.4;
          const p = (a: number) => `${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`;
          return <path key={i} d={`M ${p(a0)} A ${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${p(a0 + sweep)}`} fill="none" stroke="#FFD08A" strokeWidth={3} opacity={(0.25 + 0.5 * lock + 0.4 * hit(frame, 60, 8)) * ramp(frame, 22, 32) * (1 - ramp(frame, 74, 88))} />;
        })}
      </Svg>
      <Label text="CB1 RECEPTOR" top={1255} left={98} at={30} size={48} tracking="0.04em" />
      <Line text="It mimics anandamide," top={1328} size={122} at={0} />
      <Line text="a molecule you make" top={1490} left={94} size={88} at={30} color="#C9C1B2" tracking="-0.01em" />
      <Line text="yourself." top={1580} left={94} size={88} at={45} color="#C9C1B2" tracking="-0.01em" />
    </>
  );
};

const REGIONS = [
  { text: "MEMORY", at: 30, x: 130, y: 424, up: false, top: 330, left: 90 },
  { text: "COORDINATION", at: 60, x: 130, y: 1296, up: false, top: 1306, left: 90 },
  { text: "EMOTION", at: 90, x: 950, y: 424, up: true, top: 330, right: 90 },
  { text: "REWARD", at: 120, x: 950, y: 1296, up: false, top: 1306, right: 90 },
];

export const BrainType: React.FC = () => {
  const frame = useCurrentFrame();
  const spots = at(frame + 240).spots ?? [];
  return (
    <>
      <Svg opacity={1 - ramp(frame, 150, 158)}>
        {REGIONS.map((r, i) => {
          const [x, y] = spots[i];
          const run = Math.min(Math.abs(r.x - x), Math.abs(r.y - y));
          const sx = Math.sign(r.x - x) * run;
          const sy = Math.sign(r.y - y) * run;
          const mid = r.up ? `${x} ${r.y - sy}` : `${x + sx} ${y + sy}`;
          return (
            <g key={r.text}>
              <Draw d={`M ${x} ${y} L ${mid} L ${r.x} ${r.y}`} t={ramp(frame, r.at, r.at + 7)} />
              {frame >= r.at ? <circle cx={x} cy={y} r={14 + 60 * (1 - hit(frame, r.at, 6))} fill="none" stroke="#FFD08A" strokeWidth={3} opacity={hit(frame, r.at, 9)} /> : null}
              {frame >= r.at ? <circle cx={x} cy={y} r={13} fill="none" stroke="#FFF0D0" strokeWidth={2.5} /> : null}
            </g>
          );
        })}
      </Svg>
      {REGIONS.map((r) => (
        <Label key={r.text} text={r.text} top={r.top} left={r.left} right={r.right} at={r.at} size={66} color="#F2EBDD" />
      ))}
    </>
  );
};

export const TimeType: React.FC = () => {
  const frame = useCurrentFrame();
  const stretch = ramp(frame, 30, 100);
  return (
    <>
      <Line text="A minute can feel" top={1375} size={122} at={0} />
      <Line text="longer than a minute." top={1505} size={122} at={15} color="#FFA51F" tracking={`${-0.03 + 0.035 * stretch}em`} />
      <Svg opacity={ramp(frame, 12, 18) * (1 - ramp(frame, 111, 117))}>
        {/* A ruler whose seconds drift apart while the beat ticks underneath stay even. */}
        {new Array(31).fill(0).map((_, i) => {
          const u = i / 30;
          const x = 94 + 890 * (u * (1 - stretch) + Math.pow(u, 1) * (1 + 1.9 * u) * stretch);
          return x < 990 ? <rect key={i} x={x} y={1690 - (i % 5 ? 16 : 30)} width={3} height={i % 5 ? 16 : 30} fill="#FFA51F" opacity={0.9} /> : null;
        })}
        {new Array(9).fill(0).map((_, i) => (
          <rect key={i} x={94 + i * 111} y={1702} width={3} height={16 + 16 * (Math.floor(frame / 15) % 9 === i ? hit(frame % 15, 0, 5) : 0)} fill="#F2EBDD" opacity={0.7} />
        ))}
      </Svg>
    </>
  );
};

// 70 BPM accelerating to 120 BPM, matching the heart and the soundtrack.
const BEATS = [0, 24, 43, 60, 75, 90, 105];
const pulse = (t: number) => {
  // One heartbeat on a monitor: small rise, sharp spike, dip, slow recovery wave.
  const g = (c: number, w: number, h: number) => h * Math.exp(-(((t - c) / w) ** 2));
  return g(-3, 1.1, 10) + g(0, 0.55, 78) + g(1.4, 0.6, -26) + g(6.5, 1.9, 16);
};

export const BodyType: React.FC = () => {
  const frame = useCurrentFrame();
  const pts: string[] = [];
  for (let x = 0; x <= 900; x += 4) {
    const t = (x / 900) * 116;
    if (t > frame) break;
    const y = BEATS.reduce((s, b) => s + pulse(t - b), 0);
    pts.push(`${90 + x} ${1318 - y}`);
  }
  const [hx, hy] = (pts[pts.length - 1] ?? "90 1318").split(" ").map(Number);
  return (
    <>
      <Svg opacity={1 - ramp(frame, 110, 116)}>
        <polyline points={pts.join(" ")} fill="none" stroke="#FFA51F" strokeWidth={4} strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={9} fill="#FFE9C4" />
      </Svg>
      <Line text="+20–50 BPM" top={1340} size={190} at={3} tracking="-0.03em" />
      <Label text="DRY MOUTH" top={1580} left={98} at={75} />
      <Label text="RED EYES" top={1580} right={98} at={90} />
    </>
  );
};

export const OnsetType: React.FC = () => {
  const frame = useCurrentFrame();
  const rec = at(frame + 720);
  return (
    <>
      <Svg opacity={ramp(frame, 3, 9) * (1 - ramp(frame, 106, 112))}>
        {(rec.lanes ?? []).map(([a, b], i) => {
          const run = rec.runners?.[i] ?? a;
          return (
            <g key={i}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#F2EBDD" strokeWidth={2.5} opacity={0.55} />
              {new Array(9).fill(0).map((_, k) => {
                const u = k / 8;
                const on = frame >= k * 15;
                return <line key={k} x1={a[0] + (b[0] - a[0]) * u} x2={a[0] + (b[0] - a[0]) * u} y1={a[1] + (b[1] - a[1]) * u} y2={a[1] + (b[1] - a[1]) * u + (on ? 20 : 12)} stroke={on ? "#FFA51F" : "#F2EBDD"} strokeWidth={3} opacity={on ? 0.95 : 0.5} />;
              })}
              <line x1={run[0]} x2={run[0]} y1={run[1]} y2={a[1]} stroke="#FFD08A" strokeWidth={2.5} strokeDasharray="6 8" opacity={0.8} />
            </g>
          );
        })}
      </Svg>
      <Line text="Inhaled: minutes." top={205} size={124} at={0} />
      <Line text="Edibles:" top={915} size={124} at={15} />
      <Line text="30 min–2 hrs." top={1040} size={124} at={18} />
    </>
  );
};

export const CloseType: React.FC = () => {
  const frame = useCurrentFrame();
  const [x, y] = at(frame + 840).hero;
  const t = clamp01(ramp(frame, 4, 30, (k) => k * k));
  return (
    <>
      <Svg>
        {/* A ring winds shut around the last particle, closing on the final hit. */}
        <circle cx={x} cy={y} r={150 - 34 * t} fill="none" stroke="#FFC46A" strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} transform={`rotate(-90 ${x} ${y})`} opacity={0.7 + 0.3 * hit(frame, 30, 8)} />
      </Svg>
      <Line text="Same lock." top={1280} size={150} at={0} hold />
      <Line text="Different night." top={1430} size={150} at={9} color="#FFA51F" hold />
      <Label text="DOSE · METHOD · PERSON" top={1650} left={96} at={15} size={50} color="#C9C1B2" hold />
    </>
  );
};
