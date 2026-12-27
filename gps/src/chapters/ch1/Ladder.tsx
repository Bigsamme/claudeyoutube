import React from "react";
import { random, useCurrentFrame } from "remotion";
import { hit, mix, ramp } from "../../../../templates/remotion/math";
import { PAPER } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { BlueDot, Dial, H, Label, sans, serif, Svg, Text, W } from "../../kit/ui";

const { cue } = cues("ch1");
const NY = [-74.006, 40.7128];
const km = ([lon, lat]: number[]) => [(lon - NY[0]) * 83.4 * 1000, (lat - NY[1]) * 111.2 * 1000]; // metres east, north
// Hand-simplified coast, New Jersey to Maine
const COAST = [[-74.1, 39.4], [-74.0, 40.45], [-74.25, 40.48], [-74.06, 40.64], [-74.02, 40.7], [-73.93, 40.79], [-73.79, 40.82], [-73.6, 41.0], [-73.18, 41.16], [-72.91, 41.26], [-72.37, 41.27], [-72.09, 41.32], [-71.86, 41.31], [-71.48, 41.36], [-71.42, 41.5], [-71.38, 41.77], [-71.25, 41.65], [-71.2, 41.49], [-71.0, 41.51], [-70.72, 41.73], [-70.67, 41.52], [-70.28, 41.63], [-69.95, 41.67], [-69.93, 41.85], [-70.05, 42.04], [-70.2, 42.08], [-70.02, 41.9], [-70.02, 41.78], [-70.28, 41.73], [-70.52, 41.78], [-70.6, 41.95], [-70.7, 42.2], [-71.02, 42.32], [-70.95, 42.45], [-70.6, 42.65], [-70.8, 42.82], [-70.72, 43.07], [-70.55, 43.3], [-70.2, 43.6], [-70, 45], [-80, 45], [-80, 39.4]].map(km);
const ISLES = [
  [[-74.03, 40.6], [-73.95, 40.57], [-73.6, 40.58], [-73.0, 40.66], [-72.5, 40.83], [-71.86, 41.07], [-72.28, 41.02], [-72.45, 40.94], [-72.6, 40.93], [-72.28, 41.15], [-72.65, 40.99], [-73.1, 40.95], [-73.6, 40.9], [-73.76, 40.79], [-73.97, 40.7]],
  [[-70.83, 41.36], [-70.6, 41.47], [-70.46, 41.36]], [[-70.2, 41.29], [-70.0, 41.33], [-69.97, 41.25]],
].map((p) => p.map(km));
const HUDSON = [[-74.02, 40.7], [-73.92, 41.0], [-73.96, 41.35], [-73.94, 41.75], [-73.78, 42.4], [-73.72, 42.8], [-73.6, 43.3]].map(km);
const BOSTON = km([-71.0589, 42.3601]);

// Stages: 0 = 300 km, 1 = 300 m, 2 = 30 cm. The red bar is always the error; the world grows around it.
const Z1 = [cue("millionth") - 4, cue("hundred meters")];
const Z2 = [cue("billionth of") + 2, cue("thirty centimeters") - 4];
const BAR = [1000, 800, 1500];
const ANG = [(Math.atan2(BOSTON[1], BOSTON[0]) * 180) / Math.PI, 90, 0];
const FX = [880, 1010, 210];
const FY = [900, 975, 720];
const pick = (v: number[], u: number) => (u < 1 ? mix(v[0], v[1], u) : mix(v[1], v[2], u - 1));
const DIST = ["300 km", "30 km", "3 km", "300 m", "30 m", "3 m", "30 cm"];

/** One unbroken zoom, a million to one, from New York and Boston to a ruler. */
export const Ladder: React.FC = () => {
  const f = useCurrentFrame();
  const e = (t: number) => t * t * (3 - 2 * t);
  const u = ramp(f, Z1[0], Z1[1], e) + ramp(f, Z2[0], Z2[1], e);
  const S = pick(BAR, u) / (3e5 * 10 ** (-3 * u)); // px per metre
  const [fx, fy] = [pick(FX, u), pick(FY, u)];
  const ang = ((u < 1 ? pick(ANG, u) : ANG[1] * (1 - ramp(u, 1, 1.6))) * Math.PI) / 180;
  const X = (m: number) => fx + m * S;
  const Y = (m: number) => fy - m * S;
  const poly = (p: number[][]) => `M${p.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("L")}`;
  const mapOn = 1 - ramp(Math.log10(S / (1000 / 3e5)), 0.5, 1.5, (t) => t);
  const drawn = ramp(f, cue("hundred kilometers") - 24, cue("hundred kilometers") + 4);
  const len = pick(BAR, u) * drawn;
  const [ex, ey] = [fx + Math.cos(ang) * len, fy - Math.sin(ang) * len];
  const dec = Math.min(6, Math.round(u * 3));
  const towerS = S / (800 / 300);
  const towerOn = ramp(towerS, 0.02, 0.06, (t) => t) * (1 - ramp(towerS, 6, 30, (t) => t));
  const rulerS = S / 5000;
  const swell = ramp(f, cue("big distances") - 6, cue("big distances") + 16) * (1 - ramp(f, cue("Get the") - 4, cue("thousandth of") - 6));
  const intro = 1 - ramp(f, cue("Get the") + 4, cue("thousandth of") - 8);
  const phone = ramp(f, cue("About the") - 4, cue("length of a") + 6);
  const decades = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  return (
    <>
      <Svg>
        {/* graph paper that keeps its decades through the zoom */}
        <g stroke={PAPER.line}>
          {decades.map((k) => {
            const g = 10 ** k * S;
            const o = ramp(g, 14, 90, (t) => t) * 0.55 * (1 - ramp(g, 1200, 6000, (t) => t));
            if (o <= 0 || g < 14) return null;
            const nX = Math.ceil(W / g) + 1, nY = Math.ceil(H / g) + 1;
            return <g key={k} opacity={o} strokeWidth={1.6}>
              {new Array(nX).fill(0).map((_, i) => { const x = (((fx % g) + g) % g) + i * g; return x < W ? <line key={i} x1={x} x2={x} y1={0} y2={H} /> : null; })}
              {new Array(nY).fill(0).map((_, i) => { const y = (((fy % g) + g) % g) + i * g; return y < H ? <line key={i} y1={y} y2={y} x1={0} x2={W} /> : null; })}
            </g>;
          })}
        </g>
        {mapOn > 0 ? <g opacity={mapOn} strokeLinejoin="round">
          <rect width={W} height={H} fill="#BFD6E2" />
          <path d={`${poly(COAST)}Z`} fill="#F1E6CF" stroke={PAPER.ink} strokeWidth={4} />
          {ISLES.map((p, i) => <path key={i} d={`${poly(p)}Z`} fill="#F1E6CF" stroke={PAPER.ink} strokeWidth={4} />)}
          <path d={poly(HUDSON)} fill="none" stroke="#7FA9BF" strokeWidth={6} />
          <circle cx={X(BOSTON[0])} cy={Y(BOSTON[1])} r={11} fill={PAPER.panel} stroke={PAPER.ink} strokeWidth={5} />
          <text x={X(BOSTON[0]) - 22} y={Y(BOSTON[1]) - 34} textAnchor="end" fontFamily={serif} fontSize={54} fill={PAPER.ink}>Boston</text>
          <text x={fx - 40} y={fy + 22} textAnchor="end" fontFamily={serif} fontSize={54} fill={PAPER.ink}>New York</text>
          {swell > 0 ? <circle cx={fx} cy={fy} r={30 + swell * 560} fill={PAPER.red} fillOpacity={0.14} stroke={PAPER.red} strokeWidth={5} /> : null}
        </g> : null}

        {/* the Chrysler Building, 319 m, at the bar's own scale */}
        {towerOn > 0 ? <g opacity={towerOn} strokeLinejoin="round" stroke={PAPER.ink} strokeWidth={Math.min(4, 4 * towerS ** 0.5)}>
          {new Array(9).fill(0).map((_, i) => { const w = 34 + 16 * random(`nw${i}`), h = 34 + 95 * random(`nh${i}`); const x = [30, 66, 190, 232, 280, 325, -330, -380, -430][i]; return <rect key={i} x={X(x)} y={Y(h)} width={w * S} height={h * S} fill="#E3D5B8" strokeOpacity={0.45} />; })}
          <path d={`${poly([[80, 0], [80, 55], [86, 55], [86, 95], [93, 95], [93, 205], [94, 222], [98, 245], [104, 262], [108.5, 282], [110, 319], [111.5, 282], [116, 262], [122, 245], [126, 222], [127, 205], [127, 95], [134, 95], [134, 55], [140, 55], [140, 0]])}Z`} fill="#D9E1E6" />
          {towerS > 0.3 && towerS < 4 ? <g fill="none" strokeOpacity={0.75}>
            {[97, 101, 105, 110, 115, 119, 123].map((x) => <line key={x} x1={X(x)} x2={X(x)} y1={Y(8)} y2={Y(203)} strokeWidth={2.5} strokeDasharray="9 6" />)}
            {[205, 219, 233, 246, 257].map((y, i) => { const w = (16 - i * 2.6) * S; return <path key={y} d={`M${X(110) - w} ${Y(y)}A${w} ${w * 1.15} 0 0 1 ${X(110) + w} ${Y(y)}`} fill={i % 2 ? "#F1D9A0" : "#EEF3F5"} strokeWidth={3} />; })}
          </g> : null}
          <line x1={X(-900)} x2={X(900)} y1={fy} y2={fy} strokeWidth={5} />
        </g> : null}

        {/* someone 1.75 m tall, passed on the way down */}
        {S > 12 && S < 300 ? <g transform={`translate(${X(1.7)} ${fy}) scale(${S})`} opacity={ramp(S, 12, 40) * (1 - ramp(S, 150, 300))} fill={PAPER.blue}>
          <circle cy={-1.62} r={0.13} /><path d="M-0.23 -1.44H0.23L0.26 -0.85H0.17L0.15 0H0.02L0 -0.8L-0.02 0H-0.15L-0.17 -0.85H-0.26Z" stroke={PAPER.blue} strokeWidth={0.04} strokeLinejoin="round" />
        </g> : null}

        {/* a 30 cm ruler with real centimetres, and a phone beside it */}
        {rulerS > 0.02 ? <g opacity={ramp(rulerS, 0.02, 0.08)}>
          <rect x={X(-0.006)} y={Y(-0.007)} width={0.312 * S} height={0.034 * S} rx={0.001 * S} fill="#F0C96E" stroke={PAPER.ink} strokeWidth={4 * Math.min(1, rulerS)} />
          {rulerS > 0.35 ? <g stroke={PAPER.ink}>
            {new Array(301).fill(0).map((_, i) => <line key={i} x1={X(i / 1000)} x2={X(i / 1000)} y1={Y(-0.007)} y2={Y(-0.007 - (i % 10 === 0 ? 0.0095 : i % 5 === 0 ? 0.0065 : 0.0042))} strokeWidth={i % 10 === 0 ? 3.5 : 1.6} />)}
            {new Array(31).fill(0).map((_, i) => <text key={`n${i}`} x={X(i / 100)} y={Y(-0.0245)} textAnchor="middle" stroke="none" fontFamily={sans} fontWeight={600} fontSize={32 * rulerS} fill={PAPER.ink} opacity={ramp(f, cue("About the") + i * 0.8 - 18, cue("About the") + i * 0.8 - 8)}>{i}</text>)}
          </g> : null}
        </g> : null}
        {phone > 0 ? <g opacity={phone} transform={`translate(${X(0.141)} ${Y(0.0125) - 0.072 * S - 40 * (1 - phone)})`}>
          <rect width={0.15 * S} height={0.072 * S} rx={0.009 * S} fill={PAPER.ink} /><rect x={12} y={12} width={0.15 * S - 24} height={0.072 * S - 24} rx={0.0075 * S} fill="#DCE8EE" />
          <text x={0.075 * S} y={0.036 * S + 18} textAnchor="middle" fontFamily={serif} fontSize={56} fill={PAPER.ink}>A phone, 15 cm</text>
        </g> : null}

        {/* the error itself */}
        {drawn > 0 ? <g stroke={PAPER.red} strokeLinecap="round" fill="none">
          <line x1={fx} y1={fy} x2={ex} y2={ey} strokeWidth={12 + 5 * Math.max(hit(f, Z1[1]), hit(f, Z2[1]))} />
          <circle cx={ex} cy={ey} r={17} fill={PAPER.red} stroke="#fff" strokeWidth={5} />
        </g> : null}
        {intro > 0 && f > cue("So tiny") - 14 ? <g opacity={intro * ramp(f, cue("So tiny") - 14, cue("So tiny"))}>
          <Dial x={290} y={300} r={170} turn={f / 60 / 30 + 0.02 * ramp(f, cue("timing errors") - 3, cue("timing errors") + 14)} sweep={[f / 1800, f / 1800 + 0.02 * ramp(f, cue("timing errors") - 3, cue("timing errors") + 14)]} sweepColor={PAPER.red} />
        </g> : null}
      </Svg>
      <BlueDot x={fx} y={fy} r={20} at={0} pulse={[cue("So tiny"), cue("Get the")]} />
      <Label y={92} at={cue("time wrong") - 3} size={38} color={PAPER.ink}>Clock wrong by</Label>
      <Text y={140} at={cue("thousandth of") - 3} size={118} color={PAPER.amber} style={{ letterSpacing: "0.02em" }}>{`0.${"0".repeat(dec + 2)}1 s`}</Text>
      <Label y={292} at={cue("three hundred kilometers") - 24} size={38} color={PAPER.ink}>Position wrong by</Label>
      <Text y={340} at={cue("three hundred kilometers") - 3} size={118} color={PAPER.red}>{DIST[dec]}</Text>
      <Label x={X(110) + 90} y={150} at={Z1[1] + 4} out={Z2[0] - 4} size={36} color={PAPER.ink}>{"Chrysler Building,\n319 m"}</Label>
      <Text x={900} y={150} at={cue("nanosecond") - 3} size={96} color={PAPER.amber}>= 1 nanosecond</Text>
    </>
  );
};
