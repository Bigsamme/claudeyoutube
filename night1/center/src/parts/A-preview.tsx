import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../../templates/remotion/Hud";
import { Person } from "../../../../templates/remotion/Person";
import { cue } from "../film";
import { clamp01, hit, jag, Label, line, mix, out3, ramp, shake, Spark, springAt, TAU, Thermo } from "./A-kit";

type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm3 = (a: V, b: V, c: V): V => { const [u, v] = [sub(b, a), sub(c, a)], n: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
const ring = (n: number, r: number, y: number, o = 0): V[] => new Array(n).fill(0).map((_, i) => [r * Math.cos(((i + o) / n) * TAU), y, r * Math.sin(((i + o) / n) * TAU)]);
const BRILLIANT = (() => {
  const t = ring(8, 0.56, 0.4), k = ring(8, 0.82, 0.22, 0.5), g = ring(16, 1, 0.03), p = ring(8, 0.5, -0.42, 0.5), cu: V = [0, -0.86, 0], F: V[][] = [t];
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, h = (i + 7) % 8, a = 2 * i, b = (a + 1) % 16, c = (a + 2) % 16; F.push([t[i], t[j], k[i]], [t[i], k[i], g[a], k[h]], [k[i], g[b], g[a]], [k[i], g[c], g[b]], [g[a], g[b], p[i]], [g[b], g[c], p[i]], [g[a], p[i], cu, p[h]]); }
  return F;
})();
/** Turning brilliant-cut diamond. spin, tip in radians, r = girdle radius px. */
const Gem: React.FC<{ x: number; y: number; r: number; spin: number; tip: number; roll?: number }> = ({ x, y, r, spin, tip, roll = 0 }) => {
  const turn = ([a, b, c]: V): V => { const [X, Z] = [a * Math.cos(spin) - c * Math.sin(spin), a * Math.sin(spin) + c * Math.cos(spin)]; return [X, b * Math.cos(tip) - Z * Math.sin(tip), b * Math.sin(tip) + Z * Math.cos(tip)]; };
  const faces = BRILLIANT.map((q, i) => { const p = q.map(turn); let n = norm3(p[0], p[1], p[2]); const c = p.reduce((s, v) => [s[0] + v[0] / p.length, s[1] + v[1] / p.length, s[2] + v[2] / p.length] as V, [0, 0, 0] as V); if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]]; return { p, n, i }; });
  const draw = (q: (typeof faces)[0], front: boolean) => {
    const l = clamp01(0.5 + 0.55 * (-0.45 * q.n[0] + 0.7 * q.n[1] + 0.5 * q.n[2])), tw = 0.5 + 0.5 * Math.sin(q.n[0] * 11 + q.n[1] * 7 + q.i * 2.3 + spin * 3), k = front ? 0.6 * l + 0.4 * tw : 0.3 + 0.7 * tw;
    const fire = tw > 0.93 ? ["#FFD9F2", "#FFF2B8", "#C9FFE9"][q.i % 3] : null;
    return <path key={`${front}${q.i}`} d={`M ${q.p.map((v) => `${(v[0] * r).toFixed(1)} ${(-v[1] * r).toFixed(1)}`).join("L")} z`} fill={fire ?? `rgb(${mix(38, 250, k ** 1.3)},${mix(110, 253, k)},${mix(172, 255, k)})`} fillOpacity={front ? 0.62 : 1} stroke="#FFFFFF" strokeOpacity={front ? 0.85 : 0.25} strokeWidth={front ? 2.4 : 1.2} strokeLinejoin="round" />;
  };
  return <g transform={`translate(${x} ${y}) rotate(${roll})`}>{faces.filter((q) => q.n[2] <= 0).map((q) => draw(q, false))}{faces.filter((q) => q.n[2] > 0).map((q) => draw(q, true))}</g>;
};

/** Card that sweeps in over the last one behind a slanted bright edge, starting at `at`. */
const Card: React.FC<{ at: number; until: number; edge: string; bg: string; children: React.ReactNode }> = ({ at, until, edge, bg, children }) => {
  const f = useCurrentFrame();
  if (f < at || f > until + 13) return null;
  const p = at < 0 ? 1 : ramp(f, at, at + 11, Easing.inOut(Easing.cubic)), x = mix(2340, -20, p), push = f > until ? -260 * ramp(f, until, until + 11) : (1 - p) * 220;
  return (
    <>
      {p < 1 ? <Svg><path d={`M ${x - 46} -10 L 2400 -10 V 1100 H ${x - 366} z`} fill={edge} /></Svg> : null}
      <AbsoluteFill style={{ background: bg, clipPath: p < 1 ? `polygon(${x}px 0, 2400px 0, 2400px 1080px, ${x - 320}px 1080px)` : undefined }}>
        <AbsoluteFill style={{ translate: `${push}px 0` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </>
  );
};
const wob = (x: number, y: number, rx: number, ry: number, f: number, seed: number) => {
  const p: [number, number][] = []; // dome from left foot to right foot, lumpy top
  for (let i = 0; i <= 60; i++) { const u = i / 60, a = Math.PI * (1 - u), k = 1 + 0.07 * Math.sin(u * 17 + seed + f / 21) + 0.05 * Math.sin(u * 29 + seed * 2 - f / 17), w = Math.sin(a) ** 0.62; p.push([x + Math.cos(a) * rx * (1.16 - 0.2 * w) * (0.95 + 0.05 * k), y - w * ry * (u > 0.12 && u < 0.88 ? k * 0.94 : 1)]); }
  return p;
};
const Mass: React.FC<{ x: number; y: number; rx: number; ry: number; f: number; seed: number }> = ({ x, y, rx, ry, f, seed }) => {
  const id = `ms${seed}`, d = `${line(wob(x, y, rx, ry, f, seed))} L ${x + rx * 1.3} ${y + 160} H ${x - rx * 1.3} z`;
  return <g><defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#FF6B8E" /><stop offset="0.35" stopColor="#D91F4E" /><stop offset="0.8" stopColor="#7A0B36" /><stop offset="1" stopColor="#FF8A3A" /></linearGradient><clipPath id={`${id}c`}><path d={d} /></clipPath></defs>
    <path d={d} fill="none" stroke="#FF3F7A" strokeWidth={34} opacity={0.2} /><path d={d} fill={`url(#${id})`} />
    <g clipPath={`url(#${id}c)`}>{new Array(17).fill(0).map((_, i) => { const u = random(`${seed}m${i}`), v = random(`${seed}n${i}`), r = 36 + random(`${seed}o${i}`) * 80, [a, b] = [x + (u - 0.5) * rx * 2, y - v * ry * 0.95]; return <g key={i}><ellipse cx={a + 8} cy={b + 12} rx={r} ry={r * 0.8} fill="#5A0628" opacity={0.3} /><ellipse cx={a} cy={b} rx={r} ry={r * 0.78} fill="#E63461" opacity={0.42} /><ellipse cx={a - r * 0.3} cy={b - r * 0.28} rx={r * 0.44} ry={r * 0.24} fill="#FFC1C9" opacity={0.35} /></g>; })}</g></g>;
};
const Sunny: React.FC<{ x: number; y: number; r: number; f: number; id: string; cols: string[]; rays?: boolean }> = ({ x, y, r, f, id, cols, rays }) => (
  <g>
    <defs><radialGradient id={id} cx="0.4" cy="0.38" r="0.65"><stop offset="0" stopColor={cols[0]} /><stop offset="0.55" stopColor={cols[1]} /><stop offset="1" stopColor={cols[2]} /></radialGradient><radialGradient id={`${id}g`}><stop offset="0.55" stopColor={cols[1]} stopOpacity={0.75} /><stop offset="1" stopColor={cols[2]} stopOpacity={0} /></radialGradient><clipPath id={`${id}c`}><circle cx={x} cy={y} r={r} /></clipPath></defs>
    <circle cx={x} cy={y} r={r * 1.55} fill={`url(#${id}g)`} opacity={0.8 + 0.1 * Math.sin(f / 5)} />
    {rays ? new Array(18).fill(0).map((_, i) => { const a = (i / 18) * TAU + f * 0.004, l = r * (1.13 + 0.13 * Math.sin(f / 6 + i * 2)); return <path key={i} d={`M ${x + Math.cos(a - 0.11) * r * 0.98} ${y + Math.sin(a - 0.11) * r * 0.98} Q ${x + Math.cos(a) * r} ${y + Math.sin(a) * r} ${x + Math.cos(a + 0.04) * l} ${y + Math.sin(a + 0.04) * l} Q ${x + Math.cos(a + 0.05) * r} ${y + Math.sin(a + 0.05) * r} ${x + Math.cos(a + 0.12) * r * 0.98} ${y + Math.sin(a + 0.12) * r * 0.98} z`} fill="#FFB02E" />; }) : null}
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    <g clipPath={`url(#${id}c)`}>{new Array(rays ? 90 : 26).fill(0).map((_, i) => {
      const a = random(id + i) * TAU, q = Math.sqrt(random(id + "q" + i)) * r, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, z = r * (rays ? 0.05 + 0.05 * random(id + "z" + i) : 0.16 + 0.2 * random(id + "z" + i));
      return rays ? <ellipse key={i} cx={X} cy={Y} rx={z * 1.3} ry={z} fill={i % 3 ? "#FFF3B0" : "#F07A12"} opacity={0.32 + 0.2 * Math.sin(f / 8 + i)} /> : <path key={i} d={`M ${X} ${Y - z} L ${X + z * 0.9} ${Y - z * 0.2} L ${X + z * 0.4} ${Y + z} L ${X - z * 0.7} ${Y + z * 0.4} z`} fill={i % 2 ? "#FFFFFF" : "#F6B24A"} stroke="#FFFFFF" strokeWidth={2} opacity={0.26 + 0.14 * Math.sin(f / 7 + i)} />;
    })}</g>
  </g>
);

export const Preview: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string, n = 0) => cue("preview", p, n);
  const dia = c("diamonds"), wat = c("water"), hid = c("hidden"), two = c("two"), ball = c("and a ball"), bot = c("and at the very");
  const drop = 0.42 * ramp(f, -12, dia - 7, (t) => t) + 0.58 * springAt(f, dia - 8, 11, 120), gy = mix(215, 480, drop) - 30 * Math.abs(Math.sin(f / 20)) * ramp(f, dia + 20, dia + 40);
  const split = 150 * springAt(f, wat - 3, 13, 110), crack = ramp(f, hid - 2, hid + 12, (t) => t);
  const rise = 0.34 * ramp(f, two - 8, c("buried") + 6, out3) + 0.66 * springAt(f, c("shapes") - 5, 15, 70), H = 620 * rise, n = Math.round(100 * ramp(f, c("taller"), c("everests") - 2, (t) => t)), base = 832, eh = 5.49;
  const sun = 0.3 * springAt(f, c("nearly") - 4, 15, 90) + 0.7 * springAt(f, c("surface") - 5, 14, 90), heat = ramp(f, c("nearly") - 6, c("hot") + 8, out3), sh = ramp(f, c("surface") - 2, c("sun") + 6, out3);
  const zero = ramp(f, c("weigh"), c("nothing") + 14, Easing.inOut(Easing.cubic)), fl = ramp(f, c("nothing") - 8, 396, Easing.inOut(Easing.quad));
  const kg = Math.round(70 * (1 - zero)), nd = (-120 + (kg / 100) * 240 + (f < c("you'd") ? 5 * Math.sin(f / 3) * hit(f, bot + 14, 14) : 0)) * (Math.PI / 180) - Math.PI / 2;
  const cj = jag(960, 190, 960, 780, 13, 44, "cz");
  const half = (d: -1 | 1) => {
    const P = d < 0 ? [[960, 190], [760, 230], [600, 400], [560, 610], [720, 760], [960, 780]] : [[960, 190], [1130, 215], [1330, 350], [1380, 570], [1230, 740], [960, 780]];
    const M = d < 0 ? [780, 480] : [1150, 460], cols = d < 0 ? ["#7FB6FF", "#3E7FEA", "#2458C4", "#173F9C", "#1E4DB0"] : ["#5C9BF7", "#2E6BDB", "#1B49AE", "#12337F", "#1A429C"];
    const edge = line(cj);
    return <g transform={`translate(${d * split} ${split * 0.1}) rotate(${d * split * 0.045} 960 780)`}>
      <clipPath id={`h${d}`}><path d={`${edge} L ${960 + d * 700} 900 L ${960 + d * 700} 60 z`} /></clipPath>
      <g clipPath={`url(#h${d})`}><path d={`M ${[...P, [960 - d * 80, 800], [960 - d * 80, 170]].map((q) => q.join(" ")).join("L")} z`} fill={cols[1]} />
        {P.slice(0, -1).map((q, i) => <path key={i} d={`M ${q.join(" ")} L ${P[i + 1].join(" ")} L ${M.join(" ")} z`} fill={cols[i]} stroke="#BFDCFF" strokeWidth={3} strokeOpacity={0.6} />)}
        <path d={`M 960 190 L ${M.join(" ")} L 960 780 L ${960 - d * 90} 780 V 190 z`} fill={d < 0 ? "#4C8DF2" : "#3672DE"} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${M[0] + d * (30 + i * 26)} ${300 + i * 74} l ${-d * 90} 40`} stroke="#DDEEFF" strokeWidth={5} opacity={0.4} strokeLinecap="round" />)}</g>
      <path d={edge} fill="none" stroke="#D8F6FF" strokeWidth={split > 3 ? 12 : 0} strokeLinejoin="round" /></g>;
  };
  const [hx, hy] = shake(f, wat, 12);
  return (
    <AbsoluteFill style={{ background: "#CFEBFA", overflow: "hidden" }}>
      <Card at={-1} until={hid - 1} edge="#FFFFFF" bg="radial-gradient(circle at 50% 42%, #FFFFFF 0%, #CDEBFB 35%, #7FBEE6 75%, #4E93C6 100%)">
        <Svg>
          {new Array(9).fill(0).map((_, i) => <path key={i} d={`M ${i * 300 - 300 + f * 0.8} -20 l 260 540 l -380 580 z`} fill={i % 2 ? "#FFFFFF" : "#3C86BE"} opacity={0.13} />)}
          {new Array(14).fill(0).map((_, i) => { const u = (random("pd" + i) + f * 0.006 * (0.6 + random("pe" + i))) % 1; return <Gem key={i} x={random("pc" + i) * 1920} y={-80 + u * 1240} r={30 + 74 * random("pr" + i) ** 2} spin={f * 0.05 + i} tip={0.5 + i} />; })}
          <ellipse cx={960} cy={880} rx={330 * drop} ry={34 * drop} fill="#1F5C8C" opacity={0.35} />
          <Gem x={960} y={gy} r={390} spin={f * 0.035 + (1 - drop) * 5} tip={0.42} roll={(1 - drop) * -70 + 4 * Math.sin(f / 15)} />
          {[[700, 330, 110], [1240, 300, 150], [1010, 610, 90], [840, 220, 70], [1150, 480, 60]].map(([x, y, r], i) => <Spark key={i} x={x} y={y} r={r * (hit(f, dia + i * 4, 9) + 0.35 * Math.max(0, Math.sin(f / 5 + i * 2)))} rot={f} />)}
        </Svg>
        <Label x={960} y={130} text="150 km DOWN" size={58} at={dia - 4} bg="#0F3E66" />
      </Card>
      <Card at={hid - 2} until={two - 1} edge="#8FE6FF" bg="radial-gradient(circle at 50% 46%, #2E6BE0 0%, #123A9C 45%, #071C5C 100%)">
        <Svg>
          {new Array(40).fill(0).map((_, i) => { const x = random("bx" + i) * 1920, y = random("by" + i) * 1080, r = 20 + random("bz" + i) * 90; return <path key={i} d={`M ${x} ${y - r} L ${x + r * 0.8} ${y} L ${x + r * 0.2} ${y + r} L ${x - r * 0.7} ${y + r * 0.3} z`} fill={i % 2 ? "#4E8DF5" : "#0B2A7C"} opacity={0.3 + 0.12 * Math.sin(f / 8 + i)} />; })}
          <g transform={`translate(${hx} ${hy})`}>
            {split > 2 ? <circle cx={960} cy={480} r={330 + 14 * Math.sin(f / 5)} fill="#9CF0FF" opacity={0.28 * Math.min(1, split / 100)} /> : null}
            {half(-1)}{half(1)}
            {crack > 0 && split < 4 ? <path d={line(cj)} fill="none" stroke="#EFFFFF" strokeWidth={9} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} /> : null}
            {split > 2 ? <g transform={`translate(960 ${500 + 10 * Math.sin(f / 7)}) scale(${Math.min(1.25, split / 112)})`}><path d="M 0 -150 C 26 -92 96 -34 96 38 A 96 96 0 0 1 -96 38 C -96 -34 -26 -92 0 -150 z" fill="#35C8FF" stroke="#E9FDFF" strokeWidth={6} /><path d="M -96 38 A 96 96 0 0 0 96 38 Q 50 66 0 52 T -96 38 z" fill="#0E86D8" /><path d="M -58 30 Q -56 -14 -22 -56" stroke="#FFFFFF" strokeWidth={15} fill="none" strokeLinecap="round" /></g> : null}
            {new Array(22).fill(0).map((_, i) => { const u = f - wat; if (u < 0 || u > 26) return null; const a = random("ka" + i) * TAU, v = 14 + random("kv" + i) * 22; return <path key={i} transform={`translate(${960 + Math.cos(a) * v * u} ${480 + Math.sin(a) * v * u + 0.5 * u * u}) rotate(${u * 14 + i * 40})`} d="M -16 0 L 4 -20 L 18 8 z" fill={i % 2 ? "#A9D4FF" : "#4E8DF5"} />; })}
          </g>
        </Svg>
        <Label x={960} y={118} text="410 km DOWN" size={58} at={hid - 2} out={two - 4} bg="#EAF6FF" ink="#0B2A7C" />
      </Card>
      <Card at={two - 2} until={ball - 1} edge="#FFC53A" bg="linear-gradient(#3A0A3E 0%, #7A1555 45%, #B5325C 80%, #E0703E 100%)">
        <Svg>
          {new Array(16).fill(0).map((_, i) => <path key={i} d={`M -40 ${60 + i * 52} q 240 ${i % 2 ? 40 : -40} 500 0 t 500 0 t 500 0 t 500 0`} transform={`translate(${-60 * Math.sin(f / 40 + i)} 0)`} fill="none" stroke={i % 2 ? "#FF7AA6" : "#2A0630"} strokeWidth={10 + (i % 3) * 8} opacity={0.16} />)}
          <Mass x={440} y={base + 24} rx={300} ry={H * 0.93} f={f} seed={1} /><Mass x={1420} y={base + 24} rx={330} ry={H} f={f} seed={2} />
          <defs><linearGradient id="pgc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFF0A6" /><stop offset="0.12" stopColor="#FFC543" /><stop offset="1" stopColor="#F28C1F" /></linearGradient></defs>
          <path d="M -40 890 Q 960 770 1960 890 V 1100 H -40 z" fill="url(#pgc)" />
          {new Array(n).fill(0).map((_, i) => { const y = base - 2 - i * eh; return <path key={i} d={`M 948 ${y} L 959 ${y - eh * 0.98} L 972 ${y} z`} fill={i % 10 === 9 ? "#FFC53A" : "#FFFFFF"} />; })}
          {n > 1 ? <path d={`M 990 ${base} V ${base - n * eh} M 982 ${base} h 16 M 982 ${base - n * eh} h 16`} stroke="#FFFFFF" strokeWidth={4} fill="none" /> : null}
          {f > c("taller") - 6 ? <g transform={`translate(800 ${700}) scale(${springAt(f, c("taller") - 6, 13, 150)})`}><path d="M 60 60 L 148 124" stroke="#FFFFFF" strokeWidth={6} /><circle r={92} fill="#8ED2FA" stroke="#FFFFFF" strokeWidth={9} /><path d="M -74 50 L -30 -6 L -12 6 L 8 -56 L 34 -14 L 46 -22 L 76 50 A 92 92 0 0 1 -74 50 z" fill="#5B6B80" /><path d="M -10 0 L 8 -56 L 28 -22 L 14 -14 L 6 -24 z" fill="#FFFFFF" /></g> : null}
        </Svg>
        <Label x={960} y={118} text="2,890 km DOWN" size={58} at={two} bg="#FFE9F0" ink="#6B0F3F" out={c("taller") - 6} />
        <Label x={960} y={186} text={n >= 100 ? "×100+" : `×${n}`} size={150} at={c("taller") - 2} out={ball - 1} bg="#2A0630" ink="#FFD968" track="-0.02em" />
      </Card>
      <Card at={ball - 2} until={bot - 1} edge="#FFF6D0" bg="radial-gradient(circle at 50% 50%, #E8641E 0%, #A5300F 55%, #5E1408 100%)">
        <Svg>
          {new Array(34).fill(0).map((_, i) => { const u = (random("eu" + i) + f * 0.008 * (0.5 + random("ev" + i))) % 1; return <circle key={i} cx={random("ex" + i) * 1920 + 30 * Math.sin(f / 12 + i)} cy={1100 - u * 1200} r={2 + 5 * random("er" + i)} fill="#FFD36B" opacity={0.7 * (1 - u)} />; })}
          <Sunny x={440} y={430} r={270 * springAt(f, ball - 2, 13, 100)} f={f} id="pvb" cols={["#FFFFFF", "#FFF0BE", "#FFB04A"]} />
          <Sunny x={mix(2350, 1480, sun)} y={430} r={270} f={f} id="pvs" cols={["#FFF6B8", "#FFC62E", "#F2820F"]} rays />
          {f > c("metal") ? <g transform={`translate(0 ${(1 - springAt(f, c("metal"), 14, 120)) * 900})`}><Thermo x={870} y={800} h={540} t={(5200 / 5800) * heat} /></g> : null}
          {f > c("hot") ? <g transform={`translate(0 ${(1 - springAt(f, c("hot"), 14, 120)) * 900})`}><Thermo x={1040} y={800} h={540} t={(5500 / 5800) * sh} color="#F59A1F" /></g> : null}
        </Svg>
        <Label x={440} y={790} text="5,200 °C" size={92} at={c("nearly") - 2} out={bot - 1} bg="#3A0C04" ink="#FFE9B8" /><Label x={1480} y={790} text="5,500 °C" size={92} at={c("sun") - 4} out={bot - 1} bg="#FFE27A" ink="#4A1A00" />
        <Label x={955} y={118} text="5,150 km DOWN" size={58} at={ball} bg="#FFF3CF" ink="#6B1E08" />
      </Card>
      <Card at={bot - 2} until={9999} edge="#F26B2A" bg="radial-gradient(circle at 50% 40%, #FFFFFF 0%, #FFF4E2 45%, #F3D9B4 100%)">
        <Svg>
          {[0, 1, 2, 3].map((i) => { const u = ((f + i * 22) % 88) / 88; return <circle key={i} cx={960} cy={480} r={120 + u * 1000} fill="none" stroke="#E9B679" strokeWidth={26 * (1 - u)} opacity={0.4 * (1 - u)} />; })}
          <ellipse cx={960} cy={908} rx={400} ry={24} fill="#8A5A2A" opacity={0.3} />
          <path d="M 690 640 H 1230 q 30 0 34 30 l 26 190 q 2 40 -40 40 H 670 q -42 0 -40 -40 l 26 -190 q 4 -30 34 -30 z" fill="#2F8F9E" /><path d="M 690 640 H 1230 q 30 0 34 30 H 656 q 4 -30 34 -30 z" fill="#7FD0D6" /><path d="M 640 800 L 1282 800 l 8 60 q 2 40 -40 40 H 670 q -42 0 -40 -40 z" fill="#1E6C7A" />
          <circle cx={960} cy={776} r={112} fill="#FFFFFF" stroke="#143F48" strokeWidth={10} />
          {new Array(21).fill(0).map((_, i) => { const a = ((-120 + i * 12) * Math.PI) / 180 - Math.PI / 2, q = i % 5 ? 84 : 74; return <path key={i} d={`M ${960 + Math.cos(a) * q} ${776 + Math.sin(a) * q} L ${960 + Math.cos(a) * 96} ${776 + Math.sin(a) * 96}`} stroke="#143F48" strokeWidth={i % 5 ? 3 : 6} />; })}
          <path d={`M 960 776 L ${960 + Math.cos(nd) * 86} ${776 + Math.sin(nd) * 86}`} stroke="#E03A24" strokeWidth={9} strokeLinecap="round" /><circle cx={960} cy={776} r={13} fill="#143F48" />
          <Person x={960 + 34 * Math.sin(fl * 3)} y={646 - 150 * fl + (fl > 0 ? 8 * Math.sin(f / 9) : 0)} h={430} pose={fl > 0.04 ? "float" : "stand"} rot={fl * 24} t={f} />
        </Svg>
        <Label x={420} y={480} text="6,371 km DOWN" size={54} at={bot + 6} bg="#7A2E0C" />
        <Label x={1500} y={480} text={`${kg} kg`} size={170} at={c("you'd") - 2} bg="#FFFFFF" ink="#C2361C" border="#C2361C" />
      </Card>
    </AbsoluteFill>
  );
};
