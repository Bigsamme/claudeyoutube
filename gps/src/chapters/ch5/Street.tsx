import React from "react";
import { random, useCurrentFrame } from "remotion";
import { mix, ramp } from "../../../../templates/remotion/math";
import { SLATE } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { BlueDot, Dial, H, Label, Sat, Svg, W } from "../../kit/ui";

const { cue } = cues("ch5");

/** Building seen square on: bay windows, cornice and shopfront. grow 0..1 raises it from the pavement. */
export const Tower: React.FC<{ x: number; w: number; top: number; base?: number; wall: string; pane: string; trim: string; grow?: number; seed: string; col?: number; row?: number; shop?: string }> = ({ x, w, top, base = 900, wall, pane, trim, grow = 1, seed, col = 72, row = 96, shop }) => {
  const h = (base - top) * grow;
  const y = base - h;
  const cols = Math.floor((w - 24) / col);
  const pad = (w - cols * col) / 2;
  let [a, b] = ["", ""];
  for (let i = 0; i < cols; i++) for (let j = 0; y + 34 + j * row + row * 0.6 < base - (shop ? 104 : 20); j++) {
    const r = `M${x + pad + i * col + col * 0.2} ${y + 34 + j * row}h${col * 0.6}v${row * 0.56}h${-col * 0.6}z`;
    if (random(`${seed}${i},${j}`) < 0.24) b += r;
    else a += r;
  }
  if (h < 4) return null;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={wall} />
      <path d={a} fill={pane} stroke={trim} strokeWidth={3} />
      <path d={b} fill="#F3E4B8" stroke={trim} strokeWidth={3} />
      <rect x={x - 9} y={y - 12} width={w + 18} height={20} fill={trim} />
      {shop && h > 120 ? (
        <g>
          <rect x={x + 22} y={base - 82} width={w - 44} height={82} fill="#3D5268" />
          <rect x={x + 34} y={base - 66} width={w - 68} height={56} fill="#CFE3EE" />
          <path d={new Array(Math.floor((w - 44) / 34)).fill(0).map((_, i) => `M${x + 22 + i * 34} ${base - 92}h17v26h-17z`).join("")} fill={shop} />
          <path d={new Array(Math.floor((w - 44) / 34)).fill(0).map((_, i) => `M${x + 39 + i * 34} ${base - 92}h17v26h-17z`).join("")} fill="#fff" />
        </g>
      ) : null}
    </g>
  );
};

export const Person: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d="M-5 -26L-8 0M5 -26L8 0" stroke="#22344A" strokeWidth={8} />
    <path d="M0 -50V-28" stroke="#D2493A" strokeWidth={18} />
    <path d="M4 -52L16 -42L20 -52" stroke="#D2493A" strokeWidth={6} />
    <circle cx={1} cy={-71} r={9} fill="#C98F6B" /><path d="M-8 -73a9 9 0 0 1 17 -3" stroke="#3A2A22" strokeWidth={5} />
  </g>
);

const FrontCar: React.FC<{ x: number; col: string; k: number }> = ({ x, col, k }) => (
  <g transform={`translate(${x} 910) scale(${k})`}>
    <rect x={-27} y={-10} width={11} height={12} rx={3} fill="#1C2733" /><rect x={16} y={-10} width={11} height={12} rx={3} fill="#1C2733" />
    <path d="M-30 -8V-26L-22 -46H22L30 -26V-8Z" fill={col} strokeLinejoin="round" stroke={col} strokeWidth={4} />
    <path d="M-23 -27L-18 -42H18L23 -27Z" fill="#D4E7F2" />
    <circle cx={-22} cy={-17} r={4.5} fill="#FFF3C4" /><circle cx={22} cy={-17} r={4.5} fill="#FFF3C4" />
  </g>
);

// Street section: canyon walls at x = 760 and 1180, you on the left pavement.
const P: [number, number] = [826, 858];
const S: [number, number] = [640, 100];
const WALL = 1180;
const Q: [number, number] = [2 * WALL - P[0], P[1]]; // you, mirrored in the glass
const HIT: [number, number] = [WALL, mix(S[1], Q[1], (WALL - S[0]) / (Q[0] - S[0]))];
const direct = Math.hypot(P[0] - S[0], P[1] - S[1]);
const bounced = Math.hypot(Q[0] - S[0], Q[1] - S[1]);
const D: [number, number] = [1010, 96];

const Ray: React.FC<{ pts: [number, number][]; t: number; col: string; w?: number; dash?: string }> = ({ pts, t, col, w = 6, dash }) => {
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = L.reduce((a, b) => a + b, 0) * t;
  const out = [pts[0]];
  L.forEach((l, i) => {
    if (left <= 0) return;
    const u = Math.min(1, left / l);
    out.push([mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u)]);
    left -= l;
  });
  return t <= 0 ? null : <polyline points={out.map((p) => p.join(",")).join(" ")} fill="none" stroke={col} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />;
};

export const Street: React.FC = () => {
  const f = useCurrentFrame();
  const [cities, tall, block, bounce, refl, longer, thinks, further, jumps] = [cue("cities"), cue("Tall buildings"), cue("block some"), cue("bounce"), cue("A reflected"), cue("longer path"), cue("your phone thinks"), cue("further away"), cue("jumps")];
  const zoom = mix(1.03, 1, ramp(f, 785, 900)) * mix(1, 0.7, ramp(f, thinks - 14, thinks + 30));
  const up = (d: number) => ramp(f, cities - 34 + d, cities + 14 + d);
  const tallUp = (d: number) => mix(0.55, 1, ramp(f, tall - 6 + d, tall + 26 + d)) * up(d);
  const away = ramp(f, thinks + 8, further + 14);
  const u = [(S[0] - P[0]) / direct, (S[1] - P[1]) / direct];
  const gd = mix(direct, bounced, away);
  const ghost: [number, number] = [P[0] + u[0] * gd, P[1] + u[1] * gd];
  const j = ramp(f, jumps - 2, jumps + 14);
  const back = ramp(f, jumps + 42, jumps + 54);
  const hop = j * (1 - back);
  const dotX = mix(P[0], 1116, hop);
  const dotY = P[1] - 110 * Math.sin(Math.PI * hop) * (hop < 1 ? 1 : 0);
  const blocked = [{ s: [150, 290] as [number, number], x: 330 }, { s: [1765, 230] as [number, number], x: 1620 }];
  const go = (t: number) => ((f + t) % 40) / 40;
  const bounceT = ramp(f, bounce - 6, bounce + 34);
  const [mx, my] = go(0) < (HIT[0] - S[0]) / (Q[0] - S[0]) ? [mix(S[0], Q[0], go(0)), mix(S[1], Q[1], go(0))] : [2 * WALL - mix(S[0], Q[0], go(0)), mix(S[1], Q[1], go(0))];
  const X = (x: number) => 960 + (x - 960) * zoom;
  const Y = (y: number) => 1010 + (y - 1010) * zoom;
  return (
    <>
      <Svg style={{ background: "linear-gradient(#B9D8F1, #E6F0F7 70%, #F3F2EA)" }}>
        <g transform={`translate(960 1010) scale(${zoom}) translate(-960 -1010)`}>
          {[[300, 250, 90], [1500, 180, 70], [980, 330, 60]].map(([x, y, r], i) => <g key={i} fill="#fff" opacity={0.7} transform={`translate(${x + (f - 785) * (0.12 + i * 0.05)} ${y})`}><ellipse rx={r * 2} ry={r * 0.36} /><ellipse cx={-r * 0.4} cy={-r * 0.3} rx={r * 0.8} ry={r * 0.45} /><ellipse cx={r * 0.6} cy={-r * 0.2} rx={r * 0.6} ry={r * 0.35} /></g>)}
          {new Array(15).fill(0).map((_, i) => {
            const h = 180 + 330 * random(`bg${i}`);
            const g = up(i % 5);
            return <rect key={i} x={-420 + i * 190} y={900 - h * g} width={176} height={h * g} fill={i % 2 ? "#BACCDC" : "#C6D5E2"} />;
          })}
          <Tower x={-440} w={420} top={520} wall="#B7C2CC" pane="#8FA9BF" trim="#8C9CAB" grow={up(2)} seed="a" />
          <Tower x={0} w={300} top={560} wall="#CDBFAF" pane="#93AABD" trim="#A08F7D" grow={up(4)} seed="b" />
          <Tower x={1650} w={300} top={500} wall="#C2CBD2" pane="#93AABD" trim="#909FAD" grow={up(5)} seed="c" />
          <Tower x={1970} w={420} top={600} wall="#CDBFAF" pane="#8FA9BF" trim="#A08F7D" grow={up(7)} seed="d" />
          <Tower x={330} w={430} top={262} wall="#C98E6E" pane="#7F9DB6" trim="#8E5A42" grow={tallUp(0)} seed="e" shop="#2F6FB5" />
          <Tower x={WALL} w={440} top={150} wall="#7FA3BE" pane="#A9CCE2" trim="#56788F" grow={tallUp(5)} seed="f" shop="#C2453A" col={62} row={84} />
          <rect x={-600} y={900} width={3120} height={400} fill="#8B98A4" />
          <rect x={870} y={910} width={200} height={400} fill="#5B6875" /><rect x={-600} y={930} width={3120} height={400} fill="#6E7A85" />
          <rect x={870} y={910} width={200} height={26} fill="#4C5864" />
          <FrontCar x={922} col="#2F6FB5" k={1 + 0.04 * Math.sin(f / 14)} /><FrontCar x={1022} col="#E0A436" k={1 + 0.04 * Math.cos(f / 17)} />
          {[790, 1158].map((x) => <g key={x}><rect x={x - 4} y={840} width={8} height={62} fill="#7A5A41" /><circle cx={x} cy={822} r={x < 1000 ? 25 : 20} fill="#74B27A" /></g>)}

          {/* blocked */}
          {blocked.map(({ s, x }, i) => {
            const y = mix(s[1], P[1], (x - s[0]) / (P[0] - s[0]));
            const t = ramp(f, block - 8 + i * 8, block + 8 + i * 8);
            const c = ramp(f, block + 6 + i * 8, block + 16 + i * 8);
            return (
              <g key={i}>
                <Ray pts={[s, [x, y]]} t={t} col={SLATE.red} />
                <Ray pts={[[x, y], P]} t={c} col="#fff" w={3} dash="3 14" />
                <circle cx={x} cy={y} r={27 * c} fill={SLATE.red} stroke="#fff" strokeWidth={5} />
                <path d={`M${x - 10} ${y - 10}l20 20M${x + 10} ${y - 10}l-20 20`} stroke="#fff" strokeWidth={6} opacity={c} strokeLinecap="round" />
                <Sat x={s[0]} y={s[1]} size={130} rot={i ? 40 : -40} opacity={ramp(f, 806, 820) * (1 - 0.35 * c)} />
              </g>
            );
          })}
          {/* the one clean signal */}
          <Ray pts={[D, P]} t={ramp(f, 846, 866)} col={SLATE.green} />
          <circle cx={mix(D[0], P[0], go(12))} cy={mix(D[1], P[1], go(12))} r={11} fill="#fff" stroke={SLATE.green} strokeWidth={5} opacity={f > 866 ? 1 : 0} />
          <Sat x={D[0]} y={D[1]} size={130} opacity={ramp(f, 800, 814)} rot={8} />
          {/* reflected */}
          <Ray pts={[HIT, Q]} t={ramp(f, longer - 4, longer + 24)} col="#fff" w={5} dash="4 15" />
          <Ray pts={[S, HIT, P]} t={bounceT} col="#B25A00" w={8} />
          {bounceT >= 1 ? <circle cx={mx} cy={my} r={12} fill="#fff" stroke="#B25A00" strokeWidth={5} /> : null}
          <g opacity={ramp(f, bounce + 12, bounce + 20)}><rect x={WALL - 5} y={HIT[1] - 62} width={10} height={124} rx={5} fill="#fff" /></g>
          {away > 0 ? (
            <g>
              <Ray pts={[P, ghost]} t={1} col="#B25A00" w={4} dash="3 13" />
              <g opacity={0.6}><Sat x={ghost[0]} y={ghost[1]} size={150} rot={-14} /></g>
            </g>
          ) : null}
          <Sat x={S[0]} y={S[1]} size={130} rot={-14} opacity={ramp(f, 803, 817)} />
          <Person x={P[0] - 18} y={900} />
          {hop > 0 ? <path d={`M${P[0]} ${P[1]}Q971 ${P[1] - 190} 1116 ${P[1]}`} fill="none" stroke="#1673FF" strokeWidth={6} strokeDasharray="3 13" strokeLinecap="round" opacity={hop} /> : null}
        </g>
      </Svg>
      <BlueDot x={X(dotX)} y={Y(dotY)} r={20} at={cities} pulse={[jumps + 14, jumps + 54]} accuracy={0} />
      {f >= refl - 6 ? (
        <Chip x={X(WALL) + 34} y={Y(HIT[1]) - 34} at={refl}>{f < longer - 2 ? "reflected" : "reflected, longer path"}</Chip>
      ) : null}
      <Chip x={X(1650)} y={Y(326) + 44} at={block + 14} out={thinks - 14}>blocked</Chip>
      {f >= further - 8 ? <Chip x={X(ghost[0]) - 520} y={Y(ghost[1]) - 32} at={further - 2}>where your phone puts it</Chip> : null}
    </>
  );
};

/** Label on a white plate, for words that sit over artwork. */
export const Chip: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode }> = ({ x, y, at, out, children }) => (
  <Label x={x} y={y} at={at} out={out} size={34} color={SLATE.ink} style={{ background: "#FBFDFF", borderRadius: 18, padding: "10px 24px 11px", boxShadow: "0 8px 22px rgba(20,38,60,0.2)" }}>{children}</Label>
);

// ---- opening picture: a clean line from satellite to phone, until the world arrives ----
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const world = cue("the real world") + 2;
  const clocks = cue("perfect clocks") - 3;
  const [a, b]: [number, number][] = [[1690, 150], [1330, 846]];
  const g = (d: number) => ramp(f, world - 8 + d, world + 26 + d);
  const go = (f % 36) / 36;
  const hitT = (398 - a[1]) / (b[1] - a[1]); // the roof of the blue building
  const stop = ramp(f, world, world + 22);
  const goT = Math.min(go, mix(1, hitT, stop));
  return (
    <Svg style={{ background: "linear-gradient(#BCD9F0, #E4ECF4 62%, #EDF1F2)" }}>
      <g opacity={0.9}>{[[1180, 250, 60], [420, 170, 80]].map(([x, y, r], i) => <g key={i} fill="#fff" opacity={0.75} transform={`translate(${x + f * 0.2} ${y})`}><ellipse rx={r * 2} ry={r * 0.36} /><ellipse cx={-r * 0.4} cy={-r * 0.3} rx={r * 0.8} ry={r * 0.45} /></g>)}</g>
      <path d={`M0 842C300 780 620 812 900 838S1500 800 1920 826V1080H0Z`} fill="#C3D8C4" />
      <rect y={895} width={W} height={H - 895} fill="#A9C4AC" />
      <rect y={905} width={W} height={H} fill="#8FA995" />
      <Ray pts={[a, [mix(a[0], b[0], mix(1, hitT, stop)), mix(a[1], b[1], mix(1, hitT, stop))]]} t={1} col={stop > 0.4 ? SLATE.red : SLATE.blue} w={6} />
      <Ray pts={[a, b]} t={1} col="#fff" w={3} dash="3 14" />
      <circle cx={mix(a[0], b[0], goT)} cy={mix(a[1], b[1], goT)} r={12} fill="#fff" stroke={stop > 0.4 ? SLATE.red : SLATE.blue} strokeWidth={6} />
      <Tower x={1010} w={250} top={560} wall="#CDBFAF" pane="#93AABD" trim="#A08F7D" grow={g(6)} seed="i1" />
      <Tower x={1400} w={230} top={410} wall="#7FA3BE" pane="#A9CCE2" trim="#56788F" grow={g(0)} seed="i2" shop="#C2453A" col={62} row={84} />
      <Tower x={1650} w={290} top={590} wall="#C98E6E" pane="#7F9DB6" trim="#8E5A42" grow={g(10)} seed="i3" shop="#2F6FB5" />
      <Tower x={700} w={280} top={680} wall="#B7C2CC" pane="#8FA9BF" trim="#8C9CAB" grow={g(12)} seed="i4" />
      <g opacity={ramp(f, world - 20, world + 16) * 0.75}>
        {[0, 1, 2].map((i) => <path key={i} d={`M-40 ${270 + i * 34}${new Array(9).fill(0).map((_, k) => `Q${k * 240 + 80} ${270 + i * 34 + (k % 2 ? 30 : -30) * Math.sin(f / 24 + i)} ${k * 240 + 200} ${270 + i * 34}`).join("")}`} fill="none" stroke="#7E8CFF" strokeWidth={15 - i * 3} strokeLinecap="round" opacity={0.5 - i * 0.1} />)}
      </g>
      <g opacity={ramp(f, clocks, clocks + 10) * (1 - ramp(f, world - 12, world))}>
        <Dial x={1470} y={190} r={92} turn={f / 60} /><Dial x={1130} y={800} r={92} turn={f / 60} />
      </g>
      <Sat x={a[0]} y={a[1]} size={210} rot={24} />
      <Person x={b[0] - 26} y={905} k={1.15} />
    </Svg>
  );
};
