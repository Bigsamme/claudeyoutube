import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { cue, cueEnd, len } from "./film";
import { Arrow, Chip, Clip, LG, Man, POSE, Pic, Shot, Sun, T, clamp01, hit, in2, jag, mix, out3, poly, ramp, random, springAt, wave, type Pt } from "./kit";
import { GIB, LV, MapView, proj } from "./Maps";
import med from "./med.json";

const S = "flood", c = (p: string, n = 0) => cue(S, p, n), e = (p: string, n = 0) => cueEnd(S, p, n);
const NOTE = c("one team"), TRICK = c("at first"), CUTS = c("but the water"), MORE = c("so more"), BIG = c("until it"), CUBE = c("a hundred million"), AMA = c("that's hundreds"), DAY = c("the sea may"), HOUSE = c("that's a three-story"), FILL = c("and ninety");

/** The rock dam: ocean pressing behind, cracks, then the middle blows out. */
const Dam: React.FC<{ f: number }> = ({ f }) => {
  const br = c("broke"), crack = ramp(f, c("five point"), br, (t) => t), q = ramp(f, br, len(S) > 0 ? NOTE + 4 : 0, (t) => 1 - (1 - t) ** 2), gap = 30 + 330 * q, j = hit(f, br, 9) * 16 + crack * 2.5 * (f < br ? 1 : 0);
  const wall = (sd: number): Pt[] => { const g = f >= br ? gap : 0; return [[540 + sd * 720, 470], ...jag(540 + sd * 560, 500, 540 + sd * (g + 40), 520, 6, 16, `dw${sd}`), ...jag(540 + sd * g, 540, 540 + sd * g * 0.72, 1450, 12, f >= br ? 26 : 0, `de${sd}`), [540 + sd * 720, 1470]]; };
  const cracks = [[540, 500, 520, 1420, 1], [530, 760, 260, 1080, 0.8], [548, 880, 830, 1180, 0.9], [540, 640, 740, 560, 0.6], [526, 1120, 330, 1360, 0.7], [540, 600, 380, 520, 0.6]];
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${j * Math.sin(f * 2.3)}px,${j * Math.cos(f * 2.9)}px) scale(1.03)` }}>
      <Pic>
        <defs><LG id="dm-s" c={["#31456E", "#7D6C9C", "#F2A978"]} /><LG id="dm-o" c={["#2FA7C4", "#0F5E94"]} /><LG id="dm-r" c={["#D79C62", "#A86B3E", "#6E4128"]} /><LG id="dm-w" c={["#C9FBF4", "#46C4C0", "#1C8FA6", "#D8FFFA"]} /><clipPath id="dm-c"><path d={poly(wall(-1))} /><path d={poly(wall(1))} /></clipPath></defs>
        <rect width={1080} height={1920} fill="url(#dm-s)" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((i * 330 + f * 1.1) % 1500) - 200} cy={150 + 60 * (i % 2)} rx={260} ry={58} fill="#28365C" opacity={0.55} />)}
        <path d={wave(-20, 1100, 440 + 8 * Math.sin(f / 9), 760, f, 16, 260)} fill="url(#dm-o)" /><path d={wave(-20, 1100, 440 + 8 * Math.sin(f / 9), 458 + 8 * Math.sin(f / 9), f, 16, 260)} fill="#E9FFFF" />
        <rect y={1400} width={1080} height={520} fill="#F4F2EA" />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${random(`dl${i}`) * 1080} ${1440 + random(`dm${i}`) * 460}q40 -14 84 0`} stroke="#BFD3DA" strokeWidth={5} fill="none" />)}
        {f >= br ? <><path d={`M${540 - gap - 30} 500H${540 + gap + 30}L${540 + gap * 0.9} 1420H${540 - gap * 0.9}Z`} fill="url(#dm-w)" />{Array.from({ length: 34 }, (_, i) => { const x = 540 + (random(`wl${i}`) - 0.5) * 2 * gap * 0.9; return <line key={i} x1={x} x2={x + (x - 540) * 0.05} y1={500} y2={1430} stroke={i % 3 ? "#FFFFFF" : "#1C8FA6"} strokeOpacity={0.65} strokeWidth={5 + 9 * random(`ww${i}`)} strokeDasharray={`${90 + 160 * random(`wd${i}`)} ${50 + 90 * random(`we${i}`)}`} strokeDashoffset={-f * (34 + 14 * random(`wf${i}`))} />; })}</> : null}
        <path d={poly(wall(-1))} fill="url(#dm-r)" stroke="#4E2C18" strokeWidth={f >= br ? 6 : 0} /><path d={poly(wall(1))} fill="url(#dm-r)" stroke="#4E2C18" strokeWidth={f >= br ? 6 : 0} />
        <g clipPath="url(#dm-c)">{Array.from({ length: 15 }, (_, i) => <path key={i} d={poly(jag(-20, 560 + i * 62, 1100, 575 + i * 62, 24, 12, `ds${i}`), false)} fill="none" stroke={i % 3 ? "#5E3520" : "#F0C48C"} strokeOpacity={0.4} strokeWidth={i % 4 ? 7 : 18} />)}</g>
        {f < br + 2 ? cracks.map(([x0, y0, x1, y1, w], i) => { const t = clamp01(crack * 1.35 - i * 0.07); return <g key={i} fill="none" strokeLinejoin="round"><path d={poly(jag(x0, y0, x1, y1, 11, 20, `ck${i}`), false)} pathLength={1} strokeDasharray={`${t} 1`} stroke="#3A1E10" strokeWidth={22 * w} /><path d={poly(jag(x0, y0, x1, y1, 11, 20, `ck${i}`), false)} pathLength={1} strokeDasharray={`${t} 1`} stroke="#7DF0F0" strokeWidth={9 * w} /></g>; }) : null}
        {f < br ? [[536, 900], [420, 930], [660, 1010]].map(([x, y], i) => { const t = clamp01(crack * 2.4 - 0.9 - i * 0.35); const w = (i - 1) * 60; return t > 0 ? <g key={i} fill="none" strokeLinecap="round"><path d={`M${x} ${y}q${w * t} ${40 * t} ${w * 1.5 * t} ${(1410 - y) * t}`} stroke="#8FF0EC" strokeWidth={34} /><path d={`M${x} ${y}q${w * t} ${40 * t} ${w * 1.5 * t} ${(1410 - y) * t}`} stroke="#FFFFFF" strokeWidth={14} strokeDasharray="60 30" strokeDashoffset={-f * 24} /></g> : null; }) : null}
        {f >= br ? <>{Array.from({ length: 26 }, (_, i) => { const t = (f - br) / 30, vx = (random(`bx${i}`) - 0.5) * 900, vy = -200 - 700 * random(`by${i}`), s = 26 + 60 * random(`bs${i}`), y = 800 + (random(`bz${i}`) - 0.5) * 500 + vy * t + 900 * t * t; return y < 2000 ? <path key={i} transform={`translate(${540 + vx * t * 1.2} ${y}) rotate(${f * 9 * (random(`br${i}`) - 0.5) * 2}) scale(${s / 40})`} d="M-40 -10L-12 -36L30 -24L40 14L4 38L-32 24Z" fill="#A86B3E" stroke="#4E2C18" strokeWidth={3} /> : null; })}
          {Array.from({ length: 40 }, (_, i) => { const a = (random(`fo${i}`) + f / 24) % 1; return <circle key={i} cx={540 + (random(`fp${i}`) - 0.5) * 2 * (gap + 160 * a)} cy={1430 - 120 * a * random(`fq${i}`) + 60 * random(`fs${i}`)} r={(30 + 60 * random(`fr${i}`)) * (0.5 + a) * (0.4 + q)} fill="#FFFFFF" opacity={0.85 * (1 - a * 0.7)} />; })}</> : null}
      </Pic>
    </div>
  );
};

const mid = (y: number) => 540 + 70 * Math.sin((y - 520) / 150) * clamp01((y - 520) / 200);
/** The slope below the ocean's lip, seen from the empty sea. ink: 0 pencil sketch, 1 full colour. w: water width px at the bottom; cut: how deep the notch is, 0..1. */
const Slope: React.FC<{ f: number; ink: number; run: number; w: number; cut: number }> = ({ f, ink, run, w, cut }) => {
  const ys = Array.from({ length: 34 }, (_, i) => mix(500, 1960, i / 33)), k = (y: number) => 0.45 + 0.75 * ((y - 500) / 1400), lip = 500 + 120 * cut;
  const side = (hw: (y: number) => number, amp: number, seed: string, to = 1960) => { const P = ys.filter((y) => y <= to + 45).map((y) => Math.min(y, to)); return poly([...P.map((y, i): Pt => [mid(y) - hw(y) + (random(`${seed}a${i}`) - 0.5) * amp, y]), ...P.map((y, i): Pt => [mid(y) + hw(y) + (random(`${seed}b${i}`) - 0.5) * amp, y]).reverse()]); };
  const end = mix(500, 1960, run), can = (m: number) => (y: number) => (w * 0.55 + 210 * cut * m) * k(y);
  return (
    <g>
      <defs><LG id="sl-s" c={["#5C86B8", "#B9CBD9", "#F6D9AE"]} /><LG id="sl-r" c={["#D9A467", "#C08850", "#8E5B36"]} /><LG id="sl-o" c={["#2BA3C6", "#0F5E94"]} /></defs>
      <g opacity={ink}>
        <rect width={1080} height={1920} fill="url(#sl-s)" /><Sun x={850} y={230} r={62} f={f} o={0.9} />
        <path d={wave(-20, 1100, 400, 620, f, 9, 210)} fill="url(#sl-o)" /><path d={wave(-20, 1100, 400, 413, f, 9, 210)} fill="#E9FFFF" />
        <path d={`${poly(jag(-20, 505, 1100, 505, 26, 14, "sr"), false)}L1100 1940L-20 1940Z`} fill="url(#sl-r)" />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={poly(jag(-20, 560 + i * 62 + i * i * 2.2, 1100, 556 + i * 62 + i * i * 2.2, 20, 14 + i, `sv${i}`), false)} fill="none" stroke={i % 3 ? "#7A4826" : "#F2CC98"} strokeOpacity={0.4} strokeWidth={i % 4 ? 6 : 20} />)}
        {Array.from({ length: 24 }, (_, i) => { const x = random(`ro${i}`) * 1080, y = 600 + random(`rp${i}`) * 1200, s = 14 + 36 * random(`rq${i}`); return Math.abs(x - 540) > 330 ? <path key={i} transform={`translate(${x} ${y}) scale(${s / 40})`} d="M-40 20L-24 -22L14 -34L40 -4L36 20Z" fill="#A46E40" stroke="#6E4326" strokeWidth={4} /> : null; })}
        {cut > 0.01 ? <><path d={side(can(1), 26, "ca")} fill="#8A5530" /><path d={side(can(0.68), 22, "cb")} fill="#6B3E22" /><path d={side(can(0.36), 16, "cc")} fill="#4C2B18" /><path d={`M${540 - can(1)(500)} 498L${540 - w * 0.3} ${lip}H${540 + w * 0.3}L${540 + can(1)(500)} 498Z`} fill="url(#sl-o)" /></> : null}
        {run > 0 ? <><path d={side((y) => w * 0.5 * k(y), Math.min(12, w * 0.25), "wa", end)} fill="#3DB8C2" stroke="#E6FFFB" strokeWidth={Math.min(12, 3 + w * 0.06)} strokeLinejoin="round" />
          {Array.from({ length: Math.min(26, 2 + Math.round(w / 9)) }, (_, i) => { const u = (random(`st${i}`) - 0.5) * 0.8; return <path key={i} d={poly(ys.filter((y) => y < end).map((y): Pt => [mid(y) + u * w * k(y), y]), false)} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={Math.max(2.5, w * 0.035 * (0.5 + random(`sw${i}`)))} strokeDasharray={`${40 + 70 * random(`sx${i}`)} ${40 + 60 * random(`sy${i}`)}`} strokeDashoffset={-f * (12 + w * 0.07)} />; })}</> : null}
      </g>
      {ink < 1 ? <g opacity={1 - ink} fill="none" stroke="#3B4660" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        {[400, 430, 462].map((y) => <path key={y} d={wave(150, 960, y, y, 0, 9, 110).split(`L960 ${y}`)[0]} stroke="#2F86C4" strokeWidth={11} />)}<path d={poly(jag(150, 505, 960, 505, 20, 12, "sr"), false)} />
        {[620, 740, 880, 1040, 1220].map((y, i) => <React.Fragment key={y}><path d={poly(jag(150, y, 480 - i * 14, y + 14, 8, 12, `k${i}`), false)} /><path d={poly(jag(620 + i * 14, y + 14, 960, y, 8, 12, `l${i}`), false)} /></React.Fragment>)}
        <path d={poly(ys.filter((y) => y < 1380).map((y): Pt => [mid(y) - 34, y]), false)} stroke="#2F86C4" strokeWidth={11} /><path d={poly(ys.filter((y) => y < 1380).map((y): Pt => [mid(y) + 34, y]), false)} stroke="#2F86C4" strokeWidth={11} /><path d="M760 640Q800 800 740 960M740 960l-10 -44M740 960l40 -24" stroke="#E2452F" strokeWidth={13} />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${170 + i * 24} ${1330 + (i % 3) * 10}l34 -44`} strokeWidth={3} />)}
      </g> : null}
    </g>
  );
};

const Model: React.FC<{ f: number }> = ({ f }) => {
  const alive = ramp(f, c("how it"), TRICK - 2), z = ramp(f, c("may have gone"), TRICK + 6), s = mix(0.84, 1, z), draw = ramp(f, NOTE, NOTE + 26, (t) => t);
  const st = [c("more water"), c("came through"), c("even deeper")], g = st.map((q) => springAt(f, q - 2, 13, 120));
  const w = 13 + 26 * ramp(f, CUTS, c("the rock")) + 46 * g[0] + 66 * g[1] + 80 * g[2], cut = 0.32 * ramp(f, c("cut into"), e("the rock")) + 0.2 * g[0] + 0.2 * g[1] + 0.34 * g[2];
  const run = ramp(f, TRICK + 4, c("trickle") + 8, (t) => t), loop = clamp01((f - MORE) / 8) * (1 - ramp(f, BIG - 6, BIG)), sh = hit(f, st[2], 7) * 7;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#C98F5A" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sh * Math.sin(f * 2.2)}px,${mix(-40, 0, z)}px) scale(${s}) rotate(${mix(-2.5, 0, z)}deg)`, transformOrigin: "50% 45%" }}>
        <Pic>
          {z < 1 ? [0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M-200 ${i * 330 - 60}H1300`} stroke="#8E5C32" strokeOpacity={0.5} strokeWidth={8} />) : null}
          <defs><clipPath id="md-c"><rect x={mix(90, -20, z)} y={mix(150, -20, z)} width={mix(920, 1120, z)} height={mix(1330, 1960, z)} rx={mix(20, 0, z)} /></clipPath></defs>
          <rect x={64} y={134} width={990} height={1390} rx={26} fill="#5E3A22" opacity={0.35 * (1 - z)} /><rect x={46} y={100} width={988} height={1400} rx={26} fill="#FFF8E4" />
          {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M60 ${170 + i * 52}H1020`} stroke="#D9E8EE" strokeWidth={3} />)}
          <g clipPath="url(#md-c)"><Slope f={f} ink={alive} run={run} w={w} cut={cut} />{draw < 1 ? <rect x={mix(60, 1040, draw)} y={150} width={1000} height={1330} fill="#FFF8E4" /> : null}</g>
          {z < 1 ? <g opacity={1 - z}>{Array.from({ length: 13 }, (_, i) => <g key={i}><circle cx={100 + i * 73} cy={124} r={15} fill="#5E3A22" /><path d={`M${100 + i * 73} 128V74`} stroke="#DDE6EC" strokeWidth={13} strokeLinecap="round" /></g>)}
            <g transform={`translate(${mix(110, 1010, draw)} ${720 + 420 * Math.sin(draw * 17)}) rotate(28)`}><path d="M0 0L-20 -62H20Z" fill="#F2CFA2" /><path d="M0 0L-7 -22H7Z" fill="#3B4660" /><rect x={-20} y={-330} width={40} height={270} fill="#FFC62E" /><rect x={-20} y={-364} width={40} height={36} fill="#E2657A" /></g></g> : null}
          {/* stones rolling out of the cut */}
          {f > CUTS ? Array.from({ length: 13 }, (_, i) => { const p = (f - CUTS - i * 9) / 34; if (p < 0 || f > BIG + 10) return null; const q = p % 1, y = mix(560, 1700, q * q), sd = i % 2 ? 1 : -1, r = (16 + 22 * random(`sz${i}`)) * (0.6 + q); return <path key={i} transform={`translate(${mid(y) + sd * (w * 0.4 + 20 + 40 * random(`sq${i}`)) - sd * 10 * Math.abs(Math.sin(q * 16))} ${y - 40 * Math.abs(Math.sin(q * 14)) * (1 - q)}) rotate(${f * 14 * sd}) scale(${r / 40})`} d="M-40 -8L-14 -36L28 -26L40 12L6 38L-32 24Z" fill="#C98D58" stroke="#4E2C18" strokeWidth={5} opacity={clamp01(q * 9)} />; }) : null}
          {loop > 0 ? <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={loop}>{[["#FFFFFF", 38], ["#FF6A2B", 24]].map(([col, sw]) => <g key={col} stroke={String(col)} strokeWidth={Number(sw)}><path d="M330 860A300 300 0 0 0 330 1140M330 1140l-62 -26M330 1140l12 -66" /><path d="M750 1140A300 300 0 0 0 750 860M750 860l62 26M750 860l-12 66" /></g>)}</g> : null}
        </Pic>
      </div>
      <T x={540} y={760} size={mix(74, 88, loop > 0 ? hit(f, st[1], 8) + hit(f, st[0], 8) : 0)} at={c("more water")} out={BIG + 4} edge="#0F5E94">MORE WATER</T>
      <T x={540} y={1240} size={mix(74, 88, hit(f, st[2], 8))} at={c("cut even") - 2} out={BIG + 4} color="#FFE14D" edge="#5A2A0A">DEEPER CUT</T>
    </div>
  );
};

/** 100 million cubic metres as a cube 464 m a side, beside the Empire State Building (443 m), both 1.1 px per metre. */
const Second: React.FC<{ f: number }> = ({ f }) => {
  const at = [CUBE + 10, CUBE + 40, CUBE + 70], G = 1400, a = 510, dx = 105, dy = 92, X = 395, j = at.reduce((s, q) => s + hit(f, q, 4), 0), n = at.filter((q) => f >= q).length, spill = clamp01((f - at[1]) / 20);
  const EH = 487, ex = 205;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${10 * j * Math.sin(f * 2.4)}px)` }}>
      <Pic>
        <defs><LG id="cs-s" c={["#6C8FD6", "#F2B8C6", "#FFE3B8"]} /><LG id="cs-w" c={["#6FE0E6", "#1F98C6", "#0F639E"]} /><LG id="cs-e" h c={["#F3E6CF", "#D9C09A", "#A98C68"]} /></defs>
        <rect width={1080} height={1920} fill="url(#cs-s)" />
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 56 - 10} y={G - 70 - 150 * random(`nb${i}`)} width={52} height={300} fill="#C79BB6" opacity={0.75} />)}
        <rect y={G} width={1080} height={520} fill="#7C8FA8" /><rect y={G} width={1080} height={26} fill="#A9B8C9" />
        <g transform={`translate(${ex} ${G})`}>{([[75, 0, 62], [58, 62, 150], [44, 150, 372], [32, 372, 408], [18, 408, 428]] as const).map(([w, y0, y1], i) => <g key={i}><rect x={-w} y={-y1 * 1.0} width={w * 2} height={y1 - y0} fill="url(#cs-e)" stroke="#7E6547" strokeWidth={2.5} />{Array.from({ length: Math.floor(w / 9) }, (_, q) => <path key={q} d={`M${-w + 10 + q * 18} ${-y1 + 6}V${-y0 - 4}`} stroke="#6E7F92" strokeWidth={6} strokeDasharray="8 6" />)}</g>)}<path d={`M0 -428V${-EH}`} stroke="#7E6547" strokeWidth={9} /></g>
        {f >= at[0] ? <g opacity={clamp01(n - 0.2)}><path d={wave(-10, 1090, G + 40 - 46 * Math.min(1, n / 2) * spill, 1930, f * 2.4, 14, 210)} fill="url(#cs-w)" opacity={0.95} /><path d={wave(-10, 1090, G + 40 - 46 * Math.min(1, n / 2) * spill, G + 58 - 46 * Math.min(1, n / 2) * spill, f * 2.4, 14, 210)} fill="#EFFFFF" /></g> : null}
        {at.map((q, i) => {
          const s = clamp01((f - q + 8) / 8), die = i < 2 ? ramp(f, at[i + 1] - 9, at[i + 1] - 1, in2) : 0; if (s <= 0 || die >= 1) return null;
          const y = mix(G - 300, G, s * s), h = a * (1 - die) * (1 - 0.07 * hit(f, q, 3)), wd = a * (1 + 0.35 * die), x = X - (wd - a) / 2;
          return <g key={i} transform={`translate(${x} ${y})`} strokeLinejoin="round" stroke="#E4FDFF" strokeWidth={5} opacity={(1 - die * 0.5) * clamp01(s * 2)}><path d={`M0 0V${-h}H${wd}V0Z`} fill="url(#cs-w)" opacity={0.93} /><path d={`M0 ${-h}L${dx} ${-h - dy}H${wd + dx}L${wd} ${-h}Z`} fill="#A5F2F2" /><path d={`M${wd} ${-h}L${wd + dx} ${-h - dy}V${-dy}L${wd} 0Z`} fill="#0F6EA6" />
            {Array.from({ length: 5 }, (_, r) => <path key={r} d={`M36 ${-h + 80 + r * 84 * (1 - die)}q40 -18 80 0t80 0t80 0t80 0t80 0`} stroke="#DDFBFF" strokeOpacity={0.4} strokeWidth={6} fill="none" transform={`translate(${10 * Math.sin(f / 7 + r)} 0)`} />)}</g>;
        })}
        {at.map((q, i) => f >= q && f < q + 16 ? <g key={i} fill="#EFFFFF" opacity={1 - (f - q) / 16}>{Array.from({ length: 16 }, (_, r) => <circle key={r} cx={650 + (r - 7.5) * (40 + (f - q) * 3)} cy={G - 10 - 90 * random(`sp${i}${r}`) * Math.sin(((f - q) / 16) * 3.1)} r={14 + 18 * random(`sr${i}${r}`)} />)}</g> : null)}
      </Pic>
      <T x={540} y={230} size={108} at={CUBE - 1} edge="#1B3E78">100,000,000 m³</T>
      <T x={540} y={370} size={86} at={c("every second") - 1} color="#FFE14D" edge="#1B3E78">EVERY SECOND</T>
      <T x={650} y={1140} size={78} at={at[0] + 5} edge="#0B4A7C">464 m</T>
      <Chip x={222} y={1476} text="EMPIRE STATE" at={CUBE + 4} size={38} />
    </div>
  );
};

/** One Amazon, then hundreds of them. */
const Amazon: React.FC<{ f: number }> = ({ f }) => {
  const at = c("hundreds") + 6, z = ramp(f, at - 2, at + 26, out3), s = mix(1, 0.115, z), n = 216;
  const rib = "M-20 -560C130 -420 -160 -260 0 -90S150 190 -10 330S-90 500 20 580";
  return (
    <>
      <Pic>
        <defs><LG id="am-g" c={["#2F8A4B", "#1F6B3C", "#2A7A3C"]} /></defs><rect width={1080} height={1920} fill="url(#am-g)" />
        {Array.from({ length: 150 }, (_, i) => <circle key={i} cx={540 + (random(`tx${i}`) * 1200 - 600) * mix(1.25, 1, z)} cy={random(`ty${i}`) * 1920} r={mix(56, 20, z) * (0.5 + random(`tr${i}`))} fill={["#3FA257", "#247A40", "#58B45C"][i % 3]} opacity={0.6} />)}
        <g transform={`translate(540 ${mix(960, 1080, z)}) scale(${s})`} fill="none" strokeLinecap="round">
          {Array.from({ length: n }, (_, i) => { const col = (i % 27) - 13, row = Math.floor(i / 27) - 4, d = Math.hypot(col * 0.5, row) , o = clamp01((f - at + 1 - d * 1.9) / 5); const main = col === 0 && row === 0; return main || o > 0 ? <g key={i} transform={`translate(${col * 345} ${row * 1240})`} opacity={main ? 1 : o}><path d={rib} stroke="#C9B27A" strokeWidth={200} /><path d={rib} stroke="#2FA3D2" strokeWidth={156} /><path d={rib} stroke="#BDF3FF" strokeWidth={main ? 12 : 26} strokeDasharray="110 90" strokeDashoffset={-f * 26} /></g> : null; })}
        </g>
      </Pic>
      <T x={540} y={220} size={108} at={AMA - 1} edge="#0E3B22">AMAZON RIVER</T>
      <T x={540} y={380} size={124} at={at - 4} color="#FFE14D" edge="#0E3B22">× HUNDREDS</T>
    </>
  );
};

/** Water climbs a marked pole: more than 10 m between one sunrise and the next. 84 px per metre. */
const Pole: React.FC<{ f: number }> = ({ f }) => {
  const q = ramp(f, c("risen"), e("ten meters"), (t) => t * 0.6 + 0.4 * t * t), h = 10.6 * q, y = 1470 - h * 84, d = clamp01((f - DAY) / (HOUSE - DAY)), sx = mix(120, 960, d), sy = 470 - 270 * Math.sin(Math.PI * d);
  return (
    <>
      <Pic>
        <defs><LG id="po-s" c={["#2E9AD8", "#8FD3EE", "#FFE6BE"]} /><LG id="po-w" c={["#5FD9D6", "#1F98BE", "#0D5A92"]} /><LG id="po-r" h c={["#B9794A", "#8E5631"]} /></defs>
        <rect width={1080} height={1920} fill="url(#po-s)" /><rect width={1080} height={1920} fill="#FF8A4A" opacity={0.3 * Math.abs(d * 2 - 1) ** 2} /><Sun x={sx} y={sy} r={64} f={f} />
        <path d="M560 1500L660 1260L760 1300L860 1080L960 1120L1100 900V1930H560Z" fill="#D9AC76" opacity={0.8} />
        <rect y={1470} width={1080} height={450} fill="#F1E6CC" />
        <path d={`M-20 ${520}H250L300 545L282 700L322 860L296 1040L340 1220L318 1480V1930H-20Z`} fill="url(#po-r)" stroke="#5E3520" strokeWidth={6} />{Array.from({ length: 11 }, (_, i) => <path key={i} d={poly(jag(-10, 600 + i * 82, 286 + (i % 2) * 18, 612 + i * 82, 7, 12, `pr${i}`), false)} fill="none" stroke={i % 3 ? "#5E3520" : "#F0C48C"} strokeOpacity={0.5} strokeWidth={i % 3 ? 7 : 16} />)}
        <Man x={170} y={522} h={152} p={q > 0.75 ? POSE.up : POSE.point} t={f} />
        <rect x={596} y={520} width={58} height={990} rx={12} fill="#FFFFFF" stroke="#24384C" strokeWidth={6} />{Array.from({ length: 11 }, (_, i) => <g key={i}>{i < 11 && i % 2 === 0 ? <rect x={599} y={1470 - (i + 1) * 84} width={52} height={84} fill="#E2452F" /> : null}<path d={`M654 ${1470 - i * 84}h${i % 5 ? 26 : 52}`} stroke="#24384C" strokeWidth={8} /></g>)}
        <path d={wave(-20, 1100, y, 1930, f * 1.6, 15, 230)} fill="url(#po-w)" opacity={0.86} /><path d={wave(-20, 1100, y, y + 18, f * 1.6, 15, 230)} fill="#F1FFFF" />
        {Array.from({ length: 24 }, (_, i) => { const u = (random(`pb${i}`) + f / 40) % 1; return <circle key={i} cx={random(`pc${i}`) * 1080} cy={mix(1560, y + 30, u)} r={5 + 9 * random(`pd${i}`)} fill="none" stroke="#E4FFFF" strokeWidth={3} opacity={q > 0.05 ? 0.6 : 0} />; })}
      </Pic>
      <T x={790} y={1050} size={62} at={DAY + 8} edge="#24384C">5 m</T>
      <T x={850} y={640} size={118} at={c("more than ten")} color="#FFE14D" edge="#0B3A5C">10+ m</T>
      <T x={848} y={760} size={56} at={c("in a single") - 1} edge="#0B3A5C">IN ONE DAY</T>
    </>
  );
};

const House: React.FC<{ x: number; y: number; h: number; col: string }> = ({ x, y, h, col }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 300})`} strokeLinejoin="round"><rect x={-170} y={-246} width={340} height={246} fill={col} stroke="#4E2C18" strokeWidth={6} /><path d="M-196 -240L-150 -300H150L196 -240Z" fill="#B5402B" stroke="#4E2C18" strokeWidth={6} />
    {[0, 1, 2].map((r) => <g key={r}><path d={`M-170 ${-82 * r}H170`} stroke="#4E2C18" strokeOpacity={0.5} strokeWidth={5} />{[-125, -42, 42, 125].map((wx, i) => r === 0 && i === 1 ? <rect key={i} x={wx - 22} y={-64} width={44} height={64} fill="#6E4326" stroke="#4E2C18" strokeWidth={4} /> : <rect key={i} x={wx - 20} y={-82 * r - 62} width={40} height={42} fill="#FFF1B8" stroke="#4E2C18" strokeWidth={4} />)}</g>)}</g>
);
const Houses: React.FC<{ f: number }> = ({ f }) => {
  const at = [HOUSE, c("building"), c("every day")], H0 = 318, base = 1500, up = at.map((q, i) => ramp(f, q + (i ? 6 : 8), i < 2 ? at[i + 1] - 1 : at[2] + 18, (t) => t)), lv = up.reduce((s, q) => s + q, 0) * H0, y = base - lv - 6;
  return (
    <>
      <Pic>
        <defs><LG id="ho-s" c={["#F7A65E", "#FFD79A", "#CFEAF0"]} /><LG id="ho-w" c={["#54D2D0", "#1D8FBA", "#0C538A"]} /></defs>
        <rect width={1080} height={1920} fill="url(#ho-s)" /><Sun x={900} y={230} r={70} f={f} />
        <path d="M0 1500L120 1240L260 1330L420 1120L640 1300L820 1160L1080 1340V1930H0Z" fill="#E2A66E" opacity={0.7} /><rect y={1494} width={1080} height={430} fill="#C98F5A" />
        {at.map((q, i) => { const s = i ? clamp01((f - q + 7) / 8) : 1; return s > 0 ? <House key={i} x={430} y={mix(-60, base - i * H0, s * s)} h={H0 - 6} col={["#F4D08A", "#9FD3C2", "#F2A7A0"][i]} /> : null; })}
        <path d={wave(-20, 1100, y, 1930, f * 1.5, 13, 220)} fill="url(#ho-w)" opacity={0.8} /><path d={wave(-20, 1100, y, y + 17, f * 1.5, 13, 220)} fill="#F1FFFF" />
        {[1, 2, 3].map((i) => up[i - 1] > 0.9 ? <path key={i} d={`M650 ${base - i * H0}H730`} stroke="#FFE14D" strokeWidth={10} strokeLinecap="round" /> : null)}
      </Pic>
      {at.map((q, i) => <T key={i} x={850} y={base - i * H0 - 160} size={86} at={q} color={["#FFFFFF", "#FFFFFF", "#FFE14D"][i]} edge="#0C3F6A">{`DAY ${i + 1}`}</T>)}
    </>
  );
};

const VOL = med.areas.map((a) => a[1] / med.areas[0][1]);
/** sea level (km below today) at which the basin holds share p of its water */
export const levelFor = (p: number) => { for (let i = 1; i < VOL.length; i++) if (VOL[i] <= p) return mix(LV[i - 1], LV[i], (VOL[i - 1] - p) / (VOL[i - 1] - VOL[i])); return LV[LV.length - 1]; };
const Refill: React.FC<{ f: number }> = ({ f }) => {
  const p = 0.9 * ramp(f, FILL - 4, e("ninety percent") + 0, (t) => t), more = ramp(f, FILL, len(S), (t) => t), v = { x: 175, y: -60, k: 0.262, sx: 540, sy: 620 }, g = proj(v)(GIB), mo = 22 * ramp(f, c("the water may"), e("two years") - 2, (t) => t);
  return (
    <>
      <MapView v={v} level={levelFor(Math.max(0.02, p))}><Arrow a={[g[0] - 62 + 6 * Math.sin(f / 4), g[1]]} b={[g[0] + 62 + 6 * Math.sin(f / 4), g[1] - 6]} w={36} c="#FFFFFF" edge="#0C4F94" /></MapView>
      <Pic>
        <defs><LG id="rf-p" c={["#0F6E9E", "#0B4A7C"]} /><LG id="rf-b" h c={["#7DE8E2", "#2FB3D8"]} /></defs>
        <path d={wave(-20, 1100, 930, 1930, f, 10, 220)} fill="url(#rf-p)" /><path d={wave(-20, 1100, 930, 943, f, 10, 220)} fill="#D8FCFF" opacity={0.3 + 0.2 * more} />
        <rect x={80} y={1128} width={920} height={74} rx={37} fill="#083456" stroke="#D8FCFF" strokeWidth={6} /><rect x={90} y={1138} width={Math.max(54, 900 * p)} height={54} rx={27} fill="url(#rf-b)" />
        {Array.from({ length: 24 }, (_, i) => { const x = 90 + (i % 12) * 76, y = 1348 + Math.floor(i / 12) * 98, o = clamp01(mo - i); return <g key={i}><rect x={x} y={y} width={64} height={82} rx={10} fill="#FFF8E4" /><rect x={x} y={y} width={64} height={22} rx={10} fill={i < 12 ? "#E2452F" : "#F2A62E"} />{o > 0 ? <path d={`M${x + 14} ${y + 52}l14 16l${24} -30`} pathLength={1} strokeDasharray={`${o} 1`} stroke="#1D8FBA" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}</g>; })}
      </Pic>
      <T x={540} y={1046} size={128} at={FILL + 2} color="#FFE14D" edge="#062B48">{`${Math.round(p * 100)}%`}</T>
      <T x={540} y={1278} size={76} at={c("under two") - 1} edge="#062B48">UNDER 2 YEARS</T>
    </>
  );
};

export const Flood: React.FC = () => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Shot a={0} b={NOTE + 8}>{(g) => <Dam f={g} />}</Shot>
      <T x={540} y={190} size={116} at={c("five point") - 1} out={c("broke") + 10} color="#FFE14D" edge="#26305A">5.3 MILLION</T><T x={540} y={310} size={84} at={c("years ago") - 1} out={c("broke") + 10} edge="#26305A">YEARS AGO</T>
      <Shot a={NOTE - 2} b={BIG + 8} enter="up">{(g) => <Model f={g} />}</Shot>
      <Shot a={BIG - 2} b={CUBE + 10} enter="zoom" n={8} oy={600}>{() => <Sequence from={BIG - 2} layout="none"><Clip name="gorge" /></Sequence>}</Shot>
      <Shot a={CUBE - 3} b={AMA + 10} enter="down">{(g) => <Second f={g} />}</Shot>
      <Shot a={AMA - 3} b={DAY + 10} enter="left">{(g) => <Amazon f={g} />}</Shot>
      <Shot a={DAY - 3} b={HOUSE + 10} enter="iris" oy={960}>{(g) => <Pole f={g} />}</Shot>
      <Shot a={HOUSE - 3} b={FILL + 10} enter="up">{(g) => <Houses f={g} />}</Shot>
      <Shot a={FILL - 4} b={len(S)} enter="zoom">{(g) => <Refill f={g} />}</Shot>
    </>
  );
};
