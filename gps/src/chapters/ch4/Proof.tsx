import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { hit, mix, ramp } from "../../../../templates/remotion/math";
import { Globe } from "../../kit/geo";
import { ORBIT, SLATE, STUDIO } from "../../kit/palettes";
import { BlueDot, Dial, H, Label, M, mixColor, Plot, sans, Sat, Scene, Svg, Text } from "../../kit/ui";
import { cue, Digits } from "./common";

const S = SLATE;
const ME = [960, 700];
const SATS = [[250, 330], [660, 150], [1260, 150], [1670, 330]];
/** Four distances, all too long by the same amount: the ends lie on one circle, which is what a clock shift can remove. */
const Fair: React.FC = () => {
  const f = useCurrentFrame();
  const reach = ramp(f, cue("To be fair") - 6, cue("that's the error"));
  const trick = ramp(f, cue("clock trick") - 2, cue("some of") + 6);
  const e = 110 * ramp(f, cue("error in") - 3, cue("raw distance") + 4) + 110 * ramp(f, cue("satellites all") - 2, cue("together,") + 8);
  const over = e * (1 - 0.72 * trick);
  const ends = SATS.map(([x, y]) => {
    const d = Math.hypot(ME[0] - x, ME[1] - y);
    const u = [(ME[0] - x) / d, (ME[1] - y) / d];
    return { u, p: [ME[0] + u[0] * over, ME[1] + u[1] * over] };
  });
  const ring = ramp(f, cue("drift together") - 2, cue("together,") + 8);
  const dial = ramp(f, cue("your phone's") - 4, cue("your phone's") + 12);
  return (
    <Scene from={cue("To be fair") - 13} to={cue("But their positions") - 4} pal={S}>
      <Svg>
        {ring > 0 ? <circle cx={ME[0]} cy={ME[1]} r={over} fill={S.red} fillOpacity={0.08 * ring} stroke={S.red} strokeWidth={3} strokeDasharray="6 12" opacity={ring} /> : null}
        {SATS.map(([x, y], i) => <line key={i} x1={x} y1={y} x2={mix(x, ME[0], reach)} y2={mix(y, ME[1], reach)} stroke={S.blue} strokeWidth={8} />)}
        {ends.map(({ p }, i) => <g key={i} opacity={over > 1 ? 1 : 0}><line x1={ME[0]} y1={ME[1]} x2={p[0]} y2={p[1]} stroke={S.red} strokeWidth={14} strokeLinecap="round" /><circle cx={p[0]} cy={p[1]} r={15} fill={S.red} /></g>)}
        {SATS.map(([x, y], i) => <Sat key={i} x={x} y={y + 4 * Math.sin(f / 16 + i)} size={170} rot={[-28, -12, 12, 28][i]} />)}
        <g opacity={dial}><Dial x={1480} y={760} r={130} turn={0.2 - 0.16 * trick} sweep={[0.2 - 0.16 * trick, 0.2]} sweepColor={S.blue} /></g>
      </Svg>
      <BlueDot x={ME[0]} y={ME[1]} r={24} at={cue("To be fair") - 10} pulse={[cue("To be fair") + 6]} />
      <Label x={640} y={760} align="right" at={cue("each raw") - 4} size={40} color={S.red}>Extra distance</Label>
      <Label x={640} y={814} align="right" at={cue("together,") - 6} out={cue("clock trick")} size={40}>the same for all four</Label>
      <Label x={640} y={814} align="right" at={cue("hide some") - 3} size={40}>partly hidden</Label>
      <Label x={1480} y={910} align="center" width={400} at={cue("your phone's") - 2}>Phone's clock shifts</Label>
    </Scene>
  );
};

const N = 6;
/** Predicted and actual satellites part along the orbit, first one up close, then all of them. */
const Apart: React.FC = () => {
  const f = useCurrentFrame();
  const z = mix(1.95, 1, ramp(f, cue("so the whole") - 6, cue("system would") + 14));
  const [cx, cy] = [960, mix(1090, 540, (1.95 - z) / 0.95)];
  const r = 425 * z;
  const gap = 0.2 * ramp(f, cue("using that") - 4, cue("so the whole")) + 0.26 * ramp(f, cue("slowly", 1) - 8, cue("apart.") + 12, Easing.inOut(Easing.quad));
  const drift = (f - 2584) * 0.0011;
  const pos = (a: number) => ({ x: cx + Math.sin(a) * r, y: cy - Math.cos(a) * r, rot: (a * 180) / Math.PI });
  const size = 108 * z;
  const g = pos(drift - 0.1);
  const t = pos(drift - 0.1 + gap);
  const lab = ramp(f, cue("so the whole") - 8, cue("so the whole") + 2);
  return (
    <Scene from={cue("But their positions") - 4} to={cue("When the first") - 14} pal={S}>
      <Svg>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={S.line} strokeWidth={5} />
        <Globe cam={{ yaw: 10 - f * 0.05, pitch: 20, scale: (r / 26560), cx, cy }} pal={S} />
        {new Array(N).fill(0).map((_, i) => {
          const a = drift - 0.1 + (i / N) * Math.PI * 2;
          const [p, q] = [pos(a), pos(a + gap)];
          return (
            <g key={i}>
              {gap > 0.01 ? <path d={`M${p.x} ${p.y}A${r} ${r} 0 0 1 ${q.x} ${q.y}`} fill="none" stroke={S.red} strokeWidth={10} /> : null}
              <Sat {...p} size={size} opacity={0.38} />
              <Sat {...q} size={size} />
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - lab }}>
        <Label x={g.x - 40} y={g.y - 150} align="right" at={cue("predicted using") - 3} size={44} color={S.muted}>Predicted</Label>
        <Label x={t.x + 40} y={t.y - 150} at={cue("same time,") - 6} size={44} color={S.red}>Actual</Label>
      </div>
      <Label x={M} y={960} at={cue("system would") + 8} size={34}>Gap hugely enlarged</Label>
    </Scene>
  );
};

const A = STUDIO;
const Switch: React.FC<{ x: number; y: number; k: number; on: number; glow: number }> = ({ x, y, k, on, glow }) => {
  const tip = mix(118, -118, on);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fontFamily={sans} fontWeight={600} textAnchor="middle">
      <defs>
        <linearGradient id="ch4brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3DDA6" /><stop offset="0.5" stopColor="#D9B46C" /><stop offset="1" stopColor="#B98A45" /></linearGradient>
        <linearGradient id="ch4steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8D8780" /><stop offset="0.35" stopColor="#FAF7F0" /><stop offset="1" stopColor="#77706A" /></linearGradient>
      </defs>
      <rect x={-204} y={-302} width={420} height={620} rx={26} fill={A.ink} opacity={0.18} />
      <rect x={-210} y={-310} width={420} height={620} rx={26} fill="url(#ch4brass)" stroke={A.ink} strokeWidth={4} />
      {[[-178, -278], [178, -278], [-178, 278], [178, 278]].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={13} fill="#8E6A34" /><path d={`M${a - 8} ${b - 5 + i}L${a + 8} ${b + 5 - i}`} stroke={A.ink} strokeWidth={3} /></g>)}
      <text y={-212} fontSize={46} fill={A.ink}>Correction</text>
      <rect x={-46} y={-140} width={92} height={280} rx={46} fill={A.ink} />
      <path d={`M-20 0L-30 ${tip}H30L20 0Z`} fill="url(#ch4steel)" />
      <circle cy={tip} r={42} fill="url(#ch4steel)" stroke={A.ink} strokeWidth={3} />
      <text x={128} y={-88} fontSize={50} fill={A.ink} opacity={0.5 + 0.5 * on}>On</text>
      <text x={128} y={122} fontSize={50} fill={A.ink} opacity={1 - 0.5 * on}>Off</text>
      <circle cx={-128} cy={0} r={30} fill={mixColor(on, "#6B4A2A", "#7BE0A0")} stroke={A.ink} strokeWidth={5} />
      <text y={232} fontSize={46} fill={on > 0.5 ? "#1D4A2B" : "#7A1B10"} opacity={glow}>{on > 0.5 ? "Switched on" : "Switched off"}</text>
    </g>
  );
};

const BOX: [number, number, number, number] = [250, 200, 1090, 670];
const gx = (d: number) => BOX[0] + (d / 27) * BOX[2];
const gy = (u: number) => BOX[1] + BOX[3] * (1 - u / 850);
const MEAS = 442.5e-12 * 86400e6; // 38.2 microseconds a day measured
const PRED = 446.5e-12 * 86400e6; // 38.6 predicted
const Archive: React.FC = () => {
  const f = useCurrentFrame();
  const panel = ramp(f, cue("built in") - 8, cue("a correction,") + 6);
  const graph = ramp(f, cue("For about") - 14, cue("For about") + 12);
  const flip = cue("on.", 4);
  const on = ramp(f, flip - 1, flip + 6, Easing.in(Easing.quad));
  const days = 20 * ramp(f, cue("twenty days") - 4, cue("a day,", 3) + 4, Easing.inOut(Easing.sin)) + 7 * ramp(f, flip + 2, flip + 24, Easing.out(Easing.quad));
  const gain = (d: number) => MEAS * Math.min(20, d);
  const pred = ramp(f, cue("Einstein's prediction") - 24, cue("prediction") + 4);
  const lens = ramp(f, cue("within about") - 4, cue("within about") + 12) * (1 - ramp(f, cue("Then they"), cue("Then they") + 12));
  const [lx, ly, lr, mag] = [1090, 620, 145, 11];
  const [tx, ty] = [gx(20), gy(gain(20))];
  const hero = 1 - graph;
  const turn = f / 120;
  const sweep = 0.06 + 0.0009 * Math.max(0, f - 2926);
  const slope = (rate: number, x: number) => ly + ((gy(rate * (20 + (x - lx) / mag / (BOX[2] / 27))) - (gy(MEAS * 20) + gy(PRED * 20)) / 2) * mag);
  return (
    <Scene from={cue("When the first") - 14} to={cue("Today,")} pal={A}>
      {hero > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: hero }}>
          <Svg>
            <g transform={`translate(${-760 * panel} ${20 * panel}) translate(1300 0) scale(${1 - 0.12 * panel}) translate(-1300 0)`}>
              <path d="M1265 470L1140 760M1335 470L1460 760" stroke={A.ink} strokeWidth={3} strokeDasharray="4 10" opacity={ramp(f, cue("cesium") - 4, cue("cesium") + 10)} />
              <Sat x={1300} y={400 + 7 * Math.sin(f / 22) + 90 * (1 - ramp(f, 2765, cue("launched") + 20))} size={800} rot={-3 + 2 * Math.sin(f / 40)} />
              <g opacity={ramp(f, cue("cesium") - 4, cue("cesium") + 10)}><Dial x={1300} y={800} r={170} turn={turn} sweep={f > 2926 ? [turn - sweep, turn] : undefined} /></g>
            </g>
            {panel > 0 ? <path d={`M${1300 - 760 + 160} 790C860 790 860 600 ${mix(1950, 1080, panel)} 600`} fill="none" stroke={A.ink} strokeWidth={9} strokeLinecap="round" opacity={panel} /> : null}
          </Svg>
          <Label x={1500} y={775} at={cue("cesium clock") - 2} out={cue("So the engineers") - 6} size={40}>Cesium clock</Label>
          <Text y={110} at={cue("nineteen seventy-seven") - 3} out={cue("So the engineers") - 6} size={250}>1977</Text>
          <Label y={390} at={cue("nineteen seventy-seven") + 12} out={cue("So the engineers") - 6} size={40}>Test satellite NTS-2</Label>
          <Text y={640} width={760} at={cue("not everyone") - 3} out={cue("So the engineers") - 6} size={84} color={A.red}>Would it really run fast?</Text>
        </div>
      ) : null}
      {graph > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: graph }}>
          <Svg>
            {[200, 400, 600, 800].map((v) => <g key={v}><line x1={BOX[0]} x2={BOX[0] + BOX[2]} y1={gy(v)} y2={gy(v)} stroke={A.line} strokeWidth={2} /><text x={BOX[0] - 22} y={gy(v) + 12} textAnchor="end" fontFamily={sans} fontWeight={600} fontSize={34} fill={A.muted}>{v}</text></g>)}
            {[0, 5, 10, 15, 20, 25].map((d) => <text key={d} x={gx(d)} y={BOX[1] + BOX[3] + 50} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} fill={A.muted}>{d}</text>)}
            {pred > 0 ? <line x1={gx(0)} y1={gy(0)} x2={gx(22 * pred)} y2={gy(PRED * 22 * pred)} stroke={A.blue} strokeWidth={5} strokeDasharray="16 12" /> : null}
            <Plot box={BOX} xr={[0, 27]} yr={[0, 850]} data={[[0, 0], [Math.min(20, days), gain(days)], ...(days > 20 ? [[days, gain(days)] as [number, number]] : [])]} t={days > 0 ? 1 : 0} color={A.red} width={7} />
            {lens > 0 ? (
              <g opacity={lens}>
                <path d={`M${tx - 14} ${ty + 8}L${lx - lr * 0.92} ${ly - lr * 0.4}M${tx + 14} ${ty + 8}L${lx + lr * 0.9} ${ly - lr * 0.45}`} stroke={A.ink} strokeWidth={3} />
                <circle cx={tx} cy={ty} r={17} fill="none" stroke={A.ink} strokeWidth={4} />
                <clipPath id="ch4lens"><circle cx={lx} cy={ly} r={lr} /></clipPath>
                <circle cx={lx} cy={ly} r={lr} fill={A.panel} />
                <g clipPath="url(#ch4lens)">
                  <line x1={lx - lr} x2={lx + lr} y1={slope(PRED, lx - lr)} y2={slope(PRED, lx + lr)} stroke={A.blue} strokeWidth={12} strokeDasharray="34 22" />
                  <line x1={lx - lr} x2={lx + lr} y1={slope(MEAS, lx - lr)} y2={slope(MEAS, lx + lr)} stroke={A.red} strokeWidth={14} />
                </g>
                <circle cx={lx} cy={ly} r={lr} fill="none" stroke={A.ink} strokeWidth={8} />
              </g>
            ) : null}
          </Svg>
          <Label x={BOX[0] - 92} y={96} at={cue("For about") - 6} size={38} color={A.ink}>Microseconds gained</Label>
          <Label x={BOX[0] + BOX[2]} y={BOX[1] + BOX[3] + 62} align="right" at={cue("For about") - 6} size={38} color={A.ink}>Days in orbit</Label>
          <Text x={gx(2)} y={300} at={cue("thirty-eight microseconds", 1) - 3} size={84} color={A.red}>+38 µs per day</Text>
          <Label x={gx(2)} y={410} at={cue("Einstein's") - 3} size={40} color={A.blue}>Einstein's prediction</Label>
          <Label x={lx} y={ly + lr + 12} align="center" width={400} at={cue("one percent") - 3} out={cue("Then they")} size={40} color={A.ink}>1% apart</Label>
        </div>
      ) : null}
      {panel > 0 ? <Svg><Switch x={mix(mix(2400, 1330, panel), 1620, graph)} y={540} k={mix(1.35, 0.92, graph) + 0.06 * ramp(f, cue("Then they"), cue("switched the"))} on={on} glow={f < flip ? ramp(f, cue("switched off") + 2, cue("off.") + 4) : ramp(f, flip + 3, flip + 10)} />
        {[cue("off."), flip + 4].map((p) => { const t = (f - p) / 26; const x = mix(1330, 1620, graph); return t > 0 && t < 1 ? <circle key={p} cx={x} cy={540 + (p === flip + 4 ? -115 : 160)} r={60 + 130 * t} fill="none" stroke={p === flip + 4 ? A.green : A.red} strokeWidth={8} opacity={1 - t} /> : null; })}
      </Svg> : null}
    </Scene>
  );
};

/* The factory offset: 10.23 MHz set 4.5 parts in ten billion low, so it arrives as 10.23 exactly. */
const DOWN = [cue("very slightly") - 6, cue("slow,") + 6];
const UP = [cue("speeds them"), cue("right.") - 2];
const freq = (f: number) => {
  const units = 1023000000000 - Math.round(457 * (ramp(f, DOWN[0], DOWN[1]) - ramp(f, UP[0], UP[1], Easing.inOut(Easing.quad))));
  const s = String(units);
  return `${s.slice(0, 2)}.${s.slice(2)}`;
};
const GO = cue("Once they") - 14;
const Freq: React.FC<{ color?: string }> = ({ color }) => {
  const f = useCurrentFrame();
  const t = ramp(f, cue("ten point") - 4, cue("ten point") + 12, Easing.out(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: M, top: 440, opacity: t, translate: `0px ${(1 - t) * 20}px`, display: "flex", alignItems: "baseline", gap: 26 }}>
      <Digits value={freq(f)} size={176} color={color} />
      <Label x={0} y={0} at={0} size={56} style={{ position: "static" }}>MHz</Label>
    </div>
  );
};
const Ground: React.FC = () => {
  const f = useCurrentFrame();
  const small = ramp(f, cue("supposed") - 4, cue("ten point") - 2);
  const lift = 1500 * ramp(f, GO, GO + 44, Easing.in(Easing.quad));
  const slow = ramp(f, DOWN[0], DOWN[1]);
  const turn = f / 110;
  const dx = mix(460, 240, small);
  const dy = mix(520, 260, small);
  const r = mix(270, 130, small);
  const lag = 0.09 * slow;
  return (
    <Scene from={cue("Today,") - 1} to={GO + 50} pal={A}>
      <Svg>
        <rect x={0} y={930} width={1920} height={150} fill="#B98A5E" opacity={0.55} />
        <line x1={0} x2={1920} y1={930} y2={930} stroke={A.ink} strokeWidth={4} opacity={0.5} />
        <path d={`M${dx + r * 0.72} ${dy - r * 0.72}C${dx + r + 160} ${dy - r * 1.25} 1250 ${dy - r * 1.25} 1555 290`} fill="none" stroke={A.ink} strokeWidth={3} strokeDasharray="4 10" opacity={ramp(f, cue("the fix") - 4, cue("the fix") + 10) * (1 - ramp(f, GO - 10, GO))} />
        <g transform={`translate(1660 ${-lift})`} stroke={A.ink} strokeWidth={5} strokeLinejoin="round">
          {lift > 0 ? <path d={`M-52 930L0 ${1120 + 60 * Math.sin(f * 1.7)}L52 930Z`} fill="#FFB45A" stroke="none" /> : null}
          <path d="M-105 760L-165 915V930H-105ZM105 760L165 915V930H105Z" fill="#B5512E" />
          <path d="M-105 930V270Q-100 130 0 80Q100 130 105 270V930Z" fill={A.panel} />
          <path d="M-105 450H105M-105 860H105" fill="none" />
          <path d="M-82 430V280Q-76 170 0 126Q76 170 82 280V430Z" fill="#CFE0EE" />
          <g stroke="none"><rect x={-62} y={238} width={16} height={150} fill="#2A62B8" /><rect x={46} y={238} width={16} height={150} fill="#2A62B8" /></g>
          <rect x={-40} y={250} width={80} height={120} rx={6} fill="#E3A63E" />
          <path d="M-28 370H28L18 398H-18Z" fill="#EDEFF2" />
        </g>
        <Dial x={dx} y={dy} r={r} turn={turn - lag} sweep={[turn - lag, turn]} />
      </Svg>
      <Text x={mix(790, 420, small)} y={mix(450, 212, small)} at={cue("the fix") - 3} out={GO + 8} size={84}>Fixed before launch</Text>
      <Freq color={mixColor(slow, A.ink, A.red)} />
      <Text y={660} at={cue("less than five") - 3} out={GO + 16} size={72} color={A.red}>Under 5 parts in 10 billion slow</Text>
    </Scene>
  );
};
const InOrbit: React.FC = () => {
  const f = useCurrentFrame();
  const O = ORBIT;
  const up = ramp(f, GO + 26, cue("orbit,") + 24, Easing.out(Easing.cubic));
  const right = cue("right.") - 2;
  const fixed = ramp(f, UP[0], UP[1]);
  const turn = f / 110;
  const lag = 0.09 * (1 - fixed);
  const [ex, ey, R] = [1300, mix(2500, 2180, up), 1300];
  return (
    <Scene from={GO + 50} to={H * 99} pal={O} backdrop="stars" fade={24}>
      <Svg>
        <circle cx={ex} cy={ey} r={R + 26} fill={O.glow} opacity={0.35} />
        <circle cx={ex} cy={ey} r={R + 10} fill="#BFE2FF" opacity={0.55} />
        <Globe cam={{ yaw: -30 - (f - 3800) * 0.03, pitch: 38, scale: R / 6371, cx: ex, cy: ey }} pal={O} sea="#2E77D0" land="#6FA97E" width={3} />
        <Sat x={1560} y={mix(1250, 250, up) + 5 * Math.sin(f / 18)} size={380} rot={mix(-60, -14, up)} />
        <Dial x={240} y={260} r={130} turn={turn - lag} sweep={[turn - lag, turn]} />
        {[0, 9].map((d) => { const t = (f - right - d) / 30; return t > 0 && t < 1 ? <circle key={d} cx={240} cy={260} r={130 + 60 * t} fill="none" stroke={O.green} strokeWidth={7} opacity={1 - t} /> : null; })}
      </Svg>
      <Text x={420} y={212} at={cue("orbit,") - 4} size={84}>In orbit</Text>
      <Freq color={mixColor(hit(f, right, 1e9), O.amber, O.green)} />
      <Label y={650} at={cue("relativity speeds") - 3} size={44}>As received on the ground</Label>
    </Scene>
  );
};

export const Proof: React.FC = () => <><Fair /><Apart /><Archive /><Ground /><InOrbit /></>;
