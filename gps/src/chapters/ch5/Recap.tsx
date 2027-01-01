import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { add, Cam, cross, crossSpheres, Globe, len, lonLat, mul, proj, R_ORBIT, Ring, satAt, sub, unit, V3, WireSphere } from "../../kit/geo";
import { ORBIT, PAPER, SLATE, STUDIO } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { BlueDot, Dial, Label, Sat, Scene, Svg, Text } from "../../kit/ui";
import { cardType, City, MapCard, YOU } from "../hook/City";

const { cue, end } = cues("ch5");

// ---- 1. the constellation: six planes, 55 degrees, 60 degrees apart, 31 satellites, true proportions ----
const PLANES = [5, 5, 5, 5, 5, 6].map((n, p) => {
  const node = lonLat(p * 60 + 12, 0, 1);
  const inc = (55 * Math.PI) / 180;
  const side = unit(cross([0, 0, 1], node));
  const v: V3 = add(mul(side, Math.cos(inc)), [0, 0, Math.sin(inc)]);
  return { n, node, v, normal: cross(node, v) };
});
export const Constellation: React.FC<{ mini?: boolean; grow?: number }> = ({ mini }) => {
  const f = useCurrentFrame();
  const t = ramp(f, 1870, 2050, (q) => q);
  const cam: Cam = { yaw: -40 + t * 26, pitch: 24, scale: mini ? 0.0185 : mix(0.0235, 0.0185, ramp(f, 1870, 1990, Easing.out(Easing.cubic))), cx: 960, cy: 540 };
  const front = (p: V3) => proj(cam, p)[2] >= 0;
  const sats = PLANES.flatMap((pl, p) => new Array(pl.n).fill(0).map((_, i) => {
    const a = (i / pl.n) * TAU + p * 0.7 + (f - 1870) * 0.0042;
    return { q: add(mul(pl.node, Math.cos(a) * R_ORBIT), mul(pl.v, Math.sin(a) * R_ORBIT)), k: p * 5 + i, p };
  }));
  const cols = [ORBIT.blue, ORBIT.amber, ORBIT.green, ORBIT.red, "#C9B8FF", "#F6F2E8"];
  const draw = (want: boolean) => sats.filter((s) => front(s.q) === want).map(({ q, k }) => {
    const [x, y, d] = proj(cam, q);
    return <Sat key={k} x={x} y={y} size={(mini ? 100 : 82) + (d / R_ORBIT) * 16} rot={k * 24} opacity={mini ? 1 : ramp(f, 1884 + k * 1.3, 1896 + k * 1.3)} />;
  });
  const on = mini ? 1 : ramp(f, 1872, 1905);
  return (
    <>
      <Svg>
        {PLANES.map((p, i) => <Ring key={i} cam={cam} ring={{ c: [0, 0, 0], n: p.normal, r: R_ORBIT }} stroke={cols[i]} width={mini ? 5 : 3} t={on} hidden={0.4} />)}
        {draw(false)}
        <Globe cam={cam} pal={ORBIT} sea="#2B6FC4" land="#DCE7D2" spin={t * 10} />
        {PLANES.map((p, i) => <Ring key={i} cam={cam} ring={{ c: [0, 0, 0], n: p.normal, r: R_ORBIT }} stroke={cols[i]} width={mini ? 5 : 3} t={on} solid={front} hidden={0} />)}
        {draw(true)}
      </Svg>
      {mini ? null : (
        <>
          <Text x={110} y={112} at={cue("About thirty") - 2} size={150}>30</Text>
          <Label x={112} y={282} at={cue("satellites,", 1) - 3} size={38} color={ORBIT.ink}>satellites</Label>
          <Text x={1810} align="right" y={918} at={cue("fourteen") - 2} size={88}>14,000 km/h</Text>
        </>
      )}
    </>
  );
};

// ---- 2. the clock set wrong on purpose ----
export const WrongClock: React.FC<{ mini?: boolean; grow?: number }> = ({ mini }) => {
  const f = useCurrentFrame();
  const wrong = cue("set wrong,");
  const right = cue("they'll be right") + 4;
  const [cx, r] = [mini ? 960 : 1330, mini ? 430 : 380];
  const turn = 0.02 + (f - 2040) / 210;
  const fix = ramp(f, right - 14, right + 8);
  const lag = 0.085 * ramp(f, wrong - 14, wrong + 8) * (1 - fix);
  const a = turn * TAU;
  return (
    <>
      <Svg>
        <defs><linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FBE7B4" /><stop offset="0.35" stopColor="#C98B3C" /><stop offset="0.6" stopColor="#F3D595" /><stop offset="1" stopColor="#7E4A1C" /></linearGradient></defs>
        <ellipse cx={cx + 26} cy={540 + 44} rx={r + 50} ry={r + 46} fill="#5B2F14" opacity={0.24} />
        <circle cx={cx} cy={540} r={r + 46} fill="url(#brass)" stroke="#6B3C16" strokeWidth={4} />
        <circle cx={cx} cy={540} r={r + 14} fill="#6B3C16" opacity={0.45} />
        <Dial x={cx} y={540} r={r} turn={turn - lag} sweep={[turn - lag, turn]} sweepColor={STUDIO.red} face="#FFF8EA" />
        <line x1={cx} y1={540} x2={cx + Math.sin(a) * r * 0.78} y2={540 - Math.cos(a) * r * 0.78} stroke={fix > 0.9 ? STUDIO.green : STUDIO.ink} strokeWidth={fix > 0.9 ? 18 : 7} strokeDasharray={fix > 0.9 ? undefined : "5 17"} strokeLinecap="round" />
        <circle cx={cx} cy={540} r={r * 0.07} fill={STUDIO.ink} />
      </Svg>
      {mini ? null : (
        <>
          <Text x={110} y={400} at={cue("deliberately") - 2} out={right - 12} size={92}>10.22999999543</Text>
          <Text x={110} y={400} at={right - 4} size={170} color={STUDIO.green} style={{ marginTop: -40 }}>10.23</Text>
          <Label x={114} y={532} at={cue("deliberately") + 4} out={right - 12} size={40} color={STUDIO.ink}>MHz, set on the ground</Label>
          <Label x={114} y={558} at={right} size={40} color={STUDIO.ink}>MHz, seen from the ground</Label>
        </>
      )}
    </>
  );
};

// ---- 3. four spheres, one point ----
const ME = lonLat(-3, 40);
const SATS = ([[300, 21000], [80, 23200], [190, 22200], [20, 24300]] as const).map(([az, r]) => satAt(ME, az, r));
const TRUE_R = SATS.map((q) => len(sub(q, ME)));
export const FourSpheres: React.FC<{ mini?: boolean; grow?: number }> = ({ mini }) => {
  const f = useCurrentFrame();
  const meet = cue("single point") + 2;
  const bias = mini ? 0 : 3600 * (1 - ramp(f, cue("Four spheres") + 8, meet));
  const z = mini ? 1 : ramp(f, 2160, 2262);
  const cam: Cam = { yaw: -52 + 18 * ramp(f, 2150, 2270, (t) => t), pitch: 20, scale: mini ? 0.0105 : mix(0.0112, 0.0168, z), cx: 960, cy: mini ? 540 : mix(540, 640, z), target: mul(ME, z) };
  const cols = [PAPER.blue, PAPER.amber, PAPER.green, PAPER.red];
  const R = TRUE_R.map((r) => r + bias);
  const [px, py] = proj(cam, ME);
  const pop = mini ? 1 : springAt(f, meet, 13, 150);
  return (
    <>
      <Svg>
        <Globe cam={cam} pal={PAPER} sea="#A9C8E8" />
        {SATS.map((q, i) => <WireSphere key={i} cam={cam} c={q} r={R[i] * (mini ? 1 : ramp(f, 2146 + i * 5, 2176 + i * 5))} color={cols[i]} width={4} fill={0.09} grid={0.35} />)}
        {[1, 2, 3].map((i) => {
          const k = crossSpheres(SATS[0], R[0], SATS[i], R[i]);
          return k ? <Ring key={i} cam={cam} ring={k} stroke={PAPER.ink} width={4} t={mini ? 1 : ramp(f, 2178, 2200)} /> : null;
        })}
        {SATS.map((q, i) => { const [x, y] = proj(cam, q); return <Sat key={i} x={x} y={y} size={104} rot={i * 24 - 30} />; })}
      </Svg>
      {pop > 0 ? <BlueDot x={px} y={py} r={mini ? 60 : 30} at={mini ? 0 : meet} pulse={mini ? [] : [meet + 2]} /> : null}
    </>
  );
};

// ---- 4. two theories ----
export const Theories: React.FC<{ mini?: boolean; grow?: number }> = ({ mini, grow = 0 }) => {
  const f = useCurrentFrame();
  const two = cue("two theories,") - 4;
  const join = mini ? 1 : ramp(f, cue("correcting") - 4, cue("time itself") + 6);
  const n = f - two;
  const base = n / 100;
  const slow = base * 0.82;
  const fast = base * 1.26;
  const mid = 960;
  const [lx, rx] = [mix(480, mid, join), mix(1620, mid, join)];
  const r = mix(165, 250, join) * (1 + 0.5 * grow);
  const y = 590;
  const hush = cue("All of that,") - 26;
  const split = 1 - join;
  const dip = (x: number, z: number) => 300 * z / (1 + ((x - 1215) / 130) ** 2 + z * 0.35);
  const go = (n * 9) % 120;
  return (
    <>
      <Svg>
        <rect x={960} width={960} height={1080} fill="#C3D4E6" opacity={split} />
        <g opacity={split * ramp(f, two, two + 14)}>
          {/* speed: streaks past the moving clock */}
          {new Array(9).fill(0).map((_, i) => <line key={i} x1={320 - 60 * (i % 3) - ((go + i * 40) % 120)} x2={140 - 40 * (i % 2) - ((go + i * 40) % 120) + 60} y1={450 + i * 35} y2={450 + i * 35} stroke={SLATE.blue} strokeWidth={8} strokeLinecap="round" opacity={0.35 + 0.1 * (i % 4)} />)}
        </g>
        <g opacity={split * ramp(f, two + 8, two + 22)} fill="none" stroke={SLATE.muted} strokeWidth={3}>
          {/* gravity: a sheet that sags under the clock */}
          {new Array(7).fill(0).map((_, j) => <polyline key={j} points={new Array(41).fill(0).map((_, i) => { const x = 1010 + i * 21.5; return `${x},${(745 + j * 26 + dip(x, 0.5 + j / 9)).toFixed(1)}`; }).join(" ")} />)}
          {new Array(17).fill(0).map((_, i) => <polyline key={`v${i}`} points={new Array(7).fill(0).map((_, j) => { const x = 1010 + i * 53.75; return `${x},${(745 + j * 26 + dip(x, 0.5 + j / 9)).toFixed(1)}`; }).join(" ")} />)}
        </g>
        <g opacity={split * ramp(f, two + 8, two + 22)}><circle cx={1215} cy={845} r={74} fill="#2B6FC4" stroke={SLATE.ink} strokeWidth={4} /><path transform="translate(0 55)" d="M1165 770q30 -46 62 -34q22 20 -6 38q-30 8 -28 30q-24 -6 -28 -34zM1232 812q30 -14 40 2q-10 26 -32 36q-16 -16 -8 -38z" fill="#DCE7D2" /></g>
        {join < 0.98 ? <Dial x={rx} y={mix(y - 30, y - 50, join)} r={r} turn={mix(fast, base, join)} /> : null}
        <Dial x={lx} y={mix(y, y - 50, join)} r={r} turn={mix(slow, base, join)} />
        {mini || f > cue("time itself") + 3 ? <circle cx={960} cy={y - 50} r={r + 34} fill="none" stroke={SLATE.blue} strokeWidth={12} pathLength={1} strokeDasharray={1} strokeDashoffset={mini ? 0 : 1 - ramp(f, cue("time itself") + 2, cue("time itself") + 32)} transform={`rotate(-90 960 ${y - 50})`} /> : null}
      </Svg>
      {mini ? null : (
        <>
          <Text x={480} width={800} align="center" y={110} at={two} out={hush} size={190}>1905</Text>
          <Label x={480} width={600} align="center" y={318} at={two + 4} out={cue("correcting") - 6} size={40} color={SLATE.ink}>speed</Label>
          <Text x={1440} width={800} align="center" y={110} at={two + 14} out={hush} size={190}>1915</Text>
          <Label x={1440} width={600} align="center" y={318} at={two + 18} out={cue("correcting") - 6} size={40} color={SLATE.ink}>gravity</Label>
        </>
      )}
    </>
  );
};

// ---- everything falls into the dot ----
const ALL = cue("All of that,");
const SMALL = cue("one small");
const DOT = cue("blue dot.");
const BITS = [
  { pal: ORBIT, kind: "stars" as const, C: Constellation, x: 420, y: 300, at: ALL - 6 },
  { pal: STUDIO, kind: "plain" as const, C: WrongClock, x: 1500, y: 300, at: ALL },
  { pal: PAPER, kind: "paper" as const, C: FourSpheres, x: 420, y: 780, at: ALL + 6 },
  { pal: SLATE, kind: "plain" as const, C: Theories, x: 1500, y: 780, at: 0 },
];
export const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const here = cue("You are here.");
  const settle = ramp(f, 2415, 2790, Easing.out(Easing.quad));
  const words = [["You", here], ["are", cue("are here.")], ["here.", end("here.") - 25]] as const;
  return (
    <AbsoluteFill>
      <Svg><City cam={{ x: YOU[0], y: YOU[1], scale: mix(4.3, 6.3, settle) }} /></Svg>
      {f < DOT + 14 ? BITS.map(({ pal, kind, C, x, y, at }, i) => {
        const shrink = i === 3 ? ramp(f, ALL - 14, ALL + 14) : 1;
        const pop = i === 3 ? 1 : springAt(f, at, 16, 120);
        const fall = ramp(f, SMALL - 14 + i * 4, DOT - 4 + i * 3, Easing.in(Easing.cubic));
        const swing = Math.sin(fall * Math.PI) * 90;
        const [px, py] = [mix(mix(960, x, shrink), 960, fall), mix(mix(540, y, shrink), 540, fall)];
        const a = Math.atan2(y - 540, x - 960) + Math.PI / 2;
        const k = mix(1, 0.37, shrink) * pop * (1 - fall * 0.97);
        if (k <= 0.012) return null;
        const rad = mix(1130, 530, shrink);
        return (
          <div key={i} style={{ position: "absolute", width: 1920, height: 1080, left: px - 960 + Math.cos(a) * swing, top: py - 540 + Math.sin(a) * swing, scale: String(k), clipPath: `circle(${rad}px at 960px 540px)` }}>
            {i === 3 ? <div style={{ position: "absolute", inset: -600, background: `radial-gradient(2496px 1296px at 1214px 794px, ${pal.bg} 38%, ${pal.bg2} 100%)` }} /> : null}
            <Scene from={0} to={99999} pal={pal} backdrop={i === 3 ? null : kind}><C mini={i !== 3} grow={shrink} /></Scene>
            <Svg><circle cx={960} cy={540} r={rad - 12} fill="none" stroke="#fff" strokeWidth={24} /></Svg>
          </div>
        );
      }) : null}
      <BlueDot x={960} y={540} r={36} at={DOT - 6} accuracy={5 * mix(4.3, 6.3, settle) * 3.2} pulse={[DOT + 2, here, 2722]} />
      <MapCard x={960} y={232} w={780} h={200} at={here - 5} center>
        <div style={{ position: "absolute", left: 390 - 26, bottom: -24, width: 52, height: 52, rotate: "45deg", background: "#FBFDFF", borderRadius: 8 }} />
        <div style={{ ...cardType.big, position: "relative", fontSize: 140, textAlign: "center", paddingTop: 22, whiteSpace: "pre" }}>
          {words.map(([w, at], i) => <span key={w} style={{ opacity: ramp(f, at - 3, at + 7) }}>{w}{i < 2 ? " " : ""}</span>)}
        </div>
      </MapCard>
    </AbsoluteFill>
  );
};
