import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../../templates/remotion/Hud";
import { cue, cueEnd } from "../film";
import { clamp01, DeepEarth, hit, Label, line, mix, out3, ramp, shake, Spark, springAt, TAU } from "./A-kit";

const [INK, CORAL, PAPER] = ["#16305C", "#E8503C", "#F4EFE2"], io = Easing.inOut(Easing.cubic);
const [CMB, ICB] = [0.546, 0.192], SRC = -0.5; // source angle, radians clockwise from the top
type P2 = [number, number];
// P speed in Earth radii per second, close to the standard Earth models
const speed = (r: number) => (r > CMB ? mix(13.7, 8, ((r - CMB) / (1 - CMB)) ** 1.5) : r > ICB ? mix(10.3, 8.05, (r - ICB) / (CMB - ICB)) : 11.2) / 6371;
type Ray = { p: P2[]; end: boolean; bounce: boolean };
const DT = 6;
/** Follows one P ray from the quake through the section: bends with speed, refracts at the core, or bounces off it. One point every DT seconds. */
const trace = (take: number, bounce: boolean): Ray => {
  let x = Math.sin(SRC) * 0.999, y = -Math.cos(SRC) * 0.999; const a = SRC + Math.PI + take; let dx = Math.sin(a), dy = -Math.cos(a); const p: P2[] = [[x, y]]; let hitCore = false;
  for (let i = 1; i < 1600; i++) {
    const h = 1, r = Math.hypot(x, y), v = speed(r), [ux, uy] = [x / r, y / r], g = (speed(r + 0.002) - speed(r - 0.002)) / 0.004, near = Math.abs(r - CMB) < 0.004 || Math.abs(r - ICB) < 0.004 ? 0 : g, dn = dx * ux + dy * uy;
    dx += h * near * (dn * dx - ux); dy += h * near * (dn * dy - uy); const n = Math.hypot(dx, dy); dx /= n; dy /= n;
    const nx = x + dx * v * h, ny = y + dy * v * h, q = Math.hypot(nx, ny);
    for (const B of [CMB, ICB]) if ((r - B) * (q - B) < 0) {
      const [mx, my] = [nx / q, ny / q], d = dx * mx + dy * my, [tx, ty] = [dx - d * mx, dy - d * my], k = speed(q) / v, s2 = (tx * tx + ty * ty) * k * k;
      if (s2 >= 1 || (bounce && B === CMB)) { dx -= 2 * d * mx; dy -= 2 * d * my; hitCore = true; } else { const w = Math.sign(d) * Math.sqrt(1 - s2); dx = tx * k + w * mx; dy = ty * k + w * my; }
      break;
    }
    if (Math.hypot(x + dx * v, y + dy * v) >= 1) { p.push([x, y]); return { p, end: true, bounce: hitCore }; }
    x += dx * v * h; y += dy * v * h; if (i % DT === 0) p.push([x, y]);
  }
  return { p, end: false, bounce: hitCore };
};

const Scope: React.FC<{ f: number; t: number; x: number; y: number }> = ({ f, t, x, y }) => {
  const a = (1 - t) * -58 + 1.4 * Math.sin(f / 7);
  return <g transform={`rotate(${a} 1800 -200)`}>
    <path d={`M ${x + 40} ${y - 34} C ${x + 230} ${y - 190} ${x + 210} ${y + 300} ${x + 400} ${y + 190} S ${x + 330} ${y - 190} 1700 -60`} fill="none" stroke="#0E1F3D" strokeWidth={34} strokeLinecap="round" /><path d={`M ${x + 40} ${y - 40} C ${x + 226} ${y - 196} ${x + 206} ${y + 292} ${x + 396} ${y + 182}`} fill="none" stroke="#4E6FA6" strokeWidth={8} strokeLinecap="round" />
    <g transform={`translate(${x} ${y}) rotate(49)`}><rect x={-20} y={-8} width={40} height={70} rx={10} fill="#8C9BB0" transform="translate(0 -70)" /><ellipse cy={6} rx={104} ry={34} fill="#5F6C78" /><ellipse cy={-6} rx={104} ry={34} fill="#D5DEE6" /><ellipse cy={-10} rx={70} ry={20} fill="#F6FAFC" /></g>
  </g>;
};
const Bell: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <g transform={`translate(${x} ${y})`}><path d="M -170 -26 H 170" stroke="#7A4A2A" strokeWidth={34} strokeLinecap="round" /><g transform={`rotate(${a})`}>
    <g transform={`rotate(${-a * 1.9} 0 40)`}><path d="M 0 40 V 296" stroke="#5E3B10" strokeWidth={13} /><circle cy={306} r={32} fill="#7A4A10" /></g>
    <defs><linearGradient id="qk-b" x1="0" x2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset="0.4" stopColor="#F2B02E" /><stop offset="1" stopColor="#A8650F" /></linearGradient></defs>
    <path d="M -30 0 Q -30 -30 0 -30 Q 30 -30 30 0 Q 104 16 112 120 Q 118 214 172 262 H -172 Q -118 214 -112 120 Q -104 16 -30 0 z" fill="url(#qk-b)" stroke="#7A4A10" strokeWidth={6} /><path d="M -146 236 H 146 M -114 150 H 114" stroke="#7A4A10" strokeWidth={7} opacity={0.6} /><path d="M -70 60 Q -88 130 -96 200" stroke="#FFF6D2" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8} /></g></g>
);
/** Inset: two blocks of crust jump along a fault under a small house. */
const Fault: React.FC<{ f: number; at: number; s: number }> = ({ f, at, s }) => {
  const j = 74 * springAt(f, at, 9, 260);
  const block = (d: -1 | 1) => <g transform={`translate(${d * 12} ${54 + d * j * 0.6})`}>{["#5DB33D", "#8A5A34", "#B98350", "#6E6259", "#4F463F"].map((c, i) => <path key={c} d={d < 0 ? `M -300 ${-40 + [0, 26, 90, 160, 240][i]} H ${-30 + [0, 26, 90, 160, 240][i] * 0.35} L 110 340 H -300 z` : `M 300 ${-40 + [0, 26, 90, 160, 240][i]} H ${-30 + [0, 26, 90, 160, 240][i] * 0.35} L 110 340 H 300 z`} fill={c} />)}
    {d < 0 ? <g transform={`translate(-105 -40) rotate(${-9 * Math.min(1, j / 60)})`}><rect x={-44} y={-70} width={88} height={72} fill="#FFF3DD" /><path d="M -58 -68 L 0 -118 L 58 -68 z" fill={CORAL} /><rect x={-14} y={-40} width={28} height={42} fill="#7A4A2A" /></g> : <g transform={`translate(120 -40) rotate(${12 * Math.min(1, j / 60)})`}><path d="M -8 2 V -70 H 8 V 2 z" fill="#6B4526" /><circle cy={-94} r={46} fill="#3E8B3A" /></g>}</g>;
  return <g transform={`translate(330 420) scale(${Math.max(0.001, s)})`}><defs><clipPath id="qk-f"><circle r={215} /></clipPath></defs><path d="M 0 0 L 445 -290" stroke={INK} strokeWidth={6 / Math.max(0.2, s)} strokeDasharray="16 12" /><circle r={215} fill="#CFEBFA" /><g clipPath="url(#qk-f)">{block(1)}{block(-1)}
    <path d="M -30 -60 L 110 340" stroke="#FFE94A" strokeWidth={14 * hit(f, at, 10) + 5} /></g><circle r={215} fill="none" stroke={INK} strokeWidth={13} /></g>;
};

/** Grainy fan-shaped echo picture of the planet's inside, painted on a canvas. */
const Fan: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const ref = useRef<HTMLCanvasElement>(null), W = 520, H = 340, tick = Math.floor(f / 3);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!, im = g.createImageData(W, H), o = im.data, n = (a: number, b: number) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
    const top = 46, max = H + top - 14, sweep = mix(-0.8, 0.8, t);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - W / 2, dy = y + top - 8, q = Math.hypot(dx, dy), a = Math.atan2(dx, dy), i = (y * W + x) * 4; o[i + 3] = 255; o[i] = 6; o[i + 1] = 12; o[i + 2] = 24;
      if (q < top || q > max || Math.abs(a) > 0.78) continue;
      const d = (q - top) / (max - top), w = 0.012 * Math.sin(a * 9 + tick * 0.12) + 0.008 * Math.sin(a * 23), D = d + w, s = n((q / 3) | 0, (a * 90 + 200) | 0), s2 = n(x + tick * 31, y), band = (c: number, k: number) => Math.exp(-(((D - c) / k) ** 2));
      let l = (D < 0.454 ? 0.34 + 0.12 * Math.sin(D * 60 + a * 4) : D < 0.808 ? 0.1 : 0.42) * (0.35 + s) + 0.1 * s2 + 1.0 * band(0.02, 0.018) + 0.35 * band(0.105, 0.012) + 1.05 * band(0.454, 0.014) + 0.75 * band(0.808, 0.012);
      const seen = clamp01((sweep - a) * 14), age = clamp01(1 - (sweep - a) * 1.6); l = l * seen * (0.85 + 0.35 * age) + (Math.abs(sweep - a) < 0.012 ? 0.8 : 0);
      o[i] = 14 + 200 * l; o[i + 1] = 24 + 222 * l; o[i + 2] = 40 + 235 * l;
    }
    g.putImageData(im, 0, 0);
  }, [tick, t]);
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 200, top: 130, width: 1060, height: 693, borderRadius: 18 }} />;
};

export const Quakes: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string, n = 0) => cue("quakes", p, n), e = (p: string) => cueEnd("quakes", p);
  const [eq, big, rings, bell, wav, side, tim, sci, pas, bit] = [c("earthquakes"), c("when a big"), c("it rings"), c("bell"), c("the waves"), e("other side"), c("and by timing"), c("scientists"), c("passed"), c("it's a bit")];
  const { fan, back } = useMemo(() => ({ fan: new Array(45).fill(0).map((_, i) => trace(((i - 22) / 22) * 1.32, false)), back: [-0.44, -0.36, -0.27, -0.17, 0.17, 0.27, 0.36, 0.44].map((a) => trace(a, true)) }), []);
  const stations = useMemo(() => fan.filter((q, i) => q.end && i % 2 === 0 && q.p.length > 24).map((q) => ({ a: Math.atan2(q.p[q.p.length - 1][0], -q.p[q.p.length - 1][1]), t: q.p.length - 1 })), [fan]);
  const mv = ramp(f, tim - 8, tim + 14, io), cx = mix(960, 540, mv), cy = 490, r = mix(385, 370, mv);
  const ring = hit(f, rings, 34), wob = f < rings ? 0 : 0.075 * ring * Math.sin((f - rings) * 0.75), [sx, sy] = shake(f, eq, 24, 9);
  const src: P2 = [Math.sin(SRC), -Math.cos(SRC)], T = ramp(f, wav, side - 4, (t) => t) * 205; // in DT steps: about 20 minutes
  const at = (p: P2): P2 => [cx + p[0] * r, cy + p[1] * r];
  const rowAt = [sci - 4, c("what they") - 2, pas - 2], fill = rowAt.map((a) => ramp(f, a + 4, a + 16, out3));
  const rayOut = 1 - 0.75 * mv, star = f >= eq ? springAt(f, eq - 1, 8, 220) : 0;
  const fronts = f >= wav && T < 204 ? (() => { const out: P2[][] = []; let cur: P2[] = []; const i0 = Math.floor(T), u = T - i0; fan.forEach((q) => { const p = i0 + 1 < q.p.length ? ([mix(q.p[i0][0], q.p[i0 + 1][0], u), mix(q.p[i0][1], q.p[i0 + 1][1], u)] as P2) : null, l = cur[cur.length - 1]; if (!p || (l && Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.2)) { if (cur.length > 1) out.push(cur); cur = []; } if (p) cur.push(p); }); if (cur.length > 1) out.push(cur); return out; })() : [];
  const grid = <g stroke="#9DB3CF" opacity={0.4}>{new Array(33).fill(0).map((_, i) => <path key={i} d={`M ${i * 60} 0 V 1080`} strokeWidth={i % 5 ? 1.5 : 3.5} />)}{new Array(19).fill(0).map((_, i) => <path key={i} d={`M 0 ${i * 60} H 1920`} strokeWidth={i % 5 ? 1.5 : 3.5} />)}</g>;
  if (f >= bit - 3) {
    const p = ramp(f, bit - 3, bit + 10, out3), ex = 1590, ey = 620, pr = springAt(f, c("giving") - 6, 13, 120), pulse = (f % 18) / 18;
    return <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}><Svg>{grid}<ellipse cx={730} cy={912} rx={520} ry={26} fill={INK} opacity={0.25} /></Svg>
      <AbsoluteFill style={{ transformOrigin: "730px 470px", scale: `${mix(1.7, 1, p)}` }}><Svg><rect x={150} y={80} width={1160} height={793} rx={46} fill="#0E1F3D" /><rect x={150} y={80} width={1160} height={793} rx={46} fill="none" stroke="#5C7AAE" strokeWidth={10} /><rect x={200} y={130} width={1060} height={693} rx={18} fill="#060C18" /><path d="M 560 873 h 340 l 40 44 h -420 z" fill="#2B4574" /></Svg>
        <Fan f={f} t={ramp(f, bit - 6, c("ultrasound") + 4, (t) => t)} />
        <Svg><g stroke="#8FE3FF" strokeWidth={5} opacity={0.9}><path d="M 1180 190 V 780" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 1180 ${190 + i * 98.3} h ${i % 3 ? -18 : -32}`} />)}</g></Svg>
        <Label x={1160} y={210} text="0 km" size={42} bg="none" ink="#C9F3FF" anchor="right" /><Label x={1160} y={770} text="6,371 km" size={42} bg="none" ink="#C9F3FF" anchor="right" />
      </AbsoluteFill>
      <Svg><g transform={`translate(${(1 - springAt(f, bit + 2, 14, 110)) * 700} 0)`}><DeepEarth cx={ex} cy={ey} r={190} f={f} id="qu" />
        <g opacity={pr}>{[0, 1, 2].map((i) => { const u = (pulse + i / 3) % 1, q = 40 + u * 260; return <path key={i} d={`M ${ex - q * 0.6} ${ey - 190 + q * 0.8} A ${q} ${q} 0 0 0 ${ex + q * 0.6} ${ey - 190 + q * 0.8}`} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={1 - u} />; })}</g>
        <g transform={`translate(${ex} ${mix(-330, ey - 194, pr)})`}><path d="M 0 -190 C 0 -330 -90 -330 -70 -480" fill="none" stroke="#0E1F3D" strokeWidth={24} /><path d="M -34 -200 h 68 l 14 110 q 46 40 38 80 q -86 26 -172 0 q -8 -40 38 -80 z" fill="#FFFFFF" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -84 -16 q 84 26 168 0 l -4 14 q -80 22 -160 0 z" fill={CORAL} /><rect x={-20} y={-160} width={40} height={16} rx={8} fill="#5C7AAE" /></g></g></Svg>
    </AbsoluteFill>;
  }
  const steth = springAt(f, -4, 14, 60) * (1 - ramp(f, eq - 5, eq + 4, Easing.in(Easing.quad)));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #FFFDF6 0%, ${PAPER} 60%, #DFE5E6 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ translate: `${sx}px ${sy}px` }}><Svg>
        <defs><clipPath id="qk-e"><circle cx={cx} cy={cy} r={r} /></clipPath><radialGradient id="qk-p" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#CFDCEB" /></radialGradient></defs>
        {grid}
        {f >= rings && f < tim ? [0, 1, 2, 3].map((i) => { const u = (f - rings) / 60 - i * 0.22; return u > 0 && u < 1 ? <circle key={i} cx={cx} cy={cy} r={r + 20 + u * 620} fill="none" stroke={i % 2 ? INK : CORAL} strokeWidth={18 * (1 - u) + 3} opacity={0.65 * (1 - u)} /> : null; }) : null}
        <ellipse cx={cx + 20} cy={cy + r + 26} rx={r * 0.8} ry={20} fill={INK} opacity={0.16} />
        <g transform={`translate(${cx} ${cy}) rotate(${(SRC * 180) / Math.PI}) scale(${1 + wob} ${1 - wob}) rotate(${(-SRC * 180) / Math.PI}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={r} fill="url(#qk-p)" />
          {fill[0] > 0 ? <g clipPath="url(#qk-e)">
            {([[1, 0.896], [0.896, CMB], [CMB, 0]] as P2[]).map(([a, b], i) => <g key={i} opacity={fill[i]}><defs><mask id={`qk-m${i}`}><rect width={1920} height={1080} fill="#000" /><circle cx={cx} cy={cy} r={r * a} fill="#FFF" /><circle cx={cx} cy={cy} r={r * b} fill="#000" /></mask></defs><g mask={`url(#qk-m${i})`}><DeepEarth cx={cx} cy={cy} r={r} f={f} id={`qk${i}`} land={false} /><circle cx={cx} cy={cy} r={r} fill="#FFFFFF" opacity={0.7 * hit(f, rowAt[i] + 4, 9)} /></g></g>)}
          </g> : null}
          <circle cx={cx} cy={cy} r={r * CMB} fill={f >= wav && fill[2] < 1 ? "#A9C0DD" : "none"} fillOpacity={0.55 * ramp(f, wav, wav + 12) * (1 - fill[2])} stroke={INK} strokeWidth={5} strokeDasharray="18 13" opacity={ramp(f, wav, wav + 12)} />
          <circle cx={cx} cy={cy} r={r * ICB} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="12 10" opacity={0.7 * ramp(f, wav + 14, wav + 30)} />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={13} />{new Array(60).fill(0).map((_, i) => { const a = (i / 60) * TAU; return <path key={i} d={`M ${cx + Math.sin(a) * (r - 10)} ${cy - Math.cos(a) * (r - 10)} L ${cx + Math.sin(a) * (r - (i % 5 ? 20 : 32))} ${cy - Math.cos(a) * (r - (i % 5 ? 20 : 32))}`} stroke={INK} strokeWidth={4} opacity={0.45 * (1 - fill[0])} />; })}
        </g>
        {f >= wav ? <g fill="none" strokeLinecap="round" opacity={rayOut}>
          {fan.map((q, i) => { const n = Math.min(q.p.length, Math.floor(T) + 1); return n > 1 ? <path key={i} d={line(q.p.slice(0, n).filter((_, j) => j % 3 === 0 || j === n - 1).map(at))} stroke={INK} strokeWidth={4} opacity={0.45} /> : null; })}
          {back.map((q, i) => { const n = Math.min(q.p.length, Math.floor(T) + 1); return n > 1 ? <g key={i}><path d={line(q.p.slice(0, n).filter((_, j) => j % 2 === 0 || j === n - 1).map(at))} stroke="#1F9A8A" strokeWidth={5} opacity={0.75} />{n < q.p.length ? <circle cx={at(q.p[n - 1])[0]} cy={at(q.p[n - 1])[1]} r={10} fill="#1F9A8A" /> : null}</g> : null; })}
          {fronts.map((q, i) => <g key={i}><path d={line(q.map(at))} stroke={CORAL} strokeWidth={34} opacity={0.22} strokeLinejoin="round" /><path d={line(q.map(at))} stroke={CORAL} strokeWidth={13} strokeLinejoin="round" /></g>)}
        </g> : null}
        {f >= wav - 6 ? stations.map((s, i) => { const on = T >= s.t && f > wav + 2, k = on ? hit(T, s.t, 16) : 0, [x, y] = [cx + Math.sin(s.a) * (r + 6), cy - Math.cos(s.a) * (r + 6)]; return <g key={i} transform={`translate(${x} ${y}) rotate(${(s.a * 180) / Math.PI}) scale(${springAt(f, wav - 6 + i * 0.6, 12, 200)})`}>{k > 0.05 ? <circle cy={-18} r={22 + 46 * (1 - k)} fill="none" stroke={CORAL} strokeWidth={7} opacity={k} /> : null}<path d="M -17 0 L 0 -34 L 17 0 z" fill={on ? "#FFB52E" : "#9FB0C4"} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>; }) : null}
        {star > 0 ? <g transform={`translate(${cx + src[0] * r} ${cy + src[1] * r}) scale(${star * (1 + 0.1 * Math.sin(f / 3)) * mix(1.25, 0.8, ramp(f, wav, wav + 10))})`}>{[0, 1].map((i) => <circle key={i} r={40 + (((f - eq) * 3 + i * 40) % 80)} fill="none" stroke={CORAL} strokeWidth={7} opacity={1 - (((f - eq) * 3 + i * 40) % 80) / 80} />)}<path d={`M ${new Array(20).fill(0).map((_, i) => { const a = (i / 20) * TAU, q = i % 2 ? 30 : 72 - (i % 4) * 8; return `${Math.cos(a) * q} ${Math.sin(a) * q}`; }).join("L")} z`} fill="#E0281E" stroke="#FFF3CF" strokeWidth={6} strokeLinejoin="round" /></g> : null}
        {f >= eq - 2 && f < rings + 12 ? <Fault f={f} at={eq} s={springAt(f, eq - 4, 13, 190) * (1 - ramp(f, rings, rings + 11, Easing.in(Easing.quad)))} /> : null}
        {f >= big && f < wav + 16 ? <g transform={`translate(${900 * (1 - springAt(f, big, 14, 110)) + 900 * ramp(f, wav - 2, wav + 14, Easing.in(Easing.quad))} 0)`}><Bell x={1590} y={260} a={f < rings - 4 ? 0 : 20 * Math.sin((f - rings + 4) * 0.27) * (0.45 + 0.55 * hit(f, bell, 40))} />{[-1, 1].map((d) => [0, 1].map((i) => <path key={`${d}${i}`} d={`M ${1590 + d * (205 + i * 34)} 420 q ${d * 34} 60 0 120`} stroke={CORAL} strokeWidth={9} fill="none" strokeLinecap="round" opacity={f > rings ? 0.5 + 0.5 * Math.sin(f * 0.6 + i) : 0} />))}</g> : null}
        {steth > 0 && f < eq + 6 ? <><Scope f={f} t={steth} x={cx + 0.755 * (r + 22)} y={cy - 0.656 * (r + 22)} />{f > 14 && f < eq - 4 ? [0, 1].map((i) => { const u = ((f + i * 10) % 20) / 20; return <circle key={i} cx={cx + 0.755 * r} cy={cy - 0.656 * r} r={60 + u * 190} fill="none" stroke={CORAL} strokeWidth={7} opacity={0.6 * (1 - u)} />; }) : null}</> : null}
        {mv > 0 ? <g transform={`translate(${(1 - mv) * 1100} 0)`}>
          <g transform="translate(1150 230)"><rect x={-18} y={-176} width={36} height={40} rx={8} fill={INK} /><circle r={142} fill={INK} /><circle r={120} fill="#FFFFFF" />{new Array(12).fill(0).map((_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M 0 -112 V ${i % 3 ? -98 : -86}`} stroke={INK} strokeWidth={7} />)}<path d={`M 0 0 L ${Math.sin(ramp(f, tim, pas, (t) => t) * TAU) * 92} ${-Math.cos(ramp(f, tim, pas, (t) => t) * TAU) * 92} A 92 92 0 ${ramp(f, tim, pas, (t) => t) > 0.5 ? 1 : 0} 0 0 -92 z`} fill={CORAL} opacity={0.3} /><path transform={`rotate(${360 * ramp(f, tim, pas, (t) => t)})`} d="M 0 16 V -98" stroke={CORAL} strokeWidth={10} strokeLinecap="round" /><circle r={13} fill={INK} /></g>
          <rect x={1340} y={96} width={465} height={268} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={8} />{[1, 2, 3].map((i) => <path key={i} d={`M 1346 ${96 + i * 67} H 1799`} stroke="#C9D6E6" strokeWidth={3} />)}
          <path d={line(new Array(130).fill(0).map((_, i) => { const x = i / 129, g = f * 1.6 + i * 1.25, b = rowAt.reduce((s, a) => s + Math.max(0, g - (a * 1.6 + 161) > 0 ? Math.exp(-(g - (a * 1.6 + 161)) / 16) : 0), 0); return [1356 + x * 432, 230 + (4 + 96 * Math.min(1, b)) * Math.sin(i * 1.15 + f * 1.3) * (0.5 + 0.5 * random("tr" + (i % 40)))] as P2; }))} fill="none" stroke={CORAL} strokeWidth={6} strokeLinejoin="round" />
          {[0, 1, 2].map((i) => { const u = springAt(f, rowAt[i], 13, 170), y = 484 + i * 150; return <g key={i}><rect x={1010} y={y - 60} width={795} height={120} rx={18} fill="#FFFFFF" fillOpacity={0.55} stroke={INK} strokeWidth={5} strokeDasharray="14 11" strokeOpacity={0.5} />{f >= rowAt[i] ? <g transform={`translate(0 ${(1 - u) * -260})`} opacity={Math.min(1, u * 2)}><rect x={1010} y={y - 60} width={795} height={120} rx={18} fill={INK} /><circle cx={1078} cy={y} r={36} fill={["#C25A30", "#A83A24", "#FFC543"][i]} stroke="#FFFFFF" strokeWidth={5} /></g> : null}</g>; })}
        </g> : null}
        {mv >= 1 ? [0, 1, 2].map((i) => <Spark key={i} x={1078} y={484 + i * 150} r={90 * hit(f, rowAt[i] + 5, 7)} c="#FFE9A8" />) : null}
      </Svg></AbsoluteFill>
      <Label x={cx} y={cy + 6 * Math.sin(f / 8)} text="?" size={360} at={-20} out={wav - 6} bg="none" ink={INK} rot={3 * Math.sin(f / 10)} />
      {[["5 min", "UPPER MANTLE"], ["10 min", "LOWER MANTLE"], ["20 min", "CORE"]].map(([a, b], i) => <React.Fragment key={b}><Label x={1140} y={484 + i * 150} text={a} size={66} at={rowAt[i] + 4} bg="none" ink="#FFFFFF" anchor="left" /><Label x={1775} y={484 + i * 150} text={b} size={44} at={rowAt[i] + 7} bg="none" ink="#FFDf9A" anchor="right" /></React.Fragment>)}
    </AbsoluteFill>
  );
};
