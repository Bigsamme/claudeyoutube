import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { cue, cueEnd, len } from "../film";
import { EARTH_HOT, EarthCut, depthR } from "../../../../templates/remotion/EarthCut";
import { sans } from "../../../../templates/remotion/fonts";
import { clamp01, hit, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";
import { EXPLORER, Person } from "../../../../templates/remotion/Person";
import { Rock } from "../../../../templates/remotion/Strata";
import { AFRICA, Ball, BRAZIL, BROWN, Cam, cells, Chip, col, EMBER, EUROPE, Facet, globe, in2, line, Motes, OLIVE, out3, Pt, Rings, RockRun, S, SAMERICA, SAPPHIRE, Shot, Star, turn } from "./C-kit";
import { DiamondPlate, PLATE_FROM, PLATE_OFF } from "./C-diamond";

const q = (p: string, n = 0) => cue("zone", p, n), qe = (p: string, n = 0) => cueEnd("zone", p, n);
const T = {
  km: qe("four hundred and ten kilometers"), press: q("pressure"), high: qe("so high"), rock: q("the rock itself"), changes: q("changes"),
  same: q("the same atoms"), packed: q("packed"), tight: q("tighter"), called: q("this is called"), name: q("transition zone"),
  and14: q("and in two thousand"), y14: qe("fourteen"), sci: q("scientists"), inside: q("looked inside"), tiny: q("tiny"), brazil: q("brazil"), found: q("and found"), speck: q("speck"), ring: q("ringwoodite"),
  it: q("it had come"), here: q("down here"), had: q("and it had water"), water: q("water in it"), pct: q("one and a half"), pctE: qe("a half percent"), weight: q("its weight"),
  not: q("not liquid"), swim: q("swim in"), its: q("it's locked"), locked: q("locked"), crystal: q("the crystal"),
  but: q("but this zone"), enorm: q("enormous"), all: q("if all of it"), wet: qe("that wet"), hold: q("it could hold"), every: q("every ocean"), surf: qe("on the surface"),
  dont: q("we don't"), know: q("know that"), one: q("it's one crystal"), butit: q("but it means"), worth: q("ocean's worth"), beneath: q("beneath your feet"), hiding: q("hiding inside"),
};
const BLUEARTH = { ...EARTH_HOT, crust: "#C9B79A", upper: "#2A5CA8", zone: "#1D4488", lower: "#143468", outer: "#E8A13C", inner: "#FFF0C4" };
const Back: React.FC<{ c?: string }> = ({ c = "radial-gradient(circle at 42% 42%, #2A66C8 0%, #123A8C 45%, #071B4A 100%)" }) => <AbsoluteFill style={{ background: c }} />;

// 1. the 410 km line: pressure up, rock flips colour
const FLIP = cells(-10, 0, 1940, 640, 20, 8, "flip");
const Change: React.FC = () => {
  const f = useCurrentFrame();
  const y = -1500 * (1 - ramp(f, -20, T.km, Easing.out(Easing.quad))), L = 470 - y, p = 0.12 + 0.88 * ramp(f, T.press - 30, T.high, Easing.inOut(Easing.quad)), fall = 1 - ramp(f, 10, T.km);
  const jit = p > 0.95 ? 3 * Math.sin(f * 2.3) : 0, ang = mix(-125, 122, p) + jit, sq = ramp(f, T.press, T.high);
  return (
    <>
      <RockRun y={5000 + y} palette={OLIVE} seed={5} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(6,24,60,0.55), rgba(6,24,60,0.15) 50%, rgba(4,16,50,0.6))" }} />
      <S>
        <g transform={`translate(0 ${L})`}>
          {FLIP.map((k, i) => { const d = Math.hypot(k.c[0] - 760, (k.c[1] - 230) * 1.3) / 1000, at = mix(T.rock, T.changes + 18, d), t = ramp(f, at, at + 7); return t <= 0 ? null : <g key={i} opacity={Math.min(1, t * 2)}><path d={k.d} fill={col(0.12 + k.l * 0.6, SAPPHIRE)} stroke="#6FB2FF" strokeWidth={2.5} strokeOpacity={0.6} /><path d={k.ridge} stroke="#D5EBFF" strokeWidth={2} opacity={0.25} /><path d={k.d} fill="#FFFFFF" opacity={0.9 * hit(f, at + 2, 5)} /></g>; })}
          <rect x={0} y={-4} width={1920} height={8} fill="#FFFFFF" /><rect x={0} y={-16} width={1920} height={32} fill="#7FC0FF" opacity={0.35} />
        </g>
        {Array.from({ length: 24 }, (_, i) => <rect key={i} x={random(`zx${i}`) * 1900} y={((random(`zy${i}`) * 1500 - f * 60) % 1500 + 1500) % 1500 - 200} width={3} height={260} fill="#DDEBFF" opacity={0.4 * fall} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * TAU + 0.52, r = mix(330, 205, sq) + 16 * Math.sin(f / 3); return sq > 0 && f < T.changes + 14 ? <g key={i} transform={`translate(${760 + Math.cos(a) * r * 1.15} ${700 + Math.sin(a) * r * 0.72}) rotate(${(a * 360) / TAU + 180})`} opacity={Math.min(1, sq * 3)}><path d="M -70 -20 H 6 V -48 L 66 0 L 6 48 V 20 H -70 Z" fill="#FFFFFF" stroke="#0A2A8C" strokeWidth={5} strokeLinejoin="round" /></g> : null; })}
        <g transform={`translate(420 ${L - 46}) scale(${1 + 0.07 * sq} ${1 - 0.1 * sq}) translate(-420 ${-(L - 46)})`}><Person x={420} y={L - 30 - 40 * fall} h={330} pose={fall > 0.4 ? "fall" : "float"} t={f} rot={9 * Math.sin(f / 24)} /></g>
        <g transform={`translate(1300 672) scale(${springAt(f, T.km - 28, 18, 120)})`}>
          <circle cy={10} r={196} fill="#000" opacity={0.3} /><circle r={192} fill="#0A1E4E" stroke="#EAF4FF" strokeWidth={14} />
          {Array.from({ length: 21 }, (_, i) => { const a = ((mix(-125, 122, i / 20) - 90) * TAU) / 360, r0 = i % 5 ? 150 : 136; return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * 168} y2={Math.sin(a) * 168} stroke={i > 15 ? "#FF6A4A" : "#FFFFFF"} strokeWidth={i % 5 ? 5 : 9} />; })}
          <g transform={`rotate(${ang})`}><path d="M -11 22 L 0 -146 L 11 22 Z" fill="#FF6A4A" /></g><circle r={22} fill="#EAF4FF" />
        </g>
        <Motes f={f} c="#CFE4FF" up={1 + 9 * fall} />
      </S>
    </>
  );
};

// 2. same atoms, tighter packing
const GRID = Array.from({ length: 80 }, (_, i) => [i % 5, Math.floor(i / 5) % 4, Math.floor(i / 20)]);
const Pack: React.FC = () => {
  const f = useCurrentFrame();
  const t = 0.35 * springAt(f, T.packed - 2, 13, 150) + 0.65 * springAt(f, T.tight - 2, 12, 150), a = 0.5 + f / 130, sc = 150;
  const loose = (g: number[]) => [(g[0] - 2) * sc, (g[1] - 1.5) * sc, (g[2] - 1.5) * sc];
  const tight = (g: number[]) => [(g[0] - 2.05 + 0.5 * ((g[1] + g[2]) % 2)) * 98, (g[1] - 1.5) * 82, (g[2] - 1.5) * 86];
  const P = GRID.map((g) => { const l = loose(g), k = tight(g); return turn(l.map((v, i) => mix(v, k[i], t) + (1 - t) * 5 * Math.sin(f / 3 + g[0] * 3 + g[1] * 5 + g[2] * 7 + i)), a, 0.36); });
  const box = (x: number, y: number, z: number) => { const c = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => turn([i * x, j * y, k * z], a, 0.36)))); return [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].map(([m, n]) => `M ${c[m][0]} ${c[m][1]} L ${c[n][0]} ${c[n][1]}`).join(" "); };
  const c = [mix(0, 1, t)];
  return (
    <>
      <Back c="radial-gradient(circle at 42% 46%, #3C7DE0 0%, #15429C 45%, #071B4A 100%)" />
      <S>
        <defs><Ball id="cz2" c={[col(c[0], ["#F2F7C8", "#E2F2FF"]), col(c[0], ["#93A83E", "#2F80F0"]), col(c[0], ["#333E12", "#08205E"])]} /></defs>
        <g stroke="#9CC6FF" strokeWidth={2} opacity={0.22}>{Array.from({ length: 17 }, (_, i) => <path key={i} d={`M ${800 + (i - 8) * 90} 700 L ${800 + (i - 8) * 420} 1080`} />)}{[700, 730, 775, 840, 930, 1050].map((y) => <path key={y} d={`M 0 ${y} H 1920`} />)}</g>
        <ellipse cx={800} cy={890} rx={mix(500, 330, t)} ry={mix(80, 55, t)} fill="#04102E" opacity={0.45} />
        <g transform="translate(800 520)">
          <path d={box(375, 300, 300)} stroke="#FFFFFF" strokeWidth={4} strokeDasharray="14 14" opacity={0.75} />
          {P.map((p, i) => ({ p, i })).sort((m, n) => m.p[2] - n.p[2]).map(({ p, i }) => <circle key={i} cx={p[0]} cy={p[1]} r={47 + p[2] / 60} fill="url(#cz2)" />)}
          {t > 0.05 ? <path d={box(mix(375, 256, t), mix(300, 172, t), mix(300, 180, t))} stroke="#BFE0FF" strokeWidth={6} opacity={ramp(t, 0.05, 0.4) * 0.9} /> : null}
          {[-1, 1].map((d) => <path key={d} transform={`translate(${d * (mix(640, 500, t) + 12 * Math.sin(f / 3))} 0) scale(${-d * springAt(f, T.packed - 8, 14, 150)} 1)`} d="M -90 -30 H 0 V -72 L 84 0 L 0 72 V 30 H -90 Z" fill="#FFFFFF" />)}
        </g>
        <Rings f={f} at={[T.packed + 2, T.tight + 2]} x={800} y={520} c="#CFE6FF" v={26} w={12} life={24} />
      </S>
    </>
  );
};

// 3, 6. true-scale slice of the Earth with the zone lit
const TOP = 130, BIG = 3600;
const Slice: React.FC<{ r: number; lit: number; id: string; top?: number }> = ({ r, lit, id, top = TOP }) => {
  const f = useCurrentFrame(), cy = top + r, z0 = depthR(r, 410), z1 = depthR(r, 660), big = ramp(r, 1200, BIG);
  return (
    <S>
      <EarthCut id={id} cx={800} cy={cy} r={r} colors={BLUEARTH} glow={0.45} crustPx={mix(5, 14, big)} />
      <g fill="none" stroke="#BBD8FF">{[800, 1100, 1500, 2000].map((d) => <circle key={d} cx={800} cy={cy} r={depthR(r, d)} strokeWidth={2.5} strokeDasharray="4 18" opacity={0.35 * big} strokeDashoffset={-f} />)}</g>
      <defs><linearGradient id={`${id}h`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FF7A2E" stopOpacity={0} /><stop offset="1" stopColor="#FF7A2E" stopOpacity={0.62} /></linearGradient></defs>
      <rect x={0} y={560} width={1920} height={520} fill={`url(#${id}h)`} opacity={big} />
      {big > 0.3 ? <g fill="none" stroke="#FFB27A" strokeWidth={7} strokeLinecap="round" opacity={0.3 * big}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${60 + i * 380} 1080 q -20 -210 110 -290 q 130 -60 150 70 q 10 120 -90 110`} strokeDasharray="60 26" strokeDashoffset={-f * 1.6} />)}</g> : null}
      <circle cx={800} cy={cy} r={(z0 + z1) / 2} fill="none" stroke="#28A0FF" strokeWidth={z0 - z1} opacity={lit} />
      <circle cx={800} cy={cy} r={(z0 + z1) / 2} fill="none" stroke="#8FD8FF" strokeWidth={(z0 - z1) * 1.6} opacity={lit * (0.14 + 0.06 * Math.sin(f / 7))} />
      {big > 0.3 ? <g opacity={lit}>{Array.from({ length: 46 }, (_, i) => { const a = (random(`sg${i}`) - 0.5) * 0.56, d = mix(z1 + 16, z0 - 16, random(`sd${i}`)); return <Star key={i} x={800 + Math.sin(a) * d} y={cy - Math.cos(a) * d} r={6 + 15 * Math.abs(Math.sin(f / 11 + i))} o={0.8} c="#E6F6FF" />; })}</g> : null}
      <g fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.35 + 0.65 * lit}><circle cx={800} cy={cy} r={z0} /><circle cx={800} cy={cy} r={z1} /></g>
      {big > 0.4 ? <g opacity={ramp(big, 0.4, 0.8)}>
        {Array.from({ length: 26 }, (_, i) => { const x = 40 + i * 74 + 24 * random(`hx${i}`), y = cy - Math.sqrt(r * r - (x - 800) ** 2), h = 20 + 26 * random(`hh${i}`); return Math.abs(x - 800) < 60 ? null : i % 3 ? <path key={i} d={`M ${x} ${y - h - 14} l 13 ${h + 16} h -26 z`} fill="#7FD0A0" /> : <g key={i}><rect x={x - 15} y={y - h} width={30} height={h + 3} fill="#EAF2FF" /><path d={`M ${x - 21} ${y - h} l 21 -18 l 21 18 z`} fill="#FF9A6A" /></g>; })}
      </g> : null}
    </S>
  );
};
const arcY = (x: number, km: number) => { const R = depthR(BIG, km); return TOP + BIG - Math.sqrt(R * R - (x - 800) ** 2); };
const ZONEY = arcY(800, 535);
const Name: React.FC = () => {
  const f = useCurrentFrame(), z = ramp(f, T.called + 2, T.name - 1);
  const r = 400 * (BIG / 400) ** z;
  return <><Back /><S><Motes f={f} c="#DCEBFF" up={0.2} /></S><Slice id="cz3" r={r} top={mix(90, TOP, z)} lit={0.25 + 0.75 * springAt(f, T.name - 4, 14, 120)} /></>;
};
const Return: React.FC = () => {
  const f = useCurrentFrame(), up = ramp(f, T.it - 2, T.it + 13), dn = ramp(f, T.here - 9, T.here + 5, in2), y = dn > 0 ? mix(TOP - 40, ZONEY, dn) : mix(480, TOP - 40, up), R = mix(150, 34, up), land = springAt(f, T.here + 4, 10, 140);
  return (
    <>
      <Back /><Slice id="cz6" r={BIG} lit={0.35 + 0.65 * land} />
      <S>
        <line x1={800} y1={TOP - 40} x2={800} y2={Math.max(TOP - 40, y)} stroke="#FFFFFF" strokeWidth={9} strokeDasharray="2 20" strokeLinecap="round" opacity={dn > 0 ? 1 : 0} />
        {dn > 0 && dn < 1 ? <path d={`M ${800 - 26} ${y} L 800 ${y - 210 * dn} L ${800 + 26} ${y} Z`} fill="#8FD8FF" opacity={0.7} /> : null}
        <Rings f={f} at={[T.here + 5, T.here + 13]} x={800} y={ZONEY} c="#FFFFFF" v={11} life={34} />
        <circle cx={800} cy={y} r={R * 2.2} fill="#8FD8FF" opacity={0.3} /><Facet x={800} y={y} r={R * (1 + 0.6 * land)} n={7} wob={0.25} pal={SAPPHIRE} a={f / 30} t={f} />
        <Star x={790} y={y - 20} r={130 * hit(f, T.here + 5, 8)} />
      </S>
    </>
  );
};

// 4. the battered little diamond from Brazil
const STONE: Pt[] = [[-46, -20], [-30, -52], [2, -46], [16, -60], [44, -36], [40, -8], [54, 14], [30, 48], [4, 44], [-16, 58], [-44, 32], [-38, 8]];
const Lab: React.FC = () => {
  const f = useCurrentFrame(), z = ramp(f, T.inside + 8, T.tiny + 8), s = mix(1, 4.4, z), lens = springAt(f, T.inside - 4, 17, 90);
  const white = { ...EXPLORER, jacket: "#F4F8FC", pants: "#31415E", hat: "", hair: "#3A2418" }, dx = 900, dy = 664, kx = mix(800, 1010, z);
  const map = (p: Pt[]): Pt[] => p.map(([lo, la]) => [(lo + 82) * 9.6, (13 - la) * 9.6]), pin = map([[-59, -11.4]])[0];
  const card = springAt(f, T.brazil - 4, 15, 150);
  return (
    <>
      <Cam x={960 + (dx - kx) * 0 + mix(0, dx + (960 - kx) / s - 960, z)} y={mix(540, dy + 14, z)} s={s}>
        <Back c="linear-gradient(#0F3274, #2C66BE 60%, #1B4A94)" />
        <S>
          <defs><linearGradient id="cz4l" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#EAF6FF" stopOpacity={0.6} /><stop offset="1" stopColor="#EAF6FF" stopOpacity={0.06} /></linearGradient><linearGradient id="cz4t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#E3EEF8" /><stop offset="0.1" stopColor="#A9C2DC" /><stop offset="1" stopColor="#3D5E8C" /></linearGradient></defs>
          {[60, 330, 1330, 1600].map((x, i) => <g key={x}><rect x={x} y={90} width={230} height={300} rx={10} fill="#0B285E" /><rect x={x} y={236} width={230} height={9} fill="#5E8FD0" />{[0, 1, 2, 3].map((k) => <g key={k}><rect x={x + 18 + k * 52} y={160 + ((i + k) % 3) * 12} width={34} height={76 - ((i + k) % 3) * 12} rx={8} fill={["#8FD8FF", "#4F9BEF", "#C9E6FF", "#3672C8"][(i + k) % 4]} opacity={0.75} /><rect x={x + 18 + k * 52} y={300 + ((i * k) % 3) * 14} width={34} height={90 - ((i * k) % 3) * 14} rx={5} fill={["#D9E8F7", "#6FA8E6", "#9CC4F0"][(i + k) % 3]} opacity={0.6} /></g>)}</g>)}
          <path d="M 820 0 H 980 L 1240 720 H 560 Z" fill="url(#cz4l)" />
          <Person x={520} y={905} h={560} outfit={white} lamp={false} pose="lookdown" t={f} /><Person x={1390} y={905} h={530} outfit={{ ...white, hair: "#B9763A", skin: "#8A5A3C" }} lamp={false} pose="lookdown" t={f + 20} flip />
          <rect x={0} y={720} width={1920} height={360} fill="url(#cz4t)" /><rect x={0} y={720} width={1920} height={10} fill="#FFFFFF" opacity={0.7} />
          <g>
            <path d="M 1010 720 V 420 Q 1010 330 930 320" fill="none" stroke="#D9E4EE" strokeWidth={52} strokeLinecap="round" /><rect x={780} y={696} width={300} height={34} rx={14} fill="#8FA5BC" /><rect x={810} y={674} width={190} height={14} rx={5} fill="#EAF6FF" /><rect x={990} y={600} width={70} height={56} rx={28} fill="#6F88A4" />
            <g transform={`translate(0 ${-90 * z * 1.6 + 26 * lens})`}><rect x={860} y={250} width={80} height={190} rx={14} fill="#F2F7FB" /><rect x={872} y={150} width={56} height={110} rx={10} fill="#22395E" /><path d="M 866 440 h 68 l -14 74 h -40 z" fill="#8FA5BC" /><rect x={884} y={512} width={32} height={42} rx={5} fill="#22395E" /></g>
          </g>
          <radialGradient id="cz4h"><stop offset="0" stopColor="#FFF4D0" stopOpacity={0.85} /><stop offset="1" stopColor="#FFF4D0" stopOpacity={0} /></radialGradient><circle cx={dx} cy={dy - 16} r={90} fill="url(#cz4h)" />
          {Array.from({ length: 21 }, (_, i) => <rect key={i} x={dx - 60 + i * 6 - 0.6} y={675} width={1.2} height={i % 5 ? 4 : 8} fill="#22395E" />)}
          <g transform={`translate(${dx} ${dy - 17}) scale(0.44) rotate(${8 * Math.sin(f / 30)})`} strokeLinejoin="round">
            <ellipse cx={0} cy={60} rx={60} ry={8} fill="#0B285E" opacity={0.35} />
            <path d={line(STONE)} fill="#8A6A44" stroke="#5B4228" strokeWidth={4} />
            {STONE.map((p, i) => <path key={i} d={line([p, STONE[(i + 1) % 12], [(i % 3) * 9 - 8, (i % 4) * 7 - 12]])} fill={col(random(`bs${i}`), BROWN)} opacity={0.92} />)}
            {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={(random(`px${i}`) - 0.5) * 66} cy={(random(`py${i}`) - 0.5) * 70} rx={2 + 5 * random(`pr${i}`)} ry={2 + 2 * random(`pr${i}`)} fill="#3E2C1A" opacity={0.55} />)}
            <path d="M -28 -8 L -8 6 L -14 24 M 14 -34 L 20 -12 L 36 -6" stroke="#3E2C1A" strokeWidth={2.4} fill="none" /><Star x={-16} y={-28} r={26 * Math.max(0, Math.sin(f / 9)) ** 5} />
          </g>
        </S>
      </Cam>
      {card > 0.01 ? <S><g transform={`translate(${mix(-600, 130, card)} 170) rotate(${-2 + 4 * (1 - card)})`}>
        <rect x={10} y={16} width={500} height={690} rx={30} fill="#04102E" opacity={0.4} /><rect width={500} height={690} rx={30} fill="#D5ECFB" stroke="#FFFFFF" strokeWidth={8} />
        {[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 8 ${i * 115} H 492 M ${i * 84} 8 V 682`} stroke="#A9D0EA" strokeWidth={2.5} />)}
        <g transform="translate(8 14)"><path d={line(map(SAMERICA))} fill="#F4F0E2" stroke="#7FA3BE" strokeWidth={3} /><path d={line(map(BRAZIL))} fill="#2FA36B" stroke="#14693F" strokeWidth={4} strokeLinejoin="round" />
          <Rings f={f} at={[T.brazil + 4]} x={pin[0]} y={pin[1]} c="#0D47B8" v={5} w={7} life={26} />
          <g transform={`translate(${pin[0]} ${pin[1] - 160 * (1 - springAt(f, T.brazil, 12, 160))})`}><path d="M 0 0 C -12 -34 -36 -46 -36 -76 A 36 36 0 0 1 36 -76 C 36 -46 12 -34 0 0 Z" fill="#0D47B8" stroke="#FFFFFF" strokeWidth={5} /><circle cy={-76} r={14} fill="#FFFFFF" /></g></g>
      </g></S> : null}
    </>
  );
};

// 5. inside it, a blue speck
const Scope: React.FC = () => {
  const f = useCurrentFrame(), z = ramp(f, T.speck - 3, T.ring - 4), s = 0.5 * 9 ** z;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 42% 44%, #1C4FA8 30%, #0A2560 60%, #051334 100%)" }} />
      <S>
        <defs><clipPath id="cz5"><circle cx={800} cy={480} r={404} /></clipPath><radialGradient id="cz5b" cx="0.4" cy="0.35"><stop offset="0" stopColor="#FFF3D8" /><stop offset="0.6" stopColor="#DDBE8C" /><stop offset="1" stopColor="#8E6B40" /></radialGradient></defs>
        {Array.from({ length: 36 }, (_, i) => <line key={i} x1={800} y1={480 - 440} x2={800} y2={480 - (i % 3 ? 456 : 474)} transform={`rotate(${i * 10 + f / 6} 800 480)`} stroke="#8FC4FF" strokeWidth={6} />)}
        <circle cx={800} cy={480} r={424} fill="#05122E" />
        <g clipPath="url(#cz5)"><rect x={390} y={70} width={820} height={820} fill="url(#cz5b)" />
          <g transform={`translate(800 480) scale(${s}) rotate(${z * 14})`}>
            {Array.from({ length: 34 }, (_, i) => { const a = random(`ia${i}`) * TAU, d = 60 + 720 * random(`id${i}`), w = 10 + 60 * random(`iw${i}`); return <path key={i} d={line([[Math.cos(a) * d, Math.sin(a) * d], [Math.cos(a) * d + w, Math.sin(a) * d - w * 0.5], [Math.cos(a) * d + w * 1.3, Math.sin(a) * d + w * 0.5]])} fill={i % 3 ? "#A98250" : "#FFF9E8"} opacity={0.4} />; })}
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-700} ${-400 + i * 190} L ${-80 + i * 30} ${-190 + i * 100} L 700 ${-330 + i * 210}`} stroke="#8E6B40" strokeWidth={2.5} fill="none" opacity={0.45} />)}
            <radialGradient id="cz5h"><stop offset="0.4" stopColor="#4F9BEF" stopOpacity={0.75} /><stop offset="1" stopColor="#4F9BEF" stopOpacity={0} /></radialGradient><circle r={70} fill="url(#cz5h)" /><Facet x={0} y={0} r={38} n={7} wob={0.25} pal={SAPPHIRE} a={0.4} t={f} />
          </g>
          <circle cx={800} cy={480} r={404} fill="none" stroke="#2E1E0C" strokeOpacity={0.35} strokeWidth={50} /><path d="M 480 330 A 360 360 0 0 1 700 140" fill="none" stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" opacity={0.55} />
        </g>
        <g stroke="#0A2C52" strokeWidth={5} opacity={springAt(f, T.speck, 14, 140)}><path d="M 400 480 H 560 M 1040 480 H 1200 M 800 80 V 230" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${420 + i * 24} 468 v 24 M ${1060 + i * 24} 468 v 24`} />)}</g>
        <Star x={730} y={400} r={170 * hit(f, T.ring - 3, 9)} />
      </S>
    </>
  );
};

// 7. the grain as a jar: 1.5 % water
const JAR: Pt[] = [[-150, -290], [150, -290], [235, -120], [215, 180], [120, 300], [-120, 300], [-220, 170], [-235, -130]];
const Jar: React.FC = () => {
  const f = useCurrentFrame(), t = ramp(f, T.pct - 2, T.pctE - 2), lv = 295 - 9 * t, drop = ramp(f, T.water - 4, T.pct, in2), pct = (1.5 * t).toFixed(1), w = 4 * Math.sin(f / 5) * (1 - 0.7 * ramp(f, T.pctE, T.weight)), dip = springAt(f, T.weight - 2, 9, 130);
  return (
    <>
      <Back c="radial-gradient(circle at 30% 42%, #5C9CF2 0%, #1C50B4 45%, #081F58 100%)" />
      <S>
        <defs><clipPath id="cz7"><path d={line(JAR)} /></clipPath><linearGradient id="cz7g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#A9DBFF" /><stop offset="0.4" stopColor="#2F7BEB" /><stop offset="1" stopColor="#0A2A8C" /></linearGradient></defs>
        <rect x={0} y={860} width={1920} height={220} fill="#061A48" /><rect x={0} y={860} width={1920} height={8} fill="#8FC4FF" opacity={0.7} />
        <g transform={`translate(430 ${8 * dip})`}>
          <path d="M -290 796 h 580 l 40 70 h -660 z" fill="#DCE9F6" /><rect x={-270} y={776} width={540} height={24} rx={12} fill="#FFFFFF" /><rect x={-90} y={810} width={180} height={42} rx={10} fill="#0A2560" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-76 + i * 18} y={822} width={8} height={18} fill={i <= 1 + dip * 5 ? "#7FF0FF" : "#24468C"} />)}
          <g transform="translate(0 474)" strokeLinejoin="round">
            <path d={line(JAR)} fill="url(#cz7g)" opacity={0.75} />
            <g clipPath="url(#cz7)">
              {JAR.map((p, i) => <path key={i} d={line([p, JAR[(i + 1) % 8], [(i % 2) * 50 - 25, (i % 3) * 40 - 60]])} fill={col(random(`jr${i}`), SAPPHIRE)} opacity={0.42} />)}
              <path d={`M -260 ${lv + w * 0.5} Q -120 ${lv - w} 0 ${lv} T 260 ${lv + w * 0.4} V 310 H -260 Z`} fill="#8FFCFF" opacity={t > 0 ? 1 : 0} />
            </g>
            <path d={line(JAR)} fill="none" stroke="#FFFFFF" strokeWidth={6} /><path d="M -170 -110 L -112 -245" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.8} />
            <rect x={-172} y={-318} width={344} height={34} rx={14} fill="#EAF4FF" />
          </g>
          {drop > 0 && drop < 1 ? <path transform={`translate(0 ${mix(130, 765, drop)})`} d="M 0 -44 C 16 -14 28 0 28 16 A 28 28 0 0 1 -28 16 C -28 0 -16 -14 0 -44 Z" fill="#8FFCFF" stroke="#FFFFFF" strokeWidth={4} /> : null}
        </g>
        {t > 0 ? <g opacity={ramp(f, T.pct, T.pct + 6)}><path d="M 566 758 L 800 580 M 566 784 L 800 830" stroke="#FFFFFF" strokeWidth={5} /><circle cx={540} cy={770} r={30} fill="none" stroke="#FFFFFF" strokeWidth={6} />
          <clipPath id="cz7m"><circle cx={890} cy={706} r={150} /></clipPath><g clipPath="url(#cz7m)"><rect x={740} y={556} width={300} height={300} fill="#2F7BEB" /><path d="M 740 556 L 900 700 L 1040 580 M 900 700 L 840 860" stroke="#A9DBFF" strokeWidth={5} opacity={0.6} fill="none" /><path d={`M 730 ${800 - 62 * t + w * 3} Q 810 ${800 - 62 * t - w * 4} 890 ${800 - 62 * t} T 1050 ${800 - 62 * t + w * 2} V 802 H 730 Z`} fill="#8FFCFF" /><rect x={730} y={800} width={320} height={70} fill="#EAF4FF" /></g><circle cx={890} cy={706} r={150} fill="none" stroke="#FFFFFF" strokeWidth={14} /></g> : null}
        <Motes f={f} c="#EAF4FF" />
      </S>
      <Chip text={`${pct}% WATER`} x={1140} y={300} at={T.pct - 1} size={108} tone="ice" />
      <Chip text="BY WEIGHT" x={1140} y={440} at={T.weight - 4} size={64} tone="blue" />
    </>
  );
};

// 8. nobody swims in this
const SLAB = cells(-20, 640, 1960, 460, 13, 4, "slab8");
const Swim: React.FC = () => {
  const f = useCurrentFrame(), j = T.swim - 24, h = T.swim + 2, u = clamp01((f - j) / (h - j)), v = clamp01((f - h) / 17), fly = f >= j;
  const x = fly ? (f < h ? mix(500, 860, u) : mix(860, 1130, v)) : 480, y = fly ? (f < h ? 380 - 520 * u + 780 * u * u : 640 - 640 * v * (1 - v)) : 380;
  const rot = fly ? (f < h ? mix(0, 165, u) : mix(165, 450, v)) : 0, bend = fly ? 24 * Math.exp(-(f - j) / 7) * Math.cos((f - j) * 1.3) : 6 * Math.sin(f / 3), done = f >= h + 17;
  const suit = { ...EXPLORER, pants: "#E2A37C", hat: "#FFC53A" };
  return (
    <>
      <Back c="linear-gradient(#5FA2F2 0%, #BFE0FF 58%, #1B4FB0 60%)" />
      <S>
        {[[1180, 210, 120], [330, 150, 90], [1010, 420, 70]].map(([a, b, r], i) => <g key={i} fill="#FFFFFF" opacity={0.4}><circle cx={a + f / 5} cy={b} r={r} /><circle cx={a + r + f / 5} cy={b + 22} r={r * 0.75} /><circle cx={a - r + f / 5} cy={b + 26} r={r * 0.7} /></g>)}
        {SLAB.map((k, i) => <g key={i}><path d={k.d} fill={col(0.15 + 0.65 * k.l + 0.1 * Math.sin(f / 14 + i), SAPPHIRE)} stroke="#A9DBFF" strokeWidth={3} strokeOpacity={0.55} /><path d={k.ridge} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.3} /></g>)}
        <path d="M 0 636 H 1920" stroke="#FFFFFF" strokeWidth={9} opacity={0.85} />
        {[270, 700, 1090, 1440].map((a, i) => <Star key={a} x={a} y={760 + (i % 2) * 110} r={46 * Math.max(0, Math.sin(f / 9 + i * 2)) ** 4} />)}
        <path d="M 60 640 V 420 M 190 640 V 420 M 60 480 H 190 M 60 540 H 190 M 60 600 H 190" stroke="#F2F7FB" strokeWidth={14} strokeLinecap="round" /><path d={`M 20 404 Q 280 396 540 ${396 + bend}`} fill="none" stroke="#FFFFFF" strokeWidth={26} strokeLinecap="round" /><path d={`M 20 414 Q 280 406 540 ${406 + bend}`} fill="none" stroke="#9CB8D8" strokeWidth={8} strokeLinecap="round" />
        <ellipse cx={x} cy={652} rx={90} ry={12} fill="#04102E" opacity={fly ? 0.35 : 0} />
        <Person x={x} y={f < h && fly ? y + 100 : y + (fly ? 20 * (1 - v) : bend)} h={230} pose={done ? "stand" : fly ? "fall" : "stand"} rot={done ? 450 : rot} t={f * 2} outfit={suit} lamp={false} />
        {Array.from({ length: 9 }, (_, i) => { const a = -Math.PI * (0.08 + (0.84 * i) / 8), d = 60 + 200 * ramp(f, h, h + 12, out3); return f >= h && f < h + 14 ? <path key={i} transform={`translate(${860 + Math.cos(a) * d} ${636 + Math.sin(a) * d}) rotate(${(a * 360) / TAU + 90})`} d="M 0 -34 L 10 14 L 0 26 L -10 14 Z" fill={i % 2 ? "#FFD84A" : "#FFFFFF"} opacity={1 - ramp(f, h + 5, h + 14)} /> : null; })}
      </S>
      <Chip text="NOT LIQUID" x={1190} y={200} at={q("liquid") - 2} size={92} tone="blue" />
    </>
  );
};

// 9. OH groups click into the gaps
const HEX = (() => { const s = 118, n: Pt[] = [], c: Pt[] = [], b: [Pt, Pt][] = [], w = s * Math.sqrt(3); for (let j = -1; j < 8; j++) for (let i = -1; i < 11; i++) { const x = i * w + (j % 2 ? w / 2 : 0), y = j * s * 1.5; c.push([x, y]); const A: Pt = [x, y - s], B: Pt = [x + w / 2, y - s / 2], D: Pt = [x + w / 2, y + s / 2]; n.push(A, B); b.push([A, B], [B, D], [A, [x - w / 2, y - s / 2]]); } return { n, c, b }; })();
const Locked: React.FC = () => {
  const f = useCurrentFrame(), k = 1 + 0.0022 * (f - T.its), slots = useMemo(() => HEX.c.map((c, i) => ({ c, i })).filter(({ c, i }) => i % 3 === 0 && c[0] > 60 && c[0] < 1880 && c[1] > 60 && c[1] < 1060).sort((m, n) => Math.hypot(m.c[0] - 800, m.c[1] - 480) - Math.hypot(n.c[0] - 800, n.c[1] - 480)), []);
  return (
    <>
      <Back c="radial-gradient(circle at 42% 44%, #2E74DC 0%, #103C98 55%, #071B4A 100%)" />
      <S><defs><Ball id="cz9b" c={["#D8EEFF", "#3F8CF5", "#0A2A8C"]} /><Ball id="cz9o" c={["#FFD9CC", "#FF5B3C", "#8E1C10"]} /><Ball id="cz9h" c={["#FFFFFF", "#F2F6FA", "#94A8BE"]} /></defs>
        <g transform={`translate(800 480) rotate(-4) scale(${k * 1.08}) translate(-800 -480)`}>
          <g stroke="#A9D2FF" strokeWidth={15} strokeLinecap="round">{HEX.b.map(([p, r], i) => <line key={i} x1={p[0]} y1={p[1]} x2={r[0]} y2={r[1]} />)}</g>
          {HEX.n.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={33} fill="url(#cz9b)" />)}
          {slots.map(({ c, i }, m) => { const at = T.its - 4 + Math.min(m, 3) * 9 + Math.max(0, m - 3) * 2.2, t = springAt(f, at, 13, 170), a = random(`oh${i}`) * TAU, d = 760 * (1 - t); return <g key={i}>
            <circle cx={c[0]} cy={c[1]} r={74 + 40 * (1 - hit(f, at + 5, 6))} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={hit(f, at + 5, 7)} />
            {t > 0 ? <g transform={`translate(${c[0] + Math.cos(a) * d} ${c[1] + Math.sin(a) * d}) rotate(${a * 57 + 220 * (1 - t) + 5 * Math.sin(f / 4 + i)})`}><line x1={0} y1={0} x2={54} y2={0} stroke="#FFFFFF" strokeWidth={12} /><circle r={44} fill="url(#cz9o)" /><circle cx={56} r={26} fill="url(#cz9h)" /><g fontFamily={sans} /></g> : null}</g>; })}
        </g>
      </S>
      <Chip text="LOCKED IN" x={800} y={850} at={T.crystal - 2} size={92} tone="ice" />
    </>
  );
};

// 10. the whole zone, filled
const Whole: React.FC = () => {
  const f = useCurrentFrame(), z = ramp(f, T.but, T.enorm + 4), r = 2600 * (400 / 2600) ** z, cy = mix(130, 90, z) + r, fill = ramp(f, T.all, T.wet), R = (depthR(r, 410) + depthR(r, 660)) / 2, W = depthR(r, 410) - depthR(r, 660), sweep = ramp(f, T.but + 6, T.enorm + 14);
  const lvl = mix(cy + R + 30, cy - R - 30, fill);
  return (
    <>
      <Back /><S>
        <defs><clipPath id="cz10"><rect x={-3000} y={lvl} width={8000} height={9000} /></clipPath></defs>
        <g fill="none" stroke="#9CC6FF" strokeWidth={2} opacity={0.3}>{[470, 560, 670, 800, 950].map((q0) => <circle key={q0} cx={800} cy={490} r={q0} strokeDasharray="4 14" strokeDashoffset={f} />)}</g>
        <circle cx={800} cy={cy} r={r + 14} fill="#8FC8FF" opacity={0.35} /><EarthCut id="cz10e" cx={800} cy={cy} r={r} colors={BLUEARTH} glow={0.5} crustPx={5} />
        <circle cx={800} cy={cy} r={R} fill="none" stroke="#5E93E8" strokeWidth={W * 1.15} pathLength={1} strokeDasharray={`${sweep} 1`} transform={`rotate(-90 800 ${cy})`} />
        <g clipPath="url(#cz10)"><circle cx={800} cy={cy} r={R} fill="none" stroke="#7FF6FF" strokeWidth={W * 2.6} opacity={0.35} /><circle cx={800} cy={cy} r={R} fill="none" stroke="#7FF6FF" strokeWidth={W * 1.25} /></g>
        {fill > 0 && fill < 1 ? [-1, 1].map((d) => { const dy = lvl - cy, x = Math.sqrt(Math.max(0, R * R - dy * dy)); return <g key={d}><circle cx={800 + d * x} cy={lvl} r={34} fill="#CFFFFF" opacity={0.6} /><circle cx={800 + d * x} cy={lvl} r={15} fill="#FFFFFF" /></g>; }) : null}
        {fill > 0.98 ? Array.from({ length: 14 }, (_, i) => <Star key={i} x={800 + Math.cos(i * 0.449) * R} y={cy + Math.sin(i * 0.449) * R} r={34 * Math.max(0, Math.sin(f / 5 + i * 1.9)) ** 3} />) : null}
        <Motes f={f} c="#DCEBFF" up={0.3} />
      </S>
    </>
  );
};
const WAVE = (x: number, w: number, y: number, a: number, f: number) => `M ${x} ${y} ` + Array.from({ length: 6 }, (_, i) => `q ${w / 24} ${a * Math.sin(f / 5 + i)} ${w / 12} 0 t ${w / 12} 0`).join(" ");
const Balance: React.FC = () => {
  const f = useCurrentFrame(), pour = ramp(f, T.every - 10, T.surf - 8, Easing.inOut(Easing.quad)), bal = ramp(f, T.every + 6, T.surf), drop = ramp(f, T.one - 6, T.one + 10, in2);
  const wob = f > T.dont ? 5 * Math.sin((f - T.dont) / 3.2) * Math.exp(-(f - T.know) / 40) : 1.1 * Math.sin(f / 6) * (1 - bal), ang = -11 * (1 - bal) + wob, a = (ang * TAU) / 360, L = 400, py = 300;
  const end = (d: number): Pt => [800 + d * L * Math.cos(a), py + d * L * Math.sin(a)], [lx, ly] = end(-1), [rx, ry] = end(1);
  const G: Pt = [1395, 180], land = [AFRICA, SAMERICA, EUROPE].map((p) => line(globe(p, G[0], G[1], 120, -18 + (f - T.hold) / 8, 6)));
  const hang = (x: number, y: number) => <path d={`M ${x} ${y} L ${x - 165} ${y + 300} M ${x} ${y} L ${x + 165} ${y + 300}`} stroke="#DCEBFF" strokeWidth={6} />;
  return (
    <>
      <Back c="radial-gradient(circle at 42% 38%, #4C8FF0 0%, #1A4CB0 45%, #071B4A 100%)" />
      <S><g transform={`translate(0 ${drop * 1100}) rotate(${drop * 9} 800 500)`}>
        <defs><clipPath id="cz11g"><circle cx={G[0]} cy={G[1]} r={120} /></clipPath><radialGradient id="cz11s" cx="0.35" cy="0.3"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} /><stop offset="1" stopColor="#04102E" stopOpacity={0.6} /></radialGradient><linearGradient id="cz11w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7FF6FF" /><stop offset="1" stopColor="#1C7FE0" /></linearGradient></defs>
        <rect x={0} y={905} width={1920} height={200} fill="#061A48" /><path d={`M 780 ${py} h 40 l 14 590 h -68 z`} fill="#EAF4FF" /><path d="M 640 905 q 20 -46 90 -46 h 140 q 70 0 90 46 z" fill="#C2D8F0" />
        <g transform={`rotate(${ang} 800 ${py})`}><path d={`M ${800 - L - 20} ${py} Q 800 ${py - 54} ${800 + L + 20} ${py} Q 800 ${py + 14} ${800 - L - 20} ${py} Z`} fill="#FFFFFF" /></g><circle cx={800} cy={py - 14} r={30} fill="#FFC75A" stroke="#FFFFFF" strokeWidth={7} />
        {hang(lx, ly)}{hang(rx, ry)}
        <g transform={`translate(${lx} ${ly + 300})`}>
          <path d="M -190 0 H 190 Q 170 52 0 56 Q -170 52 -190 0 Z" fill="#C2D8F0" />
          <path d="M -150 -6 A 260 260 0 0 1 150 -6 L 112 -98 A 200 200 0 0 0 -112 -98 Z" transform="translate(0 0)" fill="#1450D0" stroke="#A9DBFF" strokeWidth={6} strokeLinejoin="round" />
          {Array.from({ length: 11 }, (_, i) => <path key={i} transform={`translate(${-112 + (i % 6) * 44 + (i > 5 ? 22 : 0)} ${i > 5 ? -84 - 8 * Math.sin(i) : -40}) scale(${0.8 + 0.12 * Math.sin(f / 6 + i)})`} d="M 0 -20 C 7 -7 13 0 13 8 A 13 13 0 0 1 -13 8 C -13 0 -7 -7 0 -20 Z" fill="#8FFCFF" />)}
        </g>
        <g transform={`translate(${rx} ${ry + 300})`}>
          <path d={`M -140 ${-10 - 200 * pour} H 140 V -4 H -140 Z`} fill="url(#cz11w)" />{pour > 0 ? <path d={WAVE(-140, 280, -10 - 200 * pour, 16 * (1 - bal) + 4, f)} fill="none" stroke="#FFFFFF" strokeWidth={6} /> : null}
          <path d="M -146 -236 V 0 H 146 V -236" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" /><path d="M -190 0 H 190 Q 170 52 0 56 Q -170 52 -190 0 Z" fill="#C2D8F0" />
        </g>
        {pour > 0 && pour < 1 ? <path d={`M ${G[0] - 78} ${G[1] + 74} Q ${rx + 10} ${G[1] + 130} ${rx + 6 * Math.sin(f)} ${ry + 290 - 200 * pour} h 44 Q ${rx + 60} ${G[1] + 170} ${G[0] + 6} ${G[1] + 112} Z`} fill="url(#cz11w)" stroke="#CFFFFF" strokeWidth={4} /> : null}
        <circle cx={G[0]} cy={G[1]} r={128} fill="#A9DBFF" opacity={0.6} /><circle cx={G[0]} cy={G[1]} r={120} fill="#9A7B58" />
        <g clipPath="url(#cz11g)">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${G[0] - 120} ${G[1] - 90 + i * 38} q 60 ${i % 2 ? 22 : -18} 120 0 t 120 0`} fill="none" stroke="#6B5238" strokeWidth={6} />)}<circle cx={G[0]} cy={G[1]} r={120} fill="#1C7FE0" opacity={1 - pour} />{land.map((d, i) => <path key={i} d={d} fill="#58A862" stroke="#E9E2B8" strokeWidth={2.5} strokeLinejoin="round" />)}</g>
        <circle cx={G[0]} cy={G[1]} r={120} fill="url(#cz11s)" />
      </g></S>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${drop * 1100}px)` }}>
        <Chip text="IN THE ZONE" x={400} y={820} at={T.hold - 2} size={52} tone="navy" /><Chip text="ALL OCEANS" x={1200} y={820} at={T.every - 2} size={52} tone="navy" />
      </div>
    </>
  );
};
const Stamp: React.FC = () => {
  const f = useCurrentFrame(), at = T.know; if (f < at - 3) return null;
  const s = 1 + 1.6 * (1 - ramp(f, at - 3, at + 2, in2)), y = 1100 * ramp(f, T.one - 6, T.one + 8, in2);
  return <div data-qa="stamp" style={{ position: "absolute", left: 800, top: 500 + y, transform: `translate(-50%,-50%) rotate(-11deg) scale(${s})`, opacity: ramp(f, at - 3, at), fontFamily: sans, fontWeight: 600, fontSize: 270, lineHeight: 1, letterSpacing: "0.04em", color: "#D92B1E", background: "#FFF8EC", border: "18px solid #D92B1E", borderRadius: 34, padding: "22px 60px", boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>IF</div>;
};

// 12. one grain, alone
const Alone: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 41.7% 45%, #FFFFFF 0%, #DCEEFC 30%, #9CC6EC 75%, #6FA3D8 100%)" }} />
      <S><ellipse cx={800} cy={540} rx={64} ry={9} fill="#0A2C52" opacity={0.35} /><Facet x={800} y={490 - 6 * Math.sin((f - T.one) / 9)} r={44} n={7} wob={0.25} pal={SAPPHIRE} a={f / 60} t={f} /><Star x={786} y={470} r={74 * hit(f, T.one + 14, 9)} /></S>
    </>
  );
};

// 13. an ocean under your street, inside the rock
const HOUSES = Array.from({ length: 17 }, (_, i) => ({ x: i * 116 - 20, w: 92 + 20 * random(`cw${i}`), h: 74 + 130 * random(`ch${i}`), c: ["#F2D7B8", "#E88F6A", "#C9DCEB", "#F4EBDD", "#8FB0CC"][i % 5] }));
const GRAINS = cells(-10, 640, 1940, 440, 18, 5, "under");
const Under: React.FC = () => {
  const f = useCurrentFrame(), z = ramp(f, T.worth - 6, T.beneath - 2), G = 262, glow = ramp(f, T.worth, T.beneath), lineT = ramp(f, T.beneath - 2, T.beneath + 20), o = ramp(f, T.hiding - 4, T.hiding + 30);
  return (
    <Cam x={mix(790, 960, z)} y={mix(175, 540, z)} s={mix(2.7, 1, z)}>
      <div style={{ position: "absolute", left: 0, top: -400, width: 1920, height: 680, background: "linear-gradient(#5FB0F2 40%, #E6F6FF)" }} />
      <div style={{ position: "absolute", left: 0, top: G, width: 1920, height: 820, overflow: "hidden" }}><Rock width={1920} height={1080} palette={EMBER} band={170} contrast={0.8} /></div>
      <div style={{ position: "absolute", left: 0, top: G, width: 1920, height: 820, background: "linear-gradient(rgba(140,100,60,0.5), rgba(20,40,90,0.55) 46%)" }} />
      <S>
        <defs><linearGradient id="cz13" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7FE0FF" stopOpacity={0} /><stop offset="1" stopColor="#7FE0FF" stopOpacity={0.75} /></linearGradient></defs>
        <circle cx={1180} cy={64} r={46} fill="#FFF3B8" />{[[300, 70], [980, 40], [1500, 80]].map(([a, b]) => <g key={a} fill="#FFFFFF" opacity={0.9}><circle cx={a + f / 9} cy={b} r={24} /><circle cx={a + 28 + f / 9} cy={b + 6} r={18} /><circle cx={a - 28 + f / 9} cy={b + 7} r={17} /></g>)}
        {HOUSES.map((h, i) => <g key={i}><rect x={h.x} y={G - 14 - h.h} width={h.w} height={h.h} fill={h.c} /><rect x={h.x + h.w - 16} y={G - 14 - h.h} width={16} height={h.h} fill="#0A2C52" opacity={0.14} />{Array.from({ length: Math.floor((h.h - 16) / 26) * 3 }, (_, k) => <rect key={k} x={h.x + 13 + (k % 3) * 26} y={G - h.h + Math.floor(k / 3) * 26} width={13} height={16} fill={(i + k) % 4 ? "#3E6C96" : "#FFE48A"} />)}</g>)}
        <rect x={0} y={G - 16} width={1920} height={8} fill="#E2E6EA" /><rect x={0} y={G - 8} width={1920} height={18} fill="#4A525E" />{Array.from({ length: 24 }, (_, i) => <rect key={i} x={i * 82} y={G} width={36} height={2.5} fill="#FFFFFF" />)}
        {[[0, "#D92B1E", 3.4], [640, "#0D47B8", -2.6], [1500, "#F2B233", 3]].map(([x0, c, v], i) => { const x = ((((x0 as number) + (f - T.butit) * (v as number)) % 2000) + 2000) % 2000 - 40; return <g key={i} transform={`translate(${x} ${G + 1}) scale(${(v as number) < 0 ? -1 : 1} 1)`}><path d="M -30 0 v -12 h 10 l 8 -11 h 22 l 9 11 h 13 v 12 z" fill={c as string} /><path d="M -10 -20 h 17 l 7 9 h -30 z" fill="#CFEAFA" /><circle cx={-17} r={6} fill="#171B26" /><circle cx={19} r={6} fill="#171B26" /></g>; })}
        <Person x={790} y={G - 14} h={104} pose={f < T.beneath - 6 ? "stand" : "lookdown"} t={f} />
        <rect x={0} y={500} width={1920} height={145} fill="url(#cz13)" opacity={glow} />
        <g>{GRAINS.map((k, i) => <g key={i}><path d={k.d} fill={col(0.1 + 0.5 * k.l + 0.16 * Math.sin(f / 10 + i * 1.7), SAPPHIRE)} stroke="#8FD0FF" strokeWidth={2.5} strokeOpacity={0.55} /><path d={k.ridge} stroke="#FFFFFF" strokeWidth={2} opacity={0.2} /></g>)}</g>
        <path d="M 0 640 H 1920" stroke="#CFF6FF" strokeWidth={8} opacity={glow} />
        {lineT > 0 ? <g><path d={`M 790 ${G + 16} V ${mix(G + 16, 620, lineT)}`} stroke="#FFFFFF" strokeWidth={9} strokeDasharray="2 20" strokeLinecap="round" /><path d={`M 764 ${mix(G + 16, 620, lineT) - 18} l 26 30 l 26 -30`} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g> : null}
        <clipPath id="cz13c"><rect x={0} y={630} width={1920 * o} height={460} /></clipPath>
        <g clipPath="url(#cz13c)" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeDasharray="3 17">
          {[0, 1].map((r) => <path key={r} d={`M -40 ${706 + r * 34} ` + Array.from({ length: 12 }, () => `q 42 ${-40 - 6 * Math.sin(f / 8)} 84 0 t 84 0`).join(" ")} opacity={1 - r * 0.45} />)}
          <g transform={`translate(${520 + (f - T.hiding) * 0.9} 832)`}><path d="M -190 -8 Q -110 -92 40 -78 Q 170 -66 200 0 Q 150 58 20 60 Q -100 56 -190 -8 Q -240 -14 -262 -58 M -190 -8 Q -240 14 -270 48" /><path d="M 40 58 q -10 46 -58 58" /></g>
          <path d={`M 1130 850 q 46 -46 104 0 q -58 44 -104 0 l -36 -28 v 56 z M 1330 800 q 34 -34 76 0 q -42 32 -76 0 l -26 -20 v 40 z`} />
        </g>
        <circle cx={552 + (f - T.hiding) * 0.9 + 110} cy={820} r={9} fill="#FFFFFF" opacity={ramp(f, T.hiding + 10, T.hiding + 16)} />
      </S>
    </Cam>
  );
};

export const Zone: React.FC = () => {
  const f = useCurrentFrame(), z3 = T.called - 4, end = len("zone");
  return (
    <AbsoluteFill style={{ background: "#0A2358" }}>
      {f < 20 ? <DiamondPlate from={0} offset={PLATE_OFF + len("diamond") - PLATE_FROM} /> : null}
      <Shot a={3} b={T.same + 4} enter="iris" oy={470} n={14} exit="zoom" m={14} ex={760} ey={700} shake={2.5 * ramp(f, T.press, T.high) * (1 - ramp(f, T.high, T.changes + 20))}><Change /></Shot>
      <Chip text="410 KM" x={980} y={330} at={T.km - 18} out={T.changes + 12} size={104} tone="ice" />
      <Chip text="PRESSURE" x={1300} y={892} at={T.press - 3} out={T.changes + 12} size={48} tone="navy" />
      <Shot a={T.same - 8} b={z3 + 14} enter="iris" oy={700} n={13}><Pack /></Shot>
      <Chip text="SAME ATOMS" x={800} y={120} at={T.same + 8} out={T.tight - 9} size={72} tone="ice" />
      <Chip text="TIGHTER" x={800} y={120} at={T.tight - 1} out={z3 + 3} size={84} tone="blue" />
      <Shot a={z3} b={T.and14 + 6} enter="iris" oy={520} exit="down" n={12}><Name /></Shot>
      <Chip text="TRANSITION ZONE" x={800} y={ZONEY + 1} at={T.name - 1} out={T.and14 - 1} size={78} tone="blue" />
      <Chip text="410 KM" x={215} y={arcY(215, 410) - 4} at={T.name + 6} out={T.and14 - 11} size={46} tone="ice" />
      <Chip text="660 KM" x={215} y={arcY(215, 660) + 6} at={T.name + 11} out={T.and14 - 11} size={46} tone="ice" />
      <Shot a={T.and14 - 6} b={T.found + 12} enter="fromTop" n={12}><Lab /></Shot>
      <Chip text="2014" x={800} y={150} at={T.y14 - 20} out={T.brazil - 6} size={130} tone="ice" />
      <Chip text="BRAZIL" x={390} y={830} at={T.brazil} out={T.found - 2} size={64} tone="blue" />
      <Shot a={T.found - 4} b={T.it + 10} enter="iris" ox={1010} oy={500} n={14}><Scope /></Shot>
      <Chip text="RINGWOODITE" x={800} y={810} at={T.ring - 2} out={T.it - 3} size={92} tone="blue" />
      <Shot a={T.it - 2} b={T.had + 10} enter="iris" n={12}><Return /></Shot>
      <Chip text="410 KM" x={215} y={arcY(215, 410) - 4} at={T.it + 14} out={T.had - 8} size={46} tone="ice" />
      <Chip text="660 KM" x={215} y={arcY(215, 660) + 6} at={T.it + 18} out={T.had - 8} size={46} tone="ice" />
      <Shot a={T.had - 4} b={T.not + 12} enter="iris" oy={ZONEY} n={13} exit="up"><Jar /></Shot>
      <Shot a={T.not} b={T.its + 6} enter="fromBottom" n={12} exit="zoom" m={13} ex={860} ey={760}><Swim /></Shot>
      <Shot a={T.its - 7} b={T.but + 8} enter="iris" ox={860} oy={760} n={13}><Locked /></Shot>
      <Shot a={T.but - 6} b={T.hold + 8} enter="zoom" n={12}><Whole /></Shot>
      <Shot a={T.hold - 6} b={T.one + 8} enter="iris" oy={490} n={13}><Balance /></Shot>
      {f >= T.one - 4 ? <AbsoluteFill style={{ opacity: ramp(f, T.one - 4, T.one + 3) * (f < T.butit + 8 ? 1 : 0) }}><Alone /></AbsoluteFill> : null}
      {f < T.one + 10 ? <Stamp /> : null}
      <Shot a={T.butit - 5} b={end} enter="iris" oy={490} n={13}><Under /></Shot>
    </AbsoluteFill>
  );
};
