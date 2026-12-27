import React from "react";
import { Arrow, LG, Steam, Sun, clamp01, mix, random, wave, type Pt } from "./scene";

export const TUB = { top: 760, bot: 1130, l: 150, r: 930 };
/** y of the water surface for level 0..1 */
export const surf = (lv: number) => mix(TUB.bot - 30, TUB.top + 26, lv);
/** A bathtub on a hot beach, front cut away. tap 0..1 = how open; sun = heat 0..1; out/inn = size of the vapour and the river+rain flows; notch = levels to mark. */
export const Tub: React.FC<{ f: number; level: number; tap: number; heat?: number; out?: number; river?: number; rain?: number; notches?: { lv: number; o: number }[] }> = ({ f, level, tap, heat = 0, out = 0, river = 0, rain = 0, notches = [] }) => {
  const y = surf(level), { top, bot, l, r } = TUB, inner = `M${l + 34} ${top + 6}Q${l + 50} ${bot - 20} ${l + 170} ${bot - 18}H${r - 170}Q${r - 50} ${bot - 20} ${r - 34} ${top + 6}Z`;
  return (
    <g>
      <defs>
        <LG id="tb-sky" c={["#2FA4E6", "#8FD6F5", "#FFF0CE"]} /><LG id="tb-sand" c={["#F7DDA0", "#E9BC72", "#D49A55"]} /><LG id="tb-en" c={["#FFFFFF", "#EAF1F6", "#B9CAD8"]} /><LG id="tb-w" c={["#4FD0E6", "#1787C4", "#0D5FA0"]} /><LG id="tb-in" c={["#DDE9F0", "#C2D5E1"]} /><LG id="tb-br" h c={["#8A5A17", "#F6D071", "#B77F24"]} />
        <clipPath id="tb-c"><path d={inner} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="url(#tb-sky)" />
      <rect width={1080} height={1920} fill="#FF9A3C" opacity={0.22 * heat} />
      <Sun x={810} y={290} r={mix(84, 124, heat)} f={f} />
      <path d="M0 1010Q240 930 520 985T1080 940V1920H0Z" fill="#F3D08D" /><path d="M0 1090Q300 1010 620 1075T1080 1050V1920H0Z" fill="url(#tb-sand)" />
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${random(`sa${i}`) * 1040} ${1240 + random(`sb${i}`) * 640}q30 -9 60 0`} stroke="#B97F3F" strokeOpacity={0.45} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      <ellipse cx={540} cy={bot + 74} rx={430} ry={30} fill="#8A5A2A" opacity={0.35} />
      {/* rain cloud and thin rain */}
      {rain > 0 ? <g opacity={clamp01(rain * 2)}>
        {Array.from({ length: 7 }, (_, i) => { const p = (f / 20 + random(`rr${i}`)) % 1, yy = mix(420, y - 10, p); return <line key={i} x1={300 + i * 22} x2={296 + i * 22} y1={yy} y2={yy + 34} stroke="#1E7FC2" strokeWidth={7} strokeLinecap="round" opacity={rain * 0.9} />; })}
        <g transform={`translate(${mix(160, 370, rain)} 370)`} fill="#FFFFFF"><circle cx={-80} cy={10} r={48} /><circle cx={-20} cy={-26} r={66} /><circle cx={56} cy={-4} r={54} /><rect x={-120} y={6} width={232} height={52} rx={26} /><path d="M-118 34h228q-6 24 -28 24h-170q-24 0 -30 -24z" fill="#B7CEDF" /></g>
      </g> : null}
      {/* tap */}
      <rect x={-10} y={598} width={196} height={56} fill="url(#tb-en)" stroke="#8FA6B7" strokeWidth={4} /><path d={`M150 584H226Q262 584 262 622V700H206V654H150Z`} fill="url(#tb-en)" stroke="#8FA6B7" strokeWidth={5} strokeLinejoin="round" />
      <g transform={`translate(186 584) rotate(${mix(0, 270, tap)})`}><rect x={-62} y={-15} width={124} height={30} rx={15} fill="#E23B2E" stroke="#8E1A12" strokeWidth={4} /><rect x={-15} y={-62} width={30} height={124} rx={15} fill="#E23B2E" stroke="#8E1A12" strokeWidth={4} /><circle r={20} fill="#FFFFFF" /></g>
      {tap > 0.02 ? <path d={`M${234 - 25 * tap} 700Q${234 - 27 * tap + 3 * Math.sin(f)} ${y - 90} ${234 - 22 * tap} ${y + 8}H${234 + 22 * tap}Q${234 + 27 * tap + 3 * Math.cos(f * 1.3)} ${y - 90} ${234 + 25 * tap} 700Z`} fill="#49C2E6" /> : null}
      {tap > 0.02 ? <path d={`M${234 - 8 * tap} 700V${y}`} stroke="#E6FCFF" strokeWidth={9 * tap} strokeDasharray="40 26" strokeDashoffset={-f * 22} /> : null}
      {/* river: thin gutter from the right */}
      {river > 0 ? <g><path d={`M1090 652L900 716L904 742L1090 684Z`} fill="#A8743C" stroke="#6E4520" strokeWidth={4} opacity={clamp01(river * 3)} /><path d={`M${mix(1090, 902, clamp01(river * 1.4))} ${mix(660, 724, clamp01(river * 1.4))}L1090 660`} stroke="#2F9BD6" strokeWidth={15} fill="none" />{river > 0.7 ? <path d={`M900 726Q878 736 876 ${y}`} stroke="#2F9BD6" strokeWidth={13} fill="none" strokeLinecap="round" /> : null}</g> : null}
      {/* tub */}
      {[230, 850].map((x) => <path key={x} d={`M${x - 46} ${bot - 6}Q${x - 40} ${bot + 60} ${x - 62} ${bot + 76}H${x + 62}Q${x + 40} ${bot + 60} ${x + 46} ${bot - 6}Z`} fill="url(#tb-br)" stroke="#6E4712" strokeWidth={4} />)}
      <path d={`M${l - 6} ${top}Q${l + 8} ${bot + 22} ${l + 160} ${bot + 24}H${r - 160}Q${r - 8} ${bot + 22} ${r + 6} ${top}Z`} fill="url(#tb-en)" stroke="#8FA6B7" strokeWidth={6} />
      <path d={inner} fill="url(#tb-in)" />
      <g clipPath="url(#tb-c)">
        <path d={wave(l, r, y, bot + 10, f, 7 + 6 * tap, 150)} fill="url(#tb-w)" /><path d={wave(l, r, y, y + 14, f, 7 + 6 * tap, 150)} fill="#C9F8FF" opacity={0.75} />
        {notches.map((n, i) => n.o > 0 ? <g key={i} opacity={n.o}><path d={`M${l + 40} ${surf(n.lv)}H${r - 40}`} stroke="#E2562B" strokeWidth={6} strokeDasharray="22 16" /></g> : null)}
        {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={300 + i * 130 + 18 * Math.sin(f / 13 + i)} cy={y + 60 + 34 * (i % 3)} rx={46} ry={7} fill="#BFF4FF" opacity={0.28} />)}
      </g>
      <rect x={l - 34} y={top - 26} width={r - l + 68} height={40} rx={20} fill="url(#tb-en)" stroke="#8FA6B7" strokeWidth={5} />
      <path d={`M${l + 34} ${top + 60}Q${l + 50} ${bot - 110} ${l + 96} ${bot - 60}`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
      {out > 0 ? <><Steam f={f} n={22} x0={300} x1={880} y0={y - 10} y1={420} r={34} o={0.55 * out} />
        {([[470, 0], [630, 5], [790, 10]] as Pt[]).map(([x, d], i) => <Arrow key={i} a={[x, y - 20 - 8 * Math.sin(f / 6 + d)]} b={[x + 14 * i, 470 - 12 * Math.sin(f / 6 + d)]} w={82} t={clamp01(out * 1.5 - i * 0.22)} c="#FF7A2B" edge="#FFF3DC" />)}</> : null}
    </g>
  );
};

/** Seesaw: tip -1..1 (positive = left side heavier). */
export const Balance: React.FC<{ x: number; y: number; tip: number; left: number; right: number; o?: number }> = ({ x, y, tip, left, right, o = 1 }) => {
  const drop = (s: number, c: string) => <path transform={`scale(${s})`} d="M0 -78Q44 -22 44 8A44 44 0 0 1 -44 8Q-44 -22 0 -78Z" fill={c} stroke="#FFFFFF" strokeWidth={6 / Math.max(0.2, s)} />;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <path d="M-70 96L0 0L70 96Z" fill="#7A4A22" stroke="#4E2C10" strokeWidth={5} strokeLinejoin="round" />
      <g transform={`rotate(${-tip * 12})`}><rect x={-350} y={-15} width={700} height={30} rx={15} fill="#A96A33" stroke="#4E2C10" strokeWidth={5} />
        {left > 0.02 ? <g transform="translate(-262 -72)">{drop(1.3 * left, "#FF7A2B")}</g> : null}{right > 0.02 ? <g transform="translate(270 -44)">{drop(0.6 * right, "#2F9BD6")}</g> : null}</g>
      <circle r={17} fill="#F6D071" stroke="#4E2C10" strokeWidth={5} />
    </g>
  );
};
