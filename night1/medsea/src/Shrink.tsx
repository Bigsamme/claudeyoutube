import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { Eiffel } from "../../../templates/remotion/Landmarks";
import { cue, cueEnd, len } from "./film";
import { Arrow, Chip, Clip, Dim, LG, Pic, Shot, Steam, Sun, T, clamp01, fmt, hit, jag, mix, out3, poly, ramp, random, springAt, wave, type Pt } from "./kit";
import { COAST, MapView, ll, proj } from "./Maps";
import { USA } from "./usa";

const S = "shrink", c = (p: string, n = 0) => cue(S, p, n), e = (p: string, n = 0) => cueEnd(S, p, n);
const TANK = c("one study"), CLIFF = c("the surface"), TOWER = c("that's three"), SALT = c("and what"), THICK = c("in some places"), TODAY = c("it's still"), CUBE = c("around a million"), USA0 = c("spread that"), BURY = c("you'd bury");

const Retreat: React.FC<{ f: number }> = ({ f }) => {
  const q = ramp(f, 2, e("a lot"), (t) => t), m = ll(9.6, 39.6), sx = 540, sy = 790, k = mix(0.6, 0.72, ramp(f, 0, TANK + 8, (t) => t));
  return (
    <>
      <MapView v={{ x: m[0], y: m[1], k, sx, sy }} level={1.55 * q} inMap={<path d={COAST} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="18 14" vectorEffect="non-scaling-stroke" opacity={clamp01(q * 4)} />}>
        <Arrow a={[430, 1060]} b={[500, 850]} w={34} t={springAt(f, 4)} c="#FFE14D" edge="#6A3A12" />
      </MapView>
      <T x={400} y={1110} size={76} at={3} out={c("a lot") - 3} edge="#0C4F94">ISLANDS</T>
      <T x={400} y={1110} size={84} at={c("a lot")} color="#FFE14D" edge="#6A3A12">MOUNTAINS</T>
    </>
  );
};

/** Cracked mud plates, used as ground. */
const Cracked: React.FC<{ y0: number; seed: string }> = ({ y0, seed }) => (
  <g>{Array.from({ length: 12 }, (_, j) => { const y = y0 + 14 * j * (1 + j * 0.42), h = 14 + j * 11.5, w = 90 + j * 34; return Array.from({ length: Math.ceil(1080 / w) + 2 }, (_, i) => { const x = (i - 1 + (j % 2) * 0.5) * w, r = (n: number) => random(`${seed}${i},${j},${n}`) - 0.5; return <path key={`${i}-${j}`} d={poly([[x + w * 0.16 + r(1) * w * 0.2, y + 2], [x + w * (0.62 + 0.3 * r(2)), y - h * 0.16], [x + w * 0.92 + r(3) * w * 0.12, y + h * 0.2], [x + w * 0.98, y + h * (0.66 + 0.3 * r(4))], [x + w * (0.6 + 0.3 * r(5)), y + h * 0.99], [x + w * 0.14 + r(6) * w * 0.16, y + h * 0.86], [x + w * 0.02, y + h * (0.45 + 0.3 * r(7))]])} fill={["#E9C68C", "#DDB375", "#F1D6A6"][Math.floor(random(`${seed}c${i},${j}`) * 3)]} stroke="#8C5A2E" strokeWidth={2 + j * 0.5} strokeLinejoin="round" />; }); })}</g>
);

const Tank: React.FC<{ f: number }> = ({ f }) => {
  const a = c("lost up"), b = e("seventy percent") - 4, gone = (i: number) => ramp(f, a + ((b - a) * i) / 7 - 4, a + ((b - a) * (i + 1)) / 7, out3);
  const pct = Array.from({ length: 7 }, (_, i) => gone(i)).reduce((s, q) => s + q, 0) * 10;
  return (
    <>
      <Pic>
        <defs><LG id="tk-s" c={["#FF9D4D", "#FFD08A", "#FFF0CF"]} /><LG id="tk-b" c={["#7FE3F4", "#2FA9DA", "#1676B8"]} /></defs>
        <rect width={1080} height={1920} fill="url(#tk-s)" /><Sun x={170} y={330} r={86} f={f} />
        <path d="M0 1130L150 1040L310 1110L470 1020L700 1115L880 1035L1080 1120V1300H0Z" fill="#D98F52" opacity={0.75} />
        <rect y={1180} width={1080} height={740} fill="#A56C38" /><Cracked y0={1180} seed="ck" />
        <ellipse cx={540} cy={1470} rx={360} ry={36} fill="#5E3714" opacity={0.4} />
        {Array.from({ length: 10 }, (_, i) => {
          const row = Math.floor(i / 2), g = i < 7 ? gone(i) : 0, x = 304 + (i % 2) * 238, y = 446 + row * 200;
          if (g >= 1) return <rect key={i} x={x + 8} y={y + 8} width={220} height={184} rx={14} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={5} strokeDasharray="16 14" />;
          return <g key={i} transform={`translate(${x + 118} ${y + 100 - 70 * g}) scale(${1 - 0.55 * g})`} opacity={1 - g}><rect x={-112} y={-94} width={224} height={188} rx={16} fill="url(#tk-b)" stroke="#D9FBFF" strokeWidth={5} /><path d={wave(-104, 104, -58, -20, f + i * 9, 6, 110, 12)} fill="#FFFFFF" opacity={0.3} /><path d="M-90 -70V50" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={9} strokeLinecap="round" /></g>;
        })}
        {f > a ? <Steam f={f} n={18} x0={320} x1={760} y0={900} y1={330} r={30} o={0.6 * clamp01((f - a) / 8)} /> : null}
        <path d="M284 420V1466H796V420" fill="none" stroke="#FFFFFF" strokeWidth={18} strokeLinejoin="round" opacity={0.92} /><path d="M284 420V1466H796V420" fill="none" stroke="#7FA9BC" strokeWidth={4} strokeLinejoin="round" /><path d="M770 470V1000" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
      </Pic>
      <T x={600} y={250} size={230} at={a - 2} color="#FFFFFF" edge="#8A2F0A" w={22}>{`${Math.round(pct)}%`}</T>
    </>
  );
};

/** Section through Gibraltar: the ocean stays high, the sea falls 1 km; then three Eiffel Towers to the same scale (0.86 px per metre). */
const TOPY = 480, LOWY = 1330;
const Cliff: React.FC<{ f: number }> = ({ f }) => {
  const d = ramp(f, CLIFF + 6, e("a kilometer") - 2, (t) => t * t * (3 - 2 * t)), y = mix(TOPY, LOWY, d), tw = ramp(f, TOWER - 6, TOWER + 6);
  const face = [[520, 400], [590, 470], [600, 640], [660, 760], [672, 960], [742, 1080], [756, 1250], [860, 1400], [1090, 1470]] as Pt[];
  const drops = [c("three"), c("eiffel"), c("stacked")], j = drops.reduce((s, q) => s + hit(f, q + 5, 4), 0);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${7 * j * Math.sin(f * 2.5)}px)` }}>
      <Pic>
        <defs><LG id="cl-s" c={["#46AEE8", "#A9DCF2", "#FFE9C4"]} /><LG id="cl-a" c={["#35B4DC", "#1578B8", "#0B4A88"]} /><LG id="cl-m" c={["#5FD6DC", "#1C93C4"]} /><LG id="cl-r" h c={["#8C5A34", "#C98D58", "#E2B27A"]} />
          <clipPath id="cl-c"><path d={`M330 1930V560L390 440L450 392${poly(face, false).replace("M", "L")}V1930Z`} /></clipPath></defs>
        <rect width={1080} height={1920} fill="url(#cl-s)" /><Sun x={860} y={250} r={76} f={f} o={1 - tw} />
        {/* the falling sea */}
        <path d={wave(520, 1100, y, 1920, f, 7, 170)} fill="url(#cl-m)" /><path d={wave(520, 1100, y, y + 12, f, 7, 170)} fill="#D8FCFF" />
        {d > 0.05 && d < 1 ? <Steam f={f} n={16} x0={740} x1={1060} y0={y} y1={y - 300} r={34} o={0.6} /> : null}
        <path d={wave(-10, 420, TOPY, 1920, f, 8, 150)} fill="url(#cl-a)" /><path d={wave(-10, 420, TOPY, TOPY + 13, f, 8, 150)} fill="#E4FBFF" />
        {[0, 1, 2].map((i) => <path key={i} transform={`translate(${70 + i * 105 + 16 * Math.sin(f / 16 + i)} ${800 + i * 190}) scale(1.3)`} d="M0 0Q22 -18 46 0Q22 18 0 0L-18 -12V12Z" fill="#BFEFFF" opacity={0.65} />)}
        <path d={`M330 1930V560L390 440L450 392${poly(face, false).replace("M", "L")}V1930Z`} fill="url(#cl-r)" />
        <g clipPath="url(#cl-c)">{Array.from({ length: 22 }, (_, i) => <path key={i} d={poly(jag(300, 420 + i * 72, 1090, 470 + i * 72 + 20 * (i % 3), 16, 13, `ls${i}`), false)} fill="none" stroke={i % 3 ? "#7A4826" : "#F2CC98"} strokeOpacity={i % 3 ? 0.45 : 0.6} strokeWidth={i % 4 ? 7 : 22} />)}<path d={`M${1090} ${LOWY + 60}L860 1392L820 1350`} stroke="#FFFFFF" strokeWidth={26} fill="none" opacity={d} /></g>
        {/* old level */}
        {d > 0.03 ? <path d={`M610 ${TOPY}H1080`} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="22 16" opacity={0.9} /> : null}
        <Dim a={[mix(840, 800, tw), TOPY]} b={[mix(840, 800, tw), LOWY]} t={d} w={12} bar={36} c="#FFE14D" />
        {drops.map((q, i) => { const s = clamp01((f - q + 6) / 9), base = LOWY - i * 283; return s > 0 ? <g key={i} transform={`translate(930 ${mix(-120, base, s * s)}) scale(1 ${1 - 0.1 * hit(f, q + 4, 3)})`}><Eiffel H={284} w={0.5} color="#5A2E14" /></g> : null; })}
      </Pic>
      <Chip x={205} y={TOPY + 90} text="ATLANTIC" at={CLIFF + 3} size={48} bg="#0B4A88" />
      <T x={625} y={820} size={130} at={c("about a kilometer")} color="#FFE14D" edge="#5A2A0A">1 km</T>
      <T x={540} y={210} size={74} at={c("eiffel")} color="#FFFFFF" edge="#5A2E14">3 EIFFEL TOWERS</T>
    </div>
  );
};

/** Salt layer grows to 3 km beside a mountain of the same height, then mud and the sea bury it: the section today. */
const Layer: React.FC<{ f: number }> = ({ f }) => {
  const g = ramp(f, THICK - 2, e("three kilometers") - 3, out3), q = ramp(f, TODAY - 2, c("today") + 4), top = mix(mix(1390, 800, g), 1190, q), bot = mix(1400, 1500, q), mudT = mix(1200, 960, ramp(f, TODAY + 6, c("today"))), sea = mix(1210, 430, ramp(f, TODAY - 2, c("there") + 2, out3)), mt = 1 - ramp(f, TODAY - 4, TODAY + 8);
  const line = (y: number, s: string, amp = 12): Pt[] => jag(-20, y, 1100, y, 22, amp, s);
  const band = (a: Pt[], b: Pt[]) => poly([...a, ...[...b].reverse()]);
  return (
    <>
      <Pic>
        <defs><LG id="ly-s" c={["#58B9EC", "#C4E8F6", "#FFF3DC"]} /><LG id="ly-w" c={["#5FD9E2", "#1E8FC6", "#0C4F94"]} /><LG id="ly-salt" c={["#FFFFFF", "#EAF6FA", "#C4DEE8"]} /><LG id="ly-r" c={["#8C5A34", "#5E3A22"]} /><LG id="ly-mud" c={["#C99C68", "#9A6B40"]} /><LG id="ly-mt" h c={["#C08A5C", "#8A5834"]} /></defs>
        <rect width={1080} height={1920} fill="url(#ly-s)" />
        <Sun x={880} y={260} r={72} f={f} />
        {q > 0 ? <><path d={wave(-10, 1090, sea, 1300, f, 9, 190)} fill="url(#ly-w)" /><path d={wave(-10, 1090, sea, sea + 14, f, 9, 190)} fill="#E4FBFF" />
          <g transform={`translate(${mix(-260, 330, ramp(f, TODAY - 4, c("today"), out3))} ${sea + 4 + 5 * Math.sin(f / 8)}) rotate(${1.6 * Math.sin(f / 11)})`}><path d="M-170 -34H180L140 30H-140Z" fill="#E2452F" /><path d="M-166 -34H178L172 -22H-160Z" fill="#FFFFFF" /><rect x={-110} y={-98} width={120} height={64} rx={8} fill="#FFFFFF" /><rect x={-96} y={-84} width={92} height={20} rx={4} fill="#2F6E96" /><rect x={-70} y={-150} width={34} height={52} fill="#F2B632" /></g>
          {Array.from({ length: 9 }, (_, i) => <path key={i} transform={`translate(${((random(`fx${i}`) * 1200 + f * (1.5 + random(`fv${i}`) * 2)) % 1240) - 80} ${sea + 170 + random(`fy${i}`) * 260}) scale(-1.2 1.2)`} d="M0 0Q22 -18 46 0Q22 18 0 0L46 0L64 -12V12L46 0Z" fill={i % 2 ? "#FFD45A" : "#C9F4FF"} opacity={clamp01(q * 2 - 1)} />)}</> : null}
        <path d={band(line(top, "st"), line(bot, "sb", 8))} fill="url(#ly-salt)" stroke="#FFFFFF" strokeWidth={8} />
        {Array.from({ length: 90 }, (_, i) => { const u = random(`cu${i}`), y = mix(top + 34, bot - 22, u), x = random(`cx${i}`) * 1080, s = 12 + 26 * random(`cs${i}`); return u < g + 0.02 && bot - top > 60 ? <g key={i} transform={`translate(${x} ${y}) rotate(${random(`cr${i}`) * 90})`}><rect x={-s / 2} y={-s / 2} width={s} height={s} fill="#FFFFFF" stroke="#9CC6D6" strokeWidth={2.5} /><path d={`M${-s / 2} ${s / 2}L${s / 2} ${-s / 2}V${s / 2}Z`} fill="#BFDDE8" opacity={0.7} /></g> : null; })}
        {q > 0.02 ? <path d={band(line(Math.min(mudT, top), "mt", 10), line(top, "st"))} fill="url(#ly-mud)" /> : null}
        <path d={band(line(bot, "sb", 8), [[-20, 1940], [1100, 1940]])} fill="url(#ly-r)" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={poly(line(bot + 70 + i * 74, `rk${i}`, 14), false)} fill="none" stroke="#3E2413" strokeOpacity={0.4} strokeWidth={10} />)}
        {mt > 0 ? <g opacity={mt} transform={`translate(0 ${(1 - mt) * 200})`}><path d="M560 1400L690 1160L742 1110L820 900L868 800L912 868L960 1010L1010 1090L1100 1260V1400Z" fill="url(#ly-mt)" /><path d="M868 800L912 868L960 1010L1010 1090L1100 1260V1400H930L880 1130L900 960Z" fill="#5E3A22" opacity={0.45} /><path d="M812 922L868 800L912 868L936 940L900 912L880 960L850 915L832 950Z" fill="#FFFFFF" /></g> : null}
        {q < 0.3 ? <g opacity={1 - q * 3.3}><Dim a={[430, 1396]} b={[430, 800]} t={g} w={13} bar={44} c="#E2452F" edge="#FFFFFF" /></g> : null}
      </Pic>
      <T x={225} y={1090} size={138} at={c("three kilometers") - 2} out={TODAY - 4} color="#E2452F" edge="#FFFFFF" w={20}>3 km</T>
      <T x={820} y={700} size={84} at={c("there")} edge="#0C4F94">SEA</T><T x={770} y={1080} size={78} at={c("today") - 6} edge="#5E3A18">SEAFLOOR</T><T x={820} y={1350} size={110} at={c("the seafloor")} color="#FFFFFF" edge="#B5281A">SALT</T>
    </>
  );
};

/** One million cubic kilometres as a cube, 100 km a side, to scale on the map. */
const SaltCube: React.FC<{ f: number }> = ({ f }) => {
  const k = mix(2.5, 2.9, ramp(f, CUBE - 4, USA0 + 8, (t) => t)), m = ll(13.4, 38.7), v = { x: m[0], y: m[1], k, sx: 540, sy: 940 }, at = c("a million"), s = clamp01((f - at + 7) / 10), p = proj(v)(ll(12.7, 39.5)), a = 100 * k, y = p[1] + 60 - (1 - s * s) * 160, dx = a * 0.42, dy = a * 0.36, j = hit(f, at + 3, 5), n = ramp(f, at - 4, e("million cubic"), out3);
  const x0 = p[0] - a * 0.7;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${16 * j * Math.sin(f * 2.6)}px)` }}>
      <MapView v={v} sicily>
        {s > 0 ? <>
          <path d={`M${x0} ${p[1] + 60}L${x0 + dx} ${p[1] + 60 - dy}H${x0 + a + dx + 90 * s}L${x0 + a + 60 * s} ${p[1] + 74}H${x0}Z`} fill="#062F52" opacity={0.45 * s} />
          {j > 0.03 && f > at + 3 ? <ellipse cx={x0 + a * 0.7} cy={p[1] + 40} rx={a * (1.5 - 0.7 * j)} ry={a * (0.7 - 0.35 * j)} fill="none" stroke="#FFFFFF" strokeWidth={30 * j} opacity={j} /> : null}
          <defs><LG id="cb-f" c={["#FFFFFF", "#DCEDF3"]} /></defs>
          <g transform={`translate(${x0} ${y})`} opacity={clamp01(s * 2)} stroke="#8FB9C9" strokeWidth={4} strokeLinejoin="round"><rect y={-a} width={a} height={a} fill="url(#cb-f)" /><path d={`M0 ${-a}L${dx} ${-a - dy}H${a + dx}L${a} ${-a}Z`} fill="#FFFFFF" /><path d={`M${a} ${-a}L${a + dx} ${-a - dy}V${-dy}L${a} 0Z`} fill="#B4D3DF" />
            {Array.from({ length: 26 }, (_, i) => { const z = 16 + 20 * random(`qz${i}`); return <rect key={i} x={random(`qx${i}`) * (a - z)} y={-a + random(`qy${i}`) * (a - z)} width={z} height={z} fill="#FFFFFF" stroke="#BBD8E2" strokeWidth={2} />; })}</g>
          {s >= 1 ? <><Dim a={[x0, y + 40]} b={[x0 + a, y + 40]} t={ramp(f, at + 4, at + 14)} w={9} bar={22} c="#FFE14D" /><Dim a={[x0 - 40, y]} b={[x0 - 40, y - a]} t={ramp(f, at + 6, at + 16)} w={9} bar={22} c="#FFE14D" /></> : null}
        </> : null}
      </MapView>
      <T x={x0 + a / 2} y={p[1] + 158} size={62} at={at + 8} color="#FFE14D">100 km</T>
      <T x={540} y={230} size={110} at={at - 4}>{`${fmt(1e6 * n)} km³`}</T>
    </div>
  );
};

const US: Pt[] = USA.map(([lo, la]) => [540 + (lo + 96) * 16.6 * (1 - (la - 38) * 0.006), 760 - (la - 38) * 23 + ((lo + 96) / 29) ** 2 * 34]);
const Usa: React.FC<{ f: number }> = ({ f }) => {
  const q = ramp(f, c("over the") - 4, e("states") - 6, (t) => t), th = 70 * q, d = poly(US), pour = ramp(f, USA0 + 2, USA0 + 14, (t) => t * t);
  return (
    <>
      <Pic>
        <defs><LG id="us-s" c={["#1E8FD0", "#5CC1EA", "#1F7FC0"]} /><LG id="us-l" c={["#7DB85C", "#A8C468", "#DDBB72"]} /><clipPath id="us-c"><path d={d} /></clipPath></defs>
        <rect width={1080} height={1920} fill="url(#us-s)" />{Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${((random(`wx${i}`) * 1200 + f * 0.8) % 1200) - 80} ${random(`wy${i}`) * 1900}q22 -12 44 0t44 0`} stroke="#D8F6FF" strokeOpacity={0.4} strokeWidth={5} fill="none" strokeLinecap="round" />)}
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={d} transform={`translate(0 ${88 - i * 11})`} fill={i < 7 ? "#8A5A34" : "#A56F42"} />)}
        <path d={d} fill="url(#us-l)" stroke="#F6E7B8" strokeWidth={5} />
        <g clipPath="url(#us-c)">{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${170 + (i % 4) * 34 + i * 7} ${560 + i * 26}l26 -46l26 46z`} fill="#8A6A44" />)}<path d="M640 500Q600 640 640 760T650 960" stroke="#2F9BD6" strokeWidth={9} fill="none" /></g>
        {q > 0 ? <>{Array.from({ length: 7 }, (_, i) => <path key={i} d={d} transform={`translate(0 ${-th * (i / 6)})`} fill={i === 6 ? "#FFFFFF" : "#BCD5E0"} style={{ clipPath: `circle(${20 + 760 * q}px at 540px 760px)` }} />)}</> : null}
        {/* the pour */}
        {pour > 0 ? <><path d={`M400 -20H680L${620 + 30 * Math.sin(f)} ${mix(0, 740 - th, pour)}H${460 - 30 * Math.cos(f)}Z`} fill="#FFFFFF" />{Array.from({ length: 60 }, (_, i) => { const p = (random(`pp${i}`) + f / 14) % 1, x = 540 + (random(`px${i}`) - 0.5) * 330, s = 12 + 20 * random(`ps${i}`); return p < pour ? <rect key={i} x={x} y={mix(-30, 730 - th, p)} width={s} height={s} fill="#F4FBFF" stroke="#A9C9D6" strokeWidth={2.5} transform={`rotate(${f * 9 + i * 30} ${x + s / 2} ${mix(-30, 730 - th, p) + s / 2})`} /> : null; })}
          <ellipse cx={540} cy={750 - th} rx={200 * pour * (0.6 + q)} ry={62 * pour} fill="#FFFFFF" /></> : null}
      </Pic>
      <T x={540} y={1290} size={120} at={c("united")} edge="#0E4E86">USA</T>
    </>
  );
};

const PXM = 6.1, ST = 1440;
const TOWERS: [number, number, number, string][] = [[-30, 170, 74, "#D9825B"], [150, 150, 142, "#5C93B8"], [310, 150, 58, "#E2B25C"], [470, 190, 186, "#7FB6C9"], [670, 150, 92, "#C86A5C"], [830, 140, 128, "#8C9FD0"], [980, 140, 66, "#E0A070"]];
const Street: React.FC<{ f: number }> = ({ f }) => {
  const h = 100 * ramp(f, BURY + 8, e("hundred meters") - 3, (t) => t), y = ST - h * PXM;
  return (
    <>
      <Pic>
        <defs><LG id="ct-s" c={["#3FA9EA", "#9ADAF6", "#FFF1D6"]} /><LG id="ct-w" c={["#FFFFFF", "#E2F0F5", "#BAD4DF"]} /></defs>
        <rect width={1080} height={1920} fill="url(#ct-s)" /><Sun x={190} y={270} r={70} f={f} />
        {Array.from({ length: 11 }, (_, i) => <rect key={i} x={i * 104 - 20} y={ST - (70 + 90 * random(`bk${i}`)) * PXM} width={96} height={1000} fill="#A9CDE0" />)}
        {TOWERS.map(([x, w, m, col], i) => { const top = ST - m * PXM; return <g key={i}><rect x={x} y={top} width={w} height={m * PXM} fill={col} /><rect x={x + w * 0.72} y={top} width={w * 0.28} height={m * PXM} fill="#0B2A44" opacity={0.18} /><rect x={x - 5} y={top - 12} width={w + 10} height={18} fill="#FFFFFF" opacity={0.85} />{i === 3 ? <path d={`M${x + w / 2} ${top - 10}V${top - 100}`} stroke="#5E7888" strokeWidth={8} /> : null}
          {Array.from({ length: Math.floor((m * PXM - 40) / 44) }, (_, r) => Array.from({ length: 4 }, (_, q) => <rect key={`${r}${q}`} x={x + 14 + (q * (w - 22)) / 4} y={top + 26 + r * 44} width={(w - 60) / 4 + 4} height={25} fill={random(`wl${i},${r},${q}`) > 0.35 ? "#E9FAFF" : "#FFE9A0"} />))}</g>; })}
        <rect y={ST} width={1080} height={480} fill="#5C6B78" /><path d={`M0 ${ST + 60}H1080`} stroke="#FFE14D" strokeWidth={8} strokeDasharray="70 50" />
        {[120, 430, 640, 900].map((x, i) => <g key={i} transform={`translate(${x} ${ST})`}><rect x={-26} y={-20} width={52} height={14} rx={5} fill={["#E2452F", "#FFC62E", "#2F6FB5", "#FFC62E"][i]} /><rect x={-15} y={-32} width={30} height={14} rx={5} fill="#D8F0FA" /><circle cx={-15} cy={-4} r={6} fill="#171B26" /><circle cx={15} cy={-4} r={6} fill="#171B26" /></g>)}
        {h > 0.2 ? <><path d={wave(-10, 1090, y, 1930, f * 0.6, 14, 360)} fill="url(#ct-w)" /><path d={wave(-10, 1090, y, y + 16, f * 0.6, 14, 360)} fill="#FFFFFF" />
          {Array.from({ length: 70 }, (_, i) => { const yy = ST + 460 - random(`gy${i}`) * 1040, s = 12 + 18 * random(`gs${i}`); return yy > y + 34 ? <rect key={i} x={random(`gx${i}`) * 1070} y={yy} width={s} height={s} fill="#FFFFFF" stroke="#A9C9D6" strokeWidth={2} /> : null; })}</> : null}
        {Array.from({ length: 46 }, (_, i) => { const p = (random(`sp${i}`) + f / 26) % 1, yy = p * (y + 20); return <rect key={i} x={random(`sx${i}`) * 1080} y={yy} width={13} height={13} fill="#FFFFFF" stroke="#A9C9D6" strokeWidth={2} opacity={f > BURY + 4 ? 1 : 0} />; })}
        <Dim a={[112, ST]} b={[112, ST - 100 * PXM]} t={h / 100} w={13} bar={38} c="#E2452F" edge="#FFFFFF" />
      </Pic>
      <T x={385} y={1130} size={136} at={c("a hundred") - 2} color="#E2452F" edge="#FFFFFF" w={18}>{`${Math.round(h)} m`}</T>
    </>
  );
};

export const Shrink: React.FC = () => {
  useCurrentFrame();
  return (
    <>
      <Shot a={0} b={TANK + 10}>{(f) => <Retreat f={f} />}</Shot>
      <Shot a={TANK - 2} b={CLIFF + 10} enter="up">{(f) => <Tank f={f} />}</Shot>
      <Shot a={CLIFF - 2} b={SALT + 10} enter="left">{(f) => <Cliff f={f} />}</Shot>
      <Shot a={SALT - 4} b={THICK + 10} enter="iris" ox={860} oy={1330}>{() => <Sequence from={SALT - 4} layout="none"><Clip name="salt" /></Sequence>}</Shot>
      <T x={540} y={330} size={260} at={c("salt")} out={THICK + 5} color="#FFFFFF" edge="#B5281A" w={26} track="0.04em">SALT</T>
      <Shot a={THICK - 3} b={CUBE + 10} enter="up">{(f) => <Layer f={f} />}</Shot>
      <Shot a={CUBE - 3} b={USA0 + 10} enter="zoom">{(f) => <SaltCube f={f} />}</Shot>
      <Shot a={USA0 - 2} b={BURY + 12} enter="left">{(f) => <Usa f={f} />}</Shot>
      <Shot a={BURY + 2} b={len(S)} enter="down">{(f) => <Street f={f} />}</Shot>
    </>
  );
};
