import React from "react";
import { useCurrentFrame } from "remotion";
import { Evidence } from "../../../templates/remotion/Evidence";
import { Plate } from "../../../templates/remotion/Film";
import { rigSpots, type Spots } from "../../../templates/remotion/Handoff";
import { Label, Layer, Rig, track, type Track, useCam, usePx } from "../../../templates/remotion/Rig";
import { Footprint, Ghost, Marks, Ruler } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { Boulder } from "../../../templates/remotion/shorts/atoms";
import real from "../real.json";
import { board, cue, cueEnd, len } from "./film";
import { Man, AMBER, back, camTop, circle3, clamp01, Cloud, EDGE, Everest, FALLEN, Fire, FIR, Flats, hit, lerpC, lin, LOGS, LONDON, mix, out3, Pic, poly, type Pt, ramp, random, Ring, springAt, THAMES, Trunk } from "./shapes";
import evidence from "./tracks/evidence.json";
import { city, Midnight, Witness, yard } from "./witness";

// Tunguska, 1908: eight acts, one camera each, handed from anchor to anchor. beats.txt says what moves where; here is only what is drawn. Grown from night1/example.
// Plates: evidence from blender/evidence.py; top and back are the clips of night1/tunguska30 (blender/top.py, blender/rewind.py).
const cx = (s: string) => ({ c: (p: string) => cue(s, p), e: (p: string) => cueEnd(s, p) });
const line = (p: Pt[], close = true) => "M" + p.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L") + (close ? "Z" : ""); // like poly(), with enough decimals for kilometres

// ---------------------------------------------------------------- 1 hook: the star from above (Blender plate)
const Hook: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("hook"), how = c("how"), [x, y] = camTop(f)([0, 0, 0.1]);
  return <><Plate name="top" /><Pic><Ring pf={f} f={f} k={hit(f, how - 2, 9)} /></Pic><Label x={540} y={300} size={160} /><Label i={1} x={x} y={y} size={330} at={how - 4} color={AMBER} /></>;
};

// ---------------------------------------------------------------- 2 scale: a map in km, the camera rises. The comparison lies on the same ground, it is not a card
const MAP: World = { blast_ring_center: { x: 0, y: 0, z: 27 }, flattened_area: { x: 0, y: 2, z: 14.5 } };
const WOODS = Array.from({ length: 1500 }, (_, i) => ({ x: (random(`wx${i}`) - 0.5) * 150, y: (random(`wy${i}`) - 0.5) * 230, h: 2.1 + 1.9 * random(`wh${i}`), k: i % 3 })).sort((a, b) => a.y - b.y);
const WOOD = [0, 1, 2].map((k) => WOODS.filter((t) => t.k === k).map(({ x, y, h }) => `M${x.toFixed(2)} ${(y - h).toFixed(2)}l${(h * 0.3).toFixed(2)} ${h.toFixed(2)}h${(-h * 0.6).toFixed(2)}Z`).join(""));
const STAR = LOGS.map(([x, y]) => { const q = 2.3 / Math.hypot(x, y); return `M${x.toFixed(2)} ${y.toFixed(2)}l${(x * q).toFixed(2)} ${(y * q).toFixed(2)}`; }).join("");
const Land: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("scale"), px = usePx(), boom = c("one explosion"), R = mix(17, 44, ramp(f, boom + 3, c("a forest") + 4, out3)), run = ramp(f, boom + 1, boom + 5) * (1 - ramp(f, c("a forest"), c("a forest") + 8)), edge = ramp(f, c("flattens") + 4, c("bigger"));
  return <>
    <rect x={-120} y={-160} width={240} height={320} fill="#1C4635" />{WOOD.map((d, i) => <path key={i} d={d} fill={["#245842", "#2C6A4C", "#194031"][i]} />)}
    <clipPath id="front"><circle r={R} /></clipPath>
    <g clipPath="url(#front)"><path d={line(FALLEN)} fill="#6B4427" /><path d={STAR} stroke="#D9B983" strokeWidth={0.42} strokeLinecap="round" /></g>
    <path d={line(FALLEN)} fill="none" stroke="#F4E3BF" strokeWidth={9 * px} strokeLinejoin="round" opacity={edge} />
    {run > 0 ? <g fill="none" stroke="#FFF4DA"><circle r={R} strokeWidth={16 * px} opacity={0.9 * run} /><circle r={R * 0.9} strokeWidth={8 * px} opacity={0.5 * run} /></g> : null}
    <circle r={3.1} fill="none" stroke={EDGE} strokeWidth={17 * px} opacity={0.7} /><circle r={3.1} fill="none" stroke={AMBER} strokeWidth={9 * px} strokeDasharray={`${34 * px} ${19 * px}`} />
    <Footprint d={line(LONDON)} t={ramp(f, c("bigger") - 6, e("london") - 1, lin)} color="#FFFFFF" fill={0.34} /><path d={line(THAMES, false)} fill="none" stroke="#8FD0F2" strokeWidth={11 * px} strokeLinejoin="round" strokeLinecap="round" opacity={ramp(f, c("london"), e("london"))} />
  </>;
};
const Signs: React.FC = () => {
  const cam = useCam(), { c } = cx("scale"), top = cam.at([0, -31]), low = cam.at([0, 31]), one = useCurrentFrame() < c("one explosion");
  return one ? <Label x={540} y={330} size={118} /> : <><Label x={540} y={top.y - 40} size={118} at={c("flattens")} color="#F4E3BF" /><Label i={1} x={540} y={low.y + 20} size={88} at={c("bigger") - 7} /></>;
};
const Scale: React.FC = () => <Rig world={MAP}>
  <Layer><Land /></Layer>
  <Layer dz={-0.42} o={0.85}><Cloud x={-17} y={-20} s={0.075} /><Cloud x={19} y={-6} s={0.06} o={0.7} /><Cloud x={-20} y={19} s={0.07} o={0.75} /><Cloud x={16} y={31} s={0.085} /><Cloud x={3} y={-38} s={0.07} o={0.7} /></Layer>
  <Signs />
</Rig>;

// ---------------------------------------------------------------- 3 evidence: one Blender flight (blender/evidence.py). The crater is drawn into its real ground
const EV = evidence as unknown as Track;
const ARROWS = Array.from({ length: 18 }, (_, i) => ({ a: ((i + 0.5) / 18) * Math.PI * 2 + 0.12 * (random(`ar${i}`) - 0.5), d: 26 * random(`ad${i}`) }));
const Back1927: React.FC = () => {
  const f = useCurrentFrame(), { c, e } = cx("evidence"), P = (p: [number, number, number]): Pt => { const q = track(EV, p, f); return [q.x, q.y]; }, m = track(EV, "blast_center", f);
  const big = mix(1.32, 1, ramp(f, c("but it"), c("for miles") - 6)), k = ramp(f, -14, c("giant") + 2, out3), back2 = ramp(f, c("and right") - 2, c("that spot") + 3), gone = ramp(f, c("no hole") - 1, e("no hole") - 2), body = k * (1 - ramp(f, c("but it"), c("takes") + 8)) + back2 * (1 - gone), rim = k * (1 - gone), R = 8.2 * big * (1 + 0.16 * gone);
  const z = (r: number) => (-4.6 * (1 - (r / 8.2) ** 2) + 0.35 * (r / 8.2) ** 6) * big * (1 - gone) * Math.max(k, 0.01), rings = [8.2, 7, 5.6, 4.1, 2.6, 1.1], near = clamp01(m.s / 45);
  const run = c("for miles"), stop = c("and right");
  return <>
    <Plate name="evidence" style={{ filter: "contrast(1.32) saturate(1.25) brightness(0.95)" }} />
    {f > run - 2 && f < stop + 8 ? <Pic o={1 - ramp(f, stop, stop + 8)}>{ARROWS.map(({ a, d }, i) => {
      const g = ramp(f, run + d, run + d + 24, out3), slide = 0.045 * Math.max(0, f - run - d), r0 = 10 + slide, r1 = r0 + 7.5 * g; if (g <= 0.03) return null;
      const at = (r: number, w: number): [number, number, number] => [Math.cos(a) * r - Math.sin(a) * w, Math.sin(a) * r + Math.cos(a) * w, 0.9]; if (track(EV, at(r1, 0), f).s > 135) return null;
      const h = r1 - 2.3 * g, d3 = poly([at(r0, 0.34), at(h, 0.34), at(h, 0.95), at(r1, 0), at(h, -0.95), at(h, -0.34), at(r0, -0.34)].map(P)); return <path key={i} d={d3} fill={AMBER} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" opacity={0.95 * clamp01((135 - track(EV, at(r1, 0), f).s) / 45)} />;
    })}</Pic> : null}
    {rim > 0.01 ? <Pic><g fill="none" strokeLinejoin="round">
      <defs><clipPath id="rim"><path d={circle3(P, R, z(8.2))} /></clipPath><radialGradient id="pit" cx="0.5" cy="0.6" r="0.62"><stop offset="0" stopColor="#04090E" stopOpacity={0.88} /><stop offset="0.7" stopColor="#0C1820" stopOpacity={0.74} /><stop offset="1" stopColor="#2A2A24" stopOpacity={0.42} /></radialGradient></defs>
      <g opacity={body}><path d={circle3(P, R, z(8.2))} fill="url(#pit)" />
      <g clipPath="url(#rim)" stroke={AMBER} strokeWidth={2 + 3 * near}>{rings.map((r, i) => <path key={i} d={circle3(P, r * big, z(r))} />)}{Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return <path key={i} d={poly(rings.map((r) => P([Math.cos(a) * r * big, Math.sin(a) * r * big, z(r)])), false)} />; })}</g></g>
      <g opacity={rim}><path d={circle3(P, R, z(8.2))} stroke={EDGE} strokeWidth={17} opacity={0.55} /><path d={circle3(P, R, z(8.2))} stroke={AMBER} strokeWidth={10} strokeDasharray={body > 0.5 ? undefined : "40 22"} /></g>
    </g></Pic> : null}
    {f < c("but it") ? <Label x={540} y={Math.max(250, m.y - 380)} size={104} color={AMBER} /> : <Label x={540} y={300} size={118} at={c("nineteen") - 3} />}
  </>;
};

// ---------------------------------------------------------------- 4 mechanism: one tall sky in km, y up is negative. From the tree line to eight kilometres and back
const UP = 8.05, TALL = 0.12, GAP = 0.036; // five miles; the trees are drawn six times too tall, at true size the forest would be a hair under the ruler
const SKY: World = { standing_trunks: { x: 0, y: -0.06, z: 2500 }, burst_point: { x: 0, y: -UP, z: 118, at: [0.5, 0.27] }, space_rock: { x: 0, y: -UP, z: 7400 }, swamp_pit: { x: -0.36, y: 0.02, z: 3900, at: [0.5, 0.47] }, tree_stump: { x: -0.36, y: 0.062, z: 8200, at: [0.5, 0.5] }, stripped_trunks: { x: 0, y: -0.06, z: 2700, at: [0.5, 0.52] }, fallen_trunks: { x: 0.66, y: -0.05, z: 2700, at: [0.5, 0.52] } };
const FRINGE = "M-7 0" + Array.from({ length: 390 }, (_, i) => `L${(-7 + (i + 0.5) * GAP).toFixed(3)} ${(-TALL * (0.75 + 0.4 * random(`fr${i}`))).toFixed(3)}L${(-7 + (i + 1) * GAP).toFixed(3)} -0.02`).join("") + "V0Z";
/** a tree 1000 high: gone 0..1 = its branches fly off, fall = degrees it has toppled */
const Tree: React.FC<{ i: number; gone: number; fall: number }> = ({ i, gone, fall }) => <g transform={`rotate(${fall.toFixed(2)})`}><Trunk h={1000} w={0.036} />{gone < 1 ? FIR.map((q, j) => { const v = clamp01(gone * 1.8 - (FIR.length - 1 - j) * 0.13); return v >= 1 ? null : <g key={j} opacity={1 - v * v} transform={`translate(0 ${v * 160}) translate(0 ${q.y}) scale(${1 - 0.35 * v} ${1 - 0.75 * v}) translate(0 ${-q.y})`}><path d={q.d} fill={["#2C6B49", "#347552", "#255E45"][i % 3]} /><path d={q.l} fill={["#1B4C36", "#22563D", "#174433"][i % 3]} /></g>; }) : null}</g>;
const Forest: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c } = cx("mechanism"), z = cam.view.z, green = f > c("most") + 14, hitA = c("stripped") - 2, near = clamp01((z - 260) / 300), half = 620 / z;
  const from0 = c("it hit") - 6, when = (x: number) => from0 + ((x - 0.2) / 0.62) * (c("fell") + 6 - from0); // the front reaches the tree at x
  return <>
    <path d={FRINGE} fill={green ? "#1F5139" : "#A9A498"} opacity={1 - near} />
    {near > 0 ? <g opacity={near}>{Array.from({ length: Math.ceil((2 * half) / GAP) + 2 }, (_, k) => Math.floor((cam.view.x - half) / GAP) + k).map((n) => {
      const x = (n + 0.5) * GAP + 0.008 * (random(`tx${n}`) - 0.5); if (!green && Math.abs(x + 0.36) < 0.115) return null; const out = x > 0.2, t0 = out ? when(x) : hitA + Math.abs(x) * 30, u = clamp01((f - when(x)) / 13), an = out && green ? 84 * u * u - (u >= 1 ? 6 * Math.exp(-(f - when(x) - 13) / 3) * Math.abs(Math.sin((f - when(x) - 13) * 0.9)) : 0) : 0;
      return <g key={n} transform={`translate(${x.toFixed(4)} 0.002) scale(${(TALL / 1000) * (0.88 + 0.24 * random(`th${n}`))})`}><Tree i={Math.abs(n)} gone={green ? ramp(f, t0 - (out ? 2 : 0), t0 + (out ? 5 : 16)) : 1} fall={an} />
        {green && f > t0 && f < t0 + 30 ? Array.from({ length: 9 }, (_, j) => { const q = f - t0 - j * 0.6, s = random(`b${n},${j}`) - 0.5; if (q < 0) return null; const X = s * 130 + s * 32 * q + (out ? 20 * q : 0), Y = Math.min(-8, -1000 * (0.95 - 0.085 * j) - 6 * q + 0.95 * q * q); return <path key={j} transform={`translate(${X.toFixed(0)} ${Y.toFixed(0)}) rotate(${(j * 47 + q * 17 * Math.sign(s)).toFixed(0)})`} d="M-62 0H62M-24 0L8 -32M8 0L40 -32M-24 0L8 32M8 0L40 32" stroke={["#2F7550", "#3F8A5C", "#246044"][j % 3]} strokeWidth={20} strokeLinecap="round" fill="none" opacity={1 - ramp(f, t0 + 20, t0 + 30)} />; }) : null}</g>;
    })}</g> : null}
  </>;
};
const Air: React.FC = () => <><defs><linearGradient id="air" x1="0" y1="1" x2="0" y2="0">{([[0, "#F7E8CA"], [0.012, "#D3E8EC"], [0.05, "#BFE0EE"], [0.14, "#9FD0E8"], [0.3, "#5C9FD3"], [0.48, "#2F6FB2"], [0.75, "#143F7C"], [1, "#071B3C"]] as [number, string][]).map(([o, col]) => <stop key={o} offset={o} stopColor={col} />)}</linearGradient></defs><rect x={-30} y={-26} width={60} height={26.02} fill="url(#air)" /></>;
const Ground: React.FC = () => <><rect x={-30} y={0} width={60} height={14} fill="#33221A" /><rect x={-30} y={0} width={60} height={0.075} fill="#5A3C27" /><rect x={-30} y={-0.001} width={60} height={0.009} fill="#6F8F4A" /></>;
/** everything that stands in the sky: trail, rock, ghosts, ruler, fire, the wave */
const Sights: React.FC = () => {
  const f = useCurrentFrame(), cam = useCam(), { c, e } = cx("mechanism"), z = cam.view.z, B = cam.at("burst_point"), G = cam.at([0, 0]), boom = c("burst"), five = c("five"), fall = ramp(f, c("never"), e("ground") + 4, lin), back8 = ramp(f, boom, five, out3);
  const head: Pt = [mix(-9, 0, fall), mix(-UP - 7.6, -UP, fall)], tail = (k: number) => { const p = cam.at([head[0] - 5.2 * k, head[1] - 4.4 * k]); return `${p.x} ${p.y}`; }, h = cam.at(head), rock = f < boom + 3 && f > c("never"), S = 0.026 * z, fly = clamp01((z - 700) / 2500);
  const fire = f >= boom - 1 ? 0.78 * (1 - Math.exp(-(f - boom + 2) / 7)) * z * (1 - 0.72 * ramp(f, c("straight") + 4, c("hammer"))) : 0;
  const land = c("hammer"), q = clamp01((f - c("straight") + 2) / (land - c("straight") + 2)), yF = Math.min(G.y, 1300) - 640 * (1 - q * q) + 60, wave = ramp(f, c("straight") - 2, c("straight") + 5) * (1 - ramp(f, land, land + 9)), s0 = c("it hit") - 6, side = ramp(f, s0 - 2, s0 + 4) * (1 - ramp(f, c("fell") + 10, c("fell") + 18)), xs = cam.at([0.2 + ((f - s0) / (c("fell") + 6 - s0)) * 0.62, 0]).x, slam = f - land;
  return <Marks>
    <defs><linearGradient id="trail" gradientUnits="userSpaceOnUse" x1={h.x} y1={h.y} x2={h.x - 5.2 * z * 0.9} y2={h.y - 4.4 * z * 0.9}><stop offset="0" stopColor="#FFF6DC" /><stop offset="0.18" stopColor="#FFC45A" /><stop offset="1" stopColor="#FF9A3C" stopOpacity={0} /></linearGradient></defs>
    <Ghost at={cam.at([-2.35, 0])} h={8.85} t={ramp(f, boom + 8, five + 2)} o={0.5} w={0.56}>{(px) => <Everest x={0} y={0} h={px} w={0.56} />}</Ghost>
    {f < c("straight") + 10 && fly < 1 ? <g opacity={1 - fly}><Ruler at={G} len={UP} step={UP / 5} t={f < boom ? ramp(f, c("never") - 2, e("ground") + 2, lin) : 1} show={(v) => v > UP - 0.1 ? "" : `${Math.round((v / UP) * 5)} mi`} /></g> : null}
    {rock ? <>
      <path d={`M${tail(0)}L${tail(0.9)}`} stroke="url(#trail)" strokeWidth={Math.max(16, 0.9 * S)} strokeLinecap="round" opacity={1 - 0.75 * fly} />
      {fly > 0 ? <g opacity={fly}>{Array.from({ length: 26 }, (_, i) => { const u = (random(`tr${i}`) + f / 22) % 1, q = (random(`ts${i}`) - 0.5) * 1.5, L = S * (0.4 + 2.4 * u); return <circle key={i} cx={h.x - 0.022 * z - L * 0.76 + q * S * 0.6} cy={h.y - L * 0.66 - q * S * 0.7} r={S * (0.46 - 0.32 * u)} fill={lerpC("#FFD27A", "#D9602A", u)} opacity={0.62 * (1 - u)} />; })}
        {Array.from({ length: 12 }, (_, i) => { const u = (random(`sl${i}`) + f / 9) % 1, y0 = random(`sy${i}`) * 1900; return <path key={i} d={`M${1240 - u * 1500} ${y0 + 520 - u * 1270}l-150 -127`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.3} />; })}</g> : null}
      {S > 14 ? <Boulder x={h.x - 0.022 * z * fly} y={h.y} s={S} ry={1} seed="tung3" tone="brown" rot={-24 + f * 0.35} /> : <circle cx={h.x} cy={h.y} r={13} fill="#FFF6DC" />}
    </> : null}
    {f < boom + 2 ? <Ghost at={cam.at([0.033, -UP + 0.026])} h={0.052} t={ramp(f, c("the size") - 3, c("building"), lin)} o={0.78} w={0.42}>{(px) => <Flats x={-px * 0.2} y={0} w={px * 0.4} h={px} />}</Ghost> : null}
    {fire > 1 ? <Fire x={B.x} y={B.y} r={fire * (0.9 + 0.1 * springAt(f, boom, 10, 160))} f={f} id="boom" o={1 - ramp(f, c("hammer"), c("hammer") + 8)} /> : null}
    {back8 > 0 && f < c("straight") + 6 ? <circle cx={B.x} cy={B.y} r={z * (0.9 + 2.6 * back8)} fill="none" stroke="#FFF4DA" strokeWidth={14 * (1 - back8) + 1} opacity={0.8 * (1 - back8)} /> : null}
    {wave > 0 ? <g fill="none" opacity={wave}>{[0, 1, 2, 3].map((i) => <g key={i} opacity={0.95 - 0.21 * i}><path d={`M-200 ${yF - 190 - i * 96}Q540 ${yF + 95 - i * 96} 1280 ${yF - 190 - i * 96}`} stroke={AMBER} strokeWidth={24 - 4 * i} opacity={0.5} /><path d={`M-200 ${yF - 190 - i * 96}Q540 ${yF + 95 - i * 96} 1280 ${yF - 190 - i * 96}`} stroke="#FFFFFF" strokeWidth={11 - 2 * i} /></g>)}</g> : null}
    {slam >= 0 && slam < 26 ? <g opacity={1 - slam / 26}>{Array.from({ length: 34 }, (_, i) => { const u = (i + random(`sd${i}`)) / 34, v = 3 + 9 * random(`sv${i}`); return <circle key={i} cx={-60 + 1200 * u} cy={G.y - 8 - v * slam * (1 - slam / 60)} r={22 + 3.4 * slam * (0.5 + random(`sr${i}`))} fill={i % 2 ? "#F3E3C2" : "#D2B78C"} opacity={0.6} />; })}<path d={`M-60 ${G.y}H1140`} stroke="#FFF6DC" strokeWidth={30 * (1 - slam / 26)} /></g> : null}
    {side > 0 ? <g fill="none" opacity={side}>{[0, 1, 2].map((i) => { const x = xs - i * 74; return <g key={i} opacity={0.95 - 0.26 * i}><path d={`M${x} ${G.y - 6}Q${x + 190} ${G.y - 420} ${x + 560} ${G.y - 800}`} stroke={AMBER} strokeWidth={24 - 5 * i} opacity={0.5} /><path d={`M${x} ${G.y - 6}Q${x + 190} ${G.y - 420} ${x + 560} ${G.y - 800}`} stroke="#FFFFFF" strokeWidth={11 - 2 * i} /></g>; })}</g> : null}
  </Marks>;
};
const Told: React.FC = () => { const cam = useCam(), { c } = cx("mechanism"), g = cam.at([-2.35, -4.4]), b = cam.at("burst_point"); return <><Label x={540} y={Math.max(190, b.y - 250)} size={138} at={c("five") + 1} /><Label i={1} x={Math.max(180, g.x)} y={g.y} size={56} at={c("five") + 2} color="#F4EFE4" /></>; };
/** The round pit in the swamp, cut open. Six times too tall and wide, like the trees beside it. The water sinks, an old stump comes out. */
const PX = -0.36, BOWL = (w: number, d: number) => `M${PX - w} -0.002C${PX - w * 0.82} ${d * 0.35} ${PX - w * 0.62} ${d} ${PX - w * 0.3} ${d}H${PX + w * 0.3}C${PX + w * 0.62} ${d} ${PX + w * 0.82} ${d * 0.35} ${PX + w} -0.002Z`;
const Pit: React.FC = () => {
  const f = useCurrentFrame(), px = usePx(), cam = useCam(), { c } = cx("mechanism"); if (f > c("likely") || cam.view.z < 200) return null;
  const low = ramp(f, c("they drain") - 2, c("sits"), (t) => t * (2 - t)), y = mix(0.007, 0.083, low), ring = ramp(f, c("nothing") - 3, c("ever") + 6, lin), flow = low > 0 && low < 1 ? 1 : 0, bed = 0.078, lines = [0.1, 0.112, 0.126, 0.15, 0.172], glow = ramp(f, c("ever"), c("landed"));
  const water = `M${PX - 0.12} ${y}` + Array.from({ length: 25 }, (_, i) => `L${(PX - 0.12 + i * 0.01).toFixed(4)} ${(y + 0.0009 * Math.sin(i * 1.7 + f / 5)).toFixed(5)}`).join("") + `V0.09H${PX - 0.12}Z`;
  return <g opacity={clamp01((cam.view.z - 260) / 500)}>
    {lines.map((v, i) => <path key={v} d={`M-1.2 ${v}` + Array.from({ length: 40 }, (_, j) => `L${(-1.2 + j * 0.045).toFixed(3)} ${(v + 0.0022 * Math.sin(j * 0.9 + i * 2)).toFixed(4)}`).join("")} fill="none" stroke={glow > 0 && i < 3 ? lerpC("#7A5638", "#FFB63A", glow * (1 - 0.25 * i)) : ["#7A5638", "#4A3022"][i % 2]} strokeWidth={(i % 2 ? 9 : 6) * px} opacity={0.9} />)}
    {Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={PX - 0.3 + 0.6 * random(`px${i}`)} cy={0.016 + 0.17 * random(`py${i}`)} rx={0.0012 + 0.0022 * random(`pr${i}`)} ry={0.0009 + 0.0012 * random(`pr${i}`)} fill={i % 2 ? "#8A6444" : "#3E281B"} />)}
    <clipPath id="bowl"><path d={BOWL(0.095, bed + 0.006)} /></clipPath>
    <g opacity={ramp(f, c("they drain") - 6, c("they drain") + 2)}><path d={`M${PX + 0.045} ${bed - 0.012}L${PX + 0.6} ${bed + 0.02}V${bed + 0.032}L${PX + 0.045} ${bed + 0.001}Z`} fill="#22150E" />{flow ? <><path d={`M${PX + 0.045} ${bed - 0.003}L${PX + 0.6} ${bed + 0.028}`} stroke="#3F8EA3" strokeWidth={0.007} /><path d={`M${PX + 0.045} ${bed - 0.0045}L${PX + 0.6} ${bed + 0.0265}`} stroke="#BFE9EE" strokeWidth={0.0012} strokeDasharray="0.014 0.009 0.006 0.012" strokeDashoffset={-f * 0.003} /></> : null}</g>
    <path d={BOWL(0.095, bed + 0.006)} fill="#A8794E" /><path d={BOWL(0.088, bed)} fill="#8C6240" />
    <g clipPath="url(#bowl)">{[0.02, 0.038, 0.055].map((v) => <path key={v} d={`M${PX - 0.12} ${v}q0.06 0.006 0.12 0t0.12 0`} stroke="#6E4A30" strokeWidth={7 * px} fill="none" />)}<rect x={PX - 0.12} y={bed - 0.004} width={0.24} height={0.02} fill="#4E3524" /></g>
    {/* the stump: roots grown into the ground under the pit */}
    <g transform={`translate(${PX} ${bed - 0.003})`}>
      <g fill="none" stroke="#6B4A2F" strokeLinecap="round">{[[-0.02, 0.012], [-0.034, 0.004], [0.022, 0.013], [0.035, 0.005], [0.004, 0.018], [-0.009, 0.017]].map(([x, d], i) => <path key={i} d={`M${x * 0.22} -0.002Q${x * 0.55} ${d * 0.2} ${x} ${d}`} strokeWidth={0.0034 - 0.0003 * i} />)}</g>
      <path d="M-0.0125 0.002L-0.0095 -0.026L-0.0065 -0.0285L-0.004 -0.025L-0.001 -0.031L0.003 -0.0262L0.0062 -0.0295L0.0092 -0.0245L0.0128 0.002Z" fill="#B98B5C" /><path d="M0.003 0.002L0.002 -0.026L0.003 -0.0262L0.0062 -0.0295L0.0092 -0.0245L0.0128 0.002Z" fill="#7D5836" />
      {[-0.0068, -0.0032, 0.0006].map((x) => <path key={x} d={`M${x} -0.001L${x * 0.8} -0.022`} stroke="#7D5836" strokeWidth={0.0008} />)}
    </g>
    <g clipPath="url(#bowl)"><path d={water} fill="#17414D" opacity={0.93} /><path d={water.replace(/V0.09.*$/, "")} fill="none" stroke="#9FD8E0" strokeWidth={7 * px} /></g>
    {[[-0.128, 0], [0.12, 1], [0.142, 0]].map(([x, k], i) => <g key={i} transform={`translate(${PX + x} -0.0005) scale(0.00006)`}><Man x={0} y={0} h={230} flip={i > 0} t={f} jacket={k ? "#5D5A3E" : "#E8682A"} pants="#2B2E38" hat="#6B4A33" p={{ al: [18, 40], ar: [-20, -30], ll: [5, 0], lr: [-6, 0], lean: 5, head: 14 } as never} /></g>)}
    {ring > 0 ? <path d={`M${PX} ${bed - 0.042}A0.031 0.027 0 0 1 ${PX} ${bed + 0.012}A0.031 0.027 0 0 1 ${PX} ${bed - 0.042}`} fill="none" stroke={AMBER} strokeWidth={11 * px} pathLength={1} strokeDasharray={ring < 1 ? `${ring} 1.01` : undefined} strokeLinecap="round" /> : null}
  </g>;
};
const Mechanism: React.FC = () => <Rig world={SKY} ease={0.75}>
  <Layer><Air /></Layer>
  <Layer dz={0.5}><path d="M-30 0V-0.09Q-22 -0.62 -15 -0.32T-6 -0.4T-0.6 -0.11Q-0.35 -0.17 -0.12 -0.12T0.3 -0.13T0.8 -0.1T1.4 -0.14Q4 -0.62 9 -0.3T18 -0.5T30 -0.1V0.2H-30Z" fill="#86AEB0" opacity={0.75} /></Layer>
  <Layer dz={0.12}><Cloud x={-2.9} y={-3.1} s={0.0085} o={0.8} /><Cloud x={2.7} y={-4.6} s={0.0075} o={0.7} /><Cloud x={3.4} y={-1.9} s={0.009} o={0.85} /><Cloud x={-3.6} y={-6.2} s={0.006} o={0.55} /></Layer>
  <Layer><Ground /><Pit /><Forest /></Layer>
  <Sights /><Told />
</Rig>;

// ---------------------------------------------------------------- 5 proof: the real thing, right after the drawing of it
const Photo: React.FC = () => <Evidence m={real.fallen} label="REAL PHOTO, 1929" note="Tunguska, the Kulik expedition" from={{ x: 0.6, y: 0.5 }} to={{ x: 0.76, y: 0.5, z: 1.05 }} n={len("photo") + 30} />;

// ---------------------------------------------------------------- 6 payoff: the star again, time runs back into the first frame
const N = 138, SKIP = N - len("payoff"); // back.mp4 has 138 frames and ends on frame 0 of the hook
const Payoff: React.FC = () => { const f = useCurrentFrame(), { c } = cx("payoff"), nv = c("never"); return <><Plate name="back" offset={SKIP} /><Pic><Ring pf={back(f + SKIP, N)} f={f} k={hit(f, nv + 2, 10)} o={ramp(f, 8, 24)} /></Pic><Label x={540} y={300} size={122} at={nv + 1} /></>; };

export const scenes: Record<string, React.FC> = { hook: Hook, scale: Scale, witness: Witness, midnight: Midnight, evidence: Back1927, mechanism: Mechanism, photo: Photo, payoff: Payoff };
/** where the anchors stand on screen, for the handoffs */
export const spots: Spots = {
  ...rigSpots(board, { scale: MAP, mechanism: SKY, witness: yard, midnight: city }),
  hook: (_, f) => camTop(f)([0, 0, 0.1]),
  evidence: (a, f) => { const p = track(EV, a, f); return [p.x, p.y]; },
  photo: { fallen_trunks: [540, 1000] },
  payoff: (a, f) => camTop(back(f + SKIP, N))(a === "fallen_trunks" ? [6, -20, 0.1] : [0, 0, 0.1]),
};
