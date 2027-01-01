import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Boulder } from "../../../templates/remotion/shorts/atoms";
import { Evidence } from "../../../templates/remotion/Evidence";
import { Flash } from "../../../templates/remotion/shorts/crystal";
import real from "../real.json";
import { cue, len } from "./film";
import { AMBER, Arrow, back, camAfter, camTop, Chip, circle3, clamp01, Clip, Cloud, cx, Dim, EDGE, Everest, FALLEN, Fir, FIR, Fire, fmt, H, hit, INK, lerpC, lin, LOGS, LONDON, Man, mix, out3, Pic, Plane, poly, type Pt, ramp, random, Ring, Shot, Sky, springAt, T, THAMES, Trunk, W } from "./kit";

const At: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => <Sequence from={a} layout="none">{children}</Sequence>;
const TAIL = 8; // a picture may run this many frames into the next scene, so its last word is still covered
const big = { edge: EDGE, w: 24 };

// ---------------------------------------------------------------- 1 hook: the star from above
const Hook: React.FC = () => {
  const f = useCurrentFrame(), how = cue("hook", "how"), k = hit(f, how - 2, 9), [mx, my] = camTop(f)([0, 0, 0.1]);
  return <><Clip name="top" /><Pic><Ring pf={f} f={f} k={k} /></Pic><T x={540} y={300} size={160} {...big}>NO CRATER</T>{f > how - 5 ? <T x={mx} y={my - 6} size={330} at={how - 4} color={AMBER} {...big}>?</T> : null}</>;
};

// ---------------------------------------------------------------- 2 forest: Siberia 1908, the front, the size against London
const CM = cue("forest", "forest") + 2, CN = len("forest") - CM;
const dots = Array.from({ length: 620 }, (_, i) => { const x = random(`dx${i}`) * 1120 - 20, y = random(`dy${i}`) * 1940, h = 26 + 22 * random(`dh${i}`); return { x, y, h }; }).sort((a, b) => a.y - b.y);
const dotD = (k: number) => dots.filter((_, i) => i % 3 === k).map(({ x, y, h }) => `M${x.toFixed(0)} ${(y - h).toFixed(0)}l${(h * 0.3).toFixed(1)} ${h.toFixed(1)}h${(-h * 0.6).toFixed(1)}Z`).join("");
const DOTS = [0, 1, 2].map(dotD);
const Compare: React.FC<{ g: number }> = ({ g }) => {
  const K = 12.4, open = ramp(g, -1, 10, out3), LA = cue("forest", "bigger") - CM - 1, l = springAt(g, LA, 17, 170), A: Pt = [540, 486], B: Pt = [540, 1196], P = (p: Pt[], c: Pt) => poly(p.map(([x, y]): Pt => [c[0] + x * K, c[1] + y * K]));
  return <>
    <Pic>
      <rect width={W} height={H} fill="#1C4635" />{DOTS.map((d, i) => <path key={i} d={d} fill={["#245842", "#2C6A4C", "#194031"][i]} />)}
      <defs><clipPath id="cmp"><circle cx={A[0]} cy={A[1]} r={40 + 520 * open} /></clipPath></defs>
      <g clipPath="url(#cmp)"><path d={P(FALLEN, A)} fill="#6B4427" />
        <path d={LOGS.map(([x, y]) => { const r = Math.hypot(x, y), q = 2.1 / r; return `M${(A[0] + x * K).toFixed(1)} ${(A[1] + y * K).toFixed(1)}l${(x * q * K).toFixed(1)} ${(y * q * K).toFixed(1)}`; }).join("")} stroke="#D9B983" strokeWidth={5} strokeLinecap="round" /><path d={P(FALLEN, A)} fill="none" stroke="#F4E3BF" strokeWidth={11} strokeLinejoin="round" /></g>
      <g transform={`translate(0 ${(1 - l) * 900})`}><path d={P(LONDON, [B[0] + 8, B[1] + 14])} fill="#0B2119" opacity={0.55} /><path d={P(LONDON, B)} fill="#C9D3DE" stroke={AMBER} strokeWidth={10} strokeLinejoin="round" /><path d={"M" + THAMES.map(([x, y]) => `${(B[0] + x * K).toFixed(1)} ${(B[1] + y * K).toFixed(1)}`).join("L")} fill="none" stroke="#3E87BE" strokeWidth={17} strokeLinejoin="round" strokeLinecap="round" /></g>
    </Pic>
    <T x={540} y={452} size={132} at={2} {...big}>830 sq mi</T><T x={540} y={560} size={56} at={4} edge={EDGE} w={16}>FLATTENED FOREST</T>
    <T x={540} y={1110} size={118} at={LA + 5} {...big}>607 sq mi</T><T x={540} y={1308} size={76} at={LA + 3} color={AMBER} edge={EDGE} w={18}>LONDON</T>
  </>;
};
const Forest: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("forest"), boom = 72, sh = 16 * hit(f, boom + 27, 9) * (f > boom + 26 ? 1 : 0) + 7 * hit(f, boom, 14);
  return <>
    <Shot a={TAIL} b={CM + 6}>{() => <AbsoluteFill style={{ transform: `translate(${(Math.sin(f * 2.3) * sh).toFixed(1)}px,${(Math.cos(f * 2.9) * sh).toFixed(1)}px) scale(${1 + sh * 0.002})` }}><Clip name="wide" style={{ filter: "contrast(1.12) saturate(1.18)" }} /></AbsoluteFill>}</Shot>
    <Chip x={540} y={330} text="SIBERIA, 1908" at={c("siberia") - 2} out={boom - 4} size={92} bg={INK} />
    <Flash f={f} at={boom} k={0.75} d={5} />
    {f < TAIL ? <At a={-len("hook")}><Hook /></At> : null}
    <Shot a={CM} b={999} enter="zoom" n={6}>{() => <At a={CM}><CompareAt /></At>}</Shot>
  </>;
};
const CompareAt: React.FC = () => <Compare g={useCurrentFrame()} />;

// ---------------------------------------------------------------- 3 return: 1927, the middle, the crater that is not there
const Return: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("return"), IN = c("instead") - 2, g = f - TAIL, P = camAfter(g), yr = Math.round(mix(1908, 1927, ramp(f, c("nineteen") - 2, c("later"), lin)));
  const X = c("expecting") - 3, walk = ramp(f, c("scientists") - 4, c("center"), (t) => t * (1.35 - 0.35 * t)), path = (u: number): Pt => [3.4 * (1 - u) + 1.5 * Math.sin(u * 6.2) * (1 - u), -23.5 * (1 - u)], N = 26;
  const dash = Array.from({ length: N }, (_, i) => i).filter((i) => (i + 1) / N <= walk + 0.001).map((i) => { const a = path(i / N), b = path((i + 0.62) / N), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: Pt = [(-(b[1] - a[1]) / l) * 0.24, ((b[0] - a[0]) / l) * 0.24]; return poly([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]].map(([x, y]) => P([x, y, 0.15]))); }).join("");
  const [px, py] = P([...path(walk), 0.15] as [number, number, number]), pin = springAt(f, c("scientists") - 5, 14, 170), pulse = (f - c("center")) / 14;
  const k = ramp(f, X, c("giant") - 1, out3), R = 10.4, z = (r: number) => -6.4 * k * (1 - (r / R) ** 2) + 0.5 * k * (r / R) ** 6, rings = [10.4, 8.9, 7.2, 5.3, 3.4, 1.4];
  return <>
    <Shot a={TAIL} b={IN}>{() => <>
      <At a={TAIL}><Clip name="after" style={{ filter: "contrast(1.38) saturate(1.3) brightness(0.93)" }} /></At>
      <Pic>
        <defs><linearGradient id="trf" x1="0" y1="0" x2="0" y2="1"><stop offset="0.70" stopColor="#FFF" /><stop offset="0.79" stopColor="#000" /></linearGradient><mask id="trm" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><rect width={W} height={H} fill="url(#trf)" /></mask></defs>
        <path mask="url(#trm)" d={dash} fill={AMBER} stroke={EDGE} strokeWidth={5} paintOrder="stroke" strokeLinejoin="round" />
        {f < X && f > c("scientists") - 6 ? <g>{pulse > 0 ? <path d={circle3(P, 0.6 + 5 * out3(clamp01(pulse)), 0.15)} fill="none" stroke={AMBER} strokeWidth={12} opacity={1 - clamp01(pulse)} /> : null}
          <g transform={`translate(${px} ${py}) scale(${1.25 * pin})`}><path d="M0 0C-12 -26 -34 -42 -34 -72A34 34 0 1 1 34 -72C34 -42 12 -26 0 0Z" fill={AMBER} stroke={EDGE} strokeWidth={8} strokeLinejoin="round" /><circle cy={-72} r={13} fill={EDGE} /></g></g> : null}
        {k > 0 ? <g strokeLinejoin="round" fill="none">
          <defs><clipPath id="rim"><path d={circle3(P, R, z(R))} /></clipPath><radialGradient id="pit" cx="0.5" cy="0.62" r="0.62"><stop offset="0" stopColor="#04090E" /><stop offset="0.6" stopColor="#0C1820" /><stop offset="1" stopColor="#2A2A24" /></radialGradient></defs>
          <path d={circle3(P, R, z(R))} fill="url(#pit)" opacity={0.98 * k} />
          <g clipPath="url(#rim)">{[[EDGE, 13, 0.55], [AMBER, 6, 1]].map(([col, w, o], j) => <g key={j} stroke={col as string} strokeWidth={w as number} opacity={(o as number) * k}>{rings.map((r, i) => <path key={i} d={circle3(P, r, z(r))} strokeWidth={(w as number) * (i ? 1 : 1.7)} />)}{Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return <path key={i} d={poly(rings.map((r) => P([Math.cos(a) * r, Math.sin(a) * r, z(r)])), false)} />; })}</g>)}</g>
          <path d={circle3(P, R, z(R))} stroke={EDGE} strokeWidth={20} opacity={0.6 * k} /><path d={circle3(P, R, z(R))} stroke={AMBER} strokeWidth={12} opacity={k} />
        </g> : null}
      </Pic>
      <T x={540} y={300} size={230} at={c("nineteen") - 4} out={X - 8} {...big}>{yr}</T>
      <Chip x={540} y={330} text="EXPECTED CRATER" at={c("a giant") - 3} size={84} bg={INK} ink={AMBER} />
    </>}</Shot>
    <Shot a={IN} b={999}>{() => <At a={IN}><Clip name="poles" style={{ filter: "contrast(1.1) saturate(1.1)" }} /></At>}</Shot>
    {f < TAIL ? <At a={-CN}><CompareAt /></At> : null}
  </>;
};

// ---------------------------------------------------------------- 4 burst: the fireball, the rock, the height
const Flats: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const n = 16, m = 5, fh = h / (n + 0.8), ww = w / m;
  return <g transform={`translate(${x} ${y - h})`}><rect width={w} height={h} fill="#E2CDA8" /><rect x={w * 0.8} width={w * 0.2} height={h} fill="#B99E78" /><rect x={-8} y={-10} width={w + 16} height={20} fill="#8C7455" /><rect x={w * 0.3} y={-44} width={w * 0.3} height={36} fill="#A78E6B" />
    {Array.from({ length: n * m }, (_, i) => { const a = i % m, b = Math.floor(i / m), lit = random(`fl${i}`); return b === n - 1 && a === 2 ? <rect key={i} x={a * ww + ww * 0.15} y={h - fh * 1.3} width={ww * 0.7} height={fh * 1.3} fill="#4A3524" /> : <g key={i}><rect x={a * ww + ww * 0.18} y={fh * (b + 0.32)} width={ww * 0.64} height={fh * 0.56} rx={2} fill={lit > 0.72 ? "#FFD47A" : lit > 0.35 ? "#4E7FA6" : "#3B6486"} />{a % 2 ? <rect x={a * ww + ww * 0.1} y={fh * (b + 0.78)} width={ww * 0.8} height={fh * 0.16} fill="#8C7455" /> : null}</g>; })}
  </g>;
};
const Rock: React.FC<{ g: number; ap: number; sp: number }> = ({ g, ap, sp }) => {
  const G = 1396, S = 302, m = ramp(g, ap - 26, ap - 12), inn = ramp(g, -2, 13, out3), x = mix(mix(-500, 540, inn), 372, m), y = mix(mix(140, 800, inn), G - S * 0.985, m), s = mix(mix(300, 400, inn), S, m), b = springAt(g, ap - 15, 16, 130), d = ramp(g, ap - 9, ap - 1), fire = 1 - ramp(g, sp - 8, ap - 8), up = ramp(g, ap - 12, ap - 5);
  return <>
    <Pic>
      <Sky id="rs" c={["#2C6DB3", "#6FB0DE", "#BFE0EE", "#F7E6C3"]} /><Cloud x={190 - g * 0.8} y={420} s={1.5} /><Cloud x={930 - g * 0.6} y={350} s={1.1} o={0.65} /><Cloud x={640 - g * 0.7} y={210} s={0.9} o={0.6} />
      {fire > 0.01 ? <g opacity={fire}>{Array.from({ length: 26 }, (_, i) => { const u = (random(`tr${i}`) + g / 22) % 1, q = (random(`ts${i}`) - 0.5) * 1.5, L = s * (0.4 + 2.4 * u); return <circle key={i} cx={x - L * 0.9 + q * s * 0.5} cy={y - L * 0.62 - q * s * 0.75} r={s * (0.46 - 0.32 * u)} fill={lerpC("#FFD27A", "#D9602A", u)} opacity={0.62 * (1 - u)} />; })}</g> : null}
      <g transform={`translate(0 ${(1 - m) * 760})`}><rect x={-20} y={G} width={1120} height={700} fill="#39573A" /><rect x={-20} y={G} width={1120} height={16} fill="#7FA35C" /></g>
      <defs><clipPath id="gr"><rect x={600} y={0} width={480} height={G + 2} /></clipPath></defs>{b > 0.01 ? <g clipPath="url(#gr)"><g transform={`translate(0 ${(1 - b) * 700})`}><Flats x={742} y={G} w={236} h={S * 2} /></g></g> : null}
      <Boulder x={x} y={y} s={s} ry={1} seed="tung3" tone="brown" rot={mix(-24, 0, inn) - 10 * (1 - m)} />
      {d > 0 ? <g strokeDasharray="22 14" stroke="#FFFFFF" strokeWidth={6} opacity={0.95}><path d={`M372 ${G - 2 * S}H${372 + 600 * d}`} /></g> : null}
      <Dim a={[706, G - 4]} b={[706, G - 2 * S]} t={d} c={AMBER} edge={EDGE} w={10} bar={26} />
      <g opacity={up}><Man x={92} y={G + 3} h={21} jacket="#F2F5F8" /><Arrow a={[92, 1500]} b={[92, 1412]} w={20} t={up} c={AMBER} edge={EDGE} /></g>
    </Pic>
    <T x={540} y={640} size={122} at={ap - 7} {...big}>ABOUT 165 FT</T><T x={128} y={1500} size={52} at={ap - 11} align="l" edge={EDGE} w={14}>PERSON</T>
  </>;
};
const HB = cue("burst", "burst") - 3;
const Height: React.FC<{ g: number }> = ({ g }) => {
  const G = 1486, M = 178, Y = (mi: number) => G - mi * M, five = cue("burst", "five") - HB, ev = springAt(g, -2, 17, 150), t = ramp(g, 5, five - 1), pop = springAt(g, 1, 13, 170), bx = 660, ring = (g % 24) / 24;
  return <>
    <Pic>
      <Sky id="hs" c={["#0F3A70", "#2F78BC", "#7DBBE2", "#CDE6EC", "#F6E4C4"]} />
      <Cloud x={840} y={Y(1.6)} s={1.2} o={0.75} /><Cloud x={90} y={Y(3.1)} s={0.9} o={0.5} />
      <g opacity={1 - ring}><circle cx={bx} cy={Y(5)} r={90 + 330 * ring} fill="none" stroke="#FFF4DA" strokeWidth={16 * (1 - ring) + 3} /></g>
      <Everest x={292} y={G + 4} h={5.5 * M * ev} w={0.56} />
      <Dim a={[bx, G]} b={[bx, Y(5) + 70]} t={t} c={AMBER} edge={EDGE} w={13} bar={30} />{[1, 2, 3, 4].map((q) => t * (5 - 0.4) > q ? <path key={q} d={`M${bx - 20} ${Y(q)}h40`} stroke={AMBER} strokeWidth={9} strokeLinecap="round" /> : null)}
      <Fire x={bx} y={Y(5)} r={98 * pop} f={g} id="hf" />
      <Plane x={250 + g * 9} y={Y(7.1)} s={230} />
      <path d={`M-20 ${G}H1100V1930H-20Z`} fill="#1B4031" />{Array.from({ length: 27 }, (_, i) => <g key={i} transform={`translate(${i * 42 - 6} ${G + 20 + 16 * random(`hg${i}`)})`}><Fir h={74 + 30 * random(`hh${i}`)} tone={i} /></g>)}
    </Pic>
    <T x={bx + 30} y={Y(5) - 196} size={132} at={five - 9} {...big}>5 MILES</T><T x={292} y={1396} size={52} at={3} edge={EDGE} w={14}>EVEREST</T>
  </>;
};
const HeightAt: React.FC = () => <Height g={useCurrentFrame()} />;
const RockAt: React.FC<{ from: number }> = ({ from }) => <Rock g={useCurrentFrame()} ap={cue("burst", "apartment") - from} sp={cue("burst", "the size") - from} />;
const Burst: React.FC = () => {
  const { c } = cx("burst"), RA = c("most") - 2;
  return <><Shot a={0} b={RA + 6}>{() => <Clip name="burst" />}</Shot><Shot a={RA} b={HB} enter="fade" n={5}>{() => <At a={RA}><RockAt from={RA} /></At>}</Shot><Shot a={HB} b={999}>{() => <At a={HB}><HeightAt /></At>}</Shot></>;
};

// ---------------------------------------------------------------- 5 why: from above the trunks hold, from the side they fall, and the photo that proves it
const PA = cue("why", "outward") - 4, PH = 34; // the photo: from here in this scene, and this many frames into the next
const Proof: React.FC = () => <Evidence m={real.fallen} label="REAL PHOTO, 1929" note="still flat, 21 years later" from={{ x: 0.6, y: 0.5 }} to={{ x: 0.76, y: 0.5, z: 1.05 }} n={len("why") - PA + PH + 20} />;
const XT = Array.from({ length: 17 }, (_, i) => (i - 8) * 74), UPZ = 170, HT = 836, FAR = 520;
const Why: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("why"), G = 1372, el = c("everywhere") - 3, tr = c("the trunks") - 6, s = mix(mix(1.86, 1.92, ramp(f, 0, 60, lin)) + 0.32 * ramp(f, tr, tr + 16), 1.16, ramp(f, el, el + 12)), hitA = c("the blast") - 3, down = ramp(f, c("straight") - 4, hitA + 4, (t) => t), c0 = el + 12, c1 = c("fell") - 3;
  const Xc = mix(UPZ, FAR, ramp(f, c0, c1, lin)), Rb = f < c0 ? mix(60, Math.hypot(HT, UPZ), ramp(f, el, c0, lin)) : Math.hypot(HT, Xc), when = (x: number) => c0 + ((Math.abs(x) - UPZ) / (FAR - UPZ)) * (c1 - c0), sh = 9 * hit(f, hitA + 2, 7);
  const arc = (R: number, w: number, o: number, key: string | number) => { const a = 0.95, x = R * Math.sin(a), y = R * Math.cos(a); return R < 5 ? null : <g key={key} fill="none" opacity={o}><path d={`M${-x} ${-HT + y}A${R} ${R} 0 0 0 ${x} ${-HT + y}`} stroke={AMBER} strokeWidth={w * 2.1} opacity={0.5} /><path d={`M${-x} ${-HT + y}A${R} ${R} 0 0 0 ${x} ${-HT + y}`} stroke="#FFFFFF" strokeWidth={w} /></g>; };
  return <>
    <Pic>
      <Sky id="ws" c={["#2E78BD", "#79B8E0", "#CBE5EC", "#F9E5BD"]} />
      <Cloud x={200 - f * 0.4} y={560} s={1.1} o={0.55} /><Cloud x={900 - f * 0.4} y={760} s={1.3} o={0.5} />
      <path d={`M-20 ${G - 40}Q160 ${G - 190} 380 ${G - 110}T820 ${G - 150}T1120 ${G - 70}V${G + 40}H-20Z`} fill="#86AEB0" opacity={0.7} />
      <g transform={`translate(${(540 + Math.sin(f * 2.4) * sh).toFixed(1)} ${(G + Math.cos(f * 3.1) * sh).toFixed(1)}) scale(${s.toFixed(4)})`}>
        <path d="M-900 0H900V600H-900Z" fill="#5A3C27" /><path d="M-900 0H900V14H-900Z" fill="#6F8F4A" /><path d="M-900 62Q-450 46 0 66T900 58V600H-900Z" fill="#432B1C" /><path d="M-900 150Q-450 170 0 148T900 160V600H-900Z" fill="#33221A" />
        <defs><clipPath id="air"><rect x={-900} y={-1600} width={1800} height={1602} /></clipPath></defs>
        {f < el + 4 ? <g clipPath="url(#air)">{[0, 1, 2, 3].map((i) => arc(HT - 560 * (1 - down) - i * 58 + (f > hitA + 4 ? (f - hitA - 4) * 14 : 0), 9 - i * 1.6, (0.95 - i * 0.2) * (1 - ramp(f, hitA + 4, hitA + 16)), i))}</g> : null}
        {XT.map((x, i) => { const out = Math.abs(x) > UPZ, t0 = hitA + 1 + Math.abs(x) * 0.012, far = Math.abs(x) > 330, w = when(x), st = far ? ramp(f, w - 2, w + 4) : ramp(f, t0, t0 + 17), u = clamp01((f - w) / 13), an = out ? Math.sign(x) * (83 * u * u - (u >= 1 ? 6 * Math.exp(-(f - w - 13) / 3) * Math.abs(Math.sin((f - w - 13) * 0.9)) : 0)) : 0, h = (226 + 26 * random(`wt${i}`)) * (1 + 0.3 * ramp(f, el, el + 12)), a0 = far ? w : t0;
          return <g key={i} transform={`translate(${x} 4)`}><g transform={`rotate(${an.toFixed(2)})`}><Trunk h={h} w={0.032 + 0.016 * ramp(f, el, el + 12)} />{st < 1 ? <g transform={`scale(${h / 1000})`}>{FIR.map((q, j) => { const v = clamp01(st * 1.8 - (FIR.length - 1 - j) * 0.13); return v >= 1 ? null : <g key={j} opacity={1 - v * v} transform={`translate(0 ${(v * 160).toFixed(1)}) translate(0 ${q.y}) scale(${(1 - 0.35 * v).toFixed(3)} ${(1 - 0.75 * v).toFixed(3)}) translate(0 ${-q.y})`}><path d={q.d} fill={["#2C6B49", "#347552", "#255E45"][i % 3]} /><path d={q.l} fill={["#1B4C36", "#22563D", "#174433"][i % 3]} /></g>; })}</g> : null}</g>
            {f > a0 && f < a0 + 34 ? Array.from({ length: far ? 9 : 15 }, (_, j) => { const q = (f - a0 - j * 0.45) / 1, sd = random(`bx${i},${j}`) - 0.5, y0 = -h * (0.95 - 0.8 * (j / 15)); if (q < 0) return null; const X = sd * 30 + sd * 7.5 * q + (out && far ? Math.sign(x) * 5 * q : 0), Y = Math.min(-2, y0 - 1.5 * q * (0.4 + random(`by${i},${j}`)) + 0.20 * q * q); return <path key={j} transform={`translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(j * 47 + q * 17 * Math.sign(sd)).toFixed(0)})`} d="M-15 0L15 0M-6 0L2 -8M2 0L10 -8M-6 0L2 8M2 0L10 8" stroke={["#2F7550", "#3F8A5C", "#246044"][j % 3]} strokeWidth={5} strokeLinecap="round" fill="none" opacity={1 - ramp(f, a0 + 24, a0 + 34)} />; }) : null}
          </g>; })}
        {f < el + 3 ? [-111, -37, 37, 111].map((x, i) => <Arrow key={i} a={[x, -420 + 8 * Math.sin(f / 4 + i)]} b={[x, -282 + 8 * Math.sin(f / 4 + i)]} w={26} t={ramp(f, c("straight") - 2 + i, c("straight") + 7 + i) * (1 - ramp(f, el - 4, el + 2))} c={AMBER} edge={EDGE} />) : <>
          <g clipPath="url(#air)">{[0, 1, 2].map((i) => arc(Rb - i * 74, 11 - i * 2.4, 0.95 - i * 0.26, `b${i}`))}</g>
          {[-430, -270, 270, 430].map((x, i) => { const l = Math.hypot(x, HT), ux = x / l, uy = HT / l, a = l * 0.36, b = l * 0.62; return <Arrow key={i} a={[ux * a, -HT + uy * a]} b={[ux * b, -HT + uy * b]} w={34} t={ramp(f, el + 9, el + 18)} c={AMBER} edge={EDGE} />; })}
          <Fire x={0} y={-HT} r={86 * springAt(f, el + 2, 14, 170)} f={f} id="wf" /></>}
      </g>
    </Pic>
    <Chip x={540} y={330} text="PUSHED FROM ABOVE" at={c("straight") - 2} out={el - 4} size={74} bg={INK} />
    <Chip x={540} y={200} text="PUSHED FROM THE SIDE" at={c("everywhere") + 9} out={PA - 6} size={66} bg={INK} ink={AMBER} />
    {f >= PA ? <At a={PA}><Proof /></At> : null}
    {f < TAIL ? <At a={HB - len("burst")}><HeightAt /></At> : null}
  </>;
};

// ---------------------------------------------------------------- 6 loop: the star again, then time runs back into the first frame
const Loop: React.FC = () => {
  const f = useCurrentFrame(), { c } = cx("loop"), n = len("loop"), pf = back(f, n), nv = c("never"), v = 830 * ramp(f, PH - 2, c("history") - 1, out3), k = hit(f, nv + 2, 10);
  return <>
    <Clip name="back" />
    <Pic><Ring pf={pf} f={f} k={k} o={clamp01(ramp(f, nv - 6, nv + 2))} /></Pic>
    <T x={540} y={290} size={168} at={PH + 1} out={nv - 5} {...big}>{`${fmt(v)} SQ MI`}</T><T x={540} y={420} size={74} at={PH + 4} out={nv - 5} color={AMBER} edge={EDGE} w={18}>FLATTENED</T>
    <T x={540} y={300} size={120} at={nv + 1} out={n - 26} {...big}>CRATER: NONE</T>
    <T x={540} y={300} size={160} at={n - 18} {...big}>NO CRATER</T>
    {f < PH ? <At a={PA - len("why")}><Proof /></At> : null}
  </>;
};

export const scenes: Record<string, React.FC> = { hook: Hook, forest: Forest, return: Return, burst: Burst, why: Why, loop: Loop };
