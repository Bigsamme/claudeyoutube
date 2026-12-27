import React, { useMemo } from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { cue, cueEnd, len } from "./film";
import { Arrow, Clip, Dim, LG, Man, POSE, Pic, Shot, Steam, Sun, T, TAU, clamp01, hit, jag, mix, out3, poly, ramp, random, springAt, wave, type Pt } from "./kit";
import { MapView, NARROW, Strait, ll, proj } from "./Maps";

const S = "doubt", c = (p: string, n = 0) => cue(S, p, n), e = (p: string, n = 0) => cueEnd(S, p, n);
const SIC = c("but near"), CRAZY = c("and here's"), STILL = c("the mediterranean still"), ONLY = c("so the only"), JUST = c("just fourteen"), LOOP = len(S) - 36;

const Clock: React.FC<{ x: number; y: number; r: number; a: number; col: string; sweep: number }> = ({ x, y, r, a, col, sweep }) => {
  const s = Math.min(0.9999, sweep), ex = Math.sin(s * TAU) * r * 0.74, ey = -Math.cos(s * TAU) * r * 0.74;
  return (
    <g transform={`translate(${x} ${y})`}><circle cx={8} cy={14} r={r + 12} fill="#0E3A5C" opacity={0.25} /><rect x={-22} y={-r - 58} width={44} height={50} rx={8} fill={col} stroke="#0E2A44" strokeWidth={6} /><circle r={r + 8} fill={col} stroke="#0E2A44" strokeWidth={7} /><circle r={r * 0.86} fill="#FFFDF4" stroke="#0E2A44" strokeWidth={5} />
      {s > 0.004 ? <path d={`M0 0V${-r * 0.74}A${r * 0.74} ${r * 0.74} 0 ${s > 0.5 ? 1 : 0} 1 ${ex} ${ey}Z`} fill={col} opacity={0.35} /> : null}
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-5} y={-r * 0.8} width={10} height={i % 3 ? 16 : 30} fill="#0E2A44" transform={`rotate(${i * 30})`} />)}
      <path d={`M0 ${r * 0.14}V${-r * 0.66}`} stroke="#0E2A44" strokeWidth={13} strokeLinecap="round" transform={`rotate(${a})`} /><circle r={17} fill="#0E2A44" /></g>
  );
};
const Debate: React.FC<{ f: number }> = ({ f }) => {
  const s = springAt(f, 2, 15, 120), nod = 3 * Math.sin(f / 6);
  return (
    <>
      <Pic>
        <defs><LG id="db-b" c={["#FFF6DF", "#F6E4BC"]} /></defs><rect width={1080} height={1920} fill="url(#db-b)" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={wave(-20, 1100, 150 + i * 64, 150, 40 * i, 12, 300 + i * 20, 24).split("L1100 150")[0]} stroke="#7FBAD6" strokeOpacity={0.35} strokeWidth={5} fill="none" />)}
        <rect y={1420} width={1080} height={500} fill="#2F7FA8" /><rect y={1420} width={1080} height={20} fill="#8FC9E2" /><ellipse cx={250} cy={1516} rx={150} ry={20} fill="#0E3A5C" opacity={0.4} /><ellipse cx={830} cy={1516} rx={150} ry={20} fill="#0E3A5C" opacity={0.4} />
        <path d="M540 260V1400" stroke="#2F7FA8" strokeWidth={8} strokeDasharray="26 22" opacity={0.7} />
        <g transform={`translate(0 ${(1 - s) * -160})`}><Clock x={280} y={640} r={186} a={f * 26} col="#FF6A2B" sweep={(f / 14) % 1} /><Clock x={800} y={640} r={186} a={f * 0.9} col="#2F9BD6" sweep={(f * 0.9) / 360} /></g>
        <Man x={250} y={1510} h={560} p={{ ...POSE.pointUp, head: -8 + nod }} jacket="#FFFFFF" coat t={f} glasses /><Man x={830} y={1510} h={560} p={{ ...POSE.pointUp, head: -8 - nod }} jacket="#FFFFFF" coat flip t={f + 9} skin="#8A5636" hair="#D9DEE2" />
      </Pic>
      <T x={280} y={320} size={116} at={c("every scientist") - 4} color="#D9430F" edge="#FFFFFF" w={18}>FAST?</T>
      <T x={800} y={320} size={116} at={c("agrees")} color="#1D6E9E" edge="#FFFFFF" w={18}>SLOW?</T>
    </>
  );
};

const DIR = -34; // flood direction on the picture: to the north-east
const Sicily: React.FC<{ f: number }> = ({ f }) => {
  const z = ramp(f, SIC - 4, SIC + 26), site = ll(14.9, 36.35), a = ll(14, 37.4), v = { x: mix(a[0], site[0], z), y: mix(a[1], site[1], z), k: mix(1.1, 2.9, z), sx: 540, sy: 820 }, p = proj(v)(site), b = springAt(f, c("sicily"));
  return (
    <>
      <MapView v={v} sicily>{b > 0 ? <g>{[0, 1].map((i) => { const q = ((f / 24 + i / 2) % 1); return <circle key={i} cx={p[0]} cy={p[1]} r={30 + 120 * q} fill="none" stroke="#FFE14D" strokeWidth={14 * (1 - q)} />; })}<path d={`M${p[0] - 90 * b} ${p[1] - 90 * b}h50M${p[0] - 90 * b} ${p[1] - 90 * b}v50M${p[0] + 90 * b} ${p[1] - 90 * b}h-50M${p[0] + 90 * b} ${p[1] - 90 * b}v50M${p[0] - 90 * b} ${p[1] + 90 * b}h50M${p[0] - 90 * b} ${p[1] + 90 * b}v-50M${p[0] + 90 * b} ${p[1] + 90 * b}h-50M${p[0] + 90 * b} ${p[1] + 90 * b}v-50`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" /></g> : null}</MapView>
      <T x={430} y={430} size={124} at={c("sicily") - 2} edge="#4A3A10" track="0.06em">SICILY</T>
    </>
  );
};
const X0 = 60, X1 = 1020, Y0 = 380, Y1 = 1520;
const Scan: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const R = useMemo(() => { const o: { x: number; y: number; l: number; w: number; r: number; h: number }[] = []; for (let i = 0; i < 1400 && o.length < 320; i++) { const x = X0 + 30 + random(`gx${i}`) * (X1 - X0 - 60), y = Y0 + 30 + random(`gy${i}`) * (Y1 - Y0 - 60), l = 26 + 40 * random(`gl${i}`); if (o.every((q) => { const dx = q.x - x, dy = q.y - y, an = (DIR * Math.PI) / 180, u = dx * Math.cos(an) + dy * Math.sin(an), v = -dx * Math.sin(an) + dy * Math.cos(an); return Math.abs(u) > (q.l + l) * 0.62 || Math.abs(v) > 21; })) o.push({ x, y, l, w: 8 + 6 * random(`gw${i}`), r: DIR + (random(`gr${i}`) - 0.5) * 9, h: random(`gh${i}`) }); } return o; }, []);
  const end = e("three hundred ridges") - 3, s = ramp(f, a + 6, end, (t) => t), sy = mix(Y0, Y1, s), n = Math.round(300 * s), lit = ramp(f, c("all lined"), c("direction") + 4, (t) => t), ar = ramp(f, c("lined up"), c("direction") + 6, out3), fl = c("a giant");
  return (
    <>
      <Pic>
        <defs><LG id="sc-b" c={["#FFF6DF", "#F3DFB4"]} /><linearGradient id="sc-d" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#2FA9C4" /><stop offset="0.45" stopColor="#1B6FAE" /><stop offset="1" stopColor="#1C3F8C" /></linearGradient><clipPath id="sc-c"><rect x={X0} y={Y0} width={X1 - X0} height={Math.max(1, sy - Y0)} /></clipPath><clipPath id="sc-f"><rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} rx={26} /></clipPath></defs>
        <rect width={1080} height={1920} fill="url(#sc-b)" /><rect y={1600} width={1080} height={320} fill="#2F7FA8" opacity={0.35} />
        <rect x={X0 - 14} y={Y0 - 14} width={X1 - X0 + 28} height={Y1 - Y0 + 28} rx={36} fill="#0E3A5C" />
        <g clipPath="url(#sc-f)"><rect x={X0} y={Y0} width={960} height={1140} fill="#12507E" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${X0} ${Y0 + i * 100}H${X1}M${X0 + i * 96} ${Y0}V${Y1}`} stroke="#7FD9F2" strokeOpacity={0.18} strokeWidth={3} />)}
          <g clipPath="url(#sc-c)"><rect x={X0} y={Y0} width={960} height={1140} fill="url(#sc-d)" />
            {Array.from({ length: 13 }, (_, i) => <path key={i} d={wave(-60, 1140, 0, 0, i * 30, 16, 360, 20).split("L1140 0")[0]} transform={`translate(0 ${Y0 - 100 + i * 118}) rotate(${DIR} 540 0)`} stroke="#9BE9F5" strokeOpacity={0.22} strokeWidth={5} fill="none" />)}
            {R.map((q, i) => { const on = clamp01((lit * 1500 - (q.x - X0) - (Y1 - q.y) * 0.4) / 90); return sy > q.y - 40 ? <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.r})`}><ellipse cx={3} cy={q.w * 0.75} rx={q.l * 0.52} ry={q.w} fill="#0A2C5E" opacity={0.65} /><ellipse rx={q.l * 0.5} ry={q.w * 0.8} fill={on > 0.5 ? "#FFB52E" : "#6FE0D8"} /><ellipse cx={-2} cy={-q.w * 0.26} rx={q.l * 0.38} ry={q.w * 0.3} fill={on > 0.5 ? "#FFF0B0" : "#D9FFF6"} /></g> : null; })}
          </g>
          {s > 0 && s < 1 ? <><rect x={X0} y={sy - 130} width={960} height={130} fill="#9BFBFF" opacity={0.14} /><rect x={X0} y={sy - 60} width={960} height={60} fill="#9BFBFF" opacity={0.2} /><rect x={X0} y={sy - 7} width={960} height={14} fill="#E9FFFF" /></> : null}
        </g>
        {ar > 0 ? <g transform={`scale(${1 + 0.05 * hit(f, fl, 8)})`} style={{ transformOrigin: "540px 950px" }}><Arrow a={[170, 1200]} b={[930, 688]} w={104} t={ar} c="#FF4B2B" head={1.7} />{f > fl - 2 ? Array.from({ length: 5 }, (_, i) => { const u = ((f / 16 + i / 5) % 1) * 0.72; return <path key={i} transform={`translate(${mix(170, 930, u)} ${mix(1200, 688, u)}) rotate(${DIR})`} d="M-16 -26L16 0L-16 26" stroke="#FFFFFF" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />; }) : null}</g> : null}
      </Pic>
      <T x={540} y={250} size={128} at={a + 6} color="#1D6E9E" edge="#FFFFFF" w={18}>{`${n}${s >= 1 ? "+" : ""} RIDGES`}</T>
    </>
  );
};

/** Today: section with the Atlantic, the gap and the sea; the sun pulls the level down, the ocean tops it up. */
const Today: React.FC<{ f: number }> = ({ f }) => {
  const L = 760, more = ramp(f, c("loses more") - 2, c("loses more") + 14, out3), back = ramp(f, c("than it") - 6, c("it gets") + 4, out3), top = ramp(f, c("it gets") + 2, c("gets back") + 14, out3);
  const pull = (0.5 - 0.5 * Math.cos((f - CRAZY) / 6)) * 34, y = L + (f < STILL ? pull : mix(pull * 0.6 + 40 * more, 2, top)), heat = ramp(f, CRAZY, STILL);
  const rock: Pt[] = [[-20, 1010], [90, 960], [190, 925], [300, 930], [360, 1000], [430, 1150], [560, 1330], [760, 1400], [930, 1300], [1010, 1040], [1032, 720], [1100, 640], [1100, 1940], [-20, 1940]];
  return (
    <>
      <Pic>
        <defs><LG id="td-s" c={["#2B9BE0", "#93D8F4", "#E9F8F4"]} /><LG id="td-w" c={["#5CDDE0", "#1E93C8", "#0C4F94"]} /><LG id="td-r" c={["#E3B678", "#B9794A", "#7A4A2A"]} /></defs>
        <rect width={1080} height={1920} fill="url(#td-s)" /><Sun x={610} y={250} r={mix(92, 118, heat)} f={f} />
        {/* rivers and rain, small */}
        {back > 0 ? <g opacity={clamp01(back * 2)}><g transform={`translate(${mix(1200, 930, back)} 470)`} fill="#FFFFFF"><circle cx={-52} cy={6} r={34} /><circle cx={0} cy={-16} r={44} /><circle cx={46} cy={4} r={34} /><rect x={-84} y={4} width={162} height={36} rx={18} /></g>{[0, 1, 2, 3].map((i) => { const p = (f / 18 + i * 0.27) % 1; return <path key={i} d={`M${mix(1200, 890, back) + i * 28} ${mix(520, y - 40, p)}v28`} stroke="#1E7FC2" strokeWidth={7} strokeLinecap="round" />; })}</g> : null}
        <path d={wave(-20, 240, L, 1500, f, 9, 180, 12)} fill="url(#td-w)" /><path d={wave(230, 1090, y, 1500, f, 9, 180)} fill="url(#td-w)" /><path d={wave(230, 1090, y, y + 14, f, 9, 180)} fill="#EFFFFF" /><path d={wave(-20, 240, L, L + 14, f, 9, 180, 12)} fill="#EFFFFF" />
        <path d={`M250 ${L}H1030`} stroke="#E2452F" strokeWidth={7} strokeDasharray="24 18" opacity={clamp01((f - CRAZY) / 6) * (1 - top)} />
        <path d={`${poly(rock)}`} fill="url(#td-r)" stroke="#6E4326" strokeWidth={7} strokeLinejoin="round" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={poly(jag(-20, 1440 + i * 52, 1100, 1450 + i * 52, 20, 11, `tr${i}`), false)} stroke={i % 2 ? "#F0C48C" : "#6E4326"} strokeOpacity={0.35} strokeWidth={9} fill="none" />)}
        {back > 0 ? <path d={`M1090 655L1040 712Q1020 730 1014 ${y + 4}`} stroke="#2F9BD6" strokeWidth={18 * back} fill="none" strokeLinecap="round" /> : null}
        <Steam f={f} n={24} x0={360} x1={960} y0={y} y1={400} r={34} o={0.5} />
        {[400, 550, 700].map((x, i) => <Arrow key={x} a={[x, y - 24 - 8 * Math.sin(f / 5 + i)]} b={[x + 6, 440 - 10 * Math.sin(f / 5 + i)]} w={mix(56, 96, more)} t={mix(0.55 * clamp01((f - CRAZY - i * 3) / 8), 1, more)} c="#FF7A2B" edge="#FFF3DC" />)}
        {/* the ocean tops it up */}
        {top > 0 ? <><path d={`M60 ${L + 34}H${mix(100, 470, top)}`} stroke="#FFFFFF" strokeWidth={10} strokeDasharray="50 30" strokeDashoffset={-f * 12} /><Arrow a={[70, L + 86]} b={[540, L + 86]} w={78} t={top} c="#0F5FA6" /></> : null}
      </Pic>
      <T x={640} y={1010} size={112} at={c("loses more") + 2} color="#FFB45C" edge="#5A2408">LOST</T>
      <T x={890} y={366} size={54} at={c("than it")} edge="#0C4F94">GAINED</T>
      <T x={200} y={640} size={48} at={c("it gets") + 3} edge="#0C4F94">ATLANTIC</T>
    </>
  );
};

const Last: React.FC<{ f: number }> = ({ f }) => {
  const z = ramp(f, ONLY - 4, c("little gap") + 6), k = mix(10, 17, z), v = { x: 1, y: 0.4, k, sx: 540, sy: 800 }, p = proj(v), dim = 0.66 * ramp(f, c("only thing"), c("keeping it full"), (t) => t) * (1 - 0.35 * ramp(f, JUST - 8, JUST + 4)), a = p(NARROW[0]), b = p(NARROW[1]), n0 = c("fourteen"), km = Math.round(14 * ramp(f, n0 - 12, e("fourteen") - 2, out3)), go = c("keeping");
  return (
    <>
      <Strait v={v} f={f} stream={1}>
        <defs><radialGradient id="ls-g" gradientUnits="userSpaceOnUse" cx={550} cy={800} r={760}><stop offset="0.24" stopColor="#04182C" stopOpacity={0} /><stop offset="0.52" stopColor="#04182C" stopOpacity={1} /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#ls-g)" opacity={dim} />
        {f < JUST + 2 ? [0, 1, 2].map((i) => { const u = ((f - go) / 30 + i / 3) % 1, x = mix(120, 760, u), y = 800 + (i - 1) * 6 + 20 * Math.sin(u * 3.1); return f > go ? <Arrow key={i} a={[x, y - 10]} b={[x + 180, y + 4]} w={56} c="#FFFFFF" edge="#0C4F94" o={Math.sin(Math.PI * u) * (1 - ramp(f, JUST - 6, JUST + 2))} /> : null; }) : null}
        <Dim a={a} b={b} t={ramp(f, JUST - 2, n0 + 2, out3)} w={13} bar={48} c="#FFE14D" />
      </Strait>
      <T x={800} y={620} size={150} at={n0 - 12} out={LOOP - 3} color="#FFE14D">{`${km} km`}</T>
    </>
  );
};

export const Doubt: React.FC = () => {
  const f = useCurrentFrame(), sc = c("they've found");
  void f;
  return (
    <>
      <Shot a={0} b={SIC + 8}>{(g) => <Debate f={g} />}</Shot>
      <Shot a={SIC - 3} b={sc + 12} enter="zoom">{(g) => <Sicily f={g} />}</Shot>
      <Shot a={sc} b={CRAZY + 10} enter="iris" oy={820}>{(g) => <Scan f={g} a={sc} />}</Shot>
      <Shot a={CRAZY - 3} b={ONLY + 10} enter="up">{(g) => <Today f={g} />}</Shot>
      <Shot a={ONLY - 4} b={LOOP + 8} enter="zoom">{(g) => <Last f={g} />}</Shot>
      <Shot a={LOOP} b={len(S)} enter="fade" n={7}>{() => <Sequence from={LOOP} layout="none"><Clip name="drain" /></Sequence>}</Shot>
    </>
  );
};
