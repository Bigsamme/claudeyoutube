import React from "react";
import type { Spots } from "../../../templates/remotion/Handoff";
import { Burj } from "../../../templates/remotion/Landmarks";
import { hit, springAt } from "../../../templates/remotion/math";
import { Person } from "../../../templates/remotion/Person";
import { camera, Label, Rig } from "../../../templates/remotion/Rig";
import { Ruler } from "../../../templates/remotion/Scale";
import type { World } from "../../../templates/remotion/storyboard";
import { Bed, blend, clamp01, CY, Everest, FLOOR, Glow, H, keys, Line, mix, path, Pic, type Pt, Put, ramp, random, rough, type SeaView, Shafts, Snow, TAU, type Tone, Trieste, useSea, useUid, W, Walls, Water } from "./B_sea";
import { Airliner, Bathysphere, Bubbles, Diver, Helper, House, Protein, Shape, Snailfish, TitanicBow, TitanicStern, Warship, Weight } from "./B_things";
import { board, cue, cueEnd } from "./film";

// Part B: six acts in one true-scale ocean (B_sea.tsx: water, rock, snow, ship; B_things.tsx: everything they meet on the way).
const cx = (s: string) => ({ c: (p: string, n = 0) => cue(s, p, n), e: (p: string, n = 0) => cueEnd(s, p, n) });
const AMBER = "#F2B33D", PALE = "#F4EFE4", lin = (t: number) => t, blank = () => "";
/** label beside a depth line that comes up from below: it waits at `low` until the line is there */
const by = (y: number, low = 740) => Math.min(low, y);

// ---------------------------------------------------------------- 1 light: from the morning swell to the last blue
const LIGHT: World = {
  whole_ship: { x: -0.5, y: 1, z: 60 }, sea_surface: { x: 4.6, y: 0.6, z: 38 }, falling_ship: { x: 4.2, y: 18.5, z: 54 }, forty_meters: { x: 0, y: 40, z: 33 },
  sunlight_end: { x: 0, y: 200, z: 34, at: [0.5, 0.6] }, diver_record: { x: 0, y: 332, z: 40, at: [0.34, 0.56] }, old_record: { x: 6, y: 923, z: 215, at: [0.35, 0.44] }, last_light: { x: 0, y: 1000, z: 32, at: [0.5, 0.72] },
};
const DAY: Tone = [[0, "#6FB0B8"], [6, "#4FA0B4"], [20, "#2F8DB2"], [45, "#1F78A9"], [100, "#155F9A"], [200, "#0F4685"], [340, "#0B3469"], [600, "#082450"], [860, "#061A3E"], [960, "#041230"], [1012, "#02060F"], [1100, "#010409"]];
const DAWN: Tone = [[-40, "#8FA9B4"], [-16, "#B9C8CB"], [-6, "#DCE2DD"], [0, "#EDE9DC"]];
const swell = (x: number, f: number) => { const a = (x - 14.5) / 9.2 - (f - 96) / 26; return -3.3 * (Math.cos(a) + 0.16 * Math.cos(2 * a)) - 0.16 * Math.sin(x * 1.9 + f / 6) - 0.1 * Math.sin(x * 4.1 - f / 5) + 0.25; };
/** where her steel ball is on screen: x, y, pixels per metre. In the first beats she has a place in the world, later she travels with the camera */
const lightShip = (v: SeaView): { x: number; y: number; s: number; r: number } => {
  const f = v.f, { c } = cx("light"), slip = c("slips"), sink = ramp(f, slip - 14, 236, (t) => 1 - (1 - t) ** 1.7), rides = 1 - ramp(f, slip - 10, slip + 16);
  const eta = swell(-0.7, f), y = mix(4.7 + eta * rides, 19.4, sink) + Math.max(0, f - 243) / 30, r = rides * Math.atan((swell(6, f) - swell(-8, f)) / 14) * 26;
  if (f < 377) return { x: v.X(0), y: v.Y(y), s: v.z, r };
  const [x, py, s] = keys(f, [[377, 648, 660, 72], [432, 560, 420, 36], [483, 600, 250, 30], [500, 650, 250, 31], [612, 650, 700, 25], [660, 700, 500, 30], [773, 700, 470, 33], [830, 1420, 330, 24], [922, 1430, 420, 22], [985, 1500, 1300, 20], [1090, 1400, 1300, 20], [1091, 1360, -300, 24], [1098, 1360, -190, 24], [1125, 1360, -160, 26], [1210, 1330, 330, 32], [1335, 1330, 330, 33], [1350, 1330, 340, 38], [1405, 1330, 610, 44], [1500, 980, 590, 40], [1531, 975, 590, 40], [1673, 965, 575, 50]]);
  return { x, y: py, s, r: 1.2 * Math.sin(f / 31) };
};
const HouseBeside: React.FC<{ v: SeaView }> = ({ v }) => { const { c } = cx("light"), f = v.f, t = ramp(f, c("tall") - 14, c("house") - 4), o = 1 - ramp(f, 126, 150), id = useUid(); if (t <= 0 || o <= 0) return null; const x = v.X(18.6), y = v.Y(3.7), s = v.z;
  return <g opacity={o}><clipPath id={id}><rect x={x - 6 * s} y={y - 7.8 * s * t} width={12 * s} height={7.8 * s * t + 4} /></clipPath><g clipPath={`url(#${id})`} opacity={0.88}><Put x={x} y={y} s={s}><House /></Put></g><path d={`M${x - 5.6 * s} ${y - 7.1 * s * t}H${x + 5.6 * s}M${x - 5.6 * s} ${y}H${x + 5.6 * s}`} stroke={AMBER} strokeWidth={5} strokeDasharray="20 14" /></g>; };
/** foam where she goes under */
const Foam: React.FC<{ v: SeaView }> = ({ v }) => { const { c } = cx("light"), f = v.f, t0 = c("slips") + 16, u = (f - t0) / 60; if (f < 0 || u > 1.3) return null; const k = f < t0 ? 0.35 : 1, x0 = v.X(0), n = 34;
  return <g fill="#FFFFFF">{Array.from({ length: n }, (_, i) => { const a = (random(`fo${i}`) - 0.5) * 2, q = k * (1 - ramp(u, 0.4, 1.3, lin)), wx = a * (f < t0 ? 10 : 9 - 5 * clamp01(u * 1.4)), y = v.Y(swell(wx, f)) + 8 + 10 * Math.sin(f / 5 + i), r = v.z * (0.22 + 0.42 * random(`fr${i}`)) * q; return <ellipse key={i} cx={x0 + wx * v.z} cy={y - (f < t0 ? 0 : 60 * hit(f, t0, 9) * random(`fj${i}`))} rx={r * 1.8} ry={r * 0.8} opacity={0.75} />; })}</g>; };
/** she falls one metre a second, somebody walks down the ruler beside her */
const Walk: React.FC<{ v: SeaView; ship: { y: number } }> = ({ v, ship }) => { const f = v.f, { c } = cx("light"), t = ramp(f, 236, 262), o = 1 - ramp(f, 372, 384); if (t <= 0 || o <= 0) return null; const x = v.X(12.6), y0 = 19.4, go = Math.max(0, f - 243) / 30, wy = v.Y(y0 + 1.4 * go), hp = 1.78 * v.z * 1.0;
  return <g opacity={o}><Ruler at={{ x, y: v.Y(14), s: v.z }} len={18} step={5} parts={5} t={t} down show={blank} side={-1} />
    <path d={`M${v.X(1.4)} ${ship.y}H${x - 30}`} stroke={AMBER} strokeWidth={5} strokeDasharray="16 13" opacity={t} /><circle cx={x} cy={ship.y} r={12} fill={AMBER} stroke="#0E1318" strokeWidth={4} opacity={t} />
    <g opacity={ramp(f, c("That's") - 20, c("That's"))}><Glow x={x + hp * 0.55} y={wy} r={hp * 1.05} c="#E9FBFF" o={0.5} /><path d={`M${x} ${wy}H${x + 210}`} stroke={PALE} strokeWidth={4} strokeDasharray="10 12" opacity={0.7} /><g transform={`translate(${x + 8} ${wy}) rotate(90)`}><Person x={0} y={0} h={hp * 1.08} pose="walk" t={f * 1.1} outfit={{ jacket: "#FFFFFF", pants: "#C9DDE6", hat: "", skin: "#F3E4D8", hair: "#7C8B95" }} lamp={false} /></g></g>
  </g>; };
/** pressure: at each rung one more slab of water lies on her */
const Slabs: React.FC<{ v: SeaView; ship: { x: number; y: number; s: number } }> = ({ v, ship }) => { const f = v.f, o = ramp(f, 486, 500) * (1 - ramp(f, 610, 628)), x = 1130; if (o <= 0) return null;
  const at = [498, 519, 544, 571, 590]; return <g opacity={o}>
    <Ruler at={{ x, y: v.Y(0), s: v.z }} len={100} step={10} parts={5} t={1} down show={blank} side={-1} />
    {[2, 3, 4, 5, 6].map((d) => { const y = v.Y(d * 10); return <g key={d}><path d={`M${x - 46} ${y}H${x + 46}`} stroke={AMBER} strokeWidth={10} strokeLinecap="round" />{d < 6 ? <path d={`M${x + 62} ${y + 14}q20 0 20 20V${(y + v.Y(d * 10 + 10)) / 2 - 16}l16 16l-16 16V${v.Y(d * 10 + 10) - 34}q0 20 -20 20`} fill="none" stroke={PALE} strokeWidth={4} opacity={0.65} /> : null}</g>; })}
    {at.map((a, i) => { const k = springAt(f, a - 4, 13, 170); if (k <= 0) return null; const h = 1.5 * ship.s, w = 17.5 * ship.s, y = ship.y - 7.9 * ship.s - (i + 1) * (h + 5) - (1 - k) * 260; return <g key={i} opacity={Math.min(1, k * 1.4)}><rect x={ship.x - 9.6 * ship.s} y={y} width={w} height={h} rx={7} fill={blend("#8FE0F2", "#2E86B8", i / 5)} opacity={0.82} /><rect x={ship.x - 9.6 * ship.s} y={y} width={w} height={5} rx={2} fill="#FFFFFF" opacity={0.8} />{[0.25, 0.5, 0.75].map((q) => <path key={q} d={`M${ship.x - 9.6 * ship.s + w * q - 9} ${y + h * 0.38}l9 9l9 -9`} fill="none" stroke="#0C3350" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />)}</g>; })}
  </g>; };
/** green drifters, only above 200 m: the last living plants */
const Green: React.FC<{ v: SeaView }> = ({ v }) => v.f < 560 || v.f > 900 ? null : <g>{Array.from({ length: 90 }, (_, i) => { const d = 60 + 140 * random(`gd${i}`) ** 0.62, y = v.Y(d) + 9 * Math.sin(v.f / 20 + i), x = (random(`gx${i}`) * 2200 + v.f * 0.6 * (random(`gs${i}`) - 0.5) + 2200) % 2200 - 140, r = 5 + 9 * random(`gr${i}`); if (y < -30 || y > H + 30) return null; const o = 0.95 * (1 - ((d - 60) / 142) ** 5 * 0.4); return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 47 + v.f * 0.7) % 360})`} opacity={o}>{i % 3 ? <><circle r={r * 0.8} fill="#6FD08A" opacity={0.85} /><circle r={r * 1.5} fill="none" stroke="#A8F0B2" strokeWidth={2} opacity={0.6} /></> : <path d={`M${-r * 2.4} 0q${r * 1.2} ${-r} ${r * 2.4} 0t${r * 2.4} 0`} fill="none" stroke="#83DE93" strokeWidth={5} strokeLinecap="round" />}</g>; })}</g>;
const Light: React.FC = () => <Rig world={LIGHT} ease={0.96}><LightIn /></Rig>;
const LightIn: React.FC = () => {
  const v = useSea(LIGHT, 0.96), { f } = v, { c, e } = cx("light"), ship = lightShip(v), deep = clamp01(v.y / 1000), day = Math.exp(-Math.max(0, v.y - 5) / 210), die = 1 - ramp(f, c("dies") - 6, e("dies") + 4), wave = (x: number) => swell(x, f);
  const d40 = v.Y(40), near = 175, dv = f > 395 && f < 496, up = ramp(f, c("have") - 2, c("around") + 8), turn = mix(142, 18, up), dx = 1390 + 70 * Math.sin(f / 60), dy = d40 + mix(-150, 60, ramp(f, 395, c("divers"), lin)) - 330 * 1.9 * ramp(f, c("turn"), 505, (t) => t * t);
  const d332 = CY + (332 - v.y) * v.z * 1.0, rec = f > 740 && f < 1190, rx = v.X(0), ds = 250, down = ramp(f, c("Going") + 2, e("minutes"), lin), rise = ramp(f, c("Coming") + 2, e("hours") - 4, lin);
  const steps: Pt[] = [[0, 0]]; for (let i = 0; i < 9; i++) { const a = steps[steps.length - 1]; steps.push([a[0], a[1] - 58 + i * 1.2]); steps.push([a[0] + 40 + i * 17, a[1] - 58 + i * 1.2]); }
  const bx = v.X(6), byy = v.Y(923), lx = v.Y(1000), sv = v.z;
  return <>
    <Pic>
      <Water v={v} pal={DAY} sky={DAWN} wave={wave} />
      {f < 260 ? <Clouds v={v} /> : null}
      <Glow x={960} y={-180} r={1500} ry={900} c="#CFF4FF" o={0.5 * day * (f < 120 ? 0.3 : 1)} />
      <Glow x={960} y={-260} r={1500} ry={mix(1100, 760, deep)} c="#2F7CD0" o={(0.5 * (1 - 0.35 * deep) * ramp(v.y, 60, 260, lin)) * die} />
      <Shafts v={v} o={0.75 * Math.exp(-Math.max(0, v.y - 5) / 170) * ramp(f, 100, 190)} />
      <Snow v={v} n={120} o={0.65 * ramp(f, 150, 230)} color={blend("#E8FBFF", "#9CC4E8", deep)} />
      <Green v={v} />
      {/* the cable of 1934, all the way down */}
      {f > 1075 && f < 1480 ? <g opacity={ramp(f, 1075, 1110)}><path d={`M${bx} -10V${Math.min(H + 20, byy - 0.95 * sv)}`} stroke="#0B1420" strokeWidth={13} opacity={0.6} /><path d={`M${bx} -10V${Math.min(H + 20, byy - 0.95 * sv)}`} stroke="#C8D6DF" strokeWidth={6} /><path d={`M${bx} -10V${Math.min(H + 20, byy - 0.95 * sv)}`} stroke="#5E7280" strokeWidth={6} strokeDasharray="9 13" strokeDashoffset={-(((byy % 22) + 22) % 22)} /></g> : null}
      {f > 700 && f < 925 ? <Line y={v.Y(332)} to={rx + 230} t={ramp(f, 830, 860)} color="#9FD3F2" /> : null}
      <Trieste {...ship} lamp={ramp(v.y, 60, 320, lin)} shade={clamp01(0.06 + v.y / 520) * (f > 1520 ? 0.8 : 1)} />
      {f < 240 ? <><path d={path([[0, H + 5], ...Array.from({ length: 97 }, (_, i): Pt => [i * 20, v.Y(wave((i * 20 - 960) / v.z + v.x))]), [W, H + 5]])} fill="#5FA6B4" opacity={0.42 * (1 - ramp(f, 150, 235))} /><Foam v={v} /></> : null}
      <HouseBeside v={v} /><Walk v={v} ship={ship} /><Slabs v={v} ship={ship} />
      {f > 170 && f < 480 ? <Bubbles x={ship.x + 60} y={ship.y - 7.4 * ship.s} f={f} s={1.1} n={18} o={1 - ramp(f, 400, 480)} /> : null}
      {/* 40 metres: a diver, nearer to the lens */}
      {f > 380 && f < 500 ? <Line y={d40} t={ramp(f, 396, 420)} /> : null}
      {dv ? <><Put x={dx} y={dy} s={near} r={turn} ><Diver f={f} gauge={ramp(f, c("most"), c("scuba")) * (1 - ramp(f, c("turn"), c("around")))} /></Put><Bubbles x={dx + 150 * Math.sin((turn * Math.PI) / 180)} y={dy - 150 * Math.cos((turn * Math.PI) / 180) - 10} f={f} s={0.9} seed="dv" /></> : null}
      {f > 600 && f < 850 ? <Line y={v.Y(200)} t={ramp(f, 648, 690)} color="#8FE3A2" /> : null}
      {/* 332 metres: one man on a line */}
      {rec ? <g opacity={ramp(f, 742, 775) * (1 - ramp(f, 1130, 1180))}>
        <path d={`M${rx + 74} -10V${d332 + 420}`} stroke="#E9DDBB" strokeWidth={6} />
        <Glow x={rx} y={d332} r={430} c="#6FB2E8" o={0.5} />
        {down > 0 ? <g strokeLinecap="round"><path d={`M${rx - 175} 40V${mix(40, d332 + 60, down)}`} stroke="#0E1318" strokeWidth={24} opacity={0.5} /><path d={`M${rx - 175} 40V${mix(40, d332 + 60, down)}`} stroke={PALE} strokeWidth={13} /><path d={`M${rx - 203} ${mix(40, d332 + 60, down) - 30}l28 30l28 -30`} fill="none" stroke={PALE} strokeWidth={13} strokeLinejoin="round" /></g> : null}
        {rise > 0 ? <g transform={`translate(${rx + 200} ${d332 + 10})`} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={path(steps, false)} pathLength={1} strokeDasharray={`${rise} 1.02`} stroke="#0E1318" strokeWidth={24} opacity={0.5} /><path d={path(steps, false)} pathLength={1} strokeDasharray={`${rise} 1.02`} stroke={AMBER} strokeWidth={13} />{steps.filter((_, i) => i && i % 2 === 0 && i / 18 <= rise + 0.02).map(([x, y], i) => <circle key={i} cx={x - 20 - i * 8} cy={y} r={12} fill="#FFF3D0" />)}</g> : null}
        <Put x={rx} y={d332} s={ds} r={3 * Math.sin(f / 25)}><Diver f={f * 0.5} tanks={4} kick={0.35} suit="#26313D" trim="#E05A3C" hold /></Put><Bubbles x={rx + 40} y={d332 - 230} f={f} seed="rec" />
      </g> : null}
      {f > 1200 && f < 1500 ? <g><Glow x={bx} y={byy} r={2.2 * sv} c="#FFD58A" o={0.45} /><Put x={bx + 4 * Math.sin(f / 30)} y={byy} s={sv} r={1.4 * Math.sin(f / 30)}><Bathysphere f={f} /></Put></g> : null}
      {f > 1405 ? <Line y={lx} t={ramp(f, 1412, 1440)} color="#7FB4F0" /> : null}
      {f > 1480 ? <rect width={W} height={H} fill="#010306" opacity={0.5 * (1 - die) * 0.6} /> : null}
      {f > 1380 ? <><Trieste {...ship} lamp={1} shade={0.75} o={ramp(f, 1470, 1510)} /><Glow x={ship.x - 6.5 * ship.s} y={ship.y + 3.4 * ship.s} r={9 * ship.s} ry={6 * ship.s} c="#FFDf9A" o={0.24 * ramp(f, 1490, 1540)} /></> : null}
    </Pic>
    {f >= 243 && f < 377 ? <Label x={760} y={100} size={96} at={250} /> : null}
    {f >= 377 && f < 483 ? <Label x={1000} y={by(d40 - 90)} size={150} color={AMBER} /> : null}
    {f >= 483 && f < 617 ? <><Label x={1240} y={400} size={92} align="l" at={485} /><Label i={1} x={1240} y={640} size={66} align="l" at={c("adds")} color="#A9EDFA" /></> : null}
    {f >= 617 && f < 773 ? <Label x={1480} y={by(v.Y(200) - 100)} size={150} color="#B5F5C0" /> : null}
    {f >= 773 && f < 922 ? <><Label x={1330} y={by(d332 + 30, 620)} size={170} color={AMBER} /><Label i={1} x={1330} y={by(d332 + 185, 775)} size={74} at={c("That's") - 4} /></> : null}
    {f >= 922 && f < 1091 ? <><Label x={rx - 215} y={300} size={60} align="r" at={c("twelve") - 24} /><Label i={1} x={1330} y={760} size={96} at={c("fifteen") - 22} color={AMBER} /></> : null}
    {f >= 1091 && f < 1347 ? <Label x={1330} y={690} size={120} color={AMBER} /> : null}
    {f >= 1405 && f < 1531 ? <Label x={1545} y={by(lx - 100, 740)} size={140} color="#CFE4FF" /> : null}
  </>;
};
const Clouds: React.FC<{ v: SeaView }> = ({ v }) => <g fill="#F4F3EC" opacity={0.6}>{[[-22, -13, 6], [-6, -17, 8], [16, -14, 7], [30, -18, 9], [6, -11, 4]].map(([x, y, s], i) => <g key={i} transform={`translate(${v.X(x * 0.8) + v.f * 0.25} ${v.Y(y * 0.86)}) scale(${s * v.z * 0.011})`}><ellipse rx={110} ry={20} /><ellipse cx={-30} cy={-12} rx={48} ry={20} /><ellipse cx={34} cy={-16} rx={58} ry={24} /></g>)}</g>;

// ---------------------------------------------------------------- 2 titanic, 3 floor: dark slate water
const SLATE: Tone = [[0, "#6E9FB2"], [300, "#3E7590"], [1200, "#255069"], [2600, "#1C3E53"], [3700, "#183547"], [3810, "#122B3B"], [6000, "#0E2230"], [9000, "#091722"], [FLOOR, "#07121B"]];
const TITANIC: World = { jellyfish: { x: 96, y: 3716, z: 11.5 }, titanic_bow: { x: 82, y: 3781, z: 11.5 }, titanic_side: { x: 3, y: 3777, z: 6.7 } };
const Wreck: React.FC<{ v: SeaView; o: number }> = ({ v, o }) => { const id = useUid(), y = v.Y(3800), s = v.z, x0 = v.X(-5), f = v.f; if (o <= 0) return null;
  return <g>
    <Glow x={v.X(70)} y={y - 14 * s} r={115 * s} ry={46 * s} c="#6FA6BA" o={0.5 * o} />
    <path d={path([[-20, H + 20], ...Array.from({ length: 98 }, (_, i): Pt => [i * 20 - 10, y - 8 - rough((i * 20 - 970) / s + v.x, 4, 2.2, 60, s)]), [W + 20, H + 20]])} fill="#2F5060" opacity={0.75} />
    <g opacity={0.9 * o}><Put x={v.X(-136)} y={y} s={s} r={-1.5} o={0.62}><TitanicStern id={`${id}s`} /></Put><Put x={x0} y={y} s={s} r={1.2}><TitanicBow id={`${id}b`} /></Put></g>
    <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#54798A" /><stop offset="1" stopColor="#16303F" /></linearGradient>
    <path d={path([[-20, H + 20], ...Array.from({ length: 98 }, (_, i): Pt => { const x = (i * 20 - 970) / s + v.x; return [i * 20 - 10, y - 1.2 * s - 3.4 * s * Math.exp(-(((x - 134) / 14) ** 2)) - 2.2 * s * Math.exp(-(((x + 4) / 12) ** 2)) + s * rough(x, 9, 1.5, 34, s)]; }), [W + 20, H + 20]])} fill={`url(#${id}m)`} />
    {Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={v.X(-170 + random(`dx${i}`) * 350)} cy={y + (2 + 18 * random(`dy${i}`)) * s} rx={(0.5 + 1.6 * random(`dr${i}`)) * s} ry={0.4 * s} fill={i % 3 ? "#1D3B4A" : "#8FB2BE"} opacity={0.5} />)}
    <path d={`M${-10} ${y + 40}q500 ${-20 + 8 * Math.sin(f / 30)} 960 4t980 -10`} fill="none" stroke="#A9CCD6" strokeWidth={3} opacity={0.2} />
  </g>; };
const Titanic: React.FC = () => <Rig world={TITANIC} ease={0.6}><TitanicIn /></Rig>;
const TitanicIn: React.FC = () => { const v = useSea(TITANIC), { f } = v, { c } = cx("titanic"), y = 3735 + 24 * ramp(f, 0, 150, lin) + Math.max(0, f - 150) / 30;
  return <><Pic><Water v={v} pal={SLATE} /><Snow v={v} n={110} o={0.6} /><Wreck v={v} o={mix(0.25, 1, ramp(f, c("they") - 6, c("ghost")))} /><Trieste x={v.X(97)} y={v.Y(y)} s={v.z} shade={0.55} r={Math.sin(f / 30)} /><Snow v={v} n={26} o={0.4} seed="fr" size={1.7} /></Pic><Label x={390} y={by(v.Y(3800) + 100, 800)} size={150} at={c("Thirty-eight") - 8} color={AMBER} /></>; };

const FLOORW: World = { titanic_side: { x: 20, y: 3779, z: 15 }, average_floor: { x: 0, y: 3700, z: 11, at: [0.5, 0.6] }, whole_way: { x: 0, y: 5640, z: 0.0775 } };
const Ordinary: React.FC<{ v: SeaView }> = ({ v }) => { const { c } = cx("floor"), f = v.f, inn = ramp(f, 14, c("average")), br = c("Here") + 6, o = 1 - ramp(f, br + 16, br + 46), s = v.z; if (inn <= 0 || o <= 0) return null;
  const h = (x: number) => rough(x, 33, 3.2, 70, 12), ww = 15;
  return <g opacity={o}>{Array.from({ length: 22 }, (_, k) => { const i = k - 11, x0 = i * ww, side = i < 0 ? -1 : 1, u = Math.max(0, f - br - 9 * random(`fb${k}`)), dy = ((0.35 * u * u) / v.z) * (0.7 + 0.6 * random(`fv${k}`)), rot = (random(`fq${k}`) - 0.5) * 1.5 * u, slide = side * (1 - inn) * 110, X = v.X(x0 + ww / 2 + slide), Y = v.Y(3700 + dy); if (X < -300 || X > W + 300) return null;
    const jag = (e: number, d: number) => 1.6 * (random(`j${e},${d}`) - 0.5), n = 6, top = Array.from({ length: n + 1 }, (_, q): Pt => [-ww / 2 + (q / n) * ww, -h(x0 + (q / n) * ww)]), lay = (a: number, b: number): string => { const L = (d: number): Pt[] => top.map(([x, y], q) => [x + (q === 0 ? jag(i, d) : q === n ? jag(i + 1, d) : 0), y * (d ? 0.6 : 1) + d]); return "M" + [...L(a), ...L(b).reverse()].map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z"; };
    return <g key={k} transform={`translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(4)})`}><path d={lay(0, 6)} fill="#C9BFA2" opacity={0.85} /><path d={lay(6, 14)} fill="#8E9A98" opacity={0.75} /><path d={lay(14, 46)} fill="#5B7482" opacity={0.6} /><path d={"M" + top.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")} fill="none" stroke="#FFF7DF" strokeWidth={0.55} /></g>; })}</g>; };
const Floor: React.FC = () => <Rig world={FLOORW} ease={0.75}><FloorIn /></Rig>;
const FloorIn: React.FC = () => { const v = useSea(FLOORW, 0.75), { f } = v, { c } = cx("floor"), sy = f < 190 ? mix(3646, 3694, ramp(f, 10, c("landing"), (t) => 1 - (1 - t) ** 2)) : mix(3694, 3800, ramp(f, 190, 270)), far = ramp(f, c("nothing"), c("them") + 18), X = v.X(-3300), Y = (d: number) => v.Y(d), sx = v.X(0), grow = ramp(f, c("nothing"), c("halfway") - 2, lin);
  return <><Pic><Water v={v} pal={SLATE} sky={[[-900, "#A9C4CF"], [0, "#DCE6E4"]]} /><Shafts v={v} o={0.5 * far} /><Snow v={v} n={110} o={0.6} />
    <g opacity={1 - ramp(f, 40, 90)}><Wreck v={v} o={1} /></g>
    <Bed v={v} top="#35566A" low="#0D1C28" rim="#86AEBF" back="#1C394A" />
    <Ordinary v={v} />
    {f < 190 ? <Line y={v.Y(3700)} t={ramp(f, c("how"), c("average"))} /> : null}
    {far > 0 ? <g opacity={far} strokeLinecap="round"><Ruler at={{ x: X, y: Y(0), s: v.z }} len={FLOOR} step={1000} parts={2} t={1} down show={blank} /><path d={`M${X} ${Y(0)}V${sx ? Y(3800 * Math.min(1, grow * 2.4)) : 0}`} stroke={AMBER} strokeWidth={12} /><path d={`M${X - 34} ${Y(FLOOR / 2)}H${X + 330}`} stroke={PALE} strokeWidth={6} strokeDasharray="16 13" opacity={ramp(f, c("They") - 4, c("halfway"))} /><path d={`M${X + 30} ${Y(3800)}H${sx - 46}`} stroke={AMBER} strokeWidth={5} strokeDasharray="14 12" /><path d={`M${sx} ${Y(3800) + 44}V${mix(Y(3800) + 44, Y(FLOOR) - 14, grow)}`} stroke={AMBER} strokeWidth={5} strokeDasharray="4 18" opacity={0.9} /></g> : null}
    <Trieste x={sx} y={v.Y(sy)} s={v.z} shade={0.5} />
  </Pic>
    {f < 182 ? <Label x={960} y={by(v.Y(3700) + 110, 780)} size={92} at={c("how") - 8} /> : <><Label x={sx + 60} y={v.Y(3800)} size={84} align="l" at={c("Here") + 22} color={AMBER} /><Label i={1} x={sx + 60} y={Math.min(800, v.Y(FLOOR) - 96)} size={110} align="l" at={c("They") - 6} /></>}
  </>; };

// ---------------------------------------------------------------- 4 hades
const VIOLET: Tone = [[0, "#7683C9"], [250, "#4E55A6"], [1200, "#37367F"], [3000, "#2B2766"], [5600, "#231B55"], [7000, "#1D154A"], [8336, "#171040"], [8900, "#120B34"], [FLOOR, "#090518"]];
const DUSK: Tone = [[-1500, "#8E86C8"], [0, "#F0C9C4"]];
const FISH = 8336, FA = 0.047, CELL = 0.0046;
const HADES: World = {
  shot_glass: { x: 0, y: 5938, z: 34 }, hades_line: { x: 0, y: 6000, z: 34, at: [0.5, 0.74] }, deepest_wreck: { x: 0, y: 6890, z: 14.5, at: [0.5, 0.66] }, deepest_fish: { x: 0, y: FISH, z: 2300, at: [0.46, 0.55] }, fish_face: { x: 0.052, y: FISH + 0.002, z: 5600 },
  fish_protein: { x: FA - 0.012, y: FISH + 0.004, z: 420000 }, fish_limit: { x: 0, y: 8400, z: 22, at: [0.5, 0.56] }, everest_tip: { x: 0, y: 8849, z: 0.085, at: [0.5, 0.79] }, below_everest: { x: 0, y: 8879, z: 15 },
};
/** the ledge comes up in time for the word "warship": it runs a little ahead of the camera, and stands in its true place when the camera is there */
const ledgeY = (v: SeaView) => { const y = v.Y(6890); return mix(Math.min(y, mix(1500, 725, ramp(v.f, 296, 366, (t) => 1 - (1 - t) ** 2))), y, ramp(v.f, 405, 440)); };
const Ledge: React.FC<{ v: SeaView }> = ({ v }) => { const id = useUid(), s = v.z, y = ledgeY(v); if (s > 300 || y < -1200 || y > H + 1200) return null; const top = Array.from({ length: 60 }, (_, i): Pt => [-53 + i * 2.6, -0.4 + rough(i * 2.6, 61, 1.5, 22, 14)]), low = Array.from({ length: 60 }, (_, i): Pt => [-53 + i * 2.6, 5 + 0.5 * i + 0.006 * i * i + rough(i * 2.6, 63, 7, 26, 14)]);
  const d = "M" + [...top, ...[...low].reverse()].map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(2)}`).join("L") + "Z";
  return <Put x={v.X(0)} y={y} s={s}><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A4C96" /><stop offset="0.4" stopColor="#2A2055" /><stop offset="1" stopColor="#0E0820" /></linearGradient><path d={d} fill={`url(#${id})`} /><path d={"M" + top.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(2)}`).join("L")} fill="none" stroke="#B9A9FF" strokeWidth={0.4} />{[4, 9, 15].map((k) => <path key={k} d={"M" + top.slice(k, 60).map(([a, b], i) => `${a.toFixed(1)} ${(b + k * 0.8 + 0.8 * Math.sin(i / 3 + k)).toFixed(2)}`).join("L")} fill="none" stroke="#8C7BD6" strokeWidth={0.25} opacity={0.4} />)}</Put>; };
/** inside the fish: first cells, then one protein */
const Inside: React.FC<{ v: SeaView }> = ({ v }) => {
  const { f, z } = v, id = useUid(), { c } = cx("hades"), l = Math.log10(z), cells = clamp01((l - 4.4) / 0.15), room = clamp01((l - 4.95) / 0.3); if (cells <= 0) return null;
  const ax = v.X(HADES.fish_protein.x), ay = v.Y(HADES.fish_protein.y), k = z / HADES.fish_protein.z, U = 285 * Math.min(k, 1.08), bends = ramp(f, c("Pressure") + 4, c("proteins") + 8), saved = ramp(f, c("chemical") + 8, c("them") + 2), fail = ramp(f, c("stops"), c("enough") + 6), bent = clamp01(bends * (1 - 0.95 * saved) + 0.85 * fail), press = 0.35 + 0.65 * Math.max(bends, fail), shake = 3 * bent * Math.sin(f * 1.9);
  return <g opacity={cells}>
    <defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={960} cy={480} r={1150}><stop offset="0" stopColor="#A6476C" /><stop offset="0.45" stopColor="#64234F" /><stop offset="1" stopColor="#1E0A28" /></radialGradient></defs>
    <rect width={W} height={H} fill="#D98C9E" />
    {room < 1 ? <g>{Array.from({ length: 323 }, (_, n) => { const r = CELL * z, a = (n % 19) - 9 + Math.round((960 - ax) / r), b = Math.floor(n / 19) - 8 + Math.round((540 - ay) / r / 0.86), i = `${a},${b}`, x = ax + (a + (Math.abs(b % 2) ? 0.5 : 0) + 0.24 * (random(`cx${i}`) - 0.5)) * r, y = ay + (b * 0.86 + 0.2 * (random(`cy${i}`) - 0.5)) * r; if (x < -r || x > W + r || y < -r || y > H + r) return null; return <g key={i}><circle cx={x} cy={y} r={r * 0.53} fill={blend("#F6C9CC", "#E39BB0", random(`cc${i}`))} stroke="#B9607F" strokeWidth={Math.min(9, r * 0.03)} /><circle cx={x + r * 0.09} cy={y - r * 0.05} r={r * 0.17} fill="#A24A78" opacity={0.75} /></g>; })}</g> : null}
    {room > 0 ? <g opacity={room}><rect width={W} height={H} fill={`url(#${id})`} />
      {Array.from({ length: 80 }, (_, i) => { const q = 0.5 + 2.6 * random(`wr${i}`), a = random(`wa${i}`) * TAU + f / 260 * (i % 2 ? 1 : -1), R = (1.1 + q) * U * (1 - 0.12 * press); return <circle key={i} cx={ax + Math.cos(a) * R * 1.25 + 5 * Math.sin(f / 5 + i)} cy={ay + Math.sin(a) * R + 5 * Math.cos(f / 6 + i)} r={(9 + 8 * random(`wq${i}`)) * Math.min(1.5, k)} fill="#7FB8F0" opacity={0.42} />; })}
      {/* pressure from all sides */}
      <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU + 0.31, d = 1.75 * 285 * Math.min(k, 1.3) + 40 * Math.sin(f / 6) * press - 90 * press; return Math.sin(a) > 0.9 ? null : <g key={i} transform={`translate(${ax + Math.cos(a) * d * 1.2} ${ay + Math.sin(a) * d * 0.92}) rotate(${(a * 180) / Math.PI + 180})`} opacity={0.25 + 0.7 * press}><path d="M-46 -30L0 0L-46 30M-86 -30L-40 0L-86 30" strokeWidth={14} /></g>; })}</g>
      <Glowing x={ax} y={ay} r={U * 1.5} bent={bent} />
      <Put x={ax + shake} y={ay} s={U}><Protein f={f} bent={bent} /></Put>
      {Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU + f / 210, t = ramp(f, c("chemical") - 6 + i * 1.6, c("chemical") + 26 + i * 1.6), off = ramp(f, c("stops") + (i % 7) * 3, c("enough") + 14 + (i % 5) * 4), R = (mix(3.4, 1.16 + 0.12 * (i % 2), t) + 1.5 * off * (i % 3 ? 1 : 0.35)) * U; return t <= 0 ? null : <Put key={i} x={ax + Math.cos(a) * R * 1.06} y={ay + Math.sin(a) * R * 0.98} s={27 * Math.min(1.4, k ** 0.6)} r={i * 53 + f * 1.4} o={Math.min(1, t * 2) * (1 - 0.35 * off)}><Helper /></Put>; })}
    </g> : null}
  </g>; };
const Glowing: React.FC<{ x: number; y: number; r: number; bent: number }> = ({ x, y, r, bent }) => <Glow x={x} y={y} r={r} c={blend("#FFD9A0", "#FF5468", bent)} o={0.5} />;
const Hades: React.FC = () => <Rig world={HADES} ease={0.95}><HadesIn /></Rig>;
const HadesIn: React.FC = () => {
  const v = useSea(HADES, 0.95), { f, z } = v, { c } = cx("hades"), gap = keys(f, [[0, 36], [76, 33], [180, 20], [256, 21], [340, 62], [444, 62], [1010, 62], [1044, 34], [1310, 34], [1330, 66]])[0], wallO = f < 710 ? 1 : ramp(f, 1044, 1070) * clamp01((z - 5) / 8);
  const micro = clamp01((Math.log10(z) - 4.4) / 0.15), world = f > 1010, wx = f < 1214 ? 0 : mix(mix(0, 900, ramp(f, 1310, 1340)), 31, ramp(f, 1450, 1466)), drop = ramp(f, 1175, 1214), wy = keys(f, [[1044, 8376], [1214, 8393], [1420, 8849], [1455, 8849], [1536, 8893]])[0];
  const [sx, sy, ss] = f >= 1044 && f < 1214 ? [960, mix(mix(-160, 300, ramp(f, 1072, 1140, (t) => 1 - (1 - t) ** 2)), v.Y(wy), drop), 22] : world ? [v.X(wx), v.Y(f < 1214 ? wy : f < 1455 ? wy : mix(8849, 8893, ramp(f, 1455, 1540, lin))), z] : keys(f, [[0, 1000, 540, 34], [256, 985, 560, 34], [340, 520, 250, 17], [444, 420, 590, 15], [510, 1500, 60, 60], [570, 1745, 170, 330], [639, 1760, 170, 335], [730, 2500, 60, 460]]);
  const fishIn = ramp(f, c("we") - 14, c("fish") - 4), fx = (f < 639 ? 883 : v.X(0)) - (1 - fishIn) * 1300, fy = f < 639 ? 594 : v.Y(FISH), fs = f < 639 ? 23 : z / 100, limY = v.Y(8400), tipY = v.Y(8849), hang = ramp(f, c("If"), c("its") + 6, (t) => t * t * (3 - 2 * t)), dark = f > 1044 && f < 1270;
  return <><Pic>
    <Water v={v} pal={VIOLET} sky={DUSK} crest="#F3E4FF" />
    <Shafts v={v} o={0.5 * clamp01((0.4 - z) / 0.3)} color="#E9D9FF" />
    {f < 710 || world ? <Glow x={960} y={500} r={900} ry={700} c="#5A48B8" o={0.5 * clamp01((z - 1) / 8)} /> : null}
    <Snow v={v} n={micro > 0.9 ? 0 : 110} o={0.6} color="#D9CDFB" />
    <Bed v={v} top="#4A3E86" low="#130C2A" rim="#A596EC" back="#2B2260" o={clamp01((1.4 - z) / 1)} />
    <Walls v={v} gap={gap} o={wallO} />
    {f > 240 && f < 530 ? <><Ledge v={v} /><Glow x={v.X(-4)} y={ledgeY(v) - 10 * z} r={62 * z} ry={26 * z} c="#A8A4FF" o={0.4 * clamp01((60 - z) / 30)} /><Wreck2 v={v} /></> : null}
    {f < 256 ? <Line y={v.Y(6000)} t={ramp(f, 14, 40)} /> : null}
    <Everest v={v} x={0} tip={8849} dir={-1} t={f > 1310 ? hang : 0} o={0.93} />
    {dark && limY < H ? <g opacity={ramp(f, 1090, 1120) * (1 - ramp(f, 1225, 1260))}><LimitTint y={limY} /></g> : null}
    <Line y={limY} t={f > 1060 && f < 1236 ? ramp(f, 1090, 1118) * (z > 1 ? 1 : 0) : 0} color="#FF8A7A" />
    {f > 1214 ? <Line y={tipY} t={ramp(f, 1300, 1330)} /> : null}
    {micro < 1 && !(f > 350 && f < 444 && ss < 1) ? <Trieste x={sx} y={sy} s={ss} shade={0.8} r={world ? 0 : 0.8 * Math.sin(f / 33)} /> : null}
    {f > 490 && f < 1110 && micro < 1 && (z > 60 || f < 639) ? <><Glow x={fx} y={fy} r={fs * 26} ry={fs * 17} c="#FFE3B0" o={0.4 * fishIn} /><Put x={fx} y={fy} s={fs} r={-3 + 2 * Math.sin(f / 26)}><Snailfish swim={f * 1.3} /></Put></> : null}
    {f > 1085 && f < 1270 ? [0, 1, 2, 3, 4].map((i) => { const t0 = 1088 + i * 9, u = (f - t0) / 62, k = ramp(u, 0, 1, lin), back = ramp(u, 0.85, 1.25), x = 1270 + i * 118 + 26 * Math.sin(u * 2 + i), y = Math.min(limY, 640) - 70 - 28 * (i % 2) - 230 * (1 - k) ** 1.6 - 150 * Math.max(0, u - 1.15) * 0.8; return u < 0 || z < 3 || z > 4000 ? null : <Put key={i} x={x} y={y} s={3.9} r={mix(48, -38, back)} flip={i % 2 === 1} o={Math.min(1, u * 5) * clamp01((z - 3) / 8)}><Snailfish swim={f * 1.6 + i * 20} detail={false} /></Put>; }) : null}
    <Inside v={v} />
    <Snow v={v} n={micro > 0.5 ? 0 : 22} o={0.35} seed="hf" size={1.8} color="#D9CDFB" />
  </Pic>
    {f < 256 ? <Label x={400} y={by(v.Y(6000) - 95, 700)} size={130} at={14} color={AMBER} /> : null}
    {f >= 256 && f < 444 ? <Label x={1490} y={by(v.Y(6890) - 440, 330) < 60 ? 330 : by(v.Y(6890) - 440, 290)} size={150} at={266} color={AMBER} /> : null}
    {f >= 444 && f < 639 ? <Label x={430} y={210} size={150} at={454} color={AMBER} /> : null}
    {f >= 1044 && f < 1214 ? <><Label x={390} y={by(limY - 92, 560)} size={140} at={1070} color="#FFC2B6" /><Label i={1} x={960} y={by(limY + 105, 780)} size={104} at={c("scientists")} /></> : null}
    {f >= 1214 && f < 1455 ? <><Label x={1430} y={765} size={104} at={1222} color={AMBER} /><Label i={1} x={1430} y={655} size={84} at={c("Mount") - 4} /></> : null}
  </>;
};
const Wreck2: React.FC<{ v: SeaView }> = ({ v }) => { const id = useUid(), { c } = cx("hades"); return v.z > 200 ? null : <Put x={v.X(2)} y={ledgeY(v) - 0.4 * v.z} s={v.z} o={0.92 * ramp(v.f, c("lies") - 10, c("shipwreck"))}><Warship id={id} /></Put>; };
const LimitTint: React.FC<{ y: number }> = ({ y }) => { const id = useUid(), h = Math.max(1, H - y); return <><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8405A" stopOpacity={0.34} /><stop offset="1" stopColor="#30081E" stopOpacity={0.5} /></linearGradient><rect y={y} width={W} height={h} fill={`url(#${id})`} /></>; };

// ---------------------------------------------------------------- 5 creature
const CREATURE: World = { ball_window: { x: 0, y: FLOOR, z: 1000 }, flat_shape: { x: 0, y: FLOOR, z: 2050 }, fish_limit: { x: 0, y: 8400, z: 0.2, at: [0.5, 0.37] } };
const QM: Pt[] = [...Array.from({ length: 58 }, (_, i): Pt => { const a = ((-200 + (i / 57) * 262) * Math.PI) / 180; return [95 * Math.cos(a), -130 + 92 * Math.sin(a)]; }), ...Array.from({ length: 22 }, (_, i): Pt => { const u = i / 21; return [mix(44, 0, Math.min(1, u * 1.7)), mix(-48, 60, u)]; }), ...Array.from({ length: 16 }, (_, i): Pt => [13 * Math.cos(i * 2.4) * Math.sqrt(i / 16), 122 + 13 * Math.sin(i * 2.4) * Math.sqrt(i / 16)])];
const Mud: React.FC<{ v: SeaView; k: number }> = ({ v, k }) => { const id = useUid(), { f, z } = v, { c } = cx("creature"), x0 = v.X(0), y0 = v.Y(FLOOR), hz = y0 - 0.21 * z - 90, s = z / 100, seen = f < 226 ? ramp(f, c("saw") - 26, c("something") + 4) : 1, dust = ramp(f, c("We'll") - 4, c("know") + 6, lin);
  return <g>
    <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={hz} x2="0" y2={H}><stop offset="0" stopColor="#3A3A36" /><stop offset="0.22" stopColor="#8A7E66" /><stop offset="0.55" stopColor="#D2C3A0" /><stop offset="1" stopColor="#A8977A" /></linearGradient><linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B0F16" /><stop offset="1" stopColor="#3A3A36" /></linearGradient></defs>
    <rect width={W} height={Math.max(0, hz + 2)} fill={`url(#${id}h)`} /><rect y={hz} width={W} height={H - hz + 5} fill={`url(#${id})`} />
    {Array.from({ length: 120 }, (_, i) => { const d = random(`md${i}`) ** 1.4, p = 0.25 + 1.5 * d, x = x0 + (random(`mx${i}`) - 0.5) * 1.9 * z * p, y = hz + 24 + (0.02 + 0.55 * d) * z, r = (2 + 11 * random(`mr${i}`)) * p * (z / 1500); return y > H + 20 ? null : <ellipse key={i} cx={x} cy={y} rx={r * 2.3} ry={r * 0.75} fill={i % 3 ? "#8F7F62" : "#EDE1C4"} opacity={0.42} />; })}
    <Glow x={x0} y={y0 + 40} r={0.42 * z} ry={0.2 * z} c="#FFF1C9" o={0.75} />
    <g opacity={mix(0.12, 1, seen) * (1 - 0.72 * dust)}><Put x={x0} y={y0} s={s}><Shape k={k} f={f} /></Put></g>
    <Glow x={x0 - 300 + 80 * Math.sin(f / 40)} y={y0 - 60} r={700} ry={300} c="#D9CCAE" o={0.45 * (1 - 0.7 * seen)} /><Glow x={x0 + 420} y={y0 + 90} r={620} ry={230} c="#D9CCAE" o={0.32} />
    {dust > 0 ? <g>{QM.map(([qx, qy], i) => { const t = clamp01(dust * 1.9 - 0.5 * random(`q${i}`)), t2 = t * t * (3 - 2 * t), a = (random(`qa${i}`) - 0.5) * 28 * s, b = -2 * s + (random(`qb${i}`) - 0.5) * 6 * s; return <circle key={i} cx={x0 + mix(a, qx * 1.45, t2) + 5 * Math.sin(f / 9 + i)} cy={y0 - 60 + mix(b + 60, qy * 1.45, t2) + 5 * Math.cos(f / 10 + i)} r={7 + 8 * random(`qr${i}`)} fill={i % 4 ? "#6E4A36" : "#A85A68"} opacity={0.92 * Math.min(1, t * 4)} />; })}</g> : null}
  </g>; };
const Port: React.FC<{ R: number; o: number }> = ({ R, o }) => { const id = useUid(), x = 960, y = 490; if (o <= 0 || R > 1500) return null; const ring = (r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return <g opacity={o} fillRule="evenodd"><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={1300}><stop offset={(R / 1300).toFixed(3)} stopColor="#6C5B45" /><stop offset={Math.min(0.99, R / 1300 + 0.16).toFixed(3)} stopColor="#3A322B" /><stop offset="1" stopColor="#14110F" /></radialGradient><linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E9C78C" /><stop offset="0.4" stopColor="#7A6248" /><stop offset="1" stopColor="#2A221C" /></linearGradient></defs>
    <path d={`M-10 -10H${W + 10}V${H + 10}H-10Z${ring(R + 96)}`} fill={`url(#${id})`} /><path d={ring(R + 100) + ring(R + 40)} fill={`url(#${id}r)`} /><path d={ring(R + 42) + ring(R)} fill="#1E1712" /><circle cx={x} cy={y} r={R + 40} fill="none" stroke="#F3D9A6" strokeWidth={4} opacity={0.7} /><circle cx={x} cy={y} r={R} fill="none" stroke="#050404" strokeWidth={14} opacity={0.7} />
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU + 0.2, r = R + 70; return <g key={i}><circle cx={x + r * Math.cos(a)} cy={y + r * Math.sin(a)} r={15} fill="#241C16" /><circle cx={x + r * Math.cos(a) - 2} cy={y + r * Math.sin(a) - 2} r={11} fill="#C9AA78" /></g>; })}
    <path d={`M${x - R * 0.82} ${y - R * 0.3}A${R * 0.88} ${R * 0.88} 0 0 1 ${x - R * 0.2} ${y - R * 0.85}`} fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.16} /></g>; };
const Creature: React.FC = () => <Rig world={CREATURE} ease={0.9}><CreatureIn /></Rig>;
const CreatureIn: React.FC = () => {
  const v = useSea(CREATURE, 0.9), { f, z } = v, { c, e } = cx("creature"), out = ramp(f, 218, 244), again = ramp(f, 398, 424), open = out * (1 - again), R = 400 * (Math.max(1000, Math.min(2100, z)) / 1000) ** 0.42 * (1 + 2.2 * open), mudO = clamp01((Math.log10(z) - 2.3) / 0.35), limY = v.Y(8400), fy = v.Y(FLOOR), k = f < 300 ? 0 : ramp(f, c("sea") - 6, e("cucumber")), rul = ramp(f, c("about"), c("ruler") + 4), s = z / 100, climb = ramp(f, 246, c("limit") + 4);
  return <><Pic>
    {mudO < 1 ? <><Water v={v} pal={VIOLET} /><Glow x={960} y={fy - 60} r={700} ry={420} c="#6A5AA8" o={0.35} /><Snow v={v} n={90} o={0.55} color="#D9CDFB" /><Bed v={v} top="#51458C" low="#1A1234" rim="#B5A7F2" back="#2B2260" /><LimitTint y={Math.max(-10, limY)} /><Line y={limY} t={ramp(f, 262, c("limit") + 8)} color="#FF8A7A" />
      {z < 2 ? <g strokeLinecap="round" opacity={clamp01((2 - z) / 1.4)}><path d={`M960 ${fy - 40}V${mix(fy - 40, limY + 26, climb)}`} stroke={AMBER} strokeWidth={7} strokeDasharray="4 20" /><path d={`M934 ${mix(fy - 40, limY + 26, climb) + 28}l26 -28l26 28`} fill="none" stroke={AMBER} strokeWidth={8} strokeLinejoin="round" />{[0, 1, 2, 3, 4, 5].map((i) => <Put key={i} x={430 + i * 212 + 24 * Math.sin(f / 22 + i)} y={limY - 262 + 34 * Math.sin(i * 2.3)} s={4.6} r={6 * Math.sin(f / 17 + i)} flip={i % 2 === 0}><Snailfish swim={f * 1.5 + i * 17} detail={false} /></Put>)}</g> : null}
      <Trieste x={v.X(1.6)} y={v.Y(FLOOR - 1.1)} s={z} shade={0.7} /></> : null}
    <g opacity={mudO}><Mud v={v} k={k} />
      {rul > 0 && f < 240 ? <g transform={`translate(${v.X(0)} ${fy + 7.6 * s})`} opacity={1 - ramp(f, 222, 236)}><rect x={-15 * s - 14} y={-4} width={(30 * s + 28) * rul} height={62} rx={8} fill="#F2C56B" stroke="#6A4A1C" strokeWidth={5} />{Array.from({ length: 31 }, (_, i) => i / 30 > rul ? null : <path key={i} d={`M${(i - 15) * s} 0v${i % 5 ? 20 : 38}`} stroke="#4A3212" strokeWidth={i % 5 ? 3.5 : 6} />)}</g> : null}
      <Snow v={v} n={70} o={0.55} color="#FFF3D6" rise={-0.3} seed="mu" /></g>
    <Port R={R} o={1 - ramp(open, 0.75, 1)} />
  </Pic>
    {f < 226 ? <Label x={960} y={Math.min(770, fy + 7.6 * s + 128)} size={128} at={c("about")} /> : null}
    {f >= 226 && f < 346 ? <Label x={960} y={by(limY - 105, 700) < 120 ? 270 : by(limY - 105, 285)} size={104} color="#FFD0C6" at={c("remember")} /> : null}
  </>;
};

// ---------------------------------------------------------------- 6 scale: the whole ocean
const OCEAN: Tone = [[0, "#7FD6E4"], [180, "#3FB0D4"], [900, "#1D78B4"], [2600, "#165694"], [5000, "#123F76"], [8000, "#0D2B58"], [10300, "#0A2045"], [FLOOR, "#0A1C3C"]];
const SKY: Tone = [[-16000, "#1B4C92"], [-10900, "#3F86C8"], [-5000, "#84BCE2"], [-1200, "#C3E1F0"], [0, "#F6EBD2"]];
const TX = -190, EX = 7000, BURJ = 828, PLANE = -10916;
const SCALE: World = {
  sea_floor: { x: 0, y: FLOOR - 3.6, z: 60, at: [0.5, 0.6] }, whole_ocean: { x: 0, y: 5640, z: 0.0775 }, first_tower: { x: -10, y: 10492, z: 0.95 }, tower_stack: { x: 1500, y: 5640, z: 0.0775 }, everest_peak: { x: 4700, y: 4700, z: 0.085 },
  airliner: { x: 0, y: PLANE, z: 11 }, mirror_view: { x: 0, y: 0, z: 0.0365 }, steel_ball: { x: 0, y: FLOOR - 1.1, z: 270, at: [0.31, 0.55] },
};
const Tower: React.FC<{ v: SeaView; i: number; t: number; o: number }> = ({ v, i, t, o }) => { const h = BURJ * v.z, y = v.Y(FLOOR - i * BURJ), id = useUid(); if (t <= 0 || y < -50 || y - h > H + 50) return null; const up = i ? 1 : t, drop = i ? (1 - t) * -170 : 0;
  return <g transform={`translate(${v.X(TX).toFixed(1)} ${(y + drop).toFixed(1)})`} opacity={o * (i ? Math.min(1, t * 1.6) : 1)}><clipPath id={id}><rect x={-h} y={-h * 1.02 * up} width={2 * h} height={h * 1.02 * up + 6} /></clipPath><g clipPath={`url(#${id})`} style={{ filter: "brightness(1.22)" }}><Burj H={h} />{h > 300 ? Array.from({ length: 60 }, (_, k) => <rect key={k} x={(random(`bx${k}`) - 0.5) * h * 0.2 * (1 - 0.62 * random(`by${k}`))} y={-h * 0.72 * random(`by${k}`) - 8} width={5} height={8} fill="#FFDf94" />) : null}</g>{up < 1 ? <path d={`M${-h * 0.16} ${-h * up}H${h * 0.16}`} stroke={AMBER} strokeWidth={6} strokeLinecap="round" /> : null}</g>; };
/** ship on the floor, twenty minutes */
const Dial: React.FC<{ v: SeaView }> = ({ v }) => { const f = v.f, o = ramp(f, 172, 190) * (1 - ramp(f, 226, 240)), t = ramp(f, 150, 222, lin); if (o <= 0) return null; const x = 1500, y = 250, r = 132, a = t * (TAU / 3), p = (q: number, R: number) => `${x + R * Math.sin(q)} ${y - R * Math.cos(q)}`;
  return <g opacity={o}><circle cx={x} cy={y} r={r + 14} fill="#0B1E3E" stroke={PALE} strokeWidth={8} /><path d={`M${x} ${y}L${p(0, r - 6)}A${r - 6} ${r - 6} 0 0 1 ${p(a, r - 6)}Z`} fill={AMBER} opacity={0.9} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${p((i / 12) * TAU, r - 4)}L${p((i / 12) * TAU, r - 24)}`} stroke={PALE} strokeWidth={6} strokeLinecap="round" />)}<path d={`M${x} ${y}L${p(a, r - 22)}`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" /><circle cx={x} cy={y} r={11} fill="#FFFFFF" /></g>; };
const Magnify: React.FC<{ v: SeaView }> = ({ v }) => { const { c } = cx("scale"), f = v.f, id = useUid(), t = springAt(f, c("On every patch") - 2, 15, 120); if (t <= 0) return null; const x = 1385, y = 505, R = 268 * t, q0 = x - 118, bx = v.X(0.66), by0 = v.Y(FLOOR - 1.1 - 0.66), Q = 92, land = ramp(f, c("more") - 6, c("ton") - 2, (q) => q * q), thud = hit(f, c("ton") - 2, 7), wy = mix(-420, y - 26, land) + 5 * thud * Math.sin(f * 2);
  const nail = ramp(f, c("size"), c("fingernail") - 2);
  return <g><defs><clipPath id={`${id}c`}><circle cx={x} cy={y} r={R} /></clipPath><linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E4EBEF" /><stop offset="0.5" stopColor="#A9B7C1" /><stop offset="1" stopColor="#5F707E" /></linearGradient><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE3CF" /><stop offset="1" stopColor="#D79C7C" /></linearGradient></defs>
    <path d={`M${bx} ${by0}L${x - R * 0.72} ${y - R * 0.7}M${bx} ${by0}L${x - R * 0.72} ${y + R * 0.7}`} stroke={AMBER} strokeWidth={5} opacity={0.85} /><rect x={bx - 9} y={by0 - 9} width={18} height={18} fill="none" stroke={AMBER} strokeWidth={5} />
    <g clipPath={`url(#${id}c)`}><rect x={x - 300} y={y - 300} width={600} height={600} fill={`url(#${id}s)`} />{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${x - 300} ${y - 280 + i * 37}h600`} stroke={i % 2 ? "#FFFFFF" : "#51616D"} strokeWidth={2} opacity={0.22} />)}
      <path d={`M${q0 - Q} ${y - 26}H${q0 + Q}L${q0 + Q + 12} ${y + 118}H${q0 - Q - 12}Z`} fill={AMBER} opacity={0.5 + 0.35 * land} stroke="#7A4A08" strokeWidth={6} strokeLinejoin="round" />
      {thud > 0.03 ? <ellipse cx={q0} cy={y + 46} rx={Q + 260 * (1 - thud)} ry={(Q + 260 * (1 - thud)) * 0.5} fill="none" stroke="#FFFFFF" strokeWidth={12 * thud} /> : null}
      <g opacity={nail} transform={`translate(${x - 72 + 260 * (1 - nail)} ${y + 46}) rotate(-90) scale(1.12)`}><path d="M-88 330V160Q-92 98 0 92Q92 98 88 160V330Z" fill={`url(#${id}f)`} stroke="#9A5F44" strokeWidth={5} /><path d="M-62 200V140Q-60 106 0 104Q60 106 62 140V200Q0 226 -62 200Z" fill="#FFF1EA" stroke="#C98A72" strokeWidth={4} /></g>
    </g>
    <circle cx={x} cy={y} r={R} fill="none" stroke="#0E1318" strokeWidth={26} opacity={0.6} /><circle cx={x} cy={y} r={R} fill="none" stroke={PALE} strokeWidth={13} />
    {land > 0 ? <g><path d={`M${q0 - Q} ${wy}H${q0 + Q}L${q0 + 60} ${wy - 62}H${q0 - 60}Z`} fill="#38434E" stroke="#B9C6D0" strokeWidth={4} strokeLinejoin="round" /><Put x={q0} y={wy - 56} s={180}><Weight id={`${id}w`} /></Put></g> : null}
  </g>; };
const ScaleAct: React.FC = () => <Rig world={SCALE} ease={0.95}><ScaleIn /></Rig>;
const CLOUDS = Array.from({ length: 16 }, (_, i) => ({ x: (random(`kx${i}`) - 0.5) * 46000, y: -1500 - 5200 * random(`ky${i}`), s: 7 + 9 * random(`ks${i}`) }));
const ScaleIn: React.FC = () => {
  const v = useSea(SCALE, 0.95), { f, z } = v, { c, e } = cx("scale"), sx = v.X(0), sy = v.Y(FLOOR - 1.1), top = v.Y(0), one = c("another"), late = ramp(f, 800, 830), show = 1 - late;
  const times = [0, one - 2, c("And another") + 2, ...Array.from({ length: 10 }, (_, i) => c("You'd") + 1 + (i / 9) * (e("thirteen") - 8 - c("You'd")))];
  const ping = f < 118 ? ramp(f, c("call"), e("surface") - 2, lin) : 0, small = f > 745 && f < 1000, py = v.Y(PLANE), px = v.X(0) + (f < 880 ? (855 - f) * 2.6 * clamp01(z / 4) : 0), id = useUid(), near = clamp01((z - 8) / 30), ball = f > 1000;
  return <><Pic>
    <Water v={v} pal={OCEAN} sky={SKY} crest="#FFFFFF" />
    {top > 0 ? <g fill="#FFFFFF" opacity={0.75 * clamp01((3 - z) / 2)}>{CLOUDS.map((q, i) => { const x = v.X(q.x) + f * 0.2, y = v.Y(q.y), s = q.s * Math.max(z, 0.028); return x < -2400 || x > W + 2400 || y < -900 || y > H + 900 || s > 30 ? null : <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}><ellipse rx={110} ry={16} /><ellipse cx={-34} cy={-10} rx={44} ry={19} /><ellipse cx={26} cy={-16} rx={54} ry={26} /></g>; })}</g> : null}
    {v.y < -900 && z > 0.25 ? <g fill="#FFFFFF" opacity={clamp01((z - 0.25) / 0.6)}>{Array.from({ length: 9 }, (_, i) => { const k = 0.5 + 0.9 * random(`ck${i}`), y = (((random(`cy${i}`) * 1900 - v.sy * 0.22 * k) % 1900) + 1900) % 1900 - 400, x = random(`cx${i}`) * 2100 - 90 + f * 0.7 * k - 560; return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(2.1 * k).toFixed(3)} ${(1.5 * k).toFixed(3)})`} opacity={0.2 + 0.26 * k}><ellipse rx={170} ry={11} /><ellipse cx={-70} cy={-10} rx={90} ry={12} /><ellipse cx={60} cy={-14} rx={110} ry={16} /><ellipse cx={120} cy={8} rx={120} ry={7} /></g>; })}</g> : null}
    <Shafts v={v} o={0.6 * clamp01((1 - z) / 0.7)} />
    <Glow x={sx} y={sy - 40} r={900} ry={560} c="#3C78B8" o={0.55 * near} />
    <Snow v={v} n={90} o={0.55 * (v.y < 0 ? 0 : 1)} />
    <Bed v={v} top="#4F7FA0" low="#122B48" rim="#BFE0EE" back="#235080" />
    {near > 0 ? <Glow x={sx - 2 * z} y={v.Y(FLOOR) + 0.8 * z} r={13 * z} ry={2.6 * z} c="#FFE9B8" o={0.5 * near} /> : null}
    {/* the call for help */}
    {ping > 0 ? <g fill="none" stroke="#FFE08A">{[0, 0.045, 0.09, 0.135].map((d, i) => { const r = Math.max(0, ping - d * Math.min(1, ping * 3)) * FLOOR * z; return r < 20 || r > 9000 ? null : <circle key={i} cx={sx} cy={sy} r={r} strokeWidth={13 - 2.6 * i} opacity={(0.95 - 0.21 * i) * (1 - ramp(f, 106, 118))} />; })}</g> : null}
    {f < 118 && ping > 0.93 ? <Glow x={sx} y={top} r={330} ry={70} c="#FFF2C0" o={ramp(ping, 0.93, 1)} /> : null}
    {f > c("Start") - 6 && show > 0 ? <><Glow x={v.X(TX)} y={v.Y(FLOOR - BURJ * 0.45)} r={BURJ * 0.75 * z} c="#79B9E4" o={0.5 * clamp01(z / 0.4) * ramp(f, c("Start"), c("tallest"))} /><Glow x={v.X(TX)} y={v.Y(FLOOR / 2)} r={70} ry={Math.min(900, FLOOR * 0.62 * z)} c="#BFE8FF" o={0.7 * ramp(f, 500, 560) * show} />{times.map((t, i) => <Tower key={i} v={v} i={i} o={show} t={i ? springAt(f, t - 5, 16, 190) : ramp(f, c("Start") - 2, c("building") + 4)} />)}</> : null}
    {f > c("still") - 10 && f < 640 ? <g opacity={ramp(f, c("still") - 10, c("still")) * (1 - ramp(f, 612, 636))} stroke={AMBER} strokeWidth={6} fill="none" strokeLinecap="round"><path d={`M${v.X(TX) + 34} ${top + 2}h52M${v.X(TX) + 34} ${v.Y(FLOOR - 13 * BURJ)}h52M${v.X(TX) + 96} ${top + 8}L${v.X(TX) + 170} ${top + 78}`} /></g> : null}
    <g opacity={show}><Everest v={v} x={EX} tip={FLOOR - 8849} dir={1} t={ramp(f, c("Put") + 4, c("there") - 2)} o={0.95} /></g>
    {f > 640 && f < 800 ? <g opacity={ramp(f, c("two") - 12, c("two")) * show} stroke={AMBER} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={`M${v.X(EX)} ${top + 12}V${v.Y(2067) - 10}M${v.X(EX) - 18} ${top + 32}l18 -20l18 20M${v.X(EX) - 18} ${v.Y(2067) - 30}l18 20l18 -20`} /></g> : null}
    <Trieste x={sx} y={sy} s={z} shade={ball ? 0.2 : 0.4} o={f > 640 && f < 860 ? 1 - ramp(f, 640, 660) + ramp(f, 850, 860) : 1} />
    <Dial v={v} />
    {/* the airliner and its trail */}
    {f > 743 && f < 1010 && py > -200 ? <g>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={px} y1="0" x2={px + 1300} y2="0"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></linearGradient>
      <path d={`M${px + Math.max(10, 38 * z)} ${py + 3 * z}H${px + 1300}`} stroke={`url(#${id})`} strokeWidth={Math.max(8, 2.6 * z)} />
      {z > 0.4 ? <Put x={px} y={py} s={z}><Airliner id={`${id}a`} /></Put> : null}
      {z < 2 ? <g opacity={clamp01((2 - z) / 1.4)}><circle cx={px} cy={py} r={30} fill="none" stroke="#FFFFFF" strokeWidth={6} /><Put x={px} y={py} s={0.62}><Airliner id={`${id}b`} /></Put></g> : null}
    </g> : null}
    {/* as far above as below */}
    {small && z < 0.4 && f > 880 ? <g opacity={ramp(f, 905, 925) * (1 - ramp(f, 966, 984))} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={`M${sx} ${top - 10}V${py + 44}M${sx - 20} ${py + 66}l20 -22l20 22`} stroke="#0F3A6A" /><path d={`M${sx} ${top + 12}V${sy - 44}M${sx - 20} ${sy - 66}l20 22l20 -22`} stroke={AMBER} /></g> : null}
    {/* all that water on one ball */}
    {ball && f < 1110 ? <g opacity={ramp(f, 1000, 1025) * (1 - ramp(f, 1088, 1106))} stroke="#BFE6FA" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">{Array.from({ length: 11 }, (_, i) => { const a = (-168 + i * 33.6) * (Math.PI / 180), r = 1.3 * z + 40 + 26 * Math.sin(f / 5), x = sx + r * Math.cos(a), y = sy + r * Math.sin(a) * 1; return a > 0.6 && a < 2.5 ? null : <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 180})`}><path d="M-34 -22L0 0L-34 22M-66 -22L-32 0L-66 22" /></g>; })}</g> : null}
    <Magnify v={v} />
  </Pic>
    {f < 118 ? <Label x={1390} y={330} size={120} at={c("seven") - 16} color="#FFE9AC" /> : null}
    {f >= 118 && f < 225 ? <Label x={930} y={210} size={120} at={c("twenty") - 6} /> : null}
    {f >= 225 && f < 421 ? <Label x={1330} y={300} size={110} at={c("tallest") - 8} /> : null}
    {f >= 421 && f < 609 ? <><Label x={1330} y={500} size={130} at={c("thirteen") - 10} /><Label i={1} x={1330} y={170} size={84} at={c("still") - 6} color={AMBER} /></> : null}
    {f >= 609 && f < 743 ? <Label align="l" x={Math.min(1250, v.X(EX) + 48)} y={(top + v.Y(2067)) / 2 + 4} size={72} at={c("two") - 14} color={AMBER} /> : null}
    {f >= 743 && f < 880 ? <Label x={960} y={by(py + 270, 770)} size={140} at={c("See") - 6} /> : null}
    {f >= 880 && f < 969 ? <><Label x={sx + 330} y={(top + py) / 2} size={104} at={884} edge="#123A66" /><Label i={1} x={sx + 385} y={Math.min(760, (top + sy) / 2)} size={104} at={c("as it") - 2} color={AMBER} /></> : null}
    {f >= 1090 ? <><Label x={1267} y={mix(-420, 479, ramp(f, c("more") - 6, c("ton") - 2, (q) => q * q)) - 182} size={82} at={c("more") - 4} /><Label i={1} x={1385} y={822} size={78} at={c("fingernail") - 10} color={AMBER} /></> : null}
  </>;
};

export const scenes: Record<string, React.FC> = { light: Light, titanic: Titanic, floor: Floor, hades: Hades, creature: Creature, scale: ScaleAct };
/** like rigSpots, with the ease each act really uses */
const spotOf = (scene: string, world: World, ease: number) => (a: string, f: number): Pt | undefined => { if (!world[a]) return undefined; const p = camera(board, scene, world, f, W, H, ease).at(a); return [p.x, p.y]; };
export const spots: Spots = { light: spotOf("light", LIGHT, 0.96), titanic: spotOf("titanic", TITANIC, 0.6), floor: spotOf("floor", FLOORW, 0.75), hades: spotOf("hades", HADES, 0.95), creature: spotOf("creature", CREATURE, 0.9), scale: spotOf("scale", SCALE, 0.95) };
