import React, { useMemo } from "react";
import { AbsoluteFill, Easing, getStaticFiles, random, useCurrentFrame } from "remotion";
import { Plate } from "../../../../templates/remotion/Film";
import { Svg } from "../../../../templates/remotion/Hud";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Globe } from "./A-globe";
import { Cloud, DeepEarth, fmt, Grass, hit, jag, keysAt, Label, line, mix, out3, ramp, springAt, TAU, Tree } from "./A-kit";

const [CX, CY, R] = [960, 480, 380];
const TH = 35, A0 = (-90 - TH) * (Math.PI / 180);
const FOOT: [number, number] = [CX + Math.cos(A0) * R, CY + Math.sin(A0) * R];

const Diorama: React.FC<{ f: number; look: number }> = ({ f, look }) => (
  <g transform={`translate(${FOOT[0]} ${FOOT[1]}) rotate(${-TH})`}>
    <path d="M -108 17 Q -70 -3 0 -3 Q 70 -3 108 17 Q 60 26 0 25 Q -60 26 -108 17 z" fill="#4E9E37" />
    <path d="M -108 17 Q -70 -3 0 -3 Q 70 -3 108 17 Q 60 5 0 4 Q -60 5 -108 17 z" fill="#8FD657" />
    <Grass x0={-84} x1={84} y={2} h={7} n={44} f={f} seed="dio" />
    <Tree x={-58} y={3} h={62} sway={Math.sin(f / 16) * 1.5} c="#2F7F38" /><Tree x={-80} y={9} h={40} sway={Math.sin(f / 13) * 2} c="#4C9C3B" />
    <g transform="translate(62 6)"><rect x={-15} y={-22} width={30} height={24} fill="#FFF3DD" /><rect x={3} y={-22} width={12} height={24} fill="#D9C3A0" /><path d="M -20 -21 L 0 -38 L 20 -21 z" fill="#D9482F" /><rect x={-9} y={-12} width={8} height={14} fill="#7A4A2A" /><rect x={5} y={-15} width={7} height={7} fill="#FFD34D" /></g>
    <Person x={0} y={0} h={100} pose={look > 0.5 ? "lookdown" : "stand"} t={f} />
  </g>
);

export const Planet: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string) => cue("planet", p), e = (p: string) => cueEnd("planet", p);
  const stars = useMemo(() => new Array(190).fill(0).map((_, i) => ({ x: -500 + random("sx" + i) * 2920, y: -700 + random("sy" + i) * 2400, r: 0.8 + random("sr" + i) ** 4 * 3.4, p: random("sp" + i) * TAU })), []);
  const pull = ramp(f, -14, 78, Easing.inOut(Easing.cubic)), back = ramp(f, 296, 330, Easing.in(Easing.cubic)), k = pull * (1 - back);
  const s = Math.exp(mix(Math.log(back > 0 ? 3.6 : 3.4), 0, k)), rot = TH * (1 - k);
  const tx = mix(back > 0 ? 905 : 960, FOOT[0], k), ty = mix(700, FOOT[1], k);
  const slow = f > 78 ? 1 + 0.02 * Math.sin((f - 78) / 60) * (1 - back) : 1;
  const S = s * slow;
  const at = (x: number, y: number): [number, number] => { const a = (rot * Math.PI) / 180, [u, v] = [(x - FOOT[0]) * S, (y - FOOT[1]) * S]; return [tx + u * Math.cos(a) - v * Math.sin(a), ty + u * Math.sin(a) + v * Math.cos(a)]; };
  const xf = `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${S}) translate(${-FOOT[0]}px, ${-FOOT[1]}px)`;
  const has = getStaticFiles().some((q) => q.name === "plates/earth.mp4");
  const open = ramp(f, 185, 225);
  const m = 392 - 13 * ramp(f, 298, 308) + 1500 * ramp(f, 70, 150) * (1 - ramp(f, 286, 302));
  const xr = Math.max(0, ramp(f, c("rock") - 3, c("rock") + 5) - ramp(f, 118, 128)), xm = Math.max(0, ramp(f, c("metal") - 3, c("metal") + 5) - ramp(f, 118, 128));
  const lineIn = ramp(f, c("almost"), c("almost") + 22, out3) * (1 - ramp(f, 194, 206)), n = 12742 * ramp(f, c("almost") + 4, e("thousand") + 12, (t) => 1 - (1 - t) ** 2.2);
  const sky = ramp(f, 306, 326);
  const yk = mix(108, 78, ramp(f, 52, 78)), you = at(FOOT[0] + Math.cos(A0) * yk, FOOT[1] + Math.sin(A0) * yk);
  const q = (r: number): [number, number] => [CX + r * R * Math.SQRT1_2, CY - r * R * Math.SQRT1_2];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 25%, #1D4A8C 0%, #0E2A5E 38%, #071738 75%, #050F28 100%)", overflow: "hidden" }}>
      <Svg><g transform={`translate(${960 + (tx - FOOT[0]) * 0.25} ${540 + (ty - FOOT[1]) * 0.25}) rotate(${rot}) scale(${1 + (S - 1) * 0.16}) translate(-960 -540)`}>
        {stars.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={i % 7 ? "#EAF3FF" : "#FFE7B8"} opacity={0.55 + 0.4 * Math.sin(f / 9 + q.p)} />)}
      </g></Svg>
      <AbsoluteFill style={{ opacity: sky, background: "linear-gradient(#4FB2F0, #C9ECFF 65%)" }} />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: xf }}>
        {has ? <AbsoluteFill style={{ maskImage: m > 1800 ? undefined : `radial-gradient(circle at ${CX}px ${CY}px, #000 ${m}px, transparent ${m > 700 ? m * 1.05 + 14 : m + mix(34, 5, ramp(f, 298, 308))}px)` }}><Plate name="earth" /></AbsoluteFill> : <>
          <Globe cx={CX} cy={CY} r={R} lon={-20 + f * 0.16} res={560} />
          {open > 0 ? <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}><defs><clipPath id="pl-w"><path d={`M ${CX} ${CY} V ${CY - R - 6} A ${R + 6} ${R + 6} 0 0 1 ${CX + R + 6} ${CY} z`} /></clipPath></defs>
            <g clipPath="url(#pl-w)"><DeepEarth cx={CX} cy={CY} r={R} f={f} id="pl" land={false} />
              <path d={`M ${CX} ${CY} V ${CY - R}`} stroke="#3A0E08" strokeWidth={26} opacity={0.25} /></g>
            <path d={`M ${CX} ${CY - R} V ${CY} H ${CX + R}`} fill="none" stroke="#FFE9B8" strokeWidth={3} opacity={0.8} /></svg> : null}
          {open < 1 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, clipPath: `path('M ${CX} ${CY} V ${CY - R} A ${R} ${R} 0 0 1 ${CX + R} ${CY} z')`, translate: `${open * 300}px ${-open * 240}px`, opacity: 1 - ramp(f, 208, 225) }}>{open > 0 ? <Globe cx={CX} cy={CY} r={R} lon={-20 + f * 0.16} res={440} /> : null}</div> : null}
        </>}
        <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          <defs>
            <radialGradient id="pl-x" gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r={R}><stop offset="0.5" stopColor="#FF8A3A" stopOpacity={0} /><stop offset="0.56" stopColor="#FF9A48" stopOpacity={0.95} /><stop offset="0.8" stopColor="#E2552A" stopOpacity={0.85} /><stop offset="1" stopColor="#8E2F1C" stopOpacity={0.6} /></radialGradient>
            <radialGradient id="pl-y" gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r={R * 0.56}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.33" stopColor="#FFF4C4" /><stop offset="0.38" stopColor="#FFCB45" /><stop offset="0.94" stopColor="#F59A1F" /><stop offset="1" stopColor="#F59A1F" stopOpacity={0} /></radialGradient>
          </defs>
          {xr > 0 ? <circle cx={CX} cy={CY} r={R - 4} fill="url(#pl-x)" opacity={xr * 0.92} /> : null}
          {xm > 0 ? <circle cx={CX} cy={CY} r={R * 0.56 * (0.7 + 0.3 * springAt(f, c("metal") - 3, 11, 160))} fill="url(#pl-y)" opacity={xm} /> : null}
          {lineIn > 0 ? <g stroke="#FFFFFF" strokeLinecap="round">
            <g stroke="#06142E" opacity={0.55}><path d={`M ${CX - R * lineIn} ${CY} H ${CX + R * lineIn}`} strokeWidth={16} /></g>
            <path d={`M ${CX - R * lineIn} ${CY} H ${CX + R * lineIn}`} strokeWidth={7} />
            {[-1, 1].map((d) => <path key={d} d={`M ${CX + d * R * lineIn} ${CY - 46} v 92`} strokeWidth={9} stroke="#FFC53A" />)}
            {new Array(25).fill(0).map((_, i) => { const u = (i - 12) / 12.74; return Math.abs(u) < lineIn ? <path key={i} d={`M ${CX + u * R} ${CY} v ${i % 2 ? -14 : -24}`} strokeWidth={3} /> : null; })}
          </g> : null}
          <Diorama f={f} look={ramp(f, c("without"), c("without") + 1)} />
        </svg>
      </AbsoluteFill>
      {f < 60 ? <Svg><path d={`M ${you[0]} ${you[1]} l -22 -34 h 44 z`} fill="#FFC53A" opacity={ramp(f, c("you're"), c("you're") + 3) * (1 - ramp(f, 45, 50))} /></Svg> : null}
      <Label x={you[0] - mix(150, 108, ramp(f, 58, 78)) * ramp(f, 47, 58)} y={Math.max(96, you[1] - mix(74, -14, ramp(f, 47, 58)))} text="YOU" size={mix(76, 46, ramp(f, 20, 78))} at={c("you're") - 2} out={194} bg="#FFC53A" ink="#1B1508" anchor={"center"} />
      <Label x={1170} y={250} text="ROCK" size={62} at={c("rock") - 2} out={114} bg="#7E2417" />
      <Label x={960} y={480} text="METAL" size={62} at={c("metal") - 2} out={113} bg="#5A2E00" ink="#FFE9A8" />
      <Label x={960} y={610} text={`${fmt(n)} km`} size={124} at={c("almost")} out={192} bg="#06142E" track="-0.02em" />
      {[[0.77, 104], [0.37, 78], [0.075, 52]].map(([r, z], i) => { const a = c("inside") - 10 + i * 9, o = has ? at(...([[738, 520], [1004, 366], [948, 484]][i] as [number, number])) : at(...q(r)); return <Label key={i} x={o[0]} y={o[1] + 5 * Math.sin(f / 7 + i * 2)} text="?" size={z} at={a} out={300} bg={["#FFFFFF", "#7A2410", "#2A1606"][i]} ink={["#8E2412", "#FFFFFF", "#FFD968"][i]} rot={6 * Math.sin(f / 9 + i)} />; })}
      <Label x={1430} y={700} text="VISITORS: 0" size={70} at={c("without") - 2} out={302} bg="#FFC53A" ink="#1B1508" rot={-4} />
    </AbsoluteFill>
  );
};

const SOIL = ["#6B4327", "#8A5A34", "#A5703F", "#7C6A5A", "#5E5148"];
const Meadow: React.FC<{ f: number; gap: number }> = ({ f, gap }) => {
  const dots = useMemo(() => new Array(150).fill(0).map((_, i) => ({ x: random("dx" + i) * 2400 - 1200, y: 40 + random("dy" + i) * 1300, r: 3 + random("dr" + i) ** 2 * 17, c: i % 3 })), []);
  const op = Math.min(1, gap / 90), L = jag(0, 0, 0, 1700, 26, 20 * op, "cl"), Rr = jag(0, 0, 0, 1700, 26, 20 * op, "cr");
  const ground = (d: -1 | 1) => {
    const E = (d < 0 ? L : Rr).map(([x, y]) => [x + (d * gap) / 2, y] as [number, number]);
    const clip = `${line(E)} L ${d * 1500} 1700 L ${d * 1500} 0 z`;
    return <g key={d}><defs><clipPath id={`mw${d}`}><path d={clip} /></clipPath></defs>
      <g clipPath={`url(#mw${d})`}>
        {SOIL.map((c, i) => <path key={i} d={`M -1500 ${[0, 130, 330, 560, 860][i]} q 375 ${i % 2 ? 34 : -30} 750 0 t 750 0 t 750 0 t 750 0 V 1800 H -1500 z`} fill={c} />)}
        {dots.map((q, i) => <ellipse key={i} cx={q.x} cy={q.y} rx={q.r} ry={q.r * 0.7} fill={["#C9A67A", "#3E2818", "#9A8D80"][q.c]} opacity={0.55} />)}
        <rect x={-1500} y={-4} width={3000} height={30} fill="#3F8F33" /><rect x={-1500} y={-6} width={3000} height={12} fill="#74C247" />
      </g>
      <path d={line(E)} fill="none" stroke="#2A170C" strokeWidth={9} opacity={gap > 1 ? 0.7 : 0} />
      <Grass x0={d < 0 ? -1200 : gap / 2 + 4} x1={d < 0 ? -gap / 2 - 4 : 1200} y={0} h={34} n={110} f={f} seed={`mw${d}`} />
    </g>;
  };
  return (
    <g>
      <defs><linearGradient id="mwg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5A2412" /><stop offset="0.4" stopColor="#C2461C" /><stop offset="1" stopColor="#FFB23E" /></linearGradient></defs>
      <rect x={-gap / 2 - 60} y={4} width={gap + 120} height={1690} fill={gap > 1 ? "url(#mwg)" : "#6B4327"} />
      {[-1, 1].map((d) => ground(d as 1))}
    </g>
  );
};
export const Hills: React.FC<{ f: number; y: number }> = ({ f, y }) => (
  <g>
    <path d={`M -300 ${y} Q 100 ${y - 230} 520 ${y - 90} T 1240 ${y - 130} T 2300 ${y - 60} V ${y + 60} H -300 z`} fill="#8CC7A8" />
    <path d={`M -300 ${y} Q 260 ${y - 130} 720 ${y - 30} T 1500 ${y - 70} T 2300 ${y - 20} V ${y + 60} H -300 z`} fill="#5FB05E" />
    {[[190, 150], [330, 110], [1420, 170], [1590, 130], [1760, 190]].map(([x, h], i) => <Tree key={i} x={x} y={y + 6} h={h} sway={Math.sin(f / 18 + i) * 1.4} c={i % 2 ? "#4B9A40" : "#357F3A"} />)}
  </g>
);

// layers the drop rushes through: soil browns, grey crust, orange upper mantle, red lower mantle (radii as part of the Earth)
const TONES = ["#8A5A34", "#5E5148", "#9A8068", "#6E6259", "#E08A3C", "#B9502A", "#F2A04A", "#C2461C", "#E8703A", "#8E2F1C", "#D9482F", "#7A2418", "#C2401A", "#F0803C"];
const BANDS = new Array(26).fill(0).map((_, i) => { const e = (n: number) => 1 - 0.454 * (n / 26) ** 1.1; return { a: e(i), b: e(i + 1), c: TONES[i < 4 ? i : i < 11 ? 4 + (i % 4) : 8 + (i % 6)], o: 0.92 }; });
const LUMPS = new Array(90).fill(0).map((_, i) => { const u = random("ld" + i); return { d: 1 - 0.45 * u, x: (i % 2 ? 1 : -1) * (190 + random("lx" + i) * 800), r: 26 + random("lr" + i) ** 2 * 120, t: random("lt" + i) * 360, c: u < 0.2 ? ["#3E2C20", "#B9A48A"][i % 2] : u < 0.5 ? ["#7A3414", "#FFC070", "#6E8A3A"][i % 3] : ["#5A160E", "#FF9A58"][i % 2] }; });

export const Go: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string) => cue("go", p), e = (p: string) => cueEnd("go", p);
  const go = c("go"), t0 = c("straight"), tC = c("center"), t2 = c("that's");
  const R0 = 14000, fall = ramp(f, t0 - 1, tC + 2, Easing.inOut(Easing.quad)), pull = ramp(f, t2 - 2, t2 + 34, Easing.inOut(Easing.cubic));
  const r = Math.exp(mix(mix(Math.log(R0), Math.log(1500), ramp(f, t0 + 8, tC + 6)), Math.log(395), pull));
  const px = mix(960, 640, pull), py = mix(mix(700, 500, fall), 525, pull);
  const cy = py + (1 - fall) * r, top = cy - r, k = r / R0;
  const open = 150 * springAt(f, go - 3, 13, 120), [sx, sy] = [10 * hit(f, go, 6) * Math.sin(f * 2.7), 10 * hit(f, go, 6) * Math.cos(f * 3.3)];
  const tip = keysAt(f, [[t0 + 2, 0], [c("feet"), 0.03], [tC - 4, 1]], Easing.inOut(Easing.quad));
  const land = springAt(f, tC, 12, 130);
  const cnt = ramp(f, t2 + 4, e("seventy-one") - 1, (t) => t), mark = mix(top, cy, cnt);
  const space = ramp(f, t0 + 16, t0 + 30) * (1 - pull);
  const you = Math.max(k * 360, pull > 0.05 ? 78 * pull : 0);
  const speed = Math.sin(fall * Math.PI);
  // the traveller keeps on screen while the layers rush up past them
  const dive = f > t0 + 1 && pull < 0.35, feet = Math.max(top + 2, mix(640, 452, ramp(fall, 0.6, 1))), falling = feet > top + 3;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#3FA7EC 0%, #8ED2FA 45%, #DDF4FF 78%)", overflow: "hidden" }}>
      <Svg>
        <defs><radialGradient id="go-sun"><stop offset="0" stopColor="#FFFBE0" /><stop offset="0.35" stopColor="#FFF0A8" stopOpacity={0.75} /><stop offset="1" stopColor="#FFF0A8" stopOpacity={0} /></radialGradient></defs>
        <g transform={`translate(0 ${pull > 0 ? 0 : top - 700})`}>
          <circle cx={1530} cy={190} r={300} fill="url(#go-sun)" /><circle cx={1530} cy={190} r={62} fill="#FFF6C2" />
          <Cloud x={300 + f * 0.7} y={190} s={1.25} /><Cloud x={1180 + f * 0.45} y={310} s={0.85} o={0.9} /><Cloud x={1720 + f * 0.6} y={420} s={0.7} o={0.85} /><Cloud x={680 + f * 0.3} y={120} s={0.6} o={0.8} />
          {pull > 0 ? <><Cloud x={1300 + f * 0.5} y={860} s={1.5} o={0.9} /><Cloud x={150 + f * 0.3} y={820} s={1.1} o={0.9} /></> : null}
          {pull <= 0 ? <Hills f={f} y={700} /> : null}
        </g>
        <g transform={`translate(${sx} ${sy})`}>
          {f > t0 ? <DeepEarth cx={px} cy={cy} r={r} f={f * 1.5} id="go" crustPx={mix(300 * k + 8, 5, pull)} land={pull > 0.3} /> : null}
          {f > t0 && pull < 1 ? <g opacity={(1 - ramp(pull, 0, 0.5)) * (1 - 0.55 * ramp(fall, 0.75, 1))}>
            {BANDS.map((b, i) => { const q = (b.a + b.b) / 2, w = (b.a - b.b) * r; return cy - b.a * r > 1100 || cy - b.b * r < -900 ? null : <circle key={i} cx={px} cy={cy} r={q * r} fill="none" stroke={b.c} strokeWidth={w + 1} opacity={b.o} />; })}
            {LUMPS.map((b, i) => { const y = cy - b.d * r, z = b.r * Math.sqrt(k); return y > 1250 || y < -170 ? null : <g key={i} transform={`translate(${px + b.x} ${y}) scale(${z} ${z * (1 + 1.1 * speed)}) rotate(${b.t})`}><path d="M -1 0 L -.4 -.7 L .6 -.55 L 1 .1 L .3 .7 L -.6 .5 z" fill={b.c} /><path d="M -.4 -.7 L .6 -.55 L 0 0 z" fill="#FFFFFF" opacity={0.28} /></g>; })}
            <rect x={px - 80} y={Math.max(-20, top)} width={160} height={Math.max(0, Math.min(1120, cy - 0.546 * r) - Math.max(-20, top))} fill="#FFC25A" opacity={0.42} />
          </g> : null}
          {k > 0.12 && top > -2400 ? <g transform={`translate(${px} ${top}) scale(${k})`}><Meadow f={f} gap={open} /></g> : null}
          {f > t0 ? <g strokeLinecap="round">
            <path d={`M ${px} ${Math.max(top, -200)} V ${mix(top, cy, tip)}`} stroke="#3A0F08" strokeWidth={mix(20, 14, pull)} opacity={0.4} />
            <path d={`M ${px} ${Math.max(top, -200)} V ${mix(top, cy, tip)}`} stroke="#FFFFFF" strokeWidth={mix(11, 6, pull)} strokeDasharray={pull > 0.4 ? undefined : "34 26"} strokeDashoffset={-(top % 60)} />
            {tip < 1 && mix(top, cy, tip) > feet + 40 ? <g transform={`translate(${px} ${Math.min(1000, mix(top, cy, tip))})`}><path d="M -34 -26 L 0 26 L 34 -26 L 0 -8 z" fill="#FFC53A" stroke="#3A0F08" strokeWidth={5} strokeLinejoin="round" /></g> : null}
            {pull > 0.4 ? new Array(14).fill(0).map((_, i) => <path key={i} d={`M ${px} ${top + (r * i) / 12.742 / 1} h ${(i % 2 ? 16 : 30) * ramp(f, t2 + 14 + i, t2 + 22 + i)}`} stroke="#FFFFFF" strokeWidth={5} />) : null}
          </g> : null}
          {pull > 0.4 ? <g transform={`translate(${px} ${mark})`}><path d="M 44 0 l 34 -22 v 44 z" fill="#FFC53A" stroke="#3A0F08" strokeWidth={4} /><circle r={13} fill="#FFC53A" stroke="#3A0F08" strokeWidth={4} /></g> : null}
          {land > 0 ? <g transform={`translate(${px} ${cy})`}>
            {[0, 16, 32].map((d) => { const u = ((f - tC + d) % 48) / 48; return f - tC > d - 16 ? <circle key={d} r={mix(20, 150, u) * mix(1, 0.4, pull)} fill="none" stroke="#C2401A" strokeWidth={7 * (1 - u)} opacity={1 - u} /> : null; })}
            <circle r={mix(24, 13, pull) * land} fill="#D6341A" stroke="#FFFFFF" strokeWidth={6} /></g> : null}
          {space > 0 ? new Array(46).fill(0).map((_, i) => { const x = random("w" + i) * 1920, u = (random("wy" + i) + f * (0.05 + 0.05 * random("ws" + i))) % 1; return <path key={i} d={`M ${x} ${1300 - u * 1500} v ${-260 * speed}`} stroke={i % 2 ? "#FFE3A8" : "#FFFFFF"} strokeWidth={2 + random("ww" + i) * 5} strokeLinecap="round" opacity={0.5 * speed * space} />; }) : null}
          {space > 0 ? new Array(16).fill(0).map((_, i) => { const u = (random("ky" + i) + f * (0.035 + 0.03 * random("ks" + i))) % 1, z = 40 + random("kz" + i) * 130, x = random("kx" + i) * 1920; if (fall > 0.44) return Math.abs(x - 960) < 130 ? null : <ellipse key={i} cx={x} cy={1250 - u * 1450} rx={z * 0.16} ry={z * (0.2 + 0.75 * speed)} fill={i % 2 ? "#FFF6D2" : "#F07A1E"} opacity={0.75 * speed * space} />; return Math.abs(x - 960) < 130 ? null : <g key={i} opacity={0.75 * speed * space} transform={`translate(${x} ${1250 - u * 1450}) rotate(${random("kr" + i) * 360 + f * 2})`}><path d={`M ${-z} 0 L ${-z * 0.4} ${-z * 0.7} L ${z * 0.6} ${-z * 0.55} L ${z} ${z * 0.1} L ${z * 0.3} ${z * 0.7} L ${-z * 0.6} ${z * 0.5} z`} fill="#7A2616" /><path d={`M ${-z * 0.4} ${-z * 0.7} L ${z * 0.6} ${-z * 0.55} L 0 0 z`} fill="#F08A3C" /></g>; }) : null}
          {pull > 0.05 ? <Person x={px} y={top + 2} h={you} pose="lookdown" t={f} /> : null}
          {pull < 0.35 ? <g opacity={1 - ramp(pull, 0.1, 0.35)}>
            {falling ? [-1, 1].map((d) => [0, 1, 2].map((i) => <path key={`${d}${i}`} d={`M ${960 + d * (50 + i * 34)} ${feet - 150 - i * 40} v ${-(170 + i * 90) * speed}`} stroke="#FFFFFF" strokeWidth={9 - i * 2} strokeLinecap="round" opacity={0.7} />)) : null}
            <Person x={mix(960 - 91, 960, ramp(f, t0 - 1, t0 + 10))} y={feet} h={mix(360, 230, ramp(fall, 0.5, 1))} pose={dive ? "fall" : "lookdown"} t={f * 2} rot={dive ? 7 * Math.sin(f / 5) : 0} /></g> : null}
          {f >= go - 3 && f < go + 26 ? new Array(26).fill(0).map((_, i) => { const u = f - go + 3, a = -Math.PI / 2 + (random("ea" + i) - 0.5) * 2.2, v = 8 + random("ev" + i) * 15; return <circle key={i} cx={960 + (random("ex" + i) - 0.5) * 120 + Math.cos(a) * v * u} cy={690 + Math.sin(a) * v * u + 0.75 * u * u} r={4 + random("er" + i) * 10} fill={["#6B4327", "#4E9E37", "#A5703F"][i % 3]} />; }) : null}
        </g>
      </Svg>
      <Label x={960} y={690} text="CENTER" size={104} at={tC - 2} out={t2 - 1} bg="#7A1E0C" track="0.06em" />
      <Label x={1110} y={500} text={`${fmt(6371 * cnt)} km`} size={164} at={t2 + 25} bg="none" ink="#0B2A4A" anchor="left" track="-0.04em" />
    </AbsoluteFill>
  );
};
