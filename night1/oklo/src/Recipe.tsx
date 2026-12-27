import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cue, cueEnd } from "./film";
import { Ball, Boulder, Burst, Chip, Core, Defs, Gauge, Glow, INK, Layers, Neutron, Pic, Shadow, Shot, T, U5, Water, clamp01, hit, in2, lin, mix, out3, pop, ramp, random, springAt, type Pt } from "./kit";

const c = (p: string, n = 0) => cue("recipe", p, n), e = (p: string, n = 0) => cueEnd("recipe", p, n);
const K = {
  turn: c("turn into"), reac: c("reactor"), you: c("you need three"), three: c("three things"), first: c("first"), enough: c("enough uranium"), n235: e("two thirty-five"), today: c("today"), nat: c("natural"), doesnt: c("doesn't"), but: c("but it fades"), fades: c("fades"), faster: c("faster"), so: c("so if"), back: c("go back"), years: e("billion years"), more: c("more than"), pct: e("three percent"),
  thats: c("that's about"), plants: c("power plants"), second: c("second"), lot: c("a lot"), packed: c("packed"), place: e("one place"), third: c("and third"), water: c("water"), when: c("when a"), splits: c("splits"), shoots: c("shoots"), neu: c("neutrons"), but2: c("but they're"), fast: c("too fast"), next: c("the next atom"), wat2: c("water slows"), slows: c("slows"), down: e("them down"), so2: c("so one"), sp2: c("splits another"), chain: c("chain reaction"), end: 1126,
};

/** Cookbook page: cream paper, red margin, holes, spots. */
const Page: React.FC<{ c1?: string }> = ({ c1 = "#FFF3DA" }) => (
  <g><rect x={-20} y={-20} width={1120} height={1960} fill={c1} />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M0 ${120 + i * 96}H1080`} stroke="#9CCBE0" strokeOpacity={0.55} strokeWidth={5} />)}<path d="M48 0V1920" stroke="#E8744F" strokeOpacity={0.6} strokeWidth={7} /><circle cx={930} cy={1700} r={90} fill="none" stroke="#C99255" strokeOpacity={0.25} strokeWidth={16} /></g>
);
const Bowl: React.FC<{ x: number; y: number; s: number; col: string; dark: string; id: string; children?: React.ReactNode }> = ({ x, y, s, col, dark, id, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Shadow x={0} y={152} rx={300} /><ellipse cx={0} cy={0} rx={270} ry={56} fill={dark} />
    <clipPath id={id}><path d="M-270 0V-420H270V0A270 56 0 0 1 -270 0Z" /></clipPath><g clipPath={`url(#${id})`}>{children}</g>
    <path d="M-270 0A270 56 0 0 0 270 0Q262 130 110 156H-110Q-262 130 -270 0Z" fill={col} stroke={dark} strokeWidth={8} strokeLinejoin="round" /><path d="M-226 62Q-190 118 -120 132" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={16} strokeLinecap="round" fill="none" />
  </g>
);
const BY = [470, 900, 1330];
/** Three bowls: how full each one is (0..1). */
const Slots: React.FC<{ f: number; a: number[]; fill: [number, number, number]; splash?: number }> = ({ f, a, fill, splash = 9999 }) => (
  <>
    <Pic><Defs /><Page />
      {BY.map((y, i) => { const s = springAt(f, a[i] - 6, 13, 170); return s <= 0 ? null : (
        <g key={i} transform={`translate(0 ${(1 - s) * -1500})`}>
          <circle cx={190} cy={y + 20} r={98} fill="#C24E17" /><circle cx={190} cy={y + 20} r={98} fill="none" stroke="#FFFFFF" strokeWidth={10} />
          <Bowl id={`rc-b${i}`} x={650} y={y} s={1.08} col={["#8CC9F0", "#A9D48A", "#FFFFFF"][i]} dark={["#2F6FA8", "#4C8A3C", "#7CA6BE"][i]}>
            {i === 0 ? Array.from({ length: 30 }, (_, k) => { const p = clamp01((fill[0] * 34 - k) / 4), r = Math.floor(k / 9), tx = -208 + (k % 9) * 52 + (r % 2 ? 26 : 0), ty = 10 - r * 42; return p <= 0 || (r === 3 && k % 9 > 2) ? null : <Ball key={k} x={r === 3 ? tx + 130 : tx * (1 - r * 0.12)} y={mix(-420, ty, p * p)} r={32} k="u5" />; }) : null}
            {i === 1 && fill[1] > 0 ? <g transform={`translate(0 ${-10 + (1 - fill[1]) * -420})`}><Glow x={0} y={-60} r={230} o={0.6} />{Array.from({ length: 37 }, (_, j) => { const k = 36 - j, q = Math.sqrt((k + 0.5) / 37) * 128, an = k * 2.39996; return <Ball key={k} x={Math.cos(an) * q * 1.2} y={-44 + Math.sin(an) * q * 0.8} r={27} k={k % 4 ? "u8" : "u5"} />; })}</g> : null}
            {i === 2 && fill[2] > 0 ? <><ellipse cx={0} cy={4} rx={262 * Math.min(1, fill[2] * 1.4)} ry={50 * Math.min(1, fill[2] * 1.4)} fill="#35B4E8" />{[0, 1].map((k) => { const p = ((f - splash) / 22 + k / 2) % 1; return f > splash ? <ellipse key={k} cx={0} cy={4} rx={250 * p} ry={46 * p} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={1 - p} /> : null; })}</> : null}
          </Bowl>
        </g>); })}
      {splash < 9000 ? (() => { const q = f - splash, y = mix(-200, 1310, clamp01((q + 14) / 14) ** 2); return <>{q < 0 ? <path d={`M650 ${y - 150}C700 ${y - 60} 726 ${y - 20} 726 ${y + 16}A76 76 0 0 1 574 ${y + 16}C574 ${y - 20} 600 ${y - 60} 650 ${y - 150}Z`} fill="#35B4E8" stroke="#1577A8" strokeWidth={8} /> : null}{q >= 0 && q < 26 ? Array.from({ length: 16 }, (_, i) => { const an = Math.PI * (0.12 + 0.76 * (i / 15)), v = 24 + 18 * random(`sp${i}`); return <circle key={i} cx={650 + Math.cos(an) * v * q * 0.62} cy={1320 - Math.sin(an) * v * q * 1.15 + q * q * 1.7} r={(20 - i % 7) * (1 - q / 30)} fill={i % 3 ? "#35B4E8" : "#BFEBFA"} />; }) : null}</>; })() : null}
    </Pic>
    {BY.map((y, i) => f >= a[i] + 5 ? <T key={i} x={190} y={y + 20} size={128} at={a[i] + 5} edge="#C24E17" w={2}>{String(i + 1)}</T> : null)}
  </>
);

const Turn: React.FC<{ f: number }> = ({ f }) => {
  const g = ramp(f, K.turn + 4, K.reac + 2), spin = ramp(f, K.turn - 4, K.reac, out3) * 360, q = springAt(f, 18, 12, 180) * (1 - ramp(f, K.turn - 2, K.turn + 8));
  return (
    <>
      <Pic><Defs /><Page />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d="M540 900L450 -400H630Z" fill={U5} opacity={0.12 * g} transform={`rotate(${i * 25.7 + f * 0.7} 540 900)`} />)}
        <Shadow x={540} y={1360} rx={420} ry={56} /><path d="M470 1240H610L650 1470H430Z" fill="#6FB6D8" /><ellipse cx={540} cy={1474} rx={210} ry={34} fill="#4C93B8" /><ellipse cx={540} cy={1236} rx={440} ry={72} fill="#4C93B8" /><ellipse cx={540} cy={1222} rx={440} ry={72} fill="#BFE4F4" /><ellipse cx={540} cy={1222} rx={330} ry={48} fill="#E6F6FC" />
        <Boulder x={540} y={920 - 30 * Math.sin(Math.PI * clamp01(spin / 360))} s={(330 + 30 * hit(f, K.reac, 7)) * 1} g={g * (1.05 + 0.2 * Math.sin(f / 3))} seed="rx" tone="red" rot={spin} />
        <Burst x={540} y={920} f={f} at={K.reac} r={470} c={U5} n={20} d={18} />
        {[[180, 520], [900, 480], [150, 1010], [930, 1040]].map(([x, y], i) => <Ball key={i} x={x} y={y + 14 * Math.sin(f / 9 + i)} r={34 * g} k="u5" />)}
      </Pic>
      {q > 0.02 ? <T x={540} y={360} size={380} at={18} out={K.turn - 2} color="#E8743B" edge="#FFFFFF" rot={8 * Math.sin(f / 6)}>?</T> : null}
    </>
  );
};

const Clock: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#FFFFFF" stroke="#E8743B" strokeWidth={r * 0.13} />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-r * 0.03} y={-r * 0.84} width={r * 0.06} height={r * (i % 3 ? 0.1 : 0.18)} fill={INK} transform={`rotate(${i * 30})`} />)}<path d={`M0 ${r * 0.1}V${-r * 0.5}`} stroke={INK} strokeWidth={r * 0.1} strokeLinecap="round" transform={`rotate(${a / 12})`} /><path d={`M0 ${r * 0.14}V${-r * 0.74}`} stroke="#E3281E" strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${a})`} /><circle r={r * 0.08} fill={INK} /></g>;
const GY = 1480, GH = 1060;
const Today: React.FC<{ f: number }> = ({ f }) => {
  const v = 0.72 * ramp(f, K.today - 2, K.nat + 8, out3), need = ramp(f, K.doesnt - 6, K.doesnt + 6), miss = f > K.doesnt + 6 ? 0.5 + 0.5 * Math.sin((f - K.doesnt) / 3) : 0;
  return (
    <>
      <Pic><Defs /><Page c1="#E4F3DC" /><Gauge x={330} y={GY} h={GH} v={v} need={need} f={f} w={230} />
        {need > 0.9 ? <path d={`M330 ${GY - GH * 0.2}V${GY - GH * 0.72}`} stroke="#E3281E" strokeWidth={16} strokeDasharray="6 30" strokeLinecap="round" opacity={miss} /> : null}
        <Boulder x={790} y={960} s={170} g={0.18} seed="rx" />
      </Pic>
      <T x={540} y={190} size={150} at={K.today} edge="#2F6B3A">TODAY</T>
      <T x={760} y={GY - GH * 0.18 - 10} size={150} at={K.nat} color="#0B5BD6" edge="#FFFFFF">0.7%</T>
      <T x={760} y={GY - GH * 0.75 - 100} size={92} at={K.doesnt - 2} color="#E3281E" edge="#FFFFFF">NEEDS 3%</T>
    </>
  );
};
const Glass: React.FC<{ x: number; y: number; s: number; t: number; k: "u5" | "u8"; f: number; seed: string }> = ({ x, y, s, t, k, f, seed }) => {
  const n = 40, col = k === "u5" ? "#2F97FF" : "#9AA7B2", up = Math.round(n * (1 - t)), id = `rc-g${seed}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}><Shadow x={0} y={318} rx={210} />
      <clipPath id={id}><path d="M-150 -280Q-150 -80 -20 0Q-150 80 -150 280H150Q150 80 20 0Q150 -80 150 -280Z" /></clipPath><path d="M-150 -280Q-150 -80 -20 0Q-150 80 -150 280H150Q150 80 20 0Q150 -80 150 -280Z" fill="#E6F6FC" />
      <g clipPath={`url(#${id})`}><path d={`M-160 ${mix(-230, 0, t)}Q0 ${mix(-230, 0, t) + 34} 160 ${mix(-230, 0, t)}V0H-160Z`} fill={col} opacity={0.55} /><path d={`M-160 280V${mix(280, 170, t)}Q0 ${mix(270, 40, t)} 160 ${mix(280, 170, t)}V280Z`} fill={k === "u5" ? "#BFD9F2" : "#D5DBE0"} />
        {Array.from({ length: up }, (_, i) => { const lv = mix(-230, 0, t), r = Math.floor(i / 7); return <Ball key={i} x={-126 + (i % 7) * 42 + (r % 2 ? 20 : 0)} y={Math.min(-10, lv + 26 + r * 36)} r={19} k={k} />; })}
        {t < 0.97 ? [0, 1, 2, 3].map((i) => <Ball key={i} x={3 * Math.sin(i * 4)} y={((f * 13 + i * 62) % 250) + 4} r={11} k={k} />) : null}</g>
      <path d="M-150 -280Q-150 -80 -20 0Q-150 80 -150 280H150Q150 80 20 0Q150 -80 150 -280Z" fill="none" stroke="#6E9DB8" strokeWidth={12} /><rect x={-190} y={-326} width={380} height={50} rx={18} fill="#B56A2C" /><rect x={-190} y={276} width={380} height={50} rx={18} fill="#B56A2C" /><rect x={-168} y={-318} width={336} height={12} rx={6} fill="#E6A35C" />
    </g>
  );
};
const Fade: React.FC<{ f: number }> = ({ f }) => {
  const g = ramp(f, K.fades - 4, K.so - 6, lin);
  return (
    <>
      <Pic><Defs /><Page c1="#FFE9C2" /><Glass x={290} y={860} s={1.2} t={Math.min(1, g * 1.12)} k="u5" f={f} seed="a" /><Glass x={790} y={860} s={1.2} t={0.05 + g * 0.24} k="u8" f={f * 0.55} seed="b" />
        {f > K.faster - 4 ? <g opacity={ramp(f, K.faster - 4, K.faster + 2)}>{[0, 1, 2].map((i) => <path key={i} d={`M230 ${1370 + i * 46 + 10 * Math.sin(f / 3 - i)}l60 44l60 -44`} stroke="#E3281E" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}</g> : null}
      </Pic>
      <Chip x={290} y={300} text="235" at={K.but} size={120} bg="#0B5BD6" /><Chip x={790} y={300} text="238" at={K.but + 4} size={120} bg="#56636F" />
    </>
  );
};
const Back: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, K.back - 4, K.years - 4), v = mix(0.72, 3.7, ramp(f, K.back - 4, K.more + 14)), yr = t * 2;
  return (
    <>
      <Pic><Defs /><Page c1="#DDEFFB" /><Gauge x={330} y={GY} h={GH} v={v} f={f} w={230} />
        {t > 0 && t < 1 ? Array.from({ length: 7 }, (_, i) => <path key={i} d={`M790 990m${-300 + i * 14} 0a${300 - i * 14} ${300 - i * 14} 0 0 1 60 -170`} stroke="#E8743B" strokeOpacity={0.35} strokeWidth={8} fill="none" transform={`rotate(${-f * 14 - i * 50} 790 990)`} />) : null}
        <Clock x={800} y={990} r={190} a={-t * 2600} /><Boulder x={800} y={1370} s={130} g={t} seed="rx" />
        <Burst x={330} y={GY - GH * 0.75} f={f} at={K.more + 6} r={260} c="#E3281E" />
      </Pic>
      <T x={540} y={150} size={118} at={K.back - 4} edge="#0B4A7A">{yr >= 1.995 ? "2 BILLION" : `${yr.toFixed(1)} BILLION`}</T><T x={540} y={278} size={92} at={K.back} color="#FFE3A8" edge="#0B4A7A">YEARS AGO</T>
      <T x={800} y={600} size={176} at={K.more} color="#E3281E" edge="#FFFFFF">{"> 3%"}</T>
    </>
  );
};
const Plant: React.FC<{ f: number }> = ({ f }) => {
  const s = springAt(f, K.plants - 8, 14, 150), lv = 790;
  return (
    <>
      <Pic><Defs /><rect width={1080} height={1920} fill="#CDEBF7" /><path d="M-20 1100Q540 1040 1100 1100V1960H-20Z" fill="#9CCF86" /><path d="M-20 1480H1100V1960H-20Z" fill="#6FB35C" />
        <g transform={`translate(0 ${(1 - s) * 1300})`}><g transform="translate(860 1190) scale(1.05)" opacity={0.95}>{[0, 1, 2, 3].map((k) => { const p = (f * 0.014 + k / 4) % 1; return <circle key={k} cx={60 * p} cy={-560 - 260 * p} r={50 + 80 * p} fill="#FFFFFF" opacity={0.9 * (1 - p)} />; })}<path d="M-190 260Q-110 -240 -110 -540H110Q110 -240 190 260Z" fill="#F4EBD8" /><path d="M40 260Q70 -240 60 -540H110Q110 -240 190 260Z" fill="#D9C7A2" /></g></g>
        <Shadow x={280} y={1492} rx={240} /><Shadow x={790} y={1492} rx={250} />
        <path d="M80 1490V560Q100 470 200 486L330 460Q470 470 480 580V1490Z" fill="#B95A35" stroke="#7A3320" strokeWidth={12} strokeLinejoin="round" /><path d="M150 1450V640Q280 590 410 640V1450Z" fill="#5A2416" />
        <path d={`M150 ${lv}H410V1450H150Z`} fill={U5} opacity={0.9} />{Array.from({ length: 26 }, (_, i) => <Ball key={i} x={182 + 196 * random(`pa${i}`)} y={lv + 34 + 590 * random(`pb${i}`)} r={24} k="u5" />)}
        <g transform={`translate(0 ${(1 - s) * 1300})`}>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={624 + i * 88} y={560} width={66} height={920} rx={26} fill="#F1F5F8" stroke="#4A5B6A" strokeWidth={8} /><rect x={634 + i * 88} y={lv} width={46} height={676} rx={14} fill={U5} />{Array.from({ length: 8 }, (_, k) => <path key={k} d={`M${634 + i * 88} ${lv + 80 + k * 80}h46`} stroke="#0B3FA8" strokeWidth={5} />)}</g>)}{[620, 1020, 1400].map((y) => <rect key={y} x={604} y={y} width={372} height={34} rx={10} fill="#8FA3B4" stroke="#4A5B6A" strokeWidth={6} />)}</g>
        <path d={`M60 ${lv}H${60 + 960 * ramp(f, K.plants, K.plants + 16)}`} stroke="#E3281E" strokeWidth={16} strokeDasharray="36 26" strokeLinecap="round" />
      </Pic>
      <T x={280} y={410} size={58} at={K.thats - 4} edge="#7A3320">ANCIENT ROCK</T><T x={790} y={470} size={58} at={K.plants} edge="#2F5E86">PLANTS NOW</T><T x={540} y={240} size={120} at={K.plants + 12} color="#E3281E" edge="#FFFFFF">SAME LEVEL</T>
    </>
  );
};
const Sweep: React.FC<{ f: number }> = ({ f }) => {
  const dots = useMemo(() => Array.from({ length: 230 }, (_, i) => { const q = Math.sqrt((i + 0.5) / 230) * 235, a = i * 2.39996; return { x: 1080 * random(`dx${i}`), y: 210 + 1330 * random(`dy${i}`), tx: 540 + Math.cos(a) * q * 1.2, ty: 900 + Math.sin(a) * q * 0.86, d: 14 * random(`dd${i}`), b: i % 5 === 0 }; }), []);
  const go = K.lot - 4, L = K.packed + 10, t = ramp(f, go, L, lin), gl = ramp(f, K.packed, K.packed + 14);
  return (
    <>
      <Pic><Defs /><rect width={1080} height={1920} fill="#A9DDF2" /><Layers y={150} cols={["#8FA35C", "#D9B078", "#C08A5A", "#E3C08C", "#B3784C", "#CFA06C", "#A86C44"]} hs={[150, 230, 260, 250, 280, 260, 480]} seed="sw" />
        {[0, 1, 2, 3, 4].map((i) => { const y = 380 + i * 260; return <path key={i} d={`M-40 ${y}Q300 ${mix(y, 900, 0.5)} 540 900T1120 ${1280 - (y - 380)}`} stroke="#6FC8EE" strokeOpacity={0.55 * Math.sin(Math.PI * clamp01(t * 0.96 + 0.02))} strokeWidth={44} fill="none" strokeLinecap="round" strokeDasharray="190 130" strokeDashoffset={-f * 16} />; })}
        <Glow x={540} y={900} r={620} o={gl * (0.8 + 0.15 * Math.sin(f / 4))} />
        {[...dots].reverse().map((q, i) => { const p = ramp(f, go + q.d, L - 8 + q.d, (u) => u * u * (3 - 2 * u)), s = Math.sin(p * Math.PI) * 70; return <Ball key={i} x={mix(q.x, q.tx, p) + s * Math.sin(i)} y={mix(q.y, q.ty, p) + s * Math.cos(i * 2)} r={mix(15, 23, p)} k={q.b ? "u5" : "u8"} />; })}
        <Burst x={540} y={900} f={f} at={L + 4} r={430} c="#FFFFFF" n={20} d={16} />
      </Pic>
      <T x={150} y={330} size={210} at={K.second} color="#FFFFFF" edge="#E8743B">2</T><T x={540} y={1370} size={100} at={K.packed} edge="#7A3A1A">PACKED TIGHT</T>
    </>
  );
};

// ---- atoms
const Sky: React.FC<{ id: string; a: string; b: string }> = ({ id, a, b }) => <><defs><radialGradient id={id} cx="0.5" cy="0.42" r="0.85"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /></>;
const Split: React.FC<{ f: number }> = ({ f }) => {
  const s = K.splits + 3, w = ramp(f, K.when, s), g = f - s, sep = g > 0 ? 330 * (1 - Math.exp(-g / 20)) : 0, wob = Math.sin(f * 0.75) * 0.17 * w, nec = ramp(f, s - 9, s), dirs: Pt[] = [[-0.35, -1], [0.75, -0.8], [0.62, 0.5]], n = f - K.shoots + 14;
  return (
    <>
      <Pic><Defs /><Sky id="rc-s1" a="#FFF6DC" b="#FFD48A" />
        {g > 0 ? <><circle cx={540} cy={800} r={Math.min(1300, g * 60)} fill="#FFFFFF" opacity={Math.max(0, 0.8 - g / 20)} /><Glow x={540} y={800} r={420 + 60 * Math.sin(f / 4)} o={0.9} warm /></> : null}
        {g <= 0 ? (nec < 0.4 ? <Core x={540} y={800} r={280} n={64} seed="hero" sx={1 + wob} sy={1 - wob} f={f} rot={6 * Math.sin(f / 3) * w} /> : <><Core x={540 - 90 * nec} y={800} r={230} n={34} seed="fa" f={f} /><Core x={540 + 90 * nec} y={800} r={230} n={34} seed="fb" f={f} /></>)
          : <><Core x={540 - 90 - sep * 0.62} y={800 + sep * 0.35} r={205} n={30} k="gn" k2="wh" seed="fa" f={f} rot={-g * 2} /><Core x={540 + 90 + sep * 0.62} y={800 - sep * 0.35} r={190} n={26} k="vi" k2="wh" seed="fb" f={f} rot={g * 2} /></>}
        {n > 0 ? dirs.map(([x, y], i) => [0, 1, 2].map((k) => { const m = n - k * 26 - i * 4; if (m <= 0) return null; const q = m * 17; return <Neutron key={`${i}${k}`} x={540 + x * q} y={800 + y * q} r={34} dx={x} dy={y} tail={Math.min(200, q)} />; })) : null}
        <Burst x={540} y={800} f={f} at={s} r={520} c="#FF8A1F" n={22} d={18} />
      </Pic>
      <T x={540} y={1400} size={136} at={K.neu - 1} edge="#8E4A00" color="#FFE48A">NEUTRONS</T>
    </>
  );
};
const Fast: React.FC<{ f: number }> = ({ f }) => {
  const per = 27, g = f - K.but2, hitF = [1, 2].map((i) => K.but2 + i * per);
  const near = hitF.reduce((m, h) => Math.max(m, hit(f, h - 12, 6)), 0);
  return (
    <>
      <Pic><Defs /><Sky id="rc-s2" a="#E9FBF4" b="#8FD6C0" />
        {Array.from({ length: 16 }, (_, i) => { const p = (random(`fl${i}`) + f * 0.05) % 1; return <path key={i} d={`M${1080 * random(`fx${i}`)} ${1900 - 2100 * p}l70 -170`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={9} strokeLinecap="round" />; })}
        <Core x={390 - 14 * near} y={760} r={235 } n={64} seed="hero" f={f} rot={-6 * near} />
        {[0, 1, 2].map((i) => { const m = (g + 4 - i * per) / 24; if (m < 0 || m > 1.1) return null; const x = mix(560, 980, m), y = mix(1500, -160, m); return <Neutron key={i} x={x} y={y} r={38} dx={0.26} dy={-1} tail={Math.max(3, Math.min(430, 1545 - y))} />; })}
      </Pic>
      <T x={390} y={250} size={130} at={K.fast} color="#E3281E" edge="#FFFFFF">TOO FAST</T><T x={320} y={1190} size={130} at={K.next - 4} color="#FFFFFF" edge="#0B6660" rot={-7}>MISS!</T>
    </>
  );
};
const MOL: Pt[] = [[250, 1340], [560, 1230], [330, 1030], [650, 900], [430, 700]];
const Slow: React.FC<{ f: number }> = ({ f }) => {
  const P: Pt[] = [[60, 1540], ...MOL.map(([x, y], i): Pt => [x + (i % 2 ? -74 : 74), y + 46]), [660, 480]], T0 = [K.wat2 - 5, K.wat2 + 1, K.wat2 + 6, K.slows + 1, K.slows + 7, K.slows + 16, K.down - 4];
  let i = 0; while (i < T0.length - 2 && f >= T0[i + 1]) i++;
  const u = clamp01((f - T0[i]) / (T0[i + 1] - T0[i])), [a, b] = [P[i], P[i + 1]], x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), done = f >= T0[6], g = f - T0[6];
  return (
    <>
      <Pic><Defs /><Sky id="rc-s3" a="#8FE0F7" b="#1C86C0" />
        {[0, 1, 2].map((k) => <path key={k} d={`M${150 + k * 330} -10h150l-240 1950h-220z`} fill="#FFFFFF" opacity={0.09} />)}
        {Array.from({ length: 26 }, (_, k) => { const q = (n: number) => random(`wm${k}${n}`), px = 1080 * q(0), py = 1880 * q(1); return Math.abs(px - 460) < 330 && py > 500 && py < 1500 ? null : <Water key={k} x={px + 10 * Math.sin(f / 9 + k)} y={py + 10 * Math.cos(f / 8 + k)} r={36} rot={360 * q(2) + f} o={0.65} />; })}
        {MOL.map(([mx, my], k) => { const h = hit(f, T0[k + 1], 5), s = k % 2 ? 1 : -1; return <g key={k}><Water x={mx + s * 34 * (1 - Math.exp(-Math.max(0, f - T0[k + 1]) / 5)) + 5 * Math.sin(f / 7 + k)} y={my} r={66 + 8 * h} rot={k * 70 + s * Math.max(0, f - T0[k + 1]) * 3} /><Burst x={P[k + 1][0]} y={P[k + 1][1]} f={f} at={T0[k + 1]} r={84} n={9} /></g>; })}
        {done ? <><Glow x={760} y={380} r={430} o={0.95} warm /><Core x={760 - 60 - g * 9} y={380 + g * 4} r={150} n={26} k="gn" seed="fa" f={f} /><Core x={760 + 60 + g * 9} y={380 - g * 4} r={140} n={24} k="vi" seed="fb" f={f} /><Burst x={760} y={380} f={f} at={T0[6]} r={380} n={20} c="#FFF0A8" d={16} /></> : <Core x={760} y={380} r={190} n={64} seed="hero" f={f} />}
        {done ? null : <Neutron x={x} y={y} r={36} dx={b[0] - a[0]} dy={b[1] - a[1]} tail={[300, 210, 140, 80, 40, 10][i]} />}
      </Pic>
      <T x={300} y={200} size={120} at={K.wat2} edge="#0B4A7A">WATER</T><T x={740} y={1400} size={116} at={K.slows} color="#FFE48A" edge="#0B4A7A">SLOWER</T>
    </>
  );
};
/** Chain reaction: a tree of splits from top to bottom, wider each time. */
const NODES: { x: number; y: number; r: number; g: number; p: number }[] = (() => { const o = [{ x: 540, y: 330, r: 104, g: 0, p: -1 }], cnt = [1, 2, 4, 7, 11], ys = [330, 610, 880, 1140, 1390], rs = [104, 92, 76, 58, 42]; let s0 = 0; for (let g = 1; g < 5; g++) { const s = o.length; for (let i = 0; i < cnt[g]; i++) { const u = (i + 0.5) / cnt[g]; o.push({ x: 540 + (u - 0.5) * [0, 760, 960, 1040, 1090][g], y: ys[g] + (i % 2 ? 26 : -26) * (g > 1 ? 1 : 0), r: rs[g], g, p: s0 + Math.min(cnt[g - 1] - 1, Math.floor(u * cnt[g - 1])) }); } s0 = s; } return o; })();
const Chain: React.FC<{ f: number }> = ({ f }) => {
  const t = [K.so2 + 10, K.sp2 + 2, c("you get"), K.chain - 2, K.chain + 12], n0 = NODES;
  return (
    <>
      <Pic><Defs /><Sky id="rc-s4" a="#FFF3C2" b="#FF9E4A" />
        {t.map((q, i) => { const p = (f - q) / 22; return p > 0 && p < 1 ? <circle key={i} cx={540} cy={330} r={200 + 1500 * p} fill="none" stroke="#FFFFFF" strokeWidth={50 * (1 - p)} opacity={0.6 * (1 - p)} /> : null; })}
        {n0.map((q, i) => { if (q.p < 0) return null; const a = n0[q.p], t0 = t[q.g - 1], p = clamp01((f - t0) / (t[q.g] - t0)); if (p <= 0 || p >= 1) return p >= 1 ? <path key={`l${i}`} d={`M${a.x} ${a.y}L${q.x} ${q.y}`} stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={9} /> : null; return <Neutron key={`n${i}`} x={mix(a.x, q.x, p)} y={mix(a.y, q.y, p)} r={22} dx={q.x - a.x} dy={q.y - a.y} tail={150 * p} />; })}
        {n0.map((q, i) => { const g = f - t[q.g], s = pop(f, q.g === 0 ? K.so2 - 12 : t[q.g - 1] - 2, 14, 200); if (g < 0) return <Core key={i} x={q.x} y={q.y} r={q.r * s} n={q.g < 2 ? 34 : q.g < 3 ? 22 : 12} seed={`c${i % 4}`} f={f} />; const d = q.r * (0.55 + 0.35 * (1 - Math.exp(-g / 6))), an = i * 1.3; return <g key={i}><Glow x={q.x} y={q.y} r={q.r * (2 + 1.4 * hit(g, 0, 6))} warm o={0.95} /><Core x={q.x - Math.cos(an) * d} y={q.y - Math.sin(an) * d * 0.7} r={q.r * 0.68} n={q.g < 3 ? 14 : 7} k="gn" seed="fa" f={f} /><Core x={q.x + Math.cos(an) * d} y={q.y + Math.sin(an) * d * 0.7} r={q.r * 0.62} n={q.g < 3 ? 12 : 7} k="vi" seed="fb" f={f} /></g>; })}
      </Pic>
      <T x={540} y={150} size={104} at={K.chain - 1} edge="#8E2A00">CHAIN REACTION</T>
    </>
  );
};

export const Recipe: React.FC = () => {
  useCurrentFrame();
  const done = [-60, -60, -60], a0 = [K.three - 2, K.three + 5, c("things") + 1];
  return (
    <AbsoluteFill>
      <Shot a={0} b={K.you + 6}>{(f) => <Turn f={f} />}</Shot>
      <Shot a={K.you - 4} b={K.today + 10} enter="left">{(f) => <><Slots f={f} a={a0} fill={[ramp(f, K.first + 4, K.n235 - 12, lin), 0, 0]} /><T x={560} y={196} size={104} at={c("uranium two") - 1} color="#FFFFFF" edge="#0B3FA8">URANIUM-235</T></>}</Shot>
      <Shot a={K.today - 1} b={K.but + 12} enter="up">{(f) => <Today f={f} />}</Shot>
      <Shot a={K.but} b={K.so + 10} enter="left">{(f) => <Fade f={f} />}</Shot>
      <Shot a={K.so - 1} b={K.thats + 8} enter="right">{(f) => <Back f={f} />}</Shot>
      <Shot a={K.thats + 1} b={K.second + 7} enter="up">{(f) => <Plant f={f} />}</Shot>
      <Shot a={K.second} b={K.place + 6} enter="left" n={7}>{(f) => <Sweep f={f} />}</Shot>
      <Shot a={K.place - 4} b={K.when + 10} enter="iris" ox={540} oy={900}>{(f) => <><Slots f={f} a={done} fill={[1, ramp(f, K.place - 2, K.place + 10, in2), ramp(f, K.water + 2, K.water + 10)]} splash={K.water + 3} /><T x={560} y={196} size={130} at={K.water} color="#FFFFFF" edge="#1577A8">WATER</T></>}</Shot>
      <Shot a={K.when} b={K.but2 + 12} enter="zoom">{(f) => <Split f={f} />}</Shot>
      <Shot a={K.but2} b={K.wat2 + 6} enter="up">{(f) => <Fast f={f} />}</Shot>
      <Shot a={K.wat2 - 6} b={K.so2 + 8} enter="up">{(f) => <Slow f={f} />}</Shot>
      <Shot a={K.so2 - 2} b={K.end + 9} enter="iris" ox={760} oy={380}>{(f) => <Chain f={f} />}</Shot>
    </AbsoluteFill>
  );
};
