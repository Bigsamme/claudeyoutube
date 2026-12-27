import React, { useMemo } from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { Svg } from "../../../../templates/remotion/Hud";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Defs as KolaDefs, Derrick } from "./A-deep";
import { clamp01, DeepEarth, Label, line, mix, out3, ramp, springAt, TAU } from "./A-kit";

const KM = 12.262 / 6371, io = Easing.inOut(Easing.cubic);
/** Outline that turns from a circle (m = 0) into an apple cut in half (m = 1). Angles run clockwise from the top. */
const rim = (a: number, m: number) => { const d = Math.min(a, TAU - a); return 1 + m * (0.07 * Math.sin(a) ** 2 - 0.25 * Math.exp(-((d / 0.4) ** 2)) - 0.11 * Math.exp(-(((a - Math.PI) / 0.34) ** 2)) - 0.03 * Math.cos(a - Math.PI) * (a > 1.6 && a < 4.7 ? 1 : 0)); };
const appleAt = (cx: number, cy: number, r: number, a: number, m: number): [number, number] => { const q = r * rim(a, m); return [cx + Math.sin(a) * q, cy - Math.cos(a) * q]; };
const applePath = (cx: number, cy: number, r: number, m: number) => `${line(new Array(120).fill(0).map((_, i) => appleAt(cx, cy, r, (i / 120) * TAU, m)))} z`;

const Tex: React.FC<{ x: number; y: number; z: number }> = ({ x, y, z }) => {
  const t = useMemo(() => ({
    w: new Array(24).fill(0).map((_, i) => ({ y: 60 + i * 140 + random("ay" + i) * 60, a: 14 + random("aa" + i) * 34, w: 10 + random("aw" + i) * 60, c: i % 3 })),
    p: new Array(70).fill(0).map((_, i) => ({ x: random("bpx" + i) * 6600 - 3300, y: 40 + random("bpy" + i) * 3200, r: 20 + random("bpr" + i) ** 2 * 90, a: random("bpa" + i) * 180, c: i % 3 })),
  }), []);
  return <>{[0, 1, 2, 3].map((j) => { const s = z * 5 ** j, o = clamp01(1.15 - Math.abs(Math.log(s)) / Math.log(5)); return o <= 0 ? null : <g key={j} opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    {t.w.map((q, i) => <path key={i} d={`M -3500 ${q.y} ${new Array(7).fill(0).map((_, n) => `q 250 ${(n + i) % 2 ? q.a : -q.a} 500 0 t 500 0`).join(" ")}`} fill="none" stroke={["#8A4A2E", "#2E1610", "#A5603A"][q.c]} strokeWidth={q.w} opacity={0.55} />)}
    {t.p.map((q, i) => <path key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.r / 40})`} d="M -40 0 L -14 -26 L 26 -20 L 40 6 L 8 26 L -24 20 z" fill={["#C98F6A", "#24110C", "#7A4630"][q.c]} opacity={0.5} />)}
  </g>; })}</>;
};

const Kitchen: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs><linearGradient id="ap-w" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#FFF9E6" /><stop offset="1" stopColor="#F8DFAE" /></linearGradient><linearGradient id="ap-t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#D99A56" /><stop offset="1" stopColor="#A8682F" /></linearGradient></defs>
    <rect width={1920} height={1080} fill="url(#ap-w)" />
    {new Array(12).fill(0).map((_, i) => <path key={i} d={`M ${i * 180 - 20} 0 V 780`} stroke="#EBCB92" strokeWidth={5} opacity={0.5} />)}{[130, 310, 490, 670].map((y) => <path key={y} d={`M 0 ${y} H 1920`} stroke="#EBCB92" strokeWidth={5} opacity={0.5} />)}
    {[0, 1, 2].map((i) => <path key={i} d={`M ${120 + i * 330 + 10 * Math.sin(f / 50)} -10 h 210 l -380 800 h -210 z`} fill="#FFFFFF" opacity={0.42} />)}
    <rect y={780} width={1920} height={300} fill="url(#ap-t)" /><rect y={780} width={1920} height={12} fill="#F4C78A" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 0 ${826 + i * 54} q 480 ${i % 2 ? 22 : -18} 960 0 t 960 0`} stroke="#8A5226" strokeWidth={5} fill="none" opacity={0.4} />)}
  </g>
);

const Lens: React.FC<{ f: number; t: number; from: [number, number]; hole: number }> = ({ f, t, from, hole }) => {
  const [x, y, r] = [1400, 420, 300], s = Math.max(0.001, t), top = 330, bot = 610, cells = useMemo(() => new Array(60).fill(0).map((_, i) => [1080 + (i % 12) * 58 + (Math.floor(i / 12) % 2) * 28, 640 + Math.floor(i / 12) * 44, 22 + random("ce" + i) * 8]), []);
  const wall = `M 1050 ${top + 26} Q 1400 ${top - 26} 1750 ${top + 26}`, X = mix(from[0], x, t), Y = mix(from[1], y, t);
  return <g>
    <path d={`M ${from[0]} ${from[1] - 16} L ${X - 40 * s} ${Y - r * s * 0.98} L ${X - 40 * s} ${Y + r * s * 0.98} L ${from[0]} ${from[1] + 16} z`} fill="#FFFFFF" opacity={0.45} />
    <circle cx={from[0]} cy={from[1]} r={20} fill="none" stroke="#2A3A55" strokeWidth={6} />
    <g transform={`translate(${X} ${Y}) scale(${s}) translate(${-x} ${-y})`}>
      <path d={`M ${x + 205} ${y + 205} L ${x + 345} ${y + 345}`} stroke="#5A3418" strokeWidth={62} strokeLinecap="round" /><path d={`M ${x + 235} ${y + 225} L ${x + 340} ${y + 330}`} stroke="#A8682F" strokeWidth={16} strokeLinecap="round" />
      <defs><clipPath id="ap-l"><circle cx={x} cy={y} r={r} /></clipPath><linearGradient id="ap-p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F0503C" /><stop offset="0.6" stopColor="#C81F2B" /><stop offset="1" stopColor="#8E1220" /></linearGradient></defs>
      <g clipPath="url(#ap-l)"><rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill="#CBEAF7" />
        <path d={`${wall} V 800 H 1050 z`} fill="#FFF3CC" />{cells.map(([a, b, q], i) => <ellipse key={i} cx={a} cy={b} rx={q * 1.15} ry={q} fill="#FFFBE8" stroke="#E9CF8C" strokeWidth={4} />)}
        <path d={`${wall} V ${bot} Q 1400 ${bot - 40} 1050 ${bot} z`} fill="url(#ap-p)" />
        {new Array(4).fill(0).map((_, i) => <path key={i} d={`M 1050 ${top + 74 + i * 58} Q 1400 ${top + 24 + i * 56} 1750 ${top + 74 + i * 58}`} fill="none" stroke="#FFB0A0" strokeWidth={5} opacity={0.3} />)}
        <path d={wall} fill="none" stroke="#FFD9C9" strokeWidth={14} />
        <rect x={1384} y={top - 4} width={32} height={6 + 160 * hole} fill="#1A0508" /><rect x={1394} y={top - 4} width={12} height={150 * hole} fill="#C9D3DA" /><circle cx={1400} cy={top + 160 * hole} r={24} fill="#FFC53A" opacity={0.55 + 0.25 * Math.sin(f / 4)} />
        <Derrick x={1400} y={top + 2} h={150} t={1} f={f} />
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke="#5F6C78" strokeWidth={30} /><circle cx={x} cy={y} r={r - 5} fill="none" stroke="#E8EEF2" strokeWidth={12} /><path d={`M ${x - 215} ${y - 130} A 252 252 0 0 1 ${x - 80} ${y - 240}`} stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" fill="none" opacity={0.8} />
    </g>
  </g>;
};

export const Apple: React.FC = () => {
  const f = useCurrentFrame();
  const c = (p: string) => cue("apple", p), e = (p: string) => cueEnd("apple", p);
  const [dee, far, iff, app, skin, we, fif, trip, frm, nob] = [c("deepest"), c("far"), c("if the"), c("an apple"), c("through the skin"), c("we've covered"), c("a fifth"), c("of the trip"), c("from here"), c("nobody")];
  // one honest zoom: the hole stays to scale with the planet all the way out
  const R0 = 640 / KM, out = ramp(f, dee + 4, far - 6, Easing.inOut(Easing.quad)), r = Math.exp(mix(Math.log(R0), Math.log(395), out)), z = r / R0;
  const px = mix(960, 700, ramp(out, 0.55, 1, io)), top = mix(260, 95, out), cy = top + r, m = ramp(f, app - 12, app + 8, io), day = ramp(out, 0.35, 0.9);
  const ha = 0.82 * m, mk = appleAt(px, cy, r, ha, m), leave = ramp(f, we - 3, we + 7, Easing.in(Easing.cubic)), lens = springAt(f, c("we still") - 4, 14, 110);
  const arrow = ramp(f, far - 4, e("to go"), out3), turn = ramp(f, frm - 4, nob - 2, io), grow = ramp(f, we + 1, fif - 3, io), fog = ramp(f, c("down"), e("nobody") + 12);
  const BX = mix(115, 960, turn), BY = mix(560, 250, turn), S = Math.exp(mix(0, Math.log(9), turn)), L = 1690;
  const bar = f > we - 3;
  return (
    <AbsoluteFill style={{ background: "#F9E6BE", overflow: "hidden" }}>
      <Svg>
        <KolaDefs />
        <Kitchen f={f} />
        {day < 1 ? <rect width={1920} height={1080} fill="url(#ko-sk)" opacity={1 - day} /> : null}
        {!bar || leave < 1 ? <g transform={`translate(${-1500 * leave} 0)`}>
          {m > 0 ? <ellipse cx={px + 30} cy={885} rx={420 * m} ry={40} fill="#5A3010" opacity={0.4 * m} /> : null}
          {m < 1 ? <g opacity={1 - ramp(m, 0.35, 1)}>
            <defs><clipPath id="ap-c"><path d={applePath(px, cy, 1, 0)} /></clipPath><clipPath id="ap-e"><circle cx={px} cy={cy} r={r} /></clipPath></defs>
            <DeepEarth cx={px} cy={cy} r={r} f={f} id="ap" land={out > 0.9} />
            {r > 9000 ? <g clipPath="url(#ap-e)"><Tex x={px} y={top} z={z} /></g> : null}
            {z > 0.02 ? <><circle cx={px} cy={cy} r={r} fill="none" stroke="#F4F9FC" strokeWidth={Math.max(4, 46 * z ** 0.5)} /><Derrick x={px} y={top - 8} h={Math.max(1, 330 * z)} t={1} f={f} /></> : null}
            <rect x={px - Math.max(1.5, 24 * z)} y={top} width={Math.max(3, 48 * z)} height={Math.max(3, r * KM)} fill="#120805" stroke="#FF9A48" strokeWidth={Math.min(5, 60 * z)} />
            {z > 0.05 ? <><rect x={px - 9 * z} y={top - 20 * z} width={18 * z} height={r * KM - 30 * z} fill="#A9B5BE" /><circle cx={px} cy={top + r * KM} r={120 * z} fill="url(#ko-g)" opacity={0.8} /></> : null}
          </g> : null}
          {m > 0 ? <g opacity={ramp(m, 0, 0.45)}>
            <defs><radialGradient id="ap-f" cx="0.45" cy="0.42" r="0.6"><stop offset="0" stopColor="#FFFDF0" /><stop offset="0.7" stopColor="#FFF3CC" /><stop offset="1" stopColor="#F4DC9A" /></radialGradient></defs>
            <path d={applePath(px, cy, r + 10, m)} fill="#C81F2B" /><path d={applePath(px, cy, r, m)} fill="none" stroke="#F0503C" strokeWidth={9} /><path d={applePath(px, cy, r - 7, m)} fill="url(#ap-f)" />
            <path d={applePath(px, cy + 14, r * 0.56, m)} fill="none" stroke="#D9C77A" strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={0.9} />
            {new Array(44).fill(0).map((_, i) => { const a = random("fa" + i) * TAU, q = 0.62 + random("fq" + i) * 0.3, p = appleAt(px, cy, r * q, a, m); return <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="#E3C983" opacity={0.6} />; })}
            <path d={`M ${px} ${cy - 130} Q ${px + 110} ${cy - 70} ${px + 74} ${cy + 60} Q ${px + 40} ${cy + 140} ${px} ${cy + 160} Q ${px - 40} ${cy + 140} ${px - 74} ${cy + 60} Q ${px - 110} ${cy - 70} ${px} ${cy - 130} z`} fill="#F1DDA0" stroke="#D3B96C" strokeWidth={5} />
            {[-1, 1].map((d) => <g key={d} transform={`translate(${px + d * 40} ${cy + 14}) rotate(${d * 14})`}><path d="M 0 -52 Q 30 -6 20 26 Q 0 52 -20 26 Q -30 -6 0 -52 z" fill="#4A2412" /><path d="M -6 -30 Q -14 0 -8 20" stroke="#B9794A" strokeWidth={6} fill="none" strokeLinecap="round" /></g>)}
            <g transform={`translate(${px} ${cy - r * 0.74}) scale(${springAt(f, app - 2, 12, 130)})`}><path d="M 0 14 Q -4 -70 34 -128" fill="none" stroke="#6B4526" strokeWidth={19} strokeLinecap="round" /><g transform={`rotate(${3 * Math.sin(f / 15)})`}><path d="M 12 -50 Q 70 -140 200 -112 Q 150 -22 12 -50 z" fill="#5DA83C" /><path d="M 12 -50 Q 90 -86 190 -110" stroke="#2F6B24" strokeWidth={6} fill="none" /></g></g>
          </g> : null}
          {arrow > 0 && m < 0.5 ? <g opacity={1 - ramp(f, iff, app - 6)} strokeLinecap="round"><path d={`M ${px} ${top + 12} V ${mix(top + 12, cy - 20, arrow)}`} stroke="#3A0F08" strokeWidth={26} opacity={0.4} /><path d={`M ${px} ${top + 12} V ${mix(top + 12, cy - 24, arrow)}`} stroke="#FFFFFF" strokeWidth={14} /><path transform={`translate(${px} ${mix(top + 24, cy, arrow)})`} d="M -38 -44 L 0 12 L 38 -44 L 0 -26 z" fill="#FFFFFF" stroke="#3A0F08" strokeWidth={5} strokeLinejoin="round" /></g> : null}
          {out > 0.93 && m < 0.6 ? <g fill="none" stroke="#C81F2B" opacity={1 - m}><circle cx={px} cy={top + 2} r={20} strokeWidth={6} /><circle cx={px} cy={top + 2} r={20 + ((f * 1.6) % 40)} strokeWidth={4} opacity={1 - ((f * 1.6) % 40) / 40} /><path d={`M ${px + 21} ${top + 2} L 1085 190`} strokeWidth={6} /></g> : null}
          {lens > 0 ? <Lens f={f} t={lens} from={mk} hole={ramp(f, c("we still") + 6, skin, io)} /> : null}
        </g> : null}
        {bar ? <g>
          <defs><linearGradient id="ap-b" x1="0" x2="1" y1="0" y2="0">{[[0, "#8A4A2E"], [0.0055, "#7E3524"], [0.006, "#C25A30"], [0.1, "#A83A24"], [0.4, "#D2502A"], [0.4535, "#F5813A"], [0.454, "#F28C1F"], [0.7, "#FFC543"], [0.807, "#FFF0A6"], [0.808, "#FFFBE6"], [1, "#FFFFFF"]].map(([o, k]) => <stop key={o} offset={o} stopColor={k as string} />)}</linearGradient>
            <linearGradient id="ap-y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4FB2F0" /><stop offset="1" stopColor="#D6F1FF" /></linearGradient></defs>
          {turn > 0 ? <rect width={1920} height={1080} fill="url(#ap-y)" opacity={turn} /> : null}
          <g transform={`translate(${BX} ${BY}) rotate(${90 * turn}) scale(${S})`}>
            <rect x={6} y={-116} width={L * grow} height={256} fill="#5A3010" opacity={0.3 * (1 - turn)} /><rect y={-125} width={L * grow} height={250} fill="url(#ap-b)" />
            {new Array(70).fill(0).map((_, i) => { const x = 8 + random("lx" + i) ** 1.5 * 1500, w = 12 + random("lw" + i) * 60; return x + 8 < L * grow ? <path key={i} d={`M ${x} ${-120 + random("ly" + i) * 190} q ${4 + (i % 3) * 3} ${w / 2} 0 ${w}`} fill="none" stroke={i % 2 ? "#5E1C14" : "#FFD9A0"} strokeWidth={2 + random("lz" + i) * 4} strokeLinecap="round" opacity={0.35} /> : null; })}
            {f > fif - 6 ? <><rect x={-1} y={-125 - 22 * (1 - turn)} width={L * 0.002 + 1} height={250 + 44 * (1 - turn)} fill="#FFE94A" /><rect x={-7} y={-125} width={17} height={250} fill="#FFE94A" opacity={(0.3 + 0.2 * Math.sin(f / 4)) * (1 - turn)} /></> : null}
          </g>
          <Person x={mix(mix(-140, 230, ramp(f, we, we + 11, out3)), 960, turn)} y={mix(435, 252, turn)} h={mix(220, 170, turn)} pose={f > frm ? "lookdown" : f > fif ? "point" : "lookdown"} t={f} />
          {f > fif - 6 && turn < 0.2 ? <path transform={`translate(${BX + 2} ${400 - (1 - springAt(f, fif - 6, 12, 160)) * 300 + 7 * Math.sin(f / 5)})`} opacity={1 - turn * 5} d="M 0 0 L -34 -46 H -13 V -130 H 13 V -46 H 34 z" fill="#FFE94A" stroke="#3A0F08" strokeWidth={6} strokeLinejoin="round" /> : null}
          {fog > 0 ? <g>
            <defs><linearGradient id="ap-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#C7D3DD" stopOpacity={0} /><stop offset="0.2" stopColor="#C7D3DD" stopOpacity={0.85} /><stop offset="1" stopColor="#8FA3B5" /></linearGradient><radialGradient id="ap-o"><stop offset="0" stopColor="#F4F9FC" stopOpacity={0.9} /><stop offset="1" stopColor="#DCE6EE" stopOpacity={0} /></radialGradient></defs>
            <rect y={mix(1100, 296, out3(fog))} width={1920} height={800} fill="url(#ap-g)" opacity={0.94} />
            {new Array(18).fill(0).map((_, i) => { const q = random("fo" + i); return <ellipse key={i} cx={((random("fp" + i) * 2600 + f * (1 + q * 2.6) * (i % 2 ? 1 : -1) + 26000) % 2600) - 340} cy={mix(1300, 420 + random("fr" + i) * 640, out3(fog))} rx={300 + 260 * q} ry={70 + 70 * q} fill="url(#ap-o)" opacity={0.75} />; })}
          </g> : null}
        </g> : null}
      </Svg>
      <Label x={px + 80} y={top + 570} text="12.3 km" size={118} at={-20} out={dee + 8} bg="#FFC53A" ink="#1B1508" anchor="left" />
      <Label x={1080} y={190} text="12.3 km" size={70} at={far - 16} out={app - 12} bg="#C81F2B" anchor="left" />
      <Label x={1180} y={480} text="6,359 km" size={112} at={c("left")} out={app - 12} bg="#3A0F08" ink="#FFE3B0" anchor="left" track="-0.02em" /><Label x={1180} y={606} text="STILL TO GO" size={64} at={c("to go") - 2} out={app - 12} bg="#FFFFFF" ink="#3A0F08" anchor="left" />
      <Label x={1240} y={530} text="SKIN" size={64} at={skin - 2} out={we - 3} bg="#FFF3CC" ink="#8E1220" /><Label x={1560} y={480} text="12.3 km" size={52} at={skin - 6} out={we - 3} bg="#FFC53A" ink="#1B1508" />
      <Label x={340} y={284} text="0.2%" size={180} at={fif - 3} out={frm - 2} bg="#FFE94A" ink="#3A0F08" anchor="left" track="-0.03em" /><Label x={1010} y={560} text="99.8% TO GO" size={110} at={trip - 6} out={frm - 2} bg="#3A0F08" ink="#FFE3B0" /><Label x={1805} y={370} text="CENTER" size={56} at={we + 12} out={frm - 2} bg="#C81F2B" anchor="right" />
      <Label x={1120} y={170} text="12.3 km" size={64} at={nob - 4} bg="#FFE94A" ink="#3A0F08" anchor="left" />
      {[[340, 560, 230], [1560, 520, 260], [960, 660, 330], [620, 830, 150], [1290, 820, 170]].map(([x, y, s], i) => <Label key={i} x={x + 26 * Math.sin(f / 17 + i * 2)} y={y + 14 * Math.sin(f / 12 + i)} text="?" size={s} at={nob + i * 7} bg="none" ink={i % 2 ? "#2F4358" : "#8E1220"} rot={9 * Math.sin(f / 14 + i * 1.4)} />)}
    </AbsoluteFill>
  );
};
