import React from "react";
import { random } from "remotion";
import { clamp01, mix } from "../../../templates/remotion/math";
import { Fig, Glow, lerpC, someone } from "../../../templates/remotion/ocean/kit";

// The classroom in metres, y down: the back wall ends at y = 0, the floor comes towards us below it. 44 kids, 22 desks for two.
const R = random, p2 = (v: number) => Number(v.toFixed(3));
export const PANE = { x0: -2.35, x1: 1.35, y0: -3.05, y1: -0.95 }, CLOCK: [number, number] = [3.55, -3.25], TEACHER: [number, number] = [2.62, 0.55];
const RY = [1.15, 2.05, 3.05, 4.15, 5.4, 6.8], size = (y: number) => 1 + y * 0.085;
const DESKS = RY.flatMap((y, r) => (r === 5 ? [1, 2] : [0, 1, 2, 3]).map((c) => ({ x: (c - 1.62) * 1.5 * size(y) * 0.92 - 0.15, y, k: size(y) })));
const KIDS = DESKS.flatMap((d, i) => [0, 1].map((s) => { const n = i * 2 + s; return { n, d, sx: d.x + (s ? 0.29 : -0.29) * d.k, k: d.k, look: someone(n + 40), wx: mix(PANE.x0 - 0.35, PANE.x1 + 0.55, ((n * 17) % 44) / 43), wy: 0.18 + 0.3 * (n % 6) + 0.1 * R(`wy${n}`), late: R(`la${n}`) }; }));
/** one kid. low 0..1: standing .. curled up under the desk; back: seen from behind; run: 0..1 legs moving */
const Kid: React.FC<{ x: number; y: number; k: number; look: ReturnType<typeof someone>; low: number; back: boolean; run: number; f: number; n: number; up: number }> = ({ x, y, k, look: L, low, back, run, f, n, up }) => {
  const s = (k * 1.3) / 200, st = Math.sin(f * 0.62 + n) * 24 * run, hop = Math.abs(Math.sin(f * 0.62 + n)) * 9 * run;
  if (low > 0.55) return <g transform={`translate(${p2(x)} ${p2(y)}) scale(${p2(s)})`}><path d="M-34 0Q-40 -52 -8 -66Q26 -70 34 -34Q38 -10 34 0Z" fill={L.top} /><path d="M-34 0Q-36 -20 -18 -22H20Q36 -20 36 0Z" fill={L.legs} /><ellipse cx={4} cy={-60} rx={17} ry={16} fill={L.hair} /><path d="M-22 -48Q-8 -84 6 -76M30 -44Q24 -84 6 -76" stroke={L.top} strokeWidth={12} fill="none" strokeLinecap="round" /><circle cx={3} cy={-76} r={6.5} fill={L.skin} /><circle cx={12} cy={-74} r={6.5} fill={L.skin} /></g>;
  const q = low / 0.55, arm = (d: 1 | -1) => <g transform={`translate(${d * 18} -${138 - 40 * q}) rotate(${d * -(9 + st * d * 0.8 + up * 150)})`}><path d="M0 0V44" stroke={L.top} strokeWidth={13} strokeLinecap="round" /><circle cy={51} r={7} fill={L.skin} /></g>;
  return <g transform={`translate(${p2(x)} ${p2(y - hop * s)}) scale(${p2(s)})`}>
    <path d={`M-8 ${-88 + 45 * q}L${-9 - st * 0.5} -4M8 ${-88 + 45 * q}L${9 + st * 0.5} -4`} stroke={L.legs} strokeWidth={15} strokeLinecap="round" /><path d={`M${-17 - st * 0.5} 0h13M${4 + st * 0.5} 0h13`} stroke="#22283A" strokeWidth={8} strokeLinecap="round" />
    {arm(1)}{arm(-1)}<path d={`M-21 ${-140 + 45 * q}Q0 ${-154 + 45 * q} 21 ${-140 + 45 * q}L18 ${-82 + 40 * q}Q0 ${-76 + 40 * q} -18 ${-82 + 40 * q}Z`} fill={L.top} />
    {back && n % 3 !== 0 ? <path d={`M-13 ${-140 + 45 * q}h26v36q-13 7 -26 0z`} fill={["#D65A4A", "#4D7FB8", "#E3A93B"][n % 3]} /> : null}
    <g transform={`translate(0 ${45 * q})`}>{L.long ? <path d="M-20 -178Q-25 -140 -17 -132H17Q25 -140 20 -178Z" fill={L.hair} /> : null}<ellipse cy={-172} rx={19} ry={20.5} fill={back ? L.hair : L.skin} />{back ? <path d="M-7 -152h14v8h-14z" fill={L.skin} /> : <><path d="M-20 -170Q-22 -197 1 -197Q23 -196 20 -170Q15 -184 4 -185Q-12 -184 -20 -170Z" fill={L.hair} /><circle cx={-7} cy={-171} r={2.5} fill="#171B26" /><circle cx={8} cy={-171} r={2.5} fill="#171B26" /><path d={up > 0.2 ? "M-6 -163Q1 -154 8 -163Z" : "M-5 -161Q1 -158 7 -161"} stroke="#171B26" strokeWidth={2} fill={up > 0.2 ? "#8A3F34" : "none"} strokeLinecap="round" /></>}</g>
  </g>;
};
const Desk: React.FC<{ x: number; y: number; k: number; n: number; glass: number }> = ({ x, y, k, n, glass }) => <g transform={`translate(${p2(x)} ${p2(y)}) scale(${k})`}>
  <path d="M-.6 .02V-.68M.6 .02V-.68" stroke="#6E7C8C" strokeWidth={0.05} /><path d="M-.66 -.72L-.56 -.9H.56L.66 -.72Z" fill="#E0B071" /><path d="M-.66 -.72H.66V-.64H-.66Z" fill="#A9743C" /><path d={`M${n % 2 ? -0.45 : 0.1} -.76l.05 -.09h.26l.03 .09z`} fill="#F6F3EA" /><path d={`M${n % 2 ? 0.15 : -0.4} -.77l.04 -.06h.2l.02 .06z`} fill={["#4D7FB8", "#C8553D", "#4F9A76"][n % 3]} />
  {glass > 0 ? <path d="M-.4 -.8l.12 -.05l.03 .07zM.02 -.76l.1 -.06l.08 .05zM.4 -.8l.07 -.06l.06 .08zM-.15 -.86l.09 -.02l0 .05z" fill="#EAF6FF" stroke="#7FB4D8" strokeWidth={0.008} opacity={glass} /> : null}
</g>;

export type Room = { f: number; /** 0 at their desks .. 1 at the window, for a kid that is late 0..1 */ go: (late: number) => number; /** 0 standing .. 1 under the desk */ low: (late: number) => number; /** seconds since the window broke, below 0: whole */ t: number; /** 0..1 smoke trail instead of the fireball's light */ calm: number; cheer?: (late: number) => number; tick: number; point: number; shield: number; lamps: number };
export const School: React.FC<Room> = ({ f, go, low, t, calm, cheer = () => 0, tick, point, shield, lamps }) => {
  const { x0, x1, y0, y1 } = PANE, w = x1 - x0, broken = t > 0, wall = lerpC("#A9BDB4", "#D9D3B4", lamps), floor = lerpC("#8C7A72", "#B98F62", lamps), blow = broken ? (1 - Math.exp(-t * 6)) * Math.exp(-t * 0.7) : 0;
  const kids = KIDS.map((q) => { const g = go(q.late), l = low(q.late), out = cheer(q.late), sy = q.d.y - (l > 0.55 ? 0.03 : 0.12) * q.k, side = out > 0 ? out * 0.0 : 0; return { ...q, g, l, out, x: mix(q.sx, q.wx, g) + side, y: mix(sy, q.wy, g) + out * 0.35 }; });
  const things = [...kids.map((q) => ({ y: q.y, el: <Kid key={`k${q.n}`} x={q.x} y={q.y} k={mix(q.k, size(q.wy), q.g)} look={q.look} low={q.l} back={q.g > 0.02 && q.l < 0.3 && point < 0.2} run={q.g > 0.02 && q.g < 0.98 ? 1 : 0} f={f} n={q.n} up={q.n % 4 === 1 ? clamp01(q.out * 1.6 - 0.6) : 0} /> })), ...DESKS.map((d, i) => ({ y: d.y, el: <Desk key={`d${i}`} {...d} n={i} glass={broken ? clamp01(t * 2 - 0.6) : 0} /> }))].sort((a, b) => a.y - b.y);
  const shards = (floor2: boolean) => Array.from({ length: 120 }, (_, i) => { const a = R(`gx${i}`), b = R(`gy${i}`), v = 0.55 + 0.9 * R(`gv${i}`), u = Math.min(1, t * v * 0.75), sx = mix(x0, x1, a), sy = mix(y0, y1, b), ex = sx * 1.9 + (R(`ge${i}`) - 0.35) * 4.2, ey = 0.6 + 6.6 * R(`gz${i}`), lies = u >= 1; if (lies !== floor2) return null; const X = mix(sx, ex, u), Y = mix(sy, ey, u) - 1.5 * Math.sin(u * Math.PI) * (0.5 + b), s = (0.04 + 0.13 * R(`gs${i}`)) * (1 + 1.1 * u), rot = u < 1 ? a * 360 + t * 420 * (b - 0.5) * 2 : a * 360; return <path key={i} d={["M-1 -.6L.9 -.8L.3 1Z", "M-.7 -1L1 -.2L.2 .7L-.9 .5Z", "M-1 .1L.2 -.9L.8 .6Z"][i % 3]} transform={`translate(${p2(X)} ${p2(Y)}) rotate(${rot.toFixed(0)}) scale(${p2(s)} ${p2(s * (u < 1 ? Math.max(0.25, Math.abs(Math.cos(t * 6 + i))) : 0.45))})`} fill={i % 3 ? "#CFE8F8" : "#FFFFFF"} stroke="#FFFFFF" strokeWidth={0.09} opacity={0.88} />; });
  return <>
    <rect x={-9} y={-12} width={20} height={12.05} fill={wall} /><path d="M-9 -4.3H11V-12H-9Z" fill={lerpC("#7E8D8F", "#EFE7CF", lamps)} /><path d="M-9 -4.3H11" stroke="#6E7A74" strokeWidth={0.07} />
    <path d="M-9 -1.0H11V0H-9Z" fill={lerpC("#6C8A80", "#7FA38C", lamps)} /><path d="M-9 0H11V16H-9Z" fill={floor} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-9 ${p2(0.25 * i + 0.075 * i * i)}H11`} stroke="#4A362B" strokeWidth={0.025} opacity={0.35} />)}{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${-0.4 + (i - 7) * 0.62} 0L${-0.4 + (i - 7) * 1.35} 10`} stroke="#4A362B" strokeWidth={0.02} opacity={0.28} />)}
    {[-2.2, 0.9, 4].map((x, i) => <g key={i}><path d={`M${x} -7V-5.35`} stroke="#55605C" strokeWidth={0.04} /><path d={`M${x - 0.75} -5.35h1.5l.18 .24h-1.86z`} fill={lerpC("#8E9894", "#FFF7DC", lamps)} />{lamps > 0 ? <Glow id={`la${i}`} x={x} y={-5.1} r={2.2} c="#FFF0C0" o={0.55 * lamps} /> : null}</g>)}
    {/* window with the sky */}
    <defs><linearGradient id="cs" gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={y1}><stop offset="0" stopColor="#5D83C4" /><stop offset="0.55" stopColor="#B5A3CC" /><stop offset="1" stopColor="#FFCFA8" /></linearGradient><clipPath id="cw"><rect x={x0} y={y0} width={w} height={y1 - y0} /></clipPath></defs>
    <rect x={x0 - 0.13} y={y0 - 0.13} width={w + 0.26} height={y1 - y0 + 0.26} fill="#F7F5EC" />
    <g clipPath="url(#cw)"><rect x={x0} y={y0} width={w} height={y1 - y0} fill="url(#cs)" />
      {Array.from({ length: 46 }, (_, i) => { const u = i / 46, X = mix(-2.6, 0.85, u), Y = mix(-3.0, -1.95, u), r = 0.055 + 0.075 * (1 - u) * (0.6 + 0.8 * R(`cl${i}`)); return <g key={i} fill="#FFF1E4" opacity={0.75}><circle cx={X} cy={Y + r * 1.15} r={r} /><circle cx={X + 0.04} cy={Y - r * 1.15} r={r} /></g>; })}
      {calm < 1 ? <g opacity={1 - calm}><Glow id="cf" x={0.9} y={-1.93} r={1.5} c="#FFE2A0" o={1} /><circle cx={0.9} cy={-1.93} r={0.12} fill="#FFFFFF" /></g> : null}
      {[[-2.4, 0.62, 0.5], [-1.7, 0.8, 0.36], [-0.8, 0.7, 0.55], [0, 0.6, 0.4], [0.7, 0.75, 0.5]].map(([x, ww, h], i) => <g key={i}><rect x={x} y={y1 - h} width={ww} height={h} fill={["#8C8BA8", "#A58F99", "#7F86A3"][i % 3]} /><rect x={x - 0.02} y={y1 - h - 0.05} width={ww + 0.04} height={0.06} fill="#FFFFFF" />{Array.from({ length: 6 }, (_, j) => <rect key={j} x={x + 0.08 + (j % 3) * 0.17} y={y1 - h + 0.08 + Math.floor(j / 3) * 0.15} width={0.07} height={0.08} fill={j % 2 ? "#FFD48A" : "#4C5876"} />)}</g>)}
      {!broken ? <path d={`M${x0} -1.2L-.9 ${y0}H-.4L${x0} ${y1}ZM-.3 ${y1}L1.3 ${y0 + 0.2}V${y0 + 0.6}L.1 ${y1}Z`} fill="#FFFFFF" opacity={0.14} /> : null}
    </g>
    {[1 / 3, 2 / 3].map((u) => <rect key={u} x={x0 + w * u - 0.045} y={y0} width={0.09} height={y1 - y0} fill="#F7F5EC" />)}
    {broken ? [0, 1, 2].map((i) => { const a = x0 + (w * i) / 3 + 0.05, b = x0 + (w * (i + 1)) / 3 - 0.05; return <path key={i} d={`M${a} ${y0}l.5 0l-.25 .16l.06 .2l-.22 .1l-.09 .5zM${b} ${y1}h-.6l.2 -.18l.1 .02l.06 -.3l.24 -.32zM${a} ${y1}v-.45l.16 .2l.2 .25zM${b} ${y0}v.38l-.18 -.12l-.12 -.26z`} fill="#D8ECF8" stroke="#FFFFFF" strokeWidth={0.012} opacity={0.9} />; }) : null}
    <path d={`M${x0 - 0.3} ${y1 + 0.13}h${w + 0.6}v.1h-${w + 0.6}z`} fill="#FFFFFF" />
    {[-1, 1].map((d) => { const a = d < 0 ? x0 - 0.35 : x1 + 0.35, s = d * -1; return <path key={d} d={`M${a} ${y0 - 0.25}h${s * 0.6}q${s * (0.05 + 0.5 * blow)} 1.2 ${s * (-0.12 + 1.1 * blow)} ${2.75 - 0.9 * blow}h${-s * 0.5}q${s * (0.02 + 0.3 * blow)} -1.3 ${-s * (-0.02 + 1.1 * blow - 0.0)} ${-2.75 + 0.9 * blow}z`} fill="#D98C4A" opacity={0.96} />; })}
    {/* door and clock */}
    <path d="M3.0 0V-2.45H4.25V0Z" fill="#8A5E3B" /><path d="M3.12 -.1V-1.0H4.13V-.1ZM3.12 -1.15V-2.33H4.13V-1.15Z" fill="#A8774D" /><path d="M3.2 -1.25H4.05V-2.2H3.2Z" fill="#BFD8E6" /><circle cx={3.13} cy={-1.08} r={0.045} fill="#F2D27A" />
    <circle cx={CLOCK[0]} cy={CLOCK[1]} r={0.47} fill="#2A3140" /><circle cx={CLOCK[0]} cy={CLOCK[1]} r={0.41} fill="#FFFDF4" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -.38V-.31" transform={`translate(${CLOCK[0]} ${CLOCK[1]}) rotate(${i * 30})`} stroke="#2A3140" strokeWidth={0.028} />)}
    <g transform={`translate(${CLOCK[0]} ${CLOCK[1]})`} strokeLinecap="round"><path d="M0 .05V-.2" transform="rotate(280)" stroke="#2A3140" strokeWidth={0.045} /><path d="M0 .06V-.3" transform="rotate(126)" stroke="#2A3140" strokeWidth={0.034} /><path d="M0 .09V-.34" transform={`rotate(${tick})`} stroke="#D8392E" strokeWidth={0.02} /><circle r={0.035} fill="#D8392E" /></g>
    {broken ? shards(true) : null}
    {/* the teacher */}
    {things.filter((q) => q.y <= TEACHER[1]).map((q) => q.el)}
    <g transform={`translate(${TEACHER[0] + 0.12 * blow} ${TEACHER[1]}) rotate(${8 * blow})`}><Fig x={0} y={0} h={1.86} flip look={{ top: "#7A3F63", legs: "#2B3148", skin: "#E9B894", hair: "#5A3424", long: true, tall: 1, collar: "#F3EBDC" }} arm={point * 74 + shield * 128} sway={0.6 * Math.sin(f / 16)} />
      {shield > 0 ? <g opacity={shield}><path d="M.17 -1.3L.1 -1.52L-.16 -1.62" stroke="#7A3F63" strokeWidth={0.13} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={-0.2} cy={-1.64} r={0.06} fill="#E9B894" /></g> : null}</g>
    {things.filter((q) => q.y > TEACHER[1]).map((q) => q.el)}
    {/* the glass sails out of the window over the desks towards us */}
    {broken ? shards(false) : null}
  </>;
};
