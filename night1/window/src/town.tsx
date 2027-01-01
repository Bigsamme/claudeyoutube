import React from "react";
import { random } from "remotion";
import { clamp01, mix } from "../../../templates/remotion/math";
import { someone, Fig, Glow, lerpC } from "../../../templates/remotion/ocean/kit";
import { useCam, usePx } from "../../../templates/remotion/Rig";

// The city from outside, in metres, y down, 0 = the pavement in front of the main block. Blocks further away stand higher up and smaller, nearer ones lower and bigger.
export const p2 = (v: number) => Number(v.toFixed(3));
const R = (s: string) => random(s), C = 16, F = 9, CW = 3.3, FH = 3.1, BW = C * CW, BH = F * FH + 1.6;
export const win = (c: number, r: number): [number, number] => [(c - (C - 1) / 2) * CW, -(r * FH + 2.35)]; // middle of a window of the main block
const ROWS: [number, number][] = [[-78, 0.34], [-70, 0.42], [-60, 0.5], [-49, 0.6], [-36, 0.7], [-20, 0.82], [0, 1], [64, 1.12], [101, 1.25], [142, 1.4], [188, 1.55]];
type Blk = { x: number; y: number; k: number; w: number; n: number; m: number; col: string; id: string; lit: string; dark: string; row: number };
const WALLS = ["#B79C93", "#8F96AC", "#C7AE97", "#9C8FA3", "#A9A7B4"];
const BLOCKS: Blk[] = ROWS.flatMap(([y, k], row) => {
  if (y === 0) return []; const out: Blk[] = []; let x = -165 + 18 * R(`o${row}`);
  for (let i = 0; x < 165; i++) {
    const m = 4 + Math.floor(R(`m${row},${i}`) * 9), n = R(`t${row},${i}`) > 0.66 ? 9 : 5, w = m * CW * k, id = `${row}-${i}`; let lit = "", dark = "";
    for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) { const d = `M${p2((a + 0.5) * CW - 0.85)} ${p2(-(b * FH + 3.1))}h1.7v1.6h-1.7z`; if (R(`l${id}${a},${b}`) < 0.42) lit += d; else dark += d; }
    out.push({ x, y: y + (R(`y${id}`) - 0.5) * 3 * k, k, w, n, m, col: lerpC(WALLS[Math.floor(R(`c${id}`) * 5)], "#D9B9BE", clamp01((0.95 - k) * 1.1)), id, lit, dark, row }); x += w + (5 + 9 * R(`g${id}`)) * k;
  }
  return out;
});
/** a window with its frame; people: 0..1 somebody steps up to the glass; broken 0..1 the panes go; near: draw it with all details */
const Window: React.FC<{ c: number; r: number; f: number; come: number; br: number; near: boolean }> = ({ c, r, f, come, br, near }) => {
  const [x, y] = win(c, r), id = `w${c}-${r}`, q = R(`q${id}`), on = q < 0.62, room = br > 0 ? lerpC(on ? "#F2B65E" : "#3B4B66", "#141B28", br) : on ? ["#F5BE67", "#EFC98A", "#E9A95A"][c % 3] : "#40516E", crowd = r === 4 && c === 8 ? 1 : come;
  if (!near) return <><path d={`M${x - 0.85} ${y - 0.8}h1.7v1.6h-1.7z`} fill={room} />{crowd > 0.3 && br < 0.2 ? <path d={`M${x - 0.32} ${y + 0.8}v-.55q0 -.18 .2 -.2a.2 .22 0 1 1 .24 0q.2 .02 .2 .2v.55z`} fill={on ? "#4A2C1E" : "#1B2436"} /> : null}{br > 0 ? <path d={`M${x - 0.85} ${y - 0.8}l.5 .1l-.3 .35l-.2 .3zM${x + 0.85} ${y + 0.8}l-.6 -.12l.35 -.3l.25 -.5zM${x - 0.85} ${y + 0.8}v-.4l.35 .25z`} fill="#DCEBF6" opacity={br} /> : null}</>;
  const two = R(`two${id}`) > 0.6, clip = `url(#${id})`;
  return <g>
    <clipPath id={id}><path d={`M${x - 0.85} ${y - 0.8}h1.7v1.6h-1.7z`} /></clipPath>
    <path d={`M${x - 0.98} ${y - 0.93}h1.96v1.92h-1.96z`} fill="#F1ECE6" /><path d={`M${x - 0.85} ${y - 0.8}h1.7v1.6h-1.7z`} fill={room} />
    <g clipPath={clip}>
      {on ? <circle cx={x + 0.35} cy={y - 0.62} r={0.55} fill="#FFE9B4" opacity={0.55 * (1 - br)} /> : null}
      {R(`pl${id}`) > 0.5 ? <path d={`M${x + 0.45} ${y + 0.8}l.05 -.28q-.25 -.1 -.2 -.35q.2 .05 .25 .25q0 -.3 .15 -.4q.1 .2 -.02 .42q.12 -.15 .27 -.12q-.05 .2 -.2 .22l.04 .26z`} fill="#3F6B45" /> : null}
      {crowd > 0 && br <= 0 ? <><Fig x={x - (two ? 0.34 : 0.05) - (1 - crowd) * 1.3 * (q > 0.3 ? 1 : -1)} y={y + 1.62 + 0.012 * Math.sin(f / 13 + c)} h={1.72} look={someone(c * 9 + r)} sway={Math.sin(f / 17 + r)} />{two ? <Fig x={x + 0.42 + (1 - crowd) * 1.1} y={y + 1.9} h={1.72} look={someone(c * 9 + r + 200)} sway={Math.sin(f / 15 + c)} /> : null}</> : null}
      <path d={`M${x - 0.85} ${y - 0.8}h.3q.06 .8 -.1 1.6h-.2zM${x + 0.85} ${y - 0.8}h-.26q-.05 .8 .08 1.6h.18z`} fill={["#C9785A", "#7F9C8C", "#D9C7A0", "#8A7CA6"][Math.floor(q * 97) % 4]} opacity={0.9} />
      {br <= 0 ? <path d={`M${x - 0.85} ${y + 0.5}l1.35 -1.3h.35l-1.7 1.65z`} fill="#FFFFFF" opacity={0.2} /> : <path d={`M${x - 0.85} ${y - 0.8}h1.1l-.5 .1l-.12 .22l-.14 -.18l-.22 .1l.04 .52l-.16 -.2zM${x + 0.85} ${y + 0.8}h-1.0l.24 -.14l.16 .02l.1 -.34l.14 .2l.2 -.62zM${x - 0.85} ${y + 0.8}v-.7l.14 .36l.12 -.06l.1 .26l.3 .14zM${x + 0.85} ${y - 0.8}v.72l-.12 -.4l-.14 .06l-.2 -.38z`} fill="#D6E8F5" stroke="#FFFFFF" strokeWidth={0.015} opacity={0.85} />}
    </g>
    {br <= 0 ? <path d={`M${x} ${y - 0.8}v1.6`} stroke="#F1ECE6" strokeWidth={0.07} /> : null}<path d={`M${x - 1.05} ${y + 0.98}h2.1v.13h-2.1z`} fill="#FFFFFF" />
  </g>;
};
const falling = (x: number, y: number, k: number, t: number, seed: string, n = 6) => t <= 0 || t > 1.5 ? null : Array.from({ length: n }, (_, i) => { const a = R(`${seed}a${i}`), X = x + (a - 0.5) * 1.7 * k + (R(`${seed}v${i}`) - 0.5) * 2.2 * t * k, Y = y + (R(`${seed}y${i}`) - 0.5) * 1.4 * k + (9 * t * t + 0.8 * t) * k, s = (0.12 + 0.3 * R(`${seed}s${i}`)) * k; return <path key={`${seed}${i}`} d="M0 -1L.8 .5L-.7 .8Z" transform={`translate(${p2(X)} ${p2(Y)}) rotate(${(a * 360 + t * 500 * (a - 0.5)).toFixed(0)}) scale(${p2(s)})`} fill={i % 2 ? "#FFFFFF" : "#BFDDF2"} opacity={clamp01(3 - 2 * t)} />; });

/** come(c, r): 0..1 somebody is at that window. gone(x, y): seconds since the blast reached a point (below 0: not yet). blue: ambulances with their lights */
export const Town: React.FC<{ f: number; come: (c: number, r: number) => number; gone?: (x: number, y: number) => number; blue?: number; flash?: number }> = ({ f, come, gone = () => -1, blue = 0, flash = 0 }) => {
  const cam = useCam(), z = cam.view.z, vx = cam.view.x, vy = cam.view.y, W2 = 640 / z, up = 980 / z, dn = 1180 / z, near = z > 34;
  const block = (b: Blk) => { const h = (b.n * FH + 1.4) * b.k; if (b.x > vx + W2 || b.x + b.w < vx - W2 || b.y - h > vy + dn || b.y < vy - up) return null;
    const t = gone(b.x + b.w / 2, b.y - h / 2), q = clamp01(t * 2.2 + 0.25) * (t > -0.12 ? 1 : 0), H = b.n * FH + 1.4, WW = b.m * CW;
    return <g key={b.id}><g transform={`translate(${p2(b.x)} ${p2(b.y)}) scale(${b.k})`}>
      <path d={`M0 0V${-H}H${p2(WW)}V0Z`} fill={b.col} /><path d={`M${p2(WW - 1.6)} 0V${-H}H${p2(WW)}V0Z`} fill="#3A3350" opacity={0.25} /><path d={`M-.4 ${-H}q0 -1.1 1 -1.1H${p2(WW - 0.6)}q1 0 1 1.1v.35H-.4z`} fill="#F7F8FD" />
      <path d={b.dark} fill={lerpC("#4A5A7C", "#18202F", q)} /><path d={b.lit} fill={lerpC("#FFCC7A", "#1D2434", q)} />
      {q > 0 ? <path d={Array.from({ length: b.m }, (_, a) => Array.from({ length: b.n }, (_, c) => R(`j${b.id}${a},${c}`) < 0.75 ? `M${p2((a + 0.5) * CW - 0.85)} ${p2(-(c * FH + 3.1))}l.9 .1l-.6 .5l-.3 .8zM${p2((a + 0.5) * CW + 0.85)} ${p2(-(c * FH + 1.5))}l-.8 -.1l.5 -.6z` : "").join("")).join("")} fill="#E3F0FA" opacity={0.85 * q} /> : null}
      <path d={`M${p2(WW * 0.5 - 1.2)} 0v-2.3h2.4v2.3z`} fill="#4B4256" />
    </g>{b.row > 3 ? falling(b.x + b.w * 0.3, b.y - h * 0.6, b.k * 2.2, t, `fa${b.id}`, 7) : null}{b.row > 3 ? falling(b.x + b.w * 0.75, b.y - h * 0.45, b.k * 2.2, t - 0.1, `fb${b.id}`, 6) : null}
      {t > 0 && t < 1.4 ? Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={b.x + b.w * (0.1 + 0.2 * i)} cy={b.y - h + (t * t * 16 + t) * b.k} rx={(1.6 + 3 * t) * b.k} ry={(0.8 + 1.6 * t) * b.k} fill="#FFFFFF" opacity={0.75 * (1 - t / 1.4)} />) : null}</g>; };
  const tree = (x: number, y: number, k: number, i: number) => <g key={`t${i}`} transform={`translate(${p2(x)} ${p2(y)}) scale(${p2(k)})`}><path d="M0 0V-4M0 -2.2L-1.3 -4.4M0 -2.6L1.2 -4.8M0 -3.6L-.6 -5.6M0 -4L.7 -6M-.7 -3.4L-1.7 -3.8M.7 -3.8L1.7 -4.2" stroke="#5A4654" strokeWidth={0.22} strokeLinecap="round" fill="none" /><path d="M-1.4 -4.5L-.1 -2.7M1.1 -4.95L.1 -3" stroke="#FFFFFF" strokeWidth={0.1} /></g>;
  return <>
    <path d="M-260 -80H260V260H-260Z" fill="#D7DDF0" />{ROWS.map(([y, k], i) => <path key={i} d={`M-260 ${y - 3 * k}Q-90 ${y - 6 * k} 0 ${y - 3 * k}T260 ${y - 4 * k}V260H-260Z`} fill={["#DCD3E6", "#E3E3F3", "#CFD7EE"][i % 3]} />)}
    {BLOCKS.filter((b) => b.y < 0).map(block)}
    <g>
      <path d={`M${-BW / 2 - 0.6} 0V${-BH}H${BW / 2 + 0.6}V0Z`} fill="#C9AA9A" />{Array.from({ length: F }, (_, r) => <path key={r} d={`M${-BW / 2 - 0.6} ${-(r * FH + 0.75)}H${BW / 2 + 0.6}`} stroke="#8F7072" strokeWidth={0.06} opacity={0.6} />)}{Array.from({ length: C + 1 }, (_, c) => <path key={c} d={`M${(c - C / 2) * CW} 0V${-BH}`} stroke="#8F7072" strokeWidth={0.05} opacity={0.5} />)}
      <path d={`M${-BW / 2 - 1.2} ${-BH}q0 -1.2 1.4 -1.2H${BW / 2 - 0.4}q1.4 0 1.4 1.2v.4H${-BW / 2 - 1.2}z`} fill="#FAFBFF" />
      {Array.from({ length: C }, (_, c) => Array.from({ length: F }, (_, r) => { const [x, y] = win(c, r); if (Math.abs(x - vx) > W2 + 2 || y < vy - up - 2 || y > vy + dn + 2) return null; const t = gone(x, y); return <Window key={`${c}-${r}`} c={c} r={r} f={f} come={come(c, r)} br={t > 0 ? clamp01(t * 8) : 0} near={near} />; }))}
      {Array.from({ length: C }, (_, c) => Array.from({ length: F }, (_, r) => { const [x, y] = win(c, r); if (Math.abs(x - vx) > W2 + 2) return null; return falling(x, y, 1, gone(x, y), `m${c},${r}`, near ? 7 : 4); }))}
      {(() => { const t = gone(0, -BH); return t > 0 && t < 1.8 ? Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={-BW / 2 + (i + 0.5) * (BW / 16)} cy={-BH + 8 * t * t + R(`sn${i}`) * 3 * t} rx={2 + 3 * t} ry={0.9 + 2.4 * t} fill="#FFFFFF" opacity={0.8 * (1 - t / 1.8)} />) : null; })()}
      {[-6, 5].map((c) => <g key={c}><path d={`M${c * CW - 1.4} 0v-2.9h2.8v2.9z`} fill="#55485C" /><path d={`M${c * CW - 2} -2.9h4v-.45h-4z`} fill="#FFFFFF" /></g>)}
    </g>
    {[...Array(9)].map((_, i) => tree(-34 + i * 8.6 + 2 * R(`tr${i}`), 5 + 5 * R(`tq${i}`), 1 + 0.4 * R(`tk${i}`), i))}
    <path d="M-260 14Q0 9 260 14V25Q0 19 -260 25Z" fill="#8D8CA6" /><path d="M-260 19Q0 14.5 260 19" stroke="#EDEFFA" strokeWidth={0.4} strokeDasharray="3 3" fill="none" />
    {BLOCKS.filter((b) => b.y > 0).map((b) => <React.Fragment key={b.id}>{block(b)}</React.Fragment>)}
    {[80, 118, 161].map((y, j) => <path key={y} d={`M-260 ${y - 9}Q0 ${y - 14} 260 ${y - 9}v6Q0 ${y - 7} -260 ${y - 3}Z`} fill="#8D8CA6" opacity={0.0 * j} />)}
    {blue > 0 ? <g opacity={blue}>{[[-60, 19, 1], [-8, 15.6, 1], [36, 17, -1], [88, 18.4, 1], [10, 71, -1], [62, 70, 1], [104, 73, -1], [30, 108, 1], [82, 108, -1]].map(([x, y, d], i) => { const X = x + d * f * 0.16, S = i < 4 ? 1 : 1.25, on = Math.floor(f / 5 + i) % 2; return <g key={i}><Glow id={`bl${i}`} x={X + (on ? 1 : -1)} y={y - 3.4 * S} r={13 * S} c="#3F8BFF" o={0.85} /><g transform={`translate(${p2(X)} ${y}) scale(${S * 1.5 * d} ${S * 1.5})`}><path d="M-2.9 -.5V-2.6H1.3L2.4 -1.5L2.9 -1.4V-.5Z" fill="#FFFFFF" /><path d="M-2.9 -1.3H2.9V-1H-2.9Z" fill="#D8392E" /><path d="M1 -2.4H1.3L2.1 -1.6H1Z" fill="#44546E" /><path d="M-1.3 -2.3v.8M-1.7 -1.9h.8" stroke="#D8392E" strokeWidth={0.22} /><circle cx={-1.8} cy={-0.45} r={0.45} fill="#222838" /><circle cx={1.8} cy={-0.45} r={0.45} fill="#222838" /><path d="M-.6 -2.95h1v.35h-1z" fill={on ? "#8FC2FF" : "#2F6BE0"} /></g></g>; })}</g> : null}
    {flash > 0 ? <path d="M-260 -90H260V260H-260Z" fill="#FFE6B0" opacity={0.24 * flash} /> : null}
  </>;
};

/** the dawn over the snow; the trail with the fireball at its head. head 0..1 along its way, hot 0..1 still burning */
const T0: [number, number] = [-96, -190], T1: [number, number] = [72, -104];
export const TRAIL_MID: [number, number] = [4, -139];
export const Dawn: React.FC = () => <><defs><linearGradient id="dawn" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="-330"><stop offset="0" stopColor="#FFD9AE" /><stop offset="0.14" stopColor="#F7B8A4" /><stop offset="0.32" stopColor="#B9A0C9" /><stop offset="0.55" stopColor="#6D8ECB" /><stop offset="1" stopColor="#2A4F93" /></linearGradient></defs><rect x={-700} y={-900} width={1400} height={900} fill="url(#dawn)" />{[[-60, -96, 60], [70, -112, 46], [10, -88, 80], [-110, -128, 40], [96, -160, 34]].map(([x, y, w], i) => <ellipse key={i} cx={x} cy={y} rx={w} ry={2.6} fill="#FFE7D2" opacity={0.5} />)}</>;
export const TrailInSky: React.FC<{ f: number; head: number; hot: number }> = ({ f, head, hot }) => {
  const px = usePx(), at = (u: number): [number, number] => [mix(T0[0], T1[0], u), mix(T0[1], T1[1], u)], [hx, hy] = at(head), N = 120;
  return <g>
    {Array.from({ length: N }, (_, i) => { const u = i / N; if (u > head) return null; const [x, y] = at(u), age = head - u + (1 - hot) * 0.6, r = (1.1 + 5 * clamp01(age * 1.3)) * (0.8 + 0.5 * R(`tr${i}`)) * (1 - 0.6 * clamp01((u - 0.86) * 7)), d = 0.8 + r * 0.62, w = Math.sin(i * 1.9 + f / 40) * 0.4; return <g key={i} fill={hot > 0.5 ? lerpC("#FFF4DC", "#FFE3C4", clamp01(age * 2)) : lerpC("#FFE3C4", "#FBF2F2", 1 - hot * 2)} opacity={0.62}><ellipse cx={x - 0.45 * d + w} cy={y + 0.88 * d} rx={r * 1.25} ry={r} /><ellipse cx={x + 0.45 * d + w} cy={y - 0.88 * d} rx={r * 1.25} ry={r} /></g>; })}
    {hot > 0 ? <g opacity={hot}><path d={`M${hx} ${hy}L${hx - 60} ${hy - 30.7}`} stroke="#FFF6DC" strokeWidth={Math.max(3, 10 * px)} strokeLinecap="round" opacity={0.85} /><Glow id="fb1" x={hx} y={hy} r={62} c="#FFD58A" o={0.95} /><Glow id="fb2" x={hx} y={hy} r={20} c="#FFFFFF" o={1} /><circle cx={hx} cy={hy} r={5.4} fill="#FFFFFF" /></g> : null}
  </g>;
};
